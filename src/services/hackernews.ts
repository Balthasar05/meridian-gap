import { HNResult, HNStory, YearBucket } from '../types/analysis';

const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

const PAIN_KEYWORDS = [
  'alternative',
  'frustrated',
  'broken',
  'missing',
  'expensive',
  'problem',
  'pain',
  'looking for',
  'why is',
  'why are',
  'slow',
  'complex',
  'hard to',
  'struggling',
  'replace',
  'sucks',
  'nightmare',
  'debug',
  'hallucinat',
  'unreliable',
  'ask hn',
];

async function fetchWithTimeout(url: string, timeoutMs = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

interface RawHNHit {
  objectID: string;
  title?: string;
  url?: string;
  author?: string;
  points?: number;
  num_comments?: number;
  created_at?: string;
  _tags?: string[];
}

function mapHit(hit: RawHNHit): HNStory {
  const title = hit.title ?? 'Untitled HN Thread';
  const lower = title.toLowerCase();
  const tags = hit._tags ?? [];
  const kind: HNStory['kind'] = tags.includes('ask_hn')
    ? 'ask_hn'
    : tags.includes('show_hn')
      ? 'show_hn'
      : 'story';

  const matchedKeywords = PAIN_KEYWORDS.filter((kw) => lower.includes(kw));
  const isPainSignal = kind === 'ask_hn' || matchedKeywords.length > 0;
  const createdAt = hit.created_at ?? '2025-01-01T00:00:00Z';
  const year = new Date(createdAt).getUTCFullYear() || 2025;

  return {
    id: hit.objectID,
    title,
    url: hit.url ?? `https://news.ycombinator.com/item?id=${hit.objectID}`,
    hnUrl: `https://news.ycombinator.com/item?id=${hit.objectID}`,
    author: hit.author ?? 'anonymous',
    points: hit.points ?? 0,
    numComments: hit.num_comments ?? 0,
    createdAt,
    year,
    kind,
    isPainSignal,
    matchedKeywords,
  };
}

export async function fetchHackerNewsSignals(query: string): Promise<HNResult> {
  const started = performance.now();
  const q = encodeURIComponent(query);
  const storiesUrl = `https://hn.algolia.com/api/v1/search?query=${q}&tags=story&hitsPerPage=18`;
  const askShowUrl = `https://hn.algolia.com/api/v1/search?query=${q}&tags=(ask_hn,show_hn)&hitsPerPage=12`;

  try {
    const [storiesRes, askShowRes] = await Promise.all([
      fetchWithTimeout(storiesUrl),
      fetchWithTimeout(askShowUrl),
    ]);

    if (!storiesRes.ok) {
      throw new Error(`HN Algolia HTTP ${storiesRes.status}`);
    }

    const storiesJson = (await storiesRes.json()) as { nbHits?: number; hits?: RawHNHit[] };
    const askShowJson = askShowRes.ok
      ? ((await askShowRes.json()) as { nbHits?: number; hits?: RawHNHit[] })
      : { nbHits: 0, hits: [] };

    const dedup = new Map<string, HNStory>();
    for (const raw of [...(storiesJson.hits ?? []), ...(askShowJson.hits ?? [])]) {
      if (!raw.title) continue;
      if (!dedup.has(raw.objectID)) {
        dedup.set(raw.objectID, mapHit(raw));
      }
    }

    const stories = Array.from(dedup.values()).sort(
      (a, b) => b.points + b.numComments * 2 - (a.points + a.numComments * 2)
    );

    const yearMap = new Map<number, number>(YEARS.map((y) => [y, 0]));
    for (const s of stories) {
      if (yearMap.has(s.year)) {
        yearMap.set(s.year, (yearMap.get(s.year) ?? 0) + 1);
      }
    }
    const yearlyTrend: YearBucket[] = YEARS.map((year) => ({ year, count: yearMap.get(year) ?? 0 }));

    const painSignals = stories.filter((s) => s.isPainSignal);
    const askHnCount = stories.filter((s) => s.kind === 'ask_hn').length;
    const showHnCount = stories.filter((s) => s.kind === 'show_hn').length;
    const totalEngagement = stories.reduce((sum, s) => sum + s.points + s.numComments, 0);
    const painRatio = stories.length > 0 ? Number((painSignals.length / stories.length).toFixed(2)) : 0;

    return {
      status: stories.length > 0 ? 'ok' : 'empty',
      latencyMs: Math.round(performance.now() - started),
      totalHits: (storiesJson.nbHits ?? 0) + (askShowJson.nbHits ?? 0),
      stories,
      yearlyTrend,
      painSignals,
      askHnCount,
      showHnCount,
      totalEngagement,
      painRatio,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      status: 'error',
      latencyMs: Math.round(performance.now() - started),
      totalHits: 0,
      stories: [],
      yearlyTrend: YEARS.map((year) => ({ year, count: 0 })),
      painSignals: [],
      askHnCount: 0,
      showHnCount: 0,
      totalEngagement: 0,
      painRatio: 0,
      warning: `Hacker News Algolia unavailable (${msg}).`,
    };
  }
}
