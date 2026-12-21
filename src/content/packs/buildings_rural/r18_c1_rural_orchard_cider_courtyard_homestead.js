/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_orchard_cider_courtyard_homestead.js
 * Phase 2 Part B R18 Rework — Orchard Cider Courtyard Homestead (`c1_rural_orchard_cider_courtyard_homestead`).
 *
 * Key rework guarantees:
 *   - Unobstructed south arched courtyard gateway (1.9375m x 2.4375m), main farmhouse courtyard
 *     portal (1.5625m x 2.3125m), and east cider-wing courtyard doorway (1.3125m x 2.25m) carved
 *     cleanly via `g.clearBox(...)`, with ZERO glass panes or collision blockers in any passage.
 *   - Pure empty walkable 2-story courtyard homestead shell grounded flush on Y = 0 (`bufMinY = 0`,
 *     `groundOffsetY = 0`), featuring dry-stone courtyard perimeter low walls, L-shaped stone-and-timber
 *     main farmhouse & east cider side wing, warm red terracotta pitched gable roofs, west timber
 *     grape-trellis pergola, hollow-flue stone hearth chimney, four-sided recessed mullioned windows,
 *     ZERO `waterFeatures`, and zero baked cider barrels, presses, tables, or interior clutter.
 *   - Two real named movable child meshes (`cider_homestead_yard_gate` hinged timber picket yard
 *     gate leaf and `cider_homestead_weathervane` copper apple-bough roof weathervane) attached to
 *     `handle.object3D`, resolvable via `getObjectByName(node)`, and bound in `handle.kineticParts`
 *     and `atomicSpec`.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_orchard_cider_courtyard_homestead';

const VS = 1 / 16; // 0.0625m
const W = 204;
const H = 152;
const D = 180;
const CX = W * 0.5; // 102
const CZ = D * 0.5; // 90

const A = 16;
const B = 188;
const C = 16;
const NORTH_D = 84;
const EAST_A = 138;
const D_YARD = 164;
const MID = Math.floor((A + B) / 2); // 102

const GRADE = 0;
const FLOOR1_TOP = 3; // 0.1875m
const FLOOR2 = 52; // 3.25m (story 1 clear height 47 cells = 2.9375m)
const WING_PLATE = 54; // 3.375m (east cider wing eaves)
const PLATE = 94; // 5.875m (story 2 clear height 40 cells = 2.50m)

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_YARD,
  mid: MID,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '果园苹果酒庭院农舍',
  nameEn: 'Orchard Cider Courtyard Homestead',
  shortName: 'orchard_cider_courtyard_homestead',
  packId: 'pack_c1_buildings_rural_massing',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: W, sy: H, sz: D }),
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_YARD]),
  minY: 0,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(10), y: 0, z: wz(10) }),
    max: Object.freeze({ x: wx(194), y: wy(150), z: wz(172) }),
  }),
  lore: '环抱向阳石板庭院的L形石木果园酿酒农舍，干砌石庭院矮墙围合南向石拱院门与西侧葡萄木架廊道，北翼双层半木构正房连建东翼酿酒耳房，覆暖红陶瓦坡顶与空心石砌壁炉烟囱，庭院木栅大门与屋脊铜质苹果枝风向标均可联动开启旋转。',
  tags: Object.freeze([
    'building',
    'rural',
    'homestead',
    'orchard',
    'cider',
    'courtyard',
    'empty_shell',
    'r18_rework',
  ]),
});

