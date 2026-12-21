/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/r18_c7_homeb_ridgeborn_boulder_windbreak_hall.js
 * Phase 2 Part B R18 Rework — Ridgeborn Boulder Windbreak Hall (`c7_homeb_ridgeborn_boulder_windbreak_hall`).
 *
 * Key rework guarantees:
 *   - Unobstructed sheltered south stone portal carved cleanly via `g.clearBox(...)` (clear width 1.6875m >= 0.90m,
 *     clear height 2.3125m >= 1.95m), with ZERO glass panes or collision blockers in any portal or porch passage.
 *   - Pure empty walkable 1-story alpine boulder windbreak hall grounded flush on Y = 0 (`bufMinY = 0`,
 *     `groundOffsetY = 0`), featuring sloped cyclopean boulder wind-deflecting buttresses, heavy timber-weighted
 *     slate roof, sheltered stone porch cheeks, deep-set narrow alpine windows, and zero baked tables or clutter.
 *   - Two real named movable child meshes (`windbreak_hall_smoke_damper` ridge chimney iron flue damper and
 *     `windbreak_hall_wind_vane` bronze porch gable wind vane) attached to `handle.object3D`, directly
 *     resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_ridgeborn_boulder_windbreak_hall';

const VS = 1 / 16; // 0.0625m
const W = 188;
const H = 128;
const D = 140;
const CX = W * 0.5;
const CZ = D * 0.5;

const A = 20;
const B = 168;
const C = 26;
const D_WALL = 114;
const MID = Math.floor((A + B) / 2); // 94

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.125m
const PLATE = 66; // 4.125m (clear interior height 62 cells = 3.875m)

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
  plate: PLATE,
  stories: 1,
});

