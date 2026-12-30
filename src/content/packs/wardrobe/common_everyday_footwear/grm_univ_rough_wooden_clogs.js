import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_rough_wooden_clogs';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 28;
const GRID_H = 12;
const GRID_D = 20;
const ALLOWED_MATS = Object.freeze(['timber', 'endgrain']);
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

function timberColor(x, y, z, carved) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const grain = Math.sin(z * 0.5 + x * 0.35) * 10;
  const c = carved ? -14 : 0;
  return rgb(168 + grain + c + n, 126 + grain * 0.8 + c + n, 76 + grain * 0.5 + n);
}

function endgrainColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const ring = Math.sin(Math.hypot(x % 7 - 3, z % 7 - 3) * 1.4) * 12;
  return rgb(134 + ring + n, 94 + ring * 0.8 + n, 54 + ring * 0.5 + n);
}

function buildOneClog(g, cx, isRight, voxelsOut) {
  const bone = isRight ? 'foot.R' : 'foot.L';
  const put = (x, y, z, col, mat) => {
    g.set(x, y, z, col, mat);
    voxelsOut.push({ x: x - 14, y, z: z - 10, color: col, material: mat, bone });
  };

  // Classic peasant sabot carved wooden clog with upturned sculpted toe & hollow heel opening
  for (let z = 2; z <= 17; z++) {
    const t = (z - 2) / 15;
    const halfW = t < 0.28 ? 2.4 + t * 2.2 : (t < 0.72 ? 3.0 + Math.sin(((t - 0.28) / 0.44) * Math.PI) * 0.75 : 3.4 * (1 - (t - 0.72) / 0.33));
    const iw = Math.max(1.4, halfW);
    // Upturned toe rockers slightly upward at z >= 15
    const yFloor = z >= 16 ? 2 : (z >= 14 ? 1 : 0);
    const yWallTop = z >= 11 ? 6 : (z >= 8 ? 7 : 6);

    for (let x = Math.floor(cx - iw); x <= Math.ceil(cx + iw); x++) {
      const dx = Math.abs(x - cx);
      if (dx > iw) continue;
      // Sole base & exposed endgrain heel/forefoot blocks
      const isBlock = (z <= 5 || (z >= 11 && z <= 13)) && yFloor === 0;
      put(x, yFloor, z, isBlock ? endgrainColor(x, yFloor, z) : timberColor(x, yFloor, z, false), isBlock ? 'endgrain' : 'timber');
      if (yFloor === 0) {
        put(x, 1, z, timberColor(x, 1, z, false), 'timber');
      }

      // Outer carved shell & enclosed rounded toe box (z >= 10), open hollow ankle cavity (z <= 9)
      const isRim = dx >= iw - 1.05 || z === 2 || z === 17;
      for (let y = yFloor + 1; y <= yWallTop; y++) {
        // Taper toe height smoothly at front tip
        if (z === 17 && y > 4) continue;
        if (z === 16 && y > 5) continue;
        if (z >= 10) {
          // Closed curved sabot vamp over toes
          const arch = yWallTop - (dx > 2.2 ? 1 : 0);
          if (y <= arch) {
            const shell = isRim || y === arch || y === yWallTop - 1;
            if (shell || z >= 13) {
              put(x, y, z, timberColor(x, y, z, y === arch && z === 11), 'timber');
            }
          }
        } else {
          // Open hollow heel/ankle opening (outer wall only)
          if (isRim && y <= 5) {
            put(x, y, z, y === 5 ? endgrainColor(x, y, z) : timberColor(x, y, z, false), y === 5 ? 'endgrain' : 'timber');
          }
        }
      }
    }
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
  name: '整木雕凿木屐',
  nameEn: 'Rough Wooden Clogs',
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
    name: 'Rough Wooden Clogs',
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
  name: '整木雕凿木屐',
  nameEn: 'Rough Wooden Clogs',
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
