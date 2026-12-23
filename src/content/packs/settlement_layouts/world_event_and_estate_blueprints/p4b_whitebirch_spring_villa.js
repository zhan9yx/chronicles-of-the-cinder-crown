/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_whitebirch_spring_villa.js
 * Phase 4 Wave P4A06 - c9_blp_whitebirch_spring_villa (白桦泉木别墅, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft pale silver-birch & blue-grey riverstone terraced villa at 1/16m lattice (`groundOffsetY === 0`):
 * - Solid grounded blue-grey riverstone foundation plinth (y = 0..12), 6 even-aligned South stone
 *   approach steps (rise=2, run=4), and grounded veranda piers.
 * - North-side terraced mountain-spring riverstone channel with three stepped hollow water basin
 *   cavities (`interiorMeta.waterCavities`, zero painted water planes), stone spring-head spout,
 *   mossy boulders, and stepped garden bridge.
 * - True 2-story walkable interior: ground birch salon with cozy West riverstone hearth & true
 *   hollow vertical chimney flue (`interiorMeta.flueChannels`), South 2-tier cantilevered silver-birch
 *   verandas with slatted balustrades, hanging bronze lanterns (`emissive_lamp`), louvered teal
 *   shutters & blooming flower boxes, East 2-story birch bay window, and North 2F spring-overlook
 *   balcony.
 * - Continuous, even-aligned 2-flight L-shaped solid birch staircase (`rise=2, run=4`, 16 voxels
 *   wide, 26.6 deg slope, 24 total steps) ascending North along the East wall (`x = 160..175`) to
 *   a spacious NE mid-landing (`y = 36`) and turning West along the North wall (`z = 37..52`) to
 *   2F (`FLOOR2_Y = 60`), with >= 44 voxels of clear headroom at both LOD0 and LOD1.
 * - Pitched emerald-slate shingle gable roof with exposed birch rafter tails, gable king-post
 *   trusses, bronze ridge cresting, South pitched dormer, recessed windows (`glassPanes`), and
 *   veranda sun awnings & villa banners (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_whitebirch_spring_villa';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 200; // 12.50m
const DIM_Y = 156; // 9.75m
const DIM_Z = 172; // 10.75m

const PLAN_A = 18;
const PLAN_B = 182;
const PLAN_C = 32;
const PLAN_D = 122;
const PLAN_MID = 100;

const GRADE = 12; // 0.75m grounded riverstone plinth (minY === 0)
const FLOOR1_Y = 12; // 0.75m 1F birch salon & lower veranda
const FLOOR2_Y = 60; // 3.75m 2F master suite & upper veranda (48 voxels = 24 even steps of rise=2)
const PLATE_Y = 104; // 6.50m roof eave plate

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_birch_salon',
      name: '一楼白桦壁炉客厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 176, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 38, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_lower_veranda',
      name: '一楼南向白桦挑廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 180, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 124, z1: 145 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_master_rooms',
      name: '二楼观泉主卧套间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3(PLATE_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: FLOOR2_Y + 1, y1: PLATE_Y - 2, z0: 38, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_upper_veranda',
      name: '二楼南向花箱木廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3((PLATE_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 180, y0: FLOOR2_Y + 1, y1: PLATE_Y - 3, z0: 124, z1: 145 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_spring_overlook',
      name: '二楼北向山泉观景台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3((PLATE_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 70, x1: 130, y0: FLOOR2_Y + 1, y1: PLATE_Y - 3, z0: 18, z1: 31 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east_lshape',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 16,
      boundsVoxels: Object.freeze({ x0: 110, x1: 175, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 37, z1: 100 }),
      direction: 'north_then_west',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(38 * VS),
      clearHeightMeters: r3(44 * VS),
      boundsVoxels: Object.freeze({ x0: 81, x1: 119, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 44, z0: 117, z1: 125 }),
    }),
    Object.freeze({
      id: 'rear_spring_garden_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(22 * VS),
      clearHeightMeters: r3(40 * VS),
      boundsVoxels: Object.freeze({ x0: 86, x1: 107, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 40, z0: 29, z1: 37 }),
    }),
    Object.freeze({
      id: 'second_front_veranda_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: FLOOR2_Y + 1, y1: FLOOR2_Y + 36, z0: 117, z1: 125 }),
    }),
    Object.freeze({
      id: 'second_north_overlook_door',
      face: 'rear',
      floor: 2,
      clearWidthMeters: r3(22 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 86, x1: 107, y0: FLOOR2_Y + 1, y1: FLOOR2_Y + 36, z0: 29, z1: 37 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'north_spring_upper_basin',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(12 * VS),
      rimYMeters: r4(20 * VS),
      surfaceYMeters: r4(18.5 * VS),
      boundsVoxels: Object.freeze({ x0: 32, x1: 68, y0: 12, y1: 19, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 26, x1: 72, y0: 0, y1: 21, z0: 5, z1: 28 }),
      spoutVoxels: Object.freeze({ x0: 26, x1: 33, y0: 20, y1: 25, z0: 14, z1: 19 }),
    }),
    Object.freeze({
      id: 'north_spring_mid_channel',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(8 * VS),
      rimYMeters: r4(15 * VS),
      surfaceYMeters: r4(13.5 * VS),
      boundsVoxels: Object.freeze({ x0: 74, x1: 122, y0: 8, y1: 14, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 71, x1: 126, y0: 0, y1: 16, z0: 5, z1: 28 }),
    }),
    Object.freeze({
      id: 'north_spring_lower_pool',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(4 * VS),
      rimYMeters: r4(11 * VS),
      surfaceYMeters: r4(9.5 * VS),
      boundsVoxels: Object.freeze({ x0: 128, x1: 170, y0: 4, y1: 10, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 125, x1: 176, y0: 0, y1: 12, z0: 5, z1: 28 }),
    }),
  ]),
  fluidContainer: Object.freeze([
    Object.freeze({
      id: 'north_spring_upper_basin',
      kind: 'dry_stone_basin',
      hasBakedWaterVoxels: false,
      bedYMeters: r4(12 * VS),
      rimYMeters: r4(20 * VS),
      boundsVoxels: Object.freeze({ x0: 32, x1: 68, y0: 12, y1: 19, z0: 10, z1: 23 }),
    }),
    Object.freeze({
      id: 'north_spring_mid_channel',
      kind: 'dry_stone_channel',
      hasBakedWaterVoxels: false,
      bedYMeters: r4(8 * VS),
      rimYMeters: r4(15 * VS),
      boundsVoxels: Object.freeze({ x0: 74, x1: 122, y0: 8, y1: 14, z0: 10, z1: 23 }),
    }),
    Object.freeze({
      id: 'north_spring_lower_pool',
      kind: 'dry_stone_basin',
      hasBakedWaterVoxels: false,
      bedYMeters: r4(4 * VS),
      rimYMeters: r4(11 * VS),
      boundsVoxels: Object.freeze({ x0: 128, x1: 170, y0: 4, y1: 10, z0: 10, z1: 23 }),
    }),
  ]),
  fluidSource: Object.freeze([
    Object.freeze({
      id: 'north_mountain_spring_spout',
      kind: 'stone_spout_inlet',
      targetContainerId: 'north_spring_upper_basin',
      positionVoxels: Object.freeze([31, 23, 16.5]),
      flowDirection: Object.freeze([1, -0.35, 0]),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 16, x1: 30, y0: 13, y1: 36, z0: 62, z1: 84 }),
      boundsVoxels: Object.freeze({ x0: 14, x1: 20, y0: 16, y1: 146, z0: 70, z1: 76 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id,
  name: '白桦泉木别墅',
  nameEn: 'Whitebirch Spring Villa',
  category: 'building',
  polityId: 'concord_emerald_bough',
  blueprintGroup: 'pastoral_estate_manor',
  stories: 2,
  walkable: true,
  footprintW: r3((PLAN_B - PLAN_A) * VS),
  footprintD: r3((PLAN_D - PLAN_C) * VS),
  voxelSizeMeters: VS,
  tags: Object.freeze(['villa', 'birch', 'spring', 'walkable', 'blueprint']),
});

// Semantic material mapping: docs/architecture_research/semantic_material_table.json
// stone_ashlar_river -> riverStone*, timber_birch_plank -> birch*, timber_aged_oak -> timber*,
// roof_slate_emerald -> roofSlate*, metal_patinated_bronze -> bronze/roofRidge,
// metal_forged_iron -> iron, brick_terracotta_chimney -> chimneyBrick, plaster_lime_pale -> birchWall
function createPalette(isLod0 = true) {
  const p = (kind, hex) => (isLod0 ? paint(kind, hex) : hex);
  return Object.freeze({
    riverStone: p('ashlar', 0x6c7377), // stone_ashlar_river
    riverStoneDark: p('ashlar', 0x52585c), // stone_ashlar_river_wet
    riverStoneLight: p('ashlar', 0x858d91), // stone_ashlar_river_cut
    riverStoneTrim: p('ashlar', 0x949ca0), // stone_trim_dressed
    riverStoneHex: 0x6c7377,
    riverStoneDarkHex: 0x52585c,
    riverStoneTrimHex: 0x949ca0,
    moss: p('thatch', 0x487447), // foliage_moss_deep
    mossBright: p('thatch', 0x5ea158), // foliage_moss_bright
    birchWall: p('plaster', 0xe3dfd4), // plaster_lime_birch
    birchPlank: p('timber', 0xd8d1c2), // timber_birch_plank
    birchPale: p('timber', 0xede9df), // timber_birch_pale
    birchBark: p('timber', 0xcfc9ba), // timber_birch_bark
    birchBarkHex: 0xcfc9ba,
    birchLenticel: p('endgrain', 0x6c655c), // timber_birch_lenticel
    timberWarm: p('timber', 0x9b7955), // timber_warm_beam
    timberHoney: p('timber', 0xb49168), // timber_honey_joinery
    timberDark: p('endgrain', 0x5a4431), // timber_dark_structural
    timberDeep: p('endgrain', 0x443223), // timber_deep_joist
    roofSlate: p('tile', 0x355c4d), // roof_slate_emerald
    roofSlateAlt: p('tile', 0x467462), // roof_slate_emerald_alt
    roofSlateShade: p('tile', 0x29463b), // roof_slate_emerald_shade
    roofRidge: p('metal', 0xc8a55a), // metal_bronze_ridge
    bronze: p('metal', 0xbd944a), // metal_patinated_bronze
    iron: p('metal', 0x3b4147), // metal_forged_iron
    chimneyBrick: p('ashlar', 0x795649), // brick_terracotta_chimney
    shutterTeal: p('timber', 0x3b6878), // timber_painted_shutter_teal
    shutterDark: p('timber', 0x2b4f5c), // timber_painted_shutter_dark
    flowerBox: p('timber', 0x965941), // timber_planter_cedar
    foliageA: p('thatch', 0x35753c), // foliage_hedge_deep
    foliageB: p('thatch', 0x5ea158), // foliage_hedge_bright
    bloomPink: 0xe589a2,
    bloomGold: 0xf3d46b,
    bloomWhite: 0xf6f3ea,
    lampAmber: 0xffe094,
    hearthGlow: 0xff7733,
    springLamp: 0x9ae6ec,
    awningGreen: 0x356c5a,
    awningCream: 0xf1ece0,
    rugSage: p('silk', 0x5f8572), // textile_woven_rug_sage
    rugCream: p('silk', 0xe4dcc9), // textile_woven_rug_cream
  });
}

function fillBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  const isFn = typeof col === 'function';
  for (let x = xa; x <= xb; x += 1) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = za; z <= zb; z += 1) {
        const c = isFn ? col(x, y, z) : col;
        if (mat) g.set(x, y, z, c, mat);
        else g.set(x, y, z, c);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  for (let x = xa; x <= xb; x += 1) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = za; z <= zb; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let minY = Y;
  let minZ = Z;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function addHangingLantern(g, cx, topY, cz, PAL, glowCol = PAL.lampAmber, chainTopY = topY) {
  fillBox(g, cx, topY - 2, cz, cx, chainTopY, cz, PAL.iron, MAT_METAL);
  fillBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, PAL.bronze, MAT_METAL);
  fillBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 5, cz + 1, glowCol, MAT_LAMP);
  fillBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, PAL.bronze, MAT_METAL);
  fillBox(g, cx, topY - 11, cz, cx, topY - 11, cz, PAL.bronze, MAT_METAL);
}

