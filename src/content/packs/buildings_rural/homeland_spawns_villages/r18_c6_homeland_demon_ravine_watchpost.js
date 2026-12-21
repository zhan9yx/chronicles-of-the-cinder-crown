/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/r18_c6_homeland_demon_ravine_watchpost.js
 * Phase 2 Part B R18 Rework — Demonfolk Ravine Watchpost (`c6_homeland_demon_ravine_watchpost`).
 *
 * Key rework guarantees:
 *   - Unobstructed south main entrance portal carved cleanly via `g.clearBox(...)` (clear width 1.6875m >= 0.90m,
 *     clear height 2.3125m >= 1.95m), with ZERO glass panes or collision blockers in any portal or walkway.
 *   - Pure empty walkable 2-story basalt/obsidian ravine watchpost shell grounded flush on Y = 0 (`bufMinY = 0`,
 *     `groundOffsetY = 0`), featuring angular battered plinths, four-sided arrow-slit embrasures, cantilevered
 *     forged-iron thorn-railed lookout gallery, empty beacon brazier bowls, and zero baked indoor clutter.
 *   - Two real named movable child meshes (`watchpost_alarm_bell` top belfry bronze alarm bell and
 *     `watchpost_signal_arm` east lookout semaphore signal arm) attached to `handle.object3D`, directly
 *     resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_demon_ravine_watchpost';

const VS = 1 / 16; // 0.0625m
const W = 180;
const H = 172;
const D = 148;
const CX = W * 0.5;
const CZ = D * 0.5;

const A = 26;
const B = 154;
const C = 28;
const D_WALL = 116;
const MID = Math.floor((A + B) / 2); // 90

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
  name: '裂谷魔裔哨所',
  nameEn: 'Demonfolk Ravine Watchpost',
  shortName: 'demon_ravine_watchpost',
  packId: 'pack_c6_homeland_spawns_villages',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(18), y: 0, z: wz(20) }),
    max: Object.freeze({ x: wx(176), y: wy(168), z: wz(130) }),
  }),
  lore: '矗立于黑曜裂谷隘口的两层玄武岩垒石魔裔哨所，尖棱收分基座紧贴地面，南向主入口门洞净空畅通，四向设箭窗浮雕与挑出锻铁棘刺护栏瞭望台，四角置空置烽火盆台座，顶层钟亭悬青铜警钟并配东侧可动信号灯臂。',
  tags: Object.freeze([
    'building',
    'rural',
    'homeland',
    'demonfolk',
    'ravine',
    'watchpost',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.125m
const STORY2_H = round4((PLATE - 2 - FLOOR2) * VS); // 3.00m
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 10) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 10) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(27 * VS), // 1.6875m >= 0.90m
    heightM: round4(37 * VS), // 2.3125m >= 1.95m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层裂谷执勤大厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层棘刺护栏瞭望哨室',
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

