/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_heated_stone_stables.js
 * Unified Single Gold Version (Batch L2-Arch #22) — Ironthorn Frostgate Capital Landmark:
 * `c9_cap_fg_heated_stone_stables` (Heated-Wall Frostmane Stables Yard / 暖壁驯马院).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `snow`, `timber`, `thatch`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`, `emissive_rune`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Frostgate northern granite ashlar, cobble stable floor,
 *   double-pitched alpine snow-dusted slate roof with 4 glazed hayloft dormers, projecting rear
 *   geothermal warm-wall brick chimney breast with continuous hollow through-flue, recessed
 *   1F timber horse stalls with iron bars & hay mangers, and solid-cribbed even-aligned interior
 *   timber staircase (`rise = 2, run = 3`).
 * - Zero occluded glass panes (`0/35`): exterior iron grilles / larch mullions at `d = 0`,
 *   recessed `glassPanes` at `d = -3.0`, warm amber interior stable sconces (`d = -5`), and
 *   recessed dormer & attic gable panes strictly clear of frames.
 * - Solid-pier-backed Frostgate stable standards (`4/4` sanitizer kept, `0` floating,
 *   `rod -> brass collars`), strictly clear of windows and shutters.
 * - 100% dry closed-shell East heated stone watering trough with cast-brass thermal spout
 *   (`fluidContainers` + `fluidSources`, `0` static water voxels, `0` `waterFeatures`).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`stables_hayloft_pulley_hook`,
 *   `stables_ridge_horse_vane`, `stables_porch_lantern`), reconciled socket union &
 *   `storageProfile`, and pure-data 10-field `frontageSpec` across all 5 sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_fg_heated_stone_stables';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid granite plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_TIMBER = 'timber';
const MAT_THATCH = 'thatch';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const PULLEY_NODE = 'stables_hayloft_pulley_hook';
const VANE_NODE = 'stables_ridge_horse_vane';
const LANTERN_NODE = 'stables_porch_lantern';

const PLAN_A = 20;
const PLAN_B = 164;
const PLAN_C = 22;
const PLAN_D = 122;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 92
const FLOOR2 = 62; // 1F clear height = 48 cells (3.00m)
const PLATE = 104; // 2F clear height = 42 cells (2.625m)
const TREADS = 24; // 24 even steps * rise 2 = 48 cells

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

const H1_M = r4((FLOOR2 - GRADE) * VS);
const H2_M = r4((PLATE - FLOOR2) * VS);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_heated_watering_trough',
    kind: 'granite_horse_watering_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 280,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.9375, y: 0.625, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'east_trough_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 4.75, y: 0.75, z: 0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'east_trough_brass_spout',
    kind: 'water',
    containerId: 'east_heated_watering_trough',
    localPos: Object.freeze({ x: 4.75, y: 0.75, z: 0 }),
    direction: Object.freeze({ x: 0.65, y: -0.76, z: 0 }),
    flowRateLs: 0.9,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.4375,
  depthM: 7.8125,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_stable_portal_and_hoist_facade',
      planeCoordM: 3.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'geothermal_warm_wall_chimney_facade',
      planeCoordM: -3.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'tack_drying_rack_flank',
      planeCoordM: -5.2188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'heated_watering_trough_flank',
      planeCoordM: 5.2188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'frostmane_double_leaf_stable_portal',
      at: Object.freeze([0, 0, 3.7563]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.75,
      clearHeightM: 3.5,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_heated_stone_stables',
      minX: -5.2188,
      maxX: 5.2188,
      minZ: -3.9063,
      maxZ: 3.9063,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_frostgate_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frostgate_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'frostgate_granite_stable_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_basalt_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.875, 5.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_stables_hayloft_hoist',
      kind: 'pulley_hoist',
      at: Object.freeze([0, 5.125, 3.8125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 3.5,
    }),
    Object.freeze({
      id: 'fix_stables_ridge_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 8.625, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 8.625,
    }),
    Object.freeze({
      id: 'fix_stables_porch_lantern',
      kind: 'hanging_lantern',
      at: Object.freeze([0, 3.125, 3.3125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_stables_trough_spout',
      kind: 'fluid_spout',
      at: Object.freeze([4.75, 0.75, 0]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 0.75,
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '暖壁驯马院',
  nameEn: 'Heated-Wall Frostmane Stables Yard',
  shortName: 'heated_stone_stables',
  category: 'building',
  capitalKey: 'frostgate',
  buildingRole: 'garrison_stables',
  isHouse: true,
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  treads: TREADS,
  span: Object.freeze([188, 160, 148]),
  minY: ORIGIN_Y,
  doorW: 44 * VS,
  doorH: 56 * VS,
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
  floors: Object.freeze([0, H1_M]),
  rooms: Object.freeze([
    'frostmane_central_stable_aisle_1f',
    'geothermal_warm_wall_hearth_bay_1f',
    'saddlery_and_tack_alcove_1f',
    'timber_hayloft_and_hoist_deck_2f',
  ]),
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(44 * VS),
    height: r4(56 * VS),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
  fluidContainers,
  fluidSources,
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
  const t3 = shiftHex(hex, 12);
  const mortar = shiftHex(hex, -20);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 8);
      const rz = Math.floor(z / 8);
      if (x % 8 === 0 || z % 8 === 0) return mortar;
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
    plinth: paint('ashlar', 0x3a404b),
    socle: paint('ashlar', 0x525a68),
    wallXY: makeOrthoAshlar(0x747e8c, 'xy', 7, 16),
    wallZY: makeOrthoAshlar(0x747e8c, 'zy', 7, 16),
    wall: paint('ashlar', 0x747e8c),
    quoin: paint('ashlar', 0x9ca4b0),
    trim: paint('ashlar', 0xb6bcc4),
    snow: paint('plaster', 0xe0ebf4),
    timber: paint('timber', 0x3b2618),
    larch: paint('timber', 0x563924),
    plank: paint('timber', 0x785235),
    floor1: makeOrthoAshlar(0x5c626d, 'xz', 8, 8),
    floor2: paint('timber', 0x6e4b30),
    roof: paint('tile', 0x283444),
    roofAlt: paint('tile', 0x1e2835),
    shutter: paint('timber', 0x27404e),
    hearthBrick: makeOrthoAshlar(0x7c3d2d, 'xy', 5, 10),
    hearthBrickZY: makeOrthoAshlar(0x7c3d2d, 'zy', 5, 10),
    soot: paint('ashlar', 0x241e1d),
    hay: paint('thatch', 0xc9a54a),
    hayAlt: paint('thatch', 0xb08b36),
    iron: paint('metal', 0x2f353d),
    ironSteel: paint('metal', 0x5d6775),
    brass: paint('metal', 0xc99a44),
    ember: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff7e20 : 0xffaa38),
    lamp: (x, y, z) => (((x + z) & 1) === 0 ? 0xffe07a : 0xffb848),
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

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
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

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
  const occ = measureOccupied(gPart);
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

function buildStablesKineticSubmeshes(m, pulleyPos, vanePos, lanternPos, finishOpts) {
  // 1. Hayloft forged-iron pulley wheel, chain & brass-bound bale hook (pivots at top bracket [2.5, 19, 2.5])
  const pg = grid(5, 20, 5, VS);
  pg.box(1, 16, 1, 3, 19, 3, m.iron, MAT_IRON);
  pg.box(2, 17, 0, 2, 18, 4, m.brass, MAT_BRASS);
  pg.box(2, 4, 2, 2, 16, 2, m.ironSteel, MAT_FORGED);
  pg.box(1, 2, 2, 3, 4, 2, m.iron, MAT_IRON);
  pg.box(1, 0, 2, 3, 1, 2, m.brass, MAT_BRASS);
  pg.box(3, 1, 2, 3, 2, 2, m.brass, MAT_BRASS);
  const pulleyChild = buildCompactKineticChild(PULLEY_NODE, pg, [2.5, 19, 2.5], pulleyPos, finishOpts);

  // 2. Rotating forged-iron & gilded-brass Frostmane horse-crest ridge weathervane
  const vg = grid(13, 10, 13, VS);
  vg.box(6, 0, 6, 6, 8, 6, m.iron, MAT_IRON);
  vg.box(1, 5, 6, 11, 6, 6, m.brass, MAT_BRASS);
  vg.box(9, 4, 6, 12, 8, 6, m.brass, MAT_BRASS);
  vg.box(0, 4, 6, 2, 7, 6, m.ironSteel, MAT_FORGED);
  vg.box(6, 5, 3, 6, 6, 9, m.ironSteel, MAT_FORGED);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  // 3. Swaying wrought-iron amber stable arch lantern (pivots at chain top [3.5, 8, 3.5])
  const lg = grid(7, 9, 7, VS);
  lg.box(3, 6, 3, 3, 8, 3, m.iron, MAT_IRON);
  lg.box(1, 5, 1, 5, 6, 5, m.iron, MAT_IRON);
  lg.box(1, 0, 1, 5, 1, 5, m.iron, MAT_IRON);
  lg.box(2, 1, 2, 4, 5, 4, m.lamp, MAT_LAMP);
  for (const [cx, cz] of [[1, 1], [5, 1], [1, 5], [5, 5]]) {
    lg.box(cx, 1, cz, cx, 5, cz, m.brass, MAT_BRASS);
  }
  const lanternChild = buildCompactKineticChild(LANTERN_NODE, lg, [3.5, 8, 3.5], lanternPos, finishOpts);

  return [pulleyChild, vaneChild, lanternChild];
}

function stampSteppedButtressZ(g, cx, zWall, dirZ, yTop, m) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  fillRegion(g, cx - 4, 0, Math.min(z1, z4), cx + 4, GRADE + 10, Math.max(z1, z4), m.plinth, MAT_STONE);
  fillRegion(g, cx - 4, GRADE + 11, Math.min(z1, z4), cx + 4, GRADE + 12, Math.max(z1, z4), m.trim, MAT_ASHLAR);
  fillRegion(g, cx - 3, GRADE + 13, Math.min(z1, z3), cx + 3, FLOOR2 - 2, Math.max(z1, z3), m.quoin, MAT_ASHLAR);
  fillRegion(g, cx - 4, FLOOR2 - 1, Math.min(z1, z4), cx + 4, FLOOR2 + 1, Math.max(z1, z4), m.trim, MAT_ASHLAR);
  fillRegion(g, cx - 3, FLOOR2 + 2, Math.min(z1, z2), cx + 3, yTop - 3, Math.max(z1, z2), m.quoin, MAT_ASHLAR);
  fillRegion(g, cx - 4, yTop - 2, Math.min(z1, z3), cx + 4, yTop, Math.max(z1, z3), m.trim, MAT_ASHLAR);
}

function stampSteppedButtressX(g, xWall, cz, dirX, yTop, m) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  fillRegion(g, Math.min(x1, x4), 0, cz - 4, Math.max(x1, x4), GRADE + 10, cz + 4, m.plinth, MAT_STONE);
  fillRegion(g, Math.min(x1, x4), GRADE + 11, cz - 4, Math.max(x1, x4), GRADE + 12, cz + 4, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x3), GRADE + 13, cz - 3, Math.max(x1, x3), FLOOR2 - 2, cz + 3, m.quoin, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x4), FLOOR2 - 1, cz - 4, Math.max(x1, x4), FLOOR2 + 1, cz + 4, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x2), FLOOR2 + 2, cz - 3, Math.max(x1, x2), yTop - 3, cz + 3, m.quoin, MAT_ASHLAR);
  fillRegion(g, Math.min(x1, x3), yTop - 2, cz - 4, Math.max(x1, x3), yTop, cz + 4, m.trim, MAT_ASHLAR);
}

function stampSlateDripHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const z1 = zWall + dirZ;
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(z1, zMid), bx + 1, yBase - 1, Math.max(z1, zMid), m.timber, MAT_TIMBER);
  }
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(z1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(z1, zMid), m.roof, MAT_TILE);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.roofAlt, MAT_TILE);
  fillRegion(g, cx - halfSpan, yBase + 3, Math.min(z1, zMid), cx + halfSpan, yBase + 3, Math.max(z1, zMid), m.snow, MAT_SNOW);
}

function stampSlateDripHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const x1 = xWall + dirX;
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(x1, xMid), yBase - 2, bz - 1, Math.max(x1, xMid), yBase - 1, bz + 1, m.timber, MAT_TIMBER);
  }
  fillRegion(g, Math.min(x1, xMid), yBase, cz - halfSpan - 1, Math.max(x1, xMid), yBase + 2, cz + halfSpan + 1, m.roof, MAT_TILE);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.roofAlt, MAT_TILE);
  fillRegion(g, Math.min(x1, xMid), yBase + 3, cz - halfSpan, Math.max(x1, xMid), yBase + 3, cz + halfSpan, m.snow, MAT_SNOW);
}

// Recessed stable window along Z-normal wall (0 occlusion: mullions at zWall, glass at d=-3.0!)
function carveStableWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, withShutters = false, withGrille = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xf4dca8, warmGlow = true,
}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMull = zWall;
  const zGlass = dirZ > 0 ? zWall - 3.0 : zWall + 3.0;
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 2, wx + halfW, wy + height - 1, zOut + 2);
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.quoin, MAT_ASHLAR);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.trim, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zWall, zSillOut), wx + halfW + 2, wy - 1, Math.max(zWall, zSillOut), m.trim, MAT_ASHLAR);

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.quoin, MAT_ASHLAR);
    if (withShutters) {
      const sx0 = Math.min(wx + s * (halfW + 3), wx + s * (halfW + 6));
      const sx1 = Math.max(wx + s * (halfW + 3), wx + s * (halfW + 6));
      fillRegion(g, sx0, wy, Math.min(zFace1, zFace2), sx1, wy + height - 1, Math.max(zFace1, zFace2), m.shutter, MAT_TIMBER);
    }
  }

  if (!isFar) {
    const barMat = withGrille ? MAT_IRON : MAT_TIMBER;
    const barCol = withGrille ? m.iron : m.larch;
    fillRegion(g, wx, wy, zMull, wx, wy + height - 1, zMull, barCol, barMat);
    if (halfW >= 5) {
      const off = Math.round(halfW * 0.5);
      fillRegion(g, wx - off, wy, zMull, wx - off, wy + height - 1, zMull, barCol, barMat);
      fillRegion(g, wx + off, wy, zMull, wx + off, wy + height - 1, zMull, barCol, barMat);
    }
    const midY = wy + Math.floor(height * 0.5);
    fillRegion(g, wx - halfW, midY, zMull, wx + halfW, midY, zMull, barCol, barMat);
    if (warmGlow) {
      const zGlow = dirZ > 0 ? zWall - 5 : zWall + 5;
      fillRegion(g, wx - 2, wy + 1, zGlow, wx + 2, wy + 4, zGlow, m.lamp, MAT_LAMP);
    }
  }

  if (hoodProj > 0) {
    stampSlateDripHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.5,
      gz: zGlass + 0.5,
      rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
      size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
      tint,
    });
  }
}

// Recessed stable window along X-normal wall (0 occlusion: mullions at xWall, glass at d=-3.0!)
function carveStableWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, withShutters = false, withGrille = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xf4dca8, warmGlow = true,
}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMull = xWall;
  const xGlass = dirX > 0 ? xWall - 3.0 : xWall + 3.0;
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 2, wy, wz - halfD, xOut + 2, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.quoin, MAT_ASHLAR);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.trim, MAT_ASHLAR);
  fillRegion(g, Math.min(xWall, xSillOut), wy - 2, wz - halfD - 2, Math.max(xWall, xSillOut), wy - 1, wz + halfD + 2, m.trim, MAT_ASHLAR);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.quoin, MAT_ASHLAR);
    if (withShutters) {
      const sz0 = Math.min(wz + s * (halfD + 3), wz + s * (halfD + 6));
      const sz1 = Math.max(wz + s * (halfD + 3), wz + s * (halfD + 6));
      fillRegion(g, Math.min(xFace1, xFace2), wy, sz0, Math.max(xFace1, xFace2), wy + height - 1, sz1, m.shutter, MAT_TIMBER);
    }
  }

  if (!isFar) {
    const barMat = withGrille ? MAT_IRON : MAT_TIMBER;
    const barCol = withGrille ? m.iron : m.larch;
    fillRegion(g, xMull, wy, wz, xMull, wy + height - 1, wz, barCol, barMat);
    if (halfD >= 5) {
      const off = Math.round(halfD * 0.5);
      fillRegion(g, xMull, wy, wz - off, xMull, wy + height - 1, wz - off, barCol, barMat);
      fillRegion(g, xMull, wy, wz + off, xMull, wy + height - 1, wz + off, barCol, barMat);
    }
    const midY = wy + Math.floor(height * 0.5);
    fillRegion(g, xMull, midY, wz - halfD, xMull, midY, wz + halfD, barCol, barMat);
    if (warmGlow) {
      const xGlow = dirX > 0 ? xWall - 5 : xWall + 5;
      fillRegion(g, xGlow, wy + 1, wz - 2, xGlow, wy + 4, wz + 2, m.lamp, MAT_LAMP);
    }
  }

  if (hoodProj > 0) {
    stampSlateDripHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: xGlass + 0.5,
      gy: wy + height * 0.5,
      gz: wz + 0.5,
      rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r4((halfD * 2 - 2) * VS), r4((height - 2) * VS)],
      tint,
    });
  }
}

function stampIronLantern(g, lx, ly, lz, ax, az, m) {
  fillRegion(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), m.iron, MAT_IRON);
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.iron, MAT_IRON);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, m.lamp, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.brass, MAT_BRASS);
}

function stampEaveCorbel(stamp, uCenter, plateY, maxProj, m) {
  stamp(uCenter - 1, plateY - 11, 1, uCenter + 1, plateY - 8, 2, m.timber, MAT_TIMBER);
  stamp(uCenter - 1, plateY - 7, 1, uCenter + 1, plateY - 4, Math.min(maxProj, 4), m.larch, MAT_TIMBER);
  stamp(uCenter - 1, plateY - 3, 1, uCenter + 1, plateY - 1, maxProj, m.larch, MAT_TIMBER);
}

function stampDoublePitchSlateRoof(g, { x0, x1, z0, z1, plate, rise, kick = 4, over = 7, m }) {
  const cz = (z0 + z1) * 0.5;
  function roofY(z) {
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const linear = Math.max(0, 1 - v);
    const upper = linear > 0.45 ? 0.45 * 0.72 + (linear - 0.45) * 1.23 : linear * 0.72;
    return plate + 2 + Math.round(rise * upper + kick * Math.pow(v, 4));
  }

  for (let z = z0; z <= z1; z += 1) {
    const h = roofY(z);
    fillRegion(g, x0, plate, z, x0 + 4, h - 1, z, m.wallZY, MAT_ASHLAR);
    fillRegion(g, x1 - 4, plate, z, x1, h - 1, z, m.wallZY, MAT_ASHLAR);
  }

  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    const distFromEdge = Math.min(z - (z0 - over), (z1 + over) - z);
    const isSnowEave = distFromEdge <= 3;
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      for (let y = low; y <= h; y += 1) {
        const isEdge = x <= x0 - over + 2 || x >= x1 + over - 2 || z <= z0 - over + 1 || z >= z1 + over - 1;
        if (y === h && isSnowEave) {
          g.set(x, y, z, m.snow(x, y, z), MAT_SNOW);
        } else {
          g.set(x, y, z, isEdge ? m.roofAlt(x, y, z) : m.roof(x, y, z), MAT_TILE);
        }
      }
    }
  }

  const ridgeTop = roofY(cz);
  fillRegion(g, x0 - over, ridgeTop, Math.round(cz) - 1, x1 + over, ridgeTop + 2, Math.round(cz) + 1, m.snow, MAT_SNOW);
  for (const zGutter of [z0 - over, z1 + over]) {
    const gy = roofY(zGutter);
    fillRegion(g, x0 - over, gy - 1, zGutter, x1 + over, gy + 1, zGutter, m.iron, MAT_IRON);
  }

  for (let z = z0 - 2; z <= z1 + 2; z += 1) {
    const h = roofY(z) + 1;
    fillRegion(g, x0 - 2, h, z, x0 + 1, h + 1, z, m.quoin, MAT_ASHLAR);
    fillRegion(g, x1 - 1, h, z, x1 + 2, h + 1, z, m.quoin, MAT_ASHLAR);
    if ((z & 3) === 0) {
      fillRegion(g, x0 - 2, h + 2, z, x0 + 1, h + 2, z, m.snow, MAT_SNOW);
      fillRegion(g, x1 - 1, h + 2, z, x1 + 2, h + 2, z, m.snow, MAT_SNOW);
    }
  }
}

// Glazed hayloft dormer (0 occlusion: mullions at zFace, recessed glass at zFace - dirZ * 2.8!)
function stampHayloftDormer(g, cx, plate, zWall, dirZ, m, panes, isFar = false) {
  const zBack = dirZ > 0 ? zWall - 16 : zWall + 5;
  const zFront = dirZ > 0 ? zWall - 4 : zWall + 16;
  const zFace = dirZ > 0 ? zFront : zBack;
  const zOut = zFace + dirZ * 2;
  const zGlass = zFace - dirZ * 2.8;

  fillRegion(g, cx - 8, plate + 5, zBack, cx + 8, plate + 21, zFront, m.wallXY, MAT_ASHLAR);
  clearRegion(g, cx - 5, plate + 8, zBack - 2, cx + 5, plate + 18, zFront + 2);

  if (!isFar) {
    fillRegion(g, cx, plate + 8, zFace, cx, plate + 18, zFace, m.larch, MAT_TIMBER);
    fillRegion(g, cx - 5, plate + 13, zFace, cx + 5, plate + 13, zFace, m.larch, MAT_TIMBER);
  }
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = plate + 21 + Math.max(0, 7 - Math.abs(dx));
    fillRegion(g, cx + dx, ry - 1, Math.min(zBack, zOut), cx + dx, ry, Math.max(zBack, zOut), m.roof, MAT_TILE);
    if (Math.abs(dx) <= 4) {
      fillRegion(g, cx + dx, ry + 1, Math.min(zBack, zOut), cx + dx, ry + 1, Math.max(zBack, zOut), m.snow, MAT_SNOW);
    }
  }
  fillRegion(g, cx - 6, plate + 7, Math.min(zFace, zOut), cx + 6, plate + 7, Math.max(zFace, zOut), m.trim, MAT_ASHLAR);

  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 13,
      gz: zGlass + 0.5,
      rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
      size: [r4(8 * VS), r4(8 * VS)],
      tint: 0xf4dca8,
    });
  }
}

// Solid-pier-backed stable banner (`rod -> brass collars` order, 0 droppedBlocked, 0 floating!)
function stampStableBannerZ(g, bx, topY, zWall, dirZ, m, clothRaw, phase, tint) {
  const zBar = zWall + dirZ * 5;
  const zLo = Math.min(zWall, zBar);
  const zHi = Math.max(zWall, zBar);
  fillRegion(g, bx - 1, topY, zLo, bx + 1, topY + 2, zHi, m.iron, MAT_IRON);
  fillRegion(g, bx - 4, topY, zBar, bx + 4, topY + 1, zBar, m.ironSteel, MAT_FORGED);
  for (const cx of [bx - 3, bx, bx + 3]) {
    fillRegion(g, cx, topY, zBar, cx, topY + 1, zBar, m.brass, MAT_BRASS);
  }
  const hVox = 20;
  clothRaw.push({
    gx: bx + 0.5,
    gy: topY - hVox * 0.5 + 0.5,
    gz: zBar + dirZ * 0.6 + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4(8 * VS), r4(hVox * VS)],
    tint,
    pin: 'top',
    amplitude: 0.055,
    phase,
  });
}

function stampStableBannerX(g, xWall, dirX, topY, bz, m, clothRaw, phase, tint) {
  const xBar = xWall + dirX * 5;
  const xLo = Math.min(xWall, xBar);
  const xHi = Math.max(xWall, xBar);
  fillRegion(g, xLo, topY, bz - 1, xHi, topY + 2, bz + 1, m.iron, MAT_IRON);
  fillRegion(g, xBar, topY, bz - 4, xBar, topY + 1, bz + 4, m.ironSteel, MAT_FORGED);
  for (const cz of [bz - 3, bz, bz + 3]) {
    fillRegion(g, xBar, topY, cz, xBar, topY + 1, cz, m.brass, MAT_BRASS);
  }
  const hVox = 20;
  clothRaw.push({
    gx: xBar + dirX * 0.6 + 0.5,
    gy: topY - hVox * 0.5 + 0.5,
    gz: bz + 0.5,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [r4(8 * VS), r4(hVox * VS)],
    tint,
    pin: 'top',
    amplitude: 0.055,
    phase,
  });
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const g = grid(188, 160, 148, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 20
  const b = PLAN_B; // 164
  const c = PLAN_C; // 22
  const d = PLAN_D; // 122
  const mid = PLAN_MID; // 92
  const floor2 = FLOOR2; // 62
  const plate = PLATE; // 104

  const panes = [];
  const clothRaw = [];

  // 1. Solid grounded northern granite plinth (y = 0..GRADE -> minY = -0.875m)
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE, d + 4, m.plinth, MAT_STONE);
  fillRegion(g, mid - 30, 0, d + 4, mid + 30, GRADE - 1, d + 14, m.plinth, MAT_STONE);
  fillRegion(g, mid - 28, GRADE, d + 4, mid + 28, GRADE, d + 13, m.floor1, MAT_ASHLAR);
  fillRegion(g, mid - 14, 0, c - 10, mid + 14, GRADE, c - 4, m.plinth, MAT_STONE);
  fillRegion(g, b + 4, 0, 56, b + 14, GRADE, 88, m.plinth, MAT_STONE);

  // 2. Main thick stone masonry shell (5-cell insulated Frostgate stable walls)
  fillRegion(g, a, GRADE + 1, c, b, plate, c + 4, m.wallXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE + 1, d - 4, b, plate, d, m.wallXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE + 1, c, a + 4, plate, d, m.wallZY, MAT_ASHLAR);
  fillRegion(g, b - 4, GRADE + 1, c, b, plate, d, m.wallZY, MAT_ASHLAR);

  fillRegion(g, a + 5, GRADE, c + 5, b - 5, GRADE, d - 5, m.floor1, MAT_ASHLAR);
  fillRegion(g, a + 5, floor2 - 2, c + 5, b - 5, floor2, d - 5, m.floor2, MAT_TIMBER);

  // Heavy exposed larch cross-beams + recessed 1F east timber horse stalls with iron bars & hay mangers
  if (!isFar) {
    for (const bx of [46, 68, 116, 138]) {
      fillRegion(g, bx - 1, floor2 - 5, c + 5, bx + 1, floor2 - 3, d - 5, m.timber, MAT_TIMBER);
    }
    for (const sx of [118, 138]) {
      fillRegion(g, sx, GRADE + 1, c + 5, sx + 1, floor2 - 3, c + 7, m.timber, MAT_TIMBER);
      fillRegion(g, sx, GRADE + 1, c + 5, sx + 1, GRADE + 18, c + 28, m.larch, MAT_TIMBER);
      fillRegion(g, sx, GRADE + 19, c + 5, sx + 1, GRADE + 20, c + 28, m.timber, MAT_TIMBER);
      for (let gz = c + 10; gz <= c + 26; gz += 4) {
        fillRegion(g, sx, GRADE + 21, gz, sx, GRADE + 28, gz, m.iron, MAT_IRON);
      }
      fillRegion(g, sx, GRADE + 28, c + 6, sx + 1, GRADE + 29, c + 28, m.timber, MAT_TIMBER);
    }
    // East-side hay mangers heaped with golden thatch hay
    for (const [mx0, mx1] of [[121, 136], [141, 156]]) {
      fillRegion(g, mx0, GRADE + 1, c + 6, mx1, GRADE + 10, c + 12, m.plank, MAT_TIMBER);
      fillRegion(g, mx0 + 1, GRADE + 11, c + 7, mx1 - 1, GRADE + 13, c + 11, m.hay, MAT_THATCH);
    }
  }

  // 3. Solid-Cribbed Even-Aligned 1F -> 2F Timber Staircase (offset 2 vox inside west wall for window air clearance!)
  const stairX0 = a + 7; // 27 (leaves x=25..26 open air behind west 1F windows!)
  const stairX1 = a + 22; // 42 (16 vox wide)
  const stairStartZ = 34;
  const stepRise = 2;
  const stepRun = 3;
  const stairEndZ = stairStartZ + TREADS * stepRun - 1; // 105

  clearRegion(g, stairX0, floor2 - 2, stairStartZ, stairX1, plate - 1, stairEndZ);
  clearRegion(g, stairX0, GRADE + 1, c + 5, stairX1 + 10, floor2 - 3, stairStartZ - 1);
  clearRegion(g, stairX0, floor2 + 1, stairEndZ + 1, stairX1 + 10, plate - 1, d - 5);

  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + (i + 1) * stepRise;
    const sz0 = stairStartZ + i * stepRun;
    const sz1 = sz0 + stepRun - 1;
    fillRegion(g, stairX0, GRADE + 1, sz0, stairX1, ty - 1, sz1, m.socle, MAT_ASHLAR);
    fillRegion(g, stairX0, ty, sz0, stairX1, ty, sz1, m.plank, MAT_TIMBER);
    fillRegion(g, stairX0, ty, sz0, stairX1, ty, sz0, m.timber, MAT_TIMBER);
    clearRegion(g, stairX0, ty + 1, sz0, stairX1, Math.min(plate - 1, ty + 44), sz1);
  }
  // 2F stairwell timber balustrade outside tread width
  fillRegion(g, stairX1 + 1, floor2 + 1, stairStartZ - 1, stairX1 + 1, floor2 + 2, stairEndZ, m.timber, MAT_TIMBER);
  fillRegion(g, stairX1 + 1, floor2 + 9, stairStartZ - 1, stairX1 + 1, floor2 + 10, stairEndZ, m.timber, MAT_TIMBER);
  for (let z = stairStartZ; z <= stairEndZ; z += 8) {
    fillRegion(g, stairX1 + 1, floor2 + 3, z, stairX1 + 1, floor2 + 8, z + 1, m.larch, MAT_TIMBER);
  }

  // 4. Continuous perimeter stone socle ledge, belt stringcourses & timber wall framing
  const frontF = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearF = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftF = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightF = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [fn, u0, u1] of [
    [frontF, a, b],
    [rearF, a, b],
    [leftF, c, d],
    [rightF, c, d],
  ]) {
    fn(u0, GRADE + 1, 1, u1, GRADE + 8, 2, m.socle, MAT_ASHLAR);
    fn(u0, GRADE + 9, 1, u1, GRADE + 10, 3, m.trim, MAT_ASHLAR);
    fn(u0, floor2 - 2, 1, u1, floor2, 3, m.trim, MAT_ASHLAR);
    fn(u0, floor2 + 1, 1, u1, floor2 + 2, 2, m.quoin, MAT_ASHLAR);
    fn(u0, plate - 4, 1, u1, plate - 2, 2, m.timber, MAT_TIMBER);
    for (let u = u0 + 8; u <= u1 - 8; u += 14) {
      stampEaveCorbel(fn, u, plate, 5, m);
    }
    for (let u = u0 + 12; u <= u1 - 12; u += 24) {
      fn(u - 1, floor2 + 3, 1, u + 1, plate - 5, 2, m.larch, MAT_TIMBER);
    }
  }

  // 5. Stepped corner & bay stone buttresses on ALL 4 facades
  for (const bx of [a + 2, 62, 122, b - 2]) {
    stampSteppedButtressZ(g, bx, d, 1, plate, m);
  }
  for (const bx of [a + 2, 52, 76, 108, 132, b - 2]) {
    stampSteppedButtressZ(g, bx, c, -1, plate, m);
  }
  for (const bz of [c + 2, 47, 72, 97, d - 2]) {
    stampSteppedButtressX(g, a, bz, -1, plate, m);
    stampSteppedButtressX(g, b, bz, 1, plate, m);
  }

  // 6. FRONT FACADE (+z): Frostmane Double-Leaf Stable Arch Portal (2.75m x 3.50m)
  const portalHalfW = 22;
  const portalSpring = GRADE + 38;
  const portalTop = GRADE + 56;
  clearRegion(g, mid - portalHalfW, GRADE + 1, d - 6, mid + portalHalfW, portalSpring, d + 6);
  for (let dx = -portalHalfW; dx <= portalHalfW; dx += 1) {
    const arcY = portalSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / portalHalfW) ** 2)));
    clearRegion(g, mid + dx, portalSpring, d - 6, mid + dx, Math.min(portalTop, arcY), d + 6);
  }
  steppedPier(frontF, { center: mid - portalHalfW - 3, base: GRADE + 1, spring: portalSpring, half: 3, stone: m.quoin, trim: m.trim });
  steppedPier(frontF, { center: mid + portalHalfW + 3, base: GRADE + 1, spring: portalSpring, half: 3, stone: m.quoin, trim: m.trim });
  archRing(frontF, { center: mid, spring: portalSpring - 4, radius: 21, thickness: 4, depth: 5, stone: m.quoin, joint: m.socle, key: m.brass });

  for (const s of [-1, 1]) {
    const dx0 = s < 0 ? mid - portalHalfW - 1 : mid + portalHalfW;
    const dx1 = s < 0 ? mid - portalHalfW : mid + portalHalfW + 1;
    fillRegion(g, dx0, GRADE + 2, d + 2, dx1, portalSpring - 3, d + 13, m.larch, MAT_TIMBER);
    if (!isFar) {
      for (const hy of [GRADE + 10, GRADE + 22, GRADE + 32]) {
        fillRegion(g, dx0, hy, d + 2, dx1, hy + 1, d + 13, m.iron, MAT_IRON);
      }
    }
    stampIronLantern(g, mid + s * (portalHalfW + 8), GRADE + 36, d + 5, mid + s * (portalHalfW + 8), d + 1, m);
  }

  // Front 2F Hayloft Loading Hatch + Cantilevered Larch Pulley Hoist Beam (kinetic hook mounts at tip!)
  carveStableWindowZ(g, {
    wx: mid, wy: floor2 + 10, zWall: d, dirZ: 1, halfW: 11, height: 22,
    withShutters: true, hoodProj: 5, isFar, m, panes, tint: 0xf4dca8,
  });
  fillRegion(g, mid - 2, plate - 6, d - 4, mid + 2, plate - 2, d + 14, m.timber, MAT_TIMBER);
  fillRegion(g, mid - 1, plate - 12, d + 1, mid + 1, plate - 7, d + 6, m.larch, MAT_TIMBER);

  // Front flanking bays (1F & 2F recessed mullioned windows)
  for (const wx of [41, 143]) {
    carveStableWindowZ(g, {
      wx, wy: GRADE + 16, zWall: d, dirZ: 1, halfW: 7, height: 20,
      withGrille: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowZ(g, {
      wx, wy: floor2 + 12, zWall: d, dirZ: 1, halfW: 6, height: 18,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
    if (!isFar) {
      fillRegion(g, wx - 1, GRADE + 11, d + 3, wx + 1, GRADE + 13, d + 4, m.iron, MAT_IRON);
      fillRegion(g, wx, GRADE + 12, d + 4, wx, GRADE + 12, d + 4, m.brass, MAT_BRASS);
    }
  }

  // 7. LEFT (-x) & RIGHT (+x) FLANK FACADES
  for (const wz of [35, 60, 85, 109]) {
    carveStableWindowX(g, {
      xWall: a, wy: GRADE + 18, wz, dirX: -1, halfD: 6, height: 18,
      withGrille: true, hoodProj: 4, isFar, m, panes, warmGlow: false,
    });
    carveStableWindowX(g, {
      xWall: a, wy: floor2 + 12, wz, dirX: -1, halfD: 6, height: 17,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowX(g, {
      xWall: b, wy: GRADE + 18, wz, dirX: 1, halfD: 6, height: 18,
      withGrille: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowX(g, {
      xWall: b, wy: floor2 + 12, wz, dirX: 1, halfD: 6, height: 17,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
  }

  // Left flank tack/saddle drying rack
  fillRegion(g, a - 8, GRADE + 1, 66, a - 2, GRADE + 16, 68, m.timber, MAT_TIMBER);
  fillRegion(g, a - 8, GRADE + 1, 78, a - 2, GRADE + 16, 80, m.timber, MAT_TIMBER);
  fillRegion(g, a - 7, GRADE + 13, 66, a - 5, GRADE + 15, 80, m.larch, MAT_TIMBER);

  // Right flank 100% DRY closed-shell heated stone watering trough + cast-brass thermal spout (0 water voxels!)
  fillRegion(g, b + 2, GRADE + 1, 62, b + 12, GRADE + 10, 82, m.quoin, MAT_ASHLAR);
  clearRegion(g, b + 4, GRADE + 4, 64, b + 10, GRADE + 10, 80);
  fillRegion(g, b + 4, GRADE + 3, 64, b + 10, GRADE + 3, 80, m.socle, MAT_ASHLAR);
  fillRegion(g, b + 1, GRADE + 10, 70, b + 5, GRADE + 12, 74, m.iron, MAT_IRON);
  fillRegion(g, b + 3, GRADE + 11, 71, b + 6, GRADE + 12, 73, m.brass, MAT_BRASS);

  // Solid-pier-backed Frostgate Stable Banners (`rod -> brass collars`, 4/4 kept, 0 floating!)
  stampStableBannerZ(g, 62, floor2 + 34, d + 2, 1, m, clothRaw, 0.2, 0x2a5678);
  stampStableBannerZ(g, 122, floor2 + 34, d + 2, 1, m, clothRaw, 1.4, 0x8f2d2d);
  stampStableBannerX(g, a - 2, -1, floor2 + 34, 72, m, clothRaw, 2.5, 0x325e80);
  stampStableBannerX(g, b + 2, 1, floor2 + 34, 72, m, clothRaw, 3.6, 0x8f2d2d);

  // 8. REAR FACADE (-z): Geothermal Warm-Wall Hearth & Radiant Ducts
  for (const wx of [37, 64, 120, 147]) {
    carveStableWindowZ(g, {
      wx, wy: GRADE + 20, zWall: c, dirZ: -1, halfW: 6, height: 17,
      withGrille: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowZ(g, {
      wx, wy: floor2 + 12, zWall: c, dirZ: -1, halfW: 6, height: 17,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
  }

  fillRegion(g, 30, GRADE + 12, c - 3, 154, GRADE + 15, c - 1, m.hearthBrick, MAT_ASHLAR);
  fillRegion(g, 30, floor2 + 3, c - 3, 154, floor2 + 6, c - 1, m.hearthBrick, MAT_ASHLAR);

  // 9. Steep Double-Pitched Frostgate Slate Roof & 4 Glazed Hayloft Dormers
  stampDoublePitchSlateRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 42,
    kick: 4,
    over: 7,
    m,
  });

  for (const dx of [50, 134]) {
    stampHayloftDormer(g, dx, plate, d, 1, m, panes, isFar);
    stampHayloftDormer(g, dx, plate, c, -1, m, panes, isFar);
  }

  carveStableWindowX(g, {
    xWall: a, wy: plate + 10, wz: 72, dirX: -1, halfD: 5, height: 14,
    withGrille: true, hoodProj: 3, isFar, m, panes, warmGlow: false,
  });
  carveStableWindowX(g, {
    xWall: b, wy: plate + 10, wz: 72, dirX: 1, halfD: 5, height: 14,
    withGrille: true, hoodProj: 3, isFar, m, panes, warmGlow: false,
  });

  // 10. THROUGH-FLUE WARM-WALL CHIMNEY (stamped AFTER roof so flue stays 100% open!)
  const chX0 = mid - 12;
  const chX1 = mid + 12;
  const chZ0 = c - 9;
  const chZ1 = c + 8;
  fillRegion(g, chX0, 0, chZ0, chX1, floor2 + 4, chZ1, m.hearthBrick, MAT_ASHLAR);
  fillRegion(g, chX0 - 1, GRADE + 10, chZ0 - 1, chX1 + 1, GRADE + 12, chZ0, m.trim, MAT_ASHLAR);
  fillRegion(g, chX0 - 1, floor2 - 1, chZ0 - 1, chX1 + 1, floor2 + 1, chZ0, m.trim, MAT_ASHLAR);
  fillRegion(g, mid - 9, floor2 + 5, chZ0 + 2, mid + 9, 152, chZ1 - 2, m.quoin, MAT_ASHLAR);
  fillRegion(g, mid - 11, 149, chZ0, mid + 11, 152, chZ1, m.trim, MAT_ASHLAR);
  fillRegion(g, mid - 11, 153, chZ0, mid + 11, 153, chZ0 + 1, m.snow, MAT_SNOW);
  for (const sx of [mid - 9, mid + 7]) {
    for (const sz of [chZ0 + 2, chZ1 - 4]) {
      fillRegion(g, sx, 152, sz, sx + 2, 156, sz + 2, m.quoin, MAT_ASHLAR);
    }
  }
  fillRegion(g, mid - 10, 157, chZ0 + 1, mid + 10, 158, chZ1 - 1, m.iron, MAT_IRON);

  clearRegion(g, mid - 7, GRADE + 3, chZ0 + 5, mid + 7, GRADE + 20, chZ1 + 1);
  fillRegion(g, mid - 7, GRADE + 3, chZ0 + 4, mid + 7, GRADE + 20, chZ0 + 5, m.soot, MAT_STONE);
  fillRegion(g, mid - 6, GRADE + 2, chZ0 + 6, mid + 6, GRADE + 4, chZ1 - 2, m.ember, MAT_LAMP);
  if (!isFar) {
    for (let gx = mid - 5; gx <= mid + 5; gx += 2) {
      fillRegion(g, gx, GRADE + 4, chZ1 - 1, gx, GRADE + 6, chZ1, m.iron, MAT_IRON);
    }
  }

  clearRegion(g, mid - 3, GRADE + 18, chZ0 + 6, mid + 3, 156, chZ1 - 6);
  fillRegion(g, mid - 4, 152, chZ0 + 5, mid + 4, 152, chZ0 + 5, m.soot, MAT_STONE);
  fillRegion(g, mid - 4, 152, chZ1 - 5, mid + 4, 152, chZ1 - 5, m.soot, MAT_STONE);

  // 11. 2F Hayloft Golden Straw Stacks tucked in east corners
  if (!isFar) {
    fillRegion(g, b - 18, floor2 + 1, c + 6, b - 6, floor2 + 10, c + 16, m.hay, MAT_THATCH);
    fillRegion(g, b - 16, floor2 + 11, c + 7, b - 7, floor2 + 16, c + 14, m.hayAlt, MAT_THATCH);
    fillRegion(g, b - 18, floor2 + 1, d - 18, b - 6, floor2 + 10, d - 6, m.hay, MAT_THATCH);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const upperMeters = r4((floor2 - GRADE) * VS);
  const ceil1 = r4((floor2 - 3 - GRADE) * VS);
  const ceil2 = r4((plate - floor2) * VS);

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 5);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 5);
  const roomX = r4((rx0 + rx1) * 0.5);
  const roomZ = r4((rz0 + rz1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rx1 - rx0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rz1 - rz0) * 0.5));

  const stairRect = Object.freeze({
    x: r4((((stairX0 + stairX1) * 0.5) - occ.cx) * VS),
    z: r4((((stairStartZ + stairEndZ) * 0.5) - occ.cz) * VS),
    hx: r4(((stairX1 - stairX0) * 0.5) * VS),
    hz: r4(((stairEndZ - stairStartZ) * 0.5) * VS),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: r4(portalHalfW * VS),
    hz: r4(3 * VS),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'frostmane_central_stable_aisle_1f',
        kind: 'heated_stable_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'timber_hayloft_and_hoist_deck_2f',
        kind: 'hayloft_upper_deck',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.6, ceil2),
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
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const pulleyWorldPos = Object.freeze([lx(mid + 0.5), ly(plate - 6), lz(d + 12.5)]);
  const vaneWorldPos = Object.freeze([lx(mid + 0.5), ly(plate + 47), lz(72.5)]);
  const lanternWorldPos = Object.freeze([lx(mid + 0.5), ly(portalTop - 2), lz(d + 2.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: PULLEY_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: pulleyWorldPos,
      amplitude: 0.16,
      speed: 0.9,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.45,
    }),
    Object.freeze({
      node: LANTERN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: lanternWorldPos,
      amplitude: 0.14,
      speed: 1.25,
    }),
  ]);

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    fluidContainers,
    fluidSources,
    stairwell: Object.freeze({
      x0: stairX0,
      x1: stairX1,
      z0: stairStartZ,
      z1: stairEndZ,
      treads: TREADS,
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: a + 24, z: d - 22, tag: 'west_frostmane_stall_bay', reservedOnly: true }),
      Object.freeze({ floor: 0, x: b - 24, z: d - 22, tag: 'east_frostmane_stall_bay', reservedOnly: true }),
      Object.freeze({ floor: 0, x: mid, z: c + 16, tag: 'warm_wall_hearth_grooming_zone', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: d - 18, tag: 'hayloft_hoist_receiving_zone', reservedOnly: true }),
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

  const kineticChildren = buildStablesKineticSubmeshes(m, pulleyWorldPos, vaneWorldPos, lanternWorldPos, finishOpts);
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

const PRIMARY_STABLES_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_east_watering_trough',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 5.55, y: 0, z: 0 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.9375, y: 0.625, z: 0 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.65, y: 0, z: 0 }), yaw: 1.5708 }),
  }),
  Object.freeze({
    id: 'sock_hayloft_hoist_control',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: H1_M, z: 2.35 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: H1_M + 1.1, z: 2.85 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: H1_M, z: 2.15 }), yaw: 3.1416 }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6563 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7563 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6563 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0959, y: 0, z: 0.1641 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0959, y: 0, z: -0.5859 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0959, y: 0, z: 0.1641 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0959, y: 0, z: -0.0031 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0959, y: 0, z: -0.7031 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0959, y: 0, z: -0.0031 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_STABLES_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'garrison_stables',
  storageProfile: Object.freeze({ kind: 'saddlery_and_feed_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'water_east_watering_trough', kind: 'water', socket: 'sock_east_watering_trough', at: Object.freeze([4.9375, 0.625, 0]) }),
    Object.freeze({ id: 'control_hayloft_hoist', kind: 'control', socket: 'sock_hayloft_hoist_control', node: PULLEY_NODE, at: Object.freeze([0, H1_M + 1.1, 2.85]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.7563]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.0959, 0, -0.5859]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0959, 0, -0.7031]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: PULLEY_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 5.25, 3.8125]), amplitude: 0.16, speed: 0.9 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 8.5625, 0]), speed: 0.45 }),
  Object.freeze({ node: LANTERN_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 3.375, 3.25]), amplitude: 0.14, speed: 1.25 }),
]);

const _S2W6_FLOORS = Object.freeze([0, H1_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.2376,10.7375,8.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2211,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9038,"z":0,"hx":2.0625,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1025,"z":0,"hx":1.8638,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8725,0,0],[1.1706,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9038,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1025,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2211,"z":0,"hx":1.7452,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7851,"z":0,"hx":2.1812,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3485,0,0],[0.6945,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2211,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7851,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(resolved, ctx);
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
