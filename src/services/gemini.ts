import { GoogleGenAI } from '@google/genai';
import {
  AppConcept,
  GitHubResult,
  HNResult,
  OpportunityScores,
  ResearchResult,
} from '../types/analysis';

const MODEL_ID = 'gemini-4-hydrogen';

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    concepts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          wedgeType: {
            type: 'string',
            enum: ['Vertical Workflow Wedge', 'Lab-to-Market Commercializer', 'Modern Replacement / Open-Core'],
          },
          oneLiner: { type: 'string' },
          icp: { type: 'string' },
          competitorGap: { type: 'string' },
          antiWrapperMoat: { type: 'string' },
          pricingTiers: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                price: { type: 'string' },
                target: { type: 'string' },
                anchor: { type: 'string' },
              },
              required: ['name', 'price', 'target', 'anchor'],
            },
          },
          mvpRoadmap: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: [
          'title',
          'wedgeType',
          'oneLiner',
          'icp',
          'competitorGap',
          'antiWrapperMoat',
          'pricingTiers',
          'mvpRoadmap',
        ],
      },
    },
  },
  required: ['concepts'],
};

interface RawGeminiConcept {
  title: string;
  wedgeType: AppConcept['wedgeType'];
  oneLiner: string;
  icp: string;
  competitorGap: string;
  antiWrapperMoat: string;
  pricingTiers: AppConcept['pricingTiers'];
  mvpRoadmap: string[];
}

export async function synthesizeWithGemini4Hydrogen(
  apiKey: string,
  query: string,
  research: ResearchResult,
  github: GitHubResult,
  hn: HNResult,
  scores: OpportunityScores,
  fallbackConcepts: AppConcept[]
): Promise<{ concepts: AppConcept[]; warning?: string }> {
  if (!apiKey || apiKey.trim().length < 10) {
    return { concepts: fallbackConcepts, warning: 'No valid Gemini API key provided.' };
  }

  const papersContext = research.papers
    .slice(0, 5)
    .map((p) => `- "${p.title}" (${p.year}, ${p.citedByCount} citations)`)
    .join('\n');

  const reposContext = github.repos
    .slice(0, 5)
    .map((r) => `- ${r.fullName} (${r.stars}★, ${r.daysSincePush}d since push, ${r.openIssuesCount} open issues)`)
    .join('\n');

  const issuesContext = github.issues
    .slice(0, 4)
    .map((i) => `- [${i.repoName}] ${i.title} (${i.comments} comments)`)
    .join('\n');

  const hnContext = hn.painSignals
    .slice(0, 5)
    .map((s) => `- "${s.title}" (${s.points} pts, ${s.numComments} comments)`)
    .join('\n');

  const prompt = `You are a Principal Product Strategist & Venture Architect. Analyze this LIVE triangulated dataset for the market niche "${query}" and synthesize 3 high-value, non-wrapper software app concepts.

LIVE METRICS:
- Ulwick ODI Score: ${scores.odiScore}/20 (${scores.quadrant})
- Importance: ${scores.importance}/10 (Demand ${scores.demandScore}/10, Research ${scores.researchScore}/10)
- Supply Satisfaction: ${scores.supplySatisfaction}/10
- Scholarly (${research.source}): ${research.totalCount} total papers, ${research.recentGrowthPct}% recent growth
- GitHub: ${github.totalRepos} repos, ${Math.round(github.staleRatio * 100)}% stale (>180d)
- Hacker News: ${hn.totalHits} threads, ${Math.round(hn.painRatio * 100)}% pain ratio

TOP RESEARCH PAPERS:
${papersContext || 'None returned'}

TOP GITHUB REPOSITORIES:
${reposContext || 'None returned'}

TOP GITHUB PAIN ISSUES:
${issuesContext || 'None returned'}

TOP HACKER NEWS PAIN THREADS:
${hnContext || 'None returned'}

RULES:
1. Return exactly 3 distinct concepts covering: "Vertical Workflow Wedge", "Lab-to-Market Commercializer", and "Modern Replacement / Open-Core".
2. Ground every competitorGap and antiWrapperMoat in the concrete papers, repos, or pain threads above—never invent fake statistics.
3. Provide 3 concrete pricingTiers and 4 specific weekly mvpRoadmap steps per concept.`;

  try {
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      input: prompt,
      store: false,
      response_format: RESPONSE_SCHEMA,
      response_mime_type: 'application/json',
    });

    const outputsText = (interaction.outputs ?? [])
      .filter((part): part is { type: 'text'; text: string } => part.type === 'text' && 'text' in part && typeof part.text === 'string')
      .map((part) => part.text)
      .join('');
    const fallbackOutputText = (interaction as unknown as { output_text?: string }).output_text ?? '';
    const text = (outputsText || fallbackOutputText).trim();
    if (!text) {
      throw new Error('Empty response from Gemini 4 Hydrogen');
    }

    const parsed = JSON.parse(text) as { concepts?: RawGeminiConcept[] };
    if (!Array.isArray(parsed.concepts) || parsed.concepts.length === 0) {
      throw new Error('Malformed concept array');
    }

    const enriched: AppConcept[] = parsed.concepts.slice(0, 3).map((raw, idx) => {
      const base = fallbackConcepts[idx] ?? fallbackConcepts[0];
      return {
        id: `gemini-${idx}-${Date.now()}`,
        title: raw.title || base.title,
        wedgeType: raw.wedgeType || base.wedgeType,
        oneLiner: raw.oneLiner || base.oneLiner,
        icp: raw.icp || base.icp,
        competitorGap: raw.competitorGap || base.competitorGap,
        antiWrapperMoat: raw.antiWrapperMoat || base.antiWrapperMoat,
        estimatedOdiFit: base.estimatedOdiFit,
        painEvidence: base.painEvidence,
        researchBacking: base.researchBacking,
        pricingTiers: Array.isArray(raw.pricingTiers) && raw.pricingTiers.length > 0 ? raw.pricingTiers.slice(0, 3) : base.pricingTiers,
        mvpRoadmap: Array.isArray(raw.mvpRoadmap) && raw.mvpRoadmap.length > 0 ? raw.mvpRoadmap.slice(0, 4) : base.mvpRoadmap,
        sourceMode: 'gemini-4-hydrogen',
      };
    });

    return { concepts: enriched };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gemini request failed';
    return {
      concepts: fallbackConcepts,
      warning: `Gemini 4 Hydrogen fallback (${msg}). Showing deterministic evidence-engine concepts.`,
    };
  }
}
