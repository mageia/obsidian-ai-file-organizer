import { LLMProvider, LLMProviderType, PluginSettings } from '../../types';
import { ClaudeProvider } from './claude';
import { OpenAIProvider } from './openai';
import { OllamaProvider } from './ollama';

export function createLLMProvider(settings: PluginSettings): LLMProvider {
  switch (settings.llmProvider) {
    case 'claude':
      return new ClaudeProvider(settings.claudeApiKey, settings.claudeModel);
    case 'openai':
      return new OpenAIProvider(
        settings.openaiApiKey,
        settings.openaiModel,
        settings.openaiBaseUrl
      );
    case 'ollama':
      return new OllamaProvider(settings.ollamaEndpoint, settings.ollamaModel);
    default:
      throw new Error(`未知的 LLM 提供商: ${settings.llmProvider}`);
  }
}

export { ClaudeProvider } from './claude';
export { OpenAIProvider } from './openai';
export { OllamaProvider } from './ollama';
export { BaseLLMProvider } from './base';
