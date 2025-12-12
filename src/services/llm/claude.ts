import { ClassificationResult, DirectoryInfo } from '../../types';
import { BaseLLMProvider } from './base';

export class ClaudeProvider extends BaseLLMProvider {
  name = 'Claude';
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'claude-sonnet-4-20250514') {
    super();
    this.apiKey = apiKey;
    this.model = model;
  }

  async classify(
    content: string,
    directories: DirectoryInfo[]
  ): Promise<ClassificationResult> {
    const prompt = this.buildPrompt(content, directories);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Claude API 错误 (${response.status}): ${this.parseApiError(error)}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    if (!text) {
      throw new Error('Claude 返回空响应，请稍后重试');
    }

    return this.parseResponse(text);
  }

  private parseApiError(error: string): string {
    try {
      const parsed = JSON.parse(error);
      return parsed.error?.message || parsed.message || '未知错误';
    } catch {
      return error.slice(0, 100);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 10,
          messages: [
            {
              role: 'user',
              content: 'Hi',
            },
          ],
        }),
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}
