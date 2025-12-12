import { Notice, Plugin, TFile } from 'obsidian';
import { PluginSettings } from './types';
import { DEFAULT_SETTINGS } from './settings';
import { setLanguage, t } from './i18n';
import { ClassifierService } from './services/classifier';
import { FileWatcher } from './services/file-watcher';
import { DirectoryScanner } from './services/directory-scanner';
import { SettingsTab } from './ui/settings-tab';
import { ClassificationModal, ClassificationModalResult } from './ui/classification-modal';

export default class AIFileOrganizerPlugin extends Plugin {
  settings: PluginSettings = DEFAULT_SETTINGS;
  classifier!: ClassifierService;
  fileWatcher!: FileWatcher;
  directoryScanner!: DirectoryScanner;

  async onload(): Promise<void> {
    console.log('AI File Organizer: 加载插件');

    // 加载设置
    await this.loadSettings();

    // 设置语言
    setLanguage(this.settings.language);

    // 初始化服务
    this.classifier = new ClassifierService(this.app, this.settings);
    this.directoryScanner = new DirectoryScanner(this.app, this.settings.excludeFolders);
    this.fileWatcher = new FileWatcher(this.app, this.settings, this.classifier);

    // 监听文件监控的分类完成事件
    this.fileWatcher.on('classification-complete', this.handleClassificationComplete.bind(this));

    // 注册文件创建事件
    this.registerEvent(
      this.app.vault.on('create', (file) => {
        if (file instanceof TFile) {
          this.fileWatcher.handleFileCreate(file);
        }
      })
    );

    // 启动文件监控（如果启用）
    if (this.settings.watchEnabled) {
      this.fileWatcher.start();
    }

    // 添加设置标签页
    this.addSettingTab(new SettingsTab(this.app, this));

    // 注册命令
    this.registerCommands();

    // 加载样式
    this.loadStyles();
  }

  onunload(): void {
    console.log('AI File Organizer: 卸载插件');
    this.fileWatcher.stop();
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.updateServices();
  }

  private updateServices(): void {
    this.classifier.updateSettings(this.settings);
    this.fileWatcher.updateSettings(this.settings);
    this.directoryScanner.setExcludeFolders(this.settings.excludeFolders);
  }

  updateWatcher(): void {
    if (this.settings.watchEnabled) {
      this.fileWatcher.start();
    } else {
      this.fileWatcher.stop();
    }
  }

  private registerCommands(): void {
    const i18n = t();

    // 分类当前文件
    this.addCommand({
      id: 'classify-current-file',
      name: i18n.commands.classifyCurrent,
      checkCallback: (checking: boolean) => {
        const file = this.app.workspace.getActiveFile();
        if (file) {
          if (!checking) {
            this.classifyCurrentFile();
          }
          return true;
        }
        return false;
      },
    });

    // 批量分类收件箱文件
    this.addCommand({
      id: 'classify-inbox-files',
      name: i18n.commands.classifyAll,
      callback: () => {
        this.classifyInboxFiles();
      },
    });

    // 扫描目录
    this.addCommand({
      id: 'scan-directories',
      name: i18n.commands.scanDirs,
      callback: () => {
        this.scanDirectories();
      },
    });

    // 切换自动监控
    this.addCommand({
      id: 'toggle-auto-watch',
      name: i18n.commands.toggleWatch,
      callback: () => {
        this.toggleAutoWatch();
      },
    });
  }

  private async classifyCurrentFile(): Promise<void> {
    const i18n = t();
    const file = this.app.workspace.getActiveFile();

    if (!file) {
      new Notice(i18n.notices.noFileOpen);
      return;
    }

    if (!this.classifier.hasValidApiConfig()) {
      new Notice(i18n.notices.noApiKey);
      return;
    }

    try {
      if (this.settings.showNotification) {
        new Notice(i18n.notices.classifying);
      }

      const result = await this.classifier.classifyFile(file);

      if (!this.classifier.isConfidenceEnough(result.confidence)) {
        new Notice(`${i18n.notices.error}置信度过低 (${Math.round(result.confidence * 100)}%)，无法确定分类`);
        return;
      }

      const needsConfirm = this.classifier.shouldConfirm(result.confidence);

      if (needsConfirm) {
        this.showClassificationModal(file, result);
      } else {
        await this.moveFileWithNotice(file, result.targetDirectory);
      }
    } catch (error) {
      this.showErrorNotice(error);
    }
  }

  private async classifyInboxFiles(): Promise<void> {
    const i18n = t();

    if (!this.classifier.hasValidApiConfig()) {
      new Notice(i18n.notices.noApiKey);
      return;
    }

    const files: TFile[] = [];

    // 收集所有监控目录中的文件
    for (const folder of this.settings.watchFolders) {
      const abstractFolder = this.app.vault.getAbstractFileByPath(folder);
      if (abstractFolder && 'children' in abstractFolder) {
        for (const child of (abstractFolder as any).children) {
          if (child instanceof TFile && child.extension === 'md') {
            files.push(child);
          }
        }
      }
    }

    if (files.length === 0) {
      new Notice('没有找到需要分类的文件');
      return;
    }

    new Notice(`开始分类 ${files.length} 个文件...`);

    let successCount = 0;
    let skipCount = 0;

    for (const file of files) {
      try {
        const result = await this.classifier.classifyFile(file);

        if (!this.classifier.isConfidenceEnough(result.confidence)) {
          skipCount++;
          continue;
        }

        const needsConfirm = this.classifier.shouldConfirm(result.confidence);

        if (needsConfirm) {
          // 批量模式下也显示确认弹窗
          await new Promise<void>((resolve) => {
            this.showClassificationModal(file, result, () => resolve());
          });
        } else {
          await this.classifier.moveFile(file, result.targetDirectory);
          successCount++;
        }
      } catch (error) {
        skipCount++;
        // 批量模式下不逐个显示错误，只在最后汇总
      }
    }

    new Notice(`分类完成: ${successCount} 成功, ${skipCount} 跳过`);
  }

