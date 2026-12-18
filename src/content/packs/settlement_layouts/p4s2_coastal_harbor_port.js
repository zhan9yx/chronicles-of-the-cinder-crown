/**
 * @file src/content/packs/settlement_layouts/p4s2_coastal_harbor_port.js
 * Phase 4 (Wave P4B01 Seat neon04) -> U1F06 Variant B In-Place 0.0625m Precision Upgrade:
 * `c1_settle_planner_coastal_harbor_port` (Crescent Bay Deepwater Harbor Port Complex / 新月海湾深水商港建筑群)
 *
 * Complex Precinct Architecture & Craft Systems (6.25cm micro-voxel grade):
 *  1. Deepwater Harbor Basin & Stone Quay Esplanade (y = 0..10, flush grounded at bufMinY === 0):
 *     Coral-limestone seawall with bluestone coping, carved deepwater harbor basin (WaterLayout v2
 *     with tidal sluice spillway cascade), West timber cargo pier, iron mooring bollards, timber
 *     capstan, and swiveling harbor cargo crane (`harbor_cargo_crane_boom`).
 *  2. Ground-Floor Admiralty Customs House & Vaulted Port Arch (1F y = 10..70):
 *     Unobstructed central vaulted customs thoroughfare (2.80m wide x 3.00m clear) facing +Z quay
 *     and -Z town road framed by ArchitecturalRelief `archRing` voussoirs and `steppedPier`
 *     pilasters, flanked by hollow walkable West Tariff Office and East Bonded Warehouse with
 *     interior arch doorways, recessed mullion windows (`glassPanes`), and swinging customs gate
 *     leaf (`harbor_customs_gate_leaf`).
 *  3. Continuous Even-Step Stone Quay Staircase & 2F Admiralty Chart Terrace (2F y = 70..131):
 *     20 solid-riser even steps (0.1875m rise x 0.3125m tread, 1.625m clear width, open headroom)
 *     linking the 1F quay directly to the 2F panoramic Chart Terrace and hollow walkable
 *     Harbor-Master Navigation Hall crowned by a watertight verdigris-copper hipped pavilion roof.
 *  4. East Octagonal Harbor Beacon Lighthouse & Semaphore Spire (y = 11..230):
 *     Banded coral-limestone and bluestone octagonal tower rising to an open lantern chamber with
 *     a 6x6x8 `emissive_glow` nighttime beacon core, rotating bronze Fresnel lens cage
 *     (`harbor_lighthouse_fresnel`), copper cupola, and wind-driven maritime weathervane
 *     (`harbor_semaphore_vane`).
 *  5. Static Top-Level Contracts:
 *     Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `waterLayout`, `furnishingMeta`,
 *     `kineticParts`, and `atomicSpec` (`version: 1`) passing `readAtomicSpec(entry)` and
 *     `readWaterLayout(entry.waterLayout)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_planner_coastal_harbor_port';

const VS = 0.0625; // 0.0625m per voxel (S = 1.6x Y/Z, SX = 255/171 X within 256-voxel grid cap) -> 16.0m x 14.5m x 13.8m
const S = 1.6;
const SX = 255 / 171;
const sc = (v) => Math.round(v * S);
const scX = (v) => Math.round((v - 4) * SX);
const scW = (v) => Math.max(1, Math.round(v * SX));

const DIM_X = 256;
const DIM_Y = 238;
const DIM_Z = 232;

// Exact occupied outer bounds: x = 0..255 (16.0m, 6.98% <= 8% vs 17.2m), y = 0..230, z = 6..226
const OCC_MIN_X = scX(4); // 0
const OCC_MAX_X = scX(175); // 255
const OCC_MIN_Z = sc(4); // 6
const OCC_MAX_Z = sc(141); // 226
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 128.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 116.5

// Key structural elevations (voxels at 0.0625m)
const DECK_Y = sc(6); // 10 -> 0.625m quay esplanade & 1F floor surface
const FLOOR2_Y = sc(44); // 70 -> 4.375m 2F Admiralty Chart Terrace & Navigation Hall floor
const EAVES2_Y = sc(82); // 131 -> 8.1875m 2F eaves plate
const ROOF2_PEAK = sc(108); // 173 -> 10.8125m navigation hall roof ridge
const LANTERN_Y = sc(108); // 173 -> 10.8125m beacon lantern sill
const TOWER_PEAK = sc(144); // 230 -> 14.375m weathervane finial tip

// Main customs house plan bounds (for facadePlan)
const PLAN_A = scX(32); // 42
const PLAN_B = scX(166); // 242
const PLAN_C = sc(12); // 19
const PLAN_D = sc(80); // 128
const MID_X = scX(90); // 128

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
// [dry-container] MAT_WATER removed

// Immediate paint() calls with rich coastal stone, weathered timber, copper & maritime accents
const PAL = Object.freeze({
  coralStone: 0xd8ccb4,
  coralWarm: 0xcbbba0,
  paleAshlar: 0xe6dcc8,
  ashlarCream: 0xefe7d6,
  bluestone: 0x5c6976,
  bluestoneDark: 0x434e59,
  cobbleMid: 0x8a8780,
  cobbleDark: 0x67655f,
  cobbleWet: 0x505559,
  limePlaster: 0xeee5d3,
  plasterWarm: 0xe3d6be,
  shipTeak: 0x6b472b,
  teakDark: 0x472d1b,
  teakLight: 0x865d3b,
  pineCrate: 0xb78852,
  pineLight: 0xcca06a,
  copperTile: 0x458b7e,
  copperLight: 0x5da899,
  copperDeep: 0x336d63,
  wroughtIron: 0x383e45,
  ironDark: 0x262b30,
  bronzeGold: 0xc89a42,
  bronzeBright: 0xe0b65c,
  bronzeDark: 0x946e2a,
  deepWater: 0x1d5f78,
  shallowWater: 0x2c7d96,
  seaFoam: 0xcbe8ee,
  beaconGlow: 0xffe082,
  beaconCore: 0xfff4c2,
  lanternWarm: 0xffb84d,
  bannerTeal: 0x1e6b7b,
  bannerSaffron: 0xd99b26,
  bannerCrimson: 0x9c2f2f,
});

const PAINT_CORAL = paint('ashlar', PAL.coralStone);
const PAINT_CORAL_WARM = paint('ashlar', PAL.coralWarm);
const PAINT_ASHLAR = paint('ashlar', PAL.paleAshlar);
const PAINT_ASHLAR_CREAM = paint('ashlar', PAL.ashlarCream);
const PAINT_BLUE = paint('ashlar', PAL.bluestone);
const PAINT_BLUE_DARK = paint('ashlar', PAL.bluestoneDark);
const PAINT_COBBLE = paint('ashlar', PAL.cobbleMid);
const PAINT_COBBLE_WET = paint('ashlar', PAL.cobbleWet);
const PAINT_PLASTER = paint('plaster', PAL.limePlaster);
const PAINT_PLASTER_WARM = paint('plaster', PAL.plasterWarm);
const PAINT_TEAK = paint('timber', PAL.shipTeak);
const PAINT_TEAK_DARK = paint('timber', PAL.teakDark);
const PAINT_TEAK_LIGHT = paint('timber', PAL.teakLight);
const PAINT_PINE = paint('timber', PAL.pineCrate);
const PAINT_PINE_LT = paint('timber', PAL.pineLight);
const PAINT_COPPER = paint('tile', PAL.copperTile);
const PAINT_COPPER_LT = paint('tile', PAL.copperLight);
const PAINT_COPPER_DEEP = paint('tile', PAL.copperDeep);
const PAINT_IRON = paint('metal', PAL.wroughtIron);
const PAINT_IRON_DARK = paint('metal', PAL.ironDark);
const PAINT_BRONZE = paint('metal', PAL.bronzeGold);
const PAINT_BRONZE_LT = paint('metal', PAL.bronzeBright);
const PAINT_BRONZE_DK = paint('metal', PAL.bronzeDark);
const PAINT_WATER_DEEP = paint('glaze', PAL.deepWater);
const PAINT_WATER_SHALLOW = paint('glaze', PAL.shallowWater);
const PAINT_WATER_FOAM = paint('glaze', PAL.seaFoam);
const PAINT_BEACON = paint('glaze', PAL.beaconGlow);
const PAINT_LANTERN = paint('glaze', PAL.lanternWarm);

function toLX(gx) {
  return +((gx - CENTER_X) * VS).toFixed(4);
}
function toLY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLZ(gz) {
  return +((gz - CENTER_Z) * VS).toFixed(4);
}

/**
 * Helper binding ArchitecturalRelief.wallFrame to a default material key so
 * `archRing` and `steppedPier` emit cleanly into `MAT_STONE` without adding
 * extra draw calls.
 */
