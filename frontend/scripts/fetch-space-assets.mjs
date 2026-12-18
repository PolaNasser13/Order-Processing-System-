#!/usr/bin/env node
/**
 * Fetches public-domain / CC BY 4.0 astronomical textures into `.assets-raw/`
 * and converts them via `sharp` into WebP/JPEG assets in `public/space/`.
 *
 * Budgets:
 *   - Sky (`sky-1k.webp`, `sky-4k.webp`, `sky-fallback.jpg`): <= 2.5 MB total
 *     (`sky-1k.webp` <= 80 KB, `sky-4k.webp` <= 2.3 MB)
 *   - Planets (`earth-*`, `moon`, `jupiter`, `saturn-ring`): <= 2.5 MB total
 *
 * Usage (from `frontend/`):
 *   node scripts/fetch-space-assets.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(__dirname, '..');
const RAW_DIR = path.join(FRONTEND_DIR, '.assets-raw');
const OUT_DIR = path.join(FRONTEND_DIR, 'public', 'space');

const FETCH_TIMEOUT_MS = 45_000;
const USER_AGENT =
  'OrderProcessingSystem-SpaceAssetFetcher/1.0 (Mozilla/5.0 compatible; educational project)';

const SOURCES = {
  sky: {
    rawFile: 'eso_milky_way_6k.jpg',
    urls: [
      {
        label: 'ESO/S. Brunier Milky Way Panorama 6K (eso0932a, CC BY 4.0)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/6/60/ESO_-_Milky_Way.jpg',
      },
      {
        label: 'Solar System Scope 8K Stars + Milky Way (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/8/85/Solarsystemscope_texture_8k_stars_milky_way.jpg',
      },
      {
        label: 'NASA SVS 4851 Deep Star Map 2020 (Galactic preview)',
        url: 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004800/a004851/starmap_2020_4k_gal_print.jpg',
      },
    ],
  },
  earthDay: {
    rawFile: 'earth_day_raw.jpg',
    urls: [
      {
        label: 'Solar System Scope 2K Earth Day Map (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Solarsystemscope_texture_2k_earth_daymap.jpg',
      },
      {
        label: 'NASA Blue Marble Next Generation (Jan, 5400x2700)',
        url: 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/january/world.topo.bathy.200401.3x5400x2700.jpg',
      },
    ],
  },
  earthNight: {
    rawFile: 'earth_night_raw.jpg',
    urls: [
      {
        label: 'NASA Visible Earth Black Marble 2016 (3600x1800)',
        url: 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144898/BlackMarble_2016_01deg.jpg',
      },
      {
        label: 'Solar System Scope 2K Earth Night Map (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Solarsystemscope_texture_2k_earth_nightmap.jpg',
      },
    ],
  },
  earthClouds: {
    rawFile: 'earth_clouds_raw.jpg',
    urls: [
      {
        label: 'Solar System Scope 2K Earth Clouds (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Solarsystemscope_texture_2k_earth_clouds.jpg',
      },
    ],
  },
  earthSpec: {
    rawFile: 'earth_spec_raw.tif',
    urls: [
      {
        label: 'Solar System Scope 2K Earth Specular Map (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/d/db/Solarsystemscope_texture_2k_earth_specular_map.tif',
      },
    ],
  },
  moon: {
    rawFile: 'moon_raw.jpg',
    urls: [
      {
        label: 'NASA SVS 4720 CGI Moon Kit (LROC 2K)',
        url: 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720/lroc_color_2k.jpg',
      },
      {
        label: 'Solar System Scope 2K Moon (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Solarsystemscope_texture_2k_moon.jpg',
      },
    ],
  },
  jupiter: {
    rawFile: 'jupiter_raw.jpg',
    urls: [
      {
        label: 'Solar System Scope 2K Jupiter (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Solarsystemscope_texture_2k_jupiter.jpg',
      },
    ],
  },
  saturnRing: {
    rawFile: 'saturn_ring_raw.png',
    urls: [
      {
        label: 'Solar System Scope 8K Saturn Ring Alpha (Wikimedia mirror)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Solarsystemscope_texture_8k_saturn_ring_alpha.png',
      },
    ],
  },
};

async function fileExistsNonEmpty(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > 1024;
  } catch {
    return false;
  }
}

async function downloadWithFallback(key, spec) {
  const rawPath = path.join(RAW_DIR, spec.rawFile);
  if (await fileExistsNonEmpty(rawPath)) {
    const stat = await fs.stat(rawPath);
    console.log(`[cache] ${key}: ${spec.rawFile} (${(stat.size / 1024).toFixed(1)} KB)`);
    return { rawPath, source: `${spec.urls[0].label} (cached)` };
  }

  for (const candidate of spec.urls) {
    try {
      const res = await fetch(candidate.url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'image/avif,image/webp,image/*,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!res.ok) {
        console.warn(`[warn] ${key} failed (${res.status}) from ${candidate.url}`);
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1024) {
        console.warn(`[warn] ${key} response too small (${buf.length} B) from ${candidate.url}`);
        continue;
      }
      await fs.writeFile(rawPath, buf);
      console.log(`[fetch] ${key}: ${(buf.length / 1024).toFixed(1)} KB <- ${candidate.label}`);
      return { rawPath, source: candidate.label, url: candidate.url };
    } catch (err) {
      console.warn(`[warn] ${key} error from ${candidate.url}: ${err.message}`);
    }
  }
  return null;
}

async function encodeWebpWithinBudget(inputPath, outPath, width, height, options, maxBytes) {
  let quality = options.quality ?? 80;
  const minQuality = options.minQuality ?? 42;
  const step = options.step ?? 6;
  const resizeOpts = { fit: options.fit ?? 'fill', kernel: sharp.kernel.lanczos3 };

  while (true) {
    const pipeline = sharp(inputPath).resize(width, height, resizeOpts);
    if (options.grayscale) pipeline.grayscale();
    const buf = await pipeline
      .webp({
        quality,
        alphaQuality: options.alphaQuality ?? 90,
        effort: 5,
      })
      .toBuffer();

    if (buf.length <= maxBytes || quality <= minQuality) {
      await fs.writeFile(outPath, buf);
      return { bytes: buf.length, quality, width, height };
    }
    quality = Math.max(minQuality, quality - step);
  }
}

async function encodeJpegWithinBudget(inputPath, outPath, width, height, startQ, maxBytes) {
  let quality = startQ;
  while (true) {
    const buf = await sharp(inputPath)
      .resize(width, height, { fit: 'fill', kernel: sharp.kernel.lanczos3 })
      .jpeg({ quality, mozjpeg: true, progressive: true })
      .toBuffer();
    if (buf.length <= maxBytes || quality <= 50) {
      await fs.writeFile(outPath, buf);
      return { bytes: buf.length, quality, width, height };
    }
    quality = Math.max(50, quality - 5);
  }
}

async function main() {
  await fs.mkdir(RAW_DIR, { recursive: true });
  await fs.mkdir(OUT_DIR, { recursive: true });

  const results = [];
  const failures = [];

  // 1. Sky textures
  const sky = await downloadWithFallback('sky', SOURCES.sky);
  if (sky) {
    const s1k = await encodeWebpWithinBudget(
      sky.rawPath,
      path.join(OUT_DIR, 'sky-1k.webp'),
      1024,
      512,
      { quality: 72, minQuality: 36, step: 6 },
      80 * 1024,
    );
    results.push({ file: 'sky-1k.webp', group: 'sky', ...s1k, source: sky.source });

    const s4k = await encodeWebpWithinBudget(
      sky.rawPath,
      path.join(OUT_DIR, 'sky-4k.webp'),
      4096,
      2048,
      { quality: 80, minQuality: 54, step: 5 },
      2250 * 1024,
    );
    results.push({ file: 'sky-4k.webp', group: 'sky', ...s4k, source: sky.source });

    const sFb = await encodeJpegWithinBudget(
      sky.rawPath,
      path.join(OUT_DIR, 'sky-fallback.jpg'),
      1920,
      960,
      75,
      360 * 1024,
    );
    results.push({ file: 'sky-fallback.jpg', group: 'sky', ...sFb, source: sky.source });
  } else {
    failures.push('sky (sky-1k.webp, sky-4k.webp, sky-fallback.jpg)');
  }

  // 2. Planet textures (2K WebP, budget <= 2.5 MB combined)
  const planetJobs = [
    { key: 'earthDay', file: 'earth-day.webp', w: 2048, h: 1024, q: 80, maxKB: 420 },
    { key: 'earthNight', file: 'earth-night.webp', w: 2048, h: 1024, q: 80, maxKB: 320 },
    { key: 'earthClouds', file: 'earth-clouds.webp', w: 2048, h: 1024, q: 76, maxKB: 420, grayscale: true },
    { key: 'earthSpec', file: 'earth-spec.webp', w: 2048, h: 1024, q: 74, maxKB: 180, grayscale: true },
    { key: 'moon', file: 'moon.webp', w: 2048, h: 1024, q: 78, maxKB: 520 },
    { key: 'jupiter', file: 'jupiter.webp', w: 2048, h: 1024, q: 80, maxKB: 420 },
    { key: 'saturnRing', file: 'saturn-ring.webp', w: 2048, h: 128, q: 86, alphaQuality: 95, maxKB: 140 },
  ];

  for (const job of planetJobs) {
    const dl = await downloadWithFallback(job.key, SOURCES[job.key]);
    if (!dl) {
      failures.push(job.file);
      continue;
    }
    const enc = await encodeWebpWithinBudget(
      dl.rawPath,
      path.join(OUT_DIR, job.file),
      job.w,
      job.h,
      {
        quality: job.q,
        minQuality: 45,
        step: 6,
        alphaQuality: job.alphaQuality,
        grayscale: job.grayscale,
      },
      job.maxKB * 1024,
    );
    results.push({ file: job.file, group: 'planet', ...enc, source: dl.source });
  }

  console.log('\n--- Generated Space Assets ---');
  let skyBytes = 0;
  let planetBytes = 0;
  for (const r of results) {
    if (r.group === 'sky') skyBytes += r.bytes;
    else planetBytes += r.bytes;
    console.log(
      `${r.file.padEnd(20)} ${String(r.width + 'x' + r.height).padEnd(11)} q=${String(r.quality).padEnd(3)} ${(r.bytes / 1024).toFixed(1).padStart(7)} KB  [${r.source}]`,
    );
  }
  console.log(`Sky total:    ${(skyBytes / 1024).toFixed(1)} KB (budget 2560.0 KB)`);
  console.log(`Planet total: ${(planetBytes / 1024).toFixed(1)} KB (budget 2560.0 KB)`);

  if (failures.length > 0) {
    console.error('\nFailed / skipped assets:', failures.join(', '));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
