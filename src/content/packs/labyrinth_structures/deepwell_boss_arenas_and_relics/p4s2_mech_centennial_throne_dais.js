/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p4s2_mech_centennial_throne_dais.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c8_deepwell_boss_arenas_and_relics`:
 * `c8_dwb_mech_centennial_throne_dais` (百层王座台 / Hundredth-Stratum Cinder Throne Dais).
 *
 * Floor 100 deepwell boss sanctuary baldachin and centennial throne dais architecture:
 * - Solid grounded 3-tier obsidian-ashlar ceremonial plinth from y = 0 (`groundOffsetY = 0`)
 *   with grand processional stone stairs and guardian bronze braziers facing +Z.
 * - Flanking dry-carved ceremonial lustration canals along the west and east sanctum aisles
 *   fed by carved gilded-bronze wall spouts driven by strict v2 `waterLayout` (2 pools + 2 pour
 *   flows, zero static water voxels).
 * - Four-face fluted megalithic colonnade with stepped front triumphal arch (`archRing` via
 *   `wallFrame`), ribbed slate-and-verdigris baldachin dome, and open-arched imperial crown
 *   lantern housing a physically anchored glowing crown core (`emissive_glow` 4x6x4).
 * - Central 3-step black-stone dais bearing the high-back obsidian-and-bronze Cinder Throne,
 *   recessed rune backlight mandala (`emissive_rune` 6x10x2), and four corner altar brazier
 *   pylons with glowing ember cores (`emissive_glow` 4x4x4) and rune seals (`emissive_rune`).
 * - 6 arched clerestory glass windows (`glassPanes`), 4 crimson-gold royal canopy standards
 *   (`clothParts`), and 3 pivot-centered kinetic sub-meshes (`localMinY === 0`, zero
 *   double-offset): behind-throne celestial astrolabe ring (`rotate`), counter-rotating
 *   clockwork gear disc (`gear`), and suspended dome censer orb (`oscillate`).
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_centennial_throne_dais';

const VS = 0.08; // 12.5 voxels/m
const W = 144; // 11.52m
const H = 116; // 9.28m
const D = 148; // 11.84m

const CX = 72;
const CZ = 74;
const FLOOR_Y = 10;
const PLATE_Y = 58;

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
  a: 16,
  b: 128,
  c: 16,
  d: 124,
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
      boundsVoxels: Object.freeze({ x0: 22, x1: 122, y0: FLOOR_Y + 1, y1: 86, z0: 22, z1: 118 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_processional_throne_stairs',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 46, x1: 98, y0: 0, y1: FLOOR_Y, z0: 124, z1: 138 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'inner_dais_ceremonial_steps',
      fromFloor: 1,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 54, x1: 90, y0: FLOOR_Y, y1: 19, z0: 66, z1: 78 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_sanctum_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(44 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 50, x1: 93, y0: FLOOR_Y + 1, y1: 48, z0: 118, z1: 128 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_ceremonial_lustration_canal',
      kind: 'ceremonial_lustration_canal',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 24, y0: 5, z0: 28, x1: 31, y1: 10, z1: 112 }),
    }),
    Object.freeze({
      id: 'east_ceremonial_lustration_canal',
      kind: 'ceremonial_lustration_canal',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 113, y0: 5, z0: 28, x1: 120, y1: 10, z1: 112 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_astrolabe_ring_mechanism',
    role: 'control',
    label: '转动王座背后星象环与机关齿轮盘',
    approachLocal: Object.freeze({ position: staticPos(72, 19, 58) }),
    contactLocal: Object.freeze({ position: staticPos(72, 36, 34) }),
    exitLocal: Object.freeze({ position: staticPos(72, 19, 64) }),
  }),
  Object.freeze({
    id: 'sock_twin_brazier_pylons',
    role: 'light',
    label: '震碎或调谐四角祭坛火盆柱芯',
    approachLocal: Object.freeze({ position: staticPos(46, FLOOR_Y, 96) }),
    contactLocal: Object.freeze({ position: staticPos(39, 26, 98) }),
    exitLocal: Object.freeze({ position: staticPos(50, FLOOR_Y, 102) }),
  }),
  Object.freeze({
    id: 'sock_throne_rune_backlight',
    role: 'clue',
    label: '洞察王座余烬符文背光阵列',
    approachLocal: Object.freeze({ position: staticPos(72, 19, 60) }),
    contactLocal: Object.freeze({ position: staticPos(72, 36, 37) }),
    exitLocal: Object.freeze({ position: staticPos(72, 19, 66) }),
  }),
  Object.freeze({
    id: 'sock_centennial_stele_inscription',
    role: 'text',
    label: '研读百层古王冠冕铭文石碑',
    approachLocal: Object.freeze({ position: staticPos(72, FLOOR_Y, 114) }),
    contactLocal: Object.freeze({ position: staticPos(72, 18, 106) }),
    exitLocal: Object.freeze({ position: staticPos(72, FLOOR_Y, 120) }),
  }),
  Object.freeze({
    id: 'sock_lustration_canal_water',
    role: 'water',
    label: '检视圣殿西侧仪典净水环渠',
    approachLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 48) }),
    contactLocal: Object.freeze({ position: staticPos(27, 16, 48) }),
    exitLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 48) }),
  }),
  Object.freeze({
    id: 'sock_clockwork_gear_clutch',
    role: 'control',
    label: '拨动王座后壁齿轮离合棘轮',
    approachLocal: Object.freeze({ position: staticPos(62, 19, 54) }),
    contactLocal: Object.freeze({ position: staticPos(72, 38, 31) }),
    exitLocal: Object.freeze({ position: staticPos(60, 19, 62) }),
  }),
  Object.freeze({
    id: 'sock_cinder_relic_coffer',
    role: 'storage',
    label: '开启王座基阶青铜遗物石匣',
    approachLocal: Object.freeze({ position: staticPos(88, 19, 58) }),
    contactLocal: Object.freeze({ position: staticPos(84, 22, 48) }),
    exitLocal: Object.freeze({ position: staticPos(92, FLOOR_Y, 64) }),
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
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 1.0,
    speed: 0.42,
    phase: 0.0,
    pivot: staticVec3(72, 38, 34),
  }),
  Object.freeze({
    id: GEAR_DISC_NODE,
    node: GEAR_DISC_NODE,
    label: '王座后壁机关齿轮盘',
    mode: 'gear',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 1.0,
    speed: -0.68,
    phase: 0.35,
    pivot: staticVec3(72, 38, 30),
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
    pivot: staticVec3(72, 82, 54),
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
      at: staticVec3(72, 38, 34),
    }),
    Object.freeze({
      id: 'port_clockwork_gear_control',
      kind: 'control',
      socket: 'sock_clockwork_gear_clutch',
      node: GEAR_DISC_NODE,
      at: staticVec3(72, 38, 30),
    }),
    Object.freeze({
      id: 'port_twin_brazier_light',
      kind: 'light',
      socket: 'sock_twin_brazier_pylons',
      at: staticVec3(39, 26, 98),
    }),
    Object.freeze({
      id: 'port_throne_rune_clue',
      kind: 'clue',
      socket: 'sock_throne_rune_backlight',
      at: staticVec3(72, 36, 37),
    }),
    Object.freeze({
      id: 'port_centennial_stele_text',
      kind: 'text',
      socket: 'sock_centennial_stele_inscription',
      at: staticVec3(72, 18, 106),
    }),
    Object.freeze({
      id: 'port_lustration_canal_water',
      kind: 'water',
      socket: 'sock_lustration_canal_water',
      at: staticVec3(27, 16, 48),
    }),
    Object.freeze({
      id: 'port_cinder_relic_storage',
      kind: 'storage',
      socket: 'sock_cinder_relic_coffer',
      slots: 6,
      accepts: Object.freeze(['cinder_crown_shard', 'relic', 'seal_key', 'ancient_scroll']),
      at: staticVec3(84, 22, 48),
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
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(44 * VS),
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Floor-100 Cinder Crown Sanctuary palette (15 distinct surfaces)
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

  const A = facadePlan.a; // 16
  const B = facadePlan.b; // 128
  const C = facadePlan.c; // 16
  const DW = facadePlan.d; // 124

  // 1. Solid Grounded 3-Tier Obsidian-Ashlar Ceremonial Plinth (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(8, 0, 8, 136, 3, 134, C_OBSIDIAN_DARK);
  g.box(12, 4, 12, 132, 6, 130, C_OBSIDIAN_MID);
  g.box(A - 1, 7, C - 1, B + 1, FLOOR_Y, DW + 1, C_STONE_DARK);
  g.box(A + 2, FLOOR_Y, C + 2, B - 2, FLOOR_Y, DW - 2, C_STONE_MID);

  // Ceremonial crimson-and-gold axial carpet & radial paving inlays on sanctum floor
  g.box(58, FLOOR_Y, 64, 86, FLOOR_Y, DW - 2, C_CRIMSON_ROYAL);
  g.box(60, FLOOR_Y, 64, 61, FLOOR_Y, DW - 2, C_BRONZE_GOLD);
  g.box(83, FLOOR_Y, 64, 84, FLOOR_Y, DW - 2, C_BRONZE_GOLD);
  for (let z = 72; z <= 116; z += 10) {
    g.box(66, FLOOR_Y, z, 78, FLOOR_Y, z + 3, C_MARBLE_CREAM);
    g.box(70, FLOOR_Y, z + 1, 74, FLOOR_Y, z + 2, C_BRONZE_GOLD);
  }

  // 2. Dry-Carved Flanking Ceremonial Lustration Canals (`y = 5..10`, ZERO static water voxels)
  g.clearBox(24, 5, 28, 31, FLOOR_Y, 112);
  g.clearBox(113, 5, 28, 120, FLOOR_Y, 112);
  g.box(32, FLOOR_Y, 27, 33, FLOOR_Y + 1, 113, C_BRONZE_MID);
  g.box(111, FLOOR_Y, 27, 112, FLOOR_Y + 1, 113, C_BRONZE_MID);
  g.box(23, FLOOR_Y, 27, 23, FLOOR_Y + 1, 113, C_OBSIDIAN_DARK);
  g.box(121, FLOOR_Y, 27, 121, FLOOR_Y + 1, 113, C_OBSIDIAN_DARK);

  // 3. Grand Processional Stone Stairs facing +Z (`x = 46..98, z = 124..138`) & Guardian Braziers
  for (let step = 0; step < 5; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const z0 = DW + 2 + step * 3;
    const z1 = z0 + 2;
    g.box(46, 0, z0, 98, Math.max(2, syTop), z1, step % 2 === 0 ? C_STONE_LIGHT : C_STONE_MID);
    g.box(62, Math.max(2, syTop), z0, 82, Math.max(2, syTop), z1, C_CRIMSON_ROYAL);
  }
  // Stair cheek pedestals + exterior guardian bronze braziers (`emissive_glow` 3x3x3)
  for (const gx of [40, 104]) {
    g.box(gx - 4, 0, DW + 2, gx + 4, FLOOR_Y + 4, DW + 14, C_OBSIDIAN_MID);
    g.box(gx - 5, FLOOR_Y + 4, DW + 9, gx + 5, FLOOR_Y + 6, DW + 15, C_MARBLE_CREAM);
    g.box(gx - 2, FLOOR_Y + 7, DW + 10, gx + 2, FLOOR_Y + 11, DW + 14, C_BRONZE_DARK);
    g.box(gx - 3, FLOOR_Y + 11, DW + 9, gx + 3, FLOOR_Y + 13, DW + 15, C_BRONZE_GOLD);
    g.box(gx - 1, FLOOR_Y + 12, DW + 11, gx + 1, FLOOR_Y + 14, DW + 13, 0xffaa44, 'emissive_glow');
  }

  // 4. Four-Face Fluted Megalithic Sanctuary Walls & Corner Buttress Piers (`y = FLOOR_Y..PLATE_Y`)
  g.box(A, FLOOR_Y, C, A + 6, PLATE_Y, DW, C_OBSIDIAN_MID);
  g.box(B - 6, FLOOR_Y, C, B, PLATE_Y, DW, C_OBSIDIAN_MID);
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + 6, C_OBSIDIAN_MID);
  g.box(A, FLOOR_Y, DW - 6, B, PLATE_Y, DW, C_OBSIDIAN_MID);

  // Entablature cornice & gilded bronze frieze ring around all 4 facades (`y = PLATE_Y-4..PLATE_Y+2`)
  g.box(A - 3, PLATE_Y - 4, C - 3, B + 3, PLATE_Y - 2, DW + 3, C_STONE_LIGHT);
  g.box(A - 2, PLATE_Y - 2, C - 2, B + 2, PLATE_Y, DW + 2, C_BRONZE_GOLD);
  g.box(A - 4, PLATE_Y, C - 4, B + 4, PLATE_Y + 2, DW + 4, C_OBSIDIAN_DARK);
  // Keep sanctuary interior hollow up to PLATE_Y + 2
  g.clearBox(A + 7, FLOOR_Y + 1, C + 7, B - 7, PLATE_Y + 2, DW - 7);

  // Fluted exterior pilasters & stepped buttresses on all 4 facades
  for (const pz of [24, 52, 88, 116]) {
    g.box(A - 4, FLOOR_Y, pz - 3, A, PLATE_Y, pz + 3, C_STONE_DARK);
    g.box(A - 5, FLOOR_Y, pz - 2, A - 3, 30, pz + 2, C_OBSIDIAN_DARK);
    g.box(B, FLOOR_Y, pz - 3, B + 4, PLATE_Y, pz + 3, C_STONE_DARK);
    g.box(B + 3, FLOOR_Y, pz - 2, B + 5, 30, pz + 2, C_OBSIDIAN_DARK);
  }
  for (const px of [24, 46, 98, 120]) {
    g.box(px - 3, FLOOR_Y, C - 4, px + 3, PLATE_Y, C, C_STONE_DARK);
    g.box(px - 3, FLOOR_Y, DW, px + 3, PLATE_Y, DW + 4, C_STONE_DARK);
  }

  // Carved bronze wall lustration spouts feeding the west & east dry-carved canals (`z = 48`)
  g.box(A + 6, 15, 46, A + 10, 19, 50, C_BRONZE_DARK);
  g.box(A + 9, 16, 47, A + 12, 18, 49, C_BRONZE_GOLD);
  g.box(B - 10, 15, 46, B - 6, 19, 50, C_BRONZE_DARK);
  g.box(B - 12, 16, 47, B - 9, 18, 49, C_BRONZE_GOLD);

  // 5. Front (+Z) Monumental Triumphal Sanctum Arch (`x = 50..93, y = 11..48`)
  g.clearBox(50, FLOOR_Y + 1, DW - 8, 93, 32, DW + 4);
  for (let y = 33; y <= 52; y += 1) {
    const dy = y - 32;
    const hw = Math.round(22 * Math.sqrt(Math.max(0, 1 - (dy / 20) * (dy / 20))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 8, CX + hw - 1, y, DW + 4);
    }
  }
  const frontStamp = wallFrame(g, 'front', DW);
  archRing(frontStamp, {
    center: CX,
    spring: 32,
    radius: 21,
    thickness: 4,
    depth: 6,
    stone: C_MARBLE_CREAM,
    joint: C_OBSIDIAN_DARK,
    key: C_BRONZE_GOLD,
  });

  // Exterior & Interior Carved Arched Windows (6 real glass panes)
  const glassRecords = [];
  // West & East twin sanctuary clerestory windows (`z = 36..46` & `z = 94..104`, `y = 28..44`)
  for (const [wid, z0, z1] of [['win_west_north', 36, 46], ['win_west_south', 94, 104]]) {
    g.clearBox(A - 1, 28, z0, A + 7, 44, z1);
    g.box(A - 1, 26, z0 - 1, A + 6, 27, z1 + 1, C_MARBLE_CREAM);
    g.box(A - 1, 45, z0 - 1, A + 6, 46, z1 + 1, C_BRONZE_GOLD);
    glassRecords.push({ id: wid, axis: 'x', x: A + 3, y: 36.5, z: (z0 + z1 + 1) * 0.5, w: 11 * VS, h: 17 * VS });
  }
  for (const [wid, z0, z1] of [['win_east_north', 36, 46], ['win_east_south', 94, 104]]) {
    g.clearBox(B - 7, 28, z0, B + 1, 44, z1);
    g.box(B - 6, 26, z0 - 1, B + 1, 27, z1 + 1, C_MARBLE_CREAM);
    g.box(B - 6, 45, z0 - 1, B + 1, 46, z1 + 1, C_BRONZE_GOLD);
    glassRecords.push({ id: wid, axis: 'x', x: B - 3, y: 36.5, z: (z0 + z1 + 1) * 0.5, w: 11 * VS, h: 17 * VS });
  }
  // Rear flanking sanctuary stained-ember lancet windows (`x = 30..40` & `x = 104..114`, `y = 28..44`)
  for (const [wid, x0, x1] of [['win_rear_west', 30, 40], ['win_rear_east', 104, 114]]) {
    g.clearBox(x0, 28, C - 1, x1, 44, C + 7);
    g.box(x0 - 1, 26, C - 1, x1 + 1, 27, C + 6, C_MARBLE_CREAM);
    g.box(x0 - 1, 45, C - 1, x1 + 1, 46, C + 6, C_BRONZE_GOLD);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 36.5, z: C + 3, w: 11 * VS, h: 17 * VS });
  }

  // 6. Central 3-Step Obsidian Dais, High-Back Cinder Throne & Recessed Rune Backlight Mandala
  // 3-step ceremonial black-stone dais (`y = 11..19`)
  g.box(44, FLOOR_Y + 1, 32, 100, FLOOR_Y + 3, 76, C_OBSIDIAN_DARK);
  g.box(48, FLOOR_Y + 4, 34, 96, FLOOR_Y + 6, 72, C_OBSIDIAN_MID);
  g.box(52, FLOOR_Y + 7, 36, 92, FLOOR_Y + 9, 68, C_STONE_DARK);
  // Gilded bronze dais trim & crimson dais carpet
  g.box(60, FLOOR_Y + 9, 44, 84, FLOOR_Y + 9, 68, C_CRIMSON_ROYAL);
  g.box(52, FLOOR_Y + 9, 67, 92, FLOOR_Y + 9, 68, C_BRONZE_GOLD);

  // Rear Obsidian Reredos Screen (`x = 56..88, y = 20..56, z = 24..28`) + Glowing Rune Backlight (`emissive_rune`)
  g.box(54, FLOOR_Y + 1, 23, 90, 56, 28, C_OBSIDIAN_DARK);
  g.box(56, 22, 27, 88, 54, 29, C_BRONZE_DARK);
  // Recessed glowing rune backlight mandala (`emissive_rune` 6x10x2 + twin rune pillars)
  g.box(69, 32, 27, 74, 42, 29, 0x58dcff, 'emissive_rune');
  g.box(60, 26, 28, 62, 46, 29, 0x58dcff, 'emissive_rune');
  g.box(82, 26, 28, 84, 46, 29, 0x58dcff, 'emissive_rune');
  // Central bronze axle boss projecting from reredos to carry clockwork gear disc & astrolabe ring
  g.box(70, 36, 28, 74, 40, 36, C_BRONZE_GOLD);

  // High-Back Obsidian & Gilded-Bronze Cinder Throne (`x = 62..82, z = 40..52, y = 20..50`)
  g.box(63, 20, 42, 81, 25, 52, C_OBSIDIAN_DARK);
  g.box(65, 25, 44, 79, 26, 51, C_CRIMSON_ROYAL);
  // Fluted armrests & bronze finials
  g.box(61, 20, 42, 64, 31, 52, C_OBSIDIAN_MID);
  g.box(61, 31, 42, 64, 32, 53, C_BRONZE_GOLD);
  g.box(80, 20, 42, 83, 31, 52, C_OBSIDIAN_MID);
  g.box(80, 31, 42, 83, 32, 53, C_BRONZE_GOLD);
  // Towering stepped throne backrest & cinder crown crest (`y = 26..50`)
  g.box(63, 26, 40, 81, 44, 43, C_OBSIDIAN_DARK);
  g.box(66, 44, 40, 78, 48, 43, C_BRONZE_MID);
  g.box(69, 48, 40, 75, 51, 43, C_BRONZE_GOLD);
  // Throne backrest glowing cinder rune inlay (`emissive_glow` 4x6x2 flush into obsidian backrest)
  g.box(70, 32, 42, 73, 38, 43, 0xff7733, 'emissive_glow');

  // Bronze Relic Coffer beside throne (`x = 82..88, z = 45..51, y = 20..24`) & Centennial Stele (`z = 104..108`)
  g.box(83, 20, 45, 89, 23, 51, C_BRONZE_DARK);
  g.box(83, 23, 45, 89, 24, 51, C_BRONZE_GOLD);
  g.box(69, FLOOR_Y + 1, 104, 75, FLOOR_Y + 9, 107, C_OBSIDIAN_MID);
  g.box(70, FLOOR_Y + 3, 107, 74, FLOOR_Y + 7, 108, C_BRONZE_GOLD);

  // 7. Four Corner Altar Brazier Pylons (lore: shatter twin brazier pylons to break fire mantle)
  const altarPylons = [
    [39, 36],
    [105, 36],
    [39, 98],
    [105, 98],
  ];
  for (const [px, pz] of altarPylons) {
    g.box(px - 4, FLOOR_Y + 1, pz - 4, px + 4, FLOOR_Y + 5, pz + 4, C_OBSIDIAN_DARK);
    g.box(px - 3, FLOOR_Y + 6, pz - 3, px + 3, FLOOR_Y + 16, pz + 3, C_OBSIDIAN_MID);
    // Glowing rune seal recessed into pylon shaft (`emissive_rune` 2x4x2)
    g.box(px - 1, FLOOR_Y + 9, pz + 2, px + 1, FLOOR_Y + 13, pz + 3, 0x58dcff, 'emissive_rune');
    // Bronze brazier bowl & 4x4x4 glowing ember core (`emissive_glow`)
    g.box(px - 4, FLOOR_Y + 16, pz - 4, px + 4, FLOOR_Y + 18, pz + 4, C_BRONZE_GOLD);
    g.box(px - 2, FLOOR_Y + 18, pz - 2, px + 1, FLOOR_Y + 21, pz + 1, 0xff8c33, 'emissive_glow');
  }

  // 8. Ribbed Slate-and-Verdigris Baldachin Dome (`y = 58..94`) & Imperial Crown Lantern (`y = 92..112`)
  // Drum base (`y = 58..68`)
  g.box(A + 4, PLATE_Y + 2, C + 4, B - 4, 68, DW - 4, C_STONE_DARK);
  g.clearBox(A + 10, PLATE_Y + 2, C + 10, B - 10, 68, DW - 10);
  g.box(A + 3, 66, C + 3, B - 3, 68, DW - 3, C_BRONZE_MID);
  g.clearBox(A + 10, 66, C + 10, B - 10, 68, DW - 10);

  // Stepped Ribbed Baldachin Dome (`y = 68..93`)
  for (let y = 68; y <= 93; y += 1) {
    const t = (y - 68) / (93 - 68);
    const outerR = Math.max(12, Math.round(52 * Math.sqrt(Math.max(0.05, 1 - t * t * 0.92))));
    const innerR = Math.max(8, outerR - 5);
    const domeCol = y % 4 === 0 ? C_VERDIGRIS : C_SLATE_DOME;

    // Octagonal-profile dome shell bands
    g.box(CX - outerR, y, CZ - outerR, CX + outerR, y, CZ + outerR, domeCol);
    g.clearBox(CX - innerR, y, CZ - innerR, CX + innerR, y, CZ + innerR);

    // Projecting gilded-bronze meridian ribs on N/S/E/W axes
    g.box(CX - 2, y, CZ - outerR - 1, CX + 2, y, CZ - outerR + 1, C_BRONZE_GOLD);
    g.box(CX - 2, y, CZ + outerR - 1, CX + 2, y, CZ + outerR + 1, C_BRONZE_GOLD);
    g.box(CX - outerR - 1, y, CZ - 2, CX - outerR + 1, y, CZ + 2, C_BRONZE_GOLD);
    g.box(CX + outerR - 1, y, CZ - 2, CX + outerR + 1, y, CZ + 2, C_BRONZE_GOLD);
  }
  // Solid dome oculus ring & keystone anchor (`y = 92..95`)
  g.box(CX - 15, 92, CZ - 15, CX + 15, 95, CZ + 15, C_OBSIDIAN_MID);
  // Central interior keystone boss extending down to `y = 82` to anchor dome censer orb
  g.box(CX - 3, 82, 52, CX + 3, 93, 56, C_BRONZE_DARK);

  // Imperial Cinder Crown Lantern (`y = 95..112`) with physically anchored 4x6x4 Crown Glow Core
  g.box(CX - 11, 95, CZ - 11, CX + 11, 97, CZ + 11, C_BRONZE_GOLD);
  // 4 corner lantern piers
  for (const [lx, lz] of [[CX - 9, CZ - 9], [CX + 7, CZ - 9], [CX - 9, CZ + 7], [CX + 7, CZ + 7]]) {
    g.box(lx, 97, lz, lx + 2, 106, lz + 2, C_OBSIDIAN_DARK);
  }
  // Pedestal + 4x6x4 glowing golden Crown Core (`emissive_glow`) solidly seated on lantern floor
  g.box(CX - 3, 97, CZ - 3, CX + 3, 99, CZ + 3, C_BRONZE_DARK);
  g.box(CX - 2, 99, CZ - 2, CX + 1, 104, CZ + 1, 0xffdb70, 'emissive_glow');
  // Crown lantern finial spire (`y = 106..113`)
  g.box(CX - 10, 106, CZ - 10, CX + 10, 108, CZ + 10, C_VERDIGRIS);
  g.box(CX - 6, 108, CZ - 6, CX + 6, 110, CZ + 6, C_BRONZE_MID);
  g.box(CX - 2, 110, CZ - 2, CX + 2, 113, CZ + 2, C_BRONZE_GOLD);

  // Banner mounting bronze crossbars physically anchored to front & dais flank piers
  for (const bx of [36, 108]) {
    g.box(bx - 4, 48, DW, bx + 4, 49, DW + 3, C_BRONZE_GOLD);
  }
  for (const bx of [46, 98]) {
    g.box(bx - 3, 46, 36, bx + 3, 47, 42, C_BRONZE_GOLD);
    g.box(bx - 1, FLOOR_Y + 1, 36, bx + 1, 47, 38, C_OBSIDIAN_DARK);
  }

  // Required inspection hook before meshing
  ctx?.inspectGrid?.(g, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 arched stained-amber sanctuary glass windows (2-tuple positive size)
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: rec.axis === 'x' ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    tint: 0xffb85c,
    opacity: 0.45,
  }));

  // 4 crimson-gold royal canopy standards (clothParts with tint, pin: 'top', amplitude, phase)
  const clothParts = [
    {
      id: 'standard_front_west',
      position: [wx(36), wy(38), wz(DW + 2.8)],
      size: [r3(8 * VS), r3(20 * VS)],
      rotation: [0, 0, 0],
      tint: 0x8c2624,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.2,
    },
    {
      id: 'standard_front_east',
      position: [wx(108), wy(38), wz(DW + 2.8)],
      size: [r3(8 * VS), r3(20 * VS)],
      rotation: [0, 0, 0],
      tint: 0x8c2624,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.7,
    },
    {
      id: 'canopy_dais_west',
      position: [wx(46), wy(36.5), wz(41.5)],
      size: [r3(6 * VS), r3(19 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc9963a,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.9,
    },
    {
      id: 'canopy_dais_east',
      position: [wx(98), wy(36.5), wz(41.5)],
      size: [r3(6 * VS), r3(19 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc9963a,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.4,
    },
  ];

  // Strict v2 waterLayout for the two dry-carved ceremonial lustration canals
  const waterLayout = {
    version: 2,
    pools: [
      {
        id: 'west_ceremonial_lustration_canal',
        outlineXZ: [
          [wx(24), wz(28)],
          [wx(31.9), wz(28)],
          [wx(31.9), wz(112.9)],
          [wx(24), wz(112.9)],
        ],
        bottomY: wy(5.2),
        levelY: wy(9.0),
        rimY: wy(10.2),
        waveM: 0.012,
      },
      {
        id: 'east_ceremonial_lustration_canal',
        outlineXZ: [
          [wx(113), wz(28)],
          [wx(120.9), wz(28)],
          [wx(120.9), wz(112.9)],
          [wx(113), wz(112.9)],
        ],
        bottomY: wy(5.2),
        levelY: wy(9.0),
        rimY: wy(10.2),
        waveM: 0.012,
      },
    ],
    flows: [
      {
        id: 'west_sanctum_lustration_spout',
        kind: 'pour',
        source: [wx(28), wy(16.8), wz(48)],
        receiver: 'west_ceremonial_lustration_canal',
        landingXZ: [wx(28.5), wz(48)],
        widthM: r3(1.6 * VS),
      },
      {
        id: 'east_sanctum_lustration_spout',
        kind: 'pour',
        source: [wx(116), wy(16.8), wz(48)],
        receiver: 'east_ceremonial_lustration_canal',
        landingXZ: [wx(115.5), wz(48)],
        widthM: r3(1.6 * VS),
      },
    ],
  };

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(25), wz(34)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(29), wz(30)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(CX), wy(65), wz(54)],
    },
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
      waterLayout,
      kineticParts: resolvedKineticParts,
    }
  );

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, zero double-offset)
  // 1. Celestial Astrolabe Halo Ring behind throne (`26x26x4`)
  const astroGrid = new VoxelCraftGrid(26, 26, 4, { voxelSizeMeters: VS });
  const aMid = 12.5;
  for (let y = 0; y < 26; y += 1) {
    for (let x = 0; x < 26; x += 1) {
      const dist = Math.hypot(x - aMid, y - aMid);
      if (dist >= 9.5 && dist <= 12.4) {
        astroGrid.box(x, y, 1, x, y, 2, dist > 11.2 ? C_BRONZE_GOLD : C_BRONZE_DARK);
      } else if (dist >= 2.0 && dist <= 4.0) {
        astroGrid.box(x, y, 1, x, y, 2, C_BRONZE_MID);
      }
    }
  }
  // 4 cardinal spokes & rune star nodes on the astrolabe ring
  astroGrid.box(12, 2, 1, 13, 23, 2, C_BRONZE_GOLD);
  astroGrid.box(2, 12, 1, 23, 13, 2, C_BRONZE_GOLD);
  astroGrid.box(12, 0, 1, 13, 1, 2, 0x58dcff, 'emissive_rune');
  astroGrid.box(12, 24, 1, 13, 25, 2, 0x58dcff, 'emissive_rune');
  astroGrid.box(0, 12, 1, 1, 13, 2, 0x58dcff, 'emissive_rune');
  astroGrid.box(24, 12, 1, 25, 13, 2, 0x58dcff, 'emissive_rune');

  const astrolabeNode = buildKineticSubNode(
    ASTROLABE_NODE,
    astroGrid,
    [wx(CX), wy(25), wz(34)],
    lodLevel
  );

  // 2. Counter-rotating Ancient Mechanical Gear Disc (`18x18x4`)
  const gearGrid = new VoxelCraftGrid(18, 18, 4, { voxelSizeMeters: VS });
  const gMid = 8.5;
  for (let y = 0; y < 18; y += 1) {
    for (let x = 0; x < 18; x += 1) {
      const dist = Math.hypot(x - gMid, y - gMid);
      const angle = Math.atan2(y - gMid, x - gMid);
      const tooth = Math.cos(angle * 8) > 0.25 ? 1.5 : 0;
      if (dist >= 2.2 && dist <= 7.0 + tooth) {
        gearGrid.box(x, y, 1, x, y, 2, dist > 6.5 ? C_BRONZE_GOLD : C_IRON);
      }
    }
  }
  gearGrid.box(8, 3, 1, 9, 14, 2, C_BRONZE_MID);
  gearGrid.box(3, 8, 1, 14, 9, 2, C_BRONZE_MID);

  const gearNode = buildKineticSubNode(
    GEAR_DISC_NODE,
    gearGrid,
    [wx(CX), wy(29), wz(30)],
    lodLevel
  );

  // 3. Suspended Imperial Dome Censer Orb (`10x18x10`)
  const orbGrid = new VoxelCraftGrid(10, 18, 10, { voxelSizeMeters: VS });
  orbGrid.box(4, 9, 4, 5, 17, 5, C_IRON);
  orbGrid.box(2, 2, 2, 7, 8, 7, C_BRONZE_DARK);
  orbGrid.box(1, 4, 1, 8, 6, 8, C_BRONZE_GOLD);
  orbGrid.box(3, 4, 3, 6, 7, 6, 0xffaa44, 'emissive_glow');
  orbGrid.box(4, 0, 4, 5, 1, 5, C_BRONZE_GOLD);

  const censerOrbNode = buildKineticSubNode(
    CENSER_ORB_NODE,
    orbGrid,
    [wx(CX), wy(65), wz(54)],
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
