# QA report — DMG Press

## Redesign (Direction A + M1–M5), branch claude/dmgpress-redesign — status: Candidate
Tool: Playwright + bundled Chromium, local static server. Lab data only, not field data.

| Check | Result |
|---|---|
| 320 / 768 / 1440 px, no horizontal overflow | Pass (after fixes: step grid minmax, seal overflow clipped) |
| 200% zoom (640 CSS px @2x) | Pass, no overflow |
| Scroll down/up through M1 (0 → 1 → 0.2) | Pass, fully reversible, steps and seal in sync |
| M1 on short viewports (320×640) | Pin disabled automatically when the scene doesn't fit; static layout |
| Keyboard: feature tabs (arrows/Home/End), pill follows selection, focus ring 3 px | Pass |
| prefers-reduced-motion | Pass: no pin, no tilt, no parallax, chapters visible |
| JavaScript disabled | Pass: all content visible, final press state |
| Image load failure (home.webp aborted) | Alt text shown in frame, layout stable |
| Console errors / failed requests | None |
| Lab LCP (1440, 4× CPU, 150 ms latency, local) | 468 ms |
| Lab CLS | 0 |
| Frame time during M1 scrub (4× CPU) | p50 16.7 ms, p95 17.8 ms, max 19.8 ms |
| Transfer after full scroll | ~444 KB |
| Contrast | Body #40464a / muted #50565a / kicker #7a5a1c on #fffaf3–#faf0e5 ≥ 4.5:1; inactive steps at .72 opacity ≈ 4.6:1 |

Not tested: Safari/WebKit, Firefox, real iOS/Android devices, real network, screen readers (VoiceOver), Core Web Vitals field data.
SEO: title, description, canonical, og tags, single H1, headings in order.
Privacy/legal: page sets no cookies and loads no third-party resources. The studio site has no legal notice (mentions légales) or privacy page for DMG Press; required in France for a professional site (LCEN) — flag for Auguste, not certified.
