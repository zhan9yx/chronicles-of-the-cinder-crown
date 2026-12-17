/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/r18_c9_fpt_counterweight_winch_tower.js
 * Phase 2 Part B R18 Rework — Freeport Counterweight Winch Tower (`c9_fpt_counterweight_winch_tower`).
 *
 * Key rework guarantees:
 *   - Unobstructed south harbor freight portal carved cleanly via `g.clearBox(...)` (clear width 2.2656m >= 0.90m,
 *     clear height 2.7344m >= 1.95m), with ZERO glass panes or collision blockers in any passage.
 *   - Pure empty walkable 3-story harbor tower shell grounded flush on Y = 0 (`bufMinY = 0`, `groundOffsetY = 0`),
 *     with coursed granite masonry, rear open counterweight guide shaft, cantilevered timber hoist jib & roof
 *     pulley gantry, four-sided industrial window relief, and zero baked crates, barrels, or interior clutter.
 *   - Two real named movable child meshes (`winch_tower_cable_drum` spoked iron cable drum and
 *     `winch_tower_counterweight_block` iron-banded vertical granite counterweight) attached to `handle.object3D`,
 *     resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_counterweight_winch_tower';

const VS = 5 / 64; // 0.078125m
const W = 164;
const H = 178;
const D = 172;
const CX = W * 0.5;
const CZ = D * 0.5;

const A = 26;
const B = 138;
const C = 34;
const D_WALL = 130;
const MID = Math.floor((A + B) / 2); // 82

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.15625m
const FLOOR2 = 44; // 3.4375m (story 1 clear height 40 cells = 3.125m)
const FLOOR3 = 86; // 6.71875m (story 2 clear height 40 cells = 3.125m)
const PLATE = 126; // 9.84375m (story 3 clear height 38 cells = 2.96875m)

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
  floor3: FLOOR3,
  plate: PLATE,
  stories: 3,
});

export const spec = Object.freeze({
  id: entryId,
  name: '配重绞盘塔',
  nameEn: 'Freeport Counterweight Winch Tower',
  shortName: 'counterweight_winch_tower',
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'building',
  stories: 3,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(20), y: 0, z: wz(12) }),
    max: Object.freeze({ x: wx(144), y: wy(174), z: wz(162) }),
  }),
  lore: '大自由港码头核心的三层石砌工业配重绞盘塔，四向花岗岩塔身与阶梯扶壁紧贴地面，南向设高阔货运门洞与屋顶挑出木吊臂滑轮架，北侧外置竖井导轨悬吊可升降铁箍配重石块，二层内置锻铁绞盘卷筒。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'freeport',
    'winch_tower',
    'counterweight',
    'harbor_industrial',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.125m
const STORY2_H = round4((FLOOR3 - 2 - FLOOR2) * VS); // 3.125m
const STORY3_H = round4((PLATE - 2 - FLOOR3) * VS); // 2.9688m
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 10) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 10) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(29 * VS), // 2.2656m >= 0.90m
    heightM: round4(35 * VS), // 2.7344m >= 1.95m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层货运装卸过厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层齿轮绞盘动力室',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 3,
      name: '三层吊臂滑轮控制阁',
      floorId: 2,
      floorY: wy(FLOOR3),
      ceiling: STORY3_H,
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

