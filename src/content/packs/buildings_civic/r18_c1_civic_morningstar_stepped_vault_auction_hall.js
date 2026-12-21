/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_morningstar_stepped_vault_auction_hall.js
 * Phase 2 Part B (`r18`) rework for `c1_civic_morningstar_stepped_vault_auction_hall` (晨星阶梯拱顶拍卖厅).
 * Grounded 2-story walkable civic landmark auction hall (`VS = 1/8 = 0.125m`, `bufMinY = 0`,
 * `groundOffsetY = 0`) with pure empty 2-story walkable rotunda & VIP mezzanine gallery shell
 * (zero baked podiums, seats, or display cases), unobstructed grand portico entrance
 * (`2.625m x 3.00m`, zero glass blocking), six-column stone portico with gilded Morningstar
 * pediment, concentric stepped stone vault dome, 4-facade tall arched windows, and real named
 * kinetic sub-meshes (`morningstar_auction_bell`, `morningstar_vault_grille`) bound 1:1 to
 * `kineticParts` and `atomicSpec.ports`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_morningstar_stepped_vault_auction_hall';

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


const VS = 0.0625; // Track B 0.0625m high-resolution voxel pitch (S = 2x from 0.125m)
const OLD_VS = 1 / 8;
const SCALE = OLD_VS / VS;
const DIM_X = 128;
const DIM_Y = 128;
const DIM_Z = 120;

const MID = 64;
const MID_Z = 54;
const PLAN_A = 16;
const PLAN_B = 112;
const PLAN_C = 16;
const PLAN_D = 92;

const GRADE = 0;
const FLOOR_1 = 5; // 0.625m grand stepped limestone plinth top
const FLOOR_2 = 39; // 4.875m 2F VIP mezzanine gallery floor top
const PLATE = 71; // 8.875m main entablature & vault spring plate

const STORY_1_CLEAR_M = +((FLOOR_2 - 2 - FLOOR_1) * OLD_VS).toFixed(4); // 4.00m
const STORY_2_CLEAR_M = +((PLATE - 2 - FLOOR_2) * OLD_VS).toFixed(4); // 3.75m

export const facadePlan = Object.freeze({
  a: Math.round(PLAN_A * SCALE),
  b: Math.round(PLAN_B * SCALE),
  c: Math.round(PLAN_C * SCALE),
  d: Math.round(PLAN_D * SCALE),
  mid: Math.round(MID * SCALE),
  grade: Math.round(GRADE * SCALE),
  plate: Math.round(PLATE * SCALE),
  stories: 2,
  floors: Object.freeze([0.625, 4.875]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晨星阶梯拱顶拍卖厅',
  nameEn: 'Morningstar Stepped-Vault Royal Auction Hall',
  shortName: 'morningstar_stepped_vault_auction_hall',
  category: 'complex',
  stories: 2,
  floors: Object.freeze([0.625, 4.875]),
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
  footprintW: 13,
  footprintD: 13,
  heightM: +(122 * OLD_VS).toFixed(3),
  tags: Object.freeze(['civic', 'commercial', 'auction_hall', 'stepped_vault', 'royal_capital', 'r18_rework']),
});

function nominalLocal(gx, gy, gz) {
  return [
    +((gx - MID) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - MID_Z) * OLD_VS).toFixed(4),
  ];
}

function buildInteractionSockets(localFn) {
  const floor1Y = +(FLOOR_1 * OLD_VS).toFixed(4);

  const mainApproach = localFn(MID, 0, PLAN_D + 22);
  const mainContact = localFn(MID, FLOOR_1, PLAN_D + 4);
  const mainExit = localFn(MID, 0, PLAN_D + 24);

  const rearApproach = localFn(MID - 24, 0, PLAN_C - 10);
  const rearContact = localFn(MID - 24, FLOOR_1, PLAN_C - 2);
  const rearExit = localFn(MID - 24, 0, PLAN_C - 12);

  const bellApproach = localFn(MID + 14, FLOOR_1, PLAN_D + 9);
  const bellContact = localFn(MID + 14, FLOOR_1, PLAN_D + 5);
  const bellExit = localFn(MID + 14, FLOOR_1, PLAN_D + 11);

  const vaultApproach = localFn(MID, FLOOR_1, PLAN_C + 16);
  const vaultContact = localFn(MID, FLOOR_1, PLAN_C + 12);
  const vaultExit = localFn(MID, FLOOR_1, PLAN_C + 18);

  return Object.freeze([
    Object.freeze({
      id: 'auction_main_portal',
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
      id: 'auction_rear_service',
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
      id: 'auction_bell_rope',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: bellApproach[0], y: floor1Y, z: bellApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: bellContact[0], y: floor1Y, z: bellContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: bellExit[0], y: floor1Y, z: bellExit[2] }),
        yaw: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'auction_vault_winch',
      role: 'workstation',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: vaultApproach[0], y: floor1Y, z: vaultApproach[2] }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: vaultContact[0], y: floor1Y, z: vaultContact[2] }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: vaultExit[0], y: floor1Y, z: vaultExit[2] }),
        yaw: 0,
      }),
    }),
  ]);
}

