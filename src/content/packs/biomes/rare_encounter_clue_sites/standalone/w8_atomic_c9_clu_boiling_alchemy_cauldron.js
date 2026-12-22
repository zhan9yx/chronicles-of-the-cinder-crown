/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w8_atomic_c9_clu_boiling_alchemy_cauldron.js
 * Wave 14 (S2W8D-AN09) Standalone Micro-Voxel Prop:
 * `c9_clu_boiling_alchemy_cauldron` - 沸腾炼金大釜线索点
 *
 * Pure deterministic hard-voxel rare encounter prop. Zero `three` imports, zero top-level build calls.
 * Note: `src/core/voxel/VoxelGrid.js` does not exist in this repo; imports `VoxelCraftGrid`,
 * `shadeColorHex`, and `buildCraftAssetHandle` from `../../../../../core/VoxelCraftKernel.js`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c9_clu_boiling_alchemy_cauldron';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c9_rare_encounter_clue_sites';

const DIM_X = 96;
const DIM_Y = 84;
const DIM_Z = 96;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'soil',
  'iron',
  'forged_metal',
  'brass',
  'timber',
  'glass',
  'emissive_rune',
  'glaze',
]);

const MAT_STONE = 0;
const MAT_SOIL = 1;
const MAT_IRON = 2;
const MAT_FORGED = 3;
const MAT_BRASS = 4;
const MAT_TIMBER = 5;
const MAT_GLASS = 6;
const MAT_RUNE = 7;
const MAT_GLAZE = 8;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cauldron_brew_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.90 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.88, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 1.04 }) }),
  }),
  Object.freeze({
    id: 'cauldron_phials_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.82 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0.24, z: 0.34 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.98 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'alchemy_cauldron_station',
      kind: 'station',
      socket: 'cauldron_brew_station',
      domain: 'alchemy',
      at: Object.freeze([0.0, 0.88, 0.28]),
    }),
    Object.freeze({
      id: 'alchemy_reagent_clue',
      kind: 'clue',
      socket: 'cauldron_phials_inspect',
      at: Object.freeze([0.56, 0.24, 0.34]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  soilDark: 0x362d24,
  soilMid: 0x4f4234,
  ashMid: 0x45474a,
  stoneDark: 0x464b50,
  stoneMid: 0x62686e,
  stoneLight: 0x7d848a,
  charLog: 0x261f1a,
  emberOrange: 0xe65c1f,
  emberGold: 0xffb33b,
  ironDark: 0x1e2226,
  ironMid: 0x343a40,
  ironRim: 0x4c545c,
  brassMid: 0xc29940,
  brewDeep: 0x197a4b,
  brewMid: 0x33c46b,
  brewBright: 0x8ef576,
  glassTint: 0x99d1cf,
  phialAmber: 0xd98a2b,
  phialViolet: 0x8b4dc7,
  corkWood: 0x966e46,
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

function buildPhial(g, cx, cz, baseY, liquidColor, height) {
  // Rounded bulb body
  for (let dy = 0; dy <= 5; dy++) {
    const r = dy === 0 || dy === 5 ? 2.0 : 2.8;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dz * dz <= r * r) {
          const isLiquid = dy <= 3 && (dx * dx + dz * dz <= (r - 0.5) * (r - 0.5));
          setSafe(
            g,
            cx + dx, baseY + dy, cz + dz,
            isLiquid ? liquidColor : PAL.glassTint,
            isLiquid ? MAT_GLAZE : MAT_GLASS
          );
        }
      }
    }
  }
  // Slender neck
  for (let y = baseY + 6; y <= baseY + height; y++) {
    setSafe(g, cx, y, cz, PAL.glassTint, MAT_GLASS);
    setSafe(g, cx + 1, y, cz, PAL.glassTint, MAT_GLASS);
    setSafe(g, cx - 1, y, cz, PAL.glassTint, MAT_GLASS);
    setSafe(g, cx, y, cz + 1, PAL.glassTint, MAT_GLASS);
    setSafe(g, cx, y, cz - 1, PAL.glassTint, MAT_GLASS);
  }
  // Cork stopper
  setSafe(g, cx, baseY + height + 1, cz, PAL.corkWood, MAT_TIMBER);
  setSafe(g, cx, baseY + height + 2, cz, PAL.corkWood, MAT_TIMBER);
}

