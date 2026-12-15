## Chapter playback at film speed

A chapter selection uses a brief fade through the scene background, then plays the selected chapter on the same timeline as the automatic film. Playback always advances in the authored direction and holds that chapter’s end frame. Signing completes the light sweep and holds the certificate details. Reduced motion shows the same end frame immediately. A newer selection replaces an in-progress selection.

---

## Packaging film — chapter navigation and framing

The automatic cut runs for 6.2 seconds. When downward scrolling pauses for the film, the target center is 54% of the viewport height and is clamped so the stage stays fully visible. The four existing cards act as chapter buttons. Selecting one releases the scroll hold, eases from the current frame to the chosen keyframe and stops there. On a narrow viewport the film scrolls back into view if needed. Reduced motion selects the keyframe immediately. With JavaScript disabled, the cards remain readable and the stage remains static.

---

## Packaging film — product details and brief scroll hold

The illustration now distinguishes automatic Xcode build from manual .app import. It names the volume, visibly widens the installer window, places both icons and transitions from paper to Amber. Signing shows detection of the Developer ID Application certificate and the Hardened Runtime check. The example uses test.app throughout.

A downward wheel, keyboard or touch gesture can hold the page once when at least 85% of the stage is visible and the stage fits vertically. The film remains time-driven. The hold lasts only for the remaining playback time, with a timed failsafe. Upward scrolling, Escape, Tab, a fragment change, leaving visibility and reduced motion release the hold. Navigation links can skip directly to other sections. The section requires no playback controls.

---

## Automatic packaging film

The production scene plays once for 4.8 seconds when at least 55% of its stage is visible. It runs in normal document flow, pauses outside the viewport or in a hidden tab, resumes from the same frame and holds the completed disk. There are no playback controls or progress widgets in the production scene. Reduced motion and disabled JavaScript show the static installer and disk. The previous scroll and player designs below are historical. The exploration board remains a lab artifact.

---

## Review changes — scroll onboarding

The packaging title is followed by “Keep scrolling to assemble the installer” and a two-pulse arrow while the native desktop scroll timeline is available and below 12%. The cue is hidden without layout movement, clears on manual interaction, and returns when the visitor scrolls back to the opening while scroll still drives the scene. The cue is absent in short, compact, reduced-motion and JS-off layouts. The installer uses a generic CSS app icon and the labels `test.app` and `test.dmg`.

---

# Packaging workbench — motion candidate

