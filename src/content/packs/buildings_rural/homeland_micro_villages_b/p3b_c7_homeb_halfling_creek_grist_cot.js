/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_halfling_creek_grist_cot.js
 * Phase 3 (Wave P3B28 Seat 4) Standalone Rural Homeland Module:
 * `c7_homeb_halfling_creek_grist_cot` - 半身人溪畔磨坊小屋
 * (Halfling Creekside Waterwheel Gristmill Cottage).
 *
 * Phase 3 P3B28 Engineering & Creekside Gristmill Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Waterwheel Grist-Milling & Baking Floor
 *     (`0.0m`) to 2F Grain-Storage & Cozy Cottage Loft (`3.40m`) via a continuous 17-step
 *     solid oak interior staircase along the West wall (`1.20m` wide, rise `0.20m`, tread
 *     `0.30m`) with unobstructed stairwell headroom (`>= 2.90m`) and slab-seated 2F oak
 *     balustrades (`detached_cells = 0`), plus wide clear portals carved via `g.clearBox`
 *     (South Round-Arch Door `2.10m x 2.50m`, North Rear Grain-Receiving Door `1.70m x 2.40m`,
 *     zero glass in passages).
 *  2. Heritage Rivervale Gristmill Silhouette & 3D `waterLayout` v2: flush-grounded mossy
 *     river-cobble plinth (`bufMinY === 0`, `groundOffsetY === 0`), warm cream half-timbered
 *     plaster walls, emerald shutters & flower boxes, pitched warm-shingle gable roof with
 *     dormers, dry-carved stone-lined East creek millrace registered strictly via 3D
 *     `waterLayout` v2 (zero baked water voxels), overhead timber headrace sluice flume,
 *     100% 6-connected stepped-paddle oak waterwheel driving the 1F stone millstone assembly,
 *     and North-East cobblestone baking hearth with continuous hollow vertical chimney flue.
 *  3. Nocturnal Hearth & Warm Cottage Window Glow: warm orange baking-hearth embers
 *     (`0xff8c2e`), warm golden veranda, millrace-pier & interior lanterns (`0xffc754`, all
 *     `emissive_lamp`), 12 warm-tinted cottage `glassPanes`, 6 top-pinned rivervale green &
 *     cream striped awnings/pennants (`clothParts`, `pin: 'top'`), and static top-level
 *     exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `furnishingMeta`,
 *     `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing `readAtomicSpec()`
 *     without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_halfling_creek_grist_cot';

const VS = 0.10; // 100mm mossy river-cobble, cream plaster, oak timber & shingle grain
const GRID_W = 134; // 13.40m width (main mill cottage x=20..96 + East creek millrace & waterwheel x=96..126)
const GRID_H = 104; // 10.40m height (pitched shingle gable ridge + NE cobblestone chimney)
const GRID_D = 108; // 10.80m depth (main cottage z=18..84 + South oat-sack veranda z=84..96)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Grain-Storage & Cozy Cottage Loft slab top = 3.40m
const PLATE = 62; // Warm shingle gable roof eave plate = 6.20m

// Main 2-story creekside gristmill cottage footprint
const A = 20; // West wall (interior West oak staircase runs x = 24..35)
const B = 96; // East wall (waterwheel axle pierces East wall into 1F millstone pair)
const C = 18; // North rear wall (grain-receiving door & NE cobblestone baking hearth)
const D = 84; // South front wall (covered oat-sack veranda z = 84..96)
const VERANDA_Z = 96;
const MID_X = Math.floor((A + B) / 2); // 58
const MID_Z = Math.floor((C + D) / 2); // 51

// Primary South Round-Arch Halfling Portal (2.10m wide x 2.50m tall clear opening)
const DOOR_HALF_W = 10;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 21 cells = 2.10m
const DOOR_H = 25; // 25 cells = 2.50m

// Dry-carved East Creek Millrace Channel (zero baked water voxels!)
const CREEK_X0 = 98;
const CREEK_X1 = 124;
const CREEK_Z0 = 14;
const CREEK_Z1 = 92;
const CREEK_BED_Y = 2; // 0.20m dry-carved cobble channel floor
const CREEK_WATER_Y = 6; // 0.60m reserved flowing creek water surface
const CREEK_RIM_Y = 8; // 0.80m stone creek bank wall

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

// Canonical 3D waterLayout v2 for the dry-carved East creek millrace channel
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'east_creek_millrace_channel',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(CREEK_X0 + 2), toLocalZ(CREEK_Z0 + 2)]),
        Object.freeze([toLocalX(CREEK_X1 - 2), toLocalZ(CREEK_Z0 + 2)]),
        Object.freeze([toLocalX(CREEK_X1 - 2), toLocalZ(CREEK_Z1 - 2)]),
        Object.freeze([toLocalX(CREEK_X0 + 2), toLocalZ(CREEK_Z1 - 2)]),
      ]),
      bottomY: toLocalY(CREEK_BED_Y),
      levelY: toLocalY(CREEK_WATER_Y),
      rimY: toLocalY(CREEK_RIM_Y),
      waveM: 0.02,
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
  name: '半身人溪畔磨坊小屋',
  nameZh: '半身人溪畔磨坊小屋',
  nameEn: 'Halfling Creekside Waterwheel Gristmill Cottage',
  shortName: 'halfling_creek_grist_cot',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'rivervale_shires',
  buildingRole: 'halfling_watermill',
  massingTopology: 'two_story_creekside_watermill_cottage',
  roofStyle: 'pitched_warm_shingle_gable_with_dormers',
  lore: '青苔卵石基座与暖黄泥灰半木立面的半身人溪畔磨坊小屋：南设圆拱门廊、燕麦粮袋与翠绿百叶花箱，东侧干挖石砌引水溪槽架设橡木水车与高位木引水槽直连室内石磨，东北角配贯通烟囱烘焙壁炉，室内西墙十七级橡木梯直通二层谷仓起居阁楼。',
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
      id: 'west_cottage_oak_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 2),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(24), toLocalX(35)]),
      zRangeM: Object.freeze([toLocalZ(23), toLocalZ(73)]),
      stepCount: 17,
      riseMeters: 0.2,
      treadMeters: 0.3,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grist_milling_floor',
      name: '一层水车石磨碾麦厅',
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
      id: 'grain_storage_loft',
      name: '二层谷仓与阁楼起居间',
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
    id: 'door_south_round_arch',
    kind: 'door',
    label: '磨坊圆拱正门',
    approachLocal: makePose(MID_X, GRADE + 2, D + 9, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 2, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 2, D - 7, Math.PI),
  }),
  Object.freeze({
    id: 'station_grist_millstone',
    kind: 'station',
    label: '一层水力石磨磨盘',
    approachLocal: makePose(76, GRADE + 2, 51, Math.PI * 0.5),
    contactLocal: makePose(84, GRADE + 10, 51, Math.PI * 0.5),
    exitLocal: makePose(74, GRADE + 2, 51, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'water_creek_millrace',
    kind: 'water',
    label: '东侧溪畔引水槽',
    approachLocal: makePose(96, GRADE + 2, 74, Math.PI * 0.5),
    contactLocal: makePose(100, GRADE + 8, 74, Math.PI * 0.5),
    exitLocal: makePose(94, GRADE + 2, 74, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_baking_hearth',
    kind: 'light',
    label: '东北卵石烘焙壁炉',
    approachLocal: makePose(80, GRADE + 2, 31, Math.PI),
    contactLocal: makePose(80, GRADE + 8, 24, Math.PI),
    exitLocal: makePose(80, GRADE + 2, 33, 0),
  }),
  Object.freeze({
    id: 'rest_grain_loft_bed',
    kind: 'rest',
    label: '二层阁楼暖被木床',
    approachLocal: makePose(74, FLOOR2, 33, Math.PI * 0.5),
    contactLocal: makePose(82, FLOOR2 + 6, 33, Math.PI * 0.5),
    exitLocal: makePose(72, FLOOR2, 33, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_milling_ledger',
    kind: 'text',
    label: '磨坊收麦过磅账台',
    approachLocal: makePose(72, GRADE + 2, 72, Math.PI * 0.5),
    contactLocal: makePose(80, GRADE + 9, 72, Math.PI * 0.5),
    exitLocal: makePose(70, GRADE + 2, 72, -Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'rivervale_halfling_creekside_gristmill',
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'creek_oak_paddle_waterwheel',
    'headrace_timber_sluice_flume',
    'grist_stone_millstone_pair',
    'cobble_baking_hearth_chimney',
    'veranda_oat_grain_sacks',
    'milling_tally_counter',
    'loft_grain_sack_stacks',
    'cozy_loft_timber_bed',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_round_arch',
      kind: 'door',
      socket: 'door_south_round_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 2), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_grist_millstone',
      kind: 'station',
      domain: 'milling',
      socket: 'station_grist_millstone',
      at: Object.freeze([toLocalX(84), toLocalY(GRADE + 10), toLocalZ(51)]),
    }),
    Object.freeze({
      id: 'water_creek_millrace',
      kind: 'water',
      socket: 'water_creek_millrace',
      at: Object.freeze([toLocalX(100), toLocalY(GRADE + 8), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'light_baking_hearth',
      kind: 'light',
      socket: 'light_baking_hearth',
      at: Object.freeze([toLocalX(80), toLocalY(GRADE + 8), toLocalZ(24)]),
    }),
    Object.freeze({
      id: 'rest_grain_loft_bed',
      kind: 'rest',
      socket: 'rest_grain_loft_bed',
      at: Object.freeze([toLocalX(82), toLocalY(FLOOR2 + 6), toLocalZ(33)]),
    }),
    Object.freeze({
      id: 'text_milling_ledger',
      kind: 'text',
      socket: 'text_milling_ledger',
      at: Object.freeze([toLocalX(80), toLocalY(GRADE + 9), toLocalZ(72)]),
    }),
  ]),
});

// Heritage Rivervale Halfling Mossy-Cobble, Warm Cream Plaster, Oak & Emerald Shutter Palette
const PAL = Object.freeze({
  cobbleDark: 0x454c45,
  cobbleMid: 0x596159,
  cobbleLight: 0x868f84,
  mossGreen: 0x4e7548,
  plasterCream: 0xe6decb,
  plasterWarm: 0xdccfa8,
  timberDark: 0x4a3320,
  timberOak: 0x61442b,
  timberLight: 0x7d5a3b,
  floorPlank: 0xbfa178,
  shutterGreen: 0x456e54,
  awningGreen: 0x487856,
  awningCream: 0xefe8d5,
  roofMain: 0x8c563a,
  roofAlt: 0xa46b48,
  roofRidge: 0x5e4933,
  grainSack: 0xd9b875,
  blossomWarm: 0xe89c5a,
  millstone: 0x7b827a,
  ironDark: 0x303630,
  quiltRed: 0xa64438,
  lanternWarm: 0xffc754,
  hearthEmber: 0xff8c2e,
});

function buildCottageWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint, flowerBox } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const oakDark = paint('timber', PAL.timberDark);
  const shutter = paint('timber', PAL.shutterGreen);

  if (isSide) {
    g.clearBox(plane - 2, y0, centerU - halfW, plane + 2, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 2, y0 - 1, centerU - halfW - 1, plane + 2, y0 - 1, centerU + halfW + 1, oakDark);
      g.box(plane - 2, y0 + height + 1, centerU - halfW - 1, plane + 2, y0 + height + 1, centerU + halfW + 1, oakDark);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, oakDark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, oakDark);
      // Emerald timber shutters flanking window
      const sx = outDir > 0 ? plane + 1 : plane - 1;
      g.box(sx, y0, centerU - halfW - 3, sx, y0 + height, centerU - halfW - 1, shutter);
      g.box(sx, y0, centerU + halfW + 1, sx, y0 + height, centerU + halfW + 3, shutter);
      if (flowerBox) {
        const bx0 = outDir > 0 ? plane + 1 : plane - 3;
        const bx1 = outDir > 0 ? plane + 3 : plane - 1;
        g.box(bx0, y0 - 3, centerU - halfW, bx1, y0 - 2, centerU + halfW, oakDark);
        g.box(bx0, y0 - 1, centerU - halfW + 1, bx1, y0 - 1, centerU + halfW - 1, paint('thatch', PAL.mossGreen));
        g.box(bx0, y0, centerU - 1, bx1, y0, centerU + 1, paint('silk', PAL.blossomWarm));
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 2, centerU + halfW, y0 + height, plane + 2);
    if (!isLod1) {
      g.box(centerU - halfW - 1, y0 - 1, plane - 2, centerU + halfW + 1, y0 - 1, plane + 2, oakDark);
      g.box(centerU - halfW - 1, y0 + height + 1, plane - 2, centerU + halfW + 1, y0 + height + 1, plane + 2, oakDark);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, oakDark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, oakDark);
      const sz = outDir > 0 ? plane + 1 : plane - 1;
      g.box(centerU - halfW - 3, y0, sz, centerU - halfW - 1, y0 + height, sz, shutter);
      g.box(centerU + halfW + 1, y0, sz, centerU + halfW + 3, y0 + height, sz, shutter);
      if (flowerBox) {
        const bz0 = outDir > 0 ? plane + 1 : plane - 3;
        const bz1 = outDir > 0 ? plane + 3 : plane - 1;
        g.box(centerU - halfW, y0 - 3, bz0, centerU + halfW, y0 - 2, bz1, oakDark);
        g.box(centerU - halfW + 1, y0 - 1, bz0, centerU + halfW - 1, y0 - 1, bz1, paint('thatch', PAL.mossGreen));
        g.box(centerU - 1, y0, bz0, centerU + 1, y0, bz1, paint('silk', PAL.blossomWarm));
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
    tint: tint || 0xffe29a,
  });
}

function buildOakWaterwheel(g, wheelX0, wheelX1, cy, cz, radius, isLod1) {
  const oakDark = paint('timber', PAL.timberDark);
  const oakMid = paint('timber', PAL.timberOak);
  const ironMat = paint('metal', PAL.ironDark);

  // Heavy oak horizontal axle piercing from inside 1F millstone out to East stone pier
  g.box(86, cy - 1, cz - 1, wheelX1 + 4, cy + 1, cz + 1, oakDark);
  // Grounded East creek-channel stone axle pier (y = 0..cy+2)
  g.box(wheelX1 + 2, GRADE, cz - 2, wheelX1 + 5, cy + 2, cz + 2, paint('ashlar', PAL.cobbleMid));

  // Solid 6-connected orthogonal cross spokes (bonded directly to axle and outer rims)
  g.box(wheelX0 + 1, cy - radius + 1, cz - 1, wheelX0 + 2, cy + radius - 1, cz + 1, oakDark);
  g.box(wheelX1 - 2, cy - radius + 1, cz - 1, wheelX1 - 1, cy + radius - 1, cz + 1, oakDark);
  g.box(wheelX0 + 1, cy - 1, cz - radius + 1, wheelX0 + 2, cy + 1, cz + radius - 1, oakDark);
  g.box(wheelX1 - 2, cy - 1, cz - radius + 1, wheelX1 - 1, cy + 1, cz + radius - 1, oakDark);

  // Twin thick 6-connected wheel rims + stepped paddle buckets across x = wheelX0..wheelX1
  for (let a = 0; a < 48; a++) {
    const theta = (a / 48) * Math.PI * 2;
    const ry = Math.round(cy + Math.sin(theta) * radius);
    const rz = Math.round(cz + Math.cos(theta) * radius);
    g.box(wheelX0, ry - 1, rz - 1, wheelX0 + 1, ry + 1, rz + 1, oakMid);
    g.box(wheelX1 - 1, ry - 1, rz - 1, wheelX1, ry + 1, rz + 1, oakMid);
    if (a % 4 === 0) {
      // Cross-wheel paddle board solidly spanning between the two rims
      g.box(wheelX0, ry - 1, rz - 1, wheelX1, ry, rz, isLod1 ? oakMid : oakDark);
    }
  }
  if (!isLod1) {
    // Iron hub bands around axle
    g.box(wheelX0 - 1, cy - 2, cz - 2, wheelX0 + 1, cy + 2, cz + 2, ironMat);
    g.box(wheelX1 - 1, cy - 2, cz - 2, wheelX1 + 1, cy + 2, cz + 2, ironMat);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const paneRecords = [];
  const clothRecords = [];

  const cobbleDark = paint('ashlar', PAL.cobbleDark);
  const cobbleMid = paint('ashlar', PAL.cobbleMid);
  const cobbleLight = paint('ashlar', PAL.cobbleLight);
  const mossMat = paint('thatch', PAL.mossGreen);
  const plasterWarm = paint('plaster', PAL.plasterWarm);
  const plasterCream = paint('plaster', PAL.plasterCream);
  const timberDark = paint('timber', PAL.timberDark);
  const timberOak = paint('timber', PAL.timberOak);
  const floorPlank = paint('timber', PAL.floorPlank);
  const shutterGreen = paint('timber', PAL.shutterGreen);
  const grainSack = paint('thatch', PAL.grainSack);

  // 1. Flush Grounded Mossy-Cobble Foundation, South Veranda & Dry-Carved East Creek Millrace (Y = 0..1)
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 1, D + 2, cobbleDark);
  g.box(A + 2, GRADE + 1, C + 2, B - 2, GRADE + 1, D - 2, floorPlank);
  // South veranda cobble terrace
  g.box(A - 2, GRADE, D + 2, B + 2, GRADE + 1, VERANDA_Z, cobbleMid);
  // North grain-receiving apron
  g.box(MID_X - 12, GRADE, C - 5, MID_X + 12, GRADE + 1, C - 2, cobbleMid);

  // Dry-carved Stone-Lined East Creek Millrace Channel (zero baked water voxels!)
  g.box(CREEK_X0, GRADE, CREEK_Z0, CREEK_X1, CREEK_RIM_Y, CREEK_Z1, cobbleMid);
  g.clearBox(CREEK_X0 + 2, CREEK_BED_Y, CREEK_Z0 + 2, CREEK_X1 - 2, CREEK_RIM_Y + 2, CREEK_Z1 - 2);
  if (!isLod1) {
    // Mossy stone coping along creek channel rims
    g.box(CREEK_X0, CREEK_RIM_Y, CREEK_Z0, CREEK_X0 + 1, CREEK_RIM_Y, CREEK_Z1, cobbleLight);
    g.box(CREEK_X1 - 1, CREEK_RIM_Y, CREEK_Z0, CREEK_X1, CREEK_RIM_Y, CREEK_Z1, cobbleLight);
    g.box(CREEK_X1 - 1, CREEK_RIM_Y + 1, 24, CREEK_X1, CREEK_RIM_Y + 1, 36, mossMat);
    g.box(CREEK_X1 - 1, CREEK_RIM_Y + 1, 68, CREEK_X1, CREEK_RIM_Y + 1, 80, mossMat);
  }

  // 2. Two-Story Mossy-Cobble & Warm Cream Half-Timbered Cottage Shell (1F y=2..33, 2F y=34..62)
  // Cobble base dado (y = 2..13) + warm cream plaster upper walls (y = 14..PLATE)
  g.box(A, GRADE + 2, C, B, GRADE + 13, C + 2, cobbleMid);
  g.box(A, GRADE + 2, D - 2, B, GRADE + 13, D, cobbleMid);
  g.box(A, GRADE + 2, C, A + 2, GRADE + 13, D, cobbleMid);
  g.box(B - 2, GRADE + 2, C, B, GRADE + 13, D, cobbleMid);

  g.box(A, GRADE + 14, C, B, PLATE, C + 2, plasterCream);
  g.box(A, GRADE + 14, D - 2, B, PLATE, D, plasterWarm);
  g.box(A, GRADE + 14, C, A + 2, PLATE, D, plasterCream);
  g.box(B - 2, GRADE + 14, C, B, PLATE, D, plasterWarm);

  // Story 2 solid oak floor slab (built BEFORE stairwell cutout)
  g.box(A + 1, FLOOR2 - 1, C + 1, B - 1, FLOOR2, D - 1, floorPlank);

  // Half-timbered oak belt beams & corner posts
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, C, timberDark);
  g.box(A - 1, FLOOR2 - 1, D, B + 1, FLOOR2 + 1, D + 1, timberDark);
  g.box(A - 1, FLOOR2 - 1, C - 1, A, FLOOR2 + 1, D + 1, timberDark);
  g.box(B, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, timberDark);

  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE, C, timberDark);
  g.box(A - 1, PLATE - 1, D, B + 1, PLATE, D + 1, timberDark);
  g.box(A - 1, PLATE - 1, C - 1, A, PLATE, D + 1, timberDark);
  g.box(B, PLATE - 1, C - 1, B + 1, PLATE, D + 1, timberDark);

  if (!isLod1) {
    for (const tx of [A, 34, 46, 70, 82, B - 1]) {
      g.box(tx, GRADE + 14, D - 1, tx + 1, PLATE, D, timberDark);
      g.box(tx, GRADE + 14, C, tx + 1, PLATE, C + 1, timberDark);
    }
    for (const tz of [C, 34, 51, 68, D - 1]) {
      g.box(A, GRADE + 14, tz, A + 1, PLATE, tz + 1, timberDark);
      g.box(B - 1, GRADE + 14, tz, B, PLATE, tz + 1, timberDark);
    }
  }

  // 3. South Covered Oat-Sack Veranda & Sloped Awning Roof
  for (const px of [24, 45, 71, 92]) {
    g.box(px - 1, GRADE + 2, VERANDA_Z - 2, px + 1, GRADE + 5, VERANDA_Z, cobbleLight);
    g.box(px, GRADE + 6, VERANDA_Z - 2, px + 1, FLOOR2 - 3, VERANDA_Z - 1, timberDark);
  }
  g.box(22, FLOOR2 - 4, VERANDA_Z - 2, 94, FLOOR2 - 2, VERANDA_Z, timberDark);
  for (let dz = 0; dz <= VERANDA_Z - D; dz++) {
    const ry = FLOOR2 + 1 - Math.floor(dz * 0.42);
    g.box(20, ry, D + dz, 96, ry + 1, D + dz, paint('tile', dz % 3 === 0 ? PAL.roofAlt : PAL.roofMain));
  }

  // 4. Two Wide Unobstructed Ground-Floor Portals (`g.clearBox`, zero glass in passages)
  // 4a. South Round-Arch Halfling Door (2.10m wide x 2.50m tall clear opening)
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 2, D - 3, MID_X + DOOR_HALF_W, GRADE + 1 + DOOR_H, D + 2);
  if (!isLod1) {
    // Emerald & oak rounded arch surround ABOVE clear opening
    g.box(MID_X - DOOR_HALF_W - 2, GRADE + 2, D - 1, MID_X - DOOR_HALF_W - 1, GRADE + 2 + DOOR_H, D + 1, shutterGreen);
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 2, D - 1, MID_X + DOOR_HALF_W + 2, GRADE + 2 + DOOR_H, D + 1, shutterGreen);
    for (let step = 0; step < 4; step++) {
      const hw = DOOR_HALF_W + 2 - step * 2;
      g.box(MID_X - hw, GRADE + 2 + DOOR_H + step, D, MID_X + hw, GRADE + 2 + DOOR_H + step, D + 1, shutterGreen);
    }
  }

  // 4b. North Rear Grain-Receiving Door (1.70m wide x 2.40m tall clear opening)
  g.clearBox(MID_X - 8, GRADE + 2, C - 2, MID_X + 8, GRADE + 25, C + 3);
  if (!isLod1) {
    g.box(MID_X - 10, GRADE + 2, C - 1, MID_X - 9, GRADE + 26, C + 1, timberDark);
    g.box(MID_X + 9, GRADE + 2, C - 1, MID_X + 10, GRADE + 26, C + 1, timberDark);
    g.box(MID_X - 10, GRADE + 26, C - 1, MID_X + 10, GRADE + 27, C + 1, timberDark);
  }

  // 5. Continuous 17-Step Solid Oak Interior Staircase along West Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=73, y=2) to 2F (z=25, y=34), width = 1.20m (x = 24..35)
  g.clearBox(24, FLOOR2 - 1, 26, 35, FLOOR2 + 12, 74);
  for (let s = 0; s < 17; s++) {
    const stepTop = GRADE + 2 + s * 2; // 2..34
    const zBack = 73 - s * 3;
    const zFront = zBack - 2;
    g.box(24, GRADE + 2, zFront, 35, stepTop, zBack, timberOak);
    if (!isLod1) {
      g.box(24, stepTop, zBack, 35, stepTop, zBack, timberDark);
    }
  }
  if (!isLod1) {
    // 2F stairwell oak balustrades seated cleanly on solid uncut 2F slab (x=36..37, z=75..76)
    g.box(36, FLOOR2 + 1, 26, 37, FLOOR2 + 9, 27, timberDark);
    g.box(36, FLOOR2 + 1, 50, 37, FLOOR2 + 9, 51, timberDark);
    g.box(36, FLOOR2 + 1, 75, 37, FLOOR2 + 9, 76, timberDark);
    g.box(24, FLOOR2 + 1, 75, 25, FLOOR2 + 9, 76, timberDark);
    g.box(36, FLOOR2 + 8, 26, 37, FLOOR2 + 9, 76, timberOak);
    g.box(24, FLOOR2 + 8, 75, 37, FLOOR2 + 9, 76, timberOak);
    for (let bz = 30; bz <= 72; bz += 4) {
      g.box(36, FLOOR2 + 1, bz, 36, FLOOR2 + 7, bz, timberDark);
    }
    for (let bx = 27; bx <= 33; bx += 3) {
      g.box(bx, FLOOR2 + 1, 75, bx, FLOOR2 + 7, 75, timberDark);
    }
  }

  // 6. North-East Mossy-Cobble Baking Hearth & Continuous Hollow Vertical Chimney (x=74..86, z=14..24)
  g.box(74, GRADE, 14, 86, GRADE + 14, 24, cobbleMid);
  g.clearBox(77, GRADE + 3, 18, 83, GRADE + 10, 25); // South-facing baking hearth mouth
  g.box(77, GRADE + 3, 18, 83, GRADE + 4, 22, PAL.hearthEmber, 'emissive_lamp');
  // Continuous hollow vertical cobblestone chimney stack rising cleanly through 2F & roof (y=14..98)
  g.box(76, GRADE + 15, 14, 84, 96, 22, cobbleLight);
  g.clearBox(78, GRADE + 11, 16, 82, 97, 20);
  if (!isLod1) {
    g.box(75, 95, 13, 85, 96, 23, cobbleDark);
    g.clearBox(78, 95, 16, 82, 96, 20);
    g.box(76, 97, 14, 77, 99, 15, cobbleDark);
    g.box(83, 97, 14, 84, 99, 15, cobbleDark);
    g.box(76, 97, 21, 77, 99, 22, cobbleDark);
    g.box(83, 97, 21, 84, 99, 22, cobbleDark);
    g.box(76, 100, 14, 84, 101, 22, paint('tile', PAL.roofRidge));
  }

  // 7. East 100% 6-Connected Stepped-Paddle Oak Waterwheel & Overhead Timber Headrace Flume
  buildOakWaterwheel(g, 102, 110, 20, MID_Z, 14, isLod1);
  // Overhead dry-carved timber headrace sluice flume feeding waterwheel (z = 14..42, y = 34..38)
  g.box(103, 34, 14, 109, 38, 42, timberOak);
  g.clearBox(105, 36, 14, 107, 39, 43); // Hollow dry sluice trough
  // Grounded oak trestle bents supporting the headrace flume down to creek banks
  for (const tz of [16, 28, 40]) {
    g.box(102, GRADE, tz, 103, 35, tz + 1, timberDark);
    g.box(109, GRADE, tz, 110, 35, tz + 1, timberDark);
    g.box(102, 33, tz, 110, 34, tz + 1, timberDark);
  }

  // 8. Pitched Warm Terracotta-Shingle Gable Roof (y = 62..94, 4-cell overlap -> zero detached_cells)
  const roofStartY = PLATE;
  const roofPeakH = 31;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const gy = roofStartY + dy;
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 5 - Math.round(dy * 1.32));
    const tileCol = dy >= roofPeakH - 1
      ? paint('tile', PAL.roofRidge)
      : paint('tile', dy % 4 === 0 ? PAL.roofAlt : PAL.roofMain);
    g.box(MID_X - halfW, gy, C - 3, MID_X + halfW, gy, D + 3, tileCol);
    if (halfW > 5 && dy < roofPeakH - 3) {
      g.clearBox(MID_X - halfW + 4, gy, C + 3, MID_X + halfW - 4, gy, D - 3);
    }
    const gableW = Math.max(0, halfW - 4);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 2, plasterCream);
      g.box(MID_X - gableW, gy, D - 2, MID_X + gableW, gy, D, plasterWarm);
      if (!isLod1) {
        g.box(MID_X - gableW - 1, gy, C - 1, MID_X - gableW, gy, C + 1, timberDark);
        g.box(MID_X + gableW, gy, C - 1, MID_X + gableW + 1, gy, C + 1, timberDark);
        g.box(MID_X - gableW - 1, gy, D - 1, MID_X - gableW, gy, D + 1, timberDark);
        g.box(MID_X + gableW, gy, D - 1, MID_X + gableW + 1, gy, D + 1, timberDark);
      }
    }
  }
  // Keep NE chimney flue unobstructed through the pitched roof
  g.clearBox(78, PLATE, 16, 82, 96, 20);

  if (!isLod1) {
    // 2 Grounded Pitched Cottage Roof Dormers (West & East slopes)
    for (const [xBase, outDir] of [[A + 8, -1], [B - 8, 1]]) {
      const xLo = Math.min(xBase + outDir * 3, xBase - outDir * 10);
      const xHi = Math.max(xBase + outDir * 3, xBase - outDir * 10);
      g.box(xLo, roofStartY + 5, 46, xHi, roofStartY + 15, 58, plasterCream);
      g.clearBox(xLo + 1, roofStartY + 7, 48, xHi - 1, roofStartY + 13, 56);
      for (let ddy = 0; ddy <= 4; ddy++) {
        g.box(xLo - 1, roofStartY + 15 + ddy, 45 + ddy, xHi + 1, roofStartY + 15 + ddy, 59 - ddy, paint('tile', PAL.roofRidge));
      }
    }
  }

  // 9. Warm-Tinted Cottage Windows with Emerald Shutters & Flower Boxes (12 glassPanes, clear of portals)
  for (const wx of [34, 82]) {
    buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: GRADE + 11, halfW: 4, height: 12, tint: 0xffe29a, flowerBox: true }, isLod1);
    buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xffe29a, flowerBox: true }, isLod1);
  }
  buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: FLOOR2 + 9, halfW: 5, height: 12, tint: 0xffe29a, flowerBox: true }, isLod1);
  buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: PLATE + 6, halfW: 4, height: 8, tint: 0xffe29a, flowerBox: false }, isLod1);

  for (const wx of [34, MID_X]) {
    buildCottageWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xa8d8e6, flowerBox: false }, isLod1);
  }
  for (const wz of [36, 66]) {
    buildCottageWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xffe29a, flowerBox: true }, isLod1);
  }
  for (const wz of [34, 68]) {
    buildCottageWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 9, halfW: 4, height: 12, tint: 0xa8d8e6, flowerBox: false }, isLod1);
  }

  // 10. Rivervale Green-and-Cream Striped Awnings & Pennants (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: 34, y: 27, z: VERANDA_Z + 1, w: 0.75, h: 1.2, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 82, y: 27, z: VERANDA_Z + 1, w: 0.75, h: 1.2, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 45, y: 27, z: VERANDA_Z + 1, w: 0.65, h: 1.35, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: 71, y: 27, z: VERANDA_Z + 1, w: 0.65, h: 1.35, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: 44, y: 53, z: D + 1, w: 0.55, h: 1.3, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: 72, y: 53, z: D + 1, w: 0.55, h: 1.3, rotation: [0, 0, 0], tint: PAL.awningGreen },
  );

  // 11. Interior Gristmill Stone Assembly, Grain Sacks, Cozy Loft Bed & Nocturnal Lanterns
  if (!isLod1) {
    // 1F Stone Millstone Assembly coupled to East waterwheel axle (x = 80..92, z = 45..57)
    g.box(80, GRADE + 2, 45, 92, GRADE + 8, 57, timberDark);
    g.box(82, GRADE + 9, 47, 90, GRADE + 13, 55, paint('ashlar', PAL.millstone));
    g.box(84, GRADE + 14, 49, 88, GRADE + 19, 53, timberOak); // Grain hopper above millstone
    // 1F Milling Tally Counter & Veranda Oat Sacks
    g.box(78, GRADE + 2, 66, 88, GRADE + 9, 77, timberOak);
    g.box(26, GRADE + 2, VERANDA_Z - 9, 36, GRADE + 8, VERANDA_Z - 4, grainSack);
    g.box(80, GRADE + 2, VERANDA_Z - 9, 90, GRADE + 8, VERANDA_Z - 4, grainSack);

    // 2F Cozy Timber Bed with Quilt (NE loft, x = 76..90, z = 26..40) & Stacked Grain Sacks
    g.box(76, FLOOR2 + 1, 26, 90, FLOOR2 + 6, 40, timberOak);
    g.box(77, FLOOR2 + 7, 27, 89, FLOOR2 + 8, 39, paint('silk', PAL.quiltRed));
    g.box(84, FLOOR2 + 7, 27, 89, FLOOR2 + 9, 39, paint('silk', PAL.awningCream));
    g.box(76, FLOOR2 + 1, 56, 88, FLOOR2 + 9, 72, grainSack);
    g.box(78, FLOOR2 + 10, 58, 86, FLOOR2 + 14, 68, grainSack);

    // Nocturnal 1F & 2F Hanging Warm Golden Lanterns (bonded to ceiling beams)
    for (const lz of [38, 64]) {
      g.box(MID_X, FLOOR2 - 6, lz, MID_X, FLOOR2 - 1, lz, paint('metal', PAL.ironDark));
      g.box(MID_X - 1, FLOOR2 - 8, lz - 1, MID_X + 1, FLOOR2 - 6, lz + 1, PAL.lanternWarm, 'emissive_lamp');
      g.box(A + 3, PLATE - 2, lz, B - 3, PLATE - 1, lz, timberDark);
      g.box(MID_X, PLATE - 8, lz, MID_X, PLATE - 2, lz, paint('metal', PAL.ironDark));
      g.box(MID_X - 1, PLATE - 10, lz - 1, MID_X + 1, PLATE - 8, lz + 1, PAL.lanternWarm, 'emissive_lamp');
    }
    // Creek-side waterwheel pier lantern seated cleanly atop East stone axle pier
    g.box(113, 23, MID_Z, 114, 25, MID_Z + 1, PAL.lanternWarm, 'emissive_lamp');
  }

  // South Veranda Warm Entry Lanterns (bonded to flanking veranda posts, visible at all LODs)
  for (const lx of [45, 71]) {
    g.box(lx, FLOOR2 - 7, VERANDA_Z - 3, lx + 1, FLOOR2 - 4, VERANDA_Z - 2, PAL.lanternWarm, 'emissive_lamp');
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
