/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_lattice_flora_conservatory.js
 * Unified Single Gold Version (Batch L2-Arch #19) — Whitebirch Sylvan Capital Core Plaza:
 * `c9_cap_wb_lattice_flora_conservatory` (Lattice Flora Conservatory / 花窗温室馆)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `soil`, `silk`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal coursed Whitebirch pale limestone ashlar (`xy`/`zy`), undulating mossy plinth
 *   apron (`foliage`), 4 facades with high-relief arched filigree lattice windows, overflowing
 *   terracotta flower troughs, wrap-around 2nd-floor aerial flower galleries with carved corbels,
 *   articulated radial-ribbed patinated copper roof deck (`tile` + `brass` seams), soaring
 *   12-rib bronze botanical glass dome with octagonal lantern cupola, and continuous walkable
 *   L-shaped solid oak staircase (`rise=2, run=4, w=16`).
 * - Dry closed-shell central white-marble botanical mist-basin & irrigation rim (`0` baked
 *   water voxels, pure-data `fluidContainers`).
 * - Zero occluded `glassPanes` authored natively (rectangular panes strictly below `springY`
 *   in open air behind `d = -1` lattice mullions; dome & cupola panes cleanly framed).
 * - Zero floating `clothParts`: 6 botanical crest banners anchored directly onto solid front
 *   & rear stepped piers with dark `iron` rods stamped FIRST and contrasting `brass` collars
 *   stamped LAST at `t = -0.4, 0, +0.4` (`pin gap === 0`, zero runtime sanitizer hack needed!).
 * - Full unified `interactionSockets`, `atomicSpec.ports`, `roomKit`, and frozen 10-field
 *   pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_wb_lattice_flora_conservatory';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const OLD_VS = 5 / 64;
const SCALE = 0.94;
const PROP_SCALE = SCALE / (OLD_VS / VS); // 0.752
const W = 192;
const H = 216;
const D = 156;

const A = 20;
const B = 180;
const C = 22;
const D_WALL = 138;
const MID = 100;
const ZMID = 80;
const GRADE = 14;
const FLOOR2 = 64;
const PLATE = 114;

const sc = (v) => Math.round(v * SCALE);
const S_A = sc(A);
const S_B = sc(B);
const S_C = sc(C);
const S_D_WALL = sc(D_WALL);
const S_MID = sc(MID);
const S_GRADE = sc(GRADE); // 13 -> -0.8125m
const S_FLOOR2 = sc(FLOOR2);
const S_PLATE = sc(PLATE);

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const ORIGIN_Y = -(S_GRADE * VS); // -0.8125m
const STORY1_H_M = r4((FLOOR2 - 2 - GRADE) * SCALE * VS); // 2.82m
const STORY2_H_M = r4((PLATE - FLOOR2) * SCALE * VS); // 2.9375m

export const facadePlan = Object.freeze({
  a: S_A,
  b: S_B,
  c: S_C,
  d: S_D_WALL,
  mid: S_MID,
  grade: S_GRADE,
  plate: S_PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.375,
  depthM: 8.0625,
  storeyHeightsM: Object.freeze([STORY1_H_M, STORY2_H_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5875,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'botanical_lattice_portico_facade', planeCoordM: 4.0313, normal: Object.freeze([0, 0, 1]), spanM: 10.375, flushFace: false, cornerType: 'stepped_vine_pier_corner' }),
    Object.freeze({ side: 'rear', kind: 'botanical_garden_rear_facade', planeCoordM: -4.0313, normal: Object.freeze([0, 0, -1]), spanM: 10.375, flushFace: false, cornerType: 'stepped_vine_pier_corner' }),
    Object.freeze({ side: 'left', kind: 'aerial_flower_gallery_flank', planeCoordM: -5.1875, normal: Object.freeze([-1, 0, 0]), spanM: 8.0625, flushFace: false, cornerType: 'three_bay_conservatory_flank' }),
    Object.freeze({ side: 'right', kind: 'aerial_flower_gallery_flank', planeCoordM: 5.1875, normal: Object.freeze([1, 0, 0]), spanM: 8.0625, flushFace: false, cornerType: 'three_bay_conservatory_flank' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'grand_botanical_conservatory_portal', at: Object.freeze([0, 0, 3.9057]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(24 * SCALE * VS), clearHeightM: r4(40 * SCALE * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_lattice_flora_conservatory', minX: -5.1875, maxX: 5.1875, minZ: -4.0313, maxZ: 4.0313, baseY: ORIGIN_Y, topY: 0, profile: 'whitebirch_limestone_conservatory_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'whitebirch_conservatory_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_whitebirch_moss_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([ORIGIN_Y, 0.125]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'conservatory_limestone_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_pale_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.125, r4((S_PLATE - S_GRADE) * VS)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_conservatory_cupola_beacon', kind: 'cupola_beacon', at: Object.freeze([0, 10.625, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 10.625 }),
    Object.freeze({ id: 'fix_central_botanical_mist_basin', kind: 'dry_irrigation_basin', at: Object.freeze([0, 0.5625, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.5625 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'lattice_flora_conservatory',
  name: '花窗温室馆',
  nameEn: 'Lattice Flora Conservatory',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: S_GRADE,
  plate: S_PLATE,
  plan: Object.freeze([S_A, S_B, S_C, S_D_WALL]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'conservatory_central_mist_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 280,
    spillRimY: 0.5288,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'conservatory_central_mist_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.5288, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.72,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  fluidContainers,
  storyHeightsMeters: Object.freeze([STORY1_H_M, STORY2_H_M]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: r4((D_WALL - ZMID) * SCALE * VS),
    widthMeters: r4(24 * SCALE * VS),
    heightMeters: r4(40 * SCALE * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_botanical_exhibition_hall',
      name: '一层繁花温室展厅与中央石花坛步道',
      story: 1,
      floorY: 0,
      ceilingY: STORY1_H_M,
      bounds: Object.freeze({
        minX: r4((A + 5 - MID) * SCALE * VS),
        maxX: r4((B - 5 - MID) * SCALE * VS),
        minZ: r4((C + 5 - ZMID) * SCALE * VS),
        maxZ: r4((D_WALL - 5 - ZMID) * SCALE * VS),
      }),
    }),
    Object.freeze({
      id: 'second_aerial_flora_gallery_breeding_loft',
      name: '二层环廊奇花标本与育种阁',
      story: 2,
      floorY: r4((FLOOR2 - GRADE) * SCALE * VS),
      ceilingY: r4((PLATE - GRADE) * SCALE * VS),
      bounds: Object.freeze({
        minX: r4((A + 5 - MID) * SCALE * VS),
        maxX: r4((B - 5 - MID) * SCALE * VS),
        minZ: r4((C + 5 - ZMID) * SCALE * VS),
        maxZ: r4((D_WALL - 5 - ZMID) * SCALE * VS),
      }),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthogonalAshlar(hex, plane = 'xy', courseH = 8, blockW = 20) {
  const t0 = shiftHex(hex, -9);
  const t1 = shiftHex(hex, -3);
  const t2 = hex;
  const t3 = shiftHex(hex, 7);
  const mortar = shiftHex(hex, -17);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const u = plane === 'zy' ? z : x;
    const uShift = u + (cy & 1) * (blockW >> 1);
    if (uShift % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeScaledGridProxy(g, colorMatMap = null) {
  const clamp = (v, hi) => Math.max(0, Math.min(hi, v));
  const maxX = g.dimX - 1;
  const maxY = g.dimY - 1;
  const maxZ = g.dimZ - 1;
  const lo = (v, hi) => clamp(Math.floor(v * SCALE), hi);
  const hi = (v, maxDim) => clamp(Math.floor((v + 1) * SCALE) - 1, maxDim);
  return {
    dimX: 200,
    dimY: 228,
    dimZ: 160,
    voxelSize: VS,
    box(x0, y0, z0, x1, y1, z1, color, key) {
      if (color === 0) return this.clearBox(x0, y0, z0, x1, y1, z1);
      const ax = lo(Math.min(x0, x1), maxX);
      const bx = hi(Math.max(x0, x1), maxX);
      const ay = lo(Math.min(y0, y1), maxY);
      const by = hi(Math.max(y0, y1), maxY);
      const az = lo(Math.min(z0, z1), maxZ);
      const bz = hi(Math.max(z0, z1), maxZ);
      if (ax > bx || ay > by || az > bz) return;
      const matKey = key || (colorMatMap ? colorMatMap.get(color) : undefined) || MAT_ASHLAR;
      g.box(ax, ay, az, bx, by, bz, color, matKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const ax = lo(Math.min(x0, x1), maxX);
      const bx = hi(Math.max(x0, x1), maxX);
      const ay = lo(Math.min(y0, y1), maxY);
      const by = hi(Math.max(y0, y1), maxY);
      const az = lo(Math.min(z0, z1), maxZ);
      const bz = hi(Math.max(z0, z1), maxZ);
      if (ax > bx || ay > by || az > bz) return;
      g.clearBox(ax, ay, az, bx, by, bz);
    },
    set(x, y, z, color, key) {
      this.box(x, y, z, x, y, z, color, key);
    },
    clear(x, y, z) {
      this.clearBox(x, y, z, x, y, z);
    },
    pruneFloatingVoxels(opts) {
      return g.pruneFloatingVoxels(opts);
    },
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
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
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

// Arched filigree lattice window: glassPane strictly BELOW springY at d = -3.2 behind d = -1 mullions (0 occluded!)
function carveLatticeArchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, addFlowerTrough) {
  const wf = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 9);
  const springY = v1 - archR;

  for (let u = u0; u <= u1; u += 2) {
    const uEnd = Math.min(u1, u + 1);
    const du = (u + uEnd) / 2 - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, uEnd);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, uEnd, topY, zB);
    }
    wf(u, topY + 1, 0, uEnd, topY + 3, 4, pal.trim, MAT_ASHLAR);
  }

  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, MAT_BRASS);
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim, MAT_ASHLAR);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.stone, MAT_ASHLAR);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.stone, MAT_ASHLAR);

  // Exterior filigree lattice mullions strictly at d = -1 (leaving d = -3.2 open air!)
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -1, uMid, v1 - 1, -1, pal.lattice, MAT_TIMBER);
  wf(u0, vMid, -1, u1, vMid, -1, pal.lattice, MAT_TIMBER);
  wf(u0, springY, -1, u1, springY, -1, pal.lattice, MAT_TIMBER);
  wf(uMid - 1, springY - 1, -1, uMid + 1, springY + 1, 0, pal.bronze, MAT_BRASS);

  // Warm interior conservatory grow-lantern glow at d = -5
  wf(uMid - 2, springY + 1, -5, uMid + 2, springY + 2, -5, pal.lamp, MAT_LAMP);

  if (addFlowerTrough) {
    wf(u0 - 1, v0 - 6, 2, u1 + 1, v0 - 3, 6, pal.terracotta, MAT_STONE);
    wf(u0, v0 - 3, 2, u1, v0 - 2, 6, pal.soil, MAT_SOIL);
    wf(u0, v0 - 2, 3, u1, v0, 6, pal.leaf, MAT_FOLIAGE);
    for (let u = u0 + 2; u <= u1 - 2; u += 6) {
      const idx = Math.floor((u - u0) / 6) % 3;
      const fCol = idx === 0 ? pal.flowerRose : (idx === 1 ? pal.flowerGold : pal.flowerLilac);
      wf(u, v0, 4, u + 1, v0 + 1, 6, fCol, MAT_SILK);
    }
  }

  // Strictly below springY in open air at d = -3.2 (0 occluded!)
  const paneY0 = v0 + 1;
  const paneY1 = springY - 1;
  const uCenter = (u0 + u1 + 1) * 0.5;
  const vCenter = (paneY0 + paneY1 + 1) * 0.5;
  const spanW = (u1 - u0 - 1) * OLD_VS;
  const spanH = (paneY1 - paneY0) * OLD_VS;
  const depthPlane = plane - sign * 3.2 + 0.5;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0xbceae6);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, sign > 0 ? 0 : Math.PI, 0xbceae6);
  }
}

function buildGardenLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.bronze, MAT_FORGED);
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.bronze, MAT_BRASS);
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, MAT_LAMP);
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, MAT_IRON);
}

function addClimbingVine(wf, uCenter, v0, v1, dOut, pal) {
  wf(uCenter, v0, dOut, uCenter + 1, v1, dOut + 1, pal.leafDark, MAT_FOLIAGE);
  for (let v = v0 + 6; v <= v1 - 6; v += 14) {
    const side = ((v - v0) % 28 === 0) ? -1 : 1;
    wf(uCenter + side, v, dOut, uCenter + side + 1, v + 3, dOut + 1, pal.leaf, MAT_FOLIAGE);
    wf(uCenter + side, v + 1, dOut + 1, uCenter + side, v + 2, dOut + 2, ((v - v0) % 28 === 0) ? pal.flowerRose : pal.flowerLilac, MAT_SILK);
  }
}

// Anchored botanical banner on solid stepped piers: iron bar FIRST, brass collars LAST at t = -0.4, 0, +0.4
function mountConservatoryBanner(g, face, plane, uCenter, rodY, banWUnits, banHUnits, tint, pal, rawCloths) {
  const wf = typedWallFrame(g, face, plane, MAT_IRON);
  const halfU = Math.ceil(banWUnits * 0.5) + 1;
  const sign = face === 'rear' ? -1 : 1;
  // Iron bracket + crossbar FIRST flush onto solid stepped pier (d = 1..5, above balcony rail y = 76)
  wf(uCenter - 1, rodY - 1, 1, uCenter + 1, rodY + 1, 5, pal.iron, MAT_IRON);
  wf(uCenter - halfU, rodY, 3, uCenter + halfU, rodY + 1, 5, pal.iron, MAT_IRON);
  // Contrasting brass collars LAST at exact pin coordinates t = -0.4, 0, +0.4
  for (const t of [-0.4, 0, 0.4]) {
    const ux = Math.round(uCenter + t * banWUnits);
    wf(ux, rodY - 1, 4, ux, rodY + 2, 5, pal.gold, MAT_BRASS);
  }
  const topY = rodY + 0.5;
  rawCloths.push({
    gx: uCenter + 0.5,
    gy: topY - banHUnits * 0.5,
    gz: plane + sign * 5.0 + 0.5,
    size: [banWUnits * OLD_VS, banHUnits * OLD_VS],
    yaw: face === 'rear' ? Math.PI : 0,
    tint,
    pin: 'top',
    amplitude: 0.056,
  });
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const isFar = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;
  const realGrid = grid(W, H, D, VS);
  const colorMatMap = new Map();
  const g = makeScaledGridProxy(realGrid, colorMatMap);

  const p = (kind, hex) => (!isFar ? paint(kind, hex) : hex);
  const pal = {
    plinth: p('ashlar', 0xd2cdc2),
    stoneXY: !isFar ? makeOrthogonalAshlar(0xeae5da, 'xy', 8, 20) : 0xeae5da,
    stoneZY: !isFar ? makeOrthogonalAshlar(0xeae5da, 'zy', 8, 20) : 0xeae5da,
    stone: p('ashlar', 0xeae5da),
    stoneDark: p('ashlar', 0xc5beb0),
    trim: p('ashlar', 0xf6f2e8),
    plaster: p('plaster', 0xf0ebe1),
    lattice: p('timber', 0x584434),
    timber: p('timber', 0x73563c),
    timberLight: p('timber', 0x8e6d4d),
    floorLight: p('ashlar', 0xdcd6c8),
    floorMoss: p('ashlar', 0x9cb094),
    terracotta: p('ashlar', 0xb8684b),
    soil: p('plaster', 0x4b382a),
    leaf: p('thatch', 0x3e7e46),
    leafDark: p('thatch', 0x275630),
    leafBright: p('thatch', 0x62a456),
    flowerRose: p('silk', 0xdb5e76),
    flowerGold: p('silk', 0xe8bc4c),
    flowerLilac: p('silk', 0xa075c7),
    iron: p('metal', 0x2b3036),
    bronze: p('metal', 0x4e6b5e),
    copper: p('tile', 0x437c6d),
    copperLight: p('tile', 0x619e8e),
    gold: p('metal', 0xddb658),
    lamp: 0xffe49e,
  };
  for (const [k, mk] of [
    ['plinth', MAT_STONE], ['stoneXY', MAT_ASHLAR], ['stoneZY', MAT_ASHLAR], ['stone', MAT_ASHLAR],
    ['stoneDark', MAT_ASHLAR], ['trim', MAT_ASHLAR], ['floorLight', MAT_ASHLAR], ['floorMoss', MAT_ASHLAR],
    ['terracotta', MAT_STONE], ['plaster', MAT_PLASTER],
    ['lattice', MAT_TIMBER], ['timber', MAT_TIMBER], ['timberLight', MAT_TIMBER],
    ['soil', MAT_SOIL],
    ['leaf', MAT_FOLIAGE], ['leafDark', MAT_FOLIAGE], ['leafBright', MAT_FOLIAGE],
    ['flowerRose', MAT_SILK], ['flowerGold', MAT_SILK], ['flowerLilac', MAT_SILK],
    ['iron', MAT_IRON], ['bronze', MAT_FORGED], ['copper', MAT_TILE], ['copperLight', MAT_TILE], ['gold', MAT_BRASS],
    ['lamp', MAT_LAMP],
  ]) {
    colorMatMap.set(pal[k], mk);
  }

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, yaw, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], yaw, tint });
  };

  // 1. Solid White-Stone Conservatory Foundation Plinth grounded 100% to gy = 0 + Undulating Moss Patina
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinth, MAT_STONE);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.trim, MAT_ASHLAR);
  if (!isFar) {
    for (let x = A - 4; x <= B + 4; x += 3) {
      const hS = 1 + Math.max(0, Math.round(Math.sin(x * 0.18) * 2));
      const hN = 1 + Math.max(0, Math.round(Math.cos(x * 0.16) * 2));
      g.box(x, 0, D_WALL + 4, x + 1, hS, D_WALL + 4, x % 6 === 0 ? pal.leafBright : pal.leaf, MAT_FOLIAGE);
      g.box(x, 0, C - 4, x + 1, hN, C - 4, x % 6 === 0 ? pal.leaf : pal.leafBright, MAT_FOLIAGE);
    }
    for (let z = C - 4; z <= D_WALL + 4; z += 3) {
      const hW = 1 + Math.max(0, Math.round(Math.sin(z * 0.17) * 2));
      const hE = 1 + Math.max(0, Math.round(Math.cos(z * 0.15) * 2));
      g.box(A - 4, 0, z, A - 4, hW, z + 1, pal.leaf, MAT_FOLIAGE);
      g.box(B + 4, 0, z, B + 4, hE, z + 1, pal.leafBright, MAT_FOLIAGE);
    }
  }

  // 2. Main 2-Story Perimeter Conservatory Walls (orthogonal XY/ZY coursed Whitebirch ashlar)
  g.box(A, GRADE + 1, D_WALL - 4, B, PLATE, D_WALL, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, B, PLATE, C + 4, pal.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + 4, PLATE, D_WALL, pal.stoneZY, MAT_ASHLAR);
  g.box(B - 4, GRADE + 1, C, B, PLATE, D_WALL, pal.stoneZY, MAT_ASHLAR);

  // Molded limestone belt course at Story 2 & cornice molding at PLATE
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.trim, MAT_ASHLAR);
  g.clearBox(A + 5, FLOOR2 - 3, C + 5, B - 5, FLOOR2, D_WALL - 5);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.trim, MAT_ASHLAR);
  g.box(A - 5, PLATE + 1, C - 5, B + 5, PLATE + 3, D_WALL + 5, pal.bronze, MAT_FORGED);
  g.clearBox(A + 5, PLATE - 2, C + 5, B - 5, PLATE + 3, D_WALL - 5);

  // 3. WALKABLE INTERIOR STORY 1: Floral Exhibition Hall + Central Dry Botanical Mist-Basin Planter
  for (let x = A + 5; x <= B - 5; x += 16) {
    for (let z = C + 5; z <= D_WALL - 5; z += 16) {
      const col = ((Math.floor(x / 16) + Math.floor(z / 16)) % 2 === 0) ? pal.floorLight : pal.floorMoss;
      g.box(x, GRADE, z, Math.min(B - 5, x + 15), GRADE, Math.min(D_WALL - 5, z + 15), col, MAT_ASHLAR);
    }
  }
  for (const [cx, cz] of [[66, 52], [134, 52], [66, 108], [134, 108]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinth, MAT_STONE);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.trim, MAT_ASHLAR);
    g.box(cx - 3, FLOOR2 - 4, cz - 3, cx + 3, FLOOR2 - 2, cz + 3, pal.bronze, MAT_BRASS);
    g.box(cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 3, cz + 3, pal.bronze, MAT_BRASS);
  }

  // Central Octagonal White-Marble Dry Botanical Mist-Basin Ring & Specimen Tree (0 baked water voxels!)
  for (let x = 84; x <= 116; x += 2) {
    for (let z = 66; z <= 94; z += 2) {
      const dx = Math.abs(x + 0.5 - MID);
      const dz = Math.abs(z + 0.5 - ZMID);
      if (dx + dz > 22) continue;
      const isOuterRim = dx >= 14 || dz >= 12 || dx + dz >= 20;
      const isInnerIsland = dx <= 7 && dz <= 6 && dx + dz <= 10;
      if (isOuterRim) {
        g.box(x, GRADE + 1, z, x + 1, GRADE + 9, z + 1, pal.trim, MAT_ASHLAR);
      } else if (isInnerIsland) {
        g.box(x, GRADE + 1, z, x + 1, GRADE + 8, z + 1, pal.soil, MAT_SOIL);
      } else {
        // Dry closed-shell basin floor (y = GRADE+1..GRADE+3, hollow rim above -> runtime water fills here!)
        g.box(x, GRADE + 1, z, x + 1, GRADE + 3, z + 1, pal.floorLight, MAT_STONE);
      }
    }
  }
  g.box(MID - 2, GRADE + 8, ZMID - 2, MID + 2, GRADE + 26, ZMID + 2, pal.timber, MAT_TIMBER);
  for (let dy = 0; dy <= 16; dy += 2) {
    const r = Math.max(3, 12 - Math.floor(dy * 0.55));
    const layerCol = dy < 6 ? pal.leafDark : (dy < 12 ? pal.leaf : pal.leafBright);
    for (let dx = -r; dx <= r; dx += 2) {
      for (let dz = -r; dz <= r; dz += 2) {
        if (dx * dx + dz * dz > r * r) continue;
        g.box(MID + dx, GRADE + 24 + dy, ZMID + dz, MID + dx + 1, GRADE + 25 + dy, ZMID + dz + 1, layerCol, MAT_FOLIAGE);
      }
    }
  }
  for (let angIdx = 0; angIdx < 8; angIdx += 1) {
    const ang = (angIdx / 8) * Math.PI * 2;
    const bx = MID + Math.round(Math.cos(ang) * 9);
    const bz = ZMID + Math.round(Math.sin(ang) * 9);
    const by = GRADE + 28 + (angIdx % 3) * 3;
    g.box(bx - 1, by, bz - 1, bx, by + 1, bz, angIdx % 2 === 0 ? pal.flowerRose : pal.flowerGold, MAT_SILK);
  }
  for (let angIdx = 0; angIdx < 8; angIdx += 1) {
    const ang = (angIdx / 8) * Math.PI * 2;
    const fx = MID + Math.round(Math.cos(ang) * 5);
    const fz = ZMID + Math.round(Math.sin(ang) * 5);
    g.box(fx - 1, GRADE + 8, fz - 1, fx + 1, GRADE + 12, fz + 1, pal.leafDark, MAT_FOLIAGE);
    g.box(fx, GRADE + 13, fz, fx + 1, GRADE + 13, fz + 1, angIdx % 2 === 0 ? pal.flowerRose : pal.flowerLilac, MAT_SILK);
  }

  for (const bx of [A + 8, B - 13]) {
    g.box(bx, GRADE + 1, 66, bx + 5, GRADE + 7, 94, pal.timber, MAT_TIMBER);
    for (const uz of [70, 80, 90]) {
      g.box(bx + 1, GRADE + 8, uz - 1, bx + 3, GRADE + 11, uz + 1, pal.terracotta, MAT_STONE);
      g.box(bx + 1, GRADE + 12, uz - 1, bx + 3, GRADE + 14, uz + 1, pal.leaf, MAT_FOLIAGE);
      g.set(bx + 2, GRADE + 15, uz, pal.flowerGold, MAT_SILK);
    }
  }

  // 4. WALKABLE INTERIOR STORY 2: Perimeter Mezzanine Aerial Gallery + Open Central Atrium + L-Staircase
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.floorLight, MAT_ASHLAR);
  g.clearBox(68, FLOOR2 - 2, 54, 132, FLOOR2, 106);
  g.box(67, FLOOR2 + 1, 53, 133, FLOOR2 + 2, 54, pal.trim, MAT_ASHLAR);
  g.box(67, FLOOR2 + 1, 106, 133, FLOOR2 + 2, 107, pal.trim, MAT_ASHLAR);
  g.box(67, FLOOR2 + 1, 53, 68, FLOOR2 + 2, 107, pal.trim, MAT_ASHLAR);
  g.box(132, FLOOR2 + 1, 53, 133, FLOOR2 + 2, 107, pal.trim, MAT_ASHLAR);
  g.box(67, FLOOR2 + 11, 53, 133, FLOOR2 + 12, 54, pal.bronze, MAT_BRASS);
  g.box(67, FLOOR2 + 11, 106, 133, FLOOR2 + 12, 107, pal.bronze, MAT_BRASS);
  g.box(67, FLOOR2 + 11, 53, 68, FLOOR2 + 12, 107, pal.bronze, MAT_BRASS);
  g.box(132, FLOOR2 + 11, 53, 133, FLOOR2 + 12, 107, pal.bronze, MAT_BRASS);
  for (let x = 72; x <= 128; x += 12) {
    g.box(x, FLOOR2 + 3, 53, x + 1, FLOOR2 + 10, 54, pal.bronze, MAT_FORGED);
    g.box(x, FLOOR2 + 3, 106, x + 1, FLOOR2 + 10, 107, pal.bronze, MAT_FORGED);
  }
  for (let z = 58; z <= 102; z += 12) {
    g.box(67, FLOOR2 + 3, z, 68, FLOOR2 + 10, z + 1, pal.bronze, MAT_FORGED);
    g.box(132, FLOOR2 + 3, z, 133, FLOOR2 + 10, z + 1, pal.bronze, MAT_FORGED);
  }

  g.clearBox(140, FLOOR2 - 2, 50, 155, PLATE - 2, 101);
  g.clearBox(138, FLOOR2 - 2, 32, 155, PLATE - 2, 49);
  g.clearBox(90, FLOOR2 - 2, 32, 137, PLATE - 2, 47);

  for (let s = 0; s < 13; s += 1) {
    const syTop = GRADE + 2 * (s + 1);
    const zMax = 101 - s * 4;
    const zMin = zMax - 3;
    g.box(140, GRADE + 1, zMin, 155, syTop - 1, zMax, pal.timber, MAT_TIMBER);
    g.box(140, syTop, zMin, 155, syTop, zMax, pal.timberLight, MAT_TIMBER);
    g.clearBox(140, syTop + 1, zMin, 155, PLATE - 2, zMax);
  }
  const midY = 40;
  g.box(138, GRADE + 1, 32, 155, midY - 1, 49, pal.timber, MAT_TIMBER);
  g.box(138, midY, 32, 155, midY, 49, pal.floorLight, MAT_ASHLAR);
  g.clearBox(138, midY + 1, 32, 155, PLATE - 2, 49);

  for (let s = 0; s < 12; s += 1) {
    const syTop = midY + 2 * (s + 1);
    const xMax = 137 - s * 4;
    const xMin = xMax - 3;
    const slabBot = s < 4 ? GRADE + 1 : syTop - 4;
    g.box(xMin, slabBot, 32, xMax, syTop - 1, 47, pal.timber, MAT_TIMBER);
    g.box(xMin, syTop, 32, xMax, syTop, 47, pal.timberLight, MAT_TIMBER);
    g.clearBox(xMin, syTop + 1, 32, xMax, PLATE - 2, 47);
  }
  g.box(88, GRADE + 1, 32, 90, FLOOR2 - 1, 34, pal.timber, MAT_TIMBER);
  g.box(88, GRADE + 1, 45, 90, FLOOR2 - 1, 47, pal.timber, MAT_TIMBER);

  for (const tx of [36, 161]) {
    g.box(tx, FLOOR2 + 1, 66, tx + 9, FLOOR2 + 8, 94, pal.timber, MAT_TIMBER);
    for (const tz of [71, 80, 89]) {
      g.box(tx + 2, FLOOR2 + 9, tz - 2, tx + 6, FLOOR2 + 11, tz + 2, pal.terracotta, MAT_STONE);
      g.box(tx + 3, FLOOR2 + 12, tz - 1, tx + 5, FLOOR2 + 16, tz + 1, pal.leafBright, MAT_FOLIAGE);
      g.set(tx + 4, FLOOR2 + 17, tz, tz === 80 ? pal.flowerGold : pal.flowerLilac, MAT_SILK);
    }
  }

  // 5. FOUR FACADES WITH HIGH RELIEF, LATTICE ARCH WINDOWS, AERIAL GALLERIES, CORBELS & VINES
  const frontW = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearW = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const [face, plane, wf, isFront] of [
    ['front', D_WALL, frontW, true],
    ['rear', C, rearW, false],
  ]) {
    const sign = isFront ? 1 : -1;
    for (const px of [24, 54, 84, 116, 146, 176]) {
      const zA = Math.min(plane + sign, plane + sign * 5);
      const zB = Math.max(plane + sign, plane + sign * 5);
      g.box(px - 3, 0, zA, px + 3, GRADE, zB, pal.plinth, MAT_STONE);

      steppedPier(wf, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
      buildGardenLantern(wf, px, 55, 6, pal);
      buildGardenLantern(wf, px, 105, 6, pal);
      if (px === 24 || px === 54 || px === 146 || px === 176) {
        addClimbingVine(wf, px, GRADE + 4, PLATE - 6, 3, pal);
      }
    }

    const zIn = Math.min(plane - sign * 6, plane + sign * 4);
    const zOut = Math.max(plane - sign * 6, plane + sign * 4);
    g.clearBox(88, GRADE + 1, zIn, 112, 54, zOut);
    archRing(wf, { center: MID, spring: 42, radius: 12, thickness: 4, depth: 5, stone: pal.trim, joint: pal.stoneDark, key: pal.gold });
    const stepA = Math.min(plane + sign, plane + sign * 10);
    const stepB = Math.max(plane + sign, plane + sign * 10);
    g.box(82, 0, stepA, 118, GRADE, stepB, pal.plinth, MAT_STONE);
    const treadA = Math.min(plane + sign, plane + sign * 6);
    const treadB = Math.max(plane + sign, plane + sign * 6);
    g.box(84, GRADE - 1, treadA, 116, GRADE, treadB, pal.trim, MAT_ASHLAR);

    for (const [u0, u1] of [[30, 48], [60, 78], [122, 140], [152, 170]]) {
      carveLatticeArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, true);
    }

    wf(26, FLOOR2 - 2, 1, 174, FLOOR2, 8, pal.trim, MAT_ASHLAR);
    for (const cx of [32, 54, 78, 100, 122, 146, 168]) {
      wf(cx - 1, FLOOR2 - 8, 1, cx + 1, FLOOR2 - 3, 6, pal.timber, MAT_TIMBER);
      wf(cx - 1, FLOOR2 - 5, 6, cx + 1, FLOOR2 - 3, 8, pal.stone, MAT_ASHLAR);
    }
    wf(26, FLOOR2 + 10, 7, 174, FLOOR2 + 12, 8, pal.bronze, MAT_FORGED);
    for (let bx = 28; bx <= 172; bx += 12) {
      wf(bx, FLOOR2 + 1, 7, bx + 1, FLOOR2 + 9, 8, pal.bronze, MAT_FORGED);
    }
    for (const fx of [39, 69, 100, 131, 161]) {
      wf(fx - 5, FLOOR2 + 1, 5, fx + 5, FLOOR2 + 4, 8, pal.terracotta, MAT_STONE);
      wf(fx - 4, FLOOR2 + 5, 5, fx + 4, FLOOR2 + 7, 8, pal.leafBright, MAT_FOLIAGE);
      wf(fx - 3, FLOOR2 + 7, 6, fx + 3, FLOOR2 + 8, 8, fx === 100 ? pal.flowerGold : pal.flowerRose, MAT_SILK);
    }

    for (const [u0, u1] of [[30, 48], [60, 78], [88, 112], [122, 140], [152, 170]]) {
      carveLatticeArchWindow(g, face, plane, u0, u1, 70, 106, pal, rawPanes, pushPane, false);
    }
  }

  // 6 Anchored Botanical Crest Banners on Solid Piers (strictly below upper lanterns y=102 and above rail y=76!)
  mountConservatoryBanner(g, 'front', D_WALL, 24, 97, 6, 17, 0x2f6e49, pal, rawCloths);
  mountConservatoryBanner(g, 'front', D_WALL, 54, 97, 6, 17, 0xd4a442, pal, rawCloths);
  mountConservatoryBanner(g, 'front', D_WALL, 146, 97, 6, 17, 0xd4a442, pal, rawCloths);
  mountConservatoryBanner(g, 'front', D_WALL, 176, 97, 6, 17, 0x2f6e49, pal, rawCloths);
  mountConservatoryBanner(g, 'rear', C, 54, 97, 6, 17, 0x2f6e49, pal, rawCloths);
  mountConservatoryBanner(g, 'rear', C, 146, 97, 6, 17, 0x7a3b69, pal, rawCloths);

  // LEFT (A = 20) & RIGHT (B = 180)
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [26, 62, 98, 134]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, pal.plinth, MAT_STONE);

      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
      buildGardenLantern(wf, pz, 55, 6, pal);
      buildGardenLantern(wf, pz, 105, 6, pal);
      addClimbingVine(wf, pz, GRADE + 4, PLATE - 6, 3, pal);
    }

    wf(28, FLOOR2 - 2, 1, 132, FLOOR2, 8, pal.trim, MAT_ASHLAR);
    for (const cz of [38, 62, 80, 98, 122]) {
      wf(cz - 1, FLOOR2 - 8, 1, cz + 1, FLOOR2 - 3, 6, pal.timber, MAT_TIMBER);
      wf(cz - 1, FLOOR2 - 5, 6, cz + 1, FLOOR2 - 3, 8, pal.stone, MAT_ASHLAR);
    }
    wf(28, FLOOR2 + 10, 7, 132, FLOOR2 + 12, 8, pal.bronze, MAT_FORGED);
    for (let bz = 30; bz <= 130; bz += 12) {
      wf(bz, FLOOR2 + 1, 7, bz + 1, FLOOR2 + 9, 8, pal.bronze, MAT_FORGED);
    }
    for (const fz of [44, 80, 116]) {
      wf(fz - 5, FLOOR2 + 1, 5, fz + 5, FLOOR2 + 4, 8, pal.terracotta, MAT_STONE);
      wf(fz - 4, FLOOR2 + 5, 5, fz + 4, FLOOR2 + 7, 8, pal.leaf, MAT_FOLIAGE);
      wf(fz - 3, FLOOR2 + 7, 6, fz + 3, FLOOR2 + 8, 8, fz === 80 ? pal.flowerGold : pal.flowerLilac, MAT_SILK);
    }

    for (const [u0, u1] of [[32, 56], [68, 92], [104, 128]]) {
      carveLatticeArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, true);
      carveLatticeArchWindow(g, face, plane, u0, u1, 70, 106, pal, rawPanes, pushPane, false);
    }
  }

  // 6. ARTICULATED COPPER-RIBBED ROOF DECK & PIERCED PARAPET WITH CORNER FINIALS
  g.box(A + 1, PLATE + 1, C + 1, B - 1, PLATE + 3, D_WALL - 1, pal.copper, MAT_TILE);
  // Standing copper seams & gilt terrace ribs breaking up the top-down roof deck!
  for (let x = A + 12; x <= B - 12; x += 14) {
    g.box(x, PLATE + 3, C + 3, x + 1, PLATE + 4, D_WALL - 3, pal.copperLight, MAT_TILE);
  }
  for (let z = C + 12; z <= D_WALL - 12; z += 14) {
    g.box(A + 3, PLATE + 3, z, B - 3, PLATE + 4, z + 1, pal.bronze, MAT_FORGED);
  }
  // Open central skylight well into the conservatory glass dome
  g.clearBox(54, PLATE - 2, 42, 146, PLATE + 5, 118);

  for (let x = A; x <= B; x += 10) {
    g.box(x, PLATE + 4, C, x + 1, PLATE + 9, C + 1, pal.trim, MAT_ASHLAR);
    g.box(x, PLATE + 4, D_WALL - 1, x + 1, PLATE + 9, D_WALL, pal.trim, MAT_ASHLAR);
  }
  for (let z = C; z <= D_WALL; z += 10) {
    g.box(A, PLATE + 4, z, A + 1, PLATE + 9, z + 1, pal.trim, MAT_ASHLAR);
    g.box(B - 1, PLATE + 4, z, B, PLATE + 9, z + 1, pal.trim, MAT_ASHLAR);
  }
  g.box(A - 1, PLATE + 10, C - 1, B + 1, PLATE + 11, C + 1, pal.trim, MAT_ASHLAR);
  g.box(A - 1, PLATE + 10, D_WALL - 1, B + 1, PLATE + 11, D_WALL + 1, pal.trim, MAT_ASHLAR);
  g.box(A - 1, PLATE + 10, C - 1, A + 1, PLATE + 11, D_WALL + 1, pal.trim, MAT_ASHLAR);
  g.box(B - 1, PLATE + 10, C - 1, B + 1, PLATE + 11, D_WALL + 1, pal.trim, MAT_ASHLAR);
  for (const [fx, fz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(fx - 2, PLATE + 4, fz - 2, fx + 2, PLATE + 14, fz + 2, pal.trim, MAT_ASHLAR);
    g.box(fx - 1, PLATE + 15, fz - 1, fx + 1, PLATE + 18, fz + 1, pal.gold, MAT_BRASS);
  }

  // 7. SOARING 12-RIB BRONZE & GLASS CONSERVATORY DOME + OCTAGONAL LANTERN CUPOLA
  const domeRx = 48;
  const domeRz = 39;
  const domeBaseY = PLATE + 2;
  const domeH = 66;
  const domeTopY = domeBaseY + domeH;

  for (let x = MID - domeRx - 2; x <= MID + domeRx + 2; x += 2) {
    for (let z = ZMID - domeRz - 2; z <= ZMID + domeRz + 2; z += 2) {
      const nx = (x + 0.5 - MID) / domeRx;
      const nz = (z + 0.5 - ZMID) / domeRz;
      const r2 = nx * nx + nz * nz;
      if (r2 >= 0.88 && r2 <= 1.08) {
        g.box(x, domeBaseY, z, x + 1, domeBaseY + 6, z + 1, pal.trim, MAT_ASHLAR);
        g.box(x, domeBaseY + 7, z, x + 1, domeBaseY + 7, z + 1, pal.gold, MAT_BRASS);
      }
    }
  }

  for (let y = domeBaseY + 7; y <= domeTopY; ) {
    const stepY = y >= domeBaseY + 46 ? 1 : 2;
    const yEnd = Math.min(domeTopY, y + stepY - 1);
    const t = (y - domeBaseY) / domeH;
    const scale = Math.sqrt(Math.max(0.04, 1 - t * t * 0.92));
    const rx = domeRx * scale;
    const rz = domeRz * scale;
    const isRing = ((y - domeBaseY - 7) % 16 === 0) || yEnd === domeTopY;

    if (isRing) {
      const ringSteps = 128;
      for (let i = 0; i < ringSteps; i += 1) {
        const ang = (i / ringSteps) * Math.PI * 2;
        const px = Math.round(MID + Math.cos(ang) * rx);
        const pz = Math.round(ZMID + Math.sin(ang) * rz);
        g.box(px - 1, y, pz - 1, px, yEnd, pz, pal.copperLight, MAT_FORGED);
      }
    }
    for (let r = 0; r < 12; r += 1) {
      const ang = (r / 12) * Math.PI * 2;
      const px = Math.round(MID + Math.cos(ang) * rx);
      const pz = Math.round(ZMID + Math.sin(ang) * rz);
      g.box(px - 1, y, pz - 1, px + 1, yEnd, pz + 1, pal.bronze, MAT_FORGED);
    }
    y += stepY;
  }

  // Strictly inscribed 2-tier recessed dome glazing panes (0 occluded!)
  pushPane(rawPanes, MID, domeBaseY + 20, ZMID + domeRz * 0.68, 3.2, 1.9, 0, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 20, ZMID - domeRz * 0.68, 3.2, 1.9, Math.PI, 0xc7f0ec);
  pushPane(rawPanes, MID - domeRx * 0.68, domeBaseY + 20, ZMID, 2.6, 1.9, -Math.PI * 0.5, 0xc7f0ec);
  pushPane(rawPanes, MID + domeRx * 0.68, domeBaseY + 20, ZMID, 2.6, 1.9, Math.PI * 0.5, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 46, ZMID + domeRz * 0.45, 1.9, 1.3, 0, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 46, ZMID - domeRz * 0.45, 1.9, 1.3, Math.PI, 0xc7f0ec);
  pushPane(rawPanes, MID - domeRx * 0.45, domeBaseY + 46, ZMID, 1.5, 1.3, -Math.PI * 0.5, 0xc7f0ec);
  pushPane(rawPanes, MID + domeRx * 0.45, domeBaseY + 46, ZMID, 1.5, 1.3, Math.PI * 0.5, 0xc7f0ec);

  // Octagonal Botanical Lantern Cupola crowning the glass dome
  const cupR = 13;
  const cupBase = domeTopY;
  const cupTop = cupBase + 16;
  g.box(MID - 16, cupBase - 2, ZMID - 14, MID + 16, cupBase, ZMID + 14, pal.bronze, MAT_FORGED);
  g.clearBox(MID - 10, cupBase - 2, ZMID - 9, MID + 10, cupBase, ZMID + 9);
  g.box(MID - cupR, cupBase, ZMID - cupR, MID + cupR, cupBase + 2, ZMID + cupR, pal.trim, MAT_ASHLAR);
  g.clearBox(MID - cupR + 3, cupBase, ZMID - cupR + 3, MID + cupR - 3, cupBase + 2, ZMID + cupR - 3);
  for (const [cx, cz] of [
    [MID - cupR + 1, ZMID - cupR + 1],
    [MID + cupR - 1, ZMID - cupR + 1],
    [MID - cupR + 1, ZMID + cupR - 1],
    [MID + cupR - 1, ZMID + cupR - 1],
    [MID, ZMID - cupR],
    [MID, ZMID + cupR],
    [MID - cupR, ZMID],
    [MID + cupR, ZMID],
  ]) {
    g.box(cx - 1, cupBase + 2, cz - 1, cx + 1, cupTop, cz + 1, pal.bronze, MAT_FORGED);
  }
  pushPane(rawPanes, MID, cupBase + 9, ZMID + cupR - 3, 1.25, 0.85, 0, 0xd4f5f0);
  pushPane(rawPanes, MID, cupBase + 9, ZMID - cupR + 3, 1.25, 0.85, Math.PI, 0xd4f5f0);
  pushPane(rawPanes, MID - cupR + 3, cupBase + 9, ZMID, 1.25, 0.85, -Math.PI * 0.5, 0xd4f5f0);
  pushPane(rawPanes, MID + cupR - 3, cupBase + 9, ZMID, 1.25, 0.85, Math.PI * 0.5, 0xd4f5f0);

  g.box(MID - 2, cupBase + 6, ZMID - 2, MID + 2, cupBase + 11, ZMID + 2, pal.lamp, MAT_LAMP);
  g.box(MID, cupBase + 12, ZMID, MID, cupTop, ZMID, pal.bronze, MAT_FORGED);
  for (let dy = 0; dy <= 10; dy += 2) {
    const r = Math.max(1, Math.round((cupR + 1) * (1 - dy / 10)));
    g.box(MID - r, cupTop + dy, ZMID - r, MID + r, cupTop + Math.min(10, dy + 1), ZMID + r, dy % 4 === 0 ? pal.copperLight : pal.copper, MAT_TILE);
  }
  g.box(MID - 1, cupTop + 11, ZMID - 1, MID + 1, cupTop + 17, ZMID + 1, pal.gold, MAT_BRASS);

  realGrid.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(realGrid, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const occ = measureOccupiedBounds(realGrid);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx * SCALE - centerX) * VS),
      r4((gy * SCALE - S_GRADE) * VS),
      r4((gz * SCALE - centerZ) * VS),
    ]);

  const glassPanes = Object.freeze(
    rawPanes.map((pane) =>
      Object.freeze({
        position: toLocal(pane.gx, pane.gy, pane.gz),
        size: Object.freeze([r4(pane.size[0] * PROP_SCALE), r4(pane.size[1] * PROP_SCALE)]),
        rotation: Object.freeze([0, r4(pane.yaw), 0]),
        tint: pane.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((c, idx) =>
      Object.freeze({
        position: toLocal(c.gx, c.gy, c.gz),
        size: Object.freeze([r4(c.size[0] * PROP_SCALE), r4(c.size[1] * PROP_SCALE)]),
        rotation: Object.freeze([0, r4(c.yaw), 0]),
        tint: c.tint,
        pin: c.pin,
        amplitude: c.amplitude,
        phase: +(idx * 0.69).toFixed(2),
      })
    )
  );

  const yShift = ORIGIN_Y;
  const foundationMeta = Object.freeze({
    gradeCells: S_GRADE,
    minY: yShift,
    depthMeters: r4(S_GRADE * VS),
    fullPerimeterGrounded: true,
  });
  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    domeFinialHeightMeters: r4((cupTop + 17 - GRADE) * SCALE * VS),
  });

  const handle = finish(resolvedId, realGrid, finishCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  const uniqueBufferMaps = new Set([handle.buffers, handle.object3D?.buffers].filter(Boolean));
  for (const bufMap of uniqueBufferMaps) {
    for (const buf of Object.values(bufMap)) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShift;
      }
    }
  }
  const uniqueBounds = new Set([handle.bounds, handle.object3D?.bounds].filter(Boolean));
  for (const bnd of uniqueBounds) {
    if (bnd?.min && bnd?.max) {
      bnd.min.y = +(bnd.min.y + yShift).toFixed(5);
      bnd.max.y = +(bnd.max.y + yShift).toFixed(5);
    }
  }

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.875,14.125,10.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.279,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.812,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.279,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-2.812,"z":0,"hx":3.0255,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":3.0455,"z":0,"hx":2.792,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-2.812,"z":0,"hx":3.0255,"hz":4.275,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":3.0455,"z":0,"hx":2.792,"hz":4.275,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-0.9967,0,0],[1.3703,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-0.9967,4.2,0],[1.3703,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-2.812,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[3.0455,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-2.812,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[3.0455,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-3.279,"z":0,"hx":2.5585,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":2.5785,"z":0,"hx":3.259,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-3.279,"z":0,"hx":2.5585,"hz":4.275,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":2.5785,"z":0,"hx":3.259,"hz":4.275,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-1.7439,0,0],[0.6231,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-1.7439,4.2,0],[0.6231,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-3.279,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[2.5785,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-3.279,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[2.5785,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5825 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9057 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5825 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9348, y: 0.6768, z: 0.0441 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9348, y: 0.6768, z: -0.4823 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9348, y: 0.6768, z: 0.0441 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0906, y: 0, z: -0.1969 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0906, y: 0, z: -0.7233 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0906, y: 0, z: -0.1969 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0528, z: 0.4888 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0528, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0528, z: 0.4888 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.9057]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9348, 0.6768, -0.4823]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0906, 0, -0.7233]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.0528, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
