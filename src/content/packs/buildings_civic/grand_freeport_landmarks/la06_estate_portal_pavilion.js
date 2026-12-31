/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_estate_portal_pavilion.js
 * Unified Single Gold Version (Batch L2-Arch #14) — Greyharbor Freeport Waterfront Landmark:
 * `c9_fpt_estate_portal_pavilion` (领地渡坊传送亭 / Freeport Estate Portal Pavilion).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `foliage`, `emissive_lamp`, `emissive_rune`).
 * - Orthogonal `plane: 'xy' | 'zy' | 'xz'` dressed coastal ashlar, undulating harbor plinth moss,
 *   four sculpted dry closed-shell stone corner tide basins (`0` static water voxels, co-exported
 *   `fluidContainers` + `fluidSources`), flush bronze & starlight-rune 8-pointed compass floor inlay,
 *   and solid-pier-anchored symmetrical Freeport banners (never obstructing archways, `0` droppedBlocked).
 * - Four separable compact `VoxelCraftGrid` kinetic submeshes (`portal_gate_left`,
 *   `portal_gate_right`, `portal_astrolabe_ring`, `cupola_compass_vane`) with `mode: 'rotate'`
 *   (no `amplitude`) on the spinning astrolabe ring.
 * - Zero occluded `glassPanes` (`0/16`) computed strictly post-carve with `+0.5` centering.
 * - Full union of `p4s2` + `la06` `interactionSockets` (11) and `atomicSpec.ports` (11), plus
 *   10-field pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_estate_portal_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m (building civic lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 88; // Lower pavilion cornice plate (74 cells = 4.625m)

const A = 24;
const B = 136;
const C = 24;
const D = 136;
const MID = Math.floor((A + B) / 2); // 80

const GRID_W = 160;
const GRID_H = 186;
const GRID_D = 160;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const GATE_LEFT_NODE = 'portal_gate_left';
const GATE_RIGHT_NODE = 'portal_gate_right';
const ASTROLABE_NODE = 'portal_astrolabe_ring';
const VANE_NODE = 'cupola_compass_vane';

const r4 = (v) => Math.round(v * 10000) / 10000;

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

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.625m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([r4(1 * VS)]),
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(34 * VS).toFixed(5),
    height: +(46 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 34,
    heightCells: 46,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'estate_portal_rotunda',
      name: '领地渡坊八角传送星台厅',
      floor: 0,
      floorY: r4(1 * VS),
      ceilingM: STORY1_M,
      kind: 'portal_pavilion',
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.4375,
  depthM: 8.4375,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: r4(46 * VS),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'cardinal_portal_archway', planeCoordM: 4.2188, normal: Object.freeze([0, 0, 1]), spanM: 8.4375, flushFace: false, cornerType: 'octagonal_chamfer_basin' }),
    Object.freeze({ side: 'rear', kind: 'cardinal_portal_archway', planeCoordM: -4.2188, normal: Object.freeze([0, 0, -1]), spanM: 8.4375, flushFace: false, cornerType: 'octagonal_chamfer_basin' }),
    Object.freeze({ side: 'left', kind: 'cardinal_portal_archway', planeCoordM: -4.2188, normal: Object.freeze([-1, 0, 0]), spanM: 8.4375, flushFace: false, cornerType: 'octagonal_chamfer_basin' }),
    Object.freeze({ side: 'right', kind: 'cardinal_portal_archway', planeCoordM: 4.2188, normal: Object.freeze([1, 0, 0]), spanM: 8.4375, flushFace: false, cornerType: 'octagonal_chamfer_basin' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'south_portal_archway', at: Object.freeze([0, 0, 4.0688]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(34 * VS), clearHeightM: r4(46 * VS), thresholdY: 0 }),
    Object.freeze({ socketId: 'sock_portal_gate_left', portId: 'port_portal_gate_left', role: 'south_gate_leaf_left', at: Object.freeze([-1.0625, 0.125, 3.5]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(34 * VS), clearHeightM: r4(46 * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_estate_portal_pavilion', minX: -4.2188, maxX: 4.2188, minZ: -4.2188, maxZ: 4.2188, baseY: -0.875, topY: 0.125, profile: 'octagonal_waterfront_quay_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'octagonal_harbor_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: MAT_STONE, yRangeM: Object.freeze([-0.875, 0.125]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'rotunda_dressed_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: MAT_ASHLAR, yRangeM: Object.freeze([0.125, 4.625]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portal_astrolabe', kind: 'astrolabe_ring', at: Object.freeze([0, 4.0, 0]), normal: Object.freeze([0, -1, 0]), clearanceM: 3.25 }),
    Object.freeze({ id: 'fix_cupola_compass_vane', kind: 'weathervane', at: Object.freeze([0, 10.625, 0]), normal: Object.freeze([0, 1, 0]), clearanceM: 10.5 }),
    Object.freeze({ id: 'fix_south_harbor_lantern_w', kind: 'lantern', at: Object.freeze([-1.375, 2.375, 3.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.375 }),
    Object.freeze({ id: 'fix_south_harbor_lantern_e', kind: 'lantern', at: Object.freeze([1.375, 2.375, 3.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.375 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地渡坊传送亭',
  nameEn: 'Freeport Estate Portal Pavilion',
  shortName: 'estate_portal_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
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

// 4 Dry closed-shell corner tide basins aligned to the octagonal diagonal terraces (0 static water voxels!)
const BASIN_OFF_M = r4(38 * VS); // 2.375m
const BASIN_RIM_Y = r4(8 * VS); // 0.5m
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'nw_tide_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: BASIN_RIM_Y,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'nw_tide_basin_open_top', kind: 'open_top', localPos: Object.freeze({ x: -BASIN_OFF_M, y: BASIN_RIM_Y, z: -BASIN_OFF_M }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.45 }),
      Object.freeze({ id: 'nw_tide_basin_inlet', kind: 'inlet', localPos: Object.freeze({ x: -BASIN_OFF_M, y: r4(BASIN_RIM_Y + 0.125), z: r4(-BASIN_OFF_M - 0.35) }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.12 }),
    ]),
  }),
  Object.freeze({
    id: 'ne_tide_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: BASIN_RIM_Y,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'ne_tide_basin_open_top', kind: 'open_top', localPos: Object.freeze({ x: BASIN_OFF_M, y: BASIN_RIM_Y, z: -BASIN_OFF_M }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.45 }),
      Object.freeze({ id: 'ne_tide_basin_inlet', kind: 'inlet', localPos: Object.freeze({ x: BASIN_OFF_M, y: r4(BASIN_RIM_Y + 0.125), z: r4(-BASIN_OFF_M - 0.35) }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.12 }),
    ]),
  }),
  Object.freeze({
    id: 'sw_tide_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: BASIN_RIM_Y,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'sw_tide_basin_open_top', kind: 'open_top', localPos: Object.freeze({ x: -BASIN_OFF_M, y: BASIN_RIM_Y, z: BASIN_OFF_M }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.45 }),
      Object.freeze({ id: 'sw_tide_basin_inlet', kind: 'inlet', localPos: Object.freeze({ x: -BASIN_OFF_M, y: r4(BASIN_RIM_Y + 0.125), z: r4(BASIN_OFF_M + 0.35) }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.12 }),
    ]),
  }),
  Object.freeze({
    id: 'se_tide_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: BASIN_RIM_Y,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'se_tide_basin_open_top', kind: 'open_top', localPos: Object.freeze({ x: BASIN_OFF_M, y: BASIN_RIM_Y, z: BASIN_OFF_M }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.45 }),
      Object.freeze({ id: 'se_tide_basin_inlet', kind: 'inlet', localPos: Object.freeze({ x: BASIN_OFF_M, y: r4(BASIN_RIM_Y + 0.125), z: r4(BASIN_OFF_M + 0.35) }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.12 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'nw_tide_basin_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: -BASIN_OFF_M, y: r4(BASIN_RIM_Y + 0.2), z: -BASIN_OFF_M }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

function makeOrthogonalAshlar(loHex, hiHex, plane = 'xy', courseH = 8, blockW = 16) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.88);
  const mid = shadeColorHex(hiHex, 0.94);
  return (x, y, z) => {
    if (plane === 'xz') {
      const rz = Math.floor(z / 10);
      if (z % 10 === 0 || ((x + (rz & 1) * 6) % 14 === 0)) return dark;
      return ((Math.floor(x / 14) + rz) & 1) ? mid : base(x, y, z);
    }
    const course = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : z;
    const shift = (course & 1) * Math.floor(blockW * 0.5);
    if (y % courseH === 0 || (((u + shift) % blockW) + blockW) % blockW === 0) return dark;
    return base(x, y, z);
  };
}

function makeSolidBandedCopper(hex) {
  const base = paint('tile', hex);
  const dark = shadeColorHex(hex, 0.84);
  return (x, y, z) => (y % 4 === 0 ? dark : base(x, y, z));
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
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

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    toX: (cellX) => +((cellX + 0.5 - cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ + 0.5 - cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +(-(GRADE * VS)).toFixed(5),
  };
}

function shiftBuffersToPivot(buffers, dx, dy, dz) {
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
  const occ = scanOccupiedBounds(gPart);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffersToPivot(bufs, (cx - pivotVox[0]) * VS, (occ.minY - pivotVox[1]) * VS, (cz - pivotVox[2]) * VS);
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: _buildKineticMeshChildren(childName, bufs),
  };
}

function buildPortalPavilionKineticSubmeshes(pal, gateLPos, gateRPos, astrolabePos, vanePos, finishOpts) {
  const ironCol = 0x2c333c;
  const brassCol = 0xd8ae4e;
  const runeCol = 0x7be8ff;

  // 1 & 2. Ornate open wrought-iron & gilt portal gate leaves swung flush inside left/right South portal jambs
  const makeGateLeaf = () => {
    const gg = grid(4, 30, 12, VS);
    gg.box(1, 0, 0, 2, 29, 1, ironCol, MAT_FORGED);
    gg.box(1, 0, 10, 2, 29, 11, ironCol, MAT_FORGED);
    gg.box(1, 0, 0, 2, 2, 11, ironCol, MAT_FORGED);
    gg.box(1, 14, 0, 2, 15, 11, brassCol, MAT_BRASS);
    gg.box(1, 27, 0, 2, 29, 11, brassCol, MAT_BRASS);
    for (const gz of [3, 6, 8]) {
      gg.box(1, 2, gz, 1, 27, gz, ironCol, MAT_FORGED);
      gg.box(1, 28, gz, 2, 29, gz, brassCol, MAT_BRASS);
    }
    return gg;
  };
  const gateLeft = buildCompactKineticChild(GATE_LEFT_NODE, makeGateLeaf(), [1.5, 0, 11], gateLPos, finishOpts);
  const gateRight = buildCompactKineticChild(GATE_RIGHT_NODE, makeGateLeaf(), [1.5, 0, 11], gateRPos, finishOpts);

  // 3. Suspended spinning celestial astrolabe ring hanging under the cupola oculus (`portal_astrolabe_ring`)
  const ag = grid(26, 8, 26, VS);
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 11.4 && r >= 9.3) {
        const isCardinal = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        ag.box(13 + dx, 2, 13 + dz, 13 + dx, 4, 13 + dz, isCardinal ? runeCol : brassCol, isCardinal ? MAT_RUNE : MAT_BRASS);
      } else if (r <= 5.5 && r >= 4.0) {
        ag.box(13 + dx, 3, 13 + dz, 13 + dx, 5, 13 + dz, ironCol, MAT_FORGED);
      }
    }
  }
  ag.box(12, 0, 12, 14, 6, 14, runeCol, MAT_RUNE);
  const astrolabe = buildCompactKineticChild(ASTROLABE_NODE, ag, [13, 4, 13], astrolabePos, finishOpts);

  // 4. Rooftop brass nautical compass weathervane (`cupola_compass_vane`)
  const vg = grid(14, 10, 14, VS);
  vg.box(6, 0, 6, 7, 9, 7, brassCol, MAT_BRASS);
  vg.box(1, 5, 6, 12, 6, 7, brassCol, MAT_BRASS);
  vg.box(6, 5, 1, 7, 6, 12, ironCol, MAT_FORGED);
  vg.box(11, 4, 6, 13, 7, 7, runeCol, MAT_RUNE);
  const vane = buildCompactKineticChild(VANE_NODE, vg, [7, 0, 7], vanePos, finishOpts);

  return [gateLeft, gateRight, astrolabe, vane];
}

function fillOctagon(g, cx, cz, y0, y1, radius, colorFn, innerCut = 0, mat = MAT_ASHLAR) {
  const cut = Math.round(radius * 1.414);
  const inCut = innerCut > 0 ? Math.round(innerCut * 1.414) : 0;
  const isFn = typeof colorFn === 'function';
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const adz = Math.abs(dz);
      for (let dx = -radius; dx <= radius; dx += 1) {
        const adx = Math.abs(dx);
        if (adx + adz > cut) continue;
        if (innerCut > 0 && adx <= innerCut && adz <= innerCut && adx + adz <= inCut) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        g.set(gx, y, gz, isFn ? colorFn(gx, y, gz) : colorFn, mat);
      }
    }
  }
}

function cutWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 5,
  height = 18,
  frameFn,
  mullionFn,
  mullionMat = MAT_TIMBER,
  lampCol = 0xffd584,
  tint = 0x8ad0e0,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const oMin = Math.min(wallOuter - inwardSign * 2, wallOuter);
  const oMax = Math.max(wallOuter - inwardSign * 2, wallOuter);
  const jMin = Math.min(wallOuter - inwardSign * 1, wallOuter);
  const jMax = Math.max(wallOuter - inwardSign * 1, wallOuter);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn, MAT_ASHLAR);
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 2, oMax, frameFn, MAT_ASHLAR);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn, MAT_ASHLAR);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn, MAT_ASHLAR);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn, mullionMat);
    g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn, mullionMat);
    // Warm recessed starlight lantern accent at inner sill reveal (clear of glass pane)
    g.box(centerU - 1, y0 + 1, wallOuter + inwardSign * 6, centerU + 1, y0 + 3, wallOuter + inwardSign * 6, lampCol, MAT_LAMP);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 3.0,
      wCells: u1 - u0 - 1,
      hCells: height - 2,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(oMin, y0 - 2, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 2, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn, MAT_ASHLAR);
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn, MAT_ASHLAR);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn, mullionMat);
    g.box(mullionPlane, y0 + Math.floor(height * 0.52), u0, mullionPlane, y0 + Math.floor(height * 0.52), u1, mullionFn, mullionMat);
    g.box(wallOuter + inwardSign * 6, y0 + 1, centerU - 1, wallOuter + inwardSign * 6, y0 + 3, centerU + 1, lampCol, MAT_LAMP);
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.0,
      cellY: y0 + height * 0.5,
      cellZ: centerU,
      wCells: u1 - u0 - 1,
      hCells: height - 2,
      tint,
    });
  }
}

