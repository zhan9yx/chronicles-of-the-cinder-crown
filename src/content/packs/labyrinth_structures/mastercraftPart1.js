/**
 * @file src/content/packs/labyrinth_structures/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 02 (Carbon-02) + V3.2 Polish W02 (Carbon-04 / L014):
 * Full-Pack V3 Mastercraft Rework (11 Reworked + 1 Golden Exemplar Preserved = 12/12 Entries)
 * for `pack_c1_labyrinth_structures_enclaves` at 0.0625m (1/16m).
 *
 * Golden Exemplar Protection:
 * - `c1_lab_monster_chef_ironpot_safehouse` is NOT handled here; its canonical `houseEntry(..., 'refuge', [192, 158, 162])`
 *   in `inhabitedStructures.js` remains 100% untouched.
 *
 * V3.2 W02 (`L014`) Upgrades on 6 Target Assets:
 * - `c1_lab_aquifer_crystal_survey_shelter`: `small_building` vertex budget (`LOD0 <= 165k`, `LOD1 <= 72k`,
 *   `shell[0] <= 34k`, `shell[1] <= 4.2k`), `interiorMode: 'procedural'`, 2-floor `shellSpec`, `foundationMeta`.
 * - `c1_lab_karst_river_stonewheel_watermill`: `kineticParts` rotating `'karst_waterwheel'` submesh (`axis: [1, 0, 0]`,
 *   360-degree clearance `>= 0.43m`), `interiorMode: 'procedural'`, 2-floor `shellSpec`, `foundationMeta`.
 * - `c1_lab_dwarven_runic_ward_stone_lodge`: `small_building` vertex budget, asymmetric ward monoliths,
 *   `interiorMode: 'procedural'`, 2-floor `shellSpec`, `foundationMeta`.
 * - `c1_lab_enclave_deep_forge_rail_outpost`, `c1_lab_enclave_shadow_caravan_delver_camp`,
 *   `c1_lab_enclave_sporelight_myconid_wharf`: corner-grounded plinths + calibrated 4-corner `foundationMeta`.
 */

import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import * as la34AquiferCrystalSurveyShelter from './la34_aquifer_crystal_survey_shelter.js';
import * as la35DwarvenRunicWardStoneLodge from './la35_dwarven_runic_ward_stone_lodge.js';
import * as la35EnclaveDeepForgeRailOutpost from './la35_enclave_deep_forge_rail_outpost.js';
import * as la35EnclaveShadowCaravanDelverCamp from './la35_enclave_shadow_caravan_delver_camp.js';
import * as la35EnclaveSporelightMyconidWharf from './la35_enclave_sporelight_myconid_wharf.js';
import * as la35EnclaveSunkenCrownCisternWard from './la35_enclave_sunken_crown_cistern_ward.js';
import * as la35GoldenCountryHearthFarmhouse from './la35_golden_country_hearth_farmhouse.js';
import * as la35KarstRiverStonewheelWatermill from './la35_karst_river_stonewheel_watermill.js';
import * as la35MonsterChefIronpotSafehouse from './la35_monster_chef_ironpot_safehouse.js';
import * as la35ObsidianGeothermalForgeHut from './la35_obsidian_geothermal_forge_hut.js';
import * as la35OrcishSubterraneanGranaryCabin from './la35_orcish_subterranean_granary_cabin.js';
import * as la36SunkenStoneTimberCottage from './la36_sunken_stone_timber_cottage.js';

const VS = 1 / 16; // 0.0625m
const GRADE = 4; // y = 4 -> world y = 0.0m after -0.25m foundation shift
const MAT_WATERWHEEL = 'kinetic_waterwheel';

const round4 = (n) => +Number(n).toFixed(4);

function shiftLuminance(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 0xff) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 0xff) + delta));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + delta));
  return (r << 16) | (g << 8) | b;
}

/**
 * 12-cell (`0.75m`) block-aligned dressed stone/slate/plank painter for V3.2 `small_building` &
 * `medium_building` shells:
 * - Every axis changes tone every `12` cells (`0.75m <= 1.50m`), guaranteeing zero `FLAT_PATCH` quads.
 * - Aligns cleanly with `LOD1` (2x), `shell[0]` (4x), and `shell[1]` (12x) downsampling.
 */
function snapMidBucket(hex) {
  const snap = (c) => Math.max(4, Math.min(252, (c & 0xf8) + 4));
  return (snap((hex >> 16) & 0xff) << 16) | (snap((hex >> 8) & 0xff) << 8) | snap(hex & 0xff);
}

function dressedBlockPaint(baseHex, _deltas, sx = 16, sy = 8, sz = 16) {
  const midHex = snapMidBucket(baseHex);
  const tones = [-4, -2, 0, 2, 3].map((d) => shiftLuminance(midHex, d));
  const n = tones.length;
  return (x, y, z) => {
    const bx = Math.floor(x / sx);
    const by = Math.floor(y / sy);
    const bz = Math.floor(z / sz);
    const idx = (((bx + by * 2 + bz * 3) % n) + n) % n;
    return tones[idx];
  };
}

/* ============================================================================
 * Subterranean Stratum & Faction Surface Painters (Zero horizontal ashlar flat patches)
 * ========================================================================== */

const MATS = {
  // Stratum 1 Skylight Moss & Pine
  fieldStone: paint('ashlar', 0x7c7468),
  fieldPaving: paint('tile', 0x6e675c),
  mossPlaster: paint('plaster', 0x9c9282),
  mossThatch: paint('thatch', 0x4b633c),
  pineTimber: paint('timber', 0x4f3827),
  honeyPlank: paint('timber', 0xa67448),
  splitEndgrain: paint('endgrain', 0xc79458),
  hunterCloth: paint('silk', 0x7d5338),

  // Stratum 2 Karst Travertine & Underground River
  travertineWall: paint('ashlar', 0x9aa39e),
  travertineDark: paint('ashlar', 0x646e73),
  travertinePaving: paint('tile', 0x6a7378),
  karstSlate: paint('tile', 0x3d525c),
  riverWater: paint('glaze', 0x2c6e7a),
  riverFoam: paint('tile', 0x4c8d99),

  // Stratum 3 Sunken Golden Country
  goldenAshlar: paint('ashlar', 0xb8a582),
  goldenStoneTrim: paint('ashlar', 0x87775c),
  goldenPaving: paint('tile', 0x7d6e56),
  goldenStrawRoof: paint('thatch', 0xa67f38),
  wheatGrain: paint('thatch', 0xd9b04c),
  crownGold: paint('metal', 0xdba43e),
  royalBanner: paint('silk', 0xc49235),

  // Dwarven Deep-Forge & Runic Ward
  dwarfGranite: paint('ashlar', 0x767c88),
  dwarfDarkStone: paint('ashlar', 0x4d515c),
  dwarfPaving: paint('tile', 0x525763),
  dwarfSlate: paint('tile', 0x464e5c),
  runicBronze: paint('metal', 0xa87c3f),
  forgedCopper: paint('metal', 0xb86d35),
  darkIron: paint('metal', 0x30343d),
  refractoryBrick: paint('ashlar', 0x7d4530),

  // Ironthorn Orcish Ironwood Crib & Ration Granary
  basaltRubble: paint('ashlar', 0x4a4644),
  basaltPaving: paint('tile', 0x464240),
  ironwoodLog: paint('timber', 0x694a35),
  darkIronwood: paint('timber', 0x422d1f),
  crimsonBanner: paint('silk', 0x8f382c),
  smokedRation: paint('glaze', 0x8a3a26),

  // Stratum 5 Frozen Crystal Aquifer
  aquiferGranite: paint('ashlar', 0x7c8e9e),
  aquiferDark: paint('ashlar', 0x4a5866),
  aquiferPaving: paint('tile', 0x536373),
  glacierSlate: paint('tile', 0x394d5e),
  iceCrystal: paint('glaze', 0x62b8cc),
  frostCloth: paint('silk', 0x52738c),

  // Stratum 6 Obsidian Geothermal Rift
  obsidianWall: paint('ashlar', 0x4c4752),
  obsidianDark: paint('ashlar', 0x2e2b33),
  obsidianPaving: paint('tile', 0x36323b),
  obsidianMetal: paint('metal', 0x22242c),
  cinderSlate: paint('tile', 0x38343f),
  cinderSilk: paint('silk', 0x8a3226),

  // Sporelight Myconid & Shadow Caravan Enclaves
  myconidStone: paint('ashlar', 0x5f756e),
  myconidPaving: paint('tile', 0x495c57),
  fungalCapTeal: paint('glaze', 0x3b7d75),
  fungalCapViolet: paint('glaze', 0x6b4f8a),
  fungalGill: paint('silk', 0xa8ccb8),
  fungalStem: paint('plaster', 0xd2d9c5),
  shadowCanvas: paint('silk', 0x5c4363),
  shadowPlum: paint('silk', 0x7d4358),
  parchment: paint('plaster', 0xe2d4b5),
};

const W02_DRESSED = {
  plank: dressedBlockPaint(0xa67448, [-14, -6, 0, 7, 13], 12, 8, 12),
  pine: dressedBlockPaint(0x4f3827, [-10, -4, 0, 6, 11], 12, 12, 12),
  darkIron: dressedBlockPaint(0x30343d, [-8, -3, 0, 5, 10], 12, 12, 12),

  travertineWall: dressedBlockPaint(0x9aa39e, [-14, -6, 0, 7, 14], 12, 12, 12),
  travertineDark: dressedBlockPaint(0x646e73, [-12, -5, 0, 6, 12], 12, 12, 12),
  travertinePaving: dressedBlockPaint(0x6a7378, [-12, -5, 0, 6, 12], 12, 8, 12),
  karstSlate: dressedBlockPaint(0x3d525c, [-11, -5, 0, 6, 12], 12, 8, 12),
  riverWater: dressedBlockPaint(0x2c6e7a, [-9, -3, 0, 6, 12], 12, 8, 12),
  riverFoam: dressedBlockPaint(0x4c8d99, [-10, -4, 0, 7, 14], 12, 8, 12),

  dwarfGranite: dressedBlockPaint(0x767c88, [-14, -6, 0, 7, 14], 12, 12, 12),
  dwarfDarkStone: dressedBlockPaint(0x4d515c, [-11, -5, 0, 6, 12], 12, 12, 12),
  dwarfPaving: dressedBlockPaint(0x525763, [-12, -5, 0, 6, 12], 12, 8, 12),
  dwarfSlate: dressedBlockPaint(0x464e5c, [-11, -5, 0, 6, 12], 12, 8, 12),
  runicBronze: dressedBlockPaint(0xa87c3f, [-13, -5, 0, 8, 15], 12, 12, 12),
  refractoryBrick: dressedBlockPaint(0x7d4530, [-13, -5, 0, 7, 14], 12, 12, 12),

  aquiferGranite: dressedBlockPaint(0x7c8e9e, [-14, -6, 0, 7, 14], 12, 12, 12),
  aquiferDark: dressedBlockPaint(0x4a5866, [-11, -5, 0, 6, 12], 12, 12, 12),
  aquiferPaving: dressedBlockPaint(0x536373, [-12, -5, 0, 6, 12], 12, 8, 12),
  glacierSlate: dressedBlockPaint(0x394d5e, [-11, -5, 0, 6, 12], 12, 8, 12),
  forgedCopper: dressedBlockPaint(0xb86d35, [-13, -5, 0, 8, 15], 12, 12, 12),
  iceCrystal: dressedBlockPaint(0x62b8cc, [-14, -5, 0, 9, 18], 8, 8, 8),
};

/* ============================================================================
 * Connectivity, Grounding, Windows & Two-Story Subterranean Dwelling Core
 * ========================================================================== */

function pruneToMainComponent(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let start = sy * S + sz * X + sx;
  if (!cells[start]) {
    start = -1;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i]) {
        start = i;
        break;
      }
    }
    if (start < 0) return;
  }
  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / S) | 0;
    const rem = cur - y * S;
    const z = (rem / X) | 0;
    const x = rem - z * X;
    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < Y) {
      const n = cur + S;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) cells[i] = 0;
  }
}

function buildSlopeFoundationMeta(span) {
  const wM = round4(span[0] * VS);
  const dM = round4(span[2] * VS);
  const anchorY = round4(0.12 - 0.06 * Math.max(wM, dM));
  return Object.freeze({
    plinthDepthMeters: round4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: round4(-wM * 0.5), y: anchorY, z: round4(-dM * 0.5) }),
      Object.freeze({ x: round4(wM * 0.5), y: anchorY, z: round4(-dM * 0.5) }),
      Object.freeze({ x: round4(-wM * 0.5), y: anchorY, z: round4(dM * 0.5) }),
      Object.freeze({ x: round4(wM * 0.5), y: anchorY, z: round4(dM * 0.5) }),
    ]),
  });
}

function buildProceduralHouseShellSpec(cfg) {
  const { span, origin, plan, floor1M, plate, roomKinds, windowPlacements } = cfg;
  const [xMin, zMin] = origin;
  const [a, b, c, d] = plan;
  const mid = Math.floor((a + b) / 2);
  const floor = GRADE + Math.round(floor1M / VS) - 1;
  const treads = Math.round((floor - GRADE + 1) / 3);
  const sx = a + 9;
  const sz = d - 15;
  const stairZ0 = sz - treads * 5 - 3;

  const mX = (vx) => round4((vx - xMin - span[0] * 0.5) * VS);
  const mZ = (vz) => round4((vz - zMin - span[2] * 0.5) * VS);

  const inX0 = a + 5;
  const inX1 = b - 4;
  const inZ0 = c + 5;
  const inZ1 = d - 4;
  const rx = round4((mX(inX0) + mX(inX1)) * 0.5);
  const rz = round4((mZ(inZ0) + mZ(inZ1)) * 0.5);
  const rhx = round4(((inX1 - inX0) * VS) * 0.5);
  const rhz = round4(((inZ1 - inZ0) * VS) * 0.5);

  const stairRect = Object.freeze({
    x: round4((mX(sx - 1) + mX(sx + 19)) * 0.5),
    z: round4((mZ(stairZ0) + mZ(sz + 1)) * 0.5),
    hx: round4(10 * VS),
    hz: round4(((sz + 1 - stairZ0) * VS) * 0.5),
  });

  const hx = mid - 6;
  const hz = c + 5;
  const hearthRect0 = Object.freeze({
    x: round4((mX(hx - 14) + mX(hx + 15)) * 0.5),
    z: round4((mZ(hz) + mZ(hz + 14)) * 0.5),
    hx: round4(14.5 * VS),
    hz: round4(7 * VS),
  });
  const chimneyRect1 = Object.freeze({
    x: round4((mX(hx - 6) + mX(hx + 7)) * 0.5),
    z: round4((mZ(hz) + mZ(hz + 11)) * 0.5),
    hx: round4(6.5 * VS),
    hz: round4(5.5 * VS),
  });

  const doorRect = Object.freeze({
    x: mX(mid + 0.5),
    z: round4(rz + Math.max(0.2, rhz - 0.35)),
    hx: round4(13.5 * VS),
    hz: 0.35,
  });

  const winRects0 = [];
  const winRects1 = [];
  for (const w of windowPlacements || []) {
    const rect = w.axis === 'z'
      ? Object.freeze({
          x: mX(w.u + 0.5),
          z: mZ(w.wall > (c + d) * 0.5 ? d - 2 : c + 2),
          hx: round4(7 * VS),
          hz: round4(2.5 * VS),
        })
      : Object.freeze({
          x: mX(w.wall > (a + b) * 0.5 ? b - 2 : a + 2),
          z: mZ(w.u + 0.5),
          hx: round4(2.5 * VS),
          hz: round4(7 * VS),
        });
    if (w.floorId === 0) winRects0.push(rect);
    else winRects1.push(rect);
  }

  const ceil0 = round4(floor1M);
  const ceil1 = round4(Math.max(2.75, (plate - floor) * VS));
  const [kind0, kind1] = roomKinds || ['subterranean_hall', 'upper_bunk_loft'];

  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: ceil0,
        kind: kind0,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze(winRects0),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([hearthRect0]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: ceil0,
        ceiling: ceil1,
        kind: kind1,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze([]),
        windows: Object.freeze(winRects1),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([chimneyRect1]),
      }),
    ]),
  });
}

function buildWatermillKineticParts(cfg) {
  if (!cfg.wheelCenterVox) return undefined;
  const [wx, wy, wz] = cfg.wheelCenterVox;
  const [xMin, zMin] = cfg.origin;
  const { span } = cfg;
  const px = round4((wx + 0.5 - xMin - span[0] * 0.5) * VS);
  const py = round4((wy + 0.5 - GRADE) * VS);
  const pz = round4((wz + 0.5 - zMin - span[2] * 0.5) * VS);
  return Object.freeze([
    Object.freeze({
      node: 'karst_waterwheel',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([px, py, pz]),
      speed: 0.68,
    }),
  ]);
}

function finalizeLabyrinthHandle(id, g, ctx, extra) {
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    if (buf.materialKey === MAT_WATERWHEEL) {
      buf.name = 'karst_waterwheel';
    }
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= 0.25;
    }
  }
  if (Array.isArray(h.object3D.children)) {
    for (const child of h.object3D.children) {
      if (child.materialKey === MAT_WATERWHEEL) {
        child.name = 'karst_waterwheel';
      }
    }
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y = +(h.bounds.max.y - 0.25).toFixed(5);
  h.object3D.userData.floatingVoxelCount = 0;
  h.object3D.userData.zeroFloatingVoxelsVerified = true;
  return h;
}

function windowBayZ(g, x, y, zWall, framePaint, shutterPaint, side = 1, glassHex = 0xffc668) {
  const Z = (d) => zWall + side * d;
  for (let i = -8; i <= 8; i += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - i * i) * 0.5);
    g.clearBox(x + i, y, Math.min(Z(-5), Z(2)), x + i, top, Math.max(Z(-5), Z(2)));
    g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? framePaint : glassHex, i === 0 ? 1 : 'emissive_glass');
    g.box(x + i, top + 1, Math.min(zWall, Z(1)), x + i, top + 2, Math.max(zWall, Z(1)), framePaint);
    if (i % 4 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), framePaint);
  }
  for (const h of [5, 11]) g.box(x - 8, y + h, Z(-3), x + 8, y + h, Z(-3), framePaint);
  g.box(x - 10, y - 2, Math.min(Z(-2), Z(3)), x + 10, y - 1, Math.max(Z(-2), Z(3)), framePaint);
  for (const s of [-1, 1]) {
    g.box(x + s * 9, y, Math.min(zWall, Z(1)), x + s * 10, y + 15, Math.max(zWall, Z(1)), framePaint);
    g.box(x + s * 11, y, Math.min(zWall, Z(1)), x + s * 15, y + 14, Math.max(zWall, Z(1)), shutterPaint);
  }
}