function makeStoneFrame(g, face, plane) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = MAT_STONE) => {
    raw(u0, v0, d0, u1, v1, d1, color, key);
  };
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: DECK_Y,
  plate: EAVES2_Y,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'coastal_harbor_port',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: DECK_Y,
  plate: EAVES2_Y,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.75, 3.8125]),
  door: Object.freeze({
    face: 'front',
    x: toLX(scX(90)),
    y: toLY(DECK_Y + 1),
    z: toLZ(sc(80)),
    widthMeters: 2.8,
    heightMeters: 3.0,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_customs_tariff_office',
      name: '一层西翼海政关税房',
      story: 1,
      floorY: toLY(DECK_Y + 1),
      ceilingY: toLY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLX(scX(36)),
        maxX: toLX(scX(72)),
        minZ: toLZ(sc(16)),
        maxZ: toLZ(sc(76)),
      }),
    }),
    Object.freeze({
      id: 'east_bonded_cargo_warehouse',
      name: '一层东翼保税货仓',
      story: 1,
      floorY: toLY(DECK_Y + 1),
      ceilingY: toLY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLX(scX(108)),
        maxX: toLX(scX(144)),
        minZ: toLZ(sc(16)),
        maxZ: toLZ(sc(76)),
      }),
    }),
    Object.freeze({
      id: 'upper_harbormaster_chart_hall',
      name: '二层港务海图导航大厅',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(EAVES2_Y - 2),
      bounds: Object.freeze({
        minX: toLX(scX(40)),
        maxX: toLX(scX(122)),
        minZ: toLZ(sc(18)),
        maxZ: toLZ(sc(44)),
      }),
    }),
  ]),
});

// WaterLayout v2: convex deepwater harbor basin + tidal sluice spillway cascade


// Static top-level kineticParts (4 named movable submeshes, strict schema preserved)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'harbor_cargo_crane_boom',
    node: 'harbor_cargo_crane_boom',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(scX(24)), toLY(DECK_Y + sc(26)), toLZ(sc(122))]),
    position: Object.freeze([toLX(scX(24)), toLY(DECK_Y + sc(26)), toLZ(sc(122))]),
    rangeRad: 1.15,
    speed: 0.65,
  }),
  Object.freeze({
    id: 'harbor_customs_gate_leaf',
    node: 'harbor_customs_gate_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(scX(76)), toLY(DECK_Y + 1), toLZ(sc(78))]),
    position: Object.freeze([toLX(scX(76)), toLY(DECK_Y + 1), toLZ(sc(78))]),
    rangeRad: 1.35,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'harbor_lighthouse_fresnel',
    node: 'harbor_lighthouse_fresnel',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(scX(149)), toLY(LANTERN_Y + sc(10)), toLZ(sc(31))]),
    position: Object.freeze([toLX(scX(149)), toLY(LANTERN_Y + sc(10)), toLZ(sc(31))]),
    speed: 0.55,
  }),
  Object.freeze({
    id: 'harbor_semaphore_vane',
    node: 'harbor_semaphore_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(scX(149)), toLY(TOWER_PEAK - sc(2)), toLZ(sc(31))]),
    position: Object.freeze([toLX(scX(149)), toLY(TOWER_PEAK - sc(2)), toLZ(sc(31))]),
    speed: 0.8,
  }),
]);

function makeSocket(id, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ slots: 24 }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_customs_gate',
      toLX(scX(90)), toLY(DECK_Y + 1), toLZ(sc(86)),
      toLX(scX(84)), toLY(DECK_Y + 1), toLZ(sc(79)),
      toLX(scX(90)), toLY(DECK_Y + 1), toLZ(sc(88)),
      'harbor_customs_gate_leaf',
    ),
    makeSocket(
      'sock_tariff_counter',
      toLX(scX(54)), toLY(DECK_Y + 1), toLZ(sc(52)),
      toLX(scX(54)), toLY(DECK_Y + 1), toLZ(sc(44)),
      toLX(scX(54)), toLY(DECK_Y + 1), toLZ(sc(54)),
    ),
    makeSocket(
      'sock_bonded_storage',
      toLX(scX(126)), toLY(DECK_Y + 1), toLZ(sc(46)),
      toLX(scX(126)), toLY(DECK_Y + 1), toLZ(sc(34)),
      toLX(scX(126)), toLY(DECK_Y + 1), toLZ(sc(48)),
    ),
    makeSocket(
      'sock_crane_control',
      toLX(scX(24)), toLY(DECK_Y + 1), toLZ(sc(114)),
      toLX(scX(24)), toLY(DECK_Y + 1), toLZ(sc(119)),
      toLX(scX(24)), toLY(DECK_Y + 1), toLZ(sc(112)),
      'harbor_cargo_crane_boom',
    ),
    makeSocket(
      'sock_chart_table',
      toLX(scX(81)), toLY(FLOOR2_Y + 1), toLZ(sc(38)),
      toLX(scX(81)), toLY(FLOOR2_Y + 1), toLZ(sc(31)),
      toLX(scX(81)), toLY(FLOOR2_Y + 1), toLZ(sc(40)),
    ),
    makeSocket(
      'sock_beacon_switch',
      toLX(scX(130)), toLY(FLOOR2_Y + 1), toLZ(sc(56)),
      toLX(scX(134)), toLY(FLOOR2_Y + 1), toLZ(sc(48)),
      toLX(scX(130)), toLY(FLOOR2_Y + 1), toLZ(sc(58)),
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_customs_gate',
      kind: 'door',
      socket: 'sock_customs_gate',
      node: 'harbor_customs_gate_leaf',
      at: Object.freeze([toLX(scX(76)), toLY(DECK_Y + 1), toLZ(sc(78))]),
    }),
    Object.freeze({
      id: 'port_tariff_counter',
      kind: 'counter',
      socket: 'sock_tariff_counter',
      at: Object.freeze([toLX(scX(54)), toLY(DECK_Y + sc(10)), toLZ(sc(42))]),
    }),
    Object.freeze({
      id: 'port_bonded_vault',
      kind: 'storage',
      socket: 'sock_bonded_storage',
      at: Object.freeze([toLX(scX(126)), toLY(DECK_Y + sc(10)), toLZ(sc(30))]),
      accepts: Object.freeze(['cargo', 'crate', 'trade_goods', 'supply']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_crane_winch',
      kind: 'control',
      socket: 'sock_crane_control',
      node: 'harbor_cargo_crane_boom',
      at: Object.freeze([toLX(scX(24)), toLY(DECK_Y + sc(12)), toLZ(sc(120))]),
    }),
    Object.freeze({
      id: 'port_navigation_desk',
      kind: 'station',
      domain: 'cartography',
      socket: 'sock_chart_table',
      at: Object.freeze([toLX(scX(81)), toLY(FLOOR2_Y + sc(10)), toLZ(sc(30))]),
    }),
    Object.freeze({
      id: 'port_beacon_lamp',
      kind: 'light',
      socket: 'sock_beacon_switch',
      at: Object.freeze([toLX(scX(136)), toLY(FLOOR2_Y + sc(12)), toLZ(sc(48))]),
    }),
  ]),
});

