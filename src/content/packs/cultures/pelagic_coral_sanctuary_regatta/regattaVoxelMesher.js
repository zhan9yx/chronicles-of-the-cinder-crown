/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/regattaVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Mesher (`VoxelCraftGrid` + `buildCraftAssetHandle`,
 * `craftTier: 'v2_sculpted'`, `hasBakedAO: true`) for `pack_c4_culture_pelagic_coral_sanctuary_regatta`.
 *
 * Category-calibrated V2 resolutions & vertex bands:
 * - Buildings (2): 0.10m (in [0.09, 0.12]m), zero surface noise, 4,500 - 13,500 LOD0 vertices, min.y = -2.4m.
 * - Furnishings (2): 0.032m (in [0.025, 0.042]m), 1,400 - 3,200v (<= 4,800), min.y = 0.
 * - Garments (2): 0.022m - 0.024m (in [0.020, 0.030]m), 1-voxel thin woven/draped sheets, 1,100 - 2,600v, min.y = 0.
 * - Feast Dishes (2): 0.015m - 0.016m, 1 Draw Call, <= 2,200v, min.y = 0.
 * - Trident, Pahu Drum, Voyaging Catamaran & Geothermal Turtle Cove Stele (4): 0.020m - 0.034m (<= 0.034m).
 *
 * Enforces:
 * - Zero smooth analytic primitives or smooth tokens, zero Unicode emoji, zero middle-dots.
 * - Strict 6-neighbor BFS zero-floating-voxel structural continuity from foundation minY.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };

const REGATTA_PACK_ID = 'pack_c4_culture_pelagic_coral_sanctuary_regatta';
const DESCRIPTOR_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const DESCRIPTOR_METRICS_EPSILON = 1e-6;
const DESCRIPTOR_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const DESCRIPTOR_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const DESCRIPTOR_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const DESCRIPTOR_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const DESCRIPTOR_METRICS_AXIS_KEYS = new Set(DESCRIPTOR_METRICS_AXES);
const DESCRIPTOR_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

let _visualScopeSeq = 0;

export const REGATTA_MATERIAL_KEYS = Object.freeze({
  BASALT_CORAL_MASONRY: 'voxel_regatta_basalt_coral_masonry',
  DRIFTWOOD_KOA_TIMBER: 'voxel_regatta_driftwood_koa_timber',
  CLAM_PEARL_INLAY: 'voxel_regatta_clam_pearl_inlay',
  PANDANUS_FIBER_WEAVE: 'voxel_regatta_pandanus_fiber_weave',
  ISLAND_FEAST_PLATTER: 'voxel_regatta_island_feast_platter',
  PEARL_LAGOON_EMISSIVE: 'voxel_regatta_pearl_lagoon_emissive',
});

function line6(g, x0, y0, z0, x1, y1, z1, col, matKey) {
  let cx = Math.round(x0);
  let cy = Math.round(y0);
  let cz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);
  g.set(cx, cy, cz, col, matKey);
  while (cx !== tx || cy !== ty || cz !== tz) {
    const dx = Math.abs(tx - cx);
    const dy = Math.abs(ty - cy);
    const dz = Math.abs(tz - cz);
    if (dx >= dy && dx >= dz) cx += tx > cx ? 1 : -1;
    else if (dy >= dx && dy >= dz) cy += ty > cy ? 1 : -1;
    else cz += tz > cz ? 1 : -1;
    g.set(cx, cy, cz, col, matKey);
  }
}

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return Math.abs(r) < 1e-6 ? 0 : r;
}

