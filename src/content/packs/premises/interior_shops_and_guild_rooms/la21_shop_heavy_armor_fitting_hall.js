/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la21_shop_heavy_armor_fitting_hall.js
 * Unified Single Gold Version (Batch L2-Arch #25) — Capital Armored Outfitter Shop:
 * `c8_shop_heavy_armor_fitting_hall` (Heavy Armor Fitting Hall / 重甲试穿厅与甲胄工坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`,
 *   `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent Copperanvil granite, lime-plaster, dark-oak timber & weathered-slate
 *   surface craft (`plane: 'xy'|'zy'|'xz'`): grounded 1.00m granite foundation skirt (`minY = -1.0m`),
 *   iron-banded vaulted portal with open studded oak double doors, twin projecting iron-framed
 *   showcase bay windows displaying standing steel & gilded-bronze full-plate armor mannequins,
 *   4-way jettied 2F half-timber gallery on carved oak corbels, East delivery porch & 2F armorer
 *   inspection balcony, West battered granite & red-brick repair-forge chimney with continuous
 *   hollow smoke flue straight to open crown, stepped slate gable roof with twin front & rear
 *   dormers, 1F fitting dais + standing bronze mirror, and walkable 2F knight plate gallery.
 * - Separable compact `VoxelCraftGrid` kinetic shop signboard (`armory_helm_shield_sign`,
 *   `mode: 'oscillate'`) mounted on cantilevered Front-West wrought-iron bracket with zero double offset.
 * - 100% dry closed-shell granite quenching trough (`fluidContainers`, `closedShell: true`,
 *   `initialMass: 0`, `0` static water voxels, `0` `waterFeatures`).
 * - Zero occluded glass panes (`0/22`): full aperture clearance `>= 3` vox past inner wall face
 *   and dormer rear roof slopes, flush outer iron mullions (`d = 0..1`), `glassPanes` seated
 *   cleanly in empty air (`d = -2.5`), showcase bay panes cleanly framing mannequins.
 * - Zero floating/dropped/shifted cloth (`0/4`, `0.00 vox` pin gap): 4 crimson & cream Armorers'
 *   Guild banners mounted strictly onto solid 2F corner piers via forged-iron crossbars + brass
 *   collars (`t = -0.4, 0, +0.4`).
 * - Reconciled 9-socket union (`la21 + p3b`), `furnishingMeta.storageProfile.slots = 16` matching
 *   `armory_plate_vault` storage port, `roomKit` deterministic consumer, and frozen 10-field
 *   pure-data `frontageSpec` exposed on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_shop_heavy_armor_fitting_hall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.00m solid granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'armory_helm_shield_sign';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 168;

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 32;
const PLAN_D = 132;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 82

const FLOOR1_Y = 17; // top surface at y=18 -> +0.125m (even voxel layer for LOD0/LOD1 parity)
const FLOOR2_Y = 71; // top surface at y=72 -> +3.50m (even voxel layer for LOD0/LOD1 parity)
const PLATE_Y = 118; // +6.375m
const RIDGE_Y = 154; // +8.625m
const CHIMNEY_TOP_Y = 180; // +10.25m

const CHIM = Object.freeze({
  cx: 28,
  cz: 82,
  flueHalf: 3,
});

const QUENCH = Object.freeze({
  x0: 46,
  x1: 58,
  z0: 96,
  z1: 108,
  floorY: 19,
  rimY: 25,
});

const PAL = Object.freeze({
  plinthA: 0x454a54,
  plinthB: 0x333740,
  plinthTrim: 0x737a88,
  cobbleA: 0x80848f,
  cobbleB: 0x60646d,
  wallPrimary: 0xd1cdc4,
  wallSecondary: 0xb1ada4,
  wallQuoin: 0x747b89,
  timberDark: 0x583c27,
  timberLight: 0x7c573a,
  roofMain: 0x3d4452,
  roofAlt: 0x2e3440,
  roofWeather: 0x535c6d,
  roofRidge: 0x737a88,
  chimneyBrick: 0x7c4a3d,
  chimneyBrickAlt: 0x62392e,
  shutterHex: 0x3b424f,
  awningA: 0x8f342b,
  awningB: 0xdcd7ca,
  steelPlate: 0xbecad8,
  steelDark: 0x5a6473,
  metalIron: 0x353b45,
  metalBronze: 0xc89d4e,
  metalBrass: 0xdcb45c,
  windowGlow: 0xffab42,
  hearthGlow: 0xff6422,
});

const r4 = (n) => Number(n.toFixed(4));
const toGridLocalX = (gx) => r4((gx - DIM_X * 0.5) * VS);
const toGridLocalY = (gy) => r4((gy - GRADE) * VS);
const toGridLocalZ = (gz) => r4((gz - DIM_Z * 0.5) * VS);

const waterBasinDescriptor = Object.freeze({
  id: 'armory_forge_quenching_trough',
  bakedWaterVoxels: false,
  minX: toGridLocalX(QUENCH.x0 + 2),
  maxX: toGridLocalX(QUENCH.x1 - 1),
  minZ: toGridLocalZ(QUENCH.z0 + 2),
  maxZ: toGridLocalZ(QUENCH.z1 - 1),
  floorY: toGridLocalY(QUENCH.floorY),
  rimY: toGridLocalY(QUENCH.rimY),
  suggestedWaterSurfaceY: toGridLocalY(QUENCH.rimY - 1),
  inlet: Object.freeze({
    x: toGridLocalX(QUENCH.x0 + 2),
    y: toGridLocalY(QUENCH.rimY),
    z: toGridLocalZ(Math.floor((QUENCH.z0 + QUENCH.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toGridLocalX(QUENCH.x1 - 2),
    y: toGridLocalY(QUENCH.floorY + 1),
    z: toGridLocalZ(Math.floor((QUENCH.z0 + QUENCH.z1) / 2)),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: waterBasinDescriptor.id,
    kind: 'quenching_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 220,
    spillRimY: waterBasinDescriptor.rimY,
    allowedKinds: Object.freeze(['water']),
    minX: waterBasinDescriptor.minX,
    maxX: waterBasinDescriptor.maxX,
    minZ: waterBasinDescriptor.minZ,
    maxZ: waterBasinDescriptor.maxZ,
    floorY: waterBasinDescriptor.floorY,
    rimY: waterBasinDescriptor.rimY,
    suggestedWaterSurfaceY: waterBasinDescriptor.suggestedWaterSurfaceY,
    inlet: waterBasinDescriptor.inlet,
    outlet: waterBasinDescriptor.outlet,
    ports: Object.freeze([
      Object.freeze({
        id: 'armory_forge_quenching_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toGridLocalX((QUENCH.x0 + QUENCH.x1) * 0.5),
          y: waterBasinDescriptor.rimY,
          z: toGridLocalZ((QUENCH.z0 + QUENCH.z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.32,
      }),
    ]),
  }),
]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.3125,
  depthM: 8.1875,
  storeyHeightsM: Object.freeze([3.375, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'recessed_armor_showcase_bays_and_vaulted_portal_facade',
      planeCoordM: 4.0938,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'granite_buttress_and_jettied_oak_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'workshop_service_arch_and_balcony_facade',
      planeCoordM: -4.0938,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'granite_buttress_and_jettied_oak_timber',
    }),
    Object.freeze({
      side: 'left',
      kind: 'battered_repair_forge_chimney_west_gable',
      planeCoordM: -5.6563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.1875,
      flushFace: false,
      cornerType: 'granite_buttress_and_crow_step_gable',
    }),
    Object.freeze({
      side: 'right',
      kind: 'delivery_porch_and_inspection_balcony_east_gable',
      planeCoordM: 5.6563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.1875,
      flushFace: false,
      cornerType: 'granite_buttress_and_crow_step_gable',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_armory_entry',
      portId: 'armory_main_door',
      role: 'vaulted_armor_fitting_main_portal',
      at: Object.freeze([0, 0.125, 2.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.375,
      thresholdY: 0.125,
    }),
    Object.freeze({
      socketId: 'armory_south_main_portal_socket',
      portId: 'armory_south_main_portal',
      role: 'vaulted_armor_fitting_legacy_portal',
      at: Object.freeze([0, 0.125, 3.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.375,
      thresholdY: 0.125,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_heavy_armor_fitting_hall',
      minX: -5.6563,
      maxX: 5.6563,
      minZ: -4.0938,
      maxZ: 4.0938,
      baseY: ORIGIN_Y,
      topY: 0.125,
      profile: 'dark_granite_flagstone_foundation_skirt',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'armory_granite_plinth_and_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_granite_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, 3.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'armory_jettied_half_timber_gallery',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dawncrest_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.5, 6.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_armory_helm_shield_sign',
      kind: 'hanging_shop_sign',
      at: Object.freeze([-1.625, 4.5, 3.8125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 3.625,
    }),
    Object.freeze({
      id: 'fix_armory_portal_lantern_w',
      kind: 'forged_iron_wall_lantern',
      at: Object.freeze([-1.375, 1.625, 3.3125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.625,
    }),
    Object.freeze({
      id: 'fix_armory_portal_lantern_e',
      kind: 'forged_iron_wall_lantern',
      at: Object.freeze([1.375, 1.625, 3.3125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.625,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '重甲试衣坊',
  nameEn: 'Heavy Armor Fitting Hall',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  category: 'building',
  stories: 2,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  voxelSizeMeters: VS,
  waterBasin: waterBasinDescriptor,
  frontageSpec,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: toGridLocalX(CHIM.cx),
    centerZ: toGridLocalZ(CHIM.cz),
    intakeY: toGridLocalY(24),
    exhaustY: toGridLocalY(CHIMNEY_TOP_Y),
    boreWidthMeters: r4((CHIM.flueHalf * 2 + 1) * VS),
  }),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([r4((FLOOR1_Y + 1 - GRADE) * VS), r4((FLOOR2_Y + 1 - GRADE) * VS)]),
  walkable: true,
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  plan: Object.freeze({
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: PLAN_MID,
    grade: GRADE,
    plate: PLATE_Y,
    minX: toGridLocalX(PLAN_A + 4),
    maxX: toGridLocalX(PLAN_B - 4),
    minZ: toGridLocalZ(PLAN_C + 4),
    maxZ: toGridLocalZ(PLAN_D - 4),
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  fluidContainers,
  rooms: Object.freeze([
    Object.freeze({
      id: 'heavy_armor_fitting_hall_1f',
      name: '一层重甲试穿大厅与修甲锻炉',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y + 1),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'central_armor_fitting_dais_and_bronze_mirror',
        'front_showcase_plate_armor_mannequins',
        'west_cold_forging_repair_hearth_and_anvil',
        'dry_carved_granite_quenching_trough',
        'interior_granite_oak_staircase',
      ]),
    }),
    Object.freeze({
      id: 'knight_armor_display_gallery_2f',
      name: '二层骑士试甲陈列回廊',
      floor: 2,
      floorY: toGridLocalY(FLOOR2_Y + 1),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'standing_plate_armor_stands',
        'master_armorer_rivet_and_strap_desk',
        'east_armorer_inspection_balcony',
        'stairwell_balustrade',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '锻铁骑士头盔与盾徽店招',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-1.625, 4.5, 3.8125]),
    amplitude: 0.14,
    speed: 1.45,
    phase: 0.25,
  }),
]);

function makeOrthoPainter(kind, base, plane, stepU = 4, stepV = 4) {
  const fn = paint(kind, base);
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(z / 4) * 4);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(Math.floor(z / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(x / 4) * 4);
  }
  return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(z / stepV) * stepV, Math.floor(y / 4) * 4);
}

function box(g, x0, x1, y0, y1, z0, z1, col, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (col === 0) {
    g.clearBox(xa, ya, za, xb, yb, zb);
    return;
  }
  g.box(xa, ya, za, xb, yb, zb, col, mat);
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    const ua = Math.min(u0, u1);
    const ub = Math.max(u0, u1);
    const va = Math.min(v0, v1);
    const vb = Math.max(v0, v1);
    const da = Math.min(d0, d1);
    const db = Math.max(d0, d1);
    if (col === 0) {
      const p0 = plane + sign * da;
      const p1 = plane + sign * db;
      if (side) g.clearBox(Math.min(p0, p1), va, ua, Math.max(p0, p1), vb, ub);
      else g.clearBox(ua, va, Math.min(p0, p1), ub, vb, Math.max(p0, p1));
      return;
    }
    raw(ua, va, da, ub, vb, db, col, mat);
  };
}

function createPainters() {
  const plinthAXY = makeOrthoPainter('ashlar', PAL.plinthA, 'xy', 6, 4);
  const plinthBXY = makeOrthoPainter('ashlar', PAL.plinthB, 'xy', 6, 4);
  const plinthTrimXY = makeOrthoPainter('ashlar', PAL.plinthTrim, 'xy', 6, 4);
  const plinthAZY = makeOrthoPainter('ashlar', PAL.plinthA, 'zy', 6, 4);
  const plinthBZY = makeOrthoPainter('ashlar', PAL.plinthB, 'zy', 6, 4);
  const plinthAXZ = makeOrthoPainter('ashlar', PAL.plinthA, 'xz', 6, 6);
  const plinthBXZ = makeOrthoPainter('ashlar', PAL.plinthB, 'xz', 6, 6);
  const cobbleAXZ = makeOrthoPainter('ashlar', PAL.cobbleA, 'xz', 6, 6);
  const cobbleBXZ = makeOrthoPainter('ashlar', PAL.cobbleB, 'xz', 6, 6);

  const wallPrimaryXY = makeOrthoPainter('plaster', PAL.wallPrimary, 'xy', 6, 6);
  const wallPrimaryZY = makeOrthoPainter('plaster', PAL.wallPrimary, 'zy', 6, 6);
  const wallSecXY = makeOrthoPainter('ashlar', PAL.wallSecondary, 'xy', 6, 4);
  const wallSecZY = makeOrthoPainter('ashlar', PAL.wallSecondary, 'zy', 6, 4);
  const wallQuoinXY = makeOrthoPainter('ashlar', PAL.wallQuoin, 'xy', 4, 4);
  const timberDarkXY = makeOrthoPainter('timber', PAL.timberDark, 'xy', 4, 4);
  const timberLightXZ = makeOrthoPainter('timber', PAL.timberLight, 'xz', 4, 6);

  const brickA = makeOrthoPainter('ashlar', PAL.chimneyBrick, 'zy', 4, 3);
  const brickB = makeOrthoPainter('ashlar', PAL.chimneyBrickAlt, 'zy', 4, 3);
  const roofMain = makeOrthoPainter('tile', PAL.roofMain, 'xz', 4, 4);
  const roofAlt = makeOrthoPainter('tile', PAL.roofAlt, 'xz', 4, 4);
  const roofWeather = makeOrthoPainter('tile', PAL.roofWeather, 'xz', 4, 4);

  const graniteToneXZ = (x, y, z) => {
    const course = Math.floor(y / 5);
    const block = Math.floor((x + z + (course % 2) * 4) / 8);
    const h = (course * 29 + block * 17) & 7;
    if (h === 0) return plinthTrimXY(x, y, z);
    if (h < 4) return plinthAXZ(x, y, z);
    return plinthBXZ(x, y, z);
  };
  const graniteToneXY = (x, y, z) => ((Math.floor(x / 8) + Math.floor(y / 5)) & 1 ? plinthAXY(x, y, z) : plinthBXY(x, y, z));
  const graniteToneZY = (x, y, z) => ((Math.floor(z / 8) + Math.floor(y / 5)) & 1 ? plinthAZY(x, y, z) : plinthBZY(x, y, z));
  const brickTone = (x, y, z) => (((Math.floor(y / 3) + Math.floor((x + z) / 6)) & 1) === 0 ? brickA(x, y, z) : brickB(x, y, z));
  const slateTone = (x, y, z) => {
    if (y % 4 === 0) return roofAlt(x, y, z);
    if ((x + z) % 7 === 0) return roofWeather(x, y, z);
    return roofMain(x, y, z);
  };

  return {
    plinthTrimXY,
    cobbleAXZ,
    cobbleBXZ,
    wallPrimaryXY,
    wallPrimaryZY,
    wallSecXY,
    wallSecZY,
    wallQuoinXY,
    timberDarkXY,
    timberLightXZ,
    graniteToneXZ,
    graniteToneXY,
    graniteToneZY,
    brickTone,
    slateTone,
  };
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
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

function buildPlateArmorStand(g, cx, baseY, cz, facingDir = 1, gilded = false) {
  const plateCol = gilded ? PAL.metalBronze : PAL.steelPlate;
  const plateMat = gilded ? MAT_BRASS : MAT_FORGED;
  // Heavy oak pedestal & wooden cross-stand
  box(g, cx - 4, cx + 4, baseY, baseY + 2, cz - 4, cz + 4, PAL.timberDark, MAT_TIMBER);
  box(g, cx - 1, cx + 1, baseY + 3, baseY + 22, cz - 1, cz + 1, PAL.timberLight, MAT_TIMBER);
  // Greaves & armored tassets
  box(g, cx - 3, cx - 1, baseY + 3, baseY + 10, cz - 1, cz + 1, PAL.steelDark, MAT_FORGED);
  box(g, cx + 1, cx + 3, baseY + 3, baseY + 10, cz - 1, cz + 1, PAL.steelDark, MAT_FORGED);
  // Crimson guild tabard skirt
  box(g, cx - 2, cx + 2, baseY + 7, baseY + 12, cz + facingDir * 2, cz + facingDir * 2, PAL.awningA, MAT_FABRIC);
  // Polished steel / gilded cuirass & broad knight pauldrons
  box(g, cx - 4, cx + 4, baseY + 11, baseY + 20, cz - 2, cz + 2, plateCol, plateMat);
  box(g, cx - 6, cx - 4, baseY + 16, baseY + 21, cz - 2, cz + 2, plateCol, plateMat);
  box(g, cx + 4, cx + 6, baseY + 16, baseY + 21, cz - 2, cz + 2, plateCol, plateMat);
  // Bronze gorget trim & knight's great helm with visor slit
  box(g, cx - 3, cx + 3, baseY + 20, baseY + 21, cz - 2, cz + 2, PAL.metalBrass, MAT_BRASS);
  box(g, cx - 2, cx + 2, baseY + 22, baseY + 26, cz - 2, cz + 2, plateCol, plateMat);
  box(g, cx - 1, cx + 1, baseY + 24, baseY + 24, cz + facingDir * 2, cz + facingDir * 2, PAL.metalIron, MAT_IRON);
}

function buildFoundationAndShell(g, M) {
  // 1. Solid dark-granite foundation skirt (y = 0 .. FLOOR1_Y)
  for (let y = 0; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 12; z <= PLAN_D + 16; z += 1) {
      for (let x = PLAN_A - 12; x <= PLAN_B + 16; x += 1) {
        const inMain = (x >= PLAN_A - 3 && x <= PLAN_B + 12 && z >= PLAN_C - 3 && z <= PLAN_D + 9)
          || (x >= PLAN_MID - 20 && x <= PLAN_MID + 20 && z >= PLAN_C - 11 && z <= PLAN_C);
        const inApron = y <= GRADE - 1 && x >= PLAN_A - 8 && x <= PLAN_B + 14 && z >= PLAN_C - 12 && z <= PLAN_D + 15;
        if (!inMain && !inApron) continue;
        const isFlagstone = y === FLOOR1_Y && inMain;
        const col = isFlagstone
          ? ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? M.cobbleAXZ(x, y, z) : M.cobbleBXZ(x, y, z))
          : M.graniteToneXZ(x, y, z);
        g.set(x, y, z, col, isFlagstone ? MAT_ASHLAR : MAT_STONE);
      }
    }
  }

  // Heavy battered granite plinth & chamfered water-table around main armory walls
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_C + 2, M.graniteToneXY, MAT_STONE);
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_D - 2, PLAN_D + 3, M.graniteToneXY, MAT_STONE);
  box(g, PLAN_A - 3, PLAN_A + 2, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, M.graniteToneZY, MAT_STONE);
  box(g, PLAN_B - 2, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, M.graniteToneZY, MAT_STONE);
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_C + 1, M.plinthTrimXY, MAT_ASHLAR);
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_D - 1, PLAN_D + 4, M.plinthTrimXY, MAT_ASHLAR);
  box(g, PLAN_A - 4, PLAN_A + 1, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, M.plinthTrimXY, MAT_ASHLAR);
  box(g, PLAN_B - 1, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, M.plinthTrimXY, MAT_ASHLAR);

  // 2. 1F Granite Ashlar & Iron-Banded Shop Walls (y = GRADE + 16 .. FLOOR2_Y)
  for (let y = GRADE + 16; y <= FLOOR2_Y; y += 1) {
    const isIronBelt = y === FLOOR1_Y + 34 || y === FLOOR2_Y - 1;
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      const isQuoin = x <= PLAN_A + 5 || x >= PLAN_B - 5;
      for (let t = 0; t < 5; t += 1) {
        const outerCol = isIronBelt ? PAL.metalIron : isQuoin ? M.wallQuoinXY(x, y, PLAN_C) : M.wallPrimaryXY(x, y, PLAN_C);
        const outerMat = isIronBelt ? MAT_IRON : MAT_ASHLAR;
        g.set(x, y, PLAN_C + t, t === 0 ? outerCol : M.wallSecXY(x, y, PLAN_C + t), t === 0 ? outerMat : MAT_ASHLAR);
        g.set(x, y, PLAN_D - t, t === 0 ? outerCol : M.wallSecXY(x, y, PLAN_D - t), t === 0 ? outerMat : MAT_ASHLAR);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      const isQuoin = z <= PLAN_C + 5 || z >= PLAN_D - 5;
      for (let t = 0; t < 5; t += 1) {
        const outerCol = isIronBelt ? PAL.metalIron : isQuoin ? M.wallQuoinXY(PLAN_A, y, z) : M.wallPrimaryZY(PLAN_A, y, z);
        const outerMat = isIronBelt ? MAT_IRON : MAT_ASHLAR;
        g.set(PLAN_A + t, y, z, t === 0 ? outerCol : M.wallSecZY(PLAN_A + t, y, z), t === 0 ? outerMat : MAT_ASHLAR);
        g.set(PLAN_B - t, y, z, t === 0 ? outerCol : M.wallSecZY(PLAN_B - t, y, z), t === 0 ? outerMat : MAT_ASHLAR);
      }
    }
  }

  // 3. 4-Way Jettied 2F Gallery Deck & Carved Oak Corbels
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberDark, MAT_TIMBER);
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 4 === 0 ? PAL.timberDark : M.timberLightXZ(x, FLOOR2_Y, z), MAT_TIMBER);
    }
  }
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, x - 1, x + 1, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, zBase, zBase + side * proj, PAL.timberDark, MAT_TIMBER);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, xBase, xBase + side * proj, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, z - 1, z + 1, PAL.timberDark, MAT_TIMBER);
      }
    }
  }

  // 2F Half-Timber & Iron-Braced Knight Gallery Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 23 || y === FLOOR2_Y + 24 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 18) <= 1 || x <= jA + 3 || x >= jB - 3;
      const isBrace = y > FLOOR2_Y + 24 && y < PLATE_Y - 2 && Math.abs(((x - jA) % 18) - Math.floor((y - FLOOR2_Y - 24) * 0.7)) <= 1;
      const isTim = isRail || isPost || isBrace;
      for (let t = 0; t < 4; t += 1) {
        const cOuter = isTim ? M.timberDarkXY(x, y, jC) : M.wallPrimaryXY(x, y, jC);
        const mOuter = isTim ? MAT_TIMBER : MAT_PLASTER;
        g.set(x, y, jC + t, t === 0 ? cOuter : PAL.wallSecondary, t === 0 ? mOuter : MAT_PLASTER);
        g.set(x, y, jD - t, t === 0 ? cOuter : PAL.wallSecondary, t === 0 ? mOuter : MAT_PLASTER);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const isBrace = y > FLOOR2_Y + 24 && y < PLATE_Y - 2 && Math.abs(((z - jC) % 16) - Math.floor((y - FLOOR2_Y - 24) * 0.7)) <= 1;
      const isTim = isRail || isPost || isBrace;
      for (let t = 0; t < 4; t += 1) {
        const cOuter = isTim ? PAL.timberDark : M.wallPrimaryZY(jA, y, z);
        const mOuter = isTim ? MAT_TIMBER : MAT_PLASTER;
        g.set(jA + t, y, z, t === 0 ? cOuter : PAL.wallSecondary, t === 0 ? mOuter : MAT_PLASTER);
        g.set(jB - t, y, z, t === 0 ? cOuter : PAL.wallSecondary, t === 0 ? mOuter : MAT_PLASTER);
      }
    }
  }

  // Clear interior air volumes
  clearBox(g, PLAN_A + 5, PLAN_B - 5, FLOOR1_Y + 1, FLOOR2_Y - 4, PLAN_C + 5, PLAN_D - 5);
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // Heavy oak ceiling beams on 1F (stop clear of NE stairwell opening x = 148..172)
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 22) {
    const xEnd = (z >= 44 && z <= 116) ? 144 : PLAN_B - 5;
    box(g, PLAN_A + 5, xEnd, FLOOR2_Y - 5, FLOOR2_Y - 3, z - 1, z + 1, PAL.timberDark, MAT_TIMBER);
  }

  // East (+X) Delivery Porch & 2F Armorer Inspection Balcony
  const ex1 = PLAN_B + 12;
  box(g, PLAN_B + 1, ex1, FLOOR2_Y - 2, FLOOR2_Y, 54, 110, PAL.timberDark, MAT_TIMBER);
  for (const pz of [56, 82, 108]) {
    box(g, ex1 - 2, ex1, FLOOR1_Y + 1, FLOOR2_Y - 2, pz - 2, pz + 2, PAL.timberDark, MAT_TIMBER);
    box(g, ex1 - 3, ex1 + 1, FLOOR1_Y + 1, FLOOR1_Y + 6, pz - 3, pz + 3, PAL.plinthTrim, MAT_ASHLAR);
    box(g, ex1 - 2, ex1, FLOOR2_Y + 14, PLATE_Y - 8, pz - 1, pz + 1, PAL.timberDark, MAT_TIMBER);
  }
  for (let bz = 56; bz <= 108; bz += 4) {
    box(g, ex1 - 1, ex1, FLOOR2_Y + 2, FLOOR2_Y + 12, bz, bz + 1, PAL.timberLight, MAT_TIMBER);
  }
  box(g, ex1 - 2, ex1, FLOOR2_Y + 12, FLOOR2_Y + 14, 54, 110, PAL.timberDark, MAT_TIMBER);
  for (let step = 0; step <= 13; step += 1) {
    const ry = PLATE_Y - 2 - Math.floor(step * 0.6);
    box(g, jB + step, jB + step, ry, ry + 1, 51, 113, M.slateTone(jB + step, ry, 82), MAT_TILE);
  }
  // Iron-banded armor supply crates under East delivery porch
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 1, FLOOR1_Y + 9, 64, 74, PAL.timberLight, MAT_TIMBER);
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 4, FLOOR1_Y + 5, 64, 74, PAL.metalIron, MAT_IRON);
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 1, FLOOR1_Y + 8, 90, 100, PAL.timberLight, MAT_TIMBER);
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 4, FLOOR1_Y + 5, 90, 100, PAL.metalIron, MAT_IRON);
}

