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
  const sorted = [...items].sort((a, b) => b.odiScore - a.odiScore);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-primary)] mb-1">
            {lang === 'id' ? 'MATRIKS PELUANG TERSIMPAN' : 'SAVED OPPORTUNITY MATRIX'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {lang === 'id' ? 'Portofolio Peluang Usaha' : 'Venture Opportunity Portfolio'}
          </h1>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-1">
            {lang === 'id'
              ? 'Bandingkan celah pasar tersimpan secara berdampingan atau klik pindai ulang langsung.'
              : 'Compare saved market gaps side by side or click any benchmark to re-triangulate live data.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onResetBenchmarks}
            className="h-10 px-4 rounded-full text-xs font-medium m3-card-low cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore 2026 Benchmarks</span>
          </button>
          <button
            type="button"
            onClick={onExportReport}
            disabled={sorted.length === 0}
            className="h-10 px-5 rounded-full text-xs font-semibold bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Portfolio (.md)</span>
          </button>
        </div>
      </div>

      {/* SCATTER COMPARISON */}
      <section className="rounded-3xl p-6 m3-card-lowest mb-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="font-bold text-base">Portfolio White Space Comparison</h2>
          <span className="text-xs font-mono-tabular text-[var(--md-sys-color-on-surface-variant)]">
            {sorted.length} tracked niches
          </span>
        </div>
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, left: -12, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis
                type="number"
                dataKey="supplySatisfaction"
                name="Supply Satisfaction"
                domain={[0, 10]}
                tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }}
              />
              <YAxis
                type="number"
                dataKey="importance"
                name="Importance"
                domain={[0, 10]}
                tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }}
              />
              <ZAxis type="number" dataKey="odiScore" range={[120, 360]} />
              <ReferenceArea
                x1={0}
                x2={5.5}
                y1={6}
                y2={10}
                fill="var(--chart-whitespace-fill)"
                stroke="var(--chart-whitespace-stroke)"
                strokeDasharray="4 4"
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const item = payload[0].payload as SavedPortfolioItem;
                  return (
                    <div className="rounded-xl p-3 m3-card-lowest text-xs space-y-1">
                      <div className="font-bold">{item.query}</div>
                      <div className="font-mono-tabular">
                        ODI: <strong>{item.odiScore}/20</strong> · {item.quadrant}
                      </div>
                      <div className="text-[var(--md-sys-color-on-surface-variant)]">{item.topConceptTitle}</div>
                    </div>
                  );
                }}
              />
              <Scatter data={sorted}>
                {sorted.map((item) => (
                  <Cell
                    key={item.id}
                    fill={item.odiScore >= 13.5 ? 'var(--md-sys-color-tertiary)' : 'var(--md-sys-color-primary)'}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* RANKED TABLE */}
      <section className="rounded-3xl overflow-hidden m3-card-lowest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                <th className="p-4">Niche &amp; Top Wedge</th>
                <th className="p-4">ODI Score</th>
                <th className="p-4">Quadrant</th>
                <th className="p-4">Signal Footprint</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[var(--md-sys-color-on-surface-variant)]">
                    No saved niches yet. Run an analysis in the Workbench and click Save to Portfolio.
                  </td>
                </tr>
              ) : (
                sorted.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b last:border-b-0 border-[var(--md-sys-color-outline-variant)] hover:bg-[var(--md-sys-color-surface-container-low)]/50"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{item.query}</span>
                        {item.isBenchmark && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-tabular m3-card-low">
                            Benchmark
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--md-sys-color-primary)] font-medium mt-0.5">
                        {item.topConceptTitle}
                      </div>
                      <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-0.5 max-w-md">
                        {item.topConceptOneLiner}
                      </div>
                    </td>
                    <td className="p-4 font-mono-tabular">
                      <span className="text-lg font-bold text-[var(--md-sys-color-tertiary)]">{item.odiScore}</span>
                      <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]"> / 20</span>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]">
                        {item.quadrant}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-mono-tabular text-[var(--md-sys-color-on-surface-variant)]">
                      {item.paperCount.toLocaleString()} papers · {item.repoCount.toLocaleString()} repos ·{' '}
                      {item.hnHits.toLocaleString()} HN
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onRunLive(item.query)}
                          className="h-8 px-3 rounded-full text-xs font-semibold bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] cursor-pointer inline-flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" />
                          <span>Re-run Live</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label={`Remove ${item.query}`}
                          className="w-8 h-8 rounded-full m3-card-low inline-flex items-center justify-center hover:text-[var(--md-sys-color-error)] cursor-pointer"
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
        </div>
      </section>
    </main>
  );
}
