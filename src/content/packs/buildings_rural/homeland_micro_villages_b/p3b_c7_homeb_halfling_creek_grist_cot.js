/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_halfling_creek_grist_cot.js
 * Session 5 Unified Variant B Rural Homeland Upgrade (0.0625m):
 * `c7_homeb_halfling_creek_grist_cot` - 半身人溪畔磨坊小屋
 * (Halfling Creekside Waterwheel Gristmill Cottage).
 *
 * Variant B Engineering & Creekside Gristmill Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Waterwheel Grist-Milling & Baking Floor
 *     (`0.0m`) to 2F Grain-Storage & Cozy Cottage Loft (`3.375m`) via a continuous 17-step
 *     solid oak interior staircase along the West wall (`1.19m` wide, rise `0.1875m`, tread
 *     `0.3125m`) with unobstructed stairwell headroom and slab-seated 2F oak balustrades,
 *     plus wide clear portals carved via `g.clearBox` (South Round-Arch Door & North Rear
 *     Grain-Receiving Door, zero glass in passages).
 *  2. Heritage Rivervale Gristmill Silhouette & 3D `waterLayout` v2: flush-grounded mossy
 *     river-cobble plinth (`bufMinY === 0`, `groundOffsetY === 0`), warm cream half-timbered
 *     plaster walls with 6.25cm `ArchitecturalRelief` (`wallFrame`/`steppedPier`/`archRing`),
 *     emerald shutters & flower boxes, pitched warm-shingle gable roof with dormers, dry-carved
 *     stone-lined East creek millrace registered strictly via 3D `waterLayout` v2 (zero baked
 *     water voxels), overhead timber headrace sluice flume, 100% 6-connected stepped-paddle oak
 *     waterwheel driving the 1F stone millstone assembly, and North-East cobblestone baking
 *     hearth with continuous hollow vertical chimney flue.
 *  3. Nocturnal Hearth & Warm Cottage Window Glow: warm orange baking-hearth embers, warm golden
 *     veranda, millrace-pier & interior lanterns (`emissive_lamp`), 12 warm-tinted cottage
 *     `glassPanes`, 6 top-pinned rivervale green & cream striped awnings/pennants (`clothParts`),
 *     and static top-level exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`).
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_halfling_creek_grist_cot';

const VS = 0.0625; // 1/16m (6.25cm) unified Variant B resolution (S = 1.6x)
const GRID_W = 214;
const GRID_H = 166;
const GRID_D = 172;

const S = (v) => Math.round(v * 1.6);

const GRADE = 0;   // Flush ground seating at Y = 0
const FLOOR2 = 54; // 2F Grain-Storage & Cozy Cottage Loft slab top = 3.375m
const PLATE = 99;  // Warm shingle gable roof eave plate = 6.1875m

// Main 2-story creekside gristmill cottage footprint
const A = 32;  // West wall
const B = 154; // East wall
const C = 29;  // North rear wall
const D = 134; // South front wall
const VERANDA_Z = 154;
const MID_X = Math.floor((A + B) / 2); // 93
const MID_Z = Math.floor((C + D) / 2); // 81

// Primary South Round-Arch Halfling Portal (~2.06m wide x 2.50m tall clear opening)
const DOOR_HALF_W = 16;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33 cells = 2.0625m
const DOOR_H = 40; // 40 cells = 2.50m

// Dry-carved East Creek Millrace Channel (zero baked water voxels!)
const CREEK_X0 = 157;
const CREEK_X1 = 198;
const CREEK_Z0 = 22;
const CREEK_Z1 = 147;
const CREEK_BED_Y = 3;
const CREEK_WATER_Y = 10;
const CREEK_RIM_Y = 13;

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
    cellY: GRADE + 3,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_cottage_oak_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 3),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(38), toLocalX(56)]),
      zRangeM: Object.freeze([toLocalZ(37), toLocalZ(117)]),
      stepCount: 17,
      riseMeters: 0.1875,
      treadMeters: 0.3125,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grist_milling_floor',
      name: '一层水车石磨碾麦厅',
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
      id: 'grain_storage_loft',
      name: '二层谷仓与阁楼起居间',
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
    id: 'door_south_round_arch',
    kind: 'door',
    label: '磨坊圆拱正门',
    approachLocal: makePose(MID_X, GRADE + 3, D + 14, Math.PI),
    contactLocal: makePose(MID_X, GRADE + 3, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 3, D - 11, Math.PI),
  }),
  Object.freeze({
    id: 'station_grist_millstone',
    kind: 'station',
    label: '一层水力石磨磨盘',
    approachLocal: makePose(S(76), GRADE + 3, MID_Z, Math.PI * 0.5),
    contactLocal: makePose(S(84), GRADE + 16, MID_Z, Math.PI * 0.5),
    exitLocal: makePose(S(74), GRADE + 3, MID_Z, -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'water_creek_millrace',
    kind: 'water',
    label: '东侧溪畔引水槽',
    approachLocal: makePose(S(96), GRADE + 3, S(74), Math.PI * 0.5),
    contactLocal: makePose(S(100), GRADE + 13, S(74), Math.PI * 0.5),
    exitLocal: makePose(S(94), GRADE + 3, S(74), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_baking_hearth',
    kind: 'light',
    label: '东北卵石烘焙壁炉',
    approachLocal: makePose(S(80), GRADE + 3, S(31), Math.PI),
    contactLocal: makePose(S(80), GRADE + 13, S(24), Math.PI),
    exitLocal: makePose(S(80), GRADE + 3, S(33), 0),
  }),
  Object.freeze({
    id: 'rest_grain_loft_bed',
    kind: 'rest',
    label: '二层阁楼暖被木床',
    approachLocal: makePose(S(74), FLOOR2, S(33), Math.PI * 0.5),
    contactLocal: makePose(S(82), FLOOR2 + 10, S(33), Math.PI * 0.5),
    exitLocal: makePose(S(72), FLOOR2, S(33), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'text_milling_ledger',
    kind: 'text',
    label: '磨坊收麦过磅账台',
    approachLocal: makePose(S(72), GRADE + 3, S(72), Math.PI * 0.5),
    contactLocal: makePose(S(80), GRADE + 14, S(72), Math.PI * 0.5),
    exitLocal: makePose(S(70), GRADE + 3, S(72), -Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 3), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_grist_millstone',
      kind: 'station',
      domain: 'milling',
      socket: 'station_grist_millstone',
      at: Object.freeze([toLocalX(S(84)), toLocalY(GRADE + 16), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'water_creek_millrace',
      kind: 'water',
      socket: 'water_creek_millrace',
      at: Object.freeze([toLocalX(S(100)), toLocalY(GRADE + 13), toLocalZ(S(74))]),
    }),
    Object.freeze({
      id: 'light_baking_hearth',
      kind: 'light',
      socket: 'light_baking_hearth',
      at: Object.freeze([toLocalX(S(80)), toLocalY(GRADE + 13), toLocalZ(S(24))]),
    }),
    Object.freeze({
      id: 'rest_grain_loft_bed',
      kind: 'rest',
      socket: 'rest_grain_loft_bed',
      at: Object.freeze([toLocalX(S(82)), toLocalY(FLOOR2 + 10), toLocalZ(S(33))]),
    }),
    Object.freeze({
      id: 'text_milling_ledger',
      kind: 'text',
      socket: 'text_milling_ledger',
      at: Object.freeze([toLocalX(S(80)), toLocalY(GRADE + 14), toLocalZ(S(72))]),
    }),
  ]),
});

// Heritage Rivervale Halfling Mossy-Cobble, Warm Cream Plaster, Oak & Emerald Shutter Palette
const PAL = Object.freeze({
  cobbleWet: 0x39413b,
  cobbleDark: 0x454c45,
  cobbleMid: 0x596159,
  cobbleLight: 0x868f84,
  mossDeep: 0x3b5e38,
  mossGreen: 0x4e7548,
  plasterSun: 0xefe6d1,
  plasterCream: 0xe6decb,
  plasterWarm: 0xdccfa8,
  plasterDamp: 0xd2c49e,
  timberDark: 0x4a3320,
  timberOak: 0x61442b,
  timberAged: 0x705136,
  timberLight: 0x7d5a3b,
  floorPlank: 0xbfa178,
  shutterGreen: 0x456e54,
  awningGreen: 0x487856,
  awningCream: 0xefe8d5,
  roofMain: 0x8c563a,
  roofAlt: 0xa46b48,
  roofWarm: 0xb57952,
  roofMoss: 0x6f593b,
  roofRidge: 0x5e4933,
  grainSack: 0xd9b875,
  blossomWarm: 0xe89c5a,
  blossomPink: 0xd97378,
  millstone: 0x7b827a,
  ironDark: 0x303630,
  brassWarm: 0xc49543,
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
  const mossBox = paint('thatch', PAL.mossGreen);
  const blossomA = paint('silk', PAL.blossomWarm);
  const blossomB = paint('silk', PAL.blossomPink);

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, oakDark);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, oakDark);
      g.box(plane, y0, centerU, plane, y0 + height, centerU, oakDark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane, midY, centerU + halfW, oakDark);
      const sx = outDir > 0 ? plane + 2 : plane - 2;
      g.box(sx, y0, centerU - halfW - 5, sx + outDir, y0 + height, centerU - halfW - 1, shutter);
      g.box(sx, y0, centerU + halfW + 1, sx + outDir, y0 + height, centerU + halfW + 5, shutter);
      if (flowerBox) {
        const bx0 = outDir > 0 ? plane + 2 : plane - 5;
        const bx1 = outDir > 0 ? plane + 5 : plane - 2;
        g.box(bx0, y0 - 5, centerU - halfW, bx1, y0 - 3, centerU + halfW, oakDark);
        g.box(bx0, y0 - 2, centerU - halfW + 1, bx1, y0 - 1, centerU + halfW - 1, mossBox);
        g.box(bx0, y0, centerU - 3, bx1, y0 + 1, centerU - 1, blossomA);
        g.box(bx0, y0, centerU + 1, bx1, y0 + 1, centerU + 3, blossomB);
      }
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, oakDark);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, oakDark);
      g.box(centerU, y0, plane, centerU, y0 + height, plane, oakDark);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane, oakDark);
      const sz = outDir > 0 ? plane + 2 : plane - 2;
      g.box(centerU - halfW - 5, y0, sz, centerU - halfW - 1, y0 + height, sz + outDir, shutter);
      g.box(centerU + halfW + 1, y0, sz, centerU + halfW + 5, y0 + height, sz + outDir, shutter);
      if (flowerBox) {
        const bz0 = outDir > 0 ? plane + 2 : plane - 5;
        const bz1 = outDir > 0 ? plane + 5 : plane - 2;
        g.box(centerU - halfW, y0 - 5, bz0, centerU + halfW, y0 - 3, bz1, oakDark);
        g.box(centerU - halfW + 1, y0 - 2, bz0, centerU + halfW - 1, y0 - 1, bz1, mossBox);
        g.box(centerU - 3, y0, bz0, centerU - 1, y0 + 1, bz1, blossomA);
        g.box(centerU + 1, y0, bz0, centerU + 3, y0 + 1, bz1, blossomB);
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
    tint: tint || 0xffe29a,
  });
}

function buildOakWaterwheel(g, wheelX0, wheelX1, cy, cz, radius, isLod1) {
  const oakDark = paint('timber', PAL.timberDark);
  const oakMid = paint('timber', PAL.timberOak);
  const oakAged = paint('timber', PAL.timberAged);
  const ironMat = paint('metal', PAL.ironDark);
  const brassMat = paint('metal', PAL.brassWarm);

  // Heavy oak horizontal axle piercing from inside 1F millstone out to East stone pier
  g.box(138, cy - 2, cz - 2, wheelX1 + 6, cy + 2, cz + 2, oakDark);
  // Grounded East creek-channel stone axle pier (y = 0..cy+3)
  g.box(wheelX1 + 3, GRADE, cz - 3, wheelX1 + 8, cy + 3, cz + 3, paint('ashlar', PAL.cobbleMid));

  // Solid 6-connected orthogonal cross spokes
  g.box(wheelX0 + 1, cy - radius + 2, cz - 2, wheelX0 + 3, cy + radius - 2, cz + 2, oakDark);
  g.box(wheelX1 - 3, cy - radius + 2, cz - 2, wheelX1 - 1, cy + radius - 2, cz + 2, oakDark);
  g.box(wheelX0 + 1, cy - 2, cz - radius + 2, wheelX0 + 3, cy + 2, cz + radius - 2, oakDark);
  g.box(wheelX1 - 3, cy - 2, cz - radius + 2, wheelX1 - 1, cy + 2, cz + radius - 2, oakDark);

  // Twin thick 6-connected wheel rims + stepped paddle buckets across x = wheelX0..wheelX1
  for (let a = 0; a < 48; a++) {
    const theta = (a / 48) * Math.PI * 2;
    const ry = Math.round(cy + Math.sin(theta) * radius);
    const rz = Math.round(cz + Math.cos(theta) * radius);
    g.box(wheelX0, ry - 1, rz - 1, wheelX0 + 2, ry + 1, rz + 1, oakMid);
    g.box(wheelX1 - 2, ry - 1, rz - 1, wheelX1, ry + 1, rz + 1, oakMid);
    if (a % 4 === 0) {
      g.box(wheelX0, ry - 1, rz - 1, wheelX1, ry + 1, rz + 1, isLod1 ? oakMid : oakAged);
    }
  }
  if (!isLod1) {
    g.box(wheelX0 - 1, cy - 3, cz - 3, wheelX0 + 2, cy + 3, cz + 3, ironMat);
    g.box(wheelX1 - 2, cy - 3, cz - 3, wheelX1 + 1, cy + 3, cz + 3, brassMat);
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "east_creek_millrace_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 10168,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_creek_millrace_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.4063,
          y: 0.8125,
          z: -0.0938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.875,
      }),
    ]),
  }),
]);
export const hydroRotors = Object.freeze([
  Object.freeze({
    id: "p3b_c7_homeb_halfling_creek_grist_cot_hydro_rotor",
    pivot: Object.freeze({
      x: 0,
      y: 2,
      z: 0,
    }),
    axis: Object.freeze({
      x: 1,
      y: 0,
      z: 0,
    }),
    bladeRadiusM: 1.8,
    bucketCount: 12,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const effectiveCtx = {
    ...rawCtx,
    lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0,
  };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const cobbleWet = paint('ashlar', PAL.cobbleWet);
  const cobbleDark = paint('ashlar', PAL.cobbleDark);
  const cobbleMid = paint('ashlar', PAL.cobbleMid);
  const cobbleLight = paint('ashlar', PAL.cobbleLight);
  const mossDeep = paint('thatch', PAL.mossDeep);
  const mossMat = paint('thatch', PAL.mossGreen);
  const plasterSun = paint('plaster', PAL.plasterSun);
  const plasterWarm = paint('plaster', PAL.plasterWarm);
  const plasterCream = paint('plaster', PAL.plasterCream);
  const plasterDamp = paint('plaster', PAL.plasterDamp);
  const timberDark = paint('timber', PAL.timberDark);
  const timberOak = paint('timber', PAL.timberOak);
  const timberAged = paint('timber', PAL.timberAged);
  const floorPlank = paint('timber', PAL.floorPlank);
  const shutterGreen = paint('timber', PAL.shutterGreen);
  const grainSack = paint('thatch', PAL.grainSack);
  const roofMain = paint('tile', PAL.roofMain);
  const roofAlt = paint('tile', PAL.roofAlt);
  const roofWarm = paint('tile', PAL.roofWarm);
  const roofMoss = paint('tile', PAL.roofMoss);
  const roofRidge = paint('tile', PAL.roofRidge);
  const brassMat = paint('metal', PAL.brassWarm);

  // 1. Flush Grounded Mossy-Cobble Foundation, South Veranda & Dry-Carved East Creek Millrace (Y = 0..2)
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 2, D + 3, cobbleWet);
  g.box(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 2, D - 3, floorPlank);
  // South veranda cobble terrace
  g.box(A - 3, GRADE, D + 3, B + 3, GRADE + 2, VERANDA_Z, cobbleMid);
  // North grain-receiving apron
  g.box(MID_X - 19, GRADE, C - 8, MID_X + 19, GRADE + 2, C - 3, cobbleMid);

  // Dry-carved Stone-Lined East Creek Millrace Channel (zero baked water voxels!)
  g.box(CREEK_X0, GRADE, CREEK_Z0, CREEK_X1, CREEK_RIM_Y, CREEK_Z1, cobbleMid);
  g.clearBox(CREEK_X0 + 3, CREEK_BED_Y, CREEK_Z0 + 3, CREEK_X1 - 3, CREEK_RIM_Y + 3, CREEK_Z1 - 3);
  if (!isLod1) {
    g.box(CREEK_X0, CREEK_RIM_Y, CREEK_Z0, CREEK_X0 + 2, CREEK_RIM_Y, CREEK_Z1, cobbleLight);
    g.box(CREEK_X1 - 2, CREEK_RIM_Y, CREEK_Z0, CREEK_X1, CREEK_RIM_Y, CREEK_Z1, cobbleLight);
    g.box(CREEK_X1 - 2, CREEK_RIM_Y + 1, 38, CREEK_X1, CREEK_RIM_Y + 2, 58, mossDeep);
    g.box(CREEK_X1 - 2, CREEK_RIM_Y + 1, 109, CREEK_X1, CREEK_RIM_Y + 2, 128, mossMat);
  }

  // 2. Two-Story Mossy-Cobble & Warm Cream Half-Timbered Cottage Shell (1F y=3..53, 2F y=54..99)
  // Cobble base dado (y = 3..21) + damp plaster skirt (y = 22..28) + warm cream plaster upper walls (y = 29..PLATE)
  g.box(A, GRADE + 3, C, B, GRADE + 21, C + 3, cobbleMid);
  g.box(A, GRADE + 3, D - 3, B, GRADE + 21, D, cobbleMid);
  g.box(A, GRADE + 3, C, A + 3, GRADE + 21, D, cobbleMid);
  g.box(B - 3, GRADE + 3, C, B, GRADE + 21, D, cobbleMid);

  g.box(A, GRADE + 22, C, B, GRADE + 28, C + 3, plasterDamp);
  g.box(A, GRADE + 22, D - 3, B, GRADE + 28, D, plasterDamp);
  g.box(A, GRADE + 22, C, A + 3, GRADE + 28, D, plasterDamp);
  g.box(B - 3, GRADE + 22, C, B, GRADE + 28, D, plasterDamp);

  g.box(A, GRADE + 29, C, B, PLATE, C + 3, plasterCream);
  g.box(A, GRADE + 29, D - 3, B, PLATE, D, plasterWarm);
  g.box(A, GRADE + 29, C, A + 3, PLATE, D, plasterSun);
  g.box(B - 3, GRADE + 29, C, B, PLATE, D, plasterWarm);

  // Story 2 solid oak floor slab (built BEFORE stairwell cutout)
  g.box(A + 2, FLOOR2 - 2, C + 2, B - 2, FLOOR2, D - 2, floorPlank);

  // ArchitecturalRelief 6.25cm stepped piers on all 4 facades
  const southStamp = wallFrame(g, 'front', D);
  const northStamp = wallFrame(g, 'rear', C);
  const westStamp = wallFrame(g, 'left', A);
  const eastStamp = wallFrame(g, 'right', B);

  for (const px of [A + 3, MID_X - DOOR_HALF_W - 4, MID_X + DOOR_HALF_W + 4, B - 3]) {
    steppedPier(southStamp, { center: px, base: GRADE + 3, spring: PLATE - 2, half: 3, stone: cobbleLight, trim: timberDark });
  }
  for (const px of [A + 3, B - 3]) {
    steppedPier(northStamp, { center: px, base: GRADE + 3, spring: PLATE - 2, half: 3, stone: cobbleLight, trim: timberDark });
  }
  for (const pz of [54, 81, 108]) {
    steppedPier(westStamp, { center: pz, base: GRADE + 3, spring: FLOOR2 - 2, half: 3, stone: cobbleMid, trim: timberDark });
    steppedPier(eastStamp, { center: pz, base: GRADE + 3, spring: FLOOR2 - 2, half: 3, stone: cobbleMid, trim: timberDark });
  }

  // Half-timbered oak belt beams & corner posts
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, timberDark);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, timberDark);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, timberDark);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, timberDark);

  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE, C, timberDark);
  g.box(A - 2, PLATE - 2, D, B + 2, PLATE, D + 2, timberDark);
  g.box(A - 2, PLATE - 2, C - 2, A, PLATE, D + 2, timberDark);
  g.box(B, PLATE - 2, C - 2, B + 2, PLATE, D + 2, timberDark);

  if (!isLod1) {
    for (const tx of [S(34), S(46), S(70), S(82)]) {
      g.box(tx, GRADE + 22, D - 1, tx + 2, PLATE, D + 1, timberDark);
      g.box(tx, GRADE + 22, C - 1, tx + 2, PLATE, C + 1, timberDark);
    }
  }

  // 3. South Covered Oat-Sack Veranda & Sloped Awning Roof
  for (const px of [38, 72, 114, 147]) {
    g.box(px - 2, GRADE + 3, VERANDA_Z - 3, px + 2, GRADE + 8, VERANDA_Z, cobbleLight);
    g.box(px - 1, GRADE + 9, VERANDA_Z - 3, px + 1, FLOOR2 - 5, VERANDA_Z - 1, timberAged);
  }
  g.box(35, FLOOR2 - 6, VERANDA_Z - 3, 150, FLOOR2 - 3, VERANDA_Z, timberDark);
  for (let dz = 0; dz <= VERANDA_Z - D; dz += 2) {
    const ry = FLOOR2 + 2 - Math.floor(dz * 0.42);
    const rCol = dz % 6 === 0 ? roofAlt : (dz % 4 === 0 ? roofWarm : roofMain);
    g.box(32, ry, D + dz, 154, ry + 2, Math.min(VERANDA_Z, D + dz + 1), rCol);
  }

  // 4. Two Wide Unobstructed Ground-Floor Portals (`archRing` + `g.clearBox`, zero glass in passages)
  // 4a. South Round-Arch Halfling Door (~2.06m wide x 2.50m tall clear opening)
  archRing(southStamp, {
    center: MID_X, spring: GRADE + 3 + DOOR_H - 4, radius: 17, thickness: 4, depth: 5,
    stone: shutterGreen, joint: timberDark, key: brassMat,
  });
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 3, D - 5, MID_X + DOOR_HALF_W, GRADE + 2 + DOOR_H, D + 4);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 3, GRADE + 3, D - 1, MID_X - DOOR_HALF_W - 1, GRADE + 3 + DOOR_H, D + 2, shutterGreen);
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 3, D - 1, MID_X + DOOR_HALF_W + 3, GRADE + 3 + DOOR_H, D + 2, shutterGreen);
  }

  // 4b. North Rear Grain-Receiving Door (~1.75m wide x 2.38m tall clear opening)
  archRing(northStamp, {
    center: MID_X, spring: GRADE + 36, radius: 14, thickness: 3, depth: 4,
    stone: cobbleLight, joint: timberDark, key: cobbleDark,
  });
  g.clearBox(MID_X - 13, GRADE + 3, C - 4, MID_X + 13, GRADE + 40, C + 5);
  if (!isLod1) {
    g.box(MID_X - 16, GRADE + 3, C - 1, MID_X - 14, GRADE + 41, C + 2, timberDark);
    g.box(MID_X + 14, GRADE + 3, C - 1, MID_X + 16, GRADE + 41, C + 2, timberDark);
  }

  // 5. Continuous 17-Step Solid Oak Interior Staircase along West Wall (levels_disconnected fix!)
  // Climbs Northward from 1F (z=117, y=3) to 2F (z=37, y=54), width = 1.19m (x = 38..56)
  g.clearBox(38, FLOOR2 - 2, 42, 56, FLOOR2 + 19, 118);
  for (let st = 0; st < 17; st++) {
    const stepTop = GRADE + 6 + st * 3; // 6..54
    const zBack = 117 - st * 5;
    const zFront = zBack - 4;
    g.box(38, GRADE + 3, zFront, 56, stepTop, zBack, timberOak);
    if (!isLod1) {
      g.box(38, stepTop, zBack - 1, 56, stepTop, zBack, timberDark);
    }
  }
  if (!isLod1) {
    // 2F stairwell oak balustrades seated cleanly on solid uncut 2F slab
    g.box(58, FLOOR2 + 1, 42, 60, FLOOR2 + 14, 44, timberDark);
    g.box(58, FLOOR2 + 1, 80, 60, FLOOR2 + 14, 82, timberDark);
    g.box(58, FLOOR2 + 1, 120, 60, FLOOR2 + 14, 122, timberDark);
    g.box(38, FLOOR2 + 1, 120, 40, FLOOR2 + 14, 122, timberDark);
    g.box(58, FLOOR2 + 13, 42, 60, FLOOR2 + 15, 122, timberOak);
    g.box(38, FLOOR2 + 13, 120, 60, FLOOR2 + 15, 122, timberOak);
    for (let bz = 48; bz <= 115; bz += 6) {
      g.box(58, FLOOR2 + 1, bz, 59, FLOOR2 + 12, bz + 1, timberDark);
    }
    for (let bx = 43; bx <= 53; bx += 5) {
      g.box(bx, FLOOR2 + 1, 120, bx + 1, FLOOR2 + 12, 121, timberDark);
    }
  }

  // 6. North-East Mossy-Cobble Baking Hearth & Continuous Hollow Vertical Chimney (x=118..138, z=22..38)
  g.box(118, GRADE, 22, 138, GRADE + 22, 38, cobbleMid);
  g.clearBox(123, GRADE + 5, 29, 133, GRADE + 16, 40);
  g.box(123, GRADE + 5, 29, 133, GRADE + 7, 35, PAL.hearthEmber, 'emissive_lamp');
  // Continuous hollow vertical cobblestone chimney stack rising cleanly through 2F & roof (y=23..162)
  g.box(122, GRADE + 23, 22, 134, 154, 35, cobbleLight);
  g.clearBox(125, GRADE + 17, 26, 131, 155, 32);
  if (!isLod1) {
    g.box(120, 152, 21, 136, 154, 37, cobbleDark);
    g.clearBox(125, 152, 26, 131, 154, 32);
    g.box(122, 155, 22, 124, 159, 24, cobbleDark);
    g.box(132, 155, 22, 134, 159, 24, cobbleDark);
    g.box(122, 155, 33, 124, 159, 35, cobbleDark);
    g.box(132, 155, 33, 134, 159, 35, cobbleDark);
    g.box(122, 160, 22, 134, 162, 35, roofRidge);
  }

  // 7. East 100% 6-Connected Stepped-Paddle Oak Waterwheel & Overhead Timber Headrace Flume
  buildOakWaterwheel(g, 163, 176, 32, MID_Z, 22, isLod1);
  // Overhead dry-carved timber headrace sluice flume feeding waterwheel (z = 22..67, y = 54..61)
  g.box(165, 54, 22, 174, 61, 67, timberOak);
  g.clearBox(168, 58, 22, 171, 62, 69);
  for (const tz of [26, 45, 64]) {
    g.box(163, GRADE, tz, 165, 56, tz + 2, timberDark);
    g.box(174, GRADE, tz, 176, 56, tz + 2, timberDark);
    g.box(163, 53, tz, 176, 55, tz + 2, timberDark);
  }

  // 8. Pitched Warm Terracotta-Shingle Gable Roof (y = 99..149, 2-voxel courses -> zero detached_cells)
  const roofStartY = PLATE;
  const roofPeakH = 50;
  for (let dy = 0; dy <= roofPeakH; dy += 2) {
    const gy = roofStartY + dy;
    const gyTop = Math.min(roofStartY + roofPeakH, gy + 1);
    const halfW = Math.max(3, Math.floor((B - A) * 0.5) + 8 - Math.round(dy * 1.32));
    const tileCol = dy >= roofPeakH - 2
      ? roofRidge
      : (dy % 8 === 0 ? roofAlt : (dy % 6 === 0 ? roofMoss : (dy % 4 === 0 ? roofWarm : roofMain)));
    g.box(MID_X - halfW, gy, C - 5, MID_X + halfW, gyTop, D + 5, tileCol);
    if (halfW > 8 && dy < roofPeakH - 5) {
      g.clearBox(MID_X - halfW + 6, gy, C + 5, MID_X + halfW - 6, gyTop, D - 5);
    }
    const gableW = Math.max(0, halfW - 6);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gyTop, C + 3, plasterCream);
      g.box(MID_X - gableW, gy, D - 3, MID_X + gableW, gyTop, D, plasterWarm);
      if (!isLod1) {
        g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gyTop, C + 2, timberDark);
        g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gyTop, C + 2, timberDark);
        g.box(MID_X - gableW - 2, gy, D - 2, MID_X - gableW, gyTop, D + 2, timberDark);
        g.box(MID_X + gableW, gy, D - 2, MID_X + gableW + 2, gyTop, D + 2, timberDark);
      }
    }
  }
  // Keep NE chimney flue unobstructed through the pitched roof
  g.clearBox(125, PLATE, 26, 131, 154, 32);

  if (!isLod1) {
    // 2 Grounded Pitched Cottage Roof Dormers (West & East slopes)
    for (const [xBase, outDir] of [[A + 13, -1], [B - 13, 1]]) {
      const xLo = Math.min(xBase + outDir * 5, xBase - outDir * 16);
      const xHi = Math.max(xBase + outDir * 5, xBase - outDir * 16);
      g.box(xLo, roofStartY + 8, 74, xHi, roofStartY + 24, 93, plasterSun);
      g.clearBox(xLo + 2, roofStartY + 11, 77, xHi - 2, roofStartY + 21, 90);
      for (let ddy = 0; ddy <= 6; ddy += 2) {
        g.box(xLo - 2, roofStartY + 24 + ddy, 72 + ddy, xHi + 2, roofStartY + 25 + ddy, 95 - ddy, roofRidge);
      }
    }
  }

  // 9. Warm-Tinted Cottage Windows with Emerald Shutters & Flower Boxes (12 glassPanes, clear of portals)
  for (const wx of [S(34), S(82)]) {
    buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: GRADE + 18, halfW: 6, height: 19, tint: 0xffe29a, flowerBox: true }, isLod1);
    buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: wx, y0: FLOOR2 + 14, halfW: 6, height: 19, tint: 0xffe29a, flowerBox: true }, isLod1);
  }
  buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: FLOOR2 + 14, halfW: 8, height: 19, tint: 0xffe29a, flowerBox: true }, isLod1);
  buildCottageWindow(g, paneRecords, { face: 'south', plane: D - 1, centerU: MID_X, y0: PLATE + 10, halfW: 6, height: 13, tint: 0xffe29a, flowerBox: false }, isLod1);

  for (const wx of [S(34), MID_X]) {
    buildCottageWindow(g, paneRecords, { face: 'north', plane: C + 1, centerU: wx, y0: FLOOR2 + 14, halfW: 6, height: 19, tint: 0xa8d8e6, flowerBox: false }, isLod1);
  }
  for (const wz of [S(36), S(66)]) {
    buildCottageWindow(g, paneRecords, { face: 'west', plane: A + 1, centerU: wz, y0: FLOOR2 + 14, halfW: 6, height: 19, tint: 0xffe29a, flowerBox: true }, isLod1);
  }
  for (const wz of [S(34), S(68)]) {
    buildCottageWindow(g, paneRecords, { face: 'east', plane: B - 1, centerU: wz, y0: FLOOR2 + 14, halfW: 6, height: 19, tint: 0xa8d8e6, flowerBox: false }, isLod1);
  }

  // 10. Rivervale Green-and-Cream Striped Awnings & Pennants (`clothParts = 6`, pin: 'top')
  clothRecords.push(
    { x: S(34), y: S(27), z: VERANDA_Z + 2, w: 0.75, h: 1.2, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: S(82), y: S(27), z: VERANDA_Z + 2, w: 0.75, h: 1.2, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: S(45), y: S(27), z: VERANDA_Z + 2, w: 0.65, h: 1.35, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: S(71), y: S(27), z: VERANDA_Z + 2, w: 0.65, h: 1.35, rotation: [0, 0, 0], tint: PAL.awningCream },
    { x: S(44), y: S(53), z: D + 2, w: 0.55, h: 1.3, rotation: [0, 0, 0], tint: PAL.awningGreen },
    { x: S(72), y: S(53), z: D + 2, w: 0.55, h: 1.3, rotation: [0, 0, 0], tint: PAL.awningGreen },
  );

  // 11. Interior Gristmill Stone Assembly, Grain Sacks, Cozy Loft Bed & Nocturnal Lanterns
  if (!isLod1) {
    // 1F Stone Millstone Assembly coupled to East waterwheel axle
    g.box(128, GRADE + 3, 72, 147, GRADE + 13, 91, timberDark);
    g.box(131, GRADE + 14, 75, 144, GRADE + 21, 88, paint('ashlar', PAL.millstone));
    g.box(134, GRADE + 22, 78, 141, GRADE + 30, 85, timberOak);
    // 1F Milling Tally Counter & Veranda Oat Sacks
    g.box(125, GRADE + 3, 106, 141, GRADE + 14, 123, timberOak);
    g.box(42, GRADE + 3, VERANDA_Z - 14, 58, GRADE + 13, VERANDA_Z - 6, grainSack);
    g.box(128, GRADE + 3, VERANDA_Z - 14, 144, GRADE + 13, VERANDA_Z - 6, grainSack);

    // 2F Cozy Timber Bed with Quilt & Stacked Grain Sacks
    g.box(122, FLOOR2 + 1, 42, 144, FLOOR2 + 10, 64, timberOak);
    g.box(123, FLOOR2 + 11, 43, 142, FLOOR2 + 13, 62, paint('silk', PAL.quiltRed));
    g.box(134, FLOOR2 + 11, 43, 142, FLOOR2 + 14, 62, paint('silk', PAL.awningCream));
    g.box(122, FLOOR2 + 1, 90, 141, FLOOR2 + 14, 115, grainSack);
    g.box(125, FLOOR2 + 15, 93, 138, FLOOR2 + 22, 109, grainSack);

    // Nocturnal 1F & 2F Hanging Warm Golden Lanterns
    for (const lz of [61, 102]) {
      g.box(MID_X, FLOOR2 - 10, lz, MID_X + 1, FLOOR2 - 2, lz + 1, paint('metal', PAL.ironDark));
      g.box(MID_X - 2, FLOOR2 - 13, lz - 2, MID_X + 2, FLOOR2 - 10, lz + 2, PAL.lanternWarm, 'emissive_lamp');
      g.box(A + 5, PLATE - 3, lz, B - 5, PLATE - 1, lz + 1, timberDark);
      g.box(MID_X, PLATE - 13, lz, MID_X + 1, PLATE - 3, lz + 1, paint('metal', PAL.ironDark));
      g.box(MID_X - 2, PLATE - 16, lz - 2, MID_X + 2, PLATE - 13, lz + 2, PAL.lanternWarm, 'emissive_lamp');
    }
    // Creek-side waterwheel pier lantern seated cleanly atop East stone axle pier
    g.box(181, 37, MID_Z - 1, 183, 40, MID_Z + 1, PAL.lanternWarm, 'emissive_lamp');
  }

  // South Veranda Warm Entry Lanterns (bonded to flanking veranda posts, visible at all LODs)
  for (const lx of [72, 114]) {
    g.box(lx - 1, FLOOR2 - 11, VERANDA_Z - 5, lx + 1, FLOOR2 - 6, VERANDA_Z - 3, PAL.lanternWarm, 'emissive_lamp');
  }

  rawCtx.inspectGrid?.(g, 'root');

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

  return finish(effectiveId, g, effectiveCtx, {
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.hydroRotors = hydroRotors;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,9.75,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":3.4,"floorY":0,"ceiling":8.2875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
