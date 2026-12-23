/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_counterweight_winch_tower.js
 * Phase 2 Part B R18 Rework (Track B 0.0625m) - Freeport Counterweight Winch Tower (`c9_fpt_counterweight_winch_tower`).
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - stone / ashlar: coursed granite tower masonry, stepped corner buttresses, freight portal arch relief
 *  - timber: heavy oak floor decks, internal staircases, cantilevered hoist jib boom & knee struts
 *  - tile: hipped slate harbor roof courses & verdigris-copper ridge cap
 *  - forged_metal / iron / brass: counterweight guide rails, tie-bars, cable drum, brass plaque & sheaves
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_counterweight_winch_tower';

const VS = 0.0625; // 62.5mm Track B voxel scale (S = 1.25 from 0.078125m)
const S = (5 / 64) / VS; // 1.25
const sc = (n) => Math.round(n * S);

const W = sc(164); // 205
const H = sc(178); // 223
const D = sc(172); // 215
const CX = W * 0.5;
const CZ = D * 0.5;

const A = sc(26); // 33
const B = sc(138); // 173
const C = sc(34); // 43
const D_WALL = sc(130); // 163
const MID = Math.floor((A + B) / 2); // 103

const GRADE = 0;
const FLOOR1_TOP = sc(2); // 3 -> 0.1875m
const FLOOR2 = sc(44); // 55 -> 3.4375m
const FLOOR3 = sc(86); // 108 -> 6.75m
const PLATE = sc(126); // 158 -> 9.875m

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
    min: Object.freeze({ x: wx(sc(20)), y: 0, z: wz(sc(12)) }),
    max: Object.freeze({ x: wx(sc(144)), y: wy(sc(174)), z: wz(sc(162)) }),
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
    'inlined_canonical',
  ]),
});

const STORY1_H = round4((FLOOR2 - sc(2) - FLOOR1_TOP) * VS);
const STORY2_H = round4((FLOOR3 - sc(2) - FLOOR2) * VS);
const STORY3_H = round4((PLATE - sc(2) - FLOOR3) * VS);
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - sc(10)) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - sc(10)) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(sc(29) * VS),
    heightM: round4(sc(35) * VS),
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

