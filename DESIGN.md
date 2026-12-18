# Meridian Design System (`DESIGN.md`)

Grounded in **Google Material Design 3 (M3)** tonal surfaces and **Google Stitch** clean editorial discipline. This document defines the exact visual, structural, and anti-slop guardrails for Meridian.

---

## 1. Anti-Slop Guardrails (Strictly Enforced)

1. **No AI-Cliché Dark Mode Neon:** No glowing purple gradients, no floating mesh blobs, no cyber-grid backdrops. Default light mode is crisp editorial daylight (`#FAFBFD`), and dark mode uses calm M3 slate tones (`#0E1218`).
2. **Surface Containment via Tone, Not Heavy Shadows:** Use Material Design 3 tonal elevation (`surface` -> `surface-container-low` -> `surface-container` -> `surface-container-high`) paired with subtle `1px` `outline-variant` borders. Zero muddy drop-shadows.
3. **Zero Fabricated Social Proof:** Never invent user counts, fake logos, or synthetic testimonials. All proof shown on the landing page and workbench reflects real, inspectable methodology and live public API signals.
4. **Structured Bento Hierarchy:** Organize complex multi-source data into deliberate, balanced Bento grids with clear whitespace ("editorial breathing room") rather than monotonous uniform 3-card rows with generic icons in circles.
5. **Tabular Numerals Everywhere:** All ODI scores, citation counts, GitHub stars, latencies, and percentages must use `Roboto Mono` with `font-variant-numeric: tabular-nums`.

---

## 2. Three-Tier M3 Color Token Architecture

### Light Theme (Default)
| Role | Token | Hex | Usage |
|---|---|---|---|
| Primary | `--md-sys-color-primary` | `#1A56DB` | Primary CTAs, active tabs, research chart bars |
| On Primary | `--md-sys-color-on-primary` | `#FFFFFF` | Text/icons on primary pills |
| Primary Container | `--md-sys-color-primary-container` | `#E8F0FE` | Subtle active chips, formula badges |
| On Primary Container | `--md-sys-color-on-primary-container` | `#0E3282` | High-contrast label inside primary container |
| Tertiary (Opportunity) | `--md-sys-color-tertiary` | `#0D7A5F` | White Space quadrant, positive ODI momentum |
| Tertiary Container | `--md-sys-color-tertiary-container` | `#D7F5EA` | Blue Ocean / Underserved badges |
| On Tertiary Container | `--md-sys-color-on-tertiary-container` | `#064434` | Text inside tertiary badges |
| Warning / Friction | `--md-sys-color-warning` | `#B45309` | Stale repo maintenance gaps, rate-limit alerts |
| Warning Container | `--md-sys-color-warning-container` | `#FEF3C7` | Maintenance Gap pills |
| Surface | `--md-sys-color-surface` | `#FAFBFD` | Page canvas |
| Surface Container Low | `--md-sys-color-surface-container-low` | `#F3F6FA` | Bento cards, chart panels |
| Surface Container | `--md-sys-color-surface-container` | `#EBF0F7` | Nested summary tiles, hover elevation |
| Surface Container High | `--md-sys-color-surface-container-high` | `#E2E8F2` | Search bar wells, active table headers |
| On Surface | `--md-sys-color-on-surface` | `#111827` | Primary headings & body copy |
| On Surface Variant | `--md-sys-color-on-surface-variant` | `#4B5565` | Secondary metadata & captions |
| Outline Variant | `--md-sys-color-outline-variant` | `#DCE3EE` | Crisp 1px structural borders |

### Dark Theme (`[data-theme="dark"]`)
| Role | Token | Hex |
|---|---|---|
| Primary | `--md-sys-color-primary` | `#7BA8FF` |
| On Primary | `--md-sys-color-on-primary` | `#06215C` |
| Primary Container | `--md-sys-color-primary-container` | `#173473` |
| On Primary Container | `--md-sys-color-on-primary-container` | `#D8E4FF` |
| Tertiary | `--md-sys-color-tertiary` | `#34D399` |
| Tertiary Container | `--md-sys-color-tertiary-container` | `#0C3D2F` |
| On Tertiary Container | `--md-sys-color-on-tertiary-container` | `#A7F3D0` |
| Surface | `--md-sys-color-surface` | `#0E1218` |
| Surface Container Low | `--md-sys-color-surface-container-low` | `#151B24` |
| Surface Container | `--md-sys-color-surface-container` | `#1C2430` |
| Surface Container High | `--md-sys-color-surface-container-high` | `#242E3D` |
| On Surface | `--md-sys-color-on-surface` | `#F1F5F9` |
| On Surface Variant | `--md-sys-color-on-surface-variant` | `#9CA8BA` |
| Outline Variant | `--md-sys-color-outline-variant` | `#273244` |

---

## 3. Typography Scale

- **UI & Display Sans:** `Plus Jakarta Sans` — crisp geometric readability for product controls, headings, and body text.
- **Editorial Serif Accent:** `Newsreader` (italic `400–600`) — reserved strictly for the primary hero headline emphasis word and section callouts to anchor authority.
- **Data & Telemetry Mono:** `Roboto Mono` — reserved for ODI scores, formulas, latencies, star counts, and year-over-year percentages.

---

## 4. Shape & Spacing

- **Primary Action Buttons:** Full pill (`border-radius: 9999px`) following M3 Expressive pill conventions.
- **Bento Containers:** `rounded-2xl` (`16px`) or `rounded-3xl` (`24px`) depending on nesting depth.
- **Data Chips / Badges:** `rounded-full` with `1px` `outline-variant` border or tonal container fill.
- **Minimum Touch Target:** `40px` height on interactive buttons and `44px` on primary search/CTA actions.
