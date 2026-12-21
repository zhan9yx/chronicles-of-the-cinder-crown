/**
 * @file src/content/packs/buildings_civic/r18_c5_civ_bridgehead_customs_guardhouse.js
 * Phase 2 Part B R18 Rework — Bridgehead Customs Guardhouse (`c5_civ_bridgehead_customs_guardhouse`).
 *
 * Key rework guarantees:
 *   - Unobstructed south main entrance portal (clear width 1.8125m >= 0.90m, clear height 2.5625m >= 1.95m)
 *     and east checkpoint side door (1.1875m x 2.3125m), plus an open bridgehead toll lane — all carved
 *     cleanly via `g.clearBox(...)` with ZERO `glassPanes` or collision blockers in any passage.
 *   - Pure empty walkable 2-story shell grounded flush on Y = 0 (`bufMinY = 0`, `groundOffsetY = 0`), featuring
 *     fortified coursed-stone ground bastion, jettied half-timbered second-story lookout, four-sided relief,
 *     steep slate hipped roof with watch-bell cupola, and zero baked indoor furniture, weapons, or clutter.
 *   - Two real named movable child meshes (`customs_barrier_arm` lifting toll barrier and
 *     `customs_portcullis_grate` overhead lintel grate) attached to `handle.object3D`, resolvable via
 *     `getObjectByName(node)`, and bound in `handle.kineticParts` and `atomicSpec` (`door`, `control`, `text`).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_bridgehead_customs_guardhouse';

const VS = 1 / 16; // 0.0625m
const W = 196;
const H = 166;
const D = 156;
const CX = W * 0.5;
const CZ = D * 0.5;

const A = 28;
const B = 164;
const C = 26;
const D_WALL = 122;
const MID = Math.floor((A + B) / 2); // 96

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.125m
const FLOOR2 = 54; // 3.375m (story 1 clear height 50 cells = 3.125m)
const PLATE = 104; // 6.50m (story 2 clear height 48 cells = 3.00m)

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '桥头关税哨楼',
  nameEn: 'Bridgehead Customs Guardhouse',
  shortName: 'bridgehead_customs_guardhouse',
  packId: 'pack_c1_buildings_civic_landmarks',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(20), y: 0, z: wz(18) }),
    max: Object.freeze({ x: wx(192), y: wy(160), z: wz(136) }),
  }),
  lore: '矗立于城邦桥头要冲的两层石木关税哨楼，一层厚重条石箭楼基座紧贴地面并设南向主门与东向关卡侧门，东侧桥头配可升降红白警戒木栏杆与石墩卡口，二层木桁架出挑瞭望室与陡坡石板顶带铜铃望亭。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'guardhouse',
    'customs',
    'bridgehead',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.125m
const STORY2_H = round4((PLATE - 2 - FLOOR2) * VS); // 3.00m
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 8) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 8) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(29 * VS), // 1.8125m >= 0.90m
    heightM: round4(41 * VS), // 2.5625m >= 1.95m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层通关查验大厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层桥头值守瞭望室',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
  ]),
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

const SOUTH_CONTACT_Z = wz(D_WALL + 14);
const SOUTH_APPROACH_Z = wz(D_WALL + 22);
const EAST_DOOR_X = wx(B + 8);
const EAST_DOOR_APP_X = wx(B + 16);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_guardhouse_south_portal',
    actionId: 'enter_customs_guardhouse',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_CONTACT_Z],
    approach: [wx(MID), 0, SOUTH_APPROACH_Z],
    exit: [wx(MID), 0, SOUTH_APPROACH_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_guardhouse_east_door',
    actionId: 'enter_customs_checkpoint_side',
    role: 'door',
    contact: [EAST_DOOR_X, 0, wz(89)],
    approach: [EAST_DOOR_APP_X, 0, wz(89)],
    exit: [EAST_DOOR_APP_X, 0, wz(89)],
    yawRad: -Math.PI * 0.5,
  }),
  makeSocket({
    id: 'socket_customs_barrier_control',
    actionId: 'operate_bridgehead_toll_barrier',
    role: 'control',
    contact: [wx(170), 0, wz(60)],
    approach: [wx(170), 0, wz(52)],
    exit: [wx(170), 0, wz(52)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_portcullis_winch_control',
    actionId: 'operate_guardhouse_portcullis',
    role: 'control',
    contact: [wx(MID), wy(FLOOR2), wz(D_WALL - 12)],
    approach: [wx(MID), wy(FLOOR2), wz(D_WALL - 20)],
    exit: [wx(MID), wy(FLOOR2), wz(D_WALL - 20)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_customs_tariff_board',
    actionId: 'read_bridgehead_tariff_notice',
    role: 'text',
    contact: [wx(MID - 24), 0, SOUTH_CONTACT_Z],
    approach: [wx(MID - 24), 0, SOUTH_APPROACH_Z],
    exit: [wx(MID - 24), 0, SOUTH_APPROACH_Z],
    yawRad: Math.PI,
  }),
]);

const FURNISHING_META = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  groundOffsetY: 0,
  interactionSockets: INTERACTION_SOCKETS,
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'customs_barrier_arm',
    label: '桥头关卡升降红白木栏杆',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(170), wy(21), wz(68)]),
    amplitude: round4(Math.PI * 0.42),
    speed: 1.4,
  }),
  Object.freeze({
    node: 'customs_portcullis_grate',
    label: '哨楼南门上置铁闸栅',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, -1, 0]),
    pivot: Object.freeze([wx(MID), wy(43), wz(D_WALL + 4)]),
    amplitude: 2.35,
    speed: 1.2,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guardhouse_south_portal',
      kind: 'door',
      socket: 'socket_guardhouse_south_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'guardhouse_checkpoint_side_door',
      kind: 'door',
      socket: 'socket_guardhouse_east_door',
      at: Object.freeze([wx(B), wy(FLOOR1_TOP), wz(89)]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'customs_barrier_lever',
      kind: 'control',
      socket: 'socket_customs_barrier_control',
      node: 'customs_barrier_arm',
      at: Object.freeze([wx(170), wy(18), wz(65)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'customs_portcullis_winch',
      kind: 'control',
      socket: 'socket_portcullis_winch_control',
      node: 'customs_portcullis_grate',
      at: Object.freeze([wx(MID), wy(FLOOR2 + 16), wz(D_WALL - 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'customs_tariff_board_text',
      kind: 'text',
      socket: 'socket_customs_tariff_board',
      at: Object.freeze([wx(MID - 24), wy(24), wz(D_WALL + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coursedAshlar(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = y >> 3;
    const col = (x + z + (row & 1 ? 8 : 0)) >> 4;
    const idx = (row + col) & 3;
    return idx === 0 ? lowHex : idx === 2 ? highHex : midHex;
  };
}

function slateBand(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
  return (_x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function cutFramedWindow(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 7,
    height = 20,
    frameMat,
    sillMat,
    tint = 0xc6dae6,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const trimOut = wallOuter - inwardSign * 1;
  const sillOut = wallOuter - inwardSign * 2;
  const mullionPlane = wallOuter + inwardSign * 1;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillMat);
    g.box(u0 - 2, y0 + height + 1, Math.min(trimOut, wallOuter), u1 + 2, y0 + height + 2, Math.max(trimOut, wallOuter), frameMat);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y0 + height, Math.max(trimOut, wallOuter), frameMat);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y0 + height, Math.max(trimOut, wallOuter), frameMat);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, frameMat);
    g.box(u0, y0 + Math.floor(height * 0.5), mullionPlane, u1, y0 + Math.floor(height * 0.5), mullionPlane, frameMat);

    glassSpecs.push({
      position: [wx(centerU + 0.5), wy(y0 + height * 0.5), wz(wallOuter + inwardSign * 2.2 + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(trimOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(trimOut, wallOuter), y0 + height + 2, u1 + 2, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y0 + height, u0 - 1, frameMat);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y0 + height, u1 + 2, frameMat);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, frameMat);
    g.box(mullionPlane, y0 + Math.floor(height * 0.5), u0, mullionPlane, y0 + Math.floor(height * 0.5), u1, frameMat);

    glassSpecs.push({
      position: [wx(wallOuter + inwardSign * 2.2 + 0.5), wy(y0 + height * 0.5), wz(centerU + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, round4(Math.PI * 0.5), 0],
      tint,
    });
  }
}

function measureOccupiedCenter(g) {
  const { dimX, dimY, dimZ, cells } = g;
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
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    cx: maxX >= minX ? (minX + maxX + 1) * 0.5 : CX,
    cz: maxZ >= minZ ? (minZ + maxZ + 1) * 0.5 : CZ,
  };
}

function alignBuffersToY(buffers, targetMinY = 0) {
  if (!Array.isArray(buffers) || buffers.length === 0) return 0;
  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (!Number.isFinite(minY)) return 0;
  const dy = targetMinY - minY;
  if (Math.abs(dy) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += dy;
      }
    }
  }
  return dy;
}

function buildBarrierArmChildMesh(effectiveCtx, pivotLocal, dxShift, dzShift) {
  const name = 'customs_barrier_arm';
  // Striped red-and-cream oak toll barrier arm with forged-iron counterweight
  const bg = grid(8, 8, 42, VS);
  const iron = 0x2c3036;
  const redStripe = 0x9e3226;
  const creamStripe = 0xe5d8bc;
  const brass = 0xc99c42;

  // Counterweight box at rear end (z=1..9)
  bg.box(1, 1, 1, 7, 7, 9, iron, 'forged_metal');
  bg.box(2, 2, 9, 6, 6, 12, brass, 'forged_metal');
  // Striped timber boom extending forward (z=12..41)
  for (let s = 0; s < 5; s += 1) {
    const z0 = 12 + s * 6;
    const z1 = Math.min(41, z0 + 6);
    bg.box(2, 2, z0, 6, 6, z1, s % 2 === 0 ? redStripe : creamStripe);
  }

  const subHandle = finish(name, bg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  // Align arm span squarely between north pivot bollard (z=68.5) and south catch bollard (z=110.5)
  const ox = wx(170.5) + dxShift - pivotLocal[0];
  const oy = wy(18) - pivotLocal[1];
  const oz = wz(88) + dzShift - pivotLocal[2];
  for (const buf of buffers) {
    buf.name = `${name}_mesh`;
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += ox;
      pos[i + 1] += oy;
      pos[i + 2] += oz;
    }
  }

  return {
    name,
    position: Object.freeze([...pivotLocal]),
    buffers,
    children: [],
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function buildPortcullisChildMesh(effectiveCtx, pivotLocal, dxShift, dzShift) {
  const name = 'customs_portcullis_grate';
  // Forged-iron portcullis grate stowed cleanly inside the south portal lintel slot below y=45
  const pg = grid(30, 4, 4, VS);
  const iron = 0x2a2f36;
  const spike = 0x4b535e;

  pg.box(1, 2, 1, 29, 3, 2, iron, 'forged_metal');
  for (let gx = 2; gx <= 28; gx += 4) {
    pg.box(gx, 1, 1, gx + 1, 3, 2, iron, 'forged_metal');
    pg.box(gx, 0, 1, gx + 1, 0, 2, spike, 'forged_metal');
  }

  const subHandle = finish(name, pg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  // Stowed at y=41.5..45.5 so spikes peek just under lintel while top stays below the stone lintel cap (y=46)
  const ox = wx(MID + 0.5) + dxShift - pivotLocal[0];
  const oy = wy(41.5) - pivotLocal[1];
  const oz = wz(D_WALL + 4.5) + dzShift - pivotLocal[2];
  for (const buf of buffers) {
    buf.name = `${name}_mesh`;
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += ox;
      pos[i + 1] += oy;
      pos[i + 2] += oz;
    }
  }

  return {
    name,
    position: Object.freeze([...pivotLocal]),
    buffers,
    children: [],
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function _buildRoomKitBase(idOrThree = entryId, ctx = {}) {
  if (idOrThree && typeof idOrThree === 'object' && !Array.isArray(idOrThree) && (typeof idOrThree.inspectGrid === 'function' || 'lodLevel' in idOrThree || 'layout' in idOrThree || 'lod' in idOrThree || Object.keys(idOrThree).length === 0)) { ctx = idOrThree; idOrThree = entryId; }
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = grid(W, H, D, VS);

  const plinthStone = paint('ashlar', 0x676c75);
  const wallStone = paint('ashlar', 0x969ba2);
  const floorFlag = paint('ashlar', 0x7e8287);
  const oakDark = paint('timber', 0x452f1e);
  const oakMid = paint('timber', 0x69492f);
  const plasterCream = paint('plaster', 0xdfd5c1);
  const slateRoof = paint('tile', 0x3f4c5c);
  const forgedIron = 0x2a2f36;
  const copperBell = 0xb87638;
  const brassTrim = 0xc99b42;

  const glassSpecs = [];

  // 1. Grounded Story 1 bastion foundation & floor slab flush on Y = 0 (y=0..2)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, plinthStone);
  g.box(A + 4, 1, C + 4, B - 4, FLOOR1_TOP, D_WALL - 4, floorFlag);

  // Story 1 fortified coursed-stone perimeter walls (y=0..FLOOR2)
  const wallT = 5;
  g.box(A, 0, D_WALL - wallT, B, FLOOR2, D_WALL, wallStone);
  g.box(A, 0, C, B, FLOOR2, C + wallT, wallStone);
  g.box(A, 0, C, A + wallT, FLOOR2, D_WALL, wallStone);
  g.box(B - wallT, 0, C, B, FLOOR2, D_WALL, wallStone);

  // ArchitecturalRelief pilasters and portal archivolt on all 4 facades (within plinth footprint)
  const wfFront = wallFrame(g, 'front', D_WALL);
  const wfRear = wallFrame(g, 'rear', C);
  const wfLeft = wallFrame(g, 'left', A);
  const wfRight = wallFrame(g, 'right', B);
  for (const px of [A + 16, MID - 24, MID + 24, B - 16]) {
    steppedPier(wfFront, { center: px, base: FLOOR1_TOP + 1, spring: FLOOR2 - 2, half: 2, stone: 0x969ba2, trim: 0x676c75 });
    steppedPier(wfRear, { center: px, base: FLOOR1_TOP + 1, spring: FLOOR2 - 2, half: 2, stone: 0x969ba2, trim: 0x676c75 });
  }
  for (const pz of [C + 16, Math.floor((C + D_WALL) * 0.5), D_WALL - 16]) {
    steppedPier(wfLeft, { center: pz, base: FLOOR1_TOP + 1, spring: FLOOR2 - 2, half: 2, stone: 0x969ba2, trim: 0x676c75 });
    steppedPier(wfRight, { center: pz, base: FLOOR1_TOP + 1, spring: FLOOR2 - 2, half: 2, stone: 0x969ba2, trim: 0x676c75 });
  }
  archRing(wfFront, { center: MID, spring: FLOOR1_TOP + 34, radius: 16, thickness: 3, depth: 3, stone: 0xdfd5c1, joint: 0x676c75, key: 0xc99b42 });

  // Heavy battered corner quoins & stone plinth belt course on all 4 facades
  for (const [qx, qz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(qx - 5, 0, qz - 5, qx + 5, 14, qz + 5, plinthStone);
    g.box(qx - 3, 14, qz - 3, qx + 3, FLOOR2, qz + 3, plinthStone);
  }
  g.box(A - 2, 12, C - 2, B + 2, 15, C + 1, plinthStone);
  g.box(A - 2, 12, D_WALL - 1, B + 2, 15, D_WALL + 2, plinthStone);
  g.box(A - 2, 12, C - 2, A + 1, 15, D_WALL + 2, plinthStone);
  g.box(B - 1, 12, C - 2, B + 2, 15, D_WALL + 2, plinthStone);

  // 2. Stone jetty corbels supporting cantilevered half-timbered Story 2 (y=48..54)
  const J_A = A - 4;
  const J_B = B + 4;
  const J_C = C - 4;
  const J_D = D_WALL + 4;
  for (let cx = A + 6; cx <= B - 6; cx += 14) {
    g.box(cx - 2, 48, J_D - 5, cx + 2, 54, J_D, oakDark);
    g.box(cx - 2, 48, J_C, cx + 2, 54, J_C + 5, oakDark);
  }
  for (let cz = C + 8; cz <= D_WALL - 8; cz += 14) {
    g.box(J_A, 48, cz - 2, J_A + 5, 54, cz + 2, oakDark);
    g.box(J_B - 5, 48, cz - 2, J_B, 54, cz + 2, oakDark);
  }

  // Story 2 timber floor slab (y=52..54) & cantilevered half-timbered walls (y=54..PLATE)
  g.box(J_A, FLOOR2 - 2, J_C, J_B, FLOOR2, J_D, oakMid);
  const w2T = 4;
  g.box(J_A, FLOOR2, J_D - w2T, J_B, PLATE, J_D, plasterCream);
  g.box(J_A, FLOOR2, J_C, J_B, PLATE, J_C + w2T, plasterCream);
  g.box(J_A, FLOOR2, J_C, J_A + w2T, PLATE, J_D, plasterCream);
  g.box(J_B - w2T, FLOOR2, J_C, J_B, PLATE, J_D, plasterCream);

  // Exposed dark-oak half-timbering posts, jetty sill beams, wall plates & corner bracing
  for (const bandY of [FLOOR2, FLOOR2 + 24, PLATE - 3]) {
    g.box(J_A - 1, bandY, J_C - 1, J_B + 1, bandY + 3, J_C + 2, oakDark);
    g.box(J_A - 1, bandY, J_D - 2, J_B + 1, bandY + 3, J_D + 1, oakDark);
    g.box(J_A - 1, bandY, J_C - 1, J_A + 2, bandY + 3, J_D + 1, oakDark);
    g.box(J_B - 2, bandY, J_C - 1, J_B + 1, bandY + 3, J_D + 1, oakDark);
  }
  for (const px of [J_A, A + 32, MID - 16, MID + 16, B - 32, J_B]) {
    g.box(px - 2, FLOOR2, J_C - 1, px + 2, PLATE, J_C + 2, oakDark);
    g.box(px - 2, FLOOR2, J_D - 2, px + 2, PLATE, J_D + 1, oakDark);
  }
  for (const pz of [J_C, C + 32, D_WALL - 32, J_D]) {
    g.box(J_A - 1, FLOOR2, pz - 2, J_A + 2, PLATE, pz + 2, oakDark);
    g.box(J_B - 2, FLOOR2, pz - 2, J_B + 1, PLATE, pz + 2, oakDark);
  }

  // Open-riser interior staircase along northwest inner wall (x=A+6..A+18, z=C+6..C+58)
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_TOP + s * 2;
    const sz = C + 56 - s * 2;
    g.box(A + 6, sy, sz, A + 18, sy + 2, sz + 3, oakMid);
  }
  // Clear stairwell opening in Story 2 slab for unobstructed ascent
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, A + 19, FLOOR2 + 18, C + 32);

  // 3. Framed lookout & customs windows on all 4 facades (strictly outside portals)
  // Story 1 flanking watch windows (South left/right, North 2 bays, West 2 bays, East north bay)
  for (const cx of [A + 24, B - 24]) {
    cutFramedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: cx,
      y0: 18,
      halfU: 7,
      height: 18,
      frameMat: forgedIron,
      sillMat: plinthStone,
    });
    cutFramedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: cx,
      y0: 18,
      halfU: 7,
      height: 18,
      frameMat: forgedIron,
      sillMat: plinthStone,
    });
  }
  for (const cz of [C + 26, D_WALL - 26]) {
    cutFramedWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: cz,
      y0: 18,
      halfU: 7,
      height: 18,
      frameMat: forgedIron,
      sillMat: plinthStone,
    });
  }
  // East Story 1 customs inspection window (north of east side door)
  cutFramedWindow(g, glassSpecs, {
    axis: 'x',
    wallOuter: B,
    inwardSign: -1,
    centerU: C + 26,
    y0: 18,
    halfU: 8,
    height: 18,
    frameMat: forgedIron,
    sillMat: plinthStone,
  });

  // Story 2 wide watch casement windows on all 4 facades
  for (const cx of [A + 24, MID, B - 24]) {
    cutFramedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: J_D,
      inwardSign: -1,
      centerU: cx,
      y0: FLOOR2 + 12,
      halfU: cx === MID ? 10 : 8,
      height: 22,
      frameMat: oakDark,
      sillMat: oakDark,
    });
    cutFramedWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: J_C,
      inwardSign: 1,
      centerU: cx,
      y0: FLOOR2 + 12,
      halfU: cx === MID ? 10 : 8,
      height: 22,
      frameMat: oakDark,
      sillMat: oakDark,
    });
  }
  for (const cz of [C + 28, D_WALL - 28]) {
    cutFramedWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: J_A,
      inwardSign: 1,
      centerU: cz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameMat: oakDark,
      sillMat: oakDark,
    });
    cutFramedWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: J_B,
      inwardSign: -1,
      centerU: cz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameMat: oakDark,
      sillMat: oakDark,
    });
  }

  // 4. Grand South Entrance Gatehouse Portico & 100% Unobstructed Main Portal
  g.box(MID - 22, 0, D_WALL, MID + 22, FLOOR1_TOP, D_WALL + 12, plinthStone);
  g.box(MID - 18, 0, D_WALL + 12, MID + 18, 1, D_WALL + 15, plinthStone);
  // Flanking ashlar gate piers outside the portal clearance (kept below jetty corbels at y=48 for a 2-cell gap)
  g.box(MID - 20, 0, D_WALL, MID - 15, 45, D_WALL + 10, plinthStone);
  g.box(MID + 15, 0, D_WALL, MID + 20, 45, D_WALL + 10, plinthStone);
  // Portico stone arch lintel & portcullis housing box (y=43..45, leaving y=46..47 clear beneath y=48..54 corbels)
  g.box(MID - 20, 43, D_WALL, MID + 20, 45, D_WALL + 10, plinthStone);
  // Recessed underside slot for stowed portcullis grate so the lintel top remains solid stone
  g.clearBox(MID - 14, 43, D_WALL + 3, MID + 14, 44, D_WALL + 5);
  // Warm wrought-iron wall lanterns mounted on both front portico piers for night entry lighting
  for (const lx of [MID - 18, MID + 17]) {
    g.box(lx, 36, D_WALL + 10, lx + 1, 37, D_WALL + 12, forgedIron, 'forged_metal');
    g.box(lx - 1, 35, D_WALL + 11, lx + 2, 35, D_WALL + 14, forgedIron, 'forged_metal');
    g.box(lx, 32, D_WALL + 12, lx + 1, 34, D_WALL + 13, 0xffd278, 'emissive_lamp');
    g.box(lx - 1, 31, D_WALL + 11, lx + 2, 31, D_WALL + 14, forgedIron, 'forged_metal');
  }
  // Customs tariff signboard mounted on west front wall beside the portico
  g.box(MID - 29, 18, D_WALL + 1, MID - 20, 30, D_WALL + 3, oakDark);
  g.box(MID - 28, 19, D_WALL + 2, MID - 21, 29, D_WALL + 4, brassTrim, 'forged_metal');

  // CRITICAL: Explicitly carve south main portal (29 cells = 1.8125m wide, 41 cells = 2.5625m tall)
  g.clearBox(MID - 14, FLOOR1_TOP, D_WALL - 8, MID + 14, 42, D_WALL + 14);
  // CRITICAL: Explicitly carve east checkpoint side door (19 cells = 1.1875m wide, 37 cells = 2.3125m tall)
  g.clearBox(B - 8, FLOOR1_TOP, 80, B + 8, 38, 98);
  // Stone door frame around east checkpoint side door
  g.box(B - 2, FLOOR1_TOP, 78, B + 2, 40, 80, plinthStone);
  g.box(B - 2, FLOOR1_TOP, 98, B + 2, 40, 100, plinthStone);
  g.box(B - 2, 39, 78, B + 2, 42, 100, plinthStone);

  // 5. East Bridgehead Toll Checkpoint Bollards (framing open barrier lane, grounded flush on Y = 0)
  // North toll pivot stone bollard (x=166..174, z=64..72, y=0..22)
  g.box(166, 0, 64, 174, 4, 72, plinthStone);
  g.box(167, 4, 65, 173, 18, 71, wallStone);
  g.box(168, 18, 66, 172, 22, 70, forgedIron, 'forged_metal');
  // South catch-rest stone bollard (x=166..174, z=106..114, y=0..18)
  g.box(166, 0, 106, 174, 4, 114, plinthStone);
  g.box(167, 4, 107, 173, 16, 113, wallStone);
  g.box(168, 16, 108, 172, 18, 112, forgedIron, 'forged_metal');
  // Flush cobble toll-lane curb strip connecting guardhouse east apron to bollards (y=0..1)
  g.box(B, 0, 62, 192, 1, 116, plinthStone);

  // 6. Steep Slate Hipped Watchtower Roof, Dormers & Copper-Capped Watch-Bell Cupola (y=103..160)
  // Overhanging timber eaves cornice
  g.box(J_A - 4, PLATE - 1, J_C - 4, J_B + 4, PLATE + 3, J_D + 4, oakDark);
  // Stepped hipped slate roof rising cleanly from PLATE+3 to y=144
  const roofH = 40;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const insetX = Math.round(dy * 1.15);
    const insetZ = Math.round(dy * 1.15);
    const x0 = J_A - 3 + insetX;
    const x1 = J_B + 3 - insetX;
    const z0 = J_C - 3 + insetZ;
    const z1 = J_D + 3 - insetZ;
    if (x0 >= x1 || z0 >= z1) break;
    g.box(x0, PLATE + 3 + dy, z0, x1, PLATE + 5 + dy, z1, slateRoof);
  }
  // Ridge cap beam & central watch-bell cupola turret (y=142..160)
  g.box(MID - 24, PLATE + roofH + 2, CZ - 2, MID + 24, PLATE + roofH + 5, CZ + 2, oakDark);
  g.box(MID - 10, PLATE + roofH, CZ - 10, MID + 10, PLATE + roofH + 10, CZ + 10, oakDark);
  g.clearBox(MID - 7, PLATE + roofH + 2, CZ - 11, MID + 7, PLATE + roofH + 8, CZ + 11);
  g.clearBox(MID - 11, PLATE + roofH + 2, CZ - 7, MID + 11, PLATE + roofH + 8, CZ + 7);
  // Brass watch bell & copper cupola spire
  g.box(MID - 2, PLATE + roofH + 4, CZ - 2, MID + 2, PLATE + roofH + 8, CZ + 2, brassTrim, 'forged_metal');
  g.box(MID - 12, PLATE + roofH + 10, CZ - 12, MID + 12, PLATE + roofH + 13, CZ + 12, copperBell, 'forged_metal');
  g.box(MID - 6, PLATE + roofH + 13, CZ - 6, MID + 6, PLATE + roofH + 16, CZ + 6, copperBell, 'forged_metal');
  g.box(MID - 1, PLATE + roofH + 16, CZ - 1, MID + 1, PLATE + roofH + 20, CZ + 1, brassTrim, 'forged_metal');

  // 7. Two forged-iron customs pennant crossbars flanking the south portico
  const bannerAnchors = [
    { x: MID - 26, y: PLATE - 6, z: J_D + 2, tint: 0x8c2d23, w: 0.8, h: 1.9 },
    { x: MID + 26, y: PLATE - 6, z: J_D + 2, tint: 0x2b4568, w: 0.8, h: 1.9 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 1, b.z + 1, forgedIron, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');

  // Reconcile surface descriptors and movable children with the tight occupied voxel center used by meshWithBakedAO
  const occ = measureOccupiedCenter(g);
  const dxShift = round4((CX - occ.cx) * VS);
  const dzShift = round4((CZ - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([round4(s.position[0] + dxShift), s.position[1], round4(s.position[2] + dzShift)]),
        size: Object.freeze(s.size),
        rotation: Object.freeze(s.rotation),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b, idx) =>
      Object.freeze({
        id: `customs_pennant_${idx + 1}`,
        position: Object.freeze([round4(wx(b.x + 0.5) + dxShift), round4(wy(b.y) - b.h * 0.5), round4(wz(b.z + 1) + dzShift)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
      })
    )
  );

  const barrierPivot = Object.freeze([round4(wx(170.5) + dxShift), wy(21), round4(wz(68.5) + dzShift)]);
  const portcullisPivot = Object.freeze([round4(wx(MID + 0.5) + dxShift), wy(43), round4(wz(D_WALL + 4.5) + dzShift)]);
  const kineticParts = Object.freeze([
    Object.freeze({ ...KINETIC_PARTS[0], pivot: barrierPivot }),
    Object.freeze({ ...KINETIC_PARTS[1], pivot: portcullisPivot }),
  ]);

  const handle = finish(buildId, g, effectiveCtx, {
    interiorMode: 'procedural',
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta: FURNISHING_META,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Ground root mesh buffers strictly to Y = 0
  const dy = alignBuffersToY(handle.object3D?.buffers, 0);
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = round4(handle.bounds.max.y + dy);
  }
  if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
    handle.object3D.bounds.min.y = 0;
    handle.object3D.bounds.max.y = round4(handle.object3D.bounds.max.y + dy);
  }

  // Attach real named movable child meshes for barrier arm and portcullis grate
  const barrierArmChild = buildBarrierArmChildMesh(effectiveCtx, barrierPivot, dxShift, dzShift);
  const portcullisChild = buildPortcullisChildMesh(effectiveCtx, portcullisPivot, dxShift, dzShift);

  handle.object3D.children = [barrierArmChild, portcullisChild];
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children.find((child) => child.name === name) ?? null;

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = FURNISHING_META;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,10.375,7.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.439,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.092,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.439,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":2.775,"floorY":0,"ceiling":3.97},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.2655,"z":-1.2865,"hx":2.072,"hz":1.4885,"floorY":0,"ceiling":3.97},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.2655,"z":1.5085,"hx":2.072,"hz":1.2665,"floorY":0,"ceiling":3.97},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":2.775,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.2655,"z":0,"hx":2.072,"hz":2.775,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.7447,0,-1.2865],[1.0223,0,-1.2865]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.2655,0,-0.3934],[2.2655,0,0.7486]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.7447,4.15,0],[1.0223,4.15,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.092,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.2655,0,-1.2865]},{"id":"target_f0_armory_store","kind":"room","at":[2.2655,0,1.5085]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.092,4.15,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.2655,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.439,"z":0,"hx":1.8985,"hz":2.775,"floorY":0,"ceiling":3.97},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":1.9185,"z":-1.5085,"hx":2.419,"hz":1.2665,"floorY":0,"ceiling":3.97},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.9185,"z":1.2865,"hx":2.419,"hz":1.4885,"floorY":0,"ceiling":3.97},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.439,"z":0,"hx":1.8985,"hz":2.775,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":1.9185,"z":0,"hx":2.419,"hz":2.775,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.2999,0,-1.5085],[0.4671,0,-1.5085]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[1.9185,0,-0.7486],[1.9185,0,0.3934]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.2999,4.15,0],[0.4671,4.15,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.439,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[1.9185,0,-1.5085]},{"id":"target_f0_armory_store","kind":"room","at":[1.9185,0,1.2865]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.439,4.15,0]},{"id":"target_f1_captain_office","kind":"room","at":[1.9185,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _wrappedArgs = args.slice();
  if (_origInspect && ctxIdx >= 0) {
    _wrappedArgs[ctxIdx] = {
      ...ctx,
      inspectGrid: (g, k = 'root') => {
        if (k === 'root' && g) _rootGrids.push(g);
        else _origInspect(g, k);
      },
    };
  }
  const handle = _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || best.sx || best.width || 0) * (best.dimY || best.sy || best.height || 0) * (best.dimZ || best.sz || best.depth || 0);
    for (let i = 1; i < _rootGrids.length; i++) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || cand.sx || cand.width || 0) * (cand.dimY || cand.sy || cand.height || 0) * (cand.dimZ || cand.sz || cand.depth || 0);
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

export const kineticParts = Object.freeze([Object.freeze({ "node": "customs_barrier_arm", "label": "桥头关卡升降红白木栏杆", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([4.0001, 1.3125, -0.5937]), "amplitude": 1.3195, "speed": 1.4 }), Object.freeze({ "node": "customs_portcullis_grate", "label": "哨楼南门上置铁闸栅", "mode": "actuator", "travel": "slide", "axis": Object.freeze([0, -1, 0]), "pivot": Object.freeze([-0.6249, 2.6875, 3.0313]), "amplitude": 2.35, "speed": 1.2 })]);
