/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_warden_refuge_sanctum.js
 * Phase 4 (Wave P4B32 Seat neon02) Building Upgrade:
 * `c9_dws_enc_warden_refuge_sanctum` (守望者避难龛 / Sunken-Warden Sealed Refuge Sanctum).
 *
 * Deepwell Secret-Floor Twin-Tower Fortified Stone Refuge Sanctum (`VS = 0.08m`, grounded at
 * `minY = 0`, Kingdom of Morningstar / Sunken-Crown Remnant Wardens):
 * - Grounded two-tier basalt & dressed-limestone fortress plinth (`minY = 0`) with wide `+Z`
 *   ceremonial stone steps, flanking ward-flame braziers (`emissive_glow` 3x3x3), and rear
 *   heavy masonry buttresses spanning the full occupied envelope (`X=14..141`, `Z=16..127`).
 * - Fortified two-story sanctum hall (`1F 0.48m` Refuge Infirmary & Sacred-Flame Altar,
 *   `2F 3.68m` Warden Tactical Council Chamber) flanked by twin front corner fortress towers
 *   with crenelated patrol parapets, ward-rune beacon slits (`emissive_rune`), and steep
 *   deep-blue slate pyramidal spire caps (`9.44m`).
 * - Steep deep-blue slate main roof crowned by a central glazed star-crown daylight dome
 *   lantern (`10.08m` peak) housing a warm-gold dome明灯 core (`emissive_glow` 4x4x4).
 * - Front `+Z` ward-rune arched refuge portal (zero glass in doorway, glowing violet-cyan
 *   exorcism ward runes `emissive_rune >= 2x2x2`), east front dry-carved limestone
 *   purification font fed by a gilded wall spout (`waterLayout` v2, zero baked water voxels),
 *   12 recessed iron-mullioned arched lancet windows (`glassPanes`), 8 Morningstar blue-and-gold
 *   sanctum banners (`clothParts`), 6 `atomicSpec` v1 ports, and 4 separable kinetic submeshes
 *   (local pivot centered, zero double offset): `warden_rear_iron_gate` (`actuator` + `rotate`),
 *   `morningstar_ward_seal` (`gear`), `sanctum_spire_beacon` (`rotate`), and `warden_edict_plaque`
 *   (`oscillate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_warden_refuge_sanctum';

const VS = 0.08;
const GRID_W = 156;
const GRID_H = 168;
const GRID_D = 144;

// Grounded occupied footprint envelope: X = 14..141 (10.24m), Z = 16..127 (8.96m)
const ENV_X0 = 14;
const ENV_X1 = 141;
const ENV_Z0 = 16;
const ENV_Z1 = 127;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 78.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 72.0

const CX = 78;
const MID_Z = 64;

const GRADE = 0;
const FLOOR1 = 6;  // 0.48m 1F infirmary & altar hall
const FLOOR2 = 38; // 3.04m 2F council chamber
const PLATE = 82;  // 6.56m main roof plate

// Main sanctum hall walls
const WALL_X0 = 28;
const WALL_X1 = 127;
const WALL_Z0 = 24;
const WALL_Z1 = 104;

// East front terrace dry-carved limestone sanctuary purification font (ZERO water voxels)
const BASIN = Object.freeze({
  x0: 100,
  x1: 116,
  z0: 108,
  z1: 120,
  inX0: 103,
  inX1: 113,
  inZ0: 111,
  inZ1: 117,
  bottomVox: 6,
  rimVox: 12,
});

// Kinetic submesh grid anchors
const GATE_NODE = 'warden_rear_iron_gate';
const GATE_GX = 71;
const GATE_GY = FLOOR1 + 1; // 7
const GATE_GZ = WALL_Z0 + 1; // 25

const SEAL_NODE = 'morningstar_ward_seal';
const SEAL_GX = CX;
const SEAL_GY = 44;
const SEAL_GZ = WALL_Z1 + 3; // 107

const SPIRE_NODE = 'sanctum_spire_beacon';
const SPIRE_GX = CX;
const SPIRE_GY = 126;
const SPIRE_GZ = MID_Z;

const PLAQUE_NODE = 'warden_edict_plaque';
const PLAQUE_GX = 54;
const PLAQUE_GY = 23;
const PLAQUE_GZ = WALL_Z1 + 5; // 109

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

// Palette grounded in canonical Sunken-Warden Basalt, Limestone, Slate-Blue & Morningstar Gold
const PAL = Object.freeze({
  basaltDark: 0x2d3238,
  basaltMid: 0x414852,
  limestoneDark: 0x7a8085,
  limestoneMid: 0xa4abb0,
  limestoneLight: 0xcbd1d6,
  limestoneIvory: 0xe3e7ea,
  slateBlueDark: 0x22334a,
  slateBlueMid: 0x314a6b,
  slateBlueLight: 0x46668f,
  ironDark: 0x24282e,
  bronzeDark: 0x6b5228,
  gildedGold: 0xd4a843,
  timberDark: 0x4f3824,
  timberWarm: 0x7a5738,
  linenCot: 0xdad5c5,
  wardRuneViolet: 0x8f7aff,
  wardRuneCyan: 0x78d8ff,
  sacredFlame: 0xffb84d,
  lampWarmGold: 0xffd27a,
  glassBlue: 0x8cb8e0,
  bannerBlue: 0x24477a,
  bannerGold: 0xd9ae48,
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
  stories: 2,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  entryFace: '+Z',
  floorLevels: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2)]),
  clearHeightMeters: +((FLOOR2 - FLOOR1 - 2) * VS).toFixed(4),
  rooms: Object.freeze([
    Object.freeze({
      id: 'warden_refuge_infirmary_hall',
      label: '守望者避难医护圣厅',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + 4), toLocalY(FLOOR1), toLocalZ(WALL_Z0 + 4)]),
        max: Object.freeze([toLocalX(WALL_X1 - 4), toLocalY(FLOOR2 - 2), toLocalZ(WALL_Z1 - 4)]),
      }),
    }),
    Object.freeze({
      id: 'warden_tactical_council_chamber',
      label: '守望者战术议事厅',
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + 4), toLocalY(FLOOR2), toLocalZ(WALL_Z0 + 4)]),
        max: Object.freeze([toLocalX(WALL_X1 - 4), toLocalY(PLATE - 2), toLocalZ(WALL_Z1 - 4)]),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'sanctum_purification_font',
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
      id: 'sanctum_font_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(108), toLocalY(18), toLocalZ(109)]),
      receiver: 'sanctum_purification_font',
      landingXZ: Object.freeze([toLocalX(108), toLocalZ(114)]),
      widthM: 0.14,
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: SEAL_NODE,
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.42,
    pivot: Object.freeze([toLocalX(SEAL_GX), toLocalY(SEAL_GY + 7), toLocalZ(SEAL_GZ)]),
  }),
  Object.freeze({
    node: SPIRE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.38,
    pivot: Object.freeze([toLocalX(SPIRE_GX), toLocalY(SPIRE_GY), toLocalZ(SPIRE_GZ)]),
  }),
  Object.freeze({
    node: PLAQUE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.07,
    speed: 1.2,
    pivot: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY + 11), toLocalZ(PLAQUE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_warden_refuge_sanctum',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_sanctum_main_portal',
      label: '守望者避难圣所主门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(122) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(94) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_rear_iron_gate',
      label: '后侧防魔铁栅门',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(32) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 7), y: toLocalY(FLOOR1 + 12), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(18) }) }),
    }),
    Object.freeze({
      id: 'sock_sacred_flame_altar',
      label: '圣火祭坛休整台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1 + 10), z: toLocalZ(50) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(64) }) }),
    }),
    Object.freeze({
      id: 'sock_sanctum_purification_font',
      label: '东阶圣所净水洗礼池',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(FLOOR1), z: toLocalZ(123) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(FLOOR1), z: toLocalZ(125) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_armory_chest',
      label: '守望军团战备补给箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(50), y: toLocalY(FLOOR1), z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: toLocalY(FLOOR1 + 7), z: toLocalZ(44) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(48) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_edict_plaque',
      label: '守望者避难铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(28), z: toLocalZ(PLAQUE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(120) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_sanctum_main_portal',
      kind: 'door',
      socket: 'sock_sanctum_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 16), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_warden_rear_iron_gate',
      kind: 'control',
      socket: 'sock_warden_rear_iron_gate',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX + 7), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'station_sacred_flame_altar',
      kind: 'station',
      domain: 'rest',
      socket: 'sock_sacred_flame_altar',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 10), toLocalZ(50)]),
    }),
    Object.freeze({
      id: 'water_sanctum_purification_font',
      kind: 'water',
      socket: 'sock_sanctum_purification_font',
      at: Object.freeze([toLocalX(108), toLocalY(BASIN.rimVox - 1), toLocalZ(114)]),
    }),
    Object.freeze({
      id: 'storage_warden_armory_chest',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['weapon', 'armor', 'potion', 'supply']),
      socket: 'sock_warden_armory_chest',
      at: Object.freeze([toLocalX(40), toLocalY(FLOOR1 + 7), toLocalZ(44)]),
    }),
    Object.freeze({
      id: 'text_warden_edict_plaque',
      kind: 'text',
      socket: 'sock_warden_edict_plaque',
      at: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(28), toLocalZ(PLAQUE_GZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'warden_refuge_sanctum',
  name: '守望者避难龛',
  nameEn: 'Sunken-Warden Sealed Refuge Sanctum',
  category: 'building',
  polityId: 'kingdom_morningstar',
  subterraneanFactionId: 'sunken_crown_remnant_wardens',
  stories: 2,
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
    basaltDark: paint('ashlar', PAL.basaltDark),
    basaltMid: paint('ashlar', PAL.basaltMid),
    limestoneDark: paint('ashlar', PAL.limestoneDark),
    limestoneMid: paint('ashlar', PAL.limestoneMid),
    limestoneLight: paint('ashlar', PAL.limestoneLight),
    limestoneIvory: paint('plaster', PAL.limestoneIvory),
    slateBlueDark: paint('plaster', PAL.slateBlueDark),
    slateBlueMid: paint('plaster', PAL.slateBlueMid),
    slateBlueLight: paint('plaster', PAL.slateBlueLight),
    ironDark: paint('metal', PAL.ironDark),
    bronzeDark: paint('metal', PAL.bronzeDark),
    gildedGold: paint('metal', PAL.gildedGold),
    timberDark: paint('timber', PAL.timberDark),
    timberWarm: paint('timber', PAL.timberWarm),
    linenCot: paint('plaster', PAL.linenCot),
    // Emissive channels use raw integer hex directly with emissive_rune / emissive_glow
    wardRuneViolet: PAL.wardRuneViolet,
    wardRuneCyan: PAL.wardRuneCyan,
    sacredFlame: PAL.sacredFlame,
    lampWarmGold: PAL.lampWarmGold,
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
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.limestoneIvory, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.limestoneIvory, 'ashlar');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.limestoneDark, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.limestoneDark, 'ashlar');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.ironDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.ironDark, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassBlue,
      opacity: 0.46,
    }));
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.limestoneIvory, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.limestoneIvory, 'ashlar');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.limestoneDark, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.limestoneDark, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.ironDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.ironDark, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassBlue,
      opacity: 0.46,
    }));
  }
}

// =============================================================================
// MAIN STATIC VOXEL GRID BUILDER
// =============================================================================

function buildSanctumGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED TWO-TIER BASALT & LIMESTONE FORTRESS PLINTH (Y = 0..6)
  // ---------------------------------------------------------------------------
  g.box(ENV_X0, 0, WALL_Z0 - 2, ENV_X1, 3, WALL_Z1 + 16, mats.basaltDark, 'ashlar');
  g.box(ENV_X0 + 2, 4, WALL_Z0, ENV_X1 - 2, FLOOR1, WALL_Z1 + 14, mats.basaltMid, 'ashlar');
  // Interior 1F dressed stone floor slab
  g.box(WALL_X0, FLOOR1, WALL_Z0, WALL_X1, FLOOR1, WALL_Z1, mats.limestoneLight, 'ashlar');

  // Wide +Z ceremonial entry stairs touching ENV_Z1 = 127
  g.box(60, 0, 118, 95, 5, 121, mats.limestoneMid, 'ashlar');
  g.box(62, 0, 122, 93, 3, 124, mats.limestoneLight, 'ashlar');
  g.box(64, 0, 125, 91, 1, ENV_Z1, mats.limestoneMid, 'ashlar');
  // Flanking stair cheek walls + twin front sacred ward-flame braziers (emissive_glow 3x3x3)
  for (const bx of [56, 99]) {
    g.box(bx - 3, 0, 110, bx + 3, 12, 124, mats.basaltMid, 'ashlar');
    g.box(bx - 2, 13, 116, bx + 2, 16, 120, mats.ironDark, 'metal');
    g.box(bx - 1, 17, 117, bx + 1, 19, 119, mats.sacredFlame, 'emissive_glow');
  }

  // Rear -Z terrace, postern steps & heavy buttresses touching ENV_Z0 = 16
  g.box(WALL_X0, 0, ENV_Z0, WALL_X1, FLOOR1, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
  g.box(68, 0, ENV_Z0, 87, 3, 21, mats.limestoneMid, 'ashlar');
  for (const rx of [34, 60, 95, 121]) {
    g.box(rx - 3, 0, ENV_Z0, rx + 3, 32, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
    g.box(rx - 2, 33, ENV_Z0 + 2, rx + 2, 54, WALL_Z0 - 1, mats.limestoneDark, 'ashlar');
  }

  // East front terrace dry-carved limestone sanctuary purification font (ZERO water voxels)
  g.box(BASIN.x0, 0, BASIN.z0, BASIN.x1, BASIN.rimVox, BASIN.z1, mats.limestoneMid, 'ashlar');
  g.box(BASIN.x0 - 1, BASIN.rimVox, BASIN.z0 - 1, BASIN.x1 + 1, BASIN.rimVox + 1, BASIN.z1 + 1, mats.limestoneIvory, 'ashlar');
  g.clearBox(BASIN.inX0, BASIN.bottomVox + 1, BASIN.inZ0, BASIN.inX1, BASIN.rimVox + 2, BASIN.inZ1);
  // Gilded wall spout anchored cleanly to front sanctum wall
  g.box(106, 17, WALL_Z1 - 1, 110, 20, 110, mats.gildedGold, 'metal');
  g.box(107, 16, 108, 109, 19, 110, mats.bronzeDark, 'metal');

  // ---------------------------------------------------------------------------
  // 2. DOUBLE-STORY FORTIFIED SANCTUM WALLS (Y = 7..PLATE)
  // ---------------------------------------------------------------------------
  // Lower basalt ashlar course (Y = 7..24)
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, 24, WALL_Z0 + 4, mats.basaltMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 4, WALL_X1, 24, WALL_Z1, mats.basaltMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 4, 24, WALL_Z1, mats.basaltMid, 'ashlar');
  g.box(WALL_X1 - 4, FLOOR1 + 1, WALL_Z0, WALL_X1, 24, WALL_Z1, mats.basaltMid, 'ashlar');

  // Upper dressed limestone fortress walls (Y = 25..PLATE)
  g.box(WALL_X0, 25, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 4, mats.limestoneLight, 'ashlar');
  g.box(WALL_X0, 25, WALL_Z1 - 4, WALL_X1, PLATE, WALL_Z1, mats.limestoneLight, 'ashlar');
  g.box(WALL_X0, 25, WALL_Z0, WALL_X0 + 4, PLATE, WALL_Z1, mats.limestoneLight, 'ashlar');
  g.box(WALL_X1 - 4, 25, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.limestoneLight, 'ashlar');

  // Horizontal stringcourses & corbel frieze around all 4 facades
  for (const [cy, col] of [
    [24, mats.limestoneIvory],
    [FLOOR2, mats.limestoneDark],
    [PLATE - 2, mats.limestoneIvory],
  ]) {
    g.box(WALL_X0 - 1, cy, WALL_Z0 - 1, WALL_X1 + 1, cy + 1, WALL_Z0 + 1, col, 'ashlar');
    g.box(WALL_X0 - 1, cy, WALL_Z1 - 1, WALL_X1 + 1, cy + 1, WALL_Z1 + 1, col, 'ashlar');
    g.box(WALL_X0 - 1, cy, WALL_Z0 - 1, WALL_X0 + 1, cy + 1, WALL_Z1 + 1, col, 'ashlar');
    g.box(WALL_X1 - 1, cy, WALL_Z0 - 1, WALL_X1 + 1, cy + 1, WALL_Z1 + 1, col, 'ashlar');
  }

  // Side masonry buttresses on West & East walls
  for (const bz of [38, 64]) {
    g.box(WALL_X0 - 4, 0, bz - 3, WALL_X0 - 1, 56, bz + 3, mats.basaltMid, 'ashlar');
    g.box(WALL_X1 + 1, 0, bz - 3, WALL_X1 + 4, 56, bz + 3, mats.basaltMid, 'ashlar');
  }

  // 2F interior stone floor slab (with stairwell opening along East wall X = 112..122, Z = 42..72)
  g.box(WALL_X0 + 4, FLOOR2 - 1, WALL_Z0 + 4, WALL_X1 - 4, FLOOR2, WALL_Z1 - 4, mats.timberDark, 'timber');
  g.clearBox(109, FLOOR2 - 1, 32, 122, PLATE - 2, 80);
  g.clearBox(77, FLOOR2 - 1, 32, 122, PLATE - 2, 45);

  // ---------------------------------------------------------------------------
  // 3. TWIN FRONT CORNER FORTRESS TOWERS (X = 16..38 & 117..139, Z = 84..106)
  // ---------------------------------------------------------------------------
  for (const [tx0, tx1] of [[16, 38], [117, 139]]) {
    const tcx = Math.floor((tx0 + tx1) * 0.5);
    const tz0 = 84;
    const tz1 = 106;
    const tcz = Math.floor((tz0 + tz1) * 0.5);

    // Solid grounded tower base & shaft (Y = 0..92)
    g.box(tx0, 0, tz0, tx1, 26, tz1, mats.basaltMid, 'ashlar');
    g.box(tx0 + 1, 27, tz0 + 1, tx1 - 1, 92, tz1 - 1, mats.limestoneLight, 'ashlar');
    // Hollow tower interior chamber above FLOOR1
    g.clearBox(tx0 + 5, FLOOR1 + 1, tz0 + 5, tx1 - 5, 88, tz1 - 5);
    // Glowing vertical ward-rune beacon slits on front face (emissive_rune 2x14x2)
    g.box(tcx - 1, 56, tz1 - 1, tcx, 70, tz1, mats.wardRuneViolet, 'emissive_rune');
    // Crenelated patrol parapet & cornice (Y = 92..98)
    g.box(tx0 - 1, 92, tz0 - 1, tx1 + 1, 95, tz1 + 1, mats.limestoneIvory, 'ashlar');
    g.box(tx0 - 1, 96, tz0 - 1, tx1 + 1, 98, tz0 + 1, mats.limestoneMid, 'ashlar');
    g.box(tx0 - 1, 96, tz1 - 1, tx1 + 1, 98, tz1 + 1, mats.limestoneMid, 'ashlar');
    g.box(tx0 - 1, 96, tz0 - 1, tx0 + 1, 98, tz1 + 1, mats.limestoneMid, 'ashlar');
    g.box(tx1 - 1, 96, tz0 - 1, tx1 + 1, 98, tz1 + 1, mats.limestoneMid, 'ashlar');
    // Steep deep-blue slate pyramidal spire cap (Y = 96..118, 11 steps x 2v, guaranteed 6-connected)
    for (let s = 0; s < 11; s += 1) {
      const sy0 = 96 + s * 2;
      const sy1 = sy0 + 1;
      const r = Math.max(2, 12 - s);
      const col = s % 2 === 0 ? mats.slateBlueMid : mats.slateBlueDark;
      g.box(tcx - r, sy0, tcz - r, tcx + r, sy1, tcz + r, col, 'plaster');
    }
    // Gilded spire finial (Y = 118..122)
    g.box(tcx - 1, 118, tcz - 1, tcx + 1, 122, tcz + 1, mats.gildedGold, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 4. +Z WARD-RUNE ARCHED PORTAL & -Z POSTERN IRON GATE DOORWAY
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z portal (X = 66..89, Y = FLOOR1+1..FLOOR1+32, ZERO glass)
  for (let dx = -12; dx <= 11; dx += 1) {
    const h = 24 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.65);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 5, CX + dx, FLOOR1 + h, WALL_Z1 + 3);
  }
  // Moulded portal jambs, projecting stone portico surround & glowing exorcism ward-rune inlays
  g.box(63, FLOOR1 + 1, WALL_Z1 - 1, 65, FLOOR1 + 34, WALL_Z1 + 3, mats.limestoneIvory, 'ashlar');
  g.box(90, FLOOR1 + 1, WALL_Z1 - 1, 92, FLOOR1 + 34, WALL_Z1 + 3, mats.limestoneIvory, 'ashlar');
  g.box(62, FLOOR1 + 33, WALL_Z1 - 1, 93, FLOOR1 + 37, WALL_Z1 + 4, mats.limestoneIvory, 'ashlar');
  // Glowing exorcism ward runes along jambs & lintel (emissive_rune >= 2x2x2)
  g.box(64, 14, WALL_Z1 + 2, 65, 34, WALL_Z1 + 3, mats.wardRuneCyan, 'emissive_rune');
  g.box(90, 14, WALL_Z1 + 2, 91, 34, WALL_Z1 + 3, mats.wardRuneCyan, 'emissive_rune');
  g.box(71, FLOOR1 + 34, WALL_Z1 + 3, 84, FLOOR1 + 36, WALL_Z1 + 4, mats.wardRuneViolet, 'emissive_rune');

  // Bronze axle stub supporting SEAL_NODE above portal
  g.box(CX - 2, 49, WALL_Z1, CX + 2, 53, SEAL_GZ, mats.bronzeDark, 'metal');

  // Front-west bronze plaque bracket supporting PLAQUE_NODE
  g.box(PLAQUE_GX - 1, 35, WALL_Z1 - 1, PLAQUE_GX + 1, 37, PLAQUE_GZ + 1, mats.ironDark, 'metal');
  g.box(PLAQUE_GX - 1, 33, PLAQUE_GZ - 1, PLAQUE_GX + 1, 35, PLAQUE_GZ + 1, mats.gildedGold, 'metal');

  // Carve rear -Z iron-grate postern doorway (X = 71..84, Y = FLOOR1+1..FLOOR1+25)
  g.clearBox(71, FLOOR1 + 1, WALL_Z0 - 2, 84, FLOOR1 + 25, WALL_Z0 + 6);
  g.box(69, FLOOR1 + 1, WALL_Z0 - 1, 70, FLOOR1 + 27, WALL_Z0 + 2, mats.basaltMid, 'ashlar');
  g.box(85, FLOOR1 + 1, WALL_Z0 - 1, 86, FLOOR1 + 27, WALL_Z0 + 2, mats.basaltMid, 'ashlar');
  g.box(68, FLOOR1 + 26, WALL_Z0 - 2, 87, FLOOR1 + 29, WALL_Z0 + 2, mats.limestoneIvory, 'ashlar');

  // ---------------------------------------------------------------------------
  // 5. RECESSED IRON-MULLIONED ARCHED LANCET WINDOWS (12 glassPanes total)
  // ---------------------------------------------------------------------------
  // 2F Front flanking windows (2) + Rear 1F & 2F windows (4)
  for (const wxPos of [50, 105]) {
    addLancetWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wxPos,
      y0: 54,
      halfW: 4,
      height: 16,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wxPos,
      y0: 18,
      halfW: 4,
      height: 16,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wxPos,
      y0: 54,
      halfW: 4,
      height: 16,
    });
  }
  // West & East 2F lancet windows (4)
  for (const wzPos of [48, 76]) {
    addLancetWindow(g, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wzPos,
      y0: 54,
      halfW: 4,
      height: 16,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'right',
      plane: WALL_X1,
      centerU: wzPos,
      y0: 54,
      halfW: 4,
      height: 16,
    });
  }

  // ---------------------------------------------------------------------------
  // 6. STEEP DEEP-BLUE SLATE ROOF & STAR-CROWN DAYLIGHT DOME LANTERN (Y = 83..126)
  // ---------------------------------------------------------------------------
  const roofHalfZ = 44; // Z = 20..108 around MID_Z = 64
  const roofSteps = 14; // 14 steps x 2v = 28v -> Y = 83..110
  for (let s = 0; s < roofSteps; s += 1) {
    const gy0 = 83 + s * 2;
    const gy1 = gy0 + 1;
    const hz = Math.max(3, Math.round(roofHalfZ * (1 - s / (roofSteps - 1))));
    const zMin = MID_Z - hz;
    const zMax = MID_Z + hz;
    const roofCol = s % 3 === 0 ? mats.slateBlueDark : (s % 4 === 0 ? mats.slateBlueLight : mats.slateBlueMid);

    // Seal west & east gable ends cleanly
    if (hz > 5) {
      g.box(WALL_X0, gy0, zMin + 3, WALL_X0 + 4, gy1, zMax - 3, mats.limestoneLight, 'ashlar');
      g.box(WALL_X1 - 4, gy0, zMin + 3, WALL_X1, gy1, zMax - 3, mats.limestoneLight, 'ashlar');
    }

    const thick = s >= roofSteps - 2 ? hz + 1 : 6;
    g.box(WALL_X0 - 4, gy0, zMin, WALL_X1 + 4, gy1, Math.min(MID_Z, zMin + thick), roofCol, 'plaster');
    g.box(WALL_X0 - 4, gy0, Math.max(MID_Z, zMax - thick), WALL_X1 + 4, gy1, zMax, roofCol, 'plaster');
  }
  // Gilded ridge crest beam (Y = 109..111)
  g.box(WALL_X0 - 4, 109, MID_Z - 2, WALL_X1 + 4, 111, MID_Z + 2, mats.gildedGold, 'metal');

  // Central Star-Crown Daylight Dome Lantern (X = 66..90, Z = 52..76, Y = 106..126)
  g.box(66, 106, 52, 90, 109, 76, mats.limestoneIvory, 'ashlar');
  for (const [lx, lz] of [[66, 52], [88, 52], [66, 74], [88, 74]]) {
    g.box(lx, 110, lz, lx + 2, 117, lz + 2, mats.limestoneLight, 'ashlar');
  }
  // Glowing warm-gold dome lantern core (emissive_glow 4x5x4)
  g.box(CX - 2, 111, MID_Z - 2, CX + 2, 116, MID_Z + 2, mats.lampWarmGold, 'emissive_glow');
  // Stepped slate-blue dome lantern cap (Y = 117..126)
  g.box(64, 117, 50, 92, 119, 78, mats.slateBlueDark, 'plaster');
  g.box(68, 120, 54, 88, 122, 74, mats.slateBlueMid, 'plaster');
  g.box(72, 123, 58, 84, 124, 70, mats.slateBlueLight, 'plaster');
  g.box(CX - 3, 124, MID_Z - 3, CX + 3, 126, MID_Z + 3, mats.gildedGold, 'metal');

  // Record 2 dome lantern glass panes (front & rear -> 12 total glassPanes)
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(113.5), toLocalZ(75.5)]),
    size: Object.freeze([+(18 * VS).toFixed(4), +(7 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassBlue,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(113.5), toLocalZ(52.5)]),
    size: Object.freeze([+(18 * VS).toFixed(4), +(7 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassBlue,
    opacity: 0.45,
  }));

  // ---------------------------------------------------------------------------
  // 7. INTERIOR: 1F SACRED-FLAME ALTAR, INFIRMARY COTS, STAIRS & 2F COUNCIL TABLE
  // ---------------------------------------------------------------------------
  // 1F Sacred-Flame Altar (X = 72..84, Z = 54..64)
  g.box(72, FLOOR1 + 1, 54, 84, FLOOR1 + 9, 64, mats.limestoneIvory, 'ashlar');
  g.box(75, FLOOR1 + 10, 57, 81, FLOOR1 + 11, 61, mats.gildedGold, 'metal');
  g.box(76, FLOOR1 + 12, 58, 80, FLOOR1 + 15, 60, mats.sacredFlame, 'emissive_glow');

  // 1F West Armory Supply Chest & Infirmary Linen Cots
  g.box(36, FLOOR1 + 1, 38, 46, FLOOR1 + 7, 50, mats.timberDark, 'timber');
  g.box(37, FLOOR1 + 8, 39, 45, FLOOR1 + 9, 49, mats.gildedGold, 'metal');
  g.box(36, FLOOR1 + 1, 56, 48, FLOOR1 + 5, 76, mats.timberWarm, 'timber');
  g.box(37, FLOOR1 + 6, 57, 47, FLOOR1 + 7, 75, mats.linenCot, 'plaster');

  // 1F -> 2F Continuous L-Shaped 16-Step Stone Staircase (2v rise x 4v tread, 1.12m wide)
  // Flight 1 (East wall X=109..122, Z=79 -> 48, Y=8..22)
  for (let i = 0; i < 8; i += 1) {
    const sz1 = 79 - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + 2 * (i + 1);
    g.box(109, FLOOR1 + 1, sz0, 122, sy, sz1, mats.limestoneMid, 'ashlar');
  }
  // Mid-landing (NE corner X=109..122, Z=32..47, Y=22)
  g.box(109, FLOOR1 + 1, 32, 122, FLOOR1 + 16, 47, mats.limestoneLight, 'ashlar');
  // Flight 2 (North bay Z=32..45, X=108 -> 77, Y=24..38 flush with FLOOR2)
  for (let i = 0; i < 8; i += 1) {
    const sx1 = 108 - i * 4;
    const sx0 = sx1 - 3;
    const sy = FLOOR1 + 16 + 2 * (i + 1);
    g.box(sx0, FLOOR1 + 1, 32, sx1, sy, 45, mats.limestoneMid, 'ashlar');
  }

  // 2F Tactical Council Map Table & Warm-Gold Chandelier (emissive_glow 3x3x3)
  g.box(68, FLOOR2 + 1, 56, 88, FLOOR2 + 8, 68, mats.timberDark, 'timber');
  g.box(70, FLOOR2 + 9, 58, 86, FLOOR2 + 10, 66, mats.linenCot, 'plaster');
  g.box(CX - 1, FLOOR2 + 24, MID_Z - 1, CX + 1, 109, MID_Z + 1, mats.ironDark, 'metal');
  g.box(CX - 2, FLOOR2 + 21, MID_Z - 2, CX + 2, FLOOR2 + 24, MID_Z + 2, mats.lampWarmGold, 'emissive_glow');

  // Banner mounting brackets on front towers & rear wall
  for (const bx of [27, 60, 95, 128]) {
    g.box(bx - 2, 74, WALL_Z1, bx + 2, 76, WALL_Z1 + 3, mats.ironDark, 'metal');
  }
  for (const bx of [48, 107]) {
    g.box(bx - 2, 74, WALL_Z0 - 2, bx + 2, 76, WALL_Z0, mats.ironDark, 'metal');
  }

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearIronGateSubGrid() {
  const sg = new VoxelCraftGrid(14, 24, 4, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const gildedGold = paint('metal', PAL.gildedGold);

  sg.box(0, 0, 1, 13, 23, 2, ironDark, 'metal');
  sg.clearBox(2, 3, 0, 11, 20, 3);
  sg.box(4, 2, 1, 5, 21, 2, ironDark, 'metal');
  sg.box(8, 2, 1, 9, 21, 2, ironDark, 'metal');
  sg.box(1, 10, 1, 12, 12, 2, ironDark, 'metal');
  sg.box(10, 10, 0, 12, 13, 3, gildedGold, 'metal');
  return sg;
}

function buildMorningstarSealSubGrid() {
  const sg = new VoxelCraftGrid(14, 14, 4, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const gildedGold = paint('metal', PAL.gildedGold);

  sg.box(5, 5, 0, 8, 8, 3, bronzeDark, 'metal');
  sg.box(6, 0, 1, 7, 13, 2, gildedGold, 'metal');
  sg.box(0, 6, 1, 13, 7, 2, gildedGold, 'metal');
  sg.box(2, 2, 1, 11, 3, 2, bronzeDark, 'metal');
  sg.box(2, 10, 1, 11, 11, 2, bronzeDark, 'metal');
  sg.box(6, 6, 1, 7, 7, 3, PAL.wardRuneCyan, 'emissive_rune');
  return sg;
}

function buildSpireBeaconSubGrid() {
  const sg = new VoxelCraftGrid(10, 12, 10, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const gildedGold = paint('metal', PAL.gildedGold);

  sg.box(4, 0, 4, 5, 11, 5, bronzeDark, 'metal');
  sg.box(1, 6, 4, 8, 7, 5, gildedGold, 'metal');
  sg.box(4, 6, 1, 5, 7, 8, gildedGold, 'metal');
  sg.box(4, 9, 4, 5, 11, 5, PAL.lampWarmGold, 'emissive_glow');
  return sg;
}

function buildEdictPlaqueSubGrid() {
  const sg = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const gildedGold = paint('metal', PAL.gildedGold);
  const slateBlueMid = paint('plaster', PAL.slateBlueMid);

  sg.box(2, 9, 1, 3, 10, 2, ironDark, 'metal');
  sg.box(6, 9, 1, 7, 10, 2, ironDark, 'metal');
  sg.box(1, 0, 1, 8, 8, 2, ironDark, 'metal');
  sg.box(2, 1, 1, 7, 7, 2, slateBlueMid, 'plaster');
  sg.box(4, 2, 1, 5, 6, 2, gildedGold, 'metal');
  sg.box(3, 4, 1, 6, 5, 2, gildedGold, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.56, metalness: 0.36, groundOffsetY: 0, lodLevel }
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
  const g = buildSanctumGrid(paneRecords);

  const gateGrid = buildRearIronGateSubGrid();
  const sealGrid = buildMorningstarSealSubGrid();
  const spireGrid = buildSpireBeaconSubGrid();
  const plaqueGrid = buildEdictPlaqueSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(sealGrid, SEAL_NODE);
  ctx?.inspectGrid?.(spireGrid, SPIRE_NODE);
  ctx?.inspectGrid?.(plaqueGrid, PLAQUE_NODE);

  // 8 Morningstar blue-and-gold long sanctum banners
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(60), toLocalY(64), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(95), toLocalY(64), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(27), toLocalY(64), toLocalZ(106.5)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(128), toLocalY(64), toLocalZ(106.5)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(48), toLocalY(64), toLocalZ(WALL_Z0 - 2.5)]),
      size: Object.freeze([0.56, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(107), toLocalY(64), toLocalZ(WALL_Z0 - 2.5)]),
      size: Object.freeze([0.56, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WALL_X0 - 1.5), toLocalY(62), toLocalZ(62)]),
      size: Object.freeze([0.56, 1.68]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WALL_X1 + 1.5), toLocalY(62), toLocalZ(62)]),
      size: Object.freeze([0.56, 1.68]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 4.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.74,
    metalness: 0.22,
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
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX + 7), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SEAL_NODE,
    sealGrid,
    [toLocalX(SEAL_GX), toLocalY(SEAL_GY), toLocalZ(SEAL_GZ)],
    [toLocalX(SEAL_GX), toLocalY(SEAL_GY + 7), toLocalZ(SEAL_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SPIRE_NODE,
    spireGrid,
    [toLocalX(SPIRE_GX), toLocalY(SPIRE_GY), toLocalZ(SPIRE_GZ)],
    [toLocalX(SPIRE_GX), toLocalY(SPIRE_GY), toLocalZ(SPIRE_GZ)],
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
