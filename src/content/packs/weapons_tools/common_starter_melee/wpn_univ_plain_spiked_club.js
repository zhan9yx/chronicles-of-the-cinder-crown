/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_plain_spiked_club.js
 * COMMON-03 Slice 3: 钉铁木棒狼牙棍 (Nail-Studded Plank Club)
 * VS = 0.008m, height = 106 voxels (0.848m), canonical materialKeys ['timber', 'iron', 'fabric'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_spiked_club';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'hammer_1h';
const DISPLAY_NAME_ZH = '钉铁木棒狼牙棍';
const DISPLAY_NAME_EN = 'Nail-Studded Plank Club';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric']);
const SPAN_Y = 106 * VOXEL_SIZE;

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'hammer_1h',
  attackClass: 'hammer_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.04,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.18, 0]),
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

function buildClubGrid() {
  const g = grid(24, 108, 24, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 12;
  const cz = 12;

  const cWoodDark = 0x4d331d;
  const cWoodMid = 0x734e2e;
  const cWoodLight = 0x946840;
  const cClothDark = 0x5c5346;
  const cClothMid = 0x877b67;
  const cClothLight = 0xa89b84;
  const cIronDark = 0x363b42;
  const cIronMid = 0x59606b;
  const cIronLight = 0x8c96a3;

  // 1. Club shaft & gradually swelling heavy timber barrel (y = 0..105)
  for (let y = 0; y <= 105; y += 1) {
    const isButt = y <= 5;
    const isGrip = y >= 6 && y <= 27;
    const isBand = y === 55 || y === 56 || y === 75 || y === 76 || y === 94 || y === 95;
    let r;
    if (isButt) {
      r = 2.8 - y * 0.1;
    } else if (isGrip) {
      r = 2.35;
    } else if (y < 98) {
      const t = (y - 27) / 71;
      r = 2.4 + Math.pow(t, 0.85) * 2.55;
    } else {
      const t = (y - 98) / 7;
      r = Math.max(1.8, 4.95 - t * 2.9);
    }
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        // Rough octagonal plank-hewn silhouette
        if (Math.hypot(dx, dz) > r + 0.12 || Math.abs(dx) + Math.abs(dz) > r * 1.42) continue;
        const x = cx + dx;
        const z = cz + dz;
        const n = hash3(x, y, z);

        if (isGrip) {
          const wrap = (y + dx + dz + 16) % 4;
          const col = wrap === 0 ? cClothDark : wrap === 2 ? cClothLight : cClothMid;
          setSafe(g, x, y, z, shade(col, (n - 0.5) * 18), 'fabric');
        } else if (isBand && Math.hypot(dx, dz) >= r - 1.2) {
          setSafe(g, x, y, z, shade(mixRgb(cIronDark, cIronLight, (y % 2 === 0) ? 0.65 : 0.35), (n - 0.5) * 16), 'iron');
        } else {
          const grain = Math.sin(x * 1.6 + z * 2.1 + y * 0.18);
          const col = shade(mixRgb(cWoodDark, mixRgb(cWoodMid, cWoodLight, 0.5 + grain * 0.38), 0.55), (n - 0.5) * 20);
          setSafe(g, x, y, z, col, 'timber');
        }
      }
    }
  }

  // 2. Protruding forged iron nails/spikes studded around the upper striking barrel
  const spikeRows = [62, 69, 82, 89, 98];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let i = 0; i < spikeRows.length; i += 1) {
    const sy = spikeRows[i];
    const t = (sy - 27) / 71;
    const baseR = Math.round(2.4 + Math.pow(Math.min(1, t), 0.85) * 2.55);
    const useDiag = i % 2 === 1;
    const activeDirs = useDiag ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : dirs;
    for (const [ox, oz] of activeDirs) {
      const len = useDiag ? 3 : 4;
      for (let s = -1; s <= len; s += 1) {
        const sx = cx + ox * (useDiag ? Math.round(baseR * 0.68) + Math.max(0, s) : baseR + s);
        const sz = cz + oz * (useDiag ? Math.round(baseR * 0.68) + Math.max(0, s) : baseR + s);
        const col = shade(mixRgb(cIronDark, cIronLight, Math.max(0, s) / len), (hash3(sx, sy, sz) - 0.5) * 14);
        setSafe(g, sx, sy, sz, col, 'iron');
        if (useDiag && s === 1) {
          // Ensure strict 6-connectivity for diagonal spike stems
          setSafe(g, sx - ox, sy, sz, shade(cIronMid, (hash3(sx, sy, sz) - 0.5) * 14), 'iron');
        }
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

  const g0 = buildClubGrid();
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
  weaponClass: 'hammer_1h',
  attackClass: 'hammer_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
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
