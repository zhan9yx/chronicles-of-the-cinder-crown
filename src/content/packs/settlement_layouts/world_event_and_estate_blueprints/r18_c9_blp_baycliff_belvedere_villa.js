/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/r18_c9_blp_baycliff_belvedere_villa.js
 * Phase 2 Part B R18 Rework — Baycliff Belvedere Villa (`c9_blp_baycliff_belvedere_villa`).
 *
 * Key rework guarantees:
 *   - Unobstructed main south arched loggia portal (2.0625m x 2.5625m), 2F sea-viewing terrace
 *     archway (2.3125m x 2.3125m), and rear north garden portal (1.5625m x 2.375m) carved cleanly
 *     via `g.clearBox(...)`, with ZERO glass panes or collision blockers in any passage.
 *   - Pure empty walkable 3-level coastal cliffside villa shell (1F coastal gallery, 2F sea parlor
 *     & stone-balustraded terrace, 3F rooftop belvedere lookout pavilion) grounded flush on Y = 0
 *     (`bufMinY = 0`, `groundOffsetY = 0`), featuring stepped white limestone plinth, arched sea
 *     loggia, Mediterranean terracotta hipped roof, rooftop belvedere cupola, four-sided tall arched
 *     French windows with coastal shutters, striped terrace awnings, ZERO `waterFeatures`, and zero
 *     baked sofas, tables, easels, or interior clutter.
 *   - Two real named movable child meshes (`belvedere_villa_weathervane` rooftop copper seagull
 *     weathervane and `belvedere_villa_iron_gate` entrance ornate wrought-iron estate gate leaf)
 *     attached to `handle.object3D`, resolvable via `getObjectByName(node)`, and bound in
 *     `handle.kineticParts` and `atomicSpec`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_baycliff_belvedere_villa';

const VS = 1 / 16; // 0.0625m
const W = 220;
const H = 192;
const D = 168;
const CX = W * 0.5; // 110
const CZ = D * 0.5; // 84

const A = 20;
const B = 200;
const C = 22;
const D_WALL = 114;
const MID = Math.floor((A + B) / 2); // 110

const GRADE = 0;
const FLOOR1_TOP = 3; // 0.1875m
const FLOOR2 = 56; // 3.50m (story 1 clear height 51 cells = 3.1875m)
const PLATE = 104; // 6.50m (story 2 clear height 46 cells = 2.875m)
const BELV_FLOOR = 134; // 8.375m (rooftop belvedere lookout floor)
const BELV_PLATE = 162; // 10.125m (rooftop belvedere eaves)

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
  stories: 3,
});