export const spec = Object.freeze({
  id: entryId,
  name: '岭裔巨石挡风长厅',
  nameEn: 'Ridgeborn Boulder Windbreak Hall',
  shortName: 'ridgeborn_boulder_windbreak_hall',
  packId: 'pack_c7_homeland_micro_villages_b',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(12), y: 0, z: wz(16) }),
    max: Object.freeze({ x: wx(176), y: wy(126), z: wz(128) }),
  }),
  lore: '高岭部族筑于垭口风道的单层巨石挡风长厅壳体，斜坡巨岩扶壁与原木压石石板屋面抵御山风，南向避风侧门廊净空畅通，四向设深凹窄窗浮雕，屋脊石囱配锻铁排烟风阀，门廊顶设青铜测风标。',
  tags: Object.freeze([
    'building',
    'rural',
    'homeland',
    'ridgeborn',
    'windbreak_hall',
    'boulder_masonry',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((PLATE - 2 - FLOOR1_TOP) * VS); // 3.875m
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 12) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 12) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 1,
  storyHeightsMeters: Object.freeze([STORY1_H]),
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
      name: '暖石地坪山岭避风议事长厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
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
    id: 'socket_windbreak_main_portal',
    actionId: 'enter_ridgeborn_windbreak_hall',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_Z],
    approach: [wx(MID), 0, SOUTH_APP_Z],
    exit: [wx(MID), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_smoke_damper_chain',
    actionId: 'adjust_hearth_smoke_damper',
    role: 'control',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(CZ + 12)],
    approach: [wx(MID), wy(FLOOR1_TOP), wz(CZ + 22)],
    exit: [wx(MID), wy(FLOOR1_TOP), wz(CZ + 22)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_wind_vane_inspect',
    actionId: 'check_alpine_wind_vane',
    role: 'control',
    contact: [wx(MID + 20), 0, SOUTH_Z],
    approach: [wx(MID + 20), 0, SOUTH_APP_Z],
    exit: [wx(MID + 20), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_ridgeborn_clan_plaque',
    actionId: 'read_ridgeborn_clan_plaque',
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
    node: 'windbreak_hall_smoke_damper',
    label: '屋脊石囱锻铁排烟风阀盖',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(MID), wy(121), wz(CZ - 5)]),
    amplitude: round4(Math.PI / 3),
    speed: 0.5,
  }),
  Object.freeze({
    node: 'windbreak_hall_wind_vane',
    label: '避风门廊屋顶青铜测风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(MID), wy(50), wz(D_WALL + 10)]),
    speed: 0.6,
  }),
]);
export const kineticParts = KINETIC_PARTS;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'windbreak_hall_main_portal',
      kind: 'door',
      socket: 'socket_windbreak_main_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windbreak_smoke_damper_chain',
      kind: 'control',
      socket: 'socket_smoke_damper_chain',
      node: 'windbreak_hall_smoke_damper',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP + 18), wz(CZ + 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windbreak_wind_vane_pivot',
      kind: 'control',
      socket: 'socket_wind_vane_inspect',
      node: 'windbreak_hall_wind_vane',
      at: Object.freeze([wx(MID), wy(56), wz(D_WALL + 10)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'windbreak_clan_plaque_text',
      kind: 'text',
      socket: 'socket_ridgeborn_clan_plaque',
      at: Object.freeze([wx(MID - 22), wy(22), wz(D_WALL + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function cyclopeanBoulder(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.93);
  return (x, y, z) => {
    const row = y >> 3;
    const col = (x + z + (row & 1 ? 10 : 0)) >> 4;
    const idx = (row + col) & 3;
    return idx === 0 ? lowHex : idx === 2 ? highHex : midHex;
  };
}

function slateBand(baseHex) {
  const lo = shadeColorHex(baseHex, 0.90);
  return (_x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function cutNarrowAlpineWindow(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 5,
    height = 18,
    timberMat,
    sillMat,
    tint = 0xd4c2a1,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 1, wallOuter + inwardSign * 7);
  const d1 = Math.max(wallOuter - inwardSign * 1, wallOuter + inwardSign * 7);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const sillOut = wallOuter - inwardSign * 2;
  const mullionPlane = wallOuter + inwardSign * 2;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillMat);
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 3, Math.max(sillOut, wallOuter), timberMat);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, timberMat);

    glassSpecs.push({
      position: [wx(centerU + 0.5), wy(y0 + height * 0.5), wz(wallOuter + inwardSign * 3 + 0.5)],
      size: [round4((u1 - u0 + 1) * VS), round4(height * VS)],
      rotation: [0, 0, 0],
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillMat);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(sillOut, wallOuter), y0 + height + 3, u1 + 2, timberMat);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, timberMat);

    glassSpecs.push({
      position: [wx(wallOuter + inwardSign * 3 + 0.5), wy(y0 + height * 0.5), wz(centerU + 0.5)],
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

function buildSmokeDamperChildMesh(effectiveCtx) {
  const name = 'windbreak_hall_smoke_damper';
  const dg = grid(14, 6, 14, VS);
  const iron = 0x262a30;
  const bronze = 0xb8863d;

  // Sloped iron chimney damper hood plate & hinge knuckles
  dg.box(1, 2, 1, 13, 4, 13, iron, 'forged_metal');
  dg.box(3, 4, 3, 11, 5, 11, iron, 'forged_metal');
  dg.box(3, 1, 1, 5, 3, 3, bronze, 'forged_metal');
  dg.box(9, 1, 1, 11, 3, 3, bronze, 'forged_metal');

  const subHandle = finish(name, dg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(MID);
  const ty = wy(121);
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

function buildWindVaneChildMesh(effectiveCtx) {
  const name = 'windbreak_hall_wind_vane';
  const vg = grid(18, 14, 6, VS);
  const iron = 0x262a30;
  const bronze = 0xc99640;

  // Vertical spindle & directional alpine gale arrow vane
  vg.box(8, 1, 2, 10, 13, 4, iron, 'forged_metal');
  vg.box(2, 8, 2, 16, 10, 4, bronze, 'forged_metal');
  // Arrowhead (east) & tail fin (west)
  vg.box(14, 6, 2, 17, 12, 4, bronze, 'forged_metal');
  vg.box(1, 6, 2, 5, 12, 4, iron, 'forged_metal');

  const subHandle = finish(name, vg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  const tx = wx(MID);
  const ty = wy(50);
  const tz = wz(D_WALL + 10);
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

  const boulderDark = cyclopeanBoulder(0x52575e, 0x6b717a);
  const boulderMain = cyclopeanBoulder(0x787e85, 0x949ba3);
  const floorWarmStone = paint('ashlar', 0x867d70);
  const pineDark = paint('timber', 0x4a3321);
  const pineLog = paint('timber', 0x6e4e34);
  const slateRoof = slateBand(0x434d57);
  const forgedIron = paint('metal', 0x262a30);
  const bronzeTrim = paint('metal', 0xb8863d);

  const glassSpecs = [];

  // 1. Grounded Warm-Stone Floor Slab & Cyclopean Boulder Plinth flush on Y = 0 (y=0..2)
  g.box(A - 6, 0, C - 8, B + 6, FLOOR1_TOP, D_WALL + 6, boulderDark);
  g.box(A + 6, 1, C + 6, B - 6, FLOOR1_TOP, D_WALL - 6, floorWarmStone);

  // Thick boulder-masonry perimeter walls (wallT = 6, y=0..PLATE)
  const wallT = 6;
  g.box(A, 0, D_WALL - wallT, B, PLATE, D_WALL, boulderMain);
  g.box(A, 0, C, B, PLATE, C + wallT, boulderMain);
  g.box(A, 0, C, A + wallT, PLATE, D_WALL, boulderMain);
  g.box(B - wallT, 0, C, B, PLATE, D_WALL, boulderMain);

  // Heavy sloped wind-deflecting boulder buttresses along the windward North wall & gable ends
  for (let bx = A + 10; bx <= B - 10; bx += 22) {
    g.box(bx - 5, 0, C - 9, bx + 5, 18, C, boulderDark);
    g.box(bx - 4, 18, C - 6, bx + 4, 38, C, boulderDark);
    g.box(bx - 3, 38, C - 3, bx + 3, 56, C, boulderDark);
  }
  for (const bz of [C + 20, D_WALL - 20]) {
    g.box(A - 7, 0, bz - 5, A, 20, bz + 5, boulderDark);
    g.box(A - 4, 20, bz - 4, A, 44, bz + 4, boulderDark);
    g.box(B, 0, bz - 5, B + 7, 20, bz + 5, boulderDark);
    g.box(B, 20, bz - 4, B + 4, 44, bz + 4, boulderDark);
  }
  // Massive battered corner boulder bastions
  for (const [px, pz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(px - 6, 0, pz - 6, px + 6, 22, pz + 6, boulderDark);
    g.box(px - 4, 22, pz - 4, px + 4, PLATE, pz + 4, boulderDark);
  }

  // ArchitecturalRelief carved portal cheeks & arch ring on south windbreak entrance
  const southPortalRelief = wallFrame(g, 'front', D_WALL);
  steppedPier(southPortalRelief, {
    center: MID - 18,
    base: 0,
    spring: 36,
    half: 3,
    stone: boulderDark,
    trim: floorWarmStone,
  });
  steppedPier(southPortalRelief, {
    center: MID + 18,
    base: 0,
    spring: 36,
    half: 3,
    stone: boulderDark,
    trim: floorWarmStone,
  });
  archRing(southPortalRelief, {
    center: MID,
    spring: 36,
    radius: 15,
    thickness: 2,
    depth: 2,
    stone: boulderMain,
    joint: boulderDark,
    key: floorWarmStone,
  });

  // Interior exposed pine roof tie-beams high overhead (y=60..64, zero obstruction to floor)
  for (const tx of [A + 28, MID - 22, MID + 22, B - 28]) {
    g.box(tx - 2, PLATE - 6, C + wallT, tx + 2, PLATE - 2, D_WALL - wallT, pineDark);
  }

  // 2. Deep-Set Narrow Alpine Windows on All 4 Facades (strictly clear of south portal)
  for (const cx of [A + 26, B - 26]) {
    cutNarrowAlpineWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: cx,
      y0: 22,
      halfU: 6,
      height: 18,
      timberMat: pineDark,
      sillMat: boulderDark,
    });
    cutNarrowAlpineWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: cx,
      y0: 28,
      halfU: 5,
      height: 14,
      timberMat: pineDark,
      sillMat: boulderDark,
    });
  }
  for (const cz of [CZ]) {
    cutNarrowAlpineWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: cz,
      y0: 22,
      halfU: 6,
      height: 18,
      timberMat: pineDark,
      sillMat: boulderDark,
    });
    cutNarrowAlpineWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: cz,
      y0: 22,
      halfU: 6,
      height: 18,
      timberMat: pineDark,
      sillMat: boulderDark,
    });
  }

  // 3. Sheltered South Windbreak Stone Porch & 100% Unobstructed Portal (1.6875m wide x 2.3125m tall)
  g.box(MID - 22, 0, D_WALL, MID + 22, FLOOR1_TOP, D_WALL + 14, boulderDark);
  g.box(MID - 18, 0, D_WALL + 14, MID + 18, 1, D_WALL + 16, boulderDark);
  // Thick wind-baffling stone porch cheeks strictly outside portal clearance (x = MID-21..-15 and MID+15..+21)
  g.box(MID - 21, 0, D_WALL, MID - 15, 42, D_WALL + 13, boulderMain);
  g.box(MID + 15, 0, D_WALL, MID + 21, 42, D_WALL + 13, boulderMain);
  // Heavy timber lintel & pitched slate porch roof hood above y=40
  g.box(MID - 22, 40, D_WALL, MID + 22, 45, D_WALL + 14, pineDark);
  g.box(MID - 18, 45, D_WALL, MID + 18, 49, D_WALL + 13, slateRoof);
  g.box(MID - 10, 49, D_WALL, MID + 10, 52, D_WALL + 12, pineLog);
  // Ridgeborn clan bronze-framed granite plaque beside west porch cheek
  g.box(MID - 27, 16, D_WALL, MID - 19, 28, D_WALL + 2, pineDark);
  g.box(MID - 26, 17, D_WALL + 1, MID - 20, 27, D_WALL + 3, bronzeTrim, 'forged_metal');

  // CRITICAL: Explicitly carve the sheltered south portal & porch passage cleanly via g.clearBox
  // Clear width: 27 cells = 1.6875m >= 0.90m; clear height: 37 cells = 2.3125m >= 1.95m
  g.clearBox(MID - 13, FLOOR1_TOP, D_WALL - 8, MID + 13, 38, D_WALL + 16);

  // 4. Heavy Log-Weighted Alpine Slate Gable Roof & Central Ridge Hearth Chimney (y=64..122)
  // Overhanging heavy pine eaves plate
  g.box(A - 6, PLATE - 2, C - 6, B + 6, PLATE + 2, D_WALL + 6, pineDark);
  const roofH = 42;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const insetZ = Math.round(dy * 1.15);
    const z0 = C - 6 + insetZ;
    const z1 = D_WALL + 6 - insetZ;
    if (z0 >= z1) break;
    // Slate gable slopes along Z, full length along X
    g.box(A - 5, PLATE + 2 + dy, z0, B + 5, PLATE + 4 + dy, z0 + 4, slateRoof);
    g.box(A - 5, PLATE + 2 + dy, z1 - 4, B + 5, PLATE + 4 + dy, z1, slateRoof);
    // Solid boulder gable end triangles (West & East)
    g.box(A, PLATE + 2 + dy, z0 + 3, A + wallT, PLATE + 4 + dy, z1 - 3, boulderMain);
    g.box(B - wallT, PLATE + 2 + dy, z0 + 3, B, PLATE + 4 + dy, z1 - 3, boulderMain);
  }
  // Heavy pine ridge beam & wind-batten anchor logs with ballast boulders along both eaves
  g.box(A - 6, PLATE + roofH, CZ - 3, B + 6, PLATE + roofH + 5, CZ + 3, pineDark);
  for (let lx = A + 6; lx <= B - 6; lx += 24) {
    g.box(lx - 2, PLATE + 3, D_WALL + 1, lx + 2, PLATE + 7, D_WALL + 5, boulderDark);
    g.box(lx - 2, PLATE + 3, C - 5, lx + 2, PLATE + 7, C - 1, boulderDark);
  }
  // Massive dressed-stone central ridge chimney flue stack (x=MID-8..MID+8, z=CZ-8..CZ+8, y=98..121)
  g.box(MID - 8, PLATE + roofH - 8, CZ - 8, MID + 8, 121, CZ + 8, boulderDark);
  g.clearBox(MID - 5, PLATE + roofH, CZ - 5, MID + 5, 122, CZ + 5);

  // 5. Two Highland Clan wool banners flanking the south porch
  const bannerAnchors = [
    { x: MID - 26, y: PLATE - 8, z: D_WALL + 3, tint: 0x7c4a2d, w: 0.85, h: 1.9 },
    { x: MID + 26, y: PLATE - 8, z: D_WALL + 3, tint: 0x7c4a2d, w: 0.85, h: 1.9 },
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
        id: `windbreak_clan_banner_${idx + 1}`,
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

  // Attach real named movable child meshes for smoke damper and wind vane
  const smokeDamperChild = buildSmokeDamperChildMesh(effectiveCtx);
  const windVaneChild = buildWindVaneChildMesh(effectiveCtx);

  handle.object3D.children = [smokeDamperChild, windVaneChild];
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,7.625,7.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.1,"hz":2.9,"floorY":0,"ceiling":6.4813}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
