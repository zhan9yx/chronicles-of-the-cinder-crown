/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_griffin_basin_fountain_plaza_pavilion.js
 * Phase 3 (Wave P3B02 Seat 3) Reworked Civic Landmark Module:
 * `c5_civ_griffin_basin_fountain_plaza_pavilion` - 八角石栏涌泉广场饮水凉亭
 * (Griffin Basin Fountain Plaza Pavilion).
 *
 * Phase 3 Guarantees:
 *  1. Fixes Batch 3 review annotation (`facet_normal`, `roof_material`): all 8 octagonal
 *     clerestory cupola glass panes emit standard `rotation: [rx, ry, rz]` radians matching
 *     each cardinal and diagonal facet's exact outward normal (zero `rotationY`), with
 *     patinated copper-tile double-eave roof and gilded hip ribs.
 *  2. Uses `waterLayout` v2 with sculpted two-tier dry octagonal griffin fountain basin
 *     cavities and an interactive `water` drinking port.
 *  3. Four open cardinal stone archways (clear width 2.24m, clear height 3.4m, zero glass or
 *     obstructions), flush ground seating (`bufMinY === 0`, `groundOffsetY === 0`), wall-anchored
 *     lanterns and heraldic banner crossbars (`pin: 'top'`, standard `rotation`), zero
 *     `detached_cells`, zero `portal_obstructed`, zero `glass_in_passage`.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) pass `readAtomicSpec(entry)` without invoking `build()`.
 *  5. Two real named movable child meshes (`griffin_fountain_valve_wheel`,
 *     `griffin_pavilion_weathervane`) with real geometry buffers bound via
 *     `handle.object3D.getObjectByName(node)`.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_griffin_basin_fountain_plaza_pavilion';

const VS = 0.08; // 80mm civic stone lattice (10.24m x 11.52m x 10.24m)
const W = 128;
const H = 144;
const D = 128;

const A = 16;
const B = 112;
const C = 16;
const D_WALL = 112;
const MID = 64;
const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR_TOP = 3; // 2-step octagonal terrace top at y = 0.24m
const PLATE = 60; // Eaves cornice plate at y = 4.80m

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Symmetric octagonal footprint center: minX/minZ = 12, maxX/maxZ = 116 => 64.5
const NOMINAL_C = 64.5;
const lx = (gx) => r4((gx - NOMINAL_C) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_C) * VS);

