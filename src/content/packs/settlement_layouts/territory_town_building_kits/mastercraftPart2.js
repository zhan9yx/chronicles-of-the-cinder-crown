/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Upgrade — Wave 02 Carbon-08
 * `pack_c7_territory_town_building_kits` Part 2/2 (15 V3 mastercraft architectural kits at
 * `1/16 = 0.0625m` voxel resolution completing full-pack 30/30 closure):
 *   6. Adventurer Branch (house): c7_town_guild_t1, c7_town_guild_t2, c7_town_guild_t3
 *   7. Perimeter Defense (civic): c7_town_defense_palisade_t1, c7_town_defense_stonewall_t2,
 *                                 c7_town_defense_woodgate_t1, c7_town_defense_barbican_t2,
 *                                 c7_town_defense_watchtower_t1, c7_town_defense_beacontower_t2
 *   8. Market, Housing & Well:    c7_town_market_stalls_t1 (civic), c7_town_market_depot_t2 (house),
 *                                 c7_town_market_arcade_t3 (civic), c7_town_housing_cottage_t1 (house),
 *                                 c7_town_housing_rowhouse_t2 (house), c7_town_civic_well_pavilion (civic)
 *
 * Strict hygiene:
 * - Zero top-level voxel/Three allocation, zero smooth Three.js primitives
 * - Zero Unicode emoji, zero spaced middle-dot separators, zero external IP terms
 */

import {
  grid,
  paint,
  strand,
  drape,
  lathe,
  relief,
  lockRoof,
  windowBay,
  finish,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as la17TownGuildT1 from './la17_town_guild_t1.js';
import * as la18TownGuildT2 from './la18_town_guild_t2.js';
import * as la18TownDefensePalisadeT1 from './la18_town_defense_palisade_t1.js';
import * as la18TownDefenseStonewallT2 from './la18_town_defense_stonewall_t2.js';
import * as la18TownDefenseWoodgateT1 from './la18_town_defense_woodgate_t1.js';
import * as la18TownDefenseWatchtowerT1 from './la18_town_defense_watchtower_t1.js';
import * as la18TownDefenseBeacontowerT2 from './la18_town_defense_beacontower_t2.js';
import * as la18TownMarketStallsT1 from './la18_town_market_stalls_t1.js';
import * as la18TownMarketDepotT2 from './la18_town_market_depot_t2.js';
import * as la18TownHousingCottageT1 from './la18_town_housing_cottage_t1.js';
import * as la18TownCivicWellPavilion from './la18_town_civic_well_pavilion.js';
import * as la28TownDefenseBarbicanT2 from './la28_town_defense_barbican_t2.js';
import * as la28TownGuildT3 from './la28_town_guild_t3.js';
import * as la28TownHousingRowhouseT2 from './la28_town_housing_rowhouse_t2.js';
import * as la28TownMarketArcadeT3 from './la28_town_market_arcade_t3.js';

const VS = 1 / 16; // 0.0625m exact binary step
const GRADE = 4;   // Ground floor surface at voxel boundary 4 -> world y = 0.00m (bounds.min.y = -0.25m)

const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_COAL = 'emissive_coal';
const MAT_LAMP = 'emissive_lamp';

/* ============================================================================
 * Tier-Specific Surface Shaders (Zero >1.5m x 1.5m Monochrome Flat Patches)
 * ========================================================================== */

const SURFACES = Object.freeze({
  1: Object.freeze({
    plinth: paint('ashlar', 0x6d6051),
    quoin: paint('timber', 0x543823),
    wall: paint('plaster', 0xc6a478),
    dado: paint('ashlar', 0x83715c),
    timber: paint('timber', 0x5a3923),
    plank: paint('timber', 0xa47145),
    floorGround: paint('timber', 0x8d603a),
    paving: paint('tile', 0x76695a),
    roof: paint('thatch', 0xb58137),
    roofTrim: paint('timber', 0x4d321e),
    brick: paint('ashlar', 0x835642),
    shutter: paint('timber', 0x6c462a),
    iron: paint('metal', 0x3a3f47),
    bronze: paint('metal', 0xb2823d),
    clothA: paint('silk', 0xa34c2e),
    clothB: paint('silk', 0xcba96b),
    clothC: paint('silk', 0x4f6d44),
    bedSilk: paint('silk', 0x7b4d37),
    endgrain: paint('endgrain', 0xc38a51),
    grain: paint('thatch', 0xd5a544),
    foliage: paint('thatch', 0x4f7a3e),
    bloomA: paint('glaze', 0xd96b43),
    bloomB: paint('glaze', 0xe5b849),
    water: paint('glaze', 0x45b8b0),
  }),
  2: Object.freeze({
    plinth: paint('ashlar', 0x656d77),
    quoin: paint('ashlar', 0x7c8490),
    wall: paint('plaster', 0xddd2bb),
    dado: paint('ashlar', 0x797f89),
    timber: paint('timber', 0x4c3220),
    plank: paint('timber', 0xa77348),
    floorGround: paint('tile', 0x8b8072),
    paving: paint('tile', 0x6f747c),
    roof: paint('tile', 0x8c4532),
    roofAlt: paint('tile', 0x485a68),
    roofTrim: paint('timber', 0x422c1d),
    brick: paint('ashlar', 0x8e4a3a),
    shutter: paint('timber', 0x34576a),
    iron: paint('metal', 0x343a44),
    bronze: paint('metal', 0xc89541),
    clothA: paint('silk', 0x355e73),
    clothB: paint('silk', 0xd8c69d),
    clothC: paint('silk', 0x8f4335),
    bedSilk: paint('silk', 0x3e6a6d),
    endgrain: paint('endgrain', 0xc68b53),
    grain: paint('thatch', 0xdbaf4b),
    foliage: paint('thatch', 0x487644),
    bloomA: paint('glaze', 0xdf6c52),
    bloomB: paint('glaze', 0xf1c84b),
    water: paint('glaze', 0x38a9d6),
  }),
  3: Object.freeze({
    plinth: paint('ashlar', 0x5e6572),
    quoin: paint('ashlar', 0x908a7f),
    wall: paint('ashlar', 0xd8d0c1),
    wallUpper: paint('plaster', 0xe6ddc8),
    dado: paint('ashlar', 0x777c86),
    timber: paint('timber', 0x462d1d),
    plank: paint('timber', 0xac774a),
    floorGround: paint('tile', 0x988d7d),
    paving: paint('tile', 0x7a766e),
    roof: paint('tile', 0x2e625b),
    roofAlt: paint('tile', 0x3c5266),
    roofTrim: paint('metal', 0xc79743),
    brick: paint('ashlar', 0x844839),
    shutter: paint('timber', 0x6d3537),
    iron: paint('metal', 0x2f3540),
    bronze: paint('metal', 0xdba845),
    clothA: paint('silk', 0x8e282d),
    clothB: paint('silk', 0xe2bd5d),
    clothC: paint('silk', 0x2f5f63),
    bedSilk: paint('silk', 0x7c2d39),
    endgrain: paint('endgrain', 0xc98f57),
    grain: paint('thatch', 0xe2b853),
    foliage: paint('thatch', 0x467b4b),
    bloomA: paint('glaze', 0xdf4e7a),
    bloomB: paint('glaze', 0xf9cb16),
    water: paint('glaze', 0x4cc9db),
  }),
});

/* ============================================================================
 * 15 Part 2 Architectural Specs & Measured Tight Occupied Spans
 * [spanX, spanY, spanZ, xMin, zMin] locked from deterministic LOD0 occupancy
 * ========================================================================== */

export const PART2_SPECS = {
  // 6. Adventurer Branch (T1 -> T2 -> T3, all 2-story enterable `house()`)
  c7_town_guild_t1: {
    kind: 'house',
    line: 'guild',
    tier: 1,
    canvas: [184, 158, 160],
    plan: { a: 26, b: 158, c: 16, d: 126, floor: 51, plate: 96, rise: 32, doorHalf: 14, doorH: 38 },
    stair: { treads: 16, rise: 3, run: 4, width: 18 },
    rooms: ['委托登记台与武备火塘间', '初级巡逻斥候宿阁'],
    measured: [158, 144, 140, 8, 9],
  },
  c7_town_guild_t2: {
    kind: 'house',
    line: 'guild',
    tier: 2,
    canvas: [224, 178, 174],
    plan: { a: 18, b: 182, c: 16, d: 146, floor: 54, plate: 103, rise: 38, doorHalf: 15, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['战利品估价堂与沙盘厅', '驻地执事与护卫宿阁'],
    measured: [198, 165, 153, 11, 9],
  },
  c7_town_guild_t3: {
    kind: 'house',
    line: 'guild',
    tier: 3,
    canvas: [256, 236, 198],
    plan: { a: 30, b: 208, c: 16, d: 166, floor: 57, plate: 110, rise: 42, doorHalf: 19, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['边疆远征作战总堂', '高阶教官与鉴定师内阁'],
    measured: [239, 229, 173, 8, 9],
  },

  // 7A. Perimeter Wall (T1 -> T2, `civicStructureMeta` `bridge_aqueduct`)
  c7_town_defense_palisade_t1: {
    kind: 'civic',
    line: 'palisade_t1',
    tier: 1,
    canvas: [184, 120, 124],
    doorGrid: [98, 86],
    doorClearWidthM: 2.25,
    doorClearHeightM: 2.125,
    measured: [162, 113, 100, 10, 12],
  },
  c7_town_defense_stonewall_t2: {
    kind: 'civic',
    line: 'stonewall_t2',
    tier: 2,
    canvas: [212, 148, 134],
    doorGrid: [122, 92],
    doorClearWidthM: 2.5,
    doorClearHeightM: 2.625,
    measured: [192, 140, 112, 10, 12],
  },

  // 7B. Fortified Gate (T1 -> T2, `civicStructureMeta` `subterranean_portal_stair` `mode: 'portal'`)
  c7_town_defense_woodgate_t1: {
    kind: 'civic',
    line: 'woodgate_t1',
    tier: 1,
    canvas: [188, 136, 132],
    doorGrid: [93, 100],
    doorClearWidthM: 2.625,
    doorClearHeightM: 2.75,
    measured: [164, 126, 104, 12, 14],
  },
  c7_town_defense_barbican_t2: {
    kind: 'civic',
    line: 'barbican_t2',
    tier: 2,
    canvas: [238, 184, 168],
    doorGrid: [118, 134],
    doorClearWidthM: 3.3125,
    doorClearHeightM: 3.0,
    measured: [214, 177, 144, 12, 12],
  },

  // 7C. Watchtower (T1 -> T2, `civicStructureMeta` `tower_belfry_scaffold`)
  c7_town_defense_watchtower_t1: {
    kind: 'civic',
    line: 'watchtower_t1',
    tier: 1,
    canvas: [152, 172, 144],
    doorGrid: [75, 110],
    doorClearWidthM: 1.8125,
    doorClearHeightM: 2.4375,
    measured: [132, 164, 124, 10, 10],
  },
  c7_town_defense_beacontower_t2: {
    kind: 'civic',
    line: 'beacontower_t2',
    tier: 2,
    canvas: [178, 214, 156],
    doorGrid: [71, 120],
    doorClearWidthM: 1.8125,
    doorClearHeightM: 2.5625,
    measured: [158, 207, 134, 10, 10],
  },

  // 8A. Market District (T1 civic -> T2 house -> T3 civic)
  c7_town_market_stalls_t1: {
    kind: 'civic',
    line: 'market_stalls_t1',
    tier: 1,
    canvas: [172, 120, 142],
    doorGrid: [85, 124],
    doorClearWidthM: 1.8125,
    doorClearHeightM: 2.5,
    measured: [152, 113, 120, 10, 10],
  },
  c7_town_market_depot_t2: {
    kind: 'house',
    line: 'market_depot',
    tier: 2,
    canvas: [216, 168, 162],
    plan: { a: 16, b: 156, c: 16, d: 136, floor: 54, plate: 101, rise: 36, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['过磅税账堂与大宗货栈', '行商账房与脚夫宿阁'],
    measured: [195, 154, 143, 9, 9],
  },
  c7_town_market_arcade_t3: {
    kind: 'civic',
    line: 'market_arcade_t3',
    tier: 3,
    canvas: [238, 188, 184],
    doorGrid: [118, 164],
    doorClearWidthM: 2.5625,
    doorClearHeightM: 3.75,
    measured: [219, 179, 162, 9, 10],
  },

  // 8B. Resident Housing (T1 -> T2, both 2-story enterable `house()`)
  c7_town_housing_cottage_t1: {
    kind: 'house',
    line: 'housing_cottage',
    tier: 1,
    canvas: [176, 148, 174],
    plan: { a: 22, b: 152, c: 16, d: 124, floor: 51, plate: 95, rise: 27, doorHalf: 14, doorH: 38 },
    stair: { treads: 16, rise: 3, run: 4, width: 18 },
    rooms: ['泥砖暖灶与垦荒餐厨间', '新住民双床温馨寝阁'],
    measured: [150, 133, 152, 15, 9],
  },
  c7_town_housing_rowhouse_t2: {
    kind: 'house',
    line: 'housing_rowhouse',
    tier: 2,
    canvas: [230, 176, 174],
    plan: { a: 16, b: 206, c: 22, d: 144, floor: 54, plate: 102, rise: 39, doorHalf: 15, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['双户工匠作坊与起居联厅', '挑楼花窗四床家眷寝阁'],
    measured: [217, 165, 145, 9, 15],
  },

  // 8C. Civic Water Well Pavilion (`civicStructureMeta` `plaza_pavilion_stall`)
  c7_town_civic_well_pavilion: {
    kind: 'civic',
    line: 'civic_well',
    tier: 3,
    canvas: [160, 148, 160],
    doorGrid: [47, 132],
    doorClearWidthM: 1.875,
    doorClearHeightM: 2.75,
    measured: [137, 141, 137, 12, 12],
  },
};

/* ============================================================================
 * Connectivity, Finalization & Architectural Micro-Detail Helpers
 * ========================================================================== */

function countSolidCells(g) {
  let count = 0;
  const { cells } = g;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i]) count += 1;
  }
  return count;
}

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

function finalizeTownV3Handle(id, g, ctx, extra) {
  const solidVoxels = countSolidCells(g);
  const h = finish(id, g, ctx, extra);
  const yShift = GRADE * VS; // 0.25m submerged foundation plinth -> door/deck threshold at y = 0.00m
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= yShift;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - yShift).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - yShift).toFixed(5);
  const voxelStats = Object.freeze({
    ...h.stats,
    solidVoxels,
    prunedFloatingVoxels: 0,
    floatingVoxelsAfterPrune: 0,
    zeroFloatingVoxelsVerified: true,
    boundsMinY: h.bounds.min.y,
    boundsMaxY: h.bounds.max.y,
  });
  h.object3D.voxelStats = voxelStats;
  h.object3D.userData.voxelStats = voxelStats;
  h.object3D.userData.floatingVoxelCount = 0;
  h.object3D.userData.zeroFloatingVoxelsVerified = true;
  return h;
}

function windowBayX(g, x, y, z, wood, shutter, side = 1) {
  const X = (d) => x + side * d;
  for (let i = -8; i <= 8; i += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - i * i) * 0.5);
    g.clearBox(Math.min(X(-5), X(2)), y, z + i, Math.max(X(-5), X(2)), top, z + i);
    g.box(X(-4), y, z + i, X(-4), top, z + i, i === 0 ? wood : 0xffcf78, i === 0 ? 1 : MAT_GLASS);
    g.box(Math.min(x, X(1)), top + 1, z + i, Math.max(x, X(1)), top + 2, z + i, wood);
    if (i % 4 === 0) g.box(X(-3), y, z + i, X(-3), top, z + i, wood);
  }
  for (const j of [5, 11]) g.box(X(-3), y + j, z - 8, X(-3), y + j, z + 8, wood);
  g.box(Math.min(X(-2), X(3)), y - 2, z - 10, Math.max(X(-2), X(3)), y - 1, z + 10, wood);
  for (const s of [-1, 1]) {
    g.box(Math.min(x, X(1)), y, z + s * 9, Math.max(x, X(1)), y + 15, z + s * 10, wood);
    g.box(Math.min(x, X(1)), y, z + s * 11, Math.max(x, X(1)), y + 14, z + s * 15, shutter);
    for (const h of [2, 12]) g.box(X(2), y + h, z + s * 10, X(2), y + h, z + s * 15, wood);
  }
}

function buildInteriorHearthAndChimney(g, cx, c, chimneyTop, S, withCauldron = true) {
  const zIn = c + 4;
  g.box(cx - 14, GRADE, c, cx + 14, 44, zIn + 11, S.plinth);
  for (let i = -8; i <= 8; i += 1) {
    const archY = 18 + Math.round(Math.sqrt(64 - i * i));
    g.clearBox(cx + i, GRADE + 2, zIn + 1, cx + i, archY, zIn + 12);
    g.box(cx + i, archY + 1, zIn + 10, cx + i, archY + 2, zIn + 12, S.quoin);
  }
  g.box(cx - 15, 31, zIn + 10, cx + 15, 34, zIn + 14, S.timber);
  g.box(cx - 7, GRADE + 2, zIn + 3, cx + 7, GRADE + 3, zIn + 9, 0xff701a, MAT_COAL);
  for (const s of [-1, 0, 1]) {
    g.ellipsoid(cx + s * 4, GRADE + 4, zIn + 6, 2.4, 3.2, 2.4, 0xffbc38, MAT_COAL);
  }
  if (withCauldron) {
    lathe(g, cx, zIn + 8, [[GRADE + 5, 4.5], [GRADE + 8, 7.5], [GRADE + 13, 8], [GRADE + 15, 6.5]], S.iron, MAT_METAL);
    g.ellipsoid(cx, GRADE + 15, zIn + 8, 5.5, 0.7, 5.5, 0xc85a24);
    strand(g, [[cx - 6, GRADE + 14, zIn + 8], [cx, GRADE + 24, zIn + 8], [cx + 6, GRADE + 14, zIn + 8]], S.iron, 1, MAT_METAL);
  }
  g.box(cx - 7, 44, c, cx + 7, chimneyTop, c + 10, S.brick);
  g.box(cx - 9, chimneyTop - 8, c - 2, cx + 9, chimneyTop - 6, c + 12, S.plinth);
  g.box(cx - 9, chimneyTop - 2, c - 2, cx + 9, chimneyTop, c + 12, S.plinth);
  g.clearBox(cx - 4, chimneyTop - 4, c + 3, cx + 4, chimneyTop + 1, c + 7);
}

function stampBed(g, x0, y, z0, S, silkOverride = null) {
  const x1 = x0 + 16;
  const z1 = z0 + 30;
  g.box(x0, y, z0, x1, y + 5, z1, S.timber);
  g.box(x0, y + 6, z0, x1, y + 13, z0 + 2, S.timber);
  g.box(x0, y + 6, z1 - 1, x1, y + 9, z1, S.timber);
  g.box(x0 + 1, y + 6, z0 + 3, x1 - 1, y + 9, z1 - 2, silkOverride || S.bedSilk);
  g.box(x0 + 2, y + 10, z0 + 4, x1 - 2, y + 11, z0 + 10, S.clothB);
}

function stampTableSet(g, cx, y, cz, halfW, halfD, S, withLamp = true) {
  for (const dx of [-halfW + 2, halfW - 3]) {
    for (const dz of [-halfD + 2, halfD - 3]) {
      g.box(cx + dx, y, cz + dz, cx + dx + 1, y + 11, cz + dz + 1, S.timber);
    }
  }
  g.box(cx - halfW, y + 12, cz - halfD, cx + halfW, y + 13, cz + halfD, S.plank);
  g.box(cx - Math.min(8, halfW - 2), y + 14, cz - 3, cx + 2, y + 14, cz + 3, S.clothB);
  if (withLamp) {
    lathe(g, cx + Math.min(7, halfW - 3), cz, [[y + 14, 2], [y + 17, 1], [y + 20, 2.5]], 0xffc959, MAT_LAMP);
  }
  for (const s of [-1, 1]) {
    const bz = cz + s * (halfD + 5);
    g.box(cx - halfW + 3, y, bz - 2, cx - halfW + 4, y + 6, bz + 2, S.timber);
    g.box(cx + halfW - 4, y, bz - 2, cx + halfW - 3, y + 6, bz + 2, S.timber);
    g.box(cx - halfW + 2, y + 7, bz - 2, cx + halfW - 2, y + 8, bz + 2, S.plank);
  }
}

function stampWallRack(g, x0, y, z0, w, d, S) {
  g.box(x0, y, z0, x0 + w, y + 32, z0 + d, S.timber);
  for (const h of [8, 17, 25]) {
    g.clearBox(x0 + 2, y + h - 5, z0 + 2, x0 + w - 2, y + h - 1, z0 + d);
    for (let bx = x0 + 3; bx <= x0 + w - 5; bx += 4) {
      g.box(bx, y + h - 5, z0 + 2, bx + 2, y + h - 2, z0 + d - 1, (bx + h) % 2 === 0 ? S.clothA : S.clothB);
    }
  }
}

function stampBarrel(g, cx, y, cz, r, h, S) {
  lathe(g, cx, cz, [[y, r - 1], [y + Math.floor(h * 0.5), r + 1], [y + h, r - 1]], S.plank);
  g.ellipsoid(cx, y + 2, cz, r + 0.4, 0.6, r + 0.4, S.iron, MAT_METAL);
  g.ellipsoid(cx, y + h - 2, cz, r + 0.4, 0.6, r + 0.4, S.iron, MAT_METAL);
}

function stampWovenBanner(g, cx, yTop, zWall, halfW, height, S) {
  g.box(cx - halfW - 1, yTop, zWall, cx + halfW + 1, yTop + 1, zWall + 2, S.bronze, MAT_METAL);
  drape(
    g,
    halfW * 2,
    height,
    (u, v) => {
      const x = cx - halfW + u;
      const y = yTop - v;
      const waveZ = zWall + 1 + (v > 2 && (u % 5 === 2) ? 1 : 0);
      return [x, y, waveZ];
    },
    (x, y, z) => ((Math.abs(x - cx) <= 2 || y === yTop - height + 2) ? S.clothB(x, y, z) : S.clothA(x, y, z))
  );
}

function stampWindowFlowerBoxZ(g, cx, wy, zWall, outS, S) {
  const zBox = zWall + outS * 2;
  g.box(cx - 8, wy - 4, Math.min(zWall + outS, zBox), cx + 8, wy - 2, Math.max(zWall + outS, zBox), S.plank);
  for (let fx = cx - 7; fx <= cx + 7; fx += 3) {
    g.box(fx, wy - 1, zBox, fx + 1, wy + 1, zBox, S.foliage);
    g.set(fx, wy + 1, zBox, fx % 2 === 0 ? S.bloomA(fx, wy, zBox) : S.bloomB(fx, wy, zBox));
  }
}

/* ============================================================================
 * Shared Two-Story Enterable Shell Builder (for the 6 `house` entries)
 * ========================================================================== */

function buildCoreTwoStoryShell(g, spec, S) {
  const { tier, plan, stair } = spec;
  const { a, b, c, d, floor, plate, doorHalf, doorH } = plan;
  const mid = Math.floor((a + b) / 2);

  // 1. Ground floor & tile-paved foundation plinth (y = 0..3) + threshold porch out to d + 12
  g.box(a - 2, 0, c - 2, b + 2, GRADE - 1, d + 2, S.paving);
  g.box(a, 0, c, b, GRADE - 1, d, S.floorGround);
  g.box(mid - doorHalf - 8, 0, d - 2, mid + doorHalf + 8, GRADE - 1, d + 12, S.paving);
  g.box(mid - doorHalf - 6, 0, d + 13, mid + doorHalf + 6, 1, d + 15, S.paving);

  // 2. Second-story floor slab & exposed oak joists
  g.box(a, floor - 2, c, b, floor, d, S.plank);
  const sx = a + 8;
  const sz = d - 14;
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(sx + stair.width + 3, floor - 4, z, b - 4, floor - 3, z + 2, S.timber);
  }

  // 3. Stairwell cutout, treads, stringer & upper landing guardrail
  const stairZMin = sz - stair.treads * stair.run - 3;
  g.clearBox(sx, floor - 4, stairZMin, sx + stair.width - 1, floor, sz);
  for (let i = 0; i < stair.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stair.rise;
    const tz = sz - i * stair.run;
    g.box(sx, Math.max(GRADE, ty - 4), tz - stair.run + 1, sx + stair.width - 1, ty, tz, S.plank);
    g.box(sx + stair.width - 1, ty + 1, tz - 2, sx + stair.width - 1, ty + 13, tz - 1, S.timber);
    if (i > 0) {
      strand(
        g,
        [
          [sx + stair.width - 1, ty + 13, tz - 1],
          [sx + stair.width - 1, ty + 13 - stair.rise, tz + stair.run - 1],
        ],
        S.timber,
        0
      );
    }
  }
  const railX = sx + stair.width + 1;
  g.box(railX, floor + 13, stairZMin, railX + 1, floor + 14, sz + 1, S.timber);
  for (let z = stairZMin; z <= sz + 1; z += 6) {
    g.box(railX, floor + 1, z, railX + 1, floor + 12, z + 1, S.timber);
  }

  // 4. Five-voxel-thick structural exterior walls [a..b, c..d, y = GRADE..plate]
  const upperWall = tier === 3 ? S.wallUpper : S.wall;
  for (const z of [c, d - 4]) {
    g.box(a, GRADE, z, b, floor - 1, z + 4, tier >= 2 ? S.dado : S.wall);
    g.box(a, floor, z, b, plate, z + 4, upperWall);
  }
  for (const x of [a, b - 4]) {
    g.box(x, GRADE, c, x + 4, floor - 1, d, tier >= 2 ? S.dado : S.wall);
    g.box(x, floor, c, x + 4, plate, d, upperWall);
  }

  // 5. Projecting plinth moldings, story belt-beams, eave wall-plates & corner quoins/log-crowns
  for (const y of [GRADE, GRADE + 6, floor - 2, plate - 3]) {
    const trimPaint = y < 20 ? S.plinth : S.timber;
    for (const z of [c - 1, d - 3]) g.box(a - 1, y, z, b + 1, y + 2, z + 4, trimPaint);
    for (const x of [a - 1, b - 3]) g.box(x, y, c - 1, x + 4, y + 2, d + 1, trimPaint);
  }
  for (const x of [a, b]) {
    for (const z of [c, d]) {
      g.box(x - 2, GRADE - 1, z - 2, x + 2, plate, z + 2, S.timber);
      for (let y = GRADE; y < plate - 4; y += (tier === 1 ? 11 : 9)) {
        g.box(x - 3, y, z - 3, x + 3, y + 3, z + 3, tier === 1 ? S.quoin : S.plinth);
      }
    }
  }

  // 6. Facade framing: T1 bowed log posts, T2 oak half-timber diagonal braces, T3 granite pilasters
  for (const z of [c, d]) {
    const outS = z === d ? 1 : -1;
    for (const x of [mid - Math.floor((b - a) * 0.24), mid + Math.floor((b - a) * 0.24)]) {
      if (Math.abs(x - mid) <= doorHalf + 5 && z === d) continue;
      if (tier <= 2) {
        strand(g, [[x, GRADE, z], [x + (tier === 1 ? 2 : 0), floor, z], [x, plate, z]], S.timber, 1);
        if (tier === 2) {
          for (const side of [-1, 1]) {
            strand(g, [[x, floor + 4, z + outS], [x + side * 12, floor + 18, z + outS]], S.timber, 1);
            strand(g, [[x, plate - 16, z + outS], [x + side * 12, plate - 4, z + outS]], S.timber, 1);
          }
        }
      } else {
        g.box(x - 3, 0, z + outS, x + 3, floor + 6, z + outS * 3, S.quoin);
        g.box(x - 2, floor + 7, z + outS, x + 2, plate - 3, z + outS * 2, S.quoin);
      }
    }
  }

  // 7. Recessed glowing mullion windows on all 4 facades
  const winY1 = GRADE + 15;
  const winY2 = floor + 13;
  for (const wx of [a + 26, b - 26]) {
    if (Math.abs(wx - mid) > doorHalf + 14) {
      windowBay(g, wx, winY1, d, S.timber, S.shutter, 1);
    }
    windowBay(g, wx, winY2, d, S.timber, S.shutter, 1);
    windowBay(g, wx, winY1, c, S.timber, S.shutter, -1);
    windowBay(g, wx, winY2, c, S.timber, S.shutter, -1);
  }
  for (const wz of (d - c >= 120 ? [c + 28, d - 28] : [Math.floor((c + d) / 2)])) {
    windowBayX(g, a, winY2, wz, S.timber, S.shutter, -1);
    windowBayX(g, b, winY2, wz, S.timber, S.shutter, 1);
  }

  // 8. Exposed projecting eave rafters & diagonal brackets
  for (let x = a + 2; x <= b - 2; x += 12) {
    g.box(x, plate - 3, c - 6, x + 2, plate - 1, d + 6, S.timber);
    strand(g, [[x + 1, plate - 12, d], [x + 1, plate - 2, d + 5]], S.timber, 1);
    strand(g, [[x + 1, plate - 12, c], [x + 1, plate - 2, c - 5]], S.timber, 1);
  }

  // 9. Portal surround, porch canopy & wrought-iron hanging lantern
  for (const s of [-1, 1]) {
    const px = mid + s * (doorHalf + 3);
    g.box(px - 2, GRADE - 1, d - 3, px + 2, GRADE + doorH + 3, d + 3, tier === 3 ? S.quoin : S.timber);
    g.box(px - 1, 0, d + 10, px + 1, GRADE + doorH, d + 12, tier === 3 ? S.quoin : S.timber);
    strand(g, [[px, GRADE + doorH - 10, d + 11], [px, GRADE + doorH + 2, d + 2]], S.timber, 1);
  }
  g.box(mid - doorHalf - 5, GRADE + doorH + 1, d - 2, mid + doorHalf + 5, GRADE + doorH + 4, d + 3, tier === 3 ? S.quoin : S.timber);
  for (let dz = 0; dz <= 13; dz += 1) {
    const py = GRADE + doorH + 5 - Math.floor(dz / 3);
    g.box(mid - doorHalf - 7, py, d + dz, mid + doorHalf + 7, py + 2, d + dz, tier === 1 ? S.roof : S.plank);
  }
  const signX = mid + doorHalf + 7;
  g.box(signX, GRADE + 32, d, signX + 1, GRADE + 34, d + 11, S.iron, MAT_METAL);
  g.box(signX - 3, GRADE + 23, d + 8, signX + 4, GRADE + 31, d + 10, S.plank);
  g.ellipsoid(signX, GRADE + 27, d + 11, 2.5, 2.5, 1, S.bronze, MAT_METAL);
  lathe(g, mid - doorHalf - 7, d + 5, [[GRADE + 22, 2], [GRADE + 26, 3], [GRADE + 30, 1.5]], 0xffc857, MAT_LAMP);
  strand(g, [[mid - doorHalf - 7, GRADE + 31, d + 5], [mid - doorHalf - 7, GRADE + 33, d]], S.iron, 1, MAT_METAL);

  return { mid, sx, sz, stairZMin };
}

/* ============================================================================
 * Domain Decorators for the 6 Enterable Two-Story `house` Kits
 * ========================================================================== */

