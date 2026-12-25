/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_heavy_timber_hunters_hall.js
 * Unified Single Gold Version (Batch L2-Arch #18) — Ironthorn Frostgate Capital Hero Landmark:
 * `c9_cap_fg_heavy_timber_hunters_hall` (Heavy-Timber Apex Hunters Lodge / 巨兽猎人厅).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `snow`, `fur`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Frostgate rough-stone plinth, weathered lime-plaster
 *   timber bays, exposed larch knee-braces, steep snow-dusted slate double-gable roof with
 *   4 dormers, carved ivory antler pediments, and a true continuous vertical chimney flue.
 * - Zero occluded glass panes (`0/26`): exterior timber mullions cleanly separated from
 *   recessed `glassPanes` (`d = -3.0`), warm amber hearth interior lighting (`d = -5`), and
 *   4 solid-pier hunter banners moved strictly clear of windows (`rod -> brass collars`,
 *   `4/4` sanitizer kept, `0` floating).
 * - 100% dry closed-shell granite hound-watering & game-wash trough under East hide-curing
 *   canopy (`fluidContainers` + `fluidSources`, `0` static water voxels, `0` `waterFeatures`).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`hunters_hall_trophy_sign`,
 *   `hunters_hall_ridge_vane`, `hunters_hall_porch_lantern`), reconciled 6-socket union &
 *   `storageProfile`, and pure-data 10-field `frontageSpec` across all 5 sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_fg_heavy_timber_hunters_hall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_FUR = 'fur';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'hunters_hall_trophy_sign';
const VANE_NODE = 'hunters_hall_ridge_vane';
const LANTERN_NODE = 'hunters_hall_porch_lantern';