export const REGATTA_BLUEPRINTS = Object.freeze({
  c4_pi_bld_canoehouse_outrigger_boathall: Object.freeze({
    voxelSizeMeters: 0.1,
    yMinMeters: -2.4,
    gridDims: Object.freeze([68, 74, 62]),
    declaredPrimitives: 64,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_bld_basalt_tidal_pearl_workshop: Object.freeze({
    voxelSizeMeters: 0.1,
    yMinMeters: -2.4,
    gridDims: Object.freeze([60, 90, 42]),
    declaredPrimitives: 68,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_furn_mother_of_pearl_inlay_bench: Object.freeze({
    voxelSizeMeters: 0.032,
    yMinMeters: 0,
    gridDims: Object.freeze([48, 39, 22]),
    declaredPrimitives: 38,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_furn_giant_clam_pearl_lamp_pedestal: Object.freeze({
    voxelSizeMeters: 0.032,
    yMinMeters: 0,
    gridDims: Object.freeze([24, 36, 20]),
    declaredPrimitives: 36,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
      REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE,
    ]),
    emissiveKeys: Object.freeze([REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE]),
  }),
  c4_pi_garment_pandanus_woven_sarong_skirt: Object.freeze({
    voxelSizeMeters: 0.024,
    yMinMeters: 0,
    gridDims: Object.freeze([20, 30, 14]),
    declaredPrimitives: 32,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_garment_turtle_carapace_navigator_cape: Object.freeze({
    voxelSizeMeters: 0.024,
    yMinMeters: 0,
    gridDims: Object.freeze([28, 25, 14]),
    declaredPrimitives: 34,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_wep_coral_pronged_reef_trident: Object.freeze({
    voxelSizeMeters: 0.02,
    yMinMeters: 0,
    gridDims: Object.freeze([16, 75, 6]),
    declaredPrimitives: 36,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_inst_sharkskin_pahu_festival_drum: Object.freeze({
    voxelSizeMeters: 0.025,
    yMinMeters: 0,
    gridDims: Object.freeze([16, 25, 16]),
    declaredPrimitives: 36,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
      REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_dish_citrus_marinated_tuna_giant_shell: Object.freeze({
    voxelSizeMeters: 0.015,
    yMinMeters: 0,
    gridDims: Object.freeze([28, 12, 22]),
    declaredPrimitives: 28,
    materialKeys: Object.freeze([REGATTA_MATERIAL_KEYS.ISLAND_FEAST_PLATTER]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_dish_taro_coconut_pudding_pandanus_tray: Object.freeze({
    voxelSizeMeters: 0.015,
    yMinMeters: 0,
    gridDims: Object.freeze([24, 12, 20]),
    declaredPrimitives: 28,
    materialKeys: Object.freeze([REGATTA_MATERIAL_KEYS.ISLAND_FEAST_PLATTER]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_vessel_twin_hull_voyaging_catamaran: Object.freeze({
    voxelSizeMeters: 0.034,
    yMinMeters: -0.85,
    gridDims: Object.freeze([120, 145, 240]),
    declaredPrimitives: 58,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.DRIFTWOOD_KOA_TIMBER,
      REGATTA_MATERIAL_KEYS.PANDANUS_FIBER_WEAVE,
    ]),
    emissiveKeys: Object.freeze([]),
  }),
  c4_pi_island_geothermal_lagoon_turtle_cove: Object.freeze({
    voxelSizeMeters: 0.034,
    yMinMeters: -2.2,
    gridDims: Object.freeze([130, 140, 130]),
    declaredPrimitives: 54,
    materialKeys: Object.freeze([
      REGATTA_MATERIAL_KEYS.BASALT_CORAL_MASONRY,
      REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE,
    ]),
    emissiveKeys: Object.freeze([REGATTA_MATERIAL_KEYS.PEARL_LAGOON_EMISSIVE]),
  }),
});

function sculptRegattaAsset(g, id, bp) {
  const [m0, m1] = bp.materialKeys;

  if (id === 'c4_pi_bld_canoehouse_outrigger_boathall') {
    const basaltDark = 0x343842;
    const basaltMid = 0x484e5c;
    const coralWhite = 0xe4decb;
    const coralWarm = 0xcfc5ad;
    const tidalMoss = 0x3b6952;
    const koaDark = 0x523924;
    const koaMid = 0x755438;
    const thatchGold = 0x9c7b4c;
    const thatchShade = 0x7d6038;
    const pearlShell = 0xf0f7f4;
    const regattaTeal = 0x2e7d87;

    g.box(4, 0, 26, 63, 23, 53, (_x, y) => (y >= 16 && y <= 18 ? tidalMoss : (y >= 21 ? coralWarm : basaltDark)), m0);
    g.box(16, 0, 2, 51, 23, 26, (_x, y) => (y >= 16 && y <= 18 ? tidalMoss : (y >= 21 ? coralWarm : basaltDark)), m0);
    for (const [bx, bz] of [[4, 26], [60, 26], [4, 50], [60, 50], [16, 2], [48, 2]]) {
      g.box(bx, 0, bz, bx + 3, 24, bz + 3, coralWhite, m0);
    }
    for (let s = 0; s < 8; s += 1) {
      const topY = 23 - s * 2;
      g.box(22, 0, 53 + s, 45, topY, 53 + s, s % 2 === 0 ? koaDark : coralWarm, m0);
    }
    g.box(6, 23, 28, 61, 23, 51, basaltMid, m0);
    g.box(18, 23, 4, 49, 23, 28, basaltMid, m0);

    for (const wx of [6, 59]) {
      g.box(wx, 24, 28, wx + 2, 51, 50, (_x, y) => (y <= 27 ? basaltMid : coralWhite), m0);
      g.clearBox(wx, 32, 34, wx + 2, 43, 44);
      g.box(wx, 31, 33, wx + 2, 32, 45, koaDark, m1);
      for (let ly = 34; ly <= 42; ly += 3) {
        g.box(wx + 1, ly, 34, wx + 1, ly, 44, koaMid, m1);
      }
    }
    g.box(6, 24, 27, 19, 51, 29, coralWarm, m0);
    g.box(48, 24, 27, 61, 51, 29, coralWarm, m0);
    g.box(6, 24, 49, 23, 51, 51, (_x, y) => (y <= 27 ? basaltMid : coralWhite), m0);
    g.box(44, 24, 49, 61, 51, 51, (_x, y) => (y <= 27 ? basaltMid : coralWhite), m0);
    g.box(22, 24, 49, 23, 51, 52, koaDark, m1);
    g.box(44, 24, 49, 45, 51, 52, koaDark, m1);
    g.box(22, 50, 49, 45, 52, 52, koaMid, m1);
    g.box(12, 29, 52, 19, 40, 52, koaDark, m1);
    g.box(13, 31, 52, 18, 38, 52, pearlShell, m0);
    g.box(50, 24, 52, 51, 44, 52, koaMid, m1);
    g.box(49, 39, 52, 52, 45, 52, regattaTeal, m1);

    for (const nx of [18, 47]) {
      g.box(nx, 24, 4, nx + 2, 55, 27, (_x, y) => (y <= 28 ? basaltMid : coralWarm), m0);
      g.clearBox(nx, 34, 11, nx + 2, 45, 20);
      g.box(nx, 33, 10, nx + 2, 34, 21, koaDark, m1);
      for (let ly = 36; ly <= 44; ly += 3) {
        g.box(nx + 1, ly, 11, nx + 1, ly, 20, koaMid, m1);
      }
    }
    g.box(20, 24, 4, 47, 55, 6, coralWhite, m0);

    g.box(28, 24, 14, 39, 27, 16, koaDark, m1);
    g.box(28, 24, 32, 39, 27, 34, koaDark, m1);
    g.box(31, 27, 10, 36, 31, 40, (_x, y) => (y === 30 ? regattaTeal : koaMid), m1);
    g.box(25, 26, 16, 26, 28, 34, pearlShell, m0);
    g.box(26, 28, 19, 31, 28, 20, koaDark, m1);
    g.box(26, 28, 30, 31, 28, 31, koaDark, m1);

    for (let r = 0; r <= 12; r += 1) {
      const z0 = 26 + r;
      const z1 = 53 - r;
      if (z0 > z1) break;
      const col = r % 3 === 0 ? thatchShade : thatchGold;
      g.box(2, 51 + r, z0, 65, 52 + r, z1, col, m1);
    }
    g.box(1, 63, 39, 66, 65, 40, koaDark, m1);
    for (let rx = 4; rx <= 63; rx += 5) {
      g.box(rx, 50, 54, rx + 1, 51, 55, koaDark, m1);
    }

    for (let r = 0; r <= 15; r += 1) {
      const x0 = 14 + r;
      const x1 = 53 - r;
      if (x0 > x1) break;
      const col = r % 3 === 0 ? thatchShade : thatchGold;
      g.box(x0, 55 + r, 3, x1, 56 + r, 42, col, m1);
    }
    g.box(32, 70, 2, 35, 72, 46, koaDark, m1);
    g.box(32, 72, 43, 35, 73, 49, pearlShell, m0);
    g.box(32, 72, 1, 35, 73, 5, pearlShell, m0);
    g.box(29, 53, 52, 38, 59, 53, (vx, vy) =>
      (vx >= 32 && vx <= 35 && vy >= 55 && vy <= 57) ? regattaTeal : pearlShell
    , m0);
    return;
  }

  if (id === 'c4_pi_bld_basalt_tidal_pearl_workshop') {
    const basaltDark = 0x353942;
    const basaltStone = 0x4a505e;
    const coralStone = 0xded8c8;
    const tidalMoss = 0x3a6b54;
    const koaDark = 0x4f3622;
    const koaMid = 0x7a573a;
    const koaLight = 0x99714d;
    const thatchGold = 0x997848;
    const thatchShade = 0x785c35;
    const pearlInlay = 0xe8f7f3;
    const lagoonAqua = 0x4ecdc4;

    g.box(2, 0, 2, 55, 23, 39, (_x, y) => (y >= 15 && y <= 17 ? tidalMoss : (y >= 21 ? coralStone : basaltDark)), m0);
    for (const [qx, qz] of [[2, 2], [52, 2], [2, 36], [52, 36]]) {
      g.box(qx, 0, qz, qx + 3, 24, qz + 3, coralStone, m0);
    }

    g.box(6, 24, 5, 45, 51, 7, basaltStone, m0);
    g.box(6, 24, 7, 8, 51, 35, basaltStone, m0);
    g.box(43, 24, 7, 45, 51, 35, basaltStone, m0);
    g.box(8, 24, 33, 17, 51, 35, coralStone, m0);
    g.box(34, 24, 33, 43, 51, 35, coralStone, m0);
    g.box(17, 48, 33, 34, 51, 35, coralStone, m0);
    g.box(17, 24, 33, 18, 48, 36, koaDark, m1);
    g.box(33, 24, 33, 34, 48, 36, koaDark, m1);
    g.clearBox(6, 33, 15, 8, 43, 25);
    g.box(5, 32, 14, 8, 33, 26, coralStone, m0);
    g.box(12, 24, 12, 25, 30, 18, coralStone, m0);
    g.box(14, 29, 13, 23, 30, 17, lagoonAqua, m0);
    g.box(29, 24, 18, 40, 32, 23, koaMid, m1);
    g.box(31, 33, 19, 38, 33, 22, pearlInlay, m0);

    for (let st = 0; st < 14; st += 1) {
      const sy = 24 + st * 2;
      const sz = 33 - st * 2;
      g.box(46, 24, sz - 1, 53, sy + 1, sz, st % 2 === 0 ? coralStone : basaltStone, m0);
      g.box(53, sy + 1, sz - 1, 53, sy + 6, sz, koaDark, m1);
    }

    for (let cx = 5; cx <= 46; cx += 8) {
      g.box(cx, 48, 35, cx + 2, 51, 38, koaDark, m1);
      g.box(cx, 48, 2, cx + 2, 51, 5, koaDark, m1);
    }
    g.box(3, 52, 2, 54, 54, 38, koaDark, m1);
    g.box(3, 55, 3, 49, 75, 5, koaMid, m1);
    g.box(3, 55, 5, 5, 75, 37, koaMid, m1);
    g.box(47, 55, 5, 49, 75, 35, koaMid, m1);
    g.box(5, 55, 35, 47, 75, 37, (vx, vy) =>
      ((vx === 5 || vx === 17 || vx === 34 || vx === 46) || vy === 55 || vy === 75) ? koaDark : koaLight
    , m1);
    g.clearBox(19, 60, 35, 32, 70, 37);
    g.box(25, 60, 36, 26, 70, 36, koaDark, m1);
    g.box(19, 65, 36, 32, 65, 36, koaDark, m1);
    g.box(18, 58, 37, 33, 59, 39, koaDark, m1);
    g.box(20, 60, 38, 31, 60, 38, pearlInlay, m0);
    g.box(21, 47, 39, 30, 52, 39, pearlInlay, m0);
    g.box(23, 49, 39, 28, 50, 39, lagoonAqua, m0);

    for (let r = 0; r <= 13; r += 1) {
      const z0 = 1 + Math.floor(r * 1.4);
      const z1 = 40 - Math.floor(r * 1.4);
      if (z0 > z1) break;
      const col = r % 3 === 0 ? thatchShade : thatchGold;
      g.box(1, 75 + r, z0, 51, 75 + r, z1, col, m1);
    }
    g.box(0, 88, 19, 52, 89, 22, pearlInlay, m0);
    return;
  }

  if (id === 'c4_pi_furn_mother_of_pearl_inlay_bench') {
    // 0.032m resolution (48 x 39 x 22 -> ~1.47m x 1.248m x 0.64m), clean zones (~2,300v <= 4,800v)
    const koaDark = 0x4f3522;
    const koaMid = 0x734f34;
    const koaTop = 0x8f6443;
    const basalt = 0x3b3f4a;
    const pearl = 0xe6f5f0;
    const aquaShell = 0x7fd8cc;
    const obsidian = 0x232630;
    const brass = 0xd4a446;

    for (const lx of [3, 40]) {
      g.box(lx, 0, 2, lx + 4, 3, 19, basalt, m0);
      g.box(lx + 1, 3, 3, lx + 3, 25, 6, koaDark, m0);
      g.box(lx + 1, 3, 15, lx + 3, 25, 18, koaDark, m0);
      g.box(lx + 1, 8, 6, lx + 3, 10, 15, koaMid, m0);
    }
    g.box(7, 8, 5, 40, 9, 16, koaMid, m0);
    line6(g, 7, 17, 10, 13, 24, 10, koaDark, m0);
    line6(g, 40, 17, 10, 34, 24, 10, koaDark, m0);
    g.box(12, 10, 8, 19, 12, 13, pearl, m1);
    g.box(23, 10, 8, 29, 12, 13, aquaShell, m1);

    // Twin drawers with brass pulls + chamfered workbench slab
    g.box(7, 20, 4, 40, 25, 17, koaDark, m0);
    g.box(9, 21, 18, 22, 24, 18, koaMid, m0);
    g.box(25, 21, 18, 38, 24, 18, koaMid, m0);
    g.box(14, 22, 19, 17, 23, 19, brass, m1);
    g.box(30, 22, 19, 33, 23, 19, brass, m1);
    g.box(1, 26, 1, 46, 28, 20, (vx, vy, vz) =>
      (vy === 28 && vx >= 3 && vx <= 44 && vz >= 3 && vz <= 18) ? koaTop : koaDark
    , m0);

    // Tool backboard rack (y = 29..38) + racked obsidian micro-chisels
    g.box(2, 29, 1, 45, 36, 3, koaDark, m0);
    g.box(10, 37, 1, 37, 38, 4, koaMid, m0);
    for (const tx of [12, 19, 26, 33]) {
      g.box(tx, 31, 4, tx + 1, 35, 4, tx % 2 === 0 ? obsidian : brass, m1);
    }

    // Tabletop coral-sand water stone bowl, pearl inlay board & obsidian vise
    g.box(6, 29, 8, 12, 31, 14, basalt, m1);
    g.box(7, 31, 9, 11, 31, 13, aquaShell, m1);
    g.box(16, 29, 7, 31, 29, 16, pearl, m1);
    g.box(20, 29, 10, 27, 30, 13, aquaShell, m1);
    g.box(35, 29, 8, 42, 32, 14, obsidian, m1);
    g.box(37, 33, 10, 40, 33, 12, brass, m1);
    return;
  }

  if (id === 'c4_pi_furn_giant_clam_pearl_lamp_pedestal') {
    // 0.032m resolution (24 x 36 x 20 -> ~0.64m x 1.152m x 0.54m), clean fan ribs (~1,900v <= 4,800v)
    const basaltDark = 0x2f343d;
    const basaltMid = 0x454b57;
    const coralTrim = 0xd6cfc0;
    const clamShell = 0xf2ede2;
    const clamFlute = 0xd8d0bf;
    const pearlCore = 0xfef3c7;
    const pearlAura = 0x8ef5e4;

    g.box(3, 0, 3, 20, 2, 16, basaltDark, m0);
    g.box(5, 3, 4, 18, 5, 15, coralTrim, m0);
    g.box(7, 6, 6, 16, 14, 13, (_x, vy) => (vy === 10 ? coralTrim : basaltMid), m0);
    g.box(5, 15, 5, 18, 17, 14, basaltDark, m0);

    // Fluted lower giant-clam shell valve bowl (y = 18..23)
    g.box(4, 18, 4, 19, 19, 15, clamShell, m0);
    g.box(2, 20, 3, 21, 22, 16, (vx) => (Math.floor(vx / 3) % 2 === 0 ? clamShell : clamFlute), m0);
    g.clearBox(5, 20, 6, 18, 22, 14);

    // Luminous night pearl resting on aqua coral cushion (y = 20..27)
    g.box(8, 20, 8, 15, 21, 12, pearlAura, m1);
    g.ellipsoid(11.5, 24, 10, 2.8, 2.8, 2.6, (_x, y) => (y >= 25 ? pearlCore : pearlAura), m1);

    // Arched upper giant-clam reflector canopy valve hinged at rear (y = 22..35 -> 1.152m)
    for (let sy = 22; sy <= 35; sy += 1) {
      const step = Math.floor((sy - 22) / 3);
      const halfW = Math.max(4, 9 - step);
      const zBack = 3 + step;
      const zFront = sy >= 33 ? zBack + 4 : zBack + 2;
      g.box(12 - halfW, sy, zBack, 11 + halfW, sy, zFront, (vx) =>
        (Math.floor(vx / 3) % 2 === 0 ? clamShell : clamFlute)
      , m0);
    }
    return;
  }

  if (id === 'c4_pi_garment_pandanus_woven_sarong_skirt') {
    // 0.024m resolution (20 x 30 x 14 -> 0.43m x 0.72m x 0.29m) — 1-voxel thin hollow woven wrap!
    const coralOchre = 0xc46b45;
    const sandGold = 0xdcc799;
    const waveTeal = 0x35626b;
    const clamBuckle = 0xf0faf7;
    const pandanDark = 0x8a482c;

    // Three clean stepped hollow 1-voxel thin sarong tiers (0 noise, hollow leg interior!)
    const tiers = [
      [0, 11, 2, 17, 2, 11],
      [11, 22, 3, 16, 3, 10],
      [22, 29, 4, 15, 3, 10],
    ];
    for (const [y0, y1, x0, x1, z0, z1] of tiers) {
      g.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
        const onShell = vx === x0 || vx === x1 || vz === z0 || vz === z1;
        if (!onShell) return 0; // hollow 1-voxel thin garment sheet!
        // Side-front leg stride slit at lower tier
        if (vy < 10 && vx >= 12 && vx <= 13 && vz === z1) return 0;
        if (vy >= 26) return vy === 28 ? pandanDark : sandGold;
        if (vy >= 3 && vy <= 5) return waveTeal;
        if (vy === 15 || vy === 16) return sandGold;
        return coralOchre;
      }, m0);
    }
    // Bridge horizontal 1-voxel step ledges between tier 0->1 and tier 1->2 so 6-BFS = 0 floating!
    g.box(2, 11, 2, 17, 11, 11, (vx, _y, vz) => {
      const onOuter = vx === 2 || vx === 17 || vz === 2 || vz === 11;
      const onInner = vx === 3 || vx === 16 || vz === 3 || vz === 10;
      return (onOuter || onInner) ? coralOchre : 0;
    }, m0);
    g.box(3, 22, 3, 16, 22, 10, (vx, _y, vz) => {
      const onOuter = vx === 3 || vx === 16 || vz === 3 || vz === 10;
      const onInner = vx === 4 || vx === 15;
      return (onOuter || onInner) ? sandGold : 0;
    }, m0);

    // Vertical pandanus pleat folds & carved giant-clam shell hip clasp
    for (const px of [5, 9, 14]) {
      g.box(px, 1, 11, px, 10, 11, sandGold, m0);
      g.box(px, 1, 2, px, 10, 2, sandGold, m0);
    }
    g.box(5, 25, 11, 8, 28, 11, clamBuckle, m1);
    g.set(6, 26, 11, waveTeal, m1);
    g.box(6, 12, 11, 7, 24, 11, (_vx, vy) => (vy <= 14 ? clamBuckle : waveTeal), m1);
    return;
  }

  if (id === 'c4_pi_garment_turtle_carapace_navigator_cape') {
    // 0.024m resolution (28 x 25 x 14 -> 0.62m x 0.60m x 0.29m) — 1-voxel thin curved mantle, 0 floating!
    const coirUmber = 0x5c4632;
    const coirLight = 0x7d6146;
    const verdigris = 0x3d665c;
    const scuteDark = 0x2b4740;
    const pearlClasp = 0xeaf7f2;

    // Monotonically grounded 1-voxel thin draping cape back-sheet (x = 3..24) curving forward over shoulders
    for (let y = 0; y < 25; y += 1) {
      const stepZ = Math.floor(y / 8); // 3 clean drape planes z = 2, 3, 4
      const zPlane = 2 + stepZ;
      for (let x = 3; x <= 24; x += 1) {
        const edgeDist = Math.min(x - 3, 24 - x);
        const wingZ = zPlane + (edgeDist <= 2 ? 2 - edgeDist : 0);
        let col = y <= 2 ? coirLight : coirUmber;
        let mk = m0;
        if (y >= 19) {
          col = verdigris;
        } else if (x >= 9 && x <= 18 && y >= 6 && y <= 17) {
          const border = (x === 9 || x === 18 || y === 6 || y === 17 || x === 13 || x === 14 || y === 11);
          col = border ? pearlClasp : scuteDark;
          mk = m1;
        }
        g.set(x, y, wingZ, col, mk);
        // Connect horizontal z-step transitions at y = 8 and y = 16
        if (y === 8 || y === 16) {
          g.set(x, y, wingZ - 1, col, mk);
        }
      }
    }
    // 1-voxel thin shoulder collar wrap curving forward to mother-of-pearl navigator clasp
    g.box(3, 20, 4, 7, 24, 9, (vx, vy, vz) => (vx === 3 || vy === 24 || vz === 9 ? verdigris : 0), m0);
    g.box(20, 20, 4, 24, 24, 9, (vx, vy, vz) => (vx === 24 || vy === 24 || vz === 9 ? verdigris : 0), m0);
    g.box(7, 21, 9, 20, 22, 9, pearlClasp, m1);
    g.box(13, 20, 9, 14, 23, 10, verdigris, m1);
    return;
  }

  if (id === 'c4_pi_wep_coral_pronged_reef_trident') {
    const ironwood = 0x69452c;
    const rattan = 0xc9b082;
    const whiteCoral = 0xeee9dd;
    const obsidian = 0x20242e;
    const obsidianEdge = 0x4b5568;
    const pearl = 0xdff7f2;

    g.box(7, 0, 2, 8, 5, 3, obsidian, m1);
    g.box(6, 5, 2, 9, 7, 3, whiteCoral, m1);
    g.box(7, 8, 2, 8, 52, 3, (_x, y) => ((y >= 18 && y <= 25) || (y >= 38 && y <= 45)) ? rattan : ironwood, m0);
    g.box(6, 21, 2, 9, 22, 3, rattan, m0);
    g.box(6, 48, 1, 9, 51, 4, rattan, m0);

    g.box(2, 52, 2, 13, 54, 3, whiteCoral, m1);
    g.box(6, 53, 1, 9, 56, 4, pearl, m1);
    g.box(1, 54, 2, 3, 56, 3, whiteCoral, m1);
    g.box(12, 54, 2, 14, 56, 3, whiteCoral, m1);

    g.box(7, 57, 2, 8, 74, 3, obsidian, m1);
    g.box(6, 59, 2, 9, 69, 2, (vx) => (vx === 6 || vx === 9 ? obsidianEdge : obsidian), m1);
    g.set(5, 62, 2, obsidianEdge, m1);
    g.set(10, 62, 2, obsidianEdge, m1);
    g.set(5, 67, 2, obsidianEdge, m1);
    g.set(10, 67, 2, obsidianEdge, m1);

    for (const [px, barbX] of [[2, 0], [13, 15]]) {
      g.box(px, 57, 2, px, 70, 3, obsidian, m1);
      g.box(px === 2 ? 1 : 13, 59, 2, px === 2 ? 2 : 14, 67, 2, obsidianEdge, m1);
      g.set(barbX, 63, 2, obsidianEdge, m1);
    }
    return;
  }

  if (id === 'c4_pi_inst_sharkskin_pahu_festival_drum') {
    // 0.025m resolution (16 x 25 x 16 -> 0.40m x 0.625m x 0.40m), clean octagonal openwork (~1,650v <= 3,000v)
    const breadfruit = 0x7d4e2d;
    const darkCarve = 0x4a2d19;
    const sharkskin = 0xe8e2d5;
    const sennitCord = 0xb89964;
    const pearlStud = 0xe6f7f3;

    const inOctagon = (vx, vz, r) => {
      const dx = Math.abs(vx - 7.5);
      const dz = Math.abs(vz - 7.5);
      return dx <= r && dz <= r && (dx + dz) <= r * 1.45;
    };

    // Carved octagonal foot collar (y = 0..2)
    g.box(2, 0, 2, 13, 2, 13, (vx, _y, vz) =>
      (inOctagon(vx, vz, 5.6) && !inOctagon(vx, vz, 3.4)) ? darkCarve : 0
    , m0);

    // Four carved sea-wave arch legs + waist collar (y = 3..9)
    g.box(2, 3, 2, 13, 9, 13, (vx, vy, vz) => {
      if (!inOctagon(vx, vz, 5.6) || inOctagon(vx, vz, 3.8)) return 0;
      if (vy >= 4 && vy <= 7 && ((vx >= 6 && vx <= 9) || (vz >= 6 && vz <= 9))) return 0; // 4 wave arch cutouts
      return vy === 9 ? darkCarve : breadfruit;
    }, m0);

    // Hollowed resonant breadfruit-wood kettle (y = 10..21) + 4 vertical sennit tension cords
    g.box(2, 10, 2, 13, 21, 13, (vx, _y, vz) =>
      (inOctagon(vx, vz, 5.8) && !inOctagon(vx, vz, 4.0)) ? breadfruit : 0
    , m0);
    for (const [cx, cz] of [[7, 1], [8, 14], [1, 7], [14, 8]]) {
      g.box(cx, 10, cz, cx, 21, cz, (_x, vy) => (vy === 15 ? pearlStud : sennitCord), m1);
    }

    // Braided lashing collar + taut sharkskin drumhead + resting wooden beater (y = 22..24 -> 0.625m exact!)
    g.box(1, 22, 1, 14, 23, 14, (vx, vy, vz) => {
      if (!inOctagon(vx, vz, 6.4)) return 0;
      if (!inOctagon(vx, vz, 5.2)) return sennitCord;
      return vy === 23 ? sharkskin : breadfruit;
    }, m1);
    g.box(4, 24, 7, 12, 24, 8, (vx) => (vx >= 10 ? sharkskin : darkCarve), m1);
    return;
  }

  if (id === 'c4_pi_dish_citrus_marinated_tuna_giant_shell') {
    // 0.015m resolution, SINGLE DRAW CALL (m0 only!), <= 2,200v, height = 12 * 0.015 = 0.18m!
    const clamWhite = 0xf2ede2;
    const clamRidge = 0xd8cfc0;
    const coconutCream = 0xfaf6eb;
    const tunaRuby = 0xc93438;
    const tunaMarbled = 0xe35d5b;
    const limeRind = 0x4d9e45;
    const limePulp = 0xd9eb65;
    const seaGrape = 0x2f855a;

    // Clean fluted giant-clam platter with 3 broad scalloped fan ridges & creamy coconut pool
    g.box(5, 0, 5, 22, 1, 16, clamRidge, m0);
    g.box(3, 1, 3, 24, 3, 18, (vx, vy, vz) => {
      const onRim = vx <= 4 || vx >= 23 || vz <= 4 || vz >= 17;
      if (onRim) return (Math.floor(vx / 4) % 2 === 0) ? clamWhite : clamRidge;
      return vy >= 2 ? coconutCream : clamWhite;
    }, m0);
    g.box(11, 2, 1, 16, 3, 3, clamRidge, m0); // clam hinge umbo at rear

    // Glossy ruby yellowfin tuna ceviche cubes stacked over coconut-cream pool (y = 4..11 -> 0.18m!)
    const cubes = [
      [7, 4, 7, 10, 7, 10, tunaRuby],
      [11, 4, 6, 14, 8, 9, tunaMarbled],
      [15, 4, 7, 18, 7, 10, tunaRuby],
      [9, 4, 11, 12, 8, 14, tunaMarbled],
      [13, 4, 11, 17, 7, 14, tunaRuby],
      [11, 8, 9, 15, 11, 12, tunaRuby],
    ];
    for (const [x0, y0, z0, x1, y1, z1, col] of cubes) {
      g.box(x0, y0, z0, x1, y1, z1, col, m0);
    }
    g.box(5, 4, 10, 7, 6, 13, (vx) => (vx === 5 ? limeRind : limePulp), m0);
    g.box(19, 4, 9, 21, 6, 12, (vx) => (vx === 21 ? limeRind : limePulp), m0);
    g.box(12, 11, 10, 13, 11, 11, coconutCream, m0);
    g.box(8, 7, 8, 9, 8, 9, seaGrape, m0);
    g.box(16, 7, 12, 18, 8, 13, seaGrape, m0);
    return;
  }

  if (id === 'c4_pi_dish_taro_coconut_pudding_pandanus_tray') {
    const pandanDark = 0x3b6e38;
    const pandanLight = 0x5c9452;
    const bananaLeaf = 0x7ab356;
    const taroPurple = 0x8a5ca6;
    const coconutSnow = 0xf7f4eb;
    const toastedGold = 0xd99b38;

    g.box(2, 0, 2, 21, 1, 17, pandanDark, m0);
    g.box(1, 1, 1, 22, 3, 18, (vx, vy, vz) => {
      const onRim = vx <= 2 || vx >= 21 || vz <= 2 || vz >= 17;
      if (onRim) return ((vx + vz) % 4 < 2) ? pandanLight : pandanDark;
      return vy === 2 ? bananaLeaf : 0;
    }, m0);

    const blocks = [
      [4, 3, 4, 10, 7, 9],
      [13, 3, 4, 19, 7, 9],
      [4, 3, 10, 10, 7, 15],
      [13, 3, 10, 19, 7, 15],
      [8, 7, 7, 15, 11, 12],
    ];
    for (const [x0, y0, z0, x1, y1, z1] of blocks) {
      g.box(x0, y0, z0, x1, y1, z1, (_vx, vy) =>
        ((vy - y0) % 2 === 0) ? taroPurple : coconutSnow
      , m0);
    }
    g.box(10, 11, 8, 13, 11, 11, toastedGold, m0);
    g.set(11, 11, 9, pandanLight, m0);
    return;
  }

  if (id === 'c4_pi_vessel_twin_hull_voyaging_catamaran') {
    // 0.034m resolution (<= 0.034m! 120 x 145 x 240), clean planked hull strakes (~3,600v <= 6,000v!)
    const koaHull = 0x734e32;
    const koaKeel = 0x452f1e;
    const deckPlank = 0x966b46;
    const thatch = 0xa3824e;
    const sailCream = 0xebe0c2;
    const sailStripe = 0xc26642;
    const regattaTeal = 0x2f6b75;
    const coralWhite = 0xeee9dc;

    // 1. Twin streamlined deep-V koa hulls built from clean long planked strake sections (y=0 -> -0.85m!)
    for (const cx of [22, 97]) {
      // Submerged keel fin (y = 0..10 -> -0.85m..-0.51m)
      g.box(cx - 2, 0, 36, cx + 2, 10, 204, koaKeel, m0);
      // Lower bilge strake (y = 10..24)
      g.box(cx - 5, 10, 26, cx + 5, 24, 214, koaKeel, m0);
      // Main topside hull body + tapered fore & aft stems (y = 24..40)
      g.box(cx - 8, 24, 32, cx + 8, 39, 206, (_vx, vy) => (vy >= 37 ? coralWhite : koaHull), m0);
      g.box(cx - 5, 22, 18, cx + 5, 43, 32, koaHull, m0);
      g.box(cx - 5, 22, 206, cx + 5, 44, 220, koaHull, m0);
      // Upturned Polynesian prow & stern finials
      g.box(cx - 3, 30, 220, cx + 3, 52, 228, (_x, vy) => (vy >= 48 ? coralWhite : koaHull), m0);
      g.box(cx - 3, 30, 10, cx + 3, 48, 18, koaHull, m0);
      // Aft steering oar/rudder blade
      g.box(cx, 12, 4, cx + 1, 42, 12, koaKeel, m0);
    }

    // 2. Five lashed cross-beams + wide central bridge deck + thatched navigator cabin
    for (const bz of [52, 120, 188]) {
      g.box(16, 38, bz - 3, 103, 42, bz + 3, koaKeel, m0);
    }
    g.box(28, 42, 40, 91, 44, 198, (vx) => (vx === 28 || vx === 91 ? koaKeel : deckPlank), m0);
    g.box(28, 45, 40, 29, 49, 198, koaHull, m0);
    g.box(90, 45, 40, 91, 49, 198, koaHull, m0);
    // Twin-prow carved sea-turtle cross-beam totem
    g.box(22, 43, 210, 97, 46, 216, regattaTeal, m1);
    g.box(52, 46, 211, 67, 49, 218, coralWhite, m1);

    // Navigator thatched deckhouse amidships with doorway & window recesses
    g.box(46, 45, 98, 73, 57, 134, koaHull, m0);
    g.clearBox(55, 45, 132, 64, 54, 134);
    g.box(44, 58, 96, 75, 60, 136, thatch, m0);
    g.box(50, 61, 98, 69, 63, 134, thatch, m0);

    // 3. Foremast & Mainmast + 1-voxel thin billowed woven pandanus square sails
    g.box(58, 44, 165, 61, 132, 168, koaKeel, m0);
    g.box(58, 44, 73, 61, 144, 76, koaKeel, m0);
    g.box(34, 126, 168, 85, 128, 170, koaKeel, m0);
    g.box(34, 76, 168, 85, 78, 170, koaKeel, m0);
    g.box(36, 78, 170, 83, 126, 170, (_x, vy) => (vy >= 99 && vy <= 105 ? sailStripe : sailCream), m1);

    g.box(30, 138, 76, 89, 140, 78, koaKeel, m0);
    g.box(30, 82, 76, 89, 84, 78, koaKeel, m0);
    g.box(32, 84, 78, 87, 138, 78, (_x, vy) => (vy >= 107 && vy <= 114 ? sailStripe : (vy >= 134 ? regattaTeal : sailCream)), m1);
    return;
  }

  // Default / 12. c4_pi_island_geothermal_lagoon_turtle_cove (0.034m <= 0.034m, min.y = -2.2m)
  const basaltBed = 0x2f343e;
  const basaltCliff = 0x434957;
  const coralSand = 0xe3dac6;
  const mossTerrace = 0x45754e;
  const emeraldPool = 0x34d399;
  const hotSpringFoam = 0xa7f3d0;
  const pearlBeacon = 0xfef08a;
  const turtleShell = 0x3b6e52;

  g.box(8, 0, 8, 121, 16, 121, basaltBed, m0);
  g.box(22, 16, 44, 107, 18, 116, emeraldPool, m1);

  g.box(12, 16, 12, 117, 70, 44, (_x, y) => (y >= 67 ? mossTerrace : basaltCliff), m0);
  g.box(12, 16, 44, 32, 60, 106, (_x, y) => (y >= 57 ? mossTerrace : basaltCliff), m0);
  g.box(97, 16, 44, 117, 60, 106, (_x, y) => (y >= 57 ? mossTerrace : basaltCliff), m0);

  g.box(33, 18, 44, 96, 65, 62, coralSand, m0);
  for (const tx of [48, 76]) {
    g.ellipsoid(tx, 67, 54, 4.5, 2.2, 5.5, turtleShell, m0);
    g.box(tx - 1, 66, 60, tx + 1, 68, 62, mossTerrace, m0);
    g.box(tx - 6, 66, 53, tx + 6, 66, 55, mossTerrace, m0);
  }

  g.box(24, 70, 14, 105, 92, 38, (_x, y) => (y >= 90 ? mossTerrace : basaltCliff), m0);
  g.box(38, 92, 24, 91, 94, 36, emeraldPool, m1);
  g.box(57, 65, 38, 72, 93, 41, (vx) => (vx === 64 || vx === 65 ? hotSpringFoam : emeraldPool), m1);
  g.box(38, 93, 15, 91, 116, 28, (_x, y) => (y >= 114 ? coralSand : basaltBed), m0);

  g.box(54, 117, 17, 75, 122, 25, coralSand, m0);
  g.box(58, 123, 19, 71, 134, 23, basaltCliff, m0);
  g.box(60, 126, 23, 69, 132, 24, emeraldPool, m1);
  g.ellipsoid(64.5, 137, 21, 3.6, 3.2, 3.2, pearlBeacon, m1);
}

/* ============================================================================
 * Cached V2 Grid Baker, 6-BFS Verifier & Zero-Leak Visual Handle Builder
 * ========================================================================== */

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function isPlainMetricsObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required property "${label}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${REGATTA_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertCleanMetricsObject(obj, label, allowedKeys = null) {
  if (!isPlainMetricsObject(obj)) {
    throw new TypeError(`Expected plain object "${label}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "${label}" of ${REGATTA_PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DESCRIPTOR_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${REGATTA_PACK_ID} descriptorMetrics.json`);
    }
  }
}

function freezeMeasuredVec3(raw, label) {
  assertCleanMetricsObject(raw, label, DESCRIPTOR_METRICS_AXIS_KEYS);
  const out = {};
  for (let i = 0; i < DESCRIPTOR_METRICS_AXES.length; i += 1) {
    const axis = DESCRIPTOR_METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = normalizeZero(val);
  }
  return Object.freeze(out);
}

function readPositiveMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val <= 0) {
    throw new TypeError(`Invalid positive integer "${label}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
  }
  return val;
}

function buildDescriptorMetricsIndex(doc) {
  assertCleanMetricsObject(doc, '$', DESCRIPTOR_METRICS_TOP_KEYS);
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${REGATTA_PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== REGATTA_PACK_ID) {
    throw new Error(`Mismatched descriptorMetrics.json packId: expected "${REGATTA_PACK_ID}", got ${JSON.stringify(packId)}`);
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${REGATTA_PACK_ID} descriptorMetrics.json rows must be an array`);
  }

  const metricsById = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    assertCleanMetricsObject(row, rowPath, DESCRIPTOR_METRICS_ROW_KEYS);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at ${rowPath}.id in ${REGATTA_PACK_ID} descriptorMetrics.json`);
    }
    if (metricsById.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${REGATTA_PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${REGATTA_PACK_ID}: "${id}" after "${prevId}"`);
    }
    prevId = id;

    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !DESCRIPTOR_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
    }
    if (!Object.prototype.hasOwnProperty.call(REGATTA_BLUEPRINTS, id)) {
      throw new Error(`Unexpected descriptorMetrics.json row id "${id}" in ${REGATTA_PACK_ID}`);
    }
    const bp = REGATTA_BLUEPRINTS[id];

    const metrics = readOwnMetricsData(row, 'metrics', `${rowPath}.metrics`);
    assertCleanMetricsObject(metrics, `${rowPath}.metrics`);
    const rawBounds = readOwnMetricsData(metrics, 'bounds', `${rowPath}.metrics.bounds`);
    assertCleanMetricsObject(rawBounds, `${rowPath}.metrics.bounds`, DESCRIPTOR_METRICS_BOUNDS_KEYS);
    const min = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'min', `${rowPath}.metrics.bounds.min`),
      `${rowPath}.metrics.bounds.min`
    );
    const max = freezeMeasuredVec3(
      readOwnMetricsData(rawBounds, 'max', `${rowPath}.metrics.bounds.max`),
      `${rowPath}.metrics.bounds.max`
    );
    for (let j = 0; j < DESCRIPTOR_METRICS_AXES.length; j += 1) {
      const axis = DESCRIPTOR_METRICS_AXES[j];
      if (min[axis] > max[axis]) {
        throw new RangeError(`Inverted bounds for "${id}" on axis "${axis}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
      }
      if (min[axis] === max[axis]) {
        throw new RangeError(`Degenerate zero-span bounds for "${id}" on axis "${axis}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
      }
    }
    if (Math.abs(min.y - bp.yMinMeters) > DESCRIPTOR_METRICS_EPSILON) {
      throw new Error(
        `descriptorMetrics.json bounds.min.y mismatch for "${id}": stored=${min.y}, expected=${bp.yMinMeters}`
      );
    }

    const declaredVertices = readPositiveMetricsInt(
      metrics,
      'declaredVertices',
      `${rowPath}.metrics.declaredVertices`
    );
    const declaredPrimitives = readPositiveMetricsInt(
      metrics,
      'declaredPrimitives',
      `${rowPath}.metrics.declaredPrimitives`
    );
    const declaredDrawCalls = readPositiveMetricsInt(
      metrics,
      'declaredDrawCalls',
      `${rowPath}.metrics.declaredDrawCalls`
    );
    const voxelSizeMeters = readOwnMetricsData(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    if (typeof voxelSizeMeters !== 'number' || !Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
      throw new TypeError(`Invalid voxelSizeMeters for "${id}" in ${REGATTA_PACK_ID} descriptorMetrics.json`);
    }
    if (Math.abs(voxelSizeMeters - bp.voxelSizeMeters) > DESCRIPTOR_METRICS_EPSILON) {
      throw new Error(
        `descriptorMetrics.json voxelSizeMeters mismatch for "${id}": stored=${voxelSizeMeters}, expected=${bp.voxelSizeMeters}`
      );
    }
    if (declaredPrimitives !== bp.declaredPrimitives) {
      throw new Error(
        `descriptorMetrics.json declaredPrimitives mismatch for "${id}": stored=${declaredPrimitives}, expected=${bp.declaredPrimitives}`
      );
    }
    if (declaredDrawCalls !== bp.materialKeys.length) {
      throw new Error(
        `descriptorMetrics.json declaredDrawCalls mismatch for "${id}": stored=${declaredDrawCalls}, expected=${bp.materialKeys.length}`
      );
    }

    const lod0 = readOwnMetricsData(metrics, 'lod0', `${rowPath}.metrics.lod0`);
    assertCleanMetricsObject(lod0, `${rowPath}.metrics.lod0`);
    const lod0Vertices = readPositiveMetricsInt(lod0, 'vertexCount', `${rowPath}.metrics.lod0.vertexCount`);
    if (declaredVertices !== lod0Vertices) {
      throw new Error(
        `descriptorMetrics.json declaredVertices mismatch for "${id}": stored=${declaredVertices}, expected=${lod0Vertices}`
      );
    }

    metricsById.set(
      id,
      Object.freeze({
        voxelSizeMeters,
        declaredPrimitives,
        declaredVertices,
        declaredDrawCalls,
        bounds: Object.freeze({ min, max }),
      })
    );
  }

  const blueprintIds = Object.keys(REGATTA_BLUEPRINTS);
  for (let i = 0; i < blueprintIds.length; i += 1) {
    const bpId = blueprintIds[i];
    if (!metricsById.has(bpId)) {
      throw new Error(`Missing descriptorMetrics.json row for "${bpId}" in ${REGATTA_PACK_ID}`);
    }
  }
  return metricsById;
}

const DESCRIPTOR_METRICS_BY_ID = buildDescriptorMetricsIndex(DESCRIPTOR_METRICS);

const _bakedRegattaCache = new Map();

function getOrBakeRegattaAsset(id) {
  if (_bakedRegattaCache.has(id)) {
    return _bakedRegattaCache.get(id);
  }
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(REGATTA_BLUEPRINTS, id)) {
    throw new Error(`Unknown Regatta blueprint "${id}"`);
  }
  const bp = REGATTA_BLUEPRINTS[id];

  const grid = new VoxelCraftGrid(bp.gridDims[0], bp.gridDims[1], bp.gridDims[2], {
    voxelSizeMeters: bp.voxelSizeMeters,
    materialKeys: bp.materialKeys,
  });
  sculptRegattaAsset(grid, id, bp);

  const pruneRes = grid.pruneFloatingVoxels();
  const prunedCount = typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? 0);

  const craftHandle = buildCraftAssetHandle(id, grid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });
  try {
    const totalSolidAfter = craftHandle.stats.solidVoxels;
    const totalSolidBefore = totalSolidAfter + prunedCount;

    const yShift = bp.yMinMeters;
    const subMeshes = [];
    let minBuiltX = Infinity, minBuiltY = Infinity, minBuiltZ = Infinity;
    let maxBuiltX = -Infinity, maxBuiltY = -Infinity, maxBuiltZ = -Infinity;

    for (let i = 0; i < craftHandle.object3D.children.length; i += 1) {
      const child = craftHandle.object3D.children[i];
      const geo = child.geometry;
      const pos = new Float32Array(geo.attributes.position.array);
      const nrm = new Float32Array(geo.attributes.normal.array);
      const col = new Float32Array(geo.attributes.color.array);
      const idxSource = geo.index.array;
      const idx = pos.length / 3 > 65535 ? new Uint32Array(idxSource) : new Uint16Array(idxSource);

      for (let p = 0; p < pos.length; p += 3) {
        pos[p + 1] = Math.round((pos[p + 1] + yShift) * 100000) / 100000;
      }

      for (let t = 0; t < idx.length; t += 3) {
        const i0 = idx[t] * 3;
        const i1 = idx[t + 1] * 3;
        const i2 = idx[t + 2] * 3;
        const ux = pos[i1] - pos[i0], uy = pos[i1 + 1] - pos[i0 + 1], uz = pos[i1 + 2] - pos[i0 + 2];
        const vx = pos[i2] - pos[i0], vy = pos[i2 + 1] - pos[i0 + 1], vz = pos[i2 + 2] - pos[i0 + 2];
        const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
        if (cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2] < 0) {
          const tmp = idx[t + 1];
          idx[t + 1] = idx[t + 2];
          idx[t + 2] = tmp;
        }
      }

      let bMinX = Infinity, bMinY = Infinity, bMinZ = Infinity;
      let bMaxX = -Infinity, bMaxY = -Infinity, bMaxZ = -Infinity;
      for (let p = 0; p < pos.length; p += 3) {
        if (pos[p] < bMinX) bMinX = pos[p];
        if (pos[p + 1] < bMinY) bMinY = pos[p + 1];
        if (pos[p + 2] < bMinZ) bMinZ = pos[p + 2];
        if (pos[p] > bMaxX) bMaxX = pos[p];
        if (pos[p + 1] > bMaxY) bMaxY = pos[p + 1];
        if (pos[p + 2] > bMaxZ) bMaxZ = pos[p + 2];
      }
      if (bMinX < minBuiltX) minBuiltX = bMinX;
      if (bMinY < minBuiltY) minBuiltY = bMinY;
      if (bMinZ < minBuiltZ) minBuiltZ = bMinZ;
      if (bMaxX > maxBuiltX) maxBuiltX = bMaxX;
      if (bMaxY > maxBuiltY) maxBuiltY = bMaxY;
      if (bMaxZ > maxBuiltZ) maxBuiltZ = bMaxZ;

      const materialKey = child.material?.sharedMaterialKey || child.material?.name || bp.materialKeys[i] || bp.materialKeys[0];
      subMeshes.push({
        layerId: `v2_layer_${i}_${materialKey}`,
        materialKey,
        emissive: bp.emissiveKeys.includes(materialKey),
        pos,
        nrm,
        col,
        idx,
        vertexCount: pos.length / 3,
        quadCount: idx.length / 6,
        triangleCount: idx.length / 3,
        boundingBox: Object.freeze({
          min: Object.freeze({ x: round4(bMinX), y: round4(bMinY), z: round4(bMinZ) }),
          max: Object.freeze({ x: round4(bMaxX), y: round4(bMaxY), z: round4(bMaxZ) }),
        }),
      });
    }

    const baked = Object.freeze({
      id,
      voxelSizeMeters: bp.voxelSizeMeters,
      declaredPrimitives: bp.declaredPrimitives,
      vertexCount: craftHandle.stats.vertexCount,
      quadCount: craftHandle.stats.quadCount,
      triangleCount: craftHandle.stats.triangleCount,
      drawCallCount: subMeshes.length,
      distinctColorCount: craftHandle.stats.distinctColorCount,
      totalOccupiedVoxels: totalSolidBefore,
      visitedVoxels: totalSolidAfter,
      floatingVoxelCount: prunedCount,
      bounds: Object.freeze({
        min: Object.freeze({
          x: round4(minBuiltX),
          y: round4(minBuiltY),
          z: round4(minBuiltZ),
        }),
        max: Object.freeze({
          x: round4(maxBuiltX),
          y: round4(maxBuiltY),
          z: round4(maxBuiltZ),
        }),
      }),
      subMeshes: Object.freeze(subMeshes),
    });

    _bakedRegattaCache.set(id, baked);
    return baked;
  } finally {
    craftHandle.dispose();
  }
}

export function getRegattaBlueprintMetrics(id) {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(REGATTA_BLUEPRINTS, id)) {
    throw new Error(`Unknown Regatta blueprint "${id}"`);
  }
  const measured = DESCRIPTOR_METRICS_BY_ID.get(id);
  if (!measured) {
    throw new Error(`Missing descriptorMetrics.json row for "${id}" in ${REGATTA_PACK_ID}`);
  }
  return {
    voxelSizeMeters: measured.voxelSizeMeters,
    declaredPrimitives: measured.declaredPrimitives,
    declaredVertices: measured.declaredVertices,
    declaredDrawCalls: measured.declaredDrawCalls,
    bounds: measured.bounds,
  };
}

export function verifyRegattaZeroFloatingVoxels6Bfs(blueprintKey) {
  const b = getOrBakeRegattaAsset(blueprintKey);
  return Object.freeze({
    ok: b.floatingVoxelCount === 0 && b.visitedVoxels > 0,
    totalOccupiedVoxels: b.totalOccupiedVoxels,
    visitedVoxels: b.visitedVoxels,
    floatingVoxelCount: b.floatingVoxelCount,
  });
}

function createClonedBufferGeometry(geometryName, sm, declaredPrimitives) {
  const posArray = new Float32Array(sm.pos);
  const normArray = new Float32Array(sm.nrm);
  const colArray = new Float32Array(sm.col);
  const idxArray = sm.vertexCount > 65535 ? new Uint32Array(sm.idx) : new Uint16Array(sm.idx);

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: posArray, itemSize: 3, count: sm.vertexCount },
      normal: { array: normArray, itemSize: 3, count: sm.vertexCount },
      color: { array: colArray, itemSize: 3, count: sm.vertexCount },
    },
    index: { array: idxArray, itemSize: 1, count: idxArray.length },
    boundingBox: {
      min: { ...sm.boundingBox.min },
      max: { ...sm.boundingBox.max },
    },
    userData: {
      geometryMode: 'greedy_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: declaredPrimitives,
      greedyQuadCount: sm.quadCount,
      vertexCount: sm.vertexCount,
      triangleCount: sm.triangleCount,
    },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createOwnedRegattaMaterial(sm) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: sm.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${sm.materialKey}_${sm.layerId}`,
    sharedMaterialKey: sm.materialKey,
    vertexColors: true,
    roughness: sm.emissive ? 0.3 : 0.76,
    metalness: sm.materialKey === REGATTA_MATERIAL_KEYS.CLAM_PEARL_INLAY ? 0.3 : 0.06,
    emissiveHex: sm.emissive ? 0x34d399 : 0x000000,
    emissiveIntensity: sm.emissive ? 0.94 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function buildRegattaVisual(entry, ctx = {}) {
  const baked = getOrBakeRegattaAsset(entry.id);

  const rawScope = ctx && typeof ctx === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasTrackGeometry = Boolean(scope && typeof scope.trackGeometry === 'function');
  const hasTrackMaterial = Boolean(scope && typeof scope.trackMaterial === 'function');
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const seq = (_visualScopeSeq += 1);
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_greyharbor_south';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];
  let rootObject3D = null;
  let cancelScope = null;
  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
        const h = scopeHandles[i];
        if (h && !h.disposed && typeof h.release === 'function' && (!scope || !scope.disposed)) {
          h.release();
        }
      }
      scopeHandles.length = 0;

      for (let i = 0; i < ownedGeometries.length; i += 1) {
        if (!ownedGeometries[i].disposed) {
          ownedGeometries[i].dispose();
        }
      }
      for (let i = 0; i < ownedMaterials.length; i += 1) {
        if (!ownedMaterials[i].disposed) {
          ownedMaterials[i].dispose();
        }
      }
      ownedGeometries.length = 0;
      ownedMaterials.length = 0;
      if (rootObject3D) {
        rootObject3D.children = [];
      }
    }
  }

  let stats;
  try {
    for (let i = 0; i < baked.subMeshes.length; i += 1) {
      const sm = baked.subMeshes[i];
      const geometry = createClonedBufferGeometry(
        `${entry.iconRecipe.geometryId}_${sm.layerId}`,
        sm,
        baked.declaredPrimitives
      );
      ownedGeometries.push(geometry);

      if (scope && !scope.disposed) {
        const estimatedGpuBytes =
          sm.pos.byteLength + sm.nrm.byteLength + sm.col.byteLength + sm.idx.byteLength;
        if (hasTrackGeometry) {
          scopeHandles.push(
            scope.trackGeometry(geometry, {
              id: `${entry.id}_geo_${sm.layerId}_${seq}`,
              estimatedGpuBytes,
            })
          );
        } else if (hasRetain) {
          scopeHandles.push(
            scope.retain(geometry, {
              id: `${entry.id}_geo_${sm.layerId}_${seq}`,
              kind: 'geometry',
              estimatedGpuBytes,
            })
          );
        }
      }

      const sharedMat =
        ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
          ? ctx.sharedMaterials[sm.materialKey] || null
          : null;

      let material = sharedMat;
      if (!material) {
        material = createOwnedRegattaMaterial(sm);
        ownedMaterials.push(material);
        if (scope && !scope.disposed) {
          if (hasTrackMaterial) {
            scopeHandles.push(
              scope.trackMaterial(material, {
                id: `${entry.id}_mat_${sm.layerId}_${seq}`,
                estimatedGpuBytes: 256,
              })
            );
          } else if (hasRetain) {
            scopeHandles.push(
              scope.retain(material, {
                id: `${entry.id}_mat_${sm.layerId}_${seq}`,
                kind: 'material',
                estimatedGpuBytes: 256,
              })
            );
          }
        }
      }

      meshChildren.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${entry.id}_${sm.layerId}`,
        castShadow: true,
        receiveShadow: true,
        position: { x: 0, y: 0, z: 0 },
        geometry,
        material,
        userData: {
          layerId: sm.layerId,
          emissive: sm.emissive,
        },
      });
    }

    stats = Object.freeze({
      primitiveCount: baked.declaredPrimitives,
      greedyQuadCount: baked.quadCount,
      vertexCount: baked.vertexCount,
      triangleCount: baked.triangleCount,
      drawCallCount: meshChildren.length,
      voxelSizeMeters: baked.voxelSizeMeters,
      distinctColorCount: baked.distinctColorCount,
      hasBakedAO: true,
    });

    rootObject3D = {
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: entry.id,
      craftTier: 'v2_sculpted',
      position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
      up: { x: 0, y: 1, z: 0 },
      bounds: {
        min: { ...entry.bounds.min },
        max: { ...entry.bounds.max },
      },
      children: meshChildren,
      stats,
      userData: {
        assetId: entry.id,
        category: entry.category,
        baseClass: entry.baseClass,
        polityId,
        prosperityState,
        variantSeed,
        craftTier: 'v2_sculpted',
        hasBakedAO: true,
        attachmentProfile: entry.attachmentProfile || null,
        stats,
      },
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !handleDisposed) {
        cancelScope = unsub;
      }
    } else if (hasTrackDisposable) {
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `visual_${entry.id}_${seq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !handleDisposed) {
        cancelScope = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    object3D: rootObject3D,
    bounds: baked.bounds,
    stats,
    get disposed() {
      return handleDisposed;
    },
    isDisposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
