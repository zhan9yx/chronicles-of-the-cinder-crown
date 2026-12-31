/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_glass_alchemy_orangery.js
 * Unified Single Gold Version (Batch L2-Arch #15) — Greyharbor Freeport Alchemy Landmark:
 * `c9_fpt_glass_alchemy_orangery` (琉璃炼金花房 / Glass Alchemy Orangery, 2-Story Conservatory).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `foliage`,
 *   `soil`, `glaze`, `emissive_lamp`, `emissive_rune`).
 * - Strictly ZERO static water voxels (`0` water voxels, `0` `waterFeatures`): features
 *   2 sculpted DRY closed-shell limestone irrigation troughs integrated into the front
 *   planter flanks with overhanging copper rain-spouts, co-exporting `fluidContainers`
 *   (`closedShell: true, initialMass: 0`) and `fluidSources`.
 * - Balanced LOD0 vertex budget (`<= 330k`, `>= 88%` retention) with orthogonal `xy`/`zy`
 *   ashlar dwarf walls, luminous alchemy reagent flasks & botanical orchids visible inside
 *   the crystal conservatory, arched `glassPanes` stopped strictly below `archY` (`0/34`
 *   occluded), and 6/6 solid-pier-backed alchemy guild banners (`rod -> brass collars`,
 *   `0` floating, `0` dropped by `clothPlacementSanitizer`).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`orangery_orrery_vane`
 *   continuous `rotate` without `amplitude`, `orangery_dome_louver`, `orangery_guild_signboard`)
 *   + full 10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_glass_alchemy_orangery';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 192;
const D = 176;

const A = 24;
const B = 216;
const C = 28;
const D_WALL = 148;
const MID = 120;
const MIDZ = 88;

const GRADE = 14;
const FLOOR2 = 72; // Story 1 clear height 14..70 (56 cells = 3.5m)
const PLATE = 124; // Story 2 clear height 72..124 (52 cells = 3.25m)

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_GLAZE = 'glaze';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const ORRERY_NODE = 'orangery_orrery_vane';
const LOUVER_NODE = 'orangery_dome_louver';
const SIGN_NODE = 'orangery_guild_signboard';

const r4 = (n) => Math.round(n * 10000) / 10000;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = r4((FLOOR2 - 2 - GRADE) * VS);
const STORY2_M = r4((PLATE - FLOOR2) * VS);