function buildQuayAndBasin(g) {
  // Full-perimeter flush foundation slab (y = 0..4) anchoring exact occupied bounds (6..280, 6..226)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 4, OCC_MAX_Z, PAINT_COBBLE_WET, MAT_STONE);

  // Main coral-limestone quay esplanade & north road apron (z = 6..182, y = 5..DECK_Y)
  const quayZ = sc(114); // 182
  g.box(OCC_MIN_X, 5, OCC_MIN_Z, OCC_MAX_X, DECK_Y, quayZ, PAINT_CORAL, MAT_STONE);
  g.box(OCC_MIN_X + 3, DECK_Y, OCC_MIN_Z + 3, OCC_MAX_X - 3, DECK_Y, quayZ - 3, PAINT_COBBLE, MAT_STONE);

  // Subtle decorative bluestone paving bands crossing the South quay promenade
  for (let bx = scX(40); bx <= scX(160); bx += scW(16)) {
    g.box(bx, DECK_Y, sc(84), bx + 2, DECK_Y, quayZ - 4, PAINT_BLUE, MAT_STONE);
  }
  // Ceremonial pale-ashlar approach runner leading straight into the central customs vault
  g.box(scX(76), DECK_Y, sc(80), scX(104), DECK_Y, quayZ - 4, PAINT_ASHLAR, MAT_STONE);
  g.box(scX(78), DECK_Y, sc(82), scX(102), DECK_Y, quayZ - 5, PAINT_CORAL_WARM, MAT_STONE);

  // Bluestone seawall coping along the basin edge (stepped 2-course molded coping)
  g.box(scX(34), DECK_Y - 1, sc(112), OCC_MAX_X, DECK_Y, quayZ, PAINT_BLUE, MAT_STONE);
  g.box(scX(34), DECK_Y, quayZ - 1, OCC_MAX_X, DECK_Y, quayZ, PAINT_BLUE_DARK, MAT_STONE);

  // Perimeter seawall enclosing the South deepwater harbor basin (x = 58..270, z = 184..220)
  g.box(OCC_MIN_X, 5, sc(138), OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_BLUE, MAT_STONE);
  g.box(scX(170), 5, quayZ, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_BLUE, MAT_STONE);
  g.box(OCC_MIN_X, 5, quayZ, scX(11), DECK_Y, OCC_MAX_Z, PAINT_BLUE, MAT_STONE);

  // West Timber Cargo Pier projecting into the harbor basin (x = 19..56, z = 179..219)
  g.box(scX(12), 5, sc(112), scX(35), DECK_Y - 1, sc(137), PAINT_CORAL_WARM, MAT_STONE);
  g.box(scX(13), DECK_Y, sc(112), scX(34), DECK_Y, sc(136), PAINT_TEAK, MAT_WOOD);
  // 6.25cm timber plank seams & heavy cross-stringers along the cargo pier deck
  for (let pz = sc(114); pz <= sc(134); pz += 4) {
    g.box(scX(13), DECK_Y, pz, scX(34), DECK_Y, pz, PAINT_TEAK_DARK, MAT_WOOD);
  }
  // Pier timber fender pilings along east basin edge
  for (const fz of [sc(116), sc(121), sc(132), sc(136)]) {
    g.box(scX(35), 5, fz - 1, scX(35) + 1, DECK_Y + 3, fz + 1, PAINT_TEAK_DARK, MAT_WOOD);
    g.box(scX(35), DECK_Y + 2, fz - 1, scX(35) + 1, DECK_Y + 2, fz + 1, PAINT_IRON, MAT_METAL);
  }

  // Carved bluestone tidal sluice spout on east face of West Pier (x = 54..56, z = 194..210)
  g.box(scX(34), DECK_Y + 1, sc(121), scX(35), DECK_Y + sc(5), sc(131), PAINT_BLUE, MAT_STONE);
  g.box(scX(34) - 1, DECK_Y + sc(5), sc(120), scX(35) + 1, DECK_Y + sc(5) + 1, sc(132), PAINT_BLUE_DARK, MAT_STONE);
  g.clearBox(scX(34), DECK_Y + 3, sc(124), scX(35), DECK_Y + sc(4), sc(128));
  // [dry-container] static water_surface voxel removed

  // Deepwater harbor basin surface voxels inside x = 58..270, z = 184..219 at y = 5..7
  // [dry-container] static water_surface voxel removed
  // Subtle shallow turquoise edge & sea-foam splash below the tidal sluice spillway
  // [dry-container] static water_surface voxel removed
  // [dry-container] static water_surface voxel removed

  // Forged-iron mooring bollards with bronze caps along South quay edge (keeping central x = 118..170 clear)
  for (const bxRaw of [44, 62, 118, 138, 158]) {
    const bx = scX(bxRaw);
    const bz = sc(112);
    g.box(bx - 1, DECK_Y + 1, bz - 1, bx + 4, DECK_Y + 2, bz + 4, PAINT_BLUE_DARK, MAT_STONE);
    g.box(bx, DECK_Y + 3, bz, bx + 3, DECK_Y + 9, bz + 3, PAINT_IRON, MAT_METAL);
    g.box(bx - 1, DECK_Y + 9, bz - 1, bx + 4, DECK_Y + 11, bz + 4, PAINT_BRONZE, MAT_METAL);
    g.box(bx, DECK_Y + 11, bz, bx + 3, DECK_Y + 11, bz + 3, PAINT_BRONZE_LT, MAT_METAL);
  }

  // Timber cargo crane mast base on West Cargo Pier (x = 34..43, z = 190..200, y = 11..54)
  g.box(scX(21), DECK_Y + 1, sc(119), scX(27), DECK_Y + sc(6), sc(125), PAINT_BLUE, MAT_STONE);
  g.box(scX(21) - 1, DECK_Y + sc(6), sc(119) - 1, scX(27) + 1, DECK_Y + sc(6) + 1, sc(125) + 1, PAINT_ASHLAR, MAT_STONE);
  g.box(scX(23), DECK_Y + sc(7), sc(121), scX(25), DECK_Y + sc(27), sc(123), PAINT_TEAK_DARK, MAT_WOOD);
  // Diagonal timber knee-braces supporting crane mast
  for (let b = 0; b < 6; b += 1) {
    g.box(scX(22) - Math.floor(b * 0.5), DECK_Y + sc(7) + b, sc(122) - 1, scX(23), DECK_Y + sc(7) + b, sc(122) + 1, PAINT_TEAK, MAT_WOOD);
    g.box(scX(25), DECK_Y + sc(7) + b, sc(122) - 1, scX(26) + Math.floor(b * 0.5), DECK_Y + sc(7) + b, sc(122) + 1, PAINT_TEAK, MAT_WOOD);
  }
  g.box(scX(22), DECK_Y + sc(14), sc(120), scX(26), DECK_Y + sc(15) + 1, sc(124), PAINT_IRON, MAT_METAL);
  g.box(scX(22), DECK_Y + sc(24), sc(120), scX(26), DECK_Y + sc(25) + 1, sc(124), PAINT_BRONZE_DK, MAT_METAL);

  // Timber mooring capstan winch on West quay approach (x = 46..54, z = 160..168)
  g.box(scX(29), DECK_Y + 1, sc(100), scX(33), DECK_Y + 3, sc(104), PAINT_BLUE_DARK, MAT_STONE);
  g.box(scX(30), DECK_Y + 4, sc(101), scX(32), DECK_Y + 11, sc(103), PAINT_TEAK, MAT_WOOD);
  g.box(scX(29), DECK_Y + 11, sc(100), scX(33), DECK_Y + 13, sc(104), PAINT_IRON, MAT_METAL);

  // Detailed stacked cargo crates & strapped barrels on East quay apron (x = 243..272, z = 144..164)
  g.box(scX(152), DECK_Y + 1, sc(90), scX(162), DECK_Y + sc(9), sc(100), PAINT_PINE, MAT_WOOD);
  g.box(scX(152), DECK_Y + 1, sc(90), scX(162), DECK_Y + 3, sc(100), PAINT_TEAK_DARK, MAT_WOOD);
  g.box(scX(152), DECK_Y + sc(9) - 1, sc(90), scX(162), DECK_Y + sc(9), sc(100), PAINT_TEAK_DARK, MAT_WOOD);
  g.box(scX(154), DECK_Y + sc(10), sc(92), scX(160), DECK_Y + sc(16), sc(98), PAINT_PINE_LT, MAT_WOOD);
  g.box(scX(154), DECK_Y + sc(13), sc(92), scX(160), DECK_Y + sc(13), sc(98), PAINT_IRON_DARK, MAT_METAL);
  g.box(scX(164), DECK_Y + 1, sc(94), scX(170), DECK_Y + sc(7), sc(100), PAINT_TEAK, MAT_WOOD);
  g.box(scX(164), DECK_Y + 3, sc(94), scX(170), DECK_Y + 4, sc(100), PAINT_IRON, MAT_METAL);

  // Twin Quay Guide Lantern Posts flanking central South approach (x = 112 & 176, z = 166)
  for (const lxRaw of [70, 110]) {
    const lx = scX(lxRaw);
    const lz = sc(104);
    g.box(lx - 2, DECK_Y + 1, lz - 2, lx + 2, DECK_Y + 8, lz + 2, PAINT_BLUE, MAT_STONE);
    g.box(lx - 3, DECK_Y + 1, lz - 3, lx + 3, DECK_Y + 3, lz + 3, PAINT_BLUE_DARK, MAT_STONE);
    g.box(lx - 1, DECK_Y + 9, lz - 1, lx + 1, DECK_Y + sc(20), lz + 1, PAINT_IRON, MAT_METAL);
    g.box(lx - 2, DECK_Y + sc(21), lz - 2, lx + 2, DECK_Y + sc(23) + 1, lz + 2, PAINT_LANTERN, MAT_GLOW);
    // Forged-iron lantern cage ribs & finial cap
    g.box(lx - 3, DECK_Y + sc(20) + 1, lz - 3, lx + 3, DECK_Y + sc(20) + 1, lz + 3, PAINT_BRONZE_DK, MAT_METAL);
    g.box(lx - 3, DECK_Y + sc(24), lz - 3, lx + 3, DECK_Y + sc(25) + 1, lz + 3, PAINT_IRON_DARK, MAT_METAL);
    g.box(lx - 1, DECK_Y + sc(26), lz - 1, lx + 1, DECK_Y + sc(27), lz + 1, PAINT_BRONZE, MAT_METAL);
  }
}

function carveArchWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe4a8 } = opts;
  const isSide = face === 'left' || face === 'right';
  const midU = Math.round((u0 + u1) * 0.5);
  const halfU = Math.round((u1 - u0) * 0.5);
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  // Carve full wall thickness (5 voxels deep) with smooth semicircular arch head
  for (let u = u0; u <= u1; u += 1) {
    const du = Math.abs(u - midU);
    const archLift = Math.round(Math.sqrt(Math.max(0, halfU * halfU - du * du)) * 0.48);
    const topV = v1 + archLift;
    if (isSide) {
      g.clearBox(plane - 5, v0, u, plane + 5, topV, u);
    } else {
      g.clearBox(u, v0, plane - 5, u, topV, plane + 5);
    }
  }

  // Apply ArchitecturalRelief archRing voussoir trim around the arched window head
  const stamp = makeStoneFrame(g, face, plane);
  if (halfU >= 5) {
    archRing(stamp, {
      center: midU,
      spring: v1 - 2,
      radius: halfU,
      thickness: 3,
      depth: 3,
      stone: PAINT_ASHLAR,
      joint: PAINT_BLUE,
      key: PAINT_BRONZE,
    });
  }

  // Molded bluestone sill, stepped timber jambs, and fine 6.25cm wooden mullion crossbars
  const midV = Math.round((v0 + v1) * 0.5);
  if (isSide) {
    g.box(plane - 2, v0 - 3, u0 - 3, plane + outSign * 3, v0 - 1, u1 + 3, PAINT_BLUE, MAT_STONE);
    g.box(plane - 1, v0 - 1, u0 - 2, plane + outSign * 4, v0 - 1, u1 + 2, PAINT_ASHLAR_CREAM, MAT_STONE);
    g.box(plane - 1, v0, u0 - 2, plane + outSign * 2, v1, u0 - 1, PAINT_TEAK_DARK, MAT_WOOD);
    g.box(plane - 1, v0, u1 + 1, plane + outSign * 2, v1, u1 + 2, PAINT_TEAK_DARK, MAT_WOOD);
    // Fine mullion cross inside window recess
    g.box(plane, v0, midU, plane, v1 + Math.round(halfU * 0.4), midU, PAINT_TEAK, MAT_WOOD);
    g.box(plane, midV, u0, plane, midV, u1, PAINT_TEAK, MAT_WOOD);
  } else {
    g.box(u0 - 3, v0 - 3, plane - 2, u1 + 3, v0 - 1, plane + outSign * 3, PAINT_BLUE, MAT_STONE);
    g.box(u0 - 2, v0 - 1, plane - 1, u1 + 2, v0 - 1, plane + outSign * 4, PAINT_ASHLAR_CREAM, MAT_STONE);
    g.box(u0 - 2, v0, plane - 1, u0 - 1, v1, plane + outSign * 2, PAINT_TEAK_DARK, MAT_WOOD);
    g.box(u1 + 1, v0, plane - 1, u1 + 2, v1, plane + outSign * 2, PAINT_TEAK_DARK, MAT_WOOD);
    // Fine mullion cross inside window recess
    g.box(midU, v0, plane, midU, v1 + Math.round(halfU * 0.4), plane, PAINT_TEAK, MAT_WOOD);
    g.box(u0, midV, plane, u1, midV, plane, PAINT_TEAK, MAT_WOOD);
  }

  const wM = +((u1 - u0 + 1) * VS).toFixed(4);
  const hM = +((v1 - v0 + 1) * VS).toFixed(4);
  const cy = (v0 + v1 + 1) * 0.5;
  const cu = (u0 + u1 + 1) * 0.5;
  paneList.push(Object.freeze({
    position: Object.freeze(isSide
      ? [toLX(plane + 0.5), toLY(cy), toLZ(cu)]
      : [toLX(cu), toLY(cy), toLZ(plane + 0.5)]),
    size: Object.freeze([wM, hM]),
    rotation: Object.freeze([0, isSide ? +(Math.PI * 0.5).toFixed(4) : 0, 0]),
    tint,
  }));
}

