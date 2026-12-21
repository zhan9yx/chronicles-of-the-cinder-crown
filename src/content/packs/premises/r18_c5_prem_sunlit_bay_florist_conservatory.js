/**
 * @file src/content/packs/premises/r18_c5_prem_sunlit_bay_florist_conservatory.js
 * Phase 2 Part B R18 Rework — Sunlit Bay Florist Conservatory (`c5_prem_sunlit_bay_florist_conservatory`).
 *
 * Key rework guarantees:
 *   - Unobstructed south main entrance portal carved cleanly via `g.clearBox(...)` (clear width 1.6875m >= 0.90m,
 *     clear height 2.4375m >= 1.95m), with ZERO glass panes or collision blockers in any portal or walkway.
 *   - Pure empty walkable 2-story leasable shop shell grounded flush on Y = 0 (`bufMinY = 0`, `groundOffsetY = 0`),
 *     featuring warm limestone dwarf-wall planter plinths (hollowed empty via `g.clearBox`), projecting sunlit bay
 *     windows, wooden pergola awning eaves, vaulted cast-iron ribbed conservatory skylight roof, and zero baked
 *     flower racks, potted plants, or interior counters.
 *   - Two real named movable child meshes (`florist_roof_vent_leaf` hinged ridge ventilation sash and
 *     `florist_swing_sign` hanging wrought-iron shop signboard) attached to `handle.object3D`, directly
 *     resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_sunlit_bay_florist_conservatory';

const VS = 1 / 16; // 0.0625m
const W = 176;
const H = 166;
const D = 164;
const CX = W * 0.5;
const CZ = D * 0.5;

const A = 24;
const B = 152;
const C = 24;
const D_WALL = 132;
const MID = Math.floor((A + B) / 2); // 88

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
  name: '晴湾花艺温室商铺',
  nameEn: 'Sunlit Bay Florist Conservatory',
  shortName: 'sunlit_bay_florist_conservatory',
  packId: 'pack_c1_premises_leasable_blueprints',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(18), y: 0, z: wz(18) }),
    max: Object.freeze({ x: wx(158), y: wy(160), z: wz(146) }),
  }),
  lore: '可租赁的两层晴湾玻璃花房与花艺商铺壳体，浅色石灰岩花坛基座紧贴地面，南向主入口门洞宽阔畅通，双侧外凸晴湾玻璃展示窗配木构遮阳廊檐，屋顶为锻铁弧顶青瓷铜肋温室天窗并设可启闭屋脊通风扇。',
  tags: Object.freeze([
    'building',
    'premises',
    'leasable',
    'florist',
    'conservatory',
    'sunlit_bay',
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
    widthM: round4(27 * VS), // 1.6875m >= 0.90m
    heightM: round4(39 * VS), // 2.4375m >= 1.95m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层晴湾鲜花售卖大厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层弧顶温室培育阁楼',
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

const SOUTH_Z = wz(D_WALL + 14);
const SOUTH_APP_Z = wz(D_WALL + 22);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_florist_main_portal',
    actionId: 'enter_sunlit_bay_florist',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_Z],
    approach: [wx(MID), 0, SOUTH_APP_Z],
    exit: [wx(MID), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_florist_roof_vent_control',
    actionId: 'toggle_conservatory_roof_vent',
    role: 'control',
    contact: [wx(MID), wy(FLOOR2), wz(78)],
    approach: [wx(MID), wy(FLOOR2), wz(90)],
    exit: [wx(MID), wy(FLOOR2), wz(90)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_florist_swing_sign',
    actionId: 'inspect_florist_swing_sign',
    role: 'control',
    contact: [wx(MID - 20), 0, SOUTH_Z],
    approach: [wx(MID - 20), 0, SOUTH_APP_Z],
    exit: [wx(MID - 20), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_florist_sign_read',
    actionId: 'read_florist_shop_sign',
    role: 'text',
    contact: [wx(MID + 20), 0, SOUTH_Z],
    approach: [wx(MID + 20), 0, SOUTH_APP_Z],
    exit: [wx(MID + 20), 0, SOUTH_APP_Z],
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
    node: 'florist_roof_vent_leaf',
    label: '温室屋脊锻铁可启闭通风天窗扇',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(MID), wy(148), wz(78)]),
    amplitude: round4(Math.PI / 5),
    speed: 1.2,
  }),
  Object.freeze({
    node: 'florist_swing_sign',
    label: '门廊西侧锻铁悬挂花艺招牌',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(MID - 20), wy(46), wz(D_WALL + 11)]),
    amplitude: round4(Math.PI / 10),
    speed: 1.5,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'florist_shop_main_portal',
      kind: 'door',
      socket: 'socket_florist_main_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'florist_roof_vent_crank',
      kind: 'control',
      socket: 'socket_florist_roof_vent_control',
      node: 'florist_roof_vent_leaf',
      at: Object.freeze([wx(MID), wy(FLOOR2 + 16), wz(78)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'florist_swing_sign_nudge',
      kind: 'control',
      socket: 'socket_florist_swing_sign',
      node: 'florist_swing_sign',
      at: Object.freeze([wx(MID - 20), wy(36), wz(D_WALL + 11)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'florist_shop_sign_text',
      kind: 'text',
      socket: 'socket_florist_sign_read',
      at: Object.freeze([wx(MID), wy(47), wz(D_WALL + 12)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coursedLimestone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.95);
  return (x, y, z) => {
    const row = y >> 3;
    const col = (x + z + (row & 1 ? 8 : 0)) >> 4;
    const idx = (row + col) & 3;
    return idx === 0 ? lowHex : idx === 2 ? highHex : midHex;
  };
}

function celadonBand(baseHex) {
  const lo = shadeColorHex(baseHex, 0.92);
  return (_x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function cutConservatoryWindow(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 10,
    height = 28,
    ironMat,
    sillMat,
    tint = 0xc2e6dc,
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
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 2, Math.max(sillOut, wallOuter), ironMat);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, ironMat);
    g.box(u0, y0 + Math.floor(height * 0.45), mullionPlane, u1, y0 + Math.floor(height * 0.45), mullionPlane, ironMat);

    glassSpecs.push({
      position: [wx(centerU + 0.5), wy(y0 + height * 0.5), wz(wallOuter + inwardSign * 2.2 + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(sillOut, wallOuter), y0 + height + 2, u1 + 2, ironMat);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, ironMat);
    g.box(mullionPlane, y0 + Math.floor(height * 0.45), u0, mullionPlane, y0 + Math.floor(height * 0.45), u1, ironMat);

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

function buildRoofVentChildMesh(effectiveCtx, pivotLocal, dxShift, dzShift) {
  const name = 'florist_roof_vent_leaf';
  const vg = grid(30, 10, 14, VS);
  const iron = 0x2c4240;
  const celadon = 0x5a948c;
  const brass = 0xd4a846;

  vg.box(1, 1, 1, 29, 9, 13, iron);
  vg.clearBox(3, 2, 3, 27, 8, 11);
  for (let lx = 6; lx <= 24; lx += 4) {
    vg.box(lx, 3, 3, lx + 2, 6, 11, celadon);
  }
  vg.box(5, 1, 1, 8, 3, 3, brass, 'forged_metal');
  vg.box(22, 1, 1, 25, 3, 3, brass, 'forged_metal');

  const subHandle = finish(name, vg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const ox = wx(MID + 0.5) + dxShift - pivotLocal[0];
  const oy = wy(144) - pivotLocal[1];
  const oz = wz(78.5) + dzShift - pivotLocal[2];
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

function buildSwingSignChildMesh(effectiveCtx, pivotLocal, dxShift, dzShift) {
  const name = 'florist_swing_sign';
  const sg = grid(14, 16, 4, VS);
  const iron = 0x2c4240;
  const oak = 0x8d633d;
  const celadon = 0x5a948c;
  const brass = 0xd4a846;

  // Hanging iron frame + painted floral shop emblem tablet (strictly outside portal clearance)
  sg.box(1, 1, 1, 13, 14, 3, iron, 'forged_metal');
  sg.box(2, 2, 1, 12, 13, 3, oak);
  sg.box(4, 4, 1, 10, 11, 3, celadon);
  sg.box(6, 6, 1, 8, 9, 3, brass, 'forged_metal');
  // Top hanging rings
  sg.box(3, 14, 1, 5, 16, 3, iron, 'forged_metal');
  sg.box(9, 14, 1, 11, 16, 3, iron, 'forged_metal');

  const subHandle = finish(name, sg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const ox = wx(MID - 20) + dxShift - pivotLocal[0];
  const oy = wy(30) - pivotLocal[1];
  const oz = wz(D_WALL + 11.5) + dzShift - pivotLocal[2];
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

  const plinthStone = paint('ashlar', 0x958f83);
  const warmStone = paint('ashlar', 0xdcd4c1);
  const floorStone = paint('ashlar', 0xc9c0ae);
  const castIron = paint('metal', 0x2c4240);
  const celadon = paint('plaster', 0x5a948c);
  const celadonDark = paint('plaster', 0x3e6e68);
  const oakWarm = paint('timber', 0x8d633d);
  const oakDark = paint('timber', 0x5c3e24);
  const brassAccent = paint('metal', 0xd4a846);

  const glassSpecs = [];

  // 1. Grounded Warm Limestone Plinth & Story 1 Floor Slab flush on Y = 0 (y=0..2)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, plinthStone);
  g.box(A + 4, 1, C + 4, B - 4, FLOOR1_TOP, D_WALL - 4, floorStone);

  // Perimeter structural walls: limestone dwarf wall (y=0..16) + celadon conservatory upper walls (y=16..PLATE)
  const wallT = 4;
  g.box(A, 0, D_WALL - wallT, B, 16, D_WALL, warmStone);
  g.box(A, 16, D_WALL - wallT, B, PLATE, D_WALL, celadon);
  g.box(A, 0, C, B, 16, C + wallT, warmStone);
  g.box(A, 16, C, B, PLATE, C + wallT, celadon);
  g.box(A, 0, C, A + wallT, 16, D_WALL, warmStone);
  g.box(A, 16, C, A + wallT, PLATE, D_WALL, celadon);
  g.box(B - wallT, 0, C, B, 16, D_WALL, warmStone);
  g.box(B - wallT, 16, C, B, PLATE, D_WALL, celadon);

  // Stepped limestone corner piers & horizontal cast-iron stringcourses on all 4 facades
  for (const [px, pz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(px - 4, 0, pz - 4, px + 4, 16, pz + 4, plinthStone);
    g.box(px - 3, 16, pz - 3, px + 3, PLATE + 3, pz + 3, warmStone);
    g.box(px - 2, PLATE + 3, pz - 2, px + 2, PLATE + 9, pz + 2, castIron);
  }
  // ArchitecturalRelief pilasters flanking the South entrance portal within existing bay envelope
  const frontWall = wallFrame(g, 'front', D_WALL);
  steppedPier(frontWall, { center: MID - 16, base: 0, spring: FLOOR2 - 6, half: 2, stone: warmStone, trim: plinthStone });
  steppedPier(frontWall, { center: MID + 16, base: 0, spring: FLOOR2 - 6, half: 2, stone: warmStone, trim: plinthStone });

  for (const bandY of [16, FLOOR2 - 2, PLATE - 3]) {
    const mat = bandY === 16 ? warmStone : castIron;
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 3, C + 1, mat);
    g.box(A - 2, bandY, D_WALL - 1, B + 2, bandY + 3, D_WALL + 2, mat);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 3, D_WALL + 2, mat);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 3, D_WALL + 2, mat);
  }

  // 2. Story 2 Pure Empty Sunlit Greenhouse Loft Slab + Northwest Corner Timber Staircase
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT, FLOOR2, D_WALL - wallT, oakWarm);
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_TOP + s * 2;
    const sz = C + 58 - s * 2;
    g.box(A + 6, sy, sz, A + 18, sy + 2, sz + 3, oakDark);
  }
  g.clearBox(A + 5, FLOOR2 - 2, C + 6, A + 19, FLOOR2 + 18, C + 34);

  // 3. Projecting Sunlit Bay Display Windows & Hollowed Empty Limestone Planter Plinths on South Front
  // Left & right bay boxes strictly outside central portal (x = A+10..MID-18 and MID+18..B-10)
  for (const [bx0, bx1] of [
    [A + 10, MID - 18],
    [MID + 18, B - 10],
  ]) {
    const bMid = Math.floor((bx0 + bx1) / 2);
    // Grounded empty limestone planter trough base (y=0..15, z=D_WALL..D_WALL+9), cleanly hollowed via g.clearBox
    g.box(bx0, 0, D_WALL, bx1, 15, D_WALL + 9, warmStone);
    g.clearBox(bx0 + 2, 4, D_WALL + 2, bx1 - 2, 16, D_WALL + 7);
    // Projecting bay window iron frame (y=15..45, z=D_WALL..D_WALL+7)
    g.box(bx0, 15, D_WALL, bx1, 46, D_WALL + 7, castIron);
    g.clearBox(bx0 + 2, 17, D_WALL - 6, bx1 - 2, 43, D_WALL + 8);
    // Vertical bay mullion
    g.box(bMid, 17, D_WALL + 6, bMid, 43, D_WALL + 7, castIron);
    // Bay window glass pane strictly inside the side bay (far from central portal)
    glassSpecs.push({
      position: [wx(bMid + 0.5), wy(30), wz(D_WALL + 6.5)],
      size: [round4((bx1 - bx0 - 4) * VS), round4(26 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc2e6dc,
    });
    // Timber sun-awning pergola beams above each bay window (y=46..52, z=D_WALL..D_WALL+12)
    g.box(bx0 - 2, 46, D_WALL, bx1 + 2, 49, D_WALL + 12, oakDark);
    for (let rx = bx0; rx <= bx1; rx += 6) {
      g.box(rx, 49, D_WALL, rx + 2, 51, D_WALL + 13, oakWarm);
    }
  }

  // 4. Deep Conservatory Windows on North, East, West & Story 2 South Facades
  // Story 2 South facade (3 bays, y0=60 high above ground portal)
  for (const cx of [A + 22, MID, B - 22]) {
    cutConservatoryWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: cx,
      y0: 60,
      halfU: cx === MID ? 12 : 10,
      height: 30,
      ironMat: castIron,
      sillMat: warmStone,
    });
  }
  // North facade Story 1 & Story 2
  for (const cx of [A + 24, MID, B - 24]) {
    cutConservatoryWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: cx,
      y0: 18,
      halfU: 10,
      height: 28,
      ironMat: castIron,
      sillMat: warmStone,
    });
    cutConservatoryWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: cx,
      y0: 60,
      halfU: 10,
      height: 30,
      ironMat: castIron,
      sillMat: warmStone,
    });
  }
  // West & East facades Story 1 & Story 2
  for (const cz of [C + 28, D_WALL - 28]) {
    for (const [wallOuter, inwardSign] of [
      [A, 1],
      [B, -1],
    ]) {
      cutConservatoryWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter,
        inwardSign,
        centerU: cz,
        y0: 18,
        halfU: 12,
        height: 28,
        ironMat: castIron,
        sillMat: warmStone,
      });
      cutConservatoryWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter,
        inwardSign,
        centerU: cz,
        y0: 60,
        halfU: 12,
        height: 30,
        ironMat: castIron,
        sillMat: warmStone,
      });
    }
  }

  // 5. South Main Shop Entrance Porch & 100% Unobstructed Portal (1.6875m wide x 2.4375m tall)
  g.box(MID - 18, 0, D_WALL, MID + 18, FLOOR1_TOP, D_WALL + 12, plinthStone);
  g.box(MID - 15, 0, D_WALL + 12, MID + 15, 1, D_WALL + 14, plinthStone);
  // Porch awning posts strictly outside portal clearance (x = MID-16 and MID+15)
  g.box(MID - 17, 0, D_WALL + 9, MID - 14, 46, D_WALL + 12, oakDark);
  g.box(MID + 14, 0, D_WALL + 9, MID + 17, 46, D_WALL + 12, oakDark);
  // Porch pediment fascia & shop signboard lintel above y=44
  g.box(MID - 18, 44, D_WALL, MID + 18, 51, D_WALL + 13, oakWarm);
  g.box(MID - 14, 45, D_WALL + 12, MID + 14, 50, D_WALL + 14, celadonDark);
  // Cantilevered wrought-iron bracket arm on west porch post for hanging swing sign (x=MID-24..MID-16, y=46..48)
  g.box(MID - 24, 46, D_WALL + 10, MID - 16, 48, D_WALL + 12, castIron, 'forged_metal');

  // CRITICAL: Explicitly carve the south entrance portal & porch passage cleanly via g.clearBox
  // Clear width: 27 cells = 1.6875m >= 0.90m; clear height: 39 cells = 2.4375m >= 1.95m
  g.clearBox(MID - 13, FLOOR1_TOP, D_WALL - 8, MID + 13, 40, D_WALL + 15);
  // Clean cast-iron portal arch frame strictly outside cleared opening
  g.box(MID - 15, FLOOR1_TOP, D_WALL - 2, MID - 14, 42, D_WALL + 1, castIron);
  g.box(MID + 14, FLOOR1_TOP, D_WALL - 2, MID + 15, 42, D_WALL + 1, castIron);
  g.box(MID - 15, 41, D_WALL - 2, MID + 15, 43, D_WALL + 1, castIron);

  // 6. Vaulted Cast-Iron Ribbed Barrel Conservatory Roof & Skylights (y=104..160)
  // Perimeter copper eaves gutter overhang
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE + 4, D_WALL + 4, celadonDark);
  g.clearBox(A + 6, PLATE, C + 6, B - 6, PLATE + 5, D_WALL - 6);

  // Barrel-vaulted conservatory iron ribs spanning along Z (curved cross-section in X-Y)
  const vaultHalfW = 62;
  const vaultH = 44;
  for (let dy = 0; dy <= vaultH; dy += 2) {
    const t = dy / vaultH;
    const halfSpan = Math.max(4, Math.round(vaultHalfW * Math.sqrt(Math.max(0.02, 1 - t * t))));
    const y = PLATE + 4 + dy;
    const isPurlin = dy === 0 || dy === 16 || dy === 32 || dy === vaultH;
    // West & East vaulted iron ribs every 18 cells along Z
    for (let rz = C + 4; rz <= D_WALL - 4; rz += 18) {
      g.box(MID - halfSpan - 1, y, rz - 1, MID - halfSpan + 1, y + 2, rz + 1, castIron);
      g.box(MID + halfSpan - 1, y, rz - 1, MID + halfSpan + 1, y + 2, rz + 1, castIron);
    }
    // Longitudinal purlins & solid celadon end gables
    if (isPurlin) {
      g.box(MID - halfSpan - 1, y, C + 2, MID - halfSpan + 1, y + 2, D_WALL - 2, celadonDark);
      g.box(MID + halfSpan - 1, y, C + 2, MID + halfSpan + 1, y + 2, D_WALL - 2, celadonDark);
    }
    // South & North curved gable glasshouse end arches
    g.box(MID - halfSpan, y, C, MID - halfSpan + 2, y + 2, C + 3, celadon);
    g.box(MID + halfSpan - 2, y, C, MID + halfSpan, y + 2, C + 3, celadon);
    g.box(MID - halfSpan, y, D_WALL - 3, MID - halfSpan + 2, y + 2, D_WALL, celadon);
    g.box(MID + halfSpan - 2, y, D_WALL - 3, MID + halfSpan, y + 2, D_WALL, celadon);
  }
  // Ornate brass botanical roof ridge cresting (y=148..160)
  g.box(MID - 3, PLATE + 4 + vaultH, C + 2, MID + 3, PLATE + 7 + vaultH, D_WALL - 2, celadonDark);
  for (const fz of [C + 8, MID - 10, D_WALL - 8]) {
    g.box(MID - 1, PLATE + 7 + vaultH, fz - 1, MID + 1, PLATE + 12 + vaultH, fz + 1, brassAccent, 'forged_metal');
  }
  // Faceted barrel-vault roof skylight panes seated strictly inside the elliptical iron ribs and end gables.
  // With intrinsic XYZ Euler angles, Rx(-PI/2) * Ry(b) aligns local +X to (cos b, -sin b, 0) and local +Y to (0, 0, -1).
  const vaultProfile = [
    [61, PLATE + 4],
    [57, PLATE + 20],
    [42, PLATE + 36],
    [28, PLATE + 42.5],
    [4, PLATE + 47.5],
  ];
  const vaultSpanZ = round4(99 * VS);
  const vaultMidZ = wz((C + D_WALL + 1) * 0.5);
  const pitchX = round4(-Math.PI * 0.5);
  for (let i = 0; i < vaultProfile.length - 1; i += 1) {
    const [x0, y0] = vaultProfile[i];
    const [x1, y1] = vaultProfile[i + 1];
    const slopeLen = round4(Math.hypot(x0 - x1, y0 - y1) * VS);
    const midX = (x0 + x1) * 0.5;
    const midY = wy((y0 + y1) * 0.5);
    const tiltEast = round4(Math.atan2(-(y0 - y1), x0 - x1));
    glassSpecs.push(
      {
        position: [wx(MID + 0.5 - midX), midY, vaultMidZ],
        size: [slopeLen, vaultSpanZ],
        rotation: [pitchX, -tiltEast, 0],
        tint: 0xc2e6dc,
      },
      {
        position: [wx(MID + 0.5 + midX), midY, vaultMidZ],
        size: [slopeLen, vaultSpanZ],
        rotation: [pitchX, tiltEast, 0],
        tint: 0xc2e6dc,
      }
    );
  }

  ctx.inspectGrid?.(g, 'root');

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

  const clothParts = Object.freeze([
    Object.freeze({
      id: 'florist_west_bay_awning_cloth',
      position: Object.freeze([round4(wx(A + 28) + dxShift), wy(46), round4(wz(D_WALL + 13) + dzShift)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([round4(36 * VS), 0.45]),
      tint: 0x5a948c,
      pin: 'top',
    }),
    Object.freeze({
      id: 'florist_east_bay_awning_cloth',
      position: Object.freeze([round4(wx(B - 28) + dxShift), wy(46), round4(wz(D_WALL + 13) + dzShift)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([round4(36 * VS), 0.45]),
      tint: 0x5a948c,
      pin: 'top',
    }),
  ]);

  const roofVentPivot = Object.freeze([round4(wx(MID + 0.5) + dxShift), wy(148), round4(wz(78.5) + dzShift)]);
  const swingSignPivot = Object.freeze([round4(wx(MID - 20) + dxShift), wy(46), round4(wz(D_WALL + 11.5) + dzShift)]);
  const kineticParts = Object.freeze([
    Object.freeze({ ...KINETIC_PARTS[0], pivot: roofVentPivot }),
    Object.freeze({ ...KINETIC_PARTS[1], pivot: swingSignPivot }),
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

  // Attach real named movable child meshes for roof vent leaf and hanging shop sign
  const roofVentChild = buildRoofVentChildMesh(effectiveCtx, roofVentPivot, dxShift, dzShift);
  const swingSignChild = buildSwingSignChildMesh(effectiveCtx, swingSignPivot, dxShift, dzShift);

  handle.object3D.children = [roofVentChild, swingSignChild];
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.625,10.125,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.45,"hz":3.2,"floorY":0,"ceiling":8.6062}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([Object.freeze({ "node": "florist_roof_vent_leaf", "label": "温室屋脊锻铁可启闭通风天窗扇", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([0.0001, 9.25, -0.3124]), "amplitude": 0.6283, "speed": 1.2 }), Object.freeze({ "node": "florist_swing_sign", "label": "门廊西侧锻铁悬挂花艺招牌", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([0, 0, 1]), "pivot": Object.freeze([-1.2812, 2.875, 3.7501]), "amplitude": 0.3142, "speed": 1.5 })]);