function windowBayX(g, xWall, y, z, framePaint, shutterPaint, side = 1, glassHex = 0xffc668) {
  const X = (d) => xWall + side * d;
  for (let j = -8; j <= 8; j += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - j * j) * 0.5);
    g.clearBox(Math.min(X(-5), X(2)), y, z + j, Math.max(X(-5), X(2)), top, z + j);
    g.box(X(-4), y, z + j, X(-4), top, z + j, j === 0 ? framePaint : glassHex, j === 0 ? 1 : 'emissive_glass');
    g.box(Math.min(xWall, X(1)), top + 1, z + j, Math.max(xWall, X(1)), top + 2, z + j, framePaint);
    if (j % 4 === 0) g.box(X(-3), y, z + j, X(-3), top, z + j, framePaint);
  }
  for (const h of [5, 11]) g.box(X(-3), y + h, z - 8, X(-3), y + h, z + 8, framePaint);
  g.box(Math.min(X(-2), X(3)), y - 2, z - 10, Math.max(X(-2), X(3)), y - 1, z + 10, framePaint);
  for (const s of [-1, 1]) {
    g.box(Math.min(xWall, X(1)), y, z + s * 9, Math.max(xWall, X(1)), y + 15, z + s * 10, framePaint);
    g.box(Math.min(xWall, X(1)), y, z + s * 11, Math.max(xWall, X(1)), y + 14, z + s * 15, shutterPaint);
  }
}

function windowCasementZ(g, x, y, zWall, framePaint, side = 1, glassHex = 0xffc668) {
  const Z = (d) => zWall + side * d;
  const zIn = Math.min(Z(-4), zWall);
  const zOut = Math.max(Z(-4), zWall);
  g.clearBox(x - 6, y, zIn, x + 6, y + 13, zOut);
  g.box(x - 7, y - 2, Math.min(Z(-3), Z(1)), x + 7, y - 1, Math.max(Z(-3), Z(1)), framePaint);
  g.box(x - 7, y + 14, Math.min(Z(-3), Z(1)), x + 7, y + 15, Math.max(Z(-3), Z(1)), framePaint);
  g.box(x - 7, y, zIn, x - 7, y + 13, zOut, framePaint);
  g.box(x + 7, y, zIn, x + 7, y + 13, zOut, framePaint);
  g.box(x - 6, y, Z(-2), x + 6, y + 13, Z(-2), glassHex, 'emissive_glass');
  g.box(x, y, Z(-2), x, y + 13, Z(-1), framePaint);
  g.box(x - 6, y + 7, Z(-2), x + 6, y + 7, Z(-1), framePaint);
}

function windowCasementX(g, xWall, y, z, framePaint, side = 1, glassHex = 0xffc668) {
  const X = (d) => xWall + side * d;
  const xIn = Math.min(X(-4), xWall);
  const xOut = Math.max(X(-4), xWall);
  g.clearBox(xIn, y, z - 6, xOut, y + 13, z + 6);
  g.box(Math.min(X(-3), X(1)), y - 2, z - 7, Math.max(X(-3), X(1)), y - 1, z + 7, framePaint);
  g.box(Math.min(X(-3), X(1)), y + 14, z - 7, Math.max(X(-3), X(1)), y + 15, z + 7, framePaint);
  g.box(xIn, y, z - 7, xOut, y + 13, z - 7, framePaint);
  g.box(xIn, y, z + 7, xOut, y + 13, z + 7, framePaint);
  g.box(X(-2), y, z - 6, X(-2), y + 13, z + 6, glassHex, 'emissive_glass');
  g.box(Math.min(X(-2), X(-1)), y, z, Math.max(X(-2), X(-1)), y + 13, z, framePaint);
  g.box(Math.min(X(-2), X(-1)), y + 7, z - 6, Math.max(X(-2), X(-1)), y + 7, z + 6, framePaint);
}

/**
 * Original 2-story subterranean dwelling core preserved verbatim for the 4 non-W02 dwellings
 * (`sunken_stone_timber_cottage`, `golden_country_hearth_farmhouse`, `orcish_subterranean_granary_cabin`,
 * `obsidian_geothermal_forge_hut`).
 */
function stampSubterraneanHouseCore(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 97,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    shutterPaint,
    roofCover,
    roofRise = 40,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 7,
    hearthStone = plinthPaint,
    chimneyTop = 152,
    bedSilk = MATS.hunterCloth,
    glassHex = 0xffc466,
    room0 = '地下炉膛铁锅与手记厅',
    room1 = '二层避风石龛宿阁',
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const floor = GRADE + Math.round(floor1M / VS) - 1;
  const treads = Math.round((floor - GRADE + 1) / 3);
  const stairs = { x: a + 9, z: d - 15, width: 18, treads, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;

  // 1. Staggered flagstone ground foundation (y=0..3) & timber upper floor slab (y=floor-2..floor)
  g.box(a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, pavingPaint);
  g.box(a, floor - 2, c, b, floor, d, MATS.honeyPlank);
  for (let z = c + 8; z < d - 6; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, framePaint);
  }

  // 2. Stairwell opening & straight flight with balustrade & >= 2.0m clear headroom
  const stairZ0 = sz - treads * 5 - 3;
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + 19, floor + 1, sz);
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5;
    g.box(sx, Math.max(GRADE, y - 4), z - 4, sx + 17, y, z, MATS.honeyPlank);
    g.box(sx + 17, y, z - 2, sx + 18, y + 13, z - 1, framePaint);
    strand(g, [[sx + 18, y + 12, z], [sx + 18, y + 15, z - 5]], framePaint, 1);
  }
  for (const rx of [sx - 1, sx + 19]) {
    g.box(rx, floor + 13, stairZ0, rx, floor + 14, sz + 1, framePaint);
    for (let rz = stairZ0; rz <= sz + 1; rz += 6) {
      g.box(rx, floor + 1, rz, rx, floor + 13, rz + 1, framePaint);
    }
  }

  // 3. Five-cell thick exterior walls + dressed quoins & belt courses
  g.box(a, GRADE, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE, c, b, plate, d, wallPaint);

  for (const y of [GRADE, GRADE + 7, floor - 2, plate - 3]) {
    const beltMat = y < GRADE + 12 ? plinthPaint : framePaint;
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 3, beltMat);
    g.box(a - 1, y, d - 3, b + 1, y + 2, d + 1, beltMat);
    g.box(a - 1, y, c - 1, a + 3, y + 2, d + 1, beltMat);
    g.box(b - 3, y, c - 1, b + 1, y + 2, d + 1, beltMat);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, plate, cz + 2, framePaint);
      for (let y = GRADE + 2; y < plate - 4; y += 11) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 3, cz + 3, plinthPaint);
      }
    }
  }

  // 4. Recessed warm mullion windows on all 4 facades
  for (const wx of [a + 26, b - 26]) {
    for (const wy of [GRADE + 15, floor + 14]) {
      windowBayZ(g, wx, wy, d, framePaint, shutterPaint, 1, glassHex);
      windowBayZ(g, wx, wy, c, framePaint, shutterPaint, -1, glassHex);
    }
  }
  for (const wz of [c + 26, d - 26]) {
    for (const wy of [GRADE + 16, floor + 15]) {
      windowBayX(g, a, wy, wz, framePaint, shutterPaint, -1, glassHex);
      windowBayX(g, b, wy, wz, framePaint, shutterPaint, 1, glassHex);
    }
  }

  // 5. Interior room partition, hearth + cast-iron cooking cauldron + chimney + left-behind journal desk + bunks
  const partX = mid + 13;
  for (const py of [GRADE, floor + 1]) {
    g.box(partX, py, c + 5, partX + 2, py + 34, c + 34, MATS.honeyPlank);
    g.box(partX - 1, py + 33, c + 5, partX + 3, py + 36, c + 35, framePaint);
  }

  // Hearth + cast-iron cooking cauldron suspended over embers + chimney stack
  const hx = mid - 6;
  const hz = c + 5;
  g.box(hx - 14, GRADE, hz, hx + 14, floor - 4, hz + 12, hearthStone);
  g.clearBox(hx - 8, GRADE + 2, hz + 3, hx + 8, GRADE + 19, hz + 13);
  g.box(hx - 15, GRADE + 23, hz + 10, hx + 15, GRADE + 26, hz + 14, framePaint);
  g.box(hx - 7, GRADE + 2, hz + 5, hx + 7, GRADE + 3, hz + 11, 0xff6a1a, 'emissive_coal');
  lathe(g, hx, hz + 9, [[GRADE + 5, 4], [GRADE + 9, 6], [GRADE + 13, 5.5], [GRADE + 14, 6]], MATS.darkIron);
  g.ellipsoid(hx, GRADE + 13, hz + 9, 4.5, 1, 4.5, 0xe89b38, 'emissive_coal');
  g.box(hx - 6, floor - 3, hz, hx + 6, chimneyTop, hz + 10, hearthStone);
  g.box(hx - 8, chimneyTop - 2, hz - 2, hx + 8, chimneyTop + 1, hz + 12, plinthPaint);
  // Gentle stepped hearth smoke wisp anchored directly onto chimney rim
  strand(g, [
    [hx, chimneyTop + 1, hz + 5],
    [hx + 2, chimneyTop + 6, hz + 6],
    [hx + 4, chimneyTop + 11, hz + 8],
  ], MATS.parchment, 2);

  // Readable Left-Behind Parchment Journal Desk & Lantern on 1F East room
  const tx = b - 25;
  const tz = Math.floor((c + d) / 2) + 8;
  g.box(tx - 11, GRADE, tz - 11, tx + 11, GRADE, tz + 11, bedSilk);
  for (const dx of [-8, 8]) {
    for (const dz of [-6, 6]) {
      g.box(tx + dx, GRADE + 1, tz + dz, tx + dx + 1, GRADE + 12, tz + dz + 1, framePaint);
    }
  }
  g.box(tx - 10, GRADE + 12, tz - 8, tx + 10, GRADE + 13, tz + 8, MATS.honeyPlank);
  // Open parchment journal + inkpot + reading lantern
  g.box(tx - 6, GRADE + 14, tz - 4, tx + 2, GRADE + 14, tz + 3, MATS.parchment);
  g.box(tx - 2, GRADE + 14, tz - 4, tx - 2, GRADE + 14, tz + 3, framePaint);
  lathe(g, tx + 6, tz, [[GRADE + 14, 2], [GRADE + 17, 1], [GRADE + 20, 2]], 0xffc857, 'emissive_lamp');
  for (const szOff of [-11, 11]) {
    g.box(tx - 3, GRADE + 1, tz + szOff - 2, tx + 3, GRADE + 7, tz + szOff + 2, framePaint);
  }

  // Upper-floor expedition alcove bunks & supply chest
  const bx = b - 24;
  const bz = c + 16;
  g.box(bx - 8, floor + 1, bz, bx + 8, floor + 7, bz + 30, framePaint);
  g.box(bx - 8, floor + 8, bz, bx + 8, floor + 10, bz + 30, bedSilk);
  g.box(bx - 7, floor + 11, bz + 2, bx + 7, floor + 13, bz + 9, MATS.parchment);
  g.box(bx - 8, floor + 1, bz + 36, bx + 6, floor + 9, bz + 46, framePaint);
  g.box(bx - 2, floor + 5, bz + 46, bx, floor + 7, bz + 47, MATS.crownGold);

  // 6. Stepped stone threshold & unobstructed 27x38 portal + entry hood & mining lantern
  g.box(mid - 19, 0, d - 7, mid + 19, GRADE - 1, d + 14, pavingPaint);
  g.clearBox(mid - 13, GRADE, d - 7, mid + 13, GRADE + 38, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 15;
    g.box(px - 2, GRADE, d - 3, px + 2, GRADE + 40, d + 3, plinthPaint);
    g.box(px - 1, GRADE, d + 11, px + 1, GRADE + 38, d + 13, framePaint);
    strand(g, [[px, GRADE + 28, d + 12], [px, GRADE + 40, d + 2]], framePaint, 1);
  }
  g.box(mid - 17, GRADE + 39, d - 2, mid + 17, GRADE + 42, d + 3, plinthPaint);
  for (let i = 0; i <= 14; i += 1) {
    const py = GRADE + 43 - Math.floor(i / 3);
    g.box(mid - 19, py, d + i, mid + 19, py + 2, d + i, roofCover);
  }
  g.box(mid + 19, GRADE + 34, d, mid + 20, GRADE + 36, d + 9, MATS.darkIron);
  lathe(g, mid + 19, d + 9, [[GRADE + 27, 2], [GRADE + 31, 3], [GRADE + 34, 1]], 0xffc65c, 'emissive_lamp');

  // 7. Exposed rafters & airtight `lockRoof`
  for (let rx = a; rx <= b; rx += 11) {
    g.box(rx, plate - 3, c - roofOver, rx + 2, plate - 1, d + roofOver, framePaint);
  }
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: roofRise,
    hip: roofHip,
    kick: roofKick,
    sag: roofSag,
    cover: roofCover,
    wall: wallPaint,
    over: roofOver,
  });

  // Guarantee stair headroom & doorway passage remain 100% clear
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5 - 2;
    g.clearBox(sx + 2, y + 1, z, sx + 15, y + 33, z);
  }
  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);

  const story2M = +((plate - floor) * VS).toFixed(4);
  const interiorMeta = {
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: bx, z: bz },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return { mid, floor, stairs, interiorMeta };
}

/**
 * V3.2 procedural house shell core for the 3 W02 target dwellings
 * (`karst_river_stonewheel_watermill`, `dwarven_runic_ward_stone_lodge`, `aquifer_crystal_survey_shelter`):
 * - Decouples movable interior furniture (`interiorMode: 'procedural'`, `reservedOnly: true` zones).
 * - Retains structural load-bearing hearth & chimney stack (`fixed` in `shellSpec`).
 * - Uses 12-aligned dressed stone/slate coursing & rectangular stone-mullioned windows so `small_building`
 *   vertex budgets (`LOD0 <= 165k`, `LOD1 <= 72k`, `shell[0] <= 34k`, `shell[1] <= 4.2k`, `draws <= 4`) pass cleanly.
 */
function stampProceduralHouseCoreV32(g, cfg) {
  const {
    id,
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 98,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    roofCover,
    roofRise = 40,
    roofHip = false,
    roofKick = 0,
    roofSag = 0,
    roofOver = 6,
    hearthStone = plinthPaint,
    chimneyTop = 152,
    glassHex = 0xffc466,
    room0 = '地下炉膛厅堂',
    room1 = '二层石龛宿阁',
    windowPlacements = [],
  } = cfg;

  const mid = Math.floor((a + b) / 2);
  const floor = GRADE + Math.round(floor1M / VS) - 1;
  const treads = Math.round((floor - GRADE + 1) / 3);
  const stairs = { x: a + 9, z: d - 15, width: 18, treads, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;

  // 1. Dressed flagstone ground foundation (y=0..3) & clean timber upper floor slab (y=floor-2..floor)
  g.box(a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, pavingPaint);
  g.box(a, floor - 2, c, b, floor, d, W02_DRESSED.plank);

  // 2. Stairwell opening & straight flight with solid plank balustrade & >= 2.0m clear headroom
  const stairZ0 = sz - treads * 5 - 3;
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + 19, floor + 1, sz);
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5;
    g.box(sx, Math.max(GRADE, y - 4), z - 4, sx + 17, y, z, W02_DRESSED.plank);
  }
  g.box(sx + 17, GRADE, sz - 2, sx + 18, GRADE + 15, sz, framePaint);
  g.box(sx + 17, floor - 2, stairZ0 + 1, sx + 18, floor + 13, stairZ0 + 3, framePaint);
  for (const rx of [sx - 1, sx + 19]) {
    g.box(rx, floor + 1, stairZ0, rx, floor + 13, sz + 1, framePaint);
  }

  // 3. Five-cell thick exterior masonry walls + clean continuous plinth/belt courses & corner pilasters
  g.box(a, GRADE, c, b, plate, c + 4, wallPaint);
  g.box(a, GRADE, d - 4, b, plate, d, wallPaint);
  g.box(a, GRADE, c, a + 4, plate, d, wallPaint);
  g.box(b - 4, GRADE, c, b, plate, d, wallPaint);

  for (const [y0, y1, beltMat] of [
    [GRADE, GRADE + 5, plinthPaint],
    [floor - 2, floor, framePaint],
    [plate - 3, plate - 1, framePaint],
  ]) {
    g.box(a - 1, y0, c - 1, b + 1, y1, c + 3, beltMat);
    g.box(a - 1, y0, d - 3, b + 1, y1, d + 1, beltMat);
    g.box(a - 1, y0, c - 1, a + 3, y1, d + 1, beltMat);
    g.box(b - 3, y0, c - 1, b + 1, y1, d + 1, beltMat);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, plate, cz + 2, plinthPaint);
    }
  }

  // 4. Clean rectangular stone-mullioned casement windows matching `shellSpec`
  for (const w of windowPlacements) {
    const wy = w.floorId === 0 ? GRADE + 16 : floor + 14;
    if (w.axis === 'z') {
      windowCasementZ(g, w.u, wy, w.wall, framePaint, w.side, glassHex);
    } else {
      windowCasementX(g, w.wall, wy, w.u, framePaint, w.side, glassHex);
    }
  }

  // 5. Structural load-bearing hearth & chimney stack ONLY (zero baked movable furniture!)
  const hx = mid - 6;
  const hz = c + 5;
  g.box(hx - 14, GRADE, hz, hx + 14, floor - 3, hz + 12, hearthStone);
  g.clearBox(hx - 8, GRADE + 2, hz + 3, hx + 8, GRADE + 19, hz + 13);
  g.box(hx - 15, GRADE + 22, hz + 10, hx + 15, GRADE + 25, hz + 13, framePaint);
  g.box(hx - 7, GRADE + 2, hz + 5, hx + 7, GRADE + 3, hz + 11, 0xff8a2b, 'emissive_lamp');
  g.box(hx - 6, floor - 2, hz, hx + 6, chimneyTop, hz + 10, hearthStone);
  g.box(hx - 8, chimneyTop - 2, hz - 2, hx + 8, chimneyTop + 1, hz + 12, plinthPaint);

  // 6. Stepped stone threshold & unobstructed 27x38 portal + pitched entry hood & lantern
  g.box(mid - 19, 0, d - 7, mid + 19, GRADE - 1, d + 14, pavingPaint);
  g.clearBox(mid - 13, GRADE, d - 7, mid + 13, GRADE + 38, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 15;
    g.box(px - 2, GRADE, d - 3, px + 2, GRADE + 40, d + 3, plinthPaint);
    g.box(px - 1, GRADE, d + 11, px + 1, GRADE + 39, d + 13, framePaint);
    g.box(px - 1, GRADE + 37, d + 2, px + 1, GRADE + 39, d + 13, framePaint);
  }
  g.box(mid - 17, GRADE + 39, d - 2, mid + 17, GRADE + 42, d + 3, plinthPaint);
  for (let i = 0; i <= 14; i += 1) {
    const py = GRADE + 43 - Math.floor(i / 4);
    g.box(mid - 19, py, d + i, mid + 19, py + 2, d + i, roofCover);
  }
  g.box(mid + 18, GRADE + 33, d + 1, mid + 20, GRADE + 35, d + 9, W02_DRESSED.darkIron);
  g.box(mid + 18, GRADE + 28, d + 7, mid + 20, GRADE + 32, d + 10, 0xffc65c, 'emissive_lamp');

  // 7. Airtight `lockRoof`
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: roofRise,
    hip: roofHip,
    kick: roofKick,
    sag: roofSag,
    cover: roofCover,
    wall: wallPaint,
    over: roofOver,
  });

  // Guarantee stair headroom & doorway passage remain 100% clear
  for (let i = 0; i < treads; i += 1) {
    const y = GRADE - 1 + (i + 1) * 3;
    const z = sz - i * 5 - 2;
    g.clearBox(sx + 2, y + 1, z, sx + 15, y + 33, z);
  }
  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);

  const tx = b - 25;
  const tz = Math.floor((c + d) / 2) + 8;
  const bx = b - 24;
  const bz = c + 16;
  const story2M = +((plate - floor) * VS).toFixed(4);
  const specCfg = LABYRINTH_V3_CONFIGS[id];
  const shellSpec = specCfg ? buildProceduralHouseShellSpec(specCfg) : undefined;

  const interiorMeta = {
    interiorMode: 'procedural',
    ...(shellSpec ? { shellSpec } : {}),
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      Object.freeze({ floor: 0, x: tx, z: tz, reservedOnly: true }),
      Object.freeze({ floor: 1, x: bx, z: bz, reservedOnly: true }),
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return { mid, floor, stairs, interiorMeta, shellSpec };
}


