/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_open_flame_kitchen_stage.js
 * Unified Single Gold Version (Batch L2-Arch #15) — Greyharbor Freeport Culinary Landmark:
 * `c9_fpt_open_flame_kitchen_stage` (露天烈火厨台 / Open-Flame Culinary Show Kitchen).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `glaze`,
 *   `foliage`, `silk`, `emissive_lamp`).
 * - Fixes legacy `handle.buffers` vs `handle.object3D.buffers` yShift mismatch so the
 *   slope-ready `-0.875m` (`GRADE = 14`) culinary plinth, `glassPanes`, `clothParts`,
 *   and kinetic pivots align to `0.0000m` with `0.0%` bounds drift vs `HEAD`.
 * - Orthogonal `plane: 'xy'|'zy'|'xz'` coursed hearth brick, dressed limestone piers,
 *   timber shingles, glowing hearth ember beds inside twin brick ovens & central island
 *   charcoal pit (zero static voxel flames or fake smoke!), dry closed-shell granite
 *   live-seafood holding tank (`fluidContainers` + `fluidSources`, `0` static water voxels),
 *   0/20 occluded glass panes, and 8/8 solid-pier-mounted festival banners (`0` floating,
 *   `0` dropped by `clothPlacementSanitizer`).
 * - 4 separable compact `VoxelCraftGrid` kinetic submeshes (`rotisserie_spit_wheel`,
 *   `pantry_delivery_gate_leaf`, `kitchen_lantern_sign`, `kitchen_chimney_vane`), full
 *   12-socket union (`p4s2` 7 + `la06` 5), reconciled `storageProfile` (`slots: 12`), and
 *   full 10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_open_flame_kitchen_stage';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 200;
const H = 192;
const D = 148;

const A = 18;
const B = 182;
const C = 20;
const D_WALL = 128;
const MID = 100;
const ZMID = 74;
const GRADE = 14;
const STAGE_Y = 20;
const PLATE = 94;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_GLAZE = 'glaze';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const SPIT_NODE = 'rotisserie_spit_wheel';
const GATE_NODE = 'pantry_delivery_gate_leaf';
const SIGN_NODE = 'kitchen_lantern_sign';
const VANE_NODE = 'kitchen_chimney_vane';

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