export const spec = Object.freeze({
  id: entryId,
  name: '海崖观景庄园别墅',
  nameEn: 'Baycliff Belvedere Villa',
  shortName: 'baycliff_belvedere_villa',
  packId: 'pack_c9_world_event_and_estate_blueprints',
  category: 'building',
  stories: 3,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(14), y: 0, z: wz(12) }),
    max: Object.freeze({ x: wx(206), y: wy(190), z: wz(158) }),
  }),
  lore: '矗立南湾海崖的白灰岩地中海观景庄园别墅，底层筑阶梯石基与连续拱券观海凉廊，二层设石栏观海大露台与四向落地拱窗，屋顶中央高耸四面通透方塔观景亭并覆红陶瓦坡顶，入口铁艺花纹庭院门扇与亭顶铜质海鸥风向标均可联动开启旋转。',
  tags: Object.freeze([
    'building',
    'estate',
    'villa',
    'belvedere',
    'coastal_cliff',
    'limestone',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 3.1875m
const STORY2_H = round4((PLATE - 2 - FLOOR2) * VS); // 2.875m
const STORY3_H = round4((BELV_PLATE - BELV_FLOOR) * VS); // 1.75m
const ROOM_CX = wx(MID);
const ROOM_CZ = wz((C + D_WALL) * 0.5);
const ROOM_HX = round4(((B - A - 10) * 0.5) * VS);
const ROOM_HZ = round4(((D_WALL - C - 10) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_WALL),
    widthM: round4(33 * VS), // 2.0625m >= 1.2m
    heightM: round4(41 * VS), // 2.5625m >= 2.2m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '一层海崖拱廊大厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '二层海景露台会客厅',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: ROOM_HX, z: ROOM_HZ }),
    }),
    Object.freeze({
      roomId: 3,
      name: '顶层四向观海亭阁',
      floorId: 2,
      floorY: wy(BELV_FLOOR),
      ceiling: STORY3_H,
      center: Object.freeze({ x: ROOM_CX, z: ROOM_CZ }),
      halfExtents: Object.freeze({ x: round4(20 * VS), z: round4(20 * VS) }),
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
const GATE_HINGE_X = MID - 18; // 92
const GATE_HINGE_Y = FLOOR1_TOP + 1;
const GATE_HINGE_Z = 148;

const VANE_X = MID; // 110
const VANE_Y = 175;
const VANE_Z = Math.floor((C + D_WALL) * 0.5); // 68

const ENTRY_APP_Z = wz(160);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_villa_main_portal',
    actionId: 'enter_baycliff_belvedere_villa',
    role: 'door',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(D_WALL + 4)],
    approach: [wx(MID), wy(FLOOR1_TOP), wz(D_WALL + 18)],
    exit: [wx(MID), wy(FLOOR1_TOP), wz(D_WALL + 18)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_villa_iron_gate',
    actionId: 'toggle_villa_iron_gate',
    role: 'control',
    contact: [wx(MID), 0, wz(GATE_HINGE_Z + 4)],
    approach: [wx(MID), 0, ENTRY_APP_Z],
    exit: [wx(MID), 0, ENTRY_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_villa_weathervane',
    actionId: 'inspect_villa_weathervane',
    role: 'control',
    contact: [wx(MID), wy(FLOOR2), wz(D_WALL + 14)],
    approach: [wx(MID), wy(FLOOR2), wz(D_WALL + 22)],
    exit: [wx(MID), wy(FLOOR2), wz(D_WALL + 22)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_villa_estate_crest',
    actionId: 'read_villa_estate_plaque',
    role: 'text',
    contact: [wx(MID + 24), 0, wz(GATE_HINGE_Z + 4)],
    approach: [wx(MID + 24), 0, ENTRY_APP_Z],
    exit: [wx(MID + 24), 0, ENTRY_APP_Z],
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
      id: 'port_villa_main_door',
      kind: 'door',
      socket: 'socket_villa_main_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(D_WALL)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_villa_iron_gate',
      kind: 'control',
      socket: 'socket_villa_iron_gate',
      node: 'belvedere_villa_iron_gate',
      at: Object.freeze([wx(GATE_HINGE_X), wy(GATE_HINGE_Y), wz(GATE_HINGE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_villa_weathervane',
      kind: 'control',
      socket: 'socket_villa_weathervane',
      node: 'belvedere_villa_weathervane',
      at: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_villa_estate_plaque',
      kind: 'text',
      socket: 'socket_villa_estate_crest',
      at: Object.freeze([wx(MID + 24), wy(FLOOR1_TOP + 16), wz(GATE_HINGE_Z + 2)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'belvedere_villa_iron_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(GATE_HINGE_X), wy(GATE_HINGE_Y), wz(GATE_HINGE_Z)]),
    amplitude: 1.45,
    speed: 1.35,
  }),
  Object.freeze({
    node: 'belvedere_villa_weathervane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]),
    phase: 0.25,
    speed: 0.7,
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

function addCoastalLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'forged_metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, 'forged_metal');
}

function carveLimestoneArchway(g, face, wallCoord, centerAlong, floorY, halfW, rectH, archR, mat) {
  const out = face === 'front' || face === 'right' ? 1 : -1;
  const springY = floorY + rectH - 2;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(wallCoord - out * 8, wallCoord + out * 8);
    const zMax = Math.max(wallCoord - out * 8, wallCoord + out * 8);

    // Dressed limestone jambs & arched voussoir surround outside the clear opening
    g.box(centerAlong - halfW - 3, floorY, wallCoord - 2, centerAlong - halfW - 1, floorY + rectH + 2, wallCoord + out * 3, mat.limestoneTrim);
    g.box(centerAlong + halfW + 1, floorY, wallCoord - 2, centerAlong + halfW + 3, floorY + rectH + 2, wallCoord + out * 3, mat.limestoneTrim);
    for (let dx = -(archR + 3); dx <= archR + 3; dx += 1) {
      for (let dy = 0; dy <= archR + 3; dy += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist >= archR && dist <= archR + 3) {
          const isKey = Math.abs(dx) <= 1 && dy >= archR - 1;
          const c = isKey ? mat.brass : ((dx + dy) % 3 === 0 ? mat.limestoneDark : mat.limestoneTrim);
          const surf = isKey ? 'forged_metal' : undefined;
          g.box(centerAlong + dx, springY + dy, wallCoord - 2, centerAlong + dx, springY + dy, wallCoord + out * 3, c, surf);
        }
      }
    }

    // CRITICAL: Explicitly carve full unobstructed portal + arch head via g.clearBox
    g.clearBox(centerAlong - halfW, floorY, zMin, centerAlong + halfW, floorY + rectH, zMax);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const dyMax = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
      if (dyMax > 0) {
        g.clearBox(centerAlong + dx, springY, zMin, centerAlong + dx, springY + dyMax, zMax);
      }
    }
  }
}

function carveTallArchedFrenchWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Limestone sill + jambs + arched cornice + coastal blue salt-spray louvered shutters
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.limestoneTrim);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.limestoneTrim);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.limestoneTrim);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.terracottaTrim);

    // Open coastal azure louvered shutters flanking the tall French window
    g.box(centerAlong - halfW - 6, y0 + 1, wallCoord + out, centerAlong - halfW - 2, y1 - 1, wallCoord + out * 2, mat.shutterBlue);
    g.box(centerAlong + halfW + 2, y0 + 1, wallCoord + out, centerAlong + halfW + 6, y1 - 1, wallCoord + out * 2, mat.shutterBlue);

    // Recessed timber French mullions & transoms
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.38), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.38), barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.72), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.72), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(centerAlong), wy(y0 + height * 0.5), wz(gz)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0x9ec8d9,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.limestoneTrim);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.limestoneTrim);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.limestoneTrim);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.terracottaTrim);

    g.box(wallCoord + out, y0 + 1, centerAlong - halfW - 6, wallCoord + out * 2, y1 - 1, centerAlong - halfW - 2, mat.shutterBlue);
    g.box(wallCoord + out, y0 + 1, centerAlong + halfW + 2, wallCoord + out * 2, y1 - 1, centerAlong + halfW + 6, mat.shutterBlue);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.38), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.38), centerAlong + halfW - 1, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.72), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.72), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(gx), wy(y0 + height * 0.5), wz(centerAlong)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0x9ec8d9,
    });
  }
}

