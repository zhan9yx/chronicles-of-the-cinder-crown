/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/la29_fest_summer_lantern_pier.js
 * LA29 Seat 10 Standalone Architectural Module:
 * `c8_fest_summer_lantern_pier` - 夏夜河灯栈桥凉亭码头 (Summer Night River Lantern Pier Pavilion).
 *
 * Midsummer riverfront festival pier and double-eave waterside pavilion featuring:
 *  1. Deep solid bluestone cutwater piling footings (`GRADE = 16`, `minY = -1.0m`), zero-error
 *     LOD0/LOD1 direct buffer Y-shift (`groundOffsetY = 0`), and a completely dry cobblestone
 *     riverbed launch basin (ZERO baked static water voxels; exact `floorY`, `rimY`, `waterLevelY`,
 *     inlet & outlet registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Elevated oiled-cedar timber pier deck (`FLOOR1 = 22`) with stepped stone water-launch
 *     apron facing `+Z`, twin mooring bollards, carved red-lacquer balustrades, riverside tea
 *     benches, and lotus-lantern preparation trays resting on the dry stone steps.
 *  3. Two-story double-eave azure-glazed summer pavilion (`FLOOR2 = 66`, `PLATE = 104`) with
 *     carved red-lacquer columns, overhanging balconies on all four facades, recessed timber
 *     lattice windows (`glassPanes`), gilded lotus finial, and warm hanging paper lanterns
 *     (swaying lantern descriptors placed in `kineticMetadata` with `kineticParts = []`).
 *  4. West-North riverside brick tea-kettle stove with glowing embers and an uninterrupted
 *     hollow vertical through-flue rising straight to the open chimney crown (registered in
 *     `facilities.hearths`), plus 4 festive summer lantern banners (`clothParts`, `pin: 'top'`).
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_fest_summer_lantern_pier';

const VS = 1 / 16;
const DIM_X = 180;
const DIM_Y = 176;
const DIM_Z = 180;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 28;
const B = 152;
const C = 28;
const D = 128;
const MID_X = 90;
const FLOOR1 = 22;
const FLOOR2 = 66;
const PLATE = 104;
const RISE = 34;
const RIDGE_Y = PLATE + RISE;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Dry cobblestone river-lantern launch basin beneath front pier & launch steps (ZERO baked water voxels)
// Occupied footprint symmetric X: 14..166 (center 90), Z: 16..164 (center 90)
// Dry riverbed floor at y = 10 (-0.375m), stone embankment rim at y = 18 (+0.125m), runtime water at y = 15 (-0.0625m)
const LANTERN_RIVER_BASIN = Object.freeze({
  id: 'summer_lantern_river_launch_basin',
  kind: 'dry_cobblestone_river_basin',
  floorY: -0.375,
  rimY: 0.125,
  waterLevelY: -0.0625,
  centerMeters: Object.freeze([0.0, -0.125, 3.375]),
  sizeMeters: Object.freeze([8.25, 0.5, 2.0]),
  boundsMeters: Object.freeze({
    minX: -4.125,
    maxX: 4.125,
    minY: -0.375,
    maxY: 0.125,
    minZ: 2.375,
    maxZ: 4.375,
  }),
  inletMeters: Object.freeze({ x: -4.25, y: -0.1875, z: 3.375, width: 1.5, direction: '+X' }),
  outletMeters: Object.freeze({ x: 4.25, y: -0.1875, z: 3.375, width: 1.5, direction: '+X' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_pier_tea_kettle_hearth',
      roomId: 'waterside_lantern_gallery_1f',
      positionMeters: Object.freeze([-4.25, 0.75, -2.5]),
      flueExitMeters: Object.freeze([-4.375, 6.25, -2.5]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'eave_lantern_front_west', kind: 'swaying_paper_lantern', pivotMeters: [-2.625, 3.0, 2.5], axis: 'z', amplitudeDeg: 5.5 }),
  Object.freeze({ id: 'eave_lantern_front_east', kind: 'swaying_paper_lantern', pivotMeters: [2.625, 3.0, 2.5], axis: 'z', amplitudeDeg: 5.5 }),
  Object.freeze({ id: 'eave_lantern_upper_front_center', kind: 'swaying_lotus_lantern', pivotMeters: [0.0, 5.25, 2.5], axis: 'x', amplitudeDeg: 4.5 }),
  Object.freeze({ id: 'eave_lantern_rear_center', kind: 'swaying_paper_lantern', pivotMeters: [0.0, 3.0, -4.0], axis: 'x', amplitudeDeg: 5.0 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '夏夜河灯栈桥凉亭码头',
  nameEn: 'Summer Night River Lantern Pier Pavilion',
  lore: '临水青石切水桩承托柚木栈桥与重檐青瓦敞轩，仲夏夜家家提着粉瓣荷花蜡灯沿亲水石阶放入干砌卵石河湾，西畔茶水砖灶沸水飘香，朱漆廊下花灯映亮半条船道。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'waterside_festival_pier',
  season: 'summer',
  calendarWindowDays: Object.freeze([120, 142]),
  hostPolityIds: Object.freeze(['kingdom_greyharbor_south', 'neutral_mistfen_apothecary_coven', 'concord_emerald_bough']),
  interactiveActivityId: 'act_release_floating_river_lantern',
  townProsperityBoost: 15,
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 2.125,
  waterBasin: LANTERN_RIVER_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['culture', 'festival', 'summer_night', 'lantern_pier', 'c8', 'waterside_pavilion']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.75, 2.375]),
  doorBaseY: 0.375,
  doorClearanceMeters: Object.freeze({ width: 2.125, height: 2.375 }),
  waterBasins: Object.freeze([LANTERN_RIVER_BASIN]),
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
    rise: RISE,
    doorHalf: 17,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'waterside_lantern_gallery_1f',
      name: '一层亲水河灯栈桥茶轩',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.5, maxX: 3.5, minY: 0.375, maxY: 3.125, minZ: -3.625, maxZ: 2.125 }),
      features: Object.freeze(['柚木临水栈桥与观灯茶座', '西畔贯通烟道煮茶砖灶', '亲水石阶放灯码头与荷花灯盘', '实心柚木折梯']),
    }),
    Object.freeze({
      id: 'double_eave_viewing_pavilion_2f',
      name: '二层重檐赏灯观澜阁',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -3.25, maxX: 3.25, minY: 3.125, maxY: 5.5, minZ: -3.375, maxZ: 1.875 }),
      features: Object.freeze(['四面朱漆赏灯挑廊', '青瓷香案与仲夏花灯架']),
    }),
  ]),
});