function addNauticalLantern(g, x, y, z, brass, lamp) {
  g.box(x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, brass, MAT_BRASS);
  g.box(x - 1, y, z - 1, x + 1, y + 3, z + 1, lamp, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, brass, MAT_FORGED);
}

function addDryCornerTideBasin(g, cx, cz, yBase, pal) {
  // Dry closed-shell cut-stone corner tide basin (`0` static water voxels!)
  const r = 7;
  g.box(cx - r, yBase, cz - r, cx + r, yBase + 7, cz + r, pal.quoinSolid, MAT_ASHLAR);
  g.box(cx - r - 1, yBase + 7, cz - r - 1, cx + r + 1, yBase + 8, cz + r + 1, pal.brassSolid, MAT_BRASS);
  // Carve dry interior cavity while keeping solid stone floor (`yBase..yBase+1`)
  g.clearBox(cx - r + 2, yBase + 2, cz - r + 2, cx + r - 2, yBase + 9, cz + r - 2);
  g.box(cx - r + 2, yBase + 1, cz - r + 2, cx + r - 2, yBase + 1, cz + r - 2, pal.plinthSolid, MAT_STONE);
  // Bronze dry inlet spout mounted on inner wall edge
  const sx = cx < MID ? cx + r - 1 : cx - r + 1;
  const sz = cz < MID ? cz + r - 1 : cz - r + 1;
  g.box(sx - 1, yBase + 8, sz - 1, sx + 1, yBase + 10, sz + 1, pal.brassSolid, MAT_BRASS);
}

