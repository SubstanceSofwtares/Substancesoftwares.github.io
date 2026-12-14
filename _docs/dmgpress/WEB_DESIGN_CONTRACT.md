## Review changes — build paths

The hero leads with the fully automatic Xcode build and links directly to the Automatic build panel. Manual export has its own hero link and feature tab at the existing `#xcode` fragment. The automatic path shows DMG Press archiving, exporting and importing the app; the manual path shows the user archiving and exporting in Xcode before using DMG Press to import the app. Existing product assets remain in the repository. The web demonstrations use the fictional `test.app`, with `test.xcodeproj` and `test.dmg` for context.

---

# Web Design Contract — product-first Atelier candidate

**2026-12-14 · Proposed refinement of approved Atelier.**

### Audit

- The earlier hero used a large stack-to-disk illustration, then repeated the same metaphor in the app screenshot and the press scene. On compact screens the app screenshot came after both hero copy and artwork.
- “Without warnings” was broader than the product workflow establishes. The copy now describes submission to Apple.
- The interactive installer was buried under a secondary tab, and the sample backgrounds had no reusable files.

### Structure

- Product identity, outcome, existing inputs and macOS requirement join a genuine, expandable capture at the top. On narrow screens the capture follows the two actions.
- The primary action opens `#how`. The secondary opens `#composition`, including when the enhanced tabs were previously showing another panel.
- The workflow retains Application, Composition, Signing and Notarization. The illustration stays in this section.
- The features retain their fragment URLs and use semantic articles before enhancement. The installer illustration previews three downloadable PNGs with native radios.
- The requirements and studio navigation remain accessible at their existing destinations. The web copy stays English. A verified app download URL is still unavailable in the supplied materials.

Design: inherited paper, serif, graphite and amber, with a graphite stage around the app capture. Use repository screenshots for product evidence. Treat the interactive mounted-DMG illustration as a sample.

---

# Web Design Contract — DMG Press page (DRAFT, pre-Gate 1)

## Purpose and audience
Mac developers (indie to small studios) shipping outside the Mac App Store. Primary action: understand the flow and get the app (CTA target pending). Secondary: reassure about signing/notarization.

## Content inventory (from real app only)
Hero claim (app's own wording "Create a clean, signed and notarized .dmg."), 4 steps (Application, Composition, Signing, Notarization), Build from Xcode, Composition options (volume name, window size presets, icon size/positions, arrow, background light/dark/gradient/image, volume icon, .dmg/.zip, SHA-256), Prepare my Mac assistant, Xcode guide (auto/manual), Notary credentials, requirements (macOS 15+, Xcode, Apple Developer Program).

## Hierarchy / reading order (mobile = same order)
1. Header (studio brand, page nav) 2. Hero: product id, H1, lede, CTA, real screenshot 3. The press: 4-step story 4. Feature deep-dives 5. Requirements 6. Footer (back to apps).

## Language
English (matches site). 

## Chosen direction
Pending Gate 1 — see `_lab/dmgpress/`.
