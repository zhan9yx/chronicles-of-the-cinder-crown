import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_rope_sole_sandals';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 28;
const GRID_H = 12;
const GRID_D = 20;
const ALLOWED_MATS = Object.freeze(['fabric', 'thatch']);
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

function juteColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const coil = ((y + z) % 2 === 0) ? 14 : -12;
  return rgb(184 + coil + n, 152 + coil * 0.8 + n, 102 + coil * 0.6 + n);
}

function canvasColor(x, y, z, stripe) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  if (stripe) return rgb(72 + n, 92 + n, 118 + n);
  return rgb(212 + n, 202 + n, 178 + n);
}

function buildOneShoe(g, cx, isRight, voxelsOut) {
  const bone = isRight ? 'foot.R' : 'foot.L';
  const put = (x, y, z, col, mat) => {
    g.set(x, y, z, col, mat);
    voxelsOut.push({ x: x - 14, y, z: z - 10, color: col, material: mat, bone });
  };

  // Thick coiled jute-rope sole y=0..2
  for (let z = 2; z <= 17; z++) {
    const t = (z - 2) / 15;
    const halfW = t < 0.35 ? 2.8 + t * 1.2 : (t < 0.78 ? 3.2 + Math.sin(((t - 0.35) / 0.43) * Math.PI) * 0.7 : 3.5 * (1 - (t - 0.78) / 0.28));
    const iw = Math.max(1.8, halfW);
    for (let x = Math.floor(cx - iw); x <= Math.ceil(cx + iw); x++) {
      if (Math.abs(x - cx) > iw) continue;
      for (let y = 0; y <= 2; y++) {
        put(x, y, z, juteColor(x, y, z), 'thatch');
      }
    }
  }

  // Wide canvas forefoot arch strap across z=11..14
  for (let z = 11; z <= 14; z++) {
    const stripe = z === 12 || z === 13;
    for (let dx = -3; dx <= 3; dx++) {
      const adx = Math.abs(dx);
      const yTop = adx <= 1 ? 5 : (adx === 2 ? 4 : 3);
      put(cx + dx, yTop, z, canvasColor(cx + dx, yTop, z, stripe), 'fabric');
      if (adx === 3) {
        put(cx + dx, 3, z, canvasColor(cx + dx, 3, z, false), 'fabric');
      }
    }
  }

  // Canvas heel cup/sling strap y=3..6 along back curve z=2..6 (hollow top!)
  for (let z = 2; z <= 6; z++) {
    for (let dx = -3; dx <= 3; dx++) {
      const isBack = z <= 3 && Math.abs(dx) <= 2;
      const isSide = Math.abs(dx) === 3 && z >= 4 && z <= 6;
      if (!isBack && !isSide) continue;
      const yTop = z <= 4 ? 6 : 5;
      for (let y = 3; y <= yTop; y++) {
        put(cx + dx, y, z, canvasColor(cx + dx, y, z, y === 5), 'fabric');
      }
    }
  }
  // Heel tab loop connector
  put(cx, 6, 2, canvasColor(cx, 6, 2, true), 'fabric');
  // Side ankle-tie bridge connecting heel to forefoot on sole edge
  for (let z = 7; z <= 10; z++) {
    put(cx - 3, 3, z, canvasColor(cx - 3, 3, z, false), 'fabric');
    put(cx + 3, 3, z, canvasColor(cx + 3, 3, z, false), 'fabric');
  }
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
  name: '麻绳厚底凉鞋',
  nameEn: 'Rope-Soled Sandals',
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
  g.materialKeys = ['fabric'];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const voxelsL = [];
  const voxelsR = [];
  buildOneShoe(g, 7, false, voxelsL);
  buildOneShoe(g, 21, true, voxelsR);

  const wearable = {
    id,
    name: 'Rope-Soled Sandals',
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
  name: '麻绳厚底凉鞋',
  nameEn: 'Rope-Soled Sandals',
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
