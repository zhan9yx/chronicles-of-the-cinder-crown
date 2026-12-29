/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/la31_cw_bld_skylight_truss_drafting_hall.js
 * LA31 Seat 3 Standalone Architectural Module:
 * `c3_cw_bld_skylight_truss_drafting_hall` - 天窗桁架工程绘图厅 (Skylight Truss Engineering Drafting Hall).
 *
 * Clockwork Relic Expedition engineering hall featuring:
 *  1. Deep solid dark-granite foundation (`GRADE = 16`, `minY = -1.0m`), zero-error LOD0/LOD1
 *     direct buffer Y-shift (`groundOffsetY = 0`), warm firebrick lower masonry, pale ashlar
 *     upper gallery, and riveted dark-iron & red-copper I-beam pilasters across all 4 facades.
 *  2. Signature three-bay industrial sawtooth skylight roof with riveted iron mullions, angled
 *     daylight glazing (`glassPanes`), exposed red-copper & iron trusses, and a front cantilevered
 *     aged-brass vernier caliper signpost + 4 expedition banners (`clothParts`, all `pin: 'top'`).
 *  3. Asymmetric East (+X) verdigris-roofed brass-cogwheel annex ear-hall paired with a
 *     dry-masonry blueprint developing & rinsing stone trough (ZERO baked static water voxels;
 *     empty cavity registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  4. West (-X) riveted cast-iron & firebrick drafting hall heating stove with glowing embers
 *     and an uninterrupted hollow vertical through-flue rising straight to the banded iron-and-brick
 *     chimney crown (registered in `facilities.hearths`).
 *  5. Two-story walkable drafting hall interior with inclined walnut drafting tables draped in
 *     cyan engineering blueprints, blueprint scroll racks, solid walnut-and-iron staircase, and
 *     rail-lamp/skylight-louver/scroll metadata in `kineticMetadata` (`kineticParts = []`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_cw_bld_skylight_truss_drafting_hall';

const VS = 1 / 16;
const DIM_X = 208;
const DIM_Y = 184;
const DIM_Z = 168;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 30;
const B = 158;
const C = 32;
const D = 124;
const MID_X = 94;
const FLOOR1 = 20;
const FLOOR2 = 66;
const PLATE = 104;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Dry-masonry blueprint developing & rinsing stone trough beside SE annex (ZERO baked water voxels)
// Occupied footprint symmetric X: 16..188 (center 102), Z: 18..146 (center 82)
// Cavity voxel bounds: x = 166..176, y = 20..26, z = 112..122
const BLUEPRINT_RINSE_BASIN = Object.freeze({
  id: 'drafting_hall_blueprint_rinse_trough',
  kind: 'dry_masonry_blueprint_rinse_trough',
  floorY: 0.25,
  rimY: 0.625,
  waterLevelY: 0.5,
  centerMeters: Object.freeze([4.3125, 0.4375, 2.1875]),
  sizeMeters: Object.freeze([0.625, 0.375, 0.625]),
  boundsMeters: Object.freeze({
    minX: 4.0,
    maxX: 4.625,
    minY: 0.25,
    maxY: 0.625,
    minZ: 1.875,
    maxZ: 2.5,
  }),
  inletMeters: Object.freeze({ x: 3.9375, y: 0.875, z: 2.1875, width: 0.1875, direction: '+X' }),
  outletMeters: Object.freeze({ x: 4.6875, y: 0.3125, z: 2.1875, width: 0.1875, direction: '+X' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_cast_iron_heating_stove',
      roomId: 'main_drafting_floor_1f',
      positionMeters: Object.freeze([-4.875, 0.875, -0.5625]),
      flueExitMeters: Object.freeze([-5.0, 8.875, -0.5625]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'drafting_rail_lamp_west', kind: 'sliding_rail_lamp', pivotMeters: [-1.5, 5.25, 0.0], axis: 'x', amplitudeDeg: 4.0 }),
  Object.freeze({ id: 'drafting_rail_lamp_east', kind: 'sliding_rail_lamp', pivotMeters: [1.5, 5.25, 0.0], axis: 'x', amplitudeDeg: 4.0 }),
  Object.freeze({ id: 'sawtooth_skylight_louver_bank', kind: 'ventilation_louver_damper', pivotMeters: [0.0, 6.75, 0.0], axis: 'z', amplitudeDeg: 18.0 }),
  Object.freeze({ id: 'blueprint_scroll_reel_rack', kind: 'rotating_blueprint_reel', pivotMeters: [-2.25, 3.625, -1.5], axis: 'x', amplitudeDeg: 360.0 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '天窗桁架工程绘图厅',
  nameEn: 'Clockwork Society Skylight Truss Engineering Drafting Hall',
  lore: '发条遗迹远征队标志性锯齿采光天窗与深铁铆接桁架工程制图大厅，耐火暖红砖拱墙配红铜齿盘梁托与黄铜卡尺悬牌，厅内陈列倾斜蓝图绘图台，西翼置贯通烟道铸铁暖气炉，东南廊设干砌蓝图显影漂洗石槽。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'neutral_clockwork_relic_expedition',
  buildingRole: 'engineering_drafting_hall',
  massingTopology: 'T_junction',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 2.0,
  waterBasin: BLUEPRINT_RINSE_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['cultures', 'neutral_clockwork_relic_expedition', 'building', 'T_junction', 'sawtooth_skylight', 'drafting_hall']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.875, 2.375]),
  doorBaseY: 0.25,
  doorClearanceMeters: Object.freeze({ width: 2.0, height: 2.375 }),
  waterBasins: Object.freeze([BLUEPRINT_RINSE_BASIN]),
  facilities: FACILITIES,
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    plate: PLATE,
    rise: 32,
    doorHalf: 16,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_drafting_floor_1f',
      name: '一层锯齿天窗主制图大厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.125, maxX: 3.125, minY: 0.25, maxY: 3.125, minZ: -2.75, maxZ: 2.25 }),
      features: Object.freeze(['倾斜胡桃木工程蓝图绘图台', '西墙贯通烟道铸铁暖气炉', '东翼黄铜齿轮测绘耳厅', '实心铁木楼梯']),
    }),
    Object.freeze({
      id: 'blueprint_archive_mezzanine_2f',
      name: '二层蓝图卷轴档案夹层',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -4.125, maxX: 3.125, minY: 3.125, maxY: 5.5, minZ: -2.75, maxZ: 2.25 }),
      features: Object.freeze(['蓝图卷轴架与滑轨吊灯', '红铜铆接锯齿采光桁架']),
    }),
  ]),
});

