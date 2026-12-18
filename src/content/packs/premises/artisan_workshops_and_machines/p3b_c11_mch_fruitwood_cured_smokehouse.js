/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3b_c11_mch_fruitwood_cured_smokehouse.js
 * Session 5 Unified Variant B Upgrade (Wave U1F02 Seat 4) - In-Place 6.25cm Refinement:
 * `c11_mch_fruitwood_cured_smokehouse` (腊肉果木熏房 / Fruitwood-Fired Brick & Timber Smokehouse)
 *
 * Unified Variant B (0.0625m / 1/16m) Mastercraft Upgrades:
 *  1. 0.0625m (6.25cm) grid resolution (`S = 1.28x` from 0.08m) preserving exact metric
 *     footprint, red-brick & jettied smoked-oak half-timber silhouette, unobstructed
 *     vertical brick smoke flue, cantilevered east applewood woodshed, west herb
 *     drying rack, continuous 1:2 switchback loft staircase, and double-tier curing racks.
 *  2. ArchitecturalRelief (`wallFrame`, `archRing`, `steppedPier`) sculpted across 1F
 *     stepped corner & bay pilasters, front vaulted brick doorway arch, rear arched
 *     kiln firebox furnace mouth, projecting stringcourses, eaves rafters, corrugated
 *     terracotta tile ribs, deep-recessed louvered vents, and corbeled chimney crown.
 *  3. Full `paint()` surface craft replacing flat fills across all masonry, brickwork,
 *     smoked oak timber, plaster, terracotta roof tiles, endgrain cordwood, and iron,
 *     with damp wall-base weathering and progressive soot-darkening near the firebox/flue.
 *  4. 100% preservation of all 8 named exports (`entryId`, `facadePlan`, `spec`,
 *     `interiorMeta`, `kineticParts`, `furnishingMeta`, `atomicSpec`, `build`),
 *     kinetic node (`smokehouse_ham_guild_sign`), 5 sockets, 12 glassPanes, and 5 clothParts.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_mch_fruitwood_cured_smokehouse';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B micro-masonry craft
const W = 200;
const H = 206;
const D = 170;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

const PLAN_A = 26;
const PLAN_B = 154;
const PLAN_C = 31;
const PLAN_D = 138;
const MID_X = 90;
const MID_Z = 84;
const WALL_T = 4;

const FLOOR1_TOP = 3;
const FLOOR2_SLAB = 49;
const FLOOR2_TOP = 51;
const PLATE = 97;

const FLUE_X0 = 86;
const FLUE_X1 = 94;
const FLUE_Z0 = 35;
const FLUE_Z1 = 42;
const CHIMNEY_TOP_Y = 189;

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
const MAT_GUILD_SIGN = 'smokehouse_ham_guild_sign';

const PAL = Object.freeze({
  basaltDeep: 0x2e3138,
  basaltStone: 0x454852,
  graniteDark: 0x5c5851,
  graniteMid: 0x847e74,
  graniteLight: 0xa6a095,
  redBrickA: 0x9c422c,
  redBrickB: 0x883724,
  kilnBrickDark: 0x6e2b1c,
  kilnBrickSoot: 0x4a221b,
  brickMortar: 0xb69c84,
  warmPlaster: 0xc9b79c,
  limePlaster: 0xdcd1bc,
  smokedPlaster: 0xb09d82,
  flagPaving: 0x767168,
  darkPaving: 0x4a4c54,
  dampRubble: 0x3f463d,
  slateBlue: 0x3b4859,
  slateCharcoal: 0x2d333d,
  terracottaA: 0x9e4b31,
  terracottaB: 0x873d26,
  terracottaSoot: 0x693020,
  oakDark: 0x472d1b,
  oakBeam: 0x6b4429,
  oakHoney: 0x9c6a3e,
  walnutRich: 0x543420,
  appleBark: 0x5c3e2a,
  appleEndgrain: 0xb57245,
  logEndgrain: 0xc79055,
  castIron: 0x282c34,
  wroughtIron: 0x3f4552,
  brassBright: 0xd49f38,
  hamAmber: 0x8c351e,
  hamGlaze: 0xb54e28,
  sausageRed: 0x7a271b,
  shutterGreen: 0x3b5944,
  emberGlow: 0xff7b24,
  lanternGlow: 0xffe49e,
  windowWarm: 0xffd788,
});

function createSurfacePalette() {
  return {
    basaltDeep: paint('ashlar', PAL.basaltDeep),
    basaltStone: paint('ashlar', PAL.basaltStone),
    graniteDark: paint('ashlar', PAL.graniteDark),
    graniteMid: paint('ashlar', PAL.graniteMid),
    graniteLight: paint('ashlar', PAL.graniteLight),
    dampRubble: paint('ashlar', PAL.dampRubble),
    redBrickA: paint('ashlar', PAL.redBrickA),
    redBrickB: paint('ashlar', PAL.redBrickB),
    kilnBrickDark: paint('ashlar', PAL.kilnBrickDark),
    kilnBrickSoot: paint('ashlar', PAL.kilnBrickSoot),
    brickMortar: paint('plaster', PAL.brickMortar),
    warmPlaster: paint('plaster', PAL.warmPlaster),
    limePlaster: paint('plaster', PAL.limePlaster),
    smokedPlaster: paint('plaster', PAL.smokedPlaster),
    flagPaving: paint('ashlar', PAL.flagPaving),
    darkPaving: paint('ashlar', PAL.darkPaving),
    slateBlue: paint('tile', PAL.slateBlue),
    slateCharcoal: paint('tile', PAL.slateCharcoal),
    terracottaA: paint('tile', PAL.terracottaA),
    terracottaB: paint('tile', PAL.terracottaB),
    terracottaSoot: paint('tile', PAL.terracottaSoot),
    oakDark: paint('timber', PAL.oakDark),
    oakBeam: paint('timber', PAL.oakBeam),
    oakHoney: paint('timber', PAL.oakHoney),
    walnutRich: paint('timber', PAL.walnutRich),
    appleBark: paint('timber', PAL.appleBark),
    appleEndgrain: paint('endgrain', PAL.appleEndgrain),
    logEndgrain: paint('endgrain', PAL.logEndgrain),
    castIron: paint('metal', PAL.castIron),
    wroughtIron: paint('metal', PAL.wroughtIron),
    brassBright: paint('metal', PAL.brassBright),
    hamAmber: paint('glaze', PAL.hamAmber),
    hamGlaze: paint('glaze', PAL.hamGlaze),
    sausageRed: paint('glaze', PAL.sausageRed),
    shutterGreen: paint('timber', PAL.shutterGreen),
    emberGlow: paint('glaze', PAL.emberGlow),
    lanternGlow: paint('glaze', PAL.lanternGlow),
    windowWarm: paint('glaze', PAL.windowWarm),
  };
}

function makeBrickCourse(sp, sootBias = 0) {
  return (x, y, z) => {
    // Progressive soot darkening near upper chimney or firebox zones
    const nearFlue = Math.abs(x - MID_X) <= 14 && z <= PLAN_C + 14;
    const heightSoot = y > 135 ? 0.25 : y > 96 ? 0.1 : 0;
    const totalSoot = sootBias + (nearFlue ? 0.14 : 0) + heightSoot;
    const band = (Math.floor(y / 5) + ((x + z) >> 3)) % 4;
    if (totalSoot > 0.26 && band === 3) return sp.kilnBrickSoot(x, y, z);
    if (band === 0) return sp.redBrickA(x, y, z);
    if (band === 1) return sp.redBrickB(x, y, z);
    if (band === 2) return sp.kilnBrickDark(x, y, z);
    return totalSoot > 0.12 ? sp.kilnBrickSoot(x, y, z) : sp.redBrickB(x, y, z);
  };
}