  private async scanDirectories(): Promise<void> {
    const i18n = t();
    const scanned = this.directoryScanner.scanDirectories();
    this.settings.directories = this.directoryScanner.mergeWithExisting(
      scanned,
      this.settings.directories
    );
    await this.saveSettings();
    new Notice(i18n.notices.scanComplete);
  }

  private toggleAutoWatch(): void {
    const i18n = t();
    this.settings.watchEnabled = !this.settings.watchEnabled;
    this.saveSettings();
    this.updateWatcher();

    if (this.settings.watchEnabled) {
      new Notice(i18n.notices.watchEnabled);
    } else {
      new Notice(i18n.notices.watchDisabled);
    }
  }

  private handleClassificationComplete(data: {
    file: TFile;
    result: any;
    needsConfirm: boolean;
  }): void {
    const { file, result, needsConfirm } = data;

    if (!this.classifier.isConfidenceEnough(result.confidence)) {
      return;
    }

    if (needsConfirm) {
      this.showClassificationModal(file, result);
    } else {
      this.moveFileWithNotice(file, result.targetDirectory);
    }
  }

  private showClassificationModal(
    file: TFile,
    result: any,
    onClose?: () => void
  ): void {
    const modal = new ClassificationModal(
      this.app,
      file,
      result,
      this.settings.directories,
      async (modalResult: ClassificationModalResult) => {
        if (modalResult.action === 'move' && modalResult.targetDirectory) {
          await this.moveFileWithNotice(file, modalResult.targetDirectory);
        }
        onClose?.();
      }
    );
    modal.open();
  }

  private async moveFileWithNotice(file: TFile, targetDir: string): Promise<void> {
    const i18n = t();
    try {
      await this.classifier.moveFile(file, targetDir);
      if (this.settings.showNotification) {
        new Notice(`${i18n.notices.moved}${targetDir}`);
      }
    } catch (error) {
      this.showErrorNotice(error);
    }
  }

  /**
   * 显示友好的错误提示
   */
  private showErrorNotice(error: unknown): void {
    const i18n = t();
    let message = '未知错误';

    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === 'string') {
      message = error;
    }

    // 简化常见错误信息
    if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
      message = '网络连接失败，请检查网络或 API 端点';
    } else if (message.includes('401') || message.includes('Unauthorized')) {
      message = 'API 认证失败，请检查 API Key';
    } else if (message.includes('429') || message.includes('rate limit')) {
      message = 'API 请求过于频繁，请稍后重试';
    } else if (message.includes('500') || message.includes('502') || message.includes('503')) {
      message = 'API 服务暂时不可用，请稍后重试';
    }

    new Notice(`${i18n.notices.error}${message}`, 5000);
  }

  private loadStyles(): void {
    const styleEl = document.createElement('style');
    styleEl.id = 'ai-file-organizer-styles';
    styleEl.textContent = `
      .ai-file-organizer-modal {
        padding: 20px;
      }

      .ai-file-organizer-filename {
        font-size: 1.1em;
        font-weight: 500;
        margin-bottom: 16px;
        padding: 8px 12px;
        background: var(--background-secondary);
        border-radius: 4px;
      }

      .ai-file-organizer-confidence.high .setting-item-description {
        color: var(--text-success);
        font-weight: 500;
      }

      .ai-file-organizer-confidence.medium .setting-item-description {
        color: var(--text-warning);
      }

      .ai-file-organizer-confidence.low .setting-item-description {
        color: var(--text-error);
      }

      .ai-file-organizer-warning {
        padding: 8px 12px;
        background: var(--background-modifier-error);
        border-radius: 4px;
        margin: 12px 0;
        color: var(--text-error);
      }

      .ai-file-organizer-buttons {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
        margin-top: 20px;
      }

      .ai-file-organizer-directories {
        max-height: 300px;
        overflow-y: auto;
        border: 1px solid var(--background-modifier-border);
        border-radius: 4px;
        padding: 8px;
        margin-top: 8px;
      }

      .ai-file-organizer-dir-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 4px 0;
        border-bottom: 1px solid var(--background-modifier-border);
      }

      .ai-file-organizer-dir-item:last-child {
        border-bottom: none;
      }

      .ai-file-organizer-dir-item .dir-path {
        flex: 0 0 200px;
        font-family: var(--font-monospace);
        font-size: 0.9em;
      }

      .ai-file-organizer-dir-item .dir-description {
        flex: 1;
        padding: 4px 8px;
        border: 1px solid var(--background-modifier-border);
        border-radius: 4px;
        background: var(--background-primary);
      }
    `;
    document.head.appendChild(styleEl);
  }
}
