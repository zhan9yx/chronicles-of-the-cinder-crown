/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/p3b_c4_mf_prem_alembic_elixir_apothecarion.js
 * Phase 3 / U1A08 Variant B Sculpted Mistfen Culture Premises Module:
 * `c4_mf_prem_alembic_elixir_apothecarion` - 雾沼蒸馏炼药馆
 * (Mistfen Alembic Elixir Apothecarion).
 *
 * Variant B In-Place Sculpting Upgrade (VS = 0.0625m, 1/16m):
 *  1. Preserves continuous solid dark-timber 1F -> 2F interior staircase (`levels_disconnected = 0`),
 *     unobstructed South Apothecary Portal & 2F South Herb-Drying Gallery Door, mossy bluestone
 *     & damp-proof timber pier foundation, burnished-copper alembic retort dome with exterior
 *     copper exhaust pipe & continuous hollow stone chimney flue, hanging gilded-copper gourd
 *     signboard, projecting 2F bamboo herb-drying gallery, and sweeping moss-laced blue-tile roof.
 *  2. Adds `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) portal arches,
 *     four-sided stepped mossy bluestone/lacquer-timber corner piers, exposed eave rafters,
 *     and corbelled mossy stone chimney crown at 6.25cm resolution.
 *  3. Preserves nocturnal bioluminescent spore & warm furnace glow, 12 lattice windows
 *     (`glassPanes`), 4 anchored herbalist cloth banners (`clothParts`), and all static exports.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_mf_prem_alembic_elixir_apothecarion';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm (1/16m) mossy bluestone, dark-lacquer timber, bamboo & copper alembic grain
const GRID_W = 186; // 11.625m width (116 * 1.6)
const GRID_H = 166; // 10.375m height (104 * 1.6)
const GRID_D = 180; // 11.25m depth (112 * 1.6)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = sc(34); // 54 -> 3.375m 2F Herb-Drying & Secret-Elixir Loft
const PLATE = sc(64); // 102 -> 6.375m Sweeping blue-tile roof eave plate

// Main 2-story apothecarion footprint
const A = sc(16); // 26
const B = sc(100); // 160
const C = sc(18); // 29
const D = sc(90); // 144
const MID_X = Math.floor((A + B) / 2); // 93

// Main South Apothecary Portal (`1.9375m` wide x `2.625m` tall)
const DOOR_HALF_W = 15;
const DOOR_W = DOOR_HALF_W * 2 + 1; // 31 cells
const DOOR_H = sc(26); // 42 cells

// North-West copper alembic distillation furnace & continuous hollow stone flue
const CHIM_X0 = sc(24); // 38
const CHIM_X1 = sc(38); // 61
const CHIM_CX = 50;
const CHIM_Z0 = sc(10); // 16
const CHIM_TOP = sc(96); // 154

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function qPaint(fn) {
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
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
  lore: '雾沼苔石防潮台基上的双层蒸馏炼药馆：一层设百子药柜、荧光孢子药瓶橱窗与铜制曲颈蒸馏丹炉（带贯通空心石烟道与外墙铜排气管），东侧实木阶梯直通二层晒药阁楼与挑出竹廊，黛青苔瓦屋顶立金铜葫芦脊饰。',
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
    +((FLOOR2 - 3 - GRADE) * VS).toFixed(4),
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
        minX: toLocalX(A + 4),
        maxX: toLocalX(B - 4),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 4),
        maxZ: toLocalZ(D - 4),
      }),
      features: Object.freeze([
        '西北红铜曲颈蒸馏釜与贯通空心石砌烟道',
        '百子药柜、深木柜台与幽绿荧光孢子药瓶架',
        '东侧实木阶梯直上二层晒药秘药阁楼',
      ]),
    }),
    Object.freeze({
      id: 'herb_drying_loft_bamboo_gallery',
      name: '二层草药风干与秘药炼制阁楼',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 4),
        maxX: toLocalX(B - 4),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 4),
        maxZ: toLocalZ(D - 4),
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
      approachLocal: makePose(MID_X, GRADE, D + sc(9), Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - sc(8), 0),
    }),
    Object.freeze({
      id: 'sock_copper_alembic_station',
      kind: 'workstation',
      label: '一层红铜曲颈蒸馏炼药釜',
      approachLocal: makePose(CHIM_CX, GRADE, sc(34), Math.PI),
      contactLocal: makePose(CHIM_CX, GRADE + sc(10), sc(26), Math.PI),
      exitLocal: makePose(CHIM_CX, GRADE, sc(36), 0),
    }),
    Object.freeze({
      id: 'sock_spore_vial_lanterns',
      kind: 'hearth_light',
      label: '荧光孢子瓶与门廊琉璃药灯',
      approachLocal: makePose(MID_X + sc(12), GRADE, D + sc(7), Math.PI),
      contactLocal: makePose(MID_X + sc(12), GRADE + sc(12), D + sc(3), Math.PI),
      exitLocal: makePose(MID_X + sc(12), GRADE, D + sc(9), 0),
    }),
    Object.freeze({
      id: 'sock_copper_gourd_signboard',
      kind: 'text_lectern',
      label: '金铜葫芦悬招与药方告示',
      approachLocal: makePose(MID_X - sc(16), GRADE, D + sc(8), Math.PI),
      contactLocal: makePose(MID_X - sc(16), GRADE + sc(16), D + sc(4), Math.PI),
      exitLocal: makePose(MID_X - sc(16), GRADE, D + sc(10), 0),
    }),
    Object.freeze({
      id: 'sock_loft_elixir_codex',
      kind: 'clue_desk',
      label: '二层秘药凝露手札台',
      approachLocal: makePose(sc(48), FLOOR2, sc(54), -Math.PI * 0.5),
      contactLocal: makePose(sc(41), FLOOR2 + sc(8), sc(54), -Math.PI * 0.5),
      exitLocal: makePose(sc(50), FLOOR2, sc(54), Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_condenser_cooling_basin',
      kind: 'water_trough',
      label: '一层蒸馏冷凝清水槽',
      approachLocal: makePose(sc(48), GRADE, sc(30), Math.PI),
      contactLocal: makePose(sc(48), GRADE + sc(6), sc(24), Math.PI),
      exitLocal: makePose(sc(48), GRADE, sc(32), 0),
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
      at: Object.freeze([toLocalX(CHIM_CX), toLocalY(sc(10)), toLocalZ(sc(26))]),
    }),
    Object.freeze({
      id: 'spore_vial_lanterns',
      kind: 'light',
      socket: 'sock_spore_vial_lanterns',
      at: Object.freeze([toLocalX(MID_X + sc(12)), toLocalY(sc(20)), toLocalZ(D + sc(3))]),
    }),
    Object.freeze({
      id: 'copper_gourd_signboard',
      kind: 'text',
      socket: 'sock_copper_gourd_signboard',
      at: Object.freeze([toLocalX(MID_X - sc(16)), toLocalY(sc(22)), toLocalZ(D + sc(4))]),
    }),
    Object.freeze({
      id: 'loft_elixir_codex',
      kind: 'clue',
      socket: 'sock_loft_elixir_codex',
      at: Object.freeze([toLocalX(sc(41)), toLocalY(FLOOR2 + sc(8)), toLocalZ(sc(54))]),
    }),
    Object.freeze({
      id: 'condenser_cooling_basin',
      kind: 'water',
      socket: 'sock_condenser_cooling_basin',
      at: Object.freeze([toLocalX(sc(48)), toLocalY(sc(6)), toLocalZ(sc(24))]),
    }),
  ]),
});

// 12 framed lattice apothecary windows (strictly clear of portals & stairs)
const WINDOW_BAYS = Object.freeze([
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: sc(32), y0: sc(9), halfU: 9, h: 22 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: sc(84), y0: sc(9), halfU: 9, h: 22 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: sc(32), y0: FLOOR2 + sc(7), halfU: 8, h: 20 }),
  Object.freeze({ axis: 'z', wallOuter: D, inward: -1, u: sc(84), y0: FLOOR2 + sc(7), halfU: 8, h: 20 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: sc(60), y0: sc(10), halfU: 8, h: 19 }),
  Object.freeze({ axis: 'z', wallOuter: C, inward: 1, u: sc(60), y0: FLOOR2 + sc(7), halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: sc(54), y0: sc(10), halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: sc(74), y0: sc(10), halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: sc(54), y0: FLOOR2 + sc(7), halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: A, inward: 1, u: sc(74), y0: FLOOR2 + sc(7), halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: sc(74), y0: sc(10), halfU: 8, h: 19 }),
  Object.freeze({ axis: 'x', wallOuter: B, inward: -1, u: sc(74), y0: FLOOR2 + sc(7), halfU: 8, h: 19 }),
]);

const BANNER_ANCHORS = Object.freeze([
  Object.freeze({ x: sc(32), y: FLOOR2 - 3, z: D + 9, tint: 0x2f6b58, w: 0.75, h: 1.75, phase: 0.3 }),
  Object.freeze({ x: sc(84), y: FLOOR2 - 3, z: D + 9, tint: 0x2f6b58, w: 0.75, h: 1.75, phase: 1.5 }),
  Object.freeze({ x: sc(42), y: PLATE - 5, z: D + 9, tint: 0x8f6b2e, w: 0.7, h: 1.6, phase: 2.6 }),
  Object.freeze({ x: sc(74), y: PLATE - 5, z: D + 9, tint: 0x8f6b2e, w: 0.7, h: 1.6, phase: 3.8 }),
]);

function stampBracketLantern(g, cx, cy, cz, attachDirX, attachDirZ, metalMat, lampHex) {
  if (attachDirX !== 0) {
    const bx0 = Math.min(cx, cx + attachDirX * 6);
    const bx1 = Math.max(cx, cx + attachDirX * 6);
    g.box(bx0, cy + 3, cz, bx1, cy + 4, cz + 1, metalMat);
  } else if (attachDirZ !== 0) {
    const bz0 = Math.min(cz, cz + attachDirZ * 6);
    const bz1 = Math.max(cz, cz + attachDirZ * 6);
    g.box(cx, cy + 3, bz0, cx + 1, cy + 4, bz1, metalMat);
  }
  g.box(cx - 2, cy + 2, cz - 2, cx + 2, cy + 3, cz + 2, metalMat);
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy + 1, cz + 1, lampHex, 'emissive_lamp');
  g.box(cx - 1, cy - 3, cz - 1, cx + 1, cy - 3, cz + 1, metalMat);
}

function stampHangingLantern(g, cx, ceilY, cz, metalMat, lampHex) {
  g.box(cx, ceilY - 8, cz, cx, ceilY + 1, cz, metalMat);
  g.box(cx - 2, ceilY - 9, cz - 2, cx + 2, ceilY - 8, cz + 2, metalMat);
  g.box(cx - 1, ceilY - 12, cz - 1, cx + 1, ceilY - 10, cz + 1, lampHex, 'emissive_lamp');
  g.box(cx - 1, ceilY - 13, cz - 1, cx + 1, ceilY - 13, cz + 1, metalMat);
}

function stampCopperGourdFinial(g, cx, baseY, cz, copperMat, brassMat) {
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 5, cz + 3, copperMat);
  g.box(cx - 2, baseY + 6, cz - 2, cx + 2, baseY + 8, cz + 2, brassMat);
  g.box(cx - 2, baseY + 9, cz - 2, cx + 2, baseY + 12, cz + 2, copperMat);
  g.box(cx, baseY + 13, cz, cx + 1, baseY + 17, cz + 1, brassMat);
}

function cutLatticeWindow(g, w, frameMat, latticeMat, sillMat) {
  const { axis, wallOuter, inward, u, y0, halfU, h } = w;
  const u0 = u - halfU;
  const u1 = u + halfU;
  const y1 = y0 + h - 1;
  const d0 = Math.min(wallOuter - inward * 2, wallOuter + inward * 6);
  const d1 = Math.max(wallOuter - inward * 2, wallOuter + inward * 6);
  const latticePlane = wallOuter + inward * 2;
  const trimOut = wallOuter - inward * 2;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, Math.min(trimOut, wallOuter), u1 + 2, y0 - 1, Math.max(trimOut, wallOuter), sillMat);
    g.box(u0 - 2, y1 + 1, Math.min(trimOut, wallOuter), u1 + 2, y1 + 3, Math.max(trimOut, wallOuter), frameMat);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y1, Math.max(trimOut, wallOuter), frameMat);
    g.box(u, y0, latticePlane, u, y1, latticePlane, latticeMat);
    g.box(u0, y0 + Math.floor(h * 0.5), latticePlane, u1, y0 + Math.floor(h * 0.5), latticePlane, latticeMat);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 2, u0 - 2, Math.max(trimOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 2, Math.max(trimOut, wallOuter), y1 + 3, u1 + 2, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y1, u0 - 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 2, frameMat);
    g.box(latticePlane, y0, u, latticePlane, y1, u, latticeMat);
    g.box(latticePlane, y0 + Math.floor(h * 0.5), u0, latticePlane, y0 + Math.floor(h * 0.5), u1, latticeMat);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Mistfen spore-alchemist & copper alembic palette
  const rawBluestoneDark = paint('ashlar', 0x455350);
  const rawBluestoneMid = paint('ashlar', 0x5c6d69);
  const rawMossStone = paint('ashlar', 0x44634e);
  const rawDampPlaster = paint('plaster', 0xc9cbb8);
  const rawLacquerTimber = paint('timber', 0x3b2a22);
  const rawBogTimber = paint('timber', 0x563f30);
  const rawFloorPlank = paint('timber', 0x624835);
  const bambooPole = paint('timber', 0x9c8b54);
  const rawBlueTile = paint('tile', 0x2d4952);
  const rawMossTile = paint('tile', 0x3c5f4c);
  const ridgeTile = paint('tile', 0x587278);
  const burnishedCopper = paint('metal', 0xc87d3c);
  const agedBrass = paint('metal', 0xd6a648);
  const darkIron = paint('metal', 0x2f3538);
  const driedHerbs = paint('thatch', 0x6c7c48);
  const herbalCloth = paint('silk', 0x2f6b58);

  const bluestoneDark = qPaint(rawBluestoneDark);
  const bluestoneMid = qPaint(rawBluestoneMid);
  const mossStone = qPaint(rawMossStone);
  const dampPlaster = qPaint(rawDampPlaster);
  const lacquerTimber = qPaint(rawLacquerTimber);
  const bogTimber = qPaint(rawBogTimber);
  const floorPlank = qPaint(rawFloorPlank);
  const blueTile = qPaint(rawBlueTile);
  const mossTile = qPaint(rawMossTile);

  // 1. Flush Grounded Mossy Bluestone & Damp-Proof Timber Stilt Plinth (y = 0)
  g.box(A - 6, 0, C - 6, B + 8, 0, D + 11, bluestoneDark);
  for (const sx of [A - 4, A + sc(20), MID_X - sc(14), MID_X + sc(14), B - sc(20), B + 4]) {
    g.box(sx - 2, 0, D + 5, sx + 2, 6, D + 8, rawLacquerTimber);
    g.box(sx - 2, 0, C - 5, sx + 2, 5, C - 2, rawMossStone);
  }
  g.box(A + 4, 0, C + 4, B - 4, 0, D - 4, floorPlank);

  // 2. Two-Story Load-Bearing Shell
  g.box(A, 1, C, B, sc(12), D, bluestoneMid);
  g.box(A, sc(12) + 1, C, B, FLOOR2 - 1, D, bogTimber);
  g.box(A, FLOOR2, C, B, PLATE, D, dampPlaster);
  g.clearBox(A + 4, 1, C + 4, B - 4, PLATE - 1, D - 4);

  // ArchitecturalRelief four-sided stepped corner piers & pilasters
  const southWall = wallFrame(g, 'front', D);
  const northWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  for (const px of [A + 3, B - 3]) {
    steppedPier(southWall, { center: px, base: 1, spring: PLATE - 2, half: 3, stone: rawBluestoneMid, trim: rawLacquerTimber });
    steppedPier(northWall, { center: px, base: 1, spring: PLATE - 2, half: 3, stone: rawBluestoneMid, trim: rawLacquerTimber });
  }
  steppedPier(northWall, { center: sc(78), base: 1, spring: PLATE - 2, half: 3, stone: rawBluestoneMid, trim: rawLacquerTimber });
  for (const pz of [C + 4, D - 4]) {
    steppedPier(westWall, { center: pz, base: 1, spring: PLATE - 2, half: 3, stone: rawBluestoneMid, trim: rawLacquerTimber });
    steppedPier(eastWall, { center: pz, base: 1, spring: PLATE - 2, half: 3, stone: rawBluestoneMid, trim: rawLacquerTimber });
  }

  // Exterior moss patches along damp lower bluestone courses
  for (const mx of [A + 10, A + sc(28), B - sc(28), B - 12]) {
    g.box(mx, 1, D, mx + 8, 8, D, rawMossStone);
    g.box(mx, 1, C, mx + 8, 8, C, rawMossStone);
  }

  // 3. Solid 2F Floor Slab + Projecting Bamboo Herb-Drying Gallery
  const galOut = 8;
  g.box(A - 2, FLOOR2 - 2, C + 3, B + galOut, FLOOR2, D + galOut, lacquerTimber);
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, D - 4, floorPlank);
  for (const gx of [A + 3, A + sc(24), MID_X - sc(14), MID_X + sc(14), B - sc(24), B + galOut - 2]) {
    g.box(gx, FLOOR2 - 8, D + 1, gx + 2, FLOOR2 - 2, D + galOut, rawLacquerTimber);
    g.box(gx, FLOOR2 + 1, D + galOut - 2, gx + 2, PLATE - 1, D + galOut, rawLacquerTimber);
  }
  for (const gz of [C + 16, sc(54), D - 16]) {
    g.box(B + 1, FLOOR2 - 8, gz, B + galOut, FLOOR2 - 2, gz + 2, rawLacquerTimber);
    g.box(B + galOut - 2, FLOOR2 + 1, gz, B + galOut, PLATE - 1, gz + 2, rawLacquerTimber);
  }
  // Bamboo gallery railings & drying herb trays
  g.box(A - 2, FLOOR2 + 10, D + galOut, B + galOut, FLOOR2 + 11, D + galOut, bambooPole);
  g.box(A - 2, FLOOR2 + 3, D + galOut, B + galOut, FLOOR2 + 5, D + galOut, bambooPole);
  for (let x = A; x <= B + galOut; x += 9) {
    g.box(x, FLOOR2 + 1, D + galOut, x + 1, FLOOR2 + 11, D + galOut, bambooPole);
  }
  g.box(B + galOut, FLOOR2 + 10, C + 6, B + galOut, FLOOR2 + 11, D + galOut, bambooPole);
  g.box(B + galOut, FLOOR2 + 3, C + 6, B + galOut, FLOOR2 + 5, D + galOut, bambooPole);
  for (let z = C + 6; z <= D + galOut; z += 9) {
    g.box(B + galOut, FLOOR2 + 1, z, B + galOut, FLOOR2 + 11, z + 1, bambooPole);
  }
  for (const tx of [sc(26), sc(78)]) {
    g.box(tx, FLOOR2 + 1, D + 2, tx + 19, FLOOR2 + 5, D + 6, bambooPole);
    g.box(tx + 2, FLOOR2 + 6, D + 3, tx + 17, FLOOR2 + 6, D + 5, driedHerbs);
  }

  for (const bx of [A + sc(22), MID_X, B - sc(22)]) {
    g.box(bx - 2, FLOOR2 - 3, C + 4, bx + 2, FLOOR2 - 2, D - 4, lacquerTimber);
    g.box(bx - 2, PLATE - 3, C + 4, bx + 2, PLATE - 1, D - 4, lacquerTimber);
  }

  // 4. Continuous Walkable 1F -> 2F Timber Staircase (East Interior Wall)
  const stX0 = 136;
  const stX1 = B - 5; // 155
  const stSteps = 27; // sy = 2..54 (FLOOR2)
  const stZStart = 93;
  g.clearBox(stX0 - 2, FLOOR2 - 3, stZStart - (stSteps - 1) * 2 - 2, B - 4, FLOOR2 + 2, stZStart + 3);
  for (let i = 0; i < stSteps; i += 1) {
    const sy = 2 + i * 2;
    const sz = stZStart - i * 2;
    g.box(stX0, 1, sz - 2, stX1, sy, sz, floorPlank);
    g.clearBox(stX0, sy + 1, sz - 2, stX1, PLATE - 3, sz);
  }
  g.box(stX0 - 3, FLOOR2 + 1, stZStart - (stSteps - 1) * 2 - 2, stX0 - 2, FLOOR2 + 13, stZStart + 4, lacquerTimber);
  g.box(stX0 - 3, FLOOR2 + 1, stZStart + 3, stX1, FLOOR2 + 13, stZStart + 4, lacquerTimber);

  // 5. Exterior Dark-Lacquer Timber Framing & Hanging Gilded-Copper Gourd Signboard
  for (const px of [A + sc(22), MID_X - sc(12), MID_X + sc(12), B - sc(22)]) {
    g.box(px, 1, D, px + 2, PLATE, D + 2, rawLacquerTimber);
    g.box(px, 1, C - 2, px + 2, PLATE, C, rawLacquerTimber);
  }
  const gsx = MID_X - sc(16);
  g.box(gsx, sc(26), D, gsx + 1, sc(27), D + 8, darkIron);
  g.box(gsx, sc(24), D + 6, gsx + 1, sc(26), D + 7, agedBrass);
  g.box(gsx - 2, sc(21), D + 5, gsx + 2, sc(23), D + 8, burnishedCopper);
  g.box(gsx - 3, sc(17), D + 4, gsx + 3, sc(20), D + 9, burnishedCopper);
  g.box(gsx - 2, sc(20), D + 5, gsx + 2, sc(20) + 1, D + 8, agedBrass);

  // 6. Unobstructed Portals Carved via `g.clearBox` + ArchitecturalRelief archRings
  archRing(southWall, {
    center: MID_X,
    spring: DOOR_H - 11,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: rawLacquerTimber,
    joint: rawBluestoneMid,
    key: agedBrass,
  });
  g.clearBox(MID_X - DOOR_HALF_W, 1, D - 5, MID_X + DOOR_HALF_W, DOOR_H, D + 6);
  g.box(MID_X - DOOR_HALF_W - 3, 1, D, MID_X - DOOR_HALF_W - 1, DOOR_H + 2, D + 3, rawLacquerTimber);
  g.box(MID_X + DOOR_HALF_W + 1, 1, D, MID_X + DOOR_HALF_W + 3, DOOR_H + 2, D + 3, rawLacquerTimber);
  g.box(MID_X - DOOR_HALF_W - 4, DOOR_H + 1, D, MID_X + DOOR_HALF_W + 4, DOOR_H + 4, D + 4, rawLacquerTimber);
  g.box(MID_X - 11, DOOR_H + 3, D + 4, MID_X + 11, DOOR_H + 6, D + 5, agedBrass);

  // 6b. 2F South Herb-Drying Gallery Door + archRing
  archRing(southWall, {
    center: MID_X,
    spring: FLOOR2 + sc(16),
    radius: 12,
    thickness: 3,
    depth: 2,
    stone: rawLacquerTimber,
    joint: rawBogTimber,
    key: agedBrass,
  });
  g.clearBox(MID_X - 11, FLOOR2 + 1, D - 4, MID_X + 11, FLOOR2 + sc(23), D + 5);
  g.box(MID_X - 13, FLOOR2 + 1, D, MID_X - 12, FLOOR2 + sc(23), D + 2, rawLacquerTimber);
  g.box(MID_X + 12, FLOOR2 + 1, D, MID_X + 13, FLOOR2 + sc(23), D + 2, rawLacquerTimber);
  g.box(MID_X - 13, FLOOR2 + sc(24), D, MID_X + 13, FLOOR2 + sc(25), D + 2, rawLacquerTimber);

  // 7. Twelve Framed Lattice Apothecary Windows
  for (const w of WINDOW_BAYS) {
    cutLatticeWindow(g, w, rawLacquerTimber, bambooPole, rawBluestoneDark);
  }

  // 8. Sweeping Moss-Laced Blue-Tile Gable Roof + Eave Rafters + Copper Gourd Ridge Finials
  const roofX0 = A - 9; // 17
  const roofX1 = B + galOut + 5; // 173
  const roofZ0 = C - 8; // 21
  const roofZ1 = D + galOut + 5; // 157
  const midZ = Math.floor((roofZ0 + roofZ1) * 0.5); // 89
  const roofRise = sc(26); // 42
  g.box(roofX0, PLATE, roofZ0, roofX1, PLATE + 1, roofZ1, lacquerTimber);
  // Exposed timber eave rafters along North & South eaves
  for (let rx = roofX0 + 4; rx <= roofX1 - 4; rx += 10) {
    g.box(rx, PLATE - 2, roofZ0, rx + 2, PLATE, C, rawLacquerTimber);
    g.box(rx, PLATE - 2, D, rx + 2, PLATE, roofZ1, rawLacquerTimber);
  }
  for (let dy = 1; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.62);
    const rz0 = roofZ0 + insetZ;
    const rz1 = roofZ1 - insetZ;
    if (rz0 > rz1) break;
    g.box(A, y, rz0, A + 3, y, rz1, dampPlaster);
    g.box(B - 3, y, rz0, B, y, rz1, dampPlaster);
    const tileMat = dy % 7 === 0 ? mossTile : blueTile;
    g.box(roofX0, y, rz0, roofX1, y, Math.min(rz0 + 4, rz1), tileMat);
    g.box(roofX0, y, Math.max(rz1 - 4, rz0), roofX1, y, rz1, tileMat);
  }
  const ridgeY = PLATE + roofRise;
  g.box(roofX0, ridgeY, midZ - 2, roofX1, ridgeY + 3, midZ + 2, ridgeTile);
  stampCopperGourdFinial(g, roofX0 + 6, ridgeY + 3, midZ, burnishedCopper, agedBrass);
  stampCopperGourdFinial(g, MID_X, ridgeY + 3, midZ, burnishedCopper, agedBrass);
  stampCopperGourdFinial(g, roofX1 - 6, ridgeY + 3, midZ, burnishedCopper, agedBrass);

  // 9. North-West Copper Alembic Distillation Furnace, Hollow Flue & Exterior Copper Exhaust Pipe
  g.box(CHIM_X0, 0, CHIM_Z0, CHIM_X1, FLOOR2 - 1, C + 5, bluestoneDark);
  g.box(CHIM_X0 + 2, FLOOR2, CHIM_Z0 + 2, CHIM_X1 - 2, CHIM_TOP - 4, C + 3, bluestoneMid);
  // Corbelled mossy bluestone chimney cap
  g.box(CHIM_X0 + 1, CHIM_TOP - 6, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP - 4, C + 4, rawBluestoneDark);
  g.box(CHIM_X0, CHIM_TOP - 3, CHIM_Z0, CHIM_X1, CHIM_TOP, C + 4, rawMossStone);
  g.clearBox(CHIM_CX - 6, 1, C - 2, CHIM_CX + 6, sc(9), C + 8);
  g.box(CHIM_CX - 5, 1, C, CHIM_CX + 5, 2, C + 3, darkIron);
  g.box(CHIM_CX - 3, 3, C + 1, CHIM_CX + 3, 5, C + 3, 0xff8a2e, 'emissive_lamp');
  // Bulbous burnished-copper alembic retort dome
  g.box(CHIM_CX - 6, 1, sc(22), CHIM_CX + 6, sc(9), sc(29), bluestoneMid);
  g.box(CHIM_CX - 5, sc(10), sc(23), CHIM_CX + 5, sc(16), sc(28), burnishedCopper);
  g.box(CHIM_CX - 3, sc(17), sc(24), CHIM_CX + 3, sc(19), sc(27), agedBrass);
  // Copper condenser swan-neck pipe running through West wall & climbing outside to roof eave
  g.box(A - 5, sc(18), sc(25), CHIM_CX, sc(19), sc(26), burnishedCopper);
  g.box(A - 5, sc(18), sc(25), A - 3, PLATE + 3, sc(26), burnishedCopper);
  g.box(A - 5, PLATE + 1, sc(25), A + 2, PLATE + 3, sc(26), agedBrass);
  // Continuous unobstructed hollow vertical stone chimney flue to sky
  g.clearBox(CHIM_CX - 3, 8, CHIM_Z0 + 5, CHIM_CX + 3, CHIM_TOP + 4, C - 1);

  // 10. Rich 1F & 2F Apothecary & Spore-Alchemy Interior Furnishing
  g.box(sc(44), 1, sc(21), sc(52), sc(6), sc(27), bluestoneDark);
  g.clearBox(sc(45), 4, sc(22), sc(51), sc(6) + 1, sc(26));

  g.box(sc(68), 1, sc(64), sc(80), sc(8), sc(67), lacquerTimber);
  g.box(sc(67), sc(9), sc(63), sc(81), sc(9) + 1, sc(68), bogTimber);
  g.box(sc(71), sc(10) + 1, sc(65), sc(72), sc(11) + 1, sc(66), 0x64f0a8, 'emissive_lamp');
  g.box(sc(76), sc(10) + 1, sc(65), sc(77), sc(12) + 1, sc(66), 0x64f0a8, 'emissive_lamp');

  g.box(A + 4, 1, sc(40), A + 12, sc(22), sc(62), lacquerTimber);
  for (let cy = 6; cy <= 29; cy += 6) {
    g.box(A + 12, cy, sc(42), A + 13, cy + 1, sc(60), agedBrass);
  }
  g.box(sc(26), 1, D - 11, sc(38), sc(7), D - 6, lacquerTimber);
  g.box(sc(28), sc(8), D - 9, sc(29), sc(10), D - 7, 0x64f0a8, 'emissive_lamp');
  g.box(sc(34), sc(8), D - 9, sc(35), sc(11), D - 7, 0x64f0a8, 'emissive_lamp');

  g.box(sc(35), FLOOR2 + 1, sc(48), sc(45), FLOOR2 + sc(7), sc(60), lacquerTimber);
  g.box(sc(34), FLOOR2 + sc(8), sc(47), sc(46), FLOOR2 + sc(8) + 1, sc(61), bogTimber);
  g.box(sc(38), FLOOR2 + sc(9) + 1, sc(52), sc(41), FLOOR2 + sc(11) + 1, sc(55), burnishedCopper);
  g.box(sc(39), FLOOR2 + sc(12) + 1, sc(53), sc(40), FLOOR2 + sc(13) + 1, sc(54), 0x64f0a8, 'emissive_lamp');
  for (const hx of [sc(50), sc(64)]) {
    g.box(hx, FLOOR2 + 1, sc(22), hx + 2, FLOOR2 + sc(18), sc(23), bambooPole);
    g.box(hx + 12, FLOOR2 + 1, sc(22), hx + 14, FLOOR2 + sc(18), sc(23), bambooPole);
    g.box(hx, FLOOR2 + sc(16), sc(22), hx + 14, FLOOR2 + sc(17), sc(23), bambooPole);
    g.box(hx + 3, FLOOR2 + sc(8), sc(22), hx + 11, FLOOR2 + sc(16), sc(23), driedHerbs);
  }
  g.box(sc(36), FLOOR2 + sc(9) + 1, sc(57), sc(42), FLOOR2 + sc(9) + 1, sc(59), herbalCloth);

  // 11. Nocturnal Glazed Apothecary Lanterns & Banner Crossbars
  stampBracketLantern(g, MID_X - sc(11), sc(21), D + 6, 0, -1, darkIron, 0xffcc68);
  stampBracketLantern(g, MID_X + sc(11), sc(21), D + 6, 0, -1, darkIron, 0xffcc68);
  stampBracketLantern(g, MID_X + sc(14), FLOOR2 + sc(18), D + galOut + 2, 0, -1, darkIron, 0x64f0a8);
  stampHangingLantern(g, MID_X, FLOOR2 - 3, sc(54), darkIron, 0xffcc68);
  stampHangingLantern(g, MID_X, PLATE - 3, sc(54), darkIron, 0xffcc68);

  for (const b of BANNER_ANCHORS) {
    g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 2, b.z, bambooPole);
    g.box(b.x, b.y, D, b.x + 1, b.y + 2, b.z, darkIron);
  }

  ctx.inspectGrid?.(g, 'root');

  // 12. Build Glass Panes & Anchored Herbalist Banners
  const glassPanes = Object.freeze(
    WINDOW_BAYS.map((w) => {
      const gx = w.axis === 'z' ? w.u + 0.5 : w.wallOuter + w.inward * 2 + 0.5;
      const gy = w.y0 + w.h * 0.5;
      const gz = w.axis === 'z' ? w.wallOuter + w.inward * 2 + 0.5 : w.u + 0.5;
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,10.25,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.95,"hz":3.55,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
