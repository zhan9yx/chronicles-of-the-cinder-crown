/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c5_qf_quest_missing_grain_convoy_audit.js
 * Wave 12 (S2W8D-AN07) Standalone Micro-Voxel Prop:
 * `c5_qf_quest_missing_grain_convoy_audit` - 失踪粮队稽查翻车现场
 * Pack: `pack_c2_quests_factions_contracts`.
 *
 * Pure deterministic hard-voxel quest prop. Zero `three` imports, zero top-level build calls.
 * Note: `src/core/voxel/VoxelGrid.js` does not exist in this repo; imports `VoxelCraftGrid`,
 * `shadeColorHex`, and `buildCraftAssetHandle` from `../../../../core/VoxelCraftKernel.js`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c5_qf_quest_missing_grain_convoy_audit';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c2_quests_factions_contracts';

const DIM_X = 112;
const DIM_Y = 76;
const DIM_Z = 92;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'thatch',
  'glaze',
]);

const MAT_SOIL = 0;
const MAT_STONE = 1;
const MAT_TIMBER = 2;
const MAT_ENDGRAIN = 3;
const MAT_IRON = 4;
const MAT_BRASS = 5;
const MAT_FABRIC = 6;
const MAT_THATCH = 7;
const MAT_GLAZE = 8;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'convoy_spilled_grain_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0.42, z: 0.34 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 1.08 }) }),
  }),
  Object.freeze({
    id: 'convoy_ledger_box_access',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0.32, z: 0.42 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0, z: 1.08 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'convoy_audit_clue',
      kind: 'clue',
      socket: 'convoy_spilled_grain_inspect',
      at: Object.freeze([-0.24, 0.42, 0.34]),
    }),
    Object.freeze({
      id: 'convoy_ledger_storage',
      kind: 'storage',
      socket: 'convoy_ledger_box_access',
      accepts: Object.freeze(['ledger', 'scroll', 'grain']),
      slots: 4,
      at: Object.freeze([0.58, 0.32, 0.42]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  soilDark: 0x4f3e2d,
  soilMid: 0x6b543c,
  soilLight: 0x856a4d,
  stoneDark: 0x525659,
  stoneMid: 0x6d7276,
  oakDark: 0x3b2a1c,
  oakMid: 0x5c412a,
  oakLight: 0x7c593b,
  endgrain: 0x946e4c,
  ironDark: 0x262b30,
  ironMid: 0x414952,
  brassDark: 0x966e26,
  brassMid: 0xc89d42,
  burlapDark: 0x7c6546,
  burlapMid: 0x9e825a,
  burlapLight: 0xb99b70,
  wheatDark: 0xb58628,
  wheatMid: 0xdba93d,
  wheatBright: 0xf2ca5e,
  parchment: 0xe7d6af,
  waxRed: 0xb32426,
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

function buildWheel(g, cx, cy, cz, radius, normalAxis, brokenArc) {
  const steps = 64;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    if (brokenArc && a > 1.1 && a < 2.25) continue;
    const u = Math.cos(a) * radius;
    const v = Math.sin(a) * radius;
    const px = normalAxis === 'z' ? cx + u : cx;
    const py = normalAxis === 'y' ? cy : cy + v;
    const pz = normalAxis === 'z' ? cz : (normalAxis === 'y' ? cz + u : cz + u);
    const ix = normalAxis === 'y' ? cx + v : px;
    // Wooden felloe rim
    buildLine3D(g, ix, py, pz, ix, py, pz, 1.35, PAL.oakMid, MAT_TIMBER);
    // Outer iron tire band
    const ru = Math.cos(a) * (radius + 1.1);
    const rv = Math.sin(a) * (radius + 1.1);
    const ox = normalAxis === 'y' ? cx + rv : (normalAxis === 'z' ? cx + ru : cx);
    const oy = normalAxis === 'y' ? cy : cy + rv;
    const oz = normalAxis === 'z' ? cz : cz + ru;
    buildLine3D(g, ox, oy, oz, ox, oy, oz, 0.75, PAL.ironDark, MAT_IRON);
  }
  // 8 spokes
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const len = (brokenArc && a > 1.1 && a < 2.25) ? radius * 0.42 : radius;
    const u = Math.cos(a) * len;
    const v = Math.sin(a) * len;
    const ex = normalAxis === 'y' ? cx + v : (normalAxis === 'z' ? cx + u : cx);
    const ey = normalAxis === 'y' ? cy : cy + v;
    const ez = normalAxis === 'z' ? cz : cz + u;
    buildLine3D(g, cx, cy, cz, ex, ey, ez, 0.8, s % 2 === 0 ? PAL.oakLight : PAL.oakDark, MAT_TIMBER);
  }
  // Hub & brass cap
  buildLine3D(g, cx, cy, cz, cx, cy, cz, 2.8, PAL.oakDark, MAT_TIMBER);
  buildLine3D(g, cx, cy, cz + (normalAxis === 'z' ? 1.5 : 0), cx, cy + (normalAxis === 'y' ? 1.5 : 0), cz, 1.6, PAL.brassMid, MAT_BRASS);
}

function buildSack(g, cx, cy, cz, rx, ry, rz, burstSide) {
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        if (nx * nx + ny * ny + nz * nz <= 1.0) {
          const isBurst = burstSide && dx * burstSide > rx * 0.55 && dy < ry * 0.3;
          if (isBurst) {
            setSafe(g, cx + dx, cy + dy, cz + dz, PAL.wheatBright, MAT_THATCH);
          } else {
            const weave = (Math.abs(dx + dz) % 3 === 0) ? PAL.burlapLight : (dy < -ry * 0.4 ? PAL.burlapDark : PAL.burlapMid);
            setSafe(g, cx + dx, cy + dy, cz + dz, weave, MAT_FABRIC);
          }
        }
      }
    }
  }
  // Tied neck nub
  if (!burstSide) {
    buildLine3D(g, cx, cy + ry - 1, cz, cx, cy + ry + 3, cz, 1.8, PAL.burlapDark, MAT_FABRIC);
    buildLine3D(g, cx, cy + ry + 1, cz, cx, cy + ry + 1.5, cz, 2.1, PAL.wheatDark, MAT_THATCH);
  }
}

