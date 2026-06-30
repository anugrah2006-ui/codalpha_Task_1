import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { LANGUAGES_LIST } from '../services/translationService';

interface LanguageSelectorProps {
  selectedLanguage: string;
  onSelectLanguage: (code: string) => void;
  excludeLanguage?: string;
  label: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onSelectLanguage,
  excludeLanguage,
  label,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = LANGUAGES_LIST.find((l) => l.code === selectedLanguage) || LANGUAGES_LIST[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredLanguages = LANGUAGES_LIST.filter(
    (lang) =>
      lang.code !== excludeLanguage &&
      (lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (lang.nativeName && lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  return (
    <div className="relative w-full sm:w-64" ref={dropdownRef}>
      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5 ml-1">
        {label}
      </span>
      
      {/* Selector Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          setSearchQuery('');
        }}
        className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/60 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-900/80 hover:border-slate-300 dark:hover:border-slate-700 focus:outline-none focus:ring-4 focus:ring-brand-500/10 transition-all duration-200"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-lg leading-none shrink-0" role="img" aria-label={currentLang.name}>
            {currentLang.flag}
          </span>
          <span className="truncate">{currentLang.name}</span>
          {currentLang.nativeName && (
            <span className="text-xs text-slate-400 dark:text-slate-500 font-normal truncate hidden xs:inline">
              ({currentLang.nativeName})
            </span>
          )}
        </div>
        <ChevronDown className={`h-4 w-4 text-slate-400 dark:text-slate-500 transition-transform duration-250 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Floating Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 z-50 glass-dropdown rounded-2xl shadow-2xl border border-slate-200/60 dark:border-slate-800/70 py-2 overflow-hidden animate-fade-in origin-top">
          {/* Search bar inside dropdown */}
          <div className="px-3 pb-2 pt-1 border-b border-slate-100 dark:border-slate-850">
            <div className="relative flex items-center">
              <Search className="absolute left-3 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                autoFocus
                placeholder="Search language..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200/65 dark:border-slate-805/75 focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* List options */}
          <div className="max-h-56 overflow-y-auto mt-1 px-1">
            {filteredLanguages.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-4">No results found</p>
            ) : (
              filteredLanguages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    onSelectLanguage(lang.code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-all ${
                    selectedLanguage === lang.code
                      ? 'bg-brand-500 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base shrink-0" role="img" aria-label={lang.name}>
                      {lang.flag}
                    </span>
                    <span>{lang.name}</span>
                    {lang.nativeName && (
                      <span className={`text-[10px] font-normal ${selectedLanguage === lang.code ? 'text-white/70' : 'text-slate-450'}`}>
                        ({lang.nativeName})
                      </span>
                    )}
                  </div>
                  {selectedLanguage === lang.code && (
                    <div className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