function buildWestForgeChimneyWithHollowFlue(g, M) {
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  for (let y = 0; y <= 66; y += 1) {
    const halfX = y < 32 ? 11 : y < 52 ? 10 : 9;
    const halfZ = y < 32 ? 13 : y < 52 ? 11 : 10;
    const isStepCap = y === 32 || y === 52 || y === 66;
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        g.set(x, y, z, isStepCap ? PAL.plinthTrim : M.graniteToneZY(x, y, z), isStepCap ? MAT_ASHLAR : MAT_STONE);
      }
    }
  }
  for (let y = 67; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < 120 ? 8 : y < 172 ? 7 : 8;
    const isBand = y === 94 || y === 126 || y === 156;
    const isCrown = y >= CHIMNEY_TOP_Y - 3;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const onOuter = Math.abs(x - cx) === half || Math.abs(z - cz) === half;
        if (isBand && onOuter) {
          g.set(x, y, z, PAL.metalIron, MAT_IRON);
        } else if (isCrown && onOuter) {
          g.set(x, y, z, y === CHIMNEY_TOP_Y ? PAL.metalIron : PAL.plinthTrim, y === CHIMNEY_TOP_Y ? MAT_IRON : MAT_ASHLAR);
        } else {
          g.set(x, y, z, M.brickTone(x, y, z), MAT_ASHLAR);
        }
      }
    }
  }
  // TRUE CONTINUOUS UNOBSTRUCTED HOLLOW SMOKE FLUE straight out open crown
  clearBox(g, cx - CHIM.flueHalf, cx + CHIM.flueHalf, 24, CHIMNEY_TOP_Y + 2, cz - CHIM.flueHalf, cz + CHIM.flueHalf);
  // 1F Repair Forge Hearth Opening into interior
  clearBox(g, cx + 2, PLAN_A + 8, FLOOR1_Y + 2, FLOOR1_Y + 22, cz - 7, cz + 7);
  box(g, cx - 2, cx + 5, FLOOR1_Y + 2, FLOOR1_Y + 5, cz - 4, cz + 4, PAL.hearthGlow, MAT_LAMP);
  box(g, PLAN_A + 4, PLAN_A + 10, FLOOR1_Y + 22, FLOOR1_Y + 25, cz - 10, cz + 10, PAL.metalIron, MAT_IRON);
}