const PLAN_A = 24;
const PLAN_B = 172;
const PLAN_C = 24;
const PLAN_D = 140;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 18;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 67
const PLATE = 112;
const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.8125m
const DOOR_HALF = 16; // 32 voxels = 2.0m clear width
const DOOR_H = 46; // 46 voxels = 2.875m clear height

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'hunters_game_wash_trough',
    kind: 'granite_wash_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 165,
    spillRimY: 0.4375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'hunters_game_wash_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.7813, y: 0.4375, z: 1.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'hunters_wash_pump_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 4.5938, y: 0.875, z: 1.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'hunters_wash_pump_pour',
    kind: 'water',
    containerId: 'hunters_game_wash_trough',
    localPos: Object.freeze({ x: 4.5938, y: 0.875, z: 1.0 }),
    direction: Object.freeze({ x: 0.4, y: -0.9165, z: 0 }),
    flowRateLs: 0.8,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.5,
  depthM: 9.1875,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'gabled_timber_porch_facade',
      planeCoordM: 4.5938,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.5,
      flushFace: false,
      cornerType: 'granite_quoin_and_larch_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'half_timber_gable_rear',
      planeCoordM: -4.5938,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.5,
      flushFace: false,
      cornerType: 'granite_quoin_and_larch_post',
    }),
    Object.freeze({
      side: 'left',
      kind: 'projecting_stone_hearth_chimney_flank',
      planeCoordM: -5.75,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'stone_fireplace_stack_projection',
    }),
    Object.freeze({
      side: 'right',
      kind: 'covered_hide_curing_canopy_flank',
      planeCoordM: 5.75,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'timber_verandah_canopy',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'hunters_lodge_gable_portal',
      at: Object.freeze([0, 0, 4.4438]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4((DOOR_HALF * 2) * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_heavy_timber_hunters_hall',
      minX: -5.75,
      maxX: 5.75,
      minZ: -4.5938,
      maxZ: 4.5938,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_frostgate_stone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frostgate_rough_stone_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'frostgate_half_timber_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([0.875, 6.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_hunters_trophy_sign',
      kind: 'hanging_sign',
      at: Object.freeze([3.375, 3.125, 3.8125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_hunters_ridge_vane',
      kind: 'weathervane',
      at: Object.freeze([-0.125, 10.3125, -0.375]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 10.3125,
    }),
    Object.freeze({
      id: 'fix_hunters_porch_lantern',
      kind: 'hanging_lantern',
      at: Object.freeze([-0.125, 3.25, 4.1875]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.75,
    }),
    Object.freeze({
      id: 'fix_hunters_wash_pump',
      kind: 'fluid_spout',
      at: Object.freeze([4.5938, 0.875, 1.0]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 0.875,
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '巨兽猎人厅',
  nameEn: 'Heavy-Timber Apex Hunters Lodge',
  shortName: 'heavy_timber_hunters_hall',
  category: 'building',
  capitalKey: 'frostgate',
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([196, 176, 152]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  frontageSpec,
  fluidContainers,
  fluidSources,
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

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'apex_hunters_great_gathering_hall_1f',
    'west_stone_hearth_warm_lounge_1f',
    'east_trophy_tannery_alcove_1f',
    'cantilevered_timber_gallery_and_bounty_loft_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 7, blockW = 16) {
  const t0 = shiftHex(hex, -12);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 10);
  const mortar = shiftHex(hex, -20);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 10);
      const rz = Math.floor(z / 10);
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x3a4049),
    socleXY: makeOrthoAshlar(0x4d5460, 'xy', 7, 16),
    socleZY: makeOrthoAshlar(0x4d5460, 'zy', 7, 16),
    quoin: paint('ashlar', 0x6b7480),
    trim: paint('ashlar', 0x8e97a3),
    wall: paint('plaster', 0xcdc3b3),
    wallDark: paint('timber', 0x5c3e28),
    larch: paint('timber', 0x3a2517),
    larchMid: paint('timber', 0x513421),
    plank: paint('timber', 0x765033),
    floor1: paint('timber', 0x5e3e27),
    floor2: paint('timber', 0x6d482e),
    roof: paint('tile', 0x2d3a46),
    roofAlt: paint('tile', 0x212c36),
    snow: paint('plaster', 0xe0eaf4),
    ivory: paint('plaster', 0xede4cf),
    hide: paint('fur', 0x8e5732),
    iron: paint('metal', 0x30363e),
    brass: paint('metal', 0xc99a44),
    ember: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff7e20 : 0xff9b34),
    flame: (x, y, z) => (((x + z) & 1) === 0 ? 0xffd85e : 0xffb336),
    cobble: makeOrthoAshlar(0x5c626b, 'xz', 8, 12),
    soot: paint('ashlar', 0x222428),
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

function fillSpanX(g, x0, x1, y, z, colFn, mat = MAT_ASHLAR) {
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, Math.round(x0));
  const hi = Math.min(g.dimX - 1, Math.round(x1));
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.round(Math.min(x0, x1));
  const xb = Math.round(Math.max(x0, x1));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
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

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = computeOccupiedBoundsGrid(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minY - pivotVox[1]) * VS,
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

function buildHuntersKineticSubmeshes(m, signPos, vanePos, lanternPos, finishOpts) {
  // 1. Hanging carved antler-shield Hunter Guild signboard (pivots at top iron loops [6.5, 12, 1.5])
  const sg = grid(13, 13, 3, VS);
  sg.box(2, 11, 1, 3, 12, 1, m.iron, MAT_IRON);
  sg.box(9, 11, 1, 10, 12, 1, m.iron, MAT_IRON);
  sg.box(0, 0, 0, 12, 1, 2, m.iron, MAT_IRON);
  sg.box(0, 10, 0, 12, 11, 2, m.iron, MAT_IRON);
  sg.box(0, 1, 0, 1, 10, 2, m.iron, MAT_IRON);
  sg.box(11, 1, 0, 12, 10, 2, m.iron, MAT_IRON);
  sg.box(2, 2, 1, 10, 9, 1, m.larch, MAT_TIMBER);
  // Carved ivory stag skull & sweeping antler tines on both faces
  sg.box(5, 3, 0, 7, 5, 2, m.ivory, MAT_ASHLAR);
  sg.box(3, 6, 0, 5, 7, 2, m.ivory, MAT_ASHLAR);
  sg.box(7, 6, 0, 9, 7, 2, m.ivory, MAT_ASHLAR);
  sg.box(2, 7, 0, 3, 9, 2, m.ivory, MAT_ASHLAR);
  sg.box(9, 7, 0, 10, 9, 2, m.ivory, MAT_ASHLAR);
  sg.box(6, 2, 0, 6, 2, 2, m.brass, MAT_BRASS);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6.5, 12, 1.5], signPos, finishOpts);

  // 2. Forged-iron & gilded brass stag-arrow ridge weathervane (pivots at base [6.5, 0, 6.5])
  const vg = grid(13, 12, 13, VS);
  vg.box(6, 0, 6, 6, 9, 6, m.iron, MAT_IRON);
  vg.box(1, 6, 6, 11, 7, 6, m.brass, MAT_BRASS);
  vg.box(10, 5, 6, 12, 8, 6, m.brass, MAT_BRASS);
  vg.box(0, 4, 6, 2, 9, 6, m.iron, MAT_FORGED);
  vg.box(6, 6, 3, 6, 6, 9, m.iron, MAT_FORGED);
  vg.box(5, 9, 5, 7, 11, 7, m.brass, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  // 3. Swaying wrought-iron amber porch trophy lantern (pivots at ceiling chain [3.5, 8, 3.5])
  const lg = grid(7, 9, 7, VS);
  lg.box(3, 6, 3, 3, 8, 3, m.iron, MAT_IRON);
  lg.box(1, 5, 1, 5, 6, 5, m.iron, MAT_IRON);
  lg.box(1, 0, 1, 5, 1, 5, m.iron, MAT_IRON);
  lg.box(2, 1, 2, 4, 5, 4, m.flame, MAT_LAMP);
  for (const [cx, cz] of [[1, 1], [5, 1], [1, 5], [5, 5]]) {
    lg.box(cx, 1, cz, cx, 5, cz, m.brass, MAT_BRASS);
  }
  const lanternChild = buildCompactKineticChild(LANTERN_NODE, lg, [3.5, 8, 3.5], lanternPos, finishOpts);

  return [signChild, vaneChild, lanternChild];
}

function stampDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, thick, colFn, mat = MAT_TIMBER) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    fillRegion(g, cx - thick, cy - thick, z0, cx + thick, cy + thick, z1, colFn, mat);
  }
}

function stampDiagonalBraceX(g, z0, y0, z1, y1, x0, x1, thick, colFn, mat = MAT_TIMBER) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cz = Math.round(z0 + (z1 - z0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    fillRegion(g, x0, cy - thick, cz - thick, x1, cy + thick, cz + thick, colFn, mat);
  }
}

function stampVentNicheZ(g, cx, zWall, dirZ, m, isFar) {
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zDeep = zWall - dirZ;
  fillRegion(g, cx - 6, 15, Math.min(zOut1, zOut2), cx + 6, 24, Math.max(zOut1, zOut2), m.quoin, MAT_ASHLAR);
  clearRegion(g, cx - 4, 16, Math.min(zDeep, zOut2), cx + 4, 22, Math.max(zDeep, zOut2));
  if (!isFar) {
    for (const bx of [cx - 2, cx + 2]) {
      fillRegion(g, bx, 16, zWall, bx, 22, zWall, m.iron, MAT_IRON);
    }
    fillRegion(g, cx - 4, 19, zWall, cx + 4, 19, zWall, m.iron, MAT_IRON);
  }
  fillRegion(g, cx - 7, 24, Math.min(zOut1, zOut2), cx + 7, 25, Math.max(zOut1, zOut2), m.trim, MAT_ASHLAR);
}

function stampVentNicheX(g, xWall, cz, dirX, m, isFar) {
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xDeep = xWall - dirX;
  fillRegion(g, Math.min(xOut1, xOut2), 15, cz - 6, Math.max(xOut1, xOut2), 24, cz + 6, m.quoin, MAT_ASHLAR);
  clearRegion(g, Math.min(xDeep, xOut2), 16, cz - 4, Math.max(xDeep, xOut2), 22, cz + 4);
  if (!isFar) {
    for (const bz of [cz - 2, cz + 2]) {
      fillRegion(g, xWall, 16, bz, xWall, 22, bz, m.iron, MAT_IRON);
    }
    fillRegion(g, xWall, 19, cz - 4, xWall, 19, cz + 4, m.iron, MAT_IRON);
  }
  fillRegion(g, Math.min(xOut1, xOut2), 24, cz - 7, Math.max(xOut1, xOut2), 25, cz + 7, m.trim, MAT_ASHLAR);
}

// Recessed heavy-timber glazed window along Z-normal walls (0 occlusion: mullions at outer reveal, glass pane at d=-3.0)
function carveTimberWindowZ(g, { wx, wy, zWall, dirZ, halfW, height, m, panes, isFar, tint = 0xf4dca8, warmGlow = false }) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMull = zWall;
  const zGlass = dirZ > 0 ? zWall - 3.0 : zWall + 3.0;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;
  const zOut4 = zWall + dirZ * 4;

  clearRegion(g, wx - halfW, wy, zIn - 2, wx + halfW, wy + height - 1, zOut + 2);

  for (const s of [-1, 1]) {
    fillRegion(
      g,
      wx + s * halfW,
      wy - 1,
      Math.min(zIn, zOut2),
      wx + s * (halfW + 2),
      wy + height + 1,
      Math.max(zOut, zOut2),
      m.larch,
      MAT_TIMBER
    );
  }
  fillRegion(g, wx - halfW - 3, wy - 3, Math.min(zOut1, zOut3), wx + halfW + 3, wy - 1, Math.max(zOut1, zOut3), m.trim, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    fillRegion(g, wx + s * (halfW + 1), wy - 5, Math.min(zOut1, zOut2), wx + s * (halfW + 2), wy - 4, Math.max(zOut1, zOut2), m.larch, MAT_TIMBER);
  }
  fillRegion(g, wx - halfW - 3, wy + height, Math.min(zOut1, zOut3), wx + halfW + 3, wy + height + 2, Math.max(zOut1, zOut3), m.larch, MAT_TIMBER);
  fillRegion(g, wx - halfW - 4, wy + height + 2, Math.min(zOut1, zOut4), wx + halfW + 4, wy + height + 3, Math.max(zOut1, zOut4), m.roof, MAT_TILE);
  fillRegion(g, wx - halfW - 3, wy + height + 4, Math.min(zOut1, zOut2), wx + halfW + 3, wy + height + 4, Math.max(zOut1, zOut2), m.snow, MAT_SNOW);

  if (!isFar) {
    fillRegion(g, wx, wy, zMull, wx, wy + height - 1, zMull, m.larchMid, MAT_TIMBER);
    fillRegion(g, wx - halfW + 1, wy + Math.floor(height * 0.52), zMull, wx + halfW - 1, wy + Math.floor(height * 0.52), zMull, m.larchMid, MAT_TIMBER);
    if (warmGlow) {
      const zGlow = dirZ > 0 ? zWall - 5 : zWall + 5;
      fillRegion(g, wx - 2, wy + 1, zGlow, wx + 2, wy + 4, zGlow, m.flame, MAT_LAMP);
    }
  }

  panes.push({
    gx: wx + 0.5,
    gy: wy + (height - 2) * 0.5 + 0.5,
    gz: zGlass + 0.5,
    rot: [0, 0, 0],
    size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
    tint,
  });
}

// Recessed heavy-timber glazed window along X-normal walls (0 occlusion)
function carveTimberWindowX(g, { xWall, wy, wz, dirX, halfW, height, m, panes, isFar, tint = 0xf4dca8, warmGlow = false }) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMull = xWall;
  const xGlass = dirX > 0 ? xWall - 3.0 : xWall + 3.0;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;
  const xOut4 = xWall + dirX * 4;

  clearRegion(g, xIn - 2, wy, wz - halfW, xOut + 2, wy + height - 1, wz + halfW);

  for (const s of [-1, 1]) {
    fillRegion(
      g,
      Math.min(xIn, xOut2),
      wy - 1,
      wz + s * halfW,
      Math.max(xOut, xOut2),
      wy + height + 1,
      wz + s * (halfW + 2),
      m.larch,
      MAT_TIMBER
    );
  }
  fillRegion(g, Math.min(xOut1, xOut3), wy - 3, wz - halfW - 3, Math.max(xOut1, xOut3), wy - 1, wz + halfW + 3, m.trim, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    fillRegion(g, Math.min(xOut1, xOut2), wy - 5, wz + s * (halfW + 1), Math.max(xOut1, xOut2), wy - 4, wz + s * (halfW + 2), m.larch, MAT_TIMBER);
  }
  fillRegion(g, Math.min(xOut1, xOut3), wy + height, wz - halfW - 3, Math.max(xOut1, xOut3), wy + height + 2, wz + halfW + 3, m.larch, MAT_TIMBER);
  fillRegion(g, Math.min(xOut1, xOut4), wy + height + 2, wz - halfW - 4, Math.max(xOut1, xOut4), wy + height + 3, wz + halfW + 4, m.roof, MAT_TILE);
  fillRegion(g, Math.min(xOut1, xOut2), wy + height + 4, wz - halfW - 3, Math.max(xOut1, xOut2), wy + height + 4, wz + halfW + 3, m.snow, MAT_SNOW);

  if (!isFar) {
    fillRegion(g, xMull, wy, wz, xMull, wy + height - 1, wz, m.larchMid, MAT_TIMBER);
    fillRegion(g, xMull, wy + Math.floor(height * 0.52), wz - halfW + 1, xMull, wy + Math.floor(height * 0.52), wz + halfW - 1, m.larchMid, MAT_TIMBER);
    if (warmGlow) {
      const xGlow = dirX > 0 ? xWall - 5 : xWall + 5;
      fillRegion(g, xGlow, wy + 1, wz - 2, xGlow, wy + 4, wz + 2, m.flame, MAT_LAMP);
    }
  }

  panes.push({
    gx: xGlass + 0.5,
    gy: wy + (height - 2) * 0.5 + 0.5,
    gz: wz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
    tint,
  });
}