function buildGeometry(g) {
  // 1. Irregular roadbed earth & scattered cobbles grounded at y = 0
  for (let z = 10; z <= 81; z++) {
    for (let x = 10; x <= 101; x++) {
      const dx = (x - 56) / 46;
      const dz = (z - 46) / 36;
      const dist = dx * dx + dz * dz;
      const n = hash2(x, z);
      if (dist > 0.96 + n * 0.14) continue;
      const isCobble = n > 0.88 && dist < 0.78;
      const col = isCobble
        ? (n > 0.94 ? PAL.stoneMid : PAL.stoneDark)
        : (n > 0.58 ? PAL.soilLight : (n < 0.25 ? PAL.soilDark : PAL.soilMid));
      g.set(x, 0, z, shadeColorHex(col, 0.94 + n * 0.08), isCobble ? MAT_STONE : MAT_SOIL);
      if (dist < 0.76) {
        g.set(x, 1, z, shadeColorHex(col, 0.97 + n * 0.06), isCobble ? MAT_STONE : MAT_SOIL);
      }
    }
  }

  // 2. Overturned / tilted slatted wooden convoy handcart (center x=54, z=36)
  // Transform helper: tilt cart around X/Z axis so right side rests on dirt, left side rises
  const tiltPt = (lx, ly, lz) => {
    // Rotate around Z by ~-0.36 rad (tilting down toward +X? Actually down toward -X/+Z)
    const ang = -0.34;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const rx = lx * ca - ly * sa;
    const ry = lx * sa + ly * ca;
    return [54 + rx, 14 + ry, 36 + lz];
  };

  // Cart bed planks
  for (let lz = -16; lz <= 16; lz++) {
    for (let lx = -22; lx <= 22; lx++) {
      const plankGap = (lx + 24) % 7 === 0;
      if (plankGap) continue;
      const [wx, wy, wz] = tiltPt(lx, 0, lz);
      const col = (lx + lz) % 5 === 0 ? PAL.oakLight : PAL.oakMid;
      setSafe(g, wx, wy, wz, col, MAT_TIMBER);
      setSafe(g, wx, wy + 1, wz, shadeColorHex(col, 0.95), MAT_TIMBER);
    }
  }
  // Cart frame rails & slatted side boards
  for (const lz of [-16, 16]) {
    for (let lx = -22; lx <= 22; lx++) {
      const [x0, y0, z0] = tiltPt(lx, 2, lz);
      setSafe(g, x0, y0, z0, PAL.oakDark, MAT_TIMBER);
      const [x1, y1, z1] = tiltPt(lx, 9, lz);
      setSafe(g, x1, y1, z1, PAL.oakDark, MAT_TIMBER);
      const [x2, y2, z2] = tiltPt(lx, 15, lz);
      setSafe(g, x2, y2, z2, PAL.oakMid, MAT_TIMBER);
      // Vertical side stakes
      if ((lx + 22) % 11 === 0) {
        const [sx0, sy0, sz0] = tiltPt(lx, 0, lz);
        const [sx1, sy1, sz1] = tiltPt(lx, 17, lz);
        buildLine3D(g, sx0, sy0, sz0, sx1, sy1, sz1, 1.1, PAL.oakDark, MAT_TIMBER);
      }
    }
  }
  // Twin pulling shafts extending toward -X (resting on dirt road)
  for (const lz of [-12, 12]) {
    const [sx0, sy0, sz0] = tiltPt(-22, 1, lz);
    const [sx1, sy1, sz1] = tiltPt(-44, -2, lz);
    buildLine3D(g, sx0, sy0, sz0, sx1, sy1, sz1, 1.35, PAL.oakDark, MAT_TIMBER);
    setSafe(g, sx1, sy1, sz1, PAL.endgrain, MAT_ENDGRAIN);
  }
  // Iron axle & brackets under cart
  const [ax0, ay0, az0] = tiltPt(0, -3, -21);
  const [ax1, ay1, az1] = tiltPt(0, -3, 21);
  buildLine3D(g, ax0, ay0, az0, ax1, ay1, az1, 1.3, PAL.ironDark, MAT_IRON);

  // Intact spoked wheel on rear-right axle side (still attached)
  buildWheel(g, Math.round(ax0), Math.round(ay0) + 12, Math.round(az0) - 1, 12.5, 'z', false);

  // 3. Detached broken wagon wheel lying angled on foreground roadbed
  buildWheel(g, 34, 4, 62, 11.5, 'y', true);

  // 4. Split burlap grain sacks & spilled golden wheat mound
  buildSack(g, 48, 7, 50, 7.5, 5.2, 6.2, 1);
  buildSack(g, 62, 7, 52, 6.8, 4.8, 5.5, -1);
  buildSack(g, 56, 15, 36, 7.0, 4.5, 5.8, 0); // One sack still half-seated in tilted cart
  buildSack(g, 40, 6, 44, 5.8, 4.2, 5.0, 0);

  // Golden wheat grain spill across dirt between sacks and front wheel
  for (let z = 44; z <= 70; z++) {
    for (let x = 36; x <= 74; x++) {
      const dx = (x - 53) / 17;
      const dz = (z - 58) / 11;
      const d = dx * dx + dz * dz;
      const n = hash2(x * 3, z * 5);
      if (d > 1.0 + n * 0.25) continue;
      const h = Math.max(1, Math.round((1 - d) * 4.5 + n * 1.3));
      for (let y = 2; y <= 1 + h; y++) {
        const col = y === 1 + h
          ? (n > 0.5 ? PAL.wheatBright : PAL.wheatMid)
          : (n > 0.4 ? PAL.wheatMid : PAL.wheatDark);
        setSafe(g, x, y, z, col, MAT_THATCH);
      }
    }
  }

  // 5. Wax-sealed manifest ledger box (front-right: x=76..92, z=54..66)
  g.box(76, 2, 54, 92, 13, 66, PAL.oakDark, MAT_TIMBER);
  g.box(77, 3, 55, 91, 12, 65, PAL.oakMid, MAT_TIMBER);
  // Lid seam & slightly raised bevel lid
  g.box(75, 13, 53, 93, 15, 67, PAL.oakDark, MAT_TIMBER);
  g.box(76, 15, 54, 92, 16, 66, PAL.oakLight, MAT_TIMBER);
  // Iron corner straps & brass lock hasp
  for (const bx of [76, 92]) {
    for (const bz of [54, 66]) {
      g.box(bx, 2, bz, bx, 15, bz, PAL.ironDark, MAT_IRON);
    }
  }
  g.box(83, 9, 67, 85, 13, 67, PAL.brassMid, MAT_BRASS);
  // Parchment audit slip & crimson wax seal on top of ledger box
  g.box(79, 17, 57, 89, 17, 63, PAL.parchment, MAT_FABRIC);
  setSafe(g, 84, 18, 61, PAL.waxRed, MAT_GLAZE);
  setSafe(g, 85, 18, 61, PAL.waxRed, MAT_GLAZE);
  setSafe(g, 84, 18, 60, PAL.waxRed, MAT_GLAZE);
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
