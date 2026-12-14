/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Upgrade — Wave 01 Carbon-03
 * `pack_c7_territory_town_building_kits` Part 1/2 (15 two-story enterable territory buildings
 * across 5 T1 -> T2 -> T3 upgrade lines at `1/16 = 0.0625m` voxel resolution):
 *   1. Lord Manor:    c7_town_lord_manor_t1, c7_town_lord_manor_t2, c7_town_lord_manor_t3
 *   2. Granary Barn:  c7_town_granary_t1,    c7_town_granary_t2,    c7_town_granary_t3
 *   3. Lumber Mill:   c7_town_lumber_t1,     c7_town_lumber_t2,     c7_town_lumber_t3
 *   4. Stone Quarry:  c7_town_quarry_t1,     c7_town_quarry_t2,     c7_town_quarry_t3
 *   5. Town Tavern:   c7_town_tavern_t1,     c7_town_tavern_t2,     c7_town_tavern_t3
 *
 * Strict hygiene:
 * - Zero top-level voxel/Three allocation, zero smooth Three.js primitives
 * - Zero Unicode emoji, zero spaced middle-dot separators, zero Mithril / external IP terms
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
    plinth: paint('ashlar', 0x6f6253),
    quoin: paint('timber', 0x563924),
    wall: paint('plaster', 0xc8a679),
    dado: paint('ashlar', 0x85735e),
    timber: paint('timber', 0x5c3a24),
    plank: paint('timber', 0xa67346),
    floorGround: paint('timber', 0x8f623b),
    paving: paint('tile', 0x786b5c),
    roof: paint('thatch', 0xb68238),
    roofTrim: paint('timber', 0x4f331f),
    brick: paint('ashlar', 0x845743),
    shutter: paint('timber', 0x6e472b),
    iron: paint('metal', 0x3a3f47),
    bronze: paint('metal', 0xb3833e),
    clothA: paint('silk', 0x9c5333),
    clothB: paint('silk', 0xc9a86a),
    bedSilk: paint('silk', 0x7c4e38),
    endgrain: paint('endgrain', 0xc48b52),
    grain: paint('thatch', 0xd6a645),
    water: paint('glaze', 0x45b8b0),
  }),
  2: Object.freeze({
    plinth: paint('ashlar', 0x666e78),
    quoin: paint('ashlar', 0x7d8591),
    wall: paint('plaster', 0xded3bc),
    dado: paint('ashlar', 0x7a808a),
    timber: paint('timber', 0x4d3321),
    plank: paint('timber', 0xa87449),
    floorGround: paint('tile', 0x8c8173),
    paving: paint('tile', 0x70757d),
    roof: paint('tile', 0x8d4633),
    roofAlt: paint('tile', 0x495b69),
    roofTrim: paint('timber', 0x432d1e),
    brick: paint('ashlar', 0x8f4b3b),
    shutter: paint('timber', 0x35586b),
    iron: paint('metal', 0x343a44),
    bronze: paint('metal', 0xc99642),
    clothA: paint('silk', 0x355e73),
    clothB: paint('silk', 0xd9c79e),
    bedSilk: paint('silk', 0x3f6b6e),
    endgrain: paint('endgrain', 0xc78c54),
    grain: paint('thatch', 0xdcb04c),
    water: paint('glaze', 0x38a9d6),
  }),
  3: Object.freeze({
    plinth: paint('ashlar', 0x5f6673),
    quoin: paint('ashlar', 0x918b80),
    wall: paint('ashlar', 0xd9d1c2),
    wallUpper: paint('plaster', 0xe7dec9),
    dado: paint('ashlar', 0x787d87),
    timber: paint('timber', 0x472e1e),
    plank: paint('timber', 0xad784b),
    floorGround: paint('tile', 0x998e7e),
    paving: paint('tile', 0x7b776f),
    roof: paint('tile', 0x2f635c),
    roofTrim: paint('metal', 0xc89844),
    brick: paint('ashlar', 0x85493a),
    shutter: paint('timber', 0x6e3638),
    iron: paint('metal', 0x2f3540),
    bronze: paint('metal', 0xdca946),
    clothA: paint('silk', 0x8f292e),
    clothB: paint('silk', 0xe3be5e),
    bedSilk: paint('silk', 0x7d2e3a),
    endgrain: paint('endgrain', 0xca9058),
    grain: paint('thatch', 0xe3b954),
    water: paint('glaze', 0x4cc9db),
  }),
});

/* ============================================================================
 * 15 Distinct Architectural Plans & Measured Tight Bounding Spans
 * [spanX, spanY, spanZ, xMin, zMin] measured from deterministic LOD0 occupancy
 * ========================================================================== */

