/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_hundred_herb_apothecary.js
 * Session 5 Unified Standard (Variant B) In-Place 0.0625m Architectural Refinement:
 * `c8_shop_hundred_herb_apothecary` - 百草药房与炼药室
 * (Hundred-Herb Apothecary & Alchemy Shop).
 *
 * Key Upgrades:
 *  1. 0.0625m (1/16m) Fine Voxel Grid (1.6x proportional scale-up from 0.10m): preserves exact
 *     2-story mossy-ashlar & camphorwood half-timber apothecary silhouette, steep celadon
 *     glazed-tile gable roof with twin South skylight dormers, West stone decoction alembic
 *     furnace & masonry chimney, vine-draped South rain porch with planter boxes, 2F botanical
 *     balcony, cantilevered forged-iron mortar-and-pestle signboard, continuous 17-step solid
 *     camphorwood North-wall staircase connecting 1F and 2F, hundred-drawer herb cabinet, dry
 *     stone herb-rinsing basin (`waterLayout` v2), 16 glazed windows (`glassPanes`), and 6
 *     botanical awnings & banners (`clothParts`).
 *  2. `paint()` Surface Craft (`VoxelV3SurfaceCraft.js`) with band-quantized vertical weathering
 *     (`shadeColorHex`) across mossy stone, parchment plaster, camphorwood, celadon roof tiles,
 *     and furnace brick while merging hidden `y = 0` apron underside for clean vertex budget.
 *  3. 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`): adds stepped mossy-
 *     ashlar corner piers and arched stone-and-camphorwood portal rings framing the South main
 *     shop entrance, North rear decoction doorway, and 2F South botanical balcony doorway.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_hundred_herb_apothecary';

const VS = 0.0625; // 62.5mm (1/16m) mossy-ashlar, camphorwood & celadon-tile grain
const GRID_W = 205; // 12.8125m grid width
const GRID_H = 180; // 11.25m grid height
const GRID_D = 180; // 11.25m grid depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 2; // Flush 1F Apothecary Dispensary floor = 0.125m
const FLOOR2 = 56; // 2F Herb-Drying & Maceration Loft slab top = 3.50m
const PLATE = 107; // Celadon gable roof eave plate = 6.6875m

// Main 2-story apothecary shop footprint (1.6x scaled)
const A = 32; // West wall (exterior decoction chimney x = 22..32)
const B = 173; // East wall
const C = 32; // North rear wall (interior camphorwood staircase runs z = 38..56)
const D = 141; // South front wall (vine-draped porch & 2F balcony z = 141..155)
const MID_X = Math.floor((A + B) / 2); // 102

// Primary South Main Apothecary Portal (2.0625m wide x 2.50m tall clear opening)
const DOOR_HALF_W = 16;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = 40; // 40 cells = 2.50m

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

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  floor1: FLOOR1,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '百草药房与炼药室',
  nameZh: '百草药房与炼药室',
  nameEn: 'Hundred-Herb Apothecary & Alchemy Shop',
  shortName: 'shop_hundred_herb_apothecary',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'premises_apothecary_lab',
  massingTopology: 'half_timber_apothecary_with_herb_porch',
  roofStyle: 'steep_celadon_tile_gable_with_dormers',
  lore: '苔石基座与樟木半木立面的百草药铺：门廊藤蔓垂翠、锻铁研钵招牌高悬，临街药瓶橱窗映出暖金与碧绿微光；一层设百草药斗墙、抓药柜台、净草石槽与西侧炼药蒸馏炉，北墙十七级樟木梯直通二层倒挂晾草与配药阁楼。',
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
  doorW: +(DOOR_W * VS).toFixed(2),
  doorH: +(DOOR_H * VS).toFixed(2),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(2),
    +((PLATE - FLOOR2) * VS).toFixed(2),
  ]),
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1 + 1,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_apothecary_portal',
      side: 'south',
      x: toLocalX(MID_X),
      y: toLocalY(FLOOR1),
      z: toLocalZ(D),
      clearWidthM: +(DOOR_W * VS).toFixed(2),
      clearHeightM: +(DOOR_H * VS).toFixed(2),
    }),
    Object.freeze({
      id: 'north_decoction_yard_door',
      side: 'north',
      x: toLocalX(150),
      y: toLocalY(FLOOR1),
      z: toLocalZ(C),
      clearWidthM: 1.3,
      clearHeightM: 2.4,
    }),
    Object.freeze({
      id: 'south_herb_balcony_door',
      side: 'south',
      x: toLocalX(MID_X),
      y: toLocalY(FLOOR2),
      z: toLocalZ(D),
      clearWidthM: 1.5,
      clearHeightM: 2.3,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'north_camphorwood_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      stepCount: 17,
      riseMeters: 0.20,
      treadMeters: 0.30,
      start: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR1), z: toLocalZ(46) }),
      end: Object.freeze({ x: toLocalX(133), y: toLocalY(FLOOR2), z: toLocalZ(46) }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_dispensary_hall_1f',
      name: '一层百草药柜与炼药大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 2),
    }),
    Object.freeze({
      id: 'herb_drying_and_maceration_loft_2f',
      name: '二层晾药与配药阁楼',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(PLATE - 2),
    }),
    Object.freeze({
      id: 'south_botanical_balcony_2f',
      name: '二层南侧药草花台露台',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(PLATE),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_apothecary_shop',
    kind: 'door',
    label: '百草药铺正门',
    approachLocal: makePose(MID_X, FLOOR1 + 1, D + 10, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - 10, 0),
  }),
  Object.freeze({
    id: 'door_north_decoction_yard',
    kind: 'door',
    label: '后坊炮制侧门',
    approachLocal: makePose(150, FLOOR1 + 1, C - 8, 0),
    contactLocal: makePose(150, FLOOR1 + 1, C, 0),
    exitLocal: makePose(150, FLOOR1 + 1, C + 8, Math.PI),
  }),
  Object.freeze({
    id: 'storage_hundred_herb_drawers',
    kind: 'storage',
    label: '百草樟木药斗墙',
    approachLocal: makePose(154, FLOOR1 + 1, 99, Math.PI * 0.5),
    contactLocal: makePose(163, FLOOR1 + 19, 99, Math.PI * 0.5),
    exitLocal: makePose(147, FLOOR1 + 1, 99, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_loft_drying_racks',
    kind: 'storage',
    label: '二层干草药罐架',
    approachLocal: makePose(138, FLOOR2 + 1, 99, Math.PI * 0.5),
    contactLocal: makePose(154, FLOOR2 + 14, 99, Math.PI * 0.5),
    exitLocal: makePose(131, FLOOR2 + 1, 99, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_alembic_decoction',
    kind: 'station',
    label: '炼药蒸馏炉与研钵台',
    approachLocal: makePose(54, FLOOR1 + 1, 90, -Math.PI * 0.5),
    contactLocal: makePose(42, FLOOR1 + 14, 90, -Math.PI * 0.5),
    exitLocal: makePose(61, FLOOR1 + 1, 90, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_herb_formulary_ledger',
    kind: 'text',
    label: '抓药方剂典册柜台',
    approachLocal: makePose(115, FLOOR1 + 1, 102, Math.PI * 0.5),
    contactLocal: makePose(128, FLOOR1 + 14, 102, Math.PI * 0.5),
    exitLocal: makePose(109, FLOOR1 + 1, 102, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_showcase_apothecary_lamps',
    kind: 'light',
    label: '药铺橱窗暖灯与门廊吊灯',
    approachLocal: makePose(77, FLOOR1 + 1, D + 10, Math.PI),
    contactLocal: makePose(77, FLOOR1 + 29, D + 2, Math.PI),
    exitLocal: makePose(77, FLOOR1 + 1, D + 13, 0),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'hundred_herb_apothecary_shop',
  storageProfile: Object.freeze({
    kind: 'apothecary_herb_cabinet',
    slots: 36,
  }),
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'hundred_drawer_camphorwood_cabinet',
    'dispensing_counter_and_mortar',
    'west_decoction_alembic_furnace',
    'herb_rinsing_stone_basin',
    'botanical_display_showcase_windows',
    'cantilevered_mortar_signboard',
    'hanging_dried_herb_bundles',
    'maceration_elixir_tables',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_apothecary_shop',
      kind: 'door',
      socket: 'door_south_apothecary_shop',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_north_decoction_yard',
      kind: 'door',
      socket: 'door_north_decoction_yard',
      at: Object.freeze([toLocalX(150), toLocalY(FLOOR1 + 1), toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'storage_hundred_herb_drawers',
      kind: 'storage',
      socket: 'storage_hundred_herb_drawers',
      slots: 20,
      accepts: Object.freeze(['herb', 'reagent', 'powder', 'potion']),
      at: Object.freeze([toLocalX(163), toLocalY(FLOOR1 + 19), toLocalZ(99)]),
    }),
    Object.freeze({
      id: 'storage_loft_drying_racks',
      kind: 'storage',
      socket: 'storage_loft_drying_racks',
      slots: 16,
      accepts: Object.freeze(['dried_herb', 'tincture', 'elixir', 'jar']),
      at: Object.freeze([toLocalX(154), toLocalY(FLOOR2 + 14), toLocalZ(99)]),
    }),
    Object.freeze({
      id: 'station_alembic_decoction',
      kind: 'station',
      domain: 'alchemy',
      socket: 'station_alembic_decoction',
      at: Object.freeze([toLocalX(42), toLocalY(FLOOR1 + 14), toLocalZ(90)]),
    }),
    Object.freeze({
      id: 'text_herb_formulary_ledger',
      kind: 'text',
      socket: 'text_herb_formulary_ledger',
      at: Object.freeze([toLocalX(128), toLocalY(FLOOR1 + 14), toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'light_showcase_apothecary_lamps',
      kind: 'light',
      socket: 'light_showcase_apothecary_lamps',
      at: Object.freeze([toLocalX(77), toLocalY(FLOOR1 + 29), toLocalZ(D + 2)]),
    }),
  ]),
});

// 3D Water Layout v2 for the dry-carved interior stone herb-rinsing basin (x = 38..54, z = 61..74)


// Mossy Ashlar, Camphorwood, Celadon Tile & Botanical Apothecary Palette
const PAL = Object.freeze({
  plinthDark: 0x454e47,
  plinthMid: 0x5c675e,
  stoneMain: 0x778278,
  stoneTrim: 0x9aa499,
  furnaceBrick: 0x8f4c36,
  plasterBase: 0xe6e0cf,
  camphorDark: 0x4b3622,
  camphorMid: 0x6b4e33,
  camphorLight: 0x96734e,
  floorTile: 0x9d8463,
  plankLoft: 0x8a6946,
  roofCeladon: 0x446654,
  roofDark: 0x2f493b,
  shutterGreen: 0x3b6952,
  awningGreen: 0x3f7356,
  awningCream: 0xf0ead8,
  vineDark: 0x315e2f,
  herbGreen: 0x4e8c4a,
  calendula: 0xe0a23a,
  lavender: 0x8a5db8,
  planterClay: 0x9c5539,
  elixirEmerald: 0x52b879,
  elixirRuby: 0xc94444,
  elixirAmber: 0xe3a83b,
  jarPorcelain: 0xe4e8e2,
  ironDark: 0x2d3330,
  brassGold: 0xd4a44c,
  copperKettle: 0xb86d3e,
  amberGlow: 0xffe07d,
  emeraldGlow: 0x9af0b8,
  hearthEmber: 0xeb6e2d,
});

function weatherMat(fn, yMin, yMax, lo = 0.89, hi = 1.08, bandShift = 2) {
  const span = Math.max(1, yMax - yMin);
  return (x, y, z) => {
    const qy = (y >> bandShift) << bandShift;
    const t = Math.max(0, Math.min(1, (qy - yMin) / span));
    return shadeColorHex(fn(x, y, z), lo + t * (hi - lo));
  };
}

function buildApothecaryWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint, frameMat, shutterMat } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, frameMat);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, frameMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, frameMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, frameMat);
      if (shutterMat) {
        g.box(plane + outDir * 2, y0, centerU - halfW - 3, plane + outDir * 2, y0 + height, centerU - halfW - 1, shutterMat);
        g.box(plane + outDir * 2, y0, centerU + halfW + 1, plane + outDir * 2, y0 + height, centerU + halfW + 3, shutterMat);
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, frameMat);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, frameMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, frameMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, frameMat);
      if (shutterMat) {
        g.box(centerU - halfW - 3, y0, plane + outDir * 2, centerU - halfW - 1, y0 + height, plane + outDir * 2, shutterMat);
        g.box(centerU + halfW + 1, y0, plane + outDir * 2, centerU + halfW + 3, y0 + height, plane + outDir * 2, shutterMat);
      }
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || PAL.amberGlow,
  });
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "herb_rinsing_stone_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 190,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "herb_rinsing_stone_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.5,
          y: 0.8125,
          z: -1.4375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthDark = paint('ashlar', PAL.plinthDark);
  const plinthMid = weatherMat(paint('ashlar', PAL.plinthMid), 0, 12, 0.90, 1.07, 2);
  const stoneMain = weatherMat(paint('ashlar', PAL.stoneMain), 0, 168, 0.89, 1.08, 2);
  const stoneTrim = paint('ashlar', PAL.stoneTrim);
  const furnaceBrick = weatherMat(paint('ashlar', PAL.furnaceBrick), 2, 24, 0.90, 1.07, 2);
  const plasterBase = weatherMat(paint('plaster', PAL.plasterBase), 18, 160, 0.90, 1.08, 2);
  const camphorDark = weatherMat(paint('timber', PAL.camphorDark), 2, 160, 0.90, 1.07, 3);
  const camphorMid = weatherMat(paint('timber', PAL.camphorMid), 2, 110, 0.91, 1.07, 3);
  const camphorLight = paint('timber', PAL.camphorLight);
  const floorTile = paint('ashlar', PAL.floorTile);
  const plankLoft = paint('timber', PAL.plankLoft);
  const roofCeladon = weatherMat(paint('tile', PAL.roofCeladon), 104, 164, 0.89, 1.09, 2);
  const roofDark = weatherMat(paint('tile', PAL.roofDark), 104, 164, 0.89, 1.08, 2);
  const shutterGreen = paint('timber', PAL.shutterGreen);
  const vineDark = paint('fur', PAL.vineDark);
  const herbGreen = paint('fur', PAL.herbGreen);
  const calendula = paint('silk', PAL.calendula);
  const lavender = paint('silk', PAL.lavender);
  const planterClay = paint('ashlar', PAL.planterClay);
  const elixirEmerald = paint('glaze', PAL.elixirEmerald);
  const elixirRuby = paint('glaze', PAL.elixirRuby);
  const elixirAmber = paint('glaze', PAL.elixirAmber);
  const jarPorcelain = paint('glaze', PAL.jarPorcelain);
  const ironDark = paint('metal', PAL.ironDark);
  const brassGold = paint('metal', PAL.brassGold);
  const copperKettle = paint('metal', PAL.copperKettle);

  const frames = {
    front: wallFrame(g, 'front', D),
    rear: wallFrame(g, 'rear', C),
    left: wallFrame(g, 'left', A),
    right: wallFrame(g, 'right', B),
  };

  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Ground Mossy-Ashlar Street Apron & 1F Apothecary Floor (y = 0..2, bufMinY === 0)
  // Merge hidden y=0 underside flat for clean vertex budget; paint() on y=1..FLOOR1
  g.box(A - 16, 0, C - 13, B + 13, 0, D + 22, PAL.plinthDark);
  g.box(A - 16, 1, C - 13, B + 13, FLOOR1, D + 22, plinthMid);
  g.box(A + 5, FLOOR1, C + 5, B - 5, FLOOR1, D - 5, floorTile);

  // 2. Perimeter Walls: Lower Mossy-Stone Dado + Warm Parchment Plaster & Camphorwood Half-Timber
  const wallT = 5;
  // Lower stone dado (y = 3..18)
  g.box(A, FLOOR1 + 1, D - wallT + 1, B, 18, D, stoneMain);
  g.box(A, FLOOR1 + 1, C, B, 18, C + wallT - 1, stoneMain);
  g.box(A, FLOOR1 + 1, C, A + wallT - 1, 18, D, stoneMain);
  g.box(B - wallT + 1, FLOOR1 + 1, C, B, 18, D, stoneMain);
  // Stone trim band at y = 18..19
  g.box(A - 1, 18, C - 1, B + 1, 19, C, stoneTrim);
  g.box(A - 1, 18, D, B + 1, 19, D + 1, stoneTrim);
  g.box(A - 1, 18, C - 1, A, 19, D + 1, stoneTrim);
  g.box(B, 18, C - 1, B + 1, 19, D + 1, stoneTrim);

  // Upper 1F & 2F Warm Parchment Plaster Walls (y = 19..PLATE)
  g.box(A, 19, D - wallT + 1, B, PLATE, D, plasterBase);
  g.box(A, 19, C, B, PLATE, C + wallT - 1, plasterBase);
  g.box(A, 19, C, A + wallT - 1, PLATE, D, plasterBase);
  g.box(B - wallT + 1, 19, C, B, PLATE, D, plasterBase);

  // Horizontal & Vertical Camphorwood Half-Timber Framing
  for (const by of [FLOOR2 - 2, FLOOR2 + 24, PLATE - 2]) {
    g.box(A, by, D - wallT + 1, B, by + 2, D, camphorDark);
    g.box(A, by, C, B, by + 2, C + wallT - 1, camphorDark);
    g.box(A, by, C, A + wallT - 1, by + 2, D, camphorDark);
    g.box(B - wallT + 1, by, C, B, by + 2, D, camphorDark);
  }
  for (let x = A; x <= B; x += 22) {
    const px = Math.min(x, B - 2);
    g.box(px, 19, D - wallT + 1, px + 2, PLATE, D, camphorDark);
    g.box(px, 19, C, px + 2, PLATE, C + wallT - 1, camphorDark);
  }
  for (let z = C; z <= D; z += 22) {
    const pz = Math.min(z, D - 2);
    g.box(A, 19, pz, A + wallT - 1, PLATE, pz + 2, camphorDark);
    g.box(B - wallT + 1, 19, pz, B, PLATE, pz + 2, camphorDark);
  }

  // 6.25cm ArchitecturalRelief steppedPier mossy-ashlar corner buttresses (grounded to y = 1)
  for (const u of [A + 2, B - 2]) {
    steppedPier(frames.front, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 4, half: 4, stone: PAL.plinthDark, trim: PAL.stoneTrim });
    steppedPier(frames.rear, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 4, half: 4, stone: PAL.plinthDark, trim: PAL.stoneTrim });
  }
  for (const u of [C + 2, D - 2]) {
    steppedPier(frames.left, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 4, half: 4, stone: PAL.plinthDark, trim: PAL.stoneTrim });
    steppedPier(frames.right, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 4, half: 4, stone: PAL.plinthDark, trim: PAL.stoneTrim });
  }

  // 3. South Vine-Draped Rain Porch, Botanical Planters, Cantilevered Mortar Signboard & 2F Balcony
  const px0 = 70;
  const px1 = 134;
  const pz1 = D + 14; // 155
  // 4 Porch camphorwood support posts grounded from y = 1 to FLOOR2
  for (const bx of [px0, MID_X - 18, MID_X + 16, px1 - 2]) {
    g.box(bx, 1, pz1 - 3, bx + 2, FLOOR2 - 1, pz1 - 1, camphorDark);
    g.box(bx, 1, pz1 - 3, bx + 2, 10, pz1 - 1, plinthDark);
  }
  // Porch header beam & creeping botanical vines
  g.box(px0, FLOOR2 - 3, pz1 - 3, px1, FLOOR2 - 1, pz1 - 1, camphorDark);
  if (!isLod1) {
    g.box(px0 + 3, FLOOR2 - 6, pz1 - 1, px0 + 16, FLOOR2 - 3, pz1, vineDark);
    g.box(px1 - 16, FLOOR2 - 6, pz1 - 1, px1 - 3, FLOOR2 - 3, pz1, vineDark);
    g.box(px0, 22, pz1 - 1, px0 + 2, FLOOR2 - 5, pz1, herbGreen);
    g.box(px1 - 2, 22, pz1 - 1, px1, FLOOR2 - 5, pz1, herbGreen);
  }
  // 2F South Botanical Balcony Deck & Camphorwood Balustrade
  g.box(px0 - 2, FLOOR2 - 2, D, px1 + 2, FLOOR2, pz1, camphorMid);
  g.box(px0, FLOOR2 + 1, pz1 - 1, px1, FLOOR2 + 3, pz1, camphorDark);
  g.box(px0, FLOOR2 + 13, pz1 - 1, px1, FLOOR2 + 14, pz1, camphorLight);
  for (let x = px0; x <= px1; x += 6) {
    g.box(x, FLOOR2 + 3, pz1 - 1, x + 2, FLOOR2 + 13, pz1, camphorMid);
  }
  for (const sx of [px0, px1]) {
    g.box(sx, FLOOR2 + 1, D + 2, sx + 1, FLOOR2 + 3, pz1, camphorDark);
    g.box(sx, FLOOR2 + 13, D + 2, sx + 1, FLOOR2 + 14, pz1, camphorLight);
    for (let z = D + 3; z <= pz1 - 3; z += 6) {
      g.box(sx, FLOOR2 + 3, z, sx + 1, FLOOR2 + 13, z + 2, camphorMid);
    }
  }
  // Porch warm hanging shop lanterns (bonded to header beam)
  for (const lx of [MID_X - 18, MID_X + 16]) {
    g.box(lx, FLOOR2 - 9, pz1 - 3, lx + 2, FLOOR2 - 5, pz1 - 1, PAL.amberGlow, 'emissive_lamp');
  }
  // Cantilevered Forged-Iron Mortar-and-Pestle Signboard (anchored solidly to West porch post)
  g.box(px0 - 10, FLOOR2 - 10, pz1 - 3, px0, FLOOR2 - 8, pz1 - 1, ironDark);
  g.box(px0 - 8, FLOOR2 - 19, pz1 - 3, px0 - 2, FLOOR2 - 11, pz1 - 1, brassGold);
  g.box(px0 - 6, FLOOR2 - 22, pz1 - 3, px0 - 3, FLOOR2 - 20, pz1 - 1, PAL.amberGlow, 'emissive_lamp');

  // Ground-floor Botanical Herb Planter Boxes flanking showcase windows (grounded to y = 1)
  for (const [fx0, fx1] of [[38, 67], [138, 166]]) {
    g.box(fx0, 3, D + 2, fx1, 10, D + 8, planterClay);
    g.box(fx0 + 2, 11, D + 3, fx1 - 2, 14, D + 7, herbGreen);
    if (!isLod1) {
      for (let fx = fx0 + 3; fx <= fx1 - 3; fx += 6) {
        g.box(fx, 15, D + 3, fx + 2, 16, D + 6, (fx % 12 === 0) ? calendula : lavender);
      }
    }
  }

  // 4. 2F Loft Floor Slab & Continuous 17-Step Camphorwood Interior Staircase
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D - 5, camphorDark);
  g.box(A + 5, FLOOR2, C + 5, B - 5, FLOOR2, D - 5, plankLoft);

  // Carve generous stairwell opening along North wall (x = 51..135, z = 38..56)
  g.clearBox(51, FLOOR2 - 2, 38, 135, PLATE - 3, 56);

  // Build continuous 17-step solid camphorwood staircase (West -> East)
  // Step i = 0..16: tread = 5 cells (0.3125m), width = 19 cells (1.1875m)
  // Step 16 top = FLOOR2 (56), meeting uncut 2F slab at x = 136!
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 51 + i * 5;
    const sx1 = sx0 + 4;
    const sy = FLOOR1 + Math.round(((i + 1) * (FLOOR2 - FLOOR1)) / 17);
    g.box(sx0, FLOOR1 + 1, 38, sx1, sy - 1, 56, camphorDark);
    g.box(sx0, sy, 38, sx1, sy, 56, camphorLight);
    // Outer camphorwood stair balustrade anchored onto each step
    g.box(sx0, sy + 1, 56, sx1, sy + 8, 56, camphorMid);
    g.box(sx0, sy + 9, 56, sx1, sy + 10, 56, camphorDark);
  }

  // 2F Stairwell Protective Camphorwood Balustrade seated outside cutout on uncut 2F slab
  g.box(49, FLOOR2 + 1, 57, 135, FLOOR2 + 3, 58, camphorDark);
  g.box(49, FLOOR2 + 13, 57, 135, FLOOR2 + 14, 58, camphorLight);
  for (let x = 49; x <= 135; x += 8) {
    g.box(x, FLOOR2 + 3, 57, x + 2, FLOOR2 + 13, 58, camphorMid);
  }
  g.box(49, FLOOR2 + 1, 38, 50, FLOOR2 + 3, 58, camphorDark);
  g.box(49, FLOOR2 + 13, 38, 50, FLOOR2 + 14, 58, camphorLight);
  for (let z = 38; z <= 56; z += 6) {
    g.box(49, FLOOR2 + 3, z, 50, FLOOR2 + 13, z + 2, camphorMid);
  }

  // 5. Steep Celadon Glazed-Tile Gable Roof, Half-Timber Gables & Skylight Dormers
  const overhang = 5;
  const rx0 = A - overhang;
  const rx1 = B + overhang;
  const rz0 = C - overhang;
  const rz1 = D + overhang;
  const ridgeZ = Math.floor((C + D) / 2); // 86
  const halfSpan = Math.max(ridgeZ - rz0, rz1 - ridgeZ); // 60
  const peakH = 53; // Ridge at PLATE + 53 = 160 (10.0m)

  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = PLATE + Math.round((halfSpan - dz) * (peakH / halfSpan));
    const slopeMat = ((dz >> 1) & 1) === 0 ? roofCeladon : roofDark;
    for (const z of [ridgeZ - dz, ridgeZ + dz]) {
      if (z < rz0 || z > rz1) continue;
      g.box(rx0, ry - 2, z, rx1, ry + 1, z, slopeMat);
      g.box(rx0, ry - 2, z, rx0 + 2, ry + 1, z, camphorDark);
      g.box(rx1 - 2, ry - 2, z, rx1, ry + 1, z, camphorDark);
      if (dz <= 2) {
        g.box(rx0 + 3, ry + 1, z, rx1 - 3, ry + 2, z, brassGold);
      }
    }
  }

  for (let y = PLATE + 1; y <= PLATE + peakH; y += 1) {
    const frac = 1 - (y - PLATE) / peakH;
    const spanZ = Math.max(0, Math.floor(frac * (D - C) * 0.5));
    const gz0 = ridgeZ - spanZ;
    const gz1 = ridgeZ + spanZ;
    if (gz1 < gz0) continue;
    const mat = (y % 14 <= 1) ? camphorDark : plasterBase;
    g.box(A, y, gz0, A + 3, y, gz1, mat);
    g.box(B - 3, y, gz0, B, y, gz1, mat);
    g.box(A, y, ridgeZ - 2, A + 3, y, ridgeZ + 2, camphorDark);
    g.box(B - 3, y, ridgeZ - 2, B, y, ridgeZ + 2, camphorDark);
  }

  // Two South Gabled Skylight Dormers (with warm amber loft glow)
  for (const dx of [64, 141]) {
    g.box(dx - 8, PLATE + 6, D - 14, dx + 8, PLATE + 24, D - 2, plasterBase);
    g.box(dx - 8, PLATE + 6, D - 14, dx - 6, PLATE + 24, D - 2, camphorDark);
    g.box(dx + 6, PLATE + 6, D - 14, dx + 8, PLATE + 24, D - 2, camphorDark);
    for (let s = 0; s <= 8; s += 1) {
      g.box(dx - 10 + s, PLATE + 24 + s, D - 17, dx + 10 - s, PLATE + 25 + s, D, s === 8 ? roofDark : roofCeladon);
    }
    g.box(dx - 3, PLATE + 11, D - 3, dx + 3, PLATE + 19, D - 2, PAL.amberGlow, 'emissive_lamp');
  }

  // 6. West Decoction Alembic Furnace, Exterior Stone Chimney & Dry-Carved Herb-Rinsing Basin
  g.box(A - 10, 0, 80, A, 19, 99, plinthDark);
  g.box(A - 10, 20, 80, A, 164, 99, stoneMain);
  g.box(A - 11, 165, 78, A + 2, 169, 101, stoneTrim);

  // Interior West Brick-and-Stone Decoction Furnace & Copper Alembic Kettle
  g.box(A + 5, FLOOR1 + 1, 80, A + 13, FLOOR1 + 19, 99, furnaceBrick);
  g.clearBox(A + 6, FLOOR1 + 3, 85, A + 13, FLOOR1 + 11, 94);
  g.box(A + 6, FLOOR1 + 3, 86, A + 10, FLOOR1 + 6, 93, PAL.hearthEmber, 'emissive_lamp');
  g.box(A + 6, FLOOR1 + 20, 85, A + 11, FLOOR1 + 29, 94, copperKettle);
  g.box(A + 8, FLOOR1 + 30, 88, A + 10, FLOOR1 + 35, 91, brassGold);

  // Dry-Carved Stone Herb-Rinsing Basin (water rendered via 3D `waterLayout` v2, zero water voxels!)
  g.box(38, FLOOR1 + 1, 61, 54, FLOOR1 + 11, 74, stoneMain);
  g.box(38, FLOOR1 + 11, 61, 54, FLOOR1 + 11, 74, stoneTrim);
  g.clearBox(40, FLOOR1 + 6, 62, 53, FLOOR1 + 11, 72);

  // 7. Apothecary Showcase & Botanical Windows (`glassPanes = 16`, strictly outside door passages)
  for (const wx of [53, 152]) {
    // 1F Deep Apothecary Display Showcase Window
    buildApothecaryWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: 20, halfW: 8, height: 22, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
    // 2F Loft Window
    buildApothecaryWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + 14, halfW: 6, height: 21, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  }
  for (const wx of [77, 128]) {
    buildApothecaryWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + 14, halfW: 5, height: 19, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: null }, isLod1);
  }
  // North 2F Loft Windows (3 panes)
  for (const wx of [61, 102, 144]) {
    buildApothecaryWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: wx, y0: FLOOR2 + 14, halfW: 6, height: 21, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  }
  // West 1F & 2F Windows (3 panes)
  buildApothecaryWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: 118, y0: 20, halfW: 6, height: 21, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: 58, y0: FLOOR2 + 14, halfW: 6, height: 21, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: 118, y0: FLOOR2 + 14, halfW: 6, height: 21, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  // East 1F & 2F Windows (4 panes)
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: 58, y0: 20, halfW: 6, height: 21, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: 118, y0: 20, halfW: 6, height: 21, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: 58, y0: FLOOR2 + 14, halfW: 6, height: 21, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: 118, y0: FLOOR2 + 14, halfW: 6, height: 21, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);

  // 8. Botanical-Green & Cream Shop Awnings & Guild Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 53, y: 45, z: D + 2, w: 1.4, h: 0.9, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 152, y: 45, z: D + 2, w: 1.4, h: 0.9, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 77, y: 50, z: pz1 + 2, w: 0.7, h: 1.6, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: 128, y: 50, z: pz1 + 2, w: 0.7, h: 1.6, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: 74, y: 93, z: D + 2, w: 0.65, h: 1.4, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 131, y: 93, z: D + 2, w: 0.65, h: 1.4, rotation: [0, 0, 0], tint: PAL.awningGreen },
  );

  // 9. Interior Apothecary Furnishings: Hundred-Herb Drawer Wall, Display Phials & Hanging Dried Herbs
  if (!isLod1) {
    // 1F East-Wall Hundred-Drawer Camphorwood Herb Cabinet (x = 160..168, z = 70..128, y = 3..45)
    g.box(160, FLOOR1 + 1, 70, 168, 45, 128, camphorDark);
    for (let dy = 6; dy <= 38; dy += 6) {
      for (let dz = 74; dz <= 122; dz += 8) {
        g.box(160, dy, dz, 160, dy + 3, dz + 5, camphorLight);
        g.set(159, dy + 2, dz + 2, brassGold);
      }
    }
    // Porcelain apothecary jars & colorful elixirs atop cabinet ledge
    for (let dz = 74; dz <= 122; dz += 10) {
      g.box(162, 46, dz, 165, 50, dz + 3, (dz % 20 === 0) ? jarPorcelain : elixirEmerald);
    }

    // 1F Dispensing Counter, Mortar & Warm Showcase Desk Lamp (x = 122..141, z = 86..115)
    g.box(122, FLOOR1 + 1, 86, 141, FLOOR1 + 13, 115, camphorMid);
    g.box(122, FLOOR1 + 14, 86, 141, FLOOR1 + 15, 115, camphorLight);
    g.box(126, FLOOR1 + 16, 93, 131, FLOOR1 + 18, 98, jarPorcelain);
    g.box(126, FLOOR1 + 16, 104, 130, FLOOR1 + 19, 107, elixirAmber);
    g.box(133, FLOOR1 + 16, 104, 135, FLOOR1 + 19, 106, PAL.amberGlow, 'emissive_lamp');

    // Interior Display Window Potion Shelves (behind South showcase windows x = 45..61 and x = 144..160)
    for (const sx of [53, 152]) {
      g.box(sx - 8, FLOOR1 + 1, D - 11, sx + 8, 18, D - 5, camphorMid);
      g.box(sx - 6, 19, D - 10, sx - 3, 24, D - 6, elixirEmerald);
      g.box(sx - 2, 19, D - 10, sx + 2, 24, D - 6, elixirRuby);
      g.box(sx + 3, 19, D - 10, sx + 6, 24, D - 6, elixirAmber);
      g.box(sx, 25, D - 10, sx + 2, 27, D - 8, PAL.amberGlow, 'emissive_lamp');
    }

    // 2F Herb-Drying & Maceration Loft Tables, Elixir Jars & Overhead Hanging Herb Bundles
    g.box(42, FLOOR2 + 1, 86, 74, FLOOR2 + 11, 109, camphorMid);
    g.box(45, FLOOR2 + 12, 90, 51, FLOOR2 + 18, 96, elixirEmerald);
    g.box(56, FLOOR2 + 12, 90, 62, FLOOR2 + 18, 96, elixirAmber);
    g.box(66, FLOOR2 + 12, 99, 69, FLOOR2 + 16, 102, PAL.amberGlow, 'emissive_lamp');

    g.box(141, FLOOR2 + 1, 80, 163, FLOOR2 + 22, 118, camphorDark);
    for (let hz = 83; hz <= 112; hz += 10) {
      g.box(144, FLOOR2 + 23, hz, 154, FLOOR2 + 27, hz + 5, herbGreen);
      g.box(155, FLOOR2 + 23, hz, 160, FLOOR2 + 29, hz + 5, jarPorcelain);
    }

    // Overhead 2F Camphorwood Rafters with Hanging Dried Herb Bundles & Lantern (bonded solidly!)
    for (const rz of [77, 102]) {
      g.box(A + 5, PLATE - 3, rz, B - 5, PLATE - 1, rz + 2, camphorDark);
      for (const hx of [61, 83, 122, 144]) {
        g.box(hx, PLATE - 14, rz, hx + 3, PLATE - 4, rz + 2, (hx % 4 === 0) ? herbGreen : calendula);
      }
      g.box(MID_X, PLATE - 11, rz, MID_X + 1, PLATE - 4, rz + 1, ironDark);
      g.box(MID_X - 2, PLATE - 16, rz - 2, MID_X + 2, PLATE - 12, rz + 2, PAL.amberGlow, 'emissive_lamp');
    }

    // 1F Ceiling Hanging Warm Apothecary Lamp (bonded to 2F floor beam)
    g.box(MID_X, FLOOR2 - 10, 93, MID_X + 1, FLOOR2 - 2, 94, ironDark);
    g.box(MID_X - 2, FLOOR2 - 14, 91, MID_X + 2, FLOOR2 - 11, 95, PAL.amberGlow, 'emissive_lamp');
  }

  // 10. Carve All Primary & Secondary Portals Cleanly & Frame with 6.25cm archRing Relief
  // Primary South Main Apothecary Portal (2.0625m x 2.50m clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - 6, MID_X + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 5);
  archRing(frames.front, {
    center: MID_X,
    spring: FLOOR1 + DOOR_H - 12,
    radius: DOOR_HALF_W + 1,
    thickness: 4,
    depth: 3,
    stone: PAL.stoneTrim,
    joint: PAL.camphorDark,
    key: PAL.brassGold,
  });

  // North Rear Decoction Door (1.3125m x 2.4375m clear opening, East of staircase)
  g.clearBox(140, FLOOR1 + 1, C - 5, 160, FLOOR1 + 39, C + 6);
  archRing(frames.rear, {
    center: 150,
    spring: FLOOR1 + 30,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: PAL.stoneTrim,
    joint: PAL.camphorDark,
    key: PAL.stoneMain,
  });

  // 2F South Botanical Balcony Doorway (1.5625m x 2.3125m clear opening)
  g.clearBox(MID_X - 12, FLOOR2 + 1, D - 6, MID_X + 12, FLOOR2 + 37, D + 5);
  archRing(frames.front, {
    center: MID_X,
    spring: FLOOR2 + 27,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: PAL.camphorDark,
    joint: PAL.camphorMid,
    key: PAL.brassGold,
  });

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
        amplitude: 0.05,
        phase: +(idx * 0.6).toFixed(3),
      }));

  return finish(id, g, effectiveCtx, {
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
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,10.625,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.3,"hz":3.65,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
