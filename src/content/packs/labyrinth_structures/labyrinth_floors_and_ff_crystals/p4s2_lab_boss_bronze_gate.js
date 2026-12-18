/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_boss_bronze_gate.js
 * Session 5 Unified Variant B Building Upgrade (0.0625m):
 * `c6_lab_boss_bronze_gate` (首领青铜门 / Boss Chamber Relief Bronze Gate).
 *
 * Monumental Subterranean Labyrinth Boss-Sanctum Bronze Gatehouse (`VS = 0.0625m`, grounded at `minY = 0`):
 * - Grounded dark basalt & obsidian terrace plinth (`minY = 0`) with wide `+Z` & `-Z` ceremonial
 *   steps, stepped four-facade corner buttresses via `ArchitecturalRelief`, and twin towering
 *   basalt bastion pylons (`10.625m` peak) crowned with crenellated battlements and bronze pyramidal spires.
 * - Monumental `+Z` / `-Z` vaulted through-passage (`2.88m` wide x `3.68m` tall, zero glass) framed
 *   by multi-order `archRing` granite/bronze archivolts and topped with three glowing arcane resonance
 *   crystal seal sockets (`emissive_rune`) in gilded-bronze claw bezels.
 * - Twin front sanctuary braziers & upper pylon beacon braziers (`emissive_glow`),
 *   dry-carved East terrace ceremonial spring channel fed by a bronze gargoyle spout (`waterLayout` v2),
 *   8 narrow lancet leaded-amber windows (`glassPanes`), and 6 crimson-and-bronze imperial banners (`clothParts`).
 * - Walkable single-story interior uniting the central vaulted gate passage with flanking West & East
 *   bastion guard chambers.
 * - 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `boss_bronze_gate_left` & `boss_bronze_gate_right` (`actuator` + `rotate`),
 *   `boss_seal_wheel` (`rotate`), and `boss_sanctum_plaque` (`oscillate`).
 */

import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_lab_boss_bronze_gate';

const VS = 0.0625; // 1/16m (6.25cm) unified Variant B resolution (S = 1.28x)
const GRID_W = 210;
const GRID_H = 196;
const GRID_D = 144;

const S = (v) => Math.round(v * 1.28);

// Grounded occupied footprint envelope: X = 15..193 (11.1875m), Z = 15..127 (7.0625m)
const ENV_X0 = 15;
const ENV_X1 = 193;
const ENV_Z0 = 15;
const ENV_Z1 = 127;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 104.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 71.5

const GRADE = 0;
const FLOOR1 = 6;       // 0.375m ceremonial causeway floor
const PLATE = 102;      // 6.375m central gatehouse parapet
const TOWER_TOP = 148;  // 9.25m twin bastion tower crowns (spire top y=169 -> 10.625m)

const CX = 105;
const CZ = 72;
const BODY_X0 = 20;
const BODY_X1 = 188;
const BODY_Z0 = 28;
const BODY_Z1 = 115;

// East front terrace ceremonial stone spring channel (`waterLayout` v2, dry cavity in voxel grid)
const CHANNEL = Object.freeze({
  x0: 154,
  x1: 174,
  z0: 116,
  z1: 123,
  bottomVox: 8,
  rimVox: 14,
});

// Kinetic submesh anchor coordinates (voxel space)
const LEFT_GATE_NODE = 'boss_bronze_gate_left';
const LEFT_GATE_GX = 83;
const LEFT_GATE_GY = FLOOR1 + 1;
const LEFT_GATE_GZ = CZ;

const RIGHT_GATE_NODE = 'boss_bronze_gate_right';
const RIGHT_GATE_GX = 127;
const RIGHT_GATE_GY = FLOOR1 + 1;
const RIGHT_GATE_GZ = CZ;

const SEAL_WHEEL_NODE = 'boss_seal_wheel';
const SEAL_WHEEL_GX = CX;
const SEAL_WHEEL_GY = 81;
const SEAL_WHEEL_GZ = BODY_Z1 + 3;

const PLAQUE_NODE = 'boss_sanctum_plaque';
const PLAQUE_GX = 64;
const PLAQUE_GY = 32;
const PLAQUE_GZ = 122;