export const PART1_SPECS = Object.freeze({
  // 1. Lord Manor (T1 -> T2 -> T3)
  c7_town_lord_manor_t1: Object.freeze({
    line: 'manor', tier: 1,
    canvas: [180, 164, 158],
    plan: { a: 22, b: 162, c: 16, d: 130, floor: 51, plate: 96, rise: 35, doorHalf: 13, doorH: 38 },
    stair: { treads: 16, rise: 3, run: 4, width: 18 },
    rooms: ['初创议事火塘厅', '领主地契与随从寝阁'],
    measured: [157, 150, 140, 13, 9],
  }),
  c7_town_lord_manor_t2: Object.freeze({
    line: 'manor', tier: 2,
    canvas: [216, 180, 174],
    plan: { a: 18, b: 180, c: 16, d: 146, floor: 54, plate: 102, rise: 39, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['税粮议事正堂', '账房与家丁宿阁'],
    measured: [194, 167, 154, 11, 9],
  }),
  c7_town_lord_manor_t3: Object.freeze({
    line: 'manor', tier: 3,
    canvas: [252, 226, 200],
    plan: { a: 16, b: 202, c: 16, d: 164, floor: 57, plate: 108, rise: 42, doorHalf: 19, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['王领议政大殿', '政务官署与领主内阁'],
    measured: [236, 219, 188, 9, 9],
  }),

  // 2. Granary Barn (T1 -> T2 -> T3)
  c7_town_granary_t1: Object.freeze({
    line: 'granary', tier: 1,
    canvas: [164, 148, 146],
    plan: { a: 16, b: 148, c: 16, d: 124, floor: 51, plate: 96, rise: 30, doorHalf: 13, doorH: 38 },
    stair: { treads: 16, rise: 3, run: 4, width: 18 },
    rooms: ['分拣晾谷仓间', '防潮储麦阁楼'],
    measured: [147, 131, 131, 9, 9],
  }),
  c7_town_granary_t2: Object.freeze({
    line: 'granary', tier: 2,
    canvas: [204, 168, 160],
    plan: { a: 28, b: 184, c: 16, d: 138, floor: 54, plate: 102, rise: 36, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['双跨计量谷仓', '滑车吊粮阁'],
    measured: [180, 155, 148, 12, 9],
  }),
  c7_town_granary_t3: Object.freeze({
    line: 'granary', tier: 3,
    canvas: [216, 188, 178],
    plan: { a: 18, b: 198, c: 18, d: 156, floor: 57, plate: 108, rise: 38, doorHalf: 19, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['官仓铁箍储粮殿', '拔风恒温精粮阁'],
    measured: [195, 174, 162, 11, 11],
  }),

  // 3. Lumber Mill (T1 -> T2 -> T3)
  c7_town_lumber_t1: Object.freeze({
    line: 'lumber', tier: 1,
    canvas: [190, 152, 146],
    plan: { a: 16, b: 152, c: 16, d: 128, floor: 51, plate: 96, rise: 33, doorHalf: 13, doorH: 38 },
    stair: { treads: 16, rise: 3, run: 4, width: 18 },
    rooms: ['拉锯劈木工间', '樵夫烘衣休整阁'],
    measured: [168, 138, 135, 9, 9],
  }),
  c7_town_lumber_t2: Object.freeze({
    line: 'lumber', tier: 2,
    canvas: [214, 172, 166],
    plan: { a: 36, b: 190, c: 16, d: 148, floor: 54, plate: 102, rise: 38, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['水轮联动框锯坊', '木模放样与工匠阁'],
    measured: [190, 159, 155, 8, 9],
  }),
  c7_town_lumber_t3: Object.freeze({
    line: 'lumber', tier: 3,
    canvas: [236, 196, 178],
    plan: { a: 16, b: 192, c: 16, d: 160, floor: 57, plate: 108, rise: 40, doorHalf: 19, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['重梁桁架总装车间', '精木库与大匠宿阁'],
    measured: [218, 187, 167, 9, 9],
  }),

  // 4. Stone Quarry (T1 -> T2 -> T3)
  c7_town_quarry_t1: Object.freeze({
    line: 'quarry', tier: 1,
    canvas: [192, 148, 156],
    plan: { a: 16, b: 160, c: 16, d: 126, floor: 51, plate: 96, rise: 28, doorHalf: 13, doorH: 38 },
    stair: { treads: 16, rise: 3, run: 4, width: 18 },
    rooms: ['楔石凿作督工坊', '勘岩图档与石工宿阁'],
    measured: [167, 135, 139, 9, 9],
  }),
  c7_town_quarry_t2: Object.freeze({
    line: 'quarry', tier: 2,
    canvas: [222, 164, 158],
    plan: { a: 16, b: 180, c: 16, d: 140, floor: 54, plate: 102, rise: 33, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['条石规整锯切坊', '石雕放样与匠人宿阁'],
    measured: [203, 150, 147, 9, 9],
  }),
  c7_town_quarry_t3: Object.freeze({
    line: 'quarry', tier: 3,
    canvas: [246, 180, 182],
    plan: { a: 16, b: 200, c: 16, d: 156, floor: 57, plate: 108, rise: 36, doorHalf: 19, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['浮雕柱础精磨堂', '筑城图库与大匠阁'],
    measured: [226, 167, 164, 9, 9],
  }),

  // 5. Town Tavern (T1 -> T2 -> T3; T2 name contains "酒馆" -> hall=true -> clear inner >= 10.0m x 8.0m!)
  c7_town_tavern_t1: Object.freeze({
    line: 'tavern', tier: 1,
    canvas: [180, 168, 162],
    plan: { a: 16, b: 164, c: 16, d: 134, floor: 51, plate: 96, rise: 38, doorHalf: 13, doorH: 38 },
    stair: { treads: 16, rise: 3, run: 4, width: 18 },
    rooms: ['麦酒木吧与火塘堂食', '过路旅人通铺阁'],
    measured: [163, 155, 144, 9, 9],
  }),
  c7_town_tavern_t2: Object.freeze({
    line: 'tavern', tier: 2,
    canvas: [218, 184, 178],
    plan: { a: 26, b: 200, c: 16, d: 158, floor: 54, plate: 102, rise: 41, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['暖炉烤肉大堂与长吧台', '六席工匠客房回廊'],
    measured: [206, 175, 165, 11, 9],
  }),
  c7_town_tavern_t3: Object.freeze({
    line: 'tavern', tier: 3,
    canvas: [254, 202, 200],
    plan: { a: 18, b: 216, c: 16, d: 172, floor: 57, plate: 110, rise: 44, doorHalf: 19, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['百席名匠宴会正厅', '贵宾雅座与名匠客房'],
    measured: [239, 181, 182, 6, 9],
  }),
});

/* ============================================================================
 * Shared Architectural & Cutaway Interior Helpers (1/16m = 0.0625m Precision)
 * ========================================================================== */

/**
 * X-axis symmetric equivalent of `windowBay`: cuts 5-voxel wall cleanly, embeds recessed
 * warm emissive glass, cross mullions, projecting sill, and exterior hinged shutters.
 */
function windowBayX(g, x, y, z, wood, shutter, side = 1) {
  const X = (d) => x + side * d;
  for (let i = -8; i <= 8; i += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - i * i) * 0.5);
    g.clearBox(X(-5), y, z + i, X(2), top, z + i);
    g.box(X(-4), y, z + i, X(-4), top, z + i, i === 0 ? wood : 0xffcf78, MAT_GLASS);
    g.box(x, top + 1, z + i, X(1), top + 2, z + i, wood);
    if (i % 4 === 0) g.box(X(-3), y, z + i, X(-3), top, z + i, wood);
  }
  for (const j of [5, 11]) g.box(X(-3), y + j, z - 8, X(-3), y + j, z + 8, wood);
  g.box(X(-2), y - 2, z - 10, X(3), y - 1, z + 10, wood);
  for (const s of [-1, 1]) {
    g.box(x, y, z + s * 9, X(1), y + 15, z + s * 10, wood);
    g.box(x, y, z + s * 11, X(1), y + 14, z + s * 15, shutter);
    for (const h of [2, 12]) g.box(X(2), y + h, z + s * 10, X(2), y + h, z + s * 15, wood);
  }
}

/**
 * Builds an arched stone fireplace on the North interior wall (`z0 = c + 4`) with glowing coal
 * bed, optional suspended cast-iron cauldron, oak mantel beam, and full-height stone chimney stack.
 * Chimney flue opening is strictly above `chimneyTop - 6` (well above roof seams!).
 */
function buildInteriorHearthAndChimney(g, cx, c, plate, chimneyTop, S, withCauldron = true) {
  const zIn = c + 4;
  g.box(cx - 15, GRADE, c, cx + 15, 44, zIn + 11, S.plinth);
  for (let i = -9; i <= 9; i += 1) {
    const archY = 18 + Math.round(Math.sqrt(81 - i * i));
    g.clearBox(cx + i, GRADE + 2, zIn + 1, cx + i, archY, zIn + 12);
    g.box(cx + i, archY + 1, zIn + 10, cx + i, archY + 2, zIn + 12, S.quoin);
  }
  g.box(cx - 16, 32, zIn + 10, cx + 16, 35, zIn + 14, S.timber);
  g.box(cx - 8, GRADE + 2, zIn + 3, cx + 8, GRADE + 3, zIn + 9, 0xff701a, MAT_COAL);
  for (const s of [-1, 0, 1]) {
    g.ellipsoid(cx + s * 4, GRADE + 4, zIn + 6, 2.5, 3.5, 2.5, 0xffbc38, MAT_COAL);
  }
  if (withCauldron) {
    lathe(g, cx, zIn + 8, [[GRADE + 5, 5], [GRADE + 8, 8], [GRADE + 14, 9], [GRADE + 16, 7]], S.iron, MAT_METAL);
    g.ellipsoid(cx, GRADE + 16, zIn + 8, 6.5, 0.6, 6.5, 0xc85a24);
    strand(g, [[cx - 7, GRADE + 15, zIn + 8], [cx, GRADE + 25, zIn + 8], [cx + 7, GRADE + 15, zIn + 8]], S.iron, 1, MAT_METAL);
  }
  // Chimney breast through 2F & above roof (solid through roof seams!)
  g.box(cx - 7, 44, c, cx + 7, chimneyTop, c + 10, S.brick);
  g.box(cx - 9, chimneyTop - 9, c - 2, cx + 9, chimneyTop - 7, c + 12, S.plinth);
  g.box(cx - 9, chimneyTop - 2, c - 2, cx + 9, chimneyTop, c + 12, S.plinth);
  g.clearBox(cx - 4, chimneyTop - 5, c + 3, cx + 4, chimneyTop + 1, c + 7);
}

/**
 * Builds a complete bed with oak bedframe, headboard/footboard posts, silk-quilted mattress, and pillow.
 */
function stampBed(g, x0, y, z0, S, silkOverride = null) {
  const x1 = x0 + 16;
  const z1 = z0 + 30;
  g.box(x0, y, z0, x1, y + 5, z1, S.timber);
  g.box(x0, y + 6, z0, x1, y + 13, z0 + 2, S.timber);
  g.box(x0, y + 6, z1 - 1, x1, y + 9, z1, S.timber);
  g.box(x0 + 1, y + 6, z0 + 3, x1 - 1, y + 9, z1 - 2, silkOverride || S.bedSilk);
  g.box(x0 + 2, y + 10, z0 + 4, x1 - 2, y + 11, z0 + 10, S.clothB);
}

/**
 * Builds a table with 4 legs, plank tabletop, runner cloth/scroll, brass lamp, and optional benches/stools.
 */
function stampTableSet(g, cx, y, cz, halfW, halfD, S, withLamp = true) {
  for (const dx of [-halfW + 2, halfW - 3]) {
    for (const dz of [-halfD + 2, halfD - 3]) {
      g.box(cx + dx, y, cz + dz, cx + dx + 1, y + 11, cz + dz + 1, S.timber);
    }
  }
  g.box(cx - halfW, y + 12, cz - halfD, cx + halfW, y + 13, cz + halfD, S.plank);
  g.box(cx - Math.min(8, halfW - 2), y + 14, cz - 3, cx + 2, y + 14, cz + 3, S.clothB);
  if (withLamp) {
    lathe(g, cx + Math.min(7, halfW - 3), cz, [[y + 14, 2], codePoint(y + 17, 1), [y + 20, 2.5]], 0xffc959, MAT_LAMP);
  }
  // Flanking benches
  for (const s of [-1, 1]) {
    const bz = cz + s * (halfD + 5);
    g.box(cx - halfW + 3, y, bz - 2, cx - halfW + 4, y + 6, bz + 2, S.timber);
    g.box(cx + halfW - 4, y, bz - 2, cx + halfW - 3, y + 6, bz + 2, S.timber);
    g.box(cx - halfW + 2, y + 7, bz - 2, cx + halfW - 2, y + 8, bz + 2, S.plank);
  }
}
function codePoint(a, b) { return [a, b]; }

/**
 * Builds a tall storage shelf / bookcase / tool rack against an interior wall.
 */
function stampWallRack(g, x0, y, z0, w, d, S) {
  g.box(x0, y, z0, x0 + w, y + 32, z0 + d, S.timber);
  for (const h of [8, 17, 25]) {
    g.clearBox(x0 + 2, y + h - 5, z0 + 2, x0 + w - 2, y + h - 1, z0 + d);
    for (let bx = x0 + 3; bx <= x0 + w - 5; bx += 4) {
      g.box(bx, y + h - 5, z0 + 2, bx + 2, y + h - 2, z0 + d - 1, (bx + h) % 2 === 0 ? S.clothA : S.clothB);
    }
  }
}

/**
 * Builds a coopered oak barrel (`lathe` + iron hoops).
 */
function stampBarrel(g, cx, y, cz, r, h, S) {
  lathe(g, cx, cz, [[y, r - 1], [y + Math.floor(h * 0.5), r + 1], [y + h, r - 1]], S.plank);
  g.ellipsoid(cx, y + 2, cz, r + 0.4, 0.6, r + 0.4, S.iron, MAT_METAL);
  g.ellipsoid(cx, y + h - 2, cz, r + 0.4, 0.6, r + 0.4, S.iron, MAT_METAL);
}

/**
 * Stamps a hanging woven heraldic banner via `drape(...)` anchored directly to the wall face.
 */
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

/* ============================================================================
 * Core Two-Story Shell + Stairwell + Portal + Windows + Roof Builder
 * ========================================================================== */

function buildCoreTwoStoryShell(g, spec, S) {
  const { tier, plan, stair } = spec;
  const { a, b, c, d, floor, plate, doorHalf, doorH } = plan;
  const mid = Math.floor((a + b) / 2);

  // 1. Ground floor & foundation plinth slab (y = 0..3) + threshold porch base out to d + 10
  g.box(a - 2, 0, c - 2, b + 2, 0, d + 2, S.paving);
  g.box(a - 2, 1, c - 2, b + 2, GRADE - 1, d + 2, S.plinth);
  g.box(a, 0, c, b, GRADE - 1, d, S.floorGround);
  g.box(mid - doorHalf - 8, 0, d - 2, mid + doorHalf + 8, GRADE - 1, d + 12, S.paving);
  // Stepped approach edge outside d + 4..d + 12
  g.box(mid - doorHalf - 6, 0, d + 13, mid + doorHalf + 6, 1, d + 15, S.plinth);

  // 2. Second-story floor slab (y = floor - 2 .. floor) & exposed oak ceiling joists
  g.box(a, floor - 2, c, b, floor, d, S.plank);
  const sx = a + 8;
  const sz = d - 14;
  for (let z = c + 8; z <= d - 8; z += 14) {
    // Keep joists outside stairwell shaft [sx - 2 .. sx + stair.width + 2]
    g.box(sx + stair.width + 3, floor - 4, z, b - 4, floor - 3, z + 2, S.timber);
  }

  // 3. Stairwell cutout, treads, stringers & upper guardrail
  const stairZMin = sz - stair.treads * stair.run - 3;
  g.clearBox(sx, floor - 4, stairZMin, sx + stair.width - 1, floor, sz);
  for (let i = 0; i < stair.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stair.rise;
    const tz = sz - i * stair.run;
    g.box(sx, Math.max(GRADE, ty - 4), tz - stair.run + 1, sx + stair.width - 1, ty, tz, S.plank);
    // Outer stringer & baluster strictly on inner edge x = sx + stair.width - 1 (outside j in [2..width-3])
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
  // Upper landing safety balustrade along stairwell eastern rim (x = sx + stair.width + 1)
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

  // 5. Projecting masonry plinth courses, story belt-beams, eave wall-plates & corner quoins/crowns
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

  // 6. Facade framing: T1 slightly bowed round-log posts, T2 oak half-timber & diagonal braces, T3 granite buttresses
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
        // T3 stepped stone pilaster buttresses
        g.box(x - 3, 0, z + outS, x + 3, floor + 6, z + outS * 3, S.quoin);
        g.box(x - 2, floor + 7, z + outS, x + 2, plate - 3, z + outS * 2, S.quoin);
      }
    }
  }

  // 7. Five-cell cut-through recessed glowing windows on all 4 facades (`windowBay` & `windowBayX`)
  const winY1 = GRADE + 15;
  const winY2 = floor + 13;
  const winLeftX = a + 26;
  const winRightX = b - 26;
  for (const wx of [winLeftX, winRightX]) {
    if (Math.abs(wx - mid) > doorHalf + 14) {
      windowBay(g, wx, winY1, d, S.timber, S.shutter, 1);
    }
    windowBay(g, wx, winY2, d, S.timber, S.shutter, 1);
    windowBay(g, wx, winY1, c, S.timber, S.shutter, -1);
    windowBay(g, wx, winY2, c, S.timber, S.shutter, -1);
  }
  const winZ1 = c + 28;
  const winZ2 = d - 28;
  for (const wz of (d - c >= 124 ? [winZ1, winZ2] : [Math.floor((c + d) / 2)])) {
    windowBayX(g, a, winY2, wz, S.timber, S.shutter, -1);
    windowBayX(g, b, winY2, wz, S.timber, S.shutter, 1);
  }

  // 8. Exposed projecting eave rafters & diagonal brackets along front/rear plates
  for (let x = a + 2; x <= b - 2; x += 12) {
    g.box(x, plate - 3, c - 6, x + 2, plate - 1, d + 6, S.timber);
    strand(g, [[x + 1, plate - 12, d], [x + 1, plate - 2, d + 5]], S.timber, 1);
    strand(g, [[x + 1, plate - 12, c], [x + 1, plate - 2, c - 5]], S.timber, 1);
  }

  // 9. Portal surround, tier-authentic porch hood & wrought-iron hanging lantern / signboard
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
  // Wrought-iron bracket lantern & relief plaque beside entrance (strictly outside doorHalf + 5)
  const signX = mid + doorHalf + 7;
  g.box(signX, GRADE + 32, d, signX + 1, GRADE + 34, d + 11, S.iron, MAT_METAL);
  g.box(signX - 3, GRADE + 23, d + 8, signX + 4, GRADE + 31, d + 10, S.plank);
  g.ellipsoid(signX, GRADE + 27, d + 11, 2.5, 2.5, 1, S.bronze, MAT_METAL);
  lathe(g, mid - doorHalf - 7, d + 5, [[GRADE + 22, 2], [GRADE + 26, 3], [GRADE + 30, 1.5]], 0xffc857, MAT_LAMP);
  strand(g, [[mid - doorHalf - 7, GRADE + 31, d + 5], [mid - doorHalf - 7, GRADE + 33, d]], S.iron, 1, MAT_METAL);

  return { mid, sx, sz, stairZMin };
}

/* ============================================================================
 * Domain-Specific Exterior Landmarks & Two-Story Cutaway Interiors (5 Lines x 3 Tiers)
 * ========================================================================== */

function decorateManorLine(g, spec, S, info) {
  const { tier, plan } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf } = plan;
  const { mid } = info;

  // Interior Floor 1: Governance hearth, charter council table, chairs, deed chests
  buildInteriorHearthAndChimney(g, mid - 12, c, plate, plate + rise + (tier === 1 ? 18 : tier === 2 ? 25 : 32), S, tier >= 2);
  stampTableSet(g, mid + 20, GRADE, Math.floor((c + d) / 2) + 4, tier === 3 ? 20 : 14, 9, S, true);
  stampWallRack(g, b - 28, GRADE, c + 8, 20, 7, S);

  // Interior Floor 2: Lord & steward bedrooms, writing desk, ledger bookcases
  stampBed(g, b - 26, floor + 1, c + 12, S);
  if (tier >= 2) stampBed(g, b - 48, floor + 1, c + 12, S, S.clothA);
  if (tier === 3) stampBed(g, mid - 8, floor + 1, c + 12, S);
  stampTableSet(g, mid + 14, floor + 1, d - 34, 11, 6, S, true);
  stampWallRack(g, a + 36, floor + 1, c + 7, 22, 6, S);

  if (tier === 1) {
    // T1: Peeled-log front colonnade veranda & pioneer pennant mast + west supply rack
    g.box(a - 8, 0, c + 18, a, GRADE - 1, d - 16, S.plinth);
    for (let k = 0; k < 3; k += 1) {
      g.box(a - 7, GRADE + k * 4, c + 22, a - 1, GRADE + 2 + k * 4, d - 22, S.plank);
      g.box(a - 7, GRADE + k * 4, d - 21, a - 2, GRADE + 2 + k * 4, d - 21, S.endgrain);
    }
    for (let j = 0; j < 10; j += 1) {
      g.box(a - j, 36 - Math.floor(j / 2), c + 16, a - j, 38 - Math.floor(j / 2), d - 16, S.roof);
    }
    g.box(b - 6, 0, d + 1, b + 4, GRADE - 1, d + 18, S.paving);
    g.box(b - 1, GRADE, d + 14, b + 1, plate + 24, d + 16, S.timber);
    stampWovenBanner(g, b, plate + 20, d + 15, 4, 18, S);
  } else if (tier === 2) {
    // T2: 2F cantilevered watch balcony over front porch + East cut-stone tax-vault annex
    g.clearBox(mid - 8, floor + 1, d - 5, mid + 8, floor + 35, d + 1);
    g.box(mid - 26, floor - 2, d + 1, mid + 26, floor, d + 16, S.plank);
    g.box(mid - 26, floor + 14, d + 15, mid + 26, floor + 15, d + 16, S.timber);
    for (let x = mid - 26; x <= mid + 26; x += 5) {
      g.box(x, floor + 1, d + 15, x + 1, floor + 13, d + 16, S.timber);
    }
    for (const s of [-1, 1]) {
      const bx = mid + s * 24;
      g.box(bx - 1, 0, d + 1, bx + 1, floor - 2, d + 15, S.paving);
      g.box(bx - 1, GRADE, d + 13, bx + 1, floor - 2, d + 15, S.timber);
    }
    // East 1-story stone tax-vault annex
    g.box(b + 1, 0, c + 20, b + 24, GRADE - 1, d - 20, S.plinth);
    g.box(b + 1, GRADE, c + 22, b + 22, floor + 4, d - 22, S.dado);
    for (let j = 0; j <= 23; j += 1) {
      g.box(b + j, floor + 12 - Math.floor(j / 3), c + 19, b + j, floor + 15 - Math.floor(j / 3), d - 19, S.roofAlt);
    }
    relief(g, b + 22, GRADE + 10, Math.floor((c + d) / 2) - 8, 0, 16, S.iron);
  } else {
    // T3: Attached East Octagonal Guard Turret + 2F Stone Council Balcony + Twin Banners + Forecourt Fountain
    const tx = b + 20;
    const tz = Math.floor((c + d) / 2);
    g.box(b, 0, tz - 26, tx + 22, 0, tz + 26, S.paving);
    g.box(b, 1, tz - 26, tx + 22, GRADE - 1, tz + 26, S.plinth);
    for (let dx = -22; dx <= 22; dx += 1) {
      for (let dz = -22; dz <= 22; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 13);
        if (oct > 22) continue;
        g.box(tx + dx, 0, tz + dz, tx + dx, GRADE - 1, tz + dz, S.floorGround);
        g.box(tx + dx, floor - 2, tz + dz, tx + dx, floor, tz + dz, S.plank);
        if (oct >= 18) {
          g.box(tx + dx, GRADE, tz + dz, tx + dx, 160, tz + dz, S.wall);
        }
        // Tall conical verdigris keep turret spire
        const spireY = 161 + Math.round(42 * (1 - oct / 23));
        g.box(tx + dx, oct >= 18 ? 159 : spireY - 3, tz + dz, tx + dx, spireY, tz + dz, S.roof);
      }
    }
    lathe(g, tx, tz, [[202, 4], [209, 2], [213, 3], [218, 0.6]], S.bronze, MAT_METAL);
    // Open interior passage into guard turret on 1F & 2F (strictly below plate - 8!)
    g.clearBox(b - 5, GRADE, tz - 8, tx - 14, GRADE + 34, tz + 8);
    g.clearBox(b - 5, floor + 1, tz - 8, tx - 14, floor + 34, tz + 8);
    stampTableSet(g, tx + 2, floor + 1, tz, 7, 5, S, true);

    // 2F council balcony & twin woven heraldic banners
    g.clearBox(mid - 9, floor + 1, d - 5, mid + 9, floor + 36, d + 1);
    g.box(mid - 28, floor - 2, d + 1, mid + 28, floor + 1, d + 14, S.quoin);
    for (let x = mid - 26; x <= mid + 26; x += 4) {
      lathe(g, x, d + 13, [[floor + 2, 1.2], [floor + 8, 1.8], [floor + 13, 1.2]], S.quoin);
    }
    g.box(mid - 28, floor + 14, d + 12, mid + 28, floor + 16, d + 14, S.quoin);
    stampWovenBanner(g, mid - 38, plate - 6, d + 1, 5, 28, S);
    stampWovenBanner(g, mid + 38, plate - 6, d + 1, 5, 28, S);

    // Forecourt carved stone fountain west of entrance corridor (100% 6-connected via paved apron!)
    const fx = a + 26;
    const fz = d + 18;
    g.box(a + 6, 0, d, mid - doorHalf - 4, GRADE - 1, fz + 14, S.paving);
    lathe(g, fx, fz, [[GRADE, 13], [GRADE + 5, 14], [GRADE + 7, 12]], S.quoin);
    g.ellipsoid(fx, GRADE + 6, fz, 10, 1, 10, S.water, MAT_LAMP);
    lathe(g, fx, fz, [[GRADE + 6, 3], [GRADE + 14, 2], [GRADE + 19, 5], [GRADE + 24, 1.2]], S.bronze, MAT_METAL);
  }
}

function decorateGranaryLine(g, spec, S, info) {
  const { tier, plan } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf } = plan;
  const { mid } = info;

  // Interior Floor 1: Partitioned oak grain bins heaped with golden wheat + winnowing counter + casks
  for (let k = 0; k < (tier === 3 ? 3 : 2); k += 1) {
    const bx0 = mid - 4 + k * 24;
    if (bx0 + 20 > b - 6) break;
    g.box(bx0, GRADE, c + 7, bx0 + 20, GRADE + 16, c + 30, S.timber);
    g.box(bx0 + 2, GRADE + 1, c + 9, bx0 + 18, GRADE + 18, c + 28, S.grain);
  }
  stampTableSet(g, b - 28, GRADE, d - 34, 12, 6, S, true);
  stampBarrel(g, b - 18, GRADE, c + 44, 6, 14, S);
  stampBarrel(g, b - 32, GRADE, c + 44, 5, 13, S);

  // Interior Floor 2: Sacked flour pallets, ventilated seed shelves & farmhand cots
  stampBed(g, b - 24, floor + 1, c + 10, S);
  if (tier >= 2) stampBed(g, b - 44, floor + 1, c + 10, S);
  g.box(mid - 6, floor + 1, c + 12, mid + 20, floor + 4, c + 38, S.plank);
  for (let sx = mid - 4; sx <= mid + 14; sx += 8) {
    g.ellipsoid(sx + 2, floor + 9, c + 22, 4, 5, 7, S.clothB);
    g.ellipsoid(sx + 2, floor + 9, c + 32, 4, 5, 5, S.grain);
  }
  stampWallRack(g, a + 36, floor + 1, c + 7, 22, 6, S);

  if (tier === 1) {
    // T1: Damp-proof stone corner buttress pads + front-west grain unloading ramp & stacked sacks
    g.box(a, 0, d + 1, mid - doorHalf - 6, GRADE - 1, d + 15, S.paving);
    for (let s = 0; s < 8; s += 1) {
      g.box(a + 8, GRADE, d + 2 + s, a + 28, GRADE + 7 - s, d + 3 + s, S.plank);
    }
    g.ellipsoid(a + 16, GRADE + 11, d + 4, 5, 4, 4, S.clothB);
    g.ellipsoid(a + 24, GRADE + 10, d + 5, 4, 4, 4, S.grain);
  } else if (tier === 2) {
    // T2: Projecting 2F hayloft hoist beam & forged-iron pulley wheel + west covered sack-loading dock + stone trough
    const hx = mid + doorHalf + 18;
    g.box(hx - 2, plate - 8, d - 6, hx + 2, plate - 4, d + 16, S.timber);
    g.ellipsoid(hx, plate - 9, d + 13, 1.5, 4, 4, S.iron, MAT_METAL);
    g.box(hx, plate - 26, d + 13, hx, plate - 9, d + 13, S.iron, MAT_METAL);
    g.ellipsoid(hx, plate - 29, d + 13, 5, 6, 5, S.clothB);
    // Rat-guard stone grain trough on front-east apron
    g.box(mid + doorHalf + 4, 0, d + 1, b, GRADE - 1, d + 15, S.paving);
    g.box(b - 30, GRADE, d + 6, b - 8, GRADE + 8, d + 14, S.plinth);
    g.box(b - 28, GRADE + 6, d + 8, b - 10, GRADE + 9, d + 12, S.grain);
    // West covered loading dock
    g.box(a - 16, 0, c + 20, a, GRADE - 1, d - 20, S.plinth);
    g.box(a - 15, GRADE, c + 22, a, GRADE + 6, d - 22, S.plank);
    for (const z of [c + 24, d - 25]) g.box(a - 14, GRADE + 7, z, a - 12, floor - 2, z + 2, S.timber);
    for (let j = 0; j <= 16; j += 1) {
      g.box(a - j, floor + 4 - Math.floor(j / 3), c + 20, a - j, floor + 6 - Math.floor(j / 3), d - 20, S.roof);
    }
    // Rooftop central hoist gable ridge vent
    g.box(mid - 10, plate + rise - 4, Math.floor((c + d) / 2) - 10, mid + 10, plate + rise + 12, Math.floor((c + d) / 2) + 10, S.wall);
    g.box(mid - 12, plate + rise + 13, Math.floor((c + d) / 2) - 12, mid + 12, plate + rise + 16, Math.floor((c + d) / 2) + 12, S.roof);
  } else {
    // T3: Three rooftop bronze-domed ventilation cupolas + heavy granite side buttresses + harvest banners
    const cz = Math.floor((c + d) / 2);
    for (const cx of [mid - 42, mid, mid + 42]) {
      const isMain = cx === mid;
      const topBase = plate + rise - (isMain ? 2 : 10);
      g.box(cx - 8, plate + 8, cz - 8, cx + 8, topBase + 14, cz + 8, S.quoin);
      lathe(g, cx, cz, [[topBase + 15, 10], [topBase + 20, 8], [topBase + 25, 4], [topBase + 29, 1]], S.bronze, MAT_METAL);
    }
    for (const z of [c + 34, d - 34]) {
      g.box(a - 5, 0, z - 3, a - 1, plate - 8, z + 3, S.quoin);
      g.box(b + 1, 0, z - 3, b + 5, plate - 8, z + 3, S.quoin);
    }
    g.box(a + 8, 0, d + 1, b - 8, GRADE - 1, d + 16, S.paving);
    stampBarrel(g, a + 20, GRADE, d + 9, 6, 14, S);
    stampBarrel(g, b - 20, GRADE, d + 9, 6, 14, S);
    stampWovenBanner(g, mid - 34, plate - 6, d + 1, 5, 26, S);
    stampWovenBanner(g, mid + 34, plate - 6, d + 1, 5, 26, S);
  }
}

function decorateLumberLine(g, spec, S, info) {
  const { tier, plan } = spec;
  const { a, b, c, d, floor, plate, rise } = plan;
  const { mid } = info;

  // Interior Floor 1: Heavy reciprocating saw-bench / joinery trestle, iron sawblade, stacked squared beams
  const sawX = mid + 18;
  const sawZ = Math.floor((c + d) / 2);
  g.box(sawX - 18, GRADE, sawZ - 7, sawX + 18, GRADE + 13, sawZ + 7, S.timber);
  g.box(sawX - 22, GRADE + 14, sawZ - 4, sawX + 22, GRADE + 18, sawZ + 4, S.plank);
  g.box(sawX - 22, GRADE + 14, sawZ - 4, sawX - 22, GRADE + 18, sawZ + 4, S.endgrain);
  g.box(sawX - 1, GRADE + 8, sawZ - 9, sawX + 1, GRADE + 28, sawZ + 9, S.iron, MAT_METAL);
  if (tier >= 2) {
    // Overhead saw frame & brass drive gear
    g.box(sawX - 14, GRADE + 14, sawZ - 9, sawX - 12, floor - 5, sawZ - 7, S.timber);
    g.box(sawX + 12, GRADE + 14, sawZ - 9, sawX + 14, floor - 5, sawZ - 7, S.timber);
    g.ellipsoid(sawX, GRADE + 26, sawZ - 10, 6, 6, 1.5, S.bronze, MAT_METAL);
  }
  buildInteriorHearthAndChimney(g, mid - 10, c, plate, plate + rise + (tier === 1 ? 8 : 18), S, false);

  // Interior Floor 2: Pattern drafting table, drying plank racks & carpenter beds
  stampBed(g, b - 24, floor + 1, c + 10, S);
  if (tier >= 2) stampBed(g, b - 44, floor + 1, c + 10, S);
  if (tier === 3) stampBed(g, b - 64, floor + 1, c + 10, S, S.clothA);
  stampTableSet(g, mid + 14, floor + 1, d - 34, 13, 6, S, true);
  stampWallRack(g, a + 36, floor + 1, c + 7, 24, 6, S);

  if (tier === 1) {
    // T1: East open-sided timber saw-shed canopy + stacked bark logs with endgrain rings & crosscut saw
    g.box(b + 1, 0, c + 14, b + 24, GRADE - 1, d - 14, S.plinth);
    for (const z of [c + 16, d - 18]) {
      g.box(b + 20, GRADE, z, b + 23, floor - 4, z + 3, S.timber);
    }
    for (let j = 0; j <= 24; j += 1) {
      g.box(b + j, floor + 2 - Math.floor(j / 2), c + 12, b + j, floor + 4 - Math.floor(j / 2), d - 12, S.roof);
    }
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3 - row; col += 1) {
        const lx = b + 5 + col * 6 + row * 3;
        const ly = GRADE + row * 5;
        g.box(lx, ly, c + 24, lx + 4, ly + 4, d - 24, S.timber);
        g.box(lx, ly, d - 24, lx + 4, ly + 4, d - 24, S.endgrain);
      }
    }
    g.box(b + 6, GRADE + 15, Math.floor((c + d) / 2) - 1, b + 19, GRADE + 18, Math.floor((c + d) / 2), S.iron, MAT_METAL);
  } else if (tier === 2) {
    // T2: West stone headrace flume + glowing stream + large 8-spoked paddle waterwheel + axle piercing wall
    const wz = Math.floor((c + d) / 2);
    g.box(a - 28, 0, c + 10, a - 1, 0, d - 10, S.paving);
    g.box(a - 28, 1, c + 10, a - 1, GRADE + 8, d - 10, S.plinth);
    g.clearBox(a - 24, GRADE + 2, c + 14, a - 5, GRADE + 9, d - 14);
    g.box(a - 24, GRADE + 2, c + 14, a - 5, GRADE + 5, d - 14, S.water, MAT_LAMP);
    // Iron drive axle connecting waterwheel hub into west masonry wall
    g.box(a - 18, GRADE + 24, wz - 2, a + 6, GRADE + 28, wz + 2, S.iron, MAT_METAL);
    const R = 21;
    const hubY = GRADE + 26;
    for (let dy = -R; dy <= R; dy += 1) {
      for (let dz = -R; dz <= R; dz += 1) {
        const dist = Math.hypot(dy, dz);
        if (dist > R + 0.6) continue;
        const isRim = dist >= R - 3 && dist <= R;
        const isSpoke = Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1;
        if (isRim || isSpoke) {
          g.box(a - 16, hubY + dy, wz + dz, a - 11, hubY + dy, wz + dz, isRim ? S.timber : S.plank);
        }
        if (dist > R - 1 && (dy % 6 === 0 || dz % 6 === 0)) {
          g.box(a - 17, hubY + dy, wz + dz, a - 10, hubY + dy, wz + dz, S.bronze, MAT_METAL);
        }
      }
    }
  } else {
    // T3: East red-brick wood-seasoning kiln & tall brick smokestack + bronze-geared timber jib crane
    g.box(b + 1, 0, c + 12, b + 32, GRADE - 1, d - 8, S.paving);
    // Brick drying kiln chamber & tall square stack (y up to 186)
    g.box(b + 1, GRADE, c + 16, b + 24, floor + 14, c + 56, S.brick);
    for (let j = 0; j <= 24; j += 1) {
      g.box(b + j, floor + 22 - Math.floor(j / 3), c + 14, b + j, floor + 25 - Math.floor(j / 3), c + 58, S.roof);
    }
    g.box(b + 10, GRADE, c + 20, b + 23, 186, c + 33, S.brick);
    g.box(b + 8, 174, c + 18, b + 25, 176, c + 35, S.quoin);
    g.box(b + 8, 184, c + 18, b + 25, 186, c + 35, S.quoin);
    g.box(b + 14, GRADE + 3, c + 56, b + 19, GRADE + 10, c + 57, 0xff6e24, MAT_COAL);

    // Bronze-geared timber jib crane hoisting bundled siege timber on SE yard
    const cx = b + 14;
    const cz = d - 28;
    g.box(cx - 2, GRADE, cz - 2, cx + 2, plate + 12, cz + 2, S.timber);
    g.ellipsoid(cx, GRADE + 16, cz + 3, 5, 5, 1.5, S.bronze, MAT_METAL);
    strand(g, [[b, plate - 6, cz], [cx + 16, plate + 18, cz]], S.timber, 2);
    g.box(cx + 14, plate - 10, cz, cx + 15, plate + 16, cz + 1, S.iron, MAT_METAL);
    g.box(cx + 8, plate - 15, cz - 8, cx + 20, plate - 10, cz + 9, S.plank);
    g.box(cx + 8, plate - 15, cz + 9, cx + 20, plate - 10, cz + 9, S.endgrain);
    stampWovenBanner(g, mid - 36, plate - 6, d + 1, 5, 26, S);
  }
}

function decorateQuarryLine(g, spec, S, info) {
  const { tier, plan } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf } = plan;
  const { mid } = info;

  // Interior Floor 1: Stone-splitting anvil block, iron chisel/wedge forge hearth & mason bench
  buildInteriorHearthAndChimney(g, mid - 12, c, plate, plate + rise + (tier === 1 ? 10 : tier === 2 ? 14 : 22), S, false);
  const qx = mid + 20;
  const qz = Math.floor((c + d) / 2);
  g.box(qx - 12, GRADE, qz - 10, qx + 12, GRADE + 12, qz + 10, S.plinth);
  g.box(qx - 8, GRADE + 13, qz - 6, qx + 8, GRADE + 21, qz + 6, S.quoin);
  g.box(qx - 1, GRADE + 22, qz - 4, qx + 1, GRADE + 26, qz + 4, S.iron, MAT_METAL);
  if (tier >= 2) {
    // Pendulum stone-cutting saw frame / carved capital lathe pedestal
    g.box(qx - 14, GRADE, qz - 12, qx - 12, floor - 6, qz - 10, S.timber);
    g.box(qx + 12, GRADE, qz - 12, qx + 14, floor - 6, qz - 10, S.timber);
    g.box(qx - 14, floor - 8, qz - 12, qx + 14, floor - 6, qz - 10, S.timber);
    strand(g, [[qx, floor - 8, qz - 11], [qx, GRADE + 22, qz]], S.iron, 1, MAT_METAL);
  }
  if (tier === 3) {
    lathe(g, b - 22, c + 28, [[GRADE, 7], [GRADE + 6, 5], [GRADE + 18, 5], [GRADE + 22, 8]], S.wall);
  }

  // Interior Floor 2: Stratum core sample cabinet, architect drafting desk & mason beds
  stampBed(g, b - 24, floor + 1, c + 10, S);
  if (tier >= 2) stampBed(g, b - 44, floor + 1, c + 10, S);
  if (tier === 3) stampBed(g, b - 64, floor + 1, c + 10, S, S.clothA);
  stampTableSet(g, mid + 14, floor + 1, d - 34, 12, 6, S, true);
  stampWallRack(g, a + 36, floor + 1, c + 7, 22, 6, S);

  if (tier === 1) {
    // T1: Front-east cantilevered pulley stone-cutting deck + suspended ashlar block & stepped rubble bench!
    g.box(mid + doorHalf + 6, 0, d + 1, b + 15, GRADE + 3, d + 21, S.plinth);
    g.box(b + 1, 0, c + 18, b + 15, GRADE + 8, d, S.plinth);
    g.box(b + 3, GRADE + 9, c + 24, b + 13, GRADE + 16, c + 44, S.quoin);
    // Cantilevered overhead pulley beam projecting from upper east front wall
    const px = b - 10;
    g.box(px - 2, floor + 4, d - 4, px + 2, floor + 8, d + 19, S.timber);
    strand(g, [[px, floor - 10, d + 1], [px, floor + 5, d + 15]], S.timber, 1);
    g.ellipsoid(px, floor + 2, d + 17, 1.5, 3.5, 3.5, S.bronze, MAT_METAL);
    g.box(px, GRADE + 18, d + 17, px, floor + 2, d + 17, S.iron, MAT_METAL);
    g.box(px - 6, GRADE + 9, d + 12, px + 6, GRADE + 18, d + 20, S.quoin);
  } else if (tier === 2) {
    // T2: East heavy A-frame timber stone-hoist derrick & iron-rail flatbed cart
    g.box(b + 1, 0, c + 12, b + 31, GRADE - 1, d - 12, S.paving);
    // Iron rails & flatbed cart
    for (const rx of [b + 10, b + 22]) {
      g.box(rx, GRADE, c + 16, rx + 1, GRADE + 1, d - 16, S.iron, MAT_METAL);
    }
    const mz = Math.floor((c + d) / 2);
    g.box(b + 8, GRADE + 2, mz - 12, b + 24, GRADE + 5, mz + 12, S.plank);
    // A-frame derrick legs + crossbeam + suspended ashlar block
    for (const lz of [mz - 18, mz + 18]) {
      strand(g, [[b + 4, GRADE, lz], [b + 16, plate - 8, lz]], S.timber, 2);
      strand(g, [[b + 28, GRADE, lz], [b + 16, plate - 8, lz]], S.timber, 2);
    }
    g.box(b, plate - 10, mz - 20, b + 18, plate - 7, mz + 20, S.timber);
    g.ellipsoid(b + 16, plate - 12, mz, 3.5, 3.5, 1.5, S.bronze, MAT_METAL);
    g.box(b + 16, GRADE + 22, mz, b + 16, plate - 12, mz, S.iron, MAT_METAL);
    g.box(b + 10, GRADE + 11, mz - 7, b + 22, GRADE + 22, mz + 7, S.wall);
  } else {
    // T3: South-East bronze-pulley overhead bridge gantry crane & glowing water stone-polishing basin
    g.box(b + 1, 0, c + 14, b + 34, GRADE - 1, d + 16, S.paving);
    // Four-post bridge gantry crane
    for (const gx of [b + 6, b + 28]) {
      for (const gz of [c + 26, d - 10]) {
        g.box(gx - 2, GRADE, gz - 2, gx + 2, plate - 4, gz + 2, S.timber);
      }
      g.box(gx - 2, plate - 6, c + 24, gx + 2, plate - 2, d - 8, S.timber);
    }
    const cz = Math.floor((c + d) / 2) + 6;
    g.box(b, plate - 2, cz - 3, b + 31, plate + 2, cz + 3, S.bronze, MAT_METAL);
    g.box(b + 17, GRADE + 26, cz, b + 17, plate - 2, cz, S.iron, MAT_METAL);
    lathe(g, b + 17, cz, [[GRADE + 12, 6], [GRADE + 19, 5], [GRADE + 26, 7]], S.quoin);
    // Glowing water stone-polishing basin in front of gantry
    g.box(b + 6, GRADE, d - 4, b + 28, GRADE + 7, d + 13, S.quoin);
    g.box(b + 9, GRADE + 5, d - 1, b + 25, GRADE + 7, d + 10, S.water, MAT_LAMP);
    stampWovenBanner(g, mid - 38, plate - 6, d + 1, 5, 26, S);
  }
}