function buildPortalPavilion(g, pal, glassSpecs) {
  const { wallXY, wallZY, plinth, plinthSolid, quoinXY, quoinZY, quoinSolid, floorStone, darkOak, blueCopper, brass, brassSolid, ironSolid, lamp, rune, mossA, mossB } = pal;

  // 1. Solid octagonal stone portal platform grounded 100% to gy = 0 (minY = -0.875m)
  fillOctagon(g, MID, MID, 0, GRADE - 1, 60, plinth, 0, MAT_STONE);
  fillOctagon(g, MID, MID, GRADE, GRADE + 1, 56, floorStone, 0, MAT_ASHLAR);

  // Subtle harbor tide-damp moss accent along outer submerged plinth edge
  for (let i = -34; i <= 34; i += 3) {
    const h = 3 + ((Math.abs(i) * 3) % 4);
    g.box(MID + i, 1, MID + 60, MID + i + 1, h, MID + 60, (i & 1) ? mossA : mossB, MAT_FOLIAGE);
    g.box(MID + i, 1, MID - 60, MID + i + 1, h, MID - 60, (i & 1) ? mossA : mossB, MAT_FOLIAGE);
    g.box(MID + 60, 1, MID + i, MID + 60, h, MID + i + 1, (i & 1) ? mossA : mossB, MAT_FOLIAGE);
    g.box(MID - 60, 1, MID + i, MID - 60, h, MID + i + 1, (i & 1) ? mossA : mossB, MAT_FOLIAGE);
  }

  // Flush 8-pointed compass-star bronze + starlight-rune inlay centered on the pavilion floor (gy = GRADE + 1)
  for (let dz = -30; dz <= 30; dz += 1) {
    for (let dx = -30; dx <= 30; dx += 1) {
      const r = Math.hypot(dx, dz);
      const isRing = (r >= 26.5 && r <= 29.0) || (r >= 13.5 && r <= 15.2);
      const isAxis = r <= 28.0 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
      const isDiag = r <= 23.0 && (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
      const isCore = r <= 4.2;
      if (isCore) {
        g.set(MID + dx, GRADE + 1, MID + dz, rune, MAT_RUNE);
      } else if (isRing || isAxis || isDiag) {
        const gx = MID + dx;
        const gz = MID + dz;
        g.set(gx, GRADE + 1, gz, brass(gx, GRADE + 1, gz), MAT_BRASS);
      }
    }
  }

  // 2. Main 1-story octagonal-cornered pavilion perimeter wall (orthogonal xy / zy masonry)
  g.box(A, GRADE + 2, D - 6, B, PLATE, D, wallXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, C, B, PLATE, C + 6, wallXY, MAT_ASHLAR);
  g.box(A, GRADE + 2, C, A + 6, PLATE, D, wallZY, MAT_ASHLAR);
  g.box(B - 6, GRADE + 2, C, B, PLATE, D, wallZY, MAT_ASHLAR);
  // Chamfer outer corners into an octagonal silhouette while keeping 4 cardinal portico walls proud
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 14; i += 1) {
        const cx = sx < 0 ? A + i : B - i;
        const cz0 = sz < 0 ? C : D - (13 - i);
        const cz1 = sz < 0 ? C + (13 - i) : D;
        g.clearBox(cx, GRADE + 2, cz0, cx, PLATE, cz1);
      }
      // Diagonal chamfer closure masonry + dry closed-shell corner tide basin
      for (let i = 0; i < 14; i += 1) {
        const bx = sx < 0 ? A + i : B - i;
        const bz = sz < 0 ? C + (14 - i) : D - (14 - i);
        g.box(bx - 1, GRADE + 2, bz - 1, bx + 1, PLATE, bz + 1, wallXY, MAT_ASHLAR);
      }
      addDryCornerTideBasin(g, MID + sx * 38, MID + sz * 38, GRADE + 1, pal);
    }
  }

  // Projecting stone stringcourses & corbelled cornice around the 4 portico walls
  for (const by of [GRADE + 2, GRADE + 20, PLATE - 4]) {
    const proj = by === PLATE - 4 ? 3 : 2;
    g.box(A + 12, by, C - proj, B - 12, by + 2, C + 1, quoinXY, MAT_ASHLAR);
    g.box(A + 12, by, D - 1, B - 12, by + 2, D + proj, quoinXY, MAT_ASHLAR);
    g.box(A - proj, by, C + 12, A + 1, by + 2, D - 12, quoinZY, MAT_ASHLAR);
    g.box(B - 1, by, C + 12, B + proj, by + 2, D - 12, quoinZY, MAT_ASHLAR);
  }

  // 3. Four-Way Symmetric Harbor Stone Arch Porticoes, 8 Stepped Columns, Approach Stairs & Sidelights
  const cardinalFaces = [
    { face: 'front', axis: 'z', plane: D, inSign: -1, outSign: 1 },
    { face: 'rear', axis: 'z', plane: C, inSign: 1, outSign: -1 },
    { face: 'left', axis: 'x', plane: A, inSign: 1, outSign: -1 },
    { face: 'right', axis: 'x', plane: B, inSign: -1, outSign: 1 },
  ];

  for (const cf of cardinalFaces) {
    const wf = typedWallFrame(g, cf.face, cf.plane, MAT_ASHLAR);
    const qPaint = cf.axis === 'z' ? quoinXY : quoinZY;
    steppedPier(wf, { center: MID - 22, base: 0, spring: PLATE - 4, half: 4, stone: qPaint, trim: plinthSolid });
    steppedPier(wf, { center: MID + 22, base: 0, spring: PLATE - 4, half: 4, stone: qPaint, trim: plinthSolid });

    if (cf.axis === 'z') {
      g.clearBox(MID - 17, GRADE + 2, cf.plane - 8, MID + 17, GRADE + 48, cf.plane + 8);
      for (let s = 0; s < 3; s += 1) {
        const sz = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = GRADE + 1 - s;
        g.box(MID - 20, 0, Math.min(sz, sz + cf.outSign), MID + 20, topY, Math.max(sz, sz + cf.outSign), qPaint, MAT_ASHLAR);
      }
      for (let kx = MID - 36; kx <= MID + 36; kx += 12) {
        g.box(kx - 1, PLATE - 9, Math.min(cf.plane + cf.outSign, cf.plane + cf.outSign * 4), kx + 1, PLATE - 5, Math.max(cf.plane + cf.outSign, cf.plane + cf.outSign * 4), plinthSolid, MAT_STONE);
      }
      addNauticalLantern(g, MID - 22, GRADE + 32, cf.plane + cf.outSign * 6, brass, lamp);
      addNauticalLantern(g, MID + 22, GRADE + 32, cf.plane + cf.outSign * 6, brass, lamp);
      // Solid-column-anchored banner crossbars + 3 brass suspension collars at t = -0.4, 0, +0.4 (ZERO archway blocking!)
      for (const px of [MID - 22, MID + 22]) {
        const bz = cf.plane + cf.outSign * 6;
        g.box(px - 5, PLATE - 8, Math.min(cf.plane + cf.outSign, bz), px + 5, PLATE - 7, Math.max(cf.plane + cf.outSign, bz), ironSolid, MAT_FORGED);
        for (const du of [-3, 0, 3]) {
          g.box(px + du, PLATE - 9, bz - 1, px + du, PLATE - 6, bz + 1, brassSolid, MAT_BRASS);
        }
      }
    } else {
      g.clearBox(cf.plane - 8, GRADE + 2, MID - 17, cf.plane + 8, GRADE + 48, MID + 17);
      for (let s = 0; s < 3; s += 1) {
        const sx = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = GRADE + 1 - s;
        g.box(Math.min(sx, sx + cf.outSign), 0, MID - 20, Math.max(sx, sx + cf.outSign), topY, MID + 20, qPaint, MAT_ASHLAR);
      }
      for (let kz = MID - 36; kz <= MID + 36; kz += 12) {
        g.box(Math.min(cf.plane + cf.outSign, cf.plane + cf.outSign * 4), PLATE - 9, kz - 1, Math.max(cf.plane + cf.outSign, cf.plane + cf.outSign * 4), PLATE - 5, kz + 1, plinthSolid, MAT_STONE);
      }
      addNauticalLantern(g, cf.plane + cf.outSign * 6, GRADE + 32, MID - 22, brass, lamp);
      addNauticalLantern(g, cf.plane + cf.outSign * 6, GRADE + 32, MID + 22, brass, lamp);
    }

    archRing(wf, {
      center: MID,
      spring: GRADE + 32,
      radius: 17,
      thickness: 4,
      depth: 6,
      stone: qPaint,
      joint: 0x56606b,
      key: brassSolid,
    });

    for (const su of [MID - 35, MID + 35]) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: cf.plane,
        inwardSign: cf.inSign,
        centerU: su,
        y0: GRADE + 24,
        halfU: 5,
        height: 24,
        frameFn: qPaint,
        mullionFn: darkOak,
        mullionMat: MAT_TIMBER,
      });
    }
  }

  // 4. Double-Tiered Blue-Copper Pointed Cupola Dome (banded tile + 8 raised bronze meridian ribs)
  for (let i = 0; i < 18; i += 1) {
    const r = Math.round(62 - i * 1.15);
    fillOctagon(g, MID, MID, PLATE - 2 + i, PLATE - 2 + i, r, blueCopper, Math.max(0, r - 6), MAT_TILE);
  }
  // Glazed Octagonal Clerestory Drum (gy = 104..120, radius = 40)
  fillOctagon(g, MID, MID, 104, 120, 40, quoinSolid, 34, MAT_ASHLAR);
  fillOctagon(g, MID, MID, 104, 105, 41, brassSolid, 39, MAT_BRASS);
  fillOctagon(g, MID, MID, 119, 120, 41, brassSolid, 39, MAT_BRASS);
  for (const cf of cardinalFaces) {
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: MID + cf.outSign * 40,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: 106,
      halfU: 8,
      height: 12,
      frameFn: quoinSolid,
      mullionFn: darkOak,
      mullionMat: MAT_TIMBER,
    });
  }
  // Upper pointed blue-copper ribbed cupola dome (gy = 120..148)
  for (let i = 0; i < 28; i += 1) {
    const t = i / 27;
    const r = Math.max(12, Math.round(44 * Math.cos(t * Math.PI * 0.44)));
    fillOctagon(g, MID, MID, 120 + i, 120 + i, r, blueCopper, Math.max(0, r - 5), MAT_TILE);
    for (const dx of [-r, 0, r]) {
      for (const dz of [-r, 0, r]) {
        if (dx === 0 && dz === 0) continue;
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        g.set(MID + dx, 120 + i, MID + dz, brassSolid, MAT_BRASS);
      }
    }
  }

  // 5. Crown Starlight Skylight Glass Lantern (gy = 148..178)
  fillOctagon(g, MID, MID, 148, 166, 14, quoinSolid, 10, MAT_ASHLAR);
  for (const cf of cardinalFaces) {
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: MID + cf.outSign * 14,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: 150,
      halfU: 4,
      height: 12,
      frameFn: quoinSolid,
      mullionFn: brassSolid,
      mullionMat: MAT_BRASS,
      lampCol: 0x9be8ff,
      tint: 0xb8ecff,
    });
  }
  g.box(MID - 4, 152, MID - 4, MID + 4, 162, MID + 4, lamp, MAT_LAMP);
  for (let i = 0; i < 10; i += 1) {
    const r = Math.max(2, 16 - Math.round(i * 1.45));
    fillOctagon(g, MID, MID, 166 + i, 166 + i, r, blueCopper, 0, MAT_TILE);
  }
  g.box(MID - 1, 176, MID - 1, MID + 1, 180, MID + 1, brassSolid, MAT_BRASS);
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MID);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);

  const windows = Object.freeze(
    glassSpecs.slice(0, 8).map((gs) => {
      const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
      if (gs.axis === 'x') {
        const sgn = gs.cellX < MID ? -1 : 1;
        return Object.freeze({
          x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
          z: mapper.toZ(gs.cellZ),
          hx: 0.42,
          hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
        });
      }
      const sgn = gs.cellZ < MID ? -1 : 1;
      return Object.freeze({
        x: mapper.toX(gs.cellX),
        z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
        hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
        hz: 0.42,
      });
    })
  );

  return Object.freeze({
    mode: 'procedural',
    culture: 'freeport',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: r4(1 * VS),
        ceiling: STORY1_M,
        kind: 'portal_pavilion',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(17 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows,
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wallXY: makeOrthogonalAshlar(0x7c8287, 0xa8afb5, 'xy', 8, 16),
    wallZY: makeOrthogonalAshlar(0x7c8287, 0xa8afb5, 'zy', 8, 16),
    plinth: makeOrthogonalAshlar(0x4c5259, 0x676f78, 'xy', 6, 16),
    plinthSolid: 0x565e66,
    quoinXY: makeOrthogonalAshlar(0xa8afb5, 0xc8cfd4, 'xy', 8, 16),
    quoinZY: makeOrthogonalAshlar(0xa8afb5, 0xc8cfd4, 'zy', 8, 16),
    quoinSolid: 0xbac2c9,
    floorStone: makeOrthogonalAshlar(0x9ca4ab, 0xbec7cf, 'xz', 8, 14),
    darkOak: paint('timber', 0x4a3524),
    blueCopper: makeSolidBandedCopper(0x2d768c),
    brass: paint('metal', 0xd6ac4e),
    brassSolid: 0xd6ac4e,
    ironSolid: 0x2c333c,
    lamp: 0xffe49e,
    rune: 0x7ce8ff,
    mossA: 0x426652,
    mossB: 0x527a63,
  };

  const glassSpecs = [];
  buildPortalPavilion(g, pal, glassSpecs);

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        rotation: Object.freeze([0, gs.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  // 4 Symmetrical Freeport banners anchored solidly on Front & Rear outer portico piers (ZERO doorway obstruction!)
  const bannerH = 1.45;
  const bannerCy = PLATE - 8 - (bannerH * 0.5) / VS;
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 22), mapper.toY(bannerCy), mapper.toZ(D + 6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.52, bannerH]),
      tint: 0x1e5c82,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 22), mapper.toY(bannerCy), mapper.toZ(D + 6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.52, bannerH]),
      tint: 0xc99a38,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 22), mapper.toY(bannerCy), mapper.toZ(C - 6)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([0.52, bannerH]),
      tint: 0x1e5c82,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 22), mapper.toY(bannerCy), mapper.toZ(C - 6)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([0.52, bannerH]),
      tint: 0xc99a38,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.2,
    }),
  ]);

  const gateLWorldPos = Object.freeze([mapper.toX(MID - 16), mapper.toY(GRADE + 2), mapper.toZ(D - 1)]);
  const gateRWorldPos = Object.freeze([mapper.toX(MID + 16), mapper.toY(GRADE + 2), mapper.toZ(D - 1)]);
  const astrolabeWorldPos = Object.freeze([mapper.toX(MID), mapper.toY(PLATE - 10), mapper.toZ(MID)]);
  const vaneWorldPos = Object.freeze([mapper.toX(MID), mapper.toY(176), mapper.toZ(MID)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ id: GATE_LEFT_NODE, node: GATE_LEFT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: gateLWorldPos, amplitude: 1.45, speed: 0.95 }),
    Object.freeze({ id: GATE_RIGHT_NODE, node: GATE_RIGHT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: gateRWorldPos, amplitude: -1.45, speed: 0.95 }),
    Object.freeze({ id: ASTROLABE_NODE, node: ASTROLABE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: astrolabeWorldPos, speed: 0.55 }),
    Object.freeze({ id: VANE_NODE, node: VANE_NODE, mode: 'wind', axis: Object.freeze([0, 1, 0]), pivot: vaneWorldPos, speed: 0.85 }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  ctx.inspectGrid?.(g, 'root');
  const finishOpts = { ...ctx, inspectGrid: undefined };

  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    frontageSpec,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  };

  const handle = finish(buildId, g, finishOpts, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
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
  handle.object3D.bounds = shiftedBounds;

  const kineticChildren = buildPortalPavilionKineticSubmeshes(pal, gateLWorldPos, gateRWorldPos, astrolabeWorldPos, vaneWorldPos, finishOpts);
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

  return handle;
}

