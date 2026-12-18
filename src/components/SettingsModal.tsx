import { useState } from 'react';
import { X, ShieldCheck, Sparkles, Github } from 'lucide-react';
import { UserSettings } from '../types/analysis';

interface SettingsModalProps {
  open: boolean;
  settings: UserSettings;
  onSave: (next: UserSettings) => void;
  onClose: () => void;
}

export function SettingsModal({ open, settings, onSave, onClose }: SettingsModalProps) {
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [githubToken, setGithubToken] = useState(settings.githubToken);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-lg rounded-3xl p-6 sm:p-7 m3-card-lowest shadow-none">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-primary)] mb-1">
              Bring Your Own Key (Optional)
            </p>
            <h2 id="settings-modal-title" className="text-xl font-bold">
              API Keys & Deep Synthesis
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full m3-card-low flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl p-3.5 mb-5 bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)] text-xs flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Meridian runs 100% client-side. Keys are stored strictly in your browser&apos;s{' '}
            <code className="font-mono-tabular">localStorage</code> and never sent to any Meridian backend. Live
            analysis works out-of-the-box even without keys.
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold mb-1.5" htmlFor="gemini-key-input">
              <Sparkles className="w-4 h-4 text-[var(--md-sys-color-primary)]" />
              Google Gemini API Key (<code className="font-mono-tabular text-xs">gemini-4-hydrogen</code>)
            </label>
            <input
              id="gemini-key-input"
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full h-11 px-4 rounded-xl text-sm font-mono-tabular m3-card-low focus:outline-none focus:border-[var(--md-sys-color-primary)]"
            />
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1">
              Upgrades concept blueprints with live Gemini 4 Hydrogen structured synthesis over real fetched citations.
            </p>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold mb-1.5" htmlFor="github-token-input">
              <Github className="w-4 h-4" />
              GitHub Personal Access Token (Optional)
            </label>
            <input
              id="github-token-input"
              type="password"
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
              placeholder="ghp_... or github_pat_..."
              className="w-full h-11 px-4 rounded-xl text-sm font-mono-tabular m3-card-low focus:outline-none focus:border-[var(--md-sys-color-primary)]"
            />
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1">
              Lifts GitHub&apos;s unauthenticated search rate limit (10 req/min) up to 30 req/min &amp; 5,000 req/hr.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 mt-7 pt-4 border-t border-[var(--md-sys-color-outline-variant)]">
          <button
            type="button"
            onClick={() => {
              setGeminiApiKey('');
              setGithubToken('');
              onSave({ geminiApiKey: '', githubToken: '' });
              onClose();
            }}
            className="px-4 py-2 rounded-full text-xs font-medium text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-error)] cursor-pointer"
          >
            Clear Saved Keys
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm font-medium m3-card-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave({ geminiApiKey: geminiApiKey.trim(), githubToken: githubToken.trim() });
                onClose();
              }}
              className="px-5 py-2 rounded-full text-sm font-semibold bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
