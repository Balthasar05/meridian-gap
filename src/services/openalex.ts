import { ResearchPaper, ResearchResult, YearBucket } from '../types/analysis';

const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

export function reconstructAbstract(invertedIndex?: Record<string, number[]>): string {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words: [number, string][] = [];
  for (const [token, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words.push([pos, token]);
    }
  }
  if (words.length === 0) return '';
  words.sort((a, b) => a[0] - b[0]);
  const text = words.map((w) => w[1]).join(' ').trim();
  return text.length > 240 ? `${text.slice(0, 237)}...` : text;
}

function buildEmptyYears(): YearBucket[] {
  return YEARS.map((year) => ({ year, count: 0 }));
}

function computeGrowthPct(yearlyTrend: YearBucket[]): number {
  const older = yearlyTrend.filter((y) => y.year >= 2020 && y.year <= 2022).reduce((s, y) => s + y.count, 0);
  const recent = yearlyTrend.filter((y) => y.year >= 2024 && y.year <= 2026).reduce((s, y) => s + y.count, 0);
  if (older === 0) return recent > 0 ? 100 : 0;
  return Math.round(((recent - older) / older) * 100);
}

async function fetchWithTimeout(url: string, timeoutMs = 9500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

interface OpenAlexWork {
  id?: string;
  doi?: string;
  title?: string;
  display_name?: string;
  publication_year?: number;
  cited_by_count?: number;
  open_access?: { is_oa?: boolean; oa_url?: string };
  primary_location?: {
    landing_page_url?: string;
    source?: { display_name?: string };
  };
  authorships?: { author?: { display_name?: string } }[];
  abstract_inverted_index?: Record<string, number[]>;
  concepts?: { display_name?: string; score?: number }[];
  topics?: { display_name?: string }[];
}

async function tryOpenAlex(query: string): Promise<ResearchResult> {
  const started = performance.now();
  const q = encodeURIComponent(query);
  const worksUrl = `https://api.openalex.org/works?search=${q}&filter=publication_year:2019-2026&per-page=12&sort=relevance_score:desc`;
  const trendUrl = `https://api.openalex.org/works?search=${q}&group_by=publication_year`;

  const [worksRes, trendRes] = await Promise.all([fetchWithTimeout(worksUrl), fetchWithTimeout(trendUrl)]);
  if (!worksRes.ok) {
    throw new Error(`OpenAlex HTTP ${worksRes.status}`);
  }

  const worksJson = (await worksRes.json()) as {
    meta?: { count?: number };
    results?: OpenAlexWork[];
  };
  const trendJson = trendRes.ok
    ? ((await trendRes.json()) as { group_by?: { key?: string; count?: number }[] })
    : { group_by: [] };

  const yearMap = new Map<number, number>(YEARS.map((y) => [y, 0]));
  for (const g of trendJson.group_by ?? []) {
    const yr = Number(g.key);
    if (yearMap.has(yr)) {
      yearMap.set(yr, g.count ?? 0);
    }
  }
  const yearlyTrend = YEARS.map((year) => ({ year, count: yearMap.get(year) ?? 0 }));

  const conceptCounter = new Map<string, number>();
  const papers: ResearchPaper[] = (worksJson.results ?? []).map((w, idx) => {
    const paperConcepts: string[] = [];
    for (const c of w.topics ?? w.concepts ?? []) {
      if (c.display_name) {
        paperConcepts.push(c.display_name);
        conceptCounter.set(c.display_name, (conceptCounter.get(c.display_name) ?? 0) + 1);
      }
    }
    const authors = (w.authorships ?? [])
      .map((a) => a.author?.display_name)
      .filter((n): n is string => Boolean(n))
      .slice(0, 3);

    return {
      id: w.id ?? `oa-${idx}`,
      title: w.display_name ?? w.title ?? 'Untitled Research Work',
      year: w.publication_year ?? 2025,
      citedByCount: w.cited_by_count ?? 0,
      authors,
      venue: w.primary_location?.source?.display_name ?? 'OpenAlex Indexed',
      url: w.open_access?.oa_url ?? w.primary_location?.landing_page_url ?? w.doi ?? w.id ?? 'https://openalex.org',
      isOpenAccess: Boolean(w.open_access?.is_oa),
      abstractSnippet: reconstructAbstract(w.abstract_inverted_index),
      concepts: paperConcepts.slice(0, 4),
    };
  });

  const topConcepts = Array.from(conceptCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  const avgCitations =
    papers.length > 0 ? Math.round(papers.reduce((s, p) => s + p.citedByCount, 0) / papers.length) : 0;

  return {
    source: 'OpenAlex',
    status: papers.length > 0 ? 'ok' : 'empty',
    latencyMs: Math.round(performance.now() - started),
    totalCount: worksJson.meta?.count ?? papers.length,
    papers,
    yearlyTrend,
    topConcepts,
    recentGrowthPct: computeGrowthPct(yearlyTrend),
    avgCitations,
  };
}

interface CrossrefItem {
  DOI?: string;
  URL?: string;
  title?: string[];
  published?: { 'date-parts'?: number[][] };
  'is-referenced-by-count'?: number;
  author?: { given?: string; family?: string }[];
  'container-title'?: string[];
  subject?: string[];
  abstract?: string;
}

async function tryCrossref(query: string, priorError: string): Promise<ResearchResult> {
  const started = performance.now();
  const q = encodeURIComponent(query);
  const res = await fetchWithTimeout(`https://api.crossref.org/works?query=${q}&rows=12&sort=relevance`);
  if (!res.ok) {
    throw new Error(`Crossref HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    message?: { 'total-results'?: number; items?: CrossrefItem[] };
  };
  const items = json.message?.items ?? [];
  const yearMap = new Map<number, number>(YEARS.map((y) => [y, 0]));
  const conceptCounter = new Map<string, number>();

  const papers: ResearchPaper[] = items.map((item, idx) => {
    const yr = item.published?.['date-parts']?.[0]?.[0] ?? 2024;
    if (yearMap.has(yr)) {
      yearMap.set(yr, (yearMap.get(yr) ?? 0) + 1);
    }
    for (const sub of item.subject ?? []) {
      conceptCounter.set(sub, (conceptCounter.get(sub) ?? 0) + 1);
    }
    const cleanAbs = (item.abstract ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      id: item.DOI ?? `cr-${idx}`,
      title: item.title?.[0] ?? 'Untitled Paper',
      year: yr,
      citedByCount: item['is-referenced-by-count'] ?? 0,
      authors: (item.author ?? [])
        .map((a) => `${a.given ?? ''} ${a.family ?? ''}`.trim())
        .filter(Boolean)
        .slice(0, 3),
      venue: item['container-title']?.[0] ?? 'Crossref',
      url: item.URL ?? (item.DOI ? `https://doi.org/${item.DOI}` : 'https://crossref.org'),
      isOpenAccess: false,
      abstractSnippet: cleanAbs.length > 240 ? `${cleanAbs.slice(0, 237)}...` : cleanAbs,
      concepts: (item.subject ?? []).slice(0, 4),
    };
  });

  const yearlyTrend = YEARS.map((year) => ({ year, count: yearMap.get(year) ?? 0 }));
  const topConcepts = Array.from(conceptCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  return {
    source: 'Crossref',
    status: 'failover',
    latencyMs: Math.round(performance.now() - started),
    totalCount: json.message?.['total-results'] ?? papers.length,
    papers,
    yearlyTrend,
    topConcepts,
    recentGrowthPct: computeGrowthPct(yearlyTrend),
    avgCitations: papers.length > 0 ? Math.round(papers.reduce((s, p) => s + p.citedByCount, 0) / papers.length) : 0,
    warning: `OpenAlex unavailable (${priorError}); automatically failed over to Crossref.`,
  };
}

interface EuropePmcItem {
  id?: string;
  doi?: string;
  title?: string;
  pubYear?: string;
  citedByCount?: number;
  authorString?: string;
  journalTitle?: string;
  isOpenAccess?: string;
}

async function tryEuropePmc(query: string, priorError: string): Promise<ResearchResult> {
  const started = performance.now();
  const q = encodeURIComponent(query);
  const res = await fetchWithTimeout(
    `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${q}&format=json&pageSize=12`
  );
  if (!res.ok) {
    throw new Error(`Europe PMC HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    hitCount?: number;
    resultList?: { result?: EuropePmcItem[] };
  };
  const items = json.resultList?.result ?? [];
  const yearMap = new Map<number, number>(YEARS.map((y) => [y, 0]));

  const papers: ResearchPaper[] = items.map((item, idx) => {
    const yr = Number(item.pubYear) || 2024;
    if (yearMap.has(yr)) {
      yearMap.set(yr, (yearMap.get(yr) ?? 0) + 1);
    }
    return {
      id: item.id ?? `epmc-${idx}`,
      title: item.title ?? 'Untitled Literature',
      year: yr,
      citedByCount: item.citedByCount ?? 0,
      authors: item.authorString ? item.authorString.split(',').slice(0, 3).map((s) => s.trim()) : [],
      venue: item.journalTitle ?? 'Europe PMC',
      url: item.doi ? `https://doi.org/${item.doi}` : `https://europepmc.org/search?query=${q}`,
      isOpenAccess: item.isOpenAccess === 'Y',
      abstractSnippet: '',
      concepts: [],
    };
  });

  const yearlyTrend = YEARS.map((year) => ({ year, count: yearMap.get(year) ?? 0 }));
  return {
    source: 'Europe PMC',
    status: 'failover',
    latencyMs: Math.round(performance.now() - started),
    totalCount: json.hitCount ?? papers.length,
    papers,
    yearlyTrend,
    topConcepts: [],
    recentGrowthPct: computeGrowthPct(yearlyTrend),
    avgCitations: papers.length > 0 ? Math.round(papers.reduce((s, p) => s + p.citedByCount, 0) / papers.length) : 0,
    warning: `OpenAlex & Crossref degraded (${priorError}); failed over to Europe PMC.`,
  };
}

export async function fetchResearchSignals(query: string): Promise<ResearchResult> {
  try {
    return await tryOpenAlex(query);
  } catch (err1) {
    const msg1 = err1 instanceof Error ? err1.message : 'Network error';
    try {
      return await tryCrossref(query, msg1);
    } catch (err2) {
      const msg2 = err2 instanceof Error ? err2.message : 'Network error';
      try {
        return await tryEuropePmc(query, `${msg1}; ${msg2}`);
      } catch (err3) {
        const msg3 = err3 instanceof Error ? err3.message : 'Network error';
        return {
          source: 'OpenAlex',
          status: 'error',
          latencyMs: 0,
          totalCount: 0,
          papers: [],
          yearlyTrend: buildEmptyYears(),
          topConcepts: [],
          recentGrowthPct: 0,
          avgCitations: 0,
          warning: `All scholarly endpoints failed (${msg3}).`,
        };
      }
    }
  }
}
