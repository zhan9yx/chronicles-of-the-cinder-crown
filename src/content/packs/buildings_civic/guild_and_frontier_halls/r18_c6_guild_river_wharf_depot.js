/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/r18_c6_guild_river_wharf_depot.js
 * Phase 2 Part B (`r18`) rework for `c6_guild_river_wharf_depot` (河港货运栈房).
 * Grounded 2-story walkable timber-and-stone river wharf cargo depot (`VS = 1/8 = 0.125m`,
 * `bufMinY = 0`, `groundOffsetY = 0`, zero legacy `waterFeatures`) with pure empty walkable
 * 2-story shell (zero baked crates, barrels, or cargo clutter), unobstructed wide waterside
 * and street-side freight doorways (`2.625m x 2.75m` and `2.375m x 2.625m`), heavy-timber
 * gable trusses, 4-facade louvered/grated windows, stone quay apron, and real named kinetic
 * sub-meshes (`wharf_depot_cargo_crane`, `wharf_depot_hoist_drum`) bound 1:1 to `kineticParts`
 * and `atomicSpec.ports`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_river_wharf_depot';

const OLD_VS = 1 / 8; // 0.125m baseline
const VS = 0.0625;
const SCALE_S = 2;
const DIM_X = 112;
const DIM_Y = 96;
const DIM_Z = 104;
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
const PLAN_B = 96;
const PLAN_C = 16;
const PLAN_D = 76;
const MID = 56;
const MID_Z = 46;

const GRADE = 0;
const FLOOR_1 = 5; // 0.625m flood-resistant stone quay deck top
const FLOOR_2 = 35; // 4.375m 2nd-floor counting loft & hoist deck top
const PLATE = 63; // 7.875m timber eaves plate

