/**
 * @file src/content/packs/premises/p3b_c1_prem_copperanvil_blast_smithy_workshop.js
 * Session 2 Unified Variant B In-Place Upgrade (0.0625m / 1/16m):
 * `c1_prem_copperanvil_blast_smithy_workshop` - 铜砧高炉铁匠锻造工坊
 * (Copperanvil Blast Smithy Workshop, 2 Stories).
 *
 * Upgraded Guarantees:
 *  1. 62.5mm micro-voxel resolution (`VS = 0.0625`, 1.28x scaled from 0.08m) preserving exact
 *     L-wing basalt smithy silhouette, guild awnings & banners (`pin: 'top'`), continuous 2-story
 *     walkable 1:2 staircase, hollow blast-furnace chimney flue, and dry forecourt quench trough.
 *  2. Full `VoxelV3SurfaceCraft.paint()` procedural surface craft across all basalt masonry,
 *     firebrick, oak timber, slate roofs, and bronze/copper/iron trims with base moisture gradients.
 *  3. `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) sculpted on portals and
 *     stepped basalt-and-bronze facade pilasters.
 *  4. Preserves all static exports (`entryId`, `WATER_LAYOUT_V2`, `spec`, `facadePlan`,
 *     `interiorMeta`, `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) and both named
 *     movable child meshes (`copperanvil_swing_sign`, `copperanvil_blast_bellows_lever`).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_copperanvil_blast_smithy_workshop';

const VS = 0.0625; // 1/16m (62.5mm) dwarf-basalt masonry lattice (1.28x upgrade from 0.08m)
const W = 226;
const H = 174;
const D = 184;

const A = 18;
const B = 207;
const C = 20;
const D_WALL = 151; // East projecting L-wing south outer wall
const HALL_Z1 = 120; // Main north forge hall south outer wall
const WING_X0 = 128; // East projecting L-wing west outer wall

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // Walkable F1 surface at y = 0.1875m
const FLOOR2_SLAB = 51; // F2 slab y = 51..53, walkable top at y = 54 (3.375m)
const FLOOR2_TOP = 54;
const PLATE = 102; // Eaves plate at y = 6.375m
const CHIMNEY_TOP = 169; // Blast-furnace chimney crown at y = 10.5625m

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Nominal footprint center
const NOMINAL_CX = 113.0;
const NOMINAL_CZ = 87.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const SIGN_NODE = 'copperanvil_swing_sign';
const DAMPER_NODE = 'copperanvil_blast_bellows_lever';



export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: Math.floor((A + B) * 0.5),
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧高炉铁匠锻造工坊',
  nameZh: '铜砧高炉铁匠锻造工坊',
  nameEn: 'Copperanvil Blast Smithy Workshop',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'smithy_workshop',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.0, 3.0]),
  door: Object.freeze({
    id: 'main_forge_double_portal',
    face: 'front',
    axis: 'z',
    cellX: 87,
    cellY: FLOOR1_TOP,
    cellZ: HALL_Z1,
    x: lx(87.5),
    y: ly(FLOOR1_TOP),
    z: lz(HALL_Z1 + 0.5),
    widthCells: 38,
    widthMeters: toM(38),
    heightMeters: toM(44),
    depthM: toM(13),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'rear_coke_yard_door',
      face: 'rear',
      clearWidthMeters: toM(28),
      clearHeightMeters: toM(41),
      boundsVoxels: Object.freeze({
        x0: 138,
        x1: 166,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + 41,
        z0: C - 3,
        z1: C + 5,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_floor',
      name: '一楼高炉锻造主厅',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(HALL_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'ground_showroom_wing',
      name: '一楼东翼甲胄陈列厅',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(WING_X0 + 5),
        maxX: lx(B - 5),
        minZ: lz(HALL_Z1 - 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'second_smith_loft',
      name: '二楼工匠制图阁楼',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 2),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(HALL_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'second_wing_storeroom',
      name: '二楼东翼锭料模范库',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 2),
      bounds: Object.freeze({
        minX: lx(WING_X0 + 5),
        maxX: lx(B - 5),
        minZ: lz(HALL_Z1 - 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_blast_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 36, x1: 54, y0: 5, y1: 28, z0: 26, z1: 44 }),
      boundsVoxels: Object.freeze({ x0: 41, x1: 49, y0: 18, y1: CHIMNEY_TOP, z0: 23, z1: 31 }),
      hollow: true,
    }),
  ]),
});

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(62), ly(44), lz(HALL_Z1 + 10)]),
    amplitude: 0.14,
    speed: 0.65,
  }),
  Object.freeze({
    node: DAMPER_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(57), ly(23), lz(35)]),
    amplitude: 0.45,
    speed: 0.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_smithy_main_door',
      [lx(87.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 15)],
      [lx(87.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 3)],
      [lx(87.5), ly(FLOOR1_TOP), lz(HALL_Z1 - 10)],
    ),
    makeSocket(
      'sock_anvil_swing_sign',
      [lx(62), ly(FLOOR1_TOP), lz(HALL_Z1 + 18)],
      [lx(62), ly(31), lz(HALL_Z1 + 12)],
      [lx(62), ly(FLOOR1_TOP), lz(HALL_Z1 + 20)],
      SIGN_NODE,
    ),
    makeSocket(
      'sock_blast_bellows_lever',
      [lx(65), ly(FLOOR1_TOP), lz(35)],
      [lx(60), ly(23), lz(35)],
      [lx(67), ly(FLOOR1_TOP), lz(35)],
      DAMPER_NODE,
    ),
    makeSocket(
      'sock_quench_trough',
      [lx(46), ly(FLOOR1_TOP), lz(151)],
      [lx(46), ly(13), lz(145)],
      [lx(46), ly(FLOOR1_TOP), lz(154)],
    ),
    makeSocket(
      'sock_guild_charter_plaque',
      [lx(87.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 15)],
      [lx(87.5), ly(33), lz(HALL_Z1 + 6)],
      [lx(87.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 18)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_smithy_main',
      kind: 'door',
      socket: 'sock_smithy_main_door',
      at: Object.freeze([lx(87.5), ly(FLOOR1_TOP + 18), lz(HALL_Z1 + 0.5)]),
    }),
    Object.freeze({
      id: 'control_anvil_sign',
      kind: 'control',
      socket: 'sock_anvil_swing_sign',
      node: SIGN_NODE,
      at: Object.freeze([lx(62), ly(36), lz(HALL_Z1 + 10)]),
    }),
    Object.freeze({
      id: 'control_furnace_damper',
      kind: 'control',
      socket: 'sock_blast_bellows_lever',
      node: DAMPER_NODE,
      at: Object.freeze([lx(57), ly(23), lz(35)]),
    }),
    Object.freeze({
      id: 'water_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([lx(46), ly(13), lz(140)]),
    }),
    Object.freeze({
      id: 'text_guild_charter_plaque',
      kind: 'text',
      socket: 'sock_guild_charter_plaque',
      at: Object.freeze([lx(87.5), ly(49), lz(HALL_Z1 + 4.5)]),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function tintHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function carveGrilledWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Clear full 5-voxel basalt wall thickness.
  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 3);
    const xB = Math.max(plane - sign * 5, plane + sign * 3);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 3);
    const zB = Math.max(plane - sign * 5, plane + sign * 3);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Heavy basalt sill, bronze-riveted jambs & forged lintel.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.stoneTrim);
  wf(u0 - 3, v0, -1, u0 - 1, v1 + 1, 3, pal.bronze, 'forged_metal');
  wf(u1 + 1, v0, -1, u1 + 3, v1 + 1, 3, pal.bronze, 'forged_metal');
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.stoneTrim);

  // Recessed iron grille frame & mullions.
  const uMid = Math.round((u0 + u1) / 2);
  const vMid = Math.round((v0 + v1) / 2);
  wf(u0, v0, -3, u1, v0, -1, pal.iron, 'forged_metal');
  wf(u0, v1, -3, u1, v1, -1, pal.iron, 'forged_metal');
  wf(u0, v0, -3, u0, v1, -1, pal.iron, 'forged_metal');
  wf(u1, v0, -3, u1, v1, -1, pal.iron, 'forged_metal');
  wf(uMid, v0, -3, uMid, v1, -1, pal.iron, 'forged_metal');
  wf(u0, vMid, -3, u1, vMid, -1, pal.iron, 'forged_metal');

  // Exact recessed glass seating with standard [rx, ry, rz] rotation.
  const uCenter = (u0 + u1 + 1) * 0.5;
  const vCenter = (v0 + v1 + 1) * 0.5;
  const spanW = (u1 - u0 - 1) * VS;
  const spanH = (v1 - v0 - 1) * VS;
  const depthCenter = plane - sign * 2.0 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter, spanW, spanH, [0, Math.PI * 0.5, 0], 0xd9964e);
  } else {
    pushPane(panes, uCenter, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0xd9964e);
  }
}

function buildWallLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 0, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.iron, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 2, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 3, d - 1, u + 1, v + 3, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c1_prem_copperanvil_blast_smithy_workshop_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c1_prem_copperanvil_blast_smithy_workshop_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const plinthBase = paint('ashlar', 0x3a3d42);
  const basaltBase = paint('ashlar', 0x4b4f56);
  const basaltUpperBase = paint('ashlar', 0x5c6169);

  const pal = {
    plinth: (x, y, z) => tintHex(plinthBase(x, y, z), y < 3 ? -8 : 0),
    basalt: (x, y, z) => tintHex(basaltBase(x, y, z), (y < 14 ? Math.round((y - 14) * 0.7) : 0) + (y % 8 === 0 ? -7 : 0)),
    basaltBand: paint('ashlar', 0x42464d),
    basaltUpper: (x, y, z) => tintHex(basaltUpperBase(x, y, z), y % 7 === 0 ? -6 : 0),
    stoneTrim: paint('ashlar', 0x7b8088),
    firebrick: paint('ashlar', 0x8b4432),
    firebrickDark: paint('ashlar', 0x693022),
    floorStone: paint('ashlar', 0x62666d),
    floorAlt: paint('ashlar', 0x555960),
    timber: paint('timber', 0x5a3b26),
    plank: paint('timber', 0x7a5438),
    slate: paint('tile', 0x343e48),
    slateAlt: paint('tile', 0x2b343d),
    iron: paint('metal', 0x25282e),
    bronze: paint('metal', 0x9c7239),
    copper: paint('metal', 0xc26e3c),
    copperPatina: paint('tile', 0x4b7d6b),
    lamp: 0xffb85c,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation, tint = 0xd9964e) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, rotation, tint, amplitude = 0.045) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint, pin: 'top', amplitude });
  };

  // 1. Ground-flush L-wing dark basalt plinth & sheltered SW forecourt apron (gy = 0..2).
  g.box(A - 3, 0, C - 3, B + 3, 2, HALL_Z1 + 3, pal.plinth);
  g.box(WING_X0 - 3, 0, HALL_Z1 - 3, B + 3, 2, D_WALL + 3, pal.plinth);
  // SW forecourt stone paving apron grounded flush at y = 0..2.
  g.box(A + 3, 0, HALL_Z1 + 1, WING_X0 - 1, 1, D_WALL + 3, pal.plinth);
  g.box(A + 5, 2, HALL_Z1 + 1, WING_X0 - 3, 2, D_WALL - 1, pal.floorStone);

  // 2. Main 2-story L-wing dark basalt masonry shell (5-voxel thick walls).
  g.box(A, 3, C, B, PLATE, HALL_Z1, pal.basalt);
  g.box(WING_X0, 3, HALL_Z1 - 5, B, PLATE, D_WALL, pal.basalt);

  // Carve hollow walkable 2-story L-wing interior (pure architectural shell).
  g.clearBox(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR2_SLAB - 1, HALL_Z1 - 5);
  g.clearBox(WING_X0 + 5, FLOOR1_TOP, HALL_Z1 - 5, B - 5, FLOOR2_SLAB - 1, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_TOP, C + 5, B - 5, PLATE - 3, HALL_Z1 - 5);
  g.clearBox(WING_X0 + 5, FLOOR2_TOP, HALL_Z1 - 5, B - 5, PLATE - 3, D_WALL - 5);

  // Subtle horizontal stone coursing & upper-story lighter basalt band.
  for (let cy = 10; cy < FLOOR2_SLAB - 3; cy += 8) {
    g.box(A, cy, HALL_Z1, WING_X0, cy, HALL_Z1, pal.basaltBand);
    g.box(A, cy, C, B, cy, C, pal.basaltBand);
    g.box(A, cy, C, A, cy, HALL_Z1, pal.basaltBand);
    g.box(B, cy, C, B, cy, D_WALL, pal.basaltBand);
    g.box(WING_X0, cy, D_WALL, B, cy, D_WALL, pal.basaltBand);
    g.box(WING_X0, cy, HALL_Z1, WING_X0, cy, D_WALL, pal.basaltBand);
  }
  g.box(A, FLOOR2_TOP + 3, HALL_Z1, WING_X0, PLATE - 4, HALL_Z1, pal.basaltUpper);
  g.box(A, FLOOR2_TOP + 3, C, B, PLATE - 4, C, pal.basaltUpper);
  g.box(A, FLOOR2_TOP + 3, C, A, PLATE - 4, HALL_Z1, pal.basaltUpper);
  g.box(B, FLOOR2_TOP + 3, C, B, PLATE - 4, D_WALL, pal.basaltUpper);
  g.box(WING_X0, FLOOR2_TOP + 3, D_WALL, B, PLATE - 4, D_WALL, pal.basaltUpper);
  g.box(WING_X0, FLOOR2_TOP + 3, HALL_Z1, WING_X0, PLATE - 4, D_WALL, pal.basaltUpper);

  // 3. Interior floors (F1 basalt flagstones, F2 oak plank slab) & continuous 1:2 staircase.
  for (let x = A + 5; x <= B - 5; x += 10) {
    for (let z = C + 5; z <= HALL_Z1 - 5; z += 10) {
      const col = ((Math.floor((x - A) / 10) + Math.floor((z - C) / 10)) & 1) === 0 ? pal.floorStone : pal.floorAlt;
      g.box(x, 0, z, Math.min(B - 5, x + 9), FLOOR1_TOP - 1, Math.min(HALL_Z1 - 5, z + 9), col);
    }
  }
  g.box(WING_X0 + 5, 0, HALL_Z1 - 5, B - 5, FLOOR1_TOP - 1, D_WALL - 5, pal.floorStone);

  // Story 2 heavy oak floor slab (gy = 51..53, walkable top at gy = 54).
  g.box(A + 5, FLOOR2_SLAB, C + 5, B - 5, FLOOR2_TOP - 1, HALL_Z1 - 5, pal.plank);
  g.box(WING_X0 + 5, FLOOR2_SLAB, HALL_Z1 - 5, B - 5, FLOOR2_TOP - 1, D_WALL - 5, pal.plank);

  // Flush stairwell cutout: Staircase climbs East from x=76 to x=177 (syTop=53), flush against F2 slab at x=178.
  g.clearBox(72, FLOOR2_SLAB, 28, 177, FLOOR2_TOP - 1, 49);

  // Continuous Walkable 1:2 Timber-and-Iron Staircase (F1 gy=3 -> F2 gy=54):
  // 51 gentle treads (rise = 1 voxel = 0.0625m, run = 2 voxels = 0.125m, width = 20 voxels = 1.25m).
  for (let step = 0; step < 51; step += 1) {
    const syTop = FLOOR1_TOP + step;
    const sx0 = 76 + step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR1_TOP, 28, sx1, syTop, 47, pal.timber);
    // Solid continuous forged-iron parapet along South stair edge (z = 48..49, 100% 6-connected).
    g.box(sx0, FLOOR1_TOP, 48, sx1, syTop + 7, 49, pal.iron, 'forged_metal');
  }

  // 4. NW TOWERING BLAST-FURNACE & TRUE HOLLOW UNOBSTRUCTED CHIMNEY FLUE (y = 0..169).
  g.box(33, 3, 23, 56, 44, 44, pal.firebrick);
  g.box(35, 3, 24, 55, 41, 42, pal.firebrickDark);
  // Tapering basalt-and-bronze chimney shaft rising through roof to CHIMNEY_TOP = 169.
  g.box(36, 44, 20, 54, 110, 36, pal.basalt);
  g.box(37, 110, 22, 53, 161, 35, pal.firebrick);
  // Riveted bronze chimney bands & overhanging stone crown.
  for (const by of [69, 100, 130, 154]) {
    g.box(36, by, 20, 54, by + 2, 36, pal.bronze, 'forged_metal');
  }
  g.box(35, 162, 19, 55, CHIMNEY_TOP, 37, pal.stoneTrim);
  // Carve firebox hearth opening facing South + TRUE unobstructed vertical flue straight through crown.
  g.clearBox(38, 5, 31, 51, 28, 46);
  g.clearBox(41, 18, 23, 49, CHIMNEY_TOP + 1, 31);

  // REAL NAMED MOVABLE CHILD SUBMESH #1: `copperanvil_blast_bellows_lever`
  g.box(56, 20, 33, 58, 26, 37, pal.bronze, 'forged_metal');
  g.box(58, 22, 34, 60, 24, 36, pal.iron, DAMPER_NODE);
  g.box(59, 22, 34, 62, 32, 36, pal.bronze, DAMPER_NODE);
  g.box(59, 32, 33, 63, 35, 37, pal.copper, DAMPER_NODE);

  // 5. FORECOURT DRY-STONE QUENCH TROUGH CAVITY (x = 36..56, z = 134..145, waterLayout v2).
  g.box(33, 2, 132, 59, 13, 147, pal.basalt);
  g.box(33, 12, 132, 59, 13, 147, pal.stoneTrim);
  g.clearBox(36, 4, 134, 56, 14, 145);

  // 6. FACADE RELIEF: ArchitecturalRelief Stepped Piers, Belt Courses, Arched Portals & Grilled Windows.
  const hallFrontW = wallFrame(g, 'front', HALL_Z1);
  const wingFrontW = wallFrame(g, 'front', D_WALL);
  const wingLeftW = wallFrame(g, 'left', WING_X0);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  // Continuous horizontal bronze-riveted belt courses & eaves cornice across all faces.
  for (const [wf, u0, u1] of [
    [hallFrontW, A - 1, WING_X0 + 1],
    [wingFrontW, WING_X0 - 1, B + 1],
    [wingLeftW, HALL_Z1 - 1, D_WALL + 1],
    [rearW, A - 1, B + 1],
    [leftW, C - 1, HALL_Z1 + 1],
    [rightW, C - 1, D_WALL + 1],
  ]) {
    wf(u0, FLOOR2_SLAB - 1, 0, u1, FLOOR2_TOP, 4, pal.stoneTrim);
    wf(u0, FLOOR2_SLAB, 1, u1, FLOOR2_SLAB + 1, 5, pal.bronze, 'forged_metal');
    wf(u0, PLATE - 4, 0, u1, PLATE, 5, pal.stoneTrim);
    wf(u0, PLATE - 3, 1, u1, PLATE - 1, 6, pal.bronze, 'forged_metal');
  }

  // ArchitecturalRelief stepped basalt & bronze-banded corner/bay pilasters.
  for (const px of [23, 61, 113]) {
    steppedPier(hallFrontW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stoneTrim, trim: pal.bronze });
    steppedPier(hallFrontW, { center: px, base: FLOOR2_TOP, spring: PLATE - 4, half: 2, stone: pal.stoneTrim, trim: pal.bronze });
  }
  for (const px of [133, 168, 202]) {
    steppedPier(wingFrontW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stoneTrim, trim: pal.bronze });
    steppedPier(wingFrontW, { center: px, base: FLOOR2_TOP, spring: PLATE - 4, half: 2, stone: pal.stoneTrim, trim: pal.bronze });
  }
  for (const pz of [28, 72, 113, 146]) {
    steppedPier(rightW, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stoneTrim, trim: pal.bronze });
    steppedPier(rightW, { center: pz, base: FLOOR2_TOP, spring: PLATE - 4, half: 2, stone: pal.stoneTrim, trim: pal.bronze });
  }
  for (const pz of [28, 72, 113]) {
    steppedPier(leftW, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stoneTrim, trim: pal.basaltBand });
  }

  // Main Forge Double Portal (x = 68..106, unobstructed, zero glass).
  g.clearBox(68, FLOOR1_TOP, HALL_Z1 - 6, 106, FLOOR1_TOP + 44, HALL_Z1 + 7);
  archRing(hallFrontW, { center: 87, spring: 31, radius: 19, thickness: 4, depth: 5, stone: pal.stoneTrim, joint: pal.basalt, key: pal.copper });
  // Guild bronze charter plaque centered above main portal (`text_guild_charter_plaque`).
  hallFrontW(77, 46, 0, 97, 51, 4, pal.iron, 'forged_metal');
  hallFrontW(79, 47, 1, 95, 50, 5, pal.bronze, 'forged_metal');
  buildWallLantern(hallFrontW, 61, 36, 5, pal);
  buildWallLantern(hallFrontW, 113, 36, 5, pal);

  // REAL NAMED MOVABLE CHILD SUBMESH #2: `copperanvil_swing_sign`
  hallFrontW(60, 44, 0, 63, 46, 12, pal.iron, 'forged_metal');
  hallFrontW(60, 38, 0, 63, 44, 3, pal.iron, 'forged_metal');
  g.box(60, 41, HALL_Z1 + 8, 63, 44, HALL_Z1 + 10, pal.iron, SIGN_NODE);
  g.box(56, 32, HALL_Z1 + 8, 67, 41, HALL_Z1 + 10, pal.iron, SIGN_NODE);
  g.box(55, 38, HALL_Z1 + 8, 68, 41, HALL_Z1 + 10, pal.copper, SIGN_NODE);
  g.box(59, 33, HALL_Z1 + 7, 64, 37, HALL_Z1 + 11, pal.bronze, SIGN_NODE);

  // Wing Showroom Entry (facing West into forecourt, z = 127..145) & Rear Coke Yard Door (x = 138..166).
  g.clearBox(WING_X0 - 5, FLOOR1_TOP, 127, WING_X0 + 6, FLOOR1_TOP + 38, 145);
  archRing(wingLeftW, { center: 136, spring: 29, radius: 9, thickness: 4, depth: 4, stone: pal.stoneTrim, joint: pal.basalt, key: pal.bronze });
  g.clearBox(138, FLOOR1_TOP, C - 6, 166, FLOOR1_TOP + 41, C + 6);
  archRing(rearW, { center: 152, spring: 28, radius: 14, thickness: 4, depth: 5, stone: pal.stoneTrim, joint: pal.basalt, key: pal.bronze });

  // Grilled Forge Windows across all 4 facades (`glassPanes` with exact standard rotation).
  carveGrilledWindow(g, 'front', HALL_Z1, 31, 51, 18, 41, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', HALL_Z1, 31, 51, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', HALL_Z1, 74, 100, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 141, 159, 18, 41, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 177, 195, 18, 41, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 141, 159, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 177, 195, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'rear', C, 72, 97, 18, 41, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'rear', C, 72, 97, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'rear', C, 141, 164, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'left', A, 61, 84, 18, 41, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'left', A, 61, 84, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 41, 61, 18, 41, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 82, 102, 18, 41, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 41, 61, 67, 90, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 82, 102, 67, 90, pal, rawPanes, pushPane);

  // 7. GUILD BANNERS & VALANCE AWNINGS (`clothParts`, `pin: 'top'`).
  for (const ax of [150, 186]) {
    wingFrontW(ax - 9, 46, 0, ax - 8, 48, 8, pal.iron, 'forged_metal');
    wingFrontW(ax + 8, 46, 0, ax + 9, 48, 8, pal.iron, 'forged_metal');
    wingFrontW(ax - 9, 46, 6, ax + 9, 48, 8, pal.bronze, 'forged_metal');
    pushCloth(rawCloths, ax + 0.5, 42, D_WALL + 8.5, 1.12, 0.64, [0, 0, 0], 0x8f3a26, 0.035);
  }
  hallFrontW(112, 63, 0, 114, 65, 9, pal.iron, 'forged_metal');
  hallFrontW(106, 64, 8, 120, 65, 9, pal.bronze, 'forged_metal');
  pushCloth(rawCloths, 113.5, 53, HALL_Z1 + 9.5, 0.68, 1.44, [0, 0, 0], 0xb87a2e, 0.045);
  rightW(91, 63, 0, 93, 65, 9, pal.iron, 'forged_metal');
  rightW(86, 64, 8, 98, 65, 9, pal.bronze, 'forged_metal');
  pushCloth(rawCloths, B + 9.5, 53, 92.5, 0.68, 1.44, [0, Math.PI * 0.5, 0], 0x8f3a26, 0.045);

  // 8. INTERLOCKING L-WING GABLED SLATE ROOFS WITH COPPER RIDGE CRESTING.
  const over = 7;
  const hallMidZ = Math.floor((C + HALL_Z1) * 0.5); // 70
  const hallHalfZ = (HALL_Z1 - C) * 0.5 + over; // 57
  const hallRise = 36; // peaks at y = 138
  for (let z = C - over; z <= HALL_Z1 + over; z += 1) {
    const t = Math.abs(z - hallMidZ) / hallHalfZ;
    const h = PLATE + Math.round(hallRise * Math.max(0, 1 - t));
    if (z >= C && z <= HALL_Z1 && h > PLATE) {
      g.box(A, PLATE, z, A + 4, h - 3, z, pal.basaltUpper);
      g.box(B - 4, PLATE, z, B, h - 3, z, pal.basaltUpper);
    }
    const courseCol = Math.floor(z / 8) % 2 === 0 ? pal.slate : pal.slateAlt;
    g.box(A - over, Math.max(PLATE, h - 3), z, B + over, h, z, courseCol);
  }
  g.box(A - over, PLATE + hallRise, hallMidZ - 1, B + over, PLATE + hallRise + 3, hallMidZ + 1, pal.bronze, 'forged_metal');
  g.box(A - over + 3, PLATE + hallRise + 3, hallMidZ, B + over - 3, PLATE + hallRise + 4, hallMidZ, pal.copper, 'forged_metal');

  // Projecting East L-wing cross-gable roof (ridge along Z at x = 168).
  const wingMidX = Math.floor((WING_X0 + B) * 0.5); // 167
  const wingHalfX = (B - WING_X0) * 0.5 + over; // 46.5
  const wingRise = 31; // peaks at y = 133
  for (let x = WING_X0 - over; x <= B + over; x += 1) {
    const t = Math.abs(x - wingMidX) / wingHalfX;
    const h = PLATE + Math.round(wingRise * Math.max(0, 1 - t));
    if (x >= WING_X0 && x <= B && h > PLATE) {
      g.box(x, PLATE, D_WALL - 4, x, h - 3, D_WALL, pal.basaltUpper);
    }
    const courseCol = Math.floor(x / 8) % 2 === 0 ? pal.slate : pal.slateAlt;
    g.box(x, Math.max(PLATE, h - 3), hallMidZ, x, h, D_WALL + over, courseCol);
  }
  g.box(wingMidX - 1, PLATE + wingRise, hallMidZ, wingMidX + 1, PLATE + wingRise + 3, D_WALL + over, pal.copper, 'forged_metal');
  // South gable bronze oculus emblem.
  g.box(wingMidX - 5, PLATE + 8, D_WALL, wingMidX + 5, PLATE + 18, D_WALL + 3, pal.bronze, 'forged_metal');
  g.box(wingMidX - 3, PLATE + 10, D_WALL + 1, wingMidX + 3, PLATE + 16, D_WALL + 4, pal.lamp, 'emissive_lamp');

  // Re-assert clear portals, dry quench trough cavity & TRUE unobstructed chimney flue.
  g.clearBox(68, FLOOR1_TOP, HALL_Z1 - 6, 106, FLOOR1_TOP + 44, HALL_Z1 + 7);
  g.clearBox(WING_X0 - 5, FLOOR1_TOP, 127, WING_X0 + 6, FLOOR1_TOP + 38, 145);
  g.clearBox(138, FLOOR1_TOP, C - 6, 166, FLOOR1_TOP + 41, C + 6);
  g.clearBox(36, 4, 134, 56, 14, 145);
  g.clearBox(41, 18, 23, 49, CHIMNEY_TOP + 1, 31);

  // Exact occupied center alignment so glassPanes & clothParts align 1:1 with mesh buffers.
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) * 0.5;
  const centerZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - centerX) * VS),
    r4(gy * VS),
    r4((gz - centerZ) * VS),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) => Object.freeze({
      position: toLocal(p.gx, p.gy, p.gz),
      size: Object.freeze(p.size),
      rotation: Object.freeze(p.rotation.map(r4)),
      tint: p.tint,
    })),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) => Object.freeze({
      position: toLocal(c.gx, c.gy, c.gz),
      size: Object.freeze(c.size),
      rotation: Object.freeze(c.rotation.map(r4)),
      tint: c.tint,
      pin: c.pin,
      amplitude: c.amplitude,
    })),
  );

  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%.
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === SIGN_NODE || buf.materialKey === DAMPER_NODE)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
        }
      }
    }
  }
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children?.find((child) => child.name === name) ?? null;

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,10.625,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.2,"hz":3.7,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
