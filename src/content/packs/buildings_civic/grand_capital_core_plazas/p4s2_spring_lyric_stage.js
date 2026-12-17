/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_spring_lyric_stage.js
 * Phase 4 (Wave P4B07 Seat neon02) Building Upgrade:
 * `c9_cap_wb_spring_lyric_stage` (清泉吟唱台 / Spring-Channel Acoustic Lyric Stage).
 *
 * Whitebirch Grand Capital (Emerald Bough Concord) woodland acoustic amphitheater & 2-story
 * luthier pavilion (`VS = 0.08m`, grounded at `minY = 0`):
 * - Celadon-moss stone & ivory-marble plinth with central ceremonial bridge spanning twin
 *   dry-carved reflecting spring channels (`waterLayout` v2: 2 pools + 2 carved spring spout flows).
 * - Open-air silver-birch & ivory-marble recital stage (+Z) with 6 recessed nocturnal brass
 *   stage footlights (`emissive_glow`), flanking colonnade piers, ribbed emerald-shingle acoustic
 *   shell canopy with overhead stage glow (`emissive_glow`), and gilded brass lyre roof finial.
 * - Walkable 2-story Backstage Luthier & Instrument Pavilion (`1F 0.48m -> 2F 3.36m`) linked by
 *   a continuous 18-step birch-and-marble staircase (`levels_disconnected = false`), 12 recessed
 *   mullioned windows (`glassPanes`), and 6 emerald-and-ivory festival banners (`clothParts`).
 * - 3 real separable kinetic submeshes (zero double offset): `acoustic_lyre_chime` (`oscillate`),
 *   `stage_curtain_gate_leaf` (`actuator` + `travel: 'rotate'`), and `lyric_guild_sign` (`oscillate`).
 * - Full top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *   `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`).
 */

import { Vector3, Quaternion, Euler } from 'three';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_wb_spring_lyric_stage';

const VS = 0.08;
const GRID_W = 156;
const GRID_H = 144;
const GRID_D = 152;

// Grounded occupied footprint envelope: X = 4..151 (11.84m), Z = 4..147 (11.44m)
const ENV_X0 = 4;
const ENV_X1 = 151;
const ENV_Z0 = 4;
const ENV_Z1 = 147;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 78.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 76.0

const GRADE = 0;
const FLOOR1 = 6;       // 0.48m recital stage & 1F luthier hall level
const FLOOR2 = 42;      // 3.36m 2F luthier & acoustic gallery loft
const EAVES = 82;       // 6.56m pavilion eaves
const SHELL_TOP = 122;  // 9.76m ribbed acoustic shell crown
const FINIAL_TOP = 136; // 10.88m gilded brass lyre finial tip

// Backstage 2-Story Luthier Pavilion Footprint
const HALL_X0 = 20;
const HALL_X1 = 135;
const HALL_Z0 = 16;
const HALL_Z1 = 74;
const STAGE_Z1 = 118;
const MID_X = 78;

// Twin Front Reflecting Spring Channels (`waterLayout` v2)
const POOL_W = Object.freeze({ x0: 16, x1: 58, z0: 122, z1: 138, bottomVox: 3, rimVox: 8 });
const POOL_E = Object.freeze({ x0: 97, x1: 139, z0: 122, z1: 138, bottomVox: 3, rimVox: 8 });

// Kinetic submesh anchor coordinates (voxel space)
const CHIME_NODE = 'acoustic_lyre_chime';
const CHIME_GX = MID_X;
const CHIME_GY = 78; // top of 14v chime meets shell arch keystone at y = 92
const CHIME_GZ = 114;

const GATE_NODE = 'stage_curtain_gate_leaf';
const GATE_GX = 91;
const GATE_GY = FLOOR1 + 1; // 7 -> 0.56m
const GATE_GZ = HALL_Z1 + 1; // 75

const SIGN_NODE = 'lyric_guild_sign';
const SIGN_GX = 18;
const SIGN_GY = 38; // top of 12v sign meets iron bracket at y = 50
const SIGN_GZ = STAGE_Z1 + 2; // 120

const round4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => round4((gx - OCC_MID_X) * VS);
const toLocalY = (gy) => round4((gy - GRADE) * VS);
const toLocalZ = (gz) => round4((gz - OCC_MID_Z) * VS);

