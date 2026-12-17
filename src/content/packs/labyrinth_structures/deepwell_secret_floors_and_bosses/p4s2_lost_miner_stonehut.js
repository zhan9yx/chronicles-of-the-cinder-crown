/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_lost_miner_stonehut.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_enc_lost_miner_stonehut` (失落矿工石屋 / Lost Delver Masonry Shelter Hut).
 *
 * Deepwell side-adit lost-miner dry-masonry refuge architecture:
 * - Solid grounded rubble-stone plinth from y = 0 (`groundOffsetY = 0`) with front (+Z) rock
 *   approach steps and a carved subterranean wayfinder rune milestone (`emissive_rune` 2x5x2).
 * - Forecourt dry-carved rough-stone ore-washing and seepage cistern trough
 *   (`forecourt_ore_wash_cistern`) fed by a rusted iron adit-seepage launder spout driven by
 *   strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Thick dry-stacked rubble walls reinforced by salvaged mine-shaft oak timbers and iron straps,
 *   arched stone portal (`archRing` via `wallFrame`), 6 iron-barred real glass windows
 *   (`glassPanes`), and patched slate-and-plank pitched roof with 4 physically anchored miner
 *   storm lanterns (`emissive_glow` 2x3x2).
 * - Walkable interior (`lost_miner_stonehut_room`) featuring a NW fieldstone coal stove and
 *   hearth (`emissive_glow` 4x3x4 coal embers + iron chimney stack), stacked dry firewood,
 *   timber bunk, ore-assay workbench with copper/quartz samples and delver journal, and
 *   iron-bound tool chest.
 * - 4 mine-safety marker pennants and worn canvas draft-curtains (`clothParts`), and 3 pivot-
 *   centered kinetic sub-meshes (`localMinY === 0`, zero double-offset): hanging ore-pulley
 *   bucket, ridge pickaxe draft vane, and swaying miner refuge signboard.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_lost_miner_stonehut';

const VS = 0.08; // 12.5 voxels/m
const W = 132; // 10.56m
const H = 96; // 7.68m
const D = 112; // 8.96m

const CX = 66;
const CZ = 56;
const FLOOR_Y = 8;
const PLATE_Y = 48;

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
  a: 16,
  b: 116,
  c: 16,
  d: 84,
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
      boundsVoxels: Object.freeze({ x0: 21, x1: 111, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 21, z1: 79 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_miner_hut_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 50, x1: 82, y0: 0, y1: FLOOR_Y, z0: 84, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_miner_hut_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(28 * VS),
      boundsVoxels: Object.freeze({ x0: 54, x1: 77, y0: FLOOR_Y + 1, y1: 37, z0: 79, z1: 86 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_ore_wash_cistern',
      kind: 'ore_wash_seepage_trough',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 21, y0: 5, z0: 91, x1: 39, y1: 10, z1: 97 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_coal_stove_hearth',
    role: 'light',
    label: '添柴拨旺取暖石灶与矿工提灯',
    approachLocal: Object.freeze({ position: staticPos(40, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(29, FLOOR_Y + 7, 29) }),
    exitLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_miner_tool_chest',
    role: 'storage',
    label: '开启旧矿工铁箍工具补给箱',
    approachLocal: Object.freeze({ position: staticPos(92, FLOOR_Y, 36) }),
    contactLocal: Object.freeze({ position: staticPos(102, FLOOR_Y + 7, 28) }),
    exitLocal: Object.freeze({ position: staticPos(88, FLOOR_Y, 42) }),
  }),
  Object.freeze({
    id: 'sock_miner_journal_text',
    role: 'text',
    label: '翻阅旧矿脉枯竭日志与矿样手记',
    approachLocal: Object.freeze({ position: staticPos(88, FLOOR_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(98, FLOOR_Y + 9, 60) }),
    exitLocal: Object.freeze({ position: staticPos(82, FLOOR_Y, 60) }),
  }),
  Object.freeze({
    id: 'sock_ore_wash_cistern_water',
    role: 'water',
    label: '检视门前渗水洗矿蓄水石槽',
    approachLocal: Object.freeze({ position: staticPos(30, 2, 102) }),
    contactLocal: Object.freeze({ position: staticPos(30, 9, 94) }),
    exitLocal: Object.freeze({ position: staticPos(30, 2, 106) }),
  }),
  Object.freeze({
    id: 'sock_wayfinder_rune_clue',
    role: 'clue',
    label: '辨识井下指路符文矿标石柱',
    approachLocal: Object.freeze({ position: staticPos(86, 2, 96) }),
    contactLocal: Object.freeze({ position: staticPos(92, 18, 91) }),
    exitLocal: Object.freeze({ position: staticPos(86, 2, 100) }),
  }),
  Object.freeze({
    id: 'sock_ore_pulley_control',
    role: 'control',
    label: '拉动门廊吊矿木桶铁滑轮',
    approachLocal: Object.freeze({ position: staticPos(34, 2, 98) }),
    contactLocal: Object.freeze({ position: staticPos(30, 38, 92) }),
    exitLocal: Object.freeze({ position: staticPos(38, 2, 102) }),
  }),
  Object.freeze({
    id: 'sock_refuge_sign_control',
    role: 'control',
    label: '拨动门侧矿镐避难木牌',
    approachLocal: Object.freeze({ position: staticPos(118, 2, 92) }),
    contactLocal: Object.freeze({ position: staticPos(119, 28, 85) }),
    exitLocal: Object.freeze({ position: staticPos(120, 2, 96) }),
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
    pivot: staticVec3(30, 44, 92),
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
    pivot: staticVec3(66, 78, 50),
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
    pivot: staticVec3(119, 32, 85),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_coal_stove_light',
      kind: 'light',
      socket: 'sock_coal_stove_hearth',
      at: staticVec3(29, FLOOR_Y + 7, 29),
    }),
    Object.freeze({
      id: 'port_miner_chest_storage',
      kind: 'storage',
      socket: 'sock_miner_tool_chest',
      slots: 14,
      accepts: Object.freeze(['iron_pickaxe', 'coal_briquette', 'copper_ore', 'lamp_oil']),
      at: staticVec3(102, FLOOR_Y + 7, 28),
    }),
    Object.freeze({
      id: 'port_miner_journal_text',
      kind: 'text',
      socket: 'sock_miner_journal_text',
      at: staticVec3(98, FLOOR_Y + 9, 60),
    }),
    Object.freeze({
      id: 'port_ore_cistern_water',
      kind: 'water',
      socket: 'sock_ore_wash_cistern_water',
      at: staticVec3(30, 9, 94),
    }),
    Object.freeze({
      id: 'port_wayfinder_rune_clue',
      kind: 'clue',
      socket: 'sock_wayfinder_rune_clue',
      at: staticVec3(92, 18, 91),
    }),
    Object.freeze({
      id: 'port_ore_pulley_control',
      kind: 'control',
      socket: 'sock_ore_pulley_control',
      node: BUCKET_NODE,
      at: staticVec3(30, 38, 92),
    }),
    Object.freeze({
      id: 'port_refuge_sign_control',
      kind: 'control',
      socket: 'sock_refuge_sign_control',
      node: SIGN_NODE,
      at: staticVec3(119, 28, 85),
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
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(24 * VS),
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Forge-Amber Lost-Miner Stonehut palette (15 distinct surfaces)
  const C_RUBBLE_DARK = paint('ashlar', 0x3e3c39);
  const C_RUBBLE_MID = paint('ashlar', 0x5c5954);
  const C_RUBBLE_LIGHT = paint('ashlar', 0x7d7972);
  const C_RUBBLE_TRIM = paint('ashlar', 0x9c968c);
  const C_DAMP_MOSS = paint('plaster', 0x4b5c42);
  const C_PITWOOD_DARK = paint('timber', 0x3d2a1d);
  const C_PITWOOD_MID = paint('timber', 0x61442e);
  const C_PITWOOD_WARM = paint('timber', 0x855e3e);
  const C_SLATE_PATCH = paint('tile', 0x37414a);
  const C_RUST_IRON = paint('metal', 0x54382d);
  const C_IRON_DARK = paint('metal', 0x26292e);
  const C_ORE_COPPER = paint('metal', 0xb5763f);
  const C_ORE_QUARTZ = paint('plaster', 0xd9d2c5);
  const C_BLANKET = paint('fur', 0x6b4b3d);
  const C_LEDGER = paint('silk', 0xe0d4b8);

  const A = facadePlan.a; // 16
  const B = facadePlan.b; // 116
  const C = facadePlan.c; // 16
  const DW = facadePlan.d; // 84

  // 1. Solid Grounded Dry-Masonry Rubble Plinth (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(8, 0, 8, 124, 2, 104, C_RUBBLE_DARK);
  g.box(A - 2, 3, C - 2, B + 2, FLOOR_Y, DW + 4, C_RUBBLE_MID);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_RUBBLE_LIGHT);
  // Damp cavern moss patches along base skirt
  for (let z = C; z <= DW; z += 14) {
    g.box(10, 1, z, 13, 3, Math.min(z + 5, DW), C_DAMP_MOSS);
    g.box(119, 1, z, 122, 3, Math.min(z + 5, DW), C_DAMP_MOSS);
  }

  // 2. Front (+Z) Rock Approach Steps (`x = 50..82, z = 85..96`) & Wayfinder Rune Milestone
  for (let step = 0; step < 4; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const z0 = DW + 2 + step * 3;
    const z1 = z0 + 2;
    g.box(50 - step, 0, z0, 82 + step, Math.max(2, syTop), z1, step % 2 === 0 ? C_RUBBLE_TRIM : C_RUBBLE_MID);
  }
  // Subterranean Wayfinder Rune Milestone beside front-east steps (`x = 89..95, z = 88..94, y = 2..28`)
  g.box(89, 2, 88, 95, 10, 94, C_RUBBLE_DARK);
  g.box(90, 11, 89, 94, 24, 93, C_RUBBLE_MID);
  g.box(89, 24, 88, 95, 26, 94, C_RUBBLE_TRIM);
  g.box(91, 27, 90, 93, 28, 92, C_ORE_COPPER);
  // Physically embedded 2x5x2 wayfinder rune core (`emissive_rune`)
  g.box(91, 15, 92, 92, 20, 93, 0x5ee0ff, 'emissive_rune');

  // 3. Forecourt Dry-Carved Ore-Washing & Seepage Cistern Trough (`x = 18..42, z = 88..100, y = 2..10`)
  g.box(18, 2, 88, 42, 10, 100, C_RUBBLE_MID);
  g.box(17, 9, 87, 43, 10, 101, C_RUBBLE_TRIM);
  // Genuine hollow dry-stone cavity (ZERO static water voxels; waterLayout v2 fills this)
  g.clearBox(21, 5, 91, 39, 10, 97);
  // Rusted iron adit-seepage launder spout feeding cistern (`x = 28..32, z = 84..91`)
  g.box(27, 2, 85, 33, 15, 88, C_RUBBLE_DARK);
  g.box(29, 13, 88, 31, 15, 92, C_RUST_IRON);

  // 4. Thick Dry-Stacked Rubble Walls with Salvaged Pit-Timber Braces (`y = FLOOR_Y..PLATE_Y`)
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + 5, C_RUBBLE_MID);
  g.box(A, FLOOR_Y, DW - 5, B, PLATE_Y, DW, C_RUBBLE_MID);
  g.box(A, FLOOR_Y, C, A + 5, PLATE_Y, DW, C_RUBBLE_MID);
  g.box(B - 5, FLOOR_Y, C, B, PLATE_Y, DW, C_RUBBLE_MID);

  // Alternating rough-stone quoin blocks & salvaged adit timber reinforcement posts
  for (const px of [A, 44, 88, B]) {
    g.box(px - 2, FLOOR_Y, C - 2, px + 2, PLATE_Y + 2, C + 4, C_PITWOOD_DARK);
    g.box(px - 2, FLOOR_Y, DW - 4, px + 2, PLATE_Y + 2, DW + 2, C_PITWOOD_DARK);
  }
  for (const pz of [34, 50, 66]) {
    g.box(A - 2, FLOOR_Y, pz - 2, A + 4, PLATE_Y + 2, pz + 2, C_PITWOOD_DARK);
    g.box(B - 4, FLOOR_Y, pz - 2, B + 2, PLATE_Y + 2, pz + 2, C_PITWOOD_DARK);
  }
  // Iron tie-beam straps around mid-wall
  g.box(A - 1, 24, C - 1, B + 1, 25, DW + 1, C_RUST_IRON);
  g.clearBox(A + 6, 24, C + 6, B - 6, 25, DW - 6);

  // 5. Front (+Z) Arched Stone Shelter Portal (`x = 54..77, y = 9..37`)
  g.clearBox(54, FLOOR_Y + 1, DW - 7, 77, 26, DW + 3);
  for (let y = 27; y <= 39; y += 1) {
    const dy = y - 26;
    const hw = Math.round(12 * Math.sqrt(Math.max(0, 1 - (dy / 13) * (dy / 13))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 7, CX + hw - 1, y, DW + 3);
    }
  }
  const frontStamp = wallFrame(g, 'front', DW);
  archRing(frontStamp, {
    center: CX,
    spring: 26,
    radius: 12,
    thickness: 3,
    depth: 6,
    stone: C_RUBBLE_TRIM,
    joint: C_RUBBLE_DARK,
    key: C_ORE_COPPER,
  });

  // 6. 6 Iron-Barred Real-Glass Windows (`glassPanes`)
  const glassRecords = [];
  for (const [wid, x0, x1] of [['win_front_west', 24, 36], ['win_front_east', 96, 108]]) {
    g.clearBox(x0, 26, DW - 6, x1, 37, DW + 1);
    g.box(x0 - 1, 24, DW - 5, x1 + 1, 25, DW + 1, C_RUBBLE_TRIM);
    g.box(x0 - 1, 38, DW - 5, x1 + 1, 39, DW + 1, C_PITWOOD_DARK);
    g.box(Math.floor((x0 + x1) / 2), 26, DW - 3, Math.floor((x0 + x1) / 2), 37, DW - 2, C_IRON_DARK);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 32, z: DW - 2.5, w: 13 * VS, h: 12 * VS });
  }
  for (const [wid, sx, gx] of [['win_west_side', A, A + 2.5], ['win_east_side', B - 5, B - 2.5]]) {
    g.clearBox(sx - 1, 26, 42, sx + 6, 37, 58);
    g.box(sx, 24, 41, sx + 5, 25, 59, C_RUBBLE_TRIM);
    g.box(sx, 38, 41, sx + 5, 39, 59, C_PITWOOD_DARK);
    g.box(sx + 2, 26, 50, sx + 3, 37, 50, C_IRON_DARK);
    glassRecords.push({ id: wid, axis: 'x', x: gx, y: 32, z: 50.5, w: 17 * VS, h: 12 * VS });
  }
  for (const [wid, x0, x1] of [['win_rear_west', 46, 58], ['win_rear_east', 80, 92]]) {
    g.clearBox(x0, 26, C - 1, x1, 37, C + 6);
    g.box(x0 - 1, 24, C - 1, x1 + 1, 25, C + 5, C_RUBBLE_TRIM);
    g.box(x0 - 1, 38, C - 1, x1 + 1, 39, C + 5, C_PITWOOD_DARK);
    g.box(Math.floor((x0 + x1) / 2), 26, C + 2, Math.floor((x0 + x1) / 2), 37, C + 3, C_IRON_DARK);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 32, z: C + 2.5, w: 13 * VS, h: 12 * VS });
  }

  // 7. Walkable Interior: NW Fieldstone Coal Stove, Dry Firewood, Bunk, Tool Chest & Ore Workbench
  // NW Fieldstone Coal Stove & Chimney Flue (`x = 22..36, z = 22..34`)
  g.box(22, FLOOR_Y + 1, 22, 36, FLOOR_Y + 11, 34, C_RUBBLE_DARK);
  g.clearBox(25, FLOOR_Y + 3, 26, 33, FLOOR_Y + 9, 34);
  g.box(27, FLOOR_Y + 3, 27, 30, FLOOR_Y + 5, 30, 0xe86424, 'emissive_glow');
  g.box(25, FLOOR_Y + 12, 23, 33, 84, 31, C_RUBBLE_MID);
  g.box(24, 82, 22, 34, 84, 32, C_IRON_DARK);

  // Stacked dry firewood logs beside hearth (`x = 38..48, z = 22..28`)
  g.box(38, FLOOR_Y + 1, 22, 48, FLOOR_Y + 6, 28, C_PITWOOD_WARM);
  g.box(39, FLOOR_Y + 7, 23, 47, FLOOR_Y + 9, 27, C_PITWOOD_MID);

  // NE Timber Delver Bunk (`x = 64..88, z = 22..33`) & Iron-Bound Tool Chest (`x = 96..108, z = 23..32`)
  g.box(64, FLOOR_Y + 1, 22, 88, FLOOR_Y + 5, 33, C_PITWOOD_DARK);
  g.box(65, FLOOR_Y + 6, 23, 87, FLOOR_Y + 8, 32, C_BLANKET);
  g.box(96, FLOOR_Y + 1, 23, 108, FLOOR_Y + 7, 32, C_PITWOOD_MID);
  g.box(96, FLOOR_Y + 3, 23, 108, FLOOR_Y + 4, 32, C_IRON_DARK);
  g.box(101, FLOOR_Y + 5, 32, 103, FLOOR_Y + 7, 33, C_ORE_COPPER);

  // East Ore-Assay Workbench with Copper/Quartz Samples & Delver Ledger (`x = 90..108, z = 54..66`)
  g.box(90, FLOOR_Y + 1, 54, 108, FLOOR_Y + 7, 66, C_PITWOOD_DARK);
  g.box(89, FLOOR_Y + 8, 53, 109, FLOOR_Y + 9, 67, C_PITWOOD_WARM);
  g.box(93, FLOOR_Y + 10, 56, 100, FLOOR_Y + 10, 63, C_LEDGER);
  g.box(102, FLOOR_Y + 10, 56, 105, FLOOR_Y + 12, 59, C_ORE_COPPER);
  g.box(103, FLOOR_Y + 10, 61, 106, FLOOR_Y + 13, 64, C_ORE_QUARTZ);

  // 8. Patched Slate-and-Plank Pitched Roof (`y = PLATE_Y..78`), Ore Hoist Beam & Storm Lanterns
  g.box(A, PLATE_Y, C, B, PLATE_Y + 1, DW, C_PITWOOD_DARK);
  for (let bx = A + 4; bx <= B - 4; bx += 14) {
    g.box(bx, PLATE_Y - 2, C - 4, bx + 2, PLATE_Y + 1, DW + 5, C_PITWOOD_WARM);
  }
  for (let tier = 0; tier < 15; tier += 1) {
    const ry = PLATE_Y + 2 + tier * 2;
    const insetZ = Math.min(34, tier * 2 + Math.floor(tier * 0.4));
    const insetX = Math.min(10, Math.floor(tier * 0.7));
    const x0 = A - 4 + insetX;
    const x1 = B + 4 - insetX;
    const z0 = C - 4 + insetZ;
    const z1 = DW + 5 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, tier % 3 === 0 ? C_PITWOOD_MID : C_SLATE_PATCH);
    }
  }
  // Iron ridge cap & ore-copper ridge bosses (`y = 76..80`)
  g.box(24, 76, 48, 108, 78, 52, C_IRON_DARK);
  g.box(22, 78, 48, 26, 81, 52, C_ORE_COPPER);
  g.box(106, 78, 48, 110, 81, 52, C_ORE_COPPER);

  // Overhanging ore-bucket hoist beam above front-west cistern (`x = 28..32, y = 46..50, z = DW..DW+10`)
  g.box(28, 46, DW - 2, 32, 50, DW + 10, C_PITWOOD_DARK);
  g.box(29, 45, DW + 7, 31, 46, DW + 9, C_IRON_DARK);
  g.box(29, 41, DW, 31, 46, DW + 4, C_PITWOOD_WARM);

  // Front-east miner refuge sign iron bracket (`x = B..B+5, y = 31..34, z = DW..DW+2`)
  g.box(B - 1, 32, DW, B + 5, 34, DW + 2, C_IRON_DARK);
  g.box(B, 27, DW, B + 2, 32, DW + 2, C_IRON_DARK);

  // 4 Physically Anchored Hanging Miner Storm Lanterns (`emissive_glow` 2x3x2, stems up to PLATE_Y+2)
  const stormLanterns = [
    [48, DW + 3],
    [84, DW + 3],
    [22, C - 3],
    [110, C - 3],
  ];
  for (const [lx, lz] of stormLanterns) {
    g.box(lx, 41, lz, lx + 1, PLATE_Y + 2, lz + 1, C_IRON_DARK);
    g.box(lx - 1, 41, lz - 1, lx + 2, 42, lz + 2, C_ORE_COPPER);
    g.box(lx, 38, lz, lx + 1, 40, lz + 1, 0xffc864, 'emissive_glow');
    g.box(lx - 1, 37, lz - 1, lx + 2, 37, lz + 2, C_IRON_DARK);
  }

  // Banner mounting bars physically anchored into front & side walls
  for (const bx of [42, 90]) {
    g.box(bx - 3, 44, DW, bx + 3, 45, DW + 3, C_ORE_COPPER);
  }
  g.box(A - 3, 42, 60, A, 43, 72, C_PITWOOD_WARM);
  g.box(B, 42, 60, B + 3, 43, 72, C_PITWOOD_WARM);

  // Required inspection hook before meshing
  ctx?.inspectGrid?.(g, 'root');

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
      position: [wx(42), wy(35.5), wz(DW + 2.8)],
      size: [r3(6 * VS), r3(17 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc98c32,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.3,
    },
    {
      id: 'miner_marker_pennant_east',
      position: [wx(90), wy(35.5), wz(DW + 2.8)],
      size: [r3(6 * VS), r3(17 * VS)],
      rotation: [0, 0, 0],
      tint: 0x993e2b,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.8,
    },
    {
      id: 'adit_canvas_curtain_west',
      position: [wx(A - 2.6), wy(34.5), wz(66)],
      size: [r3(11 * VS), r3(15 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x968970,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.9,
    },
    {
      id: 'adit_canvas_curtain_east',
      position: [wx(B + 2.6), wy(34.5), wz(66)],
      size: [r3(11 * VS), r3(15 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x6e6452,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.3,
    },
  ];

  // Strict v2 waterLayout for forecourt dry-carved ore-washing cistern trough
  const waterLayout = {
    version: 2,
    pools: [
      {
        id: 'forecourt_ore_wash_cistern',
        outlineXZ: [
          [wx(21), wz(91)],
          [wx(39.9), wz(91)],
          [wx(39.9), wz(97.9)],
          [wx(21), wz(97.9)],
        ],
        bottomY: wy(5.2),
        levelY: wy(9.0),
        rimY: wy(10.2),
        waveM: 0.012,
      },
    ],
    flows: [
      {
        id: 'mine_seepage_launder_spout',
        kind: 'pour',
        source: [wx(30), wy(13.8), wz(91.5)],
        receiver: 'forecourt_ore_wash_cistern',
        landingXZ: [wx(30), wz(93.5)],
        widthM: r3(1.5 * VS),
      },
    ],
  };

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(30), wy(32), wz(DW + 8)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(78), wz(50)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(B + 3), wy(21), wz(DW + 1)],
    },
  ];

  const handle = finish(
    id,
    g,
    { ...ctx, lodLevel },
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
      waterLayout,
      kineticParts: resolvedKineticParts,
    }
  );

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, zero double-offset)
  // 1. Hanging iron-hooped ore/water bucket (`8x14x8`)
  const bucketGrid = new VoxelCraftGrid(8, 14, 8, { voxelSizeMeters: VS });
  bucketGrid.box(3, 7, 3, 4, 13, 4, C_IRON_DARK);
  bucketGrid.box(1, 0, 1, 6, 6, 6, C_PITWOOD_MID);
  bucketGrid.clearBox(2, 2, 2, 5, 6, 5);
  bucketGrid.box(1, 1, 1, 6, 1, 6, C_IRON_DARK);
  bucketGrid.box(1, 5, 1, 6, 5, 6, C_IRON_DARK);

  const bucketNode = buildKineticSubNode(
    BUCKET_NODE,
    bucketGrid,
    [wx(30), wy(32), wz(DW + 8)],
    lodLevel
  );

  // 2. Ridge pickaxe-shaped mine-draft wind vane (`12x10x4`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, C_IRON_DARK);
  vaneGrid.box(1, 6, 1, 10, 7, 2, C_ORE_COPPER);
  vaneGrid.box(0, 5, 1, 2, 8, 2, C_IRON_DARK);
  vaneGrid.box(9, 5, 1, 11, 8, 2, C_IRON_DARK);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(78), wz(50)],
    lodLevel
  );

  // 3. Hanging iron-chained miner refuge signboard (`8x12x4`)
  const signGrid = new VoxelCraftGrid(8, 12, 4, { voxelSizeMeters: VS });
  signGrid.box(1, 8, 1, 1, 11, 2, C_IRON_DARK);
  signGrid.box(6, 8, 1, 6, 11, 2, C_IRON_DARK);
  signGrid.box(0, 1, 1, 7, 8, 2, C_PITWOOD_DARK);
  signGrid.box(1, 2, 0, 6, 7, 3, C_PITWOOD_WARM);
  signGrid.box(3, 3, 0, 4, 6, 3, C_ORE_COPPER);

  const signNode = buildKineticSubNode(
    SIGN_NODE,
    signGrid,
    [wx(B + 3), wy(21), wz(DW + 1)],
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
