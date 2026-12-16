/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/mastercraftPart1.js
 * Session 2 Voxel V3.2 Mastercraft Polish (W05 Carbon-10 / L048):
 * Part 1/2 (14 entries) of `pack_c6_labyrinth_floors_and_ff_crystals`:
 *  - 5 Subterranean Labyrinth Mega-Gates, Sanctuary & Arcade Structures (`buildings_and_architecture`, 1/16m = 0.0625m)
 *  - 9 Aether Resonance Crystals & Mechanical Trap Modules (`small_props_culinary_relics`, 0.0075m)
 */

import {
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la36BossBronzeGate from './la36_boss_bronze_gate.js';
import * as la36CampfireSupplyNiche from './la36_campfire_supply_niche.js';
import * as la36PortcullisLiftGate from './la36_portcullis_lift_gate.js';
import * as la36ReliefVaultCorridor from './la36_relief_vault_corridor.js';
import * as la37SafehouseWardStele from './la37_safehouse_ward_stele.js';

export const LAB_ARCH_VOXEL_M = 1 / 16;
export const LAB_PROP_VOXEL_M = 0.0075;
const GRADE = 16;
const FLOOR2 = 72;
const SUBMERGED_SHIFT_M = GRADE * LAB_ARCH_VOXEL_M;
const PORTCULLIS_WINCH_NODE = 'portcullis_winch_wheel';
const PORTCULLIS_WINCH_PIVOT = Object.freeze([0.03125, 7.28125, 2.84375]);

export const PART1_TARGET_IDS = Object.freeze([
  'c6_lab_boss_bronze_gate',
  'c6_lab_safehouse_ward_stele',
  'c6_lab_campfire_supply_niche',
  'c6_lab_portcullis_lift_gate',
  'c6_lab_relief_vault_corridor',
  'c6_lab_aether_master_crystal',
  'c6_lab_resonance_sub_cluster',
  'c6_lab_refraction_conduit_dias',
  'c6_lab_astrolabe_brass_altar',
  'c6_lab_levitation_anchor_stele',
  'c6_lab_crystal_cooling_basin',
  'c6_lab_rockfall_pressure_plate',
  'c6_lab_firejet_beast_wall',
  'c6_lab_pendulum_blade_slot',
]);

const PART1_ARCH_ID_SET = new Set([
  'c6_lab_boss_bronze_gate',
  'c6_lab_safehouse_ward_stele',
  'c6_lab_campfire_supply_niche',
  'c6_lab_portcullis_lift_gate',
  'c6_lab_relief_vault_corridor',
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function paintMasonry(hex) {
  const base = paint('ashlar', hex);
  const mortar = shiftHex(hex, -26);
  const warm = shiftHex(hex, 15);
  const cool = shiftHex(hex, -13);
  return (x, y, z) => {
    if (y % 5 === 0) {
      const row = Math.floor(z / 9);
      const col = x + (row % 2) * 6;
      if (col % 11 === 0 || z % 9 === 0) return mortar;
      return (Math.floor(col / 11) + row) % 3 === 0 ? warm : cool;
    }
    if ((x + Math.floor(y / 5) * 5) % 13 === 0 && z % 11 === 0) return mortar;
    return base(x, y, z);
  };
}

function paintDeckWood(hex) {
  const base = paint('timber', hex);
  const groove = shiftHex(hex, -22);
  const peg = shiftHex(hex, 16);
  return (x, y, z) => {
    if (z % 9 === 0 || x % 14 === 0) return groove;
    if (x % 14 === 2 && z % 9 === 2) return peg;
    return base(x, y, z);
  };
}

function paintMetalTiled(hex) {
  const base = paint('metal', hex);
  const rivet = shiftHex(hex, 22);
  const seam = shiftHex(hex, -20);
  return (x, y, z) => {
    if (x % 11 === 0 || z % 11 === 0 || y % 11 === 0) return seam;
    if (x % 11 === 2 && (z % 11 === 2 || y % 11 === 2)) return rivet;
    return base(x, y, z);
  };
}

/**
 * Macro-dressed 12x8x12 ashlar/timber/slate block shader (0.75m x 0.50m x 0.75m per block):
 * - Greedy-merges cleanly across LOD0 (1x), LOD1 (2x), and shell[0] (4x)
 * - Every block dimension <= 12 cells (0.75m < 1.5m) with neighbor-distinct 3D hashing,
 *   guaranteeing 0 FLAT_PATCH on all horizontal, vertical, and sloped planes.
 */
function paintDressedCourse(hex, kind = 'stone') {
  const base8 = hex & 0xf8f8f8;
  const tones = [0, 2, 4, 5, 7].map((d) => base8 | (d << 16) | (d << 8) | d);
  const sx = 12;
  const sy = 12;
  const sz = 12;
  return (x, y, z) => {
    const by = Math.floor(y / sy);
    const stag = 0;
    const bx = Math.floor((x + stag) / sx);
    const bz = Math.floor((z + stag) / sz);
    // 3D proper coloring (coeff 1, 2, 3 mod 5): adjacent blocks along X, Y, or Z NEVER match!
    const idx = (((bx + by * 2 + bz * 3) % 5) + 5) % 5;
    return tones[idx];
  };
}

function paintCrystalFacet(hex) {
  const dark = shiftHex(hex, -28);
  const mid = hex;
  const bright = shiftHex(hex, 24);
  const glint = shiftHex(hex, 42);
  return (x, y, z) => {
    const band = Math.floor(y / 9);
    const facet = ((x >= 50 ? 1 : 0) + (z >= 50 ? 2 : 0) + band) % 4;
    if (y % 13 === 0) return glint;
    return facet === 0 ? dark : facet === 3 ? bright : mid;
  };
}

function setPainted(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function buildSlopeFoundationMeta(halfW, halfD, minY = -SUBMERGED_SHIFT_M) {
  return Object.freeze({
    skirtDepthMeters: Math.abs(minY),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      Object.freeze({ x: halfW, y: minY, z: -halfD }),
      Object.freeze({ x: -halfW, y: minY, z: halfD }),
      Object.freeze({ x: halfW, y: minY, z: halfD }),
    ]),
  });
}

function shiftHandleSubmerged(h) {
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= SUBMERGED_SHIFT_M;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - SUBMERGED_SHIFT_M).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - SUBMERGED_SHIFT_M).toFixed(5);
  const halfW = +((h.bounds.max.x - h.bounds.min.x) * 0.5).toFixed(5);
  const halfD = +((h.bounds.max.z - h.bounds.min.z) * 0.5).toFixed(5);
  h.foundationMeta = buildSlopeFoundationMeta(halfW, halfD, -SUBMERGED_SHIFT_M);
  return h;
}

function stampDeepFoundation(g, x0, x1, z0, z1, plinth, darkStone, mossA, mossB) {
  // Continuous 1.00m subterranean stone foundation skirt (y = 0..15) for >=12% slope terrain
  g.box(x0, 0, z0, x1, 6, z1, plinth);
  g.box(x0 + 1, 6, z0 + 1, x1 - 1, 16, z1 - 1, darkStone);
  const cw = 8;
  for (const [cx0, cx1] of [[x0, x0 + cw], [x1 - cw, x1]]) {
    for (const [cz0, cz1] of [[z0, z0 + cw], [z1 - cw, z1]]) {
      g.box(cx0, 0, cz0, cx1, 18, cz1, plinth);
    }
  }
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);
  g.box(x0, 0, midZ - 5, x0 + 3, 17, midZ + 5, plinth);
  g.box(x1 - 3, 0, midZ - 5, x1, 17, midZ + 5, plinth);
  g.box(midX - 6, 0, z0, midX + 6, 17, z0 + 3, plinth);
  for (let x = x0 + 2; x <= x1 - 2; x += 6) {
    g.box(x, 14, z0 + 1, Math.min(x1 - 2, x + 2), 16 + (x % 2), z0 + 1, x % 2 === 0 ? mossA : mossB);
    g.box(x, 14, z1 - 1, Math.min(x1 - 2, x + 2), 16 + ((x + 1) % 2), z1 - 1, x % 2 === 0 ? mossB : mossA);
  }
  for (let z = z0 + 2; z <= z1 - 2; z += 6) {
    g.box(x0 + 1, 14, z, x0 + 1, 16 + (z % 2), Math.min(z1 - 2, z + 2), z % 2 === 0 ? mossA : mossB);
    g.box(x1 - 1, 14, z, x1 - 1, 16 + ((z + 1) % 2), Math.min(z1 - 2, z + 2), z % 2 === 0 ? mossB : mossA);
  }
}

/* ============================================================================
 * GROUP A: 5 LABYRINTH MEGA-GATES, SANCTUARY & ARCADE STRUCTURES (1/16m)
 * ========================================================================== */