function makeRubbleCourse(sp) {
  return (x, y, z) => {
    // Damp darkened base course near grade (y <= 6)
    if (y <= 6 && ((x + z) % 3 === 0)) return sp.dampRubble(x, y, z);
    const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 4;
    if (h === 0) return sp.basaltStone(x, y, z);
    if (h === 1) return sp.graniteDark(x, y, z);
    if (h === 2) return sp.graniteMid(x, y, z);
    return sp.dampRubble(x, y, z);
  };
}

function makeTileRoof(sp) {
  return (x, y, z) => {
    // Subtle smoke-aged tile darkening near the brick flue stack
    const distFlue = Math.hypot(x - MID_X, z - 39);
    if (distFlue < 22 && ((x + y) % 3 === 0)) return sp.terracottaSoot(x, y, z);
    return ((y >> 1) & 1) === 0 ? sp.terracottaA(x, y, z) : sp.terracottaB(x, y, z);
  };
}

function makePlasterCourse(sp) {
  return (x, y, z) => {
    const distFlue = Math.hypot(x - MID_X, z - 39);
    if (distFlue < 26 && y > 78) return sp.smokedPlaster(x, y, z);
    return ((x >> 3) + (y >> 3) + (z >> 3)) % 5 === 0 ? sp.limePlaster(x, y, z) : sp.warmPlaster(x, y, z);
  };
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

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: 0,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '腊肉果木熏房',
  nameEn: 'Fruitwood-Fired Brick & Timber Smokehouse',
  polityId: 'kingdom_morningstar',
  familyId: 'milling_brewing_processing',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  voxelSizeMeters: VS,
  minY: 0,
  doorW: +(32 * VS).toFixed(4),
  doorH: +(41 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_smokehouse_door',
      side: 'front',
      x: toX(64),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(41 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_woodshed_door',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(115),
      clearWidthM: +(27 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'nw_switchback_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(37.5), y: FLOOR1_M, z: toZ(97) }),
      exitLocal: Object.freeze({ x: toX(56.5), y: FLOOR2_M, z: toZ(97) }),
    }),
  ]),
  firebox: Object.freeze({
    id: 'rear_fruitwood_firebox',
    fuel: 'applewood_and_cherrywood',
    hearthCenter: Object.freeze({ x: toX(MID_X), y: toY(12), z: toZ(21) }),
    stokingDoor: Object.freeze({ x: toX(MID_X), y: toY(14), z: toZ(11) }),
    ductTunnelBounds: Object.freeze({
      min: Object.freeze({ x: toX(FLUE_X0), y: toY(9), z: toZ(21) }),
      max: Object.freeze({ x: toX(FLUE_X1), y: toY(22), z: toZ(FLUE_Z1) }),
    }),
  }),
  smokeFlue: Object.freeze({
    id: 'main_vertical_brick_flue',
    unobstructed: true,
    crossSectionMeters: Object.freeze([
      +((FLUE_X1 - FLUE_X0 + 1) * VS).toFixed(4),
      +((FLUE_Z1 - FLUE_Z0 + 1) * VS).toFixed(4),
    ]),
    inlet: Object.freeze({ x: toX(MID_X), y: toY(10), z: toZ(39) }),
    outlet: Object.freeze({ x: toX(MID_X), y: toY(CHIMNEY_TOP_Y), z: toZ(39) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(FLUE_X0), y: toY(8), z: toZ(FLUE_Z0) }),
      max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
    }),
  }),
  exhaustVents: Object.freeze([
    Object.freeze({
      id: 'chimney_crown_exhaust',
      kind: 'chimney_top',
      x: toX(MID_X),
      y: toY(CHIMNEY_TOP_Y),
      z: toZ(39),
    }),
    Object.freeze({
      id: 'ridge_louvered_cupola_vent',
      kind: 'louvered_cupola',
      x: toX(MID_X),
      y: toY(159),
      z: toZ(MID_Z),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'salting_prep_room',
      name: '腌制与备料间',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(35) }),
        max: Object.freeze({ x: toX(81), y: FLOOR2_M, z: toZ(134) }),
      }),
    }),
    Object.freeze({
      id: 'curing_main_chamber',
      name: '一层果木熏制主室',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(86), y: FLOOR1_M, z: toZ(47) }),
        max: Object.freeze({ x: toX(150), y: FLOOR2_M, z: toZ(134) }),
      }),
    }),
    Object.freeze({
      id: 'upper_curing_loft',
      name: '二层风干储藏阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: FLOOR2_M, z: toZ(35) }),
        max: Object.freeze({ x: toX(150), y: toY(PLATE), z: toZ(134) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'salting_butcher_table', role: 'workbench', x: toX(72), y: FLOOR1_M, z: toZ(110) }),
    Object.freeze({ id: 'brine_curing_vat', role: 'storage', x: toX(37), y: FLOOR1_M, z: toZ(116) }),
    Object.freeze({ id: 'lower_meat_curing_rack', role: 'smokehouse_rack', x: toX(120), y: FLOOR1_M, z: toZ(84) }),
    Object.freeze({ id: 'upper_meat_curing_rack', role: 'smokehouse_rack', x: toX(110), y: FLOOR2_M, z: toZ(84) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(123), toY(45), toZ(PLAN_D + 12)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_GUILD_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    amplitude: 0.085,
    speed: 1.15,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_smokehouse_front_door',
      [toX(64), FLOOR1_M, toZ(PLAN_D + 15)],
      [toX(64), FLOOR1_M, toZ(PLAN_D)],
      [toX(64), FLOOR1_M, toZ(PLAN_D - 13)],
    ),
    makeSocket(
      'sock_smokehouse_east_door',
      [toX(PLAN_B + 13), FLOOR1_M, toZ(115)],
      [toX(PLAN_B), FLOOR1_M, toZ(115)],
      [toX(PLAN_B - 13), FLOOR1_M, toZ(115)],
    ),
    makeSocket(
      'sock_smokehouse_guild_sign',
      [toX(123), FLOOR1_M, toZ(PLAN_D + 18)],
      [toX(123), toY(36), toZ(PLAN_D + 12)],
      [toX(123), FLOOR1_M, toZ(PLAN_D + 20)],
      MAT_GUILD_SIGN,
    ),
    makeSocket(
      'sock_smokehouse_curing_station',
      [toX(61), FLOOR1_M, toZ(110)],
      [toX(72), toY(15), toZ(110)],
      [toX(61), FLOOR1_M, toZ(115)],
    ),
    makeSocket(
      'sock_smokehouse_firebox_light',
      [toX(MID_X), FLOOR1_M, toZ(4)],
      [toX(MID_X), toY(14), toZ(11)],
      [toX(MID_X), FLOOR1_M, toZ(3)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_smokehouse_door',
      kind: 'door',
      socket: 'sock_smokehouse_front_door',
      at: Object.freeze([toX(64), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'east_woodshed_door',
      kind: 'door',
      socket: 'sock_smokehouse_east_door',
      at: Object.freeze([toX(PLAN_B), FLOOR1_M, toZ(115)]),
    }),
    Object.freeze({
      id: 'guild_sign_sway_control',
      kind: 'control',
      node: MAT_GUILD_SIGN,
      socket: 'sock_smokehouse_guild_sign',
      at: Object.freeze([SIGN_PIVOT[0], toY(36), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'fruitwood_curing_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_smokehouse_curing_station',
      at: Object.freeze([toX(72), toY(15), toZ(110)]),
    }),
    Object.freeze({
      id: 'fruitwood_firebox_light',
      kind: 'light',
      socket: 'sock_smokehouse_firebox_light',
      at: Object.freeze([toX(MID_X), toY(14), toZ(11)]),
    }),
  ]),
});

/**
 * 1. Grounded flush basalt & flagstone plinth (`y = 0..2`, `bufMinY === 0`),
 *    rear firebox pad, east woodshed paving, and front threshold apron.
 */
function buildFoundation(g, sp) {
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 1, PLAN_D + 5, sp.basaltDeep, MAT_STONE);
  g.box(PLAN_A - 4, 2, PLAN_C - 4, PLAN_B + 4, 2, PLAN_D + 4, sp.graniteMid, MAT_STONE);
  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 2, PLAN_D, sp.flagPaving, MAT_STONE);

  // Rear firebox masonry pad
  g.box(69, 0, 8, 110, 1, PLAN_C, sp.basaltDeep, MAT_STONE);
  g.box(70, 2, 9, 109, 2, PLAN_C, sp.graniteMid, MAT_STONE);

  // East woodshed stone paving
  g.box(PLAN_B, 0, 41, 189, 1, 130, sp.basaltDeep, MAT_STONE);
  g.box(PLAN_B, 2, 42, 188, 2, 129, sp.darkPaving, MAT_STONE);

  // West herb-drying apron
  g.box(15, 0, 61, PLAN_A, 1, 108, sp.basaltDeep, MAT_STONE);
  g.box(16, 2, 62, PLAN_A, 2, 107, sp.graniteMid, MAT_STONE);

  // Front stepped threshold apron & flanking stone cheek blocks
  g.box(44, 0, PLAN_D + 1, 84, 1, PLAN_D + 10, sp.graniteMid, MAT_STONE);
  g.box(46, 2, PLAN_D + 1, 82, 2, PLAN_D + 9, sp.graniteLight, MAT_STONE);
  g.box(41, 0, PLAN_D + 1, 44, 5, PLAN_D + 8, sp.graniteDark, MAT_STONE);
  g.box(84, 0, PLAN_D + 1, 87, 5, PLAN_D + 8, sp.graniteDark, MAT_STONE);
}

/**
 * Helper: stamp a deep-recessed window or deeply recessed louvered smokehouse vent
 * with molded stone sill, corbeled oak lintel, hinged shutters, warm nighttime glow
 * backing, and glassPane descriptor.
 */
function stampWindow(g, sp, face, u, v0, v1, halfW, isLouvered, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const wZ = isFront ? PLAN_D : PLAN_C;
    const out = isFront ? 1 : -1;
    const zIn = isFront ? wZ - WALL_T : wZ + WALL_T;
    const zMin = Math.min(zIn, wZ + out * 3);
    const zMax = Math.max(zIn, wZ + out * 3);
    const zGlass = wZ + out * 0.5;
    const zBack = isFront ? wZ - 2 : wZ + 2;

    // Deeply recess the opening first for authentic 6.25cm shadow reveal
    g.clearBox(u - halfW, v0, Math.min(zIn, wZ + out), u + halfW, v1, Math.max(zIn, wZ + out));

    // Stepped granite sill with under-drip & projecting oak lintel
    g.box(u - halfW - 3, v0 - 2, zMin, u + halfW + 3, v0, zMax, sp.graniteLight, MAT_STONE);
    g.box(u - halfW - 2, v0 - 3, Math.min(wZ + out, wZ + out * 2), u + halfW + 2, v0 - 3, Math.max(wZ + out, wZ + out * 2), sp.graniteDark, MAT_STONE);
    g.box(u - halfW - 3, v1, zMin, u + halfW + 3, v1 + 2, zMax, sp.oakDark, MAT_WOOD);
    g.box(u - halfW - 2, v0, Math.min(wZ, wZ + out * 2), u - halfW, v1, Math.max(wZ, wZ + out * 2), sp.oakDark, MAT_WOOD);
    g.box(u + halfW, v0, Math.min(wZ, wZ + out * 2), u + halfW + 2, v1, Math.max(wZ, wZ + out * 2), sp.oakDark, MAT_WOOD);

    // Hinged timber shutters with wrought-iron strap bars
    g.box(u - halfW - 6, v0 + 1, Math.min(wZ + out, wZ + out * 2), u - halfW - 3, v1 - 1, Math.max(wZ + out, wZ + out * 2), sp.shutterGreen, MAT_WOOD);
    g.box(u + halfW + 3, v0 + 1, Math.min(wZ + out, wZ + out * 2), u + halfW + 6, v1 - 1, Math.max(wZ + out, wZ + out * 2), sp.shutterGreen, MAT_WOOD);

    if (isLouvered) {
      // Deep-recessed overlapping smoked-walnut ventilation louver slats
      for (let vy = v0 + 2; vy <= v1 - 2; vy += 3) {
        g.box(u - halfW + 1, vy, Math.min(wZ - out, wZ + out), u + halfW - 1, vy + 1, Math.max(wZ - out, wZ + out), sp.walnutRich, MAT_WOOD);
        g.box(u - halfW + 1, vy + 1, wZ, u + halfW - 1, vy + 1, wZ + out, sp.oakDark, MAT_WOOD);
      }
    } else {
      g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, sp.windowWarm, MAT_LAMP);
      g.box(u, v0, Math.min(wZ, wZ + out), u, v1, Math.max(wZ, wZ + out), sp.oakDark, MAT_WOOD);
      g.box(u - halfW, vm, Math.min(wZ, wZ + out), u + halfW, vm, Math.max(wZ, wZ + out), sp.oakDark, MAT_WOOD);
      panesRaw.push({
        gx: u,
        gy: (v0 + v1) * 0.5,
        gz: zGlass,
        rot: [0, 0, 0],
        size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
        tint: 0xffebc2,
      });
    }
  } else {
    const isRight = face === 'right';
    const wX = isRight ? PLAN_B : PLAN_A;
    const out = isRight ? 1 : -1;
    const xIn = isRight ? wX - WALL_T : wX + WALL_T;
    const xMin = Math.min(xIn, wX + out * 3);
    const xMax = Math.max(xIn, wX + out * 3);
    const xGlass = wX + out * 0.5;
    const xBack = isRight ? wX - 2 : wX + 2;

    g.clearBox(Math.min(xIn, wX + out), v0, u - halfW, Math.max(xIn, wX + out), v1, u + halfW);

    g.box(xMin, v0 - 2, u - halfW - 3, xMax, v0, u + halfW + 3, sp.graniteLight, MAT_STONE);
    g.box(Math.min(wX + out, wX + out * 2), v0 - 3, u - halfW - 2, Math.max(wX + out, wX + out * 2), v0 - 3, u + halfW + 2, sp.graniteDark, MAT_STONE);
    g.box(xMin, v1, u - halfW - 3, xMax, v1 + 2, u + halfW + 3, sp.oakDark, MAT_WOOD);
    g.box(Math.min(wX, wX + out * 2), v0, u - halfW - 2, Math.max(wX, wX + out * 2), v1, u - halfW, sp.oakDark, MAT_WOOD);
    g.box(Math.min(wX, wX + out * 2), v0, u + halfW, Math.max(wX, wX + out * 2), v1, u + halfW + 2, sp.oakDark, MAT_WOOD);
    g.box(Math.min(wX + out, wX + out * 2), v0 + 1, u - halfW - 6, Math.max(wX + out, wX + out * 2), v1 - 1, u - halfW - 3, sp.shutterGreen, MAT_WOOD);
    g.box(Math.min(wX + out, wX + out * 2), v0 + 1, u + halfW + 3, Math.max(wX + out, wX + out * 2), v1 - 1, u + halfW + 6, sp.shutterGreen, MAT_WOOD);

    if (isLouvered) {
      for (let vy = v0 + 2; vy <= v1 - 2; vy += 3) {
        g.box(Math.min(wX - out, wX + out), vy, u - halfW + 1, Math.max(wX - out, wX + out), vy + 1, u + halfW - 1, sp.walnutRich, MAT_WOOD);
        g.box(wX, vy + 1, u - halfW + 1, wX + out, vy + 1, u + halfW - 1, sp.oakDark, MAT_WOOD);
      }
    } else {
      g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, sp.windowWarm, MAT_LAMP);
      g.box(Math.min(wX, wX + out), v0, u, Math.max(wX, wX + out), v1, u, sp.oakDark, MAT_WOOD);
      g.box(Math.min(wX, wX + out), vm, u - halfW, Math.max(wX, wX + out), vm, u + halfW, sp.oakDark, MAT_WOOD);
      panesRaw.push({
        gx: xGlass,
        gy: (v0 + v1) * 0.5,
        gz: u,
        rot: [0, Math.PI * 0.5, 0],
        size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
        tint: 0xffebc2,
      });
    }
  }
}