const PAL = Object.freeze({
  basaltDeep: 0x2b2d34,
  basaltDamp: 0x23262e,
  basaltMid: 0x434752,
  basaltWeather: 0x525764,
  basaltLight: 0x626775,
  graniteTrim: 0x7f8594,
  granitePale: 0x959ba8,
  obsidianDark: 0x1d1a24,
  bronzeDark: 0x5c4727,
  bronzeAged: 0x735931,
  bronzeMid: 0x8f6d34,
  bronzeGold: 0xc99c47,
  verdigrisDeep: 0x2f524a,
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
    widthMeters: +(46 * VS).toFixed(4),
    heightMeters: +(59 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_boss_gate_vault',
      name: '首领青铜巨门拱顶穿廊',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(79),
        maxX: toLocalX(129),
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
        minX: toLocalX(BODY_X0 + 5),
        maxX: toLocalX(BODY_X1 - 5),
        minZ: toLocalZ(BODY_Z0 + 5),
        maxZ: toLocalZ(BODY_Z1 - 5),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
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
    pivot: Object.freeze([toLocalX(SEAL_WHEEL_GX), toLocalY(SEAL_WHEEL_GY + 9), toLocalZ(SEAL_WHEEL_GZ)]),
  }),
  Object.freeze({
    node: PLAQUE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.07,
    speed: 1.25,
    pivot: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY + 14), toLocalZ(PLAQUE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_boss_bronze_gate',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_boss_gate_portal',
      label: '首领青铜巨门主拱廊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(120) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(BODY_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(92) }) }),
    }),
    Object.freeze({
      id: 'sock_bronze_gate_left',
      label: '左扇绿锈青铜浮雕门扉',
      part: LEFT_GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(95), y: toLocalY(FLOOR1), z: toLocalZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(95), y: toLocalY(FLOOR1 + 20), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(95), y: toLocalY(FLOOR1), z: toLocalZ(59) }) }),
    }),
    Object.freeze({
      id: 'sock_bronze_gate_right',
      label: '右扇绿锈青铜浮雕门扉',
      part: RIGHT_GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(115), y: toLocalY(FLOOR1), z: toLocalZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(115), y: toLocalY(FLOOR1 + 20), z: toLocalZ(CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(115), y: toLocalY(FLOOR1), z: toLocalZ(59) }) }),
    }),
    Object.freeze({
      id: 'sock_sanctum_water_channel',
      label: '东阶青铜兽首圣泉石渠',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(164), y: toLocalY(FLOOR1), z: toLocalZ(125) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(164), y: toLocalY(CHANNEL.rimVox), z: toLocalZ(CHANNEL.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(164), y: toLocalY(FLOOR1), z: toLocalZ(127) }) }),
    }),
    Object.freeze({
      id: 'sock_west_reliquary_chest',
      label: '西塔封印守卫圣物箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR1), z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: toLocalY(FLOOR1 + 9), z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(72) }) }),
    }),
    Object.freeze({
      id: 'sock_boss_sanctum_plaque',
      label: '首领封印青铜警示铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(125) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(38), z: toLocalZ(PLAQUE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(127) }) }),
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
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 26), toLocalZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'control_bronze_gate_left',
      kind: 'control',
      socket: 'sock_bronze_gate_left',
      node: LEFT_GATE_NODE,
      at: Object.freeze([toLocalX(95), toLocalY(FLOOR1 + 20), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'control_bronze_gate_right',
      kind: 'control',
      socket: 'sock_bronze_gate_right',
      node: RIGHT_GATE_NODE,
      at: Object.freeze([toLocalX(115), toLocalY(FLOOR1 + 20), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'water_sanctum_channel',
      kind: 'water',
      socket: 'sock_sanctum_water_channel',
      at: Object.freeze([toLocalX(164), toLocalY(CHANNEL.rimVox - 1), toLocalZ(119)]),
    }),
    Object.freeze({
      id: 'storage_west_reliquary',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['relic', 'crystal', 'weapon', 'supply']),
      socket: 'sock_west_reliquary_chest',
      at: Object.freeze([toLocalX(41), toLocalY(FLOOR1 + 9), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'text_boss_sanctum_plaque',
      kind: 'text',
      socket: 'sock_boss_sanctum_plaque',
      at: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(38), toLocalZ(PLAQUE_GZ)]),
    }),
  ]),
});

// =============================================================================
// MATERIAL & ARCHITECTURAL HELPERS
// =============================================================================