function buildGroundCustomsHouse(g, glassPanes) {
  // Ground-floor Admiralty Customs House shell (x = 51..237, z = 19..128, y = 11..FLOOR2_Y)
  g.box(scX(32), DECK_Y + 1, sc(12), scX(148), FLOOR2_Y, sc(80), PAINT_CORAL, MAT_STONE);
  // Rusticated two-course bluestone plinth base (y = 11..22)
  g.box(scX(31), DECK_Y + 1, sc(11), scX(149), DECK_Y + sc(7), sc(81), PAINT_BLUE, MAT_STONE);
  g.box(scX(31) - 1, DECK_Y + 1, sc(11) - 1, scX(149) + 1, DECK_Y + 4, sc(81) + 1, PAINT_BLUE_DARK, MAT_STONE);

  // Hollow out West Tariff Office (x = 58..115, z = 26..122) and East Bonded Warehouse (x = 173..230, z = 26..122)
  g.clearBox(scX(36), DECK_Y + 1, sc(16), scX(72), FLOOR2_Y - 3, sc(76));
  g.clearBox(scX(108), DECK_Y + 1, sc(16), scX(144), FLOOR2_Y - 3, sc(76));

  // Central vaulted customs port passage (x = 122..166, z = 16..131, y = 11..58)
  const archR = scW(14); // 21
  const archSpring = sc(26); // 42
  for (let x = MID_X - archR; x <= MID_X + archR; x += 1) {
    const dx = Math.abs(x - MID_X);
    const archTop = archSpring + Math.round(Math.sqrt(Math.max(0, archR * archR - dx * dx)) * 0.72);
    g.clearBox(x, DECK_Y + 1, sc(10), x, archTop, sc(82));
  }

  // ArchitecturalRelief archRing portals on both South (+Z) and North (-Z) facades
  const front1F = makeStoneFrame(g, 'front', sc(80));
  const rear1F = makeStoneFrame(g, 'rear', sc(12));
  archRing(front1F, {
    center: MID_X,
    spring: archSpring - 4,
    radius: archR,
    thickness: 5,
    depth: 4,
    stone: PAINT_ASHLAR,
    joint: PAINT_BLUE,
    key: PAINT_BRONZE,
  });
  archRing(rear1F, {
    center: MID_X,
    spring: archSpring - 4,
    radius: archR,
    thickness: 5,
    depth: 4,
    stone: PAINT_ASHLAR,
    joint: PAINT_BLUE,
    key: PAINT_BRONZE,
  });

  // Central heraldic bronze keystone medallions crowning both customs portals
  g.box(MID_X - 3, sc(37), sc(80) + 1, MID_X + 3, sc(41), sc(80) + 4, PAINT_BRONZE, MAT_METAL);
  g.box(MID_X - 3, sc(37), sc(12) - 4, MID_X + 3, sc(41), sc(12) - 1, PAINT_BRONZE, MAT_METAL);

  // Interior connecting doorways from Central Passage into West Tariff Office & East Warehouse
  g.clearBox(scX(72), DECK_Y + 1, sc(40), scX(76), DECK_Y + sc(26), sc(54));
  g.clearBox(scX(104), DECK_Y + 1, sc(40), scX(108), DECK_Y + sc(26), sc(54));
  // South quay entry doorway into West Tariff Office & East cargo double-door
  g.clearBox(scX(48), DECK_Y + 1, sc(76), scX(60), DECK_Y + sc(26), sc(83));
  g.box(scX(47), DECK_Y + 1, sc(80), scX(48), DECK_Y + sc(27), sc(82), PAINT_ASHLAR, MAT_STONE);
  g.box(scX(60), DECK_Y + 1, sc(80), scX(61), DECK_Y + sc(27), sc(82), PAINT_ASHLAR, MAT_STONE);
  g.box(scX(46), DECK_Y + sc(27), sc(80), scX(62), DECK_Y + sc(29), sc(83), PAINT_BLUE, MAT_STONE);
  g.clearBox(scX(144), DECK_Y + 1, sc(52), scX(151), DECK_Y + sc(26), sc(66));

  // ArchitecturalRelief steppedPier classical pilasters on South (+Z) and North (-Z) facades
  for (const pxRaw of [33, 43, 69, 75, 105, 111, 137, 147]) {
    const px = scX(pxRaw);
    steppedPier(front1F, {
      center: px,
      base: DECK_Y + 1,
      spring: FLOOR2_Y - 2,
      half: 2,
      stone: PAINT_ASHLAR,
      trim: PAINT_BLUE,
    });
    steppedPier(rear1F, {
      center: px,
      base: DECK_Y + 1,
      spring: FLOOR2_Y - 2,
      half: 2,
      stone: PAINT_ASHLAR,
      trim: PAINT_BLUE,
    });
  }

  // Stepped corbelled belt cornice molding at FLOOR2_Y
  g.box(scX(30), FLOOR2_Y - 2, sc(10), scX(150), FLOOR2_Y - 1, sc(82), PAINT_BLUE, MAT_STONE);
  g.box(scX(29), FLOOR2_Y, sc(9), scX(151), FLOOR2_Y + 2, sc(83), PAINT_ASHLAR_CREAM, MAT_STONE);

  // 1F Arched Mullion Windows on South, North, West, East facades
  carveArchWindow(g, glassPanes, { face: 'front', plane: sc(79), u0: scX(118), u1: scX(132), v0: sc(18), v1: sc(31) });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: sc(13), u0: scX(46), u1: scX(60), v0: sc(18), v1: sc(31) });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: sc(13), u0: scX(118), u1: scX(132), v0: sc(18), v1: sc(31) });
  carveArchWindow(g, glassPanes, { face: 'left', plane: scX(33), u0: sc(48), u1: sc(62), v0: sc(18), v1: sc(31) });
  carveArchWindow(g, glassPanes, { face: 'right', plane: scX(147), u0: sc(26), u1: sc(38), v0: sc(18), v1: sc(31) });

  // Fixed interior counters & shelving (keeping all doorways and rooms walkable)
  g.box(scX(42), DECK_Y + 1, sc(38), scX(66), DECK_Y + sc(9), sc(43), PAINT_TEAK, MAT_WOOD);
  g.box(scX(41), DECK_Y + sc(10), sc(37), scX(67), DECK_Y + sc(10) + 1, sc(44), PAINT_ASHLAR_CREAM, MAT_STONE);
  // Bonded cargo shelf rack on North wall of East Warehouse
  g.box(scX(116), DECK_Y + 1, sc(18), scX(136), DECK_Y + sc(18), sc(24), PAINT_TEAK_DARK, MAT_WOOD);
  g.box(scX(118), DECK_Y + 3, sc(19), scX(126), DECK_Y + sc(8), sc(23), PAINT_PINE, MAT_WOOD);
  g.box(scX(128), DECK_Y + sc(10), sc(19), scX(134), DECK_Y + sc(16), sc(23), PAINT_PINE_LT, MAT_WOOD);

  // Interior ceiling warm lanterns with forged-iron suspension chains to ceiling
  g.box(scX(54), FLOOR2_Y - 4, sc(46), scX(54), FLOOR2_Y - 1, sc(46), PAINT_IRON, MAT_METAL);
  g.box(scX(53), FLOOR2_Y - 9, sc(45), scX(55), FLOOR2_Y - 5, sc(47), PAINT_LANTERN, MAT_GLOW);
  g.box(scX(126), FLOOR2_Y - 4, sc(46), scX(126), FLOOR2_Y - 1, sc(46), PAINT_IRON, MAT_METAL);
  g.box(scX(125), FLOOR2_Y - 9, sc(45), scX(127), FLOOR2_Y - 5, sc(47), PAINT_LANTERN, MAT_GLOW);
}

