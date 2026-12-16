/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/hm_01_ironpan_salt_hearth.js
 * Skill 15 Mastercraft standalone prop module for HM-01 Seat 5:
 * `c10_cst_ironpan_salt_hearth` (煮盐铁盘灶 / Stone-Hearth Iron Salt Boiling Pan).
 *
 * Coastal salt-boiler's stone-hearth iron salt boiling pan:
 * - Grounded at y = 0 on a dressed coastal sea-stone apron and ash hearth pad.
 * - Low mortared sea-stone furnace with arched stoking mouth, recessed keystone lintel,
 *   forged iron grate bars, and a rear masonry stub chimney housing a TRUE hollow
 *   unobstructed vertical flue straight from firebox to open chimney crown
 *   (`interiorMeta.flueChannels`, `facilities.hearths`; zero static fire, smoke, or water).
 * - Wide riveted cast-iron salt-evaporation pan with corner lifting lugs, hammered rivet
 *   studs, and thick crystalline white sea-salt crust around the inner rim and raked floor.
 * - Weathered driftwood fuel stack on the west side, woven willow salt-drain basket filled
 *   with harvested white salt crystals on a slatted duckboard, and a leaning wooden salt-rake
 *   on the east side.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const ITEM_ID = 'c10_cst_ironpan_salt_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 8mm micro-voxel small_props_culinary_relics standard
const DIM_X = 148; // 1.184m
const DIM_Y = 128; // 1.024m
const DIM_Z = 120; // 0.960m

const CX = 74;
const CZ = 60;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 24,
  b: 110,
  c: 10,
  d: 94,
  grade: 0,
  plate: 66,
});

const FLUE_CHANNEL = Object.freeze({
  id: 'salt_hearth_rear_chimney_flue',
  hearthBoundsVoxels: Object.freeze({ x0: 40, x1: 94, y0: 10, y1: 44, z0: 34, z1: 88 }),
  boundsVoxels: Object.freeze({ x0: 63, x1: 71, y0: 14, y1: 118, z0: 16, z1: 24 }),
  hollow: true,
  hearthFloors: Object.freeze([0]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(66 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'salt_boiling_pan_hearth',
      kind: 'salt_evaporation_hearth',
      flueChannelId: FLUE_CHANNEL.id,
      fireboxBoundsVoxels: FLUE_CHANNEL.hearthBoundsVoxels,
      flueBoundsVoxels: FLUE_CHANNEL.boundsVoxels,
      hearthPos: localNominal(67, 14, 62),
      flueTopPos: localNominal(67, 118, 20),
      panSurfaceY: r4(51 * VOXEL_SIZE),
      fuelType: 'driftwood',
    }),
  ]),
});

const FRONT_STOKING_SOCKET = Object.freeze({
  id: 'front_stoking_hearth',
  actionId: 'craft',
  actorAnchor: 'feet',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.98 }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([FRONT_STOKING_SOCKET]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'salt_boiling_station',
      kind: 'station',
      socket: 'front_stoking_hearth',
      at: Object.freeze([0, r4(51 * VOXEL_SIZE), 0]),
      domain: 'salt_boiling',
    }),
    Object.freeze({
      id: 'driftwood_fuel_input',
      kind: 'fuel',
      socket: 'front_stoking_hearth',
      at: Object.freeze([r4((67 - CX) * VOXEL_SIZE), r4(16 * VOXEL_SIZE), r4((84 - CZ) * VOXEL_SIZE)]),
      slots: 4,
      accepts: Object.freeze(['driftwood', 'firewood', 'fuel']),
    }),
    Object.freeze({
      id: 'crystallized_salt_output',
      kind: 'output',
      socket: 'front_stoking_hearth',
      at: Object.freeze([r4((128 - CX) * VOXEL_SIZE), r4(36 * VOXEL_SIZE), r4((74 - CZ) * VOXEL_SIZE)]),
      slots: 4,
      accepts: Object.freeze(['sea_salt', 'salt_crystal']),
    })
  )
);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '煮盐铁盘灶',
  nameZh: '煮盐铁盘灶',
  nameEn: 'Stone-Hearth Iron Salt Boiling Pan',
  lore: '海石泥灰砌筑的避风矮灶上架设铆接宽边生铁煎盐盘，盘沿凝结厚实白霜盐晶，灶后立砖石通天矮烟囱，一侧堆放漂流枯木柴垛，另一侧置沥卤柳条盐筐与长柄木盐耙。',
  category: 'prop',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(136 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(119 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['maritime', 'coastal_saltmarsh', 'salt_hearth', 'saltpan', 'prop']),
});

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

