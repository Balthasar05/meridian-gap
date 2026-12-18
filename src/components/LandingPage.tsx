import { useState } from 'react';
import {
  Search,
  ArrowRight,
  Check,
  X as XIcon,
  Download,
  BookOpen,
  GitBranch,
  MessageSquareWarning,
  Compass,
} from 'lucide-react';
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
  const t = COPY[lang];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = queryInput.trim();
    onLaunchAnalysis(cleaned || NICHE_PRESETS[0].query);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
      {/* HERO SECTION: Editorial M3 Bento */}
      <section className="pt-10 sm:pt-14 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl p-6 sm:p-10 m3-card-low">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono-tabular font-medium bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--md-sys-color-tertiary)]" />
              {t.hero.eyebrow}
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] mb-5">
              {t.hero.titlePrefix}{' '}
              <span className="font-serif-accent italic font-medium text-[var(--md-sys-color-primary)]">
                {t.hero.titleItalic}
              </span>{' '}
              {t.hero.titleSuffix}
            </h1>

            <p className="text-base sm:text-lg text-[var(--md-sys-color-on-surface-variant)] leading-relaxed max-w-2xl mb-7">
              {t.hero.subtitle}
            </p>
          </div>

          <div>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl sm:rounded-full m3-card-lowest"
            >
              <div className="flex items-center gap-2.5 flex-1 pl-3">
                <Search className="w-4 h-4 text-[var(--md-sys-color-on-surface-variant)] shrink-0" />
                <input
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  aria-label="Market niche query"
                  className="w-full h-10 bg-transparent text-sm focus:outline-none text-[var(--md-sys-color-on-surface)]"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-6 rounded-full text-sm font-semibold bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:opacity-95 transition-opacity cursor-pointer flex items-center justify-center gap-2 shrink-0"
              >
                <span>{t.hero.searchButton}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4">
              <p className="text-xs font-mono-tabular text-[var(--md-sys-color-on-surface-variant)] mb-2">
                {t.hero.presetsLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {NICHE_PRESETS.map((preset) => (
                  <button
                    key={preset.query}
                    type="button"
                    onClick={() => onLaunchAnalysis(preset.query)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-medium m3-card-lowest hover:bg-[var(--md-sys-color-primary-container)] hover:text-[var(--md-sys-color-on-primary-container)] transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <span>{preset.label}</span>
                    <span className="font-mono-tabular text-[11px] text-[var(--md-sys-color-tertiary)]">
                      {preset.teaserOdi}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-5 text-xs font-mono-tabular text-[var(--md-sys-color-on-surface-variant)]">
              {t.hero.zeroWallNote}
            </p>
          </div>
        </div>

        {/* RIGHT BENTO: Live Proof Preview Card */}
        <div className="lg:col-span-5 rounded-3xl p-6 sm:p-8 m3-card-lowest flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                Benchmark Blueprint Readout
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-tabular font-semibold bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]">
                Blue Ocean Lab-to-Market
              </span>
            </div>

            <div className="rounded-2xl p-5 m3-card-low mb-4">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mb-1">Niche Investigated</div>
                  <div className="text-lg font-bold">AI agent observability</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono-tabular text-[var(--md-sys-color-on-surface-variant)]">ODI SCORE</div>
                  <div className="text-3xl font-extrabold font-mono-tabular text-[var(--md-sys-color-tertiary)]">
                    16.2<span className="text-sm font-normal text-[var(--md-sys-color-on-surface-variant)]">/20</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[var(--md-sys-color-outline-variant)] grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl p-2 m3-card-lowest">
                  <BookOpen className="w-3.5 h-3.5 mx-auto mb-1 text-[var(--md-sys-color-primary)]" />
                  <div className="text-xs font-mono-tabular font-semibold">OpenAlex</div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Research Velocity</div>
                </div>
                <div className="rounded-xl p-2 m3-card-lowest">
                  <GitBranch className="w-3.5 h-3.5 mx-auto mb-1 text-[var(--md-sys-color-warning)]" />
                  <div className="text-xs font-mono-tabular font-semibold">GitHub</div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Stale &amp; Issues</div>
                </div>
                <div className="rounded-xl p-2 m3-card-lowest">
                  <MessageSquareWarning className="w-3.5 h-3.5 mx-auto mb-1 text-[var(--md-sys-color-tertiary)]" />
                  <div className="text-xs font-mono-tabular font-semibold">HN Algolia</div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Buyer Pain</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-4 m3-card-container mb-5">
              <div className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-primary)] mb-1">
                Synthesized Wedge #1
              </div>
              <div className="font-bold text-sm mb-1">TraceGuard Replay Engine</div>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                Deterministic step-level trace debugger and semantic loop-breaker for multi-agent production workflows.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onLaunchAnalysis('AI agent observability')}
            className="w-full h-11 rounded-full text-sm font-semibold bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-2"
          >
            <Compass className="w-4 h-4" />
            <span>Inspect Live Triangulation Now</span>
          </button>
        </div>
      </section>

      {/* SECTION 2: ANTI-SLOP COMPARISON MATRIX */}
      <section className="py-10">
        <div className="mb-6">
          <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-primary)] mb-1.5">
            {t.comparison.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t.comparison.title}</h2>
        </div>

        <div className="rounded-3xl overflow-hidden m3-card-lowest">
          <div className="grid grid-cols-1 md:grid-cols-12 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] text-xs font-mono-tabular uppercase tracking-wider">
            <div className="md:col-span-3 p-4 text-[var(--md-sys-color-on-surface-variant)]">Dimension</div>
            <div className="md:col-span-4 p-4 text-[var(--md-sys-color-error)]">{t.comparison.leftTitle}</div>
            <div className="md:col-span-5 p-4 text-[var(--md-sys-color-tertiary)]">{t.comparison.rightTitle}</div>
          </div>
          {t.comparison.rows.map((row) => (
            <div
              key={row.aspect}
              className="grid grid-cols-1 md:grid-cols-12 border-b last:border-b-0 border-[var(--md-sys-color-outline-variant)] text-sm"
            >
              <div className="md:col-span-3 p-4 font-semibold">{row.aspect}</div>
              <div className="md:col-span-4 p-4 text-[var(--md-sys-color-on-surface-variant)] flex items-start gap-2">
                <XIcon className="w-4 h-4 text-[var(--md-sys-color-error)] shrink-0 mt-0.5" />
                <span>{row.slop}</span>
              </div>
              <div className="md:col-span-5 p-4 flex items-start gap-2 bg-[var(--md-sys-color-surface-container-low)]/50">
                <Check className="w-4 h-4 text-[var(--md-sys-color-tertiary)] shrink-0 mt-0.5" />
                <span>{row.meridian}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: 3-STEP USER JOURNEY */}
      <section className="py-10">
        <div className="mb-6">
          <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-primary)] mb-1.5">
            {t.journey.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t.journey.title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.journey.steps.map((step) => (
            <div key={step.num} className="rounded-3xl p-6 m3-card-low flex flex-col justify-between">
              <div>
                <div className="text-2xl font-mono-tabular font-bold text-[var(--md-sys-color-primary)] mb-3">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: MATHEMATICAL FORMULA & TIERS */}
      <section className="py-8">
        <div className="rounded-3xl p-6 sm:p-9 m3-card-low">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-tertiary)] mb-1.5">
                {t.formulaBanner.eyebrow}
              </p>
              <h2 className="text-2xl font-bold tracking-tight mb-3">{t.formulaBanner.title}</h2>
              <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] leading-relaxed mb-4">
                {t.formulaBanner.desc}
              </p>
              <div className="inline-block rounded-2xl px-4 py-3 m3-card-lowest font-mono-tabular text-xs sm:text-sm">
                ODI = Importance + max(Importance − Satisfaction, 0)
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {t.formulaBanner.tiers.map((tier) => (
                <div key={tier.range} className="rounded-2xl p-4 m3-card-lowest">
                  <div className="font-mono-tabular text-base font-bold text-[var(--md-sys-color-primary)]">
                    {tier.range}
                  </div>
                  <div className="font-semibold text-sm mt-0.5">{tier.label}</div>
                  <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1">{tier.meaning}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: BOTTOM CONVERSION BANNER */}
      <section className="pt-8">
        <div className="rounded-3xl p-7 sm:p-10 bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">{t.bottomCta.title}</h2>
            <p className="text-sm opacity-90 leading-relaxed">{t.bottomCta.desc}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onLaunchAnalysis(NICHE_PRESETS[0].query)}
              className="h-11 px-6 rounded-full text-sm font-semibold bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] cursor-pointer flex items-center gap-2"
            >
              <span>{t.bottomCta.primary}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onDownloadSampleDossier}
              className="h-11 px-5 rounded-full text-sm font-semibold bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface)] border border-[var(--md-sys-color-outline-variant)] cursor-pointer flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{t.bottomCta.secondary}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
