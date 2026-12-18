# Meridian — Evidence-First Market Gap & Research Synthesis

**Live App:** [https://balthasar05.github.io/meridian-gap/](https://balthasar05.github.io/meridian-gap/)

Meridian is a zero-backend, browser-native web application that triangulates live academic research, open-source supply decay, and real builder pain signals to quantify market white space and synthesize citation-backed software concepts.

## Live Triangulation Pillars

1. **Scholarly Frontier (`OpenAlex` → `Crossref` → `Europe PMC` failover):** Tracks publication volume, 2019–2026 growth velocity, citation density, and emerging research concepts.
2. **Open-Source Supply & Maintenance Friction (`GitHub REST Search`):** Evaluates active repositories, star concentration, unresolved open issues, and flags stale high-star projects (`>180 days` without pushes).
3. **Market Demand & Buyer Pain (`Hacker News Algolia`):** Captures discussion velocity, engagement, `Show HN` competitor launches, and explicit pain threads (`Ask HN` / friction keywords).

## Ulwick ODI Scoring Formula

Grounded in Outcome-Driven Innovation (Anthony Ulwick & Dan Olsen):

```
ODI Score = Importance + max(Importance − Supply Satisfaction, 0)   [Scale: 0 – 20]
```

- **> 15.0:** Extreme underserved gap
- **12.0 – 15.0:** High-opportunity product wedge
- **10.0 – 12.0:** Moderate / requires specialized wedge
- **< 10.0:** Overserved or saturated wrapper zone

## Design System & BYOK

- **UI Architecture:** Material Design 3 (M3) tonal surface hierarchy & anti-slop Bento layout — documented in [`DESIGN.md`](./DESIGN.md).
- **Optional BYOK:** Add your own Google Gemini API key (`gemini-4-hydrogen` via `@google/genai` Interactions API) or GitHub PAT in the in-app **API Keys** modal. Keys remain strictly in `localStorage`.

## Local Development

```bash
npm install
npm test
npm run dev
```