const PAL = Object.freeze({
  deepPlinth: paint('ashlar', 0x484850),
  stoneQuoin: paint('ashlar', 0x686878),
  ashlarUpper: paint('plaster', 0xd0c8b8),
  cobble: paint('tile', 0x585a62),
  brickWall: paint('ashlar', 0x905040),
  brickBand: paint('ashlar', 0x743c2e),
  walnutFloor: paint('timber', 0x684830),
  oakLight: paint('timber', 0xa47c54),
  slateRoof: paint('tile', 0x485058),
  slateDark: paint('tile', 0x343a40),
  verdigrisRoof: paint('tile', 0x487868),
  darkIron: paint('metal', 0x30343c),
  redCopper: paint('metal', 0xb86838),
  agedBrass: paint('metal', 0xd8a048),
  blueprintPaper: paint('plaster', 0x2b5d8c),
  blueprintLine: paint('plaster', 0xd8ecfa),
  lanternGlow: 0xffd888,
  emberGlow: 0xff7a26,
});

function vxToWorld(vx, vy, vz, centerX = 102, centerZ = 82) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function addIndustrialWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 5 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 5;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.darkIron, MAT_METAL);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.darkIron, MAT_METAL);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.stoneQuoin);
  g.box(x0 - 2, y1, sillZ0, x1 + 2, y1 + 2, sillZ1, PAL.redCopper, MAT_METAL);
  // Industrial multi-pane iron grid mullions
  const mullZ = wallZ - outDir;
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, mullZ, mx, y1 - 1, mullZ, PAL.darkIron, MAT_METAL);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, PAL.darkIron, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0x9ed8f2,
  });
}

function addIndustrialWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 5 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 5;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.darkIron, MAT_METAL);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.darkIron, MAT_METAL);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.stoneQuoin);
  g.box(sillX0, y1, z0 - 2, sillX1, y1 + 2, z1 + 2, PAL.redCopper, MAT_METAL);
  const mullX = wallX - outDir;
  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, mz, mullX, y1 - 1, mz, PAL.darkIron, MAT_METAL);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, PAL.darkIron, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0x9ed8f2,
  });
}