function buildSteppedSlateRoofAndDormers(g, M, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const eaveA = jA - 6;
  const eaveB = jB + 6;
  const eaveC = jC - 7;
  const eaveD = jD + 7;

  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    for (let x = eaveA; x <= eaveB; x += 1) {
      if (x >= CHIM.cx - 9 && x <= CHIM.cx + 9 && z >= CHIM.cz - 9 && z <= CHIM.cz + 9) continue;
      for (let t = 0; t < 3; t += 1) {
        const y = roofY - t;
        g.set(x, y, z, t === 0 ? M.slateTone(x, y, z) : PAL.timberDark, t === 0 ? MAT_TILE : MAT_TIMBER);
      }
    }
    if (z >= jC && z <= jD) {
      const stepY = Math.floor((roofY + 4) / 6) * 6;
      for (let y = PLATE_Y + 1; y <= stepY; y += 1) {
        const isCap = y >= stepY - 1;
        const col = isCap ? PAL.plinthTrim : (y < roofY - 1 ? M.wallPrimaryZY(jA, y, z) : PAL.plinthA);
        const mat = isCap ? MAT_ASHLAR : (y < roofY - 1 ? MAT_PLASTER : MAT_STONE);
        for (let t = 0; t < 3; t += 1) {
          g.set(jA + t, y, z, col, mat);
          g.set(jB - t, y, z, col, mat);
        }
      }
    }
  }
  box(g, eaveA - 1, eaveB + 1, RIDGE_Y, RIDGE_Y + 2, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.roofRidge, MAT_ASHLAR);
  for (const fx of [eaveA, eaveB]) {
    box(g, fx - 1, fx + 1, RIDGE_Y + 3, RIDGE_Y + 9, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalIron, MAT_IRON);
    box(g, fx, fx, RIDGE_Y + 9, RIDGE_Y + 11, PLAN_ZMID, PLAN_ZMID, PAL.metalBrass, MAT_BRASS);
  }

  // Twin Front & Twin Rear Pitched Slate Dormers (cleared >= 3 vox past rear slope!)
  for (const side of [-1, 1]) {
    const faceZ = side > 0 ? jD - 2 : jC + 2;
    const innerZ = side > 0 ? jD - 20 : jC + 20;
    for (const dx of [PLAN_MID - 32, PLAN_MID + 32]) {
      const yBase = PLATE_Y + 4;
      const yTop = PLATE_Y + 20;
      box(g, dx - 9, dx + 9, yBase, yTop, Math.min(faceZ, innerZ), Math.max(faceZ, innerZ), M.wallPrimaryXY, MAT_PLASTER);
      // Clear full dormer interior past rear roof intersection so glass is 100% unoccluded
      clearBox(g, dx - 5, dx + 5, yBase + 3, yTop - 3, Math.min(faceZ + side * 2, innerZ), Math.max(faceZ + side * 2, innerZ));
      // Flush outer iron cross-mullion at faceZ (glass sits at faceZ - side * 2.5)
      box(g, dx, dx, yBase + 3, yTop - 3, faceZ, faceZ + side, PAL.metalIron, MAT_IRON);
      const midDormY = Math.floor((yBase + yTop) * 0.5);
      box(g, dx - 5, dx + 5, midDormY, midDormY, faceZ, faceZ + side, PAL.metalIron, MAT_IRON);
      for (let rx = -11; rx <= 11; rx += 1) {
        const dy = yTop + 8 - Math.round(Math.abs(rx) * 0.65);
        box(g, dx + rx, dx + rx, dy, dy + 1, Math.min(faceZ + side * 3, innerZ), Math.max(faceZ + side * 3, innerZ), PAL.roofMain, MAT_TILE);
      }
      glassRaw.push({
        gx: dx + 0.5,
        gy: (yBase + yTop + 1) * 0.5,
        gz: faceZ - side * 2.5,
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        size: [r4(9 * VS), r4(9 * VS)],
        tint: 0xffc870,
      });
    }
  }
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, dOut) {
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  stamp(uCenter - halfW - 1, rodY, dOut, uCenter + halfW + 1, rodY + 1, dOut + 1, PAL.metalIron, MAT_IRON);
  stamp(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, dOut, PAL.metalIron, MAT_IRON);
  stamp(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, dOut, PAL.metalIron, MAT_IRON);
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + t * (halfW * 2));
    stamp(cu, rodY, dOut, cu, rodY + 1, dOut + 1, PAL.metalBrass, MAT_BRASS);
  }
}

