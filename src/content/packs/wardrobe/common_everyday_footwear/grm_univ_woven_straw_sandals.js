import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_woven_straw_sandals';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 28;
const GRID_H = 12;
const GRID_D = 20;
const ALLOWED_MATS = Object.freeze(['thatch', 'fabric']);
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

function strawColor(x, y, z, rim) {
  const n = (hash3(x, y, z) - 0.5) * 20;
  const braid = ((x + z) % 2 === 0) ? 14 : -12;
  const b = rim ? 10 : 0;
  return rgb(196 + braid + b + n, 166 + braid * 0.8 + b + n, 98 + braid * 0.6 + n);
}

function cordColor(x, y, z, dark) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const d = dark ? -18 : 0;
  return rgb(156 + d + n, 128 + d + n, 88 + d + n);
}

function buildOneShoe(g, cx, isRight, voxelsOut) {
  const bone = isRight ? 'foot.R' : 'foot.L';
  const sign = isRight ? 1 : -1;
  const put = (x, y, z, col, mat) => {
    g.set(x, y, z, col, mat);
    if (voxelsOut) voxelsOut.push({ x: x - 14, y, z: z - 10, color: col, material: mat, bone });
  };

  // Braided straw sole y=0..1, tapered heel-to-toe footprint
  for (let z = 2; z <= 17; z++) {
    const t = (z - 2) / 15;
    const halfW = t < 0.35 ? 2.6 + t * 1.4 : (t < 0.78 ? 3.1 + Math.sin(((t - 0.35) / 0.43) * Math.PI) * 0.65 : 3.4 * (1 - (t - 0.78) / 0.28));
    const iw = Math.max(1.5, halfW);
    for (let x = Math.floor(cx - iw); x <= Math.ceil(cx + iw); x++) {
      const dx = Math.abs(x - cx);
      if (dx > iw) continue;
      const isEdge = dx >= iw - 0.9 || z === 2 || z === 17;
      put(x, 0, z, strawColor(x, 0, z, false), 'thatch');
      if (isEdge || (z >= 3 && z <= 16)) {
        put(x, 1, z, isEdge ? cordColor(x, 1, z, true) : strawColor(x, 1, z, false), isEdge ? 'fabric' : 'thatch');
      }
    }
  }

  // Front V-thong straw straps rising from toe center (z=14) back to forefoot sides (z=9)
  for (let s = 0; s <= 5; s++) {
    const z = 14 - s;
    const y = Math.round(2 + Math.sin((s / 5) * Math.PI * 0.75) * 2.1);
    const spread = 0.6 + (s / 5) * 2.6;
    const xL = Math.round(cx - spread);
    const xR = Math.round(cx + spread);
    put(xL, y, z, s <= 1 ? cordColor(xL, y, z, false) : strawColor(xL, y, z, true), s <= 1 ? 'fabric' : 'thatch');
    put(xR, y, z, s <= 1 ? cordColor(xR, y, z, false) : strawColor(xR, y, z, true), s <= 1 ? 'fabric' : 'thatch');
    if (s === 5) {
      for (let yy = 2; yy <= y; yy++) {
        put(xL, yy, z, cordColor(xL, yy, z, false), 'fabric');
        put(xR, yy, z, cordColor(xR, yy, z, false), 'fabric');
      }
    }
  }
  // Toe post connecting V-thong to sole at z=14
  put(cx, 2, 14, cordColor(cx, 2, 14, true), 'fabric');

  // Heel loop strap rising to y=5 along rear curve z=2..6 (hollow inside!)
  const heelPts = [
    [cx - 3, 2, 6], [cx - 3, 3, 5], [cx - 3, 4, 4], [cx - 2, 5, 3], [cx - 1, 5, 2],
    [cx, 5, 2], [cx + 1, 5, 2], [cx + 2, 5, 3], [cx + 3, 4, 4], [cx + 3, 3, 5], [cx + 3, 2, 6],
  ];
  for (const [hx, hy, hz] of heelPts) {
    put(hx, hy, hz, cordColor(hx, hy, hz, false), 'fabric');
    if (hy >= 3 && (hz === 2 || Math.abs(hx - cx) === 3)) {
      put(hx, hy - 1, hz, strawColor(hx, hy - 1, hz, true), 'thatch');
    }
  }
  // Subtle asymmetry knot on outer heel
  put(cx + sign * 3, 4, 3, cordColor(cx + sign * 3, 4, 3, true), 'fabric');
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
  name: '手工编织草鞋',
  nameEn: 'Woven Straw Sandals',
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
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);

  const voxelsL = [];
  const voxelsR = [];
  buildOneShoe(g, 7, false, voxelsL);
  buildOneShoe(g, 21, true, voxelsR);

  const wearable = {
    id,
    name: 'Woven Straw Sandals',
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
  const handle = finish(id, targetGrid, opts, {
    atomicSpec,
    garmentMeta,
    furnishingMeta,
    wearable,
    grid: targetGrid,
    groundOffsetY: 0,
    kineticParts: [],
  });
  return handle;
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
  name: '手工编织草鞋',
  nameEn: 'Woven Straw Sandals',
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
