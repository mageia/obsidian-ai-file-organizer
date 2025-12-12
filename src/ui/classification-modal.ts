import { App, Modal, Setting, TFile, DropdownComponent } from 'obsidian';
import { ClassificationResult, DirectoryConfig } from '../types';
import { t } from '../i18n';

export interface ClassificationModalResult {
  action: 'move' | 'skip' | 'cancel';
  targetDirectory?: string;
}

export class ClassificationModal extends Modal {
  private file: TFile;
  private result: ClassificationResult;
  private directories: DirectoryConfig[];
  private selectedDirectory: string;
  private onSubmit: (result: ClassificationModalResult) => void;

  constructor(
    app: App,
    file: TFile,
    result: ClassificationResult,
    directories: DirectoryConfig[],
    onSubmit: (result: ClassificationModalResult) => void
  ) {
    super(app);
    this.file = file;
    this.result = result;
    this.directories = directories;
    this.selectedDirectory = result.targetDirectory;
    this.onSubmit = onSubmit;
  }

  onOpen(): void {
    const { contentEl } = this;
    const i18n = t();

    contentEl.empty();
    contentEl.addClass('ai-file-organizer-modal');

    // 标题
    contentEl.createEl('h2', { text: i18n.modal.title });

    // 文件名
    contentEl.createEl('p', {
      text: `📄 ${this.file.basename}`,
      cls: 'ai-file-organizer-filename',
    });

    // 建议目录
    new Setting(contentEl)
      .setName(i18n.modal.suggestedDir)
      .setDesc(this.result.targetDirectory || '-')
      .setClass('ai-file-organizer-suggestion');

    // 置信度
    const confidencePercent = Math.round(this.result.confidence * 100);
    const confidenceClass =
      this.result.confidence >= 0.8
        ? 'high'
        : this.result.confidence >= 0.5
          ? 'medium'
          : 'low';

    new Setting(contentEl)
      .setName(i18n.modal.confidence)
      .setDesc(`${confidencePercent}%`)
      .setClass(`ai-file-organizer-confidence ${confidenceClass}`);

    // 低置信度警告
    if (this.result.confidence < 0.5) {
      contentEl.createEl('div', {
        text: `⚠️ ${i18n.modal.lowConfidence}`,
        cls: 'ai-file-organizer-warning',
      });
    }

    // 理由
    new Setting(contentEl).setName(i18n.modal.reason).setDesc(this.result.reason);

    // 选择其他目录
    new Setting(contentEl).setName(i18n.modal.selectOther).addDropdown((dropdown) => {
      this.directories
        .filter((d) => d.enabled)
        .forEach((dir) => {
          dropdown.addOption(dir.path, dir.path);
        });

      dropdown.setValue(this.selectedDirectory);
      dropdown.onChange((value) => {
        this.selectedDirectory = value;
      });
    });

    // 按钮
    const buttonContainer = contentEl.createDiv('ai-file-organizer-buttons');

    // 移动按钮
    const moveBtn = buttonContainer.createEl('button', {
      text: i18n.modal.move,
      cls: 'mod-cta',
    });
    moveBtn.addEventListener('click', () => {
      this.onSubmit({
        action: 'move',
        targetDirectory: this.selectedDirectory,
      });
      this.close();
    });

    // 跳过按钮
    const skipBtn = buttonContainer.createEl('button', {
      text: i18n.modal.skip,
    });
    skipBtn.addEventListener('click', () => {
      this.onSubmit({ action: 'skip' });
      this.close();
    });

    // 取消按钮
    const cancelBtn = buttonContainer.createEl('button', {
      text: i18n.modal.cancel,
    });
    cancelBtn.addEventListener('click', () => {
      this.onSubmit({ action: 'cancel' });
      this.close();
    });
  }

  onClose(): void {
    const { contentEl } = this;
    contentEl.empty();
  }
}
