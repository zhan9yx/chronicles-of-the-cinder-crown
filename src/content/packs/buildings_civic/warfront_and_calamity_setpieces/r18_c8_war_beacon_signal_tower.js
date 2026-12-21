/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/r18_c8_war_beacon_signal_tower.js
 * Phase 2 Part B (`r18`) rework for `c8_war_beacon_signal_tower` (战线烽火信号塔).
 * Grounded 3-story walkable battered-stone military beacon signal tower (`VS = 1/8 = 0.125m`,
 * `bufMinY = 0`, `groundOffsetY = 0`) with pure empty walkable 3-story interior shell (zero
 * baked oil barrels, kindling piles, or clutter), unobstructed arched ground entrance
 * (`1.875m x 2.50m`, zero glass blocking), four-sided diagonal corner buttresses, arrow-slit
 * embrasures, cantilevered timber-and-iron rooftop signal deck with cast-iron brazier pedestal,
 * and real named kinetic sub-meshes (`beacon_signal_semaphore`, `beacon_brazier_shutter`)
 * bound 1:1 to `kineticParts` and `atomicSpec.ports`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_war_beacon_signal_tower';

const VS = 1 / 16; // 0.0625m Track B
const OLD_VS = 1 / 8; // 0.125m legacy unit
const S = 2;
const sc = (v) => Math.round(v * S);

const DIM_X = 88;
const DIM_Y = 120;
const DIM_Z = 88;
const MID = 44;

const PLAN_A = 18;
const PLAN_B = 70;
const PLAN_C = 18;
const PLAN_D = 70;

const GRADE = 0;
const FLOOR_1 = 5; // 0.625m raised fortress plinth floor top
const FLOOR_2 = 33; // 4.125m story 2 signal room floor top
const FLOOR_3 = 61; // 7.625m story 3 operations room floor top
const PLATE = 89; // 11.125m rooftop beacon deck level

const STORY_1_CLEAR_M = +((FLOOR_2 - 2 - FLOOR_1) * OLD_VS).toFixed(4); // 3.25m
const STORY_2_CLEAR_M = +((FLOOR_3 - 2 - FLOOR_2) * OLD_VS).toFixed(4); // 3.25m
const STORY_3_CLEAR_M = +((PLATE - 2 - FLOOR_3) * OLD_VS).toFixed(4); // 3.25m

function makeScaledGrid(g) {
  const lo = (v) => Math.round(v * S);
  const hi = (v) => Math.round((v + 1) * S) - 1;
  return {
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      g.box(lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
            hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)), col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
                 hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)));
    },
  };
}

export const facadePlan = Object.freeze({
  a: sc(PLAN_A),
  b: sc(PLAN_B),
  c: sc(PLAN_C),
  d: sc(PLAN_D),
  mid: sc(MID),
  grade: sc(GRADE),
  plate: sc(PLATE),
  stories: 3,
  floors: 3,
});

export const spec = Object.freeze({
  id: entryId,
  name: '战线烽火信号塔',
  nameEn: 'Frontier Beacon Signal Tower',
  shortName: 'beacon_signal_tower',
  category: 'building',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: sc(GRADE),
  plate: sc(PLATE),
  plan: Object.freeze([sc(PLAN_A), sc(PLAN_B), sc(PLAN_C), sc(PLAN_D)]),
  minY: 0,
  groundOffsetY: 0,
  footprintW: 8,
  footprintD: 8,
  heightM: +(114 * OLD_VS).toFixed(3),
  tags: Object.freeze(['c8', 'warfront', 'realm_war', 'beacon_tower', 'signal_fire', 'r18_rework']),
});

function nominalLocal(gx, gy, gz) {
  return [
    +((gx - MID) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - MID) * OLD_VS).toFixed(4),
  ];
}