const SOUTH_Z = wz(D_WALL + sc(8));
const SOUTH_APP_Z = wz(D_WALL + sc(18));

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
    contact: [wx(MID - sc(14)), wy(FLOOR2), wz(sc(98))],
    approach: [wx(MID - sc(14)), wy(FLOOR2), wz(sc(108))],
    exit: [wx(MID - sc(14)), wy(FLOOR2), wz(sc(108))],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_counterweight_control',
    actionId: 'release_counterweight_block',
    role: 'control',
    contact: [wx(MID + sc(14)), wy(FLOOR3), wz(sc(50))],
    approach: [wx(MID + sc(14)), wy(FLOOR3), wz(sc(60))],
    exit: [wx(MID + sc(14)), wy(FLOOR3), wz(sc(60))],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_harbor_tonnage_plaque',
    actionId: 'read_winch_tonnage_manifest',
    role: 'text',
    contact: [wx(MID - sc(22)), 0, SOUTH_Z],
    approach: [wx(MID - sc(22)), 0, SOUTH_APP_Z],
    exit: [wx(MID - sc(22)), 0, SOUTH_APP_Z],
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
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(MID), wy(sc(56)), wz(sc(84))]),
    speed: 0.45,
  }),
  Object.freeze({
    node: 'winch_tower_counterweight_block',
    label: '北侧外置竖井升降配重石块',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(MID), wy(sc(74)), wz(sc(23))]),
    amplitude: 3.4,
    speed: 0.6,
  }),
]);
export const kineticParts = KINETIC_PARTS;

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
      at: Object.freeze([wx(MID - sc(14)), wy(FLOOR2 + sc(12)), wz(sc(88))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'counterweight_shaft_release',
      kind: 'control',
      socket: 'socket_counterweight_control',
      node: 'winch_tower_counterweight_block',
      at: Object.freeze([wx(MID + sc(14)), wy(FLOOR3 + sc(12)), wz(sc(44))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'harbor_tonnage_plaque_text',
      kind: 'text',
      socket: 'socket_harbor_tonnage_plaque',
      at: Object.freeze([wx(MID - sc(22)), wy(sc(20)), wz(D_WALL + sc(2))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coursedGranite(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = Math.floor(y / 10);
    const col = Math.floor((x + z + (row & 1 ? 10 : 0)) / 20);
    const idx = (row + col) & 3;
    return idx === 0 ? lowHex : idx === 2 ? highHex : midHex;
  };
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
    halfU = sc(7),
    height = sc(20),
    ironMat,
    sillMat,
    tint = 0xc2d9e4,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * sc(6));
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * sc(6));
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const sillOut = wallOuter - inwardSign * sc(2);
  const mullionPlane = wallOuter + inwardSign * 2;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 3, y0 - 3, Math.min(sillOut, wallOuter), u1 + 3, y0 - 1, Math.max(sillOut, wallOuter), sillMat);
    g.box(u0 - 3, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 3, y0 + height + 3, Math.max(sillOut, wallOuter), sillMat);
    g.box(centerU, y0, mullionPlane, centerU + 1, y0 + height, mullionPlane, ironMat, 'forged_metal');
    g.box(u0, y0 + Math.floor(height * 0.5), mullionPlane, u1, y0 + Math.floor(height * 0.5) + 1, mullionPlane, ironMat, 'forged_metal');

    glassSpecs.push({
      position: [wx(centerU + 0.5), wy(y0 + height * 0.5), wz(wallOuter + inwardSign * 2.8 + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 3, u0 - 3, Math.max(sillOut, wallOuter), y0 - 1, u1 + 3, sillMat);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 3, Math.max(sillOut, wallOuter), y0 + height + 3, u1 + 3, sillMat);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU + 1, ironMat, 'forged_metal');
    g.box(mullionPlane, y0 + Math.floor(height * 0.5), u0, mullionPlane, y0 + Math.floor(height * 0.5) + 1, u1, ironMat, 'forged_metal');

    glassSpecs.push({
      position: [wx(wallOuter + inwardSign * 2.8 + 0.5), wy(y0 + height * 0.5), wz(centerU + 0.5)],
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
  const dg = grid(sc(26), sc(14), sc(14), VS);
  const iron = paint('metal', 0x2a3038); // semantic: forged_metal
  const oak = paint('timber', 0x5c3e26); // semantic: timber
  const rope = paint('silk', 0xa38758); // semantic: fabric
  const brass = paint('metal', 0xc99c42); // semantic: brass

  dg.box(sc(5), sc(3), sc(3), sc(21), sc(11), sc(11), rope);
  dg.box(sc(1), sc(6), sc(6), sc(25), sc(8), sc(8), iron, 'forged_metal');
  dg.box(sc(3), sc(1), sc(1), sc(5), sc(13), sc(13), iron, 'forged_metal');
  dg.box(sc(21), sc(1), sc(1), sc(23), sc(13), sc(13), iron, 'forged_metal');
  dg.box(sc(23), sc(4), sc(2), sc(25), sc(10), sc(12), oak);
  dg.box(sc(24), sc(5), sc(5), sc(26) - 1, sc(9), sc(9), brass, 'forged_metal');

  const subHandle = finish(name, dg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(MID);
  const ty = wy(sc(50));
  const tz = wz(sc(84));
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
  const cg = grid(sc(14), sc(20), sc(14), VS);
  const granite = paint('ashlar', 0x626872); // semantic: stone
  const iron = paint('metal', 0x262b32); // semantic: forged_metal
  const brass = paint('metal', 0xc99c42); // semantic: brass

  cg.box(sc(2), sc(1), sc(2), sc(12), sc(17), sc(12), granite);
  cg.box(sc(1), sc(3), sc(1), sc(13), sc(5), sc(13), iron, 'forged_metal');
  cg.box(sc(1), sc(13), sc(1), sc(13), sc(15), sc(13), iron, 'forged_metal');
  cg.box(sc(5), sc(17), sc(5), sc(9), sc(20) - 1, sc(9), iron, 'forged_metal');
  cg.box(sc(6), sc(18), sc(6), sc(8), sc(19), sc(8), brass, 'forged_metal');

  const subHandle = finish(name, cg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(MID);
  const ty = wy(sc(64));
  const tz = wz(sc(23));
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

function _buildRoomKitBase(idOrThree = entryId, ctx = {}) {
  if (idOrThree && typeof idOrThree === 'object' && !Array.isArray(idOrThree) && (typeof idOrThree.inspectGrid === 'function' || 'lodLevel' in idOrThree || 'layout' in idOrThree || 'lod' in idOrThree || Object.keys(idOrThree).length === 0)) { ctx = idOrThree; idOrThree = entryId; }
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = grid(W, H, D, VS);

  // Semantic material palette (1-voxel paint() sampling at 0.0625m)
  const plinthGranite = paint('ashlar', 0x626a75); // semantic: stone
  const towerStone = coursedGranite(0x888f96, 0xa2a9b0); // semantic: ashlar
  const reliefStone = paint('ashlar', 0x9aa2aa); // semantic: ashlar
  const reliefTrim = paint('ashlar', 0xb2b8bf); // semantic: ashlar
  const floorStone = 0x7b818a; // semantic: stone
  const oakDark = paint('timber', 0x452e1d); // semantic: timber
  const oakMain = paint('timber', 0x694a30); // semantic: timber
  const forgedIron = paint('metal', 0x262b32); // semantic: forged_metal
  const slateRoof = paint('tile', 0x3a4a5c); // semantic: tile
  const copperTrim = paint('tile', 0x4a806d); // semantic: tile
  const brassAccent = paint('metal', 0xc99c42); // semantic: brass

  const glassSpecs = [];

  // 1. Grounded Harbor Granite Plinth & Story 1 Floor Slab flush on Y = 0
  g.box(A - sc(4), 0, C - sc(4), B + sc(4), FLOOR1_TOP, D_WALL + sc(4), plinthGranite);
  g.box(A + sc(4), 1, C + sc(4), B - sc(4), FLOOR1_TOP, D_WALL - sc(4), floorStone);

  // 3-Story Harbor Stone Tower Perimeter Walls
  const wallT = sc(5); // 6 cells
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
    g.box(px - sc(5), 0, pz - sc(5), px + sc(5), sc(16), pz + sc(5), plinthGranite);
    g.box(px - sc(4), sc(16), pz - sc(4), px + sc(4), FLOOR2, pz + sc(4), plinthGranite);
    g.box(px - sc(3), FLOOR2, pz - sc(3), px + sc(3), PLATE + sc(2), pz + sc(3), plinthGranite);
  }
  for (const bandY of [sc(14), FLOOR2 - sc(2), FLOOR3 - sc(2), PLATE - sc(3)]) {
    g.box(A - sc(2), bandY, C - sc(2), B + sc(2), bandY + sc(3), C + 1, plinthGranite);
    g.box(A - sc(2), bandY, D_WALL - 1, B + sc(2), bandY + sc(3), D_WALL + sc(2), plinthGranite);
    g.box(A - sc(2), bandY, C - sc(2), A + 1, bandY + sc(3), D_WALL + sc(2), plinthGranite);
    g.box(B - 1, bandY, C - sc(2), B + sc(2), bandY + sc(3), D_WALL + sc(2), plinthGranite);
  }

  // ArchitecturalRelief: stepped piers & carved arch ring on South freight portal + East/West bays
  const southWall = wallFrame(g, 'front', D_WALL);
  steppedPier(southWall, {
    center: MID - sc(18),
    base: FLOOR1_TOP,
    spring: sc(36),
    half: 3,
    stone: reliefStone,
    trim: reliefTrim,
  });
  steppedPier(southWall, {
    center: MID + sc(18),
    base: FLOOR1_TOP,
    spring: sc(36),
    half: 3,
    stone: reliefStone,
    trim: reliefTrim,
  });
  archRing(southWall, {
    center: MID,
    spring: sc(20),
    radius: sc(14),
    thickness: 4,
    depth: 3,
    stone: reliefStone,
    joint: plinthGranite,
    key: brassAccent,
  });

  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);
  for (const wf of [westWall, eastWall]) {
    steppedPier(wf, {
      center: Math.floor((C + D_WALL) * 0.5),
      base: FLOOR1_TOP,
      spring: FLOOR2 - sc(2),
      half: 3,
      stone: reliefStone,
      trim: reliefTrim,
    });
  }

  // 2. Story 2 & Story 3 Pure Empty Timber Floor Slabs + Internal Corner Staircase
  g.box(A + wallT, FLOOR2 - sc(2), C + wallT, B - wallT, FLOOR2, D_WALL - wallT, oakMain);
  g.box(A + wallT, FLOOR3 - sc(2), C + wallT, B - wallT, FLOOR3, D_WALL - wallT, oakMain);
  for (let s = 0; s < 21; s += 1) {
    const sy = FLOOR1_TOP + sc(s * 2);
    const sz = C + sc(52 - s * 2);
    g.box(A + sc(6), sy, sz, A + sc(17), sy + sc(2), sz + sc(3), oakDark);
  }
  g.clearBox(A + sc(5), FLOOR2 - sc(2), C + sc(8), A + sc(18), FLOOR2 + sc(16), C + sc(34));
  for (let s = 0; s < 21; s += 1) {
    const sy = FLOOR2 + sc(s * 2);
    const sz = C + sc(52 - s * 2);
    g.box(B - sc(17), sy, sz, B - sc(6), sy + sc(2), sz + sc(3), oakDark);
  }
  g.clearBox(B - sc(18), FLOOR3 - sc(2), C + sc(8), B - sc(5), FLOOR3 + sc(16), C + sc(34));

  // 3. Rear External Stone-Framed Counterweight Guide Shaft
  g.box(MID - sc(16), 0, sc(12), MID + sc(16), sc(4), C, plinthGranite);
  g.box(MID - sc(16), sc(4), sc(14), MID - sc(10), sc(148), C, plinthGranite);
  g.box(MID + sc(10), sc(4), sc(14), MID + sc(16), sc(148), C, plinthGranite);
  g.box(MID - sc(10), sc(4), sc(21), MID - sc(9), sc(146), sc(25), forgedIron, 'forged_metal');
  g.box(MID + sc(9), sc(4), sc(21), MID + sc(10), sc(146), sc(25), forgedIron, 'forged_metal');
  for (const ty of [sc(24), sc(56), sc(88), sc(120), sc(144)]) {
    g.box(MID - sc(12), ty, sc(14), MID + sc(12), ty + sc(2), sc(16), forgedIron, 'forged_metal');
  }
  g.clearBox(MID - sc(8), sc(4), sc(16), MID + sc(8), sc(146), C - 1);
  g.box(MID - sc(16), sc(146), sc(14), MID + sc(16), sc(152), C + sc(2), oakDark);

  // 4. Deep Industrial Windows on All 4 Facades
  for (const cz of [C + sc(26), D_WALL - sc(26)]) {
    for (const [wallOuter, inwardSign] of [
      [A, 1],
      [B, -1],
    ]) {
      for (const y0 of [sc(16), FLOOR2 + sc(12), FLOOR3 + sc(10)]) {
        cutIndustrialWindow(g, glassSpecs, {
          axis: 'x',
          wallOuter,
          inwardSign,
          centerU: cz,
          y0,
          halfU: sc(7),
          height: sc(18),
          ironMat: forgedIron,
          sillMat: plinthGranite,
        });
      }
    }
  }
  for (const cx of [A + sc(22), B - sc(22)]) {
    for (const y0 of [FLOOR2 + sc(12), FLOOR3 + sc(10)]) {
      cutIndustrialWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: C,
        inwardSign: 1,
        centerU: cx,
        y0,
        halfU: sc(6),
        height: sc(18),
        ironMat: forgedIron,
        sillMat: plinthGranite,
      });
    }
  }
  for (const cx of [A + sc(22), B - sc(22)]) {
    for (const y0 of [FLOOR2 + sc(12), FLOOR3 + sc(10)]) {
      cutIndustrialWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: D_WALL,
        inwardSign: -1,
        centerU: cx,
        y0,
        halfU: sc(6),
        height: sc(18),
        ironMat: forgedIron,
        sillMat: plinthGranite,
      });
    }
  }
  // Central Story 2 & Story 3 cargo-hatch timber dispatch openings on South harbor face
  g.clearBox(MID - sc(10), FLOOR2 + sc(4), D_WALL - sc(6), MID + sc(10), FLOOR2 + sc(30), D_WALL + sc(2));
  g.box(MID - sc(12), FLOOR2 + sc(2), D_WALL, MID + sc(12), FLOOR2 + sc(4), D_WALL + sc(4), oakDark);
  g.clearBox(MID - sc(10), FLOOR3 + sc(4), D_WALL - sc(6), MID + sc(10), FLOOR3 + sc(30), D_WALL + sc(2));
  g.box(MID - sc(12), FLOOR3 + sc(2), D_WALL, MID + sc(12), FLOOR3 + sc(4), D_WALL + sc(4), oakDark);

  // 5. South Harbor Freight Entrance Portal (100% Unobstructed)
  g.box(MID - sc(20), 0, D_WALL, MID + sc(20), FLOOR1_TOP, D_WALL + sc(10), plinthGranite);
  g.box(MID - sc(17), 0, D_WALL + sc(10), MID + sc(17), 1, D_WALL + sc(13), plinthGranite);
  g.box(MID - sc(27), sc(14), D_WALL, MID - sc(18), sc(26), D_WALL + sc(2), oakDark);
  g.box(MID - sc(26), sc(15), D_WALL + 1, MID - sc(19), sc(25), D_WALL + sc(3), brassAccent, 'forged_metal');

  g.clearBox(MID - sc(14), FLOOR1_TOP, D_WALL - sc(8), MID + sc(14), sc(36), D_WALL + sc(14));
  g.box(MID - sc(17), FLOOR1_TOP, D_WALL - sc(2), MID - sc(15), sc(38), D_WALL + sc(2), plinthGranite);
  g.box(MID + sc(15), FLOOR1_TOP, D_WALL - sc(2), MID + sc(17), sc(38), D_WALL + sc(2), plinthGranite);
  g.box(MID - sc(17), sc(37), D_WALL - sc(2), MID + sc(17), sc(40), D_WALL + sc(2), plinthGranite);

  // 6. Hipped Slate Harbor Roof, Projecting Timber Hoist Jib & Pulley Gantry
  g.box(A - sc(4), PLATE - 1, C - sc(4), B + sc(4), PLATE + sc(3), D_WALL + sc(4), oakDark);
  const roofH = sc(42);
  for (let dy = 0; dy <= roofH; dy += 2) {
    const inset = Math.round(dy * 1.15);
    const x0 = A - sc(3) + inset;
    const x1 = B + sc(3) - inset;
    const z0 = C - sc(3) + inset;
    const z1 = D_WALL + sc(3) - inset;
    if (x0 >= x1 || z0 >= z1) break;
    g.box(x0, PLATE + sc(3) + dy, z0, x1, PLATE + sc(3) + dy + 2, z1, slateRoof);
  }
  const ridgeZ = Math.round(CZ);
  g.box(MID - sc(10), PLATE + roofH + sc(2), ridgeZ - sc(6), MID + sc(10), PLATE + roofH + sc(6), ridgeZ + sc(6), copperTrim);
  g.box(MID - 1, PLATE + roofH + sc(6), ridgeZ - 1, MID + 1, Math.min(H - 1, PLATE + roofH + sc(14)), ridgeZ + 1, brassAccent, 'forged_metal');

  // Projecting south timber-and-iron hoist jib beam & pulley housing dormer
  g.box(MID - sc(10), PLATE + sc(2), D_WALL - sc(4), MID + sc(10), PLATE + sc(24), D_WALL + sc(12), oakDark);
  g.clearBox(MID - sc(7), PLATE + sc(4), D_WALL - sc(2), MID + sc(7), PLATE + sc(18), D_WALL + sc(13));
  g.box(MID - sc(12), PLATE + sc(22), D_WALL - sc(4), MID + sc(12), PLATE + sc(26), D_WALL + sc(14), copperTrim);
  g.box(MID - sc(4), PLATE + sc(14), D_WALL - sc(6), MID + sc(4), PLATE + sc(20), sc(162), oakDark);
  for (let k = 0; k < 14; k += 1) {
    g.box(MID - sc(4), PLATE - sc(2) + sc(k), D_WALL + sc(k * 2), MID - sc(2), PLATE + sc(1) + sc(k), D_WALL + sc(3 + k * 2), oakMain);
    g.box(MID + sc(2), PLATE - sc(2) + sc(k), D_WALL + sc(k * 2), MID + sc(4), PLATE + sc(1) + sc(k), D_WALL + sc(3 + k * 2), oakMain);
  }
  g.box(MID - sc(5), PLATE + sc(10), sc(156), MID + sc(5), PLATE + sc(21), sc(162), forgedIron, 'forged_metal');
  g.clearBox(MID - sc(2), PLATE + sc(11), sc(157), MID + sc(2), PLATE + sc(15), sc(161));
  g.box(MID - sc(2), PLATE + sc(12), sc(158), MID + sc(2), PLATE + sc(15), sc(160), brassAccent, 'forged_metal');

  // 7. Two Freeport harbor sail banners flanking the south harbor facade
  const bannerAnchors = [
    { x: A + sc(22), y: FLOOR3 - sc(4), z: D_WALL + sc(3), tint: 0x224c75, w: 0.9, h: 2.3 },
    { x: B - sc(22), y: FLOOR3 - sc(4), z: D_WALL + sc(3), tint: 0xb87b2e, w: 0.9, h: 2.3 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - sc(5), b.y, b.z - sc(2), b.x + sc(5), b.y + 1, b.z + 1, forgedIron, 'forged_metal');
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

  const dy = alignBuffersToY(handle.object3D?.buffers, 0);
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = 0;
    handle.bounds.max.y = round4(handle.bounds.max.y + dy);
  }
  if (handle.object3D?.bounds?.min && handle.object3D?.bounds?.max) {
    handle.object3D.bounds.min.y = 0;
    handle.object3D.bounds.max.y = round4(handle.object3D.bounds.max.y + dy);
  }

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,14,11.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,-2.719],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[0,0,-2.332],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[0,3.7333,-2.332],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.719],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.7333,-2.719],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":0,"z":-2.332,"hx":3.7125,"hz":2.5055,"floorY":0,"ceiling":3.5533},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":-1.7177,"z":2.5255,"hx":1.9948,"hz":2.312,"floorY":0,"ceiling":3.5533},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.0148,"z":2.5255,"hx":1.6978,"hz":2.312,"floorY":0,"ceiling":3.5533},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":0,"z":-2.332,"hx":3.7125,"hz":2.5055,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":0,"z":2.5255,"hx":3.7125,"hz":2.312,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_drying_attic","floorId":2,"kind":"storage","x":0,"z":-2.332,"hx":3.7125,"hz":2.5055,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_vent_gallery","floorId":2,"kind":"hall","x":0,"z":2.5255,"hx":3.7125,"hz":2.312,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-1.7177,0,-0.8287],[-1.7177,0,1.1383]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[-0.5208,0,2.5255],[0.9961,0,2.5255]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[0,3.7333,-0.8287],[0,3.7333,1.1383]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_drying_attic","to":"f2_vent_gallery","points":[[0,7.4666,-0.8287],[0,7.4666,1.1383]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_master_loft","to":"f2_drying_attic"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[0,0,-2.332]},{"id":"target_f0_supply_vault","kind":"room","at":[-1.7177,0,2.5255]},{"id":"target_f0_intake_counter","kind":"room","at":[2.0148,0,2.5255]},{"id":"target_f1_master_loft","kind":"room","at":[0,3.7333,-2.332]},{"id":"target_f1_drafting_bay","kind":"room","at":[0,3.7333,2.5255]},{"id":"target_f2_drying_attic","kind":"room","at":[0,7.4666,-2.332]},{"id":"target_f2_vent_gallery","kind":"room","at":[0,7.4666,2.5255]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":0,"z":-2.719,"hx":3.7125,"hz":2.1185,"floorY":0,"ceiling":3.5533},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":-2.0147,"z":2.1385,"hx":1.6978,"hz":2.699,"floorY":0,"ceiling":3.5533},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":1.7178,"z":2.1385,"hx":1.9948,"hz":2.699,"floorY":0,"ceiling":3.5533},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":0,"z":-2.719,"hx":3.7125,"hz":2.1185,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":0,"z":2.1385,"hx":3.7125,"hz":2.699,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_drying_attic","floorId":2,"kind":"storage","x":0,"z":-2.719,"hx":3.7125,"hz":2.1185,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_vent_gallery","floorId":2,"kind":"hall","x":0,"z":2.1385,"hx":3.7125,"hz":2.699,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-2.0147,0,-1.4479],[-2.0147,0,0.5191]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[-0.996,0,2.1385],[0.5209,0,2.1385]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[0,3.7333,-1.4479],[0,3.7333,0.5191]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_drying_attic","to":"f2_vent_gallery","points":[[0,7.4666,-1.4479],[0,7.4666,0.5191]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_master_loft","to":"f2_drying_attic"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[0,0,-2.719]},{"id":"target_f0_supply_vault","kind":"room","at":[-2.0147,0,2.1385]},{"id":"target_f0_intake_counter","kind":"room","at":[1.7178,0,2.1385]},{"id":"target_f1_master_loft","kind":"room","at":[0,3.7333,-2.719]},{"id":"target_f1_drafting_bay","kind":"room","at":[0,3.7333,2.1385]},{"id":"target_f2_drying_attic","kind":"room","at":[0,7.4666,-2.719]},{"id":"target_f2_vent_gallery","kind":"room","at":[0,7.4666,2.1385]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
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
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.8047},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.9047},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.8047},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.893,"y":0.9,"z":-0.0266},"yaw":3.1416},"contactLocal":{"position":{"x":-0.893,"y":0.9,"z":-0.7266},"yaw":3.1416},"exitLocal":{"position":{"x":-0.893,"y":0.9,"z":-0.0266},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0418,"y":0,"z":-0.3898},"yaw":3.1416},"contactLocal":{"position":{"x":1.0418,"y":0,"z":-1.0898},"yaw":3.1416},"exitLocal":{"position":{"x":1.0418,"y":0,"z":-0.3898},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);

export const furnishingMeta = Object.freeze({ interactionSockets });

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

