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
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceArea,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import {
  AppConcept,
  FullAnalysisResult,
  Language,
  ScoringWeights,
} from '../types/analysis';
import { COPY } from '../data/i18n';
import { NICHE_PRESETS } from '../data/presets';
import {
  ArcGauge,
  MeterBar,
  MiniSparkline,
  RoadmapGantt,
  SplitBar,
} from './VisualWidgets';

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
  const isId = lang === 'id';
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
    const maxP = Math.max(1, ...analysis.research.yearlyTrend.map((r) => r.count));
    const maxH = Math.max(1, ...analysis.hn.yearlyTrend.map((h) => h.count));
    return analysis.research.yearlyTrend.map((r) => ({
      year: String(r.year),
      papers: r.count,
      hn: hnMap.get(r.year) ?? 0,
      papersIdx: Math.round((r.count / maxP) * 100),
      hnIdx: Math.round(((hnMap.get(r.year) ?? 0) / maxH) * 100),
    }));
  }, [analysis]);

  const radarData = useMemo(() => {
    if (!analysis) return [];
    const gapScore = Math.max(0, Math.min(10, 10 - analysis.scores.supplySatisfaction));
    const painScore = Math.min(10, Math.max(1.5, analysis.hn.painRatio * 10));
    const freshness = Math.min(10, Math.max(1.5, (1 - analysis.github.staleRatio) * 10));
    return [
      { axis: isId ? 'Riset' : 'Research', val: analysis.scores.researchScore },
      { axis: isId ? 'Minat' : 'Demand', val: analysis.scores.demandScore },
      { axis: isId ? 'Celah' : 'Gap', val: Number(gapScore.toFixed(1)) },
      { axis: isId ? 'Keluhan' : 'Pain', val: Number(painScore.toFixed(1)) },
      { axis: isId ? 'Aktif' : 'Active', val: Number(freshness.toFixed(1)) },
    ];
  }, [analysis, isId]);

  const paperYearBars = useMemo(() => {
    if (!analysis) return [];
    return analysis.research.yearlyTrend.map((b) => ({
      year: String(b.year).slice(2),
      count: b.count,
    }));
  }, [analysis]);

  const filteredHn = useMemo(() => {
    if (!analysis) return [];
    if (hnFilter === 'pain') return analysis.hn.painSignals;
    if (hnFilter === 'show') return analysis.hn.stories.filter((s) => s.kind === 'show_hn');
    return analysis.hn.stories;
  }, [analysis, hnFilter]);

  const copyConcept = async (concept: AppConcept) => {
    const text = `# ${concept.title}\n${concept.oneLiner}\n\n${concept.mvpRoadmap.map((r) => `- ${r}`).join('\n')}`;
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

  const maxCite = useMemo(
    () => Math.max(1, ...(analysis?.research.papers.map((p) => p.citedByCount) ?? [1])),
    [analysis]
  );
  const maxStars = useMemo(
    () => Math.max(1, ...(analysis?.github.repos.map((r) => r.stars) ?? [1])),
    [analysis]
  );
  const maxPoints = useMemo(
    () => Math.max(1, ...(analysis?.hn.stories.map((s) => s.points) ?? [1])),
    [analysis]
  );

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-24">
      {/* Compact search + icon actions */}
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
            {loading ? '...' : t.analyze}
          </button>
          {analysis && (
            <>
              <button
                type="button"
                onClick={() => setShowWeights((s) => !s)}
                aria-label={t.weights}
                title={t.weights}
                className="h-10 w-10 btn-outline cursor-pointer flex items-center justify-center"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onDeepenGemini}
                disabled={loading || geminiLoading}
                className="h-10 px-3 text-xs font-medium btn-outline cursor-pointer flex items-center gap-1.5"
                title="Gemini 4"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden sm:inline">{geminiLoading ? '...' : 'AI'}</span>
              </button>
              <button
                type="button"
                onClick={onSaveToPortfolio}
                aria-label={t.save}
                title={isSavedInPortfolio ? t.saved : t.save}
                className="h-10 w-10 btn-outline cursor-pointer flex items-center justify-center"
              >
                {isSavedInPortfolio ? (
                  <BookmarkCheck className="w-4 h-4 text-[var(--opportunity)]" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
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

      {!analysis && !loading && (
        <div className="mt-4 flex flex-wrap gap-2">
          {NICHE_PRESETS.map((p) => (
            <button
              key={p.query}
              type="button"
              onClick={() => {
                setInputQuery(p.query);
                onRunSearch(p.query);
              }}
              className="px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] hover:bg-[var(--surface)] cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {showWeights && (
        <div className="mt-3 p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">{isId ? 'Minat' : 'Demand'}</span>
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
          <label className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">{isId ? 'Riset' : 'Research'}</span>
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
          <label className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">{isId ? 'Repo macet' : 'Stale boost'}</span>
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

      {loading && (
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-[var(--surface)] border border-[var(--border)] animate-pulse" />
          ))}
        </div>
      )}

      {analysis && !loading && (
        <>
          {(analysis.research.warning || analysis.github.warning || analysis.hn.warning || analysis.geminiWarning) && (
            <div className="mt-3 px-3 py-2 rounded-lg bg-[var(--warn-soft)] text-[var(--warn)] text-xs flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {analysis.research.warning ||
                  analysis.github.warning ||
                  analysis.hn.warning ||
                  analysis.geminiWarning}
              </span>
            </div>
          )}

          {/* VISUAL KPI GAUGES */}
          <section className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--surface)] flex flex-col items-center justify-center">
              <ArcGauge
                value={analysis.scores.odiScore}
                max={20}
                size={112}
                color={analysis.scores.odiScore >= 12 ? 'var(--opportunity)' : 'var(--accent)'}
                label="ODI Score"
              />
            </div>

            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)] flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>{isId ? 'Riset' : 'Research'}</span>
                <span className="num font-semibold text-[var(--accent)]">{compactNum(analysis.research.totalCount)}</span>
              </div>
              <MiniSparkline data={analysis.research.yearlyTrend} color="var(--accent)" width={132} height={34} />
              <MeterBar value={analysis.scores.researchScore} max={10} color="var(--accent)" />
            </div>

            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)] flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>{isId ? 'Minat' : 'Demand'}</span>
                <span className="num font-semibold text-[var(--opportunity)]">{compactNum(analysis.hn.totalHits)}</span>
              </div>
              <MiniSparkline data={analysis.hn.yearlyTrend} color="var(--opportunity)" width={132} height={34} />
              <SplitBar
                primaryPct={analysis.hn.painRatio * 100}
                primaryColor="var(--warn)"
                secondaryColor="var(--opportunity)"
                primaryLabel={isId ? 'Keluhan' : 'Pain'}
                secondaryLabel={isId ? 'Lain' : 'Other'}
              />
            </div>

            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)] flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>{isId ? 'Suplai' : 'Supply'}</span>
                <span className="num font-semibold">{compactNum(analysis.github.totalRepos)}</span>
              </div>
              <div className="num text-2xl font-semibold">
                {analysis.scores.supplySatisfaction}
                <span className="text-xs font-normal text-[var(--ink-subtle)]"> / 10</span>
              </div>
              <SplitBar
                primaryPct={(1 - analysis.github.staleRatio) * 100}
                primaryColor="var(--accent)"
                secondaryColor="var(--warn)"
                primaryLabel={isId ? 'Aktif' : 'Active'}
                secondaryLabel={isId ? 'Macet' : 'Stale'}
              />
            </div>
          </section>

          {/* 3-CHART VISUAL DASHBOARD */}
          <section className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. Radar Balance */}
            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)]">
              <div className="text-xs font-semibold mb-1">{isId ? 'Profil sinyal' : 'Signal balance'}</div>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="var(--chart-grid)" />
                    <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} />
                    <Radar
                      dataKey="val"
                      stroke="var(--accent)"
                      fill="var(--accent)"
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Normalized Area Divergence */}
            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold">{isId ? 'Tren 2019–2026' : 'Growth index'}</span>
                <span className="flex items-center gap-2 text-[10px] text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                    R
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[var(--opportunity)]" />
                    HN
                  </span>
                </span>
              </div>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendChartData} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="year" tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="papersIdx" name={isId ? 'Riset (%)' : 'Papers (%)'} stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.12} strokeWidth={2} />
                    <Area type="monotone" dataKey="hnIdx" name="HN (%)" stroke="var(--opportunity)" fill="var(--opportunity)" fillOpacity={0.12} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 3. White space scatter */}
            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg)]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold">White space</span>
                <span className="text-[10px] text-[var(--opportunity)]">ODI ≥ 12</span>
              </div>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis type="number" dataKey="satisfaction" domain={[0, 10]} tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <YAxis type="number" dataKey="importance" domain={[0, 10]} tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <ZAxis type="number" dataKey="signalCount" range={[70, 220]} />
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
                        const pt = payload[0].payload as (typeof analysis.scores.subNiches)[number];
                        return (
                          <div className="rounded-lg px-2.5 py-1.5 bg-[var(--bg)] border border-[var(--border)] text-xs">
                            <div className="font-medium">{pt.name}</div>
                            <div className="num text-[var(--opportunity)]">ODI {pt.odiScore}</div>
                          </div>
                        );
                      }}
                    />
                    <Scatter data={analysis.scores.subNiches}>
                      {analysis.scores.subNiches.map((entry, idx) => (
                        <Cell
                          key={`sub-${idx}`}
                          fill={entry.odiScore >= 12 ? 'var(--opportunity)' : 'var(--accent)'}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Underline tabs */}
          <div className="mt-8 border-b border-[var(--border)] flex items-center gap-6 overflow-x-auto">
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
                  className={`pb-2.5 relative text-sm whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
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

          {/* TAB 1: VISUAL BLUEPRINT CARDS */}
          {activeTab === 'blueprints' && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              {analysis.concepts.map((concept) => {
                const isOpen = expandedId === concept.id;
                return (
                  <div
                    key={concept.id}
                    className={`rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-col gap-3 ${
                      isOpen ? 'md:col-span-3' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : concept.id)}
                      className="w-full text-left flex flex-col gap-2.5 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-sm leading-snug text-[var(--ink)]">
                          {concept.title}
                        </span>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-[var(--ink-subtle)] shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[var(--ink-subtle)] shrink-0" />
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] num">
                          <span className="text-[var(--ink-muted)]">ODI Fit</span>
                          <span className="font-semibold text-[var(--opportunity)]">{concept.estimatedOdiFit}/20</span>
                        </div>
                        <MeterBar value={concept.estimatedOdiFit} max={20} color="var(--opportunity)" />
                      </div>

                      <div className="flex items-center justify-between text-[11px] num text-[var(--ink-subtle)] pt-1">
                        <span>{concept.pricingTiers[0]?.price} → {concept.pricingTiers[2]?.price}</span>
                        <span>4w · {concept.researchBacking.length}p</span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="pt-4 border-t border-[var(--border)] grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div>
                            <div className="text-[11px] text-[var(--ink-subtle)] mb-2">{isId ? 'Roadmap 4 minggu' : '4-week timeline'}</div>
                            <RoadmapGantt steps={concept.mvpRoadmap} />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <div className="text-[11px] text-[var(--ink-subtle)] mb-2">{isId ? 'Harga' : 'Pricing'}</div>
                            <div className="grid grid-cols-3 gap-2">
                              {concept.pricingTiers.map((tier, idx) => (
                                <div key={tier.name} className="rounded-lg p-3 bg-[var(--surface)] text-center">
                                  <div className="text-[10px] text-[var(--ink-muted)] truncate">{tier.name}</div>
                                  <div className="num font-semibold text-sm mt-1">{tier.price}</div>
                                  <div className="mt-2">
                                    <MeterBar value={idx + 1} max={3} color={idx === 2 ? 'var(--opportunity)' : 'var(--accent)'} height={4} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => copyConcept(concept)}
                              className="h-8 px-3 text-xs btn-outline cursor-pointer inline-flex items-center gap-1.5"
                            >
                              {copiedId === concept.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedId === concept.id ? 'OK' : 'Copy'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDownloadMarkdown(concept)}
                              className="h-8 px-3 text-xs btn-outline cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>.md</span>
                            </button>
                            {concept.researchBacking.slice(0, 1).map((r, i) => (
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
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: PAPERS WITH YEAR BAR CHART & INLINE CITATION BARS */}
          {activeTab === 'papers' && (
            <div className="mt-4 space-y-4">
              <div className="h-[110px] w-full rounded-xl p-3 border border-[var(--border)] bg-[var(--surface)]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paperYearBars} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                    <XAxis dataKey="year" tick={{ fontSize: 10, fill: 'var(--ink-subtle)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Papers" fill="var(--accent)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {analysis.research.papers.map((p) => (
                  <a
                    key={p.id}
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg"
                  >
                    <div className="sm:col-span-8 min-w-0">
                      <div className="text-sm font-medium truncate">{p.title}</div>
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-2">
                      <MeterBar value={p.citedByCount} max={maxCite} color="var(--accent)" height={5} />
                    </div>
                    <div className="sm:col-span-2 num text-xs text-[var(--ink-muted)] sm:text-right flex sm:justify-end gap-2">
                      <span>{p.year}</span>
                      <span>{compactNum(p.citedByCount)}c</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: GITHUB WITH ACTIVE/STALE BAR & STAR BARS */}
          {activeTab === 'github' && (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--surface)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SplitBar
                  primaryPct={(1 - analysis.github.staleRatio) * 100}
                  primaryColor="var(--accent)"
                  secondaryColor="var(--warn)"
                  primaryLabel={isId ? 'Aktif' : 'Active'}
                  secondaryLabel={isId ? 'Macet (>180d)' : 'Stale (>180d)'}
                />
                <div className="flex flex-wrap items-center gap-3 text-xs num text-[var(--ink-muted)]">
                  {analysis.github.topLanguages.slice(0, 4).map((l) => (
                    <span key={l.name} className="px-2 py-1 rounded bg-[var(--bg)] border border-[var(--border)]">
                      {l.name} {l.count}
                    </span>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {analysis.github.repos.map((r) => (
                  <a
                    key={r.id}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg"
                  >
                    <div className="sm:col-span-7 flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium truncate">{r.fullName}</span>
                      {r.isStale && <span className="w-2 h-2 rounded-full bg-[var(--warn)] shrink-0" title="Stale" />}
                    </div>
                    <div className="sm:col-span-3">
                      <MeterBar value={r.stars} max={maxStars} color={r.isStale ? 'var(--warn)' : 'var(--accent)'} height={5} />
                    </div>
                    <div className="sm:col-span-2 num text-xs text-[var(--ink-muted)] sm:text-right">
                      {compactNum(r.stars)} ★
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: HN WITH ENGAGEMENT BARS */}
          {activeTab === 'hn' && (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs">
                  {(
                    [
                      { id: 'all', label: `${analysis.hn.stories.length}` },
                      { id: 'pain', label: `Pain (${analysis.hn.painSignals.length})` },
                      { id: 'show', label: `Show (${analysis.hn.showHnCount})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setHnFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                        hnFilter === f.id ? 'bg-[var(--surface)] font-semibold text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="w-40 hidden sm:block">
                  <SplitBar
                    primaryPct={analysis.hn.painRatio * 100}
                    primaryColor="var(--warn)"
                    secondaryColor="var(--opportunity)"
                    primaryLabel="Pain"
                    secondaryLabel="Other"
                  />
                </div>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {filteredHn.map((s) => (
                  <a
                    key={s.id}
                    href={s.hnUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3 hover:bg-[var(--surface)] -mx-2 px-2 rounded-lg"
                  >
                    <div className="sm:col-span-7 flex items-center gap-2 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: s.isPainSignal ? 'var(--warn)' : 'var(--opportunity)' }}
                      />
                      <span className="text-sm font-medium truncate">{s.title}</span>
                    </div>
                    <div className="sm:col-span-3">
                      <MeterBar value={s.points} max={maxPoints} color="var(--opportunity)" height={5} />
                    </div>
                    <div className="sm:col-span-2 num text-xs text-[var(--ink-muted)] sm:text-right">
                      {s.points}p / {s.numComments}c
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
