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
  BookOpen,
  GitBranch,
  MessageSquare,
  Layers,
  ChevronDown,
  ChevronUp,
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

type WorkbenchTab = 'concepts' | 'research' | 'github' | 'demand';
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
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('concepts');
  const [showWeights, setShowWeights] = useState(false);
  const [hnFilter, setHnFilter] = useState<HNFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedConceptId, setExpandedConceptId] = useState<string | null>(null);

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
      discussions: hnMap.get(r.year) ?? 0,
    }));
  }, [analysis]);

  const filteredHnStories = useMemo(() => {
    if (!analysis) return [];
    if (hnFilter === 'pain') return analysis.hn.painSignals;
    if (hnFilter === 'show') return analysis.hn.stories.filter((s) => s.kind === 'show_hn');
    return analysis.hn.stories;
  }, [analysis, hnFilter]);

  const copyConcept = async (concept: AppConcept) => {
    const snippet = `# ${concept.title} (${concept.wedgeType})\n${concept.oneLiner}\n\nICP: ${concept.icp}\nMoat: ${concept.antiWrapperMoat}\n\nRoadmap:\n${concept.mvpRoadmap.map((r) => `- ${r}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedId(concept.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-20">
      {/* SEARCH & ACTION BAR */}
      <section className="rounded-3xl p-4 sm:p-5 m3-card-low mb-6">
        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-3">
          <div className="flex items-center gap-2.5 flex-1 h-11 px-4 rounded-full m3-card-lowest">
            <Search className="w-4 h-4 text-[var(--md-sys-color-on-surface-variant)] shrink-0" />
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={t.placeholder}
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="h-11 px-5 rounded-full text-sm font-semibold bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] cursor-pointer disabled:opacity-60"
            >
              {loading ? t.running : t.run}
            </button>
            <button
              type="button"
              onClick={onDeepenGemini}
              disabled={loading || geminiLoading || !analysis}
              className="h-11 px-4 rounded-full text-sm font-semibold bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{geminiLoading ? t.deepening : t.deepenGemini}</span>
            </button>
            {analysis && (
              <>
                <button
                  type="button"
                  onClick={onSaveToPortfolio}
                  className={`h-11 px-4 rounded-full text-sm font-semibold cursor-pointer flex items-center gap-1.5 ${
                    isSavedInPortfolio
                      ? 'bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]'
                      : 'm3-card-lowest hover:bg-[var(--md-sys-color-surface-container)]'
                  }`}
                >
                  {isSavedInPortfolio ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{isSavedInPortfolio ? t.saved : t.savePortfolio}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDownloadMarkdown()}
                  className="h-11 px-4 rounded-full text-sm font-medium m3-card-lowest hover:bg-[var(--md-sys-color-surface-container)] cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.exportMd}</span>
                </button>
              </>
            )}
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-[var(--md-sys-color-outline-variant)]">
          <div className="flex flex-wrap items-center gap-1.5">
            {NICHE_PRESETS.map((p) => (
              <button
                key={p.query}
                type="button"
                onClick={() => {
                  setInputQuery(p.query);
                  onRunSearch(p.query);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  analysis?.query.toLowerCase() === p.query.toLowerCase()
                    ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold'
                    : 'm3-card-lowest hover:bg-[var(--md-sys-color-surface-container)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowWeights((s) => !s)}
            className="text-xs font-medium text-[var(--md-sys-color-primary)] flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.weightsToggle}</span>
          </button>
        </div>

        {/* EXPANDABLE INTERACTIVE ODI WEIGHTS DRAWER */}
        {showWeights && (
          <div className="mt-4 pt-4 border-t border-[var(--md-sys-color-outline-variant)] grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span>Demand Signal Weight (HN)</span>
                <span className="font-mono-tabular font-semibold">{weights.demandWeight}%</span>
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
                className="w-full accent-[var(--md-sys-color-primary)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span>Research Weight ({analysis?.research.source ?? 'OpenAlex'})</span>
                <span className="font-mono-tabular font-semibold">{weights.researchWeight}%</span>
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
                className="w-full accent-[var(--md-sys-color-primary)]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span>Stale Repo Opportunity Boost</span>
                <span className="font-mono-tabular font-semibold">{weights.stalePenaltyBoost.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={weights.stalePenaltyBoost}
                onChange={(e) => onChangeWeights({ ...weights, stalePenaltyBoost: Number(e.target.value) })}
                className="w-full accent-[var(--md-sys-color-tertiary)]"
              />
            </div>
          </div>
        )}
      </section>

      {/* LOADING STATE */}
      {loading && (
        <div className="rounded-3xl p-10 m3-card-low text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono-tabular bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] mb-3">
            LIVE PARALLEL FETCH
          </div>
          <h2 className="text-xl font-bold mb-2">Triangulating OpenAlex, GitHub &amp; Hacker News...</h2>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
            Computing Ulwick ODI Opportunity Scores and extracting citation-backed wedges for &ldquo;{inputQuery}&rdquo;.
          </p>
        </div>
      )}

      {/* MAIN WORKBENCH CONTENT */}
      {analysis && !loading && (
        <>
          {/* LIVE TELEMETRY BAR */}
          <div className="flex flex-wrap items-center gap-2 mb-5 text-xs font-mono-tabular">
            <span className="px-3 py-1 rounded-full m3-card-lowest flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  analysis.research.status === 'ok'
                    ? 'bg-[var(--md-sys-color-tertiary)]'
                    : analysis.research.status === 'failover'
                      ? 'bg-[var(--md-sys-color-warning)]'
                      : 'bg-[var(--md-sys-color-error)]'
                }`}
              />
              {analysis.research.source}: {analysis.research.totalCount.toLocaleString()} works ({analysis.research.latencyMs}ms)
            </span>

            <span className="px-3 py-1 rounded-full m3-card-lowest flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  analysis.github.status === 'ok'
                    ? 'bg-[var(--md-sys-color-tertiary)]'
                    : 'bg-[var(--md-sys-color-warning)]'
                }`}
              />
              GitHub: {analysis.github.totalRepos.toLocaleString()} repos ({analysis.github.latencyMs}ms)
            </span>

            <span className="px-3 py-1 rounded-full m3-card-lowest flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  analysis.hn.status === 'ok' ? 'bg-[var(--md-sys-color-tertiary)]' : 'bg-[var(--md-sys-color-warning)]'
                }`}
              />
              HN Algolia: {analysis.hn.totalHits.toLocaleString()} threads ({analysis.hn.latencyMs}ms)
            </span>
          </div>

          {/* WARNINGS IF ANY PILLAR DEGRADED */}
          {(analysis.research.warning || analysis.github.warning || analysis.hn.warning || analysis.geminiWarning) && (
            <div className="rounded-2xl p-3.5 mb-5 bg-[var(--md-sys-color-warning-container)] text-[var(--md-sys-color-on-warning-container)] text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                {analysis.research.warning && <div>{analysis.research.warning}</div>}
                {analysis.github.warning && <div>{analysis.github.warning}</div>}
                {analysis.hn.warning && <div>{analysis.hn.warning}</div>}
                {analysis.geminiWarning && <div>{analysis.geminiWarning}</div>}
              </div>
            </div>
          )}

          {/* 4 M3 KPI CARDS */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="rounded-3xl p-5 m3-card-lowest">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                  Ulwick ODI Score
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]">
                  {analysis.scores.tierLabel}
                </span>
              </div>
              <div className="text-3xl font-extrabold font-mono-tabular text-[var(--md-sys-color-tertiary)]">
                {analysis.scores.odiScore}
                <span className="text-sm font-normal text-[var(--md-sys-color-on-surface-variant)]"> / 20</span>
              </div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1.5">
                Quadrant: <strong className="text-[var(--md-sys-color-on-surface)]">{analysis.scores.quadrant}</strong>
              </div>
            </div>

            <div className="rounded-3xl p-5 m3-card-low">
              <div className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] mb-2">
                Research Momentum
              </div>
              <div className="text-3xl font-extrabold font-mono-tabular text-[var(--md-sys-color-primary)]">
                {analysis.scores.researchScore}
                <span className="text-sm font-normal text-[var(--md-sys-color-on-surface-variant)]"> / 10</span>
              </div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1.5 font-mono-tabular">
                {analysis.research.totalCount.toLocaleString()} papers ·{' '}
                {analysis.research.recentGrowthPct >= 0 ? '+' : ''}
                {analysis.research.recentGrowthPct}% recent
              </div>
            </div>

            <div className="rounded-3xl p-5 m3-card-low">
              <div className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] mb-2">
                Demand &amp; Pain Intensity
              </div>
              <div className="text-3xl font-extrabold font-mono-tabular">
                {analysis.scores.demandScore}
                <span className="text-sm font-normal text-[var(--md-sys-color-on-surface-variant)]"> / 10</span>
              </div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1.5 font-mono-tabular">
                {analysis.hn.totalHits.toLocaleString()} HN hits · {Math.round(analysis.hn.painRatio * 100)}% pain ratio
              </div>
            </div>

            <div className="rounded-3xl p-5 m3-card-low">
              <div className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] mb-2">
                Supply Satisfaction
              </div>
              <div className="text-3xl font-extrabold font-mono-tabular">
                {analysis.scores.supplySatisfaction}
                <span className="text-sm font-normal text-[var(--md-sys-color-on-surface-variant)]"> / 10</span>
              </div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1.5 font-mono-tabular">
                {analysis.github.totalRepos.toLocaleString()} repos · {Math.round(analysis.github.staleRatio * 100)}% stale (&gt;180d)
              </div>
            </div>
          </section>

          {/* VISUAL INTELLIGENCE BENTO (2 RECHARTS CHARTS) */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-7">
            <div className="rounded-3xl p-5 sm:p-6 m3-card-lowest">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-bold text-base">Research Velocity vs. Demand Momentum</h3>
                  <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    Annual scholarly output ({analysis.research.source}) overlaid with Hacker News story activity
                  </p>
                </div>
                <span className="text-[11px] font-mono-tabular px-2.5 py-0.5 rounded-full m3-card-low">2019–2026</span>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trendChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                        borderColor: 'var(--md-sys-color-outline-variant)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar yAxisId="left" dataKey="papers" name="Research Papers" fill="var(--chart-research)" radius={[6, 6, 0, 0]} />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="discussions"
                      name="HN Threads"
                      stroke="var(--chart-demand)"
                      strokeWidth={2.5}
                      dot={{ r: 3.5 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl p-5 sm:p-6 m3-card-lowest">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-bold text-base">White Space Opportunity Matrix</h3>
                  <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    Shaded emerald zone = High Importance (&ge;6) &amp; Low Supply Satisfaction (&le;5.5)
                  </p>
                </div>
                <span className="text-[11px] font-mono-tabular px-2.5 py-0.5 rounded-full bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]">
                  ODI White Space
                </span>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 16, left: -12, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis
                      type="number"
                      dataKey="satisfaction"
                      name="Satisfaction"
                      domain={[0, 10]}
                      tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }}
                      label={{
                        value: 'Supply Satisfaction (0–10)',
                        position: 'insideBottom',
                        offset: -4,
                        fontSize: 11,
                        fill: 'var(--md-sys-color-on-surface-variant)',
                      }}
                    />
                    <YAxis
                      type="number"
                      dataKey="importance"
                      name="Importance"
                      domain={[0, 10]}
                      tick={{ fontSize: 11, fill: 'var(--md-sys-color-on-surface-variant)' }}
                    />
                    <ZAxis type="number" dataKey="signalCount" range={[90, 320]} />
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
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const pt = payload[0].payload as (typeof analysis.scores.subNiches)[number];
                        return (
                          <div className="rounded-xl p-3 m3-card-lowest text-xs space-y-1">
                            <div className="font-bold">{pt.name}</div>
                            <div className="font-mono-tabular">
                              ODI: <strong>{pt.odiScore}/20</strong>
                            </div>
                            <div className="font-mono-tabular text-[var(--md-sys-color-on-surface-variant)]">
                              Importance {pt.importance} · Satisfaction {pt.satisfaction}
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Scatter name="Sub-Niches" data={analysis.scores.subNiches}>
                      {analysis.scores.subNiches.map((entry, idx) => (
                        <Cell
                          key={`cell-${idx}`}
                          fill={entry.odiScore >= 13 ? 'var(--md-sys-color-tertiary)' : 'var(--md-sys-color-primary)'}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* TABBED EVIDENCE & BLUEPRINT WORKSPACE */}
          <section>
            <div className="flex flex-wrap gap-2 mb-5">
              {(
                [
                  { id: 'concepts', label: t.tabs.concepts, icon: Layers },
                  { id: 'research', label: `${t.tabs.research} (${analysis.research.papers.length})`, icon: BookOpen },
                  { id: 'github', label: `${t.tabs.github} (${analysis.github.repos.length})`, icon: GitBranch },
                  { id: 'demand', label: `${t.tabs.demand} (${analysis.hn.stories.length})`, icon: MessageSquare },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-10 px-4 rounded-full text-sm font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] font-semibold'
                        : 'm3-card-low text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: APP CONCEPTS */}
            {activeTab === 'concepts' && (
              <div className="space-y-5">
                {analysis.concepts.map((concept, idx) => {
                  const expanded = expandedConceptId === concept.id || idx === 0;
                  return (
                    <article key={concept.id} className="rounded-3xl p-6 sm:p-7 m3-card-lowest">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="px-3 py-0.5 rounded-full text-xs font-mono-tabular font-semibold bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                              #{idx + 1} · {concept.wedgeType}
                            </span>
                            <span className="px-3 py-0.5 rounded-full text-xs font-mono-tabular bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]">
                              ODI Fit {concept.estimatedOdiFit}/20
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-tabular m3-card-low">
                              {concept.sourceMode === 'gemini-4-hydrogen' ? 'Gemini 4 Hydrogen' : 'Evidence Engine'}
                            </span>
                          </div>
                          <h3 className="text-xl sm:text-2xl font-bold tracking-tight">{concept.title}</h3>
                          <p className="text-sm sm:text-base text-[var(--md-sys-color-on-surface-variant)] mt-1.5 leading-relaxed max-w-3xl">
                            {concept.oneLiner}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => copyConcept(concept)}
                            className="h-9 px-3.5 rounded-full text-xs font-medium m3-card-low cursor-pointer flex items-center gap-1.5"
                          >
                            {copiedId === concept.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedId === concept.id ? 'Copied' : 'Copy'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadMarkdown(concept)}
                            className="h-9 px-3.5 rounded-full text-xs font-medium m3-card-low cursor-pointer flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Blueprint .md</span>
                          </button>
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => setExpandedConceptId(expanded ? null : concept.id)}
                              className="h-9 px-3 rounded-full text-xs font-medium m3-card-low cursor-pointer flex items-center gap-1"
                            >
                              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              <span>{expanded ? 'Collapse' : 'Inspect'}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {expanded && (
                        <div className="pt-4 border-t border-[var(--md-sys-color-outline-variant)] space-y-5">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="rounded-2xl p-4 m3-card-low">
                              <div className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-primary)] mb-1">
                                Ideal Customer Profile
                              </div>
                              <p className="text-sm leading-relaxed">{concept.icp}</p>
                            </div>
                            <div className="rounded-2xl p-4 m3-card-low">
                              <div className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-warning)] mb-1">
                                Verified Supply / Competitor Gap
                              </div>
                              <p className="text-sm leading-relaxed">{concept.competitorGap}</p>
                            </div>
                            <div className="rounded-2xl p-4 m3-card-low">
                              <div className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-tertiary)] mb-1">
                                Anti-Wrapper Moat
                              </div>
                              <p className="text-sm leading-relaxed">{concept.antiWrapperMoat}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            <div className="rounded-2xl p-4 m3-card-low">
                              <h4 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] mb-3">
                                Monetization &amp; Pricing Tiers
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                {concept.pricingTiers.map((tier) => (
                                  <div key={tier.name} className="rounded-xl p-3 m3-card-lowest">
                                    <div className="text-xs font-semibold">{tier.name}</div>
                                    <div className="text-lg font-bold font-mono-tabular text-[var(--md-sys-color-primary)] my-0.5">
                                      {tier.price}
                                    </div>
                                    <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                                      {tier.anchor}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="rounded-2xl p-4 m3-card-low">
                              <h4 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] mb-3">
                                4-Week MVP Execution Plan
                              </h4>
                              <ul className="space-y-1.5 text-sm">
                                {concept.mvpRoadmap.map((step, sIdx) => (
                                  <li key={sIdx} className="flex items-start gap-2">
                                    <span className="font-mono-tabular text-xs font-bold text-[var(--md-sys-color-tertiary)] mt-0.5">
                                      0{sIdx + 1}
                                    </span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {(concept.painEvidence.length > 0 || concept.researchBacking.length > 0) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <div className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] mb-2">
                                  Grounded Pain &amp; Issue Citations
                                </div>
                                <div className="space-y-1.5">
                                  {concept.painEvidence.map((e, eIdx) => (
                                    <a
                                      key={eIdx}
                                      href={e.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl m3-card-low hover:bg-[var(--md-sys-color-surface-container)] text-xs"
                                    >
                                      <span className="truncate font-medium">{e.title}</span>
                                      <span className="font-mono-tabular text-[11px] text-[var(--md-sys-color-on-surface-variant)] shrink-0 flex items-center gap-1">
                                        {e.meta} <ExternalLink className="w-3 h-3" />
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <div className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] mb-2">
                                  Grounded Research Backing
                                </div>
                                <div className="space-y-1.5">
                                  {concept.researchBacking.map((r, rIdx) => (
                                    <a
                                      key={rIdx}
                                      href={r.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl m3-card-low hover:bg-[var(--md-sys-color-surface-container)] text-xs"
                                    >
                                      <span className="truncate font-medium">{r.title}</span>
                                      <span className="font-mono-tabular text-[11px] text-[var(--md-sys-color-on-surface-variant)] shrink-0 flex items-center gap-1">
                                        {r.meta} <ExternalLink className="w-3 h-3" />
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* TAB 2: RESEARCH LITERATURE */}
            {activeTab === 'research' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.research.papers.length === 0 ? (
                  <div className="md:col-span-2 rounded-3xl p-8 m3-card-low text-sm text-[var(--md-sys-color-on-surface-variant)]">
                    No papers matched this exact query. Try broader domain terms.
                  </div>
                ) : (
                  analysis.research.papers.map((paper) => (
                    <a
                      key={paper.id}
                      href={paper.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-2xl p-5 m3-card-lowest hover:bg-[var(--md-sys-color-surface-container-low)] transition-colors flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tabular mb-2">
                          <span className="px-2 py-0.5 rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                            {paper.year}
                          </span>
                          <span className="px-2 py-0.5 rounded-full m3-card-low">
                            {paper.citedByCount.toLocaleString()} citations
                          </span>
                          {paper.isOpenAccess && (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]">
                              Open Access
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-sm leading-snug mb-1.5">{paper.title}</h4>
                        {paper.abstractSnippet && (
                          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                            {paper.abstractSnippet}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[var(--md-sys-color-on-surface-variant)] pt-2 border-t border-[var(--md-sys-color-outline-variant)]">
                        <span className="truncate">{paper.authors.join(', ') || paper.venue}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </div>
                    </a>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: GITHUB SUPPLY & ISSUES */}
            {activeTab === 'github' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-3">
                  <h4 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                    Top Repositories ({analysis.github.repos.length})
                  </h4>
                  {analysis.github.repos.length === 0 ? (
                    <div className="rounded-2xl p-6 m3-card-low text-sm text-[var(--md-sys-color-on-surface-variant)]">
                      {analysis.github.warning || 'No repositories found for this query.'}
                    </div>
                  ) : (
                    analysis.github.repos.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-2xl p-4 m3-card-lowest hover:bg-[var(--md-sys-color-surface-container-low)] transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="font-bold text-sm">{repo.fullName}</div>
                          <div className="flex items-center gap-1.5 shrink-0 text-xs font-mono-tabular">
                            {repo.isStale && (
                              <span className="px-2 py-0.5 rounded-full text-[11px] bg-[var(--md-sys-color-warning-container)] text-[var(--md-sys-color-on-warning-container)]">
                                Stale {repo.daysSincePush}d
                              </span>
                            )}
                            <span className="px-2.5 py-0.5 rounded-full m3-card-low">
                              ★ {repo.stars.toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] mt-1 line-clamp-2">
                          {repo.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2.5 text-[11px] font-mono-tabular text-[var(--md-sys-color-on-surface-variant)]">
                          <span>{repo.language}</span>
                          <span>·</span>
                          <span>{repo.license}</span>
                          <span>·</span>
                          <span>{repo.openIssuesCount} open issues</span>
                        </div>
                      </a>
                    ))
                  )}
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <h4 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                    Unresolved High-Comment Issues ({analysis.github.issues.length})
                  </h4>
                  {analysis.github.issues.length === 0 ? (
                    <div className="rounded-2xl p-6 m3-card-low text-sm text-[var(--md-sys-color-on-surface-variant)]">
                      No high-comment open issues returned.
                    </div>
                  ) : (
                    analysis.github.issues.map((issue) => (
                      <a
                        key={issue.id}
                        href={issue.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-2xl p-4 m3-card-low hover:bg-[var(--md-sys-color-surface-container)] transition-colors"
                      >
                        <div className="text-[11px] font-mono-tabular text-[var(--md-sys-color-primary)] mb-1">
                          {issue.repoName} · {issue.comments} comments
                        </div>
                        <div className="text-sm font-semibold leading-snug">{issue.title}</div>
                      </a>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: DEMAND SIGNALS (HACKER NEWS) */}
            {activeTab === 'demand' && (
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {(
                    [
                      { id: 'all', label: `All Threads (${analysis.hn.stories.length})` },
                      { id: 'pain', label: `Pain & Ask HN (${analysis.hn.painSignals.length})` },
                      { id: 'show', label: `Competitor Show HN (${analysis.hn.showHnCount})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setHnFilter(f.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                        hnFilter === f.id
                          ? 'bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)] font-semibold'
                          : 'm3-card-low'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredHnStories.length === 0 ? (
                    <div className="rounded-2xl p-6 m3-card-low text-sm text-[var(--md-sys-color-on-surface-variant)]">
                      No Hacker News threads match this filter.
                    </div>
                  ) : (
                    filteredHnStories.map((story) => (
                      <a
                        key={story.id}
                        href={story.hnUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl p-4 m3-card-lowest hover:bg-[var(--md-sys-color-surface-container-low)] transition-colors"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {story.isPainSignal && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-tabular font-semibold bg-[var(--md-sys-color-warning-container)] text-[var(--md-sys-color-on-warning-container)]">
                                Pain Signal
                              </span>
                            )}
                            {story.kind === 'show_hn' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-tabular bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                                Show HN
                              </span>
                            )}
                            <span className="text-[11px] font-mono-tabular text-[var(--md-sys-color-on-surface-variant)]">
                              {story.year}
                            </span>
                          </div>
                          <div className="font-semibold text-sm">{story.title}</div>
                        </div>

                        <div className="flex items-center gap-3 text-xs font-mono-tabular text-[var(--md-sys-color-on-surface-variant)] shrink-0">
                          <span>{story.points} pts</span>
                          <span>{story.numComments} comments</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </div>
                      </a>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