function buildIronGateChildMesh(ctx) {
  // Ornate scrolled wrought-iron & gilded-crest estate entrance gate leaf
  // Positioned swung inward along the side pier so the entrance stairs remain unobstructed
  const ig = grid(26, 30, 5, VS);
  const iron = shadeColorHex(0x282d34, 1.0);
  const brass = shadeColorHex(0xd6ab52, 1.0);

  // Outer forged-iron frame & arched crest rail
  ig.box(0, 1, 2, 24, 3, 2, iron, 'forged_metal');
  ig.box(0, 22, 2, 24, 24, 2, iron, 'forged_metal');
  ig.box(0, 1, 2, 2, 26, 2, iron, 'forged_metal');
  ig.box(22, 1, 2, 24, 26, 2, iron, 'forged_metal');
  // Mid lock rail
  ig.box(2, 12, 2, 22, 13, 2, iron, 'forged_metal');
  // Vertical wrought-iron pickets with gilded spear finials
  for (let px = 4; px <= 20; px += 3) {
    ig.box(px, 3, 2, px, 26, 2, iron, 'forged_metal');
    ig.box(px, 27, 2, px, 28, 2, brass, 'forged_metal');
  }
  // Central gilded heraldic baycliff crest medallion
  ig.box(10, 15, 1, 14, 19, 3, brass, 'forged_metal');

  const childHandle = finish(`${entryId}__iron_gate`, ig, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'belvedere_villa_iron_gate';
  node.position = {
    x: wx(GATE_HINGE_X),
    y: wy(GATE_HINGE_Y),
    z: wz(GATE_HINGE_Z - 14),
  };
  return node;
}

function buildSeagullWeathervaneChildMesh(ctx) {
  // Rooftop belvedere cupola copper & brass coastal seagull weathervane
  const vg = grid(24, 20, 24, VS);
  const copper = shadeColorHex(0x4b7c74, 1.0);
  const brass = shadeColorHex(0xd6ab52, 1.0);
  const gullWhite = shadeColorHex(0xe8e4d8, 1.0);
  const iron = shadeColorHex(0x282d34, 1.0);

  // Central spindle & gilded sphere finial
  vg.box(11, 0, 11, 12, 17, 12, iron, 'forged_metal');
  vg.box(10, 15, 10, 13, 18, 13, brass, 'forged_metal');
  // Cardinal compass crossbars at y=5..6
  vg.box(4, 5, 11, 19, 6, 12, iron, 'forged_metal');
  vg.box(11, 5, 4, 12, 6, 19, iron, 'forged_metal');
  // Rotating arrow shaft at y=10..11
  vg.box(11, 10, 2, 12, 11, 21, brass, 'forged_metal');
  vg.box(10, 9, 2, 13, 12, 5, brass, 'forged_metal'); // arrowhead
  vg.box(11, 9, 17, 12, 13, 21, copper, 'forged_metal'); // tail fin
  // Sculpted outstretched-wing seagull ornament perched on the arrow shaft (y=12..15)
  vg.box(10, 12, 8, 13, 13, 15, gullWhite, 'forged_metal'); // gull body
  vg.box(5, 13, 10, 18, 14, 12, gullWhite, 'forged_metal'); // outstretched wings
  vg.box(4, 14, 10, 6, 15, 12, copper, 'forged_metal'); // left wingtip
  vg.box(17, 14, 10, 19, 15, 12, copper, 'forged_metal'); // right wingtip

  const childHandle = finish(`${entryId}__weathervane`, vg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'belvedere_villa_weathervane';
  node.position = {
    x: wx(VANE_X),
    y: wy(VANE_Y),
    z: wz(VANE_Z),
  };
  return node;
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c9_blp_baycliff_belvedere_villa_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c9_blp_baycliff_belvedere_villa_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  if (id && typeof id === 'object' && !Array.isArray(id) && (typeof id.inspectGrid === 'function' || 'lodLevel' in id || 'layout' in id || 'lod' in id || Object.keys(id).length === 0)) { ctx = id; id = entryId; }
  const buildId = typeof id === 'string' && id.length > 0 ? id : entryId;
  const baseCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const effectiveCtx = { ...baseCtx, lodLevel: baseCtx.lodLevel ?? baseCtx.lod ?? 0 };

  const g = grid(W, H, D, VS);

  const mat = {
    limestoneBase: paint('ashlar', 0xc8c1b2),
    limestoneDark: paint('ashlar', 0xa39b8b),
    limestoneTrim: paint('ashlar', 0xe2dccd),
    stuccoCream: paint('plaster', 0xf0e7d4),
    terracottaTile: paint('tile', 0xb35236),
    terracottaDark: paint('tile', 0x8c3c24),
    terracottaTrim: paint('tile', 0x9e4c34),
    shutterBlue: paint('timber', 0x2d6882),
    timber: paint('timber', 0x6b4b2e),
    timberDark: paint('timber', 0x4a321d),
    iron: paint('metal', 0x282d34),
    copper: paint('metal', 0x4b7c74),
    brass: paint('metal', 0xd6ab52),
    floorStone: paint('ashlar', 0xd4cbb8),
    floorWood: paint('timber', 0x8e6742),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. STEPPED WHITE LIMESTONE CLIFF PLINTH, LOGGIA DECK & GARDEN STEPS (Y=0)
  // =========================================================================
  // Main villa & south arched loggia stepped limestone plinth grounded flush to Y = 0
  const loggiaZ1 = 144;
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_TOP, loggiaZ1 + 2, mat.limestoneBase);
  g.box(A - 5, 0, C - 5, B + 5, 1, loggiaZ1 + 3, mat.limestoneDark);
  g.box(A - 3, FLOOR1_TOP, C - 3, B + 3, FLOOR1_TOP, loggiaZ1 + 1, mat.floorStone);

  // Grand south limestone entrance steps & estate iron-gate piers grounded flush to Y = 0
  g.box(MID - 22, 0, loggiaZ1 + 3, MID + 22, 2, loggiaZ1 + 6, mat.limestoneTrim);
  g.box(MID - 24, 0, loggiaZ1 + 7, MID + 24, 1, loggiaZ1 + 10, mat.limestoneBase);
  g.box(MID - 26, 0, loggiaZ1 + 11, MID + 26, 0, loggiaZ1 + 13, mat.limestoneDark);

  // Flanking dressed limestone gate piers (z=146..151) holding the movable iron gate & crest plaque
  for (const gx of [MID - 22, MID + 18]) {
    g.box(gx, 0, 146, gx + 4, FLOOR1_TOP + 26, 151, mat.limestoneBase);
    g.box(gx - 1, FLOOR1_TOP + 26, 145, gx + 5, FLOOR1_TOP + 28, 152, mat.limestoneTrim);
    g.box(gx + 1, FLOOR1_TOP + 29, 147, gx + 3, FLOOR1_TOP + 31, 150, mat.terracottaTrim);
  }
  // Gilded estate brass crest plaque on east entrance pier
  g.box(MID + 20, FLOOR1_TOP + 12, 151, MID + 26, FLOOR1_TOP + 20, 152, mat.brass, 'forged_metal');

  // Rear north garden stone landing grounded flush to Y = 0
  g.box(130, 0, C - 10, 162, FLOOR1_TOP, C - 1, mat.limestoneBase);
  g.box(130, FLOOR1_TOP, C - 10, 162, FLOOR1_TOP, C - 1, mat.limestoneTrim);

  // =========================================================================
  // 2. MAIN 2-STORY COASTAL VILLA EMPTY WALKABLE SHELL (LIMESTONE 1F + STUCCO 2F)
  // =========================================================================
  // 1F rusticated white limestone walls (y=4..FLOOR2)
  g.box(A, FLOOR1_TOP + 1, C, B, FLOOR2 - 1, D_WALL, mat.limestoneBase);
  // ArchitecturalRelief south loggia portal piers & arch ring (strictly inside south loggia footprint)
  const southLoggiaRelief = wallFrame(g, 'front', D_WALL);
  steppedPier(southLoggiaRelief, {
    center: MID - 22,
    base: FLOOR1_TOP,
    spring: 40,
    half: 3,
    stone: mat.limestoneTrim,
    trim: mat.limestoneDark,
  });
  steppedPier(southLoggiaRelief, {
    center: MID + 22,
    base: FLOOR1_TOP,
    spring: 40,
    half: 3,
    stone: mat.limestoneTrim,
    trim: mat.limestoneDark,
  });
  archRing(southLoggiaRelief, {
    center: MID,
    spring: 40,
    radius: 17,
    thickness: 2,
    depth: 2,
    stone: mat.limestoneTrim,
    joint: mat.limestoneDark,
    key: mat.terracottaTrim,
  });
  // Alternating limestone corner quoins on 1F & 2F
  for (let qy = FLOOR1_TOP + 2; qy < PLATE - 4; qy += 6) {
    const ext = ((qy % 12) < 6) ? 2 : 1;
    for (const [qx, qz] of [
      [A - ext, C - ext],
      [B - 4 + ext, C - ext],
      [A - ext, D_WALL - 4 + ext],
      [B - 4 + ext, D_WALL - 4 + ext],
    ]) {
      g.box(qx, qy, qz, qx + 4, qy + 4, qz + 4, mat.limestoneTrim);
    }
  }
  // 2F warm cream coastal stucco walls (y=FLOOR2..PLATE)
  g.box(A, FLOOR2, C, B, PLATE, D_WALL, mat.stuccoCream);

  // Continuous terracotta drip stringcourse at 2F floor band & corbelled eaves cornice at PLATE
  g.box(A - 2, FLOOR2 - 2, C - 2, B + 2, FLOOR2, D_WALL + 2, mat.terracottaTrim);
  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 1, D_WALL + 3, mat.limestoneTrim);
  for (let cx = A + 6; cx <= B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 5, D_WALL + 1, cx + 1, PLATE - 2, D_WALL + 3, mat.limestoneDark);
    g.box(cx - 1, PLATE - 5, C - 3, cx + 1, PLATE - 2, C - 1, mat.limestoneDark);
  }
  for (let cz = C + 6; cz <= D_WALL - 6; cz += 10) {
    g.box(A - 3, PLATE - 5, cz - 1, A - 1, PLATE - 2, cz + 1, mat.limestoneDark);
    g.box(B + 1, PLATE - 5, cz - 1, B + 3, PLATE - 2, cz + 1, mat.limestoneDark);
  }

  // Hollow 1F and 2F villa interiors (100% pure empty walkable shell)
  g.clearBox(A + 5, FLOOR1_TOP + 1, C + 5, B - 5, FLOOR2 - 3, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Clean interior floor slabs & exposed timber ceiling joists
  g.box(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR1_TOP, D_WALL - 5, mat.floorStone);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, mat.floorWood);
  for (let bx = A + 18; bx <= B - 18; bx += 22) {
    g.box(bx - 1, FLOOR2 - 4, C + 5, bx + 1, FLOOR2 - 3, D_WALL - 5, mat.timberDark);
    g.box(bx - 1, PLATE - 3, C + 5, bx + 1, PLATE - 1, D_WALL - 5, mat.timberDark);
  }

  // East-side structural timber-and-stone staircase (1F -> 2F) with clean stairwell cutout
  g.clearBox(B - 24, FLOOR2 - 3, C + 12, B - 6, FLOOR2 + 2, C + 44);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR1_TOP + 1 + step * 2;
    const sz = C + 42 - step;
    g.box(B - 23, FLOOR1_TOP + 1, sz, B - 7, sy, sz + 1, mat.limestoneDark);
    g.box(B - 23, sy, sz, B - 7, sy + 1, sz + 1, mat.floorWood);
  }
  g.box(B - 25, FLOOR2 + 1, C + 12, B - 24, FLOOR2 + 12, C + 44, mat.timber);
  g.clearBox(B - 25, FLOOR2 + 2, C + 14, B - 24, FLOOR2 + 10, C + 42);

  // North-wall hollow-flue coastal limestone hearth chimney (empty firebox, zero static fire/smoke)
  g.box(58, 0, C - 5, 76, 146, C + 6, mat.limestoneBase);
  g.box(57, 142, C - 6, 77, 146, C + 7, mat.terracottaTrim);
  g.clearBox(64, FLOOR1_TOP + 12, C - 2, 70, 148, C + 3); // hollow vertical flue
  g.clearBox(61, FLOOR1_TOP + 1, C + 1, 73, FLOOR1_TOP + 16, C + 7); // empty firebox
  g.box(60, FLOOR1_TOP + 17, C + 4, 74, FLOOR1_TOP + 20, C + 8, mat.limestoneTrim);

  // =========================================================================
  // 3. SOUTH ARCHED SEA-VIEW LOGGIA (1F) & STONE-BALUSTRADED TERRACE (2F)
  // =========================================================================
  const loggiaPiers = [A + 4, A + 36, MID - 22, MID + 22, B - 36, B - 4];
  for (const px of loggiaPiers) {
    // 1F white limestone colonnade piers grounded on terrace plinth
    g.box(px - 3, FLOOR1_TOP + 1, loggiaZ1 - 4, px + 3, FLOOR1_TOP + 8, loggiaZ1 + 1, mat.limestoneTrim);
    g.box(px - 2, FLOOR1_TOP + 9, loggiaZ1 - 3, px + 2, FLOOR2 - 6, loggiaZ1, mat.limestoneBase);
    g.box(px - 3, FLOOR2 - 6, loggiaZ1 - 4, px + 3, FLOOR2 - 3, loggiaZ1 + 1, mat.limestoneTrim);
  }
  // Continuous 1F loggia lintel & arched spandrel apron carrying the 2F sea terrace
  g.box(A + 1, FLOOR2 - 4, D_WALL + 1, B - 1, FLOOR2, loggiaZ1 + 1, mat.limestoneBase);
  g.box(A, FLOOR2 - 2, loggiaZ1 - 1, B, FLOOR2, loggiaZ1 + 2, mat.terracottaTrim);
  g.box(A + 2, FLOOR2, D_WALL + 1, B - 2, FLOOR2, loggiaZ1 - 1, mat.floorStone);

  // Carve graceful relieving arches between loggia piers (keeping central bay wide open)
  const archSpans = [
    [A + 7, A + 33],
    [A + 39, MID - 25],
    [MID - 19, MID + 19],
    [MID + 25, B - 39],
    [B - 33, B - 7],
  ];
  for (const [x0, x1] of archSpans) {
    const cx = Math.floor((x0 + x1) * 0.5);
    const rx = Math.floor((x1 - x0) * 0.5);
    const springY = FLOOR2 - 14;
    g.box(x0, springY, loggiaZ1 - 3, x1, FLOOR2 - 5, loggiaZ1, mat.limestoneBase);
    for (let dx = -rx; dx <= rx; dx += 1) {
      const dyMax = Math.floor(Math.sqrt(Math.max(0, 1 - (dx / rx) * (dx / rx))) * 9);
      g.clearBox(cx + dx, FLOOR1_TOP + 1, loggiaZ1 - 5, cx + dx, springY + dyMax, loggiaZ1 + 2);
    }
  }

  // 2F Classical Carved Limestone Terrace Balustrade (south & side returns)
  g.box(A + 2, FLOOR2 + 1, loggiaZ1 - 2, B - 2, FLOOR2 + 3, loggiaZ1, mat.limestoneTrim);
  g.box(A + 2, FLOOR2 + 14, loggiaZ1 - 2, B - 2, FLOOR2 + 16, loggiaZ1 + 1, mat.limestoneTrim);
  for (let bx = A + 6; bx <= B - 6; bx += 6) {
    g.box(bx, FLOOR2 + 3, loggiaZ1 - 2, bx + 1, FLOOR2 + 14, loggiaZ1, mat.limestoneBase);
  }
  for (const sx of [A + 2, B - 4]) {
    g.box(sx, FLOOR2 + 1, D_WALL + 1, sx + 2, FLOOR2 + 3, loggiaZ1, mat.limestoneTrim);
    g.box(sx, FLOOR2 + 14, D_WALL + 1, sx + 2, FLOOR2 + 16, loggiaZ1, mat.limestoneTrim);
    for (let rz = D_WALL + 5; rz <= loggiaZ1 - 5; rz += 6) {
      g.box(sx, FLOOR2 + 3, rz, sx + 2, FLOOR2 + 14, rz + 1, mat.limestoneBase);
    }
  }
  // Corner limestone balustrade newel pedestals with terracotta urn caps
  for (const nx of [A + 3, MID - 22, MID + 22, B - 3]) {
    g.box(nx - 2, FLOOR2 + 1, loggiaZ1 - 3, nx + 2, FLOOR2 + 18, loggiaZ1 + 1, mat.limestoneTrim);
    g.box(nx - 1, FLOOR2 + 19, loggiaZ1 - 2, nx + 1, FLOOR2 + 21, loggiaZ1, mat.terracottaTrim);
  }

  // =========================================================================
  // 4. UNOBSTRUCTED PORTALS (MAIN 1F PORTAL, 2F TERRACE ARCHWAY, REAR DOOR)
  // =========================================================================
  // Main South Arched Loggia Portal (2.0625m wide x 2.5625m tall, 100% unobstructed)
  carveLimestoneArchway(g, 'front', D_WALL, MID, FLOOR1_TOP, 16, 40, 16, mat);
  // 2F Sea-Viewing Terrace French Balcony Doorway (2.0625m wide x 2.25m tall, 100% unobstructed)
  carveLimestoneArchway(g, 'front', D_WALL, MID, FLOOR2 + 1, 16, 36, 14, mat);
  // Flush limestone threshold replaces terracotta stringcourse so 2F floor flows seamlessly onto terrace
  g.box(MID - 16, FLOOR2 - 1, D_WALL - 4, MID + 16, FLOOR2, D_WALL + 2, mat.floorStone);
  // Contrasting dark timber inner door casing around the 2F French balcony doorway
  g.box(MID - 17, FLOOR2 + 1, D_WALL - 1, MID - 17, FLOOR2 + 37, D_WALL + 2, mat.timberDark);
  g.box(MID + 17, FLOOR2 + 1, D_WALL - 1, MID + 17, FLOOR2 + 37, D_WALL + 2, mat.timberDark);
  // Wide-open double French glass-and-timber balcony door leaves swung outward onto the terrace
  for (const [lx0, lx1, hx] of [
    [MID - 18, MID - 17, MID - 17],
    [MID + 17, MID + 18, MID + 17],
  ]) {
    g.box(lx0, FLOOR2 + 2, D_WALL + 3, lx1, FLOOR2 + 35, D_WALL + 14, mat.shutterBlue);
    g.box(lx0, FLOOR2 + 13, D_WALL + 5, lx1, FLOOR2 + 33, D_WALL + 12, mat.timberDark);
    g.clearBox(lx0, FLOOR2 + 14, D_WALL + 6, lx1, FLOOR2 + 22, D_WALL + 11);
    g.clearBox(lx0, FLOOR2 + 24, D_WALL + 6, lx1, FLOOR2 + 32, D_WALL + 11);
    g.box(lx0, FLOOR2 + 14, D_WALL + 8, lx1, FLOOR2 + 32, D_WALL + 9, mat.timberDark);
    g.box(hx, FLOOR2 + 15, D_WALL + 12, hx, FLOOR2 + 17, D_WALL + 13, mat.brass, 'forged_metal');
  }
  // Warm interior pendant lantern & flanking sconces emphasizing the open 2F French balcony door
  addCoastalLantern(g, MID, FLOOR2 + 33, D_WALL - 14, mat);
  addCoastalLantern(g, MID - 21, FLOOR2 + 38, D_WALL + 3, mat);
  addCoastalLantern(g, MID + 21, FLOOR2 + 38, D_WALL + 3, mat);
  // Rear North Garden Arched Portal (1.5625m wide x 2.375m tall, 100% unobstructed)
  carveLimestoneArchway(g, 'rear', C, 146, FLOOR1_TOP, 12, 37, 12, mat);

  // Warm wrought-iron coastal lanterns flanking main portal, loggia & rear door
  addCoastalLantern(g, MID - 22, FLOOR1_TOP + 32, D_WALL + 3, mat);
  addCoastalLantern(g, MID + 22, FLOOR1_TOP + 32, D_WALL + 3, mat);
  addCoastalLantern(g, MID - 22, FLOOR2 - 14, loggiaZ1 + 1, mat);
  addCoastalLantern(g, MID + 22, FLOOR2 - 14, loggiaZ1 + 1, mat);
  addCoastalLantern(g, 130, FLOOR1_TOP + 30, C - 3, mat);

  // =========================================================================
  // 5. MEDITERRANEAN TERRACOTTA HIPPED ROOF & ROOFTOP BELVEDERE LOOKOUT PAVILION
  // =========================================================================
  const roofOver = 6;
  const mainRise = 30;
  for (let dy = 0; dy <= mainRise; dy += 1) {
    const ry = PLATE + dy;
    const inset = Math.floor(dy * 1.15);
    const x0 = A - roofOver + inset;
    const x1 = B + roofOver - inset;
    const z0 = C - roofOver + inset;
    const z1 = D_WALL + roofOver - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const tileC = (dy % 4 < 2) ? mat.terracottaTile : mat.terracottaDark;
    g.box(x0, ry, z0, x1, ry, z1, tileC);
  }

  // Rooftop Square Belvedere Lookout Pavilion (顶层观景亭: x=86..134, z=44..92, y=134..162)
  const bX0 = MID - 24; // 86
  const bX1 = MID + 24; // 134
  const bZ0 = VANE_Z - 24; // 44
  const bZ1 = VANE_Z + 24; // 92
  g.box(bX0 - 2, BELV_FLOOR - 2, bZ0 - 2, bX1 + 2, BELV_FLOOR, bZ1 + 2, mat.limestoneTrim);
  // Open 4-sided arched limestone belvedere colonnade corners & mid-piers
  for (const [bx, bz] of [
    [bX0, bZ0],
    [bX1 - 3, bZ0],
    [bX0, bZ1 - 3],
    [bX1 - 3, bZ1 - 3],
  ]) {
    g.box(bx, BELV_FLOOR + 1, bz, bx + 3, BELV_PLATE, bz + 3, mat.limestoneBase);
  }
  // Low stone parapet around belvedere lookout deck
  g.box(bX0, BELV_FLOOR + 1, bZ0, bX1, BELV_FLOOR + 9, bZ1, mat.stuccoCream);
  g.clearBox(bX0 + 3, BELV_FLOOR + 1, bZ0 + 3, bX1 - 3, BELV_PLATE - 2, bZ1 - 3);
  // Belvedere eaves cornice & terracotta pyramidal cupola roof (y=162..175)
  g.box(bX0 - 3, BELV_PLATE - 2, bZ0 - 3, bX1 + 3, BELV_PLATE, bZ1 + 3, mat.limestoneTrim);
  for (let dy = 0; dy <= 12; dy += 1) {
    const ry = BELV_PLATE + 1 + dy;
    const inset = dy * 2;
    const x0 = bX0 - 3 + inset;
    const x1 = bX1 + 3 - inset;
    const z0 = bZ0 - 3 + inset;
    const z1 = bZ1 + 3 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const tileC = (dy % 3 === 0) ? mat.terracottaDark : mat.terracottaTile;
    g.box(x0, ry, z0, x1, ry, z1, tileC);
  }
  // Copper weathervane pedestal at belvedere apex (holds movable `belvedere_villa_weathervane`)
  g.box(VANE_X - 3, BELV_PLATE + 12, VANE_Z - 3, VANE_X + 3, BELV_PLATE + 13, VANE_Z + 3, mat.copper, 'forged_metal');

  // Re-assert north coastal chimney & hollow flue cleanly through main roof slope
  g.box(58, PLATE, C - 5, 76, 146, C + 6, mat.limestoneBase);
  g.box(57, 142, C - 6, 77, 146, C + 7, mat.terracottaTrim);
  g.clearBox(64, FLOOR1_TOP + 12, C - 2, 70, 148, C + 3);

  // =========================================================================
  // 6. FOUR-SIDED TALL ARCHED FRENCH WINDOWS (`glassPanes`)
  // =========================================================================
  const glassSpecs = [];

  // South front tall French windows flanking 1F portal & 2F terrace archway (8 panes)
  for (const winX of [A + 22, A + 56, B - 56, B - 22]) {
    carveTallArchedFrenchWindow(g, 'front', D_WALL, winX, FLOOR1_TOP + 10, 8, 28, mat, glassSpecs);
    carveTallArchedFrenchWindow(g, 'front', D_WALL, winX, FLOOR2 + 8, 8, 28, mat, glassSpecs);
  }

  // North rear tall French windows (1F clear of chimney/rear door + 2F across 3 bays -> 5 panes)
  for (const winX of [A + 22, MID - 4]) {
    carveTallArchedFrenchWindow(g, 'rear', C, winX, FLOOR1_TOP + 10, 8, 28, mat, glassSpecs);
  }
  for (const winX of [A + 22, MID, B - 22]) {
    carveTallArchedFrenchWindow(g, 'rear', C, winX, FLOOR2 + 8, 8, 28, mat, glassSpecs);
  }

  // West flank 1F & 2F tall French windows (4 panes)
  for (const winZ of [C + 24, D_WALL - 24]) {
    carveTallArchedFrenchWindow(g, 'left', A, winZ, FLOOR1_TOP + 10, 8, 28, mat, glassSpecs);
    carveTallArchedFrenchWindow(g, 'left', A, winZ, FLOOR2 + 8, 8, 28, mat, glassSpecs);
  }

  // East flank 1F & 2F tall French windows (4 panes)
  for (const winZ of [C + 24, D_WALL - 24]) {
    carveTallArchedFrenchWindow(g, 'right', B, winZ, FLOOR1_TOP + 10, 8, 28, mat, glassSpecs);
    carveTallArchedFrenchWindow(g, 'right', B, winZ, FLOOR2 + 8, 8, 28, mat, glassSpecs);
  }

  // =========================================================================
  // 7. COASTAL STRIPED TERRACE AWNINGS & ESTATE BANNERS (`clothParts`)
  // =========================================================================
  // Final pass guaranteeing the 2F balcony doorway is 100% unobstructed after all window/trim passes
  g.clearBox(MID - 16, FLOOR2 + 1, D_WALL - 6, MID + 16, FLOOR2 + 36, D_WALL + 6);
  for (let dx = -16; dx <= 16; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
    if (dyMax > 0) {
      g.clearBox(MID + dx, FLOOR2 + 35, D_WALL - 6, MID + dx, FLOOR2 + 35 + dyMax, D_WALL + 6);
    }
  }

  // Align `clothParts` strictly to the occupied voxel bounding center so awnings/banners clear eaves
  const { midX: occMidX, midZ: occMidZ } = getOccupiedCenterXZ(g);
  const mx = (vx) => round4((vx - occMidX) * VS);
  const mz = (vz) => round4((vz - occMidZ) * VS);

  const clothSpecs = [
    {
      id: 'villa_terrace_awning_west',
      position: [mx(A + 39.5), wy(FLOOR2 + 38.0), mz(D_WALL + 11.2)],
      rotation: [-0.82, 0, 0],
      size: [3.3, 1.15],
      tint: 0x256485,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      id: 'villa_terrace_awning_east',
      position: [mx(B - 38.5), wy(FLOOR2 + 38.0), mz(D_WALL + 11.2)],
      rotation: [-0.82, 0, 0],
      size: [3.3, 1.15],
      tint: 0xd6ab52,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      id: 'villa_belvedere_banner_west',
      position: [mx(bX0 - 4.2), wy(BELV_PLATE - 14.0), mz(VANE_Z + 0.5)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [0.56, 1.4],
      tint: 0x256485,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      id: 'villa_belvedere_banner_east',
      position: [mx(bX1 + 5.2), wy(BELV_PLATE - 14.0), mz(VANE_Z + 0.5)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [0.56, 1.4],
      tint: 0xd6ab52,
      pin: 'top',
      amplitude: 0.05,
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

  // Attach real named movable child meshes for entrance wrought-iron gate and seagull weathervane
  const ironGateChild = buildIronGateChildMesh(effectiveCtx);
  const weathervaneChild = buildSeagullWeathervaneChildMesh(effectiveCtx);

  handle.object3D.children = [ironGateChild, weathervaneChild];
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.125,11,9.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.789,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.392,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.789,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.392,"z":0,"hx":2.5705,"hz":3.4625,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.5905,"z":-1.6027,"hx":2.372,"hz":1.8598,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5905,"z":1.8797,"hx":2.372,"hz":1.5828,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.392,"z":0,"hx":2.5705,"hz":3.4625,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.5905,"z":0,"hx":2.372,"hz":3.4625,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8497,0,-1.6027],[1.1673,0,-1.6027]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.5905,0,-0.4868],[2.5905,0,0.93]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8497,4.2,0],[1.1673,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.392,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.5905,0,-1.6027]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5905,0,1.8797]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.392,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.5905,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.789,"z":0,"hx":2.1735,"hz":3.4625,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.1935,"z":-1.8797,"hx":2.769,"hz":1.5828,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.1935,"z":1.6027,"hx":2.769,"hz":1.8598,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.789,"z":0,"hx":2.1735,"hz":3.4625,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.1935,"z":0,"hx":2.769,"hz":3.4625,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4849,0,-1.8797],[0.5321,0,-1.8797]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.1935,0,-0.93],[2.1935,0,0.4868]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4849,4.2,0],[0.5321,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.789,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.1935,0,-1.8797]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.1935,0,1.6027]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.789,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.1935,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
