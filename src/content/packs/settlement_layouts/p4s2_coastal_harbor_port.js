/**
 * @file src/content/packs/settlement_layouts/p4s2_coastal_harbor_port.js
 * Phase 4 (Wave P4B01 Seat neon04) Complex Precinct Upgrade Module:
 * `c1_settle_planner_coastal_harbor_port` (Crescent Bay Deepwater Harbor Port Complex / 新月海湾深水商港建筑群)
 *
 * Complex Precinct Architecture & Craft Systems:
 *  1. Deepwater Harbor Basin & Stone Quay Esplanade (y = 0..6, flush grounded at bufMinY === 0):
 *     Coral-limestone seawall with bluestone coping, carved deepwater harbor basin (WaterLayout v2
 *     with tidal sluice spillway cascade), West timber cargo pier, iron mooring bollards, timber
 *     capstan, and swiveling harbor cargo crane (`harbor_cargo_crane_boom`).
 *  2. Ground-Floor Admiralty Customs House & Vaulted Port Arch (1F y = 6..44):
 *     Unobstructed central vaulted customs thoroughfare (2.80m wide x 3.00m clear) facing +Z quay
 *     and -Z town road, flanked by hollow walkable West Tariff Office and East Bonded Warehouse
 *     with interior arch doorways, recessed mullion windows (`glassPanes`), and swinging customs
 *     gate leaf (`harbor_customs_gate_leaf`).
 *  3. Continuous Even-Step Stone Quay Staircase & 2F Admiralty Chart Terrace (2F y = 44..82):
 *     19 solid-riser even steps (0.20m rise x 0.30m tread, 1.60m clear width, open headroom) linking
 *     the 1F quay directly to the 2F panoramic Chart Terrace and hollow walkable Harbor-Master
 *     Navigation Hall crowned by a watertight verdigris-copper hipped pavilion roof.
 *  4. East Octagonal Harbor Beacon Lighthouse & Semaphore Spire (y = 7..144):
 *     Banded coral-limestone and bluestone octagonal tower rising to an open lantern chamber with
 *     a 4x4x4 `emissive_glow` nighttime beacon core, rotating bronze Fresnel lens cage
 *     (`harbor_lighthouse_fresnel`), copper cupola, and wind-driven maritime weathervane
 *     (`harbor_semaphore_vane`).
 *  5. Static Top-Level Contracts:
 *     Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `waterLayout`, `furnishingMeta`,
 *     `kineticParts`, and `atomicSpec` (`version: 1`) passing `readAtomicSpec(entry)` and
 *     `readWaterLayout(entry.waterLayout)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_planner_coastal_harbor_port';

const VS = 0.1; // 0.10m per voxel -> 18.0m x 14.8m x 14.4m complex precinct
const DIM_X = 180;
const DIM_Y = 148;
const DIM_Z = 144;

// Exact occupied outer bounds: x = 4..175, y = 0..144, z = 4..141
const OCC_MIN_X = 4;
const OCC_MAX_X = 175;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 141;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 90.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 73.0

// Key structural elevations (voxels)
const DECK_Y = 6; // 0.60m quay esplanade & 1F floor surface
const FLOOR2_Y = 44; // 4.40m 2F Admiralty Chart Terrace & Navigation Hall floor
const EAVES2_Y = 82; // 8.20m 2F eaves plate
const ROOF2_PEAK = 108; // 10.80m navigation hall roof ridge
const LANTERN_Y = 108; // 10.80m beacon lantern sill
const TOWER_PEAK = 144; // 14.40m weathervane finial tip

// Main customs house plan bounds (for facadePlan)
const PLAN_A = 32;
const PLAN_B = 166;
const PLAN_C = 12;
const PLAN_D = 80;
const MID_X = 90;

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_WATER = 'water_surface';

// Immediate paint() calls with integer hex values (>= 12 distinct colors)
const PAL = Object.freeze({
  coralStone: 0xd8ccb4,
  paleAshlar: 0xe6dcc8,
  bluestone: 0x5c6976,
  cobbleMid: 0x8a8780,
  cobbleDark: 0x67655f,
  limePlaster: 0xeee5d3,
  shipTeak: 0x6b472b,
  teakDark: 0x472d1b,
  pineCrate: 0xb78852,
  copperTile: 0x458b7e,
  copperLight: 0x5da899,
  wroughtIron: 0x383e45,
  bronzeGold: 0xc89a42,
  deepWater: 0x1d5f78,
  beaconGlow: 0xffe082,
  lanternWarm: 0xffb84d,
  bannerTeal: 0x1e6b7b,
  bannerSaffron: 0xd99b26,
  bannerCrimson: 0x9c2f2f,
});

const PAINT_CORAL = paint('ashlar', PAL.coralStone);
const PAINT_ASHLAR = paint('ashlar', PAL.paleAshlar);
const PAINT_BLUE = paint('ashlar', PAL.bluestone);
const PAINT_COBBLE = paint('ashlar', PAL.cobbleMid);
const PAINT_PLASTER = paint('plaster', PAL.limePlaster);
const PAINT_TEAK = paint('timber', PAL.shipTeak);
const PAINT_TEAK_DARK = paint('timber', PAL.teakDark);
const PAINT_PINE = paint('timber', PAL.pineCrate);
const PAINT_COPPER = paint('tile', PAL.copperTile);
const PAINT_COPPER_LT = paint('tile', PAL.copperLight);
const PAINT_IRON = paint('metal', PAL.wroughtIron);
const PAINT_BRONZE = paint('metal', PAL.bronzeGold);

function toLX(gx) {
  return +((gx - CENTER_X) * VS).toFixed(4);
}
function toLY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLZ(gz) {
  return +((gz - CENTER_Z) * VS).toFixed(4);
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
  storyHeightsMeters: Object.freeze([3.8, 3.8]),
  door: Object.freeze({
    face: 'front',
    x: toLX(90),
    y: toLY(DECK_Y + 1),
    z: toLZ(80),
    widthMeters: 2.8,
    heightMeters: 3.0,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_customs_tariff_office',
      name: '一层西翼海政关税房',
      story: 1,
      floorY: toLY(DECK_Y + 1),
      ceilingY: toLY(FLOOR2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(36),
        maxX: toLX(72),
        minZ: toLZ(16),
        maxZ: toLZ(76),
      }),
    }),
    Object.freeze({
      id: 'east_bonded_cargo_warehouse',
      name: '一层东翼保税货仓',
      story: 1,
      floorY: toLY(DECK_Y + 1),
      ceilingY: toLY(FLOOR2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(108),
        maxX: toLX(144),
        minZ: toLZ(16),
        maxZ: toLZ(76),
      }),
    }),
    Object.freeze({
      id: 'upper_harbormaster_chart_hall',
      name: '二层港务海图导航大厅',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(EAVES2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(40),
        maxX: toLX(122),
        minZ: toLZ(18),
        maxZ: toLZ(44),
      }),
    }),
  ]),
});

// WaterLayout v2: convex deepwater harbor basin + tidal sluice spillway cascade
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'harbor_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLX(36), toLZ(115)]),
        Object.freeze([toLX(170), toLZ(115)]),
        Object.freeze([toLX(170), toLZ(138)]),
        Object.freeze([toLX(36), toLZ(138)]),
      ]),
      bottomY: 0.3,
      levelY: 0.52,
      rimY: 0.7,
      waveM: 0.04,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'quay_sluice_spillway',
      kind: 'cascade',
      source: Object.freeze([toLX(35), 0.95, toLZ(126)]),
      receiver: 'harbor_basin',
      landingXZ: Object.freeze([toLX(44), toLZ(126)]),
      widthM: 0.8,
      spanXZ: Object.freeze([0, 1]),
    }),
  ]),
});

// Static top-level kineticParts (4 named movable submeshes, strict schema)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'harbor_cargo_crane_boom',
    node: 'harbor_cargo_crane_boom',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(24), toLY(DECK_Y + 26), toLZ(122)]),
    position: Object.freeze([toLX(24), toLY(DECK_Y + 26), toLZ(122)]),
    rangeRad: 1.15,
    speed: 0.65,
  }),
  Object.freeze({
    id: 'harbor_customs_gate_leaf',
    node: 'harbor_customs_gate_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(76), toLY(DECK_Y + 1), toLZ(78)]),
    position: Object.freeze([toLX(76), toLY(DECK_Y + 1), toLZ(78)]),
    rangeRad: 1.35,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'harbor_lighthouse_fresnel',
    node: 'harbor_lighthouse_fresnel',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(149), toLY(LANTERN_Y + 10), toLZ(31)]),
    position: Object.freeze([toLX(149), toLY(LANTERN_Y + 10), toLZ(31)]),
    speed: 0.55,
  }),
  Object.freeze({
    id: 'harbor_semaphore_vane',
    node: 'harbor_semaphore_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(149), toLY(TOWER_PEAK - 2), toLZ(31)]),
    position: Object.freeze([toLX(149), toLY(TOWER_PEAK - 2), toLZ(31)]),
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
      toLX(90), toLY(DECK_Y + 1), toLZ(86),
      toLX(84), toLY(DECK_Y + 1), toLZ(79),
      toLX(90), toLY(DECK_Y + 1), toLZ(88),
      'harbor_customs_gate_leaf',
    ),
    makeSocket(
      'sock_tariff_counter',
      toLX(54), toLY(DECK_Y + 1), toLZ(52),
      toLX(54), toLY(DECK_Y + 1), toLZ(44),
      toLX(54), toLY(DECK_Y + 1), toLZ(54),
    ),
    makeSocket(
      'sock_bonded_storage',
      toLX(126), toLY(DECK_Y + 1), toLZ(46),
      toLX(126), toLY(DECK_Y + 1), toLZ(34),
      toLX(126), toLY(DECK_Y + 1), toLZ(48),
    ),
    makeSocket(
      'sock_crane_control',
      toLX(24), toLY(DECK_Y + 1), toLZ(114),
      toLX(24), toLY(DECK_Y + 1), toLZ(119),
      toLX(24), toLY(DECK_Y + 1), toLZ(112),
      'harbor_cargo_crane_boom',
    ),
    makeSocket(
      'sock_chart_table',
      toLX(81), toLY(FLOOR2_Y + 1), toLZ(38),
      toLX(81), toLY(FLOOR2_Y + 1), toLZ(31),
      toLX(81), toLY(FLOOR2_Y + 1), toLZ(40),
    ),
    makeSocket(
      'sock_beacon_switch',
      toLX(130), toLY(FLOOR2_Y + 1), toLZ(56),
      toLX(134), toLY(FLOOR2_Y + 1), toLZ(48),
      toLX(130), toLY(FLOOR2_Y + 1), toLZ(58),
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
      at: Object.freeze([toLX(76), toLY(DECK_Y + 1), toLZ(78)]),
    }),
    Object.freeze({
      id: 'port_tariff_counter',
      kind: 'counter',
      socket: 'sock_tariff_counter',
      at: Object.freeze([toLX(54), toLY(DECK_Y + 10), toLZ(42)]),
    }),
    Object.freeze({
      id: 'port_bonded_vault',
      kind: 'storage',
      socket: 'sock_bonded_storage',
      at: Object.freeze([toLX(126), toLY(DECK_Y + 10), toLZ(30)]),
      accepts: Object.freeze(['cargo', 'crate', 'trade_goods', 'supply']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_crane_winch',
      kind: 'control',
      socket: 'sock_crane_control',
      node: 'harbor_cargo_crane_boom',
      at: Object.freeze([toLX(24), toLY(DECK_Y + 12), toLZ(120)]),
    }),
    Object.freeze({
      id: 'port_navigation_desk',
      kind: 'station',
      domain: 'cartography',
      socket: 'sock_chart_table',
      at: Object.freeze([toLX(81), toLY(FLOOR2_Y + 10), toLZ(30)]),
    }),
    Object.freeze({
      id: 'port_beacon_lamp',
      kind: 'light',
      socket: 'sock_beacon_switch',
      at: Object.freeze([toLX(136), toLY(FLOOR2_Y + 12), toLZ(48)]),
    }),
  ]),
});

function buildQuayAndBasin(g) {
  // Full-perimeter flush foundation slab (y = 0..2) anchoring exact occupied bounds (4..175, 4..141)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, PAINT_COBBLE, MAT_STONE);

  // Main coral-limestone quay esplanade & north road apron (z = 4..114, y = 3..DECK_Y)
  g.box(OCC_MIN_X, 3, OCC_MIN_Z, OCC_MAX_X, DECK_Y, 114, PAINT_CORAL, MAT_STONE);
  g.box(OCC_MIN_X + 2, DECK_Y, OCC_MIN_Z + 2, OCC_MAX_X - 2, DECK_Y, 112, PAINT_COBBLE, MAT_STONE);

  // Bluestone seawall coping along the basin edge
  g.box(34, DECK_Y, 112, OCC_MAX_X, DECK_Y, 114, PAINT_BLUE, MAT_STONE);

  // Perimeter seawall enclosing the South deepwater harbor basin (x = 36..169, z = 115..137)
  g.box(OCC_MIN_X, 3, 138, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_BLUE, MAT_STONE);
  g.box(170, 3, 114, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_BLUE, MAT_STONE);
  g.box(OCC_MIN_X, 3, 114, 11, DECK_Y, OCC_MAX_Z, PAINT_BLUE, MAT_STONE);

  // West Timber Cargo Pier projecting into the harbor basin (x = 12..35, z = 112..137)
  g.box(12, 3, 112, 35, DECK_Y, 137, PAINT_CORAL, MAT_STONE);
  g.box(13, DECK_Y, 112, 34, DECK_Y, 136, PAINT_TEAK, MAT_WOOD);
  // Pier timber bumper fenders & carved tidal sluice spout on east face (x = 34..35, z = 122..130)
  g.box(34, DECK_Y + 1, 121, 35, DECK_Y + 5, 131, PAINT_BLUE, MAT_STONE);
  g.clearBox(34, DECK_Y + 2, 124, 35, DECK_Y + 4, 128);
  g.box(33, DECK_Y + 3, 124, 35, DECK_Y + 3, 128, PAL.deepWater, MAT_WATER);

  // Deepwater harbor basin surface voxels inside x = 36..169, z = 115..137 at y = 3..4
  g.box(36, 3, 115, 169, 4, 137, PAL.deepWater, MAT_WATER);

  // Iron mooring bollards along South quay edge (keeping central thoroughfare x = 74..106 clear)
  for (const bx of [44, 62, 118, 138, 158]) {
    g.box(bx, DECK_Y + 1, 112, bx + 2, DECK_Y + 6, 114, PAINT_IRON, MAT_METAL);
    g.box(bx - 1, DECK_Y + 6, 111, bx + 3, DECK_Y + 7, 115, PAINT_BRONZE, MAT_METAL);
  }

  // Timber cargo crane mast base on West Cargo Pier (x = 22..26, z = 120..124, y = 7..32)
  g.box(21, DECK_Y + 1, 119, 27, DECK_Y + 6, 125, PAINT_BLUE, MAT_STONE);
  g.box(23, DECK_Y + 7, 121, 25, DECK_Y + 27, 123, PAINT_TEAK_DARK, MAT_WOOD);
  g.box(22, DECK_Y + 14, 120, 26, DECK_Y + 15, 124, PAINT_IRON, MAT_METAL);
  g.box(22, DECK_Y + 24, 120, 26, DECK_Y + 25, 124, PAINT_IRON, MAT_METAL);

  // Moored cargo crates & barrels on East quay apron (x = 152..168, z = 88..104)
  g.box(152, DECK_Y + 1, 90, 162, DECK_Y + 9, 100, PAINT_PINE, MAT_WOOD);
  g.box(152, DECK_Y + 1, 90, 162, DECK_Y + 2, 100, PAINT_TEAK_DARK, MAT_WOOD);
  g.box(154, DECK_Y + 10, 92, 160, DECK_Y + 16, 98, PAINT_PINE, MAT_WOOD);
  g.box(164, DECK_Y + 1, 94, 170, DECK_Y + 7, 100, PAINT_TEAK, MAT_WOOD);

  // Twin Quay Guide Lantern Posts flanking central South approach (x = 70 & 110, z = 104)
  for (const lx of [70, 110]) {
    g.box(lx - 1, DECK_Y + 1, 103, lx + 1, DECK_Y + 5, 105, PAINT_BLUE, MAT_STONE);
    g.box(lx, DECK_Y + 6, 104, lx, DECK_Y + 20, 104, PAINT_IRON, MAT_METAL);
    g.box(lx - 1, DECK_Y + 21, 103, lx + 1, DECK_Y + 23, 105, PAL.lanternWarm, MAT_GLOW);
    g.box(lx - 2, DECK_Y + 24, 102, lx + 2, DECK_Y + 25, 106, PAINT_IRON, MAT_METAL);
  }
}

function carveArchWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe4a8 } = opts;
  const isSide = face === 'left' || face === 'right';
  const midU = (u0 + u1) * 0.5;
  const halfU = (u1 - u0) * 0.5;
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  // Carve full wall thickness (4 voxels deep) with arched top
  for (let u = u0; u <= u1; u += 1) {
    const du = Math.abs(u - midU);
    const archLift = Math.round(Math.sqrt(Math.max(0, halfU * halfU - du * du)) * 0.45);
    const topV = v1 + archLift;
    if (isSide) {
      g.clearBox(plane - 3, v0, u, plane + 3, topV, u);
      g.box(plane + outSign, topV + 1, u, plane + outSign * 2, topV + 2, u, PAINT_ASHLAR, MAT_STONE);
    } else {
      g.clearBox(u, v0, plane - 3, u, topV, plane + 3);
      g.box(u, topV + 1, plane + outSign, u, topV + 2, plane + outSign * 2, PAINT_ASHLAR, MAT_STONE);
    }
  }
  // Stone sill & timber jambs
  if (isSide) {
    g.box(plane - 1, v0 - 2, u0 - 2, plane + outSign * 2, v0 - 1, u1 + 2, PAINT_BLUE, MAT_STONE);
    g.box(plane, v0, u0 - 1, plane + outSign, v1, u0 - 1, PAINT_TEAK_DARK, MAT_WOOD);
    g.box(plane, v0, u1 + 1, plane + outSign, v1, u1 + 1, PAINT_TEAK_DARK, MAT_WOOD);
  } else {
    g.box(u0 - 2, v0 - 2, plane - 1, u1 + 2, v0 - 1, plane + outSign * 2, PAINT_BLUE, MAT_STONE);
    g.box(u0 - 1, v0, plane, u0 - 1, v1, plane + outSign, PAINT_TEAK_DARK, MAT_WOOD);
    g.box(u1 + 1, v0, plane, u1 + 1, v1, plane + outSign, PAINT_TEAK_DARK, MAT_WOOD);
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
  // Ground-floor Admiralty Customs House shell (x = 32..148, z = 12..80, y = 7..FLOOR2_Y)
  g.box(32, DECK_Y + 1, 12, 148, FLOOR2_Y, 80, PAINT_CORAL, MAT_STONE);
  // Rusticated bluestone plinth base course (y = 7..13)
  g.box(31, DECK_Y + 1, 11, 149, DECK_Y + 7, 81, PAINT_BLUE, MAT_STONE);
  // Hollow out West Tariff Office (x = 36..72, z = 16..76) and East Bonded Warehouse (x = 108..144, z = 16..76)
  g.clearBox(36, DECK_Y + 1, 16, 72, FLOOR2_Y - 2, 76);
  g.clearBox(108, DECK_Y + 1, 16, 144, FLOOR2_Y - 2, 76);

  // Central vaulted customs port passage (x = 76..104, z = 10..82, y = 7..36)
  for (let x = 76; x <= 104; x += 1) {
    const dx = Math.abs(x - 90);
    const archTop = 29 + Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.55);
    g.clearBox(x, DECK_Y + 1, 10, x, archTop, 82);
    // Arch voussoir molding on South (+Z) and North (-Z) portals
    g.box(x, archTop + 1, 80, x, archTop + 3, 82, PAINT_ASHLAR, MAT_STONE);
    g.box(x, archTop + 1, 10, x, archTop + 3, 12, PAINT_ASHLAR, MAT_STONE);
  }
  // Central keystone medallions
  g.box(88, 36, 80, 92, 41, 83, PAINT_BRONZE, MAT_METAL);
  g.box(88, 36, 9, 92, 41, 12, PAINT_BRONZE, MAT_METAL);

  // Interior connecting doorways from Central Passage into West Tariff Office & East Warehouse
  g.clearBox(72, DECK_Y + 1, 40, 76, DECK_Y + 26, 54);
  g.clearBox(104, DECK_Y + 1, 40, 108, DECK_Y + 26, 54);
  // South quay entry doorway into West Tariff Office & East cargo double-door
  g.clearBox(48, DECK_Y + 1, 76, 60, DECK_Y + 26, 82);
  g.clearBox(144, DECK_Y + 1, 52, 150, DECK_Y + 26, 66);

  // Stepped masonry pilasters on South (+Z) and North (-Z) facades
  for (const px of [32, 42, 68, 74, 106, 112, 138, 146]) {
    g.box(px, DECK_Y + 1, 80, px + 2, FLOOR2_Y, 82, PAINT_ASHLAR, MAT_STONE);
    g.box(px, DECK_Y + 1, 10, px + 2, FLOOR2_Y, 12, PAINT_ASHLAR, MAT_STONE);
  }
  // Belt cornice molding at FLOOR2_Y
  g.box(30, FLOOR2_Y - 1, 10, 150, FLOOR2_Y + 1, 82, PAINT_ASHLAR, MAT_STONE);

  // 1F Arched Mullion Windows on South, North, West, East facades
  carveArchWindow(g, glassPanes, { face: 'front', plane: 79, u0: 118, u1: 132, v0: 18, v1: 31 });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: 13, u0: 46, u1: 60, v0: 18, v1: 31 });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: 13, u0: 118, u1: 132, v0: 18, v1: 31 });
  carveArchWindow(g, glassPanes, { face: 'left', plane: 33, u0: 48, u1: 62, v0: 18, v1: 31 });
  carveArchWindow(g, glassPanes, { face: 'right', plane: 147, u0: 26, u1: 38, v0: 18, v1: 31 });

  // Fixed interior counters & shelving (keeping all doorways and rooms walkable)
  g.box(42, DECK_Y + 1, 38, 66, DECK_Y + 9, 43, PAINT_TEAK, MAT_WOOD);
  g.box(41, DECK_Y + 10, 37, 67, DECK_Y + 10, 44, PAINT_ASHLAR, MAT_STONE);
  // Bonded cargo shelf rack on North wall of East Warehouse
  g.box(116, DECK_Y + 1, 18, 136, DECK_Y + 18, 24, PAINT_TEAK_DARK, MAT_WOOD);
  g.box(118, DECK_Y + 2, 19, 126, DECK_Y + 8, 23, PAINT_PINE, MAT_WOOD);
  g.box(128, DECK_Y + 10, 19, 134, DECK_Y + 16, 23, PAINT_PINE, MAT_WOOD);
  // Interior ceiling warm lanterns (3x3x3 emissive_glow) with forged-iron suspension chains to ceiling
  g.box(54, FLOOR2_Y - 2, 46, 54, FLOOR2_Y, 46, PAINT_IRON, MAT_METAL);
  g.box(53, FLOOR2_Y - 5, 45, 55, FLOOR2_Y - 3, 47, PAL.lanternWarm, MAT_GLOW);
  g.box(126, FLOOR2_Y - 2, 46, 126, FLOOR2_Y, 46, PAINT_IRON, MAT_METAL);
  g.box(125, FLOOR2_Y - 5, 45, 127, FLOOR2_Y - 3, 47, PAL.lanternWarm, MAT_GLOW);
}

function buildQuayStairAndUpperHall(g, glassPanes) {
  // Continuous even-step West stone quay staircase (19 steps: +2y rise, 3z tread, 1.60m clear width)
  // Climbs from z = 88 (y = 8) up to top landing z = 14..32 (y = FLOOR2_Y = 44)
  for (let s = 0; s < 19; s += 1) {
    const sy = DECK_Y + 2 + s * 2; // 8, 10, ..., 44
    const sz1 = 88 - s * 3;
    const sz0 = Math.max(14, sz1 - 3);
    g.box(14, DECK_Y + 1, sz0, 31, sy, sz1, PAINT_CORAL, MAT_STONE);
    g.box(14, sy, sz0, 31, sy, sz1, PAINT_ASHLAR, MAT_STONE);
    // West bluestone parapet balustrade along stair outer edge
    g.box(13, sy + 1, sz0, 15, sy + 8, sz1, PAINT_BLUE, MAT_STONE);
  }
  // Top landing slab connecting stair to 2F Chart Terrace
  g.box(14, DECK_Y + 1, 14, 31, FLOOR2_Y, 33, PAINT_CORAL, MAT_STONE);
  g.box(14, FLOOR2_Y, 14, 31, FLOOR2_Y, 33, PAINT_ASHLAR, MAT_STONE);
  // Arched relieving alcove carved under the upper stair spandrel (West facade relief)
  g.clearBox(14, DECK_Y + 1, 22, 26, DECK_Y + 22, 34);
  g.box(14, DECK_Y + 23, 21, 16, DECK_Y + 25, 35, PAINT_BLUE, MAT_STONE);

  // 2F Open Panoramic Admiralty Chart Terrace floor (x = 32..148, z = 48..80, y = FLOOR2_Y)
  g.box(32, FLOOR2_Y, 12, 148, FLOOR2_Y, 80, PAINT_ASHLAR, MAT_STONE);
  // Terrace South & West stone balustrades (open at x = 32, z = 14..33 for stair arrival!)
  g.box(32, FLOOR2_Y + 1, 78, 148, FLOOR2_Y + 2, 80, PAINT_BLUE, MAT_STONE);
  g.box(32, FLOOR2_Y + 9, 78, 148, FLOOR2_Y + 10, 80, PAINT_TEAK, MAT_WOOD);
  for (let bx = 34; bx <= 146; bx += 6) {
    g.box(bx, FLOOR2_Y + 3, 78, bx + 2, FLOOR2_Y + 8, 80, PAINT_ASHLAR, MAT_STONE);
  }
  // West edge balustrade south of stair landing (z = 36..78)
  g.box(32, FLOOR2_Y + 9, 36, 34, FLOOR2_Y + 10, 78, PAINT_TEAK, MAT_WOOD);
  for (let bz = 38; bz <= 76; bz += 6) {
    g.box(32, FLOOR2_Y + 1, bz, 34, FLOOR2_Y + 8, bz + 2, PAINT_ASHLAR, MAT_STONE);
  }
  // Brass harbor spyglass pedestal on South terrace
  g.box(112, FLOOR2_Y + 1, 68, 114, FLOOR2_Y + 10, 70, PAINT_IRON, MAT_METAL);
  g.box(112, FLOOR2_Y + 11, 67, 114, FLOOR2_Y + 12, 74, PAINT_BRONZE, MAT_METAL);

  // 2F Harbor-Master Navigation Hall (x = 36..126, z = 14..48, y = FLOOR2_Y+1..EAVES2_Y)
  g.box(36, FLOOR2_Y + 1, 14, 126, EAVES2_Y, 48, PAINT_PLASTER, MAT_STONE);
  g.clearBox(40, FLOOR2_Y + 1, 18, 122, EAVES2_Y - 2, 44);
  // Wide arched doorway opening South onto Chart Terrace (x = 74..88, z = 44..50, y = 45..70)
  g.clearBox(74, FLOOR2_Y + 1, 43, 88, FLOOR2_Y + 26, 50);
  g.box(72, FLOOR2_Y + 1, 47, 73, FLOOR2_Y + 27, 49, PAINT_TEAK_DARK, MAT_WOOD);
  g.box(89, FLOOR2_Y + 1, 47, 90, FLOOR2_Y + 27, 49, PAINT_TEAK_DARK, MAT_WOOD);
  g.box(72, FLOOR2_Y + 27, 47, 90, FLOOR2_Y + 29, 50, PAINT_TEAK_DARK, MAT_WOOD);

  // Timber framing pilasters on 2F Navigation Hall (all 4 facades)
  for (const fx of [36, 54, 70, 92, 108, 124]) {
    g.box(fx, FLOOR2_Y + 1, 48, fx + 2, EAVES2_Y, 49, PAINT_TEAK_DARK, MAT_WOOD);
    g.box(fx, FLOOR2_Y + 1, 13, fx + 2, EAVES2_Y, 14, PAINT_TEAK_DARK, MAT_WOOD);
  }
  g.box(35, FLOOR2_Y + 1, 13, 127, FLOOR2_Y + 3, 49, PAINT_TEAK_DARK, MAT_WOOD);
  g.box(35, EAVES2_Y - 2, 13, 127, EAVES2_Y, 49, PAINT_TEAK_DARK, MAT_WOOD);

  // 2F Recessed Arched Mullion Windows on South, North, West facades
  carveArchWindow(g, glassPanes, { face: 'front', plane: 47, u0: 44, u1: 58, v0: FLOOR2_Y + 10, v1: FLOOR2_Y + 23 });
  carveArchWindow(g, glassPanes, { face: 'front', plane: 47, u0: 104, u1: 118, v0: FLOOR2_Y + 10, v1: FLOOR2_Y + 23 });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 46, u1: 60, v0: FLOOR2_Y + 10, v1: FLOOR2_Y + 23 });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 76, u1: 88, v0: FLOOR2_Y + 10, v1: FLOOR2_Y + 23 });
  carveArchWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 104, u1: 118, v0: FLOOR2_Y + 10, v1: FLOOR2_Y + 23 });
  carveArchWindow(g, glassPanes, { face: 'left', plane: 37, u0: 24, u1: 38, v0: FLOOR2_Y + 10, v1: FLOOR2_Y + 23 });

  // Fixed Admiralty Chart Table & Compass Rose inside 2F Navigation Hall
  g.box(74, FLOOR2_Y + 1, 26, 88, FLOOR2_Y + 9, 34, PAINT_TEAK, MAT_WOOD);
  g.box(73, FLOOR2_Y + 10, 25, 89, FLOOR2_Y + 10, 35, PAINT_ASHLAR, MAT_STONE);
  g.box(80, FLOOR2_Y + 11, 29, 82, FLOOR2_Y + 11, 31, PAINT_BRONZE, MAT_METAL);
  // 2F warm hanging lantern core with forged-iron suspension chain to ceiling
  g.box(81, EAVES2_Y - 2, 30, 81, EAVES2_Y, 30, PAINT_IRON, MAT_METAL);
  g.box(80, EAVES2_Y - 5, 29, 82, EAVES2_Y - 3, 31, PAL.lanternWarm, MAT_GLOW);

  // Watertight Verdigris-Copper Hipped Pavilion Roof (solid attic core above EAVES2_Y, zero slits!)
  const roofH = ROOF2_PEAK - EAVES2_Y; // 26
  const baseX0 = 31;
  const baseX1 = 131;
  const baseZ0 = 9;
  const baseZ1 = 53;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const t = dy / roofH;
    const insetX = Math.floor(t * 28);
    const insetZ = Math.floor(t * 20);
    const x0 = baseX0 + insetX;
    const x1 = baseX1 - insetX;
    const z0 = baseZ0 + insetZ;
    const z1 = baseZ1 - insetZ;
    const ry = EAVES2_Y + dy;
    const ryTop = Math.min(ROOF2_PEAK, ry + 1);
    const colFn = ((dy >> 1) % 2 === 0) ? PAINT_COPPER : PAINT_COPPER_LT;
    g.box(x0, ry, z0, x1, ryTop, z1, colFn, MAT_METAL);
    // Bronze hip ribs on the 4 corners
    if (x1 - x0 > 6 && z1 - z0 > 4) {
      g.box(x0, ry, z0, x0 + 1, ryTop, z0 + 1, PAINT_BRONZE, MAT_METAL);
      g.box(x1 - 1, ry, z0, x1, ryTop, z0 + 1, PAINT_BRONZE, MAT_METAL);
      g.box(x0, ry, z1 - 1, x0 + 1, ryTop, z1, PAINT_BRONZE, MAT_METAL);
      g.box(x1 - 1, ry, z1 - 1, x1, ryTop, z1, PAINT_BRONZE, MAT_METAL);
    }
  }
  // Gilded roof ridge bar & twin ornamental finials
  g.box(58, ROOF2_PEAK + 1, 30, 104, ROOF2_PEAK + 2, 32, PAINT_BRONZE, MAT_METAL);
  g.box(59, ROOF2_PEAK + 3, 30, 61, ROOF2_PEAK + 6, 32, PAINT_BRONZE, MAT_METAL);
  g.box(101, ROOF2_PEAK + 3, 30, 103, ROOF2_PEAK + 6, 32, PAINT_BRONZE, MAT_METAL);
}

function buildOctagonalBeaconTower(g, glassPanes) {
  // Grounded East Octagonal Harbor Beacon Lighthouse (center x = 149, z = 31, y = 7..TOWER_PEAK)
  const cx = 149;
  const cz = 31;

  // Square battered bluestone & coral-limestone base integrated with East wing (y = 7..FLOOR2_Y+6)
  g.box(134, DECK_Y + 1, 16, 164, FLOOR2_Y + 6, 46, PAINT_CORAL, MAT_STONE);
  g.box(133, DECK_Y + 1, 15, 165, DECK_Y + 8, 47, PAINT_BLUE, MAT_STONE);
  g.box(133, FLOOR2_Y + 4, 15, 165, FLOOR2_Y + 6, 47, PAINT_BLUE, MAT_STONE);

  // Tapered Octagonal Masonry Tower Shaft (y = FLOOR2_Y+7 .. LANTERN_Y-4)
  for (let y = FLOOR2_Y + 7; y <= LANTERN_Y - 4; y += 1) {
    const t = (y - (FLOOR2_Y + 7)) / (LANTERN_Y - 4 - (FLOOR2_Y + 7));
    const r = Math.round(14 - t * 3.5); // tapers 14 -> 10.5
    const oct = Math.round(r * 1.42);
    const isBand = (y % 12 === 0 || y % 12 === 1);
    const colFn = isBand ? PAINT_BLUE : PAINT_ASHLAR;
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
  for (const wy of [64, 86]) {
    g.clearBox(cx + 9, wy, cz - 1, cx + 14, wy + 7, cz + 1);
    g.box(cx + 9, wy + 1, cz, cx + 10, wy + 6, cz, PAL.lanternWarm, MAT_GLOW);
    g.clearBox(cx - 1, wy, cz + 9, cx + 1, wy + 7, cz + 14);
    g.box(cx, wy + 1, cz + 9, cx, wy + 6, cz + 10, PAL.lanternWarm, MAT_GLOW);
  }

  // Corbelled Stone Gallery Cornice & Iron Railing (y = LANTERN_Y-3 .. LANTERN_Y+2)
  for (let dy = 0; dy <= 3; dy += 1) {
    const r = 11 + dy;
    const oct = Math.round(r * 1.42);
    for (let x = cx - r; x <= cx + r; x += 1) {
      const ax = Math.abs(x - cx);
      for (let z = cz - r; z <= cz + r; z += 1) {
        const az = Math.abs(z - cz);
        if (ax + az > oct) continue;
        g.set(x, LANTERN_Y - 3 + dy, z, PAINT_BLUE(x, LANTERN_Y, z), MAT_STONE);
      }
    }
  }
  // Open Lantern Gallery Ring (y = LANTERN_Y+1 .. LANTERN_Y+18)
  // 4 forged-iron corner mullions framing the open beacon lantern
  for (const [dx, dz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) {
    g.box(cx + dx - 1, LANTERN_Y + 1, cz + dz - 1, cx + dx + 1, LANTERN_Y + 18, cz + dz + 1, PAINT_IRON, MAT_METAL);
  }
  // Beacon Crystal Core: 4x4x4 emissive_glow (>= 2x2x2 mandatory)
  g.box(cx - 2, LANTERN_Y + 7, cz - 2, cx + 2, LANTERN_Y + 12, cz + 2, PAL.beaconGlow, MAT_GLOW);
  // Pedestal directly under beacon core (connected to gallery slab, zero detached cells)
  g.box(cx - 3, LANTERN_Y + 1, cz - 3, cx + 3, LANTERN_Y + 6, cz + 3, PAINT_BRONZE, MAT_METAL);

  // 4 Lantern Room Glass Panes (N/S/E/W)
  glassPanes.push(
    Object.freeze({
      position: Object.freeze([toLX(cx + 0.5), toLY(LANTERN_Y + 10), toLZ(cz + 8.5)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0b8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(cx + 0.5), toLY(LANTERN_Y + 10), toLZ(cz - 7.5)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0b8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(cx + 8.5), toLY(LANTERN_Y + 10), toLZ(cz + 0.5)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xfff0b8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(cx - 7.5), toLY(LANTERN_Y + 10), toLZ(cz + 0.5)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(4), 0]),
      tint: 0xfff0b8,
    }),
  );

  // Solid Verdigris-Copper Octagonal Cupola Dome & Spire Finial (y = LANTERN_Y+18 .. TOWER_PEAK)
  for (let dy = 0; dy <= 18; dy += 1) {
    const t = dy / 18;
    const r = Math.max(1, Math.round(11 * Math.cos(t * Math.PI * 0.46)));
    const oct = Math.round(r * 1.42);
    const colFn = (dy % 3 === 0) ? PAINT_COPPER_LT : PAINT_COPPER;
    for (let x = cx - r; x <= cx + r; x += 1) {
      const ax = Math.abs(x - cx);
      for (let z = cz - r; z <= cz + r; z += 1) {
        const az = Math.abs(z - cz);
        if (ax + az > oct) continue;
        g.set(x, LANTERN_Y + 18 + dy, z, colFn(x, dy, z), MAT_METAL);
      }
    }
  }
  // Gilded finial rod connecting cleanly to weathervane pivot
  g.box(cx - 1, LANTERN_Y + 35, cz - 1, cx + 1, TOWER_PEAK, cz + 1, PAINT_BRONZE, MAT_METAL);
}

function buildClothParts() {
  return Object.freeze([
    // South customs arch flanking Admiralty banners
    Object.freeze({
      position: Object.freeze([toLX(71), toLY(32), toLZ(83.2)]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(109), toLY(32), toLZ(83.2)]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.7,
    }),
    // North town-side archway banners
    Object.freeze({
      position: Object.freeze([toLX(71), toLY(32), toLZ(9.2)]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerSaffron,
      pin: 'top',
      amplitude: 0.055,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(109), toLY(32), toLZ(9.2)]),
      size: Object.freeze([0.75, 1.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTeal,
      pin: 'top',
      amplitude: 0.055,
      phase: 2.1,
    }),
    // 2F Navigation Hall terrace pennants
    Object.freeze({
      position: Object.freeze([toLX(65), toLY(74), toLZ(50.2)]),
      size: Object.freeze([0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerCrimson,
      pin: 'top',
      amplitude: 0.07,
      phase: 2.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(97), toLY(74), toLZ(50.2)]),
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
  // Shift submesh vertices so pivot sits strictly at local (0, 0, 0) — ZERO double-offset!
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

  // 1. Swiveling West Pier Harbor Cargo Crane Boom (pivot at local 0,0,0 -> world [toLX(24), toLY(32), toLZ(122)])
  const craneBufs = buildLocalSubmeshBuffers(28, 14, 10, 4, 2, 5, (sg) => {
    // Diagonal timber jib boom extending +X over the harbor basin + hanging iron hook block
    for (let i = 0; i <= 20; i += 1) {
      const by = 2 + Math.floor(i * 0.45);
      sg.box(4 + i, by, 4, 5 + i, by + 1, 5, PAINT_TEAK, MAT_WOOD);
    }
    sg.box(3, 1, 3, 6, 4, 6, PAINT_IRON, MAT_METAL);
    // Counterweight beam on -X
    sg.box(0, 2, 4, 3, 4, 5, PAINT_BLUE, MAT_STONE);
    // Hanging hoist cable & iron cargo hook at boom tip
    sg.box(24, 3, 4, 24, 11, 5, PAINT_IRON, MAT_METAL);
    sg.box(23, 1, 3, 25, 3, 6, PAINT_BRONZE, MAT_METAL);
  }, isLod1);

  // 2. Swinging Customs Archway Oak-and-Iron Gate Leaf (hinge at x=76, y=7, z=78)
  const gateBufs = buildLocalSubmeshBuffers(14, 24, 4, 1, 0, 2, (sg) => {
    sg.box(0, 0, 1, 12, 22, 2, PAINT_TEAK_DARK, MAT_WOOD);
    sg.box(0, 3, 0, 12, 4, 3, PAINT_IRON, MAT_METAL);
    sg.box(0, 11, 0, 12, 12, 3, PAINT_IRON, MAT_METAL);
    sg.box(0, 19, 0, 12, 20, 3, PAINT_IRON, MAT_METAL);
    sg.box(9, 10, 0, 10, 12, 3, PAINT_BRONZE, MAT_METAL);
  }, isLod1);

  // 3. Rotating Bronze Fresnel Lens Cage inside Beacon Lantern (centered on pivot)
  const fresnelBufs = buildLocalSubmeshBuffers(12, 10, 12, 6, 5, 6, (sg) => {
    for (const [dx, dz] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) {
      sg.box(6 + dx, 1, 6 + dz, 6 + dx, 8, 6 + dz, PAINT_BRONZE, MAT_METAL);
    }
    sg.box(2, 1, 2, 10, 1, 10, PAINT_BRONZE, MAT_METAL);
    sg.box(2, 8, 2, 10, 8, 10, PAINT_BRONZE, MAT_METAL);
    sg.clearBox(3, 1, 3, 9, 8, 9);
  }, isLod1);

  // 4. Summit Maritime Weathervane (centered on finial tip)
  const vaneBufs = buildLocalSubmeshBuffers(14, 6, 4, 7, 2, 2, (sg) => {
    sg.box(1, 2, 1, 12, 3, 2, PAINT_BRONZE, MAT_METAL);
    sg.box(11, 1, 1, 13, 4, 2, PAINT_BRONZE, MAT_METAL);
    sg.box(0, 1, 1, 3, 4, 2, PAINT_IRON, MAT_METAL);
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

export function build(id = entryId, ctx = {}) {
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
    waterLayout,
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
  waterLayout,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
  buildVisual,
});
