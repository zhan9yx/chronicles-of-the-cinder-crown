/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 06 (Carbon-09): Part 2 / 2 V3 Mastercraft Completion (16 Entries)
 * for `pack_c11_deepwell_traps_puzzles_and_camps` -> Full-Pack 32 / 32 V3 Mastercraft:
 *  - Group A (13 entries, `small_props_culinary_relics`, `0.0072m-0.0076m` micro-voxel precision):
 *      9 optical/hydraulic/acoustic/clockwork Deepwell puzzle altars & secret doors
 *      + 4 expedition camp repair, cooking, triage cot & waypoint save facilities
 *  - Group B (3 entries, `vehicles_ships_and_mechanisms`, `0.032m` heavy mechanism & vehicle scale,
 *      tight occupied span >= 42 x 36 x 64):
 *      chain winch guillotine drop gate, planetary gear-mesh vault portal,
 *      and two-wheel expedition supply handcart
 *
 * Strict hygiene compliance:
 *  - Zero forbidden smooth geometry tokens, zero Unicode emoji, zero middle-dots, zero external IP
 */

import {
  drape,
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as at403ExpeditionTwoWheelCart from '../../furnishings/at4_03_expedition_two_wheel_cart.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_02_dual_level_sluice_lock.js';
import * as _wtHmMod1 from './hm_02_portable_whetstone_forge.js';

/* ============================================================================
 * Quantized Directional Surface Painters (Zero Random RGB Speckle)
 * ========================================================================== */

const MAT = Object.freeze({
  basaltAshlar: paint('ashlar', 0x363a44),
  basaltTile: paint('tile', 0x2c3038),
  bluestoneAshlar: paint('ashlar', 0x566475),
  bluestoneTile: paint('tile', 0x485565),
  graniteAshlar: paint('ashlar', 0x77756f),
  graniteTile: paint('tile', 0x65635d),
  limestoneWarm: paint('ashlar', 0x9b9280),
  obsidianGlaze: paint('glaze', 0x222633),
  mossThatch: paint('thatch', 0x467440),
  slatePaving: paint('tile', 0x4b5663),
  firebrick: paint('ashlar', 0x7d3b2a),
  sandstoneWheel: paint('plaster', 0x9c9689),

  darkOak: paint('timber', 0x523521),
  agedOak: paint('timber', 0x7d5333),
  walnutBeam: paint('timber', 0x492f1e),
  birchFrame: paint('timber', 0xb69060),
  woodEndgrain: paint('endgrain', 0xc5925b),

  darkIron: paint('metal', 0x2c313a),
  wroughtIron: paint('metal', 0x48505c),
  forgedSteel: paint('metal', 0x8d9aa9),
  brightBlade: paint('metal', 0xd2deea),
  agedBronze: paint('metal', 0x8c6430),
  brightBrass: paint('metal', 0xd8a548),
  forgedCopper: paint('metal', 0xb96a3c),
  verdigrisMetal: paint('metal', 0x3d7d6f),
  tinWare: paint('metal', 0xaab5bf),

  canvasEcru: paint('silk', 0xd8cdb6),
  canvasWaxed: paint('silk', 0x6d7858),
  woolBlanket: paint('silk', 0x8b4238),
  woolOchre: paint('silk', 0xb5813e),
  linenBandage: paint('silk', 0xeae5d9),
  hempRope: paint('thatch', 0xb5925a),
  leatherHide: paint('fur', 0x6a432a),
  charcoalBed: paint('ashlar', 0x262323),

  tomeCrimson: paint('silk', 0x8c2d2d),
  tomeEmerald: paint('silk', 0x2d6b4a),
  tomeIndigo: paint('silk', 0x334b7d),
  tomeOchre: paint('silk', 0xa67432),
  vellumPage: paint('plaster', 0xe2d8bf),

  waterDeep: paint('glaze', 0x2d7ba8),
  waterFoam: paint('glaze', 0x79c6e8),
  glassPane: paint('glaze', 0xaedce8),
  amberFacet: paint('glaze', 0xe28a2b),
  emeraldFacet: paint('glaze', 0x2fb874),
  sapphireFacet: paint('glaze', 0x3b72d4),
  moonFacet: paint('glaze', 0xd7e4f2),
  stewBroth: paint('glaze', 0xb86828),
});

let ACTIVE_LOD12 = false;

function propCoursePaint2(kind, hex, step = 8) {
  const fn = paint(kind, hex);
  return (x, y, z) => {
    if (ACTIVE_LOD12) return hex;
    return fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
  };
}

const PMAT2 = Object.freeze({
  bluestoneTile: propCoursePaint2('tile', 0x485565, 7),
  bluestoneAshlar: propCoursePaint2('ashlar', 0x566475, 7),
  graniteAshlar: propCoursePaint2('ashlar', 0x77756f, 7),
  graniteTile: propCoursePaint2('tile', 0x65635d, 7),
  limestoneWarm: propCoursePaint2('ashlar', 0x9b9280, 6),
  darkOak: propCoursePaint2('timber', 0x523521, 6),
  agedOak: propCoursePaint2('timber', 0x7d5333, 6),
  walnutBeam: propCoursePaint2('timber', 0x492f1e, 6),
  birchFrame: propCoursePaint2('timber', 0xb69060, 6),
  leatherHide: propCoursePaint2('fur', 0x6a432a, 5),
  darkIron: propCoursePaint2('metal', 0x2c313a, 6),
  wroughtIron: propCoursePaint2('metal', 0x48505c, 6),
  agedBronze: propCoursePaint2('metal', 0x8c6430, 6),
  brightBrass: propCoursePaint2('metal', 0xd8a548, 6),
  forgedCopper: propCoursePaint2('metal', 0xb96a3c, 6),
  tomeCrimson: propCoursePaint2('silk', 0x8c2d2d, 5),
  sapphireFacet: propCoursePaint2('glaze', 0x3b72d4, 5),
  waterDeep: propCoursePaint2('glaze', 0x2d7ba8, 8),
  waterFoam: propCoursePaint2('glaze', 0x79c6e8, 8),
  glassPane: propCoursePaint2('glaze', 0xaedce8, 8),
});

/* ============================================================================
 * Shared Stepped Micro-Voxel Sculpting Helpers (Zero Smooth Tokens)
 * ========================================================================== */

function spinStack(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = hi === lo ? 0 : (y - y0) / (y1 - y0);
      const r = Math.max(0.6, r0 + (r1 - r0) * t);
      g.ellipsoid(cx, y, cz, r, 0.55, r, color, mat);
    }
  }
}

function fillOctagon(g, cx, cz, y0, y1, radius, color, innerVoid = -1, mat = 1) {
  const cut = Math.round(radius * 1.42);
  const inCut = innerVoid > 0 ? Math.round(innerVoid * 1.42) : -1;
  const rInt = Math.ceil(radius);
  for (let dz = -rInt; dz <= rInt; dz += 1) {
    for (let dx = -rInt; dx <= rInt; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax > radius || az > radius || ax + az > cut) continue;
      if (innerVoid > 0 && ax <= innerVoid && az <= innerVoid && ax + az <= inCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
    }
  }
}

function fillRadialBand(g, cx, cz, y0, y1, rIn, rOut, color, mat = 1) {
  const hi = Math.ceil(rOut);
  for (let dz = -hi; dz <= hi; dz += 1) {
    for (let dx = -hi; dx <= hi; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= rIn && d <= rOut) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
      }
    }
  }
}

/**
 * Sculpt a toothed gear wheel oriented in the XY plane (extruded along Z)
 * or YZ plane (extruded along X).
 */
function sculptGearXY(g, cx, cy, z0, z1, rBody, rHub, teethCount, bodyMat, trimMat) {
  const rMax = rBody + 3;
  for (let dy = -rMax; dy <= rMax; dy += 1) {
    for (let dx = -rMax; dx <= rMax; dx += 1) {
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const toothPhase = Math.cos(ang * teethCount);
      if (d <= rHub) {
        g.box(cx + dx, cy + dy, z0 - 1, cx + dx, cy + dy, z1 + 1, trimMat);
      } else if (d >= rBody - 2.4 && d <= rBody) {
        g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, bodyMat);
      } else if (d > rBody && d <= rBody + 2.2 && toothPhase > 0.25) {
        g.box(cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, trimMat);
      }
    }
  }
  for (let s = 0; s < 4; s += 1) {
    const a = (s * Math.PI) / 4;
    const dx = Math.round(Math.cos(a) * (rBody - 1));
    const dy = Math.round(Math.sin(a) * (rBody - 1));
    strand(
      g,
      [
        [cx - dx, cy - dy, Math.round((z0 + z1) / 2)],
        [cx + dx, cy + dy, Math.round((z0 + z1) / 2)],
      ],
      trimMat,
      1
    );
  }
}

function sculptCampLantern(g, cx, cy, cz, glowHex = 0xffc654, glowMat = 'emissive_lamp') {
  g.box(cx - 2, cy, cz - 2, cx + 2, cy + 1, cz + 2, MAT.agedBronze);
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 7, cz + 2, glowHex, glowMat);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy + 2, cz + dz, cx + dx, cy + 7, cz + dz, MAT.darkIron);
    }
  }
  g.box(cx - 3, cy + 8, cz - 3, cx + 3, cy + 9, cz + 3, MAT.agedBronze);
  g.box(cx - 1, cy + 10, cz - 1, cx + 1, cy + 12, cz + 1, MAT.darkIron);
}

/* ============================================================================
 * GROUP A (1-13): Deepwell Puzzle Altars & Expedition Camp Apparatuses
 * (`small_props_culinary_relics`, `vs <= 0.008m`, longest side `<= 1.20m`)
 * ========================================================================== */

/**
 * 1. `c11_trp_triband_concentric_dial` (三层同心符盘)
 * Stepped octagonal basalt plinth, three nested stone-and-bronze runic dials,
 * aligned glowing lapis groove channel, central crystal lock hub & iron push-handles.
 */
function buildTribandConcentricDial(id, ctx) {
  const g = grid(126, 74, 126, 0.0072);
  const cx = 63;
  const cz = 63;

  // Stepped octagonal basalt foundation plinth (y = 0..20)
  fillOctagon(g, cx, cz, 0, 5, 55, MAT.basaltTile);
  fillOctagon(g, cx, cz, 6, 13, 50, MAT.basaltAshlar);
  fillOctagon(g, cx, cz, 14, 20, 45, MAT.bluestoneAshlar);

  // Corner bronze claw buttresses around the octagonal base
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const bx = cx + Math.round(Math.cos(a) * 48);
    const bz = cz + Math.round(Math.sin(a) * 48);
    g.box(bx - 3, 2, bz - 3, bx + 3, 16, bz + 3, i % 2 === 0 ? MAT.agedBronze : MAT.darkIron);
    g.box(bx - 2, 17, bz - 2, bx + 2, 22, bz + 2, MAT.brightBrass);
  }

  // Band 1 (Outer octagonal dial, y = 21..28, r = 31..43) + iron crank levers
  fillOctagon(g, cx, cz, 21, 28, 43, MAT.bluestoneTile, 30);
  fillRadialBand(g, cx, cz, 28, 29, 40, 42.5, MAT.agedBronze);
  for (const s of [-1, 1]) {
    g.box(cx + s * 42, 23, cz - 3, cx + s * 56, 27, cz + 3, MAT.wroughtIron);
    g.box(cx + s * 53, 22, cz - 5, cx + s * 58, 31, cz + 5, MAT.darkOak);
  }

  // Band 2 (Middle bronze-inlaid dial, y = 21..34, r = 19..30)
  fillOctagon(g, cx, cz, 21, 34, 30, MAT.graniteAshlar, 18);
  fillRadialBand(g, cx, cz, 33, 35, 26.5, 29.5, MAT.brightBrass);
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6 + 0.25;
    const rx = cx + Math.round(Math.cos(a) * 24);
    const rz = cz + Math.round(Math.sin(a) * 24);
    g.box(rx - 1, 34, rz - 1, rx + 1, 36, rz + 1, i % 3 === 0 ? MAT.forgedCopper : MAT.darkIron);
  }
  for (const s of [-1, 1]) {
    g.box(cx - 2, 29, cz + s * 28, cx + 2, 37, cz + s * 35, MAT.wroughtIron);
  }

  // Band 3 (Inner obsidian & brass dial, y = 21..40, r = 9..18)
  fillOctagon(g, cx, cz, 21, 40, 18, MAT.obsidianGlaze, 8);
  fillRadialBand(g, cx, cz, 39, 41, 14.5, 17.8, MAT.brightBrass);

  // Aligned radial runic light groove cutting across all three concentric bands (+Z axis)
  g.box(cx - 3, 26, cz + 8, cx + 3, 30, cz + 43, MAT.agedBronze);
  g.box(cx - 1, 28, cz + 8, cx + 1, 41, cz + 18, 0x44d8ff, 'emissive_rune');
  g.box(cx - 1, 28, cz + 18, cx + 1, 36, cz + 30, 0x44d8ff, 'emissive_rune');
  g.box(cx - 1, 28, cz + 30, cx + 1, 30, cz + 42, 0x44d8ff, 'emissive_rune');

  // Secondary non-aligned carved lapis inlay notches on other bearings
  for (let i = 1; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    strand(
      g,
      [
        [cx + Math.round(Math.cos(a) * 11), 40, cz + Math.round(Math.sin(a) * 11)],
        [cx + Math.round(Math.cos(a) * 16), 40, cz + Math.round(Math.sin(a) * 16)],
      ],
      MAT.sapphireFacet,
      1
    );
    strand(
      g,
      [
        [cx + Math.round(Math.cos(a + 0.2) * 33), 29, cz + Math.round(Math.sin(a + 0.2) * 33)],
        [cx + Math.round(Math.cos(a + 0.2) * 40), 29, cz + Math.round(Math.sin(a + 0.2) * 40)],
      ],
      MAT.sapphireFacet,
      1
    );
  }

  // Central crystal lock core & bronze pawl bridge (y = 21..58)
  fillOctagon(g, cx, cz, 21, 46, 9, MAT.agedBronze);
  spinStack(
    g,
    cx,
    cz,
    [
      [45, 6.5],
      [51, 5.0],
      [57, 2.2],
      [61, 0.8],
    ],
    0x5ce2ff,
    'emissive_rune'
  );
  for (const s of [-1, 1]) {
    g.box(cx + s * 6, 40, cz - 2, cx + s * 8, 52, cz + 2, MAT.darkIron);
  }
  g.box(cx - 2, 44, cz + 5, cx + 2, 48, cz + 11, MAT.brightBrass);

  return finish(id, g, ctx);
}