**2026-12-14 · Integrated locally for review.** [Notion motion brief](https://app.notion.com/p/07-WEBDESIGN-TEAM-435c3971a511807aba07cd0d1cbd2717?source=copy_link#435c3971a511810eb2ffc902465f46ea) · [Executable nine-tile board](../../_lab/dmgpress/motion/packaging.html).

The exploration isolates six mechanisms and compares continuous assembly, four discrete keyframes and a static layout using the same artwork. Continuous assembly was selected because it shows which parts form the installer before the signed disk takes over. The discrete states are used when reduced motion is requested. The static layout places the sample installer and disk together if script enhancement is unavailable. The page labels the workbench as an illustrated example.

| Progress | Storyboard | Technique |
| --- | --- | --- |
| 0–18% | An app icon enters the workbench. | Offset and scale easing against a fixed camera. |
| 18–66% | The dieline is drawn, then the installer background, frame and contents converge into an example window. | SVG path trim, CSS perspective and isolated layers in Z, staged translation and opacity. |
| 66–87% | The window recedes as the disk comes forward; the disk face catches a signing highlight. | Camera-scale handoff and alpha-masked light sweep. |
| 87–100% | The seal lands, the disk gives slightly, and the .dmg file is visible. | Polygon mask, rotation and a short overshoot with settle. |

Desktop native scroll drives a reversible timeline when the whole scene fits its sticky viewport. A scrubber and 4.8 s play/pause sequence are available by pointer, keyboard and touch. Explicit interaction takes control from scroll for the rest of the session. Playback pauses when the stage or tab goes out of view. Narrow and short viewports keep normal document flow and the same controls. Reduced motion uses four discrete keyframes and a Next stage button. No global pointer capture, audio, autoplay loop, canvas, WebGL or video dependency.

Class A: SVG dieline and CSS frame, folder, seal and lighting. Class B: existing icon, Amber WebP and disk illustration, with the disk alpha reused by the light sweep. No new external artwork or fabricated screenshot. The review video is a capture of the live browser scene and is not part of the site payload.

---

# Stage 02 — Motion refinement

**2026-12-14 · Local candidate.** The user requested exploration and delegated implementation choices. [Live comparison](../../_lab/dmgpress/motion/refinement.html) uses the real page artwork and a manual scrubber per variant.

| Option | Finding | Decision |
| --- | --- | --- |
| Continuous compression | The source pile flows into the disk, with most of the detail concentrated at the final seal. | Comparison baseline. |
| Choreographed press | Intake, compression, signing and notarization each get a visible cue. The copy and visual share the same progress. | Integrated. |
| Discrete snapshots | Easy to compare states, but movement between stages disappears. | Kept in the lab. |
| Composition background crossfade | The background responds to the selected radio while installer icon positions remain fixed. | Integrated. |

Scroll and product showcase are the primary motion families. Composition uses a micro-interaction to show the custom-background feature. The existing pointer staging and section entrances already provide continuity. Procedural particles or another ambient loop add little to the product demonstration.

| Stage | Scrub interval | Visual |
| --- | ---: | --- |
| Application | 0–31% | The source artwork moves toward the disk. |
| Composition | 31–70% | The stack compresses and merges into the disk. |
| Signing | 70–85% | A light sweep is masked to the disk silhouette. |
| Notarization | 85–100% | The seal lands, with a small disk response and settle. |

The press uses native scroll with no interception and reverses with scroll direction. A fine progress line and one active card mark the current stage while all copy stays readable. It pins only above 900px when it fits the viewport. Touch and compact layouts keep the static overview. Composition responds to touch, pointer and keyboard through native radios. Its opacity transition lasts 320 ms and uses the existing easing. In reduced motion the press is static and backgrounds switch immediately. The installer remains operable with JavaScript disabled. CSS handles the background switch independently of the timeline.

Asset production: class A CSS mask, line, opacity and transforms, with existing class B stack, disk and three background previews. No additional image files or libraries.

---

# Motion & Asset Contract — 2026-12-14 candidate

| Effect | Candidate |
| --- | --- |
| M1 Press scroll | Same reversible stack-to-disk and seal choreography. Section reduced from 300vh to 175vh. Runs above 900px only when the full scene fits. Card text remains readable in the static state. |
| M2 Screenshot staging | Genuine capture promoted to the hero. Up to 7° tilt and 2% scale difference while in view. Pointer highlight is decorative. The capture links to its full-size original. |
| M3 Depth | Existing pointer effect limited to the hero corner artwork. No touch effect. |
| M4 Controls | CTA and pill retained. Composition radios show visible keyboard focus and switch CSS backgrounds. Download links work independently of the radios and JavaScript. |
| M5 Section entrances | Existing effects retained, with a fully visible static fallback. |

Reduced motion disables press pinning, tilt, parallax and nonessential transitions. No new motion libraries or specialized media.

---

# Motion & Asset Contract — DMG Press (CANDIDATE, pre-Gate 2)

Direction A · Atelier approved at Gate 1 (Auguste, 2026-12-13).
Board: `_lab/dmgpress/motion/index.html` (also published privately as a Claude artifact).

| ID | Effect | Board | Trigger | Timing / easing | Mobile, touch, keyboard | Reduced motion / no JS |
|---|---|---|---|---|---|---|
| M1 | The press: stack slides into disk, steps light up, seal stamps | Scroll | CSS sticky pin, 320vh, progress from scroll | smoothstep per segment; seal in last 10% | identical on touch; keyboard scroll drives it | no pin, final state, all steps |
| M2 | Window staging: real screenshot flattens + warm glow; pointer highlight | Showcase | in-viewport progress, rAF only while visible | rotateX 16°→0, scale .94→1 | highlight fine pointer only | flat window, static glow |
| M3 | Hero depth parallax | Pointer | pointermove, fine pointer | ±14 px, 500 ms ease-out | none | static |
| M4 | CTA nudge/press, step card lift, tab pill | Micro | hover/focus/active | 200–350 ms, cubic-bezier(.22,1,.36,1) | focus-visible equals hover; 44 px targets | instant |
| M5 | Section entrance: corners slide in, heading rises | Transition | IntersectionObserver 25%, once | 900/600 ms, 120 ms stagger | same | in place |
| — | Generative art | skipped | — | — | — | Paper grain + corners already carry the art; would dilute brand |

## Asset inventory (only for candidate effects)
| Asset | Class | Production | Status |
|---|---|---|---|
| stack.webp (716×582 α, 87 KB) | B | CreateAppStack export | Done |
| disk-plain.webp (569×580 α) | B | CreateDiskVolume with seal removed (mirror reconstruction, Pillow) | Done, reconstruction |
| seal (SVG inline) | A | Redrawn scalloped badge + check | Done |
| disk.webp (with seal) | B | CreateDiskVolume | Done |
| corner-top / corner-bottom.webp | B | app artwork | Done |
| home/build/setup/xcode/notary.webp | B | screenshots, blurred team/path | Done |
| Composition editor screenshot | B | needs a real capture from Auguste | Missing → CSS illustration stays |