const PAL = Object.freeze({
  celadonDark: 0x4d5e52,
  celadonMid: 0x6f8072,
  marbleIvory: 0xeae6dc,
  marbleWarm: 0xd8d1c2,
  marbleShade: 0xbcb5a6,
  birchPale: 0xc9b99b,
  birchWarm: 0xa68c69,
  birchDark: 0x6e563c,
  emeraldRoof: 0x2f6b4f,
  emeraldAlt: 0x3e8563,
  emeraldDark: 0x224f3a,
  brassGilt: 0xd4b254,
  bronzeDark: 0x6e5b32,
  ironDark: 0x2e3633,
  bannerEmerald: 0x2d7a64,
  bannerCream: 0xf2ead7,
  windowGlass: 0x9cd4c8,
  stageGlow: 0xffcf6e,
  seaGlassGlow: 0x7af0d4,
  hearthEmber: 0xff8a3d,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  name: '清泉吟唱台',
  nameEn: 'Spring-Channel Acoustic Lyric Stage',
  shortName: 'spring_lyric_stage',
  category: 'building',
  capitalKey: 'whitebirch',
  polityId: 'concord_emerald_bough',
  premisesCategory: 'lyric_amphitheater',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: EAVES,
  plan: Object.freeze([HALL_X0, HALL_X1, HALL_Z0, STAGE_Z1]),
  minY: 0,
  doorW: 2.56,
  doorH: 2.56,
});

export const facadePlan = Object.freeze({
  a: HALL_X0,
  b: HALL_X1,
  c: HALL_Z0,
  d: HALL_Z1,
  mid: MID_X,
  grade: GRADE,
  plate: EAVES,
  facing: '+Z',
});

export const interiorMeta = Object.freeze({
  interiorMode: 'authored_voxel_building',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2)]),
  door: Object.freeze({
    id: 'stage_backstage_portal',
    axis: 'z',
    x: toLocalX(MID_X),
    y: toLocalY(FLOOR1),
    z: toLocalZ(HALL_Z1),
    widthMeters: 2.56,
    heightMeters: 2.56,
    depthM: 0.48,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'stage_backstage_portal',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 2.56,
      boundsVoxels: Object.freeze({ x0: 62, x1: 93, y0: FLOOR1 + 1, y1: FLOOR1 + 32, z0: HALL_Z1 - 3, z1: HALL_Z1 }),
    }),
    Object.freeze({
      id: 'north_luthier_garden_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.44,
      boundsVoxels: Object.freeze({ x0: 27, x1: 44, y0: FLOOR1 + 1, y1: FLOOR1 + 28, z0: HALL_Z0, z1: HALL_Z0 + 3 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lyric_stage_and_luthier_hall_1f',
      name: '一层清泉吟唱台与制琴雅轩',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 4),
        maxX: toLocalX(HALL_X1 - 4),
        minZ: toLocalZ(HALL_Z0 + 4),
        maxZ: toLocalZ(HALL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'upper_luthier_acoustic_gallery_2f',
      name: '二层琴弦调音与乐谱阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 4),
        maxX: toLocalX(HALL_X1 - 4),
        minZ: toLocalZ(HALL_Z0 + 4),
        maxZ: toLocalZ(HALL_Z1 - 4),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 0.85,
    pivot: Object.freeze([toLocalX(CHIME_GX), toLocalY(CHIME_GY + 13), toLocalZ(CHIME_GZ)]),
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 0.9,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'lyric_amphitheater',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stage_backstage_portal',
      label: '清泉吟唱台后台拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 12) }) }),
    }),
    Object.freeze({
      id: 'sock_bard_recital_dais',
      label: '林泉吟游乐师演艺主台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1 + 8), z: toLocalZ(98) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
    }),
    Object.freeze({
      id: 'sock_luthier_carving_bench',
      label: '白桦制琴师音板工台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1 + 9), z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1), z: toLocalZ(58) }) }),
    }),
    Object.freeze({
      id: 'sock_spring_reflecting_channel',
      label: '台前清泉映月声学石渠',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: toLocalY(FLOOR1), z: toLocalZ(130) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(58), y: toLocalY(POOL_W.rimVox), z: toLocalZ(130) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: toLocalY(FLOOR1), z: toLocalZ(130) }) }),
    }),
    Object.freeze({
      id: 'sock_recital_program_plaque',
      label: '清泉诗乐演出节目牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(58), y: toLocalY(FLOOR1), z: toLocalZ(142) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: toLocalY(FLOOR1 + 12), z: toLocalZ(140) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(58), y: toLocalY(FLOOR1), z: toLocalZ(144) }) }),
    }),
    Object.freeze({
      id: 'sock_backstage_gate_control',
      label: '雅轩雕木格栅门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 4), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 12), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
    }),
    Object.freeze({
      id: 'sock_acoustic_chime_control',
      label: '声学穹顶金琴风铃拉绳',
      part: CHIME_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CHIME_GX), y: toLocalY(FLOOR1 + 14), z: toLocalZ(CHIME_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_stage_backstage_portal',
      kind: 'door',
      socket: 'sock_stage_backstage_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_bard_recital_dais',
      kind: 'station',
      domain: 'music',
      socket: 'sock_bard_recital_dais',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 8), toLocalZ(98)]),
    }),
    Object.freeze({
      id: 'station_luthier_carving_bench',
      kind: 'station',
      domain: 'woodworking',
      socket: 'sock_luthier_carving_bench',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 9), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'water_spring_reflecting_channel',
      kind: 'water',
      socket: 'sock_spring_reflecting_channel',
      at: Object.freeze([toLocalX(37), toLocalY(POOL_W.rimVox - 1), toLocalZ(130)]),
    }),
    Object.freeze({
      id: 'text_recital_program_plaque',
      kind: 'text',
      socket: 'sock_recital_program_plaque',
      at: Object.freeze([toLocalX(62), toLocalY(FLOOR1 + 12), toLocalZ(140)]),
    }),
    Object.freeze({
      id: 'control_backstage_gate',
      kind: 'control',
      socket: 'sock_backstage_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_acoustic_chime',
      kind: 'control',
      socket: 'sock_acoustic_chime_control',
      node: CHIME_NODE,
      at: Object.freeze([toLocalX(CHIME_GX), toLocalY(CHIME_GY + 6), toLocalZ(CHIME_GZ)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (twin front spring reflecting channels + carved marble spout pours)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'front_spring_channel_west',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(POOL_W.x0), toLocalZ(POOL_W.z0)]),
        Object.freeze([toLocalX(POOL_W.x1 + 1), toLocalZ(POOL_W.z0)]),
        Object.freeze([toLocalX(POOL_W.x1 + 1), toLocalZ(POOL_W.z1 + 1)]),
        Object.freeze([toLocalX(POOL_W.x0), toLocalZ(POOL_W.z1 + 1)]),
      ]),
      bottomY: toLocalY(POOL_W.bottomVox),
      levelY: toLocalY(POOL_W.rimVox - 1),
      rimY: toLocalY(POOL_W.rimVox),
      waveM: 0.01,
    }),
    Object.freeze({
      id: 'front_spring_channel_east',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(POOL_E.x0), toLocalZ(POOL_E.z0)]),
        Object.freeze([toLocalX(POOL_E.x1 + 1), toLocalZ(POOL_E.z0)]),
        Object.freeze([toLocalX(POOL_E.x1 + 1), toLocalZ(POOL_E.z1 + 1)]),
        Object.freeze([toLocalX(POOL_E.x0), toLocalZ(POOL_E.z1 + 1)]),
      ]),
      bottomY: toLocalY(POOL_E.bottomVox),
      levelY: toLocalY(POOL_E.rimVox - 1),
      rimY: toLocalY(POOL_E.rimVox),
      waveM: 0.01,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_spring_spout_pour',
      kind: 'pour',
      source: Object.freeze([toLocalX(37), toLocalY(POOL_W.rimVox + 6), toLocalZ(POOL_W.z0 - 1)]),
      receiver: 'front_spring_channel_west',
      landingXZ: Object.freeze([toLocalX(37), toLocalZ(POOL_W.z0 + 4)]),
      widthM: 0.16,
    }),
    Object.freeze({
      id: 'east_spring_spout_pour',
      kind: 'pour',
      source: Object.freeze([toLocalX(118), toLocalY(POOL_E.rimVox + 6), toLocalZ(POOL_E.z0 - 1)]),
      receiver: 'front_spring_channel_east',
      landingXZ: Object.freeze([toLocalX(118), toLocalZ(POOL_E.z0 + 4)]),
      widthM: 0.16,
    }),
  ]),
});

