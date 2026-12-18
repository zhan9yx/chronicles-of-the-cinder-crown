/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p3b_c7_homeb_duergar_blackstone_kiln.js
 * Phase 3 (Wave P3B28 Seat 1) Standalone Rural Homeland Module (Unified Variant B, 6.25cm):
 * `c7_homeb_duergar_blackstone_kiln` - 灰矮人黑石窑坊
 * (Deep-Forge Blackstone Coke Kiln).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_duergar_blackstone_kiln';

const VS = 0.0625;
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(136); // 218
const GRID_H = sc(114); // 182
const GRID_D = sc(108); // 173

const GRADE = 0;
const FLOOR2 = sc(34); // 54 (3.375m)
const PLATE = sc(64); // 102 (6.375m)

// Main 2-story blackstone kiln hall footprint
const A = sc(16); // 26
const B = sc(96); // 154
const C = sc(16); // 26
const D = sc(88); // 141
const SHED_X1 = sc(126); // 202
const APRON_Z = sc(98); // 157
const MID_X = Math.floor((A + B) / 2); // 90

// Primary South Riveted-Iron Arch Portal (2.10m wide x 2.60m tall clear opening)
const DOOR_HALF_W = sc(10); // 16
const DOOR_W = DOOR_HALF_W * 2 + 1; // 33
const DOOR_H = sc(26); // 42

// Dry-carved Basalt Ingot Cooling Trough in East loading shed (zero baked water voxels!)
const TROUGH_X0 = sc(104);
const TROUGH_X1 = sc(120);
const TROUGH_Z0 = sc(64);
const TROUGH_Z1 = sc(78);
const TROUGH_BED_Y = sc(3);
const TROUGH_WATER_Y = sc(7);
const TROUGH_RIM_Y = sc(9);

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