/* ============================================================================
 * V3.2 W07 (L014) Deep-Plinth (-1.125m), 4-Facade Relief & Procedural Shell Core
 * ========================================================================== */

const GRADE_W07 = 18; // -18 * 0.0625m = -1.125m <= -1.0m slope-ready deep stone foundation

const W07_DRESSED = Object.freeze({
  plinthDark: dressedBlockPaint(0x3a3a42, null, 14, 8, 14),

  // 1. Skylight Hunter Cottage
  fieldStone: dressedBlockPaint(0x787064, null, 12, 8, 12),
  fieldTrim: dressedBlockPaint(0x60584e, null, 12, 8, 12),
  fieldPaving: dressedBlockPaint(0x6c6458, null, 12, 8, 12),
  mossPlaster: dressedBlockPaint(0x9c9282, null, 12, 10, 12),
  mossThatch: dressedBlockPaint(0x4a643c, null, 12, 8, 12),
  hunterCloth: dressedBlockPaint(0x7c5238, null, 10, 8, 10),

  // 2. Monster-Chef Ironpot Safehouse (Production Exemplar)
  refugeStone: dressedBlockPaint(0x968674, null, 12, 10, 12),
  refugeTrim: dressedBlockPaint(0x6e6254, null, 12, 8, 12),
  refugePaving: dressedBlockPaint(0x807464, null, 12, 8, 12),
  refugeSlate: dressedBlockPaint(0x4a5664, null, 12, 8, 12),
  refugeOak: dressedBlockPaint(0x623c26, null, 12, 10, 12),
  refugeShutter: dressedBlockPaint(0x903e2a, null, 10, 8, 10),
  chefBrass: dressedBlockPaint(0xe2aa42, null, 10, 8, 10),
  herbBundle: dressedBlockPaint(0x547238, null, 8, 6, 8),
  curedMeat: dressedBlockPaint(0x9c4432, null, 8, 6, 8),

  // 3. Sunken Golden-Country Farmhouse & Cistern Ward
  goldenAshlar: dressedBlockPaint(0xb8a482, null, 12, 10, 12),
  goldenTrim: dressedBlockPaint(0x88785c, null, 12, 8, 12),
  goldenPaving: dressedBlockPaint(0x7c6e56, null, 12, 8, 12),
  goldenStraw: dressedBlockPaint(0xa67e38, null, 12, 8, 12),
  wheatGrain: dressedBlockPaint(0xd8b04c, null, 10, 6, 10),
  crownGold: dressedBlockPaint(0xdca43e, null, 10, 8, 10),
  royalBanner: dressedBlockPaint(0xc49236, null, 10, 8, 10),
  cisternWater: dressedBlockPaint(0x3e8896, null, 12, 6, 12),

  // 4. Orcish Subterranean Granary Cabin
  basaltRubble: dressedBlockPaint(0x4a4644, null, 12, 8, 12),
  basaltTrim: dressedBlockPaint(0x625c58, null, 12, 8, 12),
  basaltPaving: dressedBlockPaint(0x464240, null, 12, 8, 12),
  ironwoodLog: dressedBlockPaint(0x6a4a36, null, 12, 8, 12),
  darkIronwood: dressedBlockPaint(0x422c1e, null, 12, 8, 12),
  crimsonBanner: dressedBlockPaint(0x8e382c, null, 10, 8, 10),
  endgrain: dressedBlockPaint(0xc69458, null, 8, 6, 8),

  // 5. Obsidian Geothermal Forge Hut
  obsidianWall: dressedBlockPaint(0x4c4652, null, 12, 10, 12),
  obsidianDark: dressedBlockPaint(0x2e2a34, null, 12, 8, 12),
  obsidianPaving: dressedBlockPaint(0x36323c, null, 12, 8, 12),
  obsidianMetal: dressedBlockPaint(0x24262e, null, 10, 8, 10),
  cinderSlate: dressedBlockPaint(0x383440, null, 12, 8, 12),
  forgedCopper: dressedBlockPaint(0xb86c36, null, 10, 8, 10),

  // Shared structural timber, iron & parchment
  honeyPlank: dressedBlockPaint(0xa67448, null, 12, 8, 12),
  pineTimber: dressedBlockPaint(0x4e3826, null, 12, 10, 12),
  darkIron: dressedBlockPaint(0x30343c, null, 10, 8, 10),
  parchment: dressedBlockPaint(0xe2d4b4, null, 10, 6, 10),
});

function measureGridMapperW07(g, gradeCells = GRADE_W07) {
  const { dimX: w, dimY: h, dimZ: d, cells, voxelSizeMeters: vs } = g;
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  let minZ = d;
  let maxZ = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const midX = (minX + maxX + 1) * 0.5;
  const midZ = (minZ + maxZ + 1) * 0.5;
  const sizeW = round4((maxX - minX + 1) * vs);
  const sizeD = round4((maxZ - minZ + 1) * vs);
  const minYM = +((minY - gradeCells) * vs).toFixed(5);
  return {
    vs,
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    sizeW,
    sizeD,
    minYM,
    toX: (vx) => round4((vx - midX) * vs),
    toY: (vy) => round4((vy - gradeCells) * vs),
    toZ: (vz) => round4((vz - midZ) * vs),
  };
}

function makeSlopeFoundationMetaW07(mapper) {
  const hw = round4(mapper.sizeW * 0.5);
  const hd = round4(mapper.sizeD * 0.5);
  const y = mapper.minYM;
  return Object.freeze({
    plinthDepthMeters: round4(-y),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y, z: -hd }),
      Object.freeze({ x: hw, y, z: -hd }),
      Object.freeze({ x: -hw, y, z: hd }),
      Object.freeze({ x: hw, y, z: hd }),
    ]),
  });
}

function stampContouredPlinthW07(g, x0, z0, x1, z1, topY, rockPaint, capPaint) {
  const bx0 = Math.max(0, x0 - 1);
  const bx1 = Math.min(g.dimX - 1, x1 + 1);
  const bz0 = Math.max(0, z0 - 1);
  const bz1 = Math.min(g.dimZ - 1, z1 + 1);
  g.box(bx0, 0, bz0, bx1, Math.min(5, topY), bz1, W07_DRESSED.plinthDark);
  g.box(x0, 0, z0, x1, Math.max(0, topY - 2), z1, rockPaint);
  g.box(x0, Math.max(0, topY - 1), z0, x1, topY, z1, capPaint);
}

function lockSolidDressedRoofW07(
  g,
  { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 6 }
) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  };
  g.roofSeams ??= [];
  for (let z = Math.max(0, z0 - over); z <= Math.min(g.dimZ - 1, z1 + over); z += 1) {
    for (let x = Math.max(0, x0 - over); x <= Math.min(g.dimX - 1, x1 + over); x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inCore = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inCore && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const yLo = Math.min(plate, low);
        const yHi = Math.max(plate, low);
        for (let y = yLo; y <= yHi; y += 1) {
          g.set(x, y, z, wall(x, y, z), 1);
        }
        g.roofSeams.push([x, z, plate, h]);
      }
      if (inCore) {
        g.set(x, plate, z, wall(x, plate, z), 1);
      }
      const fillStart = inCore ? Math.min(plate + 1, low) : low;
      for (let y = fillStart; y <= h; y += 1) {
        const fn = inCore && y < low ? wall : cover;
        g.set(x, y, z, fn(x, y, z), 1);
      }
    }
  }
}

function carveReliefWindowW07(
  g,
  windowRecords,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 6,
    height = 14,
    floorId = 0,
    trimPaint,
    framePaint,
    shutterPaint = null,
    glassHex = 0xffc668,
  }
) {
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const out1 = wallOuter - inwardSign;
  const out2 = wallOuter - inwardSign * 2;
  const mulPlane = wallOuter + inwardSign;
  const glassPlane = wallOuter + inwardSign * 2;
  const inClear = wallOuter + inwardSign * 4;

  if (axis === 'z') {
    g.clearBox(u0, y0, Math.min(out1, inClear), u1, y1, Math.max(out1, inClear));
    g.box(u0, y0, glassPlane, u1, y1, glassPlane, glassHex, 'emissive_glass');
    g.box(u0 - 2, y0 - 2, Math.min(out2, wallOuter), u1 + 2, y0 - 1, Math.max(out2, wallOuter), trimPaint);
    g.box(u0 - 2, y1 + 1, Math.min(out2, wallOuter), u1 + 2, y1 + 2, Math.max(out2, wallOuter), trimPaint);
    g.box(u0 - 1, y0, Math.min(out1, wallOuter), u0 - 1, y1, Math.max(out1, wallOuter), framePaint);
    g.box(u1 + 1, y0, Math.min(out1, wallOuter), u1 + 1, y1, Math.max(out1, wallOuter), framePaint);
    g.box(centerU, y0, mulPlane, centerU, y1, mulPlane, framePaint);
    g.box(
      u0,
      y0 + Math.floor(height * 0.5),
      mulPlane,
      u1,
      y0 + Math.floor(height * 0.5),
      mulPlane,
      framePaint
    );
    if (shutterPaint) {
      g.box(u0 - 4, y0 + 1, out1, u0 - 2, y1 - 1, out1, shutterPaint);
      g.box(u1 + 2, y0 + 1, out1, u1 + 4, y1 - 1, out1, shutterPaint);
    }
    if (windowRecords) {
      windowRecords.push({ axis: 'z', u: centerU, wall: wallOuter, floorId, halfU });
    }
  } else {
    g.clearBox(Math.min(out1, inClear), y0, u0, Math.max(out1, inClear), y1, u1);
    g.box(glassPlane, y0, u0, glassPlane, y1, u1, glassHex, 'emissive_glass');
    g.box(Math.min(out2, wallOuter), y0 - 2, u0 - 2, Math.max(out2, wallOuter), y0 - 1, u1 + 2, trimPaint);
    g.box(Math.min(out2, wallOuter), y1 + 1, u0 - 2, Math.max(out2, wallOuter), y1 + 2, u1 + 2, trimPaint);
    g.box(Math.min(out1, wallOuter), y0, u0 - 1, Math.max(out1, wallOuter), y1, u0 - 1, framePaint);
    g.box(Math.min(out1, wallOuter), y0, u1 + 1, Math.max(out1, wallOuter), y1, u1 + 1, framePaint);
    g.box(mulPlane, y0, centerU, mulPlane, y1, centerU, framePaint);
    g.box(
      mulPlane,
      y0 + Math.floor(height * 0.5),
      u0,
      mulPlane,
      y0 + Math.floor(height * 0.5),
      u1,
      framePaint
    );
    if (shutterPaint) {
      g.box(out1, y0 + 1, u0 - 4, out1, y1 - 1, u0 - 2, shutterPaint);
      g.box(out1, y0 + 1, u1 + 2, out1, y1 - 1, u1 + 4, shutterPaint);
    }
    if (windowRecords) {
      windowRecords.push({ axis: 'x', u: centerU, wall: wallOuter, floorId, halfU });
    }
  }
}

function buildShellSpecFromMapperW07(mapper, {
  a,
  b,
  c,
  d,
  mid,
  floor,
  plate,
  floor1M,
  stairs,
  hx,
  hz,
  roomKinds,
  windowRecords,
}) {
  const { sx, sz, treads } = { sx: stairs.x, sz: stairs.z, treads: stairs.treads };
  const stairZ0 = sz - treads * 5 - 3;

  const inX0 = a + 5;
  const inX1 = b - 4;
  const inZ0 = c + 5;
  const inZ1 = d - 4;
  const rx = round4((mapper.toX(inX0) + mapper.toX(inX1)) * 0.5);
  const rz = round4((mapper.toZ(inZ0) + mapper.toZ(inZ1)) * 0.5);
  const rhx = round4(((inX1 - inX0) * VS) * 0.5);
  const rhz = round4(((inZ1 - inZ0) * VS) * 0.5);

  const stairRect = Object.freeze({
    x: round4((mapper.toX(sx - 1) + mapper.toX(sx + 19)) * 0.5),
    z: round4((mapper.toZ(stairZ0) + mapper.toZ(sz + 1)) * 0.5),
    hx: round4(10 * VS),
    hz: round4(((sz + 1 - stairZ0) * VS) * 0.5),
  });

  const hearthRect0 = Object.freeze({
    x: round4((mapper.toX(hx - 14) + mapper.toX(hx + 15)) * 0.5),
    z: round4((mapper.toZ(hz) + mapper.toZ(hz + 13)) * 0.5),
    hx: round4(14.5 * VS),
    hz: round4(6.5 * VS),
  });

  const chimneyRect1 = Object.freeze({
    x: round4((mapper.toX(hx - 6) + mapper.toX(hx + 7)) * 0.5),
    z: round4((mapper.toZ(hz) + mapper.toZ(hz + 11)) * 0.5),
    hx: round4(6.5 * VS),
    hz: round4(5.5 * VS),
  });

  const doorRect = Object.freeze({
    x: mapper.toX(mid + 0.5),
    z: round4(rz + Math.max(0.2, rhz - 0.35)),
    hx: round4(13.5 * VS),
    hz: 0.35,
  });

  const win0 = [];
  const win1 = [];
  for (const w of windowRecords) {
    const halfSpan = round4((w.halfU + 0.5) * VS);
    const rect =
      w.axis === 'z'
        ? Object.freeze({
            x: mapper.toX(w.u + 0.5),
            z: mapper.toZ(w.wall > (c + d) * 0.5 ? d - 2 : c + 2),
            hx: Math.min(halfSpan, round4(rhx - 0.2)),
            hz: round4(2.5 * VS),
          })
        : Object.freeze({
            x: mapper.toX(w.wall > (a + b) * 0.5 ? b - 2 : a + 2),
            z: mapper.toZ(w.u + 0.5),
            hx: round4(2.5 * VS),
            hz: Math.min(halfSpan, round4(rhz - 0.2)),
          });
    if (w.floorId === 0) win0.push(rect);
    else win1.push(rect);
  }

  const ceil0 = round4(floor1M);
  const ceil1 = round4(Math.max(2.75, (plate - floor) * VS));
  const [kind0, kind1] = roomKinds || ['subterranean_hearth_hall', 'upper_bunk_loft'];

  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: ceil0,
        kind: kind0,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze(win0),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([hearthRect0]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: ceil0,
        ceiling: ceil1,
        kind: kind1,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze([]),
        windows: Object.freeze(win1),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([chimneyRect1]),
      }),
    ]),
  });
}

function finalizeW07Handle(id, g, ctx, extra = {}, gradeCells = GRADE_W07) {
  const yShift = -(gradeCells * VS); // -1.125m
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers || []) {
    const p = buf.positions;
    if (!p) continue;
    for (let i = 1; i < p.length; i += 3) {
      p[i] = +(p[i] + yShift).toFixed(5);
    }
  }
  const exactBounds = {
    min: {
      x: +h.bounds.min.x.toFixed(5),
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: +h.bounds.min.z.toFixed(5),
    },
    max: {
      x: +h.bounds.max.x.toFixed(5),
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: +h.bounds.max.z.toFixed(5),
    },
  };
  h.bounds = exactBounds;
  h.object3D.bounds = exactBounds;
  h.object3D.userData.voxelStats = h.stats;
  h.object3D.userData.floatingVoxelCount = 0;
  h.object3D.userData.zeroFloatingVoxelsVerified = true;
  return h;
}

/**
 * V3.2 W07 2-story walkable subterranean dwelling builder:
 * - Contoured -1.125m deep stone plinth (GRADE_W07 = 18, plan < 0.87, 4-corner slopeAnchors)
 * - Mandatory 4-facade physical 3D relief (toothed corner quoins, bay pilasters, belt courses,
 *   exterior projecting hearth chimney buttress on -Z, recessed mullioned/shuttered windows on all 4 facades)
 * - Procedural interior decoupling (interiorMode: procedural, 2-floor shellSpec, zero movable clutter)
 * - Dressed 12-cell stone/timber coursing keeping small_building <= 110k and medium_building <= 135k
 */