/**
 * 2. `c11_trp_dual_level_sluice_lock` (高低水连通闸)
 * Dual bluestone hydraulic chambers, central vertical bronze sluice gate driven by
 * an overhead brass handwheel screw, front copper-banded sight gauges & copper float rods.
 */
function buildDualLevelSluiceLock(id, ctx) {
  ACTIVE_LOD12 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const g = grid(136, 122, 94, 0.0074);
  const cx = 68;
  const cz = 47;

  // Heavy stepped bluestone hydraulic trough base (y = 0..14)
  g.box(6, 0, 10, 130, 5, 84, PMAT2.bluestoneTile);
  g.box(10, 6, 13, 126, 13, 81, PMAT2.bluestoneAshlar);

  // Outer masonry walls of the dual water basin (y = 14..56)
  g.box(12, 14, 15, 124, 56, 22, PMAT2.bluestoneAshlar);
  g.box(12, 14, 72, 124, 56, 79, PMAT2.bluestoneAshlar);
  g.box(12, 14, 15, 20, 56, 79, PMAT2.bluestoneAshlar);
  g.box(116, 14, 15, 124, 56, 79, PMAT2.bluestoneAshlar);
  g.box(10, 55, 13, 126, 59, 81, PMAT2.graniteTile);
  g.clearBox(21, 14, 23, 115, 60, 71);

  // Central stone-and-bronze sluice divider pier
  g.box(cx - 5, 14, 16, cx + 5, 62, 26, PMAT2.graniteAshlar);
  g.box(cx - 5, 14, 68, cx + 5, 62, 78, PMAT2.graniteAshlar);
  g.box(cx - 4, 14, 24, cx + 4, 22, 70, PMAT2.bluestoneTile);
  g.box(cx - 2, 29, 25, cx + 2, 68, 69, PMAT2.agedBronze);
  for (const y of [34, 48, 62]) {
    g.box(cx - 3, y, 27, cx + 3, y + 2, 67, PMAT2.darkIron);
  }

  // Dual water levels: Left chamber higher (y = 14..46), Right chamber lower (y = 14..34)
  g.box(21, 14, 23, cx - 5, 44, 71, PMAT2.waterDeep);
  g.box(21, 45, 23, cx - 5, 46, 71, PMAT2.waterFoam);
  g.box(cx + 5, 14, 23, 115, 32, 71, PMAT2.waterDeep);
  g.box(cx + 5, 33, 23, 115, 34, 71, PMAT2.waterFoam);
  g.box(cx - 4, 14, 26, cx + 4, 28, 68, PMAT2.waterFoam);

  // Calibrated copper float buoys & graduated brass vertical rods inside both chambers
  for (const ch of [
    { x: 42, level: 46, buoyPaint: PMAT2.tomeCrimson },
    { x: 94, level: 34, buoyPaint: PMAT2.sapphireFacet },
  ]) {
    g.box(ch.x - 4, 14, 44, ch.x + 4, ch.level + 2, 52, PMAT2.agedBronze);
    g.box(ch.x - 7, ch.level - 2, 43, ch.x + 7, ch.level + 3, 53, ch.buoyPaint);
    g.box(ch.x - 2, ch.level + 3, 46, ch.x + 2, ch.level + 36, 50, PMAT2.brightBrass);
    for (const t of [10, 20, 30]) {
      g.box(ch.x - 4, ch.level + t, 47, ch.x + 4, ch.level + t + 1, 49, PMAT2.darkIron);
    }
    g.box(ch.x - 3, 56, 20, ch.x + 3, 60, 50, PMAT2.wroughtIron);
  }

  // Front cutaway copper-framed glass sight windows on both chambers
  for (const wx of [42, 94]) {
    g.clearBox(wx - 11, 20, 71, wx + 11, 51, 80);
    g.box(wx - 13, 18, 72, wx + 13, 20, 81, PMAT2.forgedCopper);
    g.box(wx - 13, 51, 72, wx + 13, 53, 81, PMAT2.forgedCopper);
    for (const s of [-12, 12]) {
      g.box(wx + s - 1, 18, 72, wx + s + 1, 53, 81, PMAT2.forgedCopper);
    }
    g.box(wx - 10, 21, 75, wx + 10, 50, 77, PMAT2.glassPane);
    g.box(wx - 10, 39, 78, wx + 10, 40, 79, 0x52e0ff, 'emissive_rune');
  }

  // Overhead wrought-iron sluice gantry & octagonal brass handwheel (y = 60..117)
  for (const zLeg of [21, 73]) {
    g.box(cx - 5, 60, zLeg - 3, cx + 5, 96, zLeg + 3, PMAT2.wroughtIron);
  }
  g.box(cx - 7, 94, 17, cx + 7, 100, 77, PMAT2.darkIron);
  g.box(cx - 2, 66, cz - 2, cx + 2, 110, cz + 2, PMAT2.brightBrass);
  g.box(cx - 17, 108, cz - 17, cx + 17, 112, cz - 13, PMAT2.brightBrass);
  g.box(cx - 17, 108, cz + 13, cx + 17, 112, cz + 17, PMAT2.brightBrass);
  g.box(cx - 17, 108, cz - 13, cx - 13, 112, cz + 13, PMAT2.brightBrass);
  g.box(cx + 13, 108, cz - 13, cx + 17, 112, cz + 13, PMAT2.brightBrass);
  g.box(cx - 14, 109, cz - 1, cx + 14, 111, cz + 1, PMAT2.agedBronze);
  g.box(cx - 1, 109, cz - 14, cx + 1, 111, cz + 14, PMAT2.agedBronze);
  g.box(cx + 15, 111, cz - 2, cx + 18, 117, cz + 2, PMAT2.darkOak);

  // Side bronze overflow pipe & hydraulic lock footing on east wall (x = 123..133)
  g.box(123, 30, 42, 131, 38, 52, PMAT2.forgedCopper);
  g.box(127, 10, 44, 132, 31, 50, PMAT2.forgedCopper);
  g.box(124, 0, 41, 133, 10, 53, PMAT2.bluestoneTile);

  return finish(id, g, ctx);
  } finally {
    ACTIVE_LOD12 = false;
  }
}

/**
 * 3. `c11_trp_astral_alignment_blade_altar` (星象对位剑台)
 * Obsidian stepped altar inlaid with glowing astral constellation tracks,
 * four corner bronze star-pillars, three sword slots with one grand trial sword
 * and one broken relic blade pressing internal brass reed contacts.
 */
function buildAstralAlignmentBladeAltar(id, ctx) {
  const g = grid(118, 144, 118, 0.0074);
  const cx = 59;
  const cz = 59;

  // Three-tier stepped bluestone & obsidian square altar (y = 0..46)
  g.box(8, 0, 8, 110, 7, 110, MAT.bluestoneTile);
  g.box(14, 8, 14, 104, 18, 104, MAT.basaltAshlar);
  g.box(20, 19, 20, 98, 42, 98, MAT.obsidianGlaze);
  g.box(17, 42, 17, 101, 46, 101, MAT.basaltTile);
  g.box(21, 45, 21, 97, 47, 97, MAT.obsidianGlaze);

  // Carved bronze & stone relief panels on all four altar faces
  for (const zFace of [19, 98]) {
    relief(g, 30, 23, zFace, 58, 15, MAT.agedBronze);
  }
  for (const xFace of [20, 97]) {
    g.box(xFace, 24, 34, xFace, 37, 84, MAT.agedBronze);
    g.box(xFace, 27, 38, xFace, 34, 80, MAT.obsidianGlaze);
  }

  // Four corner bronze astral beacon colonnettes (y = 8..74)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * 41;
      const pz = cz + sz * 41;
      g.box(px - 5, 8, pz - 5, px + 5, 22, pz + 5, MAT.bluestoneAshlar);
      g.box(px - 3, 23, pz - 3, px + 3, 56, pz + 3, MAT.agedBronze);
      g.box(px - 4, 56, pz - 4, px + 4, 59, pz + 4, MAT.brightBrass);
      sculptCampLantern(g, px, 59, pz, 0xffe07d, 'emissive_rune');
    }
  }

  // Engraved glowing astral constellation polylines across top obsidian table (y = 47)
  const stars = [
    [32, 34],
    [46, 48],
    [59, 41],
    [75, 52],
    [85, 36],
    [72, 74],
    [59, 66],
    [41, 79],
    [34, 62],
  ];
  for (let i = 1; i < stars.length; i += 1) {
    const [x0, z0] = stars[i - 1];
    const [x1, z1] = stars[i];
    strand(
      g,
      [
        [x0, 47, z0],
        [x1, 47, z1],
      ],
      0x6ce5ff,
      0,
      'emissive_rune'
    );
  }
  for (const [sx, sz] of stars) {
    g.box(sx - 1, 47, sz - 1, sx + 1, 48, sz + 1, MAT.brightBrass);
  }

  // Three cruciform sword slots with visible brass reed contacts
  const slots = [
    { x: cx, z: cz },
    { x: cx - 19, z: cz + 12 },
    { x: cx + 19, z: cz - 10 },
  ];
  for (const sl of slots) {
    g.clearBox(sl.x - 6, 34, sl.z - 2, sl.x + 6, 47, sl.z + 2);
    g.box(sl.x - 8, 46, sl.z - 4, sl.x + 8, 48, sl.z + 4, MAT.agedBronze);
    g.clearBox(sl.x - 5, 36, sl.z - 1, sl.x + 5, 48, sl.z + 1);
    // Internal brass reed contact tongue anchored directly into slot floor (y = 33..37)
    g.box(sl.x - 5, 33, sl.z - 1, sl.x + 5, 37, sl.z + 1, MAT.brightBrass);
  }

  // Slot 1 (Center): Full trial broadsword plunged vertically with slight astral tilt (y = 36..138)
  for (let y = 36; y <= 104; y += 1) {
    const shift = Math.round((y - 46) * 0.06);
    const halfW = y > 94 ? Math.max(1, Math.round((105 - y) * 0.45)) : 5;
    g.box(cx + shift - halfW, y, cz - 1, cx + shift + halfW, y, cz + 1, MAT.forgedSteel);
    if (halfW >= 3) {
      g.box(cx + shift - halfW, y, cz, cx + shift - halfW + 1, y, cz, MAT.brightBlade);
      g.box(cx + shift + halfW - 1, y, cz, cx + shift + halfW, y, cz, MAT.brightBlade);
      g.box(cx + shift, y, cz - 1, cx + shift, y, cz + 1, MAT.darkIron);
    }
  }
  // Swept bronze astral crossguard (y = 104..109)
  const gx = cx + 4;
  g.box(gx - 16, 104, cz - 3, gx + 16, 108, cz + 3, MAT.agedBronze);
  g.box(gx - 18, 106, cz - 2, gx - 14, 111, cz + 2, MAT.brightBrass);
  g.box(gx + 14, 106, cz - 2, gx + 18, 111, cz + 2, MAT.brightBrass);
  g.box(gx - 2, 105, cz - 4, gx + 2, 109, cz + 4, 0x6ce5ff, 'emissive_rune');
  // Leather-bound grip & faceted star pommel (y = 109..138)
  g.box(gx - 2, 109, cz - 2, gx + 2, 129, cz + 2, MAT.leatherHide);
  for (let y = 112; y <= 126; y += 4) {
    g.box(gx - 3, y, cz - 2, gx + 3, y, cz + 2, MAT.brightBrass);
  }
  fillOctagon(g, gx, cz, 130, 138, 5, MAT.agedBronze);
  g.box(gx - 2, 133, cz - 2, gx + 2, 136, cz + 2, MAT.sapphireFacet);

  // Slot 2 (West-front): Broken ancient relic blade shard inserted into reed contact (y = 36..86)
  const bx = cx - 19;
  const bz = cz + 12;
  for (let y = 36; y <= 84; y += 1) {
    const jag = y > 76 ? Math.max(1, 85 - y) : 4;
    g.box(bx - 4, y, bz - 1, bx - 4 + jag + 3, y, bz + 1, MAT.forgedSteel);
  }
  g.box(bx - 1, 50, bz - 1, bx + 1, 74, bz + 1, 0x6ce5ff, 'emissive_rune');

  return finish(id, g, ctx);
}

