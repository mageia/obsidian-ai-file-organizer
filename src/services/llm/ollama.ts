import { ClassificationResult, DirectoryInfo } from '../../types';
import { BaseLLMProvider } from './base';

export class OllamaProvider extends BaseLLMProvider {
  name = 'Ollama';
  private endpoint: string;
  private model: string;

  constructor(endpoint: string = 'http://localhost:11434', model: string = 'llama3.2') {
    super();
    this.endpoint = endpoint.replace(/\/$/, '');
    this.model = model;
  }

  async classify(
    content: string,
    directories: DirectoryInfo[]
  ): Promise<ClassificationResult> {
    const prompt = this.buildPrompt(content, directories);

    try {
      const response = await fetch(`${this.endpoint}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.3,
          },
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Ollama API 错误: ${response.status} - ${error}`);
      }

      const data = await response.json();
      const text = data.response || '';

      return this.parseResponse(text);
    } catch (error) {
      console.error('Ollama 分类失败:', error);
      throw error;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.endpoint}/api/tags`, {
        method: 'GET',
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}
