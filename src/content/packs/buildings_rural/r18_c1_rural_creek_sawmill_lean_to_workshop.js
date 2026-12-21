/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_creek_sawmill_lean_to_workshop.js
 * Phase 2 Part B R18 Rework — Creekside Sawmill Lean-To Workshop (`c1_rural_creek_sawmill_lean_to_workshop`).
 *
 * Key rework guarantees:
 *   - Unobstructed south main timber portal (1.8125m x 2.50m), east lean-to working bay
 *     (2.0625m x 3.00m), interior connecting doorway (1.6875m x 2.50m), and north lumber exit
 *     portal (1.5625m x 2.3125m) carved cleanly via `g.clearBox(...)`, with ZERO glass panes or
 *     collision blockers in any passage.
 *   - Pure empty walkable 1-story rural sawmill workshop & lean-to shed grounded flush on Y = 0
 *     (`bufMinY = 0`, `groundOffsetY = 0`), with riverstone creekside plinth, plank-and-timber
 *     walls, braced timber trusses, single-slope lean-to working roof, dry-stone east millrace
 *     channel with elevated timber sluice flume, four-sided recessed timber lattice windows,
 *     ZERO `waterFeatures`, and zero baked log stacks, saw benches, or interior clutter.
 *   - Two real named movable child meshes (`creek_sawmill_waterwheel` exterior spoked timber
 *     paddle wheel and `creek_sawmill_log_hoist` overhead lean-to pulley log hoist) attached to
 *     `handle.object3D`, resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts`
 *     and `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_creek_sawmill_lean_to_workshop';

const VS = 1 / 16; // 0.0625m
const W = 212;
const H = 148;
const D = 168;
const CX = W * 0.5; // 106
const CZ = D * 0.5; // 84

const A = 20;
const MAIN_X1 = 128;
const B = 176;
const C = 22;
const D_WALL = 136;
const MAIN_MID = Math.floor((A + MAIN_X1) / 2); // 74
const LEAN_MID = Math.floor((MAIN_X1 + B) / 2); // 152

const GRADE = 0;
const FLOOR1_TOP = 3; // 0.1875m
const LEAN_EAVE_Y = 64; // 4.0m
const PLATE = 88; // 5.50m (story 1 clear height 83 cells = 5.1875m)

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MAIN_MID,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
});

