/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_smuggler_camp.js
 * Wave 13 (S2W8D-AN08) Standalone Micro-Voxel Prop:
 * `c6_enc_smuggler_camp` - 走私者隐蔽营地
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

export const ENTRY_ID = 'c6_enc_smuggler_camp';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c2_quests_factions_contracts';

const DIM_X = 116;
const DIM_Y = 92;
const DIM_Z = 92;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'foliage',
  'timber',
  'endgrain',
  'fabric',
  'leather',
  'thatch',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
]);

const MAT_SOIL = 0;
const MAT_STONE = 1;
const MAT_FOLIAGE = 2;
const MAT_TIMBER = 3;
const MAT_ENDGRAIN = 4;
const MAT_FABRIC = 5;
const MAT_LEATHER = 6;
const MAT_THATCH = 7;
const MAT_IRON = 8;
const MAT_BRASS = 9;
const MAT_GLASS = 10;
const MAT_RUNE = 11;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'smuggler_crate_access',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0.44, z: 0.22 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0, z: 1.06 }) }),
  }),
  Object.freeze({
    id: 'smuggler_lantern_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0.36, z: 0.38 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 1.02 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'smuggler_contraband_storage',
      kind: 'storage',
      socket: 'smuggler_crate_access',
      accepts: Object.freeze(['crate', 'pouch', 'relic', 'scroll']),
      slots: 6,
      at: Object.freeze([-0.26, 0.44, 0.22]),
    }),
    Object.freeze({
      id: 'smuggler_cache_clue',
      kind: 'clue',
      socket: 'smuggler_lantern_inspect',
      at: Object.freeze([0.56, 0.36, 0.38]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  soilDark: 0x3b3126,
  soilMid: 0x524434,
  soilLight: 0x6a5843,
  mossDark: 0x32472b,
  mossMid: 0x46623b,
  stoneDark: 0x4f5458,
  stoneMid: 0x696f73,
  saplingDark: 0x3a2b1e,
  saplingMid: 0x57402c,
  crateDark: 0x473322,
  crateMid: 0x6b4d33,
  crateLight: 0x876242,
  endgrain: 0x997450,
  tarpDark: 0x3e4736,
  tarpMid: 0x535f48,
  tarpLight: 0x68765b,
  leatherDark: 0x3b2317,
  leatherMid: 0x5c3623,
  ropeMid: 0xa88a5b,
  ropeDark: 0x7d6540,
  ironDark: 0x24292e,
  ironMid: 0x3c444d,
  brassMid: 0xc29a3e,
  lensGlass: 0x94c2c9,
  lanternGlow: 0xf7d074,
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

function buildCrate(g, x0, y0, z0, x1, y1, z1, withRope) {
  g.box(x0, y0, z0, x1, y1, z1, PAL.crateDark, MAT_TIMBER);
  g.box(x0 + 1, y0 + 1, z0 + 1, x1 - 1, y1 - 1, z1 - 1, PAL.crateMid, MAT_TIMBER);
  // Slatted faces
  for (let y = y0 + 2; y <= y1 - 2; y += 3) {
    g.box(x0, y, z0 + 1, x0, y + 1, z1 - 1, PAL.crateLight, MAT_TIMBER);
    g.box(x1, y, z0 + 1, x1, y + 1, z1 - 1, PAL.crateLight, MAT_TIMBER);
    g.box(x0 + 1, y, z0, x1 - 1, y + 1, z0, PAL.crateLight, MAT_TIMBER);
    g.box(x0 + 1, y, z1, x1 - 1, y + 1, z1, PAL.crateLight, MAT_TIMBER);
  }
  // Endgrain corner posts
  for (const cx of [x0, x1]) {
    for (const cz of [z0, z1]) {
      setSafe(g, cx, y1, cz, PAL.endgrain, MAT_ENDGRAIN);
    }
  }
  if (withRope) {
    const mx = Math.round((x0 + x1) * 0.5);
    const mz = Math.round((z0 + z1) * 0.5);
    buildLine3D(g, mx, y0, z0, mx, y1, z0, 0.7, PAL.ropeMid, MAT_THATCH);
    buildLine3D(g, mx, y0, z1, mx, y1, z1, 0.7, PAL.ropeMid, MAT_THATCH);
    buildLine3D(g, mx, y1, z0, mx, y1, z1, 0.7, PAL.ropeMid, MAT_THATCH);
    buildLine3D(g, x0, y1, mz, x1, y1, mz, 0.7, PAL.ropeDark, MAT_THATCH);
    buildLine3D(g, x0, y0, mz, x0, y1, mz, 0.7, PAL.ropeDark, MAT_THATCH);
    buildLine3D(g, x1, y0, mz, x1, y1, mz, 0.7, PAL.ropeDark, MAT_THATCH);
  }
}

function buildGeometry(g) {
  // 1. Irregular forest-floor clearing grounded at y = 0
  for (let z = 8; z <= 83; z++) {
    for (let x = 8; x <= 107; x++) {
      const dx = (x - 58) / 48;
      const dz = (z - 46) / 36;
      const d = dx * dx + dz * dz;
      const n = hash2(x, z);
      if (d > 0.94 + n * 0.16) continue;
      const isMoss = d > 0.56 && n > 0.42;
      const isRock = d > 0.65 && n > 0.88;
      const col = isRock
        ? PAL.stoneMid
        : (isMoss ? (n > 0.7 ? PAL.mossMid : PAL.mossDark) : (n > 0.6 ? PAL.soilLight : (n < 0.25 ? PAL.soilDark : PAL.soilMid)));
      const mat = isRock ? MAT_STONE : (isMoss ? MAT_FOLIAGE : MAT_SOIL);
      g.set(x, 0, z, shadeColorHex(col, 0.94 + n * 0.08), mat);
      if (d < 0.78) {
        g.set(x, 1, z, shadeColorHex(col, 0.96 + n * 0.06), mat);
      }
    }
  }

  // 2. Crooked sapling poles supporting the low canvas lean-to tarp
  // Front-left tall forked pole (x=18, z=56) -> rises to y=74
  buildLine3D(g, 18, 2, 56, 20, 38, 54, 1.9, PAL.saplingDark, MAT_TIMBER);
  buildLine3D(g, 20, 38, 54, 22, 74, 52, 1.7, PAL.saplingMid, MAT_TIMBER);
  // Front-right tall forked pole (x=94, z=56) -> rises to y=72
  buildLine3D(g, 94, 2, 56, 92, 36, 54, 1.9, PAL.saplingDark, MAT_TIMBER);
  buildLine3D(g, 92, 36, 54, 90, 72, 52, 1.7, PAL.saplingMid, MAT_TIMBER);
  // Ridge pole lashed across the front forks
  buildLine3D(g, 16, 73, 52, 96, 71, 52, 1.6, PAL.saplingMid, MAT_TIMBER);
  // Rope lashings at ridge joints
  buildLine3D(g, 22, 72, 52, 22, 75, 52, 2.3, PAL.ropeMid, MAT_THATCH);
  buildLine3D(g, 90, 70, 52, 90, 73, 52, 2.3, PAL.ropeMid, MAT_THATCH);

  // Rear low stakes pinning tarp to earth
  for (const sx of [20, 56, 92]) {
    buildLine3D(g, sx, 0, 14, sx, 16, 17, 1.15, PAL.saplingDark, MAT_TIMBER);
    // Guy rope lines from front stakes
    if (sx !== 56) {
      buildLine3D(g, sx, 70, 52, sx, 4, 78, 0.55, PAL.ropeDark, MAT_THATCH);
      buildLine3D(g, sx, 0, 78, sx, 6, 78, 1.0, PAL.saplingDark, MAT_TIMBER);
    }
  }

  // 3. Sagging olive-drab canvas lean-to tarp sloping down toward rear (-Z)
  for (let z = 16; z <= 54; z++) {
    const tZ = (z - 16) / 38;
    const baseSlope = 14 + tZ * 59;
    for (let x = 18; x <= 94; x++) {
      const tX = (x - 56) / 38;
      // Gentle hammock sag across X and Z
      const sag = Math.sin(tZ * Math.PI) * 3.8 + (1 - tX * tX) * 2.2;
      const py = Math.round(baseSlope - sag);
      const isSeam = x % 19 === 0 || z === 16 || z === 54;
      const n = hash2(x, z);
      const col = isSeam ? PAL.tarpDark : (n > 0.62 ? PAL.tarpLight : PAL.tarpMid);
      setSafe(g, x, py, z, col, MAT_FABRIC);
      setSafe(g, x, py + 1, z, shadeColorHex(col, 0.94), MAT_FABRIC);
    }
  }

  // 4. Rope-bound contraband crates sheltered underneath tarp
  buildCrate(g, 28, 2, 28, 52, 22, 46, true);
  buildCrate(g, 55, 2, 24, 79, 18, 42, true);
  // Smaller angled upper crate stacked on left crate
  buildCrate(g, 31, 23, 29, 49, 36, 43, true);

  // 5. Waxed-leather saddlebags draped beside right crate
  for (let dx = -7; dx <= 7; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dy = -6; dy <= 6; dy++) {
        const d = (dx * dx) / 49 + (dy * dy) / 36 + (dz * dz) / 25;
        if (d <= 1.0) {
          const strap = Math.abs(dx) === 3 && dz > 0;
          const col = strap ? PAL.brassMid : (dy < -2 ? PAL.leatherDark : PAL.leatherMid);
          setSafe(g, 64 + dx, 24 + dy, 35 + dz, col, strap ? MAT_BRASS : MAT_LEATHER);
        }
      }
    }
  }
  // Second saddlebag resting on dirt foreground
  for (let dx = -6; dx <= 6; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dy = -4; dy <= 4; dy++) {
        const d = (dx * dx) / 36 + (dy * dy) / 16 + (dz * dz) / 25;
        if (d <= 1.0) {
          setSafe(g, 42 + dx, 6 + dy, 58 + dz, dy > 2 ? PAL.leatherMid : PAL.leatherDark, MAT_LEATHER);
        }
      }
    }
  }
  // Brass buckle on foreground bag
  g.box(41, 7, 63, 43, 9, 63, PAL.brassMid, MAT_BRASS);

  // 6. Shuttered dark-iron bullseye lantern resting on right foreground flat stone
  const lx = 84;
  const lz = 62;
  g.box(lx - 6, 2, lz - 5, lx + 6, 4, lz + 5, PAL.stoneMid, MAT_STONE);
  // Lantern body cylinder
  g.box(lx - 3, 5, lz - 3, lx + 3, 15, lz + 3, PAL.ironDark, MAT_IRON);
  g.box(lx - 2, 16, lz - 2, lx + 2, 18, lz + 2, PAL.ironMid, MAT_IRON);
  // Bullseye glass lens facing forward with warm ember glow behind shutter
  g.box(lx - 2, 8, lz + 4, lx + 2, 12, lz + 4, PAL.lensGlass, MAT_GLASS);
  g.box(lx - 1, 9, lz + 3, lx + 1, 11, lz + 3, PAL.lanternGlow, MAT_RUNE);
  // Partially raised iron shutter hood
  g.box(lx - 3, 12, lz + 4, lx + 3, 14, lz + 4, PAL.ironMid, MAT_IRON);
  // Bail handle wire
  buildLine3D(g, lx - 3, 15, lz, lx, 21, lz, 0.55, PAL.brassMid, MAT_BRASS);
  buildLine3D(g, lx + 3, 15, lz, lx, 21, lz, 0.55, PAL.brassMid, MAT_BRASS);

  // 7. Iron crowbar leaning against front-right crate
  buildLine3D(g, 79, 2, 54, 72, 26, 43, 0.85, PAL.ironMid, MAT_IRON);
  // Hooked pry tip at top
  buildLine3D(g, 72, 26, 43, 69, 27, 45, 0.8, PAL.ironDark, MAT_IRON);
  // Flattened wedge foot
  buildLine3D(g, 79, 2, 54, 81, 2, 56, 1.0, PAL.ironDark, MAT_IRON);

  // Small low leaf shrub tufts tucking rear edges of camp
  for (const [bx, bz] of [[14, 24], [100, 32], [96, 20]]) {
    for (let dy = 0; dy < 7; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy + dz * dz <= 18) {
            setSafe(g, bx + dx, 2 + dy, bz + dz, dy > 3 ? PAL.mossMid : PAL.mossDark, MAT_FOLIAGE);
          }
        }
      }
    }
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
