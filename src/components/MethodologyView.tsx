import { Language } from '../types/analysis';

export function MethodologyView({ lang }: { lang: Language }) {
  const isId = lang === 'id';

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 pb-24 space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {isId ? 'Metode' : 'Methodology'}
        </h1>
        <p className="text-sm text-[var(--ink-muted)] mt-2 leading-relaxed">
          {isId
            ? 'Skor peluang dihitung langsung dari data publik tanpa server perantara.'
            : 'Opportunity scores are computed live from public APIs with no backend.'}
        </p>
      </div>

      <section className="pt-6 border-t border-[var(--border)] space-y-3">
        <h2 className="text-base font-semibold">Outcome-Driven Innovation (ODI)</h2>
        <div className="p-3.5 rounded-lg bg-[var(--surface)] num text-sm">
          ODI = Importance + max(Importance − Satisfaction, 0)
        </div>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
          {isId
            ? 'Skor 0–20. Pasar yang sudah jenuh (Satisfaction > Importance) dibatasi di angka 0 agar tidak mengurangi urgensi secara negatif.'
            : 'Scale 0–20. Overserved markets where satisfaction exceeds importance clamp at zero.'}
        </p>
      </section>

      <section className="pt-6 border-t border-[var(--border)] space-y-4">
        <h2 className="text-base font-semibold">{isId ? 'Sumber data' : 'Data sources'}</h2>
        <div className="divide-y divide-[var(--border)] text-sm">
          <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
            <span className="font-medium">OpenAlex</span>
            <span className="text-[var(--ink-muted)]">
              {isId ? 'Literatur riset (failover ke Crossref & Europe PMC)' : 'Research papers (Crossref & Europe PMC failover)'}
            </span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
            <span className="font-medium">GitHub Search</span>
            <span className="text-[var(--ink-muted)]">
              {isId ? 'Repositori, open issues, dan repo >180 hari tidak aktif' : 'Repos, open issues, and stale (>180d) projects'}
            </span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
            <span className="font-medium">HN Algolia</span>
            <span className="text-[var(--ink-muted)]">
              {isId ? 'Diskusi, Show HN, dan keluhan Ask HN' : 'Stories, Show HN, and Ask HN pain threads'}
            </span>
          </div>
        </div>
      </section>

      <section className="pt-6 border-t border-[var(--border)] space-y-2">
        <h2 className="text-base font-semibold">Gemini 4 Hydrogen (BYOK)</h2>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
          {isId
            ? 'Opsional. Bila kunci API dimasukkan, blueprint disusun ulang memakai gemini-4-hydrogen berbasis sitasi yang sudah diambil.'
            : 'Optional. When provided, blueprints are refined using gemini-4-hydrogen grounded on the fetched citations.'}
        </p>
      </section>
    </main>
  );
}
