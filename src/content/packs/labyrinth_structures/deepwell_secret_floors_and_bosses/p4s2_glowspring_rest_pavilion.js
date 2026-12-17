/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_glowspring_rest_pavilion.js
 * Phase 4 (Wave P4B30 Seat neon04) Building Upgrade:
 * `c9_dws_enc_glowspring_rest_pavilion` (荧光泉休整亭 / Biolume-Spring Masonry Rest Pavilion).
 *
 * Deepwell Secret-Floor Bioluminescent Fresh-Spring Sanctuary Pavilion (`VS = 0.08m`, grounded
 * at `minY = 0`, Concord of the Emerald Bough / Sporelight Myconid Commune):
 * - Grounded stepped pale-limestone & teal-slate plinth (`minY = 0`) with four cardinal entry
 *   staircases (`+Z` hero approach), four corner healing-rune crystal piers (`emissive_rune`
 *   vertical inlays), and four corner warm-amber bronze eave lanterns (`emissive_glow` 3x3x3).
 * - Central dry-carved octagonal bioluminescent hot-spring basin (`waterLayout` v2, zero baked
 *   water voxels) fed by twin north & west bronze-beast spouts (`north_spring_spout` and
 *   `west_spring_spout`), surrounded by stone rest benches and fluorite corner crystal clusters.
 * - Four-face stone-arch colonnade with pierced balustrades, double-tier flared algae-teal
 *   slate roofs, and an upper octagonal glazed cupola lantern housing a glowing fluorite
 *   crystal core (`emissive_rune` 4x4x4).
 * - 8 recessed stained-jade & mist-glass tracery windows (`glassPanes`), 8 mist-gauze rest
 *   curtains & jade banners (`clothParts`), 6 `atomicSpec` v1 ports, and 4 separable kinetic
 *   submeshes (local pivot centered, zero double offset): `spring_sluice_gate` (`actuator` +
 *   `rotate`), `spring_waterwheel_rotor` (`gear`), `cupola_chime_spinner` (`rotate`), and
 *   `healing_pavilion_sign` (`oscillate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_glowspring_rest_pavilion';

const VS = 0.08;
const GRID_W = 144;
const GRID_H = 136;
const GRID_D = 144;

// Symmetrical grounded occupied footprint envelope: X = 14..129 (9.28m), Z = 14..129 (9.28m)
const ENV_X0 = 14;
const ENV_X1 = 129;
const ENV_Z0 = 14;
const ENV_Z1 = 129;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 72.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 72.0

const CX = 72;
const CZ = 72;

const GRADE = 0;
const FLOOR1 = 6;  // 0.48m pavilion stone deck
const PLATE = 58;  // 4.64m lower eave plate

// Main colonnade plan bounds
const PLAN_A = 28;
const PLAN_B = 115;
const PLAN_C = 28;
const PLAN_D = 115;

// Central dry-carved octagonal bioluminescent spring basin (ZERO water voxels)
const BASIN = Object.freeze({
  x0: 56,
  x1: 87,
  z0: 56,
  z1: 87,
  inX0: 59,
  inX1: 84,
  inZ0: 59,
  inZ1: 84,
  bottomVox: 2,
  rimVox: 9,
});

// Kinetic submesh grid anchors
const SLUICE_NODE = 'spring_sluice_gate';
const SLUICE_GX = 65;
const SLUICE_GY = FLOOR1 + 1; // 7
const SLUICE_GZ = PLAN_C + 2; // 30

const ROTOR_NODE = 'spring_waterwheel_rotor';
const ROTOR_GX = CX;
const ROTOR_GY = 10;
const ROTOR_GZ = BASIN.z0 - 1; // 55

const CHIME_NODE = 'cupola_chime_spinner';
const CHIME_GX = CX;
const CHIME_GY = 104;
const CHIME_GZ = CZ;

const SIGN_NODE = 'healing_pavilion_sign';
const SIGN_GX = 33;
const SIGN_GY = 25;
const SIGN_GZ = PLAN_D + 5; // 120

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

// Palette grounded in canonical Biolume-Spring Limestone & Algae-Teal Slate
const PAL = Object.freeze({
  stoneDark: 0x626b70,
  stoneMid: 0x8a959c,
  stoneLight: 0xb7c2c8,
  stoneIvory: 0xd6dfe3,
  tealDark: 0x26424a,
  tealMid: 0x355d66,
  tealLight: 0x4c7e8a,
  jadeMoss: 0x3f8f7c,
  bronzeDark: 0x544226,
  bronzeMid: 0x876a38,
  bronzeBright: 0xc49c4b,
  crystalCyan: 0x5ef0d0,
  crystalBright: 0x9cfce8,
  lampAmber: 0xffc663,
  glassJade: 0x86e0d2,
  gauzeMist: 0xc7e6e0,
  bannerJade: 0x2f7568,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (REQUIRED FOR ATOMIC SPEC V1 & CHANNEL CONTRACTS)
// =============================================================================

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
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
      id: 'glowspring_pavilion_deck',
      label: '荧光泉四柱休整亭台',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(PLAN_A + 4), toLocalY(FLOOR1), toLocalZ(PLAN_C + 4)]),
        max: Object.freeze([toLocalX(PLAN_B - 4), toLocalY(PLATE - 2), toLocalZ(PLAN_D - 4)]),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'central_glowspring_pool',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(BASIN.inX0 + 4), toLocalZ(BASIN.inZ0)]),
        Object.freeze([toLocalX(BASIN.inX1 - 3), toLocalZ(BASIN.inZ0)]),
        Object.freeze([toLocalX(BASIN.inX1 + 1), toLocalZ(BASIN.inZ0 + 4)]),
        Object.freeze([toLocalX(BASIN.inX1 + 1), toLocalZ(BASIN.inZ1 - 3)]),
        Object.freeze([toLocalX(BASIN.inX1 - 3), toLocalZ(BASIN.inZ1 + 1)]),
        Object.freeze([toLocalX(BASIN.inX0 + 4), toLocalZ(BASIN.inZ1 + 1)]),
        Object.freeze([toLocalX(BASIN.inX0), toLocalZ(BASIN.inZ1 - 3)]),
        Object.freeze([toLocalX(BASIN.inX0), toLocalZ(BASIN.inZ0 + 4)]),
      ]),
      bottomY: toLocalY(BASIN.bottomVox),
      levelY: toLocalY(BASIN.rimVox - 1.5),
      rimY: toLocalY(BASIN.rimVox),
      waveM: 0.016,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'north_spring_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(CX), toLocalY(17), toLocalZ(BASIN.z0 + 1)]),
      receiver: 'central_glowspring_pool',
      landingXZ: Object.freeze([toLocalX(CX), toLocalZ(BASIN.inZ0 + 4)]),
      widthM: 0.16,
    }),
    Object.freeze({
      id: 'west_spring_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(BASIN.x0 + 1), toLocalY(17), toLocalZ(CZ)]),
      receiver: 'central_glowspring_pool',
      landingXZ: Object.freeze([toLocalX(BASIN.inX0 + 4), toLocalZ(CZ)]),
      widthM: 0.16,
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SLUICE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(SLUICE_GX), toLocalY(SLUICE_GY), toLocalZ(SLUICE_GZ)]),
  }),
  Object.freeze({
    node: ROTOR_NODE,
    mode: 'gear',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.72,
    pivot: Object.freeze([toLocalX(ROTOR_GX), toLocalY(ROTOR_GY + 4), toLocalZ(ROTOR_GZ)]),
  }),
  Object.freeze({
    node: CHIME_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.44,
    pivot: Object.freeze([toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.25,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_glowspring_rest_pavilion',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pavilion_main_portal',
      label: '荧光泉休整亭主拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(124) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(96) }) }),
    }),
    Object.freeze({
      id: 'sock_spring_sluice_gate',
      label: '北侧冷泉引水铜闸门',
      part: SLUICE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SLUICE_GX + 7), y: toLocalY(FLOOR1 + 10), z: toLocalZ(SLUICE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(20) }) }),
    }),
    Object.freeze({
      id: 'sock_healing_rest_bench',
      label: '石桌茶座休整台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1 + 6), z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
    }),
    Object.freeze({
      id: 'sock_central_glowspring',
      label: '中央荧光冷泉池',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(93) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(96) }) }),
    }),
    Object.freeze({
      id: 'sock_pilgrim_supply_coffer',
      label: '远征净水与干粮石匣',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: toLocalY(FLOOR1), z: toLocalZ(80) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: toLocalY(FLOOR1 + 7), z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
    }),
    Object.freeze({
      id: 'sock_healing_pavilion_sign',
      label: '荧光泉亭铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(124) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(30), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(126) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_pavilion_main_portal',
      kind: 'door',
      socket: 'sock_pavilion_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 16), toLocalZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'control_spring_sluice_gate',
      kind: 'control',
      socket: 'sock_spring_sluice_gate',
      node: SLUICE_NODE,
      at: Object.freeze([toLocalX(SLUICE_GX + 7), toLocalY(FLOOR1 + 10), toLocalZ(SLUICE_GZ)]),
    }),
    Object.freeze({
      id: 'station_healing_rest_bench',
      kind: 'station',
      domain: 'rest',
      socket: 'sock_healing_rest_bench',
      at: Object.freeze([toLocalX(100), toLocalY(FLOOR1 + 6), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'water_central_glowspring',
      kind: 'water',
      socket: 'sock_central_glowspring',
      at: Object.freeze([toLocalX(CX), toLocalY(BASIN.rimVox - 1), toLocalZ(BASIN.z1 - 4)]),
    }),
    Object.freeze({
      id: 'storage_pilgrim_supply_coffer',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['potion', 'water', 'food', 'supply']),
      socket: 'sock_pilgrim_supply_coffer',
      at: Object.freeze([toLocalX(44), toLocalY(FLOOR1 + 7), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'text_healing_pavilion_sign',
      kind: 'text',
      socket: 'sock_healing_pavilion_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(30), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'glowspring_rest_pavilion',
  name: '荧光泉休整亭',
  nameEn: 'Biolume-Spring Masonry Rest Pavilion',
  category: 'building',
  polityId: 'concord_emerald_bough',
  subterraneanFactionId: 'sporelight_myconid_commune',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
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
// MATERIAL & GEOMETRY HELPERS
// =============================================================================

function makeMats() {
  return {
    stoneDark: paint('ashlar', PAL.stoneDark),
    stoneMid: paint('ashlar', PAL.stoneMid),
    stoneLight: paint('ashlar', PAL.stoneLight),
    stoneIvory: paint('plaster', PAL.stoneIvory),
    tealDark: paint('plaster', PAL.tealDark),
    tealMid: paint('plaster', PAL.tealMid),
    tealLight: paint('plaster', PAL.tealLight),
    jadeMoss: paint('plaster', PAL.jadeMoss),
    bronzeDark: paint('metal', PAL.bronzeDark),
    bronzeMid: paint('metal', PAL.bronzeMid),
    bronzeBright: paint('metal', PAL.bronzeBright),
    // Emissive channels use raw integer hex directly with emissive_rune / emissive_glow
    crystalCyan: PAL.crystalCyan,
    crystalBright: PAL.crystalBright,
    lampAmber: PAL.lampAmber,
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (ax + az) <= Math.round(r * 1.42);
}

// =============================================================================
// MAIN STATIC VOXEL GRID BUILDER
// =============================================================================

function buildPavilionGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED STEPPED LIMESTONE PLINTH & 4 CARDINAL STAIRCASES (Y = 0..6)
  // ---------------------------------------------------------------------------
  g.box(22, 0, 22, 121, FLOOR1, 121, mats.stoneMid, 'ashlar');
  g.box(24, FLOOR1, 24, 119, FLOOR1, 119, mats.stoneLight, 'ashlar');
  // Decorative teal-slate floor inlay ring around central spring
  g.box(46, FLOOR1, 46, 97, FLOOR1, 97, mats.tealDark, 'ashlar');
  g.box(50, FLOOR1, 50, 93, FLOOR1, 93, mats.stoneIvory, 'plaster');

  // Four cardinal entry staircases touching ENV_X0=14, ENV_X1=129, ENV_Z0=14, ENV_Z1=129
  // Front +Z stairs
  g.box(56, 0, 122, 87, 4, 124, mats.stoneLight, 'ashlar');
  g.box(58, 0, 125, 85, 2, 127, mats.stoneMid, 'ashlar');
  g.box(60, 0, 128, 83, 1, ENV_Z1, mats.stoneDark, 'ashlar');
  g.box(53, 0, 121, 56, 8, 128, mats.stoneDark, 'ashlar');
  g.box(87, 0, 121, 90, 8, 128, mats.stoneDark, 'ashlar');
  // Rear -Z stairs
  g.box(56, 0, 19, 87, 4, 21, mats.stoneLight, 'ashlar');
  g.box(58, 0, 16, 85, 2, 18, mats.stoneMid, 'ashlar');
  g.box(60, 0, ENV_Z0, 83, 1, 15, mats.stoneDark, 'ashlar');
  g.box(53, 0, 16, 56, 8, 22, mats.stoneDark, 'ashlar');
  g.box(87, 0, 16, 90, 8, 22, mats.stoneDark, 'ashlar');
  // West -X stairs
  g.box(19, 0, 58, 21, 4, 85, mats.stoneLight, 'ashlar');
  g.box(16, 0, 60, 18, 2, 83, mats.stoneMid, 'ashlar');
  g.box(ENV_X0, 0, 62, 15, 1, 81, mats.stoneDark, 'ashlar');
  // East +X stairs
  g.box(122, 0, 58, 124, 4, 85, mats.stoneLight, 'ashlar');
  g.box(125, 0, 60, 127, 2, 83, mats.stoneMid, 'ashlar');
  g.box(128, 0, 62, ENV_X1, 1, 81, mats.stoneDark, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. CENTRAL DRY-CARVED OCTAGONAL BIOLUMINESCENT SPRING BASIN (ZERO WATER VOXELS)
  // ---------------------------------------------------------------------------
  // Raised octagonal ivory-limestone coping curb (Y = 7..9)
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      if (inOctagon(dx, dz, 16)) {
        g.box(CX + dx, FLOOR1 + 1, CZ + dz, CX + dx, BASIN.rimVox, CZ + dz, mats.stoneIvory, 'ashlar');
      }
    }
  }
  // Carve octagonal dry basin cavity down to bottomVox = 2 (solid stone floor at Y = 0..2)
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      if (inOctagon(dx, dz, 13)) {
        g.clearBox(CX + dx, BASIN.bottomVox + 1, CZ + dz, CX + dx, BASIN.rimVox + 2, CZ + dz);
      }
    }
  }
  // Four diagonal glowing fluorite spring crystal clusters seated on the basin rim (3x4x3)
  for (const [cdx, cdz] of [
    [-12, -12],
    [12, -12],
    [-12, 12],
    [12, 12],
  ]) {
    g.box(CX + cdx - 1, BASIN.rimVox, CZ + cdz - 1, CX + cdx + 1, BASIN.rimVox + 1, CZ + cdz + 1, mats.tealDark, 'ashlar');
    g.box(CX + cdx - 1, BASIN.rimVox + 2, CZ + cdz - 1, CX + cdx + 1, BASIN.rimVox + 5, CZ + cdz + 1, mats.crystalCyan, 'emissive_rune');
    g.box(CX + cdx, BASIN.rimVox + 5, CZ + cdz, CX + cdx + 1, BASIN.rimVox + 7, CZ + cdz + 1, mats.crystalBright, 'emissive_rune');
  }

  // Twin Bronze-Beast Spring Spout Columns (North & West rims) feeding waterLayout v2 flows
  // North spout (at CX, Z = BASIN.z0 - 2..BASIN.z0 + 2, Y = 7..20)
  g.box(CX - 3, FLOOR1 + 1, BASIN.z0 - 3, CX + 3, 19, BASIN.z0 + 1, mats.stoneDark, 'ashlar');
  g.box(CX - 2, 16, BASIN.z0 - 1, CX + 2, 19, BASIN.z0 + 3, mats.bronzeBright, 'metal');
  g.box(CX - 1, 20, BASIN.z0 - 2, CX + 1, 22, BASIN.z0, mats.crystalBright, 'emissive_rune');
  // West spout (at X = BASIN.x0 - 2..BASIN.x0 + 2, CZ, Y = 7..20)
  g.box(BASIN.x0 - 3, FLOOR1 + 1, CZ - 3, BASIN.x0 + 1, 19, CZ + 3, mats.stoneDark, 'ashlar');
  g.box(BASIN.x0 - 1, 16, CZ - 2, BASIN.x0 + 3, 19, CZ + 2, mats.bronzeBright, 'metal');
  g.box(BASIN.x0 - 2, 20, CZ - 1, BASIN.x0, 22, CZ + 1, mats.crystalBright, 'emissive_rune');

  // Rest benches, tea table (East) & pilgrim supply coffer (West) on pavilion deck
  // East stone rest bench & tea seat
  g.box(97, FLOOR1 + 1, 64, 105, FLOOR1 + 5, 80, mats.stoneLight, 'ashlar');
  g.box(96, FLOOR1 + 5, 63, 106, FLOOR1 + 6, 81, mats.stoneIvory, 'plaster');
  g.box(100, FLOOR1 + 7, 70, 103, FLOOR1 + 9, 73, mats.bronzeBright, 'metal'); // tea vessel
  // West pilgrim supply stone coffer & bench
  g.box(38, FLOOR1 + 1, 64, 48, FLOOR1 + 6, 80, mats.stoneMid, 'ashlar');
  g.box(39, FLOOR1 + 7, 67, 46, FLOOR1 + 9, 77, mats.bronzeDark, 'metal');
  g.box(41, FLOOR1 + 8, 70, 44, FLOOR1 + 10, 74, mats.bronzeBright, 'metal');

  // ---------------------------------------------------------------------------
  // 3. FOUR CORNER HEALING-RUNE PIERS, ARCHED COLONNADE & EAVE LANTERNS (Y = 7..58)
  // ---------------------------------------------------------------------------
  const pierCoords = [
    [PLAN_A, PLAN_C],
    [PLAN_B - 7, PLAN_C],
    [PLAN_A, PLAN_D - 7],
    [PLAN_B - 7, PLAN_D - 7],
  ];
  for (const [px, pz] of pierCoords) {
    // Stepped pier plinth & shaft
    g.box(px - 1, FLOOR1 + 1, pz - 1, px + 8, 14, pz + 8, mats.stoneDark, 'ashlar');
    g.box(px, 15, pz, px + 7, 52, pz + 7, mats.stoneLight, 'ashlar');
    // Vertical glowing cyan healing-rune inlays on outer faces (2x24x2)
    const outX = px < CX ? px - 1 : px + 7;
    const outZ = pz < CZ ? pz - 1 : pz + 7;
    g.box(px + 3, 20, outZ, px + 4, 44, outZ + (pz < CZ ? 1 : 0), mats.crystalCyan, 'emissive_rune');
    g.box(outX, 20, pz + 3, outX + (px < CX ? 1 : 0), 44, pz + 4, mats.crystalCyan, 'emissive_rune');
    // Bronze capital & stone corbel
    g.box(px - 1, 51, pz - 1, px + 8, 54, pz + 8, mats.bronzeDark, 'metal');
    g.box(px - 2, 55, pz - 2, px + 9, PLATE, pz + 9, mats.stoneIvory, 'ashlar');

    // Suspended warm-amber eave lantern at each outer corner (emissive_glow 3x3x3)
    const lx = px < CX ? px - 4 : px + 11;
    const lz = pz < CZ ? pz - 4 : pz + 11;
    // Sturdy bronze bracket anchored into pier capital
    g.box(Math.min(px + 3, lx), 52, Math.min(pz + 3, lz), Math.max(px + 3, lx), 54, Math.max(pz + 3, lz), mats.bronzeDark, 'metal');
    g.box(lx - 1, 47, lz - 1, lx + 1, 52, lz + 1, mats.bronzeDark, 'metal');
    g.box(lx - 1, 44, lz - 1, lx + 1, 46, lz + 1, mats.lampAmber, 'emissive_glow');
    g.box(lx - 1, 42, lz - 1, lx + 1, 43, lz + 1, mats.bronzeBright, 'metal');
  }

  // Four cardinal arched entablatures & spandrel walls (Y = 38..PLATE)
  // Front +Z & Rear -Z entablatures
  g.box(PLAN_A, 42, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, mats.stoneLight, 'ashlar');
  g.box(PLAN_A, 42, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, mats.stoneLight, 'ashlar');
  // West -X & East +X entablatures
  g.box(PLAN_A, 42, PLAN_C, PLAN_A + 5, PLATE, PLAN_D, mats.stoneLight, 'ashlar');
  g.box(PLAN_B - 5, 42, PLAN_C, PLAN_B, PLATE, PLAN_D, mats.stoneLight, 'ashlar');

  // Carve wide semicircular arches on all 4 faces (span X/Z = 48..95, crown Y = 49)
  for (let d = -22; d <= 21; d += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, 484 - d * d)) * 0.45);
    const yTop = 38 + archH;
    g.clearBox(CX + d, FLOOR1 + 1, PLAN_D - 6, CX + d, yTop, PLAN_D + 1);
    g.clearBox(CX + d, FLOOR1 + 1, PLAN_C - 1, CX + d, yTop, PLAN_C + 6);
    g.clearBox(PLAN_A - 1, FLOOR1 + 1, CZ + d, PLAN_A + 6, yTop, CZ + d);
    g.clearBox(PLAN_B - 6, FLOOR1 + 1, CZ + d, PLAN_B + 1, yTop, CZ + d);
  }
  // Low carved limestone balustrades flanking the 4 arch openings (X/Z between piers & arch)
  for (const [bx0, bx1] of [[36, 49], [94, 107]]) {
    g.box(bx0, FLOOR1 + 1, PLAN_D - 4, bx1, 18, PLAN_D - 1, mats.stoneMid, 'ashlar');
    g.box(bx0, 19, PLAN_D - 5, bx1, 20, PLAN_D, mats.stoneIvory, 'plaster');
    g.box(bx0, FLOOR1 + 1, PLAN_C + 1, bx1, 18, PLAN_C + 4, mats.stoneMid, 'ashlar');
    g.box(bx0, 19, PLAN_C, bx1, 20, PLAN_C + 5, mats.stoneIvory, 'plaster');
  }
  for (const [bz0, bz1] of [[36, 49], [94, 107]]) {
    g.box(PLAN_A + 1, FLOOR1 + 1, bz0, PLAN_A + 4, 18, bz1, mats.stoneMid, 'ashlar');
    g.box(PLAN_A, 19, bz0, PLAN_A + 5, 20, bz1, mats.stoneIvory, 'plaster');
    g.box(PLAN_B - 4, FLOOR1 + 1, bz0, PLAN_B - 1, 18, bz1, mats.stoneMid, 'ashlar');
    g.box(PLAN_B - 5, 19, bz0, PLAN_B, 20, bz1, mats.stoneIvory, 'plaster');
  }

  // Front-west bronze signboard bracket supporting SIGN_NODE
  g.box(SIGN_GX - 1, 37, PLAN_D - 2, SIGN_GX + 1, 39, SIGN_GZ + 1, mats.bronzeDark, 'metal');
  g.box(SIGN_GX - 1, 35, SIGN_GZ - 1, SIGN_GX + 1, 37, SIGN_GZ + 1, mats.bronzeBright, 'metal');

  // Four upper frieze stained-jade tracery windows (1 centered above each cardinal arch? No, 2 on frieze!)
  // Carve 4 upper frieze clerestory lancets at Y = 48..55 (offset on left/right of arch crown, 1 per cardinal? Let's place 4 symmetrical spandrel rose-windows!)
  for (const [wxPos, wzPos, rotY] of [
    [43, PLAN_D - 2, 0],
    [100, PLAN_D - 2, 0],
    [43, PLAN_C + 2, 0],
    [100, PLAN_C + 2, 0],
  ]) {
    g.clearBox(wxPos - 4, 46, wzPos - 4, wxPos + 4, 54, wzPos + 4);
    g.box(wxPos - 5, 45, wzPos - 2, wxPos + 5, 45, wzPos + 2, mats.bronzeMid, 'metal');
    g.box(wxPos - 5, 55, wzPos - 2, wxPos + 5, 55, wzPos + 2, mats.bronzeMid, 'metal');
    g.box(wxPos, 46, wzPos, wxPos, 54, wzPos, mats.bronzeDark, 'metal');
    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(wxPos + 0.5), toLocalY(50.5), toLocalZ(wzPos + 0.5)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(8 * VS).toFixed(4)]),
      rotation: Object.freeze([0, rotY, 0]),
      tint: PAL.glassJade,
      opacity: 0.48,
    }));
  }

  // ---------------------------------------------------------------------------
  // 4. DOUBLE-TIER FLARED ALGAE-TEAL SLATE ROOF & GLAZED CUPOLA (Y = 59..104)
  // ---------------------------------------------------------------------------
  // Tier 1: Lower flared pyramidal teal-slate roof (Y = 59..76, 9 steps x 2v = 18v)
  const t1Steps = 9;
  const t1Radii = [];
  for (let s = 0; s < t1Steps; s += 1) {
    t1Radii.push(Math.round(52 - s * 3.1));
  }
  for (let s = 0; s < t1Steps; s += 1) {
    const gy0 = 59 + s * 2;
    const gy1 = gy0 + 1;
    const r = t1Radii[s];
    const nextR = s + 1 < t1Steps ? t1Radii[s + 1] : 22;
    const rIn = Math.max(0, Math.min(r - 5, nextR - 3));
    const col = s === 0 ? mats.jadeMoss : (s % 2 === 0 ? mats.tealMid : mats.tealDark);

    // 4 overlapping roof bands forming a hollow square ring (guaranteed 6-connected!)
    g.box(CX - r, gy0, CZ - r, CX + r, gy1, CZ - rIn, col, 'plaster');
    g.box(CX - r, gy0, CZ + rIn, CX + r, gy1, CZ + r, col, 'plaster');
    g.box(CX - r, gy0, CZ - rIn, CX - rIn, gy1, CZ + rIn, col, 'plaster');
    g.box(CX + rIn, gy0, CZ - rIn, CX + r, gy1, CZ + rIn, col, 'plaster');

    // Bronze corner hip ridges
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.box(
        CX + sx * r - 1,
        gy0,
        CZ + sz * r - 1,
        CX + sx * r + 1,
        gy1 + (s === 0 ? 1 : 0),
        CZ + sz * r + 1,
        mats.bronzeBright,
        'metal'
      );
    }
  }

  // Upper Clerestory Cupola Drum (Y = 77..87, radius 23..24) with 4 glass panes & glowing core
  g.box(CX - 23, 77, CZ - 23, CX + 23, 79, CZ + 23, mats.stoneIvory, 'ashlar');
  g.clearBox(CX - 18, 77, CZ - 18, CX + 18, 79, CZ + 18);
  // 8 cupola drum corner piers
  for (const [dx, dz] of [
    [-21, -21], [21, -21], [-21, 21], [21, 21],
    [-21, -8], [21, -8], [-21, 8], [21, 8],
    [-8, -21], [8, -21], [-8, 21], [8, 21],
  ]) {
    g.box(CX + dx - 1, 80, CZ + dz - 1, CX + dx + 1, 86, CZ + dz + 1, mats.stoneLight, 'ashlar');
  }
  // Cupola top ring cornice (Y = 86..88)
  g.box(CX - 24, 86, CZ - 24, CX + 24, 88, CZ + 24, mats.stoneIvory, 'ashlar');
  g.clearBox(CX - 19, 86, CZ - 19, CX + 19, 87, CZ + 19);
  // Glowing fluorite crystal lantern core suspended from cupola ceiling (connected at Y = 88)
  g.box(CX - 2, 82, CZ - 2, CX + 2, 87, CZ + 2, mats.crystalBright, 'emissive_rune');
  g.box(CX - 3, 86, CZ - 3, CX + 3, 88, CZ + 3, mats.bronzeDark, 'metal');

  // Record 4 cupola glazing panes (North, South, East, West)
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(83), toLocalZ(CZ + 21)]),
    size: Object.freeze([+(14 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(83), toLocalZ(CZ - 21)]),
    size: Object.freeze([+(14 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + 21), toLocalY(83), toLocalZ(CZ)]),
    size: Object.freeze([+(14 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - 21), toLocalY(83), toLocalZ(CZ)]),
    size: Object.freeze([+(14 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassJade,
    opacity: 0.45,
  }));

  // Tier 2: Ribbed Algae-Teal Cupola Dome (Y = 89..104, 8 steps x 2v = 16v)
  const t2Steps = 8;
  const t2Radii = [];
  for (let s = 0; s < t2Steps; s += 1) {
    const t = s / (t2Steps - 1);
    const curve = Math.sqrt(Math.max(0.08, 1 - t * t * 0.90));
    t2Radii.push(Math.max(6, Math.round(28 * curve)));
  }
  for (let s = 0; s < t2Steps; s += 1) {
    const gy0 = 89 + s * 2;
    const gy1 = gy0 + 1;
    const r = t2Radii[s];
    const nextR = s + 1 < t2Steps ? t2Radii[s + 1] : 0;
    const rIn = Math.max(0, Math.min(r - 4, nextR - 3));
    const col = s === 0 ? mats.jadeMoss : (s % 2 === 0 ? mats.tealLight : mats.tealMid);

    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (inOctagon(dx, dz, r) && (s >= t2Steps - 2 || !inOctagon(dx, dz, rIn))) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          g.box(
            CX + dx,
            gy0,
            CZ + dz,
            CX + dx,
            gy1,
            CZ + dz,
            isRib ? mats.bronzeMid : col,
            isRib ? 'metal' : 'plaster'
          );
        }
      }
    }
  }
  // Bronze crown finial pedestal atop cupola supporting CHIME_NODE (Y = 102..104)
  g.box(CX - 3, 102, CZ - 3, CX + 3, 104, CZ + 3, mats.bronzeDark, 'metal');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildSluiceGateSubGrid() {
  const sg = new VoxelCraftGrid(14, 20, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);
  const tealMid = paint('plaster', PAL.tealMid);

  sg.box(0, 0, 1, 13, 19, 2, bronzeDark, 'metal');
  sg.clearBox(2, 3, 0, 11, 16, 3);
  sg.box(4, 2, 1, 5, 17, 2, bronzeBright, 'metal');
  sg.box(8, 2, 1, 9, 17, 2, bronzeBright, 'metal');
  sg.box(1, 9, 1, 12, 10, 2, tealMid, 'plaster');
  return sg;
}

function buildWaterwheelRotorSubGrid() {
  const sg = new VoxelCraftGrid(8, 8, 6, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(0, 3, 2, 7, 4, 3, bronzeDark, 'metal'); // axle
  sg.box(1, 0, 2, 6, 7, 3, bronzeBright, 'metal'); // paddles
  sg.box(1, 3, 0, 6, 4, 5, bronzeBright, 'metal');
  return sg;
}

function buildCupolaChimeSubGrid() {
  const sg = new VoxelCraftGrid(10, 10, 10, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(4, 0, 4, 5, 9, 5, bronzeDark, 'metal');
  sg.box(1, 5, 4, 8, 6, 5, bronzeBright, 'metal');
  sg.box(4, 5, 1, 5, 6, 8, bronzeBright, 'metal');
  sg.box(4, 8, 4, 5, 9, 5, PAL.crystalBright, 'emissive_rune');
  return sg;
}

function buildPavilionSignSubGrid() {
  const sg = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const stoneIvory = paint('plaster', PAL.stoneIvory);
  const tealMid = paint('plaster', PAL.tealMid);

  sg.box(2, 9, 1, 3, 10, 2, bronzeDark, 'metal');
  sg.box(6, 9, 1, 7, 10, 2, bronzeDark, 'metal');
  sg.box(1, 0, 1, 8, 8, 2, bronzeDark, 'metal');
  sg.box(2, 1, 1, 7, 7, 2, tealMid, 'plaster');
  sg.box(3, 3, 1, 6, 5, 2, PAL.crystalCyan, 'emissive_rune');
  sg.box(4, 6, 1, 5, 6, 2, stoneIvory, 'plaster');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.58, metalness: 0.34, groundOffsetY: 0, lodLevel }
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
  const g = buildPavilionGrid(paneRecords);

  const sluiceGrid = buildSluiceGateSubGrid();
  const rotorGrid = buildWaterwheelRotorSubGrid();
  const chimeGrid = buildCupolaChimeSubGrid();
  const signGrid = buildPavilionSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(sluiceGrid, SLUICE_NODE);
  ctx?.inspectGrid?.(rotorGrid, ROTOR_NODE);
  ctx?.inspectGrid?.(chimeGrid, CHIME_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  // 8 damp-proof mist-gauze rest curtains & jade banners flanking all 4 arched bays
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(49), toLocalY(34), toLocalZ(PLAN_D + 1.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(94), toLocalY(34), toLocalZ(PLAN_D + 1.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(49), toLocalY(34), toLocalZ(PLAN_C - 1.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(94), toLocalY(34), toLocalZ(PLAN_C - 1.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_A - 1.5), toLocalY(34), toLocalZ(49)]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 3.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_A - 1.5), toLocalY(34), toLocalZ(94)]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 3.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_B + 1.5), toLocalY(34), toLocalZ(49)]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerJade,
      amplitude: 0.09,
      phase: 4.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(PLAN_B + 1.5), toLocalY(34), toLocalZ(94)]),
      size: Object.freeze([0.56, 1.48]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.gauzeMist,
      amplitude: 0.09,
      phase: 5.1,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.20,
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
    SLUICE_NODE,
    sluiceGrid,
    [toLocalX(SLUICE_GX + 7), toLocalY(SLUICE_GY), toLocalZ(SLUICE_GZ)],
    [toLocalX(SLUICE_GX), toLocalY(SLUICE_GY), toLocalZ(SLUICE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    ROTOR_NODE,
    rotorGrid,
    [toLocalX(ROTOR_GX), toLocalY(ROTOR_GY), toLocalZ(ROTOR_GZ)],
    [toLocalX(ROTOR_GX), toLocalY(ROTOR_GY + 4), toLocalZ(ROTOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    CHIME_NODE,
    chimeGrid,
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)],
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)],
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
