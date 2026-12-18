import { useState } from 'react';
import { X } from 'lucide-react';
import { Language, UserSettings } from '../types/analysis';

interface SettingsModalProps {
  open: boolean;
  lang: Language;
  settings: UserSettings;
  onSave: (next: UserSettings) => void;
  onClose: () => void;
}

export function SettingsModal({ open, lang, settings, onSave, onClose }: SettingsModalProps) {
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [githubToken, setGithubToken] = useState(settings.githubToken);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-md rounded-xl p-6 bg-[var(--bg)] border border-[var(--border)]">
        <div className="flex items-center justify-between mb-5">
          <h2 id="settings-title" className="text-base font-semibold">
            {lang === 'id' ? 'Kunci API (opsional)' : 'API keys (optional)'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 flex items-center justify-center btn-ghost cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="gemini-key" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Gemini API key (gemini-4-hydrogen)
            </label>
            <input
              id="gemini-key"
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full h-10 px-3 rounded-lg text-sm num border border-[var(--border)] bg-[var(--surface)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label htmlFor="gh-token" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              GitHub token
            </label>
            <input
              id="gh-token"
              type="password"
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
              placeholder="ghp_..."
              className="w-full h-10 px-3 rounded-lg text-sm num border border-[var(--border)] bg-[var(--surface)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <p className="text-xs text-[var(--ink-subtle)]">
            {lang === 'id'
              ? 'Disimpan hanya di localStorage browser Anda.'
              : 'Stored locally in your browser only.'}
          </p>
        </div>

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => {
              setGeminiApiKey('');
              setGithubToken('');
              onSave({ geminiApiKey: '', githubToken: '' });
              onClose();
            }}
            className="text-xs text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
          >
            {lang === 'id' ? 'Hapus' : 'Clear'}
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="h-9 px-4 text-sm btn-outline cursor-pointer">
              {lang === 'id' ? 'Batal' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => {
                onSave({ geminiApiKey: geminiApiKey.trim(), githubToken: githubToken.trim() });
                onClose();
              }}
              className="h-9 px-4 text-sm btn-primary cursor-pointer"
            >
              {lang === 'id' ? 'Simpan' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
