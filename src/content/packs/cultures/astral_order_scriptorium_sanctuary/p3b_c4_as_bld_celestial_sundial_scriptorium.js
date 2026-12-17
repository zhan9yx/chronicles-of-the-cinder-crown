/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p3b_c4_as_bld_celestial_sundial_scriptorium.js
 * Phase 3 Wave P3B21 Seat 2 (`neon03`):
 * `c4_as_bld_celestial_sundial_scriptorium` (天穹日晷抄经院 / Celestial Sundial Scriptorium)
 *
 * Preserves the Astral Order alabaster & warm marble cloister courtyard, monumental bronze
 * equatorial sundial with rotating astrolabe ring (`scriptorium_sundial_ring`), dry-carved
 * ink-washing mirror basin (`WATER_LAYOUT_V2`), cobalt-blue & indigo-slate roof with central
 * glowing star-lantern cupola, cobalt star-stained lancet windows, indigo-gold scriptorium
 * banners, walnut scribing desks, and NW ink-drying hearth with unobstructed hollow vertical
 * flue, while fixing `levels_disconnected` with a continuous 1:2 switchback alabaster-and-walnut
 * staircase connecting 1F scriptorium hall to the 2F archive gallery & sundial observation terrace.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_bld_celestial_sundial_scriptorium';

const VS = 0.08;
const W = 176;
const H = 148;
const D = 164;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// Main 2-story scriptorium hall (x=20..156, z=18..96) + Front Sundial Cloister Courtyard (z=96..148)
const PLAN_A = 20;
const PLAN_B = 156;
const PLAN_C = 18;
const PLAN_D = 96;
const COURT_Z1 = 148;
const MID_X = 88;
const WALL_T = 3;

const FLOOR1_TOP = 2;
const FLOOR2_SLAB = 38;
const FLOOR2_TOP = 40;
const PLATE = 76;

const SUNDIAL_CX = MID_X - 10; // 78
const SUNDIAL_CZ = 122;

const FLUE_X0 = 33;
const FLUE_X1 = 37;
const FLUE_Z0 = 23;
const FLUE_Z1 = 27;
const CHIMNEY_TOP_Y = 136;

const toX = (gx) => +((gx - NOMINAL_CX) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - NOMINAL_CZ) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR1_TOP);
const FLOOR2_M = toY(FLOOR2_TOP);
const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_SUNDIAL_RING = 'scriptorium_sundial_ring';

const PAL = Object.freeze({
  plinthDeep: 0x263244,
  plinthMid: 0x3b4b61,
  slateQuoin: 0x4c5d75,
  alabasterBright: 0xe8e4dc,
  alabasterMid: 0xdad5ca,
  alabasterShade: 0xc7c1b3,
  courtyardSlab: 0xdcd6c8,
  indigoSlate: 0x1d2d47,
  indigoTile: 0x273d60,
  lapisBlue: 0x1e3a8a,
  walnutDark: 0x473324,
  walnutWarm: 0x6c4f38,
  parchmentGold: 0xefe3be,
  brassAged: 0xc29944,
  brassBright: 0xe4ba54,
  bannerIndigo: 0x1e3766,
  bannerIvory: 0xdfd6c0,
  stainedBlue: 0x4a8cf5,
  meteorCyan: 0x58ccf7,
  starAmber: 0xffe296,
  hearthEmber: 0xff7c2e,
});

function alabasterCourse(x, y, z) {
  const h = ((x >> 2) + (y >> 2) + (z >> 2)) % 3;
  if (h === 0) return PAL.alabasterBright;
  if (h === 1) return PAL.alabasterMid;
  return PAL.alabasterShade;
}

function cobaltRoof(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.indigoTile : PAL.indigoSlate;
}

function courtyardPaving(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.courtyardSlab : PAL.alabasterMid;
}

function fillPatternBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_STONE) {
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sZ = g._strideZ;
  const sY = g._strideY;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * sY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * sZ;
      for (let x = 0; x < g.dimX; x += 1) {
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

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

const INK_BASIN_DESCRIPTOR = Object.freeze({
  id: 'scriptorium_ink_washing_mirror_basin',
  bakedWaterVoxels: false,
  minX: toX(112),
  maxX: toX(128),
  minZ: toZ(116),
  maxZ: toZ(128),
  floorY: toY(3),
  rimY: toY(8),
  waterLevelY: toY(6.8),
});

export const WATER_LAYOUT_V2 = Object.freeze({
  schemaVersion: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'scriptorium_ink_washing_mirror_basin',
      kind: 'reflection_basin',
      shape: 'rect',
      center: Object.freeze([toX(120), toY(6.8), toZ(122)]),
      halfExtents: Object.freeze([+(8 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
      waterSurfaceY: toY(6.8),
      basinFloorY: toY(3),
      rimTopY: toY(8),
      clarity: 0.9,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: 0,
  plate: PLATE,
  style: 'astral_order_celestial_sundial_scriptorium',
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 4071,
  name: '天穹日晷抄经院',
  nameEn: 'Alabaster Sundial-Courtyard Illuminated Star-Almanac Scriptorium',
  culture: 'astral_order_scriptorium_sanctuary',
  category: 'building',
  archetype: 'celestial_sundial_scriptorium',
  massingTopology: 'courtyard_compound',
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(25 * VS).toFixed(4),
  doorH: +(32 * VS).toFixed(4),
  voxelSizeMeters: VS,
  waterBasin: INK_BASIN_DESCRIPTOR,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_cloister_gatehouse_arch',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(COURT_Z1),
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(35 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'scriptorium_main_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_meridian_cloister_door',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_sundial_terrace_door',
      side: 'front',
      floor: 1,
      x: toX(MID_X),
      y: FLOOR2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'ne_alabaster_archive_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(103), y: FLOOR1_M, z: toZ(42) }),
      exitLocal: Object.freeze({ x: toX(103), y: FLOOR2_M, z: toZ(27) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'nw_ink_drying_hearth_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(6), z: toZ(FLUE_Z0) }),
        max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
      }),
    }),
  ]),
  waterBasins: Object.freeze([INK_BASIN_DESCRIPTOR]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_scriptorium_hall_1f',
      name: '一层星历抄经大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(23), y: FLOOR1_M, z: toZ(21) }),
        max: Object.freeze({ x: toX(153), y: FLOOR2_M, z: toZ(93) }),
      }),
    }),
    Object.freeze({
      id: 'upper_archive_gallery_2f',
      name: '二层星图藏书回廊与观晷露台',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(23), y: FLOOR2_M, z: toZ(21) }),
        max: Object.freeze({ x: toX(153), y: toY(PLATE), z: toZ(93) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'scribing_desk_row_west', role: 'workbench', x: toX(52), y: FLOOR1_M, z: toZ(62) }),
    Object.freeze({ id: 'scribing_desk_row_east', role: 'workbench', x: toX(124), y: FLOOR1_M, z: toZ(68) }),
    Object.freeze({ id: 'upper_star_chart_table', role: 'workbench', x: toX(66), y: FLOOR2_M, z: toZ(58) }),
  ]),
});

const SUNDIAL_PIVOT = Object.freeze([toX(SUNDIAL_CX), toY(18), toZ(SUNDIAL_CZ)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SUNDIAL_RING,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: SUNDIAL_PIVOT,
    speed: 0.25,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_scriptorium_main_portal',
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D + 12)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D - 10)],
    ),
    makeSocket(
      'sock_scriptorium_sundial_ring',
      [toX(SUNDIAL_CX), FLOOR1_M, toZ(SUNDIAL_CZ + 12)],
      [toX(SUNDIAL_CX), toY(18), toZ(SUNDIAL_CZ)],
      [toX(SUNDIAL_CX), FLOOR1_M, toZ(SUNDIAL_CZ + 16)],
      MAT_SUNDIAL_RING,
    ),
    makeSocket(
      'sock_scriptorium_scribing_desk',
      [toX(52), FLOOR1_M, toZ(74)],
      [toX(52), toY(11), toZ(62)],
      [toX(52), FLOOR1_M, toZ(78)],
    ),
    makeSocket(
      'sock_scriptorium_mirror_basin',
      [toX(120), FLOOR1_M, toZ(134)],
      [toX(120), toY(7), toZ(126)],
      [toX(120), FLOOR1_M, toZ(138)],
    ),
    makeSocket(
      'sock_scriptorium_ink_hearth',
      [toX(35), FLOOR1_M, toZ(38)],
      [toX(35), toY(8), toZ(30)],
      [toX(35), FLOOR1_M, toZ(42)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'scriptorium_main_portal',
      kind: 'door',
      socket: 'sock_scriptorium_main_portal',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'celestial_sundial_ring_ctrl',
      kind: 'control',
      node: MAT_SUNDIAL_RING,
      socket: 'sock_scriptorium_sundial_ring',
      at: Object.freeze([SUNDIAL_PIVOT[0], SUNDIAL_PIVOT[1], SUNDIAL_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'illuminated_scribing_station',
      kind: 'station',
      domain: 'scribing',
      socket: 'sock_scriptorium_scribing_desk',
      at: Object.freeze([toX(52), toY(11), toZ(62)]),
    }),
    Object.freeze({
      id: 'ink_washing_mirror_basin_water',
      kind: 'water',
      socket: 'sock_scriptorium_mirror_basin',
      at: Object.freeze([toX(120), toY(7), toZ(126)]),
    }),
    Object.freeze({
      id: 'ink_drying_hearth_light',
      kind: 'light',
      socket: 'sock_scriptorium_ink_hearth',
      at: Object.freeze([toX(35), toY(8), toZ(30)]),
    }),
  ]),
});

/**
 * Helper: stamp a warm brass star-lantern anchored firmly into a wall or pier.
 */
function stampStarLantern(g, lx, ly, lz, glowCol = PAL.starAmber) {
  g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.brassBright, MAT_METAL);
  g.box(lx, ly - 1, lz, lx, ly + 1, lz, glowCol, MAT_LAMP);
}