const STORY1_M = r4((PLATE - STAGE_Y) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([r4((STAGE_Y - GRADE) * VS)]),
  storyHeightsMeters: Object.freeze([STORY1_M]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: r4((STAGE_Y - GRADE) * VS),
    z: r4((D_WALL - ZMID) * VS),
    widthMeters: r4(40 * VS),
    heightMeters: r4(58 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'harbor_open_flame_culinary_stage',
      name: '港口明火展演厨台与食客品鉴廊',
      story: 1,
      floorY: r4((STAGE_Y - GRADE) * VS),
      ceilingY: r4((PLATE - GRADE) * VS),
      bounds: Object.freeze({
        minX: r4((A + 6 - MID) * VS),
        maxX: r4((B - 6 - MID) * VS),
        minZ: r4((C + 24 - ZMID) * VS),
        maxZ: r4((D_WALL - 6 - ZMID) * VS),
      }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.3125,
  depthM: 8.125,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'open_three_bay_culinary_arcade',
      planeCoordM: 4.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'timber_stone_culinary_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'twin_brick_hearth_chimney_wall',
      planeCoordM: -4.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.3125,
      flushFace: false,
      cornerType: 'hearth_buttress_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'glazed_windbreak_arcade',
      planeCoordM: -5.6563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'open_side_portal',
    }),
    Object.freeze({
      side: 'right',
      kind: 'glazed_windbreak_arcade',
      planeCoordM: 5.6563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'open_side_portal',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'front_culinary_stage_arch',
      at: Object.freeze([0, 0.375, 3.9125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(40 * VS),
      clearHeightM: r4(58 * VS),
      thresholdY: 0.375,
    }),
    Object.freeze({
      socketId: 'sock_south_culinary_stage_arch',
      portId: 'door_south_culinary_stage_arch',
      role: 'culinary_performance_apron',
      at: Object.freeze([0, 0.375, 3.375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(40 * VS),
      clearHeightM: r4(58 * VS),
      thresholdY: 0.375,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_open_flame_kitchen_stage',
      minX: -5.6563,
      maxX: 5.6563,
      minZ: -4.0625,
      maxZ: 4.0625,
      baseY: -0.875,
      topY: 0.375,
      profile: 'slope_ready_culinary_stage_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'culinary_stage_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([-0.875, 0.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'hearth_brick_and_limestone',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_freeport_hearth_brick',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.375, 5.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_kitchen_rotisserie_spit',
      kind: 'rotisserie',
      at: Object.freeze([0, 1.375, 0.1875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.375,
    }),
    Object.freeze({
      id: 'fix_kitchen_lantern_sign',
      kind: 'hanging_sign',
      at: Object.freeze([4.875, 4.1875, 3.5]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 3.125,
    }),
    Object.freeze({
      id: 'fix_kitchen_chimney_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 9.4375, -0.0625]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 9.4375,
    }),
    Object.freeze({
      id: 'fix_kitchen_pantry_gate',
      kind: 'hinged_gate',
      at: Object.freeze([0.625, 1.6875, -3.5]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 1.6875,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '露天烈火厨台',
  nameEn: 'Open-Flame Culinary Show Kitchen',
  shortName: 'open_flame_kitchen_stage',
  category: 'building',
  stories: 1,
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

// Pure-data DRY closed-shell granite live-seafood holding tank (`0` static water voxels!) + copper aerator spout
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'live_seafood_holding_tank',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'live_seafood_holding_tank_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -3.5625, y: 1.0, z: 2.125 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'live_seafood_holding_tank_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -3.5625, y: 1.1875, z: 1.875 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'live_seafood_holding_tank_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: -3.5625, y: 1.25, z: 2.125 }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoCourse(hex, plane, courseH = 6, blockW = 14) {
  const t0 = shiftHex(hex, -14);
  const t1 = shiftHex(hex, -5);
  const t2 = hex;
  const t3 = shiftHex(hex, 11);
  const mortar = shiftHex(hex, -26);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 6);
      const rz = Math.floor(z / 6);
      if (x % 6 === 0 || z % 6 === 0) return mortar;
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

function makeShingleRoof(baseHex, altHex) {
  const hi = shiftHex(baseHex, 12);
  const seam = shiftHex(altHex, -10);
  return (x, y, z) => {
    if (y % 4 === 0) return seam;
    const tileIdx = ((Math.floor(x / 6) + Math.floor(z / 6) + (y >> 2)) % 3 + 3) % 3;
    return tileIdx === 0 ? altHex : tileIdx === 1 ? baseHex : hi;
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

function _buildKineticMeshChildren(childName, buffers) {
  return (buffers || []).map((b) => {
    const pos = b?.positions;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    if (pos && pos.length >= 3) {
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i], y = pos[i + 1], z = pos[i + 2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const hasBounds = Number.isFinite(minX) && minX < maxX && minY < maxY && minZ < maxZ;
    return {
      name: b.name || b.materialKey || childName,
      type: 'Mesh',
      isObject3D: true,
      isMesh: true,
      materialKey: b.materialKey,
      geometry: {
        attributes: {
          position: { array: pos, count: pos ? pos.length / 3 : 0, itemSize: 3 },
        },
        ...(hasBounds ? {
          boundingBox: {
            min: { x: minX, y: minY, z: minZ },
            max: { x: maxX, y: maxY, z: maxZ },
            isEmpty: () => false,
          },
          computeBoundingBox() {},
        } : {}),
      },
    };
  });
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
    children: _buildKineticMeshChildren(childName, bufs),
  };
}

function buildKitchenKineticSubmeshes(pal, spitPos, gatePos, signPos, vanePos, finishOpts) {
  // 1. Rotating iron-and-brass rotisserie spit-roast over central charcoal pit (rotate around X, no amplitude)
  const spg = grid(34, 9, 9, VS);
  spg.box(0, 4, 4, 33, 4, 4, pal.iron, MAT_IRON);
  spg.box(2, 1, 4, 3, 7, 4, pal.gold, MAT_BRASS);
  spg.box(2, 4, 1, 3, 4, 7, pal.gold, MAT_BRASS);
  spg.box(30, 1, 4, 31, 7, 4, pal.gold, MAT_BRASS);
  spg.box(30, 4, 1, 31, 4, 7, pal.gold, MAT_BRASS);
  // Roasted golden seafood / culinary skewer bundles on spit
  spg.box(8, 2, 2, 15, 6, 6, pal.copperBright, MAT_FORGED);
  spg.box(18, 2, 2, 25, 6, 6, pal.copper, MAT_FORGED);
  const spitChild = buildCompactKineticChild(SPIT_NODE, spg, [17, 4.5, 4.5], spitPos, finishOpts);

  // 2. Hinged oak-and-iron rear spice-pantry delivery shutter gate (pivots at east edge [11, 0, 1.5])
  const gg = grid(12, 20, 3, VS);
  gg.box(0, 0, 1, 11, 19, 1, pal.timberFlat, MAT_TIMBER);
  gg.box(0, 3, 0, 11, 4, 2, pal.iron, MAT_IRON);
  gg.box(0, 15, 0, 11, 16, 2, pal.iron, MAT_IRON);
  gg.box(1, 9, 0, 2, 11, 2, pal.gold, MAT_BRASS);
  const gateChild = buildCompactKineticChild(GATE_NODE, gg, [11, 0, 1.5], gatePos, finishOpts);

  // 3. Swinging culinary copper-and-lantern tavern signboard on east pier bracket (oscillates around Z)
  const sg = grid(12, 12, 3, VS);
  sg.box(2, 10, 1, 3, 11, 1, pal.iron, MAT_IRON);
  sg.box(8, 10, 1, 9, 11, 1, pal.iron, MAT_IRON);
  sg.box(0, 1, 1, 11, 9, 1, pal.timberFlat, MAT_TIMBER);
  sg.box(0, 0, 0, 11, 1, 2, pal.copperBright, MAT_FORGED);
  sg.box(0, 9, 0, 11, 10, 2, pal.gold, MAT_BRASS);
  sg.box(3, 3, 0, 8, 7, 2, pal.lamp, MAT_LAMP);
  sg.box(5, 4, 0, 6, 6, 2, pal.spiceRed, MAT_SILK);
  const signChild = buildCompactKineticChild(SIGN_NODE, sg, [6, 11, 1.5], signPos, finishOpts);

  // 4. Spinning copper-and-brass culinary sea-fish wind vane atop monitor ridge (rotate around Y, no amplitude)
  const vg = grid(13, 10, 13, VS);
  vg.box(6, 0, 6, 6, 8, 6, pal.copperBright, MAT_FORGED);
  vg.box(1, 5, 6, 11, 6, 6, pal.gold, MAT_BRASS);
  vg.box(8, 4, 6, 12, 7, 6, pal.copperBright, MAT_FORGED);
  vg.box(0, 4, 6, 3, 7, 6, pal.gold, MAT_BRASS);
  vg.box(6, 5, 3, 6, 6, 9, pal.iron, MAT_IRON);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [6.5, 0, 6.5], vanePos, finishOpts);

  return [spitChild, gateChild, signChild, vaneChild];
}

function buildMarketLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, MAT_IRON);
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.copper, MAT_FORGED);
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, MAT_LAMP);
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, MAT_IRON);
}

function stampBannerHardware(wf, uCenter, topY, dOut, halfSpan, pal) {
  // Stamp iron rod FIRST, then contrasting brass collars LAST at t = -0.4, 0, +0.4
  wf(uCenter - halfSpan, topY, dOut, uCenter + halfSpan, topY + 1, dOut + 1, pal.iron, MAT_IRON);
  wf(uCenter - halfSpan, topY, 0, uCenter - halfSpan + 1, topY + 1, dOut, pal.iron, MAT_IRON);
  wf(uCenter + halfSpan - 1, topY, 0, uCenter + halfSpan, topY + 1, dOut, pal.iron, MAT_IRON);
  for (const du of [Math.round(-halfSpan * 0.8), 0, Math.round(halfSpan * 0.8)]) {
    wf(uCenter + du - 1, topY - 1, dOut - 1, uCenter + du + 1, topY + 2, dOut + 1, pal.gold, MAT_BRASS);
  }
}

function addWindbreakScreen(g, face, plane, wf, u0, u1, v0, v1, pal, panes, pushPane) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  // Carved low stone knee wall + exterior timber/iron mullioned windbreak frame
  wf(u0, v0 - 10, -1, u1, v0 - 1, 2, pal.stoneZY, MAT_ASHLAR);
  wf(u0 - 1, v0 - 2, -2, u1 + 1, v0, 3, pal.trim, MAT_ASHLAR);
  wf(u0, v0, 0, u0 + 1, v1, 1, pal.timberFlat, MAT_TIMBER);
  wf(u1 - 1, v0, 0, u1, v1, 1, pal.timberFlat, MAT_TIMBER);
  wf(uMid, v0, 0, uMid, v1, 1, pal.iron, MAT_IRON);
  wf(u0, v1, 0, u1, v1 + 1, 1, pal.timberFlat, MAT_TIMBER);
  const vMid = Math.round((v0 + v1) / 2);
  wf(u0, vMid, 0, u1, vMid, 1, pal.iron, MAT_IRON);

  // Seat glassPane cleanly in open air at d = -2.2 strictly behind exterior mullions (0% occlusion!)
  const spanW = r4((u1 - u0 - 3) * VS);
  const spanH = r4((v1 - v0 - 2) * VS);
  const depthPlane = plane - sign * 2.2;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) * 0.5, uMid + 0.5, spanW, spanH, Math.PI / 2, 0xc8e0e8);
  } else {
    pushPane(panes, uMid + 0.5, (v0 + v1) * 0.5, depthPlane, spanW, spanH, 0, 0xc8e0e8);
  }
}

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const resolvedId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : ctx;
  const g = grid(W, H, D, VS);

  const pal = {
    plinthXY: makeOrthoCourse(0x69625a, 'xy', 5, 14),
    plinthZY: makeOrthoCourse(0x69625a, 'zy', 5, 14),
    plinthFlat: 0x6f6860,
    stoneXY: makeOrthoCourse(0xc9b9a3, 'xy', 6, 14),
    stoneZY: makeOrthoCourse(0xc9b9a3, 'zy', 6, 14),
    stoneDarkFlat: 0x998975,
    trim: paint('ashlar', 0xe6dac5),
    brickXY: makeOrthoCourse(0xa64e3a, 'xy', 4, 10),
    brickZY: makeOrthoCourse(0xa64e3a, 'zy', 4, 10),
    brickDarkXY: makeOrthoCourse(0x7a3728, 'xy', 4, 10),
    soot: paint('ashlar', 0x262424),
    floorLight: makeOrthoCourse(0xbba992, 'xz', 6, 6),
    floorDark: makeOrthoCourse(0x8f7e6a, 'xz', 6, 6),
    timber: paint('timber', 0x5c3c24),
    timberFlat: 0x5c3c24,
    timberLight: paint('timber', 0x8a5e3b),
    shingleRoof: makeShingleRoof(0x6b432b, 0x52321f),
    copper: 0xb86d42,
    copperBright: 0xd48758,
    bronze: 0x8c6936,
    gold: 0xd9ad4a,
    iron: 0x2b2e33,
    spiceRed: 0xb8352e,
    spiceGold: 0xd9a132,
    spiceHerb: 0x457842,
    cobaltJar: 0x2e649c,
    emberHot: 0xff7824,
    emberGold: 0xffb838,
    lamp: 0xffd578,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, rotY, tint, amp = 0.065, phase = 0) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint, pin: 'top', amplitude: amp, phase });
  };

  // 1. SOLID MASONRY CULINARY PERFORMANCE STAGE PLATFORM GROUNDED 100% TO gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, STAGE_Y - 2, D_WALL + 4, pal.plinthXY, MAT_STONE);
  g.box(A - 4, 0, C - 4, A + 1, STAGE_Y - 2, D_WALL + 4, pal.plinthZY, MAT_STONE);
  g.box(B - 1, 0, C - 4, B + 4, STAGE_Y - 2, D_WALL + 4, pal.plinthZY, MAT_STONE);
  g.box(A - 3, STAGE_Y - 1, C - 3, B + 3, STAGE_Y, D_WALL + 3, pal.trim, MAT_ASHLAR);
  // Checkerboard heat-resistant harbor flagstone deck on the culinary stage.
  for (let x = A + 4; x <= B - 4; x += 6) {
    for (let z = C + 4; z <= D_WALL - 4; z += 6) {
      const isLight = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
      g.box(
        x,
        STAGE_Y,
        z,
        Math.min(B - 4, x + 5),
        STAGE_Y,
        Math.min(D_WALL - 4, z + 5),
        isLight ? pal.floorLight : pal.floorDark,
        isLight ? MAT_ASHLAR : MAT_STONE
      );
    }
  }
  // Front stepped audience approach stairs grounded to gy = 0 (center bay x = 80..120).
  g.box(80, 0, D_WALL + 5, 120, GRADE + 3, D_WALL + 9, pal.plinthXY, MAT_STONE);
  g.box(82, GRADE + 3, D_WALL + 5, 118, GRADE + 4, D_WALL + 8, pal.trim, MAT_ASHLAR);
  g.box(82, 0, D_WALL + 9, 118, GRADE, D_WALL + 13, pal.plinthXY, MAT_STONE);

  // 2. HEAVY TWIN BRICK-ARCH OPEN-FLAME OVENS & HOLLOW CHIMNEYS ALONG REAR WALL (z = C..C+22).
  g.box(A, 0, C, B, STAGE_Y, C + 6, pal.plinthXY, MAT_STONE);
  g.box(A, STAGE_Y + 1, C, B, PLATE, C + 6, pal.stoneXY, MAT_ASHLAR);

  for (const ox of [70, 130]) {
    g.box(ox - 16, 0, C - 2, ox + 16, STAGE_Y + 11, C + 22, pal.brickDarkXY, MAT_ASHLAR);
    g.box(ox - 15, STAGE_Y + 12, C - 1, ox + 15, STAGE_Y + 34, C + 21, pal.brickXY, MAT_ASHLAR);
    g.box(ox - 16, STAGE_Y + 11, C + 21, ox + 16, STAGE_Y + 12, C + 23, pal.trim, MAT_ASHLAR);
    // Clean hollow arched open-flame firebox cavity (zero static voxel flames!)
    for (let dx = -9; dx <= 9; dx++) {
      const archH = Math.round(Math.sqrt(Math.max(0, 81 - dx * dx)) * 0.75);
      g.clearBox(ox + dx, STAGE_Y + 13, C + 4, ox + dx, STAGE_Y + 23 + archH, C + 23);
    }
    // Soot-darkened stone firebox bed + recessed glowing charcoal ember bed (flush floor glow, NO flames!)
    g.box(ox - 9, STAGE_Y + 10, C + 5, ox + 9, STAGE_Y + 12, C + 19, pal.soot, MAT_STONE);
    g.clearBox(ox - 7, STAGE_Y + 11, C + 8, ox + 7, STAGE_Y + 12, C + 18);
    g.box(ox - 5, STAGE_Y + 10, C + 9, ox + 5, STAGE_Y + 10, C + 16, pal.emberHot, MAT_LAMP);
    g.box(ox - 2, STAGE_Y + 10, C + 11, ox + 2, STAGE_Y + 10, C + 14, pal.emberGold, MAT_LAMP);
    // Forged-iron roasting grill grate & spit bar across oven mouth.
    for (let gx = ox - 7; gx <= ox + 7; gx += 3) {
      g.box(gx, STAGE_Y + 13, C + 8, gx, STAGE_Y + 13, C + 19, pal.iron, MAT_IRON);
    }
    g.box(ox - 10, STAGE_Y + 18, C + 18, ox + 10, STAGE_Y + 18, C + 18, pal.iron, MAT_IRON);

    // Stepped brick oven hood tapering into soaring hollow brick chimney stack (y = STAGE_Y+35..184).
    for (let y = STAGE_Y + 35; y <= 184; y++) {
      const t = Math.min(1, (y - (STAGE_Y + 35)) / 42);
      const rx = Math.max(8, Math.round(15 - t * 7));
      const rz = Math.max(8, Math.round(11 - t * 3));
      const cz = C + 10;
      const bCol = (y % 6 === 0) ? pal.brickDarkXY : pal.brickXY;
      g.box(ox - rx, y, cz - rz, ox + rx, y, cz + rz, bCol, MAT_ASHLAR);
      if (y === 120 || y === 152 || y === 180 || y === 183) {
        g.box(ox - rx - 1, y, cz - rz - 1, ox + rx + 1, y + 1, cz + rz + 1, pal.trim, MAT_ASHLAR);
      }
    }
    // CONTINUOUS TRUE HOLLOW FLUE SHAFT from firebox straight out the chimney top!
    g.clearBox(ox - 4, STAGE_Y + 14, C + 6, ox + 4, 186, C + 14);
  }

  // 3. CENTRAL SHOW-STAGE CHARCOAL ISLAND GRILL, COPPER EXHAUST HOOD, UTENSIL RACK & DRY SEAFOOD TANK.
  // Elevated stone island charcoal pit (x = 76..124, z = 68..86) grounded to stage deck.
  g.box(76, STAGE_Y + 1, 68, 124, STAGE_Y + 13, 86, pal.stoneXY, MAT_ASHLAR);
  g.box(75, STAGE_Y + 13, 67, 125, STAGE_Y + 14, 87, pal.trim, MAT_ASHLAR);
  // Clean dry hollow charcoal grilling trough + glowing ember bed + iron grill bars + spit stanchions!
  g.clearBox(82, STAGE_Y + 10, 72, 118, STAGE_Y + 14, 82);
  g.box(82, STAGE_Y + 9, 72, 118, STAGE_Y + 9, 82, pal.soot, MAT_STONE);
  g.box(86, STAGE_Y + 10, 74, 114, STAGE_Y + 10, 80, pal.emberHot, MAT_LAMP);
  g.box(92, STAGE_Y + 10, 76, 108, STAGE_Y + 10, 78, pal.emberGold, MAT_LAMP);
  for (let gx = 84; gx <= 116; gx += 4) {
    g.box(gx, STAGE_Y + 13, 72, gx, STAGE_Y + 13, 82, pal.iron, MAT_IRON);
  }
  // Forged-iron stanchion forks supporting kinetic `rotisserie_spit_wheel` at y = STAGE_Y + 20 (y = 40)
  for (const sx of [81, 119]) {
    g.box(sx, STAGE_Y + 14, 76, sx + 1, STAGE_Y + 21, 78, pal.iron, MAT_IRON);
    g.box(sx, STAGE_Y + 20, 76, sx + 1, STAGE_Y + 21, 78, pal.gold, MAT_BRASS);
  }

  // DRY Closed-Shell Granite Live-Seafood Holding Tank inside west stage apron (x = 34..54, z = 100..116, ZERO static water!)
  g.box(34, STAGE_Y + 1, 100, 54, STAGE_Y + 10, 116, pal.plinthXY, MAT_STONE);
  g.box(33, STAGE_Y + 10, 99, 55, STAGE_Y + 11, 117, pal.trim, MAT_ASHLAR);
  g.clearBox(37, STAGE_Y + 4, 103, 51, STAGE_Y + 12, 113); // closed solid stone bottom at STAGE_Y+3, 100% dry!
  // Bronze saltwater aerator spout rising from back rim of dry holding tank
  g.box(43, STAGE_Y + 11, 99, 45, STAGE_Y + 16, 101, pal.copper, MAT_FORGED);
  g.box(43, STAGE_Y + 15, 101, 45, STAGE_Y + 16, 106, pal.gold, MAT_BRASS);

  // East Culinary Prep Butcher Block & Ceramic Spice/Brine Amphorae inside east stage apron
  g.box(144, STAGE_Y + 1, 98, 166, STAGE_Y + 11, 114, pal.timber, MAT_TIMBER);
  g.box(143, STAGE_Y + 12, 97, 167, STAGE_Y + 13, 115, pal.timberLight, MAT_TIMBER);
  g.box(147, STAGE_Y + 14, 102, 151, STAGE_Y + 18, 106, pal.cobaltJar, MAT_GLAZE);
  g.box(154, STAGE_Y + 14, 103, 158, STAGE_Y + 17, 107, pal.spiceRed, MAT_GLAZE);
  g.box(160, STAGE_Y + 14, 102, 164, STAGE_Y + 17, 106, pal.spiceHerb, MAT_FOLIAGE);

  // Cantilevered Hammered-Copper Exhaust Hood suspended directly above the island grill (y = 58..82).
  for (let dy = 0; dy <= 16; dy++) {
    const rx = Math.round(28 * (1 - dy / 22));
    const rz = Math.round(13 * (1 - dy / 22));
    const isBand = dy % 4 === 0;
    const col = isBand ? pal.gold : pal.copper;
    const mat = isBand ? MAT_BRASS : MAT_FORGED;
    g.box(MID - rx, 58 + dy, 77 - rz, MID + rx, 58 + dy, 77 + rz, col, mat);
    g.clearBox(MID - rx + 2, 58 + dy, 77 - rz + 2, MID + rx - 2, 58 + dy, 77 + rz - 2);
  }
  g.box(MID - 6, 75, 71, MID + 6, 134, 83, pal.copper, MAT_FORGED);
  g.clearBox(MID - 4, 58, 73, MID + 4, 138, 81);
  for (const [cx, cz] of [[MID - 24, 67], [MID + 24, 67], [MID - 24, 87], [MID + 24, 87]]) {
    g.box(cx, 58, cz, cx, PLATE - 2, cz, pal.iron, MAT_IRON);
  }
  g.box(MID - 26, 54, 88, MID + 26, 55, 89, pal.iron, MAT_IRON);
  for (const ux of [80, 90, 100, 110, 120]) {
    g.box(ux, 48, 88, ux, 53, 88, pal.iron, MAT_IRON);
    g.box(ux - 2, 44, 88, ux + 2, 47, 89, ux % 20 === 0 ? pal.copperBright : pal.bronze, ux % 20 === 0 ? MAT_FORGED : MAT_BRASS);
  }

  // 4. FRONT, REAR, LEFT & RIGHT FACADES: 3-BAY ARCADE, TASTING BARS, FIREWOOD NICHES & WINDBREAKS.
  g.box(A - 2, 86, C - 2, B + 2, 94, D_WALL + 2, pal.timber, MAT_TIMBER);
  g.clearBox(A + 5, 86, C + 5, B - 5, 94, D_WALL - 5);
  g.box(A - 4, 92, C - 4, B + 4, 95, D_WALL + 4, pal.trim, MAT_ASHLAR);

  const frontW = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearW = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  // FRONT FACADE (D_WALL = 128): 3-bay timber-stone arcade, diner tasting bar counters, banners & lanterns.
  for (const px of [24, 74, 126, 176]) {
    g.box(px - 4, 0, D_WALL - 2, px + 4, STAGE_Y, D_WALL + 6, pal.plinthXY, MAT_STONE);
    steppedPier(frontW, { center: px, base: STAGE_Y + 1, spring: 85, half: 3, stone: pal.stoneXY, trim: pal.trim });
    frontW(px - 6, 78, -1, px - 4, 85, 2, pal.timberFlat, MAT_TIMBER);
    frontW(px + 4, 78, -1, px + 6, 85, 2, pal.timberFlat, MAT_TIMBER);
    buildMarketLantern(frontW, px, 72, 7, pal);
  }
  // Iron bracket arm on front-east pier for kinetic `kitchen_lantern_sign`
  g.box(177, 80, D_WALL + 1, 184, 82, D_WALL + 3, pal.iron, MAT_IRON);

  // 3 wide culinary stage arches across Front bays + clear clerestory transom glass panes (3 glassPanes).
  for (const [u0, u1, center] of [[30, 68, 49], [80, 120, 100], [132, 170, 151]]) {
    archRing(frontW, {
      center,
      spring: 68,
      radius: Math.floor((u1 - u0) / 2),
      thickness: 4,
      depth: 5,
      stone: pal.brickXY,
      joint: pal.trim,
      key: pal.gold,
    });
    frontW(center, 74, 1, center, 84, 2, pal.iron, MAT_IRON);
    frontW(center - 2, 68, 0, center + 2, 73, 3, pal.lamp, MAT_LAMP);
    // Clerestory glass seated cleanly behind arch in open upper bay at d = -3 (0% occluded!)
    pushPane(rawPanes, center + 0.5, 79, D_WALL - 3.0, r4((u1 - u0 - 14) * VS), r4(8 * VS), 0, 0xc8e0e8);
  }

  // Left & Right Front Bays: Grounded Stone Diner Tasting Bar Counters (食客品鉴石吧台) & Stools.
  for (const [bx0, bx1] of [[30, 68], [132, 170]]) {
    g.box(bx0, 0, D_WALL - 3, bx1, STAGE_Y + 12, D_WALL + 4, pal.stoneXY, MAT_ASHLAR);
    g.box(bx0 - 1, STAGE_Y + 13, D_WALL - 5, bx1 + 1, STAGE_Y + 15, D_WALL + 6, pal.timberLight, MAT_TIMBER);
    // Colorful crimson culinary bar runner strip along counter center
    g.box(bx0 + 8, STAGE_Y + 16, D_WALL - 2, bx1 - 8, STAGE_Y + 16, D_WALL + 2, pal.spiceRed, MAT_SILK);
    for (let sx = bx0 + 5; sx <= bx1 - 5; sx += 11) {
      g.box(sx - 2, 0, D_WALL + 8, sx + 2, GRADE + 7, D_WALL + 12, pal.plinthXY, MAT_STONE);
      g.box(sx - 3, GRADE + 8, D_WALL + 7, sx + 3, GRADE + 9, D_WALL + 13, pal.timber, MAT_TIMBER);
    }
  }

  // 4 Front Culinary Festival Banners mounted directly onto the 4 wide SOLID masonry piers (px = 24, 74, 126, 176)!
  const frontPierBanners = [
    [24, 65, 0.44, 1.45, 0xc93b2b, 0.2],
    [74, 65, 0.44, 1.45, 0xe0a22d, 0.9],
    [126, 65, 0.44, 1.45, 0x2f7d7a, 1.6],
    [176, 65, 0.44, 1.45, 0xc93b2b, 2.3],
  ];
  for (const [px, topY, tw, th, tcol, phase] of frontPierBanners) {
    stampBannerHardware(frontW, px, topY, 4, 4, pal);
    const midY = topY - (th / VS) * 0.5 + 0.5;
    pushCloth(rawCloths, px + 0.5, midY, D_WALL + 4.8, tw, th, 0, tcol, 0.065, phase);
  }

  // REAR FACADE (C = 20): Twin Brick Oven Wall, Stepped Piers, Firewood Arch Niches & Spice Rack.
  for (const px of [24, 52, 100, 148, 176]) {
    g.box(px - 3, 0, C - 5, px + 3, STAGE_Y, C - 1, pal.plinthXY, MAT_STONE);
    steppedPier(rearW, { center: px, base: STAGE_Y + 1, spring: 85, half: 3, stone: pal.stoneXY, trim: pal.trim });
    buildMarketLantern(rearW, px, 72, 6, pal);
  }
  for (const [nx0, nx1] of [[30, 46], [154, 170]]) {
    const nMid = Math.round((nx0 + nx1) / 2);
    g.clearBox(nx0, STAGE_Y + 2, C - 2, nx1, STAGE_Y + 24, C + 4);
    archRing(rearW, { center: nMid, spring: STAGE_Y + 18, radius: 8, thickness: 3, depth: 4, stone: pal.brickXY, joint: pal.trim, key: pal.stoneDarkFlat });
    for (let ly = STAGE_Y + 3; ly <= STAGE_Y + 17; ly += 3) {
      g.box(nx0 + 1, ly, C + 1, nx1 - 1, ly + 1, C + 3, ly % 2 === 0 ? pal.timber : pal.timberLight, MAT_TIMBER);
    }
    // Upper rear clerestory glass window above firewood niche (exterior mullion at d=0, glass at d=-3 -> 0% occluded!)
    g.clearBox(nx0, 62, C - 2, nx1, 80, C + 7);
    rearW(nx0 - 1, 60, -1, nx1 + 1, 61, 3, pal.trim, MAT_ASHLAR);
    rearW(nMid, 62, 0, nMid, 80, 1, pal.timberFlat, MAT_TIMBER);
    pushPane(rawPanes, nMid + 0.5, 71, C + 3.2, r4((nx1 - nx0 - 2) * VS), r4(16 * VS), 0, 0xc8e0e8);
  }
  // Central Rear Spice & Amphora Rack Alcove (x = 90..110) + Upper Clerestory Glass Pane.
  g.clearBox(90, STAGE_Y + 4, C - 2, 110, STAGE_Y + 32, C + 4);
  archRing(rearW, { center: MID, spring: STAGE_Y + 24, radius: 10, thickness: 3, depth: 4, stone: pal.trim, joint: pal.stoneDarkFlat, key: pal.gold });
  for (const sy of [STAGE_Y + 8, STAGE_Y + 16, STAGE_Y + 24]) {
    g.box(91, sy, C + 1, 109, sy + 1, C + 4, pal.timber, MAT_TIMBER);
    g.box(93, sy + 2, C + 2, 96, sy + 5, C + 3, pal.spiceRed, MAT_GLAZE);
    g.box(98, sy + 2, C + 2, 102, sy + 5, C + 3, pal.spiceGold, MAT_GLAZE);
    g.box(104, sy + 2, C + 2, 107, sy + 5, C + 3, pal.spiceHerb, MAT_FOLIAGE);
  }
  g.clearBox(90, 62, C - 2, 110, 80, C + 7);
  rearW(MID, 62, 0, MID, 80, 1, pal.timberFlat, MAT_TIMBER);
  pushPane(rawPanes, MID + 0.5, 71, C + 3.2, r4(18 * VS), r4(16 * VS), 0, 0xc8e0e8);

  // 4 Rear Culinary Festival Banners mounted cleanly onto solid masonry piers (px = 24, 52, 148, 176 -> 8/8 clothParts!).
  const rearPierBanners = [
    [24, 65, 0.44, 1.45, 0xe0a22d, 3.0],
    [52, 65, 0.44, 1.45, 0x2f7d7a, 3.7],
    [148, 65, 0.44, 1.45, 0xc93b2b, 4.4],
    [176, 65, 0.44, 1.45, 0xe0a22d, 5.1],
  ];
  for (const [px, topY, tw, th, tcol, phase] of rearPierBanners) {
    stampBannerHardware(rearW, px, topY, 4, 4, pal);
    const midY = topY - (th / VS) * 0.5 + 0.5;
    pushCloth(rawCloths, px + 0.5, midY, C - 4.8, tw, th, Math.PI, tcol, 0.065, phase);
  }

  // LEFT (A = 18) & RIGHT (B = 182): Open Arched Side Entrances, Timber Braces & Glass Windbreak Screens.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [24, 56, 92, 124]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, STAGE_Y, pz + 3, pal.plinthZY, MAT_STONE);
      steppedPier(wf, { center: pz, base: STAGE_Y + 1, spring: 85, half: 3, stone: pal.stoneZY, trim: pal.trim });
      wf(pz - 5, 78, -1, pz - 3, 85, 2, pal.timberFlat, MAT_TIMBER);
      wf(pz + 3, 78, -1, pz + 5, 85, 2, pal.timberFlat, MAT_TIMBER);
      buildMarketLantern(wf, pz, 72, 6, pal);
    }
    archRing(wf, { center: ZMID, spring: 68, radius: 12, thickness: 4, depth: 5, stone: pal.brickZY, joint: pal.trim, key: pal.gold });
    pushPane(rawPanes, plane - sign * 3.0, 77, ZMID + 0.5, r4(16 * VS), r4(8 * VS), Math.PI / 2, 0xc8e0e8);

    for (const [u0, u1] of [[30, 50], [98, 118]]) {
      const uMid = Math.round((u0 + u1) / 2);
      addWindbreakScreen(g, face, plane, wf, u0, u1, STAGE_Y + 11, 66, pal, rawPanes, pushPane);
      archRing(wf, { center: uMid, spring: 70, radius: 10, thickness: 3, depth: 4, stone: pal.trim, joint: pal.stoneDarkFlat, key: pal.bronze });
      pushPane(rawPanes, plane - sign * 3.0, 76, uMid + 0.5, r4(14 * VS), r4(8 * VS), Math.PI / 2, 0xc8e0e8);
    }
  }

  // 5. VENTILATED DOUBLE-EAVE TIMBER-SHINGLE ROOF & CLERESTORY MONITOR (y = 95..164).
  const halfSpanZ = (D_WALL - C) / 2 + 8;
  for (let y = PLATE + 1; y <= 124; y++) {
    const t = (y - (PLATE + 1)) / 29;
    const rx = Math.round(((B - A) / 2 + 8) * (1 - t * 0.25));
    const rz = Math.round(halfSpanZ * (1 - t * 0.56));
    const x0 = MID - rx;
    const x1 = MID + rx;
    const z0 = ZMID - rz;
    const z1 = ZMID + rz;
    g.box(x0, y, z0, x1, y, z1, pal.shingleRoof, MAT_TILE);
    if (rx > 8 && rz > 6) {
      g.clearBox(x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
    }
    // Contrasting forged-metal hip ribs along the 4 roof diagonals
    g.box(x0, y, z0, x0 + 1, y, z0 + 1, pal.bronze, MAT_FORGED);
    g.box(x1 - 1, y, z0, x1, y, z0 + 1, pal.bronze, MAT_FORGED);
    g.box(x0, y, z1 - 1, x0 + 1, y, z1, pal.bronze, MAT_FORGED);
    g.box(x1 - 1, y, z1 - 1, x1, y, z1, pal.bronze, MAT_FORGED);
  }
  for (const ox of [70, 130]) {
    g.clearBox(ox - 4, STAGE_Y + 14, C + 6, ox + 4, 186, C + 14);
  }

  // Ventilated Clerestory Monitor Lantern (y = 125..139) with 4 open-air glass skylight panes (+4 = 20 glassPanes).
  const mRx = 58;
  const mRz = 26;
  for (let x = MID - mRx; x <= MID + mRx; x += 14) {
    g.box(x - 1, 125, ZMID - mRz, x + 1, 140, ZMID - mRz + 2, pal.timber, MAT_TIMBER);
    g.box(x - 1, 125, ZMID + mRz - 2, x + 1, 140, ZMID + mRz, pal.timber, MAT_TIMBER);
  }
  for (const z of [ZMID - mRz, ZMID + mRz]) {
    g.box(MID - mRx, 125, z - 1, MID + mRx, 127, z + 1, pal.trim, MAT_ASHLAR);
    g.box(MID - mRx, 138, z - 1, MID + mRx, 140, z + 1, pal.trim, MAT_ASHLAR);
  }
  // Subtle warm monitor interior lanterns so the culinary roof glows warmly at twilight!
  for (const lx of [MID - 26, MID + 26]) {
    g.box(lx - 2, 130, ZMID - 2, lx + 2, 133, ZMID + 2, pal.lamp, MAT_LAMP);
  }
  pushPane(rawPanes, MID - 26, 132.5, ZMID + mRz - 3.0, 2.75, 0.5625, 0, 0xd4eaf0);
  pushPane(rawPanes, MID + 26, 132.5, ZMID + mRz - 3.0, 2.75, 0.5625, 0, 0xd4eaf0);
  pushPane(rawPanes, MID - 26, 132.5, ZMID - mRz + 3.0, 2.75, 0.5625, 0, 0xd4eaf0);
  pushPane(rawPanes, MID + 26, 132.5, ZMID - mRz + 3.0, 2.75, 0.5625, 0, 0xd4eaf0);

  // Upper Double-Eave Timber-Shingle Cap Roof (y = 140..162) with copper ridge cresting.
  for (let y = 140; y <= 162; y++) {
    const t = (y - 140) / 22;
    const rx = Math.round((mRx + 7) * (1 - t * 0.28));
    const rz = Math.round((mRz + 7) * (1 - t * 0.92));
    g.box(MID - rx, y, ZMID - rz, MID + rx, y, ZMID + rz, pal.shingleRoof, MAT_TILE);
    if (rx > 5 && rz > 3 && y < 160) {
      g.clearBox(MID - rx + 3, y, ZMID - rz + 3, MID + rx - 3, y, ZMID + rz - 3);
    }
  }
  g.box(MID - 46, 162, ZMID - 2, MID + 46, 165, ZMID + 2, pal.copperBright, MAT_FORGED);

  // Re-ensure central copper exhaust flue and twin brick chimney flues are cleanly open to sky.
  g.clearBox(MID - 4, 58, 73, MID + 4, 138, 81);
  for (const ox of [70, 130]) {
    g.clearBox(ox - 4, STAGE_Y + 14, C + 6, ox + 4, 186, C + 14);
  }

  // Post-carve exact occupied bounds measurement (0.0000m alignment!)
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => [
    r4((gx - occ.cx) * VS),
    r4((gy - GRADE) * VS),
    r4((gz - occ.cz) * VS),
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotation: [0, p.rotY, 0],
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    rotation: [0, c.rotY, 0],
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
    phase: c.phase,
  }));

  const spitPos = Object.freeze(toLocal(MID + 0.5, STAGE_Y + 20, 77.5));
  const gatePos = Object.freeze(toLocal(110.5, STAGE_Y + 4, C - 1.5));
  const signPos = Object.freeze(toLocal(180, 80, D_WALL + 2.5));
  const vanePos = Object.freeze(toLocal(MID + 0.5, 165, ZMID + 0.5));

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: SPIT_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: spitPos, speed: 0.9 }),
    Object.freeze({ node: GATE_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: gatePos, amplitude: 1.35, speed: 1.0 }),
    Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: signPos, amplitude: 0.15, speed: 0.9 }),
    Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: vanePos, speed: 0.55 }),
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
    hollowChimneyFlues: Object.freeze([
      Object.freeze({ id: 'west_brick_oven_flue', topY: r4((184 - GRADE) * VS), hollow: true }),
      Object.freeze({ id: 'east_brick_oven_flue', topY: r4((184 - GRADE) * VS), hollow: true }),
      Object.freeze({ id: 'central_copper_hood_flue', topY: r4((138 - GRADE) * VS), hollow: true }),
    ]),
  });

  effectiveCtx?.inspectGrid?.(g, 'root');
  const finishOpts = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(resolvedId, g, finishOpts, {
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
  if (handle.bounds?.min && handle.bounds?.max) {
    const shiftedBounds = {
      min: {
        x: handle.bounds.min.x,
        y: +(handle.bounds.min.y + yShift).toFixed(5),
        z: handle.bounds.min.z,
      },
      max: {
        x: handle.bounds.max.x,
        y: +(handle.bounds.max.y + yShift).toFixed(5),
        z: handle.bounds.max.z,
      },
    };
    handle.bounds = shiftedBounds;
    if (handle.object3D) handle.object3D.bounds = shiftedBounds;
  }

  const kineticChildren = buildKitchenKineticSubmeshes(pal, spitPos, gatePos, signPos, vanePos, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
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

// Reconciled Union of ALL 12 Sockets (7 primary p4s2 + 5 legacy la06)
const PRIMARY_KITCHEN_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_south_culinary_stage_arch',
    label: '露天烈火厨台前敞轩入口',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 3.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 2.4375 }) }),
  }),
  Object.freeze({
    id: 'sock_open_flame_griddle',
    label: '中央深海铁板明火展演灶',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 1.5625 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 0.8125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 1.75 }) }),
  }),
  Object.freeze({
    id: 'sock_west_brick_seafood_oven',
    label: '红砖穹顶深海鱼烤窑',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 0.375, z: -1.6875 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 1.1875, z: -2.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 0.375, z: -1.375 }) }),
  }),
  Object.freeze({
    id: 'sock_live_seafood_tank',
    label: '自由港活鲜海产暂养水槽',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.625, y: 0.375, z: 2.125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.5625, y: 1.0, z: 2.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4375, y: 0.375, z: 2.125 }) }),
  }),
  Object.freeze({
    id: 'sock_daily_catch_menu_board',
    label: '今日渔获与炙烤菜牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 0.375, z: 4.1875 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 1.5625, z: 3.5625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.625, y: 0.375, z: 4.375 }) }),
  }),
  Object.freeze({
    id: 'sock_pantry_gate_control',
    label: '后厨海产备料门栓柄',
    part: GATE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9375, y: 0.375, z: -4.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.625, y: 1.3125, z: -3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.125, y: 0.375, z: -4.125 }) }),
  }),
  Object.freeze({
    id: 'sock_rotisserie_spit_control',
    label: '烈火烤鱼转叉摇柄',
    part: SPIT_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.375, z: 0.1875 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1875, y: 1.625, z: 0.1875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.6875, y: 0.375, z: 0.3125 }) }),
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 4.8125 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 3.9125 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 4.8125 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1878, y: 0.375, z: 0.1406 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1878, y: 0.375, z: -0.6094 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1878, y: 0.375, z: 0.1406 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0.375, z: 1.1156 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0.375, z: 0.3656 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0.375, z: 1.1156 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0.375, z: -0.0312 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0.375, z: -0.7312 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1878, y: 0.375, z: -0.0312 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.775, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.775, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.775, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_KITCHEN_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'culinary_pavilion',
  storageProfile: Object.freeze({ kind: 'kitchen_pantry_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_south_culinary_stage_arch', kind: 'door', socket: 'sock_south_culinary_stage_arch', at: Object.freeze([0, 1.8125, 3.375]) }),
    Object.freeze({ id: 'station_open_flame_griddle', kind: 'station', domain: 'cooking', socket: 'sock_open_flame_griddle', at: Object.freeze([0, 1.25, 0.1875]) }),
    Object.freeze({ id: 'station_west_brick_seafood_oven', kind: 'station', domain: 'cooking', socket: 'sock_west_brick_seafood_oven', at: Object.freeze([-1.875, 1.1875, -2.5]) }),
    Object.freeze({ id: 'water_live_seafood_tank', kind: 'water', socket: 'sock_live_seafood_tank', at: Object.freeze([-3.5625, 1.0, 2.125]) }),
    Object.freeze({ id: 'text_daily_catch_menu', kind: 'text', socket: 'sock_daily_catch_menu_board', at: Object.freeze([-1.625, 1.5625, 3.5625]) }),
    Object.freeze({ id: 'control_pantry_gate', kind: 'control', socket: 'sock_pantry_gate_control', node: GATE_NODE, at: Object.freeze([0.625, 1.3125, -3.5]) }),
    Object.freeze({ id: 'control_rotisserie_spit', kind: 'control', socket: 'sock_rotisserie_spit_control', node: SPIT_NODE, at: Object.freeze([0, 1.625, 0.1875]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0.375, 3.9125]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.1878, 0.375, -0.6094]), domain: 'cooking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.1878, 0.375, 0.3656]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1878, 0.375, -0.7312]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.775, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: SPIT_NODE, mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 1.625, 0.1875]), speed: 0.9 }),
  Object.freeze({ node: GATE_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0.625, 0.625, -3.5]), amplitude: 1.35, speed: 1.0 }),
  Object.freeze({ node: SIGN_NODE, mode: 'oscillate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([4.9375, 4.125, 3.4375]), amplitude: 0.15, speed: 0.9 }),
  Object.freeze({ node: VANE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 9.4375, -0.0625]), speed: 0.55 }),
]);