/**
 * 2. Two-story brick & jettied half-timbered shell, continuous walkable 1:2 switchback
 *    staircase, true cleared front & east doorways, interior curing racks & four-sided
 *    ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`).
 */
function buildMainShellAndInterior(g, sp, isLod1, panesRaw, clothRaw) {
  const rubbleCourse = makeRubbleCourse(sp);
  const brickCourse = makeBrickCourse(sp, 0);
  const tileRoof = makeTileRoof(sp);
  const plasterCourse = makePlasterCourse(sp);

  const frontWall = wallFrame(g, 'front', PLAN_D);
  const rearWall = wallFrame(g, 'rear', PLAN_C);
  const leftWall = wallFrame(g, 'left', PLAN_A);
  const rightWall = wallFrame(g, 'right', PLAN_B);

  // 1F Masonry Shell: damp rubble-stone dado (y=3..14) + red-brick masonry (y=15..48)
  fillPatternBox(g, PLAN_A, 3, PLAN_C, PLAN_B, 14, PLAN_D, rubbleCourse, MAT_STONE);
  fillPatternBox(g, PLAN_A, 15, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, brickCourse, MAT_STONE);

  // Exterior granite stringcourse & oak bressummer belt beam at 2F jetty (y = 47..51)
  g.box(PLAN_A - 3, 47, PLAN_C - 3, PLAN_B + 3, 48, PLAN_D + 3, sp.graniteLight, MAT_STONE);
  g.box(PLAN_A - 3, 49, PLAN_C - 3, PLAN_B + 3, 51, PLAN_D + 3, sp.oakDark, MAT_WOOD);

  // Carve 1F interior cleanly all the way up to FLOOR2_SLAB - 1 (y = 3..48)
  g.clearBox(PLAN_A + WALL_T, 3, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Jettied (+1v) textured plaster shell (y = 52..PLATE) & carve 2F interior from FLOOR2_TOP (y=51)
  fillPatternBox(g, PLAN_A - 1, 52, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_D + 1, plasterCourse, MAT_STONE);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F oak loft deck (y = 49..50, standing surface FLOOR2_TOP = 51 -> 3.1875m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, sp.oakBeam, MAT_WOOD);
  for (let gx = 87; gx <= PLAN_B - WALL_T - 2; gx += 5) {
    g.box(gx, FLOOR2_SLAB + 1, PLAN_C + WALL_T + 2, gx, FLOOR2_SLAB + 1, PLAN_D - WALL_T - 2, sp.oakDark, MAT_WOOD);
  }

  // Interior brick partition wall between 1F Prep Room & Curing Chamber with wide clear archway
  fillPatternBox(g, 82, 3, PLAN_C + WALL_T, 85, FLOOR2_SLAB - 1, PLAN_D - WALL_T, brickCourse, MAT_STONE);
  g.clearBox(81, 3, 79, 86, 42, 123);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK STAIRCASE (NW corner, x=30..64, z=35..97)
  g.clearBox(30, FLOOR2_SLAB - 1, 35, 64, PLATE - 1, 97);

  // Flight 1: ascends North along West wall (x=30..45, width 1.00m, z=97..50, 24 steps: y=3..26)
  for (let s = 0; s < 24; s += 1) {
    const sy = 3 + s;
    const zHi = 97 - s * 2;
    const zLo = zHi - 1;
    if (sy > 3) {
      g.box(30, 3, zLo, 45, sy - 1, zHi, sp.graniteDark, MAT_STONE);
    }
    g.box(30, sy, zLo, 45, sy, zHi, sp.oakHoney, MAT_WOOD);
  }
  // North Mid-Landing (x=30..64, z=35..49, depth 0.94m, top at y=26)
  g.box(30, 3, 35, 64, 25, 49, sp.graniteDark, MAT_STONE);
  g.box(30, 26, 35, 64, 26, 49, sp.oakHoney, MAT_WOOD);

  // Flight 2: ascends South alongside Flight 1 (x=49..64, width 1.00m, z=50..97, 24 steps: y=27..50 -> flush with 2F at z=98)
  for (let s = 0; s < 24; s += 1) {
    const sy = 27 + s;
    const zLo = 50 + s * 2;
    const zHi = zLo + 1;
    g.box(49, 3, zLo, 64, sy - 1, zHi, sp.graniteDark, MAT_STONE);
    g.box(49, sy, zLo, 64, sy, zHi, sp.oakHoney, MAT_WOOD);
  }
  // Protective 2F oak balustrade around stairwell (leaving Flight 2 exit x=49..64, z=98 wide open)
  g.box(65, FLOOR2_TOP, 35, 66, FLOOR2_TOP + 13, 98, sp.oakDark, MAT_WOOD);
  g.box(30, FLOOR2_TOP, 98, 48, FLOOR2_TOP + 13, 99, sp.oakDark, MAT_WOOD);

  // 1F Salting Prep Room Furnishings (clear of front door & stair foot)
  g.box(69, 3, 105, 78, 13, 121, sp.oakBeam, MAT_WOOD);
  g.box(68, 14, 104, 79, 15, 122, sp.oakHoney, MAT_WOOD);
  g.box(31, 3, 113, 43, 14, 128, sp.graniteMid, MAT_STONE);
  g.clearBox(33, 6, 115, 41, 14, 126);

  // 1F & 2F Fruitwood Curing Racks hung with amber-smoked hams & sausages
  for (const rz of [69, 90]) {
    g.box(95, 3, rz, 96, 42, rz + 1, sp.oakDark, MAT_WOOD);
    g.box(143, 3, rz, 144, 42, rz + 1, sp.oakDark, MAT_WOOD);
    g.box(95, 41, rz, 144, 42, rz + 1, sp.castIron, MAT_METAL);

    g.box(79, FLOOR2_TOP, rz, 80, 92, rz + 1, sp.oakDark, MAT_WOOD);
    g.box(141, FLOOR2_TOP, rz, 142, 92, rz + 1, sp.oakDark, MAT_WOOD);
    g.box(79, 79, rz, 142, 80, rz + 1, sp.castIron, MAT_METAL);
    g.box(79, 91, rz, 142, 92, rz + 1, sp.castIron, MAT_METAL);

    const meatStep = isLod1 ? 13 : 8;
    for (let mx = 102; mx <= 136; mx += meatStep) {
      g.box(mx, 36, rz, mx, 40, rz, sp.wroughtIron, MAT_METAL);
      g.box(mx - 1, 28, rz - 1, mx + 1, 35, rz + 1, mx % 16 === 0 ? sp.hamGlaze : sp.hamAmber, MAT_WOOD);
      g.box(mx, 74, rz, mx, 78, rz, sp.wroughtIron, MAT_METAL);
      g.box(mx - 1, 66, rz, mx + 1, 73, rz + 1, sp.sausageRed, MAT_WOOD);
    }
  }

  // Interior warm nighttime brass wall lanterns anchored firmly into solid walls (1F & 2F)
  for (const [lx, ly, lz] of [
    [31, 33, 134],
    [79, 33, 134],
    [150, 33, 72],
    [150, 79, 72],
    [69, 79, 134],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, sp.brassBright, MAT_METAL);
    g.box(lx, ly - 1, lz, lx, ly + 1, lz, sp.lanternGlow, MAT_LAMP);
  }

  // Four-Sided ArchitecturalRelief: water-table plinth, steppedPier pilasters, dentils & 2F half-timbering
  for (const [frame, wZ, out, midPiers] of [
    [frontWall, PLAN_D, 1, [95]],
    [rearWall, PLAN_C, -1, [64, 115]],
  ]) {
    const z1 = wZ + out;
    const z2 = wZ + out * 2;
    const z3 = wZ + out * 3;
    const zLo = Math.min(z1, z2);
    const zHi = Math.max(z1, z2);
    const zLo3 = Math.min(z1, z3);
    const zHi3 = Math.max(z1, z3);

    fillPatternBox(g, PLAN_A - 1, 3, zLo, PLAN_B + 1, 13, zHi, rubbleCourse, MAT_STONE);
    g.box(PLAN_A - 1, 14, zLo3, PLAN_B + 1, 15, zHi3, sp.graniteLight, MAT_STONE);
    // Molded brick dentil frieze beneath 2F stringcourse
    for (let du = PLAN_A + 5; du <= PLAN_B - 5; du += 5) {
      g.box(du, 43, zLo, du + 2, 46, zHi, sp.kilnBrickDark, MAT_STONE);
    }
    // Stepped corner & intermediate pilasters via ArchitecturalRelief.steppedPier
    steppedPier(frame, { center: PLAN_A + 3, base: 3, spring: 46, half: 3, stone: sp.graniteMid, trim: sp.graniteLight });
    steppedPier(frame, { center: PLAN_B - 3, base: 3, spring: 46, half: 3, stone: sp.graniteMid, trim: sp.graniteLight });
    for (const mp of midPiers) {
      steppedPier(frame, { center: mp, base: 3, spring: 46, half: 2, stone: sp.kilnBrickDark, trim: sp.graniteLight });
    }

    // 2F half-timbering plates, corbels, and diagonal braces
    g.box(PLAN_A - 2, 51, zLo, PLAN_B + 2, 52, zHi, sp.oakDark, MAT_WOOD);
    g.box(PLAN_A - 2, 72, zLo, PLAN_B + 2, 73, zHi, sp.oakBeam, MAT_WOOD);
    g.box(PLAN_A - 2, PLATE - 2, zLo3, PLAN_B + 2, PLATE, zHi3, sp.oakDark, MAT_WOOD);

    const bays = 5;
    const span = PLAN_B - PLAN_A - 6;
    for (let i = 0; i <= bays; i += 1) {
      const pu = Math.round(PLAN_A + 3 + (span * i) / bays);
      g.box(pu - 1, 51, zLo, pu + 1, PLATE, zHi, sp.oakDark, MAT_WOOD);
      g.box(pu - 1, 44, zLo3, pu + 1, 50, zHi3, sp.walnutRich, MAT_WOOD);
      if (i < bays) {
        const nextU = Math.round(PLAN_A + 3 + (span * (i + 1)) / bays);
        const midU = (pu + nextU) >> 1;
        for (let k = 0; k < 8; k += 1) {
          const bu1 = Math.min(midU, pu + 2 + k);
          const bu2 = Math.max(midU, nextU - 2 - k);
          g.box(bu1, 53 + k * 2, zLo, bu1 + 1, 54 + k * 2, zHi, sp.oakBeam, MAT_WOOD);
          g.box(bu2 - 1, 53 + k * 2, zLo, bu2, 54 + k * 2, zHi, sp.oakBeam, MAT_WOOD);
        }
      }
    }
  }

  for (const [frame, wX, out] of [[leftWall, PLAN_A, -1], [rightWall, PLAN_B, 1]]) {
    const x1 = wX + out;
    const x2 = wX + out * 2;
    const x3 = wX + out * 3;
    const xLo = Math.min(x1, x2);
    const xHi = Math.max(x1, x2);
    const xLo3 = Math.min(x1, x3);
    const xHi3 = Math.max(x1, x3);

    fillPatternBox(g, xLo, 3, PLAN_C - 1, xHi, 13, PLAN_D + 1, rubbleCourse, MAT_STONE);
    g.box(xLo3, 14, PLAN_C - 1, xHi3, 15, PLAN_D + 1, sp.graniteLight, MAT_STONE);
    for (let du = PLAN_C + 5; du <= PLAN_D - 5; du += 5) {
      g.box(xLo, 43, du, xHi, 46, du + 2, sp.kilnBrickDark, MAT_STONE);
    }
    steppedPier(frame, { center: PLAN_C + 3, base: 3, spring: 46, half: 3, stone: sp.graniteMid, trim: sp.graniteLight });
    steppedPier(frame, { center: PLAN_D - 3, base: 3, spring: 46, half: 3, stone: sp.graniteMid, trim: sp.graniteLight });
    steppedPier(frame, { center: MID_Z, base: 3, spring: 46, half: 2, stone: sp.kilnBrickDark, trim: sp.graniteLight });

    g.box(xLo, 51, PLAN_C - 2, xHi, 52, PLAN_D + 2, sp.oakDark, MAT_WOOD);
    g.box(xLo, 72, PLAN_C - 2, xHi, 73, PLAN_D + 2, sp.oakBeam, MAT_WOOD);
    g.box(xLo3, PLATE - 2, PLAN_C - 2, xHi3, PLATE, PLAN_D + 2, sp.oakDark, MAT_WOOD);

    const bays = 4;
    const span = PLAN_D - PLAN_C - 6;
    for (let i = 0; i <= bays; i += 1) {
      const pu = Math.round(PLAN_C + 3 + (span * i) / bays);
      g.box(xLo, 51, pu - 1, xHi, PLATE, pu + 1, sp.oakDark, MAT_WOOD);
      g.box(xLo3, 44, pu - 1, xHi3, 50, pu + 1, sp.walnutRich, MAT_WOOD);
      if (i < bays) {
        const nextU = Math.round(PLAN_C + 3 + (span * (i + 1)) / bays);
        const midU = (pu + nextU) >> 1;
        for (let k = 0; k < 8; k += 1) {
          const bu1 = Math.min(midU, pu + 2 + k);
          const bu2 = Math.max(midU, nextU - 2 - k);
          g.box(xLo, 53 + k * 2, bu1, xHi, 54 + k * 2, bu1 + 1, sp.oakBeam, MAT_WOOD);
          g.box(xLo, 53 + k * 2, bu2 - 1, xHi, 54 + k * 2, bu2, sp.oakBeam, MAT_WOOD);
        }
      }
    }
  }

  // TRUE CLEARED FRONT MAIN ARCHED DOORWAY (x=49..79, y=3..46) with ArchitecturalRelief.archRing
  const doorCx = 64;
  const doorR = 15;
  const doorSpring = 31;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const archTop = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(doorCx + dx, 3, PLAN_D - 5, doorCx + dx, archTop, PLAN_D + 5);
  }
  archRing(frontWall, {
    center: doorCx,
    spring: doorSpring,
    radius: doorR,
    thickness: 4,
    depth: 5,
    stone: sp.kilnBrickDark,
    joint: sp.brickMortar,
    key: sp.graniteLight,
  });

  // Projecting timber porch hood & terracotta pent roof over front doorway
  g.box(44, 48, PLAN_D + 1, 84, 50, PLAN_D + 13, sp.oakDark, MAT_WOOD);
  for (let s = 0; s < 5; s += 1) {
    fillPatternBox(g, 42, 51 + s, PLAN_D + 1 + s * 2, 86, 51 + s, PLAN_D + 14 - s, tileRoof, MAT_STONE);
  }
  clothRaw.push({
    gx: doorCx,
    gy: 45,
    gz: PLAN_D + 13.0,
    rot: [0, 0, 0],
    size: [+(36 * VS).toFixed(4), +(8 * VS).toFixed(4)],
    tint: 0x8f3424,
    pin: 'top',
    amplitude: 0.045,
  });

  // TRUE CLEARED EAST SIDE WOODSHED SERVICE DOORWAY (z=102..128, y=3..41)
  g.clearBox(PLAN_B - 5, 3, 102, PLAN_B + 5, 41, 128);
  g.box(PLAN_B - 1, 3, 100, PLAN_B + 3, 42, 101, sp.graniteMid, MAT_STONE);
  g.box(PLAN_B - 1, 3, 129, PLAN_B + 3, 42, 130, sp.graniteMid, MAT_STONE);
  g.box(PLAN_B - 1, 42, 99, PLAN_B + 4, 45, 131, sp.oakDark, MAT_WOOD);

  // Exterior brass wall lanterns flanking front & east doorways
  for (const [lx, ly, lz] of [[45, 36, PLAN_D + 4], [83, 36, PLAN_D + 4], [PLAN_B + 4, 36, 99]]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, sp.brassBright, MAT_METAL);
    g.box(lx, ly - 1, lz, lx, ly + 1, lz, sp.lanternGlow, MAT_LAMP);
  }

  // Wrought-iron bracket + attached named swinging cured-ham guild signboard (`smokehouse_ham_guild_sign`)
  g.box(122, 46, PLAN_D + 1, 124, 48, PLAN_D + 17, sp.castIron, MAT_METAL);
  g.box(122, 36, PLAN_D + 1, 124, 46, PLAN_D + 4, sp.castIron, MAT_METAL);
  g.box(122, 43, PLAN_D + 8, 124, 45, PLAN_D + 9, sp.castIron, MAT_GUILD_SIGN);
  g.box(122, 43, PLAN_D + 13, 124, 45, PLAN_D + 14, sp.castIron, MAT_GUILD_SIGN);
  g.box(122, 32, PLAN_D + 6, 124, 42, PLAN_D + 15, sp.oakBeam, MAT_GUILD_SIGN);
  g.box(121, 35, PLAN_D + 8, 125, 40, PLAN_D + 14, sp.hamGlaze, MAT_GUILD_SIGN);
  g.box(121, 37, PLAN_D + 13, 125, 39, PLAN_D + 15, sp.brassBright, MAT_GUILD_SIGN);

  // Hanging Front Guild Banners anchored to solid oak crossbars
  g.box(31, 79, PLAN_D + 1, 42, 81, PLAN_D + 5, sp.oakDark, MAT_WOOD);
  g.box(137, 79, PLAN_D + 1, 148, 81, PLAN_D + 5, sp.oakDark, MAT_WOOD);
  clothRaw.push({
    gx: 36.5,
    gy: 69,
    gz: PLAN_D + 4.5,
    rot: [0, 0, 0],
    size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0x7c2e20,
    pin: 'top',
    amplitude: 0.055,
  });
  clothRaw.push({
    gx: 142.5,
    gy: 69,
    gz: PLAN_D + 4.5,
    rot: [0, 0, 0],
    size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)],
    tint: 0xc29340,
    pin: 'top',
    amplitude: 0.055,
  });

  // West Wall Spice-Drying Rack & Hanging Herb Hood (grounded on West stone apron y=3)
  g.box(PLAN_A - 9, 45, 64, PLAN_A - 1, 47, 105, sp.oakDark, MAT_WOOD);
  for (let s = 0; s < 5; s += 1) {
    fillPatternBox(g, PLAN_A - 10 + s * 2, 48 + s, 63, PLAN_A - 1, 48 + s, 106, tileRoof, MAT_STONE);
  }
  g.box(PLAN_A - 8, 3, 67, PLAN_A - 5, 45, 69, sp.oakDark, MAT_WOOD);
  g.box(PLAN_A - 8, 3, 100, PLAN_A - 5, 45, 102, sp.oakDark, MAT_WOOD);
  g.box(PLAN_A - 8, 18, 67, PLAN_A - 3, 20, 102, sp.oakBeam, MAT_WOOD);
  g.box(PLAN_A - 6, 41, 69, PLAN_A - 5, 42, 100, sp.castIron, MAT_METAL);
  for (let hz = 74; hz <= 95; hz += 6) {
    g.box(PLAN_A - 6, 37, hz, PLAN_A - 5, 41, hz, sp.wroughtIron, MAT_METAL);
    g.box(PLAN_A - 6, 28, hz - 1, PLAN_A - 4, 36, hz + 1, sp.hamAmber, MAT_WOOD);
  }

  // Four-Sided Windows (12 glazed windows + 3 deep-recessed louvered vents)
  stampWindow(g, sp, 'front', 123, 18, 31, 6, false, panesRaw);
  stampWindow(g, sp, 'front', 56, 59, 79, 6, false, panesRaw);
  stampWindow(g, sp, 'front', 90, 59, 79, 8, true, panesRaw);
  stampWindow(g, sp, 'front', 123, 59, 79, 6, false, panesRaw);

  stampWindow(g, sp, 'rear', 51, 18, 35, 6, false, panesRaw);
  stampWindow(g, sp, 'rear', 128, 18, 35, 6, false, panesRaw);
  stampWindow(g, sp, 'rear', 54, 59, 79, 6, false, panesRaw);
  stampWindow(g, sp, 'rear', 125, 59, 79, 6, false, panesRaw);

  stampWindow(g, sp, 'left', 51, 18, 35, 6, false, panesRaw);
  stampWindow(g, sp, 'left', 118, 18, 35, 6, false, panesRaw);
  stampWindow(g, sp, 'left', 56, 59, 79, 6, true, panesRaw);
  stampWindow(g, sp, 'left', 113, 59, 79, 6, false, panesRaw);

  stampWindow(g, sp, 'right', 61, 18, 35, 6, false, panesRaw);
  stampWindow(g, sp, 'right', 56, 59, 79, 6, false, panesRaw);
  stampWindow(g, sp, 'right', 113, 59, 79, 6, true, panesRaw);

  // West banner anchored to solid oak crossbar
  g.box(PLAN_A - 5, 79, 79, PLAN_A - 1, 81, 90, sp.oakDark, MAT_WOOD);
  clothRaw.push({
    gx: PLAN_A - 4.5,
    gy: 69,
    gz: 84,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(9 * VS).toFixed(4), +(19 * VS).toFixed(4)],
    tint: 0x7c2e20,
    pin: 'top',
    amplitude: 0.05,
  });
}

