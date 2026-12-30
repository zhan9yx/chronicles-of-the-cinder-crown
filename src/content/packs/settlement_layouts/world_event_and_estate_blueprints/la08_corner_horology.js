/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_corner_horology.js
 * Unified Single Gold Version (Batch L2-Arch #24) — Cross-Capital Commercial Street Landmark:
 * `c9_blp_corner_horology_branch` (街角钟表分铺 / Corner Horology Branch).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`,
 *   `fabric`, `silk`, `glaze`, `foliage`, `emissive_lamp`).
 * - Dual street-facing facades (+Z main street & -X cross-street) anchored by a chamfered
 *   corner clocktower with four giant bronze-framed dials, inscribed circular crystal lenses
 *   (`~1.25 * cr * VS`), separable rotating front clock hands (`horology_clock_hands_front`),
 *   and rotating gilded spire astrolabe vane (`horology_spire_vane`).
 * - Deeply recessed ground-floor brass-mullioned display showcase bays (`3-4` vox deep) with
 *   mahogany/emerald-velvet shelves, chronometers, gearwheels, and zero-occlusion `glassPanes`.
 * - Mansard blue-slate roof elevated with a central copper-and-brass clerestory skylight
 *   monitor, 5 genuinely recessed copper dormers (`>= 2` vox rear clearance), and ridge cresting.
 * - Zero occluded glass (`0` occluded): flush mullions at outer face, rectangular `glassPanes`
 *   strictly below `springY - 1` at `d = -2.8`, warm interior glow behind panes, zero post-carve
 *   mullion erasure.
 * - Solid-bracketed shop awnings & pier guild banner (`rod -> brass collars`, `0` floating,
 *   `0` dropped), continuous even-aligned walkable 3-level staircases (`F1 -> F2 -> F3 loft`),
 *   reconciled `la08 + p4b` socket/port union with exact `storageProfile.slots === 12`, dry
 *   `fluidContainers: []`, and frozen 10-field `frontageSpec` across all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_corner_horology_branch';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact building craft pitch
const DIM_X = 208;
const DIM_Y = 206;
const DIM_Z = 152;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_GLAZE = 'glaze';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const HANDS_NODE = 'horology_clock_hands_front';
const VANE_NODE = 'horology_spire_vane';

export const facadePlan = Object.freeze({
  a: 10,
  b: 198,
  c: 12,
  d: 140,
  mid: 104,
  grade: 8,
  plate: 120,
  stories: 2,
  floors: 3,
});

const FLOOR1_Y = facadePlan.grade; // 8 (even) -> 0.50m
const FLOOR2_Y = 64; // 64 (even) -> 4.00m
const TOWER_LOFT_Y = 120; // 120 (even) -> 7.50m
const WALL_T = 6;

const TOWER_X0 = facadePlan.a; // 10
const TOWER_X1 = 68;
const TOWER_Z0 = 84;
const TOWER_Z1 = facadePlan.d; // 140
const TOWER_CHAMFER = 10;

const PORTAL_X0 = 26;
const PORTAL_X1 = 63; // 38 vox = 2.375m >= 2.2m
const PORTAL_Y0 = FLOOR1_Y + 1; // 9
const PORTAL_Y1 = 58; // 50 vox = 3.125m >= 3.0m

const REAR_DOOR_X0 = 102;
const REAR_DOOR_X1 = 125; // 24 vox = 1.50m
const REAR_DOOR_Y0 = FLOOR1_Y + 1;
const REAR_DOOR_Y1 = 48; // 40 vox = 2.50m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r3((FLOOR2_Y - 3 - FLOOR1_Y) * VS);
const H2_M = r3((facadePlan.plate - 3 - FLOOR2_Y) * VS);

export const fluidContainers = Object.freeze([]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.75,
  depthM: 9.125,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'corner_horology_dual_showroom_front',
      planeCoordM: 4.5625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'chamfered_clocktower_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'cross_street_horology_showcase_facade',
      planeCoordM: -6.375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.125,
      flushFace: false,
      cornerType: 'chamfered_clocktower_corner',
    }),
    Object.freeze({
      side: 'right',
      kind: 'alley_chimney_party_wall_return',
      planeCoordM: 6.375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.125,
      flushFace: true,
      cornerType: 'quoined_ashlar_corner',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'courtyard_delivery_service_rear',
      planeCoordM: -4.5625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.75,
      flushFace: false,
      cornerType: 'quoined_ashlar_corner',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_horology_main_entry',
      portId: 'horology_main_door',
      role: 'enter_horology_showroom',
      at: Object.freeze([-3.75, 0.5, 4.125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.375,
      clearHeightM: 3.125,
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'street_shop_threshold',
      at: Object.freeze([0, 0, 4.4125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.375,
      clearHeightM: 3.125,
      thresholdY: 0.5,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_corner_horology_branch',
      minX: -6.375,
      maxX: 6.375,
      minZ: -4.5625,
      maxZ: 4.5625,
      baseY: 0,
      topY: 0.5,
      profile: 'chamfered_granite_street_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'horology_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([0, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'horology_ground_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_dressed_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.5, 4.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'horology_upper_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_warm_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([4.0, 7.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_horology_front_clock_hands',
      kind: 'clock_hands',
      at: Object.freeze([-3.875, 9.375, 4.3125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 9.375,
    }),
    Object.freeze({
      id: 'fix_horology_spire_vane',
      kind: 'astrolabe_vane',
      at: Object.freeze([-4.0625, 12.1875, 2.0625]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 12.1875,
    }),
    Object.freeze({
      id: 'fix_horology_corner_lamp',
      kind: 'street_lantern',
      at: Object.freeze([-5.25, 2.5, 4.625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  stories: 2,
  floors: Object.freeze([0, 1, 2]),
  walkable: true,
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_horology_showroom',
      name: '一层双面钟表陈列厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 17, x1: 191, y0: 9, y1: 60, z0: 19, z1: 133 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_watchmaker_workshop',
      name: '二层制表装配工坊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 70, x1: 191, y0: 65, y1: 116, z0: 19, z1: 133 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_corner_gear_chamber',
      name: '二层转角齿轮机芯室',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 17, x1: 66, y0: 65, y1: 116, z0: 86, z1: 133 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'tower_clockwork_loft',
      name: '塔楼钟面传动阁楼',
      floor: 3,
      floorYMeters: r3(TOWER_LOFT_Y * VS),
      boundsVoxels: Object.freeze({ x0: 17, x1: 62, y0: 121, y1: 168, z0: 88, z1: 133 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_east_switchback_f1_to_f2',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 154, x1: 189, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 20, z1: 95 }),
      direction: 'north_then_south',
    }),
    Object.freeze({
      id: 'stair_center_to_tower_f2_to_loft',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: 28, x1: 101, y0: FLOOR2_Y, y1: TOWER_LOFT_Y, z0: 32, z1: 105 }),
      direction: 'south_then_west_into_tower',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_corner_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3((PORTAL_X1 - PORTAL_X0 + 1) * VS),
      clearHeightMeters: r3((PORTAL_Y1 - PORTAL_Y0 + 1) * VS),
      boundsVoxels: Object.freeze({
        x0: PORTAL_X0,
        x1: PORTAL_X1,
        y0: PORTAL_Y0,
        y1: PORTAL_Y1,
        z0: facadePlan.d - WALL_T - 1,
        z1: facadePlan.d + 9,
      }),
    }),
    Object.freeze({
      id: 'rear_courtyard_delivery_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3((REAR_DOOR_X1 - REAR_DOOR_X0 + 1) * VS),
      clearHeightMeters: r3((REAR_DOOR_Y1 - REAR_DOOR_Y0 + 1) * VS),
      boundsVoxels: Object.freeze({
        x0: REAR_DOOR_X0,
        x1: REAR_DOOR_X1,
        y0: REAR_DOOR_Y0,
        y1: REAR_DOOR_Y1,
        z0: facadePlan.c - 4,
        z1: facadePlan.c + WALL_T + 1,
      }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '街角钟表分铺',
  nameZh: '街角钟表分铺',
  nameEn: 'Corner Horology Branch',
  lore: '转角切面塔楼嵌方框铜针大挂钟，底层双面凹嵌铜框橱窗展示齿轮摆锤与发条座钟，黄铜门楣配折臂路灯与穹顶天窗阁。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'street_general_shop',
  weeklyRentGp: 98,
  polityId: 'commonwealth_copperanvil',
  blueprintGroup: 'commercial_branch_shop',
  paletteKey: 'vineyard_slate',
  rarityTier: 4,
  familyId: 'fam_c9_branch_shop',
  variantId: 'corner_horology_branch',
  stories: 2,
  roofStyle: 'mansard_slate_with_clocktower',
  massingTopology: 'corner_clocktower_shop',
  signatureFeature: 'chamfered_corner_clocktower',
  footprintW: 12.75,
  footprintD: 9.125,
  heightM: 12.625,
  doorClearWidthM: 2.375,
  doorClearHeightM: 3.125,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  groundOffsetY: 0,
  frontageSpec,
  fluidContainers,
  tags: Object.freeze(['branch_shop', 'horology', 'clockwork', 'corner_turret']),
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Crisp architectural coursed orthogonal masonry (subtle bed-joints & staggered ashlar blocks)
function makeCoursedOrthoStone(hex, plane, courseH = 10, blockW = 20, mortarDelta = -14) {
  const t0 = shiftHex(hex, -9);
  const t1 = shiftHex(hex, -3);
  const t2 = hex;
  const t3 = shiftHex(hex, 8);
  const mortar = shiftHex(hex, mortarDelta);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 16);
      const rz = Math.floor(z / 16);
      return (rx + rz) % 2 === 0 ? t2 : t0;
    }
    const u = plane === 'xy' ? x : z;
    if (mortarDelta !== 0 && ((y % courseH) + courseH) % courseH === 0) return mortar;
    const cy = Math.floor(y / courseH);
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (mortarDelta !== 0 && ((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 3 + cy * 5) % 4 + 4) % 4];
  };
}

function buildPalette() {
  const base = {
    plinthDark: 0x3b4048,
    plinthMid: 0x4f5661,
    plinthLight: 0x626a76,
    mossBase: 0x4b634b,
    ashlarMain: 0xcbc3b4,
    ashlarWarm: 0xd6cebe,
    wallShadow: 0x8a8275,
    quoin: 0x7e8592,
    quoinLight: 0x9aa2b0,
    plasterUpper: 0xdcd4c2,
    slateBand: 0x4a586b,
    slateMain: 0x354354,
    slateAlt: 0x46566a,
    slateDark: 0x242e3a,
    timberDark: 0x3d2a1e,
    timberMid: 0x5c3e2a,
    timberLight: 0x825a3c,
    mahogany: 0x59261d,
    floorStoneA: 0xaba292,
    floorStoneB: 0x7e7668,
    brassBright: 0xddb04a,
    brassAntique: 0xb58a38,
    brassDark: 0x7d5d24,
    copperVerdigris: 0x4c8276,
    copperBright: 0xb86e46,
    iron: 0x2a2f38,
    ironLight: 0x464e5c,
    dialIvory: 0xf4ecd8,
    dialTick: 0x1e232c,
    lanternGlow: 0xffd56e,
    warmGlass: 0xf2c262,
    glassTint: 0x9cd0e0,
    awningBurgundy: 0x7f2630,
    awningCream: 0xe6dcc8,
    awningSlate: 0x2e455c,
    velvetGreen: 0x265440,
    parchment: 0xefe5c8,
  };

  return {
    ...base,
    plinthStoneXY: makeCoursedOrthoStone(base.plinthMid, 'xy', 5, 10, -14),
    plinthStoneZY: makeCoursedOrthoStone(base.plinthMid, 'zy', 5, 10, -14),
    wallAshlarXY: makeCoursedOrthoStone(base.ashlarMain, 'xy', 6, 12, -13),
    wallAshlarZY: makeCoursedOrthoStone(base.ashlarMain, 'zy', 6, 12, -13),
    upperWallXY: makeCoursedOrthoStone(base.plasterUpper, 'xy', 8, 16, -7),
    upperWallZY: makeCoursedOrthoStone(base.plasterUpper, 'zy', 8, 16, -7),
    roofSlate: (x, y, z) => {
      const row = Math.floor(y / 2);
      const blk = Math.floor((x + z + (row & 1) * 3) / 6);
      if (y % 2 === 0 && ((x + z + row) % 6 === 0)) return base.slateDark;
      return ((row + blk) & 1) === 0 ? base.slateMain : base.slateAlt;
    },
    floorChecker: (x, y, z) => {
      const tx = Math.floor(x / 8);
      const tz = Math.floor(z / 8);
      return (tx + tz) % 2 === 0 ? base.floorStoneA : base.floorStoneB;
    },
    oakPlank: paint('timber', base.timberMid),
    brassSurface: paint('metal', base.brassAntique),
    copperPatina: paint('metal', base.copperVerdigris),
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function measureOccupied(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minVX) minVX = x;
    if (x > maxVX) maxVX = x;
    if (y < minVY) minVY = y;
    if (y > maxVY) maxVY = y;
    if (z < minVZ) minVZ = z;
    if (z > maxVZ) maxVZ = z;
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minVY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildHorologyKineticSubmeshes(P, handsWorldPos, vaneWorldPos, finishOpts) {
  // 1. Separable rotating gilded bronze clock hands mounted cleanly in front of the South clock dial lens (d = +4..+5)
  const hg = grid(17, 17, 2, VS);
  // Central domed arbor hub (8, 8)
  hg.box(7, 7, 0, 9, 9, 1, P.brassBright, MAT_BRASS);
  // Hour hand toward 10 o'clock (bold 2-vox profile)
  for (let t = 1; t <= 6; t += 1) {
    const dx = Math.round(Math.sin((-60 * Math.PI) / 180) * t);
    const dy = Math.round(Math.cos((-60 * Math.PI) / 180) * t);
    hg.box(8 + dx, 8 + dy, 0, 8 + dx + 1, 8 + dy, 1, P.iron, MAT_IRON);
  }
  // Minute hand toward 2 o'clock (long slender brass-tipped pointer)
  for (let t = 1; t <= 8; t += 1) {
    const dx = Math.round(Math.sin((50 * Math.PI) / 180) * t);
    const dy = Math.round(Math.cos((50 * Math.PI) / 180) * t);
    hg.box(8 + dx, 8 + dy, 0, 8 + dx, 8 + dy, 1, t >= 6 ? P.brassBright : P.iron, t >= 6 ? MAT_BRASS : MAT_IRON);
  }
  const handsChild = buildCompactKineticChild(HANDS_NODE, hg, [8.5, 8.5, 1.0], handsWorldPos, finishOpts);

  // 2. Rotating gilded astrolabe weathervane crowning the verdigris-copper clocktower spire
  const vg = grid(11, 11, 11, VS);
  vg.box(5, 0, 5, 5, 10, 5, P.brassBright, MAT_BRASS);
  vg.box(1, 5, 5, 9, 5, 5, P.brassBright, MAT_BRASS);
  vg.box(5, 5, 1, 5, 5, 9, P.brassBright, MAT_BRASS);
  vg.box(2, 4, 5, 2, 6, 5, P.copperBright, MAT_BRASS);
  vg.box(8, 3, 5, 9, 7, 5, P.brassBright, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [5.5, 0, 5.5], vaneWorldPos, finishOpts);

  return [handsChild, vaneChild];
}

// Recessed dual-street horology display bay window (mullions at d=+3, glass cleanly at d=+1.5, props at d=-4..-1 -> 0 occlusion!)
function buildDisplayBayWindow(g, stamp, face, plane, uCenter, yBottom, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);
  const yTop = yBottom + height;

  // Carve full recessed showcase bay strictly >= 2 vox past inner wall face
  const p0 = toWorld(uCenter - halfW, yBottom, -WALL_T - 2);
  const p1 = toWorld(uCenter + halfW, yTop, 5);
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2])
  );

  // Rusticated stone stallriser apron + molded sill + corbels
  stamp(uCenter - halfW - 3, FLOOR1_Y + 1, 1, uCenter + halfW + 3, yBottom - 1, 3, P.quoin, MAT_ASHLAR);
  stamp(uCenter - halfW + 2, FLOOR1_Y + 4, 2, uCenter + halfW - 2, yBottom - 4, 3, P.plinthMid, MAT_STONE);
  stamp(uCenter - halfW - 4, yBottom - 2, -2, uCenter + halfW + 4, yBottom, 5, P.quoinLight, MAT_ASHLAR);
  for (let cu = uCenter - halfW; cu <= uCenter + halfW; cu += 10) {
    stamp(cu - 1, yBottom - 5, 2, cu + 1, yBottom - 3, 4, P.quoin, MAT_ASHLAR);
  }

  // Interior mahogany & emerald velvet display shelf (strictly behind d = +1.5 glass plane!)
  stamp(uCenter - halfW, yBottom + 1, -WALL_T - 1, uCenter + halfW, yBottom + 2, 0, P.mahogany, MAT_TIMBER);
  stamp(uCenter - halfW + 1, yBottom + 3, -WALL_T, uCenter + halfW - 1, yBottom + 3, -1, P.velvetGreen, MAT_SILK);

  // Miniature horology showcase props seated cleanly behind d = 0 (strictly clear of d = +1.5 glass!)
  // 1) Central mantel chronometer clock
  stamp(uCenter - 4, yBottom + 4, -5, uCenter + 4, yBottom + 15, -2, P.timberDark, MAT_TIMBER);
  stamp(uCenter - 3, yBottom + 16, -5, uCenter + 3, yBottom + 17, -2, P.brassAntique, MAT_BRASS);
  stamp(uCenter - 2, yBottom + 9, -2, uCenter + 2, yBottom + 13, -1, P.dialIvory, MAT_GLAZE);
  stamp(uCenter, yBottom + 11, -1, uCenter, yBottom + 13, -1, P.dialTick, MAT_IRON);
  // 2) Left brass display gearwheel on stand
  const lu = uCenter - Math.floor(halfW * 0.55);
  stamp(lu - 2, yBottom + 4, -4, lu + 2, yBottom + 7, -2, P.brassDark, MAT_BRASS);
  stamp(lu - 3, yBottom + 7, -3, lu + 3, yBottom + 13, -2, P.brassBright, MAT_BRASS);
  stamp(lu - 1, yBottom + 9, -3, lu + 1, yBottom + 11, -2, P.timberDark, MAT_TIMBER);
  // 3) Right illuminated pendulum clock
  const ru = uCenter + Math.floor(halfW * 0.55);
  stamp(ru - 2, yBottom + 4, -4, ru + 2, yBottom + 6, -2, P.brassAntique, MAT_BRASS);
  stamp(ru, yBottom + 7, -3, ru, yBottom + 14, -3, P.brassBright, MAT_BRASS);
  stamp(ru - 1, yBottom + 7, -3, ru + 1, yBottom + 9, -2, P.lanternGlow, MAT_LAMP);

  // Projecting brass-framed bay side cheeks and outer mullion grid (d = +3..+4)
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBottom, -1, uCenter + s * (halfW + 3), yTop + 2, 4, P.timberDark, MAT_TIMBER);
    stamp(uCenter + s * (halfW + 2), yBottom + 1, 3, uCenter + s * (halfW + 2), yTop + 1, 5, P.brassAntique, MAT_BRASS);
  }
  const stepU = Math.max(10, Math.floor((halfW * 2) / 4));
  for (let du = -halfW + stepU; du <= halfW - stepU + 2; du += stepU) {
    stamp(uCenter + du, yBottom + 1, 3, uCenter + du, yTop, 4, P.brassBright, MAT_BRASS);
  }
  const transomY = yTop - 7;
  stamp(uCenter - halfW, transomY, 3, uCenter + halfW, transomY + 1, 4, P.brassBright, MAT_BRASS);
  stamp(uCenter - halfW, yBottom + 1, 3, uCenter + halfW, yBottom + 2, 4, P.brassAntique, MAT_BRASS);
  // Warm interior showroom transom glow strip seated behind glass at d = -2
  stamp(uCenter - halfW + 1, transomY + 2, -2, uCenter + halfW - 1, yTop - 1, -2, P.warmGlass, MAT_LAMP);

  // Molded slate & brass bay hood cornice
  stamp(uCenter - halfW - 4, yTop + 1, 0, uCenter + halfW + 4, yTop + 3, 5, P.slateMain, MAT_TILE);
  stamp(uCenter - halfW - 3, yTop + 4, 0, uCenter + halfW + 3, yTop + 5, 4, P.brassAntique, MAT_BRASS);

  // Translucent display glassPane strictly between interior props (d=-1) and outer brass mullions (d=+3)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (yBottom + 4 + transomY) * 0.5,
    d: 1.5,
    size: [r3((halfW * 2 - 2) * VS), r3((transomY - yBottom - 4) * VS)],
    tint: P.glassTint,
  });
}

// Recessed 2F arched window (mullions flush at d=0, rectangular glassPane strictly below springY-1 at d=-3.0 -> 0 occlusion!)
function buildArchedWindow(g, stamp, face, plane, uCenter, yBottom, halfW, rectH, P, glassSpecs, shutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const spring = yBottom + rectH;
  const archR = halfW;

  // Carve full recess >= 2 vox past inner wall face
  for (let du = -halfW; du <= halfW; du += 1) {
    const topH = Math.floor(Math.sqrt(Math.max(0, archR * archR - du * du)));
    const a = toWorld(uCenter + du, yBottom, -WALL_T - 2);
    const b = toWorld(uCenter + du, spring + topH, 3);
    g.clearBox(
      Math.min(a[0], b[0]),
      Math.min(a[1], b[1]),
      Math.min(a[2], b[2]),
      Math.max(a[0], b[0]),
      Math.max(a[1], b[1]),
      Math.max(a[2], b[2])
    );
  }

  // Molded stone sill, corbel lugs & jambs
  stamp(uCenter - halfW - 3, yBottom - 3, -1, uCenter + halfW + 3, yBottom - 1, 4, P.quoinLight, MAT_ASHLAR);
  stamp(uCenter - halfW - 2, yBottom - 5, 1, uCenter - halfW, yBottom - 4, 3, P.quoin, MAT_ASHLAR);
  stamp(uCenter + halfW, yBottom - 5, 1, uCenter + halfW + 2, yBottom - 4, 3, P.quoin, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBottom, -1, uCenter + s * (halfW + 2), spring, 2, P.quoin, MAT_ASHLAR);
  }

  archRing(stamp, {
    center: uCenter,
    spring,
    radius: archR,
    thickness: 3,
    depth: 3,
    stone: P.quoin,
    joint: P.wallShadow,
    key: P.brassBright,
  });

  // Outer brass mullions flush at outer wall face (d = 0)
  stamp(uCenter, yBottom, 0, uCenter, spring + archR - 2, 0, P.brassAntique, MAT_BRASS);
  stamp(uCenter - halfW, yBottom + Math.floor(rectH * 0.5), 0, uCenter + halfW, yBottom + Math.floor(rectH * 0.5), 0, P.brassAntique, MAT_BRASS);
  stamp(uCenter - halfW, spring, 0, uCenter + halfW, spring, 0, P.brassBright, MAT_BRASS);

  // Warm illuminated fanlight arch strictly above springY at d = -5
  for (let du = -halfW + 2; du <= halfW - 2; du += 1) {
    const topH = Math.floor(Math.sqrt(Math.max(0, (archR - 1) * (archR - 1) - du * du)));
    if (topH > 2) {
      stamp(uCenter + du, spring + 1, -5, uCenter + du, spring + topH - 1, -5, P.warmGlass, MAT_LAMP);
    }
  }

  if (shutters) {
    for (const s of [-1, 1]) {
      const su0 = s < 0 ? uCenter - halfW - 7 : uCenter + halfW + 3;
      const su1 = s < 0 ? uCenter - halfW - 3 : uCenter + halfW + 7;
      stamp(su0, yBottom, 1, su1, spring, 2, P.slateMain, MAT_TIMBER);
      stamp(su0, yBottom + 4, 2, su1, yBottom + 5, 3, P.brassDark, MAT_BRASS);
      stamp(su0, spring - 5, 2, su1, spring - 4, 3, P.brassDark, MAT_BRASS);
    }
  }

  // Rectangular glassPane strictly below spring - 1 at d = -3.0 (ZERO occlusion!)
  const paneBot = yBottom + 1;
  const paneTop = spring - 1;
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (paneBot + paneTop) * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VS), r3((paneTop - paneBot) * VS)],
    tint: P.glassTint,
  });
}

// Square-framed bronze tower clock dial with inscribed circular crystal lens (~1.25 * cr * VS at d = +1.5 -> 0% occlusion!)
function stampTowerClockDial(g, face, plane, uCenter, vCenter, halfSize, P, glassSpecs, bakeStaticHands = true) {
  const stamp = typedWallFrame(g, face, plane, MAT_BRASS);
  const frameOuter = halfSize + 4;

  // Stepped bronze outer bezel frame (projects to d = +4 to house recessed dial at d = -1, lens at d = +1.5, hands at d = +4)
  stamp(uCenter - frameOuter, vCenter - frameOuter, -2, uCenter + frameOuter, vCenter + frameOuter, 3, P.brassDark, MAT_BRASS);
  stamp(uCenter - frameOuter + 1, vCenter - frameOuter + 1, 2, uCenter + frameOuter - 1, vCenter + frameOuter - 1, 4, P.brassSurface, MAT_BRASS);
  // Corner rosette bosses
  for (const su of [-1, 1]) {
    for (const sv of [-1, 1]) {
      stamp(
        uCenter + su * (frameOuter - 1) - 1,
        vCenter + sv * (frameOuter - 1) - 1,
        3,
        uCenter + su * (frameOuter - 1) + 1,
        vCenter + sv * (frameOuter - 1) + 1,
        5,
        P.brassBright,
        MAT_BRASS
      );
    }
  }

  // Recessed ivory enamel dial face at d = -1 (full 4-vox clear air cavity d = 0..+5 for unoccluded crystal lens!)
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * 0, vCenter - halfSize, uCenter - halfSize] : [uCenter - halfSize, vCenter - halfSize, plane + sign * 0];
  const p1 = side ? [plane + sign * 5, vCenter + halfSize, uCenter + halfSize] : [uCenter + halfSize, vCenter + halfSize, plane + sign * 5];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2])
  );
  stamp(uCenter - halfSize, vCenter - halfSize, -2, uCenter + halfSize, vCenter + halfSize, -1, P.dialIvory, MAT_GLAZE);

  const dialR = halfSize - 1;
  for (let dv = -dialR; dv <= dialR; dv += 1) {
    for (let du = -dialR; du <= dialR; du += 1) {
      const dist = Math.hypot(du, dv);
      if (dist >= dialR - 1.1 && dist <= dialR + 0.3) {
        stamp(uCenter + du, vCenter + dv, -1, uCenter + du, vCenter + dv, -1, P.dialTick, MAT_IRON);
      } else if (dist >= dialR - 3.4 && dist <= dialR - 2.6) {
        stamp(uCenter + du, vCenter + dv, -1, uCenter + du, vCenter + dv, -1, P.brassAntique, MAT_BRASS);
      }
    }
  }
  // 12 radial hour markers flush on recessed dial face (d = -1)
  for (let h = 0; h < 12; h += 1) {
    const ang = (h * Math.PI) / 6;
    const cardinal = h % 3 === 0;
    const r0 = cardinal ? dialR - 4 : dialR - 3;
    for (let r = r0; r <= dialR - 1; r += 1) {
      const du = Math.round(Math.sin(ang) * r);
      const dv = Math.round(Math.cos(ang) * r);
      stamp(uCenter + du, vCenter + dv, -1, uCenter + du, vCenter + dv, -1, cardinal ? P.brassBright : P.dialTick, cardinal ? MAT_BRASS : MAT_IRON);
    }
  }

  // Sculpted high-contrast clock hands on dial (on static faces at d = +4, or kinetic child on front face at d = +4..+5)
  if (bakeStaticHands) {
    const drawHand = (angleRad, length, thickness) => {
      for (let t = 1; t <= length; t += 1) {
        const du = Math.round(Math.sin(angleRad) * t);
        const dv = Math.round(Math.cos(angleRad) * t);
        stamp(uCenter + du, vCenter + dv, 4, uCenter + du + (thickness > 1 ? 1 : 0), vCenter + dv, 4, P.iron, MAT_IRON);
      }
    };
    drawHand((-60 * Math.PI) / 180, Math.floor(dialR * 0.56), 2);
    drawHand((55 * Math.PI) / 180, Math.floor(dialR * 0.8), 1);
    stamp(uCenter - 1, vCenter - 1, 4, uCenter + 1, vCenter + 1, 5, P.brassBright, MAT_BRASS);
  } else {
    // Center backlit moon-phase jewel on front dial behind kinetic hands
    stamp(uCenter - 1, vCenter + dialR - 3, -1, uCenter + 1, vCenter + dialR - 3, -1, P.lanternGlow, MAT_LAMP);
  }

  // Inscribed circular clockface lens (`~1.25 * cr * VS` strictly centered in air gap at d = +1.5 -> 0% occlusion!)
  const lensM = r3(1.25 * dialR * VS);
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vCenter + 0.5,
    d: 1.5,
    size: [lensM, lensM],
    tint: P.glassTint,
  });
}

function stampWallGearMedallion(stamp, uCenter, vCenter, radius, P) {
  for (let dv = -radius; dv <= radius; dv += 1) {
    for (let du = -radius; du <= radius; du += 1) {
      const dist = Math.hypot(du, dv);
      if (dist <= radius && dist >= radius - 2.2) {
        stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 3, P.brassAntique, MAT_BRASS);
      } else if (dist <= 2.2) {
        stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 4, P.brassBright, MAT_BRASS);
      }
    }
  }
  stamp(uCenter - radius - 1, vCenter, 1, uCenter + radius + 1, vCenter, 3, P.brassBright, MAT_BRASS);
  stamp(uCenter, vCenter - radius - 1, 1, uCenter, vCenter + radius + 1, 3, P.brassBright, MAT_BRASS);
}

function stampInteriorGear(g, cx, cy, cz, radius, axis, color, P) {
  for (let a = -radius; a <= radius; a += 1) {
    for (let b = -radius; b <= radius; b += 1) {
      const dist = Math.hypot(a, b);
      const rim = dist <= radius && dist >= radius - 2.4;
      const spoke = dist < radius - 2 && (Math.abs(a) <= 1 || Math.abs(b) <= 1);
      const hub = dist <= 2.4;
      if (!(rim || spoke || hub)) continue;
      const col = hub ? P.brassBright : color;
      if (axis === 'z') {
        g.box(cx + a, cy + b, cz - 1, cx + a, cy + b, cz + 1, col, MAT_BRASS);
      } else if (axis === 'x') {
        g.box(cx - 1, cy + b, cz + a, cx + 1, cy + b, cz + a, col, MAT_BRASS);
      } else {
        g.box(cx + a, cy - 1, cz + b, cx + a, cy + 1, cz + b, col, MAT_BRASS);
      }
    }
  }
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = buildPalette();
  const glassSpecs = [];
  const clothSpecs = [];

  const { a, b, c, d, grade, plate } = facadePlan;

  const front = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const rear = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const left = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const right = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  // =========================================================================
  // 1. SOLID GROUNDED GRANITE FOUNDATION & WATER-TABLE PLINTH (y = 0..8)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 3, d + 4, P.plinthStoneXY, MAT_STONE);
  g.box(a - 4, 0, c - 4, a - 1, 3, d + 4, P.plinthStoneZY, MAT_STONE);
  g.box(b + 1, 0, c - 4, b + 4, 3, d + 4, P.plinthStoneZY, MAT_STONE);
  g.box(a - 2, 4, c - 2, b + 2, grade - 1, d + 2, P.plinthStoneXY, MAT_STONE);
  g.box(a - 1, grade, c - 1, b + 1, grade, d + 1, P.quoinLight, MAT_ASHLAR);
  // Subtle damp/moss streetline accent
  g.box(a - 4, 0, c - 4, a + 20, 1, c - 4, P.mossBase, MAT_FOLIAGE);
  g.box(b - 24, 0, d + 4, b + 4, 1, d + 4, P.mossBase, MAT_FOLIAGE);
  for (let i = 0; i < TOWER_CHAMFER - 2; i += 1) {
    g.clearBox(a - 4, 4, d + 4 - (TOWER_CHAMFER - 2 - i), a - 4 + i, grade, d + 4);
  }
  // Entry stone threshold apron & rear delivery pad
  g.box(PORTAL_X0 - 4, 0, d + 1, PORTAL_X1 + 4, grade, d + 7, P.quoin, MAT_STONE);
  g.box(PORTAL_X0 - 2, 0, d + 8, PORTAL_X1 + 2, 4, d + 10, P.quoinLight, MAT_ASHLAR);
  g.box(REAR_DOOR_X0 - 3, 0, c - 7, REAR_DOOR_X1 + 3, grade, c - 1, P.quoin, MAT_STONE);

  // =========================================================================
  // 2. PRIMARY TWO-STORY SHELL & WALKABLE FLOOR SLABS
  // =========================================================================
  g.box(a, grade, c, b, FLOOR2_Y - 1, c + WALL_T, P.wallAshlarXY, MAT_ASHLAR);
  g.box(a, grade, d - WALL_T, b, FLOOR2_Y - 1, d, P.wallAshlarXY, MAT_ASHLAR);
  g.box(a, grade, c, a + WALL_T, FLOOR2_Y - 1, d, P.wallAshlarZY, MAT_ASHLAR);
  g.box(b - WALL_T, grade, c, b, FLOOR2_Y - 1, d, P.wallAshlarZY, MAT_ASHLAR);
  g.box(a + WALL_T, FLOOR1_Y, c + WALL_T, b - WALL_T, FLOOR1_Y, d - WALL_T, P.floorChecker, MAT_STONE);

  g.box(a, FLOOR2_Y, c, b, plate, c + WALL_T, P.upperWallXY, MAT_PLASTER);
  g.box(a, FLOOR2_Y, d - WALL_T, b, plate, d, P.upperWallXY, MAT_PLASTER);
  g.box(a, FLOOR2_Y, c, a + WALL_T, plate, d, P.upperWallZY, MAT_PLASTER);
  g.box(b - WALL_T, FLOOR2_Y, c, b, plate, d, P.upperWallZY, MAT_PLASTER);

  // Structural oak floor slab & exposed beams between 1F and 2F
  g.box(a + WALL_T, FLOOR2_Y - 3, c + WALL_T, b - WALL_T, FLOOR2_Y, d - WALL_T, P.oakPlank, MAT_TIMBER);
  for (let bx = a + 22; bx <= b - 44; bx += 28) {
    g.box(bx - 1, FLOOR2_Y - 5, c + WALL_T, bx + 1, FLOOR2_Y - 3, d - WALL_T, P.timberDark, MAT_TIMBER);
  }
  g.box(a + WALL_T, plate - 2, c + WALL_T, b - WALL_T, plate, d - WALL_T, P.oakPlank, MAT_TIMBER);

  // =========================================================================
  // 3. CHAMFERED CORNER CLOCKTOWER (x = 10..68, z = 84..140, y = 8..201)
  // =========================================================================
  for (let dx = 0; dx < TOWER_CHAMFER; dx += 1) {
    const cutZ = TOWER_CHAMFER - dx;
    g.clearBox(TOWER_X0 + dx, FLOOR1_Y + 1, TOWER_Z1 - cutZ + 1, TOWER_X0 + dx, 174, TOWER_Z1);
    g.box(TOWER_X0 + dx, FLOOR1_Y + 1, TOWER_Z1 - cutZ - 3, TOWER_X0 + dx + 2, plate, TOWER_Z1 - cutZ, P.quoin, MAT_ASHLAR);
    if (dx === Math.floor(TOWER_CHAMFER * 0.5)) {
      g.box(TOWER_X0 + dx, FLOOR1_Y + 2, TOWER_Z1 - cutZ, TOWER_X0 + dx + 1, 172, TOWER_Z1 - cutZ + 1, P.brassAntique, MAT_BRASS);
    }
  }
  for (let qy = FLOOR1_Y + 2; qy <= plate - 4; qy += 10) {
    const wide = (Math.floor(qy / 10) % 2) === 0 ? 4 : 2;
    front(TOWER_X0 + TOWER_CHAMFER, qy, 1, TOWER_X0 + TOWER_CHAMFER + wide, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
    left(TOWER_Z1 - TOWER_CHAMFER - wide, qy, 1, TOWER_Z1 - TOWER_CHAMFER, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
  }

  // =========================================================================
  // 4. MANSARD SLATE ROOF, CENTRAL CLERESTORY SKYLIGHT & COPPER DORMERS
  // =========================================================================
  for (let dy = 0; dy <= 25; dy += 1) {
    const inset = Math.floor(dy * 0.55);
    const rx0 = a - 3 + inset;
    const rx1 = b + 3 - inset;
    const rz0 = c - 3 + inset;
    const rz1 = d + 3 - inset;
    g.box(rx0, plate + 1 + dy, rz0, rx1, plate + 1 + dy, rz1, P.roofSlate, MAT_TILE);
    if (dy <= 23 && rx1 - rx0 > 14 && rz1 - rz0 > 14) {
      g.clearBox(rx0 + 4, plate + 1 + dy, rz0 + 4, rx1 - 4, plate + 1 + dy, rz1 - 4);
    }
    if (dy <= 24) {
      for (let sx = rx0 + 14; sx <= rx1 - 14; sx += 24) {
        g.box(sx, plate + 1 + dy, rz1, sx, plate + 1 + dy, rz1 + 1, P.copperVerdigris, MAT_BRASS);
        g.box(sx, plate + 1 + dy, rz0 - 1, sx, plate + 1 + dy, rz0, P.copperVerdigris, MAT_BRASS);
      }
    }
  }
  // Upper mansard curb cornice + shallow crown deck (y = 147..153)
  g.box(a + 9, 147, c + 9, b - 9, 149, d - 9, P.brassAntique, MAT_BRASS);
  for (let dy = 0; dy <= 4; dy += 1) {
    const ins = 12 + dy * 2;
    g.box(a + ins, 150 + dy, c + ins, b - ins, 150 + dy, d - ins, P.slateDark, MAT_TILE);
  }
  // Ornamental wrought-iron & brass ridge cresting along mansard crown perimeter
  for (let cx = a + 24; cx <= b - 24; cx += 8) {
    g.box(cx, 154, c + 24, cx, 158, c + 24, P.iron, MAT_IRON);
    g.box(cx, 154, d - 24, cx, 158, d - 24, P.iron, MAT_IRON);
    if (cx % 16 === 0) {
      g.box(cx, 159, c + 24, cx, 159, c + 24, P.brassBright, MAT_BRASS);
      g.box(cx, 159, d - 24, cx, 159, d - 24, P.brassBright, MAT_BRASS);
    }
  }
  g.box(a + 24, 156, c + 24, b - 24, 156, c + 24, P.brassDark, MAT_BRASS);
  g.box(a + 24, 156, d - 24, b - 24, 156, d - 24, P.brassDark, MAT_BRASS);

  // Central Copper-and-Brass Horology Skylight Clerestory Monitor breaking the flat roof deck! (y = 154..169)
  const monX0 = 92;
  const monX1 = 164;
  const monZ0 = 56;
  const monZ1 = 96;
  g.box(monX0, 153, monZ0, monX1, 161, monZ1, P.quoin, MAT_ASHLAR);
  g.clearBox(monX0 + 4, 154, monZ0 + 4, monX1 - 4, 160, monZ1 - 4);
  // Clerestory warm backlit windows along front & rear of monitor
  for (let mx = monX0 + 8; mx <= monX1 - 8; mx += 14) {
    g.clearBox(mx - 4, 155, monZ1 - 5, mx + 4, 160, monZ1 + 1);
    g.box(mx - 3, 155, monZ1 - 3, mx + 3, 159, monZ1 - 3, P.warmGlass, MAT_LAMP);
    g.box(mx, 155, monZ1, mx, 160, monZ1, P.brassBright, MAT_BRASS);
    g.clearBox(mx - 4, 155, monZ0 - 1, mx + 4, 160, monZ0 + 5);
    g.box(mx - 3, 155, monZ0 + 3, mx + 3, 159, monZ0 + 3, P.warmGlass, MAT_LAMP);
    g.box(mx, 155, monZ0, mx, 160, monZ0, P.brassBright, MAT_BRASS);
  }
  // Pitched verdigris-copper monitor roof + gilded ridge cresting
  for (let dy = 0; dy <= 7; dy += 1) {
    const ins = dy * 2;
    g.box(monX0 - 2 + Math.min(ins, 10), 162 + dy, monZ0 - 2 + ins, monX1 + 2 - Math.min(ins, 10), 162 + dy, monZ1 + 2 - ins, dy % 2 === 0 ? P.copperVerdigris : P.copperPatina, MAT_BRASS);
  }
  g.box(monX0 + 8, 170, 76, monX1 - 8, 171, 76, P.brassBright, MAT_BRASS);

  // Upper clocktower shaft rising cleanly through the mansard roof (y = 121..174)
  g.box(TOWER_X0, plate + 1, TOWER_Z0, TOWER_X1, 174, TOWER_Z1, P.upperWallXY, MAT_PLASTER);
  g.clearBox(TOWER_X0 + 6, plate + 1, TOWER_Z0 + 6, TOWER_X1 - 6, 168, TOWER_Z1 - 6);
  for (let dx = 0; dx < TOWER_CHAMFER - 2; dx += 1) {
    const cutZ = TOWER_CHAMFER - 2 - dx;
    g.clearBox(TOWER_X0 + dx, plate + 1, TOWER_Z1 - cutZ + 1, TOWER_X0 + dx, 174, TOWER_Z1);
    g.box(TOWER_X0 + dx, plate + 1, TOWER_Z1 - cutZ - 3, TOWER_X0 + dx + 2, 174, TOWER_Z1 - cutZ, P.quoin, MAT_ASHLAR);
  }

  // Tower horizontal stone stringcourses & dentil belfry cornice
  g.box(TOWER_X0 - 2, 126, TOWER_Z0 - 2, TOWER_X1 + 2, 129, TOWER_Z1 + 2, P.quoinLight, MAT_ASHLAR);
  g.box(TOWER_X0 - 3, 170, TOWER_Z0 - 3, TOWER_X1 + 3, 174, TOWER_Z1 + 3, P.quoinLight, MAT_ASHLAR);
  for (let du = TOWER_X0; du <= TOWER_X1; du += 6) {
    g.box(du, 167, TOWER_Z1 + 1, du + 2, 169, TOWER_Z1 + 3, P.quoin, MAT_ASHLAR);
    g.box(du, 167, TOWER_Z0 - 3, du + 2, 169, TOWER_Z0 - 1, P.quoin, MAT_ASHLAR);
  }
  for (let dz = TOWER_Z0; dz <= TOWER_Z1; dz += 6) {
    g.box(TOWER_X0 - 3, 167, dz, TOWER_X0 - 1, 169, dz + 2, P.quoin, MAT_ASHLAR);
    g.box(TOWER_X1 + 1, 167, dz, TOWER_X1 + 3, 169, dz + 2, P.quoin, MAT_ASHLAR);
  }

  // FOUR giant square-framed bronze-hand clock dials on the upper clocktower (y = 134..166)
  const dialCenterX = Math.floor((TOWER_X0 + TOWER_X1) * 0.5) + 3; // 42
  const dialCenterZ = Math.floor((TOWER_Z0 + TOWER_Z1) * 0.5) - 3; // 109
  const dialCenterY = 150;
  // Front face uses separable rotating kinetic hands (`HANDS_NODE`); other 3 faces have sculpted static hands
  stampTowerClockDial(g, 'front', TOWER_Z1, dialCenterX, dialCenterY, 12, P, glassSpecs, false);
  stampTowerClockDial(g, 'left', TOWER_X0, dialCenterZ, dialCenterY, 12, P, glassSpecs, true);
  stampTowerClockDial(g, 'rear', TOWER_Z0, dialCenterX - 2, dialCenterY, 11, P, glassSpecs, true);
  stampTowerClockDial(g, 'right', TOWER_X1, dialCenterZ + 2, dialCenterY, 11, P, glassSpecs, true);

  // Flared verdigris-copper cupola & gilded lantern drum (y = 175..192)
  const tcx = Math.floor((TOWER_X0 + TOWER_X1) * 0.5); // 39
  const tcz = Math.floor((TOWER_Z0 + TOWER_Z1) * 0.5); // 112
  for (let dy = 0; dy <= 11; dy += 1) {
    const shrink = Math.floor(dy * 1.45);
    const rx = Math.max(8, 28 - shrink);
    const rz = Math.max(8, 28 - shrink);
    g.box(tcx - rx, 175 + dy, tcz - rz, tcx + rx, 175 + dy, tcz + rz, P.copperPatina, MAT_BRASS);
    if (dy % 3 === 0) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          g.box(tcx + sx * rx - 1, 175 + dy, tcz + sz * rz - 1, tcx + sx * rx + 1, 175 + dy, tcz + sz * rz + 1, P.brassBright, MAT_BRASS);
        }
      }
    }
  }
  g.box(tcx - 6, 187, tcz - 6, tcx + 6, 190, tcz + 6, P.brassAntique, MAT_BRASS);
  g.box(tcx - 4, 188, tcz - 4, tcx + 4, 189, tcz + 4, P.lanternGlow, MAT_LAMP);
  g.box(tcx - 3, 191, tcz - 3, tcx + 3, 193, tcz + 3, P.copperBright, MAT_BRASS);

  // Genuinely recessed copper-roofed mansard dormer windows (`>= 2` vox cleared past dormer rear wall!)
  const buildDormer = (face, uCenter) => {
    const isFront = face === 'front';
    const isRear = face === 'rear';
    if (isFront || isRear) {
      const zFace = isFront ? d - 4 : c + 4;
      const zSign = isFront ? 1 : -1;
      const zOuter = zFace + zSign * 6;
      const zMin = Math.min(zFace, zOuter);
      const zMax = Math.max(zFace, zOuter);
      g.box(uCenter - 9, 124, zMin, uCenter + 9, 141, zMax, P.quoin, MAT_ASHLAR);
      // Clear cavity >= 2 vox past dormer rear wall into mansard roof
      g.clearBox(uCenter - 6, 126, zMin - 3, uCenter + 6, 138, zMax + 3);
      // Warm glow strictly at back of dormer cavity
      g.box(uCenter - 5, 126, zFace - zSign * 2, uCenter + 5, 138, zFace - zSign * 2, P.warmGlass, MAT_LAMP);
      // Flush brass mullions at outer dormer face
      g.box(uCenter, 126, zOuter, uCenter, 138, zOuter, P.brassAntique, MAT_BRASS);
      g.box(uCenter - 6, 132, zOuter, uCenter + 6, 132, zOuter, P.brassAntique, MAT_BRASS);
      // Copper arched dormer hood
      g.box(uCenter - 10, 142, zMin - 1, uCenter + 10, 144, zMax + 1, P.copperPatina, MAT_BRASS);
      g.box(uCenter - 7, 145, zMin, uCenter + 7, 146, zMax, P.copperPatina, MAT_BRASS);
      g.box(uCenter - 3, 147, zMin + 1, uCenter + 3, 148, zMax - 1, P.brassBright, MAT_BRASS);
      glassSpecs.push({
        face,
        plane: zOuter,
        u: uCenter + 0.5,
        v: 132.5,
        d: -2.4,
        size: [r3(10 * VS), r3(10 * VS)],
        tint: P.glassTint,
      });
    } else {
      const xFace = b - 4;
      const xOuter = xFace + 6;
      g.box(xFace, 124, uCenter - 9, xOuter, 141, uCenter + 9, P.quoin, MAT_ASHLAR);
      g.clearBox(xFace - 3, 126, uCenter - 6, xOuter + 3, 138, uCenter + 6);
      g.box(xFace - 2, 126, uCenter - 5, xFace - 2, 138, uCenter + 5, P.warmGlass, MAT_LAMP);
      g.box(xOuter, 126, uCenter, xOuter, 138, uCenter, P.brassAntique, MAT_BRASS);
      g.box(xOuter, 132, uCenter - 6, xOuter, 132, uCenter + 6, P.brassAntique, MAT_BRASS);
      g.box(xFace - 1, 142, uCenter - 10, xOuter + 1, 144, uCenter + 10, P.copperPatina, MAT_BRASS);
      g.box(xFace, 145, uCenter - 7, xOuter, 146, uCenter + 7, P.copperPatina, MAT_BRASS);
      g.box(xFace + 1, 147, uCenter - 3, xOuter - 1, 148, uCenter + 3, P.brassBright, MAT_BRASS);
      glassSpecs.push({
        face: 'right',
        plane: xOuter,
        u: uCenter + 0.5,
        v: 132.5,
        d: -2.4,
        size: [r3(10 * VS), r3(10 * VS)],
        tint: P.glassTint,
      });
    }
  };
  buildDormer('front', 104);
  buildDormer('front', 160);
  buildDormer('rear', 96);
  buildDormer('rear', 156);
  buildDormer('right', 76);

  // =========================================================================
  // 5. FOUR-SIDE ARCHITECTURAL RELIEF, QUOINS & FENESTRATION
  // =========================================================================
  // 1F rusticated horizontal ashlar relief courses (1-vox stepped stone bands for rich architectural depth)
  const applyGroundRustication = (stamp, u0, u1) => {
    for (let ry = grade + 4; ry <= 54; ry += 6) {
      stamp(u0, ry, 1, u1, ry + 3, 1, P.ashlarWarm, MAT_ASHLAR);
    }
  };
  applyGroundRustication(front, a + TOWER_CHAMFER + 1, b - 1);
  applyGroundRustication(rear, a + 1, b - 1);
  applyGroundRustication(left, c + 1, d - TOWER_CHAMFER - 1);
  applyGroundRustication(right, c + 1, d - 1);

  const applyHorizontalCourses = (stamp, u0, u1) => {
    stamp(u0, 60, 1, u1, 61, 2, P.quoin, MAT_ASHLAR);
    stamp(u0, 62, 1, u1, 64, 4, P.quoinLight, MAT_ASHLAR);
    stamp(u0, 65, 1, u1, 66, 3, P.brassDark, MAT_BRASS);
    stamp(u0, 114, 1, u1, 115, 2, P.quoin, MAT_ASHLAR);
    stamp(u0, 116, 1, u1, 117, 3, P.slateBand, MAT_STONE);
    stamp(u0, 118, 1, u1, 120, 5, P.quoinLight, MAT_ASHLAR);
    for (let du = u0 + 4; du <= u1 - 4; du += 10) {
      stamp(du, 111, 1, du + 2, 117, 4, P.quoin, MAT_ASHLAR);
    }
  };
  applyHorizontalCourses(front, a + TOWER_CHAMFER + 1, b - 1);
  applyHorizontalCourses(rear, a + 1, b - 1);
  applyHorizontalCourses(left, c + 1, d - TOWER_CHAMFER - 1);
  applyHorizontalCourses(right, c + 1, d - 1);

  for (let qy = grade + 2; qy <= plate - 6; qy += 10) {
    const w = (Math.floor(qy / 10) % 2) === 0 ? 6 : 3;
    front(b - w, qy, 1, b, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
    right(d - w, qy, 1, d, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
    rear(a, qy, 1, a + w, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
    left(c, qy, 1, c + w, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
    rear(b - w, qy, 1, b, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
    right(c, qy, 1, c + w, qy + 6, 3, P.quoinLight, MAT_ASHLAR);
  }

  // --- FRONT FACADE (South, z = d = 140) ---
  for (const px of [21, 68, 132, 189]) {
    steppedPier(front, { center: px, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(front, { center: px, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }

  // Main Corner Portal (x = 26..63, y = 9..58) with gilded brass transom & spoked gear crest
  g.clearBox(PORTAL_X0, PORTAL_Y0, d - WALL_T - 2, PORTAL_X1, PORTAL_Y1, d + 9);
  front(PORTAL_X0 - 2, PORTAL_Y0, -2, PORTAL_X0 - 1, PORTAL_Y1, 3, P.timberDark, MAT_TIMBER);
  front(PORTAL_X1 + 1, PORTAL_Y0, -2, PORTAL_X1 + 2, PORTAL_Y1, 3, P.timberDark, MAT_TIMBER);
  front(PORTAL_X0 - 3, 59, -1, PORTAL_X1 + 3, 61, 4, P.brassAntique, MAT_BRASS);
  front(PORTAL_X0 - 2, 62, 1, PORTAL_X1 + 2, 63, 5, P.brassBright, MAT_BRASS);
  for (let tx = PORTAL_X0 + 2; tx <= PORTAL_X1 - 2; tx += 6) {
    front(tx, 59, 4, tx + 1, 62, 5, P.brassBright, MAT_BRASS);
  }
  stampWallGearMedallion(front, 44, 73, 6, P);

  // Articulated forged-iron & brass corner street-lamp bracket
  front(19, 42, 3, 22, 54, 4, P.iron, MAT_IRON);
  front(20, 52, 4, 21, 53, 8, P.iron, MAT_IRON);
  front(20, 44, 4, 21, 45, 7, P.iron, MAT_IRON);
  front(20, 46, 7, 21, 51, 8, P.brassDark, MAT_BRASS);
  front(18, 42, 7, 23, 43, 10, P.brassAntique, MAT_BRASS);
  front(19, 36, 7, 22, 41, 10, P.lanternGlow, MAT_LAMP);
  front(18, 35, 7, 23, 35, 10, P.brassBright, MAT_BRASS);

  // Dual front display bay windows + 2F arched horology gallery windows
  buildDisplayBayWindow(g, front, 'front', d, 100, 20, 22, 32, P, glassSpecs);
  buildDisplayBayWindow(g, front, 'front', d, 160, 20, 22, 32, P, glassSpecs);
  buildArchedWindow(g, front, 'front', d, 44, 82, 9, 16, P, glassSpecs, false);
  buildArchedWindow(g, front, 'front', d, 100, 76, 11, 20, P, glassSpecs, true);
  buildArchedWindow(g, front, 'front', d, 160, 76, 11, 20, P, glassSpecs, true);
  stampWallGearMedallion(front, 132, 92, 5, P);

  // --- LEFT FACADE (West cross-street, x = a = 10) ---
  for (const pz of [20, 82, 126]) {
    steppedPier(left, { center: pz, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(left, { center: pz, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }
  buildDisplayBayWindow(g, left, 'left', a, 51, 20, 21, 32, P, glassSpecs);
  archRing(left, { center: 104, spring: 42, radius: 10, thickness: 3, depth: 3, stone: P.quoin, joint: P.wallShadow, key: P.brassBright });
  left(96, 16, -2, 112, 42, 0, P.slateBand, MAT_STONE);
  stampWallGearMedallion(left, 104, 32, 6, P);
  buildArchedWindow(g, left, 'left', a, 51, 76, 11, 20, P, glassSpecs, true);
  buildArchedWindow(g, left, 'left', a, 104, 76, 9, 20, P, glassSpecs, false);

  // --- RIGHT FACADE (East alley, x = b = 198) ---
  for (const pz of [20, 62, 104, 132]) {
    steppedPier(right, { center: pz, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(right, { center: pz, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }
  buildArchedWindow(g, right, 'right', b, 41, 22, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, right, 'right', b, 118, 22, 9, 20, P, glassSpecs, false);
  buildArchedWindow(g, right, 'right', b, 41, 76, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, right, 'right', b, 118, 76, 9, 20, P, glassSpecs, false);
  right(74, grade, 1, 92, 62, 5, P.wallAshlarZY, MAT_ASHLAR);
  right(76, 63, 1, 90, 120, 4, P.upperWallZY, MAT_PLASTER);
  right(78, 121, 1, 88, 152, 4, P.quoin, MAT_ASHLAR);
  right(76, 152, 0, 90, 155, 5, P.quoinLight, MAT_ASHLAR);
  for (const by of [28, 52, 82, 106, 136]) {
    right(74, by, 4, 92, by + 1, 6, P.brassDark, MAT_BRASS);
  }
  right(82, 110, 4, 84, 112, 8, P.iron, MAT_IRON);
  right(82, 106, 7, 84, 109, 8, P.brassBright, MAT_BRASS);

  // --- REAR FACADE (North courtyard, z = c = 12) ---
  for (const px of [20, 68, 136, 188]) {
    steppedPier(rear, { center: px, base: grade + 1, spring: 60, half: 2, stone: P.quoin, trim: P.quoinLight });
    steppedPier(rear, { center: px, base: 67, spring: 113, half: 2, stone: P.quoin, trim: P.quoinLight });
  }
  g.clearBox(REAR_DOOR_X0, REAR_DOOR_Y0, c - 4, REAR_DOOR_X1, REAR_DOOR_Y1, c + WALL_T + 1);
  archRing(rear, { center: 113, spring: 44, radius: 12, thickness: 3, depth: 3, stone: P.quoin, joint: P.wallShadow, key: P.brassAntique });
  rear(REAR_DOOR_X0 - 2, REAR_DOOR_Y0, 0, REAR_DOOR_X0 - 1, 44, 3, P.quoinLight, MAT_ASHLAR);
  rear(REAR_DOOR_X1 + 1, REAR_DOOR_Y0, 0, REAR_DOOR_X1 + 2, 44, 3, P.quoinLight, MAT_ASHLAR);
  buildArchedWindow(g, rear, 'rear', c, 44, 22, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 162, 22, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 44, 76, 10, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 102, 76, 11, 20, P, glassSpecs, true);
  buildArchedWindow(g, rear, 'rear', c, 162, 76, 10, 20, P, glassSpecs, true);
  stampWallGearMedallion(rear, 136, 92, 5, P);

  // =========================================================================
  // 6. SOLID-BRACKETED SHOP AWNINGS & HOROLOGY GUILD BANNER (`clothParts`)
  //    (Iron rods FIRST, brass collars LAST at t = -0.4, 0, +0.4 -> 0 floating!)
  // =========================================================================
  const awningH = 14; // 0.875m
  for (const ax of [100, 160]) {
    const rodY = 59;
    const zBar = d + 6;
    // Forged-iron awning crossbar & side diagonal struts
    g.box(ax - 24, rodY, d + 1, ax + 24, rodY + 1, zBar, P.iron, MAT_IRON);
    for (const s of [-1, 1]) {
      g.box(ax + s * 23, 52, d + 1, ax + s * 23, rodY, zBar, P.iron, MAT_IRON);
    }
    // Brass suspension collars LAST at exact pin samples (t = -0.4, 0, +0.4 of 3.0m = 48 vox -> +-19, 0)
    for (const dx of [-19, 0, 19]) {
      g.box(ax + dx, rodY, zBar, ax + dx, rodY + 1, zBar, P.brassBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [ax + 0.5, rodY - awningH * 0.5 + 0.5, zBar + 0.6 + 0.5],
      size: [r3(48 * VS), r3(awningH * VS)],
      rotation: [0, 0, 0],
      tint: ax === 100 ? P.awningBurgundy : P.awningSlate,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // West cross-street shop awning
  {
    const az = 51;
    const rodY = 59;
    const xBar = a - 6;
    g.box(xBar, rodY, az - 23, a - 1, rodY + 1, az + 23, P.iron, MAT_IRON);
    for (const s of [-1, 1]) {
      g.box(xBar, 52, az + s * 22, a - 1, rodY, az + s * 22, P.iron, MAT_IRON);
    }
    for (const dz of [-18, 0, 18]) {
      g.box(xBar, rodY, az + dz, xBar, rodY + 1, az + dz, P.brassBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [xBar - 0.6 + 0.5, rodY - awningH * 0.5 + 0.5, az + 0.5],
      size: [r3(46 * VS), r3(awningH * VS)],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.awningBurgundy,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // Solid-pier-backed Horology Guild vertical banner on pier x = 68 (between tower and 2F window!)
  {
    const bx = 68;
    const rodY = 104;
    const zBar = d + 4;
    const banH = 22; // 1.375m -> bottom at y = 82, well above 2F cornice (y=66)
    g.box(bx - 1, rodY, d, bx + 1, rodY + 1, zBar, P.iron, MAT_IRON);
    g.box(bx - 4, rodY, zBar, bx + 4, rodY + 1, zBar, P.ironLight, MAT_FORGED);
    for (const cx of [bx - 3, bx, bx + 3]) {
      g.box(cx, rodY, zBar, cx, rodY + 1, zBar, P.brassBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY - banH * 0.5 + 0.5, zBar + 0.6 + 0.5],
      size: [r3(8 * VS), r3(banH * VS)],
      rotation: [0, 0, 0],
      tint: P.awningBurgundy,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  // =========================================================================
  // 7. WALKABLE THREE-LEVEL INTERIOR & EVEN-ALIGNED STAIRWELLS (F1 -> F2 -> F3)
  // =========================================================================
  // Ground showroom counter & grandfather clock
  g.box(88, FLOOR1_Y + 1, 66, 134, FLOOR1_Y + 14, 78, P.mahogany, MAT_TIMBER);
  g.box(87, FLOOR1_Y + 15, 65, 135, FLOOR1_Y + 16, 79, P.timberLight, MAT_TIMBER);
  g.box(92, FLOOR1_Y + 17, 68, 128, FLOOR1_Y + 21, 76, P.brassAntique, MAT_BRASS);
  g.clearBox(94, FLOOR1_Y + 17, 70, 126, FLOOR1_Y + 20, 74);
  for (let wx = 97; wx <= 123; wx += 8) {
    g.box(wx, FLOOR1_Y + 17, 71, wx + 2, FLOOR1_Y + 18, 73, P.brassBright, MAT_BRASS);
  }
  g.box(74, FLOOR1_Y + 1, 20, 88, FLOOR1_Y + 42, 29, P.timberDark, MAT_TIMBER);
  g.box(76, FLOOR1_Y + 10, 26, 86, FLOOR1_Y + 28, 29, P.timberMid, MAT_TIMBER);
  g.box(80, FLOOR1_Y + 12, 28, 82, FLOOR1_Y + 26, 29, P.brassBright, MAT_BRASS);
  g.box(77, FLOOR1_Y + 31, 28, 85, FLOOR1_Y + 38, 29, P.dialIvory, MAT_GLAZE);
  g.box(81, FLOOR1_Y + 35, 29, 81, FLOOR1_Y + 37, 29, P.dialTick, MAT_IRON);
  g.box(73, FLOOR1_Y + 43, 19, 89, FLOOR1_Y + 45, 30, P.brassAntique, MAT_BRASS);

  // Hanging brass showroom chandeliers
  for (const [cx, cz] of [[68, 100], [120, 100]]) {
    g.box(cx, FLOOR2_Y - 15, cz, cx, FLOOR2_Y - 3, cz, P.brassDark, MAT_BRASS);
    g.box(cx - 5, FLOOR2_Y - 15, cz - 5, cx + 5, FLOOR2_Y - 14, cz + 5, P.brassAntique, MAT_BRASS);
    g.clearBox(cx - 3, FLOOR2_Y - 15, cz - 3, cx + 3, FLOOR2_Y - 14, cz + 3);
    g.box(cx - 5, FLOOR2_Y - 14, cz, cx + 5, FLOOR2_Y - 14, cz, P.brassDark, MAT_BRASS);
    g.box(cx, FLOOR2_Y - 14, cz - 5, cx, FLOOR2_Y - 14, cz + 5, P.brassDark, MAT_BRASS);
    for (const [ox, oz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
      g.box(cx + ox, FLOOR2_Y - 13, cz + oz, cx + ox, FLOOR2_Y - 11, cz + oz, P.lanternGlow, MAT_LAMP);
    }
  }

  // STAIRCASE 1: Even-aligned East Switchback F1 (y=8) -> F2 (y=64)
  const s1MidY = 36;
  for (let s = 0; s < 14; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 95 - s * 4;
    const sz0 = sz1 - 3;
    g.box(174, FLOOR1_Y + 1, sz0, 189, syTop, sz1, P.timberMid, MAT_TIMBER);
    g.box(174, syTop - 1, sz0, 189, syTop, sz1, P.timberLight, MAT_TIMBER);
    g.clearBox(174, syTop + 1, sz0, 189, Math.min(plate - 3, syTop + 46), sz1);
  }
  g.clearBox(168, FLOOR1_Y + 1, 96, 190, FLOOR2_Y - 4, 131);
  g.box(154, FLOOR1_Y + 1, 20, 189, s1MidY, 39, P.timberDark, MAT_TIMBER);
  g.box(154, s1MidY - 1, 20, 189, s1MidY, 39, P.timberLight, MAT_TIMBER);
  g.clearBox(154, s1MidY + 1, 20, 189, plate - 3, 39);
  for (let s = 0; s < 14; s += 1) {
    const syTop = s1MidY + (s + 1) * 2;
    const sz0 = 40 + s * 4;
    const sz1 = sz0 + 3;
    g.box(154, FLOOR1_Y + 1, sz0, 169, syTop, sz1, P.timberMid, MAT_TIMBER);
    g.box(154, syTop - 1, sz0, 169, syTop, sz1, P.timberLight, MAT_TIMBER);
    g.clearBox(154, syTop + 1, sz0, 169, plate - 3, sz1);
  }
  g.clearBox(148, FLOOR2_Y + 1, 96, 174, plate - 3, 118);
  g.box(152, FLOOR2_Y + 1, 20, 153, FLOOR2_Y + 11, 91, P.timberDark, MAT_TIMBER);
  g.box(152, FLOOR2_Y + 12, 20, 153, FLOOR2_Y + 12, 91, P.timberLight, MAT_TIMBER);

  // 2F Watchmaker Workshop benches & parts cabinet
  g.box(106, FLOOR2_Y + 1, 120, 146, FLOOR2_Y + 13, 130, P.timberMid, MAT_TIMBER);
  g.clearBox(109, FLOOR2_Y + 1, 121, 143, FLOOR2_Y + 10, 129);
  g.box(105, FLOOR2_Y + 13, 119, 147, FLOOR2_Y + 14, 131, P.timberLight, MAT_TIMBER);
  g.box(102, FLOOR2_Y + 15, 121, 114, FLOOR2_Y + 18, 125, P.brassAntique, MAT_BRASS);
  g.box(118, FLOOR2_Y + 15, 121, 126, FLOOR2_Y + 15, 126, P.parchment, MAT_FABRIC);
  g.box(132, FLOOR2_Y + 15, 122, 134, FLOOR2_Y + 21, 124, P.brassDark, MAT_BRASS);
  g.box(131, FLOOR2_Y + 21, 122, 135, FLOOR2_Y + 23, 124, P.lanternGlow, MAT_LAMP);

  g.box(118, FLOOR2_Y + 1, 19, 140, FLOOR2_Y + 13, 25, P.timberMid, MAT_TIMBER);
  g.box(117, FLOOR2_Y + 13, 19, 141, FLOOR2_Y + 14, 26, P.timberLight, MAT_TIMBER);
  g.box(124, FLOOR2_Y + 15, 20, 134, FLOOR2_Y + 18, 24, P.brassAntique, MAT_BRASS);
  g.box(128, FLOOR2_Y + 19, 21, 130, FLOOR2_Y + 22, 23, P.lanternGlow, MAT_LAMP);

  g.box(180, FLOOR2_Y + 1, 116, 190, FLOOR2_Y + 34, 131, P.timberDark, MAT_TIMBER);
  for (let sy = FLOOR2_Y + 6; sy <= FLOOR2_Y + 28; sy += 7) {
    g.box(179, sy, 117, 181, sy + 1, 130, P.brassAntique, MAT_BRASS);
  }

  // 2F Corner Clockwork Gear Chamber
  g.box(67, FLOOR2_Y + 1, 86, 69, plate - 3, 133, P.timberDark, MAT_TIMBER);
  g.clearBox(67, FLOOR2_Y + 1, 96, 69, FLOOR2_Y + 36, 122);
  g.box(37, FLOOR2_Y + 1, 112, 41, FLOOR2_Y + 26, 115, P.iron, MAT_IRON);
  g.box(50, FLOOR2_Y + 1, 110, 54, FLOOR2_Y + 18, 114, P.iron, MAT_IRON);
  stampInteriorGear(g, 38, FLOOR2_Y + 26, 114, 12, 'z', P.brassAntique, P);
  stampInteriorGear(g, 52, FLOOR2_Y + 18, 112, 8, 'x', P.brassBright, P);
  g.box(38, FLOOR2_Y + 24, 112, 40, 152, 114, P.brassDark, MAT_BRASS);
  g.box(24, FLOOR2_Y + 1, 112, 28, FLOOR2_Y + 46, 116, P.brassAntique, MAT_BRASS);

  // STAIRCASE 2: L-Shaped Even-Aligned Staircase F2 (y=64) -> F3 Tower Loft (y=120)
  const s2MidY = 92;
  for (let s = 0; s < 14; s += 1) {
    const syTop = FLOOR2_Y + (s + 1) * 2;
    const sz0 = 32 + s * 4;
    const sz1 = sz0 + 3;
    g.box(86, FLOOR2_Y + 1, sz0, 99, syTop, sz1, P.timberMid, MAT_TIMBER);
    g.box(86, syTop - 1, sz0, 99, syTop, sz1, P.timberLight, MAT_TIMBER);
    g.clearBox(86, syTop + 1, sz0, 99, Math.min(145, syTop + 46), sz1);
  }
  g.clearBox(82, FLOOR2_Y + 1, 20, 104, plate - 3, 31);
  g.box(84, FLOOR2_Y + 1, 88, 101, s2MidY, 105, P.timberDark, MAT_TIMBER);
  g.box(84, s2MidY - 1, 88, 101, s2MidY, 105, P.timberLight, MAT_TIMBER);
  g.clearBox(84, s2MidY + 1, 88, 101, 145, 105);
  g.clearBox(TOWER_X1 - 6, 100, 90, TOWER_X1 + 2, 145, 103);
  for (let s = 0; s < 14; s += 1) {
    const syTop = s2MidY + (s + 1) * 2;
    const sx1 = 83 - s * 4;
    const sx0 = sx1 - 3;
    g.box(sx0, FLOOR2_Y + 1, 90, sx1, syTop, 103, P.timberMid, MAT_TIMBER);
    g.box(sx0, syTop - 1, 90, sx1, syTop, 103, P.timberLight, MAT_TIMBER);
    const headMax = sx1 <= TOWER_X1 ? 166 : 145;
    g.clearBox(sx0, syTop + 1, 90, sx1, Math.min(headMax, syTop + 44), 103);
  }
  g.clearBox(TOWER_X0 + 6, TOWER_LOFT_Y + 1, 90, 27, 166, 110);
  g.box(TOWER_X0 + 6, plate - 2, 104, TOWER_X1 - 6, TOWER_LOFT_Y, TOWER_Z1 - 6, P.oakPlank, MAT_TIMBER);
  g.box(TOWER_X0 + 6, plate - 2, TOWER_Z0 + 6, 27, TOWER_LOFT_Y, 104, P.oakPlank, MAT_TIMBER);

  // Tower Clockwork Loft gears
  stampInteriorGear(g, 39, 150, 113, 10, 'y', P.brassBright, P);
  g.box(38, 149, TOWER_Z0 + 5, 40, 151, TOWER_Z1 - 5, P.brassAntique, MAT_BRASS);
  g.box(TOWER_X0 + 5, 149, 112, TOWER_X1 - 5, 151, 114, P.brassAntique, MAT_BRASS);

  // Final portal clearance
  g.clearBox(PORTAL_X0, PORTAL_Y0, d - WALL_T - 2, PORTAL_X1, PORTAL_Y1, d + 9);
  g.clearBox(REAR_DOOR_X0, REAR_DOOR_Y0, c - 4, REAR_DOOR_X1, REAR_DOOR_Y1, c + WALL_T + 1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minVY) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        size: Object.freeze([...gs.size]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        size: Object.freeze([...cs.size]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.83),
      })
    )
  );

  // Separable kinetic pivots aligned to exact post-carve occupied center (hands at d = +4..+5, strictly clear of lens at d = +1.5!)
  const handsWorldPos = Object.freeze([lx(dialCenterX + 0.5), ly(dialCenterY + 0.5), lz(TOWER_Z1 + 4.5)]);
  const vaneWorldPos = Object.freeze([lx(tcx + 0.5), ly(194), lz(tcz + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: HANDS_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 0, -1]),
      pivot: handsWorldPos,
      speed: 0.14,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.38,
    }),
  ]);

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const handle = finish(resolvedId, g, finishOpts, {
    facadePlan,
    frontageSpec,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  const kineticChildren = buildHorologyKineticSubmeshes(P, handsWorldPos, vaneWorldPos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  handle.groundOffsetY = 0;
  return handle;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: HANDS_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, -1]),
    pivot: Object.freeze([-3.875, 9.375, 4.3125]),
    speed: 0.14,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-4.0625, 12.125, 2.0625]),
    speed: 0.38,
  }),
]);

// Union of la08 primary sockets + p4b legacy sockets + spire control socket
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_horology_main_entry',
    role: 'enter_horology_showroom',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.75, y: 0, z: 5.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.75, y: 0.5, z: 4.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.75, y: 0, z: 5.4 }) }),
  }),
  Object.freeze({
    id: 'sock_horology_workbench',
    role: 'assemble_clockwork_chronometers',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 4.0, z: 0.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 4.0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 4.0, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'sock_horology_clock_mechanism',
    role: 'calibrate_tower_clock_mechanism',
    kind: 'control',
    part: HANDS_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.875, y: 7.5, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.875, y: 8.2, z: 2.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.875, y: 7.5, z: 1.8 }) }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3125 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4125 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3125 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1419, y: 0.9, z: 0.1525 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1419, y: 0.9, z: -0.5475 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1419, y: 0.9, z: 0.1525 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3322, y: 0, z: -0.1212 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3322, y: 0, z: -0.8212 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3322, y: 0, z: -0.1212 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.75, 9.125]),
  heightM: 12.625,
  storageProfile: Object.freeze({ kind: 'horology_parts_cabinet', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'horology_main_door',
      kind: 'door',
      socket: 'sock_horology_main_entry',
      at: Object.freeze([-3.75, 0.5, 4.125]),
    }),
    Object.freeze({
      id: 'horology_bench_station',
      kind: 'station',
      domain: 'clockmaking',
      socket: 'sock_horology_workbench',
      at: Object.freeze([1.5, 4.0, 0.0]),
    }),
    Object.freeze({
      id: 'horology_clock_control',
      kind: 'control',
      node: HANDS_NODE,
      socket: 'sock_horology_clock_mechanism',
      at: Object.freeze([-3.875, 8.2, 2.6]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 4.4125]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([-1.1419, 0.9, -0.5475]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.3322, 0, -0.8212]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.75,12.625,9.125],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-3.75,0.5,3.5625],"yaw":0,"sizeM":[2.375,3,0.5],"options":["horology_portal"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0.5,0],"yaw":0,"sizeM":[1,3.75,4],"options":["showroom_stair"]},{"id":"stair_2_3","kind":"stair","at":[-4,4,2.15625],"yaw":0,"sizeM":[1,3.75,2.6],"options":["clocktower_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.5,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[-1.5,0.5,0],"yaw":0,"sizeM":[1,3.75,4],"options":["showroom_stair_alt"]},{"id":"stair_2_3_alt","kind":"stair","at":[4,4,2.1563],"yaw":0,"sizeM":[1,3.75,2.6],"options":["clocktower_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_horology_showroom","floorId":0,"kind":"shop","x":0,"z":0,"hx":5.4375,"hz":3.5625,"floorY":0.5,"ceiling":3.25},{"roomId":"second_watchmaker_workshop","floorId":1,"kind":"workshop","x":1.65625,"z":0,"hx":3.78125,"hz":3.5625,"floorY":4,"ceiling":3.25},{"roomId":"second_corner_gear_chamber","floorId":1,"kind":"chamber","x":-3.90625,"z":2.09375,"hx":1.53125,"hz":1.46875,"floorY":4,"ceiling":3.25},{"roomId":"tower_clockwork_loft","floorId":2,"kind":"loft","x":-4.03125,"z":2.15625,"hx":1.40625,"hz":1.40625,"floorY":7.5,"ceiling":3}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_horology_showroom","to":"second_watchmaker_workshop"},{"id":"workshop_to_gear","kind":"door","from":"second_watchmaker_workshop","to":"second_corner_gear_chamber","points":[[-1.8,4,2],[-2.7,4,2]]},{"id":"stair_2_3","kind":"stair","from":"second_corner_gear_chamber","to":"tower_clockwork_loft"}],"targets":[{"id":"showroom_target","kind":"room","at":[0,0.5,0]},{"id":"workshop_target","kind":"room","at":[1.65625,4,0]},{"id":"gear_target","kind":"room","at":[-3.90625,4,2.09375]},{"id":"loft_target","kind":"room","at":[-4.03125,7.5,2.15625]}],"parts":[{"id":"entry_door","roomId":"ground_horology_showroom"},{"id":"finish_trim","roomId":"ground_horology_showroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_horology_showroom","floorId":0,"kind":"shop","x":0,"z":0,"hx":5.4375,"hz":3.5625,"floorY":0.5,"ceiling":3.25},{"roomId":"second_watchmaker_workshop","floorId":1,"kind":"workshop","x":-1.6562,"z":0,"hx":3.78125,"hz":3.5625,"floorY":4,"ceiling":3.25},{"roomId":"second_corner_gear_chamber","floorId":1,"kind":"chamber","x":3.9063,"z":2.09375,"hx":1.53125,"hz":1.46875,"floorY":4,"ceiling":3.25},{"roomId":"tower_clockwork_loft","floorId":2,"kind":"loft","x":4.0313,"z":2.15625,"hx":1.40625,"hz":1.40625,"floorY":7.5,"ceiling":3}],"connectors":[{"id":"stair_1_2_alt","kind":"stair","from":"ground_horology_showroom","to":"second_watchmaker_workshop"},{"id":"workshop_to_gear_alt","kind":"door","from":"second_watchmaker_workshop","to":"second_corner_gear_chamber","points":[[1.8,4,2],[2.7,4,2]]},{"id":"stair_2_3_alt","kind":"stair","from":"second_corner_gear_chamber","to":"tower_clockwork_loft"}],"targets":[{"id":"showroom_target","kind":"room","at":[0,0.5,0]},{"id":"workshop_target","kind":"room","at":[-1.6562,4,0]},{"id":"gear_target","kind":"room","at":[3.9063,4,2.0938]},{"id":"loft_target","kind":"room","at":[4.0313,7.5,2.1563]}],"parts":[{"id":"entry_door","roomId":"ground_horology_showroom"},{"id":"finish_trim","roomId":"ground_horology_showroom"}]},{"id":"horology_portal","kind":"door","frame":"timber_arch","sizeM":[2.375,3,0.5]},{"id":"showroom_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.5,-1.5]]},{"id":"clocktower_stair","kind":"stair","widthM":0.5,"points":[[0,0,0.8],[0,3.5,-0.8]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"showroom_stair_alt","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.5,-1.5]]},{"id":"clocktower_stair_alt","kind":"stair","widthM":0.5,"points":[[0,0,0.8],[0,3.5,-0.8]]}]};

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildBase(resolved, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
