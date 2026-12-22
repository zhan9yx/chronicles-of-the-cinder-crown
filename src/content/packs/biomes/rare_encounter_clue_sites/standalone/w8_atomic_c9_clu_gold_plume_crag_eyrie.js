/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w8_atomic_c9_clu_gold_plume_crag_eyrie.js
 * Wave 14 (S2W8D-AN09) Standalone Micro-Voxel Prop:
 * `c9_clu_gold_plume_crag_eyrie` - 金羽绝壁鹰巢线索点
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

export const ENTRY_ID = 'c9_clu_gold_plume_crag_eyrie';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c9_rare_encounter_clue_sites';

const DIM_X = 96;
const DIM_Y = 104;
const DIM_Z = 96;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'foliage',
  'timber',
  'thatch',
  'feather',
  'brass',
  'plaster',
]);

const MAT_STONE = 0;
const MAT_FOLIAGE = 1;
const MAT_TIMBER = 2;
const MAT_THATCH = 3;
const MAT_FEATHER = 4;
const MAT_BRASS = 5;
const MAT_PLASTER = 6;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'eyrie_eggshell_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 0.90 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 1.18, z: 0.24 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 1.04 }) }),
  }),
  Object.freeze({
    id: 'eyrie_plume_gather',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 1.24, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 1.02 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'eyrie_clue_inspect',
      kind: 'clue',
      socket: 'eyrie_eggshell_inspect',
      at: Object.freeze([-0.18, 1.18, 0.24]),
    }),
    Object.freeze({
      id: 'eyrie_plume_resource',
      kind: 'resource',
      socket: 'eyrie_plume_gather',
      at: Object.freeze([0.34, 1.24, 0.16]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  graniteDark: 0x4b5157,
  graniteMid: 0x676f78,
  graniteLight: 0x8a929b,
  mossDark: 0x3b5936,
  mossMid: 0x567847,
  twigDark: 0x473322,
  twigMid: 0x6b4c32,
  strawMid: 0x9c824e,
  strawLight: 0xbda166,
  plumeDark: 0xb88421,
  plumeGold: 0xe3b23c,
  plumeBright: 0xf7d86a,
  brassGlint: 0xd9ad43,
  eggShell: 0xe8e0cf,
  eggInner: 0xc2b8a3,
  eggSpeck: 0x8c7758,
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

function buildPlume(g, x0, y0, z0, dx, dy, dz, len) {
  for (let i = 0; i <= len; i++) {
    const t = i / len;
    const px = x0 + dx * i;
    const py = y0 + dy * i;
    const pz = z0 + dz * i;
    const isTip = t > 0.72;
    const col = isTip ? PAL.plumeBright : (t > 0.35 ? PAL.plumeGold : PAL.plumeDark);
    const mat = t > 0.85 ? MAT_BRASS : MAT_FEATHER;
    setSafe(g, px, py, pz, col, mat);
    if (t > 0.25 && t < 0.92) {
      setSafe(g, px + 1, py, pz, PAL.plumeGold, MAT_FEATHER);
      setSafe(g, px - 1, py, pz, PAL.plumeDark, MAT_FEATHER);
    }
  }
}

function buildGeometry(g) {
  const cx = 48;
  const cz = 48;

  // 1. Craggy alpine granite pinnacle grounded at y = 0 (y = 0..56)
  for (let y = 0; y <= 56; y++) {
    const t = y / 56;
    // Asymmetric stepped cliff profile narrowing slightly then flaring into nest ledge
    const baseR = t < 0.78
      ? 34 - t * 14 + Math.sin(t * Math.PI * 2.5) * 2.2
      : 22 + (t - 0.78) * 26;
    const offsetX = Math.sin(t * 2.4) * 3.5;
    const offsetZ = Math.cos(t * 1.9) * 2.5;
    const xMin = Math.floor(cx + offsetX - baseR - 4);
    const xMax = Math.ceil(cx + offsetX + baseR + 4);
    const zMin = Math.floor(cz + offsetZ - baseR - 4);
    const zMax = Math.ceil(cz + offsetZ + baseR + 4);
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - (cx + offsetX);
        const dz = z - (cz + offsetZ);
        const ang = Math.atan2(dz, dx);
        const crag = Math.sin(ang * 5 + t * 4) * 3.0 + Math.cos(ang * 3 - t * 2.5) * 2.2;
        const n = hash2(x + y * 3, z - y);
        const dist = Math.hypot(dx, dz);
        if (dist <= baseR + crag + (n - 0.5) * 1.8) {
          const isMossCap = y > 38 && dist > baseR - 2.5 && n > 0.48;
          const col = isMossCap
            ? (n > 0.75 ? PAL.mossMid : PAL.mossDark)
            : (y > 45 || n > 0.72 ? PAL.graniteLight : (n < 0.28 ? PAL.graniteDark : PAL.graniteMid));
          setSafe(g, x, y, z, shadeColorHex(col, 0.93 + n * 0.1), isMossCap ? MAT_FOLIAGE : MAT_STONE);
        }
      }
    }
  }

  // Secondary lower rock spur buttress on front-left
  for (let y = 0; y <= 26; y++) {
    const r = 13 * (1 - y / 30);
    for (let dz = -14; dz <= 14; dz++) {
      for (let dx = -14; dx <= 14; dx++) {
        if (dx * dx + dz * dz <= r * r) {
          setSafe(g, 24 + dx, y, 62 + dz, y > 18 ? PAL.graniteLight : PAL.graniteDark, MAT_STONE);
        }
      }
    }
  }

  // 2. Broad woven branch-and-moss raptor eyrie nest bowl (y = 55..70)
  const nestY = 56;
  // Woven interlacing outer timber sticks rim
  for (let i = 0; i < 42; i++) {
    const a0 = (i / 42) * Math.PI * 2;
    const a1 = a0 + 0.85 + (i % 3) * 0.2;
    const r0 = 20 + (i % 4) * 2.2;
    const r1 = 22 + ((i + 1) % 3) * 2.0;
    const sy = nestY + (i % 5) * 2.4;
    buildLine3D(
      g,
      cx + Math.cos(a0) * r0, sy, cz + Math.sin(a0) * r0,
      cx + Math.cos(a1) * r1, sy + 1.8, cz + Math.sin(a1) * r1,
      1.25,
      i % 2 === 0 ? PAL.twigDark : PAL.twigMid,
      MAT_TIMBER
    );
  }
  // Soft inner moss & dry-grass nest bowl floor
  for (let dz = -20; dz <= 20; dz++) {
    for (let dx = -20; dx <= 20; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 19.5) {
        const bowlH = Math.round(nestY + 2 + (d / 20) * (d / 20) * 6);
        const n = hash2(cx + dx, cz + dz);
        for (let y = nestY; y <= bowlH; y++) {
          const isMoss = d > 13 && n > 0.45;
          const col = isMoss ? PAL.mossMid : (n > 0.55 ? PAL.strawLight : PAL.strawMid);
          setSafe(g, cx + dx, y, cz + dz, col, isMoss ? MAT_FOLIAGE : MAT_THATCH);
        }
      }
    }
  }

  // 3. Glittering shed golden tail plumes radiating inside & draped over nest rim
  const plumes = [
    [cx + 6, nestY + 4, cz + 4, 0.72, 0.65, 0.22, 22],
    [cx - 8, nestY + 5, cz + 6, -0.58, 0.72, 0.35, 19],
    [cx + 12, nestY + 7, cz - 5, 0.80, 0.48, -0.35, 24],
    [cx - 4, nestY + 4, cz - 10, -0.35, 0.62, -0.68, 21],
    [cx + 15, nestY + 9, cz + 11, 0.68, -0.32, 0.65, 16], // Draped over front rim
    [cx - 14, nestY + 8, cz + 12, -0.65, -0.30, 0.68, 15],
  ];
  for (const [px, py, pz, dx, dy, dz, len] of plumes) {
    buildPlume(g, px, py, pz, dx, dy, dz, len);
  }
  // Golden glint flecks scattered across nest lining
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 6 + (i % 4) * 3.2;
    setSafe(g, cx + Math.cos(a) * r, nestY + 5 + (i % 2), cz + Math.sin(a) * r, PAL.brassGlint, MAT_BRASS);
  }

  // 4. Intact speckled egg & cracked eggshell halves inside nest bowl
  // Whole egg at (cx - 4, nestY + 6, cz + 2)
  for (let dy = -4; dy <= 5; dy++) {
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const rx = 3.6 - (dy > 0 ? dy * 0.22 : 0);
        const ry = 4.6;
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rx * rx) <= 1.0) {
          const speck = hash2(dx * 7 + cx, dy * 11 + dz) > 0.86;
          setSafe(g, cx - 4 + dx, nestY + 6 + dy, cz + 2 + dz, speck ? PAL.eggSpeck : PAL.eggShell, MAT_PLASTER);
        }
      }
    }
  }
  // Cracked open eggshell cup beside it at (cx + 5, nestY + 5, cz + 4)
  for (let dy = -3; dy <= 2; dy++) {
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy, dz);
        if (d <= 3.9 && d >= 2.6) {
          const jagged = dy === 2 && (dx + dz) % 2 === 0;
          if (jagged) continue;
          setSafe(g, cx + 5 + dx, nestY + 6 + dy, cz + 4 + dz, d < 3.1 ? PAL.eggInner : PAL.eggShell, MAT_PLASTER);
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
