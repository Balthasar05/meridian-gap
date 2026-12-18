import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  Cell,
} from 'recharts';
import { Download, Play, Trash2, RotateCcw } from 'lucide-react';
import { Language, SavedPortfolioItem } from '../types/analysis';
import { COPY } from '../data/i18n';
import { MeterBar } from './VisualWidgets';

interface PortfolioViewProps {
  lang: Language;
  items: SavedPortfolioItem[];
  onRunLive: (query: string) => void;
  onRemove: (id: string) => void;
  onResetBenchmarks: () => void;
  onExportReport: () => void;
}

export function PortfolioView({
  lang,
  items,
  onRunLive,
  onRemove,
  onResetBenchmarks,
  onExportReport,
}: PortfolioViewProps) {
  const t = COPY[lang].portfolio;
  const sorted = [...items].sort((a, b) => b.odiScore - a.odiScore);

  const barData = sorted.map((item) => ({
    name: item.query.length > 20 ? `${item.query.slice(0, 19)}…` : item.query,
    odi: item.odiScore,
  }));

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-xl font-bold tracking-tight">{t.title}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetBenchmarks}
            aria-label={t.restore}
            title={t.restore}
            className="h-9 w-9 btn-outline cursor-pointer inline-flex items-center justify-center"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onExportReport}
            disabled={sorted.length === 0}
            className="h-9 px-3.5 text-xs btn-primary cursor-pointer inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>.md</span>
          </button>
        </div>
      </div>

      {/* 2 Visuals Side by Side */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)]">
          <div className="flex items-center justify-between mb-2 text-xs font-semibold">
            <span>ODI Ranking</span>
            <span className="num text-[var(--ink-subtle)]">0–20</span>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 0 }}>
                <XAxis type="number" domain={[0, 20]} tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="odi" name="ODI" radius={[0, 4, 4, 0]}>
                  {barData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.odi >= 12 ? 'var(--opportunity)' : 'var(--accent)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)]">
          <div className="flex items-center justify-between mb-2 text-xs font-semibold">
            <span>{t.chartTitle}</span>
            <span className="num text-[var(--opportunity)]">2×2</span>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 6, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis type="number" dataKey="supplySatisfaction" domain={[0, 10]} tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                <YAxis type="number" dataKey="importance" domain={[0, 10]} tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                <ZAxis type="number" dataKey="odiScore" range={[90, 260]} />
                <ReferenceArea
                  x1={0}
                  x2={5.5}
                  y1={6}
                  y2={10}
                  fill="var(--chart-zone-fill)"
                  stroke="var(--chart-zone-stroke)"
                  strokeDasharray="3 3"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as SavedPortfolioItem;
                    return (
                      <div className="rounded-lg px-2.5 py-1.5 bg-[var(--bg)] border border-[var(--border)] text-xs">
                        <div className="font-medium">{item.query}</div>
                        <div className="num text-[var(--opportunity)]">ODI {item.odiScore}</div>
                      </div>
                    );
                  }}
                />
                <Scatter data={sorted}>
                  {sorted.map((item) => (
                    <Cell
                      key={item.id}
                      fill={item.odiScore >= 12 ? 'var(--opportunity)' : 'var(--accent)'}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Visual minimal rows */}
      <section className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
        {sorted.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--ink-muted)]">{t.empty}</p>
        ) : (
          sorted.map((item) => (
            <div
              key={item.id}
              className="py-3.5 grid grid-cols-12 items-center gap-3 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg"
            >
              <div className="col-span-6 sm:col-span-5 font-medium text-sm truncate">
                {item.query}
              </div>
              <div className="col-span-3 sm:col-span-3 flex items-center gap-2">
                <MeterBar
                  value={item.odiScore}
                  max={20}
                  color={item.odiScore >= 12 ? 'var(--opportunity)' : 'var(--accent)'}
                  height={6}
                />
                <span className="num text-xs font-semibold w-8 text-right">{item.odiScore}</span>
              </div>
              <div className="hidden sm:flex sm:col-span-2 items-center gap-1.5 text-[10px] num text-[var(--ink-subtle)]">
                <span className="w-2 h-2 rounded-full bg-[var(--accent)]" title="Research" />
                {item.researchScore}
                <span className="w-2 h-2 rounded-full bg-[var(--opportunity)] ml-1" title="Demand" />
                {item.demandScore}
              </div>
              <div className="col-span-3 sm:col-span-2 flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onRunLive(item.query)}
                  aria-label={`Run ${item.query}`}
                  className="h-8 w-8 btn-outline cursor-pointer inline-flex items-center justify-center"
                >
                  <Play className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.query}`}
                  className="h-8 w-8 btn-ghost inline-flex items-center justify-center hover:text-[var(--danger)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