const STORY1_H = round4((FLOOR2 - 2 - FLOOR1_TOP) * VS); // 2.9375m
const STORY2_H = round4((PLATE - 2 - FLOOR2) * VS); // 2.50m
const MAIN_CX = wx(MID);
const MAIN_CZ = wz((C + NORTH_D) * 0.5);
const MAIN_HX = round4(((B - A - 10) * 0.5) * VS);
const MAIN_HZ = round4(((NORTH_D - C - 10) * 0.5) * VS);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  door: Object.freeze({
    face: 'front',
    x: wx(MID),
    y: wy(FLOOR1_TOP),
    z: wz(D_YARD),
    widthM: round4(31 * VS), // 1.9375m >= 1.1m
    heightM: round4(39 * VS), // 2.4375m >= 2.1m
  }),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 1,
      name: '北翼正房一层空厅',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: STORY1_H,
      center: Object.freeze({ x: MAIN_CX, z: MAIN_CZ }),
      halfExtents: Object.freeze({ x: MAIN_HX, z: MAIN_HZ }),
    }),
    Object.freeze({
      roomId: 2,
      name: '北翼正房二层起居阁楼',
      floorId: 1,
      floorY: wy(FLOOR2),
      ceiling: STORY2_H,
      center: Object.freeze({ x: MAIN_CX, z: MAIN_CZ }),
      halfExtents: Object.freeze({ x: MAIN_HX, z: MAIN_HZ }),
    }),
    Object.freeze({
      roomId: 3,
      name: '东翼苹果酒酿造耳房',
      floorId: 0,
      floorY: wy(FLOOR1_TOP),
      ceiling: round4((WING_PLATE - 2 - FLOOR1_TOP) * VS),
      center: Object.freeze({ x: wx(Math.floor((EAST_A + B) * 0.5)), z: wz(118) }),
      halfExtents: Object.freeze({ x: round4(((B - EAST_A - 8) * 0.5) * VS), z: round4(30 * VS) }),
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
const GATE_HINGE_X = MID - 15; // 87
const GATE_HINGE_Y = FLOOR1_TOP + 1;
const GATE_HINGE_Z = D_YARD;

const VANE_X = MID; // 102
const VANE_Y = 132;
const VANE_Z = Math.floor((C + NORTH_D) * 0.5); // 50

const YARD_APP_Z = wz(D_YARD + 18);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_homestead_main_portal',
    actionId: 'enter_orchard_cider_homestead',
    role: 'door',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(NORTH_D + 4)],
    approach: [wx(MID), wy(FLOOR1_TOP), wz(NORTH_D + 16)],
    exit: [wx(MID), wy(FLOOR1_TOP), wz(NORTH_D + 16)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_homestead_yard_gate',
    actionId: 'toggle_homestead_yard_gate',
    role: 'control',
    contact: [wx(MID), 0, wz(D_YARD + 6)],
    approach: [wx(MID), 0, YARD_APP_Z],
    exit: [wx(MID), 0, YARD_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_homestead_weathervane',
    actionId: 'inspect_homestead_weathervane',
    role: 'control',
    contact: [wx(MID), wy(FLOOR1_TOP), wz(NORTH_D + 22)],
    approach: [wx(MID), wy(FLOOR1_TOP), wz(NORTH_D + 30)],
    exit: [wx(MID), wy(FLOOR1_TOP), wz(NORTH_D + 30)],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_homestead_orchard_sign',
    actionId: 'read_orchard_harvest_sign',
    role: 'text',
    contact: [wx(MID + 22), 0, wz(D_YARD + 6)],
    approach: [wx(MID + 22), 0, YARD_APP_Z],
    exit: [wx(MID + 22), 0, YARD_APP_Z],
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
      id: 'port_homestead_main_door',
      kind: 'door',
      socket: 'socket_homestead_main_portal',
      at: Object.freeze([wx(MID), wy(FLOOR1_TOP), wz(NORTH_D)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_homestead_yard_gate',
      kind: 'control',
      socket: 'socket_homestead_yard_gate',
      node: 'cider_homestead_yard_gate',
      at: Object.freeze([wx(GATE_HINGE_X), wy(GATE_HINGE_Y), wz(GATE_HINGE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_homestead_weathervane',
      kind: 'control',
      socket: 'socket_homestead_weathervane',
      node: 'cider_homestead_weathervane',
      at: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_homestead_sign_text',
      kind: 'text',
      socket: 'socket_homestead_orchard_sign',
      at: Object.freeze([wx(MID + 22), wy(FLOOR1_TOP + 16), wz(D_YARD + 2)]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

const KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'cider_homestead_yard_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(GATE_HINGE_X), wy(GATE_HINGE_Y), wz(GATE_HINGE_Z)]),
    amplitude: 1.45,
    speed: 1.4,
  }),
  Object.freeze({
    node: 'cider_homestead_weathervane',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([wx(VANE_X), wy(VANE_Y), wz(VANE_Z)]),
    amplitude: round4(Math.PI),
    speed: 0.65,
  }),
]);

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

function addCourtyardLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron, 'forged_metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brass, 'forged_metal');
}

function carveOrchardMullionedWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Limestone sill + timber jambs + lintel + rustic olive-green side shutters
    g.box(centerAlong - halfW - 2, y0 - 1, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.limestoneTrim);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.timber);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 3, mat.timberDark);

    // Open flanking shutters
    g.box(centerAlong - halfW - 5, y0 + 1, wallCoord + out, centerAlong - halfW - 2, y1 - 1, wallCoord + out * 2, mat.shutterGreen);
    g.box(centerAlong + halfW + 2, y0 + 1, wallCoord + out, centerAlong + halfW + 5, y1 - 1, wallCoord + out * 2, mat.shutterGreen);

    // Recessed mullion & transom crossbars
    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.timberDark);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.timberDark);

    const gz = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(centerAlong), wy(y0 + height * 0.5), wz(gz)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xd4c8a6,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 2);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 2);

    g.clearBox(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 1, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.limestoneTrim);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.timber);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.timber);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 3, y1 + 2, centerAlong + halfW + 2, mat.timberDark);

    g.box(wallCoord + out, y0 + 1, centerAlong - halfW - 5, wallCoord + out * 2, y1 - 1, centerAlong - halfW - 2, mat.shutterGreen);
    g.box(wallCoord + out, y0 + 1, centerAlong + halfW + 2, wallCoord + out * 2, y1 - 1, centerAlong + halfW + 5, mat.shutterGreen);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.timberDark);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.timberDark);

    const gx = wallCoord - out * 2;
    glassSpecs.push({
      position: [wx(gx), wy(y0 + height * 0.5), wz(centerAlong)],
      size: [round4(openW * VS), round4(openH * VS)],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xd4c8a6,
    });
  }
}

