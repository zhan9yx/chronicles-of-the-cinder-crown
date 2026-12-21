/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_spring_lyric_stage.js
 * Unified Variant B (VS = 0.0625m) Precision-Sculpted Grand Capital Module:
 * `c9_cap_wb_spring_lyric_stage` (清泉吟唱台 / Spring-Channel Acoustic Lyric Stage).
 *
 * In-place 6.25cm upgrade preserving 100% of original Whitebirch woodland acoustic
 * amphitheater & 2-story luthier pavilion silhouette, twin dry-carved reflecting
 * spring channels (`fluidContainers` + `fluidSources`), ceremonial bridge, ribbed emerald-shingle
 * acoustic shell canopy & gilded lyre finial, continuous birch-and-marble staircase,
 * 12 recessed `glassPanes`, 6 `clothParts`, 3 separable kinetic submeshes
 * (`acoustic_lyre_chime`, `stage_curtain_gate_leaf`, `lyric_guild_sign`), and all exports.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_wb_spring_lyric_stage';

const VS = 0.0625; // 62.5mm unified Variant B precision craft
const S = 1.28;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(156); // 200 (12.5m)
const GRID_H = sc(144); // 184 (11.5m)
const GRID_D = sc(152); // 195 (12.1875m)

// Grounded occupied footprint envelope
const ENV_X0 = sc(4); // 5
const ENV_X1 = sc(151); // 193
const ENV_Z0 = sc(4); // 5
const ENV_Z1 = sc(147); // 188

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

const GRADE = 0;
const FLOOR1 = sc(6);        // 8 (0.50m recital stage & 1F luthier hall level)
const FLOOR2 = sc(42);       // 54 (3.375m 2F luthier & acoustic gallery loft; rise = 46 = 23 x 2)
const EAVES = sc(82);        // 105 (6.5625m pavilion eaves)
const SHELL_TOP = sc(122);   // 156 (9.75m ribbed acoustic shell crown)
const FINIAL_TOP = sc(136);  // 174 (10.875m gilded brass lyre finial tip)

// Backstage 2-Story Luthier Pavilion Footprint
const HALL_X0 = sc(20); // 26
const HALL_X1 = sc(135); // 173
const HALL_Z0 = sc(16); // 20
const HALL_Z1 = sc(74); // 95
const STAGE_Z1 = sc(118); // 151
const MID_X = sc(78); // 100

// Twin Front Reflecting Spring Channels (closed-shell dry fluidContainers)
const POOL_W = Object.freeze({ x0: sc(16), x1: sc(58), z0: sc(122), z1: sc(138), bottomVox: sc(3), rimVox: sc(8) });
const POOL_E = Object.freeze({ x0: sc(97), x1: sc(139), z0: sc(122), z1: sc(138), bottomVox: sc(3), rimVox: sc(8) });

// Kinetic submesh anchor coordinates (voxel space)
const CHIME_NODE = 'acoustic_lyre_chime';
const CHIME_GX = MID_X;
const CHIME_GY = sc(78); // 100
const CHIME_GZ = sc(114); // 146

const GATE_NODE = 'stage_curtain_gate_leaf';
const GATE_GX = sc(91); // 116
const GATE_GY = FLOOR1 + 2;
const GATE_GZ = HALL_Z1 + 2;

const SIGN_NODE = 'lyric_guild_sign';
const SIGN_GX = sc(18); // 23
const SIGN_GY = sc(38); // 49
const SIGN_GZ = STAGE_Z1 + 3;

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

