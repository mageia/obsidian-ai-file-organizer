import { ClassificationResult, DirectoryInfo, LLMProvider } from '../../types';

export abstract class BaseLLMProvider implements LLMProvider {
  abstract name: string;

  abstract classify(
    content: string,
    directories: DirectoryInfo[]
  ): Promise<ClassificationResult>;

  abstract testConnection(): Promise<boolean>;

  protected buildPrompt(content: string, directories: DirectoryInfo[]): string {
    const dirList = directories
      .map((d) => `- ${d.path}: ${d.description || '无描述'}`)
      .join('\n');

    return `你是一个文件分类助手。根据以下文件内容，判断它应该归类到哪个目录。

## 可用目录：
${dirList}

## 文件内容：
${content.slice(0, 2000)}

## 要求：
1. 分析文件内容的主题、类型和关键词
2. 选择最合适的目录
3. 给出置信度（0-1之间的数字）
4. 简要说明分类理由

请严格按照以下 JSON 格式返回（不要包含其他内容）：
{
  "targetDirectory": "目录路径",
  "confidence": 0.95,
  "reason": "分类理由"
}`;
  }

  protected parseResponse(response: string): ClassificationResult {
    // 尝试提取 JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('AI 返回格式错误，无法解析分类结果');
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);

      return {
        targetDirectory: parsed.targetDirectory || '',
        confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.5,
        reason: parsed.reason || '未提供理由',
      };
    } catch {
      throw new Error('AI 返回的 JSON 格式无效');
    }
  }
}
