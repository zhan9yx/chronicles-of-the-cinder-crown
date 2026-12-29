/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_chipped_felling_axe.js
 * COMMON-03 Slice 3: 缺口长柄伐木斧 (Chipped Felling Axe)
 * VS = 0.008m, height = 165 voxels (1.320m), canonical materialKeys ['iron', 'timber', 'endgrain'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_chipped_felling_axe';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'axe_2h';
const DISPLAY_NAME_ZH = '缺口长柄伐木斧';
const DISPLAY_NAME_EN = 'Chipped Felling Axe';
const MATERIAL_KEYS = Object.freeze(['iron', 'timber', 'endgrain']);
const SPAN_Y = 165 * VOXEL_SIZE;

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'axe_2h',
  attackClass: 'axe_2h',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.038,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.24, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 0.62, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'weapon.melee', SUB_KIND]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function mixRgb(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (clampByte(ar + (br - ar) * k) << 16) | (clampByte(ag + (bg - ag) * k) << 8) | clampByte(ab + (bb - ab) * k);
}

function shade(hex, delta) {
  return (clampByte(((hex >> 16) & 255) + delta) << 16) | (clampByte(((hex >> 8) & 255) + delta) << 8) | clampByte((hex & 255) + delta);
}

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function buildFellingAxeGrid() {
  const g = grid(42, 168, 16, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const baseCx = 14;
  const cz = 8;

  const cWoodDark = 0x563921;
  const cWoodMid = 0x7c5433;
  const cWoodLight = 0x9c6e45;
  const cEndDark = 0x7a593b;
  const cEndLight = 0xb88f63;
  const cIronDark = 0x363a40;
  const cIronMid = 0x585e68;
  const cIronLight = 0x828a96;
  const cIronEdge = 0xb6bec7;

  // 1. Long curved felling haft (y = 0..164) with exposed endgrain at butt (y=0..1) and crown (y=163..164)
  for (let y = 0; y <= 164; y += 1) {
    const t = y / 164;
    const curveX = Math.sin(t * Math.PI * 1.1) * 2.2 - (t < 0.08 ? (0.08 - t) * 24 : 0);
    const cx = baseCx + curveX;
    const rx = y <= 7 ? 3.0 - y * 0.1 : y >= 134 ? 2.5 : 2.3;
    const rz = y <= 7 ? 2.2 - y * 0.05 : 1.85;

    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        const x = Math.round(cx + dx);
        const z = cz + dz;
        const n = hash3(x, y, z);

        if (y <= 1 || y >= 163) {
          const ring = Math.sin(Math.hypot(dx, dz) * 3.1);
          const col = shade(mixRgb(cEndDark, cEndLight, 0.5 + ring * 0.4), (n - 0.5) * 18);
          setSafe(g, x, y, z, col, 'endgrain');
        } else {
          const grain = Math.sin(x * 1.6 + z * 2.4 + y * 0.12);
          const col = shade(mixRgb(cWoodDark, mixRgb(cWoodMid, cWoodLight, 0.5 + grain * 0.35), 0.5 + t * 0.2), (n - 0.5) * 20);
          setSafe(g, x, y, z, col, 'timber');
        }
      }
    }
  }

  // 2. Broad heavy chipped felling iron axe head (y = 136..162)
  for (let y = 136; y <= 162; y += 1) {
    const cx = baseCx + Math.sin((y / 164) * Math.PI * 1.1) * 2.2;
    const vt = (y - 136) / 26;
    const xMin = y >= 143 && y <= 156 ? Math.round(cx - 5) : Math.round(cx - 3);
    const flair = Math.pow(Math.max(0, 1 - Math.abs(vt - 0.48) * 1.5), 1.15);
    const xMax = Math.round(cx + 8 + flair * 13);

    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const isPoll = dx < -2;
      const isEye = dx >= -2 && dx <= 3;

      if ((isPoll || isEye) && (y < 142 || y > 157)) continue;

      const bitProgress = dx > 3 ? (dx - 3) / Math.max(1, xMax - cx - 3) : 0;

      // Authentic chipped notches carved out of the cutting edge
      if (bitProgress > 0.72) {
        const notch1 = Math.abs(y - 144) <= 1 && bitProgress > 0.76;
        const notch2 = y === 153 && bitProgress > 0.74;
        const notch3 = Math.abs(y - 138) <= 0 && bitProgress > 0.84;
        if (notch1 || notch2 || notch3) continue;
      }

      const halfZ = isPoll || isEye ? 2 : bitProgress > 0.78 ? 0 : bitProgress > 0.44 ? 1 : 2;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const z = cz + dz;
        const n = hash3(x, y, z);
        let col;
        if (bitProgress > 0.82) {
          col = cIronEdge;
        } else if (bitProgress > 0.46) {
          col = mixRgb(cIronMid, cIronLight, (bitProgress - 0.46) / 0.36);
        } else if (isPoll && x === xMin) {
          col = cIronLight;
        } else {
          col = mixRgb(cIronDark, cIronMid, 0.42 + (dz === 0 ? 0.25 : 0));
        }
        setSafe(g, x, y, z, shade(col, (n - 0.5) * 18), 'iron');
      }
    }
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g0 = buildFellingAxeGrid();
  const outGrid = lodLevel >= 1 ? g0.downsample(2) : g0;
  if (lodLevel >= 1 && typeof outGrid.pruneFloatingVoxels === 'function') outGrid.pruneFloatingVoxels();
  if (typeof ctx.inspectGrid === 'function') ctx.inspectGrid(outGrid);

  return finish(entryId, outGrid, { ...ctx, lodLevel }, { atomicSpec, furnishingMeta, weaponMeta });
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
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'weapon_tool',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  standardId: 'weapon.melee',
  weaponClass: 'axe_2h',
  attackClass: 'axe_2h',
  gripMode: 'two_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  tipPoint: weaponMeta.tipPoint,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'weapon.melee', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
