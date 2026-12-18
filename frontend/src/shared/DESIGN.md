# Inkwell: The Library That Never Sleeps

## Concept & Art Direction
A nocturnal-diurnal literary archive blending editorial magazine maximalism (folios, crop marks, ISBN strips, column rules), risograph overprint textures (halftones, paper grain, 2-color offset misregistration), neo-brutalist index structure (2px ink frames, hard shadows), tactile book objects, and kinetic typography. Sections alternate between warm Bone Paper and Midnight Ink, morphing smoothly on scroll.

## Palette & Category Color Worlds
- Base: Midnight `#0E0D12`, Deep Press `#17151E`, Bone `#F2EBDD`, Parchment `#E5DCC9`, Vermilion `#FF4B1F` (dark `#B82A08` on bone), Acid Lime `#C6FF3D`, Cobalt `#2A4BFF`, Gold `#FFC83D`, Rose `#FF8FB1`.
- Science: Acid Lime `#C6FF3D` + Cobalt `#2A4BFF` (ink `#0A1542` / pale lime `#F5FAD8`).
- Art: Rose `#FF8FB1` + Vermilion `#FF4B1F` (ink `#1C0910` / blush `#FFF0F5`).
- Religion: Gold `#FFC83D` + Forest `#0E3B2C` (ink `#0A291F` / cream `#FBF4DC`).
- History: Oxblood `#6B1222` + Sepia `#D8BA8A` (ink `#290910` / parchment `#F7EBD7`).
- Geography: Teal `#0E6F73` + Sand `#EAD8B1` (ink `#093638` / sand `#F6ECD4`).
- Contrast floor: >= 4.5:1 on all body text and interactive labels across day, night, and category wrappers.

## Typography (3 Local Fontsource Families)
- Display: `Bricolage Grotesque Variable` (up to `14vw`, animated `wght` 200-800 and `wdth` 75-100 axes).
- Body: `Space Grotesk Variable` (clean geometric grotesk for UI, prose, navigation).
- Mono: `JetBrains Mono Variable` (tabular numerals for ISBN-13, prices, folios, shelf codes).

## Motion Principles (3 Lanes)
1. CSS transitions & `@keyframes` (`motion.css`, 45+ keyframes): hover/press/focus states, ambient loops paused off-screen via `IntersectionObserver`.
2. CSS scroll-driven (`animation-timeline: scroll()` and `view()`): day/night color morphing, bookmark scroll progress, SVG path draw, subtle parallax.
3. GSAP + `@gsap/react` (`useGSAP` + `gsap.matchMedia()`): preloader, route curtain, `SplitText` hero, pinned `ScrollTrigger` shelves, `FlyToCart` arcs.
- Motion hygiene: only `transform`, `opacity`, `clip-path`, light `filter`; full `prefers-reduced-motion` fallback; `(hover: hover) and (pointer: fine)` gating.

## 10 Signature Moments
1. **Press-Drop Preloader**: <2s ink drop + `000-100` folio counter + skippable curtain wipe.
2. **Reading-Lamp Spotlight**: Cursor lamp on midnight sections revealing halftone art and outlined giant type.
3. **Kinetic 3D Hero**: Velocity/cursor-reactive variable `SplitText` + 5-layer 3D parallax book cluster + rotating badge.
4. **Velocity-Skewed Opposing Marquees**: Counter-scrolling press tickers that lean with scroll speed.
5. **Pinned Card-Catalog Shelves**: Horizontal `ScrollTrigger` drawers that recolor the global page theme per category.
6. **Fanned Card Stack & Spine Pull**: Fanned hand of featured books; hovering a spine slides the volume forward.
7. **Micro-Animated Promise Bento**: Asymmetric 4-tile grid with bespoke looping SVG press/logistics diagrams.
8. **Scroll-Drawn Press Thread**: Self-drawing SVG path (`stroke-dashoffset`) linking numbered stamped steps.
9. **Tactile Commerce Primitives**: `FlyToCart` arc clone, paper `Confetti`, `PAID` stamp slam, receipt print, card flip, rolling stepper.
10. **Magnetic Ink Cursor & Flipping Footer**: Context-labeled fine cursor (`Open`/`Add`/`Drag`), click ink ripples, bookmark ribbon, auto-hide navbar, and back-to-top flipping book.
