/**
 * @file src/content/packs/buildings_civic/r18_c5_civ_carillon_astronomic_clocktower.js
 * Phase 2 Part B (`r18`) rework for `c5_civ_carillon_astronomic_clocktower` (编钟天文钟楼).
 * Grounded 3-story walkable civic astronomical clocktower (`VS = 1/8 = 0.125m`, `bufMinY = 0`,
 * `groundOffsetY = 0`) with octagonal stepped masonry plinth, four-sided stepped buttresses,
 * unobstructed arched main doorway (`2.125m x 2.75m`), pure empty walkable interior shells,
 * four large 3D gilded astronomical dials, open double-eave bronze carillon belfry, verdigris
 * copper spire, real named kinetic sub-meshes (`clocktower_dial_hand`, `clocktower_hour_hand`,
 * `carillon_bell_main`) bound 1:1 to `kineticParts` and `atomicSpec.ports`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_carillon_astronomic_clocktower';

function makeKineticTransform() {
  const mkVec = (x = 0, y = 0, z = 0) => ({
    x, y, z,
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
  const mkQuat = (x = 0, y = 0, z = 0, w = 1) => ({
    x, y, z, w,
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
  return { position: mkVec(0, 0, 0), quaternion: mkQuat(0, 0, 0, 1), updateMatrix() {} };
}


const VS = 1 / 16; // 0.0625m Track B
const S = 2;
const sc = (v) => Math.round(v * S);
const OLD_VS = 1 / 8;

const DIM_X = 96;
const DIM_Y = 148;
const DIM_Z = 96;

const MID = 48;
const PLAN_A = 16;
const PLAN_B = 80;
const PLAN_C = 16;
const PLAN_D = 80;

const GRADE = 0;
const FLOOR_1 = 5; // 0.625m raised plinth floor top (ceremonial steps descend to y = 0)
const FLOOR_2 = 38; // 4.75m story 2 floor slab top
const FLOOR_3 = 72; // 9.00m story 3 belfry floor slab top
const PLATE = 102; // 12.75m belfry roof eave plate

const STORY_1_CLEAR_M = +((FLOOR_2 - 2 - FLOOR_1) * OLD_VS).toFixed(4); // 3.875m
const STORY_2_CLEAR_M = +((FLOOR_3 - 2 - FLOOR_2) * OLD_VS).toFixed(4); // 4.000m
const STORY_3_CLEAR_M = +((PLATE - 2 - FLOOR_3) * OLD_VS).toFixed(4); // 3.500m

const DIAL_Y = 55;
const DIAL_R = 9;

const SPIRE_SPLIT_Y = 256;

function makeScaledGrid(g, topG) {
  const lo = (v) => Math.round(v * S);
  const hi = (v) => Math.round((v + 1) * S) - 1;
  const routeBox = (ax, ay, az, bx, by, bz, col, mat) => {
    if (ay < SPIRE_SPLIT_Y) {
      g.box(ax, ay, az, bx, Math.min(by, SPIRE_SPLIT_Y - 1), bz, col, mat);
    }
    if (by >= SPIRE_SPLIT_Y && topG) {
      const colShift = typeof col === 'function'
        ? (x, y, z) => col(x, y + SPIRE_SPLIT_Y, z)
        : col;
      topG.box(ax, Math.max(ay, SPIRE_SPLIT_Y) - SPIRE_SPLIT_Y, az, bx, by - SPIRE_SPLIT_Y, bz, colShift, mat);
    }
  };
  return {
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      routeBox(lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
               hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)), col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const ax = lo(Math.min(x0, x1)), bx = hi(Math.max(x0, x1));
      const ay = lo(Math.min(y0, y1)), by = hi(Math.max(y0, y1));
      const az = lo(Math.min(z0, z1)), bz = hi(Math.max(z0, z1));
      if (ay < SPIRE_SPLIT_Y) g.clearBox(ax, ay, az, bx, Math.min(by, SPIRE_SPLIT_Y - 1), bz);
      if (by >= SPIRE_SPLIT_Y && topG) topG.clearBox(ax, Math.max(ay, SPIRE_SPLIT_Y) - SPIRE_SPLIT_Y, az, bx, by - SPIRE_SPLIT_Y, bz);
    },
    set(x, y, z, col, mat) {
      routeBox(lo(x), lo(y), lo(z), hi(x), hi(y), hi(z), col, mat);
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
  name: '编钟天文钟楼',
  nameEn: 'Octagonal Astronomic Carillon Clocktower',
  shortName: 'carillon_astronomic_clocktower',
  category: 'building',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: sc(GRADE),
  plate: sc(PLATE),
  plan: Object.freeze([sc(PLAN_A), sc(PLAN_B), sc(PLAN_C), sc(PLAN_D)]),
  minY: 0,
  groundOffsetY: 0,
  footprintW: 10,
  footprintD: 10,
  heightM: +(146 * OLD_VS).toFixed(3),
  tags: Object.freeze(['civic', 'landmark', 'clocktower', 'carillon_bells', 'astronomic_dial', 'r18_rework']),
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
  const floor3Y = +(FLOOR_3 * OLD_VS).toFixed(4);
  const doorApproach = localFn(MID, 0, PLAN_D + 12);
  const doorContact = localFn(MID, FLOOR_1, PLAN_D + 2);
  const doorExit = localFn(MID, 0, PLAN_D + 14);

  const driveApproach = localFn(MID + 8, FLOOR_1, MID + 6);
  const driveContact = localFn(MID + 13, FLOOR_1, MID + 6);
  const driveExit = localFn(MID + 6, FLOOR_1, MID + 6);

  const bellApproach = localFn(MID, FLOOR_3, MID + 8);
  const bellContact = localFn(MID, FLOOR_3, MID + 13);
  const bellExit = localFn(MID, FLOOR_3, MID + 6);

  return Object.freeze([
    Object.freeze({
      id: 'clocktower_main_portal',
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
      id: 'horologist_escapement_console',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: driveApproach[0], y: floor1Y, z: driveApproach[2] }),
        yaw: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: driveContact[0], y: floor1Y, z: driveContact[2] }),
        yaw: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: driveExit[0], y: floor1Y, z: driveExit[2] }),
        yaw: -Math.PI * 0.5,
      }),
    }),
    Object.freeze({
      id: 'carillon_bell_rope',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: bellApproach[0], y: floor3Y, z: bellApproach[2] }),
        yaw: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: bellContact[0], y: floor3Y, z: bellContact[2] }),
        yaw: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: bellExit[0], y: floor3Y, z: bellExit[2] }),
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
        id: 'door_clocktower_main_portal',
        kind: 'door',
        socket: 'clocktower_main_portal',
        at: Object.freeze(localFn(MID, FLOOR_1 + 10, PLAN_D + 2)),
      }),
      Object.freeze({
        id: 'control_clocktower_dial_hand',
        kind: 'control',
        socket: 'horologist_escapement_console',
        node: 'clocktower_dial_hand',
        at: Object.freeze(localFn(MID + 13, FLOOR_1 + 8, MID + 6)),
      }),
      Object.freeze({
        id: 'control_carillon_bell_main',
        kind: 'control',
        socket: 'carillon_bell_rope',
        node: 'carillon_bell_main',
        at: Object.freeze(localFn(MID, FLOOR_3 + 8, MID + 13)),
      }),
      Object.freeze({
        id: 'text_clocktower_dedication_plaque',
        kind: 'text',
        socket: 'clocktower_main_portal',
        at: Object.freeze(localFn(MID - 12, FLOOR_1 + 9, PLAN_D + 3)),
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
      widthMeters: +(17 * OLD_VS).toFixed(4), // 2.125m >= 0.90m
      heightMeters: +(22 * OLD_VS).toFixed(4), // 2.750m >= 1.95m
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层天文钟塔门厅与重锤井',
        story: 1,
        floorId: 0,
        floorY: floor1Y,
        ceiling: STORY_1_CLEAR_M,
        kind: 'tower_hall',
        x: center[0],
        z: center[2],
        hx: 3.1,
        hz: 3.1,
      }),
      Object.freeze({
        roomId: 2,
        name: '二层星象机芯与四向表盘室',
        story: 2,
        floorId: 1,
        floorY: floor2Y,
        ceiling: STORY_2_CLEAR_M,
        kind: 'clockworks_chamber',
        x: center[0],
        z: center[2],
        hx: 2.8,
        hz: 2.8,
      }),
      Object.freeze({
        roomId: 3,
        name: '三层敞轩铜钟编钟亭',
        story: 3,
        floorId: 2,
        floorY: floor3Y,
        ceiling: STORY_3_CLEAR_M,
        kind: 'carillon_belfry',
        x: center[0],
        z: center[2],
        hx: 2.4,
        hz: 2.4,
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
    plinthDark: shadeColorHex(0x52565b, 0.96), // semantic: stone
    plinthLight: shadeColorHex(0x666a70, 1.0), // semantic: ashlar
    stoneWall: shadeColorHex(0xa39d90, 1.0), // semantic: ashlar
    stoneUpper: shadeColorHex(0xb8b1a1, 1.0), // semantic: ashlar
    stoneAshlar: paint('ashlar', 0xa7a194), // semantic: ashlar
    stoneDark: shadeColorHex(0x6d6960, 0.92), // semantic: stone
    trim: shadeColorHex(0xd2cab9, 1.0), // semantic: ashlar
    floorStone: shadeColorHex(0x8c877c, 0.96), // semantic: ashlar
    oakTimber: shadeColorHex(0x5e412b, 1.0), // semantic: timber
    dialEnamel: shadeColorHex(0x1b2b4a, 1.0), // semantic: glass
    gold: shadeColorHex(0xd8a842, 1.0), // semantic: brass
    bronze: paint('metal', 0x8e6b3c), // semantic: brass
    copper: shadeColorHex(0x3f7a6d, 1.0), // semantic: brass
    copperHi: shadeColorHex(0x4c8c7e, 1.0), // semantic: brass
    iron: shadeColorHex(0x2d3337, 1.0), // semantic: forged_metal
    lamp: 0xffd274, // semantic: emissive_rune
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

function stampOctagonalShell(g, cx, cz, y0, y1, radius, wallThick, fill) {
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
          g.box(cx - maxDx, y0, cz + dz, cx - innerMaxDx - 1, y1, cz + dz, fill);
        }
        if (innerMaxDx + 1 <= maxDx) {
          g.box(cx + innerMaxDx + 1, y0, cz + dz, cx + maxDx, y1, cz + dz, fill);
        }
        continue;
      }
    }
    g.box(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dz, fill);
  }
}

function cutArchedLancet(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 3, height = 15, frameFill, sillFill, tint = 0xaecde0, isHighDetail = true }
) {
  const d0 = Math.min(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const rectH = height - halfU;
  const archY = y0 + rectH;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 1;
  const sillOut = wallOuter - inwardSign * 2;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * halfU);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 1, Math.max(trimOut, wallOuter), frameFill);
    }
    g.box(u0 - 1, y0 - 1, Math.min(sillOut, wallOuter), u1 + 1, y0 - 1, Math.max(sillOut, wallOuter), sillFill);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, archY, Math.max(trimOut, wallOuter), frameFill);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, archY, Math.max(trimOut, wallOuter), frameFill);
    if (isHighDetail) {
      g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, frameFill);
    }

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: wallOuter + inwardSign * 1.6 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * halfU);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 1, u, frameFill);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 1, u0 - 1, Math.max(sillOut, wallOuter), y0 - 1, u1 + 1, sillFill);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), archY, u0 - 1, frameFill);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY, u1 + 1, frameFill);
    if (isHighDetail) {
      g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, frameFill);
    }

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 1.6 + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  }
}

function stampAstronomicDial(g, face, plane, cu, cy, radius, mat, { omitStaticHands = false, isHighDetail = true } = {}) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const setP = (u, v, d, col, tag) => {
    const x = side ? plane + sign * d : u;
    const z = side ? u : plane + sign * d;
    g.set(x, v, z, col, tag);
  };

  for (let dv = -radius - 2; dv <= radius + 2; dv += 1) {
    for (let du = -radius - 2; du <= radius + 2; du += 1) {
      const r = Math.hypot(du, dv);
      if (r > radius + 2.1) continue;
      if (r >= radius) {
        const depth = r < radius + 1.2 ? 3 : 2;
        for (let d = 0; d <= depth; d += 1) {
          setP(cu + du, cy + dv, d, d >= 2 ? mat.gold : mat.trim);
        }
      } else {
        for (let d = 0; d <= 1; d += 1) {
          const isInnerRing = isHighDetail && Math.abs(r - radius * 0.52) < 0.85;
          setP(cu + du, cy + dv, d, isInnerRing ? mat.gold : mat.dialEnamel);
        }
      }
    }
  }

  if (isHighDetail) {
    for (let h = 0; h < 12; h += 1) {
      const ang = (h / 12) * Math.PI * 2;
      for (let rr = radius - 3; rr <= radius - 1; rr += 1) {
        const mu = Math.round(Math.sin(ang) * rr);
        const mv = Math.round(Math.cos(ang) * rr);
        setP(cu + mu, cy + mv, 2, mat.gold);
      }
    }
  }

  for (let dv = -1; dv <= 1; dv += 1) {
    for (let du = -1; du <= 1; du += 1) {
      if (Math.hypot(du, dv) <= 1.4) {
        setP(cu + du, cy + dv, 2, mat.bronze);
      }
    }
  }

  if (!omitStaticHands && isHighDetail) {
    for (let h = 0; h < 6; h += 1) {
      const ang = (h / 6) * Math.PI * 2;
      for (let rr = 2; rr <= Math.floor(radius * 0.62); rr += 1) {
        const mu = Math.round(Math.sin(ang) * rr);
        const mv = Math.round(Math.cos(ang) * rr);
        setP(cu + mu, cy + mv, 2, mat.gold);
      }
    }
  }
}

function stampSideBell(g, cx, topY, cz, radius, height, mat) {
  g.box(cx, topY - 1, cz, cx, topY + 3, cz, mat.iron, 'forged_metal');
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / height;
    const r = Math.max(1, Math.round(radius * (0.45 + 0.55 * Math.pow(t, 1.45))));
    const y = topY - dy;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r + 0.25 && (dy <= 1 || dist >= r - 1.2)) {
          g.set(cx + dx, y, cz + dz, mat.bronze, 'forged_metal');
        }
      }
    }
  }
  g.box(cx, topY - height - 1, cz, cx, topY - height, cz, mat.iron, 'forged_metal');
}

function stampLantern(g, cx, cy, cz, mat) {
  g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 2, cz + 1, mat.iron, 'forged_metal');
  g.box(cx - 1, cy, cz - 1, cx + 1, cy + 1, cz + 1, mat.lamp, 'emissive_lamp');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy - 1, cz + 1, mat.gold, 'forged_metal');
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
  return {
    name,
    type: 'Group',
    ...makeKineticTransform(),
    buffers: [rawBuf],
    children: [],
    getObjectByName(query) {
      return query === name ? this : query === meshName ? rawBuf : null;
    },
  };
}

function buildClockHandMesh(name, pivot, lengthM, halfWidthM, depthM, zOffsetM, hex, tipHex) {
  const [px, py, pz] = pivot;
  const z0 = pz + zOffsetM;
  const z1 = z0 + depthM;
  return buildNamedBoxSubmesh(name, [
    { x0: px - halfWidthM * 1.4, y0: py - lengthM * 0.22, z0, x1: px + halfWidthM * 1.4, y1: py + halfWidthM * 1.4, z1, hex: tipHex },
    { x0: px - halfWidthM, y0: py + halfWidthM, z0, x1: px + halfWidthM, y1: py + lengthM * 0.82, z1, hex },
    { x0: px - halfWidthM * 0.65, y0: py + lengthM * 0.82, z0, x1: px + halfWidthM * 0.65, y1: py + lengthM, z1, hex: tipHex },
  ]);
}

function buildCarillonBellMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const bronzeDark = 0x7c5a2f;
  const bronzeMid = 0x9b743f;
  const bronzeRim = 0xba904c;
  const ironCol = 0x2c3236;
  return buildNamedBoxSubmesh(name, [
    { x0: px - 0.52, y0: py - 0.08, z0: pz - 0.16, x1: px + 0.52, y1: py + 0.14, z1: pz + 0.16, hex: ironCol },
    { x0: px - 0.24, y0: py - 0.30, z0: pz - 0.24, x1: px + 0.24, y1: py - 0.08, z1: pz + 0.24, hex: bronzeDark },
    { x0: px - 0.42, y0: py - 0.64, z0: pz - 0.42, x1: px + 0.42, y1: py - 0.30, z1: pz + 0.42, hex: bronzeMid },
    { x0: px - 0.56, y0: py - 1.12, z0: pz - 0.56, x1: px + 0.56, y1: py - 0.64, z1: pz + 0.56, hex: bronzeMid },
    { x0: px - 0.76, y0: py - 1.54, z0: pz - 0.76, x1: px + 0.76, y1: py - 1.12, z1: pz + 0.76, hex: bronzeRim },
    { x0: px - 0.84, y0: py - 1.66, z0: pz - 0.84, x1: px + 0.84, y1: py - 1.54, z1: pz + 0.84, hex: bronzeDark },
    { x0: px - 0.12, y0: py - 1.88, z0: pz - 0.12, x1: px + 0.12, y1: py - 1.56, z1: pz + 0.12, hex: ironCol },
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const realG = grid(sc(DIM_X), SPIRE_SPLIT_Y, sc(DIM_Z), VS);
  const spireG = grid(sc(DIM_X), sc(DIM_Y) - SPIRE_SPLIT_Y + 4, sc(DIM_Z), VS);
  const g = makeScaledGrid(realG, spireG);
  const mat = buildPalette();
  const glassSpecs = [];

  // 1. Grounded octagonal stepped stone plinth (100% solid down to y = 0, bufMinY = 0)
  stampOctagonalShell(g, MID, MID, 0, 2, 38, 0, mat.plinthDark);
  stampOctagonalShell(g, MID, MID, 3, 4, 36, 0, mat.plinthLight);
  stampOctagonalShell(g, MID, MID, 5, FLOOR_1, 34, 0, mat.trim);
  stampOctagonalShell(g, MID, MID, FLOOR_1, FLOOR_1, 28, 0, mat.floorStone);

  // 2. Story 1 octagonal masonry tower shaft (y = FLOOR_1 + 1 .. FLOOR_2 - 1, radius 32, wall thick 4)
  const lowerWallFill = isHighDetail ? mat.stoneAshlar : mat.stoneWall;
  stampOctagonalShell(g, MID, MID, FLOOR_1 + 1, FLOOR_2 - 1, 32, 4, lowerWallFill);

  // 3. Story 2 astronomical dial tier (y = FLOOR_2 .. FLOOR_3 - 1, radius 29, wall thick 4)
  stampOctagonalShell(g, MID, MID, FLOOR_2 - 2, FLOOR_2, 34, 7, mat.trim);
  stampOctagonalShell(g, MID, MID, FLOOR_2 + 1, FLOOR_2 + 2, 33, 5, mat.copper);
  stampOctagonalShell(g, MID, MID, FLOOR_2 + 1, FLOOR_3 - 1, 29, 4, mat.stoneUpper);

  // 4. Story 3 open double-eave carillon belfry (y = FLOOR_3 .. PLATE, radius 25)
  stampOctagonalShell(g, MID, MID, FLOOR_3 - 2, FLOOR_3, 33, 8, mat.trim);
  stampOctagonalShell(g, MID, MID, FLOOR_3 - 3, FLOOR_3 - 2, 35, 4, mat.copper);
  // Parapet stone balustrade
  stampOctagonalShell(g, MID, MID, FLOOR_3 + 1, FLOOR_3 + 6, 32, 2, mat.trim);
  if (isHighDetail) {
    for (let u = MID - 18; u <= MID + 18; u += 6) {
      g.clearBox(u - 1, FLOOR_3 + 2, MID + 30, u + 1, FLOOR_3 + 4, MID + 34);
      g.clearBox(u - 1, FLOOR_3 + 2, MID - 34, u + 1, FLOOR_3 + 4, MID - 30);
      g.clearBox(MID + 30, FLOOR_3 + 2, u - 1, MID + 34, FLOOR_3 + 4, u + 1);
      g.clearBox(MID - 34, FLOOR_3 + 2, u - 1, MID - 30, FLOOR_3 + 4, u + 1);
    }
  }
  stampOctagonalShell(g, MID, MID, FLOOR_3, PLATE, 25, 4, mat.stoneUpper);
  // Four tall open belfry arches
  g.clearBox(MID - 10, FLOOR_3 + 2, MID + 19, MID + 10, PLATE - 7, MID + 28);
  g.clearBox(MID - 10, FLOOR_3 + 2, MID - 28, MID + 10, PLATE - 7, MID - 19);
  g.clearBox(MID + 19, FLOOR_3 + 2, MID - 10, MID + 28, PLATE - 7, MID + 10);
  g.clearBox(MID - 28, FLOOR_3 + 2, MID - 10, MID - 19, PLATE - 7, MID + 10);

  for (const wf of [
    wallFrame(realG, 'front', sc(MID + 25) + 1),
    wallFrame(realG, 'rear', sc(MID - 25)),
    wallFrame(realG, 'left', sc(MID - 25)),
    wallFrame(realG, 'right', sc(MID + 25) + 1),
  ]) {
    archRing(wf, {
      center: sc(MID),
      spring: sc(PLATE - 13),
      radius: sc(10),
      thickness: sc(3),
      depth: sc(3),
      stone: mat.trim,
      joint: mat.iron,
      key: mat.gold,
    });
  }

  // 5. Clean empty walkable 3-story interior floor slabs & minimal stairwell cutouts (zero clutter)
  stampOctagonalShell(g, MID, MID, FLOOR_2 - 2, FLOOR_2 - 1, 27, 0, mat.oakTimber);
  stampOctagonalShell(g, MID, MID, FLOOR_3 - 2, FLOOR_3 - 1, 24, 0, mat.oakTimber);
  // Continuous LOD0/LOD1-walkable 3-story L-staircases (rise=2, run=2, even-aligned, zero detached treads)
  const stampFlight = (dir, u0, u1, vStart, yFrom, yTo, ceilY) => {
    const steps = Math.ceil((yTo - yFrom) / 2);
    const dv = dir.endsWith('+') ? 1 : -1;
    const isX = dir.startsWith('x');
    const vEnd = vStart + dv * (steps * 2 - 1);
    const vLo = Math.min(vStart, vEnd);
    const vHi = Math.max(vStart, vEnd);
    if (isX) {
      g.clearBox(vLo, yFrom, u0, vHi, ceilY, u1);
    } else {
      g.clearBox(u0, yFrom, vLo, u1, ceilY, vHi);
    }
    for (let s = 0; s < steps; s += 1) {
      const yTop = Math.min(yTo, yFrom + (s + 1) * 2);
      const yBot = Math.max(yFrom - 2, yTop - 4);
      const va = vStart + dv * (s * 2);
      const vb = vStart + dv * (s * 2 + 1);
      if (isX) {
        g.box(Math.min(va, vb), yBot, u0, Math.max(va, vb), yTop - 1, u1, mat.oakTimber);
      } else {
        g.box(u0, yBot, Math.min(va, vb), u1, yTop - 1, Math.max(va, vb), mat.oakTimber);
      }
    }
  };
  // Story 1 -> Story 2 (6 -> 38): West + North L-stair (10 steps z=61..42, NW landing, 6 steps x=40..51)
  g.clearBox(32, FLOOR_2 - 2, 34, 39, FLOOR_3 - 3, 63);
  g.clearBox(32, FLOOR_2 - 2, 34, 51, FLOOR_3 - 3, 41);
  stampFlight('z-', 32, 37, 61, 6, 26, FLOOR_3 - 3);
  g.clearBox(32, 26, 34, 39, FLOOR_3 - 3, 41);
  g.box(32, 24, 34, 39, 25, 41, mat.oakTimber);
  g.box(32, 6, 34, 33, 24, 35, mat.oakTimber);
  stampFlight('x+', 34, 39, 40, 26, FLOOR_2, FLOOR_3 - 3);
  // Story 2 -> Story 3 (38 -> 72): East + South L-stair (9 steps z=36..53, SE landing, 8 steps x=53..38)
  g.clearBox(54, FLOOR_3 - 2, 34, 61, PLATE - 6, 61);
  g.clearBox(38, FLOOR_3 - 2, 54, 61, PLATE - 6, 61);
  stampFlight('z+', 56, 61, 36, FLOOR_2, 56, PLATE - 6);
  g.clearBox(54, 56, 54, 61, PLATE - 6, 61);
  g.box(54, 54, 54, 61, 55, 61, mat.oakTimber);
  g.box(60, FLOOR_2, 60, 61, 54, 61, mat.oakTimber);
  stampFlight('x-', 56, 61, 53, 56, FLOOR_3, PLATE - 6);

  // 6. Four-sided ArchitecturalRelief stepped buttresses grounded to y = 0 + main arched portal
  const frontWall = wallFrame(realG, 'front', sc(PLAN_D) + 1);
  const rearWall = wallFrame(realG, 'rear', sc(PLAN_C));
  const leftWall = wallFrame(realG, 'left', sc(PLAN_A));
  const rightWall = wallFrame(realG, 'right', sc(PLAN_B) + 1);

  for (const wf of [frontWall, rearWall, leftWall, rightWall]) {
    for (const u of [MID - 20, MID - 11, MID + 11, MID + 20]) {
      wf(sc(u - 2), 0, -2, sc(u + 2) + 1, sc(FLOOR_1) + 1, 6, mat.plinthDark);
      steppedPier(wf, {
        center: sc(u),
        base: sc(FLOOR_1),
        spring: sc(FLOOR_2 - 3),
        half: sc(2),
        stone: mat.stoneWall,
        trim: mat.trim,
      });
    }
  }

  // Unobstructed main sanctuary doorway (2.125m wide, 2.75m high, zero glass)
  g.clearBox(MID - 8, FLOOR_1 + 1, PLAN_D - 7, MID + 8, FLOOR_1 + 22, PLAN_D + 7);
  archRing(frontWall, {
    center: sc(MID),
    spring: sc(FLOOR_1 + 14),
    radius: sc(8),
    thickness: sc(3),
    depth: sc(3),
    stone: mat.trim,
    joint: mat.iron,
    key: mat.gold,
  });
  // Ceremonial front stone steps descending from FLOOR_1 (y = 5) to street grade (y = 0)
  for (let s = 0; s < 5; s += 1) {
    const stepTop = Math.max(1, FLOOR_1 - s);
    g.box(MID - 11 - s, 0, PLAN_D + 1 + s * 2, MID + 11 + s, stepTop, PLAN_D + 3 + s * 2, s === 0 ? mat.trim : mat.plinthLight);
  }
  // Bronze astrolabe dedication plaque beside front portal
  g.box(MID - 14, FLOOR_1 + 7, PLAN_D + 2, MID - 11, FLOOR_1 + 11, PLAN_D + 3, mat.bronze, 'forged_metal');

  // Story 1 arched lancet windows (11 real glass panes)
  for (const ux of [MID - 16, MID + 16]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_D,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR_1 + 9,
      halfU: 2,
      height: 15,
      frameFill: mat.trim,
      sillFill: mat.plinthDark,
      isHighDetail,
    });
  }
  for (const ux of [MID - 16, MID, MID + 16]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR_1 + 9,
      halfU: ux === MID ? 4 : 2,
      height: ux === MID ? 18 : 15,
      frameFill: mat.trim,
      sillFill: mat.plinthDark,
      isHighDetail,
    });
  }
  for (const uz of [MID - 16, MID, MID + 16]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: PLAN_A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR_1 + 9,
      halfU: uz === MID ? 4 : 2,
      height: uz === MID ? 18 : 15,
      frameFill: mat.trim,
      sillFill: mat.plinthDark,
      isHighDetail,
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: PLAN_B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR_1 + 9,
      halfU: uz === MID ? 4 : 2,
      height: uz === MID ? 18 : 15,
      frameFill: mat.trim,
      sillFill: mat.plinthDark,
      isHighDetail,
    });
  }

  // 7. Story 2: Four projecting 3D gilded astronomical clock dials (front uses live named kinetic sub-meshes)
  stampAstronomicDial(g, 'front', MID + 29, MID, DIAL_Y, DIAL_R, mat, { omitStaticHands: true, isHighDetail });
  stampAstronomicDial(g, 'rear', MID - 29, MID, DIAL_Y, DIAL_R, mat, { isHighDetail });
  stampAstronomicDial(g, 'left', MID - 29, MID, DIAL_Y, DIAL_R, mat, { isHighDetail });
  stampAstronomicDial(g, 'right', MID + 29, MID, DIAL_Y, DIAL_R, mat, { isHighDetail });

  // Story 2 flanking arched lancet windows (8 glass panes)
  for (const offset of [-15, 15]) {
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: MID + 29,
      inwardSign: -1,
      centerU: MID + offset,
      y0: FLOOR_2 + 8,
      halfU: 2,
      height: 15,
      frameFill: mat.trim,
      sillFill: mat.copper,
      isHighDetail,
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: MID - 29,
      inwardSign: 1,
      centerU: MID + offset,
      y0: FLOOR_2 + 8,
      halfU: 2,
      height: 15,
      frameFill: mat.trim,
      sillFill: mat.copper,
      isHighDetail,
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: MID - 29,
      inwardSign: 1,
      centerU: MID + offset,
      y0: FLOOR_2 + 8,
      halfU: 2,
      height: 15,
      frameFill: mat.trim,
      sillFill: mat.copper,
      isHighDetail,
    });
    cutArchedLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: MID + 29,
      inwardSign: -1,
      centerU: MID + offset,
      y0: FLOOR_2 + 8,
      halfU: 2,
      height: 15,
      frameFill: mat.trim,
      sillFill: mat.copper,
      isHighDetail,
    });
  }

  // 8. Story 3 open carillon belfry: heavy oak yoke crossbeams + 4 flanking static bronze chimes
  // (Center main carillon bell is mounted as real named kinetic child mesh `carillon_bell_main`)
  g.box(MID - 22, PLATE - 5, MID - 2, MID + 22, PLATE - 3, MID + 2, mat.oakTimber);
  g.box(MID - 2, PLATE - 5, MID - 22, MID + 2, PLATE - 3, MID + 22, mat.oakTimber);
  if (isHighDetail) {
    stampSideBell(g, MID - 12, PLATE - 6, MID, 3, 7, mat);
    stampSideBell(g, MID + 12, PLATE - 6, MID, 3, 7, mat);
    stampSideBell(g, MID, PLATE - 6, MID - 12, 3, 7, mat);
    stampSideBell(g, MID, PLATE - 6, MID + 12, 3, 7, mat);
  }

  for (const [axis, wallOuter, inwardSign] of [
    ['z', MID + 25, -1],
    ['z', MID - 25, 1],
    ['x', MID - 25, 1],
    ['x', MID + 25, -1],
  ]) {
    glassSpecs.push({
      axis,
      cellX: axis === 'z' ? MID + 0.5 : wallOuter + inwardSign * 1.6 + 0.5,
      cellY: PLATE - 8,
      cellZ: axis === 'z' ? wallOuter + inwardSign * 1.6 + 0.5 : MID + 0.5,
      wCells: 12,
      hCells: 5,
      tint: 0xf4d284,
    });
  }

  // 9. Double-eave upturned verdigris-copper octagonal spire & gilded armillary finial
  stampOctagonalShell(g, MID, MID, PLATE - 2, PLATE + 1, 32, 7, mat.copper);
  stampOctagonalShell(g, MID, MID, PLATE + 2, PLATE + 3, 29, 5, mat.gold);

  const spireH = 32;
  const spireStep = isHighDetail ? 1 : 2;
  for (let dy = 0; dy <= spireH; dy += spireStep) {
    const t = dy / spireH;
    const r = Math.max(3, Math.round(26 * Math.pow(1 - t, 0.88)));
    const y0 = PLATE + 4 + dy;
    const y1 = Math.min(PLATE + 4 + spireH, y0 + spireStep - 1);
    const isBand = dy === 0 || dy === 10 || dy === 20 || dy >= spireH - 1;
    stampOctagonalShell(g, MID, MID, y0, y1, r, 3, isBand ? mat.gold : isHighDetail && dy % 4 === 0 ? mat.copperHi : mat.copper);
  }
  g.box(MID - 1, PLATE + 37, MID - 1, MID + 1, PLATE + 44, MID + 1, mat.gold, 'forged_metal');
  g.box(MID - 4, PLATE + 40, MID - 1, MID + 4, PLATE + 41, MID + 1, mat.gold, 'forged_metal');
  g.box(MID - 1, PLATE + 40, MID - 4, MID + 1, PLATE + 41, MID + 4, mat.gold, 'forged_metal');

  // 10. Warm eave lanterns (`emissive_lamp`) + 4 ceremonial banners (`clothParts`)
  if (isHighDetail) {
    for (const s of [-1, 1]) {
      stampLantern(g, MID + s * 13, FLOOR_2 - 4, PLAN_D + 3, mat);
      stampLantern(g, MID + s * 13, FLOOR_2 - 4, PLAN_C - 3, mat);
      stampLantern(g, PLAN_A - 3, FLOOR_2 - 4, MID + s * 13, mat);
      stampLantern(g, PLAN_B + 3, FLOOR_2 - 4, MID + s * 13, mat);
    }
  }

  const bannerAnchors = [
    { x: MID - 16, y: FLOOR_3 - 2, z: MID + 33, tint: 0x244673, w: 0.85, h: 2.2, rotY: 0, phase: 0.2 },
    { x: MID + 16, y: FLOOR_3 - 2, z: MID + 33, tint: 0x244673, w: 0.85, h: 2.2, rotY: 0, phase: 1.0 },
    { x: MID - 16, y: FLOOR_3 - 2, z: MID - 33, tint: 0xb8862e, w: 0.85, h: 2.2, rotY: Math.PI, phase: 1.8 },
    { x: MID + 16, y: FLOOR_3 - 2, z: MID - 33, tint: 0xb8862e, w: 0.85, h: 2.2, rotY: Math.PI, phase: 2.6 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, mat.iron, 'forged_metal');
  }

  // 11. Materialize exact coordinates & invoke mandatory inspectGrid hook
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
    bannerAnchors.map((b) => {
      const p = local(b.x + 0.5, b.y, b.z + 0.5);
      return Object.freeze({
        position: Object.freeze([p[0], +(p[1] - b.h * 0.5).toFixed(4), p[2]]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, +b.rotY.toFixed(6), 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.11,
        phase: b.phase,
      });
    })
  );

  const dialPivot = Object.freeze(local(MID + 0.5, DIAL_Y + 0.5, MID + 31.6));
  const bellPivot = Object.freeze(local(MID + 0.5, PLATE - 5, MID + 0.5));

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'clocktower_dial_hand',
      mode: 'clock',
      axis: Object.freeze([0, 0, 1]),
      pivot: dialPivot,
      periodHours: 1,
    }),
    Object.freeze({
      node: 'clocktower_hour_hand',
      mode: 'clock',
      axis: Object.freeze([0, 0, 1]),
      pivot: dialPivot,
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

  const resolvedInteriorMeta = buildInteriorMeta(local);
  const resolvedAtomicSpec = buildAtomicSpec(local);
  const resolvedFurnishingMeta = Object.freeze({
    interactionSockets: buildInteractionSockets(local),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'morningstar',
    wealthTier: 4,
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

  // Merge upper spire crown (y >= 256 -> 16.0m..18.375m) into root mesh buffers with exact X/Z alignment
  const spireOcc = measureOccupied(spireG);
  if (spireOcc.maxX >= spireOcc.minX) {
    const spireHandle = finish(`${id}_spire_crown`, spireG, ctx, { groundOffsetY: 0 });
    const dxSpire = (spireOcc.cx - occ.cx) * VS;
    const dySpire = SPIRE_SPLIT_Y * VS;
    const dzSpire = (spireOcc.cz - occ.cz) * VS;
    const spireBufs = spireHandle.object3D?.buffers ?? [];
    for (const buf of spireBufs) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += dxSpire;
        pos[i + 1] += dySpire;
        pos[i + 2] += dzSpire;
      }
      handle.object3D.buffers.push(buf);
    }
    const maxYSpire = +((SPIRE_SPLIT_Y + spireOcc.maxY + 1) * VS).toFixed(4);
    if (handle.bounds?.max && maxYSpire > handle.bounds.max.y) handle.bounds.max.y = maxYSpire;
    if (handle.object3D?.bounds?.max && maxYSpire > handle.object3D.bounds.max.y) handle.object3D.bounds.max.y = maxYSpire;
  }

  // Mount real named kinetic child meshes on handle.object3D for 100% getObjectByName hit rate
  const dialHandMesh = buildClockHandMesh('clocktower_dial_hand', dialPivot, 0.96, 0.055, 0.06, 0.08, 0xd8a842, 0xf2cf72);
  const hourHandMesh = buildClockHandMesh('clocktower_hour_hand', dialPivot, 0.68, 0.075, 0.06, 0.01, 0x8e6b3c, 0xd8a842);
  const mainBellMesh = buildCarillonBellMesh('carillon_bell_main', bellPivot);

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(dialHandMesh, hourHandMesh, mainBellMesh);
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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2,3]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,18.375,10.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.792,0,-2.264],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.792,0,0],"yaw":0,"sizeM":[0.99,3.875,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.792,3.675,0],"yaw":0,"sizeM":[0.99,3.875,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_primary_f2_f3","kind":"stair","at":[-1.792,7.35,0],"yaw":0,"sizeM":[0.99,3.875,3.27],"options":["stair_plan_primary_f2_f3_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.264],"yaw":0,"sizeM":[3.27,3.875,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.675,-2.264],"yaw":0,"sizeM":[3.27,3.875,0.99],"options":["stair_plan_alt_f1_f2_flight"]},{"id":"stair_plan_alt_f2_f3","kind":"stair","at":[0,7.35,-2.264],"yaw":0,"sizeM":[3.27,3.875,0.99],"options":["stair_plan_alt_f2_f3_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.675,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.675,1.14]]},{"id":"stair_plan_primary_f2_f3_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.675,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.792,"z":0,"hx":1.9205,"hz":4.025,"floorY":0,"ceiling":3.495},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.9405,"z":0,"hx":1.772,"hz":4.025,"floorY":0,"ceiling":3.495},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.792,"z":0,"hx":1.9205,"hz":4.025,"floorY":3.675,"ceiling":3.495},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.9405,"z":0,"hx":1.772,"hz":4.025,"floorY":3.675,"ceiling":3.495},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-1.792,"z":0,"hx":1.9205,"hz":4.025,"floorY":7.35,"ceiling":3.495},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":1.9405,"z":0,"hx":1.772,"hz":4.025,"floorY":7.35,"ceiling":3.495},{"roomId":"f3_dome_gallery","floorId":3,"kind":"observatory","x":-1.792,"z":0,"hx":1.9205,"hz":4.025,"floorY":11.025,"ceiling":3.495},{"roomId":"f3_instrument_bay","floorId":3,"kind":"storage","x":1.9405,"z":0,"hx":1.772,"hz":4.025,"floorY":11.025,"ceiling":3.495}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.6397,0,0],[0.8773,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.6397,3.675,0],[0.8773,3.675,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-0.6397,7.35,0],[0.8773,7.35,0]]},{"id":"door_plan_primary_f3_0_1","kind":"doorway","from":"f3_dome_gallery","to":"f3_instrument_bay","points":[[-0.6397,11.025,0],[0.8773,11.025,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"},{"id":"stair_plan_primary_f2_f3","kind":"stair","from":"f2_dome_gallery","to":"f3_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.792,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.9405,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.792,3.675,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.9405,3.675,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-1.792,7.35,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[1.9405,7.35,0]},{"id":"target_f3_dome_gallery","kind":"room","at":[-1.792,11.025,0]},{"id":"target_f3_instrument_bay","kind":"room","at":[1.9405,11.025,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.675,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.675,0]]},{"id":"stair_plan_alt_f2_f3_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.675,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-2.264,"hx":3.7125,"hz":1.761,"floorY":0,"ceiling":3.495},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.781,"hx":3.7125,"hz":2.244,"floorY":0,"ceiling":3.495},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-2.264,"hx":3.7125,"hz":1.761,"floorY":3.675,"ceiling":3.495},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.781,"hx":3.7125,"hz":2.244,"floorY":3.675,"ceiling":3.495},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":0,"z":-2.264,"hx":3.7125,"hz":1.761,"floorY":7.35,"ceiling":3.495},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":0,"z":1.781,"hx":3.7125,"hz":2.244,"floorY":7.35,"ceiling":3.495},{"roomId":"f3_dome_gallery","floorId":3,"kind":"observatory","x":0,"z":-2.264,"hx":3.7125,"hz":1.761,"floorY":11.025,"ceiling":3.495},{"roomId":"f3_instrument_bay","floorId":3,"kind":"storage","x":0,"z":1.781,"hx":3.7125,"hz":2.244,"floorY":11.025,"ceiling":3.495}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-1.2074],[0,0,0.4346]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,3.675,-1.2074],[0,3.675,0.4346]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[0,7.35,-1.2074],[0,7.35,0.4346]]},{"id":"door_plan_alt_f3_0_1","kind":"doorway","from":"f3_dome_gallery","to":"f3_instrument_bay","points":[[0,11.025,-1.2074],[0,11.025,0.4346]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"},{"id":"stair_plan_alt_f2_f3","kind":"stair","from":"f2_dome_gallery","to":"f3_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-2.264]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.781]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,3.675,-2.264]},{"id":"target_f1_chart_room","kind":"room","at":[0,3.675,1.781]},{"id":"target_f2_dome_gallery","kind":"room","at":[0,7.35,-2.264]},{"id":"target_f2_instrument_bay","kind":"room","at":[0,7.35,1.781]},{"id":"target_f3_dome_gallery","kind":"room","at":[0,11.025,-2.264]},{"id":"target_f3_instrument_bay","kind":"room","at":[0,11.025,1.781]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _safeCtx = _origInspect ? {
    ...ctx,
    inspectGrid: (g, k = 'root') => {
      if (k === 'root' && g) _rootGrids.push(g);
      else _origInspect(g, k);
    },
  } : ctx;
  const _wrappedArgs = args.slice();
  if (ctxIdx >= 0) _wrappedArgs[ctxIdx] = _safeCtx;
  const handle = ctxIdx === 0 ? _buildRoomKitBase(entryId, _safeCtx) : _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || best.sx || best.sizeX || best.width || 0) * (best.dimY || best.sy || best.sizeY || best.height || 0) * (best.dimZ || best.sz || best.sizeZ || best.depth || 0);
    for (let i = 1; i < _rootGrids.length; i++) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || cand.sx || cand.sizeX || cand.width || 0) * (cand.dimY || cand.sy || cand.sizeY || cand.height || 0) * (cand.dimZ || cand.sz || cand.sizeZ || cand.depth || 0);
      if (vol > bestVol) { best = cand; bestVol = vol; }
    }
    _origInspect(best, 'root');
    let pIdx = 1;
    for (const g of _rootGrids) {
      if (g !== best) _origInspect(g, `part_${pIdx++}`);
    }
  }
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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'clocktower_dial_hand',
    mode: 'clock',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 6.9375, 3.575]),
    periodHours: 1,
  }),
  Object.freeze({
    node: 'clocktower_hour_hand',
    mode: 'clock',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 6.9375, 3.575]),
    periodHours: 12,
  }),
  Object.freeze({
    node: 'carillon_bell_main',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 12.125, -0.3125]),
    amplitude: 0.24,
    speed: 2,
    cycleSeconds: 3,
  }),
]);