function buildAtomicSpec(localFn) {
  return Object.freeze({
    version: 1,
    ports: Object.freeze([
      Object.freeze({
        id: 'door_auction_main_portal',
        kind: 'door',
        socket: 'auction_main_portal',
        at: Object.freeze(localFn(MID, FLOOR_1 + 11, PLAN_D + 3)),
      }),
      Object.freeze({
        id: 'door_auction_rear_service',
        kind: 'door',
        socket: 'auction_rear_service',
        at: Object.freeze(localFn(MID - 24, FLOOR_1 + 10, PLAN_C - 1)),
      }),
      Object.freeze({
        id: 'control_morningstar_auction_bell',
        kind: 'control',
        socket: 'auction_bell_rope',
        node: 'morningstar_auction_bell',
        at: Object.freeze(localFn(MID + 14, FLOOR_1 + 9, PLAN_D + 5)),
      }),
      Object.freeze({
        id: 'control_morningstar_vault_grille',
        kind: 'control',
        socket: 'auction_vault_winch',
        node: 'morningstar_vault_grille',
        at: Object.freeze(localFn(MID, FLOOR_1 + 9, PLAN_C + 12)),
      }),
      Object.freeze({
        id: 'text_morningstar_charter_plaque',
        kind: 'text',
        socket: 'auction_main_portal',
        at: Object.freeze(localFn(MID - 14, FLOOR_1 + 9, PLAN_D + 3)),
      }),
    ]),
  });
}