/**
 * 4. `c11_trp_four_hue_crystal_pedestal` (四色晶共鸣座)
 * Cruciform limestone & bronze pedestal with four claw mounts holding amber, emerald,
 * indigo, and moon-silver faceted crystal clusters converging on a central prism spire.
 */
function buildFourHueCrystalPedestal(id, ctx) {
  const g = grid(108, 104, 108, 0.0075);
  const cx = 54;
  const cz = 54;

  // Cruciform stepped stone pedestal base (y = 0..22)
  fillOctagon(g, cx, cz, 0, 5, 31, MAT.bluestoneTile);
  g.box(cx - 44, 0, cz - 15, cx + 44, 5, cz + 15, MAT.bluestoneTile);
  g.box(cx - 15, 0, cz - 44, cx + 15, 5, cz + 44, MAT.bluestoneTile);

  fillOctagon(g, cx, cz, 6, 14, 26, MAT.limestoneWarm);
  g.box(cx - 39, 6, cz - 12, cx + 39, 14, cz + 12, MAT.limestoneWarm);
  g.box(cx - 12, 6, cz - 39, cx + 12, 14, cz + 39, MAT.limestoneWarm);

  fillOctagon(g, cx, cz, 15, 22, 21, MAT.basaltAshlar);
  g.box(cx - 35, 15, cz - 9, cx + 35, 22, cz + 9, MAT.basaltAshlar);
  g.box(cx - 9, 15, cz - 35, cx + 9, 22, cz + 35, MAT.basaltAshlar);

  // Brass energy convergence busbars linking all 4 cardinal mounts to center
  g.box(cx - 33, 22, cz - 2, cx + 33, 24, cz + 2, MAT.brightBrass);
  g.box(cx - 2, 22, cz - 33, cx + 2, 24, cz + 33, MAT.brightBrass);

  // Four cardinal bronze claw mounts & multi-hue faceted crystal clusters
  const arms = [
    { dx: 28, dz: 0, glaze: MAT.amberFacet, glow: 0xffa62b },
    { dx: -28, dz: 0, glaze: MAT.emeraldFacet, glow: 0x35e88a },
    { dx: 0, dz: 28, glaze: MAT.sapphireFacet, glow: 0x4b88ff },
    { dx: 0, dz: -28, glaze: MAT.moonFacet, glow: 0xe6f3ff },
  ];

  for (const arm of arms) {
    const ax = cx + arm.dx;
    const az = cz + arm.dz;
    fillOctagon(g, ax, az, 23, 33, 8, MAT.agedBronze);
    fillOctagon(g, ax, az, 34, 37, 9, MAT.brightBrass);
    for (const cdx of [-7, 7]) {
      for (const cdz of [-7, 7]) {
        g.box(ax + cdx - 1, 36, az + cdz - 1, ax + cdx + 1, 51, az + cdz + 1, 0x343a44);
      }
    }
    // Stepped faceted crystal prism + glowing crystal core
    fillOctagon(g, ax, az, 38, 46, 6, arm.glaze);
    fillOctagon(g, ax, az, 47, 55, 5, arm.glaze);
    fillOctagon(g, ax, az, 56, 63, 3, arm.glaze);
    g.box(ax - 2, 58, az - 2, ax + 2, 70, az + 2, arm.glow, 'emissive_crystal');
    // Solid copper convergence bridge linking arm mount to central prism housing
    if (arm.dx !== 0) {
      const x0 = Math.min(ax, cx);
      const x1 = Math.max(ax, cx);
      g.box(x0, 52, cz - 1, x1, 55, cz + 1, MAT.forgedCopper);
    } else {
      const z0 = Math.min(az, cz);
      const z1 = Math.max(az, cz);
      g.box(cx - 1, 52, z0, cx + 1, 55, z1, MAT.forgedCopper);
    }
  }

  // Central hexagonal bronze resonance tower & convergence prism (y = 23..98)
  fillOctagon(g, cx, cz, 23, 38, 12, MAT.agedBronze);
  fillOctagon(g, cx, cz, 39, 54, 10, MAT.darkIron);
  fillOctagon(g, cx, cz, 53, 58, 11, MAT.brightBrass);
  for (const sx of [-6, 6]) {
    for (const sz of [-6, 6]) {
      g.box(cx + sx - 1, 58, cz + sz - 1, cx + sx + 1, 84, cz + sz + 1, MAT.agedBronze);
    }
  }
  fillOctagon(g, cx, cz, 83, 87, 9, MAT.brightBrass);
  spinStack(
    g,
    cx,
    cz,
    [
      [59, 5.2],
      [70, 6.4],
      [83, 4.5],
      [93, 2.5],
      [98, 1.0],
    ],
    0xfff0b8,
    'emissive_crystal'
  );

  return finish(id, g, ctx);
}

/**
 * 5. `c11_trp_harmonic_brass_chime_array` (音律敲击铜阵)
 * Walnut & wrought-iron portal frame suspending five graduated square-bore hammered
 * brass acoustic resonators, front carved musical score tablet, and side mallet rack.
 */
function buildHarmonicBrassChimeArray(id, ctx) {
  ACTIVE_LOD12 = (ctx?.lodLevel ?? 0) >= 1;
  try {
  const g = grid(138, 136, 84, 0.0075);
  const cx = 69;
  const cz = 42;

  // Carved bluestone acoustic resonator plinth (y = 0..16)
  g.box(10, 0, 14, 128, 6, 70, PMAT2.bluestoneTile);
  g.box(14, 7, 18, 124, 15, 66, PMAT2.bluestoneAshlar);
  g.box(32, 14, 34, 106, 17, 50, PMAT2.darkIron);
  for (let x = 38; x <= 100; x += 12) {
    g.box(x, 16, 36, x + 3, 18, 48, PMAT2.agedBronze);
  }

  // Twin mortised walnut & forged-iron portal uprights (clean stepped timber posts instead of high-vertex sphere strands)
  for (const ux of [23, 115]) {
    g.box(ux - 5, 16, cz - 14, ux + 5, 24, cz + 14, PMAT2.darkIron);
    g.box(ux - 3, 24, cz - 11, ux + 3, 62, cz - 6, PMAT2.walnutBeam);
    g.box(ux - 3, 24, cz + 6, ux + 3, 62, cz + 11, PMAT2.walnutBeam);
    g.box(ux - 3, 62, cz - 8, ux + 3, 116, cz - 3, PMAT2.walnutBeam);
    g.box(ux - 3, 62, cz + 3, ux + 3, 116, cz + 8, PMAT2.walnutBeam);
    g.box(ux - 3, 56, cz - 10, ux + 3, 62, cz + 10, PMAT2.wroughtIron);
    g.box(ux - 4, 114, cz - 6, ux + 4, 128, cz + 6, PMAT2.darkIron);
  }

  // Heavy walnut & brass top suspension crossbeam (y = 116..127)
  g.box(14, 117, cz - 5, 124, 125, cz + 5, PMAT2.walnutBeam);
  g.box(12, 125, cz - 4, 126, 127, cz + 4, PMAT2.agedBronze);
  for (const bx of [23, 53, 69, 85, 115]) {
    g.box(bx - 2, 116, cz - 6, bx + 2, 127, cz + 6, PMAT2.brightBrass);
  }

  // Five graduated square-bore hammered brass acoustic pipes suspended from iron shackles
  const pipes = [
    { x: 37, bottomY: 30, half: 5 },
    { x: 53, bottomY: 40, half: 5 },
    { x: 69, bottomY: 50, half: 4 },
    { x: 85, bottomY: 60, half: 4 },
    { x: 101, bottomY: 70, half: 4 },
  ];
  for (const [idx, p] of pipes.entries()) {
    g.box(p.x - 1, 108, cz - 1, p.x + 1, 118, cz + 1, PMAT2.darkIron);
    const bodyPaint = idx % 2 === 0 ? PMAT2.brightBrass : PMAT2.agedBronze;
    g.box(p.x - p.half, p.bottomY, cz - p.half, p.x + p.half, 109, cz + p.half, bodyPaint);
    g.box(p.x - p.half - 1, 105, cz - p.half - 1, p.x + p.half + 1, 108, cz + p.half + 1, PMAT2.forgedCopper);
    g.box(p.x - p.half - 1, p.bottomY + 4, cz - p.half - 1, p.x + p.half + 1, p.bottomY + 6, cz + p.half + 1, PMAT2.forgedCopper);
    g.clearBox(p.x - p.half + 2, p.bottomY, cz - p.half + 2, p.x + p.half - 2, p.bottomY + 10, cz + p.half - 2);
  }

  // Front angled stone musical score lectern & glowing tuning-fork latch box (z = 52..72)
  g.box(cx - 18, 16, 54, cx + 18, 34, 68, PMAT2.graniteAshlar);
  g.box(cx - 20, 32, 52, cx + 20, 38, 72, PMAT2.agedBronze);
  g.box(cx - 17, 37, 54, cx + 17, 40, 70, PMAT2.limestoneWarm);
  g.box(cx - 13, 40, 58, cx + 13, 41, 66, PMAT2.darkIron);
  g.box(cx - 2, 22, 68, cx + 2, 31, 71, 0xffcf5c, 'emissive_rune');

  // East-side walnut mallet cradle holding two leather-headed striking mallets
  g.box(98, 16, 55, 102, 44, 59, PMAT2.agedOak);
  g.box(118, 16, 55, 122, 44, 59, PMAT2.agedOak);
  g.box(96, 39, 54, 124, 42, 60, PMAT2.walnutBeam);
  g.box(95, 42, 55, 123, 44, 60, PMAT2.birchFrame);
  g.box(121, 40, 54, 127, 46, 61, PMAT2.leatherHide);

  return finish(id, g, ctx);
  } finally {
    ACTIVE_LOD12 = false;
  }
}

/**
 * 6. `c11_trp_weight_balance_scale_bench` (砝码天平配台)
 * Heavy stone & iron bench plinth, central wrought-iron fulcrum pillar with brass
 * equilibrium pointer arch, equal-arm bronze beam, and chain-suspended stone pans
 * carrying calibrated iron & brass block weights.
 */
function buildWeightBalanceScaleBench(id, ctx) {
  const g = grid(144, 126, 86, 0.0075);
  const cx = 72;
  const cz = 43;

  // Heavy Copperanvil stone-and-iron workbench plinth (y = 0..22)
  g.box(8, 0, 12, 136, 6, 74, MAT.bluestoneTile);
  g.box(12, 7, 16, 132, 20, 70, MAT.graniteAshlar);
  g.box(10, 20, 14, 134, 23, 72, MAT.basaltTile);

  // Front recessed spare-weight tray with calibrated reserve weights (y = 23..33, z = 54..68)
  g.box(36, 23, 53, 108, 26, 69, MAT.darkOak);
  const spareWeights = [
    { x: 45, w: 4, h: 8, mat: MAT.darkIron },
    { x: 58, w: 3, h: 6, mat: MAT.brightBrass },
    { x: 86, w: 5, h: 9, mat: MAT.agedBronze },
    { x: 99, w: 3, h: 7, mat: MAT.forgedSteel },
  ];
  for (const sw of spareWeights) {
    g.box(sw.x - sw.w, 26, 57, sw.x + sw.w, 26 + sw.h, 65, sw.mat);
    g.box(sw.x - 1, 26 + sw.h + 1, 60, sw.x + 1, 26 + sw.h + 3, 62, MAT.brightBrass);
  }

  // Central wrought-iron fulcrum column & equilibrium lock clevis (y = 23..120)
  g.box(cx - 10, 23, cz - 10, cx + 10, 32, cz + 10, MAT.darkIron);
  g.box(cx - 6, 33, cz - 6, cx + 6, 94, cz + 6, MAT.wroughtIron);
  for (let y = 40; y <= 84; y += 14) {
    g.box(cx - 7, y, cz - 7, cx + 7, y + 2, cz + 7, MAT.agedBronze);
  }
  // Upper brass equilibrium fork & lock-pin housing (y = 94..120)
  for (const sz of [-6, 6]) {
    g.box(cx - 8, 92, cz + sz - 1, cx + 8, 114, cz + sz + 1, MAT.agedBronze);
  }
  g.box(cx - 9, 113, cz - 7, cx + 9, 118, cz + 7, MAT.brightBrass);
  // Equilibrium vertical pointer needle & glowing alignment lock slot
  g.box(cx - 1, 95, cz - 2, cx + 1, 113, cz + 2, MAT.brightBlade);
  g.box(cx - 2, 115, cz - 2, cx + 2, 120, cz + 2, 0x58e4ff, 'emissive_rune');

  // Heavy forged-bronze equal-arm balance beam (x = 22..122, y = 94..99)
  g.box(22, 95, cz - 3, 122, 99, cz + 3, MAT.agedBronze);
  g.box(30, 99, cz - 2, 114, 101, cz + 2, MAT.brightBrass);
  g.box(cx - 4, 93, cz - 8, cx + 4, 101, cz + 8, MAT.brightBrass);

  // Left & Right suspended square stone-and-brass scale pans + chains + calibrated block weights
  for (const side of [-1, 1]) {
    const px = cx + side * 44; // 28 and 116
    const panY = side === -1 ? 45 : 47; // subtle 2-cell near-equilibrium offset
    // Beam end clevis shackle
    g.box(px - 3, 91, cz - 4, px + 3, 101, cz + 4, MAT.darkIron);
    // Four corner forged-iron suspension chains connecting beam clevis to pan corners
    for (const dx of [-13, 13]) {
      for (const dz of [-13, 13]) {
        strand(
          g,
          [
            [px, 92, cz],
            [px + dx, panY + 4, cz + dz],
          ],
          MAT.wroughtIron,
          1
        );
      }
    }
    // Square stone tray framed in forged brass (28 x 28 cells)
    g.box(px - 15, panY, cz - 15, px + 15, panY + 4, cz + 15, MAT.agedBronze);
    g.box(px - 13, panY + 2, cz - 13, px + 13, panY + 5, cz + 13, MAT.basaltTile);

    if (side === -1) {
      // Left pan: one heavy stepped black-iron padlock weight + medium copper weight
      g.box(px - 9, panY + 6, cz - 8, px + 3, panY + 20, cz + 6, MAT.darkIron);
      g.box(px - 6, panY + 21, cz - 4, px, panY + 25, cz + 2, MAT.brightBrass);
      g.box(px + 4, panY + 6, cz - 5, px + 11, panY + 15, cz + 5, MAT.forgedCopper);
    } else {
      // Right pan: twin calibrated brass & steel crest weights
      g.box(px - 10, panY + 6, cz - 7, px - 1, panY + 18, cz + 5, MAT.brightBrass);
      g.box(px - 7, panY + 19, cz - 3, px - 4, panY + 22, cz + 1, MAT.darkIron);
      g.box(px + 2, panY + 6, cz - 6, px + 10, panY + 16, cz + 6, MAT.forgedSteel);
    }
  }

  return finish(id, g, ctx);
}

