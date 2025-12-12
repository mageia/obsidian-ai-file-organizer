import { App, TFile, Notice, Events } from 'obsidian';
import { PluginSettings } from '../types';
import { ClassifierService } from './classifier';
import { t } from '../i18n';

export class FileWatcher extends Events {
  private app: App;
  private settings: PluginSettings;
  private classifier: ClassifierService;
  private enabled: boolean = false;
  private processQueue: TFile[] = [];
  private isProcessing: boolean = false;
  private debounceTimer: NodeJS.Timeout | null = null;

  constructor(app: App, settings: PluginSettings, classifier: ClassifierService) {
    super();
    this.app = app;
    this.settings = settings;
    this.classifier = classifier;
  }

  updateSettings(settings: PluginSettings): void {
    this.settings = settings;
    if (settings.watchEnabled && !this.enabled) {
      this.start();
    } else if (!settings.watchEnabled && this.enabled) {
      this.stop();
    }
  }

  start(): void {
    if (this.enabled) return;
    this.enabled = true;
  }

  stop(): void {
    if (!this.enabled) return;
    this.enabled = false;
    this.processQueue = [];
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * 处理新创建的文件
   */
  async handleFileCreate(file: TFile): Promise<void> {
    if (!this.enabled) return;
    if (!this.shouldWatch(file)) return;

    // 添加到队列并防抖处理
    this.processQueue.push(file);
    this.scheduleProcessing();
  }

  private shouldWatch(file: TFile): boolean {
    // 只处理 markdown 文件
    if (!file.path.endsWith('.md')) {
      return false;
    }

    // 检查文件是否在监控目录中
    const parentPath = file.parent?.path || '';
    return this.settings.watchFolders.some(
      (folder) => parentPath === folder || parentPath.startsWith(folder + '/')
    );
  }

  private scheduleProcessing(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    // 延迟 2 秒处理，等待文件写入完成
    this.debounceTimer = setTimeout(() => {
      this.processQueuedFiles();
    }, 2000);
  }

  private async processQueuedFiles(): Promise<void> {
    if (this.isProcessing || this.processQueue.length === 0) return;

    this.isProcessing = true;

    while (this.processQueue.length > 0) {
      const file = this.processQueue.shift();
      if (file) {
        await this.processFile(file);
      }
    }

    this.isProcessing = false;
  }

  private async processFile(file: TFile): Promise<void> {
    try {
      // 检查文件是否仍然存在
      const currentFile = this.app.vault.getAbstractFileByPath(file.path);
      if (!(currentFile instanceof TFile)) {
        return;
      }

      if (this.settings.showNotification) {
        new Notice(t().notices.classifying);
      }

      const result = await this.classifier.classifyFile(file);

      // 触发分类完成事件
      this.trigger('classification-complete', {
        file,
        result,
        needsConfirm: this.classifier.shouldConfirm(result.confidence),
      });
    } catch (error) {
      if (this.settings.showNotification) {
        const message = error instanceof Error ? error.message : String(error);
        new Notice(`${t().notices.error}${message}`, 5000);
      }
    }
  }
}
