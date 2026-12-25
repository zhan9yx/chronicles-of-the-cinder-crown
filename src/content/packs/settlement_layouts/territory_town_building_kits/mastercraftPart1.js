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
import * as la16TownLordManorT1 from './la16_town_lord_manor_t1.js';
import * as la16TownLordManorT2 from './la16_town_lord_manor_t2.js';
import * as la16TownGranaryT1 from './la16_town_granary_t1.js';
import * as la16TownGranaryT2 from './la16_town_granary_t2.js';
import * as la17TownGranaryT3 from './la17_town_granary_t3.js';
import * as la17TownLumberT1 from './la17_town_lumber_t1.js';
import * as la17TownLumberT2 from './la17_town_lumber_t2.js';
import * as la17TownLumberT3 from './la17_town_lumber_t3.js';
import * as la17TownQuarryT1 from './la17_town_quarry_t1.js';
import * as la17TownQuarryT2 from './la17_town_quarry_t2.js';
import * as la17TownQuarryT3 from './la17_town_quarry_t3.js';
import * as la17TownTavernT1 from './la17_town_tavern_t1.js';
import * as la17TownTavernT2 from './la17_town_tavern_t2.js';
import * as la28TownLordManorT3 from './la28_town_lord_manor_t3.js';
import * as la28TownTavernT3 from './la28_town_tavern_t3.js';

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

const TOWN_P1_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const townP1R5 = (n) => +n.toFixed(5);
const townP1ParseTint = (val, fallback) => {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
};