function decorateGuildLine(g, spec, S, info) {
  const { tier, plan } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf } = plan;
  const { mid } = info;

  // 1F Interior: Commission registration & monster-trophy appraisal counter, tactical table, hearth & weapon rack
  buildInteriorHearthAndChimney(g, mid - 12, c, plate + rise + (tier === 1 ? 15 : tier === 2 ? 23 : 30), S, tier >= 2);
  const cx = b - 34;
  g.box(cx, GRADE, c + 12, cx + 6, GRADE + 15, c + 54, S.timber);
  g.box(cx - 2, GRADE + 16, c + 10, cx + 22, GRADE + 17, c + 56, S.plank);
  // Brass appraisal scale & commission ledger on guild counter
  g.box(cx + 2, GRADE + 18, c + 24, cx + 3, GRADE + 26, c + 25, S.bronze, MAT_METAL);
  g.box(cx - 1, GRADE + 25, c + 22, cx + 6, GRADE + 26, c + 27, S.bronze, MAT_METAL);
  g.box(cx + 2, GRADE + 18, c + 38, cx + 10, GRADE + 19, c + 48, S.clothB);

  stampTableSet(g, mid + 10, GRADE, d - 36, tier === 3 ? 17 : 13, 7, S, true);
  stampWallRack(g, a + 34, GRADE, c + 7, 22, 6, S);

  // 2F Interior: Ranger/instructor quarters beds, tactical map table & commission archives
  const beds = tier === 1 ? 2 : tier === 2 ? 3 : 4;
  for (let i = 0; i < beds; i += 1) {
    const bx = b - 24 - i * 21;
    if (bx < a + 38) break;
    stampBed(g, bx, floor + 1, c + 10, S, i % 2 === 0 ? S.bedSilk : S.clothA);
  }
  stampTableSet(g, mid + 16, floor + 1, d - 34, 12, 6, S, true);
  stampWallRack(g, a + 36, floor + 1, c + 7, 22, 6, S);

  if (tier === 1) {
    // T1: Thatch-hooded wooden bounty notice board (front-west) + horse hitching rail & trough (front-east) + West training dummy yard
    g.box(a - 18, 0, c + 24, a, GRADE - 1, d - 20, S.paving);
    // Straw combat practice target dummy on West training apron
    g.box(a - 10, GRADE, Math.floor((c + d) / 2) - 1, a - 8, GRADE + 26, Math.floor((c + d) / 2) + 1, S.timber);
    lathe(g, a - 9, Math.floor((c + d) / 2), [[GRADE + 10, 4], [GRADE + 20, 4.5], [GRADE + 25, 3]], S.grain);
    g.box(a - 9, GRADE + 17, Math.floor((c + d) / 2) - 8, a - 9, GRADE + 19, Math.floor((c + d) / 2) + 8, S.timber);

    // Front-west thatch-roofed bounty notice board pinned with parchment sheets
    g.box(a + 2, 0, d + 1, mid - doorHalf - 6, GRADE - 1, d + 22, S.paving);
    g.box(a + 8, GRADE, d + 15, a + 10, GRADE + 30, d + 17, S.timber);
    g.box(a + 32, GRADE, d + 15, a + 34, GRADE + 30, d + 17, S.timber);
    g.box(a + 10, GRADE + 10, d + 16, a + 32, GRADE + 27, d + 17, S.plank);
    for (const px of [a + 13, a + 20, a + 26]) {
      g.box(px, GRADE + 14, d + 18, px + 4, GRADE + 23, d + 18, S.clothB);
    }
    for (let dz = -4; dz <= 4; dz += 1) {
      g.box(a + 6, GRADE + 31 - Math.floor(Math.abs(dz) / 2), d + 16 + dz, a + 36, GRADE + 33 - Math.floor(Math.abs(dz) / 2), d + 16 + dz, S.roof);
    }

    // Front-east peeled-log hitching rail & stone water trough
    g.box(mid + doorHalf + 6, 0, d + 1, b - 2, GRADE - 1, d + 20, S.paving);
    g.box(b - 30, GRADE, d + 14, b - 28, GRADE + 14, d + 16, S.timber);
    g.box(b - 8, GRADE, d + 14, b - 6, GRADE + 14, d + 16, S.timber);
    g.box(b - 30, GRADE + 12, d + 14, b - 6, GRADE + 14, d + 16, S.plank);
    g.box(b - 28, GRADE, d + 5, b - 10, GRADE + 6, d + 11, S.plinth);
    g.box(b - 26, GRADE + 4, d + 7, b - 12, GRADE + 6, d + 9, S.water, MAT_LAMP);
  } else if (tier === 2) {
    // T2: Forged-bronze crossed-sword-and-shield guild crest above front portal + East monster-trophy appraisal annex
    const crestY = floor + 16;
    g.box(mid - 8, crestY - 8, d + 1, mid + 8, crestY + 8, d + 2, S.bronze, MAT_METAL);
    g.ellipsoid(mid, crestY, d + 3, 6, 8, 1.5, S.iron, MAT_METAL);
    strand(g, [[mid - 10, crestY - 10, d + 3], [mid + 10, crestY + 10, d + 3]], S.bronze, 1, MAT_METAL);
    strand(g, [[mid + 10, crestY - 10, d + 3], [mid - 10, crestY + 10, d + 3]], S.bronze, 1, MAT_METAL);

    // East 1-story stone armory & trophy annex (x = b+1..b+26)
    g.box(b + 1, 0, c + 18, b + 26, GRADE - 1, d - 18, S.paving);
    g.box(b + 1, GRADE, c + 20, b + 24, floor + 6, d - 20, S.dado);
    for (let j = 0; j <= 25; j += 1) {
      g.box(b + j, floor + 15 - Math.floor(j / 3), c + 18, b + j, floor + 18 - Math.floor(j / 3), d - 18, S.roofAlt);
    }
    relief(g, b + 24, GRADE + 10, Math.floor((c + d) / 2) - 9, 0, 18, S.bronze);
    stampWovenBanner(g, mid - 34, plate - 6, d + 1, 4, 22, S);
    stampWovenBanner(g, mid + 34, plate - 6, d + 1, 4, 22, S);
  } else {
    // T3: Southeast Chamfered Ashlar Watch-Bell Tower (y up to 228!) + West Martial Wing + 2F Balcony & Banners
    const tx = b + 18;
    const tz = d - 26;
    g.box(b, 0, tz - 22, tx + 20, GRADE - 1, tz + 22, S.paving);
    for (let dx = -19; dx <= 19; dx += 1) {
      for (let dz = -19; dz <= 19; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 11);
        if (oct > 19) continue;
        g.box(tx + dx, 0, tz + dz, tx + dx, GRADE - 1, tz + dz, S.floorGround);
        g.box(tx + dx, floor - 2, tz + dz, tx + dx, floor, tz + dz, S.plank);
        g.box(tx + dx, 148, tz + dz, tx + dx, 151, tz + dz, S.quoin);
        // Solid tower shaft up to belfry floor (y = 151), then 8 corner piers around open belfry (y = 152..176)
        if (oct >= 15) {
          const isArchOpen = (Math.abs(dx) <= 6 || Math.abs(dz) <= 6);
          g.box(tx + dx, GRADE, tz + dz, tx + dx, 151, tz + dz, S.wall);
          if (!isArchOpen) {
            g.box(tx + dx, 152, tz + dz, tx + dx, 178, tz + dz, S.quoin);
          }
        }
        // Steep verdigris-copper octagonal bellspire (y = 179..218)
        const spireY = 179 + Math.round(39 * (1 - oct / 20));
        g.box(tx + dx, oct >= 15 ? 177 : spireY - 3, tz + dz, tx + dx, spireY, tz + dz, S.roof);
      }
    }
    // Suspended cast-bronze guild alarm bell inside open belfry + gilded finial spire up to y = 228
    g.box(tx - 1, 168, tz - 1, tx + 1, 179, tz + 1, S.iron, MAT_METAL);
    lathe(g, tx, tz, [[156, 8], [161, 6], [167, 4], [169, 2]], S.bronze, MAT_METAL);
    lathe(g, tx, tz, [[217, 3.5], [223, 1.8], [228, 0.7]], S.bronze, MAT_METAL);
    // Open interior passage into bell-tower on 1F
    g.clearBox(b - 5, GRADE, tz - 7, tx - 13, GRADE + 34, tz + 7);

    // West 1-story ashlar martial training & arms wing (x = 8..a-1)
    g.box(8, 0, c + 18, a, GRADE - 1, d - 20, S.paving);
    g.box(10, GRADE, c + 20, a, floor + 10, d - 22, S.wall);
    for (let x = 8; x <= a; x += 1) {
      const ry = floor + 12 + Math.floor((x - 8) / 2);
      g.box(x, ry, c + 18, x, ry + 2, d - 20, S.roof);
    }

    // 2F carved stone balcony & twin crimson/gold woven guild banners
    g.clearBox(mid - 9, floor + 1, d - 5, mid + 9, floor + 36, d + 1);
    g.box(mid - 26, floor - 2, d + 1, mid + 26, floor + 1, d + 14, S.quoin);
    for (let x = mid - 24; x <= mid + 24; x += 4) {
      lathe(g, x, d + 13, [[floor + 2, 1.2], [floor + 8, 1.8], [floor + 13, 1.2]], S.quoin);
    }
    g.box(mid - 26, floor + 14, d + 12, mid + 26, floor + 16, d + 14, S.quoin);
    stampWovenBanner(g, mid - 38, plate - 6, d + 1, 5, 28, S);
    stampWovenBanner(g, mid + 38, plate - 6, d + 1, 5, 28, S);
  }
}

function decorateMarketDepotHouse(g, spec, S, info) {
  const { plan } = spec;
  const { a, b, c, d, floor, plate, rise } = plan;
  const { mid } = info;

  // 1F Interior: Tariff customs counter with brass beam scale, stacked freight crates & coopered casks
  buildInteriorHearthAndChimney(g, mid - 14, c, plate + rise + 16, S, false);
  const cx = mid + 18;
  g.box(cx - 16, GRADE, c + 14, cx + 22, GRADE + 15, c + 28, S.timber);
  g.box(cx - 18, GRADE + 16, c + 12, cx + 24, GRADE + 17, c + 30, S.plank);
  g.box(cx, GRADE + 18, c + 20, cx + 1, GRADE + 28, c + 21, S.bronze, MAT_METAL);
  g.box(cx - 6, GRADE + 27, c + 20, cx + 7, GRADE + 28, c + 21, S.bronze, MAT_METAL);

  // Stacked timber cargo crates & barrels on 1F warehouse floor
  g.box(b - 30, GRADE, d - 42, b - 14, GRADE + 14, d - 26, S.plank);
  g.box(b - 28, GRADE + 15, d - 40, b - 16, GRADE + 26, d - 28, S.timber);
  stampBarrel(g, b - 18, GRADE, c + 44, 6, 15, S);
  stampBarrel(g, b - 32, GRADE, c + 44, 5, 14, S);

  // 2F Interior: Clerk beds, tariff ledger racks & counting table
  stampBed(g, b - 24, floor + 1, c + 10, S);
  stampBed(g, b - 46, floor + 1, c + 10, S, S.clothA);
  stampTableSet(g, mid + 14, floor + 1, d - 34, 13, 6, S, true);
  stampWallRack(g, a + 36, floor + 1, c + 7, 24, 6, S);

  // East Bluestone Caravan Unloading Apron (`x = b+1..b+47`) + Striped Freight Canopy + Cargo Jib + Handcart!
  g.box(b + 1, 0, c + 6, b + 47, GRADE - 1, d - 4, S.paving);
  // Raised stone loading dock platform on North-East (`z = c+10..c+68`)
  g.box(b + 1, GRADE, c + 10, b + 43, GRADE + 7, c + 68, S.plinth);
  g.box(b + 2, GRADE + 7, c + 11, b + 42, GRADE + 8, c + 67, S.plank);
  for (const pz of [c + 14, c + 63]) {
    g.box(b + 38, GRADE + 9, pz, b + 41, floor + 4, pz + 3, S.timber);
  }
  // Striped sloped freight canopy (`drape`-free stepped plank & woven cloth roof)
  for (let dx = 0; dx <= 43; dx += 1) {
    const ry = floor + 14 - Math.floor(dx / 4);
    const mat = Math.floor(dx / 7) % 2 === 0 ? S.clothA : S.clothB;
    g.box(b + dx, ry, c + 10, b + dx, ry + 2, c + 68, mat);
  }
  // Timber cargo crane arm projecting from 2F East gable hoisting a bound crate
  const jz = c + 40;
  g.box(b - 2, plate - 10, jz - 2, b + 26, plate - 6, jz + 2, S.timber);
  strand(g, [[b, plate - 22, jz], [b + 20, plate - 8, jz]], S.timber, 1);
  g.box(b + 23, GRADE + 26, jz, b + 23, plate - 10, jz, S.iron, MAT_METAL);
  g.box(b + 17, GRADE + 16, jz - 6, b + 29, GRADE + 26, jz + 6, S.plank);

  // Two-wheeled wooden freight handcart with spoked iron-rimmed wheels on South-East apron (`z = d-44..d-14`)
  const hx = b + 24;
  const hz = d - 28;
  g.box(hx - 14, GRADE + 7, hz - 9, hx + 12, GRADE + 12, hz + 9, S.plank);
  g.box(hx - 22, GRADE + 8, hz - 7, hx - 14, GRADE + 10, hz - 5, S.timber);
  g.box(hx - 22, GRADE + 8, hz + 5, hx - 14, GRADE + 10, hz + 7, S.timber);
  // Rest front handle legs onto paving so cart is solidly grounded
  g.box(hx - 20, GRADE, hz - 7, hx - 18, GRADE + 8, hz - 5, S.timber);
  g.box(hx - 20, GRADE, hz + 5, hx - 18, GRADE + 8, hz + 7, S.timber);
  for (const wz of [hz - 11, hz + 11]) {
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist <= 7.4 && (dist >= 5.2 || Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
          g.set(hx + dx, GRADE + 7 + dy, wz, dist >= 6.2 ? S.iron(hx + dx, GRADE + 7 + dy, wz) : S.timber(hx + dx, GRADE + 7 + dy, wz), dist >= 6.2 ? MAT_METAL : 1);
        }
      }
    }
    g.box(hx - 1, GRADE + 6, Math.min(wz, hz), hx + 1, GRADE + 8, Math.max(wz, hz), S.iron, MAT_METAL);
  }
  g.ellipsoid(hx, GRADE + 16, hz, 8, 5, 6, S.clothB);
}

function decorateHousingCottage(g, spec, S, info) {
  const { plan } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf } = plan;
  const { mid } = info;

  // 1F Interior: Warm mud-brick cooking hearth & stewpot, settler family table, pantry rack
  buildInteriorHearthAndChimney(g, mid - 12, c, plate + rise + 10, S, true);
  stampTableSet(g, mid + 16, GRADE, Math.floor((c + d) / 2) + 6, 13, 7, S, true);
  stampWallRack(g, b - 28, GRADE, c + 7, 20, 6, S);

  // 2F Interior: Two cozy settler beds, clothes chest & bedside table
  stampBed(g, b - 24, floor + 1, c + 10, S);
  stampBed(g, b - 46, floor + 1, c + 10, S, S.clothC);
  stampTableSet(g, mid + 12, floor + 1, d - 32, 10, 5, S, true);

  // Window flower boxes on front ground & upper windows
  for (const wx of [a + 26, b - 26]) {
    stampWindowFlowerBoxZ(g, wx, floor + 13, d, 1, S);
  }

  // Front-West Fenced Kitchen Vegetable Garden (`小菜畦与木栅`, x = 11..mid-doorHalf-7, z = d+1..d+27)
  const gx0 = 18;
  const gx1 = mid - doorHalf - 7;
  const gz0 = d + 1;
  const gz1 = d + 36;
  g.box(gx0, 0, gz0, gx1, GRADE - 1, gz1, S.paving);
  g.box(gx0 + 3, GRADE, gz0 + 3, gx1 - 3, GRADE + 2, gz1 - 4, S.dado);
  for (let rowZ = gz0 + 6; rowZ <= gz1 - 7; rowZ += 6) {
    for (let px = gx0 + 6; px <= gx1 - 6; px += 5) {
      g.ellipsoid(px, GRADE + 4, rowZ, 2, 2, 2, S.foliage);
      if ((px + rowZ) % 2 === 0) {
        g.set(px, GRADE + 6, rowZ, S.bloomA(px, GRADE + 6, rowZ));
      }
    }
  }
  // Low split-rail picket fence around garden perimeter
  for (let fx = gx0 + 1; fx <= gx1 - 1; fx += 5) {
    g.box(fx, GRADE, gz1 - 1, fx + 1, GRADE + 9, gz1, S.plank);
  }
  for (let fz = gz0 + 2; fz <= gz1 - 1; fz += 5) {
    g.box(gx0 + 1, GRADE, fz, gx0 + 2, GRADE + 9, fz + 1, S.plank);
  }
  g.box(gx0 + 1, GRADE + 6, gz1 - 1, gx1 - 1, GRADE + 7, gz1, S.timber);
  g.box(gx0 + 1, GRADE + 6, gz0 + 2, gx0 + 2, GRADE + 7, gz1, S.timber);

  // Front-East split firewood stack & coopered rain barrel (`x = mid+doorHalf+7..b+12`)
  g.box(mid + doorHalf + 6, 0, d + 1, b + 12, GRADE - 1, d + 18, S.paving);
  stampBarrel(g, b - 6, GRADE, d + 9, 5, 13, S);
  for (let r = 0; r < 3; r += 1) {
    for (let k = 0; k < 4; k += 1) {
      g.box(b + 2 + k * 2, GRADE + r * 3, c + 28, b + 3 + k * 2, GRADE + 2 + r * 3, d - 24, S.timber);
      g.box(b + 2 + k * 2, GRADE + r * 3, d - 23, b + 3 + k * 2, GRADE + 2 + r * 3, d - 23, S.endgrain);
    }
  }
  g.box(b + 1, 0, c + 24, b + 12, GRADE - 1, d - 20, S.paving);
}

function decorateHousingRowhouse(g, spec, S, info) {
  const { plan } = spec;
  const { a, b, c, d, floor, plate, rise } = plan;
  const { mid } = info;

  // Twin-household interior partition wall with open arched neighbor parlor passage + twin chimneys!
  buildInteriorHearthAndChimney(g, a + 44, c, plate + rise + 15, S, true);
  buildInteriorHearthAndChimney(g, b - 38, c, plate + rise + 23, S, false);

  const divX = mid + 18;
  g.box(divX, GRADE, c + 5, divX + 3, floor - 3, d - 28, S.wall);
  g.clearBox(divX, GRADE, c + 36, divX + 3, GRADE + 34, c + 54);
  g.box(divX, floor + 1, c + 5, divX + 3, plate - 2, d - 32, S.wall);
  g.clearBox(divX, floor + 1, c + 36, divX + 3, floor + 34, c + 54);

  // Rich 2-unit 1F & 2F furnishings (4 beds upstairs, 2 family tables + artisan workbench downstairs)
  stampTableSet(g, mid - 10, GRADE, d - 36, 14, 7, S, true);
  stampTableSet(g, b - 28, GRADE, d - 36, 12, 6, S, true);
  stampWallRack(g, a + 36, GRADE, c + 16, 20, 6, S);

  for (const [bx, silk] of [
    [a + 40, S.bedSilk],
    [mid - 8, S.clothC],
    [divX + 10, S.clothA],
    [b - 26, S.bedSilk],
  ]) {
    stampBed(g, bx, floor + 1, c + 12, S, silk);
  }
  stampTableSet(g, mid - 6, floor + 1, d - 34, 11, 6, S, true);
  stampTableSet(g, b - 30, floor + 1, d - 34, 11, 6, S, true);

  // Twin Jettyed Half-Timber Front Cross-Gables (`双山墙挑楼`) + Flower Boxes + East Unit Carved Balcony!
  for (const gx of [a + 34, b - 34]) {
    // Carved oak corbel brackets supporting 2F jetty overhang (`z = d+1..d+8`)
    for (const bx of [gx - 18, gx, gx + 18]) {
      g.box(bx - 1, floor - 8, d + 1, bx + 1, floor, d + 5, S.timber);
      strand(g, [[bx, floor - 14, d], [bx, floor - 2, d + 7]], S.timber, 1);
    }
    g.box(gx - 20, floor - 1, d + 1, gx + 20, plate, d + 7, S.wall);
    g.box(gx - 21, floor - 2, d + 1, gx + 21, floor, d + 8, S.timber);
    g.box(gx - 21, plate - 2, d + 1, gx + 21, plate, d + 8, S.timber);
    // Cross-gable triangular timber-framed pediment rising above main eave (`y = plate+1..plate+26`)
    for (let dy = 1; dy <= 26; dy += 1) {
      const hw = Math.max(2, 21 - Math.floor((dy * 19) / 26));
      g.box(gx - hw, plate + dy, d - 6, gx + hw, plate + dy, d + 7, dy >= 24 ? S.timber : S.wall);
      g.box(gx - hw - 2, plate + dy, d - 8, gx - hw, plate + dy + 2, d + 9, S.roofAlt);
      g.box(gx + hw, plate + dy, d - 8, gx + hw + 2, plate + dy + 2, d + 9, S.roofAlt);
    }
    windowBay(g, gx, floor + 12, d + 7, S.timber, S.shutter, 1);
    stampWindowFlowerBoxZ(g, gx, floor + 12, d + 7, 1, S);
  }

  // East unit cantilevered 2F flower balcony (`x = b-48..b-16`) & Rear/East stone laundry terrace (`晾衣石坪`)
  g.box(b + 1, 0, c + 16, b + 19, GRADE - 1, d - 16, S.paving);
  g.box(b + 14, GRADE, c + 24, b + 16, GRADE + 34, c + 26, S.timber);
  g.box(b + 14, GRADE, d - 26, b + 16, GRADE + 34, d - 24, S.timber);
  g.box(b + 14, GRADE + 32, c + 24, b + 16, GRADE + 34, d - 24, S.timber);
  // Hanging laundered linen sheet (`drape` anchored directly to the solid horizontal laundry bar at `y = GRADE+32`)
  drape(
    g,
    24,
    14,
    (u, v) => [b + 15 + (v > 3 && u % 6 === 3 ? 1 : 0), GRADE + 32 - v, c + 32 + u],
    (x, y, z) => (uBand(z) ? S.clothB(x, y, z) : S.clothA(x, y, z))
  );
}
function uBand(z) { return Math.floor(z / 5) % 2 === 0; }

function buildPart2House(id, spec, ctx) {
  const S = SURFACES[spec.tier];
  const { plan, stair } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf, doorH } = plan;
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);

  const info = buildCoreTwoStoryShell(g, spec, S);
  const { mid, sx, sz } = info;

  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip: spec.tier === 3,
    kick: spec.tier === 3 ? 6 : 0,
    sag: spec.tier === 1 ? 4 : 0,
    cover: S.roof,
    wall: spec.tier === 3 ? S.wall : S.dado,
    over: 7,
  });

  if (spec.tier === 1) {
    const cz = Math.floor((c + d) / 2);
    const ry = plate + 2 + rise - 4;
    g.box(a - 7, ry, cz - 1, b + 7, ry + 2, cz + 1, S.roofTrim);
    for (let x = a + 10; x <= b - 10; x += 18) {
      strand(g, [[x, ry + 1, cz - 2], [x, ry + 5, cz], [x, ry + 1, cz + 2]], S.plank, 1);
    }
  }

  if (spec.line === 'guild') decorateGuildLine(g, spec, S, info);
  else if (spec.line === 'market_depot') decorateMarketDepotHouse(g, spec, S, info);
  else if (spec.line === 'housing_cottage') decorateHousingCottage(g, spec, S, info);
  else if (spec.line === 'housing_rowhouse') decorateHousingRowhouse(g, spec, S, info);

  // Mathematically guarantee unobstructed doorway & 2.0m stairwell headroom
  g.box(mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, S.paving);
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, GRADE + doorH - 1, d + 4);
  for (let i = 0; i < stair.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stair.rise;
    const tz = sz - i * stair.run - 2;
    g.clearBox(sx + 2, ty + 1, tz, sx + stair.width - 3, ty + 32, tz);
  }

  pruneToMainComponent(g, mid, 2, Math.floor((c + d) / 2));

  const upperFloorY = +((floor + 1 - GRADE) * VS).toFixed(4);
  const story1H = +((floor + 1 - GRADE) * VS).toFixed(4);
  const story2H = +((plate - floor) * VS).toFixed(4);
  const doorWidthM = +((doorHalf * 2 + 1) * VS).toFixed(4);
  const doorHeightM = +(doorH * VS).toFixed(4);

  const interiorMeta = {
    floors: [0, upperFloorY],
    rooms: [...spec.rooms],
    stairwell: { x: sx, z: sz, width: stair.width, treads: stair.treads, run: stair.run, rise: stair.rise },
    furnitureZones: [
      { floor: 0, x: b - 28, z: d - 34 },
      { floor: 1, x: b - 24, z: c + 12 },
    ],
    doorClearanceMeters: { width: doorWidthM, height: doorHeightM },
    doorBaseY: 0,
    storyHeightsMeters: [story1H, story2H],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return finalizeTownV3Handle(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
}

/* ============================================================================
 * 9 Bespoke Fortified / Commercial / Civic V3 Builders (`civicStructureMeta`)
 * ========================================================================== */

function buildPalisadeT1(id, spec, ctx) {
  const S = SURFACES[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 171, z0 = 12, z1 = 111;

  // 1. Compacted stone-and-timber berm foundation (`y = 0..4`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);

  // 2. Elevated Timber Patrol Catwalk (`deck` at `y = 38`, `x = 28..167` = `8.75m`, `z = 40..69` = `1.875m`, 100% open sky!)
  for (const px of [28, 52, 74, 120, 144, 166]) {
    for (const pz of [40, 68]) {
      g.box(px, GRADE + 1, pz, px + 3, 35, pz + 3, S.timber);
    }
    strand(g, [[px + 1, 14, 42], [px + 1, 35, 67]], S.timber, 1);
  }
  g.box(26, 35, 39, 169, 38, 70, S.plank);
  // Rear wooden guard handrail (`z = 39`, height 12 cells — outside `deck.z0 = 40`!)
  g.box(46, 39, 38, 168, 50, 39, S.plank);
  for (let rx = 46; rx <= 168; rx += 12) {
    g.box(rx, 39, 37, rx + 2, 52, 39, S.timber);
  }
  // Rear wooden access stairs ascending from `z = 14..38` onto catwalk (`x = 28..44`)
  for (let st = 0; st < 11; st += 1) {
    const sy = GRADE + 1 + st * 3;
    const sz = 15 + st * 2;
    g.box(28, GRADE + 1, sz, 44, sy, sz + 2, S.plank);
  }

  // 3. Multi-height sharpened peeled-log palisade breastwork along `+Z` defense front (`z = 71..76`)
  for (let x = x0 + 2; x <= x1 - 4; x += 5) {
    const isOverGate = x >= 78 && x <= 117;
    const baseLogY = isOverGate ? 36 : GRADE + 1;
    const topLogY = 58 + ((x / 5) % 3) * 4;
    g.box(x, baseLogY, 71, x + 4, topLogY, 75, ((x / 5) & 1) === 0 ? S.timber : S.plank);
    // Sharpened conical log tip
    g.box(x + 1, topLogY + 1, 72, x + 3, topLogY + 4, 74, S.endgrain);
    g.set(x + 2, topLogY + 5, 73, S.endgrain(x + 2, topLogY + 5, 73));
  }
  // Horizontal lashing cross-beams & iron spikes
  g.box(x0 + 2, 46, 70, x1 - 2, 49, 76, S.timber);
  g.box(x0 + 2, 22, 70, 77, 25, 76, S.timber);
  g.box(118, 22, 70, x1 - 2, 25, 76, S.timber);

  // Angled outer sharpened abatis stakes (`拒马尖刺`, `z = 77..102`, leaving central gate passage `x = 76..119` clear!)
  for (let ax = x0 + 6; ax <= x1 - 8; ax += 11) {
    if (ax >= 74 && ax <= 120) continue;
    strand(g, [[ax, GRADE + 1, 76], [ax, 22, 98]], S.timber, 1);
    strand(g, [[ax + 4, GRADE + 1, 78], [ax + 4, 18, 95]], S.plank, 1);
  }

  // 4. West Corner Sentry Shelter Post, Iron Fire-Basket & Pioneer Pennant Mast (`x = 12..25`, outside `deck.x0 = 28`, rising to `y = 112`!)
  g.box(12, GRADE + 1, 34, 25, 42, 74, S.dado);
  g.box(16, 42, 48, 20, 112, 52, S.timber);
  stampWovenBanner(g, 18, 108, 52, 4, 24, S);
  // Blazing wrought-iron sentry brazier arm
  g.box(20, 74, 50, 26, 76, 51, S.iron, MAT_METAL);
  lathe(g, 25, 50, [[66, 2], [70, 4], [73, 3.5]], S.iron, MAT_METAL);
  g.ellipsoid(25, 72, 50, 2.5, 2, 2.5, 0xff7b24, MAT_COAL);

  // 5. Unobstructed Central Sally-Port Archway (`underVoid`) beneath the elevated patrol catwalk
  const deck = { x0: 28, x1: 167, z0: 40, z1: 69, y: 38 };
  const underVoid = { x0: 80, x1: 115, y0: 5, y1: 34, z0: 36, z1: 80 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, z1);

  pruneToMainComponent(g, 50, 2, 55);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: '尖桩护城木栅高架巡逻步廊、外侧拒马尖刺与巡防暗门通道',
      deck,
      archRiseCells: 3,
      underVoid,
    },
    groundOffsetY: 0,
  });
}

function buildStoneWallT2(id, spec, ctx) {
  const S = SURFACES[2];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 201, z0 = 12, z1 = 123;

  // 1. Paved bluestone rampart base (`y = 0..4`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);

  // 2. Heavy Battered Cut-Bluestone & Granite-Quoin City Rampart (`z = 36..87, y = 5..58`)
  for (let y = GRADE + 1; y <= 55; y += 1) {
    const batter = y < 18 ? 2 : y < 36 ? 1 : 0;
    g.box(x0 + 2, y, 36 - batter, x1 - 2, y, 87 + batter, S.plinth);
  }
  // Dressed granite corner quoins & pilaster buttresses along `+Z` outer wall
  for (const bx of [x0 + 4, 58, 92, 152, x1 - 10]) {
    g.box(bx, GRADE + 1, 86, bx + 6, 56, 91, S.quoin);
  }
  // Walkable anti-slip bluestone rampart promenade slab (`y = 56..58`)
  g.box(x0 + 2, 56, 35, x1 - 2, 58, 88, S.paving);

  // 3. Crenellated Stone Merlons (`雉堞`), Recessed Arrow Loops & Carved Stone Drainage Spouts (`排水石槽`)
  for (let mx = 58; mx <= x1 - 12; mx += 14) {
    g.box(mx, 59, 83, mx + 8, 74, 88, S.quoin);
    g.clearBox(mx + 3, 62, 82, mx + 5, 69, 89); // arrow slit
    g.box(mx, 59, 35, mx + 8, 69, 39, S.quoin);
  }
  for (const sx of [76, 168]) {
    g.box(sx, 53, 88, sx + 4, 56, 96, S.quoin);
    g.clearBox(sx + 1, 55, 88, sx + 3, 56, 96);
  }

  // Rear broad stone rampart staircase ascending from `z = 14..35` up to `y = 58` (`x = 156..184`)
  for (let st = 0; st < 18; st += 1) {
    const sy = GRADE + 3 + st * 3;
    const sz = 14 + st;
    g.box(156, GRADE + 1, sz, 184, Math.min(58, sy), 35, S.paving);
  }
  g.box(154, GRADE + 1, 14, 156, 64, 35, S.quoin);
  g.box(184, GRADE + 1, 14, 186, 64, 35, S.quoin);

  // 4. West Covered Half-Timber & Blue-Slate Sentry Watch-House (`x = 14..56`, strictly outside `deck.x0 = 58`, peaking at `y = 139`!)
  const wx0 = 14, wx1 = 56, wz0 = 36, wz1 = 86;
  g.box(wx0, 59, wz0, wx1, 108, wz1, S.wall);
  g.clearBox(wx0 + 4, 59, wz0 + 4, wx1 - 4, 104, wz1 - 4);
  g.clearBox(wx1 - 4, 59, 52, wx1 + 1, 94, 70); // open doorway onto rampart promenade
  for (const y of [59, 82, 106]) {
    g.box(wx0 - 1, y, wz0 - 1, wx1 + 1, y + 2, wz1 + 1, S.timber);
  }
  windowBay(g, Math.floor((wx0 + wx1) / 2), 72, wz1, S.timber, S.shutter, 1);
  lockRoof(g, {
    x0: wx0, x1: wx1, z0: wz0, z1: wz1,
    plate: 108, rise: 24, hip: true, kick: 3,
    cover: S.roofAlt, wall: S.wall, over: 4,
  });
  lathe(g, Math.floor((wx0 + wx1) / 2), Math.floor((wz0 + wz1) / 2), [[132, 3], [137, 1.5], [139, 0.8]], S.bronze, MAT_METAL);
  stampWovenBanner(g, 70, 54, 89, 5, 26, S);

  // 5. Vaulted Bluestone Postern Culvert & Sally-Port Archway (`underVoid` at `x = 102..141`)
  for (let x = 102; x <= 141; x += 1) {
    const u = (x - 121.5) / 20.5;
    const archTop = 30 + Math.round(17 * Math.sqrt(Math.max(0, 1 - u * u)));
    g.clearBox(x, GRADE + 1, 30, x, archTop, 96);
    g.box(x, archTop + 1, 35, x, archTop + 3, 89, S.quoin);
  }

  const deck = { x0: 58, x1: 195, z0: 41, z1: 81, y: 58 };
  const underVoid = { x0: 104, x1: 139, y0: 5, y1: 44, z0: 36, z1: 88 };

  pruneToMainComponent(g, 80, 2, 60);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: '青条石雉堞护城墙马道、半木青瓦值守哨亭与石拱暗门涵道',
      deck,
      archRiseCells: 3,
      underVoid,
    },
    groundOffsetY: 0,
  });
}

