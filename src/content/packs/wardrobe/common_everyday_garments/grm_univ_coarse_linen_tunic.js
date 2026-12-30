/**
 * @file src/content/packs/wardrobe/common_everyday_garments/grm_univ_coarse_linen_tunic.js
 * COMMON-06 standalone V7 upper garment: Coarse Linen Tunic.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_coarse_linen_tunic';
export const VOXEL_SIZE = 0.015625;

const SUB_KIND = 'upper';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin', 'myconid_kin',
]);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: 'Coarse Linen Tunic',
  nameZh: '原色粗亚麻短衣',
  category: 'garment',
  subKind: SUB_KIND,
  targetStandard: 'teardown_v7_option3',
  hostSlot: 'upper_outfit',
  mountSlot: 'outer_top',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  occludesBodyRegions: Object.freeze([]),
});

export const ASSET_ENTRY = Object.freeze({
  ...garmentMeta,
  entryId: ITEM_ID,
  label: 'Coarse Linen Tunic',
  labelZh: '原色粗亚麻短衣',
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'upper_outfit']),
    mounts: Object.freeze(['outer_top', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(baseHex, dr, dg, db) {
  const c = (v) => (v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)));
  return (c(((baseHex >>> 16) & 0xff) + dr) << 16)
    | (c(((baseHex >>> 8) & 0xff) + dg) << 8)
    | c((baseHex & 0xff) + db);
}

function packToGrid(voxels) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = grid(maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1, VOXEL_SIZE);
  g.materialKeys = [MATERIAL_KEYS[0]];
  g._matIndexByKey = new Map([[MATERIAL_KEYS[0], 1]]);
  for (const v of voxels) g.set(v.x - minX, v.y - minY, v.z - minZ, v.color, v.material);
  g.pruneFloatingVoxels();
  return g;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2), dh = Math.ceil(src.dimY / 2), dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let hex = 0, mat = primaryKey, best = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy; if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz; if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox; if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const c = cell & 0xffffff;
              if (!c) continue;
              const mk = src.materialKeys[(cell >>> 24) - 1] || primaryKey;
              const score = (dy === 0 ? 2 - oy : oy + 1) + (mk !== primaryKey ? 2 : 0);
              if (score > best) { best = score; hex = c; mat = mk; }
            }
          }
        }
        if (hex) dg.set(dx, dy, dz, hex, mat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildWearableData() {
  const map = new Map();
  const put = (x, y, z, color, material, bone) => {
    map.set(`${x},${y},${z}`, { x, y, z, color, material, bone });
  };
  const del = (x, y, z) => { map.delete(`${x},${y},${z}`); };

  const linenMid = 0xcbbba0;
  const linenLight = 0xded1b8;
  const linenDark = 0xa8977c;
  const trimBrown = 0x7d6b52;
  const leatherMid = 0x5c3a21;
  const leatherDark = 0x3f2614;

  const H = 39; // y = 0..39 -> 0.625m tall upper tunic

  // 1. Hollow fitted torso shell (y = 0..39) with waist taper & open collar.
  for (let y = 0; y <= H; y += 1) {
    const t = y / H;
    let rx = 9.8;
    let rz = 6.5;
    if (t < 0.35) {
      // Flared lower skirt hem
      const u = t / 0.35;
      rx = 10.6 - u * 1.9;
      rz = 7.0 - u * 1.0;
    } else if (t < 0.85) {
      // Broadening smoothly toward chest & shoulders
      const u = (t - 0.35) / 0.50;
      rx = 8.7 + u * 1.4;
      rz = 6.0 + u * 0.8;
    } else {
      // Tapered shoulder slope into open neck collar
      const u = (t - 0.85) / 0.15;
      rx = 10.1 - u * 4.5;
      rz = 6.8 - u * 2.2;
    }

    const rInX = rx - 1.75;
    const rInZ = rz - 1.65;
    const isBelt = y >= 13 && y <= 15;
    const isHem = y <= 1;
    const isCollar = y >= H - 1;

    for (let z = -9; z <= 9; z += 1) {
      for (let x = -13; x <= 13; x += 1) {
        const dOut = Math.hypot(x / rx, z / rz);
        const dIn = Math.hypot(x / Math.max(0.5, rInX), z / Math.max(0.5, rInZ));
        if (dOut > 1.0 || dIn < 1.0) continue;

        // Open front V-neck slit on chest (z > 0)
        if (z > 0 && y >= H - 6 && Math.abs(x) <= Math.round((y - (H - 6)) * 0.45)) continue;
        // Open side armhole portals so sleeves connect directly into hollow torso
        if (y >= 26 && y <= 34 && Math.abs(x) >= 7.2 && Math.abs(z) <= 3.1) continue;

        const bone = y < 12 ? 'pelvis' : (y < 23 ? 'spine' : (y >= 33 && Math.abs(x) >= 5 ? (x < 0 ? 'shoulder.L' : 'shoulder.R') : 'chest'));
        const fine = (hash3(x, y, z, 19) - 0.5) * 16;
        if (isBelt && dOut >= 0.85) {
          put(x, y, z, jitterHex(y === 14 ? leatherMid : leatherDark, fine * 0.7, fine * 0.55, fine * 0.4), 'fur', 'spine');
        } else {
          const weave = ((x + y + z) & 1) === 0;
          const base = (isHem || isCollar) ? trimBrown : (weave ? linenMid : (hash3(x, y, z, 23) > 0.55 ? linenLight : linenDark));
          put(x, y, z, jitterHex(base, fine * 0.75, fine * 0.7, fine * 0.55), 'fabric', bone);
        }
      }
    }
  }

  // Hanging leather belt cord ends on front right waist (fur).
  for (let i = 0; i <= 7; i += 1) {
    const y = 13 - i;
    const fine = (hash3(3, y, 7, 31) - 0.5) * 12;
    put(2, y, 7, jitterHex(leatherMid, fine * 0.7, fine * 0.55, fine * 0.4), 'fur', 'pelvis');
    put(-2, y - (i > 4 ? 1 : 0), 7, jitterHex(leatherDark, fine * 0.7, fine * 0.55, fine * 0.4), 'fur', 'pelvis');
  }

  // 2. Hollow angled open pipe-mouth mid-length sleeves (shoulder -> upperArm -> forearm).
  for (const side of [-1, 1]) {
    const armBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const foreBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const STEPS = 17;
    for (let s = 0; s <= STEPS; s += 1) {
      const t = s / STEPS;
      const sx = side * (8.6 + t * 8.6);
      const sy = 31.2 - t * 11.2;
      const rOut = 4.2 - t * 0.55;
      const rIn = rOut - 1.55;
      const isCuff = s >= STEPS - 2;
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dz = -5; dz <= 5; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rOut + (isCuff ? 0.45 : 0) || d < rIn) continue;
          const vx = Math.round(sx);
          const vy = Math.round(sy + dy);
          const vz = Math.round(dz);
          const fine = (hash3(vx, vy, vz, side < 0 ? 41 : 43) - 0.5) * 15;
          const base = isCuff ? trimBrown : (((vx + vy + vz) & 1) === 0 ? linenMid : linenLight);
          const b = s < 3 ? shBone : (s > 11 ? foreBone : armBone);
          put(vx, vy, vz, jitterHex(base, fine * 0.75, fine * 0.7, fine * 0.55), 'fabric', b);
        }
      }
    }
    // Guarantee open sleeve mouth tunnel clear of stray voxels
    for (let s = 1; s <= STEPS + 1; s += 1) {
      const t = s / STEPS;
      const sx = Math.round(side * (8.6 + t * 8.6));
      const sy = Math.round(31.2 - t * 11.2);
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.hypot(dy, dz) <= 1.7) del(sx, sy + dy, dz);
        }
      }
    }
  }

  // Laced leather ties across V-neck slit (fur).
  for (const ly of [33, 35]) {
    put(-1, ly, 6, jitterHex(leatherDark, 4, 3, 2), 'fur', 'chest');
    put(1, ly, 6, jitterHex(leatherDark, 4, 3, 2), 'fur', 'chest');
  }

  const allVoxels = [...map.values()];
  const byBone = new Map();
  for (const v of allVoxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    allVoxels,
    wearable: {
      id: ITEM_ID,
      name: 'Coarse Linen Tunic',
      targetStandard: 'teardown_v7_option3',
      voxelSizeMeters: VOXEL_SIZE,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      allowedAgeCohorts: ALLOWED_AGE_COHORTS,
      allowedSexes: ALLOWED_SEXES,
      allowedRaces: ALLOWED_RACES,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  let id = ITEM_ID;
  let opts = {};
  if (typeof idOrOpts === 'string') {
    id = idOrOpts;
    opts = { ...(maybeOpts || {}), ...(maybeCtx || {}) };
  } else if (idOrOpts && typeof idOrOpts === 'object') {
    opts = { ...idOrOpts, ...(maybeOpts || {}) };
  }

  const { allVoxels, wearable } = buildWearableData();
  if (opts?.mode === 'wearable') return wearable;

  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const fullGrid = packToGrid(allVoxels);
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;

  const handle = finish(id, targetGrid, finishCtx, {
    category: 'garment',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    atomicSpec,
    furnishingMeta,
    garmentMeta,
    fluidContainers: [],
    fluidSources: [],
  });
  return Object.assign(handle, { wearable, grid: targetGrid, garmentMeta });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_garments',
  name: '原色粗亚麻短衣',
  nameEn: 'Coarse Linen Tunic',
  category: 'garment',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  garmentMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['garment', 'common_everyday', SUB_KIND, 'upper_outfit']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