function decorateTavernLine(g, spec, S, info) {
  const { tier, plan } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf } = plan;
  const { mid } = info;

  // Interior Floor 1: Taproom oak bar counter, coopered ale casks, roast hearth, and dining tables
  const barX = b - 34;
  g.box(barX, GRADE, c + 12, barX + 5, GRADE + 15, c + 54, S.timber);
  g.box(barX - 1, GRADE + 16, c + 11, barX + 26, GRADE + 17, c + 55, S.plank);
  for (let bz = c + 18; bz <= c + 48; bz += 10) {
    lathe(g, barX - 6, bz, [[GRADE, 2], [GRADE + 9, 1.2], [GRADE + 11, 3]], S.timber);
    g.box(barX + 2, GRADE + 18, bz, barX + 2, GRADE + 21, bz + 1, S.bronze, MAT_METAL);
  }
  stampBarrel(g, b - 14, GRADE, c + 20, 6, 15, S);
  stampBarrel(g, b - 14, GRADE, c + 38, 6, 15, S);

  stampTableSet(g, mid + 14, GRADE, d - 36, tier === 3 ? 18 : 13, 7, S, true);
  if (tier >= 2) {
    stampTableSet(g, mid - 12, GRADE, Math.floor((c + d) / 2) + 4, 13, 7, S, true);
  }

  // Interior Floor 2: Traveller / artisan guest beds with colorful silk quilts & washstand
  const bedCount = tier === 1 ? 2 : tier === 2 ? 3 : 4;
  for (let i = 0; i < bedCount; i += 1) {
    const bx = b - 24 - i * 21;
    if (bx < a + 38) break;
    stampBed(g, bx, floor + 1, c + 10, S, i % 2 === 0 ? S.bedSilk : S.clothA);
  }
  stampTableSet(g, mid + 18, floor + 1, d - 34, 12, 6, S, true);

  if (tier === 1) {
    // T1: Rear cooking hearth chimney + front-west woven cloth beer awning (`drape`) & roadside barrels
    buildInteriorHearthAndChimney(g, mid - 14, c, plate, plate + rise + 20, S, true);
    g.box(a, 0, d + 1, mid - doorHalf - 6, GRADE - 1, d + 18, S.paving);
    for (const ax of [a + 4, mid - doorHalf - 8]) {
      g.box(ax, GRADE, d + 15, ax + 2, GRADE + 32, d + 17, S.timber);
    }
    drape(
      g,
      mid - doorHalf - 12 - (a + 4),
      15,
      (u, v) => [a + 4 + u, GRADE + 38 - Math.floor(v * 0.4), d + 1 + v],
      (x, y, z) => (Math.floor(x / 4) % 2 === 0 ? S.clothA(x, y, z) : S.clothB(x, y, z))
    );
    stampBarrel(g, a + 12, GRADE, d + 9, 5, 13, S);
    g.box(a + 22, GRADE, d + 8, mid - doorHalf - 12, GRADE + 7, d + 12, S.plank);
  } else if (tier === 2) {
    // T2 (`暖炉大酒馆`, hall=true): Colossal West Gable Red-Brick Roast-Hearth Chimney + East Cask Cellar Bulkhead
    const hz = Math.floor((c + d) / 2) - 10;
    // Interior arched spit-roast hearth along West wall (clear of stairwell which is at z = d - 99 .. d - 14? Wait: put hearth on North wall AND exterior/west-north chimney at z = c + 14..c + 34!)
    buildInteriorHearthAndChimney(g, mid - 18, c, plate, plate + rise + 20, S, true);
    // Massive exterior West-North red-brick roast chimney stack (x = a - 14 .. a, z = c + 10 .. c + 32, y = 0 .. 174)
    g.box(a - 14, 0, c + 10, a, 76, c + 32, S.brick);
    g.box(a - 11, 77, c + 13, a, 128, c + 29, S.brick);
    g.box(a - 9, 129, c + 15, a - 1, 174, c + 27, S.brick);
    g.box(a - 11, 171, c + 13, a + 1, 174, c + 29, S.plinth);
    g.box(a - 15, GRADE + 3, c + 18, a - 14, GRADE + 10, c + 24, 0xff6e24, MAT_COAL);
    // East sloped timber beer-cellar bulkhead & outdoor cask rack
    g.box(b + 1, 0, c + 26, b + 16, GRADE - 1, d - 26, S.paving);
    for (let j = 0; j < 13; j += 1) {
      g.box(b + 1 + j, GRADE, c + 30, b + 2 + j, GRADE + 16 - j, c + 56, S.plank);
    }
    stampBarrel(g, b + 8, GRADE, d - 36, 5, 13, S);
  } else {
    // T3 (`双层宴会楼`, complex): Full-span 2F cantilevered banquet gallery + twin West brick chimneys + East copper-kettle brewery wing
    buildInteriorHearthAndChimney(g, mid - 24, c, plate, plate + rise + 26, S, true);
    // Twin West red-brick kitchen chimneys (y up to 180, paving underside at y=0)
    for (const cz of [c + 18, d - 42]) {
      g.box(a - 12, 0, cz, a, 0, cz + 16, S.paving);
      g.box(a - 12, 1, cz, a, 92, cz + 16, S.brick);
      g.box(a - 9, 93, cz + 2, a - 1, 180, cz + 14, S.brick);
      g.box(a - 11, 177, cz, a + 1, 180, cz + 16, S.quoin);
    }
    // 2F cantilevered carved-oak banquet dining gallery across front facade
    g.clearBox(mid - 9, floor + 1, d - 5, mid + 9, floor + 36, d + 1);
    g.box(a + 14, floor - 2, d + 1, b - 14, floor, d + 16, S.plank);
    g.box(a + 14, floor + 14, d + 15, b - 14, floor + 15, d + 16, S.timber);
    for (let x = a + 14; x <= b - 14; x += 5) {
      g.box(x, floor + 1, d + 15, x + 1, floor + 13, d + 16, S.timber);
    }
    for (const px of [a + 18, mid - doorHalf - 8, mid + doorHalf + 8, b - 18]) {
      g.box(px - 2, 0, d + 1, px + 2, GRADE - 1, d + 16, S.paving);
      g.box(px - 1, GRADE, d + 13, px + 1, floor - 2, d + 15, S.timber);
      lathe(g, px, d + 15, [[floor - 9, 2], [floor - 5, 2.8], [floor - 3, 1.2]], 0xffc857, MAT_LAMP);
    }
    // East half-timbered brewery wing with gleaming copper brewing kettle (`lathe`)
    g.box(b + 1, 0, c + 20, b + 28, GRADE - 1, d - 20, S.paving);
    g.box(b + 1, GRADE, c + 22, b + 26, floor + 8, d - 44, S.dado);
    for (let j = 0; j <= 27; j += 1) {
      g.box(b + j, floor + 18 - Math.floor(j / 3), c + 20, b + j, floor + 21 - Math.floor(j / 3), d - 42, S.roof);
    }
    lathe(g, b + 15, d - 30, [[GRADE, 8], [GRADE + 10, 10], [GRADE + 18, 7], [GRADE + 26, 3]], S.bronze, MAT_METAL);
    stampWovenBanner(g, a + 16, floor + 34, d + 16, 4, 20, S);
    stampWovenBanner(g, b - 16, floor + 34, d + 16, 4, 20, S);
  }
}

