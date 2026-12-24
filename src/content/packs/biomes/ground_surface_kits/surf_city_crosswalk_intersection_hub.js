import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_crosswalk_intersection_hub';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  title: '4-Way Street Intersection Crossing & Drainage Hub',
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
  subZone: 'intersection_hub',
  seamlessMode: 'hub_4way',
  zone: 'market',
  biome: 'urban_capital',
  roadGrade: 'commercial',
  datumY: 6,
  roughnessRange: Object.freeze([0.48, 0.86]),
  wetnessZones: Object.freeze(['catch_basin_drain', 'curb_gutter_edge']),
  grassAllowedMask: 'none',
  pbrBakeReady: true,
});

const GRANITE_CURB_PALETTE = [
  0x7a7e82, 0x868a8e, 0x6e7276, 0x92969a,
  0x74787c,
];
const SIDEWALK_PALETTE = [
  0x9a958b, 0xa49f95, 0x8f8a80, 0xaea89d,
  0x959086,
];
const LIMESTONE_BAR_PALETTE = [
  0xd5cec0, 0xddd6c9, 0xcbc4b6, 0xe3dcd0,
  0xd1cab9,
];
const FAN_COBBLE_PALETTE = [
  0x5f5d5a, 0x6a6763, 0x555350, 0x74706b,
  0x63605c, 0x6e6a65, 0x5a5855,
];
const JOINT_DARK = 0x3a3936;
const IRON_GRATE_PALETTE = [0x262b31, 0x31373f, 0x1e2227];
const BASIN_SILT = 0x2c2b28;
const SUBBASE_STONE = 0x353431;

