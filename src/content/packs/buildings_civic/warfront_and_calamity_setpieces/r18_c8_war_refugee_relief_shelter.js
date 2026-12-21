/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/r18_c8_war_refugee_relief_shelter.js
 * Phase 2 Part B (Wave P2R06 Seat 4) Reworked Warfront Civic Setpiece Module (Track B 0.0625m):
 * `c8_war_refugee_relief_shelter` - 战地难民赈济庇护棚
 * (Warfront Refugee Relief Shelter).
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - stone / ashlar: moisture-proof stone-brick dwarf plinth & stepped entrance relief piers
 *  - timber: reinforced A-frame trusses, board-and-batten siding, entrance frame, vent shutter & roof ridge purlin
 *  - fabric / silk: oiled-canvas upper walls, gable canopy, ridge vent cap & relief banners
 *  - metal / brass / emissive_lamp: forged-iron lantern brackets, brass beacon bezel & warm shelter lanterns (dry shell, zero static water voxels)
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_war_refugee_relief_shelter';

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


const VS = 0.0625; // 62.5mm Track B voxel scale (S = 1.28 from 0.08m)
const S = 0.08 / VS; // 1.28
const sc = (n) => Math.round(n * S);

const GRID_W = sc(160); // 205 -> 12.81m width
const GRID_H = sc(92); // 118 -> 7.38m height
const GRID_D = sc(104); // 133 -> 8.31m depth

const GRADE = 0; // Flush ground seating at Y = 0
const PLATE = sc(48); // 61 -> 3.8125m

const A = sc(16); // 20
const B = sc(144); // 184
const C = sc(18); // 23
const D = sc(84); // 108
const MID = Math.floor((A + B) / 2); // 102
const MID_Z = Math.floor((C + D) / 2); // 65

const DOOR_W_CELLS = sc(26); // 33 -> 2.0625m clear width
const DOOR_H_CELLS = sc(32); // 41 -> 2.5625m clear height

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - sc(6)) * VS).toFixed(4),
    +((D - C - sc(6)) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'refugee_relief_long_hall',
      name: '灾后难民安置与赈济长厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'relief_shelter_hall',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'refugee_relief_shelter',
  name: '战地难民赈济庇护棚',
  nameEn: 'Warfront Refugee Relief Shelter',
  lore: '战地后方的应急难民赈济庇护长棚，石砖防潮矮基座承托加固原木人字桁架与防雨油帆布顶篷，入口悬圣灯赈济号灯臂与侧向通气百叶窗，内部为纯空净空长厅。',
  category: 'building',
  domain: 'buildings_civic_warfront_and_calamity_setpieces',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'warfront',
    'relief_shelter',
    'refugee_camp',
    'timber_canvas',
    'p2r06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'shelter_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(22)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(8)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(26)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_lantern_arm',
      role: 'relief_lantern_signal_arm',
      part: 'relief_shelter_lantern_arm',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(20)), y: 0, z: toLocalZ(D + sc(16)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(20)), y: 0, z: toLocalZ(D + sc(10)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(20)), y: 0, z: toLocalZ(D + sc(20)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_vent_shutter',
      role: 'lateral_vent_shutter_control',
      part: 'relief_shelter_vent_shutter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(24)), y: 0, z: toLocalZ(D + sc(12)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(24)), y: 0, z: toLocalZ(D + sc(6)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(24)), y: 0, z: toLocalZ(D + sc(16)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_relief_hall',
      role: 'relief_shelter_interior',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(18)), y: 0, z: toLocalZ(MID_Z + sc(8)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(18)), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(18)), y: 0, z: toLocalZ(MID_Z + sc(12)) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_lantern_arm',
      kind: 'control',
      node: 'relief_shelter_lantern_arm',
      socket: 'sock_lantern_arm',
      at: Object.freeze([toLocalX(MID - sc(20)), toLocalY(sc(34)), toLocalZ(D + sc(10))]),
    }),
    Object.freeze({
      id: 'control_vent_shutter',
      kind: 'control',
      node: 'relief_shelter_vent_shutter',
      socket: 'sock_vent_shutter',
      at: Object.freeze([toLocalX(B - sc(24)), toLocalY(sc(32)), toLocalZ(D + sc(2))]),
    }),
    Object.freeze({
      id: 'door_shelter_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(16)), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_relief_hall',
      kind: 'station',
      domain: 'relief_shelter',
      socket: 'sock_relief_hall',
      at: Object.freeze([toLocalX(MID + sc(18)), toLocalY(sc(2)), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_relief_notice_board',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID + sc(20)), toLocalY(sc(22)), toLocalZ(D + sc(4))]),
    }),
  ]),
});