function buildFrontPortalShowcaseAndSign(g, M, glassRaw, clothRaw) {
  // 1. Front (+Z) Iron-Banded Vaulted Granite Portal (2.00m clear width, full 2.375m clear height above floor slab)
  clearBox(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 38, PLAN_D - 8, PLAN_D + 5);
  for (let dx = -16; dx <= 16; dx += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.5);
    clearBox(g, PLAN_MID + dx, PLAN_MID + dx, FLOOR1_Y + 38, FLOOR1_Y + 38 + ah, PLAN_D - 8, PLAN_D + 5);
  }
  const frontStone = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  steppedPier(frontStone, { center: PLAN_MID - 20, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(frontStone, { center: PLAN_MID + 20, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  archRing(frontStone, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 38,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: PAL.plinthTrim,
    joint: PAL.metalIron,
    key: PAL.metalBrass,
  });

  // Iron-studded open oak double doors folded flat against flanking facade piers (keeps portal wide open & framed)
  box(g, PLAN_MID - 24, PLAN_MID - 17, FLOOR1_Y + 2, FLOOR1_Y + 30, PLAN_D + 1, PLAN_D + 3, PAL.timberDark, MAT_TIMBER);
  box(g, PLAN_MID + 17, PLAN_MID + 24, FLOOR1_Y + 2, FLOOR1_Y + 30, PLAN_D + 1, PLAN_D + 3, PAL.timberDark, MAT_TIMBER);
  for (const hy of [FLOOR1_Y + 8, FLOOR1_Y + 18, FLOOR1_Y + 26]) {
    box(g, PLAN_MID - 24, PLAN_MID - 17, hy, hy + 1, PLAN_D + 2, PLAN_D + 4, PAL.metalIron, MAT_IRON);
    box(g, PLAN_MID + 17, PLAN_MID + 24, hy, hy + 1, PLAN_D + 2, PLAN_D + 4, PAL.metalIron, MAT_IRON);
  }

  // 2. Twin Projecting Iron-Framed Plate-Armor Showcase Bay Windows (`x = 62` & `x = 154`)
  for (const [sx, gilded] of [[62, false], [154, true]]) {
    box(g, sx - 13, sx + 13, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_D, PLAN_D + 8, M.graniteToneXY, MAT_STONE);
    box(g, sx - 14, sx + 14, FLOOR1_Y + 10, FLOOR1_Y + 11, PLAN_D, PLAN_D + 9, PAL.plinthTrim, MAT_ASHLAR);
    clearBox(g, sx - 11, sx + 11, FLOOR1_Y + 12, FLOOR1_Y + 42, PLAN_D - 6, PLAN_D + 7);
    box(g, sx - 13, sx - 11, FLOOR1_Y + 12, FLOOR1_Y + 44, PLAN_D + 6, PLAN_D + 8, PAL.metalIron, MAT_IRON);
    box(g, sx + 11, sx + 13, FLOOR1_Y + 12, FLOOR1_Y + 44, PLAN_D + 6, PLAN_D + 8, PAL.metalIron, MAT_IRON);
    box(g, sx - 13, sx + 13, FLOOR1_Y + 42, FLOOR1_Y + 44, PLAN_D, PLAN_D + 9, PAL.metalIron, MAT_IRON);
    for (let step = 0; step < 9; step += 1) {
      box(g, sx - 14, sx + 14, FLOOR1_Y + 48 - Math.floor(step * 0.5), FLOOR1_Y + 49 - Math.floor(step * 0.5), PLAN_D + step, PLAN_D + step, PAL.roofMain, MAT_TILE);
    }
    // Standing full-plate knight armor mannequin displayed cleanly behind bay glazing
    buildPlateArmorStand(g, sx, FLOOR1_Y + 12, PLAN_D + 2, 1, gilded);
    glassRaw.push({
      gx: sx + 0.5,
      gy: FLOOR1_Y + 27,
      gz: PLAN_D + 7.2,
      rot: [0, 0, 0],
      size: [r4(20 * VS), r4(28 * VS)],
      tint: 0xdcebf7,
    });
  }

  // 3. Cantilevered Wrought-Iron Sign Bracket (Front-West 2F, holds kinetic `armory_helm_shield_sign`)
  const signX = PLAN_MID - 24;
  const signY = FLOOR2_Y + 18;
  box(g, signX - 1, signX + 1, signY, signY + 2, PLAN_D + 4, PLAN_D + 16, PAL.metalIron, MAT_IRON);
  box(g, signX, signX, signY + 2, signY + 5, PLAN_D + 4, PLAN_D + 7, PAL.metalIron, MAT_IRON);
  box(g, signX - 1, signX + 1, signY - 1, signY + 2, PLAN_D + 13, PLAN_D + 15, PAL.metalBrass, MAT_BRASS);

  // Warm bronze entrance lanterns
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 26, FLOOR1_Y + 28, PLAN_D + 2, PLAN_D + 6, PAL.metalIron, MAT_IRON);
    box(g, lx - 1, lx + 1, FLOOR1_Y + 21, FLOOR1_Y + 25, PLAN_D + 4, PLAN_D + 6, PAL.windowGlow, MAT_LAMP);
    box(g, lx - 1, lx + 1, FLOOR1_Y + 20, FLOOR1_Y + 20, PLAN_D + 4, PLAN_D + 6, PAL.metalBrass, MAT_BRASS);
  }

  // 4. 4 Anchored Armorers' Guild Banners on Solid 2F Corner Piers (0 dropped, 0 shifted, 0 floating!)
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const banRodY = PLATE_Y - 8; // 110
  const banH = 1.5; // 24 vox -> gy = 98, bottom y = 86 (strictly above 2F belt & clear of all windows)
  const banW = 0.4375; // 7 vox
  const pierBanners = [
    { face: 'front', plane: jD, u: PLAN_A + 4, rotY: 0, tint: PAL.awningA },
    { face: 'front', plane: jD, u: PLAN_B - 4, rotY: 0, tint: PAL.awningB },
    { face: 'rear', plane: jC, u: PLAN_A + 4, rotY: Math.PI, tint: PAL.awningA },
    { face: 'rear', plane: jC, u: PLAN_B - 4, rotY: Math.PI, tint: PAL.awningB },
  ];
  for (const b of pierBanners) {
    addBannerMount(g, b.face, b.plane, b.u, banRodY, 3, 3);
    const sign = b.face === 'rear' ? -1 : 1;
    clothRaw.push({
      gx: b.u,
      gy: banRodY - (banH * 0.5) / VS,
      gz: b.plane + sign * 3.5,
      rot: [0, b.rotY, 0],
      size: [banW, banH],
      tint: b.tint,
    });
  }
}

