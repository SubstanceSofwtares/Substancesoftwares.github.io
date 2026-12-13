# DMG Press web — pipeline state

Scope (assumed, to confirm): `/dmgpress/` product page and its card in the home `#apps` shelf. Rest of site untouched.
Route: IMPROVE. Stack: static HTML/CSS/JS on GitHub Pages (Jekyll default build; `_docs/` and `_lab/` are not published).

## Current phase
P5 — Candidate built on branch `claude/dmgpress-redesign`, waiting for **Gate 3** (push/PR).
Gate 2: M1–M5 all approved by Auguste 2026-12-13.

Previous: P2 — motion board built, waiting for **Gate 2**. (P1 done: Gate 1 = A, approved by Auguste 2026-12-13.)

Previous: P1 — armature (`_lab/dmgpress/0-armature.html`) and 3 directions built, waiting for **Gate 1**.

| Dir | File | Idea | Strength | Risk |
|---|---|---|---|---|
| A Atelier | a-atelier.html | The app's own language: grained paper, bold serif, geometric corners, yellow; app stack → disk as hero illustration | Strongest continuity app↔site, reuses real artwork | Close to v1; must earn its "drastic" upgrade through motion (the press) |
| B Imprimerie | b-imprimerie.html | Letterpress spec sheet: giant grotesk caps, ink black + yellow block, rules, mono specs, numbered plates | Most distinctive, reads as a tool for pros | Breaks from app identity and studio site; heavy type at 320 px |
| C Scène | c-scene.html | Dark stage, warm spotlight, tilted real window, glowing 4-step track | Matches studio night palette, premium product feel | Cream UI on dark can feel generic "SaaS"; contrast of screenshots |

Recommendation: **A**, with C's spotlight technique reused for the screenshot staging.

## Decisions
| Date | Decision | By | Status |
|---|---|---|---|
| 2026-12-13 | v1 page + home card merged (PR #1) | Auguste | Approved, live |
| 2026-12-13 | Redesign scope = DMG Press page + card | Claude | Provisional |
| 2026-12-13 | No framework, no new dependency; motion in vanilla CSS/JS | Claude | Provisional |
| 2026-12-13 | Direction A · Atelier | Auguste | Approved (Gate 1) |
| 2026-12-13 | Docs/prototypes in `_docs/`, `_lab/` (not served) | Claude | Provisional |

## Open questions
1. Download link / price? Default: neutral CTA, no invented offer.
2. Scope: DMG Press only (default) or whole site?
3. Direction A, B or C (Gate 1).

## Next action
Auguste picks a direction → P2 motion boards.