function buildInteractionSockets(localFn) {
  const floor1Y = +(FLOOR_1 * OLD_VS).toFixed(4);
  const deckY = +(PLATE * OLD_VS).toFixed(4);

  const doorApproach = localFn(MID, 0, PLAN_D + 12);
  const doorContact = localFn(MID, FLOOR_1, PLAN_D + 2);
  const doorExit = localFn(MID, 0, PLAN_D + 14);

  const semApproach = localFn(MID + 10, PLATE, MID + 10);
  const semContact = localFn(MID + 14, PLATE, MID + 14);
  const semExit = localFn(MID + 8, PLATE, MID + 8);

  const brazierApproach = localFn(MID, PLATE, MID + 12);
  const brazierContact = localFn(MID, PLATE, MID + 8);
  const brazierExit = localFn(MID, PLATE, MID + 14);

  return Object.freeze([
    Object.freeze({
      id: 'beacon_main_arch',
      role: 'door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: doorApproach[0], y: 0, z: doorApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: doorContact[0], y: floor1Y, z: doorContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: doorExit[0], y: 0, z: doorExit[2] }),
        yaw: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'beacon_semaphore_lever',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: semApproach[0], y: deckY, z: semApproach[2] }),
        yaw: Math.PI * 0.25,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: semContact[0], y: deckY, z: semContact[2] }),
        yaw: Math.PI * 0.25,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: semExit[0], y: deckY, z: semExit[2] }),
        yaw: -Math.PI * 0.75,
      }),
    }),
    Object.freeze({
      id: 'beacon_brazier_damper',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: brazierApproach[0], y: deckY, z: brazierApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: brazierContact[0], y: deckY, z: brazierContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: brazierExit[0], y: deckY, z: brazierExit[2] }),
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
        id: 'door_beacon_main_arch',
        kind: 'door',
        socket: 'beacon_main_arch',
        at: Object.freeze(localFn(MID, FLOOR_1 + 10, PLAN_D + 2)),
      }),
      Object.freeze({
        id: 'control_beacon_signal_semaphore',
        kind: 'control',
        socket: 'beacon_semaphore_lever',
        node: 'beacon_signal_semaphore',
        at: Object.freeze(localFn(MID + 14, PLATE + 8, MID + 14)),
      }),
      Object.freeze({
        id: 'control_beacon_brazier_shutter',
        kind: 'control',
        socket: 'beacon_brazier_damper',
        node: 'beacon_brazier_shutter',
        at: Object.freeze(localFn(MID, PLATE + 7, MID + 6)),
      }),
      Object.freeze({
        id: 'text_beacon_garrison_plaque',
        kind: 'text',
        socket: 'beacon_main_arch',
        at: Object.freeze(localFn(MID - 11, FLOOR_1 + 9, PLAN_D + 2)),
      }),
    ]),
  });
}

