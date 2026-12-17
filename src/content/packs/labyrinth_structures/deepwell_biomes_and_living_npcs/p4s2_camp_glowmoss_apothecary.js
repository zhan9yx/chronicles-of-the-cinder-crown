/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_glowmoss_apothecary.js
 * Phase 4 (Wave P4B28 Seat neon02) Building Upgrade:
 * `c7_dw_camp_glowmoss_apothecary` (萤光药师营 / Fluorite-Lit Apothecary Sanctuary).
 *
 * Deepwell Lower-Mid Stratum Half-Stone Half-Timber Apothecary Sanctuary (`VS = 0.08m`,
 * grounded at `minY = 0`, Mistfen Apothecary Coven, Deepwell Floors 69-85):
 * - Grounded mossy green-grey cut-stone plinth (`minY = 0`) with wide `+Z` slate entry steps,
 *   west stepped fluorite herb planter beds, rear masonry buttresses, and twin front warm-amber
 *   & fluorite-capped apothecary entry lantern pillars (`emissive_glow` 3x3x3 + `emissive_rune`).
 * - Half-stone dado and warm lime-plaster half-timber cottage walls with four complete facades,
 *   wide passable `+Z` timber-arched refuge portal (zero glass in doorway), west 3-tier exterior
 *   glowmoss cultivation rack under a moss-shingle lean-to eave, and east glazed fluorite
 *   conservatory bay housing glowing glowmoss beds.
 * - Steep pine-moss cedar shingle gable roof (`6.88m` ridge) crowned by a central raised
 *   clerestory skylight lantern (`emissive_rune` crystal diffuser) and north-west decoction
 *   stove chimney (`7.84m`, hollow flue).
 * - Walkable single-story dispensary interior (`1F 0.40m`) with north-west decoction hearth
 *   (`emissive_glow`), central mortar & distillation compounding table (`emissive_rune` flask
 *   + copper alembic), and rear antidote & linen-bandage apothecary cabinets.
 * - East front terrace dry-carved stone herb-soaking & condenser basin fed by
 *   `copper_herb_wash_spout` (`waterLayout` v2, zero baked water voxels), 12 recessed glazed
 *   windows & conservatory/skylight panes (`glassPanes`), 8 moisture-proof herb curtains &
 *   apothecary banners (`clothParts`), and 4 separable kinetic submeshes (local pivot centered,
 *   zero double offset): `apothecary_rear_door` (`actuator` + `rotate`), `alembic_vent_wheel`
 *   (`gear`), `herb_vane_spinner` (`rotate`), and `apothecary_mortar_sign` (`oscillate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_glowmoss_apothecary';

const VS = 0.08;
const GRID_W = 156;
const GRID_H = 124;
const GRID_D = 136;

// Grounded occupied footprint envelope: X = 14..141 (10.24m), Z = 16..119 (8.32m)
const ENV_X0 = 14;
const ENV_X1 = 141;
const ENV_Z0 = 16;
const ENV_Z1 = 119;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 78.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 68.0

const GRADE = 0;
const FLOOR1 = 5;  // 0.40m walkable dispensary floor
const DADO_Y = 23; // 1.84m cut-stone dado top
const PLATE = 54;  // 4.32m eaves height
const CHIMNEY_TOP = 98; // 7.84m

// Main cottage walls
const WALL_X0 = 26;
const WALL_X1 = 122;
const WALL_Z0 = 24;
const WALL_Z1 = 100;
const CX = 74;
const MID_Z = 62;

// East front terrace dry-carved stone herb-soaking basin (ZERO water voxels)
const BASIN = Object.freeze({
  x0: 112,
  x1: 134,
  z0: 98,
  z1: 114,
  inX0: 115,
  inX1: 131,
  inZ0: 101,
  inZ1: 111,
  bottomVox: 6,
  rimVox: 12,
  waterVox: 10,
});

// Kinetic submesh grid anchors (centered relative to OCC_MID_X / OCC_MID_Z)
const REAR_DOOR_NODE = 'apothecary_rear_door';
const REAR_DOOR_GX = 68;
const REAR_DOOR_GY = FLOOR1 + 1; // 6
const REAR_DOOR_GZ = WALL_Z0 + 1; // 25

const VENT_NODE = 'alembic_vent_wheel';
const VENT_GX = CX;
const VENT_GY = 40;
const VENT_GZ = WALL_Z1 + 3; // 103

const VANE_NODE = 'herb_vane_spinner';
const VANE_GX = CX;
const VANE_GY = 94;
const VANE_GZ = MID_Z;

const SIGN_NODE = 'apothecary_mortar_sign';
const SIGN_GX = 54;
const SIGN_GY = 21;
const SIGN_GZ = WALL_Z1 + 5; // 105

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

// Palette grounded in canonical Mistfen Apothecary Coven deepwell palette12
const PAL = Object.freeze({
  slateDeep: 0x3b4541,
  slateMid: 0x4b5752,
  slateLight: 0x63736c,
  slatePale: 0xa8bab2,
  mossDark: 0x2c4237,
  mossPine: 0x3b5949,
  mossBright: 0x6b8764,
  timberDark: 0x473424,
  timberMid: 0x5e4733,
  timberLight: 0x785c43,
  plasterWarm: 0xb8a886,
  plasterShade: 0x9c8e70,
  bronzeDark: 0x453b2e,
  copperWarm: 0xa86f44,
  brassGold: 0xc99c55,
  fluoriteCyan: 0x62e0b8,
  fluoriteBright: 0x99f2d6,
  lampAmber: 0xf5ca6e,
  hearthEmber: 0xf07834,
  glassTint: 0x8adbc4,
  clothHerb: 0x3d6654,
  clothLinen: 0xc4b899,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (REQUIRED FOR ATOMIC SPEC V1 & CHANNEL CONTRACTS)
// =============================================================================

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  frontFace: '+Z',
  stories: 1,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  entryFace: '+Z',
  floorLevels: Object.freeze([toLocalY(FLOOR1)]),
  clearHeightMeters: +((PLATE - FLOOR1) * VS).toFixed(4),
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_dispensary_hall',
      label: '萤苔配剂主厅',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + 4), toLocalY(FLOOR1), toLocalZ(WALL_Z0 + 4)]),
        max: Object.freeze([toLocalX(WALL_X1 - 4), toLocalY(PLATE - 2), toLocalZ(WALL_Z1 - 4)]),
      }),
    }),
    Object.freeze({
      id: 'east_fluorite_conservatory',
      label: '东侧萤石暖房',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X1), toLocalY(FLOOR1), toLocalZ(42)]),
        max: Object.freeze([toLocalX(ENV_X1 - 2), toLocalY(38), toLocalZ(82)]),
      }),
    }),
  ]),
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'herb_soaking_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(BASIN.inX0), toLocalZ(BASIN.inZ0)]),
        Object.freeze([toLocalX(BASIN.inX1 + 1), toLocalZ(BASIN.inZ0)]),
        Object.freeze([toLocalX(BASIN.inX1 + 1), toLocalZ(BASIN.inZ1 + 1)]),
        Object.freeze([toLocalX(BASIN.inX0), toLocalZ(BASIN.inZ1 + 1)]),
      ]),
      bottomY: toLocalY(BASIN.bottomVox),
      levelY: toLocalY(BASIN.rimVox - 1.5),
      rimY: toLocalY(BASIN.rimVox),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'copper_herb_wash_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(124), toLocalY(18), toLocalZ(102)]),
      receiver: 'herb_soaking_basin',
      landingXZ: Object.freeze([toLocalX(123), toLocalZ(105)]),
      widthM: 0.14,
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: REAR_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)]),
  }),
  Object.freeze({
    node: VENT_NODE,
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.68,
    pivot: Object.freeze([toLocalX(VENT_GX), toLocalY(VENT_GY + 6), toLocalZ(VENT_GZ)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.45,
    pivot: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.35,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_glowmoss_apothecary',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_apothecary_main_portal',
      label: '萤光药师营主门廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(92) }) }),
    }),
    Object.freeze({
      id: 'sock_apothecary_rear_door',
      label: '后院药窖防潮木门',
      part: REAR_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(30) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(REAR_DOOR_GX + 6), y: toLocalY(FLOOR1 + 12), z: toLocalZ(REAR_DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(18) }) }),
    }),
    Object.freeze({
      id: 'sock_compounding_table',
      label: '萤石蒸馏配剂台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: toLocalY(FLOOR1), z: toLocalZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: toLocalY(FLOOR1 + 10), z: toLocalZ(61) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: toLocalY(FLOOR1), z: toLocalZ(72) }) }),
    }),
    Object.freeze({
      id: 'sock_herb_soaking_basin',
      label: '东阶洗药冷凝泉槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(123), y: toLocalY(FLOOR1), z: toLocalZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(123), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(123), y: toLocalY(FLOOR1), z: toLocalZ(117) }) }),
    }),
    Object.freeze({
      id: 'sock_antidote_cabinet',
      label: '解毒汤剂与亚麻绷带木柜',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: toLocalY(FLOOR1 + 12), z: toLocalZ(33) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: toLocalY(FLOOR1), z: toLocalZ(40) }) }),
    }),
    Object.freeze({
      id: 'sock_apothecary_mortar_sign',
      label: '深层驱瘴配药单木牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(26), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_apothecary_main_portal',
      kind: 'door',
      socket: 'sock_apothecary_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 15), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_apothecary_rear_door',
      kind: 'control',
      socket: 'sock_apothecary_rear_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toLocalX(REAR_DOOR_GX + 6), toLocalY(FLOOR1 + 12), toLocalZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_compounding_alchemy',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_compounding_table',
      at: Object.freeze([toLocalX(78), toLocalY(FLOOR1 + 10), toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'water_herb_soaking_basin',
      kind: 'water',
      socket: 'sock_herb_soaking_basin',
      at: Object.freeze([toLocalX(123), toLocalY(BASIN.rimVox - 1), toLocalZ(106)]),
    }),
    Object.freeze({
      id: 'storage_antidote_cabinet',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['herb', 'potion', 'bandage', 'supply']),
      socket: 'sock_antidote_cabinet',
      at: Object.freeze([toLocalX(96), toLocalY(FLOOR1 + 12), toLocalZ(33)]),
    }),
    Object.freeze({
      id: 'text_apothecary_prescription_sign',
      kind: 'text',
      socket: 'sock_apothecary_mortar_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(26), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'camp_glowmoss_apothecary',
  name: '萤光药师营',
  nameEn: 'Fluorite-Lit Apothecary Sanctuary',
  category: 'building',
  polityId: 'neutral_mistfen_apothecary_coven',
  deepwellFloorBand: Object.freeze([69, 85]),
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  waterLayout,
});

// =============================================================================
// MATERIAL & WINDOW HELPERS
// =============================================================================

function makeMats() {
  return {
    slateDeep: paint('ashlar', PAL.slateDeep),
    slateMid: paint('ashlar', PAL.slateMid),
    slateLight: paint('ashlar', PAL.slateLight),
    slatePale: paint('plaster', PAL.slatePale),
    mossDark: paint('plaster', PAL.mossDark),
    mossPine: paint('plaster', PAL.mossPine),
    mossBright: paint('plaster', PAL.mossBright),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    timberLight: paint('timber', PAL.timberLight),
    plasterWarm: paint('plaster', PAL.plasterWarm),
    plasterShade: paint('plaster', PAL.plasterShade),
    bronzeDark: paint('metal', PAL.bronzeDark),
    copperWarm: paint('metal', PAL.copperWarm),
    brassGold: paint('metal', PAL.brassGold),
    // Emissive channels use raw integer hex directly with emissive_rune / emissive_glow
    fluoriteCyan: PAL.fluoriteCyan,
    fluoriteBright: PAL.fluoriteBright,
    lampAmber: PAL.lampAmber,
    hearthEmber: PAL.hearthEmber,
  };
}

function addTimberWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.slateLight, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.timberDark, 'timber');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.timberMid, 'timber');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.timberMid, 'timber');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.timberDark, 'timber');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.timberDark, 'timber');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.slateLight, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.timberDark, 'timber');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.timberMid, 'timber');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.timberMid, 'timber');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.timberDark, 'timber');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.timberDark, 'timber');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  }
}

// =============================================================================
// MAIN STATIC VOXEL GRID BUILDER
// =============================================================================

function buildApothecaryGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MOSSY CUT-STONE PLINTH, ENTRY STEPS & HERB PLANTERS (Y = 0..5)
  // ---------------------------------------------------------------------------
  g.box(ENV_X0, 0, WALL_Z0 - 2, ENV_X1, FLOOR1, WALL_Z1 + 12, mats.slateDeep, 'ashlar');
  g.box(WALL_X0 - 2, FLOOR1, WALL_Z0, WALL_X1 + 2, FLOOR1, WALL_Z1, mats.timberDark, 'timber');

  // Front +Z stone terrace & wide stepped entry touching ENV_Z1 = 119
  g.box(58, 0, WALL_Z1 + 1, 90, FLOOR1, 111, mats.slateMid, 'ashlar');
  g.box(61, 0, 112, 87, 3, 115, mats.slateLight, 'ashlar');
  g.box(63, 0, 116, 85, 1, ENV_Z1, mats.slateMid, 'ashlar');
  g.box(56, 0, WALL_Z1 + 1, 60, 7, 115, mats.slateDeep, 'ashlar');
  g.box(88, 0, WALL_Z1 + 1, 92, 7, 115, mats.slateDeep, 'ashlar');

  // West front stepped fluorite herb planter bed (X = ENV_X0..54, Z = 101..114)
  g.box(ENV_X0, 0, 101, 54, 7, 114, mats.slateMid, 'ashlar');
  g.box(ENV_X0 + 2, 6, 103, 52, 8, 112, mats.mossDark, 'plaster');
  g.box(22, 8, 105, 32, 10, 110, mats.mossBright, 'plaster');
  g.box(36, 8, 105, 46, 10, 110, mats.mossBright, 'plaster');
  // Glowing fluorite herb-bed growth nodes (3x3x3)
  g.box(25, 9, 106, 27, 11, 108, mats.fluoriteCyan, 'emissive_rune');
  g.box(40, 9, 106, 42, 11, 108, mats.fluoriteCyan, 'emissive_rune');

  // Rear -Z mossy stone terrace, cellar steps & buttresses touching ENV_Z0 = 16
  g.box(WALL_X0, 0, ENV_Z0, WALL_X1, FLOOR1, WALL_Z0 - 1, mats.slateDeep, 'ashlar');
  g.box(65, 0, ENV_Z0, 83, 3, 21, mats.slateLight, 'ashlar');
  for (const bx of [30, 56, 92, 118]) {
    g.box(bx - 3, 0, ENV_Z0, bx + 3, 18, WALL_Z0 - 1, mats.slateMid, 'ashlar');
    g.box(bx - 3, 18, ENV_Z0, bx + 3, 20, WALL_Z0 - 1, mats.mossBright, 'plaster');
  }

  // East front terrace dry-carved stone herb-soaking basin (BASIN, ZERO water voxels)
  g.box(BASIN.x0, 0, BASIN.z0, BASIN.x1, BASIN.rimVox, BASIN.z1, mats.slateMid, 'ashlar');
  g.box(BASIN.x0 - 1, BASIN.rimVox, BASIN.z0 - 1, BASIN.x1 + 1, BASIN.rimVox + 1, BASIN.z1 + 1, mats.slateLight, 'ashlar');
  g.clearBox(BASIN.inX0, BASIN.bottomVox + 1, BASIN.inZ0, BASIN.inX1, BASIN.rimVox + 2, BASIN.inZ1);
  // Copper spring-condenser spout pipe anchored cleanly into east cottage wall
  g.box(WALL_X1 - 1, 17, 94, 126, 20, 103, mats.copperWarm, 'metal');
  g.box(123, 16, 101, 125, 19, 103, mats.brassGold, 'metal');

  // ---------------------------------------------------------------------------
  // 2. HALF-STONE, HALF-TIMBER APOTHECARY SHELL (Y = 6..PLATE)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, DADO_Y, WALL_Z0 + 3, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 3, WALL_X1, DADO_Y, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 3, DADO_Y, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X1 - 3, FLOOR1 + 1, WALL_Z0, WALL_X1, DADO_Y, WALL_Z1, mats.slateMid, 'ashlar');

  g.box(WALL_X0, DADO_Y + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 3, mats.plasterWarm, 'plaster');
  g.box(WALL_X0, DADO_Y + 1, WALL_Z1 - 3, WALL_X1, PLATE, WALL_Z1, mats.plasterWarm, 'plaster');
  g.box(WALL_X0, DADO_Y + 1, WALL_Z0, WALL_X0 + 3, PLATE, WALL_Z1, mats.plasterWarm, 'plaster');
  g.box(WALL_X1 - 3, DADO_Y + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.plasterWarm, 'plaster');

  // Corner stone quoins & timber corner posts
  for (const [qx, qz] of [
    [WALL_X0, WALL_Z0],
    [WALL_X1 - 3, WALL_Z0],
    [WALL_X0, WALL_Z1 - 3],
    [WALL_X1 - 3, WALL_Z1 - 3],
  ]) {
    g.box(qx - 1, FLOOR1 + 1, qz - 1, qx + 4, DADO_Y + 1, qz + 4, mats.slateDeep, 'ashlar');
    g.box(qx - 1, DADO_Y + 2, qz - 1, qx + 4, PLATE + 1, qz + 4, mats.timberDark, 'timber');
  }
  for (const [by, col, mat] of [
    [DADO_Y, mats.timberDark, 'timber'],
    [39, mats.timberMid, 'timber'],
    [PLATE - 1, mats.timberDark, 'timber'],
  ]) {
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z1 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X0 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
  }
  for (const px of [44, 62, 86, 104]) {
    g.box(px - 1, DADO_Y + 1, WALL_Z1 - 1, px + 1, PLATE, WALL_Z1 + 1, mats.timberDark, 'timber');
    g.box(px - 1, DADO_Y + 1, WALL_Z0 - 1, px + 1, PLATE, WALL_Z0 + 1, mats.timberDark, 'timber');
  }
  for (const pz of [40, 62, 84]) {
    g.box(WALL_X0 - 1, DADO_Y + 1, pz - 1, WALL_X0 + 1, PLATE, pz + 1, mats.timberDark, 'timber');
    g.box(WALL_X1 - 1, DADO_Y + 1, pz - 1, WALL_X1 + 1, PLATE, pz + 1, mats.timberDark, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. +Z ARCHED APOTHECARY PORTAL, TWIN LANTERNS & -Z CELLAR DOORWAY
  // ---------------------------------------------------------------------------
  for (let dx = -10; dx <= 9; dx += 1) {
    const h = 23 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.6);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 4, CX + dx, FLOOR1 + h, WALL_Z1 + 3);
  }
  g.box(61, FLOOR1 + 1, WALL_Z1 - 1, 63, FLOOR1 + 31, WALL_Z1 + 3, mats.timberMid, 'timber');
  g.box(85, FLOOR1 + 1, WALL_Z1 - 1, 87, FLOOR1 + 31, WALL_Z1 + 3, mats.timberMid, 'timber');
  g.box(60, FLOOR1 + 30, WALL_Z1 - 1, 88, FLOOR1 + 34, WALL_Z1 + 4, mats.timberDark, 'timber');
  // Glowing fluorite sanctuary lintel bar (emissive_rune 11x2x2)
  g.box(69, FLOOR1 + 31, WALL_Z1 + 3, 79, FLOOR1 + 32, WALL_Z1 + 4, mats.fluoriteCyan, 'emissive_rune');

  // Bronze axle mounting supporting VENT_NODE above portal
  g.box(CX - 2, 44, WALL_Z1, CX + 2, 48, VENT_GZ, mats.bronzeDark, 'metal');

  // Front-west timber signboard bracket supporting SIGN_NODE
  g.box(53, 33, WALL_Z1, 55, 35, SIGN_GZ + 1, mats.timberDark, 'timber');
  g.box(53, 31, SIGN_GZ - 1, 55, 33, SIGN_GZ + 1, mats.brassGold, 'metal');

  // Twin Front Apothecary Lantern Pillars (warm-amber emissive_glow 3x3x3 + fluorite cap 2x2x2)
  for (const lx of [58, 90]) {
    g.box(lx - 2, FLOOR1 + 1, 106, lx + 2, 22, 110, mats.slateDeep, 'ashlar');
    g.box(lx - 1, 23, 107, lx + 1, 25, 109, mats.bronzeDark, 'metal');
    g.box(lx - 1, 26, 107, lx + 1, 28, 109, mats.lampAmber, 'emissive_glow');
    g.box(lx - 2, 29, 106, lx + 2, 30, 110, mats.timberDark, 'timber');
    g.box(lx - 1, 31, 107, lx, 32, 108, mats.fluoriteBright, 'emissive_rune');
  }

  // Carve rear -Z herb-cellar doorway (X = 68..80, Y = FLOOR1+1..FLOOR1+24)
  g.clearBox(68, FLOOR1 + 1, WALL_Z0 - 2, 80, FLOOR1 + 24, WALL_Z0 + 5);
  g.box(66, FLOOR1 + 1, WALL_Z0 - 1, 67, FLOOR1 + 26, WALL_Z0 + 2, mats.timberDark, 'timber');
  g.box(81, FLOOR1 + 1, WALL_Z0 - 1, 82, FLOOR1 + 26, WALL_Z0 + 2, mats.timberDark, 'timber');
  g.box(65, FLOOR1 + 25, WALL_Z0 - 2, 83, FLOOR1 + 28, WALL_Z0 + 2, mats.timberMid, 'timber');

  // ---------------------------------------------------------------------------
  // 4. WEST 3-TIER EXTERIOR GLOWMOSS CULTIVATION RACK (X = ENV_X0..WALL_X0)
  // ---------------------------------------------------------------------------
  for (const rz of [36, 54, 70, 88]) {
    g.box(ENV_X0 + 1, FLOOR1 + 1, rz - 1, ENV_X0 + 3, 40, rz + 1, mats.timberDark, 'timber');
    g.box(ENV_X0 + 1, 38, rz - 1, WALL_X0, 41, rz + 1, mats.timberMid, 'timber');
  }
  for (const sy of [13, 23, 33]) {
    g.box(ENV_X0 + 2, sy, 36, WALL_X0 - 1, sy + 1, 88, mats.timberMid, 'timber');
    for (const tz of [42, 60, 76]) {
      g.box(ENV_X0 + 3, sy + 2, tz, WALL_X0 - 3, sy + 3, tz + 8, mats.mossDark, 'plaster');
      g.box(ENV_X0 + 4, sy + 3, tz + 2, ENV_X0 + 9, sy + 4, tz + 6, mats.fluoriteCyan, 'emissive_rune');
    }
  }
  for (let step = 0; step < 6; step += 1) {
    const rx0 = ENV_X0 + step * 2;
    const rx1 = Math.min(WALL_X0, rx0 + 3);
    const ry = 41 + step;
    g.box(rx0, ry, 34, rx1, ry + 1, 90, step % 2 === 0 ? mats.mossPine : mats.mossDark, 'roof');
  }

  // ---------------------------------------------------------------------------
  // 5. EAST GLAZED FLUORITE CONSERVATORY BAY (X = WALL_X1..ENV_X1, Z = 40..84)
  // ---------------------------------------------------------------------------
  g.box(WALL_X1, FLOOR1 + 1, 40, ENV_X1, 18, 42, mats.slateMid, 'ashlar');
  g.box(WALL_X1, FLOOR1 + 1, 82, ENV_X1, 18, 84, mats.slateMid, 'ashlar');
  g.box(ENV_X1 - 2, FLOOR1 + 1, 40, ENV_X1, 18, 84, mats.slateMid, 'ashlar');
  for (const pz of [40, 54, 68, 84]) {
    g.box(ENV_X1 - 2, 19, pz - 1, ENV_X1, 38, pz + 1, mats.timberDark, 'timber');
  }
  g.box(WALL_X1, 36, 40, ENV_X1, 38, 42, mats.timberDark, 'timber');
  g.box(WALL_X1, 36, 82, ENV_X1, 38, 84, mats.timberDark, 'timber');
  g.box(ENV_X1 - 2, 36, 40, ENV_X1, 38, 84, mats.timberDark, 'timber');
  for (let step = 0; step < 6; step += 1) {
    const rx1 = ENV_X1 - step * 3;
    const rx0 = Math.max(WALL_X1, rx1 - 4);
    const ry = 39 + step;
    g.box(rx0, ry, 39, rx1, ry + 1, 85, step % 2 === 0 ? mats.mossPine : mats.mossDark, 'roof');
  }
  g.box(WALL_X1 + 2, FLOOR1 + 1, 46, ENV_X1 - 4, 15, 78, mats.timberMid, 'timber');
  g.box(WALL_X1 + 4, 16, 48, ENV_X1 - 6, 18, 76, mats.mossBright, 'plaster');
  g.box(WALL_X1 + 6, 18, 52, ENV_X1 - 8, 20, 60, mats.fluoriteBright, 'emissive_rune');
  g.box(WALL_X1 + 6, 18, 64, ENV_X1 - 8, 20, 72, mats.fluoriteCyan, 'emissive_rune');
  g.clearBox(WALL_X1 - 4, FLOOR1 + 1, 56, WALL_X1 + 2, FLOOR1 + 22, 68);

  // Record 4 east conservatory glass panes
  for (const cz of [47, 61, 76]) {
    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(ENV_X1 - 0.5), toLocalY(27.5), toLocalZ(cz + 0.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.42,
    }));
  }
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX((WALL_X1 + ENV_X1) * 0.5), toLocalY(27.5), toLocalZ(83.5)]),
    size: Object.freeze([+((ENV_X1 - WALL_X1 - 4) * VS).toFixed(4), +(16 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassTint,
    opacity: 0.42,
  }));

  // ---------------------------------------------------------------------------
  // 6. RECESSED COTTAGE GLAZED WINDOWS (6 cottage + 4 conservatory + 2 skylight = 12)
  // ---------------------------------------------------------------------------
  for (const wxPos of [40, 106]) {
    addTimberWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wxPos,
      y0: 25,
      halfW: 5,
      height: 13,
    });
    addTimberWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wxPos,
      y0: 25,
      halfW: 5,
      height: 13,
    });
  }
  for (const wzPos of [42, 80]) {
    addTimberWindow(g, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wzPos,
      y0: 25,
      halfW: 5,
      height: 12,
    });
  }

  // ---------------------------------------------------------------------------
  // 7. STEEP MOSS-SHINGLE GABLE ROOF, CLERESTORY SKYLIGHT & CHIMNEY (Y = 55..98)
  // ---------------------------------------------------------------------------
  const roofHalfZ = 44; // Z = 18..106
  const roofSteps = 16; // Y = 55..86
  for (let s = 0; s < roofSteps; s += 1) {
    const gy0 = 55 + s * 2;
    const gy1 = gy0 + 1;
    const hz = Math.max(3, Math.round(roofHalfZ * (1 - s / (roofSteps - 1))));
    const zMin = MID_Z - hz;
    const zMax = MID_Z + hz;
    const roofCol = s % 3 === 0 ? mats.mossDark : (s % 5 === 0 ? mats.mossBright : mats.mossPine);

    if (hz > 5) {
      g.box(WALL_X0, gy0, zMin + 3, WALL_X0 + 3, gy1, zMax - 3, mats.plasterWarm, 'plaster');
      g.box(WALL_X1 - 3, gy0, zMin + 3, WALL_X1, gy1, zMax - 3, mats.plasterWarm, 'plaster');
    }

    const thick = s >= roofSteps - 2 ? hz + 1 : 6;
    g.box(WALL_X0 - 6, gy0, zMin, WALL_X1 + 6, gy1, Math.min(MID_Z, zMin + thick), roofCol, 'roof');
    g.box(WALL_X0 - 6, gy0, Math.max(MID_Z, zMax - thick), WALL_X1 + 6, gy1, zMax, roofCol, 'roof');

    // Carved dark timber bargeboards
    g.box(WALL_X0 - 6, gy0, zMin, WALL_X0 - 4, gy1, Math.min(MID_Z, zMin + 4), mats.timberDark, 'timber');
    g.box(WALL_X0 - 6, gy0, Math.max(MID_Z, zMax - 4), WALL_X0 - 4, gy1, zMax, mats.timberDark, 'timber');
    g.box(WALL_X1 + 4, gy0, zMin, WALL_X1 + 6, gy1, Math.min(MID_Z, zMin + 4), mats.timberDark, 'timber');
    g.box(WALL_X1 + 4, gy0, Math.max(MID_Z, zMax - 4), WALL_X1 + 6, gy1, zMax, mats.timberDark, 'timber');
  }
  g.box(WALL_X0 - 6, 85, MID_Z - 3, WALL_X1 + 6, 87, MID_Z + 3, mats.timberDark, 'timber');

  // Central Raised Clerestory Skylight Lantern (X = 62..86, Z = 54..70, Y = 82..94)
  g.box(62, 82, 54, 86, 85, 70, mats.timberDark, 'timber');
  for (const [sx, sz] of [
    [62, 54],
    [84, 54],
    [62, 68],
    [84, 68],
  ]) {
    g.box(sx, 86, sz, sx + 2, 91, sz + 2, mats.timberMid, 'timber');
  }
  g.box(71, 86, 60, 77, 89, 64, mats.fluoriteBright, 'emissive_rune');
  g.box(60, 91, 52, 88, 92, 72, mats.mossDark, 'roof');
  g.box(64, 93, 55, 84, 93, 69, mats.mossPine, 'roof');
  g.box(CX - 2, 93, MID_Z - 2, CX + 2, 94, MID_Z + 2, mats.bronzeDark, 'metal');

  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(74.5), toLocalY(88.5), toLocalZ(69.5)]),
    size: Object.freeze([+(18 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassTint,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(74.5), toLocalY(88.5), toLocalZ(54.5)]),
    size: Object.freeze([+(18 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassTint,
    opacity: 0.45,
  }));

  // North-West Decoction Stove Chimney (X = 32..42, Z = 22..32, Y = 0..CHIMNEY_TOP)
  g.box(32, 0, 22, 42, 56, 32, mats.slateDeep, 'ashlar');
  g.box(33, 57, 23, 41, CHIMNEY_TOP - 2, 31, mats.slateMid, 'ashlar');
  g.box(32, CHIMNEY_TOP - 3, 22, 42, CHIMNEY_TOP, 32, mats.bronzeDark, 'metal');
  g.clearBox(35, 76, 25, 39, CHIMNEY_TOP + 1, 29);

  // ---------------------------------------------------------------------------
  // 8. INTERIOR: DECOCTION HEARTH, COMPOUNDING TABLE & ANTIDOTE CABINET
  // ---------------------------------------------------------------------------
  g.box(32, FLOOR1 + 1, 28, 46, FLOOR1 + 16, 38, mats.slateDeep, 'ashlar');
  g.clearBox(35, FLOOR1 + 2, 31, 43, FLOOR1 + 10, 39);
  g.box(36, FLOOR1 + 2, 32, 42, FLOOR1 + 5, 35, mats.hearthEmber, 'emissive_glow');
  g.box(37, FLOOR1 + 5, 33, 41, FLOOR1 + 7, 34, mats.lampAmber, 'emissive_glow');

  g.box(68, FLOOR1 + 1, 56, 88, FLOOR1 + 9, 66, mats.timberMid, 'timber');
  g.box(71, FLOOR1 + 10, 59, 74, FLOOR1 + 13, 62, mats.fluoriteBright, 'emissive_rune');
  g.box(78, FLOOR1 + 10, 59, 84, FLOOR1 + 14, 63, mats.copperWarm, 'metal');

  g.box(52, FLOOR1 + 1, 28, 64, FLOOR1 + 22, 34, mats.timberDark, 'timber');
  g.box(54, FLOOR1 + 12, 33, 62, FLOOR1 + 15, 34, mats.plasterWarm, 'plaster');
  g.box(86, FLOOR1 + 1, 28, 106, FLOOR1 + 22, 34, mats.timberDark, 'timber');
  g.box(90, FLOOR1 + 12, 33, 94, FLOOR1 + 15, 34, mats.fluoriteCyan, 'emissive_rune');
  g.box(98, FLOOR1 + 12, 33, 102, FLOOR1 + 15, 34, mats.lampAmber, 'emissive_glow');

  // Banner mounting brackets on Front & Rear eaves
  for (const bx of [32, 60, 88, 116]) {
    g.box(bx - 2, 48, WALL_Z1, bx + 2, 50, WALL_Z1 + 2, mats.timberDark, 'timber');
  }
  for (const bx of [62, 86]) {
    g.box(bx - 2, 48, WALL_Z0 - 2, bx + 2, 50, WALL_Z0, mats.timberDark, 'timber');
  }

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearDoorSubGrid() {
  const sg = new VoxelCraftGrid(13, 24, 4, { voxelSizeMeters: VS });
  const woodDark = paint('timber', PAL.timberDark);
  const woodMid = paint('timber', PAL.timberMid);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(0, 0, 1, 12, 23, 2, woodMid, 'timber');
  sg.box(0, 0, 0, 12, 2, 3, woodDark, 'timber');
  sg.box(0, 21, 0, 12, 23, 3, woodDark, 'timber');
  sg.box(0, 10, 0, 12, 12, 3, bronzeDark, 'metal');
  sg.box(9, 10, 0, 11, 13, 3, brassGold, 'metal');
  return sg;
}

function buildVentWheelSubGrid() {
  const sg = new VoxelCraftGrid(12, 12, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const copperWarm = paint('metal', PAL.copperWarm);
  const brassGold = paint('metal', PAL.brassGold);

  sg.box(4, 4, 0, 7, 7, 3, bronzeDark, 'metal');
  sg.box(5, 0, 1, 6, 11, 2, copperWarm, 'metal');
  sg.box(0, 5, 1, 11, 6, 2, copperWarm, 'metal');
  sg.box(2, 2, 1, 9, 3, 2, brassGold, 'metal');
  sg.box(2, 8, 1, 9, 9, 2, brassGold, 'metal');
  return sg;
}

function buildHerbVaneSubGrid() {
  const sg = new VoxelCraftGrid(10, 10, 10, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassGold = paint('metal', PAL.brassGold);
  const copperWarm = paint('metal', PAL.copperWarm);

  sg.box(4, 0, 4, 5, 9, 5, bronzeDark, 'metal');
  sg.box(0, 6, 4, 9, 8, 5, brassGold, 'metal');
  sg.box(4, 7, 1, 5, 8, 8, copperWarm, 'metal');
  return sg;
}

function buildMortarSignSubGrid() {
  const sg = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const woodDark = paint('timber', PAL.timberDark);
  const plasterWarm = paint('plaster', PAL.plasterWarm);

  sg.box(2, 9, 1, 3, 10, 2, bronzeDark, 'metal');
  sg.box(6, 9, 1, 7, 10, 2, bronzeDark, 'metal');
  sg.box(1, 0, 1, 8, 8, 2, woodDark, 'timber');
  sg.box(2, 1, 1, 7, 7, 2, plasterWarm, 'plaster');
  sg.box(3, 3, 1, 6, 5, 2, PAL.fluoriteCyan, 'emissive_rune');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.60, metalness: 0.30, groundOffsetY: 0, lodLevel }
  );
  const buffers = subHandle.object3D?.buffers ?? [];
  for (const buf of buffers) {
    buf.materialKey = nodeName;
    buf.name = nodeName;
  }
  const [px, py, pz] = worldPos;
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers,
    children: [],
    userData: Object.freeze({
      kineticNode: nodeName,
      localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
    }),
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childGroup);
}

// =============================================================================
// EXPORTED LAZY BUILD ENTRYPOINT
// =============================================================================

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildApothecaryGrid(paneRecords);

  const rearDoorGrid = buildRearDoorSubGrid();
  const ventGrid = buildVentWheelSubGrid();
  const vaneGrid = buildHerbVaneSubGrid();
  const signGrid = buildMortarSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(rearDoorGrid, REAR_DOOR_NODE);
  ctx?.inspectGrid?.(ventGrid, VENT_NODE);
  ctx?.inspectGrid?.(vaneGrid, VANE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(60), toLocalY(41), toLocalZ(WALL_Z1 + 2.5)]),
      size: Object.freeze([0.52, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(88), toLocalY(41), toLocalZ(WALL_Z1 + 2.5)]),
      size: Object.freeze([0.52, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(32), toLocalY(41), toLocalZ(WALL_Z1 + 2.5)]),
      size: Object.freeze([0.48, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.09,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(116), toLocalY(41), toLocalZ(WALL_Z1 + 2.5)]),
      size: Object.freeze([0.48, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(62), toLocalY(41), toLocalZ(WALL_Z0 - 2.5)]),
      size: Object.freeze([0.52, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(86), toLocalY(41), toLocalZ(WALL_Z0 - 2.5)]),
      size: Object.freeze([0.52, 1.32]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.clothHerb,
      amplitude: 0.09,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(ENV_X0 + 0.5), toLocalY(34), toLocalZ(48)]),
      size: Object.freeze([0.48, 1.04]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.08,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(ENV_X0 + 0.5), toLocalY(34), toLocalZ(76)]),
      size: Object.freeze([0.48, 1.04]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.clothLinen,
      amplitude: 0.08,
      phase: 4.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Attach 4 separable kinetic submeshes (local pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    REAR_DOOR_NODE,
    rearDoorGrid,
    [toLocalX(REAR_DOOR_GX + 6.5), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    [toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VENT_NODE,
    ventGrid,
    [toLocalX(VENT_GX), toLocalY(VENT_GY), toLocalZ(VENT_GZ)],
    [toLocalX(VENT_GX), toLocalY(VENT_GY + 6), toLocalZ(VENT_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VANE_NODE,
    vaneGrid,
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;
