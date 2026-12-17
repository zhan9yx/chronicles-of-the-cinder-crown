/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p3b_c8_shop_hundred_herb_apothecary.js
 * Phase 3 (Wave P3B33 Seat 4) Standalone Premises Shop Module:
 * `c8_shop_hundred_herb_apothecary` - 百草药房与炼药室
 * (Hundred-Herb Apothecary & Alchemy Shop).
 *
 * Phase 3 P3B33 Engineering & Apothecary Heritage Guarantees:
 *  1. Resolves `levels_disconnected`: connects all walkable levels — Flush Ground & 1F
 *     Hundred-Herb Dispensary Hall (`0.10m`) and 2F Herb-Drying & Maceration Loft + South
 *     Botanical Balcony (`3.50m`) — via a continuous 17-step solid camphorwood interior
 *     staircase along the North wall (`1.20m` wide, rise `0.20m`, tread `0.30m`, unobstructed
 *     headroom `>= 2.90m`, slab-seated 2F balustrades, `detached_cells = 0`), plus wide clear
 *     portals carved via `g.clearBox` (South Main Apothecary Portal `2.10m x 2.50m`, North
 *     Rear Decoction Door `1.30m x 2.40m`, 2F South Balcony Doorway `1.50m x 2.30m`, zero
 *     glass in passages).
 *  2. Heritage Hundred-Herb Apothecary Silhouette: flush-grounded mossy-ashlar base
 *     (`bufMinY === 0`, `groundOffsetY === 0`), warm parchment plaster & dark camphorwood
 *     half-timbered walls, celadon glazed-tile steep gable roof with dormer windows, West
 *     stone decoction alembic furnace & masonry chimney, vine-draped South rain porch with
 *     botanical planter boxes and cantilevered forged-iron mortar-and-pestle signboard,
 *     hundred-drawer camphorwood herb wall, and dry-carved stone herb-rinsing basin backed by
 *     3D `waterLayout` v2.
 *  3. Nocturnal Showcase, Hearth & Emerald-Gold Glow: decoction furnace embers (`0xeb6e2d`),
 *     porch & showcase warm lanterns (`0xffe07d`, all `emissive_lamp`), 16 warm-gold &
 *     emerald-tinted display/window `glassPanes`, 6 top-pinned botanical-green & cream shop
 *     awnings/banners (`clothParts`, `pin: 'top'`), matched `storageProfile` (`slots: 36` =
 *     `20 + 16`), and static top-level exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`)
 *     passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_hundred_herb_apothecary';

const VS = 0.10; // 100mm mossy-ashlar, camphorwood & celadon-tile grain
const GRID_W = 128; // 12.80m width
const GRID_H = 112; // 11.20m height (to celadon gable ridge & chimney crown)
const GRID_D = 112; // 11.20m depth (North rear apron to South vine-draped shop porch)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 1; // Flush 1F Apothecary Dispensary floor = 0.10m
const FLOOR2 = 35; // 2F Herb-Drying & Maceration Loft slab top = 3.50m (1F clear = 3.20m)
const PLATE = 67; // Celadon gable roof eave plate = 6.70m (2F clear = 3.10m)

// Main 2-story apothecary shop footprint
const A = 20; // West wall (exterior decoction chimney x = 14..20)
const B = 108; // East wall
const C = 20; // North rear wall (interior camphorwood staircase runs z = 24..35)
const D = 88; // South front wall (vine-draped porch & 2F balcony z = 88..97)
const MID_X = Math.floor((A + B) / 2); // 64

// Primary South Main Apothecary Portal (2.10m wide x 2.50m tall clear opening)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 25; // 25 cells = 2.50m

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
      x: toLocalX(94),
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
      start: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR1), z: toLocalZ(29) }),
      end: Object.freeze({ x: toLocalX(83), y: toLocalY(FLOOR2), z: toLocalZ(29) }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_dispensary_hall_1f',
      name: '一层百草药柜与炼药大厅',
      floor: 1,
      floorY: toLocalY(FLOOR1),
      ceilingY: toLocalY(FLOOR2 - 1),
    }),
    Object.freeze({
      id: 'herb_drying_and_maceration_loft_2f',
      name: '二层晾药与配药阁楼',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(PLATE - 1),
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
    approachLocal: makePose(MID_X, FLOOR1 + 1, D + 6, Math.PI),
    contactLocal: makePose(MID_X, FLOOR1 + 1, D, Math.PI),
    exitLocal: makePose(MID_X, FLOOR1 + 1, D - 6, 0),
  }),
  Object.freeze({
    id: 'door_north_decoction_yard',
    kind: 'door',
    label: '后坊炮制侧门',
    approachLocal: makePose(94, FLOOR1 + 1, C - 5, 0),
    contactLocal: makePose(94, FLOOR1 + 1, C, 0),
    exitLocal: makePose(94, FLOOR1 + 1, C + 5, Math.PI),
  }),
  Object.freeze({
    id: 'storage_hundred_herb_drawers',
    kind: 'storage',
    label: '百草樟木药斗墙',
    approachLocal: makePose(96, FLOOR1 + 1, 62, Math.PI * 0.5),
    contactLocal: makePose(102, FLOOR1 + 12, 62, Math.PI * 0.5),
    exitLocal: makePose(92, FLOOR1 + 1, 62, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'storage_loft_drying_racks',
    kind: 'storage',
    label: '二层干草药罐架',
    approachLocal: makePose(86, FLOOR2 + 1, 62, Math.PI * 0.5),
    contactLocal: makePose(96, FLOOR2 + 9, 62, Math.PI * 0.5),
    exitLocal: makePose(82, FLOOR2 + 1, 62, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_alembic_decoction',
    kind: 'station',
    label: '炼药蒸馏炉与研钵台',
    approachLocal: makePose(34, FLOOR1 + 1, 56, -Math.PI * 0.5),
    contactLocal: makePose(26, FLOOR1 + 9, 56, -Math.PI * 0.5),
    exitLocal: makePose(38, FLOOR1 + 1, 56, Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_herb_formulary_ledger',
    kind: 'text',
    label: '抓药方剂典册柜台',
    approachLocal: makePose(72, FLOOR1 + 1, 64, Math.PI * 0.5),
    contactLocal: makePose(80, FLOOR1 + 9, 64, Math.PI * 0.5),
    exitLocal: makePose(68, FLOOR1 + 1, 64, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_showcase_apothecary_lamps',
    kind: 'light',
    label: '药铺橱窗暖灯与门廊吊灯',
    approachLocal: makePose(48, FLOOR1 + 1, D + 6, Math.PI),
    contactLocal: makePose(48, FLOOR1 + 18, D + 1, Math.PI),
    exitLocal: makePose(48, FLOOR1 + 1, D + 8, 0),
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
      at: Object.freeze([toLocalX(94), toLocalY(FLOOR1 + 1), toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'storage_hundred_herb_drawers',
      kind: 'storage',
      socket: 'storage_hundred_herb_drawers',
      slots: 20,
      accepts: Object.freeze(['herb', 'reagent', 'powder', 'potion']),
      at: Object.freeze([toLocalX(102), toLocalY(FLOOR1 + 12), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'storage_loft_drying_racks',
      kind: 'storage',
      socket: 'storage_loft_drying_racks',
      slots: 16,
      accepts: Object.freeze(['dried_herb', 'tincture', 'elixir', 'jar']),
      at: Object.freeze([toLocalX(96), toLocalY(FLOOR2 + 9), toLocalZ(62)]),
    }),
    Object.freeze({
      id: 'station_alembic_decoction',
      kind: 'station',
      domain: 'alchemy',
      socket: 'station_alembic_decoction',
      at: Object.freeze([toLocalX(26), toLocalY(FLOOR1 + 9), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'text_herb_formulary_ledger',
      kind: 'text',
      socket: 'text_herb_formulary_ledger',
      at: Object.freeze([toLocalX(80), toLocalY(FLOOR1 + 9), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'light_showcase_apothecary_lamps',
      kind: 'light',
      socket: 'light_showcase_apothecary_lamps',
      at: Object.freeze([toLocalX(48), toLocalY(FLOOR1 + 18), toLocalZ(D + 1)]),
    }),
  ]),
});

// Turn 14 3D Water Layout v2 for the dry-carved interior stone herb-rinsing basin (x = 24..34, z = 38..46)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'herb_rinsing_stone_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(25), toLocalZ(39)]),
        Object.freeze([toLocalX(33), toLocalZ(39)]),
        Object.freeze([toLocalX(33), toLocalZ(45)]),
        Object.freeze([toLocalX(25), toLocalZ(45)]),
      ]),
      bottomY: toLocalY(FLOOR1 + 3),
      levelY: toLocalY(FLOOR1 + 6),
      rimY: toLocalY(FLOOR1 + 7),
      waveM: 0.008,
    }),
  ]),
  flows: Object.freeze([]),
});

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

function buildApothecaryWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint, frameMat, shutterMat } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, frameMat);
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, frameMat);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, frameMat);
      if (shutterMat) {
        g.box(plane + outDir, y0, centerU - halfW - 2, plane + outDir, y0 + height, centerU - halfW - 1, shutterMat);
        g.box(plane + outDir, y0, centerU + halfW + 1, plane + outDir, y0 + height, centerU + halfW + 2, shutterMat);
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, frameMat);
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, frameMat);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, frameMat);
      if (shutterMat) {
        g.box(centerU - halfW - 2, y0, plane + outDir, centerU - halfW - 1, y0 + height, plane + outDir, shutterMat);
        g.box(centerU + halfW + 1, y0, plane + outDir, centerU + halfW + 2, y0 + height, plane + outDir, shutterMat);
      }
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || PAL.amberGlow,
  });
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const plinthDark = paint('ashlar', PAL.plinthDark);
  const plinthMid = paint('ashlar', PAL.plinthMid);
  const stoneMain = paint('ashlar', PAL.stoneMain);
  const stoneTrim = paint('ashlar', PAL.stoneTrim);
  const furnaceBrick = paint('ashlar', PAL.furnaceBrick);
  const plasterBase = paint('plaster', PAL.plasterBase);
  const camphorDark = paint('timber', PAL.camphorDark);
  const camphorMid = paint('timber', PAL.camphorMid);
  const camphorLight = paint('timber', PAL.camphorLight);
  const floorTile = paint('ashlar', PAL.floorTile);
  const plankLoft = paint('timber', PAL.plankLoft);
  const roofCeladon = paint('tile', PAL.roofCeladon);
  const roofDark = paint('tile', PAL.roofDark);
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

  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Ground Mossy-Ashlar Street Apron & 1F Apothecary Floor (y = 0..1, bufMinY === 0)
  g.box(A - 10, 0, C - 8, B + 8, 1, D + 14, plinthMid);
  g.box(A - 10, 0, C - 8, B + 8, 0, D + 14, plinthDark);
  g.box(A + 3, FLOOR1, C + 3, B - 3, FLOOR1, D - 3, floorTile);

  // 2. Perimeter Walls: Lower Mossy-Stone Dado + Warm Parchment Plaster & Camphorwood Half-Timber
  const wallT = 3;
  // Lower stone dado (y = 2..11)
  g.box(A, FLOOR1 + 1, D - wallT + 1, B, 11, D, stoneMain);
  g.box(A, FLOOR1 + 1, C, B, 11, C + wallT - 1, stoneMain);
  g.box(A, FLOOR1 + 1, C, A + wallT - 1, 11, D, stoneMain);
  g.box(B - wallT + 1, FLOOR1 + 1, C, B, 11, D, stoneMain);
  // Stone trim band at y = 11
  g.box(A - 1, 11, C - 1, B + 1, 11, C, stoneTrim);
  g.box(A - 1, 11, D, B + 1, 11, D + 1, stoneTrim);
  g.box(A - 1, 11, C - 1, A, 11, D + 1, stoneTrim);
  g.box(B, 11, C - 1, B + 1, 11, D + 1, stoneTrim);

  // Upper 1F & 2F Warm Parchment Plaster Walls (y = 12..PLATE)
  g.box(A, 12, D - wallT + 1, B, PLATE, D, plasterBase);
  g.box(A, 12, C, B, PLATE, C + wallT - 1, plasterBase);
  g.box(A, 12, C, A + wallT - 1, PLATE, D, plasterBase);
  g.box(B - wallT + 1, 12, C, B, PLATE, D, plasterBase);

  // Horizontal & Vertical Camphorwood Half-Timber Framing
  for (const by of [FLOOR2 - 1, FLOOR2 + 15, PLATE - 1]) {
    g.box(A, by, D - wallT + 1, B, by + 1, D, camphorDark);
    g.box(A, by, C, B, by + 1, C + wallT - 1, camphorDark);
    g.box(A, by, C, A + wallT - 1, by + 1, D, camphorDark);
    g.box(B - wallT + 1, by, C, B, by + 1, D, camphorDark);
  }
  for (let x = A; x <= B; x += 14) {
    const px = Math.min(x, B - 1);
    g.box(px, 12, D - wallT + 1, px + 1, PLATE, D, camphorDark);
    g.box(px, 12, C, px + 1, PLATE, C + wallT - 1, camphorDark);
  }
  for (let z = C; z <= D; z += 14) {
    const pz = Math.min(z, D - 1);
    g.box(A, 12, pz, A + wallT - 1, PLATE, pz + 1, camphorDark);
    g.box(B - wallT + 1, 12, pz, B, PLATE, pz + 1, camphorDark);
  }

  // Corner stepped mossy-ashlar buttresses (grounded to y = 1)
  for (const [bx, bz] of [[A - 2, C - 2], [A - 2, D - 1], [B - 1, C - 2], [B - 1, D - 1]]) {
    g.box(bx, 1, bz, bx + 3, 14, bz + 3, plinthDark);
    g.box(bx, 15, bz, bx + 3, 24, bz + 3, stoneTrim);
  }

  // 3. South Vine-Draped Rain Porch, Botanical Planters, Cantilevered Mortar Signboard & 2F Balcony
  const px0 = 44;
  const px1 = 84;
  const pz1 = D + 9; // 97
  // 4 Porch camphorwood support posts grounded from y = 1 to FLOOR2
  for (const bx of [px0, MID_X - 11, MID_X + 10, px1 - 1]) {
    g.box(bx, 1, pz1 - 2, bx + 1, FLOOR2 - 1, pz1 - 1, camphorDark);
    g.box(bx, 1, pz1 - 2, bx + 1, 6, pz1 - 1, plinthDark);
  }
  // Porch header beam & creeping botanical vines
  g.box(px0, FLOOR2 - 2, pz1 - 2, px1, FLOOR2 - 1, pz1 - 1, camphorDark);
  if (!isLod1) {
    g.box(px0 + 2, FLOOR2 - 4, pz1 - 1, px0 + 10, FLOOR2 - 2, pz1, vineDark);
    g.box(px1 - 10, FLOOR2 - 4, pz1 - 1, px1 - 2, FLOOR2 - 2, pz1, vineDark);
    g.box(px0, 14, pz1 - 1, px0 + 1, FLOOR2 - 3, pz1, herbGreen);
    g.box(px1 - 1, 14, pz1 - 1, px1, FLOOR2 - 3, pz1, herbGreen);
  }
  // 2F South Botanical Balcony Deck & Camphorwood Balustrade
  g.box(px0 - 1, FLOOR2 - 1, D, px1 + 1, FLOOR2, pz1, camphorMid);
  g.box(px0, FLOOR2 + 1, pz1, px1, FLOOR2 + 2, pz1, camphorDark);
  g.box(px0, FLOOR2 + 8, pz1, px1, FLOOR2 + 9, pz1, camphorLight);
  for (let x = px0; x <= px1; x += 4) {
    g.box(x, FLOOR2 + 2, pz1, x + 1, FLOOR2 + 8, pz1, camphorMid);
  }
  for (const sx of [px0, px1]) {
    g.box(sx, FLOOR2 + 1, D + 1, sx, FLOOR2 + 2, pz1, camphorDark);
    g.box(sx, FLOOR2 + 8, D + 1, sx, FLOOR2 + 9, pz1, camphorLight);
    for (let z = D + 2; z <= pz1 - 2; z += 4) {
      g.box(sx, FLOOR2 + 2, z, sx, FLOOR2 + 8, z + 1, camphorMid);
    }
  }
  // Porch warm hanging shop lanterns (bonded to header beam)
  for (const lx of [MID_X - 11, MID_X + 10]) {
    g.box(lx, FLOOR2 - 6, pz1 - 2, lx + 1, FLOOR2 - 3, pz1 - 1, PAL.amberGlow, 'emissive_lamp');
  }
  // Cantilevered Forged-Iron Mortar-and-Pestle Signboard (anchored solidly to West porch post)
  g.box(px0 - 6, FLOOR2 - 6, pz1 - 2, px0, FLOOR2 - 5, pz1 - 1, ironDark);
  g.box(px0 - 5, FLOOR2 - 12, pz1 - 2, px0 - 1, FLOOR2 - 7, pz1 - 1, brassGold);
  g.box(px0 - 4, FLOOR2 - 14, pz1 - 2, px0 - 2, FLOOR2 - 13, pz1 - 1, PAL.amberGlow, 'emissive_lamp');

  // Ground-floor Botanical Herb Planter Boxes flanking showcase windows (grounded to y = 1)
  for (const [fx0, fx1] of [[24, 42], [86, 104]]) {
    g.box(fx0, 2, D + 1, fx1, 6, D + 5, planterClay);
    g.box(fx0 + 1, 7, D + 2, fx1 - 1, 9, D + 4, herbGreen);
    if (!isLod1) {
      for (let fx = fx0 + 2; fx <= fx1 - 2; fx += 4) {
        g.box(fx, 10, D + 2, fx + 1, 10, D + 4, (fx & 4) === 0 ? calendula : lavender);
      }
    }
  }

  // 4. 2F Loft Floor Slab & Continuous 17-Step Camphorwood Interior Staircase (fixes `levels_disconnected`)
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2 - 1, D - 3, camphorDark);
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2, D - 3, plankLoft);

  // Carve generous stairwell opening along North wall (x = 32..82, z = 24..35)
  g.clearBox(32, FLOOR2 - 1, 24, 82, PLATE - 2, 35);

  // Build continuous 17-step solid camphorwood staircase (West -> East)
  // Step i = 0..16: rise = 2 cells (0.20m), tread = 3 cells (0.30m), width = 12 cells (1.20m)
  // Step 0 top = 3, Step 16 top = 35 = FLOOR2 (meets uncut 2F slab at x = 83!)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 32 + i * 3;
    const sx1 = sx0 + 2;
    const sy = FLOOR1 + (i + 1) * 2;
    g.box(sx0, FLOOR1 + 1, 24, sx1, sy - 1, 35, camphorDark);
    g.box(sx0, sy, 24, sx1, sy, 35, camphorLight);
    // Outer camphorwood stair balustrade anchored onto each step
    g.box(sx0, sy + 1, 35, sx1, sy + 5, 35, camphorMid);
    g.box(sx0, sy + 6, 35, sx1, sy + 6, 35, camphorDark);
  }

  // 2F Stairwell Protective Camphorwood Balustrade — seated 1 cell OUTSIDE cutout on UNCUT 2F slab!
  g.box(31, FLOOR2 + 1, 36, 82, FLOOR2 + 2, 36, camphorDark);
  g.box(31, FLOOR2 + 8, 36, 82, FLOOR2 + 9, 36, camphorLight);
  for (let x = 31; x <= 82; x += 5) {
    g.box(x, FLOOR2 + 2, 36, x + 1, FLOOR2 + 8, 36, camphorMid);
  }
  g.box(31, FLOOR2 + 1, 24, 31, FLOOR2 + 2, 36, camphorDark);
  g.box(31, FLOOR2 + 8, 24, 31, FLOOR2 + 9, 36, camphorLight);
  for (let z = 24; z <= 35; z += 4) {
    g.box(31, FLOOR2 + 2, z, 31, FLOOR2 + 8, z + 1, camphorMid);
  }

  // 5. Steep Celadon Glazed-Tile Gable Roof, Half-Timber Gables & Skylight Dormers
  const overhang = 3;
  const rx0 = A - overhang;
  const rx1 = B + overhang;
  const rz0 = C - overhang;
  const rz1 = D + overhang;
  const ridgeZ = Math.floor((C + D) / 2); // 54
  const halfSpan = Math.max(ridgeZ - rz0, rz1 - ridgeZ); // 37
  const peakH = 33; // Ridge at PLATE + 33 = 100

  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = PLATE + Math.round((halfSpan - dz) * (peakH / halfSpan));
    const slopeMat = (dz & 1) === 0 ? roofCeladon : roofDark;
    for (const z of [ridgeZ - dz, ridgeZ + dz]) {
      if (z < rz0 || z > rz1) continue;
      g.box(rx0, ry - 1, z, rx1, ry + 1, z, slopeMat);
      g.box(rx0, ry - 1, z, rx0 + 1, ry + 1, z, camphorDark);
      g.box(rx1 - 1, ry - 1, z, rx1, ry + 1, z, camphorDark);
      if (dz <= 1) {
        g.box(rx0 + 2, ry + 1, z, rx1 - 2, ry + 1, z, brassGold);
      }
    }
  }

  for (let y = PLATE + 1; y <= PLATE + peakH; y += 1) {
    const frac = 1 - (y - PLATE) / peakH;
    const spanZ = Math.max(0, Math.floor(frac * (D - C) * 0.5));
    const gz0 = ridgeZ - spanZ;
    const gz1 = ridgeZ + spanZ;
    if (gz1 < gz0) continue;
    const mat = y % 9 === 0 ? camphorDark : plasterBase;
    g.box(A, y, gz0, A + 2, y, gz1, mat);
    g.box(B - 2, y, gz0, B, y, gz1, mat);
    g.box(A, y, ridgeZ - 1, A + 2, y, ridgeZ + 1, camphorDark);
    g.box(B - 2, y, ridgeZ - 1, B, y, ridgeZ + 1, camphorDark);
  }

  // Two South Gabled Skylight Dormers (with warm amber loft glow)
  for (const dx of [40, 88]) {
    g.box(dx - 5, PLATE + 4, D - 9, dx + 5, PLATE + 15, D - 1, plasterBase);
    g.box(dx - 5, PLATE + 4, D - 9, dx - 4, PLATE + 15, D - 1, camphorDark);
    g.box(dx + 4, PLATE + 4, D - 9, dx + 5, PLATE + 15, D - 1, camphorDark);
    for (let s = 0; s <= 5; s += 1) {
      g.box(dx - 6 + s, PLATE + 15 + s, D - 11, dx + 6 - s, PLATE + 16 + s, D, s === 5 ? roofDark : roofCeladon);
    }
    g.box(dx - 2, PLATE + 7, D - 2, dx + 2, PLATE + 12, D - 1, PAL.amberGlow, 'emissive_lamp');
  }

  // 6. West Decoction Alembic Furnace, Exterior Stone Chimney & Dry-Carved Herb-Rinsing Basin
  g.box(A - 6, 0, 50, A, 12, 62, plinthDark);
  g.box(A - 6, 13, 50, A, 102, 62, stoneMain);
  g.box(A - 7, 103, 49, A + 1, 105, 63, stoneTrim);

  // Interior West Brick-and-Stone Decoction Furnace & Copper Alembic Kettle
  g.box(A + 3, FLOOR1 + 1, 50, A + 8, FLOOR1 + 12, 62, furnaceBrick);
  g.clearBox(A + 4, FLOOR1 + 2, 53, A + 8, FLOOR1 + 7, 59);
  g.box(A + 4, FLOOR1 + 2, 54, A + 6, FLOOR1 + 4, 58, PAL.hearthEmber, 'emissive_lamp');
  g.box(A + 4, FLOOR1 + 13, 53, A + 7, FLOOR1 + 18, 59, copperKettle);
  g.box(A + 5, FLOOR1 + 19, 55, A + 6, FLOOR1 + 22, 57, brassGold);

  // Dry-Carved Stone Herb-Rinsing Basin (water rendered via 3D `waterLayout` v2, zero water voxels!)
  g.box(24, FLOOR1 + 1, 38, 34, FLOOR1 + 7, 46, stoneMain);
  g.box(24, FLOOR1 + 7, 38, 34, FLOOR1 + 7, 46, stoneTrim);
  g.clearBox(25, FLOOR1 + 4, 39, 33, FLOOR1 + 7, 45);

  // 7. Apothecary Showcase & Botanical Windows (`glassPanes = 16`, strictly outside door passages)
  for (const wx of [33, 95]) {
    // 1F Deep Apothecary Display Showcase Window
    buildApothecaryWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: 12, halfW: 5, height: 14, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
    // 2F Loft Window
    buildApothecaryWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 13, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  }
  for (const wx of [48, 80]) {
    buildApothecaryWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 3, height: 12, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: null }, isLod1);
  }
  // North 2F Loft Windows (3 panes)
  for (const wx of [38, 64, 90]) {
    buildApothecaryWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 13, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  }
  // West 1F & 2F Windows (3 panes)
  buildApothecaryWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: 74, y0: 12, halfW: 4, height: 13, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: 36, y0: FLOOR2 + 9, halfW: 4, height: 13, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: 74, y0: FLOOR2 + 9, halfW: 4, height: 13, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  // East 1F & 2F Windows (4 panes)
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: 36, y0: 12, halfW: 4, height: 13, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: 74, y0: 12, halfW: 4, height: 13, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: 36, y0: FLOOR2 + 9, halfW: 4, height: 13, tint: PAL.amberGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);
  buildApothecaryWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: 74, y0: FLOOR2 + 9, halfW: 4, height: 13, tint: PAL.emeraldGlow, frameMat: camphorDark, shutterMat: shutterGreen }, isLod1);

  // 8. Botanical-Green & Cream Shop Awnings & Guild Banners (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 33, y: 28, z: D + 1, w: 1.4, h: 0.9, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 95, y: 28, z: D + 1, w: 1.4, h: 0.9, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 48, y: 31, z: pz1 + 1, w: 0.7, h: 1.6, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: 80, y: 31, z: pz1 + 1, w: 0.7, h: 1.6, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: 46, y: 58, z: D + 1, w: 0.65, h: 1.4, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 82, y: 58, z: D + 1, w: 0.65, h: 1.4, rotation: [0, 0, 0], tint: PAL.awningGreen },
  );

  // 9. Interior Apothecary Furnishings: Hundred-Herb Drawer Wall, Display Phials & Hanging Dried Herbs
  if (!isLod1) {
    // 1F East-Wall Hundred-Drawer Camphorwood Herb Cabinet (x = 100..105, z = 44..80, y = 2..28)
    g.box(100, FLOOR1 + 1, 44, 105, 28, 80, camphorDark);
    for (let dy = 4; dy <= 24; dy += 4) {
      for (let dz = 46; dz <= 76; dz += 5) {
        g.box(100, dy, dz, 100, dy + 2, dz + 3, camphorLight);
        g.set(99, dy + 1, dz + 1, brassGold);
      }
    }
    // Porcelain apothecary jars & colorful elixirs atop cabinet ledge
    for (let dz = 46; dz <= 76; dz += 6) {
      g.box(101, 29, dz, 103, 31, dz + 2, (dz % 12 === 0) ? jarPorcelain : elixirEmerald);
    }

    // 1F Dispensing Counter, Mortar & Warm Showcase Desk Lamp (x = 76..88, z = 54..72)
    g.box(76, FLOOR1 + 1, 54, 88, FLOOR1 + 8, 72, camphorMid);
    g.box(76, FLOOR1 + 9, 54, 88, FLOOR1 + 9, 72, camphorLight);
    g.box(79, FLOOR1 + 10, 58, 82, FLOOR1 + 11, 61, jarPorcelain);
    g.box(79, FLOOR1 + 10, 65, 81, FLOOR1 + 12, 67, elixirAmber);
    g.box(83, FLOOR1 + 10, 65, 84, FLOOR1 + 12, 66, PAL.amberGlow, 'emissive_lamp');

    // Interior Display Window Potion Shelves (behind South showcase windows x = 28..38 and x = 90..100)
    for (const sx of [33, 95]) {
      g.box(sx - 5, FLOOR1 + 1, D - 7, sx + 5, 11, D - 3, camphorMid);
      g.box(sx - 4, 12, D - 6, sx - 2, 15, D - 4, elixirEmerald);
      g.box(sx - 1, 12, D - 6, sx + 1, 15, D - 4, elixirRuby);
      g.box(sx + 2, 12, D - 6, sx + 4, 15, D - 4, elixirAmber);
      g.box(sx, 16, D - 6, sx + 1, 17, D - 5, PAL.amberGlow, 'emissive_lamp');
    }

    // 2F Herb-Drying & Maceration Loft Tables, Elixir Jars & Overhead Hanging Herb Bundles
    g.box(26, FLOOR2 + 1, 54, 46, FLOOR2 + 7, 68, camphorMid);
    g.box(28, FLOOR2 + 8, 56, 32, FLOOR2 + 11, 60, elixirEmerald);
    g.box(35, FLOOR2 + 8, 56, 39, FLOOR2 + 11, 60, elixirAmber);
    g.box(41, FLOOR2 + 8, 62, 43, FLOOR2 + 10, 64, PAL.amberGlow, 'emissive_lamp');

    g.box(88, FLOOR2 + 1, 50, 102, FLOOR2 + 14, 74, camphorDark);
    for (let hz = 52; hz <= 70; hz += 6) {
      g.box(90, FLOOR2 + 15, hz, 96, FLOOR2 + 17, hz + 3, herbGreen);
      g.box(97, FLOOR2 + 15, hz, 100, FLOOR2 + 18, hz + 3, jarPorcelain);
    }

    // Overhead 2F Camphorwood Rafters with Hanging Dried Herb Bundles & Lantern (bonded solidly!)
    for (const rz of [48, 64]) {
      g.box(A + 3, PLATE - 2, rz, B - 3, PLATE - 1, rz + 1, camphorDark);
      for (const hx of [38, 52, 76, 90]) {
        g.box(hx, PLATE - 9, rz, hx + 2, PLATE - 3, rz + 1, (hx % 4 === 0) ? herbGreen : calendula);
      }
      g.box(MID_X, PLATE - 7, rz, MID_X, PLATE - 3, rz, ironDark);
      g.box(MID_X - 1, PLATE - 10, rz - 1, MID_X + 1, PLATE - 8, rz + 1, PAL.amberGlow, 'emissive_lamp');
    }

    // 1F Ceiling Hanging Warm Apothecary Lamp (bonded to 2F floor beam)
    g.box(MID_X, FLOOR2 - 6, 58, MID_X, FLOOR2 - 1, 58, ironDark);
    g.box(MID_X - 1, FLOOR2 - 9, 57, MID_X + 1, FLOOR2 - 7, 59, PAL.amberGlow, 'emissive_lamp');
  }

  // 10. Carve All Primary & Secondary Portals Cleanly (zero glass in passages)
  // Primary South Main Apothecary Portal (2.10m x 2.50m clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, FLOOR1 + 1, D - 4, MID_X + DOOR_HALF_W, FLOOR1 + DOOR_H, D + 3);
  // North Rear Decoction Door (1.30m x 2.40m clear opening, East of staircase)
  g.clearBox(88, FLOOR1 + 1, C - 3, 100, FLOOR1 + 24, C + 4);
  // 2F South Botanical Balcony Doorway (1.50m x 2.30m clear opening)
  g.clearBox(MID_X - 7, FLOOR2 + 1, D - 4, MID_X + 7, FLOOR2 + 23, D + 3);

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
    waterLayout,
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
  waterLayout,
  build,
});
