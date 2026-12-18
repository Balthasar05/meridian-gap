import {
  AppConcept,
  EvidenceCitation,
  FullAnalysisResult,
  GitHubResult,
  HNResult,
  OpportunityScores,
  ResearchResult,
  SavedPortfolioItem,
} from '../types/analysis';

function titleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function buildPainCitations(github: GitHubResult, hn: HNResult): EvidenceCitation[] {
  const cites: EvidenceCitation[] = [];
  for (const s of hn.painSignals.slice(0, 2)) {
    cites.push({
      title: s.title,
      url: s.hnUrl,
      meta: `HN · ${s.points} pts · ${s.numComments} comments`,
    });
  }
  for (const i of github.issues.slice(0, 2)) {
    cites.push({
      title: `${i.repoName}: ${i.title}`,
      url: i.url,
      meta: `GitHub Open Issue · ${i.comments} comments`,
    });
  }
  if (cites.length === 0 && hn.stories.length > 0) {
    const first = hn.stories[0];
    cites.push({
      title: first.title,
      url: first.hnUrl,
      meta: `HN Story · ${first.points} pts · ${first.numComments} comments`,
    });
  }
  return cites;
}

function buildResearchCitations(research: ResearchResult): EvidenceCitation[] {
  return research.papers.slice(0, 3).map((p) => ({
    title: p.title,
    url: p.url,
    meta: `${research.source} · ${p.year} · ${p.citedByCount} citations`,
  }));
}

