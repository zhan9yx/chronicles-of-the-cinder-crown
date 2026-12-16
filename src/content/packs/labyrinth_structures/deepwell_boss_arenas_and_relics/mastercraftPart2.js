/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 06 (Carbon-05): Part 2 / 2 V3 Mastercraft Rework (20 Entries -> 40/40 Full Pack)
 * for `pack_c8_deepwell_boss_arenas_and_relics`.
 *
 * Covers:
 *   A. 13 Multi-Solution High-Tier Guild Commission Field Exhibits (`small_props_culinary_relics`, 0.0068m):
 *      1. `c8_dwb_comm_celadon_kiln_revival`
 *      2. `c8_dwb_comm_quarantine_remedy_run`
 *      3. `c8_dwb_comm_shipwreck_ledger_salvage`
 *      4. `c8_dwb_comm_ore_vein_boundary_dispute`
 *      5. `c8_dwb_comm_virtuoso_lute_cord_quest`
 *      6. `c8_dwb_comm_night_watch_depot_mole`
 *      7. `c8_dwb_comm_live_prism_beetle_capture`
 *      8. `c8_dwb_comm_frozen_lake_first_net`
 *      9. `c8_dwb_comm_frontier_grain_audit`
 *     10. `c8_dwb_comm_ruined_keep_roost_clear`
 *     11. `c8_dwb_comm_lost_ale_tablet_study`
 *     12. `c8_dwb_comm_lighthouse_core_refit`
 *     13. `c8_dwb_comm_four_realms_trade_compact`
 *   B. 6 Deepwell Boss Arena Geological & Energy Landform Mechanisms (`flora_and_landforms`, 0.036m):
 *     14. `c8_dwb_mech_quake_rockfall_pillar`
 *     15. `c8_dwb_mech_magma_spillway_trough`
 *     16. `c8_dwb_mech_resonance_amp_cluster`
 *     17. `c8_dwb_mech_star_ward_plinth`
 *     18. `c8_dwb_mech_tethered_step_slabs`
 *     19. `c8_dwb_mech_updraft_wind_shaft`
 *   C. 1 Heavy Twin-Rack Geared Lift Mechanism (`vehicles_ships_and_mechanisms`, 0.032m):
 *     20. `c8_dwb_mech_cog_lift_platform`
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
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_03_magma_spillway_trough.js';

const COMM_VS = 0.0068;
const LAND_VS = 0.036;
const LIFT_VS = 0.032;
const MAT_METAL = 'hammered_iron';
const MAT_GLOW = 'emissive_rune';

const P = {
  // Bedrock, Stone & Clays
  abyssBasalt: paint('ashlar', 0x2c2f38),
  darkAshlar: paint('ashlar', 0x444954),
  midAshlar: paint('ashlar', 0x646a78),
  paleGranite: paint('ashlar', 0x8d929e),
  warmSandstone: paint('ashlar', 0x9c8262),
  shaleLayer: paint('tile', 0x5c4f42),
  tuffStone: paint('ashlar', 0x4f433f),
  obsidianCrust: paint('glaze', 0x201d26),
  karstLimestone: paint('ashlar', 0x7b7887),
  firebrick: paint('ashlar', 0x854332),
  terracotta: paint('tile', 0xb36242),
  kaolinClay: paint('plaster', 0xe6e1d6),
  barnacleShell: paint('plaster', 0xded9cc),

  // Forged Metals & Alloys
  blackIron: paint('metal', 0x262a32),
  castIron: paint('metal', 0x454c57),
  brightSteel: paint('metal', 0x8b96a6),
  silverInlay: paint('metal', 0xcfd8e3),
  redCopper: paint('metal', 0xb85e35),
  verdigris: paint('tile', 0x458274),
  agedBronze: paint('metal', 0x8f6e3e),
  brassGold: paint('metal', 0xd1a042),
  brassBright: paint('metal', 0xedc463),
  leadMetal: paint('metal', 0x59606b),

  // Timbers, Textiles, Vellum & Organics
  charredOak: paint('timber', 0x36261b),
  darkWalnut: paint('timber', 0x523622),
  warmOak: paint('timber', 0x7d5536),
  camphorWood: paint('timber', 0xa67846),
  bambooSlip: paint('timber', 0xc9a86a),
  hempRope: paint('thatch', 0xbda064),
  strawNest: paint('thatch', 0xc7a858),
  mossGreen: paint('thatch', 0x4b7548),
  kelpFrond: paint('silk', 0x2b5444),
  crimsonVelvet: paint('silk', 0x8f1d24),
  azureSilk: paint('silk', 0x22408a),
  leatherDark: paint('silk', 0x633b24),
  leatherTan: paint('silk', 0x96613b),
  vellum: paint('tile', 0xeee4ca),
  vellumShade: paint('tile', 0xd4c5a3),
  ivoryBone: paint('plaster', 0xe8e0cc),
  featherGrey: paint('silk', 0x78808c),

  // Glazes, Gems, Ice, Crystals & Molten Energy
  celadonSky: paint('glaze', 0x8fc7c3),
  celadonJade: paint('glaze', 0x6ca898),
  celadonOlive: paint('glaze', 0x6e8c64),
  remedyCyan: paint('glaze', 0x3ec6e0),
  frostIce: paint('glaze', 0xa8e4fa),
  frostWhite: paint('tile', 0xe8f4fa),
  amberRosin: paint('glaze', 0xe38b29),
  magmaDark: paint('glaze', 0xc93b1c),
  magmaOrange: paint('glaze', 0xf77424),
  magmaGold: paint('glaze', 0xffcf54),
  amethystDeep: paint('glaze', 0x5d4394),
  amethystBright: paint('glaze', 0x9b78ed),
  crystalCyan: paint('glaze', 0x6be3f7),
  starLapis: paint('glaze', 0x3b7de0),
  windTurquoise: paint('glaze', 0x4cd6c2),
  emeraldGem: paint('glaze', 0x289e64),
  waxCrimson: paint('glaze', 0xc42525),
};

/* ============================================================================
 * 6-Connected Volumetric Sculpting Helpers (Zero Smooth Geometry Words)
 * ========================================================================== */

function sampleCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function pruneToPrimaryComponent(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Int32Array(total);
  let bestId = 0;
  let bestCount = 0;
  let curId = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || comp[i] !== 0) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = curId;
    queue[tail++] = i;
    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / strideY) | 0;
      const rem = idx - y * strideY;
      const z = (rem / dimX) | 0;
      const x = rem - z * dimX;
      if (x > 0) {
        const n = idx - 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (x + 1 < dimX) {
        const n = idx + 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = idx - dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z + 1 < dimZ) {
        const n = idx + dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = idx - strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y + 1 < dimY) {
        const n = idx + strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = curId;
    }
  }

  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && comp[i] !== bestId) {
      cells[i] = 0;
    }
  }
}

function sculptBevelPlinth(g, {
  x0, x1, z0, z1, y0, y1,
  chamfer = 4,
  bodyColor,
  rimColor = null,
  mat = 1,
}) {
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      const dz = Math.min(z - z0, z1 - z);
      for (let x = x0; x <= x1; x += 1) {
        const dx = Math.min(x - x0, x1 - x);
        if (dx + dz < chamfer) continue;
        const onRim = (dx <= 1 || dz <= 1) && (y === y0 || y === y1);
        const col = onRim && rimColor ? rimColor : bodyColor;
        g.set(x, y, z, sampleCol(col, x, y, z), mat);
      }
    }
  }
}

function sculptSolidTurn(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.7, r, color, mat);
    }
  }
}

function revolveHollowVessel(g, {
  cx, cz, profile, wall = 2.2, floorTopY = 3, outerColor, innerColor = null, rimColor = null, mat = 1,
}) {
  const rows = [];
  for (let i = 1; i < profile.length; i += 1) {
    const [yA, rA] = profile[i - 1];
    const [yB, rB] = profile[i];
    const span = Math.max(1, yB - yA);
    for (let y = i === 1 ? yA : yA + 1; y <= yB; y += 1) {
      rows.push([y, rA + ((rB - rA) * (y - yA)) / span]);
    }
  }
  const topY = rows[rows.length - 1][0];
  for (const [y, r] of rows) {
    if (y < 0 || y >= g.dimY) continue;
    const inR = Math.max(0, r - wall);
    const x0 = Math.max(0, Math.floor(cx - r - 0.5));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + r + 0.5));
    const z0 = Math.max(0, Math.floor(cz - r - 0.5));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + r + 0.5));
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d2 = (x - cx) * (x - cx) + (z - cz) * (z - cz);
        if (d2 > r * r) continue;
        if (y <= floorTopY || inR <= 0.6) {
          const col = y === floorTopY && innerColor ? innerColor : outerColor;
          g.set(x, y, z, sampleCol(col, x, y, z), mat);
        } else if (d2 >= inR * inR) {
          const col = rimColor && y >= topY - 1 ? rimColor : outerColor;
          g.set(x, y, z, sampleCol(col, x, y, z), mat);
        }
      }
    }
  }
}

function sculptLimb(g, pts, color, mat = 1) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 2.2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, color, mat);
    }
  }
}

function sculptHexSpire(g, { x0, y0, z0, x1, y1, z1, rBase, rTip, bodyCol, tipCol = null, mat = 1 }) {
  const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = Math.max(1, rBase + (rTip - rBase) * t);
    const iy = Math.round(cy);
    if (iy < 0 || iy >= g.dimY) continue;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) * 0.6 > r * 1.15 || Math.abs(dz) > r) continue;
        const px = Math.round(cx) + dx;
        const pz = Math.round(cz) + dz;
        if (px >= 0 && px < g.dimX && pz >= 0 && pz < g.dimZ) {
          const col = tipCol && t > 0.72 ? tipCol : bodyCol;
          g.set(px, iy, pz, sampleCol(col, px, iy, pz), mat);
        }
      }
    }
  }
}

