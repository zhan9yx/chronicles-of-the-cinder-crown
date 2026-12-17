/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/p3a_steam_paddlewheel_riverboat.js
 * Phase 3 Wave P3A06 HM Hearth & Vessel rework (neon01):
 * `c11_veh_steam_paddlewheel_riverboat` (蒸汽明轮船 / Steam Paddlewheel River Packet).
 *
 * Shallow-draft timber-and-iron steam river packet boat grounded at y = 0:
 * - Flat-bottomed shallow-draft planked hull with pointed bow, transom stern, twin rudders,
 *   sponson guards, slatted wooden side paddlewheels, and arched louvered paddleboxes.
 * - Riveted iron central boiler with vivid `emissive_lamp` glowing coal firebox behind iron
 *   grate bars, glowing saloon/wheelhouse cabin lights, roof signal lantern, and bow/stern
 *   navigation lanterns (thick >= 2x2x2 cores visible across LOD0/LOD1 under nocturnal moonlight).
 * - Tall twin tapered iron smokestacks with unobstructed hollow vertical flues (`interiorMeta.flueChannels`
 *   and `facilities.hearths`).
 * - Four billowing `clothParts` (bow pennant, stern ensign, port & starboard hurricane-deck awning
 *   valances) with bold wind amplitude (`0.15..0.20`) retained unconditionally in LOD0 and LOD1.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_veh_steam_paddlewheel_riverboat';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04;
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
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'riveted_iron_boiler_firebox',
      type: 'steam_boiler_hearth',
      position: localNominal(CX, 26, 72),
      flueChannelIds: Object.freeze(['port_boiler_smokestack_flue', 'starboard_boiler_smokestack_flue']),
      flueTopPos: localNominal(39, 114, 76),
      flueTopPositions: Object.freeze([
        localNominal(39, 114, 76),
        localNominal(57, 114, 76),
      ]),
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

export const machineSpec = Object.freeze({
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

export const kineticMetadata = Object.freeze({
  paddlewheelAxis: Object.freeze([1, 0, 0]),
  paddlewheelPivot: localNominal(CX, SHAFT_Y, SHAFT_Z),
  portWheelCenter: localNominal(14, SHAFT_Y, SHAFT_Z),
  starboardWheelCenter: localNominal(82, SHAFT_Y, SHAFT_Z),
  wheelRadiusMeters: r3(17 * VOXEL_SIZE),
  bladeCount: 12,
  nominalRpm: 22,
  steamDriven: true,
});

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '蒸汽明轮船',
  nameZh: '蒸汽明轮船',
  nameEn: 'Steam Paddlewheel River Packet',
  lore: '浅吃水木铁合构内河蒸汽明轮客货船，舯部铆接锅炉炉膛炭火炽红，直通双支高耸铁烟囱，两侧拱顶明轮与舵楼舱灯在夜色下清晰可辨，艏艉双旗与上甲板布幔迎风猎猎。',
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'matte_voxel') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 8) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function hullHalfBeam(z, y) {
  let baseHalf = 25;
  if (z < 52) {
    const t = Math.max(0, (z - 6) / 46);
    baseHalf = 2 + 23 * Math.pow(t, 0.72);
  } else if (z > 152) {
    const t = Math.max(0, (186 - z) / 34);
    baseHalf = 11 + 14 * Math.pow(t, 0.6);
  }
  const flare = y < 8 ? -Math.round((8 - y) * 0.45) : Math.round((y - 8) * 0.14);
  return Math.max(1, Math.round(baseHalf + flare));
}