function carveIronWindow(g, face, plane, center, sillY, wHalf, h, glassRaw) {
  const topY = sillY + h;
  const side = face === 'left' || face === 'right';
  const dir = face === 'front' || face === 'right' ? 1 : -1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);

  // 1. Clear full aperture >= 3 vox past inner wall face (0/22 occluded!)
  const p0 = plane - dir * 7;
  const p1 = plane + dir * 2;
  if (side) {
    clearBox(g, Math.min(p0, p1), Math.max(p0, p1), sillY, topY, center - wHalf, center + wHalf);
  } else {
    clearBox(g, center - wHalf, center + wHalf, sillY, topY, Math.min(p0, p1), Math.max(p0, p1));
  }

  // 2. Dressed stone sill & lintel, flush outer iron mullions (d = 0..1), flanking shutters
  stamp(center - wHalf - 2, sillY - 2, -1, center + wHalf + 2, sillY - 1, 2, PAL.plinthTrim, MAT_ASHLAR);
  stamp(center - wHalf - 2, topY + 1, -1, center + wHalf + 2, topY + 2, 2, PAL.plinthTrim, MAT_ASHLAR);
  stamp(center, sillY, 0, center, topY, 1, PAL.metalIron, MAT_IRON);
  stamp(center - wHalf, sillY + Math.floor(h * 0.5), 0, center + wHalf, sillY + Math.floor(h * 0.5), 1, PAL.metalIron, MAT_IRON);
  stamp(center - wHalf - 5, sillY, 1, center - wHalf - 2, topY, 2, PAL.shutterHex, MAT_TIMBER);
  stamp(center + wHalf + 2, sillY, 1, center + wHalf + 5, topY, 2, PAL.shutterHex, MAT_TIMBER);

  const rotY = face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : face === 'left' ? -Math.PI * 0.5 : 0;
  glassRaw.push({
    gx: side ? plane - dir * 2.5 : center + 0.5,
    gy: sillY + h * 0.5 + 0.5,
    gz: side ? center + 0.5 : plane - dir * 2.5,
    rot: [0, rotY, 0],
    size: [r4((wHalf * 2 - 1) * VS), r4((h - 1) * VS)],
    tint: 0xffd080,
  });
}

