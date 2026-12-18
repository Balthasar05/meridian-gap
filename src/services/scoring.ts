import {
  GitHubResult,
  HNResult,
  OpportunityQuadrant,
  OpportunityScores,
  ResearchResult,
  ScoringWeights,
  SubNichePoint,
} from '../types/analysis';

export const DEFAULT_WEIGHTS: ScoringWeights = {
  demandWeight: 60,
  researchWeight: 40,
  stalePenaltyBoost: 1,
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computeOdiScore(importance: number, satisfaction: number): number {
  const imp = clamp(importance, 0, 10);
  const sat = clamp(satisfaction, 0, 10);
  return round1(clamp(imp + Math.max(imp - sat, 0), 0, 20));
}

export function classifyQuadrant(
  odiScore: number,
  researchScore: number,
  demandScore: number,
  supplySatisfaction: number
): OpportunityQuadrant {
  if (researchScore >= 6 && demandScore >= 5.2 && supplySatisfaction < 5.8) {
    return 'Blue Ocean Lab-to-Market';
  }
  if (odiScore >= 13.5 && supplySatisfaction < 6.5) {
    return 'Underserved Pain Point';
  }
  if (supplySatisfaction >= 6.8 && odiScore < 12) {
    return 'Crowded Wrapper Zone';
  }
  return 'Emerging Frontier';
}

export function getTierLabel(odiScore: number): OpportunityScores['tierLabel'] {
  if (odiScore > 15) return 'Extreme Opportunity';
  if (odiScore >= 12) return 'High Opportunity';
  if (odiScore >= 10) return 'Moderate Opportunity';
  return 'Overserved / Saturated';
}

export function computeOpportunityScores(
  query: string,
  research: ResearchResult,
  github: GitHubResult,
  hn: HNResult,
  weights: ScoringWeights = DEFAULT_WEIGHTS
): OpportunityScores {
  // 1. Demand Score (0..10): HN hit volume, community engagement, recent velocity, and explicit pain density
  const hnHitsLog = hn.totalHits > 0 ? Math.min(4.2, Math.log10(hn.totalHits + 1) * 1.35) : 0;
  const engagementBoost = hn.totalEngagement > 0 ? Math.min(3.0, Math.log10(hn.totalEngagement + 1) * 0.85) : 0;
  const recentHn = hn.yearlyTrend.filter((y) => y.year >= 2024).reduce((s, y) => s + y.count, 0);
  const recentDemandBoost = Math.min(1.4, recentHn * 0.14);
  const painBoost = Math.min(1.4, hn.painRatio * 2.2);
  const demandScore = round1(clamp(hnHitsLog + engagementBoost + recentDemandBoost + painBoost, 0, 10));

  // 2. Research Score (0..10): OpenAlex volume, 2024-2026 growth velocity, citation density
  const paperLog = research.totalCount > 0 ? Math.min(5.0, Math.log10(research.totalCount + 1) * 1.35) : 0;
  const growthBoost = clamp((research.recentGrowthPct / 100) * 1.8, 0, 2.8);
  const citationBoost = research.avgCitations > 0 ? Math.min(2.2, Math.log10(research.avgCitations + 1) * 0.9) : 0;
  const researchScore = round1(clamp(paperLog + growthBoost + citationBoost, 0, 10));

  // 3. Supply Satisfaction (0..10): Higher active stars & repo supply increase satisfaction,
  // while stale repos (>180d) & heavy open-issue friction penalize satisfaction (exposing white space).
  let supplySatisfaction = 3.0;
  if (github.status === 'rate_limited' || github.status === 'error') {
    // Neutral fallback when GitHub is unavailable so missing data never inflates or zeroes out supply falsely
    supplySatisfaction = 4.2;
  } else if (github.totalRepos === 0 && github.repos.length === 0) {
    supplySatisfaction = 1.2;
  } else {
    const supplyVolume = Math.min(4.2, Math.log10(github.totalRepos + 1) * 1.15);
    const maturityStars = github.topStars > 0 ? Math.min(3.5, Math.log10(github.topStars + 1) * 0.72) : 0;
    const stalePenalty = github.staleRatio * 2.8 * weights.stalePenaltyBoost;
    const issueFrictionPenalty =
      github.issues.length > 0 ? Math.min(1.8, github.issues.reduce((s, i) => s + i.comments, 0) / 140) : 0;
    supplySatisfaction = round1(clamp(supplyVolume + maturityStars - stalePenalty - issueFrictionPenalty, 0.8, 9.6));
  }

  // 4. Weighted Importance (0..10)
  const totalWeight = Math.max(1, weights.demandWeight + weights.researchWeight);
  const wDemand = weights.demandWeight / totalWeight;
  const wResearch = weights.researchWeight / totalWeight;
  const importance = round1(clamp(demandScore * wDemand + researchScore * wResearch, 0.5, 10));

  // 5. Ulwick ODI Formula: Importance + max(Importance - Satisfaction, 0)
  const odiScore = computeOdiScore(importance, supplySatisfaction);
  const quadrant = classifyQuadrant(odiScore, researchScore, demandScore, supplySatisfaction);
  const tierLabel = getTierLabel(odiScore);

  const subNiches = extractSubNicheMatrix(query, research, github, hn, importance, supplySatisfaction);

  return {
    demandScore,
    researchScore,
    supplySatisfaction,
    importance,
    odiScore,
    quadrant,
    tierLabel,
    subNiches,
  };
}

export function extractSubNicheMatrix(
  query: string,
  research: ResearchResult,
  github: GitHubResult,
  hn: HNResult,
  baseImportance: number,
  baseSatisfaction: number
): SubNichePoint[] {
  const candidates = new Map<string, { researchHits: number; supplyHits: number; demandHits: number }>();

  const register = (rawLabel: string, bucket: 'researchHits' | 'supplyHits' | 'demandHits') => {
    const clean = rawLabel.trim();
    if (clean.length < 3 || clean.length > 34) return;
    const key = clean.toLowerCase();
    if (key === query.toLowerCase()) return;
    const entry = candidates.get(clean) ?? { researchHits: 0, supplyHits: 0, demandHits: 0 };
    entry[bucket] += 1;
    candidates.set(clean, entry);
  };

  for (const c of research.topConcepts) {
    register(c.name, 'researchHits');
  }
  for (const r of github.repos) {
    for (const t of r.topics.slice(0, 3)) {
      register(t.replace(/-/g, ' '), 'supplyHits');
    }
  }
  for (const s of hn.painSignals.slice(0, 6)) {
    for (const kw of s.matchedKeywords.slice(0, 2)) {
      if (kw !== 'ask hn') register(`${kw} gap`, 'demandHits');
    }
  }

  const points: SubNichePoint[] = [
    {
      name: `${query} (Core)`,
      importance: baseImportance,
      satisfaction: baseSatisfaction,
      odiScore: computeOdiScore(baseImportance, baseSatisfaction),
      signalCount: research.papers.length + github.repos.length + hn.stories.length,
      category: 'hybrid',
    },
  ];

  // Deduplicate case-insensitively and keep top 5 derived sub-niches
  const seen = new Set<string>([query.toLowerCase()]);
  const sorted = Array.from(candidates.entries()).sort(
    (a, b) =>
      b[1].researchHits + b[1].demandHits + b[1].supplyHits - (a[1].researchHits + a[1].demandHits + a[1].supplyHits)
  );

  for (const [label, counts] of sorted) {
    if (points.length >= 6) break;
    const lower = label.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);

    const impOffset = counts.researchHits * 0.65 + counts.demandHits * 0.85 - counts.supplyHits * 0.15;
    const satOffset = counts.supplyHits * 1.15 - counts.demandHits * 0.9 - counts.researchHits * 0.35;

    const importance = round1(clamp(baseImportance + impOffset - 0.3, 2.2, 9.8));
    const satisfaction = round1(clamp(baseSatisfaction + satOffset, 0.8, 9.2));
    const category: SubNichePoint['category'] =
      counts.demandHits > 0
        ? 'demand'
        : counts.researchHits > counts.supplyHits
          ? 'research'
          : counts.supplyHits > 0
            ? 'supply'
            : 'hybrid';

    points.push({
      name: label,
      importance,
      satisfaction,
      odiScore: computeOdiScore(importance, satisfaction),
      signalCount: counts.researchHits + counts.supplyHits + counts.demandHits + 1,
      category,
    });
  }

  return points;
}