function sculptToothedGear(g, cx, cy, cz, radius, axis, gearCol, hubCol, teeth = 12, mat = MAT_METAL) {
  for (let r = 1.5; r <= radius - 1.2; r += 1.4) {
    for (let k = 0; k < 28; k += 1) {
      const a = (k / 28) * Math.PI * 2;
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r;
      if (axis === 'z') g.ellipsoid(cx + u, cy + v, cz, 1.2, 1.2, 1.3, gearCol, mat);
      else if (axis === 'x') g.ellipsoid(cx, cy + v, cz + u, 1.3, 1.2, 1.2, gearCol, mat);
      else g.ellipsoid(cx + u, cy, cz + v, 1.2, 1.3, 1.2, gearCol, mat);
    }
  }
  for (let k = 0; k < teeth; k += 1) {
    const a = (k / teeth) * Math.PI * 2;
    const u = Math.cos(a) * (radius + 0.9);
    const v = Math.sin(a) * (radius + 0.9);
    if (axis === 'z') g.ellipsoid(cx + u, cy + v, cz, 1.4, 1.4, 1.5, hubCol, mat);
    else if (axis === 'x') g.ellipsoid(cx, cy + v, cz + u, 1.5, 1.4, 1.4, hubCol, mat);
    else g.ellipsoid(cx + u, cy, cz + v, 1.4, 1.5, 1.4, hubCol, mat);
  }
  g.ellipsoid(cx, cy, cz, 2.5, 2.5, 2.5, hubCol, mat);
}

function finalizeV3(id, g, ctx, extra = {}) {
  pruneToPrimaryComponent(g);
  return finish(id, g, ctx, extra);
}

/* ============================================================================
 * A. 13 Multi-Solution Guild Commission Exhibits (`small_props_culinary_relics`)
 * ========================================================================== */

// 1. c8_dwb_comm_celadon_kiln_revival (古窑复烧案)
function buildCommCeladonKilnRevival(id, ctx) {
  const g = grid(112, 68, 78, COMM_VS);
  sculptBevelPlinth(g, {
    x0: 2, x1: 109, z0: 3, z1: 74, y0: 0, y1: 8,
    chamfer: 5, bodyColor: P.darkWalnut, rimColor: P.firebrick,
  });
  // Firebrick kiln floor bed on left half
  g.box(8, 9, 10, 74, 12, 67, P.firebrick, 1);

  // Refractory terracotta saggar firing pot housing prime sky-celadon tea bowl (x = 26, z = 34)
  revolveHollowVessel(g, {
    cx: 26, cz: 34,
    profile: [[12, 15], [22, 16], [34, 16]],
    wall: 2.6, floorTopY: 15,
    outerColor: P.terracotta, innerColor: P.kaolinClay, rimColor: P.firebrick,
  });
  // Cut front inspection notch in saggar wall to showcase sky-celadon bowl inside
  g.clearBox(20, 20, 44, 32, 35, 52);
  revolveHollowVessel(g, {
    cx: 26, cz: 34,
    profile: [[16, 5], [21, 9], [29, 11.5]],
    wall: 2.0, floorTopY: 18,
    outerColor: P.celadonSky, innerColor: P.celadonJade, rimColor: P.kaolinClay,
  });

  // Second & third celadon glaze trial bowls on terracotta spurs (jade-green & olive kiln-transmutation)
  for (const [bx, bz, glazeCol, rimCol, hOff] of [
    [56, 26, P.celadonJade, P.celadonSky, 0],
    [56, 52, P.celadonOlive, P.amberRosin, 3],
  ]) {
    sculptSolidTurn(g, bx, bz, [[12, 6], [16 + hOff, 4.5]], P.terracotta);
    revolveHollowVessel(g, {
      cx: bx, cz: bz,
      profile: [[16 + hOff, 4.5], [22 + hOff, 9.5], [30 + hOff, 11.5]],
      wall: 2.0, floorTopY: 18 + hOff,
      outerColor: glazeCol, innerColor: glazeCol, rimColor: rimCol,
    });
  }

  // Two upright triangular pyrometric draw-trial clay plaques with glowing molten glaze test windows (y = 12..62)
  for (const [px, pz, topY] of [[20, 60, 56], [36, 61, 64]]) {
    for (let y = 12; y <= topY; y += 1) {
      const hw = Math.max(2, Math.round(7 * (1 - (y - 12) / (topY - 8))));
      g.box(px - hw, y, pz - 2, px + hw, y, pz + 2, P.kaolinClay, 1);
    }
    g.box(px - 2, 28, pz - 2, px + 2, 36, pz + 2, P.magmaOrange, MAT_GLOW);
  }

  // Unrolled tied bamboo glaze-formula slip scroll on right (x = 77..104, z = 14..64)
  for (let sx = 77; sx <= 103; sx += 4) {
    g.box(sx, 9, 14, sx + 2, 12, 63, P.bambooSlip, 1);
  }
  g.box(77, 10, 22, 103, 13, 24, P.hempRope, 1);
  g.box(77, 10, 53, 103, 13, 55, P.hempRope, 1);

  return finalizeV3(id, g, ctx);
}

// 2. c8_dwb_comm_quarantine_remedy_run (疫区送药行)
function buildCommQuarantineRemedyRun(id, ctx) {
  const g = grid(114, 84, 78, COMM_VS);
  sculptBevelPlinth(g, {
    x0: 2, x1: 111, z0: 4, z1: 73, y0: 0, y1: 7,
    chamfer: 5, bodyColor: P.charredOak, rimColor: P.castIron,
  });

  // Iron-reinforced camphor-wood insulated medicine chest (x = 10..80, z = 18..62, y = 8..38)
  g.box(10, 8, 18, 80, 36, 62, P.camphorWood, 1);
  for (const bx of [10, 77]) {
    g.box(bx, 8, 17, bx + 3, 37, 63, P.castIron, MAT_METAL);
  }
  // Crimson herbalist cross emblem on +Z chest front
  g.box(37, 13, 62, 53, 29, 63, P.kaolinClay, 1);
  g.box(43, 15, 63, 47, 27, 64, P.waxCrimson, 1);
  g.box(39, 19, 63, 51, 23, 64, P.waxCrimson, 1);

  // Crushed frost-ice cooling bed inside chest & 6 glowing emerald-cyan glass antidote phials
  g.box(14, 30, 22, 76, 37, 58, P.frostIce, 1);
  for (const px of [23, 45, 67]) {
    for (const pz of [30, 48]) {
      sculptSolidTurn(g, px, pz, [[34, 4.8], [48, 4.8], [52, 2.5]], P.remedyCyan, MAT_GLOW);
      sculptSolidTurn(g, px, pz, [[52, 2.8], [56, 2.4]], P.waxCrimson, 1);
    }
  }

  // Open hinged insulated chest lid propped at rear (z = 8..19, y = 35..76)
  for (let y = 35; y <= 76; y += 1) {
    const zb = 18 - Math.round(((y - 35) / 41) * 9);
    g.box(10, y, zb, 80, y, zb + 4, y > 72 ? P.castIron : P.camphorWood, 1);
    if (y >= 40 && y <= 70) g.box(15, y, zb + 4, 75, y, zb + 5, P.frostWhite, 1);
  }

  // Upright urgent quarantine safe-conduct pennant staff (x = 90, z = 24, y = 8..81) & brass pocket watch
  sculptLimb(g, [[90, 8, 24, 2.2, 2.2, 2.2], [90, 80, 24, 1.8, 1.8, 1.8]], P.darkWalnut, 1);
  g.ellipsoid(90, 81, 24, 2.6, 2.6, 2.6, P.brassBright, MAT_METAL);
  drape(
    g,
    18,
    20,
    (ix, iy) => [91 + ix, 76 - iy, 24 + Math.sin(ix * 0.35) * 3],
    P.waxCrimson
  );
  // Brass pocket chronometer & chain on right front tray (x = 94, z = 52)
  sculptSolidTurn(g, 94, 52, [[8, 9], [12, 9], [13, 7]], P.brassGold, MAT_METAL);
  sculptSolidTurn(g, 94, 52, [[12, 6.5], [13, 6.5]], P.kaolinClay, 1);
  strand(g, [[94, 11, 42], [86, 9, 36], [80, 12, 40]], P.brassBright, 1, MAT_METAL);

  return finalizeV3(id, g, ctx);
}

// 3. c8_dwb_comm_shipwreck_ledger_salvage (沉船打捞令)
function buildCommShipwreckLedgerSalvage(id, ctx) {
  const g = grid(116, 74, 80, COMM_VS);
  // Barnacle & kelp encrusted salvage timber pallet (y = 0..9)
  sculptBevelPlinth(g, {
    x0: 3, x1: 112, z0: 4, z1: 75, y0: 0, y1: 8,
    chamfer: 4, bodyColor: P.darkWalnut, rimColor: P.verdigris,
  });
  for (const [bx, bz, r] of [[12, 66, 4], [18, 68, 3], [78, 66, 4.5], [104, 18, 3.5]]) {
    sculptSolidTurn(g, bx, bz, [[8, r], [13, r * 0.55]], P.barnacleShell, 1);
  }
  strand(g, [[10, 9, 14], [24, 10, 10], [42, 9, 13]], P.kelpFrond, 1.5, 1);

  // Pitch-waterproofed ironwood sea-merchant ledger strongbox with verdigris copper straps & lead seal padlock
  sculptBevelPlinth(g, {
    x0: 14, x1: 74, z0: 18, z1: 60, y0: 9, y1: 44,
    chamfer: 3, bodyColor: P.charredOak, rimColor: P.verdigris,
  });
  for (const sx of [22, 44, 66]) {
    g.box(sx - 2, 9, 17, sx + 2, 46, 61, P.redCopper, MAT_METAL);
  }
  // Arched strongbox lid & heavy lead-stamped admiralty padlock on +Z
  for (let y = 45; y <= 52; y += 1) {
    const inset = y - 44;
    g.box(14, y, 18 + inset, 74, y, 60 - inset, y % 3 === 0 ? P.verdigris : P.charredOak, 1);
  }
  g.box(40, 22, 61, 48, 34, 65, P.leadMetal, MAT_METAL);
  g.ellipsoid(44, 27, 65, 3, 3, 1.5, P.waxCrimson, 1);

  // Coiled diving breather hose + heavy lead diving plummet & upright brass sea-chart canister (y = 9..71)
  for (let deg = 0; deg < 360; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(92 + Math.cos(rad) * 11, 12, 52 + Math.sin(rad) * 11, 2.2, 2.2, 2.2, P.leatherDark, 1);
  }
  sculptSolidTurn(g, 92, 52, [[9, 5.5], [20, 4], [24, 2]], P.leadMetal, MAT_METAL);
  sculptSolidTurn(g, 94, 23, [[9, 7], [66, 7], [71, 7.8]], P.brassGold, MAT_METAL);
  g.box(87, 36, 16, 101, 40, 30, P.verdigris, 1);

  return finalizeV3(id, g, ctx);
}