function buildGeometry(g) {
  const cx = 46;
  const cz = 46;

  // 1. Scorched earth clearing & stone ember ring grounded at y = 0
  for (let z = 8; z <= 87; z++) {
    for (let x = 8; x <= 87; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const n = hash2(x, z);
      if (dist > 36 + n * 5) continue;
      const col = dist < 21 ? PAL.ashMid : (n > 0.55 ? PAL.soilMid : PAL.soilDark);
      g.set(x, 0, z, shadeColorHex(col, 0.94 + n * 0.08), MAT_SOIL);
      if (dist < 26) {
        g.set(x, 1, z, shadeColorHex(col, 0.96 + n * 0.06), MAT_SOIL);
      }
    }
  }

  // Ring of 12 stacked hearth stones encircling embers
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sx = cx + Math.cos(a) * 24;
    const sz = cz + Math.sin(a) * 24;
    const h = 4 + (i % 3);
    for (let dy = 0; dy <= h; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dz * dz + (dy * 0.9) * (dy * 0.9) <= 22) {
            const col = dy > h - 2 ? PAL.stoneLight : (i % 2 === 0 ? PAL.stoneMid : PAL.stoneDark);
            setSafe(g, sx + dx, 1 + dy, sz + dz, col, MAT_STONE);
          }
        }
      }
    }
  }

  // Crossed charred firewood logs & glowing embers beneath cauldron
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI;
    buildLine3D(
      g,
      cx - Math.cos(a) * 18, 3, cz - Math.sin(a) * 18,
      cx + Math.cos(a) * 18, 5, cz + Math.sin(a) * 18,
      1.9, PAL.charLog, MAT_TIMBER
    );
  }
  for (let z = cz - 14; z <= cz + 14; z++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      const d = Math.hypot(x - cx, z - cz);
      const n = hash2(x * 3, z * 5);
      if (d <= 14 && n > 0.35) {
        const col = n > 0.72 ? PAL.emberGold : PAL.emberOrange;
        setSafe(g, x, 2 + (n > 0.8 ? 1 : 0), z, col, MAT_RUNE);
      }
    }
  }

  // 2. Heavy cast-iron alchemy cauldron body (bulbous kettle with flared rim)
  // Three forged iron stub legs resting on hearth ground
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    buildLine3D(
      g,
      cx + Math.cos(a) * 16, 1, cz + Math.sin(a) * 16,
      cx + Math.cos(a) * 12, 16, cz + Math.sin(a) * 12,
      2.4, PAL.ironDark, MAT_IRON
    );
  }

  // Kettle shell (y = 10..42)
  for (let y = 10; y <= 42; y++) {
    const t = (y - 10) / 32;
    const outerR = t < 0.72
      ? 10.5 + Math.sin((t / 0.72) * Math.PI * 0.78) * 10.5
      : 16.5 + (t - 0.72) * 14.0;
    const innerR = outerR - 2.6;
    const rMin = y < 14 ? 0 : innerR;
    for (let dz = -Math.ceil(outerR); dz <= Math.ceil(outerR); dz++) {
      for (let dx = -Math.ceil(outerR); dx <= Math.ceil(outerR); dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= outerR && d >= rMin) {
          const isRim = y >= 40;
          const isBand = y === 24 || y === 25;
          const n = hash2(cx + dx + y, cz + dz);
          const col = isRim
            ? PAL.ironRim
            : (isBand ? PAL.brassMid : (n > 0.6 ? PAL.ironMid : PAL.ironDark));
          setSafe(g, cx + dx, y, cz + dz, col, isBand ? MAT_BRASS : (isRim ? MAT_FORGED : MAT_IRON));
        }
      }
    }
  }
  // Dual iron ring side handles
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      setSafe(g, cx + side * (21 + Math.cos(a) * 2.2), 31 + Math.sin(a) * 2.5, cz, PAL.forged_metal || PAL.ironRim, MAT_FORGED);
    }
  }

  // 3. Glowing emerald-lime bubbling brew & froth clusters
  const brewY = 39;
  for (let dz = -15; dz <= 15; dz++) {
    for (let dx = -15; dx <= 15; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 15.2) {
        const n = hash2(cx + dx * 2, cz + dz * 2);
        const col = d < 6 ? PAL.brewBright : (n > 0.55 ? PAL.brewMid : PAL.brewDeep);
        setSafe(g, cx + dx, brewY, cz + dz, col, MAT_RUNE);
      }
    }
  }
  // Rising froth bubbles & floating glow beads
  const bubbles = [
    [-5, 2, 2.2], [4, -4, 2.8], [6, 5, 1.9], [-6, -6, 2.4], [0, 0, 2.6], [-2, 8, 1.7],
  ];
  for (const [bx, bz, br] of bubbles) {
    for (let dy = 0; dy <= Math.ceil(br); dy++) {
      for (let dz = -Math.ceil(br); dz <= Math.ceil(br); dz++) {
        for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
          if (dx * dx + dy * dy + dz * dz <= br * br) {
            setSafe(g, cx + bx + dx, brewY + 1 + dy, cz + bz + dz, dy >= 1 ? PAL.brewBright : PAL.brewMid, MAT_RUNE);
          }
        }
      }
    }
  }
  // Wispy glowing vapor puffs curling above cauldron
  const puffs = [[-4, 48, 2, 1.6], [3, 55, -3, 2.0], [-2, 63, 1, 1.5], [4, 70, 2, 1.2]];
  for (const [px, py, pz, pr] of puffs) {
    buildLine3D(g, cx + px, py, cz + pz, cx + px, py + 1, cz + pz, pr, PAL.brewBright, MAT_RUNE);
  }

  // 4. Long iron stirring ladle leaning diagonally out of cauldron
  buildLine3D(g, cx - 3, brewY - 2, cz - 2, cx + 18, 68, cz - 6, 0.9, PAL.ironRim, MAT_FORGED);
  // Ladle handle hook
  buildLine3D(g, cx + 18, 68, cz - 6, cx + 21, 66, cz - 6, 0.8, PAL.brassMid, MAT_BRASS);

  // 5. Scattered glass reagent phials resting on flat hearth stone (front-right)
  g.box(68, 1, 56, 84, 3, 74, PAL.stoneMid, MAT_STONE);
  buildPhial(g, 74, 62, 4, PAL.brewMid, 9);
  buildPhial(g, 80, 66, 4, PAL.phialAmber, 8);
  buildPhial(g, 73, 70, 4, PAL.phialViolet, 10);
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
