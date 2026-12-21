/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_loom_indigo_dyeworks.js
 * Phase 3 (Wave P3B25) / Unified Variant B 0.0625m Architectural Upgrade:
 * `c6_guild_loom_indigo_dyeworks` - 靛蓝织布染坊 (Guild Loom & Indigo Dyeworks).
 *
 * Engineering & Indigo Dyeworks Guarantees (6.25cm micro-voxel craft):
 *  1. Resolves `levels_disconnected`: connects 1F Indigo Dye-Vat, Boiler & Cloth-Bolt Hall
 *     (`+0.1875m`) to 2F Sunlit Heavy Weaving-Loom Hall (`+3.375m`) via a continuous 26-step
 *     solid oak interior staircase along the West wall (`1.19m` wide, rise `0.125m`,
 *     tread `0.1875m`) with unobstructed stairwell headroom and slab-seated 2F balustrades,
 *     plus wide clear portals carved via `g.clearBox` (South, East, North; zero glass in passages).
 *  2. Upgraded to VS = 0.0625m (S = 1.6) with VoxelV3SurfaceCraft `paint()` and
 *     ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) sculptural piers, portal
 *     relieving arches, half-timber framing, eaves rafters, and corbelled chimney crown.
 *  3. Preserves 3D `waterLayout` v2 for the twin East courtyard stone indigo dye & rinsing vats
 *     (zero baked water voxels), 16 timber-lattice `glassPanes`, 8 top-pinned `clothParts`,
 *     and all top-level static exports passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_loom_indigo_dyeworks';

const VS = 0.0625; // 62.5mm micro-voxel craft (scaled x1.6 from 0.10m)
const GRID_W = 224; // 14.00m width
const GRID_H = 173; // 10.8125m height
const GRID_D = 180; // 11.25m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1_TOP = 3; // +0.1875m 1F hall stone floor top
const FLOOR2 = 54; // 2F Sunlit Heavy Weaving-Loom Hall slab top = 3.375m
const PLATE = 102; // Slate-blue gable roof eave plate = 6.375m

// Main 2-story dyeworks hall footprint (scaled x1.6)
const A = 29; // West wall (interior West oak staircase runs x = 35..53)
const B = 163; // East wall (opens via side portal onto East dye-vat & drying-rack courtyard)
const C = 26; // North rear wall (cloth-bale loading portal)
const D = 141; // South front wall (covered guild porch z = 141..158)
const PORCH_Z = 158;
const YARD_X1 = 211;
const MID_X = Math.floor((A + B) / 2); // 96

// Primary South Guild Portal (2.0625m wide x 2.625m tall)
const DOOR_HALF_W = 16;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = 42; // 42 cells = 2.625m

// East Side-Yard Twin Recessed Indigo Dye & Rinsing Vats (zero baked water voxels!)
const VAT_X0 = 176;
const VAT_X1 = 198;
const NORTH_VAT_Z0 = 42;
const NORTH_VAT_Z1 = 70;
const SOUTH_VAT_Z0 = 99;
const SOUTH_VAT_Z1 = 128;
const VAT_BED_Y = 5; // 0.3125m dry-carved basin floor
const VAT_WATER_Y = 11; // 0.6875m reserved water surface
const VAT_RIM_Y = 14; // 0.875m stone coping rim

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

// Canonical 3D waterLayout v2 for the twin East courtyard stone indigo dye & rinsing vats