// Canonical 3D waterLayout v2 for the East loading-shed basalt ingot cooling trough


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
  name: '灰矮人黑石窑坊',
  nameZh: '灰矮人黑石窑坊',
  nameEn: 'Deep-Forge Blackstone Coke Kiln',
  shortName: 'duergar_blackstone_kiln',
  category: 'building',
  baseClass: 'ArchitecturalComplexBase',
  polityId: 'deep_forge_hold',
  buildingRole: 'blackstone_coke_kiln',
  massingTopology: 'two_story_blackstone_kiln_with_loading_shed',
  roofStyle: 'stepped_basalt_parapet_with_twin_smokestacks',
  lore: '重岩黑石与铆接铸铁箍筑成的双层焦炭高窑：一层设双座炙橙焦炭烧结拱窑、贯通空心双烟囱与重型碎矿砧台，东翼敞棚配干砌玄武岩淬火冷却槽与矿料仓，室内西侧玄武岩铁阶直通二层铁梁加料栈桥阁楼。',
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
      id: 'west_basalt_stoker_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(GRADE + 3),
      toY: toLocalY(FLOOR2),
      xRangeM: Object.freeze([toLocalX(sc(20)), toLocalX(sc(31))]),
      zRangeM: Object.freeze([toLocalZ(sc(27)), toLocalZ(sc(77))]),
      stepCount: 26,
      riseMeters: 0.125,
      treadMeters: 0.1875,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_coke_kiln_firing_hall',
      name: '一层双炉焦炭烧结作业厅',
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
      id: 'upper_stoker_charging_loft',
      name: '二层铁梁添料栈桥阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
    }),
    Object.freeze({
      id: 'east_ore_and_coke_loading_shed',
      name: '东翼矿石炭料装卸棚',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: toLocalX(B + 2),
        maxX: toLocalX(SHED_X1 - 3),
        minZ: toLocalZ(sc(22)),
        maxZ: toLocalZ(sc(82)),
      }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_iron_arch',
    kind: 'door',
    label: '黑石窑坊铸铁正门',
    approachLocal: makePose(MID_X, GRADE + 3, D + sc(9), Math.PI),
    contactLocal: makePose(MID_X, GRADE + 3, D, Math.PI),
    exitLocal: makePose(MID_X, GRADE + 3, D - sc(7), Math.PI),
  }),
  Object.freeze({
    id: 'station_coke_kiln',
    kind: 'station',
    label: '一层炙橙焦炭烧结炉',
    approachLocal: makePose(sc(44), GRADE + 3, sc(40), Math.PI),
    contactLocal: makePose(sc(44), GRADE + sc(8), sc(33), Math.PI),
    exitLocal: makePose(sc(44), GRADE + 3, sc(42), 0),
  }),
  Object.freeze({
    id: 'water_cooling_trough',
    kind: 'water',
    label: '东棚玄武岩淬火冷却槽',
    approachLocal: makePose(sc(101), GRADE + 3, sc(71), Math.PI * 0.5),
    contactLocal: makePose(sc(104), GRADE + sc(9), sc(71), Math.PI * 0.5),
    exitLocal: makePose(sc(100), GRADE + 3, sc(71), -Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'light_furnace_hearth',
    kind: 'light',
    label: '东炉炉火与铸铁壁灯',
    approachLocal: makePose(sc(76), GRADE + 3, sc(40), Math.PI),
    contactLocal: makePose(sc(76), GRADE + sc(8), sc(33), Math.PI),
    exitLocal: makePose(sc(76), GRADE + 3, sc(42), 0),
  }),
  Object.freeze({
    id: 'station_stoker_hopper',
    kind: 'station',
    label: '二层高窑焦炭添料斗',
    approachLocal: makePose(sc(58), FLOOR2, sc(42), Math.PI),
    contactLocal: makePose(sc(58), FLOOR2 + sc(8), sc(35), Math.PI),
    exitLocal: makePose(sc(58), FLOOR2, sc(44), 0),
  }),
  Object.freeze({
    id: 'text_smelting_tally',
    kind: 'text',
    label: '熔炼炉温与矿石计重台',
    approachLocal: makePose(sc(76), GRADE + 3, sc(72), Math.PI * 0.5),
    contactLocal: makePose(sc(84), GRADE + sc(9), sc(72), Math.PI * 0.5),
    exitLocal: makePose(sc(74), GRADE + 3, sc(72), -Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  style: 'deep_forge_blackstone_coke_kiln',
  interactionSockets: INTERACTION_SOCKETS,
  props: Object.freeze([
    'twin_blazing_coke_sinter_kilns',
    'twin_iron_banded_smokestacks',
    'ore_crushing_anvil_block',
    'smelting_tally_bench',
    'stoker_charging_hoppers',
    'east_ore_and_coke_bins',
    'basalt_ingot_cooling_trough',
    'forged_iron_wall_sconces',
  ]),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_iron_arch',
      kind: 'door',
      socket: 'door_south_iron_arch',
      at: Object.freeze([toLocalX(MID_X), toLocalY(GRADE + 3), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_coke_kiln',
      kind: 'station',
      domain: 'smelting',
      socket: 'station_coke_kiln',
      at: Object.freeze([toLocalX(sc(44)), toLocalY(GRADE + sc(8)), toLocalZ(sc(33))]),
    }),
    Object.freeze({
      id: 'water_cooling_trough',
      kind: 'water',
      socket: 'water_cooling_trough',
      at: Object.freeze([toLocalX(sc(104)), toLocalY(GRADE + sc(9)), toLocalZ(sc(71))]),
    }),
    Object.freeze({
      id: 'light_furnace_hearth',
      kind: 'light',
      socket: 'light_furnace_hearth',
      at: Object.freeze([toLocalX(sc(76)), toLocalY(GRADE + sc(8)), toLocalZ(sc(33))]),
    }),
    Object.freeze({
      id: 'station_stoker_hopper',
      kind: 'station',
      domain: 'smithing',
      socket: 'station_stoker_hopper',
      at: Object.freeze([toLocalX(sc(58)), toLocalY(FLOOR2 + sc(8)), toLocalZ(sc(35))]),
    }),
    Object.freeze({
      id: 'text_smelting_tally',
      kind: 'text',
      socket: 'text_smelting_tally',
      at: Object.freeze([toLocalX(sc(84)), toLocalY(GRADE + sc(9)), toLocalZ(sc(72))]),
    }),
  ]),
});

// Heritage Deep-Forge Basalt, Riveted Cast Iron, Tarnished Bronze & Molten Coke Fire Palette
const PAL = Object.freeze({
  foundDark: 0x212226,
  foundMid: 0x2e2f33,
  basaltA: 0x45474f,
  basaltB: 0x363840,
  basaltQuoin: 0x52545c,
  basaltLight: 0x6b6e78,
  floorA: 0x4f5159,
  ironDark: 0x24262b,
  ironPlate: 0x3c4048,
  ironSteel: 0x8a9199,
  bronze: 0x8c693e,
  cokeDark: 0x1a191c,
  oreRust: 0x733a28,
  bannerCrimson: 0x6e2420,
  bannerAsh: 0x40444d,
  emberDeep: 0xff5a18,
  emberBright: 0xff942e,
  lampWarm: 0xffaa3b,
});

