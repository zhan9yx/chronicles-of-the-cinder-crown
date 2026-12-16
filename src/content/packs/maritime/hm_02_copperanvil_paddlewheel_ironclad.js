/**
 * @file src/content/packs/maritime/hm_02_copperanvil_paddlewheel_ironclad.js
 * Skill 15 Mastercraft vessel module (HM-02 Seat 5):
 * `c2_sea_vessel_copperanvil_paddlewheel_ironclad`
 * (铜砧考工明轮蒸汽铁甲工作船 / Copperanvil Artificer Stepped-Paddlewheel Steam Ironclad).
 *
 * Heavy dwarven Copperanvil artificer ironclad steam workboat:
 * - Grounded at y = 0 on an armored flat-keel dark-iron hull with chamfered copper-spined ram bow,
 *   riveted iron hull plating, horizontal copper armor strakes, and stern bronze-hinged rudder.
 * - Stepped terraced armored side paddlewheel housings enclosing twin forged-iron paddlewheels on
 *   a transverse drive shaft.
 * - High-pressure copper-banded cylindrical boiler drum with clean recessed unlit firebox and a
 *   tall ringed iron funnel smokestack containing a TRUE unobstructed hollow vertical chimney flue
 *   (zero static fire or smoke voxels).
 * - Forward turntabled grappling crane boom with hanging 3-prong claw and foredeck winch drum,
 *   beveled armored conning wheelhouse with recessed vision slits (`glassPanes`), and an open
 *   stern iron coal bunker heaped with anthracite fuel.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_sea_vessel_copperanvil_paddlewheel_ironclad';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.04m vehicles_ships_and_mechanisms V3 standard
const DIM_X = 96; // 3.84m beam across stepped armored paddlewheel housings
const DIM_Y = 120; // 4.80m keel to ringed iron funnel crown
const DIM_Z = 184; // 7.36m bow to stern

const CX = 48;
const CZ = 92;
const SHAFT_Y = 21;
const SHAFT_Z = 96;
const STACK_X = 48;
const STACK_Z = 82;

export const facadePlan = Object.freeze({
  a: 10,
  b: 86,
  c: 14,
  d: 170,
  grade: 0,
  plate: 80,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..92 (cx = 48.5), z = 6..179 (cz = 93), y = 0..114 (minY = 0)
const NOMINAL_CX = 48;
const NOMINAL_CZ = 92;
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const FLUE_CHANNELS = Object.freeze([
  Object.freeze({
    id: 'ironclad_main_funnel_flue',
    kind: 'boiler_chimney_flue',
    axis: Object.freeze([0, 1, 0]),
    boundsVoxels: Object.freeze({ x0: STACK_X - 1, y0: 32, z0: STACK_Z - 1, x1: STACK_X + 1, y1: 114, z1: STACK_Z + 1 }),
    base: localNominal(STACK_X, 32, STACK_Z),
    outlet: localNominal(STACK_X, 114, STACK_Z),
    clearDiameterMeters: r3(3 * VOXEL_SIZE),
    unobstructed: true,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(28 * VOXEL_SIZE), r3(22 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ironclad_work_deck',
      name: '铁甲工作船主作业甲板',
      floor: 1,
      floorYMeters: r3(22 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 72, y0: 22, y1: 49, z0: 24, z1: 168 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'armored_wheelhouse_citadel',
      name: '装甲驾驶舵室',
      floor: 2,
      floorYMeters: r3(50 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 38, x1: 58, y0: 50, y1: 70, z0: 110, z1: 132 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'wheelhouse_iron_ladder',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 44, x1: 52, y0: 22, y1: 50, z0: 135, z1: 141 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'engine_casemate_hatch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(10 * VOXEL_SIZE),
      clearHeightMeters: r3(18 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 43, x1: 53, y0: 22, y1: 40, z0: 135, z1: 139 }),
    }),
  ]),
  flueChannels: FLUE_CHANNELS,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '铜砧考工明轮蒸汽铁甲工作船',
  nameZh: '铜砧考工明轮蒸汽铁甲工作船',
  nameEn: 'Copperanvil Artificer Stepped-Paddlewheel Steam Ironclad',
  lore: '铜砧矮人考工锻造的重型铁甲明轮蒸汽工作船，深色铆接铁甲船壳镶嵌紫铜装甲带，两侧筑阶梯状装甲明轮罩，舯部立铜箍高压锅炉与带环铁烟囱，船艏配起重抓钩吊臂与绞盘，船艉设敞口煤仓。',
  category: 'vessel',
  archetype: 'SeafaringVesselArchetypeBase',
  baseClass: 'SeafaringVesselArchetypeBase',
  polityId: 'copperanvil_artificer_guild',
  grade: 0,
  footprintW: r3(88 * VOXEL_SIZE),
  footprintD: r3(174 * VOXEL_SIZE),
  totalHeightM: r3(115 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['maritime', 'ironclad', 'dwarven', 'copperanvil', 'paddlewheel', 'steam', 'vessel']),
});

const ATOMIC_SPEC = Object.freeze({
  itemId: ITEM_ID,
  archetype: 'SeafaringVesselArchetypeBase',
  category: 'vessel',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueChannels: FLUE_CHANNELS,
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'stepped_armored_paddlewheels',
      kind: 'side_paddlewheel_shaft',
      axis: Object.freeze([1, 0, 0]),
      pivot: localNominal(CX, SHAFT_Y, SHAFT_Z),
      radiusMeters: r3(16 * VOXEL_SIZE),
      bladeCount: 10,
      nominalRpm: 18,
    }),
    Object.freeze({
      id: 'foredeck_grappling_winch',
      kind: 'crane_winch_drum',
      axis: Object.freeze([1, 0, 0]),
      pivot: localNominal(CX, 27, 49),
      craneBoomPivot: localNominal(CX, 38, 40),
      gearRatio: 0.35,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze({
  paddlewheelAxis: Object.freeze([1, 0, 0]),
  paddlewheelPivot: localNominal(CX, SHAFT_Y, SHAFT_Z),
  portWheelCenter: localNominal(14, SHAFT_Y, SHAFT_Z),
  starboardWheelCenter: localNominal(82, SHAFT_Y, SHAFT_Z),
  wheelRadiusMeters: r3(16 * VOXEL_SIZE),
  bladeCount: 10,
  winchAxis: Object.freeze([1, 0, 0]),
  winchPivot: localNominal(CX, 27, 49),
  craneBoomPivot: localNominal(CX, 38, 40),
  winchGearRatio: 0.35,
  steamDriven: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'copper_banded_boiler_firebox',
      type: 'steam_boiler_hearth',
      position: localNominal(CX, 27, 74),
      flueChannelIds: Object.freeze(['ironclad_main_funnel_flue']),
      unlitStaticGeometry: true,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'stepped_armored_paddlewheels',
      type: 'paddlewheel_drive',
      axis: Object.freeze([1, 0, 0]),
      pivot: localNominal(CX, SHAFT_Y, SHAFT_Z),
      gearRatio: 1.0,
    }),
    Object.freeze({
      id: 'foredeck_grappling_winch',
      type: 'grappling_crane_winch',
      axis: Object.freeze([1, 0, 0]),
      pivot: localNominal(CX, 27, 49),
      gearRatio: 0.35,
    }),
  ]),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBeam(g, p0, p1, r, color, mat = 1) {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, x - r, y - r, z - r, x + r, y + r, z + r, color, mat);
  }
}

// Angular dwarven armored ironclad hull half-beam profile (z = 6 bow -> z = 178 stern)
function hullHalfBeam(z, y) {
  let baseHalf = 25;
  if (z < 46) {
    // Angular faceted dwarven wedge bow
    const t = Math.max(0, (z - 6) / 40);
    baseHalf = 2 + 23 * Math.pow(t, 0.85);
  } else if (z > 148) {
    // Squared armored stern taper
    const t = Math.max(0, (178 - z) / 30);
    baseHalf = 13 + 12 * Math.pow(t, 0.72);
  }
  // Slight tumblehome armor slope above y = 14
  const bevel = y < 6 ? -Math.round((6 - y) * 0.5) : y > 16 ? -Math.round((y - 16) * 0.25) : 0;
  return Math.max(1, Math.round(baseHalf + bevel));
}

// Heavy forged-iron paddlewheel with copper-shod blades
function addIronPaddlewheel(g, x0, x1, P) {
  const wheelR = 16;
  const xMid = Math.round((x0 + x1) * 0.5);
  for (const rx of [x0 + 1, x1 - 1]) {
    for (let dy = -wheelR; dy <= wheelR; dy += 1) {
      for (let dz = -wheelR; dz <= wheelR; dz += 1) {
        const dist = Math.hypot(dy, dz);
        const isRim = dist >= wheelR - 1.6 && dist <= wheelR;
        const isHub = dist <= 3.5;
        const isSpoke =
          !isHub &&
          dist < wheelR - 1 &&
          (Math.abs(dy) <= 0.8 || Math.abs(dz) <= 0.8 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 0.8);
        if (!isRim && !isHub && !isSpoke) continue;
        clampBox(g, rx, SHAFT_Y + dy, SHAFT_Z + dz, rx, SHAFT_Y + dy, SHAFT_Z + dz, isHub ? P.copperBright : P.ironDark, 'forged_metal');
      }
    }
  }
  const BLADES = 10;
  for (let b = 0; b < BLADES; b += 1) {
    const ang = (b * Math.PI * 2) / BLADES;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let r = wheelR - 4; r <= wheelR; r += 1) {
      const py = Math.round(SHAFT_Y + sinA * r);
      const pz = Math.round(SHAFT_Z + cosA * r);
      clampBox(g, x0, py, pz, x1, py, pz, r >= wheelR - 1 ? P.copperMid : P.ironMid, 'forged_metal');
    }
  }
  clampBox(g, xMid - 2, SHAFT_Y - 2, SHAFT_Z - 2, xMid + 2, SHAFT_Y + 2, SHAFT_Z + 2, P.brass, 'forged_metal');
}

// Dwarven STEPPED armored paddlewheel casemate housing (3 geometric terraced armor tiers!)
function addSteppedPaddleHousing(g, x0, x1, isPort, P) {
  const xOuter = isPort ? x0 - 1 : x1 + 1;
  const xInner = isPort ? x1 + 1 : x0 - 1;
  const tiers = [
    { y0: SHAFT_Y + 1, y1: SHAFT_Y + 10, halfZ: 20, col: P.ironHullMid },
    { y0: SHAFT_Y + 11, y1: SHAFT_Y + 18, halfZ: 15, col: P.ironHullDark },
    { y0: SHAFT_Y + 19, y1: SHAFT_Y + 24, halfZ: 9, col: P.ironHullMid },
  ];

  for (let i = 0; i < tiers.length; i += 1) {
    const t = tiers[i];
    const z0 = SHAFT_Z - t.halfZ;
    const z1 = SHAFT_Z + t.halfZ;
    // Outer & inner armored cheek plates + fore/aft bulkheads + top deck plate
    clampBox(g, xOuter, t.y0, z0, xOuter, t.y1, z1, t.col, 'forged_metal');
    clampBox(g, xInner, t.y0, z0, xInner, t.y1, z1, t.col, 'forged_metal');
    clampBox(g, x0 - 1, t.y0, z0, x1 + 1, t.y1, z0 + 1, P.ironDark, 'forged_metal');
    clampBox(g, x0 - 1, t.y0, z1 - 1, x1 + 1, t.y1, z1, P.ironDark, 'forged_metal');
    clampBox(g, x0 - 1, t.y1, z0, x1 + 1, t.y1, z1, P.ironHullDark, 'forged_metal');
    // Copper beveled cornice rib crowning each stepped tier!
    clampBox(g, xOuter, t.y1, z0 - 1, xOuter, t.y1, z1 + 1, P.copperMid, 'forged_metal');
    clampBox(g, x0 - 1, t.y1 + 1, z0, x1 + 1, t.y1 + 1, z0, P.copperBright, 'forged_metal');
    clampBox(g, x0 - 1, t.y1 + 1, z1, x1 + 1, t.y1 + 1, z1, P.copperBright, 'forged_metal');
  }
  // Copperanvil chevron emblem & bronze rivet bosses on outer stepped armor face
  clampBox(g, xOuter, SHAFT_Y + 4, SHAFT_Z - 6, xOuter, SHAFT_Y + 14, SHAFT_Z + 6, P.copperDark, 'forged_metal');
  clampBox(g, xOuter, SHAFT_Y + 6, SHAFT_Z - 4, xOuter, SHAFT_Y + 12, SHAFT_Z + 4, P.brass, 'forged_metal');
  clampBox(g, xOuter, SHAFT_Y + 8, SHAFT_Z - 2, xOuter, SHAFT_Y + 10, SHAFT_Z + 2, P.ironDark, 'forged_metal');
  // Top bronze steam relief exhaust louver on tier 3 crown
  clampBox(g, x0 + 2, SHAFT_Y + 25, SHAFT_Z - 3, x1 - 2, SHAFT_Y + 26, SHAFT_Z + 3, P.copperBright, 'forged_metal');
}

export function buildHm02CopperanvilPaddlewheelIronclad(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    ironHullDark: coarsePaint('metal', 0x2b3138, 4),
    ironHullMid: coarsePaint('metal', 0x3d454e, 4),
    ironDark: 0x23282e,
    ironMid: 0x4b545e,
    ironLight: 0x67717c,
    copperDark: 0x874529,
    copperMid: coarsePaint('metal', 0xb86238, 4),
    copperMidFlat: 0xb86238,
    copperBright: 0xd9804e,
    brass: 0xc99c45,
    brassBright: 0xe3ba5d,
    deckOak: coarsePaint('timber', 0x634934, 4),
    deckOakDark: 0x4a3525,
    deckSteel: coarsePaint('metal', 0x454d56, 4),
    coalDark: coarsePaint('ashlar', 0x1e2124, 4),
    coalGloss: 0x343a40,
    hempCable: 0xb89b6a,
    slitGlow: 0xffd378,
    bannerCopper: 0x9e3b24,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. RIVETED DARK-IRON HULL PLATING, COPPER STRAKES & RAM PROW (y = 0..27)
  // =========================================================================
  for (let z = 6; z <= 178; z += 1) {
    for (let y = 0; y <= 21; y += 1) {
      if (z < 16 && y < Math.floor((16 - z) * 0.4)) continue;
      if (z > 170 && y < Math.floor((z - 170) * 0.5)) continue;
      const hb = hullHalfBeam(z, y);
      const isCopperStrake = y === 9 || y === 10 || y === 17 || y === 18;
      const isDeck = y === 21;
      if (isDeck) {
        const useOak = z >= 22 && z <= 64 && Math.abs(CX) > 0;
        const deckCol = useOak ? (z % 4 === 0 ? P.deckOakDark : P.deckOak) : P.deckSteel;
        clampBox(g, CX - hb, y, z, CX + hb, y, z, deckCol, useOak ? 1 : 'forged_metal');
      } else if (y <= 3 || z < 16 || z > 168) {
        clampBox(g, CX - hb, y, z, CX + hb, y, z, isCopperStrake ? P.copperMid : P.ironHullDark, 'forged_metal');
      } else {
        const wallCol = isCopperStrake ? P.copperMid : y < 9 ? P.ironHullDark : P.ironHullMid;
        clampBox(g, CX - hb, y, z, CX - hb + 2, y, z, wallCol, 'forged_metal');
        clampBox(g, CX + hb - 2, y, z, CX + hb, y, z, wallCol, 'forged_metal');
      }
    }

    // Sloped armored gunwale bulwarks with brass rivet bosses (y = 22..27)
    const hbTop = hullHalfBeam(z, 21);
    const inSponsonGap = z >= 76 && z <= 118;
    if (!inSponsonGap) {
      const isRivet = z % 8 === 0;
      clampBox(g, CX - hbTop, 22, z, CX - hbTop + 1, 26, z, P.ironHullDark, 'forged_metal');
      clampBox(g, CX + hbTop - 1, 22, z, CX + hbTop, 26, z, P.ironHullDark, 'forged_metal');
      clampBox(g, CX - hbTop, 27, z, CX - hbTop + 1, 27, z, isRivet ? P.brass : P.copperMidFlat, 'forged_metal');
      clampBox(g, CX + hbTop - 1, 27, z, CX + hbTop, 27, z, isRivet ? P.brass : P.copperMidFlat, 'forged_metal');
    }
  }
  // Reinforced forged-copper ram prow spine along bow stem (z = 5..14, y = 4..26)
  clampBox(g, CX - 1, 4, 5, CX + 1, 26, 9, P.copperBright, 'forged_metal');
  clampBox(g, CX - 2, 10, 8, CX + 2, 24, 12, P.copperDark, 'forged_metal');

  // Armored stern transom & bronze-hinged iron rudder (z = 177..180)
  clampBox(g, CX - 13, 22, 177, CX + 13, 27, 178, P.ironHullDark, 'forged_metal');
  clampBox(g, CX - 13, 27, 177, CX + 13, 27, 178, P.copperMidFlat, 'forged_metal');
  clampBox(g, CX - 1, 2, 176, CX + 1, 19, 180, P.ironDark, 'forged_metal');
  clampBox(g, CX - 1, 6, 176, CX + 1, 8, 179, P.brass, 'forged_metal');
  clampBox(g, CX - 1, 14, 176, CX + 1, 16, 179, P.brass, 'forged_metal');

  // Heavy armored sponson guards framing the stepped paddlewheel housings (z = 64..128, y = 16..21)
  for (let z = 64; z <= 128; z += 1) {
    const dist = Math.abs(z - SHAFT_Z);
    const proj = dist <= 20 ? 18 : Math.max(0, Math.round(18 * (1 - (dist - 20) / 13)));
    if (proj <= 0) continue;
    clampBox(g, CX - 26 - proj, 17, z, CX - 25, 20, z, P.ironHullDark, 'forged_metal');
    clampBox(g, CX - 26 - proj, 21, z, CX - 25, 21, z, P.copperMidFlat, 'forged_metal');
    clampBox(g, CX + 25, 17, z, CX + 26 + proj, 20, z, P.ironHullDark, 'forged_metal');
    clampBox(g, CX + 25, 21, z, CX + 26 + proj, 21, z, P.copperMidFlat, 'forged_metal');
  }
  // Open wheel wells under port & starboard sponsons
  g.clearBox(6, 16, 77, 22, 22, 115);
  g.clearBox(74, 16, 77, 90, 22, 115);

  // =========================================================================
  // 2. TWIN FORGED-IRON PADDLEWHEELS & STEPPED ARMORED HOUSINGS
  // =========================================================================
  clampBox(g, 5, SHAFT_Y - 1, SHAFT_Z - 1, 91, SHAFT_Y + 1, SHAFT_Z + 1, P.ironDark, 'forged_metal');
  addIronPaddlewheel(g, 9, 20, P);
  addIronPaddlewheel(g, 76, 87, P);
  addSteppedPaddleHousing(g, 9, 20, true, P);
  addSteppedPaddleHousing(g, 76, 87, false, P);

  // =========================================================================
  // 3. HIGH-PRESSURE COPPER-BANDED BOILER DRUM & TALL RINGED IRON FUNNEL
  // =========================================================================
  // Horizontal cylindrical high-pressure iron boiler drum (x = 35..61, z = 68..102, y = 22..48)
  for (let dx = -13; dx <= 13; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 13 * 13 - dx * dx)));
    const yTop = 35 + h;
    const yBot = Math.max(22, 35 - h);
    clampBox(g, CX + dx, yBot, 68, CX + dx, yTop, 102, P.ironHullDark, 'forged_metal');
  }
  // Thick forged-copper pressure bands wrapping the boiler drum
  for (const bz of [71, 79, 87, 95, 101]) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
      const yTop = 35 + h;
      const yBot = Math.max(22, 35 - h);
      clampBox(g, CX + dx, yBot, bz, CX + dx, yTop, bz + 1, P.copperBright, 'forged_metal');
    }
  }
  // Clean recessed unlit boiler firebox chamber on front face (z = 68..80, y = 23..33) — ZERO fire/smoke!
  g.clearBox(41, 23, 68, 55, 33, 81);
  clampBox(g, 40, 22, 67, 56, 23, 68, P.brass, 'forged_metal');
  clampBox(g, 40, 33, 67, 56, 34, 68, P.brass, 'forged_metal');
  for (const gx of [44, 48, 52]) {
    clampBox(g, gx, 23, 69, gx, 32, 69, P.ironDark, 'forged_metal');
  }
  // Twin curved copper high-pressure steam pipes routing from boiler top aft to engine room
  for (const px of [40, 56]) {
    clampBox(g, px - 1, 47, 94, px + 1, 53, 96, P.copperBright, 'forged_metal');
    clampBox(g, px - 1, 51, 95, px + 1, 53, 108, P.copperBright, 'forged_metal');
  }
  // Brass pressure dome & gauge dial on forward boiler crown
  clampBox(g, CX - 3, 48, 92, CX + 3, 53, 98, P.brass, 'forged_metal');
  clampBox(g, CX - 2, 54, 93, CX + 2, 55, 97, P.brassBright, 'forged_metal');

  // Tall ringed iron funnel smokestack (center STACK_X = 48, STACK_Z = 82, y = 46..114)
  // Carves TRUE unobstructed hollow vertical chimney flue (x = 47..49, z = 81..83, y = 32..118)!
  for (let y = 46; y <= 114; y += 1) {
    let rOut = 6;
    if (y >= 76 && y <= 105) rOut = 5;
    if (y >= 106 && y <= 110) rOut = 6;
    if (y >= 111) rOut = 7;
    const isCopperRing = y === 54 || y === 66 || y === 78 || y === 90 || y === 102 || y === 109;
    const isCrown = y >= 112;

    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) continue; // Keep central flue 100% open air!
        const dist = Math.hypot(dx, dz);
        if (dist > rOut + 0.25) continue;
        if (y >= 113 && (Math.abs(dx) + Math.abs(dz)) % 2 === 1) continue;
        const col = isCrown ? P.brass : isCopperRing ? P.copperBright : P.ironHullDark;
        clampBox(g, STACK_X + dx, y, STACK_Z + dz, STACK_X + dx, y, STACK_Z + dz, col, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 4. FORWARD GRAPPLING CRANE BOOM & FOREDECK WINCH DRUM (z = 12..56)
  // =========================================================================
  // Heavy riveted iron winch drum frame bolted to foredeck (x = 37..59, z = 45..54, y = 22..33)
  clampBox(g, 37, 22, 46, 40, 32, 53, P.ironHullDark, 'forged_metal');
  clampBox(g, 56, 22, 46, 59, 32, 53, P.ironHullDark, 'forged_metal');
  // Coiled hawser winch drum cylinder & bronze ratchet gear
  clampBox(g, 41, 24, 47, 55, 30, 51, P.hempCable);
  clampBox(g, 40, 23, 46, 41, 31, 52, P.brass, 'forged_metal');
  clampBox(g, 55, 23, 46, 56, 31, 52, P.brass, 'forged_metal');
  clampBox(g, 35, 26, 48, 61, 28, 50, P.ironDark, 'forged_metal');

  // Turntabled copper-ringed crane kingpost pedestal (x = 43..53, z = 35..44, y = 22..44)
  clampBox(g, 43, 22, 35, 53, 28, 44, P.ironHullMid, 'forged_metal');
  clampBox(g, 42, 28, 34, 54, 30, 45, P.copperBright, 'forged_metal');
  clampBox(g, 45, 31, 37, 51, 44, 42, P.ironHullDark, 'forged_metal');

  // Twin-truss angled grappling crane boom reaching out over the bow (z = 40, y = 37 -> z = 12, y = 66)
  addBeam(g, [45, 37, 40], [46, 66, 12], 1, P.ironHullMid, 'forged_metal');
  addBeam(g, [51, 37, 40], [50, 66, 12], 1, P.ironHullMid, 'forged_metal');
  // Copper cross-rungs along the crane boom lattice
  for (let s = 1; s <= 5; s += 1) {
    const t = s / 6;
    const by = Math.round(37 + 29 * t);
    const bz = Math.round(40 - 28 * t);
    clampBox(g, 45, by, bz, 51, by + 1, bz, P.copperMidFlat, 'forged_metal');
  }
  // Upper tension stay cable from winch frame up to crane boom tip
  addBeam(g, [CX, 44, 40], [CX, 66, 14], 0, P.hempCable);
  // Boom tip bronze pulley sheave & vertical hoist chain descending to 3-prong grappling claw
  clampBox(g, 46, 64, 11, 50, 68, 14, P.brass, 'forged_metal');
  clampBox(g, CX, 43, 13, CX, 64, 13, P.ironDark, 'forged_metal');
  // 3-prong forged-iron grappling claw suspended cleanly above bow (y = 36..43, z = 11..15)
  clampBox(g, CX - 1, 40, 12, CX + 1, 43, 14, P.brass, 'forged_metal');
  for (const [dx, dz] of [[-3, 0], [3, 0], [0, -3]]) {
    clampBox(g, CX + dx, 37, 13 + dz, CX + Math.sign(dx), 40, 13 + Math.sign(dz), P.ironLight, 'forged_metal');
    clampBox(g, CX + dx, 36, 13 + dz, CX + dx, 38, 13 + dz, P.copperBright, 'forged_metal');
  }

  // =========================================================================
  // 5. ARMORED ENGINE CASEMATE & CONNING WHEELHOUSE WITH VISION SLITS
  // =========================================================================
  // Lower beveled armored engine casemate (x = 30..66, z = 104..138, y = 22..49)
  clampBox(g, 30, 22, 104, 66, 48, 138, P.ironHullMid, 'forged_metal');
  g.clearBox(33, 23, 107, 63, 46, 135);
  // Copper armor belt & corner pilasters on lower casemate
  clampBox(g, 29, 47, 103, 67, 49, 139, P.copperMidFlat, 'forged_metal');
  for (const px of [30, 65]) {
    for (const pz of [104, 137]) {
      clampBox(g, px, 22, pz, px + 1, 49, pz + 1, P.ironDark, 'forged_metal');
    }
  }
  // Armored portholes on port & starboard casemate walls
  for (const wz of [114, 128]) {
    for (const [wx, face, sign] of [[30, 'left', -1], [66, 'right', 1]]) {
      g.clearBox(wx - 1, 32, wz - 3, wx + 1, 38, wz + 3);
      clampBox(g, wx - sign * 2, 32, wz - 3, wx - sign * 2, 38, wz + 3, P.slitGlow, 'emissive_glass');
      clampBox(g, wx, 31, wz - 4, wx, 31, wz + 4, P.brass, 'forged_metal');
      clampBox(g, wx, 39, wz - 4, wx, 39, wz + 4, P.brass, 'forged_metal');
      glassSpecs.push({
        face,
        plane: wx,
        u: wz,
        v: 35,
        d: -0.5,
        size: [r3(6 * VOXEL_SIZE), r3(6 * VOXEL_SIZE)],
        tint: 0xffd580,
      });
    }
  }
  // Aft armored engine hatchway (z = 138) + iron ladder ascending to conning wheelhouse
  g.clearBox(43, 22, 135, 53, 40, 139);
  clampBox(g, 42, 22, 138, 42, 41, 139, P.brass, 'forged_metal');
  clampBox(g, 54, 22, 138, 54, 41, 139, P.brass, 'forged_metal');
  clampBox(g, 42, 41, 138, 54, 42, 139, P.copperBright, 'forged_metal');

  // Upper Armored Conning Wheelhouse with Narrow Vision Slits (x = 35..61, z = 107..134, y = 50..72)
  clampBox(g, 35, 50, 107, 61, 71, 134, P.ironHullDark, 'forged_metal');
  g.clearBox(38, 51, 110, 58, 69, 131);
  // Narrow armored horizontal viewing slits (y = 60..64) with projecting iron brow visors & warm amber glow!
  // Front (-Z) vision slit
  g.clearBox(38, 60, 106, 58, 64, 110);
  clampBox(g, 38, 60, 110, 58, 64, 110, P.slitGlow, 'emissive_glass');
  clampBox(g, 36, 65, 105, 60, 66, 108, P.copperBright, 'forged_metal');
  clampBox(g, 36, 59, 106, 60, 59, 108, P.brass, 'forged_metal');
  for (const mx of [45, 51]) clampBox(g, mx, 60, 107, mx, 64, 108, P.ironDark, 'forged_metal');
  glassSpecs.push({
    face: 'rear',
    plane: 107,
    u: CX,
    v: 62,
    d: -0.5,
    size: [r3(20 * VOXEL_SIZE), r3(4 * VOXEL_SIZE)],
    tint: 0xffd580,
  });
  // Port & Starboard armored vision slits
  for (const [wx, face, sign] of [[35, 'left', -1], [61, 'right', 1]]) {
    g.clearBox(wx - 1, 60, 111, wx + 1, 64, 129);
    clampBox(g, wx - sign * 2, 60, 111, wx - sign * 2, 64, 129, P.slitGlow, 'emissive_glass');
    clampBox(g, wx + sign, 65, 110, wx, 66, 130, P.copperBright, 'forged_metal');
    glassSpecs.push({
      face,
      plane: wx,
      u: 120,
      v: 62,
      d: -0.5,
      size: [r3(18 * VOXEL_SIZE), r3(4 * VOXEL_SIZE)],
      tint: 0xffd580,
    });
  }
  // Stepped beveled iron wheelhouse roof & bronze signal searchlight (y = 71..80)
  clampBox(g, 33, 71, 105, 63, 72, 136, P.copperMidFlat, 'forged_metal');
  clampBox(g, 36, 73, 108, 60, 74, 133, P.ironHullMid, 'forged_metal');
  clampBox(g, 40, 75, 112, 56, 76, 129, P.ironHullDark, 'forged_metal');
  // Roof-mounted bronze signal lantern
  clampBox(g, CX - 2, 77, 113, CX + 2, 80, 117, P.slitGlow, 'emissive_glass');
  clampBox(g, CX - 3, 81, 112, CX + 3, 81, 118, P.brass, 'forged_metal');

  // =========================================================================
  // 6. OPEN STERN IRON COAL BUNKER & GUILD ENSIGN PENNANT (z = 140..176)
  // =========================================================================
  // Heavy riveted iron coal bunker walls (x = 31..65, z = 142..168, y = 22..34)
  clampBox(g, 31, 22, 142, 65, 34, 168, P.ironHullDark, 'forged_metal');
  g.clearBox(33, 24, 144, 63, 35, 166);
  // Copper rim & vertical bracing ribs around the coal bunker
  clampBox(g, 30, 34, 141, 66, 35, 143, P.copperMidFlat, 'forged_metal');
  clampBox(g, 30, 34, 167, 66, 35, 169, P.copperMidFlat, 'forged_metal');
  clampBox(g, 30, 34, 141, 32, 35, 169, P.copperMidFlat, 'forged_metal');
  clampBox(g, 64, 34, 141, 66, 35, 169, P.copperMidFlat, 'forged_metal');
  for (const rz of [148, 155, 162]) {
    clampBox(g, 30, 22, rz, 31, 34, rz + 1, P.brass, 'forged_metal');
    clampBox(g, 65, 22, rz, 66, 34, rz + 1, P.brass, 'forged_metal');
  }
  // Sculpted heaped anthracite coal mound filling the stern bunker (y = 24..39)
  for (let z = 144; z <= 166; z += 1) {
    for (let x = 33; x <= 63; x += 1) {
      const dx = (x - CX) / 15;
      const dz = (z - 155) / 11;
      const dome = Math.max(0, 1 - (dx * dx + dz * dz) * 0.72);
      const lump = ((x * 5 + z * 7) % 3) - 1;
      const topY = Math.min(40, Math.max(25, Math.round(28 + dome * 11 + lump)));
      const col = (x + z) % 4 === 0 ? P.coalGloss : P.coalDark;
      clampBox(g, x, 24, z, x, topY, z, col);
    }
  }

  // Stern Copperanvil guild ensign mast & pennant (`clothParts`, `pin: 'left'`)
  clampBox(g, CX, 27, 174, CX, 58, 174, P.ironLight, 'forged_metal');
  clampBox(g, CX, 59, 174, CX, 60, 174, P.brassBright, 'forged_metal');
  clothSpecs.push({
    pos: [CX + 0.5, 53, 178],
    size: [0.68, 0.42],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.bannerCopper,
    pin: 'left',
    amplitude: 0.05,
  });

  // Re-assert 100% unobstructed hollow vertical chimney flue inside the ringed iron funnel!
  g.clearBox(STACK_X - 1, 32, STACK_Z - 1, STACK_X + 1, 118, STACK_Z + 1);

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        rotation: Object.freeze([0, side ? r4(Math.PI * 0.5) : 0, 0]),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.87),
      })
    )
  );

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec: ATOMIC_SPEC,
    facadePlan,
    interiorMeta,
    kineticMetadata: KINETIC_METADATA,
    facilities: FACILITIES,
    kineticParts: Object.freeze([]),
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export const build = buildHm02CopperanvilPaddlewheelIronclad;
export default buildHm02CopperanvilPaddlewheelIronclad;
