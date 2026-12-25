/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_highland_heather_gorse_patch.js
 * BLD-ECO-CANOPY-24 Voxel Builder C05:
 * `eco_can_highland_heather_gorse_patch` — 高地石楠与金雀花灌丛
 *
 * Rugged moorland mound (soil/stone/sand) blanketed with low woody heather sprigs
 * (violet-pink/magenta blooms) intertwined with thorny dark-green gorse bushes
 * crowned in golden-yellow blossoms.
 * True scale at voxelSizeMeters: 0.0625 (16 voxels = 1.0 m).
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_highland_heather_gorse_patch';
const VOXEL_SIZE = 0.0625;
const DIM_X = 60; // 3.75 m
const DIM_Y = 38; // 2.375 m
const DIM_Z = 56; // 3.50 m

const CANONICAL_MATERIALS = ['stone', 'soil', 'sand', 'timber', 'endgrain', 'foliage', 'snow'];

const PALETTE = {
  // Rich moorland greens for gorse spines & heather foliage (10 tones)
  gorseGreen: [
    0x162916, // 0 deepest thorny core
    0x1d351c, // 1 dark shaded gorse
    0x254222, // 2 inner spine shadow
    0x2e4f28, // 3 deep olive-forest
    0x375d2e, // 4 classic dark gorse
    0x426b34, // 5 lit gorse midtone
    0x4f793b, // 6 sunlit thorn tip
  ],
  heatherLeaf: [
    0x2a3b2a, // 0 deep heath shadow
    0x354932, // 1 bronze-olive base
    0x425638, // 2 moorland heath mid
    0x506540, // 3 sunlit sprig green
  ],
  // Golden-yellow gorse blossoms (5 tones)
  gorseBloom: [
    0xd48f0c, // 0 deep amber shadow
    0xe5a814, // 1 rich marigold gold
    0xf2be22, // 2 bright gorse yellow
    0xf9d23d, // 3 sunlit lemon-gold
    0xffe46b, // 4 pale honey highlight
  ],
  // Violet-pink / magenta heather blooms (6 tones)
  heatherBloom: [
    0x6e2e63, // 0 deep plum heather
    0x853978, // 1 royal magenta shadow
    0x9d478e, // 2 rich moorland violet-pink
    0xb45ca3, // 3 bright heather pink
    0xc976b7, // 4 soft orchid lilac
    0xdd94cc, // 5 sunlit rose-lilac tip
  ],
  timber: [0x33241a, 0x422f22, 0x523b2b, 0x614734],
  endgrain: [0x6e513b, 0x806046],
  stone: [0x47494a, 0x57595a, 0x686a6b, 0x797a79, 0x8a8a86],
  soil: [0x2b2019, 0x37281e, 0x443225, 0x513c2d, 0x5e4736],
  sand: [0x7c6f59, 0x8f8168, 0xa19277],
};