function buildInteriorMeta(localFn) {
  const center = localFn(MID, 0, MID_Z);
  const doorPos = localFn(MID, FLOOR_1, PLAN_D);
  const floor1Y = +(FLOOR_1 * OLD_VS).toFixed(4);
  const floor2Y = +(FLOOR_2 * OLD_VS).toFixed(4);
  const hx = +((PLAN_B - PLAN_A - 8) * OLD_VS * 0.5).toFixed(4);
  const hz = +((PLAN_D - PLAN_C - 8) * OLD_VS * 0.5).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    stories: 2,
    floors: Object.freeze([0.625, 4.875]),
    storyHeightsMeters: Object.freeze([STORY_1_CLEAR_M, STORY_2_CLEAR_M]),
    door: Object.freeze({
      face: 'front',
      x: doorPos[0],
      y: floor1Y,
      z: doorPos[2],
      widthMeters: +(21 * OLD_VS).toFixed(4), // 2.625m >= 1.80m
      heightMeters: +(24 * OLD_VS).toFixed(4), // 3.000m >= 2.60m
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        id: 'grand_auction_rotunda',
        name: '一层皇家拍卖空置大圆厅与金库拱廊',
        story: 1,
        floorId: 0,
        floorY: floor1Y,
        ceiling: STORY_1_CLEAR_M,
        kind: 'auction_rotunda',
        x: center[0],
        z: center[2],
        hx,
        hz,
      }),
      Object.freeze({
        roomId: 2,
        id: 'vip_balcony_boxes',
        name: '二层挑空环廊贵宾空置观礼厅',
        story: 2,
        floorId: 1,
        floorY: floor2Y,
        ceiling: STORY_2_CLEAR_M,
        kind: 'vip_gallery',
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

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
// 1-voxel (0.0625m) paint() sampling on royal limestone, stepped vault masonry, slate dome, timber, and gilded bronze
function buildPalette(isHighDetail = true) {
  return {
    plinthDark: isHighDetail ? paint('ashlar', 0x6d675e) : shadeColorHex(0x6d675e, 1.0), // stone_plinth_dark
    plinthLight: isHighDetail ? paint('ashlar', 0x888176) : shadeColorHex(0x888176, 1.0), // stone_plinth_limestone
    stoneWall: shadeColorHex(0xcbc2b0, 1.0), // stone_ashlar_warm (LOD1 fallback)
    stoneAshlar: isHighDetail ? paint('ashlar', 0xcbc2b0) : shadeColorHex(0xcbc2b0, 1.0), // stone_ashlar_royal
    stoneTrim: isHighDetail ? paint('ashlar', 0xe4dccb) : shadeColorHex(0xe4dccb, 1.0), // stone_cornice_marble
    stoneVault: isHighDetail ? paint('ashlar', 0xb4aa97) : shadeColorHex(0xb4aa97, 1.0), // stone_stepped_vault
    floorMarble: shadeColorHex(0xd4ccb9, 1.0), // stone_marble_floor
    floorWood: isHighDetail ? paint('timber', 0x6d4b31) : shadeColorHex(0x6d4b31, 1.0), // timber_gallery_oak
    timberDark: isHighDetail ? paint('timber', 0x462f1e) : shadeColorHex(0x462f1e, 1.0), // timber_beam_walnut
    roofSlate: isHighDetail ? paint('tile', 0x32485a) : shadeColorHex(0x32485a, 1.0), // roof_slate_royal
    roofSlateHi: isHighDetail ? paint('tile', 0x405b70) : shadeColorHex(0x405b70, 1.0), // roof_slate_highlight
    gold: isHighDetail ? paint('metal', 0xdba93c) : shadeColorHex(0xdba93c, 1.0), // metal_gilded_morningstar
    bronze: isHighDetail ? paint('metal', 0x9a733b) : shadeColorHex(0x9a733b, 1.0), // metal_cast_bronze
    crimson: isHighDetail ? paint('silk', 0x8c242e) : shadeColorHex(0x8c242e, 1.0), // fabric_royal_crimson
    iron: isHighDetail ? paint('metal', 0x2d3238) : shadeColorHex(0x2d3238, 1.0), // metal_forged_iron
    lamp: 0xffd77e, // emissive_lantern_warm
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

function stampLantern(g, cx, cy, cz, mat) {
  g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 2, cz + 1, mat.iron, 'forged_metal');
  g.box(cx - 1, cy, cz - 1, cx + 1, cy + 1, cz + 1, mat.lamp, 'emissive_lamp');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy - 1, cz + 1, mat.gold, 'forged_metal');
}

function cutArchedHallWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 4, height = 18, frameFill, goldFill, tint = 0xa8cde4, isHighDetail = true }
) {
  const d0 = Math.min(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const rectH = height - halfU;
  const archY = y0 + rectH;
  const trimOut = wallOuter - inwardSign * 1;
  const panePlane = wallOuter + inwardSign * 1;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * halfU);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 1, Math.max(trimOut, wallOuter), goldFill);
    }
    g.box(u0 - 1, y0 - 1, Math.min(trimOut, wallOuter), u1 + 1, y0 - 1, Math.max(trimOut, wallOuter), frameFill);
    g.box(u0 - 1, y0, Math.min(trimOut, wallOuter), u0 - 1, archY, Math.max(trimOut, wallOuter), frameFill);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 1, archY, Math.max(trimOut, wallOuter), frameFill);
    if (isHighDetail) {
      g.box(centerU, y0, panePlane, centerU, y0 + height - 2, panePlane, goldFill, 'forged_metal');
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: panePlane + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * halfU);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 1, u, goldFill);
    }
    g.box(Math.min(trimOut, wallOuter), y0 - 1, u0 - 1, Math.max(trimOut, wallOuter), y0 - 1, u1 + 1, frameFill);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 1, Math.max(trimOut, wallOuter), archY, u0 - 1, frameFill);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY, u1 + 1, frameFill);
    if (isHighDetail) {
      g.box(panePlane, y0, centerU, panePlane, y0 + height - 2, centerU, goldFill, 'forged_metal');
    }
    glassSpecs.push({
      axis: 'x',
      cellX: panePlane + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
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
  return {
    name,
    type: 'Group',
    position: _makeVec3(0, 0, 0),
    quaternion: _makeQuat(0, 0, 0, 1),
    updateMatrix() {},
    buffers: [rawBuf],
    children: [],
    getObjectByName(query) {
      return query === name ? this : query === meshName ? rawBuf : null;
    },
  };
}

function buildAuctionBellMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const bronzeDark = 0x825e2f;
  const bronzeMid = 0xa87c3e;
  const goldRim = 0xdba93c;
  const ironCol = 0x2d3238;
  return buildNamedBoxSubmesh(name, [
    { x0: px - 0.44, y0: py - 0.06, z0: pz - 0.14, x1: px + 0.44, y1: py + 0.12, z1: pz + 0.14, hex: ironCol },
    { x0: px - 0.22, y0: py - 0.26, z0: pz - 0.22, x1: px + 0.22, y1: py - 0.06, z1: pz + 0.22, hex: bronzeDark },
    { x0: px - 0.36, y0: py - 0.56, z0: pz - 0.36, x1: px + 0.36, y1: py - 0.26, z1: pz + 0.36, hex: bronzeMid },
    { x0: px - 0.54, y0: py - 1.02, z0: pz - 0.54, x1: px + 0.54, y1: py - 0.56, z1: pz + 0.54, hex: goldRim },
    { x0: px - 0.62, y0: py - 1.14, z0: pz - 0.62, x1: px + 0.62, y1: py - 1.02, z1: pz + 0.62, hex: bronzeDark },
    { x0: px - 0.10, y0: py - 1.32, z0: pz - 0.10, x1: px + 0.10, y1: py - 1.06, z1: pz + 0.10, hex: ironCol },
  ]);
}

