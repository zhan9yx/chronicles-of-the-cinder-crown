/**
 * @file src/content/packs/cultures/concord_emerald_bough/p3b_c3_eb_bld_heartwood_moonwell_pavilion.js
 * Phase 3 (Wave P3B11 Seat 2) Standalone Concord of the Emerald Bough Module:
 * `c3_eb_bld_heartwood_moonwell_pavilion` - 心木月井圣亭
 * (Heartwood Curved-Eave Moonwell Brocade Pavilion).
 *
 * Phase 3 P3B11 Engineering & Emerald Bough Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F moonwhite fluorite Moonwell sanctum
 *     (`0.0m`) to the 2F open-well Starlight Loom Gallery (`3.40m`) via a continuous 17-step
 *     solid living-heartwood interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`)
 *     with an unobstructed stairwell (`>= 2.60m` headroom at every step and landing), plus
 *     wide clear portals carved via `g.clearBox` (South `2.00m x 2.60m`, East & West
 *     `1.60m x 2.40m`, zero glass in passages, `detached_cells = 0`).
 *  2. 3D `waterLayout` v2 Moonwell & Nocturnal Moonlit Glow: central dry-carved moonwhite
 *     fluorite Moonwell basin with ZERO baked water voxels, paired with canonical 3D
 *     `waterLayout` v2 (`version: 2`, `pools`, `flows`) and soft nocturnal moonlit/firefly
 *     pedestal lanterns, NE incense censer hearth with continuous unobstructed vertical flue,
 *     and 3D orchid blossoms & glowing rune-vines.
 *  3. Signature Concord of the Emerald Bough silhouette: grounded fluorite-root plinth
 *     (`bufMinY === 0`, `groundOffsetY === 0`), living-heartwood root buttresses, tiered
 *     curved-eave emerald silver-leaf dome, and NE Starlight Blossom Spire.
 *  4. Real separable named movable child submesh `moonwell_orchid_chime` built in its own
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

export const entryId = 'c3_eb_bld_heartwood_moonwell_pavilion';

const VS = 0.10; // 100mm moonwhite fluorite, living heartwood & emerald silver-leaf grain
const GRID_W = 108; // 10.80m width
const GRID_H = 112; // 11.20m height
const GRID_D = 104; // 10.40m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Starlight Loom Gallery deck = 3.40m
const PLATE = 66; // Curved-eave emerald silver-leaf dome collar = 6.60m

// Main pavilion sanctum footprint
const A = 14; // West wall
const B = 94; // East wall
const C = 14; // North apse wall
const D = 88; // South curved-eave portal wall
const MID_X = Math.floor((A + B) / 2); // 54
const MID_Z = Math.floor((C + D) / 2); // 51

// Main South Heartwood Moon Portal (`2.00m` wide x `2.60m` tall)
const DOOR_W = 20;
const DOOR_H = 26;

// Central dry-carved moonwhite fluorite Moonwell basin (zero baked water voxels)
const MOONWELL = Object.freeze({
  x0: 44,
  x1: 64,
  z0: 43,
  z1: 63,
  floorY: 3,
  rimY: 7,
});

// Northeast sanctum incense censer hearth & vertical spire flue
const HEARTH_CX = 81;
const HEARTH_CZ = 23;
const FLUE_TOP = 102;

// Real separable named movable child submesh: silver-leaf & glowing orchid hanging wind chime
const CHIME_NODE = 'moonwell_orchid_chime';
const CHIME_VX = MID_X; // 54
const CHIME_VY = 35; // Center at 3.50m (2.90m..4.10m), cleanly above 2.60m South portal
const CHIME_VZ = D + 4; // 92

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const CHIME_CENTER_WORLD = Object.freeze([
  toLocalX(CHIME_VX),
  toLocalY(CHIME_VY),
  toLocalZ(CHIME_VZ),
]);

const CHIME_PIVOT_WORLD = Object.freeze([
  toLocalX(CHIME_VX),
  toLocalY(CHIME_VY + 5),
  toLocalZ(CHIME_VZ),
]);

const WELL_MIN_X = toLocalX(MOONWELL.x0 + 2);
const WELL_MAX_X = toLocalX(MOONWELL.x1 - 2);
const WELL_MIN_Z = toLocalZ(MOONWELL.z0 + 2);
const WELL_MAX_Z = toLocalZ(MOONWELL.z1 - 2);

// Canonical 3D waterLayout v2 for the central dry-carved Moonwell basin
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'heartwood_central_moonwell_pool',
      outlineXZ: Object.freeze([
        Object.freeze([WELL_MIN_X, WELL_MIN_Z]),
        Object.freeze([WELL_MAX_X, WELL_MIN_Z]),
        Object.freeze([WELL_MAX_X, WELL_MAX_Z]),
        Object.freeze([WELL_MIN_X, WELL_MAX_Z]),
      ]),
      bottomY: toLocalY(MOONWELL.floorY),
      levelY: 0.58,
      rimY: toLocalY(MOONWELL.rimY),
      waveM: 0.014,
    }),
  ]),
  flows: Object.freeze([]),
});

const CENTRAL_MOONWELL_BASIN = Object.freeze({
  id: 'heartwood_central_moonwell_basin',
  kind: 'moonwell_sanctum_font',
  dryCarved: true,
  bakedWaterVoxels: 0,
  floorY: toLocalY(MOONWELL.floorY),
  rimY: toLocalY(MOONWELL.rimY),
  waterLevelY: 0.58,
  boundsMeters: Object.freeze({
    minX: WELL_MIN_X,
    maxX: WELL_MAX_X,
    minY: toLocalY(MOONWELL.floorY),
    maxY: toLocalY(MOONWELL.rimY),
    minZ: WELL_MIN_Z,
    maxZ: WELL_MAX_Z,
  }),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'sanctum_moon_incense_hearth',
      roomId: 'moonwell_brocade_sanctum',
      positionMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(4), toLocalZ(HEARTH_CZ)]),
      flueExitMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLUE_TOP), toLocalZ(HEARTH_CZ)]),
      throughFlue: true,
    }),
  ]),
});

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
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([CENTRAL_MOONWELL_BASIN]),
  waterLayout,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'moonwell_brocade_sanctum',
      name: '一层月白莹石月井圣殿',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '中央干雕月白莹石月井圣泉池（3D waterLayout v2）',
        '东北星辉焚香炉与直通塔顶竖向烟道',
        '17级活心木室内阶梯直通二层观星织锦环廊',
        '夜间月华石柱灯盏与北龛月纹圣碑',
      ]),
    }),
    Object.freeze({
      id: 'starlight_loom_gallery',
      name: '二层星辉织锦观星环廊',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '中庭月井采光天井与月白莹石环栏',
        '银叶织锦木机与翠叶银纹穹顶',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '心木月井圣亭',
  nameEn: 'Heartwood Curved-Eave Moonwell Brocade Pavilion',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'concord_emerald_bough',
  buildingRole: 'moonwell_brocade_pavilion',
  massingTopology: 'heartwood_dome_pavilion',
  lore: '翠枝同盟以活体心木巨柱与月白莹石筑成的双层曲檐圣亭，层叠翠叶银纹穹顶与东北星辉花塔相映；三向拱门敞开可通，中庭设干雕月井圣泉池并配十七级心木阶梯直上二层观星织锦环廊，入夜时月华灯盏与兰花风铃泛起柔和幽光。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: CENTRAL_MOONWELL_BASIN,
  waterLayout,
  facilities: FACILITIES,
  tags: Object.freeze([
    'concord_emerald_bough',
    'heartwood_moonwell',
    'pavilion',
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
    node: CHIME_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: CHIME_PIVOT_WORLD,
    amplitudeRad: 0.15,
    frequencyHz: 0.36,
    phaseRad: 0.3,
    description: 'Swinging silver-leaf and glowing orchid blossom wind chime suspended beneath the South heartwood portal arch.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_moonwell_south_portal',
      kind: 'door_entry',
      label: '心木曲檐南向圣门',
      approachLocal: makePose(MID_X, GRADE, D + 8, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D + 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, Math.PI),
    }),
    Object.freeze({
      id: 'sock_central_moonwell_spring',
      kind: 'water_trough',
      label: '中庭月白莹石月井圣泉',
      approachLocal: makePose(MID_X, GRADE, MOONWELL.z1 + 5, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 6, MOONWELL.z1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, MOONWELL.z1 + 7, 0),
    }),
    Object.freeze({
      id: 'sock_starlight_brocade_loom',
      kind: 'workstation',
      label: '二层星辉银叶织锦机',
      approachLocal: makePose(54, FLOOR2, 32, Math.PI),
      contactLocal: makePose(54, FLOOR2 + 8, 24, Math.PI),
      exitLocal: makePose(54, FLOOR2, 34, 0),
    }),
    Object.freeze({
      id: 'sock_sanctum_incense_hearth',
      kind: 'hearth_light',
      label: '东北月华焚香圣炉',
      approachLocal: makePose(74, GRADE, 30, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX, GRADE + 5, 28, Math.PI * 0.5),
      exitLocal: makePose(72, GRADE, 32, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_moon_rune_stele',
      kind: 'relic_clue',
      label: '北龛翠枝月纹铭文碑',
      approachLocal: makePose(54, GRADE, 26, Math.PI),
      contactLocal: makePose(54, GRADE + 12, 19, Math.PI),
      exitLocal: makePose(54, GRADE, 28, 0),
    }),
    Object.freeze({
      id: 'sock_orchid_chime_control',
      kind: 'mechanism_control',
      label: '门廊兰花银叶风铃',
      part: CHIME_NODE,
      approachLocal: makePose(MID_X + 8, GRADE, D + 6, Math.PI),
      contactLocal: makePose(CHIME_VX, CHIME_VY, CHIME_VZ, Math.PI),
      exitLocal: makePose(MID_X + 8, GRADE, D + 8, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'moonwell_south_portal',
      kind: 'door',
      socket: 'sock_moonwell_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'central_moonwell_spring',
      kind: 'water',
      socket: 'sock_central_moonwell_spring',
      at: Object.freeze([toLocalX(MID_X), toLocalY(MOONWELL.rimY), toLocalZ(53)]),
    }),
    Object.freeze({
      id: 'silver_brocade_loom',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_starlight_brocade_loom',
      at: Object.freeze([toLocalX(54), toLocalY(FLOOR2 + 9), toLocalZ(23)]),
    }),
    Object.freeze({
      id: 'sanctum_incense_hearth',
      kind: 'light',
      socket: 'sock_sanctum_incense_hearth',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'moon_rune_stele',
      kind: 'clue',
      socket: 'sock_moon_rune_stele',
      at: Object.freeze([toLocalX(54), 1.3, toLocalZ(18)]),
    }),
    Object.freeze({
      id: 'orchid_chime_control',
      kind: 'control',
      node: CHIME_NODE,
      socket: 'sock_orchid_chime_control',
      at: CHIME_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  fluoriteLight: 0xe6ece6,
  fluoriteMid: 0xcbd6cc,
  fluoriteDark: 0x9aa89e,
  heartwoodDark: 0x4b3525,
  heartwoodMid: 0x6d4e37,
  heartwoodWarm: 0x8b6749,
  emeraldLeaf: 0x2c6e53,
  emeraldDeep: 0x1e4f3c,
  silverLeaf: 0x8ab89d,
  silverTrim: 0xc9d8d2,
  orchidPetal: 0xc878b8,
  brocadeSilver: 0xd9e4de,
  brocadeOrchid: 0x8f5686,
  moonGlow: 0x9ef4ff,
  fireflyGlow: 0xdcf788,
  incenseGlow: 0xffb25e,
});

function buildOrchidChimeGrid() {
  // Real separable movable child submesh: silver-leaf & glowing orchid hanging wind chime
  const cg = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  const silverMat = paint('metal', PAL.silverTrim);
  const emeraldMat = paint('plaster', PAL.emeraldLeaf);
  const orchidMat = paint('plaster', PAL.orchidPetal);

  // Silver suspension ring & curved leaf canopy (y = 8..11)
  cg.box(3, 9, 3, 4, 11, 4, silverMat);
  cg.box(1, 8, 1, 6, 8, 6, emeraldMat);
  // Four hanging silver chimes & orchid blossom petals around central glowing moon-pearl
  cg.box(1, 3, 3, 1, 7, 4, silverMat);
  cg.box(6, 4, 3, 6, 7, 4, silverMat);
  cg.box(3, 2, 1, 4, 7, 1, orchidMat);
  cg.box(3, 3, 6, 4, 7, 6, orchidMat);
  cg.box(3, 4, 3, 4, 6, 4, PAL.moonGlow, 'emissive_lamp');
  return cg;
}

function drawMoonPedestalLantern(g, cx, y0, cz, stoneMat, silverMat, glowHex) {
  g.box(cx - 1, y0, cz - 1, cx + 1, y0 + 4, cz + 1, stoneMat);
  g.box(cx - 1, y0 + 5, cz - 1, cx + 1, y0 + 5, cz + 1, silverMat);
  g.box(cx, y0 + 6, cz, cx, y0 + 7, cz, glowHex, 'emissive_lamp');
  g.box(cx - 1, y0 + 8, cz - 1, cx + 1, y0 + 8, cz + 1, silverMat);
}

function carveElvenLancetNS(g, cx, y0, y1, wallZ, outDir, mats) {
  const hw = 3;
  g.clearBox(cx - hw, y0, wallZ - 2, cx + hw, y1, wallZ + 2);
  g.box(cx - hw - 1, y0 - 1, wallZ - 1, cx + hw + 1, y0 - 1, wallZ + outDir * 2, mats.silverTrim);
  g.box(cx - hw - 1, y1 + 1, wallZ - 1, cx + hw + 1, y1 + 1, wallZ + outDir * 2, mats.heartwood);
}

function carveElvenLancetEW(g, wallX, y0, y1, cz, outDir, mats) {
  const hw = 3;
  g.clearBox(wallX - 2, y0, cz - hw, wallX + 2, y1, cz + hw);
  g.box(wallX - 1, y0 - 1, cz - hw - 1, wallX + outDir * 2, y0 - 1, cz + hw + 1, mats.silverTrim);
  g.box(wallX - 1, y1 + 1, cz - hw - 1, wallX + outDir * 2, y1 + 1, cz + hw + 1, mats.heartwood);
}

function buildMoonwellPavilionVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    fluoriteLight: paint('ashlar', PAL.fluoriteLight),
    fluoriteMid: paint('ashlar', PAL.fluoriteMid),
    fluoriteDark: paint('ashlar', PAL.fluoriteDark),
    heartwood: paint('timber', PAL.heartwoodDark),
    heartwoodMid: paint('timber', PAL.heartwoodMid),
    heartwoodWarm: paint('timber', PAL.heartwoodWarm),
    emerald: paint('plaster', PAL.emeraldLeaf),
    emeraldDeep: paint('plaster', PAL.emeraldDeep),
    silverLeaf: paint('plaster', PAL.silverLeaf),
    silverTrim: paint('metal', PAL.silverTrim),
    orchid: paint('plaster', PAL.orchidPetal),
  };

  // =========================================================================
  // 1. GROUNDED FLUORITE-ROOT PLINTH & TWO-STORY HEARTWOOD SANCTUM SHELL
  // =========================================================================
  // Continuous ground fluorite terrace at gy = 0..1 (bufMinY === 0)
  g.box(A - 4, GRADE, C - 4, B + 4, 1, D + 6, mats.fluoriteDark);
  g.box(A - 1, 1, C - 1, B + 1, 1, D + 1, mats.fluoriteLight);

  // Main two-story moonwhite fluorite sanctum shell (gy = 1..PLATE)
  g.box(A, 1, C, B, FLOOR2 - 1, D, mats.fluoriteLight);
  g.box(A, FLOOR2, C, B, PLATE, D, mats.fluoriteMid);
  g.clearBox(A + 3, 2, C + 3, B - 3, PLATE - 1, D - 3);

  // 2F Starlight Loom Gallery deck at gy = FLOOR2 - 1..FLOOR2 with open central Moonwell light-well
  g.box(A + 2, FLOOR2 - 1, C + 2, B - 2, FLOOR2, D - 2, mats.heartwoodWarm);
  g.clearBox(40, FLOOR2 - 1, 41, 68, FLOOR2 + 2, 65);
  // Moonwhite fluorite & silver-leaf balustrade around the central 2F Moonwell overlook
  g.box(39, FLOOR2 + 1, 40, 69, FLOOR2 + 7, 40, mats.fluoriteLight);
  g.box(39, FLOOR2 + 1, 66, 69, FLOOR2 + 7, 66, mats.fluoriteLight);
  g.box(39, FLOOR2 + 1, 40, 39, FLOOR2 + 7, 66, mats.fluoriteLight);
  g.box(69, FLOOR2 + 1, 40, 69, FLOOR2 + 7, 66, mats.fluoriteLight);
  g.box(39, FLOOR2 + 8, 40, 69, FLOOR2 + 8, 40, mats.silverTrim);
  g.box(39, FLOOR2 + 8, 66, 69, FLOOR2 + 8, 66, mats.silverTrim);
  g.box(39, FLOOR2 + 8, 40, 39, FLOOR2 + 8, 66, mats.silverTrim);
  g.box(69, FLOOR2 + 8, 40, 69, FLOOR2 + 8, 66, mats.silverTrim);

  // Living-heartwood root buttresses & soaring structural columns embracing all 4 facades
  for (const px of [A, A + 22, B - 22, B]) {
    g.box(px - 2, 1, D - 1, px + 2, 14, D + 3, mats.heartwood);
    g.box(px - 1, 15, D - 1, px + 1, PLATE + 2, D + 2, mats.heartwoodMid);
    g.box(px - 2, 1, C - 3, px + 2, 14, C + 1, mats.heartwood);
    g.box(px - 1, 15, C - 2, px + 1, PLATE + 2, C + 1, mats.heartwoodMid);
  }
  for (const pz of [C, MID_Z - 14, MID_Z + 14, D]) {
    g.box(A - 3, 1, pz - 2, A + 1, 14, pz + 2, mats.heartwood);
    g.box(A - 2, 15, pz - 1, A + 1, PLATE + 2, pz + 1, mats.heartwoodMid);
    g.box(B - 1, 1, pz - 2, B + 3, 14, pz + 2, mats.heartwood);
    g.box(B - 1, 15, pz - 1, B + 2, PLATE + 2, pz + 1, mats.heartwoodMid);
  }
  // Curved-eave heartwood cornice collar at FLOOR2 & PLATE
  for (const by of [FLOOR2, PLATE - 1]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, mats.heartwood);
    g.box(A - 2, by, D - 1, B + 2, by + 1, D + 2, mats.heartwood);
    g.box(A - 2, by, C - 2, A + 1, by + 1, D + 2, mats.heartwood);
    g.box(B - 1, by, C - 2, B + 2, by + 1, D + 2, mats.heartwood);
  }

  // =========================================================================
  // 2. WIDE UNOBSTRUCTED PORTALS & 17-STEP CONTINUOUS HEARTWOOD STAIRCASE
  // =========================================================================
  // South Heartwood Curved-Eave Moon Portal (`2.00m` wide x `2.60m` tall, zero glass)
  const doorX0 = MID_X - Math.floor(DOOR_W / 2); // 44
  const doorX1 = doorX0 + DOOR_W - 1; // 63
  g.clearBox(doorX0, 2, D - 4, doorX1, 1 + DOOR_H, D + 5);
  g.box(doorX0 - 2, 1, D - 1, doorX0 - 1, 2 + DOOR_H, D + 3, mats.heartwood);
  g.box(doorX1 + 1, 1, D - 1, doorX1 + 2, 2 + DOOR_H, D + 3, mats.heartwood);
  // Curved-eave emerald portal canopy arch above South doorway (gy = 30..41)
  g.box(doorX0 - 4, 29, D + 1, doorX1 + 4, 31, D + 6, mats.heartwood);
  g.box(doorX0 - 6, 32, D + 1, doorX1 + 6, 34, D + 7, mats.emerald);
  g.box(doorX0 - 4, 35, D + 1, doorX1 + 4, 37, D + 6, mats.silverLeaf);
  // Solid bracket arm at gy = 40 projecting to CHIME_VZ = 92 for separable orchid wind chime
  g.box(CHIME_VX - 1, 39, D + 1, CHIME_VX + 1, 41, CHIME_VZ + 1, mats.heartwood);
  // Flanking nocturnal moonlit pedestal lanterns outside South portal
  drawMoonPedestalLantern(g, doorX0 - 5, 2, D + 4, mats.fluoriteMid, mats.silverTrim, PAL.moonGlow);
  drawMoonPedestalLantern(g, doorX1 + 5, 2, D + 4, mats.fluoriteMid, mats.silverTrim, PAL.moonGlow);

  // Secondary East & West arched cloister portals (`1.60m` wide x `2.40m` tall, zero glass)
  g.clearBox(A - 4, 2, 44, A + 4, 25, 59);
  g.clearBox(B - 4, 2, 44, B + 4, 25, 59);
  g.box(A - 2, 26, 43, A + 1, 28, 60, mats.heartwood);
  g.box(B - 1, 26, 43, B + 2, 28, 60, mats.heartwood);

  // 17-Step Solid Living-Heartwood Interior Staircase along West wall (FLOOR1 -> FLOOR2 = 34)
  // Width = 12 voxels (1.20m), rise = 2 voxels (0.20m), tread = 3 voxels (0.30m)
  const ST_X0 = A + 4; // 18
  const ST_X1 = A + 15; // 29
  g.clearBox(ST_X0 - 1, FLOOR2 - 1, C + 8, ST_X1 + 1, FLOOR2 + 26, D - 8);
  for (let i = 0; i < 17; i += 1) {
    const sy = (i + 1) * 2; // 2, 4, ..., 34
    const sz1 = 75 - i * 3; // 75, 72, ..., 27
    const sz0 = sz1 - 2; // 73, 70, ..., 25
    g.box(ST_X0, 2, sz0, ST_X1, sy, sz1, mats.heartwoodWarm);
  }
  // Carved fluorite stair rail along East edge on 2F
  g.box(ST_X1 + 1, FLOOR2 + 1, 26, ST_X1 + 2, FLOOR2 + 8, 74, mats.fluoriteLight);

  // =========================================================================
  // 3. CENTRAL DRY-CARVED MOONWELL BASIN (3D waterLayout v2) & SANCTUM FEATURES
  // =========================================================================
  // Dry-carved moonwhite fluorite Moonwell basin (ZERO baked water voxels!)
  g.box(MOONWELL.x0, 2, MOONWELL.z0, MOONWELL.x1, MOONWELL.rimY, MOONWELL.z1, mats.fluoriteLight);
  g.box(MOONWELL.x0, MOONWELL.rimY, MOONWELL.z0, MOONWELL.x1, MOONWELL.rimY, MOONWELL.z1, mats.silverTrim);
  g.clearBox(MOONWELL.x0 + 2, MOONWELL.floorY + 1, MOONWELL.z0 + 2, MOONWELL.x1 - 2, MOONWELL.rimY + 3, MOONWELL.z1 - 2);
  g.box(MOONWELL.x0 + 2, MOONWELL.floorY, MOONWELL.z0 + 2, MOONWELL.x1 - 2, MOONWELL.floorY, MOONWELL.z1 - 2, mats.fluoriteDark);
  // Four corner nocturnal firefly/moonlit pedestal lanterns framing the central Moonwell
  for (const lx of [MOONWELL.x0 - 1, MOONWELL.x1 + 1]) {
    for (const lz of [MOONWELL.z0 - 1, MOONWELL.z1 + 1]) {
      drawMoonPedestalLantern(g, lx, 2, lz, mats.fluoriteMid, mats.silverTrim, PAL.fireflyGlow);
    }
  }

  // North Moon-Rune Sanctuary Stele (matched to clue port)
  g.box(48, 2, C + 4, 60, 22, C + 6, mats.fluoriteLight);
  g.box(51, 8, C + 6, 57, 16, C + 6, PAL.moonGlow, 'emissive_lamp');

  // 2F Starlight Silver-Brocade Loom along North gallery wall (matched to weaving station port)
  g.box(46, FLOOR2 + 1, C + 6, 62, FLOOR2 + 12, C + 12, mats.heartwoodMid);
  g.box(48, FLOOR2 + 4, C + 8, 60, FLOOR2 + 10, C + 10, mats.silverLeaf);

  // NE Sanctum Incense Censer Hearth & Continuous Unobstructed Vertical Spire Flue
  g.box(HEARTH_CX - 5, 2, HEARTH_CZ - 5, HEARTH_CX + 5, FLUE_TOP, HEARTH_CZ + 5, mats.fluoriteMid);
  g.clearBox(HEARTH_CX - 2, 2, HEARTH_CZ - 1, HEARTH_CX + 2, 11, HEARTH_CZ + 6);
  g.box(HEARTH_CX - 1, 2, HEARTH_CZ - 1, HEARTH_CX + 1, 4, HEARTH_CZ + 1, PAL.incenseGlow, 'emissive_lamp');
  g.box(HEARTH_CX - 6, FLUE_TOP - 2, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP, HEARTH_CZ + 6, mats.emerald);
  g.box(HEARTH_CX - 3, FLUE_TOP + 1, HEARTH_CZ - 3, HEARTH_CX + 3, FLUE_TOP + 4, HEARTH_CZ + 3, mats.silverLeaf);
  g.clearBox(HEARTH_CX - 1, 5, HEARTH_CZ - 1, HEARTH_CX + 1, FLUE_TOP + 6, HEARTH_CZ + 1);

  // =========================================================================
  // 4. TIERED EMERALD SILVER-LEAF CURVED-EAVE DOME & 3D RUNE-VINES
  // =========================================================================
  // Sweeping curved-eave emerald roof collar (gy = PLATE..PLATE+4)
  g.box(A - 6, PLATE, C - 6, B + 6, PLATE + 2, D + 6, mats.emeraldDeep);
  g.box(A - 4, PLATE + 3, C - 4, B + 4, PLATE + 4, D + 4, mats.emerald);
  g.clearBox(A + 3, PLATE, C + 3, B - 3, PLATE + 4, D - 3);

  // Tiered Emerald & Silver-Leaf Dome rising from gy = 70 to gy = 92 (thick 6-connected walls)
  for (let dy = 0; dy <= 22; dy += 1) {
    const t = dy / 22;
    const rx = Math.max(3, Math.round(38 * Math.cos(t * Math.PI * 0.45)));
    const rz = Math.max(3, Math.round(35 * Math.cos(t * Math.PI * 0.45)));
    const dMat = dy % 5 === 0 ? mats.silverLeaf : (dy % 2 === 0 ? mats.emerald : mats.emeraldDeep);
    g.box(MID_X - rx, PLATE + 4 + dy, MID_Z - rz, MID_X + rx, PLATE + 4 + dy, MID_Z + rz, dMat);
    if (rx > 8 && rz > 8) {
      g.clearBox(MID_X - rx + 4, PLATE + 4 + dy, MID_Z - rz + 4, MID_X + rx - 4, PLATE + 4 + dy, MID_Z + rz - 4);
    }
  }
  // Silver-leaf moon-crescent finial atop dome apex (gy = 93..105)
  g.box(MID_X - 1, 93, MID_Z - 1, MID_X + 1, 102, MID_Z + 1, mats.silverTrim);
  g.box(MID_X - 3, 101, MID_Z, MID_X + 3, 103, MID_Z, PAL.moonGlow, 'emissive_lamp');

  // 3D Wall-Attached Emerald Rune-Vines & Orchid Blossoms (100% attached to masonry!)
  g.box(20, 12, D, 28, 48, D + 1, mats.emerald);
  g.box(22, 24, D + 1, 26, 36, D + 1, mats.orchid);
  g.box(80, 14, D, 88, 50, D + 1, mats.emerald);
  g.box(82, 26, D + 1, 86, 38, D + 1, mats.orchid);
  g.box(A - 1, 14, 24, A, 48, 34, mats.emerald);
  g.box(A - 1, 24, 26, A, 36, 31, mats.orchid);
  g.box(B, 14, 68, B + 1, 48, 78, mats.emerald);
  g.box(B, 24, 70, B + 1, 36, 75, mats.orchid);

  // =========================================================================
  // 5. RECESSED ELVEN LANCET WINDOWS (glassPanes) & SILVER-BROCADE BANNERS
  // =========================================================================
  carveElvenLancetNS(g, 33, FLOOR2 + 8, FLOOR2 + 22, D, 1, mats);
  carveElvenLancetNS(g, 75, FLOOR2 + 8, FLOOR2 + 22, D, 1, mats);
  carveElvenLancetNS(g, 36, FLOOR2 + 8, FLOOR2 + 22, C, -1, mats);
  carveElvenLancetNS(g, 66, FLOOR2 + 8, FLOOR2 + 22, C, -1, mats);
  carveElvenLancetEW(g, A, FLOOR2 + 8, FLOOR2 + 22, MID_Z, -1, mats);
  carveElvenLancetEW(g, B, FLOOR2 + 8, FLOOR2 + 22, MID_Z, 1, mats);

  // Solid projecting heartwood/silver banner arms for 4 silk banners
  for (const bx of [36, 72]) {
    g.box(bx - 3, 30, D, bx + 3, 30, D + 3, mats.heartwood);
  }
  g.box(A - 3, 32, 34, A, 32, 40, mats.heartwood);
  g.box(B, 32, 64, B + 3, 32, 70, mats.heartwood);

  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(FLOOR2 + 15), toLocalZ(D)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(75), toLocalY(FLOOR2 + 15), toLocalZ(D)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(FLOOR2 + 15), toLocalZ(C)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(66), toLocalY(FLOOR2 + 15), toLocalZ(C)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(FLOOR2 + 15), toLocalZ(MID_Z)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(FLOOR2 + 15), toLocalZ(MID_Z)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.moonGlow, opacity: 0.34 }),
  ]);

  // 4 Silver-Brocade & Orchid Silk Banners pinned strictly below solid heartwood arms (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(36), 2.35, toLocalZ(D + 2.5)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.brocadeSilver, amplitude: 0.08, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(72), 2.35, toLocalZ(D + 2.5)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.brocadeOrchid, amplitude: 0.08, phase: 1.3 }),
    Object.freeze({ position: Object.freeze([toLocalX(A - 2.5), 2.55, toLocalZ(37)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.brocadeSilver, amplitude: 0.08, phase: 2.4 }),
    Object.freeze({ position: Object.freeze([toLocalX(B + 2.5), 2.55, toLocalZ(67)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.brocadeOrchid, amplitude: 0.08, phase: 3.5 }),
  ]);

  return { g, glassPanes, clothParts };
}

export function build(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildMoonwellPavilionVoxels();
  const chimeGrid = buildOrchidChimeGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(chimeGrid, CHIME_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Build & attach the real separable `moonwell_orchid_chime` child mesh with real buffers
  const chimeHandle = buildCraftAssetHandle(CHIME_NODE, chimeGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = CHIME_CENTER_WORLD;
  for (const buf of chimeHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const chimeGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: CHIME_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: chimeHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: CHIME_NODE,
      pivotLocal: CHIME_PIVOT_WORLD,
      bounds: chimeHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(chimeGroup);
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
