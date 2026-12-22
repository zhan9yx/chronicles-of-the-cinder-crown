/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_faction_southern_free_maritime_syndicate.js
 * Wave 11 (S2W8D-AN06) Standalone Micro-Voxel Prop:
 * `c2_qf_faction_southern_free_maritime_syndicate` - 南洋灰港六海自由商团碑座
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

export const ENTRY_ID = 'c2_qf_faction_southern_free_maritime_syndicate';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;
export const packId = 'pack_c2_quests_factions_contracts';

const DIM_X = 104;
const DIM_Y = 148;
const DIM_Z = 76;
const VS = 0.02;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'thatch',
  'glaze',
]);

const MAT_STONE = 0;
const MAT_TIMBER = 1;
const MAT_ENDGRAIN = 2;
const MAT_IRON = 3;
const MAT_BRASS = 4;
const MAT_FABRIC = 5;
const MAT_THATCH = 6;
const MAT_GLAZE = 7;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'maritime_manifest_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 1.24, z: 0.24 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 1.05 }) }),
  }),
  Object.freeze({
    id: 'maritime_crest_mount',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 1.18, z: 0.30 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0, z: 1.05 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'maritime_manifest_board_text',
      kind: 'text',
      socket: 'maritime_manifest_inspect',
      at: Object.freeze([0.42, 1.24, 0.24]),
    }),
    Object.freeze({
      id: 'maritime_crest_display',
      kind: 'display',
      socket: 'maritime_crest_mount',
      accepts: Object.freeze(['token', 'seal', 'lantern']),
      clearanceM: Object.freeze([0.35, 0.35, 0.35]),
      at: Object.freeze([-0.28, 1.18, 0.30]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

const PAL = Object.freeze({
  stoneDark: 0x454d54,
  stoneMid: 0x5c666e,
  stoneLight: 0x748088,
  oakDark: 0x3b2a1d,
  oakMid: 0x5a402c,
  oakLight: 0x76563b,
  endgrain: 0x876747,
  ironDark: 0x262c33,
  ironMid: 0x3c4652,
  brassDark: 0x997028,
  brassMid: 0xc59a3e,
  brassBright: 0xe6c15f,
  navyDark: 0x162b44,
  navyMid: 0x234366,
  navyLight: 0x335d85,
  hempDark: 0x8a6f48,
  hempMid: 0xb09060,
  hempLight: 0xc9aa78,
  parchment: 0xe4d3ac,
  parchmentEdge: 0xc9b385,
  ink: 0x2b241d,
  waxRed: 0xa82528,
  slateRoof: 0x2e4554,
  slateLight: 0x3f5e70,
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
  // 1. Stepped harbor stone apron grounded at y = 0
  for (let z = 10; z <= 65; z++) {
    for (let x = 8; x <= 95; x++) {
      const chamfer = (x < 14 && z < 16 && (14 - x) + (16 - z) > 6)
        || (x > 89 && z < 16 && (x - 89) + (16 - z) > 6)
        || (x < 14 && z > 59 && (14 - x) + (z - 59) > 6)
        || (x > 89 && z > 59 && (x - 89) + (z - 59) > 6);
      if (chamfer) continue;
      const n = hash2(x, z);
      const isBorder = x <= 11 || x >= 92 || z <= 13 || z >= 62;
      const col = isBorder ? PAL.stoneDark : (n > 0.65 ? PAL.stoneLight : PAL.stoneMid);
      g.set(x, 0, z, shadeColorHex(col, 0.94 + n * 0.1), MAT_STONE);
      g.set(x, 1, z, shadeColorHex(col, 0.97 + n * 0.08), MAT_STONE);
      if (x >= 12 && x <= 91 && z >= 14 && z <= 61) {
        g.set(x, 2, z, shadeColorHex(PAL.stoneMid, 0.96 + n * 0.08), MAT_STONE);
      }
    }
  }

  // Timber wharf plank deck sitting on stone apron (y = 3..5)
  for (let z = 15; z <= 60; z++) {
    const seam = z % 6 === 0;
    for (let x = 13; x <= 90; x++) {
      const n = hash2(x, z);
      const plankShade = seam ? 0.68 : 0.94 + (z % 6 === 1 ? 0.05 : 0) + n * 0.07;
      const col = shadeColorHex((Math.floor(z / 6) % 2 === 0 ? PAL.oakMid : PAL.oakLight), plankShade);
      g.set(x, 3, z, shadeColorHex(PAL.oakDark, 0.92), MAT_TIMBER);
      g.set(x, 4, z, col, MAT_TIMBER);
      // Deck edge endgrain caps
      if (x === 13 || x === 90) {
        g.set(x, 4, z, shadeColorHex(PAL.endgrain, 0.92 + n * 0.1), MAT_ENDGRAIN);
      }
    }
  }
  // Iron corner cleats along front deck edge
  for (const cx of [16, 48, 86]) {
    g.box(cx, 5, 57, cx + 3, 5, 59, PAL.ironDark, MAT_IRON);
    g.set(cx, 6, 58, PAL.ironMid, MAT_IRON);
    g.set(cx + 3, 6, 58, PAL.ironMid, MAT_IRON);
  }

  // 2. Heavy timber wharf bollard plinth (left-center: cx=36, cz=38)
  const bx = 36;
  const bz = 38;
  // Square stone & timber base riser
  g.box(bx - 12, 5, bz - 12, bx + 12, 9, bz + 12, PAL.stoneDark, MAT_STONE);
  g.box(bx - 11, 10, bz - 11, bx + 11, 12, bz + 11, PAL.stoneLight, MAT_STONE);
  // Chamfered oak bollard shaft (y = 13..56)
  for (let y = 13; y <= 56; y++) {
    const taper = y < 20 ? 1 : (y > 49 ? 1.5 : 0);
    const r = 8.4 + taper;
    buildCylinder(g, bx, bz, y, y, r, (x, _y, z) => {
      const n = hash2(x + y * 3, z - y);
      return shadeColorHex(PAL.oakMid, 0.88 + n * 0.18);
    }, MAT_TIMBER);
  }
  // Endgrain top face of bollard
  buildCylinder(g, bx, bz, 57, 58, 9.2, (x, _y, z) => {
    const d = Math.hypot(x - bx, z - bz);
    return d % 2.1 < 0.9 ? PAL.endgrain : shadeColorHex(PAL.oakMid, 0.92);
  }, MAT_ENDGRAIN);
  // Iron reinforcement bands
  for (const by of [16, 30, 46, 54]) {
    buildCylinder(g, bx, bz, by, by + 1, by > 48 ? 10.2 : 9.1, () => PAL.ironDark, MAT_IRON);
    // Brass rivets on iron bands
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const rx = bx + Math.round(Math.cos(ang) * (by > 48 ? 10.3 : 9.2));
      const rz = bz + Math.round(Math.sin(ang) * (by > 48 ? 10.3 : 9.2));
      setSafe(g, rx, by, rz, PAL.brassMid, MAT_BRASS);
    }
  }
  // Dual cross-horned mooring pins
  buildLine3D(g, bx - 15, 42, bz, bx + 15, 42, bz, 1.8, PAL.ironMid, MAT_IRON);
  buildLine3D(g, bx - 15, 42, bz, bx - 15, 42, bz, 2.3, PAL.brassMid, MAT_BRASS);
  buildLine3D(g, bx + 15, 42, bz, bx + 15, 42, bz, 2.3, PAL.brassMid, MAT_BRASS);

  // 3. Coiled hemp hawser around bollard base & spilling onto deck
  for (let turn = 0; turn < 5; turn++) {
    const ry = 13 + turn * 2.1;
    const rr = 10.4 + (turn === 0 ? 1.2 : 0.2 * (4 - turn));
    for (let i = 0; i < 64; i++) {
      const ang = (i / 64) * Math.PI * 2;
      const px = bx + Math.cos(ang) * rr;
      const pz = bz + Math.sin(ang) * rr;
      const strand = ((i + turn * 5) % 4 < 2) ? PAL.hempLight : PAL.hempMid;
      buildLine3D(g, px, ry, pz, px, ry + 0.8, pz, 1.15, strand, MAT_THATCH);
    }
  }
  // Flat deck rope coil spilling toward front-left
  for (let i = 0; i < 72; i++) {
    const t = i / 71;
    const ang = t * Math.PI * 4.5;
    const rr = 2.0 + t * 7.2;
    const px = 22 + Math.cos(ang) * rr;
    const pz = 52 + Math.sin(ang) * rr * 0.72;
    const col = i % 3 === 0 ? PAL.hempDark : (i % 2 === 0 ? PAL.hempMid : PAL.hempLight);
    buildLine3D(g, px, 5.4, pz, px, 6.2, pz, 1.05, col, MAT_THATCH);
  }

  // 4. Crossed brass anchor-and-helm crest mounted on front face of plinth
  const cz = bz + 10;
  const cy = 36;
  // Backing shield plate (navy painted wood with brass rim)
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      if (dx * dx * 1.2 + dy * dy <= 145) {
        const edge = dx * dx * 1.2 + dy * dy >= 112;
        setSafe(g, bx + dx, cy + dy, cz - 1, edge ? PAL.brassDark : PAL.navyDark, edge ? MAT_BRASS : MAT_TIMBER);
        if (!edge) setSafe(g, bx + dx, cy + dy, cz, PAL.navyMid, MAT_TIMBER);
      }
    }
  }
  // Brass helm wheel ring & 8 spokes
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const wx = bx + Math.cos(a) * 6.5;
    const wy = cy + Math.sin(a) * 6.5;
    setSafe(g, wx, wy, cz + 1, PAL.brassMid, MAT_BRASS);
  }
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    buildLine3D(
      g,
      bx + Math.cos(a) * 1.2, cy + Math.sin(a) * 1.2, cz + 1,
      bx + Math.cos(a) * 9.0, cy + Math.sin(a) * 9.0, cz + 1,
      0.65,
      s % 2 === 0 ? PAL.brassBright : PAL.brassMid,
      MAT_BRASS
    );
  }
  // Brass anchor overlaid in center
  buildLine3D(g, bx, cy - 8, cz + 2, bx, cy + 7, cz + 2, 0.9, PAL.brassBright, MAT_BRASS);
  buildLine3D(g, bx - 4, cy + 4, cz + 2, bx + 4, cy + 4, cz + 2, 0.8, PAL.brassBright, MAT_BRASS);
  // Anchor curved flukes
  for (let i = -8; i <= 8; i++) {
    const fx = bx + i * 0.72;
    const fy = cy - 8 + (i * i) * 0.095;
    setSafe(g, fx, fy, cz + 2, PAL.brassBright, MAT_BRASS);
    setSafe(g, fx, fy + 1, cz + 2, PAL.brassMid, MAT_BRASS);
  }
  // Top shackle ring
  setSafe(g, bx - 1, cy + 8, cz + 2, PAL.brassBright, MAT_BRASS);
  setSafe(g, bx + 1, cy + 8, cz + 2, PAL.brassBright, MAT_BRASS);
  setSafe(g, bx, cy + 9, cz + 2, PAL.brassBright, MAT_BRASS);

  // 5. Tall navy-and-gold pennant banner mast (left-rear: mx=22, mz=24)
  const mx = 22;
  const mz = 24;
  buildCylinder(g, mx, mz, 5, 134, 2.0, (x, y, z) => {
    const n = hash2(x + y, z);
    return shadeColorHex(y > 90 ? PAL.oakLight : PAL.oakDark, 0.9 + n * 0.14);
  }, MAT_TIMBER);
  // Iron collar & brass finial orb at top of mast
  buildCylinder(g, mx, mz, 134, 136, 2.4, () => PAL.ironDark, MAT_IRON);
  for (let dy = -3; dy <= 3; dy++) {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy + dz * dz <= 9.5) {
          setSafe(g, mx + dx, 139 + dy, mz + dz, dy > 0 ? PAL.brassBright : PAL.brassMid, MAT_BRASS);
        }
      }
    }
  }
  // Cross-spar at y = 122
  buildLine3D(g, mx, 122, mz, mx + 28, 122, mz, 1.0, PAL.brassMid, MAT_BRASS);
  // Flowing navy-and-gold swallowtail pennant hanging from spar
  for (let u = 0; u <= 25; u++) {
    const waveZ = Math.round(Math.sin(u * 0.28) * 1.8);
    const maxV = Math.round(46 - Math.abs(u - 12.5) * 0.55);
    for (let v = 0; v < maxV; v++) {
      const py = 121 - v;
      if (py < 68) continue;
      // Swallowtail notch at bottom
      const notch = v > 33 && Math.abs(u - 12.5) < (v - 32) * 0.85;
      if (notch) continue;
      const isBorder = u <= 1 || u >= 24 || v <= 1 || (v > 32 && Math.abs(u - 12.5) <= (v - 31) * 0.95);
      const isChevron = Math.abs(Math.abs(u - 12.5) - (v - 14) * 0.65) < 1.3 && v >= 14 && v <= 28;
      const isStar = Math.hypot(u - 12.5, v - 10) < 3.2;
      const col = isBorder || isChevron || isStar
        ? (v % 2 === 0 ? PAL.brassBright : PAL.brassMid)
        : (u % 4 === 0 ? PAL.navyLight : PAL.navyMid);
      setSafe(g, mx + 1 + u, py, mz + waveZ, col, MAT_FABRIC);
      setSafe(g, mx + 1 + u, py, mz + waveZ + 1, shadeColorHex(col, 0.9), MAT_FABRIC);
    }
  }

  // 6. Manifest posting board (right side: x = 58..88, z = 34..42)
  // Two sturdy timber uprights seated on deck
  for (const px of [58, 86]) {
    g.box(px, 5, 36, px + 3, 76, 40, PAL.oakDark, MAT_TIMBER);
    g.box(px + 1, 5, 37, px + 2, 76, 39, PAL.oakMid, MAT_TIMBER);
    // Iron foot brackets
    g.box(px - 1, 5, 35, px + 4, 8, 41, PAL.ironDark, MAT_IRON);
  }
  // Cross rails
  g.box(58, 22, 37, 89, 25, 39, PAL.oakDark, MAT_TIMBER);
  g.box(58, 69, 36, 89, 73, 40, PAL.oakDark, MAT_TIMBER);
  // Backing cork/oak panel
  g.box(61, 25, 38, 85, 69, 39, PAL.oakMid, MAT_TIMBER);
  // Inner recessed notice backing
  g.box(62, 26, 40, 84, 68, 40, PAL.oakLight, MAT_TIMBER);
  // Pitched slate eaves roof protecting the manifest board
  for (let s = 0; s <= 7; s++) {
    const ry = 74 + s;
    g.box(54, ry, 31 + s, 93, ry, 31 + s, s % 2 === 0 ? PAL.slateRoof : PAL.slateLight, MAT_STONE);
    g.box(54, ry, 45 - s, 93, ry, 45 - s, s % 2 === 0 ? PAL.slateRoof : PAL.slateLight, MAT_STONE);
  }
  // Brass ridge cap
  g.box(53, 81, 37, 94, 82, 39, PAL.brassMid, MAT_BRASS);

  // Pinned parchment shipping manifests with dark ink lines & red wax seals
  const notices = [
    { x0: 63, y0: 49, x1: 71, y1: 64, seal: [67, 51] },
    { x0: 74, y0: 47, x1: 82, y1: 65, seal: [78, 49] },
    { x0: 64, y0: 30, x1: 75, y1: 44, seal: [73, 32] },
    { x0: 77, y0: 32, x1: 83, y1: 43, seal: [80, 41] },
  ];
  for (const nt of notices) {
    for (let y = nt.y0; y <= nt.y1; y++) {
      for (let x = nt.x0; x <= nt.x1; x++) {
        const edge = x === nt.x0 || x === nt.x1 || y === nt.y0 || y === nt.y1;
        const inkLine = !edge && (y % 3 === 0) && x > nt.x0 + 1 && x < nt.x1 - 1;
        const col = edge ? PAL.parchmentEdge : (inkLine ? PAL.ink : PAL.parchment);
        setSafe(g, x, y, 41, col, MAT_FABRIC);
      }
    }
    // Red wax seal & brass pin
    setSafe(g, nt.seal[0], nt.seal[1], 42, PAL.waxRed, MAT_GLAZE);
    setSafe(g, Math.round((nt.x0 + nt.x1) * 0.5), nt.y1 - 1, 42, PAL.brassBright, MAT_BRASS);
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