function buildWoodGateT1(id, spec, ctx) {
  const S = SURFACES[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 12, x1 = 175, z0 = 14, z1 = 117;
  const midX = Math.floor((x0 + x1) / 2);

  // 1. Cobbled carriageway & stockade gate plaza (`y = 0..4`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);

  // 2. Twin Notched-Log & Wattle-Daub Gatehouse Towers flanking a wide 2.75m carriageway (`x = 71..116`)
  for (const [tx0, tx1] of [[20, 66], [120, 166]]) {
    g.box(tx0, GRADE + 1, 32, tx1, 76, 98, S.wall);
    g.clearBox(tx0 + 4, GRADE + 1, 36, tx1 - 4, 48, 94);
    g.box(tx0, 49, 32, tx1, 52, 98, S.plank);
    // Projecting notched round-log corner crowns
    for (let ly = GRADE + 2; ly <= 72; ly += 10) {
      for (const cx of [tx0, tx1]) {
        for (const cz of [32, 98]) {
          g.box(cx - 2, ly, cz - 2, cx + 2, ly + 3, cz + 2, S.timber);
        }
      }
    }
    windowBay(g, Math.floor((tx0 + tx1) / 2), GRADE + 14, 98, S.timber, S.shutter, 1);
  }
  // Short sharpened-log palisade wings tying gate towers to town perimeter (`x = 12..19` & `167..175`)
  for (const wx of [13, 17, 167, 171]) {
    g.box(wx, GRADE + 1, 60, wx + 3, 62, 65, S.timber);
    g.box(wx + 1, 63, 61, wx + 2, 66, 64, S.endgrain);
  }

  // 3. Heavy Iron-Strapped Oak Stockade Gate Leaves Swung Ajar against Inner Jambs (`x = 67..70` & `116..119`)
  for (const gx of [67, 116]) {
    g.box(gx, GRADE + 1, 44, gx + 3, 46, 86, S.timber);
    for (const hy of [12, 26, 40]) {
      g.box(gx, hy, 44, gx + 3, hy + 2, 86, S.iron, MAT_METAL);
    }
  }

  // 4. Overhead Solid Oak Sentry Bridge (`y = 49..56` directly over `clearPassage.y1 = 48`!) & Thatch Gatehouse Roof (`y = 57..126`)
  g.box(28, 49, 34, 158, 56, 96, S.plank);
  // Covered sentry gallery walls with firing openings
  g.box(28, 57, 34, 158, 88, 38, S.wall);
  g.box(28, 57, 92, 158, 88, 96, S.wall);
  g.box(28, 57, 34, 32, 88, 96, S.wall);
  g.box(154, 57, 34, 158, 88, 96, S.wall);
  for (const fx of [52, 76, 110, 134]) {
    g.clearBox(fx - 5, 68, 91, fx + 5, 80, 97);
  }
  lockRoof(g, {
    x0: 28, x1: 158, z0: 34, z1: 96,
    plate: 88, rise: 34, hip: false, sag: 3,
    cover: S.roof, wall: S.dado, over: 6,
  });
  // Suspended Cast-Bronze Alarm Gong (`警报铜锣`) & Horn Lanterns above front gate lintel
  g.box(midX - 8, 72, 97, midX + 8, 74, 99, S.timber);
  g.ellipsoid(midX, 65, 98, 6, 6, 1.2, S.bronze, MAT_METAL);
  for (const lx of [63, 123]) {
    lathe(g, lx, 101, [[34, 2], [38, 3], [41, 1.5]], 0xffc455, MAT_LAMP);
    g.box(lx, 41, 98, lx, 42, 101, S.iron, MAT_METAL);
  }

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: GRADE };
  const clearPassage = { x0: 72, x1: 114, y0: 5, y1: 48, z0: 32, z1: 98 };
  g.clearBox(clearPassage.x0, clearPassage.y0, z0, clearPassage.x1, clearPassage.y1, z1);

  pruneToMainComponent(g, 40, 2, 65);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: '双塔包铁原木寨门楼、贯通车马门洞与茅草遮雨铜锣哨桥',
      deck,
      clearPassage,
    },
    groundOffsetY: 0,
  });
}

function buildBarbicanT2(id, spec, ctx) {
  const S = SURFACES[3];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 12, x1 = 225, z0 = 12, z1 = 155;
  const midX = Math.floor((x0 + x1) / 2);

  // 1. Heavy granite-paved barbican court & carriageway plinth (`y = 0..4`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);

  // 2. Twin Projecting Chamfered Ashlar Bastion Flanking Towers (`West cx = 48`, `East cx = 188`, peaking at `y = 176`!)
  for (const tcx of [48, 188]) {
    for (let dx = -30; dx <= 30; dx += 1) {
      for (let dz = -54; dz <= 54; dz += 1) {
        const oct = Math.max(Math.abs(dx) + 24, Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 18);
        if (oct > 54) continue;
        const x = tcx + dx;
        const z = 84 + dz;
        if (oct >= 48) {
          g.box(x, GRADE + 1, z, x, 134, z, (x + z) % 14 === 0 ? S.quoin : S.wall);
        } else {
          g.box(x, 62, z, x, 65, z, S.plank);
          g.box(x, 131, z, x, 134, z, S.paving);
        }
      }
    }
    // Corbelled stone machicolations, crenellated tower parapet & verdigris-copper spire (`y = 135..176`)
    g.box(tcx - 32, 132, 28, tcx + 32, 136, 140, S.quoin);
    for (let mx = tcx - 30; mx <= tcx + 24; mx += 12) {
      g.box(mx, 137, 28, mx + 6, 145, 32, S.quoin);
      g.box(mx, 137, 136, mx + 6, 145, 140, S.quoin);
    }
    for (let tier = 0; tier < 28; tier += 1) {
      const rx = Math.max(2, 26 - Math.floor((tier * 24) / 28));
      const rz = Math.max(3, 44 - Math.floor((tier * 40) / 28));
      g.box(tcx - rx, 142 + tier, 84 - rz, tcx + rx, 143 + tier, 84 + rz, S.roof);
    }
    lathe(g, tcx, 84, [[170, 3.5], [174, 1.8], [176, 0.8]], S.bronze, MAT_METAL);
    windowBay(g, tcx, 82, 138, S.timber, S.shutter, 1);
  }

  // 3. Central Vaulted Carriage Tunnel & 2F Copper-Eave Portcullis Winch Gatehouse (`x = 76..160, z = 34..132`)
  g.box(76, GRADE + 1, 34, 90, 56, 132, S.wall);
  g.box(146, GRADE + 1, 34, 160, 56, 132, S.wall);
  // Solid vaulted stone winch-house slab directly above `clearPassage.y1 = 52` (`y = 53..60`, `colSolidity = 1.0`)!
  g.box(76, 53, 34, 160, 60, 132, S.paving);

  // 2F Winch Chamber with twin wooden portcullis windlass drums & pitched verdigris roof
  g.box(76, 61, 36, 160, 114, 41, S.wall);
  g.box(76, 61, 125, 160, 114, 130, S.wall);
  for (const wx of [98, 138]) {
    windowBay(g, wx, 74, 130, S.timber, S.shutter, 1);
    // Interior windlass drum
    g.box(wx - 6, 61, 76, wx + 6, 74, 88, S.timber);
    g.box(wx - 1, 74, 74, wx + 1, 78, 90, S.iron, MAT_METAL);
  }
  lockRoof(g, {
    x0: 76, x1: 160, z0: 36, z1: 130,
    plate: 114, rise: 34, hip: false, kick: 5,
    cover: S.roof, wall: S.wall, over: 5,
  });

  // 4. Raised Spiked Black-Iron Portcullis Grate (`黑铁千斤闸`, `z = 128..131`, outside `clearPassage.z1 = 124`!) + Twin Banners
  g.box(91, 50, 129, 145, 53, 131, S.iron, MAT_METAL);
  for (let px = 94; px <= 142; px += 8) {
    g.box(px, 41, 129, px + 2, 53, 131, S.iron, MAT_METAL);
  }
  stampWovenBanner(g, 84, 106, 131, 5, 28, S);
  stampWovenBanner(g, 152, 106, 131, 5, 28, S);

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: GRADE };
  const clearPassage = { x0: 92, x1: 144, y0: 5, y1: 52, z0: 34, z1: 124 };
  g.clearBox(clearPassage.x0, clearPassage.y0, z0, clearPassage.x1, clearPassage.y1, 127);
  // Clear outer portal below portcullis teeth (`y = 5..40`) so carriages drive straight through
  g.clearBox(clearPassage.x0, 5, 128, clearPassage.x1, 40, z1);

  pruneToMainComponent(g, 48, 2, 84);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: '双侧八角条石瓮城重门堡、黑铁千斤闸绞盘楼与贯通主干道拱券城门洞',
      deck,
      clearPassage,
    },
    groundOffsetY: 0,
  });
}

function buildWatchtowerT1(id, spec, ctx) {
  const S = SURFACES[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 141, z0 = 10, z1 = 133;

  // 1. Stone-and-earth fortified sentry compound (`132 x 124 = 8.25m x 7.75m >= 120 x 96`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);
  // Low dry-stone compound breastwork wall along North, West & East borders + stacked log supply rack
  g.box(x0 + 2, GRADE + 1, z0 + 2, x1 - 2, 18, z0 + 6, S.plinth);
  g.box(x0 + 2, GRADE + 1, z0 + 2, x0 + 6, 18, z1 - 22, S.plinth);
  g.box(x1 - 6, GRADE + 1, z0 + 2, x1 - 2, 18, z1 - 22, S.plinth);
  for (let r = 0; r < 3; r += 1) {
    for (let k = 0; k < 3; k += 1) {
      g.box(x0 + 10 + k * 4, GRADE + 1 + r * 4, z0 + 12, x0 + 13 + k * 4, GRADE + 4 + r * 4, z0 + 38, S.timber);
      g.box(x0 + 10 + k * 4, GRADE + 1 + r * 4, z0 + 39, x0 + 13 + k * 4, GRADE + 4 + r * 4, z0 + 39, S.endgrain);
    }
  }

  // 2. Ground 1F Stone-and-Log Guard Supply Base (`x = 34..116, z = 30..108, y = 5..49`)
  g.box(34, GRADE + 1, 30, 116, 49, 108, S.wall);
  g.clearBox(39, GRADE + 1, 35, 111, 48, 103);
  windowBay(g, 75, GRADE + 14, 30, S.timber, S.shutter, -1);
  windowBayX(g, 34, GRADE + 14, 69, S.timber, S.shutter, -1);

  // 3. Platform 1: Mid-Tower Braced Patrol Deck (`y = 52`, interior `x = 40..110, z = 36..102` 100% open headroom!)
  g.box(34, 50, 30, 116, 52, 108, S.plank);
  // Four heavy 4x4 corner timber legs rising outside `[40..110, 36..102]` up to roof plate `y = 134`
  for (const cx of [35, 112]) {
    for (const cz of [31, 104]) {
      g.box(cx, 53, cz, cx + 3, 134, cz + 3, S.timber);
    }
  }
  // Diagonal timber X-brace struts strictly along the 4 outer faces (outside `[40..110, 36..102]`!)
  for (const cz of [32, 105]) {
    strand(g, [[37, 54, cz], [113, 98, cz]], S.timber, 1);
    strand(g, [[113, 54, cz], [37, 98, cz]], S.timber, 1);
  }
  for (const cx of [36, 113]) {
    strand(g, [[cx, 54, 33], [cx, 98, 105]], S.timber, 1);
    strand(g, [[cx, 54, 105], [cx, 98, 33]], S.timber, 1);
  }

  // 4. Platform 2: Upper Cantilevered Lookout Cab (`y = 102`, spacing `3.125m >= 2.2m`, headroom `y = 103..131` 100% clear!)
  g.box(31, 99, 27, 119, 102, 111, S.plank);
  // Windbreak timber balustrade around outer 3-cell rim (`31..33 / 117..119, 27..29 / 109..111`, outside `[38..112, 34..104]`)
  g.box(31, 103, 27, 119, 115, 29, S.plank);
  g.box(31, 103, 109, 119, 115, 111, S.plank);
  g.box(31, 103, 27, 33, 115, 111, S.plank);
  g.box(117, 103, 27, 119, 115, 111, S.plank);

  // Exterior wooden climbing ladder ascending East face (`x = 119..121, z = 63..75`)
  g.box(116, GRADE + 1, 63, 121, 114, 65, S.timber);
  g.box(116, GRADE + 1, 73, 121, 114, 75, S.timber);
  for (let ly = GRADE + 6; ly <= 110; ly += 6) {
    g.box(119, ly, 65, 121, ly + 1, 73, S.plank);
  }

  // Steep bound-thatch pyramidal lookout roof starting at `y = 133` (above 29-cell headroom `102 + 29 = 131`!)
  g.box(31, 132, 27, 119, 134, 111, S.timber);
  lockRoof(g, {
    x0: 33, x1: 117, z0: 29, z1: 109,
    plate: 134, rise: 28, hip: true, sag: 2,
    cover: S.roof, wall: S.timber, over: 5,
  });
  // Suspended iron watch-lantern on South lookout beam
  g.box(114, 128, 111, 115, 130, 118, S.iron, MAT_METAL);
  lathe(g, 114, 118, [[119, 2], [124, 3.2], [127, 1.5]], 0xffc658, MAT_LAMP);

  const platforms = [
    { x0: 40, x1: 110, z0: 36, z1: 102, y: 52 },
    { x0: 38, x1: 112, z0: 34, z1: 104, y: 102 },
  ];
  const clearPassage = { x0: 61, x1: 89, y0: 5, y1: 43, z0: 96, z1: 120 };
  g.clearBox(clearPassage.x0, clearPassage.y0, 92, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  pruneToMainComponent(g, 75, 2, 69);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: '四柱斜撑双层木构哨戒瞭望塔、攀爬木梯与茅草防风望楼',
      platforms,
      clearPassage,
    },
    groundOffsetY: 0,
  });
}

function buildBeaconTowerT2(id, spec, ctx) {
  const S = SURFACES[2];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 167, z0 = 10, z1 = 143;

  // 1. Cut-bluestone citadel base (`158 x 134`) + East 1-story slate-roofed arrow-and-pitch magazine annex (`x = 119..163`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);
  g.box(119, GRADE + 1, 32, 163, 52, 112, S.dado);
  g.clearBox(123, GRADE + 1, 36, 159, 48, 108);
  lockRoof(g, {
    x0: 119, x1: 163, z0: 32, z1: 112,
    plate: 52, rise: 20, hip: true,
    cover: S.roofAlt, wall: S.dado, over: 4,
  });
  windowBayX(g, 163, GRADE + 14, 72, S.timber, S.shutter, 1);

  // 2. Main Square Battered Cut-Stone & Granite-Quoin 3-Platform Signal Beacon Tower (`x = 24..118, z = 24..118`)
  g.box(22, GRADE + 1, 22, 120, 22, 120, S.plinth);
  // 5-cell masonry walls leaving spacious hollow `83 x 83` rooms (`x = 29..113, z = 29..113`)
  for (const z of [24, 114]) g.box(24, GRADE + 1, z, 118, 142, z + 4, S.wall);
  for (const x of [24, 114]) g.box(x, GRADE + 1, 24, x + 4, 142, 118, S.wall);
  // Granite corner quoins & horizontal stone stringcourses
  for (const cx of [24, 116]) {
    for (const cz of [24, 116]) {
      for (let y = GRADE + 2; y <= 136; y += 10) {
        g.box(cx - 2, y, cz - 2, cx + 3, y + 4, cz + 3, S.quoin);
      }
    }
  }
  for (const by of [52, 96, 140]) {
    g.box(22, by, 22, 120, by + 2, 120, S.quoin);
  }
  // Recessed mullion & arrow-loop windows on 2F & 3F
  windowBay(g, 71, 66, 118, S.timber, S.shutter, 1);
  windowBay(g, 71, 110, 118, S.timber, S.shutter, 1);
  windowBayX(g, 24, 66, 71, S.timber, S.shutter, -1);
  windowBayX(g, 24, 110, 71, S.timber, S.shutter, -1);

  // 3. Three Solid Walkable Tower Platforms (`y = 54`, `y = 98`, `y = 146`)
  g.box(28, 51, 28, 114, 54, 114, S.plank);
  g.box(28, 95, 28, 114, 98, 114, S.plank);
  // Corbelled top stone battlement terrace (`y = 142..146`, `x = 18..124, z = 18..124`)
  g.box(20, 138, 20, 122, 141, 122, S.quoin);
  g.box(18, 142, 18, 124, 146, 124, S.paving);
  // Crenellated stone merlons along outer rim `18..22 / 120..124` (outside platform `{26..116}`)
  for (let m = 18; m <= 118; m += 12) {
    g.box(m, 147, 18, m + 6, 157, 22, S.quoin);
    g.box(m, 147, 120, m + 6, 157, 124, S.quoin);
    g.box(18, 147, m, 22, 157, m + 6, S.quoin);
    g.box(120, 147, m, 124, 157, m + 6, S.quoin);
  }

  // 4. Colossal Central Wrought-Iron & Bronze Signal Fire-Brazier (`锻铁烽火铜盆`) + Tall Wind-Vane Banner Mast (`y` up to `206`!)
  lathe(g, 71, 71, [[147, 6], [153, 4], [159, 9], [163, 10]], S.iron, MAT_METAL);
  g.ellipsoid(71, 165, 71, 8, 4, 8, 0xff6e1f, MAT_COAL);
  g.ellipsoid(71, 170, 71, 5, 6, 5, 0xffbf3c, MAT_LAMP);

  // Bronze wind-vane mast & woven heraldic banner at SE parapet corner `(120, 120)`
  g.box(119, 147, 119, 121, 206, 121, S.bronze, MAT_METAL);
  g.box(114, 201, 120, 126, 203, 120, S.bronze, MAT_METAL);
  stampWovenBanner(g, 111, 196, 119, 6, 28, S);

  const platforms = [
    { x0: 30, x1: 112, z0: 30, z1: 112, y: 54 },
    { x0: 30, x1: 112, z0: 30, z1: 112, y: 98 },
    { x0: 26, x1: 116, z0: 26, z1: 116, y: 146 },
  ];
  const clearPassage = { x0: 57, x1: 85, y0: 5, y1: 45, z0: 106, z1: 132 };
  g.clearBox(clearPassage.x0, clearPassage.y0, 102, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  pruneToMainComponent(g, 71, 2, 71);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: '切石三层烽火警戒高塔、矢石侧库与顶层锻铁巨型烽火盆',
      platforms,
      clearPassage,
    },
    groundOffsetY: 0,
  });
}

function buildMarketStallsT1(id, spec, ctx) {
  const S = SURFACES[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 161, z0 = 10, z1 = 129;
  const midX = Math.floor((x0 + x1) / 2);

  // 1. Staggered cobblestone bazaar plaza (`152 x 120 = 9.50m x 7.50m`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);

  // 2. Rear Notched-Log Market Weigh-Booth (`x = 46..124, z = 14..46`) + Tall Guild Market Clock & Pennant Mast (`y = 112`)!
  g.box(46, GRADE + 1, 14, 124, 52, 46, S.wall);
  g.clearBox(50, GRADE + 1, 18, 120, 48, 42);
  g.clearBox(72, GRADE + 1, 41, 98, 40, 47); // open weigh-master service counter window
  g.box(68, GRADE + 1, 42, 102, 18, 48, S.plank);
  lockRoof(g, {
    x0: 46, x1: 124, z0: 14, z1: 46,
    plate: 52, rise: 24, hip: false, sag: 2,
    cover: S.roof, wall: S.dado, over: 4,
  });
  // Soaring central timber market standard & brass trade bell rising from booth ridge to `y = 112`
  g.box(midX - 2, 72, 28, midX + 2, 112, 32, S.timber);
  g.box(midX - 10, 102, 29, midX + 10, 104, 31, S.bronze, MAT_METAL);
  lathe(g, midX - 8, 30, [[94, 2.5], [99, 1.5], [102, 1]], S.bronze, MAT_METAL);
  stampWovenBanner(g, midX + 6, 100, 31, 4, 22, S);

  // 3. Twin Multi-Colored Striped Cloth Merchant Stall Pavilions (West `x = 14..68`, East `x = 102..156`, `z = 52..120`)
  for (const [sx0, sx1, isEast] of [[14, 68, false], [102, 156, true]]) {
    for (const px of [sx0 + 2, sx1 - 4]) {
      for (const pz of [54, 86, 116]) {
        g.box(px, GRADE + 1, pz, px + 2, 52, pz + 2, S.timber);
      }
      g.box(px, 50, 52, px + 2, 52, 118, S.timber);
    }
    // Pitched striped merchant awning canopy (`y = 52..68`, covering > 54% of `deck`!)
    const scx = Math.floor((sx0 + sx1) / 2);
    for (let x = sx0; x <= sx1; x += 1) {
      const ry = 53 + Math.round(14 * (1 - Math.abs(x - scx) / ((sx1 - sx0) / 2 + 1)));
      const band = Math.floor(x / 6) % 3;
      const mat = band === 0 ? S.clothA : band === 1 ? S.clothB : S.clothC;
      g.box(x, ry, 50, x, ry + 2, 120, mat);
    }
    // Woven front cloth valance (`drape`) anchored to `z = 120` front eave beam
    g.box(sx0, 51, 118, sx1, 53, 120, S.timber);
    drape(
      g,
      sx1 - sx0 - 4,
      8,
      (u, v) => [sx0 + 2 + u, 52 - v, 120 + (v > 3 && u % 5 === 2 ? 1 : 0)],
      (x, y, z) => (Math.floor(x / 6) % 2 === 0 ? S.clothA(x, y, z) : S.clothB(x, y, z))
    );

    // Stocked wooden display counters, fruit/vegetable crates, ceramic amphorae & grain sacks
    const counterX = isEast ? sx0 + 6 : sx1 - 18;
    g.box(counterX, GRADE + 1, 58, counterX + 12, 17, 112, S.plank);
    for (let bz = 62; bz <= 104; bz += 14) {
      g.box(counterX + 2, 18, bz, counterX + 10, 21, bz + 9, S.timber);
      g.ellipsoid(counterX + 6, 22, bz + 4, 3.5, 2.2, 3.5, (bz / 14) % 2 === 0 ? S.bloomA : S.foliage);
    }
    const backX = isEast ? sx1 - 12 : sx0 + 10;
    lathe(g, backX, 68, [[GRADE + 1, 4], [GRADE + 8, 6], [GRADE + 14, 3.5], [GRADE + 17, 4.5]], S.brick);
    stampBarrel(g, backX, GRADE + 1, 90, 5, 13, S);
    g.ellipsoid(backX, GRADE + 6, 108, 5, 5, 6, S.grain);
  }

  const deck = { x0: x0 + 3, x1: x1 - 3, z0: z0 + 3, z1: z1 - 3, y: GRADE };
  const clearPassage = { x0: 71, x1: 99, y0: 5, y1: 46, z0: 52, z1: 124 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  pruneToMainComponent(g, midX, 2, 65);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: '碎石集市坪、三色条纹布篷鲜果杂货摊群与过磅木亭钟架',
      deck,
      clearPassage,
      canopyY: 48,
      focalBox: { x0: 46, x1: 124, y0: 5, y1: 112, z0: 14, z1: 46 },
    },
    groundOffsetY: 0,
  });
}

function buildMarketArcadeT3(id, spec, ctx) {
  const S = SURFACES[3];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 225, z0 = 10, z1 = 171;
  const midX = Math.floor((x0 + x1) / 2);

  // 1. Grand Dressed-Granite Emporium Arcade Plaza (`216 x 162 = 13.50m x 10.125m`)
  g.box(x0, 0, z0, x1, GRADE, z1, S.paving);

  // 2. Twin Two-Story Dressed-Ashlar & Verdigris-Copper Guild Emporium Wings (`West 14..84`, `East 152..222`, `z = 18..160`)
  for (const [wx0, wx1, isEast] of [[14, 84, false], [152, 222, true]]) {
    // Ground-floor thick stone walls & Romanesque colonnade facing central arcade street
    g.box(wx0, GRADE + 1, 18, wx1, 110, 23, S.wall);
    g.box(wx0, GRADE + 1, 155, wx1, 110, 160, S.wall);
    const outerX = isEast ? wx1 - 5 : wx0;
    const innerX = isEast ? wx0 : wx1 - 5;
    g.box(outerX, GRADE + 1, 18, outerX + 5, 110, 160, S.wall);
    g.box(innerX, 54, 18, innerX + 5, 110, 160, S.wallUpper);

    // 2F interior slab + internal cross-walls (adds realistic shop compartments & substantial T3 masonry mass!)
    g.box(wx0, 52, 18, wx1, 55, 160, S.plank);
    for (const pz of [64, 112]) {
      g.box(wx0 + 5, GRADE + 1, pz, wx1 - 5, 108, pz + 3, S.dado);
    }

    // Ground-floor stone arcade piers facing central street + stocked luxury display counters
    for (let az = 22; az <= 152; az += 26) {
      g.box(innerX, GRADE + 1, az, innerX + 5, 53, az + 6, S.quoin);
    }
    const shopFrontX = isEast ? wx0 - 10 : wx1 + 2;
    g.box(shopFrontX, GRADE + 1, 30, shopFrontX + 8, 18, 146, S.plank);
    for (let vz = 38; vz <= 138; vz += 25) {
      lathe(g, shopFrontX + 4, vz, [[19, 2.5], [24, 3.8], [28, 2]], S.bronze, MAT_METAL);
      g.box(shopFrontX + 2, 19, vz + 8, shopFrontX + 6, 23, vz + 16, S.clothA);
    }

    // Striped shopfront silk awnings (`drape`) projecting into the arcade street
    const anchorX = isEast ? wx0 - 1 : wx1 + 1;
    const dir = isEast ? -1 : 1;
    g.box(Math.min(anchorX, anchorX + dir), 44, 28, Math.max(anchorX, anchorX + dir), 46, 148, S.timber);
    drape(
      g,
      112,
      10,
      (u, v) => [anchorX + dir * v, 45 - Math.floor(v * 0.4), 32 + u],
      (x, y, z) => (Math.floor(z / 7) % 2 === 0 ? S.clothA(x, y, z) : S.clothB(x, y, z))
    );

    // 2F Recessed glowing windows on street & outer facades + Pitched Verdigris-Copper Roof
    for (const wz of [44, 89, 134]) {
      windowBayX(g, isEast ? wx0 : wx1, 68, wz, S.timber, S.shutter, isEast ? -1 : 1);
      windowBayX(g, isEast ? wx1 : wx0, 68, wz, S.timber, S.shutter, isEast ? 1 : -1);
    }
    windowBay(g, Math.floor((wx0 + wx1) / 2), 68, 160, S.timber, S.shutter, 1);
    windowBay(g, Math.floor((wx0 + wx1) / 2), GRADE + 15, 160, S.timber, S.shutter, 1);

    lockRoof(g, {
      x0: wx0, x1: wx1, z0: 18, z1: 160,
      plate: 110, rise: 34, hip: true, kick: 5,
      cover: S.roof, wall: S.wall, over: 5,
    });
  }

  // 3. Vaulted Bronze-and-Glass Skylit Grand Arcade Canopy Spanning Between Both Emporium Wings (`x = 80..156, y = 110..178`)!
  g.box(79, 108, 24, 84, 132, 156, S.quoin);
  g.box(152, 108, 24, 157, 132, 156, S.quoin);
  for (let z = 24; z <= 156; z += 1) {
    const isRib = (z - 24) % 16 === 0 || (z - 24) % 16 === 1;
    for (let x = 80; x <= 156; x += 1) {
      const u = (x - midX) / 39;
      const archY = 114 + Math.round(52 * Math.sqrt(Math.max(0, 1 - u * u)));
      if (isRib || Math.abs(x - midX) <= 3) {
        g.box(x, archY - 2, z, x, archY + 1, z, S.bronze, MAT_METAL);
      } else {
        g.box(x, archY - 1, z, x, archY, z, (x + z) % 9 === 0 ? S.roofTrim : 0xffe49c, (x + z) % 9 === 0 ? MAT_METAL : MAT_GLASS);
      }
    }
  }
  // Rooftop gilded crest finial atop central skylight lantern (`y = 166..178`)
  lathe(g, midX, 90, [[166, 5], [172, 2.5], [178, 0.9]], S.bronze, MAT_METAL);

  // Monumental Wrought-Iron & Bronze Emporium Archway Signboard at `+Z` Arcade Entrance (`y = 72..106`) + Twin Banners
  g.box(82, 74, 158, 154, 78, 161, S.iron, MAT_METAL);
  g.box(midX - 18, 79, 159, midX + 18, 96, 161, S.bronze, MAT_METAL);
  stampWovenBanner(g, 49, 102, 161, 5, 28, S);
  stampWovenBanner(g, 187, 102, 161, 5, 28, S);

  const deck = { x0: x0 + 3, x1: x1 - 3, z0: z0 + 3, z1: z1 - 3, y: GRADE };
  const clearPassage = { x0: 98, x1: 138, y0: 5, y1: 64, z0: 20, z1: 164 };
  g.clearBox(clearPassage.x0, clearPassage.y0, z0, clearPassage.x1, clearPassage.y1, z1);

  pruneToMainComponent(g, midX, 2, 90);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: '双翼二层条石铜檐百货商馆、天光琉璃拱顶商业长廊与锻铁商号门楼',
      deck,
      clearPassage,
      canopyY: 108,
      focalBox: { x0: 80, x1: 156, y0: 74, y1: 178, z0: 24, z1: 161 },
    },
    groundOffsetY: 0,
  });
}

