/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_boss_bronze_gate.js
 * Phase 4 (Wave P4B25) Building Upgrade:
 * `c6_lab_boss_bronze_gate` (首领青铜门 / Boss Chamber Relief Bronze Gate).
 *
 * Monumental Subterranean Labyrinth Boss-Sanctum Bronze Gatehouse (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded dark basalt & obsidian terrace plinth (`minY = 0`) with wide `+Z` & `-Z` ceremonial
 *   steps, stepped four-facade corner buttresses, and twin towering basalt bastion pylons (`10.56m` peak)
 *   crowned with crenellated battlements and bronze pyramidal spire caps.
 * - Monumental `+Z` / `-Z` vaulted through-passage (`2.88m` wide x `3.68m` tall, zero glass) framed
 *   by multi-order stepped granite archivolts and topped with three glowing arcane resonance crystal
 *   seal sockets (`emissive_rune` 3x5x3 each) in gilded-bronze claw bezels.
 * - Twin front sanctuary braziers & upper pylon beacon braziers (`emissive_glow` >= 3x3x3),
 *   dry-carved East terrace ceremonial spring channel fed by a bronze gargoyle spout (`waterLayout` v2),
 *   8 narrow lancet leaded-amber windows (`glassPanes`), and 6 crimson-and-bronze imperial banners (`clothParts`).
 * - Walkable single-story interior (`1F 0.40m`) uniting the central vaulted gate passage with
 *   flanking West & East bastion guard chambers.
 * - 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `boss_bronze_gate_left` & `boss_bronze_gate_right` (`actuator` + `rotate`),
 *   `boss_seal_wheel` (`rotate`), and `boss_sanctum_plaque` (`oscillate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_boss_bronze_gate';

const VS = 0.08;
const GRID_W = 164;
const GRID_H = 152;
const GRID_D = 112;

// Grounded occupied footprint envelope: X = 12..151 (11.20m), Z = 12..99 (7.04m)
const ENV_X0 = 12;
const ENV_X1 = 151;
const ENV_Z0 = 12;
const ENV_Z1 = 99;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 82.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 56.0

const GRADE = 0;
const FLOOR1 = 5; // 0.40m ceremonial causeway floor
const PLATE = 80; // 6.40m central gatehouse parapet
const TOWER_TOP = 116; // 9.28m twin bastion tower crowns

const CX = 82;
const CZ = 56;
const BODY_X0 = 16;
const BODY_X1 = 147;
const BODY_Z0 = 22;
const BODY_Z1 = 90;

// East front terrace ceremonial stone spring channel (`waterLayout` v2, dry cavity in voxel grid)
const CHANNEL = Object.freeze({
  x0: 120,
  x1: 136,
  z0: 91,
  z1: 96,
  bottomVox: 6,
  rimVox: 11,
});

// Kinetic submesh anchor coordinates (voxel space)
const LEFT_GATE_NODE = 'boss_bronze_gate_left';
const LEFT_GATE_GX = 65; // hinge X = 65, spans 17v -> 65..82
const LEFT_GATE_GY = FLOOR1 + 1; // 6 -> 0.48m
const LEFT_GATE_GZ = CZ;

const RIGHT_GATE_NODE = 'boss_bronze_gate_right';
const RIGHT_GATE_GX = 99; // hinge X = 99, spans 17v -> 82..99
const RIGHT_GATE_GY = FLOOR1 + 1; // 6 -> 0.48m
const RIGHT_GATE_GZ = CZ;

const SEAL_WHEEL_NODE = 'boss_seal_wheel';
const SEAL_WHEEL_GX = CX;
const SEAL_WHEEL_GY = 63; // 14v tall -> 63..77, centered at 70
const SEAL_WHEEL_GZ = BODY_Z1 + 2; // 92

const PLAQUE_NODE = 'boss_sanctum_plaque';
const PLAQUE_GX = 50;
const PLAQUE_GY = 25; // 11v tall -> 25..36, hung from bracket at Y=36
const PLAQUE_GZ = 95;

const PAL = Object.freeze({
  basaltDeep: 0x2b2d34,
  basaltMid: 0x434752,
  basaltLight: 0x626775,
  graniteTrim: 0x7f8594,
  obsidianDark: 0x1d1a24,
  bronzeDark: 0x5c4727,
  bronzeMid: 0x8f6d34,
  bronzeGold: 0xc99c47,
  verdigrisDark: 0x3b6359,
  verdigrisMid: 0x4f8275,
  ironDark: 0x272a30,
  crimsonBanner: 0x8c2420,
  goldBanner: 0xc49438,
  fireCore: 0xff7b1c,
  fireBright: 0xffba42,
  runeArcane: 0x52d6ff,
  glassTint: 0xdec07a,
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
  shortName: 'boss_bronze_gate',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: BODY_X0,
  b: BODY_X1,
  c: BODY_Z0,
  d: BODY_Z1,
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
    z: toLocalZ(BODY_Z1),
    widthMeters: +(36 * VS).toFixed(4),
    heightMeters: +(46 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_boss_gate_vault',
      name: '首领青铜巨门拱顶穿廊',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(62),
        maxX: toLocalX(101),
        minZ: toLocalZ(BODY_Z0),
        maxZ: toLocalZ(BODY_Z1),
      }),
    }),
    Object.freeze({
      id: 'west_east_bastion_chambers',
      name: '东西双塔卫戍封印室',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(BODY_X0 + 4),
        maxX: toLocalX(BODY_X1 - 4),
        minZ: toLocalZ(BODY_Z0 + 4),
        maxZ: toLocalZ(BODY_Z1 - 4),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'boss_sanctum_channel',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(CHANNEL.x0), toLocalZ(CHANNEL.z0)]),
        Object.freeze([toLocalX(CHANNEL.x1 + 1), toLocalZ(CHANNEL.z0)]),
        Object.freeze([toLocalX(CHANNEL.x1 + 1), toLocalZ(CHANNEL.z1 + 1)]),
        Object.freeze([toLocalX(CHANNEL.x0), toLocalZ(CHANNEL.z1 + 1)]),
      ]),
      bottomY: toLocalY(CHANNEL.bottomVox),
      levelY: toLocalY(CHANNEL.rimVox - 1.5),
      rimY: toLocalY(CHANNEL.rimVox),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'bronze_gargoyle_spout',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(128),
        toLocalY(16),
        toLocalZ(90),
      ]),
      receiver: 'boss_sanctum_channel',
      landingXZ: Object.freeze([
        toLocalX(128),
        toLocalZ(93),
      ]),
      widthM: 0.14,
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LEFT_GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: -1.45,
    speed: 0.72,
    pivot: Object.freeze([toLocalX(LEFT_GATE_GX), toLocalY(LEFT_GATE_GY), toLocalZ(LEFT_GATE_GZ)]),
  }),
  Object.freeze({
    node: RIGHT_GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.45,
    speed: 0.72,
    pivot: Object.freeze([toLocalX(RIGHT_GATE_GX), toLocalY(RIGHT_GATE_GY), toLocalZ(RIGHT_GATE_GZ)]),
  }),
  Object.freeze({
    node: SEAL_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.36,
    pivot: Object.freeze([toLocalX(SEAL_WHEEL_GX), toLocalY(SEAL_WHEEL_GY + 7), toLocalZ(SEAL_WHEEL_GZ)]),
  }),
  Object.freeze({
    node: PLAQUE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.07,
    speed: 1.25,
    pivot: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY + 11), toLocalZ(PLAQUE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_boss_bronze_gate',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_boss_gate_portal',
      label: '首领青铜巨门主拱廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(94) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(BODY_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(72) }) }),
    }),
    Object.freeze({
      id: 'sock_bronze_gate_left',
      label: '左扇绿锈青铜浮雕门扉',
      part: LEFT_GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: toLocalY(FLOOR1), z: toLocalZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: toLocalY(FLOOR1 + 16), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
    }),
    Object.freeze({
      id: 'sock_bronze_gate_right',
      label: '右扇绿锈青铜浮雕门扉',
      part: RIGHT_GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(90), y: toLocalY(FLOOR1), z: toLocalZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(90), y: toLocalY(FLOOR1 + 16), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(90), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
    }),
    Object.freeze({
      id: 'sock_sanctum_water_channel',
      label: '东阶青铜兽首圣泉石渠',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(128), y: toLocalY(FLOOR1), z: toLocalZ(98) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(128), y: toLocalY(CHANNEL.rimVox), z: toLocalZ(CHANNEL.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(128), y: toLocalY(FLOOR1), z: toLocalZ(99) }) }),
    }),
    Object.freeze({
      id: 'sock_west_reliquary_chest',
      label: '西塔封印守卫圣物箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: toLocalY(FLOOR1), z: toLocalZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR1 + 7), z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: toLocalY(FLOOR1), z: toLocalZ(56) }) }),
    }),
    Object.freeze({
      id: 'sock_boss_sanctum_plaque',
      label: '首领封印青铜警示铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(98) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(30), z: toLocalZ(PLAQUE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(99) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_boss_gate_portal',
      kind: 'door',
      socket: 'sock_boss_gate_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 20), toLocalZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'control_bronze_gate_left',
      kind: 'control',
      socket: 'sock_bronze_gate_left',
      node: LEFT_GATE_NODE,
      at: Object.freeze([toLocalX(74), toLocalY(FLOOR1 + 16), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'control_bronze_gate_right',
      kind: 'control',
      socket: 'sock_bronze_gate_right',
      node: RIGHT_GATE_NODE,
      at: Object.freeze([toLocalX(90), toLocalY(FLOOR1 + 16), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'water_sanctum_channel',
      kind: 'water',
      socket: 'sock_sanctum_water_channel',
      at: Object.freeze([toLocalX(128), toLocalY(CHANNEL.rimVox - 1), toLocalZ(93)]),
    }),
    Object.freeze({
      id: 'storage_west_reliquary',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['relic', 'crystal', 'weapon', 'supply']),
      socket: 'sock_west_reliquary_chest',
      at: Object.freeze([toLocalX(32), toLocalY(FLOOR1 + 7), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'text_boss_sanctum_plaque',
      kind: 'text',
      socket: 'sock_boss_sanctum_plaque',
      at: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(30), toLocalZ(PLAQUE_GZ)]),
    }),
  ]),
});

// =============================================================================
// MATERIAL & ARCHITECTURAL HELPERS
// =============================================================================

function makeMats() {
  return {
    basaltDeep: paint('ashlar', PAL.basaltDeep),
    basaltMid: paint('ashlar', PAL.basaltMid),
    basaltLight: paint('ashlar', PAL.basaltLight),
    graniteTrim: paint('ashlar', PAL.graniteTrim),
    obsidianDark: paint('ashlar', PAL.obsidianDark),
    bronzeDark: paint('metal', PAL.bronzeDark),
    bronzeMid: paint('metal', PAL.bronzeMid),
    bronzeGold: paint('metal', PAL.bronzeGold),
    verdigrisDark: paint('metal', PAL.verdigrisDark),
    verdigrisMid: paint('metal', PAL.verdigrisMid),
    ironDark: paint('metal', PAL.ironDark),
    fireCore: PAL.fireCore,
    fireBright: PAL.fireBright,
    runeArcane: PAL.runeArcane,
  };
}

function addLancetWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.graniteTrim, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.bronzeDark, 'metal');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.obsidianDark, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.obsidianDark, 'ashlar');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.bronzeGold, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.bronzeGold, 'metal');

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
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.graniteTrim, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.bronzeDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.obsidianDark, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.obsidianDark, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.bronzeGold, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.bronzeGold, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.46,
    }));
  }
}

function buildSanctumBrazier(g, cx, yBase, cz, mats) {
  g.box(cx - 3, yBase, cz - 3, cx + 3, yBase + 6, cz + 3, mats.obsidianDark, 'ashlar');
  g.box(cx - 4, yBase + 7, cz - 4, cx + 4, yBase + 9, cz + 4, mats.bronzeDark, 'metal');
  g.box(cx - 3, yBase + 10, cz - 3, cx + 3, yBase + 11, cz + 3, mats.bronzeGold, 'metal');
  // 3x4x3 emissive_glow sacrificial flame core
  g.box(cx - 1, yBase + 11, cz - 1, cx + 1, yBase + 14, cz + 1, mats.fireCore, 'emissive_glow');
  g.box(cx, yBase + 13, cz, cx, yBase + 15, cz, mats.fireBright, 'emissive_glow');
}

function buildBossGateGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MONUMENTAL BASALT PLINTH & CEREMONIAL STEPS (minY = 0)
  // ---------------------------------------------------------------------------
  g.box(BODY_X0 - 2, 0, BODY_Z0 - 4, BODY_X1 + 2, FLOOR1, BODY_Z1 + 7, mats.basaltDeep, 'ashlar');
  g.box(BODY_X0 - 2, 2, BODY_Z0 - 4, BODY_X1 + 2, 3, BODY_Z1 + 7, mats.basaltMid, 'ashlar');
  g.box(BODY_X0, FLOOR1, BODY_Z0 - 2, BODY_X1, FLOOR1, BODY_Z1 + 5, mats.basaltLight, 'ashlar');

  // Front +Z & Rear -Z monumental ceremonial stairs touching ENV_Z1=99 and ENV_Z0=12
  g.box(60, 0, 91, 103, 4, 93, mats.graniteTrim, 'ashlar');
  g.box(60, 0, 94, 103, 3, 95, mats.basaltLight, 'ashlar');
  g.box(60, 0, 96, 103, 2, 97, mats.graniteTrim, 'ashlar');
  g.box(60, 0, 98, 103, 1, ENV_Z1, mats.basaltMid, 'ashlar');

  g.box(60, 0, 18, 103, 4, 21, mats.graniteTrim, 'ashlar');
  g.box(60, 0, 15, 103, 3, 17, mats.basaltLight, 'ashlar');
  g.box(60, 0, ENV_Z0, 103, 2, 14, mats.basaltMid, 'ashlar');

  // West & East stepped bastion buttresses grounded to Y = 0 touching ENV_X0=12 & ENV_X1=151
  for (const bz of [28, 56, 84]) {
    g.box(ENV_X0, 0, bz - 4, BODY_X0 - 1, 28, bz + 4, mats.basaltDeep, 'ashlar');
    g.box(ENV_X0 + 2, 29, bz - 3, BODY_X0 - 1, 66, bz + 3, mats.basaltMid, 'ashlar');
    g.box(ENV_X0, 28, bz - 4, ENV_X0 + 2, 29, bz + 4, mats.bronzeGold, 'metal');

    g.box(BODY_X1 + 1, 0, bz - 4, ENV_X1, 28, bz + 4, mats.basaltDeep, 'ashlar');
    g.box(BODY_X1 + 1, 29, bz - 3, ENV_X1 - 2, 66, bz + 3, mats.basaltMid, 'ashlar');
    g.box(ENV_X1 - 2, 28, bz - 4, ENV_X1, 29, bz + 4, mats.bronzeGold, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 2. CENTRAL GATEHOUSE BLOCK & TWIN TOWERING BASTION PYLONS
  // ---------------------------------------------------------------------------
  // Central gatehouse bridge block (X = 56..107, Y = FLOOR1+1..PLATE, Z = BODY_Z0..BODY_Z1)
  g.box(56, FLOOR1 + 1, BODY_Z0, 107, PLATE, BODY_Z1, mats.basaltMid, 'ashlar');
  // Twin flanking bastion pylons (X = 16..56 & 107..147, Y = FLOOR1+1..TOWER_TOP)
  g.box(BODY_X0, FLOOR1 + 1, BODY_Z0, 56, TOWER_TOP, BODY_Z1, mats.basaltMid, 'ashlar');
  g.box(107, FLOOR1 + 1, BODY_Z0, BODY_X1, TOWER_TOP, BODY_Z1, mats.basaltMid, 'ashlar');

  // Carve interior West & East Bastion Guard Chambers (walkable single-story)
  g.clearBox(BODY_X0 + 5, FLOOR1 + 1, BODY_Z0 + 5, 51, 44, BODY_Z1 - 5);
  g.clearBox(112, FLOOR1 + 1, BODY_Z0 + 5, BODY_X1 - 5, 44, BODY_Z1 - 5);
  // Hollow upper tower interiors to keep vertex count crisp
  g.clearBox(BODY_X0 + 5, 48, BODY_Z0 + 5, 51, TOWER_TOP - 4, BODY_Z1 - 5);
  g.clearBox(112, 48, BODY_Z0 + 5, BODY_X1 - 5, TOWER_TOP - 4, BODY_Z1 - 5);

  // Horizontal verdigris-patina & gilded-bronze imperial relief bands around all 4 facades
  for (const [by, col, mat] of [
    [18, mats.obsidianDark, 'ashlar'],
    [20, mats.verdigrisDark, 'metal'],
    [48, mats.bronzeDark, 'metal'],
    [50, mats.bronzeGold, 'metal'],
    [PLATE - 4, mats.verdigrisMid, 'metal'],
    [PLATE, mats.bronzeGold, 'metal'],
  ]) {
    g.box(BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 1, BODY_Z0 + 1, col, mat);
    g.box(BODY_X0 - 1, by, BODY_Z1 - 1, BODY_X1 + 1, by + 1, BODY_Z1 + 1, col, mat);
    g.box(BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X0 + 1, by + 1, BODY_Z1 + 1, col, mat);
    g.box(BODY_X1 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 1, BODY_Z1 + 1, col, mat);
  }
  // Upper pylon bronze entablature bands & stepped pyramidal bronze spire crowns (Y = TOWER_TOP..132)
  for (const [tx0, tx1] of [[BODY_X0, 56], [107, BODY_X1]]) {
    g.box(tx0 - 1, 96, BODY_Z0 - 1, tx1 + 1, 98, BODY_Z1 + 1, mats.verdigrisDark, 'metal');
    g.box(tx0 - 2, TOWER_TOP - 2, BODY_Z0 - 2, tx1 + 2, TOWER_TOP, BODY_Z1 + 2, mats.bronzeDark, 'metal');
    // Crenellated corner merlons
    for (const mx of [tx0 - 1, tx0 + 14, tx1 - 16, tx1 - 2]) {
      g.box(mx, TOWER_TOP + 1, BODY_Z1 - 2, mx + 4, TOWER_TOP + 5, BODY_Z1 + 2, mats.basaltDeep, 'ashlar');
      g.box(mx, TOWER_TOP + 1, BODY_Z0 - 2, mx + 4, TOWER_TOP + 5, BODY_Z0 + 2, mats.basaltDeep, 'ashlar');
    }
    // Stepped bronze pyramidal spire crown (4 steps -> Y = 117..132)
    const tcx = Math.floor((tx0 + tx1) * 0.5);
    g.box(tcx - 14, TOWER_TOP + 1, CZ - 20, tcx + 14, TOWER_TOP + 4, CZ + 20, mats.verdigrisDark, 'metal');
    g.box(tcx - 10, TOWER_TOP + 5, CZ - 14, tcx + 10, TOWER_TOP + 8, CZ + 14, mats.bronzeDark, 'metal');
    g.box(tcx - 6, TOWER_TOP + 9, CZ - 8, tcx + 6, TOWER_TOP + 12, CZ + 8, mats.bronzeMid, 'metal');
    g.box(tcx - 2, TOWER_TOP + 13, CZ - 2, tcx + 2, TOWER_TOP + 16, CZ + 2, mats.bronzeGold, 'metal');
  }
  // Central gatehouse parapet battlements (Y = PLATE+1..PLATE+6)
  for (let mx = 58; mx <= 102; mx += 8) {
    g.box(mx, PLATE + 1, BODY_Z1 - 2, mx + 4, PLATE + 5, BODY_Z1 + 1, mats.basaltDeep, 'ashlar');
    g.box(mx, PLATE + 1, BODY_Z0 - 1, mx + 4, PLATE + 5, BODY_Z0 + 2, mats.basaltDeep, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 3. MONUMENTAL VAULTED THROUGH-PASSAGE, CRYSTAL SEAL SOCKETS & SIDE ARCHES
  // ---------------------------------------------------------------------------
  // Carve monumental +Z to -Z vaulted passage (X = 64..99, Y = FLOOR1+1..FLOOR1+46, ZERO glass)
  for (let dx = -18; dx <= 17; dx += 1) {
    const h = 32 + Math.floor(Math.sqrt(Math.max(0, 324 - dx * dx)) * 0.78);
    g.clearBox(CX + dx, FLOOR1 + 1, BODY_Z0 - 2, CX + dx, FLOOR1 + h, BODY_Z1 + 3);
  }
  // 3D stepped granite & bronze archivolt rings on +Z & -Z facades
  for (let dx = -21; dx <= 20; dx += 1) {
    for (let dy = 0; dy <= 21; dy += 1) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= 17.5 && dist <= 21) {
        const gy = FLOOR1 + 32 + Math.round(dy * 0.78);
        const isGold = dist >= 19.8 || Math.abs(dx) <= 2;
        const col = isGold ? mats.bronzeGold : (Math.abs(dx) % 4 === 0 ? mats.verdigrisMid : mats.obsidianDark);
        const mat = isGold || Math.abs(dx) % 4 === 0 ? 'metal' : 'ashlar';
        g.box(CX + dx, gy, BODY_Z1 - 1, CX + dx, gy, BODY_Z1 + 3, col, mat);
        g.box(CX + dx, gy, BODY_Z0 - 3, CX + dx, gy, BODY_Z0 + 1, col, mat);
      }
    }
  }
  // Heavy bronze door-hinge jamb pilasters inside vault at Z = CZ
  g.box(62, FLOOR1 + 1, CZ - 2, 64, 44, CZ + 2, mats.bronzeDark, 'metal');
  g.box(100, FLOOR1 + 1, CZ - 2, 102, 44, CZ + 2, mats.bronzeDark, 'metal');

  // Carve interior side arches connecting central passage to West & East guard chambers (Z = 48..64)
  g.clearBox(50, FLOOR1 + 1, 48, 65, FLOOR1 + 26, 64);
  g.clearBox(99, FLOOR1 + 1, 48, 114, FLOOR1 + 26, 64);

  // THREE GLOWING RESONANCE CRYSTAL SEAL SOCKETS IN +Z LINTEL (`emissive_rune` 3x5x3 each!)
  for (const sx of [68, CX, 96]) {
    g.box(sx - 3, 55, BODY_Z1 - 1, sx + 3, 63, BODY_Z1 + 3, mats.bronzeDark, 'metal');
    g.box(sx - 2, 56, BODY_Z1 + 1, sx + 2, 62, BODY_Z1 + 3, mats.bronzeGold, 'metal');
    g.box(sx - 1, 57, BODY_Z1 + 1, sx + 1, 61, BODY_Z1 + 3, mats.runeArcane, 'emissive_rune');
  }
  // Bronze axle spindle supporting rotating SEAL_WHEEL_NODE on +Z upper pediment (Y=68..72, Z=90..92)
  g.box(CX - 2, 68, BODY_Z1, CX + 2, 72, SEAL_WHEEL_GZ, mats.bronzeDark, 'metal');

  // ---------------------------------------------------------------------------
  // 4. RECESSED LANCET WINDOWS (8 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wx of [36, 127]) {
    addLancetWindow(g, paneRecords, mats, {
      face: 'front',
      plane: BODY_Z1,
      centerU: wx,
      y0: 66,
      halfW: 4,
      height: 18,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: BODY_Z0,
      centerU: wx,
      y0: 66,
      halfW: 4,
      height: 18,
    });
  }
  for (const wz of [42, 70]) {
    addLancetWindow(g, paneRecords, mats, {
      face: 'left',
      plane: BODY_X0,
      centerU: wz,
      y0: 30,
      halfW: 4,
      height: 18,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'right',
      plane: BODY_X1,
      centerU: wz,
      y0: 30,
      halfW: 4,
      height: 18,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. BRAZIERS, CEREMONIAL SPRING CHANNEL (DRY CAVITY), RELIQUARY & BARS
  // ---------------------------------------------------------------------------
  // Twin Front +Z Sanctuary Braziers flanking main steps (solidly grounded on plinth)
  buildSanctumBrazier(g, 52, FLOOR1 + 1, 93, mats);
  buildSanctumBrazier(g, 111, FLOOR1 + 1, 93, mats);
  // Twin Upper Gatehouse Parapet Beacon Braziers
  buildSanctumBrazier(g, 64, PLATE + 1, 84, mats);
  buildSanctumBrazier(g, 100, PLATE + 1, 84, mats);

  // East Front Terrace Ceremonial Spring Channel (DRY cavity for waterLayout v2!)
  g.box(CHANNEL.x0 - 2, FLOOR1 + 1, CHANNEL.z0 - 2, CHANNEL.x1 + 2, CHANNEL.rimVox, CHANNEL.z1 + 2, mats.obsidianDark, 'ashlar');
  g.box(CHANNEL.x0 - 2, CHANNEL.rimVox, CHANNEL.z0 - 2, CHANNEL.x1 + 2, CHANNEL.rimVox, CHANNEL.z1 + 2, mats.verdigrisMid, 'metal');
  g.clearBox(CHANNEL.x0, CHANNEL.bottomVox + 1, CHANNEL.z0, CHANNEL.x1, CHANNEL.rimVox, CHANNEL.z1);
  g.box(CHANNEL.x0, FLOOR1 + 1, CHANNEL.z0, CHANNEL.x1, CHANNEL.bottomVox, CHANNEL.z1, mats.basaltDeep, 'ashlar');
  // Carved bronze gargoyle water-spout on East bastion front wall (X = 126..130, Y = 14..18, Z = 88..91)
  g.box(126, 14, BODY_Z1 - 2, 130, 18, BODY_Z1 + 1, mats.bronzeDark, 'metal');
  g.box(127, 15, BODY_Z1 + 1, 129, 17, BODY_Z1 + 2, mats.bronzeGold, 'metal');

  // West Guard Chamber Reliquary Chest & Bronze Seal Pedestal
  g.box(26, FLOOR1 + 1, 50, 36, FLOOR1 + 8, 62, mats.bronzeDark, 'metal');
  g.box(27, FLOOR1 + 9, 51, 35, FLOOR1 + 10, 61, mats.bronzeGold, 'metal');
  // East Guard Chamber Ancient Weapon Rack
  g.box(128, FLOOR1 + 1, 50, 138, FLOOR1 + 12, 62, mats.obsidianDark, 'ashlar');
  g.box(129, FLOOR1 + 13, 52, 137, FLOOR1 + 15, 60, mats.verdigrisMid, 'metal');

  // Imperial banner mounting bronze crossbars on Front & Rear facades
  for (const bx of [36, 127]) {
    g.box(bx - 4, 58, BODY_Z1 + 1, bx + 4, 59, BODY_Z1 + 3, mats.bronzeDark, 'metal');
    g.box(bx - 4, 58, BODY_Z0 - 3, bx + 4, 59, BODY_Z0 - 1, mats.bronzeDark, 'metal');
  }
  for (const bx of [58, 105]) {
    g.box(bx - 3, 52, BODY_Z1 + 1, bx + 3, 53, BODY_Z1 + 3, mats.bronzeDark, 'metal');
  }

  // Hanging Boss-Sanctum Warning Plaque Bracket on +Z West Pylon (X = 49..51, Y = 36..38, Z = 91..96)
  g.box(49, 36, BODY_Z1 + 1, 51, 38, PLAQUE_GZ + 1, mats.bronzeDark, 'metal');
  g.box(49, 33, BODY_Z1 + 1, 51, 35, BODY_Z1 + 3, mats.bronzeGold, 'metal');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildBronzeGateLeafSubGrid(isRight) {
  const sg = new VoxelCraftGrid(17, 38, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeMid = paint('metal', PAL.bronzeMid);
  const bronzeGold = paint('metal', PAL.bronzeGold);
  const verdigrisDark = paint('metal', PAL.verdigrisDark);
  const verdigrisMid = paint('metal', PAL.verdigrisMid);

  // Heavy embossed verdigris-patina bronze panel
  sg.box(0, 0, 1, 16, 37, 2, verdigrisDark, 'metal');
  // Outer bronze border stiles & relief rails
  sg.box(0, 0, 0, 16, 2, 3, bronzeDark, 'metal');
  sg.box(0, 35, 0, 16, 37, 3, bronzeDark, 'metal');
  sg.box(0, 0, 0, 2, 37, 3, bronzeMid, 'metal');
  sg.box(14, 0, 0, 16, 37, 3, bronzeMid, 'metal');
  for (const ry of [12, 24]) {
    sg.box(2, ry, 0, 14, ry + 1, 3, bronzeGold, 'metal');
  }
  // Raised verdigris-and-gold relief boss panels
  sg.box(4, 5, 0, 12, 9, 3, verdigrisMid, 'metal');
  sg.box(4, 16, 0, 12, 21, 3, bronzeGold, 'metal');
  sg.box(4, 27, 0, 12, 32, 3, verdigrisMid, 'metal');
  // Massive ring pull on meeting edge
  const pullX = isRight ? 3 : 12;
  sg.box(pullX, 17, 0, pullX + 1, 20, 3, bronzeDark, 'metal');
  return sg;
}

function buildSealWheelSubGrid() {
  const sg = new VoxelCraftGrid(14, 14, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeGold = paint('metal', PAL.bronzeGold);
  const verdigrisMid = paint('metal', PAL.verdigrisMid);
  const c = 6.5;

  for (let x = 0; x < 14; x += 1) {
    for (let y = 0; y < 14; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r <= 2.1) {
        sg.box(x, y, 0, x, y, 3, bronzeDark, 'metal');
      } else if (r >= 4.2 && r <= 6.2) {
        sg.box(x, y, 1, x, y, 2, bronzeGold, 'metal');
      } else if (r > 6.2 && r <= 7.0 && (Math.abs(dx) < 1.3 || Math.abs(dy) < 1.3 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.3)) {
        sg.box(x, y, 1, x, y, 2, bronzeDark, 'metal');
      } else if (r < 4.2 && (Math.abs(dx) < 1.0 || Math.abs(dy) < 1.0)) {
        sg.box(x, y, 1, x, y, 2, verdigrisMid, 'metal');
      }
    }
  }
  return sg;
}

function buildPlaqueSubGrid() {
  const sg = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeGold = paint('metal', PAL.bronzeGold);
  const verdigrisDark = paint('metal', PAL.verdigrisDark);

  sg.box(2, 9, 1, 3, 10, 2, bronzeDark, 'metal');
  sg.box(6, 9, 1, 7, 10, 2, bronzeDark, 'metal');
  sg.box(1, 0, 1, 8, 8, 2, bronzeDark, 'metal');
  sg.box(2, 1, 1, 7, 7, 2, verdigrisDark, 'metal');
  sg.box(4, 2, 1, 5, 6, 2, bronzeGold, 'metal');
  sg.box(3, 4, 1, 6, 4, 2, bronzeGold, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.48, metalness: 0.62, groundOffsetY: 0, lodLevel }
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
  const g = buildBossGateGrid(paneRecords);

  const leftGateGrid = buildBronzeGateLeafSubGrid(false);
  const rightGateGrid = buildBronzeGateLeafSubGrid(true);
  const sealWheelGrid = buildSealWheelSubGrid();
  const plaqueGrid = buildPlaqueSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(leftGateGrid, LEFT_GATE_NODE);
  ctx?.inspectGrid?.(rightGateGrid, RIGHT_GATE_NODE);
  ctx?.inspectGrid?.(sealWheelGrid, SEAL_WHEEL_NODE);
  ctx?.inspectGrid?.(plaqueGrid, PLAQUE_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(36), toLocalY(45), toLocalZ(BODY_Z1 + 3.2)]),
      size: Object.freeze([0.76, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(127), toLocalY(45), toLocalZ(BODY_Z1 + 3.2)]),
      size: Object.freeze([0.76, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(58), toLocalY(41), toLocalZ(BODY_Z1 + 3.2)]),
      size: Object.freeze([0.60, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.goldBanner,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(105), toLocalY(41), toLocalZ(BODY_Z1 + 3.2)]),
      size: Object.freeze([0.60, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.goldBanner,
      amplitude: 0.08,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(36), toLocalY(45), toLocalZ(BODY_Z0 - 3.2)]),
      size: Object.freeze([0.76, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 2.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(127), toLocalY(45), toLocalZ(BODY_Z0 - 3.2)]),
      size: Object.freeze([0.76, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 3.5,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.36,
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
    LEFT_GATE_NODE,
    leftGateGrid,
    [toLocalX(LEFT_GATE_GX + 8.5), toLocalY(LEFT_GATE_GY), toLocalZ(LEFT_GATE_GZ)],
    [toLocalX(LEFT_GATE_GX), toLocalY(LEFT_GATE_GY), toLocalZ(LEFT_GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    RIGHT_GATE_NODE,
    rightGateGrid,
    [toLocalX(RIGHT_GATE_GX - 8.5), toLocalY(RIGHT_GATE_GY), toLocalZ(RIGHT_GATE_GZ)],
    [toLocalX(RIGHT_GATE_GX), toLocalY(RIGHT_GATE_GY), toLocalZ(RIGHT_GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SEAL_WHEEL_NODE,
    sealWheelGrid,
    [toLocalX(SEAL_WHEEL_GX), toLocalY(SEAL_WHEEL_GY), toLocalZ(SEAL_WHEEL_GZ)],
    [toLocalX(SEAL_WHEEL_GX), toLocalY(SEAL_WHEEL_GY + 7), toLocalZ(SEAL_WHEEL_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    PLAQUE_NODE,
    plaqueGrid,
    [toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY), toLocalZ(PLAQUE_GZ)],
    [toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY + 11), toLocalZ(PLAQUE_GZ)],
    lodLevel
  );

  return handle;
}

export default build;
