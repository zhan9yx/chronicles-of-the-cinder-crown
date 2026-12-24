/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_deepwell_plaza.js
 * Phase 2 Part B R18 Rework — Deepwell Collar Plaza (`c9_fpt_deepwell_collar_plaza`).
 *
 * Key rework guarantees:
 *   - Four cardinal unobstructed monumental arched portals (South, North, West, East — each clear
 *     width 2.5781m >= 1.8m, clear height 3.2813m >= 2.6m) carved cleanly via `g.clearBox(...)`,
 *     with ZERO glass panes or collision blockers in any passage.
 *   - Pure empty walkable 2-story fortified granite deepwell collar plaza & perimeter watch gallery
 *     grounded flush on Y = 0 (`bufMinY = 0`, `groundOffsetY = 0`), featuring heavy octagonal granite
 *     wellhead curb, symmetric four-way arched colonnade, four stepped corner obelisk pylons with
 *     forged-iron braziers, towering forged-iron & timber headframe winch gantry spanning the shaft,
 *     four-sided stone relief & recessed iron-mullioned watch-pavilion windows, expedition banners,
 *     ZERO `waterFeatures`, and zero baked crates, minecarts, or clutter.
 *   - Two real named movable child meshes (`deepwell_collar_hoist_drum` overhead forged-iron hoist
 *     cable drum and `deepwell_collar_signal_bell` wellhead descent warning bell & signal arm)
 *     attached to `handle.object3D`, resolvable via `getObjectByName(node)`, and bound in
 *     `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_deepwell_collar_plaza';

const VS = 0.0625; // Upgraded to 0.0625m (1/16m) in Wave-21A
const W = 208;
const H = 192;
const D = 200;
const CX = W * 0.5; // 104
const CZ = D * 0.5; // 100

const A = 16;
const B = 192;
const C = 16;
const D_WALL = 184;
const MID_X = Math.floor((A + B) / 2); // 104
const MID_Z = Math.floor((C + D_WALL) / 2); // 100

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.15625m
const FLOOR2 = 52; // 4.0625m (story 1 clear height 48 cells = 3.75m)
const PLATE = 98; // 7.6563m (story 2 clear height 44 cells = 3.4375m)

const SHAFT_R = 26;
const COLLAR_R = 34;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '深井环廊广场',
  nameEn: 'Monumental Deepwell Collar Plaza',
  shortName: 'deepwell_collar_plaza',
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(8), y: 0, z: wz(8) }),
    max: Object.freeze({ x: wx(200), y: wy(184), z: wz(192) }),
  }),
  lore: '大自由港百层深井入口的厚重花岗岩环廊广场，四向高阔凯旋拱门贯通八角深井石坛，四角矗立阶梯开拓纪念方尖柱与铁炬，上方架设高耸锻铁井架吊臂，悬吊升降绞盘卷筒并设井口铁制警钟信号臂。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'freeport',
    'deepwell',
    'plaza',
    'winch',
    'empty_shell',
    'inlined_canonical',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.75m
const STORY2_H = round4((PLATE - 2 - FLOOR2) * VS); // 3.4375m
const ROOM_CX = wx(MID_X);
const ROOM_CZ = wz(MID_Z);
const ROOM_HX = round4(((B - A - 12) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 12) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID_X),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(33 * VS), // 2.5781m >= 1.8m
    heightM: round4(42 * VS), // 3.2813m >= 2.6m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层四向环井拱廊广场',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层井口监望环廊与值守亭',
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

// Kinetic anchor coordinates (grid voxels)
const DRUM_X = MID_X; // 104
const DRUM_Y = 138;
const DRUM_Z = MID_Z; // 100

const BELL_X = MID_X + 26; // 130
const BELL_Y = 34;
const BELL_Z = MID_Z + 26; // 126

const SOUTH_APP_Z = wz(D_WALL + 14);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_deepwell_south_portal',
    actionId: 'enter_deepwell_collar_plaza',
    role: 'door',
    contact: [wx(MID_X), wy(FLOOR1_TOP), wz(D_WALL + 2)],
    approach: [wx(MID_X), 0, SOUTH_APP_Z],
    exit: [wx(MID_X), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_deepwell_hoist_control',
    actionId: 'operate_deepwell_hoist_drum',
    role: 'control',
    contact: [wx(MID_X - COLLAR_R - 6), wy(FLOOR1_TOP), wz(MID_Z)],
    approach: [wx(MID_X - COLLAR_R - 14), wy(FLOOR1_TOP), wz(MID_Z)],
    exit: [wx(MID_X - COLLAR_R - 14), wy(FLOOR1_TOP), wz(MID_Z)],
    yawRad: Math.PI * 0.5,
  }),
  makeSocket({
    id: 'socket_deepwell_signal_bell',
    actionId: 'ring_deepwell_signal_bell',
    role: 'control',
    contact: [wx(BELL_X + 4), wy(FLOOR1_TOP), wz(BELL_Z + 4)],
    approach: [wx(BELL_X + 10), wy(FLOOR1_TOP), wz(BELL_Z + 10)],
    exit: [wx(BELL_X + 10), wy(FLOOR1_TOP), wz(BELL_Z + 10)],
    yawRad: -Math.PI * 0.75,
  }),
  makeSocket({
    id: 'socket_deepwell_monument_tablet',
    actionId: 'read_deepwell_expedition_record',
    role: 'text',
    contact: [wx(MID_X + 24), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(MID_X + 24), 0, SOUTH_APP_Z],
    exit: [wx(MID_X + 24), 0, SOUTH_APP_Z],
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
      id: 'port_deepwell_main_door',
      kind: 'door',
      socket: 'socket_deepwell_south_portal',
      at: Object.freeze([wx(MID_X), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_deepwell_hoist_drum',
      kind: 'control',
      socket: 'socket_deepwell_hoist_control',
      node: 'deepwell_collar_hoist_drum',
      at: Object.freeze([wx(DRUM_X), wy(DRUM_Y), wz(DRUM_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_deepwell_signal_bell',
      kind: 'control',
      socket: 'socket_deepwell_signal_bell',
      node: 'deepwell_collar_signal_bell',
      at: Object.freeze([wx(BELL_X), wy(BELL_Y), wz(BELL_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_deepwell_record_text',
      kind: 'text',
      socket: 'socket_deepwell_monument_tablet',
      at: Object.freeze([wx(MID_X + 24), wy(FLOOR1_TOP + 16), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'deepwell_collar_hoist_drum',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(DRUM_X), wy(DRUM_Y), wz(DRUM_Z)]),
    speed: 0.7,
  }),
  Object.freeze({
    node: 'deepwell_collar_signal_bell',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(BELL_X), wy(BELL_Y), wz(BELL_Z)]),
    amplitude: 0.45,
    speed: 1.5,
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

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, Math.floor((ax + az) * 0.70710678));
}

function addIronBrazier(g, x, y, z, mat) {
  g.box(x - 3, y, z - 3, x + 3, y + 2, z + 3, mat.iron, 'forged_metal');
  g.box(x - 2, y + 3, z - 2, x + 2, y + 6, z + 2, mat.lampGlow, 'emissive_lamp');
  for (const [dx, dz] of [
    [-3, -3],
    [3, -3],
    [-3, 3],
    [3, 3],
  ]) {
    g.box(x + dx, y + 2, z + dz, x + dx, y + 7, z + dz, mat.iron, 'forged_metal');
  }
  g.box(x - 3, y + 7, z - 3, x + 3, y + 8, z + 3, mat.bronze, 'forged_metal');
}

function carveCardinalTriumphalArch(g, face, wallCoord, centerAlong, floorY, halfW, rectH, archR, mat) {
  const springY = floorY + rectH - 3;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 10, wallCoord + out * 10);
    const zMax = Math.max(wallCoord - out * 10, wallCoord + out * 10);

    // Monumental granite jamb piers outside the clear opening
    g.box(centerAlong - halfW - 5, floorY, wallCoord - 4, centerAlong - halfW - 1, floorY + rectH + 4, wallCoord + out * 5, mat.graniteTrim);
    g.box(centerAlong + halfW + 1, floorY, wallCoord - 4, centerAlong + halfW + 5, floorY + rectH + 4, wallCoord + out * 5, mat.graniteTrim);

    // Semicircular voussoir arch ring
    for (let dx = -(archR + 4); dx <= archR + 4; dx += 1) {
      for (let dy = 0; dy <= archR + 4; dy += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist >= archR && dist <= archR + 4) {
          const isKey = Math.abs(dx) <= 2 && dy >= archR - 1;
          const c = isKey ? mat.bronze : ((dx + dy) % 3 === 0 ? mat.graniteDark : mat.graniteTrim);
          const surf = isKey ? 'forged_metal' : undefined;
          g.box(centerAlong + dx, springY + dy, wallCoord - 3, centerAlong + dx, springY + dy, wallCoord + out * 5, c, surf);
        }
      }
    }

    // CRITICAL: Cleanly carve full clear archway (2.5781m wide x 3.2813m tall) via g.clearBox
    g.clearBox(centerAlong - halfW, floorY, zMin, centerAlong + halfW, floorY + rectH, zMax);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
      if (dyMax > 0) {
        g.clearBox(centerAlong + dx, springY, zMin, centerAlong + dx, springY + dyMax, zMax);
      }
    }
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 10, wallCoord + out * 10);
    const xMax = Math.max(wallCoord - out * 10, wallCoord + out * 10);

    g.box(wallCoord - 4, floorY, centerAlong - halfW - 5, wallCoord + out * 5, floorY + rectH + 4, centerAlong - halfW - 1, mat.graniteTrim);
    g.box(wallCoord - 4, floorY, centerAlong + halfW + 1, wallCoord + out * 5, floorY + rectH + 4, centerAlong + halfW + 5, mat.graniteTrim);

    for (let dz = -(archR + 4); dz <= archR + 4; dz += 1) {
      for (let dy = 0; dy <= archR + 4; dy += 1) {
        const dist = Math.hypot(dz, dy);
        if (dist >= archR && dist <= archR + 4) {
          const isKey = Math.abs(dz) <= 2 && dy >= archR - 1;
          const c = isKey ? mat.bronze : ((dz + dy) % 3 === 0 ? mat.graniteDark : mat.graniteTrim);
          const surf = isKey ? 'forged_metal' : undefined;
          g.box(wallCoord - 3, springY + dy, centerAlong + dz, wallCoord + out * 5, springY + dy, centerAlong + dz, c, surf);
        }
      }
    }

    g.clearBox(xMin, floorY, centerAlong - halfW, xMax, floorY + rectH, centerAlong + halfW);
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dz * dz)));
      if (dyMax > 0) {
        g.clearBox(xMin, springY, centerAlong + dz, xMax, springY + dyMax, centerAlong + dz);
      }
    }
  }
}

function carveWatchGalleryWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 6, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 6, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);
    g.box(centerAlong - halfW - 2, y0 - 1, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 2, mat.graniteTrim);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 2, mat.graniteTrim);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron, 'forged_metal');
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.iron, 'forged_metal');

    glassSpecs.push({
      position: [wx(centerAlong), wy(y0 + height * 0.5), wz(wallCoord - out * 2)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xa8c8d8,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 6, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 6, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);
    g.box(wallCoord - out, y0 - 1, centerAlong - halfW - 2, wallCoord + out * 2, y0, centerAlong + halfW + 2, mat.graniteTrim);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 2, centerAlong + halfW + 2, mat.graniteTrim);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron, 'forged_metal');
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.iron, 'forged_metal');

    glassSpecs.push({
      position: [wx(wallCoord - out * 2), wy(y0 + height * 0.5), wz(centerAlong)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xa8c8d8,
    });
  }
}

function buildHoistDrumChildMesh(ctx) {
  // Overhead deepwell forged-iron & brass-flanged hoist cable winding drum
  const dg = grid(20, 20, 26, VS);
  const iron = shadeColorHex(0x282d34, 1.0);
  const bronze = shadeColorHex(0xb88b3e, 1.0);
  const cable = shadeColorHex(0x5d574f, 1.0);

  const cx = 10;
  const cy = 10;
  // Steel central drive shaft running along Z
  dg.box(cx - 2, cy - 2, 0, cx + 2, cy + 2, 25, iron, 'forged_metal');

  // Heavy spoked brake flanges at z=3..4 and z=21..22
  for (let dx = -9; dx <= 9; dx += 1) {
    for (let dy = -9; dy <= 9; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= 6 && r <= 9) {
        dg.box(cx + dx, cy + dy, 3, cx + dx, cy + dy, 4, bronze, 'forged_metal');
        dg.box(cx + dx, cy + dy, 21, cx + dx, cy + dy, 22, bronze, 'forged_metal');
      } else if (r <= 6) {
        dg.box(cx + dx, cy + dy, 5, cx + dx, cy + dy, 20, cable);
      }
    }
  }
  // Radial gear teeth / spokes on flanges
  dg.box(cx - 9, cy - 1, 3, cx + 9, cy + 1, 4, iron, 'forged_metal');
  dg.box(cx - 1, cy - 9, 3, cx + 1, cy + 9, 4, iron, 'forged_metal');
  dg.box(cx - 9, cy - 1, 21, cx + 9, cy + 1, 22, iron, 'forged_metal');
  dg.box(cx - 1, cy - 9, 21, cx + 1, cy + 9, 22, iron, 'forged_metal');

  const childHandle = finish(`${entryId}__hoist_drum`, dg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'deepwell_collar_hoist_drum';
  node.position = {
    x: wx(DRUM_X),
    y: wy(DRUM_Y),
    z: wz(DRUM_Z),
  };
  return node;
}

function buildSignalBellChildMesh(ctx) {
  // Wellhead cast-iron & bronze expedition descent warning bell with semaphore signal arm
  const bg = grid(18, 16, 14, VS);
  const iron = shadeColorHex(0x282d34, 1.0);
  const bronze = shadeColorHex(0xb88b3e, 1.0);
  const crimson = shadeColorHex(0x9e322a, 1.0);

  // Horizontal forged yoke & protruding painted semaphore signal arm
  bg.box(2, 12, 5, 16, 14, 8, iron, 'forged_metal');
  bg.box(12, 11, 6, 17, 15, 7, crimson); // red descent signal blade
  // Cast-bronze bell body & clapper
  bg.box(5, 8, 5, 8, 12, 8, bronze, 'forged_metal');
  bg.box(4, 3, 4, 9, 8, 9, bronze, 'forged_metal');
  bg.clearBox(5, 3, 5, 8, 7, 8);
  bg.box(6, 1, 6, 7, 7, 7, iron, 'forged_metal');

  const childHandle = finish(`${entryId}__signal_bell`, bg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'deepwell_collar_signal_bell';
  node.position = {
    x: wx(BELL_X),
    y: wy(BELL_Y - 12),
    z: wz(BELL_Z),
  };
  return node;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const buildId = typeof id === 'string' && id.length > 0 ? id : entryId;
  const baseCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const effectiveCtx = { ...baseCtx, lodLevel: baseCtx.lodLevel ?? baseCtx.lod ?? 0 };

  const g = grid(W, H, D, VS);

  const mat = {
    basaltDark: shadeColorHex(0x3f454c, 1.0),
    basaltMid: shadeColorHex(0x555c64, 1.0),
    granite: shadeColorHex(0x7e8388, 1.0),
    graniteDark: shadeColorHex(0x63686d, 1.0),
    graniteTrim: shadeColorHex(0xa8adb0, 1.0),
    slateRoof: shadeColorHex(0x3a4957, 1.0),
    oakDark: shadeColorHex(0x4a321e, 1.0),
    iron: shadeColorHex(0x282d34, 1.0),
    bronze: shadeColorHex(0xb88b3e, 1.0),
    floorStone: shadeColorHex(0x8c9094, 1.0),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. MONUMENTAL GRANITE PLAZA PLINTH & OCTAGONAL DEEPWELL COLLAR (Y=0)
  // =========================================================================
  // Stepped square plaza plinth grounded flush on Y = 0
  g.box(A - 6, 0, C - 6, B + 6, FLOOR1_TOP, D_WALL + 6, mat.basaltMid);
  g.box(A - 8, 0, C - 8, B + 8, 1, D_WALL + 8, mat.basaltDark);
  g.box(A - 4, FLOOR1_TOP, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, mat.floorStone);

  // Octagonal Granite Deepwell Collar Curb surrounding the central recessed descent pit
  for (let dz = -COLLAR_R; dz <= COLLAR_R; dz += 1) {
    for (let dx = -COLLAR_R; dx <= COLLAR_R; dx += 1) {
      const od = octDist(dx, dz);
      if (od <= COLLAR_R && od >= SHAFT_R) {
        // Thick granite collar masonry curb (y=FLOOR1_TOP+1..13) with molded coping cap
        g.box(MID_X + dx, FLOOR1_TOP + 1, MID_Z + dz, MID_X + dx, 12, MID_Z + dz, mat.granite);
        g.box(MID_X + dx, 13, MID_Z + dz, MID_X + dx, 14, MID_Z + dz, mat.graniteTrim);
      } else if (od < SHAFT_R) {
        // Dark basalt recessed descent well floor at y=0 (solid grounded pit floor, zero waterFeatures)
        g.clearBox(MID_X + dx, 1, MID_Z + dz, MID_X + dx, 16, MID_Z + dz);
        g.box(MID_X + dx, 0, MID_Z + dz, MID_X + dx, 0, MID_Z + dz, mat.basaltDark);
      }
    }
  }
  // Forged-iron safety rail stanchions & bronze bollard caps around octagonal wellhead collar
  for (const [dx, dz] of [
    [-20, -24],
    [20, -24],
    [-20, 24],
    [20, 24],
    [-28, -10],
    [-28, 10],
    [28, -10],
    [28, 10],
  ]) {
    g.box(MID_X + dx - 1, 14, MID_Z + dz - 1, MID_X + dx + 1, 22, MID_Z + dz + 1, mat.iron, 'forged_metal');
    g.box(MID_X + dx - 1, 22, MID_Z + dz - 1, MID_X + dx + 1, 23, MID_Z + dz + 1, mat.bronze, 'forged_metal');
  }

  // Fixed forged-iron signal gantry post at SE wellhead collar (holds movable `deepwell_collar_signal_bell`)
  g.box(BELL_X - 2, FLOOR1_TOP + 1, BELL_Z - 2, BELL_X + 2, BELL_Y + 4, BELL_Z + 2, mat.iron, 'forged_metal');
  g.box(BELL_X - 8, BELL_Y + 2, BELL_Z - 1, BELL_X + 2, BELL_Y + 4, BELL_Z + 1, mat.iron, 'forged_metal');

  // =========================================================================
  // 2. FOUR-WAY SYMMETRIC GRANITE COLONNADE RING & 2F PERIMETER WATCH GALLERY
  // =========================================================================
  const wallThick = 24; // Thick perimeter arcade ring enclosing the open central courtyard
  // Outer 2-story granite ring structure (y=3..PLATE)
  g.box(A, FLOOR1_TOP + 1, C, B, PLATE, D_WALL, mat.granite);
  // Carve open central sky-lit plaza court cleanly from y=FLOOR1_TOP+1..PLATE+4
  g.clearBox(A + wallThick, FLOOR1_TOP + 1, C + wallThick, B - wallThick, PLATE + 4, D_WALL - wallThick);

  // Hollow 1F & 2F perimeter colonnade galleries cleanly inside the 4 wings (pure empty walkable shells)
  // North & South wings
  for (const [z0, z1] of [
    [C + 5, C + wallThick - 5],
    [D_WALL - wallThick + 5, D_WALL - 5],
  ]) {
    g.clearBox(A + 5, FLOOR1_TOP + 1, z0, B - 5, FLOOR2 - 3, z1);
    g.clearBox(A + 5, FLOOR2 + 1, z0, B - 5, PLATE - 2, z1);
    g.box(A + 5, FLOOR2 - 2, z0, B - 5, FLOOR2, z1, mat.floorStone);
  }
  // West & East wings
  for (const [x0, x1] of [
    [A + 5, A + wallThick - 5],
    [B - wallThick + 5, B - 5],
  ]) {
    g.clearBox(x0, FLOOR1_TOP + 1, C + 5, x1, FLOOR2 - 3, D_WALL - 5);
    g.clearBox(x0, FLOOR2 + 1, C + 5, x1, PLATE - 2, D_WALL - 5);
    g.box(x0, FLOOR2 - 2, C + 5, x1, FLOOR2, D_WALL - 5, mat.floorStone);
  }

  // Open interior colonnade arches facing the central deepwell plaza on 1F & 2F (4 sides)
  for (const [cx, cz, isNS] of [
    [MID_X, C + wallThick - 2, true],
    [MID_X, D_WALL - wallThick + 2, true],
    [A + wallThick - 2, MID_Z, false],
    [B - wallThick + 2, MID_Z, false],
  ]) {
    for (const off of [-34, 0, 34]) {
      if (isNS) {
        g.clearBox(cx + off - 12, FLOOR1_TOP + 1, cz - 5, cx + off + 12, FLOOR2 - 8, cz + 5);
        g.clearBox(cx + off - 10, FLOOR2 + 12, cz - 5, cx + off + 10, PLATE - 8, cz + 5);
      } else {
        g.clearBox(cx - 5, FLOOR1_TOP + 1, cz + off - 12, cx + 5, FLOOR2 - 8, cz + off + 12);
        g.clearBox(cx - 5, FLOOR2 + 12, cz + off - 10, cx + 5, PLATE - 8, cz + off + 10);
      }
    }
  }

  // Exterior granite belt courses, molded cornices & roof battlement parapets
  for (const by of [FLOOR2, PLATE]) {
    g.box(A - 2, by - 2, C - 2, B + 2, by + 1, D_WALL + 2, mat.graniteTrim);
    g.clearBox(A + wallThick - 2, by - 3, C + wallThick - 2, B - wallThick + 2, by + 2, D_WALL - wallThick + 2);
  }
  // Roof perimeter granite parapet & merlons
  g.box(A - 1, PLATE + 1, C - 1, B + 1, PLATE + 9, D_WALL + 1, mat.graniteTrim);
  g.clearBox(A + 4, PLATE + 2, C + 4, B - 4, PLATE + 10, D_WALL - 4);
  g.box(A + wallThick - 3, PLATE + 1, C + wallThick - 3, B - wallThick + 3, PLATE + 7, D_WALL - wallThick + 3, mat.graniteTrim);
  g.clearBox(A + wallThick, PLATE + 1, C + wallThick, B - wallThick, PLATE + 10, D_WALL - wallThick);

  // =========================================================================
  // 3. FOUR CARDINAL UNOBSTRUCTED TRIUMPHAL ARCH PORTALS (2.578m x 3.281m)
  // =========================================================================
  carveCardinalTriumphalArch(g, 'front', D_WALL, MID_X, FLOOR1_TOP, 16, 42, 16, mat);
  carveCardinalTriumphalArch(g, 'rear', C, MID_X, FLOOR1_TOP, 16, 42, 16, mat);
  carveCardinalTriumphalArch(g, 'left', A, MID_Z, FLOOR1_TOP, 16, 42, 16, mat);
  carveCardinalTriumphalArch(g, 'right', B, MID_Z, FLOOR1_TOP, 16, 42, 16, mat);

  // Commemorative expedition bronze record tablet beside south triumphal arch
  g.box(MID_X + 21, FLOOR1_TOP + 10, D_WALL, MID_X + 29, FLOOR1_TOP + 24, D_WALL + 3, mat.graniteTrim);
  g.box(MID_X + 22, FLOOR1_TOP + 11, D_WALL + 3, MID_X + 28, FLOOR1_TOP + 23, D_WALL + 4, mat.bronze, 'forged_metal');

  // =========================================================================
  // 4. FOUR STEPPED CORNER COMMEMORATIVE OBELISK PYLONS WITH IRON BRAZIERS
  // =========================================================================
  const obeliskCorners = [
    [A + 6, C + 6],
    [B - 6, C + 6],
    [A + 6, D_WALL - 6],
    [B - 6, D_WALL - 6],
  ];
  for (const [ox, oz] of obeliskCorners) {
    g.box(ox - 10, 0, oz - 10, ox + 10, PLATE + 12, oz + 10, mat.graniteDark);
    g.box(ox - 11, PLATE + 10, oz - 11, ox + 11, PLATE + 13, oz + 11, mat.graniteTrim);
    // Tapered stepped obelisk shaft rising to y=132
    g.box(ox - 8, PLATE + 14, oz - 8, ox + 8, PLATE + 24, oz + 8, mat.granite);
    g.box(ox - 6, PLATE + 25, oz - 6, ox + 6, PLATE + 34, oz + 6, mat.graniteTrim);
    addIronBrazier(g, ox, PLATE + 35, oz, mat);
  }

  // =========================================================================
  // 5. TOWERING FORGED-IRON & TIMBER DEEPWELL HEADFRAME WINCH GANTRY ARCH
  // =========================================================================
  // Four battered forged-iron & heavy-oak headframe truss legs anchored solidly onto the West & East
  // inner colonnade piers (x=31..39 and 169..177, dz=+-16 between arches) and reaching into the crown truss
  const legZOffsets = [-16, 16];
  const legSteps = 35;
  for (const dz of legZOffsets) {
    const zBase = MID_Z + dz;
    // Heavy bolted forged-iron anchor shoes seated directly on the granite roof deck and inner parapet
    g.box(A + wallThick - 9, PLATE - 1, zBase - 4, A + wallThick - 1, PLATE + 8, zBase + 4, mat.iron, 'forged_metal');
    g.box(B - wallThick + 1, PLATE - 1, zBase - 4, B - wallThick + 9, PLATE + 8, zBase + 4, mat.iron, 'forged_metal');
    for (let step = 0; step <= legSteps; step += 1) {
      const y = PLATE + 4 + step * 2;
      const t = step / legSteps;
      const cxW = Math.round(36 + t * 46); // 36 (anchored in shoe 31..39) -> 82 (seated in crown truss 78..130)
      const cxE = Math.round(172 - t * 46); // 172 (anchored in shoe 169..177) -> 126 (seated in crown truss 78..130)
      g.box(cxW - 2, y, zBase - 2, cxW + 2, y + 2, zBase + 2, mat.iron, 'forged_metal');
      g.box(cxE - 2, y, zBase - 2, cxE + 2, y + 2, zBase + 2, mat.iron, 'forged_metal');
    }
  }
  // Horizontal overhead gantry bridge truss embedded cleanly through the West & East sloping legs
  g.box(MID_X - 46, 134, MID_Z - 18, MID_X + 46, 142, MID_Z - 13, mat.iron, 'forged_metal');
  g.box(MID_X - 46, 134, MID_Z + 13, MID_X + 46, 142, MID_Z + 18, mat.iron, 'forged_metal');
  // Transverse side tie beams locking front and rear legs together at bridge girder height
  g.box(56, 134, MID_Z - 18, 62, 142, MID_Z + 18, mat.iron, 'forged_metal');
  g.box(146, 134, MID_Z - 18, 152, 142, MID_Z + 18, mat.iron, 'forged_metal');
  // Upper crown pulley truss & forged-iron rain canopy at y=170..180 wrapping both leg tops
  g.box(MID_X - 26, 170, MID_Z - 18, MID_X + 26, 174, MID_Z + 18, mat.iron, 'forged_metal');
  g.box(MID_X - 28, 174, MID_Z - 20, MID_X + 28, 177, MID_Z + 20, mat.slateRoof);
  g.box(MID_X - 18, 178, MID_Z - 12, MID_X + 18, 180, MID_Z + 12, mat.bronze, 'forged_metal');
  // Vertical tension guide cables grounded on the recessed basalt pit floor (y=0) up to the crown truss
  for (const dx of [-12, 12]) {
    g.box(MID_X + dx, 1, MID_Z, MID_X + dx, 170, MID_Z, mat.iron, 'forged_metal');
  }

  // =========================================================================
  // 6. FOUR-SIDED RECESSED WATCH-GALLERY WINDOWS (`glassPanes`) & BANNERS
  // =========================================================================
  const glassSpecs = [];
  for (const winX of [A + 38, B - 38]) {
    carveWatchGalleryWindow(g, 'front', D_WALL, winX, FLOOR2 + 10, 7, 22, mat, glassSpecs);
    carveWatchGalleryWindow(g, 'rear', C, winX, FLOOR2 + 10, 7, 22, mat, glassSpecs);
  }
  for (const winZ of [C + 38, D_WALL - 38]) {
    carveWatchGalleryWindow(g, 'left', A, winZ, FLOOR2 + 10, 7, 22, mat, glassSpecs);
    carveWatchGalleryWindow(g, 'right', B, winZ, FLOOR2 + 10, 7, 22, mat, glassSpecs);
  }

  const clothSpecs = [
    {
      id: 'deepwell_banner_south_west',
      position: [wx(MID_X - 24), wy(FLOOR2 + 24), wz(D_WALL + 4)],
      rotation: [0, 0, 0],
      size: [0.72, 2.16],
      tint: 0x8f2d26,
      pin: 'top',
    },
    {
      id: 'deepwell_banner_south_east',
      position: [wx(MID_X + 24), wy(FLOOR2 + 24), wz(D_WALL + 4)],
      rotation: [0, 0, 0],
      size: [0.72, 2.16],
      tint: 0x8f2d26,
      pin: 'top',
    },
    {
      id: 'deepwell_banner_north_west',
      position: [wx(MID_X - 24), wy(FLOOR2 + 24), wz(C - 4)],
      rotation: [0, Math.PI, 0],
      size: [0.72, 2.16],
      tint: 0xb88b3e,
      pin: 'top',
    },
    {
      id: 'deepwell_banner_north_east',
      position: [wx(MID_X + 24), wy(FLOOR2 + 24), wz(C - 4)],
      rotation: [0, Math.PI, 0],
      size: [0.72, 2.16],
      tint: 0xb88b3e,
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

  const wfPlazaSouth = wallFrame(g, 'front', D_WALL);
  const reliefGranite = paint('ashlar', 0x7e8388);
  const reliefTrim = paint('ashlar', 0x63686d);
  steppedPier(wfPlazaSouth, { center: A + 8, base: 2, spring: 44, half: 2, stone: reliefGranite, trim: reliefTrim });
  steppedPier(wfPlazaSouth, { center: B - 8, base: 2, spring: 44, half: 2, stone: reliefGranite, trim: reliefTrim });

  // Exterior architectural relief: stepped granite pilasters flanking bays & portals,
  // water-table plinth course & mid-wall stringcourse stopping cleanly at doorway jambs,
  // plus upper cornice corbel dentils below the parapet on all 4 facades.
  const reliefCap = mat.graniteTrim;
  const reliefMid = mat.graniteDark;
  const portalHalfClear = 21; // matches arch jamb outer face (halfW 16 + jamb 5)

  // Pilasters on North/South facades (x offsets clear of portals and windows)
  for (const px of [A + 22, A + 56, B - 56, B - 22]) {
    g.box(px - 2, FLOOR1_TOP + 1, D_WALL + 1, px + 2, PLATE - 2, D_WALL + 2, reliefCap);
    g.box(px - 3, FLOOR1_TOP + 1, D_WALL + 1, px + 3, FLOOR1_TOP + 12, D_WALL + 3, reliefMid);
    g.box(px - 3, FLOOR2 - 3, D_WALL + 1, px + 3, FLOOR2 + 1, D_WALL + 3, reliefCap);
    g.box(px - 3, PLATE - 5, D_WALL + 1, px + 3, PLATE - 1, D_WALL + 3, reliefCap);

    g.box(px - 2, FLOOR1_TOP + 1, C - 2, px + 2, PLATE - 2, C - 1, reliefCap);
    g.box(px - 3, FLOOR1_TOP + 1, C - 3, px + 3, FLOOR1_TOP + 12, C - 1, reliefMid);
    g.box(px - 3, FLOOR2 - 3, C - 3, px + 3, FLOOR2 + 1, C - 1, reliefCap);
    g.box(px - 3, PLATE - 5, C - 3, px + 3, PLATE - 1, C - 1, reliefCap);
  }
  // Pilasters on West/East facades (z offsets clear of portals and windows)
  for (const pz of [C + 22, C + 56, D_WALL - 56, D_WALL - 22]) {
    g.box(A - 2, FLOOR1_TOP + 1, pz - 2, A - 1, PLATE - 2, pz + 2, reliefCap);
    g.box(A - 3, FLOOR1_TOP + 1, pz - 3, A - 1, FLOOR1_TOP + 12, pz + 3, reliefMid);
    g.box(A - 3, FLOOR2 - 3, pz - 3, A - 1, FLOOR2 + 1, pz + 3, reliefCap);
    g.box(A - 3, PLATE - 5, pz - 3, A - 1, PLATE - 1, pz + 3, reliefCap);

    g.box(B + 1, FLOOR1_TOP + 1, pz - 2, B + 2, PLATE - 2, pz + 2, reliefCap);
    g.box(B + 1, FLOOR1_TOP + 1, pz - 3, B + 3, FLOOR1_TOP + 12, pz + 3, reliefMid);
    g.box(B + 1, FLOOR2 - 3, pz - 3, B + 3, FLOOR2 + 1, pz + 3, reliefCap);
    g.box(B + 1, PLATE - 5, pz - 3, B + 3, PLATE - 1, pz + 3, reliefCap);
  }

  // Water-table base plinth molding stopping strictly at doorway jambs (zero doorway bar!)
  for (const [x0, x1] of [[A + 16, MID_X - portalHalfClear - 1], [MID_X + portalHalfClear + 1, B - 16]]) {
    g.box(x0, FLOOR1_TOP + 1, D_WALL + 1, x1, FLOOR1_TOP + 9, D_WALL + 2, reliefMid);
    g.box(x0, FLOOR1_TOP + 9, D_WALL + 1, x1, FLOOR1_TOP + 11, D_WALL + 2, reliefCap);
    g.box(x0, FLOOR1_TOP + 1, C - 2, x1, FLOOR1_TOP + 9, C - 1, reliefMid);
    g.box(x0, FLOOR1_TOP + 9, C - 2, x1, FLOOR1_TOP + 11, C - 1, reliefCap);
  }
  for (const [z0, z1] of [[C + 16, MID_Z - portalHalfClear - 1], [MID_Z + portalHalfClear + 1, D_WALL - 16]]) {
    g.box(A - 2, FLOOR1_TOP + 1, z0, A - 1, FLOOR1_TOP + 9, z1, reliefMid);
    g.box(A - 2, FLOOR1_TOP + 9, z0, A - 1, FLOOR1_TOP + 11, z1, reliefCap);
    g.box(B + 1, FLOOR1_TOP + 1, z0, B + 2, FLOOR1_TOP + 9, z1, reliefMid);
    g.box(B + 1, FLOOR1_TOP + 9, z0, B + 2, FLOOR1_TOP + 11, z1, reliefCap);
  }

  // Cornice corbel dentils tucked beneath the roof belt course on all 4 facades
  for (let cx = A + 18; cx <= B - 18; cx += 12) {
    g.box(cx - 1, PLATE - 6, D_WALL + 1, cx + 1, PLATE - 3, D_WALL + 2, reliefMid);
    g.box(cx - 1, PLATE - 6, C - 2, cx + 1, PLATE - 3, C - 1, reliefMid);
  }
  for (let cz = C + 18; cz <= D_WALL - 18; cz += 12) {
    g.box(A - 2, PLATE - 6, cz - 1, A - 1, PLATE - 3, cz + 1, reliefMid);
    g.box(B + 1, PLATE - 6, cz - 1, B + 2, PLATE - 3, cz + 1, reliefMid);
  }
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

  // Attach real named movable child meshes for deepwell hoist drum and wellhead signal bell
  const hoistDrumChild = buildHoistDrumChildMesh(effectiveCtx);
  const signalBellChild = buildSignalBellChildMesh(effectiveCtx);

  handle.object3D.children = [hoistDrumChild, signalBellChild];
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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.1562,14.2188,14.5312],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.1195,0,-3.4627],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.1195,0,0],"yaw":0,"sizeM":[0.99,3.9917,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-3.1195,3.7917,0],"yaw":0,"sizeM":[0.99,3.9917,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.4627],"yaw":0,"sizeM":[3.27,3.9917,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,3.7917,-3.4627],"yaw":0,"sizeM":[3.27,3.9917,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7917,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7917,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.1195,"z":0,"hx":3.3586,"hz":6.1656,"floorY":0,"ceiling":3.6117},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.3786,"z":-2.8462,"hx":3.0995,"hz":3.3194,"floorY":0,"ceiling":3.6117},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.3786,"z":3.3394,"hx":3.0995,"hz":2.8262,"floorY":0,"ceiling":3.6117},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.1195,"z":0,"hx":3.3586,"hz":6.1656,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.3786,"z":0,"hx":3.0995,"hz":6.1656,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.1195,"z":0,"hx":3.3586,"hz":6.1656,"floorY":7.5834,"ceiling":3.6117},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":3.3786,"z":0,"hx":3.0995,"hz":6.1656,"floorY":7.5834,"ceiling":3.6117}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1043,0,-2.8462],[1.5189,0,-2.8462]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.3786,0,-0.8546],[3.3786,0,1.6437]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1043,3.7917,0],[1.5189,3.7917,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.1043,7.5834,0],[1.5189,7.5834,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.1195,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.3786,0,-2.8462]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.3786,0,3.3394]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.1195,3.7917,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.3786,3.7917,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.1195,7.5834,0]},{"id":"target_f2_garret_store","kind":"room","at":[3.3786,7.5834,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7917,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7917,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.4627,"hx":6.4781,"hz":2.7029,"floorY":0,"ceiling":3.6117},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-3.5082,"z":2.7229,"hx":2.97,"hz":3.4428,"floorY":0,"ceiling":3.6117},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.99,"z":2.7229,"hx":3.4882,"hz":3.4428,"floorY":0,"ceiling":3.6117},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.4627,"hx":6.4781,"hz":2.7029,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.7229,"hx":6.4781,"hz":3.4428,"floorY":3.7917,"ceiling":3.6117},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-3.4627,"hx":6.4781,"hz":2.7029,"floorY":7.5834,"ceiling":3.6117},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":2.7229,"hx":6.4781,"hz":3.4428,"floorY":7.5834,"ceiling":3.6117}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-3.5082,0,-1.841],[-3.5082,0,0.6572]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.7262,0,2.7229],[0.8971,0,2.7229]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,3.7917,-1.841],[0,3.7917,0.6572]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,7.5834,-1.841],[0,7.5834,0.6572]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.4627]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-3.5082,0,2.7229]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.99,0,2.7229]},{"id":"target_f1_landing_hall","kind":"room","at":[0,3.7917,-3.4627]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,3.7917,2.7229]},{"id":"target_f2_study_loft","kind":"room","at":[0,7.5834,-3.4627]},{"id":"target_f2_garret_store","kind":"room","at":[0,7.5834,2.7229]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([Object.freeze({ "node": "deepwell_collar_hoist_drum", "mode": "rotate", "axis": Object.freeze([0, 0, 1]), "pivot": Object.freeze([0.0, 8.625, 0.0]), "speed": 0.7 }), Object.freeze({ "node": "deepwell_collar_signal_bell", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([1.625, 2.125, 1.625]), "amplitude": 0.45, "speed": 1.5 })]);

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":8.5875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":7.6875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":8.5875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-2.4675,"y":0.75,"z":-0.9375},"yaw":3.1416},"contactLocal":{"position":{"x":-2.4675,"y":0.75,"z":-1.6875},"yaw":3.1416},"exitLocal":{"position":{"x":-2.4675,"y":0.75,"z":-0.9375},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":2.4675,"y":0.75,"z":1.7625},"yaw":3.1416},"contactLocal":{"position":{"x":2.4675,"y":0.75,"z":1.0125},"yaw":3.1416},"exitLocal":{"position":{"x":2.4675,"y":0.75,"z":1.7625},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.7625,"y":1.6,"z":-0.9875},"yaw":3.1416},"contactLocal":{"position":{"x":1.7625,"y":1.6,"z":-1.6875},"yaw":3.1416},"exitLocal":{"position":{"x":1.7625,"y":1.6,"z":-0.9875},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":1.35,"z":7.4875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":1.35,"z":6.6375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":1.35,"z":7.4875},"yaw":6.2832}}]);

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