function makeShelterWindowGlow(y0, h) {
  const hi = 0xffcf70;
  const mid = 0xf2b050;
  const lo = 0xdc9238;
  return (_x, y, _z) => {
    const t = (y - y0) / Math.max(1, h - 1);
    if (t < 0.38) return hi;
    if (t < 0.72) return mid;
    return lo;
  };
}

function addShelterLantern(g, cx, cy, cz, ironCol, glowCol) {
  g.box(cx - 1, cy + sc(2), cz - 1, cx + 1, cy + sc(3), cz + 1, ironCol);
  g.box(cx, cy + sc(4), cz, cx, cy + sc(5), cz, ironCol);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, glowCol, 'emissive_lamp');
  g.box(cx - 1, cy - sc(2), cz - 1, cx + 1, cy - sc(2), cz + 1, ironCol);
}

function getOccupiedCenterXZ(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * _strideZ;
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
    midX: maxX >= minX ? (minX + maxX + 1) * 0.5 : dimX * 0.5,
    midZ: maxZ >= minZ ? (minZ + maxZ + 1) * 0.5 : dimZ * 0.5,
  };
}

function carveShelterWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, wallDir, glowCol) {
  const zIn = Math.min(zWall, zWall - wallDir * sc(3));
  const zOut = Math.max(zWall, zWall - wallDir * sc(3));
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + sc(2));
  if (glowCol) {
    const zGlow = zWall - wallDir * sc(2);
    g.box(cx - wHalf, y0, zGlow, cx + wHalf, y0 + h - 1, zGlow, glowCol, 'emissive_lamp');
  }
  g.box(cx - wHalf - sc(2), y0 - sc(2), zWall, cx + wHalf + sc(3), y0, zWall + wallDir * sc(2), frameCol);
  g.box(cx - wHalf - sc(2), y0 + h, zWall, cx + wHalf + sc(3), y0 + h + sc(2), zWall + wallDir * sc(2), frameCol);
  g.box(cx - wHalf - sc(2), y0, zWall, cx - wHalf, y0 + h, zWall + wallDir * sc(2), frameCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + sc(3), y0 + h, zWall + wallDir * sc(2), frameCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
}