function buildYardGateChildMesh(ctx) {
  // Hinged open-slat timber picket yard gate leaf with diagonal cross-brace & iron strap hinges
  // Pivots open into the courtyard so the gateway stays completely clear
  const gg = grid(24, 24, 6, VS);
  const oak = shadeColorHex(0x6e4b2c, 1.0);
  const oakDark = shadeColorHex(0x472e19, 1.0);
  const iron = shadeColorHex(0x2c3138, 1.0);

  // Top & bottom horizontal rails + hinge stile + latch stile
  gg.box(0, 2, 2, 22, 4, 3, oakDark);
  gg.box(0, 17, 2, 22, 19, 3, oakDark);
  gg.box(0, 1, 2, 2, 21, 3, oakDark);
  gg.box(21, 1, 2, 22, 21, 3, oakDark);

  // Vertical wooden picket slats
  for (let px = 4; px <= 19; px += 3) {
    gg.box(px, 1, 2, px + 1, 22, 3, oak);
  }

  // Diagonal bracing rail
  for (let s = 0; s < 15; s += 1) {
    gg.box(2 + s, 4 + s, 1, 4 + s, 5 + s, 2, oakDark);
  }

  // Forged-iron strap hinges & latch ring
  gg.box(0, 3, 1, 8, 4, 4, iron, 'forged_metal');
  gg.box(0, 17, 1, 8, 18, 4, iron, 'forged_metal');
  gg.box(19, 11, 1, 21, 13, 4, iron, 'forged_metal');

  const childHandle = finish(`${entryId}__yard_gate`, gg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'cider_homestead_yard_gate';
  node.position = {
    x: wx(GATE_HINGE_X),
    y: wy(GATE_HINGE_Y),
    z: wz(GATE_HINGE_Z - 14),
  };
  return node;
}

function buildWeathervaneChildMesh(ctx) {
  // Copper orchard apple-bough roof weathervane with cardinal crossbars
  const vg = grid(22, 18, 22, VS);
  const copper = shadeColorHex(0x4f7c6e, 1.0);
  const brass = shadeColorHex(0xd4a438, 1.0);
  const appleRed = shadeColorHex(0xb83c2e, 1.0);
  const iron = shadeColorHex(0x2c3138, 1.0);

  // Central spindle & copper finial sphere
  vg.box(10, 0, 10, 11, 16, 11, iron, 'forged_metal');
  vg.box(9, 14, 9, 12, 17, 12, copper, 'forged_metal');

  // Cardinal compass crossbars at y=5..6
  vg.box(4, 5, 10, 17, 6, 11, iron, 'forged_metal');
  vg.box(10, 5, 4, 11, 6, 17, iron, 'forged_metal');

  // Rotating brass arrow & forged copper apple-bough tail fin at y=10..13
  vg.box(10, 10, 2, 11, 11, 19, brass, 'forged_metal');
  vg.box(9, 9, 2, 12, 12, 5, brass, 'forged_metal'); // arrowhead
  vg.box(10, 9, 14, 11, 13, 19, copper, 'forged_metal'); // orchard leaf silhouette
  vg.box(9, 11, 15, 12, 13, 17, appleRed, 'forged_metal'); // orchard apple emblem

  const childHandle = finish(`${entryId}__weathervane`, vg, ctx, {
    interiorMode: 'none',
  });
  const node = childHandle.object3D;
  node.name = 'cider_homestead_weathervane';
  node.position = {
    x: wx(VANE_X),
    y: wy(VANE_Y),
    z: wz(VANE_Z),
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
    limestoneBase: paint('ashlar', 0x8a8477),
    limestoneDark: paint('ashlar', 0x6e695e),
    limestoneTrim: paint('ashlar', 0xb5ae9e),
    dryStone: paint('ashlar', 0x7c786d),
    plaster: paint('plaster', 0xe2d6be),
    timber: paint('timber', 0x634328),
    timberDark: paint('timber', 0x452d1a),
    timberLight: paint('timber', 0x855e3b),
    shutterGreen: paint('timber', 0x4e6b48),
    vineLeaf: shadeColorHex(0x4d743e, 1.0),
    roofTile: paint('tile', 0xa64a32),
    roofTileDark: paint('tile', 0x823724),
    roofRidge: paint('tile', 0x6b2c1c),
    iron: paint('metal', 0x2c3138),
    copper: paint('metal', 0x4f7c6e),
    brass: paint('metal', 0xd4a438),
    flagstone: paint('ashlar', 0x948c7d),
    floorWood: paint('timber', 0x85603c),
    lampGlow: shadeColorHex(0xffd270, 1.0),
  };

  // =========================================================================
  // 1. GROUNDED COMPOUND PLINTH, SUNLIT FLAGSTONE COURTYARD & DRY-STONE WALL
  // =========================================================================
  // ArchitecturalRelief stone pilasters on compound walls (clamped to local wall heights)
  const wfRear = wallFrame(g, 'rear', C);
  const wfLeft = wallFrame(g, 'left', A);
  const wfRight = wallFrame(g, 'right', B);
  for (const px of [A + 18, MID - 28, MID + 28, B - 18]) {
    steppedPier(wfRear, { center: px, base: FLOOR1_TOP + 1, spring: FLOOR2 - 2, half: 2, stone: mat.limestoneBase, trim: mat.limestoneTrim });
  }
  // West main 2-story farmhouse wall (z <= NORTH_D) uses full 1F height; low courtyard wall (z > NORTH_D, y <= 22) clamped to y=20
  for (const pz of [C + 20, C + 54]) {
    steppedPier(wfLeft, { center: pz, base: FLOOR1_TOP + 1, spring: FLOOR2 - 2, half: 2, stone: mat.limestoneBase, trim: mat.limestoneTrim });
  }
  steppedPier(wfLeft, { center: C + 88, base: FLOOR1_TOP + 1, spring: 20, half: 2, stone: mat.limestoneBase, trim: mat.limestoneTrim });
  // East 2-story farmhouse + 1-story cider wing wall (WING_PLATE = 54) supports full 1F pilaster height
  for (const pz of [C + 20, C + 54, C + 88]) {
    steppedPier(wfRight, { center: pz, base: FLOOR1_TOP + 1, spring: FLOOR2 - 2, half: 2, stone: mat.limestoneBase, trim: mat.limestoneTrim });
  }
  archRing(wfRear, { center: MID, spring: FLOOR1_TOP + 32, radius: 13, thickness: 3, depth: 2, stone: mat.limestoneTrim, joint: mat.limestoneDark, key: mat.brass });

  // Full compound limestone plinth grounded flush on Y = 0
  g.box(A - 3, 0, C - 3, B + 3, FLOOR1_TOP, D_YARD + 3, mat.limestoneBase);
  g.box(A - 4, 0, C - 4, B + 4, 1, D_YARD + 4, mat.limestoneDark);
  g.box(A - 2, FLOOR1_TOP, C - 2, B + 2, FLOOR1_TOP, D_YARD + 2, mat.flagstone);

  // South gateway approach stone steps grounded flush to Y = 0
  g.box(MID - 20, 0, D_YARD + 4, MID + 20, 2, D_YARD + 6, mat.limestoneTrim);
  g.box(MID - 22, 0, D_YARD + 7, MID + 22, 1, D_YARD + 9, mat.limestoneBase);

  // Dry-stone perimeter courtyard low wall (West & South sides, y=4..22)
  g.box(A, FLOOR1_TOP + 1, NORTH_D + 1, A + 4, 21, D_YARD, mat.dryStone);
  g.box(A - 1, 21, NORTH_D + 1, A + 5, 22, D_YARD + 1, mat.limestoneTrim);

  g.box(A, FLOOR1_TOP + 1, D_YARD - 4, B, 21, D_YARD, mat.dryStone);
  g.box(A - 1, 21, D_YARD - 5, B + 1, 22, D_YARD + 1, mat.limestoneTrim);

  // Tall dressed-stone South Arched Courtyard Gateway Piers & Overhead Timber Lintel Roof
  g.box(MID - 20, 0, D_YARD - 5, MID - 16, FLOOR1_TOP + 42, D_YARD + 1, mat.limestoneBase);
  g.box(MID + 16, 0, D_YARD - 5, MID + 20, FLOOR1_TOP + 42, D_YARD + 1, mat.limestoneBase);
  g.box(MID - 22, FLOOR1_TOP + 40, D_YARD - 6, MID + 22, FLOOR1_TOP + 44, D_YARD + 2, mat.timberDark);
  // Small pitched terracotta hood over the courtyard gateway
  for (let step = 0; step <= 6; step += 1) {
    g.box(MID - 23 + step, FLOOR1_TOP + 44 + step, D_YARD - 7 + step, MID + 23 - step, FLOOR1_TOP + 44 + step, D_YARD + 3 - step, mat.roofTile);
  }
  // CRITICAL: Carve unobstructed South Courtyard Gateway (1.9375m wide x 2.4375m tall)
  g.clearBox(MID - 15, FLOOR1_TOP, D_YARD - 8, MID + 15, FLOOR1_TOP + 38, D_YARD + 8);

  // Wooden orchard harvest notice board mounted on south courtyard wall right of gateway
  g.box(MID + 21, FLOOR1_TOP + 10, D_YARD, MID + 29, FLOOR1_TOP + 20, D_YARD + 2, mat.timberDark);
  g.box(MID + 22, FLOOR1_TOP + 11, D_YARD + 1, MID + 28, FLOOR1_TOP + 19, D_YARD + 2, mat.timberLight);

  // =========================================================================
  // 2. NORTH MAIN 2-STORY FARMHOUSE SHELL (PURE EMPTY WALKABLE INTERIOR)
  // =========================================================================
  // 1F warm limestone ashlar walls (y=4..FLOOR2)
  g.box(A, FLOOR1_TOP + 1, C, B, FLOOR2 - 1, NORTH_D, mat.limestoneBase);
  // Alternating limestone corner quoins
  for (let qy = FLOOR1_TOP + 2; qy < FLOOR2 - 4; qy += 6) {
    const ext = ((qy % 12) < 6) ? 2 : 1;
    for (const [qx, qz] of [
      [A - ext, C - ext],
      [B - 4 + ext, C - ext],
      [A - ext, NORTH_D - 4 + ext],
      [B - 4 + ext, NORTH_D - 4 + ext],
    ]) {
      g.box(qx, qy, qz, qx + 4, qy + 4, qz + 4, mat.limestoneTrim);
    }
  }
  // 2F half-timbered warm plaster walls (y=FLOOR2..PLATE)
  g.box(A, FLOOR2, C, B, PLATE, NORTH_D, mat.plaster);

  // Hollow 1F and 2F main farmhouse interiors (100% pure empty walkable shell)
  g.clearBox(A + 4, FLOOR1_TOP + 1, C + 4, B - 4, FLOOR2 - 3, NORTH_D - 4);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 4, PLATE - 2, NORTH_D - 4);

  // Clean interior floor slabs & exposed timber ceiling joists
  g.box(A + 4, FLOOR1_TOP, C + 4, B - 4, FLOOR1_TOP, NORTH_D - 4, mat.flagstone);
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, NORTH_D - 4, mat.floorWood);
  for (let bx = A + 18; bx <= B - 18; bx += 22) {
    g.box(bx - 1, FLOOR2 - 4, C + 4, bx + 1, FLOOR2 - 3, NORTH_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, C + 4, bx + 1, PLATE - 1, NORTH_D - 4, mat.timberDark);
  }

  // West-side structural timber staircase (1F -> 2F) with clean stairwell cutout & guardrail
  g.clearBox(A + 6, FLOOR2 - 3, C + 10, A + 22, FLOOR2 + 2, C + 40);
  for (let step = 0; step < 24; step += 1) {
    const sy = FLOOR1_TOP + 1 + step * 2;
    const sz = C + 38 - step;
    g.box(A + 7, FLOOR1_TOP + 1, sz, A + 21, sy, sz + 1, mat.timberDark);
    g.box(A + 7, sy, sz, A + 21, sy + 1, sz + 1, mat.timberLight);
  }
  g.box(A + 22, FLOOR2 + 1, C + 10, A + 23, FLOOR2 + 12, C + 40, mat.timber);
  g.clearBox(A + 22, FLOOR2 + 2, C + 12, A + 23, FLOOR2 + 10, C + 38);

  // Half-timber belt courses, vertical studs & diagonal braces on 2F
  for (const by of [FLOOR2, PLATE - 1]) {
    g.box(A - 1, by - 1, C - 1, B + 1, by + 1, NORTH_D + 1, mat.timberDark);
    g.clearBox(A + 4, by - 1, C + 4, B - 4, by + 1, NORTH_D - 4);
  }
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 4, FLOOR2, NORTH_D - 4, mat.floorWood);
  g.clearBox(A + 6, FLOOR2 - 3, C + 10, A + 22, FLOOR2 + 2, C + 40);

  for (let tx = A; tx <= B; tx += 22) {
    g.box(tx - 1, FLOOR2 + 1, NORTH_D - 1, tx + 1, PLATE - 1, NORTH_D + 1, mat.timber);
    g.box(tx - 1, FLOOR2 + 1, C - 1, tx + 1, PLATE - 1, C + 1, mat.timber);
  }
  for (let tz = C; tz <= NORTH_D; tz += 17) {
    g.box(A - 1, FLOOR2 + 1, tz - 1, A + 1, PLATE - 1, tz + 1, mat.timber);
    g.box(B - 1, FLOOR2 + 1, tz - 1, B + 1, PLATE - 1, tz + 1, mat.timber);
  }

  // North-wall hollow-flue stone hearth chimney (empty firebox, zero static fire/smoke)
  g.box(52, 0, C - 5, 68, 138, C + 6, mat.limestoneBase);
  g.box(51, 134, C - 6, 69, 138, C + 7, mat.limestoneTrim);
  g.clearBox(57, FLOOR1_TOP + 12, C - 2, 63, 140, C + 3); // hollow vertical flue
  g.clearBox(55, FLOOR1_TOP + 1, C + 1, 65, FLOOR1_TOP + 16, C + 7); // empty firebox
  g.box(54, FLOOR1_TOP + 17, C + 4, 66, FLOOR1_TOP + 20, C + 8, mat.limestoneTrim);

  // Main North Farmhouse Courtyard Portal (1.5625m wide x 2.3125m tall, 100% unobstructed)
  g.clearBox(MID - 12, FLOOR1_TOP, NORTH_D - 8, MID + 12, FLOOR1_TOP + 36, NORTH_D + 8);
  g.box(MID - 15, FLOOR1_TOP, NORTH_D - 2, MID - 13, FLOOR1_TOP + 38, NORTH_D + 2, mat.limestoneTrim);
  g.box(MID + 13, FLOOR1_TOP, NORTH_D - 2, MID + 15, FLOOR1_TOP + 38, NORTH_D + 2, mat.limestoneTrim);
  g.box(MID - 16, FLOOR1_TOP + 37, NORTH_D - 2, MID + 16, FLOOR1_TOP + 40, NORTH_D + 3, mat.timberDark);

  // =========================================================================
  // 3. EAST 1-STORY CIDER SIDE WING (酿酒耳房) — PURE EMPTY WALKABLE SHELL
  // =========================================================================
  const wingZ1 = D_YARD - 10; // 154
  g.box(EAST_A, FLOOR1_TOP + 1, NORTH_D, B, 26, wingZ1, mat.limestoneBase);
  g.box(EAST_A, 27, NORTH_D, B, WING_PLATE, wingZ1, mat.plaster);
  g.clearBox(EAST_A + 4, FLOOR1_TOP + 1, NORTH_D + 4, B - 4, WING_PLATE - 2, wingZ1 - 4);
  g.box(EAST_A + 4, FLOOR1_TOP, NORTH_D + 4, B - 4, FLOOR1_TOP, wingZ1 - 4, mat.flagstone);

  // Half-timber framing on east cider wing
  g.box(EAST_A - 1, WING_PLATE - 2, NORTH_D, B + 1, WING_PLATE, wingZ1 + 1, mat.timberDark);
  g.clearBox(EAST_A + 4, WING_PLATE - 2, NORTH_D + 4, B - 4, WING_PLATE, wingZ1 - 4);
  for (let tz = NORTH_D; tz <= wingZ1; tz += 18) {
    g.box(EAST_A - 1, 27, tz - 1, EAST_A + 1, WING_PLATE - 1, tz + 1, mat.timber);
    g.box(B - 1, 27, tz - 1, B + 1, WING_PLATE - 1, tz + 1, mat.timber);
  }

  // East Cider-Wing Courtyard Doorway (1.3125m wide x 2.25m tall, 100% unobstructed)
  g.clearBox(EAST_A - 8, FLOOR1_TOP, 108, EAST_A + 8, FLOOR1_TOP + 35, 128);
  g.box(EAST_A - 2, FLOOR1_TOP, 105, EAST_A + 2, FLOOR1_TOP + 37, 107, mat.limestoneTrim);
  g.box(EAST_A - 2, FLOOR1_TOP, 129, EAST_A + 2, FLOOR1_TOP + 37, 131, mat.limestoneTrim);
  g.box(EAST_A - 3, FLOOR1_TOP + 36, 104, EAST_A + 2, FLOOR1_TOP + 39, 132, mat.timberDark);

  // =========================================================================
  // 4. WEST COURTYARD GRAPE-TRELLIS TIMBER PERGOLA (廊下葡萄木架)
  // =========================================================================
  const pergX0 = A + 6;
  const pergX1 = 62;
  const pergY = 44;
  // Stone-footed oak pergola columns along inner courtyard edge
  for (const pz of [NORTH_D + 14, NORTH_D + 38, NORTH_D + 62]) {
    g.box(pergX1 - 2, FLOOR1_TOP + 1, pz - 2, pergX1 + 2, FLOOR1_TOP + 8, pz + 2, mat.limestoneTrim);
    g.box(pergX1 - 1, FLOOR1_TOP + 9, pz - 1, pergX1 + 1, pergY, pz + 1, mat.timberDark);
    g.box(pergX0 - 1, 22, pz - 1, pergX0 + 1, pergY, pz + 1, mat.timberDark);
    // Cross-beams spanning from west wall to courtyard posts
    g.box(pergX0 - 1, pergY - 2, pz - 1, pergX1 + 3, pergY, pz + 1, mat.timberDark);
  }
  // Longitudinal pergola runners & lattice purlins with light climbing grape foliage
  g.box(pergX0, pergY, NORTH_D + 4, pergX0 + 2, pergY + 2, D_YARD - 8, mat.timber);
  g.box(pergX1 - 1, pergY, NORTH_D + 4, pergX1 + 1, pergY + 2, D_YARD - 8, mat.timber);
  for (let pz = NORTH_D + 8; pz <= D_YARD - 12; pz += 8) {
    g.box(pergX0 - 1, pergY + 2, pz, pergX1 + 3, pergY + 3, pz + 1, mat.timberLight);
    if ((pz % 16) === 0) {
      g.box(pergX0 + 4, pergY + 4, pz - 2, pergX1 - 4, pergY + 5, pz + 3, mat.vineLeaf);
    }
  }

  // Warm courtyard & portal wrought-iron lanterns
  addCourtyardLantern(g, MID - 20, FLOOR1_TOP + 34, D_YARD + 2, mat);
  addCourtyardLantern(g, MID + 20, FLOOR1_TOP + 34, D_YARD + 2, mat);
  addCourtyardLantern(g, MID - 16, FLOOR1_TOP + 30, NORTH_D + 3, mat);
  addCourtyardLantern(g, MID + 16, FLOOR1_TOP + 30, NORTH_D + 3, mat);
  addCourtyardLantern(g, EAST_A - 3, FLOOR1_TOP + 30, 104, mat);

  // =========================================================================
  // 5. WARM RED TERRACOTTA PITCHED GABLE ROOFS (MAIN WING + EAST CIDER WING)
  // =========================================================================
  const roofOver = 5;
  const mainRise = 36;
  for (let dy = 0; dy <= mainRise; dy += 1) {
    const ry = PLATE + dy;
    const zInset = Math.floor(dy * 1.05);
    const z0 = C - roofOver + zInset;
    const z1 = NORTH_D + roofOver - zInset;
    if (z0 > z1) break;
    const tileC = (dy % 4 < 2) ? mat.roofTile : mat.roofTileDark;
    g.box(A - roofOver, ry, z0, B + roofOver, ry, z0 + 3, tileC);
    g.box(A - roofOver, ry, z1 - 3, B + roofOver, ry, z1, tileC);
    if (z1 - z0 <= 6) {
      g.box(A - roofOver, ry, z0, B + roofOver, ry, z1, tileC);
    }
    if (z1 - z0 >= 6) {
      g.box(A, ry, z0 + 3, A + 3, ry, z1 - 3, mat.plaster);
      g.box(B - 3, ry, z0 + 3, B, ry, z1 - 3, mat.plaster);
      g.box(A - roofOver, ry, z0, A - roofOver + 1, ry, z0 + 2, mat.timberDark);
      g.box(A - roofOver, ry, z1 - 2, A - roofOver + 1, ry, z1, mat.timberDark);
      g.box(B + roofOver - 1, ry, z0, B + roofOver, ry, z0 + 2, mat.timberDark);
      g.box(B + roofOver - 1, ry, z1 - 2, B + roofOver, ry, z1, mat.timberDark);
    }
  }
  // Main roof ridge beam & central copper weathervane pedestal
  const ridgeZ = Math.floor((C + NORTH_D) * 0.5);
  g.box(A - roofOver, PLATE + mainRise, ridgeZ - 2, B + roofOver, PLATE + mainRise + 2, ridgeZ + 2, mat.roofRidge);
  g.box(VANE_X - 3, PLATE + mainRise + 1, VANE_Z - 3, VANE_X + 3, PLATE + mainRise + 3, VANE_Z + 3, mat.copper, 'forged_metal');

  // East Cider-Wing Pitched Red Terracotta Gable Roof (running North-South)
  const wingRise = 26;
  const wingMidX = Math.floor((EAST_A + B) * 0.5);
  for (let dy = 0; dy <= wingRise; dy += 1) {
    const ry = WING_PLATE + dy;
    const xInset = Math.floor(dy * 1.1);
    const x0 = EAST_A - 4 + xInset;
    const x1 = B + 4 - xInset;
    if (x0 > x1) break;
    const tileC = (dy % 4 < 2) ? mat.roofTile : mat.roofTileDark;
    g.box(x0, ry, NORTH_D, x0 + 3, ry, wingZ1 + 4, tileC);
    g.box(x1 - 3, ry, NORTH_D, x1, ry, wingZ1 + 4, tileC);
    if (x1 - x0 <= 6) {
      g.box(x0, ry, NORTH_D, x1, ry, wingZ1 + 4, tileC);
    }
    if (x1 - x0 >= 6) {
      g.box(x0 + 3, ry, wingZ1 - 3, x1 - 3, ry, wingZ1, mat.plaster);
    }
  }
  g.box(wingMidX - 2, WING_PLATE + wingRise, NORTH_D, wingMidX + 2, WING_PLATE + wingRise + 2, wingZ1 + 4, mat.roofRidge);

  // Re-assert north chimney & hollow flue cleanly through main roof slope
  g.box(52, PLATE, C - 5, 68, 138, C + 6, mat.limestoneBase);
  g.box(51, 134, C - 6, 69, 138, C + 7, mat.limestoneTrim);
  g.clearBox(57, FLOOR1_TOP + 12, C - 2, 63, 140, C + 3);

  // =========================================================================
  // 6. FOUR-SIDED RECESSED MULLIONED WINDOWS (`glassPanes`)
  // =========================================================================
  const glassSpecs = [];

  // Main farmhouse south courtyard face (1F flanking portal + 2F across 3 bays -> 5 panes)
  for (const winX of [A + 34, EAST_A - 18]) {
    carveOrchardMullionedWindow(g, 'front', NORTH_D, winX, FLOOR1_TOP + 14, 8, 20, mat, glassSpecs);
  }
  for (const winX of [A + 34, MID, B - 34]) {
    carveOrchardMullionedWindow(g, 'front', NORTH_D, winX, FLOOR2 + 10, 8, 20, mat, glassSpecs);
  }

  // Main farmhouse north rear face (1F & 2F clear of chimney -> 4 panes)
  for (const winX of [MID + 8, B - 34]) {
    carveOrchardMullionedWindow(g, 'rear', C, winX, FLOOR1_TOP + 14, 8, 20, mat, glassSpecs);
    carveOrchardMullionedWindow(g, 'rear', C, winX, FLOOR2 + 10, 8, 20, mat, glassSpecs);
  }

  // West flank of main farmhouse (1F & 2F -> 2 panes)
  carveOrchardMullionedWindow(g, 'left', A, Math.floor((C + NORTH_D) * 0.5), FLOOR1_TOP + 14, 8, 20, mat, glassSpecs);
  carveOrchardMullionedWindow(g, 'left', A, Math.floor((C + NORTH_D) * 0.5), FLOOR2 + 10, 8, 20, mat, glassSpecs);

  // East flank of main farmhouse + east cider wing (4 panes)
  carveOrchardMullionedWindow(g, 'right', B, Math.floor((C + NORTH_D) * 0.5), FLOOR1_TOP + 14, 8, 20, mat, glassSpecs);
  carveOrchardMullionedWindow(g, 'right', B, Math.floor((C + NORTH_D) * 0.5), FLOOR2 + 10, 8, 20, mat, glassSpecs);
  carveOrchardMullionedWindow(g, 'right', B, 118, FLOOR1_TOP + 14, 8, 20, mat, glassSpecs);
  carveOrchardMullionedWindow(g, 'front', wingZ1, wingMidX, FLOOR1_TOP + 14, 8, 20, mat, glassSpecs);

  // =========================================================================
  // 7. HARVEST SHADE AWNINGS & COURTYARD BANNERS (`clothParts`)
  // =========================================================================
  const ciderAwningTilt = 1.15;
  const ciderAwningH = 0.85;
  const ciderAwningHalfH = ciderAwningH * 0.5;
  const clothSpecs = [
    {
      id: 'homestead_main_door_awning',
      position: [wx(MID + 0.5), wy(FLOOR1_TOP + 42), wz(NORTH_D + 6)],
      rotation: [-0.42, 0, 0],
      size: [2.2, 1.1],
      tint: 0xa64430,
      pin: 'top',
    },
    {
      // Sloped awning above east cider-wing doorway: Rx(-PI/2) * Ry(t - PI/2) * Rz(-PI/2)
      // keeps width along +Z and tilts the pinned top edge toward (+sin t, +cos t, 0) against the wing wall.
      id: 'homestead_cider_wing_awning',
      position: [
        wx(EAST_A - 1 - (ciderAwningHalfH * Math.sin(ciderAwningTilt)) / VS),
        round4(44.5 * VS - ciderAwningHalfH * Math.cos(ciderAwningTilt)),
        wz(118.5),
      ],
      rotation: [
        round4(-Math.PI * 0.5),
        round4(ciderAwningTilt - Math.PI * 0.5),
        round4(-Math.PI * 0.5),
      ],
      size: [1.85, ciderAwningH],
      tint: 0xc9963b,
      pin: 'top',
    },
    {
      id: 'homestead_orchard_banner_west',
      position: [wx(MID - 20), wy(FLOOR1_TOP + 26), wz(D_YARD + 3)],
      rotation: [0, 0, 0],
      size: [0.55, 1.4],
      tint: 0x4e6b48,
      pin: 'top',
    },
    {
      id: 'homestead_orchard_banner_east',
      position: [wx(MID + 20), wy(FLOOR1_TOP + 26), wz(D_YARD + 3)],
      rotation: [0, 0, 0],
      size: [0.55, 1.4],
      tint: 0xa64430,
      pin: 'top',
    },
  ];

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

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        id: c.id,
        position: Object.freeze([round4(c.position[0] + dxShift), c.position[1], round4(c.position[2] + dzShift)]),
        rotation: Object.freeze(c.rotation),
        size: Object.freeze(c.size),
        tint: c.tint,
        pin: c.pin,
      })
    )
  );

  const kineticParts = Object.freeze(
    KINETIC_PARTS.map((kp) =>
      Object.freeze({
        ...kp,
        pivot: Object.freeze([round4(kp.pivot[0] + dxShift), kp.pivot[1], round4(kp.pivot[2] + dzShift)]),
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

  // Attach real named movable child meshes for yard gate leaf and roof apple-bough weathervane
  const yardGateChild = buildYardGateChildMesh(effectiveCtx);
  yardGateChild.position.x = round4(yardGateChild.position.x + dxShift);
  yardGateChild.position.z = round4(yardGateChild.position.z + dzShift);
  const weathervaneChild = buildWeathervaneChildMesh(effectiveCtx);
  weathervaneChild.position.x = round4(weathervaneChild.position.x + dxShift);
  weathervaneChild.position.z = round4(weathervaneChild.position.z + dzShift);

  handle.object3D.children = [yardGateChild, weathervaneChild];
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,8.75,10.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.6,"hz":4.1,"floorY":0,"ceiling":7.4375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([Object.freeze({ "node": "cider_homestead_yard_gate", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([-0.9687, 0.25, 4.5]), "amplitude": 1.45, "speed": 1.4 }), Object.freeze({ "node": "cider_homestead_weathervane", "mode": "actuator", "travel": "rotate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([-0.0312, 8.25, -2.625]), "amplitude": 3.1416, "speed": 0.65 })]);