function buildQuayStairAndUpperHall(g, glassPanes) {
  // Continuous even-step West stone quay staircase (20 steps: +3y rise = 0.1875m, 5z tread = 0.3125m)
  // Climbs smoothly from z = 141 (y = 13) up to top landing z = 22..53 (y = FLOOR2_Y = 70)
  for (let s = 0; s < 20; s += 1) {
    const sy = DECK_Y + 3 + s * 3; // 13, 16, ..., 70
    const sz1 = sc(88) - s * 5;
    const sz0 = Math.max(sc(14), sz1 - 5);
    g.box(scX(14), DECK_Y + 1, sz0, scX(31), sy, sz1, PAINT_CORAL, MAT_STONE);
    g.box(scX(14), sy, sz0, scX(31), sy, sz1, PAINT_ASHLAR_CREAM, MAT_STONE);
    // West bluestone parapet balustrade with coping cap along stair outer edge
    g.box(scX(13), sy + 1, sz0, scX(15), sy + 12, sz1, PAINT_BLUE, MAT_STONE);
    g.box(scX(13) - 1, sy + 12, sz0, scX(15) + 1, sy + 13, sz1, PAINT_ASHLAR, MAT_STONE);
  }
  // Top landing slab connecting stair to 2F Chart Terrace
  g.box(scX(14), DECK_Y + 1, sc(14), scX(31), FLOOR2_Y, sc(33), PAINT_CORAL, MAT_STONE);
  g.box(scX(14), FLOOR2_Y, sc(14), scX(31), FLOOR2_Y, sc(33), PAINT_ASHLAR, MAT_STONE);
  // Arched relieving alcove carved under the upper stair spandrel (West facade relief)
  g.clearBox(scX(14), DECK_Y + 1, sc(22), scX(26), DECK_Y + sc(22), sc(34));
  const stairWest = makeStoneFrame(g, 'left', scX(14));
  archRing(stairWest, {
    center: sc(28),
    spring: DECK_Y + sc(16),
    radius: sc(6),
    thickness: 3,
    depth: 3,
    stone: PAINT_ASHLAR,
    joint: PAINT_BLUE,
    key: PAINT_BRONZE,
  });

  // 2F Open Panoramic Admiralty Chart Terrace floor (x = 51..237, z = 19..128, y = FLOOR2_Y)
  g.box(scX(32), FLOOR2_Y, sc(12), scX(148), FLOOR2_Y, sc(80), PAINT_ASHLAR, MAT_STONE);
  // Terrace South & West stone balustrades (open at x = 51, z = 22..53 for stair arrival!)
  g.box(scX(32), FLOOR2_Y + 1, sc(78), scX(148), FLOOR2_Y + 3, sc(80), PAINT_BLUE, MAT_STONE);
  g.box(scX(32), FLOOR2_Y + 14, sc(78), scX(148), FLOOR2_Y + 16, sc(80), PAINT_TEAK, MAT_WOOD);
  g.box(scX(32), FLOOR2_Y + 16, sc(78) - 1, scX(148), FLOOR2_Y + 16, sc(80) + 1, PAINT_TEAK_LIGHT, MAT_WOOD);
  for (let bx = scX(34); bx <= scX(146); bx += 9) {
    g.box(bx, FLOOR2_Y + 4, sc(78), bx + 3, FLOOR2_Y + 13, sc(80), PAINT_ASHLAR, MAT_STONE);
  }
  // West edge balustrade south of stair landing (z = 58..125)
  g.box(scX(32), FLOOR2_Y + 14, sc(36), scX(34), FLOOR2_Y + 16, sc(78), PAINT_TEAK, MAT_WOOD);
  for (let bz = sc(38); bz <= sc(76); bz += 9) {
    g.box(scX(32), FLOOR2_Y + 1, bz, scX(34), FLOOR2_Y + 13, bz + 3, PAINT_ASHLAR, MAT_STONE);
  }
  // Brass harbor spyglass pedestal on South terrace
  g.box(scX(112), FLOOR2_Y + 1, sc(68), scX(114), FLOOR2_Y + 16, sc(70), PAINT_IRON, MAT_METAL);
  g.box(scX(112) - 1, FLOOR2_Y + 1, sc(68) - 1, scX(114) + 1, FLOOR2_Y + 3, sc(70) + 1, PAINT_BLUE_DARK, MAT_STONE);
  g.box(scX(112), FLOOR2_Y + 17, sc(67), scX(114), FLOOR2_Y + 19, sc(74), PAINT_BRONZE, MAT_METAL);
  g.box(scX(112), FLOOR2_Y + 18, sc(73), scX(114), FLOOR2_Y + 19, sc(75), PAINT_BRONZE_LT, MAT_METAL);

  // 2F Harbor-Master Navigation Hall (x = 58..202, z = 22..77, y = FLOOR2_Y+1..EAVES2_Y)
  g.box(scX(36), FLOOR2_Y + 1, sc(14), scX(126), EAVES2_Y, sc(48), PAINT_PLASTER, MAT_STONE);
  g.clearBox(scX(40), FLOOR2_Y + 1, sc(18), scX(122), EAVES2_Y - 3, sc(44));

  // Wide arched doorway opening South onto Chart Terrace (x = 118..141, z = 69..80, y = 71..112)
  g.clearBox(scX(74), FLOOR2_Y + 1, sc(43), scX(88), FLOOR2_Y + sc(26), sc(50));
  const hallFront = makeStoneFrame(g, 'front', sc(48));
  archRing(hallFront, {
    center: scX(81),
    spring: FLOOR2_Y + sc(22),
    radius: scW(7),
    thickness: 3,
    depth: 3,
    stone: PAINT_ASHLAR,
    joint: PAINT_BLUE,
    key: PAINT_BRONZE,
  });
  g.box(scX(72), FLOOR2_Y + 1, sc(47), scX(73) + 1, FLOOR2_Y + sc(27), sc(49), PAINT_TEAK_DARK, MAT_WOOD);
  g.box(scX(89) - 1, FLOOR2_Y + 1, sc(47), scX(90), FLOOR2_Y + sc(27), sc(49), PAINT_TEAK_DARK, MAT_WOOD);

  // Half-timbered framing pilasters & stepped corner piers on 2F Navigation Hall (all 4 facades)
  for (const fxRaw of [36, 54, 70, 92, 108, 124]) {
    const fx = scX(fxRaw);
    g.box(fx, FLOOR2_Y + 1, sc(48), fx + 3, EAVES2_Y, sc(49) + 1, PAINT_TEAK_DARK, MAT_WOOD);
    g.box(fx, FLOOR2_Y + 1, sc(13) - 1, fx + 3, EAVES2_Y, sc(14), PAINT_TEAK_DARK, MAT_WOOD);
  }
  // Timber sill & eaves beam bands with warm plaster contrast
  g.box(scX(35), FLOOR2_Y + 1, sc(13), scX(127), FLOOR2_Y + 5, sc(49), PAINT_TEAK_DARK, MAT_WOOD);
  g.box(scX(35), EAVES2_Y - 4, sc(13), scX(127), EAVES2_Y, sc(49), PAINT_TEAK_DARK, MAT_WOOD);
  g.box(scX(36), FLOOR2_Y + 6, sc(48), scX(126), FLOOR2_Y + 8, sc(48), PAINT_PLASTER_WARM, MAT_STONE);

  // 2F Recessed Arched Mullion Windows on South, North, West facades
  carveArchWindow(g, glassPanes, { face: 'front', plane: sc(47), u0: scX(44), u1: scX(58), v0: FLOOR2_Y + sc(10), v1: FLOOR2_Y + sc(23) });
  carveArchWindow(g, glassPanes, { face: 'front', plane: sc(47), u0: scX(104), u1: scX(118), v0: FLOOR2_Y + sc(10), v1: FLOOR2_Y + sc(23) });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: sc(15), u0: scX(46), u1: scX(60), v0: FLOOR2_Y + sc(10), v1: FLOOR2_Y + sc(23) });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: sc(15), u0: scX(76), u1: scX(88), v0: FLOOR2_Y + sc(10), v1: FLOOR2_Y + sc(23) });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: sc(15), u0: scX(104), u1: scX(118), v0: FLOOR2_Y + sc(10), v1: FLOOR2_Y + sc(23) });
  carveArchWindow(g, glassPanes, { face: 'left', plane: scX(37), u0: sc(24), u1: sc(38), v0: FLOOR2_Y + sc(10), v1: FLOOR2_Y + sc(23) });

  // Fixed Admiralty Chart Table & Brass Compass Rose inside 2F Navigation Hall
  g.box(scX(74), FLOOR2_Y + 1, sc(26), scX(88), FLOOR2_Y + sc(9), sc(34), PAINT_TEAK, MAT_WOOD);
  g.box(scX(73), FLOOR2_Y + sc(10), sc(25), scX(89), FLOOR2_Y + sc(10) + 1, sc(35), PAINT_ASHLAR_CREAM, MAT_STONE);
  g.box(scX(80), FLOOR2_Y + sc(11) + 1, sc(29), scX(82), FLOOR2_Y + sc(11) + 1, sc(31), PAINT_BRONZE_LT, MAT_METAL);
  // 2F warm hanging lantern core with forged-iron suspension chain to ceiling
  g.box(scX(81), EAVES2_Y - 4, sc(30), scX(81), EAVES2_Y - 1, sc(30), PAINT_IRON, MAT_METAL);
  g.box(scX(80), EAVES2_Y - 9, sc(29), scX(82), EAVES2_Y - 5, sc(31), PAINT_LANTERN, MAT_GLOW);

  // Watertight Verdigris-Copper Hipped Pavilion Roof (solid attic core above EAVES2_Y, zero slits!)
  const roofH = ROOF2_PEAK - EAVES2_Y; // 42
  const baseX0 = scX(31);
  const baseX1 = scX(131);
  const baseZ0 = sc(9);
  const baseZ1 = sc(53);
  for (let dy = 0; dy <= roofH; dy += 2) {
    const t = dy / roofH;
    const insetX = Math.floor(t * scW(28));
    const insetZ = Math.floor(t * sc(20));
    const x0 = baseX0 + insetX;
    const x1 = baseX1 - insetX;
    const z0 = baseZ0 + insetZ;
    const z1 = baseZ1 - insetZ;
    const ry = EAVES2_Y + dy;
    const ryTop = Math.min(ROOF2_PEAK, ry + 1);
    const band = (dy >> 1) % 3;
    const colFn = band === 0 ? PAINT_COPPER : (band === 1 ? PAINT_COPPER_LT : PAINT_COPPER_DEEP);
    g.box(x0, ry, z0, x1, ryTop, z1, colFn, MAT_METAL);
    // Bronze hip ribs on the 4 corners
    if (x1 - x0 > 10 && z1 - z0 > 6) {
      g.box(x0, ry, z0, x0 + 2, ryTop, z0 + 2, PAINT_BRONZE, MAT_METAL);
      g.box(x1 - 2, ry, z0, x1, ryTop, z0 + 2, PAINT_BRONZE, MAT_METAL);
      g.box(x0, ry, z1 - 2, x0 + 2, ryTop, z1, PAINT_BRONZE, MAT_METAL);
      g.box(x1 - 2, ry, z1 - 2, x1, ryTop, z1, PAINT_BRONZE, MAT_METAL);
    }
  }
  // Gilded roof ridge bar & twin ornamental maritime finials
  g.box(scX(58), ROOF2_PEAK + 1, sc(30), scX(104), ROOF2_PEAK + 3, sc(32), PAINT_BRONZE, MAT_METAL);
  g.box(scX(59), ROOF2_PEAK + 4, sc(30), scX(61), ROOF2_PEAK + 10, sc(32), PAINT_BRONZE_LT, MAT_METAL);
  g.box(scX(101), ROOF2_PEAK + 4, sc(30), scX(103), ROOF2_PEAK + 10, sc(32), PAINT_BRONZE_LT, MAT_METAL);
}

