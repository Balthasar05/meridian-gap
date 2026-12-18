export function MethodologyView() {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 pb-20 space-y-6">
      <div>
        <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--md-sys-color-primary)] mb-1">
          TRANSPARENT SCORING &amp; RESEARCH BASIS
        </p>
        <h1 className="text-3xl font-bold tracking-tight">Methodology &amp; Data Architecture</h1>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] mt-2 leading-relaxed">
          Meridian adapts contemporary Technological Opportunity Discovery (TOD) literature and Outcome-Driven
          Innovation (ODI) white-space scoring into a transparent client-side engine.
        </p>
      </div>

      <section className="rounded-3xl p-6 sm:p-8 m3-card-lowest space-y-4">
        <h2 className="text-xl font-bold">1. The Ulwick ODI Opportunity Formula</h2>
        <div className="rounded-2xl p-4 m3-card-low font-mono-tabular text-sm">
          ODI Score = Importance + max(Importance − Supply Satisfaction, 0)
        </div>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
          Originally formulated by Anthony Ulwick and popularized by Dan Olsen in{' '}
          <em>The Lean Product Playbook</em>, the <code className="font-mono-tabular">max(..., 0)</code> clamp ensures
          that overserved markets (where existing tools exceed importance) never yield negative penalties, while
          high-importance markets with low supply satisfaction scale cleanly up to 20.
        </p>
      </section>

      <section className="rounded-3xl p-6 sm:p-8 m3-card-low space-y-4">
        <h2 className="text-xl font-bold">2. Three Live Triangulation Pillars &amp; Failover</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="rounded-2xl p-4 m3-card-lowest">
            <div className="font-bold text-[var(--md-sys-color-primary)] mb-1">Scholarly Frontier</div>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
              Primary: <strong>OpenAlex</strong> (<code className="font-mono-tabular">/works</code> +{' '}
              <code className="font-mono-tabular">group_by=publication_year</code>). Automatic browser failover to{' '}
              <strong>Crossref</strong> and <strong>Europe PMC</strong> if rate-limited.
            </p>
          </div>
          <div className="rounded-2xl p-4 m3-card-lowest">
            <div className="font-bold text-[var(--md-sys-color-warning)] mb-1">Open-Source Supply</div>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
              <strong>GitHub REST Search</strong> evaluates repository density, star maturity, unresolved open issues,
              and detects maintenance decay (&gt;180 days since last push).
            </p>
          </div>
          <div className="rounded-2xl p-4 m3-card-lowest">
            <div className="font-bold text-[var(--md-sys-color-tertiary)] mb-1">Market Demand &amp; Pain</div>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
              <strong>Hacker News Algolia</strong> measures story hits, points/comments velocity, Ask HN pain signals,
              and Show HN competitor launches.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl p-6 sm:p-8 m3-card-lowest space-y-3">
        <h2 className="text-xl font-bold">3. Optional BYOK Gemini 4 Hydrogen Synthesis</h2>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
          Without any API key, Meridian&apos;s deterministic Evidence Engine extracts real pain threads, open issues, and
          research citations into 3 structured venture wedges. If you connect your own Google Gemini API key in{' '}
          <strong>API Keys</strong>, Meridian calls <code className="font-mono-tabular">gemini-4-hydrogen</code> via
          the Interactions API (<code className="font-mono-tabular">store: false</code>) with strict JSON schema
          enforcement grounded solely in the fetched telemetry. Your key stays exclusively in browser{' '}
          <code className="font-mono-tabular">localStorage</code>.
        </p>
      </section>
    </main>
  );
}