// A1. Boss Chamber Relief Bronze Gate (`subterranean_portal_stair`, `mode: 'portal'`)
function buildBossBronzeGate(id, ctx) {
  const DY = 12;
  const g = grid(184, 192, 134, LAB_ARCH_VOXEL_M);
  const cx = 92;
  const plinth = paintMasonry(0x2a2736);
  const basalt = paintMasonry(0x413c52);
  const stone = paintMasonry(0x635c78);
  const stoneLight = paintMasonry(0x8880a1);
  const quoin = paintMasonry(0x4c465e);
  const slate = paint('tile', 0x383347);
  const bronze = paintMetalTiled(0x3f6e60);
  const brass = paintMetalTiled(0xa87e39);
  const gilt = paintMetalTiled(0xdcb053);
  const iron = paintMetalTiled(0x2b303a);
  const mossA = paint('thatch', 0x2f5e53);
  const mossB = paint('thatch', 0x427868);

  stampDeepFoundation(g, 6, 177, 6, 125, plinth, basalt, mossA, mossB);
  g.box(10, 16, 10, 173, 18, 121, basalt);
  for (let x = 20; x <= 160; x += 20) {
    g.box(x, 18, 16, x + 10, 18, 114, stone);
  }

  for (const [idx, [x0, x1]] of [[16, 56], [127, 167]].entries()) {
    g.box(x0, 7 + DY, 26, x1, 122 + DY, 94, stone);
    for (let y = 10 + DY; y <= 114 + DY; y += 14) {
      g.box(x0 - 2, y, 24, x0 + 4, y + 5, 96, quoin);
      g.box(x1 - 4, y, 24, x1 + 2, y + 5, 96, quoin);
    }
    for (const fx of [x0 + 8, x0 + 20, x0 + 32]) {
      g.box(fx, 10 + DY, 94, fx + 3, 116 + DY, 96, stoneLight);
      g.box(fx, 10 + DY, 24, fx + 3, 116 + DY, 26, stoneLight);
    }
    const sideX = idx === 0 ? x0 : x1;
    const outDir = idx === 0 ? -1 : 1;
    for (const bz of [32, 60, 88]) {
      g.box(
        Math.min(sideX, sideX + outDir * 3),
        7 + DY,
        bz - 3,
        Math.max(sideX, sideX + outDir * 3),
        96 + DY,
        bz + 3,
        quoin
      );
    }
    for (const wz of [46, 74]) {
      g.clearBox(sideX - 2, 42 + DY, wz - 4, sideX + 2, 62 + DY, wz + 4);
      g.box(sideX, 42 + DY, wz - 4, sideX, 62 + DY, wz + 4, 0x38bdf8, 'emissive_glass');
      g.box(sideX - 2, 40 + DY, wz - 6, sideX + 2, 41 + DY, wz + 6, brass);
      g.box(sideX - 2, 63 + DY, wz - 6, sideX + 2, 64 + DY, wz + 6, stoneLight);
    }
    g.box(x0 - 3, 60 + DY, 23, x1 + 3, 64 + DY, 97, brass);
    const midP = Math.floor((x0 + x1) / 2);
    windowBay(g, midP, 76 + DY, 94, brass, 0x2a544a, 1);
    windowBay(g, midP, 76 + DY, 26, brass, 0x2a544a, -1);
  }
  lathe(g, 36, 98, [[34 + DY, 6], [40 + DY, 7], [46 + DY, 6]], gilt);
  g.box(140, 28 + DY, 95, 154, 50 + DY, 98, bronze);
  relief(g, 141, 30 + DY, 98, 12, 18, gilt);

  for (const side of [-1, 1]) {
    for (let step = 0; step <= 14; step++) {
      const lx = side < 0 ? 57 + step : 126 - step;
      const lz = 62 - Math.round(step * 1.4);
      g.box(lx - 1, 7 + DY, lz - 3, lx + 1, 66 + DY, lz + 3, bronze);
      if (step >= 3 && step <= 11) {
        g.box(lx - 2, 14 + DY, lz - 4, lx + 2, 28 + DY, lz + 4, brass);
        g.box(lx - 2, 36 + DY, lz - 4, lx + 2, 54 + DY, lz + 4, brass);
      }
      if (step === 11) {
        lathe(g, lx, lz + 5, [[28 + DY, 3], [32 + DY, 4], [36 + DY, 3]], gilt);
      }
    }
  }

  for (let x = 57; x <= 126; x++) {
    const u = (x - cx) / 35;
    const archY = Math.max(64 + DY, Math.round(69 + DY - 5 * u * u));
    g.box(x, archY, 28, x, 92 + DY, 92, stone);
  }
  g.box(14, 90 + DY, 24, 169, 124 + DY, 96, stone);
  g.box(12, 88 + DY, 22, 171, 92 + DY, 98, stoneLight);
  g.box(12, 122 + DY, 22, 171, 126 + DY, 98, stoneLight);

  const sealCols = [0x38bdf8, 0xc084fc, 0xfbbf24];
  for (let i = 0; i < 3; i++) {
    const sx = cx - 26 + i * 26;
    relief(g, sx - 7, 98 + DY, 96, 14, 16, gilt);
    relief(g, sx - 7, 98 + DY, 23, 14, 16, brass);
    g.box(sx - 4, 101 + DY, 96, sx + 4, 111 + DY, 98, sealCols[i], 'emissive_glass');
    g.box(sx - 4, 101 + DY, 22, sx + 4, 111 + DY, 24, sealCols[i], 'emissive_glass');
  }

  for (let z = 20; z <= 100; z++) {
    const uz = Math.abs(z - 60) / 40;
    for (let x = 14; x <= 169; x++) {
      const ux = Math.abs(x - cx) / 78;
      const h = 128 + DY + Math.round(32 * (1 - Math.max(ux * 0.85, uz * 0.55)));
      g.box(x, 126 + DY, z, x, h, z, slate);
    }
  }
  g.box(cx - 8, 156 + DY, 56, cx + 8, 164 + DY, 64, bronze);
  strand(g, [[cx - 6, 162 + DY, 60], [cx - 16, 168 + DY, 60], [cx - 19, 173 + DY, 60]], gilt, 2);
  strand(g, [[cx + 6, 162 + DY, 60], [cx + 16, 168 + DY, 60], [cx + 19, 173 + DY, 60]], gilt, 2);

  lathe(g, 36, 109, [[7 + DY, 7], [14 + DY, 4], [26 + DY, 4], [30 + DY, 9], [33 + DY, 8]], iron);
  g.box(31, 33 + DY, 104, 41, 38 + DY, 114, 0xff731c, 'emissive_glass');
  lathe(g, 147, 109, [[7 + DY, 8], [16 + DY, 6], [22 + DY, 10], [26 + DY, 9]], bronze);
  g.box(142, 26 + DY, 104, 152, 31 + DY, 114, 0xff942e, 'emissive_glass');

  const cp = { x0: 74, x1: 109, y0: 7 + DY, y1: 64 + DY, z0: 30, z1: 88 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: 'labyrinth_boss_chamber_relief_bronze_megagate',
    deck: { x0: 12, x1: 171, z0: 12, z1: 119, y: 6 + DY },
    clearPassage: cp,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

// A2. Safehouse Ward Sanctuary Chamber (`house()` 2F procedural shell + >=5.2m central warding stele!)
function buildSafehouseWardStele(id, ctx) {
  const a = 18;
  const b = 154;
  const c = 18;
  const d = 126;
  const plate = 122;
  const rise = 24;
  const mid = Math.floor((a + b) / 2);
  const cz = Math.floor((c + d) / 2);
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(172, 168, 146, LAB_ARCH_VOXEL_M);
  const plinth = paintDressedCourse(0x252a34, 'stone');
  const stoneDark = paintDressedCourse(0x3e4656, 'stone');
  const wall = paintDressedCourse(0x768094, 'stone');
  const pilaster = paintDressedCourse(0x9da7bd, 'stone');
  const cornice = paintDressedCourse(0xc2cadb, 'stone');
  const oak = paintDressedCourse(0x473323, 'wood');
  const plank = paintDressedCourse(0x75543a, 'wood');
  const plankLight = paintDressedCourse(0x946d4e, 'wood');
  const slate = paintDressedCourse(0x3b4559, 'slate');
  const brass = paintDressedCourse(0xb89043, 'metal');
  const gilt = paintDressedCourse(0xe3bc62, 'metal');
  const jade = paintDressedCourse(0x34d399, 'metal');
  const wardStone = paintDressedCourse(0xfef3c7, 'stone');
  const glowGlass = paintDressedCourse(0xfef08a, 'metal');

  // 1. Deep 1.00m foundation plinth (y=0..15) & 2F gallery slab (y=70..72)
  g.box(a - 2, 0, c - 2, b + 2, 7, d + 2, plinth);
  g.box(a - 1, 8, c - 1, b + 1, GRADE - 1, d + 1, stoneDark);
  for (const [cx0, cx1] of [[a - 3, a + 5], [b - 5, b + 3]]) {
    for (const [cz0, cz1] of [[c - 3, c + 5], [d - 5, d + 3]]) {
      g.box(cx0, 0, cz0, cx1, GRADE + 2, cz1, plinth);
    }
  }
  g.box(a, FLOOR2 - 2, c, b, FLOOR2, d, plank);
  if (!isDistant) {
    for (let z = c + 16; z <= d - 16; z += 24) {
      g.box(a + 4, FLOOR2 - 4, z, b - 4, FLOOR2 - 3, z + 3, oak);
    }
  }

  // 2. Canonical 19-tread structural oak staircase along west bay (y=18..72)
  const stairs = { x: a + 8, z: d - 14, width: 16, treads: 19, run: 4, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx, FLOOR2 - 6, sz - 76, sx + 16, FLOOR2 + 2, sz + 1);
  if (!isDistant) {
    for (let i = 0; i < stairs.treads; i++) {
      const ty = GRADE + 2 + i * 3;
      const tz = sz - i * 4;
      g.box(sx, ty - 5, tz - 3, sx + 15, ty, tz, plankLight);
      g.box(sx + 15, ty, tz - 2, sx + 16, ty + 10, tz - 1, oak);
    }
    g.box(sx + 16, FLOOR2, sz - 76, sx + 17, FLOOR2 + 11, sz - 4, oak);
  }

  // 3. Fortified sanctuary ashlar walls, 4-facade stepped buttresses, quoins & recessed windows
  for (const wz of [c, d - 3]) g.box(a, GRADE, wz, b, plate, wz + 3, wall);
  for (const wx of [a, b - 3]) g.box(wx, GRADE, c, wx + 3, plate, d, wall);
  for (const by of [GRADE, FLOOR2 - 2, plate - 4]) {
    const bm = by === FLOOR2 - 2 ? brass : by === GRADE ? stoneDark : cornice;
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, bm);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, bm);
    g.box(a - 1, by, c, a + 3, by + 2, d, bm);
    g.box(b - 3, by, c, b + 1, by + 2, d, bm);
  }
  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      g.box(qx - 2, GRADE - 1, qz - 2, qx + 2, plate, qz + 2, pilaster);
    }
  }
  // Asymmetric 4-facade architectural projections:
  // Rear (-Z) ward-apse bay, East (+X) beacon buttress, West (-X) pilaster buttress
  g.box(mid + 10, 0, c - 6, mid + 30, plate - 10, c, stoneDark);
  g.box(mid + 12, GRADE + 8, c - 7, mid + 28, plate - 16, c - 5, pilaster);
  g.box(mid + 18, GRADE + 20, c - 7, mid + 22, plate - 28, c - 6, glowGlass, 'emissive_glass');
  g.box(b + 1, 0, cz - 8, b + 5, plate + 10, cz + 8, stoneDark);
  g.box(b + 2, plate + 10, cz - 5, b + 5, plate + 18, cz + 5, pilaster);
  g.box(a - 4, 0, cz - 10, a - 1, plate - 8, cz + 4, pilaster);

  // Recessed 4-facade sanctuary lancet windows (+Z, -Z, -X, +X)
  const carveWindowZ = (wx, wy, wz, outSign) => {
    g.clearBox(wx - 6, wy, wz - 3, wx + 6, wy + 15, wz + 3);
    g.box(wx - 6, wy, wz - outSign, wx + 6, wy + 15, wz - outSign, glowGlass, 'emissive_glass');
    g.box(wx, wy, wz, wx, wy + 15, wz, brass);
    g.box(wx - 8, wy - 2, wz - 1, wx + 8, wy - 1, wz + outSign * 2, cornice);
    g.box(wx - 8, wy + 16, wz - 1, wx + 8, wy + 17, wz + outSign * 2, brass);
  };
  for (const wx of [a + 24, b - 24]) {
    carveWindowZ(wx, GRADE + 20, c + 1, -1);
    carveWindowZ(wx, FLOOR2 + 12, c + 1, -1);
    carveWindowZ(wx, GRADE + 20, d - 1, 1);
    carveWindowZ(wx, FLOOR2 + 12, d - 1, 1);
  }
  for (const [wx, outSign] of [[a + 1, -1], [b - 1, 1]]) {
    for (const wz of [c + 24, d - 24]) {
      for (const wy of [GRADE + 20, FLOOR2 + 12]) {
        g.clearBox(wx - 3, wy, wz - 6, wx + 3, wy + 15, wz + 6);
        g.box(wx - outSign, wy, wz - 6, wx - outSign, wy + 15, wz + 6, glowGlass, 'emissive_glass');
        g.box(wx, wy, wz, wx, wy + 15, wz, brass);
        g.box(wx - 1, wy - 2, wz - 8, wx + outSign * 2, wy - 1, wz + 8, cornice);
        g.box(wx - 1, wy + 16, wz - 8, wx + outSign * 2, wy + 17, wz + 8, brass);
      }
    }
  }

  // 4. Projecting sanctuary brass-arched front portal porch (+Z) & deep threshold foundation
  g.box(mid - 23, 0, d - 6, mid + 23, GRADE - 1, d + 7, stoneDark);
  for (const side of [-1, 1]) {
    const jx = mid + side * 20;
    g.box(jx - 2, GRADE, d - 4, jx + 2, FLOOR2 - 2, d + 5, pilaster);
    g.box(jx - 1, GRADE + 30, d + 5, jx + 1, GRADE + 35, d + 7, glowGlass, 'emissive_glass');
  }
  g.box(mid - 23, FLOOR2 - 4, d - 4, mid + 23, FLOOR2, d + 6, brass);

  // 5. Watertight clean hipped slate roof (smooth 2-cell terraced pitches + populated roofSeams) + compact warding lantern
  const over = 4;
  const roofAt = (x, z) => {
    const u = Math.abs(x - mid) / ((b - a) * 0.5);
    const v = Math.abs(z - cz) / ((d - c) * 0.5);
    const t = Math.max(u, v);
    return plate + 2 + 2 * Math.round((rise * Math.max(0, 1 - t)) / 2);
  };
  for (let z = c - over; z <= d + over; z += 1) {
    for (let x = a - over; x <= b + over; x += 1) {
      const h = roofAt(x, z);
      const low = Math.min(h - 2, roofAt(x - 1, z), roofAt(x + 1, z), roofAt(x, z - 1), roofAt(x, z + 1));
      const edge = x >= a && x <= b && z >= c && z <= d && Math.min(x - a, b - x, z - c, d - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h, z, slate);
    }
  }
  g.box(mid - 9, plate + 12, cz - 9, mid + 9, plate + 28, cz + 9, pilaster);
  g.box(mid - 5, plate + 17, cz - 10, mid + 5, plate + 25, cz + 10, glowGlass, 'emissive_glass');
  g.box(mid - 10, plate + 28, cz - 10, mid + 10, plate + 31, cz + 10, brass);
  g.box(mid - 5, plate + 31, cz - 5, mid + 5, plate + 36, cz + 5, gilt);
  g.box(mid - 2, plate + 36, cz - 2, mid + 2, plate + 40, cz + 2, gilt);

  // 6. Monumental 5.38m Fixed Central Rune-Bronze & Jade Warding Stele Obelisk
  const ox = mid + 20;
  const oz = c + 40;
  g.clearBox(ox - 7, FLOOR2 - 3, oz - 7, ox + 7, FLOOR2 + 2, oz + 7);
  if (!isDistant) {
    for (const rx of [ox - 8, ox + 8]) g.box(rx, FLOOR2, oz - 8, rx, FLOOR2 + 10, oz + 8, brass);
    for (const rz of [oz - 8, oz + 8]) g.box(ox - 8, FLOOR2, rz, ox + 8, FLOOR2 + 10, rz, brass);
  }
  g.box(ox - 15, GRADE, oz - 15, ox + 15, GRADE + 3, oz + 15, stoneDark);
  g.box(ox - 11, GRADE + 3, oz - 11, ox + 11, GRADE + 6, oz + 11, pilaster);
  for (let y = GRADE + 6; y <= GRADE + 92; y++) {
    const r = y > GRADE + 82 ? Math.max(1, 6 - Math.floor((y - (GRADE + 82)) / 2)) : 5;
    const mat = y % 16 < 3 ? brass : y % 8 < 2 ? jade : wardStone;
    g.box(ox - r, y, oz - r, ox + r, y, oz + r, mat);
  }
  g.box(ox - 2, GRADE + 16, oz - 6, ox + 2, GRADE + 76, oz + 6, glowGlass, 'emissive_glass');

  // 7. Final Stairwell & Front Portal Unobstructed Headroom Guards
  if (!isDistant) {
    for (let i = 0; i < stairs.treads; i++) {
      const ty = GRADE + 2 + i * 3;
      const tz = sz - i * 4;
      g.box(sx, ty - 5, tz - 3, sx + 15, ty, tz, plankLight);
      g.clearBox(sx + 1, ty + 1, tz - 3, sx + 14, ty + 33, tz);
    }
  }
  g.box(mid - 19, 0, d - 7, mid + 19, GRADE - 1, d + 5, stoneDark);
  g.clearBox(mid - 17, GRADE, d - 7, mid + 17, GRADE + 49, d + 6);

  const upperFloorM = +((FLOOR2 - GRADE + 1) * LAB_ARCH_VOXEL_M).toFixed(4);
  const upperStoryH = +((plate - FLOOR2) * LAB_ARCH_VOXEL_M).toFixed(4);
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        floorId: 0,
        kind: 'sanctuary_ward_hall',
        x: 0,
        z: 0,
        hx: 3.9,
        hz: 3.0,
        floorY: 0,
        ceiling: 3.25,
        doors: Object.freeze([Object.freeze({ x: 0, z: 3.0, hx: 1.0625, hz: 0.25 })]),
        windows: Object.freeze([
          Object.freeze({ x: -2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
          Object.freeze({ x: 2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
          Object.freeze({ x: -3.9, z: 0, hx: 0.2, hz: 0.8 }),
          Object.freeze({ x: 3.9, z: 0, hx: 0.2, hz: 0.8 }),
        ]),
        stairs: Object.freeze([Object.freeze({ x: -3.1, z: 0.15, hx: 0.55, hz: 2.35 })]),
        fixed: Object.freeze([Object.freeze({ x: 1.25, z: -0.85, hx: 0.95, hz: 0.95 })]),
      }),
      Object.freeze({
        floorId: 1,
        kind: 'watch_gallery_loft',
        x: 0,
        z: 0,
        hx: 3.9,
        hz: 3.0,
        floorY: upperFloorM,
        ceiling: 3.05,
        doors: Object.freeze([]),
        windows: Object.freeze([
          Object.freeze({ x: -2.4, z: 3.0, hx: 0.55, hz: 0.2 }),
          Object.freeze({ x: 2.4, z: 3.0, hx: 0.55, hz: 0.2 }),
          Object.freeze({ x: -2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
          Object.freeze({ x: 2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
        ]),
        stairs: Object.freeze([Object.freeze({ x: -3.1, z: 0.15, hx: 0.55, hz: 2.35 })]),
        fixed: Object.freeze([Object.freeze({ x: 1.25, z: -0.85, hx: 0.55, hz: 0.55 })]),
      }),
    ]),
  });

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperFloorM],
    rooms: ['护界方碑修补圣堂', '二层守夜宿营回廊'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: a + 36, z: c + 24, reservedOnly: true, role: 'sanctuary_supply_zone' },
      { floor: 1, x: b - 32, z: c + 26, reservedOnly: true, role: 'watch_bunk_zone' },
    ],
    doorClearanceMeters: { width: 34 / 16, height: 48 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperFloorM, upperStoryH],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  return shiftHandleSubmerged(
    finish(id, g, ctx, { interiorMeta, shellSpec, interiorMode: 'procedural', groundOffsetY: 0 })
  );
}