function lowFreqWeather(baseFn, dampH = 22) {
  return (x, y, z) => {
    const hex = typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn;
    const by = y >> 2;
    const damp = y < dampH ? -0.06 * (1 - (by * 4) / dampH) : 0;
    const drift = (((((x >> 3) * 3 + by * 5 + (z >> 3) * 7) % 5) - 2) * 0.01);
    return shadeColorHex(hex, 1 + damp + drift);
  };
}

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'front_spring_channel_west',
    closedShell: true,
    initialMass: 0,
    capacityL: 1772,
    spillRimY: toLocalY(POOL_W.rimVox),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'front_spring_channel_west_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((POOL_W.x0 + POOL_W.x1 + 1) * 0.5),
          y: toLocalY(POOL_W.rimVox),
          z: toLocalZ((POOL_W.z0 + POOL_W.z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.6875,
      }),
      Object.freeze({
        id: 'west_spring_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX(sc(37)),
          y: toLocalY(POOL_W.rimVox + sc(6)),
          z: toLocalZ(POOL_W.z0 - 1),
        }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'front_spring_channel_east',
    closedShell: true,
    initialMass: 0,
    capacityL: 1772,
    spillRimY: toLocalY(POOL_E.rimVox),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'front_spring_channel_east_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((POOL_E.x0 + POOL_E.x1 + 1) * 0.5),
          y: toLocalY(POOL_E.rimVox),
          z: toLocalZ((POOL_E.z0 + POOL_E.z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.6875,
      }),
      Object.freeze({
        id: 'east_spring_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX(sc(118)),
          y: toLocalY(POOL_E.rimVox + sc(6)),
          z: toLocalZ(POOL_E.z0 - 1),
        }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'west_spring_spout_pour',
    kind: 'water',
    containerId: 'front_spring_channel_west',
    localPos: Object.freeze({
      x: toLocalX(sc(37)),
      y: toLocalY(POOL_W.rimVox + sc(6)),
      z: toLocalZ(POOL_W.z0 - 1),
    }),
    direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }),
    flowRateLs: 1.4,
    radiusM: 0.08,
  }),
  Object.freeze({
    id: 'east_spring_spout_pour',
    kind: 'water',
    containerId: 'front_spring_channel_east',
    localPos: Object.freeze({
      x: toLocalX(sc(118)),
      y: toLocalY(POOL_E.rimVox + sc(6)),
      z: toLocalZ(POOL_E.z0 - 1),
    }),
    direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }),
    flowRateLs: 1.4,
    radiusM: 0.08,
  }),
]);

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
  fluidContainers,
  fluidSources,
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
      boundsVoxels: Object.freeze({ x0: sc(62), x1: sc(93), y0: FLOOR1 + 1, y1: FLOOR1 + sc(32), z0: HALL_Z1 - 4, z1: HALL_Z1 }),
    }),
    Object.freeze({
      id: 'north_luthier_garden_door',
      face: 'rear',
      axis: 'z',
      clearWidthMeters: 1.44,
      boundsVoxels: Object.freeze({ x0: sc(27), x1: sc(44), y0: FLOOR1 + 1, y1: FLOOR1 + sc(28), z0: HALL_Z0, z1: HALL_Z0 + 4 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lyric_stage_and_luthier_hall_1f',
      name: '一层清泉吟唱台与制琴雅轩',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 5),
        maxX: toLocalX(HALL_X1 - 5),
        minZ: toLocalZ(HALL_Z0 + 5),
        maxZ: toLocalZ(HALL_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'upper_luthier_acoustic_gallery_2f',
      name: '二层琴弦调音与乐谱阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 5),
        maxX: toLocalX(HALL_X1 - 5),
        minZ: toLocalZ(HALL_Z0 + 5),
        maxZ: toLocalZ(HALL_Z1 - 5),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
  fluidContainers,
  fluidSources,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 0.85,
    pivot: Object.freeze([toLocalX(CHIME_GX), toLocalY(CHIME_GY + sc(13)), toLocalZ(CHIME_GZ)]),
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
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + sc(11)), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'lyric_amphitheater',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stage_backstage_portal',
      label: '清泉吟唱台后台拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(12)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - sc(12)) }) }),
    }),
    Object.freeze({
      id: 'sock_bard_recital_dais',
      label: '林泉吟游乐师演艺主台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(sc(106)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1 + sc(8)), z: toLocalZ(sc(98)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(sc(110)) }) }),
    }),
    Object.freeze({
      id: 'sock_luthier_carving_bench',
      label: '白桦制琴师音板工台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR1), z: toLocalZ(sc(56)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR1 + sc(9)), z: toLocalZ(sc(48)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR1), z: toLocalZ(sc(58)) }) }),
    }),
    Object.freeze({
      id: 'sock_spring_reflecting_channel',
      label: '台前清泉映月声学石渠',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: toLocalY(FLOOR1), z: toLocalZ(sc(130)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(58)), y: toLocalY(POOL_W.rimVox), z: toLocalZ(sc(130)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(64)), y: toLocalY(FLOOR1), z: toLocalZ(sc(130)) }) }),
    }),
    Object.freeze({
      id: 'sock_recital_program_plaque',
      label: '清泉诗乐演出节目牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(58)), y: toLocalY(FLOOR1), z: toLocalZ(sc(142)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: toLocalY(FLOOR1 + sc(12)), z: toLocalZ(sc(140)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(58)), y: toLocalY(FLOOR1), z: toLocalZ(sc(144)) }) }),
    }),
    Object.freeze({
      id: 'sock_backstage_gate_control',
      label: '雅轩雕木格栅门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 5), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + sc(12)), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 8), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 13) }) }),
    }),
    Object.freeze({
      id: 'sock_acoustic_chime_control',
      label: '声学穹顶金琴风铃拉绳',
      part: CHIME_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(sc(114)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CHIME_GX), y: toLocalY(FLOOR1 + sc(14)), z: toLocalZ(CHIME_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(sc(110)) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(16)), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_bard_recital_dais',
      kind: 'station',
      domain: 'music',
      socket: 'sock_bard_recital_dais',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(8)), toLocalZ(sc(98))]),
    }),
    Object.freeze({
      id: 'station_luthier_carving_bench',
      kind: 'station',
      domain: 'woodworking',
      socket: 'sock_luthier_carving_bench',
      at: Object.freeze([toLocalX(sc(36)), toLocalY(FLOOR1 + sc(9)), toLocalZ(sc(48))]),
    }),
    Object.freeze({
      id: 'water_spring_reflecting_channel',
      kind: 'water',
      socket: 'sock_spring_reflecting_channel',
      at: Object.freeze([toLocalX(sc(37)), toLocalY(POOL_W.rimVox - 1), toLocalZ(sc(130))]),
    }),
    Object.freeze({
      id: 'text_recital_program_plaque',
      kind: 'text',
      socket: 'sock_recital_program_plaque',
      at: Object.freeze([toLocalX(sc(62)), toLocalY(FLOOR1 + sc(12)), toLocalZ(sc(140))]),
    }),
    Object.freeze({
      id: 'control_backstage_gate',
      kind: 'control',
      socket: 'sock_backstage_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + sc(12)), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_acoustic_chime',
      kind: 'control',
      socket: 'sock_acoustic_chime_control',
      node: CHIME_NODE,
      at: Object.freeze([toLocalX(CHIME_GX), toLocalY(CHIME_GY + sc(6)), toLocalZ(CHIME_GZ)]),
    }),
  ]),
});

