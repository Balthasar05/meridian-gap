import { useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  Download,
  SlidersHorizontal,
  ExternalLink,
  Copy,
  Check,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceArea,
  Cell,
} from 'recharts';
import {
  AppConcept,
  FullAnalysisResult,
  Language,
  ScoringWeights,
} from '../types/analysis';
import { COPY } from '../data/i18n';
import { NICHE_PRESETS } from '../data/presets';

interface WorkbenchProps {
  lang: Language;
  currentQuery: string;
  analysis: FullAnalysisResult | null;
  loading: boolean;
  geminiLoading: boolean;
  weights: ScoringWeights;
  onChangeWeights: (next: ScoringWeights) => void;
  onRunSearch: (query: string) => void;
  onDeepenGemini: () => void;
  onSaveToPortfolio: () => void;
  isSavedInPortfolio: boolean;
  onDownloadMarkdown: (concept?: AppConcept) => void;
}

type WorkbenchTab = 'blueprints' | 'papers' | 'github' | 'hn';
type HNFilter = 'all' | 'pain' | 'show';

export function Workbench({
  lang,
  currentQuery,
  analysis,
  loading,
  geminiLoading,
  weights,
  onChangeWeights,
  onRunSearch,
  onDeepenGemini,
  onSaveToPortfolio,
  isSavedInPortfolio,
  onDownloadMarkdown,
}: WorkbenchProps) {
  const t = COPY[lang].workbench;
  const [inputQuery, setInputQuery] = useState(currentQuery);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('blueprints');
  const [showWeights, setShowWeights] = useState(false);
  const [hnFilter, setHnFilter] = useState<HNFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputQuery.trim();
    if (cleaned) onRunSearch(cleaned);
  };

  const trendChartData = useMemo(() => {
    if (!analysis) return [];
    const hnMap = new Map(analysis.hn.yearlyTrend.map((b) => [b.year, b.count]));
    return analysis.research.yearlyTrend.map((r) => ({
      year: String(r.year),
      papers: r.count,
      hn: hnMap.get(r.year) ?? 0,
    }));
  }, [analysis]);

  const filteredHn = useMemo(() => {
    if (!analysis) return [];
    if (hnFilter === 'pain') return analysis.hn.painSignals;
    if (hnFilter === 'show') return analysis.hn.stories.filter((s) => s.kind === 'show_hn');
    return analysis.hn.stories;
  }, [analysis, hnFilter]);

  const copyConcept = async (concept: AppConcept) => {
    const text = `# ${concept.title}\n${concept.oneLiner}\n\nICP: ${concept.icp}\nMoat: ${concept.antiWrapperMoat}\n\n${concept.mvpRoadmap.map((r) => `- ${r}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(concept.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const compactNum = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24">
      {/* Compact search & action row */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <div className="flex items-center gap-2 flex-1 h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] focus-within:border-[var(--accent)] focus-within:bg-[var(--bg)]">
          <Search className="w-4 h-4 text-[var(--ink-subtle)] shrink-0" />
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={t.placeholder}
            className="w-full bg-transparent text-sm focus:outline-none text-[var(--ink)]"
          />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="submit" disabled={loading} className="h-10 px-4 text-sm btn-primary cursor-pointer">
            {loading ? t.analyzing : t.analyze}
          </button>
          {analysis && (
            <>
              <button
                type="button"
                onClick={onDeepenGemini}
                disabled={loading || geminiLoading}
                className="h-10 px-3 text-xs font-medium btn-outline cursor-pointer flex items-center gap-1.5"
                title="Refine with Gemini 4 Hydrogen"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden sm:inline">{geminiLoading ? t.geminiRunning : t.gemini}</span>
              </button>
              <button
                type="button"
                onClick={onSaveToPortfolio}
                className="h-10 px-3 text-xs font-medium btn-outline cursor-pointer flex items-center gap-1.5"
              >
                {isSavedInPortfolio ? (
                  <BookmarkCheck className="w-3.5 h-3.5 text-[var(--opportunity)]" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" />
                )}
                <span>{isSavedInPortfolio ? t.saved : t.save}</span>
              </button>
              <button
                type="button"
                onClick={() => onDownloadMarkdown()}
                aria-label={t.export}
                title={t.export}
                className="h-10 w-10 btn-outline cursor-pointer flex items-center justify-center"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </form>

      {/* Quiet status & presets row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {analysis ? (
            <>
              <span className="inline-flex items-center gap-1.5 num">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      analysis.research.status === 'ok' ? 'var(--opportunity)' : 'var(--warn)',
                  }}
                />
                {analysis.research.source} {compactNum(analysis.research.totalCount)}
              </span>
              <span className="inline-flex items-center gap-1.5 num">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      analysis.github.status === 'ok' ? 'var(--opportunity)' : 'var(--warn)',
                  }}
                />
                GitHub {compactNum(analysis.github.totalRepos)}
              </span>
              <span className="inline-flex items-center gap-1.5 num">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: analysis.hn.status === 'ok' ? 'var(--opportunity)' : 'var(--warn)',
                  }}
                />
                HN {compactNum(analysis.hn.totalHits)}
              </span>
            </>
          ) : (
            NICHE_PRESETS.map((p) => (
              <button
                key={p.query}
                type="button"
                onClick={() => {
                  setInputQuery(p.query);
                  onRunSearch(p.query);
                }}
                className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink)] cursor-pointer"
              >
                {p.label}
              </button>
            ))
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowWeights((s) => !s)}
          className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{t.weights}</span>
        </button>
      </div>

      {showWeights && (
        <div className="mt-3 p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Demand weight</span>
              <span className="num font-medium">{weights.demandWeight}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              step={5}
              value={weights.demandWeight}
              onChange={(e) => {
                const d = Number(e.target.value);
                onChangeWeights({ ...weights, demandWeight: d, researchWeight: 100 - d });
              }}
              className="w-full accent-[var(--accent)]"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Research weight</span>
              <span className="num font-medium">{weights.researchWeight}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              step={5}
              value={weights.researchWeight}
              onChange={(e) => {
                const r = Number(e.target.value);
                onChangeWeights({ ...weights, researchWeight: r, demandWeight: 100 - r });
              }}
              className="w-full accent-[var(--accent)]"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Stale repo boost</span>
              <span className="num font-medium">{weights.stalePenaltyBoost.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={weights.stalePenaltyBoost}
              onChange={(e) => onChangeWeights({ ...weights, stalePenaltyBoost: Number(e.target.value) })}
              className="w-full accent-[var(--opportunity)]"
            />
          </label>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="mt-12 py-12 text-center border-t border-[var(--border)]">
          <div className="text-sm font-medium text-[var(--ink)]">{t.analyzing}</div>
          <div className="text-xs text-[var(--ink-muted)] mt-1">{inputQuery}</div>
        </div>
      )}

      {analysis && !loading && (
        <>
          {/* Compact warning only if a source degraded */}
          {(analysis.research.warning || analysis.github.warning || analysis.hn.warning || analysis.geminiWarning) && (
            <div className="mt-4 px-3 py-2 rounded-lg bg-[var(--warn-soft)] text-[var(--warn)] text-xs flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                {analysis.research.warning ||
                  analysis.github.warning ||
                  analysis.hn.warning ||
                  analysis.geminiWarning}
              </span>
            </div>
          )}

          {/* Flat 4-metric strip (zero heavy card boxes) */}
          <section className="mt-6 py-5 border-y border-[var(--border)] grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <div className="text-xs text-[var(--ink-muted)]">ODI score</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="num text-3xl font-semibold text-[var(--opportunity)]">
                  {analysis.scores.odiScore}
                </span>
                <span className="num text-xs text-[var(--ink-subtle)]">/ 20</span>
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">{analysis.scores.quadrant}</div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Research</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="num text-3xl font-semibold">{analysis.scores.researchScore}</span>
                <span className="num text-xs text-[var(--ink-subtle)]">/ 10</span>
              </div>
              <div className="num text-xs text-[var(--ink-muted)] mt-0.5">
                {analysis.research.recentGrowthPct >= 0 ? '+' : ''}
                {analysis.research.recentGrowthPct}% growth
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Demand</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="num text-3xl font-semibold">{analysis.scores.demandScore}</span>
                <span className="num text-xs text-[var(--ink-subtle)]">/ 10</span>
              </div>
              <div className="num text-xs text-[var(--ink-muted)] mt-0.5">
                {Math.round(analysis.hn.painRatio * 100)}% pain
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--ink-muted)]">Supply</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="num text-3xl font-semibold">{analysis.scores.supplySatisfaction}</span>
                <span className="num text-xs text-[var(--ink-subtle)]">/ 10</span>
              </div>
              <div className="num text-xs text-[var(--ink-muted)] mt-0.5">
                {Math.round(analysis.github.staleRatio * 100)}% stale
              </div>
            </div>
          </section>

          {/* 2 Clean Charts Side by Side */}
          <section className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-sm font-semibold">Trend</h2>
                <span className="num text-xs text-[var(--ink-subtle)]">2019–2026</span>
              </div>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trendChartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <YAxis
                      yAxisId="left"
                      width={38}
                      tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                      tick={{ fontSize: 11, fill: 'var(--ink-subtle)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      width={28}
                      tick={{ fontSize: 11, fill: 'var(--ink-subtle)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar yAxisId="left" dataKey="papers" name="Papers" fill="var(--chart-research)" radius={[3, 3, 0, 0]} />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="hn"
                      name="HN"
                      stroke="var(--chart-demand)"
                      strokeWidth={2}
                      dot={{ r: 2.5 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-sm font-semibold">White space</h2>
                <span className="text-xs text-[var(--opportunity)]">Target zone</span>
              </div>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 4, right: 10, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis type="number" dataKey="satisfaction" domain={[0, 10]} tick={{ fontSize: 11, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <YAxis type="number" dataKey="importance" domain={[0, 10]} tick={{ fontSize: 11, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <ZAxis type="number" dataKey="signalCount" range={[70, 240]} />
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
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const pt = payload[0].payload as (typeof analysis.scores.subNiches)[number];
                        return (
                          <div className="rounded-lg px-3 py-2 bg-[var(--bg)] border border-[var(--border)] text-xs">
                            <div className="font-medium">{pt.name}</div>
                            <div className="num text-[var(--ink-muted)] mt-0.5">
                              ODI {pt.odiScore} (I {pt.importance} / S {pt.satisfaction})
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Scatter data={analysis.scores.subNiches}>
                      {analysis.scores.subNiches.map((entry, idx) => (
                        <Cell
                          key={`sub-${idx}`}
                          fill={entry.odiScore >= 13 ? 'var(--opportunity)' : 'var(--accent)'}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Underline tabs */}
          <div className="mt-10 border-b border-[var(--border)] flex items-center gap-6 overflow-x-auto">
            {(
              [
                { id: 'blueprints', label: t.tabs.blueprints, count: analysis.concepts.length },
                { id: 'papers', label: t.tabs.papers, count: analysis.research.papers.length },
                { id: 'github', label: t.tabs.github, count: analysis.github.repos.length },
                { id: 'hn', label: t.tabs.hn, count: analysis.hn.stories.length },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 relative text-sm whitespace-nowrap flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active ? 'text-[var(--ink)] font-semibold' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="num text-xs text-[var(--ink-subtle)]">{tab.count}</span>
                  {active && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--ink)]" />}
                </button>
              );
            })}
          </div>

          {/* TAB 1: BLUEPRINTS (clean progressive disclosure accordion) */}
          {activeTab === 'blueprints' && (
            <div className="divide-y divide-[var(--border)]">
              {analysis.concepts.map((concept) => {
                const isOpen = expandedId === concept.id;
                return (
                  <div key={concept.id} className="py-5">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : concept.id)}
                      className="w-full text-left flex items-start justify-between gap-4 cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-semibold text-[15px] text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                            {concept.title}
                          </span>
                          <span className="text-xs text-[var(--ink-subtle)]">{concept.wedgeType}</span>
                        </div>
                        <p className="text-sm text-[var(--ink-muted)] mt-1 line-clamp-1">
                          {concept.oneLiner}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 pt-0.5">
                        <span className="num text-sm font-medium text-[var(--opportunity)]">
                          {concept.estimatedOdiFit}
                        </span>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-[var(--ink-subtle)]" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[var(--ink-subtle)]" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="mt-5 pl-0 sm:pl-1 space-y-5 text-sm">
                        <p className="text-[var(--ink)] leading-relaxed">{concept.oneLiner}</p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-[var(--border)]">
                          <div>
                            <div className="text-xs text-[var(--ink-subtle)] mb-1">Target user</div>
                            <div className="text-xs leading-relaxed text-[var(--ink-muted)]">{concept.icp}</div>
                          </div>
                          <div>
                            <div className="text-xs text-[var(--ink-subtle)] mb-1">Gap</div>
                            <div className="text-xs leading-relaxed text-[var(--ink-muted)]">{concept.competitorGap}</div>
                          </div>
                          <div>
                            <div className="text-xs text-[var(--ink-subtle)] mb-1">Moat</div>
                            <div className="text-xs leading-relaxed text-[var(--ink-muted)]">{concept.antiWrapperMoat}</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[var(--border)]">
                          <div>
                            <div className="text-xs text-[var(--ink-subtle)] mb-2">Pricing</div>
                            <div className="divide-y divide-[var(--border)] text-xs">
                              {concept.pricingTiers.map((tier) => (
                                <div key={tier.name} className="py-2 flex items-baseline justify-between gap-3">
                                  <span className="font-medium">{tier.name}</span>
                                  <span className="num text-[var(--ink-muted)]">{tier.price}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-[var(--ink-subtle)] mb-2">4-week plan</div>
                            <ol className="space-y-1.5 text-xs text-[var(--ink-muted)]">
                              {concept.mvpRoadmap.map((step, i) => (
                                <li key={i} className="flex gap-2">
                                  <span className="num text-[var(--ink-subtle)]">{i + 1}.</span>
                                  <span>{step.replace(/^Week \d+:\s*/i, '')}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[var(--border)]">
                          <button
                            type="button"
                            onClick={() => copyConcept(concept)}
                            className="h-8 px-3 text-xs btn-outline cursor-pointer inline-flex items-center gap-1.5"
                          >
                            {copiedId === concept.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedId === concept.id ? 'Copied' : 'Copy'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadMarkdown(concept)}
                            className="h-8 px-3 text-xs btn-outline cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export .md</span>
                          </button>
                          {concept.researchBacking.slice(0, 2).map((r, i) => (
                            <a
                              key={i}
                              href={r.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1 max-w-[260px] truncate"
                            >
                              <span className="truncate">{r.title}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: PAPERS (clean flat list) */}
          {activeTab === 'papers' && (
            <div className="divide-y divide-[var(--border)]">
              {analysis.research.papers.length === 0 ? (
                <p className="py-8 text-sm text-[var(--ink-muted)]">No papers found.</p>
              ) : (
                analysis.research.papers.map((p) => (
                  <a
                    key={p.id}
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3.5 flex items-baseline justify-between gap-4 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--ink)]">{p.title}</div>
                      <div className="text-xs text-[var(--ink-subtle)] mt-0.5 truncate">
                        {p.authors.join(', ') || p.venue}
                      </div>
                    </div>
                    <div className="num text-xs text-[var(--ink-muted)] shrink-0 flex items-center gap-3">
                      <span>{p.year}</span>
                      <span>{p.citedByCount} cites</span>
                    </div>
                  </a>
                ))
              )}
            </div>
          )}

          {/* TAB 3: GITHUB (clean split list) */}
          {activeTab === 'github' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
              <div className="lg:col-span-7 divide-y divide-[var(--border)]">
                {analysis.github.repos.map((r) => (
                  <a
                    key={r.id}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3 flex items-baseline justify-between gap-4 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate">{r.fullName}</span>
                        {r.isStale && <span className="text-[11px] text-[var(--warn)] shrink-0">stale</span>}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5">{r.description}</div>
                    </div>
                    <span className="num text-xs text-[var(--ink-muted)] shrink-0">
                      {compactNum(r.stars)} ★
                    </span>
                  </a>
                ))}
              </div>

              <div className="lg:col-span-5 divide-y divide-[var(--border)]">
                <div className="pb-2 text-xs text-[var(--ink-subtle)]">Open issues</div>
                {analysis.github.issues.length === 0 ? (
                  <p className="py-4 text-xs text-[var(--ink-muted)]">No open issues returned.</p>
                ) : (
                  analysis.github.issues.map((i) => (
                    <a
                      key={i.id}
                      href={i.url}
                      target="_blank"
                      rel="noreferrer"
                      className="py-3 flex items-baseline justify-between gap-3 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg"
                    >
                      <span className="text-xs font-medium text-[var(--ink)] line-clamp-1">{i.title}</span>
                      <span className="num text-[11px] text-[var(--ink-subtle)] shrink-0">{i.comments}</span>
                    </a>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: HN (clean flat list) */}
          {activeTab === 'hn' && (
            <div className="pt-4">
              <div className="flex items-center gap-4 text-xs mb-2">
                {(
                  [
                    { id: 'all', label: `All (${analysis.hn.stories.length})` },
                    { id: 'pain', label: `Pain (${analysis.hn.painSignals.length})` },
                    { id: 'show', label: `Show HN (${analysis.hn.showHnCount})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHnFilter(f.id)}
                    className={`cursor-pointer ${
                      hnFilter === f.id ? 'text-[var(--ink)] font-semibold' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-[var(--border)]">
                {filteredHn.length === 0 ? (
                  <p className="py-8 text-sm text-[var(--ink-muted)]">No matching threads.</p>
                ) : (
                  filteredHn.map((s) => (
                    <a
                      key={s.id}
                      href={s.hnUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-3 flex items-baseline justify-between gap-4 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="text-sm font-medium text-[var(--ink)] truncate">{s.title}</span>
                        {s.isPainSignal && <span className="text-[11px] text-[var(--warn)] shrink-0">pain</span>}
                      </div>
                      <span className="num text-xs text-[var(--ink-muted)] shrink-0">
                        {s.points}p / {s.numComments}c
                      </span>
                    </a>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