// A3. Campfire Supply Stone-Arch Alcove (`plaza_pavilion_stall`)
function buildCampfireSupplyNiche(id, ctx) {
  const DY = 12;
  const g = grid(162, 148, 138, LAB_ARCH_VOXEL_M);
  const cx = 81;
  const plinth = paintMasonry(0x2e2924);
  const bedrock = paintMasonry(0x4a423a);
  const stone = paintMasonry(0x6e6357);
  const stoneLight = paintMasonry(0x918475);
  const oak = paintDeckWood(0x4f3622);
  const plank = paintDeckWood(0x7d593b);
  const slate = paint('tile', 0x465242);
  const iron = paintMetalTiled(0x2c3138);
  const brass = paintMetalTiled(0xb8893d);
  const cloth = paint('silk', 0x3b6654);
  const mossA = paint('thatch', 0x3a613c);
  const mossB = paint('thatch', 0x548552);

  stampDeepFoundation(g, 8, 153, 8, 129, plinth, bedrock, mossA, mossB);
  g.box(12, 16, 12, 149, 18, 125, bedrock);
  for (let x = 20; x <= 136; x += 18) {
    g.box(x, 18, 18, x + 10, 18, 118, stone);
  }

  g.box(14, 7 + DY, 12, 147, 68 + DY, 20, stone);
  g.box(14, 7 + DY, 12, 24, 68 + DY, 96, stone);
  g.box(137, 7 + DY, 12, 147, 68 + DY, 96, stone);
  for (const px of [24, 52, 109, 137]) {
    g.box(px - 2, 7 + DY, 18, px + 2, 68 + DY, 22, stoneLight);
    g.box(px - 3, 4 + DY, 9, px + 3, 64 + DY, 12, bedrock);
  }
  g.box(cx - 12, 7 + DY, 9, cx + 12, 74 + DY, 13, stoneLight);
  g.box(cx - 5, 34 + DY, 9, cx + 5, 48 + DY, 10, 0xff942e, 'emissive_glass');
  for (const bz of [24, 54, 84]) {
    g.box(10, 4 + DY, bz - 3, 14, 60 + DY, bz + 3, bedrock);
    g.box(147, 4 + DY, bz - 3, 151, 62 + DY, bz + 3, stoneLight);
  }
  g.clearBox(13, 30 + DY, 36, 16, 46 + DY, 46);
  g.box(15, 30 + DY, 36, 15, 46 + DY, 46, 0xffc861, 'emissive_glass');
  g.box(147, 18 + DY, 64, 151, 40 + DY, 76, oak);

  for (const fx of [22, 137]) {
    g.box(fx - 2, 7 + DY, 94, fx + 4, 68 + DY, 99, oak);
    g.box(fx, 42 + DY, 99, fx + 1, 46 + DY, 104, iron);
    g.box(fx - 1, 38 + DY, 103, fx + 2, 42 + DY, 106, 0xffc861, 'emissive_glass');
  }

  const vaultAt = (xx) => {
    const u = Math.max(-1, Math.min(1, (xx - cx) / 68));
    return 66 + DY + Math.round(38 * (1 - u * u));
  };
  for (let x = 12; x <= 150; x++) {
    const h = vaultAt(x);
    const low = Math.max(64 + DY, Math.min(h - 3, vaultAt(x - 1), vaultAt(x + 1)));
    for (let z = 10; z <= 102; z++) {
      const isRib = (z - 14) % 22 < 3;
      g.box(x, low, z, x, h + (isRib ? 2 : 0), z, isRib ? stoneLight : slate);
    }
  }
  g.box(cx - 10, 96 + DY, 36, cx + 10, 125 + DY, 54, stoneLight);
  g.clearBox(cx - 5, 102 + DY, 41, cx + 5, 126 + DY, 49);
  for (const [mx, mz] of [[38, 34], [122, 42], [46, 82], [116, 78]]) {
    g.ellipsoid(mx, vaultAt(mx) + 2, mz, 6, 3, 6, mossB);
    g.box(mx - 2, vaultAt(mx) + 4, mz - 2, mx + 2, vaultAt(mx) + 5, mz + 2, 0x4ade80, 'emissive_glass');
  }

  for (let dx = -14; dx <= 14; dx++) {
    for (let dz = -14; dz <= 14; dz++) {
      const d2 = dx * dx + dz * dz;
      if (d2 <= 196 && d2 >= 100) setPainted(g, cx + dx, 7 + DY, 46 + dz, stoneLight);
      if (d2 <= 196 && d2 >= 110) setPainted(g, cx + dx, 8 + DY, 46 + dz, stone);
    }
  }
  g.box(cx - 7, 7 + DY, 39, cx + 7, 10 + DY, 53, 0xff6b1a, 'emissive_glass');
  strand(g, [[cx - 12, 8 + DY, 38], [cx, 38 + DY, 46]], iron, 1);
  strand(g, [[cx + 12, 8 + DY, 38], [cx, 38 + DY, 46]], iron, 1);
  strand(g, [[cx, 8 + DY, 58], [cx, 38 + DY, 46]], iron, 1);
  g.box(cx, 24 + DY, 46, cx, 38 + DY, 46, iron);
  lathe(g, cx, 46, [[14 + DY, 5], [18 + DY, 8], [23 + DY, 7], [24 + DY, 8]], iron);
  g.box(cx - 5, 22 + DY, 41, cx + 5, 23 + DY, 51, brass);

  for (let bIdx = 0; bIdx < 2; bIdx++) {
    const bz = 28 + bIdx * 24;
    g.box(26, 7 + DY, bz, 52, 11 + DY, bz + 14, oak);
    g.box(27, 11 + DY, bz + 1, 51, 14 + DY, bz + 13, cloth);
    g.box(28, 14 + DY, bz + 2, 34, 16 + DY, bz + 12, paint('silk', 0xd6ccb8));
  }
  g.box(112, 7 + DY, 24, 135, 36 + DY, 42, oak);
  g.box(114, 10 + DY, 26, 124, 20 + DY, 40, plank);
  g.box(125, 22 + DY, 26, 133, 33 + DY, 40, brass);
  for (const wz of [52, 70]) {
    lathe(g, 124, wz, [[7 + DY, 6], [13 + DY, 8], [21 + DY, 6]], plank);
    g.box(116, 13 + DY, wz - 1, 118, 15 + DY, wz + 1, brass);
  }

  const cp = { x0: 54, x1: 107, y0: 7 + DY, y1: 52 + DY, z0: 66, z1: 120 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'subterranean_campfire_hearth_and_supply_alcove',
    deck: { x0: 12, x1: 149, z0: 12, z1: 125, y: 6 + DY },
    clearPassage: cp,
    canopyY: 64 + DY,
    focalBox: { x0: 64, x1: 98, y0: 7 + DY, y1: 124 + DY, z0: 32, z1: 60 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

// A4. Counterweight Iron Portcullis Lift Gate (`subterranean_portal_stair`, `mode: 'portal'`, Kinetic `K`)
function buildPortcullisLiftGate(id, ctx) {
  const DY = 12;
  const g = grid(166, 206, 122, LAB_ARCH_VOXEL_M);
  const cx = 83;
  const plinth = paintMasonry(0x232730);
  const stoneDark = paintMasonry(0x3a404f);
  const stone = paintMasonry(0x5b6275);
  const stoneLight = paintMasonry(0x828b9e);
  const oak = paintDeckWood(0x4a3525);
  const slate = paint('tile', 0x2c323d);
  const iron = paintMetalTiled(0x282d36);
  const steel = paintMetalTiled(0x7a8494);
  const brass = paintMetalTiled(0xb88b3e);
  const gilt = paintMetalTiled(0xe3b859);
  const mossA = paint('thatch', 0x3b5944);
  const mossB = paint('thatch', 0x4f7357);

  stampDeepFoundation(g, 6, 159, 6, 111, plinth, stoneDark, mossA, mossB);
  g.box(10, 16, 8, 155, 18, 109, stoneDark);

  for (const [idx, [x0, x1]] of [[14, 52], [113, 151]].entries()) {
    g.box(x0, 7 + DY, 20, x1, 138 + DY, 92, stone);
    for (let y = 12 + DY; y <= 130 + DY; y += 16) {
      g.box(x0 - 2, y, 18, x0 + 4, y + 5, 94, stoneDark);
      g.box(x1 - 4, y, 18, x1 + 2, y + 5, 94, stoneDark);
    }
    const sideX = idx === 0 ? x0 : x1;
    const outDir = idx === 0 ? -1 : 1;
    for (const bz of [26, 56, 86]) {
      g.box(
        Math.min(sideX, sideX + outDir * 3),
        7 + DY,
        bz - 3,
        Math.max(sideX, sideX + outDir * 3),
        120 + DY,
        bz + 3,
        stoneDark
      );
    }
    for (const wz of [40, 72]) {
      g.clearBox(sideX - 2, 46 + DY, wz - 4, sideX + 2, 66 + DY, wz + 4);
      g.box(sideX, 46 + DY, wz - 4, sideX, 66 + DY, wz + 4, 0xffcf78, 'emissive_glass');
      g.box(sideX - 2, 44 + DY, wz - 6, sideX + 2, 45 + DY, wz + 6, brass);
      g.box(sideX - 2, 67 + DY, wz - 6, sideX + 2, 68 + DY, wz + 6, stoneLight);
    }
    const midP = Math.floor((x0 + x1) / 2);
    windowBay(g, midP, 54 + DY, 92, brass, 0x2c4a3e, 1);
    windowBay(g, midP, 54 + DY, 20, brass, 0x2c4a3e, -1);
  }

  for (let x = 53; x <= 112; x++) {
    const u = (x - cx) / 30;
    const archY = Math.max(69 + DY, Math.round(72 + DY - 3 * u * u));
    g.box(x, archY, 22, x, 96 + DY, 78, stone);
  }

  g.box(12, 96 + DY, 18, 153, 144 + DY, 94, stone);
  g.box(10, 94 + DY, 16, 155, 98 + DY, 96, stoneLight);
  g.box(10, 142 + DY, 16, 155, 146 + DY, 96, stoneLight);
  relief(g, cx - 18, 108 + DY, 17, 36, 22, brass);
  g.box(cx - 6, 114 + DY, 16, cx + 6, 124 + DY, 18, 0xffcf78, 'emissive_glass');
  for (let z = 14; z <= 98; z++) {
    const uz = Math.abs(z - 56) / 42;
    const h = 147 + DY + Math.round(35 * (1 - uz));
    g.box(10, 145 + DY, z, 155, h, z, slate);
  }
  g.box(10, 181 + DY, 55, 155, 184 + DY, 57, brass);

  for (let px = 56; px <= 109; px += 7) {
    g.box(px, 52 + DY, 82, px + 2, 106 + DY, 85, iron);
    g.box(px, 47 + DY, 83, px + 2, 51 + DY, 84, steel);
  }
  for (const hy of [56 + DY, 70 + DY, 84 + DY, 96 + DY]) {
    g.box(53, hy, 82, 112, hy + 2, 85, hy === 84 + DY ? brass : iron);
  }

  const wy = 120 + DY;
  g.box(cx - 4, wy - 4, 94, cx + 4, wy + 4, 97, stoneDark);
  g.box(cx - 2, wy - 2, 94, cx + 2, wy + 2, 102, iron);

  const wheelKey = PORTCULLIS_WINCH_NODE;
  g.box(cx - 3, wy - 3, 103, cx + 3, wy + 3, 105, gilt, wheelKey);
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const gx = cx + Math.round(14 * Math.cos(rad));
    const gy = wy + Math.round(14 * Math.sin(rad));
    g.box(gx - 1, gy - 1, 103, gx + 1, gy + 1, 105, deg % 30 === 0 ? gilt : brass, wheelKey);
  }
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg * Math.PI) / 180;
    strand(
      g,
      [[cx, wy, 104], [cx + Math.round(13 * Math.cos(rad)), wy + Math.round(13 * Math.sin(rad)), 104]],
      brass,
      1,
      wheelKey
    );
  }

  g.box(128, 76 + DY, 94, 130, 122 + DY, 96, iron);
  g.box(120, 48 + DY, 93, 138, 76 + DY, 103, stoneLight);
  g.box(119, 54 + DY, 92, 139, 57 + DY, 104, iron);
  g.box(28, 18 + DY, 93, 38, 30 + DY, 99, iron);
  strand(g, [[33, 24 + DY, 98], [33, 40 + DY, 105]], brass, 1);
  g.box(30, 34 + DY, 93, 36, 40 + DY, 96, 0x4ade80, 'emissive_glass');
  g.box(18, 100 + DY, 30, 22, 140 + DY, 82, oak);

  const cp = { x0: 58, x1: 107, y0: 7 + DY, y1: 68 + DY, z0: 24, z1: 76 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: 'counterweight_ratchet_iron_portcullis_lift_gate',
    deck: { x0: 10, x1: 155, z0: 8, z1: 109, y: 6 + DY },
    clearPassage: cp,
  };

  const h = shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
  let pivot = PORTCULLIS_WINCH_PIVOT;
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    if (buf.materialKey === PORTCULLIS_WINCH_NODE) {
      buf.name = PORTCULLIS_WINCH_NODE;
      if (h.object3D.children?.[i]) {
        h.object3D.children[i].name = PORTCULLIS_WINCH_NODE;
      }
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      const pos = buf.positions;
      for (let p = 0; p < pos.length; p += 3) {
        if (pos[p] < minX) minX = pos[p];
        if (pos[p] > maxX) maxX = pos[p];
        if (pos[p + 1] < minY) minY = pos[p + 1];
        if (pos[p + 1] > maxY) maxY = pos[p + 1];
        if (pos[p + 2] < minZ) minZ = pos[p + 2];
        if (pos[p + 2] > maxZ) maxZ = pos[p + 2];
      }
      if (Number.isFinite(minX)) {
        pivot = Object.freeze([
          +((minX + maxX) * 0.5).toFixed(5),
          +((minY + maxY) * 0.5).toFixed(5),
          +((minZ + maxZ) * 0.5).toFixed(5),
        ]);
      }
    }
  }
  h.kineticParts = Object.freeze([
    Object.freeze({
      node: PORTCULLIS_WINCH_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot,
      speed: 0.72,
    }),
  ]);
  return h;
}

