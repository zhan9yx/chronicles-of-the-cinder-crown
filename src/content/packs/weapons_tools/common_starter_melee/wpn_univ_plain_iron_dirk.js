import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_iron_dirk';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 20;
const GRID_H = 66;
const GRID_D = 10;
const ALLOWED_MATS = Object.freeze(['forged_metal', 'fur', 'timber']);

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

function steelColor(x, y, z, ridge) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const r = ridge ? 28 : 0;
  return rgb(164 + r + n, 170 + r + n, 180 + r + n);
}

function leatherColor(x, y, z, rib) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const d = rib ? 16 : -8;
  return rgb(84 + d + n, 52 + d * 0.6 + n, 34 + d * 0.4 + n);
}

function woodColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  return rgb(124 + n, 82 + n * 0.8, 48 + n * 0.5);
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
  gripDiameterMeters: 0.032,
  bladeThicknessMeters: 0.01875,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.08125, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, 0.38125, 0]),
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
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  const cx = 10;
  const cz = 5;

  // Rounded wood pommel cap y=0..4
  for (let y = 0; y <= 4; y++) {
    const rx = (y === 0 || y === 4) ? 2.2 : 3.0;
    const rz = (y === 0 || y === 4) ? 1.5 : 2.1;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 <= 1.0) {
          g.set(x, y, z, woodColor(x, y, z), 'timber');
        }
      }
    }
  }

  // Leather-wrapped tapered waist grip y=5..21
  for (let y = 5; y <= 21; y++) {
    const t = (y - 5) / 16;
    const rx = 2.0 + Math.sin(t * Math.PI) * 0.45;
    const rz = 1.65;
    const rib = (y % 2) === 0;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 <= 1.05) {
          g.set(x, y, z, leatherColor(x, y, z, rib), 'fur');
        }
      }
    }
  }

  // Slightly upturned forged-steel shoulder guard y=22..25
  for (let dx = -7; dx <= 7; dx++) {
    const x = cx + dx;
    const lift = Math.floor((Math.abs(dx) / 7) * 1.4);
    for (let y = 22 + lift; y <= 24 + lift; y++) {
      const zHalf = Math.abs(dx) <= 3 ? 2 : 1;
      for (let z = cz - zHalf; z <= cz + zHalf; z++) {
        g.set(x, y, z, steelColor(x, y, z, y === 24 + lift), 'forged_metal');
      }
    }
  }

  // Diamond-section straight thrusting dirk blade y=25..60 (61 * 0.00625 = 0.38125m)
  for (let y = 25; y <= 60; y++) {
    const t = (y - 25) / (60 - 25);
    const halfW = t < 0.58 ? 3.2 - t * 0.9 : 2.68 * (1 - (t - 0.58) / 0.43);
    const iw = Math.max(0, Math.round(halfW));
    for (let x = cx - iw; x <= cx + iw; x++) {
      const adx = Math.abs(x - cx);
      const isSpine = adx === 0;
      const zHalf = (isSpine && t < 0.85) ? 1 : 0; // diamond thickness: 3 voxels center, 1 voxel edges
      for (let z = cz - zHalf; z <= cz + zHalf; z++) {
        g.set(x, y, z, steelColor(x, y, z, isSpine || adx === iw), 'forged_metal');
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
  name: '素铁护手短刀',
  nameEn: 'Plain Iron Belt Dirk',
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