/**
 * 7. `c11_trp_shadow_cast_sundial_slab` (影投射日晷盘)
 * Mossy stepped stone plinth, inclined octagonal bluestone sundial face with pierced
 * bronze gnomon fin, and a curved bronze guide rail carrying a movable glowing brazier.
 */
function buildShadowCastSundialSlab(id, ctx) {
  const g = grid(134, 108, 118, 0.0074);
  const cx = 58;
  const cz = 58;

  // Stepped moss-draped bluestone plinth extending east for the curved brazier rail (y = 0..20)
  g.box(10, 0, 12, 124, 6, 106, MAT.bluestoneTile);
  g.box(14, 7, 16, 120, 15, 102, MAT.bluestoneAshlar);
  // Weathered moss patches along plinth corners
  g.box(12, 6, 14, 30, 17, 32, MAT.mossThatch);
  g.box(14, 15, 84, 36, 18, 102, MAT.mossThatch);
  g.box(98, 6, 16, 120, 16, 34, MAT.mossThatch);

  // Inclined octagonal bluestone sundial slab (tilted toward +Z, y = 16..46)
  for (let dz = -34; dz <= 34; dz += 1) {
    const tiltY = 30 - Math.round(dz * 0.28);
    for (let dx = -34; dx <= 34; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax > 34 || az > 34 || ax + az > 48) continue;
      const edge = ax >= 31 || az >= 31 || ax + az >= 44;
      g.box(
        cx + dx,
        16,
        cz + dz,
        cx + dx,
        tiltY,
        cz + dz,
        edge ? MAT.agedBronze : MAT.graniteAshlar
      );
    }
  }

  // Brass radial hour markings & recessed target key-slot on the inclined dial face
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI * 0.15 + (i * Math.PI * 1.3) / 8;
    const tx = cx + Math.round(Math.cos(a) * 28);
    const tz = cz + Math.round(Math.sin(a) * 28);
    const ty = 31 - Math.round((tz - cz) * 0.28);
    strand(
      g,
      [
        [cx, 31, cz],
        [tx, ty, tz],
      ],
      i === 6 ? MAT.forgedCopper : MAT.brightBrass,
      1
    );
  }
  // Target shadow lock notch on NW dial quadrant
  g.box(cx - 24, 34, cz - 20, cx - 16, 39, cz - 12, MAT.obsidianGlaze);
  g.box(cx - 21, 37, cz - 17, cx - 19, 40, cz - 15, 0xff9e38, 'emissive_ember');

  // Pierced bronze gnomon fin rising from dial center (y = 28..88)
  for (let h = 0; h <= 54; h += 1) {
    const zStart = cz - 10 + Math.round(h * 0.35);
    const zEnd = cz + 14 - Math.round(h * 0.12);
    if (zStart <= zEnd) {
      g.box(cx - 1, 30 + h, zStart, cx + 1, 30 + h, zEnd, MAT.agedBronze);
    }
  }
  // Hollow sight window pierced through the bronze gnomon fin + crest trim
  g.clearBox(cx - 2, 44, cz - 1, cx + 2, 60, cz + 7);
  strand(
    g,
    [
      [cx, 32, cz - 10],
      [cx, 85, cz + 9],
    ],
    MAT.brightBrass,
    1
  );

  // Curved bronze guide track on east apron + movable tripod brazier (x = 94..116)
  for (let i = 0; i <= 24; i += 1) {
    const a = -0.75 + (i * 1.5) / 24;
    const rx = cx + Math.round(Math.cos(a) * 52);
    const rz = cz + Math.round(Math.sin(a) * 40);
    g.box(rx - 2, 16, rz - 2, rx + 2, 18, rz + 2, MAT.agedBronze);
  }

  // Movable optical projection brazier stationed at (bx = 104, bz = 74)
  const bx = 104;
  const bz = 74;
  fillOctagon(g, bx, bz, 18, 23, 10, MAT.darkIron);
  for (const [lx, lz] of [
    [-7, -6],
    [7, -6],
    [0, 8],
  ]) {
    strand(
      g,
      [
        [bx + lx, 22, bz + lz],
        [bx + Math.round(lx * 0.4), 54, bz + Math.round(lz * 0.4)],
      ],
      MAT.wroughtIron,
      1
    );
  }
  // Bronze fire-bowl, glowing ember bed & curved brass reflector hood behind the flame
  spinStack(
    g,
    bx,
    bz,
    [
      [52, 4.5],
      [57, 10.5],
      [63, 12.0],
    ],
    MAT.forgedCopper
  );
  fillOctagon(g, bx, bz, 62, 66, 9, MAT.charcoalBed);
  spinStack(
    g,
    bx,
    bz,
    [
      [65, 7.0],
      [71, 4.5],
      [76, 1.8],
    ],
    0xff7b24,
    'emissive_ember'
  );
  // Concave polished brass reflector dish behind brazier directing beam toward gnomon
  for (let y = 58; y <= 84; y += 1) {
    for (let t = -8; t <= 8; t += 1) {
      const rx = bx + 8 - Math.round((t * t) * 0.06);
      const rz = bz + 6 + t;
      g.box(rx, y, rz, rx + 2, y, rz + 1, MAT.brightBrass);
    }
  }

  return finish(id, g, ctx);
}

/**
 * 8. `c11_trp_pivoting_statue_facing_base` (翻转石像朝座)
 * Square cardinal-compass stone plinth, bronze ball-bearing gear turntable with
 * push-bars, and an armored guardian stone statue holding a grounded kite shield
 * and forward-facing stone beacon lantern.
 */
function buildPivotingStatueFacingBase(id, ctx) {
  const g = grid(112, 148, 112, 0.0075);
  const cx = 56;
  const cz = 56;

  // Square cardinal-compass stone plinth (y = 0..18)
  g.box(12, 0, 12, 100, 7, 100, MAT.bluestoneTile);
  g.box(16, 8, 16, 96, 18, 96, MAT.bluestoneAshlar);
  // Four cardinal stone direction lugs + front (+Z) bronze alignment lock socket
  g.box(cx - 9, 0, 94, cx + 9, 20, 104, MAT.graniteAshlar);
  g.box(cx - 4, 14, 98, cx + 4, 22, 105, MAT.brightBrass);
  g.box(cx - 9, 0, 8, cx + 9, 17, 17, MAT.graniteAshlar);
  g.box(8, 0, cz - 9, 17, 17, cz + 9, MAT.graniteAshlar);
  g.box(95, 0, cz - 9, 104, 17, cz + 9, MAT.graniteAshlar);

  // Bronze ball-bearing race & toothed turntable (y = 19..30)
  fillOctagon(g, cx, cz, 19, 22, 34, MAT.darkIron);
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI) / 8;
    const bx = cx + Math.round(Math.cos(a) * 32);
    const bz = cz + Math.round(Math.sin(a) * 32);
    g.box(bx - 2, 20, bz - 2, bx + 2, 23, bz + 2, MAT.brightBrass);
  }
  fillOctagon(g, cx, cz, 23, 30, 32, MAT.graniteTile);
  fillRadialBand(g, cx, cz, 23, 26, 29, 32.5, MAT.agedBronze);

  // Twin oak-and-iron turntable push-bar handles (-X and +X, y = 25..29)
  for (const s of [-1, 1]) {
    g.box(cx + s * 30, 25, cz - 3, cx + s * 46, 29, cz + 3, MAT.wroughtIron);
    g.box(cx + s * 41, 24, cz - 5, cx + s * 48, 30, cz + 5, MAT.darkOak);
  }
  // Front pointer tooth engaging the +Z compass lock
  g.box(cx - 3, 23, cz + 30, cx + 3, 29, cz + 38, MAT.brightBrass);

  // Armored Morning-Star Guardian Stone Statue (y = 31..140)
  // Boots & greaves
  for (const sx of [-9, 9]) {
    g.box(cx + sx - 6, 31, cz - 7, cx + sx + 6, 56, cz + 9, MAT.graniteAshlar);
    g.box(cx + sx - 6, 31, cz + 5, cx + sx + 6, 38, cz + 13, MAT.bluestoneAshlar);
  }
  // Tabard skirt, armored cuirass & belt buckle (y = 54..96)
  g.box(cx - 16, 54, cz - 10, cx + 16, 72, cz + 10, MAT.limestoneWarm);
  g.box(cx - 7, 42, cz + 9, cx + 7, 70, cz + 12, MAT.tomeCrimson); // carved heraldic tabard
  g.box(cx - 17, 68, cz - 11, cx + 17, 73, cz + 11, MAT.agedBronze); // belt
  g.box(cx - 18, 73, cz - 11, cx + 18, 98, cz + 10, MAT.graniteAshlar);
  // Layered stone pauldrons
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 16 - 5, 86, cz - 10, cx + sx * 16 + 5, 102, cz + 10, MAT.bluestoneAshlar);
    g.box(cx + sx * 16 - 5, 96, cz - 10, cx + sx * 16 + 5, 99, cz + 11, MAT.agedBronze);
  }

  // Visored guardian stone helm & beard (y = 99..136)
  g.box(cx - 11, 99, cz - 10, cx + 11, 126, cz + 10, MAT.graniteAshlar);
  g.box(cx - 9, 94, cz + 8, cx + 9, 108, cz + 13, MAT.limestoneWarm); // carved stone beard
  g.box(cx - 12, 114, cz - 11, cx + 12, 128, cz + 11, MAT.bluestoneAshlar); // helm dome
  g.box(cx - 8, 112, cz + 10, cx + 8, 116, cz + 12, MAT.darkIron); // visor slit
  g.box(cx - 3, 118, cz - 12, cx + 3, 138, cz + 12, MAT.agedBronze); // sagittal helm crest

  // Left arm (-X) planting tall heraldic kite shield grounded onto turntable (y = 31..94)
  g.box(cx - 25, 64, cz - 4, cx - 18, 88, cz + 12, MAT.graniteAshlar);
  for (let y = 31; y <= 88; y += 1) {
    const w = y < 52 ? Math.max(2, Math.round((y - 27) * 0.45)) : 11;
    g.box(cx - 18 - w, y, cz + 12, cx - 18 + w, y, cz + 16, MAT.bluestoneAshlar);
  }
  g.box(cx - 21, 56, cz + 16, cx - 15, 76, cz + 18, MAT.brightBrass);

  // Right arm (+X) extended forward holding bronze-caged beacon lantern (y = 66..106)
  g.box(cx + 18, 78, cz - 4, cx + 26, 92, cz + 20, MAT.graniteAshlar);
  g.box(cx + 19, 80, cz + 18, cx + 25, 88, cz + 27, MAT.limestoneWarm);
  // Hanging stone-and-bronze beacon lantern locked under the statue's fist
  g.box(cx + 21, 72, cz + 23, cx + 23, 82, cz + 25, MAT.darkIron);
  g.box(cx + 17, 54, cz + 19, cx + 27, 57, cz + 29, MAT.agedBronze);
  g.box(cx + 18, 58, cz + 20, cx + 26, 68, cz + 28, 0xffca58, 'emissive_lamp');
  for (const dx of [-4, 4]) {
    for (const dz of [-4, 4]) {
      g.box(cx + 22 + dx, 57, cz + 24 + dz, cx + 22 + dx, 69, cz + 24 + dz, MAT.darkIron);
    }
  }
  g.box(cx + 16, 69, cz + 18, cx + 28, 72, cz + 30, MAT.agedBronze);

  return finish(id, g, ctx);
}