/**
 * 3. External Rear Fruitwood Smoldering Firebox with vaulted `archRing` furnace mouth
 *    + True Unobstructed Masonry Smoke Flue rising to a multi-stepped corbeled chimney
 *    crown (`y = 189`) with nighttime ember glow.
 */
function buildFireboxAndUnobstructedFlue(g, sp) {
  const sootBrick = makeBrickCourse(sp, 0.2);

  fillPatternBox(g, 72, 3, 10, 108, 41, PLAN_C, sootBrick, MAT_STONE);
  // Sloped slate rain-hood over the masonry firebox
  for (let h = 0; h < 8; h += 1) {
    g.box(70, 42 + h, 10 + h * 2, 110, 42 + h, PLAN_C, sp.slateBlue, MAT_STONE);
  }
  // Firebox burning chamber & glowing fruitwood embers
  g.clearBox(78, 8, 14, 101, 31, PLAN_C - 1);
  g.box(80, 6, 15, 99, 8, PLAN_C - 2, sp.emberGlow, MAT_LAMP);

  // Arched furnace stoking mouth on rear firebox face (z = 10) with ArchitecturalRelief.archRing
  const fbSpring = 18;
  const fbR = 7;
  g.clearBox(MID_X - fbR, 8, 9, MID_X + fbR, fbSpring, 14);
  for (let dx = -fbR; dx <= fbR; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, fbR * fbR - dx * dx)));
    g.clearBox(MID_X + dx, fbSpring, 9, MID_X + dx, fbSpring + ah, 14);
  }
  const fireboxFace = wallFrame(g, 'rear', 10);
  archRing(fireboxFace, {
    center: MID_X,
    spring: fbSpring,
    radius: fbR,
    thickness: 3,
    depth: 3,
    stone: sp.kilnBrickSoot,
    joint: sp.basaltDeep,
    key: sp.graniteLight,
  });
  // Cast-iron stoking jambs & wrought-iron grate bars
  g.box(MID_X - fbR - 1, 8, 10, MID_X - fbR, fbSpring + 1, 11, sp.castIron, MAT_METAL);
  g.box(MID_X + fbR, 8, 10, MID_X + fbR + 1, fbSpring + 1, 11, sp.castIron, MAT_METAL);
  for (let gx = MID_X - 5; gx <= MID_X + 5; gx += 3) {
    g.box(gx, 8, 10, gx, fbSpring + 3, 10, sp.wroughtIron, MAT_METAL);
  }

  // Tall brick smoke flue shaft with progressive soot darkening & corbeled masonry crown
  const cX0 = FLUE_X0 - 4;
  const cX1 = FLUE_X1 + 4;
  const cZ0 = FLUE_Z0 - 4;
  const cZ1 = FLUE_Z1 + 4;
  fillPatternBox(g, cX0, 3, cZ0, cX1, CHIMNEY_TOP_Y, cZ1, sootBrick, MAT_STONE);

  // Granite collar bands along chimney shaft
  for (const cy of [156, 171]) {
    g.box(cX0 - 1, cy, cZ0 - 1, cX1 + 1, cy + 2, cZ1 + 1, sp.graniteLight, MAT_STONE);
  }
  // Multi-stepped corbeled chimney crown (烟囱叠涩帽) flaring outward cleanly
  g.box(cX0 - 1, CHIMNEY_TOP_Y - 7, cZ0 - 1, cX1 + 1, CHIMNEY_TOP_Y - 5, cZ1 + 1, sp.kilnBrickSoot, MAT_STONE);
  g.box(cX0 - 2, CHIMNEY_TOP_Y - 4, cZ0 - 2, cX1 + 2, CHIMNEY_TOP_Y - 2, cZ1 + 2, sp.graniteLight, MAT_STONE);
  g.box(cX0 - 3, CHIMNEY_TOP_Y - 1, cZ0 - 3, cX1 + 3, CHIMNEY_TOP_Y, cZ1 + 3, sp.graniteMid, MAT_STONE);

  // Wrought-iron rain-hood stanchions & pitched slate chimney cap
  for (const [px, pz] of [[cX0 - 1, cZ0 - 1], [cX1 + 1, cZ0 - 1], [cX0 - 1, cZ1 + 1], [cX1 + 1, cZ1 + 1]]) {
    g.box(px, CHIMNEY_TOP_Y + 1, pz, px, CHIMNEY_TOP_Y + 6, pz, sp.castIron, MAT_METAL);
  }
  g.box(cX0 - 3, CHIMNEY_TOP_Y + 7, cZ0 - 3, cX1 + 3, CHIMNEY_TOP_Y + 8, cZ1 + 3, sp.slateCharcoal, MAT_STONE);
  g.box(cX0 - 1, CHIMNEY_TOP_Y + 9, cZ0 - 1, cX1 + 1, CHIMNEY_TOP_Y + 9, cZ1 + 1, sp.slateBlue, MAT_STONE);

  g.box(FLUE_X0, 6, FLUE_Z1 + 1, FLUE_X1, 8, FLUE_Z1 + 4, sp.emberGlow, MAT_LAMP);

  // TRUE UNOBSTRUCTED SMOKE DUCT + VERTICAL FLUE SHAFT
  g.clearBox(FLUE_X0, 9, 20, FLUE_X1, 22, FLUE_Z1);
  g.clearBox(FLUE_X0 + 1, 10, FLUE_Z1, FLUE_X1 - 1, 20, FLUE_Z1 + 5);
  g.clearBox(FLUE_X0 + 1, 61, FLUE_Z1, FLUE_X1 - 1, 72, FLUE_Z1 + 5);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 5, FLUE_Z1);
}