// =============================================================================
// WINDOW CARVING HELPERS (RECESSED CARVED BIRCH MULLIONS + GLASS PANES)
// =============================================================================

function carvePavilionWindowZ(g, cx, y0, y1, wallZ, zSign, marbleMat, birchMat, brassMat, paneRecords) {
  const halfW = 5;
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 1, y0 - 2, faceZ - 1, cx + halfW + 1, y0 - 1, faceZ + zSign, marbleMat, 'ashlar');
  g.box(cx - halfW - 1, y1 + 1, faceZ - 1, cx + halfW + 1, y1 + 2, faceZ + zSign, brassMat, 'metal');
  g.box(cx, y0, wallZ, cx, y1, wallZ, birchMat, 'timber');
  g.box(cx - halfW, Math.floor((y0 + y1) * 0.5), wallZ, cx + halfW, Math.floor((y0 + y1) * 0.5), wallZ, birchMat, 'timber');

  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carvePavilionWindowX(g, wallX, y0, y1, cz, xSign, marbleMat, birchMat, brassMat, paneRecords) {
  const halfW = 5;
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 1, faceX + xSign, y0 - 1, cz + halfW + 1, marbleMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 1, faceX + xSign, y1 + 2, cz + halfW + 1, brassMat, 'metal');
  g.box(wallX, y0, cz, wallX, y1, cz, birchMat, 'timber');
  g.box(wallX, Math.floor((y0 + y1) * 0.5), cz - halfW, wallX, Math.floor((y0 + y1) * 0.5), cz + halfW, birchMat, 'timber');

  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

