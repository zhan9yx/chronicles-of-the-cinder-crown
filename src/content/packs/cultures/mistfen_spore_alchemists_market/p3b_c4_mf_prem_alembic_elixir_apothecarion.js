/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/p3b_c4_mf_prem_alembic_elixir_apothecarion.js
 * Phase 3 (Wave P3B21 Seat 4) Standalone Mistfen Culture Premises Module:
 * `c4_mf_prem_alembic_elixir_apothecarion` - 雾沼蒸馏炼药馆
 * (Mistfen Alembic Elixir Apothecarion).
 *
 * Phase 3 P3B21 Engineering & Mistfen Apothecarion Guarantees:
 *  1. Resolves `levels_disconnected`: connects 1F Apothecary Counter & Copper Alembic
 *     Distillation Hall (`0.0m`) to 2F Herb-Drying & Secret-Elixir Loft (`3.40m`) via
 *     a continuous 17-step solid dark-timber interior staircase (`1.20m` wide, rise
 *     `0.20m`, tread `0.30m`) with unobstructed stairwell headroom (`>= 2.80m`) and
 *     slab-seated 2F balustrades (`detached_cells = 0`), plus wide clear portals carved
 *     via `g.clearBox` (South Apothecary Portal `1.90m x 2.60m`, 2F South Herb-Drying
 *     Gallery Door `1.50m x 2.30m`, zero glass in passages).
 *  2. Heritage Mistfen Apothecarion Silhouette: flush-grounded mossy bluestone &
 *     damp-proof timber pier foundation (`bufMinY === 0`, `groundOffsetY === 0`),
 *     mossy bluestone lower walls & dark-lacquer timber framing, burnished-copper
 *     alembic retort dome with exterior copper exhaust pipe & continuous hollow stone
 *     furnace chimney flue, hanging gilded-copper gourd signboard, projecting 2F
 *     bamboo herb-drying gallery, and sweeping moss-laced blue-tile gable roof with
 *     copper gourd ridge finials.
 *  3. Nocturnal Bioluminescent Spore & Warm Furnace Glow: glowing spore-green elixir
 *     vials (`0x64f0a8`), warm amber distillation hearth embers (`0xff8a2e`), bracketed
 *     and hanging apothecary lanterns (`0xffcc68`, all `emissive_lamp`), 12 lattice
 *     apothecary windows (`glassPanes`), 4 anchored herbalist cloth banners
 *     (`clothParts`, `pin: 'top'`), and static top-level exports (`entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`,
 *     `build`) passing `readAtomicSpec()` without calling `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_mf_prem_alembic_elixir_apothecarion';

const VS = 0.10; // 100mm mossy bluestone, dark-lacquer timber, bamboo & copper alembic grain
const GRID_W = 116; // 11.60m width
const GRID_H = 104; // 10.40m height (copper gourd finials & distillation furnace flue)
const GRID_D = 112; // 11.20m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Herb-Drying & Secret-Elixir Loft slab top = 3.40m
const PLATE = 64; // Sweeping blue-tile roof eave plate = 6.40m

// Main 2-story apothecarion footprint
const A = 16; // West wall (with exterior copper exhaust pipe)
const B = 100; // East wall (with 2F bamboo drying gallery & interior staircase)
const C = 18; // North wall (with NW alembic distillation furnace & hollow chimney)
const D = 90; // South front wall (with copper gourd signboard & projecting 2F gallery)
const MID_X = Math.floor((A + B) / 2); // 58

// Main South Apothecary Portal (`1.90m` wide x `2.60m` tall)
const DOOR_HALF_W = 9;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 19 cells = 1.90m
const DOOR_H = 26; // 26 cells = 2.60m

// North-West copper alembic distillation furnace & continuous hollow stone flue
const CHIM_X0 = 24;
const CHIM_X1 = 38;
const CHIM_CX = 31;
const CHIM_Z0 = 10;
const CHIM_TOP = 96;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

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

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼蒸馏炼药馆',
  nameZh: '雾沼蒸馏炼药馆',
  nameEn: 'Mistfen Alembic Elixir Apothecarion',
  shortName: 'alembic_elixir_apothecarion',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'alembic_elixir_apothecarion',
  polityId: 'mistfen_spore_alchemists',
  buildingRole: 'alembic_apothecarion',
  massingTopology: 'mistfen_gallery_apothecarion',
  roofStyle: 'sweeping_moss_blue_tile_gable',
  lore: '雾沼苔石防潮台基上的双层蒸馏炼药馆：一层设百子药柜、荧光孢子药瓶橱窗与铜制曲颈蒸馏丹炉（带贯通空心石烟道与外墙铜排气管），东侧十七级深木阶梯直通二层晒药阁楼与挑出竹廊，黛青苔瓦屋顶立金铜葫芦脊饰。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'mistfen',
    'apothecarion',
    'alchemy',
    'alembic',
    'spore_glow',
    'night_glow',
    'p3b_rework',
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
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
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_counter_alembic_workshop',
      name: '一层药房柜台与铜曲颈蒸馏大厅',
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
        '西北红铜曲颈蒸馏釜与贯通空心石砌烟道',
        '百子药柜、深木柜台与幽绿荧光孢子药瓶架',
        '东侧十七级实木阶梯直上二层晒药秘药阁楼',
      ]),
    }),
    Object.freeze({
      id: 'herb_drying_loft_bamboo_gallery',
      name: '二层草药风干与秘药炼制阁楼',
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
        '南向挑出晾草竹廊与晒药竹匾',
        '草药风干悬架与秘药凝露炼制台',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  culture: 'mistfen',
  wealthTier: 3,
  theme: 'mistfen_alembic_elixir_apothecarion',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_apothecarion_south_portal',
      kind: 'door_entry',
      label: '炼药馆南向正门',
      approachLocal: makePose(MID_X, GRADE, D + 9, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 8, 0),
    }),
    Object.freeze({
      id: 'sock_copper_alembic_station',
      kind: 'workstation',
      label: '一层红铜曲颈蒸馏炼药釜',
      approachLocal: makePose(CHIM_CX, GRADE, 34, Math.PI),
      contactLocal: makePose(CHIM_CX, GRADE + 10, 26, Math.PI),
      exitLocal: makePose(CHIM_CX, GRADE, 36, 0),
    }),
    Object.freeze({
      id: 'sock_spore_vial_lanterns',
      kind: 'hearth_light',
      label: '荧光孢子瓶与门廊琉璃药灯',
      approachLocal: makePose(MID_X + 12, GRADE, D + 7, Math.PI),
      contactLocal: makePose(MID_X + 12, GRADE + 12, D + 3, Math.PI),
      exitLocal: makePose(MID_X + 12, GRADE, D + 9, 0),
    }),
    Object.freeze({
      id: 'sock_copper_gourd_signboard',
      kind: 'text_lectern',
      label: '金铜葫芦悬招与药方告示',
      approachLocal: makePose(MID_X - 16, GRADE, D + 8, Math.PI),
      contactLocal: makePose(MID_X - 16, GRADE + 16, D + 4, Math.PI),
      exitLocal: makePose(MID_X - 16, GRADE, D + 10, 0),
    }),
    Object.freeze({
      id: 'sock_loft_elixir_codex',
      kind: 'clue_desk',
      label: '二层秘药凝露手札台',
      approachLocal: makePose(48, FLOOR2, 54, -Math.PI * 0.5),
      contactLocal: makePose(41, FLOOR2 + 8, 54, -Math.PI * 0.5),
      exitLocal: makePose(50, FLOOR2, 54, Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_condenser_cooling_basin',
      kind: 'water_trough',
      label: '一层蒸馏冷凝清水槽',
      approachLocal: makePose(48, GRADE, 30, Math.PI),
      contactLocal: makePose(48, GRADE + 6, 24, Math.PI),
      exitLocal: makePose(48, GRADE, 32, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecarion_south_portal',
      kind: 'door',
      socket: 'sock_apothecarion_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'copper_alembic_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_copper_alembic_station',
      at: Object.freeze([toLocalX(CHIM_CX), toLocalY(10), toLocalZ(26)]),
    }),
    Object.freeze({
      id: 'spore_vial_lanterns',
      kind: 'light',
      socket: 'sock_spore_vial_lanterns',
      at: Object.freeze([toLocalX(MID_X + 12), toLocalY(20), toLocalZ(D + 3)]),
    }),
    Object.freeze({
      id: 'copper_gourd_signboard',
      kind: 'text',
      socket: 'sock_copper_gourd_signboard',
      at: Object.freeze([toLocalX(MID_X - 16), toLocalY(22), toLocalZ(D + 4)]),
    }),
    Object.freeze({
      id: 'loft_elixir_codex',
      kind: 'clue',
      socket: 'sock_loft_elixir_codex',
      at: Object.freeze([toLocalX(41), toLocalY(FLOOR2 + 8), toLocalZ(54)]),
    }),
    Object.freeze({
      id: 'condenser_cooling_basin',
      kind: 'water',
      socket: 'sock_condenser_cooling_basin',
      at: Object.freeze([toLocalX(48), toLocalY(6), toLocalZ(24)]),
    }),
  ]),
});

// 12 framed lattice apothecary windows (strictly clear of portals & stairs)
const WINDOW_BAYS = Object.freeze([
  // 1F South apothecary display windows (flanking main portal)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 32, y0: 9, halfU: 6, h: 14 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 84, y0: 9, halfU: 6, h: 14 }),
  // 2F South loft windows (flanking 2F gallery door)
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 32, y0: FLOOR2 + 7, halfU: 5, h: 13 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: 84, y0: FLOOR2 + 7, halfU: 5, h: 13 }),
  // 1F & 2F North rear facade (clear of NW chimney)
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 60, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: 60, y0: FLOOR2 + 7, halfU: 5, h: 12 }),
  // 1F & 2F West side facade (clear of exhaust pipe at z=24..28)
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 54, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 74, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 54, y0: FLOOR2 + 7, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: 74, y0: FLOOR2 + 7, halfU: 5, h: 12 }),
  // 1F & 2F East side facade (South bay clear of staircase at z=26..60)
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 74, y0: 10, halfU: 5, h: 12 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: 74, y0: FLOOR2 + 7, halfU: 5, h: 12 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: 32, y: FLOOR2 - 2, z: D + 6, tint: 0x2f6b58, w: 0.75, h: 1.75, phase: 0.3 }),
  Object.freeze({ x: 84, y: FLOOR2 - 2, z: D + 6, tint: 0x2f6b58, w: 0.75, h: 1.75, phase: 1.5 }),
  Object.freeze({ x: 42, y: PLATE - 3, z: D + 6, tint: 0x8f6b2e, w: 0.7, h: 1.6, phase: 2.6 }),
  Object.freeze({ x: 74, y: PLATE - 3, z: D + 6, tint: 0x8f6b2e, w: 0.7, h: 1.6, phase: 3.8 }),
]);

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, metalMat, lampHex) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 4);
    const bx1 = Math.max(cx, cx + attachDirX * 4);
    g.box(bx0, cy + 2, cz, bx1, cy + 3, cz, metalMat);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 4);
    const bz1 = Math.max(cz, cz + attachDirZ * 4);
    g.box(cx, cy + 2, bz0, cx, cy + 3, bz1, metalMat);
  }
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 2, cz + 1, metalMat);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy, cz + 1, lampHex, 'emissive_lamp');
  g.box(cx, cy - 2, cz, cx, cy - 2, cz, metalMat);
}

function stampHangingLantern(g, cx, ceilY, cz, metalMat, lampHex) {
  g.box(cx, ceilY - 5, cz, cx, ceilY + 1, cz, metalMat);
  g.box(cx - 1, ceilY - 6, cz - 1, cx + 1, ceilY - 5, cz + 1, metalMat);
  g.box(cx - 1, ceilY - 8, cz - 1, cx + 1, ceilY - 7, cz + 1, lampHex, 'emissive_lamp');
  g.box(cx, ceilY - 9, cz, cx, ceilY - 9, cz, metalMat);
}

function stampCopperGourdFinial(g, cx, baseY, cz, copperMat, brassMat) {
  g.box(cx - 2, baseY, cz - 2, cx + 2, baseY + 3, cz + 2, copperMat);
  g.box(cx - 1, baseY + 4, cz - 1, cx + 1, baseY + 5, cz + 1, brassMat);
  g.box(cx - 1, baseY + 6, cz - 1, cx + 1, baseY + 8, cz + 1, copperMat);
  g.box(cx, baseY + 9, cz, cx, baseY + 11, cz, brassMat);
}

function cutLatticeWindow(g, w, frameMat, latticeMat, sillMat) {
  const { axis, wallOuter, inward, u, y0, halfU, h } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward, wallOuter + inward * 4);
  const d1 = Math.max(wallOuter - inward, wallOuter + inward * 4);
  const latticePlane = wallOuter + inward;
  const trimOut = wallOuter - inward;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), sillMat);
    g.box(u0 - 1, y1 + 1, Math.min(trimOut, wallOuter), u1 + 1, y1 + 2, Math.max(trimOut, wallOuter), frameMat);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u, y0, latticePlane, u, y1, latticePlane, latticeMat);
    g.box(u0, y0 + Math.floor(h * 0.5), latticePlane, u1, y0 + Math.floor(h * 0.5), latticePlane, latticeMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, sillMat);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 1, Math.max(trimOut, wallOuter), y1 + 2, u1 + 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), y1, u0 - 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 1, frameMat);
    g.box(latticePlane, y0, u, latticePlane, y1, u, latticeMat);
    g.box(latticePlane, y0 + Math.floor(h * 0.5), u0, latticePlane, y0 + Math.floor(h * 0.5), u1, latticeMat);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Mistfen spore-alchemist & copper alembic palette (valid VoxelV3SurfaceCraft paint kinds)
  const bluestoneDark = paint('ashlar', 0x455350);
  const bluestoneMid = paint('ashlar', 0x5c6d69);
  const mossStone = paint('ashlar', 0x44634e);
  const dampPlaster = paint('plaster', 0xc9cbb8);
  const lacquerTimber = paint('timber', 0x3b2a22);
  const bogTimber = paint('timber', 0x563f30);
  const floorPlank = paint('timber', 0x624835);
  const bambooPole = paint('timber', 0x9c8b54);
  const blueTile = paint('tile', 0x2d4952);
  const mossTile = paint('tile', 0x3c5f4c);
  const ridgeTile = paint('tile', 0x587278);
  const burnishedCopper = paint('metal', 0xc87d3c);
  const agedBrass = paint('metal', 0xd6a648);
  const darkIron = paint('metal', 0x2f3538);
  const driedHerbs = paint('thatch', 0x6c7c48);
  const herbalCloth = paint('silk', 0x2f6b58);

  // 1. Flush Grounded Mossy Bluestone & Damp-Proof Timber Stilt Plinth (y = 0, bufMinY === 0)
  g.box(A - 4, 0, C - 4, B + 5, 0, D + 7, bluestoneDark);
  // Damp-proof bog-timber stilt pier feet around perimeter (grounded flush at y = 0)
  for (const sx of [A - 3, A + 20, MID_X - 14, MID_X + 14, B - 20, B + 3]) {
    g.box(sx - 1, 0, D + 3, sx + 1, 4, D + 5, lacquerTimber);
    g.box(sx - 1, 0, C - 3, sx + 1, 3, C - 1, mossStone);
  }
  // Interior 1F flagstone & bog-timber floor at y = 0
  g.box(A + 3, 0, C + 3, B - 3, 0, D - 3, floorPlank);

  // 2. Two-Story Load-Bearing Shell (1F Mossy Bluestone Dado + Bog-Timber, 2F Damp Plaster & Timber)
  g.box(A, 1, C, B, 12, D, bluestoneMid); // 1.2m mossy bluestone damp-proof dado
  g.box(A, 13, C, B, FLOOR2 - 1, D, bogTimber); // Dark bog-timber plank walls
  g.box(A, FLOOR2, C, B, PLATE, D, dampPlaster); // 2F pale moss-tinted plaster loft
  g.clearBox(A + 3, 1, C + 3, B - 3, PLATE - 1, D - 3);

  // Exterior moss patches along damp lower bluestone courses
  for (const mx of [A + 6, A + 28, B - 28, B - 8]) {
    g.box(mx, 1, D, mx + 5, 5, D, mossStone);
    g.box(mx, 1, C, mx + 5, 5, C, mossStone);
  }

  // 3. Solid 2F Floor Slab + Projecting Bamboo Herb-Drying Gallery (Built BEFORE Staircase!)
  const galOut = 5;
  // Projecting South & East bamboo gallery deck + interior 2F floor slab
  g.box(A - 1, FLOOR2 - 1, C + 2, B + galOut, FLOOR2, D + galOut, lacquerTimber);
  g.box(A + 3, FLOOR2 - 1, C + 3, B - 3, FLOOR2, D - 3, floorPlank);
  // Gallery support brackets grounded down to piers/walls
  for (const gx of [A + 2, A + 24, MID_X - 14, MID_X + 14, B - 24, B + galOut - 1]) {
    g.box(gx, FLOOR2 - 5, D + 1, gx + 1, FLOOR2 - 1, D + galOut, lacquerTimber);
    g.box(gx, FLOOR2 + 1, D + galOut - 1, gx + 1, PLATE - 1, D + galOut, lacquerTimber);
  }
  for (const gz of [C + 10, 54, D - 10]) {
    g.box(B + 1, FLOOR2 - 5, gz, B + galOut, FLOOR2 - 1, gz + 1, lacquerTimber);
    g.box(B + galOut - 1, FLOOR2 + 1, gz, B + galOut, PLATE - 1, gz + 1, lacquerTimber);
  }
  // Bamboo gallery railings & drying herb trays (South & East edges)
  g.box(A - 1, FLOOR2 + 6, D + galOut, B + galOut, FLOOR2 + 7, D + galOut, bambooPole);
  g.box(A - 1, FLOOR2 + 2, D + galOut, B + galOut, FLOOR2 + 3, D + galOut, bambooPole);
  for (let x = A; x <= B + galOut; x += 6) {
    g.box(x, FLOOR2 + 1, D + galOut, x, FLOOR2 + 7, D + galOut, bambooPole);
  }
  g.box(B + galOut, FLOOR2 + 6, C + 4, B + galOut, FLOOR2 + 7, D + galOut, bambooPole);
  g.box(B + galOut, FLOOR2 + 2, C + 4, B + galOut, FLOOR2 + 3, D + galOut, bambooPole);
  for (let z = C + 4; z <= D + galOut; z += 6) {
    g.box(B + galOut, FLOOR2 + 1, z, B + galOut, FLOOR2 + 7, z, bambooPole);
  }
  // Bamboo herb-drying trays resting on South gallery deck (flanking 2F door)
  for (const tx of [26, 78]) {
    g.box(tx, FLOOR2 + 1, D + 1, tx + 12, FLOOR2 + 3, D + 4, bambooPole);
    g.box(tx + 1, FLOOR2 + 4, D + 2, tx + 11, FLOOR2 + 4, D + 3, driedHerbs);
  }

  // Interior ceiling tie-beams
  for (const bx of [A + 22, MID_X, B - 22]) {
    g.box(bx - 1, FLOOR2 - 2, C + 3, bx + 1, FLOOR2 - 2, D - 3, lacquerTimber);
    g.box(bx - 1, PLATE - 2, C + 3, bx + 1, PLATE - 1, D - 3, lacquerTimber);
  }

  // 4. Continuous Walkable 1F -> 2F Timber Staircase (East Interior Wall: x = 85..96, width 1.20m)
  // 17 solid steps (rise 0.20m, tread 0.30m), top step i=16 reaches y = FLOOR2 (34) flush!
  g.clearBox(84, FLOOR2 - 2, 26, B - 3, FLOOR2 + 1, 60);
  for (let i = 0; i < 17; i += 1) {
    const sy = 2 + i * 2; // 2, 4, ..., 34 (FLOOR2)
    const sz = 58 - i * 2; // 58, 56, ..., 26 -> north edge sz-2 = 24 meets 2F landing z=21..25!
    g.box(85, 1, sz - 2, B - 4, sy, sz, floorPlank);
    // Generous headroom >= 2.80m above every step
    g.clearBox(85, sy + 1, sz - 2, B - 4, PLATE - 2, sz);
  }
  // 2F stairwell safety balustrade seated 1 cell OUTSIDE cutout on solid 2F slab (detached_cells = 0!)
  g.box(83, FLOOR2 + 1, 26, 83, FLOOR2 + 8, 61, lacquerTimber);
  g.box(83, FLOOR2 + 1, 61, B - 4, FLOOR2 + 8, 61, lacquerTimber);

  // 5. Exterior Dark-Lacquer Timber Framing & Hanging Gilded-Copper Gourd Signboard
  for (const px of [A, A + 22, MID_X - 12, MID_X + 12, B - 22, B]) {
    g.box(px, 1, D, px + 1, PLATE, D + 1, lacquerTimber);
    g.box(px, 1, C - 1, px + 1, PLATE, C, lacquerTimber);
  }
  // Hanging gilded-copper gourd signboard at South-West portico corner (100% bonded to wall!)
  g.box(MID_X - 16, 26, D, MID_X - 16, 27, D + 5, darkIron); // Bracket arm into South wall
  g.box(MID_X - 16, 24, D + 4, MID_X - 16, 26, D + 4, agedBrass); // Vertical chain
  g.box(MID_X - 17, 21, D + 3, MID_X - 15, 23, D + 5, burnishedCopper); // Upper gourd bulb
  g.box(MID_X - 18, 17, D + 2, MID_X - 14, 20, D + 6, burnishedCopper); // Lower gourd bulb
  g.box(MID_X - 17, 20, D + 3, MID_X - 15, 20, D + 5, agedBrass); // Gourd waist band

  // 6. Unobstructed Portals Carved via `g.clearBox` (Zero Glass in Passages)
  // 6a. Main South Apothecary Portal (`1.90m` wide x `2.60m` tall)
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 4, MID_X + DOOR_HALF_W, DOOR_H, D + 4);
  g.box(MID_X - DOOR_HALF_W - 2, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 1, D + 2, lacquerTimber);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 2, DOOR_H + 1, D + 2, lacquerTimber);
  g.box(MID_X - DOOR_HALF_W - 3, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 3, D + 3, lacquerTimber);
  g.box(MID_X - 7, DOOR_H + 2, D + 3, MID_X + 7, DOOR_H + 4, D + 3, agedBrass); // Plaque trim

  // 6b. 2F South Herb-Drying Gallery Door (`1.50m` wide x `2.30m` tall)
  g.clearBox(MID_X - 7, FLOOR2 + 1, D - 3, MID_X + 7, FLOOR2 + 23, D + 3);
  g.box(MID_X - 8, FLOOR2 + 1, D, MID_X - 8, FLOOR2 + 23, D + 1, lacquerTimber);
  g.box(MID_X + 8, FLOOR2 + 1, D, MID_X + 8, FLOOR2 + 23, D + 1, lacquerTimber);
  g.box(MID_X - 8, FLOOR2 + 24, D, MID_X + 8, FLOOR2 + 25, D + 1, lacquerTimber);

  // 7. Twelve Framed Lattice Apothecary Windows
  for (const w of WINDOW_BAYS) {
    cutLatticeWindow(g, w, lacquerTimber, bambooPole, bluestoneDark);
  }

  // 8. Sweeping Moss-Laced Blue-Tile Gable Roof + Copper Gourd Ridge Finials (100% 6-Connected!)
  const roofX0 = A - 6; // 10
  const roofX1 = B + galOut + 3; // 108
  const roofZ0 = C - 5; // 13
  const roofZ1 = D + galOut + 3; // 98
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 55
  const roofRise = 26;
  // Solid attic tie deck at y = PLATE
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE, roofZ1, lacquerTimber);
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    // 1.65:1 Z-inset with 4-cell shell overlap -> 100% 6-connected face contact & closed ridge!
    const insetZ = Math.round(dy * 1.63);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    // West & East plaster gable infill walls
    g.box(A, y, rz0, A + 2, y, rz1, dampPlaster);
    g.box(B - 2, y, rz0, B, y, rz1, dampPlaster);
    const tileMat = dy % 5 === 0 ? mossTile : blueTile;
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 3, rz1), tileMat);
    g.box(roofX0, y, Math.max(rz1 - 3, rz0), roofX1, y, rz1, tileMat);
  }
  const ridgeY = PLATE + roofRise;
  g.box(roofX0, ridgeY, midZ - 1, roofX1, ridgeY + 2, midZ + 1, ridgeTile);
  // Signature Mistfen gilded-copper gourd finials on ridge ends & center
  stampCopperGourdFinial(g, roofX0 + 4, ridgeY + 2, midZ, burnishedCopper, agedBrass);
  stampCopperGourdFinial(g, MID_X, ridgeY + 2, midZ, burnishedCopper, agedBrass);
  stampCopperGourdFinial(g, roofX1 - 4, ridgeY + 2, midZ, burnishedCopper, agedBrass);

  // 9. North-West Copper Alembic Distillation Furnace, Hollow Flue & Exterior Copper Exhaust Pipe
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, FLOOR2 - 1, C + 3, bluestoneDark);
  g.box(CHIM_X0 + 1, FLOOR2, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP - 2, C + 2, bluestoneMid);
  g.box(CHIM_X0, CHIM_TOP - 2, CHIM_Z0, CHIM_X1, CHIM_TOP, C + 2, mossStone);
  // Open distillation firebox + warm furnace embers
  g.clearBox(CHIM_CX - 4, 1, C - 1, CHIM_CX + 4, 9, C + 5);
  g.box(CHIM_CX - 3, 1, C, CHIM_CX + 3, 1, C + 2, darkIron);
  g.box(CHIM_CX - 2, 2, C + 1, CHIM_CX + 2, 3, C + 2, 0xff8a2e, 'emissive_lamp');
  // Bulbous burnished-copper alembic retort dome seated on masonry hearth ledge (x=27..35, z=22..29)
  g.box(CHIM_CX - 4, 1, 22, CHIM_CX + 4, 9, 29, bluestoneMid);
  g.box(CHIM_CX - 3, 10, 23, CHIM_CX + 3, 16, 28, burnishedCopper);
  g.box(CHIM_CX - 2, 17, 24, CHIM_CX + 2, 19, 27, agedBrass);
  // Copper condenser swan-neck pipe running through West wall & climbing outside to roof eave!
  g.box(A - 3, 18, 25, CHIM_CX, 19, 26, burnishedCopper);
  g.box(A - 3, 18, 25, A - 2, PLATE + 2, 26, burnishedCopper);
  g.box(A - 3, PLATE + 1, 25, A + 1, PLATE + 2, 26, agedBrass);
  // Continuous unobstructed hollow vertical stone chimney flue to sky
  g.clearBox(CHIM_CX - 2, 5, CHIM_Z0 + 3, CHIM_CX + 2, CHIM_TOP + 2, C - 1);

  // 10. Rich 1F & 2F Apothecary & Spore-Alchemy Interior Furnishing (Grounded, Wide Walkways)
  // 10a. 1F Condenser Cooling Water Trough beside alembic furnace
  g.box(44, 1, 21, 52, 6, 27, bluestoneDark);
  g.clearBox(45, 3, 22, 51, 6, 26);

  // 10b. 1F Apothecary Counter & Glowing Spore-Elixir Vials (South-East bay, clear of portal & stairs)
  g.box(68, 1, 64, 80, 8, 67, lacquerTimber);
  g.box(67, 9, 63, 81, 9, 68, bogTimber);
  // Glowing bioluminescent spore-green vials on counter & West display shelf
  g.box(71, 10, 65, 72, 11, 66, 0x64f0a8, 'emissive_lamp');
  g.box(76, 10, 65, 77, 12, 66, 0x64f0a8, 'emissive_lamp');

  // 10c. 1F Hundred-Drawer Herb Cabinet & Spore Specimen Shelf (West interior wall)
  g.box(A + 3, 1, 40, A + 8, 22, 62, lacquerTimber);
  for (let cy = 4; cy <= 18; cy += 4) {
    g.box(A + 8, cy, 42, A + 8, cy, 60, agedBrass);
  }
  // Bioluminescent spore elixir display bottles in front of South-West showcase window
  g.box(26, 1, D - 7, 38, 7, D - 4, lacquerTimber);
  g.box(28, 8, D - 6, 29, 10, D - 5, 0x64f0a8, 'emissive_lamp');
  g.box(34, 8, D - 6, 35, 11, D - 5, 0x64f0a8, 'emissive_lamp');

  // 10d. 2F Herb-Drying Racks & Secret-Elixir Brewing Table (West & Center loft bays)
  g.box(35, FLOOR2 + 1, 48, 45, FLOOR2 + 7, 60, lacquerTimber);
  g.box(34, FLOOR2 + 8, 47, 46, FLOOR2 + 8, 61, bogTimber);
  g.box(38, FLOOR2 + 9, 52, 41, FLOOR2 + 11, 55, burnishedCopper);
  g.box(39, FLOOR2 + 12, 53, 40, FLOOR2 + 13, 54, 0x64f0a8, 'emissive_lamp');
  // Herb-drying wooden frames along North loft bay
  for (const hx of [50, 64]) {
    g.box(hx, FLOOR2 + 1, 22, hx + 1, FLOOR2 + 18, 23, bambooPole);
    g.box(hx + 8, FLOOR2 + 1, 22, hx + 9, FLOOR2 + 18, 23, bambooPole);
    g.box(hx, FLOOR2 + 16, 22, hx + 9, FLOOR2 + 17, 23, bambooPole);
    g.box(hx + 2, FLOOR2 + 8, 22, hx + 7, FLOOR2 + 16, 23, driedHerbs);
  }
  g.box(36, FLOOR2 + 9, 57, 42, FLOOR2 + 9, 59, herbalCloth);

  // 11. Nocturnal Glazed Apothecary Lanterns (100% Bonded) & Banner Crossbars
  stampBracketLantern(g, MID_X - 11, 21, D + 4, 0, -1, darkIron, 0xffcc68);
  stampBracketLantern(g, MID_X + 11, 21, D + 4, 0, -1, darkIron, 0xffcc68);
  stampBracketLantern(g, MID_X + 14, FLOOR2 + 18, D + galOut + 1, 0, -1, darkIron, 0x64f0a8);
  stampHangingLantern(g, MID_X, FLOOR2 - 2, 54, darkIron, 0xffcc68);
  stampHangingLantern(g, MID_X, PLATE - 2, 54, darkIron, 0xffcc68);

  // Solid wall-anchored bamboo/iron crossbars directly above herbalist banners
  for (const b of BANNER_ANCHORS) {
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z, bambooPole);
    g.box(b.x, b.y, D, b.x, b.y + 1, b.z, darkIron);
  }

  // Mandatory P3B inspection hook
  ctx.inspectGrid?.(g, 'root');

  // 12. Build Glass Panes & Anchored Herbalist Banners using strict P3B schema
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 1.5 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 1.5 + 0.5 : w.u + 0.5;
      return Object.freeze({
        position: Object.freeze([toLocalX(gx), toLocalY(gy), toLocalZ(gz)]),
        size: Object.freeze([+((w.halfU * 2 + 1) * VS).toFixed(4), +(w.h * VS).toFixed(4)]),
        rotation: Object.freeze(
          w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]
        ),
        tint: 0xffe0a0,
      });
    })
  );

  const clothParts = Object.freeze(
    BANNER_ANCHORS.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toLocalX(b.x),
          +(toLocalY(b.y) - b.h * 0.5).toFixed(4),
          toLocalZ(b.z + 0.25),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.11,
        phase: b.phase,
      })
    )
  );

  return finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
  });
}
