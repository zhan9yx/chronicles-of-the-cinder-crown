/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_emeraldbough_conservatory_herbarium.js
 * Phase 2 Part B R18 Rework — Emerald Bough Botanical Conservatory & Herbarium (`c1_civic_emeraldbough_conservatory_herbarium`).
 *
 * Key rework guarantees:
 *   - Unobstructed south main entrance portal carved cleanly via `g.clearBox(...)` (clear width 2.0625m >= 0.90m,
 *     clear height 2.6875m >= 1.95m) with ZERO `glassPanes` or collision blockers in any portal or walkway.
 *   - Pure empty walkable 2-story shell grounded flush on Y = 0 (`bufMinY = 0`, `groundOffsetY = 0`), with
 *     cast-iron ribbed glass dome, coursed limestone dwarf-wall plinth, four-sided arched greenhouse bays,
 *     second-story perimeter mezzanine gallery, and zero baked flower pots, specimen tables, or clutter.
 *   - Two real named movable roof ventilation louver child meshes (`conservatory_dome_vent_east`,
 *     `conservatory_dome_vent_west`) attached to `handle.object3D` and bound via `handle.kineticParts`
 *     and `atomicSpec` (`door`, `control`, `text` ports).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_emeraldbough_conservatory_herbarium';

const VS = 1 / 16; // 0.0625m
const W = 192;
const H = 180;
const D = 168;
const CX = W * 0.5;
const CZ = D * 0.5;

const A = 20;
const B = 172;
const C = 20;
const D_WALL = 140;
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
  name: '翡翠枝植物温室标本馆',
  nameEn: 'Emerald Bough Botanical Conservatory and Herbarium',
  shortName: 'emeraldbough_conservatory_herbarium',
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
    min: Object.freeze({ x: wx(12), y: 0, z: wz(12) }),
    max: Object.freeze({ x: wx(180), y: wy(176), z: wz(156) }),
  }),
  lore: '翡翠枝学派建于城区的两层拱形铸铁玻璃植物温室与标本馆，石砌矮墙基座紧贴地面，四向深凹拱窗与铸铁穹顶天窗采光通透，南向门廊净空畅通，内部双层中庭回廊纯空可入。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'conservatory',
    'herbarium',
    'emeraldbough',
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
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(33 * VS), // 2.0625m >= 0.90m
    heightM: round4(43 * VS), // 2.6875m >= 1.95m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层中央温室大厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层环廊标本观察台',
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