/**
 * Helper: stamp a tall Astral Order cobalt-blue & warm-star stained lancet window.
 */
function stampLancetWindow(g, face, plane, u, v0, v1, halfW, isCobalt, panesRaw) {
  const vm = (v0 + v1) >> 1;
  const glowCol = isCobalt ? PAL.stainedBlue : PAL.starAmber;
  const paneTint = isCobalt ? 0x6ca6ff : 0xffe8b0;

  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const out = isFront ? 1 : -1;
    const zIn = isFront ? plane - WALL_T : plane + WALL_T;
    const zMin = Math.min(zIn, plane + out * 3);
    const zMax = Math.max(zIn, plane + out * 3);
    const zBack = isFront ? plane - 2 : plane + 2;

    g.box(u - halfW - 2, v0 - 2, zMin, u + halfW + 2, v0, zMax, PAL.slateQuoin, MAT_STONE);
    g.box(u - halfW - 2, v1, zMin, u + halfW + 2, v1 + 2, zMax, PAL.alabasterBright, MAT_STONE);
    g.box(u - halfW - 2, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), PAL.alabasterBright, MAT_STONE);
    g.box(u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 2, v1, Math.max(plane, plane + out * 2), PAL.alabasterBright, MAT_STONE);
    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, glowCol, MAT_LAMP);
    g.box(u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), PAL.brassAged, MAT_METAL);
    g.box(u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), PAL.brassAged, MAT_METAL);

    panesRaw.push({
      gx: u,
      gy: (v0 + v1) * 0.5,
      gz: plane + out * 0.5,
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: paneTint,
    });
  } else {
    const isRight = face === 'right';
    const out = isRight ? 1 : -1;
    const xIn = isRight ? plane - WALL_T : plane + WALL_T;
    const xMin = Math.min(xIn, plane + out * 3);
    const xMax = Math.max(xIn, plane + out * 3);
    const xBack = isRight ? plane - 2 : plane + 2;

    g.box(xMin, v0 - 2, u - halfW - 2, xMax, v0, u + halfW + 2, PAL.slateQuoin, MAT_STONE);
    g.box(xMin, v1, u - halfW - 2, xMax, v1 + 2, u + halfW + 2, PAL.alabasterBright, MAT_STONE);
    g.box(Math.min(plane, plane + out * 2), v0, u - halfW - 2, Math.max(plane, plane + out * 2), v1, u - halfW, PAL.alabasterBright, MAT_STONE);
    g.box(Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 2, PAL.alabasterBright, MAT_STONE);
    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, glowCol, MAT_LAMP);
    g.box(Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, PAL.brassAged, MAT_METAL);
    g.box(Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, PAL.brassAged, MAT_METAL);

    panesRaw.push({
      gx: plane + out * 0.5,
      gy: (v0 + v1) * 0.5,
      gz: u,
      rot: [0, Math.PI * 0.5, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: paneTint,
    });
  }
}

/**
 * 1. Grounded flush slate & alabaster plinth (`y = 0..1`), arched cloister courtyard walls,
 *    South gatehouse portal, monumental bronze equatorial sundial (`scriptorium_sundial_ring`),
 *    and dry-carved ink-washing mirror basin.
 */
