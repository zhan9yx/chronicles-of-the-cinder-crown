import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_iron_longsword';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 38;
const GRID_H = 192;
const GRID_D = 10;
const ALLOWED_MATS = Object.freeze(['forged_metal', 'iron', 'fur']);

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

function steelColor(x, y, z, edge, fuller) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  if (fuller) return rgb(104 + n, 110 + n, 118 + n);
  if (edge) return rgb(196 + n, 202 + n, 212 + n);
  return rgb(156 + n, 162 + n, 172 + n);
}

function ironColor(x, y, z, highlight) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const b = highlight ? 20 : 0;
  return rgb(76 + b + n, 80 + b + n, 88 + b + n);
}

function leatherColor(x, y, z, wrapRidge) {
  const n = (hash3(x, y, z) - 0.5) * 14;
  const d = wrapRidge ? 14 : -10;
  return rgb(92 + d + n, 58 + d * 0.7 + n, 38 + d * 0.5 + n);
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
  gripDiameterMeters: 0.034,
  bladeThicknessMeters: 0.01875,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.1375, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, 1.18125, 0]),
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

  const cx = 19;
  const cz = 5;

  // Disc pommel y=0..7 (iron)
  for (let y = 0; y <= 7; y++) {
    const dy = (y - 3.5) / 3.8;
    const rx = Math.max(1.2, Math.sqrt(Math.max(0, 1 - dy * dy)) * 4.2);
    const rz = Math.max(1.2, Math.sqrt(Math.max(0, 1 - dy * dy)) * 2.6);
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 <= 1.0) {
          g.set(x, y, z, ironColor(x, y, z, y >= 5 || Math.abs(x - cx) < 1.5), 'iron');
        }
      }
    }
  }

  // Leather-wrapped straight grip y=7..36 (fur)
  for (let y = 7; y <= 36; y++) {
    const swell = 1.0 + Math.sin(((y - 7) / 29) * Math.PI) * 0.14;
    const rx = 2.1 * swell;
    const rz = 1.65 * swell;
    const ridge = ((y + Math.round(cz)) % 3) === 0;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 <= 1.05) {
          g.set(x, y, z, leatherColor(x, y, z, ridge), 'fur');
        }
      }
    }
  }

  // Straight plain iron crossguard y=36..41 with subtle flared quillons
  for (let y = 36; y <= 41; y++) {
    const isCenter = y >= 36 && y <= 41;
    const halfW = (y >= 37 && y <= 40) ? 16 : 6;
    for (let x = cx - halfW; x <= cx + halfW; x++) {
      const dist = Math.abs(x - cx);
      const flare = dist >= 13 && y >= 37 && y <= 40;
      const zHalf = dist <= 4 ? 2 : (flare ? 2 : 1);
      for (let z = cz - zHalf; z <= cz + zHalf; z++) {
        if (isCenter && (y === 36 || y === 41) && dist > 6) continue;
        g.set(x, y, z, ironColor(x, y, z, y === 40 || flare), 'iron');
      }
    }
  }

  // Long double-edged forged steel blade y=41..188 (total height = 189 * 0.00625 = 1.18125m)
  for (let y = 41; y <= 188; y++) {
    const t = (y - 41) / (188 - 41);
    let halfW;
    if (t < 0.78) {
      halfW = 4.2 - (t / 0.78) * 1.15;
    } else {
      const u = (t - 0.78) / 0.22;
      halfW = 3.05 * Math.pow(1 - u, 0.85);
    }
    const iw = Math.max(0, Math.round(halfW));
    const hasFuller = t > 0.04 && t < 0.56;
    const zHalf = t > 0.88 ? 0 : 1; // 3 voxels thick max = 0.01875m, tapering to 1 at tip

    for (let x = cx - iw; x <= cx + iw; x++) {
      const adx = Math.abs(x - cx);
      const isEdge = adx >= iw && iw >= 1;
      const isFuller = hasFuller && adx === 0;
      for (let z = cz - zHalf; z <= cz + zHalf; z++) {
        if (isEdge && Math.abs(z - cz) > 0 && iw >= 2) continue; // crisp beveled edge
        const mat = isFuller ? 'iron' : 'forged_metal';
        g.set(x, y, z, steelColor(x, y, z, isEdge, isFuller), mat);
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
  name: '制式素面铁长剑',
  nameEn: 'Plain Iron Longsword',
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