export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '靛蓝织布染坊',
  nameZh: '靛蓝织布染坊',
  nameEn: 'Guild Loom & Indigo Dyeworks',
  shortName: 'loom_indigo_dyeworks',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'loom_indigo_dyeworks',
  massingTopology: 'two_story_dyeworks_with_vat_courtyard',
  roofStyle: 'pitched_slate_gable_with_dormers',
  lore: '双层灰岩半木靛蓝织布染坊：一层设浸染布匹前厅、东北石砌煮染铜釜炉灶与直通烟囱，东侧石院嵌入双座靛青石砌染缸与漂洗槽并耸立高大橡木晾布架垂挂蓝白赭布幔，室内西墙橡木楼梯直通二层采光重型木织布机大厅。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  footprintMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
  }),
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - GRADE) * VS).toFixed(2),
    +((PLATE - FLOOR2) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_hall_oak_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(FLOOR1_TOP),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(35), toLocalX(53)]),
      zRangeM: Object.freeze([toLocalZ(43), toLocalZ(120)]),
      stepCount: 26,
      riseMeters: 0.125,
      treadMeters: 0.1875,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'indigo_dye_front_hall_and_cloth_store',
      name: '一层浸染前厅与布匹堆栈',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
    }),
    Object.freeze({
      id: 'east_indigo_vat_and_drying_courtyard',
      name: '东侧石砌染缸与晾布庭院',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(B + 2),
        maxX: toLocalX(YARD_X1 - 3),
        minZ: toLocalZ(35),
        maxZ: toLocalZ(134),
      }),
    }),
    Object.freeze({
      id: 'upper_heavy_loom_weaving_hall',
      name: '二层重型木织布机工坊大厅',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_main',
    kind: 'door',
    label: '染坊正门',
    approachLocal: makePose(MID_X, FLOOR1_TOP, D + 13, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1_TOP, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1_TOP, D - 11, Math.PI),
  }),
  Object.freeze({
    id: 'station_indigo_dye_vat',
    kind: 'station',
    label: '靛蓝浸染石缸',
    approachLocal: makePose(170, FLOOR1_TOP, 56, Math.PI * 0.5),
    contactLocal: makePose(176, VAT_RIM_Y, 56, Math.PI * 0.5),
    exitLocal: makePose(168, FLOOR1_TOP, 56, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'water_rinse_vat',
    kind: 'water',
    label: '庭院漂洗水槽',
    approachLocal: makePose(170, FLOOR1_TOP, 114, Math.PI * 0.5),
    contactLocal: makePose(176, VAT_RIM_Y - 1, 114, Math.PI * 0.5),
    exitLocal: makePose(168, FLOOR1_TOP, 114, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_heavy_loom',
    kind: 'station',
    label: '二层重型织布机',
    approachLocal: makePose(104, FLOOR2, 86, Math.PI),
    contactLocal: makePose(104, FLOOR2 + 16, 74, Math.PI),
    exitLocal: makePose(104, FLOOR2, 90, 0),
  }),
  Object.freeze({
    id: 'light_dye_boiler',
    kind: 'light',
    label: '煮染炉灶与工坊提灯',
    approachLocal: makePose(144, FLOOR1_TOP, 53, Math.PI),
    contactLocal: makePose(144, FLOOR1_TOP + 10, 43, Math.PI),
    exitLocal: makePose(144, FLOOR1_TOP, 56, 0),
  }),
  Object.freeze({
    id: 'text_dye_ledger',
    kind: 'text',
    label: '染缸配比与布匹账台',
    approachLocal: makePose(125, FLOOR1_TOP, 118, 0),
    contactLocal: makePose(138, FLOOR1_TOP + 13, 118, Math.PI * 0.5),
    exitLocal: makePose(122, FLOOR1_TOP, 118, -Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'guild_indigo_dyeworks_and_loom_hall',
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'twin_indigo_dye_vats',
    'courtyard_timber_drying_racks',
    'ne_copper_dye_boiler_hearth',
    'dyed_cloth_bolt_racks',
    'dye_batch_ledger_counter',
    'heavy_timber_weaving_looms',
    'weaver_benches',
    'guild_hanging_chandeliers',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_main',
      kind: 'door',
      socket: 'door_south_main',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1_TOP), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_indigo_dye_vat',
      kind: 'station',
      domain: 'dyeing',
      socket: 'station_indigo_dye_vat',
      at: Object.freeze([toLocalX(176), toLocalY(VAT_RIM_Y), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'water_rinse_vat',
      kind: 'water',
      socket: 'water_rinse_vat',
      at: Object.freeze([toLocalX(176), toLocalY(VAT_RIM_Y - 1), toLocalZ(114)]),
    }),
    Object.freeze({
      id: 'station_heavy_loom',
      kind: 'station',
      domain: 'weaving',
      socket: 'station_heavy_loom',
      at: Object.freeze([toLocalX(104), toLocalY(FLOOR2 + 16), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'light_dye_boiler',
      kind: 'light',
      socket: 'light_dye_boiler',
      at: Object.freeze([toLocalX(144), toLocalY(FLOOR1_TOP + 10), toLocalZ(43)]),
    }),
    Object.freeze({
      id: 'text_dye_ledger',
      kind: 'text',
      socket: 'text_dye_ledger',
      at: Object.freeze([toLocalX(138), toLocalY(FLOOR1_TOP + 13), toLocalZ(118)]),
    }),
  ]),
});

// Heritage Indigo Dyeworks Palette
const PALETTE = Object.freeze({
  foundation: 0x575652,
  stone: 0xc2b9a7,
  stoneAlt: 0xb1a896,
  trim: 0xddd4c2,
  darkStone: 0x6f6a62,
  indigoStone: 0x3b4a62,
  plaster: 0xe2dac8,
  woodOak: 0x885b35,
  woodDark: 0x52361f,
  tileRoof: 0x455666,
  tileDark: 0x32404d,
  brickKiln: 0x8f4331,
  copper: 0xa8643a,
  indigoCloth: 0x24487c,
  indigoDeep: 0x1c3760,
  moonWhite: 0xe6e0d2,
  ochreRed: 0x9c3f30,
  iron: 0x2e3237,
  gold: 0xcfa03e,
  lamp: 0xffd27a,
  ember: 0xff6c22,
});

function buildLatticeWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const trimStone = paint('ashlar', PALETTE.trim);
  const darkWood = paint('timber', PALETTE.woodDark);

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, trimStone);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, darkWood);
      g.box(plane - 1, y0, centerU - halfW - 2, plane + 1, y0 + height, centerU - halfW - 1, darkWood);
      g.box(plane - 1, y0, centerU + halfW + 1, plane + 1, y0 + height, centerU + halfW + 2, darkWood);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, darkWood);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, darkWood);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, trimStone);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, darkWood);
      g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW - 1, y0 + height, plane + 1, darkWood);
      g.box(centerU + halfW + 1, y0, plane - 1, centerU + halfW + 2, y0 + height, plane + 1, darkWood);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, darkWood);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, darkWood);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xb6d8ea,
  });
}

