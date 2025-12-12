import { en } from './en';
import { zh } from './zh';
import { Language } from '../types';

export type TranslationKeys = typeof en;

const translations: Record<Language, TranslationKeys> = {
  en,
  zh,
};

let currentLanguage: Language = 'zh';

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function t(): TranslationKeys {
  return translations[currentLanguage];
}

// 便捷方法：获取嵌套翻译
export function getText(path: string): string {
  const keys = path.split('.');
  let result: unknown = translations[currentLanguage];

  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = (result as Record<string, unknown>)[key];
    } else {
      return path; // 返回原始路径作为 fallback
    }
  }

  return typeof result === 'string' ? result : path;
}