// Sculpted ivory megafauna antler-crest gable pediment
function stampAntlerPedimentZ(g, cx, yBase, zFace, dirZ, m) {
  const z1 = zFace + dirZ;
  const z2 = zFace + dirZ * 2;
  const z3 = zFace + dirZ * 3;
  fillRegion(g, cx - 9, yBase - 4, Math.min(z1, z2), cx + 9, yBase + 8, Math.max(z1, z2), m.larch, MAT_TIMBER);
  fillRegion(g, cx - 7, yBase - 2, z2, cx + 7, yBase + 6, z3, m.quoin, MAT_ASHLAR);
  fillRegion(g, cx - 3, yBase, z2, cx + 3, yBase + 5, z3 + dirZ, m.ivory, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    stampDiagonalBraceZ(g, cx + s * 3, yBase + 4, cx + s * 16, yBase + 15, Math.min(z2, z3), Math.max(z2, z3), 1, m.ivory, MAT_ASHLAR);
    stampDiagonalBraceZ(g, cx + s * 9, yBase + 9, cx + s * 11, yBase + 17, Math.min(z2, z3), Math.max(z2, z3), 1, m.ivory, MAT_ASHLAR);
    stampDiagonalBraceZ(g, cx + s * 13, yBase + 13, cx + s * 19, yBase + 19, Math.min(z2, z3), Math.max(z2, z3), 1, m.ivory, MAT_ASHLAR);
    fillRegion(g, cx + s * 5, yBase + 1, z2, cx + s * 6, yBase + 4, z3 + dirZ, m.iron, MAT_IRON);
  }
}

// Roof dormer window on East/West slope (0 occlusion: mullions at xFace, glass recessed at xFace - dirX * 2.8)
function stampSlopeDormer(g, xRoofEdge, zCenter, yBase, dirX, m, panes, isFar) {
  const halfZ = 7;
  const xInner = xRoofEdge - dirX * 14;
  const xFace = xRoofEdge + dirX * 2;
  const xMin = Math.min(xInner, xFace);
  const xMax = Math.max(xInner, xFace);

  fillRegion(g, xMin, yBase, zCenter - halfZ - 2, xMax, yBase + 16, zCenter - halfZ, m.larch, MAT_TIMBER);
  fillRegion(g, xMin, yBase, zCenter + halfZ, xMax, yBase + 16, zCenter + halfZ + 2, m.larch, MAT_TIMBER);
  fillRegion(g, xFace - dirX, yBase, zCenter - halfZ, xFace, yBase + 16, zCenter + halfZ, m.wall, MAT_PLASTER);
  clearRegion(g, xMin, yBase + 2, zCenter - halfZ + 1, xFace + dirX * 2, yBase + 13, zCenter + halfZ - 1);

  for (let dz = -halfZ - 4; dz <= halfZ + 4; dz += 1) {
    const dy = Math.max(0, Math.round((halfZ + 4 - Math.abs(dz)) * 0.85));
    fillRegion(g, xMin - dirX * 2, yBase + 15 + dy, zCenter + dz, xFace + dirX * 4, yBase + 17 + dy, zCenter + dz, m.roof, MAT_TILE);
    if (Math.abs(dz) <= 2) {
      fillRegion(g, xMin - dirX * 2, yBase + 18 + dy, zCenter + dz, xFace + dirX * 4, yBase + 18 + dy, zCenter + dz, m.snow, MAT_SNOW);
    }
  }
  if (!isFar) {
    fillRegion(g, xFace, yBase + 2, zCenter, xFace, yBase + 13, zCenter, m.larchMid, MAT_TIMBER);
    fillRegion(g, xFace, yBase + 8, zCenter - halfZ + 1, xFace, yBase + 8, zCenter + halfZ - 1, m.larchMid, MAT_TIMBER);
  }
  const xGlass = xFace - dirX * 2.8;
  panes.push({
    gx: xGlass + 0.5,
    gy: yBase + 7.5,
    gz: zCenter + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [r4((halfZ - 2) * 2 * VS), r4(9 * VS)],
    tint: 0xf0d8a8,
  });
}