/* ============================================================================
 * Mastercraft V3 Entry Builder & Descriptor Upgrader
 * ========================================================================== */

export function buildPart1Building(id, ctx = {}) {
  const spec = PART1_SPECS[id];
  if (!spec) throw new Error(`Unknown Part 1 V3 building id: ${id}`);

  const S = SURFACES[spec.tier];
  const { plan, stair } = spec;
  const { a, b, c, d, floor, plate, rise, doorHalf, doorH } = plan;
  const g = grid(spec.canvas[0], spec.canvas[1], spec.canvas[2], VS);

  // 1. Core 2-story walkable masonry/timber shell, stairwell, windows & portal surround
  const info = buildCoreTwoStoryShell(g, spec, S);
  const { mid, sx, sz } = info;

  // 2. Airtight roof-to-plate closure (`lockRoof` records `g.roofSeams` with zero eave gaps)
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip: spec.tier === 3,
    kick: spec.tier === 3 ? 7 : 0,
    sag: spec.tier === 1 ? 4 : 0,
    cover: S.roof,
    wall: spec.tier === 3 ? S.wall : S.dado,
    over: 7,
  });

  // Tier 1 ridge pole & crossed thatch pegs; Tier 3 gilded ridge crest finials
  if (spec.tier === 1) {
    const cz = Math.floor((c + d) / 2);
    const ry = plate + 2 + rise - 4;
    g.box(a - 7, ry, cz - 1, b + 7, ry + 2, cz + 1, S.roofTrim);
    for (let x = a + 8; x <= b - 8; x += 18) {
      strand(g, [[x, ry + 1, cz - 2], [x, ry + 5, cz], [x, ry + 1, cz + 2]], S.plank, 1);
    }
  } else if (spec.tier === 3 && spec.line !== 'granary') {
    const cz = Math.floor((c + d) / 2);
    for (const fx of [mid - 26, mid + 26]) {
      if (g.get(fx, plate + rise - 8, cz)) {
        lathe(g, fx, cz, [[plate + rise - 6, 3], [plate + rise + 2, 1.5], [plate + rise + 8, 0.7]], S.bronze, MAT_METAL);
      }
    }
  }

  // 3. Domain-specific exterior mechanisms, wings, turrets & 2-story interior furnishings
  if (spec.line === 'manor') decorateManorLine(g, spec, S, info);
  else if (spec.line === 'granary') decorateGranaryLine(g, spec, S, info);
  else if (spec.line === 'lumber') decorateLumberLine(g, spec, S, info);
  else if (spec.line === 'quarry') decorateQuarryLine(g, spec, S, info);
  else if (spec.line === 'tavern') decorateTavernLine(g, spec, S, info);

  // 4. Final mathematically guaranteed door & 2.0m stairwell headroom clearance envelopes
  g.box(mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, S.paving);
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, GRADE + doorH - 1, d + 4);
  for (let i = 0; i < stair.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stair.rise;
    const tz = sz - i * stair.run - 2;
    g.clearBox(sx + 2, ty + 1, tz, sx + stair.width - 3, ty + 32, tz);
  }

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

  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  const yShift = GRADE * VS; // 0.25m submerged foundation plinth -> door threshold at y = 0.00m
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= yShift;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - yShift).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - yShift).toFixed(5);
  return h;
}