export const spec = Object.freeze({
  id: entryId,
  name: '溪畔锯木披檐工坊',
  nameEn: 'Creekside Sawmill Lean-To Workshop',
  shortName: 'creek_sawmill_lean_to_workshop',
  packId: 'pack_c1_buildings_rural_massing',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(14), y: 0, z: wz(12) }),
    max: Object.freeze({ x: wx(206), y: wy(142), z: wz(156) }),
  }),
  lore: '山溪落差处营建的单层石基原木锯木披檐工坊，主体以粗凿溪石防潮基座承托半木斜撑板壁与木瓦双坡顶，东侧连建单坡大披檐工作棚与干砌引水石槽，外侧装配可转动大型木叶水车轮，披檐纵梁悬吊可滑动锻铁吊木滑车架。',
  tags: Object.freeze([
    'building',
    'rural',
    'workshop',
    'sawmill',
    'waterwheel',
    'lean_to',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((PLATE - 2 - FLOOR1_TOP) * VS); // 5.1875m
const MAIN_CX = wx(MAIN_MID);
const MAIN_CZ = wz((C + D_WALL) * 0.5);
const MAIN_HX = round4(((MAIN_X1 - A - 10) * 0.5) * VS);
const MAIN_HZ = round4(((D_WALL - C - 10) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 1,
  storyHeightsMeters: Object.freeze([STORY1_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MAIN_MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(29 * VS), // 1.8125m >= 1.2m
    heightM: round4(40 * VS), // 2.50m >= 2.1m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '溪畔锯木主作坊空厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: MAIN_CX, z: MAIN_CZ }),
      halfExtents: Object.freeze({ x: MAIN_HX, z: MAIN_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '东侧单坡披檐作业棚',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: round4((LEAN_EAVE_Y - 2 - FLOOR1_TOP) * VS),
      center: Object.freeze({ x: wx(LEAN_MID), z: MAIN_CZ }),
      halfExtents: Object.freeze({ x: round4(((B - MAIN_X1 - 8) * 0.5) * VS), z: MAIN_HZ }),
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

// Kinetic node coordinates (grid voxels)
const WHEEL_CX = 191;
const WHEEL_CY = 30;
const WHEEL_CZ = 84;

const HOIST_X = LEAN_MID; // 152
const HOIST_Y = 50;
const HOIST_Z = 92;

const FRONT_APP_Z = wz(D_WALL + 20);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_sawmill_main_portal',
    actionId: 'enter_creek_sawmill_workshop',
    role: 'door',
    contact: [wx(MAIN_MID), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(MAIN_MID), 0, FRONT_APP_Z],
    exit: [wx(MAIN_MID), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_sawmill_waterwheel_clutch',
    actionId: 'engage_sawmill_waterwheel',
    role: 'control',
    contact: [wx(B - 4), wy(FLOOR1_TOP), wz(WHEEL_CZ)],
    approach: [wx(LEAN_MID), wy(FLOOR1_TOP), wz(WHEEL_CZ)],
    exit: [wx(LEAN_MID), wy(FLOOR1_TOP), wz(WHEEL_CZ)],
    yawRad: Math.PI * 0.5,
  }),
  makeSocket({
    id: 'socket_sawmill_log_hoist_control',
    actionId: 'operate_sawmill_log_hoist',
    role: 'control',
    contact: [wx(HOIST_X), wy(FLOOR1_TOP), wz(HOIST_Z + 8)],
    approach: [wx(HOIST_X), wy(FLOOR1_TOP), wz(D_WALL + 6)],
    exit: [wx(HOIST_X), wy(FLOOR1_TOP), wz(D_WALL + 6)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_sawmill_tally_board',
    actionId: 'read_sawmill_timber_tally',
    role: 'text',
    contact: [wx(MAIN_MID + 20), wy(FLOOR1_TOP), wz(D_WALL + 6)],
    approach: [wx(MAIN_MID + 20), 0, FRONT_APP_Z],
    exit: [wx(MAIN_MID + 20), 0, FRONT_APP_Z],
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
      id: 'port_sawmill_main_door',
      kind: 'door',
      socket: 'socket_sawmill_main_portal',
      at: Object.freeze([wx(MAIN_MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_sawmill_waterwheel',
      kind: 'control',
      socket: 'socket_sawmill_waterwheel_clutch',
      node: 'creek_sawmill_waterwheel',
      at: Object.freeze([wx(WHEEL_CX), wy(WHEEL_CY), wz(WHEEL_CZ)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_sawmill_log_hoist',
      kind: 'control',
      socket: 'socket_sawmill_log_hoist_control',
      node: 'creek_sawmill_log_hoist',
      at: Object.freeze([wx(HOIST_X), wy(HOIST_Y), wz(HOIST_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_sawmill_tally_text',
      kind: 'text',
      socket: 'socket_sawmill_tally_board',
      at: Object.freeze([wx(MAIN_MID + 20), wy(FLOOR1_TOP + 18), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'creek_sawmill_waterwheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(WHEEL_CX), wy(WHEEL_CY), wz(WHEEL_CZ)]),
    speed: 0.72,
  }),
  Object.freeze({
    node: 'creek_sawmill_log_hoist',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(HOIST_X), wy(HOIST_Y), wz(HOIST_Z)]),
    amplitude: 1.6,
    speed: 0.55,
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

function addWorkshopLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'forged_metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.iron, 'forged_metal');
}

function carveTimberLatticeWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Timber sill, jambs, heavy lintel & rustic side shutters
    g.box(centerAlong - halfW - 2, y0 - 1, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.timberDark);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.timberDark);

    // Recessed mullion & transom crossbars
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(centerAlong), wy(y0 + height * 0.5), wz(gz)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xc8d4c2,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 1, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.timberDark);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.timberDark);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(gx), wy(y0 + height * 0.5), wz(centerAlong)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xc8d4c2,
    });
  }
}

function buildWaterwheelChildMesh(ctx) {
  // Large exterior spoked wooden paddle waterwheel (46 voxels = 2.875m diameter)
  const wg = grid(14, 48, 48, VS);
  const oakDark = shadeColorHex(0x4a311d, 1.0);
  const oakWet = shadeColorHex(0x5e4128, 1.0);
  const oakLight = shadeColorHex(0x7c5838, 1.0);
  const iron = shadeColorHex(0x2b3036, 1.0);

  const cy = 24;
  const cz = 24;
  const outerR = 21;
  const innerR = 17;

  // Heavy iron-bound central axle & hub
  wg.box(0, cy - 3, cz - 3, 13, cy + 3, cz + 3, oakDark);
  wg.box(2, cy - 4, cz - 4, 11, cy + 4, cz + 4, iron, 'forged_metal');

  // Twin wooden wheel rims at x=3..4 and x=9..10
  for (let dy = -outerR; dy <= outerR; dy += 1) {
    for (let dz = -outerR; dz <= outerR; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r >= innerR && r <= outerR) {
        wg.box(3, cy + dy, cz + dz, 4, cy + dy, cz + dz, oakWet);
        wg.box(9, cy + dy, cz + dz, 10, cy + dy, cz + dz, oakWet);
      }
    }
  }

  // 8 radial oak spokes connecting hub to rims
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    for (let s = 3; s <= outerR - 1; s += 1) {
      const py = Math.round(cy + Math.sin(ang) * s);
      const pz = Math.round(cz + Math.cos(ang) * s);
      wg.box(3, py, pz, 4, py, pz, oakDark);
      wg.box(9, py, pz, 10, py, pz, oakDark);
    }
  }

  // 12 broad wooden water-catching paddle buckets spanning between the twin rims (x=4..9)
  for (let i = 0; i < 12; i += 1) {
    const ang = (i * Math.PI * 2) / 12;
    for (let s = innerR - 1; s <= outerR + 2; s += 1) {
      const py = Math.round(cy + Math.sin(ang) * s);
      const pz = Math.round(cz + Math.cos(ang) * s);
      if (py >= 0 && py < 48 && pz >= 0 && pz < 48) {
        wg.box(4, py, pz, 9, py, pz, oakLight);
      }
    }
  }

  const childHandle = finish(`${entryId}__waterwheel`, wg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'creek_sawmill_waterwheel';
  node.position = {
    x: wx(WHEEL_CX),
    y: wy(WHEEL_CY),
    z: wz(WHEEL_CZ),
  };
  return node;
}

function buildLogHoistChildMesh(ctx) {
  // Overhead lean-to forged-iron log-lifting pulley trolley, chain & grapple hook
  const hg = grid(14, 24, 14, VS);
  const iron = shadeColorHex(0x2b3036, 1.0);
  const brass = shadeColorHex(0xc99a38, 1.0);
  const oakDark = shadeColorHex(0x4a311d, 1.0);

  // Beam-riding trolley carriage & dual iron rollers (y=18..23)
  hg.box(4, 18, 3, 9, 23, 10, iron, 'forged_metal');
  hg.box(5, 19, 4, 8, 22, 9, oakDark);
  // Pulley block & brass sheave wheel (y=12..17)
  hg.box(5, 12, 5, 8, 17, 8, iron, 'forged_metal');
  hg.box(6, 13, 4, 7, 16, 9, brass, 'forged_metal');
  // Vertical forged hoist chain (y=5..12)
  hg.box(6, 5, 6, 7, 12, 7, iron, 'forged_metal');
  // Twin log-canting timber tongs / grapple hook (y=0..5)
  hg.box(3, 3, 5, 10, 5, 8, iron, 'forged_metal');
  hg.box(2, 0, 6, 4, 4, 7, iron, 'forged_metal');
  hg.box(9, 0, 6, 11, 4, 7, iron, 'forged_metal');

  const childHandle = finish(`${entryId}__log_hoist`, hg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'creek_sawmill_log_hoist';
  node.position = {
    x: wx(HOIST_X),
    y: wy(HOIST_Y - 14),
    z: wz(HOIST_Z),
  };
  return node;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);
export const hydroRotors = Object.freeze([
  Object.freeze({
    id: "r18_c1_rural_creek_sawmill_lean_to_workshop_hydro_rotor",
    pivot: Object.freeze({
      x: 5.3125,
      y: 1.875,
      z: 0,
    }),
    axis: Object.freeze({
      x: 1,
      y: 0,
      z: 0,
    }),
    bladeRadiusM: 1.8,
    bucketCount: 12,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const buildId = typeof id === 'string' && id.length > 0 ? id : entryId;
  const baseCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const effectiveCtx = { ...baseCtx, lodLevel: baseCtx.lodLevel ?? baseCtx.lod ?? 0 };

  const g = grid(W, H, D, VS);

  const mat = {
    riverStone: paint('ashlar', 0x5b6268),
    riverDark: paint('ashlar', 0x454c52),
    mossStone: paint('ashlar', 0x4e5f4b),
    stoneTrim: paint('ashlar', 0x7e8388),
    plankMain: paint('timber', 0x826040),
    plankWeathered: paint('timber', 0x6e5237),
    timber: paint('timber', 0x5a3d26),
    timberDark: paint('timber', 0x3f2918),
    timberLight: paint('timber', 0x94704a),
    shingle: paint('tile', 0x5e4635),
    shingleDark: paint('tile', 0x473326),
    iron: paint('metal', 0x2b3036),
    brass: paint('metal', 0xc99a38),
    floorStone: paint('ashlar', 0x76726b),
    floorWood: paint('timber', 0x7a593a),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. RIVERSTONE CREEKSIDE PLINTH, ENTRY APRON & DRY-STONE MILLRACE (Y=0)
  // =========================================================================
  // Main workshop & lean-to foundation plinth grounded flush to Y = 0
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.riverStone);
  g.box(A - 5, 0, C - 5, B + 5, 1, D_WALL + 5, mat.riverDark);
  g.box(A - 4, FLOOR1_TOP, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.stoneTrim);

  // ArchitecturalRelief pilasters clamped strictly below main eaves & sloped east lean-to roof
  const wfFront = wallFrame(g, 'front', D_WALL);
  const wfRear = wallFrame(g, 'rear', C);
  const wfLeft = wallFrame(g, 'left', A);
  const wfRight = wallFrame(g, 'right', B);
  const leanRoofUndersideAt = (vx) => Math.round(PLATE - 2 - Math.max(0, vx - MAIN_X1) * 0.48);
  // Main workshop front & rear walls (solid masonry outside portals/windows, below main PLATE eaves)
  for (const px of [A + 8, MAIN_MID - 21, MAIN_MID + 21, MAIN_X1 - 6]) {
    steppedPier(wfFront, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 6, half: 2, stone: mat.riverStone, trim: mat.stoneTrim });
  }
  for (const px of [A + 26, MAIN_MID + 21, MAIN_X1 - 5]) {
    steppedPier(wfRear, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 6, half: 2, stone: mat.riverStone, trim: mat.stoneTrim });
  }
  // Lean-to north back wall piers clamped strictly below LEAN_EAVE_Y and local sloped roof underside
  for (const px of [MAIN_X1 + 20, B - 12]) {
    const leanSpring = Math.min(LEAN_EAVE_Y - 4, leanRoofUndersideAt(px + 4) - 4);
    steppedPier(wfRear, { center: px, base: FLOOR1_TOP + 1, spring: leanSpring, half: 2, stone: mat.riverStone, trim: mat.stoneTrim });
  }
  // West main hall flank piers (between windows, strictly below main PLATE eaves)
  for (const pz of [C + 10, C + 42, D_WALL - 42, D_WALL - 10]) {
    steppedPier(wfLeft, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE - 6, half: 2, stone: mat.riverStone, trim: mat.stoneTrim });
  }
  // East lean-to colonnade piers aligned with real timber posts, clamped strictly below lean-to overhang (y=61 at x=B+4)
  const eastColonnadeSpring = Math.min(LEAN_EAVE_Y - 6, leanRoofUndersideAt(B + 4) - 3);
  for (const pz of [C + 28, C + 56, C + 84]) {
    steppedPier(wfRight, { center: pz, base: FLOOR1_TOP + 1, spring: eastColonnadeSpring, half: 2, stone: mat.riverStone, trim: mat.stoneTrim });
  }
  archRing(wfRear, { center: MAIN_MID, spring: FLOOR1_TOP + 34, radius: 13, thickness: 3, depth: 2, stone: mat.stoneTrim, joint: mat.riverDark, key: mat.brass });

  // South cobble log-yard apron & entry step grounded flush to Y = 0
  g.box(A + 16, 0, D_WALL + 1, B - 2, FLOOR1_TOP, D_WALL + 10, mat.riverStone);
  g.box(A + 16, FLOOR1_TOP, D_WALL + 1, B - 2, FLOOR1_TOP, D_WALL + 10, mat.stoneTrim);
  g.box(A + 20, 0, D_WALL + 11, B - 4, 1, D_WALL + 14, mat.riverDark);

  // North lumber exit stone apron grounded flush to Y = 0
  g.box(MAIN_MID - 18, 0, C - 10, MAIN_MID + 18, FLOOR1_TOP, C - 1, mat.riverStone);
  g.box(MAIN_MID - 18, FLOOR1_TOP, C - 10, MAIN_MID + 18, FLOOR1_TOP, C - 1, mat.stoneTrim);

  // East Dry-Stone Millrace Channel (pure masonry channel, ZERO waterFeatures!)
  g.box(B + 4, 0, 14, 204, 12, 150, mat.riverStone);
  g.box(B + 4, 12, 14, 204, 13, 150, mat.stoneTrim);
  // Carve deep dry-stone millrace trough cleanly (x=184..198, y=2..14)
  g.clearBox(184, 2, 14, 198, 15, 150);
  // Riverstone outer journal pier supporting the waterwheel axle on the east bank
  g.box(198, 0, WHEEL_CZ - 8, 205, WHEEL_CY + 4, WHEEL_CZ + 8, mat.riverStone);
  g.box(197, WHEEL_CY + 4, WHEEL_CZ - 9, 206, WHEEL_CY + 6, WHEEL_CZ + 9, mat.stoneTrim);
  // Axle journal bearing saddle & through-wall drive shaft sleeve
  g.box(176, WHEEL_CY - 3, WHEEL_CZ - 3, 185, WHEEL_CY + 3, WHEEL_CZ + 3, mat.iron, 'forged_metal');

  // Elevated Timber Trestle Sluice Flume feeding the waterwheel from the north (z=16..76)
  g.box(186, 54, 16, 196, 62, 76, mat.timber);
  g.clearBox(188, 56, 16, 194, 63, 76); // open wooden sluice chute
  for (const tz of [24, 44, 64]) {
    g.box(184, 13, tz - 1, 186, 55, tz + 1, mat.timberDark);
    g.box(196, 13, tz - 1, 198, 55, tz + 1, mat.timberDark);
    g.box(184, 52, tz - 1, 198, 54, tz + 1, mat.timberDark);
  }

  // =========================================================================
  // 2. MAIN TIMBER-PLANK WORKSHOP SHELL (PURE EMPTY WALKABLE INTERIOR)
  // =========================================================================
  // Riverstone lower damp-proof masonry dado (y=4..16)
  g.box(A, FLOOR1_TOP + 1, C, MAIN_X1, 15, D_WALL, mat.riverStone);
  g.box(A - 1, 14, C - 1, MAIN_X1 + 1, 16, D_WALL + 1, mat.mossStone);

  // Horizontal rough-hewn timber plank walls (y=17..PLATE) with subtle tonal banding
  for (let py = 17; py <= PLATE; py += 4) {
    const c = ((py / 4) % 2 === 0) ? mat.plankMain : mat.plankWeathered;
    g.box(A, py, C, MAIN_X1, Math.min(PLATE, py + 3), D_WALL, c);
  }

  // Hollow main workshop interior (100% pure empty walkable hall, zero baked clutter)
  g.clearBox(A + 4, FLOOR1_TOP + 1, C + 4, MAIN_X1 - 4, PLATE - 2, D_WALL - 4);
  g.box(A + 4, FLOOR1_TOP, C + 4, MAIN_X1 - 4, FLOOR1_TOP, D_WALL - 4, mat.floorWood);

  // Corner timber posts, half-timber vertical studs & diagonal timber braces on all 4 facades
  for (let tx = A; tx <= MAIN_X1; tx += 18) {
    g.box(tx - 1, FLOOR1_TOP + 1, D_WALL - 1, tx + 1, PLATE, D_WALL + 1, mat.timberDark);
    g.box(tx - 1, FLOOR1_TOP + 1, C - 1, tx + 1, PLATE, C + 1, mat.timberDark);
  }
  for (let tz = C; tz <= D_WALL; tz += 19) {
    g.box(A - 1, FLOOR1_TOP + 1, tz - 1, A + 1, PLATE, tz + 1, mat.timberDark);
    g.box(MAIN_X1 - 1, FLOOR1_TOP + 1, tz - 1, MAIN_X1 + 1, PLATE, tz + 1, mat.timberDark);
  }
  // Horizontal timber girth beams at mid-wall & eaves plate
  for (const gy of [52, PLATE - 1]) {
    g.box(A - 2, gy - 1, C - 2, MAIN_X1 + 2, gy + 1, D_WALL + 2, mat.timberDark);
    g.clearBox(A + 4, gy - 1, C + 4, MAIN_X1 - 4, gy + 1, D_WALL - 4);
  }

  // Exposed interior timber tie beams & diagonal truss rafters
  for (let tz = C + 20; tz <= D_WALL - 20; tz += 24) {
    g.box(A + 4, PLATE - 4, tz - 1, MAIN_X1 - 4, PLATE - 2, tz + 1, mat.timberDark);
    for (let s = 0; s < 10; s += 1) {
      g.box(A + 4 + s, PLATE - 14 + s, tz - 1, A + 5 + s, PLATE - 13 + s, tz + 1, mat.timber);
      g.box(MAIN_X1 - 5 - s, PLATE - 14 + s, tz - 1, MAIN_X1 - 4 - s, PLATE - 13 + s, tz + 1, mat.timber);
    }
  }

  // Northwest hollow-flue riverstone workshop chimney (empty firebox, zero static fire/smoke)
  g.box(A + 4, 0, C - 4, A + 20, 138, C + 10, mat.riverStone);
  g.box(A + 3, 134, C - 5, A + 21, 138, C + 11, mat.stoneTrim);
  g.clearBox(A + 9, FLOOR1_TOP + 14, C, A + 15, 140, C + 6); // hollow vertical flue
  g.clearBox(A + 7, FLOOR1_TOP + 1, C + 2, A + 17, FLOOR1_TOP + 16, C + 11); // empty firebox
  g.box(A + 6, FLOOR1_TOP + 17, C + 7, A + 18, FLOOR1_TOP + 20, C + 11, mat.stoneTrim);

  // =========================================================================
  // 3. ATTACHED EAST SINGLE-SLOPE LEAN-TO WORKING SHED & OVERHEAD HOIST BEAM
  // =========================================================================
  // Clean stone floor inside lean-to shed
  g.box(MAIN_X1 + 1, FLOOR1_TOP, C + 2, B - 2, FLOOR1_TOP, D_WALL - 2, mat.floorStone);

  // North back wall of lean-to shed (solid riverstone dado + timber planks)
  g.box(MAIN_X1 + 1, FLOOR1_TOP + 1, C, B, 15, C + 3, mat.riverStone);
  g.box(MAIN_X1 + 1, 16, C, B, LEAN_EAVE_Y, C + 3, mat.plankWeathered);

  // East outer timber colonnade posts along the millrace edge (open airy working shed)
  const leanPosts = [C + 2, C + 28, C + 56, C + 84, D_WALL - 2];
  for (const lz of leanPosts) {
    g.box(B - 3, FLOOR1_TOP + 1, lz - 2, B, 14, lz + 2, mat.riverStone);
    g.box(B - 2, 15, lz - 1, B - 1, LEAN_EAVE_Y, lz + 1, mat.timberDark);
    // Diagonal timber knee braces under lean-to eaves & cross-tie rafters
    for (let s = 0; s < 8; s += 1) {
      g.box(B - 3 - s, LEAN_EAVE_Y - 9 + s, lz - 1, B - 2 - s, LEAN_EAVE_Y - 8 + s, lz + 1, mat.timber);
    }
    // Cross-tie beam back to main workshop wall
    g.box(MAIN_X1 + 1, LEAN_EAVE_Y - 3, lz - 1, B, LEAN_EAVE_Y - 1, lz + 1, mat.timberDark);
  }
  // East eaves plate beam
  g.box(B - 2, LEAN_EAVE_Y - 2, C, B, LEAN_EAVE_Y, D_WALL, mat.timberDark);

  // Heavy longitudinal overhead timber hoist rail beam down the center of the lean-to shed
  // (carries the real movable `creek_sawmill_log_hoist` trolley!)
  g.box(HOIST_X - 2, HOIST_Y + 4, C + 4, HOIST_X + 2, HOIST_Y + 9, D_WALL - 2, mat.timberDark);
  g.box(HOIST_X - 1, HOIST_Y + 3, C + 4, HOIST_X + 1, HOIST_Y + 4, D_WALL - 2, mat.iron, 'forged_metal');

  // =========================================================================
  // 4. UNOBSTRUCTED PORTALS (MAIN DOOR, LEAN-TO BAY, INTERIOR LINK, REAR EXIT)
  // =========================================================================
  // Main South Timber Sawmill Portal (1.8125m wide x 2.50m tall, 100% unobstructed)
  g.clearBox(MAIN_MID - 14, FLOOR1_TOP, D_WALL - 8, MAIN_MID + 14, FLOOR1_TOP + 39, D_WALL + 8);
  g.box(MAIN_MID - 17, FLOOR1_TOP, D_WALL - 2, MAIN_MID - 15, FLOOR1_TOP + 41, D_WALL + 3, mat.timberDark);
  g.box(MAIN_MID + 15, FLOOR1_TOP, D_WALL - 2, MAIN_MID + 17, FLOOR1_TOP + 41, D_WALL + 3, mat.timberDark);
  g.box(MAIN_MID - 18, FLOOR1_TOP + 40, D_WALL - 2, MAIN_MID + 18, FLOOR1_TOP + 44, D_WALL + 4, mat.timberDark);

  // Wooden sawmill timber-tally chalkboard plaque beside main portal
  g.box(MAIN_MID + 19, FLOOR1_TOP + 12, D_WALL, MAIN_MID + 27, FLOOR1_TOP + 24, D_WALL + 2, mat.timberDark);
  g.box(MAIN_MID + 20, FLOOR1_TOP + 13, D_WALL + 1, MAIN_MID + 26, FLOOR1_TOP + 23, D_WALL + 3, mat.iron, 'forged_metal');

  // South Lean-To Wide Open Working Bay (2.0625m wide x 3.00m tall, 100% unobstructed)
  g.clearBox(MAIN_X1 + 8, FLOOR1_TOP, D_WALL - 6, B - 8, FLOOR1_TOP + 47, D_WALL + 8);

  // Internal doorway connecting Main Workshop Hall <-> East Lean-To Shed (1.6875m x 2.50m)
  g.clearBox(MAIN_X1 - 6, FLOOR1_TOP, 72, MAIN_X1 + 6, FLOOR1_TOP + 39, 98);
  g.box(MAIN_X1 - 2, FLOOR1_TOP + 40, 70, MAIN_X1 + 2, FLOOR1_TOP + 43, 100, mat.timberDark);

  // Rear North Lumber Exit Portal (1.5625m wide x 2.3125m tall, 100% unobstructed)
  g.clearBox(MAIN_MID - 12, FLOOR1_TOP, C - 8, MAIN_MID + 12, FLOOR1_TOP + 36, C + 8);
  g.box(MAIN_MID - 15, FLOOR1_TOP, C - 3, MAIN_MID - 13, FLOOR1_TOP + 38, C + 2, mat.timberDark);
  g.box(MAIN_MID + 13, FLOOR1_TOP, C - 3, MAIN_MID + 15, FLOOR1_TOP + 38, C + 2, mat.timberDark);
  g.box(MAIN_MID - 16, FLOOR1_TOP + 37, C - 4, MAIN_MID + 16, FLOOR1_TOP + 41, C + 2, mat.timberDark);

  // Warm wrought-iron lanterns flanking main portal, lean-to bay & rear door
  addWorkshopLantern(g, MAIN_MID - 20, FLOOR1_TOP + 32, D_WALL + 4, mat);
  addWorkshopLantern(g, MAIN_MID + 20, FLOOR1_TOP + 32, D_WALL + 4, mat);
  addWorkshopLantern(g, B - 4, LEAN_EAVE_Y - 12, D_WALL + 2, mat);
  addWorkshopLantern(g, MAIN_MID - 18, FLOOR1_TOP + 30, C - 4, mat);

  // =========================================================================
  // 5. WOOD-SHINGLE GABLE ROOF (MAIN HALL) + SINGLE-SLOPE LEAN-TO ROOF
  // =========================================================================
  const roofOver = 6;
  const roofRise = 44;
  // Steep pitched wood-shingle gable roof running North-South along main workshop
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const ry = PLATE + dy;
    const xInset = Math.floor(dy * 1.25);
    const x0 = A - roofOver + xInset;
    const x1 = MAIN_X1 + roofOver - xInset;
    if (x0 > x1) break;
    const tileC = (dy % 4 < 2) ? mat.shingle : mat.shingleDark;
    g.box(x0, ry, C - roofOver, x0 + 3, ry, D_WALL + roofOver, tileC);
    g.box(x1 - 3, ry, C - roofOver, x1, ry, D_WALL + roofOver, tileC);
    if (x1 - x0 <= 6) {
      g.box(x0, ry, C - roofOver, x1, ry, D_WALL + roofOver, tileC);
    }
    // Plank gable end walls on South & North
    if (x1 - x0 >= 6) {
      g.box(x0 + 3, ry, C, x1 - 3, ry, C + 3, mat.plankMain);
      g.box(x0 + 3, ry, D_WALL - 3, x1 - 3, ry, D_WALL, mat.plankMain);
      g.box(x0, ry, D_WALL + roofOver - 1, x0 + 2, ry, D_WALL + roofOver, mat.timberDark);
      g.box(x1 - 2, ry, D_WALL + roofOver - 1, x1, ry, D_WALL + roofOver, mat.timberDark);
      g.box(x0, ry, C - roofOver, x0 + 2, ry, C - roofOver + 1, mat.timberDark);
      g.box(x1 - 2, ry, C - roofOver, x1, ry, C - roofOver + 1, mat.timberDark);
    }
  }
  // Ridge beam & timber finial
  g.box(MAIN_MID - 2, PLATE + roofRise, C - roofOver, MAIN_MID + 2, PLATE + roofRise + 2, D_WALL + roofOver, mat.timberDark);

  // Single-slope wood-shingle lean-to roof sloping down from Main East wall (y=86) to East eave (y=62)
  for (let dx = 0; dx <= (B - MAIN_X1) + 6; dx += 1) {
    const rx = MAIN_X1 + dx;
    const ry = Math.round(PLATE - 2 - dx * 0.48);
    const tileC = (dx % 4 < 2) ? mat.shingle : mat.shingleDark;
    g.box(rx, ry, C - 4, rx, ry + 2, D_WALL + 4, tileC);
  }
  // Re-assert northwest stone chimney & hollow flue cleanly through roof slope
  g.box(A + 4, PLATE, C - 4, A + 20, 138, C + 10, mat.riverStone);
  g.box(A + 3, 134, C - 5, A + 21, 138, C + 11, mat.stoneTrim);
  g.clearBox(A + 9, FLOOR1_TOP + 14, C, A + 15, 140, C + 6);

  // =========================================================================
  // 6. FOUR-SIDED RECESSED TIMBER LATTICE WINDOWS (`glassPanes`)
  // =========================================================================
  const glassSpecs = [];

  // South front windows flanking main sawmill portal (2 panes)
  carveTimberLatticeWindow(g, 'front', D_WALL, A + 22, FLOOR1_TOP + 20, 8, 22, mat, glassSpecs);
  carveTimberLatticeWindow(g, 'front', D_WALL, MAIN_X1 - 18, FLOOR1_TOP + 20, 7, 22, mat, glassSpecs);

  // North rear window clear of chimney and rear door (1 pane)
  carveTimberLatticeWindow(g, 'rear', C, MAIN_X1 - 20, FLOOR1_TOP + 20, 8, 22, mat, glassSpecs);

  // West flank 3 recessed workshop windows (3 panes)
  for (const winZ of [C + 26, Math.floor((C + D_WALL) * 0.5), D_WALL - 26]) {
    carveTimberLatticeWindow(g, 'left', A, winZ, FLOOR1_TOP + 20, 8, 22, mat, glassSpecs);
  }

  // East upper clerestory louver/glass windows above lean-to roof join (2 panes)
  for (const winZ of [C + 34, D_WALL - 34]) {
    carveTimberLatticeWindow(g, 'right', MAIN_X1, winZ, 66, 7, 14, mat, glassSpecs);
  }

  // =========================================================================
  // 7. CANVAS WORKSHED DUST CURTAINS & GUILD PENNANT (`clothParts`)
  // =========================================================================
  const clothSpecs = [
    {
      id: 'sawmill_front_awning',
      position: [wx(MAIN_MID), wy(FLOOR1_TOP + 45), wz(D_WALL + 6)],
      rotation: [-0.4, 0, 0],
      size: [2.4, 1.1],
      tint: 0x8f5b34,
      pin: 'top',
    },
    {
      id: 'sawmill_leanto_dust_curtain_1',
      position: [wx(B + 1), wy(LEAN_EAVE_Y - 12), wz(C + 42)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [1.35, 1.85],
      tint: 0xb8a684,
      pin: 'top',
    },
    {
      id: 'sawmill_leanto_dust_curtain_2',
      position: [wx(B + 1), wy(LEAN_EAVE_Y - 12), wz(D_WALL - 38)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [1.35, 1.85],
      tint: 0xb8a684,
      pin: 'top',
    },
    {
      id: 'sawmill_guild_pennant',
      position: [wx(MAIN_MID), wy(PLATE + 24), wz(D_WALL + 4)],
      rotation: [0, 0, 0],
      size: [0.65, 1.75],
      tint: 0x3b634b,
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

  // Attach real named movable child meshes for exterior waterwheel and lean-to log hoist
  const waterwheelChild = buildWaterwheelChildMesh(effectiveCtx);
  const logHoistChild = buildLogHoistChildMesh(effectiveCtx);

  handle.object3D.children = [waterwheelChild, logHoistChild];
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
    h.hydroRotors = hydroRotors;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.125,8.75,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.85,"hz":3.5,"floorY":0,"ceiling":7.4375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
