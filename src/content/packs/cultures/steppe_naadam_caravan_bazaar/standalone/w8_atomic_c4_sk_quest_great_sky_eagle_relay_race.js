/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/standalone/w8_atomic_c4_sk_quest_great_sky_eagle_relay_race.js
 * Wave 12 (S2W8D-AN07) Standalone Micro-Voxel Prop:
 * `c4_sk_quest_great_sky_eagle_relay_race` - 长生天苍鹰接力赛仪门
 *
 * Pure deterministic hard-voxel steppe relay marker arch. Zero `three` imports, zero top-level build calls.
 * Note: `src/core/voxel/VoxelGrid.js` does not exist in this repo; imports `VoxelCraftGrid`,
 * `shadeColorHex`, and `buildCraftAssetHandle` from `../../../../../core/VoxelCraftKernel.js`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c4_sk_quest_great_sky_eagle_relay_race';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c4_steppe_naadam_caravan_bazaar';

const DIM_X = 128;
const DIM_Y = 148;
const DIM_Z = 68;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'soil',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'silk',
  'leather',
  'feather',
]);

const MAT_STONE = 0;
const MAT_SOIL = 1;
const MAT_TIMBER = 2;
const MAT_ENDGRAIN = 3;
const MAT_IRON = 4;
const MAT_BRASS = 5;
const MAT_SILK = 6;
const MAT_LEATHER = 7;
const MAT_FEATHER = 8;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'eagle_relay_gong_strike',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 0, z: 0.90 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 1.36, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 0, z: 1.05 }) }),
  }),
  Object.freeze({
    id: 'eagle_relay_perch_mount',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 1.44, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 1.02 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'eagle_relay_gong_control',
      kind: 'control',
      socket: 'eagle_relay_gong_strike',
      at: Object.freeze([-0.46, 1.36, 0.14]),
    }),
    Object.freeze({
      id: 'eagle_perch_display',
      kind: 'display',
      socket: 'eagle_relay_perch_mount',
      accepts: Object.freeze(['banner', 'feather', 'token', 'paiza', 'golden_tally', 'badge', 'emblem', 'iron_medal', 'tassel']),
      clearanceM: Object.freeze([0.4, 0.4, 0.4]),
      at: Object.freeze([0.78, 1.44, 0.08]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  stoneDark: 0x565b60,
  stoneMid: 0x73797f,
  stoneLight: 0x90969c,
  soilMid: 0x6f5a40,
  larchDark: 0x452d1d,
  larchMid: 0x6e472d,
  larchLight: 0x8e5d3b,
  endgrain: 0xa1734e,
  ironDark: 0x262b30,
  brassDark: 0x966e22,
  brassMid: 0xcba142,
  brassBright: 0xf0cf72,
  crimsonDark: 0x871d23,
  crimsonMid: 0xb82931,
  goldSilk: 0xe6b83f,
  azureSilk: 0x2d6d9e,
  ivorySilk: 0xefe7d4,
  leatherDark: 0x4a291a,
  leatherMid: 0x754229,
  featherDark: 0x3a2f26,
  featherTip: 0xe5dac4,
});

function setSafe(g, x, y, z, color, matIdx) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, matIdx);
}

function hash2(x, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(z, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function buildCylinder(g, cx, cz, y0, y1, radius, colorFn, matIdx) {
  const r2 = radius * radius;
  const xMin = Math.floor(cx - radius - 1);
  const xMax = Math.ceil(cx + radius + 1);
  const zMin = Math.floor(cz - radius - 1);
  const zMax = Math.ceil(cz + radius + 1);
  for (let y = y0; y <= y1; y++) {
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r2) {
          setSafe(g, x, y, z, colorFn(x, y, z), matIdx);
        }
      }
    }
  }
}

function buildLine3D(g, x0, y0, z0, x1, y1, z1, radius, color, matIdx) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
  const rInt = Math.ceil(radius);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = x0 + (x1 - x0) * t;
    const py = y0 + (y1 - y0) * t;
    const pz = z0 + (z1 - z0) * t;
    for (let dy = -rInt; dy <= rInt; dy++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          if (dx * dx + dy * dy + dz * dz <= radius * radius) {
            setSafe(g, px + dx, py + dy, pz + dz, color, matIdx);
          }
        }
      }
    }
  }
}

