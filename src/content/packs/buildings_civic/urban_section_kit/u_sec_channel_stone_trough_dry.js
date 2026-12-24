import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_channel_stone_trough_dry';

const VOXEL_SIZE = 0.05;
const DIM_X = 48;
const DIM_Y = 5;
const DIM_Z = 16;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '干式凿槽条石排雨浅渠',
  subGroup: 'drainage',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([2.4, 0.25, 0.8]),
  zones: Object.freeze(['residential', 'market', 'village']),
  dryShell: true,
});

const STONE_LIGHT = 0xb2aa9b;
const STONE_WARM = 0xa29785;
const STONE_MID = 0x8a8376;
const STONE_COOL = 0x72706b;
const STONE_DARK = 0x57544f;
const STONE_MORTAR = 0x42403b;
const STONE_DAMP = 0x3b3d38;
const STONE_WET_DARK = 0x2b2d29;

const SILT_DARK = 0x322d25;
const SILT_MID = 0x443c30;
const SILT_PEBBLE = 0x5d5649;

const IRON_CLAMP = 0x33373c;
const IRON_RUST = 0x5c3e2b;

const MOSS_DARK = 0x364b27;
const MOSS_LIGHT = 0x536c39;

function hash2(a, b, seed = 13) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function blockBaseTone(blockIdx) {
  const tones = [STONE_MID, STONE_WARM, STONE_LIGHT, STONE_COOL];
  return tones[blockIdx % tones.length];
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const blockPaint = paint('ashlar', STONE_MID, { plane: 'xz', blockW: 12, blockD: 8, mortar: true });

  // 1. Solid grounded base slab (y = 0, minY === 0)
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const isJoint = x === 11 || x === 23 || x === 35;
      const inCenter = z >= 5 && z <= 10;
      if (isJoint) {
        g.set(x, 0, z, STONE_MORTAR, 'stone');
      } else if (inCenter) {
        g.set(x, 0, z, STONE_WET_DARK, 'stone');
      } else {
        const blockIdx = Math.floor(x / 12);
        g.set(x, 0, z, blockIdx % 2 === 0 ? STONE_DARK : STONE_COOL, 'stone');
      }
    }
  }

  // 2. Sculpt U-section dressed stone trough blocks (4 modular 12-voxel blocks)
  for (let x = 0; x < DIM_X; x += 1) {
    const blockIdx = Math.floor(x / 12);
    const localX = x % 12;
    const isJoint = localX === 11 && x < DIM_X - 1;
    const baseCol = blockBaseTone(blockIdx);

    for (let z = 0; z < DIM_Z; z += 1) {
      const distEdge = Math.min(z, DIM_Z - 1 - z);
      const h = hash2(x, z, 37);

      if (distEdge <= 3) {
        // Raised outer cheek walls (y = 1..3)
        for (let y = 1; y <= 3; y += 1) {
          if (isJoint && (y === 3 || distEdge === 0)) {
            g.set(x, y, z, STONE_MORTAR, 'stone');
            continue;
          }
          let col = y === 1 ? STONE_DARK : (y === 2 ? baseCol : blockPaint(x, y, z));
          if (distEdge === 3 && y <= 2) col = STONE_DAMP; // Damp inner trough wall
          g.set(x, y, z, col, y >= 2 ? 'ashlar' : 'stone');
        }
        // Top beveled rim (y = 4) with chamfered outer/inner corners
        if (distEdge === 1 || distEdge === 2) {
          if (isJoint) {
            g.set(x, 4, z, STONE_MORTAR, 'stone');
          } else {
            const rimCol = h < 0.35 ? STONE_WARM : (h < 0.78 ? STONE_LIGHT : STONE_MID);
            g.set(x, 4, z, rimCol, 'ashlar');
          }
        }
      } else if (distEdge === 4) {
        // Chamfered inner shoulder bevel (y = 1..2)
        g.set(x, 1, z, isJoint ? STONE_MORTAR : STONE_DAMP, 'stone');
        g.set(x, 2, z, isJoint ? STONE_MORTAR : STONE_COOL, 'ashlar');
      } else {
        // Dry sunken gutter floor (z = 5..10) at y = 1 with silt & dark damp stone
        const isCenterline = z === 7 || z === 8;
        if (isJoint) {
          g.set(x, 1, z, SILT_DARK, 'soil');
        } else if (isCenterline) {
          g.set(x, 1, z, h < 0.55 ? STONE_WET_DARK : SILT_DARK, h < 0.45 ? 'soil' : 'stone');
        } else {
          g.set(x, 1, z, h < 0.4 ? SILT_MID : STONE_DAMP, h < 0.4 ? 'soil' : 'stone');
        }
      }
    }
  }

  // 3. Dry silt grit pebbles resting inside the gutter bed (y = 2)
  const pebbles = [
    [5, 6], [9, 9], [16, 7], [21, 8], [28, 6], [33, 9], [41, 7], [44, 8],
  ];
  for (const [px, pz] of pebbles) {
    g.set(px, 2, pz, (px + pz) % 2 === 0 ? SILT_PEBBLE : SILT_MID, 'soil');
  }

  // 4. Forged-iron masonry cramp ties bridging block joints on outer rims
  const tieXs = [11, 35];
  for (const tx of tieXs) {
    for (const tz of [1, 2, 13, 14]) {
      g.set(tx - 1, 4, tz, IRON_CLAMP, 'iron');
      g.set(tx, 4, tz, tz === 2 || tz === 13 ? IRON_RUST : IRON_CLAMP, 'iron');
      g.set(tx + 1, 4, tz, IRON_CLAMP, 'iron');
    }
  }

  // 5. Tiny weathered moss tufts in outer joint crevices
  const mossPts = [
    [11, 1, 0], [12, 1, 0], [11, 2, 0],
    [23, 1, 15], [24, 1, 15], [23, 2, 15],
    [35, 1, 0], [36, 1, 0],
    [23, 3, 1], [23, 4, 1],
    [11, 2, 15], [12, 1, 15],
  ];
  for (const [mx, my, mz] of mossPts) {
    g.set(mx, my, mz, (mx + my) % 2 === 0 ? MOSS_DARK : MOSS_LIGHT, 'foliage');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
