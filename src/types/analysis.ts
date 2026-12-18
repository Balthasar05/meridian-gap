export type Language = 'en' | 'id';
export type ThemeMode = 'light' | 'dark';
export type AppRoute = 'landing' | 'workbench' | 'portfolio' | 'methodology';

export type PillarStatus = 'ok' | 'failover' | 'rate_limited' | 'error' | 'empty';

export interface YearBucket {
  year: number;
  count: number;
}

export interface ResearchPaper {
  id: string;
  title: string;
  year: number;
  citedByCount: number;
  authors: string[];
  venue: string;
  url: string;
  isOpenAccess: boolean;
  abstractSnippet: string;
  concepts: string[];
}

export interface ResearchResult {
  source: 'OpenAlex' | 'Crossref' | 'Europe PMC';
  status: PillarStatus;
  latencyMs: number;
  totalCount: number;
  papers: ResearchPaper[];
  yearlyTrend: YearBucket[];
  topConcepts: { name: string; count: number }[];
  recentGrowthPct: number;
  avgCitations: number;
  warning?: string;
}

export interface GitHubRepo {
  id: number;
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  openIssuesCount: number;
  language: string;
  license: string;
  topics: string[];
  updatedAt: string;
  pushedAt: string;
  daysSincePush: number;
  isStale: boolean;
  url: string;
}

export interface GitHubIssue {
  id: number;
  title: string;
  repoName: string;
  comments: number;
  createdAt: string;
  url: string;
  labels: string[];
}

export interface GitHubResult {
  status: PillarStatus;
  latencyMs: number;
  totalRepos: number;
  repos: GitHubRepo[];
  issues: GitHubIssue[];
  staleRatio: number;
  staleRepoCount: number;
  avgStars: number;
  topStars: number;
  totalOpenIssuesSample: number;
  topLanguages: { name: string; count: number }[];
  warning?: string;
}

export interface HNStory {
  id: string;
  title: string;
  url: string;
  hnUrl: string;
  author: string;
  points: number;
  numComments: number;
  createdAt: string;
  year: number;
  kind: 'story' | 'ask_hn' | 'show_hn';
  isPainSignal: boolean;
  matchedKeywords: string[];
}

export interface HNResult {
  status: PillarStatus;
  latencyMs: number;
  totalHits: number;
  stories: HNStory[];
  yearlyTrend: YearBucket[];
  painSignals: HNStory[];
  askHnCount: number;
  showHnCount: number;
  totalEngagement: number;
  painRatio: number;
  warning?: string;
}

export interface ScoringWeights {
  demandWeight: number; // 0..100 (default 60)
  researchWeight: number; // 0..100 (default 40)
  stalePenaltyBoost: number; // 0..2 (default 1)
}

export interface SubNichePoint {
  name: string;
  importance: number; // 0..10
  satisfaction: number; // 0..10
  odiScore: number; // 0..20
  signalCount: number;
  category: 'research' | 'supply' | 'demand' | 'hybrid';
}

export type OpportunityQuadrant =
  | 'Blue Ocean Lab-to-Market'
  | 'Underserved Pain Point'
  | 'Crowded Wrapper Zone'
  | 'Emerging Frontier';

export interface OpportunityScores {
  demandScore: number; // 0..10
  researchScore: number; // 0..10
  supplySatisfaction: number; // 0..10
  importance: number; // 0..10
  odiScore: number; // 0..20
  quadrant: OpportunityQuadrant;
  tierLabel: 'Extreme Opportunity' | 'High Opportunity' | 'Moderate Opportunity' | 'Overserved / Saturated';
  subNiches: SubNichePoint[];
}

export interface PricingTier {
  name: string;
  price: string;
  target: string;
  anchor: string;
}

export interface EvidenceCitation {
  title: string;
  url: string;
  meta: string;
}

export interface AppConcept {
  id: string;
  title: string;
  wedgeType: 'Vertical Workflow Wedge' | 'Lab-to-Market Commercializer' | 'Modern Replacement / Open-Core';
  oneLiner: string;
  icp: string;
  competitorGap: string;
  antiWrapperMoat: string;
  estimatedOdiFit: number;
  painEvidence: EvidenceCitation[];
  researchBacking: EvidenceCitation[];
  pricingTiers: PricingTier[];
  mvpRoadmap: string[];
  sourceMode: 'evidence-engine' | 'gemini-4-hydrogen';
}

export interface FullAnalysisResult {
  query: string;
  analyzedAt: string;
  research: ResearchResult;
  github: GitHubResult;
  hn: HNResult;
  scores: OpportunityScores;
  concepts: AppConcept[];
  geminiWarning?: string;
}

export interface SavedPortfolioItem {
  id: string;
  query: string;
  savedAt: string;
  odiScore: number;
  importance: number;
  supplySatisfaction: number;
  demandScore: number;
  researchScore: number;
  quadrant: OpportunityQuadrant;
  topConceptTitle: string;
  topConceptOneLiner: string;
  paperCount: number;
  repoCount: number;
  hnHits: number;
  isBenchmark?: boolean;
}

export interface UserSettings {
  geminiApiKey: string;
  githubToken: string;
}