function buildFoundationCloisterAndSundial(g) {
  // Full compound grounded plinth (y = 0..1, bufMinY === 0)
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 0, COURT_Z1 + 6, PAL.plinthDeep, MAT_STONE);
  fillPatternBox(g, PLAN_A - 3, 1, PLAN_C - 3, PLAN_B + 3, 1, COURT_Z1 + 5, courtyardPaving, MAT_STONE);

  // Rear North threshold apron
  g.box(74, 0, PLAN_C - 8, 102, 1, PLAN_C, PAL.alabasterMid, MAT_STONE);

  // West & East Arched Alabaster Cloister Courtyard Walls (z=PLAN_D..COURT_Z1)
  for (const [wx0, wx1] of [[PLAN_A, PLAN_A + 2], [PLAN_B - 2, PLAN_B]]) {
    fillPatternBox(g, wx0, 2, PLAN_D, wx1, 26, COURT_Z1, alabasterCourse, MAT_STONE);
    g.box(wx0 - 1, 27, PLAN_D, wx1 + 1, 29, COURT_Z1 + 1, PAL.indigoTile, MAT_STONE);
    // Pointed cloister arcade arches along courtyard walls
    for (const az of [112, 132]) {
      g.clearBox(wx0 - 1, 4, az - 5, wx1 + 1, 20, az + 5);
    }
  }

  // South Courtyard Wall & Pointed-Arch Gatehouse Portal (z=COURT_Z1-2..COURT_Z1)
  fillPatternBox(g, PLAN_A, 2, COURT_Z1 - 2, PLAN_B, 26, COURT_Z1, alabasterCourse, MAT_STONE);
  g.box(PLAN_A - 1, 27, COURT_Z1 - 3, PLAN_B + 1, 29, COURT_Z1 + 1, PAL.indigoTile, MAT_STONE);

  // Monumental South Gatehouse Pylons & Cobalt Pediment (x=68..108)
  fillPatternBox(g, 68, 2, COURT_Z1 - 4, 73, 42, COURT_Z1 + 2, alabasterCourse, MAT_STONE);
  fillPatternBox(g, 103, 2, COURT_Z1 - 4, 108, 42, COURT_Z1 + 2, alabasterCourse, MAT_STONE);
  g.box(67, 37, COURT_Z1 - 5, 109, 41, COURT_Z1 + 3, PAL.alabasterBright, MAT_STONE);
  for (let s = 0; s < 5; s += 1) {
    fillPatternBox(g, 66 + s * 2, 42 + s, COURT_Z1 - 5 + s, 110 - s * 2, 42 + s, COURT_Z1 + 3 - s, cobaltRoof, MAT_STONE);
  }
  g.box(MID_X - 1, 47, COURT_Z1 - 1, MID_X + 1, 52, COURT_Z1, PAL.brassBright, MAT_METAL);
  // TRUE CLEARED SOUTH GATEHOUSE ARCH (x=74..102, y=2..36, zero obstruction)
  g.clearBox(74, 2, COURT_Z1 - 6, 102, 36, COURT_Z1 + 5);
  stampStarLantern(g, 71, 28, COURT_Z1 + 3, PAL.starAmber);
  stampStarLantern(g, 105, 28, COURT_Z1 + 3, PAL.starAmber);

  // Monumental Bronze Equatorial Sundial in Courtyard Center (SUNDIAL_CX=78, SUNDIAL_CZ=122)
  g.box(SUNDIAL_CX - 6, 2, SUNDIAL_CZ - 6, SUNDIAL_CX + 6, 4, SUNDIAL_CZ + 6, PAL.alabasterBright, MAT_STONE);
  g.box(SUNDIAL_CX - 4, 5, SUNDIAL_CZ - 4, SUNDIAL_CX + 4, 12, SUNDIAL_CZ + 4, PAL.alabasterMid, MAT_STONE);
  g.box(SUNDIAL_CX - 5, 13, SUNDIAL_CZ - 5, SUNDIAL_CX + 5, 14, SUNDIAL_CZ + 5, PAL.brassAged, MAT_METAL);
  // Central bronze axis column supporting rotating equatorial ring
  g.box(SUNDIAL_CX - 1, 15, SUNDIAL_CZ - 1, SUNDIAL_CX + 1, 22, SUNDIAL_CZ + 1, PAL.brassAged, MAT_METAL);
  // Named Movable Rotating Bronze Equatorial Astrolabe Ring (`scriptorium_sundial_ring`)
  g.box(SUNDIAL_CX - 6, 17, SUNDIAL_CZ - 1, SUNDIAL_CX + 6, 19, SUNDIAL_CZ + 1, PAL.brassBright, MAT_SUNDIAL_RING);
  g.box(SUNDIAL_CX - 1, 17, SUNDIAL_CZ - 6, SUNDIAL_CX + 1, 19, SUNDIAL_CZ + 6, PAL.brassBright, MAT_SUNDIAL_RING);
  g.box(SUNDIAL_CX - 5, 18, SUNDIAL_CZ - 5, SUNDIAL_CX + 5, 18, SUNDIAL_CZ + 5, PAL.brassBright, MAT_SUNDIAL_RING);
  g.clearBox(SUNDIAL_CX - 3, 18, SUNDIAL_CZ - 3, SUNDIAL_CX + 3, 18, SUNDIAL_CZ + 3);
  // Re-assert central gnomon needle cleanly inside ring
  g.box(SUNDIAL_CX, 15, SUNDIAL_CZ, SUNDIAL_CX, 25, SUNDIAL_CZ, PAL.brassBright, MAT_SUNDIAL_RING);

  // East Courtyard Dry-Carved Ink-Washing Mirror Basin (x=110..130, z=114..130, zero baked water!)
  g.box(110, 2, 114, 130, 8, 130, PAL.alabasterBright, MAT_STONE);
  g.clearBox(112, 3, 116, 128, 9, 128);
  g.box(110, 7, 114, 130, 8, 115, PAL.slateQuoin, MAT_STONE);
  g.box(110, 7, 129, 130, 8, 130, PAL.slateQuoin, MAT_STONE);
}

/**
 * 2. Two-Story Alabaster Illuminated Scriptorium Hall, 2F Sundial Observation Terrace,
 *    Continuous 1:2 Switchback Staircase, Cleared Portals, Scribing Desks & Banners.
 */
