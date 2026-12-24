import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
/**
 * @file src/content/packs/biomes/ground_surface_kits/surf_postroad_rutted_cobble_verge.js
 * Standalone 0.05m micro-voxel ground surface tile (strip_z seamless, Z mod 80):
 * Western Post Road rutted multi-tone limestone/granite cobble carriageway,
 * twin depressed mud-gravel wagon wheel ruts, crushed gravel road shoulders,
 * and organic stepped mossy/grassy verge banks on both sides.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_postroad_rutted_cobble_verge';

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
    sum += periodicNoise2D(x * freqX * f, (z / D) * pZ, pZ, seed + i * 47) * amp;
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Western Post Road Rutted Cobbles & Mossy Verge',
  category: 'biome_wonder',
  biome: 'steppe_grassland',
  tags: Object.freeze(['W-DRY', 'ground_surface', 'strip_z', 'post_road', 'cobblestone', 'verge']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'wilderness_biome',
  subZone: 'post_road',
  seamlessMode: 'strip_z',
  zone: 'trade_route',
  biome: 'steppe_grassland',
  roadGrade: 'post',
  datumY: DATUM_Y,
  roughnessRange: Object.freeze([0.74, 0.96]),
  wetnessZones: Object.freeze(['wheel_rut_left', 'wheel_rut_right', 'cobble_seams']),
  grassAllowedMask: 'verge_banks_x0_17_x63_79',
  pbrBakeReady: true,
});


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_postroad_rutted_cobble_verge",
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
    "post"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "W9N",
    "W9E",
    "W9N",
    "W9W"
  ],
  "semanticMaterials": [
    "foliage",
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    250
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 9
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Rich quantized material painters for multi-tone Teardown-grade surface craft
  const loamDarkFn = paint('plaster', 0x3f3124, { variance: 0.08 });
  const loamMidFn = paint('plaster', 0x52402f, { variance: 0.09 });
  const mudDarkFn = paint('plaster', 0x3b2d22, { variance: 0.08 });
  const mudWetFn = paint('plaster', 0x48382a, { variance: 0.09 });
  const gravelWarmFn = paint('glaze', 0x7b7162, { variance: 0.1 });
  const gravelCoolFn = paint('glaze', 0x67635c, { variance: 0.1 });

  const limestoneLightFn = paint('ashlar', 0xa89f8d, { plane: 'xz', blockW: 6, blockD: 5, mortar: false, variance: 0.09 });
  const limestoneMidFn = paint('ashlar', 0x8f8778, { plane: 'xz', blockW: 6, blockD: 5, mortar: false, variance: 0.09 });
  const graniteLightFn = paint('ashlar', 0x93948f, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.09 });
  const graniteDarkFn = paint('ashlar', 0x5d5e5a, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.09 });
  const cobbleOchreFn = paint('ashlar', 0x8a7961, { plane: 'xz', blockW: 5, blockD: 6, mortar: false, variance: 0.09 });

  const turfDarkFn = paint('thatch', 0x466d2d, { variance: 0.1 });
  const turfMidFn = paint('thatch', 0x598537, { variance: 0.1 });
  const turfDryFn = paint('thatch', 0x6f8b3c, { variance: 0.1 });
  const mossDeepFn = paint('thatch', 0x3d662e, { variance: 0.09 });
  const mossBrightFn = paint('thatch', 0x669b3d, { variance: 0.09 });
  const cloverFn = paint('thatch', 0x72a549, { variance: 0.09 });

  const heightMap = new Int16Array(W * D);

  // Subtle periodic cobble course evaluation (10 courses along Z = 8 voxels/course -> 16 half-courses of 5 = 80)
  const COURSE_COUNT_Z = 16; // 80 / 16 = 5 voxels per course
  const COURSE_D = D / COURSE_COUNT_Z;

  for (let z = 0; z < D; z += 1) {
    const t = (TWO_PI * z) / D;
    // Gentle periodic S-sway along Z so z=0 and z=79 wrap seamlessly
    const sway = Math.sin(t) * 1.6 + Math.sin(t * 2 + 0.8) * 0.55;
    const widthWave = Math.sin(t + 1.4) * 0.9;

    const roadLeft = 18 + sway - widthWave * 0.5;
    const roadRight = 62 + sway + widthWave * 0.5;
    const rutLeftX = 28 + sway * 0.85;
    const rutRightX = 52 + sway * 0.85;

    for (let x = 0; x < W; x += 1) {
      const distRoadCenter = x - (40 + sway);
      const halfRoadW = (roadRight - roadLeft) * 0.5;
      const onCarriageway = x >= roadLeft && x <= roadRight;

      const dRutL = Math.abs(x - rutLeftX);
      const dRutR = Math.abs(x - rutRightX);
      const rutFactorL = Math.exp(-(dRutL * dRutL) / 14.5);
      const rutFactorR = Math.exp(-(dRutR * dRutR) / 14.5);
      const rutDepth = (rutFactorL + rutFactorR) * 2.15;

      // Subtle stone crown in center of post road
      const crown = onCarriageway ? (1 - Math.pow(distRoadCenter / Math.max(1, halfRoadW), 2)) * 1.15 : 0;

      // Verge bank rise outside carriageway edges
      const outLeft = Math.max(0, roadLeft - x);
      const outRight = Math.max(0, x - roadRight);
      const outDist = Math.max(outLeft, outRight);
      const vergeMask = clamp((outDist - 1.2) / 12.5, 0, 1);
      const vergeStep = smooth(vergeMask);

      const macroN = periodicFbm2D(x, z, 0.055, 4, 8101, 3);
      const microN = periodicFbm2D(x, z, 0.22, 16, 8137, 2);
      const bankRise = vergeStep * (2.6 + (macroN - 0.42) * 3.1);

      // Broken cobble course relief
      const warpX = (periodicFbm2D(x, z, 0.11, 8, 8161, 2) - 0.5) * 1.8;
      const warpZ = (periodicFbm2D(x, z, 0.11, 8, 8179, 2) - 0.5) * 1.1;
      const wz = mod(z + warpZ, D);
      const courseIdx = Math.floor(wz / COURSE_D);
      const courseLocalZ = wz - courseIdx * COURSE_D;
      const stagger = (courseIdx & 1) * 3.0;
      const wx = x + warpX + stagger;
      const stoneIdx = Math.floor(wx / 6.0);
      const stoneLocalX = wx - stoneIdx * 6.0;
      const stoneHash = hash2i(stoneIdx, courseIdx, 8209);
      const stoneBroken = hash2i(stoneIdx + 11, courseIdx + 5, 8221) < 0.14;
      const isSeam = courseLocalZ < 0.85 || courseLocalZ > COURSE_D - 0.7 || stoneLocalX < 0.85 || stoneLocalX > 5.25;

      let rawY = DATUM_Y + crown - rutDepth + bankRise + (microN - 0.5) * 0.9;
      if (onCarriageway && !isSeam && !stoneBroken && rutFactorL < 0.65 && rutFactorR < 0.65) {
        rawY += (stoneHash - 0.35) * 0.95;
      } else if (onCarriageway && isSeam) {
        rawY -= 0.45;
      }

      // Clump bumps on verge banks
      const clumpN = periodicFbm2D(x, z, 0.18, 12, 8263, 2);
      if (outDist > 3.5 && clumpN > 0.69) {
        rawY += 1.0;
      }

      const top = clamp(Math.round(rawY), 3, 12);
      heightMap[z * W + x] = top;

      for (let y = 0; y <= top; y += 1) {
        if (y < top - 1) {
          const subN = periodicFbm2D(x, z, 0.14, 8, 8291, 2);
          g.set(x, y, z, subN > 0.52 ? loamMidFn(x, y, z) : loamDarkFn(x, y, z), 'earth');
          continue;
        }

        if (y === top - 1) {
          if (onCarriageway) {
            g.set(x, y, z, gravelCoolFn(x, y, z), 'gravel');
          } else {
            g.set(x, y, z, loamMidFn(x, y, z), 'earth');
          }
          continue;
        }

        // Top visible surface layer
        const inDeepRut = rutFactorL > 0.52 || rutFactorR > 0.52;
        const gravelNoise = periodicFbm2D(x, z, 0.32, 20, 8317, 2);
        const onShoulder = !onCarriageway && outDist <= 3.6 + (macroN - 0.5) * 2.2;

        if (onCarriageway) {
          if (inDeepRut) {
            // Twin mud-gravel wagon wheel ruts with occasional crushed stone
            if (gravelNoise > 0.72) {
              g.set(x, y, z, gravelWarmFn(x, y, z), 'gravel');
            } else if (gravelNoise > 0.55) {
              g.set(x, y, z, gravelCoolFn(x, y, z), 'gravel');
            } else if (microN > 0.48) {
              g.set(x, y, z, mudWetFn(x, y, z), 'mud');
            } else {
              g.set(x, y, z, mudDarkFn(x, y, z), 'mud');
            }
          } else if (stoneBroken) {
            if (gravelNoise > 0.56) {
              g.set(x, y, z, gravelWarmFn(x, y, z), 'gravel');
            } else {
              g.set(x, y, z, loamMidFn(x, y, z), 'earth');
            }
          } else if (isSeam) {
            // Earth or mossy seam between cobbles, more moss near outer edges
            const edgeBias = clamp(Math.abs(distRoadCenter) / Math.max(1, halfRoadW), 0, 1);
            if (microN < 0.25 + edgeBias * 0.42) {
              g.set(x, y, z, mossDeepFn(x, y, z), 'moss');
            } else {
              g.set(x, y, z, loamDarkFn(x, y, z), 'earth');
            }
          } else {
            // Multi-tone limestone and granite cobble courses
            if (stoneHash < 0.22) {
              g.set(x, y, z, limestoneLightFn(x, y, z), 'stone');
            } else if (stoneHash < 0.44) {
              g.set(x, y, z, limestoneMidFn(x, y, z), 'stone');
            } else if (stoneHash < 0.66) {
              g.set(x, y, z, graniteLightFn(x, y, z), 'stone');
            } else if (stoneHash < 0.84) {
              g.set(x, y, z, graniteDarkFn(x, y, z), 'stone');
            } else {
              g.set(x, y, z, cobbleOchreFn(x, y, z), 'stone');
            }
          }
        } else if (onShoulder) {
          // Crushed gravel road shoulder bleeding into turf
          if (gravelNoise > 0.62) {
            g.set(x, y, z, gravelWarmFn(x, y, z), 'gravel');
          } else if (gravelNoise > 0.34) {
            g.set(x, y, z, gravelCoolFn(x, y, z), 'gravel');
          } else if (macroN > 0.54) {
            g.set(x, y, z, mossDeepFn(x, y, z), 'moss');
          } else {
            g.set(x, y, z, loamMidFn(x, y, z), 'earth');
          }
        } else {
          // Organic stepped mossy/grassy verge banks on both sides
          const mossPatch = periodicFbm2D(x, z, 0.14, 10, 8353, 2);
          if (clumpN > 0.72) {
            g.set(x, y, z, cloverFn(x, y, z), 'foliage');
          } else if (mossPatch > 0.62) {
            g.set(x, y, z, mossBrightFn(x, y, z), 'moss');
          } else if (mossPatch > 0.46) {
            g.set(x, y, z, mossDeepFn(x, y, z), 'moss');
          } else if (microN > 0.64) {
            g.set(x, y, z, turfDryFn(x, y, z), 'grass');
          } else if (microN > 0.32) {
            g.set(x, y, z, turfMidFn(x, y, z), 'grass');
          } else {
            g.set(x, y, z, turfDarkFn(x, y, z), 'grass');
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