function buildFourFacadeRelief(g, M, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const px of [PLAN_MID - 16, PLAN_MID + 16]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  // Rear (-Z) arched workshop door, canopy hood & 2F projecting balcony
  clearBox(g, PLAN_MID - 14, PLAN_MID + 14, FLOOR1_Y + 1, FLOOR1_Y + 38, PLAN_C - 5, PLAN_C + 6);
  archRing(rearStamp, { center: PLAN_MID, spring: FLOOR1_Y + 34, radius: 14, thickness: 3, depth: 4, stone: PAL.plinthTrim, joint: PAL.plinthB, key: PAL.metalBrass });
  for (const px of [PLAN_MID - 18, PLAN_MID + 18]) {
    box(g, px - 2, px + 2, FLOOR1_Y + 1, FLOOR2_Y - 6, PLAN_C - 11, PLAN_C - 8, PAL.timberDark, MAT_TIMBER);
  }
  for (let step = 0; step <= 12; step += 1) {
    const py = FLOOR2_Y - 1 - Math.floor(step * 0.35);
    box(g, PLAN_MID - 20, PLAN_MID + 20, py, py + 1, PLAN_C - step, PLAN_C - step, M.slateTone(PLAN_MID, py, PLAN_C - step), MAT_TILE);
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y - 1, FLOOR2_Y + 1, jC - 8, jC - 1, PAL.timberDark, MAT_TIMBER);
  for (let bx = PLAN_MID - 16; bx <= PLAN_MID + 16; bx += 4) {
    box(g, bx, bx + 1, FLOOR2_Y + 2, FLOOR2_Y + 11, jC - 8, jC - 7, PAL.timberLight, MAT_TIMBER);
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y + 11, FLOOR2_Y + 13, jC - 8, jC - 6, PAL.timberDark, MAT_TIMBER);

  // Recessed iron-framed shuttered windows across all 4 facades
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveIronWindow(g, 'front', jD, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
    carveIronWindow(g, 'rear', PLAN_C, wx, FLOOR1_Y + 18, 7, 20, glassRaw);
    carveIronWindow(g, 'rear', jC, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
  }
  carveIronWindow(g, 'front', jD, PLAN_MID, FLOOR2_Y + 10, 9, 22, glassRaw);
  carveIronWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 8, 22, glassRaw);
  for (const wz of [54, 110]) {
    carveIronWindow(g, 'left', PLAN_A, wz, FLOOR1_Y + 18, 6, 20, glassRaw);
    carveIronWindow(g, 'left', jA, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
    carveIronWindow(g, 'right', PLAN_B, wz, FLOOR1_Y + 18, 6, 20, glassRaw);
    carveIronWindow(g, 'right', jB, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
  }
  // 2F East balcony doorway
  clearBox(g, jB - 4, jB + 2, FLOOR2_Y + 1, FLOOR2_Y + 32, PLAN_ZMID - 8, PLAN_ZMID + 8);

  // Projecting 2F oak half-timber pilasters & horizontal stringcourses
  for (const px of [PLAN_A + 4, PLAN_A + 44, PLAN_B - 44, PLAN_B - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberDark, MAT_TIMBER);
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jD + 1, jD + 3, PAL.timberDark, MAT_TIMBER);
  }
  for (const pz of [34, 66, 98, 130]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark, MAT_TIMBER);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark, MAT_TIMBER);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.timberLight, MAT_TIMBER);
    box(g, jA, jB, sy, sy + 1, jD + 1, jD + 2, PAL.timberLight, MAT_TIMBER);
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberLight, MAT_TIMBER);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberLight, MAT_TIMBER);
  }

  // Projecting West & East gable louver dormers
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    const zMid = side < 0 ? PLAN_ZMID + 18 : PLAN_ZMID;
    box(g, gx0, gx1, PLATE_Y + 2, PLATE_Y + 16, zMid - 10, zMid + 10, PAL.timberDark, MAT_TIMBER);
    clearBox(g, side < 0 ? gx0 : gx0 + 1, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 5, PLATE_Y + 13, zMid - 7, zMid + 7);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 12; ly += 3) {
      box(g, gx0 + 1, gx1 - 1, ly, ly, zMid - 7, zMid + 7, PAL.metalIron, MAT_IRON);
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      const hy = PLATE_Y + 23 - Math.round(Math.abs(dz) * 0.58);
      box(g, gx0 - (side < 0 ? 1 : 0), gx1 + (side > 0 ? 1 : 0), hy, hy + 1, zMid + dz, zMid + dz, PAL.roofMain, MAT_TILE);
    }
  }
}

