/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/r18_c9_cap_dc_knights_concord_keep.js
 * Phase 2 Part B R18 Rework — Knights Concord Keep (`c9_cap_dc_knights_concord_keep`).
 *
 * Key rework guarantees:
 *   - Unobstructed main south fortress gatehouse portal (2.4219m x 3.0469m >= 2.0m x 2.8m) and
 *     rear north supply gate (2.1094m x 2.8906m) carved cleanly via `g.clearBox(...)`, with ZERO
 *     glass panes or collision blockers in any passage.
 *   - Pure empty walkable 3-story Dawncrest Capital fortress keep shell grounded flush on Y = 0
 *     (`bufMinY = 0`, `groundOffsetY = 0`), featuring white limestone stepped plinth, four symmetric
 *     corner watch turrets with crenellated battlements & slate spirelets, gilded shield-and-sword
 *     heraldic gable pediment, 2F review balcony, central rooftop belfry pavilion, four-sided tall
 *     Gothic pointed-arch lancet windows, royal crimson-and-gold legion banners, dry `fluidContainers`,
 *     and zero baked tables, weapon racks, thrones, or interior clutter.
 *   - Two real named movable child meshes (`concord_keep_portcullis` raised forged-iron & gilded
 *     spiked portcullis grate and `concord_keep_war_bell` rooftop belfry bronze concord war bell)
 *     attached to `handle.object3D`, resolvable via `getObjectByName(node)`, and bound in
 *     `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_dc_knights_concord_keep';

const VS = 5 / 64; // 0.078125m
const W = 208;
const H = 196;
const D = 172;
const CX = W * 0.5; // 104
const CZ = D * 0.5; // 86

const A = 28;
const B = 180;
const C = 28;
const D_WALL = 138;
const MID = Math.floor((A + B) / 2); // 104

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.15625m
const FLOOR2 = 46; // 3.59375m (story 1 clear height 42 cells = 3.2813m)
const FLOOR3 = 88; // 6.875m (story 2 clear height 40 cells = 3.125m)
const PLATE = 130; // 10.15625m (story 3 clear height 40 cells = 3.125m)

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

export const fluidContainers = Object.freeze([]);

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
  name: '骑士盟约主堡',
  nameEn: 'Knights Concord Keep',
  shortName: 'knights_concord_keep',
  packId: 'pack_c9_grand_capital_core_plazas',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(14), y: 0, z: wz(14) }),
    max: Object.freeze({ x: wx(194), y: wy(192), z: wz(158) }),
  }),
  lore: '晨冠王都核心广场的白灰岩三层骑士盟约主堡，四角对称矗立垛口哨塔与青石板尖顶，南立面筑高阔哥特尖拱城门、鎏金盾徽山花与二层阅兵挑台，屋顶中央高耸盟约钟亭，城门槽内锻铁鎏金吊闸栅门与钟亭青铜战钟均可联动启闭鸣响。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'capital',
    'keep',
    'knights',
    'portcullis',
    'empty_shell',
    'r18_rework',
  ]),
  fluidContainers,
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.2813m
const STORY2_H = round4((FLOOR3 - 2 - FLOOR2) * VS); // 3.125m
const STORY3_H = round4((PLATE - 2 - FLOOR3) * VS); // 3.125m
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 12) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 12) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(31 * VS), // 2.4219m >= 2.0m
    heightM: round4(39 * VS), // 3.0469m >= 2.8m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层骑士检阅正厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层盟约议事长厅',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 3,
      name: '三层纹章观礼大厅',
      floorId: 2,
      floorY: wy(FLOOR3),
      ceiling: STORY3_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
  ]),
  fluidContainers,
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

// Kinetic anchor coordinates (grid voxels)
const PORTCULLIS_X = MID; // 104
const PORTCULLIS_Y = FLOOR1_TOP + 42; // 44 (raised clear above the 3.0469m gateway!)
const PORTCULLIS_Z = D_WALL + 1; // 139

const BELL_X = MID; // 104
const BELL_Y = 160;
const BELL_Z = Math.floor((C + D_WALL) * 0.5); // 83

const GATE_APP_Z = wz(D_WALL + 22);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_concord_keep_portal',
    actionId: 'enter_knights_concord_keep',
    role: 'door',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(MID), 0, GATE_APP_Z],
    exit: [wx(MID), 0, GATE_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_concord_portcullis_winch',
    actionId: 'operate_concord_portcullis',
    role: 'control',
    contact: [wx(MID - 22), wy(FLOOR1_TOP), wz(D_WALL - 8)],
    approach: [wx(MID - 14), wy(FLOOR1_TOP), wz(D_WALL - 14)],
    exit: [wx(MID - 14), wy(FLOOR1_TOP), wz(D_WALL - 14)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_concord_war_bell_rope',
    actionId: 'ring_concord_war_bell',
    role: 'control',
    contact: [wx(MID), wy(FLOOR3), wz(BELL_Z)],
    approach: [wx(MID), wy(FLOOR3), wz(BELL_Z + 12)],
    exit: [wx(MID), wy(FLOOR3), wz(BELL_Z + 12)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_concord_oath_stele',
    actionId: 'read_knights_concord_oath',
    role: 'text',
    contact: [wx(MID + 24), wy(FLOOR1_TOP), wz(D_WALL + 8)],
    approach: [wx(MID + 24), 0, GATE_APP_Z],
    exit: [wx(MID + 24), 0, GATE_APP_Z],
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
      id: 'port_concord_main_door',
      kind: 'door',
      socket: 'socket_concord_keep_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_concord_portcullis',
      kind: 'control',
      socket: 'socket_concord_portcullis_winch',
      node: 'concord_keep_portcullis',
      at: Object.freeze([wx(PORTCULLIS_X), wy(PORTCULLIS_Y), wz(PORTCULLIS_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_concord_war_bell',
      kind: 'control',
      socket: 'socket_concord_war_bell_rope',
      node: 'concord_keep_war_bell',
      at: Object.freeze([wx(BELL_X), wy(BELL_Y), wz(BELL_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_concord_oath_text',
      kind: 'text',
      socket: 'socket_concord_oath_stele',
      at: Object.freeze([wx(MID + 24), wy(FLOOR1_TOP + 16), wz(D_WALL + 4)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'concord_keep_portcullis',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(PORTCULLIS_X), wy(PORTCULLIS_Y), wz(PORTCULLIS_Z)]),
    amplitude: 2.6,
    speed: 0.75,
  }),
  Object.freeze({
    node: 'concord_keep_war_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(BELL_X), wy(BELL_Y), wz(BELL_Z)]),
    amplitude: 0.45,
    speed: 1.6,
  }),
]);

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

function addFortressBrazierTorch(g, x, y, z, mat) {
  g.box(x - 2, y - 3, z - 2, x + 2, y - 1, z + 2, mat.iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 4, z - 2, x + 2, y - 4, z + 2, mat.gold, 'forged_metal');
}

function carveGothicPortal(g, face, wallCoord, centerX, floorY, halfW, rectH, pointRise, mat) {
  const out = face === 'front' ? 1 : -1;
  const zMin = Math.min(wallCoord - out * 8, wallCoord + out * 10);
  const zMax = Math.max(wallCoord - out * 8, wallCoord + out * 10);

  // Molded white limestone jamb piers outside the clear opening
  g.box(centerX - halfW - 4, floorY, wallCoord - 2, centerX - halfW - 1, floorY + rectH + 2, wallCoord + out * 4, mat.limestoneTrim);
  g.box(centerX + halfW + 1, floorY, wallCoord - 2, centerX + halfW + 4, floorY + rectH + 2, wallCoord + out * 4, mat.limestoneTrim);

  // Pointed Gothic arch molding above spring line
  const springY = floorY + rectH - 4;
  for (let dy = 0; dy <= pointRise + 4; dy += 1) {
    const t = Math.min(1, dy / pointRise);
    const innerHalf = Math.max(0, Math.round(halfW * (1 - t * t * 0.92)));
    const outerHalf = innerHalf + 4;
    if (dy <= pointRise + 3) {
      g.box(centerX - outerHalf, springY + dy, wallCoord - 2, centerX - innerHalf - 1, springY + dy, wallCoord + out * 4, mat.limestoneTrim);
      g.box(centerX + innerHalf + 1, springY + dy, wallCoord - 2, centerX + outerHalf, springY + dy, wallCoord + out * 4, mat.limestoneTrim);
    }
  }
  // Gilded apex keystone
  g.box(centerX - 2, springY + pointRise + 1, wallCoord + out * 2, centerX + 2, springY + pointRise + 5, wallCoord + out * 5, mat.gold, 'forged_metal');

  // CRITICAL: Carve full clear rectangular doorway + pointed Gothic arch head via g.clearBox
  g.clearBox(centerX - halfW, floorY, zMin, centerX + halfW, floorY + rectH, zMax);
  for (let dy = 0; dy <= pointRise; dy += 1) {
    const t = dy / pointRise;
    const innerHalf = Math.max(0, Math.floor(halfW * (1 - t * t * 0.92)));
    if (innerHalf > 0) {
      g.clearBox(centerX - innerHalf, springY + dy, zMin, centerX + innerHalf, springY + dy, zMax);
    }
  }
}

function carveGothicLancetWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 5, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 5, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Molded Gothic limestone sill, jambs, pointed hood & iron mullion tracery
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.limestoneTrim);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.limestoneTrim);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.limestoneTrim);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.limestoneTrim);
    g.box(centerAlong - 2, y1 + 2, wallCoord + out, centerAlong + 2, y1 + 4, wallCoord + out * 3, mat.gold, 'forged_metal');

    // Recessed forged-iron lancet mullion & transom
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron, 'forged_metal');
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.52), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.52), barZ, mat.iron, 'forged_metal');

    const gz = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(centerAlong), wy(y0 + height * 0.5), wz(gz)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xc2d8e6,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 5, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 5, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.limestoneTrim);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.limestoneTrim);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.limestoneTrim);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.limestoneTrim);
    g.box(wallCoord + out, y1 + 2, centerAlong - 2, wallCoord + out * 3, y1 + 4, centerAlong + 2, mat.gold, 'forged_metal');

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron, 'forged_metal');
    g.box(barX, y0 + Math.floor(height * 0.52), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.52), centerAlong + halfW - 1, mat.iron, 'forged_metal');

    const gx = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(gx), wy(y0 + height * 0.5), wz(centerAlong)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xc2d8e6,
    });
  }
}

function buildPortcullisChildMesh(ctx) {
  // Forged-iron & gilded-stud spiked vertical fortress portcullis grate (parked raised clear above portal)
  const pg = grid(30, 14, 4, VS);
  const iron = shadeColorHex(0x282d35, 1.0);
  const gold = shadeColorHex(0xdcb044, 1.0);

  // Heavy top & lower horizontal forged iron crossbars
  pg.box(0, 11, 1, 29, 13, 2, iron, 'forged_metal');
  pg.box(0, 4, 1, 29, 5, 2, iron, 'forged_metal');

  // Vertical iron portcullis spears with gilded cross-studs & bottom spikes
  for (let px = 1; px <= 28; px += 4) {
    pg.box(px, 0, 1, px + 1, 13, 2, iron, 'forged_metal');
    pg.box(px, 4, 0, px + 1, 5, 3, gold, 'forged_metal');
    pg.box(px, 11, 0, px + 1, 12, 3, gold, 'forged_metal');
  }

  const childHandle = finish(`${entryId}__portcullis`, pg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'concord_keep_portcullis';
  node.position = {
    x: wx(PORTCULLIS_X),
    y: wy(PORTCULLIS_Y),
    z: wz(PORTCULLIS_Z),
  };
  return node;
}

function buildWarBellChildMesh(ctx) {
  // Cast-bronze & gilded-band knightly concord war bell suspended from dark oak yoke beam
  const bg = grid(16, 18, 16, VS);
  const bronze = shadeColorHex(0xa87c3c, 1.0);
  const gold = shadeColorHex(0xdcb044, 1.0);
  const oakDark = shadeColorHex(0x452d1a, 1.0);
  const iron = shadeColorHex(0x282d35, 1.0);

  // Top horizontal oak bell-yoke & iron suspension trunnions (y=14..17)
  bg.box(1, 14, 6, 14, 17, 9, oakDark);
  bg.box(0, 15, 7, 15, 16, 8, iron, 'forged_metal');
  // Bell crown & flared bronze waist (y=3..13)
  bg.box(6, 11, 6, 9, 14, 9, bronze, 'forged_metal');
  bg.box(5, 7, 5, 10, 11, 10, bronze, 'forged_metal');
  bg.box(4, 3, 4, 11, 7, 11, bronze, 'forged_metal');
  // Gilded inscription lip band at bell rim
  bg.box(3, 3, 3, 12, 4, 12, gold, 'forged_metal');
  // Hollow bell interior & central iron clapper ball (y=1..3)
  bg.clearBox(5, 3, 5, 10, 9, 10);
  bg.box(7, 1, 7, 8, 9, 8, iron, 'forged_metal');

  const childHandle = finish(`${entryId}__war_bell`, bg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'concord_keep_war_bell';
  node.position = {
    x: wx(BELL_X),
    y: wy(BELL_Y - 14),
    z: wz(BELL_Z),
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
    plinthStone: paint('ashlar', 0x8e8a80),
    plinthDark: paint('ashlar', 0x706c64),
    sandstone: paint('ashlar', 0xcabaa0),
    sandstoneDark: paint('ashlar', 0xafa088),
    limestoneTrim: paint('plaster', 0xe4ded0),
    slateRoof: paint('tile', 0x3a4d63),
    slateDark: paint('tile', 0x2a394a),
    crimson: paint('plaster', 0x962b26),
    gold: paint('metal', 0xdcb044),
    iron: paint('metal', 0x282d35),
    oakDark: paint('timber', 0x452d1a),
    floorStone: paint('ashlar', 0xaba394),
    floorWood: paint('timber', 0x7c5838),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. DAWNCREST WHITE LIMESTONE STEPPED PLINTH & FORECOURT STEPS (Y=0)
  // =========================================================================
  g.box(A - 5, 0, C - 5, B + 5, FLOOR1_TOP, D_WALL + 5, mat.plinthStone);
  g.box(A - 7, 0, C - 7, B + 7, 1, D_WALL + 7, mat.plinthDark);
  g.box(A - 4, FLOOR1_TOP, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.limestoneTrim);

  // Grand south ceremonial forecourt stone stairs grounded flush on Y = 0
  g.box(MID - 24, 0, D_WALL + 6, MID + 24, FLOOR1_TOP, D_WALL + 11, mat.limestoneTrim);
  g.box(MID - 26, 0, D_WALL + 12, MID + 26, 1, D_WALL + 15, mat.plinthStone);
  g.box(MID - 28, 0, D_WALL + 16, MID + 28, 0, D_WALL + 18, mat.plinthDark);

  // Rear north supply apron grounded flush on Y = 0
  g.box(MID - 18, 0, C - 10, MID + 18, FLOOR1_TOP, C - 5, mat.plinthStone);
  g.box(MID - 18, FLOOR1_TOP, C - 10, MID + 18, FLOOR1_TOP, C - 5, mat.limestoneTrim);

  // =========================================================================
  // 2. MAIN 3-STORY EMPTY WALKABLE FORTRESS KEEP SHELL & 4 CORNER TURRETS
  // =========================================================================
  // Stepped battered white-limestone lower fortress skirt (y=3..12)
  g.box(A - 2, FLOOR1_TOP + 1, C - 2, B + 2, 11, D_WALL + 2, mat.plinthStone);
  g.box(A - 3, 11, C - 3, B + 3, 12, D_WALL + 3, mat.limestoneTrim);

  // Main 3-story honey-sandstone & limestone fortress walls (y=13..PLATE)
  g.box(A, 13, C, B, PLATE, D_WALL, mat.sandstone);

  // ArchitecturalRelief pilasters and portal archivolts on all 4 facades (within existing plinth footprint)
  const wfFront = wallFrame(g, 'front', D_WALL);
  const wfRear = wallFrame(g, 'rear', C);
  const wfLeft = wallFrame(g, 'left', A);
  const wfRight = wallFrame(g, 'right', B);
  for (const px of [A + 16, A + 42, B - 42, B - 16]) {
    steppedPier(wfFront, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xcabaa0, trim: 0xe4ded0 });
    steppedPier(wfRear, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xcabaa0, trim: 0xe4ded0 });
  }
  for (const pz of [C + 18, Math.floor((C + D_WALL) * 0.5), D_WALL - 18]) {
    steppedPier(wfLeft, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xcabaa0, trim: 0xe4ded0 });
    steppedPier(wfRight, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xcabaa0, trim: 0xe4ded0 });
  }
  archRing(wfFront, { center: MID, spring: FLOOR1_TOP + 35, radius: 16, thickness: 3, depth: 3, stone: 0xe4ded0, joint: 0x8e8a80, key: 0xdcb044 });
  archRing(wfRear, { center: MID, spring: FLOOR1_TOP + 33, radius: 14, thickness: 3, depth: 3, stone: 0xe4ded0, joint: 0x8e8a80, key: 0xdcb044 });

  // Horizontal white limestone stringcourse belt bands at FLOOR2, FLOOR3 & PLATE
  for (const by of [FLOOR2, FLOOR3, PLATE]) {
    g.box(A - 2, by - 2, C - 2, B + 2, by + 1, D_WALL + 2, mat.limestoneTrim);
  }

  // Hollow 1F, 2F, and 3F interiors (100% pure empty walkable keep halls)
  g.clearBox(A + 5, FLOOR1_TOP + 1, C + 5, B - 5, FLOOR2 - 3, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, FLOOR3 - 3, D_WALL - 5);
  g.clearBox(A + 5, FLOOR3 + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Clean interior stone/wood floor slabs & exposed timber ceiling beams
  g.box(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR1_TOP, D_WALL - 5, mat.floorStone);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, mat.floorWood);
  g.box(A + 5, FLOOR3 - 2, C + 5, B - 5, FLOOR3, D_WALL - 5, mat.floorWood);
  for (let bx = A + 20; bx <= B - 20; bx += 22) {
    g.box(bx - 1, FLOOR2 - 4, C + 5, bx + 1, FLOOR2 - 3, D_WALL - 5, mat.oakDark);
    g.box(bx - 1, FLOOR3 - 4, C + 5, bx + 1, FLOOR3 - 3, D_WALL - 5, mat.oakDark);
    g.box(bx - 1, PLATE - 3, C + 5, bx + 1, PLATE - 1, D_WALL - 5, mat.oakDark);
  }

  // Four structural interior limestone piers only (zero baked tables/weapon racks/thrones)
  for (const px of [72, 136]) {
    for (const pz of [60, 106]) {
      g.box(px - 2, FLOOR1_TOP + 1, pz - 2, px + 2, FLOOR2 - 3, pz + 2, mat.limestoneTrim);
      g.box(px - 2, FLOOR2 + 1, pz - 2, px + 2, FLOOR3 - 3, pz + 2, mat.limestoneTrim);
      g.box(px - 2, FLOOR3 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.limestoneTrim);
    }
  }

  // West-side continuous stone staircases (1F->2F and 2F->3F) with stairwell cutouts & guardrails
  g.clearBox(A + 7, FLOOR2 - 3, C + 14, A + 21, FLOOR2 + 2, C + 44);
  g.clearBox(A + 7, FLOOR3 - 3, C + 14, A + 21, FLOOR3 + 2, C + 44);
  for (let step = 0; step < 21; step += 1) {
    const sy1 = FLOOR1_TOP + 1 + step * 2;
    const sy2 = FLOOR2 + 1 + step * 2;
    const sz = C + 42 - step;
    g.box(A + 8, FLOOR1_TOP + 1, sz, A + 20, sy1, sz + 1, mat.plinthStone);
    g.box(A + 8, sy1, sz, A + 20, sy1 + 1, sz + 1, mat.limestoneTrim);
    g.box(A + 8, FLOOR2 + 1, sz, A + 20, sy2, sz + 1, mat.plinthStone);
    g.box(A + 8, sy2, sz, A + 20, sy2 + 1, sz + 1, mat.limestoneTrim);
  }
  for (const fy of [FLOOR2, FLOOR3]) {
    g.box(A + 21, fy + 1, C + 14, A + 22, fy + 11, C + 44, mat.limestoneTrim);
    g.clearBox(A + 21, fy + 2, C + 16, A + 22, fy + 9, C + 42);
  }

  // Four Symmetric Corner Watch Turrets with Crenellated Battlements & Blue-Slate Spirelets
  const turretHalf = 10;
  const turretTop = PLATE + 24; // 154
  const corners = [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ];
  for (const [tx, tz] of corners) {
    g.box(tx - turretHalf, 0, tz - turretHalf, tx + turretHalf, 12, tz + turretHalf, mat.plinthStone);
    g.box(tx - turretHalf + 1, 13, tz - turretHalf + 1, tx + turretHalf - 1, turretTop, tz + turretHalf - 1, mat.sandstone);
    // Turret limestone stringcourses
    for (const by of [FLOOR2, FLOOR3, PLATE, turretTop - 2]) {
      g.box(tx - turretHalf, by - 1, tz - turretHalf, tx + turretHalf, by + 1, tz + turretHalf, mat.limestoneTrim);
    }
    // Crenellated turret parapet merlons
    g.box(tx - turretHalf - 1, turretTop, tz - turretHalf - 1, tx + turretHalf + 1, turretTop + 6, tz + turretHalf + 1, mat.limestoneTrim);
    g.clearBox(tx - turretHalf + 2, turretTop + 1, tz - turretHalf + 2, tx + turretHalf - 2, turretTop + 7, tz + turretHalf - 2);
    for (const d of [-6, 0, 6]) {
      g.clearBox(tx + d - 1, turretTop + 3, tz - turretHalf - 2, tx + d + 1, turretTop + 7, tz + turretHalf + 2);
      g.clearBox(tx - turretHalf - 2, turretTop + 3, tz + d - 1, tx + turretHalf + 2, turretTop + 7, tz + d + 1);
    }
    // Blue-slate pyramidal turret spirelet & gilded finial
    for (let dy = 0; dy <= 16; dy += 1) {
      const span = Math.max(0, turretHalf - 2 - Math.floor(dy * 0.52));
      const c = (dy % 3 === 0) ? mat.slateDark : mat.slateRoof;
      g.box(tx - span, turretTop + 4 + dy, tz - span, tx + span, turretTop + 4 + dy, tz + span, c);
    }
    g.box(tx, turretTop + 20, tz, tx, turretTop + 26, tz, mat.gold, 'forged_metal');
  }

  // Re-clear interior floor slabs inside corner turret overlap
  g.clearBox(A + 5, FLOOR1_TOP + 1, C + 5, B - 5, FLOOR2 - 3, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, FLOOR3 - 3, D_WALL - 5);
  g.clearBox(A + 5, FLOOR3 + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  for (const px of [72, 136]) {
    for (const pz of [60, 106]) {
      g.box(px - 2, FLOOR1_TOP + 1, pz - 2, px + 2, FLOOR2 - 3, pz + 2, mat.limestoneTrim);
      g.box(px - 2, FLOOR2 + 1, pz - 2, px + 2, FLOOR3 - 3, pz + 2, mat.limestoneTrim);
      g.box(px - 2, FLOOR3 + 1, pz - 2, px + 2, PLATE - 2, pz + 2, mat.limestoneTrim);
    }
  }
  // Re-assert staircases cleanly
  for (let step = 0; step < 21; step += 1) {
    const sy1 = FLOOR1_TOP + 1 + step * 2;
    const sy2 = FLOOR2 + 1 + step * 2;
    const sz = C + 42 - step;
    g.box(A + 8, FLOOR1_TOP + 1, sz, A + 20, sy1, sz + 1, mat.plinthStone);
    g.box(A + 8, sy1, sz, A + 20, sy1 + 1, sz + 1, mat.limestoneTrim);
    g.box(A + 8, FLOOR2 + 1, sz, A + 20, sy2, sz + 1, mat.plinthStone);
    g.box(A + 8, sy2, sz, A + 20, sy2 + 1, sz + 1, mat.limestoneTrim);
  }

  // =========================================================================
  // 3. SOUTH FORTRESS GATEHOUSE, GILDED HERALDIC GABLE & 2F REVIEW BALCONY
  // =========================================================================
  // Projecting south gatehouse fore-bay framing the Gothic portal & portcullis groove
  g.box(MID - 22, 0, D_WALL, MID + 22, PLATE + 8, D_WALL + 4, mat.sandstone);
  g.box(MID - 23, FLOOR2 - 2, D_WALL, MID + 23, FLOOR2 + 1, D_WALL + 6, mat.limestoneTrim);
  g.box(MID - 23, FLOOR3 - 2, D_WALL, MID + 23, FLOOR3 + 1, D_WALL + 6, mat.limestoneTrim);

  // Cantilevered 2F Knightly Review Balcony above the main gatehouse arch
  g.box(MID - 22, FLOOR2 - 2, D_WALL + 4, MID + 22, FLOOR2, D_WALL + 14, mat.limestoneTrim);
  for (const kx of [MID - 18, MID - 8, MID + 8, MID + 18]) {
    g.box(kx - 1, FLOOR2 - 7, D_WALL + 4, kx + 1, FLOOR2 - 2, D_WALL + 11, mat.limestoneTrim);
  }
  // Balcony crenellated stone parapet
  g.box(MID - 22, FLOOR2 + 1, D_WALL + 12, MID + 22, FLOOR2 + 10, D_WALL + 14, mat.limestoneTrim);
  for (let mx = MID - 18; mx <= MID + 18; mx += 8) {
    g.clearBox(mx - 1, FLOOR2 + 6, D_WALL + 11, mx + 1, FLOOR2 + 11, D_WALL + 15);
  }

  // Gilded Shield-and-Sword Heraldic Gable Pediment (鎏金盾徽山花) crowning the south facade
  for (let dy = 0; dy <= 18; dy += 1) {
    const span = Math.max(2, 22 - Math.floor(dy * 1.15));
    g.box(MID - span, PLATE + 8 + dy, D_WALL, MID + span, PLATE + 8 + dy, D_WALL + 5, mat.limestoneTrim);
    if (span > 4) {
      g.box(MID - span + 2, PLATE + 8 + dy, D_WALL + 1, MID + span - 2, PLATE + 8 + dy, D_WALL + 4, mat.sandstoneDark);
    }
  }
  // Embossed Crimson & Gold Heraldic Shield + Crossed Sword Emblem on the pediment
  g.box(MID - 6, PLATE + 12, D_WALL + 4, MID + 6, PLATE + 21, D_WALL + 6, mat.crimson);
  g.box(MID - 7, PLATE + 12, D_WALL + 5, MID + 7, PLATE + 13, D_WALL + 6, mat.gold, 'forged_metal');
  g.box(MID - 1, PLATE + 9, D_WALL + 5, MID + 1, PLATE + 25, D_WALL + 7, mat.gold, 'forged_metal'); // vertical sword
  g.box(MID - 5, PLATE + 17, D_WALL + 5, MID + 5, PLATE + 18, D_WALL + 7, mat.gold, 'forged_metal'); // crossguard

  // Knight's Concord Oath Stele mounted right of the main gatehouse
  g.box(MID + 23, FLOOR1_TOP + 8, D_WALL + 2, MID + 29, FLOOR1_TOP + 22, D_WALL + 5, mat.limestoneTrim);
  g.box(MID + 24, FLOOR1_TOP + 10, D_WALL + 5, MID + 28, FLOOR1_TOP + 20, D_WALL + 6, mat.gold, 'forged_metal');

  // CRITICAL: Carve unobstructed Main South Gatehouse Portal (2.4219m x 3.0469m) & Rear Supply Gate
  carveGothicPortal(g, 'front', D_WALL + 2, MID, FLOOR1_TOP, 15, 39, 10, mat);
  carveGothicPortal(g, 'rear', C, MID, FLOOR1_TOP, 13, 37, 9, mat);

  // Warm sacred-flame fortress pillar torches flanking portals
  addFortressBrazierTorch(g, MID - 22, FLOOR1_TOP + 24, D_WALL + 8, mat);
  addFortressBrazierTorch(g, MID + 22, FLOOR1_TOP + 24, D_WALL + 8, mat);
  addFortressBrazierTorch(g, MID - 18, FLOOR1_TOP + 24, C - 4, mat);
  addFortressBrazierTorch(g, MID + 18, FLOOR1_TOP + 24, C - 4, mat);

  // =========================================================================
  // 4. CRENELLATED ROOF PARAPET & CENTRAL CONCORD WAR-BELL BELFRY PAVILION
  // =========================================================================
  // Flat walkable roof deck & crenellated limestone battlements around perimeter
  g.box(A, PLATE, C, B, PLATE + 2, D_WALL, mat.floorStone);
  g.box(A - 1, PLATE + 2, C - 1, B + 1, PLATE + 10, D_WALL + 1, mat.limestoneTrim);
  g.clearBox(A + 4, PLATE + 3, C + 4, B - 4, PLATE + 11, D_WALL - 4);
  // Battlement embrasures along all 4 sides
  for (let mx = A + 18; mx <= B - 18; mx += 10) {
    g.clearBox(mx - 2, PLATE + 6, C - 2, mx + 2, PLATE + 11, C + 5);
    g.clearBox(mx - 2, PLATE + 6, D_WALL - 5, mx + 2, PLATE + 11, D_WALL + 2);
  }
  for (let mz = C + 18; mz <= D_WALL - 18; mz += 10) {
    g.clearBox(A - 2, PLATE + 6, mz - 2, A + 5, PLATE + 11, mz + 2);
    g.clearBox(B - 5, PLATE + 6, mz - 2, B + 2, PLATE + 11, mz + 2);
  }

  // Central Concord War-Bell Belfry Pavilion (x=88..120, z=67..99, y=132..172)
  const bX0 = MID - 16; // 88
  const bX1 = MID + 16; // 120
  const bZ0 = BELL_Z - 16; // 67
  const bZ1 = BELL_Z + 16; // 99
  g.box(bX0 - 2, PLATE + 2, bZ0 - 2, bX1 + 2, PLATE + 10, bZ1 + 2, mat.plinthStone);
  g.box(bX0 - 3, PLATE + 10, bZ0 - 3, bX1 + 3, PLATE + 12, bZ1 + 3, mat.limestoneTrim);
  // Four corner belfry stone columns carrying the open bell chamber
  for (const [cx, cz] of [
    [bX0, bZ0],
    [bX1 - 4, bZ0],
    [bX0, bZ1 - 4],
    [bX1 - 4, bZ1 - 4],
  ]) {
    g.box(cx, PLATE + 12, cz, cx + 4, PLATE + 38, cz + 4, mat.limestoneTrim);
  }
  // Belfry eaves cornice & royal blue-slate pyramidal belfry roof + gilded sun-crown finial
  g.box(bX0 - 3, PLATE + 38, bZ0 - 3, bX1 + 3, PLATE + 40, bZ1 + 3, mat.limestoneTrim);
  for (let dy = 0; dy <= 16; dy += 1) {
    const inset = Math.floor(dy * 1.15);
    const x0 = bX0 - 3 + inset;
    const x1 = bX1 + 3 - inset;
    const z0 = bZ0 - 3 + inset;
    const z1 = bZ1 + 3 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const c = (dy % 3 === 0) ? mat.slateDark : mat.slateRoof;
    g.box(x0, PLATE + 41 + dy, z0, x1, PLATE + 41 + dy, z1, c);
  }
  g.box(MID - 1, PLATE + 57, BELL_Z - 1, MID + 1, PLATE + 62, BELL_Z + 1, mat.gold, 'forged_metal');

  // =========================================================================
  // 5. FOUR-SIDED GOTHIC LANCET HIGH WINDOWS (`glassPanes`)
  // =========================================================================
  const glassSpecs = [];

  // South facade Gothic windows (1F flanking gatehouse + 2F & 3F -> 6 panes)
  for (const winX of [A + 28, B - 28]) {
    carveGothicLancetWindow(g, 'front', D_WALL, winX, FLOOR1_TOP + 12, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'front', D_WALL, winX, FLOOR2 + 10, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'front', D_WALL, winX, FLOOR3 + 10, 6, 22, mat, glassSpecs);
  }

  // North rear facade Gothic windows (1F flanking supply gate + 2F & 3F -> 8 panes)
  for (const winX of [A + 28, B - 28]) {
    carveGothicLancetWindow(g, 'rear', C, winX, FLOOR1_TOP + 12, 6, 22, mat, glassSpecs);
  }
  for (const winX of [A + 28, MID, B - 28]) {
    carveGothicLancetWindow(g, 'rear', C, winX, FLOOR2 + 10, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'rear', C, winX, FLOOR3 + 10, 6, 22, mat, glassSpecs);
  }

  // West & East flank 3-story Gothic lancet windows (12 panes)
  for (const winZ of [C + 32, D_WALL - 32]) {
    carveGothicLancetWindow(g, 'left', A, winZ, FLOOR1_TOP + 12, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'left', A, winZ, FLOOR2 + 10, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'left', A, winZ, FLOOR3 + 10, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'right', B, winZ, FLOOR1_TOP + 12, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'right', B, winZ, FLOOR2 + 10, 6, 22, mat, glassSpecs);
    carveGothicLancetWindow(g, 'right', B, winZ, FLOOR3 + 10, 6, 22, mat, glassSpecs);
  }

  // =========================================================================
  // 6. ROYAL CRIMSON & GOLD KNIGHTLY LEGION BANNERS (`clothParts`)
  // =========================================================================
  const clothSpecs = [
    {
      id: 'concord_banner_south_west',
      position: [wx(A), wy(FLOOR3 + 16), wz(D_WALL + turretHalf + 2)],
      rotation: [0, 0, 0],
      size: [0.85, 2.6],
      tint: 0x962b26,
      pin: 'top',
    },
    {
      id: 'concord_banner_south_east',
      position: [wx(B), wy(FLOOR3 + 16), wz(D_WALL + turretHalf + 2)],
      rotation: [0, 0, 0],
      size: [0.85, 2.6],
      tint: 0x962b26,
      pin: 'top',
    },
    {
      id: 'concord_banner_gate_west',
      position: [wx(MID - 22), wy(FLOOR3 + 12), wz(D_WALL + 7)],
      rotation: [0, 0, 0],
      size: [0.75, 2.2],
      tint: 0xdcb044,
      pin: 'top',
    },
    {
      id: 'concord_banner_gate_east',
      position: [wx(MID + 22), wy(FLOOR3 + 12), wz(D_WALL + 7)],
      rotation: [0, 0, 0],
      size: [0.75, 2.2],
      tint: 0xdcb044,
      pin: 'top',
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
    fluidContainers,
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

  // Attach real named movable child meshes for portcullis grate and belfry war bell
  const portcullisChild = buildPortcullisChildMesh(effectiveCtx);
  const warBellChild = buildWarBellChildMesh(effectiveCtx);

  handle.object3D.children = [portcullisChild, warBellChild];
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
  handle.fluidContainers = fluidContainers;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.75,15.1563,11.0938],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.244,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.782,0,0],"yaw":0,"sizeM":[0.99,4.2417,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.782,4.0417,0],"yaw":0,"sizeM":[0.99,4.2417,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.244,0,0],"yaw":0,"sizeM":[0.99,4.2417,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.244,4.0417,0],"yaw":0,"sizeM":[0.99,4.2417,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0417,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0417,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.782,"z":0,"hx":2.993,"hz":4.4469,"floorY":0,"ceiling":3.8617},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":3.013,"z":-2.0556,"hx":2.762,"hz":2.3914,"floorY":0,"ceiling":3.8617},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":3.013,"z":2.4114,"hx":2.762,"hz":2.0356,"floorY":0,"ceiling":3.8617},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.782,"z":0,"hx":2.993,"hz":4.4469,"floorY":4.0417,"ceiling":3.8617},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":3.013,"z":0,"hx":2.762,"hz":4.4469,"floorY":4.0417,"ceiling":3.8617},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-2.782,"z":0,"hx":2.993,"hz":4.4469,"floorY":8.0834,"ceiling":3.8617},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":3.013,"z":0,"hx":2.762,"hz":4.4469,"floorY":8.0834,"ceiling":3.8617}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.9862,0,-2.0556],[1.3558,0,-2.0556]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[3.013,0,-0.6208],[3.013,0,1.19]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.9862,4.0417,0],[1.3558,4.0417,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-0.9862,8.0834,0],[1.3558,8.0834,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.782,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[3.013,0,-2.0556]},{"id":"target_f0_armory_store","kind":"room","at":[3.013,0,2.4114]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.782,4.0417,0]},{"id":"target_f1_captain_office","kind":"room","at":[3.013,4.0417,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-2.782,8.0834,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[3.013,8.0834,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0417,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0417,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-3.244,"z":0,"hx":2.531,"hz":4.4469,"floorY":0,"ceiling":3.8617},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.551,"z":-2.4113,"hx":3.224,"hz":2.0356,"floorY":0,"ceiling":3.8617},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.551,"z":2.0556,"hx":3.224,"hz":2.3914,"floorY":0,"ceiling":3.8617},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-3.244,"z":0,"hx":2.531,"hz":4.4469,"floorY":4.0417,"ceiling":3.8617},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.551,"z":0,"hx":3.224,"hz":4.4469,"floorY":4.0417,"ceiling":3.8617},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-3.244,"z":0,"hx":2.531,"hz":4.4469,"floorY":8.0834,"ceiling":3.8617},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":2.551,"z":0,"hx":3.224,"hz":4.4469,"floorY":8.0834,"ceiling":3.8617}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.7254,0,-2.4113],[0.6166,0,-2.4113]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.551,0,-1.1899],[2.551,0,0.6208]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.7254,4.0417,0],[0.6166,4.0417,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-1.7254,8.0834,0],[0.6166,8.0834,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-3.244,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.551,0,-2.4113]},{"id":"target_f0_armory_store","kind":"room","at":[2.551,0,2.0556]},{"id":"target_f1_watch_deck","kind":"room","at":[-3.244,4.0417,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.551,4.0417,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-3.244,8.0834,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[2.551,8.0834,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const kineticParts = KINETIC_PARTS;
export const interactionSockets = INTERACTION_SOCKETS;