export function synthesizeEvidenceConcepts(
  query: string,
  research: ResearchResult,
  github: GitHubResult,
  hn: HNResult,
  scores: OpportunityScores
): AppConcept[] {
  const cleanTitle = titleCase(query);
  const topLang = github.topLanguages[0]?.name ?? 'TypeScript';
  const topConcept = research.topConcepts[0]?.name ?? cleanTitle;
  const secondConcept = research.topConcepts[1]?.name ?? 'Automated Evaluation';
  const staleRepo = github.repos.find((r) => r.isStale) ?? github.repos[0];
  const topRepo = github.repos[0];
  const topPain = hn.painSignals[0] ?? hn.stories[0];
  const topPaper = research.papers[0];

  const painEvidence = buildPainCitations(github, hn);
  const researchBacking = buildResearchCitations(research);

  const concepts: AppConcept[] = [
    {
      id: 'concept-vertical-wedge',
      title: `${cleanTitle} Control Plane`,
      wedgeType: 'Vertical Workflow Wedge',
      oneLiner: `Opinionated production workflow layer for ${query} that resolves ${topPain ? `"${topPain.title.slice(0, 68)}"` : 'high-friction debugging bottlenecks'} without forcing a framework rewrite.`,
      icp: `${topLang} engineering leads & AI platform teams shipping production pipelines (10–150 engineers).`,
      competitorGap: topPain
        ? `HN discussions (${hn.totalHits.toLocaleString()} hits, ${Math.round(hn.painRatio * 100)}% explicit pain ratio) and ${github.issues.length} active high-comment GitHub issues show current tools break on reliability, latency, and day-2 debugging.`
        : `Existing repositories focus on initial prototypes while leaving production observability, deterministic retries, and CI integration unsolved.`,
      antiWrapperMoat:
        'Deep telemetry capture, deterministic state-replay schema, and CI/CD webhook enforcement embedded directly inside team pipelines (high switching cost once instrumented).',
      estimatedOdiFit: scores.odiScore,
      painEvidence,
      researchBacking: researchBacking.slice(0, 2),
      pricingTiers: [
        { name: 'Solo / Dev', price: '$0/mo', target: 'Individual builders', anchor: '10k events/mo · 1 project' },
        { name: 'Team Pro', price: '$79/mo', target: 'Shipping startups', anchor: '500k events/mo · CI alerts' },
        { name: 'Scale Usage', price: '$249+/mo', target: 'Production orgs', anchor: 'SOC2 logs · SSO · SLA' },
      ],
      mvpRoadmap: [
        `Week 1: Ship zero-config ${topLang} SDK drop-in capturing ${query} execution traces.`,
        'Week 2: Build deterministic failure classifier & diff inspector targeting top GitHub issue patterns.',
        'Week 3: Add GitHub Actions / PR regression gate with Markdown root-cause summaries.',
        'Week 4: Launch Show HN + technical breakdown benchmarking against stale OSS alternatives.',
      ],
      sourceMode: 'evidence-engine',
    },
    {
      id: 'concept-lab-to-market',
      title: `${titleCase(topConcept)} Commercializer`,
      wedgeType: 'Lab-to-Market Commercializer',
      oneLiner: `Translates peer-reviewed breakthroughs in ${topConcept} & ${secondConcept} into a fast REST API and audit dashboard for teams without PhD ML staff.`,
      icp: 'Applied AI product teams, compliance engineers, and B2B SaaS CTOs needing proven accuracy.',
      competitorGap: topPaper
        ? `${research.totalCount.toLocaleString()} indexed works (avg ${research.avgCitations} citations, ${research.recentGrowthPct >= 0 ? '+' : ''}${research.recentGrowthPct}% recent growth) prove strong academic solutions exist in "${topPaper.title.slice(0, 64)}...", yet no turnkey hosted API exists on GitHub.`
        : 'Academic methods remain trapped in unmaintained Jupyter notebooks with broken dependency trees.',
      antiWrapperMoat:
        'Proprietary evaluation benchmark dataset + reproducible scoring pipeline validated directly against published research baselines.',
      estimatedOdiFit: Math.min(20, Number((scores.odiScore * 0.96 + 0.4).toFixed(1))),
      painEvidence: painEvidence.slice(0, 2),
      researchBacking,
      pricingTiers: [
        { name: 'Sandbox', price: '$29/mo', target: 'Prototype teams', anchor: '5k evaluations / mo' },
        { name: 'Production API', price: '$149/mo', target: 'SaaS products', anchor: '100k evaluations + webhooks' },
        { name: 'Dedicated VPC', price: '$599/mo', target: 'Regulated enterprise', anchor: 'Private runner + audit export' },
      ],
      mvpRoadmap: [
        `Week 1: Re-implement baseline pipeline from top ${research.source} papers in a reproducible worker.`,
        'Week 2: Expose typed JSON API + latency-cached scoring endpoint with interactive playground.',
        'Week 3: Build side-by-side benchmark report generator comparing baseline vs. production configs.',
        'Week 4: Publish open evaluation dataset on GitHub as top-of-funnel developer credibility.',
      ],
      sourceMode: 'evidence-engine',
    },
    {
      id: 'concept-modern-replacement',
      title: `${cleanTitle} Cloud-Native OSS`,
      wedgeType: 'Modern Replacement / Open-Core',
      oneLiner: staleRepo
        ? `Drop-in cloud-native successor to aging OSS tools like ${staleRepo.fullName} (${staleRepo.daysSincePush}d since last push) with managed hosting and modern ${topLang} ergonomics.`
        : `Lightweight, modular open-core toolkit unifying fragmented ${query} scripts into a single hosted dashboard.`,
      icp: 'Developers burned by abandoned open-source scripts, brittle Docker setups, and fragmented YAML configs.',
      competitorGap: topRepo
        ? `${Math.round(github.staleRatio * 100)}% of top GitHub repos in this niche have gone >180 days without pushes (${github.totalOpenIssuesSample.toLocaleString()} open issues across top 10 repos), creating clear replacement demand.`
        : `Low active repository density (${github.totalRepos.toLocaleString()} total repos) leaves developers stitching brittle custom glue code.`,
      antiWrapperMoat:
        'Open-core MIT CLI for instant bottom-up adoption paired with managed team state, RBAC, and scheduled automation in the cloud.',
      estimatedOdiFit: Math.min(20, Number((scores.odiScore * 0.92 + (github.staleRatio > 0.2 ? 0.9 : 0.2)).toFixed(1))),
      painEvidence,
      researchBacking: researchBacking.slice(0, 1),
      pricingTiers: [
        { name: 'MIT CLI / OSS', price: 'Free', target: 'Self-hosted devs', anchor: 'Local execution & community' },
        { name: 'Cloud Runner', price: '$49/mo', target: 'Lean dev teams', anchor: 'Hosted schedules + Slack/GH sync' },
        { name: 'Org Control', price: '$199/mo', target: 'Multi-repo teams', anchor: 'RBAC, retention & audit trail' },
      ],
      mvpRoadmap: [
        'Week 1: Release single-binary / npx CLI solving the core local workflow in < 60 seconds.',
        `Week 2: Ship migration guide importing configs from ${staleRepo ? staleRepo.fullName : 'legacy scripts'}.`,
        'Week 3: Add optional cloud sync for team history, trend alerts, and shareable readouts.',
        'Week 4: Post transparent "Why we rebuilt X" engineering post targeting HN & GitHub Discussions.',
      ],
      sourceMode: 'evidence-engine',
    },
  ];

  return concepts;
}

