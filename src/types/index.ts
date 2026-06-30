export interface Language {
  code: string;
  name: string;
  nativeName?: string;
  flag?: string;
}

export interface TranslationHistoryItem {
  id: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  translatedText: string;
  timestamp: number;
}

export interface TranslationConfig {
  apiUrl: string;
  apiKey: string;
}