/**
 * 4. Steep-Pitched Terracotta Gable Roof with corrugated tile ribs & exposed eaves
 *    rafter tails, Timber Bargeboards, and Central Louvered Smoke Cupola Pavilion.
 */
function buildRoofAndLouveredCupola(g, sp) {
  const tileRoof = makeTileRoof(sp);
  const plasterCourse = makePlasterCourse(sp);

  const roofBaseY = PLATE;
  const ridgeZ = MID_Z;
  const halfDepth = (PLAN_D - PLAN_C) >> 1;
  const overhangX = 5;
  const overhangZ = 6;
  const roofH = 49;

  // Exposed smoked-oak eaves rafter tails projecting beneath front & rear eaves
  for (let rx = PLAN_A - overhangX + 2; rx <= PLAN_B + overhangX - 2; rx += 6) {
    g.box(rx, roofBaseY - 2, PLAN_C - overhangZ + 1, rx + 1, roofBaseY - 1, PLAN_C - 1, sp.oakDark, MAT_WOOD);
    g.box(rx, roofBaseY - 2, PLAN_D + 1, rx + 1, roofBaseY - 1, PLAN_D + overhangZ - 1, sp.oakDark, MAT_WOOD);
  }

  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((halfDepth + overhangZ) * (1 - h / roofH)));
    const z0 = ridgeZ - spanZ;
    const z1 = ridgeZ + spanZ;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 4, tileRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - overhangX, ry, z1 - 4, PLAN_B + overhangX, ry, z1, tileRoof, MAT_STONE);

    // Corrugated terracotta tile ribs (瓦垄) raised 1 voxel every 5 voxels along X
    if (h > 0 && h < roofH - 1 && h % 2 === 0) {
      for (let tx = PLAN_A - overhangX + 3; tx <= PLAN_B + overhangX - 3; tx += 5) {
        g.set(tx, ry + 1, z0 + 1, sp.terracottaA(tx, ry + 1, z0 + 1), MAT_STONE);
        g.set(tx, ry + 1, z1 - 1, sp.terracottaA(tx, ry + 1, z1 - 1), MAT_STONE);
      }
    }

    if (spanZ > 5) {
      fillPatternBox(g, PLAN_A - 1, ry, z0 + 4, PLAN_A + 1, ry, z1 - 4, plasterCourse, MAT_STONE);
      fillPatternBox(g, PLAN_B - 1, ry, z0 + 4, PLAN_B + 1, ry, z1 - 4, plasterCourse, MAT_STONE);
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 3, sp.oakDark, MAT_WOOD);
      g.box(PLAN_A - overhangX, ry, z1 - 3, PLAN_A - overhangX + 2, ry, z1, sp.oakDark, MAT_WOOD);
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 3, sp.oakDark, MAT_WOOD);
      g.box(PLAN_B + overhangX - 2, ry, z1 - 3, PLAN_B + overhangX, ry, z1, sp.oakDark, MAT_WOOD);
    }
  }
  g.box(PLAN_A - overhangX, roofBaseY + roofH, ridgeZ - 2, PLAN_B + overhangX, roofBaseY + roofH + 3, ridgeZ + 2, sp.slateCharcoal, MAT_STONE);

  // Central Louvered Smoke Cupola Pavilion
  const cX0 = 74;
  const cX1 = 105;
  const cZ0 = 69;
  const cZ1 = 100;
  g.box(cX0, 136, cZ0, cX1, 145, cZ1, sp.oakDark, MAT_WOOD);
  g.clearBox(cX0 + 4, 136, cZ0 + 4, cX1 - 4, 164, cZ1 - 4);
  for (const [px, pz] of [[cX0, cZ0], [cX1 - 3, cZ0], [cX0, cZ1 - 3], [cX1 - 3, cZ1 - 3]]) {
    g.box(px, 145, pz, px + 3, 164, pz + 3, sp.oakDark, MAT_WOOD);
  }
  for (let ly = 147; ly <= 160; ly += 4) {
    g.box(cX0 + 3, ly, cZ0, cX1 - 3, ly + 1, cZ0 + 2, sp.oakBeam, MAT_WOOD);
    g.box(cX0 + 3, ly, cZ1 - 2, cX1 - 3, ly + 1, cZ1, sp.oakBeam, MAT_WOOD);
    g.box(cX0, ly, cZ0 + 3, cX0 + 2, ly + 1, cZ1 - 3, sp.oakBeam, MAT_WOOD);
    g.box(cX1 - 2, ly, cZ0 + 3, cX1, ly + 1, cZ1 - 3, sp.oakBeam, MAT_WOOD);
  }
  for (let h = 0; h <= 10; h += 1) {
    const ins = Math.floor(h * 1.6);
    const rx0 = cX0 - 3 + ins;
    const rx1 = cX1 + 3 - ins;
    const rz0 = cZ0 - 3 + ins;
    const rz1 = cZ1 + 3 - ins;
    if (rx0 > rx1 || rz0 > rz1) break;
    g.box(rx0, 164 + h, rz0, rx1, 164 + h, rz1, sp.slateBlue, MAT_STONE);
  }
  g.box(MID_X - 1, 175, MID_Z - 1, MID_X + 1, 182, MID_Z + 1, sp.wroughtIron, MAT_METAL);
}