function buildOctagonalBeaconTower(g, glassPanes) {
  // Grounded East Octagonal Harbor Beacon Lighthouse (center x = 238, z = 50, y = 11..TOWER_PEAK)
  const cx = scX(149); // 216
  const cz = sc(31); // 50

  // Square battered bluestone & coral-limestone base integrated with East wing (y = 11..FLOOR2_Y+10)
  g.box(scX(134), DECK_Y + 1, sc(16), scX(164), FLOOR2_Y + 10, sc(46), PAINT_CORAL, MAT_STONE);
  g.box(scX(133), DECK_Y + 1, sc(15), scX(165), DECK_Y + sc(8), sc(47), PAINT_BLUE, MAT_STONE);
  g.box(scX(133), FLOOR2_Y + 6, sc(15), scX(165), FLOOR2_Y + 10, sc(47), PAINT_BLUE_DARK, MAT_STONE);
  // Corner rusticated quoins on the lighthouse base East & North faces
  for (let qy = DECK_Y + sc(10); qy <= FLOOR2_Y + 2; qy += 8) {
    g.box(scX(163), qy, sc(15), scX(165), qy + 4, sc(18), PAINT_ASHLAR, MAT_STONE);
    g.box(scX(163), qy, sc(44), scX(165), qy + 4, sc(47), PAINT_ASHLAR, MAT_STONE);
  }

  // Tapered Octagonal Masonry Tower Shaft (y = FLOOR2_Y+11 .. LANTERN_Y-6)
  const shaftY0 = FLOOR2_Y + 11;
  const shaftY1 = LANTERN_Y - 6;
  for (let y = shaftY0; y <= shaftY1; y += 1) {
    const t = (y - shaftY0) / Math.max(1, shaftY1 - shaftY0);
    const r = Math.round(scW(14) - t * scW(3.5)); // tapers 21 -> 16
    const oct = Math.round(r * 1.42);
    const mod = y % 18;
    const isBand = mod <= 2;
    const colFn = isBand ? PAINT_BLUE : (mod === 3 || mod === 17 ? PAINT_CORAL_WARM : PAINT_ASHLAR);
    for (let x = cx - r; x <= cx + r; x += 1) {
      const ax = Math.abs(x - cx);
      for (let z = cz - r; z <= cz + r; z += 1) {
        const az = Math.abs(z - cz);
        if (ax + az > oct) continue;
        g.set(x, y, z, colFn(x, y, z), MAT_STONE);
      }
    }
  }
  // Arrow-slit lookout recesses on tower East & South faces
  for (const wyRaw of [64, 86]) {
    const wy = sc(wyRaw);
    g.clearBox(cx + sc(9), wy, cz - 2, cx + sc(14), wy + 11, cz + 2);
    g.box(cx + sc(9), wy + 2, cz - 1, cx + sc(10), wy + 9, cz + 1, PAINT_LANTERN, MAT_GLOW);
    g.clearBox(cx - 2, wy, cz + sc(9), cx + 2, wy + 11, cz + sc(14));
    g.box(cx - 1, wy + 2, cz + sc(9), cx + 1, wy + 9, cz + sc(10), PAINT_LANTERN, MAT_GLOW);
  }

  // Corbelled Stone Gallery Cornice & Iron Railing (y = LANTERN_Y-5 .. LANTERN_Y+3)
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = scW(11) + Math.round(dy * 1.0);
    const oct = Math.round(r * 1.42);
    const colFn = dy >= 4 ? PAINT_ASHLAR : PAINT_BLUE;
    for (let x = cx - r; x <= cx + r; x += 1) {
      const ax = Math.abs(x - cx);
      for (let z = cz - r; z <= cz + r; z += 1) {
        const az = Math.abs(z - cz);
        if (ax + az > oct) continue;
        g.set(x, LANTERN_Y - 5 + dy, z, colFn(x, LANTERN_Y, z), MAT_STONE);
      }
    }
  }

  // Open Lantern Gallery Ring (y = LANTERN_Y+1 .. LANTERN_Y+29)
  // 4 forged-iron corner mullions framing the open beacon lantern
  const mulD = scW(7); // 10
  for (const [dx, dz] of [[-mulD, -mulD], [mulD, -mulD], [-mulD, mulD], [mulD, mulD]]) {
    g.box(cx + dx - 1, LANTERN_Y + 1, cz + dz - 1, cx + dx + 2, LANTERN_Y + sc(18), cz + dz + 2, PAINT_IRON, MAT_METAL);
    g.box(cx + dx - 2, LANTERN_Y + sc(9), cz + dz - 2, cx + dx + 3, LANTERN_Y + sc(9) + 1, cz + dz + 3, PAINT_BRONZE_DK, MAT_METAL);
  }
  // Beacon Crystal Core: 6x6x8 emissive_glow
  g.box(cx - 3, LANTERN_Y + sc(7), cz - 3, cx + 3, LANTERN_Y + sc(12), cz + 3, PAINT_BEACON, MAT_GLOW);
  // Pedestal directly under beacon core (connected to gallery slab, zero detached cells)
  g.box(cx - 5, LANTERN_Y + 1, cz - 5, cx + 5, LANTERN_Y + sc(6), cz + 5, PAINT_BRONZE, MAT_METAL);
  g.box(cx - 6, LANTERN_Y + 1, cz - 6, cx + 6, LANTERN_Y + 3, cz + 6, PAINT_IRON_DARK, MAT_METAL);

  // 4 Lantern Room Glass Panes (N/S/E/W)
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLX(cx + 0.5), toLY(LANTERN_Y + sc(10)), toLZ(cz + sc(8.5))]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0b8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(cx + 0.5), toLY(LANTERN_Y + sc(10)), toLZ(cz - sc(7.5))]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0b8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(cx + scW(8.5)), toLY(LANTERN_Y + sc(10)), toLZ(cz + 0.5)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xfff0b8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(cx - scW(7.5)), toLY(LANTERN_Y + sc(10)), toLZ(cz + 0.5)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xfff0b8,
    }),
  );

  // Solid Verdigris-Copper Octagonal Cupola Dome & Spire Finial (y = LANTERN_Y+29 .. TOWER_PEAK)
  const domeH = sc(18); // 29
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const r = Math.max(2, Math.round(scW(11) * Math.cos(t * Math.PI * 0.46)));
    const oct = Math.round(r * 1.42);
    const colFn = (dy % 4 === 0) ? PAINT_COPPER_LT : (dy % 4 === 2 ? PAINT_COPPER_DEEP : PAINT_COPPER);
    for (let x = cx - r; x <= cx + r; x += 1) {
      const ax = Math.abs(x - cx);
      for (let z = cz - r; z <= cz + r; z += 1) {
        const az = Math.abs(z - cz);
        if (ax + az > oct) continue;
        g.set(x, LANTERN_Y + domeH + dy, z, colFn(x, dy, z), MAT_METAL);
      }
    }
  }
  // Gilded finial rod connecting cleanly to weathervane pivot
  g.box(cx - 1, LANTERN_Y + sc(35), cz - 1, cx + 1, TOWER_PEAK, cz + 1, PAINT_BRONZE_LT, MAT_METAL);
}