function addSidePaddlewheel(g, x0, x1, P) {
  const wheelR = 17;
  const xMid = Math.round((x0 + x1) * 0.5);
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
        clampBox(
          g,
          rx,
          SHAFT_Y + dy,
          SHAFT_Z + dz,
          rx,
          SHAFT_Y + dy,
          SHAFT_Z + dz,
          isHub ? P.bronze : P.ironDark,
          'forged_metal'
        );
      }
    }
  }
  const BLADES = 12;
  for (let b = 0; b < BLADES; b += 1) {
    const ang = (b * Math.PI * 2) / BLADES;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let r = wheelR - 4; r <= wheelR; r += 1) {
      const py = Math.round(SHAFT_Y + sinA * r);
      const pz = Math.round(SHAFT_Z + cosA * r);
      clampBox(g, x0, py, pz, x1, py, pz, b % 2 === 0 ? P.paddleRed : P.oakAccent);
    }
  }
  clampBox(g, xMid - 2, SHAFT_Y - 2, SHAFT_Z - 2, xMid + 2, SHAFT_Y + 2, SHAFT_Z + 2, P.bronze, 'forged_metal');
}

function addPaddlebox(g, x0, x1, isPort, P) {
  const boxR = 20;
  const xOuter = isPort ? x0 - 1 : x1 + 1;
  const xInner = isPort ? x1 + 1 : x0 - 1;
  for (let dz = -boxR; dz <= boxR; dz += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, boxR * boxR - dz * dz)));
    const yTop = SHAFT_Y + h;
    clampBox(g, x0 - 1, Math.max(SHAFT_Y, yTop - 2), SHAFT_Z + dz, x1 + 1, yTop, SHAFT_Z + dz, P.hullCream);
    clampBox(g, xOuter, Math.max(SHAFT_Y, yTop - 1), SHAFT_Z + dz, xOuter, yTop + 1, SHAFT_Z + dz, P.accentRed);
    for (let y = SHAFT_Y + 3; y <= yTop - 2; y += 1) {
      const dy = y - SHAFT_Y;
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const isRay = Math.abs(Math.sin(ang * 6)) < 0.25;
      const isMedallion = dist <= 5;
      if (isMedallion) {
        clampBox(g, xOuter, y, SHAFT_Z + dz, xOuter, y, SHAFT_Z + dz, P.bronze, 'forged_metal');
      } else if (isRay || dist > boxR - 3) {
        clampBox(g, xOuter, y, SHAFT_Z + dz, xOuter, y, SHAFT_Z + dz, isRay ? P.oakAccent : P.hullCream);
      } else {
        clampBox(g, xOuter, y, SHAFT_Z + dz, xOuter, y, SHAFT_Z + dz, P.ironMid, 'forged_metal');
      }
    }
    clampBox(g, xInner, SHAFT_Y + 2, SHAFT_Z + dz, xInner, yTop - 1, SHAFT_Z + dz, P.hullCream);
  }
}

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
        if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) continue;
        if (dist > rOut + 0.25) continue;
        if (y >= 113 && (Math.abs(dx) + Math.abs(dz)) % 2 === 1) continue;
        const col = isCrownTip ? P.accentRed : isBand ? P.bronze : P.ironStack;
        clampBox(g, sx + dx, y, sz + dz, sx + dx, y, sz + dz, col, 'forged_metal');
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const finishCtx = { ...ctx, lodLevel };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    keelTar: coarsePaint('timber', 0x352c26, 8),
    hullDark: coarsePaint('timber', 0x4f3827, 8),
    oakDark: 0x4f3827,
    oakBody: coarsePaint('timber', 0x785437, 8),
    oakAccent: 0x946b47,
    oakLight: 0xb0845c,
    deckPlank: coarsePaint('timber', 0x9c7b58, 8),
    deckGroove: 0x6b5139,
    hullCream: 0xe5dfd0,
    hullCreamFlat: 0xe5dfd0,
    accentRed: 0x9c3329,
    paddleRed: 0xb33d30,
    roofSlate: coarsePaint('tile', 0x454e56, 8),
    roofEdge: 0x6a737a,
    ironDark: 0x2a3036,
    ironMid: 0x3f474f,
    ironStack: coarsePaint('metal', 0x323940, 8),
    bronze: 0xc29545,
    bronzeBright: 0xdfb45c,
    crateLight: 0xaa8558,
    crateDark: 0x7d5d3b,
    hempRope: 0xc4a875,
    emberDeep: 0xff440a,
    emberBright: 0xff7018,
    fireGold: 0xffb030,
    cabinGlow: 0xffd878,
    pennantBlue: 0x2a5478,
    pennantCrimson: 0x993028,
    awningCanvas: 0xd9cbb0,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SHALLOW-DRAFT PLANKED HULL, BULWARKS, SPONSONS & TWIN RUDDERS
  // =========================================================================
  for (let z = 6; z <= 186; z += 1) {
    for (let y = 0; y <= 20; y += 1) {
      if (z < 18 && y < Math.floor((18 - z) * 0.45)) continue;
      if (z > 176 && y < Math.floor((z - 176) * 0.5)) continue;
      const hb = hullHalfBeam(z, y);
      const isLower = y <= 8;
      const isRubRail = y === 13 || y === 19;
      const isDeck = y === 20;
      if (isDeck) {
        const deckCol = z % 8 === 0 ? P.deckGroove : P.deckPlank;
        clampBox(g, CX - hb, y, z, CX + hb, y, z, deckCol);
      } else {
        clampBox(g, CX - hb, y, z, CX + hb, y, z, isLower ? P.keelTar : P.oakBody);
        if (isRubRail && z >= 16 && z <= 176) {
          clampBox(g, CX - hb, y, z, CX - hb + 1, y, z, P.ironDark, 'forged_metal');
          clampBox(g, CX + hb - 1, y, z, CX + hb, y, z, P.ironDark, 'forged_metal');
        }
      }
    }

    const hbTop = hullHalfBeam(z, 20);
    const inSponsonGap = z >= 76 && z <= 120;
    if (!inSponsonGap) {
      clampBox(g, CX - hbTop, 21, z, CX - hbTop + 1, 25, z, P.hullCreamFlat);
      clampBox(g, CX + hbTop - 1, 21, z, CX + hbTop, 25, z, P.hullCreamFlat);
      clampBox(g, CX - hbTop, 26, z, CX - hbTop + 1, 26, z, P.oakAccent);
      clampBox(g, CX + hbTop - 1, 26, z, CX + hbTop, 26, z, P.oakAccent);
    }
  }

  clampBox(g, CX - 12, 21, 185, CX + 12, 26, 186, P.hullCreamFlat);
  clampBox(g, CX - 12, 26, 185, CX + 12, 26, 186, P.oakAccent);
  for (const rx of [CX - 6, CX + 6]) {
    clampBox(g, rx, 2, 184, rx + 1, 18, 187, P.hullDark);
    clampBox(g, rx, 7, 184, rx + 1, 8, 186, P.ironDark, 'forged_metal');
    clampBox(g, rx, 14, 184, rx + 1, 15, 186, P.ironDark, 'forged_metal');
  }

  for (let z = 62; z <= 134; z += 1) {
    const dist = Math.abs(z - SHAFT_Z);
    const proj = dist <= 22 ? 18 : Math.max(0, Math.round(18 * (1 - (dist - 22) / 14)));
    if (proj <= 0) continue;
    clampBox(g, CX - 26 - proj, 17, z, CX - 25, 19, z, P.oakBody);
    clampBox(g, CX - 26 - proj, 20, z, CX - 25, 20, z, P.deckPlank);
    clampBox(g, CX + 25, 17, z, CX + 26 + proj, 19, z, P.oakBody);
    clampBox(g, CX + 25, 20, z, CX + 26 + proj, 20, z, P.deckPlank);
  }
  g.clearBox(6, 16, 77, 22, 22, 119);
  g.clearBox(74, 16, 77, 90, 22, 119);

  // =========================================================================
  // 2. TWIN SIDE PADDLEWHEELS, MAIN SHAFT & ARCHED PADDLEBOX HOUSINGS
  // =========================================================================
  clampBox(g, 5, SHAFT_Y - 1, SHAFT_Z - 1, 91, SHAFT_Y + 1, SHAFT_Z + 1, P.ironDark, 'forged_metal');
  addSidePaddlewheel(g, 9, 20, P);
  addSidePaddlewheel(g, 76, 87, P);
  addPaddlebox(g, 9, 20, true, P);
  addPaddlebox(g, 76, 87, false, P);

  // =========================================================================
  // 3. CENTRAL RIVETED IRON BOILER WITH BLAZING `emissive_lamp` FIREBOX & TWIN SMOKESTACKS
  // =========================================================================
  clampBox(g, 34, 21, 66, 62, 39, 102, P.ironStack, 'forged_metal');
  clampBox(g, 36, 40, 67, 60, 42, 101, P.ironDark, 'forged_metal');
  clampBox(g, 39, 43, 68, 57, 44, 100, P.ironMid, 'forged_metal');
  for (const bz of [70, 80, 90, 99]) {
    clampBox(g, 33, 22, bz, 63, 40, bz + 1, P.bronze, 'forged_metal');
  }
  // Carve recessed boiler firebox opening on front (-Z face, z = 66..78, y = 23..32)
  g.clearBox(40, 23, 66, 56, 32, 79);
  clampBox(g, 39, 22, 65, 57, 23, 66, P.bronze, 'forged_metal');
  clampBox(g, 39, 32, 65, 57, 33, 66, P.bronze, 'forged_metal');

  // Thick glowing coal bed & incandescent boiler firebox back-wall (`emissive_lamp`, below y = 32 flue)
  clampBox(g, 40, 23, 70, 56, 27, 79, P.emberDeep, 'emissive_lamp');
  clampBox(g, 41, 24, 69, 55, 29, 78, P.emberBright, 'emissive_lamp');
  clampBox(g, 43, 25, 69, 53, 30, 76, P.fireGold, 'emissive_lamp');
  clampBox(g, 45, 26, 70, 51, 31, 75, P.cabinGlow, 'emissive_lamp');

  // Iron firebox grate bars framing the blazing boiler coals
  for (const gx of [43, 48, 53]) {
    clampBox(g, gx, 23, 66, gx, 31, 66, P.ironDark, 'forged_metal');
  }

  // Brass steam dome & pressure whistle atop boiler
  clampBox(g, 44, 45, 88, 52, 50, 94, P.bronze, 'forged_metal');
  clampBox(g, 45, 51, 89, 51, 52, 93, P.bronzeBright, 'forged_metal');
  clampBox(g, 48, 53, 91, 48, 57, 91, P.bronzeBright, 'forged_metal');

  // Tall twin tapered iron smokestacks with flared crowns (port x = 39, starboard x = 57, z = 76)
  addSmokestack(g, 39, 76, P);
  addSmokestack(g, 57, 76, P);
  clampBox(g, 43, 85, 76, 53, 86, 76, P.ironDark, 'forged_metal');
  clampBox(g, 46, 83, 75, 50, 88, 77, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 4. LOWER DECKHOUSE SALOON & UPPER GLAZED WHEELHOUSE WITH `emissive_lamp` CABIN LIGHTS
  // =========================================================================
  clampBox(g, 29, 21, 104, 67, 49, 154, P.hullCream);
  g.clearBox(32, 22, 107, 64, 47, 151);
  for (const px of [29, 66]) {
    for (const pz of [104, 153]) {
      clampBox(g, px, 21, pz, px + 1, 49, pz + 1, P.oakAccent);
    }
  }
  clampBox(g, 28, 48, 103, 68, 50, 155, P.oakAccent);
  clampBox(g, 27, 50, 102, 69, 51, 156, P.deckPlank);

  // Warm illuminated saloon windows (`emissive_lamp`, 2-voxel thick backing for LOD0/LOD1 glow)
  for (const wz of [116, 130, 144]) {
    for (const [wx, face, sign] of [[29, 'left', -1], [67, 'right', 1]]) {
      g.clearBox(wx - 1, 31, wz - 4, wx + 1, 42, wz + 4);
      clampBox(g, wx - sign * 2, 31, wz - 4, wx - sign * 3, 42, wz + 4, P.fireGold, 'emissive_lamp');
      clampBox(g, wx - sign * 2, 33, wz - 2, wx - sign * 2, 40, wz + 2, P.cabinGlow, 'emissive_lamp');
      clampBox(g, wx, 30, wz - 5, wx, 30, wz + 5, P.accentRed);
      clampBox(g, wx, 43, wz - 5, wx, 43, wz + 5, P.accentRed);
      clampBox(g, wx, 31, wz, wx, 42, wz, P.oakAccent);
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

  g.clearBox(43, 22, 151, 53, 42, 155);
  clampBox(g, 42, 22, 154, 42, 43, 155, P.oakAccent);
  clampBox(g, 54, 22, 154, 54, 43, 155, P.oakAccent);
  clampBox(g, 42, 43, 154, 54, 44, 155, P.accentRed);

  // Hurricane deck railing
  for (let x = 28; x <= 68; x += 4) {
    clampBox(g, x, 52, 103, x, 59, 103, P.hullCreamFlat);
    if (x < 42 || x > 54) clampBox(g, x, 52, 155, x, 59, 155, P.hullCreamFlat);
  }
  for (let z = 103; z <= 155; z += 4) {
    clampBox(g, 28, 52, z, 28, 59, z, P.hullCreamFlat);
    clampBox(g, 68, 52, z, 68, 59, z, P.hullCreamFlat);
  }
  clampBox(g, 28, 60, 103, 68, 60, 104, P.oakAccent);
  clampBox(g, 28, 60, 154, 41, 60, 155, P.oakAccent);
  clampBox(g, 55, 60, 154, 68, 60, 155, P.oakAccent);
  clampBox(g, 28, 60, 103, 29, 60, 155, P.oakAccent);
  clampBox(g, 67, 60, 103, 68, 60, 155, P.oakAccent);

  // Aft exterior companionway staircase
  for (let step = 0; step < 14; step += 1) {
    const sy = 22 + step * 2;
    const sz = 169 - step;
    clampBox(g, 44, sy, sz, 52, sy + 1, sz + 1, P.oakAccent);
  }
  clampBox(g, 43, 22, 156, 43, 52, 170, P.oakDark);
  clampBox(g, 53, 22, 156, 53, 52, 170, P.oakDark);

  // Upper Wheelhouse Pilot Cabin with warm `emissive_lamp` interior glow
  clampBox(g, 34, 51, 104, 62, 77, 136, P.hullCream);
  g.clearBox(36, 52, 106, 60, 76, 134);
  g.clearBox(37, 61, 103, 59, 73, 106);
  // Warm wheelhouse interior lantern glow pane visible through panoramic windows
  clampBox(g, 38, 62, 107, 58, 72, 108, P.fireGold, 'emissive_lamp');
  clampBox(g, 42, 64, 107, 54, 70, 108, P.cabinGlow, 'emissive_lamp');
  for (const mx of [44, 52]) clampBox(g, mx, 61, 104, mx, 73, 105, P.oakAccent);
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
    for (const mz of [116, 124]) clampBox(g, wx, 61, mz, wx, 73, mz, P.oakAccent);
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

  // Ship's helm wheel inside pilot house
  clampBox(g, CX - 1, 52, 111, CX + 1, 61, 112, P.oakDark);
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180;
    const hx = Math.round(CX + Math.cos(rad) * 4);
    const hy = Math.round(62 + Math.sin(rad) * 4);
    clampBox(g, hx, hy, 110, hx, hy, 110, P.bronze, 'forged_metal');
  }

  // Wheelhouse roof & glowing bronze pilot signal lantern (`emissive_lamp`)
  clampBox(g, 31, 77, 101, 65, 78, 139, P.accentRed);
  clampBox(g, 32, 79, 102, 64, 80, 138, P.roofSlate);
  clampBox(g, 35, 81, 105, 61, 82, 135, P.roofSlate);
  clampBox(g, 39, 83, 109, 57, 84, 131, P.roofEdge);
  clampBox(g, CX - 2, 85, 112, CX + 2, 89, 116, P.fireGold, 'emissive_lamp');
  clampBox(g, CX - 1, 86, 113, CX + 1, 88, 115, P.cabinGlow, 'emissive_lamp');
  clampBox(g, CX - 3, 90, 111, CX + 3, 91, 117, P.bronze, 'forged_metal');
  clampBox(g, CX, 92, 114, CX, 94, 114, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 5. BOW/STERN NAVIGATION LANTERNS (`emissive_lamp`), BOLLARDS, CARGO & BILLOWING CLOTH
  // =========================================================================
  // Twin bow navigation lanterns on forged-iron stanchions (port x = 35, starboard x = 61, z = 24)
  for (const lx of [35, 61]) {
    clampBox(g, lx, 26, 24, lx + 1, 31, 25, P.ironDark, 'forged_metal');
    clampBox(g, lx - 1, 32, 23, lx + 2, 35, 26, P.fireGold, 'emissive_lamp');
    clampBox(g, lx - 1, 36, 23, lx + 2, 36, 26, P.bronze, 'forged_metal');
  }
  // Stern brass taffrail lantern
  clampBox(g, CX - 1, 27, 185, CX + 1, 30, 187, P.emberBright, 'emissive_lamp');
  clampBox(g, CX - 2, 31, 184, CX + 2, 31, 188, P.bronze, 'forged_metal');

  // Bow twin-horn iron mooring bollard & coiled hawser
  clampBox(g, CX - 4, 21, 19, CX + 4, 22, 23, P.ironDark, 'forged_metal');
  clampBox(g, CX - 3, 23, 20, CX - 2, 27, 22, P.ironDark, 'forged_metal');
  clampBox(g, CX + 2, 23, 20, CX + 3, 27, 22, P.ironDark, 'forged_metal');
  clampBox(g, CX - 4, 25, 21, CX + 4, 26, 21, P.bronze, 'forged_metal');
  clampBox(g, CX - 9, 21, 24, CX - 4, 23, 29, P.hempRope);
  g.clearBox(CX - 7, 22, 26, CX - 6, 24, 27);

  // Bow jackstaff & stern ensign staff + hurricane deck awning valance clothParts (all 4 retained in LOD0 & LOD1)
  clampBox(g, CX, 21, 11, CX, 46, 11, P.oakAccent);
  clampBox(g, CX, 47, 11, CX, 48, 11, P.bronzeBright, 'forged_metal');
  clothSpecs.push({
    pos: [CX + 0.5, 42, 17],
    size: [0.64, 0.36],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.pennantBlue,
    pin: 'left',
    amplitude: 0.18,
  });

  clampBox(g, CX, 26, 184, CX, 56, 184, P.oakAccent);
  clampBox(g, CX, 57, 184, CX, 58, 184, P.bronzeBright, 'forged_metal');
  clothSpecs.push({
    pos: [CX + 0.5, 51, 189],
    size: [0.78, 0.44],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.pennantCrimson,
    pin: 'left',
    amplitude: 0.2,
  });

  // Port & Starboard hurricane-deck sun-awning valances fluttering along upper deck eaves
  clothSpecs.push({
    pos: [27.5, 68, 128],
    size: [1.35, 0.34],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.awningCanvas,
    pin: 'top',
    amplitude: 0.15,
  });
  clothSpecs.push({
    pos: [68.5, 68, 128],
    size: [1.35, 0.34],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.awningCanvas,
    pin: 'top',
    amplitude: 0.15,
  });

  // Fore cargo deck strapped timber crates & cordwood
  if (!isLod1) {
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
    for (let lz = 54; lz <= 60; lz += 2) {
      clampBox(g, 44, 21, lz, 52, 22, lz + 1, P.oakBody);
      clampBox(g, 45, 23, lz, 51, 24, lz + 1, P.oakAccent);
    }
  } else {
    clampBox(g, 32, 21, 36, 42, 29, 55, P.crateDark);
    clampBox(g, 55, 21, 38, 64, 29, 56, P.crateDark);
  }

  // Re-assert 100% unobstructed hollow vertical chimney flues inside BOTH iron smokestacks
  g.clearBox(38, 32, 75, 40, 118, 77);
  g.clearBox(56, 32, 75, 58, 118, 77);

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & ALL 4 `clothParts`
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
        phase: r3(idx * 0.95),
      })
    )
  );

  return finish(ITEM_ID, g, finishCtx, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    kineticMetadata,
    facilities,
    kineticParts,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  machineSpec,
  kineticMetadata,
  kineticParts,
  spec,
  build,
});
