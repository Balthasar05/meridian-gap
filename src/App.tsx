import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppConcept,
  AppRoute,
  FullAnalysisResult,
  Language,
  SavedPortfolioItem,
  ScoringWeights,
  ThemeMode,
  UserSettings,
} from './types/analysis';
import { BENCHMARK_PORTFOLIO_ITEMS, NICHE_PRESETS } from './data/presets';
import { fetchResearchSignals } from './services/openalex';
import { fetchGitHubSignals } from './services/github';
import { fetchHackerNewsSignals } from './services/hackernews';
import { computeOpportunityScores, DEFAULT_WEIGHTS } from './services/scoring';
import {
  exportBlueprintMarkdown,
  exportPortfolioMarkdown,
  synthesizeEvidenceConcepts,
} from './services/synthesizer';
import { synthesizeWithGemini4Hydrogen } from './services/gemini';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Workbench } from './components/Workbench';
import { PortfolioView } from './components/PortfolioView';
import { MethodologyView } from './components/MethodologyView';
import { SettingsModal } from './components/SettingsModal';

const STORAGE_PORTFOLIO_KEY = 'meridian.portfolio.v1';
const STORAGE_SETTINGS_KEY = 'meridian.settings.v1';
const STORAGE_THEME_KEY = 'meridian.theme.v1';
const STORAGE_LANG_KEY = 'meridian.lang.v1';