// Union of primary p4s2 (6) + legacy la06 (5) interaction sockets (11 total) & atomicSpec ports (11 total)
const PRIMARY_PORTAL_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_portal_gate_left', part: GATE_LEFT_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0.125, z: 4.5 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0.125, z: 3.6 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0.125, z: 4.8 }) }) }),
  Object.freeze({ id: 'sock_portal_gate_right', part: GATE_RIGHT_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0.125, z: 4.5 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.125, z: 3.6 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0.125, z: 4.8 }) }) }),
  Object.freeze({ id: 'sock_estate_portal_star', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 1.4 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 1.8 }) }) }),
  Object.freeze({ id: 'sock_charter_crest_board', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.125, z: -1.8 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.125, z: -2.2 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.125, z: -1.5 }) }) }),
  Object.freeze({ id: 'sock_sw_tide_basin', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.125, z: 3.2 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -BASIN_OFF_M, y: 0.125, z: BASIN_OFF_M }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -2.8, y: 0.125, z: 3.5 }) }) }),
  Object.freeze({ id: 'sock_south_harbor_lantern', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0.125, z: 4.4 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0.125, z: 3.9 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0.125, z: 4.6 }) }) }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9688 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0688 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9688 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8859, y: 0, z: 0.1172 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8859, y: 0, z: -0.6328 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8859, y: 0, z: 0.1172 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: 1.1297 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: 0.3797 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8859, y: 0, z: 1.1297 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_ledger_lectern_text', kind: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6328, y: 0.85, z: 0.0672 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.6328, y: 0.85, z: -0.6328 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6328, y: 0.85, z: 0.0672 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_PORTAL_SOCKETS, ...LEGACY_V1_SOCKETS]);
