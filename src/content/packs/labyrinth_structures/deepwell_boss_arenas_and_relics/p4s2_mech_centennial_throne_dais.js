/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p4s2_mech_centennial_throne_dais.js
 * Unified Variant B (0.0625m) Mastercraft Upgrade for `pack_c8_deepwell_boss_arenas_and_relics`:
 * `c8_dwb_mech_centennial_throne_dais` (百层王座台 / Hundredth-Stratum Cinder Throne Dais).
 *
 * Floor 100 deepwell boss sanctuary baldachin and centennial throne dais architecture:
 * - Solid grounded 3-tier obsidian-ashlar ceremonial plinth from y = 0 (`groundOffsetY = 0`)
 *   with grand processional stone stairs and guardian bronze braziers facing +Z.
 * - Flanking dry-carved ceremonial lustration canals along the west and east sanctum aisles
 *   fed by carved gilded-bronze wall spouts driven by strict v2 `waterLayout` (2 pools + 2 pour
 *   flows, zero static water voxels).
 * - Four-face fluted megalithic colonnade with stepped buttress piers (`steppedPier`),
 *   monumental front triumphal arch (`archRing` via `wallFrame`), arched clerestory lancets,
 *   ribbed slate-and-verdigris baldachin dome, and open-arched imperial crown lantern housing
 *   a physically anchored glowing crown core (`emissive_glow`).
 * - Central 3-step black-stone dais bearing the high-back obsidian-and-bronze Cinder Throne,
 *   recessed rune backlight mandala (`emissive_rune`), and four corner altar brazier pylons
 *   with glowing ember cores (`emissive_glow`) and rune seals (`emissive_rune`).
 * - 6 arched clerestory glass windows (`glassPanes`), 4 crimson-gold royal canopy standards
 *   (`clothParts`), and 3 pivot-centered kinetic sub-meshes (`localMinY === 0`, zero
 *   double-offset): behind-throne celestial astrolabe ring (`rotate`), counter-rotating
 *   clockwork gear disc (`gear`), and suspended dome censer orb (`oscillate`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_centennial_throne_dais';

const VS = 0.0625; // 16 voxels/m
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 184; // 11.50m
const H = 148; // 9.25m
const D = 190; // 11.875m

const CX = sc(72); // 92
const CZ = sc(74); // 95
const FLOOR_Y = sc(10); // 13
const PLATE_Y = sc(58); // 74

const ASTROLABE_NODE = 'throne_astrolabe_outer_ring';
const GEAR_DISC_NODE = 'throne_clockwork_gear_disc';
const CENSER_ORB_NODE = 'throne_sanctum_crown_pendulum';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: sc(16), // 20
  b: sc(128), // 164
  c: sc(16), // 20
  d: sc(124), // 159
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'centennial_cinder_throne_sanctum',
      name: '深井百层余烬王座大殿',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: sc(22), x1: sc(122), y0: FLOOR_Y + 1, y1: sc(86), z0: sc(22), z1: sc(118) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_processional_throne_stairs',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(46), x1: sc(98), y0: 0, y1: FLOOR_Y, z0: sc(124), z1: sc(138) }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'inner_dais_ceremonial_steps',
      fromFloor: 1,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(54), x1: sc(90), y0: FLOOR_Y, y1: sc(19), z0: sc(66), z1: sc(78) }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_sanctum_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(sc(44) * VS),
      clearHeightMeters: r3(sc(38) * VS),
      boundsVoxels: Object.freeze({ x0: sc(50), x1: sc(93), y0: FLOOR_Y + 1, y1: sc(48), z0: sc(118), z1: sc(128) }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_ceremonial_lustration_canal',
      kind: 'ceremonial_lustration_canal',
      bedYMeters: r4(sc(5) * VS),
      rimYMeters: r4(FLOOR_Y * VS),
      surfaceYMeters: r4(sc(9) * VS),
      boundsVoxels: Object.freeze({ x0: sc(24), y0: sc(5), z0: sc(28), x1: sc(31), y1: FLOOR_Y, z1: sc(112) }),
    }),
    Object.freeze({
      id: 'east_ceremonial_lustration_canal',
      kind: 'ceremonial_lustration_canal',
      bedYMeters: r4(sc(5) * VS),
      rimYMeters: r4(FLOOR_Y * VS),
      surfaceYMeters: r4(sc(9) * VS),
      boundsVoxels: Object.freeze({ x0: sc(113), y0: sc(5), z0: sc(28), x1: sc(120), y1: FLOOR_Y, z1: sc(112) }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_astrolabe_ring_mechanism',
    role: 'control',
    label: '转动王座背后星象环与机关齿轮盘',
    approachLocal: Object.freeze({ position: staticPos(CX, sc(19), sc(58)) }),
    contactLocal: Object.freeze({ position: staticPos(CX, sc(36), sc(34)) }),
    exitLocal: Object.freeze({ position: staticPos(CX, sc(19), sc(64)) }),
  }),
  Object.freeze({
    id: 'sock_twin_brazier_pylons',
    role: 'light',
    label: '震碎或调谐四角祭坛火盆柱芯',
    approachLocal: Object.freeze({ position: staticPos(sc(46), FLOOR_Y, sc(96)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(39), sc(26), sc(98)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(50), FLOOR_Y, sc(102)) }),
  }),
  Object.freeze({
    id: 'sock_throne_rune_backlight',
    role: 'clue',
    label: '洞察王座余烬符文背光阵列',
    approachLocal: Object.freeze({ position: staticPos(CX, sc(19), sc(60)) }),
    contactLocal: Object.freeze({ position: staticPos(CX, sc(36), sc(37)) }),
    exitLocal: Object.freeze({ position: staticPos(CX, sc(19), sc(66)) }),
  }),
  Object.freeze({
    id: 'sock_centennial_stele_inscription',
    role: 'text',
    label: '研读百层古王冠冕铭文石碑',
    approachLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, sc(114)) }),
    contactLocal: Object.freeze({ position: staticPos(CX, sc(18), sc(106)) }),
    exitLocal: Object.freeze({ position: staticPos(CX, FLOOR_Y, sc(120)) }),
  }),
  Object.freeze({
    id: 'sock_lustration_canal_water',
    role: 'water',
    label: '检视圣殿西侧仪典净水环渠',
    approachLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y, sc(48)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(27), sc(16), sc(48)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y, sc(48)) }),
  }),
  Object.freeze({
    id: 'sock_clockwork_gear_clutch',
    role: 'control',
    label: '拨动王座后壁齿轮离合棘轮',
    approachLocal: Object.freeze({ position: staticPos(sc(62), sc(19), sc(54)) }),
    contactLocal: Object.freeze({ position: staticPos(CX, sc(38), sc(31)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(60), sc(19), sc(62)) }),
  }),
  Object.freeze({
    id: 'sock_cinder_relic_coffer',
    role: 'storage',
    label: '开启王座基阶青铜遗物石匣',
    approachLocal: Object.freeze({ position: staticPos(sc(88), sc(19), sc(58)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(84), sc(22), sc(48)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(92), FLOOR_Y, sc(64)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_centennial_throne_sanctums',
  variantId: 'p4s2_mech_centennial_throne_dais',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: ASTROLABE_NODE,
    node: ASTROLABE_NODE,
    label: '王座背后星象辉光环',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 1.0,
    speed: 0.42,
    phase: 0.0,
    pivot: staticVec3(CX, sc(38), sc(34)),
  }),
  Object.freeze({
    id: GEAR_DISC_NODE,
    node: GEAR_DISC_NODE,
    label: '王座后壁机关齿轮盘',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 1.0,
    speed: -0.68,
    phase: 0.35,
    pivot: staticVec3(CX, sc(38), sc(30)),
  }),
  Object.freeze({
    id: CENSER_ORB_NODE,
    node: CENSER_ORB_NODE,
    label: '穹顶悬吊余烬冠冕香球',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.05,
    speed: 0.85,
    phase: 0.2,
    pivot: staticVec3(CX, sc(82), sc(54)),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_astrolabe_ring_control',
      kind: 'control',
      socket: 'sock_astrolabe_ring_mechanism',
      node: ASTROLABE_NODE,
      at: staticVec3(CX, sc(38), sc(34)),
    }),
    Object.freeze({
      id: 'port_clockwork_gear_control',
      kind: 'control',
      socket: 'sock_clockwork_gear_clutch',
      node: GEAR_DISC_NODE,
      at: staticVec3(CX, sc(38), sc(30)),
    }),
    Object.freeze({
      id: 'port_twin_brazier_light',
      kind: 'light',
      socket: 'sock_twin_brazier_pylons',
      at: staticVec3(sc(39), sc(26), sc(98)),
    }),
    Object.freeze({
      id: 'port_throne_rune_clue',
      kind: 'clue',
      socket: 'sock_throne_rune_backlight',
      at: staticVec3(CX, sc(36), sc(37)),
    }),
    Object.freeze({
      id: 'port_centennial_stele_text',
      kind: 'text',
      socket: 'sock_centennial_stele_inscription',
      at: staticVec3(CX, sc(18), sc(106)),
    }),
    Object.freeze({
      id: 'port_lustration_canal_water',
      kind: 'water',
      socket: 'sock_lustration_canal_water',
      at: staticVec3(sc(27), sc(16), sc(48)),
    }),
    Object.freeze({
      id: 'port_cinder_relic_storage',
      kind: 'storage',
      socket: 'sock_cinder_relic_coffer',
      slots: 6,
      accepts: Object.freeze(['cinder_crown_shard', 'relic', 'seal_key', 'ancient_scroll']),
      at: staticVec3(sc(84), sc(22), sc(48)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '百层王座台',
  nameEn: 'Hundredth-Stratum Cinder Throne Dais',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'deepwell_centennial_throne_sanctums',
  variantId: 'p4s2_mech_centennial_throne_dais',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(sc(44) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.72,
    metalness: 0.42,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_ceremonial_lustration_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 1826,
    spillRimY: 0.825,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_ceremonial_lustration_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.5344,
          y: 0.825,
          z: -0.2844,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2475,
      }),
      Object.freeze({
        id: "west_ceremonial_lustration_canal_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.5344,
          y: 0.975,
          z: -3.5063,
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
  Object.freeze({
    id: "east_ceremonial_lustration_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 1825,
    spillRimY: 0.825,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_ceremonial_lustration_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.5907,
          y: 0.825,
          z: -0.2844,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2475,
      }),
      Object.freeze({
        id: "east_ceremonial_lustration_canal_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.5907,
          y: 0.975,
          z: -3.5063,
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
    id: "west_ceremonial_lustration_canal_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.5344,
      y: 1.075,
      z: -0.2844,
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
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Floor-100 Cinder Crown Sanctuary palette
  const C_OBSIDIAN_DARK = paint('ashlar', 0x242026);
  const C_OBSIDIAN_MID = paint('ashlar', 0x3a343d);
  const C_STONE_DARK = paint('ashlar', 0x4e4852);
  const C_STONE_MID = paint('ashlar', 0x6c656e);
  const C_STONE_LIGHT = paint('ashlar', 0x918b90);
  const C_MARBLE_CREAM = paint('plaster', 0xbab1a0);
  const C_SLATE_DOME = paint('tile', 0x323b47);
  const C_SLATE_RIB = paint('tile', 0x4a5766);
  const C_VERDIGRIS = paint('metal', 0x457568);
  const C_BRONZE_DARK = paint('metal', 0x634b28);
  const C_BRONZE_MID = paint('metal', 0x99753c);
  const C_BRONZE_GOLD = paint('metal', 0xd4a852);
  const C_IRON = paint('metal', 0x2b2e34);
  const C_CRIMSON_ROYAL = paint('silk', 0x8c2624);
  const C_EMBER_STONE = paint('plaster', 0x733224);
  const C_GOLD_GLAZE = paint('glaze', 0xb88635);

  const A = facadePlan.a; // 20
  const B = facadePlan.b; // 164
  const C = facadePlan.c; // 20
  const DW = facadePlan.d; // 159

  // 1. Solid Grounded 3-Tier Obsidian-Ashlar Ceremonial Plinth (`y = 0..FLOOR_Y`)
  g.box(sc(8), 0, sc(8), sc(136), 4, sc(134), C_OBSIDIAN_DARK);
  g.box(sc(12), 5, sc(12), sc(132), 8, sc(130), C_OBSIDIAN_MID);
  g.box(A - 1, 9, C - 1, B + 1, FLOOR_Y, DW + 1, C_STONE_DARK);
  g.box(A + 3, FLOOR_Y, C + 3, B - 3, FLOOR_Y, DW - 3, C_STONE_MID);

  // Ceremonial crimson-and-gold axial carpet & radial paving inlays on sanctum floor
  g.box(sc(58), FLOOR_Y, sc(64), sc(86), FLOOR_Y, DW - 3, C_CRIMSON_ROYAL);
  g.box(sc(60), FLOOR_Y, sc(64), sc(61), FLOOR_Y, DW - 3, C_BRONZE_GOLD);
  g.box(sc(83), FLOOR_Y, sc(64), sc(84), FLOOR_Y, DW - 3, C_BRONZE_GOLD);
  for (let zRaw = 72; zRaw <= 116; zRaw += 10) {
    const z = sc(zRaw);
    g.box(sc(66), FLOOR_Y, z, sc(78), FLOOR_Y, z + 4, C_MARBLE_CREAM);
    g.box(sc(70), FLOOR_Y, z + 1, sc(74), FLOOR_Y, z + 3, C_BRONZE_GOLD);
  }

  // 2. Dry-Carved Flanking Ceremonial Lustration Canals (`y = 6..13`, ZERO static water voxels)
  g.clearBox(sc(24), sc(5), sc(28), sc(31), FLOOR_Y, sc(112));
  g.clearBox(sc(113), sc(5), sc(28), sc(120), FLOOR_Y, sc(112));
  g.box(sc(32), FLOOR_Y, sc(27), sc(33), FLOOR_Y + 1, sc(113), C_BRONZE_MID);
  g.box(sc(111), FLOOR_Y, sc(27), sc(112), FLOOR_Y + 1, sc(113), C_BRONZE_MID);
  g.box(sc(23), FLOOR_Y, sc(27), sc(23) + 1, FLOOR_Y + 1, sc(113), C_OBSIDIAN_DARK);
  g.box(sc(121) - 1, FLOOR_Y, sc(27), sc(121), FLOOR_Y + 1, sc(113), C_OBSIDIAN_DARK);

  // 3. Grand Processional Stone Stairs facing +Z & Guardian Braziers
  for (let step = 0; step < 6; step += 1) {
    const syTop = Math.max(2, FLOOR_Y - step * 2);
    const z0 = DW + 2 + step * 3;
    const z1 = z0 + 2;
    g.box(sc(46), 0, z0, sc(98), syTop, z1, step % 2 === 0 ? C_STONE_LIGHT : C_STONE_MID);
    g.box(sc(62), syTop, z0, sc(82), syTop, z1, C_CRIMSON_ROYAL);
  }
  // Stair cheek pedestals + exterior guardian bronze braziers
  for (const gxRaw of [40, 104]) {
    const gx = sc(gxRaw);
    g.box(gx - 5, 0, DW + 2, gx + 5, FLOOR_Y + 5, DW + sc(14), C_OBSIDIAN_MID);
    g.box(gx - 6, FLOOR_Y + 5, DW + sc(9), gx + 6, FLOOR_Y + 8, DW + sc(15), C_MARBLE_CREAM);
    g.box(gx - 3, FLOOR_Y + 9, DW + sc(10), gx + 3, FLOOR_Y + 14, DW + sc(14), C_BRONZE_DARK);
    g.box(gx - 4, FLOOR_Y + 14, DW + sc(9), gx + 4, FLOOR_Y + 16, DW + sc(15), C_BRONZE_GOLD);
    g.box(gx - 2, FLOOR_Y + 15, DW + sc(11), gx + 2, FLOOR_Y + 18, DW + sc(13), 0xffaa44, 'emissive_glow');
  }

  // 4. Four-Face Fluted Megalithic Sanctuary Walls & Corner Buttress Piers (`y = FLOOR_Y..PLATE_Y`)
  const WT = 8;
  g.box(A, FLOOR_Y, C, A + WT, PLATE_Y, DW, C_OBSIDIAN_MID);
  g.box(B - WT, FLOOR_Y, C, B, PLATE_Y, DW, C_OBSIDIAN_MID);
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + WT, C_OBSIDIAN_MID);
  g.box(A, FLOOR_Y, DW - WT, B, PLATE_Y, DW, C_OBSIDIAN_MID);

  // Entablature cornice & gilded bronze frieze ring around all 4 facades
  g.box(A - 4, PLATE_Y - 5, C - 4, B + 4, PLATE_Y - 3, DW + 4, C_STONE_LIGHT);
  g.box(A - 3, PLATE_Y - 3, C - 3, B + 3, PLATE_Y, DW + 3, C_BRONZE_GOLD);
  g.box(A - 5, PLATE_Y, C - 5, B + 5, PLATE_Y + 3, DW + 5, C_OBSIDIAN_DARK);
  g.clearBox(A + WT + 1, FLOOR_Y + 1, C + WT + 1, B - WT - 1, PLATE_Y + 3, DW - WT - 1);

  // ArchitecturalRelief: Fluted exterior stepped buttress piers on all 4 facades
  const frontStamp = wallFrame(g, 'front', DW);
  const backStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const pzRaw of [24, 52, 88, 116]) {
    const pz = sc(pzRaw);
    steppedPier(leftStamp, { center: pz, base: FLOOR_Y, spring: PLATE_Y - 2, half: 3, stone: C_STONE_DARK, trim: C_OBSIDIAN_DARK });
    steppedPier(rightStamp, { center: pz, base: FLOOR_Y, spring: PLATE_Y - 2, half: 3, stone: C_STONE_DARK, trim: C_OBSIDIAN_DARK });
  }
  for (const pxRaw of [24, 46, 98, 120]) {
    const px = sc(pxRaw);
    steppedPier(backStamp, { center: px, base: FLOOR_Y, spring: PLATE_Y - 2, half: 3, stone: C_STONE_DARK, trim: C_OBSIDIAN_DARK });
    steppedPier(frontStamp, { center: px, base: FLOOR_Y, spring: PLATE_Y - 2, half: 3, stone: C_STONE_DARK, trim: C_OBSIDIAN_DARK });
  }

  // Carved bronze wall lustration spouts feeding the west & east dry-carved canals
  g.box(A + WT, sc(15), sc(46), A + WT + 5, sc(19), sc(50), C_BRONZE_DARK);
  g.box(A + WT + 4, sc(16), sc(47), A + WT + 8, sc(18), sc(49), C_BRONZE_GOLD);
  g.box(B - WT - 5, sc(15), sc(46), B - WT, sc(19), sc(50), C_BRONZE_DARK);
  g.box(B - WT - 8, sc(16), sc(47), B - WT - 4, sc(18), sc(49), C_BRONZE_GOLD);

  // 5. Front (+Z) Monumental Triumphal Sanctum Arch (`archRing`)
  const archX0 = sc(50);
  const archX1 = sc(93);
  const archSpring = sc(32); // 41
  g.clearBox(archX0, FLOOR_Y + 1, DW - WT - 2, archX1, archSpring, DW + 6);
  for (let y = archSpring + 1; y <= sc(52); y += 1) {
    const dy = y - archSpring;
    const hw = Math.round(28 * Math.sqrt(Math.max(0, 1 - (dy / 26) * (dy / 26))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - WT - 2, CX + hw - 1, y, DW + 6);
    }
  }
  archRing(frontStamp, {
    center: CX,
    spring: archSpring,
    radius: 27,
    thickness: 5,
    depth: 7,
    stone: C_MARBLE_CREAM,
    joint: C_OBSIDIAN_DARK,
    key: C_BRONZE_GOLD,
  });

  // Exterior & Interior Carved Arched Clerestory Windows (6 real glass panes)
  const glassRecords = [];
  const winY0 = sc(28);
  const winY1 = sc(44);
  for (const [wid, z0Raw, z1Raw] of [['win_west_north', 36, 46], ['win_west_south', 94, 104]]) {
    const z0 = sc(z0Raw);
    const z1 = sc(z1Raw);
    g.clearBox(A - 2, winY0, z0, A + WT + 1, winY1, z1);
    g.box(A - 2, winY0 - 2, z0 - 2, A + WT, winY0 - 1, z1 + 2, C_MARBLE_CREAM);
    g.box(A - 2, winY1 + 1, z0 - 2, A + WT, winY1 + 3, z1 + 2, C_BRONZE_GOLD);
    archRing(leftStamp, { center: Math.round((z0 + z1) * 0.5), spring: winY1 - 4, radius: 7, thickness: 2, depth: 3, stone: C_MARBLE_CREAM, joint: C_OBSIDIAN_DARK, key: C_BRONZE_GOLD });
    glassRecords.push({ id: wid, axis: 'x', x: A + 4, y: (winY0 + winY1 + 1) * 0.5, z: (z0 + z1 + 1) * 0.5, w: (z1 - z0 + 1) * VS, h: (winY1 - winY0 + 1) * VS });
  }
  for (const [wid, z0Raw, z1Raw] of [['win_east_north', 36, 46], ['win_east_south', 94, 104]]) {
    const z0 = sc(z0Raw);
    const z1 = sc(z1Raw);
    g.clearBox(B - WT - 1, winY0, z0, B + 2, winY1, z1);
    g.box(B - WT, winY0 - 2, z0 - 2, B + 2, winY0 - 1, z1 + 2, C_MARBLE_CREAM);
    g.box(B - WT, winY1 + 1, z0 - 2, B + 2, winY1 + 3, z1 + 2, C_BRONZE_GOLD);
    archRing(rightStamp, { center: Math.round((z0 + z1) * 0.5), spring: winY1 - 4, radius: 7, thickness: 2, depth: 3, stone: C_MARBLE_CREAM, joint: C_OBSIDIAN_DARK, key: C_BRONZE_GOLD });
    glassRecords.push({ id: wid, axis: 'x', x: B - 4, y: (winY0 + winY1 + 1) * 0.5, z: (z0 + z1 + 1) * 0.5, w: (z1 - z0 + 1) * VS, h: (winY1 - winY0 + 1) * VS });
  }
  for (const [wid, x0Raw, x1Raw] of [['win_rear_west', 30, 40], ['win_rear_east', 104, 114]]) {
    const x0 = sc(x0Raw);
    const x1 = sc(x1Raw);
    g.clearBox(x0, winY0, C - 2, x1, winY1, C + WT + 1);
    g.box(x0 - 2, winY0 - 2, C - 2, x1 + 2, winY0 - 1, C + WT, C_MARBLE_CREAM);
    g.box(x0 - 2, winY1 + 1, C - 2, x1 + 2, winY1 + 3, C + WT, C_BRONZE_GOLD);
    archRing(backStamp, { center: Math.round((x0 + x1) * 0.5), spring: winY1 - 4, radius: 7, thickness: 2, depth: 3, stone: C_MARBLE_CREAM, joint: C_OBSIDIAN_DARK, key: C_BRONZE_GOLD });
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: (winY0 + winY1 + 1) * 0.5, z: C + 4, w: (x1 - x0 + 1) * VS, h: (winY1 - winY0 + 1) * VS });
  }

  // 6. Central 3-Step Obsidian Dais, High-Back Cinder Throne & Recessed Rune Backlight Mandala
  const daisTop = sc(19); // 24
  g.box(sc(44), FLOOR_Y + 1, sc(32), sc(100), FLOOR_Y + 4, sc(76), C_OBSIDIAN_DARK);
  g.box(sc(48), FLOOR_Y + 5, sc(34), sc(96), FLOOR_Y + 8, sc(72), C_OBSIDIAN_MID);
  g.box(sc(52), FLOOR_Y + 9, sc(36), sc(92), daisTop, sc(68), C_STONE_DARK);
  g.box(sc(60), daisTop, sc(44), sc(84), daisTop, sc(68), C_CRIMSON_ROYAL);
  g.box(sc(52), daisTop, sc(67), sc(92), daisTop, sc(68), C_GOLD_GLAZE);
  g.box(sc(44), FLOOR_Y + 3, sc(75), sc(100), FLOOR_Y + 4, sc(76), C_EMBER_STONE);
  g.box(sc(48), FLOOR_Y + 7, sc(71), sc(96), FLOOR_Y + 8, sc(72), C_EMBER_STONE);
  g.box(A - 3, PLATE_Y - 6, C - 3, B + 3, PLATE_Y - 5, DW + 3, C_EMBER_STONE);
  g.clearBox(A + WT + 1, PLATE_Y - 6, C + WT + 1, B - WT - 1, PLATE_Y - 5, DW - WT - 1);

  // Rear Obsidian Reredos Screen + Glowing Rune Backlight (`emissive_rune`)
  g.box(sc(54), FLOOR_Y + 1, sc(23), sc(90), sc(56), sc(28), C_OBSIDIAN_DARK);
  g.box(sc(56), sc(22), sc(27), sc(88), sc(54), sc(29), C_BRONZE_DARK);
  g.box(sc(69), sc(32), sc(27), sc(74), sc(42), sc(29), 0x58dcff, 'emissive_rune');
  g.box(sc(60), sc(26), sc(28), sc(62), sc(46), sc(29), 0x58dcff, 'emissive_rune');
  g.box(sc(82), sc(26), sc(28), sc(84), sc(46), sc(29), 0x58dcff, 'emissive_rune');
  g.box(sc(70), sc(36), sc(28), sc(74), sc(40), sc(36), C_BRONZE_GOLD);

  // High-Back Obsidian & Gilded-Bronze Cinder Throne
  g.box(sc(63), daisTop + 1, sc(42), sc(81), sc(25), sc(52), C_OBSIDIAN_DARK);
  g.box(sc(65), sc(25), sc(44), sc(79), sc(26) + 1, sc(51), C_CRIMSON_ROYAL);
  g.box(sc(61), daisTop + 1, sc(42), sc(64), sc(31), sc(52), C_OBSIDIAN_MID);
  g.box(sc(61), sc(31), sc(42), sc(64), sc(32) + 1, sc(53), C_BRONZE_GOLD);
  g.box(sc(80), daisTop + 1, sc(42), sc(83), sc(31), sc(52), C_OBSIDIAN_MID);
  g.box(sc(80), sc(31), sc(42), sc(83), sc(32) + 1, sc(53), C_BRONZE_GOLD);
  g.box(sc(63), sc(26), sc(40), sc(81), sc(44), sc(43), C_OBSIDIAN_DARK);
  g.box(sc(66), sc(44), sc(40), sc(78), sc(48), sc(43), C_BRONZE_MID);
  g.box(sc(69), sc(48), sc(40), sc(75), sc(51), sc(43), C_BRONZE_GOLD);
  g.box(sc(70), sc(32), sc(42), sc(73), sc(38), sc(43), 0xff7733, 'emissive_glow');

  // Bronze Relic Coffer beside throne & Centennial Stele
  g.box(sc(83), daisTop + 1, sc(45), sc(89), sc(23), sc(51), C_BRONZE_DARK);
  g.box(sc(83), sc(23), sc(45), sc(89), sc(24) + 1, sc(51), C_BRONZE_GOLD);
  g.box(sc(69), FLOOR_Y + 1, sc(104), sc(75), FLOOR_Y + sc(9), sc(107), C_OBSIDIAN_MID);
  g.box(sc(70), FLOOR_Y + sc(3), sc(107), sc(74), FLOOR_Y + sc(7), sc(108), C_BRONZE_GOLD);

  // 7. Four Corner Altar Brazier Pylons
  const altarPylons = [
    [sc(39), sc(36)],
    [sc(105), sc(36)],
    [sc(39), sc(98)],
    [sc(105), sc(98)],
  ];
  for (const [px, pz] of altarPylons) {
    g.box(px - 5, FLOOR_Y + 1, pz - 5, px + 5, FLOOR_Y + 6, pz + 5, C_OBSIDIAN_DARK);
    g.box(px - 4, FLOOR_Y + 7, pz - 4, px + 4, FLOOR_Y + 20, pz + 4, C_OBSIDIAN_MID);
    g.box(px - 1, FLOOR_Y + 11, pz + 3, px + 1, FLOOR_Y + 17, pz + 4, 0x58dcff, 'emissive_rune');
    g.box(px - 5, FLOOR_Y + 20, pz - 5, px + 5, FLOOR_Y + 23, pz + 5, C_BRONZE_GOLD);
    g.box(px - 2, FLOOR_Y + 23, pz - 2, px + 2, FLOOR_Y + 27, pz + 2, 0xff8c33, 'emissive_glow');
  }

  // 8. Ribbed Slate-and-Verdigris Baldachin Dome & Imperial Crown Lantern
  const drumTop = sc(68); // 87
  g.box(A + 5, PLATE_Y + 3, C + 5, B - 5, drumTop, DW - 5, C_STONE_DARK);
  g.clearBox(A + 13, PLATE_Y + 3, C + 13, B - 13, drumTop, DW - 13);
  g.box(A + 4, drumTop - 3, C + 4, B - 4, drumTop, DW - 4, C_BRONZE_MID);
  g.clearBox(A + 13, drumTop - 3, C + 13, B - 13, drumTop, DW - 13);

  const domeTop = sc(93); // 119
  for (let y = drumTop; y <= domeTop; y += 1) {
    const t = (y - drumTop) / (domeTop - drumTop);
    const outerR = Math.max(15, Math.round(66 * Math.sqrt(Math.max(0.05, 1 - t * t * 0.92))));
    const innerR = Math.max(10, outerR - 6);
    const domeCol = y % 5 === 0 ? C_VERDIGRIS : (y % 5 === 2 ? C_SLATE_RIB : C_SLATE_DOME);

    g.box(CX - outerR, y, CZ - outerR, CX + outerR, y, CZ + outerR, domeCol);
    g.clearBox(CX - innerR, y, CZ - innerR, CX + innerR, y, CZ + innerR);

    // Projecting gilded-bronze meridian ribs on N/S/E/W axes
    g.box(CX - 3, y, CZ - outerR - 1, CX + 3, y, CZ - outerR + 1, C_BRONZE_GOLD);
    g.box(CX - 3, y, CZ + outerR - 1, CX + 3, y, CZ + outerR + 1, C_BRONZE_GOLD);
    g.box(CX - outerR - 1, y, CZ - 3, CX - outerR + 1, y, CZ + 3, C_BRONZE_GOLD);
    g.box(CX + outerR - 1, y, CZ - 3, CX + outerR + 1, y, CZ + 3, C_BRONZE_GOLD);
  }
  // Solid dome oculus ring & keystone anchor
  g.box(CX - 19, domeTop - 1, CZ - 19, CX + 19, domeTop + 3, CZ + 19, C_OBSIDIAN_MID);
  g.box(CX - 4, sc(82), sc(52), CX + 4, domeTop, sc(56), C_BRONZE_DARK);

  // Imperial Cinder Crown Lantern (`y = 122..145`) with physically anchored Crown Glow Core
  const lantBase = domeTop + 3; // 122
  g.box(CX - 14, lantBase, CZ - 14, CX + 14, lantBase + 3, CZ + 14, C_BRONZE_GOLD);
  for (const [lx, lz] of [[CX - 12, CZ - 12], [CX + 9, CZ - 12], [CX - 12, CZ + 9], [CX + 9, CZ + 9]]) {
    g.box(lx, lantBase + 3, lz, lx + 3, lantBase + 14, lz + 3, C_OBSIDIAN_DARK);
  }
  g.box(CX - 4, lantBase + 3, CZ - 4, CX + 4, lantBase + 5, CZ + 4, C_BRONZE_DARK);
  g.box(CX - 3, lantBase + 5, CZ - 3, CX + 2, lantBase + 12, CZ + 2, 0xffdb70, 'emissive_glow');
  g.box(CX - 13, lantBase + 14, CZ - 13, CX + 13, lantBase + 17, CZ + 13, C_VERDIGRIS);
  g.box(CX - 8, lantBase + 17, CZ - 8, CX + 8, lantBase + 20, CZ + 8, C_BRONZE_MID);
  g.box(CX - 3, lantBase + 20, CZ - 3, CX + 3, Math.min(H - 1, lantBase + 24), CZ + 3, C_BRONZE_GOLD);

  // Banner mounting bronze crossbars physically anchored to front & dais flank piers
  for (const bxRaw of [36, 108]) {
    const bx = sc(bxRaw);
    g.box(bx - 5, sc(48), DW, bx + 5, sc(49) + 1, DW + 4, C_BRONZE_GOLD);
  }
  for (const bxRaw of [46, 98]) {
    const bx = sc(bxRaw);
    g.box(bx - 4, sc(46), sc(36), bx + 4, sc(47) + 1, sc(42), C_BRONZE_GOLD);
    g.box(bx - 1, FLOOR_Y + 1, sc(36), bx + 1, sc(47) + 1, sc(38), C_OBSIDIAN_DARK);
  }

  ctx?.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 arched stained-amber sanctuary glass windows
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: rec.axis === 'x' ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    tint: 0xffb85c,
    opacity: 0.45,
  }));

  // 4 crimson-gold royal canopy standards
  const clothParts = [
    {
      id: 'standard_front_west',
      position: [wx(sc(36)), wy(sc(38)), wz(DW + 3.6)],
      size: [r3(sc(8) * VS), r3(sc(20) * VS)],
      rotation: [0, 0, 0],
      tint: 0x8c2624,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.2,
    },
    {
      id: 'standard_front_east',
      position: [wx(sc(108)), wy(sc(38)), wz(DW + 3.6)],
      size: [r3(sc(8) * VS), r3(sc(20) * VS)],
      rotation: [0, 0, 0],
      tint: 0x8c2624,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.7,
    },
    {
      id: 'canopy_dais_west',
      position: [wx(sc(46)), wy(sc(36.5)), wz(sc(41.5))],
      size: [r3(sc(6) * VS), r3(sc(19) * VS)],
      rotation: [0, 0, 0],
      tint: 0xc9963a,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.9,
    },
    {
      id: 'canopy_dais_east',
      position: [wx(sc(98)), wy(sc(36.5)), wz(sc(41.5))],
      size: [r3(sc(6) * VS), r3(sc(19) * VS)],
      rotation: [0, 0, 0],
      tint: 0xc9963a,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.4,
    },
  ];

  // Strict v2 waterLayout for the two dry-carved ceremonial lustration canals
  

  const resolvedKineticParts = [
    { ...kineticParts[0], pivot: [wx(CX), wy(sc(25)), wz(sc(34))] },
    { ...kineticParts[1], pivot: [wx(CX), wy(sc(29)), wz(sc(30))] },
    { ...kineticParts[2], pivot: [wx(CX), wy(sc(65)), wz(sc(54))] },
  ];

  const handle = finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.78,
      metalness: 0.24,
      groundOffsetY: 0,
      spec,
      facadePlan,
      interiorMeta,
      furnishingMeta,
      atomicSpec,
      glassPanes,
      clothParts,
      kineticParts: resolvedKineticParts,
    }
  );

  // Build 3 pivot-centered separable kinetic sub-meshes scaled to 0.0625m (`localMinY === 0`)
  // 1. Celestial Astrolabe Halo Ring behind throne (`34x34x5`)
  const astroGrid = new VoxelCraftGrid(34, 34, 5, { voxelSizeMeters: VS });
  const aMid = 16.5;
  for (let y = 0; y < 34; y += 1) {
    for (let x = 0; x < 34; x += 1) {
      const dist = Math.hypot(x - aMid, y - aMid);
      if (dist >= 12.2 && dist <= 16.0) {
        astroGrid.box(x, y, 1, x, y, 3, dist > 14.4 ? C_BRONZE_GOLD : C_BRONZE_DARK);
      } else if (dist >= 2.5 && dist <= 5.2) {
        astroGrid.box(x, y, 1, x, y, 3, C_BRONZE_MID);
      }
    }
  }
  astroGrid.box(16, 2, 1, 17, 31, 3, C_BRONZE_GOLD);
  astroGrid.box(2, 16, 1, 31, 17, 3, C_BRONZE_GOLD);
  astroGrid.box(16, 0, 1, 17, 2, 3, 0x58dcff, 'emissive_rune');
  astroGrid.box(16, 31, 1, 17, 33, 3, 0x58dcff, 'emissive_rune');
  astroGrid.box(0, 16, 1, 2, 17, 3, 0x58dcff, 'emissive_rune');
  astroGrid.box(31, 16, 1, 33, 17, 3, 0x58dcff, 'emissive_rune');

  const astrolabeNode = buildKineticSubNode(
    ASTROLABE_NODE,
    astroGrid,
    [wx(CX), wy(sc(25)), wz(sc(34))],
    lodLevel
  );

  // 2. Counter-rotating Ancient Mechanical Gear Disc (`24x24x5`)
  const gearGrid = new VoxelCraftGrid(24, 24, 5, { voxelSizeMeters: VS });
  const gMid = 11.5;
  for (let y = 0; y < 24; y += 1) {
    for (let x = 0; x < 24; x += 1) {
      const dist = Math.hypot(x - gMid, y - gMid);
      const angle = Math.atan2(y - gMid, x - gMid);
      const tooth = Math.cos(angle * 8) > 0.25 ? 2.0 : 0;
      if (dist >= 2.8 && dist <= 9.0 + tooth) {
        gearGrid.box(x, y, 1, x, y, 3, dist > 8.3 ? C_BRONZE_GOLD : C_IRON);
      }
    }
  }
  gearGrid.box(11, 4, 1, 12, 19, 3, C_BRONZE_MID);
  gearGrid.box(4, 11, 1, 19, 12, 3, C_BRONZE_MID);

  const gearNode = buildKineticSubNode(
    GEAR_DISC_NODE,
    gearGrid,
    [wx(CX), wy(sc(29)), wz(sc(30))],
    lodLevel
  );

  // 3. Suspended Imperial Dome Censer Orb (`14x24x14`)
  const orbGrid = new VoxelCraftGrid(14, 24, 14, { voxelSizeMeters: VS });
  orbGrid.box(6, 12, 6, 7, 23, 7, C_IRON);
  orbGrid.box(3, 3, 3, 10, 11, 10, C_BRONZE_DARK);
  orbGrid.box(2, 5, 2, 11, 8, 11, C_BRONZE_GOLD);
  orbGrid.box(4, 5, 4, 9, 9, 9, 0xffaa44, 'emissive_glow');
  orbGrid.box(6, 0, 6, 7, 2, 7, C_BRONZE_GOLD);

  const censerOrbNode = buildKineticSubNode(
    CENSER_ORB_NODE,
    orbGrid,
    [wx(CX), wy(sc(65)), wz(sc(54))],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    astrolabeNode,
    gearNode,
    censerOrbNode,
  ];

  return handle;
}

export const buildVisual = build;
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,9.25,10.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":4.25,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
