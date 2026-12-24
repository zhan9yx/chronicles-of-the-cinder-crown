import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_building_colonnade_threshold';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const DATUM_Y = 6;

const FLUID_CONTAINERS = Object.freeze([]);
const FLUID_SOURCES = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Building Frontage Colonnade Plinth & Threshold Apron',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: FLUID_CONTAINERS,
  fluidSources: FLUID_SOURCES,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'building_apron',
  seamlessMode: 'strip_z',
  zone: 'inner_city',
  biome: 'urban_capital',
  roadGrade: 'commercial',
  datumY: DATUM_Y,
  roughnessRange: Object.freeze([0.52, 0.90]),
  wetnessZones: Object.freeze([
    Object.freeze({ kind: 'drain_gutter', xMin: 25, xMax: 28, dampness: 0.48 }),
    Object.freeze({ kind: 'plinth_moss_edge', xMin: 45, xMax: 58, dampness: 0.25 }),
  ]),
  grassAllowedMask: 'joints_and_plinth_edges',
  pbrBakeReady: true,
});

function hash2(a, b, seed = 101) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function wrapZ(z) {
  return ((z % D) + D) % D;
}

function wrapDistZ(z, cz) {
  const dz = Math.abs(wrapZ(z) - wrapZ(cz));
  return Math.min(dz, D - dz);
}

const SIDEWALK_PAL = Object.freeze([
  0x8b867d, 0x948e84, 0x807b72, 0x9b958a,
  0x77736b, 0x8f8a81, 0x847e75, 0xa19a8f,
]);

const MORTAR_PAL = Object.freeze([
  0x4c4841, 0x45413b, 0x555049, 0x3e3b35,
]);

const DRAIN_PAL = Object.freeze([
  0x57544f, 0x4d4b47, 0x615d57, 0x43413d, 0x3a3936,
]);

const IRON_PAL = Object.freeze([
  0x2c3036, 0x343940, 0x25282e, 0x3f434a, 0x473930,
]);

const STEP_PAL = Object.freeze([
  0xc9bfaa, 0xc1b6a0, 0xd1c7b3, 0xb7ac96,
  0xd7cebb, 0xafa48f, 0xc6bba5,
]);

const ASHLAR_PAL = Object.freeze([
  0xb9ae99, 0xc2b7a2, 0xaea38e, 0xcbc0ab,
  0xa59a86, 0xb4a994, 0x9c917e,
]);

const PLINTH_PAL = Object.freeze([
  0x9d9484, 0xa89f8e, 0x908778, 0xb2a896,
  0x857d6f, 0x9a9181,
]);

const MOSS_PAL = Object.freeze([
  0x455f31, 0x506c38, 0x395029, 0x5b7640, 0x4c6635,
]);

const LEAF_PAL = Object.freeze([
  0x9c5525, 0xb56a2b, 0x7e421d, 0xc48636, 0x8d4c22, 0x6d3b1e,
]);

