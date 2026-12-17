/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_loom_indigo_dyeworks.js
 * Phase 3 (Wave P3B25 Seat 1) Standalone Civic Guild Hall Module:
 * `c6_guild_loom_indigo_dyeworks` - 靛蓝织布染坊
 * (Guild Loom & Indigo Dyeworks).
 *
 * Phase 3 P3B25 Engineering & Indigo Dyeworks Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Indigo Dye-Vat, Boiler & Cloth-Bolt Hall
 *     (`0.0m`) to 2F Sunlit Heavy Weaving-Loom Hall (`3.40m`) via a continuous 17-step
 *     solid oak interior staircase along the West wall (`1.20m` wide, rise `0.20m`,
 *     tread `0.30m`) with unobstructed stairwell headroom (`>= 2.90m`) and slab-seated 2F
 *     balustrades (`detached_cells = 0`), plus wide clear portals carved via `g.clearBox`
 *     (South Main Guild Portal `2.10m x 2.60m`, East Courtyard Side Portal `1.50m x 2.40m`,
 *     North Rear Cloth-Bale Portal `1.70m x 2.40m`, zero glass in passages).
 *  2. Heritage Indigo Dyeworks & 3D `waterLayout` v2: flush-grounded dressed ashlar &
 *     half-timbered dyeworks hall (`bufMinY === 0`, `groundOffsetY === 0`), East stone-paved
 *     dye-vat courtyard with twin dry-carved indigo-stained stone dye & rinsing vats
 *     registered strictly via 3D `waterLayout` v2 (zero baked water voxels), towering dark-oak
 *     cloth-drying racks draped with indigo, moon-white & ochre-red `clothParts`, 2F heavy
 *     timber weaving looms, North-East stone dye-boiler hearth with copper cauldron &
 *     continuous hollow vertical chimney flue, and steep slate-blue tile gable roof with
 *     gold ridge crest and pitched dormers.
 *  3. Nocturnal Dye-Stove & Guild Lantern Glow: warm red-orange boiler firebox embers
 *     (`0xff6c22`), warm amber hanging workshop chandeliers & porch lanterns (`0xffd27a`,
 *     all `emissive_lamp`), 16 timber-lattice `glassPanes`, 8 top-pinned dyed cloth & guild
 *     banners (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`,
 *     `waterLayout`, `build`) passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_loom_indigo_dyeworks';

const VS = 0.10; // 100mm dressed limestone, half-timber oak, slate-blue tile & indigo dye masonry
const GRID_W = 140; // 14.00m width (main hall x=18..102 + East dye-vat & drying-rack yard x=102..132)
const GRID_H = 108; // 10.80m height (slate-blue gable ridge + NE dye-boiler chimney stack)
const GRID_D = 112; // 11.20m depth (main hall z=16..88 + South covered porch z=88..99)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Sunlit Heavy Weaving-Loom Hall slab top = 3.40m (1F clear = 3.20m)
const PLATE = 64; // Slate-blue gable roof eave plate = 6.40m (2F clear = 2.90m)

// Main 2-story dyeworks hall footprint
const A = 18; // West wall (interior West oak staircase runs x = 22..33)
const B = 102; // East wall (opens via side portal onto East dye-vat & drying-rack courtyard)
const C = 16; // North rear wall (cloth-bale loading portal)
const D = 88; // South front wall (covered guild porch z = 88..99)
const PORCH_Z = 99;
const YARD_X1 = 132;
const MID_X = Math.floor((A + B) / 2); // 60

// Primary South Guild Portal (2.10m wide x 2.60m tall)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 26; // 26 cells = 2.60m

// East Side-Yard Twin Recessed Indigo Dye & Rinsing Vats (zero baked water voxels!)
const VAT_X0 = 110;
const VAT_X1 = 124;
const NORTH_VAT_Z0 = 26;
const NORTH_VAT_Z1 = 44;
const SOUTH_VAT_Z0 = 62;
const SOUTH_VAT_Z1 = 80;
const VAT_BED_Y = 3; // 0.30m dry-carved basin floor
const VAT_WATER_Y = 7; // 0.70m reserved water surface
const VAT_RIM_Y = 9; // 0.90m stone coping rim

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
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'dyeworks_north_indigo_vat',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(VAT_X0 + 2), toLocalZ(NORTH_VAT_Z0 + 2)]),
        Object.freeze([toLocalX(VAT_X1 - 2), toLocalZ(NORTH_VAT_Z0 + 2)]),
        Object.freeze([toLocalX(VAT_X1 - 2), toLocalZ(NORTH_VAT_Z1 - 2)]),
        Object.freeze([toLocalX(VAT_X0 + 2), toLocalZ(NORTH_VAT_Z1 - 2)]),
      ]),
      bottomY: toLocalY(VAT_BED_Y),
      levelY: toLocalY(VAT_WATER_Y),
      rimY: toLocalY(VAT_RIM_Y),
      waveM: 0.015,
    }),
    Object.freeze({
      id: 'dyeworks_south_rinse_vat',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(VAT_X0 + 2), toLocalZ(SOUTH_VAT_Z0 + 2)]),
        Object.freeze([toLocalX(VAT_X1 - 2), toLocalZ(SOUTH_VAT_Z0 + 2)]),
        Object.freeze([toLocalX(VAT_X1 - 2), toLocalZ(SOUTH_VAT_Z1 - 2)]),
        Object.freeze([toLocalX(VAT_X0 + 2), toLocalZ(SOUTH_VAT_Z1 - 2)]),
      ]),
      bottomY: toLocalY(VAT_BED_Y),
      levelY: toLocalY(VAT_WATER_Y),
      rimY: toLocalY(VAT_RIM_Y),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([]),
});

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
  lore: '双层灰岩半木靛蓝织布染坊：一层设浸染布匹前厅、东北石砌煮染铜釜炉灶与直通烟囱，东侧石院嵌入双座靛青石砌染缸与漂洗槽并耸立高大橡木晾布架垂挂蓝白赭布幔，室内西墙十七级橡木楼梯直通二层采光重型木织布机大厅。',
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
  waterLayout,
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
    cellY: GRADE + 2,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_hall_oak_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 2),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(22), toLocalX(33)]),
      zRangeM: Object.freeze([toLocalZ(25), toLocalZ(75)]),
      stepCount: 17,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'indigo_dye_front_hall_and_cloth_store',
      name: '一层浸染前厅与布匹堆栈',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
    Object.freeze({
      id: 'east_indigo_vat_and_drying_courtyard',
      name: '东侧石砌染缸与晾布庭院',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(B + 1),
        maxX: toLocalX(YARD_X1 - 2),
        minZ: toLocalZ(22),
        maxZ: toLocalZ(84),
      }),
    }),
    Object.freeze({
      id: 'upper_heavy_loom_weaving_hall',
      name: '二层重型木织布机工坊大厅',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_main',
    kind: 'door',
    label: '染坊正门',
    approachLocal: makePose(MID_X, GRADE + 2, D + 8, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 2, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 2, D - 7, Math.PI),
  }),
  Object.freeze({
    id: 'station_indigo_dye_vat',
    kind: 'station',
    label: '靛蓝浸染石缸',
    approachLocal: makePose(106, GRADE + 2, 35, Math.PI * 0.5),
    contactLocal: makePose(110, GRADE + 9, 35, Math.PI * 0.5),
    exitLocal: makePose(105, GRADE + 2, 35, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'water_rinse_vat',
    kind: 'water',
    label: '庭院漂洗水槽',
    approachLocal: makePose(106, GRADE + 2, 71, Math.PI * 0.5),
    contactLocal: makePose(110, GRADE + 8, 71, Math.PI * 0.5),
    exitLocal: makePose(105, GRADE + 2, 71, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'station_heavy_loom',
    kind: 'station',
    label: '二层重型织布机',
    approachLocal: makePose(65, FLOOR2, 54, Math.PI),
    contactLocal: makePose(65, FLOOR2 + 10, 46, Math.PI),
    exitLocal: makePose(65, FLOOR2, 56, 0),
  }),
  Object.freeze({
    id: 'light_dye_boiler',
    kind: 'light',
    label: '煮染炉灶与工坊提灯',
    approachLocal: makePose(90, GRADE + 2, 33, Math.PI),
    contactLocal: makePose(90, GRADE + 8, 27, Math.PI),
    exitLocal: makePose(90, GRADE + 2, 35, 0),
  }),
  Object.freeze({
    id: 'text_dye_ledger',
    kind: 'text',
    label: '染缸配比与布匹账台',
    approachLocal: makePose(78, GRADE + 2, 74, 0),
    contactLocal: makePose(86, GRADE + 10, 74, Math.PI * 0.5),
    exitLocal: makePose(76, GRADE + 2, 74, -Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 2), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_indigo_dye_vat',
      kind: 'station',
      domain: 'dyeing',
      socket: 'station_indigo_dye_vat',
      at: Object.freeze([toLocalX(110), toLocalY(GRADE + 9), toLocalZ(35)]),
    }),
    Object.freeze({
      id: 'water_rinse_vat',
      kind: 'water',
      socket: 'water_rinse_vat',
      at: Object.freeze([toLocalX(110), toLocalY(GRADE + 8), toLocalZ(71)]),
    }),
    Object.freeze({
      id: 'station_heavy_loom',
      kind: 'station',
      domain: 'weaving',
      socket: 'station_heavy_loom',
      at: Object.freeze([toLocalX(65), toLocalY(FLOOR2 + 10), toLocalZ(46)]),
    }),
    Object.freeze({
      id: 'light_dye_boiler',
      kind: 'light',
      socket: 'light_dye_boiler',
      at: Object.freeze([toLocalX(90), toLocalY(GRADE + 8), toLocalZ(27)]),
    }),
    Object.freeze({
      id: 'text_dye_ledger',
      kind: 'text',
      socket: 'text_dye_ledger',
      at: Object.freeze([toLocalX(86), toLocalY(GRADE + 10), toLocalZ(74)]),
    }),
  ]),
});

// Heritage Indigo Dyeworks Palette (preserves la13_loom_indigo_dyeworks limestone, indigo stone, oak & slate-blue tile)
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

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, paint('ashlar', PALETTE.trim));
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, paint('timber', PALETTE.woodDark));
      g.box(plane - 1, y0, centerU - halfW - 1, plane + 1, y0 + height, centerU - halfW - 1, paint('timber', PALETTE.woodDark));
      g.box(plane - 1, y0, centerU + halfW + 1, plane + 1, y0 + height, centerU + halfW + 1, paint('timber', PALETTE.woodDark));
      g.box(plane, y0, centerU, plane, y0 + height, centerU, paint('timber', PALETTE.woodDark));
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, paint('timber', PALETTE.woodDark));
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, paint('ashlar', PALETTE.trim));
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, paint('timber', PALETTE.woodDark));
      g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW - 1, y0 + height, plane + 1, paint('timber', PALETTE.woodDark));
      g.box(centerU + halfW + 1, y0, plane - 1, centerU + halfW + 1, y0 + height, plane + 1, paint('timber', PALETTE.woodDark));
      g.box(centerU, y0, plane, centerU, y0 + height, plane, paint('timber', PALETTE.woodDark));
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, paint('timber', PALETTE.woodDark));
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.2 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.2,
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
  g.box(cx - 8, floorY + 1, cz - 5, cx - 7, floorY + 16, cz - 4, dark);
  g.box(cx + 7, floorY + 1, cz - 5, cx + 8, floorY + 16, cz - 4, dark);
  g.box(cx - 8, floorY + 1, cz + 4, cx - 7, floorY + 16, cz + 5, dark);
  g.box(cx + 7, floorY + 1, cz + 4, cx + 8, floorY + 16, cz + 5, dark);
  // Overhead harness frame & heddle crossbars
  g.box(cx - 8, floorY + 15, cz - 5, cx + 8, floorY + 16, cz - 4, oak);
  g.box(cx - 8, floorY + 15, cz + 4, cx + 8, floorY + 16, cz + 5, oak);
  g.box(cx - 8, floorY + 15, cz - 4, cx - 7, floorY + 16, cz + 4, oak);
  g.box(cx + 7, floorY + 15, cz - 4, cx + 8, floorY + 16, cz + 4, oak);
  // Mid-height warp beam rollers & stretched dyed cloth panel
  g.box(cx - 7, floorY + 6, cz - 4, cx + 7, floorY + 7, cz - 3, oak);
  g.box(cx - 7, floorY + 6, cz + 3, cx + 7, floorY + 7, cz + 4, oak);
  g.box(cx - 6, floorY + 7, cz - 3, cx + 6, floorY + 7, cz + 3, cloth);
  // Side support tie-beams
  g.box(cx - 8, floorY + 6, cz - 4, cx - 7, floorY + 7, cz + 4, dark);
  g.box(cx + 7, floorY + 6, cz - 4, cx + 8, floorY + 7, cz + 4, dark);
  // Weaver's oak bench seated on floor
  g.box(cx - 5, floorY + 1, cz + 7, cx + 5, floorY + 4, cz + 9, oak);
}

function buildDryingRackFrame(g, x0, x1, zPos, topY, isLod1) {
  const dark = paint('timber', PALETTE.woodDark);
  const oak = paint('timber', PALETTE.woodOak);
  // Grounded vertical oak posts
  g.box(x0, GRADE + 1, zPos, x0 + 1, topY, zPos + 1, dark);
  g.box(x1 - 1, GRADE + 1, zPos, x1, topY, zPos + 1, dark);
  // Upper horizontal cloth-hanging pole
  g.box(x0, topY - 1, zPos, x1, topY, zPos + 1, oak);
  if (!isLod1) {
    // Mid horizontal pole & stepped corner knee braces
    g.box(x0, topY - 18, zPos, x1, topY - 17, zPos + 1, oak);
    for (let i = 0; i < 4; i++) {
      g.box(x0 + 2 + i, topY - 5 + i, zPos, x0 + 2 + i, topY - 2, zPos + 1, dark);
      g.box(x1 - 2 - i, topY - 5 + i, zPos, x1 - 2 - i, topY - 2, zPos + 1, dark);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  // 1. Flush Ground Foundation, Hall Floor, South Porch Apron & East Dye-Vat Courtyard (Y = 0..1)
  g.box(A, GRADE, C, B, GRADE + 1, D, paint('ashlar', PALETTE.foundation));
  g.box(A + 2, GRADE + 1, C + 2, B - 2, GRADE + 1, D - 2, paint('ashlar', PALETTE.darkStone));
  // South covered porch stone paving
  g.box(A, GRADE, D + 1, B, GRADE + 1, PORCH_Z, paint('ashlar', PALETTE.stoneAlt));
  // North rear cloth-bale apron
  g.box(MID_X - 14, GRADE, C - 5, MID_X + 14, GRADE + 1, C - 1, paint('ashlar', PALETTE.stoneAlt));
  // East open-air indigo dye-vat & drying-rack stone courtyard
  g.box(B + 1, GRADE, 20, YARD_X1, GRADE + 1, 86, paint('ashlar', PALETTE.stoneAlt));
  // Low stone courtyard perimeter curb with open East walkway entrance (z = 48..58)
  g.box(B + 1, GRADE + 2, 20, YARD_X1, GRADE + 4, 21, paint('ashlar', PALETTE.darkStone));
  g.box(B + 1, GRADE + 2, 85, YARD_X1, GRADE + 4, 86, paint('ashlar', PALETTE.darkStone));
  g.box(YARD_X1 - 1, GRADE + 2, 20, YARD_X1, GRADE + 4, 47, paint('ashlar', PALETTE.darkStone));
  g.box(YARD_X1 - 1, GRADE + 2, 59, YARD_X1, GRADE + 4, 86, paint('ashlar', PALETTE.darkStone));
  if (!isLod1) {
    g.box(B + 1, GRADE + 5, 20, YARD_X1, GRADE + 5, 21, paint('ashlar', PALETTE.trim));
    g.box(B + 1, GRADE + 5, 85, YARD_X1, GRADE + 5, 86, paint('ashlar', PALETTE.trim));
  }

  // 2. Story 1 Dressed Limestone Walls (y = 2..33) & Story 2 Half-Timbered Warm Plaster Walls (y = 34..64)
  const stoneWall = paint('ashlar', PALETTE.stone);
  const plasterWall = paint('plaster', PALETTE.plaster);
  const darkTimber = paint('timber', PALETTE.woodDark);
  const oakTimber = paint('timber', PALETTE.woodOak);

  // Story 1 perimeter masonry shell (3 cells thick)
  g.box(A, GRADE + 2, C, B, FLOOR2 - 1, C + 2, stoneWall); // North
  g.box(A, GRADE + 2, D - 2, B, FLOOR2 - 1, D, stoneWall); // South
  g.box(A, GRADE + 2, C, A + 2, FLOOR2 - 1, D, stoneWall); // West
  g.box(B - 2, GRADE + 2, C, B, FLOOR2 - 1, D, stoneWall); // East

  if (!isLod1) {
    // Molded limestone plinth band around Story 1 base
    g.box(A - 1, GRADE + 2, C - 1, B + 1, GRADE + 5, C, paint('ashlar', PALETTE.darkStone));
    g.box(A - 1, GRADE + 2, D, B + 1, GRADE + 5, D + 1, paint('ashlar', PALETTE.darkStone));
    g.box(A - 1, GRADE + 2, C - 1, A, GRADE + 5, D + 1, paint('ashlar', PALETTE.darkStone));
    g.box(B, GRADE + 2, C - 1, B + 1, GRADE + 5, D + 1, paint('ashlar', PALETTE.darkStone));
    g.clearBox(B - 3, GRADE + 2, 46, B + 2, GRADE + 5, 60);
  }

  // Story 2 solid floor slab (built BEFORE stairwell cutout)
  g.box(A + 1, FLOOR2 - 1, C + 1, B - 1, FLOOR2, D - 1, oakTimber);
  // Projecting dark-oak belt beam around 2F floor plate
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, C, darkTimber);
  g.box(A - 1, FLOOR2 - 1, D, B + 1, FLOOR2 + 1, D + 1, darkTimber);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2 + 1, D + 1, darkTimber);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, darkTimber);

  // Story 2 half-timbered plaster walls (y = FLOOR2+1 .. PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 2, plasterWall);
  g.box(A, FLOOR2 + 1, D - 2, B, PLATE, D, plasterWall);
  g.box(A, FLOOR2 + 1, C, A + 2, PLATE, D, plasterWall);
  g.box(B - 2, FLOOR2 + 1, C, B, PLATE, D, plasterWall);

  if (!isLod1) {
    // Half-timber vertical studs, corner posts & limestone quoins
    for (const tx of [A, 34, 48, MID_X, 72, 86, B - 1]) {
      g.box(tx, FLOOR2 + 1, D - 1, tx + 1, PLATE, D, darkTimber);
      g.box(tx, FLOOR2 + 1, C, tx + 1, PLATE, C + 1, darkTimber);
    }
    for (const tz of [C, 34, 52, 70, D - 1]) {
      g.box(A, FLOOR2 + 1, tz, A + 1, PLATE, tz + 1, darkTimber);
      g.box(B - 1, FLOOR2 + 1, tz, B, PLATE, tz + 1, darkTimber);
    }
    for (let qy = GRADE + 6; qy < FLOOR2 - 2; qy += 4) {
      const qCol = paint('ashlar', PALETTE.trim);
      g.box(A - 1, qy, C - 1, A + 2, qy + 1, C + 2, qCol);
      g.box(B - 2, qy, C - 1, B + 1, qy + 1, C + 2, qCol);
      g.box(A - 1, qy, D - 2, A + 2, qy + 1, D + 1, qCol);
      g.box(B - 2, qy, D - 2, B + 1, qy + 1, D + 1, qCol);
    }
  }
  // Eaves timber cornice plate
  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE, C, darkTimber);
  g.box(A - 1, PLATE - 1, D, B + 1, PLATE, D + 1, darkTimber);
  g.box(A - 1, PLATE - 1, C - 1, A, PLATE, D + 1, darkTimber);
  g.box(B, PLATE - 1, C - 1, B + 1, PLATE, D + 1, darkTimber);

  // 3. South Covered Guild Porch, Timber Columns & Pitched Porch Awning
  for (const px of [24, 46, 74, 96]) {
    g.box(px - 1, GRADE + 2, PORCH_Z - 2, px + 1, GRADE + 6, PORCH_Z, paint('ashlar', PALETTE.darkStone));
    g.box(px, GRADE + 7, PORCH_Z - 2, px + 1, FLOOR2 - 3, PORCH_Z - 1, darkTimber);
  }
  g.box(22, FLOOR2 - 4, PORCH_Z - 2, 98, FLOOR2 - 2, PORCH_Z, darkTimber);
  for (let dz = 0; dz <= PORCH_Z - D; dz++) {
    const ry = FLOOR2 + 2 - Math.floor(dz * 0.42);
    g.box(20, ry, D + dz, 100, ry + 1, D + dz, paint('tile', dz % 3 === 0 ? PALETTE.tileDark : PALETTE.tileRoof));
  }

  // 4. Three Wide Unobstructed Ground-Floor Portals (`g.clearBox`, zero glass in passages)
  // 4a. South Main Guild Portal (2.10m wide x 2.60m tall)
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 2, D - 3, MID_X + DOOR_HALF_W, GRADE + 1 + DOOR_H, D + 2);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 2, GRADE + 2, D - 1, MID_X - DOOR_HALF_W - 1, GRADE + 2 + DOOR_H, D + 1, paint('ashlar', PALETTE.trim));
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 2, D - 1, MID_X + DOOR_HALF_W + 2, GRADE + 2 + DOOR_H, D + 1, paint('ashlar', PALETTE.trim));
    g.box(MID_X - DOOR_HALF_W - 2, GRADE + 2 + DOOR_H, D - 1, MID_X + DOOR_HALF_W + 2, GRADE + 4 + DOOR_H, D + 1, paint('ashlar', PALETTE.trim));
    g.box(MID_X - 2, GRADE + 2 + DOOR_H, D, MID_X + 2, GRADE + 5 + DOOR_H, D + 2, paint('ashlar', PALETTE.indigoStone));
    g.box(MID_X - 1, GRADE + 3 + DOOR_H, D + 2, MID_X + 1, GRADE + 4 + DOOR_H, D + 2, paint('metal', PALETTE.gold));
  }

  // 4b. East Courtyard Side Portal (1.50m wide x 2.40m tall) connecting 1F hall to dye vats
  g.clearBox(B - 3, GRADE + 2, 46, B + 2, GRADE + 25, 60);
  if (!isLod1) {
    g.box(B - 1, GRADE + 2, 44, B + 1, GRADE + 26, 45, paint('ashlar', PALETTE.trim));
    g.box(B - 1, GRADE + 2, 61, B + 1, GRADE + 26, 62, paint('ashlar', PALETTE.trim));
    g.box(B - 1, GRADE + 26, 44, B + 1, GRADE + 28, 62, paint('timber', PALETTE.woodDark));
  }

  // 4c. North Rear Cloth-Bale Portal (1.70m wide x 2.40m tall)
  g.clearBox(MID_X - 8, GRADE + 2, C - 2, MID_X + 8, GRADE + 25, C + 3);
  if (!isLod1) {
    g.box(MID_X - 10, GRADE + 2, C - 1, MID_X - 9, GRADE + 26, C + 1, paint('ashlar', PALETTE.trim));
    g.box(MID_X + 9, GRADE + 2, C - 1, MID_X + 10, GRADE + 26, C + 1, paint('ashlar', PALETTE.trim));
    g.box(MID_X - 10, GRADE + 26, C - 1, MID_X + 10, GRADE + 28, C + 1, paint('timber', PALETTE.woodDark));
  }

  // 5. Continuous 17-Step Solid Oak Interior Staircase along West Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=75, y=2) to 2F (z=27, y=34), width = 1.20m (x = 22..33)
  g.clearBox(22, FLOOR2 - 1, 28, 33, FLOOR2 + 12, 76);
  for (let s = 0; s < 17; s++) {
    const stepTop = GRADE + 2 + s * 2; // 2..34
    const zBack = 75 - s * 3;
    const zFront = zBack - 2;
    g.box(22, GRADE + 2, zFront, 33, stepTop, zBack, oakTimber);
    if (!isLod1) {
      g.box(22, stepTop, zBack, 33, stepTop, zBack, darkTimber);
    }
  }
  if (!isLod1) {
    // 2F stairwell safety balustrades seated cleanly on solid uncut 2F slab (x=34..35, z=77..78)
    g.box(34, FLOOR2 + 1, 28, 35, FLOOR2 + 9, 29, darkTimber);
    g.box(34, FLOOR2 + 1, 52, 35, FLOOR2 + 9, 53, darkTimber);
    g.box(34, FLOOR2 + 1, 77, 35, FLOOR2 + 9, 78, darkTimber);
    g.box(22, FLOOR2 + 1, 77, 23, FLOOR2 + 9, 78, darkTimber);
    g.box(34, FLOOR2 + 8, 28, 35, FLOOR2 + 9, 78, oakTimber);
    g.box(22, FLOOR2 + 8, 77, 35, FLOOR2 + 9, 78, oakTimber);
    for (let bz = 32; bz <= 74; bz += 4) {
      g.box(34, FLOOR2 + 1, bz, 34, FLOOR2 + 7, bz, darkTimber);
    }
    for (let bx = 25; bx <= 31; bx += 3) {
      g.box(bx, FLOOR2 + 1, 77, bx, FLOOR2 + 7, 77, darkTimber);
    }
  }

  // 6. North-East Stone Dye-Boiler Hearth, Copper Cauldron & Continuous Hollow Vertical Chimney
  g.box(84, GRADE + 2, 20, 96, GRADE + 12, 28, paint('ashlar', PALETTE.darkStone));
  g.clearBox(87, GRADE + 3, 24, 93, GRADE + 9, 29);
  g.box(87, GRADE + 3, 24, 93, GRADE + 4, 26, PALETTE.ember, 'emissive_lamp');
  if (!isLod1) {
    g.box(88, GRADE + 5, 25, 92, GRADE + 5, 26, PALETTE.ember, 'emissive_lamp');
  }
  g.box(86, GRADE + 12, 21, 94, GRADE + 17, 27, paint('metal', PALETTE.copper));
  g.clearBox(88, GRADE + 14, 23, 92, GRADE + 17, 25);
  // Continuous hollow vertical brick chimney stack rising cleanly through 2F & roof (y=18..100)
  g.box(86, GRADE + 18, 20, 94, 100, 26, paint('ashlar', PALETTE.brickKiln));
  g.clearBox(88, GRADE + 18, 22, 92, 100, 24);
  if (!isLod1) {
    g.box(85, 98, 19, 95, 99, 27, paint('ashlar', PALETTE.trim));
    g.clearBox(88, 98, 22, 92, 99, 24);
    g.box(86, 100, 20, 87, 102, 21, paint('ashlar', PALETTE.darkStone));
    g.box(93, 100, 20, 94, 102, 21, paint('ashlar', PALETTE.darkStone));
    g.box(86, 100, 25, 87, 102, 26, paint('ashlar', PALETTE.darkStone));
    g.box(93, 100, 25, 94, 102, 26, paint('ashlar', PALETTE.darkStone));
    g.box(86, 103, 20, 94, 104, 26, paint('ashlar', PALETTE.trim));
  }

  // 7. East Side-Yard Twin Recessed Stone Indigo Dye & Rinsing Vats (zero baked water voxels!)
  for (const [vz0, vz1] of [[NORTH_VAT_Z0, NORTH_VAT_Z1], [SOUTH_VAT_Z0, SOUTH_VAT_Z1]]) {
    g.box(VAT_X0, GRADE + 2, vz0, VAT_X1, VAT_RIM_Y, vz1, paint('ashlar', PALETTE.darkStone));
    g.box(VAT_X0 + 1, GRADE + 2, vz0 + 1, VAT_X1 - 1, VAT_RIM_Y, vz1 - 1, paint('ashlar', PALETTE.indigoStone));
    g.clearBox(VAT_X0 + 2, VAT_BED_Y, vz0 + 2, VAT_X1 - 2, VAT_RIM_Y + 2, vz1 - 2);
    if (!isLod1) {
      g.box(VAT_X0, VAT_RIM_Y, vz0, VAT_X1, VAT_RIM_Y, vz0 + 1, paint('ashlar', PALETTE.trim));
      g.box(VAT_X0, VAT_RIM_Y, vz1 - 1, VAT_X1, VAT_RIM_Y, vz1, paint('ashlar', PALETTE.trim));
      g.box(VAT_X0, VAT_RIM_Y, vz0, VAT_X0 + 1, VAT_RIM_Y, vz1, paint('ashlar', PALETTE.trim));
      g.box(VAT_X1 - 1, VAT_RIM_Y, vz0, VAT_X1, VAT_RIM_Y, vz1, paint('ashlar', PALETTE.trim));
    }
  }

  // Towering East Courtyard Dark-Oak Cloth-Drying Racks (bonded to courtyard floor)
  buildDryingRackFrame(g, 107, 127, 23, 52, isLod1);
  buildDryingRackFrame(g, 107, 127, 46, 52, isLod1);
  buildDryingRackFrame(g, 107, 127, 60, 52, isLod1);
  buildDryingRackFrame(g, 107, 127, 82, 52, isLod1);
  g.box(107, 51, 24, 108, 52, 46, darkTimber);
  g.box(126, 51, 24, 127, 52, 46, darkTimber);
  g.box(107, 51, 61, 108, 52, 82, darkTimber);
  g.box(126, 51, 61, 127, 52, 82, darkTimber);

  // Hanging dyed cloth bolts on drying racks (6 clothParts + 2 guild banners, pin: 'top')
  clothRecords.push(
    { x: 113, y: 40, z: 24, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
    { x: 121, y: 40, z: 24, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.moonWhite },
    { x: 117, y: 40, z: 46, w: 0.85, h: 2.2, rotation: [0, 0, 0], tint: PALETTE.indigoDeep },
    { x: 113, y: 40, z: 60, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.ochreRed },
    { x: 121, y: 40, z: 60, w: 0.75, h: 2.1, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
    { x: 117, y: 40, z: 82, w: 0.85, h: 2.2, rotation: [0, 0, 0], tint: PALETTE.moonWhite },
    { x: 42, y: 50, z: D + 1, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
    { x: 78, y: 50, z: D + 1, w: 0.7, h: 1.8, rotation: [0, 0, 0], tint: PALETTE.indigoCloth },
  );

  // 8. Steep Pitched Slate-Blue Tile Gable Roof (y = 64..97, 4-cell overlap -> zero detached_cells)
  const roofStartY = PLATE;
  const roofPeakH = 33;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const gy = roofStartY + dy;
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 4 - Math.round(dy * 1.32));
    const tileCol = dy >= roofPeakH - 1
      ? paint('metal', PALETTE.gold)
      : paint('tile', dy % 4 === 0 ? PALETTE.tileDark : PALETTE.tileRoof);
    g.box(MID_X - halfW, gy, C - 3, MID_X + halfW, gy, D + 3, tileCol);
    if (halfW > 5 && dy < roofPeakH - 3) {
      g.clearBox(MID_X - halfW + 4, gy, C + 3, MID_X + halfW - 4, gy, D - 3);
    }
    const gableW = Math.max(0, halfW - 4);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 2, plasterWall);
      g.box(MID_X - gableW, gy, D - 2, MID_X + gableW, gy, D, plasterWall);
      if (!isLod1) {
        g.box(MID_X - gableW - 1, gy, C - 1, MID_X - gableW, gy, C + 1, darkTimber);
        g.box(MID_X + gableW, gy, C - 1, MID_X + gableW + 1, gy, C + 1, darkTimber);
        g.box(MID_X - gableW - 1, gy, D - 1, MID_X - gableW, gy, D + 1, darkTimber);
        g.box(MID_X + gableW, gy, D - 1, MID_X + gableW + 1, gy, D + 1, darkTimber);
      }
    }
  }
  g.clearBox(88, PLATE, 22, 92, 99, 24);

  if (!isLod1) {
    // 4 Grounded Pitched Roof Dormers (2 West slope + 2 East slope, deeply merged into roof slope)
    for (const dz of [38, 68]) {
      for (const [xBase, outDir] of [[A + 8, -1], [B - 8, 1]]) {
        const xLo = Math.min(xBase + outDir * 3, xBase - outDir * 10);
        const xHi = Math.max(xBase + outDir * 3, xBase - outDir * 10);
        g.box(xLo, roofStartY + 4, dz - 5, xHi, roofStartY + 15, dz + 5, plasterWall);
        g.clearBox(xLo + 1, roofStartY + 6, dz - 3, xHi - 1, roofStartY + 13, dz + 3);
        for (let ddy = 0; ddy <= 4; ddy++) {
          g.box(xLo - 1, roofStartY + 15 + ddy, dz - 6 + ddy, xHi + 1, roofStartY + 15 + ddy, dz + 6 - ddy, paint('tile', PALETTE.tileDark));
        }
      }
    }
  }

  // 9. Recessed Timber-Lattice Windows (16 glassPanes, strictly clear of all portals & stairs)
  for (const wx of [34, 86]) {
    buildLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: GRADE + 11, halfW: 5, height: 14, tint: 0xffe4a8 }, isLod1);
  }
  for (const wx of [34, MID_X, 86]) {
    buildLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 5, height: 14, tint: 0xb6d8ea }, isLod1);
  }
  buildLatticeWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: PLATE + 6, halfW: 4, height: 9, tint: 0xb6d8ea }, isLod1);

  buildLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: 34, y0: GRADE + 11, halfW: 5, height: 14, tint: 0xb6d8ea }, isLod1);
  for (const wx of [34, MID_X, 76]) {
    buildLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 9, halfW: 5, height: 14, tint: 0xb6d8ea }, isLod1);
  }
  buildLatticeWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: MID_X, y0: PLATE + 6, halfW: 4, height: 9, tint: 0xb6d8ea }, isLod1);

  for (const wz of [40, 68]) {
    buildLatticeWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 10, halfW: 5, height: 13, tint: 0xb6d8ea }, isLod1);
  }

  buildLatticeWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: 74, y0: GRADE + 11, halfW: 5, height: 13, tint: 0xffe4a8 }, isLod1);
  for (const wz of [40, 68]) {
    buildLatticeWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 10, halfW: 5, height: 13, tint: 0xb6d8ea }, isLod1);
  }

  // 10. Interior Furnishings, Looms, Cloth Bolt Racks & Nocturnal Lanterns (LOD0 rich craft)
  if (!isLod1) {
    // 1F Folded dyed cloth bolt racks along East wall & ledger counter
    g.box(85, GRADE + 2, 68, 95, GRADE + 10, 80, oakTimber);
    g.box(86, GRADE + 11, 70, 94, GRADE + 11, 78, darkTimber);
    g.box(87, GRADE + 12, 70, 92, GRADE + 13, 73, paint('silk', PALETTE.indigoCloth));
    g.box(87, GRADE + 12, 75, 92, GRADE + 13, 78, paint('silk', PALETTE.moonWhite));
    g.box(38, GRADE + 2, 20, 48, GRADE + 16, 25, darkTimber);
    g.box(39, GRADE + 6, 21, 47, GRADE + 8, 24, paint('silk', PALETTE.indigoCloth));
    g.box(39, GRADE + 11, 21, 47, GRADE + 13, 24, paint('silk', PALETTE.ochreRed));

    // 2F Two Heavy Timber Weaving Looms & dyed yarn shelf
    buildHeavyWeavingLoom(g, 65, 42, FLOOR2, PALETTE.indigoCloth);
    buildHeavyWeavingLoom(g, 65, 70, FLOOR2, PALETTE.ochreRed);
    g.box(90, FLOOR2 + 1, 46, 97, FLOOR2 + 15, 64, darkTimber);
    g.box(91, FLOOR2 + 5, 48, 96, FLOOR2 + 7, 62, paint('silk', PALETTE.indigoCloth));
    g.box(91, FLOOR2 + 10, 48, 96, FLOOR2 + 12, 62, paint('silk', PALETTE.moonWhite));

    // Nocturnal Warm Hanging Chandeliers (1F & 2F, bonded to ceiling/beams)
    for (const lz of [40, 68]) {
      g.box(MID_X, FLOOR2 - 7, lz, MID_X, FLOOR2 - 1, lz, paint('metal', PALETTE.iron));
      g.box(MID_X - 1, FLOOR2 - 9, lz - 1, MID_X + 1, FLOOR2 - 7, lz + 1, PALETTE.lamp, 'emissive_lamp');
      g.box(A + 3, PLATE - 2, lz, B - 3, PLATE - 1, lz, darkTimber);
      g.box(MID_X, PLATE - 9, lz, MID_X, PLATE - 2, lz, paint('metal', PALETTE.iron));
      g.box(MID_X - 1, PLATE - 11, lz - 1, MID_X + 1, PLATE - 9, lz + 1, PALETTE.lamp, 'emissive_lamp');
    }
    // East courtyard work lantern mounted on East wall beside side portal
    g.box(B + 1, GRADE + 19, 43, B + 2, GRADE + 20, 44, paint('metal', PALETTE.iron));
    g.box(B + 1, GRADE + 16, 43, B + 2, GRADE + 18, 44, PALETTE.lamp, 'emissive_lamp');
  }

  // South porch warm entry lanterns bonded to flanking porch posts (visible at all LODs)
  for (const lx of [46, 74]) {
    g.box(lx, FLOOR2 - 8, PORCH_Z - 3, lx + 1, FLOOR2 - 5, PORCH_Z - 2, PALETTE.lamp, 'emissive_lamp');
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
    waterLayout,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  return handle;
}