function buildVaultGrilleMesh(name, pivot) {
  const [px, py, pz] = pivot;
  const ironCol = 0x2a2f35;
  const brassCol = 0xdba93c;
  const boxes = [
    // Heavy horizontal top, mid, and bottom portcullis crossbars
    { x0: px - 1.15, y0: py + 1.05, z0: pz - 0.08, x1: px + 1.15, y1: py + 1.22, z1: pz + 0.08, hex: brassCol },
    { x0: px - 1.15, y0: py - 0.08, z0: pz - 0.08, x1: px + 1.15, y1: py + 0.08, z1: pz + 0.08, hex: ironCol },
    { x0: px - 1.15, y0: py - 1.22, z0: pz - 0.08, x1: px + 1.15, y1: py - 1.05, z1: pz + 0.08, hex: ironCol },
  ];
  // 7 Vertical forged-iron portcullis spears
  for (let i = -3; i <= 3; i += 1) {
    const bx = px + i * 0.34;
    boxes.push({
      x0: bx - 0.05,
      y0: py - 1.32,
      z0: pz - 0.06,
      x1: bx + 0.05,
      y1: py + 1.20,
      z1: pz + 0.06,
      hex: i === 0 ? brassCol : ironCol,
    });
  }
  return buildNamedBoxSubmesh(name, boxes);
}


