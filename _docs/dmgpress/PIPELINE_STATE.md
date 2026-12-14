# Packaging workbench — integrated creative iteration

**2026-12-14 · Local candidate for review.** The follow-up requested a more creative treatment of packaging. The [nine-tile exploration](../../_lab/dmgpress/motion/packaging.html) compared the selected production choreography with discrete and static alternatives. Package assembly is integrated in the existing workflow section. See the [storyboard](MOTION_ASSET_CONTRACT.md) and [verification](QA_REPORT.md).

---

# Stage 03 — ready for human release review

**2026-12-14 · Verified local candidate.** Stage 02 motion decisions are integrated. Stage 03 added responsive assets and refined scene cleanup and cache versioning. The local HTTP and motion verification suites passed. See the [production QA](QA_REPORT.md) and [asset manifest](ASSET_MANIFEST.md). The route, stack and approved visual direction are retained. The next decision is release authorization.

---

# DMG Press presentation — 2026-12-14

**P5 · Local candidate for review.** Scope: `/dmgpress/` only. The previous Atelier redesign was merged in PR #2. The records below are historical.

Reference: [07 – WEBDESIGN TEAM](https://app.notion.com/p/435c3971a511807aba07cd0d1cbd2717).

| Phase | Result |
| --- | --- |
| P0 Baseline | Existing static site, app screenshots, approved Atelier direction and M1–M5, prototypes and contracts reviewed. |
| P1 Structure | Product first. Explain the two inputs and show the actual app together, followed by workflow, feature details and requirements. |
| P2 Motion and assets | Reused the approved effect families. Shortened the press sequence and reduced the capture tilt. Chose three PNGs as practical Composition examples and WebP previews for the web. |
| P3 Production | Integrated responsive capture, shorter motion, native controls and download links. Preserved site language and existing URLs. |
| P4 Verification | Real Chromium render and functional checks. See QA report. |
| P5 Review | Candidate stays local. Review the new hero order, shorter press sequence and background pack before deciding on publication. |

The hero layout, revised timings and new backgrounds are implementation decisions for review. The previous human approvals apply to Atelier and the existing motion families. The follow-up delegated motion exploration and implementation. See the [refined storyboard](MOTION_ASSET_CONTRACT.md) and [interactive comparison](../../_lab/dmgpress/motion/refinement.html).

---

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
