import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { TranslationHistoryItem, TranslationConfig } from '../types';
import { translateText } from '../services/translationService';

export function useTranslation() {
  const [config, setConfig] = useLocalStorage<TranslationConfig>('translation_config', {
    apiUrl: 'https://libretranslate.com',
    apiKey: '',
  });

  // Migrate users who have the old Argos Translate URL in their local storage
  useState(() => {
    if (config.apiUrl === 'https://translate.argosopentech.com') {
      setConfig({
        apiUrl: 'https://libretranslate.com',
        apiKey: config.apiKey,
      });
    }
  });

  const [history, setHistory] = useLocalStorage<TranslationHistoryItem[]>('translation_history', []);
  const [sourceLang, setSourceLang] = useLocalStorage<string>('translation_source_lang', 'en');
  const [targetLang, setTargetLang] = useLocalStorage<string>('translation_target_lang', 'es');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranslate = useCallback(async (textToTranslate = sourceText) => {
    const trimmed = textToTranslate.trim();
    if (!trimmed) {
      setTranslatedText('');
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await translateText(trimmed, sourceLang, targetLang);
      setTranslatedText(result);

      // Generate a simple ID fallback if crypto.randomUUID isn't available
      const id = typeof crypto !== 'undefined' && crypto.randomUUID 
        ? crypto.randomUUID() 
        : Math.random().toString(36).substring(2, 11);

      // Save new item to top of history
      const newItem: TranslationHistoryItem = {
        id,
        sourceLang,
        targetLang,
        sourceText: trimmed,
        translatedText: result,
        timestamp: Date.now(),
      };
      
      setHistory(prev => [newItem, ...prev.slice(0, 99)]); // Cap history list to 100 entries
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please verify your connection or API configuration.');
      setTranslatedText('');
    } finally {
      setIsLoading(false);
    }
  }, [sourceText, sourceLang, targetLang, config, setHistory]);

  const handleSwap = useCallback(() => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    
    // Swap the text inputs as well
    const prevSourceText = sourceText;
    setSourceText(translatedText);
    setTranslatedText(prevSourceText);
    setError(null);
  }, [sourceLang, targetLang, sourceText, translatedText, setSourceLang, setTargetLang]);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const deleteHistoryItem = useCallback((id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  }, [setHistory]);

  return {
    config,
    setConfig,
    history,
    sourceLang,
    setSourceLang,
    targetLang,
    setTargetLang,
    sourceText,
    setSourceText,
    translatedText,
    setTranslatedText,
    isLoading,
    error,
    setError,
    handleTranslate,
    handleSwap,
    clearHistory,
    deleteHistoryItem,
  };
}
