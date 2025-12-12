import { ClassificationResult, DirectoryInfo } from '../../types';
import { BaseLLMProvider } from './base';

export class OpenAIProvider extends BaseLLMProvider {
  name = 'OpenAI';
  private apiKey: string;
  private model: string;
  private baseUrl: string;

  constructor(
    apiKey: string,
    model: string = 'gpt-4o-mini',
    baseUrl: string = 'https://api.openai.com/v1'
  ) {
    super();
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, ''); // 移除末尾斜杠
  }

  async classify(
    content: string,
    directories: DirectoryInfo[]
  ): Promise<ClassificationResult> {
    const prompt = this.buildPrompt(content, directories);

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个文件分类助手，请严格按照 JSON 格式返回结果。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI API 错误 (${response.status}): ${this.parseApiError(error)}`);
    }

    const data = await response.json();

    // 检查 API 层面的错误（某些 API 返回 200 但 body 中包含错误）
    if (data.code && data.code !== 0 && data.code !== 200) {
      throw new Error(`API 认证失败: ${data.msg || data.message || '请检查 API Key'}`);
    }
    if (data.error) {
      throw new Error(`API 错误: ${data.error.message || data.error}`);
    }

    // 兼容不同的响应格式
    const text = this.extractResponseText(data);

    if (!text) {
      throw new Error('API 返回空响应，请检查模型名称和 API 配置');
    }

    return this.parseResponse(text);
  }

  private extractResponseText(data: any): string {
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content;
    }
    if (data.choices?.[0]?.text) {
      return data.choices[0].text;
    }
    if (data.response) {
      return data.response;
    }
    if (data.content) {
      return typeof data.content === 'string' ? data.content : JSON.stringify(data.content);
    }
    if (data.text) {
      return data.text;
    }
    if (data.result) {
      return typeof data.result === 'string' ? data.result : JSON.stringify(data.result);
    }
    if (data.data?.choices?.[0]?.message?.content) {
      return data.data.choices[0].message.content;
    }
    return '';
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
      const response = await fetch(`${this.baseUrl}/models`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}