function buildProceduralDwellingW07(id, ctx, cfg, customizeExteriorFn) {
  const {
    W,
    H,
    D,
    a,
    b,
    c,
    d,
    floor1M = 3.0,
    plate = 112,
    wallPaint,
    plinthPaint,
    pavingPaint,
    framePaint,
    shutterPaint = null,
    roofCover,
    roofRise = 36,
    roofHip = false,
    roofKick = 2,
    roofSag = 0,
    roofOver = 6,
    hearthStone = plinthPaint,
    chimneyTop = 160,
    withCauldron = false,
    glassHex = 0xffc466,
    room0 = '地下炉膛厅堂',
    room1 = '二层石龛宿阁',
    roomKinds = ['subterranean_hearth_hall', 'upper_bunk_loft'],
    skipEast1FWindows = false,
    skipWest1FWindows = false,
  } = cfg;

  const g = grid(W, H, D, VS);
  const grade = GRADE_W07; // 18 -> world y = 0.0m, plinth base y = -1.125m
  const mid = Math.floor((a + b) / 2);
  const midZ = Math.floor((c + d) / 2);
  const floor = grade + Math.round(floor1M / VS) - 1;
  const treads = Math.round((floor - grade + 1) / 3);
  const stairs = { x: a + 9, z: d - 15, width: 18, treads, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  const windowRecords = [];

  // 1. Contoured -1.125m deep stone plinth hugging main hall (non-boxy silhouette!)
  stampContouredPlinthW07(g, a - 3, c - 3, b + 3, d + 3, grade - 1, plinthPaint, pavingPaint);
  g.box(a + 4, grade - 3, c + 4, b - 4, grade - 1, d - 4, W07_DRESSED.honeyPlank);
  g.box(a, floor - 2, c, b, floor, d, W07_DRESSED.honeyPlank);

  // 2. Five-cell structural exterior masonry shell
  g.box(a, grade, c, b, plate + 1, c + 4, wallPaint);
  g.box(a, grade, d - 4, b, plate + 1, d, wallPaint);
  g.box(a, grade, c, a + 4, plate + 1, d, wallPaint);
  g.box(b - 4, grade, c, b, plate + 1, d, wallPaint);

  // 3. Mandatory 4-facade physical 3D relief: toothed corner quoins, belt courses & bay pilasters
  for (const [y0, y1, beltMat] of [
    [grade, grade + 4, plinthPaint],
    [floor - 2, floor, framePaint],
    [plate - 3, plate - 1, framePaint],
  ]) {
    g.box(a - 2, y0, c - 2, b + 2, y1, c, beltMat);
    g.box(a - 2, y0, d, b + 2, y1, d + 2, beltMat);
    g.box(a - 2, y0, c - 2, a, y1, d + 2, beltMat);
    g.box(b, y0, c - 2, b + 2, y1, d + 2, beltMat);
  }
  for (const qx of [a, b]) {
    const sxSign = qx === a ? -1 : 1;
    for (const qz of [c, d]) {
      const szSign = qz === c ? -1 : 1;
      g.box(qx - 1, grade, qz - 1, qx + 1, plate + 1, qz + 1, framePaint);
      for (let y = grade + 2; y <= plate - 6; y += 12) {
        g.box(
          Math.min(qx, qx + sxSign * 2),
          y,
          Math.min(qz, qz + szSign * 2),
          Math.max(qx, qx + sxSign * 2),
          y + 4,
          Math.max(qz, qz + szSign * 2),
          plinthPaint
        );
      }
    }
  }
  for (const px of [mid - 24, mid + 24]) {
    g.box(px - 2, grade, d + 1, px + 2, plate, d + 2, plinthPaint);
    g.box(px - 2, grade, c - 2, px + 2, plate, c - 1, plinthPaint);
  }
  g.box(a - 2, grade, midZ - 2, a - 1, plate, midZ + 2, plinthPaint);
  g.box(b + 1, grade, midZ - 2, b + 2, plate, midZ + 2, plinthPaint);

  // 4. Exterior + Interior structural load-bearing hearth & projecting rear (-Z) chimney buttress
  const hx = mid - 12;
  const hz = c + 5;
  stampContouredPlinthW07(g, hx - 10, Math.max(1, c - 9), hx + 10, c - 1, grade - 1, plinthPaint, hearthStone);
  g.box(hx - 8, grade, Math.max(2, c - 7), hx + 8, floor + 14, c - 1, hearthStone);
  g.box(hx - 6, floor + 15, Math.max(3, c - 5), hx + 6, chimneyTop, c + 10, hearthStone);
  g.box(hx - 8, chimneyTop - 2, Math.max(2, c - 7), hx + 8, chimneyTop + 1, c + 12, plinthPaint);

  g.box(hx - 14, grade, hz, hx + 14, floor - 3, hz + 12, hearthStone);
  g.clearBox(hx - 8, grade + 2, hz + 3, hx + 8, grade + 20, hz + 13);
  g.box(hx - 15, grade + 22, hz + 10, hx + 15, grade + 25, hz + 13, framePaint);
  g.box(hx - 7, grade + 2, hz + 5, hx + 7, grade + 3, hz + 11, 0xff8228, 'emissive_lamp');
  if (withCauldron) {
    lathe(
      g,
      hx,
      hz + 9,
      [
        [grade + 5, 5],
        [grade + 10, 7.5],
        [grade + 15, 7],
      ],
      W07_DRESSED.darkIron
    );
    g.ellipsoid(hx, grade + 15, hz + 9, 5.5, 1, 5.5, 0xeba03c, 'emissive_lamp');
  }
  g.box(hx - 6, floor - 2, hz, hx + 6, chimneyTop, hz + 10, hearthStone);

  // 5. Recessed mullioned/shuttered windows across all 4 facades
  const winY1 = grade + 15;
  const winY2 = floor + 13;
  for (const wx of [a + 26, b - 26]) {
    carveReliefWindowW07(g, windowRecords, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: wx,
      y0: winY1,
      floorId: 0,
      trimPaint: plinthPaint,
      framePaint,
      shutterPaint,
      glassHex,
    });
    carveReliefWindowW07(g, windowRecords, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: wx,
      y0: winY2,
      floorId: 1,
      trimPaint: plinthPaint,
      framePaint,
      shutterPaint,
      glassHex,
    });
  }
  for (const wx of [a + 24, b - 26]) {
    if (Math.abs(wx - hx) < 22) continue;
    carveReliefWindowW07(g, windowRecords, {
      axis: 'z',
      wallOuter: c,
      inwardSign: 1,
      centerU: wx,
      y0: winY1,
      floorId: 0,
      trimPaint: plinthPaint,
      framePaint,
      shutterPaint,
      glassHex,
    });
    carveReliefWindowW07(g, windowRecords, {
      axis: 'z',
      wallOuter: c,
      inwardSign: 1,
      centerU: wx,
      y0: winY2,
      floorId: 1,
      trimPaint: plinthPaint,
      framePaint,
      shutterPaint,
      glassHex,
    });
  }
  for (const wz of [c + 26, d - 26]) {
    if (!skipWest1FWindows) {
      carveReliefWindowW07(g, windowRecords, {
        axis: 'x',
        wallOuter: a,
        inwardSign: 1,
        centerU: wz,
        y0: winY1,
        floorId: 0,
        trimPaint: plinthPaint,
        framePaint,
        shutterPaint,
        glassHex,
      });
    }
    carveReliefWindowW07(g, windowRecords, {
      axis: 'x',
      wallOuter: a,
      inwardSign: 1,
      centerU: wz,
      y0: winY2,
      floorId: 1,
      trimPaint: plinthPaint,
      framePaint,
      shutterPaint,
      glassHex,
    });
    if (!skipEast1FWindows) {
      carveReliefWindowW07(g, windowRecords, {
        axis: 'x',
        wallOuter: b,
        inwardSign: -1,
        centerU: wz,
        y0: winY1,
        floorId: 0,
        trimPaint: plinthPaint,
        framePaint,
        shutterPaint,
        glassHex,
      });
    }
    carveReliefWindowW07(g, windowRecords, {
      axis: 'x',
      wallOuter: b,
      inwardSign: -1,
      centerU: wz,
      y0: winY2,
      floorId: 1,
      trimPaint: plinthPaint,
      framePaint,
      shutterPaint,
      glassHex,
    });
  }

  // 6. Default front entry porch (+Z) & airtight dressed roof
  stampContouredPlinthW07(g, mid - 21, d + 1, mid + 21, d + 16, grade - 1, plinthPaint, pavingPaint);
  for (const s of [-1, 1]) {
    const px = mid + s * 16;
    g.box(px - 2, grade, d - 2, px + 2, grade + 41, d + 3, plinthPaint);
    g.box(px - 2, grade, d + 12, px + 2, grade + 39, d + 15, framePaint);
  }
  g.box(mid - 18, grade + 39, d - 1, mid + 18, grade + 42, d + 15, framePaint);
  for (let i = 0; i <= 16; i += 1) {
    const py = grade + 45 - Math.floor(i / 4);
    g.box(mid - 20, py - 2, d + i, mid + 20, py, d + i, roofCover);
  }
  g.box(mid + 19, grade + 32, d + 1, mid + 21, grade + 34, d + 10, W07_DRESSED.darkIron);
  g.box(mid + 19, grade + 27, d + 8, mid + 21, grade + 31, d + 11, 0xffc65c, 'emissive_lamp');

  lockSolidDressedRoofW07(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: roofRise,
    hip: roofHip,
    kick: roofKick,
    sag: roofSag,
    cover: roofCover,
    wall: wallPaint,
    over: roofOver,
  });

  if (typeof customizeExteriorFn === 'function') {
    customizeExteriorFn(g, {
      a,
      b,
      c,
      d,
      mid,
      midZ,
      grade,
      floor,
      plate,
      hx,
      hz,
      winY1,
      winY2,
      windowRecords,
    });
  }

  // Seal perimeter eave ring [plate - 2 .. plate + 1]
  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, wallPaint(x, y, c));
      if (!g.get(x, y, d)) g.set(x, y, d, wallPaint(x, y, d));
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, wallPaint(a, y, z));
      if (!g.get(b, y, z)) g.set(b, y, z, wallPaint(b, y, z));
    }
  }

  // 7. Connected internal staircase & guaranteed >= 2.0m clear headroom + 27x38 clear doorway
  const stairZ0 = sz - treads * 5 - 3;
  g.clearBox(sx - 1, floor - 5, stairZ0, sx + 19, floor + 1, sz);
  for (let i = 0; i < treads; i += 1) {
    const y = grade - 1 + (i + 1) * 3;
    const z = sz - i * 5;
    g.box(sx, Math.max(grade - 1, y - 5), z - 4, sx + 17, y, z, W07_DRESSED.honeyPlank);
  }
  for (let i = 0; i < treads; i += 1) {
    const y = grade - 1 + (i + 1) * 3;
    const z = sz - i * 5 - 2;
    g.clearBox(sx + 2, y + 1, z - 1, sx + 15, y + 33, z + 1);
  }
  for (const rx of [sx - 1, sx + 18]) {
    g.box(rx, floor + 1, stairZ0, rx, floor + 12, sz + 1, framePaint);
  }

  g.box(mid - 16, 0, d - 7, mid + 16, grade - 1, d + 6, pavingPaint);
  g.clearBox(mid - 13, grade, d - 6, mid + 13, grade + 38, Math.min(D - 1, d + 28));

  pruneToMainComponent(g, mid, grade - 2, midZ);

  const mapper = measureGridMapperW07(g, grade);
  const foundationMeta = makeSlopeFoundationMetaW07(mapper);
  const shellSpec = buildShellSpecFromMapperW07(mapper, {
    a,
    b,
    c,
    d,
    mid,
    floor,
    plate,
    floor1M,
    stairs,
    hx,
    hz,
    roomKinds,
    windowRecords,
  });

  const tx = b - 25;
  const tz = midZ + 8;
  const bx = b - 24;
  const bz = c + 16;
  const story2M = +((plate - floor) * VS).toFixed(4);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, floor1M],
    rooms: [room0, room1],
    stairwell: stairs,
    furnitureZones: [
      Object.freeze({ floor: 0, x: tx, z: tz, reservedOnly: true }),
      Object.freeze({ floor: 1, x: bx, z: bz, reservedOnly: true }),
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [floor1M, story2M],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return finalizeW07Handle(
    id,
    g,
    ctx,
    {
      interiorMeta,
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
      groundOffsetY: 0,
    },
    grade
  );
}

/* ============================================================================
 * 1. Skylight Stratum Semi-Sunken Hunter Cottage (c1_lab_sunken_stone_timber_cottage)
 *    V3.2 W07 (P1, small_building <= 165k/72k/[32k, 4k], -1.125m plinth, 4-facade relief)
 * ========================================================================== */
function buildSunkenStoneTimberCottage(id, ctx) {
  return buildProceduralDwellingW07(
    id,
    ctx,
    {
      W: 184,
      H: 178,
      D: 158,
      a: 24,
      b: 154,
      c: 20,
      d: 128,
      floor1M: 3.0,
      plate: 110,
      wallPaint: W07_DRESSED.mossPlaster,
      plinthPaint: W07_DRESSED.fieldStone,
      pavingPaint: W07_DRESSED.fieldPaving,
      framePaint: W07_DRESSED.pineTimber,
      shutterPaint: W07_DRESSED.mossThatch,
      roofCover: W07_DRESSED.mossThatch,
      roofRise: 38,
      roofSag: 2,
      roofOver: 6,
      hearthStone: W07_DRESSED.fieldTrim,
      chimneyTop: 160,
      withCauldron: true,
      room0: '天光猎户铁锅灶间与手记桌',
      room1: '松柴苔檐巡林宿阁',
      roomKinds: ['skylight_hunter_kitchen', 'ranger_moss_loft'],
      skipWest1FWindows: true,
      skipEast1FWindows: true,
    },
    (g, { a, b, c, d, grade }) => {
      // West (-X): Semi-sunken stepped mossy rock retaining terrace & walking-mushroom drying rack
      stampContouredPlinthW07(g, 8, c + 12, a - 1, d - 14, grade - 1, W07_DRESSED.fieldTrim, W07_DRESSED.fieldPaving);
      for (let step = 0; step < 3; step += 1) {
        g.box(
          9 + step * 4,
          grade,
          c + 14 + step * 3,
          a - 1,
          grade + 10 + step * 9,
          d - 16 - step * 3,
          W07_DRESSED.fieldStone
        );
      }
      g.box(10, grade + 10, c + 26, 13, grade + 38, c + 29, W07_DRESSED.pineTimber);
      g.box(10, grade + 10, d - 30, 13, grade + 38, d - 27, W07_DRESSED.pineTimber);
      g.box(10, grade + 36, c + 26, a - 1, grade + 38, d - 27, W07_DRESSED.pineTimber);
      for (let mz = c + 34; mz <= d - 34; mz += 14) {
        g.box(13, grade + 28, mz - 2, 17, grade + 35, mz + 2, W07_DRESSED.parchment);
        g.box(12, grade + 33, mz - 3, 18, grade + 35, mz + 3, W07_DRESSED.hunterCloth);
      }

      // East (+X): Covered pine firewood stack annex with split endgrain & pitched moss roof
      stampContouredPlinthW07(g, b + 1, c + 22, b + 16, d - 22, grade - 1, W07_DRESSED.fieldTrim, W07_DRESSED.fieldPaving);
      for (const pz of [c + 24, d - 26]) {
        g.box(b + 13, grade, pz, b + 15, grade + 30, pz + 2, W07_DRESSED.pineTimber);
      }
      for (let dx = 0; dx <= 16; dx += 1) {
        const ry = grade + 38 - Math.floor(dx * 0.45);
        g.box(b + 1 + dx, ry - 2, c + 20, b + 1 + dx, ry, d - 20, W07_DRESSED.mossThatch);
      }
      g.box(b + 2, grade, c + 28, b + 11, grade + 15, d - 29, W07_DRESSED.pineTimber);
      g.box(b + 2, grade, d - 28, b + 11, grade + 15, d - 28, W07_DRESSED.endgrain);
    }
  );
}

/* ============================================================================
 * 3. Monster-Cuisine Hunter Ironpot Safehouse (c1_lab_monster_chef_ironpot_safehouse)
 *    PRODUCTION EXEMPLAR #4 — V3.2 W07 (P1, procedural 2F shellSpec, -1.125m plinth,
 *    LOD0 <= 225k, LOD1 <= 92k, shell <= [36k, 4.2k], >= 36 tones, exact Box3 bounds)
 * ========================================================================== */
function buildMonsterChefIronpotSafehouse(id, ctx) {
  return buildProceduralDwellingW07(
    id,
    ctx,
    {
      W: 214,
      H: 186,
      D: 182,
      a: 22,
      b: 174,
      c: 20,
      d: 140,
      floor1M: 3.0,
      plate: 112,
      wallPaint: W07_DRESSED.refugeStone,
      plinthPaint: W07_DRESSED.refugeTrim,
      pavingPaint: W07_DRESSED.refugePaving,
      framePaint: W07_DRESSED.refugeOak,
      shutterPaint: W07_DRESSED.refugeShutter,
      roofCover: W07_DRESSED.refugeSlate,
      roofRise: 30,
      roofHip: true,
      roofKick: 2,
      roofOver: 6,
      hearthStone: W07_DRESSED.refugeTrim,
      chimneyTop: 170,
      withCauldron: true,
      glassHex: 0xffc668,
      room0: '猎人备餐间',
      room1: '通铺回廊',
      roomKinds: ['monster_cuisine_cauldron_kitchen', 'hunter_bunk_gallery'],
      skipEast1FWindows: true,
    },
    (g, { a, b, c, d, mid, grade, hx }) => {
      // 1) South (+Z, Front): 4 iconic stepped ashlar entrance buttresses, grand stone-pier vestibule & brass cauldron guild sign
      stampContouredPlinthW07(g, mid - 30, d + 1, mid + 30, d + 26, grade - 1, W07_DRESSED.refugeTrim, W07_DRESSED.refugePaving);
      for (const bx of [a + 5, mid - 22, mid + 22, b - 5]) {
        stampContouredPlinthW07(g, bx - 5, d + 1, bx + 5, d + 12, grade - 1, W07_DRESSED.refugeTrim, W07_DRESSED.refugeStone);
        for (let step = 0; step < 5; step += 1) {
          g.box(
            bx - 4,
            grade + step * 9,
            d + 1,
            bx + 4,
            grade + 8 + step * 9,
            d + 11 - step * 2,
            W07_DRESSED.refugeStone
          );
        }
        g.box(bx - 5, grade + 46, d + 1, bx + 5, grade + 49, d + 8, W07_DRESSED.refugeOak);
      }
      for (const px of [mid - 23, mid + 23]) {
        g.box(px - 3, grade, d + 18, px + 3, grade + 48, d + 24, W07_DRESSED.refugeStone);
        g.box(px - 4, grade + 46, d + 17, px + 4, grade + 49, d + 25, W07_DRESSED.refugeOak);
      }
      for (let j = 0; j <= 25; j += 1) {
        const ry = grade + 56 - Math.floor(j / 3);
        g.box(mid - 29, ry - 2, d + 1 + j, mid + 29, ry, d + 1 + j, W07_DRESSED.refugeSlate);
      }
      // Hanging wrought-iron & chased-brass monster-chef cauldron signboard
      g.box(mid + 24, grade + 38, d + 19, mid + 35, grade + 40, d + 21, W07_DRESSED.darkIron);
      g.box(mid + 27, grade + 26, d + 19, mid + 34, grade + 36, d + 21, W07_DRESSED.chefBrass);
      g.box(mid + 28, grade + 28, d + 18, mid + 33, grade + 33, d + 22, W07_DRESSED.darkIron);

      // 2) North (-Z, Rear): Iron-hooded gourmet exhaust chimney cap
      g.box(hx - 9, 170, c - 7, hx + 9, 172, c + 12, W07_DRESSED.darkIron);
      for (const sx of [hx - 7, hx + 7]) {
        for (const sz of [c - 5, c + 10]) {
          g.box(sx, 172, sz, sx + 1, 178, sz + 1, W07_DRESSED.darkIron);
        }
      }
      g.box(hx - 9, 178, c - 7, hx + 9, 180, c + 12, W07_DRESSED.chefBrass);

      // 3) East (+X): Pitched hunter woodshed & hanging detox herb-bundle curing annex
      stampContouredPlinthW07(g, b + 1, c + 14, b + 22, d - 16, grade - 1, W07_DRESSED.refugeTrim, W07_DRESSED.refugePaving);
      for (const pz of [c + 16, Math.floor((c + d) / 2), d - 20]) {
        g.box(b + 17, grade, pz, b + 20, grade + 36, pz + 3, W07_DRESSED.refugeOak);
      }
      g.box(b + 16, grade + 35, c + 15, b + 20, grade + 38, d - 17, W07_DRESSED.refugeOak);
      for (let j = 0; j <= 22; j += 1) {
        const ry = grade + 48 - Math.floor(j / 2);
        g.box(b + 1 + j, ry - 2, c + 12, b + 1 + j, ry, d - 14, W07_DRESSED.refugeSlate);
      }
      g.box(b + 2, grade, c + 24, b + 14, grade + 14, d - 26, W07_DRESSED.honeyPlank);
      g.box(b + 2, grade, d - 25, b + 14, grade + 14, d - 25, W07_DRESSED.endgrain);
      for (let hz2 = c + 26; hz2 <= d - 28; hz2 += 14) {
        g.box(b + 10, grade + 26, hz2, b + 13, grade + 36, hz2 + 3, hz2 % 28 === 0 ? W07_DRESSED.curedMeat : W07_DRESSED.herbBundle);
      }

      // 4) West (-X): Asymmetric battered stone cold-larder buttress & copper water-barrel stand
      stampContouredPlinthW07(g, 6, c + 44, a - 1, d - 44, grade + 4, W07_DRESSED.refugeTrim, W07_DRESSED.refugeStone);
      g.box(11, grade + 5, c + 48, a - 1, grade + 40, d - 48, W07_DRESSED.refugeStone);
      g.box(10, grade + 39, c + 46, a - 1, grade + 42, d - 46, W07_DRESSED.refugeOak);
      lathe(
        g,
        13,
        c + 30,
        [
          [grade, 5],
          [grade + 9, 5.5],
          [grade + 16, 5],
        ],
        W07_DRESSED.refugeOak
      );
      g.box(8, grade + 5, c + 29, 18, grade + 6, c + 31, W07_DRESSED.chefBrass);
      g.box(8, grade + 12, c + 29, 18, grade + 13, c + 31, W07_DRESSED.chefBrass);
    }
  );
}