function makeMats() {
  return {
    basaltDeep: paint('ashlar', PAL.basaltDeep),
    basaltDamp: paint('ashlar', PAL.basaltDamp),
    basaltMid: paint('ashlar', PAL.basaltMid),
    basaltWeather: paint('ashlar', PAL.basaltWeather),
    basaltLight: paint('ashlar', PAL.basaltLight),
    graniteTrim: paint('ashlar', PAL.graniteTrim),
    granitePale: paint('ashlar', PAL.granitePale),
    obsidianDark: paint('ashlar', PAL.obsidianDark),
    bronzeDark: paint('metal', PAL.bronzeDark),
    bronzeAged: paint('metal', PAL.bronzeAged),
    bronzeMid: paint('metal', PAL.bronzeMid),
    bronzeGold: paint('metal', PAL.bronzeGold),
    verdigrisDeep: paint('metal', PAL.verdigrisDeep),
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
    const zMin = Math.min(plane - 4, plane + outDir * 3);
    const zMax = Math.max(plane - 4, plane + outDir * 3);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, mats.granitePale, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 3, mats.bronzeDark, 'metal');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, mats.obsidianDark, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir * 2, mats.obsidianDark, 'ashlar');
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
    const xMin = Math.min(plane - 4, plane + outDir * 3);
    const xMax = Math.max(plane - 4, plane + outDir * 3);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, mats.granitePale, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 3, y1 + 3, centerU + halfW + 2, mats.bronzeDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir * 2, y1, centerU - halfW, mats.obsidianDark, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 1, mats.obsidianDark, 'ashlar');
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
  g.box(cx - 4, yBase, cz - 4, cx + 4, yBase + 8, cz + 4, mats.obsidianDark, 'ashlar');
  g.box(cx - 5, yBase + 9, cz - 5, cx + 5, yBase + 11, cz + 5, mats.bronzeDark, 'metal');
  g.box(cx - 4, yBase + 12, cz - 4, cx + 4, yBase + 14, cz + 4, mats.bronzeGold, 'metal');
  // Emissive_glow sacrificial flame core
  g.box(cx - 2, yBase + 14, cz - 2, cx + 2, yBase + 18, cz + 2, mats.fireCore, 'emissive_glow');
  g.box(cx - 1, yBase + 17, cz - 1, cx + 1, yBase + 20, cz + 1, mats.fireBright, 'emissive_glow');
}

