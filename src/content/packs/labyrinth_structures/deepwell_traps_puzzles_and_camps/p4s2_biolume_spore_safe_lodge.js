/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_biolume_spore_safe_lodge.js
 * Phase 4 (Wave P4B26 Seat neon02) Building Upgrade:
 * `c11_trp_biolume_spore_safe_lodge` (荧光菌安全营 / Mid Stratum Biolume Spore Safe Lodge).
 *
 * Deepwell Mid-Stratum Bioluminescent Fungal Safe Camp (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded blue-grey slate & mossy stone terrace plinth (`minY = 0`) with wide `+Z` slate entry
 *   steps, four corner stone buttresses sprouting giant symbiotic bioluminescent shelf-mushrooms,
 *   and twin front warm-amber expedition lantern pillars (`emissive_glow` 3x3x3).
 * - Damp-proof fungal-timber & mossy-slate lodge walls crowned by an overhanging stepped indigo-violet
 *   giant mushroom-cap dome roof (`8.40m` peak) studded with glowing cyan-teal bioluminescent cap spots
 *   and under-eave gill ribs (`emissive_rune` >= 2x2x2), plus a rear-east drying-stove chimney.
 * - Walkable single-story refuge interior (`1F 0.40m`) featuring expedition bunk beds, herbalist
 *   antidote workbench, damp-proof drying stove (`emissive_glow` 4x3x3), and supply chests.
 * - Dry-carved East terrace dew-collector & spore-filter spring basin fed by a fungal-leaf eave spout
 *   (`waterLayout` v2), 8 leaded-amber glazed windows (`glassPanes`), 6 mycelium spore-filter curtains
 *   & Emerald Bough banners (`clothParts`), and 4 separable kinetic submeshes (local pivot centered,
 *   zero double offset): `spore_lodge_rear_door` (`actuator` + `rotate`), `spore_filter_fan` (`gear`),
 *   `dew_chime_spinner` (`rotate`), and `expedition_camp_sign` (`oscillate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_biolume_spore_safe_lodge';

const VS = 0.08;
const GRID_W = 148;
const GRID_H = 128;
const GRID_D = 132;

// Grounded occupied footprint envelope: X = 12..135 (9.92m), Z = 14..117 (8.32m)
const ENV_X0 = 12;
const ENV_X1 = 135;
const ENV_Z0 = 14;
const ENV_Z1 = 117;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 74.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 66.0

const GRADE = 0;
const FLOOR1 = 5; // 0.40m walkable refuge floor
const PLATE = 58; // 4.64m fungal-cap eaves height

const CX = 74;
const WALL_X0 = 26;
const WALL_X1 = 121;
const WALL_Z0 = 22;
const WALL_Z1 = 100;
const LODGE_MID_Z = 61;

// East front terrace dew-collector & spore-filter spring basin (`waterLayout` v2, dry cavity)
const BASIN = Object.freeze({
  x0: 104,
  x1: 118,
  z0: 102,
  z1: 108,
  bottomVox: 6,
  rimVox: 11,
});

// Kinetic submesh anchor coordinates (voxel space)
const REAR_DOOR_NODE = 'spore_lodge_rear_door';
const REAR_DOOR_GX = 67;
const REAR_DOOR_GY = FLOOR1 + 1; // 6 -> 0.48m
const REAR_DOOR_GZ = WALL_Z0 + 1; // 23

const FAN_NODE = 'spore_filter_fan';
const FAN_GX = CX;
const FAN_GY = 41; // 12v tall -> 41..53, centered at 47
const FAN_GZ = WALL_Z1 + 2; // 102

const SPINNER_NODE = 'dew_chime_spinner';
const SPINNER_GX = CX;
const SPINNER_GY = 104; // 10v tall -> 104..114, atop mushroom dome crown
const SPINNER_GZ = LODGE_MID_Z;

const SIGN_NODE = 'expedition_camp_sign';
const SIGN_GX = 56;
const SIGN_GY = 25; // 11v tall -> 25..36, hung from timber bracket at Y=36
const SIGN_GZ = 106;

const PAL = Object.freeze({
  slateDeep: 0x383e47,
  slateMid: 0x525a66,
  slateLight: 0x707987,
  mossTeal: 0x35695b,
  mossBright: 0x4b8a76,
  fungalWoodDark: 0x45353d,
  fungalWoodMid: 0x634b57,
  fungalWoodLight: 0x826573,
  capIndigoDeep: 0x2d2957,
  capVioletMid: 0x433b7a,
  capVioletLight: 0x5d52a1,
  gillPale: 0x8bc9c4,
  stalkIvory: 0xc9cfc4,
  bronzeDark: 0x6e532b,
  brassWarm: 0xc29340,
  ironDark: 0x2a2d33,
  bunkCloth: 0x5a7052,
  lampAmber: 0xffb342,
  stoveEmber: 0xff7a21,
  sporeCyan: 0x3ef0d8,
  glassTint: 0xe6be73,
  curtainTeal: 0x5aa396,
  bannerEmerald: 0x3b785c,
});

function toLocalX(gx) {
  return +((gx - OCC_MID_X) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - OCC_MID_Z) * VS).toFixed(4);
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  shortName: 'biolume_spore_safe_lodge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1) * VS).toFixed(4)]),
  door: Object.freeze({
    x: toLocalX(CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(WALL_Z1),
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(30 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'spore_safe_lodge_sanctuary',
      name: '荧光菌安全营药草案与防潮避难厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WALL_X0 + 4),
        maxX: toLocalX(WALL_X1 - 4),
        minZ: toLocalZ(WALL_Z0 + 4),
        maxZ: toLocalZ(WALL_Z1 - 4),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'spore_dew_filter_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(BASIN.x0), toLocalZ(BASIN.z0)]),
        Object.freeze([toLocalX(BASIN.x1 + 1), toLocalZ(BASIN.z0)]),
        Object.freeze([toLocalX(BASIN.x1 + 1), toLocalZ(BASIN.z1 + 1)]),
        Object.freeze([toLocalX(BASIN.x0), toLocalZ(BASIN.z1 + 1)]),
      ]),
      bottomY: toLocalY(BASIN.bottomVox),
      levelY: toLocalY(BASIN.rimVox - 1.5),
      rimY: toLocalY(BASIN.rimVox),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'fungal_eave_dew_spout',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(111),
        toLocalY(16),
        toLocalZ(101),
      ]),
      receiver: 'spore_dew_filter_basin',
      landingXZ: Object.freeze([
        toLocalX(111),
        toLocalZ(105),
      ]),
      widthM: 0.12,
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
    node: FAN_NODE,
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.65,
    pivot: Object.freeze([toLocalX(FAN_GX), toLocalY(FAN_GY + 6), toLocalZ(FAN_GZ)]),
  }),
  Object.freeze({
    node: SPINNER_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.48,
    pivot: Object.freeze([toLocalX(SPINNER_GX), toLocalY(SPINNER_GY), toLocalZ(SPINNER_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.3,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_biolume_spore_safe_lodge',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_spore_main_portal',
      label: '荧光菌安全营主门廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(111) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(90) }) }),
    }),
    Object.freeze({
      id: 'sock_spore_rear_door',
      label: '后侧防潮菌木气闸门',
      part: REAR_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(30) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(REAR_DOOR_GX + 7), y: toLocalY(FLOOR1 + 12), z: toLocalZ(REAR_DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(16) }) }),
    }),
    Object.freeze({
      id: 'sock_herbal_antidote_bench',
      label: '孢子解毒药草案台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1 + 9), z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(72) }) }),
    }),
    Object.freeze({
      id: 'sock_dew_filter_basin',
      label: '东阶集露净水过滤槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(111), y: toLocalY(FLOOR1), z: toLocalZ(113) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(111), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(111), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
    }),
    Object.freeze({
      id: 'sock_expedition_supply_chest',
      label: '远征队防潮补给木箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(FLOOR1 + 7), z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(50), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
    }),
    Object.freeze({
      id: 'sock_expedition_camp_sign',
      label: '翠枝远征安全营木牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(30), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_spore_main_portal',
      kind: 'door',
      socket: 'sock_spore_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 15), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_spore_rear_door',
      kind: 'control',
      socket: 'sock_spore_rear_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toLocalX(REAR_DOOR_GX + 7), toLocalY(FLOOR1 + 12), toLocalZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_herbal_antidote',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_herbal_antidote_bench',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 9), toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'water_dew_filter_basin',
      kind: 'water',
      socket: 'sock_dew_filter_basin',
      at: Object.freeze([toLocalX(111), toLocalY(BASIN.rimVox - 1), toLocalZ(105)]),
    }),
    Object.freeze({
      id: 'storage_expedition_supply',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['herb', 'potion', 'food', 'supply']),
      socket: 'sock_expedition_supply_chest',
      at: Object.freeze([toLocalX(38), toLocalY(FLOOR1 + 7), toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'text_expedition_camp_sign',
      kind: 'text',
      socket: 'sock_expedition_camp_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(30), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

// =============================================================================
// MATERIAL & BIOME HELPERS
// =============================================================================

function makeMats() {
  return {
    slateDeep: paint('ashlar', PAL.slateDeep),
    slateMid: paint('ashlar', PAL.slateMid),
    slateLight: paint('ashlar', PAL.slateLight),
    mossTeal: paint('plaster', PAL.mossTeal),
    mossBright: paint('plaster', PAL.mossBright),
    fungalWoodDark: paint('timber', PAL.fungalWoodDark),
    fungalWoodMid: paint('timber', PAL.fungalWoodMid),
    fungalWoodLight: paint('timber', PAL.fungalWoodLight),
    capIndigoDeep: paint('plaster', PAL.capIndigoDeep),
    capVioletMid: paint('plaster', PAL.capVioletMid),
    capVioletLight: paint('plaster', PAL.capVioletLight),
    gillPale: paint('plaster', PAL.gillPale),
    stalkIvory: paint('ashlar', PAL.stalkIvory),
    bronzeDark: paint('metal', PAL.bronzeDark),
    brassWarm: paint('metal', PAL.brassWarm),
    ironDark: paint('metal', PAL.ironDark),
    bunkCloth: paint('plaster', PAL.bunkCloth),
    lampAmber: PAL.lampAmber,
    stoveEmber: PAL.stoveEmber,
    sporeCyan: PAL.sporeCyan,
  };
}

function addFungalTimberWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.slateLight, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.fungalWoodDark, 'timber');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.fungalWoodMid, 'timber');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.fungalWoodMid, 'timber');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.brassWarm, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.brassWarm, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.46,
    }));
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.slateLight, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.fungalWoodDark, 'timber');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.fungalWoodMid, 'timber');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.fungalWoodMid, 'timber');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.brassWarm, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.brassWarm, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.46,
    }));
  }
}

function buildSymbioticMushroomCluster(g, cx, cz, topY, mats) {
  // Grounded stone & root buttress base down to Y = 0
  g.box(cx - 4, 0, cz - 4, cx + 4, 14, cz + 4, mats.slateDeep, 'ashlar');
  g.box(cx - 4, 12, cz - 4, cx + 4, 15, cz + 4, mats.mossTeal, 'plaster');
  // Thick pale fungal stalk rising to topY
  g.box(cx - 2, 15, cz - 2, cx + 2, topY - 4, cz + 2, mats.stalkIvory, 'ashlar');
  // Glowing cyan bioluminescent gill underside (`emissive_rune` 4x2x4!)
  g.box(cx - 3, topY - 4, cz - 3, cx + 3, topY - 3, cz + 3, mats.sporeCyan, 'emissive_rune');
  // Indigo-violet domed cap
  g.box(cx - 5, topY - 2, cz - 5, cx + 5, topY, cz + 5, mats.capVioletMid, 'plaster');
  g.box(cx - 3, topY + 1, cz - 3, cx + 3, topY + 2, cz + 3, mats.capVioletLight, 'plaster');
}

function buildWarmLanternPost(g, cx, cz, mats) {
  g.box(cx - 3, 0, cz - 3, cx + 3, 5, cz + 3, mats.slateDeep, 'ashlar');
  g.box(cx - 2, 6, cz - 2, cx + 2, 17, cz + 2, mats.fungalWoodDark, 'timber');
  g.box(cx - 3, 16, cz - 3, cx + 3, 18, cz + 3, mats.bronzeDark, 'metal');
  g.box(cx - 2, 19, cz - 2, cx - 2, 23, cz - 2, mats.ironDark, 'metal');
  g.box(cx + 2, 19, cz - 2, cx + 2, 23, cz - 2, mats.ironDark, 'metal');
  g.box(cx - 2, 19, cz + 2, cx - 2, 23, cz + 2, mats.ironDark, 'metal');
  g.box(cx + 2, 19, cz + 2, cx + 2, 23, cz + 2, mats.ironDark, 'metal');
  // Warm amber expedition camp lantern core (3x3x3 emissive_glow)
  g.box(cx - 1, 19, cz - 1, cx + 1, 21, cz + 1, mats.lampAmber, 'emissive_glow');
  g.box(cx - 3, 23, cz - 3, cx + 3, 24, cz + 3, mats.bronzeDark, 'metal');
  g.box(cx - 2, 25, cz - 2, cx + 2, 26, cz + 2, mats.capVioletMid, 'plaster');
}

function inEllipseOct(dx, dz, rx, rz) {
  const nx = Math.abs(dx) / rx;
  const nz = Math.abs(dz) / rz;
  const qx = Math.floor(nx * 4) / 4;
  const qz = Math.floor(nz * 4) / 4;
  return nx <= 1.0 && nz <= 1.0 && qx + qz <= 1.38;
}

function buildSporeLodgeGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MOSSY-SLATE TERRACE PLINTH & ENTRY STEPS (minY = 0)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0 - 6, 0, WALL_Z0 - 4, WALL_X1 + 6, FLOOR1, WALL_Z1 + 10, mats.slateDeep, 'ashlar');
  g.box(WALL_X0 - 6, 3, WALL_Z0 - 4, WALL_X1 + 6, 4, WALL_Z1 + 10, mats.mossTeal, 'plaster');
  g.box(WALL_X0 - 4, FLOOR1, WALL_Z0 - 2, WALL_X1 + 4, FLOOR1, WALL_Z1 + 8, mats.slateLight, 'ashlar');

  // Front +Z wide slate entry steps descending to Y = 0 touching ENV_Z1 = 117
  g.box(58, 0, 108, 89, 4, 110, mats.slateLight, 'ashlar');
  g.box(58, 0, 111, 89, 3, 112, mats.slateMid, 'ashlar');
  g.box(58, 0, 113, 89, 2, 114, mats.slateLight, 'ashlar');
  g.box(58, 0, 115, 89, 1, ENV_Z1, mats.slateMid, 'ashlar');
  // Cheek walls flanking steps (touching warm lantern pillars at X=53 & X=94)
  g.box(56, 0, 102, 57, 6, 114, mats.slateDeep, 'ashlar');
  g.box(90, 0, 102, 91, 6, 114, mats.slateDeep, 'ashlar');
  // Connect lantern pillars & east basin cleanly on plinth
  g.box(49, 0, 102, 57, FLOOR1, 114, mats.slateDeep, 'ashlar');
  g.box(90, 0, 102, 98, FLOOR1, 114, mats.slateDeep, 'ashlar');

  // Rear -Z service steps & mossy stone buttresses touching ENV_Z0 = 14
  g.box(65, 0, 17, 82, 4, 21, mats.slateLight, 'ashlar');
  g.box(65, 0, ENV_Z0, 82, 2, 16, mats.slateMid, 'ashlar');
  for (const bx of [32, 56, 91, 115]) {
    g.box(bx - 3, 0, ENV_Z0, bx + 3, 18, WALL_Z0 - 1, mats.slateDeep, 'ashlar');
    g.box(bx - 3, 18, ENV_Z0, bx + 3, 20, WALL_Z0 - 1, mats.mossBright, 'plaster');
  }

  // Four Corner Symbiotic Bioluminescent Giant Shelf-Mushrooms touching ENV_X0=12 & ENV_X1=135
  // Extend plinth bridges so all 4 corner mushrooms are 100% 6-connected to the lodge
  g.box(ENV_X0, 0, 22, WALL_X0, FLOOR1 + 2, 34, mats.slateDeep, 'ashlar');
  g.box(ENV_X0, 0, 86, WALL_X0, FLOOR1 + 2, 98, mats.slateDeep, 'ashlar');
  g.box(WALL_X1, 0, 22, ENV_X1, FLOOR1 + 2, 34, mats.slateDeep, 'ashlar');
  g.box(WALL_X1, 0, 86, ENV_X1, FLOOR1 + 2, 98, mats.slateDeep, 'ashlar');

  buildSymbioticMushroomCluster(g, 18, 28, 36, mats);
  buildSymbioticMushroomCluster(g, 18, 92, 32, mats);
  buildSymbioticMushroomCluster(g, 129, 28, 36, mats);
  buildSymbioticMushroomCluster(g, 129, 92, 32, mats);

  // ---------------------------------------------------------------------------
  // 2. DAMP-PROOF FUNGAL-TIMBER & MOSSY-SLATE LODGE SHELL (Y = 6..PLATE)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 3, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 3, WALL_X1, PLATE, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 3, PLATE, WALL_Z1, mats.slateMid, 'ashlar');
  g.box(WALL_X1 - 3, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.slateMid, 'ashlar');

  // Horizontal moss & fungal-timber stringcourses around all 4 facades
  for (const [by, col, mat] of [
    [16, mats.mossTeal, 'plaster'],
    [18, mats.fungalWoodDark, 'timber'],
    [39, mats.fungalWoodMid, 'timber'],
    [54, mats.fungalWoodDark, 'timber'],
    [PLATE, mats.gillPale, 'plaster'],
  ]) {
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z1 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X0 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
  }
  // Vertical fungal-timber framing posts on Front & Rear
  for (const px of [WALL_X0 + 2, 58, 89, WALL_X1 - 2]) {
    g.box(px - 2, FLOOR1 + 1, WALL_Z1 - 3, px + 2, PLATE, WALL_Z1 + 2, mats.fungalWoodDark, 'timber');
    g.box(px - 2, FLOOR1 + 1, WALL_Z0 - 2, px + 2, PLATE, WALL_Z0 + 2, mats.fungalWoodDark, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. +Z TIMBER-ARCHED REFUGE PORTAL & -Z AIRLOCK DOORWAY
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z portal (X = 62..85, Y = FLOOR1+1..FLOOR1+30, ZERO glass)
  for (let dx = -12; dx <= 11; dx += 1) {
    const h = 23 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.65);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 4, CX + dx, FLOOR1 + h, WALL_Z1 + 3);
  }
  g.box(59, FLOOR1 + 1, WALL_Z1 - 1, 61, FLOOR1 + 32, WALL_Z1 + 3, mats.fungalWoodMid, 'timber');
  g.box(86, FLOOR1 + 1, WALL_Z1 - 1, 88, FLOOR1 + 32, WALL_Z1 + 3, mats.fungalWoodMid, 'timber');
  g.box(58, FLOOR1 + 31, WALL_Z1 - 1, 89, FLOOR1 + 35, WALL_Z1 + 4, mats.fungalWoodDark, 'timber');
  // Glowing cyan spore-ward bar inlaid above doorway
  g.box(68, FLOOR1 + 32, WALL_Z1 + 3, 79, FLOOR1 + 34, WALL_Z1 + 4, mats.sporeCyan, 'emissive_rune');
  // Central bronze axle mounting for FAN_NODE above portal (Y = 45..49, Z = WALL_Z1..102)
  g.box(CX - 2, 45, WALL_Z1, CX + 2, 49, FAN_GZ, mats.bronzeDark, 'metal');

  // Carve rear -Z airlock service doorway (X = 67..81, Y = FLOOR1+1..FLOOR1+25)
  g.clearBox(67, FLOOR1 + 1, WALL_Z0 - 2, 81, FLOOR1 + 25, WALL_Z0 + 5);
  g.box(65, FLOOR1 + 1, WALL_Z0 - 1, 66, FLOOR1 + 27, WALL_Z0 + 2, mats.fungalWoodDark, 'timber');
  g.box(82, FLOOR1 + 1, WALL_Z0 - 1, 83, FLOOR1 + 27, WALL_Z0 + 2, mats.fungalWoodDark, 'timber');
  g.box(64, FLOOR1 + 26, WALL_Z0 - 2, 84, FLOOR1 + 29, WALL_Z0 + 2, mats.fungalWoodMid, 'timber');

  // ---------------------------------------------------------------------------
  // 4. RECESSED GLAZED EXPEDITION WINDOWS (8 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wx of [42, 105]) {
    addFungalTimberWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wx,
      y0: 22,
      halfW: 5,
      height: 14,
    });
    addFungalTimberWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wx,
      y0: 22,
      halfW: 5,
      height: 14,
    });
  }
  for (const wz of [44, 78]) {
    addFungalTimberWindow(g, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wz,
      y0: 22,
      halfW: 5,
      height: 14,
    });
    addFungalTimberWindow(g, paneRecords, mats, {
      face: 'right',
      plane: WALL_X1,
      centerU: wz,
      y0: 22,
      halfW: 5,
      height: 14,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. GIANT BIOLUMINESCENT MUSHROOM-CAP DOME ROOF & STOVE CHIMNEY (Y = 59..108)
  // ---------------------------------------------------------------------------
  // Glowing cyan bioluminescent under-eave gill ring (Y = 59..60)
  for (let dz = -44; dz <= 44; dz += 1) {
    for (let dx = -54; dx <= 54; dx += 1) {
      if (inEllipseOct(dx, dz, 54, 44) && !inEllipseOct(dx, dz, 44, 34)) {
        const isGlowRib = ((Math.abs(dx) + Math.abs(dz)) % 12) < 3;
        g.box(
          CX + dx,
          59,
          LODGE_MID_Z + dz,
          CX + dx,
          60,
          LODGE_MID_Z + dz,
          isGlowRib ? mats.sporeCyan : mats.gillPale,
          isGlowRib ? 'emissive_rune' : 'plaster'
        );
      }
    }
  }
  // Stepped indigo-violet mushroom-cap dome (14 steps x 3v = 42v -> Y = 61..102)
  const capSteps = 14;
  const stepRadii = [];
  for (let s = 0; s < capSteps; s += 1) {
    const t = s / (capSteps - 1);
    const curve = Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    stepRadii.push([Math.max(8, Math.round(56 * curve)), Math.max(8, Math.round(46 * curve))]);
  }
  for (let s = 0; s < capSteps; s += 1) {
    const gy0 = 61 + s * 3;
    const gy1 = gy0 + 2;
    const [rx, rz] = stepRadii[s];
    const nextR = s + 1 < capSteps ? stepRadii[s + 1] : [0, 0];
    const rxIn = Math.max(0, Math.min(rx - 6, nextR[0] - 4));
    const rzIn = Math.max(0, Math.min(rz - 6, nextR[1] - 4));
    const capCol = s < 3 ? mats.capIndigoDeep : (s % 3 === 0 ? mats.capVioletLight : mats.capVioletMid);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (inEllipseOct(dx, dz, rx, rz) && (s >= capSteps - 2 || !inEllipseOct(dx, dz, rxIn, rzIn))) {
          g.box(CX + dx, gy0, LODGE_MID_Z + dz, CX + dx, gy1, LODGE_MID_Z + dz, capCol, 'plaster');
        }
      }
    }
  }
  // Luminous cyan bioluminescent cap-spots flush-inlaid into the outer mushroom dome surface (3x3x3 clusters)
  for (const [sx, sy, sz] of [
    [CX - 35, 76, LODGE_MID_Z + 29],
    [CX + 35, 76, LODGE_MID_Z + 29],
    [CX - 35, 76, LODGE_MID_Z - 29],
    [CX + 35, 76, LODGE_MID_Z - 29],
    [CX, 88, LODGE_MID_Z + 33],
    [CX, 88, LODGE_MID_Z - 33],
  ]) {
    g.box(sx - 1, sy, sz - 1, sx + 1, sy + 2, sz + 1, mats.sporeCyan, 'emissive_rune');
  }
  // Crown pedestal atop dome supporting SPINNER_NODE (Y = 102..104)
  g.box(CX - 3, 102, LODGE_MID_Z - 3, CX + 3, 104, LODGE_MID_Z + 3, mats.bronzeDark, 'metal');

  // Rear-East Damp-Proof Drying Stove Chimney (X = 114..122, Z = 26..34, Y = 0..108)
  g.box(114, 0, 26, 122, 60, 34, mats.slateDeep, 'ashlar');
  g.box(115, 61, 27, 121, 106, 33, mats.slateMid, 'ashlar');
  g.box(114, 104, 26, 122, 107, 34, mats.bronzeDark, 'metal');
  g.clearBox(117, 86, 29, 119, 108, 31); // hollow open flue

  // ---------------------------------------------------------------------------
  // 6. INTERIOR: DRYING STOVE, HERBALIST ANTIDOTE TABLE, BUNKS & DEW BASIN
  // ---------------------------------------------------------------------------
  // Rear-East Damp-Proof Drying Stove (X = 102..114, Z = 28..38)
  g.box(102, FLOOR1 + 1, 28, 114, FLOOR1 + 16, 38, mats.slateDeep, 'ashlar');
  g.clearBox(105, FLOOR1 + 2, 31, 111, FLOOR1 + 10, 39);
  g.box(106, FLOOR1 + 2, 32, 110, FLOOR1 + 5, 35, mats.stoveEmber, 'emissive_glow');
  g.box(107, FLOOR1 + 5, 33, 109, FLOOR1 + 7, 34, mats.lampAmber, 'emissive_glow');

  // Central Herbalist Antidote Workbench (X = 68..80, Z = 54..62)
  g.box(68, FLOOR1 + 1, 54, 80, FLOOR1 + 8, 62, mats.fungalWoodMid, 'timber');
  g.box(70, FLOOR1 + 9, 56, 72, FLOOR1 + 11, 58, mats.sporeCyan, 'emissive_rune'); // glowing antidote flask
  g.box(75, FLOOR1 + 9, 56, 78, FLOOR1 + 10, 60, mats.brassWarm, 'metal');

  // West Expedition Bunk Beds & Supply Chests (X = 32..44, Z = 36..72)
  g.box(32, FLOOR1 + 1, 36, 44, FLOOR1 + 7, 48, mats.fungalWoodDark, 'timber');
  g.box(33, FLOOR1 + 8, 37, 43, FLOOR1 + 9, 47, mats.brassWarm, 'metal');
  g.box(32, FLOOR1 + 1, 54, 44, FLOOR1 + 6, 72, mats.fungalWoodMid, 'timber');
  g.box(33, FLOOR1 + 7, 56, 43, FLOOR1 + 8, 70, mats.bunkCloth, 'plaster');

  // East Front Terrace Dew-Collector & Spore-Filter Basin (DRY cavity for waterLayout v2!)
  g.box(BASIN.x0 - 2, FLOOR1 + 1, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, mats.slateDeep, 'ashlar');
  g.box(BASIN.x0 - 2, BASIN.rimVox, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, mats.mossBright, 'plaster');
  g.clearBox(BASIN.x0, BASIN.bottomVox + 1, BASIN.z0, BASIN.x1, BASIN.rimVox, BASIN.z1);
  g.box(BASIN.x0, FLOOR1 + 1, BASIN.z0, BASIN.x1, BASIN.bottomVox, BASIN.z1, mats.slateMid, 'ashlar');
  // Fungal-leaf eave dew conduit spout on East front wall (X = 109..113, Y = 14..18, Z = 99..102)
  g.box(109, 14, WALL_Z1 - 1, 113, 18, WALL_Z1 + 1, mats.mossTeal, 'plaster');
  g.box(110, 15, WALL_Z1 + 1, 112, 17, WALL_Z1 + 2, mats.gillPale, 'plaster');

  // ---------------------------------------------------------------------------
  // 7. FRONT WARM AMBER EXPEDITION LANTERN PILLARS, CURTAIN BARS & SIGN BRACKET
  // ---------------------------------------------------------------------------
  buildWarmLanternPost(g, 53, 111, mats);
  buildWarmLanternPost(g, 94, 111, mats);

  // Curtain & banner mounting crossbars
  for (const bx of [58, 89]) {
    g.box(bx - 3, 44, WALL_Z1 + 1, bx + 3, 45, WALL_Z1 + 4, mats.fungalWoodDark, 'timber');
  }
  for (const bx of [34, 113]) {
    g.box(bx - 3, 46, WALL_Z1 + 1, bx + 3, 47, WALL_Z1 + 3, mats.fungalWoodDark, 'timber');
  }
  for (const bx of [54, 93]) {
    g.box(bx - 3, 44, WALL_Z0 - 3, bx + 3, 45, WALL_Z0 - 1, mats.fungalWoodDark, 'timber');
  }

  // Hanging Expedition Camp Sign Bracket on +Z West Porch Post (X = 55..57, Y = 36..38, Z = 101..107)
  g.box(55, 36, WALL_Z1 + 1, 57, 38, SIGN_GZ + 1, mats.fungalWoodDark, 'timber');
  g.box(55, 33, WALL_Z1 + 1, 57, 35, WALL_Z1 + 3, mats.brassWarm, 'metal');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearDoorSubGrid() {
  const sg = new VoxelCraftGrid(15, 24, 4, { voxelSizeMeters: VS });
  const woodDark = paint('timber', PAL.fungalWoodDark);
  const woodMid = paint('timber', PAL.fungalWoodMid);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassWarm = paint('metal', PAL.brassWarm);

  sg.box(0, 0, 1, 14, 23, 2, woodMid, 'timber');
  for (const y of [2, 11, 20]) {
    sg.box(0, y, 0, 14, y + 1, 3, bronzeDark, 'metal');
  }
  sg.box(0, 0, 0, 1, 23, 3, woodDark, 'timber');
  sg.box(13, 0, 0, 14, 23, 3, woodDark, 'timber');
  sg.box(10, 11, 0, 11, 13, 3, brassWarm, 'metal');
  return sg;
}

function buildFilterFanSubGrid() {
  const sg = new VoxelCraftGrid(12, 12, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassWarm = paint('metal', PAL.brassWarm);
  const gillPale = paint('plaster', PAL.gillPale);
  const c = 5.5;

  for (let x = 0; x < 12; x += 1) {
    for (let y = 0; y < 12; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r <= 1.8) {
        sg.box(x, y, 0, x, y, 3, bronzeDark, 'metal');
      } else if (r >= 4.2 && r <= 5.6) {
        sg.box(x, y, 1, x, y, 2, brassWarm, 'metal');
      } else if (r < 4.2 && (Math.abs(dx) < 1.1 || Math.abs(dy) < 1.1)) {
        sg.box(x, y, 1, x, y, 2, gillPale, 'plaster');
      }
    }
  }
  return sg;
}

function buildDewSpinnerSubGrid() {
  const sg = new VoxelCraftGrid(10, 10, 10, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassWarm = paint('metal', PAL.brassWarm);
  const gillPale = paint('plaster', PAL.gillPale);

  sg.box(4, 0, 4, 5, 9, 5, bronzeDark, 'metal');
  sg.box(1, 5, 4, 8, 6, 5, brassWarm, 'metal');
  sg.box(4, 5, 1, 5, 6, 8, brassWarm, 'metal');
  sg.box(1, 3, 4, 2, 5, 5, gillPale, 'plaster');
  sg.box(7, 3, 4, 8, 5, 5, gillPale, 'plaster');
  sg.box(4, 3, 1, 5, 5, 2, gillPale, 'plaster');
  sg.box(4, 3, 7, 5, 5, 8, gillPale, 'plaster');
  return sg;
}

function buildCampSignSubGrid() {
  const sg = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const woodDark = paint('timber', PAL.fungalWoodDark);
  const bannerEmerald = paint('plaster', PAL.bannerEmerald);
  const brassWarm = paint('metal', PAL.brassWarm);

  sg.box(2, 9, 1, 3, 10, 2, bronzeDark, 'metal');
  sg.box(6, 9, 1, 7, 10, 2, bronzeDark, 'metal');
  sg.box(1, 0, 1, 8, 8, 2, woodDark, 'timber');
  sg.box(2, 1, 1, 7, 7, 2, bannerEmerald, 'plaster');
  sg.box(4, 2, 1, 5, 6, 2, brassWarm, 'metal');
  sg.box(3, 4, 1, 6, 5, 2, brassWarm, 'metal');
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
  const g = buildSporeLodgeGrid(paneRecords);

  const rearDoorGrid = buildRearDoorSubGrid();
  const fanGrid = buildFilterFanSubGrid();
  const spinnerGrid = buildDewSpinnerSubGrid();
  const signGrid = buildCampSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(rearDoorGrid, REAR_DOOR_NODE);
  ctx?.inspectGrid?.(fanGrid, FAN_NODE);
  ctx?.inspectGrid?.(spinnerGrid, SPINNER_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(58), toLocalY(35), toLocalZ(WALL_Z1 + 4.2)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(89), toLocalY(35), toLocalZ(WALL_Z1 + 4.2)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(34), toLocalY(37), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.09,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(113), toLocalY(37), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.09,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(35), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.60, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 2.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(93), toLocalY(35), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.60, 1.44]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.curtainTeal,
      amplitude: 0.09,
      phase: 3.5,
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
    [toLocalX(REAR_DOOR_GX + 7.5), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    [toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    FAN_NODE,
    fanGrid,
    [toLocalX(FAN_GX), toLocalY(FAN_GY), toLocalZ(FAN_GZ)],
    [toLocalX(FAN_GX), toLocalY(FAN_GY + 6), toLocalZ(FAN_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SPINNER_NODE,
    spinnerGrid,
    [toLocalX(SPINNER_GX), toLocalY(SPINNER_GY), toLocalZ(SPINNER_GZ)],
    [toLocalX(SPINNER_GX), toLocalY(SPINNER_GY), toLocalZ(SPINNER_GZ)],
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