function buildGeometry(g) {
  const cz = 34;
  const leftX = 28;
  const rightX = 96;

  // 1. Twin stepped steppe cairn stone pillar bases grounded at y = 0
  for (const px of [leftX, rightX]) {
    // Low soil collar around base
    buildCylinder(g, px, cz, 0, 1, 14.5, (x, _y, z) => shadeColorHex(PAL.soilMid, 0.92 + hash2(x, z) * 0.14), MAT_SOIL);
    // Stepped cairn stones
    buildCylinder(g, px, cz, 0, 6, 12.2, (x, y, z) => {
      const n = hash2(x + y * 3, z);
      return shadeColorHex(n > 0.6 ? PAL.stoneLight : PAL.stoneMid, 0.9 + n * 0.12);
    }, MAT_STONE);
    buildCylinder(g, px, cz, 7, 13, 9.6, (x, y, z) => {
      const n = hash2(x, z + y * 5);
      return shadeColorHex(n > 0.55 ? PAL.stoneMid : PAL.stoneDark, 0.92 + n * 0.12);
    }, MAT_STONE);
    buildCylinder(g, px, cz, 14, 18, 7.2, () => PAL.stoneLight, MAT_STONE);
  }

  // 2. Carved larch-wood upright arch posts
  for (const px of [leftX, rightX]) {
    buildCylinder(g, px, cz, 14, 126, 4.1, (x, y, z) => {
      const n = hash2(x + y, z);
      return shadeColorHex(y % 18 === 0 ? PAL.larchDark : PAL.larchMid, 0.9 + n * 0.12);
    }, MAT_TIMBER);
    // Iron strap bands securing joints
    for (const by of [24, 62, 102, 118]) {
      buildCylinder(g, px, cz, by, by + 2, 4.6, () => PAL.ironDark, MAT_IRON);
    }
    // Decorative brass top finial cap
    buildCylinder(g, px, cz, 127, 131, 3.6, () => PAL.brassMid, MAT_BRASS);
    buildCylinder(g, px, cz, 132, 136, 2.0, () => PAL.brassBright, MAT_BRASS);
  }

  // 3. Double swept ceremonial lintel crossbeams with upturned steppe ends
  // Lower tie beam (y = 104..109)
  for (let x = 14; x <= 110; x++) {
    const t = Math.abs(x - 62) / 48;
    const lift = Math.round(t * t * t * 9);
    const by = 104 + lift;
    g.box(x, by, cz - 3, x, by + 4, cz + 3, x % 12 === 0 ? PAL.larchDark : PAL.larchMid, MAT_TIMBER);
    if (x === 14 || x === 110) {
      g.box(x, by, cz - 3, x, by + 4, cz + 3, PAL.endgrain, MAT_ENDGRAIN);
    }
  }
  // Upper crowned lintel beam (y = 120..126)
  for (let x = 8; x <= 116; x++) {
    const t = Math.abs(x - 62) / 54;
    const lift = Math.round(t * t * t * 14);
    const by = 120 + lift;
    g.box(x, by, cz - 4, x, by + 5, cz + 4, x % 10 === 0 ? PAL.crimsonDark : PAL.larchLight, MAT_TIMBER);
    g.box(x, by + 6, cz - 2, x, by + 6, cz + 2, PAL.brassMid, MAT_BRASS);
    if (x === 8 || x === 116) {
      g.box(x, by, cz - 4, x, by + 5, cz + 4, PAL.brassBright, MAT_BRASS);
    }
  }
  // Mortise struts between lower & upper beams
  for (const sx of [38, 50, 62, 74, 86]) {
    g.box(sx - 1, 108, cz - 2, sx + 1, 121, cz + 2, PAL.larchDark, MAT_TIMBER);
  }
  // Brass eagle-wing crest center medallion on upper beam
  buildLine3D(g, 62, 122, cz + 5, 48, 130, cz + 5, 1.35, PAL.brassBright, MAT_BRASS);
  buildLine3D(g, 62, 122, cz + 5, 76, 130, cz + 5, 1.35, PAL.brassBright, MAT_BRASS);
  buildLine3D(g, 62, 121, cz + 5, 62, 134, cz + 5, 1.8, PAL.brassMid, MAT_BRASS);

  // Ceremonial eagle-feather tufts tied at lintel ends
  for (const fx of [16, 108]) {
    buildLine3D(g, fx, 114, cz + 4, fx + (fx < 62 ? -4 : 4), 100, cz + 5, 1.0, PAL.featherDark, MAT_FEATHER);
    buildLine3D(g, fx + (fx < 62 ? -3 : 3), 102, cz + 5, fx + (fx < 62 ? -4 : 4), 97, cz + 5, 0.9, PAL.featherTip, MAT_FEATHER);
  }

  // 4. Draped ceremonial prayer-ribbon garland & crimson/gold silk pennants
  const ribbonColors = [PAL.crimsonMid, PAL.goldSilk, PAL.azureSilk, PAL.ivorySilk];
  for (let i = 0; i < 9; i++) {
    const px = 34 + i * 7;
    const col = ribbonColors[i % ribbonColors.length];
    const len = 18 + (i % 3) * 5;
    for (let dy = 0; dy < len; dy++) {
      const swayZ = Math.round(Math.sin(dy * 0.25 + i) * 1.4);
      const w = dy > len - 5 ? 1 : 2;
      for (let dx = -w; dx <= w; dx++) {
        setSafe(g, px + dx, 103 - dy, cz + swayZ, dy === len - 1 ? PAL.goldSilk : col, MAT_SILK);
      }
    }
  }
  // Long vertical banner pennants flanking outer uprights
  for (const bx of [18, 106]) {
    for (let dy = 0; dy < 54; dy++) {
      const swayZ = Math.round(Math.sin(dy * 0.18) * 1.8);
      for (let dx = -3; dx <= 3; dx++) {
        const border = Math.abs(dx) === 3 || dy % 14 === 0;
        const col = border ? PAL.goldSilk : PAL.crimsonMid;
        setSafe(g, bx + dx, 104 - dy, cz + swayZ, col, MAT_SILK);
        setSafe(g, bx + dx, 104 - dy, cz + swayZ + 1, shadeColorHex(col, 0.92), MAT_SILK);
      }
    }
  }

  // 5. Suspended bronze/brass starter gong inside left-upper arch opening (gx=42, gy=68)
  const gx = 42;
  const gy = 68;
  // Iron hanger chains from lower crossbeam
  buildLine3D(g, gx - 6, 104, cz, gx - 6, gy + 11, cz, 0.65, PAL.ironDark, MAT_IRON);
  buildLine3D(g, gx + 6, 104, cz, gx + 6, gy + 11, cz, 0.65, PAL.ironDark, MAT_IRON);
  // Hammered concentric brass gong disc
  const gr = 12.2;
  for (let dy = -Math.ceil(gr); dy <= Math.ceil(gr); dy++) {
    for (let dx = -Math.ceil(gr); dx <= Math.ceil(gr); dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= gr) {
        const col = d < 3.5
          ? PAL.brassBright
          : (d > 10.5 ? PAL.brassDark : (Math.round(d) % 3 === 0 ? PAL.brassBright : PAL.brassMid));
        setSafe(g, gx + dx, gy + dy, cz - 1, shadeColorHex(col, 0.9), MAT_BRASS);
        setSafe(g, gx + dx, gy + dy, cz, col, MAT_BRASS);
        if (d < 4.0) setSafe(g, gx + dx, gy + dy, cz + 1, PAL.brassBright, MAT_BRASS);
      }
    }
  }
  // Striker mallet hooked beside left post
  buildLine3D(g, leftX + 6, 56, cz + 3, leftX + 6, 74, cz + 3, 0.85, PAL.larchLight, MAT_TIMBER);
  buildLine3D(g, leftX + 6, 75, cz + 3, leftX + 6, 76, cz + 3, 2.2, PAL.leatherMid, MAT_LEATHER);

  // 6. Leather-wrapped falconry perch bar mounted on right post (extending +X)
  buildLine3D(g, rightX + 3, 72, cz, rightX + 26, 72, cz, 2.0, PAL.larchMid, MAT_TIMBER);
  // Diagonal brace strut underneath perch
  buildLine3D(g, rightX + 3, 52, cz, rightX + 18, 71, cz, 1.4, PAL.larchDark, MAT_TIMBER);
  // Ribbed leather grip wrapping on perch bar
  for (let x = rightX + 8; x <= rightX + 22; x++) {
    const col = x % 2 === 0 ? PAL.leatherMid : PAL.leatherDark;
    buildLine3D(g, x, 72, cz, x, 72, cz, 2.3, col, MAT_LEATHER);
  }
  // Brass end cap stopper
  buildLine3D(g, rightX + 26, 72, cz, rightX + 27, 72, cz, 2.5, PAL.brassMid, MAT_BRASS);
}

export function build(idOrOpts = ENTRY_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? ENTRY_ID : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ENTRY_ID);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = Number(safeCtx.lodLevel ?? safeCtx.lod ?? 0) >= 1 ? 1 : 0;

  const grid = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  buildGeometry(grid);
  safeCtx.inspectGrid?.(grid, 'root');

  const handle = buildCraftAssetHandle(resolvedId, grid, { lodLevel });
  handle.entryId = ENTRY_ID;
  handle.packId = packId;
  handle.materialKeys = [...MATERIAL_KEYS];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = ATOMIC_SPEC;
  handle.groundOffsetY = 0;
  return handle;
}

export function buildVisual(idOrOpts = {}, maybeOpts = {}) {
  return build(idOrOpts, maybeOpts);
}

export default {
  ENTRY_ID,
  entryId,
  ASSET_ID,
  packId,
  ATOMIC_SPEC,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
};
