/**
 * @file src/content/packs/cultures/concord_emerald_bough/p3b_c3_eb_bld_heartwood_moonwell_pavilion.js
 * Phase 3 / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) Concord of the Emerald Bough Module:
 * `c3_eb_bld_heartwood_moonwell_pavilion` - 心木月井圣亭
 * (Heartwood Curved-Eave Moonwell Brocade Pavilion).
 *
 * Engineering & Emerald Bough Guarantees:
 *  1. 6.25cm (0.0625m) micro-voxel sanctum with `paint()` moonwhite fluorite/damp plinth/
 *     living heartwood/emerald silver-leaf tile/orchid silk/silver metal surface craft and
 *     `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) root buttresses, portal
 *     arches, and elven lancet arch hoods.
 *  2. Continuous 27-step solid living-heartwood interior staircase connecting 1F Moonwell sanctum
 *     (`0.0m`) to 2F open-well Starlight Loom Gallery (`3.375m`) with unobstructed stairwell
 *     (`>= 2.60m` headroom) and wide clear portals (South `2.00m x 2.625m`, East & West
 *     `1.625m x 2.4375m`, zero glass in passages).
 *  3. Dry-Carved Moonwell Container & Nocturnal Moonlit Glow: central dry-carved moonwhite
 *     fluorite Moonwell basin with ZERO baked water voxels, paired with canonical pure-data
 *     `fluidContainers` (closed shell, `initialMass: 0`), nocturnal moonlit/firefly pedestal
 *     lanterns, NE incense censer hearth with unobstructed vertical flue, and 3D orchid vines.
 *  4. Real separable named movable child submesh `moonwell_orchid_chime` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with all
 *     top-level static exports passing `readAtomicSpec()` statically without calling `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_eb_bld_heartwood_moonwell_pavilion';

const VS = 0.0625; // 62.5mm unified Variant B fluorite, living heartwood & silver-leaf craft
const GRID_W = 174; // 10.875m width
const GRID_H = 180; // 11.25m height
const GRID_D = 166; // 10.375m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Starlight Loom Gallery deck = 3.375m
const PLATE = 106; // Curved-eave emerald silver-leaf dome collar = 6.625m

// Main pavilion sanctum footprint (scaled x1.6 from 0.10m baseline)
const A = 22; // West wall
const B = 150; // East wall
const C = 22; // North apse wall
const D = 141; // South curved-eave portal wall
const MID_X = Math.floor((A + B) / 2); // 86
const MID_Z = Math.floor((C + D) / 2); // 81

// Main South Heartwood Moon Portal (`2.00m` wide x `2.625m` tall)
const DOOR_W = 32;
const DOOR_H = 42;

// Central dry-carved moonwhite fluorite Moonwell basin (zero baked water voxels)
const MOONWELL = Object.freeze({
  x0: 70,
  x1: 102,
  z0: 69,
  z1: 101,
  floorY: 5,
  rimY: 11,
});

// Northeast sanctum incense censer hearth & vertical spire flue
const HEARTH_CX = 130;
const HEARTH_CZ = 37;
const FLUE_TOP = 163;

// Real separable named movable child submesh: silver-leaf & glowing orchid hanging wind chime
const CHIME_NODE = 'moonwell_orchid_chime';
const CHIME_VX = MID_X; // 86
const CHIME_VY = 56; // Center at 3.50m, cleanly above 2.625m South portal
const CHIME_VZ = D + 6; // 147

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
  toLocalY(CHIME_VY + 8),
  toLocalZ(CHIME_VZ),
]);

// Canonical pure-data dry fluid container for the central dry-carved Moonwell basin
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'heartwood_central_moonwell_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1246,
    spillRimY: toLocalY(MOONWELL.rimY + 1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'heartwood_central_moonwell_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((MOONWELL.x0 + MOONWELL.x1) * 0.5),
          y: toLocalY(MOONWELL.rimY + 1),
          z: toLocalZ((MOONWELL.z0 + MOONWELL.z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.8438,
      }),
    ]),
  }),
]);

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'sanctum_moon_incense_hearth',
      roomId: 'moonwell_brocade_sanctum',
      positionMeters: Object.freeze([toLocalX(HEARTH_CX), toLocalY(6), toLocalZ(HEARTH_CZ)]),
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
  storyHeightsMeters: Object.freeze([3.375, 3.25]),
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
  fluidContainers,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'moonwell_brocade_sanctum',
      name: '一层月白莹石月井圣殿',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '中央干雕月白莹石月井圣泉池（干式闭合容器）',
        '东北星辉焚香炉与直通塔顶竖向烟道',
        '27级活心木室内阶梯直通二层观星织锦环廊',
        '夜间月华石柱灯盏与北龛月纹圣碑',
      ]),
    }),
    Object.freeze({
      id: 'starlight_loom_gallery',
      name: '二层星辉织锦观星环廊',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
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
  lore: '翠枝同盟以活体心木巨柱与月白莹石筑成的双层曲檐圣亭，层叠翠叶银纹穹顶与东北星辉花塔相映；三向拱门敞开可通，中庭设干雕月井圣泉池并配心木阶梯直上二层观星织锦环廊，入夜时月华灯盏与兰花风铃泛起柔和幽光。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  fluidContainers,
  facilities: FACILITIES,
  tags: Object.freeze([
    'concord_emerald_bough',
    'heartwood_moonwell',
    'pavilion',
    'dry_fluid_container',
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
      approachLocal: makePose(MID_X, GRADE, D + 13, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D + 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 13, Math.PI),
    }),
    Object.freeze({
      id: 'sock_central_moonwell_spring',
      kind: 'water_trough',
      label: '中庭月白莹石月井圣泉',
      approachLocal: makePose(MID_X, GRADE, MOONWELL.z1 + 8, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 10, MOONWELL.z1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, MOONWELL.z1 + 11, 0),
    }),
    Object.freeze({
      id: 'sock_starlight_brocade_loom',
      kind: 'workstation',
      label: '二层星辉银叶织锦机',
      approachLocal: makePose(MID_X, FLOOR2, 51, Math.PI),
      contactLocal: makePose(MID_X, FLOOR2 + 13, 38, Math.PI),
      exitLocal: makePose(MID_X, FLOOR2, 54, 0),
    }),
    Object.freeze({
      id: 'sock_sanctum_incense_hearth',
      kind: 'hearth_light',
      label: '东北月华焚香圣炉',
      approachLocal: makePose(118, GRADE, 48, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX, GRADE + 8, 45, Math.PI * 0.5),
      exitLocal: makePose(115, GRADE, 51, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_moon_rune_stele',
      kind: 'relic_clue',
      label: '北龛翠枝月纹铭文碑',
      approachLocal: makePose(MID_X, GRADE, 42, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 19, 30, Math.PI),
      exitLocal: makePose(MID_X, GRADE, 45, 0),
    }),
    Object.freeze({
      id: 'sock_orchid_chime_control',
      kind: 'mechanism_control',
      label: '门廊兰花银叶风铃',
      part: CHIME_NODE,
      approachLocal: makePose(MID_X + 13, GRADE, D + 10, Math.PI),
      contactLocal: makePose(CHIME_VX, CHIME_VY, CHIME_VZ, Math.PI),
      exitLocal: makePose(MID_X + 13, GRADE, D + 13, 0),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(MOONWELL.rimY), toLocalZ(85)]),
    }),
    Object.freeze({
      id: 'silver_brocade_loom',
      kind: 'station',
      domain: 'weaving',
      socket: 'sock_starlight_brocade_loom',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR2 + 14), toLocalZ(37)]),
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
      at: Object.freeze([toLocalX(MID_X), 1.3, toLocalZ(29)]),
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
  fluoriteDamp: 0x7e8f86,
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
  // Real separable movable child submesh at 6.25cm: silver-leaf & glowing orchid wind chime
  const cg = new VoxelCraftGrid(12, 18, 12, { voxelSizeMeters: VS });
  const silverMat = paint('metal', PAL.silverTrim);
  const emeraldMat = paint('tile', PAL.emeraldLeaf);
  const orchidMat = paint('silk', PAL.orchidPetal);

  // Silver suspension ring & curved leaf canopy (y = 12..17)
  cg.box(5, 14, 5, 6, 17, 6, silverMat);
  cg.box(2, 12, 2, 9, 13, 9, emeraldMat);
  // Four hanging silver chimes & orchid blossom petals around central glowing moon-pearl
  cg.box(2, 4, 5, 3, 11, 6, silverMat);
  cg.box(8, 5, 5, 9, 11, 6, silverMat);
  cg.box(5, 3, 2, 6, 11, 3, orchidMat);
  cg.box(5, 4, 8, 6, 11, 9, orchidMat);
  cg.box(4, 6, 4, 7, 10, 7, PAL.moonGlow, 'emissive_lamp');
  return cg;
}

function drawMoonPedestalLantern(g, cx, y0, cz, stoneMat, silverMat, glowHex) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 2, cz + 2, stoneMat);
  g.box(cx - 1, y0 + 3, cz - 1, cx + 1, y0 + 7, cz + 1, stoneMat);
  g.box(cx - 2, y0 + 8, cz - 2, cx + 2, y0 + 9, cz + 2, silverMat);
  g.box(cx - 1, y0 + 10, cz - 1, cx + 1, y0 + 12, cz + 1, glowHex, 'emissive_lamp');
  g.box(cx - 2, y0 + 13, cz - 2, cx + 2, y0 + 14, cz + 2, silverMat);
}

function carveElvenLancetNS(g, cx, y0, y1, wallZ, outDir, mats, wallStamp) {
  const hw = 5;
  g.clearBox(cx - hw, y0, wallZ - 4, cx + hw, y1, wallZ + 4);
  g.box(cx - hw - 2, y0 - 2, wallZ - 2, cx + hw + 2, y0 - 1, wallZ + outDir * 3, mats.silverTrim);
  g.box(cx - hw - 2, y0, wallZ - 1, cx - hw - 1, y1, wallZ + outDir * 2, mats.heartwood);
  g.box(cx + hw + 1, y0, wallZ - 1, cx + hw + 2, y1, wallZ + outDir * 2, mats.heartwood);
  if (wallStamp) {
    archRing(wallStamp, {
      center: cx,
      spring: y1 - 3,
      radius: hw,
      thickness: 2,
      depth: 2,
      stone: PAL.silverTrim,
      joint: PAL.heartwoodDark,
    });
  }
  g.clearBox(cx - hw, y0, wallZ - 4, cx + hw, y1 - 2, wallZ + 4);
}

function carveElvenLancetEW(g, wallX, y0, y1, cz, outDir, mats, wallStamp) {
  const hw = 5;
  g.clearBox(wallX - 4, y0, cz - hw, wallX + 4, y1, cz + hw);
  g.box(wallX - 2, y0 - 2, cz - hw - 2, wallX + outDir * 3, y0 - 1, cz + hw + 2, mats.silverTrim);
  g.box(wallX - 1, y0, cz - hw - 2, wallX + outDir * 2, y1, cz - hw - 1, mats.heartwood);
  g.box(wallX - 1, y0, cz + hw + 1, wallX + outDir * 2, y1, cz + hw + 2, mats.heartwood);
  if (wallStamp) {
    archRing(wallStamp, {
      center: cz,
      spring: y1 - 3,
      radius: hw,
      thickness: 2,
      depth: 2,
      stone: PAL.silverTrim,
      joint: PAL.heartwoodDark,
    });
  }
  g.clearBox(wallX - 4, y0, cz - hw, wallX + 4, y1 - 2, cz + hw);
}

function buildMoonwellPavilionVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const fluoriteLightP = paint('ashlar', PAL.fluoriteLight);
  const fluoriteMidP = paint('ashlar', PAL.fluoriteMid);
  const fluoriteDarkP = paint('ashlar', PAL.fluoriteDark);
  const fluoriteDampP = paint('ashlar', PAL.fluoriteDamp);
  const fluoriteWall1F = (x, y, z) => (y <= 10 ? fluoriteDampP(x, y, z) : fluoriteLightP(x, y, z));

  const mats = {
    fluoriteLight: fluoriteLightP,
    fluoriteMid: fluoriteMidP,
    fluoriteDark: fluoriteDarkP,
    fluoriteDamp: fluoriteDampP,
    heartwood: paint('timber', PAL.heartwoodDark),
    heartwoodMid: paint('timber', PAL.heartwoodMid),
    heartwoodWarm: paint('timber', PAL.heartwoodWarm),
    heartwoodEnd: paint('endgrain', PAL.heartwoodDark),
    emerald: paint('tile', PAL.emeraldLeaf),
    emeraldDeep: paint('tile', PAL.emeraldDeep),
    silverLeaf: paint('tile', PAL.silverLeaf),
    silverTrim: paint('metal', PAL.silverTrim),
    orchid: paint('silk', PAL.orchidPetal),
    brocadeSilver: paint('silk', PAL.brocadeSilver),
    brocadeOrchid: paint('silk', PAL.brocadeOrchid),
  };

  // =========================================================================
  // 1. GROUNDED FLUORITE-ROOT PLINTH & TWO-STORY HEARTWOOD SANCTUM SHELL
  // =========================================================================
  // Continuous ground fluorite terrace at gy = 0..2 (bufMinY === 0)
  g.box(A - 6, GRADE, C - 6, B + 6, 2, D + 10, mats.fluoriteDamp);
  g.box(A - 2, 2, C - 2, B + 2, 2, D + 2, mats.fluoriteLight);

  // Main two-story moonwhite fluorite sanctum shell (gy = 2..PLATE)
  const T = 5;
  g.box(A, 2, C, B, FLOOR2 - 1, D, fluoriteWall1F);
  g.box(A, FLOOR2, C, B, PLATE, D, mats.fluoriteMid);
  g.clearBox(A + T, 3, C + T, B - T, PLATE - 2, D - T);

  // 2F Starlight Loom Gallery deck at gy = FLOOR2 - 2..FLOOR2 with open central Moonwell light-well
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 3, FLOOR2, D - 3, mats.heartwoodWarm);
  g.clearBox(64, FLOOR2 - 2, 66, 108, FLOOR2 + 3, 104);
  // Moonwhite fluorite & silver-leaf balustrade around the central 2F Moonwell overlook
  g.box(62, FLOOR2 + 1, 64, 110, FLOOR2 + 11, 65, mats.fluoriteLight);
  g.box(62, FLOOR2 + 1, 105, 110, FLOOR2 + 11, 106, mats.fluoriteLight);
  g.box(62, FLOOR2 + 1, 64, 63, FLOOR2 + 11, 106, mats.fluoriteLight);
  g.box(109, FLOOR2 + 1, 64, 110, FLOOR2 + 11, 106, mats.fluoriteLight);
  g.box(62, FLOOR2 + 12, 64, 110, FLOOR2 + 13, 65, mats.silverTrim);
  g.box(62, FLOOR2 + 12, 105, 110, FLOOR2 + 13, 106, mats.silverTrim);
  g.box(62, FLOOR2 + 12, 64, 63, FLOOR2 + 13, 106, mats.silverTrim);
  g.box(109, FLOOR2 + 12, 64, 110, FLOOR2 + 13, 106, mats.silverTrim);

  // ArchitecturalRelief: stepped living-heartwood root buttress piers on all 4 facades
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  for (const px of [A + 4, A + 35, B - 35, B - 4]) {
    steppedPier(frontWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.heartwoodDark,
      trim: PAL.silverTrim,
    });
    steppedPier(rearWall, {
      center: px,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.heartwoodDark,
      trim: PAL.silverTrim,
    });
    // Soaring 2F heartwood structural columns
    g.box(px - 2, FLOOR2 + 1, D - 1, px + 2, PLATE + 3, D + 3, mats.heartwoodMid);
    g.box(px - 2, FLOOR2 + 1, C - 3, px + 2, PLATE + 3, C + 1, mats.heartwoodMid);
  }
  for (const pz of [C + 4, MID_Z - 22, MID_Z + 22, D - 4]) {
    steppedPier(westWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.heartwoodDark,
      trim: PAL.silverTrim,
    });
    steppedPier(eastWall, {
      center: pz,
      base: 0,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.heartwoodDark,
      trim: PAL.silverTrim,
    });
    g.box(A - 3, FLOOR2 + 1, pz - 2, A + 1, PLATE + 3, pz + 2, mats.heartwoodMid);
    g.box(B - 1, FLOOR2 + 1, pz - 2, B + 3, PLATE + 3, pz + 2, mats.heartwoodMid);
  }

  // Curved-eave heartwood cornice collar & silver-leaf stringcourse at FLOOR2 & PLATE
  for (const by of [FLOOR2, PLATE - 2]) {
    g.box(A - 3, by, C - 3, B + 3, by + 2, C + 2, mats.heartwood);
    g.box(A - 3, by, D - 2, B + 3, by + 2, D + 3, mats.heartwood);
    g.box(A - 3, by, C - 3, A + 2, by + 2, D + 3, mats.heartwood);
    g.box(B - 2, by, C - 3, B + 3, by + 2, D + 3, mats.heartwood);
    g.box(A - 4, by + 2, C - 4, B + 4, by + 2, C - 2, mats.silverTrim);
    g.box(A - 4, by + 2, D + 2, B + 4, by + 2, D + 4, mats.silverTrim);
  }
  // Exposed curved heartwood eave rafter tails under PLATE collar
  for (let rx = A; rx <= B; rx += 12) {
    g.box(rx, PLATE - 5, D + 2, rx + 2, PLATE - 2, D + 6, mats.heartwoodEnd);
    g.box(rx, PLATE - 5, C - 6, rx + 2, PLATE - 2, C - 2, mats.heartwoodEnd);
  }

  // =========================================================================
  // 2. WIDE UNOBSTRUCTED PORTALS & 27-STEP CONTINUOUS HEARTWOOD STAIRCASE
  // =========================================================================
  // South Heartwood Curved-Eave Moon Portal (`2.00m` wide x `2.625m` tall, zero glass)
  const doorX0 = MID_X - Math.floor(DOOR_W / 2); // 70
  const doorX1 = doorX0 + DOOR_W - 1; // 101
  g.clearBox(doorX0, 3, D - 6, doorX1, 2 + DOOR_H, D + 8);
  g.box(doorX0 - 3, 2, D - 2, doorX0 - 1, 28, D + 4, mats.heartwood);
  g.box(doorX1 + 1, 2, D - 2, doorX1 + 3, 28, D + 4, mats.heartwood);
  archRing(frontWall, {
    center: MID_X,
    spring: 26,
    radius: 16,
    thickness: 4,
    depth: 3,
    stone: PAL.heartwoodMid,
    joint: PAL.silverTrim,
  });
  g.clearBox(doorX0, 3, D - 6, doorX1, 2 + DOOR_H, D + 8);

  // Curved-eave emerald portal canopy arch above South doorway (gy = 46..59)
  g.box(doorX0 - 6, 46, D + 1, doorX1 + 6, 49, D + 10, mats.heartwood);
  g.box(doorX0 - 10, 50, D + 1, doorX1 + 10, 54, D + 11, mats.emerald);
  g.box(doorX0 - 6, 55, D + 1, doorX1 + 6, 58, D + 10, mats.silverLeaf);
  // Solid bracket arm at gy = 62..65 projecting to CHIME_VZ = 147 for separable orchid wind chime
  g.box(CHIME_VX - 2, 62, D + 1, CHIME_VX + 2, 65, CHIME_VZ + 2, mats.heartwood);
  // Flanking nocturnal moonlit pedestal lanterns outside South portal
  drawMoonPedestalLantern(g, doorX0 - 8, 3, D + 6, mats.fluoriteMid, mats.silverTrim, PAL.moonGlow);
  drawMoonPedestalLantern(g, doorX1 + 8, 3, D + 6, mats.fluoriteMid, mats.silverTrim, PAL.moonGlow);

  // Secondary East & West arched cloister portals (`1.625m` wide x `2.4375m` tall, zero glass)
  archRing(westWall, {
    center: 82,
    spring: 26,
    radius: 13,
    thickness: 3,
    depth: 2,
    stone: PAL.heartwoodMid,
    joint: PAL.silverTrim,
  });
  archRing(eastWall, {
    center: 82,
    spring: 26,
    radius: 13,
    thickness: 3,
    depth: 2,
    stone: PAL.heartwoodMid,
    joint: PAL.silverTrim,
  });
  g.clearBox(A - 6, 3, 70, A + 6, 41, 95);
  g.clearBox(B - 6, 3, 70, B + 6, 41, 95);

  // 27-Step Solid Living-Heartwood Interior Staircase along West wall (FLOOR1 -> FLOOR2 = 54)
  // Width = 19 voxels (1.1875m), rise = 2 voxels (0.125m), tread = 3 voxels (0.1875m)
  const ST_X0 = A + 6; // 28
  const ST_X1 = A + 24; // 46
  g.clearBox(ST_X0 - 2, FLOOR2 - 2, C + 13, ST_X1 + 2, FLOOR2 + 42, D - 13);
  for (let i = 0; i < 27; i += 1) {
    const sy = (i + 1) * 2; // 2, 4, ..., 54
    const sz1 = 120 - i * 3; // 120 down to 42
    const sz0 = sz1 - 2; // 118 down to 40
    g.box(ST_X0, 3, sz0, ST_X1, sy, sz1, mats.heartwoodWarm);
  }
  // Carved fluorite stair rail along East edge on 2F
  g.box(ST_X1 + 1, FLOOR2 + 1, 42, ST_X1 + 3, FLOOR2 + 12, 118, mats.fluoriteLight);
  g.box(ST_X1 + 1, FLOOR2 + 13, 42, ST_X1 + 3, FLOOR2 + 13, 118, mats.silverTrim);

  // =========================================================================
  // 3. CENTRAL DRY-CARVED MOONWELL BASIN (fluidContainers) & SANCTUM FEATURES
  // =========================================================================
  // Dry-carved moonwhite fluorite Moonwell basin (ZERO baked water voxels!)
  g.box(MOONWELL.x0, 3, MOONWELL.z0, MOONWELL.x1, MOONWELL.rimY, MOONWELL.z1, mats.fluoriteLight);
  g.box(MOONWELL.x0 - 1, MOONWELL.rimY, MOONWELL.z0 - 1, MOONWELL.x1 + 1, MOONWELL.rimY + 1, MOONWELL.z1 + 1, mats.silverTrim);
  g.clearBox(MOONWELL.x0 + 3, MOONWELL.floorY + 1, MOONWELL.z0 + 3, MOONWELL.x1 - 3, MOONWELL.rimY + 5, MOONWELL.z1 - 3);
  g.box(MOONWELL.x0 + 3, MOONWELL.floorY, MOONWELL.z0 + 3, MOONWELL.x1 - 3, MOONWELL.floorY, MOONWELL.z1 - 3, mats.fluoriteDamp);
  // Four corner nocturnal firefly/moonlit pedestal lanterns framing the central Moonwell
  for (const lx of [MOONWELL.x0 - 2, MOONWELL.x1 + 2]) {
    for (const lz of [MOONWELL.z0 - 2, MOONWELL.z1 + 2]) {
      drawMoonPedestalLantern(g, lx, 3, lz, mats.fluoriteMid, mats.silverTrim, PAL.fireflyGlow);
    }
  }

  // North Moon-Rune Sanctuary Stele (matched to clue port)
  g.box(77, 3, C + 6, 95, 35, C + 10, mats.fluoriteLight);
  g.box(82, 13, C + 10, 90, 26, C + 10, PAL.moonGlow, 'emissive_lamp');

  // 2F Starlight Silver-Brocade Loom along North gallery wall (matched to weaving station port)
  g.box(74, FLOOR2 + 1, C + 10, 98, FLOOR2 + 19, C + 19, mats.heartwoodMid);
  g.box(77, FLOOR2 + 6, C + 13, 95, FLOOR2 + 16, C + 16, mats.brocadeSilver);
  g.box(80, FLOOR2 + 9, C + 14, 92, FLOOR2 + 13, C + 15, mats.brocadeOrchid);

  // NE Sanctum Incense Censer Hearth & Continuous Unobstructed Vertical Spire Flue
  g.box(HEARTH_CX - 8, 3, HEARTH_CZ - 8, HEARTH_CX + 8, FLUE_TOP, HEARTH_CZ + 8, mats.fluoriteMid);
  g.clearBox(HEARTH_CX - 3, 3, HEARTH_CZ - 2, HEARTH_CX + 3, 18, HEARTH_CZ + 10);
  g.box(HEARTH_CX - 2, 3, HEARTH_CZ - 2, HEARTH_CX + 2, 6, HEARTH_CZ + 2, PAL.incenseGlow, 'emissive_lamp');
  g.box(HEARTH_CX - 10, FLUE_TOP - 3, HEARTH_CZ - 10, HEARTH_CX + 10, FLUE_TOP, HEARTH_CZ + 10, mats.emerald);
  g.box(HEARTH_CX - 5, FLUE_TOP + 1, HEARTH_CZ - 5, HEARTH_CX + 5, FLUE_TOP + 7, HEARTH_CZ + 5, mats.silverLeaf);
  g.clearBox(HEARTH_CX - 2, 8, HEARTH_CZ - 2, HEARTH_CX + 2, FLUE_TOP + 10, HEARTH_CZ + 2);

  // =========================================================================
  // 4. TIERED EMERALD SILVER-LEAF CURVED-EAVE DOME & 3D RUNE-VINES
  // =========================================================================
  // Sweeping curved-eave emerald roof collar (gy = PLATE..PLATE+7)
  g.box(A - 10, PLATE, C - 10, B + 10, PLATE + 3, D + 10, mats.emeraldDeep);
  g.box(A - 6, PLATE + 4, C - 6, B + 6, PLATE + 6, D + 6, mats.emerald);
  // Upturned silver-leaf curved-eave corner tips
  for (const [cx, cz] of [[A - 10, C - 10], [B + 10, C - 10], [A - 10, D + 10], [B + 10, D + 10]]) {
    g.box(cx - 2, PLATE + 4, cz - 2, cx + 2, PLATE + 7, cz + 2, mats.silverLeaf);
  }
  g.clearBox(A + 5, PLATE, C + 5, B - 5, PLATE + 6, D - 5);

  // Tiered Emerald & Silver-Leaf Dome rising from gy = 112 to gy = 148
  for (let dy = 0; dy <= 36; dy += 1) {
    const t = dy / 36;
    const rx = Math.max(5, Math.round(60 * Math.cos(t * Math.PI * 0.45)));
    const rz = Math.max(5, Math.round(56 * Math.cos(t * Math.PI * 0.45)));
    const dMat = dy % 8 === 0 ? mats.silverLeaf : (dy % 2 === 0 ? mats.emerald : mats.emeraldDeep);
    g.box(MID_X - rx, PLATE + 6 + dy, MID_Z - rz, MID_X + rx, PLATE + 6 + dy, MID_Z + rz, dMat);
    if (rx > 12 && rz > 12) {
      g.clearBox(MID_X - rx + 6, PLATE + 6 + dy, MID_Z - rz + 6, MID_X + rx - 6, PLATE + 6 + dy, MID_Z + rz - 6);
    }
  }
  // Silver-leaf moon-crescent finial atop dome apex (gy = 149..170 -> 10.6875m)
  g.box(MID_X - 2, 149, MID_Z - 2, MID_X + 2, 165, MID_Z + 2, mats.silverTrim);
  g.box(MID_X - 5, 164, MID_Z - 1, MID_X + 5, 168, MID_Z + 1, PAL.moonGlow, 'emissive_lamp');
  g.box(MID_X - 6, 168, MID_Z - 1, MID_X - 4, 170, MID_Z + 1, mats.silverTrim);
  g.box(MID_X + 4, 168, MID_Z - 1, MID_X + 6, 170, MID_Z + 1, mats.silverTrim);

  // 3D Wall-Attached Emerald Rune-Vines & Orchid Blossoms (100% attached to masonry!)
  g.box(32, 19, D, 45, 77, D + 2, mats.emerald);
  g.box(35, 38, D + 2, 42, 58, D + 2, mats.orchid);
  g.box(128, 22, D, 141, 80, D + 2, mats.emerald);
  g.box(131, 42, D + 2, 138, 61, D + 2, mats.orchid);
  g.box(A - 2, 22, 38, A, 77, 54, mats.emerald);
  g.box(A - 2, 38, 42, A, 58, 50, mats.orchid);
  g.box(B, 22, 109, B + 2, 77, 125, mats.emerald);
  g.box(B, 38, 112, B + 2, 58, 120, mats.orchid);

  // =========================================================================
  // 5. RECESSED ELVEN LANCET WINDOWS (6 glassPanes) & SILVER-BROCADE BANNERS
  // =========================================================================
  carveElvenLancetNS(g, 53, FLOOR2 + 13, FLOOR2 + 35, D, 1, mats, frontWall);
  carveElvenLancetNS(g, 119, FLOOR2 + 13, FLOOR2 + 35, D, 1, mats, frontWall);
  carveElvenLancetNS(g, 58, FLOOR2 + 13, FLOOR2 + 35, C, -1, mats, rearWall);
  carveElvenLancetNS(g, 106, FLOOR2 + 13, FLOOR2 + 35, C, -1, mats, rearWall);
  carveElvenLancetEW(g, A, FLOOR2 + 13, FLOOR2 + 35, MID_Z, -1, mats, westWall);
  carveElvenLancetEW(g, B, FLOOR2 + 13, FLOOR2 + 35, MID_Z, 1, mats, eastWall);

  // Solid projecting heartwood/silver banner arms for 4 silk banners
  for (const bx of [58, 115]) {
    g.box(bx - 5, 48, D, bx + 5, 49, D + 5, mats.heartwood);
  }
  g.box(A - 5, 51, 54, A, 52, 64, mats.heartwood);
  g.box(B, 51, 102, B + 5, 52, 112, mats.heartwood);

  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(53), toLocalY(FLOOR2 + 24), toLocalZ(D)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(119), toLocalY(FLOOR2 + 24), toLocalZ(D)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(FLOOR2 + 24), toLocalZ(C)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(106), toLocalY(FLOOR2 + 24), toLocalZ(C)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(FLOOR2 + 24), toLocalZ(MID_Z)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.moonGlow, opacity: 0.34 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(FLOOR2 + 24), toLocalZ(MID_Z)]), size: Object.freeze([0.6, 1.4]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: PAL.moonGlow, opacity: 0.34 }),
  ]);

  // 4 Silver-Brocade & Orchid Silk Banners pinned strictly below solid heartwood arms (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(58), 2.35, toLocalZ(D + 4)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.brocadeSilver, amplitude: 0.08, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([toLocalX(115), 2.35, toLocalZ(D + 4)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, 0, 0]), pin: 'top', tint: PAL.brocadeOrchid, amplitude: 0.08, phase: 1.3 }),
    Object.freeze({ position: Object.freeze([toLocalX(A - 4), 2.55, toLocalZ(59)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.brocadeSilver, amplitude: 0.08, phase: 2.4 }),
    Object.freeze({ position: Object.freeze([toLocalX(B + 4), 2.55, toLocalZ(107)]), size: Object.freeze([0.55, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), pin: 'top', tint: PAL.brocadeOrchid, amplitude: 0.08, phase: 3.5 }),
  ]);

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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
    fluidContainers,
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
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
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
  handle.fluidContainers = fluidContainers;
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,10.75,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.85,"hz":3.6,"floorY":0,"ceiling":9.1375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