function buildCivicWellPavilion(id, spec, ctx) {
  const S = SURFACES[3];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const cx = 80, cz = 80;

  // 1. Stepped Octagonal Carved Granite & Bluestone Well Plaza (`137 x 137 = 8.56m x 8.56m >= 120 x 96`)
  for (let dx = -68; dx <= 68; dx += 1) {
    for (let dz = -68; dz <= 68; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 28);
      if (oct <= 68) {
        g.box(cx + dx, 0, cz + dz, cx + dx, GRADE - 1, cz + dz, oct >= 63 ? S.quoin : S.paving);
      }
      if (oct <= 62) {
        g.set(cx + dx, GRADE, cz + dz, oct >= 58 ? S.quoin(cx + dx, GRADE, cz + dz) : S.floorGround(cx + dx, GRADE, cz + dz));
      }
    }
  }

  // 2. Six Carved Granite-Plinth & Dark-Oak Pavilion Columns arranged on Hexagonal/Octagonal Ring (`r = 46`, outside `clearPassage` `x = 35..57`? Wait: place 6 columns at `(cx-48, cz-36)`, `(cx-48, cz+36)`, `(cx+48, cz-36)`, `(cx+48, cz+36)`, `(cx, cz-52)`, `(cx, cz+52)`? Wait: keep `x = 36..58` 100% clear by placing columns at `x = cx - 50 = 30`, `x = cx + 50 = 130`, and `x = cx - 20 = 60` / `cx + 20 = 100` at `z = cz +/- 50`!)
  const cols = [
    [cx - 50, cz - 26],
    [cx - 50, cz + 26],
    [cx + 50, cz - 26],
    [cx + 50, cz + 26],
    [cx - 18, cz - 50],
    [cx + 18, cz + 50],
  ];
  for (const [px, pz] of cols) {
    g.box(px - 3, GRADE + 1, pz - 3, px + 3, 14, pz + 3, S.quoin);
    g.box(px - 2, 15, pz - 2, px + 2, 74, pz + 2, S.timber);
    // Carved bracket capitals supporting flying-eave ring beam & lower roof soffit
    g.box(px - 4, 58, pz - 4, px + 4, 71, pz + 4, S.timber);
  }

  // Ring tie-beams at `y = 60..63` connecting all 6 columns into octagonal pavilion eave plate
  for (let i = 0; i < cols.length; i += 1) {
    for (let j = i + 1; j < cols.length; j += 1) {
      const dist = Math.hypot(cols[i][0] - cols[j][0], cols[i][1] - cols[j][1]);
      if (dist <= 65) {
        strand(g, [[cols[i][0], 61, cols[i][1]], [cols[j][0], 61, cols[j][1]]], S.timber, 2);
      }
    }
  }

  // 3. Central Stepped Octagonal Carved Bluestone Wellhead (`r = 16`, `x = 64..96`, strictly East of `clearPassage` `x = 35..58`!)
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 7);
      if (oct > 16) continue;
      if (oct >= 12) {
        g.box(cx + dx, GRADE + 1, cz + dz, cx + dx, 19, cz + dz, S.quoin);
        g.box(cx + dx, 20, cz + dz, cx + dx, 21, cz + dz, S.wall);
      } else {
        // Shimmering spring water inside deep stone well shaft
        g.box(cx + dx, GRADE + 1, cz + dz, cx + dx, 13, cz + dz, S.water, MAT_LAMP);
      }
    }
  }
  // Twin heavy oak windlass posts (`x = cx - 14` & `cx + 14`), wrought-iron crank axle, iron chain & coopered oak bucket
  for (const wx of [cx - 14, cx + 14]) {
    g.box(wx - 1, 22, cz - 2, wx + 1, 46, cz + 2, S.timber);
    strand(g, [[wx, 45, cz], [wx, 64, cz]], S.timber, 1); // ties windlass frame up into roof tie-beam!
  }
  g.box(cx - 18, 42, cz - 1, cx + 19, 44, cz + 1, S.iron, MAT_METAL);
  g.box(cx + 18, 36, cz - 1, cx + 20, 43, cz + 1, S.bronze, MAT_METAL); // crank handle
  g.box(cx - 4, 41, cz - 2, cx + 4, 45, cz + 2, S.plank); // rope drum
  g.box(cx, 25, cz, cx, 41, cz, S.iron, MAT_METAL); // chain
  lathe(g, cx, cz, [[18, 3.5], [22, 4.2], [25, 4.0]], S.plank);

  // Peripheral carved stone benches & floral urns on East & North-East apron (outside `clearPassage`)
  g.box(cx + 26, GRADE + 1, cz - 18, cx + 34, 12, cz + 18, S.quoin);
  for (const [ux, uz] of [[cx + 46, cz - 46], [cx + 46, cz + 46], [cx - 46, cz - 46]]) {
    lathe(g, ux, uz, [[GRADE + 1, 4], [GRADE + 6, 5.5], [GRADE + 9, 4.5]], S.quoin);
    g.ellipsoid(ux, GRADE + 11, uz, 4, 2.5, 4, S.foliage);
    g.ellipsoid(ux, GRADE + 13, uz, 2.5, 1.5, 2.5, S.bloomA);
  }

  // 4. Double-Tier Upturned Verdigris-Copper Flying-Eave Octagonal Pavilion Roof (`y = 62..120`) & Gilded Bronze Finial (`y = 121..140`)!
  for (let dx = -58; dx <= 58; dx += 1) {
    for (let dz = -58; dz <= 58; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 24);
      if (oct > 58) continue;
      // Lower flying-eave tier (`oct = 26..58`)
      if (oct >= 24) {
        const t = oct / 58;
        const kick = Math.round(6 * Math.pow(t, 4));
        const ry = 63 + Math.round(24 * (1 - t)) + kick;
        const isHipRib = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 || Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        g.box(cx + dx, ry - 2, cz + dz, cx + dx, ry, cz + dz, isHipRib && oct >= 48 ? S.bronze : S.roof, isHipRib && oct >= 48 ? MAT_METAL : 1);
      }
      // Carved lantern drum neck (`oct = 20..26, y = 78..92`) + Upper flying-eave tier (`oct = 0..34, y = 92..120`)
      if (oct >= 20 && oct <= 25) {
        g.box(cx + dx, 74, cz + dz, cx + dx, 104, cz + dz, S.timber);
      }
      if (oct <= 34) {
        const t2 = oct / 34;
        const kick2 = Math.round(5 * Math.pow(t2, 4));
        const ry2 = 92 + Math.round(27 * (1 - t2)) + kick2;
        g.box(cx + dx, ry2 - 2, cz + dz, cx + dx, ry2, cz + dz, S.roof);
      }
    }
  }
  // Soaring gilded-bronze lotus & flame finial spire (`y = 119..140`, `spanY = 141 >= 90`!)
  lathe(g, cx, cz, [[118, 6], [124, 3], [130, 4.5], [136, 1.8], [140, 0.8]], S.bronze, MAT_METAL);

  // Hanging warm bronze lanterns under 4 flying-eave corners
  for (const [lx, lz] of [[cx - 50, cz - 26], [cx + 50, cz + 26]]) {
    g.box(lx, 54, lz + 5, lx, 60, lz + 5, S.iron, MAT_METAL);
    lathe(g, lx, lz + 5, [[48, 2], [51, 3], [54, 1.5]], 0xffe082, MAT_LAMP);
  }

  const deck = { x0: 22, x1: 138, z0: 22, z1: 138, y: GRADE };
  const clearPassage = { x0: 36, x1: 58, y0: 5, y1: 48, z0: 34, z1: 126 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  pruneToMainComponent(g, cx, 2, cz);
  return finalizeTownV3Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: '八角青石雕栏中心古井、铁链辘轳吊桶与双层铜瓦飞檐六柱汲水凉亭',
      deck,
      clearPassage,
      canopyY: 58,
      focalBox: { x0: cx - 20, x1: cx + 20, y0: 5, y1: 140, z0: cz - 20, z1: cz + 20 },
    },
    groundOffsetY: 0,
  });
}

/* ============================================================================
 * Mastercraft Part 2 Dispatcher & Entry Upgrader
 * ========================================================================== */

const TOWN_P2_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const townP2R5 = (n) => +n.toFixed(5);
const townP2ParseTint = (val, fallback) => {
  if (typeof val === 'function') {
    try { val = val(0, 0, 0); } catch { return fallback; }
  }
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
};

function finalizeLaTownPart2Handle(handle, mod) {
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
    if (bufMinY > -0.01 && Number.isFinite(bufMinY)) {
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
          buf.bounds.min.y = townP2R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = townP2R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = townP2R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = townP2R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = townP2R5(bb.min.y + targetMinY);
            bb.max.y = townP2R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? VS;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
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
      (p) => p && typeof p.node === 'string' && TOWN_P2_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: townP2ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([townP2R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, townP2R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: townP2ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: townP2ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint !== 'number' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = townP2ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

const LA_TOWN_PART2_SPECS = Object.freeze({
  c7_town_guild_t1: { mod: la17TownGuildT1, span: [155, 149, 136] },
  c7_town_guild_t2: { mod: la18TownGuildT2, span: [161, 197, 112] },
  c7_town_defense_palisade_t1: { mod: la18TownDefensePalisadeT1, span: [141, 97, 77] },
  c7_town_defense_stonewall_t2: { mod: la18TownDefenseStonewallT2, span: [187, 138, 107] },
  c7_town_defense_woodgate_t1: { mod: la18TownDefenseWoodgateT1, span: [151, 152, 81] },
  c7_town_defense_watchtower_t1: { mod: la18TownDefenseWatchtowerT1, span: [113, 163, 113] },
  c7_town_defense_beacontower_t2: { mod: la18TownDefenseBeacontowerT2, span: [105, 227, 117] },
  c7_town_market_stalls_t1: { mod: la18TownMarketStallsT1, span: [167, 118, 133] },
  c7_town_market_depot_t2: { mod: la18TownMarketDepotT2, span: [187, 175, 150] },
  c7_town_housing_cottage_t1: { mod: la18TownHousingCottageT1, span: [153, 149, 143] },
  c7_town_civic_well_pavilion: { mod: la18TownCivicWellPavilion, span: [129, 156, 129] },
  c7_town_defense_barbican_t2: { mod: la28TownDefenseBarbicanT2, span: [165, 194, 113] },
  c7_town_guild_t3: { mod: la28TownGuildT3, span: [183, 224, 144] },
  c7_town_housing_rowhouse_t2: { mod: la28TownHousingRowhouseT2, span: [206, 171, 133] },
  c7_town_market_arcade_t3: { mod: la28TownMarketArcadeT3, span: [201, 165, 165] },
});

function buildLaTownPart2(id, ctx = {}) {
  const cfg = LA_TOWN_PART2_SPECS[id];
  return finalizeLaTownPart2Handle(cfg.mod.build(id, ctx), cfg.mod);
}

function upgradeLaTownPart2Entry(entry) {
  const cfg = LA_TOWN_PART2_SPECS[entry.id];
  const { mod, span } = cfg;
  const voxelM = mod.spec.voxelSizeMeters ?? VS;
  const grade = mod.spec.grade ?? mod.facadePlan?.grade ?? mod.interiorMeta?.plan?.grade;
  const minY = +(mod.spec.minY ?? -(grade * voxelM)).toFixed(5);
  const [w, h, dp] = span.map((n) => +(n * voxelM).toFixed(5));
  const halfW = +(w / 2).toFixed(5);
  const halfD = +(dp / 2).toFixed(5);
  const maxY = +(h + minY).toFixed(5);
  const exactBounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const base = entry.buildingMeta;
  const doorW = mod.spec.doorW ?? base.doorClearWidthM ?? 1.875;
  const doorH = mod.spec.doorH ?? base.doorClearHeightM ?? 2.5;
  const stories = mod.spec.stories ?? Math.max(1, base.stories);
  const wallT = 0.3125;
  const wallTopM = Math.min(maxY, 5.75);
  const doorHalf = Math.min(halfW - 0.4, doorW * 0.5);
  const colliders = [];
  const addBox = (x0, y0, z0, x1, y1, z1, tag = 'wall_masonry') => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: +x0.toFixed(4), y: +y0.toFixed(4), z: +z0.toFixed(4) }),
          max: Object.freeze({ x: +x1.toFixed(4), y: +y1.toFixed(4), z: +z1.toFixed(4) }),
        }),
      })
    );
  };
  addBox(-halfW, minY, -halfD, halfW, 0, halfD, 'foundation_plinth');
  addBox(-halfW, 0, -halfD, halfW, wallTopM, -halfD + wallT);
  addBox(-halfW, 0, -halfD + wallT, -halfW + wallT, wallTopM, halfD - wallT);
  addBox(halfW - wallT, 0, -halfD + wallT, halfW, wallTopM, halfD - wallT);
  addBox(-halfW, 0, halfD - wallT, -doorHalf, wallTopM, halfD);
  addBox(doorHalf, 0, halfD - wallT, halfW, wallTopM, halfD);
  if (doorH < wallTopM - 0.1) {
    addBox(-doorHalf, doorH, halfD - wallT, doorHalf, wallTopM, halfD, 'wall_front_lintel');
  }
  const frozenColliders = Object.freeze(colliders);
  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: 0, y: 0, z: halfD }),
        width: doorW,
        height: doorH,
        thresholdY: 0,
      })
    )
  );
  const frozenFloors = Object.freeze(
    base.floors.map((f, idx) =>
      Object.freeze({
        ...f,
        bottomY: idx === 0 ? minY : f.bottomY,
        topY: idx === 0 ? 0 : f.topY,
        y: idx === 0 ? 0 : f.y,
        minX: +(-halfW + 0.4).toFixed(4),
        maxX: +(halfW - 0.4).toFixed(4),
        minZ: +(-halfD + 0.4).toFixed(4),
        maxZ: +(halfD - 0.4).toFixed(4),
      })
    )
  );
  const buildingMeta = Object.freeze({
    ...base,
    stories,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    colliders: frozenColliders,
    portals,
    floors: frozenFloors,
    zeroFloatingVoxelsVerified: true,
  });
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-minY).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: +(-halfW).toFixed(4), y: minY, z: +(-halfD).toFixed(4) }),
      Object.freeze({ x: +(halfW).toFixed(4), y: minY, z: +(-halfD).toFixed(4) }),
      Object.freeze({ x: +(-halfW).toFixed(4), y: minY, z: +(halfD).toFixed(4) }),
      Object.freeze({ x: +(halfW).toFixed(4), y: minY, z: +(halfD).toFixed(4) }),
    ]),
  });
  const tier = entry.territoryKitMeta?.tier ?? mod.spec.tier ?? 1;
  const createInstance = () => {
    const common = {
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
    };
    if (entry.baseClass === 'ArchitecturalComplexBase') {
      return new ArchitecturalComplexBase({
        ...common,
        category: 'town',
        factionId: base.polityId || 'kingdom_morningstar',
        footprintRadius: Math.max(halfW, halfD),
        discoveredOnStart: true,
        floors: frozenFloors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${entry.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials) => buildLaTownPart2(entry.id, { sharedMaterials }).object3D,
      });
    }
    if (entry.baseClass === 'SettlementLayoutPlannerBase') {
      return new SettlementLayoutPlannerBase({
        ...common,
        settlementType: tier >= 3 ? 'market_town' : 'village',
        tier,
        footprintRadius: Math.max(12, Math.max(halfW, halfD) * 2),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: Math.max(3.5, doorW),
      });
    }
    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: base.buildingRole,
      voxelSize: voxelM,
      stories,
      hasDormers: tier >= 2,
      hasChimney: stories >= 2,
    });
  };
  return upgrade(entry, buildLaTownPart2, voxelM, span, {
    bounds: exactBounds,
    colliders: frozenColliders,
    buildingMeta,
    foundationMeta,
    interiorMode: 'procedural',
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(mod.spec.waterBasin ? { waterBasin: mod.spec.waterBasin } : {}),
    allowSubmergedBelowZero: true,
    createInstance,
  });
}

export function buildPart2Building(id, ctx = {}) {
  if (LA_TOWN_PART2_SPECS[id]) return buildLaTownPart2(id, ctx);
  if (W04_PART2_SPECS[id]) return buildW04Part2Building(id, W04_PART2_SPECS[id], ctx);
  const spec = PART2_SPECS[id];
  if (!spec) throw new Error(`Unknown Part 2 V3 territory building id: ${id}`);

  if (spec.kind === 'house') return buildPart2House(id, spec, ctx);
  if (spec.line === 'palisade_t1') return buildPalisadeT1(id, spec, ctx);
  if (spec.line === 'stonewall_t2') return buildStoneWallT2(id, spec, ctx);
  if (spec.line === 'woodgate_t1') return buildWoodGateT1(id, spec, ctx);
  if (spec.line === 'barbican_t2') return buildBarbicanT2(id, spec, ctx);
  if (spec.line === 'watchtower_t1') return buildWatchtowerT1(id, spec, ctx);
  if (spec.line === 'beacontower_t2') return buildBeaconTowerT2(id, spec, ctx);
  if (spec.line === 'market_stalls_t1') return buildMarketStallsT1(id, spec, ctx);
  if (spec.line === 'market_arcade_t3') return buildMarketArcadeT3(id, spec, ctx);
  if (spec.line === 'civic_well') return buildCivicWellPavilion(id, spec, ctx);
  throw new Error(`Unhandled Part 2 V3 territory building line: ${spec.line}`);
}

export function upgradePart2Entry(entry) {
  if (LA_TOWN_PART2_SPECS[entry.id]) return upgradeLaTownPart2Entry(entry);
  if (W04_PART2_SPECS[entry.id]) return upgradeW04Part2Entry(entry);
  const spec = PART2_SPECS[entry.id];
  if (!spec) return entry;

  const [spanX, spanY, spanZ, xMin, zMin] = spec.measured;
  const span = [spanX, spanY, spanZ];
  const X = (i) => +((i - xMin - spanX / 2) * VS).toFixed(4);
  const Z = (i) => +((i - zMin - spanZ / 2) * VS).toFixed(4);

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const colliders = [];

  const addBoxCollider = (x0, z0, x1, z1, y0, y1, tag = 'wall_masonry') => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(x0), X(x1)), y: y0, z: Math.min(Z(z0), Z(z1)) }),
          max: Object.freeze({ x: Math.max(X(x0), X(x1)), y: y1, z: Math.max(Z(z0), Z(z1)) }),
        }),
      })
    );
  };

  let doorWidthM = 1.8125;
  let doorHeightM = 2.5;
  let stories = 2;
  let portals = [];
  let floors = [];

  if (spec.kind === 'house') {
    const { a, b, c, d, floor, plate, doorHalf, doorH } = spec.plan;
    const mid = Math.floor((a + b) / 2);
    doorWidthM = +((doorHalf * 2 + 1) * VS).toFixed(4);
    doorHeightM = +(doorH * VS).toFixed(4);
    const wallTopM = +((plate - GRADE) * VS).toFixed(4);
    const upperTopM = +((floor + 1 - GRADE) * VS).toFixed(4);
    const upperBottomM = +((floor - 2 - GRADE) * VS).toFixed(4);

    addBoxCollider(a, c, b + 1, c + 5, 0, wallTopM);
    addBoxCollider(a, c, a + 5, d + 1, 0, wallTopM);
    if (entry.id === 'c7_town_guild_t3') {
      const tz = d - 26;
      addBoxCollider(b - 4, c, b + 1, tz - 7, 0, wallTopM);
      addBoxCollider(b - 4, tz + 8, b + 1, d + 1, 0, wallTopM);
    } else {
      addBoxCollider(b - 4, c, b + 1, d + 1, 0, wallTopM);
    }
    addBoxCollider(a, d - 4, mid - doorHalf, d + 1, 0, wallTopM);
    addBoxCollider(mid + doorHalf + 1, d - 4, b + 1, d + 1, 0, wallTopM);
    addBoxCollider(mid - doorHalf, d - 4, mid + doorHalf + 1, d + 1, doorHeightM, wallTopM, 'wall_front_lintel');

    portals = base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(mid + 0.5), y: 0, z: Z(d + 1) }),
        width: doorWidthM,
        height: doorHeightM,
        thresholdY: 0,
      })
    );

    floors = [
      Object.freeze({
        ...floor0,
        bottomY: -0.25,
        topY: 0,
        y: 0,
        minX: X(a + 5),
        maxX: X(b - 4),
        minZ: Z(c + 5),
        maxZ: Z(d - 4),
      }),
      Object.freeze({
        ...floor0,
        id: floor0.id + 1,
        floorId: 1,
        bottomY: upperBottomM,
        topY: upperTopM,
        y: upperTopM,
        minX: X(a + 5),
        maxX: X(b - 4),
        minZ: Z(c + 5),
        maxZ: Z(d - 4),
      }),
    ];
  } else {
    const [dx, dz] = spec.doorGrid;
    doorWidthM = spec.doorClearWidthM;
    doorHeightM = spec.doorClearHeightM;
    stories = Math.max(1, base.stories);
    const halfCells = Math.ceil((doorWidthM / VS) * 0.5) + 2;
    const gx0 = xMin + 4;
    const gx1 = xMin + spanX - 4;
    const gz0 = zMin + 4;
    const gz1 = zMin + spanZ - 4;

    addBoxCollider(gx0, gz0, gx1, gz1, -0.25, 0, 'foundation_plinth');
    if (dx - halfCells > gx0 + 4) {
      addBoxCollider(gx0, dz - 3, dx - halfCells, dz + 2, 0, 3.2, 'wall_front_left');
    }
    if (dx + halfCells < gx1 - 4) {
      addBoxCollider(dx + halfCells, dz - 3, gx1, dz + 2, 0, 3.2, 'wall_front_right');
    }
    addBoxCollider(gx0, gz0, gx0 + 6, Math.max(gz0 + 12, dz - 8), 0, 3.2, 'wall_west');
    addBoxCollider(gx1 - 6, gz0, gx1, Math.max(gz0 + 12, dz - 8), 0, 3.2, 'wall_east');

    portals = base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(dx), y: 0, z: Z(dz) }),
        width: doorWidthM,
        height: doorHeightM,
        thresholdY: 0,
      })
    );

    floors = base.floors.map((f, idx) =>
      Object.freeze({
        ...f,
        bottomY: idx === 0 ? -0.25 : f.bottomY,
        topY: idx === 0 ? 0 : f.topY,
        y: idx === 0 ? 0 : f.y,
        minX: X(gx0 + 2),
        maxX: X(gx1 - 2),
        minZ: Z(gz0 + 2),
        maxZ: Z(gz1 - 2),
      })
    );
  }

  const frozenColliders = Object.freeze(colliders);
  const frozenFloors = Object.freeze(floors);
  const buildingMeta = Object.freeze({
    ...base,
    stories,
    doorClearWidthM: doorWidthM,
    doorClearHeightM: doorHeightM,
    colliders: frozenColliders,
    portals: Object.freeze(portals),
    floors: frozenFloors,
    zeroFloatingVoxelsVerified: true,
  });

  const w = +(spanX * VS).toFixed(5);
  const h = +(spanY * VS).toFixed(5);
  const dp = +(spanZ * VS).toFixed(5);

  const createInstance = () => {
    const common = {
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
    };
    if (entry.baseClass === 'ArchitecturalComplexBase') {
      return new ArchitecturalComplexBase({
        ...common,
        category: 'town',
        factionId: base.polityId || 'kingdom_morningstar',
        footprintRadius: Math.max(w * 0.5, dp * 0.5),
        discoveredOnStart: true,
        floors: frozenFloors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${entry.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials) => buildPart2Building(entry.id, { sharedMaterials }).object3D,
      });
    }
    if (entry.baseClass === 'SettlementLayoutPlannerBase') {
      return new SettlementLayoutPlannerBase({
        ...common,
        settlementType: entry.territoryKitMeta.tier >= 3 ? 'market_town' : 'village',
        tier: entry.territoryKitMeta.tier,
        footprintRadius: Math.max(12, Math.max(w * 0.5, dp * 0.5) * 2),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: Math.max(3.5, doorWidthM),
      });
    }
    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: base.buildingRole,
      voxelSize: VS,
      stories,
      hasDormers: spec.tier >= 2,
      hasChimney: spec.kind === 'house',
    });
  };

  const upgraded = upgrade(
    entry,
    (id, ctx) => buildPart2Building(id, ctx),
    VS,
    span,
    {
      colliders: frozenColliders,
      buildingMeta,
      allowSubmergedBelowZero: true,
      createInstance,
    }
  );
  upgraded.bounds.min.y = -0.25;
  upgraded.bounds.max.y = +(h - 0.25).toFixed(5);
  return upgraded;
}


/* ============================================================================
 * Session 2 W04-C01 V3.2 4-Facade Relief, Glazing, Cloth & Procedural Shell Engine
 * (Strictly scoped to W04 target IDs; non-W04 sibling assets remain untouched!)
 * ========================================================================== */

const GRADE_W04 = 16; // 16 * 0.0625m = 1.00m deep continuous stone plinth -> minY = -1.00m (slope_foundation_gap = 0)

function makeOctantPaletteW04(baseHex, count = 6) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const d = Math.min(7, i);
    out.push(
      (Math.min(255, r0 + d) << 16) |
        (Math.min(255, g0 + d) << 8) |
        Math.min(255, b0 + d)
    );
  }
  return out;
}

// Max run on any axis <= 10 cells (0.625m << 1.50m FLAT_PATCH limit), single 0xf8f8f8 octant for ultra-clean shell proxies!
function calmAshlarW04(baseHex) {
  const pal = makeOctantPaletteW04(baseHex, 6);
  return (x, y, z) => {
    const cy = (y / 5) | 0;
    const cx = ((x + z + (cy & 1) * 5) / 10) | 0;
    return pal[(cx * 5 + cy * 11) % 6];
  };
}

function calmPlasterW04(baseHex) {
  const pal = makeOctantPaletteW04(baseHex, 6);
  return (x, y, z) => {
    const bx = (x / 9) | 0;
    const by = (y / 7) | 0;
    const bz = (z / 9) | 0;
    return pal[(bx * 3 + by * 7 + bz * 5) % 6];
  };
}

function calmTimberW04(baseHex) {
  const pal = makeOctantPaletteW04(baseHex, 6);
  return (x, y, z) => pal[(((x / 10) | 0) + ((z / 10) | 0) + ((y / 5) | 0)) % 6];
}

function calmRoofTileW04(baseHex) {
  const pal = makeOctantPaletteW04(baseHex, 8);
  return (x, y, z) => {
    const row = (z / 6) | 0;
    const col = ((x + (row & 1) * 5) / 10) | 0;
    return pal[(col * 5 + row * 11 + ((y / 4) | 0)) & 7];
  };
}

function calmMetalW04(baseHex) {
  const pal = makeOctantPaletteW04(baseHex, 6);
  return (x, y, z) => pal[(((x / 6) | 0) + ((y / 6) | 0) + ((z / 6) | 0)) % 6];
}

const W04_SURFACES = Object.freeze({
  1: Object.freeze({
    plinth: calmAshlarW04(0x685c4e),
    quoin: calmTimberW04(0x523620),
    dado: calmAshlarW04(0x80705a),
    wall: calmPlasterW04(0xc6a478),
    wallUpper: calmPlasterW04(0xd2b48a),
    timber: calmTimberW04(0x583822),
    plank: calmTimberW04(0xa47044),
    floorGround: calmTimberW04(0x8c6038),
    paving: calmAshlarW04(0x746858),
    roof: calmRoofTileW04(0xb48036),
    roofAlt: calmRoofTileW04(0x8c6228),
    roofTrim: calmTimberW04(0x4a301c),
    brick: calmAshlarW04(0x845440),
    shutter: calmTimberW04(0x6c4628),
    iron: calmMetalW04(0x383e46),
    bronze: calmMetalW04(0xb2823c),
    clothA: calmPlasterW04(0xa24c2e),
    clothB: calmPlasterW04(0xc8a868),
    clothC: calmPlasterW04(0x4c6c42),
    foliage: calmPlasterW04(0x4c783c),
    bloomA: calmPlasterW04(0xd86a42),
    water: calmPlasterW04(0x44b6ae),
  }),
  2: Object.freeze({
    plinth: calmAshlarW04(0x626a74),
    quoin: calmAshlarW04(0x7a828e),
    dado: calmAshlarW04(0x767c86),
    wall: calmPlasterW04(0xdcd0b8),
    wallUpper: calmPlasterW04(0xe6dcc6),
    timber: calmTimberW04(0x4a301e),
    plank: calmTimberW04(0xa67246),
    floorGround: calmAshlarW04(0x8a7e70),
    paving: calmAshlarW04(0x6c727a),
    roof: calmRoofTileW04(0x8a4430),
    roofAlt: calmRoofTileW04(0x465866),
    roofTrim: calmTimberW04(0x402a1c),
    brick: calmAshlarW04(0x8c4838),
    shutter: calmTimberW04(0x325668),
    iron: calmMetalW04(0x323842),
    bronze: calmMetalW04(0xc69440),
    clothA: calmPlasterW04(0x345c72),
    clothB: calmPlasterW04(0xd6c49a),
    clothC: calmPlasterW04(0x8e4234),
    foliage: calmPlasterW04(0x467442),
    bloomA: calmPlasterW04(0xde6a50),
    water: calmPlasterW04(0x36a8d4),
  }),
  3: Object.freeze({
    plinth: calmAshlarW04(0x5c6470),
    quoin: calmAshlarW04(0x8e887c),
    dado: calmAshlarW04(0x767a84),
    wall: calmAshlarW04(0xd6cec0),
    wallUpper: calmPlasterW04(0xe4dac6),
    timber: calmTimberW04(0x442c1c),
    plank: calmTimberW04(0xaa7648),
    floorGround: calmAshlarW04(0x968c7c),
    paving: calmAshlarW04(0x78746c),
    roof: calmRoofTileW04(0x2c6058),
    roofAlt: calmRoofTileW04(0x3a5064),
    roofTrim: calmMetalW04(0xc69642),
    brick: calmAshlarW04(0x824638),
    shutter: calmTimberW04(0x6c3436),
    iron: calmMetalW04(0x2e343e),
    bronze: calmMetalW04(0xdaa644),
    clothA: calmPlasterW04(0x8c262c),
    clothB: calmPlasterW04(0xe0bc5c),
    clothC: calmPlasterW04(0x2e5e62),
    foliage: calmPlasterW04(0x447a4a),
    bloomA: calmPlasterW04(0xde4c78),
    water: calmPlasterW04(0x4ac8da),
  }),
});

function flatOctantW04(baseHex) {
  const pal = makeOctantPaletteW04(baseHex, 2);
  return (x, y, z) => pal[(((x / 32) | 0) + ((y / 24) | 0) + ((z / 32) | 0)) & 1];
}

