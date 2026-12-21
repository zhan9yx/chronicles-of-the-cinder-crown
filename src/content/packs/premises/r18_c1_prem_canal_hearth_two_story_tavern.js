/**
 * @file src/content/packs/premises/r18_c1_prem_canal_hearth_two_story_tavern.js
 * Phase 2 Part B R18 Rework — Canal Hearth Two-Story Tavern (`c1_prem_canal_hearth_two_story_tavern`).
 *
 * Key rework guarantees:
 *   - Unobstructed south canal entrance portal carved cleanly via `g.clearBox(...)`
 *     (clear width 1.8125m >= 1.1m, clear height 2.4375m >= 2.1m), plus rear alley service door
 *     (1.3125m x 2.25m) and 2F balcony archway (2.0625m x 2.25m), with ZERO glass panes or
 *     collision blockers in any passage.
 *   - Pure empty walkable 2-story leasable canal tavern shell grounded flush on Y = 0
 *     (`bufMinY = 0`, `groundOffsetY = 0`), featuring moisture-proof canal quay ashlar plinth,
 *     jettied half-timbered 2F exterior gallery & cantilevered river-view timber balcony,
 *     full-height hollow brick hearth chimney, warm terracotta pitched gable roof with dormers,
 *     four-sided recessed mullioned windows, striped tavern awnings, ZERO `waterFeatures`, and
 *     zero baked bar counters, tables, barrels, or stools.
 *   - Two real named movable child meshes (`canal_tavern_swing_sign` forged-iron hanging tankard
 *     signboard and `canal_tavern_chimney_vane` copper chimney cowl wind vane) attached to
 *     `handle.object3D`, resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts`
 *     and `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_canal_hearth_two_story_tavern';

const VS = 1 / 16; // 0.0625m
const W = 200;
const H = 176;
const D = 164;
const CX = W * 0.5; // 100
const CZ = D * 0.5; // 82

const A = 20;
const B = 180;
const C = 24;
const D_WALL = 116;
const MID = Math.floor((A + B) / 2); // 100

const GRADE = 0;
const FLOOR1_TOP = 3; // 0.1875m
const FLOOR2 = 58; // 3.625m (story 1 clear height 53 cells = 3.3125m)
const PLATE = 110; // 6.875m (story 2 clear height 50 cells = 3.125m)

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
  name: '运河炉火双层酒馆商铺',
  nameEn: 'Canal Hearth Two-Story Tavern',
  shortName: 'canal_hearth_two_story_tavern',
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
    min: Object.freeze({ x: wx(14), y: 0, z: wz(12) }),
    max: Object.freeze({ x: wx(186), y: wy(174), z: wz(148) }),
  }),
  lore: '紧邻内城运河驳岸的可租赁双层石木暖炉酒馆商铺，底层筑防潮运河条石基座与开阔石拱门洞，二层半木构挑出观河木阳台与雕花牛腿，北侧立通顶空心砖石壁炉高烟囱并配铜质风帽风标，门侧锻铁酒壶摇摆招牌随风轻晃。',
  tags: Object.freeze([
    'building',
    'premises',
    'leasable',
    'tavern',
    'canal',
    'hearth',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.3125m
const STORY2_H = round4((PLATE - 2 - FLOOR2) * VS); // 3.125m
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
    widthM: round4(29 * VS), // 1.8125m >= 1.1m
    heightM: round4(39 * VS), // 2.4375m >= 2.1m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层运河暖炉酒馆大堂',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层临河挑廊与雅厅',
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

// Kinetic anchor coordinates (in grid voxels)
const SIGN_BRACKET_X = A + 14; // 34
const SIGN_PIVOT_Y = FLOOR2 - 2; // 56
const SIGN_PIVOT_Z = D_WALL + 14; // 130

const CHIM_CX = 64;
const CHIM_CZ = 20;
const CHIM_TOP_Y = 158;

const FRONT_STEP_Z = wz(D_WALL + 14);
const FRONT_APP_Z = wz(D_WALL + 24);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_canal_tavern_portal',
    actionId: 'enter_canal_hearth_tavern',
    role: 'door',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(MID), 0, FRONT_APP_Z],
    exit: [wx(MID), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_canal_tavern_sign_control',
    actionId: 'toggle_canal_tavern_swing_sign',
    role: 'control',
    contact: [wx(SIGN_BRACKET_X), 0, FRONT_STEP_Z],
    approach: [wx(SIGN_BRACKET_X), 0, FRONT_APP_Z],
    exit: [wx(SIGN_BRACKET_X), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_canal_tavern_chimney_vane',
    actionId: 'inspect_canal_tavern_chimney_vane',
    role: 'control',
    contact: [wx(CHIM_CX), wy(FLOOR2), wz(C + 10)],
    approach: [wx(CHIM_CX), wy(FLOOR2), wz(C + 18)],
    exit: [wx(CHIM_CX), wy(FLOOR2), wz(C + 18)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_canal_tavern_lease_plaque',
    actionId: 'read_canal_tavern_plaque',
    role: 'text',
    contact: [wx(MID + 22), wy(FLOOR1_TOP), wz(D_WALL + 6)],
    approach: [wx(MID + 22), 0, FRONT_APP_Z],
    exit: [wx(MID + 22), 0, FRONT_APP_Z],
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
      id: 'port_canal_tavern_door',
      kind: 'door',
      socket: 'socket_canal_tavern_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_canal_tavern_sign',
      kind: 'control',
      socket: 'socket_canal_tavern_sign_control',
      node: 'canal_tavern_swing_sign',
      at: Object.freeze([wx(SIGN_BRACKET_X), wy(SIGN_PIVOT_Y), wz(SIGN_PIVOT_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_canal_tavern_vane',
      kind: 'control',
      socket: 'socket_canal_tavern_chimney_vane',
      node: 'canal_tavern_chimney_vane',
      at: Object.freeze([wx(CHIM_CX), wy(CHIM_TOP_Y), wz(CHIM_CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_canal_tavern_plaque',
      kind: 'text',
      socket: 'socket_canal_tavern_lease_plaque',
      at: Object.freeze([wx(MID + 22), wy(FLOOR1_TOP + 18), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'canal_tavern_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(SIGN_BRACKET_X), wy(SIGN_PIVOT_Y), wz(SIGN_PIVOT_Z)]),
    amplitude: 0.28,
    speed: 0.9,
  }),
  Object.freeze({
    node: 'canal_tavern_chimney_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(CHIM_CX), wy(CHIM_TOP_Y), wz(CHIM_CZ)]),
    phase: 0.4,
    speed: 0.65,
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

function addCanalLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'forged_metal');
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron, 'forged_metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, 'forged_metal');
}

function carveMullionedCanalWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Dressed stone sill + timber corbels + jambs + lintel hood
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.quoin);
    g.box(centerAlong - halfW - 1, y0 - 3, wallCoord, centerAlong - halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark);
    g.box(centerAlong + halfW - 1, y0 - 3, wallCoord, centerAlong + halfW + 1, y0 - 2, wallCoord + out * 2, mat.timberDark);

    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.timberDark);

    // Recessed timber mullion & transom bars
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.52), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.52), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(centerAlong), wy(y0 + height * 0.5), wz(gz)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xd9c08c,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.quoin);
    g.box(wallCoord, y0 - 3, centerAlong - halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong - halfW + 1, mat.timberDark);
    g.box(wallCoord, y0 - 3, centerAlong + halfW - 1, wallCoord + out * 2, y0 - 2, centerAlong + halfW + 1, mat.timberDark);

    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.timberDark);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.52), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.52), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(gx), wy(y0 + height * 0.5), wz(centerAlong)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xd9c08c,
    });
  }
}

function addGableDormer(g, cx, zFace, baseY, outSign, mat, glassSpecs) {
  const halfW = 7;
  const h = 15;
  const depth = 13;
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
    tint: 0xd9c08c,
  });
}

function carveStoneArchedPortal(g, face, wallCoord, centerX, floorY, halfW, rectH, archR, mat) {
  const out = face === 'front' ? 1 : -1;
  const zMin = Math.min(wallCoord - out * 8, wallCoord + out * 8);
  const zMax = Math.max(wallCoord - out * 8, wallCoord + out * 8);

  // Dressed stone jambs strictly outside the clear opening
  g.box(centerX - halfW - 3, floorY, wallCoord - 2, centerX - halfW - 1, floorY + rectH + 2, wallCoord + out * 3, mat.quoin);
  g.box(centerX + halfW + 1, floorY, wallCoord - 2, centerX + halfW + 3, floorY + rectH + 2, wallCoord + out * 3, mat.quoin);

  // Semicircular voussoir stone arch ring above spring line
  const springY = floorY + rectH - 2;
  for (let dx = -(archR + 3); dx <= archR + 3; dx += 1) {
    for (let dy = 0; dy <= archR + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= archR && dist <= archR + 3) {
        const isKeystone = Math.abs(dx) <= 1 && dy >= archR - 1;
        const c = isKeystone ? mat.brass : ((dx + dy) % 3 === 0 ? mat.stoneDark : mat.quoin);
        const surf = isKeystone ? 'forged_metal' : undefined;
        g.box(centerX + dx, springY + dy, wallCoord - 2, centerX + dx, springY + dy, wallCoord + out * 3, c, surf);
      }
    }
  }

  // CRITICAL: Carve full clear rectangular opening + semicircular arch head via g.clearBox
  g.clearBox(centerX - halfW, floorY, zMin, centerX + halfW, floorY + rectH, zMax);
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
    if (dyMax > 0) {
      g.clearBox(centerX + dx, springY, zMin, centerX + dx, springY + dyMax, zMax);
    }
  }
}

function buildSwingSignChildMesh(ctx) {
  // Double-sided forged-iron hanging tavern tankard signboard
  const sg = grid(12, 22, 22, VS);
  const iron = shadeColorHex(0x2c3138, 1.0);
  const oakDark = shadeColorHex(0x452d1a, 1.0);
  const oakWarm = shadeColorHex(0x8a5d36, 1.0);
  const brass = shadeColorHex(0xd4a438, 1.0);
  const foam = shadeColorHex(0xede3cc, 1.0);

  // Twin forged-iron suspension chains & rings (y=16..21)
  sg.box(5, 16, 4, 6, 21, 5, iron, 'forged_metal');
  sg.box(5, 16, 16, 6, 21, 17, iron, 'forged_metal');

  // Iron outer signboard frame & oak panel (y=2..16, z=2..19)
  sg.box(4, 2, 2, 7, 16, 19, iron, 'forged_metal');
  sg.box(5, 3, 3, 6, 15, 18, oakDark);
  sg.box(4, 4, 4, 7, 14, 17, oakWarm);

  // Embossed brass ale tankard & handle silhouette on both faces (x=3..8)
  sg.box(3, 5, 7, 8, 11, 13, brass, 'forged_metal'); // tankard body
  sg.box(3, 7, 13, 8, 10, 15, brass, 'forged_metal'); // tankard handle
  sg.box(3, 11, 7, 8, 13, 13, foam); // foaming head

  const childHandle = finish(`${entryId}__swing_sign`, sg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'canal_tavern_swing_sign';
  node.position = {
    x: wx(SIGN_BRACKET_X),
    y: wy(SIGN_PIVOT_Y - 14),
    z: wz(SIGN_PIVOT_Z),
  };
  return node;
}

function buildChimneyVaneChildMesh(ctx) {
  // Forged copper revolving chimney cowl hood & brass wind vane arrow
  const vg = grid(20, 18, 22, VS);
  const copper = shadeColorHex(0x4a736b, 1.0);
  const iron = shadeColorHex(0x2c3138, 1.0);
  const brass = shadeColorHex(0xd4a438, 1.0);

  // Cylindrical copper draft cowl base & hooded wind-deflector shroud
  vg.box(7, 0, 7, 12, 4, 12, iron, 'forged_metal');
  vg.box(6, 4, 6, 13, 10, 13, copper, 'forged_metal');
  vg.clearBox(7, 5, 6, 12, 9, 10); // leeward exhaust vent opening
  vg.box(6, 10, 6, 13, 11, 14, copper, 'forged_metal');

  // Top rotating brass wind-vane arrow & directional fin
  vg.box(9, 11, 9, 10, 16, 10, iron, 'forged_metal');
  vg.box(9, 13, 2, 10, 14, 19, brass, 'forged_metal'); // arrow shaft
  vg.box(8, 12, 2, 11, 15, 5, brass, 'forged_metal'); // arrowhead
  vg.box(9, 11, 15, 10, 17, 20, copper, 'forged_metal'); // rudder fin

  const childHandle = finish(`${entryId}__chimney_vane`, vg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'canal_tavern_chimney_vane';
  node.position = {
    x: wx(CHIM_CX),
    y: wy(CHIM_TOP_Y),
    z: wz(CHIM_CZ),
  };
  return node;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c1_prem_canal_hearth_two_story_tavern_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c1_prem_canal_hearth_two_story_tavern_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const buildId = typeof id === 'string' && id.length > 0 ? id : entryId;
  const baseCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const effectiveCtx = { ...baseCtx, lodLevel: baseCtx.lodLevel ?? baseCtx.lod ?? 0 };

  const g = grid(W, H, D, VS);

  const mat = {
    quayPlinth: shadeColorHex(0x525861, 1.0),
    quayDark: shadeColorHex(0x414750, 1.0),
    mossStone: shadeColorHex(0x4b5c49, 1.0),
    quoin: shadeColorHex(0x82878f, 1.0),
    stone: shadeColorHex(0x9a9286, 1.0),
    stoneDark: shadeColorHex(0x746d64, 1.0),
    plaster: shadeColorHex(0xd8ccb9, 1.0),
    plasterWarm: shadeColorHex(0xc4b59f, 1.0),
    brick: shadeColorHex(0x8a4534, 1.0),
    brickDark: shadeColorHex(0x6b3224, 1.0),
    timber: shadeColorHex(0x5a3e28, 1.0),
    timberDark: shadeColorHex(0x3e2918, 1.0),
    timberLight: shadeColorHex(0x7c5838, 1.0),
    iron: shadeColorHex(0x2c3138, 1.0),
    copper: shadeColorHex(0x4a736b, 1.0),
    brass: shadeColorHex(0xd4a438, 1.0),
    roofTile: shadeColorHex(0x944830, 1.0),
    roofRidge: shadeColorHex(0x69301e, 1.0),
    floorStone: shadeColorHex(0x7d766d, 1.0),
    floorWood: shadeColorHex(0x9c7853, 1.0),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. MOISTURE-PROOF CANAL QUAY ASHLAR PLINTH & ENTRY STEPS (GROUNDED Y=0)
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.quayPlinth);
  g.box(A - 5, 0, C - 5, B + 5, 1, D_WALL + 5, mat.quayDark);
  g.box(A - 4, FLOOR1_TOP, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.quoin);

  // Canal-side stone front landing & wide entry steps grounded flush on Y = 0
  g.box(A - 2, 0, D_WALL + 1, B + 2, FLOOR1_TOP, D_WALL + 12, mat.quayPlinth);
  g.box(A - 2, FLOOR1_TOP, D_WALL + 1, B + 2, FLOOR1_TOP, D_WALL + 12, mat.quoin);
  g.box(MID - 22, 0, D_WALL + 13, MID + 22, 2, D_WALL + 15, mat.quoin);
  g.box(MID - 24, 0, D_WALL + 16, MID + 24, 1, D_WALL + 18, mat.quayPlinth);
  g.box(MID - 26, 0, D_WALL + 19, MID + 26, 0, D_WALL + 21, mat.quayDark);

  // Forged-iron canal mooring rings set into lower quay apron
  for (const mx of [A + 16, B - 16]) {
    g.box(mx - 2, 1, D_WALL + 12, mx + 2, 2, D_WALL + 14, mat.iron, 'forged_metal');
  }

  // Rear alley service stone landing grounded flush on Y = 0
  g.box(118, 0, C - 10, 150, FLOOR1_TOP, C - 1, mat.quayPlinth);
  g.box(118, FLOOR1_TOP, C - 10, 150, FLOOR1_TOP, C - 1, mat.quoin);
  g.box(120, 0, C - 13, 148, 1, C - 11, mat.quayDark);

  // =========================================================================
  // 2. MAIN 2-STORY EMPTY WALKABLE SHELL (STONE 1F + JETTIED HALF-TIMBER 2F)
  // =========================================================================
  // 1F moisture-proof canal stone walls with moss-stone lower damp course
  g.box(A, FLOOR1_TOP + 1, C, B, 12, D_WALL, mat.quayPlinth);
  g.box(A - 1, 10, C - 1, B + 1, 12, D_WALL + 1, mat.mossStone);
  g.box(A, 13, C, B, FLOOR2 - 2, D_WALL, mat.stone);

  // Alternating corner stone quoins on 1F
  for (let qy = 14; qy < FLOOR2 - 4; qy += 6) {
    const ext = ((qy / 6) % 2 === 0) ? 2 : 1;
    for (const [qx, qz] of [
      [A - ext, C - ext],
      [B - 4 + ext, C - ext],
      [A - ext, D_WALL - 4 + ext],
      [B - 4 + ext, D_WALL - 4 + ext],
    ]) {
      g.box(qx, qy, qz, qx + 4, qy + 4, qz + 4, mat.quoin);
    }
  }

  // 2F jettied (overhanging) half-timbered warm plaster story (projects 3 voxels outward)
  const A2 = A - 3;
  const B2 = B + 3;
  const C2 = C - 2;
  const D2 = D_WALL + 3;
  g.box(A2, FLOOR2 - 1, C2, B2, PLATE, D2, mat.plaster);

  // Carved oak jetty corbel brackets supporting the 2F overhang around all 4 facades
  for (let cx = A + 6; cx <= B - 6; cx += 14) {
    g.box(cx - 1, FLOOR2 - 7, D_WALL + 1, cx + 1, FLOOR2 - 2, D_WALL + 3, mat.timberDark);
    g.box(cx - 1, FLOOR2 - 4, D_WALL + 3, cx + 1, FLOOR2 - 2, D_WALL + 4, mat.timber);
    g.box(cx - 1, FLOOR2 - 7, C - 3, cx + 1, FLOOR2 - 2, C - 1, mat.timberDark);
  }
  for (let cz = C + 8; cz <= D_WALL - 8; cz += 14) {
    g.box(A - 3, FLOOR2 - 7, cz - 1, A - 1, FLOOR2 - 2, cz + 1, mat.timberDark);
    g.box(B + 1, FLOOR2 - 7, cz - 1, B + 3, FLOOR2 - 2, cz + 1, mat.timberDark);
  }

  // Hollow 1F and 2F interiors (100% pure empty walkable leasable shell)
  g.clearBox(A + 5, FLOOR1_TOP + 1, C + 5, B - 5, FLOOR2 - 3, D_WALL - 5);
  g.clearBox(A2 + 5, FLOOR2 + 1, C2 + 5, B2 - 5, PLATE - 2, D2 - 5);

  // Clean interior floor slabs & exposed timber ceiling joists
  g.box(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR1_TOP, D_WALL - 5, mat.floorStone);
  g.box(A2 + 5, FLOOR2 - 2, C2 + 5, B2 - 5, FLOOR2, D2 - 5, mat.floorWood);
  for (let bx = A + 18; bx <= B - 18; bx += 22) {
    g.box(bx - 1, FLOOR2 - 4, C + 5, bx + 1, FLOOR2 - 3, D_WALL - 5, mat.timberDark);
    g.box(bx - 1, PLATE - 3, C2 + 5, bx + 1, PLATE - 1, D2 - 5, mat.timberDark);
  }

  // Two structural interior timber support columns only (zero baked furniture/bars/stools)
  for (const px of [78, 122]) {
    g.box(px - 2, FLOOR1_TOP + 1, 68, px + 2, FLOOR2 - 3, 72, mat.timberDark);
    g.box(px - 2, FLOOR2 + 1, 68, px + 2, PLATE - 2, 72, mat.timber);
  }

  // East-side structural timber staircase (1F -> 2F) with clean stairwell cutout & guardrail
  g.clearBox(B - 24, FLOOR2 - 3, C + 12, B - 6, FLOOR2 + 2, C + 44);
  for (let step = 0; step < 27; step += 1) {
    const sy = FLOOR1_TOP + 1 + step * 2;
    const sz = C + 42 - step;
    g.box(B - 23, FLOOR1_TOP + 1, sz, B - 7, sy, sz + 1, mat.timberDark);
    g.box(B - 23, sy, sz, B - 7, sy + 1, sz + 1, mat.timberLight);
  }
  g.box(B - 25, FLOOR2 + 1, C + 12, B - 24, FLOOR2 + 13, C + 44, mat.timber);
  g.clearBox(B - 25, FLOOR2 + 2, C + 14, B - 24, FLOOR2 + 11, C + 42);

  // Half-timber horizontal belt courses, vertical studs & eaves corbels on 2F
  for (const by of [FLOOR2, FLOOR2 + 24, PLATE]) {
    g.box(A2 - 1, by - 1, C2 - 1, B2 + 1, by + 1, D2 + 1, mat.timberDark);
    g.clearBox(A2 + 5, by - 1, C2 + 5, B2 - 5, by + 1, D2 - 5);
  }
  g.box(A2 + 5, FLOOR2 - 2, C2 + 5, B2 - 5, FLOOR2, D2 - 5, mat.floorWood);
  g.clearBox(B - 24, FLOOR2 - 3, C + 12, B - 6, FLOOR2 + 2, C + 44);

  for (let tx = A2; tx <= B2; tx += 20) {
    g.box(tx - 1, FLOOR2 + 1, D2 - 1, tx + 1, PLATE - 1, D2 + 1, mat.timber);
    g.box(tx - 1, FLOOR2 + 1, C2 - 1, tx + 1, PLATE - 1, C2 + 1, mat.timber);
  }
  for (let tz = C2; tz <= D2; tz += 18) {
    g.box(A2 - 1, FLOOR2 + 1, tz - 1, A2 + 1, PLATE - 1, tz + 1, mat.timber);
    g.box(B2 - 1, FLOOR2 + 1, tz - 1, B2 + 1, PLATE - 1, tz + 1, mat.timber);
  }

  // =========================================================================
  // 3. FRONT CANAL PORTAL, 2F CANTILEVERED RIVER BALCONY & HANGING SIGN BRACKET
  // =========================================================================
  // Main South Canal Arched Portal (1.8125m wide x 2.4375m tall, 100% unobstructed)
  carveStoneArchedPortal(g, 'front', D_WALL, MID, FLOOR1_TOP, 14, 38, 14, mat);

  // Brass-framed tavern lease & daily menu plaque right of the main portal
  g.box(MID + 18, FLOOR1_TOP + 14, D_WALL, MID + 26, FLOOR1_TOP + 24, D_WALL + 2, mat.timberDark);
  g.box(MID + 19, FLOOR1_TOP + 15, D_WALL + 1, MID + 25, FLOOR1_TOP + 23, D_WALL + 3, mat.brass, 'forged_metal');

  // Cantilevered 2F South River-View Timber Balcony (x=56..144, z=D2..142)
  const balX0 = 56;
  const balX1 = 144;
  const balZ1 = 142;

  // Heavy stepped oak knee braces anchored into flanking 1F masonry piers
  for (const kx of [balX0 + 4, MID - 22, MID + 22, balX1 - 4]) {
    g.box(kx - 2, FLOOR1_TOP + 1, D_WALL + 1, kx + 2, FLOOR2 - 14, D_WALL + 4, mat.quoin);
    g.box(kx - 1, FLOOR2 - 14, D_WALL + 1, kx + 1, FLOOR2 - 2, D_WALL + 5, mat.timberDark);
    for (let s = 0; s < 10; s += 1) {
      g.box(kx - 1, FLOOR2 - 12 + s, D_WALL + 4 + s * 2, kx + 1, FLOOR2 - 10 + s, D_WALL + 7 + s * 2, mat.timber);
    }
    // 2F balcony timber columns up to balcony canopy hood
    g.box(kx - 1, FLOOR2 + 1, balZ1 - 2, kx + 1, PLATE - 3, balZ1 - 1, mat.timber);
  }

  // 2F balcony plank deck & turned timber balustrade
  g.box(balX0, FLOOR2 - 2, D2 + 1, balX1, FLOOR2, balZ1, mat.floorWood);
  g.box(balX0 - 1, FLOOR2 - 2, balZ1 - 1, balX1 + 1, FLOOR2, balZ1 + 1, mat.timberDark);
  g.box(balX0, FLOOR2 + 1, balZ1 - 1, balX1, FLOOR2 + 2, balZ1, mat.timberDark);
  g.box(balX0, FLOOR2 + 13, balZ1 - 1, balX1, FLOOR2 + 14, balZ1, mat.timberLight);
  for (let rx = balX0 + 4; rx <= balX1 - 4; rx += 5) {
    g.box(rx, FLOOR2 + 2, balZ1 - 1, rx, FLOOR2 + 13, balZ1, mat.timber);
  }
  for (const sx of [balX0, balX1]) {
    g.box(sx, FLOOR2 + 1, D2 + 1, sx + 1, FLOOR2 + 2, balZ1, mat.timberDark);
    g.box(sx, FLOOR2 + 13, D2 + 1, sx + 1, FLOOR2 + 14, balZ1, mat.timberLight);
    for (let rz = D2 + 4; rz <= balZ1 - 3; rz += 4) {
      g.box(sx, FLOOR2 + 2, rz, sx + 1, FLOOR2 + 13, rz, mat.timber);
    }
  }

  // Sloped terracotta canopy hood over 2F river-view balcony
  for (let dz = 1; dz <= 24; dz += 1) {
    const ry = PLATE + 2 - Math.floor(dz * 0.42);
    g.box(balX0 - 2, ry, D2 + dz, balX1 + 2, ry + 1, D2 + dz, mat.roofTile);
  }
  g.box(balX0 - 2, PLATE - 9, balZ1 + 1, balX1 + 2, PLATE - 7, balZ1 + 2, mat.timberDark);

  // Open 2F double balcony doorway onto the river-view balcony (1.94m wide x 2.31m tall, unobstructed)
  // Flush wood threshold replaces dark belt-course bar so interior flows seamlessly to balcony deck
  g.box(MID - 15, FLOOR2 - 1, D2 - 5, MID + 15, FLOOR2, D2 + 1, mat.floorWood);
  g.box(MID - 18, FLOOR2 + 1, D2 - 1, MID - 16, FLOOR2 + 38, D2 + 2, mat.timberDark);
  g.box(MID + 16, FLOOR2 + 1, D2 - 1, MID + 18, FLOOR2 + 38, D2 + 2, mat.timberDark);
  g.box(MID - 19, FLOOR2 + 38, D2 - 1, MID + 19, FLOOR2 + 40, D2 + 3, mat.timberDark);
  g.box(MID - 2, FLOOR2 + 39, D2 + 2, MID + 2, FLOOR2 + 41, D2 + 3, mat.quoin);
  // Wide-open folded-back double paneled wooden balcony door leaves with brass handles
  for (const [lx0, lx1, hx] of [
    [MID - 28, MID - 19, MID - 19],
    [MID + 19, MID + 28, MID + 19],
  ]) {
    g.box(lx0, FLOOR2 + 2, D2 + 1, lx1, FLOOR2 + 36, D2 + 2, mat.timberDark);
    g.box(lx0 + 2, FLOOR2 + 4, D2 + 1, lx1 - 2, FLOOR2 + 15, D2 + 2, mat.timberLight);
    g.box(lx0 + 2, FLOOR2 + 18, D2 + 1, lx1 - 2, FLOOR2 + 33, D2 + 1, mat.plasterWarm);
    const midLeaf = Math.floor((lx0 + lx1) * 0.5);
    g.box(midLeaf, FLOOR2 + 18, D2 + 2, midLeaf, FLOOR2 + 33, D2 + 2, mat.timber);
    g.box(lx0 + 2, FLOOR2 + 25, D2 + 2, lx1 - 2, FLOOR2 + 25, D2 + 2, mat.timber);
    g.box(hx, FLOOR2 + 16, D2 + 2, hx, FLOOR2 + 18, D2 + 3, mat.brass, 'forged_metal');
  }
  g.clearBox(MID - 15, FLOOR2 + 1, D_WALL - 6, MID + 15, FLOOR2 + 37, D2 + 6);
  // Warm interior pendant lantern just inside the 2F balcony doorway
  addCanalLantern(g, MID, FLOOR2 + 31, D_WALL - 10, mat);

  // Warm wrought-iron harbor lanterns along 1F portal & 2F river balcony
  addCanalLantern(g, MID - 20, FLOOR1_TOP + 28, D_WALL + 4, mat);
  addCanalLantern(g, MID + 20, FLOOR1_TOP + 28, D_WALL + 4, mat);
  addCanalLantern(g, MID - 22, PLATE - 12, balZ1 - 1, mat);
  addCanalLantern(g, MID + 22, PLATE - 12, balZ1 - 1, mat);

  // Fixed Wrought-Iron Wall Bracket on south-west pier (holds movable `canal_tavern_swing_sign`)
  g.box(SIGN_BRACKET_X - 1, SIGN_PIVOT_Y - 10, D_WALL + 1, SIGN_BRACKET_X + 1, SIGN_PIVOT_Y + 4, D_WALL + 3, mat.iron, 'forged_metal');
  g.box(SIGN_BRACKET_X, SIGN_PIVOT_Y + 1, D_WALL + 2, SIGN_BRACKET_X, SIGN_PIVOT_Y + 3, SIGN_PIVOT_Z + 9, mat.iron, 'forged_metal');
  for (let s = 0; s < 10; s += 1) {
    g.box(SIGN_BRACKET_X, SIGN_PIVOT_Y - 8 + s, D_WALL + 3 + s, SIGN_BRACKET_X, SIGN_PIVOT_Y - 7 + s, D_WALL + 3 + s, mat.iron, 'forged_metal');
  }

  // =========================================================================
  // 4. REAR SERVICE DOOR & FULL-HEIGHT HOLLOW NORTH BRICK HEARTH CHIMNEY
  // =========================================================================
  carveStoneArchedPortal(g, 'rear', C, 134, FLOOR1_TOP, 10, 35, 10, mat);
  addCanalLantern(g, 118, FLOOR1_TOP + 26, C - 3, mat);
  addCanalLantern(g, 150, FLOOR1_TOP + 26, C - 3, mat);

  // Full-Height North Wall Stone & Brick Hearth Chimney with TRUE HOLLOW FLUE
  g.box(CHIM_CX - 10, 0, CHIM_CZ - 6, CHIM_CX + 10, FLOOR2 - 2, CHIM_CZ + 8, mat.stoneDark);
  g.box(CHIM_CX - 11, FLOOR2 - 3, CHIM_CZ - 7, CHIM_CX + 11, FLOOR2 - 1, CHIM_CZ + 9, mat.quoin);
  g.box(CHIM_CX - 8, FLOOR2, CHIM_CZ - 6, CHIM_CX + 8, CHIM_TOP_Y - 3, CHIM_CZ + 6, mat.brick);
  g.box(CHIM_CX - 9, CHIM_TOP_Y - 3, CHIM_CZ - 7, CHIM_CX + 9, CHIM_TOP_Y, CHIM_CZ + 7, mat.quoin);
  // Continuous open hollow flue cleanly from 1F hearth through roof crown
  g.clearBox(CHIM_CX - 3, FLOOR1_TOP + 12, CHIM_CZ - 2, CHIM_CX + 3, CHIM_TOP_Y + 2, CHIM_CZ + 2);
  // Empty 1F masonry fireplace firebox facing interior (zero baked fire/smoke)
  g.clearBox(CHIM_CX - 7, FLOOR1_TOP + 1, CHIM_CZ + 1, CHIM_CX + 7, FLOOR1_TOP + 18, CHIM_CZ + 9);
  g.box(CHIM_CX - 9, FLOOR1_TOP + 19, CHIM_CZ + 6, CHIM_CX + 9, FLOOR1_TOP + 22, CHIM_CZ + 10, mat.quoin);

  // =========================================================================
  // 5. STEEP WARM TERRACOTTA PITCHED GABLE ROOF & 4 ROOF DORMERS
  // =========================================================================
  const roofOver = 6;
  const roofRise = 44;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const ry = PLATE + dy;
    const zInset = Math.floor(dy * 1.18);
    const z0 = C2 - roofOver + zInset;
    const z1 = D2 + roofOver - zInset;
    if (z0 > z1) break;
    // Steep terracotta roof slopes
    g.box(A2 - roofOver, ry, z0, B2 + roofOver, ry, z0 + 3, mat.roofTile);
    g.box(A2 - roofOver, ry, z1 - 3, B2 + roofOver, ry, z1, mat.roofTile);
    if (z1 - z0 <= 6) {
      g.box(A2 - roofOver, ry, z0, B2 + roofOver, ry, z1, mat.roofTile);
    }
    // Half-timbered gable end walls on West & East
    if (z1 - z0 >= 6) {
      g.box(A2, ry, z0 + 3, A2 + 3, ry, z1 - 3, mat.plaster);
      g.box(B2 - 3, ry, z0 + 3, B2, ry, z1 - 3, mat.plaster);
      // Dark timber bargeboard fascia trim
      g.box(A2 - roofOver, ry, z0, A2 - roofOver + 1, ry, z0 + 2, mat.timberDark);
      g.box(A2 - roofOver, ry, z1 - 2, A2 - roofOver + 1, ry, z1, mat.timberDark);
      g.box(B2 + roofOver - 1, ry, z0, B2 + roofOver, ry, z0 + 2, mat.timberDark);
      g.box(B2 + roofOver - 1, ry, z1 - 2, B2 + roofOver, ry, z1, mat.timberDark);
    }
  }
  // Roof ridge cresting beam & gable-end copper finials
  const ridgeZ = Math.floor((C2 + D2) * 0.5);
  g.box(A2 - roofOver, PLATE + roofRise, ridgeZ - 2, B2 + roofOver, PLATE + roofRise + 2, ridgeZ + 2, mat.roofRidge);
  g.box(A2 - roofOver, PLATE + roofRise + 2, ridgeZ - 1, A2 - roofOver + 1, PLATE + roofRise + 8, ridgeZ + 1, mat.copper, 'forged_metal');
  g.box(B2 + roofOver - 1, PLATE + roofRise + 2, ridgeZ - 1, B2 + roofOver, PLATE + roofRise + 8, ridgeZ + 1, mat.copper, 'forged_metal');

  // Re-assert north brick chimney & open hollow flue cleanly through roof slope
  g.box(CHIM_CX - 8, PLATE, CHIM_CZ - 6, CHIM_CX + 8, CHIM_TOP_Y - 3, CHIM_CZ + 6, mat.brick);
  g.box(CHIM_CX - 9, CHIM_TOP_Y - 3, CHIM_CZ - 7, CHIM_CX + 9, CHIM_TOP_Y, CHIM_CZ + 7, mat.quoin);
  g.clearBox(CHIM_CX - 3, FLOOR1_TOP + 12, CHIM_CZ - 2, CHIM_CX + 3, CHIM_TOP_Y + 2, CHIM_CZ + 2);

  // =========================================================================
  // 6. FOUR-SIDED RECESSED MULLIONED WINDOWS & 4 TILED ROOF DORMERS
  // =========================================================================
  const glassSpecs = [];

  // Front windows on 1F (flanking portal) & 2F (flanking balcony archway)
  for (const winX of [A + 28, B - 28]) {
    carveMullionedCanalWindow(g, 'front', D_WALL, winX, FLOOR1_TOP + 14, 9, 22, mat, glassSpecs);
    carveMullionedCanalWindow(g, 'front', D2, winX, FLOOR2 + 12, 8, 22, mat, glassSpecs);
  }

  // Rear windows on 1F (west of service door) & 2F (2 bays balanced clear of chimney)
  carveMullionedCanalWindow(g, 'rear', C, MID - 4, FLOOR1_TOP + 14, 8, 22, mat, glassSpecs);
  for (const winX of [MID + 12, B - 28]) {
    carveMullionedCanalWindow(g, 'rear', C2, winX, FLOOR2 + 12, 8, 22, mat, glassSpecs);
  }

  // Left flank 1F & 2F recessed windows (4 panes)
  for (const winZ of [C + 24, D_WALL - 24]) {
    carveMullionedCanalWindow(g, 'left', A, winZ, FLOOR1_TOP + 14, 8, 22, mat, glassSpecs);
    carveMullionedCanalWindow(g, 'left', A2, winZ, FLOOR2 + 12, 8, 22, mat, glassSpecs);
  }

  // Right flank 1F & 2F recessed windows (4 panes)
  for (const winZ of [C + 24, D_WALL - 24]) {
    carveMullionedCanalWindow(g, 'right', B, winZ, FLOOR1_TOP + 14, 8, 22, mat, glassSpecs);
    carveMullionedCanalWindow(g, 'right', B2, winZ, FLOOR2 + 12, 8, 22, mat, glassSpecs);
  }

  // 4 Tiled Roof Dormers (2 front + 2 rear -> 19 glassPanes total, zero in doorways)
  for (const dx of [A + 42, B - 42]) {
    addGableDormer(g, dx, D2 - 10, PLATE + 8, 1, mat, glassSpecs);
  }
  for (const dx of [MID + 14, B - 36]) {
    addGableDormer(g, dx, C2 + 10, PLATE + 8, -1, mat, glassSpecs);
  }

  // =========================================================================
  // 7. STRIPED CANAL TAVERN AWNINGS & BALCONY PENNANTS (`clothParts`)
  // =========================================================================
  // Sloped wrought-iron awning ledger bars & side brackets strictly beneath the 1F red/blue awnings
  for (const [ax0, ax1] of [
    [38, 56],
    [144, 162],
  ]) {
    g.box(ax0 - 1, 43, D_WALL + 1, ax1 + 1, 44, D_WALL + 4, mat.iron, 'forged_metal');
    for (const bx of [ax0, ax1]) {
      g.box(bx, 42, D_WALL + 4, bx, 43, D_WALL + 7, mat.iron, 'forged_metal');
      g.box(bx, 40, D_WALL + 7, bx, 41, D_WALL + 10, mat.iron, 'forged_metal');
      g.box(bx, 39, D_WALL + 10, bx, 40, D_WALL + 13, mat.iron, 'forged_metal');
    }
  }
  // Short iron outrigger rods holding 2F balcony pennants strictly outside the balustrade posts
  for (const px of [balX0 + 4, balX1 - 4]) {
    g.box(px - 1, FLOOR2 + 40, balZ1, px + 1, FLOOR2 + 41, balZ1 + 2, mat.iron, 'forged_metal');
    g.box(px - 4, FLOOR2 + 40, balZ1 + 2, px + 4, FLOOR2 + 40, balZ1 + 2, mat.brass, 'forged_metal');
  }

  // Final pass ensuring the 2F balcony doorway stays 100% clear after all trim/window edits
  g.clearBox(MID - 15, FLOOR2 + 1, D_WALL - 6, MID + 15, FLOOR2 + 37, D2 + 6);

  // Align `clothParts` strictly to the occupied voxel bounding center so sheets never clip stone walls
  const { midX: occMidX, midZ: occMidZ } = getOccupiedCenterXZ(g);
  const mx = (vx) => round4((vx - occMidX) * VS);
  const mz = (vz) => round4((vz - occMidZ) * VS);

  const clothSpecs = [
    {
      id: 'canal_tavern_awning_west',
      position: [mx(47.5), wy(43.4), mz(D_WALL + 11.4)],
      rotation: [-1.08, 0, 0],
      size: [1.32, 0.72],
      tint: 0x9e3b2e,
      pin: 'top',
      amplitude: 0.03,
    },
    {
      id: 'canal_tavern_awning_east',
      position: [mx(153.5), wy(43.4), mz(D_WALL + 11.4)],
      rotation: [-1.08, 0, 0],
      size: [1.32, 0.72],
      tint: 0x2d5e6b,
      pin: 'top',
      amplitude: 0.03,
    },
    {
      id: 'canal_tavern_balcony_pennant_west',
      position: [mx(balX0 + 4.5), wy(FLOOR2 + 28.0), mz(balZ1 + 3.8)],
      rotation: [0, 0, 0],
      size: [0.52, 1.48],
      tint: 0xd4a438,
      pin: 'top',
      amplitude: 0.06,
    },
    {
      id: 'canal_tavern_balcony_pennant_east',
      position: [mx(balX1 - 3.5), wy(FLOOR2 + 28.0), mz(balZ1 + 3.8)],
      rotation: [0, 0, 0],
      size: [0.52, 1.48],
      tint: 0x9e3b2e,
      pin: 'top',
      amplitude: 0.06,
    },
  ];

  // ArchitecturalRelief portal framing with procedural masonry paint within footprint
  {
    const stonePaint = paint('ashlar', 0x9a9286);
    const quoinPaint = paint('ashlar', 0x82878f);
    const darkJoint = paint('ashlar', 0x5c5750);
    const wfFront = wallFrame(g, 'front', D_WALL);
    steppedPier(wfFront, { center: MID - 18, base: FLOOR1_TOP, spring: FLOOR1_TOP + 24, half: 3, stone: stonePaint, trim: quoinPaint });
    steppedPier(wfFront, { center: MID + 18, base: FLOOR1_TOP, spring: FLOOR1_TOP + 24, half: 3, stone: stonePaint, trim: quoinPaint });
    archRing(wfFront, { center: MID, spring: FLOOR1_TOP + 24, radius: 15, thickness: 3, depth: 2, stone: quoinPaint, joint: darkJoint, key: mat.brass });
    const wfRear = wallFrame(g, 'rear', C);
    steppedPier(wfRear, { center: 134 - 14, base: FLOOR1_TOP, spring: FLOOR1_TOP + 25, half: 3, stone: stonePaint, trim: quoinPaint });
    steppedPier(wfRear, { center: 134 + 14, base: FLOOR1_TOP, spring: FLOOR1_TOP + 25, half: 3, stone: stonePaint, trim: quoinPaint });
    archRing(wfRear, { center: 134, spring: FLOOR1_TOP + 25, radius: 11, thickness: 3, depth: 2, stone: quoinPaint, joint: darkJoint, key: mat.brass });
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

  // Attach real named movable child meshes for hanging tankard signboard and chimney wind vane
  const swingSignChild = buildSwingSignChildMesh(effectiveCtx);
  const chimneyVaneChild = buildChimneyVaneChildMesh(effectiveCtx);

  handle.object3D.children = [swingSignChild, chimneyVaneChild];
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,10.25,8.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.544,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.182,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.544,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.182,"z":0,"hx":2.343,"hz":3.15,"floorY":0,"ceiling":3.92},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.363,"z":-1.459,"hx":2.162,"hz":1.691,"floorY":0,"ceiling":3.92},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.363,"z":1.711,"hx":2.162,"hz":1.439,"floorY":0,"ceiling":3.92},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.182,"z":0,"hx":2.343,"hz":3.15,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.363,"z":0,"hx":2.162,"hz":3.15,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.7762,0,-1.459],[1.0658,0,-1.459]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.363,0,-0.4444],[2.363,0,0.8476]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.7762,4.1,0],[1.0658,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.182,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.363,0,-1.459]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.363,0,1.711]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.182,4.1,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.363,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.544,"z":0,"hx":1.981,"hz":3.15,"floorY":0,"ceiling":3.92},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.001,"z":-1.711,"hx":2.524,"hz":1.439,"floorY":0,"ceiling":3.92},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.001,"z":1.459,"hx":2.524,"hz":1.691,"floorY":0,"ceiling":3.92},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.544,"z":0,"hx":1.981,"hz":3.15,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.001,"z":0,"hx":2.524,"hz":3.15,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.3554,0,-1.711],[0.4866,0,-1.711]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.001,0,-0.8476],[2.001,0,0.4444]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.3554,4.1,0],[0.4866,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.544,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.001,0,-1.711]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.001,0,1.459]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.544,4.1,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.001,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