export function buildHm01IronpanSaltHearth(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    seaStoneDark: coarsePaint('ashlar', 0x565d61, 4),
    seaStoneMid: coarsePaint('ashlar', 0x6f777a, 4),
    seaStoneLight: coarsePaint('ashlar', 0x8b9294, 4),
    stoneFlatDark: 0x4e5458,
    stoneTrim: 0x9aa09f,
    mortarLight: 0xb6b0a2,
    chimneyBrick: coarsePaint('ashlar', 0x8c4b3c, 4),
    chimneyBrickDark: 0x673429,
    hearthSoot: 0x262425,
    ashGrey: 0x63615e,
    castIron: coarsePaint('metal', 0x2f3439, 4),
    castIronFlat: 0x2e3338,
    ironRivet: 0x5c636b,
    ironRust: 0x764430,
    saltPure: 0xf4f6f7,
    saltCrystal: 0xe3eaed,
    saltFrost: 0xcbd5da,
    driftwoodGrey: coarsePaint('timber', 0x8d8578, 4),
    driftwoodDark: 0x625a4e,
    driftwoodEnd: 0xa89b86,
    rakeWood: coarsePaint('timber', 0x7a5738, 4),
    rakeWoodDark: 0x543a24,
    basketLight: 0xb99660,
    basketMid: 0x947343,
    basketDark: 0x6b502c,
    ropeTan: 0xcab282,
    seaMoss: 0x50694c,
  };

  // =========================================================================
  // 1. GROUNDED COASTAL SEA-STONE APRON & ASH HEARTH PAD (y = 0..6)
  // =========================================================================
  // Full grounded base slab at y = 0..4 (x = 6..141, z = 8..112)
  clampBox(g, 6, 0, 8, 141, 3, 111, P.seaStoneDark);
  clampBox(g, 8, 4, 10, 139, 5, 109, P.seaStoneMid);
  // Beveled kerbstone perimeter & front stoking ash apron
  clampBox(g, 6, 3, 108, 141, 5, 111, P.stoneTrim);
  clampBox(g, 6, 3, 8, 141, 5, 11, P.stoneTrim);
  clampBox(g, 42, 5, 92, 92, 5, 107, P.ashGrey);
  // Subtle coastal lichen/moss tufts tucked against lower apron stones
  for (const [mx, mz] of [
    [10, 20],
    [10, 102],
    [136, 16],
    [136, 104],
  ]) {
    clampBox(g, mx - 2, 4, mz - 2, mx + 2, 6, mz + 2, P.seaMoss);
  }

  // =========================================================================
  // 2. LOW MORTARED SEA-STONE FURNACE & ARCHED STOKING MOUTH (y = 6..52)
  // =========================================================================
  // Battered lower masonry course (x = 26..108, z = 28..92, y = 6..18)
  clampBox(g, 26, 6, 28, 108, 18, 92, P.seaStoneDark);
  // Main mortared sea-stone furnace body (x = 28..106, z = 30..90, y = 19..49)
  clampBox(g, 28, 19, 30, 106, 49, 90, P.seaStoneMid);
  // Horizontal lime-mortar & sea-stone belt course at mid-height
  clampBox(g, 27, 32, 29, 107, 34, 91, P.mortarLight);
  // Corner dressed sea-stone quoins around furnace walls
  for (const qx of [27, 103]) {
    for (const qz of [29, 87]) {
      for (let qy = 10; qy <= 46; qy += 8) {
        clampBox(g, qx, qy, qz, qx + 4, qy + 3, qz + 4, P.seaStoneLight);
      }
    }
  }
  // Stepped masonry coping lip cradling the cast-iron evaporation pan (y = 49..52)
  clampBox(g, 26, 49, 28, 108, 52, 92, P.stoneTrim);

  // Carve hollow firebox interior chamber (x = 40..94, y = 10..44, z = 34..88)
  g.clearBox(40, 10, 34, 94, 44, 88);
  // Charred basalt firebox bed & soot-darkened inner firebox walls (ZERO static fire/smoke!)
  clampBox(g, 40, 6, 34, 94, 9, 88, P.hearthSoot);
  clampBox(g, 39, 10, 34, 39, 44, 88, P.hearthSoot);
  clampBox(g, 95, 10, 34, 95, 44, 88, P.hearthSoot);
  // Forged iron firebox grate bars resting on low stone ledges (y = 11..12)
  clampBox(g, 40, 10, 44, 94, 11, 46, P.castIronFlat, 'forged_metal');
  clampBox(g, 40, 10, 78, 94, 11, 80, P.castIronFlat, 'forged_metal');
  for (let gx = 46; gx <= 88; gx += 6) {
    clampBox(g, gx, 11, 44, gx + 1, 12, 80, P.castIronFlat, 'forged_metal');
  }

  // Arched front stoking mouth facing +Z (x = 52..82, y = 10..34, z = 82..94)
  const ARCH_CX = 67;
  const ARCH_SPRING = 22;
  const ARCH_R = 13;
  for (let x = ARCH_CX - ARCH_R; x <= ARCH_CX + ARCH_R; x += 1) {
    const dx = x - ARCH_CX;
    const yMax = ARCH_SPRING + Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
    g.clearBox(x, 10, 82, x, yMax, 94);
    // Projecting carved stone voussoir arch surround
    const yOut = ARCH_SPRING + Math.ceil(Math.sqrt((ARCH_R + 4) * (ARCH_R + 4) - dx * dx));
    clampBox(g, x, yMax + 1, 89, x, yOut, 93, Math.abs(dx) <= 2 ? P.stoneTrim : P.seaStoneLight);
  }
  // Stone arch jambs & projecting hearth sill threshold
  clampBox(g, 50, 6, 89, 53, 24, 93, P.seaStoneLight);
  clampBox(g, 81, 6, 89, 84, 24, 93, P.seaStoneLight);
  clampBox(g, 49, 6, 91, 85, 9, 95, P.stoneTrim);
  // Forged iron hinged ash-draft door swung open beside right arch jamb
  clampBox(g, 85, 11, 92, 92, 24, 93, P.castIronFlat, 'forged_metal');
  clampBox(g, 85, 14, 94, 92, 15, 94, P.ironRust, 'forged_metal');
  clampBox(g, 85, 21, 94, 92, 22, 94, P.ironRust, 'forged_metal');

  // =========================================================================
  // 3. REAR MASONRY STUB CHIMNEY WITH TRUE HOLLOW VERTICAL FLUE (y = 0..118)
  // =========================================================================
  // Grounded stone chimney footing (x = 52..82, z = 8..32, y = 0..16)
  clampBox(g, 52, 0, 8, 82, 16, 32, P.seaStoneDark);
  // Lower stone chimney breast (y = 17..56)
  clampBox(g, 54, 17, 10, 80, 56, 30, P.seaStoneMid);
  // Stepped stone weathering shoulder (y = 54..58)
  clampBox(g, 52, 54, 8, 82, 56, 32, P.stoneTrim);
  // Upper coastal-brick stub chimney shaft (x = 56..78, z = 11..29, y = 57..107)
  clampBox(g, 56, 57, 11, 78, 107, 29, P.chimneyBrick);
  // Corner dressed-stone quoins on upper brick chimney
  for (let qy = 60; qy <= 102; qy += 8) {
    clampBox(g, 55, qy, 10, 58, qy + 3, 13, P.stoneTrim);
    clampBox(g, 76, qy, 10, 79, qy + 3, 13, P.stoneTrim);
    clampBox(g, 55, qy, 27, 58, qy + 3, 30, P.stoneTrim);
    clampBox(g, 76, qy, 27, 79, qy + 3, 30, P.stoneTrim);
  }
  // Corbelled chimney crown cornice (y = 108..114) & clay flue collar (y = 115..118)
  clampBox(g, 54, 108, 9, 80, 110, 31, P.chimneyBrickDark);
  clampBox(g, 52, 111, 7, 82, 113, 33, P.stoneTrim);
  clampBox(g, 55, 114, 10, 79, 115, 30, P.chimneyBrickDark);
  clampBox(g, 59, 115, 13, 75, 118, 27, P.chimneyBrick);

  // =========================================================================
  // 4. WIDE RIVETED CAST-IRON SALT-EVAPORATION PAN & SALT CRUST RIM (y = 48..66)
  // =========================================================================
  // Heavy flat cast-iron pan floor spanning the furnace mouth (y = 48..50)
  clampBox(g, 28, 48, 32, 106, 50, 90, P.castIron, 'forged_metal');

  // Sloped/flared riveted cast-iron sidewalls (y = 51..64)
  for (let s = 0; s < 4; s += 1) {
    const y0 = 51 + s * 3;
    const y1 = Math.min(63, y0 + 2);
    const x0 = 28 - s;
    const x1 = 106 + s;
    const z0 = 32 - s;
    const z1 = 90 + s;
    // Outer wall ring
    clampBox(g, x0, y0, z0, x1, y1, z0 + 2, P.castIron, 'forged_metal');
    clampBox(g, x0, y0, z1 - 2, x1, y1, z1, P.castIron, 'forged_metal');
    clampBox(g, x0, y0, z0, x0 + 2, y1, z1, P.castIron, 'forged_metal');
    clampBox(g, x1 - 2, y0, z0, x1, y1, z1, P.castIron, 'forged_metal');
  }
  // Rolled overhanging cast-iron rim lip (y = 63..65)
  clampBox(g, 23, 63, 27, 111, 65, 30, P.castIronFlat, 'forged_metal');
  clampBox(g, 23, 63, 91, 111, 65, 94, P.castIronFlat, 'forged_metal');
  clampBox(g, 23, 63, 27, 26, 65, 94, P.castIronFlat, 'forged_metal');
  clampBox(g, 108, 63, 27, 111, 65, 94, P.castIronFlat, 'forged_metal');

  // Hammered iron rivet studs & salt-rust patina bands along exterior pan sides
  for (let rx = 30; rx <= 104; rx += 8) {
    clampBox(g, rx, 56, 93, rx + 1, 57, 93, P.ironRivet, 'forged_metal');
    clampBox(g, rx, 61, 94, rx + 1, 62, 94, P.ironRivet, 'forged_metal');
    clampBox(g, rx, 56, 28, rx + 1, 57, 28, P.ironRivet, 'forged_metal');
  }
  for (let rz = 34; rz <= 88; rz += 8) {
    clampBox(g, 24, 56, rz, 24, 57, rz + 1, P.ironRivet, 'forged_metal');
    clampBox(g, 110, 56, rz, 110, 57, rz + 1, P.ironRivet, 'forged_metal');
  }
  // Subtle salt-brine rust streaks near lower iron pan corners
  for (const [rx, rz] of [
    [27, 88],
    [105, 88],
    [27, 34],
    [105, 34],
  ]) {
    clampBox(g, rx, 52, rz, rx + 2, 55, rz + 2, P.ironRust, 'forged_metal');
  }

  // Four forged iron side lifting-lug handles
  for (const lz of [46, 76]) {
    clampBox(g, 20, 59, lz - 3, 23, 61, lz + 3, P.castIronFlat, 'forged_metal');
    clampBox(g, 111, 59, lz - 3, 114, 61, lz + 3, P.castIronFlat, 'forged_metal');
  }

  // Crystalline white sea-salt crust rim & raked dry salt ridges inside the pan (ZERO flat liquid water!)
  // Thick crusty crystalline salt ring clinging along inner walls & lip (y = 55..66)
  for (let x = 26; x <= 108; x += 2) {
    const wave = Math.round(Math.sin(x * 0.25) * 1.5);
    clampBox(g, x, 58 + wave, 31, x + 1, 65, 34, x % 4 === 0 ? P.saltPure : P.saltCrystal);
    clampBox(g, x, 58 - wave, 87, x + 1, 65, 90, x % 4 === 0 ? P.saltPure : P.saltCrystal);
    if (x % 6 === 0) {
      // Crystalline salt drips frosted over the iron rim lip
      clampBox(g, x, 64, 91, x + 1, 66, 93, P.saltPure);
      clampBox(g, x, 64, 28, x + 1, 66, 30, P.saltPure);
    }
  }
  for (let z = 32; z <= 89; z += 2) {
    const wave = Math.round(Math.cos(z * 0.28) * 1.5);
    clampBox(g, 27, 58 + wave, z, 30, 65, z + 1, z % 4 === 0 ? P.saltPure : P.saltCrystal);
    clampBox(g, 104, 58 - wave, z, 107, 65, z + 1, z % 4 === 0 ? P.saltPure : P.saltCrystal);
  }
  // Raked crystalline salt mounds & dry evaporation ridges across the heated iron pan floor (y = 51..58)
  for (let z = 35; z <= 86; z += 1) {
    for (let x = 31; x <= 103; x += 1) {
      // Diagonal raked salt furrows converging toward a heaped harvest pile on the east side of the pan
      const distPile = Math.hypot(x - 86, z - 62);
      const pileH = Math.max(0, Math.round(8.5 - distPile * 0.34));
      const furrow = Math.round(Math.sin((x + z * 0.5) * 0.45) * 1.1 + 1.2);
      const saltTop = 51 + Math.max(pileH, furrow);
      const tone =
        saltTop >= 56 ? P.saltPure : saltTop >= 53 ? P.saltCrystal : P.saltFrost;
      clampBox(g, x, 51, z, x, saltTop, z, tone);
    }
  }

  // =========================================================================
  // 5. WEST DRIFTWOOD FUEL STACK (x = 8..24, z = 44..86, y = 6..34)
  // =========================================================================
  // Twin vertical retainer stakes
  clampBox(g, 10, 6, 44, 12, 34, 46, P.rakeWoodDark);
  clampBox(g, 10, 6, 84, 12, 34, 86, P.rakeWoodDark);
  // Stacked sun-bleached coastal driftwood logs (4 tiers)
  const logSpecs = [
    [9, 6, 48, 22, 11, 55],
    [10, 6, 57, 23, 12, 64],
    [8, 6, 66, 22, 11, 73],
    [10, 6, 75, 23, 12, 82],
    [10, 12, 51, 22, 17, 58],
    [9, 13, 61, 21, 18, 69],
    [11, 13, 71, 22, 18, 79],
    [11, 18, 55, 22, 23, 63],
    [10, 19, 66, 21, 24, 74],
    [12, 24, 60, 21, 29, 68],
  ];
  for (const [lx0, ly0, lz0, lx1, ly1, lz1] of logSpecs) {
    clampBox(g, lx0, ly0, lz0, lx1, ly1, lz1, P.driftwoodGrey);
    clampBox(g, lx0, ly0 + 1, lz0 + 1, lx0, ly1 - 1, lz1 - 1, P.driftwoodEnd);
    clampBox(g, lx1, ly0 + 1, lz0 + 1, lx1, ly1 - 1, lz1 - 1, P.driftwoodEnd);
    clampBox(g, lx0 + 2, ly0, lz0, lx1 - 2, ly0, lz1, P.driftwoodDark);
  }

  // =========================================================================
  // 6. EAST WOVEN SALT-DRAIN BASKET & WOODEN SALT-RAKE (x = 112..140)
  // =========================================================================
  // Slatted wooden brine-drain duckboard under basket (x = 114..140, z = 60..88, y = 6..8)
  clampBox(g, 115, 6, 62, 139, 7, 65, P.rakeWoodDark);
  clampBox(g, 115, 6, 83, 139, 7, 86, P.rakeWoodDark);
  for (let dx = 115; dx <= 139; dx += 4) {
    clampBox(g, dx, 8, 61, dx + 2, 8, 87, P.rakeWood);
  }

  // Woven willow salt-drain basket centered at (127, 74), rising y = 9..36
  const BX = 127;
  const BZ = 74;
  for (let y = 9; y <= 36; y += 1) {
    const t = (y - 9) / 27;
    const outerR = 10.5 + t * 3.2;
    const innerR = outerR - 2.2;
    for (let z = BZ - 15; z <= BZ + 15; z += 1) {
      for (let x = BX - 15; x <= BX + 15; x += 1) {
        const dist = Math.hypot(x - BX, z - BZ);
        if (y <= 11 && dist <= outerR) {
          clampBox(g, x, y, z, x, y, z, P.basketDark);
        } else if (dist <= outerR && dist >= innerR) {
          const weave = (Math.floor(y / 2) + Math.floor((x + z) / 3)) % 2 === 0;
          const col = y >= 34 ? P.ropeTan : weave ? P.basketLight : P.basketMid;
          clampBox(g, x, y, z, x, y, z, col);
        }
      }
    }
  }
  // Twin braided rope basket handles
  clampBox(g, BX - 15, 32, BZ - 3, BX - 13, 37, BZ + 3, P.ropeTan);
  clampBox(g, BX + 13, 32, BZ - 3, BX + 15, 37, BZ + 3, P.ropeTan);

  // Heaped mound of freshly harvested white crystalline sea salt inside basket (y = 12..43)
  for (let z = BZ - 12; z <= BZ + 12; z += 1) {
    for (let x = BX - 12; x <= BX + 12; x += 1) {
      const dist = Math.hypot(x - BX, z - BZ);
      if (dist <= 11.2) {
        const topY = Math.round(43 - dist * 0.85);
        clampBox(g, x, 12, z, x, topY, z, topY >= 38 ? P.saltPure : P.saltCrystal);
      }
    }
  }

  // Wooden salt-rake leaning against east side of furnace (x = 114..134, z = 36..54, y = 6..106)
  // Wide flat wooden salt-scraper blade resting on stone apron
  clampBox(g, 116, 6, 42, 134, 15, 45, P.rakeWood);
  clampBox(g, 116, 6, 42, 134, 8, 45, P.saltFrost); // salt-frosted scraper edge
  clampBox(g, 123, 12, 41, 127, 17, 46, P.rakeWoodDark); // mortised blade socket collar
  // Long slender ash handle angling smoothly from blade (125, 16, 44) up to lean on pan rim (112, 106, 48)
  for (let y = 16; y <= 106; y += 1) {
    const t = (y - 16) / 90;
    const hx = Math.round(125 - t * 13);
    const hz = Math.round(44 + t * 4);
    clampBox(g, hx - 1, y, hz - 1, hx + 1, y, hz + 1, y % 12 < 2 ? P.rakeWoodDark : P.rakeWood);
  }

  // =========================================================================
  // 7. FINAL TRUE HOLLOW CHIMNEY FLUE CARVE (100% UNOBSTRUCTED TO SKY)
  // =========================================================================
  // Matches interiorMeta.flueChannels[0]: x = 63..71, y = 14..118+, z = 16..24
  g.clearBox(63, 14, 16, 71, DIM_Y - 1, 24);
  // Open flue throat connecting firebox chamber (z = 34..38) cleanly into vertical flue (z = 24..34)
  g.clearBox(63, 14, 24, 71, 32, 38);

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    facilities,
    furnishingMeta,
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default buildHm01IronpanSaltHearth;

export const build = buildHm01IronpanSaltHearth;
