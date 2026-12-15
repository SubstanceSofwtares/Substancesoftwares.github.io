## Chapter playback and end frames

Verified in Chromium/Playwright on desktop and at 390px with touch emulation. Signing reached the end of the light sweep in approximately 1.4 seconds from the Signing label in both automatic and card-triggered playback. Its settled frame showed the certificate and no light sweep. Checked all chapter end states, rapid reselection, Enter, and the same final Signing frame under reduced motion.

---

## Film framing and chapter verification

Chromium/Playwright verified the film framing at 1720 × 895 and on an emulated 390px mobile viewport. The desktop shot kept the title, stage and caption visible. Tested Enter, mouse click, touch, rapid reselection, no automatic continuation after selecting a chapter, and immediate chapter selection under reduced motion. The existing hold and release, Escape, reduced-motion fallback and direct build link also passed.

---

## Film detail and scroll-hold verification

Chromium/Playwright verified the hold and release at the notch, Escape, touch-emulated hold at 390px, the static reduced-motion path, and the direct Automatic build link. Verified that the film visibly showed the two build options, the test volume and composition details, and the Developer ID Application and Hardened Runtime labels. Verified that the section includes no playback buttons or slider.

---

## Automatic packaging film

Chromium/Playwright verified automatic playback through notarization at 1440, 768 and 320 px, offscreen pause and resume on desktop, no replay on re-entry, and static rendering with reduced motion at 1440 and 320 px. No button or input remains in the packaging section. The normal document flow and four written steps remain available.

---

## Packaging player polish

The integrated player was checked in Chromium on desktop and at 320px and 768px. The test verifies the replay icon state at the end, the visible percentage, keyboard focus, slider Home/End, play/pause, touch-emulated operation and the next-stage control under reduced motion. The existing JS-off fallback still renders without controls.

---

## PR review changes — build paths and scroll prompt

Chromium verified the hero Automatic build action, the link from the automatic panel to the separate Manual export panel, and the packaging anchor. The scroll prompt appeared at the opening stage, cleared during assembly, reappeared on reverse scroll and stayed hidden at 320px and 768px and with reduced motion. The example uses test.app and test.dmg. The rest of the packaging acceptance suite passed again.

---

## Packaging workbench — motion update

Verified the production markup and modules in Chromium using Playwright with local files served by request interception. At 1440 × 940, native scrolling stepped through Composition, Signing and Notarization, the light sweep appeared on the disk, and reverse scrolling restored the app stage. Tested slider Home/End, play/pause, live reduced-motion switching, all nine lab tiles and selection output, emulated touch at 320px and 768px, no horizontal overflow, and the static fallback with JavaScript disabled. The interaction test reported no unexpected runtime errors. Safari, Firefox and physical devices were not tested.

Reviewed browser captures of the exploded window, assembled window and sealed disk. The workbench uses the existing image assets. Previous Stage 03 metric samples predate this creative motion iteration.

---

## Stage 03 — production verification, 2026-12-14

Chromium/Playwright on a temporary loopback HTTP server. The URL used the repository subpath to match GitHub Pages routing. Timings are local lab samples from one fresh Chromium context per viewport, without CPU or network throttling. Bytes are response bodies observed within the initial loading window, before download interactions.

| Viewport and pixel ratio | Selected hero | Initial bytes | LCP | CLS |
| --- | --- | ---: | ---: | ---: |
| 320 CSS px, 1× | home-480.webp | 171,354 | 356 ms | 0 |
| 768 CSS px, 1× | home-900.webp | 186,648 | 308 ms | 0 |
| 1440 CSS px, 1× | home-900.webp | 262,986 | 408 ms | 0 |
| 720 CSS px, 2× | home.webp | 251,350 | 252 ms | 0 |

- All PNG and WebP files decoded successfully. The three installer PNGs downloaded successfully in all four viewport scenarios. They were absent from the initial requests.
- The hero link opened the full-resolution image. The direct Notarization fragment selected its tab. The Composition link worked by emulated touch and pointer, and the browser returned to the unfragmented page on Back. No horizontal overflow or unexpected HTTP or JS errors in the main sweep.
- Blocking the hero image and press scene module together preserved access to the page content and Composition tab. The press defaulted to its static view.
- The separate motion suite passed again after production changes, covering reverse scrolling, short viewports, keyboard, reduced motion and disabled JavaScript.
- The page sets no cookies and the tested page made no external requests. One H1, a description and canonical metadata were present.
- The 720 CSS px / 2× spot check exercises reflow at high pixel density. Browser zoom controls, Safari/Firefox, physical touch devices, screen readers, native macOS PNG import, INP and field Web Vitals were not measured in this run.

Ready for human release review. For a local full-site preview, run `python3 -m http.server 3000 --bind 127.0.0.1` from the repository root and visit `/dmgpress/`. No build command or new dependency is required. Review the existing design and motion contracts and publish only after authorization.

---

## Stage 02 motion update — 2026-12-14

Chromium/Playwright rendered the candidate and the lab comparison from local files. Verified press activation at 1440 × 900, forward and reverse scrubbing, signing highlight, final seal, and clearing the seal when scrolling back. Confirmed the static layout at 320px and 768px wide and at 1440 × 480, with no horizontal overflow. Verified live reduced-motion switching, all three lab scrubbers, keyboard background crossfades, and working background selection with JavaScript disabled. No unexpected browser errors in the motion run. Safari and physical touch devices remain unverified.

---

# QA — local candidate, 2026-12-14

Chromium via Playwright against the local static page.

| Check | Result |
| --- | --- |
| 320, 768 and 1440 CSS px | No horizontal overflow. Hero capture decodes. |
| 720 CSS px at 2× | Reflow spot check, direct Composition fragment and static workflow. |
| Hero → Composition | Correct tab visible and scrolled into view from each tested width. |
| Keyboard | Feature Home/End selection, focusable native radios and arrow selection. |
| Backgrounds | Graphite and Amber previews change; all three PNG downloads complete with the expected name. |
| Scroll and viewport resize | Seal appears at the end and clears on reverse scroll. Press pin releases on height-only resize to 480px. |
| Reduced motion and JS disabled | Motion class clears after preference change; no pin and all feature descriptions visible with JS disabled. |
| Hero image failure | Main heading and controls remain available and the capture retains its alt text. |
| Runtime | No unexpected HTTP or JS errors across the width sweep. |

Reviewed the desktop, mobile and Composition captures. Browser zoom controls, Safari/Firefox, physical touch devices, VoiceOver, field Web Vitals and actual PNG import into the native macOS app were outside this run.

Reproduce the local page from the repository root with `python3 -m http.server 3000 --bind 127.0.0.1`, then open `/dmgpress/` in that local environment. Release scope is the `dmgpress/` directory and its existing internal documentation. For rollback after a future merge, revert the release commit.

---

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