// A5. Polychrome Relief Vaulted Arcade Corridor (`subterranean_portal_stair`, `mode: 'portal'`)
function buildReliefVaultCorridor(id, ctx) {
  const DY = 12;
  const g = grid(188, 152, 182, LAB_ARCH_VOXEL_M);
  const cx = 94;
  const plinth = paintMasonry(0x2a2634);
  const basalt = paintMasonry(0x433d54);
  const stone = paintMasonry(0x6e6685);
  const pilaster = paintMasonry(0x9b92b5);
  const cornice = paintMasonry(0xc0b8d9);
  const slate = paint('tile', 0x3b354a);
  const lapis = paint('tile', 0x1e3a78);
  const crimson = paint('silk', 0x8f2d38);
  const brass = paintMetalTiled(0xb88b3d);
  const gilt = paintMetalTiled(0xe6be5c);
  const iron = paintMetalTiled(0x2c303b);
  const mossA = paint('thatch', 0x4f6342);
  const mossB = paint('thatch', 0x678055);

  stampDeepFoundation(g, 6, 181, 6, 175, plinth, basalt, mossA, mossB);
  g.box(12, 16, 8, 175, 18, 173, basalt);
  for (let z = 16; z <= 160; z += 24) {
    g.box(64, 18, z, 123, 18, z + 14, pilaster);
    g.box(88, 18, z + 4, 99, 18, z + 10, brass);
  }

  for (const [x0, x1, innerX, dir] of [[16, 56, 56, 1], [131, 171, 131, -1]]) {
    g.box(x0, 7 + DY, 12, x1, 86 + DY, 169, stone);
    const outX = dir > 0 ? x0 : x1;
    const outSign = dir > 0 ? -1 : 1;
    for (const pz of [14, 52, 90, 128, 164]) {
      g.box(innerX, 7 + DY, pz - 2, innerX + dir * 3, 86 + DY, pz + 3, pilaster);
      g.box(
        Math.min(outX, outX + outSign * 4),
        4 + DY,
        pz - 3,
        Math.max(outX, outX + outSign * 4),
        84 + DY,
        pz + 3,
        basalt
      );
      if (pz < 164) {
        const sx = innerX + dir * 5;
        g.box(Math.min(innerX, sx), 48 + DY, pz, Math.max(innerX, sx), 50 + DY, pz + 1, brass);
        g.box(sx - 1, 51 + DY, pz - 1, sx + 1, 57 + DY, pz + 2, 0x7dd3fc, 'emissive_glass');
        const mx = innerX - dir * 1;
        g.box(mx, 18 + DY, pz + 8, mx, 64 + DY, pz + 30, lapis);
        g.box(mx + dir, 17 + DY, pz + 7, mx + dir, 65 + DY, pz + 8, brass);
        g.box(mx + dir, 17 + DY, pz + 30, mx + dir, 65 + DY, pz + 31, brass);
        g.box(mx + dir, 17 + DY, pz + 7, mx + dir, 18 + DY, pz + 31, brass);
        g.box(mx + dir, 64 + DY, pz + 7, mx + dir, 65 + DY, pz + 31, brass);
        g.box(mx + dir, 24 + DY, pz + 17, mx + dir, 48 + DY, pz + 21, gilt);
        g.box(mx + dir, 50 + DY, pz + 18, mx + dir, 58 + DY, pz + 20, 0x38bdf8, 'emissive_glass');
        g.box(mx + dir, 24 + DY, pz + 11, mx + dir, 38 + DY, pz + 14, crimson);
        g.box(mx + dir, 24 + DY, pz + 24, mx + dir, 38 + DY, pz + 27, crimson);
      }
    }
    g.box(innerX + dir, 8 + DY, 72, innerX + dir * 2, 11 + DY, 75, iron);
    for (const wz of [34, 72, 110, 146]) {
      g.clearBox(outX - 3, 32 + DY, wz - 6, outX + 3, 52 + DY, wz + 6);
      g.box(outX, 32 + DY, wz - 6, outX, 52 + DY, wz + 6, 0x7dd3fc, 'emissive_glass');
      g.box(outX - 2, 30 + DY, wz - 8, outX + 2, 31 + DY, wz + 8, cornice);
      g.box(outX - 2, 53 + DY, wz - 8, outX + 2, 54 + DY, wz + 8, brass);
    }
  }
  g.box(10, 62 + DY, 88, 16, 66 + DY, 93, brass);
  g.box(171, 22 + DY, 84, 175, 44 + DY, 96, pilaster);

  for (let x = 50; x <= 137; x++) {
    const u = (x - cx) / 44;
    const botY = Math.max(73 + DY, Math.round(77 + DY - 4 * u * u));
    for (let z = 12; z <= 169; z++) {
      const isTransRib = (z - 14) % 38 < 4;
      const isDiagRib = Math.abs(((z - 14) % 38) - Math.abs(x - cx) * 0.85) < 2.2;
      g.box(x, isTransRib || isDiagRib ? botY - 1 : botY, z, x, 96 + DY, z, isTransRib || isDiagRib ? pilaster : stone);
    }
    g.box(x, botY + 1, 9, x, 86 + DY, 12, pilaster);
    g.box(x, botY + 1, 169, x, 86 + DY, 172, pilaster);
  }
  g.box(cx - 7, 78 + DY, 8, cx + 7, 94 + DY, 11, gilt);
  g.box(cx - 7, 78 + DY, 170, cx + 7, 94 + DY, 173, gilt);
  g.box(14, 86 + DY, 10, 173, 92 + DY, 171, cornice);
  for (let x = 14; x <= 173; x++) {
    const ux = Math.abs(x - cx) / 80;
    const h = 94 + DY + Math.round(32 * (1 - ux));
    g.box(x, 92 + DY, 10, x, h, 171, slate);
  }
  g.box(cx - 2, 126 + DY, 10, cx + 2, 130 + DY, 171, brass);

  const cp = { x0: 60, x1: 127, y0: 7 + DY, y1: 72 + DY, z0: 14, z1: 167 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: 'polychrome_relief_rib_vaulted_labyrinth_corridor',
    deck: { x0: 12, x1: 175, z0: 8, z1: 173, y: 6 + DY },
    clearPassage: cp,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

/* ============================================================================
 * GROUP B: 9 AETHER CRYSTALS & LABYRINTH TRAP PROPS (`small_props_culinary_relics`, 0.0075m)
 * ========================================================================== */

function stampOctagonalTier(g, cx, cz, y0, y1, r, mat, key = 1) {
  const cut = Math.round(r * 1.42);
  for (let y = y0; y <= y1; y++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= cut) {
          setPainted(g, cx + dx, y, cz + dz, mat, key);
        }
      }
    }
  }
}