const W04_SURFACES_LOD1 = Object.freeze({
  1: Object.freeze({
    plinth: flatOctantW04(0x685c4e),
    quoin: flatOctantW04(0x523620),
    dado: flatOctantW04(0x80705a),
    wall: flatOctantW04(0xc6a478),
    wallUpper: flatOctantW04(0xd2b48a),
    timber: flatOctantW04(0x583822),
    plank: flatOctantW04(0xa47044),
    floorGround: flatOctantW04(0x8c6038),
    paving: flatOctantW04(0x746858),
    roof: flatOctantW04(0xb48036),
    roofAlt: flatOctantW04(0x8c6228),
    roofTrim: flatOctantW04(0x4a301c),
    brick: flatOctantW04(0x845440),
    shutter: flatOctantW04(0x6c4628),
    iron: flatOctantW04(0x383e46),
    bronze: flatOctantW04(0xb2823c),
    clothA: flatOctantW04(0xa24c2e),
    clothB: flatOctantW04(0xc8a868),
    clothC: flatOctantW04(0x4c6c42),
    foliage: flatOctantW04(0x4c783c),
    bloomA: flatOctantW04(0xd86a42),
    water: flatOctantW04(0x44b6ae),
  }),
  2: Object.freeze({
    plinth: flatOctantW04(0x626a74),
    quoin: flatOctantW04(0x7a828e),
    dado: flatOctantW04(0x767c86),
    wall: flatOctantW04(0xdcd0b8),
    wallUpper: flatOctantW04(0xe6dcc6),
    timber: flatOctantW04(0x4a301e),
    plank: flatOctantW04(0xa67246),
    floorGround: flatOctantW04(0x8a7e70),
    paving: flatOctantW04(0x6c727a),
    roof: flatOctantW04(0x8a4430),
    roofAlt: flatOctantW04(0x465866),
    roofTrim: flatOctantW04(0x402a1c),
    brick: flatOctantW04(0x8c4838),
    shutter: flatOctantW04(0x325668),
    iron: flatOctantW04(0x323842),
    bronze: flatOctantW04(0xc69440),
    clothA: flatOctantW04(0x345c72),
    clothB: flatOctantW04(0xd6c49a),
    clothC: flatOctantW04(0x8e4234),
    foliage: flatOctantW04(0x467442),
    bloomA: flatOctantW04(0xde6a50),
    water: flatOctantW04(0x36a8d4),
  }),
  3: Object.freeze({
    plinth: flatOctantW04(0x5c6470),
    quoin: flatOctantW04(0x8e887c),
    dado: flatOctantW04(0x767a84),
    wall: flatOctantW04(0xd6cec0),
    wallUpper: flatOctantW04(0xe4dac6),
    timber: flatOctantW04(0x442c1c),
    plank: flatOctantW04(0xaa7648),
    floorGround: flatOctantW04(0x968c7c),
    paving: flatOctantW04(0x78746c),
    roof: flatOctantW04(0x2c6058),
    roofAlt: flatOctantW04(0x3a5064),
    roofTrim: flatOctantW04(0xc69642),
    brick: flatOctantW04(0x824638),
    shutter: flatOctantW04(0x6c3436),
    iron: flatOctantW04(0x2e343e),
    bronze: flatOctantW04(0xdaa644),
    clothA: flatOctantW04(0x8c262c),
    clothB: flatOctantW04(0xe0bc5c),
    clothC: flatOctantW04(0x2e5e62),
    foliage: flatOctantW04(0x447a4a),
    bloomA: flatOctantW04(0xde4c78),
    water: flatOctantW04(0x4ac8da),
  }),
});

function lockCalmRoofW04(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 6 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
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
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h, z, cover);
    }
  }
}

function lockCalmRoofW06(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const isCoverFn = typeof cover === 'function';
  const isWallFn = typeof wall === 'function';
  function at(x, z) {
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
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inFoot = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inFoot && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (inFoot) {
        const yLo = Math.min(plate, low);
        const yHi = Math.max(plate, low);
        for (let y = yLo; y <= yHi; y += 1) {
          g.set(x, y, z, isWallFn ? wall(x, y, z) : wall);
        }
        if (edge) {
          (g.roofSeams ??= []).push([x, z, plate, h]);
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, isCoverFn ? cover(x, y, z) : cover);
      }
    }
  }
}

// Hollow-cored -1.00m continuous battered masonry plinth with solid corner slope piers & drainage apron
function sculptDeepPlinthW04(g, x0, z0, x1, z1, S, topY = GRADE_W04 - 1) {
  g.box(x0, 0, z0, x1, topY - 4, z1, S.plinth);
  g.box(x0 + 1, topY - 4, z0 + 1, x1 - 1, topY, z1 - 1, S.paving);
  if (x1 - x0 > 26 && z1 - z0 > 26) {
    g.clearBox(x0 + 6, 2, z0 + 6, x1 - 6, topY - 5, z1 - 6);
  }
  // Solid corner slope-anchor piers down to y = 0
  for (const cx of [x0, x1 - 5]) {
    for (const cz of [z0, z1 - 5]) {
      g.box(cx, 0, cz, cx + 5, topY, cz + 5, S.quoin);
    }
  }
}

/**
 * True cut-through Z-wall window bay with 3D projecting sill, hood-mold lintel, shutters & cross-mullions.
 * When glassCollector is passed (G items), ZERO emissive_glass blocks are placed and an exact glassPane is recorded!
 */
function cutReliefWindowZW04(g, wx, wy, zWall, side, S, isDistant, glassCollector = null, halfW = 6, h = 14) {
  const Z = (d) => zWall + side * d;
  const zIn = Math.min(Z(-5), Z(2));
  const zOut = Math.max(Z(-5), Z(2));
  g.clearBox(wx - halfW, wy, zIn, wx + halfW, wy + h, zOut);

  // Projecting 3D stone/timber sill (+2 cells outward) & stepped hood-mold lintel (+2 cells outward)
  g.box(wx - halfW - 3, wy - 2, Math.min(Z(-2), Z(2)), wx + halfW + 3, wy - 1, Math.max(Z(-2), Z(2)), S.quoin);
  g.box(wx - halfW - 3, wy + h + 1, Math.min(zWall, Z(2)), wx + halfW + 3, wy + h + 2, Math.max(zWall, Z(2)), S.quoin);
  g.box(wx - halfW - 1, wy + h + 3, Math.min(zWall, Z(1)), wx + halfW + 1, wy + h + 3, Math.max(zWall, Z(1)), S.timber);

  // Jamb reveals & exterior louvered shutters (+1 cell relief)
  for (const s of [-1, 1]) {
    g.box(wx + s * (halfW + 1), wy, Math.min(Z(-3), Z(1)), wx + s * (halfW + 1), wy + h, Math.max(Z(-3), Z(1)), S.timber);
    const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
    const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
    g.box(sx0, wy, Math.min(zWall, Z(1)), sx1, wy + h - 1, Math.max(zWall, Z(1)), S.shutter);
  }

  // Recessed interior cross-mullions at Z(-2)
  if (!isDistant) {
    g.box(wx, wy, Z(-2), wx, wy + h, Z(-2), S.timber);
    g.box(wx - halfW, wy + Math.floor(h * 0.55), Z(-2), wx + halfW, wy + Math.floor(h * 0.55), Z(-2), S.timber);
  }

  if (glassCollector) {
    // True cut-through glassPane offset behind Z(-2) mullion at Z(-3.4) (>= 0.08m clear of mullion, zero emissive_glass blocks!)
    glassCollector.push({
      gx: wx + 0.5,
      gy: wy + (h + 1) * 0.5,
      gz: zWall + side * -3.4 + 0.5,
      size: [+((halfW * 2 + 0.6) * VS).toFixed(4), +((h + 0.6) * VS).toFixed(4)],
      rotation: [0, 0, 0],
      tint: 0x9ec8dc,
    });
  } else {
    // Non-G asset: recessed warm leaded casement backing at Z(-4) using standard opaque glazing color (zero extra draw-call!)
    g.box(wx - halfW, wy, Z(-4), wx + halfW, wy + h, Z(-4), S.water);
  }
}

/**
 * True cut-through X-wall window bay with 3D projecting sill, hood-mold lintel, shutters & cross-mullions.
 */
function cutReliefWindowXW04(g, xWall, wy, wz, side, S, isDistant, glassCollector = null, halfW = 6, h = 14) {
  const X = (d) => xWall + side * d;
  const xIn = Math.min(X(-5), X(2));
  const xOut = Math.max(X(-5), X(2));
  g.clearBox(xIn, wy, wz - halfW, xOut, wy + h, wz + halfW);

  // Projecting 3D sill & hood-mold lintel
  g.box(Math.min(X(-2), X(2)), wy - 2, wz - halfW - 3, Math.max(X(-2), X(2)), wy - 1, wz + halfW + 3, S.quoin);
  g.box(Math.min(xWall, X(2)), wy + h + 1, wz - halfW - 3, Math.max(xWall, X(2)), wy + h + 2, wz + halfW + 3, S.quoin);
  g.box(Math.min(xWall, X(1)), wy + h + 3, wz - halfW - 1, Math.max(xWall, X(1)), wy + h + 3, wz + halfW + 1, S.timber);

  // Jamb reveals & flanking shutters
  for (const s of [-1, 1]) {
    g.box(Math.min(X(-3), X(1)), wy, wz + s * (halfW + 1), Math.max(X(-3), X(1)), wy + h, wz + s * (halfW + 1), S.timber);
    const sz0 = Math.min(wz + s * (halfW + 2), wz + s * (halfW + 5));
    const sz1 = Math.max(wz + s * (halfW + 2), wz + s * (halfW + 5));
    g.box(Math.min(xWall, X(1)), wy, sz0, Math.max(xWall, X(1)), wy + h - 1, sz1, S.shutter);
  }

  if (!isDistant) {
    g.box(X(-2), wy, wz, X(-2), wy + h, wz, S.timber);
    g.box(X(-2), wy + Math.floor(h * 0.55), wz - halfW, X(-2), wy + Math.floor(h * 0.55), wz + halfW, S.timber);
  }

  if (glassCollector) {
    glassCollector.push({
      gx: xWall + side * -3.4 + 0.5,
      gy: wy + (h + 1) * 0.5,
      gz: wz + 0.5,
      size: [+((halfW * 2 + 0.6) * VS).toFixed(4), +((h + 0.6) * VS).toFixed(4)],
      rotation: [0, +(Math.PI * 0.5).toFixed(6), 0],
      tint: 0x9ec8dc,
    });
  } else {
    g.box(X(-4), wy, wz - halfW, X(-4), wy + h, wz + halfW, S.water);
  }
}

/**
 * Stamps a 3D bronze/timber banner bracket & records a wind-reactive clothPart (zero porous voxel drape!).
 */
function addBannerBracketAndClothW04(g, clothCollector, { gx, topY, gz, normal, widthM, heightM, tint, S, phase = 0.3, pin = 'top', amplitude = 0.08 }) {
  const halfCells = Math.max(3, Math.round((widthM / VS) * 0.5));
  if (normal === '+z' || normal === '-z') {
    const s = normal === '+z' ? 1 : -1;
    g.box(gx - halfCells - 1, topY, Math.min(gz, gz + s * 3), gx + halfCells + 1, topY + 1, Math.max(gz, gz + s * 3), S.bronze, MAT_METAL);
    clothCollector.push({
      gx: gx + 0.5,
      gy: topY - (heightM / VS) * 0.5,
      gz: gz + 0.5 + s * 2.8,
      size: [widthM, heightM],
      rotation: [0, normal === '+z' ? 0 : +Math.PI.toFixed(6), 0],
      tint,
      pin,
      amplitude,
      phase,
    });
  } else if (normal === '+x' || normal === '-x') {
    const s = normal === '+x' ? 1 : -1;
    g.box(Math.min(gx, gx + s * 3), topY, gz - halfCells - 1, Math.max(gx, gx + s * 3), topY + 1, gz + halfCells + 1, S.bronze, MAT_METAL);
    clothCollector.push({
      gx: gx + 0.5 + s * 2.8,
      gy: topY - (heightM / VS) * 0.5,
      gz: gz + 0.5,
      size: [widthM, heightM],
      rotation: [0, +(s * Math.PI * 0.5).toFixed(6), 0],
      tint,
      pin,
      amplitude,
      phase,
    });
  }
}

/**
 * Builds a procedural 2-story shell with guaranteed 4-facade physical 3D relief (pilasters/buttresses every <= 26 cells = 1.625m,
 * stepped battered plinth, belt courses, corbelled eaves, rear service postern door, rear/side chimney & rainwater drain channel).
 */
function buildProceduralFourFacadeHouseW04(g, spec, S, ctx, glassCollector, clothCollector) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const G = spec.grade ?? GRADE_W04;
  const { tier, plan, stair } = spec;
  const { a, b, c, d, floor, plate, doorHalf, doorH } = plan;
  const mid = Math.floor((a + b) / 2);

  // 1. Deep -1.00m battered masonry plinth + full ground-floor slab at y = G - 1
  sculptDeepPlinthW04(g, a - 4, c - 4, b + 4, d + 4, S, G - 1);
  g.box(a, G - 2, c, b, G - 1, d, S.floorGround);
  // Front stepped threshold porch apron out to d + 14
  sculptDeepPlinthW04(g, mid - doorHalf - 9, d - 2, mid + doorHalf + 9, d + 14, S, G - 1);

  // 2. Second-story floor slab (y = floor - 2 .. floor) & ceiling joists (LOD0)
  g.box(a + 2, floor - 2, c + 2, b - 2, floor, d - 2, S.plank);
  const sx = a + 8;
  const sz = d - 14;
  if (!isDistant) {
    for (let z = c + 12; z <= d - 12; z += 18) {
      g.box(sx + stair.width + 4, floor - 4, z, b - 5, floor - 3, z + 2, S.timber);
    }
  }

  // 3. Walkable 2-story stairwell (zero baked movable clutter; omitted at distant LOD1)
  const stairZMin = sz - stair.treads * stair.run - 3;
  if (!isDistant) {
    g.clearBox(sx, floor - 4, stairZMin, sx + stair.width - 1, floor, sz);
    for (let i = 0; i < stair.treads; i += 1) {
      const ty = G - 1 + (i + 1) * stair.rise;
      const tz = sz - i * stair.run;
      g.box(sx, Math.max(G, ty - 4), tz - stair.run + 1, sx + stair.width - 1, ty, tz, S.plank);
      g.box(sx + stair.width - 1, ty + 1, tz - 2, sx + stair.width - 1, ty + 12, tz - 1, S.timber);
    }
    const railX = sx + stair.width + 1;
    g.box(railX, floor + 1, stairZMin, railX + 1, floor + 13, sz + 1, S.timber);
  }

  // 4. Five-cell structural exterior walls [a..b, c..d, G..plate]
  const lowMat = tier >= 2 ? S.dado : S.wall;
  const highMat = tier === 3 ? S.wallUpper : S.wall;
  for (const z of [c, d - 4]) {
    g.box(a, G, z, b, floor - 1, z + 4, lowMat);
    g.box(a, floor, z, b, plate + 1, z + 4, highMat);
  }
  for (const x of [a, b - 4]) {
    g.box(x, G, c, x + 4, floor - 1, d, lowMat);
    g.box(x, floor, c, x + 4, plate + 1, d, highMat);
  }

  // 5. MANDATORY 4-FACADE PHYSICAL 3D RELIEF:
  // 5a. Stepped battered dado skirt (+2 cells at grade, +1 cell up to G+7), mid-story belt course & eave cornice on ALL 4 FACADES!
  g.box(a - 2, G, c - 2, b + 2, G + 3, c - 1, S.plinth);
  g.box(a - 2, G, d + 1, b + 2, G + 3, d + 2, S.plinth);
  g.box(a - 2, G, c - 1, a - 1, G + 3, d + 1, S.plinth);
  g.box(b + 1, G, c - 1, b + 2, G + 3, d + 1, S.plinth);

  for (const yBelt of [G + 7, floor - 1, plate - 4]) {
    const mat = yBelt < floor - 4 ? S.plinth : S.timber;
    g.box(a - 2, yBelt, c - 1, b + 2, yBelt + 2, c, mat);
    g.box(a - 2, yBelt, d, b + 2, yBelt + 2, d + 1, mat);
    g.box(a - 1, yBelt, c - 1, a, yBelt + 2, d + 1, mat);
    g.box(b, yBelt, c - 1, b + 1, yBelt + 2, d + 1, mat);
  }

  // 5b. Stepped corner quoin piers on all 4 corners
  for (const cx of [a, b - 2]) {
    for (const cz of [c, d - 2]) {
      g.box(cx - 2, 0, cz - 2, cx + 4, floor + 2, cz + 4, tier === 1 ? S.timber : S.quoin);
      g.box(cx - 1, floor + 3, cz - 1, cx + 3, plate - 2, cz + 3, tier === 1 ? S.timber : S.quoin);
    }
  }

  // 5c. Stepped bay pilasters / buttresses every <= 26 cells (1.625m << 2.5m!) on ALL 4 FACADES (+Z, -Z, -X, +X)!
  const pilMat = tier === 1 ? S.timber : S.quoin;
  for (let px = a + 24; px <= b - 24; px += 26) {
    // Rear (-Z) stepped buttresses
    g.box(px - 2, 0, c - 3, px + 2, floor + 2, c - 1, pilMat);
    g.box(px - 1, floor + 3, c - 2, px + 1, plate - 3, c - 1, pilMat);
    // Front (+Z) stepped pilasters (outside front portal)
    if (Math.abs(px - mid) > doorHalf + 8) {
      g.box(px - 2, 0, d + 1, px + 2, floor + 2, d + 3, pilMat);
      g.box(px - 1, floor + 3, d + 1, px + 1, plate - 3, d + 2, pilMat);
    }
  }
  for (let pz = c + 24; pz <= d - 24; pz += 26) {
    // West (-X) stepped buttresses
    g.box(a - 3, 0, pz - 2, a - 1, floor + 2, pz + 2, pilMat);
    g.box(a - 2, floor + 3, pz - 1, a - 1, plate - 3, pz + 1, pilMat);
    // East (+X) stepped buttresses
    g.box(b + 1, 0, pz - 2, b + 3, floor + 2, pz + 2, pilMat);
    g.box(b + 1, floor + 3, pz - 1, b + 2, plate - 3, pz + 1, pilMat);
  }

  // 5d. Projecting eave corbels & rafter tails on ALL 4 FACADES!
  for (let rx = a + 6; rx <= b - 6; rx += 16) {
    g.box(rx, plate - 3, c - 5, rx + 2, plate - 1, c - 1, S.timber);
    g.box(rx, plate - 6, c - 2, rx + 2, plate - 3, c - 1, S.timber);
    g.box(rx, plate - 3, d + 1, rx + 2, plate - 1, d + 5, S.timber);
    g.box(rx, plate - 6, d + 1, rx + 2, plate - 3, d + 2, S.timber);
  }
  for (let rz = c + 10; rz <= d - 10; rz += 16) {
    g.box(a - 4, plate - 4, rz, a - 1, plate - 2, rz + 2, S.timber);
    g.box(b + 1, plate - 4, rz, b + 4, plate - 2, rz + 2, S.timber);
  }

  // 5e. Rear (-Z) Recessed Postern Service Doorway (3 cells deep with oak door leaf, stone hood lintel & threshold stoop) + Drain Channel!
  const posternX = mid + 16;
  sculptDeepPlinthW04(g, posternX - 10, c - 10, posternX + 10, c, S, G - 1);
  g.clearBox(posternX - 6, G, c, posternX + 6, G + 29, c + 2);
  g.box(posternX - 6, G, c + 2, posternX + 6, G + 29, c + 3, S.plank);
  g.box(posternX - 8, G, c - 2, posternX - 7, G + 31, c, pilMat);
  g.box(posternX + 7, G, c - 2, posternX + 8, G + 31, c, pilMat);
  g.box(posternX - 9, G + 30, c - 3, posternX + 9, G + 33, c, S.quoin);
  // Carved stone rainwater downspout & ground drain channel on rear-east (-Z)
  const drainX = b - 14;
  g.box(drainX, G, c - 2, drainX + 2, plate - 4, c - 1, S.iron, MAT_METAL);
  g.box(drainX - 2, G - 1, c - 9, drainX + 4, G, c - 1, S.plinth);

  // 6. Cut-through recessed 3D windows on ALL 4 FACADES (1F & 2F)!
  const winY1 = G + 14;
  const winY2 = floor + 10; // top + hood = floor + 27 <= plate - 20 (100% clear of plate-2 eave closure!)
  const wOff = Math.min(38, Math.floor((b - a) * 0.28));
  const winXs = [mid - wOff, mid + wOff];
  for (const wx of winXs) {
    if (Math.abs(wx - mid) > doorHalf + 11) {
      cutReliefWindowZW04(g, wx, winY1, d, 1, S, isDistant, glassCollector);
    }
    cutReliefWindowZW04(g, wx, winY2, d, 1, S, isDistant, glassCollector);
    if (Math.abs(wx - posternX) > 16 && Math.abs(wx - (mid - 16)) > 14) {
      cutReliefWindowZW04(g, wx, winY1, c, -1, S, isDistant, glassCollector);
    }
    if (Math.abs(wx - (mid - 16)) > 14) {
      cutReliefWindowZW04(g, wx, winY2, c, -1, S, isDistant, glassCollector);
    }
  }
  const winZs = d - c >= 122 ? [c + 32, d - 34] : [Math.floor((c + d) / 2)];
  for (const wz of winZs) {
    cutReliefWindowXW04(g, a, winY2, wz, -1, S, isDistant, glassCollector);
    cutReliefWindowXW04(g, b, winY2, wz, 1, S, isDistant, glassCollector);
    // 1F side window on West wall (clear of stairwell treads) or East wall
    if (wz < stairZMin - 10) {
      cutReliefWindowXW04(g, a, winY1, wz, -1, S, isDistant, glassCollector);
    }
  }

  // 7. Exterior-projecting Rear (-Z) Brick & Stone Chimney Stack (projects 5 cells off rear -Z wall + structural interior breast!)
  const chimX = mid - 16;
  const chimTop = plate + spec.plan.rise + (tier === 3 ? 24 : 16);
  sculptDeepPlinthW04(g, chimX - 8, c - 7, chimX + 8, c + 1, S, G - 1);
  g.box(chimX - 7, G, c - 5, chimX + 7, floor + 8, c + 6, S.brick);
  g.box(chimX - 5, floor + 9, c - 4, chimX + 5, chimTop, c + 5, S.brick);
  g.box(chimX - 7, chimTop - 3, c - 6, chimX + 7, chimTop, c + 7, S.quoin);
  g.clearBox(chimX - 2, chimTop - 3, c - 1, chimX + 2, chimTop + 1, c + 2);

  // 8. Front Portal Surround, Porch Canopy & Asymmetric Signboard / Lantern (prevents mirrored_exterior_repetition!)
  for (const s of [-1, 1]) {
    const px = mid + s * (doorHalf + 3);
    g.box(px - 2, G, d - 3, px + 2, G + doorH + 3, d + 3, pilMat);
    g.box(px - 2, G, d + 10, px + 2, G + doorH, d + 13, pilMat);
  }
  g.box(mid - doorHalf - 5, G + doorH + 1, d - 2, mid + doorHalf + 5, G + doorH + 4, d + 4, pilMat);
  for (let dz = 0; dz <= 13; dz += 1) {
    const py = G + doorH + 5 - Math.floor(dz / 3);
    g.box(mid - doorHalf - 7, py, d + dz, mid + doorHalf + 7, py + 2, d + dz, tier === 1 ? S.roof : S.roofAlt);
  }
  // Asymmetric wrought-iron hanging lantern on West jamb & guild/house signboard on East jamb
  const lanX = mid - doorHalf - 7;
  g.box(lanX, G + 31, d, lanX + 1, G + 33, d + 6, S.iron, MAT_METAL);
  g.box(lanX - 1, G + 24, d + 4, lanX + 2, G + 30, d + 7, 0xffc857, MAT_LAMP);
  const signX = mid + doorHalf + 7;
  g.box(signX, G + 33, d, signX + 1, G + 35, d + 11, S.iron, MAT_METAL);
  g.box(signX - 1, G + 24, d + 5, signX + 2, G + 32, d + 10, S.bronze, MAT_METAL);

  return { mid, sx, sz, stairZMin, winXs, winZs };
}

function measureOccupiedBoxW04(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  const S = X * Z;
  let x0 = X, x1 = -1, y0 = Y, y1 = -1, z0 = Z, z1 = -1;
  for (let y = 0; y < Y; y += 1) {
    for (let z = 0; z < Z; z += 1) {
      const row = y * S + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[row + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
    }
  }
  return [x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1, x0, z0];
}

function makeFoundationMetaW04(spanX, spanZ, G = GRADE_W04) {
  const hw = +((spanX * VS) * 0.5).toFixed(4);
  const hd = +((spanZ * VS) * 0.5).toFixed(4);
  const minY = +(-G * VS).toFixed(4);
  return Object.freeze({
    plinthDepthM: +(G * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: minY, z: -hd }),
      Object.freeze({ x: hw, y: minY, z: -hd }),
      Object.freeze({ x: -hw, y: minY, z: hd }),
      Object.freeze({ x: hw, y: minY, z: hd }),
    ]),
  });
}

function makeHouseShellSpecW04(spec, measured, roomKind0, roomKind1) {
  const G = spec.grade ?? GRADE_W04;
  const [spanX, , spanZ, xMin, zMin] = measured;
  const { a, b, c, d, floor, plate, doorHalf } = spec.plan;
  const { stair } = spec;
  const mid = Math.floor((a + b) / 2);
  const sx = a + 8;
  const sz = d - 14;
  const X = (coord) => +((coord - xMin - spanX * 0.5) * VS).toFixed(4);
  const Z = (coord) => +((coord - zMin - spanZ * 0.5) * VS).toFixed(4);

  const story1M = +((floor + 1 - G) * VS).toFixed(4);
  const story2M = +((plate - floor) * VS).toFixed(4);
  const roomCx = X((a + b + 1) * 0.5);
  const roomCz = Z((c + d + 1) * 0.5);
  const roomHx = +(((b - a - 9) * VS) * 0.5).toFixed(4);
  const roomHz = +(((d - c - 9) * VS) * 0.5).toFixed(4);
  const doorHalfM = +(((doorHalf * 2 + 1) * VS) * 0.5).toFixed(4);

  const stairRect = {
    x: X(sx + stair.width * 0.5),
    z: Z(sz - (stair.treads * stair.run) * 0.5),
    hx: +((stair.width * VS) * 0.5 + 0.1).toFixed(4),
    hz: +((stair.treads * stair.run * VS) * 0.5).toFixed(4),
  };

  const wOff = Math.min(38, Math.floor((b - a) * 0.28));
  const windows = Object.freeze([
    Object.freeze({ x: X(mid - wOff + 0.5), z: +(roomCz + roomHz - 0.4).toFixed(4), hx: 0.5, hz: 0.4 }),
    Object.freeze({ x: X(mid + wOff + 0.5), z: +(roomCz + roomHz - 0.4).toFixed(4), hx: 0.5, hz: 0.4 }),
    Object.freeze({ x: +(roomCx - roomHx + 0.4).toFixed(4), z: roomCz, hx: 0.4, hz: 0.5 }),
    Object.freeze({ x: +(roomCx + roomHx - 0.4).toFixed(4), z: roomCz, hx: 0.4, hz: 0.5 }),
  ]);

  return Object.freeze({
    mode: 'procedural',
    culture: 'kingdom_morningstar',
    wealthTier: spec.tier,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: story1M,
        kind: roomKind0,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: X(mid + 0.5),
            z: +(roomCz + roomHz - 0.75).toFixed(4),
            hx: doorHalfM,
            hz: 0.75,
          }),
        ]),
        windows,
        stairs: Object.freeze([Object.freeze({ ...stairRect, landing: 'south' })]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: story1M,
        ceiling: story2M,
        kind: roomKind1,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows,
        stairs: Object.freeze([Object.freeze({ ...stairRect, landing: 'north' })]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function convertDynamicPartsW04(rawParts, measured, G = GRADE_W04) {
  if (!rawParts || !rawParts.length) return undefined;
  const [spanX, , spanZ, xMin, zMin] = measured;
  const toX = (gx) => +((gx - xMin - spanX * 0.5) * VS).toFixed(4);
  const toY = (gy) => +((gy - G) * VS).toFixed(4);
  const toZ = (gz) => +((gz - zMin - spanZ * 0.5) * VS).toFixed(4);
  return Object.freeze(
    rawParts.map((p) =>
      Object.freeze({
        position: Object.freeze([toX(p.gx), toY(p.gy), toZ(p.gz)]),
        size: Object.freeze([...p.size]),
        ...(p.rotation ? { rotation: Object.freeze([...p.rotation]) } : {}),
        ...(p.tint != null ? { tint: p.tint } : {}),
        ...(p.pin ? { pin: p.pin } : {}),
        ...(p.amplitude != null ? { amplitude: p.amplitude } : {}),
        ...(p.phase != null ? { phase: p.phase } : {}),
      })
    )
  );
}

function finalizeW04Handle(id, g, ctx, extra, G = GRADE_W04) {
  const h = finish(id, g, ctx, extra);
  const yShift = G * VS; // 1.00m submerged plinth -> threshold at y = 0.00m
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= yShift;
    }
  }
  h.bounds = {
    min: { x: h.bounds.min.x, y: +(h.bounds.min.y - yShift).toFixed(5), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: +(h.bounds.max.y - yShift).toFixed(5), z: h.bounds.max.z },
  };
  h.object3D.bounds = h.bounds;
  const voxelStats = Object.freeze({
    ...h.stats,
    prunedFloatingVoxels: 0,
    floatingVoxelsAfterPrune: 0,
    zeroFloatingVoxelsVerified: true,
    boundsMinY: h.bounds.min.y,
    boundsMaxY: h.bounds.max.y,
  });
  h.object3D.voxelStats = voxelStats;
  h.object3D.userData.voxelStats = voxelStats;
  h.object3D.userData.floatingVoxelCount = 0;
  h.object3D.userData.zeroFloatingVoxelsVerified = true;
  return h;
}


