import { PluginSettings } from './types';

export const DEFAULT_SETTINGS: PluginSettings = {
  // LLM 配置
  llmProvider: 'claude',
  claudeApiKey: '',
  claudeModel: 'claude-sonnet-4-20250514',
  openaiApiKey: '',
  openaiModel: 'gpt-4o-mini',
  openaiBaseUrl: 'https://api.openai.com/v1',
  ollamaEndpoint: 'http://localhost:11434',
  ollamaModel: 'llama3.2',

  // 监控配置
  watchEnabled: false,
  watchFolders: ['Clippings', '00-Inbox'],

  // 目录配置
  directories: [],
  excludeFolders: ['.obsidian', '.trash', 'node_modules', '.git'],

  // 行为配置
  moveMode: 'smart',
  autoMoveThreshold: 0.85,
  minConfidence: 0.5,
  showNotification: true,

  // 语言配置
  language: 'zh',
};