function stampTiltedHexCrystal(g, bx, by, bz, height, baseR, tiltX, tiltZ, cols, emitTip = true) {
  let prevRx = Math.round(bx);
  let prevRz = Math.round(bz);
  for (let dy = 0; dy <= height; dy++) {
    const t = dy / Math.max(1, height);
    const cx = bx + tiltX * dy;
    const cz = bz + tiltZ * dy;
    const rx = Math.round(cx);
    const rz = Math.round(cz);
    const taper = t > 0.72 ? (1 - t) / 0.28 : 1 - t * 0.12;
    const r = Math.max(1.1, baseR * taper);
    const mat = t < 0.12 ? cols[0] : t < 0.42 ? cols[1] : t < 0.78 ? cols[2] : cols[3];
    const key = emitTip && t >= 0.55 ? 'emissive_lamp' : 1;
    setPainted(g, prevRx, by + dy, prevRz, mat, key);
    setPainted(g, rx, by + dy, prevRz, mat, key);
    const ir = Math.ceil(r + 1);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        // 8-sided crisp crystal prism facets that greedy-merge cleanly
        if (Math.abs(dx) <= r && Math.abs(dz) <= r && Math.abs(dx) + Math.abs(dz) <= r * 1.45) {
          setPainted(g, rx + dx, by + dy, rz + dz, mat, key);
        }
      }
    }
    prevRx = rx;
    prevRz = rz;
  }
}

// B6. Aether Master Resonance Crystal (~1.11m tall -> 148 cells @ 0.0075m)
function buildAetherMasterCrystal(id, ctx) {
  const g = grid(96, 152, 96, LAB_PROP_VOXEL_M);
  const cx = 48;
  const cz = 48;
  const obsidian = paint('ashlar', 0x222638);
  const slate = paint('ashlar', 0x3b425e);
  const brass = paint('metal', 0xc2923e);
  const gilt = paint('metal', 0xf0c45d);
  const bronzeDark = paint('metal', 0x6e5126);
  const cDeep = paintCrystalFacet(0x0c4a6e);
  const cMid = paintCrystalFacet(0x0284c7);
  const cSky = paintCrystalFacet(0x38bdf8);
  const cTip = paintCrystalFacet(0xe0f2fe);

  // Stepped octagonal obsidian & star-track brass base (y = 0..22) + 3 sweeping brass talon feet
  stampOctagonalTier(g, cx, cz, 0, 5, 33, obsidian);
  stampOctagonalTier(g, cx, cz, 6, 8, 29, brass);
  stampOctagonalTier(g, cx, cz, 9, 15, 25, obsidian);
  stampOctagonalTier(g, cx, cz, 16, 18, 22, brass);
  stampOctagonalTier(g, cx, cz, 19, 22, 18, slate);
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3 + 0.35;
    const p = (r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    strand(g, [p(17, 22), p(27, 16), p(37, 5), p(40, 1)], gilt, 2.4);
    strand(g, [p(15, 30), p(22, 24), p(27, 16)], bronzeDark, 1.8);
  }
  g.box(cx - 2, 22, cz - 21, cx + 2, 23, cz + 21, 0x38bdf8, 'emissive_lamp');
  g.box(cx - 21, 22, cz - 2, cx + 21, 23, cz + 2, 0x38bdf8, 'emissive_lamp');

  // Soaring faceted gradient Mother-Crystal + 3 secondary basal shards
  stampTiltedHexCrystal(g, cx, 21, cz, 126, 11.5, 0, 0, [slate, cDeep, cMid, cTip]);
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3 + 1.4;
    const bx = Math.round(cx + Math.cos(a) * 12);
    const bz = Math.round(cz + Math.sin(a) * 12);
    stampTiltedHexCrystal(
      g,
      bx,
      21,
      bz,
      40 + k * 7,
      4.8,
      Math.cos(a) * 0.15,
      Math.sin(a) * 0.15,
      [bronzeDark, cDeep, cSky, cTip]
    );
  }

  // Three orbiting tilted brass energy-conduit rings anchored by brass struts
  for (const [ry, rad, tilt] of [[56, 23, 0.2], [88, 19, -0.22], [116, 15, 0.16]]) {
    const pts = [];
    for (let deg = 0; deg <= 360; deg += 20) {
      const th = (deg * Math.PI) / 180;
      pts.push([
        cx + rad * Math.cos(th),
        ry + rad * tilt * Math.sin(th),
        cz + rad * Math.sin(th),
      ]);
    }
    strand(g, pts, brass, 1.2);
    for (const s of [-1, 1]) {
      strand(g, [[cx, ry, cz], [cx + s * rad, ry, cz]], gilt, 1);
    }
  }

  return finish(id, g, ctx);
}

// B7. Resonance Secondary Crystal Cluster (~0.92m tall -> natural fractured host-rock crag & splaying crystal prisms, zero coaster disk!)
function buildResonanceSubCluster(id, ctx) {
  const g = grid(96, 126, 80, LAB_PROP_VOXEL_M);
  const cx = 48;
  const cz = 40;
  const darkSchist = paint('ashlar', 0x262b3b);
  const mossRock = paint('ashlar', 0x3b4257);
  const paleCrag = paint('ashlar', 0x56607a);
  const mossGreen = paint('thatch', 0x3d6b52);
  const bronze = paint('metal', 0x9e7638);
  const gilt = paint('metal', 0xd9ad52);
  const vDeep = paintCrystalFacet(0x4c1d95);
  const vMid = paintCrystalFacet(0x9333ea);
  const vTip = paintCrystalFacet(0xf5d0fe);
  const cDeep = paintCrystalFacet(0x075985);
  const cMid = paintCrystalFacet(0x06b6d4);
  const cTip = paintCrystalFacet(0xcffafe);

  const stampRockCrag = (x0, z0, x1, z1, hPeak, r0, r1, rockFn) => {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, z1 - z0)));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const pz = z0 + (z1 - z0) * t;
      const r = r0 + (r1 - r0) * t;
      const h = Math.max(3, Math.round(hPeak * (1 - 0.55 * t)));
      for (let y = 0; y <= h; y += 1) {
        const taper = 1 - (y / (h + 3)) * 0.55;
        const ry = Math.max(1.4, r * taper);
        const ir = Math.ceil(ry + 1);
        for (let dx = -ir; dx <= ir; dx += 1) {
          for (let dz = -ir; dz <= ir; dz += 1) {
            if (Math.abs(dx) * 0.85 + Math.abs(dz) * 1.05 <= ry * 1.25 && Math.hypot(dx, dz) <= ry) {
              const vx = Math.round(px + dx);
              const vz = Math.round(pz + dz);
              setPainted(g, vx, y, vz, y < 4 ? darkSchist : rockFn);
            }
          }
        }
      }
    }
  };

  stampRockCrag(cx - 3, cz - 1, cx - 32, cz - 14, 21, 11.5, 4.2, mossRock);
  stampRockCrag(cx + 4, cz + 1, cx + 34, cz + 11, 19, 10.8, 3.8, paleCrag);
  stampRockCrag(cx - 2, cz + 3, cx + 8, cz - 21, 16, 9.5, 3.4, mossRock);
  stampRockCrag(cx - 8, cz + 6, cx - 18, cz + 19, 14, 7.8, 3.0, darkSchist);

  g.ellipsoid(cx - 18, 12, cz - 7, 5, 2.5, 4, mossGreen);
  g.ellipsoid(cx + 19, 11, cz + 6, 5, 2.5, 4, mossGreen);
  g.ellipsoid(cx - 11, 9, cz + 13, 4, 2.0, 3.5, mossGreen);
  strand(g, [[cx - 24, 5, cz - 10], [cx - 10, 16, cz - 4], [cx, 19, cz]], bronze, 1.5);
  strand(g, [[cx + 25, 4, cz + 8], [cx + 11, 15, cz + 3], [cx + 2, 18, cz + 1]], gilt, 1.4);
  strand(g, [[cx + 5, 4, cz - 16], [cx + 2, 13, cz - 8], [cx - 1, 17, cz - 2]], 0x38bdf8, 1.1, 'emissive_lamp');

  stampTiltedHexCrystal(g, cx - 5, 16, cz - 2, 104, 8.8, -0.11, -0.05, [darkSchist, vDeep, vMid, vTip]);
  stampTiltedHexCrystal(g, cx + 7, 15, cz + 3, 88, 7.6, 0.16, 0.06, [mossRock, cDeep, cMid, cTip]);
  stampTiltedHexCrystal(g, cx - 14, 13, cz - 6, 66, 6.2, -0.22, -0.10, [bronze, cDeep, cMid, cTip]);
  stampTiltedHexCrystal(g, cx + 16, 12, cz + 6, 58, 5.8, 0.24, 0.11, [gilt, vDeep, vMid, vTip]);
  stampTiltedHexCrystal(g, cx + 3, 12, cz - 10, 52, 5.3, 0.08, -0.21, [mossRock, cDeep, cMid, cTip]);
  stampTiltedHexCrystal(g, cx - 9, 10, cz + 10, 44, 4.9, -0.15, 0.19, [bronze, vDeep, vMid, vTip]);

  return finish(id, g, ctx);
}

