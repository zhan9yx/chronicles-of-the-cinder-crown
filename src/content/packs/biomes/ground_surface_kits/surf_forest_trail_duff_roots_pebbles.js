import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
/**
 * @file src/content/packs/biomes/ground_surface_kits/surf_forest_trail_duff_roots_pebbles.js
 * Standalone 0.05m micro-voxel ground surface tile (strip_z seamless, Z mod 80):
 * Woodland trail bed of dark humus and russet fallen leaves, gnarled surface tree
 * roots crossing partially buried mossy granite stepping stones, scattered pine
 * needles, and stepped fern-turf woodland shoulders.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_forest_trail_duff_roots_pebbles';

const VOXEL_SIZE = 0.05;
const W = 80;
const H = 24;
const D = 80;
const DATUM_Y = 6;
const TWO_PI = Math.PI * 2;

function mod(n, m) {
  return ((n % m) + m) % m;
}

function hash2i(ix, iz, seed = 0) {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function periodicDistZ(z1, z2) {
  const d = Math.abs(z1 - z2);
  return Math.min(d, D - d);
}

function periodicNoise2D(x, z, periodZ, seed = 0) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const z0 = mod(iz, periodZ);
  const z1 = mod(iz + 1, periodZ);
  const a = hash2i(ix, z0, seed);
  const b = hash2i(ix + 1, z0, seed);
  const c = hash2i(ix, z1, seed);
  const d = hash2i(ix + 1, z1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function periodicFbm2D(x, z, freqX, periodZ, seed = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    const pZ = Math.max(1, Math.round(periodZ * f));
    sum += periodicNoise2D(x * freqX * f, (z / D) * pZ, pZ, seed + i * 59) * amp;
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Woodland Trail Leaf-Duff, Exposed Roots & Mossy Stones',
  category: 'biome_wonder',
  biome: 'emerald_forest',
  tags: Object.freeze(['W-DRY', 'ground_surface', 'strip_z', 'forest_trail', 'roots', 'mossy_stones']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'wilderness_biome',
  subZone: 'forest_trail',
  seamlessMode: 'strip_z',
  zone: 'wilderness',
  biome: 'emerald_forest',
  roadGrade: 'trail',
  datumY: DATUM_Y,
  roughnessRange: Object.freeze([0.82, 0.98]),
  wetnessZones: Object.freeze(['humus_hollows', 'root_pockets', 'stepping_stone_edges']),
  grassAllowedMask: 'fern_shoulders_x0_21_x59_79',
  pbrBakeReady: true,
});


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_forest_trail_duff_roots_pebbles",
  "sizeM": [
    4,
    4
  ],
  "grid": [
    80,
    80
  ],
  "voxelSizeM": 0.05,
  "zones": [
    "trail"
  ],
  "grades": [
    "trail"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "W22N",
    "W22E",
    "W22N",
    "W22W"
  ],
  "semanticMaterials": [
    "foliage",
    "soil",
    "stone",
    "timber"
  ],
  "heightRangeMm": [
    -50,
    250
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 22
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Quantized multi-tone woodland palettes
  const humusDarkFn = paint('plaster', 0x2e231a, { variance: 0.09 });
  const humusMidFn = paint('plaster', 0x423224, { variance: 0.1 });
  const mudHollowFn = paint('plaster', 0x261d15, { variance: 0.08 });
  const leafRussetFn = paint('thatch', 0x7d4224, { variance: 0.1 });
  const leafAmberFn = paint('thatch', 0x9b5a2c, { variance: 0.1 });
  const needleTawnyFn = paint('thatch', 0x6b4b2b, { variance: 0.09 });

  const barkDarkFn = paint('timber', 0x3b2a1e, { plane: 'xz', plankW: 3, plankLen: 14, mortar: false, variance: 0.09 });
  const barkMidFn = paint('timber', 0x543b28, { plane: 'xz', plankW: 3, plankLen: 14, mortar: false, variance: 0.09 });

  const graniteLightFn = paint('ashlar', 0x868a84, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.09 });
  const graniteDarkFn = paint('ashlar', 0x555954, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.09 });
  const pebbleFn = paint('glaze', 0x74756d, { variance: 0.1 });

  const mossDeepFn = paint('thatch', 0x2f5a2c, { variance: 0.09 });
  const mossBrightFn = paint('thatch', 0x4f843a, { variance: 0.09 });
  const fernDarkFn = paint('thatch', 0x2a5228, { variance: 0.1 });
  const fernMidFn = paint('thatch', 0x3f7334, { variance: 0.1 });
  const fernLightFn = paint('thatch', 0x589140, { variance: 0.1 });

  // Stepping stones placed along meandering trail center (kept clear of seam edges or wrapped cleanly)
  const stones = [
    { cx: 38, cz: 10, rx: 4.8, rz: 4.0, h: 1.5 },
    { cx: 43, cz: 23, rx: 4.2, rz: 3.6, h: 1.3 },
    { cx: 36, cz: 37, rx: 5.2, rz: 4.2, h: 1.6 },
    { cx: 42, cz: 50, rx: 4.4, rz: 3.8, h: 1.4 },
    { cx: 39, cz: 64, rx: 4.9, rz: 4.0, h: 1.5 },
    { cx: 40, cz: 77, rx: 4.0, rz: 3.4, h: 1.2 },
  ];

  // Gnarled surface tree roots crossing from shoulders across trail bed (Z wrapped modulo 80)
  const roots = [
    { x0: 14, z0: 16, x1: 54, z1: 20, bend: 3.2, r: 1.5 },
    { x0: 66, z0: 30, x1: 28, z1: 35, bend: -2.8, r: 1.6 },
    { x0: 12, z0: 45, x1: 52, z1: 42, bend: 2.5, r: 1.4 },
    { x0: 68, z0: 57, x1: 25, z1: 60, bend: -3.0, r: 1.7 },
    { x0: 18, z0: 71, x1: 60, z1: 74, bend: 2.2, r: 1.3 },
  ];

  function evalRootMask(x, z) {
    let best = 0;
    for (let i = 0; i < roots.length; i += 1) {
      const rt = roots[i];
      const dx = rt.x1 - rt.x0;
      const dz = rt.z1 - rt.z0;
      const lenSq = dx * dx + dz * dz;
      const s = clamp(((x - rt.x0) * dx + (z - rt.z0) * dz) / lenSq, 0, 1);
      // Taper slightly toward trail end
      const taper = 1 - s * 0.55;
      const rx = rt.x0 + dx * s;
      const rz = mod(rt.z0 + dz * s + Math.sin(s * Math.PI * 2) * rt.bend, D);
      const dist = Math.hypot(x - rx, periodicDistZ(z, rz));
      const rad = rt.r * taper;
      if (dist <= rad + 0.5) {
        const val = clamp(1 - dist / (rad + 0.5), 0, 1);
        if (val > best) best = val;
      }
    }
    return best;
  }

  for (let z = 0; z < D; z += 1) {
    const t = (TWO_PI * z) / D;
    const sway = Math.sin(t - 0.5) * 2.2 + Math.sin(t * 2 + 1.2) * 0.7;
    const trailLeft = 22 + sway;
    const trailRight = 58 + sway;

    for (let x = 0; x < W; x += 1) {
      const onTrail = x >= trailLeft && x <= trailRight;
      const outLeft = Math.max(0, trailLeft - x);
      const outRight = Math.max(0, x - trailRight);
      const outDist = Math.max(outLeft, outRight);
      const bankMask = smooth(clamp(outDist / 13.0, 0, 1));

      const macroN = periodicFbm2D(x, z, 0.06, 4, 6101, 3);
      const microN = periodicFbm2D(x, z, 0.25, 16, 6143, 2);
      const leafN = periodicFbm2D(x, z, 0.34, 20, 6197, 2);
      const pebbleN = hash2i(x, z, 6229);

      // Stepping stone check
      let onStone = false;
      let stoneEdge = false;
      let stoneH = 0;
      for (let i = 0; i < stones.length; i += 1) {
        const st = stones[i];
        const sx = (x - st.cx) / st.rx;
        const sz = periodicDistZ(z, st.cz) / st.rz;
        const d2 = sx * sx + sz * sz + (microN - 0.5) * 0.22;
        if (d2 <= 1.0) {
          onStone = true;
          stoneEdge = d2 > 0.66;
          stoneH = st.h * (1 - d2 * 0.35);
          break;
        }
      }

      const rootVal = evalRootMask(x, z);
      const onRoot = rootVal > 0.22 && !onStone;

      let rawY = DATUM_Y - (onTrail ? 0.55 : 0) + bankMask * (3.1 + (macroN - 0.45) * 2.2) + (microN - 0.5) * 0.9;
      if (onStone) {
        rawY = Math.max(rawY, DATUM_Y - 0.2 + stoneH);
      } else if (onRoot) {
        rawY += 0.8 + rootVal * 1.1;
      } else if (!onTrail && microN > 0.66) {
        rawY += 0.9;
      }

      const top = clamp(Math.round(rawY), 3, 12);

      for (let y = 0; y <= top; y += 1) {
        if (y < top - 1) {
          g.set(x, y, z, humusDarkFn(x, y, z), 'earth');
          continue;
        }

        if (y === top - 1) {
          g.set(x, y, z, onStone ? graniteDarkFn(x, y, z) : humusMidFn(x, y, z), onStone ? 'stone' : 'earth');
          continue;
        }

        // Top visible surface layer
        if (onStone) {
          if (stoneEdge && microN > 0.42) {
            g.set(x, y, z, microN > 0.68 ? mossBrightFn(x, y, z) : mossDeepFn(x, y, z), 'moss');
          } else {
            g.set(x, y, z, microN > 0.5 ? graniteLightFn(x, y, z) : graniteDarkFn(x, y, z), 'stone');
          }
        } else if (onRoot) {
          if (rootVal < 0.45 && microN > 0.56) {
            g.set(x, y, z, mossDeepFn(x, y, z), 'moss');
          } else {
            g.set(x, y, z, microN > 0.48 ? barkMidFn(x, y, z) : barkDarkFn(x, y, z), 'wood');
          }
        } else if (onTrail) {
          if (leafN > 0.72) {
            g.set(x, y, z, microN > 0.52 ? leafAmberFn(x, y, z) : leafRussetFn(x, y, z), 'foliage');
          } else if (leafN > 0.58) {
            g.set(x, y, z, needleTawnyFn(x, y, z), 'foliage');
          } else if (pebbleN > 0.945) {
            g.set(x, y, z, pebbleFn(x, y, z), 'gravel');
          } else if (microN < 0.24) {
            g.set(x, y, z, mudHollowFn(x, y, z), 'mud');
          } else if (microN > 0.56) {
            g.set(x, y, z, humusMidFn(x, y, z), 'earth');
          } else {
            g.set(x, y, z, humusDarkFn(x, y, z), 'earth');
          }
        } else {
          // Stepped fern-turf woodland shoulders
          const fernPatch = periodicFbm2D(x, z, 0.16, 12, 6269, 2);
          if (leafN > 0.79) {
            g.set(x, y, z, leafRussetFn(x, y, z), 'foliage');
          } else if (fernPatch > 0.68) {
            g.set(x, y, z, fernLightFn(x, y, z), 'foliage');
          } else if (fernPatch > 0.5) {
            g.set(x, y, z, fernMidFn(x, y, z), 'grass');
          } else if (fernPatch > 0.34) {
            g.set(x, y, z, mossBrightFn(x, y, z), 'moss');
          } else if (microN > 0.45) {
            g.set(x, y, z, fernDarkFn(x, y, z), 'grass');
          } else {
            g.set(x, y, z, mossDeepFn(x, y, z), 'moss');
          }
        }
      }
    }
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
