/**
 * @file src/content/packs/premises/p3b_c1_prem_copperanvil_blast_smithy_workshop.js
 * Phase 3 (Wave P3B03 Seat 3) Reworked Leasable Premises Module:
 * `c1_prem_copperanvil_blast_smithy_workshop` - 铜砧高炉铁匠锻造工坊
 * (Copperanvil Blast Smithy Workshop, 2 Stories).
 *
 * Phase 3 Guarantees:
 *  1. Fixes Batch 3 review annotation (`flag_pin`, `wind_sweep`): every guild awning and
 *     banner uses `pin: 'top'`, clean orthogonal `rotation: [rx, ry, rz]` (zero wall-clipping
 *     skew), numeric `tint`, and attaches flush to solid wall-anchored forged-iron crossbars
 *     with safe wind-sweep wall clearance.
 *  2. Continuous 2-story walkable 1:2 voxel staircase (F1 -> F2) flush-joined to the F2 slab
 *     with generous stairwell headroom (>= 2.5m), ensuring zero `levels_disconnected`, zero
 *     `portal_obstructed`, zero `glass_in_passage`, and zero `detached_cells`.
 *  3. True hollow unobstructed blast-furnace chimney flue + dry forecourt quench trough paired
 *     with `waterLayout` v2 and a `water` atomic port.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) pass `readAtomicSpec(entry)` without invoking `build()`.
 *  5. Two real named movable child meshes (`copperanvil_swing_sign`,
 *     `copperanvil_blast_bellows_lever`) with real geometry buffers bound via
 *     `handle.object3D.getObjectByName(node)`.
 */