// =============================================================================
// WINDOW CARVING HELPERS (RECESSED CARVED BIRCH MULLIONS + GLASS PANES)
// =============================================================================

function carvePavilionWindowZ(g, cx, y0, y1, wallZ, zSign, marbleMat, birchMat, brassMat, paneRecords) {
  const halfW = 6;
  g.clearBox(cx - halfW, y0, wallZ - 4, cx + halfW, y1, wallZ + 4);
  const faceZ = zSign > 0 ? wallZ + 2 : wallZ - 2;
  g.box(cx - halfW - 2, y0 - 2, faceZ - 1, cx + halfW + 2, y0 - 1, faceZ + zSign, marbleMat, 'ashlar');
  g.box(cx - halfW - 2, y1 + 1, faceZ - 1, cx + halfW + 2, y1 + 2, faceZ + zSign, brassMat, 'metal');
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
  const halfW = 6;
  g.clearBox(wallX - 4, y0, cz - halfW, wallX + 4, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 2 : wallX - 2;
  g.box(faceX - 1, y0 - 2, cz - halfW - 2, faceX + xSign, y0 - 1, cz + halfW + 2, marbleMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 2, faceX + xSign, y1 + 2, cz + halfW + 2, brassMat, 'metal');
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

  const celadonDark = lowFreqWeather(paint('ashlar', PAL.celadonDark), 22);
  const celadonMid = lowFreqWeather(paint('ashlar', PAL.celadonMid), 20);
  const marbleIvory = lowFreqWeather(paint('ashlar', PAL.marbleIvory), 18);
  const marbleWarm = lowFreqWeather(paint('ashlar', PAL.marbleWarm), 18);
  const marbleShade = lowFreqWeather(paint('ashlar', PAL.marbleShade), 18);
  const birchPale = lowFreqWeather(paint('timber', PAL.birchPale), 16);
  const birchWarm = lowFreqWeather(paint('timber', PAL.birchWarm), 16);
  const birchDark = lowFreqWeather(paint('timber', PAL.birchDark), 16);
  const emeraldRoof = lowFreqWeather(paint('tile', PAL.emeraldRoof), 14);
  const emeraldAlt = lowFreqWeather(paint('tile', PAL.emeraldAlt), 14);
  const emeraldDark = lowFreqWeather(paint('tile', PAL.emeraldDark), 14);
  const brassGilt = lowFreqWeather(paint('metal', PAL.brassGilt), 12);
  const bronzeDark = lowFreqWeather(paint('metal', PAL.bronzeDark), 12);
  const ironDark = lowFreqWeather(paint('metal', PAL.ironDark), 12);

  // =========================================================================
  // 1. GROUNDED CELADON PLINTH, CEREMONIAL BRIDGE & TWIN SPRING CHANNELS
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, celadonDark, 'ashlar');
  g.box(ENV_X0 + 3, FLOOR1, ENV_Z0 + 3, ENV_X1 - 3, FLOOR1, ENV_Z1 - 3, marbleWarm, 'ashlar');
  // Raised birch parquet acoustic stage deck
  g.box(sc(22), FLOOR1, HALL_Z1, sc(133), FLOOR1, STAGE_Z1, birchPale, 'timber');
  g.box(sc(58), FLOOR1, sc(88), sc(97), FLOOR1, sc(108), birchWarm, 'timber');
  // Central ceremonial ivory bridge walkway
  g.box(sc(64), FLOOR1, STAGE_Z1, sc(91), FLOOR1, ENV_Z1, marbleIvory, 'ashlar');
  g.box(sc(62), FLOOR1 + 1, sc(120), sc(64), FLOOR1 + 6, sc(141), marbleIvory, 'ashlar');
  g.box(sc(91), FLOOR1 + 1, sc(120), sc(93), FLOOR1 + 6, sc(141), marbleIvory, 'ashlar');
  // Four ceremonial bridge corner lantern posts
  for (const [lx, lz] of [[sc(63), sc(141)], [sc(92), sc(141)], [sc(63), sc(120)], [sc(92), sc(120)]]) {
    g.box(lx - 1, FLOOR1 + 1, lz - 1, lx + 1, FLOOR1 + 13, lz + 1, marbleIvory, 'ashlar');
    g.box(lx, FLOOR1 + 14, lz, lx + 1, FLOOR1 + 16, lz + 1, PAL.seaGlassGlow, 'emissive_glow');
    g.box(lx - 1, FLOOR1 + 17, lz - 1, lx + 1, FLOOR1 + 18, lz + 1, brassGilt, 'metal');
  }

  // Twin Dry-Carved Reflecting Spring Channels (West & East, zero baked water voxels)
  for (const pool of [POOL_W, POOL_E]) {
    g.box(pool.x0 - 3, FLOOR1 + 1, pool.z0 - 3, pool.x1 + 3, pool.rimVox, pool.z1 + 3, celadonMid, 'ashlar');
    g.box(pool.x0 - 3, pool.rimVox, pool.z0 - 3, pool.x1 + 3, pool.rimVox, pool.z1 + 3, marbleIvory, 'ashlar');
    g.clearBox(pool.x0, pool.bottomVox, pool.z0, pool.x1, pool.rimVox + 3, pool.z1);
    const sx = Math.floor((pool.x0 + pool.x1) * 0.5);
    g.box(sx - 4, FLOOR1 + 1, pool.z0 - 5, sx + 4, pool.rimVox + 10, pool.z0 - 1, marbleIvory, 'ashlar');
    g.box(sx - 1, pool.rimVox + 6, pool.z0 - 3, sx + 1, pool.rimVox + 9, pool.z0 + 1, brassGilt, 'metal');
  }

  // =========================================================================
  // 2. OPEN-AIR STAGE FOOTLIGHTS, COLONNADE PIERS & RIBBED ACOUSTIC SHELL
  // =========================================================================
  for (const fx of [sc(34), sc(50), sc(68), sc(87), sc(105), sc(121)]) {
    g.box(fx - 1, FLOOR1 + 1, STAGE_Z1 - 3, fx + 3, FLOOR1 + 4, STAGE_Z1, bronzeDark, 'metal');
    g.box(fx, FLOOR1 + 1, STAGE_Z1 - 4, fx + 2, FLOOR1 + 3, STAGE_Z1 - 3, PAL.stageGlow, 'emissive_glow');
  }
  for (const px of [sc(21), sc(134)]) {
    for (const pz of [sc(82), sc(99), sc(115)]) {
      g.box(px - 3, FLOOR1 + 1, pz - 3, px + 3, FLOOR1 + 10, pz + 3, celadonMid, 'ashlar');
      g.box(px - 2, FLOOR1 + 11, pz - 2, px + 2, EAVES - 8, pz + 2, marbleIvory, 'ashlar');
      g.box(px - 3, EAVES - 7, pz - 3, px + 3, EAVES - 3, pz + 3, brassGilt, 'metal');
    }
    g.box(px - 3, EAVES - 3, HALL_Z1, px + 3, EAVES + 2, STAGE_Z1, birchDark, 'timber');
    g.box(px - 1, FLOOR1 + 1, sc(84), px + 1, FLOOR1 + 11, sc(113), marbleWarm, 'ashlar');
  }
  // Iron signboard bracket on SW front colonnade pier
  g.box(SIGN_GX - 1, sc(50), sc(115), sc(21), sc(51) + 1, SIGN_GZ + 2, ironDark, 'metal');

  // Grand Ribbed Silver-Birch & Emerald-Shingle Acoustic Shell Canopy
  const shellHalfW = sc(58);
  for (let z = HALL_Z1 - 3; z <= STAGE_Z1; z += 1) {
    const zNorm = (z - (HALL_Z1 - 3)) / (STAGE_Z1 - (HALL_Z1 - 3));
    const archPeak = Math.round(EAVES + sc(30) + Math.sin(zNorm * Math.PI * 0.72) * sc(10));
    const span = Math.round(shellHalfW - (1 - zNorm) * 3);
    for (let dx = -span; dx <= span; dx += 1) {
      const gx = MID_X + dx;
      const ratio = dx / span;
      const yCurve = Math.round(EAVES + Math.sqrt(Math.max(0, 1 - ratio * ratio)) * (archPeak - EAVES));
      const isRib = (z - HALL_Z1) % 10 === 0 || Math.abs(dx) % 18 === 0;
      const outerMat = isRib ? brassGilt : ((z + Math.abs(dx)) % 6 === 0 ? emeraldAlt : emeraldRoof);
      const outerKind = isRib ? 'metal' : 'tile';
      g.box(gx, yCurve, z, gx, yCurve + 3, z, outerMat, outerKind);
      g.box(gx, yCurve - 1, z, gx, yCurve - 1, z, birchPale, 'timber');
    }
  }
  // Front proscenium gilded arch ring & overhead glowing stage canopy lamps
  for (const [lx, stemTop] of [[sc(52), EAVES + sc(35)], [MID_X, SHELL_TOP], [sc(104), EAVES + sc(35)]]) {
    g.box(lx, EAVES + sc(27), STAGE_Z1 - 5, lx + 1, stemTop, STAGE_Z1 - 5, brassGilt, 'metal');
    g.box(lx - 1, EAVES + sc(24), STAGE_Z1 - 6, lx + 2, EAVES + sc(26) + 1, STAGE_Z1 - 4, PAL.stageGlow, 'emissive_glow');
  }
  // Chime suspension keystone drop beam
  g.box(MID_X - 1, sc(92), CHIME_GZ - 1, MID_X + 1, SHELL_TOP, CHIME_GZ + 1, brassGilt, 'metal');

  // Sculpted Gilded Brass Lyre Finial crowning the acoustic shell
  const finZ = sc(98);
  g.box(MID_X - 5, SHELL_TOP - 3, finZ - 4, MID_X + 5, SHELL_TOP + 3, finZ + 4, brassGilt, 'metal');
  g.box(MID_X - 6, SHELL_TOP + 3, finZ - 1, MID_X - 5, FINIAL_TOP - 3, finZ + 1, brassGilt, 'metal');
  g.box(MID_X + 5, SHELL_TOP + 3, finZ - 1, MID_X + 6, FINIAL_TOP - 3, finZ + 1, brassGilt, 'metal');
  g.box(MID_X - 6, FINIAL_TOP - 3, finZ - 1, MID_X + 6, FINIAL_TOP, finZ + 1, brassGilt, 'metal');
  g.box(MID_X - 1, SHELL_TOP + 4, finZ - 1, MID_X + 1, FINIAL_TOP - 4, finZ + 1, PAL.stageGlow, 'emissive_glow');

  // =========================================================================
  // 3. WALKABLE 2-STORY BACKSTAGE LUTHIER & INSTRUMENT PAVILION
  // =========================================================================
  const wallT = 4;
  // 1F Celadon-and-Marble Walls
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + wallT, marbleWarm, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - wallT, HALL_X1, FLOOR2 - 1, HALL_Z1, marbleWarm, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + wallT, FLOOR2 - 1, HALL_Z1, marbleWarm, 'ashlar');
  g.box(HALL_X1 - wallT, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, marbleWarm, 'ashlar');

  // 2F Ivory Marble & Silver-Birch Framed Loft Walls
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + wallT, marbleIvory, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - wallT, HALL_X1, EAVES, HALL_Z1, marbleIvory, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + wallT, EAVES, HALL_Z1, marbleIvory, 'ashlar');
  g.box(HALL_X1 - wallT, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, marbleIvory, 'ashlar');

  // 2F Silver-Birch Loft Floor Deck
  g.box(HALL_X0 + 5, FLOOR2 - 2, HALL_Z0 + 5, HALL_X1 - 5, FLOOR2, HALL_Z1 - 5, birchPale, 'timber');

  // Corner marble pilasters & horizontal birch/brass belt courses
  for (const [qx, qz] of [
    [HALL_X0 - 1, HALL_Z0 - 1],
    [HALL_X1 - 4, HALL_Z0 - 1],
    [HALL_X0 - 1, HALL_Z1 - 4],
    [HALL_X1 - 4, HALL_Z1 - 4],
  ]) {
    g.box(qx, FLOOR1 + 1, qz, qx + 5, EAVES, qz + 5, marbleShade, 'ashlar');
    g.box(qx - 1, FLOOR2 - 2, qz - 1, qx + 6, FLOOR2 + 1, qz + 6, brassGilt, 'metal');
  }
  for (const [by, mat, kind] of [
    [FLOOR2 - 2, birchDark, 'timber'],
    [FLOOR2 + 1, brassGilt, 'metal'],
    [EAVES - 3, birchDark, 'timber'],
    [EAVES, emeraldDark, 'tile'],
  ]) {
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z0 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z1 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X0 + 1, by + 1, HALL_Z1 + 1, mat, kind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by + 1, HALL_Z1 + 1, mat, kind);
  }
  // Curved acoustic wood resonance ribs on South backstage wall
  for (const rx of [sc(32), sc(42), sc(52), sc(104), sc(114), sc(124)]) {
    g.box(rx, FLOOR1 + 3, HALL_Z1, rx + 3, EAVES - 5, HALL_Z1 + 2, birchWarm, 'timber');
  }

  // ArchitecturalRelief steppedPiers & archRings on all 4 pavilion facades
  const southFrame = wallFrame(g, 'front', HALL_Z1);
  const northFrame = wallFrame(g, 'rear', HALL_Z0);
  const westFrame = wallFrame(g, 'left', HALL_X0);
  const eastFrame = wallFrame(g, 'right', HALL_X1);

  steppedPier(southFrame, { center: sc(59), base: FLOOR1 + 1, spring: FLOOR1 + sc(26), half: 3, stone: marbleShade, trim: brassGilt });
  steppedPier(southFrame, { center: sc(96), base: FLOOR1 + 1, spring: FLOOR1 + sc(26), half: 3, stone: marbleShade, trim: brassGilt });
  steppedPier(northFrame, { center: sc(58), base: FLOOR1 + 1, spring: EAVES - 4, half: 3, stone: marbleShade, trim: brassGilt });
  steppedPier(northFrame, { center: sc(96), base: FLOOR1 + 1, spring: EAVES - 4, half: 3, stone: marbleShade, trim: brassGilt });
  steppedPier(westFrame, { center: sc(46), base: FLOOR1 + 1, spring: EAVES - 4, half: 3, stone: marbleShade, trim: brassGilt });
  steppedPier(eastFrame, { center: sc(46), base: FLOOR1 + 1, spring: EAVES - 4, half: 3, stone: marbleShade, trim: brassGilt });

  // Central Stage-to-Backstage Portal (+Z, ZERO glass) + 6.25cm archRing
  g.clearBox(sc(62), FLOOR1 + 1, HALL_Z1 - 5, sc(93), FLOOR1 + sc(32), HALL_Z1 + 3);
  archRing(southFrame, {
    center: MID_X,
    spring: FLOOR1 + sc(20),
    radius: sc(16),
    thickness: 4,
    depth: 4,
    stone: birchDark,
    joint: marbleIvory,
    key: brassGilt,
  });
  g.clearBox(sc(62), FLOOR1 + 1, HALL_Z1 - 5, sc(93), FLOOR1 + sc(20), HALL_Z1 + 4);

  // North Rear Luthier Garden Door + archRing
  g.clearBox(sc(27), FLOOR1 + 1, HALL_Z0 - 3, sc(44), FLOOR1 + sc(28), HALL_Z0 + 5);
  archRing(northFrame, {
    center: Math.round((sc(27) + sc(44)) * 0.5),
    spring: FLOOR1 + sc(20),
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: marbleShade,
    joint: marbleIvory,
    key: brassGilt,
  });
  g.clearBox(sc(27), FLOOR1 + 1, HALL_Z0 - 4, sc(44), FLOOR1 + sc(20), HALL_Z0 + 5);

  // =========================================================================
  // 4. CONTINUOUS 23-STEP BIRCH & MARBLE STAIRCASE (1F y=8 -> 2F y=54)
  // =========================================================================
  const stZ0 = sc(21); // 27
  const stZ1 = sc(34); // 44
  const stXStart = sc(116); // 148
  const stXEnd = stXStart - 23 * 4 + 1; // 57
  g.clearBox(stXEnd, FLOOR2 - 2, stZ0, stXStart + 2, EAVES - 3, stZ1);
  for (let i = 0; i < 23; i += 1) {
    const sx1 = stXStart - i * 4;
    const sx0 = sx1 - 3;
    const sy = FLOOR1 + 2 * (i + 1); // 10..54 (flush with FLOOR2)
    g.box(sx0, FLOOR1 + 1, stZ0, sx1, sy - 1, stZ1, marbleWarm, 'ashlar');
    g.box(sx0, sy, stZ0, sx1, sy, stZ1, birchWarm, 'timber');
  }
  // 2F stairwell birch-and-brass safety railing seated cleanly on uncut 2F slab
  g.box(stXEnd, FLOOR2 + 1, stZ1 + 2, stXStart + 2, FLOOR2 + 12, stZ1 + 2, birchDark, 'timber');
  g.box(stXEnd, FLOOR2 + 13, stZ1 + 2, stXStart + 2, FLOOR2 + 14, stZ1 + 2, brassGilt, 'metal');

  // =========================================================================
  // 5. INTERIOR 1F LUTHIER BENCH & WARMING HEARTH
  // =========================================================================
  g.box(sc(26), FLOOR1 + 1, sc(44), sc(46), FLOOR1 + sc(8), sc(54), birchDark, 'timber');
  g.box(sc(25), FLOOR1 + sc(9), sc(43), sc(47), FLOOR1 + sc(10), sc(55), birchPale, 'timber');
  g.box(sc(31), FLOOR1 + sc(11), sc(46), sc(41), FLOOR1 + sc(12), sc(52), brassGilt, 'metal');
  g.box(sc(114), FLOOR1 + 1, sc(54), sc(122), FLOOR1 + sc(7), sc(62), celadonMid, 'ashlar');
  g.box(sc(113), FLOOR1 + sc(7), sc(53), sc(123), FLOOR1 + sc(9), sc(63), bronzeDark, 'metal');
  g.clearBox(sc(115), FLOOR1 + sc(8), sc(55), sc(121), FLOOR1 + sc(9), sc(61));
  g.box(sc(115), FLOOR1 + sc(8), sc(55), sc(121), FLOOR1 + sc(10), sc(61), PAL.hearthEmber, 'emissive_glow');

  // =========================================================================
  // 6. FOUR-FACADE MULLIONED PAVILION WINDOWS (12 PANES)
  // =========================================================================
  carvePavilionWindowZ(g, sc(112), FLOOR1 + sc(12), FLOOR1 + sc(26), HALL_Z0 + 2, -1, marbleIvory, birchDark, brassGilt, paneRecords);
  for (const wx of [sc(44), MID_X, sc(112)]) {
    carvePavilionWindowZ(g, wx, FLOOR2 + sc(10), FLOOR2 + sc(24), HALL_Z0 + 2, -1, marbleIvory, birchDark, brassGilt, paneRecords);
  }
  for (const wz of [sc(34), sc(58)]) {
    carvePavilionWindowX(g, HALL_X0 + 2, FLOOR1 + sc(12), FLOOR1 + sc(26), wz, -1, marbleIvory, birchDark, brassGilt, paneRecords);
    carvePavilionWindowX(g, HALL_X0 + 2, FLOOR2 + sc(10), FLOOR2 + sc(24), wz, -1, marbleIvory, birchDark, brassGilt, paneRecords);
    carvePavilionWindowX(g, HALL_X1 - 2, FLOOR1 + sc(12), FLOOR1 + sc(26), wz, 1, marbleIvory, birchDark, brassGilt, paneRecords);
    carvePavilionWindowX(g, HALL_X1 - 2, FLOOR2 + sc(10), FLOOR2 + sc(24), wz, 1, marbleIvory, birchDark, brassGilt, paneRecords);
  }

  // =========================================================================
  // 7. WATERTIGHT EMERALD-LEAF SHINGLE HIPPED PAVILION ROOF
  // =========================================================================
  // Exposed birch eave rafter tails under North, West & East eaves
  for (let rx = HALL_X0 + 4; rx <= HALL_X1 - 4; rx += 10) {
    g.box(rx, EAVES - 2, HALL_Z0 - 4, rx + 1, EAVES, HALL_Z0 - 1, birchDark, 'timber');
  }
  for (let rz = HALL_Z0 + 4; rz <= HALL_Z1 - 4; rz += 10) {
    g.box(HALL_X0 - 4, EAVES - 2, rz, HALL_X0 - 1, EAVES, rz + 1, birchDark, 'timber');
    g.box(HALL_X1 + 1, EAVES - 2, rz, HALL_X1 + 4, EAVES, rz + 1, birchDark, 'timber');
  }
  const roofH = sc(30); // 38
  for (let ry = 0; ry <= roofH; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.45);
    const insetZ = Math.floor(ry * 0.95);
    const rx0 = HALL_X0 - 4 + insetX;
    const rx1 = HALL_X1 + 4 - insetX;
    const rz0 = HALL_Z0 - 4 + insetZ;
    const rz1 = HALL_Z1 + 3 - Math.floor(ry * 0.45);
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 5 === 0 ? emeraldAlt : (ry % 2 === 0 ? emeraldDark : emeraldRoof);
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, 'tile');
  }
  g.box(sc(58), EAVES + roofH, sc(44), sc(98), EAVES + roofH + 2, sc(46), brassGilt, 'metal');

  // Wrought-iron banner crossbars for 6 Whitebirch festival banners (`clothParts`)
  for (const bx of [sc(54), sc(102)]) {
    g.box(bx - 4, FLOOR2 + sc(20), HALL_Z1 + 1, bx + 4, FLOOR2 + sc(20) + 1, HALL_Z1 + 5, brassGilt, 'metal');
  }
  for (const bx of [sc(21), sc(134)]) {
    g.box(bx - 4, EAVES - sc(8), sc(115), bx + 4, EAVES - sc(8) + 1, STAGE_Z1 + 5, brassGilt, 'metal');
  }
  g.box(HALL_X0 - 5, FLOOR2 + sc(24), sc(42), HALL_X0 - 1, FLOOR2 + sc(24) + 1, sc(48), brassGilt, 'metal');
  g.box(HALL_X1 + 1, FLOOR2 + sc(24), sc(42), HALL_X1 + 5, FLOOR2 + sc(24) + 1, sc(48), brassGilt, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildLyreChimeSubGrid() {
  const cX = sc(10); // 13
  const cY = sc(14); // 18
  const cZ = sc(2); // 3
  const cg = new VoxelCraftGrid(cX, cY, cZ, { voxelSizeMeters: VS });
  const brassGilt = lowFreqWeather(paint('metal', PAL.brassGilt), 8);
  const bronzeDark = lowFreqWeather(paint('metal', PAL.bronzeDark), 8);

  cg.box(5, sc(10), 0, 7, cY - 1, cZ - 1, bronzeDark, 'metal');
  cg.box(1, 3, 0, 3, sc(9), cZ - 1, brassGilt, 'metal');
  cg.box(cX - 4, 3, 0, cX - 2, sc(9), cZ - 1, brassGilt, 'metal');
  cg.box(1, sc(9), 0, cX - 2, sc(10), cZ - 1, brassGilt, 'metal');
  cg.box(3, 1, 0, cX - 4, 3, cZ - 1, brassGilt, 'metal');
  cg.box(5, 4, 0, 7, sc(8), cZ - 1, PAL.seaGlassGlow, 'emissive_glow');
  return cg;
}

function buildStageGateLeafSubGrid() {
  const gX = sc(10); // 13
  const gY = sc(28); // 36
  const gZ = sc(3); // 4
  const gg = new VoxelCraftGrid(gX, gY, gZ, { voxelSizeMeters: VS });
  const birchDark = lowFreqWeather(paint('timber', PAL.birchDark), 10);
  const birchPale = lowFreqWeather(paint('timber', PAL.birchPale), 10);
  const brassGilt = lowFreqWeather(paint('metal', PAL.brassGilt), 10);

  gg.box(0, 0, 0, gX - 1, gY - 1, gZ - 1, birchDark, 'timber');
  gg.box(1, 1, 0, gX - 2, gY - 2, gZ - 1, birchPale, 'timber');
  gg.box(0, 0, 0, 1, gY - 1, gZ - 1, brassGilt, 'metal');
  gg.box(gX - 2, 0, 0, gX - 1, gY - 1, gZ - 1, brassGilt, 'metal');
  gg.box(0, sc(13), 0, gX - 1, sc(14), gZ - 1, brassGilt, 'metal');
  gg.clearBox(4, sc(17), 0, gX - 5, sc(23), gZ - 1);
  return gg;
}

function buildLyricSignSubGrid() {
  const sX = sc(10); // 13
  const sY = sc(12); // 15
  const sZ = sc(2); // 3
  const sg = new VoxelCraftGrid(sX, sY, sZ, { voxelSizeMeters: VS });
  const ironDark = lowFreqWeather(paint('metal', PAL.ironDark), 8);
  const birchDark = lowFreqWeather(paint('timber', PAL.birchDark), 8);
  const brassGilt = lowFreqWeather(paint('metal', PAL.brassGilt), 8);

  sg.box(3, sc(9), 0, 3, sY - 1, sZ - 1, ironDark, 'metal');
  sg.box(sX - 4, sc(9), 0, sX - 4, sY - 1, sZ - 1, ironDark, 'metal');
  sg.box(0, 0, 0, sX - 1, sc(8), sZ - 1, brassGilt, 'metal');
  sg.box(1, 1, 0, sX - 2, sc(7), sZ - 1, birchDark, 'timber');
  sg.box(4, 3, 0, 4, sc(6), sZ - 1, brassGilt, 'metal');
  sg.box(sX - 5, 3, 0, sX - 5, sc(6), sZ - 1, brassGilt, 'metal');
  sg.box(4, 3, 0, sX - 5, 3, sZ - 1, brassGilt, 'metal');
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildSpringLyricStageGrid(paneRecords);

  const chimeGrid = buildLyreChimeSubGrid();
  const gateGrid = buildStageGateLeafSubGrid();
  const signGrid = buildLyricSignSubGrid();

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(chimeGrid, CHIME_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(54)), toLocalY(FLOOR2 + sc(10)), toLocalZ(HALL_Z1 + 4.5)]),
      size: Object.freeze([0.64, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(102)), toLocalY(FLOOR2 + sc(10)), toLocalZ(HALL_Z1 + 4.5)]),
      size: Object.freeze([0.64, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.08,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(21)), toLocalY(EAVES - sc(18)), toLocalZ(STAGE_Z1 + 4.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCream,
      amplitude: 0.08,
      phase: 1.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(134)), toLocalY(EAVES - sc(18)), toLocalZ(STAGE_Z1 + 4.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerCream,
      amplitude: 0.08,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X0 - 4.5), toLocalY(FLOOR2 + sc(15)), toLocalZ(sc(45))]),
      size: Object.freeze([0.56, 1.44]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerEmerald,
      amplitude: 0.08,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(HALL_X1 + 4.5), toLocalY(FLOOR2 + sc(15)), toLocalZ(sc(45))]),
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
    fluidContainers,
    fluidSources,
  });

  attachKineticChild(
    handle,
    CHIME_NODE,
    chimeGrid,
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY), toLocalZ(CHIME_GZ)],
    [toLocalX(CHIME_GX), toLocalY(CHIME_GY + sc(13)), toLocalZ(CHIME_GZ)],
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
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + sc(11)), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,11,11.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.332,0,-2.649],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.332,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.649],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.332,"z":0,"hx":2.5055,"hz":4.7125,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.5255,"z":-2.1778,"hx":2.312,"hz":2.5348,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5255,"z":2.5548,"hx":2.312,"hz":2.1578,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.332,"z":0,"hx":2.5055,"hz":4.7125,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.5255,"z":0,"hx":2.312,"hz":4.7125,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8287,0,-2.1778],[1.1383,0,-2.1778]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.5255,0,-0.6569],[2.5255,0,1.2601]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8287,4.2,0],[1.1383,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.332,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.5255,0,-2.1778]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5255,0,2.5548]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.332,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.5255,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.649,"hx":4.8375,"hz":2.0635,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.6223,"z":2.0835,"hx":2.2153,"hz":2.629,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.2353,"z":2.0835,"hx":2.6023,"hz":2.629,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.649,"hx":4.8375,"hz":2.0635,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.0835,"hx":4.8375,"hz":2.629,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.6223,0,-1.4109],[-2.6223,0,0.5061]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.2931,0,2.0835],[0.6739,0,2.0835]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.4109],[0,4.2,0.5061]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.649]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.6223,0,2.0835]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.2353,0,2.0835]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.649]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.0835]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