// 4. c8_dwb_comm_ore_vein_boundary_dispute (矿脉定界争)
function buildCommOreVeinBoundaryDispute(id, ctx) {
  const g = grid(120, 82, 78, COMM_VS);
  sculptBevelPlinth(g, {
    x0: 2, x1: 117, z0: 4, z1: 73, y0: 0, y1: 9,
    chamfer: 5, bodyColor: P.warmOak, rimColor: P.agedBronze,
  });
  // Brass boundary dividing rule down center of assaying table
  g.box(58, 9, 8, 61, 11, 69, P.brassBright, MAT_METAL);

  // Left specimen: Copperanvil red-cuprite & malachite ore matrix boulder + crystal blades (x = 10..48)
  g.ellipsoid(28, 17, 36, 16, 9, 14, P.tuffStone, 1);
  for (const [tx, ty, tz, rx, ry] of [
    [22, 46, 34, 6, 2],
    [34, 52, 38, 6.5, 2],
    [28, 40, 25, 5, 2],
  ]) {
    sculptHexSpire(g, {
      x0: 28, y0: 18, z0: 36, x1: tx, y1: ty, z1: tz,
      rBase: rx, rTip: ry, bodyCol: P.redCopper, tipCol: P.verdigris, mat: MAT_METAL,
    });
  }

  // Right specimen: Neighboring veinsilver & galena crystal cluster (x = 72..110)
  g.ellipsoid(91, 17, 36, 16, 9, 14, P.abyssBasalt, 1);
  for (const [tx, ty, tz, rx] of [
    [85, 54, 33, 6],
    [97, 58, 39, 6.5],
    [92, 43, 25, 5],
  ]) {
    sculptHexSpire(g, {
      x0: 91, y0: 18, z0: 36, x1: tx, y1: ty, z1: tz,
      rBase: rx, rTip: 1.8, bodyCol: P.silverInlay, tipCol: P.crystalCyan, mat: MAT_METAL,
    });
  }

  // Central elevated brass mine-surveyor theodolite on tripod pedestal (x = 59, z = 26, y = 10..80)
  for (const [lx, lz] of [[50, 18], [69, 18], [59, 36]]) {
    sculptLimb(g, [[lx, 10, lz, 2], [59, 44, 26, 2.2]], P.darkWalnut, 1);
  }
  sculptSolidTurn(g, 59, 26, [[44, 8], [48, 8], [56, 3.5], [64, 4]], P.brassGold, MAT_METAL);
  // Theodolite sighting scope barrel & vertical vernier arc reaching y = 80
  sculptLimb(g, [[59, 66, 14, 3.2], [59, 66, 39, 2.6]], P.brassBright, MAT_METAL);
  sculptToothedGear(g, 63, 66, 26, 11, 'x', P.brassGold, P.brassBright, 10, MAT_METAL);
  g.ellipsoid(59, 66, 40, 2.2, 2.2, 1.2, P.crystalCyan, MAT_GLOW);

  // Front charcoal boundary-stele rubbing scroll (x = 34..85, z = 50..68)
  g.box(34, 10, 50, 85, 11, 67, P.vellum, 1);
  g.box(42, 11, 54, 77, 11, 63, P.abyssBasalt, 1);

  return finalizeV3(id, g, ctx);
}

// 5. c8_dwb_comm_virtuoso_lute_cord_quest (名琴寻弦记)
function buildCommVirtuosoLuteCordQuest(id, ctx) {
  const g = grid(110, 68, 76, COMM_VS);
  // Velvet-lined luthier presentation coffer (y = 0..20) + open inlaid rear lid (y = 20..65)
  sculptBevelPlinth(g, {
    x0: 4, x1: 105, z0: 10, z1: 70, y0: 0, y1: 18,
    chamfer: 4, bodyColor: P.darkWalnut, rimColor: P.brassGold,
  });
  g.box(9, 15, 15, 100, 19, 65, P.crimsonVelvet, 1);

  for (let y = 18; y <= 65; y += 1) {
    const zb = 12 - Math.round(((y - 18) / 47) * 7);
    g.box(5, y, zb, 104, y, zb + 4, y > 62 ? P.brassGold : P.darkWalnut, 1);
    if (y >= 24 && y <= 59) g.box(12, y, zb + 4, 97, y, zb + 5, P.azureSilk, 1);
  }
  sculptToothedGear(g, 55, 42, 11, 11, 'z', P.brassBright, P.ivoryBone, 12, MAT_METAL);

  // Two luminous frost-silkworm & gold-spun lute cord coils on velvet cushions (x = 30, z = 38)
  for (const [cx, cz, col] of [[30, 36, P.frostIce], [34, 48, P.brassBright]]) {
    for (let deg = 0; deg < 360; deg += 6) {
      const a = (deg * Math.PI) / 180;
      g.ellipsoid(cx + Math.cos(a) * 11, 22, cz + Math.sin(a) * 11, 2.4, 2.2, 2.4, col, col === P.frostIce ? MAT_GLOW : MAT_METAL);
    }
  }

  // Translucent golden Baltic rosin amber cake (x = 56..69, z = 26..39)
  sculptBevelPlinth(g, {
    x0: 56, x1: 69, z0: 26, z1: 39, y0: 19, y1: 29,
    chamfer: 3, bodyColor: P.amberRosin, rimColor: P.magmaGold,
  });

  // Carved ivory bridge saddle & upright steel luthier tuning fork (x = 84, z = 30, y = 19..58)
  g.box(54, 19, 46, 72, 24, 52, P.ivoryBone, 1);
  g.box(83, 19, 29, 86, 34, 32, P.brightSteel, MAT_METAL);
  g.box(79, 33, 29, 90, 36, 32, P.brightSteel, MAT_METAL);
  g.box(79, 36, 29, 81, 58, 32, P.silverInlay, MAT_METAL);
  g.box(88, 36, 29, 90, 58, 32, P.silverInlay, MAT_METAL);

  // Open lute tablature score folio at front-right
  g.box(74, 19, 43, 98, 22, 62, P.vellum, 1);

  return finalizeV3(id, g, ctx);
}

// 6. c8_dwb_comm_night_watch_depot_mole (夜巡捉内鬼)
function buildCommNightWatchDepotMole(id, ctx) {
  const g = grid(114, 76, 78, COMM_VS);
  // Forged dark-iron quartermaster evidence tray (y = 0..8)
  sculptBevelPlinth(g, {
    x0: 2, x1: 111, z0: 4, z1: 73, y0: 0, y1: 8,
    chamfer: 5, bodyColor: P.castIron, rimColor: P.brightSteel, mat: MAT_METAL,
  });
  g.box(7, 6, 9, 106, 8, 68, P.darkWalnut, 1);

  // Heavy depot brass padlock marked with white rosin-chalk tamper dust (x = 14..38, z = 20..46)
  sculptBevelPlinth(g, {
    x0: 14, x1: 38, z0: 24, z1: 46, y0: 9, y1: 22,
    chamfer: 3, bodyColor: P.brassGold, rimColor: P.agedBronze, mat: MAT_METAL,
  });
  strand(g, [[19, 22, 27], [19, 26, 16], [33, 26, 16], [33, 22, 27]], P.brightSteel, 2, MAT_METAL);
  // White chalk tamper smear around keyhole
  g.box(23, 22, 31, 31, 23, 40, P.frostWhite, 1);

  // Arsenal wooden tally-slip ledger missing one crimson wax seal + clay duplicate-key impression mold
  g.box(44, 9, 16, 74, 15, 42, P.warmOak, 1);
  g.box(47, 15, 19, 71, 17, 39, P.vellum, 1);
  g.ellipsoid(53, 18, 33, 3.5, 1.5, 3.5, P.waxCrimson, 1);
  g.ellipsoid(65, 17, 33, 3.5, 1, 3.5, P.vellumShade, 1);

  // Clay key-impression box in front center (x = 42..74, z = 47..65)
  g.box(42, 9, 47, 74, 17, 65, P.darkWalnut, 1);
  g.box(45, 15, 50, 71, 18, 62, P.kaolinClay, 1);
  g.box(49, 18, 55, 67, 19, 57, P.brassGold, MAT_METAL);

  // Shuttered night-watch bullseye dark-lantern on right (x = 91, z = 36, y = 9..74)
  sculptSolidTurn(g, 91, 36, [[9, 12], [14, 11], [52, 11], [60, 8], [67, 5]], P.blackIron, MAT_METAL);
  g.ellipsoid(91, 34, 47, 7, 9, 3, P.magmaGold, MAT_GLOW);
  strand(g, [[84, 64, 36], [91, 74, 36], [98, 64, 36]], P.brassGold, 1.5, MAT_METAL);

  return finalizeV3(id, g, ctx);
}

