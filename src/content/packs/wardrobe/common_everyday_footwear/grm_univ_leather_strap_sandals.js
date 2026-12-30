import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_leather_strap_sandals';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 28;
const GRID_H = 12;
const GRID_D = 20;
const ALLOWED_MATS = Object.freeze(['fur', 'brass']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn', 'bladekin', 'myconid_kin',
]);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); }
function rgb(r, g, b) { return (clamp(r) << 16) | (clamp(g) << 8) | clamp(b); }

function leatherColor(x, y, z, dark) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const d = dark ? -20 : 12;
  return rgb(118 + d + n, 72 + d * 0.7 + n, 42 + d * 0.4 + n);
}

function brassColor(x, y, z, bright) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const b = bright ? 20 : 0;
  return rgb(198 + b + n, 158 + b + n, 70 + b * 0.5 + n);
}

function buildOneShoe(g, cx, isRight, voxelsOut) {
  const bone = isRight ? 'foot.R' : 'foot.L';
  const sign = isRight ? 1 : -1;
  const put = (x, y, z, col, mat) => {
    g.set(x, y, z, col, mat);
    voxelsOut.push({ x: x - 14, y, z: z - 10, color: col, material: mat, bone });
  };

  // Molded saddle-leather sole y=0..1
  for (let z = 2; z <= 17; z++) {
    const t = (z - 2) / 15;
    const halfW = t < 0.35 ? 2.6 + t * 1.4 : (t < 0.78 ? 3.1 + Math.sin(((t - 0.35) / 0.43) * Math.PI) * 0.65 : 3.4 * (1 - (t - 0.78) / 0.28));
    const iw = Math.max(1.6, halfW);
    for (let x = Math.floor(cx - iw); x <= Math.ceil(cx + iw); x++) {
      if (Math.abs(x - cx) > iw) continue;
      put(x, 0, z, leatherColor(x, 0, z, true), 'fur');
      put(x, 1, z, leatherColor(x, 1, z, false), 'fur');
    }
  }

  // Crisscross forefoot leather straps z=10..15 (contiguous 26-connected arcs)
  for (let i = 0; i <= 6; i++) {
    const z1 = 10 + Math.round((i / 6) * 5);
    const x1 = Math.round(cx - 3 + i);
    const x2 = Math.round(cx + 3 - i);
    const yArch = Math.round(2 + Math.sin((i / 6) * Math.PI) * 2.5);
    put(x1, yArch, z1, leatherColor(x1, yArch, z1, false), 'fur');
    put(x2, yArch, z1, leatherColor(x2, yArch, z1, true), 'fur');
    if (i === 0 || i === 6) {
      for (let y = 2; y <= yArch; y++) {
        put(x1, y, z1, leatherColor(x1, y, z1, true), 'fur');
        put(x2, y, z1, leatherColor(x2, y, z1, true), 'fur');
      }
    }
  }
  // Low forefoot side bridge connecting both straps to sole edge
  for (let z = 10; z <= 15; z++) {
    put(cx - 3, 2, z, leatherColor(cx - 3, 2, z, true), 'fur');
    put(cx + 3, 2, z, leatherColor(cx + 3, 2, z, true), 'fur');
  }

  // Instep collar buckle strap at z=6..7 & open heel band z=2..6
  for (let dx = -3; dx <= 3; dx++) {
    const adx = Math.abs(dx);
    const yTop = adx <= 1 ? 6 : (adx === 2 ? 5 : 4);
    put(cx + dx, yTop, 7, leatherColor(cx + dx, yTop, 7, false), 'fur');
    if (adx === 3) {
      for (let y = 2; y <= 4; y++) {
        put(cx + dx, y, 7, leatherColor(cx + dx, y, 7, true), 'fur');
      }
    }
  }
  for (let z = 3; z <= 6; z++) {
    put(cx - 3, 2, z, leatherColor(cx - 3, 2, z, true), 'fur');
    put(cx + 3, 2, z, leatherColor(cx + 3, 2, z, true), 'fur');
    put(cx - 3, 5, z, leatherColor(cx - 3, 5, z, false), 'fur');
    put(cx + 3, 5, z, leatherColor(cx + 3, 5, z, false), 'fur');
  }
  for (let dx = -2; dx <= 2; dx++) {
    put(cx + dx, 5, 2, leatherColor(cx + dx, 5, 2, false), 'fur');
    put(cx + dx, 4, 2, leatherColor(cx + dx, 4, 2, true), 'fur');
  }
  // Vertical heel backstay
  for (let y = 2; y <= 5; y++) {
    put(cx, y, 2, leatherColor(cx, y, 2, true), 'fur');
  }

  // Side brass pin buckle mounted on outer ankle strap (z=6..7)
  const bx = cx + sign * 3;
  put(bx, 5, 6, brassColor(bx, 5, 6, true), 'brass');
  put(bx, 5, 7, brassColor(bx, 5, 7, true), 'brass');
  put(bx, 4, 6, brassColor(bx, 4, 6, false), 'brass');
  put(bx, 4, 7, brassColor(bx, 4, 7, false), 'brass');
  // Small forefoot brass stud rivets
  put(cx + sign * 3, 2, 13, brassColor(cx + sign * 3, 2, 13, true), 'brass');
  put(cx - sign * 3, 2, 13, brassColor(cx - sign * 3, 2, 13, true), 'brass');
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['footwear']),
    tags: Object.freeze(['garment', 'common_everyday', 'footwear', 'sandals']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  rigSchema: 'voxel_v3_wearable',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const ASSET_ENTRY = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '粗皮条系带凉鞋',
  nameEn: 'Simple Leather Strap Sandals',
  category: 'garment',
  subKind: 'footwear',
  hostSlot: 'footwear_shoes',
  mountSlot: 'footwear',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function buildInternal(id, opts) {
  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['fur'];
  g._matIndexByKey = new Map([['fur', 1]]);

  const voxelsL = [];
  const voxelsR = [];
  buildOneShoe(g, 7, false, voxelsL);
  buildOneShoe(g, 21, true, voxelsR);

  const wearable = {
    id,
    name: 'Simple Leather Strap Sandals',
    voxelSizeMeters: VOXEL_SIZE,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 3,
    allowedAgeCohorts: ALLOWED_AGE_COHORTS,
    allowedSexes: ALLOWED_SEXES,
    allowedRaces: ALLOWED_RACES,
    wearableParts: [
      { bone: 'foot.L', voxels: voxelsL },
      { bone: 'foot.R', voxels: voxelsR },
    ],
  };

  if (opts?.mode === 'wearable') return wearable;

  const targetGrid = isLod1 ? g.downsample(2) : g;
  return finish(id, targetGrid, opts, {
    atomicSpec,
    garmentMeta,
    furnishingMeta,
    wearable,
    grid: targetGrid,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, ctx = {}) {
  if (idOrOpts && typeof idOrOpts === 'object') {
    return buildInternal(ITEM_ID, idOrOpts);
  }
  const merged = { ...(maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {}), ...(ctx && typeof ctx === 'object' ? ctx : {}) };
  return buildInternal(idOrOpts || ITEM_ID, merged);
}

export function buildVisual(opts = {}) {
  return build(ITEM_ID, opts);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_footwear',
  name: '粗皮条系带凉鞋',
  nameEn: 'Simple Leather Strap Sandals',
  category: 'garment',
  subKind: 'footwear',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: ALLOWED_MATS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['garment', 'common_everyday', 'footwear']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