function drawDraftingTable(g, x0, y0, z0) {
  // Walnut drafting trestle frame + inclined tabletop + cyan engineering blueprint sheet
  g.box(x0, y0, z0, x0 + 2, y0 + 11, z0 + 2, PAL.walnutFloor);
  g.box(x0 + 16, y0, z0, x0 + 18, y0 + 11, z0 + 2, PAL.walnutFloor);
  g.box(x0, y0, z0 + 10, x0 + 2, y0 + 13, z0 + 12, PAL.walnutFloor);
  g.box(x0 + 16, y0, z0 + 10, x0 + 18, y0 + 13, z0 + 12, PAL.walnutFloor);
  g.box(x0 - 1, y0 + 12, z0 - 1, x0 + 19, y0 + 13, z0 + 6, PAL.oakLight);
  g.box(x0 - 1, y0 + 13, z0 + 6, x0 + 19, y0 + 14, z0 + 13, PAL.oakLight);
  // Cyan blueprint sheet with crisp white schematic lines & brass drafting caliper
  g.box(x0 + 2, y0 + 14, z0 + 1, x0 + 14, y0 + 14, z0 + 11, PAL.blueprintPaper);
  g.box(x0 + 4, y0 + 14, z0 + 4, x0 + 12, y0 + 14, z0 + 4, PAL.blueprintLine);
  g.box(x0 + 4, y0 + 14, z0 + 8, x0 + 10, y0 + 14, z0 + 8, PAL.blueprintLine);
  g.box(x0 + 15, y0 + 14, z0 + 3, x0 + 17, y0 + 15, z0 + 9, PAL.agedBrass, MAT_METAL);
}

const _SEM_MAT_BY_COL = new Map([
  [PAL.deepPlinth, 'ashlar'],
  [PAL.stoneQuoin, 'ashlar'],
  [PAL.ashlarUpper, 'plaster'],
  [PAL.cobble, 'tile'],
  [PAL.brickWall, 'ashlar'],
  [PAL.brickBand, 'ashlar'],
  [PAL.walnutFloor, 'timber'],
  [PAL.oakLight, 'timber'],
  [PAL.slateRoof, 'tile'],
  [PAL.slateDark, 'tile'],
  [PAL.verdigrisRoof, 'tile'],
  [PAL.darkIron, 'iron'],
  [PAL.redCopper, 'brass'],
  [PAL.agedBrass, 'brass'],
  [PAL.blueprintPaper, 'plaster'],
  [PAL.blueprintLine, 'plaster'],
  [PAL.lanternGlow, 'emissive_rune'],
  [PAL.emberGlow, 'emissive_rune'],
]);