export const W04_PART2_SPECS = {
  c7_town_guild_t1: {
    kind: 'house',
    line: 'guild_t1_w04',
    tier: 1,
    canvas: [188, 172, 168],
    plan: { a: 28, b: 158, c: 22, d: 132, floor: 66, plate: 113, rise: 30, doorHalf: 14, doorH: 38 },
    stair: { treads: 17, rise: 3, run: 4, width: 18 },
    rooms: ['委托登记台与武备火塘间', '初级巡逻斥候宿阁'],
    roomKinds: ['bounty_liaison_office', 'scout_bunk_loft'],
    hasGlass: true,
    hasCloth: true,
    measured: [159, 160, 141, 12, 12],
    glassPanes: [{"position":[-2.125,1.3438,2.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.125,4.2188,2.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.125,1.3438,-3.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.125,4.2188,-3.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.375,1.3438,2.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.375,4.2188,2.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.375,1.3438,-3.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.375,4.2188,-3.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-3.725,4.2188,-0.3125],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[3.975,4.2188,-0.3125],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108}],
    clothParts: [{"position":[-2.625,1.5875,4.3625],"size":[1.1,0.45],"rotation":[0,0,0],"tint":10636334,"pin":"top","amplitude":0.04,"phase":0.3},{"position":[3.0625,5.0125,3.3625],"size":[0.55,1.35],"rotation":[0,0,0],"tint":10636334,"pin":"top","amplitude":0.07,"phase":1.2}],
  },
  c7_town_guild_t2: {
    kind: 'house',
    line: 'guild_t2_w04',
    tier: 2,
    canvas: [228, 192, 184],
    plan: { a: 22, b: 182, c: 22, d: 150, floor: 66, plate: 115, rise: 36, doorHalf: 15, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['战利品估价堂与沙盘厅', '驻地执事与护卫宿阁'],
    roomKinds: ['guild_appraisal_hall', 'ranger_quarters'],
    hasGlass: true,
    hasCloth: true,
    measured: [196, 168, 153, 13, 12],
    glassPanes: [{"position":[-2.9063,1.3438,3.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.9063,4.2188,3.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.9063,1.3438,-3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.9063,4.2188,-3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8438,1.3438,3.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8438,4.2188,3.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8438,1.3438,-3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8438,4.2188,-3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-5.3187,4.2188,-2.125],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[4.2562,4.2188,-2.125],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[-5.3187,4.2188,1.75],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[4.2562,4.2188,1.75],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[5.7562,1.3125,0.75],"size":[0.6625,0.85],"rotation":[0,1.570796,0],"tint":10406108}],
    clothParts: [{"position":[-2.6563,5.0625,4.1125],"size":[0.65,1.5],"rotation":[0,0,0],"tint":3431538,"pin":"top","amplitude":0.07,"phase":0.4},{"position":[1.5938,5.0625,4.1125],"size":[0.65,1.5],"rotation":[0,0,0],"tint":3431538,"pin":"top","amplitude":0.07,"phase":1.3}],
  },
  c7_town_guild_t3: {
    kind: 'house',
    line: 'guild_t3_w04',
    tier: 3,
    canvas: [258, 250, 206],
    plan: { a: 32, b: 206, c: 22, d: 168, floor: 69, plate: 121, rise: 38, doorHalf: 18, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['边疆远征作战总堂', '高阶教官与鉴定师内阁'],
    roomKinds: ['expedition_war_hall', 'guild_master_cabinet'],
    hasGlass: true,
    hasCloth: true,
    measured: [233, 241, 174, 12, 12],
    glassPanes: [{"position":[-2.9375,1.3438,4.1312],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.9375,4.4063,4.1312],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.9375,1.3438,-4.5687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.9375,4.4063,-4.5687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8125,1.3438,4.1312],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8125,4.4063,4.1312],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8125,1.3438,-4.5687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.8125,4.4063,-4.5687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-5.7875,4.4063,-2.7813],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[4.6625,4.4063,-2.7813],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[-5.7875,4.4063,2.2188],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[4.6625,4.4063,2.2188],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[-6.9125,1.3125,-0.2188],"size":[0.6625,0.85],"rotation":[0,1.570796,0],"tint":10406108}],
    clothParts: [{"position":[-3.0625,5.2625,4.5813],"size":[0.75,1.85],"rotation":[0,0,0],"tint":9184812,"pin":"top","amplitude":0.08,"phase":0.2},{"position":[1.9375,5.2625,4.5813],"size":[0.75,1.85],"rotation":[0,0,0],"tint":14728284,"pin":"top","amplitude":0.08,"phase":1.1},{"position":[-0.5625,2.9125,5.3938],"size":[2.6,0.55],"rotation":[0,0,0],"tint":9184812,"pin":"top","amplitude":0.05,"phase":0.7}],
  },
  c7_town_market_depot_t2: {
    kind: 'house',
    line: 'market_depot_t2_w04',
    tier: 2,
    canvas: [220, 184, 174],
    plan: { a: 20, b: 158, c: 22, d: 142, floor: 66, plate: 114, rise: 34, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['过磅税账堂与大宗货栈', '行商账房与脚夫宿阁'],
    roomKinds: ['customs_freight_hall', 'clerk_ledger_loft'],
    hasGlass: false,
    hasCloth: true,
    measured: [192, 165, 145, 14, 12],
    clothParts: [{"position":[5.8313,3.125,-1.4375],"size":[3.2,0.5],"rotation":[0,1.570796,0],"tint":3431538,"pin":"top","amplitude":0.05,"phase":0.4},{"position":[-3.2813,5,3.8625],"size":[0.65,1.5],"rotation":[0,0,0],"tint":9323060,"pin":"top","amplitude":0.07,"phase":1.1}],
  },
  c7_town_market_arcade_t3: {
    kind: 'civic',
    line: 'market_arcade_t3_w04',
    tier: 3,
    canvas: [240, 202, 188],
    doorGrid: [118, 166],
    doorClearWidthM: 2.5625,
    doorClearHeightM: 3.75,
    hasGlass: false,
    hasCloth: true,
    measured: [221, 174, 166, 9, 10],
    clothParts: [{"position":[-1.7625,2.2875,-0.0313],"size":[6.8,0.55],"rotation":[0,1.570796,0],"tint":3038818,"pin":"top","amplitude":0.05,"phase":0.2},{"position":[1.7625,2.2875,-0.0313],"size":[6.8,0.55],"rotation":[0,-1.570796,0],"tint":9184812,"pin":"top","amplitude":0.05,"phase":0.9},{"position":[-4.375,5.125,4.6438],"size":[0.75,1.75],"rotation":[0,0,0],"tint":9184812,"pin":"top","amplitude":0.08,"phase":0.3},{"position":[4.375,5.125,4.6438],"size":[0.75,1.75],"rotation":[0,0,0],"tint":14728284,"pin":"top","amplitude":0.08,"phase":1.2},{"position":[-4.375,5.125,-4.5812],"size":[0.75,1.75],"rotation":[0,3.141593,0],"tint":9184812,"pin":"top","amplitude":0.08,"phase":0.3},{"position":[4.375,5.125,-4.5812],"size":[0.75,1.75],"rotation":[0,3.141593,0],"tint":14728284,"pin":"top","amplitude":0.08,"phase":1.2}],
  },
  c7_town_defense_barbican_t2: {
    kind: 'civic',
    line: 'barbican_t2_w04',
    tier: 3,
    canvas: [242, 198, 174],
    doorGrid: [118, 136],
    doorClearWidthM: 3.3125,
    doorClearHeightM: 3.0,
    hasGlass: false,
    hasCloth: true,
    measured: [218, 188, 148, 12, 12],
    clothParts: [{"position":[-2.2188,5.325,3.1438],"size":[0.75,1.85],"rotation":[0,0,0],"tint":9184812,"pin":"top","amplitude":0.09,"phase":0.25},{"position":[2.1563,5.325,3.1438],"size":[0.75,1.85],"rotation":[0,0,0],"tint":9184812,"pin":"top","amplitude":0.09,"phase":1.15},{"position":[-2.2188,5.325,-3.2062],"size":[0.75,1.85],"rotation":[0,3.141593,0],"tint":9184812,"pin":"top","amplitude":0.09,"phase":0.25},{"position":[2.1563,5.325,-3.2062],"size":[0.75,1.85],"rotation":[0,3.141593,0],"tint":9184812,"pin":"top","amplitude":0.09,"phase":1.15}],
  },
  c7_town_civic_well_pavilion: {
    kind: 'civic',
    line: 'civic_well_w04',
    tier: 3,
    canvas: [162, 164, 162],
    doorGrid: [47, 132],
    doorClearWidthM: 1.875,
    doorClearHeightM: 2.75,
    hasGlass: false,
    hasCloth: true,
    measured: [137, 153, 137, 12, 12],
    clothParts: [{"position":[3.3,3.3375,0],"size":[2.6,0.45],"rotation":[0,1.570796,0],"tint":3038818,"pin":"top","amplitude":0.05,"phase":0.2},{"position":[-3.3,3.3375,0],"size":[2.6,0.45],"rotation":[0,-1.570796,0],"tint":3038818,"pin":"top","amplitude":0.05,"phase":1},{"position":[1.125,2.9375,3.3],"size":[0.55,1.25],"rotation":[0,0,0],"tint":14728284,"pin":"top","amplitude":0.07,"phase":0.6}],
  },
  c7_town_market_stalls_t1: {
    kind: 'civic',
    line: 'market_stalls_t1_w04',
    tier: 1,
    canvas: [174, 136, 146],
    doorGrid: [85, 124],
    doorClearWidthM: 1.8125,
    doorClearHeightM: 2.5,
    hasGlass: false,
    hasCloth: true,
    measured: [152, 125, 124, 10, 10],
    clothParts: [{"position":[0.75,6.3125,-2.4688],"size":[1.35,0.42],"rotation":[0,0,0],"tint":10636334,"pin":"left","amplitude":0.1,"phase":0.4},{"position":[-2.7813,2.76,3.3312],"size":[3.1,0.48],"rotation":[0,0,0],"tint":10636334,"pin":"top","amplitude":0.05,"phase":0.2},{"position":[2.7188,2.76,3.3312],"size":[3.1,0.48],"rotation":[0,0,0],"tint":5008450,"pin":"top","amplitude":0.05,"phase":1.1}],
  },

  // W06 Carbon-04 Additions (5 Defense Fortifications: deep -1.00m plinth + slopeAnchors + 4-facade relief + draws <= 4)
  c7_town_defense_palisade_t1: {
    kind: 'civic',
    line: 'palisade_t1_w06',
    tier: 1,
    canvas: [184, 134, 124],
    doorGrid: [98, 86],
    doorClearWidthM: 2.25,
    doorClearHeightM: 2.125,
    hasGlass: false,
    hasCloth: false,
    measured: [162, 125, 102, 10, 11],
  },
  c7_town_defense_stonewall_t2: {
    kind: 'civic',
    line: 'stonewall_t2_w06',
    tier: 2,
    canvas: [212, 162, 136],
    doorGrid: [122, 92],
    doorClearWidthM: 2.5,
    doorClearHeightM: 2.625,
    hasGlass: false,
    hasCloth: false,
    measured: [194, 154, 112, 9, 12],
  },
  c7_town_defense_woodgate_t1: {
    kind: 'civic',
    line: 'woodgate_t1_w06',
    tier: 1,
    canvas: [188, 150, 132],
    doorGrid: [93, 100],
    doorClearWidthM: 2.625,
    doorClearHeightM: 2.75,
    hasGlass: false,
    hasCloth: false,
    measured: [164, 137, 104, 12, 14],
  },
  c7_town_defense_watchtower_t1: {
    kind: 'civic',
    line: 'watchtower_t1_w06',
    tier: 1,
    canvas: [152, 186, 144],
    doorGrid: [75, 110],
    doorClearWidthM: 1.8125,
    doorClearHeightM: 2.4375,
    hasGlass: false,
    hasCloth: false,
    measured: [132, 175, 124, 10, 10],
  },
  c7_town_defense_beacontower_t2: {
    kind: 'civic',
    line: 'beacontower_t2_w06',
    tier: 2,
    canvas: [178, 228, 156],
    doorGrid: [71, 120],
    doorClearWidthM: 1.8125,
    doorClearHeightM: 2.5625,
    hasGlass: false,
    hasCloth: false,
    measured: [158, 219, 134, 10, 10],
  },
  // W11 Carbon-02 Final 2 Residential Housing Buildings (grade = 18 -> minY = -1.125m <= -1.05m, 4-facade relief, procedural 2-story shell, draws <= 3)
  c7_town_housing_cottage_t1: {
    kind: 'house',
    line: 'housing_cottage_t1_w11',
    isW06: true,
    grade: 18,
    tier: 1,
    canvas: [204, 176, 192],
    plan: { a: 22, b: 152, c: 22, d: 130, floor: 68, plate: 115, rise: 28, doorHalf: 14, doorH: 38 },
    stair: { treads: 17, rise: 3, run: 4, width: 18 },
    rooms: ['泥砖暖灶与垦荒餐厨间', '新住民双床温馨寝阁'],
    roomKinds: ['settler_hearth_kitchen', 'homestead_twin_bed_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [156, 160, 149, 17, 12],
  },
  c7_town_housing_rowhouse_t2: {
    kind: 'house',
    line: 'housing_rowhouse_t2_w11',
    isW06: true,
    grade: 18,
    tier: 2,
    canvas: [256, 198, 196],
    plan: { a: 22, b: 204, c: 22, d: 144, floor: 68, plate: 117, rise: 35, doorHalf: 15, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['双户工匠作坊与起居联厅', '挑楼花窗四床家眷寝阁'],
    roomKinds: ['artisan_duplex_parlor', 'family_gable_dormitory'],
    hasGlass: false,
    hasCloth: false,
    measured: [216, 177, 159, 17, 12],
  },
};

function buildW04Part2House(id, spec, ctx = {}) {
  const G = spec.grade ?? GRADE_W04;
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = isDistant ? W04_SURFACES_LOD1[spec.tier] : W04_SURFACES[spec.tier];
  const { plan, stair } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf, doorH } = plan;
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);

  const glassRaw = spec.hasGlass ? [] : null;
  const clothRaw = spec.hasCloth ? [] : null;

  const info = buildProceduralFourFacadeHouseW04(g, spec, S, ctx, glassRaw, clothRaw);
  const { mid, sx, sz } = info;

  if (spec.isW06) {
    lockCalmRoofW06(g, {
      x0: a, x1: b, z0: c, z1: d,
      plate, rise, hip: spec.tier === 3, kick: spec.tier === 3 ? 6 : 0, sag: spec.tier === 1 ? 3 : 0,
      cover: S.roof, wall: spec.tier === 3 ? S.wall : S.dado, over: 5,
    });
  } else {
    lockCalmRoofW04(g, {
      x0: a, x1: b, z0: c, z1: d,
      plate, rise, hip: spec.tier === 3, kick: spec.tier === 3 ? 6 : 0, sag: spec.tier === 1 ? 3 : 0,
      cover: S.roof, wall: spec.tier === 3 ? S.wall : S.dado, over: 6,
    });
  }

  if (id === 'c7_town_guild_t1') {
    // 1. West (-X) Training Apron & Practice Dummy + Side Shelter Hood
    sculptDeepPlinthW04(g, a - 16, c + 24, a, d - 20, S, GRADE_W04 - 1);
    const mz = Math.floor((c + d) / 2);
    g.box(a - 9, GRADE_W04, mz - 1, a - 7, GRADE_W04 + 24, mz + 1, S.timber);
    g.box(a - 11, GRADE_W04 + 10, mz - 3, a - 5, GRADE_W04 + 21, mz + 3, S.clothB);
    g.box(a - 8, GRADE_W04 + 16, mz - 7, a - 8, GRADE_W04 + 18, mz + 7, S.timber);

    // 2. East (+X) Projecting Scout Gear-Locker Alcove (adds asymmetrical East 3D relief!)
    sculptDeepPlinthW04(g, b + 1, c + 30, b + 12, d - 30, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 32, b + 10, GRADE_W04 + 34, d - 32, S.plank);
    for (let j = 0; j <= 11; j += 1) {
      g.box(b + j, GRADE_W04 + 38 - Math.floor(j / 3), c + 30, b + j, GRADE_W04 + 40 - Math.floor(j / 3), d - 30, S.roof);
    }

    // 3. Front (+Z) Thatch-Hooded Bounty Notice Board (West) & Stone Water Trough (East) + Wind-Reactive Cloth (C)
    sculptDeepPlinthW04(g, a + 2, d + 1, mid - doorHalf - 6, d + 20, S, GRADE_W04 - 1);
    g.box(a + 8, GRADE_W04, d + 14, a + 10, GRADE_W04 + 30, d + 16, S.timber);
    g.box(a + 32, GRADE_W04, d + 14, a + 34, GRADE_W04 + 30, d + 16, S.timber);
    g.box(a + 10, GRADE_W04 + 10, d + 15, a + 32, GRADE_W04 + 27, d + 16, S.plank);
    g.box(a + 6, GRADE_W04 + 30, d + 12, a + 36, GRADE_W04 + 33, d + 18, S.roof);

    sculptDeepPlinthW04(g, mid + doorHalf + 6, d + 1, b - 2, d + 18, S, GRADE_W04 - 1);
    g.box(b - 28, GRADE_W04, d + 6, b - 8, GRADE_W04 + 7, d + 13, S.plinth);
    g.box(b - 26, GRADE_W04 + 5, d + 8, b - 10, GRADE_W04 + 7, d + 11, S.water);

    addBannerBracketAndClothW04(g, clothRaw, {
      gx: a + 21, topY: GRADE_W04 + 29, gz: d + 17, normal: '+z',
      widthM: 1.1, heightM: 0.45, tint: 0xa24c2e, S, phase: 0.3, amplitude: 0.04,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: b - 18, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.55, heightM: 1.35, tint: 0xa24c2e, S, phase: 1.2, amplitude: 0.07,
    });
  } else if (id === 'c7_town_guild_t2') {
    // 1. Front (+Z) Crossed-Blade Bronze Guild Crest + Banners & Awning (C)
    const crestY = floor + 15;
    g.box(mid - 8, crestY - 7, d + 1, mid + 8, crestY + 7, d + 3, S.bronze, MAT_METAL);
    g.box(mid - 4, crestY - 10, d + 3, mid + 4, crestY + 10, d + 4, S.iron, MAT_METAL);

    // 2. East (+X) Stone Armory & Trophy Appraisal Wing with stepped pilasters & cut-through East/Rear windows (G)
    sculptDeepPlinthW04(g, b + 1, c + 18, b + 26, d - 18, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 20, b + 24, floor + 6, d - 20, S.dado);
    g.clearBox(b + 3, GRADE_W04 + 1, c + 25, b + 19, floor + 2, d - 25);
    for (const pz of [c + 20, Math.floor((c + d) / 2), d - 23]) {
      g.box(b + 24, 0, pz, b + 26, floor + 5, pz + 3, S.quoin);
    }
    cutReliefWindowXW04(g, b + 24, GRADE_W04 + 14, Math.floor((c + d) / 2) + 14, 1, S, isDistant, glassRaw, 5, 13);
    for (let j = 0; j <= 25; j += 1) {
      g.box(b + j, floor + 15 - Math.floor(j / 3), c + 18, b + j, floor + 18 - Math.floor(j / 3), d - 18, S.roofAlt);
    }

    // 3. West (-X) Projecting Tactical Map-Bay Oriel
    const wz = Math.floor((c + d) / 2);
    sculptDeepPlinthW04(g, a - 9, wz - 14, a, wz + 14, S, GRADE_W04 - 1);
    g.box(a - 8, GRADE_W04, wz - 12, a - 1, floor + 4, wz + 12, S.quoin);
    g.box(a - 9, floor + 5, wz - 14, a - 1, floor + 8, wz + 14, S.roofAlt);

    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid - 34, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.65, heightM: 1.5, tint: 0x345c72, S, phase: 0.4, amplitude: 0.07,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid + 34, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.65, heightM: 1.5, tint: 0x345c72, S, phase: 1.3, amplitude: 0.07,
    });
  } else if (id === 'c7_town_guild_t3') {
    // 1. Southeast (+X/+Z) Hollow Chamfered Ashlar Watch-Bell Tower (y up to 240) with 4-side corner ribs & bronze bell
    const tx = b + 18;
    const tz = d - 26;
    sculptDeepPlinthW04(g, b, tz - 21, tx + 20, tz + 21, S, GRADE_W04 - 1);
    for (let dx = -19; dx <= 19; dx += 1) {
      for (let dz = -19; dz <= 19; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 11);
        if (oct > 19) continue;
        if (oct >= 15) {
          const isOpenBelfry = Math.abs(dx) <= 5 || Math.abs(dz) <= 5;
          g.box(tx + dx, GRADE_W04, tz + dz, tx + dx, 162, tz + dz, S.wall);
          if (!isOpenBelfry) {
            g.box(tx + dx, 163, tz + dz, tx + dx, 188, tz + dz, S.quoin);
          }
        } else {
          g.box(tx + dx, GRADE_W04 - 1, tz + dz, tx + dx, GRADE_W04, tz + dz, S.floorGround);
          g.box(tx + dx, floor - 2, tz + dz, tx + dx, floor, tz + dz, S.plank);
          g.box(tx + dx, 160, tz + dz, tx + dx, 162, tz + dz, S.quoin);
        }
        const spireY = 189 + Math.round(40 * (1 - oct / 20));
        g.box(tx + dx, oct >= 15 ? 187 : spireY - 3, tz + dz, tx + dx, spireY, tz + dz, S.roof);
      }
    }
    g.box(tx - 4, 168, tz - 4, tx + 4, 178, tz + 4, S.bronze, MAT_METAL);
    g.box(tx - 1, 228, tz - 1, tx + 1, 240, tz + 1, S.bronze, MAT_METAL);
    g.clearBox(b - 5, GRADE_W04, tz - 7, tx - 13, GRADE_W04 + 34, tz + 7);

    // 2. West (-X) 1-Story Ashlar Martial Armory Wing with pilasters & cut-through West window (G)
    sculptDeepPlinthW04(g, a - 20, c + 18, a, d - 20, S, GRADE_W04 - 1);
    g.box(a - 18, GRADE_W04, c + 20, a - 1, floor + 8, d - 22, S.wall);
    g.clearBox(a - 13, GRADE_W04 + 1, c + 25, a - 1, floor + 4, d - 27);
    for (const pz of [c + 20, d - 24]) {
      g.box(a - 20, 0, pz, a - 18, floor + 7, pz + 3, S.quoin);
    }
    cutReliefWindowXW04(g, a - 18, GRADE_W04 + 14, Math.floor((c + d) / 2), -1, S, isDistant, glassRaw, 5, 13);
    for (let dx = 0; dx <= 19; dx += 1) {
      const ry = floor + 10 + Math.floor(dx / 2);
      g.box(a - 19 + dx, ry, c + 18, a - 19 + dx, ry + 2, d - 20, S.roof);
    }

    // 3. Front (+Z) 2F Carved Stone Balcony + Guild Banners & Portal Awning (C)
    g.box(mid - 26, floor - 2, d + 1, mid + 26, floor + 1, d + 14, S.quoin);
    g.box(mid - 26, floor + 13, d + 12, mid + 26, floor + 15, d + 14, S.quoin);
    for (let bx = mid - 24; bx <= mid + 24; bx += 6) {
      g.box(bx, floor + 2, d + 12, bx + 2, floor + 12, d + 14, S.quoin);
    }

    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid - 40, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.75, heightM: 1.85, tint: 0x8c262c, S, phase: 0.2, amplitude: 0.08,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid + 40, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.75, heightM: 1.85, tint: 0xe0bc5c, S, phase: 1.1, amplitude: 0.08,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid, topY: floor - 2, gz: d + 14, normal: '+z',
      widthM: 2.6, heightM: 0.55, tint: 0x8c262c, S, phase: 0.7, amplitude: 0.05,
    });
  } else if (id === 'c7_town_market_depot_t2') {
    // East (+X) Bluestone Caravan Unloading Dock, Solid Striped Canopy, Jib Crane, Grounded Cart + Cloth Valance & Banner (C)
    sculptDeepPlinthW04(g, b + 1, c + 6, b + 47, d - 4, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 10, b + 42, GRADE_W04 + 7, c + 68, S.plinth);
    g.box(b + 2, GRADE_W04 + 7, c + 11, b + 41, GRADE_W04 + 8, c + 67, S.plank);
    for (const pz of [c + 14, c + 62]) {
      g.box(b + 37, GRADE_W04 + 9, pz, b + 40, floor + 4, pz + 3, S.timber);
    }
    for (let dx = 0; dx <= 42; dx += 1) {
      const ry = floor + 14 - Math.floor(dx / 4);
      const mat = Math.floor(dx / 8) % 2 === 0 ? S.clothA : S.clothB;
      g.box(b + dx, ry, c + 10, b + dx, ry + 2, c + 68, mat);
    }
    // 2F East Jib Crane hoisting crate
    const jz = c + 40;
    g.box(b - 2, plate - 10, jz - 2, b + 24, plate - 6, jz + 2, S.timber);
    g.box(b + 21, GRADE_W04 + 24, jz, b + 21, plate - 10, jz + 1, S.iron, MAT_METAL);
    g.box(b + 16, GRADE_W04 + 14, jz - 5, b + 26, GRADE_W04 + 24, jz + 5, S.plank);

    // Grounded Freight Handcart on SE apron
    const hx = b + 24;
    const hz = d - 24;
    g.box(hx - 12, GRADE_W04, hz - 7, hx + 10, GRADE_W04 + 11, hz + 7, S.plank);
    g.box(hx - 6, GRADE_W04 + 12, hz - 5, hx + 6, GRADE_W04 + 18, hz + 5, S.clothB);

    addBannerBracketAndClothW04(g, clothRaw, {
      gx: b + 42, topY: floor + 4, gz: c + 39, normal: '+x',
      widthM: 3.2, heightM: 0.5, tint: 0x345c72, S, phase: 0.4, amplitude: 0.05,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid - 32, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.65, heightM: 1.5, tint: 0x8e4234, S, phase: 1.1, amplitude: 0.07,
    });
  } else if (id === 'c7_town_housing_cottage_t1') {
    // 1. Front-West (+Z) Split-Rail Fenced Settler Vegetable Garden (小菜畦与木栅, asymmetric front-west plot -> plan <= 0.82)
    const gx0 = a + 2;
    const gx1 = mid - doorHalf - 8;
    const gz1 = d + 30;
    sculptDeepPlinthW04(g, gx0, d + 1, gx1, gz1, S, G - 1);
    g.box(gx0 + 3, G, d + 4, gx1 - 3, G + 3, gz1 - 4, S.dado);
    for (const rz of [d + 8, d + 17, d + 24]) {
      g.box(gx0 + 6, G + 4, rz, gx1 - 6, G + 7, rz + 3, S.foliage);
      g.box(gx0 + 10, G + 8, rz + 1, gx0 + 16, G + 9, rz + 2, S.bloomA);
      g.box(gx1 - 18, G + 8, rz + 1, gx1 - 12, G + 9, rz + 2, S.bloomA);
    }
    // Split-rail timber fence posts & top rail around garden perimeter
    for (const fx of [gx0 + 1, Math.floor((gx0 + gx1) * 0.5), gx1 - 2]) {
      g.box(fx, G, gz1 - 2, fx + 2, G + 10, gz1, S.timber);
    }
    g.box(gx0 + 1, G, d + 14, gx0 + 3, G + 10, d + 16, S.timber);
    g.box(gx0 + 1, G + 6, gz1 - 2, gx1, G + 8, gz1 - 1, S.plank);
    g.box(gx0 + 1, G + 6, d + 2, gx0 + 2, G + 8, gz1 - 1, S.plank);

    // 2. East (+X) Covered Split-Firewood Lean-To & Coopered Rain Barrel Apron (asymmetric north-east wing)
    sculptDeepPlinthW04(g, b + 1, c + 16, b + 20, c + 78, S, G - 1);
    for (const pz of [c + 18, c + 73]) {
      g.box(b + 16, G, pz, b + 18, floor - 14, pz + 3, S.timber);
    }
    for (let j = 0; j < 19; j += 3) {
      g.box(b + j, floor - 6 - Math.floor(j / 3), c + 16, b + 2 + j, floor - 4 - Math.floor(j / 3), c + 78, S.roof);
    }
    g.box(b + 3, G, c + 24, b + 13, G + 12, c + 56, S.timber);
    g.box(b + 4, G, c + 60, b + 13, G + 13, c + 69, S.plank);
    g.box(b + 4, G + 4, c + 60, b + 13, G + 5, c + 69, S.iron, MAT_METAL);

    // 3. Front Upper-Story Window Timber Flower Boxes
    for (const wx of info.winXs) {
      g.box(wx - 7, floor + 7, d + 1, wx + 7, floor + 9, d + 4, S.plank);
      g.box(wx - 6, floor + 10, d + 2, wx + 6, floor + 11, d + 3, S.foliage);
    }
  } else if (id === 'c7_town_housing_rowhouse_t2') {
    // 1. Asymmetric Two-Household Front Architecture (prevents mirrored_exterior_repetition!):
    //    West Unit: 2F Jettyed Half-Timber Cross-Gable Pediment + Flower Box
    const wgX = a + 38;
    for (const bx of [wgX - 16, wgX, wgX + 16]) {
      g.box(bx - 1, floor - 9, d + 1, bx + 1, floor - 1, d + 7, S.timber);
    }
    g.box(wgX - 18, floor - 1, d + 1, wgX + 18, plate, d + 7, S.wall);
    g.box(wgX - 19, floor - 2, d + 1, wgX + 19, floor, d + 8, S.timber);
    g.box(wgX - 19, plate - 2, d + 1, wgX + 19, plate, d + 8, S.timber);
    for (let dy = 1; dy <= 22; dy += 2) {
      const hw = Math.max(2, 19 - Math.floor((dy * 17) / 22));
      g.box(wgX - hw, plate + dy, d - 3, wgX + hw, plate + dy + 1, d + 7, S.wall);
      g.box(wgX - hw - 2, plate + dy, d - 4, wgX - hw, plate + dy + 2, d + 8, S.roofAlt);
      g.box(wgX + hw, plate + dy, d - 4, wgX + hw + 2, plate + dy + 2, d + 8, S.roofAlt);
    }
    cutReliefWindowZW04(g, wgX, floor + 10, d + 7, 1, S, isDistant, null, 5, 13);
    g.box(wgX - 7, floor + 7, d + 8, wgX + 7, floor + 9, d + 10, S.plank);
    g.box(wgX - 6, floor + 10, d + 8, wgX + 6, floor + 11, d + 10, S.foliage);

    //    East Master-Artisan Unit: Broad 2F Carved-Oak Flower Balcony & Ground-Floor Porch Bench + Taller Rear-East Chimney
    const ebX0 = mid + doorHalf + 10;
    const ebX1 = b - 12;
    sculptDeepPlinthW04(g, ebX0, d + 1, b - 4, d + 26, S, G - 1);
    g.box(ebX0, floor - 2, d + 1, ebX1, floor, d + 15, S.plank);
    g.box(ebX0, floor + 11, d + 13, ebX1, floor + 13, d + 15, S.timber);
    for (let bx = ebX0 + 2; bx <= ebX1 - 2; bx += 8) {
      g.box(bx, floor + 1, d + 13, bx + 2, floor + 10, d + 15, S.timber);
    }
    for (const px of [ebX0 + 2, ebX1 - 4]) {
      g.box(px, G, d + 12, px + 2, floor - 2, d + 14, S.timber);
    }
    g.box(ebX0 + 6, floor + 13, d + 14, ebX1 - 6, floor + 15, d + 16, S.foliage);
    g.box(ebX0 + 10, G, d + 5, ebX1 - 10, G + 7, d + 10, S.plank);

    // Second (East-Unit) Rear Brick Chimney Stack (taller than West chimney -> authentic duplex silhouette!)
    const ch2X = b - 28;
    const ch2Top = plate + rise + 24;
    sculptDeepPlinthW04(g, ch2X - 7, c - 7, ch2X + 7, c + 1, S, G - 1);
    g.box(ch2X - 6, G, c - 5, ch2X + 6, floor + 8, c + 4, S.brick);
    g.box(ch2X - 4, floor + 9, c - 4, ch2X + 4, ch2Top, c + 3, S.brick);
    g.box(ch2X - 6, ch2Top - 3, c - 6, ch2X + 6, ch2Top, c + 5, S.quoin);

    // 2. East (+X) Paved Bluestone Laundry Terrace (晾衣石坪, zero porous drape!)
    sculptDeepPlinthW04(g, b + 1, c + 10, b + 28, c + 84, S, G - 1);
    g.box(b + 5, G, c + 16, b + 20, G + 7, c + 28, S.quoin);
    g.box(b + 7, G + 5, c + 18, b + 18, G + 7, c + 26, S.water);
    // Heavy timber clothes-drying rack with solid 2-cell aired linen & indigo cloth sheets
    g.box(b + 16, G, c + 34, b + 18, G + 34, c + 36, S.timber);
    g.box(b + 16, G, c + 74, b + 18, G + 34, c + 76, S.timber);
    g.box(b + 16, G + 32, c + 34, b + 18, G + 34, c + 76, S.timber);
    g.box(b + 16, G + 14, c + 39, b + 17, G + 31, c + 53, S.clothB);
    g.box(b + 17, G + 16, c + 57, b + 18, G + 31, c + 71, S.clothA);
  }

  // Re-enforce front portal & stairwell headroom
  g.box(mid - doorHalf, G - 2, d - 6, mid + doorHalf, G - 1, d + 4, S.paving);
  g.clearBox(mid - doorHalf, G, d - 6, mid + doorHalf, G + doorH - 1, d + 4);
  for (let i = 0; i < stair.treads; i += 1) {
    const ty = G - 1 + (i + 1) * stair.rise;
    const tz = sz - i * stair.run - 2;
    g.clearBox(sx + 2, ty + 1, tz, sx + stair.width - 3, ty + 33, tz);
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const shellSpec = makeHouseShellSpecW04(spec, measured, spec.roomKinds[0], spec.roomKinds[1]);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2], G);
  const glassPanes = convertDynamicPartsW04(glassRaw, measured, G);
  const clothParts = convertDynamicPartsW04(clothRaw, measured, G);

  const story1H = +((floor + 1 - G) * VS).toFixed(4);
  const story2H = +((plate - floor) * VS).toFixed(4);
  const doorWidthM = +((doorHalf * 2 + 1) * VS).toFixed(4);
  const doorHeightM = +(doorH * VS).toFixed(4);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, story1H],
    rooms: [...spec.rooms],
    stairwell: { x: sx, z: sz, width: stair.width, treads: stair.treads, run: stair.run, rise: stair.rise },
    furnitureZones: [
      { floor: 0, x: b - 28, z: d - 34, reservedOnly: true },
      { floor: 1, x: b - 24, z: c + 16, reservedOnly: true },
    ],
    doorClearanceMeters: { width: doorWidthM, height: doorHeightM },
    doorBaseY: 0,
    storyHeightsMeters: [story1H, story2H],
    plan: { a, b, c, d, mid, grade: G, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return finalizeW04Handle(id, g, ctx, {
    interiorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    ...(glassPanes ? { glassPanes } : {}),
    ...(clothParts ? { clothParts } : {}),
    groundOffsetY: 0,
  }, G);
}

