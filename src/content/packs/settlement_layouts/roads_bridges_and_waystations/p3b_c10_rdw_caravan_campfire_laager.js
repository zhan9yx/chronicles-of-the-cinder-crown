/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_caravan_campfire_laager.js
 * Phase 3 (Wave P3B16 Seat 2) Standalone Roads, Bridges & Waystations Module:
 * `c10_rdw_caravan_campfire_laager` - 商队围车营
 * (Caravan Wagon Campfire Laager).
 *
 * Phase 3 P3B16 Engineering & Caravan Laager Guarantees:
 *  1. Resolves `levels_disconnected`: connects the packed-earth & cobblestone camp
 *     courtyard (`0.0m`) to the NW Timber Watch-Lantern Platform (`3.40m`) via a
 *     continuous 17-step solid oak staircase (`1.20m` wide, rise `0.20m`, tread
 *     `0.30m`, open headroom `>= 2.50m` onto the lookout deck), plus a wide unobstructed
 *     South Wagon-Gate passage carved via `g.clearBox` (`2.80m x 2.80m`, zero glass in
 *     passages, `detached_cells = 0`).
 *  2. Heritage Caravan Campfire Laager Silhouette: grounded roadbed & cobble courtyard
 *     (`bufMinY === 0`, `groundOffsetY === 0`), defensive ring of 5 canvas-hooped covered
 *     freight wagons with spoked iron-rimmed wooden wheels, trade crates & lashed barrels,
 *     central stone-ringed campfire with forged-iron tripod cauldron and hewn-log benches,
 *     East timber horse hitching rail with hay bales, and dry-carved granite horse watering
 *     trough paired with canonical 3D `waterLayout` v2 (zero baked water voxels).
 *  3. Nocturnal Campfire Glow & Anchored Banners: glowing campfire embers and moderate
 *     warm amber camp-post and watchtower lanterns (`emissive_lamp`); crimson-and-ochre
 *     caravan banners (`pin: 'top'`) and NW watchtower pennant (`pin: 'left'`) strictly
 *     anchored to grounded timber posts and cross-arms.
 *  4. Real separable named movable child submesh `caravan_gate_lantern` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_caravan_campfire_laager';

const VS = 0.10; // 100mm packed earth, cobble, wagon oak, canvas tilt & camp stone grain
const GRID_W = 128; // 12.80m East-West laager span
const GRID_H = 88; // 8.80m height (NW watchtower + banner mast)
const GRID_D = 112; // 11.20m North-South laager span

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // NW Watch-Lantern Platform deck = 3.40m
const PLATE = 60; // NW Watchtower roof eave = 6.00m

// Laager perimeter footprint
const A = 6; // West edge
const B = 122; // East edge
const C = 6; // North edge
const D = 104; // South wagon-gate line
const MID_X = Math.floor((A + B) / 2); // 64

// Fortified South Wagon-Gate Passage (`2.80m` wide x `2.80m` tall)
const DOOR_W = 28;
const DOOR_H = 28;

// Central stone-ringed campfire hearth & tripod cauldron
const HEARTH_CX = MID_X; // 64
const HEARTH_CZ = 58;

// Dry-carved granite horse watering trough in East hitching zone (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 82,
  x1: 96,
  z0: 56,
  z1: 66,
  floorY: 2,
  rimY: 7,
});

// Real separable named movable child submesh: wrought-iron hanging South wagon-gate lantern
const LANTERN_NODE = 'caravan_gate_lantern';
const LANTERN_VX = MID_X; // 64
const LANTERN_VY = 35; // Center at 3.50m (3.00m..4.00m), hung cleanly above 2.80m gate clearance
const LANTERN_VZ = 96;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const LANTERN_CENTER_WORLD = Object.freeze([
  toLocalX(LANTERN_VX),
  toLocalY(LANTERN_VY),
  toLocalZ(LANTERN_VZ),
]);

const LANTERN_PIVOT_WORLD = Object.freeze([
  toLocalX(LANTERN_VX),
  toLocalY(LANTERN_VY + 5),
  toLocalZ(LANTERN_VZ),
]);