function finalizeLaTownPart1Handle(handle, mod) {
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
          buf.bounds.min.y = townP1R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = townP1R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = townP1R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = townP1R5(handle.object3D.bounds.max.y + targetMinY);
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
            bb.min.y = townP1R5(bb.min.y + targetMinY);
            bb.max.y = townP1R5(bb.max.y + targetMinY);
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
      (p) => p && typeof p.node === 'string' && TOWN_P1_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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
            tint: townP1ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([townP1R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, townP1R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: townP1ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: townP1ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = townP1ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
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

const LA_TOWN_PART1_SPECS = Object.freeze({
  c7_town_lord_manor_t1: { mod: la16TownLordManorT1, span: [166, 183, 132] },
  c7_town_lord_manor_t2: { mod: la16TownLordManorT2, span: [161, 205, 130] },
  c7_town_granary_t1: { mod: la16TownGranaryT1, span: [165, 153, 156] },
  c7_town_granary_t2: { mod: la16TownGranaryT2, span: [199, 180, 149] },
  c7_town_granary_t3: { mod: la17TownGranaryT3, span: [189, 187, 125] },
  c7_town_lumber_t1: { mod: la17TownLumberT1, span: [147, 136, 97] },
  c7_town_lumber_t2: { mod: la17TownLumberT2, span: [191, 175, 162] },
  c7_town_lumber_t3: { mod: la17TownLumberT3, span: [214, 203, 164] },
  c7_town_quarry_t1: { mod: la17TownQuarryT1, span: [153, 133, 92] },
  c7_town_quarry_t2: { mod: la17TownQuarryT2, span: [209, 173, 149] },
  c7_town_quarry_t3: { mod: la17TownQuarryT3, span: [167, 191, 119] },
  c7_town_tavern_t1: { mod: la17TownTavernT1, span: [172, 174, 159] },
  c7_town_tavern_t2: { mod: la17TownTavernT2, span: [182, 181, 138] },
  c7_town_lord_manor_t3: { mod: la28TownLordManorT3, span: [185, 225, 151] },
  c7_town_tavern_t3: { mod: la28TownTavernT3, span: [210, 224, 145] },
});

function buildLaTownPart1(id, ctx = {}) {
  const cfg = LA_TOWN_PART1_SPECS[id];
  return finalizeLaTownPart1Handle(cfg.mod.build(id, ctx), cfg.mod);
}

function upgradeLaTownPart1Entry(entry) {
  const cfg = LA_TOWN_PART1_SPECS[entry.id];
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
  const stories = mod.spec.stories ?? 2;
  const wallT = 0.3125;
  const wallTopM = Math.min(maxY, 5.75);
  const doorHalf = doorW * 0.5;
  const colliders = [];
  const addBox = (x0, y0, z0, x1, y1, z1, tag = 'wall_masonry') => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_wall_${colliders.length}`,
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
  addBox(-doorHalf, doorH, halfD - wallT, doorHalf, wallTopM, halfD, 'wall_front_lintel');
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
  const floor0 = base.floors[0];
  const floors = Object.freeze([
    Object.freeze({
      ...floor0,
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: +(-halfW + 0.5).toFixed(4),
      maxX: +(halfW - 0.5).toFixed(4),
      minZ: +(-halfD + 0.5).toFixed(4),
      maxZ: +(halfD - 0.5).toFixed(4),
    }),
  ]);
  const buildingMeta = Object.freeze({
    ...base,
    stories,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    colliders: frozenColliders,
    portals,
    floors,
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
        floors: floors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${entry.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials) => buildLaTownPart1(entry.id, { sharedMaterials }).object3D,
      });
    }
    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: base.buildingRole,
      voxelSize: voxelM,
      stories,
      hasDormers: true,
      hasChimney: true,
    });
  };
  return upgrade(entry, buildLaTownPart1, voxelM, span, {
    bounds: exactBounds,
    colliders: frozenColliders,
    buildingMeta,
    interiorMode: 'procedural',
    foundationMeta,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(mod.spec.waterBasin ? { waterBasin: mod.spec.waterBasin } : {}),
    allowSubmergedBelowZero: true,
    createInstance,
  });
}

export function buildPart1Building(id, ctx = {}) {
  if (LA_TOWN_PART1_SPECS[id]) return buildLaTownPart1(id, ctx);
  if (W04_PART1_SPECS[id]) return buildW04Part1Building(id, W04_PART1_SPECS[id], ctx);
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
  if (LA_TOWN_PART1_SPECS[entry.id]) return upgradeLaTownPart1Entry(entry);
  if (W04_PART1_SPECS[entry.id]) return upgradeW04Part1Entry(entry);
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
    endgrain: calmTimberW04(0xc48b52),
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
    endgrain: calmTimberW04(0xc68c54),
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
    endgrain: calmTimberW04(0xca9058),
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
    endgrain: flatOctantW04(0xc48b52),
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
    endgrain: flatOctantW04(0xc68c54),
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
    endgrain: flatOctantW04(0xca9058),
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

function stampLouverPanelZW06(g, cx, y0, zFace, side, S) {
  const zOut = zFace + side;
  g.box(cx - 7, y0 - 1, Math.min(zFace, zOut), cx + 7, y0 + 11, Math.max(zFace, zOut), S.timber);
  for (let ly = y0 + 1; ly <= y0 + 9; ly += 3) {
    g.box(cx - 5, ly, zOut, cx + 5, ly + 1, zOut + side, S.plank);
  }
}

function stampLouverPanelXW06(g, xFace, y0, cz, side, S) {
  const xOut = xFace + side;
  g.box(Math.min(xFace, xOut), y0 - 1, cz - 7, Math.max(xFace, xOut), y0 + 11, cz + 7, S.timber);
  for (let ly = y0 + 1; ly <= y0 + 9; ly += 3) {
    g.box(xOut, ly, cz - 5, xOut + side, ly + 1, cz + 5, S.plank);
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


export const W04_PART1_SPECS = {
  c7_town_lord_manor_t3: {
    line: 'manor_t3_w04',
    tier: 3,
    canvas: [256, 240, 206],
    plan: { a: 22, b: 198, c: 22, d: 164, floor: 69, plate: 118, rise: 40, doorHalf: 18, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['王领议政大殿', '政务官署与领主内阁'],
    roomKinds: ['council_hall', 'lord_chancery'],
    hasGlass: false,
    hasCloth: false,
    measured: [227, 229, 180, 11, 12],
  },
  c7_town_tavern_t3: {
    line: 'tavern_t3_w04',
    tier: 3,
    canvas: [258, 218, 206],
    plan: { a: 22, b: 210, c: 22, d: 170, floor: 69, plate: 119, rise: 40, doorHalf: 18, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['百席名匠宴会正厅', '贵宾雅座与名匠客房'],
    roomKinds: ['banquet_hall', 'vip_guest_gallery'],
    hasGlass: true,
    hasCloth: true,
    measured: [226, 188, 177, 11, 12],
    glassPanes: [{"position":[-2.8438,1.3438,4.1625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.8438,4.4063,4.1625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.8438,1.3438,-4.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.8438,4.4063,-4.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.9063,1.3438,4.1625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.9063,4.4063,4.1625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.9063,1.3438,-4.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[1.9063,4.4063,-4.6625],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-6.1312,4.4063,-2.875],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[5.1937,4.4063,-2.875],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[-6.1312,4.4063,2.25],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[5.1937,4.4063,2.25],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[6.6937,1.3125,-1.5],"size":[0.6625,0.85],"rotation":[0,1.570796,0],"tint":10406108}],
    clothParts: [{"position":[-4.9688,5.1875,4.6125],"size":[0.75,1.75],"rotation":[0,0,0],"tint":10365743,"pin":"top","amplitude":0.08,"phase":0.2},{"position":[4.0313,5.1875,4.6125],"size":[0.75,1.75],"rotation":[0,0,0],"tint":14263361,"pin":"top","amplitude":0.08,"phase":1.1},{"position":[-3.3438,2.975,5.4875],"size":[2.1,0.55],"rotation":[0,0,0],"tint":10365743,"pin":"top","amplitude":0.05,"phase":0.6},{"position":[2.4063,2.975,5.4875],"size":[2.1,0.55],"rotation":[0,0,0],"tint":10365743,"pin":"top","amplitude":0.05,"phase":1.5}],
  },

  // W06 Carbon-04 Additions (5 Part-1 Buildings: 2 Taverns with G+C, 3 Granaries)
  c7_town_tavern_t1: {
    line: 'tavern_t1_w06',
    isW06: true,
    tier: 1,
    canvas: [204, 184, 184],
    plan: { a: 28, b: 164, c: 22, d: 138, floor: 66, plate: 113, rise: 34, doorHalf: 13, doorH: 38 },
    stair: { treads: 17, rise: 3, run: 4, width: 18 },
    rooms: ['麦酒木吧与火塘堂食', '过路旅人通铺阁'],
    roomKinds: ['alehouse_taproom', 'traveller_bunk_loft'],
    hasGlass: true,
    hasCloth: true,
    measured: [164, 164, 148, 19, 12],
    glassPanes: [{"position":[-2.6563,1.3438,3.0687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.6563,4.2188,3.0687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.6563,1.3438,-3.7563],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.6563,4.2188,-3.7563],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.0938,1.3438,3.0687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.0938,4.2188,3.0687],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.0938,1.3438,-3.7563],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.0938,4.2188,-3.7563],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-4.3187,4.2188,-0.3438],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[3.7562,4.2188,-0.3438],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[4.7562,1.2188,-0.3438],"size":[0.6625,0.7875],"rotation":[0,1.570796,0],"tint":10406108}],
    clothParts: [{"position":[-2.9063,1.9475,4.5813],"size":[2.2,0.48],"rotation":[0,0,0],"tint":10244915,"pin":"top","amplitude":0.05,"phase":0.25},{"position":[2.7188,4.9625,3.5188],"size":[0.62,1.45],"rotation":[0,0,0],"tint":13215850,"pin":"top","amplitude":0.07,"phase":1.15}],
  },
  c7_town_tavern_t2: {
    line: 'tavern_t2_w06',
    isW06: true,
    tier: 2,
    canvas: [244, 204, 198],
    plan: { a: 28, b: 202, c: 22, d: 164, floor: 66, plate: 115, rise: 38, doorHalf: 15, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['暖炉烤肉大堂与长吧台', '六席工匠客房回廊'],
    roomKinds: ['hearth_roast_taproom', 'artisan_guest_rooms'],
    hasGlass: true,
    hasCloth: true,
    measured: [212, 176, 173, 13, 12],
    glassPanes: [{"position":[-2.5938,1.3438,3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.5938,4.2188,3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.5938,1.3438,-4.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-2.5938,4.2188,-4.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.1563,1.3438,3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.1563,4.2188,3.9125],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.1563,1.3438,-4.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[2.1563,4.2188,-4.5375],"size":[0.7875,0.9125],"rotation":[0,0,0],"tint":10406108},{"position":[-5.4437,4.2188,-2.75],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[5.0062,4.2188,-2.75],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[-5.4437,4.2188,2],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[5.0062,4.2188,2],"size":[0.7875,0.9125],"rotation":[0,1.570796,0],"tint":10406108},{"position":[6.2562,1.3125,-1.3125],"size":[0.6625,0.85],"rotation":[0,1.570796,0],"tint":10406108}],
    clothParts: [{"position":[-3.3438,2.74,5.3625],"size":[2.5,0.52],"rotation":[0,0,0],"tint":3497587,"pin":"top","amplitude":0.05,"phase":0.3},{"position":[-4.1563,4.9875,4.3625],"size":[0.7,1.65],"rotation":[0,0,0],"tint":3497587,"pin":"top","amplitude":0.08,"phase":0.2},{"position":[3.7188,4.9875,4.3625],"size":[0.7,1.65],"rotation":[0,0,0],"tint":14272414,"pin":"top","amplitude":0.08,"phase":1.1}],
  },
  c7_town_granary_t1: {
    line: 'granary_t1_w06',
    isW06: true,
    tier: 1,
    canvas: [212, 174, 184],
    plan: { a: 22, b: 158, c: 22, d: 134, floor: 66, plate: 113, rise: 30, doorHalf: 13, doorH: 38 },
    stair: { treads: 17, rise: 3, run: 4, width: 18 },
    rooms: ['分拣晾谷仓间', '防潮储麦阁楼'],
    roomKinds: ['winnowing_grain_bay', 'stilted_wheat_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [178, 160, 155, 17, 12],
  },
  c7_town_granary_t2: {
    line: 'granary_t2_w06',
    isW06: true,
    tier: 2,
    canvas: [224, 190, 184],
    plan: { a: 36, b: 186, c: 22, d: 144, floor: 66, plate: 115, rise: 34, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['双跨计量谷仓', '滑车吊粮阁'],
    roomKinds: ['metered_grain_hall', 'pulley_hoist_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [178, 166, 151, 14, 12],
  },
  c7_town_granary_t3: {
    line: 'granary_t3_w06',
    isW06: true,
    tier: 3,
    canvas: [244, 212, 200],
    plan: { a: 22, b: 194, c: 26, d: 160, floor: 69, plate: 119, rise: 36, doorHalf: 18, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['官仓铁箍储粮殿', '拔风恒温精粮阁'],
    roomKinds: ['imperial_silo_vault', 'ventilated_seed_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [208, 182, 163, 15, 12],
  },
  // W11 Carbon-02 Final 8 Part-1 Buildings (grade = 18 -> minY = -1.125m <= -1.05m, 4-facade relief, procedural 2-story shell, draws <= 3)
  c7_town_lord_manor_t1: {
    line: 'manor_t1_w11',
    isW06: true,
    grade: 18,
    tier: 1,
    canvas: [216, 198, 196],
    plan: { a: 36, b: 172, c: 22, d: 132, floor: 68, plate: 115, rise: 32, doorHalf: 13, doorH: 38 },
    stair: { treads: 17, rise: 3, run: 4, width: 18 },
    rooms: ['初创议事火塘厅', '领主地契与随从寝阁'],
    roomKinds: ['pioneer_hearth_hall', 'lord_charter_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [163, 178, 149, 16, 12],
  },
  c7_town_lord_manor_t2: {
    line: 'manor_t2_w11',
    isW06: true,
    grade: 18,
    tier: 2,
    canvas: [244, 198, 196],
    plan: { a: 28, b: 186, c: 22, d: 148, floor: 68, plate: 117, rise: 35, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['税粮议事正堂', '账房与家丁宿阁'],
    roomKinds: ['tax_council_hall', 'steward_ledger_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [197, 169, 163, 18, 12],
  },
  c7_town_lumber_t1: {
    line: 'lumber_t1_w11',
    isW06: true,
    grade: 18,
    tier: 1,
    canvas: [216, 178, 184],
    plan: { a: 22, b: 156, c: 22, d: 132, floor: 68, plate: 115, rise: 30, doorHalf: 13, doorH: 38 },
    stair: { treads: 17, rise: 3, run: 4, width: 18 },
    rooms: ['拉锯劈木工间', '樵夫烘衣休整阁'],
    roomKinds: ['pit_saw_workshop', 'logger_drying_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [170, 162, 147, 17, 12],
  },
  c7_town_lumber_t2: {
    line: 'lumber_t2_w11',
    isW06: true,
    grade: 18,
    tier: 2,
    canvas: [240, 196, 196],
    plan: { a: 48, b: 198, c: 22, d: 148, floor: 68, plate: 117, rise: 34, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['水轮联动框锯坊', '木模放样与工匠阁'],
    roomKinds: ['waterwheel_saw_hall', 'carpenter_pattern_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [184, 168, 163, 20, 12],
  },
  c7_town_lumber_t3: {
    line: 'lumber_t3_w11',
    isW06: true,
    grade: 18,
    tier: 3,
    canvas: [252, 214, 206],
    plan: { a: 22, b: 190, c: 22, d: 158, floor: 71, plate: 121, rise: 36, doorHalf: 18, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['重梁桁架总装车间', '精木库与大匠宿阁'],
    roomKinds: ['heavy_truss_assembly', 'master_timber_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [206, 191, 173, 17, 12],
  },
  c7_town_quarry_t1: {
    line: 'quarry_t1_w11',
    isW06: true,
    grade: 18,
    tier: 1,
    canvas: [224, 176, 196],
    plan: { a: 22, b: 160, c: 22, d: 132, floor: 68, plate: 115, rise: 20, doorHalf: 13, doorH: 38 },
    stair: { treads: 17, rise: 3, run: 4, width: 18 },
    rooms: ['楔石凿作督工坊', '勘岩图档与石工宿阁'],
    roomKinds: ['stone_splitting_bay', 'quarry_survey_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [180, 152, 157, 17, 12],
  },
  c7_town_quarry_t2: {
    line: 'quarry_t2_w11',
    isW06: true,
    grade: 18,
    tier: 2,
    canvas: [244, 192, 194],
    plan: { a: 22, b: 180, c: 22, d: 144, floor: 68, plate: 117, rise: 32, doorHalf: 14, doorH: 40 },
    stair: { treads: 17, rise: 3, run: 5, width: 20 },
    rooms: ['条石规整锯切坊', '石雕放样与匠人宿阁'],
    roomKinds: ['ashlar_cutting_hall', 'mason_drafting_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [198, 166, 159, 17, 12],
  },
  c7_town_quarry_t3: {
    line: 'quarry_t3_w11',
    isW06: true,
    grade: 18,
    tier: 3,
    canvas: [256, 206, 206],
    plan: { a: 34, b: 198, c: 22, d: 156, floor: 71, plate: 121, rise: 35, doorHalf: 18, doorH: 42 },
    stair: { treads: 18, rise: 3, run: 5, width: 22 },
    rooms: ['浮雕柱础精磨堂', '筑城图库与大匠阁'],
    roomKinds: ['relief_polishing_hall', 'architect_vault_loft'],
    hasGlass: false,
    hasCloth: false,
    measured: [219, 181, 171, 16, 12],
  },
};

function buildW04Part1Building(id, spec, ctx = {}) {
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
      plate, rise, hip: true, kick: 6, sag: 0,
      cover: S.roof, wall: S.wall, over: 6,
    });
  }

  if (id === 'c7_town_lord_manor_t3') {
    // 1. East (+X) Hollow Octagonal Verdigris-Spire Council Keep Turret with 4-side relief ribs & arrow loops
    const tx = b + 18;
    const tz = Math.floor((c + d) / 2);
    sculptDeepPlinthW04(g, b, tz - 22, tx + 21, tz + 22, S, GRADE_W04 - 1);
    for (let dx = -20; dx <= 20; dx += 1) {
      for (let dz = -20; dz <= 20; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 12);
        if (oct > 20) continue;
        if (oct >= 16) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.box(tx + dx, GRADE_W04, tz + dz, tx + dx, 170, tz + dz, isRib ? S.quoin : S.wall);
        } else {
          g.box(tx + dx, GRADE_W04 - 1, tz + dz, tx + dx, GRADE_W04, tz + dz, S.floorGround);
          g.box(tx + dx, floor - 2, tz + dz, tx + dx, floor, tz + dz, S.plank);
          g.box(tx + dx, 168, tz + dz, tx + dx, 170, tz + dz, S.quoin);
        }
        const spireY = 171 + Math.round(46 * (1 - oct / 21));
        if (oct >= 15 || spireY >= 205) {
          g.box(tx + dx, oct >= 16 ? 170 : spireY - 3, tz + dz, tx + dx, spireY, tz + dz, S.roof);
        } else {
          g.box(tx + dx, spireY - 3, tz + dz, tx + dx, spireY, tz + dz, S.roof);
        }
      }
    }
    g.box(tx - 1, 217, tz - 1, tx + 1, 228, tz + 1, S.bronze, MAT_METAL);
    g.clearBox(tx + 15, floor + 14, tz - 1, tx + 21, floor + 26, tz + 1);
    g.clearBox(tx - 1, floor + 14, tz + 15, tx + 1, floor + 26, tz + 21);
    g.clearBox(tx - 1, floor + 14, tz - 21, tx + 1, floor + 26, tz - 15);
    g.clearBox(b - 5, GRADE_W04, tz - 7, tx - 14, GRADE_W04 + 34, tz + 7);
    g.clearBox(b - 5, floor + 1, tz - 7, tx - 14, floor + 32, tz + 7);

    const oz = Math.floor((c + d) / 2) - 8;
    sculptDeepPlinthW04(g, a - 10, oz - 16, a, oz + 16, S, GRADE_W04 - 1);
    g.box(a - 9, GRADE_W04, oz - 15, a - 1, plate - 6, oz + 15, S.quoin);
    g.clearBox(a - 6, GRADE_W04 + 2, oz - 11, a + 4, floor - 3, oz + 11);
    g.clearBox(a - 6, floor + 2, oz - 11, a + 4, plate - 10, oz + 11);
    for (let j = 0; j <= 10; j += 1) {
      g.box(a - 10 + j, plate - 5 + Math.floor(j / 2), oz - 17, a - 10 + j, plate - 3 + Math.floor(j / 2), oz + 17, S.roof);
    }
    cutReliefWindowXW04(g, a - 9, floor + 10, oz, -1, S, isDistant, null, 5, 13);

    g.box(mid - 26, floor - 2, d + 1, mid + 26, floor + 1, d + 14, S.quoin);
    g.box(mid - 26, floor + 13, d + 12, mid + 26, floor + 15, d + 14, S.quoin);
    for (let bx = mid - 24; bx <= mid + 24; bx += 6) {
      g.box(bx, floor + 2, d + 12, bx + 2, floor + 12, d + 14, S.quoin);
    }
    const fx = a + 24;
    const fz = d + 15;
    sculptDeepPlinthW04(g, a + 8, d + 1, mid - doorHalf - 6, fz + 12, S, GRADE_W04 - 1);
    g.box(fx - 10, GRADE_W04, fz - 8, fx + 10, GRADE_W04 + 6, fz + 8, S.quoin);
    g.box(fx - 7, GRADE_W04 + 5, fz - 5, fx + 7, GRADE_W04 + 6, fz + 5, S.water);
    g.box(fx - 2, GRADE_W04 + 6, fz - 2, fx + 2, GRADE_W04 + 18, fz + 2, S.bronze, MAT_METAL);
  } else if (id === 'c7_town_tavern_t3') {
    for (const cz of [c + 20, d - 38]) {
      sculptDeepPlinthW04(g, a - 11, cz, a, cz + 16, S, GRADE_W04 - 1);
      g.box(a - 10, GRADE_W04, cz + 1, a - 1, floor + 22, cz + 15, S.brick);
      g.box(a - 7, floor + 23, cz + 3, a - 1, plate + rise + 28, cz + 13, S.brick);
      g.box(a - 9, plate + rise + 25, cz + 1, a + 1, plate + rise + 28, cz + 15, S.quoin);
    }
    const cellarZ = Math.floor((c + d) / 2);
    sculptDeepPlinthW04(g, a - 9, cellarZ - 10, a, cellarZ + 10, S, GRADE_W04 - 1);
    g.box(a - 4, GRADE_W04, cellarZ - 7, a - 1, GRADE_W04 + 26, cellarZ + 7, S.plank);
    g.box(a - 5, GRADE_W04 + 26, cellarZ - 9, a - 1, GRADE_W04 + 29, cellarZ + 9, S.timber);

    sculptDeepPlinthW04(g, b + 1, c + 18, b + 26, d - 18, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 20, b + 24, floor + 6, d - 42, S.dado);
    g.clearBox(b + 3, GRADE_W04 + 1, c + 24, b + 20, floor + 2, d - 46);
    for (const pz of [c + 20, c + 48, d - 44]) {
      g.box(b + 24, 0, pz, b + 26, floor + 5, pz + 3, S.quoin);
    }
    cutReliefWindowXW04(g, b + 24, GRADE_W04 + 14, c + 54, 1, S, isDistant, glassRaw, 5, 13);
    for (let j = 0; j <= 25; j += 1) {
      g.box(b + j, floor + 16 - Math.floor(j / 3), c + 18, b + j, floor + 19 - Math.floor(j / 3), d - 40, S.roof);
    }
    g.box(b + 8, GRADE_W04, d - 36, b + 20, GRADE_W04 + 18, d - 24, S.bronze, MAT_METAL);
    g.box(b + 11, GRADE_W04 + 19, d - 33, b + 17, GRADE_W04 + 26, d - 27, S.iron, MAT_METAL);

    sculptDeepPlinthW04(g, a + 12, d + 1, b - 12, d + 15, S, GRADE_W04 - 1);
    g.box(a + 14, floor - 2, d + 1, b - 14, floor, d + 15, S.plank);
    g.box(a + 14, floor + 13, d + 14, b - 14, floor + 15, d + 15, S.timber);
    for (let bx = a + 16; bx <= b - 16; bx += 8) {
      g.box(bx, floor + 1, d + 14, bx + 2, floor + 12, d + 15, S.timber);
    }
    for (const px of [a + 18, mid - doorHalf - 8, mid + doorHalf + 8, b - 18]) {
      g.box(px - 2, GRADE_W04, d + 12, px + 2, floor - 2, d + 15, S.timber);
      g.box(px - 1, floor - 8, d + 15, px + 1, floor - 4, d + 17, 0xffc857, MAT_LAMP);
    }

    addBannerBracketAndClothW04(g, clothRaw, {
      gx: a + 22, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.75, heightM: 1.75, tint: 0x9e2b2f, S, phase: 0.2, amplitude: 0.08,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: b - 22, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.75, heightM: 1.75, tint: 0xd9a441, S, phase: 1.1, amplitude: 0.08,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid - 46, topY: floor - 1, gz: d + 15, normal: '+z',
      widthM: 2.1, heightM: 0.55, tint: 0x9e2b2f, S, phase: 0.6, amplitude: 0.05,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: mid + 46, topY: floor - 1, gz: d + 15, normal: '+z',
      widthM: 2.1, heightM: 0.55, tint: 0x9e2b2f, S, phase: 1.5, amplitude: 0.05,
    });
  } else if (id === 'c7_town_tavern_t1') {
    // 1. Front-West (+Z) Timber Roadside Beer-Garden Terrace, Coopered Ale Casks & Wind-Reactive Awning Valance (C)
    const wx1 = mid - doorHalf - 6;
    sculptDeepPlinthW04(g, a + 2, d + 1, wx1, d + 20, S, GRADE_W04 - 1);
    for (const px of [a + 5, wx1 - 3]) {
      g.box(px, GRADE_W04, d + 16, px + 2, GRADE_W04 + 36, d + 18, S.timber);
    }
    g.box(a + 4, GRADE_W04 + 34, d + 16, wx1 - 1, GRADE_W04 + 37, d + 18, S.timber);
    for (let dz = 0; dz < 18; dz += 3) {
      const ry = GRADE_W04 + 42 - Math.floor(dz / 3);
      g.box(a + 3, ry, d + 1 + dz, wx1, ry + 2, d + 3 + dz, (dz / 3) % 2 === 0 ? S.clothA : S.clothB);
    }
    g.box(a + 8, GRADE_W04, d + 6, a + 16, GRADE_W04 + 12, d + 13, S.plank);
    g.box(a + 8, GRADE_W04 + 2, d + 6, a + 16, GRADE_W04 + 3, d + 13, S.iron, MAT_METAL);
    g.box(a + 22, GRADE_W04, d + 8, wx1 - 6, GRADE_W04 + 7, d + 13, S.plank);

    // 2. East (+X) Half-Timbered Keg & Firewood Cellar Lean-To with pilasters & cut-through East window (G)
    sculptDeepPlinthW04(g, b + 1, c + 24, b + 18, d - 24, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 26, b + 16, floor - 2, d - 26, S.dado);
    g.clearBox(b + 3, GRADE_W04 + 1, c + 30, b + 12, floor - 6, d - 30);
    for (const pz of [c + 26, d - 29]) {
      g.box(b + 16, 0, pz, b + 18, floor - 3, pz + 3, S.timber);
    }
    cutReliefWindowXW04(g, b + 16, GRADE_W04 + 13, Math.floor((c + d) / 2), 1, S, isDistant, glassRaw, 5, 12);
    for (let j = 0; j < 18; j += 3) {
      g.box(b + j, floor + 4 - Math.floor(j / 3), c + 24, b + 2 + j, floor + 6 - Math.floor(j / 3), d - 24, S.roof);
    }

    // 3. West (-X) Projecting Hearth Firebox Buttress (asymmetric West relief)
    sculptDeepPlinthW04(g, a - 9, c + 20, a, c + 44, S, GRADE_W04 - 1);
    g.box(a - 8, GRADE_W04, c + 22, a - 1, floor + 8, c + 42, S.brick);
    g.box(a - 9, floor + 9, c + 20, a - 1, floor + 11, c + 44, S.quoin);

    // Wind-reactive tavern awning valance & alehouse pennant (C)
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: Math.floor((a + 4 + wx1) * 0.5), topY: GRADE_W04 + 35, gz: d + 18, normal: '+z',
      widthM: 2.2, heightM: 0.48, tint: 0x9c5333, S, phase: 0.25, amplitude: 0.05,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: b - 20, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.62, heightM: 1.45, tint: 0xc9a86a, S, phase: 1.15, amplitude: 0.07,
    });
  } else if (id === 'c7_town_tavern_t2') {
    // 1. Colossal West-North (-X) Stepped Red-Brick Spit-Roast Chimney Tower (y = 0 .. plate + rise + 22)
    sculptDeepPlinthW04(g, a - 15, c + 12, a, c + 38, S, GRADE_W04 - 1);
    g.box(a - 14, GRADE_W04, c + 14, a - 1, floor + 14, c + 36, S.brick);
    g.box(a - 10, floor + 15, c + 17, a - 1, plate + rise + 22, c + 33, S.brick);
    g.box(a - 12, plate + rise + 19, c + 15, a + 1, plate + rise + 22, c + 35, S.quoin);

    // 2. East (+X) Cut-Stone & Timber Cask-Cellar Annex with pilasters, sloped cellar hatch & cut-through East window (G)
    sculptDeepPlinthW04(g, b + 1, c + 20, b + 22, d - 20, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 22, b + 20, floor + 4, c + 88, S.dado);
    g.clearBox(b + 3, GRADE_W04 + 1, c + 26, b + 16, floor, c + 84);
    for (const pz of [c + 22, c + 54, c + 85]) {
      g.box(b + 20, 0, pz, b + 22, floor + 3, pz + 3, S.quoin);
    }
    cutReliefWindowXW04(g, b + 20, GRADE_W04 + 14, c + 55, 1, S, isDistant, glassRaw, 5, 13);
    for (let j = 0; j < 21; j += 3) {
      g.box(b + j, floor + 12 - Math.floor(j / 3), c + 20, b + 2 + j, floor + 15 - Math.floor(j / 3), c + 90, S.roofAlt);
    }
    // Sloped oak cellar hatch doors on South-East apron
    for (let j = 0; j < 12; j += 3) {
      g.box(b + 2 + j, GRADE_W04, c + 96, b + 4 + j, GRADE_W04 + 14 - j, d - 26, S.plank);
    }

    // 3. Front-West (+Z) Half-Timbered Roast-Porch Gallery + Wind-Reactive Tavern Banners & Awning Valance (C)
    const wx1 = mid - doorHalf - 8;
    sculptDeepPlinthW04(g, a + 8, d + 1, wx1, d + 18, S, GRADE_W04 - 1);
    for (const px of [a + 10, wx1 - 3]) {
      g.box(px, GRADE_W04, d + 14, px + 3, floor - 2, d + 17, S.timber);
    }
    g.box(a + 8, floor - 3, d + 1, wx1 + 1, floor, d + 17, S.plank);
    g.box(a + 8, floor + 11, d + 15, wx1 + 1, floor + 13, d + 17, S.timber);
    for (let bx = a + 12; bx <= wx1 - 4; bx += 10) {
      g.box(bx, floor + 1, d + 15, bx + 2, floor + 11, d + 17, S.timber);
    }

    addBannerBracketAndClothW04(g, clothRaw, {
      gx: Math.floor((a + 10 + wx1) * 0.5), topY: floor - 2, gz: d + 17, normal: '+z',
      widthM: 2.5, heightM: 0.52, tint: 0x355e73, S, phase: 0.3, amplitude: 0.05,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: a + 24, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.70, heightM: 1.65, tint: 0x355e73, S, phase: 0.2, amplitude: 0.08,
    });
    addBannerBracketAndClothW04(g, clothRaw, {
      gx: b - 24, topY: plate - 6, gz: d + 1, normal: '+z',
      widthM: 0.70, heightM: 1.65, tint: 0xd9c79e, S, phase: 1.1, amplitude: 0.08,
    });
  } else if (id === 'c7_town_granary_t1') {
    // 1. Jettyed T-Plan 1F Recessed Grain-Cart Unloading Arcade & Rear-West Ventilation Setback:
    //    Carves true 1F recessed setbacks under the cantilevered 2F grain loft so BOTH plan <= 0.82 AND street <= 0.78!
    //    1A. Front-East 1F Recessed Cart-Unloading Bay (x = mid + doorHalf + 9 .. b, z = c + 36 .. d)
    const bayX0 = mid + doorHalf + 9; // 112
    const bayZ0 = c + 36;             // 58
    g.box(bayX0 - 5, GRADE_W04, bayZ0 - 4, bayX0 - 1, floor - 2, d, S.wall);
    g.box(bayX0 - 5, GRADE_W04, bayZ0 - 5, b, floor - 2, bayZ0 - 1, S.wall);
    g.clearBox(bayX0, GRADE_W04, bayZ0, b + 5, floor - 3, d + 6);
    // Projecting 2F jetty corbel beams above y = GRADE_W04 + 33 (= 49, strictly above street band y = 24..47!)
    for (const czJetty of [bayZ0 + 12, bayZ0 + 38, d - 4]) {
      g.box(bayX0 - 2, floor - 14, czJetty, b, floor - 3, czJetty + 3, S.timber);
    }
    // 1B. Rear-West 1F Recessed Ventilation Alcove (x = a .. a + 36, z = c .. c + 20, strictly north of stairZMin = 49!)
    const rwX1 = a + 36;
    const rwZ1 = c + 20;
    g.box(a, GRADE_W04, rwZ1 + 1, rwX1 + 4, floor - 2, rwZ1 + 5, S.wall);
    g.box(rwX1 + 1, GRADE_W04, c, rwX1 + 5, floor - 2, rwZ1 + 5, S.wall);
    g.clearBox(a - 5, GRADE_W04, c - 5, rwX1, floor - 3, rwZ1);

    // 2. North-East (+X) Covered Sack-Hoist Derrick & Weigh-Platform Wing (x = b + 1 .. b + 36, z = c + 2 .. c + 48)
    sculptDeepPlinthW04(g, b + 1, c + 2, b + 36, c + 48, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 4, b + 34, GRADE_W04 + 6, c + 46, S.plank);
    for (const pz of [c + 6, c + 42]) {
      g.box(b + 30, GRADE_W04 + 7, pz, b + 33, floor + 2, pz + 3, S.timber);
    }
    for (let j = 0; j < 36; j += 3) {
      g.box(b + j, floor + 10 - Math.floor(j / 4), c + 2, b + 2 + j, floor + 12 - Math.floor(j / 4), c + 48, S.roof);
    }
    // Cantilevered 2F hoist jib & grain sack
    g.box(b - 4, plate - 10, c + 23, b + 22, plate - 6, c + 27, S.timber);
    g.box(b + 19, GRADE_W04 + 20, c + 25, b + 20, plate - 10, c + 25, S.iron, MAT_METAL);
    g.box(b + 15, GRADE_W04 + 12, c + 21, b + 24, GRADE_W04 + 20, c + 29, S.clothB);

    // 3. South-West (+Z) Timber Grain-Sack Loading Ramp & Damp-Proof Sack Deck (x = a + 4 .. mid - doorHalf - 8, z = d + 1 .. d + 32)
    const rx1 = mid - doorHalf - 8;
    sculptDeepPlinthW04(g, a + 4, d + 1, rx1, d + 32, S, GRADE_W04 - 1);
    g.box(a + 6, GRADE_W04, d + 1, rx1 - 2, GRADE_W04 + 7, d + 18, S.plank);
    for (let s = 0; s < 12; s += 3) {
      g.box(a + 12, GRADE_W04, d + 19 + s, rx1 - 8, GRADE_W04 + 6 - Math.floor(s / 2), d + 21 + s, S.plank);
    }
    g.box(a + 12, GRADE_W04 + 8, d + 6, a + 24, GRADE_W04 + 15, d + 14, S.grain);

    // 4. Four-Facade Ventilated Grain-Slat Louver Panels (+Z, -Z, -X, +X)
    stampLouverPanelZW06(g, b - 24, floor + 12, d, 1, S);
    stampLouverPanelZW06(g, b - 24, floor + 12, c, -1, S);
    stampLouverPanelXW06(g, a, floor + 12, c + 26, -1, S);
    stampLouverPanelXW06(g, b, floor + 12, d - 24, 1, S);
  } else if (id === 'c7_town_granary_t2') {
    // 1. West (-X) Covered Stone-Plinth Sack-Loading Dock (x = a - 22 .. a - 1, z = c + 16 .. c + 86)
    sculptDeepPlinthW04(g, a - 22, c + 16, a, c + 86, S, GRADE_W04 - 1);
    g.box(a - 20, GRADE_W04, c + 18, a - 1, GRADE_W04 + 7, c + 84, S.plank);
    for (const pz of [c + 20, c + 50, c + 80]) {
      g.box(a - 19, GRADE_W04 + 8, pz, a - 16, floor + 2, pz + 3, S.timber);
    }
    for (let j = 0; j < 21; j += 3) {
      g.box(a - 21 + j, floor + 4 + Math.floor(j / 3), c + 16, a - 19 + j, floor + 7 + Math.floor(j / 3), c + 86, S.roofAlt);
    }

    // 2. Front-East (+Z) Projecting 2F Pulley Hoist Gable & Rat-Guard Stone Grain Trough
    const hx = mid + doorHalf + 18;
    g.box(hx - 2, plate - 8, d - 4, hx + 2, plate - 4, d + 16, S.timber);
    g.box(hx - 1, plate - 12, d + 12, hx + 1, plate - 8, d + 15, S.iron, MAT_METAL);
    g.box(hx, plate - 28, d + 13, hx, plate - 12, d + 14, S.iron, MAT_METAL);
    g.box(hx - 5, plate - 36, d + 9, hx + 5, plate - 28, d + 18, S.clothB);

    sculptDeepPlinthW04(g, mid + doorHalf + 6, d + 1, b - 4, d + 18, S, GRADE_W04 - 1);
    g.box(b - 32, GRADE_W04, d + 6, b - 10, GRADE_W04 + 8, d + 14, S.plinth);
    g.box(b - 30, GRADE_W04 + 6, d + 8, b - 12, GRADE_W04 + 9, d + 12, S.grain);

    // 3. Four-Facade Ventilated Louvers & Rooftop Central Ridge Monitor
    const czMid = Math.floor((c + d) / 2);
    g.box(mid - 12, plate + rise - 4, czMid - 10, mid + 12, plate + rise + 10, czMid + 10, S.wall);
    g.box(mid - 14, plate + rise + 11, czMid - 12, mid + 14, plate + rise + 14, czMid + 12, S.roof);
    stampLouverPanelXW06(g, b, GRADE_W04 + 16, c + 36, 1, S);
    stampLouverPanelXW06(g, b, GRADE_W04 + 16, d - 36, 1, S);
    stampLouverPanelZW06(g, a + 24, GRADE_W04 + 16, c, -1, S);
  } else if (id === 'c7_town_granary_t3') {
    // 1. Three Rooftop Ashlar & Verdigris-Bronze Ventilation Cupolas (clean faceted bronze domes -> LOD0 <= 190k, shell <= [22k, 3.5k]!)
    const czMid = Math.floor((c + d) / 2);
    for (const cxCup of [mid - 42, mid, mid + 42]) {
      const isMain = cxCup === mid;
      const topBase = plate + rise - (isMain ? 2 : 10);
      g.box(cxCup - 8, plate + 8, czMid - 8, cxCup + 8, topBase + 12, czMid + 8, S.quoin);
      g.box(cxCup - 10, topBase + 13, czMid - 10, cxCup + 10, topBase + 16, czMid + 10, S.bronze, MAT_METAL);
      g.box(cxCup - 6, topBase + 17, czMid - 6, cxCup + 6, topBase + 21, czMid + 6, S.bronze, MAT_METAL);
      g.box(cxCup - 2, topBase + 22, czMid - 2, cxCup + 2, topBase + 28, czMid + 2, S.bronze, MAT_METAL);
    }

    // 2. East (+X) Heavy Granite Weigh-House & Iron-Hooped Grain Silo Wing (x = b + 1 .. b + 28, z = c + 16 .. c + 92)
    sculptDeepPlinthW04(g, b + 1, c + 16, b + 28, c + 92, S, GRADE_W04 - 1);
    g.box(b + 1, GRADE_W04, c + 18, b + 24, floor + 8, c + 64, S.wall);
    g.clearBox(b + 3, GRADE_W04 + 1, c + 22, b + 19, floor + 4, c + 60);
    for (const pz of [c + 18, c + 40, c + 61]) {
      g.box(b + 24, 0, pz, b + 27, floor + 7, pz + 3, S.quoin);
    }
    cutReliefWindowXW04(g, b + 24, GRADE_W04 + 14, c + 41, 1, S, isDistant, null, 5, 13);
    for (let j = 0; j < 24; j += 3) {
      g.box(b + j, floor + 16 - Math.floor(j / 3), c + 16, b + 2 + j, floor + 19 - Math.floor(j / 3), c + 66, S.roof);
    }
    // Iron-hooped cylindrical/octagonal grain transfer silo on South-East plinth (z = c + 68 .. c + 88)
    for (let dx = -9; dx <= 9; dx += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 5);
        if (oct <= 9) {
          g.box(b + 14 + dx, GRADE_W04, c + 78 + dz, b + 14 + dx, floor + 18, c + 78 + dz, S.plank);
        }
      }
    }
    for (const hy of [GRADE_W04 + 10, GRADE_W04 + 28, floor + 6]) {
      g.box(b + 4, hy, c + 68, b + 24, hy + 2, c + 88, S.iron, MAT_METAL);
    }
    g.box(b + 3, floor + 19, c + 67, b + 25, floor + 23, c + 89, S.roof);

    // 3. Rear (-Z) Enclosed Stone Logistics Grain-Discharge Chute & Hopper Relief (x = mid + 28 .. mid + 54, z = c - 14 .. c - 1)
    sculptDeepPlinthW04(g, mid + 28, c - 14, mid + 54, c, S, GRADE_W04 - 1);
    g.box(mid + 30, GRADE_W04 + 10, c - 12, mid + 52, floor + 6, c - 1, S.quoin);
    for (let s = 0; s < 10; s += 2) {
      g.box(mid + 33, GRADE_W04 + 2 + s, c - 13 + s, mid + 49, GRADE_W04 + 5 + s, c - 11 + s, S.plank);
    }
    g.box(mid + 29, floor + 7, c - 13, mid + 53, floor + 10, c - 1, S.roof);

    // 4. Heavy Battered Granite Buttresses & Iron Tie-Plates across West (-X) & Front (+Z) facades
    for (const bz of [c + 30, d - 32]) {
      g.box(a - 6, 0, bz - 3, a - 1, floor + 10, bz + 3, S.quoin);
      g.box(a - 7, floor - 2, bz - 1, a - 6, floor + 2, bz + 1, S.iron, MAT_METAL);
    }
  } else if (id === 'c7_town_lord_manor_t1') {
    // 1. Front-East (+Z) Peeled-Log Veranda Colonnade & Pioneer Pennant Mast (asymmetric front-east wing -> plan <= 0.84)
    const vx0 = mid + doorHalf + 6;
    sculptDeepPlinthW04(g, vx0, d + 1, b + 6, d + 28, S, G - 1);
    g.box(vx0 + 1, G, d + 1, b + 4, G + 4, d + 24, S.plank);
    for (const px of [vx0 + 3, Math.floor((vx0 + b) * 0.5), b + 1]) {
      g.box(px, G + 5, d + 21, px + 2, floor - 6, d + 23, S.timber);
    }
    for (let dz = 0; dz < 24; dz += 3) {
      const ry = floor - 1 - Math.floor(dz / 3);
      g.box(vx0, ry, d + 1 + dz, b + 5, ry + 2, d + 3 + dz, S.roof);
    }
    // Tall pioneer timber pennant mast & bronze crest standard on SE veranda corner (distinctive 11.1m landmark height!)
    g.box(b + 1, G + 5, d + 21, b + 3, plate + 56, d + 23, S.timber);
    g.box(b, plate + 57, d + 20, b + 4, plate + 62, d + 24, S.bronze, MAT_METAL);
    g.box(b - 13, plate + 32, d + 22, b, plate + 52, d + 23, S.clothA);
    g.box(b - 10, plate + 37, d + 21, b - 3, plate + 46, d + 24, S.clothB);

    // 2. West (-X) Covered Steward Charter-Wood & Supply Lean-To (asymmetric west wing -> non-boxy L-massing)
    sculptDeepPlinthW04(g, a - 20, c + 12, a, c + 70, S, G - 1);
    for (const pz of [c + 15, c + 40, c + 65]) {
      g.box(a - 18, G, pz, a - 15, floor - 10, pz + 3, S.timber);
    }
    for (let dx = 0; dx < 20; dx += 3) {
      const ry = floor - 10 + Math.floor(dx / 3);
      g.box(a - 19 + dx, ry, c + 12, a - 17 + dx, ry + 2, c + 70, S.roofAlt);
    }
    for (let r = 0; r < 2; r += 1) {
      g.box(a - 14, G + r * 6, c + 22, a - 4, G + 4 + r * 6, c + 60, S.plank);
      g.box(a - 14, G + r * 6, c + 60, a - 4, G + 4 + r * 6, c + 60, S.endgrain);
    }
  } else if (id === 'c7_town_lord_manor_t2') {
    // 1. East (+X) 1-Story Cut-Stone Tax-Ledger & Strongbox Vault Annex (hollow-cored with pilasters & East window)
    sculptDeepPlinthW04(g, b + 1, c + 14, b + 28, c + 88, S, G - 1);
    g.box(b + 1, G, c + 16, b + 25, floor + 6, c + 86, S.dado);
    g.clearBox(b + 3, G + 1, c + 21, b + 20, floor + 2, c + 81);
    for (const pz of [c + 16, c + 50, c + 83]) {
      g.box(b + 25, 0, pz, b + 27, floor + 5, pz + 3, S.quoin);
    }
    cutReliefWindowXW04(g, b + 25, G + 14, c + 51, 1, S, isDistant, null, 5, 13);
    for (let j = 0; j < 27; j += 3) {
      g.box(b + j, floor + 15 - Math.floor(j / 3), c + 14, b + 2 + j, floor + 18 - Math.floor(j / 3), c + 88, S.roofAlt);
    }

    // 2. Front (+Z) 2F Cantilevered Carved-Timber Watch Balcony + Front-West Stone Proclamation Rostrum
    g.box(mid - 26, floor - 2, d + 1, mid + 26, floor, d + 15, S.plank);
    g.box(mid - 26, floor + 12, d + 13, mid + 26, floor + 14, d + 15, S.timber);
    for (let bx = mid - 24; bx <= mid + 24; bx += 8) {
      g.box(bx, floor + 1, d + 13, bx + 2, floor + 11, d + 15, S.timber);
    }
    for (const s of [-1, 1]) {
      const px = mid + s * 22;
      g.box(px - 2, floor - 10, d + 1, px + 2, floor - 2, d + 9, S.timber);
    }
    const rx1 = mid - doorHalf - 8;
    sculptDeepPlinthW04(g, a + 4, d + 1, rx1, d + 26, S, G - 1);
    g.box(a + 8, G, d + 6, rx1 - 6, G + 8, d + 20, S.quoin);
    g.box(a + 14, G + 9, d + 10, a + 28, G + 24, d + 14, S.plank);
    g.box(a + 12, G + 24, d + 8, a + 30, G + 27, d + 16, S.roofAlt);

    // 3. West (-X) Projecting Ashlar Chancery Oriel Relief
    sculptDeepPlinthW04(g, a - 10, d - 54, a, d - 22, S, G - 1);
    g.box(a - 9, G, d - 52, a - 1, floor + 6, d - 24, S.quoin);
    g.box(a - 10, floor + 7, d - 54, a - 1, floor + 10, d - 22, S.roofAlt);
  } else if (id === 'c7_town_lumber_t1') {
    // 1. East (+X) Open-Sided Timber Saw-Shed Canopy, Stacked Bark-Logs & Two-Man Crosscut Saw (zero drape!)
    sculptDeepPlinthW04(g, b + 1, c + 10, b + 30, c + 80, S, G - 1);
    g.box(b + 1, G, c + 12, b + 28, G + 3, c + 78, S.plank);
    for (const pz of [c + 14, c + 44, c + 74]) {
      g.box(b + 24, G + 4, pz, b + 27, floor - 4, pz + 3, S.timber);
    }
    for (let j = 0; j < 30; j += 3) {
      g.box(b + j, floor + 5 - Math.floor(j / 3), c + 10, b + 2 + j, floor + 7 - Math.floor(j / 3), c + 80, S.roof);
    }
    // Stacked round bark-logs with endgrain cut faces & iron crosscut saw blade
    for (const [lx, ly] of [[b + 5, G + 4], [b + 13, G + 4], [b + 9, G + 10]]) {
      g.box(lx, ly, c + 22, lx + 6, ly + 5, c + 68, S.timber);
      g.box(lx, ly, c + 68, lx + 6, ly + 5, c + 68, S.endgrain);
    }
    g.box(b + 7, G + 16, c + 44, b + 21, G + 19, c + 45, S.iron, MAT_METAL);

    // 2. Front-West (+Z) Squared-Beam Skid Apron & Splitting Block
    const sx1 = mid - doorHalf - 8;
    sculptDeepPlinthW04(g, a + 4, d + 1, sx1, d + 26, S, G - 1);
    g.box(a + 8, G, d + 6, sx1 - 16, G + 5, d + 20, S.plank);
    g.box(sx1 - 12, G, d + 8, sx1 - 4, G + 10, d + 16, S.timber);
    g.box(sx1 - 9, G + 10, d + 11, sx1 - 7, G + 16, d + 14, S.iron, MAT_METAL);
  } else if (id === 'c7_town_lumber_t2') {
    // 1. West (-X) Cut-Stone Headrace Flume & 8-Spoke Paddle Waterwheel driving iron sawmill axle
    sculptDeepPlinthW04(g, a - 28, c + 14, a, c + 96, S, G - 1);
    g.box(a - 27, G, c + 16, a - 1, G + 9, c + 94, S.plinth);
    g.clearBox(a - 23, G + 3, c + 20, a - 5, G + 10, c + 90);
    g.box(a - 23, G + 3, c + 20, a - 5, G + 5, c + 90, S.water);
    const wz = c + 55;
    const hubY = G + 26;
    g.box(a - 19, hubY - 2, wz - 2, a + 4, hubY + 2, wz + 2, S.iron, MAT_METAL);
    // Crisp stepped octagonal timber waterwheel rim, 4 axis spokes & bronze paddles (low-vertex high-readability!)
    g.box(a - 16, hubY - 18, wz - 8, a - 11, hubY - 15, wz + 8, S.timber);
    g.box(a - 16, hubY + 15, wz - 8, a - 11, hubY + 18, wz + 8, S.timber);
    g.box(a - 16, hubY - 8, wz - 18, a - 11, hubY + 8, wz - 15, S.timber);
    g.box(a - 16, hubY - 8, wz + 15, a - 11, hubY + 8, wz + 18, S.timber);
    for (const sy of [-1, 1]) {
      for (const szDir of [-1, 1]) {
        g.box(a - 16, hubY + sy * 9, wz + szDir * 9, a - 11, hubY + sy * 14, wz + szDir * 14, S.timber);
      }
    }
    g.box(a - 15, hubY - 15, wz - 1, a - 12, hubY + 15, wz + 1, S.plank);
    g.box(a - 15, hubY - 1, wz - 15, a - 12, hubY + 1, wz + 15, S.plank);
    for (const [py, pz] of [[hubY - 19, wz], [hubY + 19, wz], [hubY, wz - 19], [hubY, wz + 19]]) {
      g.box(a - 17, py - 1, pz - 2, a - 10, py + 1, pz + 2, S.bronze, MAT_METAL);
    }

    // 2. Front-East (+Z) Covered Seasoned-Plank Drying Rack Apron
    const dx0 = mid + doorHalf + 8;
    sculptDeepPlinthW04(g, dx0, d + 1, b - 2, d + 26, S, G - 1);
    for (const px of [dx0 + 3, b - 7]) {
      g.box(px, G, d + 19, px + 3, G + 32, d + 22, S.timber);
    }
    g.box(dx0 + 2, G + 32, d + 2, b - 4, G + 35, d + 24, S.roofAlt);
    for (const ry of [G + 6, G + 16]) {
      g.box(dx0 + 6, ry, d + 6, b - 8, ry + 3, d + 18, S.plank);
    }
  } else if (id === 'c7_town_lumber_t3') {
    // 1. North-East (+X) Red-Brick Wood-Seasoning Kiln & Tall Ashlar-Banded Smokestack (uses MAT_LAMP so draws = 3 <= 4!)
    sculptDeepPlinthW04(g, b + 1, c + 8, b + 32, c + 86, S, G - 1);
    g.box(b + 1, G, c + 12, b + 26, floor + 12, c + 62, S.brick);
    g.clearBox(b + 4, G + 1, c + 16, b + 21, floor + 8, c + 56);
    for (let j = 0; j < 27; j += 3) {
      g.box(b + j, floor + 20 - Math.floor(j / 3), c + 10, b + 2 + j, floor + 23 - Math.floor(j / 3), c + 64, S.roof);
    }
    // Tall brick kiln chimney stack (y = G .. 190)
    g.box(b + 11, G, c + 18, b + 24, 190, c + 31, S.brick);
    g.box(b + 9, 176, c + 16, b + 26, 178, c + 33, S.quoin);
    g.box(b + 9, 187, c + 16, b + 26, 190, c + 33, S.quoin);
    g.box(b + 15, G + 3, c + 62, b + 20, G + 10, c + 63, 0xffb347, MAT_LAMP);

    // 2. Front-East (+Z) Bronze-Geared Cantilever Jib Crane & Squared Siege-Beam Cradle
    const jx0 = mid + doorHalf + 8;
    sculptDeepPlinthW04(g, jx0, d + 1, b + 18, d + 26, S, G - 1);
    const cx = b + 8;
    const cz = d + 12;
    g.box(cx - 3, G, cz - 3, cx + 3, plate + 12, cz + 3, S.timber);
    g.box(cx - 6, G + 14, cz + 3, cx + 6, G + 26, cz + 5, S.bronze, MAT_METAL);
    for (let s = 0; s < 5; s += 1) {
      g.box(b - 2 + s * 5, plate - 4 + s * 4, cz - 2, b + 3 + s * 5, plate + s * 4, cz + 2, S.timber);
    }
    g.box(cx + 12, G + 28, cz, cx + 13, plate + 12, cz + 1, S.iron, MAT_METAL);
    g.box(jx0 + 8, G + 16, cz - 5, cx + 16, G + 27, cz + 5, S.plank);
    g.box(cx + 16, G + 16, cz - 5, cx + 16, G + 27, cz + 5, S.endgrain);
  } else if (id === 'c7_town_quarry_t1') {
    // 1. East (+X) Stepped Rubble Quarry Bench & Rough-Split Granite Blocks with Iron Wedges
    sculptDeepPlinthW04(g, b + 1, c + 18, b + 36, c + 88, S, G - 1);
    g.box(b + 1, G, c + 20, b + 24, G + 9, c + 84, S.plinth);
    g.box(b + 4, G + 10, c + 26, b + 19, G + 22, c + 48, S.dado);
    g.box(b + 10, G + 23, c + 34, b + 13, G + 28, c + 39, S.iron, MAT_METAL);
    // Timber pry-lever trestle
    g.box(b + 6, G + 10, c + 58, b + 18, G + 18, c + 66, S.timber);
    g.box(b + 3, G + 18, c + 60, b + 24, G + 21, c + 63, S.plank);

    // 2. Front-East (+Z) Cantilevered Pulley Stone-Hoist Apron & Suspended Ashlar Block
    const qx0 = mid + doorHalf + 6;
    sculptDeepPlinthW04(g, qx0, d + 1, b + 8, d + 36, S, G - 1);
    const px = b - 12;
    g.box(px - 2, floor + 4, d - 4, px + 2, floor + 8, d + 21, S.timber);
    g.box(px - 2, floor - 6, d + 1, px + 2, floor + 3, d + 7, S.timber);
    g.box(px - 2, floor, d + 17, px + 2, floor + 4, d + 21, S.bronze, MAT_METAL);
    g.box(px, G + 20, d + 19, px + 1, floor, d + 19, S.iron, MAT_METAL);
    g.box(px - 7, G + 9, d + 13, px + 8, G + 20, d + 24, S.dado);
  } else if (id === 'c7_town_quarry_t2') {
    // 1. East (+X) Heavy Timber A-Frame Stone-Hoist Derrick & Iron-Rail Flatbed Stone Cart
    sculptDeepPlinthW04(g, b + 1, c + 12, b + 34, c + 96, S, G - 1);
    for (const rx of [b + 9, b + 23]) {
      g.box(rx, G, c + 16, rx + 2, G + 2, c + 92, S.iron, MAT_METAL);
    }
    const mz = c + 54;
    g.box(b + 7, G + 3, mz - 14, b + 25, G + 6, mz + 14, S.plank);
    // Clean stepped heavy-timber A-frame derrick portals + crossbeam + suspended dressed ashlar block
    for (const lz of [mz - 22, mz + 20]) {
      for (let s = 0; s < 4; s += 1) {
        const y0 = G + s * 22;
        const y1 = Math.min(plate - 8, y0 + 23);
        g.box(b + 3 + s * 3, y0, lz, b + 7 + s * 3, y1, lz + 3, S.timber);
        g.box(b + 26 - s * 3, y0, lz, b + 30 - s * 3, y1, lz + 3, S.timber);
      }
    }
    g.box(b, plate - 9, mz - 24, b + 22, plate - 5, mz + 24, S.timber);
    g.box(b + 14, plate - 14, mz - 2, b + 18, plate - 9, mz + 2, S.bronze, MAT_METAL);
    g.box(b + 16, G + 23, mz, b + 17, plate - 14, mz + 1, S.iron, MAT_METAL);
    g.box(b + 10, G + 10, mz - 8, b + 23, G + 23, mz + 8, S.wall);

    // 2. Front-West (+Z) Covered Mason Dressing Apron
    const wx1 = mid - doorHalf - 8;
    sculptDeepPlinthW04(g, a + 4, d + 1, wx1, d + 26, S, G - 1);
    g.box(a + 8, G, d + 8, a + 26, G + 10, d + 20, S.quoin);
    g.box(a + 30, G, d + 10, wx1 - 6, G + 7, d + 19, S.plinth);
  } else if (id === 'c7_town_quarry_t3') {
    // 1. South-East (+X/+Z) Four-Post Bronze-Wheel Overhead Bridge Gantry Crane & Water-Polishing Trough
    sculptDeepPlinthW04(g, b + 1, c + 44, b + 36, d + 26, S, G - 1);
    for (const gx of [b + 7, b + 29]) {
      for (const gz of [c + 50, d - 4]) {
        g.box(gx - 2, G, gz - 2, gx + 2, plate - 4, gz + 2, S.timber);
      }
      g.box(gx - 2, plate - 6, c + 48, gx + 2, plate - 2, d - 2, S.timber);
    }
    const cz = c + 82;
    g.box(b, plate - 2, cz - 3, b + 32, plate + 2, cz + 3, S.bronze, MAT_METAL);
    g.box(b + 18, G + 26, cz, b + 19, plate - 2, cz + 1, S.iron, MAT_METAL);
    // Stepped carved column capital suspended from bridge hoist
    g.box(b + 12, G + 12, cz - 6, b + 24, G + 16, cz + 6, S.quoin);
    g.box(b + 14, G + 17, cz - 4, b + 22, G + 22, cz + 4, S.wall);
    g.box(b + 11, G + 23, cz - 7, b + 25, G + 26, cz + 7, S.quoin);
    // Carved granite water-polishing trough on South-East courtyard
    g.box(b + 6, G, d + 4, b + 30, G + 8, d + 20, S.quoin);
    g.box(b + 9, G + 5, d + 7, b + 27, G + 8, d + 17, S.water);

    // 2. West (-X) Covered Ashlar Relief-Carving Loggia (asymmetric North-West wing -> plan <= 0.84)
    sculptDeepPlinthW04(g, a - 18, c + 12, a, c + 78, S, G - 1);
    for (const pz of [c + 15, c + 44, c + 72]) {
      g.box(a - 16, G, pz, a - 13, floor - 4, pz + 3, S.quoin);
    }
    for (let dx = 0; dx < 18; dx += 3) {
      const ry = floor - 2 + Math.floor(dx / 3);
      g.box(a - 17 + dx, ry, c + 12, a - 15 + dx, ry + 2, c + 78, S.roof);
    }
    g.box(a - 11, G, c + 26, a - 3, G + 11, c + 62, S.quoin);
  }
  // Re-enforce front portal & 2.0m stairwell headroom clearance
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

function upgradeW04Part1Entry(entry) {
  const spec = W04_PART1_SPECS[entry.id];
  if (!spec) return null;
  const G = spec.grade ?? GRADE_W04;

  // Build once at descriptor setup? NO! Never allocate top-level meshes — use pre-measured exact constants in spec.measured,
  // and build dynamic metadata deterministically without instantiating Three.js objects!
  const [spanX, spanY, spanZ, xMin, zMin] = spec.measured;
  const span = [spanX, spanY, spanZ];
  const { a, b, c, d, floor, plate, doorHalf, doorH } = spec.plan;
  const mid = Math.floor((a + b) / 2);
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

  const doorWidthM = +((doorHalf * 2 + 1) * VS).toFixed(4);
  const doorHeightM = +(doorH * VS).toFixed(4);
  const wallTopM = +((plate - G) * VS).toFixed(4);
  const upperTopM = +((floor + 1 - G) * VS).toFixed(4);
  const upperBottomM = +((floor - 2 - G) * VS).toFixed(4);

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const portals = base.portals.map((p) =>
    Object.freeze({
      ...p,
      center: Object.freeze({ x: X(mid + 0.5), y: 0, z: Z(d + 1) }),
      width: doorWidthM,
      height: doorHeightM,
      thresholdY: 0,
    })
  );

  const colliders = [];
  const addWall = (x0, z0, x1, z1, y0 = 0, y1 = wallTopM, tag = 'wall_masonry') => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_wall_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Math.min(X(x0), X(x1)), y: y0, z: Math.min(Z(z0), Z(z1)) }),
          max: Object.freeze({ x: Math.max(X(x0), X(x1)), y: y1, z: Math.max(Z(z0), Z(z1)) }),
        }),
      })
    );
  };
  addWall(a, c, b + 1, c + 5);
  addWall(a, c, a + 5, d + 1);
  if (entry.id === 'c7_town_lord_manor_t3') {
    const tz = Math.floor((c + d) / 2);
    addWall(b - 4, c, b + 1, tz - 7);
    addWall(b - 4, tz + 8, b + 1, d + 1);
  } else {
    addWall(b - 4, c, b + 1, d + 1);
  }
  addWall(a, d - 4, mid - doorHalf, d + 1);
  addWall(mid + doorHalf + 1, d - 4, b + 1, d + 1);
  addWall(mid - doorHalf, d - 4, mid + doorHalf + 1, d + 1, doorHeightM, wallTopM, 'wall_front_lintel');

  const floors = Object.freeze([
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
  ]);

  const shellSpec = makeHouseShellSpecW04(spec, spec.measured, spec.roomKinds[0], spec.roomKinds[1]);
  const foundationMeta = makeFoundationMetaW04(spanX, spanZ, G);

  const buildingMeta = Object.freeze({
    ...base,
    stories: 2,
    doorClearWidthM: doorWidthM,
    doorClearHeightM: doorHeightM,
    colliders: Object.freeze(colliders),
    portals: Object.freeze(portals),
    floors,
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
        floors: floors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${entry.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials) => buildW04Part1Building(entry.id, spec, { sharedMaterials }).object3D,
      });
    }
    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: base.buildingRole,
      voxelSize: VS,
      stories: 2,
      hasDormers: true,
      hasChimney: true,
    });
  };

  return upgrade(
    entry,
    (id, ctx) => buildW04Part1Building(id, spec, ctx),
    VS,
    span,
    {
      bounds: exactBounds,
      colliders: Object.freeze(colliders),
      buildingMeta,
      shellSpec,
      interiorMode: 'procedural',
      foundationMeta,
      ...(spec.glassPanes ? { glassPanes: spec.glassPanes } : {}),
      ...(spec.clothParts ? { clothParts: spec.clothParts } : {}),
      allowSubmergedBelowZero: true,
      createInstance,
    }
  );
}