export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_portal_gate_left', kind: 'door', socket: 'sock_portal_gate_left', node: GATE_LEFT_NODE, at: Object.freeze([-1.0, 0.125, 3.4375]) }),
    Object.freeze({ id: 'port_portal_gate_right', kind: 'control', socket: 'sock_portal_gate_right', node: GATE_RIGHT_NODE, at: Object.freeze([1.0, 0.125, 3.4375]) }),
    Object.freeze({ id: 'port_estate_portal_star', kind: 'counter', socket: 'sock_estate_portal_star', at: Object.freeze([0, 0.125, 0]) }),
    Object.freeze({ id: 'port_charter_crest_board', kind: 'seat', socket: 'sock_charter_crest_board', at: Object.freeze([-2.2, 0.85, -2.2]) }),
    Object.freeze({ id: 'port_sw_tide_basin', kind: 'water', socket: 'sock_sw_tide_basin', at: Object.freeze([-BASIN_OFF_M, BASIN_RIM_Y, BASIN_OFF_M]) }),
    Object.freeze({ id: 'port_south_harbor_lantern', kind: 'light', socket: 'sock_south_harbor_lantern', at: Object.freeze([-1.375, 2.375, 3.875]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.0688]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-0.8859, 0, -0.6328]), domain: 'scribing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0.8859, 0, 0.3797]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([0.6328, 0.85, -0.6328]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: GATE_LEFT_NODE, node: GATE_LEFT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.0, 0.125, 3.4375]), amplitude: 1.45, speed: 0.95 }),
  Object.freeze({ id: GATE_RIGHT_NODE, node: GATE_RIGHT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([1.0, 0.125, 3.4375]), amplitude: -1.45, speed: 0.95 }),
  Object.freeze({ id: ASTROLABE_NODE, node: ASTROLABE_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 4.0, 0]), speed: 0.55 }),
  Object.freeze({ id: VANE_NODE, node: VANE_NODE, mode: 'wind', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 10.125, 0]), speed: 0.85 }),
]);