function buildClothParts() {
  return Object.freeze([
    // South customs arch flanking Admiralty banners
    Object.freeze({
      position: Object.freeze([toLX(scX(71)), toLY(sc(32)), toLZ(sc(83.2))]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(scX(109)), toLY(sc(32)), toLZ(sc(83.2))]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.7,
    }),
    // North town-side archway banners
    Object.freeze({
      position: Object.freeze([toLX(scX(71)), toLY(sc(32)), toLZ(sc(9.2))]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.055,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(scX(109)), toLY(sc(32)), toLZ(sc(9.2))]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.055,
      phase: 2.1,
    }),
    // 2F Navigation Hall terrace pennants
    Object.freeze({
      position: Object.freeze([toLX(scX(65)), toLY(sc(74)), toLZ(sc(50.2))]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.07,
      phase: 2.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(scX(97)), toLY(sc(74)), toLZ(sc(50.2))]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.07,
      phase: 3.5,
    }),
  ]);
}

function buildLocalSubmeshBuffers(dimX, dimY, dimZ, pivotGx, pivotGy, pivotGz, fillFn, isLod1) {
  const sg = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: VS });
  fillFn(sg);
  const meshed = sg.meshWithBakedAO({ lodStep: isLod1 ? 2 : 1 });
  const raw = Array.isArray(meshed) ? meshed : (meshed.buffers || []);
  // Shift submesh vertices so pivot sits strictly at local (0, 0, 0) - ZERO double-offset!
  const occ = measureOccupied(sg);
  const meshCenterX = (occ.minX + occ.maxX + 1) * 0.5;
  const meshCenterZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const dx = (meshCenterX - pivotGx) * VS;
  const dy = (occ.minY - pivotGy) * VS;
  const dz = (meshCenterZ - pivotGz) * VS;

  return raw.map((b) => {
    const pos = new Float32Array(b.positions);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    const idx = b.indices ? new Uint32Array(b.indices) : undefined;
    return {
      ...b,
      name: b.materialKey || 'default',
      positions: pos,
      indices: idx,
    };
  });
}

function measureOccupied(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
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

function attachKineticChildren(handle, isLod1) {
  const root = handle?.object3D;
  if (!root) return;
  if (!Array.isArray(root.children)) root.children = [];

  // 1. Swiveling West Pier Harbor Cargo Crane Boom (scaled 1.6x to 0.0625m)
  const craneBufs = buildLocalSubmeshBuffers(46, 24, 16, 6, 3, 8, (sg) => {
    for (let i = 0; i <= 32; i += 1) {
      const by = 3 + Math.floor(i * 0.45);
      sg.box(6 + i, by, 7, 8 + i, by + 2, 9, PAINT_TEAK, MAT_WOOD);
    }
    sg.box(5, 2, 5, 10, 6, 11, PAINT_IRON, MAT_METAL);
    // Counterweight stone block on -X
    sg.box(0, 3, 6, 5, 7, 10, PAINT_BLUE, MAT_STONE);
    // Hanging hoist cable & bronze pulley hook at boom tip
    sg.box(38, 5, 7, 39, 18, 8, PAINT_IRON, MAT_METAL);
    sg.box(36, 2, 6, 41, 5, 10, PAINT_BRONZE, MAT_METAL);
  }, isLod1);

  // 2. Swinging Customs Archway Oak-and-Iron Gate Leaf (hinge at x=122, y=11, z=125)
  const gateBufs = buildLocalSubmeshBuffers(22, 38, 6, 1, 0, 3, (sg) => {
    sg.box(0, 0, 2, 19, 35, 3, PAINT_TEAK_DARK, MAT_WOOD);
    sg.box(0, 5, 1, 19, 7, 4, PAINT_IRON, MAT_METAL);
    sg.box(0, 17, 1, 19, 19, 4, PAINT_IRON, MAT_METAL);
    sg.box(0, 30, 1, 19, 32, 4, PAINT_IRON, MAT_METAL);
    sg.box(14, 16, 1, 16, 19, 4, PAINT_BRONZE_LT, MAT_METAL);
  }, isLod1);

  // 3. Rotating Bronze Fresnel Lens Cage inside Beacon Lantern (centered on pivot)
  const fresnelBufs = buildLocalSubmeshBuffers(20, 16, 20, 10, 8, 10, (sg) => {
    for (const [dx, dz] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) {
      sg.box(10 + dx, 2, 10 + dz, 10 + dx + 1, 13, 10 + dz + 1, PAINT_BRONZE, MAT_METAL);
    }
    sg.box(3, 2, 3, 17, 3, 17, PAINT_BRONZE_LT, MAT_METAL);
    sg.box(3, 12, 3, 17, 13, 17, PAINT_BRONZE_LT, MAT_METAL);
    sg.clearBox(5, 2, 5, 15, 13, 15);
  }, isLod1);

  // 4. Summit Maritime Weathervane (centered on finial tip)
  const vaneBufs = buildLocalSubmeshBuffers(22, 10, 6, 11, 3, 3, (sg) => {
    sg.box(2, 3, 2, 19, 5, 3, PAINT_BRONZE_LT, MAT_METAL);
    sg.box(17, 1, 2, 21, 7, 3, PAINT_BRONZE, MAT_METAL);
    sg.box(0, 1, 2, 5, 7, 3, PAINT_IRON, MAT_METAL);
  }, isLod1);

  const defs = [
    { kp: kineticParts[0], buffers: craneBufs },
    { kp: kineticParts[1], buffers: gateBufs },
    { kp: kineticParts[2], buffers: fresnelBufs },
    { kp: kineticParts[3], buffers: vaneBufs },
  ];

  for (const { kp, buffers } of defs) {
    root.children.push({
      name: kp.node,
      isBone: true,
      position: [...kp.position],
      pivot: [...kp.pivot],
      rotation: [0, 0, 0],
      buffers,
      children: [],
    });
  }
}

function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "harbor_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 11563,
    spillRimY: 0.7,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "harbor_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 1.25,
          y: 0.7,
          z: 5.375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.925,
      }),
      Object.freeze({
        id: "harbor_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 1.25,
          y: 0.85,
          z: 4.3688,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "harbor_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 1.25,
      y: 0.95,
      z: 5.375,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildQuayAndBasin(g);
  buildGroundCustomsHouse(g, glassPanes);
  buildQuayStairAndUpperHall(g, glassPanes);
  buildOctagonalBeaconTower(g, glassPanes);

  const clothParts = buildClothParts();

  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    groundOffsetY: 0,
  });

  attachKineticChildren(handle, isLod1);
  fixInvertedWinding(handle?.object3D);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default Object.freeze({
  entryId,
  id: entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
  buildVisual,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,14.5,13.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":6.4,"hz":5.55,"floorY":0,"ceiling":12.325}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
