import { useState } from 'react';
import { Search, ArrowRight, BookOpen, GitBranch, MessageSquare } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ReferenceArea,
  Cell,
} from 'recharts';
import { Language } from '../types/analysis';
import { NICHE_PRESETS } from '../data/presets';
import { ArcGauge, OdiRuler } from './VisualWidgets';

interface LandingPageProps {
  lang: Language;
  onLaunchAnalysis: (query: string) => void;
  onDownloadSampleDossier: () => void;
}

const PREVIEW_TREND = [
  { y: '21', r: 18, d: 8 },
  { y: '22', r: 30, d: 14 },
  { y: '23', r: 52, d: 28 },
  { y: '24', r: 78, d: 55 },
  { y: '25', r: 112, d: 86 },
  { y: '26', r: 148, d: 124 },
];

const PREVIEW_DOTS = [
  { x: 1.4, y: 8.6, c: 'var(--opportunity)' },
  { x: 2.3, y: 7.4, c: 'var(--opportunity)' },
  { x: 7.6, y: 4.1, c: 'var(--ink-subtle)' },
  { x: 8.2, y: 3.2, c: 'var(--ink-subtle)' },
];

export function LandingPage({ lang, onLaunchAnalysis }: LandingPageProps) {
  const [queryInput, setQueryInput] = useState('');
  const isId = lang === 'id';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLaunchAnalysis(queryInput.trim() || NICHE_PRESETS[0].query);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20">
      {/* Minimal search-first hero */}
      <section className="max-w-2xl mx-auto text-center">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-[var(--ink)]">
          {isId ? 'Temukan celah pasar.' : 'Find market gaps.'}
        </h1>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col sm:flex-row gap-2">
          <div className="flex items-center gap-2.5 flex-1 h-12 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] focus-within:border-[var(--accent)] focus-within:bg-[var(--bg)] transition-colors">
            <Search className="w-4 h-4 text-[var(--ink-subtle)] shrink-0" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="AI agent observability..."
              aria-label="Market niche"
              className="w-full bg-transparent text-sm focus:outline-none text-[var(--ink)]"
            />
          </div>
          <button
            type="submit"
            className="h-12 px-6 text-sm btn-primary cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5"
          >
            <span>{isId ? 'Pindai' : 'Scan'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {NICHE_PRESETS.map((preset) => (
            <button
              key={preset.query}
              type="button"
              onClick={() => onLaunchAnalysis(preset.query)}
              className="px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* Visual 3-card live dashboard preview (click any card to jump in!) */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onLaunchAnalysis(NICHE_PRESETS[0].query)}
          className="text-left rounded-xl p-5 border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] cursor-pointer transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)]">
            <span>ODI</span>
            <span className="text-[var(--opportunity)]">{isId ? 'Peluang tinggi' : 'Gap zone'}</span>
          </div>
          <div className="flex justify-center py-1">
            <ArcGauge value={16.2} max={20} size={136} />
          </div>
          <OdiRuler score={16.2} />
        </button>

        <button
          type="button"
          onClick={() => onLaunchAnalysis(NICHE_PRESETS[0].query)}
          className="text-left rounded-xl p-5 border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] cursor-pointer transition-colors flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)]">
            <span>{isId ? 'Tren' : 'Velocity'}</span>
            <span className="num text-[var(--accent)]">2021–2026</span>
          </div>
          <div className="h-[128px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PREVIEW_TREND} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <Area type="monotone" dataKey="r" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.14} strokeWidth={2} />
                <Area type="monotone" dataKey="d" stroke="var(--opportunity)" fill="var(--opportunity)" fillOpacity={0.14} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              {isId ? 'Riset' : 'Papers'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--opportunity)]" />
              {isId ? 'Permintaan' : 'Demand'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onLaunchAnalysis(NICHE_PRESETS[0].query)}
          className="text-left rounded-xl p-5 border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] cursor-pointer transition-colors flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)]">
            <span>White space</span>
            <span className="text-[var(--opportunity)]">2×2</span>
          </div>
          <div className="h-[128px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 6, right: 6, left: 6, bottom: 6 }}>
                <XAxis type="number" dataKey="x" domain={[0, 10]} hide />
                <YAxis type="number" dataKey="y" domain={[0, 10]} hide />
                <ReferenceArea
                  x1={0}
                  x2={5}
                  y1={5}
                  y2={10}
                  fill="var(--chart-zone-fill)"
                  stroke="var(--chart-zone-stroke)"
                  strokeDasharray="3 3"
                />
                <Scatter data={PREVIEW_DOTS}>
                  {PREVIEW_DOTS.map((d, i) => (
                    <Cell key={i} fill={d.c} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
            <span>{isId ? 'Sepi suplai' : 'Low supply'}</span>
            <span>{isId ? 'Padat' : 'Crowded'}</span>
          </div>
        </button>
      </section>

      {/* Ultra-minimal icon pipeline diagram */}
      <section className="mt-10 pt-8 border-t border-[var(--border)] flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs font-medium text-[var(--ink-muted)]">
        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)]">
          <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
          OpenAlex
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)]">
          <GitBranch className="w-3.5 h-3.5 text-[var(--warn)]" />
          GitHub
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)]">
          <MessageSquare className="w-3.5 h-3.5 text-[var(--opportunity)]" />
          Hacker News
        </span>
        <ArrowRight className="w-4 h-4 text-[var(--ink-subtle)]" />
        <span className="px-3 py-2 rounded-lg bg-[var(--opportunity-soft)] text-[var(--opportunity)] num font-semibold">
          ODI 0–20
        </span>
        <ArrowRight className="w-4 h-4 text-[var(--ink-subtle)]" />
        <span className="px-3 py-2 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
          3 Blueprints
        </span>
      </section>
    </main>
  );
}