const TROUGH_MIN_X = toLocalX(TROUGH.x0 + 2);
const TROUGH_MAX_X = toLocalX(TROUGH.x1 - 2);
const TROUGH_MIN_Z = toLocalZ(TROUGH.z0 + 2);
const TROUGH_MAX_Z = toLocalZ(TROUGH.z1 - 2);

// Canonical 3D waterLayout v2 for the East dry-carved horse watering trough
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'caravan_horse_watering_trough_pool',
      outlineXZ: Object.freeze([
        Object.freeze([TROUGH_MIN_X, TROUGH_MIN_Z]),
        Object.freeze([TROUGH_MAX_X, TROUGH_MIN_Z]),
        Object.freeze([TROUGH_MAX_X, TROUGH_MAX_Z]),
        Object.freeze([TROUGH_MIN_X, TROUGH_MAX_Z]),
      ]),
      bottomY: toLocalY(TROUGH.floorY + 1),
      levelY: toLocalY(TROUGH.rimY - 1),
      rimY: toLocalY(TROUGH.rimY),
      waveM: 0.01,
    }),
  ]),
  flows: Object.freeze([]),
});

const HORSE_TROUGH_BASIN = Object.freeze({
  id: 'caravan_horse_watering_trough',
  kind: 'watering_trough',
  boundsMeters: Object.freeze({
    minX: TROUGH_MIN_X,
    maxX: TROUGH_MAX_X,
    minY: toLocalY(TROUGH.floorY + 1),
    maxY: toLocalY(TROUGH.rimY),
    minZ: TROUGH_MIN_Z,
    maxZ: TROUGH_MAX_Z,
  }),
  waterLevelY: toLocalY(TROUGH.rimY - 1),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'campfire_cooking_cauldron',
    kind: 'campfire_cauldron',
    label: '营心石圈三脚铁锅篝火灶',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX), 0.8, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'caravan_horse_trough',
    kind: 'water_trough',
    label: '东侧栓马栏干雕石砌饮马槽',
    positionLocal: Object.freeze([toLocalX(89), toLocalY(TROUGH.rimY), toLocalZ(61)]),
  }),
  Object.freeze({
    id: 'caravan_manifest_crate',
    kind: 'cargo_manifest_desk',
    label: '西侧商队货单清点木箱台',
    positionLocal: Object.freeze([toLocalX(36), 0.9, toLocalZ(56)]),
  }),
]);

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

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.4, 2.6]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: 96,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([HORSE_TROUGH_BASIN]),
  waterLayout,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_laager_courtyard',
      name: '商队围车中心篝火石院',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(28),
        maxX: toLocalX(100),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(28),
        maxZ: toLocalZ(86),
      }),
      features: Object.freeze([
        '中央石圈篝火、三脚铁锅架与原木长凳',
        '五辆拱篷大车环阵、货箱补给架与东侧拴马饮马槽',
        '17级实木阶梯直上西北角哨望灯台',
      ]),
    }),
    Object.freeze({
      id: 'watchtower_lookout_deck',
      name: '西北角木哨望灯台',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(10),
        maxX: toLocalX(34),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(10),
        maxZ: toLocalZ(34),
      }),
      features: Object.freeze([
        '高架哨望护栏、夜间营灯与商队旗杆',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '商队围车营',
  nameZh: '商队围车营',
  nameEn: 'Caravan Wagon Campfire Laager',
  category: 'building',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'caravan_campfire_laager',
  massingTopology: 'four_sided_wagon_laager_with_corner_watchtower',
  lore: '五辆拱篷货运大车合围而成的路边商队防卫车阵，车轮嵌铁箍、车厢满载货箱与酒桶，营心设石圈篝火、三脚铁锅架、原木长凳及干雕石砌饮马槽，西北角筑高架木哨望灯台并配十七级连续实木阶梯直通瞭望平台。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: HORSE_TROUGH_BASIN,
  waterLayout,
  facilities: FACILITIES,
  tags: Object.freeze([
    'caravan',
    'laager',
    'wagon',
    'camp',
    'waystation',
    'water_layout_v2',
    'night_glow',
    'p3b_rework',
  ]),
});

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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: LANTERN_PIVOT_WORLD,
    amplitudeRad: 0.12,
    frequencyHz: 0.38,
    phaseRad: 0.25,
    description: 'Swinging wrought-iron caravan signal lantern suspended from the South wagon-gate timber arch.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_laager_south_wagon_gate',
      kind: 'door_entry',
      label: '南侧商队辕木营门通道',
      approachLocal: makePose(MID_X, GRADE, D + 4, Math.PI),
      contactLocal: makePose(MID_X, GRADE, 96, Math.PI),
      exitLocal: makePose(MID_X, GRADE, 86, 0),
    }),
    Object.freeze({
      id: 'sock_campfire_cooking_cauldron',
      kind: 'workstation',
      label: '营心石圈三脚铁锅篝火灶',
      approachLocal: makePose(HEARTH_CX, GRADE, HEARTH_CZ + 10, Math.PI),
      contactLocal: makePose(HEARTH_CX, GRADE + 6, HEARTH_CZ + 4, Math.PI),
      exitLocal: makePose(HEARTH_CX, GRADE, HEARTH_CZ + 12, 0),
    }),
    Object.freeze({
      id: 'sock_caravan_horse_trough',
      kind: 'water_trough',
      label: '东侧栓马栏干雕石砌饮马槽',
      approachLocal: makePose(89, GRADE, TROUGH.z1 + 5, Math.PI),
      contactLocal: makePose(89, GRADE + 6, TROUGH.z1, Math.PI),
      exitLocal: makePose(89, GRADE, TROUGH.z1 + 7, 0),
    }),
    Object.freeze({
      id: 'sock_laager_central_campfire',
      kind: 'hearth_light',
      label: '营地中央石圈夜间篝火',
      approachLocal: makePose(HEARTH_CX - 10, GRADE, HEARTH_CZ, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX - 4, GRADE + 4, HEARTH_CZ, Math.PI * 0.5),
      exitLocal: makePose(HEARTH_CX - 12, GRADE, HEARTH_CZ, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_caravan_manifest_crate',
      kind: 'text_lectern',
      label: '西侧商队货单清点木箱台',
      approachLocal: makePose(44, GRADE, 56, -Math.PI * 0.5),
      contactLocal: makePose(37, GRADE + 8, 56, -Math.PI * 0.5),
      exitLocal: makePose(46, GRADE, 56, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_gate_lantern_control',
      kind: 'mechanism_control',
      label: '南营门横梁锻铁信号挂灯',
      part: LANTERN_NODE,
      approachLocal: makePose(MID_X, GRADE, 102, Math.PI),
      contactLocal: makePose(LANTERN_VX, LANTERN_VY, LANTERN_VZ, Math.PI),
      exitLocal: makePose(MID_X, GRADE, 104, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'laager_south_wagon_gate',
      kind: 'door',
      socket: 'sock_laager_south_wagon_gate',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(96)]),
    }),
    Object.freeze({
      id: 'campfire_cooking_cauldron',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_campfire_cooking_cauldron',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.8, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'caravan_horse_trough',
      kind: 'water',
      socket: 'sock_caravan_horse_trough',
      at: Object.freeze([toLocalX(89), toLocalY(TROUGH.rimY), toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'laager_central_campfire',
      kind: 'light',
      socket: 'sock_laager_central_campfire',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.5, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'caravan_manifest_crate',
      kind: 'text',
      socket: 'sock_caravan_manifest_crate',
      at: Object.freeze([toLocalX(36), 0.9, toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'gate_lantern_control',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_gate_lantern_control',
      at: LANTERN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  earthDark: 0x5c4f3e,
  earthMid: 0x766651,
  cobble: 0x807d75,
  stoneDark: 0x54524e,
  stoneLight: 0x99958c,
  oakDark: 0x4b331e,
  oakMid: 0x76502e,
  oakLight: 0x9c6e44,
  cratePine: 0xb38a58,
  canvasCream: 0xe2d7be,
  canvasOchre: 0xcfb88c,
  shingleDark: 0x4e3b2c,
  forgedIron: 0x2f333a,
  bannerCrimson: 0xa43026,
  bannerOchre: 0xd49a34,
  hayGold: 0xd2a648,
  emberGlow: 0xff7824,
  lanternGlow: 0xffda7a,
});

function buildGateLanternGrid() {
  // Real separable movable child submesh: wrought-iron hanging caravan gate signal lantern
  const lg = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);

  lg.box(2, 8, 2, 3, 9, 3, ironMat);
  lg.box(1, 7, 1, 4, 7, 4, ironMat);
  lg.box(1, 3, 1, 1, 6, 1, ironMat);
  lg.box(4, 3, 1, 4, 6, 1, ironMat);
  lg.box(1, 3, 4, 1, 6, 4, ironMat);
  lg.box(4, 3, 4, 4, 6, 4, ironMat);
  lg.box(2, 3, 2, 3, 6, 3, PAL.lanternGlow, 'emissive_lamp');
  lg.box(1, 2, 1, 4, 2, 4, ironMat);
  lg.box(2, 0, 2, 3, 1, 3, ironMat);
  return lg;
}

function buildCoveredWagon(g, x0, z0, length, width, alongX, oakDarkMat, oakMidMat, crateMat, canvasMat, canvasAltMat, ironMat) {
  const x1 = alongX ? x0 + length : x0 + width;
  const z1 = alongX ? z0 + width : z0 + length;

  // Four grounded spoked wooden wheels with forged-iron tire rims (y = 2..8, touching ground slab y = 1)
  if (alongX) {
    for (const wx of [x0 + 5, x1 - 7]) {
      for (const wz of [z0, z1 - 1]) {
        g.box(wx - 2, GRADE + 2, wz, wx + 2, GRADE + 8, wz + 1, ironMat);
        g.box(wx - 1, GRADE + 3, wz, wx + 1, GRADE + 7, wz + 1, oakDarkMat);
      }
      // Solid transverse oak axle connecting left & right wheels
      g.box(wx, GRADE + 4, z0 + 1, wx + 1, GRADE + 6, z1 - 1, oakDarkMat);
    }
  } else {
    for (const wz of [z0 + 5, z1 - 7]) {
      for (const wx of [x0, x1 - 1]) {
        g.box(wx, GRADE + 2, wz - 2, wx + 1, GRADE + 8, wz + 2, ironMat);
        g.box(wx, GRADE + 3, wz - 1, wx + 1, GRADE + 7, wz + 1, oakDarkMat);
      }
      g.box(x0 + 1, GRADE + 4, wz, x1 - 1, GRADE + 6, wz + 1, oakDarkMat);
    }
  }

  // Timber wagon chassis bed & sideboards (y = 7..14)
  g.box(x0 + 1, GRADE + 7, z0 + 1, x1 - 1, GRADE + 8, z1 - 1, oakDarkMat);
  g.box(x0 + 1, GRADE + 9, z0 + 1, x1 - 1, GRADE + 14, z1 - 1, oakMidMat);
  g.clearBox(x0 + 3, GRADE + 9, z0 + 3, x1 - 3, GRADE + 14, z1 - 3);

  // Cargo crates & trade barrels inside wagon bed
  const midX = Math.floor((x0 + x1) / 2);
  const midZ = Math.floor((z0 + z1) / 2);
  g.box(midX - 3, GRADE + 9, midZ - 3, midX + 3, GRADE + 14, midZ + 3, crateMat);

  // Hooped curved canvas tilt canopy (y = 15..27) with open front & rear wagon ends
  const archSpan = Math.floor((alongX ? width : length) * 0.5);
  for (let ay = 0; ay <= 12; ay += 1) {
    const gy = GRADE + 15 + ay;
    const inset = ay < 6 ? 1 : Math.min(archSpan - 1, 1 + Math.floor((ay - 5) * 1.1));
    const cMat = ay % 3 === 0 ? canvasAltMat : canvasMat;
    if (alongX) {
      const az0 = z0 + inset;
      const az1 = z1 - inset;
      if (az0 <= az1) {
        g.box(x0 + 1, gy, az0, x1 - 1, gy, az0 + 1, cMat);
        g.box(x0 + 1, gy, az1 - 1, x1 - 1, gy, az1, cMat);
        if (ay >= 10) g.box(x0 + 1, gy, az0, x1 - 1, gy, az1, cMat);
      }
    } else {
      const ax0 = x0 + inset;
      const ax1 = x1 - inset;
      if (ax0 <= ax1) {
        g.box(ax0, gy, z0 + 1, ax0 + 1, gy, z1 - 1, cMat);
        g.box(ax1 - 1, gy, z0 + 1, ax1, gy, z1 - 1, cMat);
        if (ay >= 10) g.box(ax0, gy, z0 + 1, ax1, gy, z1 - 1, cMat);
      }
    }
  }
}

function buildLanternPost(g, cx, cz, height, oakDarkMat, ironMat) {
  g.box(cx, GRADE + 2, cz, cx + 1, GRADE + height, cz + 1, oakDarkMat);
  g.box(cx - 1, GRADE + height, cz - 1, cx + 2, GRADE + height + 1, cz + 2, ironMat);
  g.box(cx, GRADE + height + 2, cz, cx + 1, GRADE + height + 3, cz + 1, PAL.lanternGlow, 'emissive_lamp');
  g.box(cx - 1, GRADE + height + 4, cz - 1, cx + 2, GRADE + height + 4, cz + 2, ironMat);
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const earthDarkMat = paint('ashlar', PAL.earthDark);
  const earthMidMat = paint('ashlar', PAL.earthMid);
  const cobbleMat = paint('ashlar', PAL.cobble);
  const stoneDarkMat = paint('ashlar', PAL.stoneDark);
  const stoneLightMat = paint('ashlar', PAL.stoneLight);
  const oakDarkMat = paint('timber', PAL.oakDark);
  const oakMidMat = paint('timber', PAL.oakMid);
  const oakLightMat = paint('timber', PAL.oakLight);
  const crateMat = paint('timber', PAL.cratePine);
  const canvasMat = paint('plaster', PAL.canvasCream);
  const canvasAltMat = paint('plaster', PAL.canvasOchre);
  const shingleMat = paint('tile', PAL.shingleDark);
  const ironMat = paint('metal', PAL.forgedIron);
  const hayMat = paint('thatch', PAL.hayGold);

  // =========================================================================
  // 1. GROUNDED PACKED-EARTH ROADBED & COBBLESTONE CAMP COURTYARD (bufMinY === 0)
  // =========================================================================
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, earthDarkMat);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 1, D + 1, earthMidMat);
  // Central cobblestone camp courtyard & South wagon-gate road approach
  g.box(28, GRADE + 1, 28, 100, GRADE + 1, 86, cobbleMat);
  g.box(MID_X - 15, GRADE + 1, 84, MID_X + 15, GRADE + 1, D + 1, cobbleMat);

  // =========================================================================
  // 2. DEFENSIVE RING OF 5 CANVAS-HOOPED COVERED FREIGHT WAGONS
  // =========================================================================
  // 1) North-East Wagon (East of watchtower staircase landing)
  buildCoveredWagon(g, 90, 10, 28, 15, true, oakDarkMat, oakMidMat, crateMat, canvasMat, canvasAltMat, ironMat);
  // 2) East Wagon
  buildCoveredWagon(g, 103, 34, 40, 15, false, oakDarkMat, oakMidMat, crateMat, canvasMat, canvasAltMat, ironMat);
  // 3) West Wagon (South of NW watchtower)
  buildCoveredWagon(g, 10, 42, 38, 15, false, oakDarkMat, oakMidMat, crateMat, canvasMat, canvasAltMat, ironMat);
  // 4) South-West Wagon (flanking South gate West)
  buildCoveredWagon(g, 14, 86, 32, 15, true, oakDarkMat, oakMidMat, crateMat, canvasMat, canvasAltMat, ironMat);
  // 5) South-East Wagon (flanking South gate East)
  buildCoveredWagon(g, 82, 86, 32, 15, true, oakDarkMat, oakMidMat, crateMat, canvasMat, canvasAltMat, ironMat);

  // =========================================================================
  // 3. FORTIFIED SOUTH WAGON-GATE ARCH & BANNERS (x = 48..80, z = 95..97)
  // =========================================================================
  g.box(48, GRADE + 2, 95, 50, GRADE + 41, 97, oakDarkMat); // West gate post
  g.box(78, GRADE + 2, 95, 80, GRADE + 41, 97, oakDarkMat); // East gate post
  // Overhead timber arch lintel beam at gy = 39..41 (well above 2.80m gate clearance)
  g.box(46, GRADE + 39, 95, 82, GRADE + 41, 97, oakDarkMat);
  g.box(47, GRADE + 42, 94, 81, GRADE + 43, 98, shingleMat);
  // Banner cross-arms anchored cleanly into West & East gate posts
  g.box(44, GRADE + 31, 96, 48, GRADE + 32, 98, ironMat);
  g.box(80, GRADE + 31, 96, 84, GRADE + 32, 98, ironMat);

  // =========================================================================
  // 4. NW CORNER TIMBER WATCH-LANTERN PLATFORM & CONTINUOUS 17-STEP STAIRCASE
  // =========================================================================
  // Grounded corner oak posts (x = 10..34, z = 10..34, gy = 2..PLATE)
  for (const px of [10, 32]) {
    for (const pz of [10, 32]) {
      g.box(px, GRADE + 2, pz, px + 2, PLATE, pz + 2, oakDarkMat);
    }
  }
  // Cross-braced lower timber storage shelter under platform
  g.box(12, GRADE + 16, 10, 32, GRADE + 17, 11, oakMidMat);
  g.box(10, GRADE + 16, 12, 11, GRADE + 17, 32, oakMidMat);
  // Lookout deck floor at gy = FLOOR2..FLOOR2+1 (3.40m)
  g.box(10, FLOOR2, 10, 34, FLOOR2 + 1, 34, oakMidMat);
  g.box(10, FLOOR2 + 1, 10, 34, FLOOR2 + 1, 34, oakLightMat);
  // Lookout timber balustrade on North, West & South sides (East open at z = 13..24 for stairs)
  g.box(10, FLOOR2 + 2, 10, 34, FLOOR2 + 9, 11, oakDarkMat);
  g.box(10, FLOOR2 + 2, 10, 11, FLOOR2 + 9, 34, oakDarkMat);
  g.box(10, FLOOR2 + 2, 33, 34, FLOOR2 + 9, 34, oakDarkMat);
  g.box(33, FLOOR2 + 2, 25, 34, FLOOR2 + 9, 34, oakDarkMat);
  // Pitched dark-shingle watchtower hip roof (gy = PLATE..PLATE+12)
  for (let ry = 0; ry <= 12; ry += 1) {
    const gy = PLATE + ry;
    const x0 = 8 + ry;
    const x1 = 36 - ry;
    const z0 = 8 + ry;
    const z1 = 36 - ry;
    if (x0 > x1 || z0 > z1) break;
    g.box(x0, gy, z0, x1, gy, z0 + 1, shingleMat);
    g.box(x0, gy, z1 - 1, x1, gy, z1, shingleMat);
    g.box(x0, gy, z0, x0 + 1, gy, z1, shingleMat);
    g.box(x1 - 1, gy, z0, x1, gy, z1, shingleMat);
    if (ry >= 10) g.box(x0, gy, z0, x1, gy, z1, shingleMat);
  }
  // Tall banner mast rising from NW watchtower corner (x = 11..12, z = 11..12, gy = 60..84)
  g.box(11, PLATE, 11, 12, 84, 12, oakDarkMat);
  g.box(11, 85, 11, 12, 86, 12, ironMat);

  // Watchtower deck warm lantern on grounded corner post (x = 32..33, z = 32..33, gy = 44..49)
  g.box(32, FLOOR2 + 10, 32, 33, FLOOR2 + 11, 33, ironMat);
  g.box(32, FLOOR2 + 12, 32, 33, FLOOR2 + 13, 33, PAL.lanternGlow, 'emissive_lamp');
  g.box(32, FLOOR2 + 14, 32, 33, FLOOR2 + 14, 33, ironMat);

  // Continuous 17-Step Walkable Oak Staircase ascending East-to-West onto NW Watchtower Deck
  // Spans x = 35..85, z = 13..24 (width = 1.20m, rise = 0.20m, tread = 0.30m)
  for (let i = 0; i < 17; i += 1) {
    const sx1 = 85 - i * 3;
    const sx0 = sx1 - 2;
    const topY = GRADE + 3 + i * 2; // i=0 -> gy=3, i=16 -> gy=35 (flush with FLOOR2+1 at x=34)
    g.box(sx0, GRADE + 1, 13, sx1, topY, 24, oakMidMat);
    g.box(sx0, topY, 13, sx1, topY, 24, oakLightMat);
    // Solid South outer timber stringer rail grounded to courtyard floor
    g.box(sx0, GRADE + 1, 25, sx1, topY + 2, 25, oakDarkMat);
  }

  // =========================================================================
  // 5. CENTRAL STONE-RINGED CAMPFIRE, IRON TRIPOD CAULDRON & LOG BENCHES
  // =========================================================================
  // Circular-stepped dry-stone campfire ring (radius 6)
  g.box(HEARTH_CX - 6, GRADE + 2, HEARTH_CZ - 6, HEARTH_CX + 6, GRADE + 5, HEARTH_CZ + 6, stoneLightMat);
  g.clearBox(HEARTH_CX - 4, GRADE + 2, HEARTH_CZ - 4, HEARTH_CX + 4, GRADE + 6, HEARTH_CZ + 4);
  // Charred firewood & glowing nocturnal campfire embers
  g.box(HEARTH_CX - 3, GRADE + 2, HEARTH_CZ - 3, HEARTH_CX + 3, GRADE + 3, HEARTH_CZ + 3, oakDarkMat);
  g.box(HEARTH_CX - 2, GRADE + 3, HEARTH_CZ - 2, HEARTH_CX + 2, GRADE + 5, HEARTH_CZ + 2, PAL.emberGlow, 'emissive_lamp');
  // Grounded forged-iron tripod frame & iron soup cauldron connected cleanly to crossbar
  g.box(HEARTH_CX - 5, GRADE + 2, HEARTH_CZ, HEARTH_CX - 4, GRADE + 16, HEARTH_CZ + 1, ironMat);
  g.box(HEARTH_CX + 4, GRADE + 2, HEARTH_CZ, HEARTH_CX + 5, GRADE + 16, HEARTH_CZ + 1, ironMat);
  g.box(HEARTH_CX - 5, GRADE + 16, HEARTH_CZ, HEARTH_CX + 5, GRADE + 17, HEARTH_CZ + 1, ironMat);
  g.box(HEARTH_CX, GRADE + 11, HEARTH_CZ, HEARTH_CX + 1, GRADE + 16, HEARTH_CZ + 1, ironMat); // Vertical hanger hook
  g.box(HEARTH_CX - 2, GRADE + 8, HEARTH_CZ - 2, HEARTH_CX + 2, GRADE + 11, HEARTH_CZ + 2, ironMat); // Soup cauldron

  // Four hewn-log seating benches around campfire
  g.box(HEARTH_CX - 8, GRADE + 2, HEARTH_CZ - 13, HEARTH_CX + 8, GRADE + 5, HEARTH_CZ - 10, oakMidMat);
  g.box(HEARTH_CX - 8, GRADE + 2, HEARTH_CZ + 10, HEARTH_CX + 8, GRADE + 5, HEARTH_CZ + 13, oakMidMat);
  g.box(HEARTH_CX - 13, GRADE + 2, HEARTH_CZ - 6, HEARTH_CX - 10, GRADE + 5, HEARTH_CZ + 6, oakMidMat);

  // =========================================================================
  // 6. EAST HORSE HITCHING RAIL, DRY-CARVED WATERING TROUGH & WEST CARGO RACK
  // =========================================================================
  // Timber horse hitching rail & golden hay bales (x = 83..95, z = 42..50)
  g.box(83, GRADE + 2, 42, 84, GRADE + 11, 43, oakDarkMat);
  g.box(94, GRADE + 2, 42, 95, GRADE + 11, 43, oakDarkMat);
  g.box(82, GRADE + 9, 42, 96, GRADE + 10, 43, oakLightMat);
  g.box(84, GRADE + 2, 45, 93, GRADE + 7, 51, hayMat);

  // Dry-carved granite horse watering trough (zero baked water voxels)
  g.box(TROUGH.x0, GRADE + 2, TROUGH.z0, TROUGH.x1, TROUGH.rimY, TROUGH.z1, stoneLightMat);
  g.clearBox(TROUGH.x0 + 2, TROUGH.floorY + 1, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.rimY + 2, TROUGH.z1 - 2);
  g.box(TROUGH.x0 + 2, TROUGH.floorY, TROUGH.z0 + 2, TROUGH.x1 - 2, TROUGH.floorY, TROUGH.z1 - 2, stoneDarkMat);

  // West supply cargo crates & quartermaster tally crate desk (x = 32..40, z = 46..66)
  g.box(32, GRADE + 2, 52, 40, GRADE + 9, 60, crateMat);
  g.box(33, GRADE + 10, 53, 38, GRADE + 10, 58, canvasMat); // Trade manifest ledger
  g.box(32, GRADE + 2, 62, 39, GRADE + 8, 68, oakMidMat);
  g.box(32, GRADE + 2, 43, 39, GRADE + 8, 49, oakMidMat);

  // Secondary grounded camp-corner lantern posts
  buildLanternPost(g, 97, 81, 22, oakDarkMat, ironMat); // SE camp corner
  buildLanternPost(g, 31, 81, 22, oakDarkMat, ironMat); // SW camp corner
  buildLanternPost(g, 96, 30, 22, oakDarkMat, ironMat); // NE camp corner

  // =========================================================================
  // 7. FINAL SOUTH WAGON-GATE CLEARANCE PASS (GUARANTEED UNOBSTRUCTED)
  // =========================================================================
  g.clearBox(MID_X - 14, GRADE + 2, 86, MID_X + 14, GRADE + 2 + DOOR_H - 1, D + 2);

  return g;
}

const glassPanes = Object.freeze([]);

// Twin South gate banners (`pin: 'top'`) below gate cross-arms + NW watchtower mast pennant (`pin: 'left'`)
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(46), toLocalY(GRADE + 23.5), toLocalZ(97.5)]),
    size: Object.freeze([0.52, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.09,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(82), toLocalY(GRADE + 23.5), toLocalZ(97.5)]),
    size: Object.freeze([0.52, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerOchre,
    amplitude: 0.09,
    phase: 1.4,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(16.5), toLocalY(81), toLocalZ(11.5)]),
    size: Object.freeze([1.0, 0.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'left',
    tint: PAL.bannerCrimson,
    amplitude: 0.12,
    phase: 2.6,
  }),
]);

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const lanternGrid = buildGateLanternGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(lanternGrid, LANTERN_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Build & attach the real separable `caravan_gate_lantern` child mesh with real buffers
  const lanternHandle = buildCraftAssetHandle(LANTERN_NODE, lanternGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = LANTERN_CENTER_WORLD;
  for (const buf of lanternHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const lanternGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: LANTERN_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: lanternHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: LANTERN_NODE,
      pivotLocal: LANTERN_PIVOT_WORLD,
      bounds: lanternHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(lanternGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(name) {
        if (this.name === name) return this;
        for (const ch of this.children ?? []) {
          if (ch?.name === name) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(name);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  handle.waterLayout = waterLayout;
  return handle;
}
