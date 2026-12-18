import { SavedPortfolioItem } from '../types/analysis';

export interface NichePreset {
  query: string;
  label: string;
  tag: string;
  teaserOdi: string;
}

export const NICHE_PRESETS: NichePreset[] = [
  {
    query: 'AI agent observability',
    label: 'AI Agent Observability',
    tag: 'Production Control',
    teaserOdi: 'ODI ~16.1',
  },
  {
    query: 'self-healing E2E testing',
    label: 'Self-Healing E2E Testing',
    tag: 'QA Automation',
    teaserOdi: 'ODI ~15.4',
  },
  {
    query: 'AI code security compliance',
    label: 'AI Code Security & Compliance',
    tag: 'DevSecOps',
    teaserOdi: 'ODI ~15.8',
  },
  {
    query: 'LLM visibility GEO analytics',
    label: 'LLM Visibility (GEO) Analytics',
    tag: 'Discovery Gap',
    teaserOdi: 'ODI ~14.7',
  },
];

export const BENCHMARK_PORTFOLIO_ITEMS: SavedPortfolioItem[] = [
  {
    id: 'bench-agent-obs',
    query: 'AI agent observability',
    savedAt: '2026-12-18T12:00:00.000Z',
    odiScore: 16.2,
    importance: 8.6,
    supplySatisfaction: 1.0,
    demandScore: 8.9,
    researchScore: 8.1,
    quadrant: 'Blue Ocean Lab-to-Market',
    topConceptTitle: 'TraceGuard Replay Engine',
    topConceptOneLiner:
      'Deterministic step-level trace debugger and semantic loop-breaker for multi-agent production workflows.',
    paperCount: 412,
    repoCount: 380,
    hnHits: 640,
    isBenchmark: true,
  },
  {
    id: 'bench-self-healing-qa',
    query: 'self-healing E2E testing',
    savedAt: '2026-12-18T12:05:00.000Z',
    odiScore: 15.1,
    importance: 8.1,
    supplySatisfaction: 1.1,
    demandScore: 8.4,
    researchScore: 7.6,
    quadrant: 'Underserved Pain Point',
    topConceptTitle: 'SelectorFix CI Sentinel',
    topConceptOneLiner:
      'GitHub Actions wedge that auto-repairs broken Playwright DOM selectors using visual-semantic diffs.',
    paperCount: 195,
    repoCount: 240,
    hnHits: 420,
    isBenchmark: true,
  },
  {
    id: 'bench-geo-analytics',
    query: 'LLM visibility GEO analytics',
    savedAt: '2026-12-18T12:10:00.000Z',
    odiScore: 14.3,
    importance: 7.8,
    supplySatisfaction: 1.3,
    demandScore: 8.0,
    researchScore: 7.5,
    quadrant: 'Blue Ocean Lab-to-Market',
    topConceptTitle: 'CitationPulse GEO Monitor',
    topConceptOneLiner:
      'Tracks brand & product discovery drop-off inside AI answer engines versus direct brand prompts.',
    paperCount: 148,
    repoCount: 115,
    hnHits: 310,
    isBenchmark: true,
  },
];
