import { describe, expect, it } from 'vitest';
import {
  classifyQuadrant,
  computeOdiScore,
  computeOpportunityScores,
  DEFAULT_WEIGHTS,
} from '../scoring';
import { exportBlueprintMarkdown, synthesizeEvidenceConcepts } from '../synthesizer';
import { reconstructAbstract } from '../openalex';
import { GitHubResult, HNResult, ResearchResult } from '../../types/analysis';

const sampleResearch: ResearchResult = {
  source: 'OpenAlex',
  status: 'ok',
  latencyMs: 120,
  totalCount: 420,
  papers: [
    {
      id: 'oa-1',
      title: 'Semantic Observability for Autonomous Multi-Agent Workflows',
      year: 2026,
      citedByCount: 48,
      authors: ['A. Researcher', 'B. Scientist'],
      venue: 'arXiv',
      url: 'https://openalex.org/W1',
      isOpenAccess: true,
      abstractSnippet: 'We examine trace failures in autonomous LLM pipelines.',
      concepts: ['Observability', 'Multi-Agent Systems', 'Debugging'],
    },
  ],
  yearlyTrend: [
    { year: 2019, count: 4 },
    { year: 2020, count: 8 },
    { year: 2021, count: 14 },
    { year: 2022, count: 25 },
    { year: 2023, count: 60 },
    { year: 2024, count: 110 },
    { year: 2025, count: 190 },
    { year: 2026, count: 230 },
  ],
  topConcepts: [
    { name: 'Observability', count: 5 },
    { name: 'Multi-Agent Systems', count: 4 },
  ],
  recentGrowthPct: 240,
  avgCitations: 48,
};

const sampleGithub: GitHubResult = {
  status: 'ok',
  latencyMs: 180,
  totalRepos: 85,
  repos: [
    {
      id: 1,
      fullName: 'acme/agent-tracer-old',
      description: 'Legacy tracer for agent runs',
      stars: 450,
      forks: 30,
      openIssuesCount: 42,
      language: 'TypeScript',
      license: 'MIT',
      topics: ['observability', 'agents'],
      updatedAt: '2025-01-01T00:00:00Z',
      pushedAt: '2025-01-01T00:00:00Z',
      daysSincePush: 320,
      isStale: true,
      url: 'https://github.com/acme/agent-tracer-old',
    },
  ],
  issues: [
    {
      id: 101,
      title: 'Infinite tool-calling loop hangs worker indefinitely',
      repoName: 'acme/agent-tracer-old',
      comments: 29,
      createdAt: '2026-06-01T00:00:00Z',
      url: 'https://github.com/acme/agent-tracer-old/issues/101',
      labels: ['bug'],
    },
  ],
  staleRatio: 0.75,
  staleRepoCount: 1,
  avgStars: 450,
  topStars: 450,
  totalOpenIssuesSample: 42,
  topLanguages: [{ name: 'TypeScript', count: 1 }],
};

const sampleHn: HNResult = {
  status: 'ok',
  latencyMs: 95,
  totalHits: 310,
  stories: [
    {
      id: 'hn-1',
      title: 'Ask HN: Why is debugging production AI agents still so broken?',
      url: 'https://news.ycombinator.com/item?id=1',
      hnUrl: 'https://news.ycombinator.com/item?id=1',
      author: 'builder',
      points: 240,
      numComments: 118,
      createdAt: '2026-09-01T00:00:00Z',
      year: 2026,
      kind: 'ask_hn',
      isPainSignal: true,
      matchedKeywords: ['broken', 'debug', 'ask hn'],
    },
  ],
  yearlyTrend: [
    { year: 2019, count: 0 },
    { year: 2020, count: 0 },
    { year: 2021, count: 1 },
    { year: 2022, count: 3 },
    { year: 2023, count: 12 },
    { year: 2024, count: 34 },
    { year: 2025, count: 80 },
    { year: 2026, count: 95 },
  ],
  painSignals: [
    {
      id: 'hn-1',
      title: 'Ask HN: Why is debugging production AI agents still so broken?',
      url: 'https://news.ycombinator.com/item?id=1',
      hnUrl: 'https://news.ycombinator.com/item?id=1',
      author: 'builder',
      points: 240,
      numComments: 118,
      createdAt: '2026-09-01T00:00:00Z',
      year: 2026,
      kind: 'ask_hn',
      isPainSignal: true,
      matchedKeywords: ['broken', 'debug', 'ask hn'],
    },
  ],
  askHnCount: 1,
  showHnCount: 0,
  totalEngagement: 358,
  painRatio: 0.75,
};

describe('Ulwick ODI Scoring Engine', () => {
  it('enforces overserved clamping when satisfaction exceeds importance', () => {
    expect(computeOdiScore(6, 9)).toBe(6);
    expect(computeOdiScore(8.5, 2.0)).toBe(15);
    expect(computeOdiScore(12, 0)).toBe(20);
  });

  it('classifies Blue Ocean Lab-to-Market and Crowded Wrapper zones accurately', () => {
    expect(classifyQuadrant(15.2, 7.5, 7.8, 3.2)).toBe('Blue Ocean Lab-to-Market');
    expect(classifyQuadrant(9.5, 4.0, 4.0, 8.2)).toBe('Crowded Wrapper Zone');
  });

  it('computes high ODI scores and sub-niche matrix for underserved high-growth niches', () => {
    const scores = computeOpportunityScores('AI agent observability', sampleResearch, sampleGithub, sampleHn);
    expect(scores.odiScore).toBeGreaterThanOrEqual(12);
    expect(scores.odiScore).toBeLessThanOrEqual(20);
    expect(scores.subNiches.length).toBeGreaterThanOrEqual(2);
    expect(scores.quadrant).toBe('Blue Ocean Lab-to-Market');
  });

  it('handles rate-limited GitHub and empty HN gracefully without NaN', () => {
    const degradedGithub: GitHubResult = { ...sampleGithub, status: 'rate_limited', repos: [], issues: [], totalRepos: 0 };
    const emptyHn: HNResult = { ...sampleHn, status: 'empty', totalHits: 0, stories: [], painSignals: [], totalEngagement: 0, painRatio: 0 };

    const scores = computeOpportunityScores('obscure domain', sampleResearch, degradedGithub, emptyHn, DEFAULT_WEIGHTS);
    expect(Number.isNaN(scores.odiScore)).toBe(false);
    expect(scores.odiScore).toBeGreaterThanOrEqual(0);
    expect(scores.odiScore).toBeLessThanOrEqual(20);

    const concepts = synthesizeEvidenceConcepts('obscure domain', sampleResearch, degradedGithub, emptyHn, scores);
    expect(concepts).toHaveLength(3);
    const md = exportBlueprintMarkdown({
      query: 'obscure domain',
      analyzedAt: '2026-12-18T00:00:00Z',
      research: sampleResearch,
      github: degradedGithub,
      hn: emptyHn,
      scores,
      concepts,
    });
    expect(md).toContain('# Meridian Venture Dossier: obscure domain');
    expect(md).toContain('ODI Opportunity Score');
  });

  it('reconstructs OpenAlex inverted-index abstracts in correct word order', () => {
    const text = reconstructAbstract({
      Autonomous: [0],
      agents: [1],
      need: [2],
      'observability.': [3],
    });
    expect(text).toBe('Autonomous agents need observability.');
  });
});
