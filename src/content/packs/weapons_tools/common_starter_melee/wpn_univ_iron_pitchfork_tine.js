/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_iron_pitchfork_tine.js
 * COMMON-03 Slice 3: 三齿农用铁草叉 (Iron Farm Pitchfork)
 * VS = 0.008m, height = 240 voxels (1.920m), canonical materialKeys ['iron', 'timber', 'endgrain'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_iron_pitchfork_tine';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'polearm';
const DISPLAY_NAME_ZH = '三齿农用铁草叉';
const DISPLAY_NAME_EN = 'Iron Farm Pitchfork';
const MATERIAL_KEYS = Object.freeze(['iron', 'timber', 'endgrain']);
const SPAN_Y = 240 * VOXEL_SIZE;

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'polearm',
  attackClass: 'polearm',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.36, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 0.86, 0]),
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

function buildPitchforkGrid() {
  const g = grid(28, 242, 16, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 14;
  const cz = 8;

  const cWoodDark = 0x5d4126;
  const cWoodMid = 0x845e39;
  const cWoodLight = 0xa87c50;
  const cEndDark = 0x7b5c3e;
  const cEndLight = 0xbe9567;
  const cIronDark = 0x383d44;
  const cIronMid = 0x5a616c;
  const cIronLight = 0x858e99;
  const cIronTip = 0xbac2cc;

  // 1. Long slender ashwood shaft (y = 0..186), diameter ~4-5 voxels (0.032..0.040m <= 0.055m)
  for (let y = 0; y <= 186; y += 1) {
    const r = 2.15;
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dx * dx + dz * dz > r * r + 0.15) continue;
        const x = cx + dx;
        const z = cz + dz;
        const n = hash3(x, y, z);
        if (y <= 1) {
          const ring = Math.sin(Math.hypot(dx, dz) * 3.0);
          setSafe(g, x, y, z, shade(mixRgb(cEndDark, cEndLight, 0.5 + ring * 0.4), (n - 0.5) * 16), 'endgrain');
        } else {
          const grain = Math.sin(x * 1.8 + z * 2.2 + y * 0.12);
          setSafe(g, x, y, z, shade(mixRgb(cWoodDark, mixRgb(cWoodMid, cWoodLight, 0.5 + grain * 0.35), 0.55), (n - 0.5) * 18), 'timber');
        }
      }
    }
  }

  // 2. Tapered forged-iron socket ferrule (y = 182..203)
  for (let y = 182; y <= 203; y += 1) {
    const t = (y - 182) / 21;
    const r = 2.55 - t * 0.7;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (dx * dx + dz * dz > r * r + 0.15) continue;
        const isRing = y === 182 || y === 189 || y === 196;
        const col = shade(isRing ? cIronLight : mixRgb(cIronDark, cIronMid, 0.55 + t * 0.25), (hash3(dx, y, dz) - 0.5) * 16);
        setSafe(g, cx + dx, y, cz + dz, col, 'iron');
      }
    }
  }

  // 3. Curved forged-iron yoke crossbar connecting socket to 3 tines (y = 202..209)
  for (let x = cx - 9; x <= cx + 9; x += 1) {
    const dx = Math.abs(x - cx);
    const yBase = 202 + Math.round((dx / 9) * 5);
    const yTop = yBase + 2;
    for (let y = yBase; y <= yTop; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (dx > 6 && Math.abs(dz) === 1 && y === yTop) continue;
        const col = shade(mixRgb(cIronDark, cIronMid, 0.6), (hash3(x, y, dz) - 0.5) * 16);
        setSafe(g, x, y, cz + dz, col, 'iron');
      }
    }
  }

  // 4. Three parallel slightly-curved tapered iron pitchfork tines (y = 206..239)
  const tines = [
    { offsetX: -9, tipY: 237 },
    { offsetX: 0, tipY: 239 },
    { offsetX: 9, tipY: 237 },
  ];
  for (const tine of tines) {
    for (let y = 206; y <= tine.tipY; y += 1) {
      const t = (y - 206) / (tine.tipY - 206);
      // Slight natural forward scoop curve in +Z
      const zCurve = Math.round(Math.pow(t, 1.8) * 3.0);
      const x = cx + tine.offsetX;
      const z = cz + zCurve;
      const n = hash3(x, y, z);
      const col = shade(mixRgb(cIronMid, cIronTip, t * 0.9), (n - 0.5) * 14);
      setSafe(g, x, y, z, col, 'iron');
      if (t < 0.72) {
        setSafe(g, x, y, z - 1, shade(mixRgb(cIronDark, cIronMid, t), (n - 0.5) * 14), 'iron');
      }
      if (t < 0.42) {
        setSafe(g, x + (tine.offsetX === 0 ? 1 : tine.offsetX > 0 ? -1 : 1), y, z, shade(cIronDark, (n - 0.5) * 14), 'iron');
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

  const g0 = buildPitchforkGrid();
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
  weaponClass: 'polearm',
  attackClass: 'polearm',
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