const SOUTH_Z = wz(D_WALL + 8);
const SOUTH_APP_Z = wz(D_WALL + 18);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_winch_harbor_portal',
    actionId: 'enter_counterweight_winch_tower',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_Z],
    approach: [wx(MID), 0, SOUTH_APP_Z],
    exit: [wx(MID), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_winch_drum_control',
    actionId: 'operate_winch_cable_drum',
    role: 'control',
    contact: [wx(MID - 14), wy(FLOOR2), wz(98)],
    approach: [wx(MID - 14), wy(FLOOR2), wz(108)],
    exit: [wx(MID - 14), wy(FLOOR2), wz(108)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_counterweight_control',
    actionId: 'release_counterweight_block',
    role: 'control',
    contact: [wx(MID + 14), wy(FLOOR3), wz(50)],
    approach: [wx(MID + 14), wy(FLOOR3), wz(60)],
    exit: [wx(MID + 14), wy(FLOOR3), wz(60)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_harbor_tonnage_plaque',
    actionId: 'read_winch_tonnage_manifest',
    role: 'text',
    contact: [wx(MID - 22), 0, SOUTH_Z],
    approach: [wx(MID - 22), 0, SOUTH_APP_Z],
    exit: [wx(MID - 22), 0, SOUTH_APP_Z],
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
    node: 'winch_tower_cable_drum',
    label: '二层锻铁重型缆绳绞盘卷筒',
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(MID), wy(56), wz(84)]),
    minAngleRad: 0,
    maxAngleRad: round4(Math.PI * 2),
  }),
  Object.freeze({
    node: 'winch_tower_counterweight_block',
    label: '北侧外置竖井升降配重石块',
    mode: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(MID), wy(74), wz(23)]),
    minOffsetM: -4.0,
    maxOffsetM: 3.4,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'winch_tower_harbor_portal',
      kind: 'door',
      socket: 'socket_winch_harbor_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'winch_drum_brake_lever',
      kind: 'control',
      socket: 'socket_winch_drum_control',
      node: 'winch_tower_cable_drum',
      at: Object.freeze([wx(MID - 14), wy(FLOOR2 + 12), wz(88)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'counterweight_shaft_release',
      kind: 'control',
      socket: 'socket_counterweight_control',
      node: 'winch_tower_counterweight_block',
      at: Object.freeze([wx(MID + 14), wy(FLOOR3 + 12), wz(44)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'harbor_tonnage_plaque_text',
      kind: 'text',
      socket: 'socket_harbor_tonnage_plaque',
      at: Object.freeze([wx(MID - 22), wy(20), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coursedGranite(lowHex, highHex) {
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

function cutIndustrialWindow(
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
    ironMat,
    sillMat,
    tint = 0xc2d9e4,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 1, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 1, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const sillOut = wallOuter - inwardSign * 2;
  const mullionPlane = wallOuter + inwardSign * 1;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillMat);
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 2, Math.max(sillOut, wallOuter), sillMat);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, ironMat, 'forged_metal');
    g.box(u0, y0 + Math.floor(height * 0.5), mullionPlane, u1, y0 + Math.floor(height * 0.5), mullionPlane, ironMat, 'forged_metal');

    glassSpecs.push({
      position: [wx(centerU + 0.5), wy(y0 + height * 0.5), wz(wallOuter + inwardSign * 2.2 + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(sillOut, wallOuter), y0 + height + 2, u1 + 2, sillMat);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, ironMat, 'forged_metal');
    g.box(mullionPlane, y0 + Math.floor(height * 0.5), u0, mullionPlane, y0 + Math.floor(height * 0.5), u1, ironMat, 'forged_metal');

    glassSpecs.push({
      position: [wx(wallOuter + inwardSign * 2.2 + 0.5), wy(y0 + height * 0.5), wz(centerU + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, round4(Math.PI * 0.5), 0],
      tint,
    });
  }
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

function buildCableDrumChildMesh(effectiveCtx) {
  const name = 'winch_tower_cable_drum';
  const dg = grid(26, 14, 14, VS);
  const iron = 0x2a3038;
  const oak = 0x5c3e26;
  const rope = 0xa38758;
  const brass = 0xc99c42;

  // Heavy oak & coiled hemp-rope cable drum core
  dg.box(5, 3, 3, 21, 11, 11, rope);
  dg.box(1, 6, 6, 25, 8, 8, iron, 'forged_metal');
  // Twin forged-iron gear flanges
  dg.box(3, 1, 1, 5, 13, 13, iron, 'forged_metal');
  dg.box(21, 1, 1, 23, 13, 13, iron, 'forged_metal');
  // Oak spoked brake wheel & brass pawl hub
  dg.box(23, 4, 2, 25, 10, 12, oak);
  dg.box(24, 5, 5, 26, 9, 9, brass, 'forged_metal');

  const subHandle = finish(name, dg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(MID);
  const ty = wy(50);
  const tz = wz(84);
  for (const buf of buffers) {
    buf.name = name;
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += tx;
      pos[i + 1] += ty;
      pos[i + 2] += tz;
    }
  }

  return {
    name,
    buffers,
    children: [],
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function buildCounterweightBlockChildMesh(effectiveCtx) {
  const name = 'winch_tower_counterweight_block';
  const cg = grid(14, 20, 14, VS);
  const granite = 0x626872;
  const iron = 0x262b32;
  const brass = 0xc99c42;

  // Cut granite ballast block bound by heavy forged-iron straps & top shackle eye
  cg.box(2, 1, 2, 12, 17, 12, granite);
  cg.box(1, 3, 1, 13, 5, 13, iron, 'forged_metal');
  cg.box(1, 13, 1, 13, 15, 13, iron, 'forged_metal');
  cg.box(5, 17, 5, 9, 20, 9, iron, 'forged_metal');
  cg.box(6, 18, 6, 8, 19, 8, brass, 'forged_metal');

  const subHandle = finish(name, cg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(MID);
  const ty = wy(64);
  const tz = wz(23);
  for (const buf of buffers) {
    buf.name = name;
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += tx;
      pos[i + 1] += ty;
      pos[i + 2] += tz;
    }
  }

  return {
    name,
    buffers,
    children: [],
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

export function build(idOrThree = entryId, ctx = {}) {
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = grid(W, H, D, VS);

  const plinthGranite = coursedGranite(0x555c66, 0x6c7480);
  const towerStone = coursedGranite(0x888f96, 0xa2a9b0);
  const floorStone = 0x7b818a;
  const oakDark = 0x452e1d;
  const oakMain = 0x694a30;
  const forgedIron = 0x262b32;
  const slateRoof = slateBand(0x3a4a5c);
  const copperTrim = 0x4a806d;
  const brassAccent = 0xc99c42;

  const glassSpecs = [];

  // 1. Grounded Harbor Granite Plinth & Story 1 Floor Slab flush on Y = 0 (y=0..2)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, plinthGranite);
  g.box(A + 4, 1, C + 4, B - 4, FLOOR1_TOP, D_WALL - 4, floorStone);

  // 3-Story Harbor Stone Tower Perimeter Walls (y=0..PLATE)
  const wallT = 5;
  g.box(A, 0, D_WALL - wallT, B, PLATE, D_WALL, towerStone);
  g.box(A, 0, C, B, PLATE, C + wallT, towerStone);
  g.box(A, 0, C, A + wallT, PLATE, D_WALL, towerStone);
  g.box(B - wallT, 0, C, B, PLATE, D_WALL, towerStone);

  // Stepped corner buttress piers & stone stringcourses on all 4 facades
  for (const [px, pz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(px - 5, 0, pz - 5, px + 5, 16, pz + 5, plinthGranite);
    g.box(px - 4, 16, pz - 4, px + 4, FLOOR2, pz + 4, plinthGranite);
    g.box(px - 3, FLOOR2, pz - 3, px + 3, PLATE + 2, pz + 3, plinthGranite);
  }
  for (const bandY of [14, FLOOR2 - 2, FLOOR3 - 2, PLATE - 3]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 3, C + 1, plinthGranite);
    g.box(A - 2, bandY, D_WALL - 1, B + 2, bandY + 3, D_WALL + 2, plinthGranite);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 3, D_WALL + 2, plinthGranite);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 3, D_WALL + 2, plinthGranite);
  }

  // 2. Story 2 & Story 3 Pure Empty Timber Floor Slabs + Internal Corner Staircase
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT, FLOOR2, D_WALL - wallT, oakMain);
  g.box(A + wallT, FLOOR3 - 2, C + wallT, B - wallT, FLOOR3, D_WALL - wallT, oakMain);
  // Flight 1: Story 1 -> Story 2 along west inner wall (x=A+6..A+17, z=C+10..C+52)
  for (let s = 0; s < 21; s += 1) {
    const sy = FLOOR1_TOP + s * 2;
    const sz = C + 52 - s * 2;
    g.box(A + 6, sy, sz, A + 17, sy + 2, sz + 3, oakDark);
  }
  g.clearBox(A + 5, FLOOR2 - 2, C + 8, A + 18, FLOOR2 + 16, C + 34);
  // Flight 2: Story 2 -> Story 3 along east inner wall (x=B-17..B-6, z=C+10..C+52)
  for (let s = 0; s < 21; s += 1) {
    const sy = FLOOR2 + s * 2;
    const sz = C + 52 - s * 2;
    g.box(B - 17, sy, sz, B - 6, sy + 2, sz + 3, oakDark);
  }
  g.clearBox(B - 18, FLOOR3 - 2, C + 8, B - 5, FLOOR3 + 16, C + 34);

  // 3. Rear External Stone-Framed Counterweight Guide Shaft (grounded flush on Y = 0, z=12..C)
  // Heavy granite shaft floor pad & flanking vertical guide piers (y=0..150)
  g.box(MID - 16, 0, 12, MID + 16, 4, C, plinthGranite);
  g.box(MID - 16, 4, 14, MID - 10, 148, C, plinthGranite);
  g.box(MID + 10, 4, 14, MID + 16, 148, C, plinthGranite);
  // Vertical forged-iron guide rails inside the open counterweight shaft
  g.box(MID - 10, 4, 21, MID - 9, 146, 25, forgedIron, 'forged_metal');
  g.box(MID + 9, 4, 21, MID + 10, 146, 25, forgedIron, 'forged_metal');
  // Periodic iron tie-bars spanning the rear exterior of the shaft
  for (const ty of [24, 56, 88, 120, 144]) {
    g.box(MID - 12, ty, 14, MID + 12, ty + 2, 16, forgedIron, 'forged_metal');
  }
  // Explicitly clear the vertical counterweight shaft cavity via g.clearBox
  g.clearBox(MID - 8, 4, 16, MID + 8, 146, C - 1);
  // Top counterweight sheave cap beam spanning above the shaft (y=146..152)
  g.box(MID - 16, 146, 14, MID + 16, 152, C + 2, oakDark);

  // 4. Deep Industrial Windows on All 4 Facades (strictly clear of ground freight portal)
  // East & West facades: 2 windows per story across Stories 1, 2, 3
  for (const cz of [C + 26, D_WALL - 26]) {
    for (const [wallOuter, inwardSign] of [
      [A, 1],
      [B, -1],
    ]) {
      for (const y0 of [16, FLOOR2 + 12, FLOOR3 + 10]) {
        cutIndustrialWindow(g, glassSpecs, {
          axis: 'x',
          wallOuter,
          inwardSign,
          centerU: cz,
          y0,
          halfU: 7,
          height: 18,
          ironMat: forgedIron,
          sillMat: plinthGranite,
        });
      }
    }
  }
  // North facade flanking the counterweight shaft (Stories 2 & 3)
  for (const cx of [A + 22, B - 22]) {
    for (const y0 of [FLOOR2 + 12, FLOOR3 + 10]) {
      cutIndustrialWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: C,
        inwardSign: 1,
        centerU: cx,
        y0,
        halfU: 6,
        height: 18,
        ironMat: forgedIron,
        sillMat: plinthGranite,
      });
    }
  }
  // South harbor facade Story 2 & Story 3 flanking windows (high above ground portal)
  for (const cx of [A + 22, B - 22]) {
    for (const y0 of [FLOOR2 + 12, FLOOR3 + 10]) {
      cutIndustrialWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: D_WALL,
        inwardSign: -1,
        centerU: cx,
        y0,
        halfU: 6,
        height: 18,
        ironMat: forgedIron,
        sillMat: plinthGranite,
      });
    }
  }
  // Central Story 2 & Story 3 cargo-hatch timber dispatch openings on South harbor face
  g.clearBox(MID - 10, FLOOR2 + 4, D_WALL - 6, MID + 10, FLOOR2 + 30, D_WALL + 2);
  g.box(MID - 12, FLOOR2 + 2, D_WALL, MID + 12, FLOOR2 + 4, D_WALL + 4, oakDark);
  g.clearBox(MID - 10, FLOOR3 + 4, D_WALL - 6, MID + 10, FLOOR3 + 30, D_WALL + 2);
  g.box(MID - 12, FLOOR3 + 2, D_WALL, MID + 12, FLOOR3 + 4, D_WALL + 4, oakDark);

  // 5. South Harbor Freight Entrance Portal (100% Unobstructed: 2.2656m wide x 2.7344m tall)
  g.box(MID - 20, 0, D_WALL, MID + 20, FLOOR1_TOP, D_WALL + 10, plinthGranite);
  g.box(MID - 17, 0, D_WALL + 10, MID + 17, 1, D_WALL + 13, plinthGranite);
  // Harbor tonnage & tariff brass-framed plaque beside the freight portal
  g.box(MID - 27, 14, D_WALL, MID - 18, 26, D_WALL + 2, oakDark);
  g.box(MID - 26, 15, D_WALL + 1, MID - 19, 25, D_WALL + 3, brassAccent, 'forged_metal');

  // CRITICAL: Explicitly carve the south freight portal cleanly via g.clearBox
  g.clearBox(MID - 14, FLOOR1_TOP, D_WALL - 8, MID + 14, 36, D_WALL + 14);
  // Dressed granite surround strictly outside the cleared portal
  g.box(MID - 17, FLOOR1_TOP, D_WALL - 2, MID - 15, 38, D_WALL + 2, plinthGranite);
  g.box(MID + 15, FLOOR1_TOP, D_WALL - 2, MID + 17, 38, D_WALL + 2, plinthGranite);
  g.box(MID - 17, 37, D_WALL - 2, MID + 17, 40, D_WALL + 2, plinthGranite);

  // 6. Hipped Slate Harbor Roof, Projecting Timber Hoist Jib & Pulley Gantry (y=124..174)
  g.box(A - 4, PLATE - 1, C - 4, B + 4, PLATE + 3, D_WALL + 4, oakDark);
  const roofH = 42;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const inset = Math.round(dy * 1.15);
    const x0 = A - 3 + inset;
    const x1 = B + 3 - inset;
    const z0 = C - 3 + inset;
    const z1 = D_WALL + 3 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    g.box(x0, PLATE + 3 + dy, z0, x1, PLATE + 5 + dy, z1, slateRoof);
  }
  // Copper roof ridge cap & harbor weathervane finial
  g.box(MID - 10, PLATE + roofH + 2, CZ - 6, MID + 10, PLATE + roofH + 6, CZ + 6, copperTrim);
  g.box(MID - 1, PLATE + roofH + 6, CZ - 1, MID + 1, PLATE + roofH + 14, CZ + 1, brassAccent, 'forged_metal');

  // Projecting south timber-and-iron hoist jib beam & pulley housing dormer (z=D_WALL..162)
  g.box(MID - 10, PLATE + 2, D_WALL - 4, MID + 10, PLATE + 24, D_WALL + 12, oakDark);
  g.clearBox(MID - 7, PLATE + 4, D_WALL - 2, MID + 7, PLATE + 18, D_WALL + 13);
  g.box(MID - 12, PLATE + 22, D_WALL - 4, MID + 12, PLATE + 26, D_WALL + 14, copperTrim);
  // Heavy cantilevered oak hoist boom projecting out to z=162
  g.box(MID - 4, PLATE + 14, D_WALL - 6, MID + 4, PLATE + 20, 162, oakDark);
  // Twin diagonal timber knee struts bracing the cantilevered hoist boom
  for (let k = 0; k < 14; k += 1) {
    g.box(MID - 4, PLATE - 2 + k, D_WALL + k * 2, MID - 2, PLATE + 1 + k, D_WALL + 3 + k * 2, oakMain);
    g.box(MID + 2, PLATE - 2 + k, D_WALL + k * 2, MID + 4, PLATE + 1 + k, D_WALL + 3 + k * 2, oakMain);
  }
  // Forged-iron terminal sheave pulley frame at jib tip (z=156..162)
  g.box(MID - 5, PLATE + 10, 156, MID + 5, PLATE + 21, 162, forgedIron, 'forged_metal');
  g.clearBox(MID - 2, PLATE + 11, 157, MID + 2, PLATE + 15, 161);
  g.box(MID - 2, PLATE + 12, 158, MID + 2, PLATE + 15, 160, brassAccent, 'forged_metal');

  // 7. Two Freeport harbor sail banners flanking the south harbor facade
  const bannerAnchors = [
    { x: A + 22, y: FLOOR3 - 4, z: D_WALL + 3, tint: 0x224c75, w: 0.9, h: 2.3 },
    { x: B - 22, y: FLOOR3 - 4, z: D_WALL + 3, tint: 0xb87b2e, w: 0.9, h: 2.3 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 1, b.z + 1, forgedIron, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze(s.position),
        size: Object.freeze(s.size),
        rotation: Object.freeze(s.rotation),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b, idx) =>
      Object.freeze({
        id: `winch_tower_banner_${idx + 1}`,
        position: Object.freeze([wx(b.x), wy(b.y) - b.h * 0.5, wz(b.z + 1)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
      })
    )
  );

  const handle = finish(buildId, g, effectiveCtx, {
    interiorMode: 'procedural',
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta: FURNISHING_META,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: KINETIC_PARTS,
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

  // Attach real named movable child meshes for cable drum and counterweight block
  const cableDrumChild = buildCableDrumChildMesh(effectiveCtx);
  const counterweightChild = buildCounterweightBlockChildMesh(effectiveCtx);

  handle.object3D.children = [cableDrumChild, counterweightChild];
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
  handle.kineticParts = KINETIC_PARTS;

  return handle;
}