function buildScriptoriumHallAndInterior(g, isLod1, panesRaw, clothRaw) {
  // 1F Alabaster Ashlar Shell (y = 2..37)
  fillPatternBox(g, PLAN_A, 2, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, alabasterCourse, MAT_STONE);
  // Indigo-slate belt course & alabaster cornice at 2F line (y = 37..40)
  g.box(PLAN_A - 2, 37, PLAN_C - 2, PLAN_B + 2, 37, PLAN_D + 2, PAL.slateQuoin, MAT_STONE);
  g.box(PLAN_A - 2, 38, PLAN_C - 2, PLAN_B + 2, 40, PLAN_D + 2, PAL.alabasterBright, MAT_STONE);
  // Carve 1F interior cleanly (y = 2..37)
  g.clearBox(PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Alabaster Archive Gallery Shell (y = 41..PLATE) & carve 2F interior from FLOOR2_TOP (y=40)
  fillPatternBox(g, PLAN_A, 41, PLAN_C, PLAN_B, PLATE, PLAN_D, alabasterCourse, MAT_STONE);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F alabaster & walnut gallery deck (y=38..39, standing FLOOR2_TOP = 40 -> 3.20m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, PAL.walnutWarm, MAT_WOOD);

  // 2F South Alabaster Sundial Observation Terrace (x=46..130, z=PLAN_D+1..PLAN_D+10)
  g.box(46, FLOOR2_SLAB, PLAN_D + 1, 130, FLOOR2_SLAB + 1, PLAN_D + 10, PAL.alabasterBright, MAT_STONE);
  // Grounded alabaster colonnade piers supporting 2F observation terrace (clear of main portal x=76..100)
  for (const px of [48, 68, 108, 128]) {
    g.box(px - 1, 2, PLAN_D + 8, px + 1, FLOOR2_SLAB - 1, PLAN_D + 10, PAL.alabasterBright, MAT_STONE);
    g.box(px - 2, 2, PLAN_D + 7, px + 2, 5, PLAN_D + 11, PAL.slateQuoin, MAT_STONE);
    g.box(px - 2, 34, PLAN_D + 7, px + 2, 37, PLAN_D + 11, PAL.brassAged, MAT_METAL);
  }
  // Carved alabaster & brass terrace balustrade (y=40..49)
  g.box(46, FLOOR2_TOP, PLAN_D + 8, 130, FLOOR2_TOP + 2, PLAN_D + 10, PAL.alabasterBright, MAT_STONE);
  g.box(46, FLOOR2_TOP + 8, PLAN_D + 8, 130, FLOOR2_TOP + 9, PLAN_D + 10, PAL.slateQuoin, MAT_STONE);
  for (let bx = 48; bx <= 128; bx += 5) {
    g.box(bx, FLOOR2_TOP + 2, PLAN_D + 9, bx + 1, FLOOR2_TOP + 8, PLAN_D + 9, PAL.alabasterMid, MAT_STONE);
  }
  g.box(46, FLOOR2_TOP, PLAN_D + 1, 48, FLOOR2_TOP + 9, PLAN_D + 10, PAL.alabasterBright, MAT_STONE);
  g.box(128, FLOOR2_TOP, PLAN_D + 1, 130, FLOOR2_TOP + 9, PLAN_D + 10, PAL.alabasterBright, MAT_STONE);

  // TRUE CLEARED 2F SUNDIAL OBSERVATION TERRACE DOORWAY (z=PLAN_D=96, x=79..97, y=40..68)
  g.clearBox(79, FLOOR2_TOP, PLAN_D - 4, 97, 68, PLAN_D + 4);
  g.box(77, FLOOR2_TOP, PLAN_D, 78, 69, PLAN_D + 2, PAL.slateQuoin, MAT_STONE);
  g.box(98, FLOOR2_TOP, PLAN_D, 99, 69, PLAN_D + 2, PAL.slateQuoin, MAT_STONE);
  g.box(76, 69, PLAN_D - 1, 100, 71, PLAN_D + 3, PAL.brassAged, MAT_METAL);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK ALABASTER-AND-WALNUT STAIRCASE (NE bay: x=104..153, z=21..48)
  g.clearBox(104, FLOOR2_SLAB - 1, 21, 153, PLATE - 1, 48);

  // Flight 1: ascends East (+X) along z=36..48 (width 1.04m), 19 steps x=104..141, y=2..20
  for (let s = 0; s < 19; s += 1) {
    const sy = 2 + s;
    const xLo = 104 + s * 2;
    const xHi = xLo + 1;
    if (sy > 2) {
      g.box(xLo, 2, 36, xHi, sy - 1, 48, PAL.alabasterShade, MAT_STONE);
    }
    g.box(xLo, sy, 36, xHi, sy, 48, PAL.walnutWarm, MAT_WOOD);
  }
  // East Mid-Landing (x=142..153, z=21..48, depth 0.96m, top y=20 -> standing y=21)
  g.box(142, 2, 21, 153, 19, 48, PAL.alabasterShade, MAT_STONE);
  g.box(142, 20, 21, 153, 20, 48, PAL.walnutWarm, MAT_WOOD);

  // Flight 2: ascends West (-X) along z=21..33 (width 1.04m), 19 steps x=141..104, y=21..39 -> flush at x=103
  for (let s = 0; s < 19; s += 1) {
    const sy = 21 + s;
    const xHi = 141 - s * 2;
    const xLo = xHi - 1;
    g.box(xLo, 2, 21, xHi, sy - 1, 33, PAL.alabasterShade, MAT_STONE);
    g.box(xLo, sy, 21, xHi, sy, 33, PAL.walnutWarm, MAT_WOOD);
  }
  // Protective 2F alabaster balustrade around stairwell (leaving Flight 2 exit x=103, z=21..33 wide open)
  g.box(103, FLOOR2_TOP, 49, 153, FLOOR2_TOP + 9, 50, PAL.alabasterBright, MAT_STONE);
  g.box(102, FLOOR2_TOP, 34, 103, FLOOR2_TOP + 9, 50, PAL.alabasterBright, MAT_STONE);

  // 1F Illuminated Scriptorium Furnishings: Slanted Walnut Scribing Desks with Warm Desk Lamps
  for (const [dx, dz] of [[46, 58], [46, 76], [122, 62], [122, 78]]) {
    g.box(dx - 5, 2, dz - 4, dx + 5, 9, dz + 4, PAL.walnutDark, MAT_WOOD);
    g.box(dx - 6, 10, dz - 5, dx + 6, 11, dz + 5, PAL.walnutWarm, MAT_WOOD);
    g.box(dx - 3, 12, dz - 2, dx + 3, 12, dz + 2, PAL.parchmentGold, MAT_WOOD);
    // Warm brass reading lamp on corner of each scribing desk
    g.box(dx + 4, 12, dz - 3, dx + 5, 15, dz - 2, PAL.brassBright, MAT_METAL);
    g.box(dx + 4, 15, dz - 3, dx + 5, 16, dz - 2, PAL.starAmber, MAT_LAMP);
  }
  // Tall Scroll Archive Racks along West wall (1F & 2F)
  g.box(24, 2, 48, 29, 30, 84, PAL.walnutDark, MAT_WOOD);
  g.box(24, FLOOR2_TOP, 44, 29, FLOOR2_TOP + 28, 84, PAL.walnutDark, MAT_WOOD);
  for (const ry of [8, 16, 24, FLOOR2_TOP + 8, FLOOR2_TOP + 16, FLOOR2_TOP + 24]) {
    g.box(25, ry, 50, 29, ry + 2, 82, PAL.parchmentGold, MAT_WOOD);
  }

  // 2F Star-Almanac Chart Table (x=54..72, z=52..64)
  g.box(55, FLOOR2_TOP, 53, 71, FLOOR2_TOP + 8, 63, PAL.walnutDark, MAT_WOOD);
  g.box(54, FLOOR2_TOP + 9, 52, 72, FLOOR2_TOP + 10, 64, PAL.walnutWarm, MAT_WOOD);
  g.box(57, FLOOR2_TOP + 11, 55, 69, FLOOR2_TOP + 11, 61, PAL.lapisBlue, MAT_WOOD);

  // TRUE CLEARED MAIN SCRIPTORIUM ARCHED ENTRANCE (z=PLAN_D=96, x=76..100, y=2..33, arch to 36)
  const doorR = 12;
  const doorSpring = 24;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(MID_X + dx, 2, PLAN_D - 4, MID_X + dx, topY, PLAN_D + 4);
  }
  for (let dx = -(doorR + 3); dx <= doorR + 3; dx += 1) {
    const rOut = Math.sqrt(Math.max(0, (doorR + 3) * (doorR + 3) - dx * dx));
    const rIn = Math.abs(dx) <= doorR ? Math.sqrt(Math.max(0, doorR * doorR - dx * dx)) : 0;
    const yLo = doorSpring + Math.floor(rIn) + 1;
    const yHi = doorSpring + Math.floor(rOut);
    if (yHi >= yLo) {
      const col = Math.abs(dx) <= 2 ? PAL.brassBright : PAL.slateQuoin;
      const mat = Math.abs(dx) <= 2 ? MAT_METAL : MAT_STONE;
      g.box(MID_X + dx, yLo, PLAN_D, MID_X + dx, yHi, PLAN_D + 3, col, mat);
    }
  }

  // TRUE CLEARED REAR NORTH MERIDIAN CLOISTER DOOR (z=PLAN_C=18, x=78..98, y=2..32)
  g.clearBox(78, 2, PLAN_C - 4, 98, 32, PLAN_C + 4);
  g.box(76, 2, PLAN_C - 2, 77, 33, PLAN_C + 1, PAL.slateQuoin, MAT_STONE);
  g.box(99, 2, PLAN_C - 2, 100, 33, PLAN_C + 1, PAL.slateQuoin, MAT_STONE);
  g.box(75, 33, PLAN_C - 3, 101, 35, PLAN_C + 1, PAL.brassAged, MAT_METAL);

  // Four-Sided Stepped Alabaster & Slate Pilasters + Eaves Cornice
  for (const px of [PLAN_A + 2, 54, 122, PLAN_B - 2]) {
    g.box(px - 1, 2, PLAN_D + 1, px + 1, PLATE, PLAN_D + 2, PAL.slateQuoin, MAT_STONE);
    g.box(px - 1, 2, PLAN_C - 2, px + 1, PLATE, PLAN_C - 1, PAL.slateQuoin, MAT_STONE);
  }
  for (const pz of [PLAN_C + 2, 57, PLAN_D - 2]) {
    g.box(PLAN_A - 2, 2, pz - 1, PLAN_A - 1, PLATE, pz + 1, PAL.slateQuoin, MAT_STONE);
    g.box(PLAN_B + 1, 2, pz - 1, PLAN_B + 2, PLATE, pz + 1, PAL.slateQuoin, MAT_STONE);
  }
  g.box(PLAN_A - 3, PLATE - 1, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, PAL.slateQuoin, MAT_STONE);

  // Indigo-Gold Scriptorium Banners anchored to solid bronze crossbars (`clothParts`)
  for (const [bx, tint] of [[38, PAL.bannerIndigo], [138, PAL.bannerIndigo], [66, PAL.bannerIvory], [110, PAL.bannerIvory]]) {
    g.box(bx - 4, 66, PLAN_D + 1, bx + 4, 67, PLAN_D + 4, PAL.brassAged, MAT_METAL);
    clothRaw.push({
      gx: bx,
      gy: 58,
      gz: PLAN_D + 3.5,
      rot: [0, 0, 0],
      size: [+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)],
      tint,
      pin: 'top',
      amplitude: 0.05,
    });
  }

  // Nighttime Star-Lanterns anchored into solid facade & interior walls
  for (const [lx, ly, lz, col] of [
    [73, 28, PLAN_D + 2, PAL.starAmber],
    [103, 28, PLAN_D + 2, PAL.starAmber],
    [75, 62, PLAN_D + 2, PAL.meteorCyan],
    [101, 62, PLAN_D + 2, PAL.meteorCyan],
    [74, 28, PLAN_C - 2, PAL.starAmber],
    [102, 28, PLAN_C - 2, PAL.starAmber],
    [72, 26, 92, PAL.starAmber],
    [104, 26, 92, PAL.starAmber],
    [72, 62, 92, PAL.starAmber],
    [104, 62, 92, PAL.starAmber],
  ]) {
    stampStarLantern(g, lx, ly, lz, col);
  }

  // Four-Sided Cobalt Star-Stained & Warm Lancet Windows (`glassPanes`)
  // Front South Facade
  stampLancetWindow(g, 'front', PLAN_D, 38, 12, 30, 5, true, panesRaw);
  stampLancetWindow(g, 'front', PLAN_D, 138, 12, 30, 5, true, panesRaw);
  stampLancetWindow(g, 'front', PLAN_D, 54, 46, 66, 5, false, panesRaw);
  stampLancetWindow(g, 'front', PLAN_D, 122, 46, 66, 5, false, panesRaw);

  // Rear North Facade (clear of rear door x=78..98 and NW hearth x=30..40)
  stampLancetWindow(g, 'rear', PLAN_C, 58, 12, 30, 5, true, panesRaw);
  stampLancetWindow(g, 'rear', PLAN_C, 120, 12, 30, 5, true, panesRaw);
  stampLancetWindow(g, 'rear', PLAN_C, 58, 46, 66, 5, true, panesRaw);
  stampLancetWindow(g, 'rear', PLAN_C, 88, 46, 66, 6, false, panesRaw);
  stampLancetWindow(g, 'rear', PLAN_C, 120, 46, 66, 5, true, panesRaw);

  // West & East Facades
  stampLancetWindow(g, 'left', PLAN_A, 42, 12, 30, 5, false, panesRaw);
  stampLancetWindow(g, 'left', PLAN_A, 74, 12, 30, 5, true, panesRaw);
  stampLancetWindow(g, 'left', PLAN_A, 42, 46, 66, 5, true, panesRaw);
  stampLancetWindow(g, 'left', PLAN_A, 74, 46, 66, 5, false, panesRaw);

  stampLancetWindow(g, 'right', PLAN_B, 42, 12, 30, 5, false, panesRaw);
  stampLancetWindow(g, 'right', PLAN_B, 74, 12, 30, 5, true, panesRaw);
  stampLancetWindow(g, 'right', PLAN_B, 42, 46, 66, 5, true, panesRaw);
  stampLancetWindow(g, 'right', PLAN_B, 74, 46, 66, 5, false, panesRaw);

  if (!isLod1) {
    // Decorative courtyard alabaster plinths flanking sundial plaza
    g.box(46, 2, 120, 52, 8, 126, PAL.alabasterBright, MAT_STONE);
    g.box(48, 9, 122, 50, 11, 124, PAL.brassBright, MAT_METAL);
  }
}