/**
 * 5. Cantilevered East Applewood Woodshed, Stacked Fruitwood Cordwood Logs,
 *    and Outdoor Iron-Hooped Brine Barrels (leaving East service door at z=102..128 clear).
 */
function buildEastFruitwoodShed(g, sp, isLod1, clothRaw) {
  const tileRoof = makeTileRoof(sp);
  const sX0 = PLAN_B + 1;
  const sX1 = 187;
  const sZ0 = 44;
  const sZ1 = 128;

  for (const pz of [46, 84, 123]) {
    g.box(sX1 - 3, 3, pz, sX1, 50, pz + 3, sp.oakDark, MAT_WOOD);
    g.box(sX1 - 3, 42, pz - 3, sX1, 46, pz + 6, sp.walnutRich, MAT_WOOD);
  }
  g.box(sX1 - 3, 47, sZ0, sX1, 51, sZ1, sp.oakDark, MAT_WOOD);

  for (let dx = 0; dx <= sX1 - sX0 + 2; dx += 1) {
    const ry = 64 - Math.floor(dx * 0.45);
    fillPatternBox(g, sX0 + dx, ry, sZ0 - 1, sX0 + dx, ry + 2, sZ1 + 1, tileRoof, MAT_STONE);
  }

  const logStepY = isLod1 ? 5 : 4;
  const logStepZ = isLod1 ? 6 : 5;
  g.box(161, 3, 51, 180, 4, 92, sp.oakDark, MAT_WOOD);
  for (let ly = 5; ly <= 31; ly += logStepY) {
    for (let lz = 52; lz <= 88; lz += logStepZ) {
      const col = ((ly + lz) % 2 === 0) ? sp.appleBark : sp.walnutRich;
      const endCol = ((ly + lz) % 3 === 0) ? sp.appleEndgrain : sp.logEndgrain;
      g.box(161, ly, lz, 178, ly + 2, lz + 3, col, MAT_WOOD);
      g.box(179, ly, lz, 179, ly + 2, lz + 3, endCol, MAT_WOOD);
    }
  }

  for (const bx of [165, 177]) {
    g.box(bx - 3, 3, 93, bx + 3, 15, 99, sp.oakBeam, MAT_WOOD);
    g.box(bx - 3, 5, 93, bx + 3, 6, 99, sp.castIron, MAT_METAL);
    g.box(bx - 3, 11, 93, bx + 3, 13, 99, sp.castIron, MAT_METAL);
  }

  clothRaw.push({
    gx: sX1 + 1.0,
    gy: 44,
    gz: 86,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(54 * VS).toFixed(4), +(9 * VS).toFixed(4)],
    tint: 0xb39262,
    pin: 'top',
    amplitude: 0.04,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const sp = createSurfacePalette();
  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g, sp);
  buildMainShellAndInterior(g, sp, isLod1, panesRaw, clothRaw);
  buildRoofAndLouveredCupola(g, sp);
  buildEastFruitwoodShed(g, sp, isLod1, clothRaw);
  buildFireboxAndUnobstructedFlue(g, sp);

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
        tint: p.tint ?? 0xffebc2,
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
        frequency: 1.35,
        phase: +(idx * 0.85).toFixed(2),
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
  handle.paletteAccentHex = shadeColorHex(PAL.hamGlaze, 1.0);

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,12.5,9.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":3.75,"floorY":0,"ceiling":10.625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
