/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_expedition_memorial_camp.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_enc_expedition_memorial_camp` (古探险队碑营 / First-Expedition Stele Basecamp Lodge).
 *
 * Floor-60 deepwell first-expedition memorial basecamp lodge architecture:
 * - Solid grounded cut-granite memorial plinth from y = 0 (`groundOffsetY = 0`) with front (+Z)
 *   stepped stone approach stairs and twin eternal-vigil bronze braziers (`emissive_glow` 3x3x3).
 * - Forecourt dry-carved granite memorial lustration basin (`forecourt_memorial_lustration_basin`)
 *   fed by a patinated bronze seepage spout driven by strict v2 `waterLayout` (1 pool + 1 pour
 *   flow, zero static water voxels).
 * - Cut-stone dwarf walls with braced heavy-timber colonnade framing, stepped arched front portal
 *   (`archRing` via `wallFrame`), 6 wood-mullioned real glass windows (`glassPanes`), and pitched
 *   wood-shingle gable roof with bronze ridge crest and 4 physically anchored camp lanterns
 *   (`emissive_glow` 2x3x2).
 * - Walkable interior (`expedition_memorial_hall`) featuring the central First-Expedition
 *   Memorial Stele with glowing carved rune inscription tablet (`emissive_rune` 4x8x2), NW stone
 *   vigil stove (`emissive_glow` 4x3x4 embers + chimney flue), brass-bound sealed reserve
 *   kerosene crates, and expedition survey map table.
 * - 4 faded expedition war banners and canvas windbreak curtains (`clothParts`), and 3 pivot-
 *   centered kinetic sub-meshes (`localMinY === 0`, zero double-offset): porch watch bell,
 *   ridge compass survey vane, and hanging expedition emblem sign.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_expedition_memorial_camp';

const VS = 0.08; // 12.5 voxels/m
const W = 136; // 10.88m
const H = 96; // 7.68m
const D = 112; // 8.96m

const CX = 68;
const CZ = 56;
const FLOOR_Y = 8;
const PLATE_Y = 50;

const BELL_NODE = 'memorial_camp_beacon_bell';
const VANE_NODE = 'memorial_camp_survey_vane';
const SIGN_NODE = 'memorial_camp_plaque_sign';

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
  b: 120,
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
      id: 'expedition_memorial_hall',
      name: '初代考工探险队碑营主厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 21, x1: 115, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 21, z1: 79 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_memorial_camp_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 50, x1: 86, y0: 0, y1: FLOOR_Y, z0: 84, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_memorial_camp_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(26 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 55, x1: 80, y0: FLOOR_Y + 1, y1: 39, z0: 79, z1: 86 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_memorial_lustration_basin',
      kind: 'memorial_lustration_basin',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(10 * VS),
      surfaceYMeters: r4(9.0 * VS),
      boundsVoxels: Object.freeze({ x0: 21, y0: 5, z0: 91, x1: 35, y1: 10, z1: 99 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_memorial_stele_inscription',
    role: 'text',
    label: '研读初代考工探险队生态忌讳石碑',
    approachLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 40) }),
    contactLocal: Object.freeze({ position: staticPos(68, 26, 30) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 46) }),
  }),
  Object.freeze({
    id: 'sock_kerosene_reserve_crates',
    role: 'storage',
    label: '开启密封备用火油箱与补给木箱',
    approachLocal: Object.freeze({ position: staticPos(92, FLOOR_Y, 36) }),
    contactLocal: Object.freeze({ position: staticPos(104, FLOOR_Y + 8, 30) }),
    exitLocal: Object.freeze({ position: staticPos(88, FLOOR_Y, 42) }),
  }),
  Object.freeze({
    id: 'sock_vigil_stove_hearth',
    role: 'light',
    label: '添柴拨旺守夜火炉与营地长明灯',
    approachLocal: Object.freeze({ position: staticPos(40, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(29, FLOOR_Y + 7, 29) }),
    exitLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_lustration_basin_water',
    role: 'water',
    label: '掬取前庭纪念净水石盆清泉',
    approachLocal: Object.freeze({ position: staticPos(28, 2, 104) }),
    contactLocal: Object.freeze({ position: staticPos(28, 9, 95) }),
    exitLocal: Object.freeze({ position: staticPos(28, 2, 108) }),
  }),
  Object.freeze({
    id: 'sock_survey_map_clue',
    role: 'clue',
    label: '查看深井六十层勘测羊皮地图台',
    approachLocal: Object.freeze({ position: staticPos(90, FLOOR_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(102, FLOOR_Y + 9, 60) }),
    exitLocal: Object.freeze({ position: staticPos(84, FLOOR_Y, 60) }),
  }),
  Object.freeze({
    id: 'sock_porch_watch_bell',
    role: 'control',
    label: '敲响门廊青铜探险队守望钟',
    approachLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 90) }),
    contactLocal: Object.freeze({ position: staticPos(68, 42, 88) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 96) }),
  }),
  Object.freeze({
    id: 'sock_expedition_plaque_control',
    role: 'control',
    label: '拨动门侧初代远征徽记木牌',
    approachLocal: Object.freeze({ position: staticPos(122, 2, 92) }),
    contactLocal: Object.freeze({ position: staticPos(123, 28, 85) }),
    exitLocal: Object.freeze({ position: staticPos(124, 2, 96) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_expedition_memorial_camps',
  variantId: 'p4s2_expedition_memorial_camp',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELL_NODE,
    node: BELL_NODE,
    label: '门廊青铜探险队守望钟',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.09,
    speed: 1.15,
    phase: 0.2,
    pivot: staticVec3(68, 46, 88),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊青铜罗盘测风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.36,
    speed: 1.1,
    phase: 0.7,
    pivot: staticVec3(68, 80, 50),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '远征队徽记铁链挂牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.12,
    speed: 1.3,
    phase: 1.4,
    pivot: staticVec3(123, 32, 85),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_memorial_stele_text',
      kind: 'text',
      socket: 'sock_memorial_stele_inscription',
      at: staticVec3(68, 26, 30),
    }),
    Object.freeze({
      id: 'port_kerosene_crates_storage',
      kind: 'storage',
      socket: 'sock_kerosene_reserve_crates',
      slots: 16,
      accepts: Object.freeze(['kerosene_canister', 'flare_rod', 'ration_pack', 'survey_chalk']),
      at: staticVec3(104, FLOOR_Y + 8, 30),
    }),
    Object.freeze({
      id: 'port_vigil_stove_light',
      kind: 'light',
      socket: 'sock_vigil_stove_hearth',
      at: staticVec3(29, FLOOR_Y + 7, 29),
    }),
    Object.freeze({
      id: 'port_lustration_basin_water',
      kind: 'water',
      socket: 'sock_lustration_basin_water',
      at: staticVec3(28, 9, 95),
    }),
    Object.freeze({
      id: 'port_survey_map_clue',
      kind: 'clue',
      socket: 'sock_survey_map_clue',
      at: staticVec3(102, FLOOR_Y + 9, 60),
    }),
    Object.freeze({
      id: 'port_porch_watch_bell_control',
      kind: 'control',
      socket: 'sock_porch_watch_bell',
      node: BELL_NODE,
      at: staticVec3(68, 42, 88),
    }),
    Object.freeze({
      id: 'port_expedition_plaque_control',
      kind: 'control',
      socket: 'sock_expedition_plaque_control',
      node: SIGN_NODE,
      at: staticVec3(123, 28, 85),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '古探险队碑营',
  nameEn: 'First-Expedition Stele Basecamp Lodge',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  familyId: 'deepwell_expedition_memorial_camps',
  variantId: 'p4s2_expedition_memorial_camp',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(26 * VS),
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
    roughness: 0.78,
    metalness: 0.32,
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

  // VoxelV3SurfaceCraft procedural Bronze-Aqua Expedition Memorial Camp palette (15 distinct surfaces)
  const C_GRANITE_DARK = paint('ashlar', 0x3b4248);
  const C_GRANITE_MID = paint('ashlar', 0x5c666e);
  const C_GRANITE_LIGHT = paint('ashlar', 0x869096);
  const C_STELE_SLATE = paint('ashlar', 0x2f353b);
  const C_DAMP_MOSS = paint('plaster', 0x456352);
  const C_TIMBER_DARK = paint('timber', 0x402d1f);
  const C_TIMBER_MID = paint('timber', 0x694b33);
  const C_TIMBER_WARM = paint('timber', 0x8c6644);
  const C_SHINGLE_DARK = paint('tile', 0x352c26);
  const C_SHINGLE_MID = paint('tile', 0x52443a);
  const C_VERDIGRIS = paint('metal', 0x457d73);
  const C_BRONZE_DARK = paint('metal', 0x614c2b);
  const C_BRONZE_GOLD = paint('metal', 0xc2984a);
  const C_IRON = paint('metal', 0x2c3138);
  const C_PARCHMENT = paint('silk', 0xc9bc9a);

  const A = facadePlan.a; // 16
  const B = facadePlan.b; // 120
  const C = facadePlan.c; // 16
  const DW = facadePlan.d; // 84

  // 1. Solid Grounded Cut-Granite Memorial Plinth (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(8, 0, 8, 128, 2, 104, C_GRANITE_DARK);
  g.box(A - 2, 3, C - 2, B + 2, FLOOR_Y, DW + 4, C_GRANITE_MID);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_GRANITE_LIGHT);
  // Central memorial paving runner & moss skirt accents
  g.box(54, FLOOR_Y, 32, 82, FLOOR_Y, DW, C_GRANITE_MID);
  g.box(58, FLOOR_Y, 34, 78, FLOOR_Y, DW, C_GRANITE_LIGHT);
  for (let z = C; z <= DW; z += 12) {
    g.box(10, 1, z, 13, 3, Math.min(z + 4, DW), C_DAMP_MOSS);
    g.box(123, 1, z, 126, 3, Math.min(z + 4, DW), C_DAMP_MOSS);
  }

  // 2. Front (+Z) Stepped Memorial Approach Stairs (`x = 50..86, z = 85..96`) & Twin Vigil Braziers
  for (let step = 0; step < 4; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const z0 = DW + 2 + step * 3;
    const z1 = z0 + 2;
    g.box(50 - step, 0, z0, 86 + step, Math.max(2, syTop), z1, step % 2 === 0 ? C_GRANITE_LIGHT : C_GRANITE_MID);
  }
  for (const bx of [44, 92]) {
    g.box(bx - 3, 2, DW + 5, bx + 3, FLOOR_Y + 4, DW + 11, C_GRANITE_DARK);
    g.box(bx - 4, FLOOR_Y + 4, DW + 4, bx + 4, FLOOR_Y + 5, DW + 12, C_GRANITE_LIGHT);
    g.box(bx - 2, FLOOR_Y + 6, DW + 6, bx + 2, FLOOR_Y + 9, DW + 10, C_BRONZE_DARK);
    g.box(bx - 3, FLOOR_Y + 9, DW + 5, bx + 3, FLOOR_Y + 11, DW + 11, C_BRONZE_GOLD);
    g.box(bx - 1, FLOOR_Y + 10, DW + 7, bx + 1, FLOOR_Y + 12, DW + 9, 0xffbd59, 'emissive_glow');
  }

  // 3. Forecourt Dry-Carved Granite Memorial Lustration Basin (`x = 18..38, z = 88..102, y = 2..10`)
  g.box(18, 2, 88, 38, 10, 102, C_GRANITE_MID);
  g.box(17, 9, 87, 39, 10, 103, C_GRANITE_LIGHT);
  // Genuine hollow dry-stone cavity (ZERO static water voxels; waterLayout v2 fills this)
  g.clearBox(21, 5, 91, 35, 10, 99);
  // Patinated bronze seepage spout pier on back rim of basin
  g.box(25, 2, 85, 31, 16, 88, C_GRANITE_DARK);
  g.box(27, 13, 88, 29, 15, 92, C_VERDIGRIS);

  // 4. Cut-Stone Dwarf Walls (`y = 8..24`) & Braced Heavy-Timber Colonnade Walls (`y = 24..50`)
  // Lower stone dwarf walls
  g.box(A, FLOOR_Y, C, B, 24, C + 4, C_GRANITE_MID);
  g.box(A, FLOOR_Y, DW - 4, B, 24, DW, C_GRANITE_MID);
  g.box(A, FLOOR_Y, C, A + 4, 24, DW, C_GRANITE_MID);
  g.box(B - 4, FLOOR_Y, C, B, 24, DW, C_GRANITE_MID);
  // Upper timber-and-plaster infill walls
  g.box(A, 25, C, B, PLATE_Y, C + 4, C_TIMBER_MID);
  g.box(A, 25, DW - 4, B, PLATE_Y, DW, C_TIMBER_MID);
  g.box(A, 25, C, A + 4, PLATE_Y, DW, C_TIMBER_MID);
  g.box(B - 4, 25, C, B, PLATE_Y, DW, C_TIMBER_MID);

  // Corner weathered-iron-shield posts & exterior vertical timber framing
  for (const px of [A, 42, 94, B]) {
    g.box(px - 2, FLOOR_Y, C - 2, px + 2, PLATE_Y + 2, C + 4, C_TIMBER_DARK);
    g.box(px - 2, FLOOR_Y, DW - 4, px + 2, PLATE_Y + 2, DW + 2, C_TIMBER_DARK);
  }
  for (const pz of [34, 50, 66]) {
    g.box(A - 2, FLOOR_Y, pz - 2, A + 4, PLATE_Y + 2, pz + 2, C_TIMBER_DARK);
    g.box(B - 4, FLOOR_Y, pz - 2, B + 2, PLATE_Y + 2, pz + 2, C_TIMBER_DARK);
  }
  // Horizontal timber stringcourse & wall-plate cornice
  g.box(A - 2, 24, C - 2, B + 2, 26, DW + 2, C_TIMBER_DARK);
  g.clearBox(A + 5, 24, C + 5, B - 5, 26, DW - 5);

  // 5. Front (+Z) Monumental Arched Memorial Portal (`x = 55..80, y = 9..39`)
  g.clearBox(55, FLOOR_Y + 1, DW - 6, 80, 28, DW + 3);
  for (let y = 29; y <= 41; y += 1) {
    const dy = y - 28;
    const hw = Math.round(13 * Math.sqrt(Math.max(0, 1 - (dy / 13) * (dy / 13))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 6, CX + hw - 1, y, DW + 3);
    }
  }
  const frontStamp = wallFrame(g, 'front', DW);
  archRing(frontStamp, {
    center: CX,
    spring: 28,
    radius: 13,
    thickness: 3,
    depth: 5,
    stone: C_GRANITE_LIGHT,
    joint: C_GRANITE_DARK,
    key: C_BRONZE_GOLD,
  });

  // 6. 6 Wood-Mullioned Real-Glass Windows (`glassPanes`)
  const glassRecords = [];
  // Front flank twin windows (`x = 24..36` & `x = 100..112`)
  for (const [wid, x0, x1] of [['win_front_west', 24, 36], ['win_front_east', 100, 112]]) {
    g.clearBox(x0, 27, DW - 5, x1, 39, DW + 1);
    g.box(x0 - 1, 25, DW - 4, x1 + 1, 26, DW + 1, C_GRANITE_LIGHT);
    g.box(x0 - 1, 40, DW - 4, x1 + 1, 41, DW + 1, C_TIMBER_DARK);
    g.box(Math.floor((x0 + x1) / 2), 27, DW - 3, Math.floor((x0 + x1) / 2), 39, DW - 2, C_IRON);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 33.5, z: DW - 2, w: 13 * VS, h: 13 * VS });
  }
  // West & East side windows (`z = 42..58`)
  for (const [wid, sx, gx] of [['win_west_side', A, A + 2], ['win_east_side', B - 4, B - 2]]) {
    g.clearBox(sx - 1, 27, 42, sx + 5, 39, 58);
    g.box(sx, 25, 41, sx + 4, 26, 59, C_GRANITE_LIGHT);
    g.box(sx, 40, 41, sx + 4, 41, 59, C_TIMBER_DARK);
    g.box(sx + 1, 27, 50, sx + 2, 39, 50, C_IRON);
    glassRecords.push({ id: wid, axis: 'x', x: gx, y: 33.5, z: 50.5, w: 17 * VS, h: 13 * VS });
  }
  // Rear flank twin windows (`x = 34..46` & `x = 90..102`)
  for (const [wid, x0, x1] of [['win_rear_west', 34, 46], ['win_rear_east', 90, 102]]) {
    g.clearBox(x0, 27, C - 1, x1, 39, C + 5);
    g.box(x0 - 1, 25, C - 1, x1 + 1, 26, C + 4, C_GRANITE_LIGHT);
    g.box(x0 - 1, 40, C - 1, x1 + 1, 41, C + 4, C_TIMBER_DARK);
    g.box(Math.floor((x0 + x1) / 2), 27, C + 2, Math.floor((x0 + x1) / 2), 39, C + 3, C_IRON);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 33.5, z: C + 2, w: 13 * VS, h: 13 * VS });
  }

  // 7. Walkable Interior: Central Expedition Memorial Stele, NW Vigil Stove, Kerosene Crates & Map Table
  // Central First-Expedition Memorial Stele (`x = 60..76, z = 23..31, y = 9..44`)
  g.box(58, FLOOR_Y + 1, 22, 78, FLOOR_Y + 4, 33, C_GRANITE_DARK);
  g.box(61, FLOOR_Y + 5, 24, 75, 40, 30, C_STELE_SLATE);
  g.box(63, 41, 25, 73, 44, 29, C_BRONZE_DARK);
  g.box(66, 45, 26, 70, 47, 28, C_BRONZE_GOLD);
  // Glowing carved rune inscription tablet embedded in stele front face (`emissive_rune` 4x8x2)
  g.box(66, 20, 29, 69, 32, 30, 0x5be3d8, 'emissive_rune');
  // Bronze relief side trim strips
  g.box(61, 16, 30, 62, 38, 31, C_BRONZE_GOLD);
  g.box(74, 16, 30, 75, 38, 31, C_BRONZE_GOLD);
  // Inscribed stone offering table in front of stele (`z = 35..41`)
  g.box(62, FLOOR_Y + 1, 35, 74, FLOOR_Y + 6, 40, C_GRANITE_MID);
  g.box(61, FLOOR_Y + 7, 34, 75, FLOOR_Y + 8, 41, C_GRANITE_LIGHT);

  // NW Hollow-Flue Vigil Stove & Chimney Stack (`x = 22..36, z = 22..34`)
  g.box(22, FLOOR_Y + 1, 22, 36, FLOOR_Y + 11, 34, C_GRANITE_DARK);
  g.clearBox(25, FLOOR_Y + 3, 26, 33, FLOOR_Y + 9, 34);
  g.box(27, FLOOR_Y + 3, 27, 30, FLOOR_Y + 5, 30, 0xe86c2a, 'emissive_glow');
  g.box(25, FLOOR_Y + 12, 23, 33, 84, 31, C_GRANITE_MID);
  g.box(24, 82, 22, 34, 84, 32, C_VERDIGRIS);

  // NE Brass-Bound Sealed Reserve Kerosene Crates (`x = 94..114, z = 22..38`)
  for (const [cx0, cz0, ch] of [[95, 23, 9], [105, 23, 11], [98, 32, 8]]) {
    g.box(cx0, FLOOR_Y + 1, cz0, cx0 + 7, FLOOR_Y + ch, cz0 + 6, C_TIMBER_WARM);
    g.box(cx0, FLOOR_Y + 3, cz0, cx0 + 7, FLOOR_Y + 4, cz0 + 6, C_BRONZE_GOLD);
    g.box(cx0, FLOOR_Y + ch - 2, cz0, cx0 + 7, FLOOR_Y + ch - 1, cz0 + 6, C_IRON);
  }

  // East Expedition Survey Map Table (`x = 94..112, z = 54..66`)
  g.box(94, FLOOR_Y + 1, 54, 112, FLOOR_Y + 7, 66, C_TIMBER_DARK);
  g.box(93, FLOOR_Y + 8, 53, 113, FLOOR_Y + 9, 67, C_TIMBER_WARM);
  g.box(97, FLOOR_Y + 10, 56, 108, FLOOR_Y + 10, 64, C_PARCHMENT);

  // 8. Pitched Wood-Shingle Gable Roof (`y = PLATE_Y..80`), Porch Gantry & Anchored Camp Lanterns
  g.box(A, PLATE_Y, C, B, PLATE_Y + 1, DW, C_TIMBER_DARK);
  for (let bx = A + 4; bx <= B - 4; bx += 14) {
    g.box(bx, PLATE_Y - 2, C - 4, bx + 2, PLATE_Y + 1, DW + 5, C_TIMBER_WARM);
  }
  for (let tier = 0; tier < 15; tier += 1) {
    const ry = PLATE_Y + 2 + tier * 2;
    const insetZ = Math.min(34, tier * 2 + Math.floor(tier * 0.4));
    const insetX = Math.min(12, Math.floor(tier * 0.8));
    const x0 = A - 4 + insetX;
    const x1 = B + 4 - insetX;
    const z0 = C - 4 + insetZ;
    const z1 = DW + 5 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, tier % 2 === 0 ? C_SHINGLE_MID : C_SHINGLE_DARK);
    }
  }
  // Ridge beam, verdigris cap & bronze crest finials (`y = 78..83`)
  g.box(24, 78, 48, 112, 80, 52, C_VERDIGRIS);
  g.box(22, 80, 48, 26, 84, 52, C_BRONZE_GOLD);
  g.box(110, 80, 48, 114, 84, 52, C_BRONZE_GOLD);

  // Front porch bell-mount gable beam (`x = 65..71, y = 47..52, z = DW..DW+6`)
  g.box(65, 48, DW - 2, 71, 52, DW + 6, C_TIMBER_DARK);
  g.box(66, 47, DW + 3, 70, 48, DW + 5, C_BRONZE_GOLD);

  // Front-east expedition sign iron bracket (`x = B..B+6, y = 32..35, z = DW..DW+2`)
  g.box(B - 1, 33, DW, B + 6, 35, DW + 2, C_IRON);
  g.box(B, 28, DW, B + 2, 33, DW + 2, C_IRON);

  // 4 Physically Anchored Hanging Camp Copper Lanterns (`emissive_glow` 2x3x2, stems up to PLATE_Y+2)
  const campLanterns = [
    [22, DW + 3],
    [114, DW + 3],
    [22, C - 3],
    [114, C - 3],
  ];
  for (const [lx, lz] of campLanterns) {
    g.box(lx, 43, lz, lx + 1, PLATE_Y + 2, lz + 1, C_IRON);
    g.box(lx - 1, 43, lz - 1, lx + 2, 44, lz + 2, C_BRONZE_GOLD);
    g.box(lx, 40, lz, lx + 1, 42, lz + 1, 0xffd578, 'emissive_glow');
    g.box(lx - 1, 39, lz - 1, lx + 2, 39, lz + 2, C_BRONZE_DARK);
  }

  // Banner mounting bronze crossbars physically anchored to front & side walls
  for (const bx of [40, 96]) {
    g.box(bx - 4, 46, DW, bx + 4, 47, DW + 3, C_BRONZE_GOLD);
  }
  g.box(A - 3, 44, 60, A, 45, 72, C_TIMBER_WARM);
  g.box(B, 44, 60, B + 3, 45, 72, C_TIMBER_WARM);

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
    tint: 0xffd992,
    opacity: 0.44,
  }));

  // 4 expedition banners & canvas windbreak curtains (clothParts with tint, pin: 'top', amplitude, phase)
  const clothParts = [
    {
      id: 'expedition_banner_front_west',
      position: [wx(40), wy(36.5), wz(DW + 2.8)],
      size: [r3(7 * VS), r3(19 * VS)],
      rotation: [0, 0, 0],
      tint: 0x3b6e68,
      pin: 'top',
      amplitude: 0.045,
      phase: 0.3,
    },
    {
      id: 'expedition_banner_front_east',
      position: [wx(96), wy(36.5), wz(DW + 2.8)],
      size: [r3(7 * VS), r3(19 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc28a38,
      pin: 'top',
      amplitude: 0.045,
      phase: 1.8,
    },
    {
      id: 'camp_windbreak_west',
      position: [wx(A - 2.6), wy(36), wz(66)],
      size: [r3(11 * VS), r3(16 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa89b7e,
      pin: 'top',
      amplitude: 0.035,
      phase: 0.9,
    },
    {
      id: 'camp_windbreak_east',
      position: [wx(B + 2.6), wy(36), wz(66)],
      size: [r3(11 * VS), r3(16 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa89b7e,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.2,
    },
  ];

  // Strict v2 waterLayout for forecourt dry-carved memorial lustration basin
  const waterLayout = {
    version: 2,
    pools: [
      {
        id: 'forecourt_memorial_lustration_basin',
        outlineXZ: [
          [wx(21), wz(91)],
          [wx(35.9), wz(91)],
          [wx(35.9), wz(99.9)],
          [wx(21), wz(99.9)],
        ],
        bottomY: wy(5.2),
        levelY: wy(9.0),
        rimY: wy(10.2),
        waveM: 0.012,
      },
    ],
    flows: [
      {
        id: 'memorial_basin_aquifer_spout',
        kind: 'pour',
        source: [wx(28), wy(13.8), wz(91.5)],
        receiver: 'forecourt_memorial_lustration_basin',
        landingXZ: [wx(28), wz(93.5)],
        widthM: r3(1.5 * VS),
      },
    ],
  };

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(36), wz(DW + 4)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(80), wz(50)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(B + 3.5), wy(22), wz(DW + 1)],
    },
  ];

  const handle = finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.84,
      metalness: 0.18,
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
  // 1. Porch bronze expedition watch bell (`8x12x8`)
  const bellGrid = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  bellGrid.box(3, 8, 3, 4, 11, 4, C_IRON);
  bellGrid.box(2, 5, 2, 5, 7, 5, C_BRONZE_DARK);
  bellGrid.box(1, 2, 1, 6, 4, 6, C_BRONZE_GOLD);
  bellGrid.box(3, 0, 3, 4, 2, 4, C_IRON);

  const bellNode = buildKineticSubNode(
    BELL_NODE,
    bellGrid,
    [wx(CX), wy(36), wz(DW + 4)],
    lodLevel
  );

  // 2. Ridge compass-rose survey wind vane (`12x10x4`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, C_IRON);
  vaneGrid.box(1, 6, 1, 10, 7, 2, C_BRONZE_GOLD);
  vaneGrid.box(8, 5, 1, 11, 8, 2, C_VERDIGRIS);
  vaneGrid.box(0, 6, 1, 2, 7, 2, C_BRONZE_DARK);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(80), wz(50)],
    lodLevel
  );

  // 3. Hanging iron-chained expedition emblem plaque sign (`8x12x4`)
  const signGrid = new VoxelCraftGrid(8, 12, 4, { voxelSizeMeters: VS });
  signGrid.box(1, 8, 1, 1, 11, 2, C_IRON);
  signGrid.box(6, 8, 1, 6, 11, 2, C_IRON);
  signGrid.box(0, 1, 1, 7, 8, 2, C_TIMBER_DARK);
  signGrid.box(1, 2, 0, 6, 7, 3, C_TIMBER_WARM);
  signGrid.box(3, 3, 0, 4, 6, 3, C_VERDIGRIS);

  const signNode = buildKineticSubNode(
    SIGN_NODE,
    signGrid,
    [wx(B + 3.5), wy(22), wz(DW + 1)],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    bellNode,
    vaneNode,
    signNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;
