import { useState } from 'react';
import { Search } from 'lucide-react';
import { Language } from '../types/analysis';
import { COPY } from '../data/i18n';
import { NICHE_PRESETS } from '../data/presets';

interface LandingPageProps {
  lang: Language;
  onLaunchAnalysis: (query: string) => void;
  onDownloadSampleDossier: () => void;
}

export function LandingPage({ lang, onLaunchAnalysis, onDownloadSampleDossier }: LandingPageProps) {
  const [queryInput, setQueryInput] = useState('');
  const t = COPY[lang].landing;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = queryInput.trim();
    onLaunchAnalysis(cleaned || NICHE_PRESETS[0].query);
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-24">
      <section>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.12] text-[var(--ink)] max-w-2xl">
          {t.headline}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-xl">
          {t.subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row gap-2">
          <div className="flex items-center gap-2.5 flex-1 h-12 px-3.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] focus-within:border-[var(--accent)] focus-within:bg-[var(--bg)] transition-colors">
            <Search className="w-4 h-4 text-[var(--ink-subtle)] shrink-0" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={t.placeholder}
              aria-label="Market niche"
              className="w-full bg-transparent text-sm focus:outline-none text-[var(--ink)] placeholder:text-[var(--ink-subtle)]"
            />
          </div>
          <button type="submit" className="h-12 px-6 text-sm btn-primary cursor-pointer shrink-0">
            {t.submit}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--ink-muted)]">
          <span>{t.examples}</span>
          {NICHE_PRESETS.map((preset) => (
            <button
              key={preset.query}
              type="button"
              onClick={() => onLaunchAnalysis(preset.query)}
              className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink)] hover:decoration-[var(--ink)] cursor-pointer transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-20 pt-8 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-6">
        {t.pillars.map((p) => (
          <div key={p.name}>
            <div className="text-sm font-semibold text-[var(--ink)]">{p.name}</div>
            <div className="text-sm text-[var(--ink-muted)] mt-1">{p.desc}</div>
          </div>
        ))}
      </section>

      <section className="mt-12 pt-8 border-t border-[var(--border)]">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5">
          <h2 className="text-sm font-semibold text-[var(--ink)]">{t.scaleTitle}</h2>
          <code className="num text-xs text-[var(--ink-muted)]">
            Importance + max(Importance − Satisfaction, 0)
          </code>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {t.scale.map((item) => (
            <div key={item.range} className="border-t border-[var(--border)] pt-3">
              <div className="num text-base font-medium text-[var(--ink)]">{item.range}</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-14 pt-6 border-t border-[var(--border)]">
        <button
          type="button"
          onClick={onDownloadSampleDossier}
          className="text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 cursor-pointer"
        >
          {t.sample}
        </button>
      </div>
    </main>
  );
}
