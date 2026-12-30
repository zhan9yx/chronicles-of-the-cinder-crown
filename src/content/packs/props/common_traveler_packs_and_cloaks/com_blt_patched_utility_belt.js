/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_blt_patched_utility_belt.js
 * COMMON-14 Slice 4: Patched Leather Tool-Loop Belt (补丁皮质工具腰带).
 * - Rule #10 & Rule #11: allowedRaces strictly ['human'], hostSlot 'waist_ornament'.
 * - Open hollow oval leather belt ring with +1-voxel patched splice plates,
 *   heavy iron frame buckle, brass rivets, tool-loop holsters & side snap pouch.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_blt_patched_utility_belt';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';

const DISPLAY_NAME_EN = 'Patched Leather Tool-Loop Belt';
const DISPLAY_NAME_ZH = '补丁皮质工具腰带';
const HOST_SLOT = 'waist_ornament';
const MATERIAL_KEYS = Object.freeze(['fur', 'iron', 'brass']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['pelvis', 'spine']),
  bodyMask: Object.freeze(['waist_hip']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ waist: 0.015, hips: 0.016 }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['pelvis', 'spine']),
  bodyMask: Object.freeze(['waist_hip']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ waist: 0.015, hips: 0.016 }),
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'belt', 'utility', 'patched', 'common_everyday']),
    mounts: Object.freeze(['waist']),
  }),
});

export const furnishingMeta = garmentMeta;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, vs) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, vs);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < src.dimY; y += 2) {
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        let pickMat = null;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || MATERIAL_KEYS[0];
              if (!pick || mk === 'brass' || mk === 'iron') {
                pick = v;
                pickMat = mk;
              }
            }
          }
        }
        if (pick) dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, pickMat);
      }
    }
  }
  return dst;
}

function leatherShade(x, y, z, isPatch) {
  const n = Math.sin(x * 1.15 + y * 1.5 + z * 1.05) * 0.5 + 0.5;
  const dark = isPatch ? 0x5c3621 : 0x3b2417;
  const light = isPatch ? 0x8f5b38 : 0x674128;
  return mixHex(dark, light, clamp(n, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.9 + y * 1.4 + z * 2.1) * 0.5 + 0.5;
  return mixHex(0x282c30, 0x585f66, clamp(n * 0.75 + 0.15, 0, 1));
}

function brassShade(x, y, z) {
  const n = Math.sin(x * 1.6 + y * 1.3 + z * 1.7) * 0.5 + 0.5;
  return mixHex(0x9a7426, 0xdbB354, clamp(n * 0.7 + 0.2, 0, 1));
}

function buildGrid() {
  const W = 18;
  const H = 9;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const cx = 8.5;
  const cz = 6.5;

  // Open hollow oval stitched leather belt ring (y = 4..6)
  for (let y = 4; y <= 6; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const rIn = Math.hypot(dx / 4.8, dz / 3.0);
        const rOut = Math.hypot(dx / 6.3, dz / 4.5);
        if (rIn >= 1.0 && rOut <= 1.0) {
          g.set(x, y, z, leatherShade(x, y, z, false), 'fur');
        }
      }
    }
  }

  // +1-voxel patched splice plate across the back (+Z) with brass corner rivets
  for (let y = 4; y <= 6; y++) {
    for (let x = 6; x <= 11; x++) {
      g.set(x, y, 11, leatherShade(x, y, 11, true), 'fur');
    }
  }
  g.set(6, 4, 12, brassShade(6, 4, 12), 'brass');
  g.set(6, 6, 12, brassShade(6, 6, 12), 'brass');
  g.set(11, 4, 12, brassShade(11, 4, 12), 'brass');
  g.set(11, 6, 12, brassShade(11, 6, 12), 'brass');

  // Heavy forged iron frame buckle centered at front (x = 7..10, y = 3..7, z = 2)
  // bonded face-adjacently into the z = 3 front leather belt band
  for (let y = 4; y <= 6; y++) {
    for (let x = 7; x <= 10; x++) {
      g.set(x, y, 3, leatherShade(x, y, 3, false), 'fur');
    }
  }
  for (let y = 3; y <= 7; y++) {
    g.set(7, y, 2, ironShade(7, y, 2), 'iron');
    g.set(10, y, 2, ironShade(10, y, 2), 'iron');
  }
  for (let x = 7; x <= 10; x++) {
    g.set(x, 3, 2, ironShade(x, 3, 2), 'iron');
    g.set(x, 7, 2, ironShade(x, 7, 2), 'iron');
  }
  // Center prong bar
  g.set(8, 5, 2, brassShade(8, 5, 2), 'brass');
  g.set(9, 5, 2, brassShade(9, 5, 2), 'brass');

  // Side snap pouch on left hip (x = 0..2, y = 0..6, z = 5..8) grounded at y = 0
  for (let y = 0; y <= 5; y++) {
    for (let z = 5; z <= 8; z++) {
      for (let x = 1; x <= 2; x++) {
        // Leave inner vertical slit hollow pocket at top
        if (y >= 2 && y <= 4 && (z === 6 || z === 7) && x === 2) continue;
        g.set(x, y, z, leatherShade(x, y, z, y >= 4), 'fur');
      }
    }
  }
  // Overhanging pouch flap + brass snap stud
  for (let z = 5; z <= 8; z++) {
    g.set(0, 4, z, leatherShade(0, 4, z, true), 'fur');
    g.set(0, 5, z, leatherShade(0, 5, z, true), 'fur');
  }
  g.set(0, 3, 6, brassShade(0, 3, 6), 'brass');
  g.set(0, 3, 7, brassShade(0, 3, 7), 'brass');
  // Connect pouch cleanly to belt ring at y = 4..6
  for (let z = 5; z <= 8; z++) {
    g.set(2, 5, z, leatherShade(2, 5, z, false), 'fur');
    g.set(3, 5, z, leatherShade(3, 5, z, false), 'fur');
  }

  // Tool-loop holsters & iron keeper ring on right hip (x = 14..16, y = 2..5, z = 5..8)
  for (let z = 5; z <= 8; z++) {
    g.set(15, 4, z, leatherShade(15, 4, z, true), 'fur');
    g.set(15, 5, z, leatherShade(15, 5, z, true), 'fur');
  }
  for (let y = 1; y <= 4; y++) {
    g.set(16, y, 5, leatherShade(16, y, 5, false), 'fur');
    g.set(16, y, 8, leatherShade(16, y, 8, false), 'fur');
  }
  // Iron keeper D-ring dangling below loop
  g.set(16, 1, 6, ironShade(16, 1, 6), 'iron');
  g.set(16, 1, 7, ironShade(16, 1, 7), 'iron');
  g.set(16, 2, 6, ironShade(16, 2, 6), 'iron');
  g.set(16, 2, 7, ironShade(16, 2, 7), 'iron');
  // Brass rivets on front belt flank
  g.set(5, 5, 2, brassShade(5, 5, 2), 'brass');
  g.set(12, 5, 2, brassShade(12, 5, 2), 'brass');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
    garmentMeta,
    GARMENT_DESCRIPTOR,
  });
  return { ...handle, grid: g, garmentMeta, GARMENT_DESCRIPTOR };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  materialKeys: MATERIAL_KEYS,
  GARMENT_DESCRIPTOR,
  garmentMeta,
  atomicSpec,
  furnishingMeta,
  build,
});

export default entry;
