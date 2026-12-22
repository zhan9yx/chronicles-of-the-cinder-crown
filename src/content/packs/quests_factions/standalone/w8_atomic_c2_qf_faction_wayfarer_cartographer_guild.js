/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_faction_wayfarer_cartographer_guild.js
 * Wave 11 (S2W8D-AN06) Standalone Micro-Voxel Prop:
 * `c2_qf_faction_wayfarer_cartographer_guild` - 万象行者与测绘冒险公会浑天仪舆图台
 * Pack: `pack_c2_quests_factions_contracts`.
 *
 * Pure deterministic hard-voxel monument prop. Zero `three` imports, zero top-level build calls.
 * Note: `src/core/voxel/VoxelGrid.js` does not exist in this repo; imports `VoxelCraftGrid` from
 * `../../../../core/VoxelCraftKernel.js`.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c2_qf_faction_wayfarer_cartographer_guild';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c2_quests_factions_contracts';

const DIM_X = 112;
const DIM_Y = 128;
const DIM_Z = 76;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'fabric',
  'leather',
  'glaze',
  'emissive_rune',
]);

const MAT_STONE = 0;
const MAT_TIMBER = 1;
const MAT_ENDGRAIN = 2;
const MAT_BRASS = 3;
const MAT_IRON = 4;
const MAT_FABRIC = 5;
const MAT_LEATHER = 6;
const MAT_GLAZE = 7;
const MAT_RUNE = 8;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cartographer_table_read',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.90 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 1.02, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 1.05 }) }),
  }),
  Object.freeze({
    id: 'cartographer_display_mount',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 1.48, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.38, y: 0, z: 1.02 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cartographer_map_scroll_text',
      kind: 'text',
      socket: 'cartographer_table_read',
      at: Object.freeze([0.34, 1.02, 0.16]),
    }),
    Object.freeze({
      id: 'cartographer_chart_display',
      kind: 'display',
      socket: 'cartographer_display_mount',
      accepts: Object.freeze(['scroll', 'compass', 'lantern']),
      clearanceM: Object.freeze([0.35, 0.35, 0.35]),
      at: Object.freeze([-0.38, 1.48, 0.0]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  stoneDark: 0x4e545b,
  stoneMid: 0x676f78,
  stoneLight: 0x838b94,
  walnutDark: 0x342318,
  walnutMid: 0x523724,
  walnutLight: 0x704d33,
  endgrain: 0x8a6443,
  brassDark: 0x8f6922,
  brassMid: 0xc5a059,
  brassBright: 0xebcb72,
  ironDark: 0x2a3036,
  leatherDark: 0x47281b,
  leatherMid: 0x6b3c28,
  parchment: 0xead8b1,
  parchmentEdge: 0xcab282,
  inkMap: 0x352c22,
  inkSea: 0x4c7185,
  waxRed: 0xb92226,
  starGlow: 0xf7e19c,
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

function buildRing3D(g, cx, cy, cz, radius, thickness, normalAxis, tiltRad, color, matIdx) {
  const steps = Math.max(48, Math.ceil(radius * 8));
  const ct = Math.cos(tiltRad);
  const st = Math.sin(tiltRad);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    let lx = 0;
    let ly = 0;
    let lz = 0;
    if (normalAxis === 'y') {
      lx = Math.cos(a) * radius;
      lz = Math.sin(a) * radius;
      // Tilt around X axis
      const ty = ly * ct - lz * st;
      const tz = ly * st + lz * ct;
      ly = ty;
      lz = tz;
    } else if (normalAxis === 'z') {
      lx = Math.cos(a) * radius;
      ly = Math.sin(a) * radius;
      // Tilt around Y axis
      const tx = lx * ct + lz * st;
      const tz = -lx * st + lz * ct;
      lx = tx;
      lz = tz;
    } else {
      ly = Math.cos(a) * radius;
      lz = Math.sin(a) * radius;
      const tx = lx * ct - ly * st;
      const ty = lx * st + ly * ct;
      lx = tx;
      ly = ty;
    }
    buildLine3D(g, cx + lx, cy + ly, cz + lz, cx + lx, cy + ly, cz + lz, thickness, color, matIdx);
  }
}

function buildGeometry(g) {
  // 1. Stepped carved limestone guild dais grounded at y = 0
  for (let z = 8; z <= 67; z++) {
    for (let x = 8; x <= 103; x++) {
      const c1 = (x < 18 && z < 18 && (18 - x) + (18 - z) > 10)
        || (x > 93 && z < 18 && (x - 93) + (18 - z) > 10)
        || (x < 18 && z > 57 && (18 - x) + (z - 57) > 10)
        || (x > 93 && z > 57 && (x - 93) + (z - 57) > 10);
      if (c1) continue;
      const n = hash2(x, z);
      const isEdge = x <= 11 || x >= 100 || z <= 11 || z >= 64;
      const col = isEdge ? PAL.stoneDark : (n > 0.6 ? PAL.stoneLight : PAL.stoneMid);
      g.set(x, 0, z, shadeColorHex(col, 0.94 + n * 0.08), MAT_STONE);
      g.set(x, 1, z, shadeColorHex(col, 0.97 + n * 0.06), MAT_STONE);
      if (x >= 12 && x <= 99 && z >= 12 && z <= 63) {
        g.set(x, 2, z, shadeColorHex(PAL.stoneMid, 0.95 + n * 0.08), MAT_STONE);
        g.set(x, 3, z, shadeColorHex(PAL.stoneLight, 0.96 + n * 0.06), MAT_STONE);
      }
    }
  }
  // Brass corner inlays on dais
  for (const [bx, bz] of [[15, 15], [96, 15], [15, 60], [96, 60]]) {
    g.box(bx - 1, 4, bz - 1, bx + 1, 4, bz + 1, PAL.brassMid, MAT_BRASS);
  }

  // 2. Left side: turned timber pedestal + brass armillary compass sphere
  const ax = 34;
  const az = 38;
  // Turned pedestal base & tiered moldings
  buildCylinder(g, ax, az, 4, 7, 13.5, () => PAL.walnutDark, MAT_TIMBER);
  buildCylinder(g, ax, az, 8, 10, 11.2, () => PAL.walnutMid, MAT_TIMBER);
  buildCylinder(g, ax, az, 11, 12, 9.6, () => PAL.brassDark, MAT_BRASS);
  // Turned column shaft with gentle waist bulge
  for (let y = 13; y <= 48; y++) {
    const t = (y - 13) / 35;
    const r = 6.2 - Math.sin(t * Math.PI) * 1.4 + (t > 0.85 ? (t - 0.85) * 14 : 0);
    buildCylinder(g, ax, az, y, y, r, (x, _y, z) => {
      const ang = Math.atan2(z - az, x - ax);
      const flute = Math.cos(ang * 8) > 0.35 ? 0.92 : 1.04;
      return shadeColorHex(PAL.walnutMid, flute);
    }, MAT_TIMBER);
  }
  // Brass collar & flared timber capital
  buildCylinder(g, ax, az, 49, 51, 9.8, () => PAL.brassMid, MAT_BRASS);
  buildCylinder(g, ax, az, 52, 54, 12.2, () => PAL.walnutDark, MAT_TIMBER);
  buildCylinder(g, ax, az, 55, 55, 11.4, () => PAL.endgrain, MAT_ENDGRAIN);

  // Brass cradle fork holding the armillary sphere
  const sphereY = 82;
  const outerR = 20.5;
  buildCylinder(g, ax, az, 56, 61, 3.0, () => PAL.brassDark, MAT_BRASS);
  for (let i = -32; i <= 32; i++) {
    const a = (i / 32) * (Math.PI * 0.56);
    const px = ax + Math.sin(a) * (outerR + 2.2);
    const py = sphereY - Math.cos(a) * (outerR + 2.2);
    buildLine3D(g, px, py, az, px, py, az, 1.35, PAL.brassDark, MAT_BRASS);
  }

  // Multi-ring brass armillary compass sphere
  buildRing3D(g, ax, sphereY, az, outerR, 1.15, 'z', 0.0, PAL.brassMid, MAT_BRASS);
  buildRing3D(g, ax, sphereY, az, outerR - 2.2, 0.95, 'x', 0.42, PAL.brassBright, MAT_BRASS);
  buildRing3D(g, ax, sphereY, az, outerR - 3.6, 0.95, 'y', 0.38, PAL.brassMid, MAT_BRASS);
  buildRing3D(g, ax, sphereY, az, outerR - 6.8, 0.80, 'z', 1.12, PAL.brassDark, MAT_BRASS);
  // Diagonal ecliptic compass axis pointer
  buildLine3D(g, ax - 11, sphereY - 21, az - 4, ax + 11, sphereY + 21, az + 4, 0.75, PAL.brassBright, MAT_BRASS);
  // North finial tip
  buildLine3D(g, ax + 11, sphereY + 21, az + 4, ax + 13, sphereY + 24, az + 5, 1.15, PAL.brassBright, MAT_BRASS);
  // Central glowing astrolabe core orb
  for (let dy = -4; dy <= 4; dy++) {
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 <= 16) {
          setSafe(
            g,
            ax + dx, sphereY + dy, az + dz,
            d2 <= 7 ? PAL.starGlow : PAL.brassBright,
            d2 <= 7 ? MAT_RUNE : MAT_BRASS
          );
        }
      }
    }
  }

  // 3. Right side: angled walnut cartographer map table
  const tx0 = 54;
  const tx1 = 98;
  const tz0 = 20;
  const tz1 = 56;
  // Trestle legs
  for (const lx of [tx0 + 4, tx1 - 4]) {
    g.box(lx - 2, 4, tz0 + 4, lx + 2, 42, tz0 + 8, PAL.walnutDark, MAT_TIMBER);
    g.box(lx - 2, 4, tz1 - 8, lx + 2, 34, tz1 - 4, PAL.walnutDark, MAT_TIMBER);
    // Horizontal side stretcher
    g.box(lx - 1, 14, tz0 + 6, lx + 1, 17, tz1 - 6, PAL.walnutMid, MAT_TIMBER);
  }
  // Long stretcher bar & lower chart storage shelf
  g.box(tx0 + 4, 15, 36, tx1 - 4, 18, 40, PAL.walnutDark, MAT_TIMBER);
  g.box(tx0 + 5, 19, tz0 + 8, tx1 - 5, 20, tz1 - 8, PAL.walnutLight, MAT_TIMBER);

  // Stacked rolled charts on lower shelf
  for (let i = 0; i < 3; i++) {
    const ry = 22;
    const rz = 29 + i * 7;
    buildLine3D(g, tx0 + 8, ry, rz, tx0 + 36, ry, rz, 2.1, i === 1 ? PAL.parchmentEdge : PAL.parchment, MAT_FABRIC);
    setSafe(g, tx0 + 8, ry, rz, PAL.brassMid, MAT_BRASS);
    setSafe(g, tx0 + 36, ry, rz, PAL.brassMid, MAT_BRASS);
  }

  // Angled tabletop sloping slightly toward the viewer (+Z)
  for (let z = tz0; z <= tz1; z++) {
    const t = (z - tz0) / (tz1 - tz0);
    const topY = Math.round(45 - t * 9);
    for (let x = tx0; x <= tx1; x++) {
      const isTrim = x <= tx0 + 1 || x >= tx1 - 1 || z <= tz0 + 1 || z >= tz1 - 1;
      const n = hash2(x, z);
      const col = isTrim
        ? PAL.walnutDark
        : shadeColorHex(PAL.walnutMid, 0.94 + n * 0.08);
      g.set(x, topY - 2, z, PAL.walnutDark, MAT_TIMBER);
      g.set(x, topY - 1, z, col, MAT_TIMBER);
      g.set(x, topY, z, isTrim ? PAL.brassDark : col, isTrim ? MAT_BRASS : MAT_TIMBER);
      if (x === tx0 || x === tx1) {
        g.set(x, topY - 1, z, PAL.endgrain, MAT_ENDGRAIN);
      }
    }
  }

  // Unrolled parchment map scroll resting on sloped tabletop
  for (let z = 25; z <= 51; z++) {
    const t = (z - tz0) / (tz1 - tz0);
    const py = Math.round(46 - t * 9);
    for (let x = 59; x <= 87; x++) {
      const edge = x === 59 || x === 87 || z === 25 || z === 51;
      const seaPatch = !edge && Math.sin(x * 0.27) + Math.cos(z * 0.25) > 0.75;
      const gridLine = !edge && (x % 7 === 0 || z % 7 === 0);
      const rose = Math.hypot(x - 78, z - 44) < 3.6 && Math.hypot(x - 78, z - 44) > 2.2;
      const col = edge
        ? PAL.parchmentEdge
        : (rose ? PAL.waxRed : (seaPatch ? PAL.inkSea : (gridLine ? PAL.inkMap : PAL.parchment)));
      setSafe(g, x, py, z, col, MAT_FABRIC);
    }
  }
  // Rolled scroll ends at top and bottom of map
  buildLine3D(g, 58, 46, 24, 88, 46, 24, 1.5, PAL.parchmentEdge, MAT_FABRIC);
  buildLine3D(g, 58, 38, 52, 88, 38, 52, 1.5, PAL.parchmentEdge, MAT_FABRIC);
  setSafe(g, 57, 46, 24, PAL.brassBright, MAT_BRASS);
  setSafe(g, 89, 46, 24, PAL.brassBright, MAT_BRASS);
  setSafe(g, 57, 38, 52, PAL.brassBright, MAT_BRASS);
  setSafe(g, 89, 38, 52, PAL.brassBright, MAT_BRASS);

  // Brass dividers / calipers resting on map
  buildLine3D(g, 64, 44, 32, 70, 41, 41, 0.55, PAL.brassBright, MAT_BRASS);
  buildLine3D(g, 64, 44, 32, 61, 41, 42, 0.55, PAL.brassBright, MAT_BRASS);
  setSafe(g, 64, 45, 32, PAL.brassDark, MAT_BRASS);

  // Red wax seal stamp resting near corner
  setSafe(g, 83, 41, 46, PAL.waxRed, MAT_GLAZE);
  setSafe(g, 84, 41, 46, PAL.waxRed, MAT_GLAZE);
  setSafe(g, 83, 42, 46, PAL.brassMid, MAT_BRASS);

  // Leather-strapped chart tube rack on rear-right corner of table
  const rx = 92;
  const rz = 26;
  buildCylinder(g, rx, rz, 44, 57, 4.2, (_x, y, _z) => (y === 48 || y === 53 ? PAL.leatherDark : PAL.leatherMid), MAT_LEATHER);
  buildCylinder(g, rx, rz, 58, 63, 1.6, () => PAL.parchment, MAT_FABRIC);
  buildCylinder(g, rx - 2, rz + 1, 58, 66, 1.3, () => PAL.parchmentEdge, MAT_FABRIC);
  buildCylinder(g, rx + 2, rz - 1, 58, 61, 1.4, () => PAL.parchment, MAT_FABRIC);
  // Brass rack rim band
  buildCylinder(g, rx, rz, 57, 57, 4.4, () => PAL.brassMid, MAT_BRASS);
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