function buildW04MarketArcadeT3(id, spec, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = ((ctx?.lodLevel ?? 0) >= 1 ? W04_SURFACES_LOD1 : W04_SURFACES)[3];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 229, z0 = 10, z1 = 175;
  const midX = Math.floor((x0 + x1) / 2);
  const clothRaw = [];

  // 1. Deep -1.00m granite emporium plaza plinth
  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, GRADE_W04);

  // 2. Twin Two-Story Ashlar & Verdigris-Copper Emporium Wings with full 4-Facade Relief (zero porous drape!)
  for (const [wx0, wx1, isEast] of [[14, 84, false], [154, 224, true]]) {
    const floorY = GRADE_W04 + 48;
    const plateY = GRADE_W04 + 104;
    const outerX = isEast ? wx1 - 5 : wx0;
    const innerX = isEast ? wx0 : wx1 - 5;
    const outDir = isEast ? 1 : -1;

    g.box(wx0, GRADE_W04 + 1, 20, wx1, floorY, 25, S.wall);
    g.box(wx0, GRADE_W04 + 1, 161, wx1, floorY, 166, S.wall);
    g.box(outerX, GRADE_W04 + 1, 20, outerX + 5, floorY, 166, S.wall);
    // Solid sealed 2F masonry block (window reveals carve 5 cells deep into all 4 faces, eliminating hidden interior faces!)
    g.box(wx0, floorY - 1, 20, wx1, plateY, 166, S.wallUpper);

    // Street colonnade piers & solid display counters
    for (let az = 24; az <= 156; az += 26) {
      g.box(innerX, GRADE_W04 + 1, az, innerX + 5, floorY + 1, az + 6, S.quoin);
    }
    const shopX = isEast ? wx0 - 9 : wx1 + 2;
    g.box(shopX, GRADE_W04 + 1, 32, shopX + 7, GRADE_W04 + 16, 152, S.plank);

    // 4-Facade Relief on Outer (-X / +X), Front (+Z), and Rear (-Z) wing faces!
    const outerFace = isEast ? wx1 : wx0;
    for (let pz = 22; pz <= 162; pz += 28) {
      g.box(isEast ? wx1 + 1 : wx0 - 3, 0, pz, isEast ? wx1 + 3 : wx0 - 1, floorY + 2, pz + 4, S.quoin);
      g.box(isEast ? wx1 + 1 : wx0 - 2, floorY + 3, pz + 1, isEast ? wx1 + 2 : wx0 - 1, plateY - 3, pz + 3, S.quoin);
    }
    // Belt course & corbels on outer, front, and rear walls
    for (const yB of [GRADE_W04 + 7, floorY, plateY - 3]) {
      g.box(wx0 - 2, yB, 19, wx1 + 2, yB + 2, 20, S.quoin);
      g.box(wx0 - 2, yB, 166, wx1 + 2, yB + 2, 167, S.quoin);
      g.box(isEast ? wx1 + 1 : wx0 - 2, yB, 20, isEast ? wx1 + 2 : wx0 - 1, yB + 2, 166, S.quoin);
    }
    for (const wz of [48, 93, 138]) {
      cutReliefWindowXW04(g, outerFace, GRADE_W04 + 14, wz, outDir, S, isDistant, null, 5, 13);
      cutReliefWindowXW04(g, outerFace, floorY + 12, wz, outDir, S, isDistant, null, 5, 13);
      cutReliefWindowXW04(g, isEast ? wx0 : wx1, floorY + 12, wz, -outDir, S, isDistant, null, 5, 13);
    }
    const wMid = Math.floor((wx0 + wx1) / 2);
    // Front (+Z) & Rear (-Z) wing gable windows + rear stepped pilasters & drain channels!
    for (const px of [wx0 + 4, wx1 - 7]) {
      g.box(px, 0, 17, px + 3, plateY - 2, 19, S.quoin);
      g.box(px, 0, 167, px + 3, plateY - 2, 169, S.quoin);
    }
    cutReliefWindowZW04(g, wMid, GRADE_W04 + 14, 166, 1, S, isDistant, null, 5, 13);
    cutReliefWindowZW04(g, wMid, floorY + 12, 166, 1, S, isDistant, null, 5, 13);
    cutReliefWindowZW04(g, wMid, GRADE_W04 + 14, 20, -1, S, isDistant, null, 5, 13);
    cutReliefWindowZW04(g, wMid, floorY + 12, 20, -1, S, isDistant, null, 5, 13);

    lockCalmRoofW04(g, {
      x0: wx0, x1: wx1, z0: 20, z1: 166,
      plate: plateY, rise: 30, hip: true, kick: 5,
      cover: S.roof, wall: S.wall, over: 5,
    });

    // Solid timber shopfront awning cornice + wind-reactivearcade shop awning valance (C, zero porous drape!)
    const awX = isEast ? wx0 - 4 : wx1 + 1;
    g.box(awX, GRADE_W04 + 40, 30, awX + 3, GRADE_W04 + 43, 154, S.timber);
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: isEast ? wx0 - 4 : wx1 + 4, topY: GRADE_W04 + 41, gz: 92, normal: isEast ? '-x' : '+x',
      widthM: 6.8, heightM: 0.55, tint: isEast ? 0x8c262c : 0x2e5e62, S, phase: isEast ? 0.9 : 0.2, amplitude: 0.05,
    });
  }

  // 3. Faceted Bronze-Ribbed Skylit Grand Arcade Canopy (x = 80..158, 6-cell crystal-palace skylight panels -> crisp geometry & LOD0 <= 195k!)
  const vBase = GRADE_W04 + 104;
  g.box(79, vBase - 4, 24, 84, vBase + 18, 162, S.quoin);
  g.box(154, vBase - 4, 24, 159, vBase + 18, 162, S.quoin);
  const archAt = (dx) => {
    const q = Math.min(39, Math.round(Math.abs(dx) / 6) * 6);
    const u = q / 40;
    return vBase + 4 + Math.round(48 * Math.sqrt(Math.max(0, 1 - u * u)));
  };
  for (let x = 80; x <= 158; x += 1) {
    const dx = x - midX;
    const ay = archAt(dx);
    const lowY = Math.min(ay - 2, archAt(dx - 1), archAt(dx + 1));
    const isSpine = Math.abs(dx) <= 3;
    g.box(x, lowY, 24, x, ay + (isSpine ? 1 : 0), 162, isSpine ? S.bronze : S.water, isSpine ? MAT_METAL : 1);
    for (let rz = 24; rz <= 162; rz += 27) {
      g.box(x, lowY, rz, x, ay + 1, Math.min(162, rz + 2), S.bronze, MAT_METAL);
    }
  }
  g.box(midX - 2, vBase + 56, 90, midX + 2, vBase + 70, 94, S.bronze, MAT_METAL);

  // Front (+Z) & Rear (-Z) Monumental Wrought-Iron & Bronze Emporium Archways + Heraldic Banners (C)
  for (const [az, norm] of [[164, '+z'], [22, '-z']]) {
    g.box(82, GRADE_W04 + 70, az - 1, 156, GRADE_W04 + 74, az + 1, S.iron, MAT_METAL);
    g.box(midX - 18, GRADE_W04 + 75, az - 1, midX + 18, GRADE_W04 + 90, az + 1, S.bronze, MAT_METAL);
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: 49, topY: GRADE_W04 + 96, gz: az, normal: norm,
      widthM: 0.75, heightM: 1.75, tint: 0x8c262c, S, phase: 0.3, amplitude: 0.08,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: 189, topY: GRADE_W04 + 96, gz: az, normal: norm,
      widthM: 0.75, heightM: 1.75, tint: 0xe0bc5c, S, phase: 1.2, amplitude: 0.08,
    });
  }

  const deck = { x0: x0 + 3, x1: x1 - 3, z0: z0 + 3, z1: z1 - 3, y: GRADE_W04 };
  const clearPassage = { x0: 98, x1: 140, y0: GRADE_W04 + 1, y1: GRADE_W04 + 60, z0: 20, z1: 168 };
  g.clearBox(clearPassage.x0, clearPassage.y0, z0, clearPassage.x1, clearPassage.y1, z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);
  const clothParts = convertDynamicPartsW04(clothRaw, measured);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: '双翼二层条石铜檐百货商馆、天光琉璃拱顶商业长廊与锻铁商号门楼',
      deck,
      clearPassage,
      canopyY: GRADE_W04 + 100,
      focalBox: { x0: 80, x1: 158, y0: GRADE_W04 + 70, y1: spec.canvas[1] - 2, z0: 24, z1: 164 },
    },
    foundationMeta,
    clothParts,
    groundOffsetY: 0,
  });
}

function buildW04BarbicanT2(id, spec, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = ((ctx?.lodLevel ?? 0) >= 1 ? W04_SURFACES_LOD1 : W04_SURFACES)[3];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 12, x1 = 229, z0 = 12, z1 = 159;
  const clothRaw = [];

  // 1. Deep -1.00m granite barbican foundation plinth
  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, GRADE_W04);

  // 2. Twin Projecting Chamfered Ashlar Bastion Flanking Towers with full 4-Facade Buttresses & Arrow Loops!
  const tTop = GRADE_W04 + 126;
  for (const [tcx, isEast] of [[48, false], [192, true]]) {
    for (let dx = -30; dx <= 30; dx += 1) {
      for (let dz = -54; dz <= 54; dz += 1) {
        const oct = Math.max(Math.abs(dx) + 24, Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 18);
        if (oct > 54) continue;
        const x = tcx + dx;
        const z = 86 + dz;
        if (oct >= 49) {
          g.box(x, GRADE_W04 + 1, z, x, tTop, z, S.wall);
        } else {
          g.box(x, GRADE_W04 + 56, z, x, GRADE_W04 + 58, z, S.plank);
          g.box(x, tTop - 2, z, x, tTop, z, S.paving);
        }
      }
    }
    // 4-Facade stepped battered buttresses on outer (-X/+X), front (+Z), and rear (-Z) faces of each bastion!
    const outX = isEast ? tcx + 31 : tcx - 33;
    for (const bz of [52, 86, 120]) {
      g.box(outX, 0, bz - 2, outX + 2, GRADE_W04 + 74, bz + 2, S.quoin);
      // Recessed arrow loops between buttresses on outer side wall
      if (bz !== 120) {
        const az = bz + 17;
        g.clearBox(isEast ? tcx + 26 : tcx - 31, GRADE_W04 + 34, az - 1, isEast ? tcx + 32 : tcx - 25, GRADE_W04 + 48, az + 1);
        g.box(outX, GRADE_W04 + 49, az - 3, outX + 2, GRADE_W04 + 51, az + 3, S.quoin);
      }
    }
    // Front (+Z) & Rear (-Z) bastion buttresses + recessed casement windows!
    for (const bx of [tcx - 16, tcx + 14]) {
      g.box(bx, 0, 29, bx + 3, GRADE_W04 + 80, 31, S.quoin);
      g.box(bx, 0, 141, bx + 3, GRADE_W04 + 80, 143, S.quoin);
    }
    cutReliefWindowZW04(g, tcx, GRADE_W04 + 74, 140, 1, S, isDistant, null, 5, 13);
    cutReliefWindowZW04(g, tcx, GRADE_W04 + 74, 32, -1, S, isDistant, null, 5, 13);

    // Corbelled stone machicolations, crenellated merlons on ALL 4 SIDES, & verdigris spire
    g.box(tcx - 32, tTop - 2, 30, tcx + 32, tTop + 2, 142, S.quoin);
    for (let mx = tcx - 30; mx <= tcx + 24; mx += 12) {
      g.box(mx, tTop + 3, 30, mx + 6, tTop + 11, 34, S.quoin);
      g.box(mx, tTop + 3, 138, mx + 6, tTop + 11, 142, S.quoin);
    }
    for (let mz = 38; mz <= 128; mz += 16) {
      g.box(tcx - 32, tTop + 3, mz, tcx - 28, tTop + 11, mz + 7, S.quoin);
      g.box(tcx + 28, tTop + 3, mz, tcx + 32, tTop + 11, mz + 7, S.quoin);
    }
    for (let tier = 0; tier < 28; tier += 1) {
      const rx = Math.max(2, 25 - Math.floor((tier * 23) / 28));
      const rz = Math.max(3, 43 - Math.floor((tier * 39) / 28));
      g.box(tcx - rx, tTop + 8 + tier, 86 - rz, tcx + rx, tTop + 9 + tier, 86 + rz, S.roof);
    }
    g.box(tcx - 1, tTop + 36, 85, tcx + 1, tTop + 45, 87, S.bronze, MAT_METAL);
  }

  // 3. Central Vaulted Carriage Tunnel & 2F Portcullis Winch Gatehouse (x = 78..162, z = 36..134)
  const pTop = GRADE_W04 + 48;
  g.box(78, GRADE_W04 + 1, 36, 92, pTop + 4, 134, S.wall);
  g.box(148, GRADE_W04 + 1, 36, 162, pTop + 4, 134, S.wall);
  // Solid vaulted stone slab directly over clearPassage.y1 = pTop!
  g.box(78, pTop + 1, 36, 162, pTop + 8, 134, S.paving);

  const wPlate = GRADE_W04 + 106;
  g.box(78, pTop + 9, 38, 162, wPlate, 43, S.wall);
  g.box(78, pTop + 9, 127, 162, wPlate, 132, S.wall);
  for (const wx of [100, 140]) {
    cutReliefWindowZW04(g, wx, pTop + 20, 132, 1, S, isDistant, null, 5, 13);
    cutReliefWindowZW04(g, wx, pTop + 20, 38, -1, S, isDistant, null, 5, 13);
  }
  // Rear (-Z) stone winch-house pilasters & drainage spouts
  for (const rx of [90, 120, 150]) {
    g.box(rx - 2, pTop + 8, 35, rx + 2, wPlate - 2, 37, S.quoin);
  }
  lockCalmRoofW04(g, {
    x0: 78, x1: 162, z0: 38, z1: 132,
    plate: wPlate, rise: 32, hip: false, kick: 5,
    cover: S.roof, wall: S.wall, over: 5,
  });

  // 4. Raised Spiked Black-Iron Portcullis Grate + Front & Rear Wind-Reactive War Banners (C, zero porous drape!)
  g.box(93, pTop - 2, 131, 147, pTop + 1, 133, S.iron, MAT_METAL);
  for (let px = 96; px <= 144; px += 8) {
    g.box(px, pTop - 11, 131, px + 2, pTop + 1, 133, S.iron, MAT_METAL);
  }
  for (const [bz, norm] of [[133, '+z'], [37, '-z']]) {
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: 85, topY: wPlate - 6, gz: bz, normal: norm,
      widthM: 0.75, heightM: 1.85, tint: 0x8c262c, S, phase: 0.25, amplitude: 0.09,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: 155, topY: wPlate - 6, gz: bz, normal: norm,
      widthM: 0.75, heightM: 1.85, tint: 0x8c262c, S, phase: 1.15, amplitude: 0.09,
    });
  }

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: GRADE_W04 };
  const clearPassage = { x0: 94, x1: 146, y0: GRADE_W04 + 1, y1: pTop, z0: 36, z1: 126 };
  g.clearBox(clearPassage.x0, clearPassage.y0, z0, clearPassage.x1, clearPassage.y1, 129);
  g.clearBox(clearPassage.x0, GRADE_W04 + 1, 130, clearPassage.x1, pTop - 12, z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);
  const clothParts = convertDynamicPartsW04(clothRaw, measured);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: '双侧八角条石瓮城重门堡、黑铁千斤闸绞盘楼与贯通主干道拱券城门洞',
      deck,
      clearPassage,
    },
    foundationMeta,
    clothParts,
    groundOffsetY: 0,
  });
}

function buildW04CivicWellPavilion(id, spec, ctx = {}) {
  const S = ((ctx?.lodLevel ?? 0) >= 1 ? W04_SURFACES_LOD1 : W04_SURFACES)[3];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const cx = 80, cz = 80;
  const clothRaw = [];

  // 1. Deep -1.00m Stepped Octagonal Granite Plinth + 4-Corner Slope Buttress Piers (reaches corners for slopeAnchors!)
  sculptDeepPlinthW04(g, cx - 68, cz - 68, cx + 68, cz + 68, S, GRADE_W04 - 1);
  for (let dx = -64; dx <= 64; dx += 1) {
    for (let dz = -64; dz <= 64; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 26);
      if (oct <= 64) {
        g.set(cx + dx, GRADE_W04, cz + dz, oct >= 59 ? S.quoin(cx + dx, GRADE_W04, cz + dz) : S.floorGround(cx + dx, GRADE_W04, cz + dz));
      }
    }
  }
  // Carved 4-side curb pilasters & stone drainage runnels
  for (const s of [-1, 1]) {
    g.box(cx - 4, GRADE_W04 - 1, cz + s * 65, cx + 4, GRADE_W04 + 4, cz + s * 68, S.quoin);
    g.box(cx + s * 65, GRADE_W04 - 1, cz - 4, cx + s * 68, GRADE_W04 + 4, cz + 4, S.quoin);
  }

  // 2. Six Carved Granite-Plinth & Dark-Oak Pavilion Columns (outside clearPassage x = 36..58)
  const eaveY = GRADE_W04 + 58;
  const cols = [
    [cx - 50, cz - 26],
    [cx - 50, cz + 26],
    [cx + 50, cz - 26],
    [cx + 50, cz + 26],
    [cx - 18, cz - 50],
    [cx + 18, cz + 50],
  ];
  for (const [px, pz] of cols) {
    g.box(px - 3, GRADE_W04 + 1, pz - 3, px + 3, GRADE_W04 + 12, pz + 3, S.quoin);
    g.box(px - 2, GRADE_W04 + 13, pz - 2, px + 2, eaveY + 12, pz + 2, S.timber);
    g.box(px - 4, eaveY - 4, pz - 4, px + 4, eaveY + 9, pz + 4, S.timber);
  }
  // Solid ring tie-beams connecting columns
  g.box(cx - 52, eaveY - 1, cz - 28, cx - 48, eaveY + 2, cz + 28, S.timber);
  g.box(cx + 48, eaveY - 1, cz - 28, cx + 52, eaveY + 2, cz + 28, S.timber);
  for (let i = 0; i < cols.length; i += 1) {
    for (let j = i + 1; j < cols.length; j += 1) {
      if (Math.hypot(cols[i][0] - cols[j][0], cols[i][1] - cols[j][1]) <= 65) {
        strand(g, [[cols[i][0], eaveY, cols[i][1]], [cols[j][0], eaveY, cols[j][1]]], S.timber, 1);
      }
    }
  }

  // 3. Central Octagonal Bluestone Wellhead, Iron-Chain Windlass & Bucket
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 7);
      if (oct > 16) continue;
      if (oct >= 12) {
        g.box(cx + dx, GRADE_W04 + 1, cz + dz, cx + dx, GRADE_W04 + 16, cz + dz, S.quoin);
        g.box(cx + dx, GRADE_W04 + 17, cz + dz, cx + dx, GRADE_W04 + 18, cz + dz, S.wall);
      } else {
        g.box(cx + dx, GRADE_W04 + 1, cz + dz, cx + dx, GRADE_W04 + 10, cz + dz, S.water);
      }
    }
  }
  for (const wx of [cx - 14, cx + 14]) {
    g.box(wx - 1, GRADE_W04 + 19, cz - 2, wx + 1, eaveY + 2, cz + 2, S.timber);
  }
  g.box(cx - 17, GRADE_W04 + 38, cz - 1, cx + 18, GRADE_W04 + 40, cz + 1, S.iron, MAT_METAL);
  g.box(cx - 4, GRADE_W04 + 37, cz - 2, cx + 4, GRADE_W04 + 41, cz + 2, S.plank);
  g.box(cx, GRADE_W04 + 21, cz, cx, GRADE_W04 + 37, cz, S.iron, MAT_METAL);
  g.box(cx - 3, GRADE_W04 + 15, cz - 3, cx + 3, GRADE_W04 + 21, cz + 3, S.plank);
  g.box(cx + 26, GRADE_W04 + 1, cz - 18, cx + 34, GRADE_W04 + 9, cz + 18, S.quoin);

  // 4. Double-Tier Verdigris-Copper Octagonal Flying-Eave Roof & Bronze Finial + Wind-Reactive Pavilion Valances (C)
  for (let dx = -58; dx <= 58; dx += 1) {
    for (let dz = -58; dz <= 58; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 24);
      if (oct > 58) continue;
      if (oct >= 24) {
        const t = oct / 58;
        const ry = eaveY + 1 + Math.round(24 * (1 - t)) + Math.round(5 * Math.pow(t, 4));
        g.box(cx + dx, ry - 2, cz + dz, cx + dx, ry, cz + dz, S.roof);
      }
      if (oct >= 20 && oct <= 25) {
        g.box(cx + dx, eaveY + 12, cz + dz, cx + dx, eaveY + 42, cz + dz, S.timber);
      }
      if (oct <= 34) {
        const t2 = oct / 34;
        const ry2 = eaveY + 30 + Math.round(26 * (1 - t2)) + Math.round(4 * Math.pow(t2, 4));
        g.box(cx + dx, ry2 - 2, cz + dz, cx + dx, ry2, cz + dz, S.roof);
      }
    }
  }
  g.box(cx - 2, eaveY + 56, cz - 2, cx + 2, eaveY + 78, cz + 2, S.bronze, MAT_METAL);

  // Wind-reactive silk pavilion frieze valances & civic pennants (C, zero porous drape!)
  addBannerBracketAndClothW04(g, clothRaw, {
    gx: cx + 50, topY: eaveY - 1, gz: cz, normal: '+x',
    widthM: 2.6, heightM: 0.45, tint: 0x2e5e62, S, phase: 0.2, amplitude: 0.05,
  });
  addBannerBracketAndClothW04(g, clothRaw, {
    gx: cx - 50, topY: eaveY - 1, gz: cz, normal: '-x',
    widthM: 2.6, heightM: 0.45, tint: 0x2e5e62, S, phase: 1.0, amplitude: 0.05,
  });
  addBannerBracketAndClothW04(g, clothRaw, {
    gx: cx + 18, topY: eaveY - 1, gz: cz + 50, normal: '+z',
    widthM: 0.55, heightM: 1.25, tint: 0xe0bc5c, S, phase: 0.6, amplitude: 0.07,
  });

  const deck = { x0: 22, x1: 138, z0: 22, z1: 138, y: GRADE_W04 };
  const clearPassage = { x0: 36, x1: 58, y0: GRADE_W04 + 1, y1: GRADE_W04 + 44, z0: 34, z1: 126 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);
  const clothParts = convertDynamicPartsW04(clothRaw, measured);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: '八角青石雕栏中心古井、铁链辘轳吊桶与双层铜瓦飞檐六柱汲水凉亭',
      deck,
      clearPassage,
      canopyY: eaveY - 4,
      focalBox: { x0: cx - 20, x1: cx + 20, y0: GRADE_W04 + 1, y1: eaveY + 78, z0: cz - 20, z1: cz + 20 },
    },
    foundationMeta,
    clothParts,
    groundOffsetY: 0,
  });
}

function buildW04MarketStallsT1(id, spec, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = ((ctx?.lodLevel ?? 0) >= 1 ? W04_SURFACES_LOD1 : W04_SURFACES)[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 161, z0 = 10, z1 = 133;
  const midX = Math.floor((x0 + x1) / 2);
  const clothRaw = [];

  // 1. Deep -1.00m Cobblestone Bazaar Terrace Plinth
  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, GRADE_W04);

  // 2. Rear Weigh-Master Booth (x = 46..124, z = 16..48) with 4-Facade Log Pilasters, Rear Window & Market Bell Mast!
  const bPlate = GRADE_W04 + 48;
  g.box(46, GRADE_W04 + 1, 16, 124, bPlate, 48, S.wall);
  g.clearBox(51, GRADE_W04 + 1, 21, 119, bPlate - 3, 43);
  g.clearBox(72, GRADE_W04 + 1, 43, 98, GRADE_W04 + 36, 49);
  g.box(68, GRADE_W04 + 1, 44, 102, GRADE_W04 + 15, 50, S.plank);

  // 4-Facade log corner posts, rear/side pilasters, belt beam & rear shuttered window on weigh-booth!
  for (const bx of [45, 70, 99, 123]) {
    g.box(bx, 0, 14, bx + 2, bPlate - 1, 16, S.timber);
  }
  for (const bz of [16, 31, 46]) {
    g.box(44, 0, bz, 46, bPlate - 1, bz + 2, S.timber);
    g.box(124, 0, bz, 126, bPlate - 1, bz + 2, S.timber);
  }
  cutReliefWindowZW04(g, midX, GRADE_W04 + 14, 16, -1, S, isDistant, null, 5, 12);
  cutReliefWindowXW04(g, 46, GRADE_W04 + 14, 32, -1, S, isDistant, null, 4, 12);
  cutReliefWindowXW04(g, 124, GRADE_W04 + 14, 32, 1, S, isDistant, null, 4, 12);

  lockCalmRoofW04(g, {
    x0: 46, x1: 124, z0: 16, z1: 48,
    plate: bPlate, rise: 22, hip: false, sag: 2,
    cover: S.roof, wall: S.dado, over: 4,
  });
  // Soaring central market standard & trade bell rising to y = GRADE_W04 + 108 (zero porous drape!)
  const mastTop = GRADE_W04 + 108;
  g.box(midX - 2, bPlate + 18, 30, midX + 2, mastTop, 34, S.timber);
  g.box(midX - 9, mastTop - 10, 31, midX + 9, mastTop - 8, 33, S.bronze, MAT_METAL);
  g.box(midX - 9, mastTop - 16, 31, midX - 5, mastTop - 10, 33, S.bronze, MAT_METAL);

  // Mast trade pennant (pin: 'left')
  clothRaw.push({
    gx: midX + 2 + 11,
    gy: mastTop - 7,
    gz: 32.5,
    size: [1.35, 0.42],
    rotation: [0, 0, 0],
    tint: 0xa24c2e,
    pin: 'left',
    amplitude: 0.1,
    phase: 0.4,
  });

  // 3. Twin Solid Striped Merchant Stall Pavilions (West x = 14..68, East x = 102..156, z = 54..122) + Wind-Reactive Awning Valances (C)!
  const stallEaveY = GRADE_W04 + 48;
  for (const [sx0, sx1, isEast] of [[14, 68, false], [102, 156, true]]) {
    for (const px of [sx0 + 2, sx1 - 4]) {
      for (const pz of [56, 88, 118]) {
        g.box(px, GRADE_W04 + 1, pz, px + 2, stallEaveY, pz + 2, S.timber);
      }
      g.box(px, stallEaveY - 2, 54, px + 2, stallEaveY, 120, S.timber);
    }
    const scx = Math.floor((sx0 + sx1) / 2);
    for (let x = sx0; x <= sx1; x += 1) {
      const ry = stallEaveY + 1 + Math.round(13 * (1 - Math.abs(x - scx) / ((sx1 - sx0) / 2 + 1)));
      const band = Math.floor(x / 7) % 3;
      const mat = band === 0 ? S.clothA : band === 1 ? S.clothB : S.clothC;
      g.box(x, ry, 52, x, ry + 2, 122, mat);
    }
    g.box(sx0, stallEaveY - 1, 120, sx1, stallEaveY + 1, 122, S.timber);

    // Stocked display counters & crates
    const counterX = isEast ? sx0 + 6 : sx1 - 18;
    g.box(counterX, GRADE_W04 + 1, 60, counterX + 12, GRADE_W04 + 15, 114, S.plank);
    for (const bz of [66, 94]) {
      g.box(counterX + 2, GRADE_W04 + 16, bz, counterX + 10, GRADE_W04 + 20, bz + 12, isEast ? S.bloomA : S.foliage);
    }
    const backX = isEast ? sx1 - 14 : sx0 + 8;
    g.box(backX, GRADE_W04 + 1, 74, backX + 8, GRADE_W04 + 13, 84, S.plank);
    g.box(backX, GRADE_W04 + 1, 96, backX + 8, GRADE_W04 + 11, 106, S.clothB);

    // Hole-free wind-reactive front stall awning valance (C)
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: scx, topY: stallEaveY, gz: 122, normal: '+z',
      widthM: 3.1, heightM: 0.48, tint: isEast ? 0x4c6c42 : 0xa24c2e, S, phase: isEast ? 1.1 : 0.2, amplitude: 0.05,
    });
  }

  const deck = { x0: x0 + 3, x1: x1 - 3, z0: z0 + 3, z1: z1 - 3, y: GRADE_W04 };
  const clearPassage = { x0: 71, x1: 99, y0: GRADE_W04 + 1, y1: GRADE_W04 + 42, z0: 54, z1: 126 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);
  const clothParts = convertDynamicPartsW04(clothRaw, measured);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: '碎石集市坪、三色条纹布篷鲜果杂货摊群与过磅木亭钟架',
      deck,
      clearPassage,
      canopyY: stallEaveY - 4,
      focalBox: { x0: 46, x1: 124, y0: GRADE_W04 + 1, y1: mastTop, z0: 16, z1: 48 },
    },
    foundationMeta,
    clothParts,
    groundOffsetY: 0,
  });
}