export function exportBlueprintMarkdown(analysis: FullAnalysisResult, selectedConcept?: AppConcept): string {
  const { query, analyzedAt, research, github, hn, scores, concepts } = analysis;
  const targets = selectedConcept ? [selectedConcept] : concepts;

  const lines: string[] = [
    `# Meridian Venture Dossier: ${query}`,
    ``,
    `- **Generated:** ${analyzedAt}`,
    `- **ODI Opportunity Score:** ${scores.odiScore} / 20 (${scores.tierLabel})`,
    `- **Quadrant:** ${scores.quadrant}`,
    `- **Importance:** ${scores.importance}/10 (Demand ${scores.demandScore}/10 · Research ${scores.researchScore}/10) | **Supply Satisfaction:** ${scores.supplySatisfaction}/10`,
    ``,
    `## 1. Live Triangulation Telemetry`,
    `- **Research (${research.source}):** ${research.totalCount.toLocaleString()} indexed works · Recent growth ${research.recentGrowthPct}% · Avg citations ${research.avgCitations}`,
    `- **GitHub Supply:** ${github.totalRepos.toLocaleString()} repos · Top stars ${github.topStars.toLocaleString()} · Stale ratio (>180d) ${Math.round(github.staleRatio * 100)}%`,
    `- **Hacker News Demand:** ${hn.totalHits.toLocaleString()} discussions · Engagement ${hn.totalEngagement.toLocaleString()} · Explicit pain ratio ${Math.round(hn.painRatio * 100)}%`,
    ``,
    `## 2. Sub-Niche White Space Matrix`,
    `| Sub-Niche | Importance | Satisfaction | ODI Score |`,
    `|---|---:|---:|---:|`,
    ...scores.subNiches.map(
      (s) => `| ${s.name} | ${s.importance} | ${s.satisfaction} | **${s.odiScore}** |`
    ),
    ``,
    `## 3. Synthesized High-Value App Blueprints`,
  ];

  for (const c of targets) {
    lines.push(
      ``,
      `### ${c.title} (${c.wedgeType})`,
      `> ${c.oneLiner}`,
      ``,
      `- **Ideal Customer Profile (ICP):** ${c.icp}`,
      `- **Competitor & Supply Gap:** ${c.competitorGap}`,
      `- **Anti-Wrapper Moat:** ${c.antiWrapperMoat}`,
      `- **Estimated ODI Fit:** ${c.estimatedOdiFit} / 20 (Engine: \`${c.sourceMode}\`)`,
      ``,
      `**Pricing Strategy:**`,
      ...c.pricingTiers.map((p) => `- **${p.name}** (${p.price}) — ${p.target}: ${p.anchor}`),
      ``,
      `**4-Week MVP Roadmap:**`,
      ...c.mvpRoadmap.map((step) => `- ${step}`),
      ``,
      `**Cited Pain & Supply Evidence:**`,
      ...(c.painEvidence.length > 0
        ? c.painEvidence.map((e) => `- [${e.title}](${e.url}) (${e.meta})`)
        : ['- No external pain citations available in this scan.']),
      ``,
      `**Cited Research Literature:**`,
      ...(c.researchBacking.length > 0
        ? c.researchBacking.map((r) => `- [${r.title}](${r.url}) (${r.meta})`)
        : ['- No scholarly citations available in this scan.'])
    );
  }

  return lines.join('\n');
}

export function exportPortfolioMarkdown(items: SavedPortfolioItem[]): string {
  const sorted = [...items].sort((a, b) => b.odiScore - a.odiScore);
  const lines = [
    `# Meridian Opportunity Portfolio Report`,
    ``,
    `Exported ${new Date().toISOString()} · ${sorted.length} tracked niches`,
    ``,
    `| Rank | Niche Query | ODI Score | Importance | Satisfaction | Quadrant | Top Concept |`,
    `|---:|---|---:|---:|---:|---|---|`,
    ...sorted.map(
      (item, idx) =>
        `| ${idx + 1} | ${item.query} | **${item.odiScore}** | ${item.importance} | ${item.supplySatisfaction} | ${item.quadrant} | ${item.topConceptTitle} |`
    ),
    ``,
    `## Concept Summaries`,
    ...sorted.flatMap((item) => [
      ``,
      `### ${item.query} — ${item.topConceptTitle} (ODI ${item.odiScore}/20)`,
      `${item.topConceptOneLiner}`,
      `- Signals: ${item.paperCount.toLocaleString()} papers · ${item.repoCount.toLocaleString()} repos · ${item.hnHits.toLocaleString()} HN hits`,
    ]),
  ];
  return lines.join('\n');
}