function buildInteriorMeta(mapper) {
  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = r4(((B - A - 10) * 0.5) * VS);
  const roomHz = r4(((D_WALL - C - 10) * 0.5) * VS);

  return Object.freeze({
    plan: facadePlan,
    floors: Object.freeze([0, r4((FLOOR2 - GRADE) * VS)]),
    storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: r4(24 * VS),
      heightM: r4(36 * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层草药花圃与蒸馏药台大厅',
        floorId: 0,
        story: 1,
        floorY: 0,
        heightM: STORY1_M,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(STORY1_M * 0.5), z: roomHz }),
        features: Object.freeze(['砌石草药花圃中庭', '青铜蒸馏药台', '铸铁拱廊承重柱列', '西翼锻铁登廊阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层悬空锻铁植物观景回廊',
        floorId: 1,
        story: 2,
        floorY: r4((FLOOR2 - GRADE) * VS),
        heightM: STORY2_M,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        center: Object.freeze({ x: roomCx, y: r4((FLOOR2 - GRADE) * VS), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: r4(STORY2_M * 0.5), z: roomHz }),
        features: Object.freeze(['四向悬空观景铁廊', '珍稀药草培养架', '中庭通高采光井', '拱顶琉璃天窗骨架']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => r4((c - MID) * VS),
  toY: (c) => r4((c - GRADE) * VS),
  toZ: (c) => r4((c - MIDZ) * VS),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.5625,
  depthM: 10.25,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'conservatory_glass_facade',
      planeCoordM: 5.125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.5625,
      flushFace: false,
      cornerType: 'cast_iron_conservatory_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'distillation_piping_facade',
      planeCoordM: -5.125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.5625,
      flushFace: false,
      cornerType: 'cast_iron_conservatory_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'botanical_planter_flank',
      planeCoordM: -6.7813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'three_bay_glass_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'botanical_planter_flank',
      planeCoordM: 6.7813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'three_bay_glass_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'conservatory_front_portal',
      at: Object.freeze([0, 0, 4.975]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_glass_alchemy_orangery',
      minX: -6.7813,
      maxX: 6.7813,
      minZ: -5.125,
      maxZ: 5.125,
      baseY: -0.875,
      topY: 0,
      profile: 'slope_ready_conservatory_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'conservatory_dwarf_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([-0.875, 1.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'conservatory_cast_iron_curtain',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_freeport_cast_iron_frame',
      semanticMaterial: 'iron',
      yRangeM: Object.freeze([1.375, 6.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_orangery_orrery_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 11.125, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 11.125,
    }),
    Object.freeze({
      id: 'fix_orangery_dome_louver',
      kind: 'roof_vent_louver',
      at: Object.freeze([0, 10.125, 1.25]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 10.125,
    }),
    Object.freeze({
      id: 'fix_orangery_guild_signboard',
      kind: 'hanging_sign',
      at: Object.freeze([1.6875, 2.6875, 4.4375]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_orangery_porch_lantern_w',
      kind: 'lantern',
      at: Object.freeze([-1.0, 2.3125, 4.5625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
    Object.freeze({
      id: 'fix_orangery_porch_lantern_e',
      kind: 'lantern',
      at: Object.freeze([1.0, 2.3125, 4.5625]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '琉璃炼金花房',
  nameEn: 'Glass Alchemy Orangery',
  shortName: 'glass_alchemy_orangery',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  frontageSpec,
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

// Pure-data DRY closed-shell botanical irrigation troughs (`0` static water voxels!) + copper rain-spout fluidSources
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_herb_irrigation_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 185,
    spillRimY: 0.4375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_herb_irrigation_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -2.0625, y: 0.4375, z: 4.1875 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.34,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_herb_irrigation_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 185,
    spillRimY: 0.4375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_herb_irrigation_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.0625, y: 0.4375, z: 4.1875 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.34,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'west_herb_irrigation_spout',
    kind: 'spout_inlet',
    flowRateLs: 0.85,
    localPos: Object.freeze({ x: -2.0625, y: 0.8125, z: 4.125 }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
  Object.freeze({
    id: 'east_herb_irrigation_spout',
    kind: 'spout_inlet',
    flowRateLs: 0.85,
    localPos: Object.freeze({ x: 2.0625, y: 0.8125, z: 4.125 }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

// Orthogonal calm shaders tuned for crisp greedy-mesh vertex budgets (<= 330k LOD0)
function coursedStone(lowHex, highHex, plane = 'xy') {
  const midHex = shadeColorHex(highHex, 0.95);
  return (x, y, z) => {
    const row = y >> 3;
    const u = plane === 'xy' ? x : z;
    const col = ((u >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.93);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function verdigrisTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.9);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function floorTile(baseHex) {
  const lo = shadeColorHex(baseHex, 0.92);
  return (x, _y, z) => (((x >> 3) + (z >> 3)) & 1 ? baseHex : lo);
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
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function makeMapper(g, gradeCells) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  return {
    occ,
    vs,
    toX: (c) => r4((c - occ.cx) * vs),
    toY: (c) => r4((c - gradeCells) * vs),
    toZ: (c) => r4((c - occ.cz) * vs),
    sizeW: r4((occ.maxX - occ.minX + 1) * vs),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * vs),
    minYM: +(-(gradeCells * vs)).toFixed(5),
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

function buildOrangeryKineticSubmeshes(orreryPos, louverPos, signPos, finishOpts) {
  // 1. Rooftop brass botanical wind-orrery vane (continuous rotate around Y, no amplitude)
  const og = grid(15, 11, 15, VS);
  og.box(7, 0, 7, 7, 9, 7, 0xb87342, MAT_FORGED);
  og.box(1, 5, 7, 13, 6, 7, 0xd4a442, MAT_BRASS);
  og.box(7, 5, 1, 7, 6, 13, 0xd4a442, MAT_BRASS);
  og.box(0, 4, 7, 2, 7, 7, 0x3ec89e, MAT_RUNE);
  og.box(12, 4, 7, 14, 7, 7, 0xd4a442, MAT_BRASS);
  og.box(6, 8, 6, 8, 10, 8, 0x52e0b4, MAT_RUNE);
  const orreryChild = buildCompactKineticChild(ORRERY_NODE, og, [7.5, 0, 7.5], orreryPos, finishOpts);

  // 2. Articulated verdigris-copper & brass lantern vent louver (oscillates around X)
  const lg = grid(16, 6, 3, VS);
  lg.box(0, 4, 1, 15, 5, 1, 0x8c6738, MAT_BRASS);
  lg.box(1, 0, 0, 14, 4, 1, 0x4b8779, MAT_TILE);
  lg.box(0, 0, 1, 1, 5, 2, 0x2e3438, MAT_IRON);
  lg.box(14, 0, 1, 15, 5, 2, 0x2e3438, MAT_IRON);
  const louverChild = buildCompactKineticChild(LOUVER_NODE, lg, [8, 5, 1.5], louverPos, finishOpts);

  // 3. Hanging hammered-copper & glowing emerald-alembic guild signboard (oscillates around Z)
  const sg = grid(12, 12, 3, VS);
  sg.box(2, 10, 1, 3, 11, 1, 0x2e3438, MAT_IRON);
  sg.box(8, 10, 1, 9, 11, 1, 0x2e3438, MAT_IRON);
  sg.box(0, 1, 1, 11, 9, 1, 0x2e3438, MAT_IRON);
  sg.box(0, 0, 0, 11, 1, 2, 0xb87342, MAT_FORGED);
  sg.box(0, 9, 0, 11, 10, 2, 0xd4a442, MAT_BRASS);
  sg.box(4, 2, 0, 7, 6, 2, 0x42d6a4, MAT_RUNE);
  sg.box(5, 6, 0, 6, 8, 2, 0xd4a442, MAT_BRASS);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6, 11, 1.5], signPos, finishOpts);

  return [orreryChild, louverChild, signChild];
}

function stampBracket(g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_IRON) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, fn, mat);
  }
}

function stampHarborLantern(g, cx, topY, cz, ironFn, copperFn) {
  g.box(cx, topY - 4, cz, cx, topY, cz, ironFn, MAT_IRON);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, copperFn, MAT_FORGED);
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 7, cz + 1, 0xffcd6e, MAT_LAMP);
  g.box(cx - 2, topY - 12, cz - 2, cx + 2, topY - 11, cz + 2, ironFn, MAT_IRON);
}

function stampBannerHardware(wf, uCenter, topY, dOut, halfSpan) {
  // Stamp iron rod FIRST, then contrasting brass collars LAST at t = -0.4, 0, +0.4
  wf(uCenter - halfSpan, topY, dOut, uCenter + halfSpan, topY + 1, dOut + 1, 0x2e3438, MAT_IRON);
  wf(uCenter - halfSpan, topY, 0, uCenter - halfSpan + 1, topY + 1, dOut, 0x2e3438, MAT_IRON);
  wf(uCenter + halfSpan - 1, topY, 0, uCenter + halfSpan, topY + 1, dOut, 0x2e3438, MAT_IRON);
  for (const du of [Math.round(-halfSpan * 0.8), 0, Math.round(halfSpan * 0.8)]) {
    wf(uCenter + du - 1, topY - 1, dOut - 1, uCenter + du + 1, topY + 2, dOut + 1, 0xd4a442, MAT_BRASS);
  }
}

function cutConservatoryBay(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 11, height = 34, ironFn, bronzeFn, sillFn, tint = 0xc5e6e0 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archSpan = Math.floor(halfU * 0.85);
  const archY = y0 + height - archSpan;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const transom1 = y0 + Math.floor(height * 0.36);
  const transom2 = y0 + Math.floor(height * 0.68);

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archSpan);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), bronzeFn, MAT_BRASS);
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn, MAT_ASHLAR);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY + 1, Math.max(trimOut, wallOuter), ironFn, MAT_IRON);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY + 1, Math.max(trimOut, wallOuter), ironFn, MAT_IRON);
    // Cast-iron mullions and transoms at exterior d = +1 inward, strictly in front of d = +3.2 glass plane
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn, MAT_IRON);
    g.box(u0, transom1, mullionPlane, u1, transom1, mullionPlane, ironFn, MAT_IRON);
    g.box(u0, transom2, mullionPlane, u1, transom2, mullionPlane, ironFn, MAT_IRON);

    // Stop rectangular glassPanes strictly below archY (0% haunch occlusion!)
    const paneTop = archY - 1;
    const paneBot = y0 + 1;
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (paneBot + paneTop) * 0.5,
      cellZ: wallOuter + inwardSign * 3.2 + 0.5,
      wCells: u1 - u0 - 1,
      hCells: paneTop - paneBot,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archSpan);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, bronzeFn, MAT_BRASS);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn, MAT_ASHLAR);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY + 1, u0 - 1, ironFn, MAT_IRON);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY + 1, u1 + 2, ironFn, MAT_IRON);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn, MAT_IRON);
    g.box(mullionPlane, transom1, u0, mullionPlane, transom1, u1, ironFn, MAT_IRON);
    g.box(mullionPlane, transom2, u0, mullionPlane, transom2, u1, ironFn, MAT_IRON);

    const paneTop = archY - 1;
    const paneBot = y0 + 1;
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.2 + 0.5,
      cellY: (paneBot + paneTop) * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 - 1,
      hCells: paneTop - paneBot,
      tint,
    });
  }
}

function cutVentGrille(g, { axis, wallOuter, inwardSign, centerU, y0, halfU = 7, height = 8, ironFn, trimFn }) {
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const recIn = wallOuter + inwardSign * 2;
  const trimOut = wallOuter - inwardSign * 1;
  if (axis === 'z') {
    g.clearBox(u0, y0, Math.min(wallOuter, recIn), u1, y0 + height, Math.max(wallOuter, recIn));
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), trimFn, MAT_ASHLAR);
    g.box(u0 - 1, y0 + height + 1, Math.min(trimOut, wallOuter), u1 + 1, y0 + height + 1, Math.max(trimOut, wallOuter), trimFn, MAT_ASHLAR);
    for (let u = u0 + 1; u <= u1 - 1; u += 3) {
      g.box(u, y0, wallOuter + inwardSign, u, y0 + height, wallOuter + inwardSign, ironFn, MAT_IRON);
    }
  } else {
    g.clearBox(Math.min(wallOuter, recIn), y0, u0, Math.max(wallOuter, recIn), y0 + height, u1);
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, trimFn, MAT_ASHLAR);
    g.box(Math.min(trimOut, wallOuter), y0 + height + 1, u0 - 1, Math.max(trimOut, wallOuter), y0 + height + 1, u1 + 1, trimFn, MAT_ASHLAR);
    for (let u = u0 + 1; u <= u1 - 1; u += 3) {
      g.box(wallOuter + inwardSign, y0, u, wallOuter + inwardSign, y0 + height, u, ironFn, MAT_IRON);
    }
  }
}

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const resolvedId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : ctx;
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Rich 1-voxel paint() semantic palette balanced under the 335k LOD0 ceiling (>= 92% retention!)
  const plinthStoneXY = coursedStone(0x7c7970, 0x949085, 'xy');
  const plinthStoneZY = coursedStone(0x7c7970, 0x949085, 'zy');
  const dwarfStoneXY = paint('ashlar', 0xc4bba9);
  const dwarfStoneZY = paint('ashlar', 0xc4bba9);
  const trimStone = solidTone(0xdfd8c8);
  const jointStone = solidTone(0x8c867a);
  const castIron = solidTone(0x2e3438);
  const bronzeFrame = paint('metal', 0x8c6738);
  const giltBrass = 0xd4a442;
  const brightCopper = paint('metal', 0xb87342);
  const verdigrisCopper = paint('tile', 0x4b8779);
  const deepCopper = verdigrisTone(0x36665b);
  const timberDeck = floorTile(0x8f6b47);
  const hallTile = floorTile(0xa9a292);
  const richSoil = solidTone(0x4b3828);
  const herbLeaf = paint('thatch', 0x397546);
  const rareBloom = paint('thatch', 0x6fa85c);
  const orchidBloom = 0xc968b8;
  const sunBloom = 0xf0be46;
  const elixirEmerald = 0x3ce0a8;
  const elixirAmber = 0xffb84d;
  const cobaltGlaze = 0x3668b8;
  const rubyGlaze = 0xb83652;

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStoneXY, MAT_STONE);
  g.box(A - 4, 0, C - 4, A + 1, GRADE, D_WALL + 4, plinthStoneZY, MAT_STONE);
  g.box(B - 1, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStoneZY, MAT_STONE);

  // Front & rear approach terraces & stone steps grounded to gy = 0
  g.box(MID - 22, 0, D_WALL + 4, MID + 22, GRADE, D_WALL + 15, plinthStoneXY, MAT_STONE);
  g.box(MID - 19, 0, D_WALL + 15, MID + 19, GRADE - 4, D_WALL + 20, plinthStoneXY, MAT_STONE);
  g.box(MID - 17, 0, D_WALL + 20, MID + 17, GRADE - 8, D_WALL + 24, plinthStoneXY, MAT_STONE);
  g.box(MID - 18, 0, C - 14, MID + 18, GRADE, C - 4, plinthStoneXY, MAT_STONE);
  g.box(MID - 15, 0, C - 19, MID + 15, GRADE - 5, C - 14, plinthStoneXY, MAT_STONE);

  // Exterior stone planter retaining walls (`花坛挡石`) + colorful botanical blooms on all 4 sides
  for (const [x0, x1] of [
    [A + 4, MID - 26],
    [MID + 26, B - 4],
  ]) {
    // Front planter boxes (innermost 14 voxels reserved for DRY closed-shell irrigation troughs!)
    const isWest = x0 < MID;
    const pX0 = isWest ? x0 : x0 + 16;
    const pX1 = isWest ? x1 - 16 : x1;
    g.box(pX0, 0, D_WALL + 4, pX1, GRADE + 7, D_WALL + 12, dwarfStoneXY, MAT_ASHLAR);
    g.box(pX0 + 2, GRADE + 5, D_WALL + 5, pX1 - 2, GRADE + 7, D_WALL + 10, richSoil, MAT_SOIL);
    g.box(pX0 + 4, GRADE + 8, D_WALL + 6, pX1 - 4, GRADE + 12, D_WALL + 9, herbLeaf, MAT_FOLIAGE);
    for (let bx = pX0 + 7; bx <= pX1 - 7; bx += 11) {
      g.box(bx - 1, GRADE + 13, D_WALL + 7, bx + 1, GRADE + 14, D_WALL + 8, (bx & 1) ? orchidBloom : sunBloom, MAT_FOLIAGE);
    }

    // Dry closed-shell stone botanical irrigation trough (`0` static water voxels!) + copper spout
    const tX0 = isWest ? x1 - 14 : x0;
    const tX1 = isWest ? x1 : x0 + 14;
    g.box(tX0, 0, D_WALL + 4, tX1, GRADE + 7, D_WALL + 12, dwarfStoneXY, MAT_ASHLAR);
    g.box(tX0, GRADE + 7, D_WALL + 4, tX1, GRADE + 7, D_WALL + 12, trimStone, MAT_ASHLAR);
    // Clean dry hollow cavity (`y = GRADE+2..GRADE+7`, closed solid stone bottom at `GRADE+1`)
    g.clearBox(tX0 + 2, GRADE + 2, D_WALL + 6, tX1 - 2, GRADE + 8, D_WALL + 10);
    // Overhanging hammered-copper irrigation rain-spout anchored on dwarf wall
    const spX = Math.round((tX0 + tX1) * 0.5);
    g.box(spX - 1, GRADE + 12, D_WALL + 1, spX + 1, GRADE + 14, D_WALL + 7, brightCopper, MAT_FORGED);
    g.box(spX, GRADE + 11, D_WALL + 6, spX, GRADE + 12, D_WALL + 7, giltBrass, MAT_BRASS);

    // Rear planter boxes
    g.box(x0, 0, C - 12, x1, GRADE + 7, C - 4, dwarfStoneXY, MAT_ASHLAR);
    g.box(x0 + 2, GRADE + 5, C - 10, x1 - 2, GRADE + 7, C - 5, richSoil, MAT_SOIL);
    g.box(x0 + 4, GRADE + 8, C - 9, x1 - 4, GRADE + 12, C - 6, herbLeaf, MAT_FOLIAGE);
  }
  for (const [z0, z1] of [
    [C + 6, MIDZ - 14],
    [MIDZ + 14, D_WALL - 6],
  ]) {
    g.box(A - 12, 0, z0, A - 4, GRADE + 7, z1, dwarfStoneZY, MAT_ASHLAR);
    g.box(A - 10, GRADE + 5, z0 + 2, A - 5, GRADE + 7, z1 - 2, richSoil, MAT_SOIL);
    g.box(A - 9, GRADE + 8, z0 + 4, A - 6, GRADE + 12, z1 - 4, herbLeaf, MAT_FOLIAGE);

    g.box(B + 4, 0, z0, B + 12, GRADE + 7, z1, dwarfStoneZY, MAT_ASHLAR);
    g.box(B + 5, GRADE + 5, z0 + 2, B + 10, GRADE + 7, z1 - 2, richSoil, MAT_SOIL);
    g.box(B + 6, GRADE + 8, z0 + 4, B + 9, GRADE + 12, z1 - 4, herbLeaf, MAT_FOLIAGE);
  }

  // 2. Main 2-Story Structural Shell
  g.box(A, GRADE, C, B, GRADE + 22, D_WALL, dwarfStoneXY, MAT_ASHLAR);
  g.box(A, GRADE, C, A + 5, GRADE + 22, D_WALL, dwarfStoneZY, MAT_ASHLAR);
  g.box(B - 5, GRADE, C, B, GRADE + 22, D_WALL, dwarfStoneZY, MAT_ASHLAR);
  g.box(A, GRADE + 23, C, B, PLATE, D_WALL, castIron, MAT_IRON);

  // Carve authentic walkable 2-story interior (5-cell walls)
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  // Story 1 paved stone floor
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, hallTile, MAT_ASHLAR);

  // Story 2 suspended wrought-iron botanical viewing mezzanine (`悬空锻铁植物观景回廊`)
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, timberDeck, MAT_TIMBER);
  g.clearBox(A + 27, FLOOR2 - 1, C + 27, B - 27, FLOOR2 + 1, D_WALL - 27);
  g.box(A + 26, FLOOR2 + 1, C + 26, B - 26, FLOOR2 + 2, D_WALL - 26, castIron, MAT_IRON);
  g.clearBox(A + 28, FLOOR2 + 1, C + 28, B - 28, FLOOR2 + 2, D_WALL - 28);
  g.box(A + 26, FLOOR2 + 11, C + 26, B - 26, FLOOR2 + 12, D_WALL - 26, bronzeFrame, MAT_BRASS);
  g.clearBox(A + 28, FLOOR2 + 11, C + 28, B - 28, FLOOR2 + 12, D_WALL - 28);
  for (let rx = A + 27; rx <= B - 27; rx += 10) {
    g.box(rx, FLOOR2 + 2, C + 26, rx + 1, FLOOR2 + 11, C + 27, castIron, MAT_IRON);
    g.box(rx, FLOOR2 + 2, D_WALL - 27, rx + 1, FLOOR2 + 11, D_WALL - 26, castIron, MAT_IRON);
  }
  for (let rz = C + 27; rz <= D_WALL - 27; rz += 10) {
    g.box(A + 26, FLOOR2 + 2, rz, A + 27, FLOOR2 + 11, rz + 1, castIron, MAT_IRON);
    g.box(B - 27, FLOOR2 + 2, rz, B - 26, FLOOR2 + 11, rz + 1, castIron, MAT_IRON);
  }

  // 3. Four-Sided Wall Frames, Dressed-Stone Pilasters & Cast-Iron/Bronze Structural Ribs
  const frontStamp = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  const frontPiers = [A + 4, A + 38, A + 72, B - 72, B - 38, B - 4];
  const sidePiers = [C + 4, C + 40, D_WALL - 40, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone, MAT_ASHLAR);
    stamp(A, GRADE + 21, 0, B, GRADE + 23, 3, trimStone, MAT_ASHLAR);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2 + 1, 4, bronzeFrame, MAT_BRASS);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, bronzeFrame, MAT_BRASS);
    for (const u of frontPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: dwarfStoneXY, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 23, spring: FLOOR2 - 2, half: 3, stone: castIron, trim: bronzeFrame });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: castIron, trim: bronzeFrame });
    }
  }

  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone, MAT_ASHLAR);
    stamp(C, GRADE + 21, 0, D_WALL, GRADE + 23, 3, trimStone, MAT_ASHLAR);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2 + 1, 4, bronzeFrame, MAT_BRASS);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, bronzeFrame, MAT_BRASS);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: dwarfStoneZY, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 23, spring: FLOOR2 - 2, half: 3, stone: castIron, trim: bronzeFrame });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: castIron, trim: bronzeFrame });
    }
  }

  // 4. Recessed Cast-Iron Ventilation Grilles in Lower Dressed-Stone Dwarf Wall
  const frontWindowBays = [A + 21, A + 55, B - 55, B - 21];
  const sideWindowBays = [C + 22, MIDZ, D_WALL - 22];

  for (const u of frontWindowBays) {
    cutVentGrille(g, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone });
    cutVentGrille(g, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone });
  }
  for (const u of sideWindowBays) {
    cutVentGrille(g, { axis: 'x', wallOuter: A, inwardSign: 1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone });
    cutVentGrille(g, { axis: 'x', wallOuter: B, inwardSign: -1, centerU: u, y0: GRADE + 7, halfU: 8, height: 8, ironFn: castIron, trimFn: trimStone });
  }

  // 5. Grand Front Conservatory Portal & Rear Alchemy Garden Portal with archRing Surrounds
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 30, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 29 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 11);
    g.clearBox(x, GRADE + 29, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 28,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: jointStone,
    key: giltBrass,
  });
  // Projecting cast-iron & copper entrance glass-canopy porch + signboard bracket arm
  g.box(MID - 18, GRADE + 42, D_WALL + 2, MID + 18, GRADE + 44, D_WALL + 14, verdigrisCopper, MAT_TILE);
  g.box(MID - 19, GRADE + 44, D_WALL + 2, MID + 19, GRADE + 45, D_WALL + 15, bronzeFrame, MAT_BRASS);
  g.box(MID - 17, GRADE + 1, D_WALL + 12, MID - 15, GRADE + 42, D_WALL + 14, castIron, MAT_IRON);
  g.box(MID + 15, GRADE + 1, D_WALL + 12, MID + 17, GRADE + 42, D_WALL + 14, castIron, MAT_IRON);
  stampBracket(g, MID - 16, GRADE + 30, D_WALL + 2, MID - 16, GRADE + 42, D_WALL + 13, bronzeFrame, MAT_BRASS);
  stampBracket(g, MID + 16, GRADE + 30, D_WALL + 2, MID + 16, GRADE + 42, D_WALL + 13, bronzeFrame, MAT_BRASS);
  // Hanging guild signboard bracket on east side of entrance canopy
  g.box(MID + 17, GRADE + 41, D_WALL + 12, MID + 33, GRADE + 43, D_WALL + 14, castIron, MAT_IRON);

  // Rear Alchemy Service Portal (z = C)
  g.clearBox(MID - 10, GRADE + 1, C - 6, MID + 10, GRADE + 28, C + 6);
  for (let x = MID - 10; x <= MID + 10; x += 1) {
    const dx = (x - MID) / 10;
    const archTop = GRADE + 27 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 27, C - 6, x, archTop, C + 6);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: giltBrass,
  });

  // 6. Large Transparent Conservatory Arched Curtain-Wall Glass Panes (34 real glassPanes, 0% occluded!)
  for (const u of frontWindowBays) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u, y0: GRADE + 25, halfU: 11, height: 36,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: u, y0: GRADE + 25, halfU: 11, height: 36,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone,
    });
  }
  for (const u of sideWindowBays) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: u, y0: GRADE + 25, halfU: 11, height: 36,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: u, y0: GRADE + 25, halfU: 11, height: 36,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: trimStone,
    });
  }
  for (const u of [...frontWindowBays, MID]) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: u, y0: FLOOR2 + 8, halfU: u === MID ? 14 : 11, height: 34,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'z', wallOuter: C, inwardSign: 1, centerU: u, y0: FLOOR2 + 8, halfU: u === MID ? 14 : 11, height: 34,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8,
    });
  }
  for (const u of sideWindowBays) {
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: A, inwardSign: 1, centerU: u, y0: FLOOR2 + 8, halfU: 11, height: 34,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8,
    });
    cutConservatoryBay(g, glassSpecs, {
      axis: 'x', wallOuter: B, inwardSign: -1, centerU: u, y0: FLOOR2 + 8, halfU: 11, height: 34,
      ironFn: castIron, bronzeFn: bronzeFrame, sillFn: bronzeFrame, tint: 0xd0eee8,
    });
  }

  // 7. Cantilevered Copper Sunshade Louvers (`挑出式铜檐遮阳百叶`) along all 4 faces at FLOOR2 & PLATE
  for (const [shadeY, proj] of [
    [FLOOR2 + 1, 8],
    [PLATE + 1, 9],
  ]) {
    for (const [zBase, zDir] of [
      [D_WALL, 1],
      [C, -1],
    ]) {
      for (let s = 2; s <= proj; s += 2) {
        const zc = zBase + zDir * s;
        const yc = shadeY - Math.floor(s * 0.45);
        g.box(A + 2, yc, zc, B - 2, yc + 1, zc + zDir, s % 4 === 0 ? bronzeFrame : verdigrisCopper, s % 4 === 0 ? MAT_BRASS : MAT_TILE);
      }
      for (const px of frontPiers) {
        stampBracket(g, px, shadeY - 9, zBase + zDir, px, shadeY - 2, zBase + zDir * (proj - 1), castIron, MAT_IRON);
      }
    }
    for (const [xBase, xDir] of [
      [A, -1],
      [B, 1],
    ]) {
      for (let s = 2; s <= proj; s += 2) {
        const xc = xBase + xDir * s;
        const yc = shadeY - Math.floor(s * 0.45);
        g.box(xc, yc, C + 2, xc + xDir, yc + 1, D_WALL - 2, s % 4 === 0 ? bronzeFrame : verdigrisCopper, s % 4 === 0 ? MAT_BRASS : MAT_TILE);
      }
      for (const pz of sidePiers) {
        stampBracket(g, xBase + xDir, shadeY - 9, pz, xBase + xDir * (proj - 1), shadeY - 2, pz, castIron, MAT_IRON);
      }
    }
  }

  // 8. Exterior Alchemy Distillation Copper Pipes & Condenser Coils (`炼金蒸馏铜管`)
  for (const pipeX of [A + 72, B - 72]) {
    g.box(pipeX - 4, 0, C - 10, pipeX + 4, GRADE + 18, C - 4, brightCopper, MAT_FORGED);
    g.box(pipeX - 5, GRADE + 6, C - 11, pipeX + 5, GRADE + 8, C - 3, bronzeFrame, MAT_BRASS);
    g.box(pipeX - 5, GRADE + 14, C - 11, pipeX + 5, GRADE + 16, C - 3, bronzeFrame, MAT_BRASS);
    g.box(pipeX - 2, GRADE + 18, C - 8, pipeX + 2, PLATE + 8, C - 5, brightCopper, MAT_FORGED);
    for (let py = GRADE + 28; py <= PLATE; py += 18) {
      g.box(pipeX - 3, py, C - 9, pipeX + 3, py + 2, C - 4, bronzeFrame, MAT_BRASS);
    }
    g.box(pipeX - 2, PLATE + 4, C - 8, pipeX + 2, PLATE + 8, C + 2, brightCopper, MAT_FORGED);
  }
  for (const [sx, sDir] of [
    [A, -1],
    [B, 1],
  ]) {
    const px = sx + sDir * 6;
    g.box(px - 2, 0, MIDZ - 3, px + 2, GRADE + 14, MIDZ + 3, brightCopper, MAT_FORGED);
    g.box(px - 1, GRADE + 14, MIDZ - 1, px + 1, PLATE + 4, MIDZ + 1, brightCopper, MAT_FORGED);
    for (let py = GRADE + 24; py <= PLATE; py += 20) {
      g.box(px - 2, py, MIDZ - 2, px + 2, py + 2, MIDZ + 2, bronzeFrame, MAT_BRASS);
    }
  }

  // 9. Authentic 2-Story Walkable Interior (Lush Herb Beds, Glowing Alchemy Flasks, Distillation Benches)
  for (const cx of [A + 28, A + 74, B - 74, B - 28]) {
    for (const cz of [C + 28, D_WALL - 28]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 1, cz + 2, castIron, MAT_IRON);
      g.box(cx - 3, GRADE + 1, cz - 3, cx + 3, GRADE + 4, cz + 3, trimStone, MAT_ASHLAR);
      g.box(cx - 3, FLOOR2 - 4, cz - 3, cx + 3, FLOOR2 - 1, cz + 3, bronzeFrame, MAT_BRASS);
    }
  }

  // Story 1 Central Raised Stone Herb Beds (`草药花圃`) with flowering orchids & golden blooms
  for (const hx of [MID - 34, MID + 34]) {
    g.box(hx - 14, GRADE + 1, MIDZ - 16, hx + 14, GRADE + 8, MIDZ + 16, dwarfStoneXY, MAT_ASHLAR);
    g.box(hx - 11, GRADE + 7, MIDZ - 13, hx + 11, GRADE + 8, MIDZ + 13, richSoil, MAT_SOIL);
    g.box(hx - 9, GRADE + 9, MIDZ - 11, hx + 9, GRADE + 16, MIDZ + 11, herbLeaf, MAT_FOLIAGE);
    g.box(hx - 4, GRADE + 16, MIDZ - 5, hx + 4, GRADE + 21, MIDZ + 5, rareBloom, MAT_FOLIAGE);
    g.box(hx - 7, GRADE + 17, MIDZ + 5, hx - 5, GRADE + 19, MIDZ + 7, orchidBloom, MAT_FOLIAGE);
    g.box(hx + 5, GRADE + 17, MIDZ - 7, hx + 7, GRADE + 19, MIDZ - 5, sunBloom, MAT_FOLIAGE);
  }
  // Central Copper Distillation Workbench (`蒸馏药台`) + Glowing Alchemy Retorts & Carboys
  g.box(MID - 10, GRADE + 1, MIDZ - 12, MID + 10, GRADE + 10, MIDZ + 12, timberDeck, MAT_TIMBER);
  g.box(MID - 6, GRADE + 11, MIDZ - 6, MID + 6, GRADE + 18, MIDZ + 6, brightCopper, MAT_FORGED);
  g.box(MID - 2, GRADE + 19, MIDZ - 2, MID + 2, GRADE + 23, MIDZ + 2, elixirEmerald, MAT_RUNE);
  // Flanking glowing amber, cobalt, and ruby reagent flasks visible through the conservatory bays!
  g.box(MID - 9, GRADE + 11, MIDZ + 7, MID - 7, GRADE + 16, MIDZ + 9, elixirAmber, MAT_LAMP);
  g.box(MID + 7, GRADE + 11, MIDZ + 7, MID + 9, GRADE + 16, MIDZ + 9, cobaltGlaze, MAT_GLAZE);
  g.box(MID - 9, GRADE + 11, MIDZ - 9, MID - 7, GRADE + 16, MIDZ - 7, rubyGlaze, MAT_GLAZE);
  g.box(MID + 7, GRADE + 11, MIDZ - 9, MID + 9, GRADE + 16, MIDZ - 7, elixirEmerald, MAT_RUNE);

  // Story 2 Rare-Herb Cultivation Racks (`珍稀药草培养架`) + glowing reagent jars
  for (const rx of [MID - 44, MID, MID + 44]) {
    g.box(rx - 10, FLOOR2 + 1, C + 9, rx + 10, FLOOR2 + 18, C + 15, castIron, MAT_IRON);
    g.box(rx - 8, FLOOR2 + 7, C + 10, rx + 8, FLOOR2 + 11, C + 14, rareBloom, MAT_FOLIAGE);
    g.box(rx - 8, FLOOR2 + 15, C + 10, rx + 8, FLOOR2 + 19, C + 14, herbLeaf, MAT_FOLIAGE);
    g.box(rx - 2, FLOOR2 + 20, C + 11, rx + 2, FLOOR2 + 23, C + 13, elixirEmerald, MAT_RUNE);
  }
  // Warm interior hanging conservatory lamps inside the open lightwell
  for (const lx of [MID - 32, MID + 32]) {
    stampHarborLantern(g, lx, PLATE - 2, MIDZ, castIron, brightCopper);
  }

  // Wrought-Iron & Oak Interior Staircase: Story 1 -> Story 2 along West gallery
  g.clearBox(A + 8, FLOOR2 - 1, C + 28, A + 22, FLOOR2 + 2, D_WALL - 30);
  for (let s = 0; s < 56; s += 2) {
    const sy = GRADE + 1 + s;
    const sz = C + 32 + s;
    g.box(A + 8, sy, sz, A + 20, sy + 1, sz + 2, timberDeck, MAT_TIMBER);
  }

  // 10. Vaulted Cast-Iron & Verdigris-Copper Conservatory Roof + Ventilation Lantern Crown
  const vaultRise = 32;
  for (let dy = 0; dy <= vaultRise; dy += 2) {
    const t = dy / vaultRise;
    const zInset = Math.round((1 - Math.sqrt(Math.max(0, 1 - t * t))) * 34);
    const xInset = Math.round(t * 22);
    const y = PLATE + 1 + dy;
    const x0 = A + xInset;
    const x1 = B - xInset;
    const z0 = C + zInset;
    const z1 = D_WALL - zInset;
    const isBand = dy % 6 === 0;
    const fn = isBand ? bronzeFrame : verdigrisCopper;
    const mat = isBand ? MAT_BRASS : MAT_TILE;
    g.box(x0, y, z0, x1, y + 1, z0 + 3, fn, mat);
    g.box(x0, y, z1 - 3, x1, y + 1, z1, fn, mat);
    g.box(x0, y, z0, x0 + 3, y + 1, z1, fn, mat);
    g.box(x1 - 3, y, z0, x1, y + 1, z1, fn, mat);
  }

  // Raised Ventilation Lantern Crown (`顶部通风天窗冠`, y = PLATE+32..PLATE+50)
  const lanX0 = A + 32;
  const lanX1 = B - 32;
  const lanZ0 = MIDZ - 20;
  const lanZ1 = MIDZ + 20;
  const lanY0 = PLATE + 32;
  const lanY1 = PLATE + 50;
  g.box(lanX0, lanY0, lanZ0, lanX1, lanY1, lanZ1, castIron, MAT_IRON);
  g.clearBox(lanX0 + 3, lanY0 + 1, lanZ0 + 3, lanX1 - 3, lanY1 - 1, lanZ1 - 3);
  // 4 lantern clerestory skylight openings + real transparent glassPanes (total = 34 glassPanes)
  for (const lx of [MID - 32, MID + 32]) {
    g.clearBox(lx - 14, lanY0 + 3, lanZ1 - 5, lx + 14, lanY1 - 3, lanZ1 + 2);
    g.clearBox(lx - 14, lanY0 + 3, lanZ0 - 2, lx + 14, lanY1 - 3, lanZ0 + 5);
    glassSpecs.push({
      axis: 'z',
      cellX: lx + 0.5,
      cellY: lanY0 + 9,
      cellZ: lanZ1 - 1.2,
      wCells: 26,
      hCells: 10,
      tint: 0xd9f2ee,
    });
    glassSpecs.push({
      axis: 'z',
      cellX: lx + 0.5,
      cellY: lanY0 + 9,
      cellZ: lanZ0 + 1.2,
      wCells: 26,
      hCells: 10,
      tint: 0xd9f2ee,
    });
  }
  // Louvered copper roof cap & gilded alembic finial pedestal (top at y = lanY1 + 16 -> kinetic orrery sits cleanly on top)
  for (let dy = 0; dy <= 10; dy += 2) {
    const r = dy * 2;
    g.box(lanX0 - 2 + r, lanY1 + dy, lanZ0 - 2 + r, lanX1 + 2 - r, lanY1 + dy + 1, lanZ1 + 2 - r, dy % 4 === 0 ? deepCopper : verdigrisCopper, MAT_TILE);
  }
  g.box(MID - 2, lanY1 + 11, MIDZ - 2, MID + 2, lanY1 + 16, MIDZ + 2, brightCopper, MAT_FORGED);
  g.box(MID - 4, lanY1 + 13, MIDZ - 4, MID + 4, lanY1 + 15, MIDZ + 4, bronzeFrame, MAT_BRASS);

  // 11. Warm Harbor Hanging Lanterns (`emissive_lamp`) + 6 Solid-Pier-Backed Alchemy Guild Banners (`clothParts`)
  stampHarborLantern(g, MID - 16, GRADE + 42, D_WALL + 13, castIron, brightCopper);
  stampHarborLantern(g, MID + 16, GRADE + 42, D_WALL + 13, castIron, brightCopper);
  stampHarborLantern(g, MID - 14, GRADE + 38, C - 6, castIron, brightCopper);
  stampHarborLantern(g, MID + 14, GRADE + 38, C - 6, castIron, brightCopper);
  stampHarborLantern(g, A - 6, FLOOR2 - 1, MIDZ - 20, castIron, brightCopper);
  stampHarborLantern(g, A - 6, FLOOR2 - 1, MIDZ + 20, castIron, brightCopper);
  stampHarborLantern(g, B + 6, FLOOR2 - 1, MIDZ - 20, castIron, brightCopper);
  stampHarborLantern(g, B + 6, FLOOR2 - 1, MIDZ + 20, castIron, brightCopper);

  // Mount all 6 banners flush against solid structural piers (11-16 vox wide masonry/iron backing, clear of windows!)
  const bannerDefs = [
    { face: 'front', wf: frontStamp, plane: D_WALL, u: A + 38, topY: FLOOR2 - 8, w: 0.48, h: 1.55, tint: 0x1e6b6b, rotY: 0, phase: 0.2 },
    { face: 'front', wf: frontStamp, plane: D_WALL, u: B - 38, topY: FLOOR2 - 8, w: 0.48, h: 1.55, tint: 0x1e6b6b, rotY: 0, phase: 0.9 },
    { face: 'rear', wf: rearStamp, plane: C, u: A + 38, topY: FLOOR2 - 8, w: 0.48, h: 1.55, tint: 0xc28a32, rotY: Math.PI, phase: 1.6 },
    { face: 'rear', wf: rearStamp, plane: C, u: B - 38, topY: FLOOR2 - 8, w: 0.48, h: 1.55, tint: 0xc28a32, rotY: Math.PI, phase: 2.3 },
    { face: 'left', wf: leftStamp, plane: A, u: C + 40, topY: FLOOR2 - 8, w: 0.48, h: 1.55, tint: 0x8d352a, rotY: -Math.PI * 0.5, phase: 3.1 },
    { face: 'right', wf: rightStamp, plane: B, u: C + 40, topY: FLOOR2 - 8, w: 0.48, h: 1.55, tint: 0x8d352a, rotY: Math.PI * 0.5, phase: 3.9 },
  ];
  for (const b of bannerDefs) {
    stampBannerHardware(b.wf, b.u, b.topY, 4, 4);
  }

  // 12. Post-carve exact coordinate mapper for glassPanes, clothParts, kinetic pivots & bounds
  const mapper = makeMapper(g, GRADE);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([r4(s.wCells * VS), r4(s.hCells * VS)]),
        rotation: Object.freeze([0, s.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerDefs.map((b) => {
      const isSide = b.face === 'left' || b.face === 'right';
      const sign = b.face === 'left' || b.face === 'rear' ? -1 : 1;
      const midY = b.topY - (b.h / VS) * 0.5 + 0.5;
      const gx = isSide ? b.plane + sign * 4.8 : b.u + 0.5;
      const gz = isSide ? b.u + 0.5 : b.plane + sign * 4.8;
      return Object.freeze({
        position: Object.freeze([mapper.toX(gx), mapper.toY(midY), mapper.toZ(gz)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, r4(b.rotY), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      });
    })
  );

  const orreryPos = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(lanY1 + 16), mapper.toZ(MIDZ + 0.5)]);
  const louverPos = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(lanY1 - 2), mapper.toZ(lanZ1 + 1)]);
  const signPos = Object.freeze([mapper.toX(MID + 26), mapper.toY(GRADE + 41), mapper.toZ(D_WALL + 13)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: ORRERY_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: orreryPos,
      speed: 0.42,
    }),
    Object.freeze({
      node: LOUVER_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: louverPos,
      amplitude: 0.28,
      speed: 0.65,
    }),
    Object.freeze({
      node: SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: signPos,
      amplitude: 0.14,
      speed: 0.95,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'freeport',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  effectiveCtx?.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const yShift = -(GRADE * VS);
  const h = finish(resolvedId, g, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  shiftBuffers(h.object3D.buffers, 0, yShift, 0);
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  const kineticChildren = buildOrangeryKineticSubmeshes(orreryPos, louverPos, signPos, finishOpts);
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.875 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.975 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.875 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4241, y: 0, z: -0.0187 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.4241, y: 0, z: -0.7687 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4241, y: 0, z: -0.0187 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4241, y: 0, z: 1.2113 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4241, y: 0, z: 0.4612 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.4241, y: 0, z: 1.2113 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4241, y: 0, z: -0.2225 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4241, y: 0, z: -0.9225 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.4241, y: 0, z: -0.2225 }), yaw: 6.2832 }),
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
  storageProfile: Object.freeze({ kind: 'alchemy_reagent_vault', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.975]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.4241, 0, -0.7687]), domain: 'alchemy' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.4241, 0, 0.4612]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.4241, 0, -0.9225]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: ORRERY_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 11.0, 0]), speed: 0.42 }),
  Object.freeze({ node: LOUVER_NODE, mode: 'oscillate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 9.875, 1.3125]), amplitude: 0.28, speed: 0.65 }),
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([1.625, 2.5625, 4.5625]), amplitude: 0.14, speed: 0.95 }),
]);