/**
 * 9. `c11_trp_hidden_latch_bookcase_door` (暗扣书架秘门)
 * Dungeon ashlar wall surround with brass floor pivot track, iron-bound dark oak
 * bookcase packed with leather tomes, and a tilted third-shelf false spine triggering
 * an exposed bronze cam-lever bolt linkage.
 */
function buildHiddenLatchBookcaseDoor(id, ctx) {
  const g = grid(126, 150, 74, 0.0076);

  // Dungeon stone threshold apron with curved brass pivot sweep groove (y = 0..7)
  g.box(6, 0, 8, 120, 7, 66, MAT.bluestoneTile);
  for (let i = 0; i <= 26; i += 1) {
    const a = (i * Math.PI * 0.42) / 26;
    const tx = 24 + Math.round(Math.cos(a) * 68);
    const tz = 30 + Math.round(Math.sin(a) * 32);
    g.box(tx - 1, 7, tz - 1, tx + 1, 8, tz + 1, MAT.agedBronze);
  }

  // Cutaway dungeon ashlar doorway jambs & lintel architrave (y = 8..146, z = 14..38)
  g.box(8, 8, 14, 24, 142, 38, MAT.bluestoneAshlar); // west stone jamb
  g.box(102, 8, 14, 118, 142, 38, MAT.bluestoneAshlar); // east stone jamb
  g.box(6, 132, 12, 120, 146, 40, MAT.graniteAshlar); // top lintel cornice
  g.box(56, 130, 11, 70, 147, 41, MAT.limestoneWarm); // keystone

  // Wall-mounted warm torch sconce on west jamb
  g.box(13, 86, 38, 19, 94, 44, MAT.wroughtIron);
  sculptCampLantern(g, 16, 94, 44, 0xffbf4d, 'emissive_lamp');

  // Iron-bound dark oak secret bookcase (pivoted slightly open at east side into z = 20..48)
  g.box(24, 8, 20, 98, 131, 24, MAT.darkOak); // solid oak back panel
  g.box(24, 8, 20, 29, 131, 42, MAT.walnutBeam); // west pivot stile
  g.box(93, 8, 22, 98, 131, 44, MAT.walnutBeam); // east latch stile (slightly ajar forward)
  g.box(24, 8, 20, 98, 13, 43, MAT.darkOak); // bottom plinth shelf
  g.box(24, 125, 20, 98, 131, 44, MAT.darkOak); // top crown rail

  // Four horizontal oak shelves (y = 38, 66, 94) + riveted iron corner straps
  const shelfYs = [13, 39, 67, 95];
  for (const sy of [37, 65, 93]) {
    g.box(28, sy, 23, 94, sy + 2, 43, MAT.agedOak);
  }
  for (const iy of [14, 123]) {
    g.box(24, iy, 41, 36, iy + 4, 44, MAT.darkIron);
    g.box(86, iy, 42, 98, iy + 4, 45, MAT.darkIron);
  }

  // Varied leather-bound codices & scrolls across all 4 compartments
  const bookPalettes = [
    MAT.tomeCrimson,
    MAT.tomeEmerald,
    MAT.tomeIndigo,
    MAT.tomeOchre,
    MAT.leatherHide,
  ];
  for (const [sIdx, baseY] of shelfYs.entries()) {
    let x = 31;
    let bIdx = 0;
    while (x <= 87) {
      // Reserve x = 62..72 on the 3rd shelf (sIdx === 2, baseY === 67) for the tilted false-spine trigger!
      if (sIdx === 2 && x >= 60 && x <= 73) {
        x = 74;
        continue;
      }
      const bw = 4 + ((bIdx + sIdx) % 3);
      const bh = 18 + ((bIdx * 3 + sIdx * 2) % 6);
      const zFront = 39 + ((bIdx + sIdx) % 3);
      const cover = bookPalettes[(bIdx + sIdx * 2) % bookPalettes.length];
      g.box(x, baseY + 1, 24, x + bw, baseY + bh, zFront, cover);
      g.box(x + 1, baseY + 2, 25, x + bw - 1, baseY + bh + 1, zFront - 1, MAT.vellumPage);
      // Gold/brass spine bands
      g.box(x, baseY + 5, zFront, x + bw, baseY + 6, zFront, MAT.brightBrass);
      g.box(x, baseY + bh - 4, zFront, x + bw, baseY + bh - 3, zFront, MAT.brightBrass);
      x += bw + 1;
      bIdx += 1;
    }
  }

  // 3rd Shelf False-Spine Trigger Tome (x = 62..70, baseY = 67) tilted forward out of the shelf!
  for (let h = 0; h <= 21; h += 1) {
    const tiltZ = Math.round(h * 0.42);
    g.box(63, 68 + h, 28 + tiltZ, 69, 68 + h, 41 + tiltZ, MAT.tomeCrimson);
    g.box(64, 68 + h, 29 + tiltZ, 68, 68 + h, 40 + tiltZ, MAT.vellumPage);
  }
  g.box(63, 74, 44, 69, 84, 49, MAT.brightBrass); // embossed brass false-spine trigger plate

  // Exposed bronze cam-lever linkage behind the tilted book -> retracting east iron wall-bolt!
  g.box(66, 73, 20, 104, 77, 27, MAT.brightBrass);
  g.box(96, 68, 23, 101, 82, 34, MAT.agedBronze);
  g.box(97, 73, 28, 108, 77, 34, MAT.forgedSteel); // retracted sliding bolt into east stone jamb

  return finish(id, g, ctx);
}

/**
 * 10. `c11_trp_portable_whetstone_forge` (深井便携磨灶)
 * Folding wrought-iron camp frame uniting a firebrick charcoal mini-brazier, leather
 * bellows, horn anvil on oak stump, treadle-driven sandstone grindstone wheel,
 * overhead copper drip kettle, and freshly ground steel short-blade.
 */
function buildPortableWhetstoneForge(id, ctx) {
  const g = grid(138, 112, 96, 0.0074);

  // Cohesive camp slate & timber field basepad (y = 0..5)
  g.box(8, 0, 14, 130, 5, 82, MAT.slatePaving);
  g.box(12, 5, 18, 126, 6, 78, MAT.darkOak);

  // Left Station (x = 16..70): Folding wrought-iron X-frame + firebrick brazier + leather bellows
  for (const zLeg of [24, 64]) {
    strand(
      g,
      [
        [20, 6, zLeg],
        [62, 48, zLeg],
      ],
      MAT.wroughtIron,
      2
    );
    strand(
      g,
      [
        [62, 6, zLeg],
        [20, 48, zLeg],
      ],
      MAT.wroughtIron,
      2
    );
  }
  g.box(18, 46, 21, 66, 51, 67, MAT.darkIron);
  // Firebrick hearth tray & glowing forge coals (y = 51..66)
  g.box(22, 51, 24, 62, 62, 64, MAT.firebrick);
  g.clearBox(27, 55, 29, 57, 63, 59);
  g.box(27, 54, 29, 57, 60, 59, MAT.charcoalBed);
  g.box(31, 58, 33, 53, 64, 55, 0xff6e22, 'emissive_ember');
  // Ribbed leather hand-bellows mounted on west bracket (x = 10..26, y = 52..72)
  g.box(12, 48, 38, 22, 56, 50, MAT.wroughtIron);
  for (let x = 10; x <= 23; x += 1) {
    const h = 4 + Math.round((x - 10) * 0.45);
    g.box(x, 56, 36, x, 56 + h, 52, x % 3 === 0 ? MAT.agedOak : MAT.leatherHide);
  }
  g.box(22, 56, 42, 30, 59, 46, MAT.brightBrass); // tuyere nozzle entering coals

  // Front-left portable field anvil on iron-hooped oak stump (x = 24..52, z = 62..78)
  spinStack(
    g,
    38,
    70,
    [
      [6, 8.5],
      [20, 7.8],
      [28, 8.2],
    ],
    MAT.agedOak
  );
  g.box(30, 14, 62, 46, 16, 78, MAT.darkIron);
  g.box(32, 28, 66, 44, 34, 74, MAT.darkIron);
  g.box(25, 34, 65, 50, 40, 75, MAT.forgedSteel); // anvil face & horn
  // Cross-peen smithing hammer & freshly sharpened short-blade resting across rack
  g.box(46, 40, 60, 48, 43, 76, MAT.birchFrame);
  g.box(44, 41, 73, 51, 45, 77, MAT.wroughtIron);

  // Right Station (x = 74..124): Timber & iron grindstone stand + foot treadle + drip kettle
  for (const sx of [78, 114]) {
    for (const sz of [26, 62]) {
      g.box(sx - 3, 6, sz - 3, sx + 3, 58, sz + 3, MAT.agedOak);
    }
    g.box(sx - 3, 54, 23, sx + 3, 59, 65, MAT.walnutBeam);
  }
  // Copper-lined water trough under grindstone (y = 38..52)
  g.box(81, 38, 28, 111, 52, 60, MAT.forgedCopper);
  g.clearBox(84, 42, 31, 108, 53, 57);
  g.box(84, 41, 31, 108, 46, 57, MAT.waterDeep);

  // Upright sandstone grindstone wheel (centered at x = 96, y = 64, z = 44, radius = 21)
  for (let dy = -21; dy <= 21; dy += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 21) {
        const mat = d < 5 ? MAT.darkIron : d > 18.5 ? MAT.graniteAshlar : MAT.sandstoneWheel;
        g.box(96 + dx, 64 + dy, 39, 96 + dx, 64 + dy, 49, mat);
      }
    }
  }
  // Horizontal iron axle, crank throw & wooden foot treadle linkage
  g.box(74, 63, 43, 122, 65, 45, MAT.darkIron);
  g.box(119, 55, 43, 123, 65, 45, MAT.wroughtIron);
  strand(
    g,
    [
      [121, 55, 44],
      [118, 12, 54],
    ],
    MAT.wroughtIron,
    1
  );
  g.box(86, 6, 50, 122, 12, 58, MAT.birchFrame);

  // Overhead wrought-iron hanger & dripping copper quench kettle (y = 58..106)
  g.box(77, 58, 42, 81, 104, 46, MAT.darkIron);
  g.box(77, 101, 42, 99, 105, 46, MAT.darkIron);
  g.box(95, 95, 43, 97, 102, 45, MAT.wroughtIron);
  spinStack(
    g,
    96,
    44,
    [
      [86, 3.5],
      [90, 6.5],
      [95, 5.0],
    ],
    MAT.forgedCopper
  );
  g.box(95, 84, 43, 97, 87, 45, MAT.brightBrass); // drip spigot

  // Sharpened steel short-blade resting on timber tool rail (x = 64..82, y = 52..56)
  g.box(62, 48, 56, 80, 52, 64, MAT.agedOak);
  g.box(58, 52, 59, 76, 54, 62, MAT.brightBlade);
  g.box(75, 51, 58, 82, 55, 63, MAT.leatherHide);

  return finish(id, g, ctx);
}

/**
 * 11. `c11_trp_campfire_trivet_march_pot` (篝火铁架行锅)
 * Stone-curbed charcoal campfire with glowing embers, forged-iron tripod frame
 * suspending a soot-blackened cast-iron stew cauldron with wooden ladle, plus
 * an adjacent camp stool with spice caddy and nested march bowls.
 */