export function upgradePart1Entry(entry) {
  const spec = PART1_SPECS[entry.id];
  if (!spec) return entry;

  const [spanX, spanY, spanZ, xMin, zMin] = spec.measured;
  const span = [spanX, spanY, spanZ];
  const { a, b, c, d, floor, plate, doorHalf, doorH } = spec.plan;
  const mid = Math.floor((a + b) / 2);
  const X = (i) => +((i - xMin - spanX / 2) * VS).toFixed(4);
  const Z = (i) => +((i - zMin - spanZ / 2) * VS).toFixed(4);

  const doorWidthM = +((doorHalf * 2 + 1) * VS).toFixed(4);
  const doorHeightM = +(doorH * VS).toFixed(4);
  const wallTopM = +((plate - GRADE) * VS).toFixed(4);
  const upperTopM = +((floor + 1 - GRADE) * VS).toFixed(4);
  const upperBottomM = +((floor - 2 - GRADE) * VS).toFixed(4);

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const portals = base.portals.map((p) => ({
    ...p,
    center: Object.freeze({ x: X(mid + 0.5), y: 0, z: Z(d + 1) }),
    width: doorWidthM,
    height: doorHeightM,
    thresholdY: 0,
  }));

  const colliders = [];
  const addWall = (x0, z0, x1, z1, y0 = 0, y1 = wallTopM, tag = 'wall_masonry') => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_wall_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(x0), y: y0, z: Z(z0) }),
          max: Object.freeze({ x: X(x1), y: y1, z: Z(z1) }),
        }),
      })
    );
  };
  addWall(a, c, b + 1, c + 5);
  addWall(a, c, a + 5, d + 1);
  if (entry.id === 'c7_town_lord_manor_t3') {
    const tz = Math.floor((c + d) / 2);
    addWall(b - 4, c, b + 1, tz - 8);
    addWall(b - 4, tz + 9, b + 1, d + 1);
  } else {
    addWall(b - 4, c, b + 1, d + 1);
  }
  addWall(a, d - 4, mid - doorHalf, d + 1);
  addWall(mid + doorHalf + 1, d - 4, b + 1, d + 1);
  addWall(mid - doorHalf, d - 4, mid + doorHalf + 1, d + 1, doorHeightM, wallTopM, 'wall_front_lintel');

  const floors = Object.freeze([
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
  ]);

  const buildingMeta = Object.freeze({
    ...base,
    stories: 2,
    doorClearWidthM: doorWidthM,
    doorClearHeightM: doorHeightM,
    colliders: Object.freeze(colliders),
    portals: Object.freeze(portals),
    floors,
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
        floors: floors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${entry.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials) => buildPart1Building(entry.id, { sharedMaterials }).object3D,
      });
    }
    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: base.buildingRole,
      voxelSize: VS,
      stories: 2,
      hasDormers: spec.tier >= 2,
      hasChimney: true,
    });
  };

  const upgraded = upgrade(
    entry,
    (id, ctx) => buildPart1Building(id, ctx),
    VS,
    span,
    {
      colliders: Object.freeze(colliders),
      buildingMeta,
      allowSubmergedBelowZero: true,
      createInstance,
    }
  );
  upgraded.bounds.min.y = -0.25;
  upgraded.bounds.max.y = +(h - 0.25).toFixed(5);
  return upgraded;
}
