/**
 * @file src/content/packs/buildings_civic/la04_carillon_astronomic_clocktower.js
 * Upgraded Single Gold-Version Civic Landmark Module:
 * `c5_civ_carillon_astronomic_clocktower` (八角阶梯表盘重檐铜钟报时塔).
 *
 * Authentic 3-story walkable civic astronomical clocktower (`VS = 1/16 = 0.0625m`, `GRADE = 14`,
 * `minY = -0.875m`) with octagonal stepped masonry plinth, four-sided stepped buttresses,
 * four large 3D gilded astronomical dials with midnight-blue glaze enamel, three real sculpted
 * kinetic submeshes built in dedicated VoxelCraftGrids with canonical semantic materials
 * (`minute`, `hour`, `carillon_bell_main`), open double-eave bronze carillon belfry, verdigris
 * copper spire, zero `matte_voxel`, and frozen pure-data `frontageSpec` across all 5 sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_carillon_astronomic_clocktower';

const VS = 1 / 16; // 0.0625m
const W = 160;
const H = 252;
const D = 160;

const A = 26;
const B = 134;
const C = 26;
const D_WALL = 134;
const MID = 80;

const GRADE = 14;
const FLOOR2 = 69; // Story 1 clear height = 3.3125m
const FLOOR3 = 127; // Story 2 clear height = 3.5m
const PLATE = 176; // Story 3 belfry plate clear height = 3.0625m
const MIN_Y = -(GRADE * VS);

function makeKineticTransform(x = 0, y = 0, z = 0) {
  const mkVec = (vx = 0, vy = 0, vz = 0) => ({
    x: vx, y: vy, z: vz,
    clone() { return mkVec(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  });
  const mkQuat = (qx = 0, qy = 0, qz = 0, qw = 1) => ({
    x: qx, y: qy, z: qz, w: qw,
    clone() { return mkQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  });
  return { position: mkVec(x, y, z), quaternion: mkQuat(0, 0, 0, 1), updateMatrix() {} };
}

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) =>
    wf(u0, v0, d0, u1, v1, d1, color, key || defaultMat);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9688 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0688 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9688 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9125, y: 0.9, z: 0.0187 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9125, y: 0.9, z: -0.6813 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9125, y: 0.9, z: 0.0187 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9968, y: 0, z: -0.275 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9968, y: 0, z: -0.975 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9968, y: 0, z: -0.275 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 1.4, z: 0.5562 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 1.4, z: -0.0938 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 1.4, z: 0.5562 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.0688]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9125, 0.9, -0.6813]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.9968, 0, -0.975]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([-0.0313, 1.4, -0.0938]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.3125,
  depthM: 8.4375,
  storeyHeightsM: Object.freeze([
    +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
    +((FLOOR3 - 2 - FLOOR2) * VS).toFixed(4),
    +((PLATE - FLOOR3) * VS).toFixed(4),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'plaza_monument_portal',
      planeCoordM: 4.2188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'octagonal_chamfer',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'plaza_monument_flank',
      planeCoordM: -4.2188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'octagonal_chamfer',
    }),
    Object.freeze({
      side: 'left',
      kind: 'plaza_monument_flank',
      planeCoordM: -4.1563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.4375,
      flushFace: false,
      cornerType: 'octagonal_chamfer',
    }),
    Object.freeze({
      side: 'right',
      kind: 'plaza_monument_flank',
      planeCoordM: 4.1563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.4375,
      flushFace: false,
      cornerType: 'octagonal_chamfer',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'clocktower_main_portal',
      at: Object.freeze([0, 0, 4.0688]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(26 * VS).toFixed(4),
      clearHeightM: +(34 * VS).toFixed(4),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_carillon_octagonal_base',
      minX: -4.1563,
      maxX: 4.1563,
      minZ: -4.2188,
      maxZ: 4.2188,
      baseY: MIN_Y,
      topY: 0,
      profile: 'octagonal_stepped_basalt_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'octagonal_basalt_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([MIN_Y, 0.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'clocktower_limestone_shaft',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.0, 10.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cornice_and_pilasters',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.0, 10.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'verdigris_copper_spire',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'brass',
      yRangeM: Object.freeze([10.125, 14.6875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_clocktower_eave_lantern_fw', kind: 'lantern', at: Object.freeze([-1.375, 3.0625, 3.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.0625 }),
    Object.freeze({ id: 'fix_clocktower_eave_lantern_fe', kind: 'lantern', at: Object.freeze([1.375, 3.0625, 3.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.0625 }),
    Object.freeze({ id: 'fix_clocktower_carillon_bell', kind: 'bell', at: Object.freeze([0, 9.625, 0]), normal: Object.freeze([0, -1, 0]), clearanceM: 9.625 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'carillon_astronomic_clocktower',
  category: 'building',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  shortName: 'carillon_astronomic_clocktower',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'minute',
    mode: 'clock',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 5.2188, 3.4063]),
    periodHours: 1,
  }),
  Object.freeze({
    node: 'hour',
    mode: 'clock',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 5.2188, 3.3438]),
    periodHours: 12,
  }),
  Object.freeze({
    node: 'carillon_bell_main',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 9.5, 0]),
    amplitude: 0.24,
    speed: 2.0,
    cycleSeconds: 3.0,
  }),
]);

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeMapper(g, gradeCells) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  const midX = (occ.minX + occ.maxX + 1) * 0.5;
  const midZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    vs,
    toX: (c) => +((c - midX) * vs).toFixed(4),
    toY: (c) => +((c - gradeCells) * vs).toFixed(4),
    toZ: (c) => +((c - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function stampOctagonalShell(g, cx, cz, y0, y1, radius, wallThick, fn, matKey = 'ashlar') {
  const cut = Math.floor(radius * 1.44);
  const innerR = wallThick > 0 ? radius - wallThick : -1;
  const innerCut = innerR > 0 ? Math.floor(innerR * 1.44) : -1;
  for (let dz = -radius; dz <= radius; dz += 1) {
    const az = Math.abs(dz);
    const maxDx = Math.min(radius, cut - az);
    if (maxDx < 0) continue;
    if (innerR > 0 && az <= innerR) {
      const innerMaxDx = Math.min(innerR, innerCut - az);
      if (innerMaxDx >= 0) {
        if (-maxDx <= -innerMaxDx - 1) {
          g.box(cx - maxDx, y0, cz + dz, cx - innerMaxDx - 1, y1, cz + dz, fn, matKey);
        }
        if (innerMaxDx + 1 <= maxDx) {
          g.box(cx + innerMaxDx + 1, y0, cz + dz, cx + maxDx, y1, cz + dz, fn, matKey);
        }
        continue;
      }
    }
    g.box(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dz, fn, matKey);
  }
}

function cutArchedLancet(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 6, height = 24, frameFn, sillFn, sillMat = 'ashlar', tint = 0xaecde0 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const rectH = height - halfU;
  const archY = y0 + rectH;
  const mullionPlane = wallOuter + inwardSign * 1;
  const backPlane = wallOuter + inwardSign * 5;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * halfU);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), frameFn, 'ashlar');
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn, sillMat);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY, Math.max(trimOut, wallOuter), frameFn, 'ashlar');
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY, Math.max(trimOut, wallOuter), frameFn, 'ashlar');
    // Warm amber interior backlight cleanly behind glass plane (zero occlusion!)
    g.box(u0 + 1, y0 + 1, backPlane, u1 - 1, archY + Math.max(1, Math.floor(halfU * 0.5)), backPlane, 0xffd786, 'emissive_lamp');
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, frameFn, 'ashlar');
    g.box(u0, y0 + Math.floor(height * 0.45), mullionPlane, u1, y0 + Math.floor(height * 0.45), mullionPlane, frameFn, 'ashlar');

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: wallOuter + inwardSign * 3.0 + 0.5,
      wCells: Math.max(2, u1 - u0 - 1),
      hCells: Math.max(4, height - 4),
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * halfU);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, frameFn, 'ashlar');
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn, sillMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY, u0 - 1, frameFn, 'ashlar');
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY, u1 + 2, frameFn, 'ashlar');
    g.box(backPlane, y0 + 1, u0 + 1, backPlane, archY + Math.max(1, Math.floor(halfU * 0.5)), u1 - 1, 0xffd786, 'emissive_lamp');
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, frameFn, 'ashlar');
    g.box(mullionPlane, y0 + Math.floor(height * 0.45), u0, mullionPlane, y0 + Math.floor(height * 0.45), u1, frameFn, 'ashlar');

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.0 + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: centerU + 0.5,
      wCells: Math.max(2, u1 - u0 - 1),
      hCells: Math.max(4, height - 4),
      tint,
    });
  }
}

function stampAstronomicDial(g, face, plane, cu, cy, radius, { bezelFn, enamelFn, goldFn, bronzeFn, kinetic = false }) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const setP = (u, v, d, col, matKey) => {
    const x = side ? plane + sign * d : u;
    const z = side ? u : plane + sign * d;
    g.set(x, v, z, typeof col === 'function' ? col(x, v, z) : col, matKey);
  };

  for (let dv = -radius - 3; dv <= radius + 3; dv += 1) {
    for (let du = -radius - 3; du <= radius + 3; du += 1) {
      const r = Math.hypot(du, dv);
      if (r > radius + 3) continue;
      if (r >= radius) {
        const depth = r < radius + 1.5 ? 4 : 3;
        for (let d = 0; d <= depth; d += 1) {
          setP(cu + du, cy + dv, d, d >= 3 ? goldFn : bezelFn, d >= 3 ? 'brass' : 'ashlar');
        }
      } else {
        for (let d = 0; d <= 1; d += 1) {
          const isInnerRing = Math.abs(r - radius * 0.52) < 1.1;
          setP(cu + du, cy + dv, d, isInnerRing ? goldFn : enamelFn, isInnerRing ? 'brass' : 'glaze');
        }
      }
    }
  }

  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const r0 = radius - 4;
    const r1 = radius - 1;
    for (let rr = r0; rr <= r1; rr += 1) {
      const mu = Math.round(Math.sin(ang) * rr);
      const mv = Math.round(Math.cos(ang) * rr);
      setP(cu + mu, cy + mv, 2, goldFn, 'brass');
      setP(cu + mu, cy + mv, 3, goldFn, 'brass');
    }
  }

  for (let dv = -2; dv <= 2; dv += 1) {
    for (let du = -2; du <= 2; du += 1) {
      if (Math.hypot(du, dv) <= 2.2) {
        setP(cu + du, cy + dv, 2, goldFn, 'brass');
        setP(cu + du, cy + dv, 3, bronzeFn, 'brass');
      }
    }
  }

  if (!kinetic) {
    for (let h = 0; h < 8; h += 1) {
      const ang = (h / 8) * Math.PI * 2;
      for (let rr = 3; rr <= Math.floor(radius * 0.62); rr += 1) {
        const mu = Math.round(Math.sin(ang) * rr);
        const mv = Math.round(Math.cos(ang) * rr);
        setP(cu + mu, cy + mv, 2, goldFn, 'brass');
      }
    }
  }
}

function stampBronzeBell(g, cx, topY, cz, radius, height, bronzeFn, ironFn) {
  g.box(cx, topY - 2, cz, cx, topY + 6, cz, ironFn, 'iron');
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / height;
    const r = Math.max(1.5, Math.round(radius * (0.45 + 0.55 * Math.pow(t, 1.45))));
    const y = topY - dy;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r + 0.3 && (dy <= 2 || dist >= r - 1.4)) {
          g.set(cx + dx, y, cz + dz, typeof bronzeFn === 'function' ? bronzeFn(cx + dx, y, cz + dz) : bronzeFn, 'brass');
        }
      }
    }
  }
  g.box(cx - 1, topY - height - 2, cz - 1, cx + 1, topY - height, cz + 1, ironFn, 'iron');
}

function stampLantern(g, cx, cy, cz, ironFn, goldFn) {
  g.box(cx - 1, cy + 3, cz - 1, cx + 1, cy + 4, cz + 1, ironFn, 'iron');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffd274, 'emissive_lamp');
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, goldFn, 'brass');
}

function buildKineticSubmesh(name, subGrid, pivotVox, worldPivot, ctx) {
  ctx?.inspectGrid?.(subGrid, name);
  const pb = measureOccupied(subGrid);
  if (pb.maxX < pb.minX) return null;
  const subHandle = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel: ctx?.lodLevel ?? 0 });
  const centerX = (pb.minX + pb.maxX + 1) * 0.5;
  const centerZ = (pb.minZ + pb.maxZ + 1) * 0.5;
  const offX = (centerX - pivotVox[0]) * VS;
  const offY = (pb.minY - pivotVox[1]) * VS;
  const offZ = (centerZ - pivotVox[2]) * VS;
  const buffers = [];
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += offX;
      pos[i + 1] += offY;
      pos[i + 2] += offZ;
    }
    buf.name = `${name}_${buf.materialKey || 'mesh'}`;
    buffers.push(buf);
  }
  return {
    name,
    type: 'Group',
    ...makeKineticTransform(worldPivot[0], worldPivot[1], worldPivot[2]),
    buffers,
    children: [],
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function buildClockHandChild(name, lengthVox, halfW, primaryHex, tipHex, primaryMat, worldPivot, ctx) {
  const tail = Math.max(3, Math.round(lengthVox * 0.25));
  const gw = halfW * 2 + 5;
  const gh = tail + lengthVox + 3;
  const gd = 4;
  const hg = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });
  const cx = Math.floor(gw / 2);
  const py = tail + 1;
  // Counterweight boss around pivot
  hg.box(cx - halfW - 1, 1, 1, cx + halfW + 1, py + 1, 2, tipHex, 'brass');
  // Tapered main pointer shaft
  hg.box(cx - halfW, py, 1, cx + halfW, py + lengthVox - 3, 2, primaryHex, primaryMat);
  // Gilded spearhead tip
  hg.box(cx, py + lengthVox - 3, 1, cx, py + lengthVox, 2, tipHex, 'brass');
  return buildKineticSubmesh(name, hg, [cx + 0.5, py + 0.5, 1.5], worldPivot, ctx);
}

function buildMainCarillonBellChild(worldPivot, ctx) {
  const bg = new VoxelCraftGrid(24, 28, 24, { voxelSizeMeters: VS });
  const ironCol = 0x2c3336;
  const bronzeDark = 0x7a592e;
  const bronzeMid = 0x9b743f;
  const goldRim = 0xd4a43f;
  // Forged iron yoke & suspension frame at top (y = 22..26)
  bg.box(5, 23, 10, 18, 25, 13, ironCol, 'iron');
  bg.box(10, 21, 10, 13, 24, 13, bronzeDark, 'brass');
  // Hollow flared bronze carillon bell (y = 4..21)
  for (let dy = 0; dy <= 17; dy += 1) {
    const t = dy / 17;
    const rad = Math.max(2, Math.round(3 + 7.2 * Math.pow(t, 1.4)));
    const y = 21 - dy;
    const col = dy >= 15 ? goldRim : dy <= 3 ? bronzeDark : bronzeMid;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad + 0.25 && (dy <= 2 || d >= rad - 1.5)) {
          bg.set(12 + dx, y, 12 + dz, col, 'brass');
        }
      }
    }
  }
  // Heavy iron clapper hanging below lip
  bg.box(11, 1, 11, 12, 5, 12, ironCol, 'iron');
  return buildKineticSubmesh('carillon_bell_main', bg, [12, 24, 12], worldPivot, ctx);
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4);
  const story2H = +((FLOOR3 - 2 - FLOOR2) * VS).toFixed(4);
  const story3H = +((PLATE - FLOOR3) * VS).toFixed(4);

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MID);
  const roomH = +(((B - A - 14) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H, story3H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(26 * VS).toFixed(4),
      heightM: +(34 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层钟塔入口与重锤井大厅',
        floorId: 0,
        floorY: 0,
        ceiling: story1H,
        kind: 'tower_hall',
        x: roomCx,
        z: roomCz,
        hx: roomH,
        hz: roomH,
      }),
      Object.freeze({
        roomId: 2,
        name: '二层天文齿轮机芯室',
        floorId: 1,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        ceiling: story2H,
        kind: 'clockworks_chamber',
        x: roomCx,
        z: roomCz,
        hx: +(roomH * 0.92).toFixed(4),
        hz: +(roomH * 0.92).toFixed(4),
      }),
      Object.freeze({
        roomId: 3,
        name: '三层钟楼观景与报时铜钟室',
        floorId: 2,
        floorY: +((FLOOR3 - GRADE) * VS).toFixed(4),
        ceiling: story3H,
        kind: 'carillon_belfry',
        x: roomCx,
        z: roomCz,
        hx: +(roomH * 0.84).toFixed(4),
        hz: +(roomH * 0.84).toFixed(4),
      }),
    ]),
  });
}

const NOMINAL_MAPPER = {
  toX: (c) => +((c - W * 0.5) * VS).toFixed(4),
  toY: (c) => +((c - GRADE) * VS).toFixed(4),
  toZ: (c) => +((c - D * 0.5) * VS).toFixed(4),
};

export const interiorMeta = buildInteriorMeta(NOMINAL_MAPPER);

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Orthogonal running-bond limestone & weathered basalt plinth craft (eliminates vertical barcode striping!)
  const plinthBase = paint('ashlar', 0x565a60, { courseH: 6, blockW: 16, variance: 0.08, mortar: false });
  const plinthStone = (x, y, z) => {
    const base = plinthBase(x, y, z);
    const tide = 7 + Math.round(Math.sin(x * 0.1) * 1.5 + Math.cos(z * 0.1) * 1.5);
    return y <= tide ? shadeColorHex(base, 0.84) : base;
  };
  const towerStone = paint('ashlar', 0xa6a093, { courseH: 10, blockW: 22, variance: 0.085, mortar: false });
  const upperStone = paint('ashlar', 0xbdb6a6, { courseH: 10, blockW: 22, variance: 0.08, mortar: false });
  const trimStone = 0xd2cab9;
  const dialEnamel = 0x182848;
  const goldTrim = 0xd8a842;
  const bronzeBell = 0x8e6b3c;
  const verdigrisCopper = (_x, y, _z) => ((y >> 2) & 1 ? 0x3d786b : 0x356b5f);
  const darkIron = 0x2c3336;
  const oakBeam = 0x5c3f29;

  // 1. Deep grounded octagonal stepped basalt plinth (y = 0..GRADE-1, 100% solid to gy = 0)
  stampOctagonalShell(g, MID, MID, 0, GRADE - 4, 66, 0, plinthStone, 'stone');
  stampOctagonalShell(g, MID, MID, GRADE - 3, GRADE - 1, 61, 0, trimStone, 'ashlar');
  stampOctagonalShell(g, MID, MID, 0, GRADE - 1, 56, 0, towerStone, 'ashlar');

  // 2. Story 1 octagonal masonry tower shaft (y = GRADE .. FLOOR2 - 1, radius 54, wall thick 6)
  stampOctagonalShell(g, MID, MID, GRADE, FLOOR2 - 1, 54, 6, towerStone, 'ashlar');

  // 3. Story 2 astronomical dial tier (y = FLOOR2 .. FLOOR3 - 1, radius 50, thick 6)
  stampOctagonalShell(g, MID, MID, FLOOR2, FLOOR3 - 1, 50, 6, upperStone, 'ashlar');
  stampOctagonalShell(g, MID, MID, FLOOR2 - 3, FLOOR2 + 1, 57, 10, trimStone, 'ashlar');
  stampOctagonalShell(g, MID, MID, FLOOR2 + 2, FLOOR2 + 4, 55, 8, verdigrisCopper, 'brass');

  // 4. Story 3 open double-eave carillon belfry (y = FLOOR3 .. PLATE, radius 44)
  stampOctagonalShell(g, MID, MID, FLOOR3 - 3, FLOOR3, 56, 14, trimStone, 'ashlar');
  stampOctagonalShell(g, MID, MID, FLOOR3 - 5, FLOOR3 - 3, 59, 6, verdigrisCopper, 'brass');
  stampOctagonalShell(g, MID, MID, FLOOR3 + 1, FLOOR3 + 10, 54, 2, trimStone, 'ashlar');
  for (let u = MID - 34; u <= MID + 34; u += 6) {
    g.clearBox(u - 1, FLOOR3 + 2, MID + 52, u + 1, FLOOR3 + 8, MID + 56);
    g.clearBox(u - 1, FLOOR3 + 2, MID - 56, u + 1, FLOOR3 + 8, MID - 52);
    g.clearBox(MID + 52, FLOOR3 + 2, u - 1, MID + 56, FLOOR3 + 8, u + 1);
    g.clearBox(MID - 56, FLOOR3 + 2, u - 1, MID - 52, FLOOR3 + 8, u + 1);
  }
  stampOctagonalShell(g, MID, MID, FLOOR3, PLATE, 44, 6, upperStone, 'ashlar');
  g.clearBox(MID - 18, FLOOR3 + 2, MID + 35, MID + 18, PLATE - 12, MID + 47);
  g.clearBox(MID - 18, FLOOR3 + 2, MID - 47, MID + 18, PLATE - 12, MID - 35);
  g.clearBox(MID + 35, FLOOR3 + 2, MID - 18, MID + 47, PLATE - 12, MID + 18);
  g.clearBox(MID - 47, FLOOR3 + 2, MID - 18, MID - 35, PLATE - 12, MID + 18);

  const belfryFront = typedWallFrame(g, 'front', MID + 44, 'ashlar');
  const belfryRear = typedWallFrame(g, 'rear', MID - 44, 'ashlar');
  const belfryLeft = typedWallFrame(g, 'left', MID - 44, 'ashlar');
  const belfryRight = typedWallFrame(g, 'right', MID + 44, 'ashlar');
  for (const wf of [belfryFront, belfryRear, belfryLeft, belfryRight]) {
    archRing(wf, {
      center: MID,
      spring: PLATE - 20,
      radius: 17,
      thickness: 4,
      depth: 5,
      stone: trimStone,
      joint: darkIron,
      key: goldTrim,
    });
  }

  // 5. Real 3-story walkable interior slabs, counterweight shaft & spiral staircase
  stampOctagonalShell(g, MID, MID, FLOOR2 - 2, FLOOR2 - 1, 48, 0, oakBeam, 'timber');
  stampOctagonalShell(g, MID, MID, FLOOR3 - 2, FLOOR3 - 1, 44, 0, oakBeam, 'timber');
  for (const sx of [-7, 7]) {
    for (const sz of [-7, 7]) {
      g.box(MID + sx - 1, GRADE, MID + sz - 1, MID + sx + 1, FLOOR3 - 1, MID + sz + 1, oakBeam, 'timber');
    }
  }
  g.clearBox(MID - 40, FLOOR2 - 2, MID - 26, MID - 24, FLOOR2 + 1, MID + 26);
  g.clearBox(MID + 24, FLOOR3 - 2, MID - 26, MID + 40, FLOOR3 + 1, MID + 26);
  for (let i = 0; i < 27; i += 1) {
    const sy1 = GRADE + i * 2;
    const sz1 = MID + 24 - Math.round(i * 1.8);
    g.box(MID - 38, sy1, sz1 - 1, MID - 26, sy1 + 1, sz1 + 1, oakBeam, 'timber');

    const sy2 = FLOOR2 + i * 2;
    const sz2 = MID - 24 + Math.round(i * 1.8);
    g.box(MID + 26, sy2, sz2 - 1, MID + 38, sy2 + 1, sz2 + 1, oakBeam, 'timber');
  }

  // 6. Four-sided ArchitecturalRelief (`steppedPier` buttresses grounded to y = 0 + Story 1 portal & windows)
  const frontWall = typedWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearWall = typedWallFrame(g, 'rear', C, 'ashlar');
  const leftWall = typedWallFrame(g, 'left', A, 'ashlar');
  const rightWall = typedWallFrame(g, 'right', B, 'ashlar');

  for (const wf of [frontWall, rearWall, leftWall, rightWall]) {
    for (const u of [MID - 34, MID - 18, MID + 18, MID + 34]) {
      wf(u - 4, 0, -2, u + 4, GRADE - 1, 6, plinthStone, 'stone');
      steppedPier(wf, { center: u, base: GRADE, spring: FLOOR2 - 4, half: 3, stone: towerStone, trim: trimStone });
    }
  }

  // Unobstructed main sanctuary portal (26 cells = 1.625m wide, 34 cells = 2.125m tall)
  g.clearBox(MID - 13, GRADE, D_WALL - 8, MID + 13, GRADE + 34, D_WALL + 6);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 21,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: darkIron,
    key: goldTrim,
  });
  for (let s = 0; s < 6; s += 1) {
    g.box(MID - 18 - s, 0, D_WALL + 1, MID + 18 + s, GRADE - 1 - s * 2, D_WALL + 4 + s * 2, s === 0 ? trimStone : plinthStone, s === 0 ? 'ashlar' : 'stone');
  }
  // Flanking brass-capped entrance lantern bollards + horologist bronze charter plaque beside portal
  for (const sx of [-1, 1]) {
    const bx = MID + sx * 19;
    g.box(bx - 2, 0, D_WALL + 7, bx + 2, GRADE + 4, D_WALL + 11, plinthStone, 'stone');
    g.box(bx - 1, GRADE + 5, D_WALL + 8, bx + 1, GRADE + 8, D_WALL + 10, 0xffd274, 'emissive_lamp');
    g.box(bx - 2, GRADE + 9, D_WALL + 7, bx + 2, GRADE + 10, D_WALL + 11, goldTrim, 'brass');
  }
  frontWall(MID - 22, GRADE + 12, 1, MID - 15, GRADE + 20, 3, bronzeBell, 'brass');
  frontWall(MID - 21, GRADE + 13, 3, MID - 16, GRADE + 19, 4, goldTrim, 'brass');

  // Story 1 arched lancet windows (11 glass panes with recessed warm glow)
  for (const ux of [MID - 26, MID + 26]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 5,
      height: 26,
      frameFn: trimStone,
      sillFn: plinthStone,
      sillMat: 'stone',
    });
  }
  for (const ux of [MID - 26, MID, MID + 26]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: ux === MID ? 8 : 5,
      height: ux === MID ? 32 : 26,
      frameFn: trimStone,
      sillFn: plinthStone,
      sillMat: 'stone',
    });
  }
  for (const uz of [MID - 26, MID, MID + 26]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: uz === MID ? 8 : 5,
      height: uz === MID ? 32 : 26,
      frameFn: trimStone,
      sillFn: plinthStone,
      sillMat: 'stone',
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: uz === MID ? 8 : 5,
      height: uz === MID ? 32 : 26,
      frameFn: trimStone,
      sillFn: plinthStone,
      sillMat: 'stone',
    });
  }

  // 7. Story 2: Four huge 3D gilded astronomical clock dials (front hosts real kinetic `minute`/`hour` Groups!)
  const dialR = 16;
  const dialY = 97;
  const dialOpts = { bezelFn: trimStone, enamelFn: dialEnamel, goldFn: goldTrim, bronzeFn: bronzeBell };
  stampAstronomicDial(g, 'front', MID + 50, MID, dialY, dialR, { ...dialOpts, kinetic: true });
  stampAstronomicDial(g, 'rear', MID - 50, MID, dialY, dialR, dialOpts);
  stampAstronomicDial(g, 'left', MID - 50, MID, dialY, dialR, dialOpts);
  stampAstronomicDial(g, 'right', MID + 50, MID, dialY, dialR, dialOpts);

  // Story 2 flanking arched lancet windows (8 glass panes with recessed warm glow)
  for (const offset of [-25, 25]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: MID + 50,
      inwardSign: -1,
      centerU: MID + offset,
      y0: FLOOR2 + 12,
      halfU: 4,
      height: 26,
      frameFn: trimStone,
      sillFn: verdigrisCopper,
      sillMat: 'brass',
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: MID - 50,
      inwardSign: 1,
      centerU: MID + offset,
      y0: FLOOR2 + 12,
      halfU: 4,
      height: 26,
      frameFn: trimStone,
      sillFn: verdigrisCopper,
      sillMat: 'brass',
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: MID - 50,
      inwardSign: 1,
      centerU: MID + offset,
      y0: FLOOR2 + 12,
      halfU: 4,
      height: 26,
      frameFn: trimStone,
      sillFn: verdigrisCopper,
      sillMat: 'brass',
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: MID + 50,
      inwardSign: -1,
      centerU: MID + offset,
      y0: FLOOR2 + 12,
      halfU: 4,
      height: 26,
      frameFn: trimStone,
      sillFn: verdigrisCopper,
      sillMat: 'brass',
    });
  }

  // 8. Story 3 open carillon belfry: oak yoke beams, 4 flanking static chimes (center hosts kinetic `carillon_bell_main`), warm belfry glow
  g.box(MID - 38, PLATE - 8, MID - 3, MID + 38, PLATE - 4, MID + 3, oakBeam, 'timber');
  g.box(MID - 3, PLATE - 8, MID - 38, MID + 3, PLATE - 4, MID + 38, oakBeam, 'timber');
  stampBronzeBell(g, MID - 18, PLATE - 10, MID, 6, 12, bronzeBell, darkIron);
  stampBronzeBell(g, MID + 18, PLATE - 10, MID, 6, 12, bronzeBell, darkIron);
  stampBronzeBell(g, MID, PLATE - 10, MID - 18, 6, 12, bronzeBell, darkIron);
  stampBronzeBell(g, MID, PLATE - 10, MID + 18, 6, 12, bronzeBell, darkIron);

  for (const [axis, wallOuter, inwardSign] of [
    ['z', MID + 44, -1],
    ['z', MID - 44, 1],
    ['x', MID - 44, 1],
    ['x', MID + 44, -1],
  ]) {
    glassSpecs.push({
      axis,
      cellX: axis === 'z' ? MID + 0.5 : wallOuter + inwardSign * 2.2 + 0.5,
      cellY: PLATE - 13,
      cellZ: axis === 'z' ? wallOuter + inwardSign * 2.2 + 0.5 : MID + 0.5,
      wCells: 22,
      hCells: 10,
      tint: 0xf4d284,
    });
  }

  // 9. Double-eave upturned verdigris-copper octagonal spire & gilded armillary finial
  stampOctagonalShell(g, MID, MID, PLATE - 2, PLATE + 2, 54, 12, verdigrisCopper, 'brass');
  stampOctagonalShell(g, MID, MID, PLATE + 3, PLATE + 5, 50, 10, goldTrim, 'brass');

  const spireH = 50;
  for (let dy = 0; dy <= spireH; dy += 1) {
    const t = dy / spireH;
    const r = Math.max(4, Math.round(46 * Math.pow(1 - t, 0.88)));
    const y = PLATE + 6 + dy;
    const isBand = dy === 0 || dy === 16 || dy === 32 || dy === spireH;
    stampOctagonalShell(g, MID, MID, y, y, r, 4, isBand ? goldTrim : verdigrisCopper, 'brass');
  }
  g.box(MID - 2, PLATE + 56, MID - 2, MID + 2, PLATE + 72, MID + 2, goldTrim, 'brass');
  g.box(MID - 6, PLATE + 62, MID - 1, MID + 6, PLATE + 64, MID + 1, goldTrim, 'brass');
  g.box(MID - 1, PLATE + 62, MID - 6, MID + 1, PLATE + 64, MID + 6, goldTrim, 'brass');

  // 10. Warm eave lanterns (`emissive_lamp`) + 4 tidy ceremonial guild banners cleanly seated on cardinal faces
  for (const s of [-1, 1]) {
    stampLantern(g, MID + s * 22, FLOOR2 - 6, D_WALL + 4, darkIron, goldTrim);
    stampLantern(g, MID + s * 22, FLOOR2 - 6, C - 4, darkIron, goldTrim);
    stampLantern(g, A - 4, FLOOR2 - 6, MID + s * 22, darkIron, goldTrim);
    stampLantern(g, B + 4, FLOOR2 - 6, MID + s * 22, darkIron, goldTrim);
  }

  // Positioned cleanly on Story 1 outer flanking stone pilasters (MID +- 34) so Story 2 clock dials stay 100% unobstructed!
  const bannerAnchors = [
    { x: MID - 34, y: FLOOR2 - 4, z: D_WALL + 4, tint: 0x244673, w: 0.56, h: 1.65, phase: 0.2 },
    { x: MID + 34, y: FLOOR2 - 4, z: D_WALL + 4, tint: 0x244673, w: 0.56, h: 1.65, phase: 1.0 },
    { x: MID - 34, y: FLOOR2 - 4, z: C - 4, tint: 0xb8862e, w: 0.56, h: 1.65, phase: 1.8 },
    { x: MID + 34, y: FLOOR2 - 4, z: C - 4, tint: 0xb8862e, w: 0.56, h: 1.65, phase: 2.6 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 4, b.y, b.z - 2, b.x + 4, b.y + 1, b.z + 2, darkIron, 'iron');
  }

  // 11. Materialize exact coordinates for glassPanes, clothParts, kineticParts, interiorMeta & foundationMeta
  const mapper = makeMapper(g, GRADE);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * VS).toFixed(4), +(s.hCells * VS).toFixed(4)]),
        ...(s.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(b.x), mapper.toY(b.y) - b.h * 0.5, mapper.toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.11,
        phase: b.phase,
      })
    )
  );

  const minutePivot = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(dialY + 0.5), mapper.toZ(MID + 55.2)]);
  const hourPivot = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(dialY + 0.5), mapper.toZ(MID + 54.0)]);
  const bellPivot = Object.freeze([mapper.toX(MID + 0.5), mapper.toY(PLATE - 8), mapper.toZ(MID + 0.5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: 'minute',
      mode: 'clock',
      axis: Object.freeze([0, 0, 1]),
      pivot: minutePivot,
      periodHours: 1,
    }),
    Object.freeze({
      node: 'hour',
      mode: 'clock',
      axis: Object.freeze([0, 0, 1]),
      pivot: hourPivot,
      periodHours: 12,
    }),
    Object.freeze({
      node: 'carillon_bell_main',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellPivot,
      amplitude: 0.24,
      speed: 2.0,
      cycleSeconds: 3.0,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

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

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'morningstar',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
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

  // Mount real sculpted kinetic submeshes as named child Groups with canonical materials
  const minuteChild = buildClockHandChild('minute', 13, 0, darkIron, goldTrim, 'iron', minutePivot, ctx);
  const hourChild = buildClockHandChild('hour', 9, 1, goldTrim, bronzeBell, 'brass', hourPivot, ctx);
  const bellChild = buildMainCarillonBellChild(bellPivot, ctx);

  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  for (const ch of [minuteChild, hourChild, bellChild]) {
    if (ch) h.object3D.children.push(ch);
  }
  const prevGet = typeof h.object3D.getObjectByName === 'function'
    ? h.object3D.getObjectByName.bind(h.object3D)
    : null;
  h.object3D.getObjectByName = (targetName) => {
    const resolved = targetName === 'clocktower_dial_hand' ? 'minute'
      : targetName === 'clocktower_hour_hand' ? 'hour'
      : targetName;
    for (const ch of h.object3D.children) {
      if (ch && ch.name === resolved) return ch;
    }
    return prevGet ? prevGet(targetName) : null;
  };
  h.kineticParts = resolvedKineticParts;
  return h;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.1126,16.3625,9.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7689,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.5162,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.7689,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.5162,"z":0,"hx":1.6426,"hz":3.2063,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.6826,"z":0,"hx":1.4762,"hz":3.2063,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.5162,"z":0,"hx":1.6426,"hz":3.2063,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.6826,"z":0,"hx":1.4762,"hz":3.2063,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.6949,0,0],[0.9445,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.6949,3.5,0],[0.9445,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.5162,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.6826,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.5162,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.6826,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.7689,"z":0,"hx":1.3899,"hz":3.2063,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.4298,"z":0,"hx":1.729,"hz":3.2063,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.7689,"z":0,"hx":1.3899,"hz":3.2063,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.4298,"z":0,"hx":1.729,"hz":3.2063,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0739,0,0],[0.5653,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.0739,3.5,0],[0.5653,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.7689,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.4298,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.7689,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.4298,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.spec = spec;
    handle.frontageSpec = frontageSpec;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : [0, 1.5, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : [0, 0, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [0.5, 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : 0x8ea4a8;
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : [0, 2.0, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : [0, 0, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [0.45, 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : 0x8b3a2e;
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
  }
  return handle;
}
export const buildVisual = build;