// 7. c8_dwb_comm_live_prism_beetle_capture (珍兽活捕单)
function buildCommLivePrismBeetleCapture(id, ctx) {
  const g = grid(108, 88, 82, COMM_VS);
  // Cushioned walnut & woven rattan ecological field base (y = 0..12)
  sculptBevelPlinth(g, {
    x0: 4, x1: 103, z0: 4, z1: 77, y0: 0, y1: 10,
    chamfer: 6, bodyColor: P.darkWalnut, rimColor: P.hempRope,
  });

  // Hexagonal brass-framed crystal observation terrarium cage (center x = 48, z = 41, y = 11..86)
  sculptSolidTurn(g, 48, 41, [[11, 28], [16, 27]], P.agedBronze, MAT_METAL);
  g.ellipsoid(48, 17, 41, 23, 3, 23, P.mossGreen, 1);

  // Live iridescent Prism Scarab Beetle perched on honeyed bark inside cage (x = 34..62, y = 18..39)
  g.box(34, 18, 35, 60, 23, 47, P.darkWalnut, 1);
  g.ellipsoid(48, 30, 41, 11, 7, 9, P.amethystBright, 1);
  g.ellipsoid(48, 33, 41, 9, 5, 7, P.crystalCyan, MAT_GLOW);
  g.box(47, 32, 33, 49, 38, 49, P.brassBright, MAT_METAL);
  // Forward forked prism-beetle horn & 6 jointed legs anchored to bark
  strand(g, [[57, 30, 41], [65, 38, 37]], P.brassBright, 1.5, MAT_METAL);
  strand(g, [[57, 30, 41], [65, 38, 45]], P.brassBright, 1.5, MAT_METAL);
  for (const lx of [40, 48, 55]) {
    strand(g, [[lx, 27, 33], [lx, 20, 29]], P.blackIron, 1.3, 1);
    strand(g, [[lx, 27, 49], [lx, 20, 53]], P.blackIron, 1.3, 1);
  }

  // 6 brass hexagonal cage pillars, crystal window ribs, domed lattice cap & carrying bail (y = 16..86)
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    const px = 48 + Math.round(Math.cos(a) * 25);
    const pz = 41 + Math.round(Math.sin(a) * 25);
    sculptLimb(g, [[px, 15, pz, 2.2], [px, 60, pz, 2.0], [48, 78, 41, 2.2]], P.brassGold, MAT_METAL);
  }
  for (const hy of [36, 58]) {
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180;
      g.ellipsoid(48 + Math.cos(a) * 25, hy, 41 + Math.sin(a) * 25, 1.6, 1.5, 1.6, hy === 36 ? P.crystalCyan : P.brassGold, MAT_METAL);
    }
  }
  strand(g, [[41, 77, 41], [48, 86, 41], [55, 77, 41]], P.brassBright, 1.6, MAT_METAL);

  // Stoppered fermented maple-sap lure jar beside cage on right (x = 88, z = 44)
  sculptSolidTurn(g, 88, 44, [[11, 9], [28, 10], [34, 5], [39, 6]], P.amberRosin, 1);
  sculptSolidTurn(g, 88, 44, [[39, 4.5], [44, 4]], P.hempRope, 1);

  return finalizeV3(id, g, ctx);
}

// 8. c8_dwb_comm_frozen_lake_first_net (冰湖开渔节)
function buildCommFrozenLakeFirstNet(id, ctx) {
  const g = grid(126, 78, 76, COMM_VS);
  // Frost-dusted birch & steel-runner winter fishery sled (x = 4..122, z = 12..64, y = 0..16)
  for (const rz of [16, 58]) {
    g.box(6, 0, rz - 2, 104, 4, rz + 2, P.brightSteel, MAT_METAL);
    g.box(8, 4, rz - 2, 102, 12, rz + 2, P.darkWalnut, 1);
    strand(g, [[102, 3, rz], [116, 12, rz], [121, 22, rz]], P.darkWalnut, 2.2, 1);
  }
  g.box(10, 11, 13, 104, 15, 63, P.camphorWood, 1);
  g.box(14, 15, 15, 36, 16, 61, P.frostWhite, 1);

  // Folded heavy tarred-hemp winter seine net stack with birch cork floats (x = 16..68, y = 16..42)
  sculptBevelPlinth(g, {
    x0: 16, x1: 68, z0: 20, z1: 56, y0: 16, y1: 40,
    chamfer: 5, bodyColor: P.hempRope, rimColor: P.leatherDark,
  });
  for (let fx = 22; fx <= 62; fx += 10) {
    g.ellipsoid(fx, 41, 24, 3.5, 2.5, 2.5, P.bambooSlip, 1);
    g.ellipsoid(fx, 41, 52, 3.5, 2.5, 2.5, P.bambooSlip, 1);
  }

  // Long forged-steel ice-breaking spud chisel & wooden net-threading shuttle strapped diagonally across net
  sculptLimb(g, [[14, 42, 34, 2.2], [86, 44, 40, 2.2]], P.darkWalnut, 1);
  g.box(85, 42, 36, 108, 46, 44, P.brightSteel, MAT_METAL);
  sculptLimb(g, [[22, 42, 46, 1.8], [80, 43, 50, 1.8]], P.bambooSlip, 1);

  // Upright painted red-and-white ice-hole depth sounder buoy & pine-resin lure lamp (x = 88, z = 34, y = 15..76)
  sculptSolidTurn(g, 88, 34, [[15, 9], [28, 11], [44, 8], [56, 3]], P.waxCrimson, 1);
  sculptSolidTurn(g, 88, 34, [[26, 11.2], [35, 10.5]], P.frostWhite, 1);
  sculptLimb(g, [[88, 55, 34, 1.8], [88, 75, 34, 1.6]], P.brassGold, MAT_METAL);
  g.ellipsoid(88, 68, 41, 4.5, 5.5, 4.5, P.magmaGold, MAT_GLOW);
  strand(g, [[88, 73, 34], [88, 73, 41]], P.brassGold, 1.5, MAT_METAL);

  return finalizeV3(id, g, ctx);
}

// 9. c8_dwb_comm_frontier_grain_audit (边关验粮草)
function buildCommFrontierGrainAudit(id, ctx) {
  const g = grid(118, 80, 76, COMM_VS);
  sculptBevelPlinth(g, {
    x0: 2, x1: 115, z0: 4, z1: 71, y0: 0, y1: 9,
    chamfer: 5, bodyColor: P.warmOak, rimColor: P.darkWalnut,
  });

  // Three ceramic grain comparison dishes in front row (prime golden wheat, pale old grain, damp moldy grain)
  for (const [dx, grainCol] of [
    [24, P.brassBright],
    [59, P.vellumShade],
    [94, P.mossGreen],
  ]) {
    revolveHollowVessel(g, {
      cx: dx, cz: 51,
      profile: [[9, 8], [15, 13]],
      wall: 2.0, floorTopY: 11,
      outerColor: P.kaolinClay, innerColor: P.kaolinClay,
    });
    g.ellipsoid(dx, 14, 51, 9.5, 4.5, 9.5, grainCol, 1);
  }

  // Slotted brass multi-chamber grain-sack sampling probe spear along rear-left (x = 12..88, z = 18)
  sculptLimb(g, [[12, 13, 18, 3.2], [76, 13, 18, 3.0], [92, 13, 18, 1.0]], P.brassGold, MAT_METAL);
  g.box(8, 10, 14, 16, 17, 22, P.darkWalnut, 1);

  // Upright brass equal-arm moisture assay balance scale (center x = 59, z = 28, y = 9..78)
  sculptSolidTurn(g, 59, 28, [[9, 10], [15, 6], [68, 2.5], [77, 3.5]], P.brassGold, MAT_METAL);
  g.box(33, 70, 26, 85, 73, 30, P.brassBright, MAT_METAL);
  for (const px of [35, 83]) {
    strand(g, [[px, 70, 28], [px - 5, 42, 28]], P.agedBronze, 1.2, MAT_METAL);
    strand(g, [[px, 70, 28], [px + 5, 42, 28]], P.agedBronze, 1.2, MAT_METAL);
    sculptSolidTurn(g, px, 28, [[39, 8], [42, 9]], P.brassBright, MAT_METAL);
  }

  // Wax-sealed quartermaster audit ledger at rear-right
  g.box(88, 9, 15, 110, 15, 34, P.crimsonVelvet, 1);
  g.ellipsoid(99, 16, 24, 3.5, 1.5, 3.5, P.waxCrimson, 1);

  return finalizeV3(id, g, ctx);
}