const CORE_STONE_COL = 0x524d46;


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_building_colonnade_threshold",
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
    "frontage",
    "sidewalk"
  ],
  "grades": [
    "ceremonial",
    "commercial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "U14N",
    "U14E",
    "U14N",
    "U14W"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "iron",
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    350
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 14
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Subtle Z-periodic painters for material richness on vertical risers
  const paintAshlar = paint('ashlar', 0xb6ab96, { plane: 'xz', blockW: 12, blockD: 16, mortar: false, variance: 0.05 });
  const paintSidewalk = paint('ashlar', 0x8b867d, { plane: 'xz', blockW: 8, blockD: 10, mortar: false, variance: 0.05 });

  // Colonnade plinth centers periodic along Z
  const plinthCentersZ = [20, 60];

  // Height and top surface maps
  const topY = new Int16Array(W * D);
  const topCol = new Uint32Array(W * D);
  const topMat = new Array(W * D);

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      let h = DATUM_Y;
      let col = SIDEWALK_PAL[0];
      let mat = 'stone';

      if (x <= 24) {
        // Sidewalk flagstones: staggered 8x10 courses wrapping modulo 80 along Z
        const rowZ = Math.floor(z / 10);
        const shiftX = (rowZ & 1) * 4;
        const sx = x + shiftX;
        const colX = Math.floor(sx / 8);
        const inJointZ = (z % 10) === 0;
        const inJointX = (sx % 8) === 0;
        const isEdgeCurb = x === 24;
        const rh = hash2(colX, rowZ, 11);

        if (isEdgeCurb) {
          // Dressed curb edge stone bordering the recessed drain lip
          const curbIdx = Math.floor(z / 16);
          const ch = hash2(curbIdx, 24, 19);
          h = 6;
          col = (z % 16 === 0) ? MORTAR_PAL[0] : STEP_PAL[Math.min(STEP_PAL.length - 1, Math.floor(ch * 4) + 1)];
          mat = (z % 16 === 0) ? 'mortar' : 'stone';
          if (ch > 0.72 && (z % 16) > 2 && (z % 16) < 14) {
            col = SIDEWALK_PAL[Math.min(SIDEWALK_PAL.length - 1, Math.floor(ch * SIDEWALK_PAL.length))];
          }
        } else if (inJointZ || inJointX) {
          h = 5;
          const mh = hash2(x, z, 23);
          col = MORTAR_PAL[Math.min(MORTAR_PAL.length - 1, Math.floor(mh * MORTAR_PAL.length))];
          mat = 'mortar';
          // Occasional sidewalk joint moss near the drain side
          if (x >= 16 && mh > 0.74) {
            col = MOSS_PAL[Math.min(MOSS_PAL.length - 1, Math.floor(hash2(x, z, 29) * MOSS_PAL.length))];
            mat = 'moss';
          }
        } else {
          h = 6;
          const palIdx = Math.floor(rh * SIDEWALK_PAL.length);
          col = (hash2(x, z, 31) > 0.65) ? paintSidewalk(x, h, z) : SIDEWALK_PAL[palIdx];
          mat = 'flagstone';
          // Subtle micro-wear at flagstone corners
          if (((z % 10) === 1 || (sx % 8) === 1) && hash2(x, z, 37) > 0.78) {
            col = SIDEWALK_PAL[4];
          }
        }
      } else if (x >= 25 && x <= 28) {
        // Recessed drain lip / gutter channel (x=25..28)
        const isGrate = (z >= 16 && z <= 23) || (z >= 56 && z <= 63);
        const dh = hash2(x, z, 41);
        if (x === 25 || x === 28) {
          h = 5;
          col = DRAIN_PAL[Math.min(3, Math.floor(dh * 3))];
          mat = 'stone';
        } else {
          // Channel bed recessed at y=4 (solid base underneath y=0..4)
          if (isGrate && (z % 2 === 0 || x === 26)) {
            h = 5;
            const ih = hash2(x, z, 43);
            col = IRON_PAL[Math.min(IRON_PAL.length - 1, Math.floor(ih * IRON_PAL.length))];
            mat = 'iron';
          } else {
            h = 4;
            col = DRAIN_PAL[Math.min(DRAIN_PAL.length - 1, Math.floor(dh * 3) + 2)];
            mat = 'drain_stone';
          }
        }
      } else if (x >= 29 && x <= 42) {
        // Worn wide limestone threshold steps stepping up y=7..9
        let stepIdx = 0;
        let treadX = 0;
        if (x <= 33) {
          stepIdx = 0;
          treadX = x - 29;
          h = 7;
        } else if (x <= 38) {
          stepIdx = 1;
          treadX = x - 34;
          h = 8;
        } else {
          stepIdx = 2;
          treadX = x - 39;
          h = 9;
        }
        const blockLenZ = stepIdx === 1 ? 16 : 20;
        const blockOffZ = stepIdx * 8;
        const sz = wrapZ(z + blockOffZ);
        const blockIdx = Math.floor(sz / blockLenZ);
        const inSeamZ = (sz % blockLenZ) === 0;
        const bh = hash2(blockIdx, stepIdx, 53);

        if (inSeamZ) {
          h -= 1;
          col = MORTAR_PAL[Math.min(MORTAR_PAL.length - 1, Math.floor(hash2(x, z, 59) * MORTAR_PAL.length))];
          mat = 'mortar';
        } else {
          col = STEP_PAL[Math.min(STEP_PAL.length - 1, Math.floor(bh * STEP_PAL.length))];
          mat = 'limestone';
          // Foot-worn pale polish in the center approach lanes (aligned with plinth gap z=0, z=40)
          const wearA = wrapDistZ(z, 40);
          const wearB = wrapDistZ(z, 0);
          const wearDist = Math.min(wearA, wearB);
          if (wearDist < 10 && treadX <= 2) {
            col = STEP_PAL[4]; // sun-bleached worn nosing
          } else if (treadX === 0) {
            // Crisp highlight nosing on leading edge of each step
            col = STEP_PAL[2];
          }
          // Subtle recessed scuff along mid tread
          if (wearDist < 6 && treadX === 2 && hash2(x, z, 61) > 0.72) {
            col = STEP_PAL[5];
          }
        }
      } else {
        // Recessed colonnade ashlar slabs (x=43..79, y~10)
        const rowZ = Math.floor(z / 16);
        const shiftX = (rowZ & 1) * 6;
        const sx = (x - 43) + shiftX;
        const colX = Math.floor(sx / 12);
        const inJointZ = (z % 16) === 0;
        const inJointX = (sx % 12) === 0 && x > 43;
        const ah = hash2(colX, rowZ, 71);

        if (x === 43) {
          // Colonnade threshold drip-edge coping stone
          h = 10;
          col = (z % 20 === 0) ? MORTAR_PAL[1] : STEP_PAL[2];
          mat = (z % 20 === 0) ? 'mortar' : 'limestone';
        } else if (inJointZ || inJointX) {
          h = 9;
          const mh = hash2(x, z, 73);
          col = MORTAR_PAL[Math.min(MORTAR_PAL.length - 1, Math.floor(mh * MORTAR_PAL.length))];
          mat = 'mortar';
          if (x <= 58 && mh > 0.68) {
            col = MOSS_PAL[Math.min(MOSS_PAL.length - 1, Math.floor(hash2(x, z, 79) * MOSS_PAL.length))];
            mat = 'moss';
          }
        } else {
          h = 10;
          const usePainter = hash2(x, z, 83) > 0.6;
          col = usePainter ? paintAshlar(x, h, z) : ASHLAR_PAL[Math.min(ASHLAR_PAL.length - 1, Math.floor(ah * ASHLAR_PAL.length))];
          mat = 'ashlar';
          // Subtle colonnade interior shade deepening toward x=79
          if (x >= 68 && (colX + rowZ) % 2 === 0) {
            col = ASHLAR_PAL[6];
          } else if (x >= 72) {
            col = ASHLAR_PAL[4];
          }
        }
      }

      topY[idx] = h;
      topCol[idx] = col;
      topMat[idx] = mat;
    }
  }

  // Stamp square plinth-base pads on colonnade apron (x=46..56, z centered at 20 and 60)
  for (const cz of plinthCentersZ) {
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        const x = 51 + dx;
        const z = wrapZ(cz + dz);
        if (x < 43 || x >= W) continue;
        const idx = z * W + x;
        const cheb = Math.max(Math.abs(dx), Math.abs(dz));
        const ph = hash2(x, z, 97);

        if (cheb === 6) {
          // Plinth-edge moss apron creeping out onto the ashlar floor
          if (ph > 0.38) {
            topCol[idx] = MOSS_PAL[Math.min(MOSS_PAL.length - 1, Math.floor(hash2(x, z, 103) * MOSS_PAL.length))];
            topMat[idx] = 'moss';
          }
        } else if (cheb === 5) {
          // Outer stepped chamfer skirt at y=11
          topY[idx] = 11;
          topCol[idx] = ph > 0.72
            ? MOSS_PAL[Math.min(MOSS_PAL.length - 1, Math.floor(hash2(x, z, 107) * MOSS_PAL.length))]
            : PLINTH_PAL[Math.min(PLINTH_PAL.length - 1, Math.floor(ph * 4))];
          topMat[idx] = ph > 0.72 ? 'moss' : 'plinth_stone';
        } else if (cheb === 4) {
          // Mid plinth torus step at y=12
          topY[idx] = 12;
          topCol[idx] = PLINTH_PAL[Math.min(PLINTH_PAL.length - 1, Math.floor(ph * PLINTH_PAL.length))];
          topMat[idx] = 'plinth_stone';
        } else if (cheb === 3) {
          // Upper plinth pad rim at y=13
          topY[idx] = 13;
          topCol[idx] = PLINTH_PAL[3];
          topMat[idx] = 'plinth_stone';
        } else {
          // Recessed square seating bed for column shaft at y=12
          topY[idx] = 12;
          topCol[idx] = (cheb === 0) ? PLINTH_PAL[4] : PLINTH_PAL[5];
          topMat[idx] = 'plinth_stone';
        }
      }
    }
  }

  // Write solid filled base y=0..topY(x,z) for ALL 80x80 columns
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const h = topY[idx];
      const col = topCol[idx];
      const mat = topMat[idx];
      for (let y = 0; y < h; y++) {
        // Expose dressed risers along steps and plinth skirts instead of raw core
        if (y >= h - 2 && (x >= 29 && x <= 42 || x >= 44 && x <= 58)) {
          g.set(x, y, z, y === h - 1 ? col : STEP_PAL[5], mat === 'moss' ? 'stone' : mat);
        } else {
          g.set(x, y, z, CORE_STONE_COL, 'stone');
        }
      }
      g.set(x, h, z, col, mat);
    }
  }

  // Subtle carved iron corner tie-bars bridging the drain grates for architectural crispness
  for (const gz of [16, 23, 56, 63]) {
    strand(g, [[25, 5, gz], [28, 5, gz]], IRON_PAL[0], 0, 'iron');
  }

  // Scattered dry autumn leaves (deterministic clusters perched flush on top of solid columns)
  const leafSeeds = [
    [6, 12], [11, 14], [19, 8], [22, 27], [23, 41], [27, 13], [27, 34], [27, 68],
    [14, 52], [8, 69], [31, 19], [33, 48], [36, 62], [41, 25], [44, 12], [45, 29],
    [47, 51], [46, 68], [58, 17], [61, 22], [59, 64], [65, 36], [71, 7], [74, 53],
    [3, 38], [16, 74], [25, 50], [38, 10],
  ];
  for (let i = 0; i < leafSeeds.length; i++) {
    const [bx, bz] = leafSeeds[i];
    const count = 2 + Math.floor(hash2(bx, bz, 131) * 4);
    for (let k = 0; k < count; k++) {
      const lx = Math.max(0, Math.min(W - 1, bx + Math.round((hash2(i, k, 137) - 0.5) * 4)));
      const lz = wrapZ(bz + Math.round((hash2(i, k, 139) - 0.5) * 4));
      const baseH = topY[lz * W + lx];
      if (baseH >= 12) continue; // Keep column seat pads clear
      const lc = LEAF_PAL[Math.min(LEAF_PAL.length - 1, Math.floor(hash2(lx, lz, 149) * LEAF_PAL.length))];
      g.set(lx, baseH + 1, lz, lc, 'foliage');
    }
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: FLUID_CONTAINERS,
    fluidSources: FLUID_SOURCES,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
