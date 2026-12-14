# Stage 03 — verified responsive assets

| File in `dmgpress/assets/` | Dimensions | Bytes | Provenance and status |
| --- | --- | ---: | --- |
| home-480.webp | 480 × 283 RGB | 11,450 | Lanczos downsample of the authentic, redacted home.webp. Verified decoding and selection at 320 CSS px / 1×. |
| stack-400.webp | 400 × 325 RGBA | 37,538 | Lanczos downsample of the existing app stack artwork. Retains alpha. Kept with the earlier press exploration. |

The larger WebP sources remain in each responsive image set. Both new assets were generated from the repository's existing media. All shipped PNG and WebP files were decoded in verification. The PNG backgrounds remain direct downloads and retain their original resolution and RGB data.

---

# Asset manifest additions — 2026-12-14

New class B assets in `dmgpress/assets/`, integrated in the local candidate.

| File | Dimensions | Bytes | Source and use |
| --- | --- | ---: | --- |
| home-900.webp | 900 × 530 | 26,744 | Downsampled genuine and already-redacted home.webp. Responsive hero source, with the original retained for large displays and the full-size link. |
| icon-48.webp | 48 × 48 | 3,110 | Lossless WebP variant of the existing AppIcon for the hero label. |
| icon-144.webp | 144 × 144 | 17,188 | Lossless WebP variant of the existing AppIcon for the installer illustration. |
| installer-paper.png / .webp | 1240 × 660 | 621,741 / 4,816 | Original vertical cream gradient. PNG for download and WebP for the preview. |
| installer-graphite.png / .webp | 1240 × 660 | 638,555 / 3,840 | Original charcoal radial gradient. PNG for download and WebP for the preview. |
| installer-amber.png / .webp | 1240 × 660 | 645,368 / 4,686 | Original diagonal amber gradient. PNG for download and WebP for the preview. |

PNG files are RGB, opaque, built procedurally with Pillow from color ramps and fine grain. No external media or third-party licenses were introduced. The three PNGs are requested only through the user's download actions. The live preview keeps the installer labels and arrow in HTML/CSS and uses the WebP versions as backgrounds.

---

# Asset manifest — DMG Press
Class B unless noted. All derived from the app repo (SubstanceSofwtares/DMGPress Assets.xcassets) or Auguste's screenshots of 2026-12-13 (team name, Team ID, /Users path blurred).

| Path | Px | Weight | Source | Status |
|---|---|---|---|---|
| assets/apps/dmgpress-art.webp | 1400×934 | 29 KB | composite of app artwork | Live |
| dmgpress/assets/icon.png | 256² | 62 KB | AppIcon + macOS mask | Live |
| dmgpress/assets/favicon.png | 64² | 7 KB | idem | Live |
| dmgpress/assets/home.webp | 1800×1060 | 55 KB | screenshot 19.42.46, blurred team | Live |
| dmgpress/assets/build.webp | 1200×1126 | 76 KB | screenshot 19.44.56, blurred team+path | Live |
| dmgpress/assets/setup-overview.webp | 1400×974 | 59 KB | screenshot 19.42.59 | Live |
| dmgpress/assets/xcode-guide.webp | 1400×974 | 71 KB | screenshot 19.43.02 | Live |
| dmgpress/assets/notary.webp | 1400×974 | 75 KB | screenshot 19.43.17 | Live |
| dmgpress/assets/corner-top.webp | 570×415 | 23 KB | CreateTopCorner | Live |
| dmgpress/assets/paper.webp | 627² | 1 KB | CreatePaperTexture | Live |
| dmgpress/assets/stack.webp | 716×582 α | 87 KB | CreateAppStack | Candidate |
| dmgpress/assets/disk.webp | 569×580 α | 41 KB | CreateDiskVolume | Candidate |
| dmgpress/assets/disk-plain.webp | 569×580 α | ~40 KB | CreateDiskVolume, seal removed (mirror reconstruction) | Candidate |
| seal (inline SVG in index.html) | vector | <1 KB | redrawn | Candidate |
| dmgpress/assets/corner-bottom.webp | 716×387 α | 22 KB | CreateBottomCorner | Candidate |

Missing (cannot be produced from current inputs): screenshot of the Composition/appearance editor, signing and notarization progress, final mounted DMG window.