// =============================================================================
// MAIN STATIC LYRIC STAGE & LUTHIER PAVILION BUILDER
// =============================================================================

function buildSpringLyricStageGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const celadonDark = paint('ashlar', PAL.celadonDark);
  const celadonMid = paint('ashlar', PAL.celadonMid);
  const marbleIvory = paint('ashlar', PAL.marbleIvory);
  const marbleWarm = paint('ashlar', PAL.marbleWarm);
  const marbleShade = paint('ashlar', PAL.marbleShade);
  const birchPale = paint('timber', PAL.birchPale);
  const birchWarm = paint('timber', PAL.birchWarm);
  const birchDark = paint('timber', PAL.birchDark);
  const emeraldRoof = paint('tile', PAL.emeraldRoof);
  const emeraldAlt = paint('tile', PAL.emeraldAlt);
  const emeraldDark = paint('tile', PAL.emeraldDark);
  const brassGilt = paint('metal', PAL.brassGilt);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const ironDark = paint('metal', PAL.ironDark);

  // =========================================================================
  // 1. GROUNDED CELADON PLINTH, CEREMONIAL BRIDGE & TWIN SPRING CHANNELS
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, celadonDark, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1, ENV_Z0 + 2, ENV_X1 - 2, FLOOR1, ENV_Z1 - 2, marbleWarm, 'ashlar');
  // Raised birch parquet acoustic stage deck (X = 22..133, Z = 74..118)
  g.box(22, FLOOR1, HALL_Z1, 133, FLOOR1, STAGE_Z1, birchPale, 'timber');
  g.box(58, FLOOR1, 88, 97, FLOOR1, 108, birchWarm, 'timber'); // central recital dais inlay
  // Central ceremonial ivory bridge walkway (+Z approach across twin channels)
  g.box(64, FLOOR1, STAGE_Z1, 91, FLOOR1, ENV_Z1, marbleIvory, 'ashlar');
  g.box(62, FLOOR1 + 1, 120, 64, FLOOR1 + 5, 141, marbleIvory, 'ashlar');
  g.box(91, FLOOR1 + 1, 120, 93, FLOOR1 + 5, 141, marbleIvory, 'ashlar');
  // Four ceremonial bridge corner lantern posts (`emissive_glow` 2x2x2 sea-glass glow)
  for (const [lx, lz] of [[63, 141], [92, 141], [63, 120], [92, 120]]) {
    g.box(lx - 1, FLOOR1 + 1, lz - 1, lx + 1, FLOOR1 + 10, lz + 1, marbleIvory, 'ashlar');
    g.box(lx, FLOOR1 + 11, lz, lx + 1, FLOOR1 + 12, lz + 1, PAL.seaGlassGlow, 'emissive_glow');
    g.box(lx - 1, FLOOR1 + 13, lz - 1, lx + 1, FLOOR1 + 14, lz + 1, brassGilt, 'metal');
  }

  // Twin Dry-Carved Reflecting Spring Channels (West & East, zero baked water voxels)
  for (const pool of [POOL_W, POOL_E]) {
    g.box(pool.x0 - 2, FLOOR1 + 1, pool.z0 - 2, pool.x1 + 2, pool.rimVox, pool.z1 + 2, celadonMid, 'ashlar');
    g.box(pool.x0 - 2, pool.rimVox, pool.z0 - 2, pool.x1 + 2, pool.rimVox, pool.z1 + 2, marbleIvory, 'ashlar');
    g.clearBox(pool.x0, pool.bottomVox, pool.z0, pool.x1, pool.rimVox + 2, pool.z1);
    // Carved marble spring spout head feeding the channel
    const sx = Math.floor((pool.x0 + pool.x1) * 0.5);
    g.box(sx - 3, FLOOR1 + 1, pool.z0 - 4, sx + 3, pool.rimVox + 8, pool.z0 - 1, marbleIvory, 'ashlar');
    g.box(sx - 1, pool.rimVox + 5, pool.z0 - 2, sx + 1, pool.rimVox + 7, pool.z0 + 1, brassGilt, 'metal');
  }

  // =========================================================================
  // 2. OPEN-AIR STAGE FOOTLIGHTS, COLONNADE PIERS & RIBBED ACOUSTIC SHELL
  // =========================================================================
  // Six recessed gilded-brass stage footlights along front stage lip (`emissive_glow` 2x2x2)
  for (const fx of [34, 50, 68, 87, 105, 121]) {
    g.box(fx - 1, FLOOR1 + 1, STAGE_Z1 - 2, fx + 2, FLOOR1 + 3, STAGE_Z1, bronzeDark, 'metal');
    g.box(fx, FLOOR1 + 1, STAGE_Z1 - 3, fx + 1, FLOOR1 + 2, STAGE_Z1 - 2, PAL.stageGlow, 'emissive_glow');
  }
  // Six carved ivory-marble & birch-capital stage colonnade piers (West & East wings)
  for (const px of [21, 134]) {
    for (const pz of [82, 99, 115]) {
      g.box(px - 2, FLOOR1 + 1, pz - 2, px + 2, FLOOR1 + 8, pz + 2, celadonMid, 'ashlar');
      g.box(px - 1, FLOOR1 + 9, pz - 1, px + 1, EAVES - 6, pz + 1, marbleIvory, 'ashlar');
      g.box(px - 2, EAVES - 5, pz - 2, px + 2, EAVES - 2, pz + 2, brassGilt, 'metal');
    }
    // Side eaves architrave beams tying colonnade piers into pavilion shell
    g.box(px - 2, EAVES - 2, HALL_Z1, px + 2, EAVES + 2, STAGE_Z1, birchDark, 'timber');
    // Pierced marble stage wing balustrades between colonnade piers
    g.box(px - 1, FLOOR1 + 1, 84, px + 1, FLOOR1 + 9, 113, marbleWarm, 'ashlar');
  }
  // Iron signboard bracket on SW front colonnade pier (for `lyric_guild_sign`)
  g.box(SIGN_GX - 1, 50, 115, 21, 51, SIGN_GZ + 2, ironDark, 'metal');

  // Grand Ribbed Silver-Birch & Emerald-Shingle Acoustic Shell Canopy (Z = 72..118, y = EAVES..SHELL_TOP)
  const shellHalfW = 58;
  for (let z = HALL_Z1 - 2; z <= STAGE_Z1; z += 1) {
    const zNorm = (z - (HALL_Z1 - 2)) / (STAGE_Z1 - (HALL_Z1 - 2)); // 0 at back -> 1 at front arch
    const archPeak = Math.round(EAVES + 30 + Math.sin(zNorm * Math.PI * 0.72) * 10);
    const span = Math.round(shellHalfW - (1 - zNorm) * 2);
    for (let dx = -span; dx <= span; dx += 1) {
      const gx = MID_X + dx;
      const ratio = dx / span;
      const yCurve = Math.round(EAVES + Math.sqrt(Math.max(0, 1 - ratio * ratio)) * (archPeak - EAVES));
      const isRib = (z - HALL_Z1) % 8 === 0 || Math.abs(dx) % 14 === 0;
      const outerMat = isRib ? brassGilt : ((z + Math.abs(dx)) % 4 === 0 ? emeraldAlt : emeraldRoof);
      const outerKind = isRib ? 'metal' : 'tile';
      // Thick 3-voxel watertight acoustic shell vault
      g.box(gx, yCurve, z, gx, yCurve + 2, z, outerMat, outerKind);
      g.box(gx, yCurve - 1, z, gx, yCurve - 1, z, birchPale, 'timber');
    }
  }
  // Front proscenium gilded arch ring & overhead glowing stage canopy lamps (`emissive_glow` 3x3x3) on brass stems
  for (const [lx, stemTop] of [[52, EAVES + 35], [MID_X, SHELL_TOP], [104, EAVES + 35]]) {
    g.box(lx, EAVES + 27, STAGE_Z1 - 4, lx, stemTop, STAGE_Z1 - 4, brassGilt, 'metal');
    g.box(lx - 1, EAVES + 24, STAGE_Z1 - 5, lx + 1, EAVES + 26, STAGE_Z1 - 3, PAL.stageGlow, 'emissive_glow');
  }
  // Chime suspension keystone drop beam connecting shell crown down to y = 92 at (MID_X, 114)
  g.box(MID_X - 1, 92, CHIME_GZ - 1, MID_X + 1, SHELL_TOP, CHIME_GZ + 1, brassGilt, 'metal');

  // Sculpted Gilded Brass Lyre Finial crowning the acoustic shell (y = SHELL_TOP..FINIAL_TOP)
  g.box(MID_X - 4, SHELL_TOP - 2, 95, MID_X + 4, SHELL_TOP + 2, 101, brassGilt, 'metal');
  g.box(MID_X - 5, SHELL_TOP + 2, 97, MID_X - 4, FINIAL_TOP - 2, 99, brassGilt, 'metal');
  g.box(MID_X + 4, SHELL_TOP + 2, 97, MID_X + 5, FINIAL_TOP - 2, 99, brassGilt, 'metal');
  g.box(MID_X - 5, FINIAL_TOP - 2, 97, MID_X + 5, FINIAL_TOP, 99, brassGilt, 'metal');
  g.box(MID_X - 1, SHELL_TOP + 3, 97, MID_X + 1, FINIAL_TOP - 3, 99, PAL.stageGlow, 'emissive_glow');

  // =========================================================================
  // 3. WALKABLE 2-STORY BACKSTAGE LUTHIER & INSTRUMENT PAVILION (Z = 16..74)
  // =========================================================================
  // 1F Celadon-and-Marble Walls (y = FLOOR1 + 1..FLOOR2 - 1)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + 3, marbleWarm, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - 3, HALL_X1, FLOOR2 - 1, HALL_Z1, marbleWarm, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 3, FLOOR2 - 1, HALL_Z1, marbleWarm, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, marbleWarm, 'ashlar');

  // 2F Ivory Marble & Silver-Birch Framed Loft Walls (y = FLOOR2..EAVES)
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 3, marbleIvory, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - 3, HALL_X1, EAVES, HALL_Z1, marbleIvory, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + 3, EAVES, HALL_Z1, marbleIvory, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, marbleIvory, 'ashlar');

  // 2F Silver-Birch Loft Floor Deck (cut cleanly for 18-step staircase below)
  g.box(HALL_X0 + 4, FLOOR2 - 1, HALL_Z0 + 4, HALL_X1 - 4, FLOOR2, HALL_Z1 - 4, birchPale, 'timber');

  // Corner marble pilasters, horizontal birch/brass belt courses & curved acoustic wood screen
  for (const [qx, qz] of [
    [HALL_X0 - 1, HALL_Z0 - 1],
    [HALL_X1 - 3, HALL_Z0 - 1],
    [HALL_X0 - 1, HALL_Z1 - 3],
    [HALL_X1 - 3, HALL_Z1 - 3],
  ]) {
    g.box(qx, FLOOR1 + 1, qz, qx + 4, EAVES, qz + 4, marbleShade, 'ashlar');
    g.box(qx - 1, FLOOR2 - 1, qz - 1, qx + 5, FLOOR2 + 1, qz + 5, brassGilt, 'metal');
  }
  for (const [by, mat, kind] of [
    [FLOOR2 - 1, birchDark, 'timber'],
    [FLOOR2 + 1, brassGilt, 'metal'],
    [EAVES - 2, birchDark, 'timber'],
    [EAVES, emeraldDark, 'tile'],
  ]) {
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z0 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z1 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X0 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
  }
  // Curved acoustic wood resonance ribs on South backstage wall flanking portal
  for (const rx of [32, 42, 52, 104, 114, 124]) {
    g.box(rx, FLOOR1 + 2, HALL_Z1, rx + 2, EAVES - 4, HALL_Z1 + 2, birchWarm, 'timber');
  }

  // Central Stage-to-Backstage Portal (+Z, X = 62..93, y = 7..38 -> 2.56m x 2.56m, ZERO glass)
  g.clearBox(62, FLOOR1 + 1, HALL_Z1 - 4, 93, FLOOR1 + 32, HALL_Z1 + 2);
  for (let dx = -16; dx <= 15; dx += 1) {
    const gx = MID_X + dx;
    const archY = Math.round(FLOOR1 + 22 + Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.62);
    if (archY < FLOOR1 + 33) {
      g.box(gx, archY + 1, HALL_Z1 - 3, gx, FLOOR1 + 33, HALL_Z1, marbleWarm, 'ashlar');
    }
    const ringMat = (dx & 3) === 0 ? brassGilt : birchDark;
    const ringKind = (dx & 3) === 0 ? 'metal' : 'timber';
    g.box(gx, archY, HALL_Z1, gx, archY + 2, HALL_Z1 + 2, ringMat, ringKind);
  }
  // North Rear Luthier Garden Door (West bay: X = 27..44, y = 7..34 -> 1.44m x 2.24m)
  g.clearBox(27, FLOOR1 + 1, HALL_Z0 - 2, 44, FLOOR1 + 28, HALL_Z0 + 4);
  g.box(25, FLOOR1 + 1, HALL_Z0 - 1, 26, FLOOR1 + 29, HALL_Z0 + 1, marbleShade, 'ashlar');
  g.box(45, FLOOR1 + 1, HALL_Z0 - 1, 46, FLOOR1 + 29, HALL_Z0 + 1, marbleShade, 'ashlar');
  g.box(25, FLOOR1 + 29, HALL_Z0 - 1, 46, FLOOR1 + 30, HALL_Z0 + 1, brassGilt, 'metal');

  // =========================================================================
  // 4. CONTINUOUS 18-STEP BIRCH & MARBLE STAIRCASE (1F y=6 -> 2F y=42)
  // =========================================================================
  // Straight 18-step run along North interior wall (Z = 21..34, X = 116 -> 45)
  // 1F East landing X=117..131 (1.20m), 2F West landing X=24..44 (1.68m)
  g.clearBox(45, FLOOR2 - 1, 21, 117, EAVES - 2, 34);
  for (let i = 0; i < 18; i += 1) {
    const sx1 = 116 - i * 4;
    const sx0 = sx1 - 3;
    const sy = FLOOR1 + 2 * (i + 1); // 8..42 (flush with FLOOR2)
    g.box(sx0, FLOOR1 + 1, 21, sx1, sy - 1, 34, marbleWarm, 'ashlar');
    g.box(sx0, sy, 21, sx1, sy, 34, birchWarm, 'timber');
  }
  // 2F stairwell birch-and-brass safety railing seated cleanly on uncut 2F slab (Z = 35, X = 45..117)
  g.box(45, FLOOR2 + 1, 35, 117, FLOOR2 + 9, 35, birchDark, 'timber');
  g.box(45, FLOOR2 + 10, 35, 117, FLOOR2 + 10, 35, brassGilt, 'metal');

  // =========================================================================
  // 5. INTERIOR 1F LUTHIER BENCH & WARMING HEARTH (CLEAR OF STAIRS & DOORS)
  // =========================================================================
  // Luthier soundboard carving bench (SW interior: X = 26..46, Z = 44..54)
  g.box(26, FLOOR1 + 1, 44, 46, FLOOR1 + 8, 54, birchDark, 'timber');
  g.box(25, FLOOR1 + 9, 43, 47, FLOOR1 + 10, 55, birchPale, 'timber');
  g.box(31, FLOOR1 + 11, 46, 41, FLOOR1 + 12, 52, brassGilt, 'metal'); // inlaid lyre blank
  // 1F Warm Hearth Brazier (SE interior: X = 114..122, Z = 54..62, `emissive_glow` 3x3x3)
  g.box(114, FLOOR1 + 1, 54, 122, FLOOR1 + 7, 62, celadonMid, 'ashlar');
  g.box(113, FLOOR1 + 7, 53, 123, FLOOR1 + 9, 63, bronzeDark, 'metal');
  g.clearBox(115, FLOOR1 + 8, 55, 121, FLOOR1 + 9, 61);
  g.box(115, FLOOR1 + 8, 55, 121, FLOOR1 + 10, 61, PAL.hearthEmber, 'emissive_glow');

  // =========================================================================
  // 6. FOUR-FACADE MULLIONED PAVILION WINDOWS (12 PANES)
  // =========================================================================
  // North (-Z) 1F East window + 3 × 2F windows (4 panes)
  carvePavilionWindowZ(g, 112, FLOOR1 + 12, FLOOR1 + 26, HALL_Z0 + 1, -1, marbleIvory, birchDark, brassGilt, paneRecords);
  for (const wx of [44, MID_X, 112]) {
    carvePavilionWindowZ(g, wx, FLOOR2 + 10, FLOOR2 + 24, HALL_Z0 + 1, -1, marbleIvory, birchDark, brassGilt, paneRecords);
  }
  // West (-X) & East (+X) 1F & 2F windows (4 + 4 = 8 panes -> total 12 glassPanes)
  for (const wz of [34, 58]) {
    carvePavilionWindowX(g, HALL_X0 + 1, FLOOR1 + 12, FLOOR1 + 26, wz, -1, marbleIvory, birchDark, brassGilt, paneRecords);
    carvePavilionWindowX(g, HALL_X0 + 1, FLOOR2 + 10, FLOOR2 + 24, wz, -1, marbleIvory, birchDark, brassGilt, paneRecords);
    carvePavilionWindowX(g, HALL_X1 - 1, FLOOR1 + 12, FLOOR1 + 26, wz, 1, marbleIvory, birchDark, brassGilt, paneRecords);
    carvePavilionWindowX(g, HALL_X1 - 1, FLOOR2 + 10, FLOOR2 + 24, wz, 1, marbleIvory, birchDark, brassGilt, paneRecords);
  }

  // =========================================================================
  // 7. WATERTIGHT EMERALD-LEAF SHINGLE HIPPED PAVILION ROOF (y = EAVES..112)
  // =========================================================================
  for (let ry = 0; ry <= 30; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.45);
    const insetZ = Math.floor(ry * 0.95);
    const rx0 = HALL_X0 - 3 + insetX;
    const rx1 = HALL_X1 + 3 - insetX;
    const rz0 = HALL_Z0 - 3 + insetZ;
    const rz1 = HALL_Z1 + 2 - Math.floor(ry * 0.45);
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 4 === 0 ? emeraldAlt : (ry % 2 === 0 ? emeraldDark : emeraldRoof);
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, 'tile');
  }
  g.box(58, EAVES + 30, 44, 98, EAVES + 31, 46, brassGilt, 'metal'); // gilded pavilion roof ridge

  // Wrought-iron banner crossbars for 6 Whitebirch festival banners (`clothParts`)
  for (const bx of [54, 102]) {
    g.box(bx - 3, FLOOR2 + 20, HALL_Z1 + 1, bx + 3, FLOOR2 + 20, HALL_Z1 + 4, brassGilt, 'metal');
  }
  for (const bx of [21, 134]) {
    g.box(bx - 3, EAVES - 8, 115, bx + 3, EAVES - 8, STAGE_Z1 + 4, brassGilt, 'metal');
  }
  g.box(HALL_X0 - 4, FLOOR2 + 24, 42, HALL_X0 - 1, FLOOR2 + 24, 48, brassGilt, 'metal');
  g.box(HALL_X1 + 1, FLOOR2 + 24, 42, HALL_X1 + 4, FLOOR2 + 24, 48, brassGilt, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildLyreChimeSubGrid() {
  // Gilded brass & sea-glass suspended acoustic lyre chime (10 x 14 x 2)
  const cg = new VoxelCraftGrid(10, 14, 2, { voxelSizeMeters: VS });
  const brassGilt = paint('metal', PAL.brassGilt);
  const bronzeDark = paint('metal', PAL.bronzeDark);

  // Suspension rod meeting shell drop beam at y = 13
  cg.box(4, 10, 0, 5, 13, 1, bronzeDark, 'metal');
  // Curved brass lyre frame & glowing sea-glass resonator prism
  cg.box(1, 2, 0, 2, 9, 1, brassGilt, 'metal');
  cg.box(7, 2, 0, 8, 9, 1, brassGilt, 'metal');
  cg.box(1, 9, 0, 8, 10, 1, brassGilt, 'metal');
  cg.box(2, 1, 0, 7, 2, 1, brassGilt, 'metal');
  cg.box(4, 3, 0, 5, 8, 1, PAL.seaGlassGlow, 'emissive_glow');
  return cg;
}

function buildStageGateLeafSubGrid() {
  // Carved silver-birch & gilded-brass lattice backstage door leaf (10 x 28 x 3)
  const gg = new VoxelCraftGrid(10, 28, 3, { voxelSizeMeters: VS });
  const birchDark = paint('timber', PAL.birchDark);
  const birchPale = paint('timber', PAL.birchPale);
  const brassGilt = paint('metal', PAL.brassGilt);

  gg.box(0, 0, 0, 9, 27, 2, birchDark, 'timber');
  gg.box(1, 1, 0, 8, 26, 2, birchPale, 'timber');
  gg.box(0, 0, 0, 1, 27, 2, brassGilt, 'metal');
  gg.box(8, 0, 0, 9, 27, 2, brassGilt, 'metal');
  gg.box(0, 13, 0, 9, 14, 2, brassGilt, 'metal');
  gg.clearBox(3, 17, 0, 6, 23, 2);
  return gg;
}

function buildLyricSignSubGrid() {
  // Hanging birch & gilded-brass theater lyre signboard (10 x 12 x 2)
  const sg = new VoxelCraftGrid(10, 12, 2, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const birchDark = paint('timber', PAL.birchDark);
  const brassGilt = paint('metal', PAL.brassGilt);

  sg.box(2, 9, 0, 2, 11, 1, ironDark, 'metal');
  sg.box(7, 9, 0, 7, 11, 1, ironDark, 'metal');
  sg.box(0, 0, 0, 9, 8, 1, brassGilt, 'metal');
  sg.box(1, 1, 0, 8, 7, 1, birchDark, 'timber');
  // Embossed brass harp emblem
  sg.box(3, 2, 0, 3, 6, 1, brassGilt, 'metal');
  sg.box(6, 2, 0, 6, 6, 1, brassGilt, 'metal');
  sg.box(3, 2, 0, 6, 2, 1, brassGilt, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, { lodLevel });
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
  const g = buildSpringLyricStageGrid(paneRecords);

  const chimeGrid = buildLyreChimeSubGrid();
  const gateGrid = buildStageGateLeafSubGrid();
  const signGrid = buildLyricSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(chimeGrid, CHIME_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(FLOOR2 + 10), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.64, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(102), toLocalY(FLOOR2 + 10), toLocalZ(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.64, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.08,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(21), toLocalY(EAVES - 18), toLocalZ(STAGE_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCream,
      amplitude: 0.08,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(134), toLocalY(EAVES - 18), toLocalZ(STAGE_Z1 + 3.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCream,
      amplitude: 0.08,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X0 - 3.5), toLocalY(FLOOR2 + 15), toLocalZ(45)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.08,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X1 + 3.5), toLocalY(FLOOR2 + 15), toLocalZ(45)]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.08,
      phase: 2.8,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.76,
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

  // Attach 3 real separable movable child submeshes (zero double offset)
  attachKineticChild(
    handle,
    CHIME_NODE,
    chimeGrid,
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)],
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY + 13), toLocalZ(CHIME_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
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