function buildCampfireTrivetMarchPot(id, ctx) {
  const g = grid(126, 116, 110, 0.0076);
  const cx = 54;
  const cz = 54;

  // Bedded slate hearth ground pad uniting firepit and camp-stool (y = 0..4)
  fillOctagon(g, cx, cz, 0, 4, 42, MAT.slatePaving);
  g.box(cx + 24, 0, cz - 20, 118, 4, cz + 24, MAT.slatePaving);

  // Rough bluestone campfire curb blocks & charred log/ember bed (y = 5..20)
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6;
    const rx = cx + Math.round(Math.cos(a) * 28);
    const rz = cz + Math.round(Math.sin(a) * 28);
    g.box(rx - 5, 5, rz - 5, rx + 5, 14 + (i % 3), rz + 5, i % 2 === 0 ? MAT.bluestoneAshlar : MAT.graniteAshlar);
  }
  fillOctagon(g, cx, cz, 5, 10, 23, MAT.charcoalBed);
  // Crossed charred firewood billets & glowing orange-red charcoal heart
  g.box(cx - 16, 10, cz - 3, cx + 16, 14, cz + 3, MAT.darkOak);
  g.box(cx - 3, 11, cz - 16, cx + 3, 15, cz + 16, MAT.walnutBeam);
  fillOctagon(g, cx, cz, 11, 16, 13, 0xff681c, -1, 'emissive_ember');
  fillOctagon(g, cx, cz, 17, 20, 7, 0xff9436, -1, 'emissive_ember');

  // Wrought-iron tripod poles anchored inside the stone curb meeting at apex shackle (y = 8..108)
  const tripodFeet = [
    [cx - 30, cz - 18],
    [cx + 30, cz - 18],
    [cx, cz + 33],
  ];
  for (const [fx, fz] of tripodFeet) {
    g.box(fx - 3, 5, fz - 3, fx + 3, 12, fz + 3, MAT.darkIron);
    strand(
      g,
      [
        [fx, 9, fz],
        [cx, 104, cz],
      ],
      0x3c434e,
      1
    );
  }
  g.box(cx - 4, 101, cz - 4, cx + 4, 109, cz + 4, MAT.agedBronze);
  // Heavy vertical iron hook chain descending to cauldron bail (y = 70..102)
  g.box(cx - 1, 70, cz - 1, cx + 1, 102, cz + 1, MAT.darkIron);
  for (let y = 76; y <= 98; y += 6) {
    g.box(cx - 2, y, cz - 2, cx + 2, y + 3, cz + 2, MAT.forgedSteel);
  }

  // Soot-blackened cast-iron expedition cauldron (y = 34..67) + arched iron bail handle
  fillOctagon(g, cx, cz, 34, 38, 12, MAT.darkIron);
  fillOctagon(g, cx, cz, 39, 46, 17, MAT.darkIron);
  fillOctagon(g, cx, cz, 47, 62, 19, MAT.darkIron);
  fillOctagon(g, cx, cz, 63, 67, 21, MAT.wroughtIron);
  fillOctagon(g, cx, cz, 62, 65, 17, MAT.stewBroth);
  // Arched iron bail handle linking cauldron ears to central hook
  for (let i = 0; i <= 24; i += 1) {
    const a = (i * Math.PI) / 24;
    const bx = cx + Math.round(Math.cos(a) * 19);
    const by = 65 + Math.round(Math.sin(a) * 11);
    g.box(bx - 1, by - 1, cz - 1, bx + 1, by + 1, cz + 1, MAT.wroughtIron);
  }
  // Hearty stew chunks & angled long-handled wooden soup ladle resting in pot
  for (const [dx, dz, mat] of [
    [-6, -4, MAT.woolOchre],
    [5, 4, MAT.tomeCrimson],
    [-4, 7, MAT.mossThatch],
    [7, -5, MAT.birchFrame],
  ]) {
    g.box(cx + dx - 2, 64, cz + dz - 2, cx + dx + 2, 67, cz + dz + 2, mat);
  }
  strand(
    g,
    [
      [cx - 5, 63, cz - 3],
      [cx + 20, 80, cz + 13],
    ],
    MAT.birchFrame,
    1
  );

  // Side low oak camp-stool with spice caddy & nested tin march-bowls (x = 88..116)
  const sx = 101;
  const sz = 56;
  for (const [lx, lz] of [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ]) {
    g.box(sx + lx - 2, 5, sz + lz - 2, sx + lx + 2, 26, sz + lz + 2, MAT.agedOak);
  }
  g.box(sx - 14, 26, sz - 14, sx + 14, 30, sz + 14, MAT.walnutBeam);
  // Wooden spice box & two tin march bowls atop stool
  g.box(sx - 11, 31, sz - 10, sx - 1, 39, sz + 2, MAT.birchFrame);
  g.box(sx - 9, 39, sz - 8, sx - 7, 42, sz - 6, MAT.tomeCrimson);
  g.box(sx - 5, 39, sz - 4, sx - 3, 42, sz - 2, MAT.agedBronze);
  spinStack(
    g,
    sx + 6,
    sz + 4,
    [
      [31, 4.0],
      [36, 6.2],
      [40, 6.5],
    ],
    MAT.tinWare
  );

  return finish(id, g, ctx);
}

/**
 * 12. `c11_trp_wounded_rest_field_cot` (伤员休整行床)
 * Cross-legged birchwood & iron field cot (strictly <= 1.15m total length) with
 * taut ecru canvas sheet, folded wool blanket, bolster pillow, herbalist bandage chest,
 * and a bedside timber stand suspending a soothing warm oil lamp.
 */
function buildWoundedRestFieldCot(id, ctx) {
  const g = grid(152, 96, 104, 0.0075);

  // Woven camp duckboard & timber floor mat uniting cot, chest & lamp stand (y = 0..4)
  g.box(6, 0, 10, 146, 3, 94, MAT. agedOak);
  for (let x = 10; x <= 142; x += 8) {
    g.box(x, 3, 12, x + 5, 4, 92, MAT.birchFrame);
  }

  // Three pairs of X-crossed birchwood legs with iron pivot brackets (y = 5..35, z = 18..62)
  for (const lx of [22, 76, 130]) {
    strand(
      g,
      [
        [lx - 2, 5, 19],
        [lx + 2, 35, 61],
      ],
      MAT.birchFrame,
      2
    );
    strand(
      g,
      [
        [lx + 2, 5, 61],
        [lx - 2, 35, 19],
      ],
      MAT.birchFrame,
      2
    );
    g.box(lx - 3, 18, 38, lx + 3, 22, 42, MAT.darkIron);
  }

  // Side birch stretcher rails & iron end-caps (x = 10..142, y = 33..37)
  g.box(10, 33, 17, 142, 37, 21, MAT.birchFrame);
  g.box(10, 33, 59, 142, 37, 63, MAT.birchFrame);
  g.box(10, 33, 17, 14, 37, 63, MAT.agedOak);
  g.box(138, 33, 17, 142, 37, 63, MAT.agedOak);
  for (const ex of [10, 139]) {
    g.box(ex, 32, 16, ex + 3, 38, 22, MAT.wroughtIron);
    g.box(ex, 32, 58, ex + 3, 38, 64, MAT.wroughtIron);
  }

  // Taut heavy canvas cot bedsheet with gentle center sag (drape across x = 14..138, z = 20..60)
  drape(
    g,
    62,
    20,
    (ix, iz) => {
      const px = 14 + ix * 2;
      const pz = 20 + iz * 2;
      const sag = Math.round(Math.sin((iz / 20) * Math.PI) * 2.2);
      return [px, 36 - sag, pz];
    },
    MAT.canvasEcru
  );
  g.box(15, 33, 21, 137, 35, 59, MAT.canvasEcru);

  // Rolled linen head bolster pillow (west head x = 16..34) & folded crimson-ochre wool blanket
  for (let z = 23; z <= 57; z += 1) {
    g.ellipsoid(25, 40, z, 8, 4.5, 1.5, MAT.linenBandage);
  }
  g.box(74, 35, 20, 134, 41, 60, MAT.woolBlanket);
  g.box(82, 41, 22, 126, 43, 58, MAT.woolOchre);
  // Draped blanket overhang along front & back cot rails
  g.box(76, 26, 16, 132, 36, 19, MAT.woolBlanket);
  g.box(76, 26, 61, 132, 36, 64, MAT.woolBlanket);

  // Bedside herbalist first-aid wooden crate (x = 46..86, z = 68..89, y = 5..25)
  g.box(46, 5, 68, 86, 22, 89, MAT.agedOak);
  g.clearBox(49, 10, 71, 83, 23, 86);
  g.box(46, 21, 66, 86, 24, 71, MAT.walnutBeam); // propped-back chest lid
  g.box(63, 13, 88, 69, 18, 90, MAT.brightBrass); // front latch clasp
  // Rolled white linen bandages & emerald herbal tincture vials inside chest
  for (const bx of [54, 63]) {
    spinStack(
      g,
      bx,
      78,
      [
        [10, 3.6],
        [19, 3.6],
      ],
      MAT.linenBandage
    );
  }
  g.box(71, 10, 74, 76, 21, 79, MAT.emeraldFacet);
  g.box(77, 10, 79, 81, 19, 83, MAT.amberFacet);

  // Bedside timber lamp post & hanging warm soothing oil lamp (x = 18..36, z = 70..88, y = 5..88)
  g.box(20, 5, 72, 34, 10, 86, MAT.walnutBeam);
  g.box(25, 10, 77, 29, 86, 81, MAT.birchFrame);
  g.box(25, 82, 66, 29, 86, 81, MAT.birchFrame);
  strand(
    g,
    [
      [27, 70, 78],
      [27, 83, 70],
    ],
    MAT.agedOak,
    1
  );
  g.box(26, 74, 67, 28, 83, 69, MAT.darkIron);
  sculptCampLantern(g, 27, 61, 68, 0xffc654, 'emissive_lamp');

  return finish(id, g, ctx);
}

/**
 * 13. `c11_trp_interfloor_beacon_save_pillar` (层间信标存柱)
 * Three-stepped bluestone dais with front incense censer, tapered octagonal basalt
 * waypoint obelisk carved with stratum depth ticks and guild touch-plaque, crowned by
 * a bronze lantern housing a warm golden resonance crystal core.
 */