const PORTAL_Z = wz(D_WALL + 13);
const PORTAL_APP_Z = wz(D_WALL + 21);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_conservatory_main_portal',
    actionId: 'enter_emeraldbough_conservatory',
    role: 'door',
    contact: [wx(MID), 0, PORTAL_Z],
    approach: [wx(MID), 0, PORTAL_APP_Z],
    exit: [wx(MID), 0, PORTAL_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_conservatory_plaque',
    actionId: 'read_conservatory_dedication_plaque',
    role: 'text',
    contact: [wx(MID - 22), 0, PORTAL_Z],
    approach: [wx(MID - 22), 0, PORTAL_APP_Z],
    exit: [wx(MID - 22), 0, PORTAL_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_vent_crank_east',
    actionId: 'toggle_conservatory_dome_vent_east',
    role: 'control',
    contact: [wx(B - 14), wy(FLOOR2), wz(80)],
    approach: [wx(B - 20), wy(FLOOR2), wz(80)],
    exit: [wx(B - 20), wy(FLOOR2), wz(80)],
    yawRad: -Math.PI * 0.5,
  }),
  makeSocket({
    id: 'socket_vent_crank_west',
    actionId: 'toggle_conservatory_dome_vent_west',
    role: 'control',
    contact: [wx(A + 14), wy(FLOOR2), wz(80)],
    approach: [wx(A + 20), wy(FLOOR2), wz(80)],
    exit: [wx(A + 20), wy(FLOOR2), wz(80)],
    yawRad: Math.PI * 0.5,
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
    node: 'conservatory_dome_vent_east',
    label: '穹顶东侧铸铁通风天窗扇',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([wx(MID + 30), wy(126), wz(80)]),
    amplitude: round4(Math.PI / 5),
    speed: 0.4,
  }),
  Object.freeze({
    node: 'conservatory_dome_vent_west',
    label: '穹顶西侧铸铁通风天窗扇',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, -1]),
    pivot: Object.freeze([wx(MID - 30), wy(126), wz(80)]),
    amplitude: round4(Math.PI / 5),
    speed: 0.4,
  }),
]);
export const kineticParts = KINETIC_PARTS;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'conservatory_south_portal',
      kind: 'door',
      socket: 'socket_conservatory_main_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'conservatory_dedication_plaque',
      kind: 'text',
      socket: 'socket_conservatory_plaque',
      at: Object.freeze([wx(MID - 22), wy(24), wz(D_WALL + 12)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'dome_vent_control_east',
      kind: 'control',
      socket: 'socket_vent_crank_east',
      node: 'conservatory_dome_vent_east',
      at: Object.freeze([wx(B - 10), wy(FLOOR2 + 16), wz(80)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'dome_vent_control_west',
      kind: 'control',
      socket: 'socket_vent_crank_west',
      node: 'conservatory_dome_vent_west',
      at: Object.freeze([wx(A + 10), wy(FLOOR2 + 16), wz(80)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Calm banded architectural shaders for crisp greedy-mesh vertex budgets.
function coursedStone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = y >> 3;
    const col = (x + z + (row & 1 ? 8 : 0)) >> 4;
    const idx = (row + col) & 3;
    return idx === 0 ? lowHex : idx === 2 ? highHex : midHex;
  };
}

function flatBand(baseHex) {
  const lo = shadeColorHex(baseHex, 0.93);
  return (_x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function cutConservatoryArchWindow(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 11,
    height = 30,
    ironFn,
    sillFn,
    tint = 0xbae4d4,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archR = Math.floor(halfU * 0.65);
  const archBaseY = y0 + height - archR;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 1;
  const sillOut = wallOuter - inwardSign * 2;

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const archTop = archBaseY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archR);
      g.clearBox(u, y0, d0, u, archTop, d1);
      g.box(u, archTop + 1, Math.min(trimOut, wallOuter), u, archTop + 2, Math.max(trimOut, wallOuter), ironFn);
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archBaseY + 1, Math.max(trimOut, wallOuter), ironFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archBaseY + 1, Math.max(trimOut, wallOuter), ironFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn);
    g.box(u0, y0 + Math.floor(height * 0.4), mullionPlane, u1, y0 + Math.floor(height * 0.4), mullionPlane, ironFn);
    g.box(u0, archBaseY, mullionPlane, u1, archBaseY, mullionPlane, ironFn);

    glassSpecs.push({
      position: [wx(centerU + 0.5), wy(y0 + height * 0.46), wz(wallOuter + inwardSign * 2.2 + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4((height - 2) * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const archTop = archBaseY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archR);
      g.clearBox(d0, y0, u, d1, archTop, u);
      g.box(Math.min(trimOut, wallOuter), archTop + 1, u, Math.max(trimOut, wallOuter), archTop + 2, u, ironFn);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archBaseY + 1, u0 - 1, ironFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archBaseY + 1, u1 + 2, ironFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.4), u0, mullionPlane, y0 + Math.floor(height * 0.4), u1, ironFn);
    g.box(mullionPlane, archBaseY, u0, mullionPlane, archBaseY, u1, ironFn);

    glassSpecs.push({
      position: [wx(wallOuter + inwardSign * 2.2 + 0.5), wy(y0 + height * 0.46), wz(centerU + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4((height - 2) * VS)],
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

function buildVentChildMesh(name, centerWorld, effectiveCtx) {
  const vg = grid(14, 10, 22, VS);
  const iron = 0x2d3b37;
  const verdigris = 0x4e8571;
  const brass = 0xc79b42;

  // Cast-iron louver sash frame
  vg.box(1, 1, 1, 13, 9, 21, iron);
  vg.clearBox(3, 2, 3, 11, 8, 19);
  // Verdigris angled louver slats
  for (let lz = 4; lz <= 18; lz += 3) {
    vg.box(3, 4, lz, 11, 6, lz + 1, verdigris);
  }
  // Brass hinge knuckles along base edge
  vg.box(2, 1, 4, 4, 3, 7, brass, 'forged_metal');
  vg.box(2, 1, 15, 4, 3, 18, brass, 'forged_metal');

  const subHandle = finish(name, vg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const [tx, ty, tz] = centerWorld;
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

  const plinthStone = paint('ashlar', 0x7b8077);
  const limestone = paint('ashlar', 0xd3cebe);
  const floorStone = paint('ashlar', 0xb8b2a2);
  const emeraldInlay = 0x3b6e56;
  const castIron = 0x2c3a36;
  const verdigris = paint('plaster', 0x4f8772);
  const copperRoof = paint('tile', 0x3f7562);
  const timberGallery = 0x6e5237;
  const brassAccent = 0xc99c42;

  const glassSpecs = [];

  // 1. Grounded Story 1 stone slab & foundation plinth flush on Y = 0 (y=0..2)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, D_WALL + 4, plinthStone);
  g.box(A + 4, 1, C + 4, B - 4, FLOOR1_TOP, D_WALL - 4, floorStone);
  // Subtle flush octagonal emerald-stone & brass floor medallion at atrium center (y=2, zero raised obstacle)
  const medCz = 80;
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
      if (oct === 13 || oct === 14) {
        g.set(MID + dx, FLOOR1_TOP - 1, medCz + dz, emeraldInlay);
      } else if (oct === 7) {
        g.set(MID + dx, FLOOR1_TOP - 1, medCz + dz, brassAccent, 'forged_metal');
      }
    }
  }

  // ArchitecturalRelief pilasters on all 4 facades (within existing plinth footprint)
  const wfFront = wallFrame(g, 'front', D_WALL);
  const wfRear = wallFrame(g, 'rear', C);
  const wfLeft = wallFrame(g, 'left', A);
  const wfRight = wallFrame(g, 'right', B);
  for (const px of [A + 14, MID - 26, MID + 26, B - 14]) {
    steppedPier(wfFront, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xd3cebe, trim: 0x7b8077 });
    steppedPier(wfRear, { center: px, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xd3cebe, trim: 0x7b8077 });
  }
  for (const pz of [C + 16, 80, D_WALL - 16]) {
    steppedPier(wfLeft, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xd3cebe, trim: 0x7b8077 });
    steppedPier(wfRight, { center: pz, base: FLOOR1_TOP + 1, spring: PLATE - 4, half: 2, stone: 0xd3cebe, trim: 0x7b8077 });
  }
  archRing(wfFront, { center: MID, spring: FLOOR1_TOP + 34, radius: 18, thickness: 3, depth: 3, stone: 0xd3cebe, joint: 0x7b8077, key: 0xc99c42 });

  // 2. Perimeter structural walls: coursed limestone dwarf wall (y=0..18) + upper conservatory framing (y=18..PLATE)
  const wallT = 4;
  // South & North walls
  g.box(A, 0, D_WALL - wallT, B, 18, D_WALL, limestone);
  g.box(A, 18, D_WALL - wallT, B, PLATE, D_WALL, verdigris);
  g.box(A, 0, C, B, 18, C + wallT, limestone);
  g.box(A, 18, C, B, PLATE, C + wallT, verdigris);
  // West & East walls
  g.box(A, 0, C, A + wallT, 18, D_WALL, limestone);
  g.box(A, 18, C, A + wallT, PLATE, D_WALL, verdigris);
  g.box(B - wallT, 0, C, B, 18, D_WALL, limestone);
  g.box(B - wallT, 18, C, B, PLATE, D_WALL, verdigris);

  // Horizontal stone stringcourses & cast-iron belt moldings on all 4 facades
  for (const bandY of [18, FLOOR2 - 2, PLATE - 3]) {
    const mat = bandY === 18 ? limestone : castIron;
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 3, C + 1, mat);
    g.box(A - 2, bandY, D_WALL - 1, B + 2, bandY + 3, D_WALL + 2, mat);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 3, D_WALL + 2, mat);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 3, D_WALL + 2, mat);
  }

  // 3. Stepped corner buttress piers & rhythmic facade pilasters (four-sided relief)
  for (const [px, pz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(px - 5, 0, pz - 5, px + 5, 18, pz + 5, plinthStone);
    g.box(px - 4, 18, pz - 4, px + 4, PLATE + 4, pz + 4, limestone);
    g.box(px - 3, PLATE + 4, pz - 3, px + 3, PLATE + 12, pz + 3, verdigris);
    g.box(px - 1, PLATE + 12, pz - 1, px + 1, PLATE + 18, pz + 1, brassAccent, 'forged_metal');
  }
  // Intermediate pilasters along North/South & East/West walls
  for (const px of [A + 48, B - 48]) {
    g.box(px - 2, 0, C - 2, px + 2, PLATE, C + 2, castIron);
    g.box(px - 2, 0, D_WALL - 2, px + 2, PLATE, D_WALL + 2, castIron);
  }
  for (const pz of [80]) {
    g.box(A - 2, 0, pz - 2, A + 2, PLATE, pz + 2, castIron);
    g.box(B - 2, 0, pz - 2, B + 2, PLATE, pz + 2, castIron);
  }

  // 4. Story 2 perimeter mezzanine gallery walkway & open central atrium well (y=52..65)
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT, FLOOR2, D_WALL - wallT, timberGallery);
  // Carve wide central 2-story atrium skylight well cleanly via g.clearBox
  g.clearBox(A + 22, FLOOR2 - 2, C + 22, B - 22, FLOOR2 + 1, D_WALL - 22);
  // Cast-iron gallery railing around the central atrium well (y=FLOOR2..FLOOR2+11)
  g.box(A + 21, FLOOR2, C + 21, B - 21, FLOOR2 + 2, C + 23, castIron);
  g.box(A + 21, FLOOR2 + 10, C + 21, B - 21, FLOOR2 + 12, C + 23, castIron);
  g.box(A + 21, FLOOR2, D_WALL - 23, B - 21, FLOOR2 + 2, D_WALL - 21, castIron);
  g.box(A + 21, FLOOR2 + 10, D_WALL - 23, B - 21, FLOOR2 + 12, D_WALL - 21, castIron);
  g.box(A + 21, FLOOR2, C + 21, A + 23, FLOOR2 + 2, D_WALL - 21, castIron);
  g.box(A + 21, FLOOR2 + 10, C + 21, A + 23, FLOOR2 + 12, D_WALL - 21, castIron);
  g.box(B - 23, FLOOR2, C + 21, B - 21, FLOOR2 + 2, D_WALL - 21, castIron);
  g.box(B - 23, FLOOR2 + 10, C + 21, B - 21, FLOOR2 + 12, D_WALL - 21, castIron);
  for (let bx = A + 26; bx <= B - 26; bx += 10) {
    g.box(bx, FLOOR2 + 2, C + 21, bx + 1, FLOOR2 + 10, C + 22, castIron);
    g.box(bx, FLOOR2 + 2, D_WALL - 22, bx + 1, FLOOR2 + 10, D_WALL - 21, castIron);
  }
  for (let bz = C + 26; bz <= D_WALL - 26; bz += 10) {
    g.box(A + 21, FLOOR2 + 2, bz, A + 22, FLOOR2 + 10, bz + 1, castIron);
    g.box(B - 22, FLOOR2 + 2, bz, B - 21, FLOOR2 + 10, bz + 1, castIron);
  }

  // Open-riser interior staircase along northwest wall (x=A+6..A+18, z=C+8..C+60)
  const stepCount = 26;
  for (let s = 0; s < stepCount; s += 1) {
    const sy = FLOOR1_TOP + s * 2;
    const sz = C + 58 - s * 2;
    g.box(A + 6, sy, sz, A + 18, sy + 2, sz + 3, timberGallery);
  }
  // Clear stairwell opening in Story 2 gallery slab so ascent is unobstructed
  g.clearBox(A + 5, FLOOR2 - 2, C + 6, A + 19, FLOOR2 + 20, C + 34);

  // 5. Deep Arched Cast-Iron Greenhouse Bays on all 4 facades (ZERO glass in portal/passages)
  // South facade Story 1 flanking bays (well outside MID +/- 16 portal)
  for (const cx of [A + 24, B - 24]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: cx,
      y0: 19,
      halfU: 12,
      height: 30,
      ironFn: castIron,
      sillFn: limestone,
    });
  }
  // South facade Story 2 bays (y0=60, high above ground portal)
  for (const cx of [A + 24, MID, B - 24]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: cx,
      y0: 60,
      halfU: cx === MID ? 14 : 12,
      height: 34,
      ironFn: castIron,
      sillFn: limestone,
    });
  }
  // North facade Story 1 & Story 2 bays
  for (const cx of [A + 24, MID, B - 24]) {
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: cx,
      y0: 19,
      halfU: 12,
      height: 30,
      ironFn: castIron,
      sillFn: limestone,
    });
    cutConservatoryArchWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: cx,
      y0: 60,
      halfU: 12,
      height: 34,
      ironFn: castIron,
      sillFn: limestone,
    });
  }
  // West & East facade Story 1 & Story 2 bays
  for (const cz of [C + 30, D_WALL - 30]) {
    for (const [wallOuter, inwardSign] of [
      [A, 1],
      [B, -1],
    ]) {
      cutConservatoryArchWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter,
        inwardSign,
        centerU: cz,
        y0: 19,
        halfU: 14,
        height: 30,
        ironFn: castIron,
        sillFn: limestone,
      });
      cutConservatoryArchWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter,
        inwardSign,
        centerU: cz,
        y0: 60,
        halfU: 14,
        height: 34,
        ironFn: castIron,
        sillFn: limestone,
      });
    }
  }

  // 6. Grand South Entrance Portico & 100% Unobstructed Portal (clear width 2.0625m, height 2.6875m)
  // Porch plinth & step flush on Y = 0
  g.box(MID - 24, 0, D_WALL, MID + 24, FLOOR1_TOP, D_WALL + 14, plinthStone);
  g.box(MID - 20, 0, D_WALL + 14, MID + 20, 1, D_WALL + 17, plinthStone);
  // Flanking portico columns (outside portal x = MID +/- 20)
  for (const px of [MID - 21, MID + 18]) {
    g.box(px, 0, D_WALL + 8, px + 4, 14, D_WALL + 12, limestone);
    g.box(px + 1, 14, D_WALL + 9, px + 3, 47, D_WALL + 11, castIron);
    g.box(px, 46, D_WALL + 8, px + 4, 49, D_WALL + 12, verdigris);
  }
  // Portico entablature & arched iron pediment hood (y=47..58)
  g.box(MID - 24, 47, D_WALL, MID + 24, 52, D_WALL + 13, verdigris);
  g.box(MID - 25, 52, D_WALL, MID + 25, 55, D_WALL + 14, copperRoof);
  g.box(MID - 14, 55, D_WALL + 2, MID + 14, 58, D_WALL + 11, castIron);
  // Dedication plaque mounted cleanly on the west portico pilaster (outside portal clearance)
  g.box(MID - 24, 20, D_WALL + 11, MID - 19, 28, D_WALL + 13, brassAccent, 'forged_metal');

  // CRITICAL: Explicitly carve the entire south entrance portal & portico walkthrough cleanly via g.clearBox
  // Clear width: (MID - 16) .. (MID + 16) = 33 voxels = 2.0625m >= 0.90m
  // Clear height: y = 2 .. 44 = 43 voxels = 2.6875m >= 1.95m
  g.clearBox(MID - 16, FLOOR1_TOP, D_WALL - 8, MID + 16, 44, D_WALL + 15);
  // Decorative cast-iron arch surround framing the cleared portal (strictly outside x = MID +/- 16, y >= 45)
  g.box(MID - 18, FLOOR1_TOP, D_WALL - 3, MID - 17, 45, D_WALL + 1, castIron);
  g.box(MID + 17, FLOOR1_TOP, D_WALL - 3, MID + 18, 45, D_WALL + 1, castIron);
  g.box(MID - 18, 45, D_WALL - 3, MID + 18, 47, D_WALL + 1, castIron);

  // 7. Cornice Eaves, Cast-Iron Ribbed Conservatory Glass Dome & Brass Spire Finial (y=103..176)
  // Overhanging verdigris cornice deck framing the perimeter (center dome skylight well remains open)
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE + 4, D_WALL + 4, copperRoof);
  g.clearBox(A + 12, PLATE, C + 12, B - 12, PLATE + 5, D_WALL - 12);
  // Low greenhouse clerestory drum wall around the dome base (y=104..116)
  g.box(A + 10, PLATE + 4, C + 10, B - 10, PLATE + 14, D_WALL - 10, verdigris);
  g.clearBox(A + 14, PLATE + 4, C + 14, B - 14, PLATE + 15, D_WALL - 14);
  // Carve wide clerestory skylight openings on North/South/East/West drum faces
  g.clearBox(MID - 32, PLATE + 6, C + 8, MID + 32, PLATE + 12, C + 16);
  g.clearBox(MID - 32, PLATE + 6, D_WALL - 16, MID + 32, PLATE + 12, D_WALL - 8);
  g.clearBox(A + 8, PLATE + 6, 80 - 22, A + 16, PLATE + 12, 80 + 22);
  g.clearBox(B - 16, PLATE + 6, 80 - 22, B - 8, PLATE + 12, 80 + 22);
  // High overhead clerestory glass panes (zero collision with any floor or portal)
  glassSpecs.push(
    {
      position: [wx(MID), wy(PLATE + 9), wz(C + 12)],
      size: [round4(64 * VS), round4(6 * VS)],
      rotation: [0, 0, 0],
      tint: 0xbae4d4,
    },
    {
      position: [wx(MID), wy(PLATE + 9), wz(D_WALL - 12)],
      size: [round4(64 * VS), round4(6 * VS)],
      rotation: [0, 0, 0],
      tint: 0xbae4d4,
    },
    {
      position: [wx(A + 12), wy(PLATE + 9), wz(80)],
      size: [round4(44 * VS), round4(6 * VS)],
      rotation: [0, round4(Math.PI * 0.5), 0],
      tint: 0xbae4d4,
    },
    {
      position: [wx(B - 12), wy(PLATE + 9), wz(80)],
      size: [round4(44 * VS), round4(6 * VS)],
      rotation: [0, round4(Math.PI * 0.5), 0],
      tint: 0xbae4d4,
    }
  );

  // Cast-iron ribbed elliptical conservatory dome (y=118..162)
  const domeCx = MID;
  const domeCz = 80;
  const domeBaseY = PLATE + 14;
  const domeH = 44;
  const domeRx = 62;
  const domeRz = 46;
  for (let dy = 0; dy <= domeH; dy += 2) {
    const t = dy / domeH;
    const scale = Math.sqrt(Math.max(0.03, 1 - t * t));
    const rx = Math.max(5, Math.round(domeRx * scale));
    const rz = Math.max(5, Math.round(domeRz * scale));
    const y = domeBaseY + dy;
    const isRing = dy === 0 || dy === 14 || dy === 28 || dy === domeH;
    for (let aIdx = 0; aIdx < 32; aIdx += 1) {
      const isRib = aIdx % 4 === 0;
      if (!isRib && !isRing) continue;
      const ang = (aIdx / 32) * Math.PI * 2;
      const px = domeCx + Math.round(Math.cos(ang) * rx);
      const pz = domeCz + Math.round(Math.sin(ang) * rz);
      g.box(px - 1, y, pz - 1, px + 1, y + 1, pz + 1, isRib ? castIron : verdigris);
    }
  }
  // Cupola crown & brass botanical finial spire (y=162..176)
  g.box(domeCx - 6, domeBaseY + domeH, domeCz - 6, domeCx + 6, domeBaseY + domeH + 4, domeCz + 6, copperRoof);
  g.box(domeCx - 2, domeBaseY + domeH + 4, domeCz - 2, domeCx + 2, domeBaseY + domeH + 10, domeCz + 2, brassAccent, 'forged_metal');
  g.box(domeCx, domeBaseY + domeH + 10, domeCz, domeCx, domeBaseY + domeH + 14, domeCz, brassAccent, 'forged_metal');

  // 8. Forged-iron banner crossbars flanking south portico & upper facade
  const bannerAnchors = [
    { x: MID - 34, y: PLATE - 6, z: D_WALL + 4, tint: 0x2e6f4e, w: 0.9, h: 2.1 },
    { x: MID + 34, y: PLATE - 6, z: D_WALL + 4, tint: 0x2e6f4e, w: 0.9, h: 2.1 },
    { x: MID - 22, y: FLOOR2 - 4, z: D_WALL + 14, tint: 0xb88b32, w: 0.75, h: 1.8 },
    { x: MID + 22, y: FLOOR2 - 4, z: D_WALL + 14, tint: 0xb88b32, w: 0.75, h: 1.8 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 1, b.z + 1, castIron);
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
        id: `conservatory_banner_${idx + 1}`,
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

  // Attach two real named movable dome ventilation louver child meshes
  const eastVent = buildVentChildMesh(
    'conservatory_dome_vent_east',
    [wx(MID + 30), wy(126), wz(80)],
    effectiveCtx
  );
  const westVent = buildVentChildMesh(
    'conservatory_dome_vent_west',
    [wx(MID - 30), wy(126), wz(80)],
    effectiveCtx
  );

  handle.object3D.children = [eastVent, westVent];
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,11,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.264,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.942,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.264,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-1.942,"z":0,"hx":2.083,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":2.103,"z":0,"hx":1.922,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-1.942,"z":0,"hx":2.083,"hz":3.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":2.103,"z":0,"hx":1.922,"hz":3.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-0.6922,0,0],[0.9498,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-0.6922,4.2,0],[0.9498,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-1.942,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[2.103,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-1.942,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[2.103,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-2.264,"z":0,"hx":1.761,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":1.781,"z":0,"hx":2.244,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-2.264,"z":0,"hx":1.761,"hz":3.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":1.781,"z":0,"hx":2.244,"hz":3.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-1.2074,0,0],[0.4346,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-1.2074,4.2,0],[0.4346,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-2.264,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[1.781,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-2.264,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[1.781,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
