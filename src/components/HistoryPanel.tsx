import React from 'react';
import { X, Trash2, ArrowRight, Clipboard, Check } from 'lucide-react';
import type { TranslationHistoryItem } from '../types';
import { LANGUAGES_LIST } from '../services/translationService';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: TranslationHistoryItem[];
  onSelect: (item: TranslationHistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  isOpen,
  onClose,
  history,
  onSelect,
  onDelete,
  onClear,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const getLanguageDetails = (code: string) => {
    const lang = LANGUAGES_LIST.find((l) => l.code === code);
    return lang ? `${lang.flag || ''} ${lang.name}` : code.toUpperCase();
  };

  const copyToClipboard = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent selecting the item
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/20 dark:bg-black/40 backdrop-blur-xs z-35 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer Container */}
      <div
        className={`fixed top-[73px] right-0 bottom-0 z-40 w-full max-w-sm glass-panel border-l border-slate-200/50 dark:border-slate-800/40 shadow-2xl transition-transform duration-300 ease-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-850/50">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-800 dark:text-white">Recent Translations</h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-brand-100 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              {history.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClear}
                className="text-xs flex items-center gap-1 text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-2 py-1.5 rounded-lg transition-colors"
                title="Clear all history"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500">
              <div className="h-12 w-12 rounded-full border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center mb-3">
                <Trash2 className="h-5 w-5 opacity-40" />
              </div>
              <p className="text-sm font-medium">Your translation history is empty.</p>
              <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                Translations you perform will be saved here automatically.
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                className="group relative text-left p-3.5 rounded-2xl bg-white/50 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-805/40 hover:border-brand-500/50 dark:hover:border-brand-500/40 hover:bg-white dark:hover:bg-slate-900/70 hover:shadow-lg hover:shadow-slate-100 dark:hover:shadow-none transition-all duration-200 cursor-pointer overflow-hidden animate-fade-in"
              >
                {/* Language Flow */}
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 mb-2">
                  <span>{getLanguageDetails(item.sourceLang)}</span>
                  <ArrowRight className="h-3 w-3 shrink-0" />
                  <span>{getLanguageDetails(item.targetLang)}</span>
                </div>

                {/* Text Snip */}
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 line-clamp-2 break-words">
                    {item.sourceText}
                  </p>
                  <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 line-clamp-2 break-words border-l-2 border-brand-500/30 pl-2">
                    {item.translatedText}
                  </p>
                </div>

                {/* Hover Utilities */}
                <div className="absolute right-2 top-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => copyToClipboard(item.translatedText, item.id, e)}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-750 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
                    title="Copy translation"
                  >
                    {copiedId === item.id ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Clipboard className="h-3 w-3" />
                    )}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-750 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                    title="Delete record"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};
