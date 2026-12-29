import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_rusty_utility_dagger';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 18;
const GRID_H = 60;
const GRID_D = 10;
const ALLOWED_MATS = Object.freeze(['iron', 'soil', 'timber']);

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

function rustColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 24;
  return rgb(138 + n, 76 + n * 0.6, 42 + n * 0.4);
}

function ironColor(x, y, z, edge) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const e = edge ? 24 : 0;
  return rgb(110 + e + n, 114 + e + n, 120 + e + n);
}

function woodColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  return rgb(104 + n, 72 + n * 0.8, 44 + n * 0.5);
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
  tipPoint: Object.freeze([0, 0.34375, 0]),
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

  const cx = 9;
  const cz = 5;

  // Rough whittled wood grip y=0..20 with iron butt cap & pin rivets
  for (let y = 0; y <= 20; y++) {
    const isCap = y <= 1;
    const rx = y === 0 ? 1.8 : 2.15;
    const rz = 1.6;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 <= 1.05) {
          const isRivet = (y === 6 || y === 14) && Math.abs(x - cx) <= 0.5;
          const isIron = isCap || isRivet;
          g.set(x, y, z, isIron ? ironColor(x, y, z, false) : woodColor(x, y, z), isIron ? 'iron' : 'timber');
        }
      }
    }
  }

  // Small rusted oval iron guard y=20..22
  for (let y = 20; y <= 22; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        if (Math.abs(x - cx) === 5 && Math.abs(z - cz) === 2) continue;
        const rusty = hash3(x, y, z + 5) > 0.52;
        g.set(x, y, z, rusty ? rustColor(x, y, z) : ironColor(x, y, z, false), rusty ? 'soil' : 'iron');
      }
    }
  }

  // Short narrow utility dagger blade y=23..54 (55 * 0.00625 = 0.34375m)
  for (let y = 23; y <= 54; y++) {
    const t = (y - 23) / (54 - 23);
    const halfW = t < 0.65 ? 2.6 - t * 0.35 : 2.37 * (1 - (t - 0.65) / 0.36);
    const iw = Math.max(0, Math.round(halfW));
    for (let x = cx - iw; x <= cx + iw; x++) {
      const adx = Math.abs(x - cx);
      const isEdge = adx === iw && iw > 0;
      // Rust patches clustered near guard & spine
      const rustMask = (1 - t) * 0.45 + (hash3(x * 2, y, 7) * 0.72);
      const isRust = rustMask > 0.68 && !isEdge;
      for (let z = cz; z <= cz + (t > 0.85 ? 0 : 1); z++) {
        g.set(x, y, z, isRust ? rustColor(x, y, z) : ironColor(x, y, z, isEdge), isRust ? 'soil' : 'iron');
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
  name: '生锈日用短匕',
  nameEn: 'Rusty Utility Dagger',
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