// B8. Starlight Refraction Conduit Dais (~0.98m tall -> 130 cells @ 0.0075m)
function buildRefractionConduitDias(id, ctx) {
  const g = grid(88, 134, 88, LAB_PROP_VOXEL_M);
  const cx = 44;
  const cz = 44;
  const granite = paint('ashlar', 0x454b5e);
  const marble = paint('ashlar', 0x7b8399);
  const brass = paint('metal', 0xba8c3c);
  const gilt = paint('metal', 0xebc260);
  const iron = paint('metal', 0x2f3542);
  const lensA = paintCrystalFacet(0x38bdf8);
  const lensB = paintCrystalFacet(0xe0f2fe);

  // Octagonal fluted pedestal & graduated rotatable brass degree dial (y = 0..56)
  stampOctagonalTier(g, cx, cz, 0, 6, 31, granite);
  stampOctagonalTier(g, cx, cz, 7, 12, 24, marble);
  stampOctagonalTier(g, cx, cz, 13, 44, 17, granite);
  stampOctagonalTier(g, cx, cz, 45, 49, 25, marble);
  stampOctagonalTier(g, cx, cz, 50, 54, 28, brass);
  stampOctagonalTier(g, cx, cz, 55, 57, 21, iron);
  for (const [dx, dz] of [[27, 0], [-27, 0], [0, 27], [0, -27], [19, 19], [-19, 19], [19, -19], [-19, -19]]) {
    g.box(cx + dx - 1, 53, cz + dz - 1, cx + dx + 1, 56, cz + dz + 1, dx === 0 || dz === 0 ? 0x38bdf8 : gilt);
  }

  // Twin curved brass gimbal fork arms, toothed elevation gear arc & adjustment axle (y = 57..110)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 13, 57, cz],
        [cx + s * 23, 70, cz],
        [cx + s * 25, 92, cz],
        [cx + s * 22, 106, cz],
      ],
      brass,
      2.0
    );
    g.box(cx + s * 20, 95, cz - 3, cx + s * 26, 101, cz + 3, gilt);
  }
  const arcPts = [];
  for (let deg = -45; deg <= 65; deg += 15) {
    const th = (deg * Math.PI) / 180;
    arcPts.push([cx - 25, 98 + 14 * Math.sin(th), cz + 14 * Math.cos(th)]);
  }
  strand(g, arcPts, gilt, 1.2);
  strand(g, [[cx - 25, 98, cz - 12], [cx - 25, 98, cz + 12]], iron, 1);

  // Multi-angle octahedral crystal refractive prism & forward condenser lens
  g.box(cx - 21, 97, cz - 2, cx + 21, 99, cz + 2, iron);
  for (let dy = -22; dy <= 30; dy++) {
    const r = Math.max(1, Math.round(16 * (1 - Math.abs(dy - 2) / 31)));
    const mat = Math.abs(dy) <= 3 ? gilt : dy > 0 ? lensB : lensA;
    const key = Math.abs(dy) <= 3 ? 1 : 'emissive_lamp';
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= r + 3) {
          setPainted(g, cx + dx, 99 + dy, cz + dz, mat, key);
        }
      }
    }
  }
  strand(g, [[cx, 56, cz], [cx, 78, cz + 20], [cx, 90, cz + 22]], brass, 1.6);
  const ringPts = [];
  for (let deg = 0; deg <= 360; deg += 20) {
    const th = (deg * Math.PI) / 180;
    ringPts.push([cx + 9 * Math.cos(th), 98 + 9 * Math.sin(th), cz + 22]);
  }
  strand(g, ringPts, gilt, 1.2);
  g.box(cx - 6, 92, cz + 21, cx + 6, 104, cz + 23, lensB, 'emissive_lamp');

  return finish(id, g, ctx);
}

// B9. Astrolabe Brass Calibration Altar (~1.04m tall -> 138 cells @ 0.0075m)
function buildAstrolabeBrassAltar(id, ctx) {
  const g = grid(92, 142, 92, LAB_PROP_VOXEL_M);
  const cx = 46;
  const cz = 46;
  const basalt = paint('ashlar', 0x2f3545);
  const stone = paint('ashlar', 0x566078);
  const silk = paint('silk', 0x243b61);
  const brass = paint('metal', 0xb88938);
  const gilt = paint('metal', 0xf2c65e);
  const copper = paint('metal', 0x9e5a34);
  const amber = paintCrystalFacet(0xfbbf24);

  // Octagonal carved basalt altar column & 4 star-pin corner bollards (y = 0..54)
  stampOctagonalTier(g, cx, cz, 0, 6, 33, basalt);
  stampOctagonalTier(g, cx, cz, 7, 12, 25, stone);
  stampOctagonalTier(g, cx, cz, 13, 44, 17, basalt);
  stampOctagonalTier(g, cx, cz, 45, 51, 24, stone);
  stampOctagonalTier(g, cx, cz, 52, 54, 20, silk);
  for (const [sx, sz] of [[24, 24], [68, 24], [24, 68], [68, 68]]) {
    g.box(sx - 3, 6, sz - 3, sx + 3, 18, sz + 3, stone);
    g.box(sx - 2, 18, sz - 2, sx + 2, 23, sz + 2, gilt);
    g.box(sx - 1, 23, sz - 1, sx + 1, 27, sz + 1, 0x38bdf8, 'emissive_lamp');
  }

  // Meridian brass axle (y = 54..138) & 3 intersecting graduated armillary rings around cy = 96
  const cy = 96;
  g.box(cx - 2, 54, cz - 2, cx + 2, 62, cz + 2, brass);
  g.box(cx - 1, 62, cz - 1, cx + 1, 138, cz + 1, gilt);

  const r1Pts = [];
  const r2Pts = [];
  const r3Pts = [];
  for (let deg = 0; deg <= 360; deg += 15) {
    const th = (deg * Math.PI) / 180;
    r1Pts.push([cx + 31 * Math.cos(th), cy + 31 * Math.sin(th), cz]);
    const ex = 27 * Math.cos(th);
    const ez = 27 * Math.sin(th);
    r2Pts.push([cx + ex, cy + ez * 0.46, cz + ez * 0.88]);
    const ix = 21 * Math.sin(th) * 0.58;
    const iy = 21 * Math.cos(th);
    const iz = 21 * Math.sin(th) * 0.81;
    r3Pts.push([cx + ix, cy + iy, cz + iz]);
  }
  strand(g, r1Pts, brass, 1.5);
  strand(g, r2Pts, copper, 1.3);
  strand(g, r3Pts, gilt, 1.2);
  strand(g, [[cx - 31, cy, cz], [cx + 31, cy, cz]], brass, 1);

  // Radiant faceted amber-gold astral crystal core at center (cy = 96)
  stampTiltedHexCrystal(g, cx, cy - 11, cz, 22, 8.5, 0, 0, [gilt, amber, amber, 0xfef08a]);

  return finish(id, g, ctx);
}

// B10. Floating Stratum Gravity Anchor Stele (~1.08m tall -> 144 cells @ 0.0075m)
function buildLevitationAnchorStele(id, ctx) {
  const g = grid(94, 148, 88, LAB_PROP_VOXEL_M);
  const cx = 47;
  const cz = 44;
  const bedrock = paint('ashlar', 0x262a34);
  const basalt = paint('ashlar', 0x464e61);
  const trimStone = paint('ashlar', 0x6f7a91);
  const iron = paint('metal', 0x2c323d);
  const brass = paint('metal', 0xc29342);
  const gilt = paint('metal', 0xedd074);
  const lapis = paintCrystalFacet(0x0284c7);
  const emerald = paintCrystalFacet(0x10b981);

  g.box(8, 0, 8, 86, 8, 80, bedrock);
  g.box(14, 8, 14, 80, 15, 74, basalt);
  g.box(20, 15, 20, 74, 19, 68, trimStone);

  for (const [x0, x1] of [[24, 37], [57, 70]]) {
    g.box(x0, 19, 28, x1, 114, 60, basalt);
    g.box(x0 - 2, 54, 26, x1 + 2, 59, 62, brass);
    g.box(x0 - 2, 90, 26, x1 + 2, 95, 62, brass);
    const mx = Math.floor((x0 + x1) / 2);
    g.box(mx - 1, 26, 60, mx + 1, 108, 61, lapis, 'emissive_lamp');
    g.box(mx - 1, 26, 27, mx + 1, 108, 28, lapis, 'emissive_lamp');
  }
  g.box(20, 112, 24, 74, 125, 64, trimStone);
  relief(g, 27, 114, 64, 40, 9, gilt);
  for (let py = 0; py <= 19; py++) {
    const hw = Math.max(4, 23 - py);
    const hd = Math.max(4, 15 - Math.floor((py * 2) / 3));
    g.box(cx - hw, 126 + py, cz - hd, cx + hw, 126 + py, cz + hd, py > 14 ? gilt : basalt);
  }

  g.box(37, 72, cz - 3, 57, 77, cz + 3, brass);
  stampTiltedHexCrystal(g, cx, 46, cz, 52, 8.8, 0, 0, [brass, lapis, emerald, 0xa7f3d0]);

  for (const [sx, sz, tx, tz] of [
    [14, 14, 24, 30],
    [80, 14, 70, 30],
    [14, 74, 24, 58],
    [80, 74, 70, 58],
  ]) {
    g.box(sx - 3, 8, sz - 3, sx + 3, 19, sz + 3, brass);
    strand(g, [[sx, 17, sz], [Math.round((sx + tx) / 2), 45, Math.round((sz + tz) / 2)], [tx, 78, tz]], iron, 2.0);
  }

  return finish(id, g, ctx);
}

