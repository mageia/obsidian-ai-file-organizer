// LLM 相关类型
export type LLMProviderType = 'claude' | 'openai' | 'ollama';

export interface LLMProvider {
  name: string;
  classify(content: string, directories: DirectoryInfo[]): Promise<ClassificationResult>;
  testConnection(): Promise<boolean>;
}

export interface ClassificationResult {
  targetDirectory: string;
  confidence: number;
  reason: string;
}

export interface DirectoryInfo {
  path: string;
  description: string;
  sampleFiles?: string[];
}

// 设置相关类型
export type MoveMode = 'auto' | 'confirm' | 'smart';
export type Language = 'en' | 'zh';

export interface DirectoryConfig {
  path: string;
  description: string;
  enabled: boolean;
}

export interface PluginSettings {
  // LLM 配置
  llmProvider: LLMProviderType;
  claudeApiKey: string;
  claudeModel: string;
  openaiApiKey: string;
  openaiModel: string;
  openaiBaseUrl: string;
  ollamaEndpoint: string;
  ollamaModel: string;

  // 监控配置
  watchEnabled: boolean;
  watchFolders: string[];

  // 目录配置
  directories: DirectoryConfig[];
  excludeFolders: string[];

  // 行为配置
  moveMode: MoveMode;
  autoMoveThreshold: number;
  minConfidence: number;
  showNotification: boolean;

  // 语言配置
  language: Language;
}

// 分类历史记录
export interface ClassificationRecord {
  timestamp: number;
  sourceFile: string;
  targetDirectory: string;
  confidence: number;
  reason: string;
  provider: LLMProviderType;
}
