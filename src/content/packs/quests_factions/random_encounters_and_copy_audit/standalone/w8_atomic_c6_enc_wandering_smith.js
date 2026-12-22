/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_wandering_smith.js
 * Wave 13 (S2W8D-AN08) Standalone Micro-Voxel Prop:
 * `c6_enc_wandering_smith` - 流浪铁匠便携炉车
 *
 * Pure deterministic hard-voxel encounter prop. Zero `three` imports, zero top-level build calls.
 * Note: `src/core/voxel/VoxelGrid.js` does not exist in this repo; imports `VoxelCraftGrid`,
 * `shadeColorHex`, and `buildCraftAssetHandle` from `../../../../../core/VoxelCraftKernel.js`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_enc_wandering_smith';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c2_quests_factions_contracts';

const DIM_X = 120;
const DIM_Y = 92;
const DIM_Z = 84;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'leather',
  'emissive_rune',
]);

const MAT_TIMBER = 0;
const MAT_ENDGRAIN = 1;
const MAT_STONE = 2;
const MAT_ASHLAR = 3;
const MAT_IRON = 4;
const MAT_FORGED = 5;
const MAT_BRASS = 6;
const MAT_LEATHER = 7;
const MAT_RUNE = 8;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'smith_forge_work',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0.90, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.20, y: 0, z: 1.02 }) }),
  }),
  Object.freeze({
    id: 'smith_trade_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.86, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 1.02 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wandering_smith_forge_station',
      kind: 'station',
      socket: 'smith_forge_work',
      domain: 'smithing',
      at: Object.freeze([-0.20, 0.90, 0.14]),
    }),
    Object.freeze({
      id: 'wandering_smith_counter',
      kind: 'counter',
      socket: 'smith_trade_counter',
      at: Object.freeze([0.42, 0.86, 0.16]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  oakDark: 0x3b2a1c,
  oakMid: 0x5c402b,
  oakLight: 0x7b583a,
  endgrain: 0x916c4a,
  brickDark: 0x6e3a2d,
  brickMid: 0x8f4e3c,
  brickLight: 0xab624d,
  stoneDark: 0x45494e,
  coalDark: 0x1d1f21,
  emberMid: 0xd94b1e,
  emberBright: 0xffa838,
  ironDark: 0x24292e,
  ironMid: 0x444c54,
  steelBright: 0x7c8691,
  brassMid: 0xc99f42,
  leatherDark: 0x4a291a,
  leatherMid: 0x734129,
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

function buildWheelZ(g, cx, cy, cz, radius) {
  const steps = 72;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = cx + Math.cos(a) * radius;
    const py = cy + Math.sin(a) * radius;
    buildLine3D(g, px, py, cz, px, py, cz, 1.35, PAL.oakMid, MAT_TIMBER);
    const ox = cx + Math.cos(a) * (radius + 1.15);
    const oy = cy + Math.sin(a) * (radius + 1.15);
    buildLine3D(g, ox, oy, cz, ox, oy, cz, 0.75, PAL.ironDark, MAT_IRON);
  }
  for (let s = 0; s < 10; s++) {
    const a = (s / 10) * Math.PI * 2;
    buildLine3D(
      g,
      cx, cy, cz,
      cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, cz,
      0.85,
      s % 2 === 0 ? PAL.oakLight : PAL.oakDark,
      MAT_TIMBER
    );
  }
  buildLine3D(g, cx, cy, cz - 2, cx, cy, cz + 2, 2.8, PAL.oakDark, MAT_TIMBER);
  buildLine3D(g, cx, cy, cz + 2.2, cx, cy, cz + 2.8, 1.7, PAL.brassMid, MAT_BRASS);
}

function buildGeometry(g) {
  const cartX0 = 26;
  const cartX1 = 88;
  const cartZ0 = 22;
  const cartZ1 = 62;

  // 1. Two spoked wooden handcart wheels grounded at y = 0 (radius 16 + tire ~1.5 -> cy = 18)
  buildWheelZ(g, 50, 18, 17, 16.0);
  buildWheelZ(g, 50, 18, 67, 16.0);
  // Iron axle spanning between wheels
  buildLine3D(g, 50, 18, 14, 50, 18, 70, 1.7, PAL.ironDark, MAT_IRON);

  // Twin front support legs grounded at y = 0
  for (const lz of [25, 59]) {
    g.box(78, 0, lz - 2, 82, 22, lz + 2, PAL.oakDark, MAT_TIMBER);
    g.box(77, 0, lz - 3, 83, 2, lz + 3, PAL.ironDark, MAT_IRON);
  }

  // Twin pulling shafts extending toward +X
  for (const lz of [25, 59]) {
    buildLine3D(g, cartX1, 24, lz, 114, 29, lz, 1.5, PAL.oakMid, MAT_TIMBER);
    setSafe(g, 114, 29, lz, PAL.endgrain, MAT_ENDGRAIN);
    // Brass grip ferrule
    buildLine3D(g, 108, 28, lz, 112, 28.6, lz, 1.8, PAL.leatherMid, MAT_LEATHER);
  }

  // 2. Heavy planked wooden cart chassis deck (y = 21..26)
  for (let z = cartZ0; z <= cartZ1; z++) {
    const seam = z % 6 === 0;
    for (let x = cartX0; x <= cartX1; x++) {
      const n = hash2(x, z);
      const col = seam ? PAL.oakDark : shadeColorHex(PAL.oakMid, 0.92 + n * 0.12);
      g.set(x, 22, z, PAL.oakDark, MAT_TIMBER);
      g.set(x, 23, z, col, MAT_TIMBER);
      g.set(x, 24, z, col, MAT_TIMBER);
      if (x === cartX0 || x === cartX1) {
        g.set(x, 23, z, PAL.endgrain, MAT_ENDGRAIN);
        g.set(x, 24, z, PAL.endgrain, MAT_ENDGRAIN);
      }
    }
  }
  // Raised perimeter side curb & iron corner straps
  g.box(cartX0, 25, cartZ0, cartX1, 29, cartZ0 + 1, PAL.oakDark, MAT_TIMBER);
  g.box(cartX0, 25, cartZ1 - 1, cartX1, 29, cartZ1, PAL.oakDark, MAT_TIMBER);
  g.box(cartX0, 25, cartZ0, cartX0 + 1, 29, cartZ1, PAL.oakDark, MAT_TIMBER);
  g.box(cartX1 - 1, 25, cartZ0, cartX1, 29, cartZ1, PAL.oakDark, MAT_TIMBER);
  for (const cx of [cartX0, cartX1]) {
    for (const cz of [cartZ0, cartZ1]) {
      g.box(cx - 1, 22, cz - 1, cx + 1, 30, cz + 1, PAL.ironDark, MAT_IRON);
    }
  }

  // 3. Brick-lined coal brazier forge bed (left half of cart: x=30..62, z=26..56)
  for (let y = 25; y <= 38; y++) {
    for (let z = 26; z <= 56; z++) {
      for (let x = 30; x <= 62; x++) {
        const edge = x <= 33 || x >= 59 || z <= 29 || z >= 53;
        if (!edge && y > 31) continue; // Hollow recessed coal basin
        const brickPattern = ((x + Math.floor(y / 2) * 3) % 6 === 0) || (y % 3 === 0);
        const col = brickPattern ? PAL.brickDark : ((x + z) % 2 === 0 ? PAL.brickMid : PAL.brickLight);
        setSafe(g, x, y, z, col, MAT_ASHLAR);
      }
    }
  }
  // Iron rim hood wrapping brick brazier top
  g.box(29, 39, 25, 63, 40, 29, PAL.ironDark, MAT_IRON);
  g.box(29, 39, 53, 63, 40, 57, PAL.ironDark, MAT_IRON);
  g.box(29, 39, 25, 33, 40, 57, PAL.ironDark, MAT_IRON);
  g.box(59, 39, 25, 63, 40, 57, PAL.ironDark, MAT_IRON);

  // Glowing coal bed & ember peaks inside brazier
  for (let z = 30; z <= 52; z++) {
    for (let x = 34; x <= 58; x++) {
      const dx = (x - 46) / 12;
      const dz = (z - 41) / 11;
      const d = dx * dx + dz * dz;
      const n = hash2(x * 3, z * 7);
      const h = d < 0.7 ? Math.round((1 - d) * 6 + n * 1.5) : 1;
      for (let y = 32; y <= 32 + h; y++) {
        const isHot = d < 0.55 && n > 0.35;
        const col = isHot ? (n > 0.72 ? PAL.emberBright : PAL.emberMid) : PAL.coalDark;
        setSafe(g, x, y, z, col, isHot ? MAT_RUNE : MAT_STONE);
      }
    }
  }

  // 4. Leather hand-bellows mounted beside brazier rear-left (x=10..31, z=32..50)
  for (let x = 10; x <= 29; x++) {
    const t = (x - 10) / 19;
    const halfW = Math.round(2 + t * 8);
    const halfH = Math.round(2 + t * 6);
    for (let dz = -halfW; dz <= halfW; dz++) {
      for (let dy = -halfH; dy <= halfH; dy++) {
        const isPaddle = dy === halfH || dy === -halfH;
        const pleat = Math.abs(x) % 3 === 0;
        const col = isPaddle ? PAL.oakDark : (pleat ? PAL.leatherDark : PAL.leatherMid);
        setSafe(g, x, 37 + dy, 41 + dz, col, isPaddle ? MAT_TIMBER : MAT_LEATHER);
      }
    }
  }
  // Brass bellows nozzle feeding into brick forge wall
  buildLine3D(g, 28, 36, 41, 34, 35, 41, 1.8, PAL.brassMid, MAT_BRASS);

  // 5. Compact stake anvil on thick timber stump (right half of cart: ax=74, az=44)
  const ax = 74;
  const az = 44;
  g.box(ax - 7, 25, az - 7, ax + 7, 36, az + 7, PAL.oakDark, MAT_TIMBER);
  g.box(ax - 6, 37, az - 6, ax + 6, 37, az + 6, PAL.endgrain, MAT_ENDGRAIN);
  // Forged steel anvil base, waist, face, and tapered horn
  g.box(ax - 6, 38, az - 4, ax + 6, 40, az + 4, PAL.ironDark, MAT_IRON);
  g.box(ax - 4, 41, az - 3, ax + 4, 44, az + 3, PAL.ironMid, MAT_FORGED);
  g.box(ax - 7, 45, az - 4, ax + 7, 48, az + 4, PAL.steelBright, MAT_FORGED);
  // Tapered anvil horn pointing -Z
  for (let i = 1; i <= 7; i++) {
    const r = Math.max(0.7, 2.8 - i * 0.32);
    buildLine3D(g, ax, 46.5, az - 4 - i, ax, 46.5, az - 4 - i, r, PAL.steelBright, MAT_FORGED);
  }

  // 6. Upright rear iron tool-and-horseshoe rack arch rising from cart
  g.box(29, 25, 24, 32, 74, 27, PAL.ironDark, MAT_IRON);
  g.box(82, 25, 24, 85, 74, 27, PAL.ironDark, MAT_IRON);
  g.box(27, 72, 24, 87, 75, 27, PAL.ironMid, MAT_IRON);
  // Corrugated tin/timber sun-hood overhang above rack
  for (let z = 20; z <= 34; z++) {
    const hy = 76 + Math.round((34 - z) * 0.25);
    g.box(25, hy, z, 89, hy, z, z % 3 === 0 ? PAL.oakLight : PAL.oakDark, MAT_TIMBER);
  }

  // Hanging horseshoes on upper rack bar
  for (const hx of [38, 46, 54, 62]) {
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 0.15 + (i / 14) * Math.PI * 1.7;
      const px = hx + Math.cos(a) * 2.4;
      const py = 65 + Math.sin(a) * 2.8;
      setSafe(g, px, py, 28, PAL.steelBright, MAT_FORGED);
    }
  }

  // Hanging forged hammers on right rack bar
  for (const [hx, len] of [[70, 14], [76, 17]]) {
    buildLine3D(g, hx, 71, 28, hx, 71 - len, 28, 0.65, PAL.oakLight, MAT_TIMBER);
    g.box(hx - 2, 71 - len - 2, 27, hx + 2, 71 - len + 1, 29, PAL.steelBright, MAT_FORGED);
  }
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