function hash3(x, y, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function pickFrom(arr, idx) {
  return arr[clamp(Math.round(idx), 0, arr.length - 1)];
}

function setClamped(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function isSolid(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return false;
  return g.get(ix, iy, iz) !== 0;
}

function buildMoorlandMound(g) {
  const cx = 30;
  const cz = 28;
  const heightMap = new Float32Array(g.dimX * g.dimZ);

  for (let z = 0; z < g.dimZ; z += 1) {
    for (let x = 0; x < g.dimX; x += 1) {
      const dx = (x - cx) / 25.0;
      const dz = (z - cz) / 23.0;
      const ang = Math.atan2(dz, dx);
      const lobe = 1 + 0.09 * Math.sin(ang * 3 - 0.6) + 0.06 * Math.cos(ang * 5 + 0.9);
      const dist = Math.hypot(dx, dz) / lobe;
      if (dist > 1.0) continue;

      const falloff = Math.pow(clamp(1 - dist, 0, 1), 0.78);
      const bump = 1.4 * Math.sin(x * 0.19 + z * 0.15) + 0.9 * Math.cos(x * 0.13 - z * 0.22);
      const n = hash3(x, 0, z, 23);
      const h = Math.max(1, Math.round(1.4 + 6.8 * falloff + bump * falloff + (n - 0.5) * 0.8));
      heightMap[z * g.dimX + x] = h;

      for (let y = 0; y <= h; y += 1) {
        const yn = hash3(x, y, z, 37);
        const sandyLip = dx > 0.36 && dz > 0.24 && y <= 2 && yn > 0.35;
        const stonyCore = y < h - 2 && yn > 0.55;
        if (sandyLip) {
          setClamped(g, x, y, z, pickFrom(PALETTE.sand, yn * 2.8), 'sand');
        } else if (stonyCore) {
          setClamped(g, x, y, z, pickFrom(PALETTE.stone, yn * 3.8), 'stone');
        } else {
          const soilIdx = clamp((y / 7) * 2.8 + yn * 1.9, 0, 4);
          setClamped(g, x, y, z, pickFrom(PALETTE.soil, soilIdx), 'soil');
        }
      }
    }
  }

  // Embedded lichen-toned moorland boulders breaking up the floral carpet
  const rocks = [
    { x: 18, z: 34, rx: 4.5, ry: 3.1, rz: 3.9 },
    { x: 43, z: 36, rx: 4.1, ry: 2.6, rz: 3.5 },
    { x: 32, z: 14, rx: 4.8, ry: 3.2, rz: 3.7 },
  ];
  for (let i = 0; i < rocks.length; i += 1) {
    const r = rocks[i];
    const base = Math.max(1, Math.round(heightMap[Math.round(r.z) * g.dimX + Math.round(r.x)]) - 1);
    const cy = base + r.ry * 0.38;
    for (let y = Math.max(0, base - 2); y <= Math.ceil(cy + r.ry); y += 1) {
      for (let z = Math.floor(r.z - r.rz - 1); z <= Math.ceil(r.z + r.rz + 1); z += 1) {
        for (let x = Math.floor(r.x - r.rx - 1); x <= Math.ceil(r.x + r.rx + 1); x += 1) {
          const nx = (x - r.x) / r.rx;
          const ny = (y - cy) / r.ry;
          const nz = (z - r.z) / r.rz;
          const rough = 0.14 * Math.sin(x * 0.9 + y * 0.7) + 0.1 * Math.cos(z * 0.8);
          if (Math.hypot(nx, ny * 1.1, nz) + rough <= 0.96) {
            const n = hash3(x, y, z, 67 + i);
            const si = clamp(1.0 + ny * 2.2 + n * 1.8, 0, 4);
            setClamped(g, x, y, z, pickFrom(PALETTE.stone, si), 'stone');
          }
        }
      }
    }
  }

  return heightMap;
}

function buildGorseBush(g, cx, baseY, cz, rx, ry, rz, seed) {
  // Multi-stemmed woody thorny core rooted deeply into peat soil
  for (let s = 0; s < 5; s += 1) {
    const ang = (s / 5) * Math.PI * 2 + seed * 0.6;
    const tx = cx + Math.cos(ang) * rx * 0.55;
    const tz = cz + Math.sin(ang) * rz * 0.55;
    const ty = baseY + ry * 0.95;
    strand(g, [[cx, baseY - 1, cz], [tx, ty, tz]], (x, y, z) => pickFrom(PALETTE.timber, hash3(x, y, z, seed + s) * 3.5), 0.45, 'timber');
  }

  // Dense thorny dark-green dome with organic prickly clump texture (no diagonal striping)
  const cy = baseY + ry * 0.52;
  for (let y = Math.max(0, Math.floor(baseY - 1)); y <= Math.ceil(cy + ry + 1); y += 1) {
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / (ry * 0.92);
        const nz = (z - cz) / rz;
        const clump = 0.14 * Math.sin(x * 0.48 + seed) * Math.cos(z * 0.52 - seed) + 0.08 * Math.sin(y * 0.65 + x * 0.3);
        const jitter = (hash3(x, y, z, seed + 17) - 0.5) * 0.16;
        const d = Math.hypot(nx, ny * 0.98, nz) + clump + jitter;
        if (d <= 0.96) {
          const n = hash3(x, y, z, seed + 41);
          const sun = clamp((ny + 1) * 0.5 + (nx * 0.15) + d * 0.2, 0, 1);
          const gi = clamp(sun * 5.2 + n * 1.6, 0, PALETTE.gorseGreen.length - 1);
          setClamped(g, x, y, z, pickFrom(PALETTE.gorseGreen, gi), 'foliage');
        }
      }
    }
  }

  // Golden-yellow gorse blossom clusters anchored directly on top of the green spines
  for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
      const n = hash3(x, Math.round(cy), z, seed + 97);
      const radial = Math.hypot((x - cx) / rx, (z - cz) / rz);
      const patch = 0.5 + 0.5 * Math.sin(x * 0.55 + seed) * Math.cos(z * 0.58 + seed * 0.4);
      if (radial > 0.94 || (patch < 0.32 && n < 0.65)) continue;

      for (let y = Math.ceil(cy + ry + 1); y >= Math.floor(baseY + 2); y -= 1) {
        if (isSolid(g, x, y, z) && !isSolid(g, x, y + 1, z)) {
          const heightFrac = (y - baseY) / Math.max(1, ry * 1.4);
          if (heightFrac > 0.36 || patch > 0.66) {
            const bi = clamp(0.9 + heightFrac * 2.7 + n * 1.3, 0, PALETTE.gorseBloom.length - 1);
            setClamped(g, x, y + 1, z, pickFrom(PALETTE.gorseBloom, bi), 'foliage');
            if (patch > 0.72 && n > 0.52 && radial < 0.76) {
              setClamped(g, x, y + 2, z, pickFrom(PALETTE.gorseBloom, bi + 0.8), 'foliage');
            }
          }
          break;
        }
      }
    }
  }
}