/**
 * 3. Steep Cobalt-Blue Indigo-Slate Roof, Central Octagonal Star-Lantern Cupola,
 *    and NW Ink-Drying Hearth with True Unobstructed Vertical Chimney Flue.
 */
function buildRoofCupolaAndHearth(g, panesRaw) {
  const roofBaseY = PLATE;
  const ridgeZ = (PLAN_C + PLAN_D) >> 1; // 57
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 39
  const roofH = 36;

  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((halfDepth + 5) * (1 - h / roofH)));
    const z0 = ridgeZ - spanZ;
    const z1 = ridgeZ + spanZ;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - 4, ry, z0, PLAN_B + 4, ry, z0 + 3, cobaltRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - 4, ry, z1 - 3, PLAN_B + 4, ry, z1, cobaltRoof, MAT_STONE);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 1, ry, z1 - 3, PAL.alabasterBright, MAT_STONE);
      g.box(PLAN_B - 1, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.alabasterBright, MAT_STONE);
      g.box(PLAN_A - 4, ry, z0, PLAN_A - 2, ry, z0 + 2, PAL.brassAged, MAT_METAL);
      g.box(PLAN_A - 4, ry, z1 - 2, PLAN_A - 2, ry, z1, PAL.brassAged, MAT_METAL);
      g.box(PLAN_B + 2, ry, z0, PLAN_B + 4, ry, z0 + 2, PAL.brassAged, MAT_METAL);
      g.box(PLAN_B + 2, ry, z1 - 2, PLAN_B + 4, ry, z1, PAL.brassAged, MAT_METAL);
    }
  }
  g.box(PLAN_A - 4, roofBaseY + roofH, ridgeZ - 2, PLAN_B + 4, roofBaseY + roofH + 2, ridgeZ + 2, PAL.brassAged, MAT_METAL);

  // Central Star-Lantern Cupola Pavilion (x=76..100, z=45..69, y=104..134)
  const cX0 = 76;
  const cX1 = 100;
  const cZ0 = 45;
  const cZ1 = 69;
  g.box(cX0, 104, cZ0, cX1, 111, cZ1, PAL.alabasterBright, MAT_STONE);
  g.clearBox(cX0 + 3, 104, cZ0 + 3, cX1 - 3, 124, cZ1 - 3);
  for (const [px, pz] of [[cX0, cZ0], [cX1 - 2, cZ0], [cX0, cZ1 - 2], [cX1 - 2, cZ1 - 2]]) {
    g.box(px, 111, pz, px + 2, 125, pz + 2, PAL.alabasterBright, MAT_STONE);
  }
  g.box(cX0 + 3, 113, cZ0 + 3, cX1 - 3, 122, cZ1 - 3, PAL.meteorCyan, MAT_LAMP);
  for (let h = 0; h <= 8; h += 1) {
    const ins = Math.floor(h * 1.4);
    const rx0 = cX0 - 2 + ins;
    const rx1 = cX1 + 2 - ins;
    const rz0 = cZ0 - 2 + ins;
    const rz1 = cZ1 + 2 - ins;
    if (rx0 > rx1 || rz0 > rz1) break;
    fillPatternBox(g, rx0, 125 + h, rz0, rx1, 125 + h, rz1, cobaltRoof, MAT_STONE);
  }
  g.box(MID_X - 1, 134, ridgeZ - 1, MID_X + 1, 141, ridgeZ + 1, PAL.brassBright, MAT_METAL);

  panesRaw.push(
    { gx: MID_X, gy: 117.5, gz: cZ1 + 0.3, rot: [0, 0, 0], size: [+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0x7bc8ff },
    { gx: MID_X, gy: 117.5, gz: cZ0 - 0.3, rot: [0, 0, 0], size: [+(18 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0x7bc8ff },
  );

  // NW Ink-Drying Hearth & True Unobstructed Hollow Alabaster Chimney Flue (x=30..40, z=20..30)
  fillPatternBox(g, 30, 2, 20, 40, CHIMNEY_TOP_Y, 30, alabasterCourse, MAT_STONE);
  g.box(29, CHIMNEY_TOP_Y - 2, 19, 41, CHIMNEY_TOP_Y, 31, PAL.indigoSlate, MAT_STONE);
  // 1F Ink-drying hearth firebox opening facing +Z with glowing embers
  g.clearBox(32, 3, 27, 38, 14, 32);
  g.box(33, 3, 25, 37, 5, 28, PAL.hearthEmber, MAT_LAMP);
  // Continuous hollow vertical flue rising cleanly to chimney crown
  g.clearBox(FLUE_X0, 6, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 4, FLUE_Z1);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationCloisterAndSundial(g);
  buildScriptoriumHallAndInterior(g, isLod1, panesRaw, clothRaw);
  buildRoofCupolaAndHearth(g, panesRaw);

  effectiveCtx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const bx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const bz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([bx(p.gx), toY(p.gy), bz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0x6ca6ff,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([bx(cp.gx), toY(cp.gy), bz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.05,
        frequency: 1.25,
        phase: +(idx * 0.86).toFixed(2),
      }),
    ),
  );

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout: WATER_LAYOUT_V2,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.paletteAccentHex = shadeColorHex(PAL.lapisBlue, 1.0);

  return handle;
}