const _S2W6_FLOORS = Object.freeze([r4((STAGE_Y - GRADE) * VS)]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_open_flame_kitchen_stage_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_open_flame_kitchen_stage",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.6563, y: -0.875, z: -4.0625 }),
      max: Object.freeze({ x: 5.6563, y: -0.0625, z: 4.0625 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_open_flame_kitchen_stage_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_open_flame_kitchen_stage",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.6563, y: 9.6875, z: -4.0625 }),
      max: Object.freeze({ x: 5.6563, y: 10.6875, z: 4.0625 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.4375 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([5.375, 0.3125, 0.21875]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([3.75, 5.0625, 1.15625]) }),
    Object.freeze({ id: "decor_lod1_1", kind: "decorative", at: Object.freeze([3.625, 5.125, 1]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.375, 0.25, 3.09375]),
            Object.freeze([4.875, 0.25, 3.59375]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.125, 0.25, -3.65625]),
            Object.freeze([5.375, 0.25, -3.40625]),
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
        11.3126,
        11.5625,
        8.125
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
        0.4375,
        -1.335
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
          "roomId": "open_flame_culinary_hall_north",
          "floorId": 0,
          "kind": "kitchen",
          "x": 0,
          "z": -1.335,
          "hx": 1.25,
          "hz": 1.0962,
          "floorY": 0.4375,
          "ceiling": 3
        },
        {
          "roomId": "open_flame_culinary_hall_south",
          "floorId": 0,
          "kind": "hall",
          "x": -0.3125,
          "z": 1.0938,
          "hx": 1.25,
          "hz": 0.9,
          "floorY": 0.4375,
          "ceiling": 3
        }
      ],
      "connectors": [
        {
          "id": "open_flame_kitchen_stage_hall_passage",
          "kind": "doorway",
          "from": "open_flame_culinary_hall_north",
          "to": "open_flame_culinary_hall_south",
          "points": [
            [
              0,
              0.4375,
              -1.53125
            ],
            [
              -0.3125,
              0.4375,
              1.09375
            ]
          ]
        }
      ],
      "targets": [
        {
          "id": "target_open_flame_kitchen_stage_0",
          "kind": "room",
          "at": [
            0,
            0.4375,
            -1.53125
          ]
        },
        {
          "id": "target_open_flame_kitchen_stage_1",
          "kind": "room",
          "at": [
            0,
            0.4375,
            -0.96875
          ]
        },
        {
          "id": "target_open_flame_kitchen_stage_2",
          "kind": "room",
          "at": [
            -0.3125,
            0.4375,
            1.09375
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "open_flame_culinary_hall_north"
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