function buildInteriorFittingHallForgeAndStairs(g, M) {
  // 1. 1F Central Stepped Oak Armor-Fitting Dais + Tall Polished Bronze Mirror
  box(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 3, PLAN_ZMID - 14, PLAN_ZMID + 14, PAL.timberDark, MAT_TIMBER);
  box(g, PLAN_MID - 13, PLAN_MID + 13, FLOOR1_Y + 3, FLOOR1_Y + 4, PLAN_ZMID - 11, PLAN_ZMID + 11, PAL.awningA, MAT_FABRIC);
  box(g, PLAN_MID - 8, PLAN_MID + 8, FLOOR1_Y + 4, FLOOR1_Y + 28, PLAN_ZMID - 12, PLAN_ZMID - 10, PAL.timberDark, MAT_TIMBER);
  box(g, PLAN_MID - 6, PLAN_MID + 6, FLOOR1_Y + 6, FLOOR1_Y + 26, PLAN_ZMID - 10, PLAN_ZMID - 10, PAL.metalBrass, MAT_BRASS);

  // 2. West Forge Anvil & Dry-Carved Granite Quenching Trough (0 baked water voxels!)
  box(g, PLAN_A + 14, PLAN_A + 20, FLOOR1_Y + 1, FLOOR1_Y + 8, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.timberDark, MAT_TIMBER);
  box(g, PLAN_A + 12, PLAN_A + 22, FLOOR1_Y + 9, FLOOR1_Y + 12, PLAN_ZMID - 2, PLAN_ZMID + 2, PAL.metalIron, MAT_IRON);
  box(g, QUENCH.x0, QUENCH.x1, FLOOR1_Y + 1, QUENCH.rimY, QUENCH.z0, QUENCH.z1, M.graniteToneXY, MAT_STONE);
  box(g, QUENCH.x0, QUENCH.x1, QUENCH.rimY, QUENCH.rimY, QUENCH.z0, QUENCH.z1, PAL.plinthTrim, MAT_ASHLAR);
  clearBox(g, QUENCH.x0 + 2, QUENCH.x1 - 2, QUENCH.floorY + 1, QUENCH.rimY + 2, QUENCH.z0 + 2, QUENCH.z1 - 2);

  // Rivet & leather-strap workbench on South-West side of 1F (clear of East staircase approach)
  box(g, PLAN_A + 22, PLAN_A + 38, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_D - 22, PLAN_D - 12, PAL.timberDark, MAT_TIMBER);
  box(g, PLAN_A + 21, PLAN_A + 39, FLOOR1_Y + 10, FLOOR1_Y + 11, PLAN_D - 23, PLAN_D - 11, PAL.timberLight, MAT_TIMBER);
  box(g, PLAN_A + 29, PLAN_A + 32, FLOOR1_Y + 12, FLOOR1_Y + 15, PLAN_D - 18, PLAN_D - 15, PAL.windowGlow, MAT_LAMP);

  // 3. Solid 6-connected interior granite-and-oak staircase along North-East wall (26 steps, 2.5 vox/step run = 38.7 deg)
  clearBox(g, 148, 172, FLOOR2_Y - 5, FLOOR2_Y + 2, 48, 114);
  // Solid landing fascia at north edge of stairwell (z=43..47) so top treads never see an undercut ceiling overhang
  box(g, 148, 172, FLOOR2_Y - 5, FLOOR2_Y, 43, 47, PAL.timberDark, MAT_TIMBER);
  let curZ = 112;
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_Y + 2 + s * 2; // top = 20, 22, ..., 70 (even voxel tops for LOD0/LOD1 parity)
    const run = s % 2 === 0 ? 2 : 3;
    const zMin = curZ - run + 1;
    box(g, 150, 170, FLOOR1_Y + 1, sy, zMin, curZ, s % 2 === 0 ? PAL.timberLight : PAL.plinthTrim, s % 2 === 0 ? MAT_TIMBER : MAT_ASHLAR);
    curZ -= run;
  }
  for (let bz = 48; bz <= 112; bz += 4) {
    box(g, 146, 147, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz, PAL.timberDark, MAT_TIMBER);
  }
  box(g, 146, 148, FLOOR2_Y + 11, FLOOR2_Y + 12, 48, 112, PAL.timberLight, MAT_TIMBER);

  // 4. 2F Knight Armor Display Gallery: 3 standing full-plate mannequins + plate vault chest (top at y=82 -> +4.125m)
  buildPlateArmorStand(g, 64, FLOOR2_Y + 1, PLAN_C + 18, 1, false);
  buildPlateArmorStand(g, 96, FLOOR2_Y + 1, PLAN_C + 18, 1, true);
  buildPlateArmorStand(g, 128, FLOOR2_Y + 1, PLAN_C + 18, 1, false);
  box(g, 52, 66, FLOOR2_Y + 1, FLOOR2_Y + 10, PLAN_D - 26, PLAN_D - 14, PAL.timberDark, MAT_TIMBER);
  box(g, 52, 66, FLOOR2_Y + 5, FLOOR2_Y + 6, PLAN_D - 26, PLAN_D - 14, PAL.metalIron, MAT_IRON);
  box(g, 58, 60, FLOOR2_Y + 6, FLOOR2_Y + 8, PLAN_D - 14, PLAN_D - 13, PAL.metalBrass, MAT_BRASS);
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR2_Y + 36, FLOOR2_Y + 40, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.windowGlow, MAT_LAMP);
}

function buildKineticSignChild(worldPos, lodLevel) {
  const gSign = new VoxelCraftGrid(12, 18, 12, { voxelSizeMeters: VS });
  // Iron suspension chains from top pivot (y = 14..17)
  box(gSign, 5, 6, 13, 17, 5, 6, PAL.metalIron, MAT_IRON);
  // Sculpted steel heater shield with crimson heraldic field & bronze boss
  box(gSign, 2, 9, 2, 12, 4, 7, PAL.steelPlate, MAT_FORGED);
  box(gSign, 3, 8, 4, 10, 7, 8, PAL.awningA, MAT_FABRIC);
  box(gSign, 5, 6, 6, 8, 8, 8, PAL.metalBrass, MAT_BRASS);
  // Crowned steel knight helm atop the shield
  box(gSign, 4, 7, 11, 14, 4, 7, PAL.metalBronze, MAT_BRASS);
  box(gSign, 5, 6, 12, 12, 7, 7, PAL.metalIron, MAT_IRON);

  const subRes = buildCraftAssetHandle(`${entryId}_${SIGN_NODE}`, gSign, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const offY = 16 * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i];
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2];
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name: SIGN_NODE,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const M = createPainters();
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndShell(g, M);
  buildWestForgeChimneyWithHollowFlue(g, M);
  buildSteppedSlateRoofAndDormers(g, M, glassRaw);
  buildFrontPortalShowcaseAndSign(g, M, glassRaw, clothRaw);
  buildFourFacadeRelief(g, M, glassRaw);
  buildInteriorFittingHallForgeAndStairs(g, M);

  ctx.inspectGrid?.(g, 'root');
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd080,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.8).toFixed(2),
      })
    )
  );

  const signPos = [lx(PLAN_MID - 24), ly(FLOOR2_Y + 18), lz(PLAN_D + 14)];
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(signPos) }),
  ]);

  const halfWM = r4(((occ.maxX - occ.minX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxZ - occ.minZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(idArg || entryId, g, ctx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = r4(h.bounds.max.y + ORIGIN_Y);
  h.object3D.bounds = h.bounds;

  const signNode = buildKineticSignChild(signPos, lodLevel);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(signNode);
    if (!h.object3D.getObjectByName) {
      h.object3D.getObjectByName = (targetName) =>
        h.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.paletteAccentHex = shadeColorHex(PAL.steelPlate, 0.94);
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.kineticParts = runtimeKineticParts;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;

  return h;
}

// Reconciled 9-socket union (`la21` primary + `p3b` legacy)
const PRIMARY_LA21_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_armory_entry',
    kind: 'door',
    role: 'enter_armor_fitting_hall',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 2.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
  }),
  Object.freeze({
    id: 'sock_armory_quenching_trough',
    kind: 'water',
    role: 'draw_quenching_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.125, z: 1.125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.4, y: 0.5, z: 1.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.125, z: 1.125 }) }),
  }),
]);

