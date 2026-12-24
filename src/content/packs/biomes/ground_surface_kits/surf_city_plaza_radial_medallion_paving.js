import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_plaza_radial_medallion_paving';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  title: 'Greyharbor Plaza Radial Medallion & Inlaid Paving',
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
  subZone: 'plaza_medallion',
  seamlessMode: 'hub_4way',
  zone: 'market',
  biome: 'urban_capital',
  roadGrade: 'ceremonial',
  datumY: 6,
  roughnessRange: Object.freeze([0.58, 0.90]),
  wetnessZones: Object.freeze(['joint_channels', 'corner_moss_pockets']),
  grassAllowedMask: 'outer_corner_joints_only',
  pbrBakeReady: true,
});

function hashSym(u, v, seed = 31) {
  let h = (Math.imul(u | 0, 374761393) + Math.imul(v | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, h) {
  return arr[Math.min(arr.length - 1, Math.floor(h * arr.length))];
}

const LIMESTONE_PALE = [0xd8d0be, 0xd0c7b5, 0xded7c6, 0xc8bfac, 0xe4ddd0, 0xc0b7a4];
const LIMESTONE_WORN = [0xe8e2d5, 0xdfd8c9, 0xd6cebd, 0xece7dc];
const SLATE_SHALE = [0x4c5e6f, 0x56697c, 0x425363, 0x607386, 0x3b4b59, 0x506375];
const BUFF_INLAY = [0xbda988, 0xc8b594, 0xb29e7e, 0xd1be9e];
const COMPASS_DARK = [0x34424e, 0x3d4d5b, 0x2c3842];
const MORTAR_RECESS = [0x59554d, 0x4f4b44, 0x635e56];
const MOSS_FLECK = [0x4b6837, 0x55753f, 0x3e582d, 0x5f8048];
const SUBBASE_STONE = [0x4b4a46, 0x52514d, 0x43423e];

const slabPaint = paint('ashlar', 0xd0c7b5, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_plaza_radial_medallion_paving",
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
    "plaza"
  ],
  "grades": [
    "ceremonial"
  ],
  "orientation": "polar_plaza",
  "seamlessMode": "hub_4way",
  "edgeCodes": [
    "U15",
    "U15",
    "U15",
    "U15"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -50,
    50
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 15
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Exact 4-way & 8-way dihedral symmetry around (39.5, 39.5).
  // Because ax(0) = ax(79) = 39.5 and az(0) = az(79) = 39.5,
  // deriving every property from (u, v) = (min(ax, az), max(ax, az))
  // guarantees exact seamless tile_xz wrap with zero seam delta.
  for (let z = 0; z < D; z++) {
    const az = Math.abs(z - 39.5);
    for (let x = 0; x < W; x++) {
      const ax = Math.abs(x - 39.5);
      const u = Math.min(ax, az);
      const v = Math.max(ax, az);
      const ui = Math.round(u * 2);
      const vi = Math.round(v * 2);
      const r = Math.hypot(ax, az);
      const angle = Math.atan2(u, v); // [0 .. PI/4], exact 8-way symmetric

      const hFine = hashSym(ui, vi, 107);
      const hBlock = hashSym(Math.floor(ui / 4), Math.floor(vi / 4), 223);

      let topY = 6;
      let topCol = LIMESTONE_PALE[0];
      let topMat = 'limestone';

      if (r <= 5.4) {
        // Center medallion boss with subtle foot-traffic wear
        if (r <= 1.9) {
          topY = 7;
          topCol = pick(LIMESTONE_WORN, hFine * 0.6 + hBlock * 0.4);
          topMat = 'limestone';
        } else if (r >= 3.4 && r <= 4.3) {
          topY = 6;
          topCol = pick(SLATE_SHALE, hFine);
          topMat = 'slate';
        } else {
          topY = 7;
          topCol = pick(LIMESTONE_WORN, hBlock * 0.55 + hFine * 0.45);
          topMat = 'limestone';
        }
      } else if (r <= 6.8) {
        // Inner slate-blue shale ring
        topY = 6;
        topCol = pick(COMPASS_DARK, hFine);
        topMat = 'slate';
      } else if (r <= 7.8) {
        // Recessed weathered ring joint
        topY = 5;
        topCol = pick(MORTAR_RECESS, hFine);
        topMat = 'mortar';
      } else if (r <= 20.6) {
        // 8-point compass rose star (symmetric in angle [0 .. PI/4])
        const cardinalRay = u <= Math.max(0.6, (20.6 - r) * 0.24);
        const diagRay = Math.abs(v - u) <= Math.max(0.8, (20.6 - r) * 0.30);
        const ringSeam = Math.abs(r - 14.2) <= 0.55;
        if (ringSeam) {
          topY = 5;
          topCol = pick(MORTAR_RECESS, hFine);
          topMat = 'mortar';
        } else if (cardinalRay || diagRay) {
          // Raised pale limestone compass points with dark inner spine
          const onSpine = u < 0.7 || Math.abs(v - u) < 0.7;
          topY = onSpine ? 6 : 7;
          topCol = onSpine
            ? pick(BUFF_INLAY, hFine)
            : pick(LIMESTONE_WORN, hBlock * 0.5 + hFine * 0.5);
          topMat = 'limestone';
        } else {
          // Slate-blue shale star field divided by subtle radial wedge seam
          const wedgeSeam = Math.abs(angle - Math.PI / 8) < 0.045;
          if (wedgeSeam) {
            topY = 5;
            topCol = pick(MORTAR_RECESS, hFine);
            topMat = 'mortar';
          } else {
            topY = 6;
            topCol = pick(SLATE_SHALE, hBlock * 0.65 + hFine * 0.35);
            topMat = 'slate';
          }
        }
      } else if (r <= 21.6) {
        // Recessed joint outside compass star
        topY = 5;
        topCol = pick(MORTAR_RECESS, hFine);
        topMat = 'mortar';
      } else if (r <= 25.2) {
        // Geometric inlaid key band (16 symmetric segments around full circle => 2 per octant)
        const seg = Math.floor((angle / (Math.PI / 4)) * 4);
        const segFrac = ((angle / (Math.PI / 4)) * 4) - seg;
        const isSeam = segFrac < 0.1 || segFrac > 0.9;
        if (isSeam) {
          topY = 5;
          topCol = pick(MORTAR_RECESS, hFine);
          topMat = 'mortar';
        } else if ((seg & 1) === 0) {
          topY = 6;
          topCol = pick(SLATE_SHALE, hashSym(seg, Math.floor(r), 311) * 0.6 + hFine * 0.4);
          topMat = 'slate';
        } else {
          topY = 7;
          topCol = pick(BUFF_INLAY, hashSym(seg, Math.floor(r), 353) * 0.6 + hFine * 0.4);
          topMat = 'limestone';
        }
      } else if (r <= 26.2) {
        topY = 5;
        topCol = pick(MORTAR_RECESS, hFine);
        topMat = 'mortar';
      } else if (r <= 34.4) {
        // Outer radial voussoir paving field
        const ringIdx = r < 30.3 ? 0 : 1;
        const ringJoint = Math.abs(r - 30.3) <= 0.48;
        const segCount = ringIdx === 0 ? 4 : 5;
        const phase = ringIdx === 0 ? 0.5 : 0;
        const scaled = (angle / (Math.PI / 4)) * segCount + phase;
        const segIdx = Math.floor(scaled);
        const segFrac = scaled - segIdx;
        const radJoint = segFrac < 0.09 || segFrac > 0.91;

        if (ringJoint || radJoint) {
          topY = 5;
          topCol = pick(MORTAR_RECESS, hFine);
          topMat = 'mortar';
        } else {
          topY = 6;
          const bHash = hashSym(segIdx, ringIdx, 419);
          topCol = bHash > 0.82
            ? pick(BUFF_INLAY, hFine)
            : pick(LIMESTONE_PALE, bHash * 0.7 + hFine * 0.3);
          topMat = 'ashlar';
        }
      } else if (r <= 37.6) {
        // Outer slate-blue shale framing border with compass-rose keystone markers
        const isCardinalStone = u <= 2.6;
        const isDiagStone = Math.abs(v - u) <= 2.6;
        const innerEdge = r <= 35.1;
        const outerEdge = r >= 36.9;

        if (isCardinalStone || isDiagStone) {
          topY = 7;
          topCol = pick(LIMESTONE_WORN, hBlock * 0.6 + hFine * 0.4);
          topMat = 'limestone';
        } else if (innerEdge || outerEdge) {
          topY = 5;
          topCol = pick(MORTAR_RECESS, hFine);
          topMat = 'mortar';
        } else {
          topY = 6;
          const seg = Math.floor((angle / (Math.PI / 4)) * 6);
          const segHash = hashSym(seg, 7, 521);
          topCol = pick(SLATE_SHALE, segHash * 0.6 + hFine * 0.4);
          topMat = 'slate';
        }
      } else {
        // Outer corner spandrels: orthogonal ceremonial flagstones with corner moss flecks
        const bu = Math.floor(u / 6);
        const bv = Math.floor(v / 6);
        const jointU = (u % 6) < 0.7;
        const jointV = (v % 6) < 0.7;

        if (jointU || jointV) {
          topY = 5;
          if (r > 43.5 && hFine > 0.35) {
            topCol = pick(MOSS_FLECK, hFine);
            topMat = 'moss';
          } else {
            topCol = pick(MORTAR_RECESS, hFine);
            topMat = 'mortar';
          }
        } else {
          topY = 6;
          const spandrelH = hashSym(bu, bv, 641);
          if (r > 47.0 && spandrelH > 0.72) {
            topCol = pick(MOSS_FLECK, hFine);
            topMat = 'moss';
          } else {
            topCol = pick(LIMESTONE_PALE, spandrelH * 0.7 + hFine * 0.3);
            topMat = 'ashlar';
          }
        }
      }

      // Solid base fill y = 0..topY
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          g.set(x, y, z, topCol, topMat);
        } else if (y === topY - 1 && topY >= 6) {
          g.set(x, y, z, slabPaint(x, y, z), 'stone');
        } else {
          g.set(x, y, z, pick(SUBBASE_STONE, hashSym(ui, vi + y * 5, 887)), 'stone');
        }
      }
    }
  }

  // Exact 4-way center finial cross inlay
  strand(g, [[39, 7, 39], [40, 7, 39], [40, 7, 40], [39, 7, 40]], 0x3b4b59, 0, 'slate');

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