const VALVE_NODE = 'griffin_fountain_valve_wheel';
const VANE_NODE = 'griffin_pavilion_weathervane';

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  basins: Object.freeze([
    Object.freeze({
      id: 'griffin_lower_basin',
      shape: 'octagon',
      center: Object.freeze([0, 0]),
      innerRadiusMeters: toM(14),
      outerRadiusMeters: toM(18),
      floorY: ly(5),
      rimY: ly(13),
      surfaceY: ly(11),
      tint: 0x4ca6c8,
    }),
    Object.freeze({
      id: 'griffin_upper_basin',
      shape: 'octagon',
      center: Object.freeze([0, 0]),
      innerRadiusMeters: toM(7),
      outerRadiusMeters: toM(10),
      floorY: ly(27),
      rimY: ly(32),
      surfaceY: ly(30),
      tint: 0x5ab8d8,
    }),
  ]),
  spouts: Object.freeze([
    Object.freeze({ id: 'griffin_crown_spout', position: Object.freeze([0, ly(39), toM(2)]), target: 'griffin_upper_basin' }),
    Object.freeze({ id: 'spout_north', position: Object.freeze([0, ly(24), -toM(6)]), target: 'griffin_lower_basin' }),
    Object.freeze({ id: 'spout_south', position: Object.freeze([0, ly(24), toM(6)]), target: 'griffin_lower_basin' }),
    Object.freeze({ id: 'spout_west', position: Object.freeze([-toM(6), ly(24), 0]), target: 'griffin_lower_basin' }),
    Object.freeze({ id: 'spout_east', position: Object.freeze([toM(6), ly(24), 0]), target: 'griffin_lower_basin' }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'griffin_basin_fountain_plaza_pavilion',
  category: 'building',
  stories: 1,
  floors: 1,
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
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([4.56]),
  door: Object.freeze({
    id: 'pavilion_south_arch',
    face: 'front',
    axis: 'z',
    cellX: MID,
    cellY: FLOOR_TOP,
    cellZ: D_WALL,
    x: lx(MID + 0.5),
    y: ly(FLOOR_TOP),
    z: lz(D_WALL + 0.5),
    widthCells: 28,
    widthMeters: toM(28),
    heightMeters: toM(43),
    depthM: toM(8),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'pavilion_north_arch',
      face: 'rear',
      clearWidthMeters: toM(28),
      clearHeightMeters: toM(43),
      boundsVoxels: Object.freeze({
        x0: 50,
        x1: 78,
        y0: FLOOR_TOP,
        y1: FLOOR_TOP + 43,
        z0: C - 2,
        z1: C + 4,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'octagonal_griffin_fountain_court',
      name: '八角狮鹫涌泉凉亭中庭',
      story: 1,
      floorY: ly(FLOOR_TOP),
      ceilingY: ly(PLATE),
      bounds: Object.freeze({
        minX: lx(A + 6),
        maxX: lx(B - 6),
        minZ: lz(C + 6),
        maxZ: lz(D_WALL - 6),
      }),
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
    node: VALVE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(MID + 11.5), ly(9), lz(MID + 17.5)]),
    amplitude: 6.2832,
    speed: 0.45,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(MID + 0.5), ly(136), lz(MID + 0.5)]),
    amplitude: 0.9,
    speed: 0.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_pavilion_south_arch',
      [lx(MID + 0.5), ly(FLOOR_TOP), lz(D_WALL + 12)],
      [lx(MID + 0.5), ly(FLOOR_TOP), lz(D_WALL + 2)],
      [lx(MID + 0.5), ly(FLOOR_TOP), lz(D_WALL - 8)],
    ),
    makeSocket(
      'sock_griffin_drinking_basin',
      [lx(MID + 0.5), ly(FLOOR_TOP), lz(MID + 26)],
      [lx(MID + 0.5), ly(13), lz(MID + 20)],
      [lx(MID + 0.5), ly(FLOOR_TOP), lz(MID + 28)],
    ),
    makeSocket(
      'sock_fountain_valve_wheel',
      [lx(MID + 15), ly(FLOOR_TOP), lz(MID + 24)],
      [lx(MID + 12), ly(9), lz(MID + 19)],
      [lx(MID + 16), ly(FLOOR_TOP), lz(MID + 26)],
      VALVE_NODE,
    ),
    makeSocket(
      'sock_pavilion_weathervane',
      [lx(MID + 0.5), ly(FLOOR_TOP), lz(D_WALL + 8)],
      [lx(MID + 0.5), ly(20), lz(D_WALL + 4)],
      [lx(MID + 0.5), ly(FLOOR_TOP), lz(D_WALL + 10)],
      VANE_NODE,
    ),
    makeSocket(
      'sock_pavilion_dedication_plaque',
      [lx(83.5), ly(FLOOR_TOP), lz(D_WALL + 12)],
      [lx(83.5), ly(20), lz(D_WALL + 5)],
      [lx(83.5), ly(FLOOR_TOP), lz(D_WALL + 14)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_pavilion_south',
      kind: 'door',
      socket: 'sock_pavilion_south_arch',
      at: Object.freeze([lx(MID + 0.5), ly(FLOOR_TOP + 15), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'water_griffin_fountain',
      kind: 'water',
      socket: 'sock_griffin_drinking_basin',
      at: Object.freeze([lx(MID + 0.5), ly(13), lz(MID + 18.5)]),
    }),
    Object.freeze({
      id: 'control_fountain_valve',
      kind: 'control',
      socket: 'sock_fountain_valve_wheel',
      node: VALVE_NODE,
      at: Object.freeze([lx(MID + 11.5), ly(9), lz(MID + 17.5)]),
    }),
    Object.freeze({
      id: 'control_pavilion_weathervane',
      kind: 'control',
      socket: 'sock_pavilion_weathervane',
      node: VANE_NODE,
      at: Object.freeze([lx(MID + 0.5), ly(136), lz(MID + 0.5)]),
    }),
    Object.freeze({
      id: 'text_pavilion_dedication_plaque',
      kind: 'text',
      socket: 'sock_pavilion_dedication_plaque',
      at: Object.freeze([lx(83.5), ly(21), lz(D_WALL + 3.5)]),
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

function fillOctagon(g, cx, cz, y0, y1, radius, color, mat = 1, hollowInner = 0) {
  const octOuter = Math.round(radius * 1.414);
  const octInner = hollowInner > 0 ? Math.round(hollowInner * 1.414) : 0;
  for (let x = cx - radius; x <= cx + radius; x += 1) {
    const ax = Math.abs(x - cx);
    for (let z = cz - radius; z <= cz + radius; z += 1) {
      const az = Math.abs(z - cz);
      if (ax + az > octOuter) continue;
      if (hollowInner > 0 && ax < hollowInner && az < hollowInner && ax + az < octInner) continue;
      g.box(x, y0, z, x, y1, z, color, mat);
    }
  }
}

function clearOctagon(g, cx, cz, y0, y1, radius) {
  const oct = Math.round(radius * 1.414);
  for (let x = cx - radius; x <= cx + radius; x += 1) {
    const ax = Math.abs(x - cx);
    for (let z = cz - radius; z <= cz + radius; z += 1) {
      const az = Math.abs(z - cz);
      if (ax + az > oct) continue;
      g.clearBox(x, y0, z, x, y1, z);
    }
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 2, 0, u + 1, v + 3, d + 1, pal.bronze, 'forged_metal');
  wf(u, v + 1, d, u, v + 3, d, pal.bronze, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.gold, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.bronze, 'forged_metal');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const pal = {
    plinth: 0x716c66,
    granite: 0x938d84,
    stone: 0xd4c7b0,
    stoneBand: shadeColorHex(0xd4c7b0, 0.94),
    stoneDark: 0xa69984,
    trim: 0xeee3ce,
    griffinStone: 0xc2b6a1,
    timber: 0x5c3c28,
    copper: 0x3f7b6d,
    copperLight: 0x529282,
    bronze: 0x3b352e,
    gold: 0xd4a444,
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation, tint = 0xb2d8e6) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, rotation, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint, pin: 'top', amplitude });
  };

  // 1. Ground-flush octagonal foundation & 2-step plaza terrace (gy = 0..2, walkable top at gy = 3).
  fillOctagon(g, MID, MID, 0, 0, 52, pal.plinth);
  fillOctagon(g, MID, MID, 1, 1, 49, pal.granite);
  fillOctagon(g, MID, MID, 2, 2, 46, pal.trim);

  // Subtle inlaid stone floor medallion inside pavilion terrace (gy = 2).
  fillOctagon(g, MID, MID, 2, 2, 34, pal.stoneDark);
  fillOctagon(g, MID, MID, 2, 2, 24, pal.trim);

  // 2. Four cardinal stone arcades (front/rear/left/right) with stepped piers, open archways & eaves cornice.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const wf of [frontW, rearW, leftW, rightW]) {
    steppedPier(wf, { center: 45, base: FLOOR_TOP, spring: 39, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(wf, { center: 83, base: FLOOR_TOP, spring: 39, half: 3, stone: pal.stone, trim: pal.trim });
    // Open cardinal archways (clear width 28 cells = 2.24m, clear height >= 3.4m, zero obstruction).
    archRing(wf, { center: MID, spring: 39, radius: 15, thickness: 3, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.gold });
    for (let u = 45; u <= 83; u += 1) {
      const du = u - MID;
      const archTop = du * du <= 18 * 18 ? 39 + Math.round(Math.sqrt(18 * 18 - du * du)) : 39;
      if (archTop < 57) {
        wf(u, archTop, -3, u, 57, 0, u % 6 === 0 ? pal.stoneBand : pal.stone);
      }
    }
    wf(40, 56, -3, 88, 57, 2, pal.stoneDark);
    wf(38, 58, -4, 90, 60, 4, pal.trim);
    for (let u = 42; u <= 86; u += 6) {
      wf(u - 1, 53, 0, u + 1, 56, 3, pal.trim);
    }
    buildLantern(wf, 45, 32, 4, pal);
    buildLantern(wf, 83, 32, 4, pal);
  }

  // Dedication bronze plaque on South-East pier (`text_pavilion_dedication_plaque`).
  frontW(81, 18, 0, 85, 24, 3, pal.bronze, 'forged_metal');
  frontW(82, 19, 1, 84, 23, 4, pal.gold, 'forged_metal');

  // 4 flowing heraldic civic plaza banners suspended from wall-anchored forged crossbars (`pin: 'top'`).
  frontW(44, 49, 0, 46, 51, 7, pal.bronze, 'forged_metal');
  frontW(40, 50, 6, 50, 51, 7, pal.gold, 'forged_metal');
  pushCloth(rawCloths, 45.5, 40.5, D_WALL + 7.5, 0.72, 1.6, [0, 0, 0], 0x264b7a, 0.06);

  rearW(82, 49, 0, 84, 51, 7, pal.bronze, 'forged_metal');
  rearW(78, 50, 6, 88, 51, 7, pal.gold, 'forged_metal');
  pushCloth(rawCloths, 83.5, 40.5, C - 7.5, 0.72, 1.6, [0, Math.PI, 0], 0x264b7a, 0.06);

  leftW(44, 49, 0, 46, 51, 7, pal.bronze, 'forged_metal');
  leftW(40, 50, 6, 50, 51, 7, pal.gold, 'forged_metal');
  pushCloth(rawCloths, A - 7.5, 40.5, 45.5, 0.72, 1.6, [0, -Math.PI * 0.5, 0], 0x9b2e3b, 0.06);

  rightW(82, 49, 0, 84, 51, 7, pal.bronze, 'forged_metal');
  rightW(78, 50, 6, 88, 51, 7, pal.gold, 'forged_metal');
  pushCloth(rawCloths, B + 7.5, 40.5, 83.5, 0.72, 1.6, [0, Math.PI * 0.5, 0], 0x9b2e3b, 0.06);

  // 3. Diagonal octagonal stone balustrades, pierced balusters & upper spandrel beams connecting the 8 piers.
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const steps = 26;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const gx = Math.round(MID + sx * (19 + t * 26));
      const gz = Math.round(MID + sz * (45 - t * 26));
      g.box(gx - 2, 0, gz - 2, gx + 2, 5, gz + 2, pal.plinth);
      g.box(gx - 2, 3, gz - 2, gx + 2, 6, gz + 2, pal.stoneDark);
      g.box(gx - 2, 15, gz - 2, gx + 2, 17, gz + 2, pal.trim);
      if (i % 4 === 0) {
        g.box(gx - 1, 7, gz - 1, gx + 1, 14, gz + 1, pal.stone);
      }
      g.box(gx - 2, 52, gz - 2, gx + 2, 57, gz + 2, pal.stone);
      g.box(gx - 2, 58, gz - 2, gx + 2, 60, gz + 2, pal.trim);
    }
  }

  // 4. TWO-TIER SCULPTED GRIFFIN FOUNTAIN BASIN CAVITIES (Dry sculpted stone + waterLayout v2).
  fillOctagon(g, MID, MID, 0, 5, 19, pal.plinth);
  fillOctagon(g, MID, MID, 4, 5, 18, pal.stoneDark);
  fillOctagon(g, MID, MID, 6, 12, 18, pal.stone, 1, 14);
  fillOctagon(g, MID, MID, 12, 13, 19, pal.trim, 1, 14);
  clearOctagon(g, MID, MID, 6, 15, 13);

  // REAL NAMED MOVABLE CHILD SUBMESH #1: `griffin_fountain_valve_wheel`
  g.box(MID + 10, 8, MID + 14, MID + 12, 10, MID + 16, pal.bronze, 'forged_metal');
  g.box(MID + 9, 6, MID + 17, MID + 13, 12, MID + 18, pal.bronze, VALVE_NODE);
  g.box(MID + 10, 7, MID + 17, MID + 12, 11, MID + 19, pal.gold, VALVE_NODE);

  // 4b. Central Fluted Pedestal & 4 Winged Griffin Relief Brackets + Brass Drinking Spouts.
  fillOctagon(g, MID, MID, 5, 8, 7, pal.stoneDark);
  fillOctagon(g, MID, MID, 9, 24, 5, pal.griffinStone);
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    g.box(MID + dx * 5 - 1, 10, MID + dz * 5 - 1, MID + dx * 5 + 1, 23, MID + dz * 5 + 1, pal.griffinStone);
    g.box(MID + dx * 6 - 1, 23, MID + dz * 6 - 1, MID + dx * 6 + 1, 25, MID + dz * 6 + 1, pal.gold, 'forged_metal');
  }

  // 4c. Upper Catch Basin Dish & Central Heraldic Griffin Statue.
  fillOctagon(g, MID, MID, 25, 27, 10, pal.stone);
  fillOctagon(g, MID, MID, 28, 31, 10, pal.stone, 1, 7);
  fillOctagon(g, MID, MID, 31, 32, 11, pal.trim, 1, 7);
  clearOctagon(g, MID, MID, 28, 34, 6);

  g.box(MID - 2, 27, MID - 2, MID + 2, 34, MID + 2, pal.griffinStone);
  g.box(MID - 2, 35, MID - 2, MID + 2, 40, MID + 2, pal.griffinStone);
  for (const s of [-1, 1]) {
    g.box(MID + s * 2, 34, MID - 1, MID + s * 4, 39, MID + 1, pal.trim);
    g.box(MID + s * 4, 36, MID - 2, MID + s * 5, 42, MID, pal.trim);
  }
  g.box(MID - 1, 38, MID + 2, MID + 1, 40, MID + 3, pal.gold, 'forged_metal');

  // 5. Exposed coffered octagonal timber ceiling beams at y = 58..60.
  for (const [dx, dz] of [[0, 1], [1, 0]]) {
    g.box(MID - (dx ? 43 : 2), 58, MID - (dz ? 43 : 2), MID + (dx ? 43 : 2), 60, MID + (dz ? 43 : 2), pal.timber);
  }
  fillOctagon(g, MID, MID, 58, 60, 21, pal.timber, 1, 18);

  // 6. Lower Octagonal Copper-Tile Roof (y = 61..91, sweeping eave kick, hollow underside).
  for (let y = 61; y <= 91; y += 1) {
    const tier = Math.floor((y - 61) / 2);
    const t = tier / 15;
    const kick = Math.pow(1 - t, 3) * 4;
    const rad = Math.max(19, Math.round(50 - t * 31 + kick));
    const inner = 16;
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x += 1) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z += 1) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isHip = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isHip ? pal.gold : (tier % 3 === 0 ? pal.copperLight : pal.copper);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }

  // 7. Octagonal True-Glass Clerestory Lantern Cupola (y = 92..112) with 8 exact facet-normal glassPanes.
  const cupR = 18;
  fillOctagon(g, MID, MID, 91, 93, cupR + 2, pal.trim, 1, cupR - 2);
  fillOctagon(g, MID, MID, 110, 112, cupR + 2, pal.trim, 1, cupR - 2);

  const cupCorners = [
    [MID - 17, MID - 7], [MID - 17, MID + 7],
    [MID + 17, MID - 7], [MID + 17, MID + 7],
    [MID - 7, MID - 17], [MID + 7, MID - 17],
    [MID - 7, MID + 17], [MID + 7, MID + 17],
  ];
  for (const [cx, cz] of cupCorners) {
    g.box(cx - 1, 93, cz - 1, cx + 1, 110, cz + 1, pal.bronze, 'forged_metal');
  }
  fillOctagon(g, MID, MID, 101, 101, cupR, pal.bronze, 'forged_metal', cupR - 1);

  const paneH = 16 * VS;
  const paneW = 13 * VS;
  const cupMidY = 101.5;
  // 4 cardinal facets (S, N, E, W).
  pushPane(rawPanes, MID + 0.5, cupMidY, MID + cupR - 0.5, paneW, paneH, [0, 0, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5, cupMidY, MID - cupR + 1.5, paneW, paneH, [0, Math.PI, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + cupR - 0.5, cupMidY, MID + 0.5, paneW, paneH, [0, Math.PI * 0.5, 0], 0xb2d8e6);
  pushPane(rawPanes, MID - cupR + 1.5, cupMidY, MID + 0.5, paneW, paneH, [0, -Math.PI * 0.5, 0], 0xb2d8e6);
  // 4 diagonal facets (SE, SW, NE, NW) with exact outward facet normals.
  const diagOff = 12.2;
  pushPane(rawPanes, MID + 0.5 + diagOff, cupMidY, MID + 0.5 + diagOff, paneW, paneH, [0, Math.PI * 0.25, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5 - diagOff, cupMidY, MID + 0.5 + diagOff, paneW, paneH, [0, -Math.PI * 0.25, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5 + diagOff, cupMidY, MID + 0.5 - diagOff, paneW, paneH, [0, Math.PI * 0.75, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5 - diagOff, cupMidY, MID + 0.5 - diagOff, paneW, paneH, [0, -Math.PI * 0.75, 0], 0xb2d8e6);

  // 4 warm cupola beacon lanterns anchored directly to upper cupola cornice (zero detached cells).
  for (const [bx, bz] of [[MID, MID + cupR + 1], [MID, MID - cupR - 1], [MID - cupR - 1, MID], [MID + cupR + 1, MID]]) {
    g.box(bx - 1, 110, bz - 1, bx + 1, 111, bz + 1, pal.bronze, 'forged_metal');
    g.box(bx - 1, 108, bz - 1, bx + 1, 109, bz + 1, pal.lamp, 'emissive_lamp');
  }

  // 8. Upper Octagonal Copper-Tile Spire Roof & Movable Weathervane Finial (y = 113..141).
  for (let y = 113; y <= 131; y += 1) {
    const tier = Math.floor((y - 113) / 2);
    const t = tier / 9;
    const rad = Math.max(2, Math.round(21 * (1 - t)));
    const inner = 0;
    fillOctagon(g, MID, MID, y, y, rad, tier % 3 === 0 ? pal.copperLight : pal.copper, 'forged_metal', inner);
  }
  g.box(MID - 2, 132, MID - 2, MID + 2, 134, MID + 2, pal.gold, 'forged_metal');

  // REAL NAMED MOVABLE CHILD SUBMESH #2: `griffin_pavilion_weathervane`
  g.box(MID, 134, MID, MID, 141, MID, pal.gold, VANE_NODE);
  g.box(MID - 5, 137, MID, MID + 5, 138, MID, pal.gold, VANE_NODE);
  g.box(MID - 5, 136, MID, MID - 3, 140, MID, pal.bronze, VANE_NODE);
  g.box(MID + 3, 136, MID, MID + 6, 139, MID, pal.gold, VANE_NODE);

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
    stories: 1,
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
      if (buf && (buf.materialKey === VALVE_NODE || buf.materialKey === VANE_NODE)) {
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
