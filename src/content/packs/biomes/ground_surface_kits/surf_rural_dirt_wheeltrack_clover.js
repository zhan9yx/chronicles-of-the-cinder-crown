import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
/**
 * @file src/content/packs/biomes/ground_surface_kits/surf_rural_dirt_wheeltrack_clover.js
 * Standalone 0.05m micro-voxel ground surface tile (strip_z seamless, Z mod 80):
 * Rural compacted dirt wheeltracks with twin sunken ochre-brown clay cart ruts,
 * small embedded pebbles, raised central crown of trampled clover/short grass,
 * loose gravel spray, and wild meadow verge edges on both sides.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_rural_dirt_wheeltrack_clover';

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
    sum += periodicNoise2D(x * freqX * f, (z / D) * pZ, pZ, seed + i * 53) * amp;
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Rural Compacted Dirt Wheeltracks & Clover Crown',
  category: 'biome_wonder',
  biome: 'emerald_forest',
  tags: Object.freeze(['W-DRY', 'ground_surface', 'strip_z', 'rural_road', 'wheeltrack', 'clover']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'wilderness_biome',
  subZone: 'rural_road',
  seamlessMode: 'strip_z',
  zone: 'rural_road',
  biome: 'emerald_forest',
  roadGrade: 'rural',
  datumY: DATUM_Y,
  roughnessRange: Object.freeze([0.78, 0.97]),
  wetnessZones: Object.freeze(['cart_rut_left', 'cart_rut_right']),
  grassAllowedMask: 'central_crown_x34_46_and_meadow_verge_x0_16_x64_79',
  pbrBakeReady: true,
});


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_rural_dirt_wheeltrack_clover",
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
    "carriageway",
    "shoulder"
  ],
  "grades": [
    "rural"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "W20N",
    "W20E",
    "W20N",
    "W20W"
  ],
  "semanticMaterials": [
    "foliage",
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -150,
    200
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 20
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Quantized multi-tone palettes for rural ochre clay, pebbles, clover crown & meadow verges
  const clayDarkFn = paint('plaster', 0x5c3e26, { variance: 0.09 });
  const clayOchreFn = paint('plaster', 0x7d5736, { variance: 0.1 });
  const clayDryFn = paint('plaster', 0x946b43, { variance: 0.09 });
  const mudRutFn = paint('plaster', 0x4b331f, { variance: 0.08 });
  const subsoilFn = paint('plaster', 0x473628, { variance: 0.08 });

  const gravelWarmFn = paint('glaze', 0x96856e, { variance: 0.1 });
  const gravelPaleFn = paint('glaze', 0xa89b87, { variance: 0.09 });
  const pebbleDarkFn = paint('ashlar', 0x676258, { plane: 'xz', blockW: 4, blockD: 4, mortar: false, variance: 0.09 });
  const pebbleLightFn = paint('ashlar', 0x9a9488, { plane: 'xz', blockW: 4, blockD: 4, mortar: false, variance: 0.09 });

  const cloverDarkFn = paint('thatch', 0x3e6f2c, { variance: 0.1 });
  const cloverMidFn = paint('thatch', 0x528836, { variance: 0.1 });
  const cloverBrightFn = paint('thatch', 0x699f41, { variance: 0.1 });
  const cloverBloomFn = paint('glaze', 0xd6d7c4, { variance: 0.07 });
  const meadowOliveFn = paint('thatch', 0x668436, { variance: 0.1 });
  const meadowDeepFn = paint('thatch', 0x3b612a, { variance: 0.09 });
  const mossFn = paint('thatch', 0x4d7e34, { variance: 0.09 });

  for (let z = 0; z < D; z += 1) {
    const t = (TWO_PI * z) / D;
    // Gentle periodic S-curve so z=0 and z=79 wrap seamlessly
    const sway = Math.sin(t + 0.4) * 2.0 + Math.sin(t * 2 + 1.9) * 0.6;
    const rutLeftX = 25 + sway;
    const rutRightX = 55 + sway;
    const centerX = 40 + sway;

    for (let x = 0; x < W; x += 1) {
      const dRutL = Math.abs(x - rutLeftX);
      const dRutR = Math.abs(x - rutRightX);
      const rutFactorL = Math.exp(-(dRutL * dRutL) / 17.5);
      const rutFactorR = Math.exp(-(dRutR * dRutR) / 17.5);
      const rutFactor = Math.max(rutFactorL, rutFactorR);

      const dCenter = Math.abs(x - centerX);
      const onCrown = dCenter <= 6.5;
      const crownBump = Math.exp(-(dCenter * dCenter) / 30.0) * 1.35;

      const vergeLeft = clamp((16 + sway - x) / 10.5, 0, 1);
      const vergeRight = clamp((x - (64 + sway)) / 10.5, 0, 1);
      const vergeMask = Math.max(vergeLeft, vergeRight);
      const vergeRise = smooth(vergeMask) * 2.3;

      const macroN = periodicFbm2D(x, z, 0.06, 4, 9103, 3);
      const microN = periodicFbm2D(x, z, 0.24, 16, 9133, 2);
      const pebbleN = periodicFbm2D(x, z, 0.38, 24, 9173, 2);
      const bloomN = hash2i(x, z, 9199);

      // Subtle cart-track ridge striations inside ruts
      const trackGroove = rutFactor > 0.45 ? Math.sin((x - (dRutL < dRutR ? rutLeftX : rutRightX)) * 1.8) * 0.28 : 0;

      let rawY = DATUM_Y + crownBump - rutFactor * 2.05 + vergeRise + (macroN - 0.48) * 1.4 + (microN - 0.5) * 0.7 + trackGroove;
      if (vergeMask > 0.25 && microN > 0.68) {
        rawY += 0.85;
      }

      const top = clamp(Math.round(rawY), 3, 11);

      for (let y = 0; y <= top; y += 1) {
        if (y < top - 1) {
          g.set(x, y, z, subsoilFn(x, y, z), 'earth');
          continue;
        }

        if (y === top - 1) {
          g.set(x, y, z, clayDarkFn(x, y, z), 'earth');
          continue;
        }

        // Top visible layer
        const inRut = rutFactor > 0.46;
        const onRoadEdge = vergeMask > 0.0 && vergeMask <= 0.28;

        if (inRut) {
          if (pebbleN > 0.78) {
            g.set(x, y, z, microN > 0.5 ? pebbleLightFn(x, y, z) : pebbleDarkFn(x, y, z), 'stone');
          } else if (pebbleN > 0.63) {
            g.set(x, y, z, gravelWarmFn(x, y, z), 'gravel');
          } else if (rutFactor > 0.74 && microN < 0.52) {
            g.set(x, y, z, mudRutFn(x, y, z), 'mud');
          } else if (microN > 0.58) {
            g.set(x, y, z, clayOchreFn(x, y, z), 'earth');
          } else {
            g.set(x, y, z, clayDarkFn(x, y, z), 'earth');
          }
        } else if (onCrown || (dCenter <= 8.5 && macroN > 0.5)) {
          // Raised central crown of trampled clover and short grass
          if (microN < 0.16) {
            g.set(x, y, z, clayDryFn(x, y, z), 'earth');
          } else if (bloomN > 0.965 && microN > 0.42) {
            g.set(x, y, z, cloverBloomFn(x, y, z), 'foliage');
          } else if (microN > 0.64) {
            g.set(x, y, z, cloverBrightFn(x, y, z), 'foliage');
          } else if (microN > 0.36) {
            g.set(x, y, z, cloverMidFn(x, y, z), 'grass');
          } else {
            g.set(x, y, z, cloverDarkFn(x, y, z), 'grass');
          }
        } else if (vergeMask > 0.28) {
          // Wild meadow verge edges on both sides
          const meadowPatch = periodicFbm2D(x, z, 0.14, 10, 9227, 2);
          if (bloomN > 0.97 && meadowPatch > 0.45) {
            g.set(x, y, z, cloverBloomFn(x, y, z), 'foliage');
          } else if (meadowPatch > 0.68) {
            g.set(x, y, z, cloverBrightFn(x, y, z), 'foliage');
          } else if (meadowPatch > 0.52) {
            g.set(x, y, z, meadowOliveFn(x, y, z), 'grass');
          } else if (meadowPatch > 0.34) {
            g.set(x, y, z, mossFn(x, y, z), 'moss');
          } else {
            g.set(x, y, z, meadowDeepFn(x, y, z), 'grass');
          }
        } else if (onRoadEdge) {
          // Loose gravel spray transitioning into meadow
          if (pebbleN > 0.68) {
            g.set(x, y, z, gravelPaleFn(x, y, z), 'gravel');
          } else if (pebbleN > 0.46) {
            g.set(x, y, z, gravelWarmFn(x, y, z), 'gravel');
          } else if (microN > 0.55) {
            g.set(x, y, z, cloverDarkFn(x, y, z), 'grass');
          } else {
            g.set(x, y, z, clayDryFn(x, y, z), 'earth');
          }
        } else {
          // Mid-shoulder ochre dirt and loose gravel spray between ruts and crown/edge
          if (pebbleN > 0.72) {
            g.set(x, y, z, gravelPaleFn(x, y, z), 'gravel');
          } else if (pebbleN > 0.5) {
            g.set(x, y, z, gravelWarmFn(x, y, z), 'gravel');
          } else if (microN > 0.6) {
            g.set(x, y, z, clayDryFn(x, y, z), 'earth');
          } else {
            g.set(x, y, z, clayOchreFn(x, y, z), 'earth');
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