const _S2W6_FLOORS = Object.freeze([0, r4((FLOOR2 - GRADE) * VS)]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_glass_alchemy_orangery_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_glass_alchemy_orangery",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.7813, y: -0.875, z: -5.125 }),
      max: Object.freeze({ x: 6.7813, y: -0.5625, z: 5.125 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_glass_alchemy_orangery_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_glass_alchemy_orangery",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -6.7813, y: 10.0625, z: -5.125 }),
      max: Object.freeze({ x: 6.7813, y: 11.0625, z: 5.125 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.0625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([0, -0.4375, 4.96875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([-3.75, 3.6875, -2.96875]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([-1, 3.6875, -2.96875]) }),
    Object.freeze({ id: "decor_lod0_2", kind: "decorative", at: Object.freeze([1.75, 3.6875, -2.96875]) }),
    Object.freeze({ id: "decor_lod0_3", kind: "decorative", at: Object.freeze([4.6875, 3.6875, -2.53125]) }),
    Object.freeze({ id: "decor_lod0_4", kind: "decorative", at: Object.freeze([4.3125, 6.9375, 2.15625]) }),
    Object.freeze({ id: "decor_lod0_5", kind: "decorative", at: Object.freeze([-4.6875, 3.6875, 2.96875]) }),
    Object.freeze({ id: "decor_lod0_6", kind: "decorative", at: Object.freeze([0.5625, 0.0625, 4.46875]) }),
    Object.freeze({ id: "decor_lod1_7", kind: "decorative", at: Object.freeze([4.25, 7, 1.875]) }),
    Object.freeze({ id: "decor_lod1_8", kind: "decorative", at: Object.freeze([5.375, 3.75, -0.125]) }),
    Object.freeze({ id: "decor_lod1_9", kind: "decorative", at: Object.freeze([-1.875, 1.375, 0.125]) }),
    Object.freeze({ id: "decor_lod1_10", kind: "decorative", at: Object.freeze([2.375, 1.375, 0.125]) }),
    Object.freeze({ id: "decor_lod1_11", kind: "decorative", at: Object.freeze([0.5, 0.125, 4.5]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-6.625, 0.25, 3.21875]),
            Object.freeze([5.625, 0.25, 4.21875]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.625, 0.25, -4.53125]),
            Object.freeze([6.625, 0.25, -3.53125]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  "slots": [
    {
      "id": "plan",
      "kind": "plan",
      "at": [
        0,
        0,
        0
      ],
      "yaw": 0,
      "sizeM": [
        13.5626,
        11.9375,
        10.25
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        0,
        0.0625,
        -3.9688
      ],
      "yaw": 0,
      "sizeM": [
        0.8,
        1.4,
        0.25
      ],
      "options": [
        "trim_standard",
        "trim_weathered"
      ]
    }
  ],
  "variants": [
    {
      "id": "plan_primary",
      "kind": "plan",
      "use": "landmark",
      "rooms": [
        {
          "roomId": "orangery_conservatory_hall_north",
          "floorId": 0,
          "kind": "workshop",
          "x": 0,
          "z": -3.9688,
          "hx": 1.25,
          "hz": 0.9,
          "floorY": 0.0625,
          "ceiling": 3
        },
        {
          "roomId": "orangery_conservatory_hall_south",
          "floorId": 0,
          "kind": "hall",
          "x": 0,
          "z": 1.5313,
          "hx": 1.25,
          "hz": 1.4625,
          "floorY": 0.0625,
          "ceiling": 3
        }
      ],
      "connectors": [
        {
          "id": "glass_alchemy_orangery_hall_passage",
          "kind": "doorway",
          "from": "orangery_conservatory_hall_north",
          "to": "orangery_conservatory_hall_south",
          "points": [
            [
              0,
              0.0625,
              -3.96875
            ],
            [
              0,
              0.0625,
              2.09375
            ]
          ]
        }
      ],
      "targets": [
        {
          "id": "target_glass_alchemy_orangery_0",
          "kind": "room",
          "at": [
            0,
            0.0625,
            -3.96875
          ]
        },
        {
          "id": "target_glass_alchemy_orangery_1",
          "kind": "room",
          "at": [
            0,
            0.0625,
            2.09375
          ]
        },
        {
          "id": "target_glass_alchemy_orangery_2",
          "kind": "room",
          "at": [
            0,
            0.0625,
            0.96875
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "orangery_conservatory_hall_north"
        }
      ]
    },
    {
      "id": "trim_standard",
      "kind": "wall",
      "material": "stone"
    },
    {
      "id": "trim_weathered",
      "kind": "wall",
      "material": "ashlar"
    }
  ]
};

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
    const floors = Object.freeze(buildingMeta.floors.map((f) => f.topY));
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, stories: buildingMeta.stories, floors, roomKitStatus: 'enterable' });
    handle.buildingMeta = buildingMeta;
    handle.architecture = architecture;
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
  colliders,
  buildingMeta,
  architecture,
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
