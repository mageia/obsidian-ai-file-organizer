import { App, TFile, Notice } from 'obsidian';
import { ClassificationResult, DirectoryInfo, LLMProvider, PluginSettings } from '../types';
import { createLLMProvider } from './llm';
import { t } from '../i18n';

export class ClassifierService {
  private app: App;
  private settings: PluginSettings;
  private llmProvider: LLMProvider | null = null;

  constructor(app: App, settings: PluginSettings) {
    this.app = app;
    this.settings = settings;
  }

  updateSettings(settings: PluginSettings): void {
    this.settings = settings;
    this.llmProvider = null; // 重置 provider，下次使用时重新创建
  }

  private getProvider(): LLMProvider {
    if (!this.llmProvider) {
      this.llmProvider = createLLMProvider(this.settings);
    }
    return this.llmProvider;
  }

  /**
   * 分类单个文件
   */
  async classifyFile(file: TFile): Promise<ClassificationResult> {
    // 检查 API 配置
    if (!this.hasValidApiConfig()) {
      throw new Error(t().notices.noApiKey);
    }

    // 读取文件内容
    const content = await this.app.vault.read(file);
    const fileInfo = this.extractFileInfo(file, content);

    // 获取可用目录
    const directories = this.getEnabledDirectories();

    if (directories.length === 0) {
      throw new Error('没有可用的目标目录，请先在设置中扫描并启用目录');
    }

    // 调用 LLM 分类
    const provider = this.getProvider();
    const result = await provider.classify(fileInfo, directories);

    // 验证结果
    if (!this.isValidDirectory(result.targetDirectory)) {
      result.confidence = 0;
      result.reason = `AI 建议的目录「${result.targetDirectory}」不在可用列表中`;
    }

    return result;
  }

  /**
   * 移动文件到目标目录
   */
  async moveFile(file: TFile, targetDir: string): Promise<void> {
    const newPath = `${targetDir}/${file.name}`;

    // 检查目标文件是否已存在
    const existing = this.app.vault.getAbstractFileByPath(newPath);
    if (existing) {
      throw new Error(`目标位置已存在同名文件: ${newPath}`);
    }

    await this.app.fileManager.renameFile(file, newPath);
  }

  /**
   * 检查是否有有效的 API 配置
   */
  hasValidApiConfig(): boolean {
    switch (this.settings.llmProvider) {
      case 'claude':
        return !!this.settings.claudeApiKey;
      case 'openai':
        return !!this.settings.openaiApiKey;
      case 'ollama':
        return !!this.settings.ollamaEndpoint;
      default:
        return false;
    }
  }

  /**
   * 测试 LLM 连接
   */
  async testConnection(): Promise<boolean> {
    try {
      const provider = this.getProvider();
      return await provider.testConnection();
    } catch {
      return false;
    }
  }

  private extractFileInfo(file: TFile, content: string): string {
    const title = file.basename;
    const preview = content.slice(0, 1500);

    return `标题: ${title}\n\n内容:\n${preview}`;
  }

  private getEnabledDirectories(): DirectoryInfo[] {
    return this.settings.directories
      .filter((d) => d.enabled)
      .map((d) => ({
        path: d.path,
        description: d.description || `目录: ${d.path}`,
      }));
  }

  private isValidDirectory(path: string): boolean {
    return this.settings.directories.some((d) => d.path === path && d.enabled);
  }

  /**
   * 根据设置决定是否需要用户确认
   */
  shouldConfirm(confidence: number): boolean {
    switch (this.settings.moveMode) {
      case 'auto':
        return false;
      case 'confirm':
        return true;
      case 'smart':
        return confidence < this.settings.autoMoveThreshold;
      default:
        return true;
    }
  }

  /**
   * 检查置信度是否足够
   */
  isConfidenceEnough(confidence: number): boolean {
    return confidence >= this.settings.minConfidence;
  }
}
