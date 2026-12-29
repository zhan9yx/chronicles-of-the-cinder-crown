import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_blunt_militia_blade';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 34;
const GRID_H = 174;
const GRID_D = 10;
const ALLOWED_MATS = Object.freeze(['iron', 'timber', 'fur']);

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

function ironColor(x, y, z, edge, wear) {
  const n = (hash3(x, y, z) - 0.5) * 20;
  const e = edge ? 26 : 0;
  const w = wear ? -18 : 0;
  return rgb(118 + e + w + n, 122 + e + w + n, 128 + e + w + n);
}

function woodColor(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const grain = Math.sin(x * 1.4 + y * 0.25) * 10;
  return rgb(112 + grain + n, 76 + grain * 0.7 + n, 46 + grain * 0.4 + n);
}

function furWrap(x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 14;
  return rgb(78 + n, 52 + n, 36 + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'sword_1h']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'sword_1h',
  attackClass: 'sword_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  bladeThicknessMeters: 0.01875,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.11875, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, 1.0625, 0]),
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

  const cx = 17;
  const cz = 5;

  // Heavy chamfered octagonal iron pommel y=0..6
  for (let y = 0; y <= 6; y++) {
    const half = (y === 0 || y === 6) ? 2 : 3;
    for (let x = cx - half; x <= cx + half; x++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        if (Math.abs(x - cx) === 3 && Math.abs(z - cz) === 2) continue;
        g.set(x, y, z, ironColor(x, y, z, y >= 5, y === 0), 'iron');
      }
    }
  }

  // Timber grip with two leather binding bands y=6..31
  for (let y = 6; y <= 31; y++) {
    const isBand = (y >= 11 && y <= 13) || (y >= 22 && y <= 24);
    const rx = isBand ? 2.5 : 2.15;
    const rz = isBand ? 2.0 : 1.7;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 <= 1.05) {
          g.set(x, y, z, isBand ? furWrap(x, y, z) : woodColor(x, y, z), isBand ? 'fur' : 'timber');
        }
      }
    }
  }

  // Slightly downturned chunky militia crossguard y=30..36
  for (let dx = -13; dx <= 13; dx++) {
    const x = cx + dx;
    const drop = Math.floor((Math.abs(dx) / 13) * 2.2);
    const y0 = 32 - drop;
    const y1 = 36 - drop;
    const zHalf = Math.abs(dx) <= 4 ? 2 : 1;
    for (let y = y0; y <= y1; y++) {
      for (let z = cz - zHalf; z <= cz + zHalf; z++) {
        g.set(x, y, z, ironColor(x, y, z, y === y1, false), 'iron');
      }
    }
  }

  // Broader blunt arming-sword blade y=36..169 (170 * 0.00625 = 1.0625m)
  for (let y = 36; y <= 169; y++) {
    const t = (y - 36) / (169 - 36);
    let halfW;
    if (t < 0.82) {
      halfW = 4.6 - (t / 0.82) * 0.8;
    } else {
      const u = (t - 0.82) / 0.18;
      // Blunt militia tip (stays slightly rounded instead of needle point)
      halfW = 3.8 * (1 - u * 0.72);
    }
    const iw = Math.max(1, Math.round(halfW));
    const zHalf = 1; // 3 voxels thick = 0.01875m

    for (let x = cx - iw; x <= cx + iw; x++) {
      const adx = Math.abs(x - cx);
      // Small battle nick on one edge near y=118 and y=86
      const nick = ((y === 118 || y === 119) && x === cx + iw) || (y === 86 && x === cx - iw);
      if (nick) continue;
      const isEdge = adx >= iw;
      const isWear = hash3(x, y, 3) > 0.78;
      for (let z = cz - zHalf; z <= cz + zHalf; z++) {
        if (isEdge && Math.abs(z - cz) > 0 && t > 0.05) continue;
        g.set(x, y, z, ironColor(x, y, z, isEdge, isWear), 'iron');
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
  name: '民兵钝口直剑',
  nameEn: 'Blunt Militia Arming Sword',
  category: 'weapon_tool',
  subKind: 'sword_1h',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'weapon.melee',
  weaponClass: 'sword_1h',
  attackClass: 'sword_1h',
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
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'sword_1h']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
