import React from 'react';
import { Languages, Settings, Moon, Sun, History } from 'lucide-react';

interface HeaderProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  setIsSettingsOpen: (val: boolean) => void;
  isHistoryOpen: boolean;
  setIsHistoryOpen: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDarkMode,
  setIsDarkMode,
  setIsSettingsOpen,
  isHistoryOpen,
  setIsHistoryOpen,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-slate-200/50 dark:border-slate-800/40 px-6 py-4 flex items-center justify-between">
      {/* Brand logo & name */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/20 dark:shadow-brand-500/10">
          <Languages className="h-5 w-5 animate-pulse-slow" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white m-0 leading-none">
            Aura<span className="text-brand-500">Translate</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Production-ready AI translation
          </p>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2">
        {/* History button */}
        <button
          onClick={() => setIsHistoryOpen(!isHistoryOpen)}
          className={`p-2.5 rounded-xl transition-all duration-200 flex items-center gap-1.5 text-sm font-medium ${
            isHistoryOpen
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/15'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
          }`}
          title="Toggle Translation History"
          aria-label="Toggle History"
        >
          <History className="h-4 w-4" />
          <span className="hidden sm:inline">History</span>
        </button>

        {/* Settings button */}
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-all duration-200"
          title="Translation Server Settings"
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
        </button>

        {/* Dark Mode toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-all duration-200"
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
};
