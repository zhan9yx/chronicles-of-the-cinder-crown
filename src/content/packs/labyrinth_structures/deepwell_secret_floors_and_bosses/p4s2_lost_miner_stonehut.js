/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_lost_miner_stonehut.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_enc_lost_miner_stonehut` (失落矿工石屋 / Lost Delver Masonry Shelter Hut).
 * Variant B High-Resolution In-Place Craft Upgrade (VS = 0.0625m, S = 1.28)
 *
 * Deepwell side-adit lost-miner dry-masonry refuge architecture:
 * - Solid grounded rubble-stone plinth from y = 0 (`groundOffsetY = 0`) with front (+Z) rock
 *   approach steps and a carved subterranean wayfinder rune milestone (`emissive_rune`).
 * - Forecourt dry-carved rough-stone ore-washing and seepage cistern trough
 *   (`forecourt_ore_wash_cistern`) fed by a rusted iron adit-seepage launder spout driven by
 *   strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Thick dry-stacked rubble walls reinforced by salvaged mine-shaft oak stepped pilasters
 *   (`steppedPier`), stepped stone cornice corbels, corner quoins and iron straps, arched stone
 *   portal and window crowns (`archRing` via `wallFrame`), 6 iron-barred real glass windows
 *   (`glassPanes`), and patched slate-and-plank pitched roof with overlapping shingle courses,
 *   rafter tails, and 4 physically anchored miner storm lanterns (`emissive_glow`).
 * - Walkable interior (`lost_miner_stonehut_room`) featuring a NW fieldstone coal stove and
 *   hearth (`emissive_glow` coal embers + iron chimney stack), stacked dry firewood, timber
 *   bunk, ore-assay workbench with copper/quartz samples and delver journal, iron-bound tool
 *   chest, and exposed timber ceiling joists.
 * - 4 mine-safety marker pennants and worn canvas draft-curtains (`clothParts`), and 3 pivot-
 *   centered kinetic sub-meshes (`localMinY === 0`, zero double-offset): hanging ore-pulley
 *   bucket, ridge pickaxe draft vane, and swaying miner refuge signboard.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_lost_miner_stonehut';

const VS = 0.0625; // 16 voxels/m
const W = 170; // 10.625m
const H = 124; // 7.75m
const D = 144; // 9.00m

const CX = 85;
const CZ = 72;
const FLOOR_Y = 10;
const PLATE_Y = 61;

const BUCKET_NODE = 'miner_hut_ore_pulley_bucket';
const VANE_NODE = 'miner_hut_draft_wind_vane';
const SIGN_NODE = 'miner_hut_pickaxe_sign';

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
  a: 20,
  b: 149,
  c: 20,
  d: 108,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lost_miner_stonehut_room',
      name: '旧矿脉干砌石屋避难室',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 27, x1: 142, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 27, z1: 101 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_miner_hut_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 64, x1: 105, y0: 0, y1: FLOOR_Y, z0: 108, z1: 123 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_miner_hut_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(31 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 70, x1: 100, y0: FLOOR_Y + 1, y1: 47, z0: 101, z1: 111 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_ore_wash_cistern',
      kind: 'ore_wash_seepage_trough',
      bedYMeters: r4(6 * VS),
      rimYMeters: r4(13 * VS),
      surfaceYMeters: r4(11.5 * VS),
      boundsVoxels: Object.freeze({ x0: 27, y0: 6, z0: 116, x1: 50, y1: 13, z1: 124 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_coal_stove_hearth',
    role: 'light',
    label: '添柴拨旺取暖石灶与矿工提灯',
    approachLocal: Object.freeze({ position: staticPos(51, FLOOR_Y, 44) }),
    contactLocal: Object.freeze({ position: staticPos(37, FLOOR_Y + 9, 37) }),
    exitLocal: Object.freeze({ position: staticPos(56, FLOOR_Y, 51) }),
  }),
  Object.freeze({
    id: 'sock_miner_tool_chest',
    role: 'storage',
    label: '开启旧矿工铁箍工具补给箱',
    approachLocal: Object.freeze({ position: staticPos(118, FLOOR_Y, 46) }),
    contactLocal: Object.freeze({ position: staticPos(131, FLOOR_Y + 9, 36) }),
    exitLocal: Object.freeze({ position: staticPos(113, FLOOR_Y, 54) }),
  }),
  Object.freeze({
    id: 'sock_miner_journal_text',
    role: 'text',
    label: '翻阅旧矿脉枯竭日志与矿样手记',
    approachLocal: Object.freeze({ position: staticPos(113, FLOOR_Y, 77) }),
    contactLocal: Object.freeze({ position: staticPos(125, FLOOR_Y + 12, 77) }),
    exitLocal: Object.freeze({ position: staticPos(105, FLOOR_Y, 77) }),
  }),
  Object.freeze({
    id: 'sock_ore_wash_cistern_water',
    role: 'water',
    label: '检视门前渗水洗矿蓄水石槽',
    approachLocal: Object.freeze({ position: staticPos(38, 3, 131) }),
    contactLocal: Object.freeze({ position: staticPos(38, 12, 120) }),
    exitLocal: Object.freeze({ position: staticPos(38, 3, 136) }),
  }),
  Object.freeze({
    id: 'sock_wayfinder_rune_clue',
    role: 'clue',
    label: '辨识井下指路符文矿标石柱',
    approachLocal: Object.freeze({ position: staticPos(110, 3, 123) }),
    contactLocal: Object.freeze({ position: staticPos(118, 23, 116) }),
    exitLocal: Object.freeze({ position: staticPos(110, 3, 128) }),
  }),
  Object.freeze({
    id: 'sock_ore_pulley_control',
    role: 'control',
    label: '拉动门廊吊矿木桶铁滑轮',
    approachLocal: Object.freeze({ position: staticPos(44, 3, 125) }),
    contactLocal: Object.freeze({ position: staticPos(38, 49, 118) }),
    exitLocal: Object.freeze({ position: staticPos(49, 3, 131) }),
  }),
  Object.freeze({
    id: 'sock_refuge_sign_control',
    role: 'control',
    label: '拨动门侧矿镐避难木牌',
    approachLocal: Object.freeze({ position: staticPos(151, 3, 118) }),
    contactLocal: Object.freeze({ position: staticPos(152, 36, 109) }),
    exitLocal: Object.freeze({ position: staticPos(154, 3, 123) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_lost_miner_shelters',
  variantId: 'p4s2_lost_miner_stonehut',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BUCKET_NODE,
    node: BUCKET_NODE,
    label: '檐下吊矿铁箍木桶',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.1,
    speed: 1.2,
    phase: 0.2,
    pivot: staticVec3(38, 56, 118),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊矿镐井风风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.38,
    speed: 1.15,
    phase: 0.6,
    pivot: staticVec3(CX, 100, 64),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '矿工避难屋铁链挂牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.12,
    speed: 1.35,
    phase: 1.5,
    pivot: staticVec3(152, 41, 109),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_coal_stove_light',
      kind: 'light',
      socket: 'sock_coal_stove_hearth',
      at: staticVec3(37, FLOOR_Y + 9, 37),
    }),
    Object.freeze({
      id: 'port_miner_chest_storage',
      kind: 'storage',
      socket: 'sock_miner_tool_chest',
      slots: 14,
      accepts: Object.freeze(['iron_pickaxe', 'coal_briquette', 'copper_ore', 'lamp_oil']),
      at: staticVec3(131, FLOOR_Y + 9, 36),
    }),
    Object.freeze({
      id: 'port_miner_journal_text',
      kind: 'text',
      socket: 'sock_miner_journal_text',
      at: staticVec3(125, FLOOR_Y + 12, 77),
    }),
    Object.freeze({
      id: 'port_ore_cistern_water',
      kind: 'water',
      socket: 'sock_ore_wash_cistern_water',
      at: staticVec3(38, 12, 120),
    }),
    Object.freeze({
      id: 'port_wayfinder_rune_clue',
      kind: 'clue',
      socket: 'sock_wayfinder_rune_clue',
      at: staticVec3(118, 23, 116),
    }),
    Object.freeze({
      id: 'port_ore_pulley_control',
      kind: 'control',
      socket: 'sock_ore_pulley_control',
      node: BUCKET_NODE,
      at: staticVec3(38, 49, 118),
    }),
    Object.freeze({
      id: 'port_refuge_sign_control',
      kind: 'control',
      socket: 'sock_refuge_sign_control',
      node: SIGN_NODE,
      at: staticVec3(152, 36, 109),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '失落矿工石屋',
  nameEn: 'Lost Delver Masonry Shelter Hut',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'deepwell_lost_miner_shelters',
  variantId: 'p4s2_lost_miner_stonehut',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(31 * VS),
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
    roughness: 0.82,
    metalness: 0.28,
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
    id: "forecourt_ore_wash_cistern",
    closedShell: true,
    initialMass: 0,
    capacityL: 364,
    spillRimY: 0.825,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_ore_wash_cistern_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.8781,
          y: 0.825,
          z: 3.0282,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2225,
      }),
      Object.freeze({
        id: "forecourt_ore_wash_cistern_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.8781,
          y: 0.975,
          z: 2.9,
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
    id: "forecourt_ore_wash_cistern_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.8781,
      y: 1.075,
      z: 3.0282,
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
  const resolvedId = typeof id === 'string' ? id : entryId;
  const resolvedCtx = id && typeof id === 'object' ? id : ctx;
  const lodLevel = resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(W, H, D, VS);

  // VoxelV3SurfaceCraft procedural Forge-Amber Lost-Miner Stonehut palette (15 distinct surfaces)
  const C_RUBBLE_DARK = isLod1 ? 0x3e3c39 : paint('ashlar', 0x3e3c39);
  const C_RUBBLE_MID = isLod1 ? 0x5c5954 : paint('ashlar', 0x5c5954);
  const C_RUBBLE_LIGHT = isLod1 ? 0x7d7972 : paint('ashlar', 0x7d7972);
  const C_RUBBLE_TRIM = isLod1 ? 0x9c968c : paint('ashlar', 0x9c968c);
  const C_DAMP_MOSS = isLod1 ? 0x4b5c42 : paint('plaster', 0x4b5c42);
  const C_PITWOOD_DARK = isLod1 ? 0x3d2a1d : paint('timber', 0x3d2a1d);
  const C_PITWOOD_MID = isLod1 ? 0x61442e : paint('timber', 0x61442e);
  const C_PITWOOD_WARM = isLod1 ? 0x855e3e : paint('timber', 0x855e3e);
  const C_SLATE_PATCH = isLod1 ? 0x37414a : paint('tile', 0x37414a);
  const C_RUST_IRON = isLod1 ? 0x54382d : paint('metal', 0x54382d);
  const C_IRON_DARK = isLod1 ? 0x26292e : paint('metal', 0x26292e);
  const C_ORE_COPPER = isLod1 ? 0xb5763f : paint('metal', 0xb5763f);
  const C_ORE_QUARTZ = isLod1 ? 0xd9d2c5 : paint('plaster', 0xd9d2c5);
  const C_BLANKET = isLod1 ? 0x6b4b3d : paint('fur', 0x6b4b3d);
  const C_LEDGER = isLod1 ? 0xe0d4b8 : paint('silk', 0xe0d4b8);

  const A = facadePlan.a; // 20
  const B = facadePlan.b; // 149
  const C = facadePlan.c; // 20
  const DW = facadePlan.d; // 108

  // 1. Solid Grounded Dry-Masonry Rubble Plinth (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(10, 0, 10, 159, 3, 133, C_RUBBLE_DARK);
  g.box(A - 3, 4, C - 3, B + 3, FLOOR_Y, DW + 5, C_RUBBLE_MID);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_RUBBLE_LIGHT);
  // Damp cavern moss patches & rough dressed plinth edge stones along base skirt
  if (!isLod1) {
    for (let z = C; z <= DW; z += 12) {
      g.box(13, 1, z, 17, 4, Math.min(z + 5, DW), C_DAMP_MOSS);
      g.box(152, 1, z, 156, 4, Math.min(z + 5, DW), C_DAMP_MOSS);
    }
    for (let x = A - 2; x <= B + 2; x += 6) {
      g.box(x, 4, C - 4, x + 2, 7, C - 3, C_RUBBLE_TRIM);
      g.box(x, 4, DW + 5, x + 2, 7, DW + 6, C_RUBBLE_TRIM);
    }
    for (let z = C - 2; z <= DW + 2; z += 6) {
      g.box(A - 4, 4, z, A - 3, 7, z + 2, C_RUBBLE_TRIM);
      g.box(B + 3, 4, z, B + 4, 7, z + 2, C_RUBBLE_TRIM);
    }
  }

  // 2. Front (+Z) Rock Approach Steps (`x = 64..105, z = 110..123`) & Wayfinder Rune Milestone
  for (let step = 0; step < 5; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const z0 = DW + 2 + step * 3;
    const z1 = z0 + 2;
    g.box(64 - step, 0, z0, 105 + step, Math.max(3, syTop), z1, step % 2 === 0 ? C_RUBBLE_TRIM : C_RUBBLE_MID);
  }
  // Subterranean Wayfinder Rune Milestone beside front-east steps
  g.box(114, 3, 113, 122, 13, 120, C_RUBBLE_DARK);
  g.box(115, 14, 114, 121, 31, 119, C_RUBBLE_MID);
  g.box(114, 31, 113, 122, 33, 120, C_RUBBLE_TRIM);
  g.box(117, 34, 115, 119, 36, 118, C_ORE_COPPER);
  // Physically embedded wayfinder rune core (`emissive_rune`)
  g.box(117, 19, 118, 119, 26, 119, 0x5ee0ff, 'emissive_rune');

  // 3. Forecourt Dry-Carved Ore-Washing & Seepage Cistern Trough (`x = 23..54, z = 113..128, y = 3..13`)
  g.box(23, 3, 113, 54, 13, 128, C_RUBBLE_MID);
  g.box(22, 12, 112, 55, 13, 129, C_RUBBLE_TRIM);
  // Genuine hollow dry-stone cavity (ZERO static water voxels; waterLayout v2 fills this)
  g.clearBox(27, 6, 116, 50, 13, 124);
  // Rusted iron adit-seepage launder spout feeding cistern
  g.box(35, 3, 109, 42, 19, 113, C_RUBBLE_DARK);
  g.box(37, 17, 113, 40, 19, 118, C_RUST_IRON);

  // 4. Thick Dry-Stacked Rubble Walls with Salvaged Pit-Timber Braces (`y = FLOOR_Y..PLATE_Y`)
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + 6, C_RUBBLE_MID);
  g.box(A, FLOOR_Y, DW - 6, B, PLATE_Y, DW, C_RUBBLE_MID);
  g.box(A, FLOOR_Y, C, A + 6, PLATE_Y, DW, C_RUBBLE_MID);
  g.box(B - 6, FLOOR_Y, C, B, PLATE_Y, DW, C_RUBBLE_MID);

  // Salvaged adit timber corner reinforcement posts & alternating dressed corner quoins
  for (const px of [A, B]) {
    g.box(px - 2, FLOOR_Y, C - 2, px + 2, PLATE_Y + 2, C + 5, C_PITWOOD_DARK);
    g.box(px - 2, FLOOR_Y, DW - 5, px + 2, PLATE_Y + 2, DW + 2, C_PITWOOD_DARK);
  }
  if (!isLod1) {
    for (let qy = FLOOR_Y + 2; qy <= PLATE_Y - 4; qy += 6) {
      const longX = ((qy - FLOOR_Y) / 6) % 2 === 0;
      const dx = longX ? 5 : 3;
      const dz = longX ? 3 : 5;
      g.box(A - 2, qy, C - 2, A + dx, qy + 3, C + dz, C_RUBBLE_TRIM);
      g.box(B - dx, qy, C - 2, B + 2, qy + 3, C + dz, C_RUBBLE_TRIM);
      g.box(A - 2, qy, DW - dz, A + dx, qy + 3, DW + 2, C_RUBBLE_TRIM);
      g.box(B - dx, qy, DW - dz, B + 2, qy + 3, DW + 2, C_RUBBLE_TRIM);
    }
    // Stepped stone cornice corbels under roof eaves along all 4 facades
    for (let cx = A + 4; cx <= B - 4; cx += 5) {
      g.box(cx, PLATE_Y - 3, C - 2, cx + 1, PLATE_Y - 1, C, C_RUBBLE_TRIM);
      g.box(cx, PLATE_Y - 3, DW, cx + 1, PLATE_Y - 1, DW + 2, C_RUBBLE_TRIM);
    }
    for (let cz = C + 4; cz <= DW - 4; cz += 5) {
      g.box(A - 2, PLATE_Y - 3, cz, A, PLATE_Y - 1, cz + 1, C_RUBBLE_TRIM);
      g.box(B, PLATE_Y - 3, cz, B + 2, PLATE_Y - 1, cz + 1, C_RUBBLE_TRIM);
    }
    // Recessed horizontal dry-masonry stringcourse & iron rivet plates
    for (let rx = A + 6; rx <= B - 6; rx += 10) {
      g.box(rx, 30, C - 2, rx + 2, 33, C - 1, C_IRON_DARK);
      g.box(rx, 30, DW + 1, rx + 2, 33, DW + 2, C_IRON_DARK);
    }
    for (let rz = C + 6; rz <= DW - 6; rz += 10) {
      g.box(A - 2, 30, rz, A - 1, 33, rz + 2, C_IRON_DARK);
      g.box(B + 1, 30, rz, B + 2, 33, rz + 2, C_IRON_DARK);
    }
  }
  // Iron tie-beam straps around mid-wall
  g.box(A - 1, 31, C - 1, B + 1, 32, DW + 1, C_RUST_IRON);
  g.clearBox(A + 7, 31, C + 7, B - 7, 32, DW - 7);

  // 6.25cm Architectural Relief: stepped pilasters & radial stone arch rings on all 4 facades
  const frontStamp = wallFrame(g, 'front', DW);
  const rearStamp = wallFrame(g, 'rear', C);
  const westStamp = wallFrame(g, 'left', A);
  const eastStamp = wallFrame(g, 'right', B);

  if (!isLod1) {
    for (const cx of [25, 57, 113, 144]) {
      steppedPier(frontStamp, { center: cx, base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 2, stone: C_PITWOOD_DARK, trim: C_RUBBLE_TRIM });
    }
    for (const cx of [25, 51, 88, 128, 144]) {
      steppedPier(rearStamp, { center: cx, base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 2, stone: C_PITWOOD_DARK, trim: C_RUBBLE_TRIM });
    }
    for (const cz of [27, 46, 82, 101]) {
      steppedPier(westStamp, { center: cz, base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 2, stone: C_PITWOOD_DARK, trim: C_RUBBLE_TRIM });
      steppedPier(eastStamp, { center: cz, base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 2, stone: C_PITWOOD_DARK, trim: C_RUBBLE_TRIM });
    }
    // Arched stone lintel crowns over all 6 iron-barred windows
    archRing(frontStamp, { center: 39, spring: 44, radius: 8, thickness: 2, depth: 3, stone: C_RUBBLE_TRIM, joint: C_RUBBLE_DARK, key: C_ORE_COPPER });
    archRing(frontStamp, { center: 130, spring: 44, radius: 8, thickness: 2, depth: 3, stone: C_RUBBLE_TRIM, joint: C_RUBBLE_DARK, key: C_ORE_COPPER });
    archRing(westStamp, { center: 64, spring: 44, radius: 10, thickness: 2, depth: 3, stone: C_RUBBLE_TRIM, joint: C_RUBBLE_DARK, key: C_ORE_COPPER });
    archRing(eastStamp, { center: 64, spring: 44, radius: 10, thickness: 2, depth: 3, stone: C_RUBBLE_TRIM, joint: C_RUBBLE_DARK, key: C_ORE_COPPER });
    archRing(rearStamp, { center: 67, spring: 44, radius: 8, thickness: 2, depth: 3, stone: C_RUBBLE_TRIM, joint: C_RUBBLE_DARK, key: C_ORE_COPPER });
    archRing(rearStamp, { center: 110, spring: 44, radius: 8, thickness: 2, depth: 3, stone: C_RUBBLE_TRIM, joint: C_RUBBLE_DARK, key: C_ORE_COPPER });
  }

  // 5. Front (+Z) Arched Stone Shelter Portal (`x = 70..100, y = 11..47`)
  archRing(frontStamp, {
    center: CX,
    spring: 33,
    radius: 15,
    thickness: 4,
    depth: 6,
    stone: C_RUBBLE_TRIM,
    joint: C_RUBBLE_DARK,
    key: C_ORE_COPPER,
  });
  g.clearBox(70, FLOOR_Y + 1, DW - 8, 100, 33, DW + 4);
  for (let y = 34; y <= 48; y += 1) {
    const dy = y - 33;
    const hw = Math.floor(Math.sqrt(Math.max(0, 15 * 15 - dy * dy)));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 8, CX + hw, y, DW + 4);
    }
  }

  // 6. 6 Iron-Barred Real-Glass Windows (`glassPanes`)
  const glassRecords = [];
  for (const [wid, x0, x1] of [['win_front_west', 31, 47], ['win_front_east', 122, 138]]) {
    g.clearBox(x0, 33, DW - 7, x1, 47, DW + 2);
    g.box(x0 - 2, 31, DW - 6, x1 + 2, 32, DW + 2, C_RUBBLE_TRIM);
    if (!isLod1) {
      g.box(x0 - 2, 33, DW - 1, x0 - 1, 47, DW + 1, C_RUBBLE_TRIM);
      g.box(x1 + 1, 33, DW - 1, x1 + 2, 47, DW + 1, C_RUBBLE_TRIM);
      for (const bx of [x0 + 4, Math.floor((x0 + x1) / 2), x1 - 4]) {
        g.box(bx, 33, DW - 3, bx, 47, DW - 2, C_IRON_DARK);
      }
      g.box(x0, 38, DW - 3, x1, 38, DW - 2, C_IRON_DARK);
      g.box(x0, 43, DW - 3, x1, 43, DW - 2, C_IRON_DARK);
    }
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 40, z: DW - 3, w: 17 * VS, h: 15 * VS });
  }
  for (const [wid, sx, gx] of [['win_west_side', A, A + 3], ['win_east_side', B - 6, B - 3]]) {
    g.clearBox(sx - 2, 33, 54, sx + 7, 47, 74);
    g.box(sx - 1, 31, 52, sx + 7, 32, 76, C_RUBBLE_TRIM);
    if (!isLod1) {
      for (const bz of [59, 64, 69]) {
        g.box(sx + 3, 33, bz, sx + 4, 47, bz, C_IRON_DARK);
      }
      g.box(sx + 3, 38, 54, sx + 4, 38, 74, C_IRON_DARK);
      g.box(sx + 3, 43, 54, sx + 4, 43, 74, C_IRON_DARK);
    }
    glassRecords.push({ id: wid, axis: 'x', x: gx, y: 40, z: 64.5, w: 21 * VS, h: 15 * VS });
  }
  for (const [wid, x0, x1] of [['win_rear_west', 59, 75], ['win_rear_east', 102, 118]]) {
    g.clearBox(x0, 33, C - 2, x1, 47, C + 7);
    g.box(x0 - 2, 31, C - 2, x1 + 2, 32, C + 6, C_RUBBLE_TRIM);
    if (!isLod1) {
      for (const bx of [x0 + 4, Math.floor((x0 + x1) / 2), x1 - 4]) {
        g.box(bx, 33, C + 2, bx, 47, C + 3, C_IRON_DARK);
      }
      g.box(x0, 38, C + 2, x1, 38, C + 3, C_IRON_DARK);
      g.box(x0, 43, C + 2, x1, 43, C + 3, C_IRON_DARK);
    }
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 40, z: C + 3, w: 17 * VS, h: 15 * VS });
  }

  // 7. Walkable Interior: NW Fieldstone Coal Stove, Dry Firewood, Bunk, Tool Chest & Ore Workbench
  // NW Fieldstone Coal Stove & Chimney Flue (`x = 28..46, z = 28..44`)
  g.box(28, FLOOR_Y + 1, 28, 46, FLOOR_Y + 14, 44, C_RUBBLE_DARK);
  g.clearBox(32, FLOOR_Y + 4, 33, 42, FLOOR_Y + 12, 44);
  g.box(35, FLOOR_Y + 4, 35, 39, FLOOR_Y + 7, 39, 0xe86424, 'emissive_glow');
  g.box(32, FLOOR_Y + 15, 29, 42, 108, 40, C_RUBBLE_MID);
  g.box(31, 105, 28, 43, 108, 41, C_IRON_DARK);

  if (!isLod1) {
    // Stacked dry firewood logs beside hearth
    g.box(49, FLOOR_Y + 1, 28, 61, FLOOR_Y + 8, 36, C_PITWOOD_WARM);
    g.box(50, FLOOR_Y + 9, 29, 60, FLOOR_Y + 12, 35, C_PITWOOD_MID);
    // Chimney iron banding collars
    for (const cy of [74, 90]) {
      g.box(31, cy, 28, 43, cy + 1, 41, C_IRON_DARK);
    }

    // NE Timber Delver Bunk & Iron-Bound Tool Chest
    g.box(82, FLOOR_Y + 1, 28, 113, FLOOR_Y + 6, 42, C_PITWOOD_DARK);
    g.box(83, FLOOR_Y + 7, 29, 111, FLOOR_Y + 10, 41, C_BLANKET);
    g.box(123, FLOOR_Y + 1, 29, 138, FLOOR_Y + 9, 41, C_PITWOOD_MID);
    g.box(123, FLOOR_Y + 4, 29, 138, FLOOR_Y + 5, 41, C_IRON_DARK);
    g.box(129, FLOOR_Y + 6, 41, 132, FLOOR_Y + 9, 42, C_ORE_COPPER);

    // East Ore-Assay Workbench with Copper/Quartz Samples & Delver Ledger
    g.box(115, FLOOR_Y + 1, 69, 138, FLOOR_Y + 9, 84, C_PITWOOD_DARK);
    g.box(114, FLOOR_Y + 10, 68, 139, FLOOR_Y + 12, 85, C_PITWOOD_WARM);
    g.box(119, FLOOR_Y + 13, 72, 128, FLOOR_Y + 13, 81, C_LEDGER);
    g.box(131, FLOOR_Y + 13, 72, 134, FLOOR_Y + 15, 76, C_ORE_COPPER);
    g.box(132, FLOOR_Y + 13, 78, 136, FLOOR_Y + 17, 82, C_ORE_QUARTZ);

    // West interior timber ore-sample shelf & supply crates
    g.box(27, FLOOR_Y + 1, 56, 36, FLOOR_Y + 8, 72, C_PITWOOD_MID);
    g.box(27, FLOOR_Y + 9, 57, 35, FLOOR_Y + 12, 63, C_ORE_QUARTZ);
    g.box(27, FLOOR_Y + 24, 48, 34, FLOOR_Y + 25, 80, C_PITWOOD_DARK);
    // Exposed interior ceiling rafters
    for (let jx = A + 12; jx <= B - 12; jx += 12) {
      g.box(jx, PLATE_Y - 2, C + 6, jx + 2, PLATE_Y - 1, DW - 6, C_PITWOOD_DARK);
    }
  }

  // 8. Patched Slate-and-Plank Pitched Roof (`y = PLATE_Y..100`), Ore Hoist Beam & Storm Lanterns
  g.box(A, PLATE_Y, C, B, PLATE_Y + 2, DW, C_PITWOOD_DARK);
  if (!isLod1) {
    for (let bx = A + 4; bx <= B - 4; bx += 8) {
      g.box(bx, PLATE_Y - 2, C - 5, bx + 1, PLATE_Y + 2, DW + 6, C_PITWOOD_WARM);
    }
  }
  for (let tier = 0; tier < 19; tier += 1) {
    const ry = PLATE_Y + 3 + tier * 2;
    const insetZ = Math.min(44, tier * 2 + Math.floor(tier * 0.42));
    const insetX = Math.min(13, Math.floor(tier * 0.7));
    const x0 = A - 5 + insetX;
    const x1 = B + 5 - insetX;
    const z0 = C - 5 + insetZ;
    const z1 = DW + 6 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      const mat = tier % 3 === 0 ? C_PITWOOD_MID : C_SLATE_PATCH;
      g.box(x0, ry, z0, x1, ry + 1, z1, mat);
      // Raised overlapping slate-shingle & timber-patch ribs along slopes
      if (!isLod1 && tier < 17) {
        const stepOff = (tier % 2) * 4;
        for (let sx = x0 + 2 + stepOff; sx <= x1 - 4; sx += 8) {
          g.box(sx, ry + 1, z0, sx + 3, ry + 2, z0 + 1, tier % 3 === 0 ? C_PITWOOD_WARM : C_RUBBLE_DARK);
          g.box(sx, ry + 1, z1 - 1, sx + 3, ry + 2, z1, tier % 3 === 0 ? C_PITWOOD_WARM : C_RUBBLE_DARK);
        }
      }
    }
  }
  // Iron ridge cap & ore-copper ridge bosses (`y = 97..103`)
  g.box(31, 97, 61, 138, 100, 67, C_IRON_DARK);
  g.box(28, 100, 61, 33, 104, 67, C_ORE_COPPER);
  g.box(136, 100, 61, 141, 104, 67, C_ORE_COPPER);

  // Overhanging ore-bucket hoist beam above front-west cistern
  g.box(36, 59, DW - 3, 41, 64, DW + 13, C_PITWOOD_DARK);
  g.box(37, 58, DW + 9, 40, 59, DW + 12, C_IRON_DARK);
  g.box(37, 52, DW, 40, 59, DW + 5, C_PITWOOD_WARM);

  // Front-east miner refuge sign iron bracket
  g.box(B - 1, 41, DW, B + 6, 44, DW + 3, C_IRON_DARK);
  g.box(B, 35, DW, B + 3, 41, DW + 3, C_IRON_DARK);

  // 4 Physically Anchored Hanging Miner Storm Lanterns (`emissive_glow`)
  const stormLanterns = [
    [61, DW + 4],
    [108, DW + 4],
    [28, C - 4],
    [141, C - 4],
  ];
  for (const [lx, lz] of stormLanterns) {
    g.box(lx, 52, lz, lx + 1, PLATE_Y + 3, lz + 1, C_IRON_DARK);
    g.box(lx - 1, 52, lz - 1, lx + 2, 54, lz + 2, C_ORE_COPPER);
    g.box(lx, 48, lz, lx + 1, 51, lz + 1, 0xffc864, 'emissive_glow');
    g.box(lx - 1, 47, lz - 1, lx + 2, 47, lz + 2, C_IRON_DARK);
  }

  // Banner mounting bars physically anchored into front & side walls
  for (const bx of [54, 115]) {
    g.box(bx - 4, 56, DW, bx + 4, 58, DW + 4, C_ORE_COPPER);
  }
  g.box(A - 4, 54, 77, A, 55, 92, C_PITWOOD_WARM);
  g.box(B, 54, 77, B + 4, 55, 92, C_PITWOOD_WARM);

  // Required inspection hook before meshing
  resolvedCtx?.inspectGrid?.(g, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 real glass panes (2-tuple positive size)
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: rec.axis === 'x' ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    tint: 0xffd284,
    opacity: 0.44,
  }));

  // 4 mine-safety marker pennants & worn canvas draft-curtains (clothParts with tint, pin: 'top')
  const clothParts = [
    {
      id: 'miner_marker_pennant_west',
      position: [wx(54), wy(45.5), wz(DW + 3.5)],
      size: [r3(8 * VS), r3(22 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc98c32,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.3,
    },
    {
      id: 'miner_marker_pennant_east',
      position: [wx(115), wy(45.5), wz(DW + 3.5)],
      size: [r3(8 * VS), r3(22 * VS)],
      rotation: [0, 0, 0],
      tint: 0x993e2b,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.8,
    },
    {
      id: 'adit_canvas_curtain_west',
      position: [wx(A - 3.3), wy(44), wz(84)],
      size: [r3(14 * VS), r3(19 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x968970,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.9,
    },
    {
      id: 'adit_canvas_curtain_east',
      position: [wx(B + 3.3), wy(44), wz(84)],
      size: [r3(14 * VS), r3(19 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x6e6452,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.3,
    },
  ];

  // Strict v2 waterLayout for forecourt dry-carved ore-washing cistern trough
  

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(38.5), wy(41), wz(DW + 10)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(100), wz(64)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(B + 4), wy(27), wz(DW + 1)],
    },
  ];

  const handle = finish(
    resolvedId,
    g,
    { ...resolvedCtx, lodLevel },
    {
      roughness: 0.86,
      metalness: 0.2,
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

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, zero double-offset)
  // 1. Hanging iron-hooped ore/water bucket (`10x18x10`)
  const bucketGrid = new VoxelCraftGrid(10, 18, 10, { voxelSizeMeters: VS });
  bucketGrid.box(4, 9, 4, 5, 17, 5, C_IRON_DARK);
  bucketGrid.box(1, 0, 1, 8, 8, 8, C_PITWOOD_MID);
  bucketGrid.clearBox(2, 2, 2, 7, 8, 7);
  bucketGrid.box(1, 1, 1, 8, 2, 8, C_IRON_DARK);
  bucketGrid.box(1, 6, 1, 8, 7, 8, C_IRON_DARK);

  const bucketNode = buildKineticSubNode(
    BUCKET_NODE,
    bucketGrid,
    [wx(38.5), wy(41), wz(DW + 10)],
    lodLevel
  );

  // 2. Ridge pickaxe-shaped mine-draft wind vane (`15x13x5`)
  const vaneGrid = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  vaneGrid.box(6, 0, 1, 8, 10, 3, C_IRON_DARK);
  vaneGrid.box(1, 8, 1, 13, 9, 3, C_ORE_COPPER);
  vaneGrid.box(0, 6, 1, 3, 10, 3, C_IRON_DARK);
  vaneGrid.box(11, 6, 1, 14, 10, 3, C_IRON_DARK);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(100), wz(64)],
    lodLevel
  );

  // 3. Hanging iron-chained miner refuge signboard (`10x15x5`)
  const signGrid = new VoxelCraftGrid(10, 15, 5, { voxelSizeMeters: VS });
  signGrid.box(1, 10, 1, 2, 14, 3, C_IRON_DARK);
  signGrid.box(7, 10, 1, 8, 14, 3, C_IRON_DARK);
  signGrid.box(0, 1, 1, 9, 10, 3, C_PITWOOD_DARK);
  signGrid.box(1, 2, 0, 8, 9, 4, C_PITWOOD_WARM);
  signGrid.box(4, 4, 0, 5, 7, 4, C_ORE_COPPER);

  const signNode = buildKineticSubNode(
    SIGN_NODE,
    signGrid,
    [wx(B + 4), wy(27), wz(DW + 1)],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    bucketNode,
    vaneNode,
    signNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.375,6.875,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.75,"hz":3.1,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
