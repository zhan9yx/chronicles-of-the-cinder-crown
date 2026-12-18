/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_deep_vent_ladder_shaft.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_deep_vent_ladder_shaft` (深层通风竖梯 / Deep-Stratum Ventilation Rung Shaft).
 *
 * Deepwell dwarven dressed-stone ventilation tower and ladder-shaft collar house architecture:
 * - Solid grounded cofferdam basalt plinth from y = 0 (`groundOffsetY = 0`) with stepped stone
 *   approach stairs and riveted-iron arched maintenance portal facing +Z (`archRing` via `wallFrame`).
 * - Forecourt dry-carved shaft-wall condensation drainage trough (`forecourt_condensate_drain_trough`)
 *   fed by a patinated copper condensate drainpipe driven by strict v2 `waterLayout` (1 pool + 1 pour
 *   flow, zero static water voxels).
 * - Walkable collar maintenance house (`deep_vent_collar_house`) surrounding a through-going central
 *   dressed-stone ventilation shaft fitted with a riveted rustproof bronze climbing ladder, damper-
 *   wheel console with glowing barometric rune gauge (`emissive_rune` 4x4x2), climbing-rope rack,
 *   and inspection log desk.
 * - Tapered upper ventilation tower (`y = 52..96`) topped with a copper vent hood, cavern warning
 *   beacon (`emissive_glow` 4x4x4), portal warning lamps, and interior shaft maintenance bulkhead
 *   lamps (`emissive_glow` >= 2x2x2), all physically anchored into solid masonry.
 * - 6 iron-mullioned real glass windows (`glassPanes`), 4 airflow-test streamers and oilcloth dust
 *   curtains (`clothParts`), and 3 pivot-centered kinetic sub-meshes (`localMinY === 0`, zero
 *   double-offset): rotating upper exhaust turbine fan (`rotate`), hinged tower inspection hatch
 *   (`actuator`), and hanging pulley hoist basket (`oscillate`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_deep_vent_ladder_shaft';

const OLD_VS = 0.08;
const VS = 0.0625; // 16 voxels/m (6.25cm Variant B)
const SCALE = OLD_VS / VS;

function createScaledGrid(fg, s, dimX, dimY, dimZ) {
  const s0 = (v) => Math.round(v * s);
  const s1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  return {
    dimX,
    dimY,
    dimZ,
    w: dimX,
    h: dimY,
    d: dimZ,
    width: dimX,
    height: dimY,
    depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, colorOrPaint, materialKey) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, colorOrPaint, materialKey) {
      const fx0 = s0(x), fy0 = s0(y), fz0 = s0(z);
      const fx1 = s1(x, fx0), fy1 = s1(y, fy0), fz1 = s1(z, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    get(x, y, z) {
      return fg.get(s0(x), s0(y), s0(z));
    },
  };
}

const W = 128; // 10.24m
const H = 118; // 9.44m
const D = 128; // 10.24m

const CX = 64;
const CZ = 64;
const FLOOR_Y = 8;
const PLATE_Y = 52;

const TURBINE_NODE = 'vent_shaft_exhaust_turbine';
const HATCH_NODE = 'vent_shaft_inspection_hatch';
const BASKET_NODE = 'vent_shaft_hoist_pulley_basket';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * OLD_VS),
    y: r4(vy * OLD_VS),
    z: r4((vz - CZ) * OLD_VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * OLD_VS),
    r4(vy * OLD_VS),
    r4((vz - CZ) * OLD_VS),
  ]);

export const facadePlan = Object.freeze({
  a: 16,
  b: 112,
  c: 16,
  d: 104,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * OLD_VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'deep_vent_collar_house',
      name: '矮人深层通风竖井检修房',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * OLD_VS),
      boundsVoxels: Object.freeze({ x0: 21, x1: 107, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 21, z1: 99 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_vent_maintenance_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 50, x1: 78, y0: 0, y1: FLOOR_Y, z0: 104, z1: 116 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_vent_maintenance_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * OLD_VS),
      clearHeightMeters: r3(30 * OLD_VS),
      boundsVoxels: Object.freeze({ x0: 52, x1: 75, y0: FLOOR_Y + 1, y1: 39, z0: 99, z1: 106 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_condensate_drain_trough',
      kind: 'shaft_condensate_drainage_trough',
      bedYMeters: r4(5 * OLD_VS),
      rimYMeters: r4(10 * OLD_VS),
      surfaceYMeters: r4(9.0 * OLD_VS),
      boundsVoxels: Object.freeze({ x0: 21, y0: 5, z0: 110, x1: 39, y1: 10, z1: 116 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_exhaust_turbine_control',
    role: 'control',
    label: '调节通风涡轮排风扇风门棘轮',
    approachLocal: Object.freeze({ position: staticPos(84, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(94, FLOOR_Y + 10, 30) }),
    exitLocal: Object.freeze({ position: staticPos(80, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_barometric_rune_gauge',
    role: 'clue',
    label: '读取地底气压符文表与浊气刻度',
    approachLocal: Object.freeze({ position: staticPos(84, FLOOR_Y, 36) }),
    contactLocal: Object.freeze({ position: staticPos(96, FLOOR_Y + 14, 28) }),
    exitLocal: Object.freeze({ position: staticPos(80, FLOOR_Y, 42) }),
  }),
  Object.freeze({
    id: 'sock_rope_rung_storage',
    role: 'storage',
    label: '取用井筒攀爬麻绳与备用青铜梯级',
    approachLocal: Object.freeze({ position: staticPos(38, FLOOR_Y, 36) }),
    contactLocal: Object.freeze({ position: staticPos(28, FLOOR_Y + 8, 34) }),
    exitLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 42) }),
  }),
  Object.freeze({
    id: 'sock_shaft_inspection_log',
    role: 'text',
    label: '翻阅矮人矿师风井排浊巡检日志',
    approachLocal: Object.freeze({ position: staticPos(84, FLOOR_Y, 70) }),
    contactLocal: Object.freeze({ position: staticPos(96, FLOOR_Y + 9, 70) }),
    exitLocal: Object.freeze({ position: staticPos(80, FLOOR_Y, 70) }),
  }),
  Object.freeze({
    id: 'sock_condensate_drain_water',
    role: 'water',
    label: '检视井壁冷凝排水石槽与铜管',
    approachLocal: Object.freeze({ position: staticPos(30, 2, 120) }),
    contactLocal: Object.freeze({ position: staticPos(30, 9, 113) }),
    exitLocal: Object.freeze({ position: staticPos(30, 2, 124) }),
  }),
  Object.freeze({
    id: 'sock_warning_beacon_light',
    role: 'light',
    label: '检修井口警示航标灯与井筒检修灯',
    approachLocal: Object.freeze({ position: staticPos(44, FLOOR_Y, 112) }),
    contactLocal: Object.freeze({ position: staticPos(44, 18, 108) }),
    exitLocal: Object.freeze({ position: staticPos(48, FLOOR_Y, 116) }),
  }),
  Object.freeze({
    id: 'sock_hoist_basket_control',
    role: 'control',
    label: '启降风井门廊检修吊篮滑轮',
    approachLocal: Object.freeze({ position: staticPos(92, 2, 114) }),
    contactLocal: Object.freeze({ position: staticPos(92, 42, 109) }),
    exitLocal: Object.freeze({ position: staticPos(96, 2, 118) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_ventilation_ladder_shafts',
  variantId: 'p4s2_deep_vent_ladder_shaft',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: TURBINE_NODE,
    node: TURBINE_NODE,
    label: '顶层通风涡轮排风扇',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.0,
    speed: 1.8,
    phase: 0.0,
    pivot: staticVec3(64, 88, 60),
  }),
  Object.freeze({
    id: HATCH_NODE,
    node: HATCH_NODE,
    label: '风井中段铰链检修盖',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.25,
    speed: 1.1,
    phase: 0.4,
    pivot: staticVec3(64, 62, 87),
  }),
  Object.freeze({
    id: BASKET_NODE,
    node: BASKET_NODE,
    label: '井口检修吊篮滑轮',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.09,
    speed: 1.25,
    phase: 0.8,
    pivot: staticVec3(92, 48, 109),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_exhaust_turbine_control',
      kind: 'control',
      socket: 'sock_exhaust_turbine_control',
      node: TURBINE_NODE,
      at: staticVec3(94, FLOOR_Y + 10, 30),
    }),
    Object.freeze({
      id: 'port_barometric_rune_clue',
      kind: 'clue',
      socket: 'sock_barometric_rune_gauge',
      at: staticVec3(96, FLOOR_Y + 14, 28),
    }),
    Object.freeze({
      id: 'port_rope_rung_storage',
      kind: 'storage',
      socket: 'sock_rope_rung_storage',
      slots: 12,
      accepts: Object.freeze(['hemp_rope', 'bronze_rung', 'vent_filter', 'lamp_oil']),
      at: staticVec3(28, FLOOR_Y + 8, 34),
    }),
    Object.freeze({
      id: 'port_inspection_log_text',
      kind: 'text',
      socket: 'sock_shaft_inspection_log',
      at: staticVec3(96, FLOOR_Y + 9, 70),
    }),
    Object.freeze({
      id: 'port_condensate_drain_water',
      kind: 'water',
      socket: 'sock_condensate_drain_water',
      at: staticVec3(30, 9, 113),
    }),
    Object.freeze({
      id: 'port_warning_beacon_light',
      kind: 'light',
      socket: 'sock_warning_beacon_light',
      at: staticVec3(44, 18, 108),
    }),
    Object.freeze({
      id: 'port_hoist_basket_control',
      kind: 'control',
      socket: 'sock_hoist_basket_control',
      node: BASKET_NODE,
      at: staticVec3(92, 42, 109),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '深层通风竖梯',
  nameEn: 'Deep-Stratum Ventilation Rung Shaft',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'deepwell_ventilation_ladder_shafts',
  variantId: 'p4s2_deep_vent_ladder_shaft',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(24 * OLD_VS),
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
    metalness: 0.44,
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
    id: "forecourt_condensate_drain_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 334,
    spillRimY: 0.816,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_condensate_drain_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.7203,
          y: 0.816,
          z: 3.9198,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2208,
      }),
      Object.freeze({
        id: "forecourt_condensate_drain_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.7203,
          y: 0.966,
          z: 3.7938,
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
    id: "forecourt_condensate_drain_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.7203,
      y: 1.066,
      z: 3.9198,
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
  const fg = grid(Math.round(W * SCALE), Math.round(H * SCALE), Math.round(D * SCALE), VS);
  const g = createScaledGrid(fg, SCALE, W, H, D);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Dwarven Copper-Iron Ventilation Tower palette (15 distinct surfaces)
  const C_STONE_DARK = paint('ashlar', 0x33383e);
  const C_STONE_MID = paint('ashlar', 0x4f565e);
  const C_STONE_LIGHT = paint('ashlar', 0x707882);
  const C_STONE_TRIM = paint('ashlar', 0x8d959e);
  const C_SLATE_DECK = paint('tile', 0x2e363f);
  const C_IRON_DARK = paint('metal', 0x25292f);
  const C_IRON_MID = paint('metal', 0x3d444d);
  const C_COPPER_PIPE = paint('metal', 0xb3643b);
  const C_COPPER_BRIGHT = paint('metal', 0xd68856);
  const C_COPPER_PATINA = paint('metal', 0x4a7d72);
  const C_BRASS_WHEEL = paint('metal', 0xc99c42);
  const C_TIMBER_DARK = paint('timber', 0x473324);
  const C_TIMBER_MID = paint('timber', 0x6e5138);
  const C_ROPE_HEMP = paint('silk', 0xba9f6c);
  const C_LOGBOOK = paint('silk', 0xe2d6bc);

  const A = facadePlan.a; // 16
  const B = facadePlan.b; // 112
  const C = facadePlan.c; // 16
  const DW = facadePlan.d; // 104

  // 1. Solid Grounded Cofferdam Basalt Plinth (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(8, 0, 8, 120, 2, 120, C_STONE_DARK);
  g.box(A - 2, 3, C - 2, B + 2, FLOOR_Y, DW + 6, C_STONE_MID);
  g.box(A, FLOOR_Y, C, B, FLOOR_Y, DW, C_STONE_LIGHT);

  // Front (+Z) stepped stone maintenance approach stairs (`x = 50..78, z = 105..116`)
  for (let step = 0; step < 4; step += 1) {
    const syTop = FLOOR_Y - step * 2;
    const z0 = DW + 2 + step * 3;
    g.box(50 - step, 0, z0, 78 + step, Math.max(2, syTop), z0 + 2, step % 2 === 0 ? C_STONE_TRIM : C_STONE_LIGHT);
  }

  // 2. Forecourt Dry-Carved Shaft Condensation Drainage Trough (`x = 18..42, z = 107..118, y = 2..10`)
  g.box(18, 2, 107, 42, 10, 118, C_STONE_MID);
  g.box(17, 9, 106, 43, 10, 119, C_STONE_TRIM);
  // Genuine hollow dry-stone cavity (ZERO static water voxels; waterLayout v2 fills this)
  g.clearBox(21, 5, 110, 39, 10, 116);
  // Patinated copper condensate drainpipe emerging from shaft collar (`x = 29..31, y = 13..46, z = 104..111`)
  g.box(29, 14, DW, 31, 46, DW + 3, C_COPPER_PATINA);
  g.box(29, 13, DW + 3, 31, 15, DW + 7, C_COPPER_PIPE);

  // 3. Collar Maintenance House Dressed-Stone Walls & Corner Buttresses (`y = FLOOR_Y..PLATE_Y`)
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + 5, C_STONE_MID);
  g.box(A, FLOOR_Y, DW - 5, B, PLATE_Y, DW, C_STONE_MID);
  g.box(A, FLOOR_Y, C, A + 5, PLATE_Y, DW, C_STONE_MID);
  g.box(B - 5, FLOOR_Y, C, B, PLATE_Y, DW, C_STONE_MID);

  // Stepped stone corner buttresses & mid-wall iron reinforcement bands
  for (const [bx, bz] of [[A, C], [B, C], [A, DW], [B, DW]]) {
    g.box(bx - 4, 0, bz - 4, bx + 4, 28, bz + 4, C_STONE_DARK);
    g.box(bx - 3, 28, bz - 3, bx + 3, PLATE_Y + 2, bz + 3, C_STONE_MID);
  }
  g.box(A - 2, PLATE_Y - 2, C - 2, B + 2, PLATE_Y + 2, DW + 2, C_SLATE_DECK);
  // Keep lower collar room hollow while supporting roof deck around central tower
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE_Y - 3, DW - 6);

  // 4. Front (+Z) Riveted-Iron Arched Maintenance Doorway (`x = 52..75, y = 9..39`)
  g.clearBox(52, FLOOR_Y + 1, DW - 7, 75, 28, DW + 3);
  for (let y = 29; y <= 41; y += 1) {
    const dy = y - 28;
    const hw = Math.round(12 * Math.sqrt(Math.max(0, 1 - (dy / 13) * (dy / 13))));
    if (hw > 0) {
      g.clearBox(CX - hw, y, DW - 7, CX + hw - 1, y, DW + 3);
    }
  }
  const frontStamp = wallFrame(g, 'front', DW);
  archRing(frontStamp, {
    center: CX,
    spring: 28,
    radius: 12,
    thickness: 3,
    depth: 6,
    stone: C_STONE_TRIM,
    joint: C_IRON_DARK,
    key: C_COPPER_BRIGHT,
  });

  // 5. 6 Iron-Mullioned Real-Glass Inspection Windows (`glassPanes`)
  const glassRecords = [];
  for (const [wid, x0, x1] of [['win_front_west', 24, 36], ['win_front_east', 92, 104]]) {
    g.clearBox(x0, 24, DW - 6, x1, 36, DW + 1);
    g.box(x0 - 1, 22, DW - 5, x1 + 1, 23, DW + 1, C_STONE_TRIM);
    g.box(x0 - 1, 37, DW - 5, x1 + 1, 38, DW + 1, C_IRON_DARK);
    g.box(Math.floor((x0 + x1) / 2), 24, DW - 3, Math.floor((x0 + x1) / 2), 36, DW - 2, C_IRON_MID);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 30.5, z: DW - 2.5, w: 13 * OLD_VS, h: 13 * OLD_VS });
  }
  for (const [wid, sx, gx] of [['win_west_louver', A, A + 2.5], ['win_east_louver', B - 5, B - 2.5]]) {
    g.clearBox(sx - 1, 24, 52, sx + 6, 36, 68);
    g.box(sx, 22, 51, sx + 5, 23, 69, C_STONE_TRIM);
    g.box(sx, 37, 51, sx + 5, 38, 69, C_IRON_DARK);
    g.box(sx + 2, 24, 60, sx + 3, 36, 60, C_IRON_MID);
    glassRecords.push({ id: wid, axis: 'x', x: gx, y: 30.5, z: 60.5, w: 17 * OLD_VS, h: 13 * OLD_VS });
  }
  for (const [wid, x0, x1] of [['win_rear_west', 30, 42], ['win_rear_east', 86, 98]]) {
    g.clearBox(x0, 24, C - 1, x1, 36, C + 6);
    g.box(x0 - 1, 22, C - 1, x1 + 1, 23, C + 5, C_STONE_TRIM);
    g.box(x0 - 1, 37, C - 1, x1 + 1, 38, C + 5, C_IRON_DARK);
    g.box(Math.floor((x0 + x1) / 2), 24, C + 2, Math.floor((x0 + x1) / 2), 36, C + 3, C_IRON_MID);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 30.5, z: C + 2.5, w: 13 * OLD_VS, h: 13 * OLD_VS });
  }

  // 6. Central Through-Going Ventilation Shaft (`x = 46..82, z = 42..78`) & Riveted Bronze Ladder
  // Upper ventilation tower masonry stack rising from y = FLOOR_Y to y = 96
  g.box(42, PLATE_Y, 38, 86, 96, 82, C_STONE_MID);
  // Hollow vertical shaft core through collar roof & tower (`x = 50..78, z = 46..74, y = FLOOR_Y+1..96`)
  g.clearBox(50, FLOOR_Y + 1, 46, 78, 96, 74);
  // Lower shaft collar piers connecting floor to ceiling with open south/west/east access arches
  for (const [px, pz] of [[44, 40], [80, 40], [44, 76], [80, 76]]) {
    g.box(px, FLOOR_Y + 1, pz, px + 4, PLATE_Y, pz + 4, C_STONE_DARK);
  }
  // North interior shaft wall backing the bronze climbing ladder (`z = 41..45, y = FLOOR_Y..96`)
  g.box(46, FLOOR_Y + 1, 41, 82, 96, 45, C_STONE_DARK);

  // Riveted Rustproof Bronze Climbing Ladder bolted flush against north shaft wall (`z = 46..47`)
  g.box(58, FLOOR_Y + 1, 45, 59, 92, 47, C_BRASS_WHEEL);
  g.box(69, FLOOR_Y + 1, 45, 70, 92, 47, C_BRASS_WHEEL);
  for (let ly = FLOOR_Y + 4; ly <= 90; ly += 4) {
    g.box(59, ly, 46, 69, ly + 1, 47, C_COPPER_BRIGHT);
  }

  // Interior shaft-wall maintenance bulkhead lamps (`emissive_glow` 2x3x2 bolted flush into north shaft wall)
  for (const ly of [26, 46, 70]) {
    g.box(51, ly - 1, 45, 55, ly + 4, 47, C_IRON_DARK);
    g.box(52, ly, 46, 54, ly + 2, 47, 0xffc663, 'emissive_glow');
  }

  // 7. Interior Collar-House Equipment: Barometric Rune Gauge Console, Rope Rack & Inspection Desk
  // NE Brass Damper-Wheel Console & Barometric Rune Gauge (`x = 90..104, z = 23..35`)
  g.box(90, FLOOR_Y + 1, 23, 104, FLOOR_Y + 12, 34, C_IRON_DARK);
  g.box(91, FLOOR_Y + 13, 24, 103, FLOOR_Y + 20, 31, C_COPPER_PIPE);
  // Physically embedded 4x4x2 glowing cyan barometric pressure rune dial (`emissive_rune`)
  g.box(95, FLOOR_Y + 14, 30, 98, FLOOR_Y + 17, 31, 0x52ebff, 'emissive_rune');
  // Brass damper handwheel on front of console
  g.box(94, FLOOR_Y + 6, 34, 100, FLOOR_Y + 11, 35, C_BRASS_WHEEL);

  // NW Climbing-Rope & Spare Bronze Rung Storage Rack (`x = 23..35, z = 24..44`)
  g.box(23, FLOOR_Y + 1, 24, 34, FLOOR_Y + 18, 44, C_TIMBER_DARK);
  for (let rz = 26; rz <= 38; rz += 6) {
    g.box(24, FLOOR_Y + 2, rz, 33, FLOOR_Y + 6, rz + 4, C_ROPE_HEMP);
    g.box(25, FLOOR_Y + 10, rz, 32, FLOOR_Y + 13, rz + 4, C_COPPER_BRIGHT);
  }

  // SE Inspection Log Desk (`x = 90..104, z = 64..76`)
  g.box(90, FLOOR_Y + 1, 64, 104, FLOOR_Y + 7, 76, C_TIMBER_DARK);
  g.box(89, FLOOR_Y + 8, 63, 105, FLOOR_Y + 9, 77, C_TIMBER_MID);
  g.box(93, FLOOR_Y + 10, 67, 100, FLOOR_Y + 10, 73, C_LOGBOOK);

  // 8. Upper Ventilation Tower Galleries, Copper Wind-Scoop Cowls & Crown Warning Beacon (`y = 52..114`)
  // Mid-tower iron inspection catwalk & parapet cornice (`y = 72..75`)
  g.box(38, 72, 34, 90, 74, 86, C_IRON_DARK);
  g.clearBox(50, 72, 46, 78, 74, 74);
  // Front tower inspection hatch recess (`x = 59..69, y = 58..67, z = 82..86`)
  g.box(58, 57, 81, 70, 68, 86, C_IRON_MID);
  g.clearBox(60, 59, 82, 68, 66, 86);

  // 4 Exterior Vertical Copper Exhaust Pipes running up tower corners (`y = 52..96`)
  for (const [px, pz] of [[40, 36], [85, 36], [40, 81], [85, 81]]) {
    g.box(px, PLATE_Y, pz, px + 3, 96, pz + 3, C_COPPER_PIPE);
    g.box(px - 1, 94, pz - 1, px + 4, 98, pz + 4, C_COPPER_PATINA);
  }

  // Open-Sided Copper Vent Hood & Crown Cavern Warning Beacon (`y = 96..114`)
  g.box(40, 96, 36, 88, 98, 84, C_IRON_DARK);
  g.clearBox(50, 96, 46, 78, 98, 74);
  // 4 corner hood stanchions supporting tiered copper exhaust roof (`y = 98..110`)
  for (const [hx, hz] of [[44, 40], [80, 40], [44, 76], [80, 76]]) {
    g.box(hx, 98, hz, hx + 4, 106, hz + 4, C_IRON_MID);
  }
  g.box(42, 105, 38, 86, 107, 82, C_COPPER_PATINA);
  g.box(48, 108, 44, 80, 109, 76, C_COPPER_PIPE);
  g.box(56, 110, 52, 72, 111, 68, C_IRON_DARK);
  // Physically grounded 4x4x4 Crown Warning Beacon (`emissive_glow`) atop copper hood
  g.box(62, 111, 58, 65, 114, 61, 0xff9d3b, 'emissive_glow');

  // Front Portal Warning Beacon Stanchions (`[44, 108]` & `[84, 108]`, `emissive_glow` 2x3x2)
  for (const bx of [44, 84]) {
    g.box(bx - 2, FLOOR_Y, DW + 2, bx + 2, 16, DW + 6, C_STONE_DARK);
    g.box(bx - 1, 16, DW + 3, bx + 1, 17, DW + 5, C_IRON_DARK);
    g.box(bx - 1, 17, DW + 3, bx, 19, DW + 4, 0xffb347, 'emissive_glow');
    g.box(bx - 2, 20, DW + 2, bx + 2, 21, DW + 6, C_COPPER_PATINA);
    // Corner iron post linking beacon cap down to pedestal so zero voxels detach
    g.box(bx + 1, 17, DW + 5, bx + 1, 20, DW + 5, C_IRON_DARK);
  }

  // Front-east hoist pulley gantry beam (`x = 90..94, y = 48..52, z = DW..DW+8`)
  g.box(90, 48, DW - 2, 94, 52, DW + 8, C_IRON_DARK);
  g.box(91, 47, DW + 4, 93, 48, DW + 6, C_BRASS_WHEEL);
  g.box(91, 43, DW, 93, 48, DW + 4, C_IRON_MID);

  // Streamer & curtain mounting bars physically anchored into masonry
  for (const bx of [46, 82]) {
    g.box(bx - 2, 73, 84, bx + 2, 74, 88, C_BRASS_WHEEL);
  }
  for (const bx of [32, 96]) {
    g.box(bx - 4, 44, DW, bx + 4, 45, DW + 3, C_IRON_MID);
  }

  // Native 6.25cm ArchitecturalRelief micro-carving pass directly on fg
  const sf = (v) => Math.round(v * SCALE);
  const C_COPPER_TRIM = paint('metal', 0xc77748);
  const C_STONE_KEY = paint('ashlar', 0x9aa2ab);
  const C_PATINA_TRIM = paint('tile', 0x548c7f);
  const fFront = wallFrame(fg, 'front', sf(DW));
  const fRear = wallFrame(fg, 'rear', sf(C));
  const fLeft = wallFrame(fg, 'left', sf(A));
  const fRight = wallFrame(fg, 'right', sf(B));
  for (const fx of [sf(46), sf(82)]) {
    steppedPier(fFront, { center: fx, base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 3, stone: C_STONE_DARK, cap: C_STONE_TRIM });
    steppedPier(fRear, { center: fx, base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 3, stone: C_STONE_DARK, cap: C_STONE_TRIM });
  }
  for (const fz of [sf(38), sf(82)]) {
    steppedPier(fLeft, { center: fz, base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 3, stone: C_STONE_DARK, cap: C_STONE_TRIM });
    steppedPier(fRight, { center: fz, base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 3, stone: C_STONE_DARK, cap: C_STONE_TRIM });
  }
  archRing(fFront, { center: sf(CX), spring: sf(28), radius: 15, thickness: 4, depth: 4, stone: C_STONE_KEY, joint: C_IRON_DARK, key: C_COPPER_TRIM });
  const fTowerFront = wallFrame(fg, 'front', sf(82));
  const fTowerRear = wallFrame(fg, 'rear', sf(38));
  archRing(fTowerFront, { center: sf(CX), spring: sf(68), radius: 9, thickness: 3, depth: 3, stone: C_STONE_TRIM, joint: C_IRON_DARK, key: C_BRASS_WHEEL });
  archRing(fTowerRear, { center: sf(CX), spring: sf(68), radius: 9, thickness: 3, depth: 3, stone: C_STONE_TRIM, joint: C_IRON_DARK, key: C_COPPER_TRIM });
  // Fine 6.25cm collar cornice dentils & copper-patina crown ribs
  for (let fx = sf(A); fx <= sf(B); fx += 4) {
    fg.box(fx, sf(PLATE_Y) - 2, sf(DW) + 1, fx + 1, sf(PLATE_Y), sf(DW) + 2, C_COPPER_TRIM);
    fg.box(fx, sf(PLATE_Y) - 2, sf(C) - 2, fx + 1, sf(PLATE_Y), sf(C) - 1, C_PATINA_TRIM);
  }
  for (let fz = sf(C); fz <= sf(DW); fz += 4) {
    fg.box(sf(A) - 2, sf(PLATE_Y) - 2, fz, sf(A) - 1, sf(PLATE_Y), fz + 1, C_PATINA_TRIM);
    fg.box(sf(B) + 1, sf(PLATE_Y) - 2, fz, sf(B) + 2, sf(PLATE_Y), fz + 1, C_PATINA_TRIM);
  }
  // Re-clear front doorway opening cleanly
  g.clearBox(52, FLOOR_Y + 1, DW - 7, 75, 28, DW + 3);

  // Required inspection hook before meshing
  ctx?.inspectGrid?.(fg, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(fg);
  const wx = (vx) => r4((vx * SCALE - occ.cx) * VS);
  const wy = (vy) => r4((vy * SCALE - occ.minY) * VS);
  const wz = (vz) => r4((vz * SCALE - occ.cz) * VS);

  // 6 iron-mullioned real glass windows (2-tuple positive size)
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: rec.axis === 'x' ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    tint: 0xffd28c,
    opacity: 0.44,
  }));

  // 4 airflow-test streamers & oilcloth dust curtains (clothParts with tint, pin: 'top')
  const clothParts = [
    {
      id: 'wind_test_streamer_west',
      position: [wx(46), wy(65), wz(87.8)],
      size: [r3(4 * OLD_VS), r3(16 * OLD_VS)],
      rotation: [0, 0, 0],
      tint: 0xc9412e,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    },
    {
      id: 'wind_test_streamer_east',
      position: [wx(82), wy(65), wz(87.8)],
      size: [r3(4 * OLD_VS), r3(16 * OLD_VS)],
      rotation: [0, 0, 0],
      tint: 0xe6a139,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.7,
    },
    {
      id: 'dust_curtain_front_west',
      position: [wx(32), wy(35.5), wz(DW + 2.8)],
      size: [r3(8 * OLD_VS), r3(17 * OLD_VS)],
      rotation: [0, 0, 0],
      tint: 0x5c646b,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.8,
    },
    {
      id: 'dust_curtain_front_east',
      position: [wx(96), wy(35.5), wz(DW + 2.8)],
      size: [r3(8 * OLD_VS), r3(17 * OLD_VS)],
      rotation: [0, 0, 0],
      tint: 0x5c646b,
      pin: 'top',
      amplitude: 0.04,
      phase: 2.3,
    },
  ];

  // Strict v2 waterLayout for forecourt dry-carved condensate drainage trough
  

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(CX), wy(88), wz(60)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(CX), wy(59), wz(86.5)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(92), wy(34), wz(DW + 5)],
    },
  ];

  const handle = finish(
    id,
    fg,
    { ...ctx, lodLevel },
    {
      roughness: 0.8,
      metalness: 0.28,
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
  // 1. Rotating 8-blade copper-and-iron horizontal exhaust turbine (`24x6x24`)
  const turbineFine = new VoxelCraftGrid(Math.round(24 * SCALE), Math.round(6 * SCALE), Math.round(24 * SCALE), { voxelSizeMeters: VS });
  const turbineGrid = createScaledGrid(turbineFine, SCALE, 24, 6, 24);
  turbineGrid.box(10, 0, 10, 13, 5, 13, C_BRASS_WHEEL);
  turbineGrid.box(2, 2, 11, 21, 3, 12, C_COPPER_PIPE);
  turbineGrid.box(11, 2, 2, 12, 3, 21, C_COPPER_PIPE);
  for (let i = 4; i <= 19; i += 1) {
    turbineGrid.box(i, 2, i, i + 1, 3, i + 1, C_IRON_MID);
    turbineGrid.box(i, 2, 22 - i, i + 1, 3, 23 - i, C_IRON_MID);
  }

  const turbineNode = buildKineticSubNode(
    TURBINE_NODE,
    turbineFine,
    [wx(CX), wy(88), wz(60)],
    lodLevel
  );

  // 2. Hinged riveted-iron shaft inspection hatch (`10x8x3`)
  const hatchFine = new VoxelCraftGrid(Math.round(10 * SCALE), Math.round(8 * SCALE), Math.round(3 * SCALE), { voxelSizeMeters: VS });
  const hatchGrid = createScaledGrid(hatchFine, SCALE, 10, 8, 3);
  hatchGrid.box(0, 0, 0, 9, 7, 1, C_IRON_DARK);
  hatchGrid.box(1, 1, 1, 8, 6, 2, C_COPPER_PATINA);
  hatchGrid.box(4, 3, 2, 5, 4, 2, C_BRASS_WHEEL);

  const hatchNode = buildKineticSubNode(
    HATCH_NODE,
    hatchFine,
    [wx(CX), wy(59), wz(86.5)],
    lodLevel
  );

  // 3. Hanging iron-mesh maintenance hoist basket (`8x14x8`)
  const basketFine = new VoxelCraftGrid(Math.round(8 * SCALE), Math.round(14 * SCALE), Math.round(8 * SCALE), { voxelSizeMeters: VS });
  const basketGrid = createScaledGrid(basketFine, SCALE, 8, 14, 8);
  basketGrid.box(3, 7, 3, 4, 13, 4, C_IRON_DARK);
  basketGrid.box(1, 0, 1, 6, 6, 6, C_IRON_MID);
  basketGrid.clearBox(2, 2, 2, 5, 6, 5);
  basketGrid.box(1, 1, 1, 6, 1, 6, C_BRASS_WHEEL);
  basketGrid.box(1, 5, 1, 6, 5, 6, C_COPPER_BRIGHT);

  const basketNode = buildKineticSubNode(
    BASKET_NODE,
    basketFine,
    [wx(92), wy(34), wz(DW + 5)],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    turbineNode,
    hatchNode,
    basketNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.125,9.25,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.65,"hz":3.65,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