// Solid-pier banner bracket rod FIRST, then brass collars LAST at t = -0.4, 0, +0.4
function stampBannerBracketZ(g, bx, topY, zWall, dirZ, m) {
  const zBar = zWall + dirZ * 5;
  const zLo = Math.min(zWall + dirZ, zBar);
  const zHi = Math.max(zWall + dirZ, zBar);
  fillRegion(g, bx - 1, topY, zLo, bx + 1, topY + 2, zHi, m.iron, MAT_IRON);
  fillRegion(g, bx - 4, topY, zBar, bx + 4, topY + 1, zBar, m.iron, MAT_IRON);
  for (const cx of [bx - 3, bx, bx + 3]) {
    fillRegion(g, cx, topY, zBar, cx, topY + 1, zBar, m.brass, MAT_BRASS);
  }
}

function stampBannerBracketX(g, xWall, dirX, topY, bz, m) {
  const xBar = xWall + dirX * 5;
  const xLo = Math.min(xWall + dirX, xBar);
  const xHi = Math.max(xWall + dirX, xBar);
  fillRegion(g, xLo, topY, bz - 1, xHi, topY + 2, bz + 1, m.iron, MAT_IRON);
  fillRegion(g, xBar, topY, bz - 4, xBar, topY + 1, bz + 4, m.iron, MAT_IRON);
  for (const cz of [bz - 3, bz, bz + 3]) {
    fillRegion(g, xBar, topY, cz, xBar, topY + 1, cz, m.brass, MAT_BRASS);
  }
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(204, 182, 168, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 24
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 140
  const mid = PLAN_MID; // 98
  const plate = PLATE; // 112
  const floor2 = FLOOR2_Y; // 67
  const doorTopY = GRADE + DOOR_H; // 60

  const panes = [];
  const clothRaw = [];

  /* ==========================================================================
   * 1. GROUNDED ROUGH-STONE PLINTH & RUSTICATED SOCLE
   * ======================================================================== */
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth, MAT_STONE);
  fillRegion(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1, MAT_TIMBER);

  const buildWallBandZ = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 14, z1, m.socleXY, MAT_ASHLAR);
    fillRegion(g, x0, GRADE + 15, z0, x1, plate, z1, m.wall, MAT_PLASTER);
  };
  const buildWallBandX = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 14, z1, m.socleZY, MAT_ASHLAR);
    fillRegion(g, x0, GRADE + 15, z0, x1, plate, z1, m.wall, MAT_PLASTER);
  };
  buildWallBandZ(a, c, b, c + 4);
  buildWallBandZ(a, d - 4, b, d);
  buildWallBandX(a, c, a + 4, d);
  buildWallBandX(b - 4, c, b, d);

  const wallF = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const wallR = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const wallL = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const wallE = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  wallR(a, 26, 1, b, 28, 3, m.trim, MAT_ASHLAR);
  wallL(c, 26, 1, 64, 28, 3, m.trim, MAT_ASHLAR);
  wallL(100, 26, 1, d, 28, 3, m.trim, MAT_ASHLAR);
  wallF(a, 26, 1, mid - DOOR_HALF - 7, 28, 3, m.trim, MAT_ASHLAR);
  wallF(mid + DOOR_HALF + 7, 26, 1, b, 28, 3, m.trim, MAT_ASHLAR);
  wallE(c, 26, 1, d, 28, 3, m.trim, MAT_ASHLAR);

  for (const vx of [44, 152]) {
    stampVentNicheZ(g, vx, d, 1, m, isFar);
    stampVentNicheZ(g, vx, c, -1, m, isFar);
  }
  stampVentNicheZ(g, mid, c, -1, m, isFar);
  for (const vz of [44, 120]) {
    stampVentNicheX(g, a, vz, -1, m, isFar);
    stampVentNicheX(g, b, vz, 1, m, isFar);
  }
  stampVentNicheX(g, b, 82, 1, m, isFar);

  /* ==========================================================================
   * 2. EXPOSED HEAVY LARCH TIMBER FRAME, STEPPED PIERS & DIAGONAL KNEE-BRACES
   * ======================================================================== */
  for (const [frame, uList] of [
    [wallF, [a + 3, b - 3]],
    [wallR, [a + 3, b - 3]],
    [wallL, [c + 3, d - 3]],
    [wallE, [c + 3, d - 3]],
  ]) {
    for (const u of uList) {
      steppedPier(frame, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.quoin, trim: m.trim });
      steppedPier(frame, { center: u, base: floor2, spring: plate - 2, half: 2, stone: m.larch, trim: m.iron });
    }
  }

  for (const frame of [wallF, wallR]) {
    frame(a - 2, floor2 - 2, 1, b + 2, floor2 + 2, 3, m.larch, MAT_TIMBER);
    frame(a - 2, plate - 5, 1, b + 2, plate, 3, m.larch, MAT_TIMBER);
    frame(a - 3, plate - 2, 2, b + 3, plate, 4, m.larchMid, MAT_TIMBER);
  }
  for (const frame of [wallL, wallE]) {
    frame(c - 2, floor2 - 2, 1, d + 2, floor2 + 2, 3, m.larch, MAT_TIMBER);
    frame(c - 2, plate - 5, 1, d + 2, plate, 3, m.larch, MAT_TIMBER);
    frame(c - 3, plate - 2, 2, d + 3, plate, 4, m.larchMid, MAT_TIMBER);
  }

  const frontPosts = [42, 60, 78, 118, 136, 154];
  const rearPosts = [42, 60, 79, 98, 117, 136, 154];
  const sidePosts = [42, 60, 104, 122];
  const eastPosts = [42, 60, 82, 104, 122];

  const stampTimberBaysZ = (zWall, dirZ, posts, skipPortal = false) => {
    const z1 = zWall + dirZ;
    const z2 = zWall + dirZ * 2;
    const z3 = zWall + dirZ * 3;
    for (const px of posts) {
      fillRegion(g, px - 2, 28, Math.min(z1, z3), px + 2, plate, Math.max(z1, z3), m.larch, MAT_TIMBER);
      fillRegion(g, px - 2, floor2 - 1, z3, px + 2, floor2 + 1, z3, m.iron, MAT_IRON);
      fillRegion(g, px - 2, plate - 4, z3, px + 2, plate - 2, z3, m.iron, MAT_IRON);
      for (const s of [-1, 1]) {
        if (skipPortal && Math.abs(px + s * 7 - mid) < DOOR_HALF + 2) continue;
        stampDiagonalBraceZ(g, px, floor2 - 11, px + s * 7, floor2 - 2, Math.min(z1, z2), Math.max(z1, z2), 1, m.larchMid, MAT_TIMBER);
        stampDiagonalBraceZ(g, px, plate - 13, px + s * 7, plate - 4, Math.min(z1, z2), Math.max(z1, z2), 1, m.larchMid, MAT_TIMBER);
      }
    }
    for (const ry of [44, 86]) {
      for (let i = 0; i < posts.length - 1; i += 1) {
        const xA = posts[i];
        const xB = posts[i + 1];
        if (skipPortal && ry < floor2 && xA < mid && xB > mid) continue;
        fillRegion(g, xA + 2, ry, Math.min(z1, z2), xB - 2, ry + 2, Math.max(z1, z2), m.larchMid, MAT_TIMBER);
      }
    }
  };

  const stampTimberBaysX = (xWall, dirX, posts, skipChimney = false) => {
    const x1 = xWall + dirX;
    const x2 = xWall + dirX * 2;
    const x3 = xWall + dirX * 3;
    for (const pz of posts) {
      if (skipChimney && pz >= 64 && pz <= 100) continue;
      fillRegion(g, Math.min(x1, x3), 28, pz - 2, Math.max(x1, x3), plate, pz + 2, m.larch, MAT_TIMBER);
      fillRegion(g, x3, floor2 - 1, pz - 2, x3, floor2 + 1, pz + 2, m.iron, MAT_IRON);
      fillRegion(g, x3, plate - 4, pz - 2, x3, plate - 2, pz + 2, m.iron, MAT_IRON);
      for (const s of [-1, 1]) {
        if (skipChimney && pz + s * 7 >= 64 && pz + s * 7 <= 100) continue;
        stampDiagonalBraceX(g, pz, floor2 - 11, pz + s * 7, floor2 - 2, Math.min(x1, x2), Math.max(x1, x2), 1, m.larchMid, MAT_TIMBER);
        stampDiagonalBraceX(g, pz, plate - 13, pz + s * 7, plate - 4, Math.min(x1, x2), Math.max(x1, x2), 1, m.larchMid, MAT_TIMBER);
      }
    }
    for (const ry of [44, 86]) {
      for (let i = 0; i < posts.length - 1; i += 1) {
        const zA = posts[i];
        const zB = posts[i + 1];
        if (skipChimney && zA <= 64 && zB >= 100) continue;
        fillRegion(g, Math.min(x1, x2), ry, zA + 2, Math.max(x1, x2), ry + 2, zB - 2, m.larchMid, MAT_TIMBER);
      }
    }
  };

  stampTimberBaysZ(d, 1, frontPosts, true);
  stampTimberBaysZ(c, -1, rearPosts, false);
  stampTimberBaysX(a, -1, sidePosts, true);
  stampTimberBaysX(b, 1, eastPosts, false);

  for (const [zA, zB] of [[28, 40], [124, 136]]) {
    stampDiagonalBraceX(g, zA, 30, zB, 42, a - 2, a - 1, 1, m.larch, MAT_TIMBER);
    stampDiagonalBraceX(g, zB, 30, zA, 42, a - 2, a - 1, 1, m.larch, MAT_TIMBER);
    stampDiagonalBraceX(g, zA, 30, zB, 42, b + 1, b + 2, 1, m.larch, MAT_TIMBER);
    stampDiagonalBraceX(g, zB, 30, zA, 42, b + 1, b + 2, 1, m.larch, MAT_TIMBER);
    stampDiagonalBraceX(g, zA, 72, zB, 84, a - 2, a - 1, 1, m.larch, MAT_TIMBER);
    stampDiagonalBraceX(g, zB, 72, zA, 84, a - 2, a - 1, 1, m.larch, MAT_TIMBER);
    stampDiagonalBraceX(g, zA, 72, zB, 84, b + 1, b + 2, 1, m.larch, MAT_TIMBER);
    stampDiagonalBraceX(g, zB, 72, zA, 84, b + 1, b + 2, 1, m.larch, MAT_TIMBER);
  }

  /* ==========================================================================
   * 3. FRONT GRAND TIMBER PORTAL, STONE STEPS, PORCH & SIGNBOARD BRACKET
   * ======================================================================== */
  fillRegion(g, mid - DOOR_HALF - 8, 0, d + 1, mid + DOOR_HALF + 8, GRADE - 1, d + 12, m.cobble, MAT_ASHLAR);
  fillRegion(g, mid - DOOR_HALF - 10, 0, d + 13, mid + DOOR_HALF + 10, GRADE - 5, d + 16, m.plinth, MAT_STONE);
  fillRegion(g, mid - DOOR_HALF - 10, 0, d + 17, mid + DOOR_HALF + 10, GRADE - 9, d + 20, m.plinth, MAT_STONE);

  steppedPier(wallF, { center: mid - DOOR_HALF - 4, base: GRADE, spring: doorTopY - 6, half: 3, stone: m.quoin, trim: m.trim });
  steppedPier(wallF, { center: mid + DOOR_HALF + 4, base: GRADE, spring: doorTopY - 6, half: 3, stone: m.quoin, trim: m.trim });
  archRing(wallF, {
    center: mid,
    spring: doorTopY - 12,
    radius: DOOR_HALF - 1,
    thickness: 4,
    depth: 5,
    stone: m.quoin,
    joint: m.socleXY,
    key: m.trim,
  });

  // Projecting gabled heavy-timber entrance porch canopy
  for (const s of [-1, 1]) {
    const px = mid + s * (DOOR_HALF + 6);
    fillRegion(g, px - 2, GRADE, d + 9, px + 2, doorTopY + 2, d + 13, m.larch, MAT_TIMBER);
    fillRegion(g, px - 3, GRADE, d + 8, px + 3, GRADE + 6, d + 14, m.quoin, MAT_ASHLAR);
    fillRegion(g, px - 1, doorTopY - 16, d + 14, px + 1, doorTopY - 15, d + 17, m.iron, MAT_IRON);
    fillRegion(g, px - 1, doorTopY - 21, d + 15, px + 1, doorTopY - 17, d + 17, m.flame, MAT_LAMP);
  }
  for (let dx = -(DOOR_HALF + 10); dx <= DOOR_HALF + 10; dx += 1) {
    const dy = Math.max(0, Math.round((DOOR_HALF + 10 - Math.abs(dx)) * 0.62));
    fillRegion(g, mid + dx, doorTopY + 1 + dy, d + 1, mid + dx, doorTopY + 3 + dy, d + 16, m.roof, MAT_TILE);
    if (Math.abs(dx) <= 3 || Math.abs(dx) >= DOOR_HALF + 7) {
      fillRegion(g, mid + dx, doorTopY + 4 + dy, d + 1, mid + dx, doorTopY + 4 + dy, d + 16, m.snow, MAT_SNOW);
    }
  }
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 12);

  // Forged-iron hanging signboard bracket on front-east timber post (x = 154, y = 66)
  fillRegion(g, 153, 66, d + 2, 155, 68, d + 11, m.iron, MAT_IRON);
  fillRegion(g, 153, 64, d + 4, 155, 65, d + 7, m.brass, MAT_BRASS);

  /* ==========================================================================
   * 4. MASSIVE WEST PROJECTING STONE FIREPLACE & TRUE THROUGH-FLUE CHIMNEY
   * ======================================================================== */
  const chZ0 = 66;
  const chZ1 = 98;
  const chZMid = 82;
  fillRegion(g, 10, 0, chZ0 - 2, a + 6, GRADE - 1, chZ1 + 2, m.plinth, MAT_STONE);
  fillRegion(g, 10, GRADE, chZ0, a + 6, floor2 + 2, chZ1, m.quoin, MAT_ASHLAR);
  fillRegion(g, 10, floor2 + 2, chZ0 - 1, a + 2, floor2 + 4, chZ1 + 1, m.trim, MAT_ASHLAR);
  fillRegion(g, 12, floor2 + 5, chZ0 + 3, a + 4, plate + 4, chZ1 - 3, m.socleZY, MAT_ASHLAR);
  fillRegion(g, 12, plate + 4, chZ0 + 2, a + 3, plate + 6, chZ1 - 2, m.trim, MAT_ASHLAR);
  fillRegion(g, 14, plate + 7, chZ0 + 6, a + 2, 170, chZ1 - 6, m.quoin, MAT_ASHLAR);
  fillRegion(g, 12, 169, chZ0 + 4, a + 4, 171, chZ1 - 4, m.trim, MAT_ASHLAR);
  for (const [cx, cz] of [
    [14, chZ0 + 6],
    [14, chZ1 - 8],
    [a, chZ0 + 6],
    [a, chZ1 - 8],
  ]) {
    fillRegion(g, cx, 172, cz, cx + 2, 176, cz + 2, m.quoin, MAT_ASHLAR);
  }
  fillRegion(g, 12, 177, chZ0 + 4, a + 4, 179, chZ1 - 4, m.trim, MAT_ASHLAR);
  fillRegion(g, 13, 180, chZ0 + 5, a + 3, 180, chZ1 - 5, m.snow, MAT_SNOW);

  for (const by of [38, 54, 90, 136, 154]) {
    fillRegion(g, 9, by, chZ0 + 4, 15, by + 2, chZ1 - 4, m.trim, MAT_ASHLAR);
  }

  clearRegion(g, 16, GRADE + 1, chZMid - 8, a + 7, GRADE + 26, chZMid + 8);
  fillRegion(g, 15, GRADE + 1, chZMid - 9, 17, GRADE + 28, chZMid + 9, m.soot, MAT_STONE);
  fillRegion(g, a + 4, GRADE, chZMid - 11, a + 12, GRADE + 2, chZMid + 11, m.trim, MAT_ASHLAR);
  fillRegion(g, 18, GRADE + 1, chZMid - 5, 24, GRADE + 3, chZMid + 5, m.ember, MAT_LAMP);
  fillRegion(g, 19, GRADE + 3, chZMid - 3, 23, GRADE + 5, chZMid + 3, m.flame, MAT_LAMP);
  if (!isFar) {
    for (const gz of [chZMid - 5, chZMid - 2, chZMid + 1, chZMid + 4]) {
      fillRegion(g, a + 2, GRADE + 1, gz, a + 4, GRADE + 7, gz, m.iron, MAT_IRON);
    }
    fillRegion(g, a + 4, GRADE + 27, chZMid - 12, a + 10, GRADE + 30, chZMid + 12, m.larch, MAT_TIMBER);
    fillRegion(g, a + 7, GRADE + 32, chZMid - 2, a + 10, GRADE + 36, chZMid + 2, m.ivory, MAT_ASHLAR);
    stampDiagonalBraceX(g, chZMid - 2, GRADE + 35, chZMid - 10, GRADE + 42, a + 7, a + 9, 1, m.ivory, MAT_ASHLAR);
    stampDiagonalBraceX(g, chZMid + 2, GRADE + 35, chZMid + 10, GRADE + 42, a + 7, a + 9, 1, m.ivory, MAT_ASHLAR);
  }
  clearRegion(g, 17, GRADE + 22, chZMid - 4, 21, 176, chZMid + 4);

  /* ==========================================================================
   * 5. EAST COVERED HIDE-CURING PORCH & 100% DRY GRANITE WASH TROUGH
   * ======================================================================== */
  fillRegion(g, b + 1, 0, 56, b + 18, GRADE - 1, 108, m.plinth, MAT_STONE);
  for (const pz of [58, 82, 106]) {
    fillRegion(g, b + 14, GRADE, pz - 2, b + 17, 50, pz + 2, m.larch, MAT_TIMBER);
    fillRegion(g, b + 13, GRADE, pz - 3, b + 18, GRADE + 6, pz + 3, m.quoin, MAT_ASHLAR);
  }
  for (let dx = 1; dx <= 20; dx += 1) {
    const ry = 58 - Math.round(dx * 0.45);
    fillRegion(g, b + dx, ry, 54, b + dx, ry + 2, 110, m.roof, MAT_TILE);
    if (dx % 6 === 0 || dx >= 18) {
      fillRegion(g, b + dx, ry + 3, 54, b + dx, ry + 3, 110, m.snow, MAT_SNOW);
    }
  }
  if (!isFar) {
    // Stretched megafauna hide drying rack frame under East canopy
    fillRegion(g, b + 7, GRADE + 2, 62, b + 9, GRADE + 22, 64, m.larchMid, MAT_TIMBER);
    fillRegion(g, b + 7, GRADE + 2, 86, b + 9, GRADE + 22, 88, m.larchMid, MAT_TIMBER);
    fillRegion(g, b + 7, GRADE + 20, 62, b + 9, GRADE + 22, 88, m.larchMid, MAT_TIMBER);
    fillRegion(g, b + 8, GRADE + 6, 65, b + 8, GRADE + 19, 85, m.hide, MAT_FUR);

    // 100% DRY Closed-Shell Granite Game-Wash & Hound-Watering Trough (x=b+2..b+10, z=93..105, 0 water voxels!)
    fillRegion(g, b + 2, GRADE, 93, b + 10, GRADE + 7, 105, m.quoin, MAT_STONE);
    clearRegion(g, b + 4, GRADE + 2, 95, b + 8, GRADE + 7, 103);
    fillRegion(g, b + 2, GRADE + 6, 93, b + 10, GRADE + 7, 94, m.iron, MAT_IRON);
    fillRegion(g, b + 2, GRADE + 6, 104, b + 10, GRADE + 7, 105, m.iron, MAT_IRON);
    // Forged-iron pump standpipe & brass spout above dry trough
    fillRegion(g, b + 1, GRADE, 98, b + 2, GRADE + 14, 100, m.iron, MAT_IRON);
    fillRegion(g, b + 2, GRADE + 13, 98, b + 4, GRADE + 14, 100, m.brass, MAT_BRASS);
  }

  /* ==========================================================================
   * 6. FOUR-FACADE RECESSED TIMBER-FRAMED GLAZED WINDOWS (0 OCCLUSION)
   * ======================================================================== */
  for (const wx of [51, 145]) {
    carveTimberWindowZ(g, { wx, wy: 34, zWall: d, dirZ: 1, halfW: 6, height: 18, m, panes, isFar, warmGlow: true });
    carveTimberWindowZ(g, { wx, wy: 76, zWall: d, dirZ: 1, halfW: 6, height: 18, m, panes, isFar, tint: 0xf4dca8, warmGlow: true });
  }
  carveTimberWindowZ(g, { wx: mid, wy: 76, zWall: d, dirZ: 1, halfW: 9, height: 20, m, panes, isFar, tint: 0xf6dca2, warmGlow: true });

  for (const wx of [51, 88, 108, 145]) {
    carveTimberWindowZ(g, { wx, wy: 34, zWall: c, dirZ: -1, halfW: 6, height: 18, m, panes, isFar, warmGlow: true });
    carveTimberWindowZ(g, { wx, wy: 76, zWall: c, dirZ: -1, halfW: 6, height: 18, m, panes, isFar, tint: 0xf4dca8 });
  }
  for (const wz of [48, 114]) {
    carveTimberWindowX(g, { xWall: a, wy: 34, wz, dirX: -1, halfW: 6, height: 18, m, panes, isFar, warmGlow: true });
    carveTimberWindowX(g, { xWall: a, wy: 76, wz, dirX: -1, halfW: 6, height: 18, m, panes, isFar, tint: 0xf4dca8 });
  }
  for (const wz of [48, 114]) {
    carveTimberWindowX(g, { xWall: b, wy: 34, wz, dirX: 1, halfW: 6, height: 18, m, panes, isFar, warmGlow: true });
  }
  for (const wz of [48, 82, 114]) {
    carveTimberWindowX(g, { xWall: b, wy: 76, wz, dirX: 1, halfW: 6, height: 18, m, panes, isFar, tint: 0xf4dca8 });
  }

  /* ==========================================================================
   * 7. STEEP DOUBLE-GABLE SNOW-SLATE ROOF, A-FRAME TRUSSES, DORMERS & ANTLERS
   * ======================================================================== */
  const roofOverX = 8;
  const roofOverZ = 8;
  const halfSpanX = Math.floor((b - a) / 2); // 74
  const pitch = 0.72;

  for (let dx = -halfSpanX; dx <= halfSpanX; dx += 1) {
    const gx = mid + dx;
    const hRoof = Math.round((halfSpanX - Math.abs(dx)) * pitch);
    if (hRoof <= 0) continue;
    fillRegion(g, gx, plate + 1, c, gx, plate + hRoof, c + 4, m.wallDark, MAT_TIMBER);
    fillRegion(g, gx, plate + 1, d - 4, gx, plate + hRoof, d, m.wallDark, MAT_TIMBER);
    if (Math.abs(dx) <= 2) {
      fillRegion(g, gx, plate + 1, d + 1, gx, plate + hRoof, d + 2, m.larch, MAT_TIMBER);
      fillRegion(g, gx, plate + 1, c - 2, gx, plate + hRoof, c - 1, m.larch, MAT_TIMBER);
    }
    if (hRoof >= 24) {
      fillRegion(g, gx, plate + 22, d + 1, gx, plate + 25, d + 2, m.larch, MAT_TIMBER);
      fillRegion(g, gx, plate + 22, c - 2, gx, plate + 25, c - 1, m.larch, MAT_TIMBER);
    }
  }

  stampAntlerPedimentZ(g, mid, plate + 24, d, 1, m);
  stampAntlerPedimentZ(g, mid, plate + 24, c, -1, m);

  for (let dx = -(halfSpanX + roofOverX); dx <= halfSpanX + roofOverX; dx += 1) {
    const gx = mid + dx;
    const hRoof = Math.round((halfSpanX - Math.abs(dx)) * pitch);
    const ry = plate + hRoof;
    if (ry < plate - 8) continue;
    fillRegion(g, gx, ry, c - roofOverZ, gx, ry + 2, d + roofOverZ, Math.abs(dx) % 8 < 2 ? m.roofAlt : m.roof, MAT_TILE);
    if (Math.abs(dx) <= 6 || Math.abs(dx) >= halfSpanX - 4) {
      fillRegion(g, gx, ry + 3, c - roofOverZ, gx, ry + 3, d + roofOverZ, m.snow, MAT_SNOW);
    }
    fillRegion(g, gx, ry - 2, d + roofOverZ - 2, gx, ry + 1, d + roofOverZ + 1, m.larch, MAT_TIMBER);
    fillRegion(g, gx, ry - 2, c - roofOverZ - 1, gx, ry + 1, c - roofOverZ + 2, m.larch, MAT_TIMBER);
  }

  const peakY = plate + Math.round(halfSpanX * pitch);
  fillRegion(g, mid - 3, peakY + 1, c - roofOverZ - 2, mid + 3, peakY + 5, d + roofOverZ + 2, m.larch, MAT_TIMBER);
  fillRegion(g, mid - 2, peakY + 6, c - roofOverZ, mid + 2, peakY + 6, d + roofOverZ, m.snow, MAT_SNOW);
  // Front & rear iron ridge finials (central ridge socket holds kinetic weathervane!)
  for (const fz of [c - roofOverZ + 1, d + roofOverZ - 1]) {
    fillRegion(g, mid - 1, peakY + 6, fz - 1, mid + 1, peakY + 14, fz + 1, m.iron, MAT_IRON);
    fillRegion(g, mid - 3, peakY + 11, fz, mid + 3, peakY + 12, fz, m.brass, MAT_BRASS);
  }
  fillRegion(g, mid - 1, peakY + 6, 81, mid + 1, peakY + 8, 83, m.iron, MAT_IRON);

  stampSlopeDormer(g, a + 12, 48, plate + 12, -1, m, panes, isFar);
  stampSlopeDormer(g, a + 12, 114, plate + 12, -1, m, panes, isFar);
  stampSlopeDormer(g, b - 12, 48, plate + 12, 1, m, panes, isFar);
  stampSlopeDormer(g, b - 12, 114, plate + 12, 1, m, panes, isFar);

  fillRegion(g, 14, plate + 7, chZ0 + 6, a + 2, 170, chZ1 - 6, m.quoin, MAT_ASHLAR);
  clearRegion(g, 17, GRADE + 22, chZMid - 4, 21, 176, chZMid + 4);

  /* ==========================================================================
   * 8. HUNTER WAR BANNERS (SOLID PIERS, >= 5 VOX CLEAR OF WINDOWS, rod->collars)
   * ======================================================================== */
  const addBanner = (gx, gy, gz, rotY, tint) => {
    clothRaw.push({
      gx,
      gy,
      gz,
      rot: [0, rotY, 0],
      size: [0.5, 1.72],
      tint,
      pin: 'top',
      amplitude: 0.068,
    });
  };
  // Front solid piers x=78 & x=118 (well clear of 2F windows at 51, 98, 145!)
  for (const bx of [78, 118]) {
    stampBannerBracketZ(g, bx, 96, d, 1, m);
    addBanner(bx + 0.5, 82.8, d + 5.6, 0, 0x8f241c);
  }
  // East solid pier z=65 (between windows at 48 & 82, 0 window occlusion!)
  stampBannerBracketX(g, b, 1, 96, 65, m);
  addBanner(b + 5.6, 82.8, 65.5, Math.PI * 0.5, 0x2b485a);
  // Rear solid pier x=69 (between windows at 51 & 88, 0 window occlusion!)
  stampBannerBracketZ(g, 69, 96, c, -1, m);
  addBanner(69.5, 82.8, c - 5.6, Math.PI, 0x8f241c);

  /* ==========================================================================
   * 9. TWO-STORY WALKABLE INTERIOR: DOUBLE-HEIGHT HALL, GALLERY & STAIRS
   * ======================================================================== */
  fillRegion(g, a + 5, floor2 - 1, c + 5, b - 5, floor2, 62, m.floor2, MAT_TIMBER);
  fillRegion(g, 126, floor2 - 1, 62, b - 5, floor2, d - 5, m.floor2, MAT_TIMBER);
  fillRegion(g, a + 5, floor2 - 1, 62, 58, floor2, d - 5, m.floor2, MAT_TIMBER);

  if (!isFar) {
    for (const tz of [46, 82, 114]) {
      fillRegion(g, a + 5, plate - 3, tz - 2, b - 5, plate, tz + 2, m.larch, MAT_TIMBER);
    }
    fillRegion(g, 58, floor2 + 1, 62, 126, floor2 + 12, 63, m.larchMid, MAT_TIMBER);
    clearRegion(g, 62, floor2 + 2, 62, 122, floor2 + 9, 63);
    for (let rx = 64; rx <= 122; rx += 8) {
      fillRegion(g, rx, floor2 + 1, 62, rx + 1, floor2 + 11, 63, m.larch, MAT_TIMBER);
    }
    fillRegion(g, 126, floor2 + 1, 62, 127, floor2 + 12, d - 12, m.larchMid, MAT_TIMBER);
    clearRegion(g, 126, floor2 + 2, 66, 127, floor2 + 9, d - 16);
    for (let rz = 68; rz <= d - 18; rz += 8) {
      fillRegion(g, 126, floor2 + 1, rz, 127, floor2 + 11, rz + 1, m.larch, MAT_TIMBER);
    }
    fillRegion(g, 76, GRADE, 74, 114, GRADE + 11, 90, m.larch, MAT_TIMBER);
    clearRegion(g, 80, GRADE, 77, 110, GRADE + 8, 87);
    fillRegion(g, 74, GRADE + 11, 72, 116, GRADE + 13, 92, m.plank, MAT_TIMBER);
    fillRegion(g, mid - 18, GRADE + 10, c + 5, mid + 18, GRADE + 34, c + 7, m.larch, MAT_TIMBER);
    fillRegion(g, mid - 15, GRADE + 13, c + 7, mid + 15, GRADE + 31, c + 8, m.ivory, MAT_ASHLAR);
    fillRegion(g, 72, floor2 + 1, c + 10, 120, floor2 + 12, c + 20, m.plank, MAT_TIMBER);
  }

  const stairX = 142;
  const stairStartZ = 124;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 52
  const stairs = {
    x: stairX,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    rise: STAIR_RISE,
    run: STAIR_RUN,
  };
  clearRegion(g, stairX, floor2 - 2, stairEndZ, stairX + STAIR_WIDTH, floor2 + 2, stairStartZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    fillRegion(g, stairX, GRADE, tz - STAIR_RUN + 1, stairX + STAIR_WIDTH - 1, ty, tz, m.plank, MAT_TIMBER);
    if (!isFar) {
      fillRegion(g, stairX, ty + 1, tz - STAIR_RUN + 1, stairX + 1, ty + 10, tz, m.larch, MAT_TIMBER);
    }
  }

  /* ==========================================================================
   * 10. WATERTIGHT EAVES, DOORWAY & STAIR HEADROOM CLEARANCE
   * ======================================================================== */
  for (let x = a; x <= b; x += 1) {
    for (const zEdge of [c, d]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(x, y, zEdge)) g.set(x, y, zEdge, m.larch(x, y, zEdge), MAT_TIMBER);
      }
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (const xEdge of [a, b]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(xEdge, y, z)) g.set(xEdge, y, z, m.larch(xEdge, y, z), MAT_TIMBER);
      }
    }
  }

  fillRegion(g, mid - DOOR_HALF, 0, d - 6, mid + DOOR_HALF, GRADE - 1, d + 4, m.cobble, MAT_ASHLAR);
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 14);
  if (!isFar) {
    for (let i = 0; i < TREADS; i += 1) {
      const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
      const tz = stairStartZ - i * STAIR_RUN;
      clearRegion(g, stairX + 2, ty + 1, tz - STAIR_RUN, stairX + STAIR_WIDTH - 2, ty + 33, tz);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = computeOccupiedBoundsGrid(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4((stairX + STAIR_WIDTH * 0.5 - occ.cx) * VS),
    z: r4(((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS),
    hx: r4(STAIR_WIDTH * 0.5 * VS),
    hz: r4((TREADS * 2) * VS),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(DOOR_HALF * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'apex_hunters_great_gathering_hall_1f',
        kind: 'frostgate_hunters_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'cantilevered_timber_gallery_and_bounty_loft_2f',
        kind: 'frostgate_hunters_upper_loft',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf4dca8,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.068,
        phase: cp.phase ?? +(idx * 0.79).toFixed(2),
      })
    )
  );

  const signWorldPos = Object.freeze([lx(154.5), ly(66), lz(d + 9.5)]);
  const vaneWorldPos = Object.freeze([lx(mid + 0.5), ly(peakY + 8), lz(82.5)]);
  const lanternWorldPos = Object.freeze([lx(mid + 0.5), ly(doorTopY + 14), lz(d + 11.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signWorldPos,
      amplitude: 0.15,
      speed: 0.9,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.5,
    }),
    Object.freeze({
      node: LANTERN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: lanternWorldPos,
      amplitude: 0.18,
      speed: 1.1,
    }),
  ]);

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    fluidContainers,
    fluidSources,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: 96, z: 82, tag: 'hunters_feast_hall_table', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 34, z: 82, tag: 'west_stone_hearth_lounge', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 180, z: 82, tag: 'east_hide_curing_tannery', reservedOnly: true }),
      Object.freeze({ floor: 1, x: 96, z: 40, tag: 'upper_skinning_and_bounty_loft', reservedOnly: true }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  const kineticChildren = buildHuntersKineticSubmeshes(m, signWorldPos, vaneWorldPos, lanternWorldPos, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.groundOffsetY = 0;
  return h;
}

const PRIMARY_HUNTERS_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hunters_wash_trough',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 5.5, y: 0, z: 1.0 }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.7813, y: 0.4375, z: 1.0 }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.6, y: 0, z: 1.0 }), yaw: -1.5708 }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3438 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4438 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3438 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2075, y: 0, z: 0.0609 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2075, y: 0, z: -0.6891 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2075, y: 0, z: 0.0609 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2075, y: 0, z: 1.1634 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2075, y: 0, z: 0.4134 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2075, y: 0, z: 1.1634 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2075, y: 0, z: -0.1269 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2075, y: 0, z: -0.8269 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2075, y: 0, z: -0.1269 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_HUNTERS_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'hunters_lodge',
  storageProfile: Object.freeze({ kind: 'hunters_trophy_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'water_hunters_wash_trough', kind: 'water', socket: 'sock_hunters_wash_trough', at: Object.freeze([4.7813, 0.4375, 1.0]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.4438]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2075, 0, -0.6891]), domain: 'cooking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.2075, 0, 0.4134]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2075, 0, -0.8269]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([3.375, 3.25, 3.8125]), amplitude: 0.15, speed: 0.9 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-0.125, 10.0, -0.375]), speed: 0.5 }),
  Object.freeze({ node: LANTERN_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([-0.125, 3.75, 4.1875]), amplitude: 0.18, speed: 1.1 }),
]);

const _S2W6_FLOORS = Object.freeze([0, UPPER_METERS]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.3,12.1125,9.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4472,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.0976,"z":0,"hx":2.2724,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.3124,"z":0,"hx":2.0576,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.9614,0,0],[1.2836,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.0976,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.3124,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.4472,"z":0,"hx":1.9228,"hz":3.4913,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.9628,"z":0,"hx":2.4072,"hz":3.4913,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4858,0,0],[0.7592,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.4472,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.9628,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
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
  fluidSources,
  build,
  buildVisual,
});