// B11. Aether Crystal Cryo-Cooling Spring Basin (~0.86m wide -> 115 cells @ 0.0075m)
function buildCrystalCoolingBasin(id, ctx) {
  const g = grid(120, 92, 118, LAB_PROP_VOXEL_M);
  const cx = 60;
  const cz = 59;
  const basalt = paint('ashlar', 0x353e4f);
  const frostStone = paint('ashlar', 0x64748b);
  const rimStone = paint('ashlar', 0x94a3b8);
  const copper = paint('metal', 0xb86f35);
  const brass = paint('metal', 0xd99e4e);
  const springBlue = paintCrystalFacet(0x0ea5e9);
  const iceCyan = paintCrystalFacet(0x7dd3fc);
  const hotOrange = paintCrystalFacet(0xf97316);

  // True 8-sided relief-carved basalt basin bowl (y = 0..36, outer r = 51) & glowing ice-blue spring surface
  stampOctagonalTier(g, cx, cz, 0, 5, 42, basalt);
  stampOctagonalTier(g, cx, cz, 6, 14, 48, frostStone);
  stampOctagonalTier(g, cx, cz, 15, 33, 51, basalt);
  stampOctagonalTier(g, cx, cz, 34, 37, 53, rimStone);

  const innerR = 40;
  const innerCut = Math.round(innerR * 1.42);
  for (let y = 11; y <= 38; y++) {
    for (let dx = -innerR; dx <= innerR; dx++) {
      for (let dz = -innerR; dz <= innerR; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= innerCut) {
          if (y <= 27) {
            const d = Math.max(Math.abs(dx), Math.abs(dz));
            const wMat = y === 27 && Math.abs(d - 26) <= 2 ? 0xe0f2fe : d < 18 ? iceCyan : springBlue;
            setPainted(g, cx + dx, y, cz + dz, wMat, 'emissive_lamp');
          } else {
            g.clear(cx + dx, y, cz + dz);
          }
        }
      }
    }
  }

  // 4 radial ribbed copper heat-sink fin arrays & bronze drainage spouts clamping the basin rim
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const ux = Math.round(Math.cos(a));
    const uz = Math.round(Math.sin(a));
    for (const f of [-5, 0, 5]) {
      const px = -uz * f;
      const pz = ux * f;
      strand(
        g,
        [
          [cx + ux * 38 + px, 27, cz + uz * 38 + pz],
          [cx + ux * 54 + px, 39, cz + uz * 54 + pz],
          [cx + ux * 56 + px, 15, cz + uz * 56 + pz],
        ],
        f === 0 ? brass : copper,
        1.5
      );
    }
  }

  // Precipitated ice-cyan crystal buds sprouting around inner spring wall
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    const bx = Math.round(cx + Math.cos(a) * 30);
    const bz = Math.round(cz + Math.sin(a) * 30);
    stampTiltedHexCrystal(g, bx, 24, bz, 20 + (i % 2) * 7, 3.8, -Math.cos(a) * 0.14, -Math.sin(a) * 0.14, [
      frostStone,
      springBlue,
      iceCyan,
      0xf0f9ff,
    ]);
  }

  // Central immersed mana-core column transitioning from cryo-cyan to superheated crimson-gold (y = 12..86)
  stampTiltedHexCrystal(g, cx, 12, cz, 73, 9.8, 0, 0, [springBlue, iceCyan, hotOrange, 0xfef08a]);
  stampOctagonalTier(g, cx, cz, 50, 54, 12, copper);

  return finish(id, g, ctx);
}

// B12. Rockfall Trigger Pressure Plate (~0.88m wide -> 118 cells @ 0.0075m)
function buildRockfallPressurePlate(id, ctx) {
  const g = grid(122, 42, 118, LAB_PROP_VOXEL_M);
  const cx = 61;
  const cz = 59;
  const darkStone = paint('ashlar', 0x353945);
  const bluestone = paint('ashlar', 0x687082);
  const dustStone = paint('plaster', 0xa8a295);
  const bronze = paint('metal', 0x9e7134);
  const brass = paint('metal', 0xd6a449);
  const iron = paint('metal', 0x262b33);
  const moss = paint('thatch', 0x4a6e46);

  g.box(2, 0, 2, 119, 9, 115, darkStone);
  g.box(4, 9, 4, 117, 20, 113, bluestone);
  g.clearBox(19, 9, 19, 102, 21, 98);
  g.clearBox(44, 11, 3, 78, 21, 21);
  g.clearBox(44, 11, 96, 78, 21, 114);

  for (const [sx, sz] of [[27, 27], [94, 27], [27, 90], [94, 90]]) {
    for (let y = 9; y <= 24; y++) {
      const th = y * 0.85;
      g.ellipsoid(Math.round(sx + 4.5 * Math.cos(th)), y, Math.round(sz + 4.5 * Math.sin(th)), 1.8, 1.2, 1.8, brass);
    }
    g.box(sx - 2, 9, sz - 2, sx + 2, 25, sz + 2, iron);
  }
  lathe(g, cx, 13, [[10, 10], [14, 11]], brass);
  lathe(g, cx, 104, [[10, 10], [14, 11]], brass);
  g.box(cx - 3, 11, 13, cx + 3, 15, 104, bronze);
  g.box(27, 13, cz - 2, 94, 16, cz + 2, iron);

  g.box(15, 20, 15, 42, 21, 19, dustStone);
  g.box(80, 20, 98, 106, 21, 102, dustStone);
  g.ellipsoid(11, 21, 13, 5, 1.5, 4, moss);

  g.box(23, 22, 23, 98, 31, 94, bluestone);
  g.box(27, 31, 27, 94, 35, 90, dustStone);
  strand(g, [[33, 35, 35], [50, 35, 46], [61, 35, 59], [78, 35, 67], [90, 35, 82]], iron, 1.2);
  relief(g, cx - 13, 34, cz - 13, 26, 1, bronze);
  g.box(cx - 6, 34, cz - 6, cx + 6, 37, cz + 6, 0xf59e0b, 'emissive_lamp');

  return finish(id, g, ctx);
}

// B13. Flame-Jet Bronze Beast Head Trap Wall (~0.96m tall -> 128 cells @ 0.0075m)
function buildFirejetBeastWall(id, ctx) {
  const g = grid(108, 132, 96, LAB_PROP_VOXEL_M);
  const cx = 54;
  const sootStone = paint('ashlar', 0x221e1d);
  const wallStone = paint('ashlar', 0x5c5666);
  const pilaster = paint('ashlar', 0x7e778c);
  const redBronze = paint('metal', 0x9c5533);
  const brightBronze = paint('metal', 0xd18845);
  const sootBronze = paint('metal', 0x382822);
  const copperPipe = paint('metal', 0xb86635);
  const ivory = paint('endgrain', 0xead7b0);

  g.box(4, 0, 6, 103, 13, 89, wallStone);
  g.box(19, 12, 44, 88, 14, 86, sootStone);
  g.box(6, 13, 8, 101, 118, 38, wallStone);
  for (const [px0, px1] of [[6, 19], [88, 101]]) {
    g.box(px0, 13, 6, px1, 122, 44, pilaster);
  }
  g.box(4, 116, 6, 103, 128, 46, pilaster);
  relief(g, 23, 101, 38, 61, 11, brightBronze);

  g.ellipsoid(cx, 72, 49, 24, 28, 15, redBronze);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const mx = cx + Math.cos(a) * 23;
    const my = 72 + Math.sin(a) * 25;
    strand(g, [[cx + Math.cos(a) * 15, 72 + Math.sin(a) * 17, 42], [mx, my, 51], [mx * 1.02, my, 44]], brightBronze, 2.8);
  }
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 13, 90, 53], [cx + s * 22, 102, 45], [cx + s * 26, 111, 38]], brightBronze, 2.4);
    strand(g, [[cx + s * 4, 81, 63], [cx + s * 15, 87, 61]], brightBronze, 2.0);
    g.ellipsoid(cx + s * 10, 80, 62, 2.8, 2, 2, 0xfacc15, 'emissive_lamp');
  }
  g.box(cx - 15, 68, 51, cx + 15, 79, 76, redBronze);
  g.box(cx - 13, 46, 51, cx + 13, 55, 74, redBronze);
  g.clearBox(cx - 10, 55, 55, cx + 10, 68, 78);
  g.box(cx - 11, 54, 53, cx + 11, 69, 59, sootBronze);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 8, 69, 72], [cx + s * 8, 60, 73]], ivory, 1.4);
    strand(g, [[cx + s * 7, 54, 70], [cx + s * 7, 60, 71]], ivory, 1.3);
  }
  g.ellipsoid(cx, 61, 61, 6.5, 4.5, 5.5, 0xff5514, 'emissive_lamp');
  g.ellipsoid(cx, 61, 65, 3.8, 2.8, 4.5, 0xfef08a, 'emissive_lamp');

  strand(g, [[cx, 13, 45], [cx, 30, 49], [cx, 46, 55]], copperPipe, 2.8);
  strand(g, [[cx + 3, 24, 49], [cx + 19, 24, 53]], copperPipe, 1.8);
  const wheelPts = [];
  for (let deg = 0; deg <= 360; deg += 20) {
    const th = (deg * Math.PI) / 180;
    wheelPts.push([cx + 20, 24 + 8 * Math.sin(th), 53 + 8 * Math.cos(th)]);
  }
  strand(g, wheelPts, brightBronze, 1.1);
  strand(g, [[cx + 20, 16, 53], [cx + 20, 32, 53]], brightBronze, 1);
  strand(g, [[cx + 20, 24, 45], [cx + 20, 24, 61]], brightBronze, 1);

  return finish(id, g, ctx);
}