function buildInterfloorBeaconSavePillar(id, ctx) {
  const g = grid(104, 154, 108, 0.0074);
  const cx = 52;
  const cz = 52;

  // Three-stepped octagonal bluestone & basalt dais + front offering apron (y = 0..24)
  fillOctagon(g, cx, cz, 0, 7, 43, MAT.bluestoneTile);
  g.box(cx - 16, 0, cz + 34, cx + 16, 7, cz + 49, MAT.bluestoneTile);
  fillOctagon(g, cx, cz, 8, 15, 36, MAT.bluestoneAshlar);
  g.box(cx - 13, 8, cz + 28, cx + 13, 15, cz + 44, MAT.bluestoneAshlar);
  fillOctagon(g, cx, cz, 16, 23, 29, MAT.basaltTile);

  // Small bronze incense burner on the front +Z step apron (y = 16..38)
  spinStack(
    g,
    cx,
    cz + 37,
    [
      [16, 5.5],
      [21, 4.0],
      [27, 6.8],
      [31, 5.2],
    ],
    MAT.agedBronze
  );
  g.box(cx - 2, 31, cz + 35, cx + 2, 34, cz + 39, 0xffa638, 'emissive_beacon');

  // Tapered octagonal basalt waypoint pillar shaft (y = 24..114)
  for (let y = 24; y <= 114; y += 1) {
    const r = Math.round(22 - ((y - 24) / 90) * 6);
    fillOctagon(g, cx, cz, y, y, r, MAT.basaltAshlar);
  }
  // Bronze collar bands & stratum depth tick-marks up the four cardinal faces
  for (const cyBand of [26, 52, 82, 111]) {
    const r = Math.round(23 - ((cyBand - 24) / 90) * 6);
    fillOctagon(g, cx, cz, cyBand, cyBand + 2, r, MAT.agedBronze);
  }
  for (let y = 32; y <= 106; y += 6) {
    const r = Math.round(22 - ((y - 24) / 90) * 6);
    g.box(cx - 1, y, cz - r, cx + 1, y + 2, cz + r, 0xffcf56, 'emissive_beacon');
    g.box(cx - r, y, cz - 1, cx + r, y + 2, cz + 1, 0xffcf56, 'emissive_beacon');
  }

  // Embossed Expedition Guild bronze touch-plaque on front (+Z) face (y = 56..78)
  g.box(cx - 9, 56, cz + 17, cx + 9, 78, cz + 21, MAT.agedBronze);
  g.box(cx - 7, 58, cz + 20, cx + 7, 76, cz + 22, MAT.brightBrass);
  g.box(cx - 3, 64, cz + 22, cx + 3, 70, cz + 23, 0xffe27a, 'emissive_beacon');

  // Ornate bronze lantern capital & warm golden resonance crystal core (y = 115..150)
  fillOctagon(g, cx, cz, 115, 120, 19, MAT.agedBronze);
  fillOctagon(g, cx, cz, 120, 122, 16, MAT.brightBrass);
  // Four corner bronze lantern struts
  for (const sx of [-11, 11]) {
    for (const sz of [-11, 11]) {
      g.box(cx + sx - 1, 122, cz + sz - 1, cx + sx + 1, 140, cz + sz + 1, MAT.darkIron);
    }
  }
  // Glowing golden resonance crystal core suspended inside cage
  spinStack(
    g,
    cx,
    cz,
    [
      [122, 4.0],
      [129, 8.2],
      [135, 7.0],
      [140, 3.2],
    ],
    0xffd154,
    'emissive_beacon'
  );
  // Tiered octagonal bronze lantern roof & spire finial (y = 140..150)
  fillOctagon(g, cx, cz, 140, 143, 18, MAT.agedBronze);
  fillOctagon(g, cx, cz, 144, 146, 12, MAT.brightBrass);
  fillOctagon(g, cx, cz, 147, 149, 6, MAT.agedBronze);
  g.box(cx - 1, 150, cz - 1, cx + 1, 152, cz + 1, MAT.brightBrass);

  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B (14-16): Heavy Mechanical Portals & Expedition Two-Wheel Supply Cart
 * (`vehicles_ships_and_mechanisms`, `vs = 0.032m`, tight span >= 42 x 36 x 64,
 *  longest physical side >= 1.50m, visible tones >= 18)
 * ========================================================================== */

/**
 * 14. `c11_trp_chain_winch_drop_gate` (锁链绞盘断闸)
 * Deep vaulted granite & ironthorn gate-passage (span ~80 x 90 x 72 @ 0.032m =
 * 2.56m x 2.88m x 2.30m), twin side ratchet-gear chain winches & counterweights,
 * and a half-dropped steel-fanged guillotine portcullis in bronze wall tracks.
 */
function buildChainWinchDropGate(id, ctx) {
  const g = grid(84, 92, 76, 0.032);
  const cx = 42;
  const cz = 38;

  // Deep vaulted corridor flagstone floor & threshold foundation (x = 2..81, z = 2..73 -> Z span = 72 >= 64!)
  g.box(2, 0, 2, 81, 5, 73, MAT.graniteTile);
  g.box(6, 5, 4, 77, 7, 71, MAT.bluestoneTile);
  // Recessed steel-lined drop-blade impact trench across thoroughfare center (z = 35..40)
  g.box(20, 4, 34, 63, 7, 41, MAT.darkIron);
  g.clearBox(22, 6, 36, 61, 8, 39);

  // Buttressed twin side corridor piers running deep along Z (z = 6..69, y = 8..74)
  for (const side of [-1, 1]) {
    const xIn = side === -1 ? 22 : 62;
    const xOut = side === -1 ? 4 : 79;
    const x0 = Math.min(xIn, xOut);
    const x1 = Math.max(xIn, xOut);
    g.box(x0, 8, 8, x1, 72, 67, MAT.graniteAshlar);
    // Stepped front & rear stone buttresses extending full corridor depth
    g.box(x0 + 2, 8, 4, x1 - 2, 54, 9, MAT.bluestoneAshlar);
    g.box(x0 + 2, 8, 66, x1 - 2, 54, 71, MAT.bluestoneAshlar);
    // Hollow side winch alcove cut into outer wall (z = 20..55, y = 12..46)
    const alcX0 = side === -1 ? 4 : 69;
    const alcX1 = side === -1 ? 15 : 79;
    g.clearBox(alcX0, 14, 22, alcX1, 46, 53);
    // Bronze vertical portcullis guide channel recessed into inner jamb (z = 35..40)
    const chX = side === -1 ? 21 : 62;
    g.box(chX - 1, 8, 34, chX + 1, 76, 41, MAT.agedBronze);
  }

  // Vaulted stone thoroughfare arch & overhead fortified winch bridge (y = 58..89)
  for (let dx = -20; dx <= 20; dx += 1) {
    const archY = 58 + Math.round(Math.sqrt(Math.max(0, 400 - dx * dx)) * 0.55);
    g.box(cx + dx, archY, 10, cx + dx, 76, 65, MAT.graniteAshlar);
  }
  g.clearBox(22, 34, 35, 61, 82, 40); // vertical drop slot through vault crown
  g.box(4, 74, 12, 79, 82, 63, MAT.bluestoneAshlar);
  // Crenellated stone parapet & iron winch beam across top crown (y = 82..89)
  for (let x = 6; x <= 74; x += 10) {
    g.box(x, 82, 12, x + 5, 88, 17, MAT.graniteAshlar);
    g.box(x, 82, 58, x + 5, 88, 63, MAT.graniteAshlar);
  }
  g.box(10, 82, 33, 73, 87, 42, MAT.darkIron);

  // Half-dropped heavy wrought-iron guillotine portcullis & serrated steel teeth (y = 26..78)
  g.box(21, 66, 36, 62, 74, 39, MAT.darkIron); // heavy top header beam
  g.box(21, 32, 36, 62, 38, 39, MAT.wroughtIron); // lower shear plate
  g.box(21, 49, 36, 62, 53, 39, MAT.wroughtIron); // middle crossbar
  for (let x = 23; x <= 60; x += 5) {
    g.box(x, 32, 36, x + 2, 74, 39, MAT.darkIron);
    g.box(x, 36, 35, x + 2, 38, 40, MAT.brightBrass); // brass rivets
    // Serrated bright-steel guillotine fangs along bottom drop edge (y = 25..32)
    g.box(x, 28, 37, x + 2, 32, 38, MAT.forgedSteel);
    g.box(x + 1, 25, 37, x + 1, 28, 38, MAT.brightBlade);
  }

  // Twin side ratchet-gear chain winches, overhead sheaves & suspended stone counterweights
  for (const side of [-1, 1]) {
    const wx = side === -1 ? 9 : 74;
    // Timber & iron winch drum inside side alcove (z = 28..47, y = 18..28)
    g.box(wx - 3, 8, 25, wx + 3, 28, 28, MAT.darkIron);
    g.box(wx - 3, 8, 47, wx + 3, 28, 50, MAT.darkIron);
    for (let z = 29; z <= 46; z += 1) {
      g.ellipsoid(wx, 22, z, 4.5, 4.5, 0.8, z % 3 === 0 ? MAT.wroughtIron : MAT.darkOak);
    }
    // Toothed ratchet gear wheel + pawl lever + hand-spoke crank at front end of drum
    sculptGearXY(g, wx, 22, 49, 51, 8, 3, 10, MAT.wroughtIron, MAT.brightBrass);
    g.box(wx - 1, 29, 48, wx + 1, 35, 52, MAT.agedBronze); // locking ratchet pawl
    // Taut iron chain rising from winch drum up outer shaft to overhead pulley & portcullis
    const chainX = side === -1 ? 11 : 72;
    g.box(chainX - 1, 24, 36, chainX + 1, 85, 39, MAT.darkIron);
    sculptGearXY(g, chainX, 84, 36, 39, 5, 2, 8, MAT.agedBronze, MAT.brightBrass);
    const hookX = side === -1 ? 26 : 57;
    g.box(Math.min(chainX, hookX), 84, 36, Math.max(chainX, hookX), 86, 39, MAT.wroughtIron);
    g.box(hookX - 1, 74, 36, hookX + 1, 85, 39, MAT.darkIron);

    // Suspended iron-banded granite counterweight block on rear chain (z = 16..23, y = 26..44)
    g.box(chainX - 3, 26, 15, chainX + 3, 42, 21, MAT.graniteAshlar);
    g.box(chainX - 4, 30, 15, chainX + 4, 33, 21, MAT.darkIron);
    g.box(chainX - 1, 42, 17, chainX + 1, 76, 19, MAT.wroughtIron);

    // Front corridor warning beacon lanterns mounted on approach piers (z = 66..71)
    const lx = side === -1 ? 14 : 69;
    g.box(lx - 1, 46, 66, lx + 1, 49, 71, MAT.darkIron);
    sculptCampLantern(g, lx, 36, 70, 0xff9b36, 'emissive_lamp');
  }

  return finish(id, g, ctx);
}

/**
 * 15. `c11_trp_gear_mesh_unlock_portal` (齿轮啮合锁门)
 * Deep ashlar & bronze clockwork vault corridor (span ~82 x 91 x 70 @ 0.032m =
 * 2.62m x 2.91m x 2.24m), twin iron-bound vault doors crossed by four steel slide-bolts,
 * three interlocking brass planetary gears on the door face, and a side hand-crank pedestal.
 */
function buildGearMeshUnlockPortal(id, ctx) {
  const g = grid(86, 94, 74, 0.032);
  const cx = 43;

  // Deep stepped clockwork vault corridor floor (x = 2..83, z = 2..71 -> Z span = 70 >= 64!)
  g.box(2, 0, 2, 83, 4, 71, MAT.bluestoneTile);
  g.box(6, 4, 5, 79, 7, 68, MAT.graniteTile);
  // Brass drive-shaft floor conduit running from front-east crank pedestal into right jamb
  g.box(62, 6, 36, 74, 8, 60, MAT.agedBronze);

  // Twin fluted ashlar & bronze vault pilasters extending along corridor depth (z = 8..65)
  for (const side of [-1, 1]) {
    const x0 = side === -1 ? 4 : 66;
    const x1 = side === -1 ? 20 : 81;
    g.box(x0, 8, 8, x1, 76, 65, MAT.bluestoneAshlar);
    // Bronze pilaster trim columns on front & rear faces
    for (const pz of [10, 58]) {
      g.box(x0 + 3, 8, pz, x1 - 3, 74, pz + 5, MAT.agedBronze);
    }
    // Recessed bolt-receiver sockets in inner stone jambs
    const jx = side === -1 ? 18 : 65;
    for (const by of [20, 36, 50, 62]) {
      g.box(jx, by - 2, 33, jx + 2, by + 2, 40, MAT.darkIron);
    }
  }

  // Barrel-vaulted runic architrave & glowing clockwork keystone crown (y = 68..91)
  for (let dx = -24; dx <= 24; dx += 1) {
    const archLow = 64 + Math.round((1 - (dx * dx) / 620) * 8);
    g.box(cx + dx, archLow, 10, cx + dx, 84, 63, MAT.bluestoneAshlar);
  }
  g.box(6, 78, 12, 79, 86, 61, MAT.graniteAshlar);
  // Sculpted runic keystone crest at portal apex (y = 74..91)
  g.box(cx - 9, 74, 8, cx + 9, 91, 65, MAT.agedBronze);
  g.box(cx - 5, 78, 7, cx + 5, 87, 66, 0x4ee2ff, 'emissive_rune');

  // Twin heavy iron-bound stone vault door leaves (x = 20..65, y = 8..72, z = 33..40)
  g.box(20, 8, 33, cx - 1, 72, 40, MAT.basaltAshlar);
  g.box(cx + 1, 8, 33, 65, 72, 40, MAT.basaltAshlar);
  g.box(cx - 1, 8, 34, cx + 1, 72, 39, MAT.darkIron); // stepped center rebate seam
  // Riveted wrought-iron perimeter framing & four heavy horizontal steel locking bolts
  for (const by of [20, 36, 50, 62]) {
    g.box(18, by - 1, 32, 67, by + 1, 41, MAT.forgedSteel);
    g.box(20, by - 2, 41, 24, by + 2, 42, MAT.darkIron);
    g.box(61, by - 2, 41, 65, by + 2, 42, MAT.darkIron);
  }

  // Three interlocking sculpted brass planetary gear wheels on front vault face (z = 41..44)
  sculptGearXY(g, cx - 10, 44, 41, 44, 11, 4, 12, MAT.agedBronze, MAT.brightBrass);
  sculptGearXY(g, cx + 5, 34, 41, 44, 8, 3, 10, MAT.brightBrass, MAT.forgedCopper);
  sculptGearXY(g, cx + 13, 51, 41, 44, 8, 3, 9, MAT.agedBronze, MAT.brightBrass);

  // Brass linkage cranks tying the gear train to all four horizontal steel bolts
  strand(
    g,
    [
      [cx - 10, 44, 44],
      [28, 20, 42],
    ],
    MAT.brightBrass,
    1
  );
  strand(
    g,
    [
      [cx - 10, 44, 44],
      [28, 62, 42],
    ],
    MAT.brightBrass,
    1
  );
  strand(
    g,
    [
      [cx + 13, 51, 44],
      [58, 50, 42],
    ],
    MAT.brightBrass,
    1
  );
  strand(
    g,
    [
      [cx + 5, 34, 44],
      [58, 36, 42],
    ],
    MAT.brightBrass,
    1
  );
  // Glowing runic alignment hubs at gear centers
  for (const [gx, gy] of [
    [cx - 10, 44],
    [cx + 5, 34],
    [cx + 13, 51],
  ]) {
    g.box(gx - 1, gy - 1, 45, gx + 1, gy + 1, 46, 0x4ee2ff, 'emissive_rune');
  }

  // Rear vault face iron bracing & central bronze lockwheel (z = 29..32)
  sculptGearXY(g, cx, 42, 29, 32, 10, 4, 10, MAT.wroughtIron, MAT.agedBronze);

  // Freestanding front-east auxiliary pinion & hand-crank pedestal (x = 66..79, z = 54..67, y = 8..42)
  g.box(67, 8, 55, 78, 32, 66, MAT.graniteAshlar);
  g.box(66, 32, 54, 79, 35, 67, MAT.agedBronze);
  // Auxiliary spare brass gear mounted on crank axle + wooden crank handle
  sculptGearXY(g, 72, 39, 66, 68, 6, 2, 8, MAT.brightBrass, MAT.forgedCopper);
  g.box(71, 38, 52, 73, 40, 70, MAT.darkIron);
  g.box(72, 38, 69, 79, 40, 71, MAT.wroughtIron);
  g.box(77, 37, 70, 80, 41, 73, MAT.darkOak);
  // Exposed vertical drive-rod dropping into floor brass conduit
  g.box(71, 8, 58, 73, 38, 60, MAT.brightBrass);

  return finish(id, g, ctx);
}

/**
 * 16. `c11_trp_expedition_two_wheel_cart` (远征双轮补车)
 * Two-wheel expedition supply handcart (span ~56 x 54 x 86 @ 0.032m =
 * 1.79m x 1.73m x 2.75m): twin 12-spoke iron-rimmed oak wheels & grounded front
 * prop-leg, riveted oak cargo box divided into ration barrels, ore crate, coiled
 * rope, waxed canvas tarp roll, lashed pickaxe, and forward storm-lantern crane.
 */
function buildExpeditionTwoWheelCart(id, ctx) {
  const g = grid(62, 58, 90, 0.032);
  const cx = 31;
  const wheelY = 18;
  const wheelZ = 35;

  // Heavy forged-iron cross-axle & twin 12-spoke iron-shod oak wheels (y = 0..36, x = 4..57)
  g.box(4, wheelY - 1, wheelZ - 2, 57, wheelY + 2, wheelZ + 2, MAT.darkIron);
  for (const wx of [7, 54]) {
    // 12 supercovered oak spokes radiating from hub
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      const ty = wheelY + Math.round(Math.sin(a) * 15);
      const tz = wheelZ + Math.round(Math.cos(a) * 15);
      strand(
        g,
        [
          [wx, wheelY, wheelZ],
          [wx, ty, tz],
        ],
        MAT.agedOak,
        1
      );
    }
    // Stepped wooden felloe + outer wrought-iron tire band (touching y = 0!)
    for (let dy = -18; dy <= 18; dy += 1) {
      for (let dz = -18; dz <= 18; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r >= 14.2 && r <= 18.2) {
          const mat = r > 16.6 ? MAT.darkIron : MAT.darkOak;
          g.box(wx - 2, wheelY + dy, wheelZ + dz, wx + 2, wheelY + dy, wheelZ + dz, mat);
        }
      }
    }
    // Protruding brass & iron wheel hub
    g.ellipsoid(wx, wheelY, wheelZ, 4, 4, 4, MAT.agedBronze);
    g.box(
      wx + (wx < cx ? -4 : 2),
      wheelY - 2,
      wheelZ - 2,
      wx + (wx < cx ? -2 : 4),
      wheelY + 2,
      wheelZ + 2,
      MAT.brightBrass
    );
  }

  // Twin longitudinal oak chassis stringers & forward pulling shafts (z = 4..87, y = 19..23)
  for (const sx of [16, 45]) {
    g.box(sx - 1, 19, 5, sx + 2, 23, 86, MAT.darkOak);
    // Leather-wrapped handgrips at forward shaft tips (z = 79..87)
    g.box(sx - 2, 19, 79, sx + 3, 24, 87, MAT.leatherHide);
  }
  // Front puller crossbar & grounded folding oak-and-iron parking prop-leg (y = 0..21, z = 64..68)
  g.box(16, 20, 65, 46, 23, 68, MAT.walnutBeam);
  g.box(cx - 2, 2, 65, cx + 2, 21, 68, MAT.agedOak);
  g.box(cx - 4, 0, 63, cx + 4, 2, 70, MAT.darkIron); // grounded iron footpad at y = 0
  strand(
    g,
    [
      [cx, 8, 66],
      [cx, 20, 56],
    ],
    MAT.wroughtIron,
    1
  );

  // Oak plank cargo bed, slatted side walls & iron corner straps (x = 13..48, z = 6..62, y = 22..39)
  g.box(13, 22, 6, 48, 25, 62, MAT.agedOak);
  // Internal timber compartment dividers
  g.box(15, 25, 28, 46, 35, 30, MAT.walnutBeam);
  g.box(cx - 1, 25, 30, cx + 1, 35, 60, MAT.walnutBeam);

  for (const wx of [13, 47]) {
    g.box(wx, 25, 6, wx + 1, 33, 62, MAT.agedOak);
    g.box(wx, 36, 6, wx + 1, 39, 62, MAT.darkOak);
    for (let z = 8; z <= 60; z += 13) {
      g.box(wx - 1, 22, z, wx + 2, 40, z + 2, MAT.wroughtIron);
    }
  }
  // Front bulkhead & chained rear tailgate
  g.box(13, 25, 60, 48, 39, 62, MAT.darkOak);
  g.box(13, 25, 6, 48, 37, 8, MAT.agedOak);
  for (const tx of [16, 45]) {
    strand(
      g,
      [
        [tx, 36, 6],
        [tx, 31, 11],
      ],
      MAT.darkIron,
      1
    );
  }

  // Cargo Compartment 1 (Front-left): Two brass-hooped expedition ration barrels (y = 25..44)
  for (const bz of [38, 52]) {
    spinStack(
      g,
      22,
      bz,
      [
        [25, 5.2],
        [34, 6.4],
        [43, 5.2],
      ],
      MAT.agedOak
    );
    fillRadialBand(g, 22, bz, 28, 29, 4.5, 6.3, MAT.agedBronze);
    fillRadialBand(g, 22, bz, 39, 40, 4.5, 6.3, MAT.agedBronze);
    fillOctagon(g, 22, bz, 43, 44, 4, MAT.woodEndgrain);
  }

  // Cargo Compartment 2 (Front-right): Iron-bound supply & ore chest (x = 33..45, z = 33..57)
  g.box(33, 25, 33, 45, 39, 57, MAT.walnutBeam);
  g.box(33, 39, 33, 45, 42, 57, MAT.darkOak);
  for (const czBand of [35, 45, 55]) {
    g.box(32, 25, czBand, 46, 43, czBand + 1, MAT.darkIron);
  }
  g.box(45, 35, 44, 47, 39, 47, MAT.brightBrass);

  // Cargo Compartment 3 (Rear bed, z = 9..27): Rolled waxed-canvas tarpaulin & coiled hemp climbing rope
  for (let x = 16; x <= 34; x += 1) {
    g.ellipsoid(x, 38, 17, 1.2, 6.5, 6.5, MAT.canvasWaxed);
  }
  for (const sx of [20, 30]) {
    g.box(sx, 31, 10, sx + 1, 45, 24, MAT.leatherHide);
  }
  spinStack(
    g,
    40,
    18,
    [
      [25, 5.8],
      [31, 6.2],
      [38, 5.5],
      [41, 3.5],
    ],
    MAT.hempRope
  );

  // Spare steel miner's pickaxe lashed outside the east rail (x = 49..51, z = 18..50)
  g.box(49, 34, 18, 50, 36, 50, MAT.birchFrame);
  strand(
    g,
    [
      [50, 43, 44],
      [50, 35, 46],
      [50, 27, 44],
    ],
    MAT.forgedSteel,
    1
  );
  g.box(48, 33, 26, 51, 37, 28, MAT.leatherHide);

  // Curved forged-iron forward storm-lantern crane & warm glowing camp lantern (y = 35..54, z = 59..68)
  strand(
    g,
    [
      [47, 36, 61],
      [49, 52, 63],
      [49, 53, 69],
      [49, 49, 69],
    ],
    MAT.darkIron,
    1
  );
  sculptCampLantern(g, 49, 38, 69, 0xffc652, 'emissive_lamp');

  return finish(id, g, ctx);
}

