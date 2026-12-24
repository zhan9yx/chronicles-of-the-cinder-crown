import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_greenbelt_treepit_verge';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  title: 'Urban Greenbelt Tree-Pit, Carved Edging & Mossy Verge',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'greenbelt_planter',
  seamlessMode: 'strip_z',
  zone: 'market',
  biome: 'urban_capital',
  roadGrade: 'commercial',
  datumY: 6,
  roughnessRange: Object.freeze([0.74, 0.96]),
  wetnessZones: Object.freeze(['planter_soil_hollow', 'treepit_mulch_recess', 'curb_base_gutter']),
  grassAllowedMask: 'verge_soil_and_clover_cushions',
  pbrBakeReady: true,
});

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, h) {
  return arr[Math.min(arr.length - 1, Math.floor(h * arr.length))];
}

function periodicWave(z, period, phase = 0) {
  return Math.sin((2 * Math.PI * (z + phase)) / period);
}

const GUTTER_STONE = [0x6e6f6b, 0x646562, 0x767570, 0x5d5e5b, 0x7e7b74];
const GUTTER_SILT = [0x3d3a34, 0x46423a, 0x35322c];
const CURB_STONE = [0xb6ad9c, 0xaca392, 0xc0b6a3, 0xa29988, 0xc8bfa9, 0x999080];
const CURB_BEVEL = [0xcfc6b2, 0xc4baa6, 0xbab09c, 0xd6cdb9];
const CURB_MORTAR = [0x58534a, 0x4f4a41, 0x625c52];
const SIDEWALK_STONE = [0xc7beab, 0xbdb3a0, 0xd1c8b6, 0xb4aa97, 0xc9c0ae];
const HUMUS_SOIL = [0x3c2e22, 0x34271c, 0x463628, 0x2e2218, 0x4f3d2d, 0x423325];
const BARK_MULCH = [0x5a3a25, 0x68432b, 0x4d311f, 0x734b31, 0x543622, 0x623f28];
const CLOVER_MOSS = [0x456333, 0x4f6f39, 0x3a562a, 0x5b7c42, 0x3f5d2f, 0x648649];
const MOSS_DARK = [0x2f4722, 0x354f26, 0x2a3f1e];
const STEPPING_STONE = [0x8e8c83, 0x99968c, 0x828077, 0xa3a095, 0x797870];
const PIT_COPING = [0xb8afa0, 0xafa696, 0xc2b9a9, 0xa59c8d, 0xcbc2b1, 0x9b9384];
const PIT_CORNER = [0xc9c0ae, 0xbfb5a3, 0xb2a896, 0xd2c9b7];
const PEBBLE_TONES = [0x7e7a72, 0x8f887d, 0x6d6962, 0x9b9488];
const LEAF_LITTER = [0x7d5c32, 0x8c6738, 0x694d29];
const SUBBASE_STONE = [0x4f4b44, 0x56524b, 0x47433c];

