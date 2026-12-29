import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_kitchen_paring_knife';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 16;
const GRID_H = 56;
const GRID_D = 10;
const ALLOWED_MATS = Object.freeze(['iron', 'timber']);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function bladeColor(x, y, z, edge, spine) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const boost = edge ? 32 : (spine ? -18 : 0);
  return rgb(146 + boost + n, 150 + boost + n, 158 + boost + n);
}

function woodColor(x, y, z, worn) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const d = worn ? 18 : 0;
  return rgb(128 + d + n, 92 + d * 0.8 + n, 58 + d * 0.5 + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'dagger']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'dagger',
  attackClass: 'dagger',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.030,
  bladeThicknessMeters: 0.0125,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.06875, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, 0.31875, 0]),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const cz = 5;

  // Full-tang worn wooden kitchen handle y=0..20 with 3 iron rivets
  for (let y = 0; y <= 20; y++) {
    const t = y / 20;
    const xMin = Math.round(6 - Math.sin(t * Math.PI * 0.85) * 0.8);
    const xMax = Math.round(10 + (1 - t) * 0.4);
    for (let x = xMin; x <= xMax; x++) {
      const isTang = (x === 8 && y >= 1 && y <= 20);
      const isRivet = (y === 4 || y === 10 || y === 16) && x === 8;
      for (let z = cz - 1; z <= cz + 1; z++) {
        if (isRivet || (isTang && z === cz)) {
          g.set(x, y, z, bladeColor(x, y, z, isRivet, false), 'iron');
        } else {
          g.set(x, y, z, woodColor(x, y, z, y > 6 && y < 16), 'timber');
        }
      }
    }
  }

  // Asymmetric single-edged carving/paring blade y=21..50 (51 * 0.00625 = 0.31875m)
  for (let y = 21; y <= 50; y++) {
    const t = (y - 21) / (50 - 21);
    const spineX = 6; // straight back spine
    const edgeX = t < 0.55
      ? Math.round(11.5 - t * 0.8)
      : Math.round(11.06 - Math.pow((t - 0.55) / 0.45, 1.35) * 5.1);
    for (let x = spineX; x <= Math.max(spineX, edgeX); x++) {
      const isSpine = x === spineX;
      const isEdge = x === edgeX && edgeX > spineX;
      const zEnd = (isSpine && t < 0.85) ? cz + 1 : cz;
      for (let z = cz; z <= zEnd; z++) {
        g.set(x, y, z, bladeColor(x, y, z, isEdge, isSpine), 'iron');
      }
    }
  }

  g.pruneFloatingVoxels();
  const targetGrid = isLod1 ? g.downsample(2) : g;

  return finish(id, targetGrid, ctx, {
    atomicSpec,
    weaponMeta,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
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
  packId: 'pack_weapons_common_starter_melee',
  name: '磨旧铁柄切肉刀',
  nameEn: 'Worn Kitchen Carving Knife',
  category: 'weapon_tool',
  subKind: 'dagger',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'weapon.melee',
  weaponClass: 'dagger',
  attackClass: 'dagger',
  gripMode: 'one_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  tipPoint: weaponMeta.tipPoint,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'dagger']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
