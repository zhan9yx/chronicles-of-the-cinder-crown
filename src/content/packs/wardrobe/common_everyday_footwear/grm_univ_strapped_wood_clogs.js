import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_strapped_wood_clogs';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 28;
const GRID_H = 12;
const GRID_D = 20;
const ALLOWED_MATS = Object.freeze(['timber', 'fur']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'bladekin',
]);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); }
function rgb(r, g, b) { return (clamp(r) << 16) | (clamp(g) << 8) | clamp(b); }

function timberColor(x, y, z, heel) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const grain = Math.sin(z * 0.45 + x * 0.3) * 10;
  const h = heel ? -16 : 0;
  return rgb(158 + grain + h + n, 114 + grain * 0.8 + h + n, 68 + grain * 0.5 + n);
}

function leatherColor(x, y, z, rivet) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  if (rivet) return rgb(152 + n, 128 + n, 88 + n);
  return rgb(92 + n, 54 + n * 0.8, 32 + n * 0.5);
}

function buildOneClog(g, cx, isRight, voxelsOut) {
  const bone = isRight ? 'foot.R' : 'foot.L';
  const put = (x, y, z, col, mat) => {
    g.set(x, y, z, col, mat);
    voxelsOut.push({ x: x - 14, y, z: z - 10, color: col, material: mat, bone });
  };

  // Carved wooden platform clog sole y=0..2 with slightly raised heel block
  for (let z = 2; z <= 17; z++) {
    const t = (z - 2) / 15;
    const halfW = t < 0.35 ? 2.6 + t * 1.4 : (t < 0.78 ? 3.1 + Math.sin(((t - 0.35) / 0.43) * Math.PI) * 0.7 : 3.4 * (1 - (t - 0.78) / 0.28));
    const iw = Math.max(1.6, halfW);
    const yFloor = z >= 16 ? 1 : 0;
    const isHeel = z <= 6;
    for (let x = Math.floor(cx - iw); x <= Math.ceil(cx + iw); x++) {
      if (Math.abs(x - cx) > iw) continue;
      for (let y = yFloor; y <= 2; y++) {
        if (y === 0 && z >= 7 && z <= 9) continue; // subtle carved waist arch under sole
        put(x, y, z, timberColor(x, y, z, isHeel && y === 0), 'timber');
      }
    }
  }

  // Wide riveted leather instep arch band z=8..14 (hollow under-arch for foot!)
  for (let z = 8; z <= 14; z++) {
    const isFront = z === 14;
    for (let dx = -3; dx <= 3; dx++) {
      const adx = Math.abs(dx);
      const yTop = adx <= 1 ? (isFront ? 5 : 6) : (adx === 2 ? 5 : 4);
      const isRivet = (adx === 3) && (z === 9 || z === 11 || z === 13);
      if (adx === 3) {
        put(cx + dx, 3, z, leatherColor(cx + dx, 3, z, isRivet), 'fur');
        put(cx + dx, 4, z, leatherColor(cx + dx, 4, z, false), 'fur');
      } else {
        put(cx + dx, yTop, z, leatherColor(cx + dx, yTop, z, false), 'fur');
      }
    }
  }

  // Optional low leather heel lip along z=2..4
  for (let dx = -2; dx <= 2; dx++) {
    put(cx + dx, 3, 2, leatherColor(cx + dx, 3, 2, Math.abs(dx) === 2), 'fur');
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['footwear']),
    tags: Object.freeze(['garment', 'common_everyday', 'footwear', 'clogs']),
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
  name: '皮面硬底木鞋',
  nameEn: 'Leather-Strap Wooden Clogs',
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
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const voxelsL = [];
  const voxelsR = [];
  buildOneClog(g, 7, false, voxelsL);
  buildOneClog(g, 21, true, voxelsR);

  const wearable = {
    id,
    name: 'Leather-Strap Wooden Clogs',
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
  name: '皮面硬底木鞋',
  nameEn: 'Leather-Strap Wooden Clogs',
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