function carveLouveredWindowZ(g, cx, y0, wallZ, outDir, halfW, h, PAL, rawPanes, bloomCol) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ + 4;
  const y1 = y0 + h - 1;
  clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);
  // Timber frame, sill & lintel
  fillBox(g, cx - halfW - 2, y0 - 2, wallZ - 1, cx + halfW + 2, y0 - 1, wallZ + outDir * 2, PAL.timberDeep);
  fillBox(g, cx - halfW - 2, y1 + 1, wallZ - 1, cx + halfW + 2, y1 + 2, wallZ + outDir * 2, PAL.timberDark);
  fillBox(g, cx - halfW - 1, y0, zIn, cx - halfW - 1, y1, zOut, PAL.timberDark);
  fillBox(g, cx + halfW + 1, y0, zIn, cx + halfW + 1, y1, zOut, PAL.timberDark);
  const midZ = Math.round((zIn + zOut) * 0.5);
  fillBox(g, cx, y0, midZ, cx, y1, midZ, PAL.timberDark);
  fillBox(g, cx - halfW, Math.round((y0 + y1) * 0.5), midZ, cx + halfW, Math.round((y0 + y1) * 0.5), midZ, PAL.timberDark);
  // Teal louvered shutters
  const shZ = wallZ + outDir;
  fillBox(g, cx - halfW - 6, y0, shZ, cx - halfW - 2, y1, shZ + outDir, PAL.shutterTeal);
  fillBox(g, cx + halfW + 2, y0, shZ, cx + halfW + 6, y1, shZ + outDir, PAL.shutterTeal);
  for (let lv = y0 + 2; lv <= y1 - 2; lv += 4) {
    fillBox(g, cx - halfW - 5, lv, shZ + outDir, cx - halfW - 3, lv, shZ + outDir * 2, PAL.shutterDark);
    fillBox(g, cx + halfW + 3, lv, shZ + outDir, cx + halfW + 5, lv, shZ + outDir * 2, PAL.shutterDark);
  }
  // Blooming flower box below sill
  fillBox(g, cx - halfW - 1, y0 - 5, wallZ + outDir, cx + halfW + 1, y0 - 2, wallZ + outDir * 4, PAL.flowerBox);
  for (let u = cx - halfW; u <= cx + halfW; u += 2) {
    fillBox(g, u, y0 - 1, wallZ + outDir * 2, Math.min(u + 1, cx + halfW), y0, wallZ + outDir * 4, (u & 2) === 0 ? PAL.foliageA : PAL.foliageB);
    if ((u - cx) % 4 === 0) {
      fillBox(g, u, y0 + 1, wallZ + outDir * 3, u + 1, y0 + 1, wallZ + outDir * 4, bloomCol);
    }
  }
  rawPanes.push({
    gx: cx + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: midZ + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4((halfW * 2 + 1) * VS), r4(h * VS)],
    tint: 0xdff2f6,
  });
}

