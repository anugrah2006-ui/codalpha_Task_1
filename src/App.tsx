import { useState, useEffect, useCallback } from 'react';
import { Volume2, Mic, MicOff, Copy, Check, ArrowRightLeft, Sparkles, X } from 'lucide-react';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { HistoryPanel } from './components/HistoryPanel';
import { LanguageSelector } from './components/LanguageSelector';
import { useTranslation } from './hooks/useTranslation';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { TranslationHistoryItem } from './types';

function App() {
  const [isDarkMode, setIsDarkMode] = useLocalStorage<boolean>('theme_dark', true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  const [showSuccess, setShowSuccess] = useState(false);

  // Core translator state and callbacks from our hook
  const {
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
  } = useTranslation();

  // Manage body class for dark mode
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Trigger success banner briefly when a new translation comes in
  useEffect(() => {
    if (translatedText && !isLoading && !error) {
      setShowSuccess(true);
      const timer = setTimeout(() => setShowSuccess(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [translatedText, isLoading, error]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionInstance) {
        recognitionInstance.abort();
      }
    };
  }, [recognitionInstance]);

  // Copy target text helper
  const handleCopyText = useCallback(() => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }, [translatedText]);

  // TTS helper
  const handleSpeak = useCallback((text: string, langCode: string) => {
    if (!text.trim()) return;
    if ('speechSynthesis' in window) {
      // Cancel previous playback
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Basic language mapping for standard system voices
      const voiceMap: Record<string, string> = {
        en: 'en-US',
        hi: 'hi-IN',
        es: 'es-ES',
        fr: 'fr-FR',
        de: 'de-DE',
        ja: 'ja-JP',
        zh: 'zh-CN',
        ar: 'ar-SA',
      };
      
      utterance.lang = voiceMap[langCode] || langCode;
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Your browser does not support Speech Synthesis (Text-to-Speech).');
    }
  }, []);

  // Voice recognition (Speech-to-Text) handler
  const handleListen = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your current browser. Try Google Chrome.');
      return;
    }

    if (isListening) {
      if (recognitionInstance) {
        recognitionInstance.stop();
      }
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang === 'en' ? 'en-US' : sourceLang;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onerror = (e: any) => {
      console.error('Speech recognition error:', e);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setSourceText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
      }
    };

    recognition.start();
    setRecognitionInstance(recognition);
  }, [isListening, sourceLang, recognitionInstance, setSourceText]);

  // Load history item into the editor
  const handleSelectHistoryItem = useCallback((item: TranslationHistoryItem) => {
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    setSourceText(item.sourceText);
    setTranslatedText(item.translatedText);
    setError(null);
    setIsHistoryOpen(false); // Close history sidebar on select (mobile friendly)
  }, [setSourceLang, setTargetLang, setSourceText, setTranslatedText, setError]);

  return (
    <div className="min-h-screen grid-bg transition-colors duration-300 flex flex-col">
      {/* Premium background gradient blots */}
      <div className="absolute top-24 left-[10%] w-[35rem] h-[35rem] bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-24 right-[10%] w-[25rem] h-[25rem] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Header component */}
      <Header
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        setIsSettingsOpen={setIsSettingsOpen}
        isHistoryOpen={isHistoryOpen}
        setIsHistoryOpen={setIsHistoryOpen}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col justify-center">
        {/* Settings and History Panels */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          config={config}
          setConfig={setConfig}
        />

        <HistoryPanel
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          history={history}
          onSelect={handleSelectHistoryItem}
          onDelete={deleteHistoryItem}
          onClear={clearHistory}
        />

        {/* Translation workspace container */}
        <div className={`w-full transition-all duration-300 ${isHistoryOpen ? 'md:pr-96' : ''}`}>
          <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/20 dark:border-slate-800/40 relative shadow-2xl overflow-hidden animate-slide-up">
            
            {/* Ribbon element */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 via-indigo-500 to-purple-500" />
            
            {/* Custom selectors header */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-200/50 dark:border-slate-850/50 mb-6">
              
              {/* Source Lang dropdown */}
              <LanguageSelector
                label="Source Language"
                selectedLanguage={sourceLang}
                onSelectLanguage={setSourceLang}
                excludeLanguage={targetLang}
              />

              {/* Swap Languages Button */}
              <button
                type="button"
                onClick={handleSwap}
                className="group p-3 rounded-full bg-slate-100 hover:bg-brand-500 dark:bg-slate-850 hover:text-white text-slate-600 dark:text-slate-300 transition-all duration-300 transform hover:rotate-180 hover:scale-110 shadow-sm shadow-slate-200/50 dark:shadow-none"
                title="Swap source and target languages"
                aria-label="Swap languages"
              >
                <ArrowRightLeft className="h-4 w-4" />
              </button>

              {/* Target Lang dropdown */}
              <LanguageSelector
                label="Target Language"
                selectedLanguage={targetLang}
                onSelectLanguage={setTargetLang}
                excludeLanguage={sourceLang}
              />
            </div>

            {/* Input & Output grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch min-h-[280px]">
              
              {/* Input Area Panel */}
              <div className="flex flex-col rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/55 dark:border-slate-805/40 p-4 transition-all focus-within:border-brand-500/50 focus-within:ring-4 focus-within:ring-brand-500/5">
                <textarea
                  className="w-full flex-1 min-h-[180px] md:min-h-[220px] bg-transparent border-none outline-none resize-none text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-base md:text-lg leading-relaxed"
                  placeholder="Type or dictate text here to translate..."
                  value={sourceText}
                  onChange={(e) => {
                    if (e.target.value.length <= 5000) {
                      setSourceText(e.target.value);
                    }
                  }}
                  maxLength={5000}
                />

                {/* Input utility row */}
                <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-200/40 dark:border-slate-850/40">
                  <div className="flex items-center gap-1.5">
                    {/* Dictation */}
                    <button
                      type="button"
                      onClick={handleListen}
                      className={`p-2 rounded-xl transition-all duration-200 ${
                        isListening
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850'
                      }`}
                      title={isListening ? 'Stop listening' : 'Translate by voice dictation'}
                    >
                      {isListening ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
                    </button>

                    {/* Source TTS */}
                    <button
                      type="button"
                      onClick={() => handleSpeak(sourceText, sourceLang)}
                      disabled={!sourceText.trim()}
                      className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
                      title="Speak source text"
                    >
                      <Volume2 className="h-4.5 w-4.5" />
                    </button>

                    {/* Clear text */}
                    {sourceText && (
                      <button
                        type="button"
                        onClick={() => {
                          setSourceText('');
                          setTranslatedText('');
                          setError(null);
                        }}
                        className="p-1.5 rounded-lg text-xs font-semibold text-slate-450 hover:text-rose-500 transition-colors"
                        title="Clear input"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Character Counter */}
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500">
                    {sourceText.length} / 5000
                  </span>
                </div>
              </div>

              {/* Output Area Panel */}
              <div className={`flex flex-col rounded-2xl bg-white/40 dark:bg-slate-900/10 border p-4 transition-all relative overflow-hidden ${
                error ? 'border-rose-500/20 dark:border-rose-500/10 bg-rose-500/5' : 'border-slate-200/55 dark:border-slate-805/40'
              }`}>
                {/* Loader Overlay */}
                {isLoading && (
                  <div className="absolute inset-0 z-10 shimmer-bg flex flex-col items-center justify-center gap-3 backdrop-blur-[1px]">
                    <div className="h-10 w-10 rounded-full border-[3px] border-brand-200 dark:border-brand-900 border-t-brand-500 animate-spin" />
                    <span className="text-xs font-semibold tracking-wide text-brand-600 dark:text-brand-400 animate-pulse">
                      Translating...
                    </span>
                  </div>
                )}

                {/* Main content Area */}
                <div className="flex-1 min-h-[180px] md:min-h-[220px] overflow-y-auto">
                  {error ? (
                    <div className="text-left text-slate-700 dark:text-slate-300">
                      <h4 className="text-sm font-bold text-rose-500 flex items-center gap-1.5 mb-2">
                        Translation Error
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 max-w-md">
                        {error}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleTranslate()}
                        className="mt-4 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 transition-all"
                      >
                        Retry Translation
                      </button>
                    </div>
                  ) : translatedText ? (
                    <p className="text-left text-slate-800 dark:text-slate-100 text-base md:text-lg leading-relaxed break-words whitespace-pre-wrap">
                      {translatedText}
                    </p>
                  ) : (
                    <p className="text-left text-slate-400 dark:text-slate-600 text-sm md:text-base leading-relaxed italic mt-0.5">
                      Translation output will appear here...
                    </p>
                  )}
                </div>

                {/* Output utility row */}
                <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-200/40 dark:border-slate-850/40">
                  <div className="flex items-center gap-1.5">
                    {/* Speak translation */}
                    <button
                      type="button"
                      onClick={() => handleSpeak(translatedText, targetLang)}
                      disabled={!translatedText}
                      className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
                      title="Speak translated text"
                    >
                      <Volume2 className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Success feedback */}
                    {showSuccess && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/5 px-2.5 py-1.5 rounded-xl flex items-center gap-1 animate-fade-in mr-1 shrink-0">
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span>Success</span>
                      </span>
                    )}

                    {/* Copy to Clipboard */}
                    <button
                      type="button"
                      onClick={handleCopyText}
                      disabled={!translatedText}
                      className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200 flex items-center gap-1.5 text-xs font-semibold"
                      title="Copy translated text"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-500" />
                          <span className="text-emerald-500">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Large primary translate action button */}
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => handleTranslate()}
                disabled={isLoading || !sourceText.trim()}
                className="w-full sm:w-auto px-10 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 disabled:from-slate-200 disabled:to-slate-200 dark:disabled:from-slate-800 dark:disabled:to-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 hover:shadow-lg hover:shadow-brand-500/20 disabled:shadow-none focus:ring-4 focus:ring-brand-500/20 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="h-4.5 w-4.5 text-brand-200 group-hover:animate-bounce shrink-0" />
                    <span>Translate Text</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      </main>

      {/* Footer information */}
      <footer className="w-full py-6 text-center text-xs text-slate-400 dark:text-slate-500 border-t border-slate-200/50 dark:border-slate-850/50">
        <p>© 2026 AuraTranslate. Configurable LibreTranslate engine. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
