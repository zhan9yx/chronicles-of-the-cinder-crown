/**
 * @file src/content/packs/buildings_civic/p3b_c5_civ_griffin_basin_fountain_plaza_pavilion.js
 * Session 5 Unified Variant B (Wave U1F03 / Seat 3) In-Place 6.25cm Refinement Upgrade:
 * `c5_civ_griffin_basin_fountain_plaza_pavilion` - 八角石栏涌泉广场饮水凉亭
 * (Griffin Basin Fountain Plaza Pavilion).
 *
 * Upgraded to 0.0625m (1/16m) resolution (`S = 1.28`) with `paint()` surface craft
 * and `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) while preserving
 * all original exports, silhouette, waterLayout v2, 8 cupola glassPanes, 4 banners,
 * and 2 movable child meshes (`griffin_fountain_valve_wheel`, `griffin_pavilion_weathervane`).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_griffin_basin_fountain_plaza_pavilion';

const VS = 0.0625; // 62.5mm (1/16m) civic stone lattice
const OLD_VS = 0.08;
const SCALE = OLD_VS / VS; // 1.28
const sc = (v) => Math.round(v * SCALE);

const W = 164;
const H = 186;
const D = 164;

const A = 20;
const B = 144;
const C = 20;
const D_WALL = 144;
const MID = 82;
const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR_TOP = 4; // 2-step octagonal terrace top at y = 0.25m
const PLATE = 77; // Eaves cornice plate at y = 4.8125m

const r4 = (n) => +n.toFixed(4);
// Exact world-meter mapping from original 0.08m coordinates so all sockets/waterLayout stay locked
const toM = (oldCells) => r4(oldCells * OLD_VS);
const NOMINAL_OLD_C = 64.5;
const lx = (oldGx) => r4((oldGx - NOMINAL_OLD_C) * OLD_VS);
const ly = (oldGy) => r4(oldGy * OLD_VS);
const lz = (oldGz) => r4((oldGz - NOMINAL_OLD_C) * OLD_VS);

const VALVE_NODE = 'griffin_fountain_valve_wheel';
const VANE_NODE = 'griffin_pavilion_weathervane';

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) & 255;
}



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
  voxelSizeMeters: VS,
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
    x: lx(64.5),
    y: ly(3),
    z: lz(112.5),
    widthCells: 36,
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
        x0: 64,
        x1: 100,
        y0: FLOOR_TOP,
        y1: FLOOR_TOP + 55,
        z0: C - 3,
        z1: C + 5,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'octagonal_griffin_fountain_court',
      name: '八角狮鹫涌泉凉亭中庭',
      story: 1,
      floorY: ly(3),
      ceilingY: ly(60),
      bounds: Object.freeze({
        minX: lx(22),
        maxX: lx(106),
        minZ: lz(22),
        maxZ: lz(106),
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
    pivot: Object.freeze([lx(64 + 11.5), ly(9), lz(64 + 17.5)]),
    amplitude: 6.2832,
    speed: 0.45,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([lx(64.5), ly(136), lz(64.5)]),
    amplitude: 0.9,
    speed: 0.35,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_pavilion_south_arch',
      [lx(64.5), ly(3), lz(112 + 12)],
      [lx(64.5), ly(3), lz(112 + 2)],
      [lx(64.5), ly(3), lz(112 - 8)],
    ),
    makeSocket(
      'sock_griffin_drinking_basin',
      [lx(64.5), ly(3), lz(64 + 26)],
      [lx(64.5), ly(13), lz(64 + 20)],
      [lx(64.5), ly(3), lz(64 + 28)],
    ),
    makeSocket(
      'sock_fountain_valve_wheel',
      [lx(64 + 15), ly(3), lz(64 + 24)],
      [lx(64 + 12), ly(9), lz(64 + 19)],
      [lx(64 + 16), ly(3), lz(64 + 26)],
      VALVE_NODE,
    ),
    makeSocket(
      'sock_pavilion_weathervane',
      [lx(64.5), ly(3), lz(112 + 8)],
      [lx(64.5), ly(20), lz(112 + 4)],
      [lx(64.5), ly(3), lz(112 + 10)],
      VANE_NODE,
    ),
    makeSocket(
      'sock_pavilion_dedication_plaque',
      [lx(83.5), ly(3), lz(112 + 12)],
      [lx(83.5), ly(20), lz(112 + 5)],
      [lx(83.5), ly(3), lz(112 + 14)],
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
      at: Object.freeze([lx(64.5), ly(18), lz(112.5)]),
    }),
    Object.freeze({
      id: 'water_griffin_fountain',
      kind: 'water',
      socket: 'sock_griffin_drinking_basin',
      at: Object.freeze([lx(64.5), ly(13), lz(64 + 18.5)]),
    }),
    Object.freeze({
      id: 'control_fountain_valve',
      kind: 'control',
      socket: 'sock_fountain_valve_wheel',
      node: VALVE_NODE,
      at: Object.freeze([lx(64 + 11.5), ly(9), lz(64 + 17.5)]),
    }),
    Object.freeze({
      id: 'control_pavilion_weathervane',
      kind: 'control',
      socket: 'sock_pavilion_weathervane',
      node: VANE_NODE,
      at: Object.freeze([lx(64.5), ly(136), lz(64.5)]),
    }),
    Object.freeze({
      id: 'text_pavilion_dedication_plaque',
      kind: 'text',
      socket: 'sock_pavilion_dedication_plaque',
      at: Object.freeze([lx(83.5), ly(21), lz(112 + 3.5)]),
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

function makePainters() {
  const plinth = paint('ashlar', 0x716c66);
  const plinthWet = paint('ashlar', 0x585751);
  const granite = paint('ashlar', 0x938d84);
  const stone = paint('ashlar', 0xd4c7b0);
  const stoneBand = paint('ashlar', shadeColorHex(0xd4c7b0, 0.92));
  const stoneShadow = paint('ashlar', 0xb0a38e);
  const stoneDark = paint('ashlar', 0xa69984);
  const stoneWet = paint('ashlar', 0x898473);
  const mortar = paint('plaster', 0x8c806d);
  const trim = paint('ashlar', 0xeee3ce);
  const griffinStone = paint('ashlar', 0xc2b6a1);
  const mossCrevice = paint('thatch', 0x4b6e49);
  const timber = paint('timber', 0x5c3c28);
  const timberEnd = paint('endgrain', 0x765036);
  const copper = paint('tile', 0x3f7b6d);
  const copperLight = paint('tile', 0x529282);
  const copperDark = paint('tile', 0x2f6054);
  const bronze = paint('metal', 0x3b352e);
  const gold = paint('metal', 0xd4a444);
  const lamp = paint('glaze', 0xffd782);

  // Masonry pier & spandrel painter with damp base + under-eave shadow band
  const facadeStone = (x, y, z) => {
    const course = Math.floor(y / 5);
    const h = hash3(Math.floor(x / 8), course, Math.floor(z / 8));
    if (y >= 70 && y <= 74) return h < 110 ? stoneDark(x, y, z) : stoneShadow(x, y, z);
    if (y <= 10 && h < 70) return stoneWet(x, y, z);
    return h < 85 ? stoneBand(x, y, z) : stone(x, y, z);
  };

  // Fountain basin wall painter with water-stain dampness & subtle moss seams
  const basinStone = (x, y, z) => {
    const h = hash3(Math.floor(x / 5), Math.floor(y / 4), Math.floor(z / 5));
    if (y <= 11 && h < 45) return mossCrevice(x, y, z);
    if (y <= 14 && h < 145) return stoneWet(x, y, z);
    return h < 110 ? stoneDark(x, y, z) : stone(x, y, z);
  };

  // Plaza terrace floor flagstone painter
  const terracePaving = (x, y, z) => {
    const isJoint = (x % 8 === 0) || (z % 8 === 0);
    if (isJoint) return mortar(x, y, z);
    const h = hash3(Math.floor(x / 8), y, Math.floor(z / 8));
    if (h < 70) return stoneDark(x, y, z);
    return h < 185 ? granite(x, y, z) : trim(x, y, z);
  };

  // Patinated copper roof tile painter with subtle verdigris weathering streaks
  const copperRoof = (tier) => (x, y, z) => {
    const h = hash3(Math.floor(x / 6), tier, Math.floor(z / 6));
    if (h < 50) return copperDark(x, y, z);
    if (tier % 3 === 0 || h > 200) return copperLight(x, y, z);
    return copper(x, y, z);
  };

  return {
    plinth,
    plinthWet,
    granite,
    stone,
    stoneBand,
    stoneShadow,
    stoneDark,
    stoneWet,
    mortar,
    trim,
    griffinStone,
    mossCrevice,
    timber,
    timberEnd,
    copper,
    copperLight,
    copperDark,
    bronze,
    gold,
    lamp,
    facadeStone,
    basinStone,
    terracePaving,
    copperRoof,
  };
}

function buildLantern(wf, u, v, d, P) {
  wf(u - 1, v + 3, 0, u + 1, v + 4, d + 1, P.bronze, 'forged_metal');
  wf(u, v + 1, d, u, v + 4, d, P.bronze, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, P.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, P.gold, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, P.bronze, 'forged_metal');
}


// Blueprint 402B: pure-data dry closed-shell fluid container & source sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'griffin_lower_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: +(3.3137 * toM(14) * toM(14) * (ly(13) - ly(5)) * 1000).toFixed(2),
    spillRimY: ly(13),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'griffin_lower_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: ly(13), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: toM(14),
      }),
    ]),
  }),
  Object.freeze({
    id: 'griffin_upper_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: +(3.3137 * toM(7) * toM(7) * (ly(32) - ly(27)) * 1000).toFixed(2),
    spillRimY: ly(32),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'griffin_upper_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: ly(32), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: toM(7),
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'griffin_crown_spout',
    kind: 'spout',
    targetContainerId: 'griffin_upper_basin',
    localPos: Object.freeze({ x: 0, y: ly(39), z: toM(2) }),
    direction: Object.freeze({ x: 0, y: -0.7071, z: 0.7071 }),
    flowRateLs: 2.0,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_north',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'griffin_lower_basin',
    localPos: Object.freeze({ x: 0, y: ly(24), z: -toM(6) }),
    direction: Object.freeze({ x: 0, y: -0.3, z: -0.9539 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_south',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'griffin_lower_basin',
    localPos: Object.freeze({ x: 0, y: ly(24), z: toM(6) }),
    direction: Object.freeze({ x: 0, y: -0.3, z: 0.9539 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_west',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'griffin_lower_basin',
    localPos: Object.freeze({ x: -toM(6), y: ly(24), z: 0 }),
    direction: Object.freeze({ x: -0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'spout_east',
    kind: 'spout',
    sourceContainerId: 'griffin_upper_basin',
    targetContainerId: 'griffin_lower_basin',
    localPos: Object.freeze({ x: toM(6), y: ly(24), z: 0 }),
    direction: Object.freeze({ x: 0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.2,
    allowedKinds: Object.freeze(['water']),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePainters();

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation, tint = 0xb2d8e6) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, rotation, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint, pin: 'top', amplitude });
  };

  // ---------------------------------------------------------------------------
  // 1. Ground-flush octagonal foundation & 2-step plaza terrace (gy = 0..3, walkable top at gy = 4)
  // ---------------------------------------------------------------------------
  fillOctagon(g, MID, MID, 0, 1, 67, P.plinthWet);
  fillOctagon(g, MID, MID, 2, 2, 63, P.granite);
  fillOctagon(g, MID, MID, 3, 3, 59, P.terracePaving);
  // Subtle inlaid stone compass medallion inside pavilion terrace (gy = 3)
  fillOctagon(g, MID, MID, 3, 3, 44, P.stoneDark);
  fillOctagon(g, MID, MID, 3, 3, 31, P.trim);

  // ---------------------------------------------------------------------------
  // 2. Four cardinal stone arcades (front/rear/left/right) with ArchitecturalRelief
  //    stepped piers, open archways, spandrel ashlar, cornice & dentil corbels
  // ---------------------------------------------------------------------------
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const wf of [frontW, rearW, leftW, rightW]) {
    steppedPier(wf, { center: 58, base: FLOOR_TOP, spring: 50, half: 4, stone: P.facadeStone, trim: P.trim });
    steppedPier(wf, { center: 106, base: FLOOR_TOP, spring: 50, half: 4, stone: P.facadeStone, trim: P.trim });
    // Open cardinal archways (clear width 36 cells = 2.25m, clear height ~4.0m, zero obstruction)
    archRing(wf, {
      center: MID,
      spring: 50,
      radius: 19,
      thickness: 4,
      depth: 6,
      stone: P.facadeStone,
      joint: P.mortar,
      key: P.gold,
    });
    // Spandrel wall above arch extrados up to cornice
    for (let u = 58; u <= 106; u += 1) {
      const du = u - MID;
      const archTop = du * du <= 23 * 23 ? 50 + Math.round(Math.sqrt(23 * 23 - du * du)) : 50;
      if (archTop < 73) {
        wf(u, archTop, -4, u, 73, 0, P.facadeStone);
      }
    }
    // Molded frieze band, overhanging octagonal cornice & carved dentil corbels
    wf(51, 72, -4, 113, 73, 2, P.stoneDark);
    wf(49, 74, -5, 115, 77, 5, P.trim);
    for (let u = 53; u <= 111; u += 6) {
      wf(u - 1, 68, 0, u + 1, 72, 4, P.trim);
    }
    buildLantern(wf, 58, 41, 5, P);
    buildLantern(wf, 106, 41, 5, P);
  }

  // Dedication bronze plaque on South-East pier (`text_pavilion_dedication_plaque`)
  frontW(103, 23, 0, 109, 31, 4, P.bronze, 'forged_metal');
  frontW(104, 24, 1, 108, 30, 5, P.gold, 'forged_metal');

  // 4 flowing heraldic civic plaza banners suspended from wall-anchored forged crossbars (`pin: 'top'`)
  frontW(56, 63, 0, 59, 65, 9, P.bronze, 'forged_metal');
  frontW(51, 64, 8, 64, 65, 9, P.gold, 'forged_metal');
  pushCloth(rawCloths, 58.5, 52, D_WALL + 9.5, 0.72, 1.6, [0, 0, 0], 0x264b7a, 0.06);

  rearW(105, 63, 0, 108, 65, 9, P.bronze, 'forged_metal');
  rearW(100, 64, 8, 113, 65, 9, P.gold, 'forged_metal');
  pushCloth(rawCloths, 106.5, 52, C - 9.5, 0.72, 1.6, [0, Math.PI, 0], 0x264b7a, 0.06);

  leftW(56, 63, 0, 59, 65, 9, P.bronze, 'forged_metal');
  leftW(51, 64, 8, 64, 65, 9, P.gold, 'forged_metal');
  pushCloth(rawCloths, A - 9.5, 52, 58.5, 0.72, 1.6, [0, -Math.PI * 0.5, 0], 0x9b2e3b, 0.06);

  rightW(105, 63, 0, 108, 65, 9, P.bronze, 'forged_metal');
  rightW(100, 64, 8, 113, 65, 9, P.gold, 'forged_metal');
  pushCloth(rawCloths, B + 9.5, 52, 106.5, 0.72, 1.6, [0, Math.PI * 0.5, 0], 0x9b2e3b, 0.06);

  // ---------------------------------------------------------------------------
  // 3. Diagonal octagonal stone balustrades, pierced balusters & upper spandrel beams
  // ---------------------------------------------------------------------------
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const steps = 34;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const gx = Math.round(MID + sx * (24 + t * 34));
      const gz = Math.round(MID + sz * (58 - t * 34));
      g.box(gx - 2, 0, gz - 2, gx + 2, 6, gz + 2, P.plinthWet);
      g.box(gx - 2, 4, gz - 2, gx + 2, 8, gz + 2, P.stoneDark);
      g.box(gx - 2, 19, gz - 2, gx + 2, 22, gz + 2, P.trim);
      if (i % 5 === 0) {
        g.box(gx - 1, 9, gz - 1, gx + 1, 18, gz + 1, P.facadeStone);
      }
      g.box(gx - 2, 67, gz - 2, gx + 2, 73, gz + 2, P.facadeStone);
      g.box(gx - 2, 74, gz - 2, gx + 2, 77, gz + 2, P.trim);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. TWO-TIER SCULPTED GRIFFIN FOUNTAIN BASIN CAVITIES (Dry sculpted stone + waterLayout v2)
  // ---------------------------------------------------------------------------
  fillOctagon(g, MID, MID, 0, 6, 24, P.plinthWet);
  fillOctagon(g, MID, MID, 5, 6, 23, P.basinStone);
  fillOctagon(g, MID, MID, 7, 15, 23, P.basinStone, 1, 18);
  // Molded overhanging lower basin coping rim with lip groove
  fillOctagon(g, MID, MID, 15, 17, 25, P.trim, 1, 18);
  clearOctagon(g, MID, MID, 7, 19, 17);

  // REAL NAMED MOVABLE CHILD SUBMESH #1: `griffin_fountain_valve_wheel`
  g.box(MID + 13, 10, MID + 18, MID + 16, 13, MID + 21, P.bronze, 'forged_metal');
  g.box(MID + 12, 8, MID + 22, MID + 17, 15, MID + 23, P.bronze, VALVE_NODE);
  g.box(MID + 13, 9, MID + 22, MID + 16, 14, MID + 24, P.gold, VALVE_NODE);

  // 4b. Central Fluted Pedestal & 4 Winged Griffin Relief Brackets + Brass Drinking Spouts
  fillOctagon(g, MID, MID, 6, 10, 9, P.basinStone);
  fillOctagon(g, MID, MID, 11, 31, 6, P.griffinStone);
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    g.box(MID + dx * 6 - 1, 12, MID + dz * 6 - 1, MID + dx * 6 + 1, 30, MID + dz * 6 + 1, P.griffinStone);
    g.box(MID + dx * 8 - 1, 29, MID + dz * 8 - 1, MID + dx * 8 + 1, 32, MID + dz * 8 + 1, P.gold, 'forged_metal');
  }

  // 4c. Upper Catch Basin Dish & Sculpted Central Heraldic Griffin Statue
  fillOctagon(g, MID, MID, 32, 35, 13, P.basinStone);
  fillOctagon(g, MID, MID, 36, 40, 13, P.basinStone, 1, 9);
  fillOctagon(g, MID, MID, 40, 41, 14, P.trim, 1, 9);
  clearOctagon(g, MID, MID, 36, 44, 8);

  // Griffin lion haunches, chest, outstretched feathered wings & gilded eagle beak spout
  g.box(MID - 3, 35, MID - 3, MID + 3, 44, MID + 3, P.griffinStone);
  g.box(MID - 2, 45, MID - 2, MID + 2, 51, MID + 2, P.griffinStone);
  for (const s of [-1, 1]) {
    g.box(MID + s * 3, 43, MID - 1, MID + s * 5, 50, MID + 1, P.trim);
    g.box(MID + s * 5, 46, MID - 2, MID + s * 7, 54, MID, P.trim);
  }
  g.box(MID - 1, 48, MID + 2, MID + 1, 51, MID + 4, P.gold, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 5. Exposed coffered octagonal timber ceiling beams at y = 74..77
  // ---------------------------------------------------------------------------
  for (const [dx, dz] of [[0, 1], [1, 0]]) {
    g.box(MID - (dx ? 55 : 2), 74, MID - (dz ? 55 : 2), MID + (dx ? 55 : 2), 77, MID + (dz ? 55 : 2), P.timber);
  }
  fillOctagon(g, MID, MID, 74, 77, 27, P.timber, 1, 23);

  // ---------------------------------------------------------------------------
  // 6. Lower Octagonal Copper-Tile Roof (y = 78..116, sweeping eave kick, hollow shell)
  // ---------------------------------------------------------------------------
  for (let y = 78; y <= 116; y += 1) {
    const tier = Math.floor((y - 78) / 2);
    const t = tier / 19;
    const kick = Math.pow(1 - t, 3) * 5;
    const rad = Math.max(24, Math.round(64 - t * 40 + kick));
    // Keep clean hollow shell (4 voxels thick) to stay comfortably within vertex budget
    const inner = Math.max(21, rad - 4);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    const roofColFn = P.copperRoof(tier);
    for (let x = MID - rad; x <= MID + rad; x += 1) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z += 1) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isHip = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isHip ? P.gold(x, y, z) : roofColFn(x, y, z);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Octagonal True-Glass Clerestory Lantern Cupola (y = 117..143) with 8 glassPanes
  // ---------------------------------------------------------------------------
  const cupR = 23;
  fillOctagon(g, MID, MID, 116, 119, cupR + 3, P.trim, 1, cupR - 3);
  fillOctagon(g, MID, MID, 141, 143, cupR + 3, P.trim, 1, cupR - 3);

  const cupCorners = [
    [MID - 22, MID - 9], [MID - 22, MID + 9],
    [MID + 22, MID - 9], [MID + 22, MID + 9],
    [MID - 9, MID - 22], [MID + 9, MID - 22],
    [MID - 9, MID + 22], [MID + 9, MID + 22],
  ];
  for (const [cx, cz] of cupCorners) {
    g.box(cx - 1, 119, cz - 1, cx + 1, 141, cz + 1, P.bronze, 'forged_metal');
  }
  fillOctagon(g, MID, MID, 130, 130, cupR, P.bronze, 'forged_metal', cupR - 1);

  const paneH = 16 * OLD_VS;
  const paneW = 13 * OLD_VS;
  const cupMidY = 130;
  // 4 cardinal facets (S, N, E, W)
  pushPane(rawPanes, MID + 0.5, cupMidY, MID + cupR - 0.5, paneW, paneH, [0, 0, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5, cupMidY, MID - cupR + 1.5, paneW, paneH, [0, Math.PI, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + cupR - 0.5, cupMidY, MID + 0.5, paneW, paneH, [0, Math.PI * 0.5, 0], 0xb2d8e6);
  pushPane(rawPanes, MID - cupR + 1.5, cupMidY, MID + 0.5, paneW, paneH, [0, -Math.PI * 0.5, 0], 0xb2d8e6);
  // 4 diagonal facets (SE, SW, NE, NW) with exact outward facet normals
  const diagOff = 15.6;
  pushPane(rawPanes, MID + 0.5 + diagOff, cupMidY, MID + 0.5 + diagOff, paneW, paneH, [0, Math.PI * 0.25, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5 - diagOff, cupMidY, MID + 0.5 + diagOff, paneW, paneH, [0, -Math.PI * 0.25, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5 + diagOff, cupMidY, MID + 0.5 - diagOff, paneW, paneH, [0, Math.PI * 0.75, 0], 0xb2d8e6);
  pushPane(rawPanes, MID + 0.5 - diagOff, cupMidY, MID + 0.5 - diagOff, paneW, paneH, [0, -Math.PI * 0.75, 0], 0xb2d8e6);

  // 4 warm cupola beacon lanterns anchored directly to upper cupola cornice
  for (const [bx, bz] of [[MID, MID + cupR + 2], [MID, MID - cupR - 2], [MID - cupR - 2, MID], [MID + cupR + 2, MID]]) {
    g.box(bx - 1, 141, bz - 1, bx + 1, 142, bz + 1, P.bronze, 'forged_metal');
    g.box(bx - 1, 138, bz - 1, bx + 1, 140, bz + 1, P.lamp, 'emissive_lamp');
  }

  // ---------------------------------------------------------------------------
  // 8. Upper Octagonal Copper-Tile Spire Roof & Movable Weathervane Finial (y = 144..181)
  // ---------------------------------------------------------------------------
  for (let y = 144; y <= 168; y += 1) {
    const tier = Math.floor((y - 144) / 2);
    const t = tier / 12;
    const rad = Math.max(3, Math.round(27 * (1 - t)));
    const inner = rad > 6 ? rad - 3 : 0;
    fillOctagon(g, MID, MID, y, y, rad, P.copperRoof(tier), 'forged_metal', inner);
  }
  g.box(MID - 2, 169, MID - 2, MID + 2, 172, MID + 2, P.gold, 'forged_metal');

  // REAL NAMED MOVABLE CHILD SUBMESH #2: `griffin_pavilion_weathervane` (top at y = 181 -> 11.375m)
  g.box(MID, 172, MID, MID, 181, MID, P.gold, VANE_NODE);
  g.box(MID - 6, 176, MID, MID + 6, 177, MID, P.gold, VANE_NODE);
  g.box(MID - 6, 175, MID, MID - 4, 179, MID, P.bronze, VANE_NODE);
  g.box(MID + 4, 175, MID, MID + 8, 178, MID, P.gold, VANE_NODE);

  // Exact occupied center alignment so glassPanes & clothParts align 1:1 with mesh buffers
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
  });

  rawCtx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
  const handle = finish(effectiveId, g, effectiveCtx, {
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

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
      h.interiorMeta.fluidSources = fluidSources;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,11.375,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.642,0,-1.914],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.642,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.914],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.642,"z":0,"hx":1.758,"hz":3.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.778,"z":-1.574,"hx":1.622,"hz":1.826,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.778,"z":1.846,"hx":1.622,"hz":1.554,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.642,"z":0,"hx":1.758,"hz":3.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.778,"z":0,"hx":1.622,"hz":3.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.5872,0,-1.574],[0.8048,0,-1.574]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.778,0,-0.4784],[1.778,0,0.9136]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.5872,4.2,0],[0.8048,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.642,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.778,0,-1.574]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.778,0,1.846]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.642,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.778,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-1.914,"hx":3.4,"hz":1.486,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-1.846,"z":1.506,"hx":1.554,"hz":1.894,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.574,"z":1.506,"hx":1.826,"hz":1.894,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-1.914,"hx":3.4,"hz":1.486,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":1.506,"hx":3.4,"hz":1.894,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.846,0,-1.0224],[-1.846,0,0.3696]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-0.9136,0,1.506],[0.4784,0,1.506]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.0224],[0,4.2,0.3696]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-1.914]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-1.846,0,1.506]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.574,0,1.506]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-1.914]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,1.506]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
