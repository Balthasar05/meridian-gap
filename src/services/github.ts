import { GitHubIssue, GitHubRepo, GitHubResult } from '../types/analysis';

const STALE_DAYS_THRESHOLD = 180;

async function fetchWithTimeout(url: string, headers: Record<string, string>, timeoutMs = 9500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { headers, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

interface RawRepo {
  id: number;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  license: { spdx_id?: string } | null;
  topics?: string[];
  updated_at: string;
  pushed_at: string;
  html_url: string;
}

interface RawIssue {
  id: number;
  title: string;
  comments: number;
  created_at: string;
  html_url: string;
  repository_url?: string;
  labels?: { name?: string }[];
}

export async function fetchGitHubSignals(query: string, token?: string): Promise<GitHubResult> {
  const started = performance.now();
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token && token.trim().length > 0) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }

  const q = encodeURIComponent(query);
  const reposUrl = `https://api.github.com/search/repositories?q=${q}&sort=stars&order=desc&per_page=10`;
  const issuesUrl = `https://api.github.com/search/issues?q=${q}+is:issue+is:open&sort=comments&order=desc&per_page=8`;

  try {
    const [reposRes, issuesRes] = await Promise.all([
      fetchWithTimeout(reposUrl, headers),
      fetchWithTimeout(issuesUrl, headers),
    ]);

    if (reposRes.status === 403 || reposRes.status === 429) {
      return {
        status: 'rate_limited',
        latencyMs: Math.round(performance.now() - started),
        totalRepos: 0,
        repos: [],
        issues: [],
        staleRatio: 0,
        staleRepoCount: 0,
        avgStars: 0,
        topStars: 0,
        totalOpenIssuesSample: 0,
        topLanguages: [],
        warning:
          'GitHub unauthenticated search rate limit (10 req/min) reached. Add an optional GitHub PAT in API Keys or retry in 60s.',
      };
    }

    if (!reposRes.ok) {
      throw new Error(`GitHub HTTP ${reposRes.status}`);
    }

    const reposJson = (await reposRes.json()) as { total_count?: number; items?: RawRepo[] };
    const issuesJson = issuesRes.ok
      ? ((await issuesRes.json()) as { items?: RawIssue[] })
      : { items: [] };

    const now = Date.now();
    const langCounter = new Map<string, number>();

    const repos: GitHubRepo[] = (reposJson.items ?? []).map((r) => {
      const pushedMs = new Date(r.pushed_at || r.updated_at).getTime();
      const daysSincePush = Math.max(0, Math.round((now - pushedMs) / (1000 * 60 * 60 * 24)));
      const lang = r.language ?? 'Multi / Unspecified';
      langCounter.set(lang, (langCounter.get(lang) ?? 0) + 1);

      return {
        id: r.id,
        fullName: r.full_name,
        description: r.description ?? 'No repository description provided.',
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        openIssuesCount: r.open_issues_count ?? 0,
        language: lang,
        license: r.license?.spdx_id ?? 'None',
        topics: (r.topics ?? []).slice(0, 5),
        updatedAt: r.updated_at,
        pushedAt: r.pushed_at,
        daysSincePush,
        isStale: daysSincePush > STALE_DAYS_THRESHOLD,
        url: r.html_url,
      };
    });

    const issues: GitHubIssue[] = (issuesJson.items ?? []).map((i) => {
      const repoMatch = i.repository_url?.split('/repos/')[1] ?? 'github/repo';
      return {
        id: i.id,
        title: i.title,
        repoName: repoMatch,
        comments: i.comments ?? 0,
        createdAt: i.created_at,
        url: i.html_url,
        labels: (i.labels ?? []).map((l) => l.name).filter((n): n is string => Boolean(n)).slice(0, 3),
      };
    });

    const staleRepoCount = repos.filter((r) => r.isStale).length;
    const staleRatio = repos.length > 0 ? Number((staleRepoCount / repos.length).toFixed(2)) : 0;
    const avgStars = repos.length > 0 ? Math.round(repos.reduce((s, r) => s + r.stars, 0) / repos.length) : 0;
    const topStars = repos.length > 0 ? Math.max(...repos.map((r) => r.stars)) : 0;
    const totalOpenIssuesSample = repos.reduce((s, r) => s + r.openIssuesCount, 0);
    const topLanguages = Array.from(langCounter.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    return {
      status: repos.length > 0 ? 'ok' : 'empty',
      latencyMs: Math.round(performance.now() - started),
      totalRepos: reposJson.total_count ?? repos.length,
      repos,
      issues,
      staleRatio,
      staleRepoCount,
      avgStars,
      topStars,
      totalOpenIssuesSample,
      topLanguages,
      warning:
        issuesRes.status === 403
          ? 'Repositories loaded; GitHub issues endpoint hit temporary rate limit.'
          : undefined,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      status: 'error',
      latencyMs: Math.round(performance.now() - started),
      totalRepos: 0,
      repos: [],
      issues: [],
      staleRatio: 0,
      staleRepoCount: 0,
      avgStars: 0,
      topStars: 0,
      totalOpenIssuesSample: 0,
      topLanguages: [],
      warning: `GitHub search unavailable (${msg}).`,
    };
  }
}