const STORY_1_CLEAR_M = +((FLOOR_2 - 2 - FLOOR_1) * VS).toFixed(4); // 3.50m
const STORY_2_CLEAR_M = +((PLATE - 2 - FLOOR_2) * VS).toFixed(4); // 3.25m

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
  name: '河港货运栈房',
  nameEn: 'River Wharf Cargo Depot',
  shortName: 'river_wharf_depot',
  category: 'building',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  footprintW: 11,
  footprintD: 11,
  heightM: +(90 * VS).toFixed(3),
  tags: Object.freeze(['buildings_civic', 'wharf', 'depot', 'trade_logistics', 'guild_hall', 'r18_rework']),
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

  const frontApproach = localFn(MID, 0, PLAN_D + 18);
  const frontContact = localFn(MID, FLOOR_1, PLAN_D + 3);
  const frontExit = localFn(MID, 0, PLAN_D + 20);

  const rearApproach = localFn(MID, 0, PLAN_C - 10);
  const rearContact = localFn(MID, FLOOR_1, PLAN_C - 2);
  const rearExit = localFn(MID, 0, PLAN_C - 12);

  const craneApproach = localFn(MID + 14, FLOOR_1, PLAN_D + 9);
  const craneContact = localFn(MID + 14, FLOOR_1, PLAN_D + 5);
  const craneExit = localFn(MID + 14, FLOOR_1, PLAN_D + 11);

  const winchApproach = localFn(MID, FLOOR_2, PLAN_D - 10);
  const winchContact = localFn(MID, FLOOR_2, PLAN_D - 6);
  const winchExit = localFn(MID, FLOOR_2, PLAN_D - 12);

  return Object.freeze([
    Object.freeze({
      id: 'wharf_waterside_cargo_bay',
      role: 'door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: frontApproach[0], y: 0, z: frontApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: frontContact[0], y: floor1Y, z: frontContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: frontExit[0], y: 0, z: frontExit[2] }),
        yaw: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'wharf_street_freight_gate',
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
      id: 'wharf_crane_control_post',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: craneApproach[0], y: floor1Y, z: craneApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: craneContact[0], y: floor1Y, z: craneContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: craneExit[0], y: floor1Y, z: craneExit[2] }),
        yaw: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'wharf_hoist_winch_station',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: winchApproach[0], y: floor2Y, z: winchApproach[2] }),
        yaw: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: winchContact[0], y: floor2Y, z: winchContact[2] }),
        yaw: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: winchExit[0], y: floor2Y, z: winchExit[2] }),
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
        id: 'door_wharf_waterside_cargo',
        kind: 'door',
        socket: 'wharf_waterside_cargo_bay',
        at: Object.freeze(localFn(MID, FLOOR_1 + 10, PLAN_D + 2)),
      }),
      Object.freeze({
        id: 'door_wharf_street_freight',
        kind: 'door',
        socket: 'wharf_street_freight_gate',
        at: Object.freeze(localFn(MID, FLOOR_1 + 10, PLAN_C - 1)),
      }),
      Object.freeze({
        id: 'control_wharf_cargo_crane',
        kind: 'control',
        socket: 'wharf_crane_control_post',
        node: 'wharf_depot_cargo_crane',
        at: Object.freeze(localFn(MID + 14, FLOOR_1 + 8, PLAN_D + 5)),
      }),
      Object.freeze({
        id: 'control_wharf_hoist_drum',
        kind: 'control',
        socket: 'wharf_hoist_winch_station',
        node: 'wharf_depot_hoist_drum',
        at: Object.freeze(localFn(MID, FLOOR_2 + 8, PLAN_D - 6)),
      }),
      Object.freeze({
        id: 'text_wharf_tariff_plaque',
        kind: 'text',
        socket: 'wharf_waterside_cargo_bay',
        at: Object.freeze(localFn(MID - 14, FLOOR_1 + 9, PLAN_D + 2)),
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
      widthMeters: +(21 * VS).toFixed(4), // 2.625m >= 1.60m
      heightMeters: +(22 * VS).toFixed(4), // 2.750m >= 2.20m
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        id: 'wharf_weighing_cargo_hall',
        name: '一层河港空置货运大厅',
        story: 1,
        floorId: 0,
        floorY: floor1Y,
        ceiling: STORY_1_CLEAR_M,
        kind: 'wharf_cargo_hall',
        x: center[0],
        z: center[2],
        hx,
        hz,
      }),
      Object.freeze({
        roomId: 2,
        id: 'valuables_store_shipping_counting_room',
        name: '二层贵重货仓与起吊账房空置阁楼',
        story: 2,
        floorId: 1,
        floorY: floor2Y,
        ceiling: STORY_2_CLEAR_M,
        kind: 'wharf_counting_loft',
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
    // semantic: wet_stone_quay_plinth
    plinthDark: paint('ashlar', 0x3f4750),
    plinthStone: paint('ashlar', 0x525c66),
    plinthAshlar: paint('ashlar', 0x56606a),
    quoin: paint('ashlar', 0x7c8892),
    // semantic: harbor_timber_framing
    wallTimber: paint('timber', 0x9a7c5c),
    wallTimberGrain: paint('timber', 0x9a7c5c),
    // semantic: lime_plaster_wall
    wallPlaster: paint('plaster', 0xc8bea8),
    timberDark: paint('timber', 0x473425),
    timberBeam: paint('timber', 0x634832),
    // semantic: flagstone_and_plank_floor
    floorStone: paint('ashlar', 0x767f87),
    floorDeck: paint('timber', 0x6e543a),
    // semantic: slate_roof_tile
    roofPlain: paint('tile', 0x42515c),
    roofSlate: paint('tile', 0x42515c),
    roofRidge: paint('ashlar', 0x6c7a85),
    // semantic: verdigris_copper_and_forged_metal
    copper: paint('metal', 0x457c70),
    iron: paint('metal', 0x2b3238),
    brass: paint('metal', 0xd2a446),
    // semantic: emissive_lantern_amber
    lamp: 0xf6c052,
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

function addWharfBeaconLantern(g, x, y, z, mat) {
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, mat.iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, mat.lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, mat.brass, 'forged_metal');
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

function carveDepotGratedWindow(g, glassSpecs, opts) {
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
    tint = 0x8fb8c9,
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
      g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, barFill, 'forged_metal');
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
      g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, barFill, 'forged_metal');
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

function buildCargoCraneMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const oakCol = 0x573e29;
  const ironCol = 0x2c3238;
  const ropeCol = 0xb59a6e;
  const brassCol = 0xd2a446;
  return buildNamedBoxSubmesh(name, [
    // Vertical iron-strapped kingpost mast
    { x0: px - 0.16, y0: py - 0.90, z0: pz - 0.16, x1: px + 0.16, y1: py + 0.55, z1: pz + 0.16, hex: oakCol },
    // Horizontal projecting jib boom extending +2.4m over waterside quay
    { x0: px - 0.14, y0: py + 0.18, z0: pz - 0.12, x1: px + 0.14, y1: py + 0.44, z1: pz + 2.45, hex: oakCol },
    // Diagonal timber compression strut
    { x0: px - 0.11, y0: py - 0.55, z0: pz + 0.12, x1: px + 0.11, y1: py - 0.30, z1: pz + 1.05, hex: oakCol },
    { x0: px - 0.11, y0: py - 0.30, z0: pz + 0.85, x1: px + 0.11, y1: py + 0.18, z1: pz + 1.65, hex: oakCol },
    // Forged iron end-sheave collar & pulley wheel
    { x0: px - 0.20, y0: py + 0.12, z0: pz + 2.15, x1: px + 0.20, y1: py + 0.48, z1: pz + 2.52, hex: ironCol },
    // Hanging hemp hoist cable
    { x0: px - 0.04, y0: py - 1.95, z0: pz + 2.28, x1: px + 0.04, y1: py + 0.14, z1: pz + 2.36, hex: ropeCol },
    // Weighted pulley block & forged cargo hook
    { x0: px - 0.16, y0: py - 2.25, z0: pz + 2.16, x1: px + 0.16, y1: py - 1.92, z1: pz + 2.48, hex: ironCol },
    { x0: px - 0.06, y0: py - 2.55, z0: pz + 2.24, x1: px + 0.06, y1: py - 2.25, z1: pz + 2.42, hex: brassCol },
  ]);
}

function buildHoistDrumMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const oakCol = 0x5c412b;
  const ironCol = 0x2c3238;
  const ropeCol = 0xb59a6e;
  return buildNamedBoxSubmesh(name, [
    // Iron axle & bearing cheeks
    { x0: px - 0.85, y0: py - 0.10, z0: pz - 0.10, x1: px + 0.85, y1: py + 0.10, z1: pz + 0.10, hex: ironCol },
    // Left & right oak drum flanges
    { x0: px - 0.68, y0: py - 0.34, z0: pz - 0.34, x1: px - 0.56, y1: py + 0.34, z1: pz + 0.34, hex: oakCol },
    { x0: px + 0.56, y0: py - 0.34, z0: pz - 0.34, x1: px + 0.68, y1: py + 0.34, z1: pz + 0.34, hex: oakCol },
    // Coiled hemp rope barrel
    { x0: px - 0.56, y0: py - 0.26, z0: pz - 0.26, x1: px + 0.56, y1: py + 0.26, z1: pz + 0.26, hex: ropeCol },
    // Iron ratchet gear wheel on right side
    { x0: px + 0.68, y0: py - 0.38, z0: pz - 0.38, x1: px + 0.78, y1: py + 0.38, z1: pz + 0.38, hex: ironCol },
  ]);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const rawGrid = grid(SDIM_X, SDIM_Y, SDIM_Z, VS);
  const g = makeScaledGrid(rawGrid);
  const mat = buildPalette();
  const glassSpecs = [];

  const WT = 3;
  const plinth1FFill = isHighDetail ? mat.plinthAshlar : mat.plinthStone;
  const timber2FFill = isHighDetail ? mat.wallTimberGrain : mat.wallTimber;
  const roofFill = isHighDetail ? mat.roofSlate : mat.roofPlain;

  // 1. Flood-Resistant Dressed-Stone Quay Plinth & Dry Waterside Apron (100% flush to y = 0, zero waterFeatures)
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, FLOOR_1 - 1, PLAN_D + 2, mat.plinthDark);
  g.box(PLAN_A - 1, FLOOR_1, PLAN_C - 1, PLAN_B + 1, FLOOR_1, PLAN_D + 1, mat.floorStone);

  // Waterside cantilevered stone-and-timber loading apron (+Z, z = PLAN_D + 2 .. PLAN_D + 16), grounded to y = 0
  g.box(PLAN_A - 2, 0, PLAN_D + 2, PLAN_B + 2, FLOOR_1 - 1, PLAN_D + 14, mat.plinthDark);
  g.box(PLAN_A - 2, FLOOR_1, PLAN_D + 2, PLAN_B + 2, FLOOR_1, PLAN_D + 15, mat.floorDeck);
  // Heavy masonry quay piers along outer waterside edge
  for (const px of [PLAN_A, PLAN_A + 20, MID - 14, MID + 14, PLAN_B - 20, PLAN_B]) {
    g.box(px - 2, 0, PLAN_D + 13, px + 2, FLOOR_1, PLAN_D + 16, mat.quoin);
  }
  // Fixed iron mooring bollards at quay corners (architectural wharf fixtures, zero loose cargo)
  for (const bx of [PLAN_A + 4, PLAN_B - 4]) {
    g.box(bx - 1, FLOOR_1 + 1, PLAN_D + 12, bx + 1, FLOOR_1 + 4, PLAN_D + 14, mat.iron, 'forged_metal');
  }
  // Wide front & rear stone loading steps/ramps descending smoothly to y = 0
  for (let s = 0; s < 4; s += 1) {
    const topY = Math.max(1, FLOOR_1 - 1 - s);
    g.box(MID - 12 - s, 0, PLAN_D + 15 + s * 2, MID + 12 + s, topY, PLAN_D + 16 + s * 2, mat.quoin);
    g.box(MID - 11 - s, 0, PLAN_C - 3 - s * 2, MID + 11 + s, topY, PLAN_C - 2 - s * 2, mat.quoin);
  }

  // 2. Main 2-Story Structural Shell (Heavy Dressed Stone 1F + Oiled-Teak Timber Framed 2F)
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_C + WT, plinth1FFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_D - WT, PLAN_B, FLOOR_2, PLAN_D, plinth1FFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_A + WT, FLOOR_2, PLAN_D, plinth1FFill);
  g.box(PLAN_B - WT, FLOOR_1 + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_D, plinth1FFill);

  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + WT, timber2FFill);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_D - WT, PLAN_B, PLATE, PLAN_D, timber2FFill);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_A + WT, PLATE, PLAN_D, timber2FFill);
  g.box(PLAN_B - WT, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, timber2FFill);

  // Heavy timber belt courses at FLOOR_2 and PLATE
  g.box(PLAN_A - 1, FLOOR_2 - 1, PLAN_C - 1, PLAN_B + 1, FLOOR_2 + 1, PLAN_D + 1, mat.timberDark);
  g.clearBox(PLAN_A + WT + 1, FLOOR_2 - 1, PLAN_C + WT + 1, PLAN_B - WT - 1, FLOOR_2 + 1, PLAN_D - WT - 1);
  g.box(PLAN_A - 1, PLATE - 1, PLAN_C - 1, PLAN_B + 1, PLATE + 1, PLAN_D + 1, mat.timberDark);
  g.clearBox(PLAN_A + WT + 1, PLATE - 1, PLAN_C + WT + 1, PLAN_B - WT - 1, PLATE + 1, PLAN_D - WT - 1);

  // Corner stone quoins (1F) & heavy teak corner posts (2F), grounded to y = 0
  for (const cx of [PLAN_A, PLAN_B]) {
    for (const cz of [PLAN_C, PLAN_D]) {
      g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR_2, cz + 2, mat.quoin);
      g.box(cx - 1, FLOOR_2 + 1, cz - 1, cx + 1, PLATE, cz + 1, mat.timberDark);
    }
  }

  // Heavy vertical timber studs & mid-rail on 2F
  for (let tx = PLAN_A + 14; tx <= PLAN_B - 14; tx += 14) {
    g.box(tx, FLOOR_2 + 1, PLAN_D - 1, tx + 1, PLATE, PLAN_D + 1, mat.timberDark);
    g.box(tx, FLOOR_2 + 1, PLAN_C - 1, tx + 1, PLATE, PLAN_C + 1, mat.timberDark);
  }
  for (let tz = PLAN_C + 14; tz <= PLAN_D - 14; tz += 14) {
    g.box(PLAN_A - 1, FLOOR_2 + 1, tz, PLAN_A + 1, PLATE, tz + 1, mat.timberDark);
    g.box(PLAN_B - 1, FLOOR_2 + 1, tz, PLAN_B + 1, PLATE, tz + 1, mat.timberDark);
  }

  // 3. Pure Empty Walkable 2-Story Cargo Depot Interior (ZERO baked crates, barrels, or sacks!)
  g.box(PLAN_A + WT, FLOOR_2 - 1, PLAN_C + WT, PLAN_B - WT, FLOOR_2, PLAN_D - WT, mat.floorDeck);
  // Continuous LOD0/LOD1-walkable even-aligned timber stairwell along west wall (x = 22..29, z = 30..57)
  // Connects 1F (top y = 6) to 2F counting loft (top y = 36) with rise = 2, run = 2 across all LODs.
  g.clearBox(22, FLOOR_2 - 2, 30, 29, PLATE - 3, 57);
  for (let s = 0; s < 14; s += 1) {
    const zHi = 57 - s * 2;
    const zLo = zHi - 1;
    const yTop = 8 + s * 2;
    const yBot = Math.max(FLOOR_1, yTop - 4);
    g.clearBox(22, yTop, zLo, 29, PLATE - 3, zHi);
    g.box(22, yBot, zLo, 29, yTop - 1, zHi, mat.timberBeam);
  }
  g.box(22, FLOOR_1, 30, 23, 30, 31, mat.timberDark);
  g.box(28, FLOOR_1, 30, 29, 30, 31, mat.timberDark);
  g.box(30, FLOOR_2 + 1, 30, 31, FLOOR_2 + 6, 59, mat.timberDark);
  g.box(22, FLOOR_2 + 1, 58, 29, FLOOR_2 + 6, 59, mat.timberDark);
  // 4 slender structural timber columns
  for (const px of [PLAN_A + 22, PLAN_B - 22]) {
    for (const pz of [PLAN_C + 18, PLAN_D - 18]) {
      g.box(px - 1, FLOOR_1 + 1, pz - 1, px + 1, FLOOR_2 - 2, pz + 1, mat.timberDark);
    }
  }

  // 4. Front Waterside Facade (+Z, z = PLAN_D): Wide Arched Cargo Bay + 2F Hoist Loft + Crane Housing
  const wfFront = wallFrame(rawGrid, 'front', sc1(PLAN_D));

  // Wide unobstructed waterside cargo doorway (42 voxels = 2.625m wide, 44 voxels = 2.75m high)
  g.clearBox(MID - 10, FLOOR_1 + 1, PLAN_D - 5, MID + 10, FLOOR_1 + 22, PLAN_D + 5);
  archRing(wfFront, {
    center: sc0(MID),
    spring: sc0(FLOOR_1 + 13),
    radius: 10 * SCALE_S,
    thickness: 3 * SCALE_S,
    depth: 3 * SCALE_S,
    stone: mat.quoin,
    joint: mat.plinthDark,
    key: mat.brass,
  });
  steppedPier(wfFront, { center: sc0(MID - 13), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 2), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfFront, { center: sc0(MID + 13), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 2), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinthDark });

  // Bronze harbor tariff & shipping plaque flanking left cargo pier
  g.box(MID - 16, FLOOR_1 + 7, PLAN_D + 2, MID - 13, FLOOR_1 + 11, PLAN_D + 3, mat.brass, 'forged_metal');

  // 2F upper waterside hoist loft doorway (15 voxels = 1.875m wide, 18 voxels = 2.25m high)
  g.clearBox(MID - 7, FLOOR_2 + 1, PLAN_D - 5, MID + 7, FLOOR_2 + 18, PLAN_D + 5);
  g.box(MID - 8, FLOOR_2 + 1, PLAN_D, MID - 8, FLOOR_2 + 19, PLAN_D + 2, mat.timberDark);
  g.box(MID + 8, FLOOR_2 + 1, PLAN_D, MID + 8, FLOOR_2 + 19, PLAN_D + 2, mat.timberDark);
  g.box(MID - 9, FLOOR_2 + 19, PLAN_D, MID + 9, FLOOR_2 + 21, PLAN_D + 2, mat.timberDark);

  // Projecting waterside hoist dormer housing directly above 2F hoist door (anchors real kinetic `wharf_depot_cargo_crane`)
  g.box(MID - 7, PLATE + 1, PLAN_D - 3, MID + 7, PLATE + 14, PLAN_D + 5, mat.timberBeam);
  g.clearBox(MID - 5, PLATE + 2, PLAN_D - 1, MID + 5, PLATE + 12, PLAN_D + 5);
  for (let k = 0; k <= 6; k += 1) {
    const hw = 8 - k;
    g.box(MID - hw, PLATE + 14 + k, PLAN_D - 4, MID + hw, PLATE + 15 + k, PLAN_D + 7, roofFill);
  }
  if (isHighDetail) {
    addKneeBrace(g, MID - 6, PLATE - 5, PLAN_D + 1, 0, 6, 4, 4, mat.timberDark);
    addKneeBrace(g, MID + 6, PLATE - 5, PLAN_D + 1, 0, 6, 4, 4, mat.timberDark);
  }

  // Front waterside flanking grated depot windows (strictly outside doorway)
  for (const su of [PLAN_A + 12, PLAN_B - 12]) {
    carveDepotGratedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR_1 + 9,
      halfU: 5,
      height: 13,
      frameFill: mat.quoin,
      barFill: mat.iron,
      isHighDetail,
    });
    carveDepotGratedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_D,
      inwardSign: -1,
      centerU: su,
      y0: FLOOR_2 + 7,
      halfU: 5,
      height: 13,
      frameFill: mat.timberDark,
      barFill: mat.iron,
      isHighDetail,
    });
  }

  // Front waterside harbor beacon lanterns (with grounded iron support stanchions on quay bollards)
  if (isHighDetail) {
    addWharfBeaconLantern(g, MID - 13, FLOOR_1 + 21, PLAN_D + 4, mat);
    addWharfBeaconLantern(g, MID + 13, FLOOR_1 + 21, PLAN_D + 4, mat);
    g.box(PLAN_A + 4, FLOOR_1 + 4, PLAN_D + 13, PLAN_A + 4, FLOOR_1 + 9, PLAN_D + 13, mat.iron, 'forged_metal');
    g.box(PLAN_B - 4, FLOOR_1 + 4, PLAN_D + 13, PLAN_B - 4, FLOOR_1 + 9, PLAN_D + 13, mat.iron, 'forged_metal');
    addWharfBeaconLantern(g, PLAN_A + 4, FLOOR_1 + 10, PLAN_D + 13, mat);
    addWharfBeaconLantern(g, PLAN_B - 4, FLOOR_1 + 10, PLAN_D + 13, mat);
  }

  // 5. Rear Street-Side Facade (-Z, z = PLAN_C): Wide Arched Freight Gate + Flanking Windows
  const wfRear = wallFrame(rawGrid, 'rear', sc0(PLAN_C));
  g.clearBox(MID - 9, FLOOR_1 + 1, PLAN_C - 5, MID + 9, FLOOR_1 + 21, PLAN_C + 5);
  archRing(wfRear, {
    center: sc0(MID),
    spring: sc0(FLOOR_1 + 13),
    radius: 9 * SCALE_S,
    thickness: 3 * SCALE_S,
    depth: 3 * SCALE_S,
    stone: mat.quoin,
    joint: mat.plinthDark,
    key: mat.brass,
  });
  steppedPier(wfRear, { center: sc0(MID - 12), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 2), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinthDark });
  steppedPier(wfRear, { center: sc0(MID + 12), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 2), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinthDark });

  for (const su of [PLAN_A + 12, PLAN_B - 12]) {
    carveDepotGratedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR_1 + 9,
      halfU: 5,
      height: 13,
      frameFill: mat.quoin,
      barFill: mat.iron,
      isHighDetail,
    });
    carveDepotGratedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_C,
      inwardSign: 1,
      centerU: su,
      y0: FLOOR_2 + 7,
      halfU: 5,
      height: 13,
      frameFill: mat.timberDark,
      barFill: mat.iron,
      isHighDetail,
    });
  }
  carveDepotGratedWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: PLAN_C,
    inwardSign: 1,
    centerU: MID,
    y0: FLOOR_2 + 7,
    halfU: 5,
    height: 13,
    frameFill: mat.timberDark,
    barFill: mat.iron,
    isHighDetail,
  });

  // 6. West & East Gable Facades: Stepped Buttresses, Heavy Timber Trusses, Copper Downspouts & Windows
  const sideFaces = [
    { face: 'left', plane: PLAN_A, outSign: -1, inSign: 1 },
    { face: 'right', plane: PLAN_B, outSign: 1, inSign: -1 },
  ];
  for (const sf of sideFaces) {
    const wf = wallFrame(rawGrid, sf.face, sf.face === 'left' ? sc0(sf.plane) : sc1(sf.plane));
    steppedPier(wf, { center: sc0(PLAN_C + 10), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 2), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinthDark });
    steppedPier(wf, { center: sc0(MID_Z), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 2), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinthDark });
    steppedPier(wf, { center: sc0(PLAN_D - 10), base: sc0(FLOOR_1 + 1), spring: sc0(FLOOR_2 - 2), half: 2 * SCALE_S, stone: mat.quoin, trim: mat.plinthDark });

    for (const sz of [PLAN_C + 18, PLAN_D - 18]) {
      carveDepotGratedWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR_1 + 9,
        halfU: 4,
        height: 13,
        frameFill: mat.quoin,
        barFill: mat.iron,
        isHighDetail,
      });
      carveDepotGratedWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: sf.plane,
        inwardSign: sf.inSign,
        centerU: sz,
        y0: FLOOR_2 + 7,
        halfU: 4,
        height: 13,
        frameFill: mat.timberDark,
        barFill: mat.iron,
        isHighDetail,
      });
    }
    // Copper rainwater downspout at corners
    if (isHighDetail) {
      const px = sf.plane + sf.outSign * 2;
      g.box(px, FLOOR_1, PLAN_C + 3, px, PLATE, PLAN_C + 4, mat.copper, 'forged_metal');
      g.box(px, FLOOR_1, PLAN_D - 4, px, PLATE, PLAN_D - 3, mat.copper, 'forged_metal');
    }
  }

  // 7. Heavy-Timber Pitched Slate Roof, Gable Trusses & 4 Roof Dormers
  const roofOverX = 3;
  const roofOverZ = 3;
  const maxHalfSpan = Math.floor((PLAN_D - PLAN_C) / 2) + roofOverZ; // 33
  const roofRise = 24; // ridge at y = 87

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      g.box(PLAN_A, ry, Math.max(PLAN_C, zMin + 2), PLAN_A + WT, ry, Math.min(PLAN_D, zMax - 2), mat.wallPlaster);
      g.box(PLAN_B - WT, ry, Math.max(PLAN_C, zMin + 2), PLAN_B, ry, Math.min(PLAN_D, zMax - 2), mat.wallPlaster);
      if (isHighDetail && i % 6 === 0) {
        g.box(PLAN_A - 2, ry, Math.max(PLAN_C, zMin + 2), PLAN_A, ry + 1, Math.min(PLAN_D, zMax - 2), mat.timberDark);
        g.box(PLAN_B, ry, Math.max(PLAN_C, zMin + 2), PLAN_B + 2, ry + 1, Math.min(PLAN_D, zMax - 2), mat.timberDark);
      }
    }

    g.box(PLAN_A - roofOverX, ry, zMin, PLAN_B + roofOverX, ry, zMin + 2, roofFill);
    g.box(PLAN_A - roofOverX, ry, zMax - 2, PLAN_B + roofOverX, ry, zMax, roofFill);

    g.box(PLAN_A - roofOverX, ry, zMin, PLAN_A - roofOverX + 1, ry + 1, zMin + 1, mat.timberDark);
    g.box(PLAN_A - roofOverX, ry, zMax - 1, PLAN_A - roofOverX + 1, ry + 1, zMax, mat.timberDark);
    g.box(PLAN_B + roofOverX - 1, ry, zMin, PLAN_B + roofOverX, ry + 1, zMin + 1, mat.timberDark);
    g.box(PLAN_B + roofOverX - 1, ry, zMax - 1, PLAN_B + roofOverX, ry + 1, zMax, mat.timberDark);
  }
  g.box(PLAN_A - roofOverX, PLATE + roofRise, MID_Z - 1, PLAN_B + roofOverX, PLATE + roofRise + 1, MID_Z + 1, mat.roofRidge, 'forged_metal');

  // West & East gable attic vent windows
  carveDepotGratedWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: PLAN_A,
    inwardSign: 1,
    centerU: MID_Z,
    y0: PLATE + 6,
    halfU: 4,
    height: 9,
    frameFill: mat.timberDark,
    barFill: mat.iron,
    isHighDetail,
  });
  carveDepotGratedWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: PLAN_B,
    inwardSign: -1,
    centerU: MID_Z,
    y0: PLATE + 6,
    halfU: 4,
    height: 9,
    frameFill: mat.timberDark,
    barFill: mat.iron,
    isHighDetail,
  });

  // 4 Flanking Roof Gable Dormers (2 Waterside + 2 Street-side)
  for (const dx of [PLAN_A + 16, PLAN_B - 16]) {
    const zS = PLAN_D - 5;
    g.box(dx - 5, PLATE + 3, zS - 8, dx + 5, PLATE + 12, zS, mat.timberBeam);
    g.clearBox(dx - 3, PLATE + 4, zS - 6, dx + 3, PLATE + 10, zS - 1);
    for (let k = 0; k <= 5; k += 1) {
      const hw = 6 - k;
      g.box(dx - hw, PLATE + 12 + k, zS - 9, dx + hw, PLATE + 13 + k, zS + 1, roofFill);
    }
    carveDepotGratedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zS,
      inwardSign: -1,
      centerU: dx,
      y0: PLATE + 5,
      halfU: 2,
      height: 5,
      frameFill: mat.timberDark,
      barFill: mat.iron,
      isHighDetail,
    });

    const zN = PLAN_C + 5;
    g.box(dx - 5, PLATE + 3, zN, dx + 5, PLATE + 12, zN + 8, mat.timberBeam);
    g.clearBox(dx - 3, PLATE + 4, zN + 1, dx + 3, PLATE + 10, zN + 6);
    for (let k = 0; k <= 5; k += 1) {
      const hw = 6 - k;
      g.box(dx - hw, PLATE + 12 + k, zN - 1, dx + hw, PLATE + 13 + k, zN + 9, roofFill);
    }
    carveDepotGratedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: zN,
      inwardSign: 1,
      centerU: dx,
      y0: PLATE + 5,
      halfU: 2,
      height: 5,
      frameFill: mat.timberDark,
      barFill: mat.iron,
      isHighDetail,
    });
  }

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

  // 4 Harbor guild canvas awnings & shipping pennants (`pin: 'top'`, explicit 3-tuple rotation)
  const clothSpecs = [
    { gx: PLAN_A + 12, gy: FLOOR_2 - 2, gz: PLAN_D + 3, w: 1.8, h: 0.72, tint: 0x2c5673, rotY: 0, phase: 0.3 },
    { gx: PLAN_B - 12, gy: FLOOR_2 - 2, gz: PLAN_D + 3, w: 1.8, h: 0.72, tint: 0x2c5673, rotY: 0, phase: 1.1 },
    { gx: PLAN_A + 12, gy: FLOOR_2 - 2, gz: PLAN_C - 3, w: 1.8, h: 0.72, tint: 0xdde3e8, rotY: Math.PI, phase: 1.9 },
    { gx: PLAN_B - 12, gy: FLOOR_2 - 2, gz: PLAN_C - 3, w: 1.8, h: 0.72, tint: 0xdde3e8, rotY: Math.PI, phase: 2.7 },
  ];

  const clothParts = Object.freeze(
    clothSpecs.map((c) => {
      const p = local(c.gx + 0.5, c.gy, c.gz + 0.5);
      return Object.freeze({
        position: Object.freeze([p[0], +(p[1] - c.h * 0.5).toFixed(4), p[2]]),
        size: Object.freeze([c.w, c.h]),
        rotation: Object.freeze([0, +c.rotY.toFixed(6), 0]),
        tint: c.tint,
        pin: 'top',
        amplitude: 0.09,
        phase: c.phase,
      });
    })
  );

  const cranePivot = Object.freeze(local(MID + 0.5, PLATE + 8, PLAN_D + 3));
  const drumPivot = Object.freeze(local(MID + 0.5, FLOOR_2 + 12, PLAN_D - 6));

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'wharf_depot_cargo_crane',
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: cranePivot,
      amplitude: 0.32,
      speed: 1.05,
    }),
    Object.freeze({
      node: 'wharf_depot_hoist_drum',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: drumPivot,
      speed: 0.85,
    }),
  ]);

  const resolvedInteriorMeta = buildInteriorMeta(local);
  const resolvedAtomicSpec = buildAtomicSpec(local);
  const resolvedFurnishingMeta = Object.freeze({
    interactionSockets: buildInteractionSockets(local),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'greyharbor_south',
    wealthTier: 3,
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
  const craneMesh = buildCargoCraneMesh('wharf_depot_cargo_crane', cranePivot);
  const hoistDrumMesh = buildHoistDrumMesh('wharf_depot_hoist_drum', drumPivot);

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(craneMesh, hoistDrumMesh);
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,11.125,11.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.35,"hz":4.6,"floorY":0,"ceiling":9.4562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    node: 'wharf_depot_cargo_crane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 7.625, 3.375]),
    amplitude: 0.42,
    speed: 1.05,
  }),
  Object.freeze({
    node: 'wharf_depot_hoist_drum',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 6.25, 2.25]),
    speed: 0.85,
  }),
]);