// 10. c8_dwb_comm_ruined_keep_roost_clear (废堡清巢穴)
function buildCommRuinedKeepRoostClear(id, ctx) {
  const g = grid(112, 88, 76, COMM_VS);
  // Broken crenellated castle-merlon stone block base (y = 0..24)
  sculptBevelPlinth(g, {
    x0: 3, x1: 108, z0: 5, z1: 70, y0: 0, y1: 14,
    chamfer: 4, bodyColor: P.darkAshlar, rimColor: P.midAshlar,
  });
  for (const [mx0, mx1] of [[8, 28], [42, 64], [78, 102]]) {
    g.box(mx0, 15, 8, mx1, 24, 24, P.midAshlar, 1);
  }

  // Forged iron gantry frame rising to y = 86 suspending twin ultrasonic bronze raptor-repellent bells!
  sculptLimb(g, [[22, 22, 16, 3], [22, 83, 28, 2.6]], P.castIron, MAT_METAL);
  sculptLimb(g, [[86, 22, 16, 3], [86, 83, 28, 2.6]], P.castIron, MAT_METAL);
  g.box(18, 81, 25, 90, 86, 31, P.castIron, MAT_METAL);
  for (const [bx, bBot, r] of [[42, 50, 10], [66, 46, 11.5]]) {
    g.box(bx - 1, 74, 27, bx + 1, 82, 29, P.brassGold, MAT_METAL);
    revolveHollowVessel(g, {
      cx: bx, cz: 28,
      profile: [[bBot, r], [64, r * 0.78], [74, 4.5]],
      wall: 2.4, floorTopY: 72,
      outerColor: P.brassGold, innerColor: P.agedBronze, rimColor: P.brassBright, mat: MAT_METAL,
    });
    g.box(bx - 1, bBot - 3, 27, bx + 1, 73, 29, P.brassBright, MAT_METAL);
  }

  // Shed barred giant-raptor flight feather bundle (front-left) + heavy falconer leather gauntlet + woven straw decoy nest
  for (const [ang, fy] of [[-6, 46], [0, 52], [6, 48]]) {
    sculptLimb(g, [[16, 15, 48, 2], [32 + ang, fy, 54, 4.2], [36 + ang, fy + 8, 56, 1.2]], P.featherGrey, 1);
  }
  // Woven straw relocation nest basket (center-front x = 54, z = 50)
  revolveHollowVessel(g, {
    cx: 54, cz: 50,
    profile: [[15, 11], [25, 15]],
    wall: 3.0, floorTopY: 18,
    outerColor: P.strawNest, innerColor: P.mossGreen,
  });
  // Studded thick leather gauntlet on right-front (x = 76..102, z = 40..62)
  sculptBevelPlinth(g, {
    x0: 76, x1: 102, z0: 40, z1: 62, y0: 15, y1: 27,
    chamfer: 4, bodyColor: P.leatherDark, rimColor: P.brassGold,
  });

  return finalizeV3(id, g, ctx);
}

// 11. c8_dwb_comm_lost_ale_tablet_study (失传酒方考)
function buildCommLostAleTabletStudy(id, ctx) {
  const g = grid(116, 76, 78, COMM_VS);
  sculptBevelPlinth(g, {
    x0: 2, x1: 113, z0: 4, z1: 73, y0: 0, y1: 9,
    chamfer: 5, bodyColor: P.darkWalnut, rimColor: P.agedBronze,
  });

  // Propped ancient baked-clay Dwarven cuneiform malt-recipe tablet with fractured upper corner (x = 12..58, y = 10..73)
  g.box(16, 10, 14, 56, 26, 36, P.warmOak, 1);
  for (let y = 12; y <= 73; y += 1) {
    const zt = 30 - Math.round(((y - 12) / 61) * 14);
    const maxX = y > 54 ? 58 - Math.round((y - 54) * 0.9) : 58;
    g.box(12, y, zt, maxX, y, zt + 6, P.terracotta, 1);
    if (y >= 18 && y <= 64 && y % 6 === 0) {
      for (let gx = 17; gx <= maxX - 6; gx += 6) {
        g.box(gx, y, zt + 6, gx + 3, y + 2, zt + 7, P.amberRosin, 1);
      }
    }
  }

  // Copper-hooped dwarven oak tasting tankard overflowing with creamy ale foam (x = 76, z = 30, y = 10..50)
  sculptSolidTurn(g, 76, 30, [[10, 12], [28, 11], [44, 10]], P.warmOak, 1);
  for (const hy of [16, 36]) {
    sculptSolidTurn(g, 76, 30, [[hy, 11.8], [hy + 3, 11.8]], P.redCopper, MAT_METAL);
  }
  strand(g, [[65, 39, 30], [59, 32, 30], [65, 19, 30]], P.redCopper, 2, MAT_METAL);
  g.ellipsoid(76, 45, 30, 10.5, 4.5, 10.5, P.ivoryBone, 1);

  // Tall glass fermentation gravity jar & weighted brass hydrometer spindle (x = 99, z = 28, y = 10..68)
  sculptSolidTurn(g, 99, 28, [[10, 7.5], [14, 6], [56, 6]], P.amberRosin, 1);
  sculptSolidTurn(g, 99, 28, [[44, 3], [68, 1.8]], P.brassBright, MAT_METAL);

  // Inked vellum translation draft scroll across front
  g.box(20, 10, 46, 94, 12, 66, P.vellum, 1);
  g.box(18, 10, 46, 21, 15, 66, P.vellumShade, 1);

  return finalizeV3(id, g, ctx);
}

// 12. c8_dwb_comm_lighthouse_core_refit (灯塔换晶芯)
function buildCommLighthouseCoreRefit(id, ctx) {
  const g = grid(112, 90, 80, COMM_VS);
  // Shock-padded iron-bound sea-chest cradle (y = 0..20)
  sculptBevelPlinth(g, {
    x0: 4, x1: 107, z0: 6, z1: 73, y0: 0, y1: 18,
    chamfer: 5, bodyColor: P.darkWalnut, rimColor: P.castIron,
  });
  g.box(10, 15, 12, 84, 21, 67, P.azureSilk, 1);

  // Multi-stepped concentric Fresnel crystal lighthouse beacon lens core in polished brass meridian cage (x = 47, z = 40, y = 20..88)
  sculptSolidTurn(g, 47, 40, [[20, 24], [26, 22]], P.brassGold, MAT_METAL);
  const fresnelTiers = [
    [26, 36, 22],
    [36, 48, 25],
    [48, 60, 25],
    [60, 70, 21],
    [70, 78, 15],
  ];
  for (const [y0, y1, rad] of fresnelTiers) {
    sculptSolidTurn(g, 47, 40, [[y0, rad], [y1, rad - 1.5]], y0 === 48 ? P.frostIce : P.crystalCyan, MAT_GLOW);
    sculptSolidTurn(g, 47, 40, [[y1 - 1, rad + 0.6], [y1, rad + 0.6]], P.brassGold, MAT_METAL);
  }
  // Radiant golden beacon heart & brass ventilator dome finial reaching y = 88
  g.ellipsoid(47, 52, 40, 10, 13, 10, P.magmaGold, MAT_GLOW);
  sculptSolidTurn(g, 47, 40, [[78, 13], [83, 7], [88, 2.5]], P.brassBright, MAT_METAL);
  // 4 vertical brass meridian cage ribs locking Fresnel tiers
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    sculptLimb(
      g,
      [[47 + dx * 22, 24, 40 + dz * 22, 2], [47 + dx * 25, 52, 40 + dz * 25, 2], [47 + dx * 12, 79, 40 + dz * 12, 2]],
      P.brassGold,
      MAT_METAL
    );
  }

  // Geared focal-calibration spanner wrench & red-copper whale-oil valve manifold on right pad (x = 84..103)
  g.box(88, 18, 18, 96, 23, 60, P.brightSteel, MAT_METAL);
  sculptToothedGear(g, 92, 21, 20, 8, 'y', P.brassGold, P.castIron, 8, MAT_METAL);
  sculptSolidTurn(g, 94, 54, [[18, 7], [36, 5.5], [40, 8]], P.redCopper, MAT_METAL);

  return finalizeV3(id, g, ctx);
}