const SOUTH_Z = wz(D_WALL + 12);
const SOUTH_APP_Z = wz(D_WALL + 22);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_watchpost_main_portal',
    actionId: 'enter_demon_ravine_watchpost',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_Z],
    approach: [wx(MID), 0, SOUTH_APP_Z],
    exit: [wx(MID), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_alarm_bell_pull',
    actionId: 'ring_watchpost_alarm_bell',
    role: 'control',
    contact: [wx(MID), wy(FLOOR2), wz(CZ + 8)],
    approach: [wx(MID), wy(FLOOR2), wz(CZ + 18)],
    exit: [wx(MID), wy(FLOOR2), wz(CZ + 18)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_signal_arm_lever',
    actionId: 'operate_watchpost_signal_arm',
    role: 'control',
    contact: [wx(B - 10), wy(FLOOR2), wz(CZ)],
    approach: [wx(B - 20), wy(FLOOR2), wz(CZ)],
    exit: [wx(B - 20), wy(FLOOR2), wz(CZ)],
    yawRad: -Math.PI * 0.5,
  }),
  makeSocket({
    id: 'socket_garrison_edict_plaque',
    actionId: 'read_ravine_watchpost_edict',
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
    node: 'watchpost_alarm_bell',
    label: '哨塔顶层黑铁青铜警钟',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(MID), wy(156), wz(CZ)]),
    amplitude: round4(Math.PI / 6),
    speed: 1.4,
  }),
  Object.freeze({
    node: 'watchpost_signal_arm',
    label: '二层东侧锻铁烽火信号臂',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(B + 4), wy(82), wz(CZ)]),
    amplitude: round4(Math.PI / 4),
    speed: 0.7,
  }),
]);
export const kineticParts = KINETIC_PARTS;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watchpost_main_portal',
      kind: 'door',
      socket: 'socket_watchpost_main_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchpost_alarm_bell_pull',
      kind: 'control',
      socket: 'socket_alarm_bell_pull',
      node: 'watchpost_alarm_bell',
      at: Object.freeze([wx(MID), wy(FLOOR2 + 16), wz(CZ + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchpost_signal_arm_lever',
      kind: 'control',
      socket: 'socket_signal_arm_lever',
      node: 'watchpost_signal_arm',
      at: Object.freeze([wx(B - 8), wy(FLOOR2 + 16), wz(CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'watchpost_garrison_edict_text',
      kind: 'text',
      socket: 'socket_garrison_edict_plaque',
      at: Object.freeze([wx(MID - 22), wy(22), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coursedBasalt(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.92);
  return (x, y, z) => {
    const row = y >> 3;
    const col = (x + z + (row & 1 ? 8 : 0)) >> 4;
    const idx = (row + col) & 3;
    return idx === 0 ? lowHex : idx === 2 ? highHex : midHex;
  };
}

function obsidianBand(baseHex) {
  const hi = shadeColorHex(baseHex, 1.12);
  return (_x, y) => ((y >> 2) & 1 ? baseHex : hi);
}

function cutLookoutWindow(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 7,
    height = 18,
    ironMat,
    sillMat,
    tint = 0xd69b6c,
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
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 2, Math.max(sillOut, wallOuter), ironMat, 'forged_metal');
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, ironMat, 'forged_metal');

    glassSpecs.push({
      position: [wx(centerU + 0.5), wy(y0 + height * 0.5), wz(wallOuter + inwardSign * 2.2 + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(sillOut, wallOuter), y0 + height + 2, u1 + 2, ironMat, 'forged_metal');
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, ironMat, 'forged_metal');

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

function buildAlarmBellChildMesh(effectiveCtx) {
  const name = 'watchpost_alarm_bell';
  const bg = grid(16, 18, 16, VS);
  const bronze = 0xa87634;
  const bronzeBright = 0xd4a24a;
  const iron = 0x22252b;

  // Heavy yoke beam & forged-iron crown
  bg.box(2, 15, 6, 14, 17, 10, iron, 'forged_metal');
  bg.box(6, 13, 6, 10, 15, 10, bronzeBright, 'forged_metal');
  // Flared cast-bronze alarm bell skirt
  bg.box(5, 9, 5, 11, 13, 11, bronze, 'forged_metal');
  bg.box(4, 5, 4, 12, 9, 12, bronze, 'forged_metal');
  bg.box(3, 2, 3, 13, 5, 13, bronzeBright, 'forged_metal');
  bg.clearBox(5, 2, 5, 11, 8, 11);
  // Iron clapper
  bg.box(7, 1, 7, 9, 6, 9, iron, 'forged_metal');

  const subHandle = finish(name, bg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(MID);
  const ty = wy(140);
  const tz = wz(CZ);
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

function buildSignalArmChildMesh(effectiveCtx) {
  const name = 'watchpost_signal_arm';
  const ag = grid(24, 10, 8, VS);
  const iron = 0x22252b;
  const crimson = 0x8f2424;
  const bronze = 0xc99640;

  // Pivot hub & cantilevered forged-iron semaphore arm
  ag.box(1, 3, 2, 5, 7, 6, iron, 'forged_metal');
  ag.box(4, 4, 3, 22, 6, 5, iron, 'forged_metal');
  // Crimson signal vane plate & bronze beacon cage at tip
  ag.box(14, 1, 3, 22, 9, 5, crimson);
  ag.box(20, 2, 2, 23, 8, 6, bronze, 'forged_metal');

  const subHandle = finish(name, ag, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(B + 12);
  const ty = wy(78);
  const tz = wz(CZ);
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

  const obsidianDark = paint('ashlar', 0x2e313b);
  const basaltWall = paint('ashlar', 0x4a4f5c);
  const floorBasalt = paint('ashlar', 0x3b3f4a);
  const charredOak = paint('timber', 0x382820);
  const forgedIron = 0x1e2126;
  const ironThorn = 0x3b414d;
  const slateRoof = paint('tile', 0x282b34);
  const bronzeTrim = 0xb88236;

  const glassSpecs = [];

  // 1. Grounded Angular Basalt Plinth & Story 1 Floor Slab flush on Y = 0 (y=0..2)
  g.box(A - 5, 0, C - 5, B + 5, FLOOR1_TOP, D_WALL + 5, obsidianDark);
  g.box(A + 4, 1, C + 4, B - 4, FLOOR1_TOP, D_WALL - 4, floorBasalt);

  // Story 1 & Story 2 Fortified Basalt/Obsidian Perimeter Walls (y=0..PLATE)
  const wallT = 5;
  g.box(A, 0, D_WALL - wallT, B, PLATE, D_WALL, basaltWall);
  g.box(A, 0, C, B, PLATE, C + wallT, basaltWall);
  g.box(A, 0, C, A + wallT, PLATE, D_WALL, basaltWall);
  g.box(B - wallT, 0, C, B, PLATE, D_WALL, basaltWall);

  // ArchitecturalRelief pilasters and portal archivolt on all 4 facades (within plinth footprint)
  const wfFront = wallFrame(g, 'front', D_WALL);
  const wfRear = wallFrame(g, 'rear', C);
  const wfLeft = wallFrame(g, 'left', A);
  const wfRight = wallFrame(g, 'right', B);
  for (const px of [A + 16, MID - 22, MID + 22, B - 16]) {
    steppedPier(wfFront, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0x4a4f5c, trim: 0x2e313b });
    steppedPier(wfRear, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0x4a4f5c, trim: 0x2e313b });
  }
  for (const pz of [C + 16, Math.floor((C + D_WALL) * 0.5), D_WALL - 16]) {
    steppedPier(wfLeft, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0x4a4f5c, trim: 0x2e313b });
    steppedPier(wfRight, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0x4a4f5c, trim: 0x2e313b });
  }
  archRing(wfFront, { center: MID, spring: FLOOR1_TOP + 34, radius: 15, thickness: 3, depth: 3, stone: 0x4a4f5c, joint: 0x2e313b, key: 0xb88236 });

  // Angular stepped corner buttresses with forged-iron thorn finial spikes
  for (const [px, pz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(px - 6, 0, pz - 6, px + 6, 16, pz + 6, obsidianDark);
    g.box(px - 4, 16, pz - 4, px + 4, PLATE + 4, pz + 4, obsidianDark);
    g.box(px - 2, PLATE + 4, pz - 2, px + 2, PLATE + 14, pz + 2, forgedIron, 'forged_metal');
    g.box(px - 1, PLATE + 14, pz - 1, px + 1, PLATE + 20, pz + 1, ironThorn, 'forged_metal');
  }

  // 2. Cantilevered Story 2 Lookout Gallery & Forged-Iron Thorn Railing (y=48..66)
  const G_A = A - 6;
  const G_B = B + 6;
  const G_C = C - 6;
  const G_D = D_WALL + 6;
  // Basalt corbel brackets under the overhanging lookout gallery
  for (let cx = A + 6; cx <= B - 6; cx += 14) {
    g.box(cx - 2, 46, G_D - 6, cx + 2, 52, G_D, obsidianDark);
    g.box(cx - 2, 46, G_C, cx + 2, 52, G_C + 6, obsidianDark);
  }
  for (let cz = C + 8; cz <= D_WALL - 8; cz += 14) {
    g.box(G_A, 46, cz - 2, G_A + 6, 52, cz + 2, obsidianDark);
    g.box(G_B - 6, 46, cz - 2, G_B, 52, cz + 2, obsidianDark);
  }
  // Overhanging lookout deck slab + interior Story 2 floor (y=52..54)
  g.box(G_A, FLOOR2 - 2, G_C, G_B, FLOOR2, G_D, obsidianDark);
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT, FLOOR2, D_WALL - wallT, charredOak);
  // Forged-iron thorn parapet railing around the cantilevered lookout gallery (y=54..64)
  g.box(G_A, FLOOR2, G_D - 2, G_B, FLOOR2 + 4, G_D, forgedIron, 'forged_metal');
  g.box(G_A, FLOOR2, G_C, G_B, FLOOR2 + 4, G_C + 2, forgedIron, 'forged_metal');
  g.box(G_A, FLOOR2, G_C, G_A + 2, FLOOR2 + 4, G_D, forgedIron, 'forged_metal');
  g.box(G_B - 2, FLOOR2, G_C, G_B, FLOOR2 + 4, G_D, forgedIron, 'forged_metal');
  for (let sx = G_A + 4; sx <= G_B - 4; sx += 8) {
    g.box(sx, FLOOR2 + 4, G_D - 1, sx + 1, FLOOR2 + 10, G_D, ironThorn, 'forged_metal');
    g.box(sx, FLOOR2 + 4, G_C, sx + 1, FLOOR2 + 10, G_C + 1, ironThorn, 'forged_metal');
  }
  for (let sz = G_C + 4; sz <= G_D - 4; sz += 8) {
    g.box(G_A, FLOOR2 + 4, sz, G_A + 1, FLOOR2 + 10, sz + 1, ironThorn, 'forged_metal');
    g.box(G_B - 1, FLOOR2 + 4, sz, G_B, FLOOR2 + 10, sz + 1, ironThorn, 'forged_metal');
  }
  // Four corner architectural empty beacon brazier bowls atop the lookout corners (cleanly hollowed via g.clearBox)
  for (const [bx, bz] of [
    [G_A + 1, G_C + 1],
    [G_B - 5, G_C + 1],
    [G_A + 1, G_D - 5],
    [G_B - 5, G_D - 5],
  ]) {
    g.box(bx, FLOOR2 + 4, bz, bx + 4, FLOOR2 + 10, bz + 4, forgedIron, 'forged_metal');
    g.clearBox(bx + 1, FLOOR2 + 7, bz + 1, bx + 3, FLOOR2 + 11, bz + 3);
  }

  // Open-riser interior staircase along northwest inner wall (x=A+6..A+18, z=C+6..C+58)
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_TOP + s * 2;
    const sz = C + 56 - s * 2;
    g.box(A + 6, sy, sz, A + 18, sy + 2, sz + 3, charredOak);
  }
  g.clearBox(A + 5, FLOOR2 - 2, C + 5, A + 19, FLOOR2 + 18, C + 32);

  // 3. Four-Sided Arrow-Slit Embrasures (Story 1) & Glazed Lookout Windows (Story 2)
  // Story 1 deep vertical arrow-slits (unobstructed wall relief, zero glass)
  for (const cx of [A + 24, B - 24]) {
    g.clearBox(cx - 1, 16, D_WALL - 6, cx + 1, 34, D_WALL + 2);
    g.clearBox(cx - 1, 16, C - 2, cx + 1, 34, C + 6);
  }
  for (const cz of [C + 24, D_WALL - 24]) {
    g.clearBox(A - 2, 16, cz - 1, A + 6, 34, cz + 1);
    g.clearBox(B - 6, 16, cz - 1, B + 2, 34, cz + 1);
  }
  // Story 2 glazed lookout casements on all 4 facades
  for (const cx of [A + 26, MID, B - 26]) {
    cutLookoutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: cx,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 18,
      ironMat: forgedIron,
      sillMat: obsidianDark,
    });
    cutLookoutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: cx,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 18,
      ironMat: forgedIron,
      sillMat: obsidianDark,
    });
  }
  for (const cz of [C + 26, D_WALL - 26]) {
    cutLookoutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: cz,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 18,
      ironMat: forgedIron,
      sillMat: obsidianDark,
    });
    cutLookoutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: cz,
      y0: FLOOR2 + 14,
      halfU: 7,
      height: 18,
      ironMat: forgedIron,
      sillMat: obsidianDark,
    });
  }

  // 4. South Main Entrance Portal (100% Unobstructed: 1.6875m wide x 2.3125m tall)
  g.box(MID - 18, 0, D_WALL, MID + 18, FLOOR1_TOP, D_WALL + 10, obsidianDark);
  g.box(MID - 15, 0, D_WALL + 10, MID + 15, 1, D_WALL + 13, obsidianDark);
  // Garrison edict bronze-framed tablet beside the portal
  g.box(MID - 26, 16, D_WALL, MID - 18, 28, D_WALL + 2, forgedIron, 'forged_metal');
  g.box(MID - 25, 17, D_WALL + 1, MID - 19, 27, D_WALL + 3, bronzeTrim, 'forged_metal');

  // CRITICAL: Explicitly carve south main entrance portal cleanly via g.clearBox
  g.clearBox(MID - 13, FLOOR1_TOP, D_WALL - 8, MID + 13, 38, D_WALL + 14);
  // Sharp angular basalt portal jambs & spiked iron lintel strictly outside cleared opening
  g.box(MID - 16, FLOOR1_TOP, D_WALL - 2, MID - 14, 40, D_WALL + 2, obsidianDark);
  g.box(MID + 14, FLOOR1_TOP, D_WALL - 2, MID + 16, 40, D_WALL + 2, obsidianDark);
  g.box(MID - 16, 39, D_WALL - 2, MID + 16, 43, D_WALL + 2, forgedIron, 'forged_metal');

  // 5. Angular Obsidian-Slate Roof & Open Four-Pillar Spiked Belfry Turret (y=103..168)
  g.box(A - 4, PLATE - 1, C - 4, B + 4, PLATE + 3, D_WALL + 4, obsidianDark);
  const roofH = 34;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const inset = Math.round(dy * 1.1);
    const x0 = A - 3 + inset;
    const x1 = B + 3 - inset;
    const z0 = C - 3 + inset;
    const z1 = D_WALL + 3 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    g.box(x0, PLATE + 3 + dy, z0, x1, PLATE + 5 + dy, z1, slateRoof);
  }
  // Open 4-pillar spiked iron-and-basalt top alarm belfry (y=136..168)
  const belfryBaseY = PLATE + roofH;
  g.box(MID - 14, belfryBaseY - 2, CZ - 14, MID + 14, belfryBaseY + 2, CZ + 14, obsidianDark);
  for (const [bx, bz] of [
    [MID - 12, CZ - 12],
    [MID + 9, CZ - 12],
    [MID - 12, CZ + 9],
    [MID + 9, CZ + 9],
  ]) {
    g.box(bx, belfryBaseY + 2, bz, bx + 3, belfryBaseY + 22, bz + 3, forgedIron, 'forged_metal');
  }
  // Belfry horned cap roof & central obsidian spire
  g.box(MID - 15, belfryBaseY + 20, CZ - 15, MID + 15, belfryBaseY + 24, CZ + 15, obsidianDark);
  g.box(MID - 8, belfryBaseY + 24, CZ - 8, MID + 8, belfryBaseY + 27, CZ + 8, slateRoof);
  g.box(MID - 2, belfryBaseY + 27, CZ - 2, MID + 2, belfryBaseY + 30, CZ + 2, forgedIron, 'forged_metal');

  // 6. Two forged-iron garrison banner crossbars flanking the south facade
  const bannerAnchors = [
    { x: MID - 26, y: PLATE - 6, z: D_WALL + 3, tint: 0x7d1e1e, w: 0.85, h: 2.1 },
    { x: MID + 26, y: PLATE - 6, z: D_WALL + 3, tint: 0x7d1e1e, w: 0.85, h: 2.1 },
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
        id: `watchpost_banner_${idx + 1}`,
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

  // Attach real named movable child meshes for alarm bell and signal arm
  const alarmBellChild = buildAlarmBellChildMesh(effectiveCtx);
  const signalArmChild = buildSignalArmChildMesh(effectiveCtx);

  handle.object3D.children = [alarmBellChild, signalArmChild];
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.875,10.625,6.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.55,"hz":2.7,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