function carveShelterWindowX(g, xWall, y0, cz, wHalf, h, frameCol, wallDir, glowCol) {
  const xIn = Math.min(xWall, xWall - wallDir * sc(3));
  const xOut = Math.max(xWall, xWall - wallDir * sc(3));
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + sc(2), y0 + h, cz + wHalf + 1);
  if (glowCol) {
    const xGlow = xWall - wallDir * sc(2);
    g.box(xGlow, y0, cz - wHalf, xGlow, y0 + h - 1, cz + wHalf, glowCol, 'emissive_lamp');
  }
  g.box(xWall, y0 - sc(2), cz - wHalf - sc(2), xWall + wallDir * sc(2), y0, cz + wHalf + sc(3), frameCol);
  g.box(xWall, y0 + h, cz - wHalf - sc(2), xWall + wallDir * sc(2), y0 + h + sc(2), cz + wHalf + sc(3), frameCol);
  g.box(xWall, y0, cz - wHalf - sc(2), xWall + wallDir * sc(2), y0 + h, cz - wHalf, frameCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * sc(2), y0 + h, cz + wHalf + sc(3), frameCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, frameCol);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette (1-voxel paint() sampling at 0.0625m)
  const stoneBase = paint('ashlar', 0x5c6066); // semantic: stone
  const stoneTrim = paint('ashlar', 0x767b82); // semantic: ashlar
  const timberDark = paint('timber', 0x47311e); // semantic: timber
  const timberMain = paint('timber', 0x7a5736); // semantic: timber
  const timberLight = paint('timber', 0x99744d); // semantic: timber
  const canvasMain = paint('silk', 0xc9be9f); // semantic: fabric
  const canvasShade = paint('silk', 0xafa382); // semantic: fabric
  const reliefCrimson = paint('silk', 0x8e2c26); // semantic: fabric
  const reliefIvory = paint('plaster', 0xe6dfd0); // semantic: plaster
  const ironDark = paint('metal', 0x262b32); // semantic: forged_metal
  const brassGold = paint('metal', 0xd6a543); // semantic: brass
  const lampGlow = 0xffd875; // semantic: emissive_lamp
  const lanternCoreWarm = 0xffe594; // semantic: emissive_lamp
  const winGlow = makeShelterWindowGlow(sc(27), sc(13));

  // =========================================================================
  // 1. MOISTURE-PROOF STONE-BRICK PLINTH & PURE EMPTY 1-STORY SHELL (Y = 0)
  // =========================================================================
  g.box(A - sc(2), 0, C - sc(2), B + sc(3), sc(10), D + sc(3), stoneBase);
  g.box(A, sc(10), C, B + 1, sc(26), D + 1, timberMain);
  g.box(A, sc(26), C, B + 1, PLATE + 1, D + 1, canvasMain);
  g.clearBox(A + sc(3), sc(2), C + sc(3), B - sc(2), PLATE - 1, D - sc(2));

  // =========================================================================
  // 2. FOUR-SIDED REINFORCED A-FRAME TIMBER TRUSSES & ARCHITECTURAL RELIEF
  // =========================================================================
  for (const bx of [A, A + sc(26), MID - sc(17), MID + sc(14), B - sc(29), B - sc(3)]) {
    for (const [zStart, zEnd] of [[D, D + sc(4)], [C - sc(3), C + 1]]) {
      g.box(bx, 0, zStart, bx + sc(4), sc(12), zEnd, stoneBase);
      g.box(bx, sc(12), zStart, bx + sc(4), PLATE + 1, zEnd, timberDark);
    }
  }
  for (const bz of [C, C + sc(22), D - sc(24), D - sc(3)]) {
    g.box(A - sc(3), 0, bz, A + 1, sc(12), bz + sc(4), stoneBase);
    g.box(A - sc(3), sc(12), bz, A + 1, PLATE + 1, bz + sc(4), timberDark);
    g.box(B, 0, bz, B + sc(4), sc(12), bz + sc(4), stoneBase);
    g.box(B, sc(12), bz, B + sc(4), PLATE + 1, bz + sc(4), timberDark);
  }
  for (const ty of [sc(25), PLATE - sc(2)]) {
    g.box(A - sc(2), ty, C - sc(2), B + sc(3), ty + sc(2), D + sc(3), timberDark);
    g.clearBox(A + sc(3), ty, C + sc(3), B - sc(2), ty + sc(2), D - sc(2));
  }

  // Front entrance timber reception canopy
  for (const px of [MID - sc(20), MID + sc(18)]) {
    g.box(px, 0, D + sc(8), px + sc(3), sc(8), D + sc(11), stoneBase);
    g.box(px, sc(8), D + sc(8), px + sc(3), sc(38), D + sc(11), timberDark);
  }
  g.box(MID - sc(22), sc(36), D + 1, MID + sc(23), sc(39), D + sc(13), timberDark);
  g.box(MID - sc(21), sc(39), D + 1, MID + sc(22), sc(41), D + sc(12), canvasShade);

  // ArchitecturalRelief: stepped masonry plinth piers & framed portal arch on South entrance
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 16
  const frontWall = wallFrame(g, 'front', D);
  steppedPier(frontWall, {
    center: MID - doorHalfW - 4,
    base: 0,
    spring: DOOR_H_CELLS,
    half: 3,
    stone: stoneBase,
    trim: stoneTrim,
  });
  steppedPier(frontWall, {
    center: MID + doorHalfW + 4,
    base: 0,
    spring: DOOR_H_CELLS,
    half: 3,
    stone: stoneBase,
    trim: stoneTrim,
  });
  archRing(frontWall, {
    center: MID,
    spring: DOOR_H_CELLS - 12,
    radius: doorHalfW,
    thickness: 4,
    depth: 3,
    stone: timberDark,
    joint: stoneTrim,
    key: brassGold,
  });

  // =========================================================================
  // 3. WIDE UNOBSTRUCTED ENTRANCE PORTAL (True Hollowed)
  // =========================================================================
  g.clearBox(MID - doorHalfW, 0, D - sc(4), MID + doorHalfW, DOOR_H_CELLS, D + sc(7));
  g.box(MID - doorHalfW - sc(3), 0, D, MID - doorHalfW, DOOR_H_CELLS + sc(2), D + sc(3), timberDark);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + sc(3), DOOR_H_CELLS + sc(2), D + sc(3), timberDark);
  g.box(MID - doorHalfW - sc(3), DOOR_H_CELLS, D, MID + doorHalfW + sc(3), DOOR_H_CELLS + sc(3), D + sc(3), timberDark);
  g.box(MID + sc(16), sc(16), D + 1, MID + sc(25), sc(28), D + sc(3), timberDark);
  g.box(MID + sc(17), sc(17), D + sc(2), MID + sc(24), sc(27), D + sc(4), reliefIvory);
  g.box(MID - sc(7), sc(41), D + sc(10), MID + sc(8), sc(49), D + sc(13), reliefCrimson);
  g.box(MID - sc(4), sc(43), D + sc(11), MID + sc(5), sc(47), D + sc(13), reliefIvory);
  g.box(MID - sc(3), sc(43), D + sc(12), MID + sc(4), sc(47), D + sc(13), brassGold);
  g.box(MID - sc(2), sc(44), D + sc(12), MID + sc(3), sc(46), D + sc(14), lampGlow, 'emissive_lamp');

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `relief_shelter_lantern_arm`
  // =========================================================================
  const LANTERN_KEY = 'relief_shelter_lantern_arm';
  const lX = MID - sc(20);
  const lY = sc(34);
  const lZ = D + sc(11);
  g.box(lX, lY - sc(2), lZ, lX + sc(2), lY + sc(3), lZ + sc(2), ironDark, LANTERN_KEY);
  g.box(lX, lY + 1, lZ + 1, lX + sc(2), lY + sc(3), lZ + sc(9), timberLight, LANTERN_KEY);
  g.box(lX, lY - 1, lZ + sc(2), lX + sc(2), lY + 1, lZ + sc(6), ironDark, LANTERN_KEY);
  g.box(lX, lY - sc(4), lZ + sc(7), lX + sc(2), lY + 1, lZ + sc(9), ironDark, LANTERN_KEY);
  g.box(lX - 1, lY - sc(9), lZ + sc(6), lX + sc(3), lY - sc(4), lZ + sc(10), lanternCoreWarm, LANTERN_KEY);
  g.box(lX, lY - sc(10), lZ + sc(7), lX + sc(2), lY - sc(9), lZ + sc(9), ironDark, LANTERN_KEY);

  g.box(MID + sc(18), sc(35), D + sc(11), MID + sc(20), sc(36), D + sc(15), ironDark);
  addShelterLantern(g, MID + sc(19), sc(29), D + sc(14), ironDark, lampGlow);
  addShelterLantern(g, MID - sc(16), sc(31), D + sc(6), ironDark, lampGlow);
  addShelterLantern(g, MID + sc(16), sc(31), D + sc(6), ironDark, lampGlow);
  addShelterLantern(g, MID - sc(12), PLATE - sc(10), MID_Z, ironDark, lampGlow);
  addShelterLantern(g, MID + sc(12), PLATE - sc(10), MID_Z, ironDark, lampGlow);

  // =========================================================================
  // 5. FOUR-SIDED VENTILATION WINDOWS, `glassPanes` & SUBMESH #2: `relief_shelter_vent_shutter`
  // =========================================================================
  const glassPanes = [];

  carveShelterWindowZ(g, A + sc(14), sc(27), D, sc(7), sc(13), timberDark, 1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + sc(14)), toLocalY(sc(33)), toLocalZ(D - 1)]),
    size: Object.freeze([+(sc(14) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xdccaa4,
    opacity: 0.30,
  }));

  const shutCx = B - sc(24);
  carveShelterWindowZ(g, shutCx, sc(27), D, sc(8), sc(13), timberDark, 1, winGlow);
  const SHUTTER_KEY = 'relief_shelter_vent_shutter';
  g.box(shutCx - sc(8), sc(38), D + 1, shutCx + sc(9), sc(40), D + sc(3), ironDark, SHUTTER_KEY);
  for (let sy = sc(28); sy <= sc(37); sy += sc(3)) {
    const zOut = D + sc(2) + Math.floor((sc(39) - sy) * 0.25);
    g.box(shutCx - sc(7), sy, zOut, shutCx + sc(8), sy + sc(2), zOut + sc(2), timberLight, SHUTTER_KEY);
  }
  g.box(shutCx - sc(8), sc(28), D + sc(2), shutCx - sc(6), sc(39), D + sc(4), timberDark, SHUTTER_KEY);
  g.box(shutCx + sc(7), sc(28), D + sc(2), shutCx + sc(9), sc(39), D + sc(4), timberDark, SHUTTER_KEY);

  for (const wx of [A + sc(20), MID, B - sc(20)]) {
    carveShelterWindowZ(g, wx, sc(27), C, sc(7), sc(13), timberDark, -1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(sc(33)), toLocalZ(C + 1)]),
      size: Object.freeze([+(sc(14) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xdccaa4,
      opacity: 0.30,
    }));
  }
  g.box(MID - 1, sc(45), C - sc(4), MID + 1, sc(46), C, ironDark);
  addShelterLantern(g, MID, sc(43), C - sc(3), ironDark, lampGlow);

  carveShelterWindowX(g, A, sc(27), MID_Z, sc(8), sc(13), timberDark, -1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + 1), toLocalY(sc(33)), toLocalZ(MID_Z)]),
    size: Object.freeze([+(sc(16) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xdccaa4,
    opacity: 0.30,
  }));
  carveShelterWindowX(g, B, sc(27), MID_Z, sc(8), sc(13), timberDark, 1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(B - 1), toLocalY(sc(33)), toLocalZ(MID_Z)]),
    size: Object.freeze([+(sc(16) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xdccaa4,
    opacity: 0.30,
  }));

  // =========================================================================
  // 6. OILED-CANVAS A-FRAME GABLE ROOF, RIDGE VENT & COMPLIANT `clothParts`
  // =========================================================================
  const roofH = sc(30);
  const roofPeakY = PLATE + roofH;
  const halfSpanZ = Math.floor((D - C) / 2);
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const zF = C - sc(5) + inset;
    const zB = D + sc(5) - inset;
    if (zF > zB) break;
    const col = dy % 5 === 0 ? canvasShade : canvasMain;
    g.box(A - sc(5), PLATE + dy, zF, B + sc(6), PLATE + dy + sc(2), zF + sc(3), col);
    g.box(A - sc(5), PLATE + dy, zB - sc(3), B + sc(6), PLATE + dy + sc(2), zB + 1, col);
    if (zF + sc(3) < zB - sc(3)) {
      g.box(A, PLATE + dy, zF + sc(3), A + sc(3), PLATE + dy + 1, zB - sc(3), canvasMain);
      g.box(B - sc(2), PLATE + dy, zF + sc(3), B + 1, PLATE + dy + 1, zB - sc(3), canvasMain);
    }
  }
  g.box(A - sc(6), roofPeakY, MID_Z - sc(2), B + sc(7), roofPeakY + sc(2), MID_Z + sc(3), timberDark);
  for (const vx of [A + sc(28), MID, B - sc(28)]) {
    g.box(vx - 1, roofPeakY + sc(2), MID_Z - sc(4), vx + sc(2), roofPeakY + sc(6), MID_Z + sc(5), timberDark);
  }
  g.box(A + sc(22), roofPeakY + sc(6), MID_Z - sc(6), B - sc(21), roofPeakY + sc(8), MID_Z + sc(7), canvasShade);
  g.box(A + sc(24), roofPeakY + sc(8), MID_Z - sc(3), B - sc(23), roofPeakY + sc(9), MID_Z + sc(4), reliefCrimson);

  const frontAwnCx = A + sc(14);
  g.box(frontAwnCx - sc(9), sc(45), D + 1, frontAwnCx + sc(9), sc(46), D + sc(2), timberDark);
  for (const sx of [frontAwnCx - sc(8), frontAwnCx + sc(8)]) {
    g.box(sx, sc(44), D + sc(2), sx, sc(45), D + sc(5), timberLight);
    g.box(sx, sc(43), D + sc(5), sx, sc(43), D + sc(8), timberLight);
    g.box(sx, sc(41), D + sc(2), sx, sc(42), D + sc(4), timberDark);
  }
  const rearAwnCx = B - sc(20);
  g.box(rearAwnCx - sc(9), sc(45), C - sc(2), rearAwnCx + sc(9), sc(46), C - 1, timberDark);
  for (const sx of [rearAwnCx - sc(8), rearAwnCx + sc(8)]) {
    g.box(sx, sc(44), C - sc(4), sx, sc(45), C - sc(2), timberLight);
    g.box(sx, sc(41), C - sc(4), sx, sc(42), C - sc(2), timberDark);
  }
  g.box(MID - sc(31), sc(38), D + sc(11), MID - sc(22), sc(38), D + sc(13), timberDark);
  g.box(MID + sc(22), sc(38), D + sc(11), MID + sc(31), sc(38), D + sc(13), timberDark);

  const { midX: occMidX, midZ: occMidZ } = getOccupiedCenterXZ(g);
  const mx = (vx) => +((vx - occMidX) * VS).toFixed(4);
  const mz = (vz) => +((vz - occMidZ) * VS).toFixed(4);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mx(MID - sc(26.5)), toLocalY(sc(29.0)), mz(D + sc(14.5))]),
      size: Object.freeze([0.72, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8e2c26,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mx(MID + sc(26.5)), toLocalY(sc(29.0)), mz(D + sc(14.5))]),
      size: Object.freeze([0.72, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8e2c26,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([mx(frontAwnCx + 0.5), toLocalY(sc(45.2)), mz(D + sc(8.6))]),
      size: Object.freeze([1.48, 0.72]),
      rotation: Object.freeze([-1.1, 0, 0]),
      tint: 0xc9be9f,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mx(rearAwnCx + 0.5), toLocalY(sc(45.2)), mz(C - sc(7.6))]),
      size: Object.freeze([1.48, 0.72]),
      rotation: Object.freeze([1.1, 0, 0]),
      tint: 0xc9be9f,
      pin: 'top',
      amplitude: 0.03,
      phase: 2.3,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: LANTERN_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(lX + 1), toLocalY(lY), toLocalZ(lZ + 1)]),
      amplitude: 0.65,
      speed: 0.45,
    }),
    Object.freeze({
      node: SHUTTER_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(shutCx), toLocalY(sc(39)), toLocalZ(D + sc(2))]),
      amplitude: 0.55,
      speed: 0.38,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.10,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === LANTERN_KEY || buf.materialKey === SHUTTER_KEY)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
          Object.assign(handle.object3D.children[i], makeKineticTransform());
        }
      }
    }
  }

  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children?.find((child) => child.name === name) ?? null;

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,7,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.55,"hz":2.95,"floorY":0,"ceiling":5.95}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    node: 'relief_shelter_lantern_arm',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.5938, 2.75, 3.5313]),
    amplitude: 0.65,
    speed: 0.45,
  }),
  Object.freeze({
    node: 'relief_shelter_vent_shutter',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([3.1563, 3.125, 2.7813]),
    amplitude: 0.55,
    speed: 0.38,
  }),
]);