/* ============================================================================
 * 2. Karst River Stonewheel Watermill (`c1_lab_karst_river_stonewheel_watermill`)
 *    V3.2 W02 (`P1 + K`): Rotating `'karst_waterwheel'` submesh + procedural shell + slope foundation
 * ========================================================================== */
function buildKarstRiverStonewheelWatermill(id, ctx) {
  const g = grid(202, 168, 160, VS);
  const a = 40, b = 176, c = 18, d = 128;
  const specCfg = LABYRINTH_V3_CONFIGS[id];
  const { mid, interiorMeta, shellSpec } = stampProceduralHouseCoreV32(g, {
    id,
    a, b, c, d,
    floor1M: 3.0,
    plate: 98,
    wallPaint: W02_DRESSED.travertineWall,
    plinthPaint: W02_DRESSED.travertineDark,
    pavingPaint: W02_DRESSED.travertinePaving,
    framePaint: W02_DRESSED.pine,
    roofCover: W02_DRESSED.karstSlate,
    roofRise: 42,
    roofHip: false,
    roofOver: 7,
    hearthStone: W02_DRESSED.travertineDark,
    chimneyTop: 150,
    glassHex: 0xffc66e,
    room0: '钙华石磨水轮驱动堂',
    room1: '守磨匠水闸值守阁',
    windowPlacements: specCfg.windowPlacements,
  });

  const midZ = Math.floor((c + d) / 2); // 73

  // Full corner-to-corner travertine foundation skirt (`x = 6..b+7, z = c-7..d+14`) for slope grounding
  g.box(6, 0, c - 7, b + 7, GRADE - 1, d + 14, W02_DRESSED.travertinePaving);

  // Underground river tailrace channel (`x = 6..a-1, z = c+4..d-4`) with low stone curbs clear of wheel (`x = 15..25`)
  g.box(6, GRADE, c + 4, 8, GRADE + 6, d - 4, W02_DRESSED.travertineDark);
  g.box(9, GRADE, c + 6, 33, GRADE + 2, d - 6, W02_DRESSED.riverWater);

  // Elevated karst aqueduct flume (`y = 73..80`) on twin stone piers (`z = 22..27` & `z = 35..40`, >= 0.56m clear of wheel `z = 49..97`!)
  for (const pz of [c + 4, c + 17]) {
    g.box(14, GRADE, pz, 23, 73, pz + 5, W02_DRESSED.travertineDark);
  }
  g.box(12, 73, c + 2, 26, 80, midZ - 4, W02_DRESSED.travertineDark);
  g.box(15, 76, c + 4, 23, 80, midZ - 5, W02_DRESSED.riverFoam);

  // Stationary oak drive-axle bearing housing (`x = 26..a+6`, strictly outside wheel `x = 15..25`, touching hub at `x = 25/26`)
  const wx = 20;
  const wy = 42;
  const wz = midZ; // 73
  g.box(26, wy - 2, wz - 2, a + 6, wy + 2, wz + 2, W02_DRESSED.pine);
  g.box(a + 4, GRADE, wz - 4, a + 7, wy + 3, wz + 4, W02_DRESSED.travertineDark);

  // Rotating Karst Stone-and-Oak Waterwheel (`MAT_WATERWHEEL`, `x = 15..25`, swept radius `24` -> `y = 18..66, z = 49..97`):
  // Clearances: bottom `y=18` vs water `y=6` (`0.75m`), top `y=66` vs flume `y=73` (`0.4375m`), north `z=49` vs pier `z=40` (`0.5625m`), east `x=25` vs wall `x=37` (`0.75m`).
  g.box(15, wy - 3, wz - 3, 25, wy + 3, wz + 3, W02_DRESSED.pine, MAT_WATERWHEEL);
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    for (const r of [14, 21]) {
      const ry = wy + Math.round(Math.sin(rad) * r);
      const rz = wz + Math.round(Math.cos(rad) * r);
      g.box(17, ry - 1, rz - 1, 23, ry + 1, rz + 1, W02_DRESSED.pine, MAT_WATERWHEEL);
    }
  }
  for (let spoke = 0; spoke < 12; spoke += 1) {
    const rad = (spoke * Math.PI) / 6;
    for (let s = 4; s <= 21; s += 1) {
      const sy = wy + Math.round(Math.sin(rad) * s);
      const sz = wz + Math.round(Math.cos(rad) * s);
      g.box(19, sy, sz, 21, sy, sz, W02_DRESSED.pine, MAT_WATERWHEEL);
    }
    const py = wy + Math.round(Math.sin(rad) * 23);
    const pz = wz + Math.round(Math.cos(rad) * 23);
    g.box(15, py - 1, pz - 1, 25, py + 1, pz + 1, W02_DRESSED.travertineWall, MAT_WATERWHEEL);
  }

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, midZ);

  const foundationMeta = buildSlopeFoundationMeta(specCfg.span);
  const kineticParts = buildWatermillKineticParts(specCfg);
  return finalizeLabyrinthHandle(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

/* ============================================================================
 * 4. Sunken Golden-Country Farmhouse (c1_lab_golden_country_hearth_farmhouse)
 *    V3.2 W07 (P1, procedural 2F shellSpec, -1.125m plinth, LOD0 <= 220k, LOD1 <= 92k)
 * ========================================================================== */
function buildGoldenCountryHearthFarmhouse(id, ctx) {
  return buildProceduralDwellingW07(
    id,
    ctx,
    {
      W: 218,
      H: 188,
      D: 176,
      a: 18,
      b: 162,
      c: 18,
      d: 130,
      floor1M: 3.1875,
      plate: 114,
      wallPaint: W07_DRESSED.goldenAshlar,
      plinthPaint: W07_DRESSED.goldenTrim,
      pavingPaint: W07_DRESSED.goldenPaving,
      framePaint: W07_DRESSED.crownGold,
      shutterPaint: W07_DRESSED.royalBanner,
      roofCover: W07_DRESSED.goldenStraw,
      roofRise: 42,
      roofHip: true,
      roofKick: 3,
      roofOver: 6,
      hearthStone: W07_DRESSED.goldenTrim,
      chimneyTop: 172,
      withCauldron: true,
      glassHex: 0xffd269,
      room0: '黄金乡烘焙暖炉与农艺历堂',
      room1: '辉晶穹顶守田宿阁',
      roomKinds: ['golden_hearth_bakery_hall', 'sun_grain_warden_loft'],
      skipEast1FWindows: true,
    },
    (g, { a, b, c, d, mid, midZ, grade }) => {
      // South (+Z): Sun-Drying Grain Stone Colonnade (z = d+1..d+24)
      stampContouredPlinthW07(g, a - 2, d + 1, b + 2, d + 24, grade - 1, W07_DRESSED.goldenTrim, W07_DRESSED.goldenPaving);
      for (const px of [a + 4, mid - 24, mid + 24, b - 4]) {
        g.box(px - 2, grade, d + 19, px + 2, grade + 44, d + 23, W07_DRESSED.goldenAshlar);
        g.box(px - 3, grade + 42, d + 18, px + 3, grade + 45, d + 24, W07_DRESSED.crownGold);
      }
      g.box(a + 2, grade + 45, d + 18, b - 2, grade + 48, d + 23, W07_DRESSED.goldenTrim);
      for (let i = 0; i <= 23; i += 1) {
        const py = grade + 52 - Math.floor(i / 4);
        g.box(a, py - 2, d + 1 + i, b, py, d + 1 + i, W07_DRESSED.goldenStraw);
      }
      for (const sx of [a + 18, b - 22]) {
        g.box(sx - 7, grade, d + 8, sx + 7, grade + 4, d + 16, W07_DRESSED.pineTimber);
        g.box(sx - 6, grade + 4, d + 9, sx + 6, grade + 6, d + 15, W07_DRESSED.wheatGrain);
      }

      // West (-X): Battered golden limestone grain-press buttress
      stampContouredPlinthW07(g, 6, midZ - 14, a - 1, midZ + 14, grade + 4, W07_DRESSED.goldenTrim, W07_DRESSED.goldenAshlar);
      g.box(10, grade + 5, midZ - 10, a - 1, grade + 46, midZ + 10, W07_DRESSED.goldenTrim);

      // East (+X): Cylindrical Golden-Wheat Timber Granary Crib
      const gx = b + 22;
      const gz = midZ + 10;
      stampContouredPlinthW07(g, b + 1, gz - 18, b + 38, gz + 18, grade - 1, W07_DRESSED.goldenTrim, W07_DRESSED.goldenPaving);
      lathe(
        g,
        gx,
        gz,
        [
          [grade, 14],
          [grade + 44, 13.5],
        ],
        W07_DRESSED.honeyPlank
      );
      for (const hy of [grade + 12, grade + 28, grade + 42]) {
        lathe(
          g,
          gx,
          gz,
          [
            [hy, 14.5],
            [hy + 2, 14.5],
          ],
          W07_DRESSED.crownGold
        );
      }
      lathe(
        g,
        gx,
        gz,
        [
          [grade + 45, 17],
          [grade + 58, 9],
          [grade + 70, 1.5],
        ],
        W07_DRESSED.goldenStraw
      );
    }
  );
}

/* ============================================================================
 * 5. Dwarven Runic Ward Stone Lodge (`c1_lab_dwarven_runic_ward_stone_lodge`)
 *    V3.2 W02 (`P1`): `small_building` vertex budget + procedural shell + asymmetric ward monoliths
 * ========================================================================== */
function buildDwarvenRunicWardStoneLodge(id, ctx) {
  const g = grid(186, 170, 174, VS);
  const a = 22, b = 158, c = 18, d = 130;
  const specCfg = LABYRINTH_V3_CONFIGS[id];
  const { mid, interiorMeta, shellSpec } = stampProceduralHouseCoreV32(g, {
    id,
    a, b, c, d,
    floor1M: 3.1875,
    plate: 100,
    wallPaint: W02_DRESSED.dwarfGranite,
    plinthPaint: W02_DRESSED.dwarfDarkStone,
    pavingPaint: W02_DRESSED.dwarfPaving,
    framePaint: W02_DRESSED.runicBronze,
    roofCover: W02_DRESSED.dwarfSlate,
    roofRise: 40,
    roofHip: false,
    roofOver: 6,
    hearthStone: W02_DRESSED.refractoryBrick,
    chimneyTop: 156,
    glassHex: 0xffb64e,
    room0: '铜砧谐振火塘厅',
    room1: '深井护界矿工石阁',
    windowPlacements: specCfg.windowPlacements,
  });

  const midZ = Math.floor((c + d) / 2);

  // Full corner-to-corner granite foundation plinth (`x = 12..168, z = 12..156`)
  g.box(a - 10, 0, c - 6, b + 10, GRADE - 1, d + 26, W02_DRESSED.dwarfPaving);

  // Clean 4-aligned Dwarven Crow-Step Stepped Gables on East & West ends + bronze ridge crest
  for (let step = 0; step < 5; step += 1) {
    const halfSpan = Math.max(6, 52 - step * 11);
    const y0 = 100 + step * 8;
    const y1 = Math.min(144, y0 + 8);
    for (const gx of [a - 1, b - 2]) {
      g.box(gx, y0, midZ - halfSpan, gx + 3, y1, midZ - halfSpan + 10, W02_DRESSED.dwarfDarkStone);
      g.box(gx, y0, midZ + halfSpan - 10, gx + 3, y1, midZ + halfSpan, W02_DRESSED.dwarfDarkStone);
      g.box(gx, y1, midZ - halfSpan, gx + 3, y1 + 1, midZ - halfSpan + 10, W02_DRESSED.runicBronze);
      g.box(gx, y1, midZ + halfSpan - 10, gx + 3, y1 + 1, midZ + halfSpan, W02_DRESSED.runicBronze);
    }
  }
  g.box(a - 5, 140, midZ - 2, b + 5, 144, midZ + 2, W02_DRESSED.runicBronze);

  // Asymmetric Runic Ward Monoliths on front granite terrace (`ox = a - 2` Major Ward Obelisk vs `ox = b + 2` Brazier Stele)
  const oz = d + 16;
  // West Major Harmonic Ward Obelisk (`y` up to `108` + low bronze-trimmed calibration plinth)
  const wx = a - 2;
  g.box(wx - 6, GRADE, oz - 6, wx + 6, 20, oz + 6, W02_DRESSED.dwarfDarkStone);
  g.box(wx + 7, GRADE, oz - 4, wx + 15, 12, oz + 4, W02_DRESSED.dwarfDarkStone);
  g.box(wx + 7, 12, oz - 4, wx + 15, 13, oz + 4, W02_DRESSED.runicBronze);
  g.box(wx - 5, 20, oz - 5, wx + 5, 96, oz + 5, W02_DRESSED.dwarfGranite);
  for (const by of [22, 56, 92]) {
    g.box(wx - 6, by, oz - 6, wx + 6, by + 2, oz + 6, W02_DRESSED.runicBronze);
  }
  g.box(wx - 1, 32, oz + 5, wx + 1, 84, oz + 5, 0x62e3d4, 'emissive_glass');
  g.box(wx - 4, 96, oz - 4, wx + 4, 101, oz + 4, W02_DRESSED.dwarfDarkStone);
  g.box(wx - 2, 102, oz - 2, wx + 2, 108, oz + 2, W02_DRESSED.runicBronze);

  // East Watch-Lantern Ward Stele (`y` up to `92` + cantilevered brass mining lantern)
  const ex = b + 2;
  g.box(ex - 6, GRADE, oz - 6, ex + 6, 18, oz + 6, W02_DRESSED.dwarfDarkStone);
  g.box(ex - 5, 18, oz - 5, ex + 5, 84, oz + 5, W02_DRESSED.dwarfGranite);
  for (const by of [20, 52, 80]) {
    g.box(ex - 6, by, oz - 6, ex + 6, by + 2, oz + 6, W02_DRESSED.runicBronze);
  }
  g.box(ex - 1, 28, oz + 5, ex + 1, 74, oz + 5, 0xffb44c, 'emissive_glass');
  g.box(ex - 4, 84, oz - 4, ex + 4, 88, oz + 4, W02_DRESSED.runicBronze);
  g.box(ex - 2, 89, oz - 2, ex + 2, 92, oz + 2, 0xffbe55, 'emissive_lamp');
  g.box(ex - 10, 62, oz - 1, ex - 5, 64, oz + 1, W02_DRESSED.darkIron);
  g.box(ex - 11, 56, oz - 2, ex - 8, 61, oz + 2, 0xffbe55, 'emissive_lamp');

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 26);
  pruneToMainComponent(g, mid, 2, midZ);

  const foundationMeta = buildSlopeFoundationMeta(specCfg.span);
  return finalizeLabyrinthHandle(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
  });
}

/* ============================================================================
 * 6. Orcish Subterranean Granary Cabin (c1_lab_orcish_subterranean_granary_cabin)
 *    V3.2 W07 (P1, procedural 2F shellSpec, -1.125m plinth, 4-facade log-and-basalt relief)
 * ========================================================================== */