function buildHeatherMat(g, cx, baseY, cz, rx, ry, rz, seed) {
  // Woody trailing twig anchors hugging the peat mound
  for (let t = 0; t < 3; t += 1) {
    const ang = (t / 3) * Math.PI * 2 + seed;
    strand(
      g,
      [[cx, baseY - 1, cz], [cx + Math.cos(ang) * rx * 0.7, baseY + 1, cz + Math.sin(ang) * rz * 0.7]],
      () => PALETTE.timber[1],
      0,
      'timber',
    );
  }

  const cy = baseY + ry * 0.4;
  for (let y = Math.max(0, Math.floor(baseY - 1)); y <= Math.ceil(cy + ry + 1); y += 1) {
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        const tuft = 0.16 * Math.sin(x * 0.95 - z * 0.85 + seed);
        const d = Math.hypot(nx, ny * 1.08, nz) + tuft;
        if (d <= 0.97) {
          const n = hash3(x, y, z, seed + 61);
          const li = clamp((ny + 1) * 1.4 + n * 1.5, 0, PALETTE.heatherLeaf.length - 1);
          setClamped(g, x, y, z, pickFrom(PALETTE.heatherLeaf, li), 'foliage');
        }
      }
    }
  }

  // Violet-pink / magenta flower sprigs rooted directly onto the heath cushion
  for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
      const n = hash3(x, Math.round(cy), z, seed + 131);
      if (n < 0.22) continue;
      for (let y = Math.ceil(cy + ry + 1); y >= Math.floor(baseY); y -= 1) {
        if (isSolid(g, x, y, z) && !isSolid(g, x, y + 1, z)) {
          const spikeH = n > 0.82 ? 3 : n > 0.56 ? 2 : 1;
          for (let h = 1; h <= spikeH; h += 1) {
            const hi = clamp(0.6 + h * 1.2 + n * 2.1 + (seed % 3) * 0.35, 0, PALETTE.heatherBloom.length - 1);
            setClamped(g, x, y + h, z, pickFrom(PALETTE.heatherBloom, hi), 'foliage');
          }
          break;
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATERIALS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  const heightMap = buildMoorlandMound(g);
  const groundAt = (x, z) => Math.max(2, Math.round(heightMap[clamp(Math.round(z), 0, DIM_Z - 1) * DIM_X + clamp(Math.round(x), 0, DIM_X - 1)]));

  // Intertwined thorny golden-crowned gorse bushes (tallest focal accents)
  const gorseSpecs = [
    { x: 24, z: 24, rx: 10.2, ry: 11.4, rz: 9.2, seed: 11 }, // Hero back-left gorse
    { x: 39, z: 27, rx: 8.8, ry: 9.6, rz: 8.2, seed: 29 },   // Secondary right gorse
    { x: 30, z: 33, rx: 6.4, ry: 6.6, rz: 6.0, seed: 53 },   // Low front bridge gorse
  ];
  for (const gs of gorseSpecs) {
    buildGorseBush(g, gs.x, groundAt(gs.x, gs.z), gs.z, gs.rx, gs.ry, gs.rz, gs.seed);
  }

  // Blanketing woody heather mats with violet-pink/magenta blooms
  const heatherSpecs = [
    { x: 16, z: 27, rx: 7.8, ry: 4.0, rz: 7.2, seed: 101 },
    { x: 24, z: 37, rx: 8.4, ry: 3.8, rz: 6.4, seed: 127 },
    { x: 36, z: 38, rx: 7.2, ry: 3.6, rz: 6.2, seed: 149 },
    { x: 45, z: 22, rx: 7.6, ry: 4.2, rz: 7.0, seed: 173 },
    { x: 34, z: 19, rx: 8.2, ry: 4.4, rz: 6.8, seed: 199 },
    { x: 19, z: 18, rx: 6.8, ry: 3.8, rz: 6.0, seed: 229 },
    { x: 44, z: 31, rx: 6.6, ry: 3.5, rz: 5.8, seed: 257 },
  ];
  for (const hs of heatherSpecs) {
    buildHeatherMat(g, hs.x, groundAt(hs.x, hs.z), hs.z, hs.rx, hs.ry, hs.rz, hs.seed);
  }

  g.pruneFloatingVoxels();

  const handle = finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'moorland',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
  return handle;
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Highland Heather and Gorse Patch',
  nameZh: '高地石楠与金雀花灌丛',
  category: 'flora',
  subGroup: 'moorland',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