function buildBossGateGrid(paneRecords) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MONUMENTAL BASALT PLINTH & CEREMONIAL STEPS (minY = 0)
  // ---------------------------------------------------------------------------
  g.box(BODY_X0 - 3, 0, BODY_Z0 - 5, BODY_X1 + 3, 2, BODY_Z1 + 9, mats.basaltDamp, 'ashlar');
  g.box(BODY_X0 - 3, 3, BODY_Z0 - 5, BODY_X1 + 3, FLOOR1, BODY_Z1 + 9, mats.basaltDeep, 'ashlar');
  g.box(BODY_X0 - 2, 4, BODY_Z0 - 5, BODY_X1 + 2, 5, BODY_Z1 + 9, mats.basaltMid, 'ashlar');
  g.box(BODY_X0, FLOOR1, BODY_Z0 - 3, BODY_X1, FLOOR1, BODY_Z1 + 6, mats.basaltLight, 'ashlar');

  // Front +Z & Rear -Z monumental ceremonial stairs touching ENV_Z1=127 and ENV_Z0=15
  g.box(77, 0, 116, 132, 5, 119, mats.graniteTrim, 'ashlar');
  g.box(77, 0, 120, 132, 4, 122, mats.basaltLight, 'ashlar');
  g.box(77, 0, 123, 132, 3, 124, mats.granitePale, 'ashlar');
  g.box(77, 0, 125, 132, 1, ENV_Z1, mats.basaltMid, 'ashlar');

  g.box(77, 0, 23, 132, 5, 27, mats.graniteTrim, 'ashlar');
  g.box(77, 0, 19, 132, 4, 22, mats.basaltLight, 'ashlar');
  g.box(77, 0, ENV_Z0, 132, 2, 18, mats.basaltMid, 'ashlar');

  // West & East stepped bastion buttresses grounded to Y = 0 touching ENV_X0=15 & ENV_X1=193
  for (const bz of [36, 72, 107]) {
    g.box(ENV_X0, 0, bz - 5, BODY_X0 - 1, 36, bz + 5, mats.basaltDeep, 'ashlar');
    g.box(ENV_X0 + 2, 37, bz - 4, BODY_X0 - 1, 84, bz + 4, mats.basaltWeather, 'ashlar');
    g.box(ENV_X0, 36, bz - 5, ENV_X0 + 3, 37, bz + 5, mats.bronzeGold, 'metal');

    g.box(BODY_X1 + 1, 0, bz - 5, ENV_X1, 36, bz + 5, mats.basaltDeep, 'ashlar');
    g.box(BODY_X1 + 1, 37, bz - 4, ENV_X1 - 2, 84, bz + 4, mats.basaltWeather, 'ashlar');
    g.box(ENV_X1 - 3, 36, bz - 5, ENV_X1, 37, bz + 5, mats.bronzeGold, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 2. CENTRAL GATEHOUSE BLOCK & TWIN TOWERING BASTION PYLONS
  // ---------------------------------------------------------------------------
  g.box(72, FLOOR1 + 1, BODY_Z0, 137, 46, BODY_Z1, mats.basaltMid, 'ashlar');
  g.box(72, 47, BODY_Z0, 137, PLATE, BODY_Z1, mats.basaltWeather, 'ashlar');

  g.box(BODY_X0, FLOOR1 + 1, BODY_Z0, 72, 56, BODY_Z1, mats.basaltMid, 'ashlar');
  g.box(BODY_X0, 57, BODY_Z0, 72, TOWER_TOP, BODY_Z1, mats.basaltWeather, 'ashlar');
  g.box(137, FLOOR1 + 1, BODY_Z0, BODY_X1, 56, BODY_Z1, mats.basaltMid, 'ashlar');
  g.box(137, 57, BODY_Z0, BODY_X1, TOWER_TOP, BODY_Z1, mats.basaltWeather, 'ashlar');

  // Carve interior West & East Bastion Guard Chambers (walkable single-story)
  g.clearBox(BODY_X0 + 6, FLOOR1 + 1, BODY_Z0 + 6, 65, 56, BODY_Z1 - 6);
  g.clearBox(143, FLOOR1 + 1, BODY_Z0 + 6, BODY_X1 - 6, 56, BODY_Z1 - 6);
  // Upper tower interiors kept solid (sealed/unwalkable core) to avoid hidden interior face bloat

  // ArchitecturalRelief 6.25cm stepped piers on Front (+Z), Rear (-Z), Left (-X), Right (+X)
  const frontStamp = wallFrame(g, 'front', BODY_Z1);
  const rearStamp = wallFrame(g, 'rear', BODY_Z0);
  const leftStamp = wallFrame(g, 'left', BODY_X0);
  const rightStamp = wallFrame(g, 'right', BODY_X1);

  for (const px of [BODY_X0 + 4, 74, 136, BODY_X1 - 4]) {
    steppedPier(frontStamp, { center: px, base: FLOOR1 + 1, spring: PLATE - 2, half: 4, stone: mats.basaltDeep, trim: mats.bronzeGold });
    steppedPier(rearStamp, { center: px, base: FLOOR1 + 1, spring: PLATE - 2, half: 4, stone: mats.basaltDeep, trim: mats.bronzeGold });
  }
  for (const pz of [36, 107]) {
    steppedPier(leftStamp, { center: pz, base: FLOOR1 + 1, spring: TOWER_TOP - 4, half: 3, stone: mats.basaltDeep, trim: mats.verdigrisMid });
    steppedPier(rightStamp, { center: pz, base: FLOOR1 + 1, spring: TOWER_TOP - 4, half: 3, stone: mats.basaltDeep, trim: mats.verdigrisMid });
  }

  // Horizontal verdigris-patina & gilded-bronze imperial relief bands around all 4 facades
  for (const [by, col, mat] of [
    [23, mats.obsidianDark, 'ashlar'],
    [26, mats.verdigrisDeep, 'metal'],
    [61, mats.bronzeAged, 'metal'],
    [64, mats.bronzeGold, 'metal'],
    [PLATE - 5, mats.verdigrisMid, 'metal'],
    [PLATE, mats.bronzeGold, 'metal'],
  ]) {
    g.box(BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 2, BODY_Z0 + 1, col, mat);
    g.box(BODY_X0 - 1, by, BODY_Z1 - 1, BODY_X1 + 1, by + 2, BODY_Z1 + 1, col, mat);
    g.box(BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X0 + 1, by + 2, BODY_Z1 + 1, col, mat);
    g.box(BODY_X1 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 2, BODY_Z1 + 1, col, mat);
  }

  // Upper pylon bronze entablature bands & stepped pyramidal bronze spire crowns (Y = TOWER_TOP..169)
  for (const [tx0, tx1] of [[BODY_X0, 72], [137, BODY_X1]]) {
    g.box(tx0 - 1, 123, BODY_Z0 - 1, tx1 + 1, 126, BODY_Z1 + 1, mats.verdigrisDark, 'metal');
    g.box(tx0 - 3, TOWER_TOP - 3, BODY_Z0 - 3, tx1 + 3, TOWER_TOP, BODY_Z1 + 3, mats.bronzeDark, 'metal');
    // Crenellated corner merlons
    for (const mx of [tx0 - 1, tx0 + 18, tx1 - 21, tx1 - 3]) {
      g.box(mx, TOWER_TOP + 1, BODY_Z1 - 3, mx + 5, TOWER_TOP + 6, BODY_Z1 + 3, mats.basaltDeep, 'ashlar');
      g.box(mx, TOWER_TOP + 1, BODY_Z0 - 3, mx + 5, TOWER_TOP + 6, BODY_Z0 + 3, mats.basaltDeep, 'ashlar');
    }
    // Stepped bronze pyramidal spire crown (Y = 149..169 -> 10.625m peak)
    const tcx = Math.floor((tx0 + tx1) * 0.5);
    g.box(tcx - 18, TOWER_TOP + 1, CZ - 26, tcx + 18, TOWER_TOP + 5, CZ + 26, mats.verdigrisDeep, 'metal');
    g.box(tcx - 13, TOWER_TOP + 6, CZ - 18, tcx + 13, TOWER_TOP + 10, CZ + 18, mats.bronzeDark, 'metal');
    g.box(tcx - 8, TOWER_TOP + 11, CZ - 10, tcx + 8, TOWER_TOP + 15, CZ + 10, mats.bronzeMid, 'metal');
    g.box(tcx - 3, TOWER_TOP + 16, CZ - 3, tcx + 3, TOWER_TOP + 21, CZ + 3, mats.bronzeGold, 'metal');
  }

  // Central gatehouse parapet battlements (Y = PLATE+1..PLATE+8)
  for (let mx = 74; mx <= 130; mx += 10) {
    g.box(mx, PLATE + 1, BODY_Z1 - 3, mx + 5, PLATE + 6, BODY_Z1 + 1, mats.basaltDeep, 'ashlar');
    g.box(mx, PLATE + 1, BODY_Z0 - 1, mx + 5, PLATE + 6, BODY_Z0 + 3, mats.basaltDeep, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 3. MONUMENTAL VAULTED THROUGH-PASSAGE, CRYSTAL SEAL SOCKETS & SIDE ARCHES
  // ---------------------------------------------------------------------------
  // ArchitecturalRelief multi-order archRing on +Z & -Z facades
  archRing(frontStamp, {
    center: CX, spring: FLOOR1 + 41, radius: 24, thickness: 5, depth: 6,
    stone: mats.graniteTrim, joint: mats.obsidianDark, key: mats.bronzeGold,
  });
  archRing(rearStamp, {
    center: CX, spring: FLOOR1 + 41, radius: 24, thickness: 5, depth: 6,
    stone: mats.graniteTrim, joint: mats.obsidianDark, key: mats.bronzeGold,
  });

  // Carve monumental +Z to -Z vaulted through-passage (unobstructed, ZERO glass)
  for (let dx = -23; dx <= 23; dx += 1) {
    const h = 41 + Math.floor(Math.sqrt(Math.max(0, 529 - dx * dx)) * 0.78);
    g.clearBox(CX + dx, FLOOR1 + 1, BODY_Z0 - 3, CX + dx, FLOOR1 + h, BODY_Z1 + 4);
  }

  // Heavy bronze door-hinge jamb pilasters inside vault at Z = CZ
  g.box(79, FLOOR1 + 1, CZ - 3, 82, 56, CZ + 3, mats.bronzeDark, 'metal');
  g.box(128, FLOOR1 + 1, CZ - 3, 131, 56, CZ + 3, mats.bronzeDark, 'metal');

  // Carve interior side arches connecting central passage to West & East guard chambers
  g.clearBox(64, FLOOR1 + 1, 61, 83, FLOOR1 + 33, 82);
  g.clearBox(127, FLOOR1 + 1, 61, 146, FLOOR1 + 33, 82);

  // THREE GLOWING RESONANCE CRYSTAL SEAL SOCKETS IN +Z LINTEL (`emissive_rune`)
  for (const sx of [87, CX, 123]) {
    g.box(sx - 4, 70, BODY_Z1 - 1, sx + 4, 81, BODY_Z1 + 4, mats.bronzeDark, 'metal');
    g.box(sx - 3, 72, BODY_Z1 + 1, sx + 3, 79, BODY_Z1 + 4, mats.bronzeGold, 'metal');
    g.box(sx - 2, 73, BODY_Z1 + 2, sx + 2, 78, BODY_Z1 + 4, mats.runeArcane, 'emissive_rune');
  }
  // Bronze axle spindle supporting rotating SEAL_WHEEL_NODE on +Z upper pediment
  g.box(CX - 3, 87, BODY_Z1, CX + 3, 92, SEAL_WHEEL_GZ, mats.bronzeDark, 'metal');

  // ---------------------------------------------------------------------------
  // 4. RECESSED LANCET WINDOWS (8 glassPanes) WITH ARCHED HEADS
  // ---------------------------------------------------------------------------
  for (const wx of [46, 163]) {
    addLancetWindow(g, paneRecords, mats, {
      face: 'front',
      plane: BODY_Z1,
      centerU: wx,
      y0: 84,
      halfW: 5,
      height: 23,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: BODY_Z0,
      centerU: wx,
      y0: 84,
      halfW: 5,
      height: 23,
    });
  }
  for (const wz of [54, 90]) {
    archRing(leftStamp, { center: wz, spring: 60, radius: 6, thickness: 2, depth: 3, stone: mats.bronzeAged, joint: mats.obsidianDark, key: mats.bronzeGold });
    archRing(rightStamp, { center: wz, spring: 60, radius: 6, thickness: 2, depth: 3, stone: mats.bronzeAged, joint: mats.obsidianDark, key: mats.bronzeGold });
    addLancetWindow(g, paneRecords, mats, {
      face: 'left',
      plane: BODY_X0,
      centerU: wz,
      y0: 38,
      halfW: 5,
      height: 23,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'right',
      plane: BODY_X1,
      centerU: wz,
      y0: 38,
      halfW: 5,
      height: 23,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. BRAZIERS, CEREMONIAL SPRING CHANNEL (DRY CAVITY), RELIQUARY & BARS
  // ---------------------------------------------------------------------------
  buildSanctumBrazier(g, 67, FLOOR1 + 1, 119, mats);
  buildSanctumBrazier(g, 142, FLOOR1 + 1, 119, mats);
  buildSanctumBrazier(g, 82, PLATE + 1, 108, mats);
  buildSanctumBrazier(g, 128, PLATE + 1, 108, mats);

  // East Front Terrace Ceremonial Spring Channel (DRY cavity for waterLayout v2!)
  g.box(CHANNEL.x0 - 3, FLOOR1 + 1, CHANNEL.z0 - 3, CHANNEL.x1 + 3, CHANNEL.rimVox, CHANNEL.z1 + 3, mats.obsidianDark, 'ashlar');
  g.box(CHANNEL.x0 - 3, CHANNEL.rimVox, CHANNEL.z0 - 3, CHANNEL.x1 + 3, CHANNEL.rimVox, CHANNEL.z1 + 3, mats.verdigrisMid, 'metal');
  g.clearBox(CHANNEL.x0, CHANNEL.bottomVox + 1, CHANNEL.z0, CHANNEL.x1, CHANNEL.rimVox, CHANNEL.z1);
  g.box(CHANNEL.x0, FLOOR1 + 1, CHANNEL.z0, CHANNEL.x1, CHANNEL.bottomVox, CHANNEL.z1, mats.basaltDeep, 'ashlar');
  // Carved bronze gargoyle water-spout on East bastion front wall
  g.box(161, 18, BODY_Z1 - 3, 166, 23, BODY_Z1 + 2, mats.bronzeDark, 'metal');
  g.box(162, 19, BODY_Z1 + 1, 165, 22, BODY_Z1 + 3, mats.bronzeGold, 'metal');

  // West Guard Chamber Reliquary Chest & East Ancient Weapon Rack
  g.box(33, FLOOR1 + 1, 64, 46, FLOOR1 + 10, 79, mats.bronzeDark, 'metal');
  g.box(35, FLOOR1 + 11, 65, 45, FLOOR1 + 13, 78, mats.bronzeGold, 'metal');
  g.box(164, FLOOR1 + 1, 64, 177, FLOOR1 + 15, 79, mats.obsidianDark, 'ashlar');
  g.box(165, FLOOR1 + 16, 67, 175, FLOOR1 + 19, 77, mats.verdigrisMid, 'metal');

  // Imperial banner mounting bronze crossbars on Front & Rear facades
  for (const bx of [46, 163]) {
    g.box(bx - 5, 74, BODY_Z1 + 1, bx + 5, 76, BODY_Z1 + 4, mats.bronzeDark, 'metal');
    g.box(bx - 5, 74, BODY_Z0 - 4, bx + 5, 76, BODY_Z0 - 1, mats.bronzeDark, 'metal');
  }
  for (const bx of [74, 136]) {
    g.box(bx - 4, 67, BODY_Z1 + 1, bx + 4, 68, BODY_Z1 + 4, mats.bronzeDark, 'metal');
  }

  // Hanging Boss-Sanctum Warning Plaque Bracket on +Z West Pylon
  g.box(63, 46, BODY_Z1 + 1, 65, 49, PLAQUE_GZ + 1, mats.bronzeDark, 'metal');
  g.box(63, 42, BODY_Z1 + 1, 65, 45, BODY_Z1 + 4, mats.bronzeGold, 'metal');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildBronzeGateLeafSubGrid(isRight) {
  const sg = grid(22, 49, 5, VS);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeMid = paint('metal', PAL.bronzeMid);
  const bronzeGold = paint('metal', PAL.bronzeGold);
  const verdigrisDark = paint('metal', PAL.verdigrisDark);
  const verdigrisMid = paint('metal', PAL.verdigrisMid);

  sg.box(0, 0, 1, 21, 48, 3, verdigrisDark, 'metal');
  sg.box(0, 0, 0, 21, 3, 4, bronzeDark, 'metal');
  sg.box(0, 45, 0, 21, 48, 4, bronzeDark, 'metal');
  sg.box(0, 0, 0, 3, 48, 4, bronzeMid, 'metal');
  sg.box(18, 0, 0, 21, 48, 4, bronzeMid, 'metal');
  for (const ry of [15, 31]) {
    sg.box(3, ry, 0, 18, ry + 2, 4, bronzeGold, 'metal');
  }
  sg.box(5, 6, 0, 16, 12, 4, verdigrisMid, 'metal');
  sg.box(5, 20, 0, 16, 27, 4, bronzeGold, 'metal');
  sg.box(5, 35, 0, 16, 41, 4, verdigrisMid, 'metal');
  const pullX = isRight ? 4 : 15;
  sg.box(pullX, 22, 0, pullX + 2, 26, 4, bronzeDark, 'metal');
  return sg;
}

function buildSealWheelSubGrid() {
  const sg = grid(18, 18, 5, VS);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeGold = paint('metal', PAL.bronzeGold);
  const verdigrisMid = paint('metal', PAL.verdigrisMid);
  const c = 8.5;

  for (let x = 0; x < 18; x += 1) {
    for (let y = 0; y < 18; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r <= 2.7) {
        sg.box(x, y, 0, x, y, 4, bronzeDark, 'metal');
      } else if (r >= 5.4 && r <= 7.9) {
        sg.box(x, y, 1, x, y, 3, bronzeGold, 'metal');
      } else if (r > 7.9 && r <= 9.0 && (Math.abs(dx) < 1.6 || Math.abs(dy) < 1.6 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.6)) {
        sg.box(x, y, 1, x, y, 3, bronzeDark, 'metal');
      } else if (r < 5.4 && (Math.abs(dx) < 1.3 || Math.abs(dy) < 1.3)) {
        sg.box(x, y, 1, x, y, 3, verdigrisMid, 'metal');
      }
    }
  }
  return sg;
}

function buildPlaqueSubGrid() {
  const sg = grid(13, 14, 5, VS);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeGold = paint('metal', PAL.bronzeGold);
  const verdigrisDark = paint('metal', PAL.verdigrisDark);

  sg.box(3, 11, 1, 4, 13, 3, bronzeDark, 'metal');
  sg.box(8, 11, 1, 9, 13, 3, bronzeDark, 'metal');
  sg.box(1, 0, 1, 11, 10, 3, bronzeDark, 'metal');
  sg.box(3, 1, 1, 9, 9, 3, verdigrisDark, 'metal');
  sg.box(5, 3, 1, 7, 8, 3, bronzeGold, 'metal');
  sg.box(4, 5, 1, 8, 6, 3, bronzeGold, 'metal');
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
    position: { x: px, y: py, z: pz },
    pivot: Object.freeze([...pivotLocal]),
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "boss_sanctum_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 246,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "boss_sanctum_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.75,
          y: 0.875,
          z: 3.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
      Object.freeze({
        id: "boss_sanctum_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.75,
          y: 1.025,
          z: 2.9313,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "boss_sanctum_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.75,
      y: 1.125,
      z: 3.0313,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildBossGateGrid(paneRecords);

  const leftGateGrid = buildBronzeGateLeafSubGrid(false);
  const rightGateGrid = buildBronzeGateLeafSubGrid(true);
  const sealWheelGrid = buildSealWheelSubGrid();
  const plaqueGrid = buildPlaqueSubGrid();

  // Mandatory grid inspection before meshing
  rawCtx?.inspectGrid?.(g, 'root');
  rawCtx?.inspectGrid?.(leftGateGrid, LEFT_GATE_NODE);
  rawCtx?.inspectGrid?.(rightGateGrid, RIGHT_GATE_NODE);
  rawCtx?.inspectGrid?.(sealWheelGrid, SEAL_WHEEL_NODE);
  rawCtx?.inspectGrid?.(plaqueGrid, PLAQUE_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(46), toLocalY(58), toLocalZ(BODY_Z1 + 4.1)]),
      size: Object.freeze([0.76, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(163), toLocalY(58), toLocalZ(BODY_Z1 + 4.1)]),
      size: Object.freeze([0.76, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(74), toLocalY(52), toLocalZ(BODY_Z1 + 4.1)]),
      size: Object.freeze([0.60, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.goldBanner,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(136), toLocalY(52), toLocalZ(BODY_Z1 + 4.1)]),
      size: Object.freeze([0.60, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.goldBanner,
      amplitude: 0.08,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(46), toLocalY(58), toLocalZ(BODY_Z0 - 4.1)]),
      size: Object.freeze([0.76, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 2.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(163), toLocalY(58), toLocalZ(BODY_Z0 - 4.1)]),
      size: Object.freeze([0.76, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 3.5,
    }),
  ]);

  const handle = finish(effectiveId, g, effectiveCtx, {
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
  });

  // Attach 4 separable kinetic submeshes (local pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    LEFT_GATE_NODE,
    leftGateGrid,
    [toLocalX(LEFT_GATE_GX + 11), toLocalY(LEFT_GATE_GY), toLocalZ(LEFT_GATE_GZ)],
    [toLocalX(LEFT_GATE_GX), toLocalY(LEFT_GATE_GY), toLocalZ(LEFT_GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    RIGHT_GATE_NODE,
    rightGateGrid,
    [toLocalX(RIGHT_GATE_GX - 11), toLocalY(RIGHT_GATE_GY), toLocalZ(RIGHT_GATE_GZ)],
    [toLocalX(RIGHT_GATE_GX), toLocalY(RIGHT_GATE_GY), toLocalZ(RIGHT_GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SEAL_WHEEL_NODE,
    sealWheelGrid,
    [toLocalX(SEAL_WHEEL_GX), toLocalY(SEAL_WHEEL_GY), toLocalZ(SEAL_WHEEL_GZ)],
    [toLocalX(SEAL_WHEEL_GX), toLocalY(SEAL_WHEEL_GY + 9), toLocalZ(SEAL_WHEEL_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    PLAQUE_NODE,
    plaqueGrid,
    [toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY), toLocalZ(PLAQUE_GZ)],
    [toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY + 14), toLocalZ(PLAQUE_GZ)],
    lodLevel
  );

  return handle;
}

export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,10.625,7.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":2.85,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