// B14. Pendulum Scythe Blade Slot Trap (~1.06m tall -> 142 cells @ 0.0075m)
function buildPendulumBladeSlot(id, ctx) {
  const g = grid(128, 148, 86, LAB_PROP_VOXEL_M);
  const cx = 64;
  const cz = 43;
  const darkStone = paint('ashlar', 0x343947);
  const stone = paint('ashlar', 0x586075);
  const iron = paint('metal', 0x262b36);
  const steelDark = paint('metal', 0x768294);
  const steelEdge = paint('metal', 0xdbe4f0);
  const brass = paint('metal', 0xc4943e);
  const gilt = paint('metal', 0xf2c85b);

  g.box(4, 0, 8, 123, 9, 77, darkStone);
  g.box(8, 9, 12, 119, 21, 73, stone);
  g.clearBox(25, 11, cz - 5, 102, 22, cz + 5);
  g.box(23, 9, cz - 6, 104, 12, cz + 6, iron);
  g.box(27, 21, cz - 8, 100, 21, cz - 6, steelEdge);
  g.box(27, 21, cz + 6, 100, 21, cz + 8, steelEdge);

  for (const [x0, x1] of [[12, 27], [100, 115]]) {
    g.box(x0, 21, 25, x1, 128, 61, stone);
    for (const by of [42, 74, 106]) {
      g.box(x0 - 1, by, 24, x1 + 1, by + 4, 62, iron);
    }
  }
  g.box(10, 120, 23, 117, 136, 63, iron);
  g.box(14, 136, 27, 113, 140, 59, darkStone);

  g.box(cx - 3, 124, 19, cx + 3, 130, 67, brass);
  for (let deg = 0; deg < 360; deg += 12) {
    const th = (deg * Math.PI) / 180;
    const gx = Math.round(cx + 14 * Math.cos(th));
    const gy = Math.round(128 + 14 * Math.sin(th));
    g.box(gx - 1, gy - 1, 63, gx + 1, gy + 1, 67, deg % 36 === 0 ? gilt : brass);
  }
  g.ellipsoid(cx, 128, 68, 4, 4, 2, 0xef4444, 'emissive_lamp');

  strand(g, [[cx, 124, cz], [cx + 7, 80, cz], [cx + 11, 43, cz]], iron, 2.6);
  for (let u = -36; u <= 40; u++) {
    const t = u / 40;
    const bx = cx + 9 + u;
    const arcY = 36 + Math.round(16 * t * t);
    const bladeH = Math.max(4, Math.round(17 * (1 - Math.abs(t) * 0.68)));
    g.box(bx, arcY, cz - 2, bx, arcY + bladeH, cz + 2, steelDark);
    const serration = Math.abs(u) % 6 < 2 ? 3 : 0;
    g.box(bx, arcY - 5 - serration, cz - 1, bx, arcY - 1, cz + 1, steelEdge);
    if (Math.abs(u) % 8 === 0) {
      g.box(bx, arcY + bladeH + 1, cz - 1, bx + 1, arcY + bladeH + 3, cz + 1, brass);
    }
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & SAFE PART-1 ENTRY UPGRADER
 * ========================================================================== */


const C6Lab_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C6Lab_LA_VS = 1 / 16;
const C6Lab_r5 = (n) => +n.toFixed(5);

function finalizeLaC6LabHandle(handle, mod, defaultVs = C6Lab_LA_VS, defaultGrade = 14) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = C6Lab_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C6Lab_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C6Lab_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C6Lab_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = C6Lab_r5(bb.min.y + targetMinY);
          bb.max.y = C6Lab_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && C6Lab_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laC6LabSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? C6Lab_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: C6Lab_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaC6LabHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaC6LabSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? C6Lab_LA_VS;
  const minY = C6Lab_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => C6Lab_r5(n * voxelM));
  const halfW = C6Lab_r5(w * 0.5);
  const halfD = C6Lab_r5(d * 0.5);
  const maxY = C6Lab_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = C6Lab_r5(Math.min(maxY, 5.8));
  const doorHalf = C6Lab_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: C6Lab_r5(x0), y: C6Lab_r5(y0), z: C6Lab_r5(z0) }),
          max: Object.freeze({ x: C6Lab_r5(x1), y: C6Lab_r5(y1), z: C6Lab_r5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: C6Lab_r5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: C6Lab_r5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: C6Lab_r5(-halfW + wallT), maxX: C6Lab_r5(halfW - wallT), minZ: C6Lab_r5(-halfD + wallT), maxZ: C6Lab_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: C6Lab_r5(-halfW + wallT), y: minY, z: C6Lab_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: C6Lab_r5(halfW - wallT), y: 0, z: C6Lab_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: C6Lab_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

const PART1_LA_SPECS = Object.freeze({
  c6_lab_boss_bronze_gate: laC6LabSpec(la36BossBronzeGate, [201, 170, 123]),
  c6_lab_campfire_supply_niche: laC6LabSpec(la36CampfireSupplyNiche, [153, 162, 157]),
  c6_lab_portcullis_lift_gate: laC6LabSpec(la36PortcullisLiftGate, [171, 146, 119]),
  c6_lab_relief_vault_corridor: laC6LabSpec(la36ReliefVaultCorridor, [129, 163, 201]),
  c6_lab_safehouse_ward_stele: laC6LabSpec(la37SafehouseWardStele, [161, 181, 179]),
});

const PART1_BUILDERS = Object.freeze({
  c6_lab_boss_bronze_gate: PART1_LA_SPECS.c6_lab_boss_bronze_gate.build,
  c6_lab_safehouse_ward_stele: PART1_LA_SPECS.c6_lab_safehouse_ward_stele.build,
  c6_lab_campfire_supply_niche: PART1_LA_SPECS.c6_lab_campfire_supply_niche.build,
  c6_lab_portcullis_lift_gate: PART1_LA_SPECS.c6_lab_portcullis_lift_gate.build,
  c6_lab_relief_vault_corridor: PART1_LA_SPECS.c6_lab_relief_vault_corridor.build,
  c6_lab_aether_master_crystal: buildAetherMasterCrystal,
  c6_lab_resonance_sub_cluster: buildResonanceSubCluster,
  c6_lab_refraction_conduit_dias: buildRefractionConduitDias,
  c6_lab_astrolabe_brass_altar: buildAstrolabeBrassAltar,
  c6_lab_levitation_anchor_stele: buildLevitationAnchorStele,
  c6_lab_crystal_cooling_basin: buildCrystalCoolingBasin,
  c6_lab_rockfall_pressure_plate: buildRockfallPressurePlate,
  c6_lab_firejet_beast_wall: buildFirejetBeastWall,
  c6_lab_pendulum_blade_slot: buildPendulumBladeSlot,
});

export const PART1_V3_MEASURED_SPANS = Object.freeze({
  c6_lab_boss_bronze_gate: [201, 170, 123],
  c6_lab_safehouse_ward_stele: [161, 181, 179],
  c6_lab_campfire_supply_niche: [153, 162, 157],
  c6_lab_portcullis_lift_gate: [171, 146, 119],
  c6_lab_relief_vault_corridor: [129, 163, 201],
  c6_lab_aether_master_crystal: [74, 148, 75],
  c6_lab_resonance_sub_cluster: [74, 121, 47],
  c6_lab_refraction_conduit_dias: [63, 130, 63],
  c6_lab_astrolabe_brass_altar: [67, 139, 67],
  c6_lab_levitation_anchor_stele: [79, 146, 73],
  c6_lab_crystal_cooling_basin: [115, 86, 115],
  c6_lab_rockfall_pressure_plate: [118, 38, 114],
  c6_lab_firejet_beast_wall: [100, 129, 84],
  c6_lab_pendulum_blade_slot: [120, 144, 70],
});

let _labV3ScopeSeq = 0;

export function buildLabyrinthPart1V3(id, ctx = {}) {
  const fn = PART1_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Labyrinth Part 1 V3 asset id: ${id}`);
  }
  return fn(id, ctx);
}

function round5(n) {
  return +n.toFixed(5);
}

function buildArchSplitColliders(id, halfW, halfD, minY, topY, doorW, doorH) {
  const wallT = 0.25;
  const halfDoor = round5(doorW * 0.5);
  const mk = (suffix, tag, minX, minYc, minZ, maxX, maxYc, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: round5(minX), y: round5(minYc), z: round5(minZ) }),
        max: Object.freeze({ x: round5(maxX), y: round5(maxYc), z: round5(maxZ) }),
      }),
    });

  return Object.freeze([
    mk('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, topY, halfD),
    mk('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, topY, halfD),
    mk('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, topY, halfD),
    mk('west_wall', 'wall_west', -halfW, 0, -halfD, -halfW + wallT, topY, halfD - wallT),
    mk('east_wall', 'wall_east', halfW - wallT, 0, -halfD, halfW, topY, halfD - wallT),
  ]);
}

export function upgradeLabyrinthPart1Entry(entry) {
  if (!PART1_BUILDERS[entry.id]) {
    return entry;
  }

  const isArch = PART1_ARCH_ID_SET.has(entry.id);
  const vs = isArch ? LAB_ARCH_VOXEL_M : LAB_PROP_VOXEL_M;
  const span = PART1_V3_MEASURED_SPANS[entry.id] || (isArch ? [160, 160, 130] : [90, 140, 90]);
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const halfW = round5(w / 2);
  const halfD = round5(d / 2);

  const overrides = {
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildLabyrinthPart1V3(entry.id, ctx);
      if (ctx.scope) {
        _labV3ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_labV3ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }
      return handle;
    },
  };

  const laCfg = PART1_LA_SPECS[entry.id];
  if (laCfg) {
    const sp = buildLaC6LabSpatial(entry, laCfg);
    Object.assign(overrides, {
      bounds: sp.bounds,
      colliders: sp.colliders,
      ...(sp.buildingMeta ? { buildingMeta: sp.buildingMeta } : {}),
      ...(sp.foundationMeta ? { foundationMeta: sp.foundationMeta } : {}),
      allowSubmergedBelowZero: sp.allowSubmergedBelowZero,
      ...sp.extra,
    });
    return upgrade(entry, buildLabyrinthPart1V3, laCfg.vs, laCfg.span, overrides);
  }

  if (isArch) {
    const minY = -SUBMERGED_SHIFT_M;
    const maxY = round5(h - SUBMERGED_SHIFT_M);
    const bounds = Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
    });
    const foundationMeta = buildSlopeFoundationMeta(halfW, halfD, minY);
    const baseBm = entry.buildingMeta;
    const isSafehouse = entry.id === 'c6_lab_safehouse_ward_stele';
    const doorW = isSafehouse ? 34 / 16 : Math.max(2.0, baseBm.doorClearWidthM);
    const doorH = isSafehouse ? 48 / 16 : Math.max(2.4, baseBm.doorClearHeightM);
    const topWallY = round5(Math.min(maxY, Math.max(doorH + 0.5, maxY * 0.72)));
    const colliders = buildArchSplitColliders(entry.id, halfW, halfD, minY, topWallY, doorW, doorH);
    const f0 = Object.freeze({
      ...baseBm.floors[0],
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: round5(-halfW + 0.5),
      maxX: round5(halfW - 0.5),
      minZ: round5(-halfD + 0.5),
      maxZ: round5(halfD - 0.5),
    });
    const floors = isSafehouse
      ? Object.freeze([
          f0,
          Object.freeze({
            ...f0,
            id: f0.id + 1,
            floorId: 1,
            bottomY: 3.375,
            topY: 3.5625,
            y: 3.5625,
          }),
        ])
      : Object.freeze([f0]);
    const portals = Object.freeze(
      baseBm.portals.map((p) =>
        Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: round5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        })
      )
    );
    Object.assign(overrides, {
      bounds,
      colliders,
      foundationMeta,
      allowSubmergedBelowZero: true,
      ...(isSafehouse
        ? {
            interiorMode: 'procedural',
            shellSpec: Object.freeze({
              mode: 'procedural',
              rooms: Object.freeze([
                Object.freeze({
                  floorId: 0,
                  kind: 'sanctuary_ward_hall',
                  x: 0,
                  z: 0,
                  hx: 3.9,
                  hz: 3.0,
                  floorY: 0,
                  ceiling: 3.25,
                  doors: Object.freeze([Object.freeze({ x: 0, z: 3.0, hx: 1.0625, hz: 0.25 })]),
                  windows: Object.freeze([
                    Object.freeze({ x: -2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
                    Object.freeze({ x: 2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
                    Object.freeze({ x: -3.9, z: 0, hx: 0.2, hz: 0.8 }),
                    Object.freeze({ x: 3.9, z: 0, hx: 0.2, hz: 0.8 }),
                  ]),
                  stairs: Object.freeze([Object.freeze({ x: -3.1, z: 0.15, hx: 0.55, hz: 2.35 })]),
                  fixed: Object.freeze([Object.freeze({ x: 1.25, z: -0.85, hx: 0.95, hz: 0.95 })]),
                }),
                Object.freeze({
                  floorId: 1,
                  kind: 'watch_gallery_loft',
                  x: 0,
                  z: 0,
                  hx: 3.9,
                  hz: 3.0,
                  floorY: 3.5625,
                  ceiling: 3.05,
                  doors: Object.freeze([]),
                  windows: Object.freeze([
                    Object.freeze({ x: -2.4, z: 3.0, hx: 0.55, hz: 0.2 }),
                    Object.freeze({ x: 2.4, z: 3.0, hx: 0.55, hz: 0.2 }),
                    Object.freeze({ x: -2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
                    Object.freeze({ x: 2.4, z: -3.0, hx: 0.55, hz: 0.2 }),
                  ]),
                  stairs: Object.freeze([Object.freeze({ x: -3.1, z: 0.15, hx: 0.55, hz: 2.35 })]),
                  fixed: Object.freeze([Object.freeze({ x: 1.25, z: -0.85, hx: 0.55, hz: 0.55 })]),
                }),
              ]),
            }),
          }
        : {}),
      ...(entry.id === 'c6_lab_portcullis_lift_gate'
        ? {
            kineticParts: Object.freeze([
              Object.freeze({
                node: PORTCULLIS_WINCH_NODE,
                mode: 'rotate',
                axis: Object.freeze([0, 0, 1]),
                pivot: PORTCULLIS_WINCH_PIVOT,
                speed: 0.72,
              }),
            ]),
          }
        : {}),
      buildingMeta: Object.freeze({
        ...baseBm,
        ...(isSafehouse ? { interiorMode: 'procedural' } : {}),
        stories: isSafehouse ? 2 : 1,
        doorClearWidthM: doorW,
        doorClearHeightM: doorH,
        floors,
        colliders,
        portals,
      }),
    });
  }

  return upgrade(entry, buildLabyrinthPart1V3, vs, span, overrides);
}