function _attachSemanticMatResolver(g) {
  const resolveMat = (col, m) => {
    if (m !== undefined && m !== null && m !== 1 && m !== 'matte_voxel' && m !== 'unknown_solid' && m !== 'matte') {
      return m;
    }
    return _SEM_MAT_BY_COL.get(col) ?? 'ashlar';
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = typeof g.ellipsoid === 'function' ? g.ellipsoid.bind(g) : null;
  g.set = (x, y, z, col, m) => origSet(x, y, z, col, resolveMat(col, m));
  g.box = (x0, y0, z0, x1, y1, z1, col, m) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  if (origEllipsoid) {
    g.ellipsoid = (cx, cy, cz, rx, ry, rz, col, m) => origEllipsoid(cx, cy, cz, rx, ry, rz, col, resolveMat(col, m));
  }
}

function buildSkylightTrussDraftingHallVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  _attachSemanticMatResolver(g);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP SOLID GRANITE FOUNDATION & MASONRY DRAFTING HALL SHELL
  // =========================================================================
  // Continuous buried foundation pad (y = 0..GRADE-1) ensuring minY = -1.0m on slopes
  g.box(16, 0, 18, 188, GRADE - 1, 146, PAL.deepPlinth);
  g.box(18, GRADE, 20, 186, GRADE + 1, 144, PAL.cobble);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR1 - 1, D + 4, PAL.stoneQuoin);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.walnutFloor);

  // 1F Warm Firebrick Masonry & 2F Pale Ashlar Drafting Gallery
  g.box(A, FLOOR1, C, B, FLOOR1 + 6, D, PAL.brickBand);
  g.box(A, FLOOR1 + 7, C, B, FLOOR2 - 1, D, PAL.brickWall);
  g.box(A, FLOOR2, C, B, PLATE, D, PAL.ashlarUpper);
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 2, D - 5);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, PAL.walnutFloor);
  // Central double-height skylight atrium well in 2F mezzanine so daylight floods 1F drafting tables!
  g.clear(A + 28, FLOOR2 - 1, C + 24, B - 28, FLOOR2 + 1, D - 24);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 1, D - 5);

  // Horizontal Molded Stone & Riveted Copper Belt Courses on all 4 facades
  for (const [cy, ch, col, mat] of [
    [FLOOR2 - 2, 3, PAL.stoneQuoin, undefined],
    [FLOOR2 + 1, 2, PAL.redCopper, MAT_METAL],
    [PLATE - 3, 3, PAL.darkIron, MAT_METAL],
  ]) {
    g.box(A - 2, cy, C - 2, B + 2, cy + ch - 1, C + 1, col, mat);
    g.box(A - 2, cy, D - 1, B + 2, cy + ch - 1, D + 2, col, mat);
    g.box(A - 2, cy, C - 2, A + 1, cy + ch - 1, D + 2, col, mat);
    g.box(B - 1, cy, C - 2, B + 2, cy + ch - 1, D + 2, col, mat);
  }

  // Stepped Masonry Buttresses & Riveted Dark-Iron Structural Pilasters on all 4 facades
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 8, MID_X - 28, MID_X + 28, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.brickBand, trim: PAL.stoneQuoin });
    steppedPier(rearStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.brickBand, trim: PAL.stoneQuoin });
    // Riveted iron I-beam flanges & copper rivet bands
    g.box(bx - 1, FLOOR1 + 2, D + 2, bx + 1, PLATE - 3, D + 4, PAL.darkIron, MAT_METAL);
    g.box(bx - 1, FLOOR1 + 2, C - 4, bx + 1, PLATE - 3, C - 2, PAL.darkIron, MAT_METAL);
  }
  for (const bz of [C + 10, Math.floor((C + D) / 2), D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.brickBand, trim: PAL.stoneQuoin });
    steppedPier(rightStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.brickBand, trim: PAL.stoneQuoin });
  }

  // =========================================================================
  // 2. FRONT (+Z) ARCHED PORTAL, COPPER CANOPY, BRASS CALIPER SIGN & BANNERS
  // =========================================================================
  const doorHalf = 16;
  const doorH = 38;
  g.clear(MID_X - doorHalf, FLOOR1, D - 5, MID_X + doorHalf, FLOOR1 + doorH, D + 3);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.stoneQuoin,
    joint: PAL.brickBand,
    key: PAL.agedBrass,
  });
  // Front approach steps & cantilevered riveted iron-and-copper entrance canopy
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 20, GRADE + 1, D + 4 + s * 3, MID_X + 20, FLOOR1 - 1 - s, D + 6 + s * 3, PAL.stoneQuoin);
  }
  g.box(MID_X - 22, FLOOR1 + doorH + 2, D + 1, MID_X + 22, FLOOR1 + doorH + 5, D + 16, PAL.darkIron, MAT_METAL);
  g.box(MID_X - 20, FLOOR1 + doorH + 5, D + 2, MID_X + 20, FLOOR1 + doorH + 7, D + 14, PAL.verdigrisRoof);
  for (const sx of [MID_X - 20, MID_X + 20]) {
    for (let k = 0; k < 8; k += 1) {
      g.box(sx - 1, FLOOR1 + doorH - 6 + k, D + 2 + k, sx + 1, FLOOR1 + doorH - 5 + k, D + 3 + k, PAL.redCopper, MAT_METAL);
    }
    // Warm hanging iron entrance lamps
    g.box(sx, FLOOR1 + doorH - 4, D + 11, sx, FLOOR1 + doorH + 1, D + 11, PAL.darkIron, MAT_METAL);
    g.box(sx - 1, FLOOR1 + doorH - 8, D + 10, sx + 1, FLOOR1 + doorH - 5, D + 12, PAL.lanternGlow, MAT_LAMP);
  }

  // Cantilevered Aged-Brass Vernier Caliper Signpost on front-east pier
  const signX = MID_X + 28;
  g.box(signX, FLOOR2 - 8, D + 4, signX, FLOOR2 - 6, D + 18, PAL.darkIron, MAT_METAL);
  g.box(signX, FLOOR2 - 19, D + 7, signX, FLOOR2 - 9, D + 16, PAL.agedBrass, MAT_METAL);
  g.box(signX - 1, FLOOR2 - 17, D + 9, signX + 1, FLOOR2 - 14, D + 14, PAL.redCopper, MAT_METAL);

  // 4 Expedition Guild & Blueprint Banners (`clothParts`, all `pin: 'top'` strictly!)
  const bannerDefs = [
    { vx: MID_X - 28, vy: FLOOR2 - 14, vz: D + 5.2, w: 0.62, h: 1.45, tint: 0x2b5d8c, ph: 0.3 },
    { vx: MID_X + 28, vy: FLOOR2 - 14, vz: D + 5.2, w: 0.62, h: 1.45, tint: 0xb86838, ph: 1.4 },
    { vx: MID_X - 28, vy: FLOOR2 - 14, vz: C - 5.2, w: 0.62, h: 1.45, tint: 0xb86838, ph: 2.5 },
    { vx: MID_X + 28, vy: FLOOR2 - 14, vz: C - 5.2, w: 0.62, h: 1.45, tint: 0x2b5d8c, ph: 3.6 },
  ];
  for (const bd of bannerDefs) {
    const [wx, wy, wz] = vxToWorld(bd.vx, bd.vy, bd.vz);
    clothParts.push({
      position: [wx, wy, wz],
      size: [bd.w, bd.h],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: bd.ph,
    });
  }

  // =========================================================================
  // 3. THREE-BAY SAWTOOTH SKYLIGHT ROOF WITH RIVETED IRON & COPPER TRUSSES
  // =========================================================================
  // Three consecutive sawtooth skylight bays spanning Z = C..D (each bay 31 vx deep)
  // Steep glazed north/front faces (+Z) with angled skylight glassPanes, dark slate back-slopes!
  const bayDepth = 31;
  const sawRise = 28;
  for (let bay = 0; bay < 3; bay += 1) {
    const bz0 = C + bay * bayDepth;
    const bz1 = Math.min(D, bz0 + bayDepth);
    // Vertical glazed sawtooth face on +Z side (bz1) with riveted iron mullions
    g.box(A - 2, PLATE, bz1 - 2, B + 2, PLATE + sawRise, bz1, PAL.darkIron, MAT_METAL);
    for (let wx = A + 10; wx <= B - 24; wx += 26) {
      addIndustrialWindowZ(g, wx, wx + 18, PLATE + 3, PLATE + sawRise - 3, bz1, 1, glassPanes);
    }
    // Sloped dark-slate roof plane descending from (bz1, PLATE+sawRise) back to (bz0, PLATE)
    for (let dz = 0; dz <= bz1 - bz0; dz += 1) {
      const ry = PLATE + Math.floor(((dz) * sawRise) / Math.max(1, bz1 - bz0));
      g.box(A - 4, ry, bz0 + dz, B + 4, ry + 2, bz0 + dz, dz % 4 === 0 ? PAL.slateDark : PAL.slateRoof);
    }
    // Exposed Red-Copper & Dark-Iron End-Gable Truss Chords on West (-X) & East (+X) flanks
    for (let dz = 2; dz <= bz1 - bz0 - 2; dz += 1) {
      const ry = PLATE + Math.floor((dz * sawRise) / Math.max(1, bz1 - bz0));
      g.box(A - 1, PLATE, bz0 + dz, A + 1, ry, bz0 + dz, PAL.ashlarUpper);
      g.box(B - 1, PLATE, bz0 + dz, B + 1, ry, bz0 + dz, PAL.ashlarUpper);
      if (dz % 8 === 0) {
        g.box(A - 2, PLATE, bz0 + dz, A, ry, bz0 + dz + 1, PAL.redCopper, MAT_METAL);
        g.box(B, PLATE, bz0 + dz, B + 2, ry, bz0 + dz + 1, PAL.redCopper, MAT_METAL);
      }
    }
  }
  // Exposed interior riveted red-copper & iron overhead trusses spanning X = A+5..B-5
  for (const tz of [C + 20, C + 52, C + 84]) {
    g.box(A + 5, PLATE - 2, tz - 1, B - 5, PLATE, tz + 1, PAL.darkIron, MAT_METAL);
    for (let tx = A + 16; tx <= B - 16; tx += 18) {
      g.box(tx - 1, PLATE, tz - 1, tx + 1, PLATE + 12, tz + 1, PAL.redCopper, MAT_METAL);
    }
  }

  // =========================================================================
  // 4. WEST (-X) CAST-IRON DRAFTING HALL HEATING STOVE (TRUE HOLLOW FLUE)
  // =========================================================================
  // Exterior firebrick & riveted iron stove stack (x = 16..A, z = 62..84)
  g.box(16, 0, 62, A + 2, FLOOR1 + 26, 84, PAL.brickWall);
  g.box(15, FLOOR1, 61, A + 2, FLOOR1 + 5, 85, PAL.stoneQuoin);
  g.box(18, FLOOR1 + 27, 64, A, FLOOR2 + 16, 82, PAL.brickWall);
  // Tall banded iron-and-brick chimney rising cleanly above the sawtooth eaves (y = 158)
  g.box(19, FLOOR2 + 17, 67, 29, 156, 79, PAL.brickBand);
  for (const by of [FLOOR2 + 28, PLATE, PLATE + 24, 152]) {
    g.box(18, by, 66, 30, by + 2, 80, PAL.darkIron, MAT_METAL);
  }
  g.box(18, 156, 66, 30, 158, 80, PAL.redCopper, MAT_METAL);
  // Cast-iron firebox opening facing interior (+X) + glowing coals
  g.clear(21, FLOOR1 + 5, 68, A + 6, FLOOR1 + 19, 78);
  g.box(21, FLOOR1 + 4, 69, 32, FLOOR1 + 6, 77, PAL.emberGlow, MAT_LAMP);
  g.box(A + 1, FLOOR1 + 1, 66, A + 7, FLOOR1 + 14, 80, PAL.darkIron, MAT_METAL);
  g.clear(A + 2, FLOOR1 + 5, 69, A + 8, FLOOR1 + 12, 77);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight to open crown!
  g.clear(21, FLOOR1 + 7, 70, 27, 160, 76);

  // =========================================================================
  // 5. EAST (+X) BRASS-COGWHEEL EAR-HALL & DRY BLUEPRINT RINSE TROUGH (0 WATER)
  // =========================================================================
  const ex0 = B + 1;
  const ex1 = 186;
  const ez0 = 42;
  const ez1 = 104;
  g.box(ex0, FLOOR1, ez0, ex1, FLOOR2 + 4, ez1, PAL.brickWall);
  g.clear(B - 4, FLOOR1, ez0 + 6, ex1 - 5, FLOOR2 - 4, ez1 - 6);
  // Pitched verdigris-copper roof over East ear-hall
  for (let dz = 0; dz <= 31; dz += 1) {
    const ry = FLOOR2 + 4 + Math.floor(dz / 2);
    g.box(B, ry, ez0 - 2 + dz, ex1 + 2, ry + 2, ez0 - 2 + dz, PAL.verdigrisRoof);
    g.box(B, ry, ez1 + 2 - dz, ex1 + 2, ry + 2, ez1 + 2 - dz, PAL.verdigrisRoof);
  }
  // Stepped Aged-Brass & Red-Copper Planetary Cogwheel Emblem on East Ear-Hall Gable
  const ecZ = Math.floor((ez0 + ez1) / 2);
  g.box(ex1 + 1, FLOOR1 + 14, ecZ - 10, ex1 + 2, FLOOR1 + 34, ecZ + 10, PAL.agedBrass, MAT_METAL);
  g.box(ex1 + 1, FLOOR1 + 18, ecZ - 14, ex1 + 2, FLOOR1 + 30, ecZ + 14, PAL.redCopper, MAT_METAL);
  g.box(ex1 + 2, FLOOR1 + 21, ecZ - 3, ex1 + 3, FLOOR1 + 27, ecZ + 3, PAL.darkIron, MAT_METAL);

  // Dry-Masonry Blueprint Developing & Rinsing Stone Trough beside SE Annex (ZERO baked water!)
  // Outer stone rim: x = 164..178, y = 17..26, z = 110..124
  // Inner empty dry cavity: x = 166..176, y = 20..26, z = 112..122
  g.box(164, GRADE + 1, 110, 178, GRADE + 10, 124, PAL.stoneQuoin);
  g.box(163, GRADE + 9, 109, 179, GRADE + 10, 125, PAL.deepPlinth);
  g.clear(166, GRADE + 4, 112, 176, GRADE + 12, 122);
  // Copper rinse feed pipe projecting from main hall wall above dry trough
  g.box(B + 1, GRADE + 13, 116, 168, GRADE + 14, 118, PAL.redCopper, MAT_METAL);
  g.box(167, GRADE + 11, 116, 168, GRADE + 13, 118, PAL.agedBrass, MAT_METAL);

  // =========================================================================
  // 6. REAR (-Z) ASTROLABE CALIBRATION APSE & RECESSED WINDOWS (`glassPanes`)
  // =========================================================================
  const nz0 = 18;
  const nx0 = A + 14;
  const nx1 = MID_X + 12;
  g.box(nx0, FLOOR1, nz0, nx1, FLOOR2 + 2, C - 1, PAL.brickWall);
  g.clear(nx0 + 5, FLOOR1, nz0 + 5, nx1 - 5, FLOOR2 - 4, C + 5);
  for (let dx = 0; dx <= 28; dx += 1) {
    const ry = FLOOR2 + 2 + Math.floor(dx / 2);
    g.box(nx0 - 2 + dx, ry, nz0 - 2, nx0 - 2 + dx, ry + 2, C, PAL.slateRoof);
    g.box(nx1 + 2 - dx, ry, nz0 - 2, nx1 + 2 - dx, ry + 2, C, PAL.slateRoof);
  }
  addIndustrialWindowZ(g, nx0 + 16, nx1 - 16, FLOOR1 + 14, FLOOR1 + 36, nz0, -1, glassPanes);

  // Main Hall 1F & 2F Recessed Industrial Windows on all 4 facades
  addIndustrialWindowZ(g, A + 16, A + 34, FLOOR1 + 14, FLOOR1 + 36, D, 1, glassPanes);
  addIndustrialWindowZ(g, B - 34, B - 16, FLOOR1 + 14, FLOOR1 + 36, D, 1, glassPanes);
  addIndustrialWindowZ(g, A + 16, A + 34, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addIndustrialWindowZ(g, MID_X - 10, MID_X + 10, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addIndustrialWindowZ(g, B - 34, B - 16, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);

  addIndustrialWindowZ(g, B - 34, B - 16, FLOOR1 + 14, FLOOR1 + 36, C, -1, glassPanes);
  addIndustrialWindowZ(g, A + 16, A + 34, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addIndustrialWindowZ(g, MID_X - 10, MID_X + 10, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addIndustrialWindowZ(g, B - 34, B - 16, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);

  // West (-X) 1F recessed industrial windows, riveted I-beam pilasters & SW coal-bunker shelter
  addIndustrialWindowX(g, C + 12, C + 26, FLOOR1 + 14, FLOOR1 + 36, A, -1, glassPanes);
  addIndustrialWindowX(g, D - 28, D - 14, FLOOR1 + 14, FLOOR1 + 36, A, -1, glassPanes);
  for (const lz of [C + 10, C + 28, D - 28, D - 10]) {
    g.box(A - 4, FLOOR1 + 2, lz - 1, A - 2, PLATE - 3, lz + 1, PAL.darkIron, MAT_METAL);
    g.box(A - 5, FLOOR2 - 2, lz - 2, A - 2, FLOOR2 + 2, lz + 2, PAL.redCopper, MAT_METAL);
  }
  g.box(A - 12, FLOOR1, 90, A - 1, FLOOR1 + 12, D - 8, PAL.walnutFloor);
  g.box(A - 11, FLOOR1 + 12, 92, A - 2, FLOOR1 + 14, D - 10, PAL.darkIron, MAT_METAL);
  for (let dx = 0; dx <= 12; dx += 1) {
    const cy = FLOOR2 - 6 - Math.floor(dx / 2);
    g.box(A - dx, cy, 88, A - dx, cy + 1, D - 6, PAL.verdigrisRoof);
  }
  addIndustrialWindowX(g, C + 16, C + 30, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);
  addIndustrialWindowX(g, D - 30, D - 16, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);
  addIndustrialWindowX(g, C + 16, C + 30, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);
  addIndustrialWindowX(g, D - 30, D - 16, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);

  // =========================================================================
  // 7. WALKABLE INTERIOR: INCLINED BLUEPRINT DRAFTING TABLES & SOLID STAIRCASE
  // =========================================================================
  drawDraftingTable(g, A + 18, FLOOR1, C + 26);
  drawDraftingTable(g, A + 50, FLOOR1, C + 26);
  drawDraftingTable(g, A + 18, FLOOR1, C + 54);
  drawDraftingTable(g, A + 50, FLOOR1, C + 54);

  // Solid 15-Step Iron-and-Walnut Staircase (East-South interior bay, FLOOR1 -> FLOOR2)
  const stX0 = B - 22;
  const stX1 = B - 8;
  g.clear(stX0 - 1, FLOOR2 - 1, C + 44, stX1 + 1, FLOOR2 + 2, D - 10);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = D - 14 - i * 2;
    g.box(stX0, FLOOR1, sz0, stX1, sy, sz0 + 1, PAL.darkIron, MAT_METAL);
    g.box(stX0, sy, sz0, stX1, sy, sz0 + 1, PAL.walnutFloor);
  }
  // 2F Blueprint Archive Scroll Rack & Rail-Mounted Warm Drafting Lamps
  g.box(A + 10, FLOOR2 + 1, C + 10, A + 36, FLOOR2 + 18, C + 18, PAL.walnutFloor);
  g.box(A + 12, FLOOR2 + 6, C + 11, A + 34, FLOOR2 + 14, C + 17, PAL.blueprintPaper);
  for (const lx of [MID_X - 24, MID_X + 24]) {
    g.box(lx, PLATE - 10, Math.floor((C + D) / 2), lx, PLATE - 2, Math.floor((C + D) / 2), PAL.darkIron, MAT_METAL);
    g.box(lx - 2, PLATE - 13, Math.floor((C + D) / 2) - 2, lx + 2, PLATE - 10, Math.floor((C + D) / 2) + 2, PAL.lanternGlow, MAT_LAMP);
  }

  return { g, glassPanes, clothParts };
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'drafting_hall_blueprint_rinse_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 120,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rinse_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.3125, y: 0.625, z: 2.1875 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.3125,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_drafting_hall_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'engineering_drafting_hall',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'drafting_hall_station',
      kind: 'station',
      domain: 'engineering_drafting',
      socket: 'south_drafting_hall_entrance',
      at: Object.freeze([0, 0.25, 2.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.94,8.94,8.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-0.5,0.25,-0.25],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_drafting_floor_1f","floorId":1,"floorY":0.25,"ceiling":2.875,"kind":"drafting_hall","x":-0.5,"z":-0.25,"hx":3.625,"hz":2.5}],"connectors":[],"targets":[{"id":"target_drafting_1f","kind":"drafting","at":[-0.5,0.25,-0.25]}],"parts":[{"id":"finish_trim","roomId":"main_drafting_floor_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_drafting_floor_1f","floorId":1,"floorY":0.25,"ceiling":2.875,"kind":"drafting_hall","x":-2.1575,"z":-0.25,"hx":1.9675,"hz":2.5},{"roomId":"main_drafting_floor_1f_alcove","floorId":1,"floorY":0.25,"ceiling":2.875,"kind":"alcove","x":1.5925,"z":-0.25,"hx":1.5325,"hz":2.5}],"connectors":[{"id":"door_alt_main_drafting_floor_1f_alcove","kind":"doorway","from":"main_drafting_floor_1f","to":"main_drafting_floor_1f_alcove","points":[[-0.977,0.25,-0.25],[0.673,0.25,-0.25]]}],"targets":[{"id":"target_drafting_1f","kind":"drafting","at":[-2.1575,0.25,-0.25]},{"id":"main_drafting_floor_1f_alcove_target","kind":"room","at":[1.5925,0.25,-0.25]}],"parts":[{"id":"finish_trim","roomId":"main_drafting_floor_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildSkylightTrussDraftingHallVoxels();
  ctx.inspectGrid?.(g, 'root');
  const h = finish(id, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = +(h.bounds.min.y + ORIGIN_Y).toFixed(4);
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = KINETIC_METADATA;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
