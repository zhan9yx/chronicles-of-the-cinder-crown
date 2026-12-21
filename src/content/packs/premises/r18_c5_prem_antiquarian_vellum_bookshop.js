/**
 * @file src/content/packs/premises/r18_c5_prem_antiquarian_vellum_bookshop.js
 * Phase 2 Part B (`r18`) rework for `c5_prem_antiquarian_vellum_bookshop` (古籍羊皮纸书铺).
 * Grounded 2-story leasable capital-city timber-and-stone bookshop (`VS = 1/8 = 0.125m`,
 * `bufMinY = 0`, `groundOffsetY = 0`) with pure empty walkable 2-story shell (zero baked
 * bookcases, counters, or props), unobstructed arched main doorway (`2.125m x 2.75m`, zero
 * glass blocking), four-facade stone/half-timber relief, twin arched showcase windows,
 * cantilevered 2F reading balcony, hollow-flue masonry chimney, 4 roof dormers, and real
 * named kinetic sub-meshes (`bookshop_swing_sign`, `bookshop_attic_shutter`) bound 1:1 to
 * `kineticParts` and `atomicSpec.ports`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_antiquarian_vellum_bookshop';

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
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
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}


const OLD_VS = 1 / 8; // 0.125m baseline
const VS = 0.0625;
const SCALE_S = 2;
const DIM_X = 96;
const DIM_Y = 104;
const DIM_Z = 96;
const SDIM_X = DIM_X * SCALE_S;
const SDIM_Y = DIM_Y * SCALE_S;
const SDIM_Z = DIM_Z * SCALE_S;
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
function makeScaledGrid(raw) {
  return {
    raw,
    dimX: DIM_X,
    dimY: DIM_Y,
    dimZ: DIM_Z,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1), fill, opts);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, opts);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}

const PLAN_A = 16;
const PLAN_B = 80;
const PLAN_C = 18;
const PLAN_D = 76;
const MID = 48;
const MID_Z = 47;

const GRADE = 0;
const FLOOR_1 = 4; // 0.50m raised street plinth floor top
const FLOOR_2 = 32; // 4.00m 2nd-floor reading loft deck top
const PLATE = 60; // 7.50m eaves cornice plate

const STORY_1_CLEAR_M = +((FLOOR_2 - 2 - FLOOR_1) * OLD_VS).toFixed(4); // 3.25m
const STORY_2_CLEAR_M = +((PLATE - 2 - FLOOR_2) * OLD_VS).toFixed(4); // 3.25m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '古籍羊皮纸书铺',
  nameEn: 'Antiquarian Vellum Tome Jetty Bookshop',
  shortName: 'antiquarian_vellum_bookshop',
  category: 'premises',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  footprintW: 10,
  footprintD: 10,
  heightM: +(92 * VS).toFixed(3),
  tags: Object.freeze(['premises', 'bookshop', 'antiquarian', 'leasable', 'half_timber', 'r18_rework']),
});

function nominalLocal(gx, gy, gz) {
  return [
    +((gx - MID) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - MID_Z) * OLD_VS).toFixed(4),
  ];
}

function buildInteractionSockets(localFn) {
  const floor1Y = +(FLOOR_1 * VS).toFixed(4);
  const floor2Y = +(FLOOR_2 * VS).toFixed(4);

  const mainApproach = localFn(MID, 0, PLAN_D + 14);
  const mainContact = localFn(MID, FLOOR_1, PLAN_D + 2);
  const mainExit = localFn(MID, 0, PLAN_D + 16);

  const rearApproach = localFn(MID - 10, 0, PLAN_C - 10);
  const rearContact = localFn(MID - 10, FLOOR_1, PLAN_C - 2);
  const rearExit = localFn(MID - 10, 0, PLAN_C - 12);

  const dormerApproach = localFn(PLAN_A + 16, FLOOR_2, PLAN_D - 8);
  const dormerContact = localFn(PLAN_A + 16, FLOOR_2, PLAN_D - 4);
  const dormerExit = localFn(PLAN_A + 16, FLOOR_2, PLAN_D - 10);

  return Object.freeze([
    Object.freeze({
      id: 'bookshop_main_portal',
      role: 'door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: mainApproach[0], y: 0, z: mainApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: mainContact[0], y: floor1Y, z: mainContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: mainExit[0], y: 0, z: mainExit[2] }),
        yaw: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'bookshop_rear_delivery',
      role: 'door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: rearApproach[0], y: 0, z: rearApproach[2] }),
        yaw: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: rearContact[0], y: floor1Y, z: rearContact[2] }),
        yaw: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: rearExit[0], y: 0, z: rearExit[2] }),
        yaw: 0,
      }),
    }),
    Object.freeze({
      id: 'bookshop_attic_dormer',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: dormerApproach[0], y: floor2Y, z: dormerApproach[2] }),
        yaw: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: dormerContact[0], y: floor2Y, z: dormerContact[2] }),
        yaw: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: dormerExit[0], y: floor2Y, z: dormerExit[2] }),
        yaw: Math.PI,
      }),
    }),
  ]);
}

function buildAtomicSpec(localFn) {
  return Object.freeze({
    version: 1,
    ports: Object.freeze([
      Object.freeze({
        id: 'door_bookshop_main_portal',
        kind: 'door',
        socket: 'bookshop_main_portal',
        at: Object.freeze(localFn(MID, FLOOR_1 + 10, PLAN_D + 2)),
      }),
      Object.freeze({
        id: 'door_bookshop_rear_delivery',
        kind: 'door',
        socket: 'bookshop_rear_delivery',
        at: Object.freeze(localFn(MID - 10, FLOOR_1 + 9, PLAN_C - 1)),
      }),
      Object.freeze({
        id: 'control_bookshop_swing_sign',
        kind: 'control',
        socket: 'bookshop_main_portal',
        node: 'bookshop_swing_sign',
        at: Object.freeze(localFn(MID, FLOOR_2 - 2, PLAN_D + 10)),
      }),
      Object.freeze({
        id: 'control_bookshop_attic_shutter',
        kind: 'control',
        socket: 'bookshop_attic_dormer',
        node: 'bookshop_attic_shutter',
        at: Object.freeze(localFn(PLAN_A + 16, PLATE + 7, PLAN_D - 5)),
      }),
      Object.freeze({
        id: 'text_bookshop_lease_plaque',
        kind: 'text',
        socket: 'bookshop_main_portal',
        at: Object.freeze(localFn(MID - 11, FLOOR_1 + 9, PLAN_D + 2)),
      }),
    ]),
  });
}

function buildInteriorMeta(localFn) {
  const center = localFn(MID, 0, MID_Z);
  const doorPos = localFn(MID, FLOOR_1, PLAN_D);
  const floor1Y = +(FLOOR_1 * VS).toFixed(4);
  const floor2Y = +(FLOOR_2 * VS).toFixed(4);
  const hx = +((PLAN_B - PLAN_A - 8) * VS * 0.5).toFixed(4);
  const hz = +((PLAN_D - PLAN_C - 8) * VS * 0.5).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    stories: 2,
    floors: 2,
    storyHeightsMeters: Object.freeze([STORY_1_CLEAR_M, STORY_2_CLEAR_M]),
    door: Object.freeze({
      face: 'front',
      x: doorPos[0],
      y: floor1Y,
      z: doorPos[2],
      widthMeters: +(17 * VS).toFixed(4), // 2.125m >= 0.90m
      heightMeters: +(22 * VS).toFixed(4), // 2.750m >= 1.95m
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        id: 'antiquarian_bookshop_gallery',
        name: '一层古籍书铺空置营业厅',
        story: 1,
        floorId: 0,
        floorY: floor1Y,
        ceiling: STORY_1_CLEAR_M,
        kind: 'bookshop_gallery',
        x: center[0],
        z: center[2],
        hx,
        hz,
      }),
      Object.freeze({
        roomId: 2,
        id: 'vellum_scriptorium_reading_loft',
        name: '二层挑台静音阅览空置阁楼',
        story: 2,
        floorId: 1,
        floorY: floor2Y,
        ceiling: STORY_2_CLEAR_M,
        kind: 'reading_loft',
        x: center[0],
        z: center[2],
        hx,
        hz,
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta(nominalLocal);
export const atomicSpec = buildAtomicSpec(nominalLocal);
export const furnishingMeta = Object.freeze({
  interactionSockets: buildInteractionSockets(nominalLocal),
});

function buildPalette() {
  return {
    // semantic: dressed_limestone_plinth (1-voxel fine paint)
    plinth: paint('ashlar', 0x635e57),
    plinthDark: shadeColorHex(0x4f4b46, 0.96),
    // semantic: warm_bookshop_ashlar (1-voxel fine paint)
    warmStone: paint('ashlar', 0xb8aa92),
    warmStoneAshlar: paint('ashlar', 0xb8aa92),
    quoin: paint('ashlar', 0xd4c7b0),
    // semantic: vellum_cream_plaster (1-voxel fine paint)
    plaster: paint('plaster', 0xe5d9c1),
    // semantic: dark_walnut_and_mahogany_joinery
    darkWalnut: shadeColorHex(0x3f2a1d, 1.0),
    mahogany: paint('timber', 0x6d4026),
    floorTimber: shadeColorHex(0x62432a, 1.0),
    floorStone: shadeColorHex(0x9a9184, 1.0),
    // semantic: plum_slate_roof_tile (1-voxel fine paint)
    roofPlain: paint('tile', 0x5c3e44),
    roofTile: paint('tile', 0x5c3e44),
    // semantic: forged_iron_and_brass_signage
    iron: shadeColorHex(0x34383e, 1.0),
    brass: paint('metal', 0xd2a446),
    lamp: 0xffd98a,
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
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
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function addLantern(g, x, y, z, mat) {
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, mat.iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, mat.lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, mat.iron, 'forged_metal');
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, fill) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    g.box(bx, by, bz, bx + 1, by + 1, bz + 1, fill);
  }
}

function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFill,
    mullionFill,
    tint = 0x9ac8d8,
    isHighDetail = true,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 4;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 1, y0 - 1, Math.min(wallOuter - inwardSign, wallOuter), u1 + 1, y0 - 1, Math.max(wallOuter - inwardSign, wallOuter), frameFill);
    g.box(u0 - 1, y1 + 1, Math.min(wallOuter - inwardSign, wallOuter), u1 + 1, y1 + 2, Math.max(wallOuter - inwardSign, wallOuter), frameFill);
    g.box(u0 - 1, y0, wallOuter, u0 - 1, y1, wallOuter, frameFill);
    g.box(u1 + 1, y0, wallOuter, u1 + 1, y1, wallOuter, frameFill);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 1;
    if (isHighDetail) {
      g.box(centerU, y0, zPane, centerU, y1, zPane, mullionFill);
      g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mullionFill);
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: zPane + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    const xIn = wallOuter + inwardSign * 4;
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(Math.min(wallOuter - inwardSign, wallOuter), y0 - 1, u0 - 1, Math.max(wallOuter - inwardSign, wallOuter), y0 - 1, u1 + 1, frameFill);
    g.box(Math.min(wallOuter - inwardSign, wallOuter), y1 + 1, u0 - 1, Math.max(wallOuter - inwardSign, wallOuter), y1 + 2, u1 + 1, frameFill);
    g.box(wallOuter, y0, u0 - 1, wallOuter, y1, u0 - 1, frameFill);
    g.box(wallOuter, y0, u1 + 1, wallOuter, y1, u1 + 1, frameFill);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 1;
    if (isHighDetail) {
      g.box(xPane, y0, centerU, xPane, y1, centerU, mullionFill);
      g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mullionFill);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: xPane + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildNamedBoxSubmesh(name, boxes) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vBase = 0;

  const pushFace = (verts, nx, ny, nz, r, gr, b) => {
    for (const v of verts) {
      positions.push(v[0], v[1], v[2]);
      normals.push(nx, ny, nz);
      colors.push(r, gr, b);
    }
    indices.push(vBase, vBase + 1, vBase + 2, vBase, vBase + 2, vBase + 3);
    vBase += 4;
  };

  for (const box of boxes) {
    const { x0, y0, z0, x1, y1, z1, hex } = box;
    const r = ((hex >> 16) & 255) / 255;
    const gr = ((hex >> 8) & 255) / 255;
    const b = (hex & 255) / 255;
    pushFace([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 0, 0, 1, r, gr, b);
    pushFace([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 0, 0, -1, r, gr, b);
    pushFace([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 1, 0, 0, r, gr, b);
    pushFace([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], -1, 0, 0, r, gr, b);
    pushFace([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 0, 1, 0, r, gr, b);
    pushFace([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], 0, -1, 0, r, gr, b);
  }

  const posArr = new Float32Array(positions);
  const normArr = new Float32Array(normals);
  const colArr = new Float32Array(colors);
  const idxArr = new Uint32Array(indices);
  const meshBuf = {
    name: `${name}_mesh`,
    type: 'Mesh',
    materialKey: 'forged_metal',
    positions: posArr,
    normals: normArr,
    colors: colArr,
    indices: idxArr,
    geometry: {
      attributes: {
        position: { array: posArr, count: posArr.length / 3 },
        normal: { array: normArr, count: normArr.length / 3 },
        color: { array: colArr, count: colArr.length / 3 },
      },
      index: { array: idxArr, count: idxArr.length },
    },
    children: [],
  };
  return {
    name,
    position: _makeVec3(0, 0, 0),
    quaternion: _makeQuat(0, 0, 0, 1),
    updateMatrix() {},
    buffers: [meshBuf],
    children: [],
    getObjectByName(query) {
      return query === name ? this : undefined;
    },
  };
}

function buildSwingSignMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const ironCol = 0x30353b;
  const walnutCol = 0x422b1e;
  const vellumCol = 0xf0e4c8;
  const brassCol = 0xd2a446;
  return buildNamedBoxSubmesh(name, [
    // Twin forged-iron hanging chains
    { x0: px - 0.36, y0: py - 0.24, z0: pz - 0.04, x1: px - 0.28, y1: py + 0.02, z1: pz + 0.04, hex: ironCol },
    { x0: px + 0.28, y0: py - 0.24, z0: pz - 0.04, x1: px + 0.36, y1: py + 0.02, z1: pz + 0.04, hex: ironCol },
    // Carved walnut signboard backing
    { x0: px - 0.54, y0: py - 0.88, z0: pz - 0.08, x1: px + 0.54, y1: py - 0.22, z1: pz + 0.08, hex: walnutCol },
    // Left & right gilded open vellum book pages on both faces
    { x0: px - 0.44, y0: py - 0.80, z0: pz - 0.12, x1: px - 0.04, y1: py - 0.30, z1: pz + 0.12, hex: vellumCol },
    { x0: px + 0.04, y0: py - 0.80, z0: pz - 0.12, x1: px + 0.44, y1: py - 0.30, z1: pz + 0.12, hex: vellumCol },
    // Central brass spine & bottom finial
    { x0: px - 0.05, y0: py - 0.94, z0: pz - 0.13, x1: px + 0.05, y1: py - 0.20, z1: pz + 0.13, hex: brassCol },
  ]);
}

function buildAtticShutterMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const shutterBlue = 0x2f4866;
  const walnutCol = 0x422b1e;
  const brassCol = 0xd2a446;
  return buildNamedBoxSubmesh(name, [
    // Timber perimeter frame
    { x0: px, y0: py - 0.45, z0: pz - 0.04, x1: px + 0.44, y1: py + 0.45, z1: pz + 0.04, hex: walnutCol },
    // Recessed louvered panel
    { x0: px + 0.06, y0: py - 0.38, z0: pz - 0.05, x1: px + 0.38, y1: py + 0.38, z1: pz + 0.05, hex: shutterBlue },
    // Brass strap hinges
    { x0: px - 0.02, y0: py + 0.22, z0: pz - 0.06, x1: px + 0.26, y1: py + 0.28, z1: pz + 0.06, hex: brassCol },
    { x0: px - 0.02, y0: py - 0.28, z0: pz - 0.06, x1: px + 0.26, y1: py - 0.22, z1: pz + 0.06, hex: brassCol },
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const rawGrid = grid(SDIM_X, SDIM_Y, SDIM_Z, VS);
  const g = makeScaledGrid(rawGrid);
  const mat = buildPalette();
  const glassSpecs = [];

  const WT = 3;
  const stone1FFill = isHighDetail ? mat.warmStoneAshlar : mat.warmStone;
  const roofFill = isHighDetail ? mat.roofTile : mat.roofPlain;

  // 1. Solid Grounded Streetfront Stone Plinth & Portico Base (100% flush to y = 0, bufMinY = 0)
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, FLOOR_1 - 1, PLAN_D + 2, mat.plinth);
  g.box(PLAN_A - 1, FLOOR_1, PLAN_C - 1, PLAN_B + 1, FLOOR_1, PLAN_D + 1, mat.floorStone);
  // Front portico stone pavement (empty, zero baked book piles)
  g.box(PLAN_A - 2, 0, PLAN_D + 2, PLAN_B + 2, FLOOR_1 - 1, PLAN_D + 10, mat.plinth);
  // Front entry ceremonial steps descending to y = 0
  for (let s = 0; s < 3; s += 1) {
    g.box(MID - 10 - s, 0, PLAN_D + 10 + s * 2, MID + 10 + s, Math.max(1, FLOOR_1 - 1 - s), PLAN_D + 11 + s * 2, mat.quoin);
  }
  // Rear courtyard delivery steps descending to y = 0
  g.box(MID - 15, 0, PLAN_C - 6, MID - 5, FLOOR_1 - 1, PLAN_C - 2, mat.plinth);
  g.box(MID - 14, 0, PLAN_C - 8, MID - 6, Math.max(1, FLOOR_1 - 2), PLAN_C - 6, mat.quoin);
  g.box(MID - 14, 0, PLAN_C - 10, MID - 6, 1, PLAN_C - 8, mat.quoin);

  // 2. Main 2-Story Structural Shell (Warm Stone 1F + Half-Timbered Plaster 2F)
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_C + WT, stone1FFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_D - WT, PLAN_B, FLOOR_2, PLAN_D, stone1FFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_A + WT, FLOOR_2, PLAN_D, stone1FFill);
  g.box(PLAN_B - WT, FLOOR_1 + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, stone1FFill);

  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + WT, mat.plaster);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_D - WT, PLAN_B, PLATE, PLAN_D, mat.plaster);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_A + WT, PLATE, PLAN_D, mat.plaster);
  g.box(PLAN_B - WT, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.plaster);

  // Timber belt courses at FLOOR_2 and PLATE
  g.box(PLAN_A - 1, FLOOR_2 - 1, PLAN_C - 1, PLAN_B + 1, FLOOR_2 + 1, PLAN_D + 1, mat.darkWalnut);
  g.clearBox(PLAN_A + WT + 1, FLOOR_2 - 1, PLAN_C + WT + 1, PLAN_B - WT - 1, FLOOR_2 + 1, PLAN_D - WT - 1);
  g.box(PLAN_A - 1, PLATE - 1, PLAN_C - 1, PLAN_B + 1, PLATE + 1, PLAN_D + 1, mat.darkWalnut);
  g.clearBox(PLAN_A + WT + 1, PLATE - 1, PLAN_C + WT + 1, PLAN_B - WT - 1, PLATE + 1, PLAN_D - WT - 1);

  // Corner stone quoins (1F) & walnut corner posts (2F), grounded to y = 0
  for (const cx of [PLAN_A, PLAN_B]) {
    for (const cz of [PLAN_C, PLAN_D]) {
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR_2, cz + 2, mat.quoin);
      g.box(cx - 1, FLOOR_2 + 1, cz - 1, cx + 1, PLATE, cz + 1, mat.darkWalnut);
    }
  }

  // Deep-walnut half-timber vertical studs and mid-rails on 2F
  for (let tx = PLAN_A + 12; tx <= PLAN_B - 12; tx += 12) {
    g.box(tx, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE, PLAN_D + 1, mat.darkWalnut);
    g.box(tx, FLOOR_2 + 1, PLAN_C - 1, tx + 1, PLATE, PLAN_C + 1, mat.darkWalnut);
  }
  for (let tz = PLAN_C + 12; tz <= PLAN_D - 12; tz += 12) {
    g.box(PLAN_A - 1, FLOOR_2 + 1, tz, PLAN_A + 1, PLATE, tz + 1, mat.darkWalnut);
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz, PLAN_B + 1, PLATE, tz + 1, mat.darkWalnut);
  }
  g.box(PLAN_A - 1, FLOOR_2 + 14, PLAN_C - 1, PLAN_B + 1, FLOOR_2 + 15, PLAN_D + 1, mat.darkWalnut);
  g.clearBox(PLAN_A + 1, FLOOR_2 + 14, PLAN_C + 1, PLAN_B - 1, FLOOR_2 + 15, PLAN_D - 1);

  // 3. Pure Empty Walkable 2-Story Interior (ZERO baked bookcases, counters, tables, or books!)
  g.box(PLAN_A + WT, FLOOR_2 - 1, PLAN_C + WT, PLAN_B - WT, FLOOR_2, PLAN_D - WT, mat.floorTimber);
  // Continuous even-aligned interior staircase is carved along the West wall after windows below
  // 4 slender interior structural walnut columns (leaving spacious open leasable floor)
  for (const px of [PLAN_A + 16, PLAN_B - 20]) {
    for (const pz of [PLAN_C + 16, PLAN_D - 16]) {
      g.box(px - 1, FLOOR_1 + 1, pz - 1, px + 1, FLOOR_2 - 2, pz + 1, mat.darkWalnut);
    }
  }

  // 4. Front Facade (South, z = PLAN_D): Unobstructed Arched Main Doorway + Twin Showcase Windows + 2F Balcony
  const wfFront = wallFrame(rawGrid, 'front', sc1(PLAN_D));

  // Unobstructed main doorway (34 voxels = 2.125m wide, 44 voxels = 2.75m high, zero glass!)
  g.clearBox(MID - 8, FLOOR_1 + 1, PLAN_D - 6, MID + 8, FLOOR_1 + 22, PLAN_D + 6);
  archRing(wfFront, {
    center: sc0(MID),
    spring: sc0(FLOOR_1 + 14),
    radius: 8 * SCALE_S,
    thickness: 3 * SCALE_S,
    depth: 3 * SCALE_S,
    stone: mat.quoin,
    joint: mat.plinthDark,
    key: mat.brass,
  });
  steppedPier(wfFront, { center: sc0(MID - 10), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_1 + 16), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinth });
  steppedPier(wfFront, { center: sc0(MID + 10), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_1 + 16), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinth });

  // Bronze lease/shop plaque flanking left doorway pier
  g.box(MID - 12, FLOOR_1 + 7, PLAN_D + 2, MID - 10, FLOOR_1 + 11, PLAN_D + 3, mat.brass, 'forged_metal');

  // Twin Ground-Floor Arched Showcase Windows (strictly flanking doorway, never crossing portal)
  for (const su of [PLAN_A + 11, PLAN_B - 11]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR_1 + 8,
      halfU: 5,
      height: 14,
      frameFill: mat.quoin,
      mullionFill: mat.darkWalnut,
      isHighDetail,
    });
    archRing(wfFront, {
      center: sc0(su),
      spring: sc0(FLOOR_1 + 17),
      radius: 6 * SCALE_S,
      thickness: 2 * SCALE_S,
      depth: 3 * SCALE_S,
      stone: mat.quoin,
      joint: mat.plinthDark,
      key: mat.brass,
    });
    // Empty stone display sill plinth below showcase window (zero baked books!)
    g.box(su - 6, 0, PLAN_D + 1, su + 6, FLOOR_1 + 6, PLAN_D + 5, mat.plinth);
    g.box(su - 6, FLOOR_1 + 6, PLAN_D + 1, su + 6, FLOOR_1 + 7, PLAN_D + 6, mat.quoin);
  }

  // Grounded Portico Balcony-Support Columns (y = 0) & Diagonal Knee Braces
  for (const px of [PLAN_A + 2, PLAN_A + 20, PLAN_B - 20, PLAN_B - 2]) {
    g.box(px - 2, 0, PLAN_D + 7, px + 2, FLOOR_1 + 4, PLAN_D + 10, mat.plinth);
    g.box(px - 1, FLOOR_1 + 4, PLAN_D + 8, px + 1, FLOOR_2, PLAN_D + 9, mat.darkWalnut);
    if (isHighDetail) {
      addKneeBrace(g, px, FLOOR_2 - 7, PLAN_D + 8, 0, 7, -7, 4, mat.darkWalnut);
    }
  }

  // Wrought-iron signboard mounting bracket above main entrance (holds real movable `bookshop_swing_sign` child mesh)
  g.box(MID - 1, FLOOR_2 - 1, PLAN_D + 7, MID + 1, FLOOR_2, PLAN_D + 13, mat.iron, 'forged_metal');

  // 2nd-Floor Cantilevered Timber-Balustrade Reading Balcony (z = PLAN_D + 1 .. PLAN_D + 10)
  g.box(PLAN_A - 1, FLOOR_2, PLAN_D + 1, PLAN_B + 1, FLOOR_2 + 2, PLAN_D + 10, mat.darkWalnut);
  g.box(PLAN_A, FLOOR_2 + 3, PLAN_D + 9, PLAN_B, FLOOR_2 + 9, PLAN_D + 10, mat.mahogany);
  g.box(PLAN_A - 1, FLOOR_2 + 9, PLAN_D + 8, PLAN_B + 1, FLOOR_2 + 10, PLAN_D + 10, mat.darkWalnut);
  if (isHighDetail) {
    for (let bx = PLAN_A + 2; bx <= PLAN_B - 2; bx += 4) {
      g.clearBox(bx, FLOOR_2 + 4, PLAN_D + 9, bx + 1, FLOOR_2 + 8, PLAN_D + 10);
    }
  }
  for (const px of [PLAN_A + 2, PLAN_A + 20, PLAN_B - 20, PLAN_B - 2]) {
    g.box(px - 1, FLOOR_2 + 3, PLAN_D + 8, px + 1, PLATE - 3, PLAN_D + 10, mat.darkWalnut);
  }
  for (let i = 0; i < 10; i += 1) {
    const by = PLATE + 1 - Math.floor(i * 0.45);
    g.box(PLAN_A - 2, by, PLAN_D + 1 + i, PLAN_B + 2, by + 1, PLAN_D + 2 + i, roofFill);
  }

  // 3 Tall 2F Front Reading-Loft Windows
  for (const su of [PLAN_A + 13, MID, PLAN_B - 13]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR_2 + 7,
      halfU: 5,
      height: 15,
      frameFill: mat.darkWalnut,
      mullionFill: mat.mahogany,
      isHighDetail,
    });
  }

  if (isHighDetail) {
    addLantern(g, MID - 10, FLOOR_1 + 19, PLAN_D + 3, mat);
    addLantern(g, MID + 10, FLOOR_1 + 19, PLAN_D + 3, mat);
    addLantern(g, PLAN_A + 20, FLOOR_2 + 17, PLAN_D + 11, mat);
    addLantern(g, PLAN_B - 20, FLOOR_2 + 17, PLAN_D + 11, mat);
  }

  // 5. Rear Facade (North, z = PLAN_C): Projecting Stone Chimney (Open Hollow Flue) & Rear Delivery Door
  const wfRear = wallFrame(rawGrid, 'rear', sc0(PLAN_C));
  steppedPier(wfRear, { center: sc0(PLAN_A + 16), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 1), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinth });
  steppedPier(wfRear, { center: sc0(PLAN_B - 16), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 1), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinth });

  // Projecting Stone Masonry Chimney (grounded 100% to y = 0, genuine hollow flue top)
  const chimX = MID + 9;
  g.box(chimX - 4, 0, PLAN_C - 8, chimX + 4, FLOOR_2 + 4, PLAN_C, mat.plinth);
  g.box(chimX - 5, 0, PLAN_C - 9, chimX + 5, FLOOR_1 + 5, PLAN_C, mat.quoin);
  g.box(chimX - 4, FLOOR_2 + 5, PLAN_C - 7, chimX + 4, 90, PLAN_C - 1, mat.warmStone);
  for (const cy of [FLOOR_2 + 14, PLATE - 1, PLATE + 14, 87]) {
    g.box(chimX - 5, cy, PLAN_C - 8, chimX + 5, cy + 1, PLAN_C, mat.quoin);
  }
  g.clearBox(chimX - 2, FLOOR_1 + 8, PLAN_C - 5, chimX + 2, 92, PLAN_C - 3);

  // Rear delivery arched doorway genuinely hollowed (clear of pier at x = 32)
  g.clearBox(MID - 13, FLOOR_1 + 1, PLAN_C - 4, MID - 6, FLOOR_1 + 20, PLAN_C + 5);
  archRing(wfRear, {
    center: sc0(MID - 10),
    spring: sc0(FLOOR_1 + 13),
    radius: 5 * SCALE_S,
    thickness: 2 * SCALE_S,
    depth: 3 * SCALE_S,
    stone: mat.quoin,
    joint: mat.plinthDark,
    key: mat.brass,
  });

  // Rear Facade Windows (2 on 1F + 2 on 2F)
  for (const su of [PLAN_A + 9, PLAN_B - 9]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR_1 + 9,
      halfU: 4,
      height: 13,
      frameFill: mat.quoin,
      mullionFill: mat.darkWalnut,
      isHighDetail,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR_2 + 7,
      halfU: 4,
      height: 14,
      frameFill: mat.darkWalnut,
      mullionFill: mat.mahogany,
      isHighDetail,
    });
  }

  // 6. West & East Facades: Stepped Piers, Side Reading Balconies, Carved Gable Corbels & Windows
  const sideFaces = [
    { face: 'left', plane: PLAN_A, outSign: -1, inSign: 1 },
    { face: 'right', plane: PLAN_B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = wallFrame(rawGrid, sf.face, sf.face === 'left' ? sc0(sf.plane) : sc1(sf.plane));
    steppedPier(wf, { center: sc0(PLAN_C + 10), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 1), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinth });
    steppedPier(wf, { center: sc0(MID_Z), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 1), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinth });
    steppedPier(wf, { center: sc0(PLAN_D - 10), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 1), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinth });

    // Grounded side stone plinth footing (y = 0..FLOOR_1)
    const xOut0 = sf.outSign < 0 ? sf.plane - 6 : sf.plane + 1;
    const xOut1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 6;
    g.box(xOut0, 0, 30, xOut1, FLOOR_1, 64, mat.plinth);

    // 2F cantilevered side reading-nook balcony with knee braces
    const b0 = sf.outSign < 0 ? sf.plane - 6 : sf.plane + 1;
    const b1 = sf.outSign < 0 ? sf.plane - 1 : sf.plane + 6;
    const edgeX = sf.outSign < 0 ? sf.plane - 6 : sf.plane + 5;
    g.box(b0, FLOOR_2, 30, b1, FLOOR_2 + 2, 64, mat.darkWalnut);
    if (isHighDetail) {
      for (const sz of [33, 47, 61]) {
        addKneeBrace(g, sf.plane + sf.outSign, FLOOR_2 - 6, sz, sf.outSign * 5, 6, 0, 4, mat.darkWalnut);
        addKneeBrace(g, sf.plane + sf.outSign, PLATE - 6, sz, sf.outSign * 5, 6, 0, 4, mat.darkWalnut);
      }
    }
    g.box(edgeX, FLOOR_2 + 3, 30, edgeX + 1, FLOOR_2 + 9, 64, mat.mahogany);
    if (isHighDetail) {
      for (let bz = 32; bz <= 62; bz += 4) {
        g.clearBox(edgeX, FLOOR_2 + 4, bz, edgeX + 1, FLOOR_2 + 8, bz + 1);
      }
    }
    for (let i = 0; i < 6; i += 1) {
      const sy = PLATE - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      g.box(Math.min(ex, ex + sf.outSign), sy, 29, Math.max(ex, ex + sf.outSign), sy + 1, 65, roofFill);
    }

    for (const sz of [PLAN_C + 16, PLAN_D - 16]) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR_1 + 9,
        halfU: 4,
        height: 13,
        frameFill: mat.quoin,
        mullionFill: mat.darkWalnut,
        isHighDetail,
      });
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR_2 + 7,
        halfU: 4,
        height: 14,
        frameFill: mat.darkWalnut,
        mullionFill: mat.mahogany,
        isHighDetail,
      });
    }
    if (isHighDetail) {
      addLantern(g, sf.plane + sf.outSign * 4, FLOOR_1 + 20, MID_Z, mat);
    }
  }

  // 7. Steep Pitched Slate-Burgundy Gable Roof, Carved Gable Corbels & 4 Roof Dormers
  const roofOverX = 3;
  const roofOverZ = 3;
  const maxHalfSpan = Math.floor((PLAN_D - PLAN_C) / 2) + roofOverZ; // 32
  const roofRise = 24; // ridge at y = 84

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(PLAN_A, ry, Math.max(PLAN_C, zMin + 2), PLAN_A + WT, ry, Math.min(PLAN_D, zMax - 2), mat.plaster);
      g.box(PLAN_B - WT, ry, Math.max(PLAN_C, zMin + 2), PLAN_B, ry, Math.min(PLAN_D, zMax - 2), mat.plaster);
      if (isHighDetail && i % 6 === 0) {
        g.box(PLAN_A - 2, ry, Math.max(PLAN_C, zMin + 2), PLAN_A, ry + 1, Math.min(PLAN_D, zMax - 2), mat.darkWalnut);
        g.box(PLAN_B, ry, Math.max(PLAN_C, zMin + 2), PLAN_B + 2, ry + 1, Math.min(PLAN_D, zMax - 2), mat.darkWalnut);
      }
    }

    g.box(PLAN_A - roofOverX, ry, zMin, PLAN_B + roofOverX, ry, zMin + 2, roofFill);
    g.box(PLAN_A - roofOverX, ry, zMax - 2, PLAN_B + roofOverX, ry, zMax, roofFill);

    g.box(PLAN_A - roofOverX, ry, zMin, PLAN_A - roofOverX + 1, ry + 1, zMin + 1, mat.darkWalnut);
    g.box(PLAN_A - roofOverX, ry, zMax - 1, PLAN_A - roofOverX + 1, ry + 1, zMax, mat.darkWalnut);
    g.box(PLAN_B + roofOverX - 1, ry, zMin, PLAN_B + roofOverX, ry + 1, zMin + 1, mat.darkWalnut);
    g.box(PLAN_B + roofOverX - 1, ry, zMax - 1, PLAN_B + roofOverX, ry + 1, zMax, mat.darkWalnut);
  }
  // Brass roof ridge crest & twin finials
  g.box(PLAN_A - roofOverX, PLATE + roofRise, MID_Z - 1, PLAN_B + roofOverX, PLATE + roofRise + 1, MID_Z + 1, mat.brass, 'forged_metal');
  for (const fx of [PLAN_A + 4, PLAN_B - 4]) {
    g.box(fx, PLATE + roofRise + 2, MID_Z, fx + 1, PLATE + roofRise + 6, MID_Z, mat.brass, 'forged_metal');
  }

  // 2 West & East Gable Attic Windows
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: PLAN_A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 6,
    halfU: 4,
    height: 9,
    frameFill: mat.darkWalnut,
    mullionFill: mat.mahogany,
    isHighDetail,
  });
  cutWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: PLAN_B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 6,
    halfU: 4,
    height: 9,
    frameFill: mat.darkWalnut,
    mullionFill: mat.mahogany,
    isHighDetail,
  });

  // 4 Roof Gable Dormers (2 South + 2 North)
  for (const dx of [PLAN_A + 16, PLAN_B - 16]) {
    const zS = PLAN_D - 6;
    g.box(dx - 6, PLATE + 3, zS - 9, dx + 6, PLATE + 13, zS, mat.plaster);
    g.clearBox(dx - 4, PLATE + 4, zS - 7, dx + 4, PLATE + 11, zS - 1);
    for (let k = 0; k <= 5; k += 1) {
      const hw = 6 - k;
      g.box(dx - hw, PLATE + 13 + k, zS - 10, dx + hw, PLATE + 14 + k, zS + 1, roofFill);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 5,
      halfU: 3,
      height: 6,
      frameFill: mat.darkWalnut,
      mullionFill: mat.mahogany,
      isHighDetail,
    });

    const zN = PLAN_C + 6;
    g.box(dx - 6, PLATE + 3, zN, dx + 6, PLATE + 13, zN + 9, mat.plaster);
    g.clearBox(dx - 4, PLATE + 4, zN + 1, dx + 4, PLATE + 11, zN + 7);
    for (let k = 0; k <= 5; k += 1) {
      const hw = 6 - k;
      g.box(dx - hw, PLATE + 13 + k, zN - 1, dx + hw, PLATE + 14 + k, zN + 10, roofFill);
    }
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 5,
      halfU: 3,
      height: 6,
      frameFill: mat.darkWalnut,
      mullionFill: mat.mahogany,
      isHighDetail,
    });
  }

  // Continuous even-aligned interior staircase along West wall (all LODs, clear of columns & rear probe)
  // 1F floor top = 5 LOD0 / 6 LOD1, 2F floor top = 33 LOD0 / 34 LOD1 (14 steps of rise=2, run=2; 1.0m wide).
  g.box(22, FLOOR_1, 60, 29, FLOOR_1, 71, mat.floorStone);
  g.clearBox(22, FLOOR_1 + 1, 60, 29, FLOOR_2 - 2, 71);
  for (let k = 0; k < 14; k += 1) {
    const z1 = 59 - k * 2;
    const z0 = z1 - 1;
    const yTop = 6 + k * 2; // 6, 8, ..., 32
    if (yTop - 3 >= FLOOR_1 + 1) {
      g.box(22, FLOOR_1 + 1, z0, 29, yTop - 3, z1, mat.darkWalnut);
    }
    g.box(22, Math.max(FLOOR_1 + 1, yTop - 2), z0, 29, yTop - 1, z1, mat.mahogany);
    g.clearBox(22, yTop, z0, 29, PLATE - 2, z1);
  }
  // Upper 2F landing pad (x = 22..29, z = 22..31) stepping onto 2F deck
  g.box(22, FLOOR_2 - 1, 22, 29, FLOOR_2, 31, mat.floorTimber);
  g.clearBox(22, FLOOR_2 + 1, 22, 29, PLATE - 2, 31);

  // 8. Compute occupied center, invoke mandatory inspectGrid hook, and assemble channels
  const occ = measureOccupied(rawGrid);
  const local = (gx, gy, gz) => [
    +((gx * SCALE_S - occ.cx) * VS).toFixed(4),
    +(gy * SCALE_S * VS).toFixed(4),
    +((gz * SCALE_S - occ.cz) * VS).toFixed(4),
  ];

  ctx?.inspectGrid?.(rawGrid, 'root');

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze(local(s.cellX, s.cellY, s.cellZ)),
        size: Object.freeze([+(s.wCells * SCALE_S * VS).toFixed(4), +(s.hCells * SCALE_S * VS).toFixed(4)]),
        rotation: Object.freeze(s.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: s.tint,
      })
    )
  );

  // 6 Striped deep-blue & cream rain-canopy cloth awnings along front portico & 2F balcony
  const awningSpecs = [
    { gx: PLAN_A + 11, gy: FLOOR_2 - 2, gz: PLAN_D + 11, w: 1.75, h: 0.72, tint: 0x244673, rotY: 0, phase: 0.2 },
    { gx: PLAN_B - 11, gy: FLOOR_2 - 2, gz: PLAN_D + 11, w: 1.75, h: 0.72, tint: 0x244673, rotY: 0, phase: 0.9 },
    { gx: PLAN_A + 13, gy: PLATE - 3, gz: PLAN_D + 11, w: 1.85, h: 0.78, tint: 0x244673, rotY: 0, phase: 1.6 },
    { gx: MID, gy: PLATE - 3, gz: PLAN_D + 11, w: 1.85, h: 0.78, tint: 0xdccbb0, rotY: 0, phase: 2.3 },
    { gx: PLAN_B - 13, gy: PLATE - 3, gz: PLAN_D + 11, w: 1.85, h: 0.78, tint: 0x244673, rotY: 0, phase: 3.0 },
    { gx: MID - 10, gy: FLOOR_2 - 2, gz: PLAN_C - 4, w: 1.45, h: 0.65, tint: 0x244673, rotY: Math.PI, phase: 3.7 },
  ];

  const clothParts = Object.freeze(
    awningSpecs.map((a) => {
      const p = local(a.gx + 0.5, a.gy, a.gz + 0.5);
      return Object.freeze({
        position: Object.freeze([p[0], +(p[1] - a.h * 0.5).toFixed(4), p[2]]),
        size: Object.freeze([a.w, a.h]),
        rotation: Object.freeze([0, +a.rotY.toFixed(6), 0]),
        tint: a.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: a.phase,
      });
    })
  );

  const signPivot = Object.freeze(local(MID + 0.5, FLOOR_2 - 1, PLAN_D + 12));
  const shutterPivot = Object.freeze(local(PLAN_A + 12.5, PLATE + 8, PLAN_D - 5.2));

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'bookshop_swing_sign',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: signPivot,
      amplitude: 0.18,
      speed: 1.848,
    }),
    Object.freeze({
      node: 'bookshop_attic_shutter',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: shutterPivot,
      amplitude: 0.45,
      speed: 1.4,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(local);
  const resolvedAtomicSpec = buildAtomicSpec(local);
  const resolvedFurnishingMeta = Object.freeze({
    interactionSockets: buildInteractionSockets(local),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'capital_civic',
    wealthTier: 4,
    stories: 2,
    floors: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const handle = finish(id, rawGrid, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    atomicSpec: resolvedAtomicSpec,
    furnishingMeta: resolvedFurnishingMeta,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Mount real named kinetic child meshes on handle.object3D for 100% getObjectByName hit rate
  const swingSignMesh = buildSwingSignMesh('bookshop_swing_sign', signPivot);
  const atticShutterMesh = buildAtticShutterMesh('bookshop_attic_shutter', shutterPivot);

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(swingSignMesh, atticShutterMesh);
  const prevGet = typeof handle.object3D.getObjectByName === 'function'
    ? handle.object3D.getObjectByName.bind(handle.object3D)
    : null;
  handle.object3D.getObjectByName = (targetName) => {
    for (const ch of handle.object3D.children) {
      if (ch && ch.name === targetName) return ch;
    }
    return prevGet ? prevGet(targetName) : null;
  };
  handle.atomicSpec = resolvedAtomicSpec;
  handle.furnishingMeta = resolvedFurnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,11.375,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.852,0,-2.334],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.852,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.334],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-1.852,"z":0,"hx":1.9855,"hz":4.15,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.0055,"z":-1.919,"hx":1.832,"hz":2.231,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.0055,"z":2.251,"hx":1.832,"hz":1.899,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-1.852,"z":0,"hx":1.9855,"hz":4.15,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.0055,"z":0,"hx":1.832,"hz":4.15,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.6607,0,-1.919],[0.9063,0,-1.919]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.0055,0,-0.5804],[2.0055,0,1.1116]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.6607,4.2,0],[0.9063,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-1.852,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.0055,0,-1.919]},{"id":"target_f0_goods_vault","kind":"room","at":[2.0055,0,2.251]},{"id":"target_f1_merchant_office","kind":"room","at":[-1.852,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.0055,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-2.334,"hx":3.8375,"hz":1.816,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-2.0822,"z":1.836,"hx":1.7553,"hz":2.314,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.7752,"z":1.836,"hx":2.0623,"hz":2.314,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-2.334,"hx":3.8375,"hz":1.816,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":1.836,"hx":3.8375,"hz":2.314,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-2.0822,0,-1.2444],[-2.0822,0,0.4476]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.029,0,1.836],[0.5378,0,1.836]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,4.2,-1.2444],[0,4.2,0.4476]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-2.334]},{"id":"target_f0_ledger_counter","kind":"room","at":[-2.0822,0,1.836]},{"id":"target_f0_goods_vault","kind":"room","at":[1.7752,0,1.836]},{"id":"target_f1_merchant_office","kind":"room","at":[0,4.2,-2.334]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,4.2,1.836]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;

export const kineticParts = Object.freeze([Object.freeze({ "node": "bookshop_swing_sign", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([0, 3.875, 4.75]), "amplitude": 0.18, "speed": 1.848 }), Object.freeze({ "node": "bookshop_attic_shutter", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([-2.5, 8.5, 2.6]), "amplitude": 0.45, "speed": 1.4 })]);