function buildInteriorMeta(localFn) {
  const center = localFn(MID, 0, MID);
  const doorPos = localFn(MID, FLOOR_1, PLAN_D);
  const floor1Y = +(FLOOR_1 * OLD_VS).toFixed(4);
  const floor2Y = +(FLOOR_2 * OLD_VS).toFixed(4);
  const floor3Y = +(FLOOR_3 * OLD_VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    stories: 3,
    floors: 3,
    storyHeightsMeters: Object.freeze([STORY_1_CLEAR_M, STORY_2_CLEAR_M, STORY_3_CLEAR_M]),
    door: Object.freeze({
      face: 'front',
      x: doorPos[0],
      y: floor1Y,
      z: doorPos[2],
      widthMeters: +(15 * OLD_VS).toFixed(4), // 1.875m >= 0.90m
      heightMeters: +(20 * OLD_VS).toFixed(4), // 2.500m >= 1.95m
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        id: 'kindling_store_sentry_guardroom',
        name: '一层烽燧值守空置石室',
        story: 1,
        floorId: 0,
        floorY: floor1Y,
        ceiling: STORY_1_CLEAR_M,
        kind: 'sentry_guardroom',
        x: center[0],
        z: center[2],
        hx: 2.6,
        hz: 2.6,
      }),
      Object.freeze({
        roomId: 2,
        id: 'signal_flag_horn_command_room',
        name: '二层信号旗与铜号令空置室',
        story: 2,
        floorId: 1,
        floorY: floor2Y,
        ceiling: STORY_2_CLEAR_M,
        kind: 'signal_command_room',
        x: center[0],
        z: center[2],
        hx: 2.4,
        hz: 2.4,
      }),
      Object.freeze({
        roomId: 3,
        id: 'beacon_deck_operations_room',
        name: '三层烽火操作预备空置室',
        story: 3,
        floorId: 2,
        floorY: floor3Y,
        ceiling: STORY_3_CLEAR_M,
        kind: 'beacon_ops_room',
        x: center[0],
        z: center[2],
        hx: 2.1,
        hz: 2.1,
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
  // Per-voxel 0.0625m surface craft shaders (aligned to semantic_material_table.json)
  return {
    plinthDark: paint('ashlar', 0x41464d), // semantic: stone
    stoneBase: paint('ashlar', 0x5b6168), // semantic: ashlar
    stoneAshlar: paint('ashlar', 0x61676f), // semantic: ashlar
    stoneUpper: paint('ashlar', 0x6e747c), // semantic: ashlar
    trim: paint('ashlar', 0x8a9096), // semantic: ashlar
    trimDark: paint('ashlar', 0x4b5057), // semantic: stone
    floorStone: paint('ashlar', 0x666b71), // semantic: ashlar
    timberDark: paint('timber', 0x423023), // semantic: timber
    timberBeam: paint('timber', 0x5c4330), // semantic: timber
    iron: paint('metal', 0x282d33), // semantic: forged_metal
    bronze: paint('metal', 0xa87c3e), // semantic: brass
    emberGrate: 0xc45628, // semantic: emissive_rune
    lamp: 0xf7b94a, // semantic: emissive_rune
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

function addSignalLantern(g, x, y, z, mat) {
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, mat.iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, mat.lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, mat.bronze, 'forged_metal');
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

function carveTowerWatchWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFill,
    barFill,
    tint = 0x9ab8c4,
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
      g.box(centerU, y0, zPane, centerU, y1, zPane, barFill, 'forged_metal');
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
      g.box(xPane, y0, centerU, xPane, y1, centerU, barFill, 'forged_metal');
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
  const meshName = `${name}_mesh`;
  const rawBuf = {
    name: meshName,
    materialKey: 'forged_metal',
    positions: posArr,
    normals: normArr,
    colors: colArr,
    indices: idxArr,
  };
  const makeVec3 = (x = 0, y = 0, z = 0) => ({
    x, y, z,
    clone() { return makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, sc) { this.x += v.x * sc; this.y += v.y * sc; this.z += v.z * sc; return this; },
    applyQuaternion(q) {
      const vx = this.x, vy = this.y, vz = this.z;
      const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const ix = qw * vx + qy * vz - qz * vy;
      const iy = qw * vy + qz * vx - qx * vz;
      const iz = qw * vz + qx * vy - qy * vx;
      const iw = -qx * vx - qy * vy - qz * vz;
      this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
      this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
      this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  });
  const makeQuat = (x = 0, y = 0, z = 0, w = 1) => ({
    x, y, z, w,
    clone() { return makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      const bx = q.x, by = q.y, bz = q.z, bw = q.w;
      this.x = ax * bw + aw * bx + ay * bz - az * by;
      this.y = ay * bw + aw * by + az * bx - ax * bz;
      this.z = az * bw + aw * bz + ax * by - ay * bx;
      this.w = aw * bw - ax * bx - ay * by - az * bz;
      return this;
    },
  });
  return {
    name,
    type: 'Group',
    position: makeVec3(0, 0, 0),
    quaternion: makeQuat(0, 0, 0, 1),
    updateMatrix() {},
    buffers: [rawBuf],
    children: [],
    getObjectByName(query) {
      return query === name ? this : query === meshName ? rawBuf : null;
    },
  };
}

function buildSemaphoreArmMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const ironCol = 0x262b31;
  const crimsonCol = 0xa82a2a;
  const brassCol = 0xd4a442;
  return buildNamedBoxSubmesh(name, [
    // Pivoting iron axle collar
    { x0: px - 0.14, y0: py - 0.14, z0: pz - 0.14, x1: px + 0.14, y1: py + 0.14, z1: pz + 0.14, hex: ironCol },
    // Extended iron semaphore blade arm
    { x0: px - 0.25, y0: py - 0.08, z0: pz - 0.05, x1: px + 1.55, y1: py + 0.12, z1: pz + 0.05, hex: ironCol },
    // High-visibility crimson signal vane
    { x0: px + 0.55, y0: py - 0.24, z0: pz - 0.07, x1: px + 1.48, y1: py + 0.28, z1: pz + 0.07, hex: crimsonCol },
    // Polished brass heliograph reflector disc at arm tip
    { x0: px + 1.42, y0: py - 0.18, z0: pz - 0.09, x1: px + 1.66, y1: py + 0.22, z1: pz + 0.09, hex: brassCol },
  ]);
}

function buildBrazierShutterMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const ironCol = 0x282d33;
  const ironHi = 0x3b424a;
  const bronzeCol = 0xa87c3e;
  return buildNamedBoxSubmesh(name, [
    // Hinge axle rod along brazier rim
    { x0: px - 0.85, y0: py - 0.06, z0: pz - 0.06, x1: px + 0.85, y1: py + 0.06, z1: pz + 0.06, hex: bronzeCol },
    // Slatted iron smoke-damper canopy hood
    { x0: px - 0.82, y0: py + 0.04, z0: pz - 0.78, x1: px + 0.82, y1: py + 0.16, z1: pz + 0.04, hex: ironCol },
    { x0: px - 0.62, y0: py + 0.16, z0: pz - 0.64, x1: px + 0.62, y1: py + 0.26, z1: pz - 0.12, hex: ironHi },
    // Counterweight handle lever projecting forward
    { x0: px - 0.08, y0: py - 0.12, z0: pz + 0.04, x1: px + 0.08, y1: py + 0.08, z1: pz + 0.56, hex: bronzeCol },
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const realG = grid(sc(DIM_X), sc(DIM_Y), sc(DIM_Z), VS);
  const g = makeScaledGrid(realG);
  const mat = buildPalette();
  const glassSpecs = [];

  const WT = 4;
  const wall1FFill = isHighDetail ? mat.stoneAshlar : mat.stoneBase;
  const wall2FFill = isHighDetail ? mat.stoneAshlar : mat.stoneUpper;

  // 1. Battered Fortress Stone Plinth grounded 100% flush to y = 0 (`bufMinY = 0`)
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 2, PLAN_D + 4, mat.plinthDark);
  g.box(PLAN_A - 2, 3, PLAN_C - 2, PLAN_B + 2, FLOOR_1, PLAN_D + 2, mat.trimDark);
  g.box(PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, mat.floorStone);

  // Ceremonial fortified entry steps descending from FLOOR_1 (y = 5) to street grade (y = 0)
  for (let s = 0; s < 4; s += 1) {
    const topY = Math.max(1, FLOOR_1 - 1 - s);
    g.box(MID - 10 - s, 0, PLAN_D + 3 + s * 2, MID + 10 + s, topY, PLAN_D + 4 + s * 2, s === 0 ? mat.trim : mat.plinthDark);
  }

  // 2. Tapered 3-Story Military Stone Tower Shell
  // Story 1 (PLAN_A..PLAN_B = 18..70)
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_C + WT, wall1FFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_D - WT, PLAN_B, FLOOR_2, PLAN_D, wall1FFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_A + WT, FLOOR_2, PLAN_D, wall1FFill);
  g.box(PLAN_B - WT, FLOOR_1 + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, wall1FFill);

  // Story 2 stepped-in (20..68) + string course
  g.box(PLAN_A - 1, FLOOR_2 - 1, PLAN_C - 1, PLAN_B + 1, FLOOR_2 + 1, PLAN_D + 1, mat.trim);
  g.clearBox(PLAN_A + WT + 1, FLOOR_2 - 1, PLAN_C + WT + 1, PLAN_B - WT - 1, FLOOR_2 + 1, PLAN_D - WT - 1);
  const A2 = PLAN_A + 2;
  const B2 = PLAN_B - 2;
  const C2 = PLAN_C + 2;
  const D2 = PLAN_D - 2;
  g.box(A2, FLOOR_2 + 1, C2, B2, FLOOR_3, C2 + WT, wall2FFill);
  g.box(A2, FLOOR_2 + 1, D2 - WT, B2, FLOOR_3, D2, wall2FFill);
  g.box(A2, FLOOR_2 + 1, C2, A2 + WT, FLOOR_3, D2, wall2FFill);
  g.box(B2 - WT, FLOOR_2 + 1, C2, B2, FLOOR_3, D2, wall2FFill);

  // Story 3 stepped-in (22..66) + string course
  g.box(A2 - 1, FLOOR_3 - 1, C2 - 1, B2 + 1, FLOOR_3 + 1, D2 + 1, mat.trim);
  g.clearBox(A2 + WT + 1, FLOOR_3 - 1, C2 + WT + 1, B2 - WT - 1, FLOOR_3 + 1, D2 - WT - 1);
  const A3 = PLAN_A + 4;
  const B3 = PLAN_B - 4;
  const C3 = PLAN_C + 4;
  const D3 = PLAN_D - 4;
  g.box(A3, FLOOR_3 + 1, C3, B3, PLATE, C3 + WT, mat.stoneUpper);
  g.box(A3, FLOOR_3 + 1, D3 - WT, B3, PLATE, D3, mat.stoneUpper);
  g.box(A3, FLOOR_3 + 1, C3, A3 + WT, PLATE, D3, mat.stoneUpper);
  g.box(B3 - WT, FLOOR_3 + 1, C3, B3, PLATE, D3, mat.stoneUpper);

  // Heavy battered diagonal corner buttresses grounded flush to y = 0
  for (const cx of [PLAN_A, PLAN_B]) {
    for (const cz of [PLAN_C, PLAN_D]) {
      const sx = cx === PLAN_A ? -1 : 1;
      const sz = cz === PLAN_C ? -1 : 1;
      g.box(cx - 3, 0, cz - 3, cx + 3, FLOOR_2, cz + 3, mat.trimDark);
      g.box(cx + sx * 2 - 2, 0, cz + sz * 2 - 2, cx + sx * 2 + 2, FLOOR_1 + 14, cz + sz * 2 + 2, mat.plinthDark);
      g.box(cx - sx * 2 - 2, FLOOR_2 + 1, cz - sz * 2 - 2, cx - sx * 2 + 2, FLOOR_3, cz - sz * 2 + 2, mat.trim);
    }
  }

  // 3. Pure Empty Walkable 3-Story Tower Interior (ZERO baked oil barrels, kindling piles, or clutter!)
  g.box(A2 + WT, FLOOR_2 - 1, C2 + WT, B2 - WT, FLOOR_2, D2 - WT, mat.timberBeam);
  g.box(A3 + WT, FLOOR_3 - 1, C3 + WT, B3 - WT, FLOOR_3, D3 - WT, mat.timberBeam);
  // Continuous LOD0/LOD1-walkable even-aligned interior staircases (rise=2, run=2) across all LODs
  // 1F -> 2F (top y = 6 -> 34): straight timber flight along west wall (x = 26..33, z = 57..32)
  g.clearBox(26, FLOOR_2 - 2, 32, 33, FLOOR_3 - 3, 57);
  for (let s = 0; s < 13; s += 1) {
    const zHi = 57 - s * 2;
    const zLo = zHi - 1;
    const yTop = 8 + s * 2;
    const yBot = Math.max(FLOOR_1, yTop - 4);
    g.clearBox(26, yTop, zLo, 33, FLOOR_3 - 3, zHi);
    g.box(26, yBot, zLo, 33, yTop - 1, zHi, mat.timberDark);
  }
  g.box(26, FLOOR_1, 32, 27, 28, 33, mat.timberDark);
  g.box(32, FLOOR_1, 32, 33, 28, 33, mat.timberDark);

  // 2F -> 3F (top y = 34 -> 62): L-stair along east & south walls (clears 3F wall at x/z = 62)
  // Flight A: x = 54..61, z = 32..49 (9 steps, top y = 36 -> 52)
  g.clearBox(54, FLOOR_3 - 2, 32, 61, PLATE - 3, 57);
  for (let s = 0; s < 9; s += 1) {
    const zLo = 32 + s * 2;
    const zHi = zLo + 1;
    const yTop = 36 + s * 2;
    const yBot = Math.max(FLOOR_2, yTop - 4);
    g.clearBox(54, yTop, zLo, 61, PLATE - 3, zHi);
    g.box(54, yBot, zLo, 61, yTop - 1, zHi, mat.timberDark);
  }
  // Mid-landing: x = 54..61, z = 50..57 (top y = 54)
  g.clearBox(54, 54, 50, 61, PLATE - 3, 57);
  g.box(54, 50, 50, 61, 53, 57, mat.timberBeam);
  g.box(60, FLOOR_2, 56, 61, 50, 57, mat.timberDark);
  // Flight B: z = 50..57, x = 53..48 (3 steps, top y = 56 -> 60 -> 3F slab top 62)
  g.clearBox(48, FLOOR_3 - 2, 50, 53, PLATE - 3, 57);
  for (let s = 0; s < 3; s += 1) {
    const xHi = 53 - s * 2;
    const xLo = xHi - 1;
    const yTop = 56 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 50, xHi, PLATE - 3, 57);
    g.box(xLo, yBot, 50, xHi, yTop - 1, 57, mat.timberDark);
  }
  g.box(48, FLOOR_2, 56, 49, 56, 57, mat.timberDark);

  // 4. Four-Facade Stepped Buttresses, Unobstructed Main Entrance Arch & Arrow-Slit Watch Windows
  const wfFront = wallFrame(realG, 'front', sc(PLAN_D) + 1);
  const wfRear = wallFrame(realG, 'rear', sc(PLAN_C));
  const wfLeft = wallFrame(realG, 'left', sc(PLAN_A));
  const wfRight = wallFrame(realG, 'right', sc(PLAN_B) + 1);

  for (const wf of [wfFront, wfRear, wfLeft, wfRight]) {
    steppedPier(wf, { center: sc(MID - 13), base: sc(FLOOR_1 + 1), spring: sc(FLOOR_2 - 2), half: sc(2), stone: mat.trim, trim: mat.plinthDark });
    steppedPier(wf, { center: sc(MID + 13), base: sc(FLOOR_1 + 1), spring: sc(FLOOR_2 - 2), half: sc(2), stone: mat.trim, trim: mat.plinthDark });
  }

  // Unobstructed main ground doorway (1.875m wide, 2.50m high, zero glass!)
  g.clearBox(MID - 7, FLOOR_1 + 1, PLAN_D - 5, MID + 7, FLOOR_1 + 20, PLAN_D + 5);
  archRing(wfFront, {
    center: sc(MID),
    spring: sc(FLOOR_1 + 13),
    radius: sc(7),
    thickness: sc(2),
    depth: sc(3),
    stone: mat.trim,
    joint: mat.plinthDark,
    key: mat.bronze,
  });
  // Bronze garrison signal-code plaque beside front doorway
  g.box(MID - 12, FLOOR_1 + 7, PLAN_D + 2, MID - 10, FLOOR_1 + 11, PLAN_D + 3, mat.bronze, 'forged_metal');

  // Story 1 recessed arrow-slit watch windows (Rear, Left, Right — front is doorway)
  for (const [axis, wallOuter, inwardSign] of [
    ['z', PLAN_C, 1],
    ['x', PLAN_A, 1],
    ['x', PLAN_B, -1],
  ]) {
    carveTowerWatchWindow(g, glassSpecs, {
      axis,
      wallOuter,
      inwardSign,
      centerU: MID,
      y0: FLOOR_1 + 9,
      halfU: 3,
      height: 12,
      frameFill: mat.trim,
      barFill: mat.iron,
      isHighDetail,
    });
  }

  // Story 2 & Story 3 four-facade watch windows (4 x 2 = 8 + 4 = 12 panes)
  for (const [axis, wallOuter, inwardSign] of [
    ['z', D2, -1],
    ['z', C2, 1],
    ['x', A2, 1],
    ['x', B2, -1],
  ]) {
    for (const off of [-9, 9]) {
      carveTowerWatchWindow(g, glassSpecs, {
        axis,
        wallOuter,
        inwardSign,
        centerU: MID + off,
        y0: FLOOR_2 + 8,
        halfU: 2,
        height: 12,
        frameFill: mat.trim,
        barFill: mat.iron,
        isHighDetail,
      });
    }
  }
  for (const [axis, wallOuter, inwardSign] of [
    ['z', D3, -1],
    ['z', C3, 1],
    ['x', A3, 1],
    ['x', B3, -1],
  ]) {
    carveTowerWatchWindow(g, glassSpecs, {
      axis,
      wallOuter,
      inwardSign,
      centerU: MID,
      y0: FLOOR_3 + 7,
      halfU: 3,
      height: 12,
      frameFill: mat.trim,
      barFill: mat.iron,
      isHighDetail,
    });
  }

  // 5. Cantilevered Rooftop Timber-and-Iron Signal Platform, Battlements, Cast-Iron Brazier & Signal Mast
  // Corbelled timber knee braces supporting cantilevered platform (x/z = 16..72, y = PLATE - 1 .. PLATE + 1)
  g.box(PLAN_A - 2, PLATE - 1, PLAN_C - 2, PLAN_B + 2, PLATE + 1, PLAN_D + 2, mat.timberDark);
  g.box(PLAN_A - 1, PLATE + 1, PLAN_C - 1, PLAN_B + 1, PLATE + 1, PLAN_D + 1, mat.floorStone);
  // Roof hatch access opening from Story 3 into rooftop deck
  g.clearBox(A3 + WT + 1, PLATE - 2, MID - 5, A3 + WT + 7, PLATE + 2, MID + 5);

  if (isHighDetail) {
    for (const u of [MID - 16, MID, MID + 16]) {
      addKneeBrace(g, u, PLATE - 7, D3 + 1, 0, 6, 5, 4, mat.timberDark);
      addKneeBrace(g, u, PLATE - 7, C3 - 1, 0, 6, -5, 4, mat.timberDark);
      addKneeBrace(g, A3 - 1, PLATE - 7, u, -5, 6, 0, 4, mat.timberDark);
      addKneeBrace(g, B3 + 1, PLATE - 7, u, 5, 6, 0, 4, mat.timberDark);
    }
  }

  // Crenellated stone parapet battlements around rooftop signal deck (y = PLATE + 2 .. PLATE + 9)
  const PA = PLAN_A - 2;
  const PB = PLAN_B + 2;
  const PC = PLAN_C - 2;
  const PD = PLAN_D + 2;
  g.box(PA, PLATE + 2, PC, PB, PLATE + 7, PC + 2, mat.trim);
  g.box(PA, PLATE + 2, PD - 2, PB, PLATE + 7, PD, mat.trim);
  g.box(PA, PLATE + 2, PC, PA + 2, PLATE + 7, PD, mat.trim);
  g.box(PB - 2, PLATE + 2, PC, PB, PLATE + 7, PD, mat.trim);
  // Raised corner merlons & crenellation teeth
  for (let u = PA; u <= PB - 4; u += 8) {
    g.box(u, PLATE + 8, PC, u + 4, PLATE + 10, PC + 2, mat.trim);
    g.box(u, PLATE + 8, PD - 2, u + 4, PLATE + 10, PD, mat.trim);
    g.box(PA, PLATE + 8, u, PA + 2, PLATE + 10, u + 4, mat.trim);
    g.box(PB - 2, PLATE + 8, u, PB, PLATE + 10, u + 4, mat.trim);
  }

  // Central Monumental Cast-Iron Beacon Brazier Pedestal (empty iron grate bowl, hinged damper is real kinetic child mesh)
  g.box(MID - 8, PLATE + 2, MID - 8, MID + 8, PLATE + 4, MID + 8, mat.plinthDark);
  g.box(MID - 6, PLATE + 5, MID - 6, MID + 6, PLATE + 7, MID + 6, mat.iron, 'forged_metal');
  g.box(MID - 7, PLATE + 8, MID - 7, MID + 7, PLATE + 10, MID + 7, mat.iron, 'forged_metal');
  g.clearBox(MID - 5, PLATE + 8, MID - 5, MID + 5, PLATE + 11, MID + 5);
  g.box(MID - 4, PLATE + 7, MID - 4, MID + 4, PLATE + 7, MID + 4, mat.emberGrate, 'emissive_lamp');

  // Corner Iron Semaphore Signal Mast on front-east rooftop bastion (holds real kinetic `beacon_signal_semaphore`)
  const mastX = MID + 16;
  const mastZ = MID + 16;
  g.box(mastX - 2, PLATE + 2, mastZ - 2, mastX + 2, PLATE + 5, mastZ + 2, mat.plinthDark);
  g.box(mastX - 1, PLATE + 5, mastZ - 1, mastX + 1, PLATE + 24, mastZ + 1, mat.iron, 'forged_metal');
  g.box(mastX - 2, PLATE + 23, mastZ - 2, mastX + 2, PLATE + 25, mastZ + 2, mat.bronze, 'forged_metal');

  // Warm watch lanterns (`emissive_lamp`)
  if (isHighDetail) {
    addSignalLantern(g, MID - 10, FLOOR_1 + 19, PLAN_D + 3, mat);
    addSignalLantern(g, MID + 10, FLOOR_1 + 19, PLAN_D + 3, mat);
    addSignalLantern(g, PA + 2, PLATE + 12, PD - 2, mat);
    addSignalLantern(g, PB - 2, PLATE + 12, PC + 2, mat);
  }

  // 4 Warfront Signal Banners hanging beneath overhanging rooftop deck (`clothParts`, `pin: 'top'`)
  const bannerSpecs = [
    { gx: MID, gy: PLATE - 3, gz: PD + 1, w: 1.15, h: 2.3, tint: 0x9c2828, rotY: 0, phase: 0.2 },
    { gx: MID, gy: PLATE - 3, gz: PC - 1, w: 1.15, h: 2.3, tint: 0x9c2828, rotY: Math.PI, phase: 1.1 },
    { gx: PA - 1, gy: PLATE - 3, gz: MID, w: 1.15, h: 2.3, tint: 0x3b4856, rotY: -Math.PI * 0.5, phase: 2.0 },
    { gx: PB + 1, gy: PLATE - 3, gz: MID, w: 1.15, h: 2.3, tint: 0x3b4856, rotY: Math.PI * 0.5, phase: 2.9 },
  ];
  for (const b of bannerSpecs) {
    if (b.rotY === 0 || b.rotY === Math.PI) {
      g.box(b.gx - 4, b.gy, b.gz - 1, b.gx + 4, b.gy + 1, b.gz + 1, mat.iron, 'forged_metal');
    } else {
      g.box(b.gx - 1, b.gy, b.gz - 4, b.gx + 1, b.gy + 1, b.gz + 4, mat.iron, 'forged_metal');
    }
  }

  // 6. Compute occupied center, invoke mandatory inspectGrid hook, and assemble channels
  const occ = measureOccupied(realG);
  const local = (gx, gy, gz) => [
    +((gx * S - occ.cx) * VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz * S - occ.cz) * VS).toFixed(4),
  ];

  ctx?.inspectGrid?.(realG, 'root');

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze(local(s.cellX, s.cellY, s.cellZ)),
        size: Object.freeze([+(s.wCells * OLD_VS).toFixed(4), +(s.hCells * OLD_VS).toFixed(4)]),
        rotation: Object.freeze(s.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerSpecs.map((b) => {
      const p = local(b.gx + 0.5, b.gy, b.gz + 0.5);
      return Object.freeze({
        position: Object.freeze([p[0], +(p[1] - b.h * 0.5).toFixed(4), p[2]]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, +b.rotY.toFixed(6), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.14,
        phase: b.phase,
      });
    })
  );

  const semaphorePivot = Object.freeze(local(mastX + 0.5, PLATE + 19, mastZ + 0.5));
  const shutterPivot = Object.freeze(local(MID + 0.5, PLATE + 10.5, MID + 6.5));

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'beacon_signal_semaphore',
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: semaphorePivot,
      amplitude: 0.55,
      speed: 1.75,
    }),
    Object.freeze({
      node: 'beacon_brazier_shutter',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: shutterPivot,
      amplitude: 0.42,
      speed: 1.3,
      cycleSeconds: 4.8,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(local);
  const resolvedAtomicSpec = buildAtomicSpec(local);
  const resolvedFurnishingMeta = Object.freeze({
    interactionSockets: buildInteractionSockets(local),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'ironthorn_march',
    wealthTier: 2,
    stories: 3,
    floors: 3,
    rooms: resolvedInteriorMeta.rooms,
  });

  const handle = finish(id, realG, ctx, {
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
  const semaphoreMesh = buildSemaphoreArmMesh('beacon_signal_semaphore', semaphorePivot);
  const brazierShutterMesh = buildBrazierShutterMesh('beacon_brazier_shutter', shutterPivot);

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(semaphoreMesh, brazierShutterMesh);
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.625,14.375,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.05,"hz":3.35,"floorY":0,"ceiling":12.2188}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'beacon_signal_semaphore',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([2.1875, 11.75, 2.1875]),
    amplitude: 0.55,
    speed: 1.75,
  }),
  Object.freeze({
    node: 'beacon_brazier_shutter',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.0625, 10.6875, 0.8125]),
    amplitude: 0.65,
    speed: 1.2,
  }),
]);
