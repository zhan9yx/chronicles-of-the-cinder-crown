import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_tied_reed_sandals';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 28;
const GRID_H = 14;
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

function reedColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 20;
  const rib = (z % 2 === 0) ? 12 : -10;
  return rgb(166 + rib + n, 152 + rib * 0.8 + n, 88 + rib * 0.5 + n);
}

function tieColor(x, y, z, accent) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const a = accent ? -22 : 0;
  return rgb(138 + a + n, 108 + a + n, 82 + a + n);
}

function buildOneShoe(g, cx, isRight, footOut, shinOut) {
  const footBone = isRight ? 'foot.R' : 'foot.L';
  const shinBone = isRight ? 'shin.R' : 'shin.L';
  const put = (x, y, z, col, mat) => {
    g.set(x, y, z, col, mat);
    const v = { x: x - 14, y, z: z - 10, color: col, material: mat, bone: y >= 6 ? shinBone : footBone };
    if (y >= 6) shinOut.push(v); else footOut.push(v);
  };

  // Woven reed sole y=0..1
  for (let z = 2; z <= 17; z++) {
    const t = (z - 2) / 15;
    const halfW = t < 0.35 ? 2.5 + t * 1.4 : (t < 0.78 ? 3.1 + Math.sin(((t - 0.35) / 0.43) * Math.PI) * 0.65 : 3.3 * (1 - (t - 0.78) / 0.28));
    const iw = Math.max(1.5, halfW);
    for (let x = Math.floor(cx - iw); x <= Math.ceil(cx + iw); x++) {
      if (Math.abs(x - cx) > iw) continue;
      put(x, 0, z, reedColor(x, 0, z), 'thatch');
      put(x, 1, z, reedColor(x, 1, z), 'thatch');
    }
  }

  // Toe cap loop arching across z=13..14
  for (let x = cx - 3; x <= cx + 3; x++) {
    const adx = Math.abs(x - cx);
    const archY = adx <= 1 ? 4 : (adx === 2 ? 3 : 2);
    put(x, archY, 13, reedColor(x, archY, 13), 'thatch');
    put(x, archY, 14, tieColor(x, archY, 14, false), 'fabric');
  }
  put(cx - 3, 2, 14, reedColor(cx - 3, 2, 14), 'thatch');
  put(cx + 3, 2, 14, reedColor(cx + 3, 2, 14), 'thatch');

  // Side uprights connecting sole to ankle wraps (z=4..9)
  for (let z = 5; z <= 12; z++) {
    const yTop = z <= 6 ? 6 : (z <= 9 ? 5 : 3);
    for (let y = 2; y <= yTop; y++) {
      if (z >= 10 && y > 2) continue;
      put(cx - 3, y, z, y === yTop ? tieColor(cx - 3, y, z, true) : reedColor(cx - 3, y, z), y === yTop ? 'fabric' : 'thatch');
      put(cx + 3, y, z, y === yTop ? tieColor(cx + 3, y, z, true) : reedColor(cx + 3, y, z), y === yTop ? 'fabric' : 'thatch');
    }
  }
  // Rear heel post rising to ankle ring
  for (let y = 2; y <= 9; y++) {
    put(cx - 1, y, 3, y >= 6 ? tieColor(cx - 1, y, 3, false) : reedColor(cx - 1, y, 3), y >= 6 ? 'fabric' : 'thatch');
    put(cx + 1, y, 3, y >= 6 ? tieColor(cx + 1, y, 3, false) : reedColor(cx + 1, y, 3), y >= 6 ? 'fabric' : 'thatch');
    put(cx, y, 3, y >= 6 ? tieColor(cx, y, 3, true) : reedColor(cx, y, 3), y >= 6 ? 'fabric' : 'thatch');
  }

  // Hollow crisscross fabric ankle-tie bands rising to y=9
  for (let y = 6; y <= 9; y++) {
    const isBand = (y === 6 || y === 8 || y === 9);
    if (!isBand) {
      // Spiral bridge connectors so ankle tie stays 26-connected
      put(cx - 3, y, 6, tieColor(cx - 3, y, 6, true), 'fabric');
      put(cx + 3, y, 6, tieColor(cx + 3, y, 6, true), 'fabric');
      continue;
    }
    for (let dx = -3; dx <= 3; dx++) {
      for (let z = 3; z <= 9; z++) {
        const dz = z - 6;
        const ring = Math.hypot(dx / 3.0, dz / 3.0);
        if (ring >= 0.72 && ring <= 1.12) {
          put(cx + dx, y, z, tieColor(cx + dx, y, z, y === 8), 'fabric');
        }
      }
    }
  }
  // Side bow knot tails at y=8
  const kDir = isRight ? 1 : -1;
  put(cx + kDir * 4, 8, 6, tieColor(cx + kDir * 4, 8, 6, true), 'fabric');
  put(cx + kDir * 4, 7, 7, tieColor(cx + kDir * 4, 7, 7, false), 'fabric');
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
  name: '绑脚芦苇草鞋',
  nameEn: 'Ankle-Tied Reed Sandals',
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

  const footL = [];
  const shinL = [];
  const footR = [];
  const shinR = [];
  buildOneShoe(g, 7, false, footL, shinL);
  buildOneShoe(g, 21, true, footR, shinR);

  const wearable = {
    id,
    name: 'Ankle-Tied Reed Sandals',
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
      { bone: 'foot.L', voxels: footL },
      { bone: 'shin.L', voxels: shinL },
      { bone: 'foot.R', voxels: footR },
      { bone: 'shin.R', voxels: shinR },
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
  name: '绑脚芦苇草鞋',
  nameEn: 'Ankle-Tied Reed Sandals',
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