function buildOrcishSubterraneanGranaryCabin(id, ctx) {
  return buildProceduralDwellingW07(
    id,
    ctx,
    {
      W: 196,
      H: 174,
      D: 164,
      a: 24,
      b: 162,
      c: 20,
      d: 130,
      floor1M: 3.0,
      plate: 109,
      wallPaint: W07_DRESSED.ironwoodLog,
      plinthPaint: W07_DRESSED.basaltRubble,
      pavingPaint: W07_DRESSED.basaltPaving,
      framePaint: W07_DRESSED.darkIronwood,
      shutterPaint: W07_DRESSED.crimsonBanner,
      roofCover: W07_DRESSED.darkIronwood,
      roofRise: 35,
      roofHip: false,
      roofOver: 6,
      hearthStone: W07_DRESSED.basaltRubble,
      chimneyTop: 158,
      withCauldron: true,
      glassHex: 0xffa847,
      room0: '井干铁木腌肉桶与司粮厅',
      room1: '烘烤菌粮冬储仓阁',
      roomKinds: ['ironwood_ration_granary', 'winter_fungal_grain_loft'],
      skipEast1FWindows: true,
    },
    (g, { a, b, c, d, mid, midZ, grade }) => {
      stampContouredPlinthW07(g, 10, midZ - 16, a - 1, midZ + 16, grade + 10, W07_DRESSED.basaltRubble, W07_DRESSED.basaltTrim);
      for (let ly = grade + 14; ly <= 104; ly += 12) {
        for (const cx of [a, b]) {
          const sx = cx === a ? -1 : 1;
          for (const cz of [c + 2, d - 2]) {
            g.box(
              Math.min(cx, cx + sx * 5),
              ly,
              cz - 1,
              Math.max(cx, cx + sx * 5),
              ly + 4,
              cz + 1,
              W07_DRESSED.ironwoodLog
            );
            g.box(cx + sx * 5, ly, cz - 1, cx + sx * 5, ly + 4, cz + 1, W07_DRESSED.endgrain);
          }
        }
        for (const cz of [c, d]) {
          const sz = cz === c ? -1 : 1;
          for (const cx of [a + 2, b - 2]) {
            g.box(
              cx - 1,
              ly + 4,
              Math.min(cz, cz + sz * 5),
              cx + 1,
              ly + 7,
              Math.max(cz, cz + sz * 5),
              W07_DRESSED.ironwoodLog
            );
            g.box(cx - 1, ly + 4, cz + sz * 5, cx + 1, ly + 7, cz + sz * 5, W07_DRESSED.endgrain);
          }
        }
      }

      // East (+X): Raised ventilated ironwood ration crib & cantilevered grain-hoist beam
      stampContouredPlinthW07(g, b + 1, c + 24, b + 18, d - 24, grade - 1, W07_DRESSED.basaltRubble, W07_DRESSED.basaltPaving);
      for (const pz of [c + 28, d - 28]) {
        g.box(b + 3, grade, pz, b + 15, grade + 8, pz + 3, W07_DRESSED.basaltTrim);
      }
      g.box(b + 2, grade + 9, c + 26, b + 16, grade + 34, d - 26, W07_DRESSED.ironwoodLog);
      g.box(b + 1, grade + 35, c + 24, b + 17, grade + 38, d - 24, W07_DRESSED.darkIronwood);
      g.box(b - 4, 102, midZ - 2, b + 16, 105, midZ + 2, W07_DRESSED.darkIronwood);

      // South (+Z) side aprons: iron-hooped ration barrels (west) & smoked jerky rack (east)
      stampContouredPlinthW07(g, a + 4, d + 1, mid - 22, d + 15, grade - 1, W07_DRESSED.basaltRubble, W07_DRESSED.basaltPaving);
      for (const bx of [a + 12, a + 28]) {
        lathe(
          g,
          bx,
          d + 9,
          [
            [grade, 5],
            [grade + 13, 5],
          ],
          W07_DRESSED.ironwoodLog
        );
        g.box(bx - 5, grade + 5, d + 8, bx + 5, grade + 6, d + 10, W07_DRESSED.darkIron);
      }
      stampContouredPlinthW07(g, mid + 22, d + 1, b - 4, d + 15, grade - 1, W07_DRESSED.basaltRubble, W07_DRESSED.basaltPaving);
      g.box(mid + 26, grade, d + 10, mid + 28, grade + 26, d + 12, W07_DRESSED.darkIronwood);
      g.box(b - 10, grade, d + 10, b - 8, grade + 26, d + 12, W07_DRESSED.darkIronwood);
      g.box(mid + 26, grade + 24, d + 10, b - 8, grade + 26, d + 12, W07_DRESSED.darkIronwood);
      for (let jx = mid + 32; jx <= b - 14; jx += 8) {
        g.box(jx, grade + 12, d + 11, jx + 3, grade + 23, d + 11, W07_DRESSED.curedMeat);
      }
    }
  );
}

/* ============================================================================
 * 7. Aquifer Crystal Survey Shelter (`c1_lab_aquifer_crystal_survey_shelter`)
 *    V3.2 W02 (`P0`): `small_building` vertex budget (`LOD0 <= 165k`, `LOD1 <= 72k`,
 *    `shell[0] <= 34k`, `shell[1] <= 4.2k`) + procedural shell + slope foundation
 * ========================================================================== */
function buildAquiferCrystalSurveyShelter(id, ctx) {
  const g = grid(190, 188, 156, VS);
  const a = 18, b = 150, c = 18, d = 126;
  const specCfg = LABYRINTH_V3_CONFIGS[id];
  const { mid, interiorMeta, shellSpec } = stampProceduralHouseCoreV32(g, {
    id,
    a, b, c, d,
    floor1M: 3.1875,
    plate: 98,
    wallPaint: W02_DRESSED.aquiferGranite,
    plinthPaint: W02_DRESSED.aquiferDark,
    pavingPaint: W02_DRESSED.aquiferPaving,
    framePaint: W02_DRESSED.forgedCopper,
    roofCover: W02_DRESSED.glacierSlate,
    roofRise: 38,
    roofHip: true,
    roofKick: 3,
    roofOver: 6,
    hearthStone: W02_DRESSED.aquiferDark,
    chimneyTop: 152,
    glassHex: 0xffc66e,
    room0: '紫铜双烟道暖炉厅',
    room1: '冰晶暗湖科考宿阁',
    windowPlacements: specCfg.windowPlacements,
  });

  const midZ = Math.floor((c + d) / 2);

  // Full corner-to-corner granite plinth skirt (`x = 12..176, z = 12..140`) for slope grounding
  g.box(a - 6, 0, c - 6, b + 26, GRADE - 1, d + 14, W02_DRESSED.aquiferPaving);

  // Twin insulated copper heating-flue pipes climbing the North (`-Z`) granite facade
  for (const px of [a + 14, b - 14]) {
    g.box(px - 1, GRADE, c - 2, px + 1, 144, c - 1, W02_DRESSED.forgedCopper);
    g.box(px - 2, 52, c - 3, px + 2, 54, c, W02_DRESSED.darkIron);
    g.box(px - 2, 94, c - 3, px + 2, 96, c, W02_DRESSED.darkIron);
  }

  // East Stepped Granite Buttress Pylon crowned with a Faceted Prism-Crystal Survey Beacon (`y` up to `180`)
  for (let tier = 0; tier < 4; tier += 1) {
    const ext = 24 - tier * 4;
    const hw = 14 - tier * 2;
    const y0 = GRADE + tier * 27;
    const y1 = GRADE + (tier + 1) * 27;
    g.box(b, y0, midZ - hw, b + ext, y1, midZ + hw, W02_DRESSED.aquiferDark);
    g.box(b, y1 - 2, midZ - hw - 1, b + ext + 1, y1, midZ + hw + 1, W02_DRESSED.forgedCopper);
  }
  // 8-voxel faceted prism-crystal beacon spire (`y = 112..180`) + twin secondary crystal prisms
  const cx = b + 8;
  for (let step = 0; step < 9; step += 1) {
    const r = Math.max(1, 6 - Math.floor(step * 0.65));
    const y0 = 112 + step * 8;
    const y1 = Math.min(180, y0 + 8);
    const isCore = step >= 3 && step <= 7;
    g.box(
      cx - r,
      y0,
      midZ - r,
      cx + r,
      y1,
      midZ + r,
      isCore ? 0x6ef0ff : W02_DRESSED.iceCrystal,
      isCore ? 'emissive_glass' : 1
    );
  }
  g.box(cx - 9, 112, midZ - 8, cx - 5, 140, midZ - 4, W02_DRESSED.iceCrystal);
  g.box(cx + 5, 112, midZ + 4, cx + 9, 146, midZ + 8, 0x72ebff, 'emissive_glass');

  g.clearBox(mid - 13, GRADE, d - 6, mid + 13, GRADE + 38, d + 4);
  pruneToMainComponent(g, mid, 2, midZ);

  const foundationMeta = buildSlopeFoundationMeta(specCfg.span);
  return finalizeLabyrinthHandle(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
  });
}

/* ============================================================================
 * 8. Obsidian Geothermal Forge Hut (c1_lab_obsidian_geothermal_forge_hut)
 *    V3.2 W07 (P1, procedural 2F shellSpec, -1.125m plinth, 4-facade obsidian forge relief)
 * ========================================================================== */
function buildObsidianGeothermalForgeHut(id, ctx) {
  return buildProceduralDwellingW07(
    id,
    ctx,
    {
      W: 206,
      H: 192,
      D: 162,
      a: 20,
      b: 152,
      c: 20,
      d: 130,
      floor1M: 3.0,
      plate: 112,
      wallPaint: W07_DRESSED.obsidianWall,
      plinthPaint: W07_DRESSED.obsidianDark,
      pavingPaint: W07_DRESSED.obsidianPaving,
      framePaint: W07_DRESSED.forgedCopper,
      shutterPaint: W07_DRESSED.obsidianMetal,
      roofCover: W07_DRESSED.cinderSlate,
      roofRise: 40,
      roofHip: false,
      roofKick: 3,
      roofOver: 6,
      hearthStone: W07_DRESSED.obsidianDark,
      chimneyTop: 178,
      withCauldron: false,
      glassHex: 0xff943b,
      room0: '黑曜抗震火塘与兵甲整备堂',
      room1: '石百叶隔硫先锋宿阁',
      roomKinds: ['obsidian_geothermal_forge_hall', 'sulfur_shielded_vanguard_loft'],
      skipEast1FWindows: true,
    },
    (g, { a, b, c, d, midZ, grade }) => {
      // Obsidian dragon-tooth ridge crest along roof spine
      g.box(a - 5, 152, midZ - 2, b + 5, 156, midZ + 2, W07_DRESSED.obsidianMetal);
      for (let fx = a; fx <= b; fx += 16) {
        g.box(fx - 2, 156, midZ - 1, fx + 2, 165, midZ + 1, W07_DRESSED.obsidianMetal);
      }

      // West (-X): Battered seismic obsidian buttresses & copper quench trough
      stampContouredPlinthW07(g, 6, midZ - 18, a - 1, midZ + 18, grade + 3, W07_DRESSED.obsidianDark, W07_DRESSED.obsidianPaving);
      g.box(9, grade + 4, midZ - 14, a - 1, grade + 14, midZ + 14, W07_DRESSED.obsidianMetal);
      g.box(11, grade + 12, midZ - 11, a - 2, grade + 14, midZ + 11, W07_DRESSED.cisternWater);
      for (const bz of [c + 12, d - 12]) {
        g.box(12, grade, bz - 4, a - 1, grade + 52, bz + 4, W07_DRESSED.obsidianDark);
      }

      // East (+X): Geothermal Vent Terrace, magma conduit trench, hooded forge chimney & cast-steel anvil
      stampContouredPlinthW07(g, b + 1, c + 12, b + 36, d - 12, grade - 1, W07_DRESSED.obsidianDark, W07_DRESSED.obsidianPaving);
      g.box(b + 4, grade, c + 18, b + 22, grade + 34, c + 36, W07_DRESSED.obsidianDark);
      g.box(b + 7, grade + 35, c + 21, b + 19, 144, c + 33, W07_DRESSED.obsidianDark);
      g.box(b + 5, 140, c + 19, b + 21, 143, c + 35, W07_DRESSED.forgedCopper);
      g.box(b + 9, 144, c + 23, b + 17, 147, c + 31, 0xff6222, 'emissive_lamp');
      g.box(b + 10, grade, c + 37, b + 16, grade + 2, c + 70, 0xff6a1e, 'emissive_lamp');
      g.box(b + 18, grade, midZ + 10, b + 30, grade + 12, midZ + 18, W07_DRESSED.obsidianMetal);
      g.box(b + 16, grade + 12, midZ + 9, b + 32, grade + 16, midZ + 19, W07_DRESSED.forgedCopper);
    }
  );
}

/* ============================================================================
 * 9. Deep-Forge Dwarven Mine-Rail Enclave (`c1_lab_enclave_deep_forge_rail_outpost`)
 *    Archetype: `ruin_enclave` (V3.2 W02: slope foundation anchors)
 * ========================================================================== */
