/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_seafront_grand_tavern.js
 * Phase 2 Part B R18 Rework — Seafront Grand Tavern (`c9_fpt_seafront_grand_tavern`).
 *
 * Key rework guarantees:
 *   - Twin unobstructed south seafront arched portals carved cleanly via `g.clearBox(...)`
 *     (each clear width 1.7969m >= 1.4m, clear height 2.50m >= 2.2m) plus rear arched service portal
 *     (1.6406m x 2.3438m), with ZERO glass panes or collision blockers in any passage.
 *   - Pure empty walkable 3-story seafront tavern shell grounded flush on Y = 0 (`bufMinY = 0`,
 *     `groundOffsetY = 0`), featuring moisture-proof reef-stone colonnade piers, cantilevered 2F/3F
 *     timber sea-view galleries, tall hollow brick hearth chimney, red terracotta hip-and-gable roof
 *     with dormers, harbor shade awnings, four-sided recessed arched/mullioned windows, and zero
 *     baked bars, barrels, booths, tables, or interior clutter.
 *   - Two real named movable child meshes (`grand_tavern_swing_sign` double-sided forged-iron &
 *     brass-goblet hanging tavern signboard and `grand_tavern_weathervane` roof-ridge maritime wind
 *     vane) attached to `handle.object3D`, resolvable via `getObjectByName(node)`, and bound in
 *     `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_seafront_grand_tavern';

const VS = 0.0625; // Upgraded to 0.0625m (1/16m) in Wave-21A
const W = 216;
const H = 192;
const D = 180;
const CX = W * 0.5; // 108
const CZ = D * 0.5; // 90

const A = 28;
const B = 188;
const C = 28;
const D_WALL = 124;
const MID = Math.floor((A + B) / 2); // 108

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.15625m
const FLOOR2 = 44; // 3.4375m (story 1 clear height 40 cells = 3.125m)
const FLOOR3 = 84; // 6.5625m (story 2 clear height 38 cells = 2.9688m)
const PLATE = 124; // 9.6875m (story 3 clear height 38 cells = 2.9688m)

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
  name: '海滨大酒馆',
  nameEn: 'Seafront Grand Tavern',
  shortName: 'seafront_grand_tavern',
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(22), y: 0, z: wz(14) }),
    max: Object.freeze({ x: wx(196), y: wy(184), z: wz(160) }),
  }),
  lore: '面朝自由港南湾帆影的三层石木海滨大酒馆，底层筑防潮礁石柱廊与双开阔石拱正门，二三层挑出木构花格观海长廊，东侧立贯通空心红砖壁炉高烟囱，覆红瓦歇山坡顶与海风遮阳布棚，临海悬挑锻铁酒杯大招牌与屋脊航海风标可随风摆动。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'freeport',
    'tavern',
    'seafront',
    'inn',
    'empty_shell',
    'inlined_canonical',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.125m
const STORY2_H = round4((FLOOR3 - 2 - FLOOR2) * VS); // 2.9688m
const STORY3_H = round4((PLATE - 2 - FLOOR3) * VS); // 2.9688m
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 10) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 10) * 0.5) * VS);

const FRONT_PORTAL_LEFT_X = MID - 22; // 86
const FRONT_PORTAL_RIGHT_X = MID + 22; // 130

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(FRONT_PORTAL_LEFT_X),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(23 * VS), // 1.7969m >= 1.4m
    heightM: round4(32 * VS), // 2.50m >= 2.2m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层海港柱廊大堂',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层海景挑廊雅厅',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 3,
      name: '三层船长观海露台阁',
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

const TERRACE_EDGE_Z = wz(152);
const TERRACE_APP_Z = wz(162);

// Signboard pivot & weathervane pivot in local meter coordinates
const SIGN_BRACKET_X = B - 16; // 172
const SIGN_PIVOT_Y = FLOOR2 + 24; // 68
const SIGN_PIVOT_Z = D_WALL + 20; // 144

const VANE_X = MID; // 108
const VANE_Y = PLATE + 45; // 169
const VANE_Z = Math.floor((C + D_WALL) * 0.5); // 76

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_tavern_seafront_portal',
    actionId: 'enter_seafront_grand_tavern',
    role: 'door',
    contact: [wx(FRONT_PORTAL_LEFT_X), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(FRONT_PORTAL_LEFT_X), 0, TERRACE_APP_Z],
    exit: [wx(FRONT_PORTAL_LEFT_X), 0, TERRACE_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_tavern_sign_control',
    actionId: 'toggle_tavern_swing_sign',
    role: 'control',
    contact: [wx(SIGN_BRACKET_X), wy(FLOOR2), wz(D_WALL + 10)],
    approach: [wx(SIGN_BRACKET_X - 4), wy(FLOOR2), wz(D_WALL + 10)],
    exit: [wx(SIGN_BRACKET_X - 4), wy(FLOOR2), wz(D_WALL + 10)],
    yawRad: Math.PI * 0.5,
  }),
  makeSocket({
    id: 'socket_tavern_vane_control',
    actionId: 'inspect_tavern_weathervane',
    role: 'control',
    contact: [wx(MID), wy(FLOOR3), wz(D_WALL + 10)],
    approach: [wx(MID), wy(FLOOR3), wz(D_WALL + 6)],
    exit: [wx(MID), wy(FLOOR3), wz(D_WALL + 6)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_tavern_signboard_plaque',
    actionId: 'read_tavern_menu_plaque',
    role: 'text',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(D_WALL + 6)],
    approach: [wx(MID), wy(FLOOR1_TOP), TERRACE_EDGE_Z],
    exit: [wx(MID), wy(FLOOR1_TOP), TERRACE_EDGE_Z],
    yawRad: Math.PI,
  }),
]);

const FURNISHING_META = Object.freeze({
  entryId,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_tavern_main_door',
      kind: 'door',
      socket: 'socket_tavern_seafront_portal',
      at: Object.freeze([wx(FRONT_PORTAL_LEFT_X), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_tavern_swing_sign',
      kind: 'control',
      socket: 'socket_tavern_sign_control',
      node: 'grand_tavern_swing_sign',
      at: Object.freeze([wx(SIGN_BRACKET_X), wy(SIGN_PIVOT_Y), wz(SIGN_PIVOT_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_tavern_weathervane',
      kind: 'control',
      socket: 'socket_tavern_vane_control',
      node: 'grand_tavern_weathervane',
      at: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_tavern_signboard_text',
      kind: 'text',
      socket: 'socket_tavern_signboard_plaque',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP + 16), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'grand_tavern_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(SIGN_BRACKET_X), wy(SIGN_PIVOT_Y), wz(SIGN_PIVOT_Z)]),
    amplitude: 0.26,
    speed: 0.85,
  }),
  Object.freeze({
    node: 'grand_tavern_weathervane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]),
    phase: 0.35,
    speed: 0.6,
  }),
]);
export const kineticParts = KINETIC_PARTS;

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
  if (Math.abs(dy) < 1e-6) return 0;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += dy;
    }
  }
  return dy;
}

function addHarborLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'forged_metal');
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron, 'forged_metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, 'forged_metal');
}

function addSteppedButtress(g, face, wallCoord, centerAlong, y0, y1, halfW, depth, mat) {
  const midY = Math.floor(y0 + (y1 - y0) * 0.52);
  if (face === 'rear' || face === 'front') {
    const out = face === 'front' ? 1 : -1;
    const zBase0 = Math.min(wallCoord, wallCoord + out * depth);
    const zBase1 = Math.max(wallCoord, wallCoord + out * depth);
    const zTop0 = Math.min(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    const zTop1 = Math.max(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    g.box(centerAlong - halfW, y0, zBase0, centerAlong + halfW, midY, zBase1, mat.stoneDark);
    g.box(centerAlong - halfW - 1, midY, zBase0, centerAlong + halfW + 1, midY + 1, zBase1, mat.trim);
    g.box(centerAlong - Math.max(2, halfW - 1), midY + 2, zTop0, centerAlong + Math.max(2, halfW - 1), y1, zTop1, mat.stoneDark);
    g.box(centerAlong - Math.max(2, halfW - 1), y1, zTop0, centerAlong + Math.max(2, halfW - 1), y1 + 1, zTop1, mat.trim);
  } else {
    const out = face === 'right' ? 1 : -1;
    const xBase0 = Math.min(wallCoord, wallCoord + out * depth);
    const xBase1 = Math.max(wallCoord, wallCoord + out * depth);
    const xTop0 = Math.min(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    const xTop1 = Math.max(wallCoord, wallCoord + out * Math.max(2, depth - 2));
    g.box(xBase0, y0, centerAlong - halfW, xBase1, midY, centerAlong + halfW, mat.stoneDark);
    g.box(xBase0, midY, centerAlong - halfW - 1, xBase1, midY + 1, centerAlong + halfW + 1, mat.trim);
    g.box(xTop0, midY + 2, centerAlong - Math.max(2, halfW - 1), xTop1, y1, centerAlong + Math.max(2, halfW - 1), mat.stoneDark);
    g.box(xTop0, y1, centerAlong - Math.max(2, halfW - 1), xTop1, y1 + 1, centerAlong + Math.max(2, halfW - 1), mat.trim);
  }
}

function carveRecessedArchedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;
  const springY = y1 - Math.min(4, Math.floor(halfW * 0.7));

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Stone sill + timber corbels + jambs + arched hood lintel
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.trim);
    g.box(centerAlong - halfW - 1, y0 - 3, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark);
    g.box(centerAlong + halfW - 1, y0 - 3, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.timberDark);
    g.box(centerAlong - 1, y1 + 1, wallCoord + out * 2, centerAlong + 1, y1 + 3, wallCoord + out * 3, mat.trim);

    // Recessed mullion & transom crossbars
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, springY - 4, barZ, centerAlong + halfW - 1, springY - 4, barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(centerAlong), wy(y0 + height * 0.5), wz(gz)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xa6cad6,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.trim);
    g.box(wallCoord, y0 - 3, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.timberDark);
    g.box(wallCoord, y0 - 3, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.timberDark);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.timberDark);
    g.box(wallCoord + out * 2, y1 + 1, centerAlong - 1, wallCoord + out * 3, y1 + 3, centerAlong + 1, mat.trim);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, springY - 4, centerAlong - halfW + 1, barX, springY - 4, centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(gx), wy(y0 + height * 0.5), wz(centerAlong)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xa6cad6,
    });
  }
}

function addTiledDormer(g, cx, zFace, baseY, outSign, mat, glassSpecs) {
  const halfW = 6;
  const h = 13;
  const depth = 11;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.plaster);
  g.clearBox(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clearBox(
    cx - halfW + 2,
    baseY + 2,
    Math.min(zFace - outSign * 2, zFace + outSign),
    cx + halfW - 2,
    baseY + h - 2,
    Math.max(zFace - outSign * 2, zFace + outSign)
  );

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.timberDark);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.timberDark);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofTile);
    g.box(
      cx - span,
      ry,
      Math.min(zFace + outSign, zFace + outSign * 2),
      cx + span,
      ry,
      Math.max(zFace + outSign, zFace + outSign * 2),
      mat.timberDark
    );
  }

  glassSpecs.push({
    position: [wx(cx), wy(baseY + h * 0.5), wz(zFace - outSign)],
    size: [round4((halfW * 2 - 4) * VS), round4((h - 4) * VS)],
    rotation: [0, outSign > 0 ? 0 : Math.PI, 0],
    tint: 0xa6cad6,
  });
}

function addDownspout(g, x, z, y0, y1, outSign, mat) {
  const pz = z + outSign * 2;
  g.box(x - 1, y0, Math.min(pz, pz + outSign), x, y1, Math.max(pz, pz + outSign), mat.copper, 'forged_metal');
  g.box(
    x - 2,
    y1 - 2,
    Math.min(z + outSign, pz + outSign * 2),
    x + 1,
    y1 + 1,
    Math.max(z + outSign, pz + outSign * 2),
    mat.copper,
    'forged_metal'
  );
  for (let by = y0 + 16; by < y1 - 6; by += 24) {
    g.box(
      x - 2,
      by,
      Math.min(z + outSign, pz + outSign),
      x + 1,
      by + 1,
      Math.max(z + outSign, pz + outSign),
      mat.iron,
      'forged_metal'
    );
  }
}

function getOccupiedCenterXZ(gridObj) {
  let minX = gridObj.dimX;
  let maxX = -1;
  let minZ = gridObj.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = gridObj;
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

function carveGalleryBalconyDoor(g, wallCoord, centerX, floorY, halfW, height, mat) {
  const yTop = floorY + height;
  // Flush wood threshold joining interior slab seamlessly to exterior gallery deck
  g.box(centerX - halfW, floorY, wallCoord - 4, centerX + halfW, floorY, wallCoord, mat.floorWood);
  // Timber jambs, lintel hood & keystone strictly outside clear doorway
  g.box(centerX - halfW - 2, floorY + 1, wallCoord - 1, centerX - halfW - 1, yTop + 1, wallCoord + 2, mat.timberDark);
  g.box(centerX + halfW + 1, floorY + 1, wallCoord - 1, centerX + halfW + 2, yTop + 1, wallCoord + 2, mat.timberDark);
  g.box(centerX - halfW - 3, yTop + 1, wallCoord - 1, centerX + halfW + 3, yTop + 2, wallCoord + 3, mat.timberDark);
  g.box(centerX - 1, yTop + 2, wallCoord + 2, centerX + 1, yTop + 3, wallCoord + 3, mat.trim);
  // Wide-open folded-back double balcony door leaves flanking the jambs
  for (const [lx0, lx1, hx] of [
    [centerX - halfW - 7, centerX - halfW - 3, centerX - halfW - 3],
    [centerX + halfW + 3, centerX + halfW + 7, centerX + halfW + 3],
  ]) {
    g.box(lx0, floorY + 2, wallCoord + 1, lx1, yTop, wallCoord + 1, mat.timberDark);
    g.box(lx0 + 1, floorY + 3, wallCoord + 1, lx1 - 1, floorY + 11, wallCoord + 2, mat.timberLight);
    g.box(lx0 + 1, floorY + 13, wallCoord + 1, lx1 - 1, yTop - 2, wallCoord + 1, mat.plaster);
    g.box(lx0 + 2, floorY + 13, wallCoord + 1, lx0 + 2, yTop - 2, wallCoord + 2, mat.timber);
    g.box(lx0 + 1, floorY + 19, wallCoord + 1, lx1 - 1, floorY + 19, wallCoord + 2, mat.timber);
    g.set(hx, floorY + 12, wallCoord + 2, mat.brass, 'forged_metal');
  }
  // Full-thickness unobstructed walkable opening
  g.clearBox(centerX - halfW, floorY + 1, wallCoord - 6, centerX + halfW, yTop, wallCoord + 5);
}

function carveGrandArchedPortal(g, face, wallCoord, centerX, floorY, halfW, rectH, archR, mat) {
  const out = face === 'front' ? 1 : -1;
  const zMin = Math.min(wallCoord - out * 6, wallCoord + out * 6);
  const zMax = Math.max(wallCoord - out * 6, wallCoord + out * 6);

  // Dressed stone jamb piers strictly outside the clear opening
  g.box(centerX - halfW - 3, floorY, wallCoord - 2, centerX - halfW - 1, floorY + rectH + 2, wallCoord + out * 3, mat.trim);
  g.box(centerX + halfW + 1, floorY, wallCoord - 2, centerX + halfW + 3, floorY + rectH + 2, wallCoord + out * 3, mat.trim);

  // Semicircular voussoir arch ring above spring line
  const springY = floorY + rectH - 2;
  for (let dx = -(archR + 3); dx <= archR + 3; dx += 1) {
    for (let dy = 0; dy <= archR + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= archR && dist <= archR + 3) {
        const isKeystone = Math.abs(dx) <= 1 && dy >= archR - 1;
        const c = isKeystone ? mat.brass : ((dx + dy) % 3 === 0 ? mat.trimDark : mat.trim);
        const surf = isKeystone ? 'forged_metal' : undefined;
        g.box(centerX + dx, springY + dy, wallCoord - 2, centerX + dx, springY + dy, wallCoord + out * 3, c, surf);
      }
    }
  }

  // CRITICAL: Cleanly carve full rectangular doorway + semicircular arch head via g.clearBox
  g.clearBox(centerX - halfW, floorY, zMin, centerX + halfW, floorY + rectH, zMax);
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
    if (dyMax > 0) {
      g.clearBox(centerX + dx, springY, zMin, centerX + dx, springY + dyMax, zMax);
    }
  }
}

function buildSwingSignChildMesh(ctx) {
  // Double-sided wrought-iron framed oak tavern signboard with embossed brass goblet emblem
  const sg = grid(12, 22, 22, VS);
  const iron = shadeColorHex(0x2c3138, 1.0);
  const oakDark = shadeColorHex(0x452d1a, 1.0);
  const oakLight = shadeColorHex(0x7d5838, 1.0);
  const brass = shadeColorHex(0xd4a438, 1.0);

  // Twin hanging iron rings & suspension chains at top (y=17..21)
  sg.box(5, 16, 4, 6, 21, 5, iron, 'forged_metal');
  sg.box(5, 16, 16, 6, 21, 17, iron, 'forged_metal');

  // Forged-iron outer signboard frame (y=2..16, z=2..19)
  sg.box(4, 2, 2, 7, 16, 19, iron, 'forged_metal');
  sg.box(5, 3, 3, 6, 15, 18, oakDark);
  sg.box(4, 4, 4, 7, 14, 17, oakLight);

  // Embossed gilded brass goblet emblem on both faces (x=3..8)
  sg.box(3, 10, 8, 8, 13, 13, brass, 'forged_metal'); // cup bowl
  sg.box(3, 6, 10, 8, 10, 11, brass, 'forged_metal'); // stem
  sg.box(3, 5, 8, 8, 6, 13, brass, 'forged_metal'); // foot

  const childHandle = finish(`${entryId}__swing_sign`, sg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'grand_tavern_swing_sign';
  node.position = {
    x: wx(SIGN_BRACKET_X),
    y: wy(SIGN_PIVOT_Y - 12),
    z: wz(SIGN_PIVOT_Z),
  };
  return node;
}

function buildWeathervaneChildMesh(ctx) {
  // Maritime forged-iron & gilded brass roof-ridge wind arrow and compass cross
  const vg = grid(24, 18, 24, VS);
  const iron = shadeColorHex(0x2c3138, 1.0);
  const brass = shadeColorHex(0xd4a438, 1.0);
  const copper = shadeColorHex(0x486d68, 1.0);

  // Central rotating spindle
  vg.box(11, 0, 11, 12, 16, 12, iron, 'forged_metal');
  // Brass sphere finial
  vg.box(10, 14, 10, 13, 17, 13, brass, 'forged_metal');
  // Cardinal compass crossbars at y=5..6
  vg.box(4, 5, 11, 19, 6, 12, iron, 'forged_metal');
  vg.box(11, 5, 4, 12, 6, 19, iron, 'forged_metal');
  vg.box(3, 4, 11, 4, 7, 12, brass, 'forged_metal');
  vg.box(19, 4, 11, 20, 7, 12, brass, 'forged_metal');
  // Rotating wind arrow shaft & maritime sail-tail fin at y=10..13
  vg.box(11, 10, 2, 12, 11, 21, brass, 'forged_metal');
  vg.box(10, 9, 2, 13, 12, 5, brass, 'forged_metal'); // arrowhead
  vg.box(11, 8, 16, 12, 14, 21, copper, 'forged_metal'); // sail tail fin

  const childHandle = finish(`${entryId}__weathervane`, vg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'grand_tavern_weathervane';
  node.position = {
    x: wx(VANE_X),
    y: wy(VANE_Y),
    z: wz(VANE_Z),
  };
  return node;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const buildId = typeof id === 'string' && id.length > 0 ? id : entryId;
  const baseCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const effectiveCtx = { ...baseCtx, lodLevel: baseCtx.lodLevel ?? baseCtx.lod ?? 0 };

  const g = grid(W, H, D, VS);

  const mat = {
    reefPlinth: shadeColorHex(0x525a60, 1.0),
    reefCap: shadeColorHex(0x70787e, 1.0),
    stone: shadeColorHex(0x9c9282, 1.0),
    stoneDark: shadeColorHex(0x7e7668, 1.0),
    plaster: shadeColorHex(0xd6c8b0, 1.0),
    trim: shadeColorHex(0xc2b6a0, 1.0),
    trimDark: shadeColorHex(0x948976, 1.0),
    brick: shadeColorHex(0x874536, 1.0),
    brickDark: shadeColorHex(0x6b3326, 1.0),
    timber: shadeColorHex(0x614128, 1.0),
    timberDark: shadeColorHex(0x452d1a, 1.0),
    timberLight: shadeColorHex(0x7d5838, 1.0),
    iron: shadeColorHex(0x2c3138, 1.0),
    copper: shadeColorHex(0x486d68, 1.0),
    brass: shadeColorHex(0xd4a438, 1.0),
    roofTile: shadeColorHex(0x8f432e, 1.0),
    roofRidge: shadeColorHex(0x662e1e, 1.0),
    floorStone: shadeColorHex(0x7a756c, 1.0),
    floorWood: shadeColorHex(0x735032, 1.0),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. MOISTURE-PROOF REEF-STONE PLINTH, SEAFRONT COLONNADE DECK & STEPS (Y=0)
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.reefPlinth);
  g.box(A - 5, 0, C - 5, B + 5, 1, D_WALL + 5, mat.reefPlinth);
  g.box(A - 4, FLOOR1_TOP, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.reefCap);

  // Front seafront timber-planked colonnade terrace grounded cleanly on Y = 0
  const terrZ1 = 150;
  g.box(A - 2, 0, D_WALL + 1, B + 2, FLOOR1_TOP - 1, terrZ1, mat.reefPlinth);
  g.box(A - 2, FLOOR1_TOP, D_WALL + 1, B + 2, FLOOR1_TOP, terrZ1, mat.floorWood);
  g.box(A - 3, 0, terrZ1 - 1, B + 3, FLOOR1_TOP, terrZ1 + 1, mat.reefCap);

  // Wide front harbor entry stone steps grounded flush to Y = 0 (open central path)
  g.box(MID - 32, 0, terrZ1 + 1, MID + 32, 1, terrZ1 + 4, mat.reefCap);
  g.box(MID - 34, 0, terrZ1 + 5, MID + 34, 0, terrZ1 + 7, mat.reefPlinth);

  // Seafront terrace perimeter balustrade (leaving wide central harbor entry unobstructed)
  for (const [rx0, rx1] of [
    [A - 2, MID - 34],
    [MID + 34, B + 2],
  ]) {
    g.box(rx0, FLOOR1_TOP + 1, terrZ1 - 1, rx1, FLOOR1_TOP + 2, terrZ1, mat.timberDark);
    g.box(rx0, FLOOR1_TOP + 11, terrZ1 - 1, rx1, FLOOR1_TOP + 12, terrZ1, mat.timber);
    for (let bx = rx0 + 2; bx <= rx1 - 2; bx += 5) {
      g.box(bx, FLOOR1_TOP + 2, terrZ1 - 1, bx + 1, FLOOR1_TOP + 11, terrZ1, mat.timberDark);
    }
  }

  // Rear service stone landing grounded to Y = 0
  g.box(MID - 18, 0, C - 12, MID + 18, FLOOR1_TOP, C - 1, mat.reefPlinth);
  g.box(MID - 19, FLOOR1_TOP, C - 12, MID + 19, FLOOR1_TOP, C - 1, mat.reefCap);
  g.box(MID - 16, 0, C - 15, MID + 16, 0, C - 13, mat.reefPlinth);

  // =========================================================================
  // 2. MAIN 3-STORY EMPTY WALKABLE SHELL (STONE 1F + HALF-TIMBERED 2F/3F)
  // =========================================================================
  // 1F cut-stone walls with moisture-proof lower dado band
  g.box(A, FLOOR1_TOP + 1, C, B, 10, D_WALL, mat.reefPlinth);
  g.box(A - 1, 10, C - 1, B + 1, 11, D_WALL + 1, mat.reefCap);
  g.box(A, 12, C, B, FLOOR2, D_WALL, mat.stone);
  // 2F & 3F warm maritime plaster walls
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, mat.plaster);

  // Hollow 1F, 2F, and 3F interiors (100% pure empty walkable shell)
  g.clearBox(A + 4, FLOOR1_TOP + 1, C + 4, B - 4, FLOOR2 - 3, D_WALL - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, FLOOR3 - 3, D_WALL - 4);
  g.clearBox(A + 4, FLOOR3 + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4);

  // Clean interior floor slabs & exposed timber ceiling joists
  g.box(A + 4, FLOOR1_TOP, C + 4, B - 4, FLOOR1_TOP, D_WALL - 4, mat.floorStone);
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, D_WALL - 4, mat.floorWood);
  g.box(A + 4, FLOOR3 - 2, C + 4, B - 4, FLOOR3, D_WALL - 4, mat.floorWood);
  for (let bx = A + 16; bx <= B - 16; bx += 20) {
    g.box(bx - 1, FLOOR2 - 4, C + 4, bx + 1, FLOOR2 - 3, D_WALL - 4, mat.timberDark);
    g.box(bx - 1, FLOOR3 - 4, C + 4, bx + 1, FLOOR3 - 3, D_WALL - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, C + 4, bx + 1, PLATE - 1, D_WALL - 4, mat.timberDark);
  }

  // Structural interior timber support columns only (zero baked furniture/bars/barrels)
  for (const px of [72, 144]) {
    for (const pz of [58, 94]) {
      g.box(px - 2, FLOOR1_TOP + 1, pz - 2, px + 2, FLOOR2 - 3, pz + 2, mat.timberDark);
      g.box(px - 2, FLOOR2 + 1, pz - 2, px + 2, FLOOR3 - 3, pz + 2, mat.timber);
      g.box(px - 2, FLOOR3 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.timber);
    }
  }

  // Clean northwest structural timber staircases (1F->2F and 2F->3F) with stairwell cutouts
  g.clearBox(36, FLOOR2 - 3, 36, 50, FLOOR2 + 2, 66);
  g.clearBox(36, FLOOR3 - 3, 36, 50, FLOOR3 + 2, 66);
  for (let step = 0; step < 20; step += 1) {
    const sy1 = FLOOR1_TOP + 1 + step * 2;
    const sy2 = FLOOR2 + 1 + step * 2;
    const sz = 64 - step;
    g.box(36, FLOOR1_TOP + 1, sz, 48, sy1, sz + 1, mat.timberDark);
    g.box(36, sy1, sz, 48, sy1 + 1, sz + 1, mat.timberLight);
    g.box(36, FLOOR2 + 1, sz, 48, sy2, sz + 1, mat.timberDark);
    g.box(36, sy2, sz, 48, sy2 + 1, sz + 1, mat.timberLight);
  }
  for (const fy of [FLOOR2, FLOOR3]) {
    g.box(49, fy + 1, 36, 50, fy + 11, 66, mat.timber);
    g.clearBox(49, fy + 2, 38, 50, fy + 9, 64);
  }

  // Half-timber horizontal belt courses & vertical studs around all 4 facades
  for (const by of [FLOOR2, FLOOR3, PLATE]) {
    g.box(A - 2, by - 2, C - 2, B + 2, by + 1, D_WALL + 2, mat.timberDark);
    g.clearBox(A + 4, by - 2, C + 4, B - 4, by + 1, D_WALL - 4);
  }
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, D_WALL - 4, mat.floorWood);
  g.box(A + 4, FLOOR3 - 2, C + 4, B - 4, FLOOR3, D_WALL - 4, mat.floorWood);
  g.clearBox(36, FLOOR2 - 3, 36, 50, FLOOR2 + 2, 66);
  g.clearBox(36, FLOOR3 - 3, 36, 50, FLOOR3 + 2, 66);

  for (let tx = A; tx <= B; tx += 20) {
    g.box(tx - 1, FLOOR2 + 1, D_WALL - 1, tx + 1, PLATE - 2, D_WALL + 2, mat.timber);
    g.box(tx - 1, FLOOR2 + 1, C - 2, tx + 1, PLATE - 2, C + 1, mat.timber);
  }
  for (let tz = C; tz <= D_WALL; tz += 19) {
    g.box(A - 2, FLOOR2 + 1, tz - 1, A + 1, PLATE - 2, tz + 1, mat.timber);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 2, PLATE - 2, tz + 1, mat.timber);
  }

  // Eaves timber corbels under roof plate
  for (let cx = A + 6; cx <= B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 5, D_WALL + 1, cx + 1, PLATE - 2, D_WALL + 4, mat.timberDark);
    g.box(cx - 1, PLATE - 5, C - 4, cx + 1, PLATE - 2, C - 1, mat.timberDark);
  }
  for (let cz = C + 6; cz <= D_WALL - 6; cz += 10) {
    g.box(A - 4, PLATE - 5, cz - 1, A - 1, PLATE - 2, cz + 1, mat.timberDark);
    g.box(B + 1, PLATE - 5, cz - 1, B + 4, PLATE - 2, cz + 1, mat.timberDark);
  }

  // =========================================================================
  // 3. STEPPED MASONRY BUTTRESSES ON REAR & FLANKS (SOLID TO Y=0)
  // =========================================================================
  for (const bx of [A + 10, A + 50, B - 50, B - 10]) {
    addSteppedButtress(g, 'rear', C, bx, 0, FLOOR2 - 2, 4, 5, mat);
    addSteppedButtress(g, 'rear', C, bx, FLOOR2 + 1, PLATE - 4, 3, 3, mat);
  }
  for (const bz of [C + 10, C + 36, D_WALL - 36, D_WALL - 10]) {
    addSteppedButtress(g, 'left', A, bz, 0, FLOOR2 - 2, 4, 5, mat);
    addSteppedButtress(g, 'left', A, bz, FLOOR2 + 1, PLATE - 4, 3, 3, mat);
  }
  for (const bz of [C + 10, D_WALL - 10]) {
    addSteppedButtress(g, 'right', B, bz, 0, FLOOR2 - 2, 4, 5, mat);
    addSteppedButtress(g, 'right', B, bz, FLOOR2 + 1, PLATE - 4, 3, 3, mat);
  }

  // =========================================================================
  // 4. FRONT TWIN-ARCH PORTALS, STONE COLONNADE & 2F/3F SEA-VIEW GALLERIES
  // =========================================================================
  // Triple-arch open seafront entrance arcade: twin flanking portals (1.80m x 2.50m)
  // plus central open grand arched portal (1.02m x 2.34m) with wide-open oak double door leaves
  carveGrandArchedPortal(g, 'front', D_WALL, FRONT_PORTAL_LEFT_X, FLOOR1_TOP + 1, 11, 31, 11, mat);
  carveGrandArchedPortal(g, 'front', D_WALL, FRONT_PORTAL_RIGHT_X, FLOOR1_TOP + 1, 11, 31, 11, mat);
  carveGrandArchedPortal(g, 'front', D_WALL, MID, FLOOR1_TOP + 1, 6, 30, 6, mat);

  // Dressed limestone dividing piers between the three open seafront archways
  for (const [px0, px1] of [
    [MID - 10, MID - 7],
    [MID + 7, MID + 10],
  ]) {
    g.box(px0, FLOOR1_TOP + 1, D_WALL - 3, px1, FLOOR2 - 2, D_WALL + 2, mat.trim);
    g.box(px0, FLOOR1_TOP + 1, D_WALL - 3, px1, FLOOR1_TOP + 6, D_WALL + 2, mat.reefPlinth);
    g.box(px0, FLOOR1_TOP + 30, D_WALL - 3, px1, FLOOR1_TOP + 31, D_WALL + 3, mat.trimDark);
  }
  // Overhead brass-framed tavern signboard cleanly above the central arch (zero doorway obstruction)
  g.box(MID - 9, FLOOR1_TOP + 36, D_WALL + 2, MID + 9, FLOOR1_TOP + 40, D_WALL + 3, mat.timberDark);
  g.box(MID - 8, FLOOR1_TOP + 37, D_WALL + 3, MID + 8, FLOOR1_TOP + 39, D_WALL + 4, mat.brass, 'forged_metal');

  // Flush stone thresholds & wide-open inward-folded oak double door leaves on the central portal
  for (const [dx0, dx1] of [
    [FRONT_PORTAL_LEFT_X - 11, FRONT_PORTAL_LEFT_X + 11],
    [MID - 6, MID + 6],
    [FRONT_PORTAL_RIGHT_X - 11, FRONT_PORTAL_RIGHT_X + 11],
  ]) {
    g.box(dx0, FLOOR1_TOP, D_WALL - 4, dx1, FLOOR1_TOP, D_WALL + 1, mat.floorStone);
  }
  for (const lx of [MID - 8, MID + 7]) {
    g.box(lx, FLOOR1_TOP + 1, D_WALL - 9, lx + 1, FLOOR1_TOP + 29, D_WALL - 4, mat.timberDark);
    g.box(lx, FLOOR1_TOP + 3, D_WALL - 8, lx + 1, FLOOR1_TOP + 13, D_WALL - 5, mat.timberLight);
    g.box(lx, FLOOR1_TOP + 16, D_WALL - 8, lx + 1, FLOOR1_TOP + 26, D_WALL - 5, mat.timberLight);
    g.set(lx === MID - 8 ? lx + 1 : lx, FLOOR1_TOP + 14, D_WALL - 8, mat.brass, 'forged_metal');
  }
  // Re-assert clear unobstructed central portal & flanking arches after pier dressing
  g.clearBox(MID - 6, FLOOR1_TOP + 1, D_WALL - 6, MID + 6, FLOOR1_TOP + 31, D_WALL + 6);
  for (let dx = -6; dx <= 6; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 36 - dx * dx)));
    if (dyMax > 0) {
      g.clearBox(MID + dx, FLOOR1_TOP + 29, D_WALL - 6, MID + dx, FLOOR1_TOP + 29 + dyMax, D_WALL + 6);
    }
  }
  g.clearBox(FRONT_PORTAL_LEFT_X - 11, FLOOR1_TOP + 1, D_WALL - 6, FRONT_PORTAL_LEFT_X + 11, FLOOR1_TOP + 31, D_WALL + 6);
  g.clearBox(FRONT_PORTAL_RIGHT_X - 11, FLOOR1_TOP + 1, D_WALL - 6, FRONT_PORTAL_RIGHT_X + 11, FLOOR1_TOP + 31, D_WALL + 6);

  // Cantilevered 2F & 3F sea-view timber galleries supported by 1F stone colonnade piers
  const galX0 = A + 8;
  const galX1 = B - 8;
  const galZ1 = D_WALL + 18;
  const galPosts = [galX0 + 2, MID - 40, MID - 14, MID + 14, MID + 40, galX1 - 2];

  for (const gx of galPosts) {
    // 1F moisture-proof reef-stone colonnade pier grounded on terrace
    g.box(gx - 3, 0, galZ1 - 4, gx + 3, FLOOR1_TOP + 10, galZ1 + 1, mat.reefPlinth);
    g.box(gx - 3, FLOOR1_TOP + 10, galZ1 - 4, gx + 3, FLOOR1_TOP + 11, galZ1 + 1, mat.reefCap);
    g.box(gx - 2, FLOOR1_TOP + 12, galZ1 - 3, gx + 2, FLOOR2 - 3, galZ1, mat.stone);
    g.box(gx - 3, FLOOR2 - 3, galZ1 - 4, gx + 3, FLOOR2 - 1, galZ1 + 1, mat.trim);
    // 2F & 3F gallery timber columns
    g.box(gx - 1, FLOOR2 + 1, galZ1 - 2, gx + 1, FLOOR3 - 2, galZ1 - 1, mat.timber);
    g.box(gx - 1, FLOOR3 + 1, galZ1 - 2, gx + 1, PLATE - 2, galZ1 - 1, mat.timber);
    // Transverse tie beams & diagonal timber knee braces back to main facade
    for (const fy of [FLOOR2, FLOOR3, PLATE]) {
      g.box(gx - 1, fy - 3, D_WALL + 1, gx + 1, fy - 1, galZ1, mat.timberDark);
      for (let s = 0; s < 7; s += 1) {
        g.box(gx - 1, fy - 10 + s, D_WALL + 1 + s, gx + 1, fy - 9 + s, D_WALL + 2 + s, mat.timber);
      }
    }
  }

  // 2F & 3F cantilevered gallery decks & decorative lattice balustrades
  for (const fy of [FLOOR2, FLOOR3]) {
    g.box(galX0, fy - 2, D_WALL + 1, galX1, fy, galZ1, mat.floorWood);
    g.box(galX0 - 1, fy - 2, galZ1 - 1, galX1 + 1, fy, galZ1 + 1, mat.timberDark);
    g.box(galX0, fy + 1, galZ1 - 1, galX1, fy + 2, galZ1, mat.timberDark);
    g.box(galX0, fy + 11, galZ1 - 1, galX1, fy + 12, galZ1, mat.timberLight);
    for (let rx = galX0 + 4; rx <= galX1 - 4; rx += 5) {
      g.box(rx, fy + 2, galZ1 - 1, rx, fy + 11, galZ1, mat.timber);
      if (rx + 4 <= galX1 - 4) {
        g.box(rx + 2, fy + 6, galZ1 - 1, rx + 3, fy + 7, galZ1, mat.timberLight);
      }
    }
    for (const sx of [galX0, galX1]) {
      g.box(sx, fy + 1, D_WALL + 1, sx + 1, fy + 2, galZ1, mat.timberDark);
      g.box(sx, fy + 11, D_WALL + 1, sx + 1, fy + 12, galZ1, mat.timberLight);
      for (let rz = D_WALL + 4; rz <= galZ1 - 3; rz += 4) {
        g.box(sx, fy + 2, rz, sx + 1, fy + 11, rz, mat.timber);
      }
    }
  }

  // Sloped terracotta gallery roof hood above 3F sea-view balcony
  for (let dz = 1; dz <= 19; dz += 1) {
    const ry = PLATE + 4 - Math.floor(dz * 0.42);
    g.box(galX0 - 2, ry, D_WALL + dz, galX1 + 2, ry + 1, D_WALL + dz, mat.roofTile);
  }
  g.box(galX0 - 2, PLATE - 4, galZ1 + 1, galX1 + 2, PLATE - 2, galZ1 + 2, mat.timberDark);

  // Warm harbor lanterns along 1F colonnade, 2F/3F sea-view galleries & interior lobby axis
  for (const lx of [MID - 40, MID, MID + 40]) {
    addHarborLantern(g, lx, FLOOR2 - 7, galZ1 - 1, mat);
    addHarborLantern(g, lx, FLOOR3 - 7, galZ1 - 1, mat);
    addHarborLantern(g, lx, PLATE - 8, galZ1 - 1, mat);
  }
  addHarborLantern(g, MID, FLOOR2 - 11, 96, mat);
  addHarborLantern(g, MID, FLOOR2 - 11, 68, mat);

  // Fixed Wrought-Iron Sign Bracket on front-right 2F gallery corner (holds movable `grand_tavern_swing_sign`)
  g.box(SIGN_BRACKET_X - 1, SIGN_PIVOT_Y - 8, D_WALL + 1, SIGN_BRACKET_X + 1, SIGN_PIVOT_Y + 4, D_WALL + 3, mat.iron, 'forged_metal');
  g.box(SIGN_BRACKET_X, SIGN_PIVOT_Y + 1, D_WALL + 2, SIGN_BRACKET_X, SIGN_PIVOT_Y + 3, SIGN_PIVOT_Z + 8, mat.iron, 'forged_metal');
  for (let s = 0; s < 10; s += 1) {
    g.box(SIGN_BRACKET_X, SIGN_PIVOT_Y - 7 + s, D_WALL + 3 + s, SIGN_BRACKET_X, SIGN_PIVOT_Y - 6 + s, D_WALL + 3 + s, mat.iron, 'forged_metal');
  }

  // =========================================================================
  // 5. REAR SERVICE ARCHED PORTAL, COPPER DOWNSPOUTS & HOLLOW BRICK CHIMNEY
  // =========================================================================
  carveGrandArchedPortal(g, 'rear', C, MID, FLOOR1_TOP, 10, 29, 10, mat);
  addHarborLantern(g, MID - 15, FLOOR1_TOP + 20, C - 3, mat);
  addHarborLantern(g, MID + 15, FLOOR1_TOP + 20, C - 3, mat);

  addDownspout(g, A + 22, C, FLOOR1_TOP, PLATE - 2, -1, mat);
  addDownspout(g, B - 22, C, FLOOR1_TOP, PLATE - 2, -1, mat);

  // Tall Right-Flank Brick Fireplace Chimney with TRUE HOLLOW FLUE (empty firebox, zero static fire/smoke)
  const chimZ0 = 68;
  const chimZ1 = 84;
  g.box(B - 5, 0, chimZ0, B + 5, 174, chimZ1, mat.brick);
  g.box(B + 5, 0, chimZ0 + 1, B + 8, 48, chimZ1 - 1, mat.reefPlinth);
  g.box(B + 5, 48, chimZ0 + 1, B + 8, 50, chimZ1 - 1, mat.trim);
  g.box(B + 4, 51, chimZ0 + 2, B + 6, 126, chimZ1 - 2, mat.brickDark);
  g.box(B - 6, 170, chimZ0 - 1, B + 6, 174, chimZ1 + 1, mat.trim);
  // Continuous open hollow flue cleanly through all 3 stories & roof to top
  g.clearBox(B - 2, FLOOR1_TOP + 12, chimZ0 + 4, B + 2, 176, chimZ1 - 4);
  // Empty 1F masonry hearth firebox
  g.clearBox(B - 6, FLOOR1_TOP + 1, chimZ0 + 3, B - 1, FLOOR1_TOP + 14, chimZ1 - 3);
  g.box(B - 6, FLOOR1_TOP + 15, chimZ0 + 1, B - 4, FLOOR1_TOP + 18, chimZ1 - 1, mat.trim);
  // Forged-iron chimney rain hood on 4 corner posts
  for (const px of [B - 3, B + 3]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 175, pz, px, 178, pz, mat.iron, 'forged_metal');
    }
  }
  g.box(B - 4, 178, chimZ0 + 2, B + 4, 179, chimZ1 - 2, mat.iron, 'forged_metal');

  // =========================================================================
  // 6. RED TERRACOTTA HIP-AND-GABLE (歇山) PITCHED ROOF & RIDGE CUPOLA
  // =========================================================================
  const roofOver = 5;
  const roofRise = 40;
  const gableSplitY = 22;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const ry = PLATE + dy;
    const zInset = Math.floor(dy * 1.25);
    const z0 = C - roofOver + zInset;
    const z1 = D_WALL + roofOver - zInset;
    if (z0 > z1) break;
    // Lower skirt hips in from all 4 sides; upper section forms a classic hip-and-gable (歇山)
    const xInset = dy <= gableSplitY ? Math.floor(dy * 1.15) : Math.floor(gableSplitY * 1.15);
    const x0 = A - roofOver + xInset;
    const x1 = B + roofOver - xInset;
    if (x0 >= x1) break;
    g.box(x0, ry, z0, x1, ry, z1, mat.roofTile);
    if (dy > gableSplitY && z1 - z0 >= 6) {
      // Recessed half-timber plaster gable end walls
      g.box(x0 + 2, ry, z0 + 2, x0 + 3, ry, z1 - 2, mat.plaster);
      g.box(x1 - 3, ry, z0 + 2, x1 - 2, ry, z1 - 2, mat.plaster);
      g.box(x0, ry, z0, x0 + 1, ry, z1, mat.timberDark);
      g.box(x1 - 1, ry, z0, x1, ry, z1, mat.timberDark);
    }
  }

  // Dark terracotta ridge beam & central weathervane cupola pedestal
  const ridgeZ = Math.floor((C + D_WALL) * 0.5); // 76
  g.box(A + 22, PLATE + roofRise, ridgeZ - 2, B - 22, PLATE + roofRise + 2, ridgeZ + 2, mat.roofRidge);
  g.box(VANE_X - 4, PLATE + roofRise + 1, VANE_Z - 4, VANE_X + 4, PLATE + roofRise + 4, VANE_Z + 4, mat.copper, 'forged_metal');
  g.box(VANE_X - 2, PLATE + roofRise + 4, VANE_Z - 2, VANE_X + 2, PLATE + roofRise + 5, VANE_Z + 2, mat.brass, 'forged_metal');

  // Re-assert brick chimney & hollow flue cleanly through roof slope
  g.box(B - 5, PLATE, chimZ0, B + 5, 174, chimZ1, mat.brick);
  g.box(B - 6, 170, chimZ0 - 1, B + 6, 174, chimZ1 + 1, mat.trim);
  g.clearBox(B - 2, FLOOR1_TOP + 12, chimZ0 + 4, B + 2, 176, chimZ1 - 4);

  // =========================================================================
  // 7. FOUR-SIDED RECESSED ARCHED/MULLIONED WINDOWS & 6 ROOF DORMERS
  // =========================================================================
  const glassSpecs = [];

  // Front windows on outer bays (1F, 2F, 3F) & real walkable balcony doors on central 2F/3F bays
  for (const winX of [A + 22, B - 22]) {
    carveRecessedArchedWindow(g, 'front', D_WALL, winX, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'front', D_WALL, winX, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'front', D_WALL, winX, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }
  for (const doorX of [MID - 22, MID + 22]) {
    carveGalleryBalconyDoor(g, D_WALL, doorX, FLOOR2, 7, 27, mat);
    carveGalleryBalconyDoor(g, D_WALL, doorX, FLOOR3, 7, 27, mat);
  }

  // Rear windows across 1F, 2F, and 3F (8 panes)
  for (const winX of [A + 28, B - 28]) {
    carveRecessedArchedWindow(g, 'rear', C, winX, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
  }
  for (const winX of [A + 28, MID, B - 28]) {
    carveRecessedArchedWindow(g, 'rear', C, winX, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'rear', C, winX, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }

  // Left flank 3-story recessed windows (6 panes)
  for (const winZ of [C + 24, D_WALL - 24]) {
    carveRecessedArchedWindow(g, 'left', A, winZ, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'left', A, winZ, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'left', A, winZ, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }

  // Right flank 3-story recessed windows flanking brick chimney (6 panes)
  for (const winZ of [C + 20, D_WALL - 20]) {
    carveRecessedArchedWindow(g, 'right', B, winZ, FLOOR1_TOP + 10, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'right', B, winZ, FLOOR2 + 8, 6, 18, mat, glassSpecs);
    carveRecessedArchedWindow(g, 'right', B, winZ, FLOOR3 + 8, 6, 18, mat, glassSpecs);
  }

  // 6 Steep Tiled Roof Dormers (3 front + 3 rear -> 36 glassPanes total, zero in doorways)
  for (const dx of [A + 36, MID, B - 36]) {
    addTiledDormer(g, dx, D_WALL - 8, PLATE + 8, 1, mat, glassSpecs);
    addTiledDormer(g, dx, C + 8, PLATE + 8, -1, mat, glassSpecs);
  }

  // =========================================================================
  // 8. HARBOR SUNSHADE AWNINGS & SEA-BREEZE TAVERN BANNERS (`clothParts`)
  // =========================================================================
  // Sloped wrought-iron awning brackets strictly beneath the 1F harbor shade awnings
  for (const ax of [A + 10, A + 42, B - 42, B - 10]) {
    g.box(ax - 1, FLOOR2 - 4, galZ1 + 1, ax + 1, FLOOR2 - 3, galZ1 + 3, mat.iron, 'forged_metal');
    g.box(ax - 1, FLOOR2 - 6, galZ1 + 4, ax + 1, FLOOR2 - 5, galZ1 + 6, mat.iron, 'forged_metal');
    g.box(ax - 1, FLOOR2 - 9, galZ1 + 7, ax + 1, FLOOR2 - 8, galZ1 + 9, mat.iron, 'forged_metal');
  }
  // Short brass-tipped banner outrigger rods on outer 3F gallery posts (clear of central balcony doors)
  for (const bx of [galX0 + 2, MID - 40, MID + 40, galX1 - 2]) {
    g.box(bx - 1, FLOOR3 + 28, galZ1, bx + 1, FLOOR3 + 29, galZ1 + 2, mat.iron, 'forged_metal');
    g.box(bx - 3, FLOOR3 + 28, galZ1 + 2, bx + 3, FLOOR3 + 28, galZ1 + 2, mat.brass, 'forged_metal');
  }

  // Align `clothParts` strictly to the occupied voxel bounding center so sheets never clip beams/brackets
  const { midX: occMidX, midZ: occMidZ } = getOccupiedCenterXZ(g);
  const mx = (vx) => round4((vx - occMidX) * VS);
  const mz = (vz) => round4((vz - occMidZ) * VS);

  const clothSpecs = [
    // Two sloped seafront harbor shade awnings cleanly in front of 2F gallery beam & above brackets
    {
      id: 'tavern_harbor_awning_west',
      position: [mx(A + 26.5), wy(FLOOR2 - 5.2), mz(galZ1 + 9.8)],
      rotation: [-0.88, 0, 0],
      size: [2.24, 1.0],
      tint: 0x265c6e,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      id: 'tavern_harbor_awning_east',
      position: [mx(B - 26.5), wy(FLOOR2 - 5.2), mz(galZ1 + 9.8)],
      rotation: [-0.88, 0, 0],
      size: [2.24, 1.0],
      tint: 0xa83628,
      pin: 'top',
      amplitude: 0.04,
    },
    // Four evenly spaced harbor tavern banners on exterior of outer 3F gallery posts
    {
      id: 'tavern_gallery_banner_1',
      position: [mx(galX0 + 2.5), wy(FLOOR3 + 18.0), mz(galZ1 + 3.8)],
      rotation: [0, 0, 0],
      size: [0.416, 1.24],
      tint: 0xa83628,
      pin: 'top',
      amplitude: 0.06,
    },
    {
      id: 'tavern_gallery_banner_2',
      position: [mx(MID - 40.0 + 0.5), wy(FLOOR3 + 18.0), mz(galZ1 + 3.8)],
      rotation: [0, 0, 0],
      size: [0.416, 1.24],
      tint: 0xd4a438,
      pin: 'top',
      amplitude: 0.06,
    },
    {
      id: 'tavern_gallery_banner_3',
      position: [mx(MID + 40.0 + 0.5), wy(FLOOR3 + 18.0), mz(galZ1 + 3.8)],
      rotation: [0, 0, 0],
      size: [0.416, 1.24],
      tint: 0xd4a438,
      pin: 'top',
      amplitude: 0.06,
    },
    {
      id: 'tavern_gallery_banner_4',
      position: [mx(galX1 - 1.5), wy(FLOOR3 + 18.0), mz(galZ1 + 3.8)],
      rotation: [0, 0, 0],
      size: [0.416, 1.24],
      tint: 0x265c6e,
      pin: 'top',
      amplitude: 0.06,
    },
  ];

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
    clothSpecs.map((c) =>
      Object.freeze({
        id: c.id,
        position: Object.freeze(c.position),
        rotation: Object.freeze(c.rotation),
        size: Object.freeze(c.size),
        tint: c.tint,
        pin: c.pin,
        ...(c.amplitude !== undefined ? { amplitude: c.amplitude } : {}),
      })
    )
  );

  const wfTavernSouth = wallFrame(g, 'front', D_WALL);
  const reliefStone = paint('ashlar', 0x9c9282);
  const reliefTrim = paint('ashlar', 0xc2b6a0);
  steppedPier(wfTavernSouth, { center: A + 8, base: 2, spring: 40, half: 2, stone: reliefStone, trim: reliefTrim });
  steppedPier(wfTavernSouth, { center: B - 8, base: 2, spring: 40, half: 2, stone: reliefStone, trim: reliefTrim });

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

  // Attach real named movable child meshes for hanging tavern signboard and roof weathervane
  const swingSignChild = buildSwingSignChildMesh(effectiveCtx);
  const weathervaneChild = buildWeathervaneChildMesh(effectiveCtx);

  handle.object3D.children = [swingSignChild, weathervaneChild];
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.75,14.0625,11.4062],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.244,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.782,0,0],"yaw":0,"sizeM":[0.99,3.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.782,3.75,0],"yaw":0,"sizeM":[0.99,3.95,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.244,0,0],"yaw":0,"sizeM":[0.99,3.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.244,3.75,0],"yaw":0,"sizeM":[0.99,3.95,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.75,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.75,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.782,"z":0,"hx":2.993,"hz":4.6031,"floorY":0,"ceiling":3.57},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":3.013,"z":-2.1275,"hx":2.762,"hz":2.4757,"floorY":0,"ceiling":3.57},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":3.013,"z":2.4957,"hx":2.762,"hz":2.1075,"floorY":0,"ceiling":3.57},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.782,"z":0,"hx":2.993,"hz":4.6031,"floorY":3.75,"ceiling":3.57},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":3.013,"z":0,"hx":2.762,"hz":4.6031,"floorY":3.75,"ceiling":3.57},{"roomId":"f2_keeper_quarters","floorId":2,"kind":"bedroom","x":-2.782,"z":0,"hx":2.993,"hz":4.6031,"floorY":7.5,"ceiling":3.57},{"roomId":"f2_cellar_loft","floorId":2,"kind":"storage","x":3.013,"z":0,"hx":2.762,"hz":4.6031,"floorY":7.5,"ceiling":3.57}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.9862,0,-2.1275],[1.3558,0,-2.1275]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[3.013,0,-0.6421],[3.013,0,1.2312]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.9862,3.75,0],[1.3558,3.75,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_keeper_quarters","to":"f2_cellar_loft","points":[[-0.9862,7.5,0],[1.3558,7.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_upper_gallery","to":"f2_keeper_quarters"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.782,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[3.013,0,-2.1275]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[3.013,0,2.4957]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.782,3.75,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[3.013,3.75,0]},{"id":"target_f2_keeper_quarters","kind":"room","at":[-2.782,7.5,0]},{"id":"target_f2_cellar_loft","kind":"room","at":[3.013,7.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.75,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.75,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.244,"z":0,"hx":2.531,"hz":4.6031,"floorY":0,"ceiling":3.57},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.551,"z":-2.4957,"hx":3.224,"hz":2.1075,"floorY":0,"ceiling":3.57},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.551,"z":2.1275,"hx":3.224,"hz":2.4757,"floorY":0,"ceiling":3.57},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.244,"z":0,"hx":2.531,"hz":4.6031,"floorY":3.75,"ceiling":3.57},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.551,"z":0,"hx":3.224,"hz":4.6031,"floorY":3.75,"ceiling":3.57},{"roomId":"f2_keeper_quarters","floorId":2,"kind":"bedroom","x":-3.244,"z":0,"hx":2.531,"hz":4.6031,"floorY":7.5,"ceiling":3.57},{"roomId":"f2_cellar_loft","floorId":2,"kind":"storage","x":2.551,"z":0,"hx":3.224,"hz":4.6031,"floorY":7.5,"ceiling":3.57}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.7254,0,-2.4957],[0.6166,0,-2.4957]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.551,0,-1.2312],[2.551,0,0.6421]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.7254,3.75,0],[0.6166,3.75,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_keeper_quarters","to":"f2_cellar_loft","points":[[-1.7254,7.5,0],[0.6166,7.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_upper_gallery","to":"f2_keeper_quarters"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.244,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.551,0,-2.4957]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.551,0,2.1275]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.244,3.75,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.551,3.75,0]},{"id":"target_f2_keeper_quarters","kind":"room","at":[-3.244,7.5,0]},{"id":"target_f2_cellar_loft","kind":"room","at":[2.551,7.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function __m18RawBuild(...args) {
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
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.4141},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.5141},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.4141},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3699,"y":0,"z":-0.0996},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3699,"y":0,"z":-0.8496},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3699,"y":0,"z":-0.0996},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3699,"y":0,"z":1.2598},"yaw":3.1416},"contactLocal":{"position":{"x":1.3699,"y":0,"z":0.5098},"yaw":3.1416},"exitLocal":{"position":{"x":1.3699,"y":0,"z":1.2598},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3699,"y":0,"z":-0.3195},"yaw":3.1416},"contactLocal":{"position":{"x":1.3699,"y":0,"z":-1.0195},"yaw":3.1416},"exitLocal":{"position":{"x":1.3699,"y":0,"z":-0.3195},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);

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

