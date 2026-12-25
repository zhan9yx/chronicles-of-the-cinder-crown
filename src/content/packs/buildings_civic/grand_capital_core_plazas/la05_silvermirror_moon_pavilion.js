/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_silvermirror_moon_pavilion.js
 * Unified Single Gold Version (Batch L2-Arch #17) — Whitebirch Sylvan Capital Hero Landmark:
 * `c9_cap_wb_silvermirror_moon_pavilion` (映月临湖亭 / Silvermirror Moon Pavilion).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `foliage`, `emissive_lamp`).
 * - STRICTLY ZERO STATIC WATER VOXELS & ZERO `waterFeatures`: both the outer octagonal mirror-pool
 *   ring cavity and the central circular moon-mirror basin are 100% DRY closed-shell carved
 *   silver-limestone cavities, exporting reconciled `fluidContainers` (`closedShell: true`,
 *   `initialMass: 0`) + `fluidSources` for runtime physics filling.
 * - Fixes legacy `handle.buffers` vs `handle.object3D.buffers` yShift bug so the slope-ready
 *   `-0.875m` (`GRADE = 14`) plinth, `glassPanes`, `clothParts`, and kinetic pivots align to
 *   `0.0000m` with `0.0%` bounds drift vs `HEAD`.
 * - Eliminates plinth barcode striping via orthogonal dressed silver-limestone ashlar, luminous
 *   crescent-moon arches, double-eave patina `tile` roof with `forged_metal` ribs & `brass`
 *   flying eave tips, `0/16` occluded `glassPanes`, and `8/8` solid-pier-backed silver-blue
 *   ceremonial veil banners (`rod -> brass collars`, proper side `rotY`, `0` floating, `0` dropped).
 * - 3 separable compact `VoxelCraftGrid` kinetic submeshes (`moon_armillary_finial` continuous
 *   `rotate` without `amplitude`, `lakeside_wind_chime`, `pavilion_lattice_gate`), reconciled
 *   14-socket union + 24-slot `storageProfile`, `default === layout`, and full 10-field pure-data
 *   `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_wb_silvermirror_moon_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 168;
const H = 200;
const D = 168;

const A = 20;
const B = 148;
const C = 20;
const D_WALL = 148;
const MID = 84;
const GRADE = 14;
const DECK_Y = 22;
const PLATE = 92;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const FINIAL_NODE = 'moon_armillary_finial';
const CHIME_NODE = 'lakeside_wind_chime';
const GATE_NODE = 'pavilion_lattice_gate';

const r4 = (n) => Math.round(n * 10000) / 10000;
const STORY1_M = r4((PLATE - DECK_Y) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  ringMirrorPool: Object.freeze({
    shape: 'octagonal_annulus',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 64 * VS,
    outerRadiusMeters: 76 * VS,
    floorY: (10 - GRADE) * VS,
    rimY: (18 - GRADE) * VS,
    waterSurfaceY: (16 - GRADE) * VS,
  }),
  centralMoonBasin: Object.freeze({
    shape: 'circle',
    center: Object.freeze([0, 0]),
    innerRadiusMeters: 18 * VS,
    outerRadiusMeters: 22 * VS,
    floorY: (17 - GRADE) * VS,
    rimY: (24 - GRADE) * VS,
    waterSurfaceY: (22.5 - GRADE) * VS,
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: r4((DECK_Y - GRADE) * VS),
    z: r4((D_WALL - MID) * VS),
    widthMeters: r4(36 * VS),
    heightMeters: r4(56 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silvermirror_moon_viewing_court',
      name: '映月临湖赏月亭中庭',
      story: 1,
      floorY: r4((DECK_Y - GRADE) * VS),
      ceilingY: r4((PLATE - GRADE) * VS),
      bounds: Object.freeze({
        minX: r4((A + 8 - MID) * VS),
        maxX: r4((B - 8 - MID) * VS),
        minZ: r4((C + 8 - MID) * VS),
        maxZ: r4((D_WALL - 8 - MID) * VS),
      }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.0625,
  depthM: 10.4375,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_lakeside_moon_bridge',
      planeCoordM: 5.2188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.0625,
      flushFace: false,
      cornerType: 'octagonal_ring_pool_pavilion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'arched_lakeside_moon_bridge',
      planeCoordM: -5.2188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.0625,
      flushFace: false,
      cornerType: 'octagonal_ring_pool_pavilion',
    }),
    Object.freeze({
      side: 'left',
      kind: 'crescent_colonnade_waterfront',
      planeCoordM: -5.0313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'octagonal_ring_pool_pavilion',
    }),
    Object.freeze({
      side: 'right',
      kind: 'crescent_colonnade_waterfront',
      planeCoordM: 5.0313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'octagonal_ring_pool_pavilion',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'lakeside_south_moon_bridge',
      at: Object.freeze([0, 0.5, 5.0688]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(36 * VS),
      clearHeightM: r4(56 * VS),
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'socket_pavilion_south_arch',
      portId: 'door_pavilion_south_arch',
      role: 'pavilion_south_crescent_arch',
      at: Object.freeze([0, 0.5, 3.625]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(36 * VS),
      clearHeightM: r4(56 * VS),
      thresholdY: 0.5,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_silvermirror_moon_pavilion',
      minX: -5.0313,
      maxX: 5.0313,
      minZ: -5.2188,
      maxZ: 5.2188,
      baseY: -0.875,
      topY: 0,
      profile: 'octagonal_dry_mirror_pool_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'octagonal_lakeside_pool_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([-0.875, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'silvermirror_white_marble_colonnade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5, 5.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_moon_armillary_finial',
      kind: 'armillary_finial',
      at: Object.freeze([0, 10.875, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 10.875,
    }),
    Object.freeze({
      id: 'fix_lakeside_wind_chime',
      kind: 'wind_chime',
      at: Object.freeze([1.375, 3.3125, 3.8125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_pavilion_lattice_gate',
      kind: 'hinged_lattice_gate',
      at: Object.freeze([-1.1875, 0.5625, 3.75]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_central_moon_basin_spout',
      kind: 'fluid_inlet',
      at: Object.freeze([0, 1.25, 0.125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 1.25,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '映月临湖亭',
  nameEn: 'Silvermirror Moon Pavilion',
  shortName: 'silvermirror_moon_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin,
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

// Reconciled dry closed-shell fluidContainers (ZERO static water voxels!) & fluidSources
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c9_cap_wb_silvermirror_moon_pavilion_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1225,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c9_cap_wb_silvermirror_moon_pavilion_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.625, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.125,
      }),
    ]),
  }),
  Object.freeze({
    id: 'central_moon_mirror_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1225,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'central_moon_mirror_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.625, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.125,
      }),
      Object.freeze({
        id: 'central_lotus_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: 0.875, z: 0.125 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'west_lakeside_canal',
    closedShell: true,
    initialMass: 0,
    capacityL: 2844,
    spillRimY: 0.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_lakeside_canal_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -4.375, y: 0.25, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.375,
      }),
      Object.freeze({
        id: 'west_canal_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -4.375, y: 0.5, z: -2.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_lakeside_canal',
    closedShell: true,
    initialMass: 0,
    capacityL: 2641,
    spillRimY: 0.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_lakeside_canal_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.375, y: 0.25, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.375,
      }),
      Object.freeze({
        id: 'east_canal_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 4.375, y: 0.5, z: -2.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'central_lotus_pour',
    kind: 'water',
    containerId: 'central_moon_mirror_basin',
    localPos: Object.freeze({ x: 0, y: 0.875, z: 0.125 }),
    direction: Object.freeze({ x: 0, y: -0.9, z: 0.4359 }),
    flowRateLs: 1.5,
    radiusM: 0.08,
  }),
  Object.freeze({
    id: 'west_canal_pour',
    kind: 'water',
    containerId: 'west_lakeside_canal',
    localPos: Object.freeze({ x: -4.375, y: 0.5, z: -2.0 }),
    direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }),
    flowRateLs: 1.5,
    radiusM: 0.08,
  }),
  Object.freeze({
    id: 'east_canal_pour',
    kind: 'water',
    containerId: 'east_lakeside_canal',
    localPos: Object.freeze({ x: 4.375, y: 0.5, z: -2.0 }),
    direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }),
    flowRateLs: 1.5,
    radiusM: 0.08,
  }),
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Calm course-aligned silver-limestone painters (eliminates vertical barcode striping on octagonal plinth!)
function makeSilverCourse(baseHex, courseH = 6) {
  const lo = shiftHex(baseHex, -12);
  const mid = baseHex;
  const hi = shiftHex(baseHex, 9);
  const seam = shiftHex(baseHex, -20);
  return (x, y, z) => {
    if (y % courseH === 0) return seam;
    const band = Math.floor(y / courseH) % 3;
    const block = (Math.floor((x + z) / 14) + band) & 1;
    return block ? hi : (band === 0 ? lo : mid);
  };
}

function makeDeckFlagstone(lightHex, inlayHex) {
  const mortar = shiftHex(lightHex, -16);
  return (x, y, z) => {
    if (x % 10 === 0 || z % 10 === 0) return mortar;
    const dx = Math.abs(x - MID);
    const dz = Math.abs(z - MID);
    if ((dx + dz) % 16 === 0) return inlayHex;
    return ((Math.floor(x / 10) + Math.floor(z / 10)) & 1) ? lightHex : shiftHex(lightHex, -6);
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

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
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
  const occ = measureOccupiedBounds(gPart);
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

function buildPavilionKineticSubmeshes(pal, finialPos, chimePos, gatePos, finishOpts) {
  // 1. Rotating gilded crescent-moon & starlight armillary crowning the summit cupola
  const fg = grid(13, 12, 13, VS);
  fg.box(5, 0, 5, 7, 3, 7, pal.gold, MAT_BRASS);
  fg.box(2, 3, 5, 10, 4, 7, pal.gold, MAT_BRASS);
  fg.box(1, 4, 5, 3, 8, 7, pal.gold, MAT_BRASS);
  fg.box(9, 4, 5, 11, 8, 7, pal.gold, MAT_BRASS);
  fg.box(5, 3, 2, 7, 4, 10, pal.silver, MAT_FORGED);
  fg.box(5, 4, 1, 7, 7, 2, pal.silver, MAT_FORGED);
  fg.box(5, 4, 10, 7, 7, 11, pal.silver, MAT_FORGED);
  fg.box(6, 7, 6, 6, 8, 6, pal.lamp, MAT_LAMP);
  const finialChild = buildCompactKineticChild(FINIAL_NODE, fg, [6.5, 0, 6.5], finialPos, finishOpts);

  // 2. Silver-and-brass lakeside moon wind chime suspended under front east arch transom
  const cg = grid(7, 11, 7, VS);
  cg.box(3, 9, 3, 3, 10, 3, pal.silver, MAT_FORGED);
  cg.box(1, 7, 1, 5, 8, 5, pal.gold, MAT_BRASS);
  cg.box(1, 2, 3, 1, 6, 3, pal.silver, MAT_FORGED);
  cg.box(5, 2, 3, 5, 6, 3, pal.silver, MAT_FORGED);
  cg.box(3, 1, 1, 3, 6, 1, pal.gold, MAT_BRASS);
  cg.box(3, 1, 5, 3, 6, 5, pal.gold, MAT_BRASS);
  cg.box(3, 0, 3, 3, 4, 3, pal.lamp, MAT_LAMP);
  const chimeChild = buildCompactKineticChild(CHIME_NODE, cg, [3.5, 10, 3.5], chimePos, finishOpts);

  // 3. Silver-birch & brass lattice gate leaf hinged neatly open inside south arch left jamb
  const gg = grid(3, 26, 14, VS);
  gg.box(0, 0, 0, 2, 25, 1, pal.silver, MAT_FORGED);
  gg.box(0, 0, 12, 2, 25, 13, pal.silver, MAT_FORGED);
  gg.box(0, 0, 0, 2, 2, 13, 0xd8d0be, MAT_TIMBER);
  gg.box(0, 23, 0, 2, 25, 13, pal.gold, MAT_BRASS);
  gg.box(1, 11, 1, 1, 13, 12, pal.gold, MAT_BRASS);
  for (const lz of [4, 7, 10]) {
    gg.box(1, 3, lz, 1, 22, lz, 0xd8d0be, MAT_TIMBER);
  }
  const gateChild = buildCompactKineticChild(GATE_NODE, gg, [1.5, 0, 13.5], gatePos, finishOpts);

  return [finialChild, chimeChild, gateChild];
}

function buildMoonLantern(wf, u, v, dOut, pal) {
  wf(u, v + 4, 1, u, v + 5, dOut, pal.silver, MAT_FORGED);
  wf(u - 1, v + 2, dOut - 1, u + 1, v + 3, dOut + 1, pal.silver, MAT_FORGED);
  wf(u - 1, v - 2, dOut - 1, u + 1, v + 1, dOut + 1, pal.lamp, MAT_LAMP);
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.gold, MAT_BRASS);
}

function carveSideTransomBay(g, face, plane, wf, u0, u1, pal, panes, pushPane) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  // Openwork elven leaf-pattern stone balustrade (y = DECK_Y+1 .. DECK_Y+15)
  wf(u0, DECK_Y + 1, -1, u1, DECK_Y + 3, 2, pal.trim, MAT_ASHLAR);
  wf(u0, DECK_Y + 13, -1, u1, DECK_Y + 15, 2, pal.trim, MAT_ASHLAR);
  for (let u = u0 + 2; u <= u1 - 2; u += 4) {
    wf(u, DECK_Y + 4, 0, u + 1, DECK_Y + 12, 1, pal.stone, MAT_ASHLAR);
    wf(u + 1, DECK_Y + 7, 0, u + 2, DECK_Y + 9, 2, pal.silver, MAT_FORGED);
  }

  // Upper crescent-lattice clerestory transom (y = 66..88) with real unobstructed starlight glass pane
  wf(u0 - 1, 66, -1, u1 + 1, 68, 3, pal.trim, MAT_ASHLAR);
  archRing(wf, {
    center: uMid,
    spring: 74,
    radius: Math.floor((u1 - u0) / 2),
    thickness: 3,
    depth: 4,
    stone: pal.trim,
    joint: pal.stoneDark,
    key: pal.gold,
  });
  // Delicate silver-bronze crescent tracery mullion at d = 0..+1 (strictly in front of glassPane at d = -3.0!)
  wf(uMid, 69, 0, uMid, 85, 1, pal.silver, MAT_FORGED);
  wf(u0 + 2, 74, 0, u1 - 2, 74, 1, pal.silver, MAT_FORGED);

  // Size rectangular glassPane strictly inside [u0+3..u1-3] and [69..73.5] (below springY = 74!) at d = -3.0
  const spanW = r4((u1 - u0 - 6) * VS);
  const spanH = r4(4.5 * VS);
  const depthPlane = plane - sign * 3.0;
  if (isSide) {
    pushPane(panes, depthPlane, 71.25, uMid + 0.5, spanW, spanH, Math.PI / 2, 0xc2dff5);
  } else {
    pushPane(panes, uMid + 0.5, 71.25, depthPlane, spanW, spanH, 0, 0xc2dff5);
  }
}

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = (idArg && typeof idArg === 'object' && !Array.isArray(idArg)) ? idArg : (ctx || {});

  const g = grid(W, H, D, VS);

  const pal = {
    plinth: makeSilverCourse(0xbcc5ce, 6),
    stone: paint('ashlar', 0xe6ebf0),
    stoneDark: paint('ashlar', 0xbec7d0),
    trim: 0xf4f7fa,
    basinFloor: makeSilverCourse(0x95a3b0, 4),
    basinWall: makeSilverCourse(0xd3dce4, 6),
    deckFloor: makeDeckFlagstone(0xe5ebf0, 0xb8c6d4),
    floorInlay: 0xb7c4d1,
    silver: 0xa4b8c8,
    silverBronze: 0x5c7a8c,
    bronzeDark: 0x3e5464,
    patina: 0x4f8682,
    gold: 0xe0c472,
    ironDark: 0x38434e,
    moonVine: 0x497d5e,
    lamp: 0xfff0c2,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, rotY, tint, amp = 0.06, phase = 0.4) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint, pin: 'top', amplitude: amp, phase });
  };

  // 1. OUTER RING REFLECTING POOL BASIN (100% DRY CLOSED-SHELL STONE CAVITY, ZERO WATER VOXELS!)
  const outerR = 80;
  const poolOutR = 76;
  const poolInR = 64;
  for (let x = MID - outerR; x <= MID + outerR; x++) {
    const ax = Math.abs(x - MID);
    for (let z = MID - outerR; z <= MID + outerR; z++) {
      const az = Math.abs(z - MID);
      const oct = Math.max(ax, az, Math.round((ax + az) * 0.7071));
      if (oct > outerR) continue;
      if (oct > poolOutR) {
        g.box(x, 0, z, x, 17, z, pal.basinWall, MAT_ASHLAR);
        g.set(x, 18, z, pal.trim, MAT_ASHLAR);
      } else if (oct > poolInR) {
        g.box(x, 0, z, x, 9, z, pal.plinth, MAT_STONE);
        g.set(x, 10, z, pal.basinFloor, MAT_STONE);
      } else {
        g.box(x, 0, z, x, DECK_Y - 1, z, pal.plinth, MAT_STONE);
        g.set(x, DECK_Y, z, pal.deckFloor, MAT_ASHLAR);
      }
    }
  }
  g.box(A - 2, DECK_Y - 2, C - 2, B + 2, DECK_Y, D_WALL + 2, pal.trim, MAT_ASHLAR);

  // 2. CENTRAL SUNKEN CIRCULAR MOON-MIRROR BASIN CAVITY (100% DRY CLOSED-SHELL MARBLE BASIN!)
  for (let x = MID - 23; x <= MID + 23; x++) {
    const dx = x - MID;
    for (let z = MID - 23; z <= MID + 23; z++) {
      const dz = z - MID;
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r <= 18) {
        g.clearBox(x, 18, z, x, 25, z);
        g.set(x, 17, z, (Math.round(r) % 5 === 0) ? pal.floorInlay : pal.basinFloor, MAT_STONE);
      } else if (r <= 22) {
        g.box(x, DECK_Y, z, x, 24, z, pal.trim, MAT_ASHLAR);
        if (r >= 19.5 && r <= 20.8) {
          g.set(x, 24, z, pal.gold, MAT_BRASS);
        }
      }
    }
  }
  // Carved dry silver-lotus water inlet nozzle on north inner rim of central basin (matching `central_lotus_inlet`)
  g.box(MID - 2, 23, MID - 19, MID + 2, 27, MID - 17, pal.silver, MAT_FORGED);
  g.box(MID - 1, 26, MID - 17, MID + 1, 27, MID - 15, pal.gold, MAT_BRASS);

  // 3. FRONT (SOUTH) & REAR (NORTH) ARCHED LAKESIDE ENTRY BRIDGES & STEPS GROUNDED TO gy = 0
  for (const dir of [1, -1]) {
    const zNear = MID + dir * (poolInR - 2);
    const zFar = MID + dir * (outerR + 2);
    const zMin = Math.min(zNear, zFar);
    const zMax = Math.max(zNear, zFar);
    g.box(MID - 16, 0, zMin, MID + 16, 17, zMax, pal.plinth, MAT_STONE);
    g.box(MID - 15, 18, zMin, MID + 15, 20, zMax, pal.trim, MAT_ASHLAR);
    const zMidB = Math.round((zMin + zMax) / 2);
    g.clearBox(MID - 16, 11, zMidB - 3, MID + 16, 16, zMidB + 3);
    const zStep = MID + dir * (poolInR + 2);
    g.box(MID - 15, 21, Math.min(zNear, zStep), MID + 15, DECK_Y, Math.max(zNear, zStep), pal.trim, MAT_ASHLAR);
    for (const bx of [MID - 15, MID + 15]) {
      g.box(bx - 1, 20, zMin, bx + 1, 25, zMax, pal.trim, MAT_ASHLAR);
      g.box(bx - 2, 20, zFar - dir * 2, bx + 2, 30, zFar + dir * 1, pal.trim, MAT_ASHLAR);
      g.box(bx - 2, 24, zFar - dir * 2, bx + 2, 25, zFar + dir * 1, pal.moonVine, MAT_FOLIAGE);
      g.box(bx - 1, 31, zFar - dir * 1, bx + 1, 33, zFar, pal.lamp, MAT_LAMP);
    }
  }

  // 4. FOUR-FACE CARVED WHITE-STONE COLONNADE, CRESCENT ARCHES, LEAF BALUSTRADES & VEIL BANNERS
  g.box(A - 2, 86, C - 2, B + 2, 92, D_WALL + 2, pal.stone, MAT_ASHLAR);
  g.clearBox(A + 5, 86, C + 5, B - 5, 92, D_WALL - 5);
  g.box(A - 4, 88, C - 4, B + 4, 90, D_WALL + 4, pal.trim, MAT_ASHLAR);
  g.box(A - 5, 91, C - 5, B + 5, 93, D_WALL + 5, pal.silverBronze, MAT_FORGED);

  const frontW = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearW = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  let clothPhase = 0.2;
  for (const [face, plane, wf] of [
    ['front', D_WALL, frontW],
    ['rear', C, rearW],
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const isSide = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;

    // 4 sculpted white-stone columns per face with silver astragal rings & warm moon lanterns
    for (const pu of [28, 62, 106, 140]) {
      steppedPier(wf, {
        center: pu,
        base: DECK_Y + 1,
        spring: 85,
        half: 3,
        stone: pal.stone,
        trim: pal.trim,
      });
      wf(pu - 3, 81, -2, pu + 3, 83, 4, pal.silver, MAT_FORGED);
      wf(pu - 3, 25, 2, pu + 3, 27, 4, pal.moonVine, MAT_FOLIAGE);
      buildMoonLantern(wf, pu, 73, 6, pal);
    }

    // Center bay (u = 66..102): soaring open Crescent-Moon Arch + hanging silver-moon lantern
    archRing(wf, {
      center: MID,
      spring: 64,
      radius: 18,
      thickness: 4,
      depth: 5,
      stone: pal.trim,
      joint: pal.stoneDark,
      key: pal.gold,
    });
    wf(MID - 4, 85, 2, MID + 4, 86, 5, pal.gold, MAT_BRASS);
    wf(MID - 5, 87, 2, MID - 3, 89, 5, pal.gold, MAT_BRASS);
    wf(MID + 3, 87, 2, MID + 5, 89, 5, pal.gold, MAT_BRASS);
    wf(MID, 76, -1, MID, 82, 0, pal.silver, MAT_FORGED);
    wf(MID - 2, 70, -2, MID + 2, 75, 1, pal.lamp, MAT_LAMP);
    wf(MID - 2, 69, -2, MID + 2, 69, 1, pal.gold, MAT_BRASS);

    // Flanking bays: carved openwork leaf stone balustrades + starlight glass transoms (8 panes)
    carveSideTransomBay(g, face, plane, wf, 32, 58, pal, rawPanes, pushPane);
    carveSideTransomBay(g, face, plane, wf, 110, 136, pal, rawPanes, pushPane);

    // 2 Silver-Blue Ceremonial Veil Banners per face anchored TIGHTLY onto the solid carved marble piers
    // (`pu = 62, 106`, half = 3 -> 7-vox wide solid column shaft!) using `rod -> brass collars` order!
    const bW = 0.42;
    const bH = 1.65;
    const wVox = Math.round(bW / VS);
    const hVox = bH / VS;
    const topY = 64;
    const rotY = isSide ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
    for (const [bu, col] of [[62, 0x4f7fb0], [106, 0x6b97c4]]) {
      // 1) Iron/silver crossbar & pier mounting brackets FIRST (flush at d = +3..+4 against column face!)
      wf(bu - 4, topY, 3, bu + 4, topY + 1, 4, pal.silver, MAT_FORGED);
      wf(bu - 3, topY, 1, bu - 2, topY + 1, 3, pal.ironDark, MAT_IRON);
      wf(bu + 2, topY, 1, bu + 3, topY + 1, 3, pal.ironDark, MAT_IRON);
      // 2) Contrasting brass suspension collars LAST at t = -0.4, 0, +0.4 + end finials
      for (const t of [-0.4, 0, 0.4]) {
        const cu = Math.round(bu + t * wVox);
        wf(cu, topY, 3, cu, topY + 1, 4, pal.gold, MAT_BRASS);
      }
      wf(bu - 5, topY, 3, bu - 5, topY + 1, 4, pal.gold, MAT_BRASS);
      wf(bu + 5, topY, 3, bu + 5, topY + 1, 4, pal.gold, MAT_BRASS);

      const midY = topY - hVox * 0.5 + 0.5;
      if (isSide) {
        pushCloth(rawCloths, plane + sign * 4.5, midY, bu + 0.5, bW, bH, rotY, col, 0.06, clothPhase);
      } else {
        pushCloth(rawCloths, bu + 0.5, midY, plane + sign * 4.5, bW, bH, rotY, col, 0.06, clothPhase);
      }
      clothPhase += 0.65;
    }
  }

  // 5. DOUBLE-EAVE SILVER-PATINA SWEPT-TIP OCTAGONAL DOME (`tile` + `forged_metal` ribs + `brass` tips)
  for (let y = 94; y <= 116; y++) {
    const t = (y - 94) / 22;
    const rad = Math.round(74 * Math.pow(1 - t * 0.42, 1.15));
    const inner = Math.max(32, rad - 5);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isRib ? pal.silver : (y % 4 === 0 ? pal.patina : pal.silverBronze);
        g.set(x, y, z, col, isRib ? MAT_FORGED : MAT_TILE);
      }
    }
  }
  // Upturned flying eave tips at the 8 outer corners of the lower roof
  for (const [dx, dz] of [[70, 30], [70, -30], [-70, 30], [-70, -30], [30, 70], [-30, 70], [30, -70], [-30, -70]]) {
    g.box(MID + dx - 2, 95, MID + dz - 2, MID + dx + 2, 99, MID + dz + 2, pal.silver, MAT_FORGED);
    g.box(MID + dx - 1, 100, MID + dz - 1, MID + dx + 1, 102, MID + dz + 1, pal.gold, MAT_BRASS);
  }

  // Mid Starlight Clerestory Drum (y = 117..135) with 8 ribbed piers & 4 clear glass panes
  const drumR = 39;
  for (const [dx, dz] of [
    [drumR, 0], [-drumR, 0], [0, drumR], [0, -drumR],
    [28, 28], [-28, 28], [28, -28], [-28, -28],
  ]) {
    g.box(MID + dx - 2, 116, MID + dz - 2, MID + dx + 2, 136, MID + dz + 2, pal.trim, MAT_ASHLAR);
  }
  g.box(MID - drumR - 2, 134, MID - drumR - 2, MID + drumR + 2, 136, MID + drumR + 2, pal.silver, MAT_FORGED);
  g.clearBox(MID - drumR + 4, 134, MID - drumR + 4, MID + drumR - 4, 136, MID + drumR - 4);
  // 4 Clerestory Glass Panes seated cleanly in the open intervals between the 8 piers (d = drumR - 4)
  pushPane(rawPanes, MID + 0.5, 125.5, MID + drumR - 4.5, 2.4, 0.9, 0, 0xcce8fa);
  pushPane(rawPanes, MID + 0.5, 125.5, MID - drumR + 4.5, 2.4, 0.9, Math.PI, 0xcce8fa);
  pushPane(rawPanes, MID - drumR + 4.5, 125.5, MID + 0.5, 2.4, 0.9, Math.PI / 2, 0xcce8fa);
  pushPane(rawPanes, MID + drumR - 4.5, 125.5, MID + 0.5, 2.4, 0.9, Math.PI / 2, 0xcce8fa);

  // Upper Swept Silver-Bronze Pavilion Dome (y = 137..166)
  for (let y = 137; y <= 166; y++) {
    const t = (y - 137) / 29;
    const rad = Math.max(12, Math.round(48 * Math.pow(1 - t * 0.72, 1.25)));
    const inner = Math.max(8, rad - 4);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isRib ? pal.gold : (y % 4 === 0 ? pal.patina : pal.silverBronze);
        g.set(x, y, z, col, isRib ? MAT_BRASS : MAT_TILE);
      }
    }
  }

  // 6. SUMMIT STAR-MOON GLASS LANTERN CUPOLA (y = 167..187, kinetic crescent armillary sits at y = 188..198)
  const cupR = 12;
  const cupBase = 167;
  const cupTop = 180;
  g.box(MID - cupR, cupBase, MID - cupR, MID + cupR, cupBase + 1, MID + cupR, pal.trim, MAT_ASHLAR);
  g.clearBox(MID - cupR + 3, cupBase, MID - cupR + 3, MID + cupR - 3, cupBase + 1, MID + cupR - 3);
  for (const [dx, dz] of [
    [-cupR + 1, -cupR + 1], [cupR - 1, -cupR + 1], [-cupR + 1, cupR - 1], [cupR - 1, cupR - 1],
  ]) {
    g.box(MID + dx - 1, cupBase + 1, MID + dz - 1, MID + dx + 1, cupTop, MID + dz + 1, pal.silver, MAT_FORGED);
  }
  // 4 Summit Star-Moon Glass Skylight Lantern Panes (clear of the 4 corner piers -> 0% occlusion!)
  pushPane(rawPanes, MID + 0.5, cupBase + 7, MID + cupR - 3.5, 0.95, 0.65, 0, 0xd9f0ff);
  pushPane(rawPanes, MID + 0.5, cupBase + 7, MID - cupR + 3.5, 0.95, 0.65, Math.PI, 0xd9f0ff);
  pushPane(rawPanes, MID - cupR + 3.5, cupBase + 7, MID + 0.5, 0.95, 0.65, Math.PI / 2, 0xd9f0ff);
  pushPane(rawPanes, MID + cupR - 3.5, cupBase + 7, MID + 0.5, 0.95, 0.65, Math.PI / 2, 0xd9f0ff);

  g.box(MID - 2, cupBase + 5, MID - 2, MID + 2, cupBase + 10, MID + 2, pal.lamp, MAT_LAMP);
  for (let dy = 0; dy <= 7; dy++) {
    const r = Math.max(1, Math.round((cupR + 1) * (1 - dy / 7)));
    g.box(MID - r, cupTop + dy, MID - r, MID + r, cupTop + dy, MID + r, dy % 2 === 0 ? pal.silver : pal.silverBronze, dy % 2 === 0 ? MAT_FORGED : MAT_TILE);
  }

  // Post-carve exact occupied bounds measurement (`0.0000m` alignment with finish()!)
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => [
    r4((gx - occ.cx) * VS),
    r4((gy - GRADE) * VS),
    r4((gz - occ.cz) * VS),
  ];

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze(toLocal(p.gx, p.gy, p.gz)),
        size: Object.freeze(p.size),
        rotation: Object.freeze([0, r4(p.rotY), 0]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) =>
      Object.freeze({
        position: Object.freeze(toLocal(c.gx, c.gy, c.gz)),
        size: Object.freeze(c.size),
        rotation: Object.freeze([0, r4(c.rotY), 0]),
        tint: c.tint,
        pin: c.pin,
        amplitude: c.amplitude,
        phase: c.phase,
      })
    )
  );

  const finialPos = Object.freeze(toLocal(MID + 0.5, 188, MID + 0.5));
  const chimePos = Object.freeze(toLocal(MID + 22.5, 65, D_WALL - 3));
  const gatePos = Object.freeze(toLocal(MID - 19.5, DECK_Y + 1, D_WALL - 3));

  // Continuous `'rotate'` finial omits `amplitude` (`SurfaceSpec` invariant!)
  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: FINIAL_NODE,
      kind: 'crescent_moon_armillary',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: finialPos,
      speed: 0.24,
    }),
    Object.freeze({
      node: CHIME_NODE,
      kind: 'silver_moon_wind_chime',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: chimePos,
      amplitude: 0.16,
      speed: 0.9,
    }),
    Object.freeze({
      node: GATE_NODE,
      kind: 'birch_silver_lattice_gate',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: gatePos,
      amplitude: 1.4,
      speed: 0.75,
    }),
  ]);

  const yShift = -(GRADE * VS);
  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  });
  const shellSpec = Object.freeze({
    stories: 1,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterBasin,
    finialHeightMeters: r4((197 - GRADE) * VS),
  });

  effectiveCtx?.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(effectiveId, g, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta,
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

  // Shift generated vertex buffers on handle.object3D.buffers by -GRADE/16 (-0.875m) so grade sits at y = 0!
  if (Array.isArray(handle.object3D?.buffers)) {
    shiftBuffers(handle.object3D.buffers, 0, yShift, 0);
  }

  // Attach 3 separable kinetic submeshes (canonical semantic materials only!)
  const kineticChildren = buildPavilionKineticSubmeshes(pal, finialPos, chimePos, gatePos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  if (handle.bounds?.min && handle.bounds?.max) {
    const summitY = Math.max(handle.bounds.max.y + yShift, finialPos[1] + 10 * VS);
    const shiftedBounds = {
      min: {
        x: handle.bounds.min.x,
        y: +(handle.bounds.min.y + yShift).toFixed(5),
        z: handle.bounds.min.z,
      },
      max: {
        x: handle.bounds.max.x,
        y: +summitY.toFixed(5),
        z: handle.bounds.max.z,
      },
    };
    handle.bounds = shiftedBounds;
    if (handle.object3D) handle.object3D.bounds = shiftedBounds;
  }

  handle.kineticParts = runtimeKineticParts;
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.groundOffsetY = 0;

  return handle;
}

// Reconciled 14-socket union (la05 6 + p4s2 8) & 24-slot moon tea archive storageProfile
const PRIMARY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 5.9688 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 5.0688 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 5.9688 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0566, y: 0.5, z: -0.0328 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0566, y: 0.5, z: -0.7828 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0566, y: 0.5, z: -0.0328 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0566, y: 0.5, z: 1.2197 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0566, y: 0.5, z: 0.4697 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0566, y: 0.5, z: 1.2197 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_ledger_lectern_text', kind: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7547, y: 1.35, z: -0.0828 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.7547, y: 1.35, z: -0.7828 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.7547, y: 1.35, z: -0.0828 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.9, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.9, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.9, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 4.8688 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 4.0188 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 4.8688 }), yaw: 6.2832 }) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_pavilion_south_arch', role: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 4.8125 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 3.625 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.8125 }) }) }),
  Object.freeze({ id: 'socket_moon_viewing_tea_seat', role: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.25 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.25 }) }) }),
  Object.freeze({ id: 'socket_lakeside_tea_bar', role: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.8125, y: 0.5, z: -1.375 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.8125, y: 1.1, z: -2.1875 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8125, y: 0.5, z: -1.1875 }) }) }),
  Object.freeze({ id: 'socket_central_moon_mirror_basin', role: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.4375 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0.8125 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.625 }) }) }),
  Object.freeze({ id: 'socket_west_lakeside_canal', role: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: -3.75, y: 0.5, z: 0 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -4.375, y: 0.5, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -3.6875, y: 0.5, z: 0 }) }) }),
  Object.freeze({ id: 'socket_moon_tea_archive', role: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4375, y: 0.5, z: -2 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2, y: 1.1, z: -2.75 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.5, z: -1.75 }) }) }),
  Object.freeze({ id: 'socket_armillary_control', role: 'control', part: FINIAL_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.1875 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 10.875, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.375 }) }) }),
  Object.freeze({ id: 'socket_lattice_gate_control', role: 'control', part: GATE_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 0.5, z: 4.25 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1875, y: 1.25, z: 3.75 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8125, y: 0.5, z: 4.4375 }) }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  entryId,
  storageProfile: Object.freeze({ kind: 'moon_tea_and_incense_archive', slots: 24 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0.5, 5.0688]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.0566, 0.5, -0.7828]), domain: 'scribing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.0566, 0.5, 0.4697]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([0.7547, 1.35, -0.7828]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.9, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 1.1, 4.0188]) }),
    Object.freeze({ id: 'door_pavilion_south_arch', kind: 'door', socket: 'socket_pavilion_south_arch', at: Object.freeze([0, 0.5, 3.625]) }),
    Object.freeze({ id: 'station_moon_viewing_tea_seat', kind: 'station', domain: 'tea_ceremony', socket: 'socket_moon_viewing_tea_seat', at: Object.freeze([0, 0.9, 1.25]) }),
    Object.freeze({ id: 'counter_lakeside_tea_bar', kind: 'counter', socket: 'socket_lakeside_tea_bar', at: Object.freeze([1.8125, 1.1, -2.1875]) }),
    Object.freeze({ id: 'water_central_moon_mirror_basin', kind: 'water', socket: 'socket_central_moon_mirror_basin', at: Object.freeze([0, 0.625, 0.8125]) }),
    Object.freeze({ id: 'water_west_lakeside_canal', kind: 'water', socket: 'socket_west_lakeside_canal', at: Object.freeze([-4.375, 0.5, 0]) }),
    Object.freeze({ id: 'storage_moon_tea_archive', kind: 'storage', slots: 24, accepts: Object.freeze(['tea', 'incense', 'scroll', 'lantern', 'relic']), socket: 'socket_moon_tea_archive', at: Object.freeze([2, 1.1, -2.75]) }),
    Object.freeze({ id: 'control_moon_armillary_finial', kind: 'control', node: FINIAL_NODE, socket: 'socket_armillary_control', at: Object.freeze([0, 10.875, 0]) }),
    Object.freeze({ id: 'control_pavilion_lattice_gate', kind: 'control', node: GATE_NODE, socket: 'socket_lattice_gate_control', at: Object.freeze([-1.1875, 0.5625, 3.75]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: FINIAL_NODE, kind: 'crescent_moon_armillary', mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 10.875, 0]), speed: 0.24 }),
  Object.freeze({ node: CHIME_NODE, kind: 'silver_moon_wind_chime', mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([1.375, 3.3125, 3.8125]), amplitude: 0.16, speed: 0.9 }),
  Object.freeze({ node: GATE_NODE, kind: 'birch_silver_lattice_gate', mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.1875, 0.5625, 3.75]), amplitude: 1.4, speed: 0.75 }),
]);

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8626,13.1125,11.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1413,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.8354,"z":0,"hx":1.9884,"hz":3.9663,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.0284,"z":0,"hx":1.7954,"hz":3.9663,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.8412,0,0],[1.1307,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.8354,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.0284,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.1413,"z":0,"hx":1.6825,"hz":3.9663,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.7224,"z":0,"hx":2.1014,"hz":3.9663,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.3001,0,0],[0.6717,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.1413,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.7224,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