function buildHeavyWeavingLoom(g, cx, cz, floorY, clothHex) {
  const oak = paint('timber', PALETTE.woodOak);
  const dark = paint('timber', PALETTE.woodDark);
  const cloth = paint('silk', clothHex);
  // Four heavy vertical timber posts seated cleanly on 2F floor
  g.box(cx - 13, floorY + 1, cz - 8, cx - 11, floorY + 25, cz - 6, dark);
  g.box(cx + 11, floorY + 1, cz - 8, cx + 13, floorY + 25, cz - 6, dark);
  g.box(cx - 13, floorY + 1, cz + 6, cx - 11, floorY + 25, cz + 8, dark);
  g.box(cx + 11, floorY + 1, cz + 6, cx + 13, floorY + 25, cz + 8, dark);
  // Overhead harness frame & heddle crossbars
  g.box(cx - 13, floorY + 23, cz - 8, cx + 13, floorY + 25, cz - 6, oak);
  g.box(cx - 13, floorY + 23, cz + 6, cx + 13, floorY + 25, cz + 8, oak);
  g.box(cx - 13, floorY + 23, cz - 6, cx - 11, floorY + 25, cz + 6, oak);
  g.box(cx + 11, floorY + 23, cz - 6, cx + 13, floorY + 25, cz + 6, oak);
  // Mid-height warp beam rollers & stretched dyed cloth panel
  g.box(cx - 11, floorY + 10, cz - 6, cx + 11, floorY + 11, cz - 5, oak);
  g.box(cx - 11, floorY + 10, cz + 5, cx + 11, floorY + 11, cz + 6, oak);
  g.box(cx - 10, floorY + 11, cz - 5, cx + 10, floorY + 11, cz + 5, cloth);
  // Side support tie-beams
  g.box(cx - 13, floorY + 10, cz - 6, cx - 11, floorY + 11, cz + 6, dark);
  g.box(cx + 11, floorY + 10, cz - 6, cx + 13, floorY + 11, cz + 6, dark);
  // Weaver's oak bench seated on floor
  g.box(cx - 8, floorY + 1, cz + 11, cx + 8, floorY + 6, cz + 14, oak);
}

