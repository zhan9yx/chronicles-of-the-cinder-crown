/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/grm_univ_cloth_wrap_puttees.js
 * COMMON-05 V7 paired everyday footwear: Cloth-Wrapped Puttee Boots (布条裹腿农鞋).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_cloth_wrap_puttees';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
]);
const MAT_KEYS = Object.freeze(['fabric', 'fur']);

const GRID_W = 30;
const GRID_H = 22;
const GRID_D = 22;
const OX = 15;
const OZ = 7;

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  label: 'Cloth-Wrapped Puttee Boots',
  labelZh: '布条裹腿农鞋',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 3,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  expectedConnectedComponents: 2,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  expectedConnectedComponents: 2,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', 'footwear', 'puttees']),
    mounts: Object.freeze(['foot_l', 'foot_r']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  return (clampByte(((baseHex >>> 16) & 0xff) + d) << 16)
    | (clampByte(((baseHex >>> 8) & 0xff) + d) << 8)
    | clampByte((baseHex & 0xff) + d);
}

function buildFootwearVoxels() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['fur'];
  g._matIndexByKey = new Map([['fur', 1]]);

  const SOLE_DARK = 0x2f2117;
  const LEATHER_DARK = 0x4b3423;
  const LEATHER_MID = 0x62442e;
  const CLOTH_A = 0x7a725c;
  const CLOTH_B = 0x91886f;
  const CLOTH_SHADOW = 0x5c5543;
  const TIE_CORD = 0x463d2d;

  const partsMap = {
    'foot.L': [], 'shin.L': [],
    'foot.R': [], 'shin.R': [],
  };

  for (const side of [-1, 1]) {
    const cx = side * 8; // Left = -8, Right = +8 (gap in [-3..+3])
    const sideKey = side < 0 ? 'L' : 'R';

    for (let wy = 0; wy <= 17; wy += 1) {
      const isShaft = wy >= 6;
      const hwX = isShaft ? 3.7 : (wy <= 1 ? 4.1 : 3.9);
      const zMin = isShaft ? -4 : -5;
      const zMax = wy <= 2 ? 11 : (wy <= 4 ? 10 : (wy <= 6 ? 8 : 3));

      for (let wz = zMin; wz <= zMax; wz += 1) {
        for (let wx = Math.floor(cx - hwX); wx <= Math.ceil(cx + hwX); wx += 1) {
          const dx = Math.abs(wx - cx);
          // Rounded toe box and rounded heel
          if (wz >= 9 && dx > 3.2 - (wz - 9) * 0.55) continue;
          if (wz <= -4 && dx > 3.0) continue;
          // Hollow open ankle/calf cavity
          const inCavity = wy >= 4 && dx <= 2.1 && wz >= -2 && wz <= 1;
          if (inCavity) continue;
          // Keep top open hollow ring crisp
          if (wy >= 15 && dx <= 2.3 && wz >= -3 && wz <= 2) continue;

          const gx = wx + OX;
          const gz = wz + OZ;
          if (gx < 0 || gx >= GRID_W || gz < 0 || gz >= GRID_D) continue;

          const h = hash3(wx, wy, wz, 3);
          let mat = 'fur';
          let col;
          if (wy <= 1) {
            col = jitterHex(SOLE_DARK, 12, h);
          } else if (wy <= 5) {
            col = jitterHex(wz >= 7 ? LEATHER_MID : LEATHER_DARK, 13, h);
          } else {
            mat = 'fabric';
            // Overlapping diagonal spiral puttee cloth wraps
            const spiral = ((wy * 2 + (wx - cx) * side + wz) % 6 + 6) % 6;
            if (wy === 16 || wy === 17) {
              col = jitterHex(spiral < 2 ? TIE_CORD : CLOTH_SHADOW, 12, h);
            } else {
              col = jitterHex(spiral === 0 ? CLOTH_SHADOW : (spiral < 3 ? CLOTH_A : CLOTH_B), 13, h);
            }
          }

          g.set(gx, wy, gz, col, mat);
          const bone = `${wy < 6 ? 'foot' : 'shin'}.${sideKey}`;
          partsMap[bone].push({ x: wx, y: wy, z: wz, color: col, material: mat });
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return { g, partsMap };
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels({ policy: 'ground' });
  return dg;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const { g: g0, partsMap } = buildFootwearVoxels();

  if (opts?.mode === 'wearable') {
    return {
      id: ITEM_ID,
      rigSchema: 'voxel_v3_wearable',
      hostSlot: 'footwear_shoes',
      mountSlot: 'footwear',
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      wearableParts: Object.entries(partsMap).map(([bone, voxels]) => ({ bone, voxels })),
    };
  }

  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'fur') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    garmentMeta,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
    grid: g,
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '布条裹腿农鞋',
  nameEn: 'Cloth-Wrapped Puttee Boots',
  category: 'garment',
  subKind: 'footwear',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
