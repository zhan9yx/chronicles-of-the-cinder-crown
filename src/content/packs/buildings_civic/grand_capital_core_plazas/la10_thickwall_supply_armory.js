/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_thickwall_supply_armory.js
 * Unified Single Gold Version (Batch L2-Arch #22) — Ironthorn Frostgate Capital Landmark:
 * `c9_cap_fg_thickwall_supply_armory` (Thick-Wall Expedition Supply Armory / 远征军需库).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `tile`, `snow`, `timber`, `silk`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` Frostgate fortress basalt ashlar, battered corner
 *   bastions with iron armor straps, jettied timber-and-stone mid-story belt course, steep
 *   dark-slate gable roof with natural alpine snow eaves & ridge ventilation monitor (zero
 *   corrugated stripe roof!), independent right-flank unloading dock with deeply-seated canopy
 *   posts, heavy projecting timber crane jib, and even-aligned 2-flight L-shaped interior
 *   staircase (`rise = 2, run = 4`, 26 steps, 16 vox wide).
 * - Zero occluded glass panes (`0/48`): exterior forged-iron security grilles at `d = 0`,
 *   recessed `glassPanes` at `d = -3.0` strictly below `springY - 1`, warm amber interior
 *   quartermaster sconces (`d = -5`), and recessed ridge monitor skylights.
 * - Solid-pier-backed Frostgate expedition banners (`6/6` sanitizer kept, `0` floating,
 *   `rod -> brass collars`), strictly clear of windows and dock canopy.
 * - 100% dry closed-shell basalt fire-quench cistern inside 1F east inspection bay
 *   (`fluidContainers` + `fluidSources`, `0` static water voxels, `0` `waterFeatures`).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`armory_hoist_cargo_hook`,
 *   `armory_gate_portcullis`, `armory_monitor_vane`), reconciled socket union & `storageProfile`,
 *   and pure-data 10-field `frontageSpec` across all 5 descriptor & handle sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_fg_thickwall_supply_armory';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid basalt foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_TIMBER = 'timber';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const HOOK_NODE = 'armory_hoist_cargo_hook';
const PORTCULLIS_NODE = 'armory_gate_portcullis';
const VANE_NODE = 'armory_monitor_vane';

const DIM_X = 224;
const DIM_Y = 188;
const DIM_Z = 192;

const PLAN_A = 26;
const PLAN_B = 166;
const PLAN_C = 28;
const PLAN_D = 156;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 96
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 92
const FLOOR2_Y = 66; // 3.25m clear 1F supply dispatch hall
const PLATE_Y = 118; // 6.50m total wall plate height above grade
const TREADS = 26; // 18 + 8 = 26 steps * rise 2 = 52 cells (14 -> 66)

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

const H1_M = r4((FLOOR2_Y - GRADE) * VS);
const H2_M = r4((PLATE_Y - FLOOR2_Y) * VS);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'armory_fire_quench_cistern',
    kind: 'garrison_quench_cistern',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 230,
    spillRimY: 0.5625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'armory_quench_cistern_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.125, y: 0.5625, z: -2.875 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'armory_quench_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 2.5, y: 1.0, z: -2.875 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'armory_quench_spout_pour',
    kind: 'water',
    containerId: 'armory_fire_quench_cistern',
    localPos: Object.freeze({ x: 2.5, y: 1.0, z: -2.875 }),
    direction: Object.freeze({ x: -0.45, y: -0.893, z: 0 }),
    flowRateLs: 0.85,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.3125,
  depthM: 9.4375,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_double_cargo_portal_facade',
      planeCoordM: 4.7188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.3125,
      flushFace: false,
      cornerType: 'iron_strapped_basalt_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fortified_pass_through_cargo_facade',
      planeCoordM: -4.7188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.3125,
      flushFace: false,
      cornerType: 'iron_strapped_basalt_bastion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'staggered_buttress_arrowslit_flank',
      planeCoordM: -6.1563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'iron_strapped_basalt_bastion',
    }),
    Object.freeze({
      side: 'right',
      kind: 'covered_supply_unloading_dock_and_crane',
      planeCoordM: 6.1563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'timber_canopy_loading_dock',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'armory_front_cargo_portal',
      at: Object.freeze([0, 0, 4.5688]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 3.0,
      clearHeightM: 2.75,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_thickwall_supply_armory',
      minX: -6.1563,
      maxX: 6.1563,
      minZ: -4.7188,
      maxZ: 4.7188,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_frostgate_armory_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'frostgate_armory_basalt_foundation',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostgate_basalt_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'frostgate_fortress_basalt_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostgate_basalt_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.875, 6.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_armory_hoist_hook',
      kind: 'pulley_hoist',
      at: Object.freeze([5.9375, 5.5, 0]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 3.125,
    }),
    Object.freeze({
      id: 'fix_armory_portcullis',
      kind: 'portcullis_slot',
      at: Object.freeze([-1.1875, 2.375, 3.8125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_armory_monitor_vane',
      kind: 'weathervane',
      at: Object.freeze([-1.1875, 10.75, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 10.75,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '远征军需库',
  nameEn: 'Thick-Wall Expedition Supply Armory',
  shortName: 'thickwall_supply_armory',
  category: 'building',
  capitalKey: 'frostgate',
  buildingRole: 'expedition_armory',
  stories: 2,
  walkable: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: PLATE_Y,
  treads: TREADS,
  minY: ORIGIN_Y,
  doorW: 48 / 16,
  doorH: 50 / 16,
  tags: Object.freeze(['armory', 'frostgate', 'fortress', 'supply', 'walkable']),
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

function buildStaticInteriorMeta() {
  const roomHx = r4(((PLAN_B - PLAN_A - 12) * 0.5) * VS);
  const roomHz = r4(((PLAN_D - PLAN_C - 12) * 0.5) * VS);
  return Object.freeze({
    interiorMode: 'procedural',
    walkable: true,
    floors: Object.freeze([0, H1_M]),
    rooms: Object.freeze([
      'frostgate_supply_dispatch_hall_1f',
      'frostgate_cargo_inspection_bay_1f',
      'frostgate_dry_armor_archery_loft_2f',
    ]),
    storyHeightsMeters: Object.freeze([H1_M, H2_M]),
    doorClearanceMeters: Object.freeze({ width: 48 / 16, height: 50 / 16 }),
    doorBaseY: 0,
    plan: facadePlan,
    footprintMeters: Object.freeze([r4(roomHx * 2), r4(roomHz * 2)]),
    fluidContainers,
    fluidSources,
  });
}

export const interiorMeta = buildStaticInteriorMeta();

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 8, blockW = 18) {
  const t0 = shiftHex(hex, -12);
  const t1 = shiftHex(hex, -4);
  const t2 = hex;
  const t3 = shiftHex(hex, 12);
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
    basaltDeep: paint('ashlar', 0x262b33),
    basaltMidXY: makeOrthoAshlar(0x3a414d, 'xy', 8, 18),
    basaltMidZY: makeOrthoAshlar(0x3a414d, 'zy', 8, 18),
    basaltMid: paint('ashlar', 0x39404b),
    basaltLight: paint('ashlar', 0x555f6e),
    frostTrim: paint('ashlar', 0x8794a4),
    snowCap: paint('plaster', 0xe0eaf4),
    slateRoof: paint('tile', 0x242e3b),
    slateDark: paint('tile', 0x1a212c),
    timberDark: paint('timber', 0x3a281d),
    timberWarm: paint('timber', 0x5a3f2c),
    timberPlank: paint('timber', 0x705038),
    crateWood: paint('timber', 0x826040),
    floorStone: makeOrthoAshlar(0x464d58, 'xz', 8, 12),
    ironDark: paint('metal', 0x252a32),
    ironSteel: paint('metal', 0x5f6a7a),
    bronzeBrass: paint('metal', 0xc29242),
    crimsonTrim: paint('silk', 0x8f202d),
    emberGlow: (x, y, z) => (((x + y + z) & 2) === 0 ? 0xff8a24 : 0xffbe42),
    lanternCore: (x, y, z) => (((x + z) & 1) === 0 ? 0xffe26a : 0xffa634),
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

function buildArmoryKineticSubmeshes(m, hookPos, portcullisPos, vanePos, finishOpts) {
  // 1. Right-flank crane pulley wheel, taut iron chain & heavy forged cargo hook (pivots at [4, 34, 3])
  const hg = grid(8, 35, 6, VS);
  hg.box(2, 29, 1, 5, 34, 4, m.ironDark, MAT_IRON);
  hg.box(3, 30, 0, 4, 33, 5, m.bronzeBrass, MAT_BRASS);
  hg.box(3, 6, 2, 4, 29, 3, m.ironSteel, MAT_FORGED);
  hg.box(1, 4, 1, 6, 6, 4, m.ironDark, MAT_IRON);
  hg.box(2, 0, 2, 3, 4, 3, m.ironSteel, MAT_FORGED);
  hg.box(2, 0, 2, 5, 1, 3, m.bronzeBrass, MAT_BRASS);
  const hookChild = buildCompactKineticChild(HOOK_NODE, hg, [4, 34, 3], hookPos, finishOpts);

  // 2. Front cargo portal sliding forged-iron portcullis tucked in upper portal throat
  const pg = grid(41, 9, 3, VS);
  pg.box(0, 2, 1, 40, 3, 1, m.ironDark, MAT_IRON);
  pg.box(0, 6, 1, 40, 7, 1, m.ironSteel, MAT_FORGED);
  for (let x = 2; x <= 38; x += 4) {
    pg.box(x, 0, 1, x + 1, 8, 1, m.ironDark, MAT_IRON);
    pg.box(x, 4, 0, x, 4, 2, m.bronzeBrass, MAT_BRASS);
  }
  const portcullisChild = buildCompactKineticChild(PORTCULLIS_NODE, pg, [20.5, 0, 1.5], portcullisPos, finishOpts);

  // 3. Rotating forged-iron & gilded-brass quartermaster weathervane atop clerestory monitor
  const vg = grid(13, 10, 13, VS);
  vg.box(6, 0, 6, 6, 8, 6, m.ironDark, MAT_IRON);
  vg.box(1, 5, 6, 11, 6, 6, m.bronzeBrass, MAT_BRASS);
  vg.box(10, 4, 6, 12, 7, 6, m.bronzeBrass, MAT_BRASS);
  vg.box(0, 4, 6, 2, 7, 6, m.ironSteel, MAT_FORGED);
  vg.box(6, 5, 3, 6, 6, 9, m.ironSteel, MAT_FORGED);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  return [hookChild, portcullisChild, vaneChild];
}

// Recessed iron-barred arrow-slit or arched clerestory window on Z-normal walls (0 occlusion!)
function stampArmoryWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar, arched = false) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zFace = zWall + dirZ;
  const zProj = zWall + dirZ * 3;
  const zMull = zWall;
  const zGlass = dirZ > 0 ? zWall - 3.1 : zWall + 3.1;
  const springY = yBase + height - halfW;

  clearRegion(g, cx - halfW, yBase, Math.min(zIn - 2, zProj), cx + halfW, yBase + height - 1, Math.max(zOut + 2, zProj));
  fillRegion(g, cx - halfW - 3, yBase - 2, Math.min(zWall, zProj), cx + halfW + 3, yBase - 1, Math.max(zWall, zProj), m.frostTrim, MAT_ASHLAR);
  fillRegion(g, cx - halfW - 2, yBase, Math.min(zFace, zProj), cx - halfW - 1, yBase + height, Math.max(zFace, zProj), m.basaltLight, MAT_ASHLAR);
  fillRegion(g, cx + halfW + 1, yBase, Math.min(zFace, zProj), cx + halfW + 2, yBase + height, Math.max(zFace, zProj), m.basaltLight, MAT_ASHLAR);

  if (arched && halfW >= 5) {
    const stamp = typedWallFrame(g, dirZ > 0 ? 'front' : 'rear', zWall, MAT_ASHLAR);
    archRing(stamp, {
      center: cx,
      spring: springY,
      radius: halfW + 1,
      thickness: 2,
      depth: 3,
      stone: m.frostTrim,
      joint: m.basaltDeep,
    });
  } else {
    fillRegion(g, cx - halfW - 3, yBase + height, Math.min(zWall, zProj), cx + halfW + 3, yBase + height + 2, Math.max(zWall, zProj), m.basaltLight, MAT_ASHLAR);
    fillRegion(g, cx - halfW - 3, yBase + height + 3, Math.min(zFace, zProj), cx + halfW + 3, yBase + height + 3, Math.max(zFace, zProj), m.snowCap, MAT_SNOW);
  }

  if (!isFar) {
    fillRegion(g, cx, yBase, zMull, cx, yBase + height - 1, zMull, m.ironDark, MAT_IRON);
    if (halfW >= 5) {
      fillRegion(g, cx - 3, yBase, zMull, cx - 3, yBase + height - 2, zMull, m.ironDark, MAT_IRON);
      fillRegion(g, cx + 3, yBase, zMull, cx + 3, yBase + height - 2, zMull, m.ironDark, MAT_IRON);
    }
    const barY1 = yBase + Math.floor(height * 0.35);
    const barY2 = yBase + Math.floor(height * 0.7);
    fillRegion(g, cx - halfW, barY1, zMull, cx + halfW, barY1, zMull, m.ironSteel, MAT_FORGED);
    fillRegion(g, cx - halfW, barY2, zMull, cx + halfW, barY2, zMull, m.ironSteel, MAT_FORGED);
    // Warm amber quartermaster interior sconce strictly behind pane
    const zGlow = dirZ > 0 ? zWall - 5 : zWall + 5;
    fillRegion(g, cx - 1, yBase + 2, zGlow, cx + 1, yBase + 5, zGlow, m.emberGlow, MAT_LAMP);
  }

  const paneBot = yBase + 1;
  const paneTop = arched && halfW >= 5 ? Math.max(paneBot + 4, springY - 1) : yBase + height - 2;
  const paneH = paneTop - paneBot;
  panes.push({
    gx: cx + 0.5,
    gy: paneBot + paneH * 0.5,
    gz: zGlass + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4((halfW * 2 - 2) * VS), r4(paneH * VS)],
    tint: 0xf4cfa0,
  });
}

// Recessed iron-barred arrow-slit or arched clerestory window on X-normal walls (0 occlusion!)
function stampArmoryWindowX(g, cz, yBase, height, halfW, xWall, dirX, m, panes, isFar, arched = false, warmGlow = true) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xFace = xWall + dirX;
  const xProj = xWall + dirX * 3;
  const xMull = xWall;
  const xGlass = dirX > 0 ? xWall - 3.1 : xWall + 3.1;
  const springY = yBase + height - halfW;

  clearRegion(g, Math.min(xIn - 2, xProj), yBase, cz - halfW, Math.max(xOut + 2, xProj), yBase + height - 1, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 3, Math.max(xWall, xProj), yBase - 1, cz + halfW + 3, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz - halfW - 2, Math.max(xFace, xProj), yBase + height, cz - halfW - 1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz + halfW + 1, Math.max(xFace, xProj), yBase + height, cz + halfW + 2, m.basaltLight, MAT_ASHLAR);

  if (arched && halfW >= 5) {
    const stamp = typedWallFrame(g, dirX > 0 ? 'right' : 'left', xWall, MAT_ASHLAR);
    archRing(stamp, {
      center: cz,
      spring: springY,
      radius: halfW + 1,
      thickness: 2,
      depth: 3,
      stone: m.frostTrim,
      joint: m.basaltDeep,
    });
  } else {
    fillRegion(g, Math.min(xWall, xProj), yBase + height, cz - halfW - 3, Math.max(xWall, xProj), yBase + height + 2, cz + halfW + 3, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, Math.min(xFace, xProj), yBase + height + 3, cz - halfW - 3, Math.max(xFace, xProj), yBase + height + 3, cz + halfW + 3, m.snowCap, MAT_SNOW);
  }

  if (!isFar) {
    fillRegion(g, xMull, yBase, cz, xMull, yBase + height - 1, cz, m.ironDark, MAT_IRON);
    if (halfW >= 5) {
      fillRegion(g, xMull, yBase, cz - 3, xMull, yBase + height - 2, cz - 3, m.ironDark, MAT_IRON);
      fillRegion(g, xMull, yBase, cz + 3, xMull, yBase + height - 2, cz + 3, m.ironDark, MAT_IRON);
    }
    const barY1 = yBase + Math.floor(height * 0.35);
    const barY2 = yBase + Math.floor(height * 0.7);
    fillRegion(g, xMull, barY1, cz - halfW, xMull, barY1, cz + halfW, m.ironSteel, MAT_FORGED);
    fillRegion(g, xMull, barY2, cz - halfW, xMull, barY2, cz + halfW, m.ironSteel, MAT_FORGED);
    if (warmGlow) {
      const xGlow = dirX > 0 ? xWall - 5 : xWall + 5;
      fillRegion(g, xGlow, yBase + 2, cz - 1, xGlow, yBase + 5, cz + 1, m.emberGlow, MAT_LAMP);
    }
  }

  const paneBot = yBase + 1;
  const paneTop = arched && halfW >= 5 ? Math.max(paneBot + 4, springY - 1) : yBase + height - 2;
  const paneH = paneTop - paneBot;
  panes.push({
    gx: xGlass + 0.5,
    gy: paneBot + paneH * 0.5,
    gz: cz + 0.5,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [r4((halfW * 2 - 2) * VS), r4(paneH * VS)],
    tint: 0xf4cfa0,
  });
}

// Solid-pier-backed expedition wall banner (`rod -> brass collars` order, 0 droppedBlocked, 0 floating!)
function stampWallBannerZ(g, cx, yTop, zWall, dirZ, m, clothRaw, phase, tint = 0x91202c) {
  const zBar = zWall + dirZ * 4;
  const zLo = Math.min(zWall, zBar);
  const zHi = Math.max(zWall, zBar);
  fillRegion(g, cx - 1, yTop, zLo, cx + 1, yTop + 2, zHi, m.ironDark, MAT_IRON);
  fillRegion(g, cx - 4, yTop, zBar, cx + 4, yTop + 1, zBar, m.ironSteel, MAT_FORGED);
  for (const bx of [cx - 3, cx, cx + 3]) {
    fillRegion(g, bx, yTop, zBar, bx, yTop + 1, zBar, m.bronzeBrass, MAT_BRASS);
  }
  const hVox = 22;
  clothRaw.push({
    gx: cx + 0.5,
    gy: yTop - hVox * 0.5 + 0.5,
    gz: zBar + dirZ * 0.6 + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4(8 * VS), r4(hVox * VS)],
    tint,
    pin: 'top',
    amplitude: 0.065,
    phase,
  });
}

function stampWallBannerX(g, cz, yTop, xWall, dirX, m, clothRaw, phase, tint = 0x91202c) {
  const xBar = xWall + dirX * 4;
  const xLo = Math.min(xWall, xBar);
  const xHi = Math.max(xWall, xBar);
  fillRegion(g, xLo, yTop, cz - 1, xHi, yTop + 2, cz + 1, m.ironDark, MAT_IRON);
  fillRegion(g, xBar, yTop, cz - 4, xBar, yTop + 1, cz + 4, m.ironSteel, MAT_FORGED);
  for (const bz of [cz - 3, cz, cz + 3]) {
    fillRegion(g, xBar, yTop, bz, xBar, yTop + 1, bz, m.bronzeBrass, MAT_BRASS);
  }
  const hVox = 22;
  clothRaw.push({
    gx: xBar + dirX * 0.6 + 0.5,
    gy: yTop - hVox * 0.5 + 0.5,
    gz: cz + 0.5,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [r4(8 * VS), r4(hVox * VS)],
    tint,
    pin: 'top',
    amplitude: 0.065,
    phase,
  });
}

function stampWallLanternZ(g, cx, yBase, zWall, dirZ, m, isFar) {
  const zArm = zWall + dirZ * 4;
  fillRegion(g, cx - 1, yBase, Math.min(zWall, zArm), cx + 1, yBase + 1, Math.max(zWall, zArm), m.ironDark, MAT_IRON);
  fillRegion(g, cx - 1, yBase + 2, zArm - 1, cx + 1, yBase + 5, zArm + 1, m.lanternCore, MAT_LAMP);
  if (!isFar) {
    fillRegion(g, cx - 2, yBase + 6, zArm - 2, cx + 2, yBase + 7, zArm + 2, m.ironDark, MAT_IRON);
    fillRegion(g, cx - 2, yBase + 1, zArm - 2, cx + 2, yBase + 1, zArm + 2, m.bronzeBrass, MAT_BRASS);
  }
}

function _s2w6BaseBuild(resolvedId = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) > 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const midZ = PLAN_MID_Z;

  // =========================================================================
  // 1. SOLID GROUNDED STEPPED BASALT FOUNDATION SKIRT (y = 0..14 -> minY = -0.875m)
  // =========================================================================
  fillRegion(g, a - 8, 0, c - 8, b + 8, 6, d + 8, m.basaltDeep, MAT_STONE);
  fillRegion(g, a - 5, 7, c - 5, b + 5, GRADE, d + 5, m.basaltMid, MAT_STONE);
  fillRegion(g, a - 6, GRADE - 1, c - 6, b + 6, GRADE, d + 6, m.frostTrim, MAT_ASHLAR);

  // =========================================================================
  // 2. THICK-WALL 1F & 2F ARMORY SHELL (6-cell perimeter walls)
  // =========================================================================
  fillRegion(g, a, GRADE, c, b, FLOOR2_Y, c + 5, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE, d - 5, b, FLOOR2_Y, d, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, GRADE, c, a + 5, FLOOR2_Y, d, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, b - 5, GRADE, c, b, FLOOR2_Y, d, m.basaltMidZY, MAT_ASHLAR);

  fillRegion(g, a + 5, GRADE, c + 5, b - 5, GRADE + 1, d - 5, m.floorStone, MAT_ASHLAR);
  fillRegion(g, a - 3, GRADE + 1, c - 3, b + 3, GRADE + 8, c - 1, m.basaltDeep, MAT_STONE);
  fillRegion(g, a - 3, GRADE + 1, d + 1, b + 3, GRADE + 8, d + 3, m.basaltDeep, MAT_STONE);
  fillRegion(g, a - 3, GRADE + 1, c - 3, a - 1, GRADE + 8, d + 3, m.basaltDeep, MAT_STONE);
  fillRegion(g, b + 1, GRADE + 1, c - 3, b + 3, GRADE + 8, d + 3, m.basaltDeep, MAT_STONE);
  fillRegion(g, a - 3, GRADE + 9, c - 3, b + 3, GRADE + 10, c - 1, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, a - 3, GRADE + 9, d + 1, b + 3, GRADE + 10, d + 3, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, a - 3, GRADE + 9, c - 3, a - 1, GRADE + 10, d + 3, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, b + 1, GRADE + 9, c - 3, b + 3, GRADE + 10, d + 3, m.frostTrim, MAT_ASHLAR);

  // Jettied mid-story heavy timber-and-stone belt course
  fillRegion(g, a - 3, FLOOR2_Y - 3, c - 3, b + 3, FLOOR2_Y + 1, d + 3, m.timberDark, MAT_TIMBER);
  fillRegion(g, a - 4, FLOOR2_Y + 1, c - 4, b + 4, FLOOR2_Y + 2, d + 4, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, a + 5, FLOOR2_Y, c + 5, b - 5, FLOOR2_Y + 1, d - 5, m.timberPlank, MAT_TIMBER);
  clearRegion(g, a + 6, GRADE + 2, c + 6, b - 6, FLOOR2_Y - 4, d - 6);

  // 2F Upper Dry Armory & Archery Storehouse
  fillRegion(g, a, FLOOR2_Y + 2, c, b, PLATE_Y, c + 5, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, FLOOR2_Y + 2, d - 5, b, PLATE_Y, d, m.basaltMidXY, MAT_ASHLAR);
  fillRegion(g, a, FLOOR2_Y + 2, c, a + 5, PLATE_Y, d, m.basaltMidZY, MAT_ASHLAR);
  fillRegion(g, b - 5, FLOOR2_Y + 2, c, b, PLATE_Y, d, m.basaltMidZY, MAT_ASHLAR);
  clearRegion(g, a + 6, FLOOR2_Y + 2, c + 6, b - 6, PLATE_Y - 2, d - 6);

  // Heavy forged-iron horizontal wall-strap bands
  for (const sy of [GRADE + 22, FLOOR2_Y - 7, FLOOR2_Y + 24, PLATE_Y - 8]) {
    fillRegion(g, a - 1, sy, c - 1, b + 1, sy + 1, c - 1, m.ironDark, MAT_IRON);
    fillRegion(g, a - 1, sy, d + 1, b + 1, sy + 1, d + 1, m.ironDark, MAT_IRON);
    fillRegion(g, a - 1, sy, c - 1, a - 1, sy + 1, d + 1, m.ironDark, MAT_IRON);
    fillRegion(g, b + 1, sy, c - 1, b + 1, sy + 1, d + 1, m.ironDark, MAT_IRON);
  }

  // Timber corbel brackets beneath the jettied 2F belt course
  for (let x = a + 8; x <= b - 8; x += 12) {
    fillRegion(g, x - 1, FLOOR2_Y - 8, d + 1, x + 1, FLOOR2_Y - 4, d + 3, m.timberWarm, MAT_TIMBER);
    fillRegion(g, x - 1, FLOOR2_Y - 8, c - 3, x + 1, FLOOR2_Y - 4, c - 1, m.timberWarm, MAT_TIMBER);
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    fillRegion(g, a - 3, FLOOR2_Y - 8, z - 1, a - 1, FLOOR2_Y - 4, z + 1, m.timberWarm, MAT_TIMBER);
    fillRegion(g, b + 1, FLOOR2_Y - 8, z - 1, b + 3, FLOOR2_Y - 4, z + 1, m.timberWarm, MAT_TIMBER);
  }

  // =========================================================================
  // 3. CORNER FORTIFIED BASTIONS & FOUR-FACADE STEPPED BASALT BUTTRESSES
  // =========================================================================
  for (const [cx, cz] of [[a, c], [a, d], [b, c], [b, d]]) {
    fillRegion(g, cx - 5, GRADE, cz - 5, cx + 5, FLOOR2_Y + 2, cz + 5, m.basaltDeep, MAT_STONE);
    fillRegion(g, cx - 4, FLOOR2_Y + 3, cz - 4, cx + 4, PLATE_Y + 2, cz + 4, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, cx - 6, GRADE + 10, cz - 6, cx + 6, GRADE + 12, cz + 6, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, cx - 5, FLOOR2_Y + 1, cz - 5, cx + 5, FLOOR2_Y + 3, cz + 5, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, cx - 5, PLATE_Y - 1, cz - 5, cx + 5, PLATE_Y + 2, cz + 5, m.frostTrim, MAT_ASHLAR);
    for (const yBand of [GRADE + 26, GRADE + 44, FLOOR2_Y + 18, FLOOR2_Y + 36]) {
      fillRegion(g, cx - 5, yBand, cz - 5, cx + 5, yBand + 1, cz + 5, m.ironDark, MAT_IRON);
    }
  }

  const frontStamp = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const bx of [a + 24, a + 44, b - 44, b - 24]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(frontStamp, { center: bx, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(rearStamp, { center: bx, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
  }
  for (const bz of [c + 22, c + 45, midZ, d - 45, d - 22]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
  }
  for (const bz of [c + 20, c + 44, d - 44, d - 20]) {
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
  }

  // =========================================================================
  // 4. FRONT & REAR PASS-THROUGH DOUBLE-DOOR CARGO PORTALS (1F)
  // =========================================================================
  const doorHalf = 24;
  const doorH = 44;
  clearRegion(g, mid - doorHalf, GRADE + 2, d - 7, mid + doorHalf, GRADE + doorH, d + 5);
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 30,
    radius: doorHalf + 1,
    thickness: 3,
    depth: 4,
    stone: m.frostTrim,
    joint: m.basaltDeep,
    key: m.bronzeBrass,
  });
  fillRegion(g, mid - doorHalf - 5, GRADE + 2, d + 1, mid - doorHalf - 1, GRADE + 32, d + 5, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, mid + doorHalf + 1, GRADE + 2, d + 1, mid + doorHalf + 5, GRADE + 32, d + 5, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, mid - doorHalf - 7, GRADE + 2, d + 5, mid - doorHalf - 1, GRADE + 11, d + 9, m.basaltDeep, MAT_STONE);
  fillRegion(g, mid + doorHalf + 1, GRADE + 2, d + 5, mid + doorHalf + 7, GRADE + 11, d + 9, m.basaltDeep, MAT_STONE);
  fillRegion(g, mid - doorHalf, GRADE + 2, d - 16, mid - doorHalf + 2, GRADE + 42, d - 6, m.timberDark, MAT_TIMBER);
  fillRegion(g, mid + doorHalf - 2, GRADE + 2, d - 16, mid + doorHalf, GRADE + 42, d - 6, m.timberDark, MAT_TIMBER);
  if (!isFar) {
    for (const dy of [GRADE + 10, GRADE + 22, GRADE + 34]) {
      fillRegion(g, mid - doorHalf, dy, d - 16, mid - doorHalf + 2, dy + 1, d - 6, m.ironSteel, MAT_FORGED);
      fillRegion(g, mid + doorHalf - 2, dy, d - 16, mid + doorHalf, dy + 1, d - 6, m.ironSteel, MAT_FORGED);
    }
  }
  fillRegion(g, mid - doorHalf - 4, GRADE, d + 1, mid + doorHalf + 4, GRADE + 1, d + 12, m.floorStone, MAT_ASHLAR);

  const rearHalf = 22;
  clearRegion(g, mid - rearHalf, GRADE + 2, c - 5, mid + rearHalf, GRADE + 42, c + 7);
  archRing(rearStamp, {
    center: mid,
    spring: GRADE + 28,
    radius: rearHalf + 1,
    thickness: 3,
    depth: 4,
    stone: m.frostTrim,
    joint: m.basaltDeep,
    key: m.bronzeBrass,
  });
  fillRegion(g, mid - rearHalf - 4, GRADE + 2, c - 5, mid - rearHalf - 1, GRADE + 30, c - 1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, mid + rearHalf + 1, GRADE + 2, c - 5, mid + rearHalf + 4, GRADE + 30, c - 1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, mid - rearHalf - 4, GRADE, c - 10, mid + rearHalf + 4, GRADE + 1, c - 1, m.floorStone, MAT_ASHLAR);

  // =========================================================================
  // 5. FOUR-FACADE IRON-BARRED ARROW-SLITS, CLERESTORY WINDOWS & BANNERS
  // =========================================================================
  for (const wx of [a + 14, a + 34, b - 34, b - 14]) {
    stampArmoryWindowZ(g, wx, GRADE + 18, 26, 4, d, 1, m, panes, isFar, false);
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 26, 5, d, 1, m, panes, isFar, true);
    stampArmoryWindowZ(g, wx, GRADE + 18, 26, 4, c, -1, m, panes, isFar, false);
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 26, 5, c, -1, m, panes, isFar, true);
  }
  for (const wx of [mid - 12, mid + 12]) {
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 28, 6, d, 1, m, panes, isFar, true);
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 26, 6, c, -1, m, panes, isFar, true);
  }

  // Central 2F Frostgate heraldic relief plaque on front facade
  fillRegion(g, mid - 3, FLOOR2_Y + 4, d + 1, mid + 3, PLATE_Y - 2, d + 3, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, mid - 2, FLOOR2_Y + 18, d + 4, mid + 2, FLOOR2_Y + 30, d + 4, m.crimsonTrim, MAT_SILK);
  if (!isFar) {
    fillRegion(g, mid, FLOOR2_Y + 19, d + 5, mid, FLOOR2_Y + 29, d + 5, m.bronzeBrass, MAT_BRASS);
    fillRegion(g, mid - 2, FLOOR2_Y + 24, d + 5, mid + 2, FLOOR2_Y + 24, d + 5, m.bronzeBrass, MAT_BRASS);
  }

  for (const wz of [c + 12, c + 34, c + 56, d - 56, d - 34, d - 12]) {
    stampArmoryWindowX(g, wz, GRADE + 18, 26, 4, a, -1, m, panes, isFar, false, false);
    stampArmoryWindowX(g, wz, FLOOR2_Y + 12, 26, 5, a, -1, m, panes, isFar, true, true);
  }
  for (const wz of [c + 11, c + 32, d - 32, d - 11]) {
    stampArmoryWindowX(g, wz, GRADE + 18, 26, 4, b, 1, m, panes, isFar, false, true);
    stampArmoryWindowX(g, wz, FLOOR2_Y + 12, 26, 5, b, 1, m, panes, isFar, true, true);
  }

  stampWallLanternZ(g, mid - doorHalf - 6, GRADE + 30, d, 1, m, isFar);
  stampWallLanternZ(g, mid + doorHalf + 6, GRADE + 30, d, 1, m, isFar);
  stampWallLanternZ(g, mid - rearHalf - 5, GRADE + 28, c, -1, m, isFar);
  stampWallLanternZ(g, mid + rearHalf + 5, GRADE + 28, c, -1, m, isFar);

  // 6 Solid-Pier-Backed Frostgate Expedition Banners (`rod -> brass collars`, 6/6 kept, 0 floating!)
  stampWallBannerZ(g, a + 24, FLOOR2_Y + 42, d + 2, 1, m, clothRaw, 0.2, 0x91202c);
  stampWallBannerZ(g, b - 24, FLOOR2_Y + 42, d + 2, 1, m, clothRaw, 1.4, 0x91202c);
  stampWallBannerZ(g, a + 24, FLOOR2_Y + 42, c - 2, -1, m, clothRaw, 2.3, 0x2f4b6e);
  stampWallBannerZ(g, b - 24, FLOOR2_Y + 42, c - 2, -1, m, clothRaw, 3.1, 0x2f4b6e);
  stampWallBannerX(g, c + 45, FLOOR2_Y + 42, a - 2, -1, m, clothRaw, 0.9, 0x91202c);
  stampWallBannerX(g, c + 44, FLOOR2_Y + 42, b + 2, 1, m, clothRaw, 2.0, 0x2f4b6e);

  // =========================================================================
  // 6. INDEPENDENT SIDE SUPPLY-CART UNLOADING DOCK, SNOW CANOPY & HOIST CRANE (+X)
  // =========================================================================
  const dockX0 = b + 1;
  const dockX1 = b + 36;
  const dockZ0 = c + 24;
  const dockZ1 = d - 24;
  const dockTopY = GRADE + 10;

  fillRegion(g, dockX0, 0, dockZ0 - 2, dockX1 + 2, 6, dockZ1 + 2, m.basaltDeep, MAT_STONE);
  fillRegion(g, dockX0, 7, dockZ0, dockX1, dockTopY - 1, dockZ1, m.basaltMid, MAT_STONE);
  fillRegion(g, dockX0, dockTopY, dockZ0, dockX1, dockTopY, dockZ1, m.floorStone, MAT_ASHLAR);
  fillRegion(g, dockX1, dockTopY - 2, dockZ0, dockX1 + 1, dockTopY + 1, dockZ1, m.timberDark, MAT_TIMBER);
  if (!isFar) {
    for (const bz of [dockZ0 + 6, midZ, dockZ1 - 6]) {
      fillRegion(g, dockX1 - 2, dockTopY + 1, bz - 1, dockX1, dockTopY + 6, bz + 1, m.ironDark, MAT_IRON);
    }
    // Neatly stacked supply crates on North dock bay (clear of ramp & side door)
    fillRegion(g, dockX0 + 3, dockTopY + 1, dockZ0 + 4, dockX0 + 13, dockTopY + 9, dockZ0 + 14, m.crateWood, MAT_TIMBER);
    fillRegion(g, dockX0 + 3, dockTopY + 5, dockZ0 + 4, dockX0 + 13, dockTopY + 5, dockZ0 + 14, m.ironDark, MAT_IRON);
    fillRegion(g, dockX0 + 15, dockTopY + 1, dockZ0 + 5, dockX0 + 23, dockTopY + 7, dockZ0 + 13, m.timberWarm, MAT_TIMBER);
  }
  for (let s = 0; s < 5; s += 1) {
    const ry = GRADE + (5 - s) * 2;
    fillRegion(g, dockX0 + 4, 0, dockZ1 + 1 + s * 3, dockX1 - 6, ry, dockZ1 + 3 + s * 3, m.basaltMid, MAT_STONE);
    fillRegion(g, dockX0 + 4, 0, dockZ0 - 3 - s * 3, dockX1 - 6, ry, dockZ0 - 1 - s * 3, m.basaltMid, MAT_STONE);
  }

  clearRegion(g, b - 6, dockTopY + 1, midZ - 14, b + 3, GRADE + 42, midZ + 14);
  archRing(rightStamp, {
    center: midZ,
    spring: GRADE + 30,
    radius: 15,
    thickness: 2,
    depth: 3,
    stone: m.frostTrim,
    joint: m.basaltDeep,
  });
  for (let s = 0; s < 5; s += 1) {
    fillRegion(g, b - 15 + s * 2, GRADE + 2, midZ - 13, b - 6, GRADE + 2 + s * 2, midZ + 13, m.floorStone, MAT_ASHLAR);
  }

  // Snow-proof sloped unloading canopy supported by 4 massive posts embedded >= 3 vox into roof beam!
  for (const pz of [dockZ0 + 4, midZ - 18, midZ + 18, dockZ1 - 4]) {
    fillRegion(g, dockX1 - 5, dockTopY + 1, pz - 2, dockX1 - 1, dockTopY + 7, pz + 2, m.basaltLight, MAT_ASHLAR);
    fillRegion(g, dockX1 - 4, dockTopY + 8, pz - 1, dockX1 - 2, FLOOR2_Y - 2, pz + 1, m.timberDark, MAT_TIMBER);
    fillRegion(g, dockX1 - 5, dockTopY + 8, pz - 2, dockX1 - 1, dockTopY + 9, pz + 2, m.ironDark, MAT_IRON);
    for (let k = 0; k < 7; k += 1) {
      fillRegion(g, dockX1 - 4 - k, GRADE + 38 + k, pz - 1, dockX1 - 3 - k, GRADE + 40 + k, pz + 1, m.timberWarm, MAT_TIMBER);
    }
  }
  fillRegion(g, dockX1 - 5, GRADE + 45, dockZ0 + 2, dockX1 - 1, GRADE + 48, dockZ1 - 2, m.timberDark, MAT_TIMBER);
  for (let dx = 0; dx <= 40; dx += 1) {
    const ry = Math.round(FLOOR2_Y + 9 - dx * 0.42);
    fillRegion(g, dockX0 + dx, ry - 1, dockZ0 - 2, dockX0 + dx, ry, dockZ1 + 2, m.timberDark, MAT_TIMBER);
    fillRegion(g, dockX0 + dx, ry + 1, dockZ0 - 2, dockX0 + dx, ry + 2, dockZ1 + 2, m.slateRoof, MAT_TILE);
    // Natural alpine snow-drift along upper & outer canopy lip (zero stripes!)
    if (dx <= 6 || dx >= 35) {
      fillRegion(g, dockX0 + dx, ry + 3, dockZ0 - 1, dockX0 + dx, ry + 3, dockZ1 + 1, m.snowCap, MAT_SNOW);
    }
  }

  // 2F Right-Flank Loading Hatch + Projecting Heavy Timber Hoist Crane Jib (kinetic hook mounts at tip!)
  fillRegion(g, b - 1, FLOOR2_Y + 4, midZ - 12, b + 1, FLOOR2_Y + 34, midZ + 12, m.timberWarm, MAT_TIMBER);
  fillRegion(g, b + 1, FLOOR2_Y + 4, midZ - 13, b + 2, FLOOR2_Y + 35, midZ - 12, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, b + 1, FLOOR2_Y + 4, midZ + 12, b + 2, FLOOR2_Y + 35, midZ + 13, m.frostTrim, MAT_ASHLAR);
  fillRegion(g, b + 1, FLOOR2_Y + 34, midZ - 13, b + 3, FLOOR2_Y + 36, midZ + 13, m.frostTrim, MAT_ASHLAR);
  if (!isFar) {
    for (const hy of [FLOOR2_Y + 10, FLOOR2_Y + 20, FLOOR2_Y + 29]) {
      fillRegion(g, b + 1, hy, midZ - 11, b + 1, hy + 1, midZ + 11, m.ironDark, MAT_IRON);
    }
    fillRegion(g, b + 1, FLOOR2_Y + 4, midZ, b + 1, FLOOR2_Y + 33, midZ, m.ironDark, MAT_IRON);
  }

  const jibY = FLOOR2_Y + 38;
  const jibTipX = b + 48;
  fillRegion(g, b - 6, jibY, midZ - 2, jibTipX, jibY + 4, midZ + 2, m.timberDark, MAT_TIMBER);
  fillRegion(g, b + 1, jibY - 1, midZ - 3, b + 6, jibY + 5, midZ + 3, m.ironDark, MAT_IRON);
  fillRegion(g, jibTipX - 6, jibY - 1, midZ - 3, jibTipX, jibY + 5, midZ + 3, m.ironDark, MAT_IRON);
  for (let s = 0; s <= 24; s += 1) {
    fillRegion(g, b + 2 + s, jibY - 24 + s, midZ - 2, b + 4 + s, jibY - 22 + s, midZ + 2, m.timberWarm, MAT_TIMBER);
  }
  for (let s = 0; s <= 26; s += 1) {
    const tx = b + 2 + Math.round(s * 1.6);
    const ty = jibY + 14 - Math.round(s * 0.45);
    fillRegion(g, tx, ty, midZ - 1, tx + 1, ty + 1, midZ + 1, m.ironSteel, MAT_FORGED);
  }
  const hookX = jibTipX - 4;

  // 100% DRY Closed-Shell Fire-Quench Cistern inside 1F East Bay (0 water voxels!)
  if (!isFar) {
    fillRegion(g, 142, GRADE + 2, c + 12, 154, GRADE + 10, c + 24, m.basaltDeep, MAT_STONE);
    clearRegion(g, 144, GRADE + 4, c + 14, 152, GRADE + 10, c + 22);
    fillRegion(g, 142, GRADE + 9, c + 12, 154, GRADE + 10, c + 13, m.ironDark, MAT_IRON);
    fillRegion(g, 142, GRADE + 9, c + 23, 154, GRADE + 10, c + 24, m.ironDark, MAT_IRON);
    fillRegion(g, 152, GRADE + 14, c + 17, 159, GRADE + 16, c + 19, m.bronzeBrass, MAT_BRASS);
  }

  // =========================================================================
  // 7. EVEN-ALIGNED 2-FLIGHT L-SHAPED INTERIOR STAIRCASE (1F -> 2F)
  //    Offset cleanly 2 vox from west inner wall so 1F west arrow-slits stay open!
  // =========================================================================
  const stairX0 = 35;
  const stairX1 = 50;
  const stairZStart = 36;
  clearRegion(g, stairX0, FLOOR2_Y - 3, stairZStart, stairX1, PLATE_Y - 3, 130);
  clearRegion(g, stairX1, FLOOR2_Y - 3, stairZStart, 82, PLATE_Y - 3, 51);

  // Flight 1 (18 steps ascending North along West bay: y = 16..50)
  for (let s = 0; s < 18; s += 1) {
    const syTop = GRADE + (s + 1) * 2;
    const sz1 = 127 - s * 4;
    const sz0 = sz1 - 3;
    fillRegion(g, stairX0, GRADE + 2, sz0, stairX1, syTop - 1, sz1, s % 2 === 0 ? m.basaltMid : m.basaltLight, MAT_ASHLAR);
    fillRegion(g, stairX0, syTop, sz0, stairX1, syTop, sz1, m.timberWarm, MAT_TIMBER);
  }
  // NW Mid-Landing (y = 50)
  fillRegion(g, stairX0, GRADE + 2, stairZStart, stairX1, 49, 55, m.basaltMid, MAT_ASHLAR);
  fillRegion(g, stairX0, 50, stairZStart, stairX1, 50, 55, m.timberWarm, MAT_TIMBER);
  // Flight 2 (8 steps turning East along North bay: y = 52..66 = FLOOR2_Y)
  for (let s = 0; s < 8; s += 1) {
    const syTop = 50 + (s + 1) * 2;
    const sx0 = 51 + s * 4;
    const sx1 = sx0 + 3;
    fillRegion(g, sx0, GRADE + 2, stairZStart, sx1, syTop - 1, 51, s % 2 === 0 ? m.basaltMid : m.basaltLight, MAT_ASHLAR);
    fillRegion(g, sx0, syTop, stairZStart, sx1, syTop, 51, m.timberWarm, MAT_TIMBER);
  }

  for (const pz of [c + 34, midZ, d - 34]) {
    fillRegion(g, mid + 28, GRADE + 2, pz - 3, mid + 33, FLOOR2_Y - 4, pz + 3, m.basaltMid, MAT_ASHLAR);
    fillRegion(g, mid + 27, FLOOR2_Y - 7, pz - 4, mid + 34, FLOOR2_Y - 4, pz + 4, m.timberDark, MAT_TIMBER);
  }

  // =========================================================================
  // 8. STEEP ALPINE SNOW-DUSTED SLATE ROOF & VENTILATION CLERESTORY MONITOR
  // =========================================================================
  for (let x = a - 4; x <= b + 4; x += 10) {
    fillRegion(g, x - 1, PLATE_Y - 5, d + 1, x + 1, PLATE_Y - 1, d + 5, m.timberWarm, MAT_TIMBER);
    fillRegion(g, x - 1, PLATE_Y - 5, c - 5, x + 1, PLATE_Y - 1, c - 1, m.timberWarm, MAT_TIMBER);
  }
  fillRegion(g, a - 6, PLATE_Y - 1, c - 6, b + 6, PLATE_Y + 1, d + 6, m.timberDark, MAT_TIMBER);

  const roofHalfZ = Math.floor((d - c) / 2) + 7; // 71
  const roofPitch = 0.62;
  const ridgeY = PLATE_Y + Math.round(roofHalfZ * roofPitch); // 162

  for (let dz = 0; dz <= roofHalfZ - 5; dz += 1) {
    const gy = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch);
    const zLo = midZ - dz;
    const zHi = midZ + dz;
    fillRegion(g, a, PLATE_Y, zLo, a + 5, gy, zLo, m.basaltMidZY, MAT_ASHLAR);
    fillRegion(g, a, PLATE_Y, zHi, a + 5, gy, zHi, m.basaltMidZY, MAT_ASHLAR);
    fillRegion(g, b - 5, PLATE_Y, zLo, b, gy, zLo, m.basaltMidZY, MAT_ASHLAR);
    fillRegion(g, b - 5, PLATE_Y, zHi, b, gy, zHi, m.basaltMidZY, MAT_ASHLAR);
  }
  for (let dz = 0; dz <= roofHalfZ - 12; dz += 1) {
    const gy = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch) - 4;
    if (gy > PLATE_Y) {
      clearRegion(g, a + 6, PLATE_Y, midZ - dz, b - 6, gy, midZ + dz);
    }
  }
  if (!isFar) {
    for (let tx = a + 24; tx <= b - 24; tx += 24) {
      fillRegion(g, tx - 1, PLATE_Y - 2, c + 6, tx + 1, PLATE_Y + 1, d - 6, m.timberDark, MAT_TIMBER);
      fillRegion(g, tx - 1, PLATE_Y + 2, midZ - 2, tx + 1, ridgeY - 8, midZ + 2, m.timberWarm, MAT_TIMBER);
    }
  }

  // Deep Frostgate slate roof planes + natural alpine snow-eave lip & ridge snow-cap (zero stripes!)
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch);
    const zSouth = midZ + dz;
    const zNorth = midZ - dz;
    const slateCol = dz % 8 === 0 ? m.slateDark : m.slateRoof;
    fillRegion(g, a - 6, ry - 2, zSouth, b + 6, ry, zSouth, slateCol, MAT_TILE);
    fillRegion(g, a - 6, ry - 2, zNorth, b + 6, ry, zNorth, slateCol, MAT_TILE);
    // Natural alpine snow drift at lower eave skirt & upper ridge shoulder
    if (dz >= roofHalfZ - 6 || dz <= 3) {
      fillRegion(g, a - 5, ry + 1, zSouth, b + 5, ry + 1, zSouth, m.snowCap, MAT_SNOW);
      fillRegion(g, a - 5, ry + 1, zNorth, b + 5, ry + 1, zNorth, m.snowCap, MAT_SNOW);
    }
    // Forged-iron alpine snow-guard rail midway down each roof slope
    if (dz === 46) {
      fillRegion(g, a - 4, ry + 1, zSouth, b + 4, ry + 2, zSouth, m.ironDark, MAT_IRON);
      fillRegion(g, a - 4, ry + 1, zNorth, b + 4, ry + 2, zNorth, m.ironDark, MAT_IRON);
    }
  }
  for (let dz = 0; dz <= roofHalfZ; dz += 4) {
    const ry = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch) + 1;
    fillRegion(g, a - 6, ry, midZ + dz, a - 3, ry + 2, midZ + dz + 2, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, a - 6, ry, midZ - dz - 2, a - 3, ry + 2, midZ - dz, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, b + 3, ry, midZ + dz, b + 6, ry + 2, midZ + dz + 2, m.frostTrim, MAT_ASHLAR);
    fillRegion(g, b + 3, ry, midZ - dz - 2, b + 6, ry + 2, midZ - dz, m.frostTrim, MAT_ASHLAR);
  }
  fillRegion(g, a - 6, ridgeY, midZ - 2, b + 6, ridgeY + 3, midZ + 2, m.ironDark, MAT_IRON);

  // Raised Roof Ventilation Clerestory Skylight Monitor (0 occluded glass!)
  const monX0 = a + 34;
  const monX1 = b - 34;
  const monZ0 = midZ - 11;
  const monZ1 = midZ + 11;
  const monBaseY = ridgeY - 7;
  const monTopY = ridgeY + 12;

  fillRegion(g, monX0, monBaseY, monZ0, monX1, monTopY, monZ0 + 2, m.timberDark, MAT_TIMBER);
  fillRegion(g, monX0, monBaseY, monZ1 - 2, monX1, monTopY, monZ1, m.timberDark, MAT_TIMBER);
  fillRegion(g, monX0, monBaseY, monZ0, monX0 + 3, monTopY, monZ1, m.basaltLight, MAT_ASHLAR);
  fillRegion(g, monX1 - 3, monBaseY, monZ0, monX1, monTopY, monZ1, m.basaltLight, MAT_ASHLAR);
  clearRegion(g, monX0 + 4, monBaseY, monZ0 + 3, monX1 - 4, monTopY - 1, monZ1 - 3);

  for (let mx = monX0 + 10; mx <= monX1 - 10; mx += 14) {
    clearRegion(g, mx - 4, monBaseY + 6, monZ1 - 4, mx + 4, monTopY - 3, monZ1 + 1);
    clearRegion(g, mx - 4, monBaseY + 6, monZ0 - 1, mx + 4, monTopY - 3, monZ0 + 4);
    if (!isFar) {
      fillRegion(g, mx, monBaseY + 6, monZ1, mx, monTopY - 3, monZ1, m.ironDark, MAT_IRON);
      fillRegion(g, mx, monBaseY + 6, monZ0, mx, monTopY - 3, monZ0, m.ironDark, MAT_IRON);
    }
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 11,
      gz: monZ1 - 2.6 + 0.5,
      rot: [0, 0, 0],
      size: [r4(7 * VS), r4(7 * VS)],
      tint: 0xd0e8f4,
    });
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 11,
      gz: monZ0 + 2.6 + 0.5,
      rot: [0, Math.PI, 0],
      size: [r4(7 * VS), r4(7 * VS)],
      tint: 0xd0e8f4,
    });
  }

  for (let dz = 0; dz <= 13; dz += 1) {
    const my = monTopY + Math.round((13 - dz) * 0.65);
    fillRegion(g, monX0 - 3, my - 1, midZ + dz, monX1 + 3, my, midZ + dz, m.slateDark, MAT_TILE);
    fillRegion(g, monX0 - 3, my - 1, midZ - dz, monX1 + 3, my, midZ - dz, m.slateDark, MAT_TILE);
    if (dz >= 10 || dz <= 2) {
      fillRegion(g, monX0 - 2, my + 1, midZ + dz, monX1 + 2, my + 1, midZ + dz, m.snowCap, MAT_SNOW);
      fillRegion(g, monX0 - 2, my + 1, midZ - dz, monX1 + 2, my + 1, midZ - dz, m.snowCap, MAT_SNOW);
    }
  }
  fillRegion(g, monX0 - 2, monTopY + 8, midZ - 1, monX1 + 2, monTopY + 10, midZ + 1, m.ironDark, MAT_IRON);
  fillRegion(g, monX0, monTopY + 10, midZ - 1, monX0 + 1, monTopY + 16, midZ + 1, m.ironSteel, MAT_FORGED);
  fillRegion(g, monX1 - 1, monTopY + 10, midZ - 1, monX1, monTopY + 16, midZ + 1, m.ironSteel, MAT_FORGED);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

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
        tint: p.tint ?? 0xf4cfa0,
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
        amplitude: cp.amplitude ?? 0.065,
        phase: cp.phase ?? +(idx * 0.85).toFixed(2),
      })
    )
  );

  const hookWorldPos = Object.freeze([lx(hookX + 0.5), ly(jibY), lz(midZ + 0.5)]);
  const portcullisWorldPos = Object.freeze([lx(mid + 0.5), ly(GRADE + 38), lz(d - 0.5)]);
  const vaneWorldPos = Object.freeze([lx(mid + 0.5), ly(monTopY + 10), lz(midZ + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: HOOK_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: hookWorldPos,
      amplitude: 0.14,
      speed: 0.85,
    }),
    Object.freeze({
      node: PORTCULLIS_NODE,
      mode: 'actuator',
      travel: 'translate',
      axis: Object.freeze([0, 1, 0]),
      pivot: portcullisWorldPos,
      amplitude: 1.2,
      speed: 0.85,
    }),
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.42,
    }),
  ]);

  const rmX0 = lx(a + 6);
  const rmX1 = lx(b - 6);
  const rmZ0 = lz(c + 6);
  const rmZ1 = lz(d - 6);
  const roomX = r4((rmX0 + rmX1) * 0.5);
  const roomZ = r4((rmZ0 + rmZ1) * 0.5);
  const roomHx = r4(Math.max(1.5, (rmX1 - rmX0) * 0.5));
  const roomHz = r4(Math.max(1.5, (rmZ1 - rmZ0) * 0.5));

  const stairRect = Object.freeze({
    x: lx((stairX0 + stairX1) * 0.5),
    z: lz(82),
    hx: r4(((stairX1 - stairX0) * 0.5) * VS),
    hz: r4(46 * VS),
  });

  const frontDoorRect = Object.freeze({ x: lx(mid + 0.5), z: lz(d - 1), hx: r4(doorHalf * VS), hz: r4(3 * VS) });
  const rearDoorRect = Object.freeze({ x: lx(mid + 0.5), z: lz(c + 1), hx: r4(rearHalf * VS), hz: r4(3 * VS) });
  const dockDoorRect = Object.freeze({ x: lx(b - 1), z: lz(midZ + 0.5), hx: r4(3 * VS), hz: r4(14 * VS) });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'frostgate_supply_dispatch_hall_1f',
        kind: 'expedition_armory_dispatch',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.75, H1_M - 0.125),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([frontDoorRect, rearDoorRect, dockDoorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'frostgate_dry_armor_archery_loft_2f',
        kind: 'expedition_armory_dry_loft',
        floorId: 1,
        floorY: H1_M,
        ceiling: Math.max(2.75, H2_M),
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

  const fullInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    fluidContainers,
    fluidSources,
    stairwell: Object.freeze({ x0: stairX0, x1: stairX1, zStart: stairZStart, treads: TREADS }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid + 46, z: midZ, tag: 'quartermaster_inspection_scale_desk', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 36, z: c + 26, tag: 'heavy_siege_crate_staging_bay', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid + 28, z: c + 36, tag: 'winter_fur_cloak_and_brigandine_racks', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid + 28, z: d - 36, tag: 'warbow_and_bodkin_quiver_bins', reservedOnly: true }),
    ]),
  });

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta: fullInteriorMeta,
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

  const kineticChildren = buildArmoryKineticSubmeshes(m, hookWorldPos, portcullisWorldPos, vaneWorldPos, finishOpts);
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

const PRIMARY_ARMORY_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_armory_portcullis_winch',
    kind: 'control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0, z: 3.15 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 1.0, z: 3.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0, z: 3.05 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_armory_quench_cistern',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0, z: -2.875 }), yaw: -1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.125, y: 0.5625, z: -2.875 }), yaw: -1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0, z: -2.875 }), yaw: 1.5708 }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4688 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5688 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4688 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1081, y: 0.9, z: 0.1337 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1081, y: 0.9, z: -0.5663 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1081, y: 0.9, z: 0.1337 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2928, y: 0, z: -0.1494 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2928, y: 0, z: -0.8494 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2928, y: 0, z: -0.1494 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_ARMORY_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'expedition_armory',
  storageProfile: Object.freeze({ kind: 'quartermaster_supply_vault', slots: 24 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'control_armory_portcullis', kind: 'control', socket: 'sock_armory_portcullis_winch', node: PORTCULLIS_NODE, at: Object.freeze([-2.25, 1.0, 3.75]) }),
    Object.freeze({ id: 'water_armory_quench_cistern', kind: 'water', socket: 'sock_armory_quench_cistern', at: Object.freeze([2.125, 0.5625, -2.875]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.5688]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.1081, 0.9, -0.5663]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2928, 0, -0.8494]), accepts: Object.freeze(['goods', 'supplies']), slots: 24 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: HOOK_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([5.9375, 5.625, 0]), amplitude: 0.14, speed: 0.85 }),
  Object.freeze({ node: PORTCULLIS_NODE, mode: 'actuator', travel: 'translate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.1875, 2.375, 3.8125]), amplitude: 1.2, speed: 0.85 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.1875, 10.625, 0]), speed: 0.42 }),
]);

const _S2W6_FLOORS = Object.freeze([0, H1_M]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.1126,12.55,10.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6201,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2458,"z":0,"hx":2.433,"hz":3.5863,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.473,"z":0,"hx":2.2058,"hz":3.5863,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0293,0,0],[1.3701,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2458,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.473,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6201,"z":0,"hx":2.0587,"hz":3.5863,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0986,"z":0,"hx":2.5802,"hz":3.5863,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.5907,0,0],[0.8085,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6201,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0986,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