const LEGACY_P3B_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'armory_south_main_portal_socket',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 3.625 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 2.375 }) }),
  }),
  Object.freeze({
    id: 'armory_north_workshop_door_socket',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: -3.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: -3.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: -2.625 }) }),
  }),
  Object.freeze({
    id: 'armory_helm_shield_sign_socket',
    kind: 'control',
    part: SIGN_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 0.125, z: 4.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 3.875, z: 3.8125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 0.125, z: 4.5 }) }),
  }),
  Object.freeze({
    id: 'armory_repair_anvil_station_socket',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.875, y: 0.125, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.5, y: 0.125, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.625, y: 0.125, z: 0 }) }),
  }),
  Object.freeze({
    id: 'armory_plate_vault_socket',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.375, y: 3.5, z: 1.625 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 3.5, z: 1.625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 3.5, z: 1.625 }) }),
  }),
  Object.freeze({
    id: 'armory_quenching_trough_water_socket',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.625, y: 0.125, z: 1.125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.375, y: 0.5625, z: 1.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.375, y: 0.125, z: 1.125 }) }),
  }),
  Object.freeze({
    id: 'armory_portico_lanterns_socket',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0.125, z: 3.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 1.625, z: 3.3125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0.125, z: 4.0 }) }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_LA21_SOCKETS, ...LEGACY_P3B_SOCKETS]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.0, 6.25]),
  heightM: 7.0,
  storageProfile: Object.freeze({ kind: 'chest', slots: 16 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'armory_main_door', kind: 'door', socket: 'sock_armory_entry', at: Object.freeze([0, 0.125, 2.75]) }),
    Object.freeze({ id: 'armory_quenching_water', kind: 'water', socket: 'sock_armory_quenching_trough', at: Object.freeze([-3.4, 0.5, 1.125]) }),
    Object.freeze({ id: 'armory_south_main_portal', kind: 'door', socket: 'armory_south_main_portal_socket', at: Object.freeze([0, 0.125, 3.0]) }),
    Object.freeze({ id: 'armory_north_workshop_door', kind: 'door', socket: 'armory_north_workshop_door_socket', at: Object.freeze([0, 0.125, -3.25]) }),
    Object.freeze({ id: 'armory_helm_shield_sign', kind: 'control', socket: 'armory_helm_shield_sign_socket', node: SIGN_NODE, at: Object.freeze([-1.625, 3.875, 3.8125]) }),
    Object.freeze({ id: 'armory_repair_anvil_station', kind: 'station', domain: 'smithing', socket: 'armory_repair_anvil_station_socket', at: Object.freeze([-3.5, 0.125, 0]) }),
    Object.freeze({ id: 'armory_plate_vault', kind: 'storage', socket: 'armory_plate_vault_socket', accepts: Object.freeze(['armor', 'plate', 'helmet', 'gear']), slots: 16, at: Object.freeze([-3.0, 3.5, 1.625]) }),
    Object.freeze({ id: 'armory_quenching_trough_water', kind: 'water', socket: 'armory_quenching_trough_water_socket', at: Object.freeze([-3.375, 0.5625, 1.125]) }),
    Object.freeze({ id: 'armory_portico_lanterns', kind: 'light', socket: 'armory_portico_lanterns_socket', at: Object.freeze([-1.375, 1.625, 3.3125]) }),
  ]),
});

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.6563, y: -1, z: -4.0313 }),
      max: Object.freeze({ x: 5.6563, y: 0, z: 4.0313 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'slate_gable_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.25, y: 6.5, z: -3.75 }),
      max: Object.freeze({ x: 5.25, y: 10.3125, z: 3.75 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 98221,
      domainId: 0,
      floorId: 0,
      ownerId: 9822,
      bottomY: -1,
      topY: 0.125,
      y: 0.125,
      minX: -4.25,
      maxX: 4.25,
      minZ: -3.0,
      maxZ: 2.75,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 98222,
      domainId: 0,
      floorId: 1,
      ownerId: 9822,
      bottomY: 3.25,
      topY: 3.5,
      y: 3.5,
      minX: -4.5,
      maxX: 4.5,
      minZ: -3.25,
      maxZ: 3.0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_portal_street',
      kind: 'street',
      at: Object.freeze([0, 0, 3.875]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'fitting_dais_top',
      kind: 'decorative',
      at: Object.freeze([0.875, 0.375, 0.5625]),
    }),
    Object.freeze({
      id: 'plate_vault_chest_top',
      kind: 'decorative',
      at: Object.freeze([-2.625, 4.125, 2.125]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'north_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.5, 0.125, -3.125]),
            Object.freeze([-2.0, 0.125, -3.125]),
            Object.freeze([2.0, 0.125, -3.125]),
            Object.freeze([3.5, 0.125, -3.125]),
          ]),
        }),
        Object.freeze({
          id: 'west_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.375, 0.125, -2.0]),
            Object.freeze([-4.375, 0.125, 1.5]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.5, 0.125, -0.5]),
            Object.freeze([4.5, 0.125, 0.5]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.5, 7.5, 6.8], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [0, 0.125, 2.875], yaw: 0, sizeM: [1.5, 2.125, 0.375], options: ['armory_arch'] },
    { id: 'hall_to_gallery_stairs', kind: 'stair', at: [3.3125, 0.125, -0.125], yaw: 0, sizeM: [1.6, 4.0, 6.5], options: ['armory_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.125, -0.125], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'entry_door_alt', kind: 'door', at: [0, 0.125, -3.125], yaw: Math.PI, sizeM: [1.5, 2.125, 0.375], options: ['armory_arch_alt'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'heavy_armor_fitting_hall_1f', floorId: 0, kind: 'hall', x: 0, z: -0.125, hx: 4.25, hz: 2.875, floorY: 0.125, ceiling: 3.25 },
        { roomId: 'knight_armor_display_gallery_2f', floorId: 1, kind: 'gallery', x: 0, z: -0.125, hx: 4.5, hz: 3.125, floorY: 3.5, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'hall_to_gallery_stairs', kind: 'stair', from: 'heavy_armor_fitting_hall_1f', to: 'knight_armor_display_gallery_2f' },
      ],
      targets: [
        { id: 'hall_1f_target', kind: 'room', at: [0, 0.125, 1.5] },
        { id: 'gallery_2f_target', kind: 'room', at: [0, 3.5, 0.25] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'heavy_armor_fitting_hall_1f' },
        { id: 'finish_trim', roomId: 'heavy_armor_fitting_hall_1f' },
      ],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'heavy_armor_fitting_hall_1f', floorId: 0, kind: 'hall', x: 0, z: -0.125, hx: 4.25, hz: 2.875, floorY: 0.125, ceiling: 3.25 },
        { roomId: 'knight_armor_display_gallery_2f', floorId: 1, kind: 'gallery', x: 0, z: -0.125, hx: 4.5, hz: 3.125, floorY: 3.5, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'hall_to_gallery_stairs', kind: 'stair', from: 'heavy_armor_fitting_hall_1f', to: 'knight_armor_display_gallery_2f' },
      ],
      targets: [
        { id: 'hall_1f_target', kind: 'room', at: [-1.5, 0.125, 1.5] },
        { id: 'gallery_2f_target', kind: 'room', at: [0.5, 3.5, 0.25] },
      ],
      parts: [
        { id: 'entry_door_alt', roomId: 'heavy_armor_fitting_hall_1f' },
        { id: 'finish_trim', roomId: 'heavy_armor_fitting_hall_1f' },
      ],
    },
    { id: 'armory_arch', kind: 'door', frame: 'stone_arch', sizeM: [1.5, 2.125, 0.375] },
    { id: 'armory_stair', kind: 'stair', widthM: 1.25, points: [[0, 0, 2.0], [0, 3.375, -2.25]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'armory_arch_alt', kind: 'door', frame: 'stone_arch', sizeM: [1.5, 2.125, 0.375] },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([r4((FLOOR1_Y + 1 - GRADE) * VS), r4((FLOOR2_Y + 1 - GRADE) * VS)]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.architecture = architecture;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
