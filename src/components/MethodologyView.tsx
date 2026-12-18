import { ArrowRight, BookOpen, GitBranch, MessageSquare, Layers } from 'lucide-react';
import { Language } from '../types/analysis';
import { OdiRuler } from './VisualWidgets';

export function MethodologyView({ lang }: { lang: Language }) {
  const isId = lang === 'id';

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 pb-24 space-y-8">
      <h1 className="text-xl font-bold tracking-tight">{isId ? 'Metode' : 'Methodology'}</h1>

      {/* Visual pipeline diagram */}
      <section className="rounded-xl p-6 border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium">
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
              OpenAlex
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
              <GitBranch className="w-3.5 h-3.5 text-[var(--warn)]" />
              GitHub
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
              <MessageSquare className="w-3.5 h-3.5 text-[var(--opportunity)]" />
              Hacker News
            </span>
          </div>

          <ArrowRight className="w-5 h-5 text-[var(--ink-subtle)]" />

          <div className="px-4 py-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
            <div className="num text-sm font-semibold">I + max(I − S, 0)</div>
            <div className="text-[11px] text-[var(--ink-subtle)] mt-1">Ulwick ODI</div>
          </div>

          <ArrowRight className="w-5 h-5 text-[var(--ink-subtle)]" />

          <div className="px-4 py-5 rounded-xl bg-[var(--opportunity-soft)] text-[var(--opportunity)] text-center inline-flex items-center gap-2 font-semibold">
            <Layers className="w-4 h-4" />
            <span>3 Blueprints</span>
          </div>
        </div>
      </section>

      {/* Visual 2x2 Quadrant Matrix */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl p-5 border border-[var(--border)] bg-[var(--bg)]">
          <div className="text-xs font-semibold mb-4">2×2 White space</div>
          <div className="grid grid-cols-2 gap-2 text-xs text-center font-medium">
            <div className="rounded-lg p-5 bg-[var(--opportunity-soft)] text-[var(--opportunity)]">
              Blue Ocean
            </div>
            <div className="rounded-lg p-5 bg-[var(--accent-soft)] text-[var(--accent)]">
              Emerging
            </div>
            <div className="rounded-lg p-5 bg-[var(--surface)] text-[var(--ink-muted)]">
              Low urgency
            </div>
            <div className="rounded-lg p-5 bg-[var(--warn-soft)] text-[var(--warn)]">
              Crowded
            </div>
          </div>
          <div className="flex justify-between text-[10px] text-[var(--ink-subtle)] mt-2 px-1">
            <span>{isId ? '← Suplai rendah' : '← Low supply'}</span>
            <span>{isId ? 'Suplai tinggi →' : 'High supply →'}</span>
          </div>
        </div>

        <div className="rounded-xl p-5 border border-[var(--border)] bg-[var(--bg)] flex flex-col justify-between gap-4">
          <div className="text-xs font-semibold">ODI 0–20</div>
          <OdiRuler score={15.2} />
          <div className="grid grid-cols-4 gap-1 text-center text-[11px] text-[var(--ink-muted)]">
            <span>&lt;10</span>
            <span>10–12</span>
            <span>12–15</span>
            <span className="text-[var(--opportunity)] font-semibold">&gt;15</span>
          </div>
        </div>
      </section>
    </main>
  );
}