function parseHash(): { route: AppRoute; query?: string } {
  const raw = window.location.hash || '#/';
  if (raw.startsWith('#/app')) {
    const qIdx = raw.indexOf('?q=');
    const query = qIdx >= 0 ? decodeURIComponent(raw.slice(qIdx + 3)) : undefined;
    return { route: 'workbench', query };
  }
  if (raw.startsWith('#/portfolio')) return { route: 'portfolio' };
  if (raw.startsWith('#/methodology')) return { route: 'methodology' };
  return { route: 'landing' };
}

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function App() {
  const initialHash = parseHash();
  const [route, setRoute] = useState<AppRoute>(initialHash.route);
  const [currentQuery, setCurrentQuery] = useState<string>(initialHash.query || NICHE_PRESETS[0].query);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'id' ? 'id' : 'en';
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (raw) return JSON.parse(raw) as UserSettings;
    } catch {
      // ignore storage errors
    }
    return { geminiApiKey: '', githubToken: '' };
  });

  const [portfolio, setPortfolio] = useState<SavedPortfolioItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PORTFOLIO_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedPortfolioItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return BENCHMARK_PORTFOLIO_ITEMS;
  });

  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const [analysis, setAnalysis] = useState<FullAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PORTFOLIO_KEY, JSON.stringify(portfolio));
  }, [portfolio]);

  const navigate = useCallback((nextRoute: AppRoute, query?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'landing') window.location.hash = '#/';
    else if (nextRoute === 'portfolio') window.location.hash = '#/portfolio';
    else if (nextRoute === 'methodology') window.location.hash = '#/methodology';
    else if (nextRoute === 'workbench') {
      const q = query ?? currentQuery;
      window.location.hash = `#/app?q=${encodeURIComponent(q)}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentQuery]);

  const runLiveAnalysis = useCallback(
    async (rawQuery: string) => {
      const query = rawQuery.trim();
      if (!query) return;
      setCurrentQuery(query);
      setRoute('workbench');
      window.location.hash = `#/app?q=${encodeURIComponent(query)}`;
      setLoading(true);

      const [research, github, hn] = await Promise.all([
        fetchResearchSignals(query),
        fetchGitHubSignals(query, settings.githubToken),
        fetchHackerNewsSignals(query),
      ]);

      const scores = computeOpportunityScores(query, research, github, hn, weights);
      const baseConcepts = synthesizeEvidenceConcepts(query, research, github, hn, scores);

      let finalConcepts = baseConcepts;
      let geminiWarning: string | undefined;

      if (settings.geminiApiKey.trim().length > 10) {
        const res = await synthesizeWithGemini4Hydrogen(
          settings.geminiApiKey,
          query,
          research,
          github,
          hn,
          scores,
          baseConcepts
        );
        finalConcepts = res.concepts;
        geminiWarning = res.warning;
      }

      setAnalysis({
        query,
        analyzedAt: new Date().toISOString(),
        research,
        github,
        hn,
        scores,
        concepts: finalConcepts,
        geminiWarning,
      });
      setLoading(false);
    },
    [settings.geminiApiKey, settings.githubToken, weights]
  );

  // Recalculate ODI & deterministic concepts immediately when weight sliders move
  const handleWeightsChange = useCallback((nextWeights: ScoringWeights) => {
    setWeights(nextWeights);
    setAnalysis((prev) => {
      if (!prev) return prev;
      const scores = computeOpportunityScores(prev.query, prev.research, prev.github, prev.hn, nextWeights);
      const concepts =
        prev.concepts[0]?.sourceMode === 'gemini-4-hydrogen'
          ? prev.concepts.map((c) => ({ ...c, estimatedOdiFit: scores.odiScore }))
          : synthesizeEvidenceConcepts(prev.query, prev.research, prev.github, prev.hn, scores);
      return { ...prev, scores, concepts };
    });
  }, []);

  // Support direct link to #/app?q=...
  useEffect(() => {
    const parsed = parseHash();
    if (parsed.route === 'workbench' && parsed.query && !analysis && !loading) {
      void runLiveAnalysis(parsed.query);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDeepenGemini = async () => {
    if (!analysis) return;
    if (!settings.geminiApiKey.trim()) {
      setSettingsOpen(true);
      return;
    }
    setGeminiLoading(true);
    const res = await synthesizeWithGemini4Hydrogen(
      settings.geminiApiKey,
      analysis.query,
      analysis.research,
      analysis.github,
      analysis.hn,
      analysis.scores,
      analysis.concepts
    );
    setAnalysis((prev) => (prev ? { ...prev, concepts: res.concepts, geminiWarning: res.warning } : prev));
    setGeminiLoading(false);
  };

  const isSavedInPortfolio = useMemo(() => {
    if (!analysis) return false;
    return portfolio.some((p) => p.query.toLowerCase() === analysis.query.toLowerCase());
  }, [analysis, portfolio]);

  const handleSaveToPortfolio = () => {
    if (!analysis) return;
    const item: SavedPortfolioItem = {
      id: `saved-${analysis.query.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      query: analysis.query,
      savedAt: new Date().toISOString(),
      odiScore: analysis.scores.odiScore,
      importance: analysis.scores.importance,
      supplySatisfaction: analysis.scores.supplySatisfaction,
      demandScore: analysis.scores.demandScore,
      researchScore: analysis.scores.researchScore,
      quadrant: analysis.scores.quadrant,
      topConceptTitle: analysis.concepts[0]?.title ?? analysis.query,
      topConceptOneLiner: analysis.concepts[0]?.oneLiner ?? '',
      paperCount: analysis.research.totalCount,
      repoCount: analysis.github.totalRepos,
      hnHits: analysis.hn.totalHits,
    };
    setPortfolio((prev) => {
      const without = prev.filter((p) => p.query.toLowerCase() !== analysis.query.toLowerCase());
      return [item, ...without];
    });
  };

  const handleDownloadSampleDossier = () => {
    const sampleMd = exportPortfolioMarkdown(BENCHMARK_PORTFOLIO_ITEMS);
    downloadTextFile('meridian-sample-2026-dossier.md', sampleMd);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col m3-surface">
        <Navbar
          route={route}
          onNavigate={(r) => {
            if (r === 'workbench' && !analysis && !loading) {
              void runLiveAnalysis(currentQuery);
            } else {
              navigate(r);
            }
          }}
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'id' : 'en'))}
          theme={theme}
          onToggleTheme={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
          portfolioCount={portfolio.length}
          hasGeminiKey={settings.geminiApiKey.trim().length > 10}
          onOpenSettings={() => setSettingsOpen(true)}
          onQuickAnalyze={() => {
            if (analysis) navigate('workbench');
            else void runLiveAnalysis(currentQuery);
          }}
        />

        <div className="flex-1">
          {route === 'landing' && (
            <LandingPage
              lang={lang}
              onLaunchAnalysis={(q) => void runLiveAnalysis(q)}
              onDownloadSampleDossier={handleDownloadSampleDossier}
            />
          )}

          {route === 'workbench' && (
            <Workbench
              lang={lang}
              currentQuery={currentQuery}
              analysis={analysis}
              loading={loading}
              geminiLoading={geminiLoading}
              weights={weights}
              onChangeWeights={handleWeightsChange}
              onRunSearch={(q) => void runLiveAnalysis(q)}
              onDeepenGemini={() => void handleDeepenGemini()}
              onSaveToPortfolio={handleSaveToPortfolio}
              isSavedInPortfolio={isSavedInPortfolio}
              onDownloadMarkdown={(concept?: AppConcept) => {
                if (!analysis) return;
                const slug = analysis.query.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                downloadTextFile(`meridian-${slug}.md`, exportBlueprintMarkdown(analysis, concept));
              }}
            />
          )}

          {route === 'portfolio' && (
            <PortfolioView
              lang={lang}
              items={portfolio}
              onRunLive={(q) => void runLiveAnalysis(q)}
              onRemove={(id) => setPortfolio((prev) => prev.filter((p) => p.id !== id))}
              onResetBenchmarks={() => setPortfolio(BENCHMARK_PORTFOLIO_ITEMS)}
              onExportReport={() =>
                downloadTextFile('meridian-portfolio-report.md', exportPortfolioMarkdown(portfolio))
              }
            />
          )}

          {route === 'methodology' && <MethodologyView />}
        </div>

        <footer className="border-t border-[var(--md-sys-color-outline-variant)] py-6 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>
              Meridian · Live Evidence Triangulation across OpenAlex, GitHub &amp; Hacker News · Material Design 3
            </span>
            <span className="font-mono-tabular">Ulwick ODI Engine · Zero Server · Client-Side Privacy</span>
          </div>
        </footer>

        <SettingsModal
          open={settingsOpen}
          settings={settings}
          onSave={(next) => {
            setSettings(next);
            localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(next));
          }}
          onClose={() => setSettingsOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
