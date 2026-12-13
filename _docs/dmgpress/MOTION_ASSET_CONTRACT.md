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
