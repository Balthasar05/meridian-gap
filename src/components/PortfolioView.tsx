import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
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

  const compactNum = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24">
      <div className="flex items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetBenchmarks}
            className="h-9 px-3 text-xs font-medium btn-outline cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.restore}</span>
          </button>
          <button
            type="button"
            onClick={onExportReport}
            disabled={sorted.length === 0}
            className="h-9 px-3.5 text-xs btn-primary cursor-pointer inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.export}</span>
          </button>
        </div>
      </div>

      {/* Scatter comparison */}
      <section className="pb-8 border-b border-[var(--border)]">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-sm font-semibold">{t.chartTitle}</h2>
          <span className="num text-xs text-[var(--ink-subtle)]">{sorted.length}</span>
        </div>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 6, right: 16, left: -18, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis type="number" dataKey="supplySatisfaction" domain={[0, 10]} tick={{ fontSize: 11, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
              <YAxis type="number" dataKey="importance" domain={[0, 10]} tick={{ fontSize: 11, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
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
                    <div className="rounded-lg px-3 py-2 bg-[var(--bg)] border border-[var(--border)] text-xs">
                      <div className="font-medium">{item.query}</div>
                      <div className="num text-[var(--ink-muted)] mt-0.5">ODI {item.odiScore} / 20</div>
                    </div>
                  );
                }}
              />
              <Scatter data={sorted}>
                {sorted.map((item) => (
                  <Cell
                    key={item.id}
                    fill={item.odiScore >= 13.5 ? 'var(--opportunity)' : 'var(--accent)'}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Clean single-line data table */}
      <section className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs font-medium text-[var(--ink-subtle)]">
              <th className="py-3 pr-4">{t.cols.niche}</th>
              <th className="py-3 pr-4">{t.cols.odi}</th>
              <th className="py-3 pr-4 hidden md:table-cell">{t.cols.zone}</th>
              <th className="py-3 pr-4 hidden sm:table-cell">{t.cols.signals}</th>
              <th className="py-3 text-right">{t.cols.action}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-[var(--ink-muted)]">
                  {t.empty}
                </td>
              </tr>
            ) : (
              sorted.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--surface)] transition-colors">
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    <div className="font-medium text-[var(--ink)]">{item.query}</div>
                  </td>
                  <td className="py-3.5 pr-4 num font-medium text-[var(--opportunity)] whitespace-nowrap">
                    {item.odiScore}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[var(--ink-muted)] whitespace-nowrap hidden md:table-cell">
                    {item.quadrant}
                  </td>
                  <td className="py-3.5 pr-4 num text-xs text-[var(--ink-subtle)] whitespace-nowrap hidden sm:table-cell">
                    {compactNum(item.paperCount)}p / {compactNum(item.repoCount)}r / {compactNum(item.hnHits)}hn
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRunLive(item.query)}
                        className="h-8 px-2.5 text-xs font-medium btn-outline cursor-pointer inline-flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" />
                        <span className="hidden sm:inline">{t.rerun}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.query}`}
                        className="w-8 h-8 btn-ghost inline-flex items-center justify-center hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