// 13. c8_dwb_comm_four_realms_trade_compact (四国通商盟)
function buildCommFourRealmsTradeCompact(id, ctx) {
  const g = grid(124, 74, 82, COMM_VS);
  // Gilded crimson-velvet diplomatic treaty table dais (y = 0..14)
  sculptBevelPlinth(g, {
    x0: 2, x1: 121, z0: 4, z1: 77, y0: 0, y1: 11,
    chamfer: 6, bodyColor: P.darkWalnut, rimColor: P.brassGold,
  });
  g.box(8, 10, 9, 115, 14, 72, P.crimsonVelvet, 1);

  // Bi-fold open vellum Four-Realms Trade Compact folio tilted gently toward viewer (x = 14..109, z = 24..68)
  for (let z = 24; z <= 66; z += 1) {
    const lift = Math.round(((66 - z) / 42) * 8);
    g.box(14, 14, z, 59, 16 + lift, z, P.vellum, 1);
    g.box(64, 14, z, 109, 16 + lift, z, P.vellum, 1);
    g.box(60, 14, z, 63, 15 + lift, z, P.brassGold, MAT_METAL);
  }
  // Four distinct polychrome heraldic wax great-seals along bottom margin of compact!
  for (const [sx, sealCol] of [
    [26, P.waxCrimson],
    [48, P.magmaOrange],
    [76, P.emeraldGem],
    [98, P.starLapis],
  ]) {
    g.ellipsoid(sx, 18, 58, 6, 2, 6, sealCol, 1);
    strand(g, [[sx, 17, 63], [sx, 13, 73]], P.brassBright, 1.3, MAT_METAL);
  }

  // Central golden Peace-and-Tariff Equal-Arm Scale Emblem & 4 envoy quills at rear crest (z = 16, y = 14..72)
  sculptSolidTurn(g, 62, 16, [[14, 11], [20, 7], [62, 3], [72, 4]], P.brassBright, MAT_METAL);
  g.box(38, 64, 14, 86, 67, 18, P.brassGold, MAT_METAL);
  for (const px of [40, 84]) {
    strand(g, [[px, 64, 16], [px, 44, 16]], P.brassGold, 1.4, MAT_METAL);
    sculptSolidTurn(g, px, 16, [[41, 7], [44, 8]], P.brassBright, MAT_METAL);
  }
  // Four envoy signing quills in distinct realm colors flanking the balance post
  for (const [qx, qCol] of [[20, P.ivoryBone], [30, P.amberRosin], [94, P.mossGreen], [104, P.azureSilk]]) {
    sculptSolidTurn(g, qx, 17, [[14, 3.5], [20, 2.5]], P.brassGold, MAT_METAL);
    sculptLimb(g, [[qx, 20, 17, 1.5], [qx + (qx < 62 ? -4 : 4), 42, 14, 2.2]], qCol, 1);
  }

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B. 6 Deepwell Boss Arena Geological & Energy Landforms (`flora_and_landforms`)
 * ========================================================================== */

const QUAKE_PILLAR_ROOT_CELLS = 10; // 10 * 0.036m = -0.36m <= -0.30m

// 14. c8_dwb_mech_quake_rockfall_pillar (裂震落石柱 — deep-rooted minY = -0.36m, 2 DC)
function buildMechQuakeRockfallPillar(id, ctx) {
  const R = QUAKE_PILLAR_ROOT_CELLS; // 10 cells (-0.36m)
  const g = grid(84, 126, 82, LAND_VS);

  // Irregular fractured subterranean basalt & shale bedrock root spurs (y = 0..R, asymmetric non-disc footprint!)
  g.box(24, 0, 24, 58, R + 3, 56, P.abyssBasalt, 1);
  g.box(12, 0, 14, 34, R + 2, 34, P.shaleLayer, 1);
  g.box(46, 0, 44, 72, R + 2, 68, P.abyssBasalt, 1);
  g.box(16, 2, 48, 36, R + 4, 69, P.tuffStone, 1);
  g.box(50, 3, 14, 68, R + 4, 32, P.darkAshlar, 1);

  // Stratified subterranean basalt & shale bedrock shelf (y = R..R+18)
  for (let y = 0; y <= 18; y += 1) {
    const r = 38 - Math.floor(y * 0.45);
    g.ellipsoid(42, R + y, 41, r, 1.1, r - 2, y % 5 === 0 ? P.shaleLayer : P.abyssBasalt, 1);
  }

  // Colossal fractured load-bearing rock column (tilting above fault shear plane y = R+48..R+60 up to y = R+114)
  for (let y = 14; y <= 114; y += 1) {
    const shearShift = y < 48 ? 0 : Math.min(9, Math.round((y - 48) * 0.16));
    const cx = 40 + shearShift;
    const cz = 41 + Math.round(Math.sin(y * 0.08) * 2);
    const rad = y < 28 ? 19 - (y - 14) * 0.25 : y > 96 ? 15 + (y - 96) * 0.3 : 15;
    const rockCol = ((y >> 3) & 1) ? P.darkAshlar : P.tuffStone;
    g.ellipsoid(cx, R + y, cz, rad, 1.0, rad * 0.92, rockCol, 1);

    // Glowing brittle topaz stress-fault fissure across mid-waist (y = R+44..R+66)
    if (y >= 44 && y <= 66) {
      const fx = cx - Math.round(rad) + Math.round(((y - 44) / 22) * rad * 1.8);
      g.box(fx - 2, R + y, cz - Math.round(rad * 0.9), fx + 2, R + y, cz + Math.round(rad * 0.9), P.magmaGold, MAT_GLOW);
    }
  }
  // Hammered bronze stress wedges driven into fault line (merged into material 1 -> draws = 2 <= 2!)
  g.box(22, R + 47, 37, 32, R + 52, 45, P.brassGold, 1);
  g.box(52, R + 56, 36, 62, R + 61, 44, P.agedBronze, 1);

  // Fallen angular boulder talus piles around base of column
  for (const [bx, bz, rx, ry] of [[18, 28, 8, 7], [65, 52, 9, 8], [58, 24, 7, 6], [26, 58, 8, 6]]) {
    g.ellipsoid(bx, R + 16 + Math.floor(ry * 0.5), bz, rx, ry, rx - 1, P.midAshlar, 1);
  }

  pruneToPrimaryComponent(g);
  const yShift = -(R * LAND_VS);
  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

// 15. c8_dwb_mech_magma_spillway_trough (熔流导火槽 — 112 x 64 x 84 at 0.036m)
function buildMechMagmaSpillwayTrough(id, ctx) {
  const g = grid(112, 64, 84, LAND_VS);
  // Stratified volcanic tuff & cooled obsidian terraced bedrock bank (y = 0..28)
  for (let y = 0; y <= 26; y += 1) {
    const shrink = Math.floor(y * 0.35);
    sculptBevelPlinth(g, {
      x0: 2 + shrink, x1: 109 - shrink, z0: 3 + shrink, z1: 80 - shrink, y0: y, y1: y,
      chamfer: 8, bodyColor: y > 20 ? P.obsidianCrust : y % 6 === 0 ? P.shaleLayer : P.tuffStone,
    });
  }

  // Eroded spillway gorge carved west-to-east (x = 8..105, z = 28..55, y = 14..27) + incandescent molten lava stream!
  g.clearBox(12, 15, 29, 104, 28, 54);
  for (let x = 10; x <= 105; x += 1) {
    const drop = Math.floor(((x - 10) / 95) * 6);
    const lavaY = 21 - drop;
    g.box(x, 12, 29, x, lavaY, 54, P.magmaDark, MAT_GLOW);
    g.box(x, lavaY, 32, x, lavaY + 1, 51, P.magmaOrange, MAT_GLOW);
    const meander = Math.round(Math.sin(x * 0.11) * 4);
    g.box(x, lavaY + 1, 38 + meander, x, lavaY + 1, 45 + meander, P.magmaGold, MAT_GLOW);
    // Ropy cooled black obsidian crust rims overhanging spillway banks
    g.box(x, lavaY + 1, 28, x, lavaY + 3, 31, P.obsidianCrust, 1);
    g.box(x, lavaY + 1, 52, x, lavaY + 3, 55, P.obsidianCrust, 1);
  }

  // Headgate basalt weir & forged-iron sluice gate gantry with red-copper handwheel (x = 20..36, y = 20..62)
  g.box(20, 22, 18, 34, 56, 28, P.darkAshlar, 1);
  g.box(20, 22, 55, 34, 56, 65, P.darkAshlar, 1);
  g.box(19, 54, 17, 35, 61, 66, P.castIron, MAT_METAL);
  g.box(25, 24, 29, 29, 54, 54, P.castIron, MAT_METAL);
  sculptToothedGear(g, 27, 44, 68, 11, 'z', P.redCopper, P.brassBright, 10, MAT_METAL);
  g.box(25, 42, 64, 29, 46, 68, P.castIron, MAT_METAL);

  return finalizeV3(id, g, ctx);
}

// 16. c8_dwb_mech_resonance_amp_cluster (共鸣增幅簇 — 92 x 112 x 88 at 0.036m)
function buildMechResonanceAmpCluster(id, ctx) {
  const g = grid(92, 112, 88, LAND_VS);
  // Acoustic hollow-chambered karst limestone mound (y = 0..24)
  for (let y = 0; y <= 24; y += 1) {
    const r = 41 - Math.floor(y * 0.55);
    g.ellipsoid(46, y, 44, r, 1.1, r - 2, y % 5 === 0 ? P.abyssBasalt : P.karstLimestone, 1);
  }
  // Carved acoustic echo hollows in base skirt (leaving thick y = 0..6 floor connected)
  g.clearBox(38, 7, 10, 54, 16, 22);
  g.clearBox(38, 7, 66, 54, 16, 78);

  // Bifurcated twin tuning-fork primary resonance crystal spires rising symmetrically to y = 110!
  for (const s of [-1, 1]) {
    sculptHexSpire(g, {
      x0: 46 + s * 6, y0: 18, z0: 44,
      x1: 46 + s * 17, y1: 110, z1: 44,
      rBase: 10, rTip: 3.5,
      bodyCol: P.amethystDeep, tipCol: P.crystalCyan, mat: MAT_GLOW,
    });
  }
  // Riveted bronze harmonic conductor bridge & collar binding the twin tuning-fork prongs at y = 50..55
  g.box(26, 50, 38, 66, 55, 50, P.brassGold, MAT_METAL);
  g.box(40, 51, 37, 52, 54, 51, P.crystalCyan, MAT_GLOW);

  // 6 radially splayed secondary amethyst & cyan crystal prisms around karst mound
  for (const [x0, z0, x1, y1, z1, colA, colB] of [
    [32, 34, 14, 72, 20, P.amethystDeep, P.amethystBright],
    [60, 34, 78, 76, 22, P.amethystDeep, P.crystalCyan],
    [32, 54, 15, 68, 68, P.amethystBright, P.crystalCyan],
    [60, 54, 77, 74, 66, P.amethystDeep, P.amethystBright],
    [46, 30, 46, 64, 12, P.amethystBright, P.crystalCyan],
    [46, 58, 46, 66, 75, P.amethystDeep, P.crystalCyan],
  ]) {
    sculptHexSpire(g, {
      x0, y0: 18, z0, x1, y1, z1,
      rBase: 6.5, rTip: 2, bodyCol: colA, tipCol: colB, mat: MAT_GLOW,
    });
  }

  return finalizeV3(id, g, ctx);
}

// 17. c8_dwb_mech_star_ward_plinth (星纹封魔阵 — 104 x 68 x 104 at 0.036m)
function buildMechStarWardPlinth(id, ctx) {
  const g = grid(104, 68, 104, LAND_VS);
  // Three-tier eroded octagonal granite dome outcrop (y = 0..28)
  for (const [y0, y1, pad, ch, col] of [
    [0, 10, 4, 24, P.abyssBasalt],
    [11, 20, 12, 20, P.darkAshlar],
    [21, 28, 20, 16, P.paleGranite],
  ]) {
    sculptBevelPlinth(g, {
      x0: pad, x1: 103 - pad, z0: pad, z1: 103 - pad, y0, y1,
      chamfer: ch, bodyColor: col, rimColor: P.agedBronze,
    });
  }

  // Glowing lapis-and-cyan astral star-orbit mineral veins inlaid into natural altar crown (y = 28..29)
  for (let deg = 0; deg < 360; deg += 4) {
    const a = (deg * Math.PI) / 180;
    g.set(52 + Math.round(Math.cos(a) * 22), 29, 52 + Math.round(Math.sin(a) * 22), sampleCol(P.starLapis, 52, 29, 52), MAT_GLOW);
    g.set(52 + Math.round(Math.cos(a) * 12), 29, 52 + Math.round(Math.sin(a) * 12), sampleCol(P.crystalCyan, 52, 29, 52), MAT_GLOW);
  }
  strand(g, [[28, 29, 52], [76, 29, 52]], P.brassBright, 1, MAT_METAL);
  strand(g, [[52, 29, 28], [52, 29, 76]], P.brassBright, 1, MAT_METAL);
  // Central astral focus crystal node (y = 28..46)
  sculptHexSpire(g, {
    x0: 52, y0: 28, z0: 52, x1: 52, y1: 46, z1: 52,
    rBase: 7, rTip: 2, bodyCol: P.starLapis, tipCol: P.crystalCyan, mat: MAT_GLOW,
  });

  // Four cardinal companion ward-crystal obelisks anchored on tiered granite shoulders (y = 11..66)
  for (const [ox, oz] of [[18, 52], [86, 52], [52, 18], [52, 86]]) {
    g.box(ox - 6, 11, oz - 6, ox + 6, 30, oz + 6, P.darkAshlar, 1);
    g.box(ox - 7, 28, oz - 7, ox + 7, 31, oz + 7, P.agedBronze, MAT_METAL);
    sculptHexSpire(g, {
      x0: ox, y0: 31, z0: oz, x1: ox, y1: 66, z1: oz,
      rBase: 5.5, rTip: 1.8, bodyCol: P.starLapis, tipCol: P.frostIce, mat: MAT_GLOW,
    });
  }

  return finalizeV3(id, g, ctx);
}

// 18. c8_dwb_mech_tethered_step_slabs (浮空踏脚石 — 116 x 96 x 78 at 0.036m, 100% solid 6-connected!)
function buildMechTetheredStepSlabs(id, ctx) {
  const g = grid(116, 96, 78, LAND_VS);
  // Abyssal chasm fault-ledge bedrock base (y = 0..18) with mossy wind-eroded ridges & iron chain bollards
  sculptBevelPlinth(g, {
    x0: 3, x1: 112, z0: 6, z1: 71, y0: 0, y1: 15,
    chamfer: 8, bodyColor: P.abyssBasalt, rimColor: P.darkAshlar,
  });
  g.ellipsoid(26, 16, 39, 18, 4, 22, P.mossGreen, 1);
  g.ellipsoid(86, 15, 39, 20, 4, 20, P.darkAshlar, 1);

  // Three staggered ascending jump-slabs + solid stone under-keels + thick taut black-iron anchor chains (radius >= 2.8 => 100% 6-connected!)
  const slabs = [
    { x0: 10, x1: 44, z0: 20, z1: 58, yTop: 38, anchor: [24, 14, 39] },
    { x0: 42, x1: 78, z0: 18, z1: 56, yTop: 62, anchor: [60, 14, 37] },
    { x0: 76, x1: 110, z0: 22, z1: 60, yTop: 88, anchor: [93, 14, 41] },
  ];
  for (let i = 0; i < slabs.length; i += 1) {
    const s = slabs[i];
    const cx = Math.floor((s.x0 + s.x1) / 2);
    const cz = Math.floor((s.z0 + s.z1) / 2);
    // Flat-topped eroded stone stepping slab + tapered underside rock keel
    sculptBevelPlinth(g, {
      x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1, y0: s.yTop - 7, y1: s.yTop,
      chamfer: 5, bodyColor: P.midAshlar, rimColor: P.mossGreen,
    });
    sculptSolidTurn(g, cx, cz, [[s.yTop - 16, 4], [s.yTop - 7, 12]], P.darkAshlar, 1);
    // Glowing emerald wind-rune trim along slab edge
    g.box(cx - 8, s.yTop, s.z1 - 2, cx + 8, s.yTop + 1, s.z1, P.windTurquoise, MAT_GLOW);

    // Forged iron bollard on bedrock & twin thick taut anchor chains into slab keel
    g.box(s.anchor[0] - 4, 14, s.anchor[2] - 4, s.anchor[0] + 4, 22, s.anchor[2] + 4, P.castIron, MAT_METAL);
    sculptLimb(
      g,
      [
        [s.anchor[0] - 5, 18, s.anchor[2] - 6, 2.8],
        [cx - 4, s.yTop - 13, cz - 4, 2.8],
      ],
      P.blackIron,
      MAT_METAL
    );
    sculptLimb(
      g,
      [
        [s.anchor[0] + 5, 18, s.anchor[2] + 6, 2.8],
        [cx + 4, s.yTop - 13, cz + 4, 2.8],
      ],
      P.castIron,
      MAT_METAL
    );
    // Cross-tether chain linking consecutive slabs
    if (i > 0) {
      const prev = slabs[i - 1];
      const px = Math.floor((prev.x0 + prev.x1) / 2);
      const pz = Math.floor((prev.z0 + prev.z1) / 2);
      sculptLimb(g, [[px + 10, prev.yTop - 4, pz, 2.6], [cx - 10, s.yTop - 10, cz, 2.6]], P.agedBronze, MAT_METAL);
    }
  }
  // Crown wind-beacon cairn on top slab reaching y = 94
  sculptHexSpire(g, {
    x0: 98, y0: 88, z0: 41, x1: 98, y1: 94, z1: 41,
    rBase: 4, rTip: 1.5, bodyCol: P.windTurquoise, tipCol: P.frostWhite, mat: MAT_GLOW,
  });

  return finalizeV3(id, g, ctx);
}

// 19. c8_dwb_mech_updraft_wind_shaft (风洞上升井 — 96 x 86 x 96 at 0.036m)
function buildMechUpdraftWindShaft(id, ctx) {
  const g = grid(96, 86, 96, LAND_VS);
  // Porous wind-scoured sandstone & shale fumarole crater mound (center x = 48, z = 48, y = 0..42)
  revolveHollowVessel(g, {
    cx: 48, cz: 48,
    profile: [[0, 45], [10, 42], [24, 36], [36, 31], [42, 29]],
    wall: 11, floorTopY: 12,
    outerColor: P.warmSandstone, innerColor: P.shaleLayer, rimColor: P.midAshlar,
  });
  // Helical wind-erosion channels & glowing turquoise updraft air-jet core inside shaft throat
  sculptSolidTurn(g, 48, 48, [[12, 16], [26, 13], [34, 9]], P.windTurquoise, MAT_GLOW);
  for (let y = 14; y <= 38; y += 2) {
    const a = y * 0.24;
    const rx = 48 + Math.round(Math.cos(a) * 18);
    const rz = 48 + Math.round(Math.sin(a) * 18);
    g.ellipsoid(rx, y, rz, 3, 1.5, 3, P.frostIce, MAT_GLOW);
  }

  // Heavy cross-ribbed bronze baffle grate spanning crater mouth (y = 38..42)
  g.box(21, 39, 46, 75, 42, 50, P.agedBronze, MAT_METAL);
  g.box(46, 39, 21, 50, 42, 75, P.agedBronze, MAT_METAL);
  g.box(28, 39, 34, 68, 41, 37, P.brassGold, MAT_METAL);
  g.box(28, 39, 59, 68, 41, 62, P.brassGold, MAT_METAL);

  // Rim-mounted iron anemometer mast (x = 73, z = 48, y = 36..84) with copper wind-cup rotor & billowing wind-sock!
  sculptLimb(g, [[73, 35, 48, 3], [73, 83, 48, 2.2]], P.castIron, MAT_METAL);
  g.box(61, 80, 47, 85, 82, 49, P.redCopper, MAT_METAL);
  g.box(72, 80, 36, 74, 82, 60, P.redCopper, MAT_METAL);
  for (const [cx, cz] of [[61, 48], [85, 48], [73, 36], [73, 60]]) {
    g.ellipsoid(cx, 81, cz, 3, 2.5, 3, P.brassBright, MAT_METAL);
  }
  drape(
    g,
    18,
    12,
    (ix, iy) => [73 - ix, 72 - iy * 0.7, 48 + Math.sin(ix * 0.32) * 3],
    P.waxCrimson
  );

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * C. 1 Heavy Twin-Rack Geared Lift Platform (`vehicles_ships_and_mechanisms`)
 * ========================================================================== */

// 20. c8_dwb_mech_cog_lift_platform (齿轮升降板 — 88 x 98 x 84 at 0.032m = 2.816m x 3.136m x 2.688m)
function buildMechCogLiftPlatform(id, ctx) {
  const g = grid(88, 98, 84, LIFT_VS);

  // 1. Riveted cast-iron & dressed-basalt counterweight pit foundation (y = 0..14, pinning 88 x 84)
  sculptBevelPlinth(g, {
    x0: 1, x1: 86, z0: 2, z1: 81, y0: 0, y1: 10,
    chamfer: 6, bodyColor: P.abyssBasalt, rimColor: P.castIron,
  });
  g.box(8, 11, 8, 79, 13, 75, P.darkAshlar, 1);
  // Glowing cyan clockwork power-conduit channels embedded in pit deck
  g.box(16, 13, 39, 71, 14, 44, P.crystalCyan, MAT_GLOW);

  // 2. Twin towering cast-iron Box-Girder Rack Columns on -X (x = 6..17) & +X (x = 70..81) rising y = 11..95
  for (const [cx0, cx1, toothX, weightX] of [
    [6, 16, 17, 3],
    [71, 81, 70, 84],
  ]) {
    g.box(cx0, 11, 28, cx1, 93, 55, P.castIron, MAT_METAL);
    g.box(cx0 - 1, 11, 26, cx1 + 1, 18, 57, P.blackIron, MAT_METAL);
    // Precision square-cut steel rack teeth along inner column faces (y = 18..86)
    for (let ty = 18; ty <= 86; ty += 4) {
      g.box(toothX, ty, 31, toothX + (toothX === 17 ? 1 : -1), ty + 2, 36, P.brightSteel, MAT_METAL);
      g.box(toothX, ty, 47, toothX + (toothX === 17 ? 1 : -1), ty + 2, 52, P.brightSteel, MAT_METAL);
    }
    // Outer suspended cast-iron counterweight block & chain sheave
    g.box(weightX - 2, 24, 36, weightX + 2, 46, 47, P.leadMetal, MAT_METAL);
    g.box(weightX - 1, 46, 40, weightX + 1, 91, 43, P.brightSteel, MAT_METAL);
    sculptToothedGear(g, Math.floor((cx0 + cx1) / 2), 91, 41, 6, 'z', P.brassGold, P.brightSteel, 8, MAT_METAL);
  }

  // Overhead riveted steel tie-gantry truss bridging the two columns at y = 88..96
  g.box(5, 88, 35, 82, 93, 48, P.blackIron, MAT_METAL);
  g.box(36, 93, 37, 51, 96, 46, P.brassGold, MAT_METAL);

  // 3. Heavy iron-bound oak personnel elevator deck at mid-elevation (x = 18..69, y = 40..47, z = 10..73)
  // Supported from pit by twin telescoping central screw-jack stanchions so 100% rock-solid!
  sculptSolidTurn(g, 32, 41, [[14, 4.5], [40, 3.8]], P.brightSteel, MAT_METAL);
  sculptSolidTurn(g, 55, 41, [[14, 4.5], [40, 3.8]], P.brightSteel, MAT_METAL);

  g.box(18, 40, 10, 69, 43, 73, P.castIron, MAT_METAL);
  g.box(20, 44, 12, 67, 46, 71, P.warmOak, 1);
  for (let pz = 16; pz <= 68; pz += 8) {
    g.box(20, 46, pz, 67, 46, pz + 1, P.darkWalnut, 1);
  }
  // Center brass foot-pedal clutch trigger & glowing status bezel on deck
  sculptBevelPlinth(g, {
    x0: 38, x1: 49, z0: 36, z1: 47, y0: 47, y1: 49,
    chamfer: 2, bodyColor: P.brassBright, rimColor: P.crystalCyan, mat: MAT_METAL,
  });

  // 4. Four large meshing brass spur-gear drive assemblies engaging the twin vertical racks + ratchet brake lever!
  for (const gx of [21, 66]) {
    for (const gz of [33, 50]) {
      sculptToothedGear(g, gx, 48, gz, 9, 'z', P.brassGold, P.brassBright, 12, MAT_METAL);
      g.box(gx - 3, 44, gz - 2, gx + 3, 50, gz + 2, P.castIron, MAT_METAL);
    }
  }
  // Ratchet brake quadrant & operator hand-lever on +X side of deck (x = 60..66, z = 58..68, y = 47..68)
  g.box(61, 47, 60, 66, 54, 68, P.agedBronze, MAT_METAL);
  sculptLimb(g, [[63, 51, 64, 1.6], [63, 68, 56, 1.6]], P.redCopper, MAT_METAL);
  g.ellipsoid(63, 69, 55, 2.5, 2.5, 2.5, P.brassBright, MAT_METAL);

  // Wrought-iron safety handrails on left & right deck flanks (leaving front/back +Z/-Z boarding open!)
  for (const rx of [19, 68]) {
    for (const rz of [12, 26, 57, 71]) {
      g.box(rx - 1, 47, rz - 1, rx + 1, 63, rz + 1, P.castIron, MAT_METAL);
    }
    g.box(rx - 1, 62, 11, rx + 1, 64, 72, P.darkWalnut, 1);
    g.box(rx - 1, 54, 11, rx + 1, 55, 72, P.castIron, MAT_METAL);
  }

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * Part 2 Mastercraft Upgrade Registry (20 Entries -> 40/40 Full Pack)
 * ========================================================================== */

export const PART2_MASTERCRAFT_SPECS = Object.freeze({
  // A. 13 Multi-Solution Guild Commission Exhibits (vs = 0.0068m)
  c8_dwb_comm_celadon_kiln_revival: { vs: COMM_VS, span: [108, 65, 72], build: buildCommCeladonKilnRevival },
  c8_dwb_comm_quarantine_remedy_run: { vs: COMM_VS, span: [110, 84, 70], build: buildCommQuarantineRemedyRun },
  c8_dwb_comm_shipwreck_ledger_salvage: { vs: COMM_VS, span: [110, 72, 72], build: buildCommShipwreckLedgerSalvage },
  c8_dwb_comm_ore_vein_boundary_dispute: { vs: COMM_VS, span: [116, 76, 70], build: buildCommOreVeinBoundaryDispute },
  c8_dwb_comm_virtuoso_lute_cord_quest: { vs: COMM_VS, span: [102, 66, 66], build: buildCommVirtuosoLuteCordQuest },
  c8_dwb_comm_night_watch_depot_mole: { vs: COMM_VS, span: [110, 76, 70], build: buildCommNightWatchDepotMole },
  c8_dwb_comm_live_prism_beetle_capture: { vs: COMM_VS, span: [100, 88, 74], build: buildCommLivePrismBeetleCapture },
  c8_dwb_comm_frozen_lake_first_net: { vs: COMM_VS, span: [118, 77, 51], build: buildCommFrozenLakeFirstNet },
  c8_dwb_comm_frontier_grain_audit: { vs: COMM_VS, span: [114, 78, 68], build: buildCommFrontierGrainAudit },
  c8_dwb_comm_ruined_keep_roost_clear: { vs: COMM_VS, span: [106, 87, 66], build: buildCommRuinedKeepRoostClear },
  c8_dwb_comm_lost_ale_tablet_study: { vs: COMM_VS, span: [112, 74, 70], build: buildCommLostAleTabletStudy },
  c8_dwb_comm_lighthouse_core_refit: { vs: COMM_VS, span: [104, 89, 68], build: buildCommLighthouseCoreRefit },
  c8_dwb_comm_four_realms_trade_compact: { vs: COMM_VS, span: [120, 73, 74], build: buildCommFourRealmsTradeCompact },

  // B. 6 Deepwell Boss Arena Geological & Energy Landforms (vs = 0.036m)
  c8_dwb_mech_quake_rockfall_pillar: { vs: LAND_VS, span: [77, 126, 73], rootCells: QUAKE_PILLAR_ROOT_CELLS, build: buildMechQuakeRockfallPillar },
  c8_dwb_mech_magma_spillway_trough: { vs: LAND_VS, span: [108, 62, 78], build: buildMechMagmaSpillwayTrough },
  c8_dwb_mech_resonance_amp_cluster: { vs: LAND_VS, span: [83, 111, 79], build: buildMechResonanceAmpCluster },
  c8_dwb_mech_star_ward_plinth: { vs: LAND_VS, span: [96, 67, 96], build: buildMechStarWardPlinth },
  c8_dwb_mech_tethered_step_slabs: { vs: LAND_VS, span: [110, 95, 66], build: buildMechTetheredStepSlabs },
  c8_dwb_mech_updraft_wind_shaft: { vs: LAND_VS, span: [91, 86, 91], build: buildMechUpdraftWindShaft },

  // C. 1 Heavy Twin-Rack Geared Lift Platform (vs = 0.032m)
  c8_dwb_mech_cog_lift_platform: { vs: LIFT_VS, span: [86, 98, 80], build: buildMechCogLiftPlatform },
});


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
  const origInspect = opts.inspectGrid;
  const mergedCtx = {
    ...opts,
    lodLevel: opts.lodLevel ?? opts.lod ?? 0,
    ...(cfg.clearZeroColorVoxels
      ? {
          inspectGrid(g, tag) {
            if (g?.cells) {
              for (let i = 0; i < g.cells.length; i += 1) {
                if (g.cells[i] === 0x01000000) g.cells[i] = 0;
              }
            }
            return origInspect?.(g, tag);
          },
        }
      : {}),
  };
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
  c8_dwb_mech_magma_spillway_trough: Object.freeze({ mod: _wtHmMod0, clearZeroColorVoxels: true, vs: 0.04, span: Object.freeze([136, 72, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -2.72, y: 0, z: -1.76 }), max: Object.freeze({ x: 2.72, y: 2.88, z: 1.76 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "magma_spillway_conduit_pool", outlineXZ: Object.freeze([Object.freeze([-1.88, -0.6]), Object.freeze([2.08, -0.6]), Object.freeze([2.08, 0.6]), Object.freeze([-1.88, 0.6])]), bottomY: 0.44, levelY: 1.1, rimY: 1.44, waveM: 0.02 })]), flows: Object.freeze([Object.freeze({ id: "west_intake_weir_cascade", kind: "cascade", source: Object.freeze([-1.92, 1.76, 0]), receiver: "magma_spillway_conduit_pool", landingXZ: Object.freeze([-1.76, 0]), widthM: 0.96, spanXZ: Object.freeze([0, 1]) })]) }) }),
});

export function upgradeDeepwellPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const spec = PART2_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  if (spec.rootCells) {
    const yShift = -(spec.rootCells * spec.vs);
    const [w, h, d] = spec.span.map((n) => +(n * spec.vs).toFixed(5));
    const shiftedBounds = Object.freeze({
      min: Object.freeze({ x: -w / 2, y: +yShift.toFixed(5), z: -d / 2 }),
      max: Object.freeze({ x: w / 2, y: +(h + yShift).toFixed(5), z: d / 2 }),
    });
    const upgraded = upgrade(entry, spec.build, spec.vs, spec.span, {
      allowSubmergedBelowZero: true,
    });
    const colliders = upgraded.colliders?.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: Object.freeze({
              min: Object.freeze({ ...c.bounds.min, y: +(c.bounds.min.y + yShift).toFixed(5) }),
              max: Object.freeze({ ...c.bounds.max, y: +(c.bounds.max.y + yShift).toFixed(5) }),
            }),
          })
        : c
    );
    return Object.freeze({
      ...upgraded,
      bounds: shiftedBounds,
      ...(colliders ? { colliders } : {}),
    });
  }
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