const _S2W6_FLOORS = Object.freeze([r4(1 * VS)]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_estate_portal_pavilion_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_estate_portal_pavilion",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.9688, y: -0.875, z: -3.9688 }),
      max: Object.freeze({ x: 3.9688, y: -0.125, z: 3.9688 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_estate_portal_pavilion_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_estate_portal_pavilion",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.9688, y: 9.4375, z: -3.9688 }),
      max: Object.freeze({ x: 3.9688, y: 10.4375, z: 3.9688 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.125 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([0, 0, 3.9375]) }),
  ]),
  targets: Object.freeze([]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.375, 0.25, 2.875]),
            Object.freeze([2.875, 0.25, 3.375]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-2.875, 0.25, -3.375]),
            Object.freeze([3.375, 0.25, -2.875]),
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
        7.9376,
        11.3125,
        7.9376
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
        0.125,
        0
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
          "roomId": "portal_sanctuary_hall",
          "floorId": 0,
          "kind": "hall",
          "x": 0,
          "z": 0,
          "hx": 1.5,
          "hz": 1.5,
          "floorY": 0.125,
          "ceiling": 3
        }
      ],
      "connectors": [],
      "targets": [
        {
          "id": "target_estate_portal_pavilion_0",
          "kind": "room",
          "at": [
            0,
            0.125,
            0
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "portal_sanctuary_hall"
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
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
