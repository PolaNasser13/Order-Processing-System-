# Space Assets Credits & Processing

All textures in `frontend/public/space/` are generated deterministically by `frontend/scripts/fetch-space-assets.mjs` from public-domain and Creative Commons Attribution 4.0 (CC BY 4.0) astronomical imagery. Raw downloads are cached in `frontend/.assets-raw/` (excluded via `.gitignore`).

No non-commercial (NC) assets are used.

## Asset Inventory

| Output file | Dimensions | Format / Quality | Size | Author / Credit | License | Source URL |
| --- | --- | --- | ---: | --- | --- | --- |
| `sky-1k.webp` | 1024×512 | WebP (`q=72`, Lanczos3) | 11.7 KB | ESO / S. Brunier (`eso0932a`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.eso.org/public/images/eso0932a/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:ESO_-_Milky_Way.jpg)) |
| `sky-4k.webp` | 4096×2048 | WebP (`q=80`, Lanczos3) | 1196.2 KB | ESO / S. Brunier (`eso0932a`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.eso.org/public/images/eso0932a/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:ESO_-_Milky_Way.jpg)) |
| `sky-fallback.jpg` | 1920×960 | Progressive MozJPEG (`q=75`, Lanczos3) | 112.3 KB | ESO / S. Brunier (`eso0932a`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.eso.org/public/images/eso0932a/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:ESO_-_Milky_Way.jpg)) |
| `earth-day.webp` | 2048×1024 | WebP (`q=80`, Lanczos3) | 123.0 KB | Solar System Scope | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.solarsystemscope.com/textures/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_2k_earth_daymap.jpg)) |
| `earth-night.webp` | 2048×1024 | WebP (`q=80`, Lanczos3) | 76.0 KB | NASA Earth Observatory / Visible Earth | Public Domain (NASA) | https://visibleearth.nasa.gov/images/144898/earth-at-night-black-marble-2016-color-maps (`BlackMarble_2016_01deg.jpg`) |
| `earth-clouds.webp` | 2048×1024 | Grayscale WebP (`q=76`, Lanczos3) | 400.7 KB | Solar System Scope | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.solarsystemscope.com/textures/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_2k_earth_clouds.jpg)) |
| `earth-spec.webp` | 2048×1024 | Grayscale WebP (`q=74`, Lanczos3) | 79.8 KB | Solar System Scope | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.solarsystemscope.com/textures/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_2k_earth_specular_map.tif)) |
| `moon.webp` | 2048×1024 | WebP (`q=78`, Lanczos3) | 221.7 KB | NASA Scientific Visualization Studio (`SVS #4720`) / LROC | Public Domain (NASA) | https://svs.gsfc.nasa.gov/4720 (`lroc_color_2k.jpg`) |
| `jupiter.webp` | 2048×1024 | WebP (`q=80`, Lanczos3) | 100.1 KB | Solar System Scope | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.solarsystemscope.com/textures/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_2k_jupiter.jpg)) |
| `saturn-ring.webp` | 2048×128 | RGBA WebP (`q=86`, `alphaQuality=95`, Lanczos3) | 5.7 KB | Solar System Scope | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://www.solarsystemscope.com/textures/ (via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_8k_saturn_ring_alpha.png)) |

Totals:
- Sky assets: **1320.1 KB** (budget: 2560 KB)
- Planet assets: **1007.0 KB** (budget: 2560 KB)

## Attributions & Statements of Changes

### ESO / S. Brunier — Milky Way Panorama (`eso0932a`)
- Credit: **ESO/S. Brunier** — Licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
- Changes made: Downsampled from original `6000×3000` equirectangular JPEG using `sharp` Lanczos3 filtering into `4096×2048` WebP (`sky-4k.webp`), `1024×512` WebP (`sky-1k.webp`), and `1920×960` progressive MozJPEG (`sky-fallback.jpg`). At runtime, `sky.glsl.js` applies sRGB-to-linear conversion (`pow(tex, 2.2)`), highlight HDR boost (`1 + 6 * smoothstep(0.65, 1.0, luma)`), slight contrast darkening (`0.90`), and a subtle scintillating procedural sparkle layer.

### Solar System Scope — Planetary & Ring Textures
- Credit: **Solar System Scope** (https://www.solarsystemscope.com/textures/), based on NASA elevation and imagery data — Licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).
- Changes made:
  - `earth-day.webp`: Transcoded from `2048×1024` JPEG to WebP (`q=80`).
  - `earth-clouds.webp`: Grayscaled and transcoded from `2048×1024` JPEG to WebP (`q=76`).
  - `earth-spec.webp`: Grayscaled and converted from `2048×1024` TIFF to WebP (`q=74`).
  - `jupiter.webp`: Transcoded from `2048×1024` JPEG to WebP (`q=80`).
  - `saturn-ring.webp`: Downsampled from `8192×500` RGBA PNG to `2048×128` RGBA WebP (`q=86`, `alphaQuality=95`), preserving full radial alpha transparency.

### NASA Imagery
- **Earth at Night (`earth-night.webp`)**: NASA Earth Observatory images by Joshua Stevens, using Suomi NPP VIIRS data from Miguel Román, NASA's Goddard Space Flight Center (`Black Marble 2016`, https://visibleearth.nasa.gov/images/144898). Changes made: Downsampled from `3600×1800` JPEG to `2048×1024` WebP (`q=80`).
- **Moon (`moon.webp`)**: NASA's Scientific Visualization Studio — CGI Moon Kit (`SVS #4720`, https://svs.gsfc.nasa.gov/4720), using Lunar Reconnaissance Orbiter Camera (LROC) data. Changes made: Transcoded from `2048×1024` JPEG to WebP (`q=78`).

## Fallback Notes
`fetch-space-assets.mjs` includes automatic fallback candidates for the sky map (Solar System Scope 8K Stars + Milky Way, then NASA SVS #4851 Deep Star Map 2020 preview), Earth Day (NASA Blue Marble Next Generation), Earth Night (Solar System Scope 2K Night Map), and Moon (Solar System Scope 2K Moon). If textures fail to load at runtime, `sky.glsl.js` seamlessly renders an original procedural Milky Way and blackbody starfield.
