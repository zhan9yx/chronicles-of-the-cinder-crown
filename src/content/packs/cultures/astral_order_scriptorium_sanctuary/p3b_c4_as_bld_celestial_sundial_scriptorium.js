/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p3b_c4_as_bld_celestial_sundial_scriptorium.js
 * Phase 3 / U1A07 Variant B Sculpted Cultural Building Module:
 * `c4_as_bld_celestial_sundial_scriptorium` (天穹日晷抄经院 / Celestial Sundial Scriptorium)
 *
 * Variant B In-Place Sculpting Upgrade (VS = 0.0625m, 1/16m):
 *  - Preserves the Astral Order alabaster & warm marble cloister courtyard, monumental bronze
 *    equatorial sundial with rotating astrolabe ring (`scriptorium_sundial_ring`), dry-carved
 *    ink-washing mirror basin (`fluidContainers`), cobalt-blue & indigo-slate roof with central
 *    glowing star-lantern cupola, cobalt star-stained lancet windows, indigo-gold scriptorium
 *    banners, walnut scribing desks, NW ink-drying hearth with unobstructed hollow vertical
 *    flue, and continuous 1:2 switchback alabaster-and-walnut staircase connecting 1F to 2F.
 *  - Upgrades full surface craft via `paint()` (`VoxelV3SurfaceCraft.js`) and adds sculpted
 *    `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) gatehouse/portal voussoir
 *    arches, four-sided stepped pilasters, corbelled chimney cap, and eave rafters.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_as_bld_celestial_sundial_scriptorium';

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm (1/16m)
const W = 226; // 14.125m (176 * 1.28)
const H = 190; // 11.875m (148 * 1.28)
const D = 210; // 13.125m (164 * 1.28)

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// Main 2-story scriptorium hall + Front Sundial Cloister Courtyard
const PLAN_A = sc(20); // 26
const PLAN_B = sc(156); // 200
const PLAN_C = sc(18); // 23
const PLAN_D = sc(96); // 123
const COURT_Z1 = sc(148); // 189
const MID_X = sc(88); // 113
const WALL_T = 4;

const FLOOR1_TOP = 3;
const FLOOR2_SLAB = sc(38); // 49
const FLOOR2_TOP = sc(40); // 51
const PLATE = sc(76); // 97

const SUNDIAL_CX = MID_X - sc(10); // 100
const SUNDIAL_CZ = sc(122); // 156

const FLUE_X0 = sc(33); // 42
const FLUE_X1 = sc(37); // 47
const FLUE_Z0 = sc(23); // 29
const FLUE_Z1 = sc(27); // 35
const CHIMNEY_TOP_Y = sc(136); // 174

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

function qPaint(fn) {
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
}

function createPainters() {
  const rawAlabaster = paint('ashlar', PAL.alabasterMid, { grain: 0.05, mortar: 0.04 });
  const rawAlabasterBright = paint('ashlar', PAL.alabasterBright, { grain: 0.04, mortar: 0.03 });
  const rawAlabasterShade = paint('ashlar', PAL.alabasterShade, { grain: 0.05, mortar: 0.04 });
  const rawSlateQuoin = paint('ashlar', PAL.slateQuoin, { grain: 0.06, mortar: 0.04 });
  const rawPlinthDeep = paint('ashlar', PAL.plinthDeep, { grain: 0.06, mortar: 0.04 });
  const rawCourtyard = paint('ashlar', PAL.courtyardSlab, { grain: 0.05, mortar: 0.04 });
  const rawIndigoTile = paint('tile', PAL.indigoTile, { grain: 0.06, mortar: 0.04 });
  const rawIndigoSlate = paint('tile', PAL.indigoSlate, { grain: 0.05, mortar: 0.04 });
  const rawWalnutDark = paint('timber', PAL.walnutDark, { grain: 0.07 });
  const rawWalnutWarm = paint('timber', PAL.walnutWarm, { grain: 0.07 });
  const rawBrassAged = paint('metal', PAL.brassAged, { grain: 0.04 });
  const rawBrassBright = paint('metal', PAL.brassBright, { grain: 0.04 });
  const rawParchment = paint('plaster', PAL.parchmentGold, { grain: 0.04 });

  return {
    plinthDeep: qPaint(rawPlinthDeep),
    courtyard: qPaint(rawCourtyard),
    alabaster: qPaint(rawAlabaster),
    alabasterFine: rawAlabaster,
    alabasterBright: qPaint(rawAlabasterBright),
    alabasterBrightFine: rawAlabasterBright,
    alabasterShade: qPaint(rawAlabasterShade),
    slateQuoin: qPaint(rawSlateQuoin),
    slateQuoinFine: rawSlateQuoin,
    indigoTile: qPaint(rawIndigoTile),
    indigoSlate: qPaint(rawIndigoSlate),
    cobaltRoof: (x, y, z) => (((y >> 1) & 1) === 0 ? rawIndigoTile(x & ~1, y & ~1, z & ~1) : rawIndigoSlate(x & ~1, y & ~1, z & ~1)),
    walnutDark: qPaint(rawWalnutDark),
    walnutWarm: qPaint(rawWalnutWarm),
    brassAged: rawBrassAged,
    brassBright: rawBrassBright,
    parchment: qPaint(rawParchment),
    lapisBlue: qPaint(paint('plaster', PAL.lapisBlue, { grain: 0.04 })),
  };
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'scriptorium_ink_washing_mirror_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 639,
    spillRimY: toY(10),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'scriptorium_ink_washing_mirror_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toX(sc(120)), y: toY(10), z: toZ(sc(122)) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5313,
      }),
    ]),
  }),
]);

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
  doorW: +(sc(25) * VS).toFixed(4),
  doorH: +(sc(32) * VS).toFixed(4),
  voxelSizeMeters: VS,
  fluidContainers,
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
      clearWidthM: +(sc(29) * VS).toFixed(4),
      clearHeightM: +(sc(35) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'scriptorium_main_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(sc(25) * VS).toFixed(4),
      clearHeightM: +(sc(32) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_meridian_cloister_door',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(sc(21) * VS).toFixed(4),
      clearHeightM: +(sc(31) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_sundial_terrace_door',
      side: 'front',
      floor: 1,
      x: toX(MID_X),
      y: FLOOR2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(sc(19) * VS).toFixed(4),
      clearHeightM: +(sc(29) * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'ne_alabaster_archive_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(sc(103)), y: FLOOR1_M, z: toZ(sc(42)) }),
      exitLocal: Object.freeze({ x: toX(sc(103)), y: FLOOR2_M, z: toZ(sc(27)) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'nw_ink_drying_hearth_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(8), z: toZ(FLUE_Z0) }),
        max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
      }),
    }),
  ]),
  fluidContainers,
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_scriptorium_hall_1f',
      name: '一层星历抄经大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: FLOOR1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: FLOOR2_M, z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_archive_gallery_2f',
      name: '二层星图藏书回廊与观晷露台',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: FLOOR2_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(PLATE), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'scribing_desk_row_west', role: 'workbench', x: toX(sc(52)), y: FLOOR1_M, z: toZ(sc(62)) }),
    Object.freeze({ id: 'scribing_desk_row_east', role: 'workbench', x: toX(sc(124)), y: FLOOR1_M, z: toZ(sc(68)) }),
    Object.freeze({ id: 'upper_star_chart_table', role: 'workbench', x: toX(sc(66)), y: FLOOR2_M, z: toZ(sc(58)) }),
  ]),
});

const SUNDIAL_PIVOT = Object.freeze([toX(SUNDIAL_CX), toY(sc(18)), toZ(SUNDIAL_CZ)]);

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
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D + sc(12))],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D - sc(10))],
    ),
    makeSocket(
      'sock_scriptorium_sundial_ring',
      [toX(SUNDIAL_CX), FLOOR1_M, toZ(SUNDIAL_CZ + sc(12))],
      [toX(SUNDIAL_CX), toY(sc(18)), toZ(SUNDIAL_CZ)],
      [toX(SUNDIAL_CX), FLOOR1_M, toZ(SUNDIAL_CZ + sc(16))],
      MAT_SUNDIAL_RING,
    ),
    makeSocket(
      'sock_scriptorium_scribing_desk',
      [toX(sc(52)), FLOOR1_M, toZ(sc(74))],
      [toX(sc(52)), toY(sc(11)), toZ(sc(62))],
      [toX(sc(52)), FLOOR1_M, toZ(sc(78))],
    ),
    makeSocket(
      'sock_scriptorium_mirror_basin',
      [toX(sc(120)), FLOOR1_M, toZ(sc(134))],
      [toX(sc(120)), toY(sc(7)), toZ(sc(126))],
      [toX(sc(120)), FLOOR1_M, toZ(sc(138))],
    ),
    makeSocket(
      'sock_scriptorium_ink_hearth',
      [toX(sc(35)), FLOOR1_M, toZ(sc(38))],
      [toX(sc(35)), toY(sc(8)), toZ(sc(30))],
      [toX(sc(35)), FLOOR1_M, toZ(sc(42))],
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
      at: Object.freeze([toX(sc(52)), toY(sc(11)), toZ(sc(62))]),
    }),
    Object.freeze({
      id: 'ink_washing_mirror_basin_water',
      kind: 'water',
      socket: 'sock_scriptorium_mirror_basin',
      at: Object.freeze([toX(sc(120)), toY(sc(7)), toZ(sc(126))]),
    }),
    Object.freeze({
      id: 'ink_drying_hearth_light',
      kind: 'light',
      socket: 'sock_scriptorium_ink_hearth',
      at: Object.freeze([toX(sc(35)), toY(sc(8)), toZ(sc(30))]),
    }),
  ]),
});

function stampStarLantern(g, lx, ly, lz, pBrass, glowCol = PAL.starAmber) {
  g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, pBrass, MAT_METAL);
  g.box(lx, ly - 1, lz, lx, ly + 1, lz, glowCol, MAT_LAMP);
}

function stampLancetWindow(g, face, plane, u, v0, v1, halfW, isCobalt, panesRaw, P) {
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

    g.box(u - halfW - 2, v0 - 2, zMin, u + halfW + 2, v0, zMax, P.slateQuoinFine, MAT_STONE);
    g.box(u - halfW - 2, v1, zMin, u + halfW + 2, v1 + 2, zMax, P.alabasterBrightFine, MAT_STONE);
    g.box(u - halfW - 2, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), P.alabasterBrightFine, MAT_STONE);
    g.box(u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 2, v1, Math.max(plane, plane + out * 2), P.alabasterBrightFine, MAT_STONE);
    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, glowCol, MAT_LAMP);
    g.box(u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), P.brassAged, MAT_METAL);
    g.box(u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), P.brassAged, MAT_METAL);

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

    g.box(xMin, v0 - 2, u - halfW - 2, xMax, v0, u + halfW + 2, P.slateQuoinFine, MAT_STONE);
    g.box(xMin, v1, u - halfW - 2, xMax, v1 + 2, u + halfW + 2, P.alabasterBrightFine, MAT_STONE);
    g.box(Math.min(plane, plane + out * 2), v0, u - halfW - 2, Math.max(plane, plane + out * 2), v1, u - halfW, P.alabasterBrightFine, MAT_STONE);
    g.box(Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 2, P.alabasterBrightFine, MAT_STONE);
    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, glowCol, MAT_LAMP);
    g.box(Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, P.brassAged, MAT_METAL);
    g.box(Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, P.brassAged, MAT_METAL);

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

function buildFoundationCloisterAndSundial(g, P) {
  // Full compound grounded plinth (y = 0..2, bufMinY === 0)
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 1, COURT_Z1 + 7, P.plinthDeep, MAT_STONE);
  g.box(PLAN_A - 4, 2, PLAN_C - 4, PLAN_B + 4, 2, COURT_Z1 + 6, P.courtyard, MAT_STONE);

  // Rear North threshold apron
  g.box(sc(74), 0, PLAN_C - 10, sc(102), 2, PLAN_C, P.alabaster, MAT_STONE);

  // West & East Arched Alabaster Cloister Courtyard Walls
  for (const [wx0, wx1] of [[PLAN_A, PLAN_A + 3], [PLAN_B - 3, PLAN_B]]) {
    g.box(wx0, 3, PLAN_D, wx1, sc(26), COURT_Z1, P.alabaster, MAT_STONE);
    g.box(wx0 - 1, sc(26) + 1, PLAN_D, wx1 + 1, sc(29), COURT_Z1 + 1, P.indigoTile, MAT_STONE);
    for (const az of [sc(112), sc(132)]) {
      g.clearBox(wx0 - 1, 5, az - 6, wx1 + 1, sc(20), az + 6);
    }
  }

  // South Courtyard Wall & Pointed-Arch Gatehouse Portal
  g.box(PLAN_A, 3, COURT_Z1 - 3, PLAN_B, sc(26), COURT_Z1, P.alabaster, MAT_STONE);
  g.box(PLAN_A - 1, sc(26) + 1, COURT_Z1 - 4, PLAN_B + 1, sc(29), COURT_Z1 + 1, P.indigoTile, MAT_STONE);

  // Monumental South Gatehouse Pylons & Cobalt Pediment with ArchitecturalRelief
  g.box(sc(68), 3, COURT_Z1 - 5, sc(73), sc(42), COURT_Z1 + 2, P.alabaster, MAT_STONE);
  g.box(sc(103), 3, COURT_Z1 - 5, sc(108), sc(42), COURT_Z1 + 2, P.alabaster, MAT_STONE);
  const gateWall = wallFrame(g, 'front', COURT_Z1 + 2);
  steppedPier(gateWall, { center: sc(70), base: 3, spring: sc(40), half: 3, stone: P.alabasterBrightFine, trim: P.slateQuoinFine });
  steppedPier(gateWall, { center: sc(106), base: 3, spring: sc(40), half: 3, stone: P.alabasterBrightFine, trim: P.slateQuoinFine });
  g.box(sc(67), sc(37), COURT_Z1 - 6, sc(109), sc(41), COURT_Z1 + 3, P.alabasterBright, MAT_STONE);
  archRing(gateWall, {
    center: MID_X,
    spring: sc(24),
    radius: 19,
    thickness: 4,
    depth: 3,
    stone: P.alabasterBrightFine,
    joint: P.slateQuoinFine,
    key: P.brassBright,
  });
  for (let s = 0; s < 6; s += 1) {
    g.box(sc(66) + s * 2, sc(42) + s, COURT_Z1 - 6 + s, sc(110) - s * 2, sc(42) + s, COURT_Z1 + 4 - s, P.cobaltRoof, MAT_STONE);
  }
  g.box(MID_X - 1, sc(47), COURT_Z1 - 1, MID_X + 1, sc(52), COURT_Z1 + 1, P.brassBright, MAT_METAL);
  // TRUE CLEARED SOUTH GATEHOUSE ARCH
  g.clearBox(sc(74), 3, COURT_Z1 - 7, sc(102), sc(36), COURT_Z1 + 7);
  stampStarLantern(g, sc(71), sc(28), COURT_Z1 + 4, P.brassBright, PAL.starAmber);
  stampStarLantern(g, sc(105), sc(28), COURT_Z1 + 4, P.brassBright, PAL.starAmber);

  // Monumental Bronze Equatorial Sundial in Courtyard Center
  g.box(SUNDIAL_CX - 8, 3, SUNDIAL_CZ - 8, SUNDIAL_CX + 8, 5, SUNDIAL_CZ + 8, P.alabasterBright, MAT_STONE);
  g.box(SUNDIAL_CX - 5, 6, SUNDIAL_CZ - 5, SUNDIAL_CX + 5, sc(12), SUNDIAL_CZ + 5, P.alabaster, MAT_STONE);
  g.box(SUNDIAL_CX - 6, sc(13), SUNDIAL_CZ - 6, SUNDIAL_CX + 6, sc(14), SUNDIAL_CZ + 6, P.brassAged, MAT_METAL);
  g.box(SUNDIAL_CX - 1, sc(15), SUNDIAL_CZ - 1, SUNDIAL_CX + 1, sc(22), SUNDIAL_CZ + 1, P.brassAged, MAT_METAL);
  // Named Movable Rotating Bronze Equatorial Astrolabe Ring (`scriptorium_sundial_ring`)
  g.box(SUNDIAL_CX - 8, sc(17), SUNDIAL_CZ - 1, SUNDIAL_CX + 8, sc(19), SUNDIAL_CZ + 1, P.brassBright, MAT_SUNDIAL_RING);
  g.box(SUNDIAL_CX - 1, sc(17), SUNDIAL_CZ - 8, SUNDIAL_CX + 1, sc(19), SUNDIAL_CZ + 8, P.brassBright, MAT_SUNDIAL_RING);
  g.box(SUNDIAL_CX - 6, sc(18), SUNDIAL_CZ - 6, SUNDIAL_CX + 6, sc(18) + 1, SUNDIAL_CZ + 6, P.brassBright, MAT_SUNDIAL_RING);
  g.clearBox(SUNDIAL_CX - 4, sc(18), SUNDIAL_CZ - 4, SUNDIAL_CX + 4, sc(18) + 1, SUNDIAL_CZ + 4);
  g.box(SUNDIAL_CX, sc(15), SUNDIAL_CZ, SUNDIAL_CX, sc(25), SUNDIAL_CZ, P.brassBright, MAT_SUNDIAL_RING);

  // East Courtyard Dry-Carved Ink-Washing Mirror Basin (zero baked water!)
  g.box(sc(110), 3, sc(114), sc(130), 10, sc(130), P.alabasterBright, MAT_STONE);
  g.clearBox(sc(112), 4, sc(116), sc(128), 11, sc(128));
  g.box(sc(110), 9, sc(114), sc(130), 10, sc(115), P.slateQuoin, MAT_STONE);
  g.box(sc(110), 9, sc(129), sc(130), 10, sc(130), P.slateQuoin, MAT_STONE);
}

function buildScriptoriumHallAndInterior(g, isLod1, panesRaw, clothRaw, P) {
  // 1F Alabaster Ashlar Shell
  g.box(PLAN_A, 3, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, P.alabaster, MAT_STONE);
  // Indigo-slate belt course & alabaster cornice at 2F line
  g.box(PLAN_A - 2, FLOOR2_SLAB - 1, PLAN_C - 2, PLAN_B + 2, FLOOR2_SLAB - 1, PLAN_D + 2, P.slateQuoin, MAT_STONE);
  g.box(PLAN_A - 2, FLOOR2_SLAB, PLAN_C - 2, PLAN_B + 2, FLOOR2_TOP, PLAN_D + 2, P.alabasterBright, MAT_STONE);
  g.clearBox(PLAN_A + WALL_T, 3, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Alabaster Archive Gallery Shell
  g.box(PLAN_A, FLOOR2_TOP + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, P.alabaster, MAT_STONE);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F walnut gallery deck
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_TOP - 1, PLAN_D - WALL_T, P.walnutWarm, MAT_WOOD);

  // Four-Sided ArchitecturalRelief Stepped Alabaster & Slate Pilasters
  const southWall = wallFrame(g, 'front', PLAN_D);
  const northWall = wallFrame(g, 'rear', PLAN_C);
  const westWall = wallFrame(g, 'left', PLAN_A);
  const eastWall = wallFrame(g, 'right', PLAN_B);

  for (const px of [PLAN_A + 3, sc(54), sc(122), PLAN_B - 3]) {
    steppedPier(southWall, { center: px, base: 3, spring: PLATE - 2, half: 3, stone: P.slateQuoinFine, trim: P.alabasterBrightFine });
    steppedPier(northWall, { center: px, base: 3, spring: PLATE - 2, half: 3, stone: P.slateQuoinFine, trim: P.alabasterBrightFine });
  }
  for (const pz of [PLAN_C + 4, sc(57), PLAN_D - 4]) {
    steppedPier(westWall, { center: pz, base: 3, spring: PLATE - 2, half: 3, stone: P.slateQuoinFine, trim: P.alabasterBrightFine });
    steppedPier(eastWall, { center: pz, base: 3, spring: PLATE - 2, half: 3, stone: P.slateQuoinFine, trim: P.alabasterBrightFine });
  }
  g.box(PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, P.slateQuoin, MAT_STONE);

  // 2F South Alabaster Sundial Observation Terrace
  g.box(sc(46), FLOOR2_SLAB, PLAN_D + 1, sc(130), FLOOR2_TOP - 1, PLAN_D + 13, P.alabasterBright, MAT_STONE);
  for (const px of [sc(48), sc(68), sc(108), sc(128)]) {
    g.box(px - 2, 3, PLAN_D + 10, px + 2, FLOOR2_SLAB - 1, PLAN_D + 13, P.alabasterBright, MAT_STONE);
    g.box(px - 3, 3, PLAN_D + 9, px + 3, 7, PLAN_D + 14, P.slateQuoin, MAT_STONE);
    g.box(px - 3, FLOOR2_SLAB - 5, PLAN_D + 9, px + 3, FLOOR2_SLAB - 1, PLAN_D + 14, P.brassAged, MAT_METAL);
  }
  // Carved alabaster & brass terrace balustrade
  g.box(sc(46), FLOOR2_TOP, PLAN_D + 10, sc(130), FLOOR2_TOP + 3, PLAN_D + 13, P.alabasterBright, MAT_STONE);
  g.box(sc(46), FLOOR2_TOP + 10, PLAN_D + 10, sc(130), FLOOR2_TOP + 12, PLAN_D + 13, P.slateQuoin, MAT_STONE);
  for (let bx = sc(48); bx <= sc(128); bx += 6) {
    g.box(bx, FLOOR2_TOP + 3, PLAN_D + 11, bx + 1, FLOOR2_TOP + 10, PLAN_D + 12, P.alabaster, MAT_STONE);
  }
  g.box(sc(46), FLOOR2_TOP, PLAN_D + 1, sc(48), FLOOR2_TOP + 12, PLAN_D + 13, P.alabasterBright, MAT_STONE);
  g.box(sc(128), FLOOR2_TOP, PLAN_D + 1, sc(130), FLOOR2_TOP + 12, PLAN_D + 13, P.alabasterBright, MAT_STONE);

  // TRUE CLEARED 2F SUNDIAL OBSERVATION TERRACE DOORWAY + archRing
  archRing(southWall, {
    center: MID_X,
    spring: FLOOR2_TOP + sc(18),
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: P.slateQuoinFine,
    joint: P.alabasterBrightFine,
    key: P.brassAged,
  });
  g.clearBox(sc(79), FLOOR2_TOP, PLAN_D - 5, sc(97), sc(68), PLAN_D + 6);
  g.box(sc(79) - 2, FLOOR2_TOP, PLAN_D, sc(79) - 1, sc(69), PLAN_D + 2, P.slateQuoin, MAT_STONE);
  g.box(sc(97) + 1, FLOOR2_TOP, PLAN_D, sc(97) + 2, sc(69), PLAN_D + 2, P.slateQuoin, MAT_STONE);
  g.box(sc(79) - 3, sc(69), PLAN_D - 1, sc(97) + 3, sc(71), PLAN_D + 3, P.brassAged, MAT_METAL);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK ALABASTER-AND-WALNUT STAIRCASE (NE bay)
  const stX0 = 132;
  const stZ1a = 46;
  const stZ1b = 61;
  const stZ2a = 27;
  const stZ2b = 42;
  const stSteps = 24; // 24 + 24 = 48 steps -> y = 3..50 (meets FLOOR2_TOP=51 flush!)
  g.clearBox(stX0, FLOOR2_SLAB - 1, stZ2a, PLAN_B - WALL_T, PLATE - 1, stZ1b);

  // Flight 1: ascends East (+X) along z=46..61, 24 steps x=132..179, y=3..26
  for (let s = 0; s < stSteps; s += 1) {
    const sy = 3 + s;
    const xLo = stX0 + s * 2;
    const xHi = xLo + 1;
    if (sy > 3) {
      g.box(xLo, 3, stZ1a, xHi, sy - 1, stZ1b, P.alabasterShade, MAT_STONE);
    }
    g.box(xLo, sy, stZ1a, xHi, sy, stZ1b, P.walnutWarm, MAT_WOOD);
  }
  // East Mid-Landing (x=180..195, z=27..61, top y=26)
  g.box(180, 3, stZ2a, PLAN_B - WALL_T, 25, stZ1b, P.alabasterShade, MAT_STONE);
  g.box(180, 26, stZ2a, PLAN_B - WALL_T, 26, stZ1b, P.walnutWarm, MAT_WOOD);

  // Flight 2: ascends West (-X) along z=27..42, 24 steps x=179..132, y=27..50 -> flush at x=131
  for (let s = 0; s < stSteps; s += 1) {
    const sy = 27 + s;
    const xHi = 179 - s * 2;
    const xLo = xHi - 1;
    g.box(xLo, 3, stZ2a, xHi, sy - 1, stZ2b, P.alabasterShade, MAT_STONE);
    g.box(xLo, sy, stZ2a, xHi, sy, stZ2b, P.walnutWarm, MAT_WOOD);
  }
  // Protective 2F alabaster balustrade around stairwell
  g.box(stX0 - 1, FLOOR2_TOP, stZ1b + 1, PLAN_B - WALL_T, FLOOR2_TOP + 12, stZ1b + 3, P.alabasterBright, MAT_STONE);
  g.box(stX0 - 3, FLOOR2_TOP, stZ2b + 1, stX0 - 1, FLOOR2_TOP + 12, stZ1b + 3, P.alabasterBright, MAT_STONE);

  // 1F Illuminated Scriptorium Furnishings: Slanted Walnut Scribing Desks with Warm Desk Lamps
  for (const [dx, dz] of [[sc(46), sc(58)], [sc(46), sc(76)], [sc(122), sc(62)], [sc(122), sc(78)]]) {
    g.box(dx - 6, 3, dz - 5, dx + 6, 12, dz + 5, P.walnutDark, MAT_WOOD);
    g.box(dx - 7, 13, dz - 6, dx + 7, 14, dz + 6, P.walnutWarm, MAT_WOOD);
    g.box(dx - 4, 15, dz - 3, dx + 4, 15, dz + 3, P.parchment, MAT_WOOD);
    g.box(dx + 5, 15, dz - 4, dx + 6, 19, dz - 3, P.brassBright, MAT_METAL);
    g.box(dx + 5, 19, dz - 4, dx + 6, 20, dz - 3, PAL.starAmber, MAT_LAMP);
  }
  // Tall Scroll Archive Racks along West wall (1F & 2F)
  g.box(PLAN_A + WALL_T + 1, 3, sc(48), PLAN_A + WALL_T + 7, sc(30), sc(84), P.walnutDark, MAT_WOOD);
  g.box(PLAN_A + WALL_T + 1, FLOOR2_TOP, sc(44), PLAN_A + WALL_T + 7, FLOOR2_TOP + sc(28), sc(84), P.walnutDark, MAT_WOOD);
  for (const ry of [10, 20, 30, FLOOR2_TOP + 10, FLOOR2_TOP + 20, FLOOR2_TOP + 30]) {
    g.box(PLAN_A + WALL_T + 2, ry, sc(50), PLAN_A + WALL_T + 7, ry + 2, sc(82), P.parchment, MAT_WOOD);
  }

  // 2F Star-Almanac Chart Table
  g.box(sc(55), FLOOR2_TOP, sc(53), sc(71), FLOOR2_TOP + 10, sc(63), P.walnutDark, MAT_WOOD);
  g.box(sc(54), FLOOR2_TOP + 11, sc(52), sc(72), FLOOR2_TOP + 13, sc(64), P.walnutWarm, MAT_WOOD);
  g.box(sc(57), FLOOR2_TOP + 14, sc(55), sc(69), FLOOR2_TOP + 14, sc(61), P.lapisBlue, MAT_WOOD);

  // TRUE CLEARED MAIN SCRIPTORIUM ARCHED ENTRANCE + ArchitecturalRelief archRing
  const doorR = 16;
  const doorSpring = sc(24); // 31
  archRing(southWall, {
    center: MID_X,
    spring: doorSpring,
    radius: doorR,
    thickness: 4,
    depth: 3,
    stone: P.slateQuoinFine,
    joint: P.alabasterBrightFine,
    key: P.brassBright,
  });
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(MID_X + dx, 3, PLAN_D - 5, MID_X + dx, topY, PLAN_D + 6);
  }

  // TRUE CLEARED REAR NORTH MERIDIAN CLOISTER DOOR + archRing
  archRing(northWall, {
    center: MID_X,
    spring: sc(23),
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.slateQuoinFine,
    joint: P.alabasterBrightFine,
    key: P.brassAged,
  });
  g.clearBox(sc(78), 3, PLAN_C - 5, sc(98), sc(32), PLAN_C + 5);
  g.box(sc(78) - 2, 3, PLAN_C - 2, sc(78) - 1, sc(33), PLAN_C + 1, P.slateQuoin, MAT_STONE);
  g.box(sc(98) + 1, 3, PLAN_C - 2, sc(98) + 2, sc(33), PLAN_C + 1, P.slateQuoin, MAT_STONE);
  g.box(sc(78) - 3, sc(33), PLAN_C - 3, sc(98) + 3, sc(35), PLAN_C + 1, P.brassAged, MAT_METAL);

  // Indigo-Gold Scriptorium Banners anchored to solid bronze crossbars (`clothParts`)
  for (const [bx, tint] of [[sc(38), PAL.bannerIndigo], [sc(138), PAL.bannerIndigo], [sc(66), PAL.bannerIvory], [sc(110), PAL.bannerIvory]]) {
    g.box(bx - 5, sc(66), PLAN_D + 1, bx + 5, sc(67), PLAN_D + 5, P.brassAged, MAT_METAL);
    clothRaw.push({
      gx: bx,
      gy: sc(58),
      gz: PLAN_D + 4.5,
      rot: [0, 0, 0],
      size: [+(sc(7) * VS).toFixed(4), +(sc(16) * VS).toFixed(4)],
      tint,
      pin: 'top',
      amplitude: 0.05,
    });
  }

  // Nighttime Star-Lanterns anchored into solid facade & interior walls
  for (const [lx, ly, lz, col] of [
    [sc(73), sc(28), PLAN_D + 3, PAL.starAmber],
    [sc(103), sc(28), PLAN_D + 3, PAL.starAmber],
    [sc(75), sc(62), PLAN_D + 3, PAL.meteorCyan],
    [sc(101), sc(62), PLAN_D + 3, PAL.meteorCyan],
    [sc(74), sc(28), PLAN_C - 3, PAL.starAmber],
    [sc(102), sc(28), PLAN_C - 3, PAL.starAmber],
    [sc(72), sc(26), PLAN_D - 5, PAL.starAmber],
    [sc(104), sc(26), PLAN_D - 5, PAL.starAmber],
    [sc(72), sc(62), PLAN_D - 5, PAL.starAmber],
    [sc(104), sc(62), PLAN_D - 5, PAL.starAmber],
  ]) {
    stampStarLantern(g, lx, ly, lz, P.brassBright, col);
  }

  // Four-Sided Cobalt Star-Stained & Warm Lancet Windows (`glassPanes`)
  stampLancetWindow(g, 'front', PLAN_D, sc(38), sc(12), sc(30), 6, true, panesRaw, P);
  stampLancetWindow(g, 'front', PLAN_D, sc(138), sc(12), sc(30), 6, true, panesRaw, P);
  stampLancetWindow(g, 'front', PLAN_D, sc(54), sc(46), sc(66), 6, false, panesRaw, P);
  stampLancetWindow(g, 'front', PLAN_D, sc(122), sc(46), sc(66), 6, false, panesRaw, P);

  stampLancetWindow(g, 'rear', PLAN_C, sc(58), sc(12), sc(30), 6, true, panesRaw, P);
  stampLancetWindow(g, 'rear', PLAN_C, sc(120), sc(12), sc(30), 6, true, panesRaw, P);
  stampLancetWindow(g, 'rear', PLAN_C, sc(58), sc(46), sc(66), 6, true, panesRaw, P);
  stampLancetWindow(g, 'rear', PLAN_C, MID_X, sc(46), sc(66), 8, false, panesRaw, P);
  stampLancetWindow(g, 'rear', PLAN_C, sc(120), sc(46), sc(66), 6, true, panesRaw, P);

  stampLancetWindow(g, 'left', PLAN_A, sc(42), sc(12), sc(30), 6, false, panesRaw, P);
  stampLancetWindow(g, 'left', PLAN_A, sc(74), sc(12), sc(30), 6, true, panesRaw, P);
  stampLancetWindow(g, 'left', PLAN_A, sc(42), sc(46), sc(66), 6, true, panesRaw, P);
  stampLancetWindow(g, 'left', PLAN_A, sc(74), sc(46), sc(66), 6, false, panesRaw, P);

  stampLancetWindow(g, 'right', PLAN_B, sc(42), sc(12), sc(30), 6, false, panesRaw, P);
  stampLancetWindow(g, 'right', PLAN_B, sc(74), sc(12), sc(30), 6, true, panesRaw, P);
  stampLancetWindow(g, 'right', PLAN_B, sc(42), sc(46), sc(66), 6, true, panesRaw, P);
  stampLancetWindow(g, 'right', PLAN_B, sc(74), sc(46), sc(66), 6, false, panesRaw, P);

  if (!isLod1) {
    g.box(sc(46), 3, sc(120), sc(52), 10, sc(126), P.alabasterBrightFine, MAT_STONE);
    g.box(sc(48), 11, sc(122), sc(50), 14, sc(124), P.brassBright, MAT_METAL);
  }
}

function buildRoofCupolaAndHearth(g, panesRaw, P) {
  const roofBaseY = PLATE;
  const ridgeZ = (PLAN_C + PLAN_D) >> 1; // 73
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 50
  const roofH = sc(36); // 46

  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((halfDepth + 6) * (1 - h / roofH)));
    const z0 = ridgeZ - spanZ;
    const z1 = ridgeZ + spanZ;
    const ry = roofBaseY + h;
    g.box(PLAN_A - 5, ry, z0, PLAN_B + 5, ry, z0 + 4, P.cobaltRoof, MAT_STONE);
    g.box(PLAN_A - 5, ry, z1 - 4, PLAN_B + 5, ry, z1, P.cobaltRoof, MAT_STONE);
    if (spanZ > 5) {
      g.box(PLAN_A - 1, ry, z0 + 4, PLAN_A + 2, ry, z1 - 4, P.alabasterBright, MAT_STONE);
      g.box(PLAN_B - 2, ry, z0 + 4, PLAN_B + 1, ry, z1 - 4, P.alabasterBright, MAT_STONE);
      g.box(PLAN_A - 5, ry, z0, PLAN_A - 2, ry, z0 + 3, P.brassAged, MAT_METAL);
      g.box(PLAN_A - 5, ry, z1 - 3, PLAN_A - 2, ry, z1, P.brassAged, MAT_METAL);
      g.box(PLAN_B + 2, ry, z0, PLAN_B + 5, ry, z0 + 3, P.brassAged, MAT_METAL);
      g.box(PLAN_B + 2, ry, z1 - 3, PLAN_B + 5, ry, z1, P.brassAged, MAT_METAL);
    }
  }
  // Exposed eave rafters beneath North & South cobalt overhangs
  for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 12) {
    g.box(rx, PLATE - 2, PLAN_C - 5, rx + 2, PLATE, PLAN_C, P.walnutDark, MAT_WOOD);
    g.box(rx, PLATE - 2, PLAN_D, rx + 2, PLATE, PLAN_D + 5, P.walnutDark, MAT_WOOD);
  }
  g.box(PLAN_A - 5, roofBaseY + roofH, ridgeZ - 2, PLAN_B + 5, roofBaseY + roofH + 3, ridgeZ + 2, P.brassAged, MAT_METAL);

  // Central Star-Lantern Cupola Pavilion
  const cX0 = sc(76); // 97
  const cX1 = sc(100); // 128
  const cZ0 = sc(45); // 58
  const cZ1 = sc(69); // 88
  g.box(cX0, sc(104), cZ0, cX1, sc(111), cZ1, P.alabasterBright, MAT_STONE);
  g.clearBox(cX0 + 4, sc(104), cZ0 + 4, cX1 - 4, sc(124), cZ1 - 4);
  for (const [px, pz] of [[cX0, cZ0], [cX1 - 3, cZ0], [cX0, cZ1 - 3], [cX1 - 3, cZ1 - 3]]) {
    g.box(px, sc(111), pz, px + 3, sc(125), pz + 3, P.alabasterBrightFine, MAT_STONE);
  }
  g.box(cX0 + 4, sc(113), cZ0 + 4, cX1 - 4, sc(122), cZ1 - 4, PAL.meteorCyan, MAT_LAMP);
  for (let h = 0; h <= 11; h += 1) {
    const ins = Math.floor(h * 1.4);
    const rx0 = cX0 - 3 + ins;
    const rx1 = cX1 + 3 - ins;
    const rz0 = cZ0 - 3 + ins;
    const rz1 = cZ1 + 3 - ins;
    if (rx0 > rx1 || rz0 > rz1) break;
    g.box(rx0, sc(125) + h, rz0, rx1, sc(125) + h, rz1, P.cobaltRoof, MAT_STONE);
  }
  g.box(MID_X - 1, sc(134), ridgeZ - 1, MID_X + 1, sc(141), ridgeZ + 1, P.brassBright, MAT_METAL);

  panesRaw.push(
    { gx: MID_X, gy: sc(117.5), gz: cZ1 + 0.3, rot: [0, 0, 0], size: [+(sc(18) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)], tint: 0x7bc8ff },
    { gx: MID_X, gy: sc(117.5), gz: cZ0 - 0.3, rot: [0, 0, 0], size: [+(sc(18) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)], tint: 0x7bc8ff },
  );

  // NW Ink-Drying Hearth & True Unobstructed Hollow Alabaster Chimney Flue with Corbelled Cap
  g.box(sc(30), 3, sc(20), sc(40), CHIMNEY_TOP_Y, sc(30), P.alabaster, MAT_STONE);
  g.box(sc(30) - 1, CHIMNEY_TOP_Y - 5, sc(20) - 1, sc(40) + 1, CHIMNEY_TOP_Y - 3, sc(30) + 1, P.slateQuoinFine, MAT_STONE);
  g.box(sc(30) - 2, CHIMNEY_TOP_Y - 2, sc(20) - 2, sc(40) + 2, CHIMNEY_TOP_Y, sc(30) + 2, P.indigoSlate, MAT_STONE);
  g.clearBox(sc(32), 4, sc(27), sc(38), sc(14), sc(32));
  g.box(sc(33), 4, sc(25), sc(37), 7, sc(28), PAL.hearthEmber, MAT_LAMP);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 5, FLUE_Z1);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = createPainters();
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationCloisterAndSundial(g, P);
  buildScriptoriumHallAndInterior(g, isLod1, panesRaw, clothRaw, P);
  buildRoofCupolaAndHearth(g, panesRaw, P);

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
    fluidContainers,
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
  handle.fluidContainers = fluidContainers;
  handle.paletteAccentHex = shadeColorHex(PAL.lapisBlue, 1.0);

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,11.375,11.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.65,"hz":4.65,"floorY":0,"ceiling":9.6687}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