function carveLouveredWindowX(g, wallX, y0, cz, outDir, halfW, h, PAL, rawPanes, bloomCol) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX + 4;
  const y1 = y0 + h - 1;
  clearBox(g, xIn, y0, cz - halfW, xOut, y1, cz + halfW);
  fillBox(g, wallX - 1, y0 - 2, cz - halfW - 2, wallX + outDir * 2, y0 - 1, cz + halfW + 2, PAL.timberDeep);
  fillBox(g, wallX - 1, y1 + 1, cz - halfW - 2, wallX + outDir * 2, y1 + 2, cz + halfW + 2, PAL.timberDark);
  fillBox(g, xIn, y0, cz - halfW - 1, xOut, y1, cz - halfW - 1, PAL.timberDark);
  fillBox(g, xIn, y0, cz + halfW + 1, xOut, y1, cz + halfW + 1, PAL.timberDark);
  const midX = Math.round((xIn + xOut) * 0.5);
  fillBox(g, midX, y0, cz, midX, y1, cz, PAL.timberDark);
  fillBox(g, midX, Math.round((y0 + y1) * 0.5), cz - halfW, midX, Math.round((y0 + y1) * 0.5), cz + halfW, PAL.timberDark);
  const shX = wallX + outDir;
  fillBox(g, shX, y0, cz - halfW - 6, shX + outDir, y1, cz - halfW - 2, PAL.shutterTeal);
  fillBox(g, shX, y0, cz + halfW + 2, shX + outDir, y1, cz + halfW + 6, PAL.shutterTeal);
  fillBox(g, wallX + outDir, y0 - 5, cz - halfW - 1, wallX + outDir * 4, y0 - 2, cz + halfW + 1, PAL.flowerBox);
  for (let u = cz - halfW; u <= cz + halfW; u += 2) {
    fillBox(g, wallX + outDir * 2, y0 - 1, u, wallX + outDir * 4, y0, Math.min(u + 1, cz + halfW), (u & 2) === 0 ? PAL.foliageA : PAL.foliageB);
    if ((u - cz) % 4 === 0) {
      fillBox(g, wallX + outDir * 3, y0 + 1, u, wallX + outDir * 4, y0 + 1, u + 1, bloomCol);
    }
  }
  rawPanes.push({
    gx: midX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: cz + 0.5,
    rot: outDir > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    size: [r4((halfW * 2 + 1) * VS), r4(h * VS)],
    tint: 0xdff2f6,
  });
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const PAL = createPalette(lod === 0);
  const rawPanes = [];
  const rawCloths = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;

  /* ==========================================================================
   * 1. Solid Grounded Blue-Grey Riverstone Foundation & South Veranda Plinth
   * ======================================================================== */
  fillBox(g, a - 4, 0, c - 4, b + 4, 5, d + 4, PAL.riverStoneDark);
  fillBox(g, a - 2, 6, c - 2, b + 2, GRADE, d + 2, PAL.riverStone);
  // Water-table cap
  fillBox(g, a - 3, GRADE - 1, c - 3, b + 3, GRADE, d + 3, PAL.riverStoneTrim);
  fillBox(g, a + 4, FLOOR1_Y, c + 4, b - 4, FLOOR1_Y, d - 4, PAL.birchPlank);

  // Grounded South veranda substructure & riverstone piers (z = d+1..146, y = 0..12)
  fillBox(g, a - 2, 0, d + 1, b + 2, 3, 146, PAL.riverStoneDark);
  const verandaCols = [20, 48, 76, 124, 152, 180];
  for (const px of verandaCols) {
    fillBox(g, px - 4, 0, 140, px + 4, GRADE, 147, PAL.riverStone);
    fillBox(g, px - 5, 0, 139, px + 5, 4, 148, PAL.riverStoneDark);
    fillBox(g, px - 4, GRADE - 1, 140, px + 4, GRADE, 147, PAL.riverStoneTrim);
  }
  fillBox(g, 24, 0, 142, 72, GRADE - 2, 145, PAL.riverStone);
  fillBox(g, 128, 0, 142, 176, GRADE - 2, 145, PAL.riverStone);
  // Veranda timber joists & pale birch deck
  fillBox(g, 18, 10, d + 1, 182, 11, 146, PAL.timberDark);
  fillBox(g, 18, 12, d + 1, 182, 12, 146, PAL.birchPlank);

  // 6 Even-Aligned Riverstone Entry Stairs (rise=2, run=4, z = 170 -> 147, x = 80..120)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2; // 2, 4, 6, 8, 10, 12
    const sz1 = 170 - s * 4;
    fillBox(g, 80, 0, 147, 120, syTop, sz1, s % 2 === 0 ? PAL.riverStone : PAL.riverStoneLight);
  }
  // Stepped stone cheek walls flanking entry stairs
  fillBox(g, 76, 0, 147, 79, GRADE + 4, 168, PAL.riverStone);
  fillBox(g, 121, 0, 147, 124, GRADE + 4, 168, PAL.riverStone);
  fillBox(g, 75, GRADE + 5, 147, 80, GRADE + 6, 168, PAL.riverStoneTrim);
  fillBox(g, 120, GRADE + 5, 147, 125, GRADE + 6, 168, PAL.riverStoneTrim);

  /* ==========================================================================
   * 2. North-Side Terraced Mountain-Spring Riverstone Channel (waterCavities)
   * ======================================================================== */
  // Upper west intake basin: x = 26..72, rim y = 21, hollow cavity y = 12..19
  fillBox(g, 26, 0, 5, 72, 20, 28, PAL.riverStone);
  fillBox(g, 25, 20, 4, 73, 21, 9, PAL.riverStoneTrim);
  fillBox(g, 25, 20, 24, 73, 21, 29, PAL.riverStoneTrim);
  fillBox(g, 25, 20, 4, 31, 21, 29, PAL.riverStoneTrim);
  clearBox(g, 32, 12, 10, 68, 22, 23);
  clearBox(g, 69, 16, 13, 73, 22, 20); // weir notch

  // Stone mountain-spring head & spout at west end
  fillBox(g, 22, 0, 11, 29, 28, 22, PAL.riverStoneDark);
  fillBox(g, 21, 26, 10, 30, 29, 23, PAL.riverStoneTrim);
  fillBox(g, 26, 20, 14, 33, 25, 19, PAL.riverStoneLight);
  clearBox(g, 28, 22, 15, 34, 24, 18);
  fillBox(g, 24, 29, 15, 27, 32, 18, PAL.bronze, MAT_METAL);
  fillBox(g, 25, 30, 16, 26, 31, 17, PAL.springLamp, MAT_LAMP);

  // Middle cascade channel: x = 71..126, rim y = 16, hollow cavity y = 8..14
  fillBox(g, 71, 0, 5, 126, 15, 28, PAL.riverStone);
  fillBox(g, 71, 15, 4, 126, 16, 9, PAL.riverStoneTrim);
  fillBox(g, 71, 15, 24, 126, 16, 29, PAL.riverStoneTrim);
  clearBox(g, 74, 8, 10, 122, 17, 23);
  clearBox(g, 123, 12, 13, 127, 17, 20); // weir notch

  // Lower east outflow pool: x = 125..176, rim y = 12, hollow cavity y = 4..10
  fillBox(g, 125, 0, 5, 176, 11, 28, PAL.riverStone);
  fillBox(g, 125, 11, 4, 177, 12, 9, PAL.riverStoneTrim);
  fillBox(g, 125, 11, 24, 177, 12, 29, PAL.riverStoneTrim);
  fillBox(g, 171, 11, 4, 177, 12, 29, PAL.riverStoneTrim);
  clearBox(g, 128, 4, 10, 170, 13, 23);

  // Mossy riverstone boulders lining the spring rim
  for (const [bx, by, bz, rw] of [
    [38, 21, 6, 3],
    [62, 21, 5, 4],
    [88, 16, 6, 3],
    [114, 16, 5, 4],
    [142, 12, 6, 3],
    [164, 12, 6, 4],
  ]) {
    fillBox(g, bx - rw, by, bz - 1, bx + rw, by + 3, bz + 2, PAL.riverStoneDark);
    fillBox(g, bx - rw + 1, by + 3, bz, bx + rw - 1, by + 4, bz + 1, PAL.moss);
    fillBox(g, bx, by + 4, bz, bx + 1, by + 5, bz + 1, PAL.mossBright);
  }
  // Stepped riverstone garden landing outside rear door (x = 86..107, z = 25..32)
  fillBox(g, 85, 12, 25, 108, 14, 32, PAL.riverStone);
  fillBox(g, 86, 15, 25, 107, 16, 31, PAL.riverStoneLight);

  /* ==========================================================================
   * 3. Main 2-Story Birch & Riverstone Shell, Floor Slabs & Trim
   * ======================================================================== */
  const wallT = 5;
  // Lower riverstone dado (y = 12..26)
  fillBox(g, a, GRADE, c, b, 26, c + wallT - 1, PAL.riverStone);
  fillBox(g, a, GRADE, d - wallT + 1, b, 26, d, PAL.riverStone);
  fillBox(g, a, GRADE, c, a + wallT - 1, 26, d, PAL.riverStone);
  fillBox(g, b - wallT + 1, GRADE, c, b, 26, d, PAL.riverStone);

  // Pale silver-birch upper walls (y = 27..PLATE_Y)
  fillBox(g, a, 27, c, b, PLATE_Y, c + wallT - 1, PAL.birchWall);
  fillBox(g, a, 27, d - wallT + 1, b, PLATE_Y, d, PAL.birchWall);
  fillBox(g, a, 27, c, a + wallT - 1, PLATE_Y, d, PAL.birchWall);
  fillBox(g, b - wallT + 1, 27, c, b, PLATE_Y, d, PAL.birchWall);

  // Clear hollow 2-story interior
  clearBox(g, a + wallT, FLOOR1_Y + 1, c + wallT, b - wallT, PLATE_Y - 1, d - wallT);

  // Horizontal exterior dado cap, mid-story timber belt & eave frieze
  fillBox(g, a - 1, 25, c - 1, b + 1, 27, d + 1, PAL.riverStoneTrim);
  clearBox(g, a + wallT, 25, c + wallT, b - wallT, 27, d - wallT);

  fillBox(g, a - 2, FLOOR2_Y - 2, c - 2, b + 2, FLOOR2_Y + 1, d + 2, PAL.timberDark);
  clearBox(g, a + wallT, FLOOR2_Y - 2, c + wallT, b - wallT, FLOOR2_Y + 1, d - wallT);

  fillBox(g, a - 2, PLATE_Y - 3, c - 2, b + 2, PLATE_Y, d + 2, PAL.timberDark);
  clearBox(g, a + wallT, PLATE_Y - 3, c + wallT, b - wallT, PLATE_Y, d - wallT);

  // Corner & bay piers (riverstone 1F + birch timber 2F) + ArchitecturalRelief stamps
  const frontW = wallFrame(g, 'front', d);
  const rearW = wallFrame(g, 'rear', c);
  for (const ux of [20, 62, 138, 180]) {
    fillBox(g, ux - 2, GRADE, d - 1, ux + 2, FLOOR2_Y - 2, d + 2, PAL.riverStoneTrim);
    fillBox(g, ux - 2, FLOOR2_Y + 1, d - 1, ux + 2, PLATE_Y - 2, d + 2, PAL.birchBark);
    fillBox(g, ux - 2, GRADE, c - 2, ux + 2, FLOOR2_Y - 2, c + 1, PAL.riverStoneTrim);
    fillBox(g, ux - 2, FLOOR2_Y + 1, c - 2, ux + 2, PLATE_Y - 2, c + 1, PAL.birchBark);
    steppedPier(frontW, { center: ux, base: GRADE, spring: FLOOR2_Y - 2, half: 2, stone: PAL.riverStoneHex, trim: PAL.riverStoneTrimHex });
    steppedPier(rearW, { center: ux, base: GRADE, spring: FLOOR2_Y - 2, half: 2, stone: PAL.riverStoneHex, trim: PAL.riverStoneTrimHex });
  }
  archRing(frontW, { center: 100, spring: FLOOR1_Y + 38, radius: 16, thickness: 3, depth: 3, stone: PAL.riverStoneTrimHex, joint: PAL.riverStoneDarkHex, key: PAL.birchBarkHex });
  archRing(rearW, { center: 97, spring: FLOOR1_Y + 34, radius: 11, thickness: 3, depth: 3, stone: PAL.riverStoneTrimHex, joint: PAL.riverStoneDarkHex, key: PAL.birchBarkHex });

  // 2F timber beam & pale birch floor slab (y = FLOOR2_Y-2 .. FLOOR2_Y)
  fillBox(g, a + wallT, FLOOR2_Y - 2, c + wallT, b - wallT, FLOOR2_Y - 1, d - wallT, PAL.timberWarm);
  fillBox(g, a + wallT, FLOOR2_Y, c + wallT, b - wallT, FLOOR2_Y, d - wallT, PAL.birchPlank);

  // Exposed ceiling joists at 2F plate (y = PLATE_Y-2..PLATE_Y-1)
  fillBox(g, a + wallT, PLATE_Y - 2, c + wallT, b - wallT, PLATE_Y - 1, d - wallT, PAL.timberDark);

  /* ==========================================================================
   * 4. Continuous Even-Aligned 2-Flight L-Shaped Birch Staircase (LOD0 & LOD1)
   *    Flight 1: x = 160..175 (w=16), z = 100 -> 53 (12 steps, rise=2, run=4) -> y=36
   *    NE Mid-Landing: x = 158..176, z = 37..52, y = 36
   *    Flight 2: z = 37..52 (w=16), x = 157 -> 110 (12 steps, rise=2, run=4) -> y=60
   * ======================================================================== */
  // Carve L-shaped stairwell opening in 2F floor slab (and clear headroom up to PLATE_Y - 3)
  clearBox(g, 160, FLOOR2_Y - 2, 37, 176, PLATE_Y - 3, 100);
  clearBox(g, 110, FLOOR2_Y - 2, 37, 160, PLATE_Y - 3, 52);

  // Flight 1 (12 steps ascending North along East wall: y = 14..36)
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14..36
    const sz1 = 100 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 160, FLOOR1_Y, sz0, 175, syTop - 1, sz1, PAL.timberWarm);
    fillBox(g, 160, syTop, sz0, 175, syTop, sz1, PAL.birchPale);
  }
  // NE Mid-Landing (y = 36, grounded solidly to FLOOR1_Y)
  fillBox(g, 158, FLOOR1_Y, 37, 176, 35, 52, PAL.timberWarm);
  fillBox(g, 158, 36, 37, 176, 36, 52, PAL.birchPale);

  // Flight 2 (12 steps turning West along North wall: y = 38..60 = FLOOR2_Y)
  for (let s = 0; s < 12; s += 1) {
    const syTop = 36 + (s + 1) * 2; // 38..60
    const sx1 = 157 - s * 4;
    const sx0 = sx1 - 3;
    fillBox(g, sx0, FLOOR1_Y, 37, sx1, syTop - 1, 52, PAL.timberWarm);
    fillBox(g, sx0, syTop, 37, sx1, syTop, 52, PAL.birchPale);
  }

  // Enforce generous headroom >= 44 voxels above both flights & mid-landing
  for (let s = 0; s < 12; s += 1) {
    const sy1 = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 100 - s * 4;
    clearBox(g, 160, sy1 + 1, sz1 - 3, 175, Math.min(PLATE_Y - 3, sy1 + 46), sz1);
    const sy2 = 36 + (s + 1) * 2;
    const sx1 = 157 - s * 4;
    clearBox(g, sx1 - 3, sy2 + 1, 37, sx1, Math.min(PLATE_Y - 3, sy2 + 46), 52);
  }
  clearBox(g, 158, 37, 37, 176, PLATE_Y - 3, 52);

  // 2F protective birch balustrades strictly OUTSIDE the L-shaped stairwell cutout
  fillBox(g, 158, FLOOR2_Y + 12, 53, 159, FLOOR2_Y + 14, 101, PAL.timberDark);
  fillBox(g, 158, FLOOR2_Y + 12, 100, 176, FLOOR2_Y + 14, 101, PAL.timberDark);
  fillBox(g, 110, FLOOR2_Y + 12, 53, 159, FLOOR2_Y + 14, 54, PAL.timberDark);
  for (let bz = 55; bz <= 99; bz += 8) {
    fillBox(g, 158, FLOOR2_Y + 1, bz, 159, FLOOR2_Y + 12, bz + 1, PAL.birchPale);
  }
  for (let bx = 112; bx <= 156; bx += 8) {
    fillBox(g, bx, FLOOR2_Y + 1, 53, bx + 1, FLOOR2_Y + 12, 54, PAL.birchPale);
  }

  /* ==========================================================================
   * 5. Cozy West Riverstone Hearth & True Hollow Vertical Chimney Flue
   * ======================================================================== */
  fillBox(g, 8, 0, 62, 23, 38, 84, PAL.riverStone);
  fillBox(g, 7, 0, 61, 24, 12, 85, PAL.riverStoneDark);
  fillBox(g, 10, 39, 65, 23, 72, 81, PAL.riverStone);
  fillBox(g, 11, 73, 67, 23, 126, 79, PAL.chimneyBrick);
  fillBox(g, 11, 127, 67, 23, 144, 79, PAL.riverStone);
  // Chimney crown & smoke vents
  fillBox(g, 9, 143, 65, 25, 144, 81, PAL.riverStoneTrim);
  for (const [cx, cz] of [[11, 67], [22, 67], [11, 78], [22, 78]]) {
    fillBox(g, cx, 145, cz, cx + 1, 146, cz + 1, PAL.riverStoneDark);
  }
  // Interior hearth firebox & glowing embers (`emissive_lamp`)
  fillBox(g, 20, FLOOR1_Y + 1, 62, 30, 34, 84, PAL.riverStone);
  clearBox(g, 18, FLOOR1_Y + 3, 67, 31, 29, 79);
  fillBox(g, 18, FLOOR1_Y + 1, 66, 32, FLOOR1_Y + 2, 80, PAL.riverStoneDark);
  fillBox(g, 21, FLOOR1_Y + 3, 70, 26, FLOOR1_Y + 5, 76, PAL.hearthGlow, MAT_LAMP);
  fillBox(g, 20, 33, 60, 32, 35, 86, PAL.timberDark);
  fillBox(g, 22, 36, 65, 28, 38, 81, PAL.birchPale);
  // Carve hollow vertical chimney flue matching interiorMeta.flueChannels[0]
  clearBox(g, 14, 16, 70, 20, 146, 76);

  /* ==========================================================================
   * 6. Portals, East 2-Story Birch Bay Window & Louvered Windows w/ Flower Boxes
   * ======================================================================== */
  // Main South Portal (x = 81..119, y = 13..56)
  clearBox(g, 81, FLOOR1_Y + 1, d - 5, 119, FLOOR1_Y + 44, d + 2);
  fillBox(g, 77, FLOOR1_Y, d - 2, 80, FLOOR1_Y + 45, d + 2, PAL.timberDark);
  fillBox(g, 120, FLOOR1_Y, d - 2, 123, FLOOR1_Y + 45, d + 2, PAL.timberDark);
  fillBox(g, 76, FLOOR1_Y + 45, d - 2, 124, FLOOR1_Y + 47, d + 3, PAL.timberDark);

  // 2F Front Veranda French Door (x = 88..111, y = 61..96)
  clearBox(g, 88, FLOOR2_Y + 1, d - 5, 111, FLOOR2_Y + 36, d + 2);
  fillBox(g, 85, FLOOR2_Y, d - 2, 87, FLOOR2_Y + 37, d + 2, PAL.timberDark);
  fillBox(g, 112, FLOOR2_Y, d - 2, 114, FLOOR2_Y + 37, d + 2, PAL.timberDark);
  fillBox(g, 84, FLOOR2_Y + 37, d - 2, 115, FLOOR2_Y + 39, d + 3, PAL.timberDark);

  // Rear 1F Spring Garden Door & 2F Overlook Door (x = 86..107)
  clearBox(g, 86, FLOOR1_Y + 1, c - 2, 107, FLOOR1_Y + 40, c + 5);
  fillBox(g, 83, FLOOR1_Y, c - 2, 85, FLOOR1_Y + 41, c + 2, PAL.timberDark);
  fillBox(g, 108, FLOOR1_Y, c - 2, 110, FLOOR1_Y + 41, c + 2, PAL.timberDark);

  clearBox(g, 86, FLOOR2_Y + 1, c - 2, 107, FLOOR2_Y + 36, c + 5);
  fillBox(g, 83, FLOOR2_Y, c - 2, 85, FLOOR2_Y + 37, c + 2, PAL.timberDark);
  fillBox(g, 108, FLOOR2_Y, c - 2, 110, FLOOR2_Y + 37, c + 2, PAL.timberDark);
  fillBox(g, 82, FLOOR2_Y + 37, c - 3, 111, FLOOR2_Y + 39, c + 2, PAL.timberDark);

  // East 2-story birch bay window (z = 60..94, x = b..b+8)
  fillBox(g, b, 0, 59, b + 8, 24, 95, PAL.riverStone);
  fillBox(g, b, 24, 58, b + 9, 25, 96, PAL.riverStoneTrim);
  fillBox(g, b, 26, 60, b + 8, 99, 94, PAL.birchWall);
  clearBox(g, b - 4, 27, 63, b + 5, 58, 91);
  clearBox(g, b - 4, FLOOR2_Y + 1, 63, b + 5, 97, 91);
  fillBox(g, b, FLOOR2_Y - 2, 59, b + 9, FLOOR2_Y + 1, 95, PAL.timberDark);
  fillBox(g, b, 98, 59, b + 10, 101, 95, PAL.timberDark);
  for (let s = 0; s < 6; s += 1) {
    fillBox(g, b, 101 + s, 57 + s, b + 11 - s, 102 + s, 97 - s, s % 2 === 0 ? PAL.roofSlate : PAL.roofSlateAlt);
  }

  // Carved louvered windows + blooming flower boxes on all 4 facades
  for (const [ux, b1, b2] of [[42, PAL.bloomPink, PAL.bloomGold], [158, PAL.bloomGold, PAL.bloomPink]]) {
    carveLouveredWindowZ(g, ux, 31, d, 1, 7, 20, PAL, rawPanes, b1);
    carveLouveredWindowZ(g, ux, 68, d, 1, 7, 20, PAL, rawPanes, b2);
  }
  for (const [ux, b1, b2] of [[42, PAL.bloomWhite, PAL.bloomGold], [158, PAL.bloomPink, PAL.bloomGold]]) {
    carveLouveredWindowZ(g, ux, 31, c, -1, 7, 20, PAL, rawPanes, b1);
    carveLouveredWindowZ(g, ux, 68, c, -1, 7, 20, PAL, rawPanes, b2);
  }
  for (const [uz, b1, b2] of [[48, PAL.bloomPink, PAL.bloomWhite], [104, PAL.bloomGold, PAL.bloomWhite]]) {
    carveLouveredWindowX(g, a, 31, uz, -1, 5, 20, PAL, rawPanes, b1);
    carveLouveredWindowX(g, a, 68, uz, -1, 5, 20, PAL, rawPanes, b2);
  }
  carveLouveredWindowX(g, b + 8, 31, 77, 1, 8, 20, PAL, rawPanes, PAL.bloomPink);
  carveLouveredWindowX(g, b + 8, 68, 77, 1, 8, 20, PAL, rawPanes, PAL.bloomGold);
  carveLouveredWindowX(g, b, 31, 108, 1, 5, 20, PAL, rawPanes, PAL.bloomPink);
  carveLouveredWindowX(g, b, 68, 108, 1, 5, 20, PAL, rawPanes, PAL.bloomGold);

  /* ==========================================================================
   * 7. Cantilevered 2-Tier Silver-Birch Verandas & North Overlook Balcony
   * ======================================================================== */
  // 1st Tier South Veranda Posts, Braces & Slatted Railings
  for (const px of verandaCols) {
    fillBox(g, px - 2, 13, 142, px + 2, 16, 146, PAL.timberDark);
    fillBox(g, px - 1, 17, 143, px + 1, FLOOR2_Y - 3, 145, PAL.birchPale);
    for (const ly of [24, 34, 44, 52]) {
      fillBox(g, px - 1, ly, 145, px, ly, 145, PAL.birchLenticel);
    }
    fillBox(g, px - 2, FLOOR2_Y - 4, 142, px + 2, FLOOR2_Y - 2, 146, PAL.timberDark);
  }
  for (const [x0, x1] of [[22, 74], [126, 178]]) {
    fillBox(g, x0, 15, 143, x1, 16, 145, PAL.timberWarm);
    fillBox(g, x0, 26, 143, x1, 27, 145, PAL.timberDark);
    for (let bx = x0 + 2; bx <= x1 - 2; bx += 4) {
      fillBox(g, bx, 17, 143, bx + 1, 25, 144, PAL.birchPale);
    }
  }
  for (const sx of [20, 180]) {
    fillBox(g, sx - 1, 15, d + 2, sx + 1, 16, 142, PAL.timberWarm);
    fillBox(g, sx - 1, 26, d + 2, sx + 1, 27, 142, PAL.timberDark);
    for (let bz = d + 4; bz <= 140; bz += 4) {
      fillBox(g, sx, 17, bz, sx, 25, bz + 1, PAL.birchPale);
    }
  }

  // 2nd Tier Cantilevered Birch Veranda Deck, Columns, Balustrade & Flower Boxes
  for (let jx = 20; jx <= 180; jx += 10) {
    fillBox(g, jx, FLOOR2_Y - 3, d + 1, jx + 1, FLOOR2_Y - 1, 147, PAL.timberDark);
  }
  fillBox(g, 18, FLOOR2_Y - 2, 143, 182, FLOOR2_Y - 1, 147, PAL.timberWarm);
  fillBox(g, 18, FLOOR2_Y, d + 1, 182, FLOOR2_Y, 147, PAL.birchPlank);

  for (const px of verandaCols) {
    fillBox(g, px - 2, FLOOR2_Y + 1, 143, px + 2, FLOOR2_Y + 3, 146, PAL.timberDark);
    fillBox(g, px - 1, FLOOR2_Y + 4, 143, px + 1, 98, 145, PAL.birchPale);
    fillBox(g, px - 2, 98, 142, px + 2, 100, 146, PAL.timberDark);
  }
  fillBox(g, 20, FLOOR2_Y + 2, 144, 180, FLOOR2_Y + 3, 146, PAL.timberWarm);
  fillBox(g, 20, FLOOR2_Y + 13, 144, 180, FLOOR2_Y + 14, 146, PAL.timberDark);
  for (let bx = 23; bx <= 177; bx += 4) {
    fillBox(g, bx, FLOOR2_Y + 4, 144, bx + 1, FLOOR2_Y + 12, 145, PAL.birchPale);
  }
  for (const sx of [20, 180]) {
    fillBox(g, sx - 1, FLOOR2_Y + 2, d + 2, sx + 1, FLOOR2_Y + 3, 143, PAL.timberWarm);
    fillBox(g, sx - 1, FLOOR2_Y + 13, d + 2, sx + 1, FLOOR2_Y + 14, 143, PAL.timberDark);
    for (let bz = d + 4; bz <= 141; bz += 4) {
      fillBox(g, sx, FLOOR2_Y + 4, bz, sx, FLOOR2_Y + 12, bz + 1, PAL.birchPale);
    }
  }
  // Veranda railing flower boxes
  for (const [fx0, fx1, bloom] of [
    [28, 44, PAL.bloomPink],
    [54, 70, PAL.bloomGold],
    [90, 110, PAL.bloomWhite],
    [130, 146, PAL.bloomGold],
    [156, 172, PAL.bloomPink],
  ]) {
    fillBox(g, fx0, FLOOR2_Y + 9, 146, fx1, FLOOR2_Y + 13, 149, PAL.flowerBox);
    for (let u = fx0 + 1; u <= fx1 - 1; u += 2) {
      fillBox(g, u, FLOOR2_Y + 14, 146, u + 1, FLOOR2_Y + 15, 149, (u & 2) === 0 ? PAL.foliageA : PAL.foliageB);
      if (u % 4 === 0) fillBox(g, u, FLOOR2_Y + 16, 147, u + 1, FLOOR2_Y + 16, 149, bloom);
    }
  }

  // Hanging bronze porch lanterns (`emissive_lamp`)
  addHangingLantern(g, 76, FLOOR2_Y - 2, 138, PAL, PAL.lampAmber, FLOOR2_Y - 1);
  addHangingLantern(g, 124, FLOOR2_Y - 2, 138, PAL, PAL.lampAmber, FLOOR2_Y - 1);
  addHangingLantern(g, 48, 98, 138, PAL, PAL.lampAmber, 108);
  addHangingLantern(g, 152, 98, 138, PAL, PAL.lampAmber, 108);

  // North 2F Cantilevered Spring-Overlook Balcony (x = 70..130, z = 18..31)
  for (let jx = 72; jx <= 128; jx += 10) {
    fillBox(g, jx, FLOOR2_Y - 3, 18, jx + 1, FLOOR2_Y - 1, c, PAL.timberDark);
  }
  fillBox(g, 70, FLOOR2_Y, 18, 130, FLOOR2_Y, c, PAL.birchPlank);
  fillBox(g, 70, FLOOR2_Y + 2, 18, 130, FLOOR2_Y + 3, 19, PAL.timberWarm);
  fillBox(g, 70, FLOOR2_Y + 13, 18, 130, FLOOR2_Y + 14, 19, PAL.timberDark);
  for (let bx = 73; bx <= 127; bx += 4) {
    fillBox(g, bx, FLOOR2_Y + 4, 18, bx + 1, FLOOR2_Y + 12, 19, PAL.birchPale);
  }
  for (const sx of [70, 130]) {
    fillBox(g, sx, FLOOR2_Y + 1, 18, sx + 1, 99, 19, PAL.birchPale);
    fillBox(g, sx, FLOOR2_Y + 2, 19, sx + 1, FLOOR2_Y + 3, c, PAL.timberWarm);
    fillBox(g, sx, FLOOR2_Y + 13, 19, sx + 1, FLOOR2_Y + 14, c, PAL.timberDark);
  }
  addHangingLantern(g, 100, 97, 22, PAL, PAL.springLamp, 106);

  /* ==========================================================================
   * 8. Walkable Interior Furnishings (Clear of All Doors & Stair Landings)
   * ======================================================================== */
  // 1F Salon woven sage-and-cream rug & fireside coffee table
  fillBox(g, 42, FLOOR1_Y, 58, 76, FLOOR1_Y, 92, PAL.rugSage);
  fillBox(g, 46, FLOOR1_Y, 62, 72, FLOOR1_Y, 88, PAL.rugCream);
  fillBox(g, 48, FLOOR1_Y + 1, 68, 66, FLOOR1_Y + 7, 82, PAL.timberHoney);
  clearBox(g, 50, FLOOR1_Y + 1, 70, 64, FLOOR1_Y + 5, 80);

  // 2F Master Suite carved birch bed (West bay, clear of central doors)
  fillBox(g, 34, FLOOR2_Y + 1, 46, 62, FLOOR2_Y + 10, 72, PAL.timberDark);
  fillBox(g, 36, FLOOR2_Y + 6, 48, 60, FLOOR2_Y + 11, 70, PAL.awningCream);
  fillBox(g, 36, FLOOR2_Y + 8, 54, 60, FLOOR2_Y + 12, 70, PAL.rugSage);
  fillBox(g, 34, FLOOR2_Y + 1, 45, 62, FLOOR2_Y + 20, 47, PAL.timberDark);

  /* ==========================================================================
   * 9. Pitched Emerald-Slate Shingle Gable Roof & South Dormer (y = 100..146)
   * ======================================================================== */
  const rX0 = 8;
  const rX1 = 192;
  const rZ0 = 16;
  const rZ1 = 149;
  const ridgeZ = 82;

  for (let rx = rX0 + 4; rx <= rX1 - 4; rx += 10) {
    fillBox(g, rx, 100, rZ0 + 1, rx + 1, 101, c, PAL.timberWarm);
    fillBox(g, rx, 100, d, rx + 1, 101, rZ1 - 1, PAL.timberWarm);
  }
  fillBox(g, rX0, 100, rZ0, rX1, 102, rZ0 + 1, PAL.timberDark);
  fillBox(g, rX0, 100, rZ1 - 1, rX1, 102, rZ1, PAL.timberDark);

  const halfSpanN = ridgeZ - rZ0;
  const halfSpanS = rZ1 - ridgeZ;
  const roofSteps = 20;
  for (let i = 0; i < roofSteps; i += 1) {
    const y0 = 102 + i * 2;
    const y1 = y0 + 1;
    const frac = i / (roofSteps - 1);
    const zN = Math.round(rZ0 + frac * halfSpanN);
    const zS = Math.round(rZ1 - frac * halfSpanS);
    const col = i % 3 === 0 ? PAL.roofSlateAlt : i % 3 === 1 ? PAL.roofSlate : PAL.roofSlateShade;
    fillBox(g, rX0, y0, zN, rX1, y1, Math.min(ridgeZ, zN + 5), col);
    fillBox(g, rX0, y0, Math.max(ridgeZ, zS - 5), rX1, y1, zS, col);
    // East & West gable infill walls
    if (zN + 4 < zS - 4) {
      const gz0 = Math.max(c, zN + 4);
      const gz1 = Math.min(d, zS - 4);
      if (gz0 <= gz1) {
        fillBox(g, a, y0, gz0, a + 4, y1, gz1, PAL.birchWall);
        fillBox(g, b - 4, y0, gz0, b, y1, gz1, PAL.birchWall);
      }
    }
    // Dark timber bargeboards
    fillBox(g, rX0, y0 - 1, zN, rX0 + 2, y1, Math.min(ridgeZ, zN + 4), PAL.timberDark);
    fillBox(g, rX0, y0 - 1, Math.max(ridgeZ, zS - 4), rX0 + 2, y1, zS, PAL.timberDark);
    fillBox(g, rX1 - 2, y0 - 1, zN, rX1, y1, Math.min(ridgeZ, zN + 4), PAL.timberDark);
    fillBox(g, rX1 - 2, y0 - 1, Math.max(ridgeZ, zS - 4), rX1, y1, zS, PAL.timberDark);
  }
  // Decorative gable king-post & collar-beam trusses
  for (const gx of [a - 1, b + 1]) {
    fillBox(g, gx, 105, ridgeZ - 1, gx, 138, ridgeZ + 1, PAL.timberDark);
    fillBox(g, gx, 118, ridgeZ - 26, gx, 120, ridgeZ + 26, PAL.timberDark);
    fillBox(g, gx, 129, ridgeZ - 14, gx, 131, ridgeZ + 14, PAL.timberWarm);
  }
  // Ornamental bronze ridge beam & finials
  fillBox(g, rX0 - 2, 141, ridgeZ - 2, rX1 + 2, 143, ridgeZ + 2, PAL.roofRidge, MAT_METAL);
  fillBox(g, rX0 - 3, 144, ridgeZ - 1, rX1 + 3, 144, ridgeZ + 1, PAL.bronze, MAT_METAL);
  for (const fx of [rX0 - 2, rX1 + 2]) {
    fillBox(g, fx - 1, 142, ridgeZ - 1, fx + 1, 146, ridgeZ + 1, PAL.bronze, MAT_METAL);
  }

  // South-facing pitched roof dormer (x = 82..118, y = 104..134, z = 106..132)
  fillBox(g, 82, 104, 106, 118, 124, 132, PAL.birchWall);
  clearBox(g, 86, 105, 104, 114, 122, 128);
  fillBox(g, 81, 104, 130, 83, 124, 133, PAL.timberDark);
  fillBox(g, 117, 104, 130, 119, 124, 133, PAL.timberDark);
  for (let s = 0; s < 10; s += 1) {
    const dy = 123 + s;
    const dx0 = 78 + s * 2;
    const dx1 = 122 - s * 2;
    if (dx0 > dx1) break;
    fillBox(g, dx0, dy, 102, dx1, dy + 1, 136, s % 2 === 0 ? PAL.roofSlate : PAL.roofSlateAlt);
  }
  fillBox(g, 99, 133, 102, 101, 135, 137, PAL.roofRidge, MAT_METAL);
  carveLouveredWindowZ(g, 100, 108, 132, 1, 7, 13, PAL, rawPanes, PAL.bloomPink);

  /* ==========================================================================
   * 10. Final Clearance Enforcement, Ground Pruning & Exact Bounds Alignment
   * ======================================================================== */
  clearBox(g, 81, FLOOR1_Y + 1, d - 5, 119, FLOOR1_Y + 44, d + 2);
  clearBox(g, 86, FLOOR1_Y + 1, c - 2, 107, FLOOR1_Y + 40, c + 5);
  clearBox(g, 88, FLOOR2_Y + 1, d - 5, 111, FLOOR2_Y + 36, d + 2);
  clearBox(g, 86, FLOOR2_Y + 1, c - 2, 107, FLOOR2_Y + 36, c + 5);
  clearBox(g, 14, 16, 70, 20, 146, 76);
  clearBox(g, 32, 12, 10, 68, 19, 23);
  clearBox(g, 74, 8, 10, 122, 14, 23);
  clearBox(g, 128, 4, 10, 170, 10, 23);

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );

  for (const [idx, ax] of [34, 62, 138, 166].entries()) {
    rawCloths.push({
      gx: ax,
      gy: 95,
      gz: 147.2,
      rot: [0, 0, 0],
      size: [1.45, 0.72],
      tint: idx % 2 === 0 ? PAL.awningGreen : PAL.awningCream,
      amp: 0.045,
    });
  }
  rawCloths.push(
    { gx: 76, gy: 44, gz: 147.0, rot: [0, 0, 0], size: [0.46, 1.45], tint: PAL.awningGreen, amp: 0.055 },
    { gx: 124, gy: 44, gz: 147.0, rot: [0, 0, 0], size: [0.46, 1.45], tint: PAL.awningGreen, amp: 0.055 },
    { gx: 100, gy: 92, gz: 17.5, rot: [0, Math.PI, 0], size: [1.35, 0.85], tint: PAL.awningCream, amp: 0.05 },
  );

  const clothParts = Object.freeze(
    rawCloths.map((cp, idx) =>
      Object.freeze({
        position: toLocal(cp.gx, cp.gy, cp.gz),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: cp.amp,
        phase: r3(idx * 0.79),
      }),
    ),
  );

  return finish(entryId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    fluidContainer: interiorMeta.fluidContainer,
    fluidSource: interiorMeta.fluidSource,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.25,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.754,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.362,0,0],"yaw":0,"sizeM":[0.99,3.9,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.754,0,0],"yaw":0,"sizeM":[0.99,3.9,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.362,"z":0,"hx":2.538,"hz":4.15,"floorY":0,"ceiling":3.52},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.558,"z":-1.919,"hx":2.342,"hz":2.231,"floorY":0,"ceiling":3.52},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.558,"z":2.251,"hx":2.342,"hz":1.899,"floorY":0,"ceiling":3.52},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.362,"z":0,"hx":2.538,"hz":4.15,"floorY":3.7,"ceiling":3.52},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.558,"z":0,"hx":2.342,"hz":4.15,"floorY":3.7,"ceiling":3.52}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8392,0,-1.919],[1.1528,0,-1.919]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.558,0,-0.5804],[2.558,0,1.1116]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8392,3.7,0],[1.1528,3.7,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.362,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.558,0,-1.919]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.558,0,2.251]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.362,3.7,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.558,3.7,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.754,"z":0,"hx":2.146,"hz":4.15,"floorY":0,"ceiling":3.52},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.166,"z":-2.251,"hx":2.734,"hz":1.899,"floorY":0,"ceiling":3.52},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.166,"z":1.919,"hx":2.734,"hz":2.231,"floorY":0,"ceiling":3.52},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.754,"z":0,"hx":2.146,"hz":4.15,"floorY":3.7,"ceiling":3.52},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.166,"z":0,"hx":2.734,"hz":4.15,"floorY":3.7,"ceiling":3.52}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4664,0,-2.251],[0.5256,0,-2.251]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.166,0,-1.1116],[2.166,0,0.5804]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4664,3.7,0],[0.5256,3.7,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.754,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.166,0,-2.251]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.166,0,1.919]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.754,3.7,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.166,3.7,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.9688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2534,"y":0,"z":-0.0328},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2534,"y":0,"z":-0.7828},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2534,"y":0,"z":-0.0328},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2534,"y":0,"z":-0.2394},"yaw":3.1416},"contactLocal":{"position":{"x":1.2534,"y":0,"z":-0.9394},"yaw":3.1416},"exitLocal":{"position":{"x":1.2534,"y":0,"z":-0.2394},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.0688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2534,0,-0.7828],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2534,0,-0.9394],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