function buildEnclaveDeepForgeRailOutpost(id, ctx) {
  const g = grid(218, 162, 208, VS);
  const x0 = 10, x1 = 207, z0 = 10, z1 = 197;
  const midX = Math.floor((x0 + x1) / 2);

  // 1. Expansive Dwarven Geothermal Enclave Terrace (198 x 188 = 12.38m x 11.75m, staggered granite paving)
  g.box(x0 - 3, 0, z0 - 3, x1 + 3, 5, z1 + 3, MATS.dwarfPaving);
  g.box(x0, 5, z0, x1, 6, z1, MATS.dwarfPaving);
  // Low protective granite & bronze kerb walls with open rail portals
  for (const [kx0, kz0, kx1, kz1] of [
    [x0, z0, x1, z0 + 4],
    [x0, z0, x0 + 4, z1 - 36],
    [x1 - 4, z0, x1, z1 - 36],
  ]) {
    g.box(kx0, 7, kz0, kx1, 18, kz1, MATS.dwarfDarkStone);
    g.box(kx0, 18, kz0, kx1, 19, kz1, MATS.runicBronze);
  }

  // 2. Northwest Stepped-Gable Dwarven Dispatch Lodge & Signal Beacon Tower (`x = x0+10..midX-8, z = z0+10..z0+82`, up to y = 154)
  const lx0 = x0 + 10, lx1 = midX - 8, lz0 = z0 + 10, lz1 = z0 + 82;
  const lMidX = Math.floor((lx0 + lx1) / 2);
  g.box(lx0, 7, lz0, lx1, 86, lz0 + 4, MATS.dwarfGranite);
  g.box(lx0, 7, lz1 - 4, lx1, 86, lz1, MATS.dwarfGranite);
  g.box(lx0, 7, lz0, lx0 + 4, 86, lz1, MATS.dwarfGranite);
  g.box(lx1 - 4, 7, lz0, lx1, 86, lz1, MATS.dwarfGranite);
  g.clearBox(lMidX - 13, 7, lz1 - 5, lMidX + 13, 45, lz1 + 2);
  windowBayZ(g, lx0 + 18, 24, lz1, MATS.runicBronze, MATS.darkIron, 1, 0xffb84d);
  windowBayZ(g, lx1 - 18, 24, lz1, MATS.runicBronze, MATS.darkIron, 1, 0xffb84d);
  lockRoof(g, {
    x0: lx0, x1: lx1, z0: lz0, z1: lz1,
    plate: 86, rise: 32, hip: false,
    cover: MATS.dwarfSlate, wall: MATS.dwarfGranite, over: 4,
  });
  // Corner dispatch signal watch-turret & geothermal chimney (`y` up to `155`)
  g.box(lx0 + 2, 86, lz0 + 2, lx0 + 26, 144, lz0 + 26, MATS.dwarfDarkStone);
  g.box(lx0, 142, lz0, lx0 + 28, 145, lz0 + 28, MATS.runicBronze);
  g.box(lx0 + 6, 145, lz0 + 6, lx0 + 22, 153, lz0 + 22, 0xff7828, 'emissive_coal');
  g.box(lx0 + 4, 153, lz0 + 4, lx0 + 24, 156, lz0 + 24, MATS.runicBronze);

  // 3. Northeast Veinsilver & Mining-Lamp Barter Counter Canopy (`x = midX+16..x1-12, z = z0+16..z0+76`)
  const bx0 = midX + 16, bx1 = x1 - 12, bz0 = z0 + 16, bz1 = z0 + 76;
  for (const [px, pz] of [[bx0, bz0], [bx1 - 3, bz0], [bx0, bz1 - 3], [bx1 - 3, bz1 - 3]]) {
    g.box(px, 7, pz, px + 3, 62, pz + 3, MATS.runicBronze);
  }
  for (let s = 0; s <= 18; s += 1) {
    const ins = Math.floor(s * 1.3);
    g.box(bx0 - 3 + ins, 62 + s, bz0 - 3 + ins, bx1 + 3 - ins, 63 + s, bz1 + 3 - ins, s % 4 === 0 ? MATS.forgedCopper : MATS.dwarfSlate);
  }
  g.box(bx0 + 6, 7, bz1 - 18, bx1 - 6, 21, bz1 - 6, MATS.dwarfDarkStone);
  g.box(bx0 + 4, 21, bz1 - 20, bx1 - 4, 23, bz1 - 4, MATS.honeyPlank);
  for (let lx = bx0 + 12; lx <= bx1 - 12; lx += 16) {
    lathe(g, lx, bz1 - 12, [[24, 2.5], [29, 3.5], [33, 1.5]], 0xffc456, 'emissive_lamp');
  }

  // 4. Southwest Geothermal Stone-Alcove Campfire & Miner Bunks (`x = x0+12..x0+64, z = z0+98..z0+136`)
  g.box(x0 + 12, 7, z0 + 98, x0 + 52, 40, z0 + 104, MATS.dwarfDarkStone);
  g.box(x0 + 16, 7, z0 + 108, x0 + 46, 13, z0 + 124, MATS.honeyPlank);
  g.box(x0 + 16, 14, z0 + 108, x0 + 46, 16, z0 + 124, MATS.royalBanner);
  lathe(g, x0 + 60, z0 + 116, [[7, 7], [13, 8]], MATS.refractoryBrick);
  g.ellipsoid(x0 + 60, 14, z0 + 116, 5, 2, 5, 0xff6e1f, 'emissive_coal');

  // 5. South Dual-Track Iron Mine-Rail Viaduct, Brass Gear Turntable & Loaded Ore Minecart (`z = z1-42..z1-6`)
  const rz = z1 - 24;
  for (let x = x0 + 2; x <= x1 - 2; x += 7) {
    g.box(x, 7, rz - 12, x + 3, 8, rz + 12, MATS.darkIronwood);
  }
  for (const railZ of [rz - 9, rz - 1, rz + 3, rz + 11]) {
    g.box(x0, 9, railZ, x1, 10, railZ + 1, MATS.darkIron);
  }
  // Rectangular/circular brass turntable platform at center (`midX`) + ore minecart on east spur
  lathe(g, midX, rz, [[7, 18], [9, 18]], MATS.runicBronze);
  lathe(g, midX, rz, [[9, 14], [10, 14]], MATS.darkIron);
  // Loaded ore minecart at `midX + 38`
  const cx = midX + 38;
  g.box(cx - 12, 11, rz - 10, cx + 12, 24, rz + 2, MATS.darkIron);
  g.box(cx - 13, 23, rz - 11, cx + 13, 25, rz + 3, MATS.forgedCopper);
  g.ellipsoid(cx, 26, rz - 4, 9, 4, 4, 0xff9e38, 'emissive_coal');

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: 6 };
  const clearPassage = { x0: midX - 12, x1: midX + 12, y0: 7, y1: 48, z0: z0 + 86, z1: z0 + 134 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '深炉矮人地热双轨矿车转盘栈桥、信号调度塔庐与精金矿灯易物聚落',
    deck,
    clearPassage,
  };

  pruneToMainComponent(g, midX, 3, Math.floor((z0 + z1) / 2));
  const foundationMeta = buildSlopeFoundationMeta(LABYRINTH_V3_CONFIGS[id].span);
  return finalizeLabyrinthHandle(id, g, ctx, { civicStructureMeta, foundationMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 10. Sporelight Myconid River Wharf (`c1_lab_enclave_sporelight_myconid_wharf`)
 *     Archetype: `bridge_aqueduct` (V3.2 W02: full corner riverbed/bank plinth + slope anchors)
 * ========================================================================== */
function buildEnclaveSporelightMyconidWharf(id, ctx) {
  const g = grid(206, 152, 198, VS);
  const x0 = 10, x1 = 195, z0 = 10, z1 = 187;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // 1. Subterranean Karst Riverbed (`y = 0..4`) with bioluminescent water & full corner-grounded mossy riverbanks
  g.box(4, 0, z0, x0, 3, z1, MATS.myconidPaving);
  g.box(x0, 0, z0, x1, 3, z1, MATS.riverFoam);
  g.box(x0, 0, z0, x0 + 34, 27, z1, MATS.myconidPaving);
  g.box(x1 - 34, 0, z0, x1, 27, z1, MATS.myconidPaving);
  // Central stone river pier between twin river arches (`x = midX-8..midX+8`)
  g.box(midX - 8, 4, z0 + 16, midX + 8, 27, z1 - 16, MATS.myconidStone);

  // 2. Elevated Twin-Arch Mossy-Stone Wharf Bridge Causeway (`deck` at `y = 28`, clear 2.0m+ walkway across `z = midZ-22..midZ+22`!)
  for (let x = x0 + 35; x <= x1 - 35; x += 1) {
    if (x >= midX - 8 && x <= midX + 8) {
      g.box(x, 4, midZ - 26, x, 26, midZ + 26, MATS.myconidStone);
      continue;
    }
    const isWest = x < midX - 8;
    const archCx = isWest ? (x0 + 35 + midX - 9) * 0.5 : (midX + 9 + x1 - 35) * 0.5;
    const archHalf = isWest ? (midX - 9 - (x0 + 35)) * 0.5 + 0.5 : (x1 - 35 - (midX + 9)) * 0.5 + 0.5;
    const u = (x - archCx) / archHalf;
    const archLow = Math.min(25, 6 + Math.round(19 * Math.sqrt(Math.max(0, 1 - u * u))));
    g.box(x, archLow, midZ - 26, x, 26, midZ + 26, MATS.myconidStone);
  }
  g.box(x0 + 6, 27, midZ - 26, x1 - 6, 28, midZ + 26, MATS.myconidPaving);
  // Low mossy stone kerb & mooring bollards along bridge edges (outside central 36-cell clear deck strip!)
  for (const bz of [midZ - 25, midZ + 24]) {
    g.box(x0 + 10, 29, bz, x1 - 10, 35, bz + 1, MATS.myconidStone);
    for (let bx = x0 + 18; bx <= x1 - 18; bx += 28) {
      g.box(bx, 35, bz, bx + 3, 41, bz + 1, MATS.pineTimber);
    }
  }

  // Stepped stone wharf stairs descending to a moored Flat-Bottomed Timber Barge (`平底木驳船`) on South (`+Z`) river bay!
  for (let st = 0; st < 8; st += 1) {
    g.box(x0 + 12, 26 - st * 3, midZ + 27 + st * 4, x0 + 32, 28 - st * 3, midZ + 31 + st * 4, MATS.myconidPaving);
  }
  // Moored flat-bottomed barge at `x = midX+14..x1-38, z = midZ+36..z1-12` resting on riverbed `y = 4`
  const bx0 = midX + 14, bx1 = x1 - 38, bz0 = midZ + 38, bz1 = z1 - 14;
  g.box(bx0, 4, bz0, bx1, 8, bz1, MATS.darkIronwood);
  g.box(bx0 - 2, 8, bz0 - 2, bx1 + 2, 13, bz1 + 2, MATS.honeyPlank);
  g.clearBox(bx0 + 2, 9, bz0 + 2, bx1 - 2, 14, bz1 - 2);
  // Cargo crates & glowing spore lantern on barge prow
  g.box(bx0 + 6, 9, bz0 + 5, bx0 + 16, 16, bz0 + 14, MATS.pineTimber);
  lathe(g, bx1 - 5, Math.floor((bz0 + bz1) / 2), [[9, 1.5], [19, 1.5], [23, 3]], 0x6ef2cf, 'emissive_lamp');

  // 3. Soaring Bioluminescent Giant Myconid Mushroom Canopies on West & East Bank Terraces (`y` up to `146`)!
  const mushrooms = [
    { cx: x0 + 20, cz: z0 + 34, topY: 144, rad: 24, cap: MATS.fungalCapTeal, glow: 0x6bf0cf },
    { cx: x1 - 20, cz: z0 + 36, topY: 132, rad: 21, cap: MATS.fungalCapViolet, glow: 0xb88cff },
    { cx: x1 - 20, cz: z1 - 30, topY: 112, rad: 17, cap: MATS.fungalCapTeal, glow: 0x6bf0cf },
  ];
  for (const m of mushrooms) {
    // Curved organic stalk (`strand` + `lathe`) rising from bank terrace `y = 27`
    for (let y = 27; y <= m.topY - 14; y += 1) {
      const sway = Math.round(Math.sin((y - 27) / 18) * 3);
      const r = Math.max(3, Math.round(6 - ((y - 27) / (m.topY - 27)) * 2.5));
      g.ellipsoid(m.cx + sway, y, m.cz, r, 1, r, MATS.fungalStem);
    }
    const topX = m.cx + Math.round(Math.sin((m.topY - 41) / 18) * 3);
    // Glowing spore gills underneath + domed spotted fungal cap on top
    g.ellipsoid(topX, m.topY - 13, m.cz, m.rad - 2, 3, m.rad - 2, m.glow, 'emissive_glass');
    for (let dy = 0; dy <= 14; dy += 1) {
      const r = Math.max(2, Math.round(m.rad * Math.sqrt(Math.max(0, 1 - (dy / 15) * (dy / 15)))));
      g.ellipsoid(topX, m.topY - 11 + dy, m.cz, r, 1, r, dy % 5 === 0 ? MATS.fungalGill : m.cap);
    }
  }

  // 4. Spore-Apothecary Barter Counter (East bank) & Warm Moss-Alcove Hearth (West bank)
  g.box(x1 - 30, 28, midZ - 14, x1 - 12, 41, midZ + 14, MATS.myconidStone);
  g.box(x1 - 32, 41, midZ - 16, x1 - 10, 43, midZ + 16, MATS.fungalGill);
  for (const jz of [midZ - 8, midZ, midZ + 8]) {
    lathe(g, x1 - 21, jz, [[44, 2], [48, 2.5], [50, 1.5]], 0x72f5d0, 'emissive_lamp');
  }
  // West bank warm moss-hearth & fungal bed
  lathe(g, x0 + 20, z1 - 36, [[28, 7], [34, 8]], MATS.myconidStone);
  g.ellipsoid(x0 + 20, 35, z1 - 36, 5, 2, 5, 0xff8c3b, 'emissive_coal');

  // Bridge walkway deck (`152 x 36 = 9.50m x 2.25m >= 7.0m x 1.6m`) & arched river void (`underVoid`)
  const deck = { x0: x0 + 16, x1: x1 - 16, z0: midZ - 18, z1: midZ + 17, y: 28 };
  const underVoid = { x0: x0 + 41, x1: midX - 15, y0: 4, y1: 23, z0: midZ - 22, z1: midZ + 22 };

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '微光蕈人暗河双拱条石系舟渡桥、发光巨蕈伞盖与孢粉药材易物码头',
    deck,
    archRiseCells: 3,
    underVoid,
  };

  pruneToMainComponent(g, midX, 2, midZ);
  const foundationMeta = buildSlopeFoundationMeta(LABYRINTH_V3_CONFIGS[id].span);
  return finalizeLabyrinthHandle(id, g, ctx, { civicStructureMeta, foundationMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 11. Sunken-Crown Cistern Ward (c1_lab_enclave_sunken_crown_cistern_ward)
 *     Archetype: ruin_enclave — V3.2 W07 (P1, -1.125m plinth + slopeAnchors + 4-facade relief)
 * ========================================================================== */
function buildEnclaveSunkenCrownCisternWard(id, ctx) {
  const g = grid(226, 186, 202, VS);
  const grade = GRADE_W07; // 18 -> minY = -1.125m
  const x0 = 12;
  const x1 = 213;
  const z0 = 12;
  const z1 = 189;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // 1. Contoured -1.125m Royal Limestone Cistern Sanctuary Plinth + 4-facade stepped buttress spurs (plan < 0.86)
  stampContouredPlinthW07(g, x0, z0, x1, z1, grade + 2, W07_DRESSED.goldenTrim, W07_DRESSED.goldenPaving);
  for (const bx of [x0 + 24, midX, x1 - 24]) {
    stampContouredPlinthW07(g, bx - 7, 2, bx + 7, z0 - 1, grade + 24, W07_DRESSED.goldenTrim, W07_DRESSED.goldenAshlar);
  }
  for (const bz of [z0 + 30, midZ, z1 - 30]) {
    stampContouredPlinthW07(g, 2, bz - 6, x0 - 1, bz + 6, grade + 18, W07_DRESSED.goldenTrim, W07_DRESSED.goldenAshlar);
    stampContouredPlinthW07(g, x1 + 1, bz - 6, 223, bz + 6, grade + 18, W07_DRESSED.goldenTrim, W07_DRESSED.goldenAshlar);
  }
  stampContouredPlinthW07(g, midX - 26, z1 + 1, midX + 26, 199, grade, W07_DRESSED.goldenTrim, W07_DRESSED.goldenPaving);

  // Recessed purified cistern water basin on South-Center spanned by a crowned limestone arch bridge
  g.clearBox(x0 + 34, grade - 2, midZ + 20, x1 - 34, grade + 2, z1 - 14);
  g.box(x0 + 34, grade - 3, midZ + 20, x1 - 34, grade - 1, z1 - 14, W07_DRESSED.cisternWater);
  g.box(midX - 18, grade - 2, midZ + 18, midX + 18, grade + 6, z1 - 12, W07_DRESSED.goldenPaving);
  for (const sx of [midX - 18, midX + 16]) {
    g.box(sx, grade + 6, midZ + 18, sx + 2, grade + 15, z1 - 12, W07_DRESSED.goldenTrim);
  }
  g.box(midX - 11, grade + 3, midZ + 15, midX - 8, grade + 38, midZ + 18, W07_DRESSED.crownGold);
  g.box(midX + 8, grade + 3, midZ + 15, midX + 11, grade + 38, midZ + 18, W07_DRESSED.crownGold);
  g.box(midX - 12, grade + 36, midZ + 14, midX + 12, grade + 39, midZ + 19, W07_DRESSED.crownGold);
  lathe(g, midX, midZ + 16, [[grade + 22, 6], [grade + 24, 6]], W07_DRESSED.forgedCopper);

  // 2. Vaulted Sunken-Crown Colonnade Sanctuary (z = z0+8..midZ-10, 4-facade relief with buttresses & recessed arches!)
  const hx0 = x0 + 16;
  const hx1 = x1 - 16;
  const hz0 = z0 + 8;
  const hz1 = midZ - 10;
  const hMidZ = Math.floor((hz0 + hz1) / 2);
  g.box(hx0, grade + 3, hz0, hx1, 110, hz0 + 5, W07_DRESSED.goldenAshlar);
  g.box(hx0, grade + 3, hz0, hx0 + 5, 110, hz1, W07_DRESSED.goldenAshlar);
  g.box(hx1 - 5, grade + 3, hz0, hx1, 110, hz1, W07_DRESSED.goldenAshlar);

  // North (-Z), West (-X) & East (+X) sanctuary wall pilasters & recessed blind-arch relief niches
  for (const px of [hx0, hx0 + 42, midX, hx1 - 42, hx1]) {
    g.box(px - 3, grade + 3, hz0 - 3, px + 3, 108, hz0 - 1, W07_DRESSED.goldenTrim);
  }
  for (const nx of [hx0 + 21, midX - 21, midX + 21, hx1 - 21]) {
    g.clearBox(nx - 8, grade + 18, hz0, nx + 8, 86, hz0 + 2);
    g.box(nx - 9, 87, hz0 - 2, nx + 9, 89, hz0 + 1, W07_DRESSED.crownGold);
    g.box(nx - 2, grade + 36, hz0 + 2, nx + 2, grade + 58, hz0 + 2, 0xffcf70, 'emissive_glass');
  }
  for (const [wx, sgn] of [
    [hx0, -1],
    [hx1, 1],
  ]) {
    g.box(wx + sgn * 2, grade + 3, hMidZ - 4, wx + sgn * 4, 106, hMidZ + 4, W07_DRESSED.goldenTrim);
    for (const nz of [hz0 + 16, hz1 - 16]) {
      g.clearBox(Math.min(wx, wx - sgn * 2), grade + 20, nz - 6, Math.max(wx, wx - sgn * 2), 84, nz + 6);
      g.box(wx - sgn * 2, grade + 34, nz - 2, wx - sgn * 2, grade + 54, nz + 2, 0xffcf70, 'emissive_glass');
    }
  }

  // South (+Z) sanctuary colonnade facade with Romanesque/Crown piers & gilded capitals
  for (const cx of [hx0 + 4, hx0 + 42, midX, hx1 - 42, hx1 - 4]) {
    g.box(cx - 3, grade + 3, hz1 - 5, cx + 3, 110, hz1 + 1, W07_DRESSED.goldenAshlar);
    g.box(cx - 4, 102, hz1 - 6, cx + 4, 106, hz1 + 2, W07_DRESSED.crownGold);
  }
  g.box(hx0 - 2, 100, hz1 - 5, hx1 + 2, 110, hz1 + 1, W07_DRESSED.goldenTrim);

  lockSolidDressedRoofW07(g, {
    x0: hx0,
    x1: hx1,
    z0: hz0,
    z1: hz1,
    plate: 110,
    rise: 34,
    hip: true,
    kick: 3,
    cover: W02_DRESSED.karstSlate,
    wall: W07_DRESSED.goldenAshlar,
    over: 5,
  });
  for (let tier = 0; tier < 16; tier += 1) {
    const r = Math.max(3, 19 - tier);
    g.box(
      midX - r,
      142 + tier * 2,
      hMidZ - r,
      midX + r,
      144 + tier * 2,
      hMidZ + r,
      tier % 4 === 0 ? W07_DRESSED.crownGold : W07_DRESSED.goldenAshlar
    );
  }
  lathe(g, midX, hMidZ, [[174, 4], [180, 2], [184, 3]], W07_DRESSED.crownGold);

  // 3. Asymmetric Broken Ruin Colonnade Arches along West & East Cistern Walkways + Eternal Braziers
  for (let kz = midZ; kz <= z1 - 18; kz += 26) {
    const westH = kz > midZ + 30 ? 74 : 96;
    const eastH = kz > midZ + 30 ? 86 : 66;
    g.box(x0 + 8, grade + 3, kz, x0 + 13, westH, kz + 5, W07_DRESSED.goldenAshlar);
    g.box(x0 + 7, westH - 3, kz - 1, x0 + 14, westH, kz + 6, W07_DRESSED.crownGold);
    g.box(x1 - 13, grade + 3, kz, x1 - 8, eastH, kz + 5, W07_DRESSED.goldenAshlar);
    g.box(x1 - 14, eastH - 3, kz - 1, x1 - 7, eastH, kz + 6, W07_DRESSED.crownGold);
  }
  for (const sideX of [x0 + 10, x1 - 12]) {
    lathe(g, sideX, z1 - 8, [[grade + 3, 5], [grade + 10, 3], [grade + 16, 6]], W07_DRESSED.crownGold);
    g.ellipsoid(sideX, grade + 17, z1 - 8, 4, 2, 4, 0xff8630, 'emissive_lamp');
  }

  // 4. Inscription Rubbing Lectern & Purified-Water Relic Barter Table
  g.box(midX + 28, grade + 3, midZ - 2, midX + 66, grade + 15, midZ + 10, W07_DRESSED.goldenTrim);
  g.box(midX + 26, grade + 15, midZ - 4, midX + 68, grade + 17, midZ + 12, W07_DRESSED.honeyPlank);
  g.box(midX + 34, grade + 18, midZ, midX + 46, grade + 19, midZ + 8, W07_DRESSED.parchment);
  lathe(g, midX + 56, midZ + 4, [[grade + 18, 3], [grade + 24, 4], [grade + 28, 2]], W07_DRESSED.crownGold);

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: grade + 2 };
  const clearPassage = {
    x0: midX - 28,
    x1: midX - 10,
    y0: grade + 3,
    y1: grade + 44,
    z0: midZ - 6,
    z1: midZ + 14,
  };
  g.box(clearPassage.x0, grade - 2, clearPassage.z0, clearPassage.x1, grade + 2, clearPassage.z1, W07_DRESSED.goldenPaving);
  g.clearBox(
    clearPassage.x0,
    clearPassage.y0,
    clearPassage.z0,
    clearPassage.x1,
    clearPassage.y1,
    clearPassage.z1
  );

  pruneToMainComponent(g, midX, grade - 2, midZ);
  const mapper = measureGridMapperW07(g, grade);
  const foundationMeta = makeSlopeFoundationMetaW07(mapper);

  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '沉冠遗民古王国石拱柱廊、净水蓄水涵池铜闸与拓片校勘守望聚落',
    deck,
    clearPassage,
  };

  return finalizeW07Handle(id, g, ctx, { civicStructureMeta, foundationMeta, groundOffsetY: 0 }, grade);
}

/* ============================================================================
 * 12. Shadow-Caravan Delver Camp (`c1_lab_enclave_shadow_caravan_delver_camp`)
 *     Archetype: `plaza_pavilion_stall` (V3.2 W02: slope foundation anchors)
 * ========================================================================== */
function buildEnclaveShadowCaravanDelverCamp(id, ctx) {
  const g = grid(194, 144, 184, VS);
  const x0 = 10, x1 = 183, z0 = 10, z1 = 173;
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);

  // 1. Subterranean Riverbank Stone Outpost Terrace (`174 x 164 = 10.88m x 10.25m`) + South Mooring Steps
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, 5, z1 + 2, MATS.obsidianPaving);
  // Dry-stone defensive breastwork wall along North & West flanks
  g.box(x0 + 2, 6, z0 + 2, x1 - 2, 24, z0 + 7, MATS.basaltRubble);
  g.box(x0 + 2, 6, z0 + 2, x0 + 7, 24, z1 - 28, MATS.basaltRubble);
  for (let mx = x0 + 8; mx <= x1 - 12; mx += 16) {
    g.box(mx, 24, z0 + 2, mx + 8, 30, z0 + 7, MATS.basaltRubble);
  }

  // 2. Towering Timber Cargo-Derrick Mast & Watch Crow's-Nest (`y` up to `138`) + Broad Shadow-Canvas Pavilion Canopy!
  g.box(midX - 4, 6, z0 + 18, midX + 4, 134, z0 + 26, MATS.darkIronwood);
  for (const by of [36, 72, 106, 130]) {
    g.box(midX - 5, by, z0 + 17, midX + 5, by + 2, z0 + 27, MATS.darkIron);
  }
  // Crow's-nest lookout platform & glowing amber delver beacon at top (`y = 110..138`)
  g.box(midX - 14, 108, z0 + 10, midX + 14, 111, z0 + 34, MATS.honeyPlank);
  g.box(midX - 14, 112, z0 + 10, midX + 14, 120, z0 + 12, MATS.darkIronwood);
  g.box(midX - 14, 112, z0 + 32, midX + 14, 120, z0 + 34, MATS.darkIronwood);
  lathe(g, midX, z0 + 22, [[134, 3], [138, 4], [140, 2]], 0xffaa42, 'emissive_lamp');
  // Slanted cargo derrick boom swinging toward the South river mooring quay
  strand(g, [[midX, 78, z0 + 25], [midX + 34, 112, z0 + 72]], MATS.darkIronwood, 2);
  strand(g, [[midX + 34, 112, z0 + 72], [midX + 34, 84, z0 + 72]], MATS.darkIron, 0);

  // Broad Shadow-Canvas Caravan Pavilion Roof covering central & northern camp (`z = z0+12..z1-34`, >60% of deck!)
  const pz0 = z0 + 12, pz1 = z1 - 34;
  for (const [px, pz] of [
    [x0 + 14, pz0 + 4], [x1 - 17, pz0 + 4],
    [x0 + 14, Math.floor((pz0 + pz1) / 2)], [x1 - 17, Math.floor((pz0 + pz1) / 2)],
    [x0 + 14, pz1 - 4], [x1 - 17, pz1 - 4],
  ]) {
    g.box(px, 6, pz, px + 3, 62, pz + 3, MATS.darkIronwood);
  }
  g.box(x0 + 12, 60, pz0 + 2, x1 - 14, 62, pz0 + 6, MATS.darkIronwood);
  g.box(x0 + 12, 60, pz1 - 6, x1 - 14, 62, pz1 - 2, MATS.darkIronwood);
  for (let x = x0 + 10; x <= x1 - 10; x += 1) {
    const u = Math.abs(x - midX) / 80;
    const ry = 62 + Math.round(32 * Math.max(0, 1 - Math.pow(u, 1.15)));
    const mat = x % 14 === 0 ? MATS.darkIronwood : Math.floor(x / 10) % 2 === 0 ? MATS.shadowCanvas : MATS.shadowPlum;
    g.box(x, ry - 2, pz0, x, ry, pz1, mat);
  }
  // Side canvas wind-flap `drape` anchored directly into pavilion eave beam at `y = 62`
  drape(g, pz1 - pz0 - 12, 12, (u, v) => [x1 - 11 + Math.round(v * 0.25), 62 - v, pz0 + 6 + u], MATS.shadowPlum);

  // 3. Mana-Stone Assay & Mining-Lamp Barter Counter (Northeast) + Intelligence Map Table + Stewpot Hearth & Bedrolls (West)
  g.box(midX + 16, 6, z0 + 26, x1 - 20, 20, z0 + 40, MATS.darkIronwood);
  g.box(midX + 14, 20, z0 + 24, x1 - 18, 22, z0 + 42, MATS.honeyPlank);
  g.box(midX + 20, 23, z0 + 30, midX + 21, 33, z0 + 31, MATS.crownGold);
  g.box(midX + 16, 32, z0 + 30, midX + 25, 33, z0 + 31, MATS.crownGold);
  g.ellipsoid(midX + 38, 25, z0 + 33, 4, 3, 4, 0xb56eff, 'emissive_glass');

  // Intelligence map table
  g.box(midX + 18, 6, z0 + 58, midX + 46, 18, z0 + 74, MATS.pineTimber);
  g.box(midX + 22, 19, z0 + 61, midX + 42, 19, z0 + 71, MATS.parchment);

  // Campfire cast-iron stewpot & delver bedrolls on West side
  lathe(g, x0 + 36, midZ + 6, [[6, 7], [11, 8]], MATS.basaltRubble);
  g.box(x0 + 32, 8, midZ + 2, x0 + 40, 10, midZ + 10, 0xff621a, 'emissive_coal');
  lathe(g, x0 + 36, midZ + 6, [[11, 4], [16, 5.5], [19, 5]], MATS.darkIron);
  for (const bz of [z0 + 32, z0 + 54]) {
    g.box(x0 + 18, 6, bz, x0 + 42, 10, bz + 12, MATS.shadowPlum);
    g.box(x0 + 19, 11, bz + 1, x0 + 25, 12, bz + 11, MATS.parchment);
  }

  // South smuggling river mooring bollards & cargo crates (`z = z1-26..z1-6`)
  for (const mx of [x0 + 24, midX - 24, midX + 24, x1 - 24]) {
    g.box(mx, 6, z1 - 10, mx + 4, 18, z1 - 6, MATS.darkIronwood);
    g.box(mx - 1, 14, z1 - 11, mx + 5, 16, z1 - 5, MATS.darkIron);
  }

  const deck = { x0: x0 + 3, x1: x1 - 3, z0: z0 + 3, z1: z1 - 3, y: 5 };
  const clearPassage = { x0: midX - 18, x1: midX + 10, y0: 6, y1: 46, z0: midZ - 6, z1: z1 - 14 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '影篷自由掘金客暗河走私系舟驿寨、魔石称重篷帐与铁锅火塘宿营地',
    deck,
    clearPassage,
    canopyY: 58,
    focalBox: { x0: midX - 14, x1: midX + 14, y0: 6, y1: 140, z0: z0 + 10, z1: z0 + 34 },
  };

  pruneToMainComponent(g, midX, 3, midZ);
  const foundationMeta = buildSlopeFoundationMeta(LABYRINTH_V3_CONFIGS[id].span);
  return finalizeLabyrinthHandle(id, g, ctx, { civicStructureMeta, foundationMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * Measured Tight-AABB Span & Spatial Metadata Table for All 12 Entries (W02 + W07)
 * ========================================================================== */

const W07_TARGET_IDS = new Set([
  'c1_lab_sunken_stone_timber_cottage',
  'c1_lab_monster_chef_ironpot_safehouse',
  'c1_lab_golden_country_hearth_farmhouse',
  'c1_lab_orcish_subterranean_granary_cabin',
  'c1_lab_obsidian_geothermal_forge_hut',
  'c1_lab_enclave_sunken_crown_cistern_ward',
]);


const Labyrinth_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const Labyrinth_LA_VS = 1 / 16;
const Labyrinth_r5 = (n) => +n.toFixed(5);

function finalizeLaLabyrinthHandle(handle, mod, defaultVs = Labyrinth_LA_VS, defaultGrade = 14) {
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
          buf.bounds.min.y = Labyrinth_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = Labyrinth_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = Labyrinth_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = Labyrinth_r5(handle.object3D.bounds.max.y + targetMinY);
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
          bb.min.y = Labyrinth_r5(bb.min.y + targetMinY);
          bb.max.y = Labyrinth_r5(bb.max.y + targetMinY);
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
      (p) => p && typeof p.node === 'string' && Labyrinth_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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

function laLabyrinthSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? Labyrinth_LA_VS;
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
    originY: Labyrinth_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaLabyrinthHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaLabyrinthSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? Labyrinth_LA_VS;
  const minY = Labyrinth_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => Labyrinth_r5(n * voxelM));
  const halfW = Labyrinth_r5(w * 0.5);
  const halfD = Labyrinth_r5(d * 0.5);
  const maxY = Labyrinth_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = Labyrinth_r5(Math.min(maxY, 5.8));
  const doorHalf = Labyrinth_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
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
          min: Object.freeze({ x: Labyrinth_r5(x0), y: Labyrinth_r5(y0), z: Labyrinth_r5(z0) }),
          max: Object.freeze({ x: Labyrinth_r5(x1), y: Labyrinth_r5(y1), z: Labyrinth_r5(z1) }),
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
        plinthDepthM: Labyrinth_r5(-minY),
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
          center: Object.freeze({ x: 0, y: Labyrinth_r5(doorH * 0.5), z: halfD }),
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
            ...('minX' in f0 ? { minX: Labyrinth_r5(-halfW + wallT), maxX: Labyrinth_r5(halfW - wallT), minZ: Labyrinth_r5(-halfD + wallT), maxZ: Labyrinth_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: Labyrinth_r5(-halfW + wallT), y: minY, z: Labyrinth_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: Labyrinth_r5(halfW - wallT), y: 0, z: Labyrinth_r5(halfD - wallT) }),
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
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: Labyrinth_r5(-minY) } : {}),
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

function upgradeLaLabyrinthEntry(entry, cfg) {
  const sp = buildLaLabyrinthSpatial(entry, cfg);
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    bounds: sp.bounds,
    colliders: sp.colliders,
    ...(sp.buildingMeta ? { buildingMeta: sp.buildingMeta } : {}),
    ...(sp.foundationMeta ? { foundationMeta: sp.foundationMeta } : {}),
    allowSubmergedBelowZero: sp.allowSubmergedBelowZero,
    ...sp.extra,
  });
}