const ashlarPaint = paint('ashlar', 0xb6ad9c, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.08 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_greenbelt_treepit_verge",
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
    "tree_pit",
    "greenbelt"
  ],
  "grades": [
    "ceremonial",
    "commercial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "U23N",
    "U23E",
    "U23N",
    "U23W"
  ],
  "semanticMaterials": [
    "ashlar",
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
  "layerIndex": 23
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Periodic stepping stones along Z (period 80, exact wrap at z=0/79)
  const stepStones = [
    { cx: 20, cz: 10, rx: 4.5, rz: 4.2 },
    { cx: 58, cz: 14, rx: 4.2, rz: 4.0 },
    { cx: 21, cz: 68, rx: 4.6, rz: 4.2 },
    { cx: 59, cz: 66, rx: 4.3, rz: 4.1 },
    { cx: 40, cz: 8, rx: 4.4, rz: 3.8 },
    { cx: 40, cz: 72, rx: 4.4, rz: 3.8 },
  ];

  // Tree pit collar centered around x=40, z=40 (spans 26..53 inclusive => width 28)
  const pitMinX = 26;
  const pitMaxX = 53;
  const pitMinZ = 26;
  const pitMaxZ = 53;
  const pitInnerMinX = 30;
  const pitInnerMaxX = 49;
  const pitInnerMinZ = 30;
  const pitInnerMaxZ = 49;

  for (let z = 0; z < D; z++) {
    const wz = wrap(z, D);
    for (let x = 0; x < W; x++) {
      let topY = 6;
      let topCol = HUMUS_SOIL[0];
      let topMat = 'soil';

      const hFine = hash2(x, wz, 101);
      const hMed = hash2(Math.floor(x / 2), Math.floor(wz / 2), 211);
      const hClump = hash2(Math.floor(x / 4), Math.floor(wz / 4), 307);

      // Periodic noise field seamless along Z (exact period 80)
      const zField =
        0.45 * periodicWave(wz, 80, x * 2.1) +
        0.35 * periodicWave(wz, 40, -x * 1.7 + 7) +
        0.20 * periodicWave(wz, 16, x * 3.3);
      const xEdgeWave = Math.sin(x * 0.24 + periodicWave(wz, 20) * 0.9);

      if (x <= 5) {
        // Street-side granite gutter apron (low datum y=5)
        const courseZ = Math.floor(wz / 10);
        const shift = (courseZ & 1) * 3;
        const seamZ = wz % 10 === 0;
        const seamX = (x + shift) % 6 === 0 && x > 0;
        if (seamZ || seamX) {
          topY = 4;
          topCol = pick(GUTTER_SILT, hFine);
          topMat = 'mortar';
        } else {
          topY = x === 5 ? 5 : 5;
          const stoneHash = hash2(Math.floor((x + shift) / 6), courseZ, 401);
          topCol = pick(GUTTER_STONE, stoneHash * 0.75 + hFine * 0.25);
          topMat = 'stone';
          if (x === 5 && hMed > 0.68) {
            topCol = pick(MOSS_DARK, hFine);
            topMat = 'moss';
          }
        }
      } else if (x >= 6 && x <= 12) {
        // Street-side carved stone planter curb (staggered coping blocks, period 16)
        const blockLen = 16;
        const courseIdx = Math.floor(wz / blockLen);
        const isJoint = wz % blockLen === 0;
        const blockH = hash2(1, courseIdx, 503);
        if (isJoint) {
          topY = 8;
          topCol = pick(CURB_MORTAR, hFine);
          topMat = 'mortar';
        } else if (x === 6 || x === 12) {
          // Chamfered outer/inner drip bevel
          topY = 9;
          topCol = pick(CURB_BEVEL, blockH * 0.6 + hFine * 0.4);
          topMat = 'limestone';
          if (x === 12 && zField > 0.35 && hFine > 0.62) {
            topCol = pick(CLOVER_MOSS, hFine);
            topMat = 'moss';
          }
        } else {
          topY = 10;
          topCol = pick(CURB_STONE, blockH * 0.7 + hFine * 0.3);
          topMat = 'limestone';
          // Subtle carved longitudinal groove on inner curb crown
          if (x === 9 && wz % blockLen >= 3 && wz % blockLen <= blockLen - 4) {
            topY = 9;
            topCol = ashlarPaint(x, topY, wz);
            topMat = 'ashlar';
          }
        }
      } else if (x >= 67 && x <= 73) {
        // Sidewalk-side carved stone planter curb (staggered half-phase vs street curb)
        const blockLen = 16;
        const sz = wrap(wz + 8, D);
        const courseIdx = Math.floor(sz / blockLen);
        const isJoint = sz % blockLen === 0;
        const blockH = hash2(2, courseIdx, 607);
        if (isJoint) {
          topY = 8;
          topCol = pick(CURB_MORTAR, hFine);
          topMat = 'mortar';
        } else if (x === 67 || x === 73) {
          topY = 9;
          topCol = pick(CURB_BEVEL, blockH * 0.6 + hFine * 0.4);
          topMat = 'limestone';
          if (x === 67 && zField < -0.25 && hFine > 0.6) {
            topCol = pick(CLOVER_MOSS, hFine);
            topMat = 'moss';
          }
        } else {
          topY = 10;
          topCol = pick(CURB_STONE, blockH * 0.7 + hFine * 0.3);
          topMat = 'limestone';
          if (x === 70 && sz % blockLen >= 3 && sz % blockLen <= blockLen - 4) {
            topY = 9;
            topCol = ashlarPaint(x, topY, wz);
            topMat = 'ashlar';
          }
        }
      } else if (x >= 74) {
        // Sidewalk-side dressed limestone flagstone edge
        const courseZ = Math.floor(wz / 10);
        const shift = (courseZ & 1) * 4;
        const seamZ = wz % 10 === 0;
        const seamX = (x + shift) % 8 === 0 && x > 74;
        if (seamZ || seamX) {
          topY = 5;
          topCol = pick(CURB_MORTAR, hFine);
          topMat = 'mortar';
        } else {
          topY = 6;
          const flagH = hash2(Math.floor((x + shift) / 8), courseZ, 709);
          topCol = pick(SIDEWALK_STONE, flagH * 0.75 + hFine * 0.25);
          topMat = 'limestone';
        }
      } else {
        // Greenbelt planter interior (x = 13..66)
        const inPitOuter = x >= pitMinX && x <= pitMaxX && wz >= pitMinZ && wz <= pitMaxZ;
        const inPitInner = x >= pitInnerMinX && x <= pitInnerMaxX && wz >= pitInnerMinZ && wz <= pitInnerMaxZ;

        if (inPitInner) {
          // Recessed mulched tree pit centered around (39.5, 39.5)
          const dx = x - 39.5;
          const dz = wz - 39.5;
          const r = Math.hypot(dx, dz);
          const rootPad = r <= 3.6;
          const cornerDist = Math.min(
            x - pitInnerMinX,
            pitInnerMaxX - x,
            wz - pitInnerMinZ,
            pitInnerMaxZ - wz
          );

          if (rootPad) {
            topY = r <= 1.8 ? 6 : 5;
            topCol = pick(HUMUS_SOIL, hFine);
            topMat = 'soil';
            if (hFine > 0.78) {
              topCol = pick(PEBBLE_TONES, hMed);
              topMat = 'stone';
            }
          } else {
            topY = cornerDist === 0 ? 5 : 4;
            if (r > 7.5 && hMed > 0.55) topY = 5;
            if (hClump > 0.32) {
              topCol = pick(BARK_MULCH, hFine);
              topMat = 'mulch';
            } else {
              topCol = pick(HUMUS_SOIL, hFine);
              topMat = 'soil';
            }
            // Inner collar moss flecks and micro-pebbles
            if (cornerDist <= 1 && hMed > 0.62) {
              topCol = pick(MOSS_DARK, hFine);
              topMat = 'moss';
            } else if (hFine > 0.93) {
              topCol = pick(LEAF_LITTER, hMed);
              topMat = 'mulch';
            }
          }
        } else if (inPitOuter) {
          // Square carved stone tree-pit surround collar (4 voxels thick)
          const distEdge = Math.min(
            x - pitMinX,
            pitMaxX - x,
            wz - pitMinZ,
            pitMaxZ - wz
          );
          const isCornerPlinth =
            (x <= pitMinX + 4 || x >= pitMaxX - 4) &&
            (wz <= pitMinZ + 4 || wz >= pitMaxZ - 4);
          const isJoint =
            ((x === 33 || x === 39 || x === 46) && (wz <= pitInnerMinZ - 1 || wz >= pitInnerMaxZ + 1)) ||
            ((wz === 33 || wz === 39 || wz === 46) && (x <= pitInnerMinX - 1 || x >= pitInnerMaxX + 1)) ||
            ((x === pitMinX + 4 || x === pitMaxX - 4) && (wz <= pitMinZ + 3 || wz >= pitMaxZ - 3)) ||
            ((wz === pitMinZ + 4 || wz === pitMaxZ - 4) && (x <= pitMinX + 3 || x >= pitMaxX - 3));

          if (isCornerPlinth) {
            if (distEdge === 0) {
              topY = 10;
              topCol = pick(PIT_CORNER, hFine * 0.5 + 0.3);
              topMat = 'limestone';
            } else if (x === pitMinX + 2 || x === pitMaxX - 2 || wz === pitMinZ + 2 || wz === pitMaxZ - 2) {
              topY = 11;
              topCol = pick(PIT_CORNER, hMed * 0.6 + hFine * 0.4);
              topMat = 'limestone';
            } else {
              topY = 10;
              topCol = pick(CURB_BEVEL, hFine);
              topMat = 'limestone';
            }
          } else if (isJoint) {
            topY = 8;
            topCol = pick(CURB_MORTAR, hFine);
            topMat = 'mortar';
          } else if (distEdge === 0) {
            topY = 9;
            topCol = pick(CURB_BEVEL, hFine);
            topMat = 'limestone';
            if (hMed > 0.72) {
              topCol = pick(CLOVER_MOSS, hFine);
              topMat = 'moss';
            }
          } else if (distEdge === 3) {
            topY = 8;
            topCol = pick(PIT_COPING, hFine);
            topMat = 'limestone';
          } else {
            topY = 10;
            topCol = pick(PIT_COPING, hash2(Math.floor(x / 6), Math.floor(wz / 6), 811) * 0.7 + hFine * 0.3);
            topMat = 'ashlar';
          }
        } else {
          // Soil, bark mulch, tufted clover/moss cushions, and stepping stones
          let onStepping = false;
          for (let i = 0; i < stepStones.length; i++) {
            const s = stepStones[i];
            const ddz = Math.min(Math.abs(wz - s.cz), D - Math.abs(wz - s.cz));
            const nd = Math.hypot((x - s.cx) / s.rx, ddz / s.rz);
            if (nd <= 1.0) {
              onStepping = true;
              topY = nd <= 0.78 ? 7 : 6;
              topCol = pick(STEPPING_STONE, hash2(i, 9, 907) * 0.6 + hFine * 0.4);
              topMat = 'slate';
              if (nd > 0.85 && hFine > 0.6) {
                topCol = pick(CLOVER_MOSS, hMed);
                topMat = 'moss';
              }
              break;
            }
          }

          if (!onStepping) {
            const nearCurb = x <= 16 || x >= 63;
            const mossScore = zField * 0.55 + xEdgeWave * 0.25 + (nearCurb ? 0.32 : 0) + (hClump - 0.5) * 0.4;
            if (mossScore > 0.24) {
              // Tufted clover/moss cushion
              topY = mossScore > 0.62 ? 8 : 7;
              topCol = pick(mossScore > 0.5 ? CLOVER_MOSS : MOSS_DARK, hFine);
              topMat = 'moss';
              if (hFine > 0.86) {
                topCol = pick(CLOVER_MOSS, 0.9);
                topMat = 'foliage';
              }
            } else if (mossScore < -0.18 || hMed > 0.56) {
              topY = 6;
              topCol = pick(BARK_MULCH, hFine);
              topMat = 'mulch';
              if (hFine > 0.94) {
                topCol = pick(PEBBLE_TONES, hMed);
                topMat = 'stone';
              }
            } else {
              topY = hClump > 0.65 ? 7 : 6;
              topCol = pick(HUMUS_SOIL, hFine);
              topMat = 'soil';
              if (hFine > 0.92) {
                topCol = pick(LEAF_LITTER, hMed);
                topMat = 'mulch';
              }
            }
          }
        }
      }

      // Fill solid column y = 0..topY (zero hollow undersides)
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          g.set(x, y, wz, topCol, topMat);
        } else if (y === topY - 1 && topY >= 8 && (topMat === 'limestone' || topMat === 'ashlar')) {
          g.set(x, y, wz, pick(CURB_STONE, hFine * 0.5 + 0.1), 'stone');
        } else if (y >= 4) {
          const underMat = topMat === 'moss' || topMat === 'mulch' || topMat === 'foliage' ? 'soil' : 'stone';
          const underCol = underMat === 'soil' ? pick(HUMUS_SOIL, hMed) : pick(SUBBASE_STONE, hMed);
          g.set(x, y, wz, underCol, underMat);
        } else {
          g.set(x, y, wz, pick(SUBBASE_STONE, hash2(x, wz + y * 3, 991)), 'stone');
        }
      }
    }
  }

  // Carved corner reveal accents on the tree-pit collar
  strand(g, [[27, 10, 27], [30, 10, 27]], 0xc9c0ae, 0, 'limestone');
  strand(g, [[49, 10, 27], [52, 10, 27]], 0xc9c0ae, 0, 'limestone');
  strand(g, [[27, 10, 52], [30, 10, 52]], 0xc9c0ae, 0, 'limestone');
  strand(g, [[49, 10, 52], [52, 10, 52]], 0xc9c0ae, 0, 'limestone');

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