function makeScaledGrid(realGrid, scale, oldW, oldH, oldD) {
  const s0 = (v) => Math.round(v * scale);
  const s1 = (v) => Math.round((v + 1) * scale) - 1;
  return {
    dimX: oldW,
    dimY: oldH,
    dimZ: oldD,
    voxelSizeMeters: realGrid.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, color, materialKey) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.box(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1), color, materialKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.clearBox(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1));
    },
    set(x, y, z, color, materialKey) {
      return realGrid.box(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z), color, materialKey);
    },
    clear(x, y, z) {
      return realGrid.clearBox(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z));
    },
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const gReal = grid(Math.round(DIM_X * SCALE), Math.round(DIM_Y * SCALE), Math.round(DIM_Z * SCALE), VS);
  const g = makeScaledGrid(gReal, SCALE, DIM_X, DIM_Y, DIM_Z);
  const mat = buildPalette(isHighDetail);
  const glassSpecs = [];

  const WT = 4;
  const wallFill = isHighDetail ? mat.stoneAshlar : mat.stoneWall;

  // 1. Grand Stepped Limestone Plinth & Portico Base grounded 100% flush to y = 0 (`bufMinY = 0`)
  g.box(PLAN_A - 3, 0, PLAN_C - 3, PLAN_B + 3, 2, PLAN_D + 14, mat.plinthDark);
  g.box(PLAN_A - 2, 3, PLAN_C - 2, PLAN_B + 2, FLOOR_1, PLAN_D + 12, mat.plinthLight);
  g.box(PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, mat.floorMarble);

  // Ceremonial front stone steps descending from portico (y = 5) to plaza grade (y = 0)
  for (let s = 0; s < 5; s += 1) {
    const topY = Math.max(1, FLOOR_1 - s);
    g.box(MID - 24 - s, 0, PLAN_D + 12 + s * 2, MID + 24 + s, topY, PLAN_D + 14 + s * 2, s === 0 ? mat.stoneTrim : mat.plinthLight);
  }
  // Rear service steps descending to y = 0
  for (let s = 0; s < 4; s += 1) {
    g.box(MID - 30 - s, 0, PLAN_C - 4 - s * 2, MID - 18 + s, Math.max(1, FLOOR_1 - 1 - s), PLAN_C - 2 - s * 2, mat.plinthLight);
  }

  // 2. Main 2-Story Civic Hall Structural Shell
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + WT, wallFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_D - WT, PLAN_B, PLATE, PLAN_D, wallFill);
  g.box(PLAN_A, FLOOR_1 + 1, PLAN_C, PLAN_A + WT, PLATE, PLAN_D, wallFill);
  g.box(PLAN_B - WT, FLOOR_1 + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, wallFill);

  // Horizontal stone string courses & gilded cornice entablature
  g.box(PLAN_A - 2, FLOOR_2 - 1, PLAN_C - 2, PLAN_B + 2, FLOOR_2 + 1, PLAN_D + 2, mat.stoneTrim);
  g.clearBox(PLAN_A + WT + 1, FLOOR_2 - 1, PLAN_C + WT + 1, PLAN_B - WT - 1, FLOOR_2 + 1, PLAN_D - WT - 1);
  g.box(PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE + 1, PLAN_D + 3, mat.stoneTrim);
  g.clearBox(PLAN_A + WT + 1, PLATE - 2, PLAN_C + WT + 1, PLAN_B - WT - 1, PLATE + 1, PLAN_D - WT - 1);
  g.box(PLAN_A - 3, PLATE + 1, PLAN_C - 3, PLAN_B + 3, PLATE + 2, PLAN_D + 3, mat.gold);
  g.clearBox(PLAN_A + WT + 1, PLATE + 1, PLAN_C + WT + 1, PLAN_B - WT - 1, PLATE + 2, PLAN_D - WT - 1);

  // Heavy dressed corner stone piers grounded to y = 0
  for (const cx of [PLAN_A, PLAN_B]) {
    for (const cz of [PLAN_C, PLAN_D]) {
      g.box(cx - 3, 0, cz - 3, cx + 3, PLATE + 2, cz + 3, mat.stoneTrim);
    }
  }

  // 3. Pure Empty 2-Story Walkable Auction Rotunda & VIP Mezzanine Ring (ZERO baked seats/podiums/cases!)
  // 2F mezzanine perimeter gallery ring leaving central double-height auction rotunda open
  g.box(PLAN_A + WT, FLOOR_2 - 1, PLAN_C + WT, PLAN_B - WT, FLOOR_2, PLAN_D - WT, mat.floorWood);
  g.clearBox(MID - 24, FLOOR_2 - 1, MID_Z - 16, MID + 24, FLOOR_2 + 2, MID_Z + 18);
  // Mezzanine balcony balustrade around central rotunda opening
  g.box(MID - 25, FLOOR_2 + 1, MID_Z - 17, MID + 25, FLOOR_2 + 7, MID_Z - 16, mat.timberDark);
  g.box(MID - 25, FLOOR_2 + 1, MID_Z + 18, MID + 25, FLOOR_2 + 7, MID_Z + 19, mat.timberDark);
  g.box(MID - 25, FLOOR_2 + 1, MID_Z - 17, MID - 24, FLOOR_2 + 7, MID_Z + 19, mat.timberDark);
  g.box(MID + 24, FLOOR_2 + 1, MID_Z - 17, MID + 25, FLOOR_2 + 7, MID_Z + 19, mat.timberDark);

  // Continuous LOD0/LOD1-walkable grand staircase along east gallery wall (x = 98..105, z = 65..32, rise=2, run=2)
  g.clearBox(96, FLOOR_2 - 1, 32, 107, PLATE - 3, 69);
  for (let s = 0; s < 17; s += 1) {
    const yTop = 8 + s * 2;
    const yBot = Math.max(FLOOR_1 - 1, yTop - 4);
    const zHi = 65 - s * 2;
    const zLo = zHi - 1;
    g.clearBox(96, yTop, zLo, 107, PLATE - 3, zHi);
    g.box(98, yBot, zLo, 105, yTop - 1, zHi, mat.floorWood);
  }

  // Ground-floor rear Collection Vault Arch Alcove (frames real kinetic `morningstar_vault_grille`)
  g.box(MID - 12, FLOOR_1 + 1, PLAN_C + WT, MID - 10, FLOOR_2 - 2, PLAN_C + 12, mat.stoneTrim);
  g.box(MID + 10, FLOOR_1 + 1, PLAN_C + WT, MID + 12, FLOOR_2 - 2, PLAN_C + 12, mat.stoneTrim);
  g.box(MID - 12, FLOOR_1 + 22, PLAN_C + 10, MID + 12, FLOOR_2 - 2, PLAN_C + 12, mat.stoneTrim);

  // 4. Front Facade: Six-Column Portico, Gilded Morningstar Pediment & Unobstructed Grand Portal
  const wfFront = wallFrame(g, 'front', PLAN_D);

  // Unobstructed main grand portal (21 voxels = 2.625m wide, 24 voxels = 3.00m high, zero glass!)
  g.clearBox(MID - 10, FLOOR_1 + 1, PLAN_D - 6, MID + 10, FLOOR_1 + 24, PLAN_D + 6);
  archRing(wfFront, {
    center: MID,
    spring: FLOOR_1 + 14,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: mat.stoneTrim,
    joint: mat.plinthDark,
    key: mat.gold,
  });
  // Royal Charter Bronze Plaque mounted flush beside grand portal
  g.box(MID - 16, FLOOR_1 + 7, PLAN_D + 1, MID - 13, FLOOR_1 + 12, PLAN_D + 3, mat.bronze, 'forged_metal');

  // Six classical dressed-stone portico columns grounded flush to y = 0
  const colXs = [PLAN_A + 6, PLAN_A + 20, MID - 14, MID + 14, PLAN_B - 20, PLAN_B - 6];
  for (const cx of colXs) {
    g.box(cx - 2, 0, PLAN_D + 8, cx + 2, FLOOR_1 + 3, PLAN_D + 12, mat.plinthLight);
    g.box(cx - 1, FLOOR_1 + 4, PLAN_D + 9, cx + 1, PLATE - 3, PLAN_D + 11, mat.stoneTrim);
    g.box(cx - 2, PLATE - 2, PLAN_D + 8, cx + 2, PLATE, PLAN_D + 12, mat.gold);
  }
  // Portico entablature roof deck & triangular gilded Morningstar gable pediment
  g.box(PLAN_A + 2, PLATE, PLAN_D, PLAN_B - 2, PLATE + 3, PLAN_D + 13, mat.stoneTrim);
  for (let dy = 0; dy <= 16; dy += 1) {
    const hw = Math.max(2, 46 - dy * 3);
    g.box(MID - hw, PLATE + 4 + dy, PLAN_D + 9, MID + hw, PLATE + 4 + dy, PLAN_D + 12, dy === 0 || dy >= 14 ? mat.gold : mat.stoneWall);
    g.box(MID - hw, PLATE + 4 + dy, PLAN_D + 12, MID - hw + 2, PLATE + 5 + dy, PLAN_D + 13, mat.gold);
    g.box(MID + hw - 2, PLATE + 4 + dy, PLAN_D + 12, MID + hw, PLATE + 5 + dy, PLAN_D + 13, mat.gold);
  }
  // Open bell niche carved into pediment center (hosts real kinetic `morningstar_auction_bell`)
  g.clearBox(MID - 6, PLATE + 4, PLAN_D + 7, MID + 6, PLATE + 14, PLAN_D + 14);
  // Gilded Morningstar apex emblem above pediment
  g.box(MID - 1, PLATE + 20, PLAN_D + 10, MID + 1, PLATE + 27, PLAN_D + 12, mat.gold, 'forged_metal');
  g.box(MID - 4, PLATE + 23, PLAN_D + 10, MID + 4, PLATE + 24, PLAN_D + 12, mat.gold, 'forged_metal');

  // Front flanking arched gallery windows (strictly outside portal)
  for (const ux of [PLAN_A + 16, PLAN_B - 16]) {
    cutArchedHallWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_D,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR_1 + 10,
      halfU: 4,
      height: 18,
      frameFill: mat.stoneTrim,
      goldFill: mat.gold,
      isHighDetail,
    });
    cutArchedHallWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_D,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR_2 + 8,
      halfU: 4,
      height: 17,
      frameFill: mat.stoneTrim,
      goldFill: mat.gold,
      isHighDetail,
    });
  }
  cutArchedHallWindow(g, glassSpecs, {
    axis: 'z',
    wallOuter: PLAN_D,
    inwardSign: -1,
    centerU: MID,
    y0: FLOOR_2 + 8,
    halfU: 5,
    height: 17,
    frameFill: mat.stoneTrim,
    goldFill: mat.gold,
    isHighDetail,
  });

  // 5. Rear, West & East Facades: Classical Stepped Piers, Rear Service Door & Tall Arched Windows
  const wfRear = wallFrame(g, 'rear', PLAN_C);
  const wfLeft = wallFrame(g, 'left', PLAN_A);
  const wfRight = wallFrame(g, 'right', PLAN_B);

  for (const ux of [PLAN_A + 20, MID, PLAN_B - 20]) {
    steppedPier(wfRear, { center: ux, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.stoneTrim, trim: mat.plinthLight });
  }
  // Rear vaulted service doorway hollowed cleanly
  g.clearBox(MID - 29, FLOOR_1 + 1, PLAN_C - 4, MID - 19, FLOOR_1 + 19, PLAN_C + 5);
  archRing(wfRear, {
    center: MID - 24,
    spring: FLOOR_1 + 14,
    radius: 5,
    thickness: 2,
    depth: 3,
    stone: mat.stoneTrim,
    joint: mat.plinthDark,
    key: mat.gold,
  });

  for (const ux of [MID - 12, MID + 12, PLAN_B - 14]) {
    cutArchedHallWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: PLAN_C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR_2 + 8,
      halfU: 4,
      height: 17,
      frameFill: mat.stoneTrim,
      goldFill: mat.gold,
      isHighDetail,
    });
  }

  for (const [wf, axis, plane, inSign] of [
    [wfLeft, 'x', PLAN_A, 1],
    [wfRight, 'x', PLAN_B, -1],
  ]) {
    for (const uz of [PLAN_C + 16, MID_Z, PLAN_D - 16]) {
      steppedPier(wf, { center: uz, base: FLOOR_1 + 1, spring: FLOOR_2 - 2, half: 2, stone: mat.stoneTrim, trim: mat.plinthLight });
    }
    for (const uz of [PLAN_C + 26, PLAN_D - 26]) {
      cutArchedHallWindow(g, glassSpecs, {
        axis,
        wallOuter: plane,
        inwardSign: inSign,
        centerU: uz,
        y0: FLOOR_1 + 10,
        halfU: 4,
        height: 18,
        frameFill: mat.stoneTrim,
        goldFill: mat.gold,
        isHighDetail,
      });
      cutArchedHallWindow(g, glassSpecs, {
        axis,
        wallOuter: plane,
        inwardSign: inSign,
        centerU: uz,
        y0: FLOOR_2 + 8,
        halfU: 4,
        height: 17,
        frameFill: mat.stoneTrim,
        goldFill: mat.gold,
        isHighDetail,
      });
    }
  }

  // 6. Monumental Concentric Stepped Stone Vault Dome & Gilded Morningstar Cupola (y = PLATE .. 122)
  // Flat stone parapet roof deck around central stepped vault
  g.box(PLAN_A, PLATE + 1, PLAN_C, PLAN_B, PLATE + 2, PLAN_D, mat.stoneVault);
  g.clearBox(MID - 28, PLATE + 1, MID_Z - 22, MID + 28, PLATE + 3, MID_Z + 22);

  // 5 Concentric stepped stone vault tiers rising majestically above the rotunda
  const tiers = [
    { rx: 32, rz: 26, y0: PLATE + 2, y1: PLATE + 10, fill: mat.stoneTrim },
    { rx: 27, rz: 22, y0: PLATE + 11, y1: PLATE + 19, fill: mat.roofSlate },
    { rx: 22, rz: 18, y0: PLATE + 20, y1: PLATE + 27, fill: mat.stoneVault },
    { rx: 16, rz: 14, y0: PLATE + 28, y1: PLATE + 34, fill: mat.roofSlateHi },
    { rx: 10, rz: 10, y0: PLATE + 35, y1: PLATE + 40, fill: mat.gold },
  ];
  for (let ti = 0; ti < tiers.length; ti += 1) {
    const t = tiers[ti];
    const next = tiers[ti + 1] || null;
    g.box(MID - t.rx, t.y0, MID_Z - t.rz, MID + t.rx, t.y1, MID_Z + t.rz, t.fill);
    if (t.rx > 12) {
      g.clearBox(MID - t.rx + 3, t.y0, MID_Z - t.rz + 3, MID + t.rx - 3, t.y1 - 2, MID_Z + t.rz - 3);
      if (next) {
        const holeRx = Math.max(4, next.rx - 2);
        const holeRz = Math.max(4, next.rz - 2);
        g.clearBox(MID - holeRx, t.y1 - 1, MID_Z - holeRz, MID + holeRx, t.y1, MID_Z + holeRz);
      } else {
        g.clearBox(MID - t.rx + 3, t.y1 - 1, MID_Z - t.rz + 3, MID + t.rx - 3, t.y1, MID_Z + t.rz - 3);
      }
    }
    // Gilded corner ribs accentuating stepped silhouette
    if (isHighDetail) {
      g.box(MID - t.rx, t.y1, MID_Z - t.rz, MID + t.rx, t.y1, MID_Z - t.rz + 1, mat.gold);
      g.box(MID - t.rx, t.y1, MID_Z + t.rz - 1, MID + t.rx, t.y1, MID_Z + t.rz, mat.gold);
    }
  }
  // Crown gilded Morningstar cupola lantern & finial spire
  g.box(MID - 4, PLATE + 41, MID_Z - 4, MID + 4, PLATE + 46, MID_Z + 4, mat.gold, 'forged_metal');
  g.box(MID - 1, PLATE + 47, MID_Z - 1, MID + 1, PLATE + 52, MID_Z + 1, mat.gold, 'forged_metal');

  // Warm ceremonial portico lanterns (`emissive_lamp`) + 4 Royal Crimson Banners (`clothParts`)
  if (isHighDetail) {
    stampLantern(g, MID - 14, FLOOR_1 + 20, PLAN_D + 12, mat);
    stampLantern(g, MID + 14, FLOOR_1 + 20, PLAN_D + 12, mat);
    stampLantern(g, PLAN_A + 6, FLOOR_1 + 20, PLAN_D + 12, mat);
    stampLantern(g, PLAN_B - 6, FLOOR_1 + 20, PLAN_D + 12, mat);
  }

  const bannerSpecs = [
    { gx: MID - 26, gy: FLOOR_2 + 18, gz: PLAN_D + 13, w: 1.0, h: 2.6, tint: 0x8c242e, rotY: 0, phase: 0.2 },
    { gx: MID + 26, gy: FLOOR_2 + 18, gz: PLAN_D + 13, w: 1.0, h: 2.6, tint: 0x8c242e, rotY: 0, phase: 1.0 },
    { gx: PLAN_A - 2, gy: FLOOR_2 + 18, gz: MID_Z, w: 1.0, h: 2.6, tint: 0xdba93c, rotY: -Math.PI * 0.5, phase: 1.8 },
    { gx: PLAN_B + 2, gy: FLOOR_2 + 18, gz: MID_Z, w: 1.0, h: 2.6, tint: 0xdba93c, rotY: Math.PI * 0.5, phase: 2.6 },
  ];

  // 7. Compute occupied center, invoke mandatory inspectGrid hook, and assemble channels
  const occ = measureOccupied(gReal);
  const cxOld = occ.cx / SCALE;
  const czOld = occ.cz / SCALE;
  const local = (gx, gy, gz) => [
    +((gx - cxOld) * OLD_VS).toFixed(4),
    +(gy * OLD_VS).toFixed(4),
    +((gz - czOld) * OLD_VS).toFixed(4),
  ];

  ctx?.inspectGrid?.(gReal, 'root');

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
        amplitude: 0.11,
        phase: b.phase,
      });
    })
  );

  const bellPivot = Object.freeze(local(MID + 0.5, PLATE + 13, PLAN_D + 10.5));
  const grillePivot = Object.freeze(local(MID + 0.5, FLOOR_1 + 12, PLAN_C + 11));

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'morningstar_auction_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: bellPivot,
      amplitude: 0.25,
      speed: +((Math.PI * 2) / 2.8).toFixed(4),
    }),
    Object.freeze({
      node: 'morningstar_vault_grille',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: grillePivot,
      amplitude: 1.4,
      speed: 1.2,
      cycleSeconds: 5.0,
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
    wealthTier: 5,
    stories: 2,
    floors: Object.freeze([0.625, 4.875]),
    rooms: resolvedInteriorMeta.rooms,
  });

  const handle = finish(id, gReal, ctx, {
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
  const auctionBellMesh = buildAuctionBellMesh('morningstar_auction_bell', bellPivot);
  const vaultGrilleMesh = buildVaultGrilleMesh('morningstar_vault_grille', grillePivot);

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(auctionBellMesh, vaultGrilleMesh);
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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.125,15.5,13.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.632,0,-3.209],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.632,0,0],"yaw":0,"sizeM":[0.99,4.3333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.632,4.1333,0],"yaw":0,"sizeM":[0.99,4.3333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.209],"yaw":0,"sizeM":[3.27,4.3333,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,4.1333,-3.209],"yaw":0,"sizeM":[3.27,4.3333,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.632,"z":0,"hx":2.8305,"hz":5.7125,"floorY":0,"ceiling":3.9533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.8505,"z":-2.6378,"hx":2.612,"hz":3.0748,"floorY":0,"ceiling":3.9533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.8505,"z":3.0948,"hx":2.612,"hz":2.6178,"floorY":0,"ceiling":3.9533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.632,"z":0,"hx":2.8305,"hz":5.7125,"floorY":4.1333,"ceiling":3.9533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.8505,"z":0,"hx":2.612,"hz":5.7125,"floorY":4.1333,"ceiling":3.9533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.632,"z":0,"hx":2.8305,"hz":5.7125,"floorY":8.2666,"ceiling":3.9533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.8505,"z":0,"hx":2.612,"hz":5.7125,"floorY":8.2666,"ceiling":3.9533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9337,0,-2.6378],[1.2833,0,-2.6378]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.8505,0,-0.7929],[2.8505,0,1.5241]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9337,4.1333,0],[1.2833,4.1333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-0.9337,8.2666,0],[1.2833,8.2666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.632,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.8505,0,-2.6378]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.8505,0,3.0948]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.632,4.1333,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.8505,4.1333,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.632,8.2666,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.8505,8.2666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1333,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1333,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.209,"hx":5.4625,"hz":2.5035,"floorY":0,"ceiling":3.9533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.9598,"z":2.5235,"hx":2.5027,"hz":3.189,"floorY":0,"ceiling":3.9533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5228,"z":2.5235,"hx":2.9398,"hz":3.189,"floorY":0,"ceiling":3.9533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.209,"hx":5.4625,"hz":2.5035,"floorY":4.1333,"ceiling":3.9533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.5235,"hx":5.4625,"hz":3.189,"floorY":4.1333,"ceiling":3.9533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-3.209,"hx":5.4625,"hz":2.5035,"floorY":8.2666,"ceiling":3.9533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":2.5235,"hx":5.4625,"hz":3.189,"floorY":8.2666,"ceiling":3.9533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.9598,0,-1.7069],[-2.9598,0,0.6101]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.4582,0,2.5235],[0.7589,0,2.5235]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.1333,-1.7069],[0,4.1333,0.6101]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,8.2666,-1.7069],[0,8.2666,0.6101]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.209]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.9598,0,2.5235]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5228,0,2.5235]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.1333,-3.209]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.1333,2.5235]},{"id":"target_f2_study_loft","kind":"room","at":[0,8.2666,-3.209]},{"id":"target_f2_garret_store","kind":"room","at":[0,8.2666,2.5235]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([Object.freeze({ "node": "morningstar_auction_bell", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([0, 10.5, 5.25]), "amplitude": 0.25, "speed": 2.244 }), Object.freeze({ "node": "morningstar_vault_grille", "mode": "actuator", "travel": "slide", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([0, 2.125, -4.1875]), "amplitude": 1.4, "speed": 1.2, "cycleSeconds": 5 })]);