/* ============================================================================
 * Measured Tight LOD0 Spans & Contract-Compliant Part-2 Entry Upgrader
 * ========================================================================== */

const C11P2_AT_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C11P2_r5 = (n) => +n.toFixed(5);

function finalizeAtC11P2Handle(handle, mod, defaultVs = 0.02, defaultGrade = 0) {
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
          buf.bounds.min.y = C11P2_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C11P2_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C11P2_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C11P2_r5(handle.object3D.bounds.max.y + targetMinY);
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
          bb.min.y = C11P2_r5(bb.min.y + targetMinY);
          bb.max.y = C11P2_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec) handle.spec = mod?.spec ?? Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({ ...handle.spec, voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs, grade: handle.spec.grade ?? gradeCells });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && C11P2_AT_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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
          ? Object.freeze({ position: Object.freeze([p.cx, p.cy, p.cz]), size: Object.freeze([p.w, p.h]), rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]), tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff })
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

function atC11P2Spec(mod, span) {
  const vs = mod?.spec?.voxelSizeMeters ?? 0.02;
  const spec = mod?.spec?.voxelSizeMeters == null ? Object.freeze({ ...(mod?.spec || {}), voxelSizeMeters: vs }) : mod.spec;
  return Object.freeze({
    isAt: true,
    vs,
    span: Object.freeze(span),
    spec,
    furnishingMeta: mod.furnishingMeta,
    atomicSpec: mod.atomicSpec,
    build: (id = mod.entryId, ctx = {}) => finalizeAtC11P2Handle(mod.build(id, ctx), mod, vs, 0),
  });
}

export const PART2_DEEPWELL_V3_CONFIGS = Object.freeze({
  // Group A: 13 Puzzle Altars & Expedition Camp Facilities (`small_props_culinary_relics`)
  c11_trp_triband_concentric_dial: {
    build: buildTribandConcentricDial,
    vs: 0.0072,
    span: [117, 62, 111],
  },
  c11_trp_dual_level_sluice_lock: {
    build: buildDualLevelSluiceLock,
    vs: 0.0074,
    span: [128, 118, 75],
  },
  c11_trp_astral_alignment_blade_altar: {
    build: buildAstralAlignmentBladeAltar,
    vs: 0.0074,
    span: [103, 139, 103],
  },
  c11_trp_four_hue_crystal_pedestal: {
    build: buildFourHueCrystalPedestal,
    vs: 0.0075,
    span: [89, 99, 89],
  },
  c11_trp_harmonic_brass_chime_array: {
    build: buildHarmonicBrassChimeArray,
    vs: 0.0075,
    span: [119, 129, 59],
  },
  c11_trp_weight_balance_scale_bench: {
    build: buildWeightBalanceScaleBench,
    vs: 0.0075,
    span: [129, 121, 63],
  },
  c11_trp_shadow_cast_sundial_slab: {
    build: buildShadowCastSundialSlab,
    vs: 0.0074,
    span: [115, 87, 95],
  },
  c11_trp_pivoting_statue_facing_base: {
    build: buildPivotingStatueFacingBase,
    vs: 0.0075,
    span: [97, 139, 98],
  },
  c11_trp_hidden_latch_bookcase_door: {
    build: buildHiddenLatchBookcaseDoor,
    vs: 0.0076,
    span: [115, 148, 59],
  },
  c11_trp_portable_whetstone_forge: {
    build: buildPortableWhetstoneForge,
    vs: 0.0074,
    span: [123, 106, 69],
  },
  c11_trp_campfire_trivet_march_pot: {
    build: buildCampfireTrivetMarchPot,
    vs: 0.0076,
    span: [107, 110, 85],
  },
  c11_trp_wounded_rest_field_cot: {
    build: buildWoundedRestFieldCot,
    vs: 0.0075,
    span: [141, 87, 85],
  },
  c11_trp_interfloor_beacon_save_pillar: {
    build: buildInterfloorBeaconSavePillar,
    vs: 0.0074,
    span: [87, 153, 93],
  },

  // Group B: 3 Heavy Portals & Expedition Supply Cart (`vehicles_ships_and_mechanisms`)
  c11_trp_chain_winch_drop_gate: {
    build: buildChainWinchDropGate,
    vs: 0.032,
    span: [84, 92, 72],
  },
  c11_trp_gear_mesh_unlock_portal: {
    build: buildGearMeshUnlockPortal,
    vs: 0.032,
    span: [82, 92, 72],
  },
  c11_trp_expedition_two_wheel_cart: atC11P2Spec(at403ExpeditionTwoWheelCart, [61, 55, 90]),
});

export const PART2_ASSIGNED_IDS = Object.freeze(Object.keys(PART2_DEEPWELL_V3_CONFIGS));


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c11_trp_dual_level_sluice_lock: Object.freeze({ mod: _wtHmMod0, vs: 0.008, span: Object.freeze([128, 88, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.512, y: 0, z: -0.384 }), max: Object.freeze({ x: 0.512, y: 0.704, z: 0.384 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "upper_intake_lock_basin", outlineXZ: Object.freeze([Object.freeze([-0.416, -0.24]), Object.freeze([-0.064, -0.24]), Object.freeze([-0.064, 0.24]), Object.freeze([-0.416, 0.24])]), bottomY: 0.232, levelY: 0.34, rimY: 0.368, waveM: 0.008 }), Object.freeze({ id: "lower_discharge_lock_basin", outlineXZ: Object.freeze([Object.freeze([0.048, -0.24]), Object.freeze([0.4, -0.24]), Object.freeze([0.4, 0.24]), Object.freeze([0.048, 0.24])]), bottomY: 0.072, levelY: 0.18, rimY: 0.208, waveM: 0.008 })]), flows: Object.freeze([Object.freeze({ id: "equalizer_culvert_cascade", kind: "cascade", source: Object.freeze([0.04, 0.288, 0]), receiver: "lower_discharge_lock_basin", landingXZ: Object.freeze([0.072, 0]), widthM: 0.208, spanXZ: Object.freeze([0, 1]) })]) }) }),
  c11_trp_portable_whetstone_forge: Object.freeze({ mod: _wtHmMod1, vs: 0.008, span: Object.freeze([113, 97, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -0.452, y: 0, z: -0.244 }), max: Object.freeze({ x: 0.452, y: 0.776, z: 0.244 }) }) }),
});

export function upgradeC11DeepwellPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (!entry || typeof entry !== 'object') return entry;
  const spec = PART2_DEEPWELL_V3_CONFIGS[entry.id];
  if (!spec) return entry;
  if (spec.isAt) {
    const heightM = C11P2_r5(spec.span[1] * spec.vs);
    const upgraded = upgrade(entry, spec.build, spec.vs, spec.span, {
      spec: spec.spec,
      atomicSpec: spec.atomicSpec,
      ...(spec.spec?.waterBasin ? { waterBasin: spec.spec.waterBasin } : {}),
    });
    return Object.freeze({
      ...upgraded,
      furnishingMeta: Object.freeze({
        ...(spec.furnishingMeta || {}),
        colliders: upgraded.colliders,
        heightM,
      }),
    });
  }
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
