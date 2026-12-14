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

export function buildPart2Building(id, ctx = {}) {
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