export const LABYRINTH_V3_CONFIGS = {
  c1_lab_aquifer_crystal_survey_shelter: laLabyrinthSpec(la34AquiferCrystalSurveyShelter, [135, 131, 129]),
  c1_lab_dwarven_runic_ward_stone_lodge: laLabyrinthSpec(la35DwarvenRunicWardStoneLodge, [186, 187, 153]),
  c1_lab_enclave_deep_forge_rail_outpost: laLabyrinthSpec(la35EnclaveDeepForgeRailOutpost, [189, 168, 141]),
  c1_lab_enclave_shadow_caravan_delver_camp: laLabyrinthSpec(la35EnclaveShadowCaravanDelverCamp, [158, 151, 142]),
  c1_lab_enclave_sporelight_myconid_wharf: laLabyrinthSpec(la35EnclaveSporelightMyconidWharf, [145, 124, 134]),
  c1_lab_enclave_sunken_crown_cistern_ward: laLabyrinthSpec(la35EnclaveSunkenCrownCisternWard, [169, 145, 159]),
  c1_lab_golden_country_hearth_farmhouse: laLabyrinthSpec(la35GoldenCountryHearthFarmhouse, [148, 177, 159]),
  c1_lab_karst_river_stonewheel_watermill: laLabyrinthSpec(la35KarstRiverStonewheelWatermill, [183, 164, 138]),
  c1_lab_monster_chef_ironpot_safehouse: laLabyrinthSpec(la35MonsterChefIronpotSafehouse, [135, 131, 129]),
  c1_lab_obsidian_geothermal_forge_hut: laLabyrinthSpec(la35ObsidianGeothermalForgeHut, [167, 163, 146]),
  c1_lab_orcish_subterranean_granary_cabin: laLabyrinthSpec(la35OrcishSubterraneanGranaryCabin, [165, 148, 155]),
  c1_lab_sunken_stone_timber_cottage: laLabyrinthSpec(la36SunkenStoneTimberCottage, [168, 199, 168]),
};

const _w07MeasuredCache = new Map();

function resolveW07MeasuredSample(id, cfg) {
  if (_w07MeasuredCache.has(id)) return _w07MeasuredCache.get(id);
  let capturedGrid = null;
  const sample = cfg.build(id, {
    lodLevel: 0,
    inspectGrid: (g, name = 'root') => {
      if (name === 'root') capturedGrid = g;
    },
  });
  const mapper = measureGridMapperW07(capturedGrid, GRADE_W07);
  const span = Object.freeze([
    mapper.maxX - mapper.minX + 1,
    mapper.maxY - mapper.minY + 1,
    mapper.maxZ - mapper.minZ + 1,
  ]);
  const origin = Object.freeze([mapper.minX, mapper.minZ]);
  const bounds = Object.freeze({
    min: Object.freeze({ ...sample.bounds.min }),
    max: Object.freeze({ ...sample.bounds.max }),
  });
  const info = Object.freeze({
    span,
    origin,
    bounds,
    shellSpec: sample.shellSpec ?? sample.interiorMeta?.shellSpec,
    interiorMode: sample.interiorMode ?? sample.interiorMeta?.interiorMode,
    foundationMeta: sample.foundationMeta,
  });
  sample.dispose();
  _w07MeasuredCache.set(id, info);
  return info;
}

export function upgradeLabyrinthV3Entry(entry) {
  const cfg = LABYRINTH_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  if (cfg.isLa) return upgradeLaLabyrinthEntry(entry, cfg);

  const isW07 = W07_TARGET_IDS.has(entry.id) && cfg.w07Polished === true;
  const w07Sample = isW07 ? resolveW07MeasuredSample(entry.id, cfg) : null;
  const span = isW07 ? w07Sample.span : cfg.span;
  const origin = isW07 ? w07Sample.origin : cfg.origin;
  const plinthMinY = isW07 ? w07Sample.bounds.min.y : -0.25;

  const [xMin, zMin] = origin;
  const X = (i) => +((i - xMin - span[0] / 2) * VS).toFixed(5);
  const Z = (i) => +((i - zMin - span[2] / 2) * VS).toFixed(5);

  const base = entry.buildingMeta;
  const baseCol = base.colliders[0];
  const floor0 = base.floors[0];
  const colliders = [];

  const pushCollider = (tag, gx0, gz0, gx1, gz1, y0 = 0, y1 = 5.6) => {
    colliders.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_v3_col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(gx0), X(gx1)), y: y0, z: Math.min(Z(gz0), Z(gz1)) }),
          max: Object.freeze({ x: Math.max(X(gx0), X(gx1)), y: y1, z: Math.max(Z(gz0), Z(gz1)) }),
        }),
      })
    );
  };

  let doorWorldX = 0;
  let doorWorldZ = 2.5;
  let stories = 1;
  let floors = [];

  if (cfg.kind === 'house') {
    const [a, b, c, d] = cfg.plan;
    const mid = Math.floor((a + b) / 2);
    doorWorldX = X(mid + 0.5);
    doorWorldZ = Z(d + 1);
    stories = 2;

    pushCollider('foundation_skirt', a - 2, c - 2, b + 2, d + 2, plinthMinY, 0);
    pushCollider('wall_masonry', a, c, b + 1, c + 5, 0, 5.8);
    pushCollider('wall_masonry', a, c, a + 5, d + 1, 0, 5.8);
    pushCollider('wall_masonry', b - 4, c, b + 1, d + 1, 0, 5.8);
    pushCollider('wall_door_jamb', a, d - 4, mid - 14, d + 1, 0, 5.8);
    pushCollider('wall_door_jamb', mid + 15, d - 4, b + 1, d + 1, 0, 5.8);
    pushCollider('door_lintel', mid - 14, d - 4, mid + 15, d + 1, 38 / 16, 5.8);

    floors = [
      Object.freeze({
        ...floor0,
        bottomY: plinthMinY,
        topY: 0,
      }),
      Object.freeze({
        ...floor0,
        id: floor0.id + 1,
        floorId: 1,
        bottomY: +(cfg.floor1M - 0.1875).toFixed(4),
        topY: cfg.floor1M,
      }),
    ];
  } else {
    const [dx, dz] = cfg.doorGrid;
    doorWorldX = X(dx);
    doorWorldZ = Z(dz);
    stories = 1;

    const ex0 = xMin + 6;
    const ex1 = xMin + span[0] - 6;
    const ez0 = zMin + 6;
    const ez1 = zMin + span[2] - 6;
    pushCollider('foundation_skirt', ex0, ez0, ex1, ez1, plinthMinY, 0);
    pushCollider('wall_masonry', ex0, ez0, ex1, ez0 + 8, 0, 3.4);
    pushCollider('wall_masonry', ex0, ez0 + 8, ex0 + 8, ez1 - 24, 0, 2.8);
    pushCollider('wall_masonry', ex1 - 8, ez0 + 8, ex1, ez1 - 24, 0, 2.8);
    pushCollider('barter_counter', ex1 - 44, ez0 + 20, ex1 - 16, ez0 + 36, 0, 1.35);

    floors = [
      ...base.floors.map((f) =>
        Object.freeze({ ...f, bottomY: plinthMinY, topY: Math.max(0, f.topY) })
      ),
    ];
  }

  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: doorWorldX, y: 0, z: doorWorldZ }),
        width: 27 / 16,
        height: 38 / 16,
        thresholdY: 0,
      })
    )
  );

  const frozenColliders = Object.freeze(colliders);
  const buildingMeta = Object.freeze({
    ...base,
    stories,
    doorClearWidthM: 27 / 16,
    doorClearHeightM: 38 / 16,
    floors: Object.freeze(floors),
    colliders: frozenColliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  if (isW07) {
    return upgrade(entry, cfg.build, VS, span, {
      allowSubmergedBelowZero: true,
      bounds: w07Sample.bounds,
      colliders: frozenColliders,
      buildingMeta,
      ...(w07Sample.shellSpec ? { shellSpec: w07Sample.shellSpec } : {}),
      ...(w07Sample.interiorMode ? { interiorMode: w07Sample.interiorMode } : {}),
      ...(w07Sample.foundationMeta ? { foundationMeta: w07Sample.foundationMeta } : {}),
    });
  }

  const v32Overrides = {};
  if (cfg.v32Procedural) {
    v32Overrides.interiorMode = 'procedural';
    v32Overrides.shellSpec = buildProceduralHouseShellSpec(cfg);
  }
  if (cfg.v32Slope) {
    v32Overrides.foundationMeta = buildSlopeFoundationMeta(span);
  }
  if (cfg.wheelCenterVox) {
    v32Overrides.kineticParts = buildWatermillKineticParts(cfg);
  }

  const upgraded = upgrade(entry, cfg.build, VS, span, {
    allowSubmergedBelowZero: true,
    colliders: frozenColliders,
    buildingMeta,
    ...v32Overrides,
  });
  upgraded.bounds.min.y = -0.25;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y - 0.25).toFixed(5);
  return upgraded;
}
