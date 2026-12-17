/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_giantkin_mossstone_sheepfold.js
 * Phase 4 (Wave P4B22) Building Upgrade:
 * `c7_homeb_giantkin_mossstone_sheepfold` (苔石牧羊舍 / Giantkin Moss-Stone Highland Sheepfold).
 *
 * Giantkin Highlands Moss-Boulder Sheepfold & Shearing Barn (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded megalithic moss-stone terrace plinth (`minY = 0`) spanning a split compound:
 *   West Shepherd Watch-Barn & Goat-Cheese Cellar + East Dry-Stone Sheepfold Paddock & Timber
 *   Shearing Lean-To Shelter.
 * - Living highland turf-meadow pitched roofs dotted with deep moss & heather tufts, mossy stone
 *   hearth chimney (`8.16m` peak), heavy cedar-timber trusses, and stepped highland stone buttresses.
 * - Walkable single-story interior (`1F 0.40m`) uniting the `+Z` main barn entry, warm stone hearth
 *   (`emissive_glow` 4x4x3), goat-cheese wheel shelves, shearing bench, hay mangers, and open
 *   sunny paddock yard via wide interior & exterior stone archways.
 * - Dry-carved east-wall stone sheep-watering trough fed by a highland spring spout (`waterLayout` v2),
 *   8 warm timber-framed recessed glazed windows (`glassPanes`), 6 highland felt drapes, wool pennants
 *   & fleece drying cloths (`clothParts`), nocturnal watch lanterns (`emissive_glow` 3x3x3) & highland
 *   waystone rune brazier (`emissive_rune` 3x3x3).
 * - 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `sheepfold_paddock_gate` (`actuator` + `rotate`), `wool_shearing_wheel` (`gear`),
 *   `highland_weather_vane` (`rotate`), and `shepherd_guild_sign` (`oscillate`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_giantkin_mossstone_sheepfold';

const VS = 0.08;
const GRID_W = 152;
const GRID_H = 112;
const GRID_D = 128;

// Grounded occupied footprint envelope: X = 12..139 (10.24m), Z = 12..115 (8.32m)
const ENV_X0 = 12;
const ENV_X1 = 139;
const ENV_Z0 = 12;
const ENV_Z1 = 115;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 76.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 64.0

const GRADE = 0;
const FLOOR1 = 5; // 0.40m walkable compound floor
const PLATE = 54; // 4.32m barn eaves height

// West Shepherd Barn: X = 16..68, Z = 18..103
const BARN_X0 = 16;
const BARN_X1 = 68;
const BARN_CX = 42;
// East Sheepfold Paddock & Shearing Shelter: X = 68..135, Z = 18..103
const PADDOCK_X1 = 135;
const WALL_Z0 = 18;
const WALL_Z1 = 103;
const SHELTER_Z1 = 58;

// East paddock dry-stone sheep-watering trough (`waterLayout` v2, dry cavity in voxel grid)
const TROUGH = Object.freeze({
  x0: 112,
  x1: 126,
  z0: 66,
  z1: 76,
  bottomVox: 7,
  rimVox: 13,
});

// Kinetic submesh anchor coordinates (voxel space)
const GATE_NODE = 'sheepfold_paddock_gate';
const GATE_GX = 88;
const GATE_GY = FLOOR1 + 1; // 6 -> 0.48m
const GATE_GZ = WALL_Z1 - 1; // 102

const WHEEL_NODE = 'wool_shearing_wheel';
const WHEEL_GX = 104;
const WHEEL_GY = 12; // 12v tall -> 12..24, centered at 18
const WHEEL_GZ = 36;

const VANE_NODE = 'highland_weather_vane';
const VANE_GX = BARN_CX;
const VANE_GY = 91; // 10v tall -> 91..101, atop barn gable ridge
const VANE_GZ = 60;

const SIGN_NODE = 'shepherd_guild_sign';
const SIGN_GX = 56;
const SIGN_GY = 25; // 11v tall -> 25..36, hung from bracket at Y=36
const SIGN_GZ = 108;

const PAL = Object.freeze({
  stoneDark: 0x454a43,
  stoneMid: 0x6b7168,
  stoneLight: 0x8e958a,
  stoneQuoin: 0xa2a89c,
  mossDeep: 0x3b5e35,
  mossMid: 0x527a44,
  mossBright: 0x6c9652,
  heatherPink: 0x8f5976,
  timberDark: 0x4a3522,
  timberMid: 0x6b4d31,
  timberWarm: 0x8c6742,
  strawGold: 0xc9a857,
  earthFloor: 0x73634c,
  cheeseWheel: 0xe3c368,
  woolCream: 0xe3dcd0,
  ironDark: 0x2f3338,
  ironMid: 0x5c636b,
  fireCore: 0xff8024,
  fireBright: 0xffbd4a,
  runeGreen: 0x8ae05a,
  glassTint: 0xe0c47e,
  feltGreen: 0x4a6e46,
  feltCream: 0xd9cfb8,
  bannerOchre: 0xc28f38,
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
  shortName: 'giantkin_mossstone_sheepfold',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([BARN_X0, PADDOCK_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: BARN_X0,
  b: PADDOCK_X1,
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
    x: toLocalX(BARN_CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(WALL_Z1),
    widthMeters: +(18 * VS).toFixed(4),
    heightMeters: +(28 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_shepherd_barn_cellar',
      name: '西翼苔石牧人守望舍与奶酪储藏间',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(BARN_X0 + 4),
        maxX: toLocalX(BARN_X1 - 4),
        minZ: toLocalZ(WALL_Z0 + 4),
        maxZ: toLocalZ(WALL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'east_mossstone_sheepfold_paddock',
      name: '东翼干砌苔石羊圈与剪毛避雨木棚',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(BARN_X1 + 2),
        maxX: toLocalX(PADDOCK_X1 - 4),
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
      id: 'sheepfold_spring_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z1 + 1)]),
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z1 + 1)]),
      ]),
      bottomY: toLocalY(TROUGH.bottomVox),
      levelY: toLocalY(TROUGH.rimVox - 1.5),
      rimY: toLocalY(TROUGH.rimVox),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'highland_spring_spout',
      kind: 'pour',
      source: Object.freeze([
        toLocalX(128),
        toLocalY(16),
        toLocalZ(71),
      ]),
      receiver: 'sheepfold_spring_trough',
      landingXZ: Object.freeze([
        toLocalX(124),
        toLocalZ(71),
      ]),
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
    amplitude: 1.45,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: WHEEL_NODE,
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.55,
    pivot: Object.freeze([toLocalX(WHEEL_GX), toLocalY(WHEEL_GY + 6), toLocalZ(WHEEL_GZ)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.62,
    pivot: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)]),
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
  category: 'homeland_giantkin_mossstone_sheepfold',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_barn_main_entry',
      label: '苔石牧人主舍石拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BARN_CX), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BARN_CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BARN_CX), y: toLocalY(FLOOR1), z: toLocalZ(94) }) }),
    }),
    Object.freeze({
      id: 'sock_paddock_timber_gate',
      label: '东侧羊圈原木栅栏门',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(99), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(99), y: toLocalY(FLOOR1 + 9), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(99), y: toLocalY(FLOOR1), z: toLocalZ(94) }) }),
    }),
    Object.freeze({
      id: 'sock_shearing_bench_station',
      label: '避雨棚剪毛木台与纺毛轮',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1), z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(14), z: toLocalZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1), z: toLocalZ(50) }) }),
    }),
    Object.freeze({
      id: 'sock_sheep_water_trough',
      label: '山泉引流干砌饮羊石槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(106), y: toLocalY(FLOOR1), z: toLocalZ(71) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(112), y: toLocalY(TROUGH.rimVox), z: toLocalZ(71) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1), z: toLocalZ(71) }) }),
    }),
    Object.freeze({
      id: 'sock_cheese_wool_cellar',
      label: '大轮山羊奶酪与粗纺毛毡架',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(24), y: toLocalY(FLOOR1 + 10), z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'sock_shepherd_guild_sign',
      label: '苔石牧羊舍木雕盘羊徽牌',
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
      id: 'door_barn_main_entry',
      kind: 'door',
      socket: 'sock_barn_main_entry',
      at: Object.freeze([toLocalX(BARN_CX), toLocalY(FLOOR1 + 14), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_paddock_timber_gate',
      kind: 'control',
      socket: 'sock_paddock_timber_gate',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(99), toLocalY(FLOOR1 + 9), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'station_shearing_and_wool',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_shearing_bench_station',
      at: Object.freeze([toLocalX(104), toLocalY(14), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'water_sheep_trough',
      kind: 'water',
      socket: 'sock_sheep_water_trough',
      at: Object.freeze([toLocalX(119), toLocalY(TROUGH.rimVox - 1), toLocalZ(71)]),
    }),
    Object.freeze({
      id: 'storage_cheese_and_wool',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['food', 'wool', 'cloth', 'supply']),
      socket: 'sock_cheese_wool_cellar',
      at: Object.freeze([toLocalX(24), toLocalY(FLOOR1 + 10), toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'text_shepherd_guild_sign',
      kind: 'text',
      socket: 'sock_shepherd_guild_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(30), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

// =============================================================================
// MATERIAL & ARCHITECTURAL HELPERS
// =============================================================================

function makeMats() {
  return {
    stoneDark: paint('ashlar', PAL.stoneDark),
    stoneMid: paint('ashlar', PAL.stoneMid),
    stoneLight: paint('ashlar', PAL.stoneLight),
    stoneQuoin: paint('ashlar', PAL.stoneQuoin),
    mossDeep: paint('plaster', PAL.mossDeep),
    mossMid: paint('plaster', PAL.mossMid),
    mossBright: paint('plaster', PAL.mossBright),
    heatherPink: paint('plaster', PAL.heatherPink),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    timberWarm: paint('timber', PAL.timberWarm),
    strawGold: paint('plaster', PAL.strawGold),
    earthFloor: paint('ashlar', PAL.earthFloor),
    cheeseWheel: paint('plaster', PAL.cheeseWheel),
    woolCream: paint('plaster', PAL.woolCream),
    ironDark: paint('metal', PAL.ironDark),
    ironMid: paint('metal', PAL.ironMid),
    fireCore: PAL.fireCore,
    fireBright: PAL.fireBright,
    runeGreen: PAL.runeGreen,
  };
}

function addTimberBarnWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.stoneLight, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.timberDark, 'timber');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.timberMid, 'timber');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.timberMid, 'timber');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.timberWarm, 'timber');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.timberWarm, 'timber');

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
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.stoneLight, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.timberDark, 'timber');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.timberMid, 'timber');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.timberMid, 'timber');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.timberWarm, 'timber');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.timberWarm, 'timber');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  }
}

