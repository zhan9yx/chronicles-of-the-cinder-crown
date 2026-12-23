/**
 * @file src/content/packs/buildings_civic/la04_twin_turret_portcullis_gatehouse.js
 * Phase 2 Part B R18 Rework — Twin-Turret Portcullis Gatehouse (`c5_civ_twin_turret_portcullis_gatehouse`).
 *
 * Key rework guarantees:
 *   - Unobstructed through-going carriage gate arch carved cleanly via `g.clearBox(...)` (clear width
 *     2.8906m >= 2.0m, clear height 2.8906m >= 2.6m) plus unobstructed flanking guardroom doorways
 *     (1.25m >= 0.90m wide x 2.1875m >= 1.95m tall), with ZERO glass panes or blockers in any passage.
 *   - Pure empty walkable 2-story fortified barbican shell grounded flush on Y = 0 (`bufMinY = 0`,
 *     `groundOffsetY = 0`), featuring twin octagonal turrets, battered plinths, arrow-slit embrasures,
 *     machicolations, crenellated battlements, and copper turret roofs — zero baked interior clutter.
 *   - Two real named movable child meshes (`gatehouse_iron_portcullis` vertical sliding grate and
 *     `portcullis_winch_drum` Story 2 spoked iron winch drum) attached to `handle.object3D`, directly
 *     resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_twin_turret_portcullis_gatehouse';

const VS = 1 / 16; // 0.0625m Track B
const OLD_VS = 5 / 64; // 0.078125m legacy unit
const S = OLD_VS / VS; // 1.25
const sc = (v) => Math.round(v * S);
const W = 216;
const H = 180;
const D = 152;
const CX = W * 0.5;
const CZ = D * 0.5;

function makeScaledGrid(g) {
  const lo = (v) => Math.round(v * S);
  const hi = (v) => Math.round((v + 1) * S) - 1;
  return {
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      g.box(lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
            hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)), col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(lo(Math.min(x0, x1)), lo(Math.min(y0, y1)), lo(Math.min(z0, z1)),
                 hi(Math.max(x0, x1)), hi(Math.max(y0, y1)), hi(Math.max(z0, z1)));
    },
  };
}

const A = 16;
const B = 200;
const C = 34;
const D_WALL = 118;
const MID = Math.floor((A + B) / 2); // 108

const GRADE = 0;
const FLOOR1_TOP = 2; // 0.15625m
const FLOOR2 = 54; // 4.21875m (story 1 clear height 50 cells = 3.90625m)
const PLATE = 102; // 7.96875m (story 2 clear height 46 cells = 3.59375m)

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * OLD_VS);
const wy = (vy) => round4(vy * OLD_VS);
const wz = (vz) => round4((vz - CZ) * OLD_VS);

export const facadePlan = Object.freeze({
  a: sc(A),
  b: sc(B),
  c: sc(C),
  d: sc(D_WALL),
  mid: sc(MID),
  grade: sc(GRADE),
  floor2: sc(FLOOR2),
  plate: sc(PLATE),
  stories: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '双塔吊闸城门楼',
  nameEn: 'Twin-Turret Portcullis Gatehouse',
  shortName: 'twin_turret_portcullis_gatehouse',
  packId: 'pack_c1_buildings_civic_landmarks',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: sc(W), sy: sc(H), sz: sc(D) }),
  grade: sc(GRADE),
  plate: sc(PLATE),
  plan: Object.freeze([sc(A), sc(B), sc(C), sc(D_WALL)]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(14), y: 0, z: wz(30) }),
    max: Object.freeze({ x: wx(202), y: wy(178), z: wz(122) }),
  }),
  lore: '拱卫城垣要道的双八角塔吊闸城门楼，东西双塔底筑收分条石基座并设四向箭窗与垛口女儿墙，中段一层贯通宽阔石拱车马门洞并辅以双侧守卫值班室，二层绞盘控制厅内置锻铁升降吊闸栅门与卷筒机构。',
  tags: Object.freeze([
    'building',
    'civic',
    'landmark',
    'gatehouse',
    'portcullis',
    'twin_turret',
    'fortification',
    'empty_shell',
    'inlined_canonical',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * OLD_VS); // 3.9063m
const STORY2_H = round4((PLATE - 2 - FLOOR2) * OLD_VS); // 3.5938m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(37 * OLD_VS), // 2.8906m >= 2.0m
    heightM: round4(37 * OLD_VS), // 2.8906m >= 2.6m (arch apex 3.4375m)
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层贯通城门拱洞与双侧守卫室',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: wx(MID), z: wz(CZ) }),
      halfExtents: Object.freeze({ x: round4(46 * OLD_VS), z: round4(38 * OLD_VS) }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层吊闸绞盘控制厅与城墙回廊',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: wx(MID), z: wz(CZ) }),
      halfExtents: Object.freeze({ x: round4(46 * OLD_VS), z: round4(38 * OLD_VS) }),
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

const SOUTH_Z = wz(D_WALL + 8);
const SOUTH_APP_Z = wz(D_WALL + 18);
const NORTH_Z = wz(C - 8);
const NORTH_APP_Z = wz(C - 18);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_gatehouse_main_arch',
    actionId: 'pass_portcullis_gatehouse',
    role: 'door',
    contact: [wx(MID), 0, SOUTH_Z],
    approach: [wx(MID), 0, SOUTH_APP_Z],
    exit: [wx(MID), 0, SOUTH_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_west_guardroom_door',
    actionId: 'enter_west_guardroom',
    role: 'door',
    contact: [wx(74), 0, NORTH_Z],
    approach: [wx(74), 0, NORTH_APP_Z],
    exit: [wx(74), 0, NORTH_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_east_guardroom_door',
    actionId: 'enter_east_guardroom',
    role: 'door',
    contact: [wx(142), 0, NORTH_Z],
    approach: [wx(142), 0, NORTH_APP_Z],
    exit: [wx(142), 0, NORTH_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_portcullis_control',
    actionId: 'toggle_gatehouse_portcullis',
    role: 'control',
    contact: [wx(MID - 12), wy(FLOOR2), wz(102)],
    approach: [wx(MID - 12), wy(FLOOR2), wz(92)],
    exit: [wx(MID - 12), wy(FLOOR2), wz(92)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_winch_drum_control',
    actionId: 'crank_portcullis_winch_drum',
    role: 'control',
    contact: [wx(MID + 12), wy(FLOOR2), wz(102)],
    approach: [wx(MID + 12), wy(FLOOR2), wz(92)],
    exit: [wx(MID + 12), wy(FLOOR2), wz(92)],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_gatehouse_crest_plaque',
    actionId: 'read_gatehouse_city_crest',
    role: 'text',
    contact: [wx(MID - 24), 0, SOUTH_Z],
    approach: [wx(MID - 24), 0, SOUTH_APP_Z],
    exit: [wx(MID - 24), 0, SOUTH_APP_Z],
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
    node: 'gatehouse_iron_portcullis',
    label: '城门楼垂直升降锻铁吊闸栅门',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, -1, 0]),
    pivot: Object.freeze([wx(MID), wy(46), wz(112)]),
    amplitude: 2.9,
    speed: 0.65,
  }),
  Object.freeze({
    node: 'portcullis_winch_drum',
    label: '二层吊闸铁链绞盘卷筒',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([wx(MID), wy(60), wz(106)]),
    speed: 0.45,
  }),
]);
export const kineticParts = KINETIC_PARTS;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'gatehouse_main_carriage_arch',
      kind: 'door',
      socket: 'socket_gatehouse_main_arch',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gatehouse_west_guardroom_door',
      kind: 'door',
      socket: 'socket_west_guardroom_door',
      at: Object.freeze([wx(74), wy(FLOOR1_TOP), wz(C)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'gatehouse_east_guardroom_door',
      kind: 'door',
      socket: 'socket_east_guardroom_door',
      at: Object.freeze([wx(142), wy(FLOOR1_TOP), wz(C)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'gatehouse_portcullis_release',
      kind: 'control',
      socket: 'socket_portcullis_control',
      node: 'gatehouse_iron_portcullis',
      at: Object.freeze([wx(MID - 12), wy(FLOOR2 + 12), wz(106)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gatehouse_winch_drum_crank',
      kind: 'control',
      socket: 'socket_winch_drum_control',
      node: 'portcullis_winch_drum',
      at: Object.freeze([wx(MID + 12), wy(FLOOR2 + 12), wz(106)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gatehouse_heraldic_crest_text',
      kind: 'text',
      socket: 'socket_gatehouse_crest_plaque',
      at: Object.freeze([wx(MID), wy(64), wz(D_WALL + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function coursedAshlar(lowHex, highHex) {
  const lowP = paint('ashlar', lowHex); // semantic: stone
  const midP = paint('ashlar', shadeColorHex(highHex, 0.94)); // semantic: ashlar
  const highP = paint('ashlar', highHex); // semantic: ashlar
  return (x, y, z) => {
    const row = y >> 3;
    const col = (x + z + (row & 1 ? 8 : 0)) >> 4;
    const idx = (row + col) & 3;
    return (idx === 0 ? lowP : idx === 2 ? highP : midP)(x, y, z);
  };
}

function copperBand(baseHex) {
  const hiP = paint('metal', baseHex); // semantic: brass
  const loHex = shadeColorHex(baseHex, 0.91); // semantic: brass
  return (x, y, z) => ((y >> 2) & 1 ? hiP(x, y, z) : loHex);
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

function buildPortcullisChildMesh(effectiveCtx) {
  const name = 'gatehouse_iron_portcullis';
  const realPg = grid(sc(38), sc(16), sc(6), VS);
  const pg = makeScaledGrid(realPg);
  const iron = paint('metal', 0x262b32); // semantic: forged_metal
  const spike = paint('metal', 0x4c5561); // semantic: forged_metal

  // Heavy horizontal iron crossbars
  pg.box(1, 13, 2, 37, 15, 4, iron, 'forged_metal');
  pg.box(1, 7, 2, 37, 9, 4, iron, 'forged_metal');
  pg.box(1, 2, 2, 37, 4, 4, iron, 'forged_metal');
  // Vertical iron spear bars with pointed lower teeth
  for (let gx = 2; gx <= 36; gx += 4) {
    pg.box(gx, 1, 2, gx + 2, 15, 4, iron, 'forged_metal');
    pg.box(gx, 0, 2, gx + 1, 2, 4, spike, 'forged_metal');
  }

  const subHandle = finish(name, realPg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  // Stowed cleanly in upper arch pocket (y=46..62) so carriage tunnel (y=2..45) is 100% clear
  const tx = wx(MID);
  const ty = wy(47);
  const tz = wz(112);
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

function buildWinchDrumChildMesh(effectiveCtx) {
  const name = 'portcullis_winch_drum';
  const realWg = grid(sc(26), sc(12), sc(12), VS);
  const wg = makeScaledGrid(realWg);
  const oak = paint('timber', 0x5c3e26); // semantic: timber
  const iron = paint('metal', 0x2a3038); // semantic: forged_metal
  const brass = paint('metal', 0xc99c42); // semantic: brass

  // Horizontal timber chain drum & forged-iron axle
  wg.box(4, 3, 3, 22, 9, 9, oak);
  wg.box(1, 5, 5, 25, 7, 7, iron, 'forged_metal');
  // Twin iron ratchet wheels at drum ends
  wg.box(3, 1, 1, 5, 11, 11, iron, 'forged_metal');
  wg.box(21, 1, 1, 23, 11, 11, iron, 'forged_metal');
  // Brass crank handle bars
  wg.box(23, 4, 2, 25, 8, 10, brass, 'forged_metal');

  const subHandle = finish(name, realWg, effectiveCtx, {});
  const buffers = subHandle.object3D?.buffers ?? [];
  // Mounted inside Story 2 winch hall at y=58..70, z=106
  const tx = wx(MID);
  const ty = wy(58);
  const tz = wz(106);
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

function stampOctagonalTurret(g, tcx, tcz, { plinthStone, wallStone, floorStone, copperRoof, brassAccent }) {
  const octDist = (dx, dz) => Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));

  // Battered plinth (y=0..16, R=26..24) + octagonal shaft (y=16..128, R=23) + machicolation flare (y=128..140, R=25)
  for (let y = 0; y < 142; y += 2) {
    let outerR = 23;
    if (y < 8) outerR = 26;
    else if (y < 16) outerR = 24;
    else if (y >= 128) outerR = 25;
    const innerR = outerR - 5;
    const isFloorSlab = y === 0 || y === FLOOR2 - 2 || y === PLATE - 2 || y === 128;
    const mat = y < 16 ? plinthStone : wallStone;

    for (let dz = -outerR; dz <= outerR; dz += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const d = octDist(dx, dz);
        if (d > outerR) continue;
        if (isFloorSlab) {
          g.box(tcx + dx, y, tcz + dz, tcx + dx + 1, y + 2, tcz + dz + 1, d > innerR ? mat : floorStone);
        } else if (d > innerR) {
          // Crenellated merlons at y >= 134
          if (y >= 134 && (Math.abs(dx) % 8 < 3 || Math.abs(dz) % 8 < 3)) continue;
          g.box(tcx + dx, y, tcz + dz, tcx + dx + 1, y + 2, tcz + dz + 1, mat);
        }
      }
    }
  }

  // Carve cardinal arrow-slit embrasures on Story 1 (y=20..36) and Story 2 (y=68..86)
  for (const y0 of [20, 68]) {
    g.clearBox(tcx - 1, y0, tcz + 16, tcx + 1, y0 + 16, tcz + 26);
    g.clearBox(tcx - 1, y0, tcz - 26, tcx + 1, y0 + 16, tcz - 16);
    g.clearBox(tcx - 26, y0, tcz - 1, tcx - 16, y0 + 16, tcz + 1);
    g.clearBox(tcx + 16, y0, tcz - 1, tcx + 26, y0 + 16, tcz + 1);
  }

  // Conical octagonal verdigris-copper turret roof (y=142..172) & brass spire finial (y=172..178)
  for (let dy = 0; dy <= 28; dy += 2) {
    const r = Math.max(2, Math.round(24 * (1 - dy / 30)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = octDist(dx, dz);
        if (d <= r) {
          g.box(tcx + dx, 142 + dy, tcz + dz, tcx + dx + 1, 144 + dy, tcz + dz + 1, copperRoof);
        }
      }
    }
  }
  g.box(tcx - 2, 170, tcz - 2, tcx + 2, 174, tcz + 2, brassAccent, 'forged_metal');
  g.box(tcx, 174, tcz, tcx + 1, 178, tcz + 1, brassAccent, 'forged_metal');
}

function _buildRoomKitBase(idOrThree = entryId, ctx = {}) {
  if (idOrThree && typeof idOrThree === 'object' && !Array.isArray(idOrThree) && (typeof idOrThree.inspectGrid === 'function' || 'lodLevel' in idOrThree || 'layout' in idOrThree || 'lod' in idOrThree || Object.keys(idOrThree).length === 0)) { ctx = idOrThree; idOrThree = entryId; }
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const realG = grid(sc(W), sc(H), sc(D), VS);
  const g = makeScaledGrid(realG);

  // Per-voxel 0.0625m surface craft shaders (aligned to semantic_material_table.json)
  const plinthStone = shadeColorHex(0x636972, 1.0); // semantic: stone
  const wallStone = coursedAshlar(0x8a9099, 0xa5abb5); // semantic: ashlar
  const floorStone = 0x7a7f87; // semantic: ashlar
  const oakTimber = 0x5c3e26; // semantic: timber
  const forgedIron = paint('metal', 0x262b32); // semantic: forged_metal
  const copperRoof = copperBand(0x3f7562); // semantic: brass
  const brassAccent = paint('metal', 0xc99c42); // semantic: brass

  const glassSpecs = [];

  // 1. Central Gatehouse Keep ground slab & fortified curtain walls (x=54..162, z=C..D_WALL, y=0..PLATE)
  g.box(54, 0, C - 2, 162, FLOOR1_TOP, D_WALL + 2, plinthStone);
  g.box(58, 1, C + 2, 158, FLOOR1_TOP, D_WALL - 2, floorStone);

  const wallT = 5;
  // South & North gatehouse curtain walls
  g.box(54, 0, D_WALL - wallT, 162, PLATE, D_WALL, wallStone);
  g.box(54, 0, C, 162, PLATE, C + wallT, wallStone);
  // Inner guardroom partition walls flanking the central carriage tunnel (x=86..90 and x=126..130)
  g.box(85, FLOOR1_TOP, C + wallT, 89, FLOOR2, D_WALL - wallT, wallStone);
  g.box(127, FLOOR1_TOP, C + wallT, 131, FLOOR2, D_WALL - wallT, wallStone);

  // Story 2 Winch Control Hall floor slab (y=52..54) & Battlement roof deck (y=100..102)
  g.box(58, FLOOR2 - 2, C + wallT, 158, FLOOR2, D_WALL - wallT, oakTimber);
  g.box(56, PLATE - 2, C, 160, PLATE, D_WALL, floorStone);

  // 2. Twin Flanking Octagonal Barbican Turrets (grounded flush on Y = 0)
  stampOctagonalTurret(g, 42, CZ, { plinthStone, wallStone, floorStone, copperRoof, brassAccent });
  stampOctagonalTurret(g, 174, CZ, { plinthStone, wallStone, floorStone, copperRoof, brassAccent });

  // 3. Machicolation Corbels & Crenellated Battlements along central curtain parapet (y=98..114)
  g.box(56, PLATE - 2, D_WALL - 2, 160, PLATE + 3, D_WALL + 3, plinthStone);
  g.box(56, PLATE - 2, C - 3, 160, PLATE + 3, C + 2, plinthStone);
  // Merlons along south & north parapets
  for (let mx = 62; mx <= 152; mx += 10) {
    g.box(mx, PLATE + 3, D_WALL, mx + 6, PLATE + 12, D_WALL + 3, wallStone);
    g.box(mx, PLATE + 3, C - 3, mx + 6, PLATE + 12, C, wallStone);
  }
  // Machicolation stone corbel teeth under the south parapet overhang
  for (let cx = 64; cx <= 152; cx += 8) {
    g.box(cx, PLATE - 6, D_WALL, cx + 3, PLATE - 2, D_WALL + 2, plinthStone);
  }

  // 4. Story 2 Glazed Watch Windows on South & North Curtain Facades (high above ground portals)
  for (const [wallZ, inwardSign] of [
    [D_WALL, -1],
    [C, 1],
  ]) {
    for (const wxCenter of [74, 142]) {
      const z0 = Math.min(wallZ - inwardSign * 1, wallZ + inwardSign * 6);
      const z1 = Math.max(wallZ - inwardSign * 1, wallZ + inwardSign * 6);
      g.clearBox(wxCenter - 6, FLOOR2 + 12, z0, wxCenter + 6, FLOOR2 + 30, z1);
      g.box(wxCenter - 8, FLOOR2 + 10, wallZ - 1, wxCenter + 8, FLOOR2 + 12, wallZ + 1, plinthStone);
      g.box(wxCenter, FLOOR2 + 12, wallZ + inwardSign, wxCenter, FLOOR2 + 30, wallZ + inwardSign, forgedIron, 'forged_metal');
      glassSpecs.push({
        position: [wx(wxCenter + 0.5), wy(FLOOR2 + 21), wz(wallZ + inwardSign * 2 + 0.5)],
        size: [round4(13 * OLD_VS), round4(18 * OLD_VS)],
        rotation: [0, 0, 0],
        tint: 0xc4d8e4,
      });
    }
  }

  // Heraldic city-crest bronze-and-stone gate plaque above south carriage arch (y=58..70, z=D_WALL..D_WALL+2)
  g.box(MID - 10, 58, D_WALL, MID + 10, 70, D_WALL + 2, plinthStone);
  g.box(MID - 7, 60, D_WALL + 1, MID + 7, 68, D_WALL + 3, brassAccent, 'forged_metal');

  // 5. Rear Courtyard Rampart Staircase from Story 1 to Story 2 (east inner corner, x=134..148, z=C+6..C+56)
  for (let s = 0; s < 26; s += 1) {
    const sy = FLOOR1_TOP + s * 2;
    const sz = C + 56 - s * 2;
    g.box(134, sy, sz, 148, sy + 2, sz + 3, plinthStone);
  }
  g.clearBox(133, FLOOR2 - 2, C + 6, 149, FLOOR2 + 18, C + 32);

  // 6. CRITICAL: Carve 100% Unobstructed Through-Going Carriage Arch & Guardroom Doorways via g.clearBox
  // Central vaulted carriage tunnel: width = 37 cells (2.8906m >= 2.0m), rect height = 37 cells (2.8906m >= 2.6m)
  g.clearBox(MID - 18, FLOOR1_TOP, C - 10, MID + 18, 38, D_WALL + 10);
  // Semicircular vaulted arch crown (y=38..45)
  for (let dx = -18; dx <= 18; dx += 1) {
    const t = dx / 18;
    const archY = 38 + Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 7);
    g.clearBox(MID + dx, 38, C - 10, MID + dx, archY, D_WALL + 10);
  }
  // Carved stone arch voussoir ring strictly outside the cleared carriage arch on South & North faces
  for (let dx = -20; dx <= 20; dx += 1) {
    const t = Math.min(1, Math.abs(dx) / 20);
    const outerY = 39 + Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 8);
    g.box(MID + dx, outerY, D_WALL, MID + dx + 1, outerY + 2, D_WALL + 2, plinthStone);
    g.box(MID + dx, outerY, C - 2, MID + dx + 1, outerY + 2, C, plinthStone);
  }
  // Portcullis drop slot carved into Story 2 floor directly above the carriage tunnel
  g.clearBox(MID - 18, 46, 110, MID + 18, FLOOR2 + 2, 114);

  // Unobstructed rear courtyard doorways into West & East Guardrooms (16 cells = 1.25m wide x 28 cells = 2.1875m tall)
  g.clearBox(66, FLOOR1_TOP, C - 6, 82, 30, C + 8);
  g.clearBox(134, FLOOR1_TOP, C - 6, 150, 30, C + 8);
  // Interior doorways connecting West & East Guardrooms to the central carriage arch & turrets
  g.clearBox(84, FLOOR1_TOP, 70, 91, 30, 86);
  g.clearBox(125, FLOOR1_TOP, 70, 132, 30, 86);
  g.clearBox(56, FLOOR1_TOP, 70, 68, 30, 84);
  g.clearBox(148, FLOOR1_TOP, 70, 160, 30, 84);
  g.clearBox(56, FLOOR2, 70, 68, FLOOR2 + 28, 84);
  g.clearBox(148, FLOOR2, 70, 160, FLOOR2 + 28, 84);

  // Track B ArchitecturalRelief carved arch rings & flanking stepped piers on real 0.0625m grid
  const wfSouth = wallFrame(realG, 'front', sc(D_WALL) + 1);
  const wfNorth = wallFrame(realG, 'rear', sc(C));
  for (const wf of [wfSouth, wfNorth]) {
    archRing(wf, {
      center: sc(MID),
      spring: sc(38),
      radius: sc(18),
      thickness: 6,
      depth: 5,
      stone: plinthStone,
      joint: forgedIron,
      key: brassAccent,
    });
    for (const px of [MID - 24, MID + 24]) {
      steppedPier(wf, {
        center: sc(px),
        base: 0,
        spring: sc(PLATE) - 4,
        half: 4,
        stone: plinthStone,
        trim: wallStone,
      });
    }
  }

  // 7. Four forged-iron defense banner crossbars on the twin octagonal turrets
  const bannerAnchors = [
    { x: 34, y: 94, z: CZ + 26, tint: 0x8f2822, w: 0.9, h: 2.3 },
    { x: 50, y: 94, z: CZ + 26, tint: 0x29466b, w: 0.9, h: 2.3 },
    { x: 166, y: 94, z: CZ + 26, tint: 0x29466b, w: 0.9, h: 2.3 },
    { x: 182, y: 94, z: CZ + 26, tint: 0x8f2822, w: 0.9, h: 2.3 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 4, b.y, b.z - 2, b.x + 4, b.y + 1, b.z + 1, forgedIron, 'forged_metal');
  }

  ctx.inspectGrid?.(realG, 'root');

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
        id: `gatehouse_banner_${idx + 1}`,
        position: Object.freeze([wx(b.x), wy(b.y) - b.h * 0.5, wz(b.z + 1)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
      })
    )
  );

  const handle = finish(buildId, realG, effectiveCtx, {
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

  // Attach real named movable child meshes for portcullis grate and winch drum
  const portcullisChild = buildPortcullisChildMesh(effectiveCtx);
  const winchDrumChild = buildWinchDrumChildMesh(effectiveCtx);

  handle.object3D.children = [portcullisChild, winchDrumChild];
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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.625,14,7.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.489,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.992,0,0],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.992,3.7333,0],"yaw":0,"sizeM":[3.27,3.9333,0.99],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.489,0,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.489,3.7333,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.7333,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.992,"z":0,"hx":3.2205,"hz":2.775,"floorY":0,"ceiling":3.5533},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":3.2405,"z":-1.2865,"hx":2.972,"hz":1.4885,"floorY":0,"ceiling":3.5533},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":3.2405,"z":1.5085,"hx":2.972,"hz":1.2665,"floorY":0,"ceiling":3.5533},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.992,"z":0,"hx":3.2205,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":3.2405,"z":0,"hx":2.972,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-2.992,"z":0,"hx":3.2205,"hz":2.775,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":3.2405,"z":0,"hx":2.972,"hz":2.775,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.0597,0,-1.2865],[1.4573,0,-1.2865]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[3.2405,0,-0.3934],[3.2405,0,0.7486]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.0597,3.7333,0],[1.4573,3.7333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-1.0597,7.4666,0],[1.4573,7.4666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.992,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[3.2405,0,-1.2865]},{"id":"target_f0_armory_store","kind":"room","at":[3.2405,0,1.5085]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.992,3.7333,0]},{"id":"target_f1_captain_office","kind":"room","at":[3.2405,3.7333,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-2.992,7.4666,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[3.2405,7.4666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-3.489,"z":0,"hx":2.7235,"hz":2.775,"floorY":0,"ceiling":3.5533},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.7435,"z":-1.5085,"hx":3.469,"hz":1.2665,"floorY":0,"ceiling":3.5533},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.7435,"z":1.2865,"hx":3.469,"hz":1.4885,"floorY":0,"ceiling":3.5533},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-3.489,"z":0,"hx":2.7235,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.7435,"z":0,"hx":3.469,"hz":2.775,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-3.489,"z":0,"hx":2.7235,"hz":2.775,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":2.7435,"z":0,"hx":3.469,"hz":2.775,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.8549,0,-1.5085],[0.6621,0,-1.5085]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.7435,0,-0.7486],[2.7435,0,0.3934]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.8549,3.7333,0],[0.6621,3.7333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-1.8549,7.4666,0],[0.6621,7.4666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-3.489,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.7435,0,-1.5085]},{"id":"target_f0_armory_store","kind":"room","at":[2.7435,0,1.2865]},{"id":"target_f1_watch_deck","kind":"room","at":[-3.489,3.7333,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.7435,3.7333,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-3.489,7.4666,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[2.7435,7.4666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

// --- Preserved canonical v1 exports (BLD-UNI-MERGE18-INLINE) ---
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.8672},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.9672},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.8672},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.534,"y":0,"z":-0.0176},"yaw":3.1416},"contactLocal":{"position":{"x":-1.534,"y":0,"z":-0.7676},"yaw":3.1416},"exitLocal":{"position":{"x":-1.534,"y":0,"z":-0.0176},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.534,"y":0,"z":-0.2211},"yaw":3.1416},"contactLocal":{"position":{"x":1.534,"y":0,"z":-0.9211},"yaw":3.1416},"exitLocal":{"position":{"x":1.534,"y":0,"z":-0.2211},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);

export const furnishingMeta = Object.freeze({ interactionSockets });