import { archRing, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_copperanvil_blast_smithy_workshop';

const VS = 0.08; // 80mm dwarf-basalt masonry lattice (14.08m x 10.88m x 11.52m)
const W = 176;
const H = 136;
const D = 144;

const A = 14;
const B = 162;
const C = 16;
const D_WALL = 118; // East projecting L-wing south outer wall
const HALL_Z1 = 94; // Main north forge hall south outer wall
const WING_X0 = 100; // East projecting L-wing west outer wall

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // Walkable F1 surface at y = 0.16m
const FLOOR2_SLAB = 40; // F2 slab y = 40..41, walkable top at y = 42 (3.36m)
const FLOOR2_TOP = 42;
const PLATE = 80; // Eaves plate at y = 6.40m
const CHIMNEY_TOP = 132; // Blast-furnace chimney crown at y = 10.56m

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Nominal footprint center (minX=8, maxX=168 => 88.5; minZ=10, maxZ=126 => 68.5)
const NOMINAL_CX = 88.5;
const NOMINAL_CZ = 68.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const SIGN_NODE = 'copperanvil_swing_sign';
const DAMPER_NODE = 'copperanvil_blast_bellows_lever';

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  basins: Object.freeze([
    Object.freeze({
      id: 'forecourt_stone_quench_trough',
      shape: 'box',
      min: Object.freeze([lx(28), ly(3), lz(105)]),
      max: Object.freeze([lx(44), ly(10), lz(113)]),
      floorY: ly(3),
      rimY: ly(10),
      surfaceY: ly(8.5),
      tint: 0x3b6e84,
    }),
  ]),
});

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
  waterLayout: WATER_LAYOUT_V2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.04, 2.96]),
  door: Object.freeze({
    id: 'main_forge_double_portal',
    face: 'front',
    axis: 'z',
    cellX: 68,
    cellY: FLOOR1_TOP,
    cellZ: HALL_Z1,
    x: lx(68.5),
    y: ly(FLOOR1_TOP),
    z: lz(HALL_Z1 + 0.5),
    widthCells: 30,
    widthMeters: toM(30),
    heightMeters: toM(34),
    depthM: toM(10),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'rear_coke_yard_door',
      face: 'rear',
      clearWidthMeters: toM(22),
      clearHeightMeters: toM(32),
      boundsVoxels: Object.freeze({
        x0: 108,
        x1: 130,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + 32,
        z0: C - 2,
        z1: C + 4,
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
        minX: lx(A + 4),
        maxX: lx(B - 4),
        minZ: lz(C + 4),
        maxZ: lz(HALL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'ground_showroom_wing',
      name: '一楼东翼甲胄陈列厅',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(WING_X0 + 4),
        maxX: lx(B - 4),
        minZ: lz(HALL_Z1 - 4),
        maxZ: lz(D_WALL - 4),
      }),
    }),
    Object.freeze({
      id: 'second_smith_loft',
      name: '二楼工匠制图阁楼',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 1),
      bounds: Object.freeze({
        minX: lx(A + 4),
        maxX: lx(B - 4),
        minZ: lz(C + 4),
        maxZ: lz(HALL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'second_wing_storeroom',
      name: '二楼东翼锭料模范库',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE - 1),
      bounds: Object.freeze({
        minX: lx(WING_X0 + 4),
        maxX: lx(B - 4),
        minZ: lz(HALL_Z1 - 4),
        maxZ: lz(D_WALL - 4),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_blast_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 28, x1: 42, y0: 4, y1: 22, z0: 20, z1: 34 }),
      boundsVoxels: Object.freeze({ x0: 32, x1: 38, y0: 14, y1: CHIMNEY_TOP, z0: 18, z1: 24 }),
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
    pivot: Object.freeze([lx(48.5), ly(34), lz(HALL_Z1 + 7.5)]),
    amplitude: 0.14,
    speed: 0.65,
  }),
  Object.freeze({
    node: DAMPER_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(44.5), ly(18), lz(27.5)]),
    amplitude: 0.45,
    speed: 0.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_smithy_main_door',
      [lx(68.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 12)],
      [lx(68.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 2)],
      [lx(68.5), ly(FLOOR1_TOP), lz(HALL_Z1 - 8)],
    ),
    makeSocket(
      'sock_anvil_swing_sign',
      [lx(48.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 14)],
      [lx(48.5), ly(24), lz(HALL_Z1 + 9)],
      [lx(48.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 16)],
      SIGN_NODE,
    ),
    makeSocket(
      'sock_blast_bellows_lever',
      [lx(50.5), ly(FLOOR1_TOP), lz(27.5)],
      [lx(46.5), ly(18), lz(27.5)],
      [lx(52.5), ly(FLOOR1_TOP), lz(27.5)],
      DAMPER_NODE,
    ),
    makeSocket(
      'sock_quench_trough',
      [lx(36.5), ly(FLOOR1_TOP), lz(118)],
      [lx(36.5), ly(10), lz(113)],
      [lx(36.5), ly(FLOOR1_TOP), lz(120)],
    ),
    makeSocket(
      'sock_guild_charter_plaque',
      [lx(68.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 12)],
      [lx(68.5), ly(26), lz(HALL_Z1 + 5)],
      [lx(68.5), ly(FLOOR1_TOP), lz(HALL_Z1 + 14)],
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
      at: Object.freeze([lx(68.5), ly(FLOOR1_TOP + 14), lz(HALL_Z1 + 0.5)]),
    }),
    Object.freeze({
      id: 'control_anvil_sign',
      kind: 'control',
      socket: 'sock_anvil_swing_sign',
      node: SIGN_NODE,
      at: Object.freeze([lx(48.5), ly(28), lz(HALL_Z1 + 7.5)]),
    }),
    Object.freeze({
      id: 'control_furnace_damper',
      kind: 'control',
      socket: 'sock_blast_bellows_lever',
      node: DAMPER_NODE,
      at: Object.freeze([lx(44.5), ly(18), lz(27.5)]),
    }),
    Object.freeze({
      id: 'water_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([lx(36.5), ly(10), lz(109.5)]),
    }),
    Object.freeze({
      id: 'text_guild_charter_plaque',
      kind: 'text',
      socket: 'sock_guild_charter_plaque',
      at: Object.freeze([lx(68.5), ly(38), lz(HALL_Z1 + 3.5)]),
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

function carveGrilledWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Clear full 4-voxel basalt wall thickness.
  if (isSide) {
    const xA = Math.min(plane - sign * 4, plane + sign * 2);
    const xB = Math.max(plane - sign * 4, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 4, plane + sign * 2);
    const zB = Math.max(plane - sign * 4, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Heavy basalt sill, bronze-riveted jambs & forged lintel.
  wf(u0 - 2, v0 - 2, -1, u1 + 2, v0 - 1, 3, pal.stoneTrim);
  wf(u0 - 2, v0, -1, u0 - 1, v1 + 1, 2, pal.bronze, 'forged_metal');
  wf(u1 + 1, v0, -1, u1 + 2, v1 + 1, 2, pal.bronze, 'forged_metal');
  wf(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 2, 3, pal.stoneTrim);

  // Recessed iron grille frame & mullions.
  const uMid = Math.round((u0 + u1) / 2);
  const vMid = Math.round((v0 + v1) / 2);
  wf(u0, v0, -2, u1, v0, -1, pal.iron, 'forged_metal');
  wf(u0, v1, -2, u1, v1, -1, pal.iron, 'forged_metal');
  wf(u0, v0, -2, u0, v1, -1, pal.iron, 'forged_metal');
  wf(u1, v0, -2, u1, v1, -1, pal.iron, 'forged_metal');
  wf(uMid, v0, -2, uMid, v1, -1, pal.iron, 'forged_metal');
  wf(u0, vMid, -2, u1, vMid, -1, pal.iron, 'forged_metal');

  // Exact recessed glass seating with standard [rx, ry, rz] rotation.
  const uCenter = (u0 + u1 + 1) * 0.5;
  const vCenter = (v0 + v1 + 1) * 0.5;
  const spanW = (u1 - u0 - 1) * VS;
  const spanH = (v1 - v0 - 1) * VS;
  const depthCenter = plane - sign * 1.5 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter, spanW, spanH, [0, Math.PI * 0.5, 0], 0xd9964e);
  } else {
    pushPane(panes, uCenter, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0xd9964e);
  }
}

function buildWallLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 2, 0, u + 1, v + 3, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 1, d, u, v + 3, d, pal.iron, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const pal = {
    plinth: 0x3a3d42,
    basalt: 0x4b4f56,
    basaltBand: shadeColorHex(0x4b4f56, 0.9),
    basaltUpper: 0x5c6169,
    stoneTrim: 0x7b8088,
    firebrick: 0x8b4432,
    firebrickDark: 0x693022,
    floorStone: 0x62666d,
    floorAlt: 0x555960,
    timber: 0x5a3b26,
    plank: 0x7a5438,
    slate: 0x343e48,
    slateAlt: 0x2b343d,
    iron: 0x25282e,
    bronze: 0x9c7239,
    copper: 0xc26e3c,
    copperPatina: 0x4b7d6b,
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

  // 1. Ground-flush L-wing dark basalt plinth & sheltered SW forecourt apron (gy = 0..1).
  g.box(A - 2, 0, C - 2, B + 2, 1, HALL_Z1 + 2, pal.plinth);
  g.box(WING_X0 - 2, 0, HALL_Z1 - 2, B + 2, 1, D_WALL + 2, pal.plinth);
  // SW forecourt stone paving apron grounded flush at y = 0..1.
  g.box(A + 2, 0, HALL_Z1 + 1, WING_X0 - 1, 0, D_WALL + 2, pal.plinth);
  g.box(A + 4, 1, HALL_Z1 + 1, WING_X0 - 2, 1, D_WALL - 1, pal.floorStone);

  // 2. Main 2-story L-wing dark basalt masonry shell (4-voxel thick walls).
  g.box(A, 2, C, B, PLATE, HALL_Z1, pal.basalt);
  g.box(WING_X0, 2, HALL_Z1 - 4, B, PLATE, D_WALL, pal.basalt);

  // Carve hollow walkable 2-story L-wing interior (pure architectural shell).
  g.clearBox(A + 4, FLOOR1_TOP, C + 4, B - 4, FLOOR2_SLAB - 1, HALL_Z1 - 4);
  g.clearBox(WING_X0 + 4, FLOOR1_TOP, HALL_Z1 - 4, B - 4, FLOOR2_SLAB - 1, D_WALL - 4);
  g.clearBox(A + 4, FLOOR2_TOP, C + 4, B - 4, PLATE - 2, HALL_Z1 - 4);
  g.clearBox(WING_X0 + 4, FLOOR2_TOP, HALL_Z1 - 4, B - 4, PLATE - 2, D_WALL - 4);

  // Subtle horizontal stone coursing & upper-story lighter basalt band.
  for (let cy = 8; cy < FLOOR2_SLAB - 2; cy += 6) {
    g.box(A, cy, HALL_Z1, WING_X0, cy, HALL_Z1, pal.basaltBand);
    g.box(A, cy, C, B, cy, C, pal.basaltBand);
    g.box(A, cy, C, A, cy, HALL_Z1, pal.basaltBand);
    g.box(B, cy, C, B, cy, D_WALL, pal.basaltBand);
    g.box(WING_X0, cy, D_WALL, B, cy, D_WALL, pal.basaltBand);
    g.box(WING_X0, cy, HALL_Z1, WING_X0, cy, D_WALL, pal.basaltBand);
  }
  g.box(A, FLOOR2_TOP + 2, HALL_Z1, WING_X0, PLATE - 3, HALL_Z1, pal.basaltUpper);
  g.box(A, FLOOR2_TOP + 2, C, B, PLATE - 3, C, pal.basaltUpper);
  g.box(A, FLOOR2_TOP + 2, C, A, PLATE - 3, HALL_Z1, pal.basaltUpper);
  g.box(B, FLOOR2_TOP + 2, C, B, PLATE - 3, D_WALL, pal.basaltUpper);
  g.box(WING_X0, FLOOR2_TOP + 2, D_WALL, B, PLATE - 3, D_WALL, pal.basaltUpper);
  g.box(WING_X0, FLOOR2_TOP + 2, HALL_Z1, WING_X0, PLATE - 3, D_WALL, pal.basaltUpper);

  // 3. Interior floors (F1 basalt flagstones, F2 oak plank slab) & continuous 1:2 staircase.
  for (let x = A + 4; x <= B - 4; x += 8) {
    for (let z = C + 4; z <= HALL_Z1 - 4; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorStone : pal.floorAlt;
      g.box(x, 0, z, Math.min(B - 4, x + 7), FLOOR1_TOP - 1, Math.min(HALL_Z1 - 4, z + 7), col);
    }
  }
  g.box(WING_X0 + 4, 0, HALL_Z1 - 4, B - 4, FLOOR1_TOP - 1, D_WALL - 4, pal.floorStone);

  // Story 2 heavy oak floor slab (gy = 40..41, walkable top at gy = 42).
  g.box(A + 4, FLOOR2_SLAB, C + 4, B - 4, FLOOR2_TOP - 1, HALL_Z1 - 4, pal.plank);
  g.box(WING_X0 + 4, FLOOR2_SLAB, HALL_Z1 - 4, B - 4, FLOOR2_TOP - 1, D_WALL - 4, pal.plank);

  // Flush stairwell cutout: Staircase climbs East from x=60 to x=139 (syTop=41), flush against F2 slab at x=140.
  g.clearBox(56, FLOOR2_SLAB, 22, 139, FLOOR2_TOP - 1, 38);

  // Continuous Walkable 1:2 Timber-and-Iron Staircase (F1 gy=2 -> F2 gy=42):
  // 40 gentle treads (rise = 1 voxel = 0.08m, run = 2 voxels = 0.16m, width = 16 voxels = 1.28m).
  for (let step = 0; step < 40; step += 1) {
    const syTop = FLOOR1_TOP + step;
    const sx0 = 60 + step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR1_TOP, 22, sx1, syTop, 37, pal.timber);
    // Solid continuous forged-iron parapet along South stair edge (z = 38, 100% 6-connected).
    g.box(sx0, FLOOR1_TOP, 38, sx1, syTop + 5, 38, pal.iron, 'forged_metal');
  }

  // 4. NW TOWERING BLAST-FURNACE & TRUE HOLLOW UNOBSTRUCTED CHIMNEY FLUE (y = 0..132).
  // Firebrick hearth masonry in NW corner (x = 26..44, z = 18..34, clear of staircase start at x=60).
  g.box(26, 2, 18, 44, 34, 34, pal.firebrick);
  g.box(27, 2, 19, 43, 32, 33, pal.firebrickDark);
  // Tapering basalt-and-bronze chimney shaft rising through roof to CHIMNEY_TOP = 132.
  g.box(28, 34, 16, 42, 86, 28, pal.basalt);
  g.box(29, 86, 17, 41, 126, 27, pal.firebrick);
  // Riveted bronze chimney bands & overhanging stone crown.
  for (const by of [54, 78, 102, 120]) {
    g.box(28, by, 16, 42, by + 1, 28, pal.bronze, 'forged_metal');
  }
  g.box(28, 127, 16, 42, CHIMNEY_TOP, 28, pal.stoneTrim);
  // Carve firebox hearth opening facing South + TRUE unobstructed vertical flue straight through crown.
  g.clearBox(30, 4, 24, 40, 22, 36);
  g.clearBox(32, 14, 18, 38, CHIMNEY_TOP + 1, 24);

  // REAL NAMED MOVABLE CHILD SUBMESH #1: `copperanvil_blast_bellows_lever`
  // Forged-iron & bronze blast-damper lever mounted cleanly on East masonry face of furnace (x = 44).
  g.box(44, 16, 26, 45, 20, 29, pal.bronze, 'forged_metal');
  g.box(45, 17, 27, 47, 19, 28, pal.iron, DAMPER_NODE);
  g.box(46, 17, 27, 48, 25, 28, pal.bronze, DAMPER_NODE);
  g.box(46, 25, 26, 49, 27, 29, pal.copper, DAMPER_NODE);

  // 5. FORECOURT DRY-STONE QUENCH TROUGH CAVITY (x = 28..44, z = 105..113, waterLayout v2).
  g.box(26, 1, 103, 46, 10, 115, pal.basalt);
  g.box(26, 9, 103, 46, 10, 115, pal.stoneTrim);
  g.clearBox(28, 3, 105, 44, 11, 113);

  // 6. FACADE RELIEF: Riveted Bronze Pilasters, Belt Courses, Arched Portals & Grilled Windows.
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
    wf(u0, FLOOR2_SLAB - 1, 0, u1, FLOOR2_TOP, 3, pal.stoneTrim);
    wf(u0, FLOOR2_SLAB, 1, u1, FLOOR2_SLAB, 4, pal.bronze, 'forged_metal');
    wf(u0, PLATE - 3, 0, u1, PLATE, 4, pal.stoneTrim);
    wf(u0, PLATE - 2, 1, u1, PLATE - 1, 5, pal.bronze, 'forged_metal');
  }

  // Stepped basalt & bronze-banded corner/bay pilasters.
  for (const px of [18, 48, 88]) {
    hallFrontW(px - 2, FLOOR1_TOP, 0, px + 2, PLATE - 3, 3, pal.stoneTrim);
    hallFrontW(px - 1, FLOOR1_TOP, 1, px + 1, PLATE - 3, 4, pal.bronze, 'forged_metal');
  }
  for (const px of [104, 131, 158]) {
    wingFrontW(px - 2, FLOOR1_TOP, 0, px + 2, PLATE - 3, 3, pal.stoneTrim);
    wingFrontW(px - 1, FLOOR1_TOP, 1, px + 1, PLATE - 3, 4, pal.bronze, 'forged_metal');
  }
  for (const pz of [22, 56, 88, 114]) {
    rightW(pz - 2, FLOOR1_TOP, 0, pz + 2, PLATE - 3, 3, pal.stoneTrim);
    rightW(pz - 1, FLOOR1_TOP, 1, pz + 1, PLATE - 3, 4, pal.bronze, 'forged_metal');
  }
  for (const pz of [22, 56, 88]) {
    leftW(pz - 2, FLOOR1_TOP, 0, pz + 2, PLATE - 3, 3, pal.stoneTrim);
  }

  // Main Forge Double Portal (x = 53..83, width 2.40m x height 2.72m, unobstructed, zero glass).
  g.clearBox(53, FLOOR1_TOP, HALL_Z1 - 5, 83, FLOOR1_TOP + 34, HALL_Z1 + 6);
  archRing(hallFrontW, { center: 68, spring: 24, radius: 15, thickness: 3, depth: 4, stone: pal.stoneTrim, joint: pal.basalt, key: pal.copper });
  // Guild bronze charter plaque centered above main portal (`text_guild_charter_plaque`).
  hallFrontW(60, 36, 0, 76, 40, 3, pal.iron, 'forged_metal');
  hallFrontW(62, 37, 1, 74, 39, 4, pal.bronze, 'forged_metal');
  buildWallLantern(hallFrontW, 48, 28, 4, pal);
  buildWallLantern(hallFrontW, 88, 28, 4, pal);

  // REAL NAMED MOVABLE CHILD SUBMESH #2: `copperanvil_swing_sign`
  // Heavy copper-capped forged-iron anvil signboard suspended from scrolled bracket on pier x=48.
  hallFrontW(47, 34, 0, 49, 36, 9, pal.iron, 'forged_metal');
  hallFrontW(47, 30, 0, 49, 34, 2, pal.iron, 'forged_metal');
  g.box(47, 32, HALL_Z1 + 6, 49, 34, HALL_Z1 + 8, pal.iron, SIGN_NODE);
  g.box(44, 25, HALL_Z1 + 6, 52, 32, HALL_Z1 + 8, pal.iron, SIGN_NODE);
  g.box(43, 30, HALL_Z1 + 6, 53, 32, HALL_Z1 + 8, pal.copper, SIGN_NODE);
  g.box(46, 26, HALL_Z1 + 5, 50, 29, HALL_Z1 + 9, pal.bronze, SIGN_NODE);

  // Wing Showroom Entry (facing West into forecourt, z = 99..113) & Rear Coke Yard Door (x = 108..130).
  g.clearBox(WING_X0 - 4, FLOOR1_TOP, 99, WING_X0 + 5, FLOOR1_TOP + 30, 113);
  archRing(wingLeftW, { center: 106, spring: 23, radius: 7, thickness: 3, depth: 3, stone: pal.stoneTrim, joint: pal.basalt, key: pal.bronze });
  g.clearBox(108, FLOOR1_TOP, C - 5, 130, FLOOR1_TOP + 32, C + 5);
  archRing(rearW, { center: 119, spring: 22, radius: 11, thickness: 3, depth: 4, stone: pal.stoneTrim, joint: pal.basalt, key: pal.bronze });

  // Grilled Forge Windows across all 4 facades (`glassPanes` with exact standard rotation).
  carveGrilledWindow(g, 'front', HALL_Z1, 24, 40, 14, 32, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', HALL_Z1, 24, 40, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', HALL_Z1, 58, 78, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 110, 124, 14, 32, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 138, 152, 14, 32, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 110, 124, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'front', D_WALL, 138, 152, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'rear', C, 56, 76, 14, 32, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'rear', C, 56, 76, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'rear', C, 110, 128, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'left', A, 48, 66, 14, 32, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'left', A, 48, 66, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 32, 48, 14, 32, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 64, 80, 14, 32, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 32, 48, 52, 70, pal, rawPanes, pushPane);
  carveGrilledWindow(g, 'right', B, 64, 80, 52, 70, pal, rawPanes, pushPane);

  // 7. GUILD BANNERS & VALANCE AWNINGS (`clothParts`, Batch 3 `flag_pin` & `wind_sweep` compliant).
  // Every cloth uses `pin: 'top'`, clean orthogonal `rotation: [0, ry, 0]`, numeric `tint`,
  // and attaches flush to solid wall-anchored forged-iron crossbars with >= 0.48m wall clearance.
  // 2 South L-wing showroom window awnings hung from forged iron bars (d = 0..6, y = 36..37).
  for (const ax of [117, 145]) {
    wingFrontW(ax - 7, 36, 0, ax - 6, 37, 6, pal.iron, 'forged_metal');
    wingFrontW(ax + 6, 36, 0, ax + 7, 37, 6, pal.iron, 'forged_metal');
    wingFrontW(ax - 7, 36, 5, ax + 7, 37, 6, pal.bronze, 'forged_metal');
    // Half-height = 4 voxels (0.32m), center at gy = 32.5 => top edge at gy = 36.5 (flush on bar!).
    pushCloth(rawCloths, ax + 0.5, 32.5, D_WALL + 6.5, 1.12, 0.64, [0, 0, 0], 0x8f3a26, 0.035);
  }
  // 1 Guild ochre pennant banner on main hall pier x = 88 (crossbar d = 0..7, y = 50..51).
  hallFrontW(87, 49, 0, 89, 51, 7, pal.iron, 'forged_metal');
  hallFrontW(83, 50, 6, 93, 51, 7, pal.bronze, 'forged_metal');
  // Half-height = 9 voxels (0.72m), center at gy = 41.5 => top edge at gy = 50.5 (flush on bar!).
  pushCloth(rawCloths, 88.5, 41.5, HALL_Z1 + 7.5, 0.68, 1.44, [0, 0, 0], 0xb87a2e, 0.045);
  // 1 East side forged-bar guild banner at z = 72 (crossbar d = 0..7, y = 50..51, pure [0, PI/2, 0]).
  rightW(71, 49, 0, 73, 51, 7, pal.iron, 'forged_metal');
  rightW(67, 50, 6, 77, 51, 7, pal.bronze, 'forged_metal');
  pushCloth(rawCloths, B + 7.5, 41.5, 72.5, 0.68, 1.44, [0, Math.PI * 0.5, 0], 0x8f3a26, 0.045);

  // 8. INTERLOCKING L-WING GABLED SLATE ROOFS WITH COPPER RIDGE CRESTING.
  const over = 5;
  const hallMidZ = Math.floor((C + HALL_Z1) * 0.5); // 55
  const hallHalfZ = (HALL_Z1 - C) * 0.5 + over; // 44
  const hallRise = 28; // peaks at y = 108
  for (let z = C - over; z <= HALL_Z1 + over; z += 1) {
    const t = Math.abs(z - hallMidZ) / hallHalfZ;
    const h = PLATE + Math.round(hallRise * Math.max(0, 1 - t));
    if (z >= C && z <= HALL_Z1 && h > PLATE) {
      g.box(A, PLATE, z, A + 3, h - 2, z, pal.basaltUpper);
      g.box(B - 3, PLATE, z, B, h - 2, z, pal.basaltUpper);
    }
    const courseCol = Math.floor(z / 6) % 2 === 0 ? pal.slate : pal.slateAlt;
    g.box(A - over, Math.max(PLATE, h - 2), z, B + over, h, z, courseCol);
  }
  g.box(A - over, PLATE + hallRise, hallMidZ - 1, B + over, PLATE + hallRise + 2, hallMidZ + 1, pal.bronze, 'forged_metal');
  g.box(A - over + 2, PLATE + hallRise + 2, hallMidZ, B + over - 2, PLATE + hallRise + 3, hallMidZ, pal.copper, 'forged_metal');

  // Projecting East L-wing cross-gable roof (ridge along Z at x = 131).
  const wingMidX = Math.floor((WING_X0 + B) * 0.5); // 131
  const wingHalfX = (B - WING_X0) * 0.5 + over; // 36
  const wingRise = 24; // peaks at y = 104
  for (let x = WING_X0 - over; x <= B + over; x += 1) {
    const t = Math.abs(x - wingMidX) / wingHalfX;
    const h = PLATE + Math.round(wingRise * Math.max(0, 1 - t));
    if (x >= WING_X0 && x <= B && h > PLATE) {
      g.box(x, PLATE, D_WALL - 3, x, h - 2, D_WALL, pal.basaltUpper);
    }
    const courseCol = Math.floor(x / 6) % 2 === 0 ? pal.slate : pal.slateAlt;
    g.box(x, Math.max(PLATE, h - 2), hallMidZ, x, h, D_WALL + over, courseCol);
  }
  g.box(wingMidX - 1, PLATE + wingRise, hallMidZ, wingMidX + 1, PLATE + wingRise + 2, D_WALL + over, pal.copper, 'forged_metal');
  // South gable bronze oculus emblem.
  g.box(wingMidX - 4, PLATE + 6, D_WALL, wingMidX + 4, PLATE + 14, D_WALL + 2, pal.bronze, 'forged_metal');
  g.box(wingMidX - 2, PLATE + 8, D_WALL + 1, wingMidX + 2, PLATE + 12, D_WALL + 3, pal.lamp, 'emissive_lamp');

  // Re-assert clear portals, dry quench trough cavity & TRUE unobstructed chimney flue.
  g.clearBox(53, FLOOR1_TOP, HALL_Z1 - 5, 83, FLOOR1_TOP + 34, HALL_Z1 + 6);
  g.clearBox(WING_X0 - 4, FLOOR1_TOP, 99, WING_X0 + 5, FLOOR1_TOP + 30, 113);
  g.clearBox(108, FLOOR1_TOP, C - 5, 130, FLOOR1_TOP + 32, C + 5);
  g.clearBox(28, 3, 105, 44, 11, 113);
  g.clearBox(32, 14, 18, 38, CHIMNEY_TOP + 1, 24);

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
    waterLayout: WATER_LAYOUT_V2,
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
    waterLayout: WATER_LAYOUT_V2,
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