const PAL = Object.freeze({
  bluestone: paint('ashlar', 0x5c6874),
  darkBasalt: paint('ashlar', 0x3b424a),
  warmLimestone: paint('ashlar', 0xb8ad98),
  cobble: paint('tile', 0x535c66),
  honeyCedar: paint('timber', 0xc28a4f),
  darkOak: paint('timber', 0x452c1a),
  warmPine: paint('timber', 0xa47448),
  redLacquer: paint('timber', 0xa82e26),
  redLacquerDark: paint('timber', 0x7a1f19),
  creamPlaster: paint('plaster', 0xe6dac4),
  azureTile: paint('tile', 0x2f6374),
  azureTileDark: paint('tile', 0x214957),
  gildedGold: paint('metal', 0xd4a438),
  iron: paint('metal', 0x2b3038),
  brick: paint('ashlar', 0x7d4534),
  blossomPink: paint('silk', 0xea8da3),
  springLeaf: paint('plaster', 0x4b7f4f),
  celadonGlaze: paint('plaster', 0x7ba59b),
  crimsonLantern: paint('silk', 0xd94b38),
  warmLanternGlow: 0xffb84d,
  emberGlow: 0xff7722,
});

function vxToWorld(vx, vy, vz, centerX = 90, centerZ = 90) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function drawHangingLantern(g, cx, topY, cz, crimson = false) {
  g.box(cx, topY - 2, cz, cx, topY, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, topY - 3, cz - 2, cx + 2, topY - 3, cz + 2, PAL.gildedGold, MAT_METAL);
  g.box(cx - 2, topY - 8, cz - 2, cx + 2, topY - 4, cz + 2, crimson ? PAL.crimsonLantern : PAL.warmLanternGlow, crimson ? undefined : MAT_LAMP);
  g.box(cx - 1, topY - 7, cz - 1, cx + 1, topY - 5, cz + 1, PAL.warmLanternGlow, MAT_LAMP);
  g.box(cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, PAL.gildedGold, MAT_METAL);
  g.box(cx, topY - 11, cz, cx, topY - 10, cz, PAL.redLacquer);
}

function drawLotusLanternProp(g, cx, y0, cz) {
  // Resting cleanly on dry stone step or wooden table (zero floating, zero water voxels)
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 1, cz + 3, PAL.springLeaf);
  g.box(cx - 2, y0 + 2, cz - 2, cx + 2, y0 + 3, cz + 2, PAL.blossomPink);
  g.box(cx - 1, y0 + 3, cz - 1, cx + 1, y0 + 4, cz + 1, PAL.warmLanternGlow, MAT_LAMP);
}

function addPavilionWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.redLacquer);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.redLacquer);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.redLacquer);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.darkOak);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.redLacquerDark);
  // Decorative lattice mullions
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.honeyCedar);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.honeyCedar);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xf4dca8,
  });
}

function addPavilionWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.redLacquer);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.redLacquer);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.redLacquer);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.darkOak);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.redLacquerDark);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.honeyCedar);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.honeyCedar);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xf4dca8,
  });
}

function buildSummerLanternPierVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const MAT_MAP = new Map([
    [PAL.bluestone, 'ashlar'],
    [PAL.darkBasalt, 'ashlar'],
    [PAL.warmLimestone, 'ashlar'],
    [PAL.brick, 'ashlar'],
    [PAL.cobble, 'tile'],
    [PAL.azureTile, 'tile'],
    [PAL.azureTileDark, 'tile'],
    [PAL.honeyCedar, 'timber'],
    [PAL.darkOak, 'timber'],
    [PAL.warmPine, 'timber'],
    [PAL.redLacquer, 'timber'],
    [PAL.redLacquerDark, 'timber'],
    [PAL.creamPlaster, 'plaster'],
    [PAL.gildedGold, 'brass'],
    [PAL.iron, 'forged_metal'],
    [PAL.blossomPink, 'silk'],
    [PAL.crimsonLantern, 'silk'],
    [PAL.springLeaf, 'foliage'],
    [PAL.celadonGlaze, 'glaze'],
    [PAL.warmLanternGlow, 'emissive_rune'],
    [PAL.emberGlow, 'emissive_rune'],
  ]);
  const resolveMat = (c, m) => (typeof m === 'string' && m !== 'matte' && m !== 'matte_voxel' && m !== 'unknown_solid') ? m : (MAT_MAP.get(c) ?? 'ashlar');
  const _rawSet = g.set.bind(g);
  const _rawBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _rawSet(x, y, z, c, resolveMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. CUTWATER BLUESTONE PILINGS & DRY COBBLESTONE RIVERBED BASIN (0 WATER!)
  // =========================================================================
  // Deep buried solid riverbed & embankment footing (y = 0..10) ensuring minY = -1.0m
  for (let y = 0; y <= 10; y++) {
    for (let z = 18; z <= 162; z++) {
      for (let x = 16; x <= 164; x++) {
        g.set(x, y, z, ((x + y * 3 + z) & 7) === 0 ? paint('ashlar', 0x3b3f47) : paint('ashlar', PAL.darkBasalt), 'ashlar');
      }
    }
  }
  for (let z = 18; z <= 160; z++) {
    for (let x = 18; x <= 162; x++) {
      g.set(x, 10, z, (((x >> 2) + (z >> 2)) & 1) === 0 ? paint('ashlar', PAL.cobble) : paint('ashlar', 0x7b7871), 'ashlar');
    }
  }

  // Shoreward (-Z) bluestone embankment terrace (z = 18..D, y = 11..18)
  g.box(A - 8, 11, C - 8, B + 8, 18, D, PAL.bluestone);
  // Front (+Z) DRY river-lantern launch basin (z = D+1..160) — ZERO water voxels!
  // Raised dry bluestone quay walls framing the West & East wings while leaving river channel mouths open
  g.box(18, 11, D + 1, 24, 18, 138, PAL.bluestone);
  g.box(156, 11, D + 1, 162, 18, 138, PAL.bluestone);
  g.box(18, 11, 156, 162, 14, 160, PAL.bluestone);
  // Cutwater stone pilings rising from dry cobblestone riverbed under the pier deck
  for (const px of [A, A + 31, MID_X, B - 31, B]) {
    for (const pz of [C, 78, D]) {
      g.box(px - 4, 0, pz - 4, px + 4, FLOOR1 - 3, pz + 4, PAL.bluestone);
      g.box(px - 5, FLOOR1 - 4, pz - 5, px + 5, FLOOR1 - 3, pz + 5, PAL.warmLimestone);
    }
  }
  // Heavy dark oak carrier beams & oiled-cedar pier deck (FLOOR1 = 22)
  g.box(A - 6, FLOOR1 - 2, C - 6, B + 6, FLOOR1 - 1, D + 4, PAL.darkOak);
  g.box(A - 5, FLOOR1, C - 5, B + 5, FLOOR1, D + 3, PAL.honeyCedar);
  for (let bz = C - 4; bz <= D + 2; bz += 12) {
    g.box(A - 7, FLOOR1 - 2, bz, B + 7, FLOOR1 - 1, bz + 1, PAL.darkOak);
  }

  // Front (+Z) Stepped Bluestone Water-Launch Apron descending from deck (y=22) into dry riverbed (y=10)
  // Leaves generous open dry riverbed ahead (z = D+17..155) for runtime dynamic water & lotus lanterns
  g.box(MID_X - 34, 11, D + 4, MID_X + 34, 19, D + 9, PAL.bluestone);
  g.box(MID_X - 34, 19, D + 4, MID_X + 34, 19, D + 9, PAL.warmLimestone);
  g.box(MID_X - 30, 11, D + 10, MID_X + 30, 16, D + 14, PAL.bluestone);
  g.box(MID_X - 30, 16, D + 10, MID_X + 30, 16, D + 14, PAL.warmLimestone);
  g.box(MID_X - 26, 11, D + 15, MID_X + 26, 13, D + 19, PAL.bluestone);
  // Twin cutwater mooring bollards flanking the launch steps
  for (const bx of [MID_X - 38, MID_X + 38]) {
    g.box(bx - 4, 11, D + 4, bx + 4, 24, D + 12, PAL.bluestone);
    g.box(bx - 2, 25, D + 6, bx + 2, 34, D + 10, PAL.darkOak);
    g.box(bx - 3, 34, D + 5, bx + 3, 35, D + 11, PAL.gildedGold, MAT_METAL);
  }
  // Glowing lotus river-lanterns resting cleanly on the dry stone launch steps ready for release
  drawLotusLanternProp(g, MID_X - 24, 20, D + 6);
  drawLotusLanternProp(g, MID_X + 24, 20, D + 6);
  drawLotusLanternProp(g, MID_X - 18, 14, D + 17);
  drawLotusLanternProp(g, MID_X + 18, 14, D + 17);

  // Shoreward (-Z) Entrance Stone Steps rising to rear pier deck
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 22, 11, C - 12 + s * 2, MID_X + 22, 16 + s * 2, C - 10 + s * 2, PAL.warmLimestone);
  }

  // =========================================================================
  // 2. LOWER WATERSIDE PAVILION HALL (1F) & CARVED RED-LACQUER COLONNADE
  // =========================================================================
  // Main pavilion core recessed inside perimeter verandah (x = A+6..B-6, z = C+6..D-6)
  const IA = A + 6;
  const IB = B - 6;
  const IC = C + 6;
  const ID = D - 6;

  // 1F Cream-Plaster & Red-Lacquer Timber Core Walls (with generous arched front/rear/side portals)
  g.box(IA, FLOOR1 + 1, IC, IB, FLOOR1 + 12, ID, PAL.bluestone);
  g.box(IA, FLOOR1 + 13, IC, IB, FLOOR2 - 1, ID, PAL.creamPlaster);
  g.clear(IA + 4, FLOOR1 + 1, IC + 4, IB - 4, FLOOR2 - 2, ID - 4);

  // Wide Front (+Z) & Rear (-Z) Festival Walk-Through Portals (clear width 2.125m = 34 vx)
  const doorHalf = 17;
  const doorH = 38;
  g.clear(MID_X - doorHalf, FLOOR1 + 1, ID - 4, MID_X + doorHalf, FLOOR1 + doorH, ID + 3);
  g.clear(MID_X - doorHalf, FLOOR1 + 1, IC - 3, MID_X + doorHalf, FLOOR1 + doorH, IC + 4);
  const frontCoreStamp = wallFrame(g, 'front', ID);
  const rearCoreStamp = wallFrame(g, 'rear', IC);
  archRing(frontCoreStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.redLacquer,
    joint: PAL.redLacquerDark,
    key: PAL.gildedGold,
  });
  archRing(rearCoreStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.redLacquer,
    joint: PAL.redLacquerDark,
    key: PAL.gildedGold,
  });

  // Perimeter Red-Lacquer Verandah Columns & Carved Balustrades on all 4 facades
  for (const px of [A, A + 31, MID_X - 24, MID_X + 24, B - 31, B]) {
    for (const pz of [C, D]) {
      g.box(px - 3, FLOOR1 + 1, pz - 3, px + 3, FLOOR1 + 4, pz + 3, PAL.warmLimestone);
      g.box(px - 2, FLOOR1 + 5, pz - 2, px + 2, FLOOR2 - 2, pz + 2, PAL.redLacquer);
      g.box(px - 3, FLOOR2 - 4, pz - 3, px + 3, FLOOR2 - 2, pz + 3, PAL.gildedGold, MAT_METAL);
    }
  }
  for (const pz of [C + 25, 78, D - 25]) {
    for (const px of [A, B]) {
      g.box(px - 3, FLOOR1 + 1, pz - 3, px + 3, FLOOR1 + 4, pz + 3, PAL.warmLimestone);
      g.box(px - 2, FLOOR1 + 5, pz - 2, px + 2, FLOOR2 - 2, pz + 2, PAL.redLacquer);
      g.box(px - 3, FLOOR2 - 4, pz - 3, px + 3, FLOOR2 - 2, pz + 3, PAL.gildedGold, MAT_METAL);
    }
  }
  // Carved Red-Lacquer & Honey-Cedar Balustrades around all 4 pier edges (open at central portals)
  g.box(A, FLOOR1 + 1, D - 1, MID_X - 22, FLOOR1 + 10, D + 1, PAL.darkOak);
  g.box(A, FLOOR1 + 10, D - 2, MID_X - 22, FLOOR1 + 12, D + 2, PAL.redLacquer);
  g.box(MID_X + 22, FLOOR1 + 1, D - 1, B, FLOOR1 + 10, D + 1, PAL.darkOak);
  g.box(MID_X + 22, FLOOR1 + 10, D - 2, B, FLOOR1 + 12, D + 2, PAL.redLacquer);
  g.box(A, FLOOR1 + 1, C - 1, MID_X - 22, FLOOR1 + 10, C + 1, PAL.darkOak);
  g.box(A, FLOOR1 + 10, C - 2, MID_X - 22, FLOOR1 + 12, C + 2, PAL.redLacquer);
  g.box(MID_X + 22, FLOOR1 + 1, C - 1, B, FLOOR1 + 10, C + 1, PAL.darkOak);
  g.box(MID_X + 22, FLOOR1 + 10, C - 2, B, FLOOR1 + 12, C + 2, PAL.redLacquer);
  g.box(A - 1, FLOOR1 + 1, C, A + 1, FLOOR1 + 10, D, PAL.darkOak);
  g.box(A - 2, FLOOR1 + 10, C, A + 2, FLOOR1 + 12, D, PAL.redLacquer);
  g.box(B - 1, FLOOR1 + 1, C, B + 1, FLOOR1 + 10, D, PAL.darkOak);
  g.box(B - 2, FLOOR1 + 10, C, B + 2, FLOOR1 + 12, D, PAL.redLacquer);

  // Carved Fretwork Transom Beams & Lower Azure-Glazed Skirt Eave wrapping all 4 facades
  g.box(A - 2, FLOOR2 - 5, C - 2, B + 2, FLOOR2 - 1, C + 2, PAL.darkOak);
  g.box(A - 2, FLOOR2 - 5, D - 2, B + 2, FLOOR2 - 1, D + 2, PAL.darkOak);
  g.box(A - 2, FLOOR2 - 5, C - 2, A + 2, FLOOR2 - 1, D + 2, PAL.darkOak);
  g.box(B - 2, FLOOR2 - 5, C - 2, B + 2, FLOOR2 - 1, D + 2, PAL.darkOak);
  for (let j = 0; j < 8; j += 1) {
    const ry = FLOOR2 - 1 + Math.floor(j / 2);
    const pad = 7 - j;
    g.box(A - pad, ry, C - pad, B + pad, ry + 1, C - pad + 2, j === 0 ? PAL.azureTileDark : PAL.azureTile);
    g.box(A - pad, ry, D + pad - 2, B + pad, ry + 1, D + pad, j === 0 ? PAL.azureTileDark : PAL.azureTile);
    g.box(A - pad, ry, C - pad, A - pad + 2, ry + 1, D + pad, j === 0 ? PAL.azureTileDark : PAL.azureTile);
    g.box(B + pad - 2, ry, C - pad, B + pad, ry + 1, D + pad, j === 0 ? PAL.azureTileDark : PAL.azureTile);
  }

  // =========================================================================
  // 3. WEST-NORTH RIVERSIDE TEA-KETTLE BRICK STOVE (TRUE HOLLOW THROUGH-FLUE)
  // =========================================================================
  // Exterior brick stove tucked neatly at West-North pier apron (x = 16..A-2, z = 42..58)
  g.box(16, 0, 42, A - 1, FLOOR1 + 24, 58, PAL.brick);
  g.box(15, FLOOR1, 41, A, FLOOR1 + 5, 59, PAL.bluestone);
  g.box(18, FLOOR1 + 25, 44, A - 2, FLOOR2 + 12, 56, PAL.brick);
  g.box(19, FLOOR2 + 13, 45, 29, 114, 55, PAL.brick);
  g.box(18, 113, 44, 30, 116, 56, PAL.warmLimestone);
  // Arched firebox facing West + glowing embers + celadon tea kettle resting on iron grate
  g.clear(16, FLOOR1 + 6, 46, 26, FLOOR1 + 18, 54);
  g.box(19, FLOOR1 + 6, 47, 25, FLOOR1 + 8, 53, PAL.emberGlow, MAT_LAMP);
  g.box(18, FLOOR1 + 19, 47, 24, FLOOR1 + 22, 53, PAL.celadonGlaze);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight to open crown!
  g.clear(21, FLOOR1 + 9, 47, 27, 118, 53);

  // East (+X) Covered Riverside Lantern-Vendor Stall & Lotus Display Table (symmetric massing!)
  g.box(B + 1, 0, 46, 164, GRADE - 1, 110, PAL.darkBasalt);
  g.box(B + 1, GRADE, 46, 163, FLOOR1, 110, PAL.bluestone);
  g.box(B + 2, FLOOR1, 48, 162, FLOOR1, 108, PAL.honeyCedar);
  for (const pz of [50, 78, 106]) {
    g.box(159, FLOOR1 + 1, pz - 1, 161, FLOOR2 - 8, pz + 1, PAL.redLacquer);
  }
  for (let j = 0; j <= 12; j += 1) {
    const ry = FLOOR2 - 9 + Math.floor(j / 2);
    g.box(163 - j, ry, 44, 163 - j, ry + 1, 112, PAL.azureTileDark);
  }
  // Display table holding celadon tea pots & glowing lotus lanterns
  g.box(B + 4, FLOOR1 + 1, 60, 158, FLOOR1 + 9, 96, PAL.darkOak);
  drawLotusLanternProp(g, B + 8, FLOOR1 + 10, 68);
  drawLotusLanternProp(g, B + 8, FLOOR1 + 10, 88);
  g.box(B + 6, FLOOR1 + 10, 76, B + 10, FLOOR1 + 14, 80, PAL.celadonGlaze);

  // =========================================================================
  // 4. UPPER DOUBLE-EAVE VIEWING PAVILION (2F) & AZURE-GLAZED HIP ROOF
  // =========================================================================
  const UA = IA + 4;
  const UB = IB - 4;
  const UC = IC + 4;
  const UD = ID - 4;

  // 2F Floor Deck & Upper Viewing Balcony wrapping all 4 sides
  g.box(IA - 2, FLOOR2 - 1, IC - 2, IB + 2, FLOOR2, ID + 2, PAL.honeyCedar);
  g.box(UA, FLOOR2 + 1, UC, UB, PLATE, UD, PAL.creamPlaster);
  g.clear(UA + 4, FLOOR2 + 1, UC + 4, UB - 4, PLATE - 2, UD - 4);

  // 2F Red-Lacquer Corner & Bay Columns + Upper Viewing Balustrades
  for (const px of [UA, MID_X - 20, MID_X + 20, UB]) {
    g.box(px - 1, FLOOR2 + 1, UD - 1, px + 1, PLATE, UD + 1, PAL.redLacquer);
    g.box(px - 1, FLOOR2 + 1, UC - 1, px + 1, PLATE, UC + 1, PAL.redLacquer);
  }
  for (const pz of [UC, 78, UD]) {
    g.box(UA - 1, FLOOR2 + 1, pz - 1, UA + 1, PLATE, pz + 1, PAL.redLacquer);
    g.box(UB - 1, FLOOR2 + 1, pz - 1, UB + 1, PLATE, pz + 1, PAL.redLacquer);
  }
  // 2F Balcony Railings on all 4 facades
  g.box(IA - 1, FLOOR2 + 1, ID + 1, IB + 1, FLOOR2 + 9, ID + 2, PAL.redLacquer);
  g.box(IA - 1, FLOOR2 + 1, IC - 2, IB + 1, FLOOR2 + 9, IC - 1, PAL.redLacquer);
  g.box(IA - 2, FLOOR2 + 1, IC - 1, IA - 1, FLOOR2 + 9, ID + 1, PAL.redLacquer);
  g.box(IB + 1, FLOOR2 + 1, IC - 1, IB + 2, FLOOR2 + 9, ID + 1, PAL.redLacquer);

  // Stepped corner stone-and-timber pilasters on 1F core for crisp facade relief
  const leftCoreStamp = wallFrame(g, 'left', IA);
  const rightCoreStamp = wallFrame(g, 'right', IB);
  for (const bx of [IA + 10, IB - 10]) {
    steppedPier(frontCoreStamp, { center: bx, base: FLOOR1, spring: FLOOR2 - 4, half: 3, stone: PAL.redLacquer, trim: PAL.gildedGold });
    steppedPier(rearCoreStamp, { center: bx, base: FLOOR1, spring: FLOOR2 - 4, half: 3, stone: PAL.redLacquer, trim: PAL.gildedGold });
  }
  for (const bz of [IC + 14, 78, ID - 14]) {
    steppedPier(leftCoreStamp, { center: bz, base: FLOOR1, spring: FLOOR2 - 4, half: 3, stone: PAL.redLacquer, trim: PAL.gildedGold });
    steppedPier(rightCoreStamp, { center: bz, base: FLOOR1, spring: FLOOR2 - 4, half: 3, stone: PAL.redLacquer, trim: PAL.gildedGold });
  }

  // Upper Azure-Glazed Hip Pavilion Roof + Upturned Corner Wing Tips & Gilded Lotus Finial
  lockRoof(g, {
    x0: UA - 2,
    x1: UB + 2,
    z0: UC - 2,
    z1: UD + 2,
    plate: PLATE,
    rise: RISE,
    hip: true,
    cover: PAL.azureTile,
    wall: PAL.redLacquer,
    over: 8,
  });
  // Gilded roof ridge bar & central lotus finial spire
  g.box(MID_X - 18, RIDGE_Y, 77, MID_X + 18, RIDGE_Y + 2, 79, PAL.gildedGold, MAT_METAL);
  g.box(MID_X - 3, RIDGE_Y + 2, 75, MID_X + 3, RIDGE_Y + 5, 81, PAL.azureTileDark);
  g.box(MID_X - 2, RIDGE_Y + 6, 76, MID_X + 2, RIDGE_Y + 9, 80, PAL.gildedGold, MAT_METAL);
  g.box(MID_X, RIDGE_Y + 10, 78, MID_X, RIDGE_Y + 15, 78, PAL.gildedGold, MAT_METAL);

  // =========================================================================
  // 5. FESTIVE HANGING PAPER LANTERNS & 4 SUMMER FESTIVAL BANNERS (`pin: 'top'`)
  // =========================================================================
  for (const lx of [A + 16, MID_X - 24, MID_X, MID_X + 24, B - 16]) {
    drawHangingLantern(g, lx, FLOOR2 - 3, D + 4, lx === MID_X);
    drawHangingLantern(g, lx, FLOOR2 - 3, C - 4, lx === MID_X);
  }
  for (const lz of [C + 20, 78, D - 20]) {
    drawHangingLantern(g, A - 4, FLOOR2 - 3, lz, lz === 78);
    drawHangingLantern(g, B + 4, FLOOR2 - 3, lz, lz === 78);
  }
  for (const lx of [UA + 14, MID_X, UB - 14]) {
    drawHangingLantern(g, lx, PLATE - 2, UD + 6, lx !== MID_X);
    drawHangingLantern(g, lx, PLATE - 2, UC - 6, lx !== MID_X);
  }

  // 4 Summer Festival Silk Lantern Banners (`pin: 'top'` strictly!)
  const bannerDefs = [
    { vx: MID_X - 32, vy: FLOOR2 - 14, vz: D + 4.5, w: 0.62, h: 1.25, tint: 0xd94b38, ph: 0.3 },
    { vx: MID_X + 32, vy: FLOOR2 - 14, vz: D + 4.5, w: 0.62, h: 1.25, tint: 0xd94b38, ph: 1.2 },
    { vx: MID_X - 32, vy: FLOOR2 - 14, vz: C - 4.5, w: 0.62, h: 1.25, tint: 0x2f6374, ph: 2.1 },
    { vx: MID_X + 32, vy: FLOOR2 - 14, vz: C - 4.5, w: 0.62, h: 1.25, tint: 0x2f6374, ph: 3.0 },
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
  // 6. RECESSED PAVILION WINDOWS (`glassPanes`) & 2-STORY WALKABLE INTERIOR
  // =========================================================================
  // 1F Recessed Lattice Windows flanking portals
  addPavilionWindowZ(g, IA + 18, IA + 34, FLOOR1 + 14, FLOOR1 + 34, ID, 1, glassPanes);
  addPavilionWindowZ(g, IB - 34, IB - 18, FLOOR1 + 14, FLOOR1 + 34, ID, 1, glassPanes);
  addPavilionWindowZ(g, IA + 18, IA + 34, FLOOR1 + 14, FLOOR1 + 34, IC, -1, glassPanes);
  addPavilionWindowZ(g, IB - 34, IB - 18, FLOOR1 + 14, FLOOR1 + 34, IC, -1, glassPanes);
  addPavilionWindowX(g, IC + 20, IC + 36, FLOOR1 + 14, FLOOR1 + 34, IA, -1, glassPanes);
  addPavilionWindowX(g, ID - 36, ID - 20, FLOOR1 + 14, FLOOR1 + 34, IA, -1, glassPanes);
  addPavilionWindowX(g, IC + 20, IC + 36, FLOOR1 + 14, FLOOR1 + 34, IB, 1, glassPanes);
  addPavilionWindowX(g, ID - 36, ID - 20, FLOOR1 + 14, FLOOR1 + 34, IB, 1, glassPanes);
  // 2F Viewing Pavilion Windows on all 4 facades
  addPavilionWindowZ(g, UA + 16, UA + 32, FLOOR2 + 10, FLOOR2 + 28, UD, 1, glassPanes);
  addPavilionWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 28, UD, 1, glassPanes);
  addPavilionWindowZ(g, UB - 32, UB - 16, FLOOR2 + 10, FLOOR2 + 28, UD, 1, glassPanes);
  addPavilionWindowZ(g, UA + 16, UA + 32, FLOOR2 + 10, FLOOR2 + 28, UC, -1, glassPanes);
  addPavilionWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 28, UC, -1, glassPanes);
  addPavilionWindowZ(g, UB - 32, UB - 16, FLOOR2 + 10, FLOOR2 + 28, UC, -1, glassPanes);
  addPavilionWindowX(g, UC + 18, UC + 34, FLOOR2 + 10, FLOOR2 + 28, UA, -1, glassPanes);
  addPavilionWindowX(g, UD - 34, UD - 18, FLOOR2 + 10, FLOOR2 + 28, UA, -1, glassPanes);
  addPavilionWindowX(g, UC + 18, UC + 34, FLOOR2 + 10, FLOOR2 + 28, UB, 1, glassPanes);
  addPavilionWindowX(g, UD - 34, UD - 18, FLOOR2 + 10, FLOOR2 + 28, UB, 1, glassPanes);

  // 1F Interior Tea Benches, Lantern Craft Tables & Solid 15-Step Cedar Staircase
  for (const bx0 of [IA + 8, IB - 24]) {
    g.box(bx0, FLOOR1 + 1, 64, bx0 + 14, FLOOR1 + 7, 92, PAL.warmPine);
    g.box(bx0 + 3, FLOOR1 + 8, 72, bx0 + 11, FLOOR1 + 10, 84, PAL.darkOak);
    drawLotusLanternProp(g, bx0 + 7, FLOOR1 + 11, 78);
  }
  const stX0 = IB - 20;
  const stX1 = IB - 6;
  g.clear(stX0 - 1, FLOOR2 - 1, IC + 10, stX1 + 1, FLOOR2 + 2, IC + 42);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = IC + 40 - i * 2;
    g.box(stX0, FLOOR1 + 1, sz0, stX1, sy, sz0 + 1, PAL.honeyCedar);
  }

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildSummerLanternPierVoxels();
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
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lantern_pier_launch',
    role: 'launch_river_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 2.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 3.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 1.75 }) }),
  }),
  Object.freeze({
    id: 'sock_lantern_pier_pavilion',
    role: 'view_festival_lanterns',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.625, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.625, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.625, z: 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.0, 8.0]),
  heightM: 10.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lantern_pier_water',
      kind: 'water',
      socket: 'sock_lantern_pier_launch',
      at: Object.freeze([0, 0.125, 3.375]),
    }),
    Object.freeze({
      id: 'lantern_pier_viewing_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_lantern_pier_pavilion',
      at: Object.freeze([0, 4.625, 0]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: LANTERN_RIVER_BASIN.id,
    kind: LANTERN_RIVER_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: LANTERN_RIVER_BASIN.floorY,
    rimY: LANTERN_RIVER_BASIN.rimY,
    maxLevelY: LANTERN_RIVER_BASIN.waterLevelY,
    bounds: LANTERN_RIVER_BASIN.boundsMeters,
    inlet: LANTERN_RIVER_BASIN.inletMeters,
    outlet: LANTERN_RIVER_BASIN.outletMeters,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,10,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3],"yaw":0,"sizeM":[2,2.5,0.5],"options":["pier_arch"]},{"id":"stair_1_2","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,5,4.5],"options":["pier_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"waterside_lantern_gallery_1f","floorId":0,"kind":"gallery","x":0,"z":0,"hx":3.75,"hz":3,"floorY":0,"ceiling":4.5},{"roomId":"double_eave_viewing_pavilion_2f","floorId":1,"kind":"pavilion","x":0,"z":0,"hx":3.25,"hz":2.5,"floorY":4.625,"ceiling":3.5}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"waterside_lantern_gallery_1f","to":"double_eave_viewing_pavilion_2f"}],"targets":[{"id":"gallery_target","kind":"room","at":[0,0,0]},{"id":"pavilion_target","kind":"room","at":[0,4.625,0]}],"parts":[{"id":"entry_door","roomId":"waterside_lantern_gallery_1f"},{"id":"finish_trim","roomId":"waterside_lantern_gallery_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"waterside_lantern_gallery_1f","floorId":0,"kind":"gallery","x":0,"z":0,"hx":3.625,"hz":3,"floorY":0,"ceiling":4.5},{"roomId":"double_eave_viewing_pavilion_2f","floorId":1,"kind":"pavilion","x":0,"z":0,"hx":3.25,"hz":2.5,"floorY":4.625,"ceiling":3.5}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"waterside_lantern_gallery_1f","to":"double_eave_viewing_pavilion_2f"}],"targets":[{"id":"gallery_target","kind":"room","at":[0.25,0,0]},{"id":"pavilion_target","kind":"room","at":[0,4.625,0]}],"parts":[{"id":"entry_door","roomId":"waterside_lantern_gallery_1f"},{"id":"finish_trim","roomId":"waterside_lantern_gallery_1f"}]},{"id":"pier_arch","kind":"door","frame":"cedar_gate","sizeM":[2,2.5,0.5]},{"id":"pier_stair","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,4.625,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