function hash2Sym(a, b, seed = 313) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_crosswalk_intersection_hub",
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
    "crossing"
  ],
  "grades": [
    "ceremonial",
    "commercial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "hub_4way",
  "edgeCodes": [
    "U17",
    "U17",
    "U17",
    "U17"
  ],
  "semanticMaterials": [
    "ashlar",
    "iron",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 17
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Symmetric ashlar tint helper using only (u, v) = (min(ax,az), max(ax,az))
  const limestonePaint = paint('ashlar', 0xd6cfc2, { plane: 'xz', blockW: 4, blockD: 4, variance: 0.04 });

  for (let z = 0; z < D; z++) {
    const az = Math.abs(z - 39.5); // half-integer in [0.5 .. 39.5]
    for (let x = 0; x < W; x++) {
      const ax = Math.abs(x - 39.5); // half-integer in [0.5 .. 39.5]
      // Canonical 8-fold octant coordinates guarantee exact 4-way symmetry AND exact x=0/79, z=0/79 wrap
      const u = Math.min(ax, az);
      const v = Math.max(ax, az);
      const iu = Math.round(u - 0.5); // integer 0..39
      const iv = Math.round(v - 0.5); // integer 0..39
      const r = Math.hypot(ax, az);
      const manhattan = ax + az;

      let topY = 6;
      let col = FAN_COBBLE_PALETTE[0];
      let mat = 'cobble';

      if (v <= 4.5) {
        // Center recessed catch-basin & slotted dark iron grate at (40,40)
        const isFrame = v >= 3.5;
        const isCrossbar = (u <= 0.5);
        const isSlot = !isFrame && !isCrossbar && ((iu % 2) === 1);
        if (isFrame) {
          topY = 5;
          col = IRON_GRATE_PALETTE[(iu + iv) % IRON_GRATE_PALETTE.length];
          mat = 'iron';
        } else if (isSlot) {
          // Solid recessed dark silt/basin floor underneath slot (zero air gap for solidBaseErrors=0)
          topY = 4;
          col = BASIN_SILT;
          mat = 'stone';
        } else {
          topY = 5;
          col = IRON_GRATE_PALETTE[(iv + (isCrossbar ? 1 : 0)) % IRON_GRATE_PALETTE.length];
          mat = 'iron';
        }
      } else if (v <= 6.5) {
        // Dressed granite catch-basin collar frame
        const collarIdx = Math.floor(u / 3);
        const inCollarJoint = (iu === 3);
        topY = 6;
        if (inCollarJoint) {
          col = JOINT_DARK;
          mat = 'stone';
        } else {
          const cTone = hash2Sym(collarIdx, Math.floor(v), 41);
          col = GRANITE_CURB_PALETTE[Math.min(GRANITE_CURB_PALETTE.length - 1, Math.floor(cTone * GRANITE_CURB_PALETTE.length))];
          mat = 'granite';
        }
      } else if (manhattan >= 53) {
        // 4 corner mitered granite curb bands + raised corner sidewalk aprons
        if (manhattan <= 57.5) {
          // Diagonal mitered granite curb band
          const diagIdx = Math.floor((v - u) / 4);
          const inCurbJoint = Math.round(v - u) % 4 === 0 && manhattan > 54;
          topY = manhattan < 54.5 ? 7 : 8;
          if (inCurbJoint) {
            col = JOINT_DARK;
            mat = 'stone';
          } else {
            const kTone = hash2Sym(diagIdx, Math.floor(manhattan), 67);
            col = GRANITE_CURB_PALETTE[Math.min(GRANITE_CURB_PALETTE.length - 1, Math.floor(kTone * GRANITE_CURB_PALETTE.length))];
            mat = 'granite';
          }
        } else {
          // Corner sidewalk flagstone plaza behind mitered curb
          const sRow = Math.floor(iv / 5);
          const sCol = Math.floor(iu / 5);
          const inJoint = (iu % 5 === 0) || (iv % 5 === 0);
          topY = 8;
          if (inJoint) {
            topY = 7;
            col = JOINT_DARK;
            mat = 'stone';
          } else {
            const sTone = hash2Sym(sCol, sRow, 89);
            col = SIDEWALK_PALETTE[Math.min(SIDEWALK_PALETTE.length - 1, Math.floor(sTone * SIDEWALK_PALETTE.length))];
            mat = 'flagstone';
            // Subtle raised corner bronze/iron bollard base plate symmetrically positioned
            if (Math.abs(ax - 35.5) <= 1.2 && Math.abs(az - 35.5) <= 1.2) {
              topY = 9;
              col = IRON_GRATE_PALETTE[(iu + iv) % IRON_GRATE_PALETTE.length];
              mat = 'iron';
            }
          }
        }
      } else if (
        v >= 24.5 && v <= 36.5 &&
        ((u >= 2.5 && u <= 6.5) || (u >= 9.5 && u <= 13.5) || (u >= 16.5 && u <= 20.5))
      ) {
        // Raised flat pale limestone pedestrian crossing strips (crosswalk bars along all 4 sides)
        const barIdx = u < 7 ? 0 : (u < 14 ? 1 : 2);
        const segIdx = Math.floor((v - 24.5) / 4);
        const inSegJoint = (Math.floor(v - 24.5) % 4 === 0) && v > 25;
        topY = 7;
        if (inSegJoint) {
          col = 0x9b9487;
          mat = 'limestone';
        } else {
          const lTone = hash2Sym(barIdx, segIdx, 113);
          col = LIMESTONE_BAR_PALETTE[Math.min(LIMESTONE_BAR_PALETTE.length - 1, Math.floor(lTone * LIMESTONE_BAR_PALETTE.length))];
          if (lTone > 0.72) col = limestonePaint(iu, topY, iv);
          mat = 'limestone';
        }
      } else {
        // Interlocking fan-cobble quadrants symmetric in (ax, az)
        const arcRing = Math.floor(r / 3.0);
        const angle = Math.atan2(u, v); // [0 .. PI/4], exact octant symmetry
        const arcCount = Math.max(4, Math.round(arcRing * 2.2));
        const arcPos = (angle / (Math.PI * 0.25)) * arcCount + (arcRing & 1) * 0.5;
        const stoneIdx = Math.floor(arcPos);
        const inRingJoint = (r - arcRing * 3.0) < 0.55;
        const inArcJoint = (arcPos - stoneIdx) < 0.14;

        // Subtle drainage gutter depression near diagonal curb band
        const nearCurb = manhattan >= 51.5;
        if (inRingJoint || inArcJoint) {
          topY = nearCurb ? 5 : 5;
          col = JOINT_DARK;
          mat = 'stone';
        } else {
          const fTone = hash2Sym(stoneIdx, arcRing, 149);
          topY = nearCurb ? 5 : 6;
          col = FAN_COBBLE_PALETTE[Math.min(FAN_COBBLE_PALETTE.length - 1, Math.floor(fTone * FAN_COBBLE_PALETTE.length))];
          mat = 'cobble';
        }
      }

      // Solid fill y=0..topY (zero holes, zero hollow undersides)
      for (let y = 0; y < topY; y++) {
        g.set(x, y, z, y < 2 ? SUBBASE_STONE : 0x45433e, 'stone');
      }
      g.set(x, topY, z, col, mat);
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