function q2Weather(paintFn) {
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const hex = paintFn(qx, qy, qz);
    const band = Math.min(1, Math.max(0, qy / GRID_H));
    const soot = qy > PLATE ? (1 - (qy - PLATE) / (GRID_H - PLATE) * 0.14) : 1;
    const lift = (0.93 + band * 0.13) * soot;
    const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * (lift + 0.01))));
    const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * lift)));
    const b = Math.min(255, Math.max(0, Math.round((hex & 255) * (lift + 0.015))));
    return (r << 16) | (g << 8) | b;
  };
}

function buildIndustrialWindow(g, paneRecords, opts, isLod1) {
  const { face, plane, centerU, y0, halfW, height, tint } = opts;
  const isSide = face === 'west' || face === 'east';
  const outDir = face === 'west' || face === 'north' ? -1 : 1;
  const ironMat = q2Weather(paint('metal', PAL.ironDark));
  const trimMat = q2Weather(paint('ashlar', PAL.basaltQuoin));

  if (isSide) {
    g.clearBox(plane - 3, y0, centerU - halfW, plane + 3, y0 + height, centerU + halfW);
    if (!isLod1) {
      g.box(plane - 3, y0 - 2, centerU - halfW - 2, plane + 3, y0 - 1, centerU + halfW + 2, trimMat);
      g.box(plane - 3, y0 + height + 1, centerU - halfW - 2, plane + 3, y0 + height + 2, centerU + halfW + 2, ironMat);
      g.box(plane - 2, y0, centerU - halfW - 2, plane + 2, y0 + height, centerU - halfW - 1, ironMat);
      g.box(plane - 2, y0, centerU + halfW + 1, plane + 2, y0 + height, centerU + halfW + 2, ironMat);
      g.box(plane, y0, centerU, plane + 1, y0 + height, centerU + 1, ironMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(plane, midY, centerU - halfW, plane + 1, midY + 1, centerU + halfW, ironMat);
    }
  } else {
    g.clearBox(centerU - halfW, y0, plane - 3, centerU + halfW, y0 + height, plane + 3);
    if (!isLod1) {
      g.box(centerU - halfW - 2, y0 - 2, plane - 3, centerU + halfW + 2, y0 - 1, plane + 3, trimMat);
      g.box(centerU - halfW - 2, y0 + height + 1, plane - 3, centerU + halfW + 2, y0 + height + 2, plane + 3, ironMat);
      g.box(centerU - halfW - 2, y0, plane - 2, centerU - halfW - 1, y0 + height, plane + 2, ironMat);
      g.box(centerU + halfW + 1, y0, plane - 2, centerU + halfW + 2, y0 + height, plane + 2, ironMat);
      g.box(centerU, y0, plane, centerU + 1, y0 + height, plane + 1, ironMat);
      const midY = y0 + Math.floor(height * 0.5);
      g.box(centerU - halfW, midY, plane, centerU + halfW, midY + 1, plane + 1, ironMat);
    }
  }

  paneRecords.push({
    x: isSide ? plane + outDir * 0.3 : centerU,
    y: y0 + height * 0.5,
    z: isSide ? centerU : plane + outDir * 0.3,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +(height * VS).toFixed(4),
    rotation: [0, isSide ? Math.PI * 0.5 : 0, 0],
    tint: tint || 0xffc878,
  });
}

function buildCokeKilnAndStack(g, cx, cz, isLod1) {
  const basaltDark = q2Weather(paint('ashlar', PAL.basaltB));
  const basaltMid = q2Weather(paint('ashlar', PAL.basaltA));
  const ironDark = q2Weather(paint('metal', PAL.ironDark));
  const bronzeMat = q2Weather(paint('metal', PAL.bronze));

  // Heavy domed-shoulder blackstone kiln body on 1F
  g.box(cx - 10, GRADE + 3, cz - 10, cx + 10, GRADE + sc(22), cz + 10, basaltDark);
  g.box(cx - 8, GRADE + sc(22) + 1, cz - 8, cx + 8, FLOOR2 - 1, cz + 8, basaltMid);
  // Arched South-facing furnace mouth + glowing molten coke coal bed
  g.clearBox(cx - 5, GRADE + 5, cz - 3, cx + 5, GRADE + sc(11), cz + 11);
  g.box(cx - 5, GRADE + 5, cz - 3, cx + 5, GRADE + 7, cz + 5, PAL.emberDeep, 'emissive_lamp');
  g.box(cx - 3, GRADE + 8, cz - 2, cx + 3, GRADE + 9, cz + 3, PAL.emberBright, 'emissive_lamp');
  if (!isLod1) {
    // Forged-iron furnace collar & bronze heat-shield lintel
    g.box(cx - 6, GRADE + sc(12), cz + 8, cx + 6, GRADE + sc(13) + 1, cz + 11, ironDark);
    g.box(cx - 5, GRADE + sc(14), cz + 9, cx + 5, GRADE + sc(15), cz + 11, bronzeMat);
  }

  // Towering tapered blackstone smokestack rising cleanly through 2F & roof
  g.box(cx - 8, FLOOR2, cz - 8, cx + 8, PLATE + 13, cz + 8, basaltDark);
  g.box(cx - 6, PLATE + 14, cz - 6, cx + 6, sc(104), cz + 6, basaltMid);
  // True continuous unobstructed vertical hollow through-flue
  g.clearBox(cx - 3, GRADE + sc(12), cz - 3, cx + 3, sc(105), cz + 3);

  // Forged-iron tension bands clamped around the chimney shaft
  if (!isLod1) {
    for (const bandY of [GRADE + sc(18), FLOOR2 + sc(12), PLATE + 6, sc(82), sc(96)]) {
      const r = bandY > PLATE + 13 ? 8 : 9;
      g.box(cx - r, bandY, cz - r, cx + r, bandY + 2, cz + r, ironDark);
      g.clearBox(cx - 3, bandY, cz - 3, cx + 3, bandY + 2, cz + 3);
    }
    // Iron spark-arrestor 4-pier stepped crown
    const topY = sc(105);
    g.box(cx - 6, topY, cz - 6, cx - 4, topY + 4, cz - 4, ironDark);
    g.box(cx + 4, topY, cz - 6, cx + 6, topY + 4, cz - 4, ironDark);
    g.box(cx - 6, topY, cz + 4, cx - 4, topY + 4, cz + 6, ironDark);
    g.box(cx + 4, topY, cz + 4, cx + 6, topY + 4, cz + 6, ironDark);
    g.box(cx - 7, topY + 5, cz - 7, cx + 7, topY + 7, cz + 7, ironDark);
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "kiln_basalt_cooling_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 747,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "kiln_basalt_cooling_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.375,
          y: 0.875,
          z: 1.6875,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.425,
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
  const paneRecords = [];
  const clothRecords = [];

  const foundDark = q2Weather(paint('ashlar', PAL.foundDark));
  const foundMid = q2Weather(paint('ashlar', PAL.foundMid));
  const basaltA = q2Weather(paint('ashlar', PAL.basaltA));
  const basaltB = q2Weather(paint('ashlar', PAL.basaltB));
  const basaltQuoin = q2Weather(paint('ashlar', PAL.basaltQuoin));
  const floorA = q2Weather(paint('ashlar', PAL.floorA));
  const ironDark = q2Weather(paint('metal', PAL.ironDark));
  const ironPlate = q2Weather(paint('metal', PAL.ironPlate));
  const ironSteel = q2Weather(paint('metal', PAL.ironSteel));
  const bronzeMat = q2Weather(paint('metal', PAL.bronze));

  // 1. Flush Grounded Charcoal-Basalt Foundation, Flagstone Floor, South Apron & East Shed Pad (Y = 0..2)
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 2, D + 3, foundDark);
  g.box(A + 3, GRADE + 2, C + 3, B - 3, GRADE + 2, D - 3, floorA);
  g.box(A, GRADE, D + 3, B, GRADE + 2, APRON_Z, foundMid);
  g.box(MID_X - sc(12), GRADE, C - sc(5), MID_X + sc(12), GRADE + 2, C - 3, foundMid);
  g.box(B + 2, GRADE, sc(20), SHED_X1, GRADE + 2, sc(84), foundMid);

  // 2. Heavy Two-Story Blackstone Masonry Shell (1F y=3..FLOOR2-1, 2F y=FLOOR2+1..PLATE)
  const WT = 5;
  g.box(A, GRADE + 3, C, B, FLOOR2 - 1, C + WT, basaltB);
  g.box(A, GRADE + 3, D - WT, B, FLOOR2 - 1, D, basaltB);
  g.box(A, GRADE + 3, C, A + WT, FLOOR2 - 1, D, basaltB);
  g.box(B - WT, GRADE + 3, C, B, FLOOR2 - 1, D, basaltB);

  // Story 2 solid iron-beamed basalt slab (built BEFORE stairwell cutout)
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 3, FLOOR2, D - 3, ironPlate);

  // Story 2 blackstone walls
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, basaltA);
  g.box(A, FLOOR2 + 1, D - WT, B, PLATE, D, basaltA);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D, basaltA);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D, basaltA);

  // ArchitecturalRelief stepped piers & arched portals across all 4 walls
  const stampS = wallFrame(g, 'front', D);
  const stampN = wallFrame(g, 'rear', C);
  const stampW = wallFrame(g, 'left', A);
  const stampE = wallFrame(g, 'right', B);

  for (const cx of [A - 1, B + 1]) {
    for (const cz of [C - 1, D + 1]) {
      g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + sc(18), cz + 3, foundDark);
      g.box(cx - 2, GRADE + sc(18) + 1, cz - 2, cx + 2, PLATE + 5, cz + 2, basaltQuoin);
    }
  }
  for (const px of [sc(32), sc(80)]) {
    steppedPier(stampS, { center: px, base: GRADE + 3, spring: FLOOR2 - 2, half: 3, stone: basaltQuoin, trim: ironDark });
    steppedPier(stampN, { center: px, base: GRADE + 3, spring: FLOOR2 - 2, half: 3, stone: basaltQuoin, trim: ironDark });
  }
  for (const pz of [sc(38), sc(68)]) {
    steppedPier(stampW, { center: pz, base: GRADE + 3, spring: FLOOR2 - 2, half: 3, stone: basaltQuoin, trim: ironDark });
  }
  steppedPier(stampE, { center: sc(36), base: GRADE + 3, spring: FLOOR2 - 2, half: 3, stone: basaltQuoin, trim: ironDark });

  // Riveted cast-iron belt courses
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, C, ironDark);
  g.box(A - 2, FLOOR2 - 2, D, B + 2, FLOOR2 + 1, D + 2, ironDark);
  g.box(A - 2, FLOOR2 - 2, C - 2, A, FLOOR2 + 1, D + 2, ironDark);
  g.box(B, FLOOR2 - 2, C - 2, B + 2, FLOOR2 + 1, D + 2, ironDark);

  if (!isLod1) {
    // Bronze inscription belt trim & cast-iron vertical wall ribs
    g.box(A - 2, FLOOR2 + 2, D, B + 2, FLOOR2 + 3, D + 2, bronzeMat);
    g.box(A - 2, FLOOR2 + 2, C - 2, B + 2, FLOOR2 + 3, C, bronzeMat);
    for (const rx of [sc(44), sc(68)]) {
      g.box(rx, GRADE + 3, D, rx + 2, PLATE, D + 2, ironDark);
      g.box(rx, GRADE + 3, C - 2, rx + 2, PLATE, C, ironDark);
    }
  }

  // 3. Stepped Blackstone Parapet Roof & Domed Kiln Vault
  g.box(A - 2, PLATE, C - 2, B + 2, PLATE + 3, D + 2, ironDark);
  for (let dy = 0; dy <= 12; dy++) {
    const gy = PLATE + 3 + dy;
    const inset = dy * 3;
    if (A + inset < B - inset && C + inset < D - inset) {
      g.box(A + inset, gy, C + inset, B - inset, gy, D - inset, dy % 2 === 0 ? basaltB : ironPlate);
      if (dy < 9 && A + inset + 6 < B - inset - 6 && C + inset + 6 < D - inset - 6) {
        g.clearBox(A + inset + 6, gy, C + inset + 6, B - inset - 6, gy, D - inset - 6);
      }
    }
  }
  // Crenellated industrial basalt merlons along parapet perimeter
  for (let mx = A; mx <= B - 6; mx += 12) {
    g.box(mx, PLATE + 4, D - 2, mx + 6, PLATE + 8, D + 2, basaltQuoin);
    g.box(mx, PLATE + 4, C - 2, mx + 6, PLATE + 8, C + 2, basaltQuoin);
  }
  for (let mz = C; mz <= D - 6; mz += 12) {
    g.box(A - 2, PLATE + 4, mz, A + 2, PLATE + 8, mz + 6, basaltQuoin);
    g.box(B - 2, PLATE + 4, mz, B + 2, PLATE + 8, mz + 6, basaltQuoin);
  }

  // 4. Three Wide Unobstructed Ground-Floor Portals with ArchitecturalRelief archRings
  // 4a. South Riveted-Iron Arch Portal
  archRing(stampS, {
    center: MID_X,
    spring: GRADE + sc(17),
    radius: DOOR_HALF_W,
    thickness: 4,
    depth: 3,
    stone: ironDark,
    joint: basaltQuoin,
    key: bronzeMat,
  });
  g.clearBox(MID_X - DOOR_HALF_W, GRADE + 3, D - WT - 2, MID_X + DOOR_HALF_W, GRADE + 2 + DOOR_H, D + 4);
  if (!isLod1) {
    g.box(MID_X - DOOR_HALF_W - 3, GRADE + 3, D - 2, MID_X - DOOR_HALF_W - 1, GRADE + 3 + DOOR_H, D + 3, ironDark);
    g.box(MID_X + DOOR_HALF_W + 1, GRADE + 3, D - 2, MID_X + DOOR_HALF_W + 3, GRADE + 3 + DOOR_H, D + 3, ironDark);
    g.box(MID_X - DOOR_HALF_W - 3, GRADE + 3 + DOOR_H, D - 2, MID_X + DOOR_HALF_W + 3, GRADE + 6 + DOOR_H, D + 3, ironDark);
    g.box(MID_X - 3, GRADE + 3 + DOOR_H, D + 1, MID_X + 3, GRADE + 8 + DOOR_H, D + 4, bronzeMat);
  }

  // 4b. East Loading-Bay Side Portal
  archRing(stampE, {
    center: sc(55),
    spring: GRADE + sc(18),
    radius: sc(7),
    thickness: 3,
    depth: 2,
    stone: ironDark,
    joint: basaltQuoin,
    key: bronzeMat,
  });
  g.clearBox(B - WT - 2, GRADE + 3, sc(48), B + 4, GRADE + sc(25), sc(62));
  if (!isLod1) {
    g.box(B - 2, GRADE + 3, sc(46), B + 2, GRADE + sc(26), sc(47) + 1, ironDark);
    g.box(B - 2, GRADE + 3, sc(63) - 1, B + 2, GRADE + sc(26), sc(64), ironDark);
    g.box(B - 2, GRADE + sc(26), sc(46), B + 2, GRADE + sc(28), sc(64), ironDark);
  }

  // 4c. North Rear Slag-Cart Postern
  archRing(stampN, {
    center: MID_X,
    spring: GRADE + sc(18),
    radius: sc(7),
    thickness: 3,
    depth: 2,
    stone: ironDark,
    joint: basaltQuoin,
    key: bronzeMat,
  });
  g.clearBox(MID_X - sc(7), GRADE + 3, C - 4, MID_X + sc(7), GRADE + sc(25), C + WT + 2);
  if (!isLod1) {
    g.box(MID_X - sc(9), GRADE + 3, C - 2, MID_X - sc(8), GRADE + sc(26), C + 2, ironDark);
    g.box(MID_X + sc(8), GRADE + 3, C - 2, MID_X + sc(9), GRADE + sc(26), C + 2, ironDark);
    g.box(MID_X - sc(9), GRADE + sc(26), C - 2, MID_X + sc(9), GRADE + sc(28), C + 2, ironDark);
  }

  // 5. Continuous 26-Step Solid Basalt-and-Iron Staircase along West Wall (levels_disconnected = 0)
  const stX0 = sc(20); // 32
  const stX1 = sc(31); // 50
  g.clearBox(stX0, FLOOR2 - 2, 46, stX1, FLOOR2 + 18, 124);
  for (let s = 0; s < 26; s++) {
    const stepTop = 4 + s * 2; // 4..54 (flush with FLOOR2=54)
    const zBack = 123 - s * 3; // 123..48
    const zFront = zBack - 2; // 121..46
    g.box(stX0, GRADE + 3, zFront, stX1, stepTop, zBack, basaltB);
    if (!isLod1) {
      g.box(stX0, stepTop, zBack, stX1, stepTop, zBack, ironSteel);
    }
  }
  if (!isLod1) {
    // 2F stairwell forged-iron safety balustrades seated cleanly on solid uncut 2F slab
    const railX = stX1 + 1;
    const railZ = 125;
    g.box(railX, FLOOR2 + 1, 46, railX + 2, FLOOR2 + 14, 48, ironDark);
    g.box(railX, FLOOR2 + 1, 86, railX + 2, FLOOR2 + 14, 88, ironDark);
    g.box(railX, FLOOR2 + 1, railZ, railX + 2, FLOOR2 + 14, railZ + 2, ironDark);
    g.box(stX0, FLOOR2 + 1, railZ, stX0 + 2, FLOOR2 + 14, railZ + 2, ironDark);
    g.box(railX, FLOOR2 + 12, 46, railX + 2, FLOOR2 + 14, railZ + 2, ironSteel);
    g.box(stX0, FLOOR2 + 12, railZ, railX + 2, FLOOR2 + 14, railZ + 2, ironSteel);
    for (let bz = 52; bz <= 120; bz += 6) {
      g.box(railX, FLOOR2 + 1, bz, railX + 1, FLOOR2 + 11, bz + 1, ironDark);
    }
    for (let bx = stX0 + 4; bx <= stX1 - 2; bx += 5) {
      g.box(bx, FLOOR2 + 1, railZ, bx + 1, FLOOR2 + 11, railZ + 1, ironDark);
    }
  }

  // 6. Twin Blazing Coke-Sintering Kilns & Twin Iron-Banded Tapered Smokestacks (North bay)
  buildCokeKilnAndStack(g, sc(44), sc(26), isLod1);
  buildCokeKilnAndStack(g, sc(76), sc(26), isLod1);

  // 7. East Covered Ore & Coke Loading Shed + Dry-Masonry Basalt Cooling Trough (`waterLayout` v2)
  for (const sz of [sc(22), sc(42), sc(62), sc(82)]) {
    g.box(SHED_X1 - 4, GRADE + 3, sz - 2, SHED_X1, GRADE + sc(6), sz + 2, foundDark);
    g.box(SHED_X1 - 3, GRADE + sc(6) + 1, sz - 1, SHED_X1 - 1, sc(35), sz + 1, ironDark);
  }
  g.box(SHED_X1 - 4, sc(34), sc(20), SHED_X1, sc(35) + 1, sc(84), ironDark);
  // Sloped ribbed cast-iron shed roof bonded solidly into East hall wall at x = B
  for (let dx = 0; dx <= SHED_X1 - B; dx++) {
    const ry = sc(43) - Math.floor(dx * 0.28);
    g.box(B + dx, ry, sc(20), B + dx, ry + 2, sc(84), dx % 6 === 0 ? ironDark : ironPlate);
  }
  // Dry-carved Basalt Ingot Cooling Trough (zero baked water voxels!)
  g.box(TROUGH_X0, GRADE + 3, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, foundDark);
  g.clearBox(TROUGH_X0 + 3, TROUGH_BED_Y, TROUGH_Z0 + 3, TROUGH_X1 - 3, TROUGH_RIM_Y + 3, TROUGH_Z1 - 3);
  if (!isLod1) {
    g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 1, TROUGH_Z0 + 2, basaltQuoin);
    g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z1 - 2, TROUGH_X1, TROUGH_RIM_Y + 1, TROUGH_Z1, basaltQuoin);
    // Ore & coke storage bin in North half of East loading shed
    g.box(sc(104), GRADE + 3, sc(24), sc(120), GRADE + sc(10), sc(38), ironDark);
    g.box(sc(106), GRADE + 5, sc(26), sc(118), GRADE + sc(9), sc(36), q2Weather(paint('ashlar', PAL.cokeDark)));
    g.box(sc(108), GRADE + sc(10), sc(28), sc(116), GRADE + sc(12), sc(34), q2Weather(paint('ashlar', PAL.oreRust)));
  }

  // 8. Industrial Iron-Grated Warm-Amber Sighting Windows (12 glassPanes, strictly clear of portals)
  for (const wx of [sc(34), sc(78)]) {
    buildIndustrialWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: GRADE + sc(12), halfW: sc(4), height: sc(12), tint: 0xffc878 }, isLod1);
    buildIndustrialWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: wx, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(12), tint: 0xffb866 }, isLod1);
  }
  buildIndustrialWindow(g, paneRecords, { face: 'south', plane: D - 2, centerU: MID_X, y0: FLOOR2 + sc(10), halfW: sc(5), height: sc(12), tint: 0xffc878 }, isLod1);

  for (const wz of [sc(38), sc(68)]) {
    buildIndustrialWindow(g, paneRecords, { face: 'west', plane: A + 2, centerU: wz, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(12), tint: 0xffb866 }, isLod1);
  }
  for (const wz of [sc(38), sc(68)]) {
    buildIndustrialWindow(g, paneRecords, { face: 'east', plane: B - 2, centerU: wz, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(12), tint: 0xffc878 }, isLod1);
  }
  for (const wx of [sc(34), MID_X, sc(78)]) {
    buildIndustrialWindow(g, paneRecords, { face: 'north', plane: C + 2, centerU: wx, y0: FLOOR2 + sc(10), halfW: sc(4), height: sc(12), tint: 0xffb866 }, isLod1);
  }

  // 9. Fireproof Forge Clan Banners (`clothParts = 4`, pin: 'top')
  clothRecords.push(
    { x: sc(40), y: sc(52), z: D + 2, w: 0.7, h: 1.7, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: sc(72), y: sc(52), z: D + 2, w: 0.7, h: 1.7, rotation: [0, 0, 0], tint: PAL.bannerCrimson },
    { x: sc(24), y: sc(52), z: D + 2, w: 0.6, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerAsh },
    { x: sc(88), y: sc(52), z: D + 2, w: 0.6, h: 1.5, rotation: [0, 0, 0], tint: PAL.bannerAsh },
  );

  // 10. Interior Forge Equipment & Nocturnal Cast-Iron Lanterns
  if (!isLod1) {
    // 1F Heavy Ore-Crushing Anvil & Smelting Tally Counter
    g.box(sc(54), GRADE + 3, sc(54), sc(62), GRADE + sc(8), sc(60), ironDark);
    g.box(sc(53), GRADE + sc(9), sc(55), sc(63), GRADE + sc(11), sc(59), ironSteel);
    g.box(sc(82), GRADE + 3, sc(66), sc(90), GRADE + sc(9), sc(78), basaltB);
    g.box(sc(83), GRADE + sc(10), sc(67), sc(89), GRADE + sc(10) + 1, sc(77), bronzeMat);

    // 2F Stoker Coke-Charging Hoppers bonded against twin kiln chimneys
    g.box(sc(52), FLOOR2 + 1, sc(30), sc(64), FLOOR2 + sc(10), sc(36), ironDark);
    g.box(sc(54), FLOOR2 + sc(8), sc(32), sc(62), FLOOR2 + sc(11), sc(35), q2Weather(paint('ashlar', PAL.cokeDark)));
    g.box(sc(84), FLOOR2 + 1, sc(44), sc(91), FLOOR2 + sc(12), sc(64), ironPlate);

    // Nocturnal 1F & 2F Hanging Cast-Iron Forge Lanterns (bonded to ceiling/beams)
    for (const lz of [sc(44), sc(70)]) {
      g.box(MID_X, FLOOR2 - 9, lz, MID_X + 1, FLOOR2 - 2, lz + 1, ironDark);
      g.box(MID_X - 2, FLOOR2 - 12, lz - 2, MID_X + 2, FLOOR2 - 9, lz + 2, PAL.lampWarm, 'emissive_lamp');
      g.box(A + 5, PLATE - 3, lz, B - 5, PLATE - 1, lz + 1, ironDark);
      g.box(MID_X, PLATE - 12, lz, MID_X + 1, PLATE - 3, lz + 1, ironDark);
      g.box(MID_X - 2, PLATE - 15, lz - 2, MID_X + 2, PLATE - 12, lz + 2, PAL.lampWarm, 'emissive_lamp');
    }
    // East loading shed work lantern mounted on East wall beside side door
    g.box(B + 1, GRADE + sc(20), sc(44), B + 3, GRADE + sc(21), sc(45) + 1, ironDark);
    g.box(B + 1, GRADE + sc(17), sc(44), B + 3, GRADE + sc(19), sc(45) + 1, PAL.lampWarm, 'emissive_lamp');
  }

  // South Main Portal Cast-Iron Wall Sconces (bonded directly to South wall, visible at all LODs)
  for (const lx of [sc(42), sc(70)]) {
    g.box(lx, GRADE + sc(20), D + 1, lx + 2, GRADE + sc(21), D + 3, ironDark);
    g.box(lx, GRADE + sc(17), D + 1, lx + 2, GRADE + sc(19), D + 3, PAL.lampWarm, 'emissive_lamp');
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
        amplitude: 0.045,
        phase: +(idx * 0.7).toFixed(3),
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,10.5,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.6,"hz":3.5,"floorY":0,"ceiling":8.925}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
