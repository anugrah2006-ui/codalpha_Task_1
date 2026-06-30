import React, { useState } from 'react';
import { X, Check, AlertTriangle, RefreshCw } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: any;
  setConfig: (c: any) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');

  if (!isOpen) return null;

  const testConnection = async () => {
    setTestStatus('testing');
    setTestMessage('');
    
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: 'Connection check test',
          source: 'en',
          target: 'es',
        }),
      });

      if (response.ok) {
        setTestStatus('success');
        setTestMessage('Successfully connected to the secure Groq translation backend!');
      } else {
        throw new Error(`Server returned code ${response.status}`);
      }
    } catch (error: any) {
      setTestStatus('error');
      setTestMessage('Failed to connect to backend server. Make sure the Node server is running.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark overlay with blur */}
      <div 
        className="fixed inset-0 bg-slate-950/45 dark:bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative w-full max-w-lg glass-panel rounded-3xl shadow-2xl border border-white/20 dark:border-slate-800/40 p-6 overflow-hidden animate-slide-up">
        {/* Glow effect in background */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-36 h-36 bg-brand-500/15 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-slate-850/50 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">API Settings & Security</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Secure server-side LLM processing</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content panel */}
        <div className="space-y-5">
          <div className="space-y-4 text-sm text-slate-600 dark:text-slate-350">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-150 dark:border-slate-850">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-450">Translation Engine</span>
                <span className="text-xs font-bold text-brand-500">Groq Cloud AI</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-150 dark:border-slate-850">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-450">Active Model</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Llama 3.3 (70B)</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-150 dark:border-slate-850">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-450">API Key Security</span>
                <span className="text-xs font-bold text-emerald-500 flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  Environment Secure
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-450 dark:text-slate-500">
              The application uses an Express Node.js proxy backend to securely interact with the Groq API. 
              The Groq API Key is loaded via server environment variables, preventing exposure of credentials in client-side code.
            </p>
          </div>

          {/* Test Status Feedback */}
          {testStatus !== 'idle' && (
            <div className={`p-3 rounded-xl flex items-start gap-2.5 text-xs border transition-all ${
              testStatus === 'testing' ? 'bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-350 border-slate-200 dark:border-slate-800' :
              testStatus === 'success' ? 'bg-emerald-500/10 dark:bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' :
              'bg-amber-500/10 dark:bg-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-500/20'
            }`}>
              {testStatus === 'testing' && <RefreshCw className="h-4 w-4 animate-spin shrink-0 text-brand-500" />}
              {testStatus === 'success' && <Check className="h-4 w-4 shrink-0 text-emerald-500" />}
              {testStatus === 'error' && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />}
              <span className="leading-normal">{testMessage || 'Testing connection to server...'}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200/50 dark:border-slate-850/50 gap-3">
            <button
              type="button"
              onClick={testConnection}
              disabled={testStatus === 'testing'}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-xs font-semibold text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 disabled:opacity-50 transition-all duration-200 flex items-center gap-1.5"
            >
              {testStatus === 'testing' ? 'Testing...' : 'Test Connection'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 shadow-md shadow-brand-500/20 transition-all duration-200"
            >
              Close Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