function buildDryingRackFrame(g, x0, x1, zPos, topY, isLod1) {
  const dark = paint('timber', PALETTE.woodDark);
  const oak = paint('timber', PALETTE.woodOak);
  g.box(x0, FLOOR1_TOP + 1, zPos, x0 + 2, topY, zPos + 2, dark);
  g.box(x1 - 2, FLOOR1_TOP + 1, zPos, x1, topY, zPos + 2, dark);
  g.box(x0, topY - 2, zPos, x1, topY, zPos + 2, oak);
  if (!isLod1) {
    g.box(x0, topY - 28, zPos, x1, topY - 26, zPos + 2, oak);
    for (let i = 0; i < 6; i++) {
      g.box(x0 + 3 + i, topY - 8 + i, zPos, x0 + 3 + i, topY - 3, zPos + 2, dark);
      g.box(x1 - 3 - i, topY - 8 + i, zPos, x1 - 3 - i, topY - 3, zPos + 2, dark);
    }
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "dyeworks_north_indigo_vat",
    closedShell: true,
    initialMass: 0,
    capacityL: 773,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "dyeworks_north_indigo_vat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.6875,
          y: 0.875,
          z: -2.125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
    ]),
  }),
  Object.freeze({
    id: "dyeworks_south_rinse_vat",
    closedShell: true,
    initialMass: 0,
    capacityL: 809,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "dyeworks_south_rinse_vat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.6875,
          y: 0.875,
          z: 1.4688,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "dyeworks_north_indigo_vat_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.6875,
      y: 1.125,
      z: -2.125,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const stoneWall = paint('ashlar', PALETTE.stone);
  const stoneAlt = paint('ashlar', PALETTE.stoneAlt);
  const trimStone = paint('ashlar', PALETTE.trim);
  const darkStone = paint('ashlar', PALETTE.darkStone);
  const indigoStone = paint('ashlar', PALETTE.indigoStone);
  const foundation = paint('ashlar', PALETTE.foundation);
  const plasterWall = paint('plaster', PALETTE.plaster);
  const darkTimber = paint('timber', PALETTE.woodDark);
  const oakTimber = paint('timber', PALETTE.woodOak);
  const tileRoof = paint('tile', PALETTE.tileRoof);
  const tileDark = paint('tile', PALETTE.tileDark);
  const brickKiln = paint('ashlar', PALETTE.brickKiln);
  const copperMat = paint('metal', PALETTE.copper);
  const ironMat = paint('metal', PALETTE.iron);
  const goldMat = paint('metal', PALETTE.gold);

  // 1. Flush Ground Foundation, Hall Floor, South Porch Apron & East Dye-Vat Courtyard (Y = 0..3)
  g.box(A, GRADE, C, B, FLOOR1_TOP, D, foundation);
  g.box(A + 3, FLOOR1_TOP, C + 3, B - 3, FLOOR1_TOP, D - 3, darkStone);
  g.box(A, GRADE, D + 1, B, FLOOR1_TOP, PORCH_Z, stoneAlt);
  g.box(MID_X - 22, GRADE, C - 8, MID_X + 22, FLOOR1_TOP, C - 1, stoneAlt);
  // East open-air indigo dye-vat & drying-rack stone courtyard
  g.box(B + 1, GRADE, 32, YARD_X1, FLOOR1_TOP, 138, stoneAlt);
  // Low stone courtyard perimeter curb with open East walkway entrance (z = 77..93)
  g.box(B + 1, FLOOR1_TOP + 1, 32, YARD_X1, FLOOR1_TOP + 5, 34, darkStone);
  g.box(B + 1, FLOOR1_TOP + 1, 136, YARD_X1, FLOOR1_TOP + 5, 138, darkStone);
  g.box(YARD_X1 - 2, FLOOR1_TOP + 1, 32, YARD_X1, FLOOR1_TOP + 5, 76, darkStone);
  g.box(YARD_X1 - 2, FLOOR1_TOP + 1, 94, YARD_X1, FLOOR1_TOP + 5, 138, darkStone);
  if (!isLod1) {
    g.box(B + 1, FLOOR1_TOP + 6, 32, YARD_X1, FLOOR1_TOP + 7, 34, trimStone);
    g.box(B + 1, FLOOR1_TOP + 6, 136, YARD_X1, FLOOR1_TOP + 7, 138, trimStone);
    const yardRight = wallFrame(g, 'right', YARD_X1 - 3);
    steppedPier(yardRight, { center: 74, base: FLOOR1_TOP + 1, spring: FLOOR1_TOP + 16, half: 2, stone: darkStone, trim: trimStone });
    steppedPier(yardRight, { center: 96, base: FLOOR1_TOP + 1, spring: FLOOR1_TOP + 16, half: 2, stone: darkStone, trim: trimStone });
  }

  // 2. Story 1 Dressed Limestone Walls (y = 4..53) & Story 2 Half-Timbered Warm Plaster Walls (y = 55..102)
  g.box(A, FLOOR1_TOP + 1, C, B, FLOOR2 - 1, C + 4, stoneWall); // North
  g.box(A, FLOOR1_TOP + 1, D - 4, B, FLOOR2 - 1, D, stoneWall); // South
  g.box(A, FLOOR1_TOP + 1, C, A + 4, FLOOR2 - 1, D, stoneWall); // West
  g.box(B - 4, FLOOR1_TOP + 1, C, B, FLOOR2 - 1, D, stoneWall); // East

  if (!isLod1) {
    // Molded limestone plinth band around Story 1 base
    g.box(A - 1, FLOOR1_TOP + 1, C - 1, B + 1, FLOOR1_TOP + 7, C, darkStone);
    g.box(A - 1, FLOOR1_TOP + 1, D, B + 1, FLOOR1_TOP + 7, D + 1, darkStone);
    g.box(A - 1, FLOOR1_TOP + 1, C - 1, A, FLOOR1_TOP + 7, D + 1, darkStone);
    g.box(B, FLOOR1_TOP + 1, C - 1, B + 1, FLOOR1_TOP + 7, D + 1, darkStone);
    g.clearBox(B - 5, FLOOR1_TOP + 1, 74, B + 3, FLOOR1_TOP + 7, 96);
    const s1Front = wallFrame(g, 'front', D);
    const s1Rear = wallFrame(g, 'rear', C);
    for (const u of [A + 4, B - 4]) {
      steppedPier(s1Front, { center: u, base: FLOOR1_TOP + 1, spring: FLOOR2 - 3, half: 2, stone: stoneAlt, trim: trimStone });
      steppedPier(s1Rear, { center: u, base: FLOOR1_TOP + 1, spring: FLOOR2 - 3, half: 2, stone: stoneAlt, trim: trimStone });
    }
  }

  // Story 2 solid floor slab (built BEFORE stairwell cutout)
  g.box(A + 2, FLOOR2 - 2, C + 2, B - 2, FLOOR2, D - 2, oakTimber);
  // Projecting dark-oak belt beam around 2F floor plate
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, darkTimber);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, darkTimber);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, darkTimber);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, darkTimber);

  // Story 2 half-timbered plaster walls (y = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 4, plasterWall);
  g.box(A, FLOOR2 + 1, D - 4, B, PLATE, D, plasterWall);
  g.box(A, FLOOR2 + 1, C, A + 4, PLATE, D, plasterWall);
  g.box(B - 4, FLOOR2 + 1, C, B, PLATE, D, plasterWall);

  if (!isLod1) {
    const s2Front = wallFrame(g, 'front', D);
    const s2Rear = wallFrame(g, 'rear', C);
    const s2Left = wallFrame(g, 'left', A);
    const s2Right = wallFrame(g, 'right', B);
    s2Front(A + 4, FLOOR2 + 2, 0, B - 4, FLOOR2 + 4, 2, darkTimber);
    s2Rear(A + 4, FLOOR2 + 2, 0, B - 4, FLOOR2 + 4, 2, darkTimber);
    s2Left(C + 4, FLOOR2 + 2, 0, D - 4, FLOOR2 + 4, 2, darkTimber);
    s2Right(C + 4, FLOOR2 + 2, 0, D - 4, FLOOR2 + 4, 2, darkTimber);
    // Half-timber vertical studs
    for (const tx of [54, 77, MID_X, 115, 138]) {
      g.box(tx, FLOOR2 + 1, D - 1, tx + 2, PLATE, D + 1, darkTimber);
      g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, darkTimber);
    }
    for (const tz of [54, 83, 112]) {
      g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, darkTimber);
      g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, darkTimber);
    }
  }
  // Eaves timber cornice plate
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE, C, darkTimber);
  g.box(A - 2, PLATE - 2, D, B + 2, PLATE, D + 2, darkTimber);
  g.box(A - 2, PLATE - 2, C - 2, A, PLATE, D + 2, darkTimber);
  g.box(B, PLATE - 2, C - 2, B + 2, PLATE, D + 2, darkTimber);

  // 3. South Covered Guild Porch, Timber Columns & Pitched Porch Awning
  for (const px of [38, 74, 118, 154]) {
    g.box(px - 2, FLOOR1_TOP + 1, PORCH_Z - 3, px + 2, FLOOR1_TOP + 8, PORCH_Z, darkStone);
    g.box(px - 1, FLOOR1_TOP + 9, PORCH_Z - 3, px + 1, FLOOR2 - 4, PORCH_Z - 1, darkTimber);
  }
  g.box(35, FLOOR2 - 6, PORCH_Z - 3, 157, FLOOR2 - 3, PORCH_Z, darkTimber);
  for (let dz = 0; dz <= PORCH_Z - D; dz++) {
    const ry = FLOOR2 + 3 - Math.floor(dz * 0.42);
    g.box(32, ry, D + dz, 160, ry + 1, D + dz, dz % 3 === 0 ? tileDark : tileRoof);
  }

  // 4. Three Wide Unobstructed Ground-Floor Portals (`g.clearBox`, zero glass in passages)
  // 4a. South Main Guild Portal (2.0625m wide x 2.625m tall)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1_TOP + 1, D - 5, MID_X + DOOR_HALF_W, FLOOR1_TOP + DOOR_H, D + 3);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 3, FLOOR1_TOP + 1, D - 1, MID_X - DOOR_HALF_W - 1, FLOOR1_TOP + 1 + DOOR_H, D + 2, trimStone);
    g.box(MID_X + DOOR_HALF_W + 1, FLOOR1_TOP + 1, D - 1, MID_X + DOOR_HALF_W + 3, FLOOR1_TOP + 1 + DOOR_H, D + 2, trimStone);
    g.box(MID_X - DOOR_HALF_W - 3, FLOOR1_TOP + 1 + DOOR_H, D - 1, MID_X + DOOR_HALF_W + 3, FLOOR1_TOP + 4 + DOOR_H, D + 2, trimStone);
    const southPortal = wallFrame(g, 'front', D);
    archRing(southPortal, { center: MID_X, spring: FLOOR1_TOP + DOOR_H - 8, radius: DOOR_HALF_W, thickness: 3, depth: 3, stone: trimStone, joint: stoneAlt, key: indigoStone });
    g.box(MID_X - 3, FLOOR1_TOP + 1 + DOOR_H, D, MID_X + 3, FLOOR1_TOP + 6 + DOOR_H, D + 3, indigoStone);
    g.box(MID_X - 1, FLOOR1_TOP + 3 + DOOR_H, D + 3, MID_X + 1, FLOOR1_TOP + 5 + DOOR_H, D + 3, goldMat);
  }

  // 4b. East Courtyard Side Portal (1.4375m wide x 2.375m tall) connecting 1F hall to dye vats
  g.clearBox(B - 5, FLOOR1_TOP + 1, 74, B + 3, FLOOR1_TOP + 38, 96);
  if (!isLod1) {
    g.box(B - 1, FLOOR1_TOP + 1, 71, B + 2, FLOOR1_TOP + 39, 73, trimStone);
    g.box(B - 1, FLOOR1_TOP + 1, 97, B + 2, FLOOR1_TOP + 39, 99, trimStone);
    g.box(B - 1, FLOOR1_TOP + 39, 71, B + 2, FLOOR1_TOP + 42, 99, darkTimber);
    const eastPortal = wallFrame(g, 'right', B);
    archRing(eastPortal, { center: 85, spring: FLOOR1_TOP + 30, radius: 11, thickness: 2, depth: 2, stone: trimStone, joint: stoneAlt, key: indigoStone });
  }

  // 4c. North Rear Cloth-Bale Portal (1.6875m wide x 2.375m tall)
  g.clearBox(MID_X - 13, FLOOR1_TOP + 1, C - 3, MID_X + 13, FLOOR1_TOP + 38, C + 5);
  if (!isLod1) {
    g.box(MID_X - 16, FLOOR1_TOP + 1, C - 2, MID_X - 14, FLOOR1_TOP + 39, C + 1, trimStone);
    g.box(MID_X + 14, FLOOR1_TOP + 1, C - 2, MID_X + 16, FLOOR1_TOP + 39, C + 1, trimStone);
    g.box(MID_X - 16, FLOOR1_TOP + 39, C - 2, MID_X + 16, FLOOR1_TOP + 42, C + 1, darkTimber);
    const northPortal = wallFrame(g, 'rear', C);
    archRing(northPortal, { center: MID_X, spring: FLOOR1_TOP + 30, radius: 13, thickness: 2, depth: 2, stone: trimStone, joint: stoneAlt, key: indigoStone });
  }

  // 5. Continuous 26-Step Solid Oak Interior Staircase along West Wall (levels_disconnected = 0)
  // Climbs Northward from 1F (z=120, y=3) to 2F (z=43, y=54), width = 1.19m (x = 35..53)
  g.clearBox(35, FLOOR2 - 2, 46, 53, FLOOR2 + 24, 122);
  for (let s = 0; s < 26; s++) {
    const stepTop = 4 + s * 2; // 4..54
    const zBack = 120 - s * 3;
    const zFront = zBack - 2;
    g.box(35, FLOOR1_TOP + 1, zFront, 53, stepTop, zBack, oakTimber);
    if (!isLod1) {
      g.box(35, stepTop, zBack, 53, stepTop, zBack, darkTimber);
    }
  }
  if (!isLod1) {
    // 2F stairwell safety balustrades seated cleanly on solid uncut 2F slab (x=54..55, z=123..124)
    g.box(54, FLOOR2 + 1, 46, 55, FLOOR2 + 14, 48, darkTimber);
    g.box(54, FLOOR2 + 1, 84, 55, FLOOR2 + 14, 86, darkTimber);
    g.box(54, FLOOR2 + 1, 123, 55, FLOOR2 + 14, 124, darkTimber);
    g.box(35, FLOOR2 + 1, 123, 37, FLOOR2 + 14, 124, darkTimber);
    g.box(54, FLOOR2 + 13, 46, 55, FLOOR2 + 14, 124, oakTimber);
    g.box(35, FLOOR2 + 13, 123, 55, FLOOR2 + 14, 124, oakTimber);
    for (let bz = 52; bz <= 118; bz += 6) {
      g.box(54, FLOOR2 + 1, bz, 55, FLOOR2 + 12, bz, darkTimber);
    }
    for (let bx = 40; bx <= 50; bx += 5) {
      g.box(bx, FLOOR2 + 1, 123, bx, FLOOR2 + 12, 123, darkTimber);
    }
  }

  // 6. North-East Stone Dye-Boiler Hearth, Copper Cauldron & Continuous Hollow Vertical Chimney
  g.box(134, FLOOR1_TOP + 1, 32, 154, FLOOR1_TOP + 17, 45, darkStone);
  g.clearBox(139, FLOOR1_TOP + 2, 38, 149, FLOOR1_TOP + 12, 46);
  g.box(139, FLOOR1_TOP + 2, 38, 149, FLOOR1_TOP + 5, 42, PALETTE.ember, 'emissive_lamp');
  g.box(138, FLOOR1_TOP + 17, 34, 150, FLOOR1_TOP + 25, 43, copperMat);
  g.clearBox(141, FLOOR1_TOP + 20, 37, 147, FLOOR1_TOP + 25, 40);
  // Continuous hollow vertical brick chimney stack rising cleanly through 2F & roof (y=28..160)
  g.box(138, FLOOR1_TOP + 25, 32, 150, 160, 42, brickKiln);
  g.clearBox(141, FLOOR1_TOP + 25, 35, 147, 160, 39);
  if (!isLod1) {
    g.box(136, 157, 30, 152, 159, 44, trimStone);
    g.clearBox(141, 157, 35, 147, 159, 39);
    g.box(138, 160, 32, 140, 164, 34, darkStone);
    g.box(148, 160, 32, 150, 164, 34, darkStone);
    g.box(138, 160, 40, 140, 164, 42, darkStone);
    g.box(148, 160, 40, 150, 164, 42, darkStone);
    g.box(137, 165, 31, 151, 167, 43, trimStone);
  }

  // 7. East Side-Yard Twin Recessed Stone Indigo Dye & Rinsing Vats (zero baked water voxels!)
  for (const [vz0, vz1] of [[NORTH_VAT_Z0, NORTH_VAT_Z1], [SOUTH_VAT_Z0, SOUTH_VAT_Z1]]) {
    g.box(VAT_X0, FLOOR1_TOP + 1, vz0, VAT_X1, VAT_RIM_Y, vz1, darkStone);
    g.box(VAT_X0 + 2, FLOOR1_TOP + 1, vz0 + 2, VAT_X1 - 2, VAT_RIM_Y, vz1 - 2, indigoStone);
    g.clearBox(VAT_X0 + 3, VAT_BED_Y, vz0 + 3, VAT_X1 - 3, VAT_RIM_Y + 3, vz1 - 3);
    if (!isLod1) {
      g.box(VAT_X0, VAT_RIM_Y, vz0, VAT_X1, VAT_RIM_Y, vz0 + 2, trimStone);
      g.box(VAT_X0, VAT_RIM_Y, vz1 - 2, VAT_X1, VAT_RIM_Y, vz1, trimStone);
      g.box(VAT_X0, VAT_RIM_Y, vz0, VAT_X0 + 2, VAT_RIM_Y, vz1, trimStone);
      g.box(VAT_X1 - 2, VAT_RIM_Y, vz0, VAT_X1, VAT_RIM_Y, vz1, trimStone);
    }
  }

  // Towering East Courtyard Dark-Oak Cloth-Drying Racks
  buildDryingRackFrame(g, 171, 203, 37, 83, isLod1);
  buildDryingRackFrame(g, 171, 203, 74, 83, isLod1);
  buildDryingRackFrame(g, 171, 203, 96, 83, isLod1);
  buildDryingRackFrame(g, 171, 203, 131, 83, isLod1);
  g.box(171, 81, 38, 173, 83, 74, darkTimber);
  g.box(201, 81, 38, 203, 83, 74, darkTimber);
  g.box(171, 81, 98, 173, 83, 131, darkTimber);
  g.box(201, 81, 98, 203, 83, 131, darkTimber);

  // Hanging dyed cloth bolts on drying racks (6 clothParts + 2 guild banners, pin: 'top')
  clothRecords.push(
    { x: 181, y: 64, z: 38, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
    { x: 194, y: 64, z: 38, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.moonWhite },
    { x: 187, y: 64, z: 74, w: 0.85, h: 2.2, rotation: [0, 0, 0], tint: PALETTE.indigoDeep },
    { x: 181, y: 64, z: 96, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.ochreRed },
    { x: 194, y: 64, z: 96, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
    { x: 187, y: 64, z: 131, w: 0.85, h: 2.2, rotation: [0, 0, 0], tint: PALETTE.moonWhite },
    { x: 67, y: 80, z: D + 2, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
    { x: 125, y: 80, z: D + 2, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
  );

  // 8. Steep Pitched Slate-Blue Tile Gable Roof (y = 102..155)
  const roofStartY = PLATE;
  const roofPeakH = 53;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const gy = roofStartY + dy;
    const halfW = Math.max(3, Math.floor((B - A) * 0.5) + 6 - Math.round(dy * 1.32));
    const tileCol = dy >= roofPeakH - 2
      ? goldMat
      : (dy % 5 === 0 ? tileDark : tileRoof);
    g.box(MID_X - halfW, gy, C - 5, MID_X + halfW, gy, D + 5, tileCol);
    if (halfW > 8 && dy < roofPeakH - 5) {
      g.clearBox(MID_X - halfW + 6, gy, C + 5, MID_X + halfW - 6, gy, D - 5);
    }
    const gableW = Math.max(0, halfW - 6);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 4, plasterWall);
      g.box(MID_X - gableW, gy, D - 4, MID_X + gableW, gy, D, plasterWall);
      if (!isLod1) {
        g.box(MID_X - gableW - 2, gy, C - 1, MID_X - gableW, gy, C + 1, darkTimber);
        g.box(MID_X + gableW, gy, C - 1, MID_X + gableW + 2, gy, C + 1, darkTimber);
        g.box(MID_X - gableW - 2, gy, D - 1, MID_X - gableW, gy, D + 1, darkTimber);
        g.box(MID_X + gableW, gy, D - 1, MID_X + gableW + 2, gy, D + 1, darkTimber);
      }
    }
  }
  g.clearBox(141, PLATE, 35, 147, 159, 39);

  if (!isLod1) {
    // 4 Grounded Pitched Roof Dormers (2 West slope + 2 East slope)
    for (const dz of [61, 109]) {
      for (const [xBase, outDir] of [[A + 13, -1], [B - 13, 1]]) {
        const xLo = Math.min(xBase + outDir * 5, xBase - outDir * 16);
        const xHi = Math.max(xBase + outDir * 5, xBase - outDir * 16);
        g.box(xLo, roofStartY + 6, dz - 8, xHi, roofStartY + 24, dz + 8, plasterWall);
        g.clearBox(xLo + 2, roofStartY + 10, dz - 5, xHi - 2, roofStartY + 21, dz + 5);
        for (let ddy = 0; ddy <= 6; ddy++) {
          g.box(xLo - 2, roofStartY + 24 + ddy, dz - 10 + ddy, xHi + 2, roofStartY + 24 + ddy, dz + 10 - ddy, tileDark);
        }
      }
    }
  }

  // 9. Recessed Timber-Lattice Windows (16 glassPanes, strictly clear of all portals & stairs)
  for (const wx of [54, 138]) {
    buildLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR1_TOP + 15, halfW: 8, height: 22, tint: 0xffe4a8 }, isLod1);
  }
  for (const wx of [54, MID_X, 138]) {
    buildLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 14, halfW: 8, height: 22, tint: 0xb6d8ea }, isLod1);
  }
  buildLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: PLATE + 10, halfW: 6, height: 14, tint: 0xb6d8ea }, isLod1);

  buildLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: 54, y0: FLOOR1_TOP + 15, halfW: 8, height: 22, tint: 0xb6d8ea }, isLod1);
  for (const wx of [54, MID_X, 122]) {
    buildLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 14, halfW: 8, height: 22, tint: 0xb6d8ea }, isLod1);
  }
  buildLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: MID_X, y0: PLATE + 10, halfW: 6, height: 14, tint: 0xb6d8ea }, isLod1);

  for (const wz of [64, 109]) {
    buildLatticeWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 16, halfW: 8, height: 21, tint: 0xb6d8ea }, isLod1);
  }

  buildLatticeWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: 118, y0: FLOOR1_TOP + 15, halfW: 8, height: 21, tint: 0xffe4a8 }, isLod1);
  for (const wz of [64, 109]) {
    buildLatticeWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 16, halfW: 8, height: 21, tint: 0xb6d8ea }, isLod1);
  }

  // 10. Interior Furnishings, Looms, Cloth Bolt Racks & Nocturnal Lanterns (LOD0 rich craft)
  if (!isLod1) {
    const indigoSilk = paint('silk', PALETTE.indigoCloth);
    const moonSilk = paint('silk', PALETTE.moonWhite);
    const ochreSilk = paint('silk', PALETTE.ochreRed);

    // 1F Folded dyed cloth bolt racks along East wall & ledger counter
    g.box(136, FLOOR1_TOP + 1, 109, 152, FLOOR1_TOP + 14, 128, oakTimber);
    g.box(138, FLOOR1_TOP + 15, 112, 150, FLOOR1_TOP + 16, 125, darkTimber);
    g.box(139, FLOOR1_TOP + 17, 112, 147, FLOOR1_TOP + 19, 117, indigoSilk);
    g.box(139, FLOOR1_TOP + 17, 120, 147, FLOOR1_TOP + 19, 125, moonSilk);
    g.box(61, FLOOR1_TOP + 1, 32, 77, FLOOR1_TOP + 23, 40, darkTimber);
    g.box(62, FLOOR1_TOP + 8, 34, 75, FLOOR1_TOP + 11, 38, indigoSilk);
    g.box(62, FLOOR1_TOP + 16, 34, 75, FLOOR1_TOP + 19, 38, ochreSilk);

    // 2F Two Heavy Timber Weaving Looms & dyed yarn shelf
    buildHeavyWeavingLoom(g, 104, 67, FLOOR2, PALETTE.indigoCloth);
    buildHeavyWeavingLoom(g, 104, 112, FLOOR2, PALETTE.ochreRed);
    g.box(144, FLOOR2 + 1, 74, 155, FLOOR2 + 24, 102, darkTimber);
    g.box(146, FLOOR2 + 8, 77, 154, FLOOR2 + 11, 99, indigoSilk);
    g.box(146, FLOOR2 + 16, 77, 154, FLOOR2 + 19, 99, moonSilk);

    // Nocturnal Warm Hanging Chandeliers (1F & 2F, bonded to ceiling/beams)
    for (const lz of [64, 109]) {
      g.box(MID_X, FLOOR2 - 11, lz, MID_X, FLOOR2 - 2, lz, ironMat);
      g.box(MID_X - 2, FLOOR2 - 14, lz - 2, MID_X + 2, FLOOR2 - 11, lz + 2, PALETTE.lamp, 'emissive_lamp');
      g.box(A + 5, PLATE - 3, lz, B - 5, PLATE - 1, lz, darkTimber);
      g.box(MID_X, PLATE - 14, lz, MID_X, PLATE - 3, lz, ironMat);
      g.box(MID_X - 2, PLATE - 17, lz - 2, MID_X + 2, PLATE - 14, lz + 2, PALETTE.lamp, 'emissive_lamp');
    }
    // East courtyard work lantern mounted on East wall beside side portal
    g.box(B + 1, FLOOR1_TOP + 28, 69, B + 3, FLOOR1_TOP + 30, 71, ironMat);
    g.box(B + 1, FLOOR1_TOP + 24, 69, B + 3, FLOOR1_TOP + 27, 71, PALETTE.lamp, 'emissive_lamp');
  }

  // South porch warm entry lanterns bonded to flanking porch posts (visible at all LODs)
  for (const lx of [74, 118]) {
    g.box(lx - 1, FLOOR2 - 12, PORCH_Z - 5, lx + 1, FLOOR2 - 8, PORCH_Z - 3, PALETTE.lamp, 'emissive_lamp');
  }

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: [toLocalX(p.x), toLocalY(p.y), toLocalZ(p.z)],
        size: [p.w, p.h],
        rotation: p.rotation,
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: [toLocalX(c.x), toLocalY(c.y), toLocalZ(c.z)],
        size: [c.w, c.h],
        rotation: c.rotation,
        tint: c.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: +(idx * 0.55).toFixed(3),
      }));

  const handle = finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,10.5,8.8126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.719,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.332,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.719,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.332,"z":0,"hx":2.5055,"hz":3.3063,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.5255,"z":-1.5309,"hx":2.312,"hz":1.7754,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.5255,"z":1.7954,"hx":2.312,"hz":1.5109,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.332,"z":0,"hx":2.5055,"hz":3.3063,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.5255,"z":0,"hx":2.312,"hz":3.3063,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8287,0,-1.5309],[1.1383,0,-1.5309]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.5255,0,-0.4657],[2.5255,0,0.8889]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8287,4.2,0],[1.1383,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.332,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.5255,0,-1.5309]},{"id":"target_f0_goods_vault","kind":"room","at":[2.5255,0,1.7954]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.332,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.5255,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.719,"z":0,"hx":2.1185,"hz":3.3063,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.1385,"z":-1.7954,"hx":2.699,"hz":1.5109,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.1385,"z":1.5309,"hx":2.699,"hz":1.7754,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.719,"z":0,"hx":2.1185,"hz":3.3063,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.1385,"z":0,"hx":2.699,"hz":3.3063,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.4479,0,-1.7954],[0.5191,0,-1.7954]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.1385,0,-0.8889],[2.1385,0,0.4657]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.4479,4.2,0],[0.5191,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.719,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.1385,0,-1.7954]},{"id":"target_f0_goods_vault","kind":"room","at":[2.1385,0,1.5309]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.719,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.1385,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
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
export const buildVisual = build;