function buildWatchLanternPillar(g, cx, cz, isRune, mats) {
  g.box(cx - 3, 0, cz - 3, cx + 3, 5, cz + 3, mats.stoneDark, 'ashlar');
  g.box(cx - 2, 6, cz - 2, cx + 2, 16, cz + 2, mats.stoneMid, 'ashlar');
  g.box(cx - 3, 10, cz - 3, cx + 3, 12, cz + 3, mats.mossMid, 'plaster');
  g.box(cx - 3, 16, cz - 3, cx + 3, 17, cz + 3, mats.timberDark, 'timber');
  g.box(cx - 2, 18, cz - 2, cx - 2, 22, cz - 2, mats.ironDark, 'metal');
  g.box(cx + 2, 18, cz - 2, cx + 2, 22, cz - 2, mats.ironDark, 'metal');
  g.box(cx - 2, 18, cz + 2, cx - 2, 22, cz + 2, mats.ironDark, 'metal');
  g.box(cx + 2, 18, cz + 2, cx + 2, 22, cz + 2, mats.ironDark, 'metal');
  if (isRune) {
    g.box(cx - 1, 18, cz - 1, cx + 1, 20, cz + 1, mats.runeGreen, 'emissive_rune');
  } else {
    g.box(cx - 1, 18, cz - 1, cx + 1, 20, cz + 1, mats.fireBright, 'emissive_glow');
  }
  g.box(cx - 3, 22, cz - 3, cx + 3, 23, cz + 3, mats.timberMid, 'timber');
  g.box(cx - 2, 24, cz - 2, cx + 2, 24, cz + 2, mats.mossDeep, 'plaster');
}

function buildSheepfoldGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MEGALITHIC MOSS-STONE TERRACE PLINTH & ENTRY STEPS (minY = 0)
  // ---------------------------------------------------------------------------
  g.box(BARN_X0 - 2, 0, WALL_Z0 - 2, PADDOCK_X1 + 2, FLOOR1, WALL_Z1 + 2, mats.stoneDark, 'ashlar');
  g.box(BARN_X0 - 2, 3, WALL_Z0 - 2, PADDOCK_X1 + 2, 4, WALL_Z1 + 2, mats.mossDeep, 'plaster');
  // West Barn stone flagstone floor & East Paddock straw-earth yard floor
  g.box(BARN_X0 + 2, FLOOR1, WALL_Z0 + 2, BARN_X1 - 2, FLOOR1, WALL_Z1 - 2, mats.stoneLight, 'ashlar');
  g.box(BARN_X1, FLOOR1, WALL_Z0 + 2, PADDOCK_X1 - 2, FLOOR1, WALL_Z1 - 2, mats.earthFloor, 'ashlar');
  // Straw bedding patches inside shearing shelter & paddock
  g.box(74, FLOOR1, 24, 128, FLOOR1, 52, mats.strawGold, 'plaster');

  // West & East grounded moss-boulder buttresses touching ENV_X0=12 & ENV_X1=139
  for (const bz of [24, 60, 96]) {
    g.box(ENV_X0, 0, bz - 3, BARN_X0 - 1, 18, bz + 3, mats.stoneMid, 'ashlar');
    g.box(ENV_X0, 18, bz - 3, BARN_X0 - 1, 20, bz + 3, mats.mossMid, 'plaster');
    g.box(PADDOCK_X1 + 1, 0, bz - 3, ENV_X1, 14, bz + 3, mats.stoneMid, 'ashlar');
    g.box(PADDOCK_X1 + 1, 14, bz - 3, ENV_X1, 16, bz + 3, mats.mossMid, 'plaster');
  }
  // Rear -Z mossy stone buttresses touching ENV_Z0 = 12
  for (const bx of [24, 60, 96, 126]) {
    g.box(bx - 3, 0, ENV_Z0, bx + 3, 18, WALL_Z0 - 1, mats.stoneMid, 'ashlar');
    g.box(bx - 3, 18, ENV_Z0, bx + 3, 20, WALL_Z0 - 1, mats.mossMid, 'plaster');
  }

  // Front +Z Barn Entry Steps (X = 32..52, Z = 104..115) touching ENV_Z1 = 115
  g.box(32, 0, 104, 52, 4, 106, mats.stoneLight, 'ashlar');
  g.box(32, 0, 107, 52, 3, 109, mats.stoneMid, 'ashlar');
  g.box(32, 0, 110, 52, 2, 112, mats.stoneLight, 'ashlar');
  g.box(32, 0, 113, 52, 1, ENV_Z1, mats.stoneMid, 'ashlar');
  // Cheek walls flanking barn steps (touching Watch Lantern Pillar at X=28)
  g.box(30, 0, 104, 31, 6, 112, mats.stoneDark, 'ashlar');
  g.box(53, 0, 104, 54, 6, 112, mats.stoneDark, 'ashlar');

  // Front +Z Paddock Gate Ramp Steps (X = 86..113, Z = 104..115) touching ENV_Z1 = 115
  g.box(86, 0, 104, 113, 4, 106, mats.stoneMid, 'ashlar');
  g.box(86, 0, 107, 113, 3, 109, mats.stoneLight, 'ashlar');
  g.box(86, 0, 110, 113, 2, 112, mats.stoneMid, 'ashlar');
  g.box(86, 0, 113, 113, 1, ENV_Z1, mats.stoneLight, 'ashlar');
  g.box(84, 0, 104, 85, 6, 112, mats.stoneDark, 'ashlar');
  g.box(114, 0, 104, 115, 6, 112, mats.stoneDark, 'ashlar');

  // Grounded front apron connecting lantern pillars & fleece drying rack cleanly to main plinth
  g.box(18, 0, 104, 32, FLOOR1, 113, mats.stoneDark, 'ashlar');
  g.box(78, 0, 104, 86, FLOOR1, 113, mats.stoneDark, 'ashlar');
  g.box(126, 0, 104, 136, FLOOR1, 112, mats.stoneDark, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. WEST SHEPHERD WATCH-BARN SHELL (X = 16..68, Z = 18..103, Y = 6..PLATE)
  // ---------------------------------------------------------------------------
  g.box(BARN_X0, FLOOR1 + 1, WALL_Z0, BARN_X1, PLATE, WALL_Z0 + 3, mats.stoneMid, 'ashlar');
  g.box(BARN_X0, FLOOR1 + 1, WALL_Z1 - 3, BARN_X1, PLATE, WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(BARN_X0, FLOOR1 + 1, WALL_Z0, BARN_X0 + 3, PLATE, WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(BARN_X1 - 3, FLOOR1 + 1, WALL_Z0, BARN_X1, PLATE, WALL_Z1, mats.stoneMid, 'ashlar');

  // Horizontal highland ashlar banding, corner quoins & moss streaks on barn walls
  for (const by of [14, 28, 42]) {
    g.box(BARN_X0 - 1, by, WALL_Z0 - 1, BARN_X1 + 1, by + 1, WALL_Z0 + 1, by === 14 ? mats.mossDeep : mats.stoneQuoin, by === 14 ? 'plaster' : 'ashlar');
    g.box(BARN_X0 - 1, by, WALL_Z1 - 1, BARN_X1 + 1, by + 1, WALL_Z1 + 1, by === 14 ? mats.mossDeep : mats.stoneQuoin, by === 14 ? 'plaster' : 'ashlar');
    g.box(BARN_X0 - 1, by, WALL_Z0 - 1, BARN_X0 + 1, by + 1, WALL_Z1 + 1, by === 14 ? mats.mossDeep : mats.stoneQuoin, by === 14 ? 'plaster' : 'ashlar');
  }
  // Heavy cedar wall-plate beam & timber posts
  g.box(BARN_X0 - 1, PLATE - 2, WALL_Z0 - 1, BARN_X1 + 1, PLATE, WALL_Z1 + 1, mats.timberDark, 'timber');
  g.clearBox(BARN_X0 + 4, FLOOR1 + 1, WALL_Z0 + 4, BARN_X1 - 4, PLATE - 1, WALL_Z1 - 4);

  // Carve +Z Barn Main Arched Entry Portal (X = 34..51, Y = FLOOR1+1..FLOOR1+28, zero glass)
  for (let dx = -9; dx <= 8; dx += 1) {
    const h = 21 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)) * 0.78);
    g.clearBox(BARN_CX + dx, FLOOR1 + 1, WALL_Z1 - 4, BARN_CX + dx, FLOOR1 + h, WALL_Z1 + 2);
  }
  g.box(31, FLOOR1 + 1, WALL_Z1 - 2, 33, FLOOR1 + 29, WALL_Z1 + 2, mats.timberDark, 'timber');
  g.box(52, FLOOR1 + 1, WALL_Z1 - 2, 54, FLOOR1 + 29, WALL_Z1 + 2, mats.timberDark, 'timber');
  g.box(30, FLOOR1 + 29, WALL_Z1 - 2, 55, FLOOR1 + 32, WALL_Z1 + 3, mats.timberMid, 'timber');
  // Mossy stone pediment cap over barn door
  g.box(32, FLOOR1 + 32, WALL_Z1 + 1, 53, FLOOR1 + 34, WALL_Z1 + 3, mats.mossMid, 'plaster');

  // Carve wide interior connecting archway between West Barn & East Shearing Shelter (Z = 34..50)
  g.clearBox(BARN_X1 - 4, FLOOR1 + 1, 34, BARN_X1 + 2, FLOOR1 + 27, 50);
  g.box(BARN_X1 - 3, FLOOR1 + 27, 33, BARN_X1, FLOOR1 + 29, 51, mats.timberDark, 'timber');

  // ---------------------------------------------------------------------------
  // 3. EAST DRY-STONE SHEEPFOLD PADDOCK & SHEARING LEAN-TO SHELTER
  // ---------------------------------------------------------------------------
  // Thick mossy dry-stone paddock perimeter walls (Y = FLOOR1+1..21)
  // Rear wall (-Z, Z = 18..21, full shelter height up to Y = 46)
  g.box(BARN_X1, FLOOR1 + 1, WALL_Z0, PADDOCK_X1, 46, WALL_Z0 + 3, mats.stoneMid, 'ashlar');
  g.box(BARN_X1, 14, WALL_Z0 - 1, PADDOCK_X1, 16, WALL_Z0 + 1, mats.mossDeep, 'plaster');
  // East wall (+X, X = 132..135): shelter height in rear (Z=18..58), low dry-stone wall in front (Z=58..103)
  g.box(PADDOCK_X1 - 3, FLOOR1 + 1, WALL_Z0, PADDOCK_X1, 34, SHELTER_Z1, mats.stoneMid, 'ashlar');
  g.box(PADDOCK_X1 - 3, FLOOR1 + 1, SHELTER_Z1, PADDOCK_X1, 20, WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(PADDOCK_X1 - 4, 20, SHELTER_Z1, PADDOCK_X1 + 1, 22, WALL_Z1, mats.mossMid, 'plaster');
  // Front paddock wall (+Z, Z = 100..103): low dry-stone wall with wide gate opening X = 88..111
  g.box(BARN_X1, FLOOR1 + 1, WALL_Z1 - 3, 87, 20, WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(BARN_X1, 20, WALL_Z1 - 4, 87, 22, WALL_Z1 + 1, mats.mossMid, 'plaster');
  g.box(112, FLOOR1 + 1, WALL_Z1 - 3, PADDOCK_X1, 20, WALL_Z1, mats.stoneMid, 'ashlar');
  g.box(112, 20, WALL_Z1 - 4, PADDOCK_X1, 22, WALL_Z1 + 1, mats.mossMid, 'plaster');
  // Megalithic moss-draped stone gate piers flanking paddock gate (X = 83..87 & 112..116)
  g.box(83, FLOOR1 + 1, WALL_Z1 - 4, 87, 30, WALL_Z1 + 1, mats.stoneQuoin, 'ashlar');
  g.box(82, 30, WALL_Z1 - 5, 88, 32, WALL_Z1 + 2, mats.mossBright, 'plaster');
  g.box(112, FLOOR1 + 1, WALL_Z1 - 4, 116, 30, WALL_Z1 + 1, mats.stoneQuoin, 'ashlar');
  g.box(111, 30, WALL_Z1 - 5, 117, 32, WALL_Z1 + 2, mats.mossBright, 'plaster');

  // Heavy Cedar Timber Posts & Beam supporting East Shearing Lean-To Shelter (Z = 56..58)
  for (const px of [84, 108, 132]) {
    g.box(px - 1, FLOOR1 + 1, SHELTER_Z1 - 2, px + 1, 36, SHELTER_Z1, mats.timberDark, 'timber');
    g.box(px - 2, FLOOR1 + 1, SHELTER_Z1 - 3, px + 2, FLOOR1 + 5, SHELTER_Z1 + 1, mats.stoneDark, 'ashlar');
  }
  g.box(BARN_X1, 34, SHELTER_Z1 - 2, PADDOCK_X1, 37, SHELTER_Z1 + 1, mats.timberDark, 'timber');

  // ---------------------------------------------------------------------------
  // 4. RECESSED TIMBER-FRAMED GLAZED WINDOWS ON WEST BARN (8 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wx of [29, 57]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wx,
      y0: 38,
      halfW: 4,
      height: 10,
    });
  }
  for (const wx of [30, 54]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wx,
      y0: 20,
      halfW: 5,
      height: 14,
    });
  }
  for (const wz of [38, 80]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'left',
      plane: BARN_X0,
      centerU: wz,
      y0: 20,
      halfW: 5,
      height: 14,
    });
  }
  for (const wz of [72, 90]) {
    addTimberBarnWindow(g, paneRecords, mats, {
      face: 'right',
      plane: BARN_X1,
      centerU: wz,
      y0: 22,
      halfW: 4,
      height: 12,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. LIVING TURF-MEADOW PITCHED BARN ROOF + SHEARING LEAN-TO ROOF + CHIMNEY
  // ---------------------------------------------------------------------------
  // West Barn Pitched Living-Turf Roof (North-South Ridge along X = BARN_CX = 42, Y = 55..90)
  const barnHalfW = 30; // X = 12..72 (overhangs BARN_X0=16..BARN_X1=68)
  const barnSteps = 18; // 18 x 2v = 36v -> Y = 55..90
  for (let s = 0; s < barnSteps; s += 1) {
    const gy0 = PLATE + 1 + s * 2;
    const gy1 = gy0 + 1;
    const span = Math.max(3, barnHalfW - Math.round(s * 1.55));
    const xMin = Math.max(ENV_X0, BARN_CX - span);
    const xMax = Math.min(72, BARN_CX + span);
    // Timber underside + thick living moss-turf top layer
    g.box(xMin, gy0, WALL_Z0 - 3, xMax, gy0, WALL_Z1 + 3, mats.timberDark, 'timber');
    const turfCol = s % 4 === 0 ? mats.mossDeep : (s % 4 === 2 ? mats.mossBright : mats.mossMid);
    g.box(xMin, gy1, WALL_Z0 - 3, xMax, gy1, WALL_Z1 + 3, turfCol, 'plaster');
    // Scattered purple heather tufts along the living turf slope
    if (s % 3 === 1 && span > 6) {
      g.box(xMin + 1, gy1 + 1, 34, xMin + 2, gy1 + 1, 38, mats.heatherPink, 'plaster');
      g.box(xMax - 2, gy1 + 1, 76, xMax - 1, gy1 + 1, 80, mats.heatherPink, 'plaster');
    }
    // Hollow vaulted barn ceiling underneath
    if (span > 7 && s < barnSteps - 3) {
      g.clearBox(xMin + 4, gy0, WALL_Z0 + 4, xMax - 4, gy1, WALL_Z1 - 4);
    }
    // Stone gable end triangles on Front (+Z) & Rear (-Z)
    if (span > 4) {
      g.box(xMin + 3, gy0, WALL_Z0, xMax - 3, gy1, WALL_Z0 + 3, mats.stoneMid, 'ashlar');
      g.box(xMin + 3, gy0, WALL_Z1 - 3, xMax - 3, gy1, WALL_Z1, mats.stoneMid, 'ashlar');
    }
  }
  // Heavy timber ridge beam & central weather-vane pedestal (Y = 89..91)
  g.box(BARN_CX - 2, 89, WALL_Z0 - 4, BARN_CX + 2, 91, WALL_Z1 + 4, mats.timberDark, 'timber');

  // Mossy Stone Hearth Chimney on West Barn Shoulder (X = 14..24, Z = 54..66, Y = 0..102)
  g.box(14, 0, 54, 24, 54, 66, mats.stoneDark, 'ashlar');
  g.box(15, 55, 55, 23, 98, 65, mats.stoneMid, 'ashlar');
  g.box(14, 70, 54, 24, 72, 66, mats.mossMid, 'plaster');
  g.box(14, 96, 54, 24, 99, 66, mats.stoneQuoin, 'ashlar');
  g.box(14, 100, 54, 24, 101, 66, mats.mossDeep, 'plaster');
  g.clearBox(17, 82, 58, 21, 102, 62); // hollow open flue at top

  // East Shearing Lean-To Sloped Living-Turf Roof (X = 68..137, Z = 16..60, Y = 36..54)
  for (let s = 0; s < 9; s += 1) {
    const gy0 = 36 + s * 2;
    const zMax = 60 - s * 4;
    const zMin = Math.max(WALL_Z0 - 2, zMax - 6);
    g.box(BARN_X1, gy0, zMin, PADDOCK_X1 + 2, gy0, zMax, mats.timberMid, 'timber');
    g.box(BARN_X1, gy0 + 1, zMin, PADDOCK_X1 + 2, gy0 + 1, zMax, s % 2 === 0 ? mats.mossMid : mats.mossDeep, 'plaster');
  }
  // Solid rear timber-and-turf backslope cap closing against rear wall Z = 18..26
  g.box(BARN_X1, 50, WALL_Z0 - 2, PADDOCK_X1 + 2, 52, 28, mats.mossMid, 'plaster');

  // ---------------------------------------------------------------------------
  // 6. INTERIOR BARN HEARTH, CHEESE SHELVES, SHEARING BENCH, HAY MANGERS & TROUGH
  // ---------------------------------------------------------------------------
  // West Barn Stone Hearth Fireplace (X = 20..28, Z = 54..66) with 4x4x3 emissive_glow fire core!
  g.box(20, FLOOR1 + 1, 54, 28, FLOOR1 + 18, 66, mats.stoneDark, 'ashlar');
  g.clearBox(23, FLOOR1 + 2, 57, 29, FLOOR1 + 12, 63);
  g.box(23, FLOOR1 + 2, 58, 26, FLOOR1 + 5, 62, mats.fireCore, 'emissive_glow');
  g.box(24, FLOOR1 + 4, 59, 25, FLOOR1 + 6, 61, mats.fireBright, 'emissive_glow');

  // Goat-Cheese Wheel Shelves & Wool-Felt Bales along West Barn North-West Wall (X = 20..30, Z = 24..48)
  g.box(20, FLOOR1 + 1, 24, 28, FLOOR1 + 14, 48, mats.timberMid, 'timber');
  g.clearBox(22, FLOOR1 + 3, 26, 29, FLOOR1 + 8, 46);
  g.clearBox(22, FLOOR1 + 10, 26, 29, FLOOR1 + 13, 46);
  // Large golden goat-cheese wheels on shelf
  for (const cz of [28, 35, 42]) {
    g.box(23, FLOOR1 + 3, cz, 27, FLOOR1 + 6, cz + 4, mats.cheeseWheel, 'plaster');
    g.box(23, FLOOR1 + 10, cz, 27, FLOOR1 + 12, cz + 4, mats.woolCream, 'plaster');
  }

  // East Shearing Shelter: Heavy Timber Shearing Table, Wool-Wheel Stand & Hay Mangers
  g.box(98, FLOOR1 + 1, 32, 110, FLOOR1 + 8, 40, mats.timberMid, 'timber');
  g.box(102, FLOOR1 + 9, 34, 106, FLOOR1 + 12, 38, mats.timberDark, 'timber'); // stand for WHEEL_NODE
  // Golden Hay Mangers along rear paddock wall (X = 76..126, Z = 22..29)
  g.box(76, FLOOR1 + 1, 22, 126, FLOOR1 + 8, 29, mats.timberDark, 'timber');
  g.box(78, FLOOR1 + 7, 23, 124, FLOOR1 + 11, 28, mats.strawGold, 'plaster');
  // Stacked white fleece bales in shelter corner
  g.box(118, FLOOR1 + 1, 34, 129, FLOOR1 + 9, 46, mats.woolCream, 'plaster');
  g.box(120, FLOOR1 + 10, 36, 127, FLOOR1 + 14, 44, mats.woolCream, 'plaster');

  // East Paddock Dry-Stone Sheep-Watering Trough (DRY cavity in voxel grid for waterLayout v2!)
  g.box(TROUGH.x0 - 2, FLOOR1 + 1, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.stoneDark, 'ashlar');
  g.box(TROUGH.x0 - 2, TROUGH.rimVox, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.mossMid, 'plaster');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimVox, TROUGH.z1);
  g.box(TROUGH.x0, FLOOR1 + 1, TROUGH.z0, TROUGH.x1, TROUGH.bottomVox, TROUGH.z1, mats.stoneMid, 'ashlar');
  // Highland spring mossy stone water-spout head built into East paddock wall (X = 127..132, Z = 69..73)
  g.box(128, FLOOR1 + 1, 69, PADDOCK_X1 - 3, 19, 73, mats.stoneQuoin, 'ashlar');
  g.box(126, 15, 70, 129, 17, 72, mats.stoneLight, 'ashlar');

  // ---------------------------------------------------------------------------
  // 7. NOCTURNAL LANTERN PILLARS, RUNE WAYSTONE, FLEECE RACK & SIGN BRACKET
  // ---------------------------------------------------------------------------
  // 2 Warm Shepherd Watch-Lantern Pillars (emissive_glow 3x3x3, touching front cheek walls)
  buildWatchLanternPillar(g, 27, 108, false, mats);
  buildWatchLanternPillar(g, 81, 108, false, mats);
  // 1 Highland Moss-Rune Standing Waystone Brazier at East Paddock Corner (emissive_rune 3x3x3)
  buildWatchLanternPillar(g, 131, 107, true, mats);

  // Fleece drying bar on West front apron (X = 20..30, Z = 104..107, attached to barn wall)
  g.box(20, FLOOR1 + 1, 105, 21, 19, 106, mats.timberDark, 'timber');
  g.box(20, 18, 104, 30, 19, 106, mats.timberWarm, 'timber');

  // Shepherd pennant crossbars on front wall & paddock pier
  g.box(58, 35, WALL_Z1 + 1, 62, 36, WALL_Z1 + 3, mats.timberDark, 'timber');
  g.box(83, 28, WALL_Z1 + 1, 87, 29, WALL_Z1 + 3, mats.timberDark, 'timber');

  // Hanging Shepherd Sign Bracket on +Z Barn Pier (X = 55..57, Y = 36..38, Z = 104..109)
  g.box(55, 36, WALL_Z1 + 1, 57, 38, SIGN_GZ + 1, mats.ironDark, 'metal');
  g.box(55, 33, WALL_Z1 + 1, 57, 35, WALL_Z1 + 3, mats.timberWarm, 'timber');

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildPaddockGateSubGrid() {
  const sg = new VoxelCraftGrid(24, 16, 4, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const ironDark = paint('metal', PAL.ironDark);

  // Vertical split-log gate stiles & diagonal brace
  sg.box(0, 0, 1, 2, 15, 2, timberDark, 'timber');
  sg.box(21, 0, 1, 23, 15, 2, timberDark, 'timber');
  sg.box(10, 0, 1, 12, 14, 2, timberMid, 'timber');
  // 3 horizontal split-log rails
  for (const ry of [2, 7, 12]) {
    sg.box(0, ry, 0, 23, ry + 1, 3, timberMid, 'timber');
  }
  // Forged iron hinge straps & latch
  sg.box(0, 2, 0, 4, 3, 3, ironDark, 'metal');
  sg.box(0, 12, 0, 4, 13, 3, ironDark, 'metal');
  sg.box(21, 7, 0, 23, 8, 3, ironDark, 'metal');
  return sg;
}

function buildWoolWheelSubGrid() {
  const sg = new VoxelCraftGrid(12, 12, 4, { voxelSizeMeters: VS });
  const timberDark = paint('timber', PAL.timberDark);
  const timberWarm = paint('timber', PAL.timberWarm);
  const woolCream = paint('plaster', PAL.woolCream);
  const c = 5.5;

  for (let x = 0; x < 12; x += 1) {
    for (let y = 0; y < 12; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r <= 1.6) {
        sg.box(x, y, 0, x, y, 3, timberDark, 'timber');
      } else if (r >= 4.0 && r <= 5.6) {
        sg.box(x, y, 1, x, y, 2, timberWarm, 'timber');
      } else if (r < 4.0 && (Math.abs(dx) < 0.9 || Math.abs(dy) < 0.9)) {
        sg.box(x, y, 1, x, y, 2, woolCream, 'plaster');
      }
    }
  }
  return sg;
}

function buildWeatherVaneSubGrid() {
  const sg = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const bannerOchre = paint('plaster', PAL.bannerOchre);

  sg.box(5, 0, 1, 6, 9, 2, ironDark, 'metal');
  sg.box(0, 5, 1, 11, 6, 2, ironMid, 'metal');
  sg.box(0, 4, 1, 2, 7, 2, bannerOchre, 'plaster');
  sg.box(9, 3, 1, 11, 8, 2, ironDark, 'metal');
  return sg;
}

function buildShepherdSignSubGrid() {
  const sg = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const timberDark = paint('timber', PAL.timberDark);
  const feltGreen = paint('plaster', PAL.feltGreen);
  const woolCream = paint('plaster', PAL.woolCream);

  sg.box(2, 9, 1, 3, 10, 2, ironDark, 'metal');
  sg.box(6, 9, 1, 7, 10, 2, ironDark, 'metal');
  sg.box(1, 0, 1, 8, 8, 2, timberDark, 'timber');
  sg.box(2, 1, 1, 7, 7, 2, feltGreen, 'plaster');
  sg.box(3, 3, 1, 6, 5, 2, woolCream, 'plaster');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.65, metalness: 0.22, groundOffsetY: 0, lodLevel }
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
  const g = buildSheepfoldGrid(paneRecords);

  const gateGrid = buildPaddockGateSubGrid();
  const wheelGrid = buildWoolWheelSubGrid();
  const vaneGrid = buildWeatherVaneSubGrid();
  const signGrid = buildShepherdSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(wheelGrid, WHEEL_NODE);
  ctx?.inspectGrid?.(vaneGrid, VANE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(84), toLocalY(28), toLocalZ(SHELTER_Z1 + 1.2)]),
      size: Object.freeze([0.88, 1.12]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltGreen,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(114), toLocalY(28), toLocalZ(SHELTER_Z1 + 1.2)]),
      size: Object.freeze([0.88, 1.12]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltCream,
      amplitude: 0.08,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(60), toLocalY(28), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerOchre,
      amplitude: 0.09,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(85), toLocalY(22), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.56, 1.12]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltGreen,
      amplitude: 0.09,
      phase: 2.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(23), toLocalY(14), toLocalZ(106.2)]),
      size: Object.freeze([0.44, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.woolCream,
      amplitude: 0.06,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(28), toLocalY(14), toLocalZ(106.2)]),
      size: Object.freeze([0.44, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.feltCream,
      amplitude: 0.06,
      phase: 1.5,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.12,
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
    [toLocalX(GATE_GX + 12), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WHEEL_NODE,
    wheelGrid,
    [toLocalX(WHEEL_GX), toLocalY(WHEEL_GY), toLocalZ(WHEEL_GZ)],
    [toLocalX(WHEEL_GX), toLocalY(WHEEL_GY + 6), toLocalZ(WHEEL_GZ)],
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
