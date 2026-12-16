/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/hm_02_steam_paddlewheel_riverboat.js
 * Skill 15 Mastercraft vessel module (HM-02 Seat 2):
 * `c11_veh_steam_paddlewheel_riverboat` (蒸汽明轮船 / Steam Paddlewheel River Packet).
 *
 * Shallow-draft timber-and-iron steam river packet boat:
 * - Grounded at y = 0 on a flat-bottomed shallow-draft planked river hull with pointed bow,
 *   transom stern with twin rudders, iron-banded rubbing strakes, bow mooring bollards, and
 *   fore/aft cargo deck crates and barrels.
 * - Twin side paddlewheel sponsons housing slatted wooden paddlewheels on a transverse forged-iron
 *   drive shaft under arched louvered timber paddleboxes.
 * - Central riveted iron boiler casing with clean recessed unlit firebox, brass steam dome, and
 *   tall twin tapered iron smokestacks with flared crowns and TRUE unobstructed hollow vertical
 *   chimney flues (zero static fire or smoke voxels).
 * - Lower deckhouse and elevated glazed wheelhouse pilot cabin with interior helm wheel,
 *   hurricane deck railing, recessed glazing (`glassPanes`), and river-packet pennants (`clothParts`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_veh_steam_paddlewheel_riverboat';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.04m vehicles_ships_and_mechanisms V3 standard
const DIM_X = 96; // 3.84m beam across paddlewheel sponsons
const DIM_Y = 120; // 4.80m keel to smokestack crowns
const DIM_Z = 192; // 7.68m bow to stern

const CX = 48;
const CZ = 96;
const SHAFT_Y = 21;
const SHAFT_Z = 98;

export const facadePlan = Object.freeze({
  a: 10,
  b: 86,
  c: 14,
  d: 178,
  grade: 0,
  plate: 82,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..92 (cx = 48.5), z = 6..187 (cz = 97), y = 0..114 (minY = 0)
const NOMINAL_CX = 48;
const NOMINAL_CZ = 96;
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const FLUE_CHANNELS = Object.freeze([
  Object.freeze({
    id: 'port_boiler_smokestack_flue',
    kind: 'boiler_chimney_flue',
    axis: Object.freeze([0, 1, 0]),
    boundsVoxels: Object.freeze({ x0: 38, y0: 32, z0: 75, x1: 40, y1: 114, z1: 77 }),
    base: localNominal(39, 32, 76),
    outlet: localNominal(39, 114, 76),
    clearDiameterMeters: r3(3 * VOXEL_SIZE),
    unobstructed: true,
  }),
  Object.freeze({
    id: 'starboard_boiler_smokestack_flue',
    kind: 'boiler_chimney_flue',
    axis: Object.freeze([0, 1, 0]),
    boundsVoxels: Object.freeze({ x0: 56, y0: 32, z0: 75, x1: 58, y1: 114, z1: 77 }),
    base: localNominal(57, 32, 76),
    outlet: localNominal(57, 114, 76),
    clearDiameterMeters: r3(3 * VOXEL_SIZE),
    unobstructed: true,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(29 * VOXEL_SIZE), r3(27 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_cargo_and_boiler_deck',
      name: '主甲板锅炉与货运区',
      floor: 1,
      floorYMeters: r3(22 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 72, y0: 22, y1: 49, z0: 24, z1: 174 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_wheelhouse_pilot_cabin',
      name: '上层驾驶室舵楼',
      floor: 2,
      floorYMeters: r3(51 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 36, x1: 60, y0: 51, y1: 76, z0: 104, z1: 134 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'aft_hurricane_deck_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 42, x1: 54, y0: 22, y1: 51, z0: 156, z1: 168 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'aft_saloon_entry_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(10 * VOXEL_SIZE),
      clearHeightMeters: r3(20 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 43, x1: 53, y0: 22, y1: 42, z0: 152, z1: 156 }),
    }),
  ]),
  flueChannels: FLUE_CHANNELS,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '蒸汽明轮船',
  nameZh: '蒸汽明轮船',
  nameEn: 'Steam Paddlewheel River Packet',
  lore: '浅吃水木铁合构内河蒸汽明轮客货船，船体两侧装设拱顶明轮护罩与木板明轮，舯部立铆接铁制锅炉与双支喇叭口高烟囱，上建玻璃窗驾驶舵楼，船艏置系缆桩与货箱。',
  category: 'vessel',
  archetype: 'SeafaringVesselArchetypeBase',
  baseClass: 'SeafaringVesselArchetypeBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(88 * VOXEL_SIZE),
  footprintD: r3(182 * VOXEL_SIZE),
  totalHeightM: r3(115 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['maritime', 'riverboat', 'steam', 'paddlewheel', 'vessel', 'transport']),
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
      id: 'twin_side_paddlewheels',
      kind: 'side_paddlewheel_shaft',
      axis: Object.freeze([1, 0, 0]),
      pivot: localNominal(CX, SHAFT_Y, SHAFT_Z),
      radiusMeters: r3(17 * VOXEL_SIZE),
      bladeCount: 12,
      nominalRpm: 22,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze({
  paddlewheelAxis: Object.freeze([1, 0, 0]),
  paddlewheelPivot: localNominal(CX, SHAFT_Y, SHAFT_Z),
  portWheelCenter: localNominal(14, SHAFT_Y, SHAFT_Z),
  starboardWheelCenter: localNominal(82, SHAFT_Y, SHAFT_Z),
  wheelRadiusMeters: r3(17 * VOXEL_SIZE),
  bladeCount: 12,
  nominalRpm: 22,
  steamDriven: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'riveted_iron_boiler_firebox',
      type: 'steam_boiler_hearth',
      position: localNominal(CX, 26, 75),
      flueChannelIds: Object.freeze(['port_boiler_smokestack_flue', 'starboard_boiler_smokestack_flue']),
      unlitStaticGeometry: true,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'twin_side_paddlewheels',
      type: 'paddlewheel_drive',
      axis: Object.freeze([1, 0, 0]),
      pivot: localNominal(CX, SHAFT_Y, SHAFT_Z),
      gearRatio: 1.0,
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

// Shallow-draft river packet hull half-beam profile along Z (z = 6 bow -> z = 186 stern)
function hullHalfBeam(z, y) {
  let baseHalf = 25;
  if (z < 52) {
    // Sleek pointed river-packet bow taper
    const t = Math.max(0, (z - 6) / 46);
    baseHalf = 2 + 23 * Math.pow(t, 0.72);
  } else if (z > 152) {
    // Gently rounded stern transom taper
    const t = Math.max(0, (186 - z) / 34);
    baseHalf = 11 + 14 * Math.pow(t, 0.6);
  }
  // Slight hull flare from flat keel (y = 0) up to main deck sheer (y = 20)
  const flare = y < 8 ? -Math.round((8 - y) * 0.45) : Math.round((y - 8) * 0.14);
  return Math.max(1, Math.round(baseHalf + flare));
}

// Slatted wooden side paddlewheel with twin iron rims, 8 spokes, and 12 paddle blades
function addSidePaddlewheel(g, x0, x1, P) {
  const wheelR = 17;
  const xMid = Math.round((x0 + x1) * 0.5);
  // Twin iron spoked wheel rings near inner and outer wheel faces
  for (const rx of [x0 + 1, x1 - 1]) {
    for (let dy = -wheelR; dy <= wheelR; dy += 1) {
      for (let dz = -wheelR; dz <= wheelR; dz += 1) {
        const dist = Math.hypot(dy, dz);
        const isRim = dist >= wheelR - 1.6 && dist <= wheelR;
        const isInnerRing = dist >= 9.2 && dist <= 10.6;
        const isHub = dist <= 3.2;
        const isSpoke =
          !isHub &&
          dist < wheelR - 1 &&
          (Math.abs(dy) <= 0.7 || Math.abs(dz) <= 0.7 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 0.8);
        if (!isRim && !isInnerRing && !isHub && !isSpoke) continue;
        clampBox(g, rx, SHAFT_Y + dy, SHAFT_Z + dz, rx, SHAFT_Y + dy, SHAFT_Z + dz, isHub ? P.bronze : P.ironDark, 'forged_metal');
      }
    }
  }
  // 12 horizontal slatted wooden paddle blades bolted across x0..x1
  const BLADES = 12;
  for (let b = 0; b < BLADES; b += 1) {
    const ang = (b * Math.PI * 2) / BLADES;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let r = wheelR - 4; r <= wheelR; r += 1) {
      const py = Math.round(SHAFT_Y + sinA * r);
      const pz = Math.round(SHAFT_Z + cosA * r);
      clampBox(g, x0, py, pz, x1, py, pz, b % 2 === 0 ? P.paddleRed : P.oakTrim);
    }
  }
  // Hub collar
  clampBox(g, xMid - 2, SHAFT_Y - 2, SHAFT_Z - 2, xMid + 2, SHAFT_Y + 2, SHAFT_Z + 2, P.bronze, 'forged_metal');
}

// Arched timber paddlebox housing covering the upper half of a side paddlewheel
function addPaddlebox(g, x0, x1, isPort, P) {
  const boxR = 20;
  const xOuter = isPort ? x0 - 1 : x1 + 1;
  const xInner = isPort ? x1 + 1 : x0 - 1;
  for (let dz = -boxR; dz <= boxR; dz += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, boxR * boxR - dz * dz)));
    const yTop = SHAFT_Y + h;
    // Arched roof shell of paddlebox (y >= SHAFT_Y)
    clampBox(g, x0 - 1, Math.max(SHAFT_Y, yTop - 2), SHAFT_Z + dz, x1 + 1, yTop, SHAFT_Z + dz, P.hullCream);
    // Decorative vermilion trim molding on the outer rim
    clampBox(g, xOuter, Math.max(SHAFT_Y, yTop - 1), SHAFT_Z + dz, xOuter, yTop + 1, SHAFT_Z + dz, P.trimRed);
    // Louvered sunburst outer wheel-box cheek wall above y = SHAFT_Y + 2
    for (let y = SHAFT_Y + 3; y <= yTop - 2; y += 1) {
      const dy = y - SHAFT_Y;
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const isRay = Math.abs(Math.sin(ang * 6)) < 0.25;
      const isMedallion = dist <= 5;
      if (isMedallion) {
        clampBox(g, xOuter, y, SHAFT_Z + dz, xOuter, y, SHAFT_Z + dz, P.bronze, 'forged_metal');
      } else if (isRay || dist > boxR - 3) {
        clampBox(g, xOuter, y, SHAFT_Z + dz, xOuter, y, SHAFT_Z + dz, isRay ? P.oakTrim : P.hullCream);
      } else {
        clampBox(g, xOuter, y, SHAFT_Z + dz, xOuter, y, SHAFT_Z + dz, P.ironMid, 'forged_metal');
      }
    }
    // Inner cheek wall against main hull
    clampBox(g, xInner, SHAFT_Y + 2, SHAFT_Z + dz, xInner, yTop - 1, SHAFT_Z + dz, P.hullCream);
  }
}

// Tapered riveted iron smokestack with flared crown and TRUE unobstructed hollow vertical flue!
function addSmokestack(g, sx, sz, P) {
  for (let y = 44; y <= 114; y += 1) {
    let rOut = 5;
    if (y >= 74 && y <= 105) rOut = 4;
    if (y >= 106 && y <= 110) rOut = 5;
    if (y >= 111) rOut = 6;
    const isBand = y === 54 || y === 72 || y === 92 || y === 106;
    const isCrownTip = y >= 112;

    for (let dx = -rOut; dx <= rOut; dx += 1) {
      for (let dz = -rOut; dz <= rOut; dz += 1) {
        const dist = Math.hypot(dx, dz);
        // Keep central 3x3 flue bore (|dx| <= 1 && |dz| <= 1) 100% hollow & unobstructed!
        if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) continue;
        if (dist > rOut + 0.25) continue;
        // Notched crenellated crown teeth at very top (y = 113..114)
        if (y >= 113 && ((Math.abs(dx) + Math.abs(dz)) % 2 === 1)) continue;
        const col = isCrownTip ? P.trimRed : isBand ? P.bronze : P.ironStack;
        clampBox(g, sx + dx, y, sz + dz, sx + dx, y, sz + dz, col, 'forged_metal');
      }
    }
  }
}

export function buildHm02SteamPaddlewheelRiverboat(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    keelTar: coarsePaint('timber', 0x352c26, 4),
    hullDark: coarsePaint('timber', 0x4f3827, 4),
    oakBody: coarsePaint('timber', 0x785437, 4),
    oakTrim: 0x946b47,
    oakLight: 0xb0845c,
    deckPlank: coarsePaint('timber', 0x9c7b58, 4),
    deckGroove: 0x6b5139,
    hullCream: coarsePaint('plaster', 0xe5dfd0, 4),
    hullCreamFlat: 0xe5dfd0,
    trimRed: 0x9c3329,
    paddleRed: 0xb33d30,
    roofSlate: coarsePaint('tile', 0x454e56, 4),
    roofTrim: 0x6a737a,
    ironDark: 0x2a3036,
    ironMid: 0x3f474f,
    ironStack: coarsePaint('metal', 0x323940, 4),
    bronze: 0xc29545,
    bronzeBright: 0xdfb45c,
    crateLight: 0xaa8558,
    crateDark: 0x7d5d3b,
    hempRope: 0xc4a875,
    cabinGlow: 0xffe49c,
    pennantBlue: 0x2a5478,
    pennantCrimson: 0x993028,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SHALLOW-DRAFT PLANKED HULL, BULWARKS, SPONSONS & TWIN RUDDERS (y = 0..26)
  // =========================================================================
  for (let z = 6; z <= 186; z += 1) {
    // Grounded flat river-packet keel at y = 0..20
    for (let y = 0; y <= 20; y += 1) {
      // Gently swept stempost at very front bow (z = 6..18)
      if (z < 18 && y < Math.floor((18 - z) * 0.45)) continue;
      // Gently swept stern overhang (z = 176..186)
      if (z > 176 && y < Math.floor((z - 176) * 0.5)) continue;
      const hb = hullHalfBeam(z, y);
      const isLower = y <= 8;
      const isRubRail = y === 13 || y === 19;
      const isDeck = y === 20;
      if (isDeck) {
        const deckCol = z % 4 === 0 ? P.deckGroove : P.deckPlank;
        clampBox(g, CX - hb, y, z, CX + hb, y, z, deckCol);
      } else if (y <= 3 || z < 16 || z > 176) {
        clampBox(g, CX - hb, y, z, CX + hb, y, z, isLower ? P.keelTar : P.oakBody);
      } else {
        // Hollow interior bilge for lighter vertex count, thick 3-voxel hull planking
        clampBox(g, CX - hb, y, z, CX - hb + 2, y, z, isRubRail ? P.ironDark : isLower ? P.keelTar : P.oakBody, isRubRail ? 'forged_metal' : 1);
        clampBox(g, CX + hb - 2, y, z, CX + hb, y, z, isRubRail ? P.ironDark : isLower ? P.keelTar : P.oakBody, isRubRail ? 'forged_metal' : 1);
      }
    }

    // Ivory-cream gunwale bulwark railing around bow & stern decks (y = 21..26)
    const hbTop = hullHalfBeam(z, 20);
    const inSponsonGap = z >= 76 && z <= 120;
    if (!inSponsonGap) {
      clampBox(g, CX - hbTop, 21, z, CX - hbTop + 1, 25, z, P.hullCreamFlat);
      clampBox(g, CX + hbTop - 1, 21, z, CX + hbTop, 25, z, P.hullCreamFlat);
      clampBox(g, CX - hbTop, 26, z, CX - hbTop + 1, 26, z, P.oakTrim);
      clampBox(g, CX + hbTop - 1, 26, z, CX + hbTop, 26, z, P.oakTrim);
    }
  }
  // Stern transom rail & twin articulated timber rudders (z = 185..188)
  clampBox(g, CX - 12, 21, 185, CX + 12, 26, 186, P.hullCreamFlat);
  clampBox(g, CX - 12, 26, 185, CX + 12, 26, 186, P.oakTrim);
  for (const rx of [CX - 6, CX + 6]) {
    clampBox(g, rx, 2, 184, rx + 1, 18, 187, P.hullDark);
    clampBox(g, rx, 7, 184, rx + 1, 8, 186, P.ironDark, 'forged_metal');
    clampBox(g, rx, 14, 184, rx + 1, 15, 186, P.ironDark, 'forged_metal');
  }

  // Projecting triangular/flared timber sponson guards flanking the paddlewheels (z = 62..134, y = 16..20)
  for (let z = 62; z <= 134; z += 1) {
    const dist = Math.abs(z - SHAFT_Z);
    const proj = dist <= 22 ? 18 : Math.max(0, Math.round(18 * (1 - (dist - 22) / 14)));
    if (proj <= 0) continue;
    // Port sponson beam & deck walk
    clampBox(g, CX - 26 - proj, 17, z, CX - 25, 19, z, P.oakBody);
    clampBox(g, CX - 26 - proj, 20, z, CX - 25, 20, z, P.deckPlank);
    // Starboard sponson beam & deck walk
    clampBox(g, CX + 25, 17, z, CX + 26 + proj, 19, z, P.oakBody);
    clampBox(g, CX + 25, 20, z, CX + 26 + proj, 20, z, P.deckPlank);
  }
  // Carve open paddlewheel wells inside the port & starboard sponsons so paddle blades dip freely!
  g.clearBox(6, 16, 77, 22, 22, 119);
  g.clearBox(74, 16, 77, 90, 22, 119);

  // =========================================================================
  // 2. TWIN SIDE PADDLEWHEELS, MAIN SHAFT & ARCHED PADDLEBOX HOUSINGS
  // =========================================================================
  // Transverse forged-iron paddlewheel drive shaft spanning full beam (x = 5..91, y = 20..22, z = 97..99)
  clampBox(g, 5, SHAFT_Y - 1, SHAFT_Z - 1, 91, SHAFT_Y + 1, SHAFT_Z + 1, P.ironDark, 'forged_metal');

  // Port paddlewheel (x = 9..20) & Starboard paddlewheel (x = 76..87)
  addSidePaddlewheel(g, 9, 20, P);
  addSidePaddlewheel(g, 76, 87, P);

  // Arched louvered timber paddlebox housings over both wheels
  addPaddlebox(g, 9, 20, true, P);
  addPaddlebox(g, 76, 87, false, P);

  // =========================================================================
  // 3. CENTRAL RIVETED IRON BOILER CASING & TWIN HOLLOW SMOKESTACKS
  // =========================================================================
  // Heavy horizontal riveted iron boiler casing (x = 34..62, z = 66..102, y = 21..44)
  clampBox(g, 34, 21, 66, 62, 39, 102, P.ironStack, 'forged_metal');
  clampBox(g, 36, 40, 67, 60, 42, 101, P.ironDark, 'forged_metal');
  clampBox(g, 39, 43, 68, 57, 44, 100, P.ironMid, 'forged_metal');
  // Riveted bronze/iron boiler bands wrapping the casing
  for (const bz of [70, 80, 90, 99]) {
    clampBox(g, 33, 22, bz, 63, 40, bz + 1, P.bronze, 'forged_metal');
  }
  // Clean recessed unlit boiler firebox chamber on front face (z = 66..78, y = 23..32) — ZERO fire/smoke!
  g.clearBox(40, 23, 66, 56, 32, 79);
  clampBox(g, 39, 22, 65, 57, 23, 66, P.bronze, 'forged_metal');
  clampBox(g, 39, 32, 65, 57, 33, 66, P.bronze, 'forged_metal');
  // Hinged iron firebox grate bars (open airflow, unlit)
  for (const gx of [43, 48, 53]) {
    clampBox(g, gx, 23, 67, gx, 31, 67, P.ironDark, 'forged_metal');
  }
  // Brass steam dome & pressure whistle atop boiler (z = 88..94, y = 45..52)
  clampBox(g, 44, 45, 88, 52, 50, 94, P.bronze, 'forged_metal');
  clampBox(g, 45, 51, 89, 51, 52, 93, P.bronzeBright, 'forged_metal');
  clampBox(g, 48, 53, 91, 48, 57, 91, P.bronzeBright, 'forged_metal');

  // Tall twin tapered iron smokestacks with flared crowns (port x = 39, starboard x = 57, z = 76)
  addSmokestack(g, 39, 76, P);
  addSmokestack(g, 57, 76, P);
  // Iron tie-rod bridge & bronze river-line medallion linking the twin smokestacks (y = 84..86)
  clampBox(g, 43, 85, 76, 53, 86, 76, P.ironDark, 'forged_metal');
  clampBox(g, 46, 83, 75, 50, 88, 77, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 4. LOWER DECKHOUSE SALOON & UPPER GLAZED WHEELHOUSE PILOT CABIN
  // =========================================================================
  // Lower deckhouse walls (x = 29..67, z = 104..154, y = 21..49)
  clampBox(g, 29, 21, 104, 67, 49, 154, P.hullCream);
  // Carve hollow interior saloon cabin
  g.clearBox(32, 22, 107, 64, 47, 151);
  // Mahogany corner pilasters & red trim belt
  for (const px of [29, 66]) {
    for (const pz of [104, 153]) {
      clampBox(g, px, 21, pz, px + 1, 49, pz + 1, P.oakTrim);
    }
  }
  clampBox(g, 28, 48, 103, 68, 50, 155, P.oakTrim);
  clampBox(g, 27, 50, 102, 69, 51, 156, P.deckPlank);

  // Recessed glazed saloon windows along port & starboard deckhouse walls
  for (const wz of [116, 130, 144]) {
    for (const [wx, face, sign] of [[29, 'left', -1], [67, 'right', 1]]) {
      g.clearBox(wx - 1, 31, wz - 4, wx + 1, 42, wz + 4);
      clampBox(g, wx - sign * 2, 31, wz - 4, wx - sign * 2, 42, wz + 4, P.cabinGlow, 'emissive_glass');
      clampBox(g, wx, 30, wz - 5, wx, 30, wz + 5, P.trimRed);
      clampBox(g, wx, 43, wz - 5, wx, 43, wz + 5, P.trimRed);
      clampBox(g, wx, 31, wz, wx, 42, wz, P.oakTrim);
      glassSpecs.push({
        face,
        plane: wx,
        u: wz,
        v: 36.5,
        d: -0.6,
        size: [r3(8 * VOXEL_SIZE), r3(11 * VOXEL_SIZE)],
        tint: 0xffe49e,
      });
    }
  }
  // Aft saloon entry doorway (z = 154, x = 43..53, y = 22..42)
  g.clearBox(43, 22, 151, 53, 42, 155);
  clampBox(g, 42, 22, 154, 42, 43, 155, P.oakTrim);
  clampBox(g, 54, 22, 154, 54, 43, 155, P.oakTrim);
  clampBox(g, 42, 43, 154, 54, 44, 155, P.trimRed);

  // Hurricane deck railing surrounding the upper deck (x = 28..68, z = 103..155, y = 52..60)
  for (let x = 28; x <= 68; x += 4) {
    clampBox(g, x, 52, 103, x, 59, 103, P.hullCreamFlat);
    if (x < 42 || x > 54) clampBox(g, x, 52, 155, x, 59, 155, P.hullCreamFlat);
  }
  for (let z = 103; z <= 155; z += 4) {
    clampBox(g, 28, 52, z, 28, 59, z, P.hullCreamFlat);
    clampBox(g, 68, 52, z, 68, 59, z, P.hullCreamFlat);
  }
  clampBox(g, 28, 60, 103, 68, 60, 104, P.oakTrim);
  clampBox(g, 28, 60, 154, 41, 60, 155, P.oakTrim);
  clampBox(g, 55, 60, 154, 68, 60, 155, P.oakTrim);
  clampBox(g, 28, 60, 103, 29, 60, 155, P.oakTrim);
  clampBox(g, 67, 60, 103, 68, 60, 155, P.oakTrim);

  // Aft exterior timber companionway staircase from main deck (y = 22) up to hurricane deck (y = 51)
  for (let step = 0; step < 14; step += 1) {
    const sy = 22 + step * 2;
    const sz = 169 - step;
    clampBox(g, 44, sy, sz, 52, sy + 1, sz + 1, P.oakTrim);
  }
  clampBox(g, 43, 22, 156, 43, 52, 170, P.oakDark);
  clampBox(g, 53, 22, 156, 53, 52, 170, P.oakDark);

  // Upper Wheelhouse Pilot Cabin (x = 34..62, z = 104..136, y = 51..78)
  clampBox(g, 34, 51, 104, 62, 77, 136, P.hullCream);
  g.clearBox(36, 52, 106, 60, 76, 134);
  // Wide panoramic glazed wheelhouse windows on front (-Z), left (-X), right (+X), rear (+Z)
  g.clearBox(37, 61, 103, 59, 73, 106);
  clampBox(g, 37, 61, 106, 59, 73, 106, P.cabinGlow, 'emissive_glass');
  for (const mx of [44, 52]) clampBox(g, mx, 61, 104, mx, 73, 105, P.oakTrim);
  glassSpecs.push({
    face: 'rear',
    plane: 104,
    u: CX,
    v: 67,
    d: -0.6,
    size: [r3(22 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)],
    tint: 0xffe6a3,
  });

  for (const [wx, face] of [[34, 'left'], [62, 'right']]) {
    g.clearBox(wx - 1, 61, 108, wx + 1, 73, 132);
    for (const mz of [116, 124]) clampBox(g, wx, 61, mz, wx, 73, mz, P.oakTrim);
    glassSpecs.push({
      face,
      plane: wx,
      u: 120,
      v: 67,
      d: -0.6,
      size: [r3(24 * VOXEL_SIZE), r3(12 * VOXEL_SIZE)],
      tint: 0xffe6a3,
    });
  }
  // Carved wooden ship's helm wheel visible inside the pilot house (z = 110)
  clampBox(g, CX - 1, 52, 111, CX + 1, 61, 112, P.oakDark);
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180;
    const hx = Math.round(CX + Math.cos(rad) * 4);
    const hy = Math.round(62 + Math.sin(rad) * 4);
    clampBox(g, hx, hy, 110, hx, hy, 110, P.bronze, 'forged_metal');
  }

  // Overhanging bracketed slate-shingled wheelhouse roof (y = 77..84) + roof signal lantern
  clampBox(g, 31, 77, 101, 65, 78, 139, P.trimRed);
  clampBox(g, 32, 79, 102, 64, 80, 138, P.roofSlate);
  clampBox(g, 35, 81, 105, 61, 82, 135, P.roofSlate);
  clampBox(g, 39, 83, 109, 57, 84, 131, P.roofTrim);
  // Roof bronze pilot lantern beacon
  clampBox(g, CX - 2, 85, 112, CX + 2, 89, 116, P.cabinGlow, 'emissive_glass');
  clampBox(g, CX - 3, 90, 111, CX + 3, 91, 117, P.bronze, 'forged_metal');
  clampBox(g, CX, 92, 114, CX, 94, 114, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 5. BOW MOORING BOLLARD, CARGO DECK CRATES & STREAMING PENNANTS
  // =========================================================================
  // Heavy bow twin-horn iron mooring bollard & jackstaff (z = 16..24)
  clampBox(g, CX - 4, 21, 19, CX + 4, 22, 23, P.ironDark, 'forged_metal');
  clampBox(g, CX - 3, 23, 20, CX - 2, 27, 22, P.ironDark, 'forged_metal');
  clampBox(g, CX + 2, 23, 20, CX + 3, 27, 22, P.ironDark, 'forged_metal');
  clampBox(g, CX - 4, 25, 21, CX + 4, 26, 21, P.bronze, 'forged_metal');
  // Coiled bow mooring hawser line
  clampBox(g, CX - 9, 21, 24, CX - 4, 23, 29, P.hempRope);
  g.clearBox(CX - 7, 22, 26, CX - 6, 24, 27);

  // Bow jackstaff & stern ensign staff with fluttering river-packet pennants (`clothParts`)
  clampBox(g, CX, 21, 11, CX, 46, 11, P.oakTrim);
  clampBox(g, CX, 47, 11, CX, 48, 11, P.bronzeBright, 'forged_metal');
  clothSpecs.push({
    pos: [CX + 0.5, 42, 16],
    size: [0.58, 0.34],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.pennantBlue,
    pin: 'left',
    amplitude: 0.045,
  });

  clampBox(g, CX, 26, 184, CX, 56, 184, P.oakTrim);
  clampBox(g, CX, 57, 184, CX, 58, 184, P.bronzeBright, 'forged_metal');
  clothSpecs.push({
    pos: [CX + 0.5, 51, 188],
    size: [0.72, 0.42],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.pennantCrimson,
    pin: 'left',
    amplitude: 0.055,
  });

  // Fore cargo deck strapped timber crates & barrels (z = 34..58)
  for (const [cx0, cz0, w, h] of [
    [32, 36, 9, 9],
    [34, 48, 8, 8],
    [55, 38, 10, 9],
    [56, 50, 8, 7],
  ]) {
    clampBox(g, cx0, 21, cz0, cx0 + w, 21 + h, cz0 + w, P.crateDark);
    clampBox(g, cx0 + 1, 22, cz0 + 1, cx0 + w - 1, 20 + h, cz0 + w - 1, P.crateLight);
    clampBox(g, cx0, 21 + Math.floor(h * 0.5), cz0, cx0 + w, 21 + Math.floor(h * 0.5), cz0 + w, P.ironDark, 'forged_metal');
  }
  // Stacked unlit boiler cordwood logs on foredeck port side (x = 44..52, z = 54..62)
  for (let lz = 54; lz <= 60; lz += 2) {
    clampBox(g, 44, 21, lz, 52, 22, lz + 1, P.oakBody);
    clampBox(g, 45, 23, lz, 51, 24, lz + 1, P.oakTrim);
  }

  // Re-assert 100% unobstructed hollow vertical chimney flues inside BOTH iron smokestacks!
  g.clearBox(38, 32, 75, 40, 118, 77);
  g.clearBox(56, 32, 75, 58, 118, 77);

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.91),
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

export const build = buildHm02SteamPaddlewheelRiverboat;
export default buildHm02SteamPaddlewheelRiverboat;