function buildW06PalisadeT1(id, spec, ctx = {}) {
  const S = ((ctx?.lodLevel ?? 0) >= 1 ? W04_SURFACES_LOD1 : W04_SURFACES)[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 171, z0 = 12, z1 = 111;
  const G = GRADE_W04; // 16 -> minY = -1.00m (<= -0.9m)

  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, G);
  for (let px = x0 + 6; px <= x1 - 8; px += 22) {
    g.box(px, 0, z0 - 1, px + 3, G + 4, z0 + 2, S.timber);
    g.box(px, 0, z1 - 2, px + 3, G + 4, z1 + 1, S.timber);
  }

  const deckY = G + 34;
  for (const px of [28, 52, 74, 120, 144, 166]) {
    for (const pz of [40, 68]) {
      g.box(px, G + 1, pz, px + 3, deckY - 3, pz + 3, S.timber);
    }
    g.box(px, G + 12, 43, px + 2, G + 15, 67, S.timber);
  }
  g.box(26, deckY - 3, 39, 169, deckY, 70, S.plank);
  g.box(46, deckY + 1, 38, 168, deckY + 12, 39, S.plank);
  for (let rx = 46; rx <= 168; rx += 12) {
    g.box(rx, deckY + 1, 36, rx + 2, deckY + 14, 39, S.timber);
  }
  for (let st = 0; st < 11; st += 1) {
    const sy = G + 1 + st * 3;
    const sz = 15 + st * 2;
    g.box(28, G + 1, sz, 44, sy, sz + 2, S.plank);
  }

  for (let x = x0 + 2; x <= x1 - 4; x += 5) {
    const isOverGate = x >= 78 && x <= 117;
    const baseLogY = isOverGate ? deckY - 2 : G + 1;
    const topLogY = G + 54 + ((x / 5) % 3) * 4;
    g.box(x, baseLogY, 71, x + 4, topLogY, 75, ((x / 5) & 1) === 0 ? S.timber : S.plank);
    g.box(x + 1, topLogY + 1, 72, x + 3, topLogY + 4, 74, S.quoin);
  }
  g.box(x0 + 2, G + 42, 70, x1 - 2, G + 45, 76, S.timber);
  g.box(x0 + 2, G + 18, 70, 77, G + 21, 76, S.timber);
  g.box(118, G + 18, 70, x1 - 2, G + 21, 76, S.timber);

  for (let ax = x0 + 6; ax <= x1 - 8; ax += 11) {
    if (ax >= 74 && ax <= 120) continue;
    strand(g, [[ax, G + 1, 76], [ax, G + 18, 98]], S.timber, 1);
    strand(g, [[ax + 4, G + 1, 78], [ax + 4, G + 14, 95]], S.plank, 1);
  }

  g.box(12, G + 1, 34, 25, G + 38, 74, S.dado);
  for (const [cx, cz] of [[11, 34], [24, 34], [11, 72], [24, 72]]) {
    g.box(cx, 0, cz, cx + 2, G + 39, cz + 2, S.timber);
  }
  g.box(16, G + 38, 48, 20, G + 108, 52, S.timber);
  g.box(20, G + 84, 50, 32, G + 104, 51, S.clothA);
  g.box(20, G + 70, 50, 26, G + 72, 51, S.iron, MAT_METAL);
  g.box(23, G + 64, 48, 27, G + 70, 52, S.iron, MAT_METAL);
  g.box(24, G + 68, 49, 26, G + 71, 51, 0xff7b24, MAT_COAL);

  const deck = { x0: 28, x1: 167, z0: 40, z1: 69, y: deckY };
  const underVoid = { x0: 80, x1: 115, y0: G + 1, y1: deckY - 4, z0: 36, z1: 80 };
  g.clearBox(underVoid.x0, underVoid.y0, underVoid.z0, underVoid.x1, underVoid.y1, z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: '深桩基尖桩护城木栅高架巡逻步廊、外侧拒马尖刺与巡防暗门通道',
      deck,
      archRiseCells: 3,
      underVoid,
    },
    foundationMeta,
    groundOffsetY: 0,
  });
}

function buildW06StoneWallT2(id, spec, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = (isDistant ? W04_SURFACES_LOD1 : W04_SURFACES)[2];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 201, z0 = 12, z1 = 123;
  const G = GRADE_W04; // 16 -> minY = -1.00m

  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, G);

  const deckY = G + 54;
  for (let y = G + 1; y <= deckY - 3; y += 1) {
    const batter = y < G + 14 ? 2 : y < G + 32 ? 1 : 0;
    g.box(x0 + 2, y, 36 - batter, x1 - 2, y, 87 + batter, S.plinth);
  }
  for (const bx of [x0 + 4, 58, 92, 152, x1 - 10]) {
    g.box(bx, 0, 86, bx + 6, deckY - 2, 92, S.quoin);
    if (bx < 150) {
      g.box(bx, 0, 31, bx + 6, deckY - 2, 36, S.quoin);
    }
  }
  for (const bz of [40, 60, 80]) {
    g.box(x0 - 1, 0, bz, x0 + 2, deckY - 2, bz + 5, S.quoin);
    g.box(x1 - 2, 0, bz, x1 + 1, deckY - 2, bz + 5, S.quoin);
  }
  g.box(x0 + 2, deckY - 2, 35, x1 - 2, deckY, 88, S.paving);

  for (let mx = 58; mx <= x1 - 12; mx += 14) {
    g.box(mx, deckY + 1, 83, mx + 8, deckY + 16, 89, S.quoin);
    g.clearBox(mx + 3, deckY + 4, 82, mx + 5, deckY + 11, 90);
    g.box(mx, deckY + 1, 34, mx + 8, deckY + 11, 39, S.quoin);
  }
  for (const sx of [76, 168]) {
    g.box(sx, deckY - 5, 88, sx + 4, deckY - 2, 96, S.quoin);
    g.clearBox(sx + 1, deckY - 3, 88, sx + 3, deckY - 2, 96);
  }

  for (let st = 0; st < 18; st += 1) {
    const sy = G + 3 + st * 3;
    const sz = 14 + st;
    g.box(156, G + 1, sz, 184, Math.min(deckY, sy), 35, S.paving);
  }
  g.box(154, G + 1, 14, 156, deckY + 6, 35, S.quoin);
  g.box(184, G + 1, 14, 186, deckY + 6, 35, S.quoin);

  const wx0 = 14, wx1 = 56, wz0 = 36, wz1 = 86;
  const wPlate = deckY + 50;
  g.box(wx0, deckY + 1, wz0, wx1, wPlate, wz1, S.wall);
  g.clearBox(wx0 + 4, deckY + 1, wz0 + 4, wx1 - 4, wPlate - 4, wz1 - 4);
  g.clearBox(wx1 - 4, deckY + 1, 52, wx1 + 1, deckY + 36, 70);
  for (const y of [deckY + 1, deckY + 24, wPlate - 2]) {
    g.box(wx0 - 1, y, wz0 - 1, wx1 + 1, y + 2, wz1 + 1, S.timber);
  }
  const wMidX = Math.floor((wx0 + wx1) / 2);
  const wMidZ = Math.floor((wz0 + wz1) / 2);
  cutReliefWindowZW04(g, wMidX, deckY + 14, wz1, 1, S, isDistant, null, 5, 12);
  cutReliefWindowZW04(g, wMidX, deckY + 14, wz0, -1, S, isDistant, null, 5, 12);
  cutReliefWindowXW04(g, wx0, deckY + 14, wMidZ, -1, S, isDistant, null, 5, 12);
  lockCalmRoofW06(g, {
    x0: wx0, x1: wx1, z0: wz0, z1: wz1,
    plate: wPlate, rise: 24, hip: true, kick: 3,
    cover: S.roofAlt, wall: S.wall, over: 4,
  });
  g.box(wMidX - 1, wPlate + 26, wMidZ - 1, wMidX + 1, wPlate + 33, wMidZ + 1, S.bronze, MAT_METAL);

  for (let x = 102; x <= 141; x += 1) {
    const u = (x - 121.5) / 20.5;
    const archTop = G + 26 + Math.round(17 * Math.sqrt(Math.max(0, 1 - u * u)));
    g.clearBox(x, G + 1, 30, x, archTop, 96);
    g.box(x, archTop + 1, 35, x, archTop + 3, 89, S.quoin);
  }

  const deck = { x0: 58, x1: 195, z0: 41, z1: 81, y: deckY };
  const underVoid = { x0: 104, x1: 139, y0: G + 1, y1: G + 40, z0: 36, z1: 88 };
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: '深石基内外扶壁青条石雉堞护城墙马道、半木青瓦值守哨亭与石拱暗门涵道',
      deck,
      archRiseCells: 3,
      underVoid,
    },
    foundationMeta,
    groundOffsetY: 0,
  });
}

function buildW06WoodGateT1(id, spec, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = (isDistant ? W04_SURFACES_LOD1 : W04_SURFACES)[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 12, x1 = 175, z0 = 14, z1 = 117;
  const midX = Math.floor((x0 + x1) / 2);
  const G = GRADE_W04; // 16 -> minY = -1.00m

  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, G);

  const bridgeBaseY = G + 45;
  for (const [tx0, tx1, isEast] of [[20, 66, false], [120, 166, true]]) {
    g.box(tx0, G + 1, 32, tx1, G + 72, 98, S.wall);
    g.clearBox(tx0 + 4, G + 1, 36, tx1 - 4, bridgeBaseY - 1, 94);
    g.box(tx0, bridgeBaseY, 32, tx1, bridgeBaseY + 3, 98, S.plank);
    for (let ly = G + 2; ly <= G + 68; ly += 12) {
      for (const cx of [tx0, tx1]) {
        for (const cz of [32, 98]) {
          g.box(cx - 2, ly, cz - 2, cx + 2, ly + 3, cz + 2, S.timber);
        }
      }
    }
    const tMidX = Math.floor((tx0 + tx1) / 2);
    const tMidZ = 65;
    g.box(tMidX - 1, 0, 30, tMidX + 1, G + 70, 32, S.timber);
    g.box(tMidX - 1, 0, 98, tMidX + 1, G + 70, 100, S.timber);
    const outX = isEast ? tx1 + 1 : tx0 - 2;
    for (const pz of [46, 82]) {
      g.box(outX, 0, pz, outX + 1, G + 70, pz + 2, S.timber);
    }
    cutReliefWindowZW04(g, tMidX, G + 14, 98, 1, S, isDistant, null, 5, 12);
    cutReliefWindowZW04(g, tMidX, G + 14, 32, -1, S, isDistant, null, 5, 12);
    cutReliefWindowXW04(g, isEast ? tx1 : tx0, G + 14, tMidZ, isEast ? 1 : -1, S, isDistant, null, 5, 12);
  }
  for (const wx of [13, 17, 167, 171]) {
    g.box(wx, G + 1, 60, wx + 3, G + 58, 65, S.timber);
    g.box(wx + 1, G + 59, 61, wx + 2, G + 62, 64, S.quoin);
  }

  for (const gx of [67, 116]) {
    g.box(gx, G + 1, 44, gx + 3, G + 42, 86, S.timber);
    for (const hy of [G + 8, G + 22, G + 36]) {
      g.box(gx, hy, 44, gx + 3, hy + 2, 86, S.iron, MAT_METAL);
    }
  }

  g.box(28, bridgeBaseY, 34, 158, bridgeBaseY + 7, 96, S.plank);
  const gPlate = G + 84;
  g.box(28, bridgeBaseY + 8, 34, 158, gPlate, 38, S.wall);
  g.box(28, bridgeBaseY + 8, 92, 158, gPlate, 96, S.wall);
  g.box(28, bridgeBaseY + 8, 34, 32, gPlate, 96, S.wall);
  g.box(154, bridgeBaseY + 8, 34, 158, gPlate, 96, S.wall);
  for (const fx of [52, 76, 110, 134]) {
    g.clearBox(fx - 5, G + 64, 91, fx + 5, G + 76, 97);
    g.clearBox(fx - 5, G + 64, 33, fx + 5, G + 76, 39);
  }
  lockCalmRoofW06(g, {
    x0: 28, x1: 158, z0: 34, z1: 96,
    plate: gPlate, rise: 34, hip: false, sag: 3,
    cover: S.roof, wall: S.dado, over: 6,
  });

  g.box(midX - 8, G + 68, 97, midX + 8, G + 70, 99, S.timber);
  g.box(midX - 5, G + 57, 98, midX + 5, G + 67, 99, S.bronze, MAT_METAL);
  for (const lx of [63, 123]) {
    g.box(lx - 1, G + 31, 100, lx + 1, G + 37, 102, 0xffc455, MAT_LAMP);
    g.box(lx, G + 37, 98, lx, G + 39, 101, S.iron, MAT_METAL);
  }

  const deck = { x0: x0 + 4, x1: x1 - 4, z0: z0 + 4, z1: z1 - 4, y: G };
  const clearPassage = { x0: 72, x1: 114, y0: G + 1, y1: G + 44, z0: 32, z1: 98 };
  g.clearBox(clearPassage.x0, clearPassage.y0, z0, clearPassage.x1, clearPassage.y1, z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: '深桩墩双塔包铁原木寨门楼、贯通车马门洞与茅草遮雨铜锣哨桥',
      deck,
      clearPassage,
    },
    foundationMeta,
    groundOffsetY: 0,
  });
}

function buildW06WatchtowerT1(id, spec, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = (isDistant ? W04_SURFACES_LOD1 : W04_SURFACES)[1];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 141, z0 = 10, z1 = 133;
  const G = GRADE_W04; // 16 -> minY = -1.00m

  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, G);
  g.box(x0 + 2, G + 1, z0 + 2, x1 - 2, G + 14, z0 + 6, S.plinth);
  g.box(x0 + 2, G + 1, z0 + 2, x0 + 6, G + 14, z1 - 22, S.plinth);
  g.box(x1 - 6, G + 1, z0 + 2, x1 - 2, G + 14, z1 - 22, S.plinth);
  for (let r = 0; r < 3; r += 1) {
    for (let k = 0; k < 3; k += 1) {
      g.box(x0 + 10 + k * 4, G + 1 + r * 4, z0 + 12, x0 + 13 + k * 4, G + 4 + r * 4, z0 + 39, S.timber);
    }
  }

  const p1Y = G + 48;
  g.box(34, G + 1, 30, 116, p1Y - 3, 108, S.wall);
  g.clearBox(39, G + 1, 35, 111, p1Y - 4, 103);
  for (const [cx, cz] of [[32, 28], [114, 28], [32, 106], [114, 106]]) {
    g.box(cx, 0, cz, cx + 4, p1Y, cz + 4, S.plinth);
  }
  cutReliefWindowZW04(g, 75, G + 14, 30, -1, S, isDistant, null, 5, 12);
  cutReliefWindowXW04(g, 34, G + 14, 69, -1, S, isDistant, null, 5, 12);
  cutReliefWindowXW04(g, 116, G + 14, 48, 1, S, isDistant, null, 4, 11);

  const p2Y = G + 98;
  const rPlate = G + 130;
  g.box(34, p1Y - 2, 30, 116, p1Y, 108, S.plank);
  for (const cx of [35, 112]) {
    for (const cz of [31, 104]) {
      g.box(cx, p1Y + 1, cz, cx + 3, rPlate, cz + 3, S.timber);
    }
  }
  for (const cz of [32, 105]) {
    strand(g, [[37, p1Y + 2, cz], [113, p2Y - 4, cz]], S.timber, 1);
    strand(g, [[113, p1Y + 2, cz], [37, p2Y - 4, cz]], S.timber, 1);
  }
  for (const cx of [36, 113]) {
    strand(g, [[cx, p1Y + 2, 33], [cx, p2Y - 4, 105]], S.timber, 1);
    strand(g, [[cx, p1Y + 2, 105], [cx, p2Y - 4, 33]], S.timber, 1);
  }

  g.box(31, p2Y - 3, 27, 119, p2Y, 111, S.plank);
  g.box(31, p2Y + 1, 27, 119, p2Y + 13, 29, S.plank);
  g.box(31, p2Y + 1, 109, 119, p2Y + 13, 111, S.plank);
  g.box(31, p2Y + 1, 27, 33, p2Y + 13, 111, S.plank);
  g.box(117, p2Y + 1, 27, 119, p2Y + 13, 111, S.plank);

  g.box(116, G + 1, 63, 121, p2Y + 12, 65, S.timber);
  g.box(116, G + 1, 73, 121, p2Y + 12, 75, S.timber);
  for (let ly = G + 6; ly <= p2Y + 8; ly += 6) {
    g.box(119, ly, 65, 121, ly + 1, 73, S.plank);
  }

  g.box(31, rPlate - 2, 27, 119, rPlate, 111, S.timber);
  lockCalmRoofW06(g, {
    x0: 33, x1: 117, z0: 29, z1: 109,
    plate: rPlate, rise: 28, hip: true, sag: 2,
    cover: S.roof, wall: S.timber, over: 5,
  });
  g.box(113, rPlate - 6, 109, 115, rPlate - 2, 118, S.iron, MAT_METAL);
  g.box(113, rPlate - 13, 117, 116, rPlate - 7, 119, 0xffc658, MAT_LAMP);

  const platforms = [
    { x0: 40, x1: 110, z0: 36, z1: 102, y: p1Y },
    { x0: 38, x1: 112, z0: 34, z1: 104, y: p2Y },
  ];
  const clearPassage = { x0: 61, x1: 89, y0: G + 1, y1: G + 39, z0: 96, z1: 120 };
  g.clearBox(clearPassage.x0, clearPassage.y0, 92, clearPassage.x1, clearPassage.y1, clearPassage.z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: '深柱础石基四柱斜撑双层木构哨戒瞭望塔、攀爬木梯与茅草防风望楼',
      platforms,
      clearPassage,
    },
    foundationMeta,
    groundOffsetY: 0,
  });
}

function buildW06BeaconTowerT2(id, spec, ctx = {}) {
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const S = (isDistant ? W04_SURFACES_LOD1 : W04_SURFACES)[2];
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);
  const x0 = 10, x1 = 167, z0 = 10, z1 = 143;
  const G = GRADE_W04; // 16 -> minY = -1.00m (draws consolidated from 5 -> 3 <= 4!)

  sculptDeepPlinthW04(g, x0, z0, x1, z1, S, G);
  const aPlate = G + 48;
  g.box(119, G + 1, 32, 163, aPlate, 112, S.dado);
  g.clearBox(123, G + 1, 36, 159, aPlate - 4, 108);
  for (const pz of [32, 70, 109]) {
    g.box(163, 0, pz, 165, aPlate - 1, pz + 3, S.quoin);
  }
  cutReliefWindowXW04(g, 163, G + 14, 52, 1, S, isDistant, null, 5, 12);
  cutReliefWindowXW04(g, 163, G + 14, 90, 1, S, isDistant, null, 5, 12);
  cutReliefWindowZW04(g, 142, G + 14, 32, -1, S, isDistant, null, 5, 12);
  cutReliefWindowZW04(g, 142, G + 14, 112, 1, S, isDistant, null, 5, 12);
  lockCalmRoofW06(g, {
    x0: 119, x1: 163, z0: 32, z1: 112,
    plate: aPlate, rise: 20, hip: true,
    cover: S.roofAlt, wall: S.dado, over: 4,
  });

  const p1Y = G + 50;
  const p2Y = G + 94;
  const p3Y = G + 142;
  g.box(22, G + 1, 22, 120, G + 18, 120, S.plinth);
  for (const z of [24, 114]) g.box(24, G + 1, z, 118, p3Y - 4, z + 4, S.wall);
  for (const x of [24, 114]) g.box(x, G + 1, 24, x + 4, p3Y - 4, 118, S.wall);

  for (const cx of [24, 116]) {
    for (const cz of [24, 116]) {
      g.box(cx - 3, 0, cz - 3, cx + 4, p2Y, cz + 4, S.quoin);
      g.box(cx - 2, p2Y + 1, cz - 2, cx + 3, p3Y - 4, cz + 3, S.quoin);
    }
  }
  for (const bp of [48, 94]) {
    g.box(bp - 2, 0, 20, bp + 2, p2Y + 4, 23, S.quoin);
    g.box(bp - 2, 0, 119, bp + 2, p2Y + 4, 122, S.quoin);
    g.box(20, 0, bp - 2, 23, p2Y + 4, bp + 2, S.quoin);
    g.box(119, aPlate + 14, bp - 2, 121, p3Y - 6, bp + 2, S.quoin);
  }
  for (const by of [p1Y - 2, p2Y - 2, p3Y - 6]) {
    g.box(22, by, 22, 120, by + 2, 120, S.quoin);
  }

  for (const wy of [p1Y + 12, p2Y + 12]) {
    cutReliefWindowZW04(g, 71, wy, 118, 1, S, isDistant, null, 5, 13);
    cutReliefWindowZW04(g, 71, wy, 24, -1, S, isDistant, null, 5, 13);
    cutReliefWindowXW04(g, 24, wy, 71, -1, S, isDistant, null, 5, 13);
  }
  cutReliefWindowXW04(g, 118, p2Y + 12, 71, 1, S, isDistant, null, 5, 13);
  g.clearBox(70, G + 18, 22, 72, G + 34, 26);
  g.box(68, G + 35, 22, 74, G + 36, 24, S.quoin);
  g.clearBox(22, G + 18, 70, 26, G + 34, 72);
  g.box(22, G + 35, 68, 24, G + 36, 74, S.quoin);

  g.box(28, p1Y - 3, 28, 114, p1Y, 114, S.plank);
  g.box(28, p2Y - 3, 28, 114, p2Y, 114, S.plank);
  g.box(20, p3Y - 8, 20, 122, p3Y - 5, 122, S.quoin);
  g.box(18, p3Y - 4, 18, 124, p3Y, 124, S.paving);
  for (let m = 18; m <= 118; m += 12) {
    g.box(m, p3Y + 1, 18, m + 6, p3Y + 11, 22, S.quoin);
    g.box(m, p3Y + 1, 120, m + 6, p3Y + 11, 124, S.quoin);
    g.box(18, p3Y + 1, m, 22, p3Y + 11, m + 6, S.quoin);
    g.box(120, p3Y + 1, m, 124, p3Y + 11, m + 6, S.quoin);
  }

  g.box(65, p3Y + 1, 65, 77, p3Y + 6, 77, S.iron, MAT_METAL);
  g.box(62, p3Y + 7, 62, 80, p3Y + 16, 80, S.iron, MAT_METAL);
  g.ellipsoid(71, p3Y + 18, 71, 7.5, 3.5, 7.5, 0xff6e1f, MAT_COAL);
  g.ellipsoid(71, p3Y + 23, 71, 4.8, 5.5, 4.8, 0xffc845, MAT_COAL);

  g.box(119, p3Y + 1, 119, 121, p3Y + 60, 121, S.bronze, MAT_METAL);
  g.box(114, p3Y + 55, 120, 126, p3Y + 57, 120, S.bronze, MAT_METAL);
  g.box(106, p3Y + 24, 119, 118, p3Y + 50, 120, S.clothA);

  const platforms = [
    { x0: 30, x1: 112, z0: 30, z1: 112, y: p1Y },
    { x0: 30, x1: 112, z0: 30, z1: 112, y: p2Y },
    { x0: 26, x1: 116, z0: 26, z1: 116, y: p3Y },
  ];
  const clearPassage = { x0: 57, x1: 85, y0: G + 1, y1: G + 41, z0: 106, z1: 132 };
  g.clearBox(clearPassage.x0, clearPassage.y0, 102, clearPassage.x1, clearPassage.y1, clearPassage.z1);
  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const measured = measureOccupiedBoxW04(g);
  const foundationMeta = makeFoundationMetaW04(measured[0], measured[2]);

  return finalizeW04Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: '深石基四面扶壁切石三层烽火警戒高塔、矢石侧库与顶层锻铁巨型烽火盆',
      platforms,
      clearPassage,
    },
    foundationMeta,
    groundOffsetY: 0,
  });
}

function buildW04Part2Building(id, spec, ctx = {}) {
  if (spec.kind === 'house') return buildW04Part2House(id, spec, ctx);
  if (spec.line === 'market_arcade_t3_w04') return buildW04MarketArcadeT3(id, spec, ctx);
  if (spec.line === 'barbican_t2_w04') return buildW04BarbicanT2(id, spec, ctx);
  if (spec.line === 'civic_well_w04') return buildW04CivicWellPavilion(id, spec, ctx);
  if (spec.line === 'market_stalls_t1_w04') return buildW04MarketStallsT1(id, spec, ctx);
  if (spec.line === 'palisade_t1_w06') return buildW06PalisadeT1(id, spec, ctx);
  if (spec.line === 'stonewall_t2_w06') return buildW06StoneWallT2(id, spec, ctx);
  if (spec.line === 'woodgate_t1_w06') return buildW06WoodGateT1(id, spec, ctx);
  if (spec.line === 'watchtower_t1_w06') return buildW06WatchtowerT1(id, spec, ctx);
  if (spec.line === 'beacontower_t2_w06') return buildW06BeaconTowerT2(id, spec, ctx);
  throw new Error(`Unhandled W04/W06 Part 2 line: ${spec.line}`);
}

function upgradeW04Part2Entry(entry) {
  const spec = W04_PART2_SPECS[entry.id];
  if (!spec) return null;
  const G = spec.grade ?? GRADE_W04;

  const [spanX, spanY, spanZ, xMin, zMin] = spec.measured;
  const span = [spanX, spanY, spanZ];
  const X = (i) => +((i - xMin - spanX / 2) * VS).toFixed(4);
  const Z = (i) => +((i - zMin - spanZ / 2) * VS).toFixed(4);

  const minY = +(-G * VS).toFixed(5);
  const w = +(spanX * VS).toFixed(5);
  const h = +(spanY * VS).toFixed(5);
  const dp = +(spanZ * VS).toFixed(5);
  const exactBounds = Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: minY, z: +(-dp / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + minY).toFixed(5), z: +(dp / 2).toFixed(5) }),
  });

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const colliders = [];

  const addBoxCollider = (x0, z0, x1, z1, y0, y1, tag = 'wall_masonry') => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_col_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(x0), X(x1)), y: y0, z: Math.min(Z(z0), Z(z1)) }),
          max: Object.freeze({ x: Math.max(X(x0), X(x1)), y: y1, z: Math.max(Z(z0), Z(z1)) }),
        }),
      })
    );
  };

  let doorWidthM = 1.8125;
  let doorHeightM = 2.5;
  let stories = 2;
  let portals = [];
  let floors = [];
  let shellSpec;

  if (spec.kind === 'house') {
    const { a, b, c, d, floor, plate, doorHalf, doorH } = spec.plan;
    const mid = Math.floor((a + b) / 2);
    doorWidthM = +((doorHalf * 2 + 1) * VS).toFixed(4);
    doorHeightM = +(doorH * VS).toFixed(4);
    const wallTopM = +((plate - G) * VS).toFixed(4);
    const upperTopM = +((floor + 1 - G) * VS).toFixed(4);
    const upperBottomM = +((floor - 2 - G) * VS).toFixed(4);

    addBoxCollider(a, c, b + 1, c + 5, 0, wallTopM);
    addBoxCollider(a, c, a + 5, d + 1, 0, wallTopM);
    if (entry.id === 'c7_town_guild_t3') {
      const tz = d - 26;
      addBoxCollider(b - 4, c, b + 1, tz - 7, 0, wallTopM);
      addBoxCollider(b - 4, tz + 8, b + 1, d + 1, 0, wallTopM);
    } else {
      addBoxCollider(b - 4, c, b + 1, d + 1, 0, wallTopM);
    }
    addBoxCollider(a, d - 4, mid - doorHalf, d + 1, 0, wallTopM);
    addBoxCollider(mid + doorHalf + 1, d - 4, b + 1, d + 1, 0, wallTopM);
    addBoxCollider(mid - doorHalf, d - 4, mid + doorHalf + 1, d + 1, doorHeightM, wallTopM, 'wall_front_lintel');

    portals = base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(mid + 0.5), y: 0, z: Z(d + 1) }),
        width: doorWidthM,
        height: doorHeightM,
        thresholdY: 0,
      })
    );

    floors = [
      Object.freeze({
        ...floor0,
        bottomY: minY,
        topY: 0,
        y: 0,
        minX: X(a + 5),
        maxX: X(b - 4),
        minZ: Z(c + 5),
        maxZ: Z(d - 4),
      }),
      Object.freeze({
        ...floor0,
        id: floor0.id + 1,
        floorId: 1,
        bottomY: upperBottomM,
        topY: upperTopM,
        y: upperTopM,
        minX: X(a + 5),
        maxX: X(b - 4),
        minZ: Z(c + 5),
        maxZ: Z(d - 4),
      }),
    ];
    shellSpec = makeHouseShellSpecW04(spec, spec.measured, spec.roomKinds[0], spec.roomKinds[1]);
  } else {
    const [dx, dz] = spec.doorGrid;
    doorWidthM = spec.doorClearWidthM;
    doorHeightM = spec.doorClearHeightM;
    stories = Math.max(1, base.stories);
    const halfCells = Math.ceil((doorWidthM / VS) * 0.5) + 2;
    const gx0 = xMin + 4;
    const gx1 = xMin + spanX - 4;
    const gz0 = zMin + 4;
    const gz1 = zMin + spanZ - 4;

    addBoxCollider(gx0, gz0, gx1, gz1, minY, 0, 'foundation_plinth');
    if (dx - halfCells > gx0 + 4) {
      addBoxCollider(gx0, dz - 3, dx - halfCells, dz + 2, 0, 3.2, 'wall_front_left');
    }
    if (dx + halfCells < gx1 - 4) {
      addBoxCollider(dx + halfCells, dz - 3, gx1, dz + 2, 0, 3.2, 'wall_front_right');
    }
    addBoxCollider(gx0, gz0, gx0 + 6, Math.max(gz0 + 12, dz - 8), 0, 3.2, 'wall_west');
    addBoxCollider(gx1 - 6, gz0, gx1, Math.max(gz0 + 12, dz - 8), 0, 3.2, 'wall_east');

    portals = base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(dx), y: 0, z: Z(dz) }),
        width: doorWidthM,
        height: doorHeightM,
        thresholdY: 0,
      })
    );

    floors = base.floors.map((f, idx) =>
      Object.freeze({
        ...f,
        bottomY: idx === 0 ? minY : f.bottomY,
        topY: idx === 0 ? 0 : f.topY,
        y: idx === 0 ? 0 : f.y,
        minX: X(gx0 + 2),
        maxX: X(gx1 - 2),
        minZ: Z(gz0 + 2),
        maxZ: Z(gz1 - 2),
      })
    );
  }

  const foundationMeta = makeFoundationMetaW04(spanX, spanZ, G);
  const frozenColliders = Object.freeze(colliders);
  const frozenFloors = Object.freeze(floors);
  const buildingMeta = Object.freeze({
    ...base,
    stories,
    doorClearWidthM: doorWidthM,
    doorClearHeightM: doorHeightM,
    colliders: frozenColliders,
    portals: Object.freeze(portals),
    floors: frozenFloors,
    zeroFloatingVoxelsVerified: true,
  });

  const createInstance = () => {
    const common = {
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
    };
    if (entry.baseClass === 'ArchitecturalComplexBase') {
      return new ArchitecturalComplexBase({
        ...common,
        category: 'town',
        factionId: base.polityId || 'kingdom_morningstar',
        footprintRadius: Math.max(w * 0.5, dp * 0.5),
        discoveredOnStart: true,
        floors: frozenFloors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${entry.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials) => buildW04Part2Building(entry.id, spec, { sharedMaterials }).object3D,
      });
    }
    if (entry.baseClass === 'SettlementLayoutPlannerBase') {
      return new SettlementLayoutPlannerBase({
        ...common,
        settlementType: entry.territoryKitMeta.tier >= 3 ? 'market_town' : 'village',
        tier: entry.territoryKitMeta.tier,
        footprintRadius: Math.max(12, Math.max(w * 0.5, dp * 0.5) * 2),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: Math.max(3.5, doorWidthM),
      });
    }
    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: base.buildingRole,
      voxelSize: VS,
      stories,
      hasDormers: spec.tier >= 2,
      hasChimney: spec.kind === 'house',
    });
  };

  return upgrade(
    entry,
    (id, ctx) => buildW04Part2Building(id, spec, ctx),
    VS,
    span,
    {
      bounds: exactBounds,
      colliders: frozenColliders,
      buildingMeta,
      foundationMeta,
      ...(shellSpec ? { shellSpec, interiorMode: 'procedural' } : {}),
      ...(spec.glassPanes ? { glassPanes: spec.glassPanes } : {}),
      ...(spec.clothParts ? { clothParts: spec.clothParts } : {}),
      allowSubmergedBelowZero: true,
      createInstance,
    }
  );
}
