import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_heavy_butcher_cleaver';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 32;
const GRID_H = 112;
const GRID_D = 10;
const ALLOWED_MATS = Object.freeze(['iron', 'forged_metal', 'timber']);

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

function ironColor(x, y, z, dark) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const d = dark ? -16 : 0;
  return rgb(92 + d + n, 96 + d + n, 102 + d + n);
}

function edgeSteelColor(x, y, z, bright) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const b = bright ? 26 : 0;
  return rgb(176 + b + n, 182 + b + n, 192 + b + n);
}

function woodColor(x, y, z, grainShift) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const g = Math.sin(y * 0.35 + grainShift) * 12;
  return rgb(118 + g + n, 80 + g * 0.7 + n, 48 + g * 0.5 + n);
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'axe_1h']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'axe_1h',
  attackClass: 'axe_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.038,
  bladeThicknessMeters: 0.025,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.1875, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, 0.66875, 0]),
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

  // Long heavy butcher hog-splitter handle y=0..62 (total height 107 * 0.00625 = 0.66875m, valid for axe_1h [0.65, 1.05]m)
  for (let y = 0; y <= 62; y++) {
    const t = y / 62;
    const xCenter = 9 + Math.sin(t * Math.PI * 0.9) * -0.8;
    const halfW = (y < 6) ? 3 : 2;
    const isFerrule = (y >= 0 && y <= 3) || (y >= 58 && y <= 62);
    const isRivet = (y === 14 || y === 30 || y === 46);
    for (let x = Math.round(xCenter - halfW); x <= Math.round(xCenter + halfW); x++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        if (Math.abs(x - Math.round(xCenter)) === halfW && Math.abs(z - cz) === 2 && !isFerrule) continue;
        if (isFerrule || (isRivet && x === Math.round(xCenter) && Math.abs(z - cz) >= 1)) {
          g.set(x, y, z, ironColor(x, y, z, y === 0), 'iron');
        } else {
          g.set(x, y, z, woodColor(x, y, z, x * 0.8), 'timber');
        }
      }
    }
  }

  // Broad heavy rectangular cleaver head y=60..106 with thick iron spine, ground forged edge & hanging hole
  for (let y = 60; y <= 106; y++) {
    const t = (y - 60) / 46;
    const xSpine = 6;
    const xEdge = t > 0.94 ? 22 : (t > 0.88 ? 24 : 25);
    for (let x = xSpine; x <= xEdge; x++) {
      // Classic butcher hanging hole near top-front corner
      const dxHole = x - 20;
      const dyHole = y - 99;
      if (dxHole * dxHole + dyHole * dyHole <= 5.5) continue;

      const isSpine = x <= 9;
      const isBevel = x >= xEdge - 3;
      const isVeryEdge = x >= xEdge - 1;
      const zHalf = isSpine ? 2 : (isBevel ? 0 : 1);

      for (let z = cz - zHalf; z <= cz + zHalf; z++) {
        if (isBevel) {
          g.set(x, y, z, edgeSteelColor(x, y, z, isVeryEdge), 'forged_metal');
        } else {
          g.set(x, y, z, ironColor(x, y, z, isSpine && x === 6), 'iron');
        }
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
  name: '厚背铁质菜刀',
  nameEn: 'Heavy Iron Cleaver',
  category: 'weapon_tool',
  subKind: 'axe_1h',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'weapon.melee',
  weaponClass: 'axe_1h',
  attackClass: 'axe_1h',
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
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'axe_1h']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
