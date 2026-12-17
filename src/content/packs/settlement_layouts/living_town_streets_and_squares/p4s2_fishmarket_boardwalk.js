/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_fishmarket_boardwalk.js
 * Phase 4 Wave P4B13 (Cross-Seat neon02) Building Asset Upgrade:
 * `c8_str_fishmarket_boardwalk` - 鱼市木栈桥 (Canal-Side Pine Fishmarket Boardwalk).
 *
 * Waterfront Commerce Architecture & Upgrades:
 *  - Grounded granite canal bed, tide-moss embankment quay, and tarred-pine piling
 *    trestle boardwalk (`12.0m x 9.6m x 6.9m`, VS = 0.1m, front +Z) with arched
 *    canal sluice, mooring bollards, and three-sided stepped timber approaches.
 *  - Twin-bay north quay fishmarket pavilion with dressed-stone wainscot, weathered
 *    pine backwall, 2 recessed glazed clerestory transoms + 2 glazed display vitrines
 *    (`glassPanes = 4`), solid watertight nautical blue-and-cream striped pitched roof,
 *    fresh-catch counters, brine barrels, multi-tier fish-drying racks, and iron-bound
 *    fishmonger ice & tally strongbox (`storageProfile: 24 slots`).
 *  - Strict v2 `waterLayout` (zero static water voxels): 1 dry-carved bluestone
 *    `live_fish_holding_pool` on the boardwalk deck with bronze aerator `pour` flow +
 *    1 `canal_under_boardwalk_channel` pool beneath the southern pier fed by a quay
 *    sluice `pour` flow.
 *  - South (+Z) canal-skiff unloading gantry with stepped stone plinths, 4 warm night
 *    fishmarket lanterns (`emissive_glow` 3x3x3), 8 nautical guild pennants & awning
 *    valances (`clothParts`), and 3 separable kinetic sub-meshes: swinging
 *    `fishmarket_hoist_pulley` (`oscillate`), hinged `fish_ice_chest_lid`
 *    (`actuator`+`rotate`), and wind-reactive bronze `fishmarket_gale_vane` (`wind`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_fishmarket_boardwalk';

const VS = 0.1; // 0.10m per voxel
const W = 120;
const H = 72;
const D = 96;

const MID_X = 60;
const DECK_Y = 16; // Walkable pine boardwalk deck top at y=16 (1.6m above canal bed y=0)

// North quay fishmarket pavilion footprint
const PAV_X0 = 12;
const PAV_X1 = 108;
const PAV_Z0 = 8;
const PAV_Z1 = 34;
const PAV_EAVE = 46;

// Boardwalk deck span over canal pilings
const DECK_Z0 = 34;
const DECK_Z1 = 68;

// South waterside unloading gantry
const GANTRY_Z = 66;

// Dry-carved live-fish holding pool on boardwalk deck (strict v2 waterLayout)
const LIVE_X0 = 49;
const LIVE_X1 = 71;
const LIVE_Z0 = 42;
const LIVE_Z1 = 52;
const LIVE_FLOOR_Y = DECK_Y + 2;
const LIVE_LEVEL_Y = DECK_Y + 6;
const LIVE_RIM_Y = DECK_Y + 8;

// Southern canal water channel beneath & seaward of boardwalk (strict v2 waterLayout)
const CANAL_X0 = 10;
const CANAL_X1 = 110;
const CANAL_Z0 = 66;
const CANAL_Z1 = 90;
const CANAL_FLOOR_Y = 2;
const CANAL_LEVEL_Y = 10;
const CANAL_RIM_Y = DECK_Y - 1;

const HOIST_NODE = 'fishmarket_hoist_pulley';
const CHEST_NODE = 'fish_ice_chest_lid';
const VANE_NODE = 'fishmarket_gale_vane';

export const spec = Object.freeze({
  id: entryId,
  name: '鱼市木栈桥',
  nameEn: 'Canal-Side Pine Fishmarket Boardwalk',
  category: 'building',
  subCategory: 'canal_quay_fishmarket',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'street_fishmarket_boardwalk',
  footprintM: Object.freeze([12.0, 9.6]),
  heightM: 6.9,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.8,
  doorClearHeightM: 3.0,
  groundOffsetY: 0,
  style: 'greyharbor_canal_pine_fishmarket_boardwalk',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'canal_waterfront_piling_boardwalk_with_skiff_unloading_gantry_and_live_fish_pool',
    openings: Object.freeze(['south_gantry_landing', 'canal_slip_channel']),
    ornament: Object.freeze(['tarred_pine_pilings_with_x_bracing', 'unloading_gantry_hoist', 'twin_gantry_lanterns', 'nautical_guild_pennants']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'dressed_bluestone_quay_backwall_with_weathered_pine_cladding_and_clerestory_windows',
    openings: Object.freeze(['north_pavilion_transoms_2']),
    ornament: Object.freeze(['bluestone_wainscot', 'nautical_striped_pitched_roof', 'rear_coastal_banners', 'bronze_fish_weathervane']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_fresh_catch_stall_flank_with_stepped_quay_approach_and_windbreak_tarp',
    openings: Object.freeze(['west_boardwalk_entry', 'smoked_fish_display_vitrine']),
    ornament: Object.freeze(['brine_barrels', 'striped_eave_bargeboard', 'west_windbreak_cloth']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_fish_drying_rack_and_curing_bay_with_stepped_quay_approach_and_sluice_spout',
    openings: Object.freeze(['east_boardwalk_entry', 'brine_jar_display_vitrine']),
    ornament: Object.freeze(['multi_tier_drying_racks', 'east_windbreak_cloth', 'mooring_bollards']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.0]),
  zones: Object.freeze([
    Object.freeze({ id: 'waterfront_boardwalk_promenade', floor: 0, purpose: 'walkable_pine_promenade_and_live_fish_pool' }),
    Object.freeze({ id: 'west_fresh_catch_stall', floor: 0, purpose: 'iced_silver_fish_counter_and_brine_barrels' }),
    Object.freeze({ id: 'east_curing_and_drying_bay', floor: 0, purpose: 'salted_fish_drying_racks_and_ice_chest' }),
    Object.freeze({ id: 'south_skiff_unloading_gantry', floor: 0, purpose: 'canal_skiff_hoist_and_mooring_bollards' }),
  ]),
});

function makeSocket(id, kind, label, pos, approachOffset, facing, part) {
  const [x, y, z] = pos;
  const [ax, ay, az] = approachOffset;
  const ap = Object.freeze({ x: +(x + ax).toFixed(3), y: +(y + ay).toFixed(3), z: +(z + az).toFixed(3) });
  const cp = Object.freeze({ x, y, z });
  return Object.freeze({
    id,
    kind,
    label,
    facing,
    ...(part ? { part } : {}),
    position: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: ap }),
    contactLocal: Object.freeze({ position: cp }),
    exitLocal: Object.freeze({ position: ap }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'greyharbor_canal_fishmarket',
  storageProfile: Object.freeze({
    id: 'fishmonger_ice_strongbox',
    kind: 'iron_bound_fish_ice_chest',
    slots: 24,
    tags: Object.freeze(['fresh_fish', 'salted_fillets', 'crushed_ice', 'brine_jars', 'catch_ledgers']),
  }),
  interactionSockets: Object.freeze([
    makeSocket('west_fish_counter', 'counter', '西棚鲜鱼冰槽摊台', [-2.6, 1.7, -1.9], [0, 0, 0.9], '+Z'),
    makeSocket('east_curing_counter', 'counter', '东棚咸鱼干货摊台', [2.6, 1.7, -1.9], [0, 0, 0.9], '+Z'),
    makeSocket('fishmonger_ice_strongbox', 'storage', '鱼市铁箍冰藏货箱', [3.2, 1.7, -3.1], [0, 0, 0.8], '+Z'),
    makeSocket('ice_chest_lid_latch', 'control', '启闭冰藏货箱盖', [3.2, 1.9, -3.0], [0, 0, 0.8], '+Z', CHEST_NODE),
    makeSocket('live_fish_holding_pool', 'water', '活鱼青石蓄水池', [0.0, 1.7, -0.1], [0, 0, 0.9], '+Z'),
    makeSocket('canal_skiff_landing', 'water', '栈桥南岸活水渠', [0.0, 1.7, 2.2], [0, 0, -0.9], '-Z'),
    makeSocket('gantry_night_beacon', 'light', '栈桥渔市夜航灯', [0.0, 2.2, 1.8], [0, 0, -0.8], '-Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    label: '渔船卸货滑轮吊筐',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0, 3.8, 1.8]),
    amplitude: 0.16,
    speed: 1.25,
    phase: 0.3,
  }),
  Object.freeze({
    id: CHEST_NODE,
    node: CHEST_NODE,
    label: '鱼市冰藏箱铁箍盖',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([3.2, 2.3, -3.4]),
    minAngle: 0,
    maxAngle: 1.45,
    speed: 2.0,
    phase: 0.0,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊青铜鱼形风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 6.0, -2.7]),
    amplitude: 0.4,
    speed: 1.05,
    phase: 0.8,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'west_fish_counter', kind: 'counter', socket: 'west_fish_counter', at: Object.freeze([-2.6, 1.7, -1.9]) }),
    Object.freeze({ id: 'east_curing_counter', kind: 'counter', socket: 'east_curing_counter', at: Object.freeze([2.6, 1.7, -1.9]) }),
    Object.freeze({
      id: 'fishmonger_ice_strongbox',
      kind: 'storage',
      socket: 'fishmonger_ice_strongbox',
      at: Object.freeze([3.2, 1.7, -3.1]),
      slots: 24,
      accepts: Object.freeze(['fresh_fish', 'salted_fillets', 'crushed_ice', 'brine_jars', 'catch_ledgers']),
    }),
    Object.freeze({ id: 'ice_chest_lid_latch', kind: 'control', socket: 'ice_chest_lid_latch', node: CHEST_NODE, at: Object.freeze([3.2, 1.9, -3.0]) }),
    Object.freeze({ id: 'live_fish_holding_pool', kind: 'water', socket: 'live_fish_holding_pool', at: Object.freeze([0.0, 1.7, -0.1]) }),
    Object.freeze({ id: 'canal_skiff_landing', kind: 'water', socket: 'canal_skiff_landing', at: Object.freeze([0.0, 1.7, 2.2]) }),
    Object.freeze({ id: 'gantry_night_beacon', kind: 'light', socket: 'gantry_night_beacon', at: Object.freeze([0.0, 2.2, 1.8]) }),
  ]),
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.68,
    metalness: 0.34,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

function addPiling(g, cx, cz, yTop, pineDark, ironDark, capCol) {
  g.box(cx - 2, 0, cz - 2, cx + 2, yTop, cz + 2, pineDark);
  for (const by of [5, 12, yTop - 2]) {
    if (by >= 1 && by <= yTop) {
      g.box(cx - 2, by, cz - 2, cx + 2, by + 1, cz + 2, ironDark);
    }
  }
  if (capCol) {
    g.box(cx - 2, yTop, cz - 2, cx + 2, yTop + 1, cz + 2, capCol);
  }
}

function addBrineBarrel(g, cx, y0, cz, pineMid, pineLight, ironDark) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 7, cz + 2, pineMid);
  g.box(cx - 3, y0 + 1, cz - 2, cx + 3, y0 + 6, cz + 2, pineLight);
  g.box(cx - 2, y0 + 1, cz - 3, cx + 2, y0 + 6, cz + 3, pineLight);
  g.box(cx - 3, y0 + 2, cz - 3, cx + 3, y0 + 2, cz + 3, ironDark);
  g.box(cx - 3, y0 + 5, cz - 3, cx + 3, y0 + 5, cz + 3, ironDark);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // VoxelV3SurfaceCraft procedural material palette (20 distinct surfaces)
  const graniteBed = paint('ashlar', 0x3e474e);
  const bluestone = paint('ashlar', 0x566470);
  const stoneQuoin = paint('ashlar', 0x8f99a0);
  const capstone = paint('ashlar', 0xb7b8ae);
  const tideMoss = paint('plaster', 0x375946);
  const tarredPine = paint('timber', 0x2f231a);
  const pineBeam = paint('timber', 0x563d28);
  const pinePlank = paint('timber', 0x7b5a3c);
  const pineLight = paint('timber', 0x9c7852);
  const weatheredWall = paint('plaster', 0xd6cfc0);
  const nauticalBlue = paint('silk', 0x29527a);
  const sailCream = paint('silk', 0xe5dac4);
  const coralRed = paint('silk', 0xa33b30);
  const ochreTrim = paint('silk', 0xc99234);
  const silverFish = paint('glaze', 0x9bb5c7);
  const iceCrushed = paint('glaze', 0xd5e8f2);
  const reedCreel = paint('thatch', 0xb8965c);
  const ironDark = paint('metal', 0x262b32);
  const bronzeGold = paint('metal', 0xb88b3a);
  const copperCap = paint('tile', 0x3b7266);

  // 1. Grounded Granite Canal Bed & Perimeter Containment (`y = 0..2`, solid to y=0)
  g.box(6, 0, 6, W - 7, 1, D - 4, graniteBed);
  // Canal flank stone retaining walls framing the water channel (`x = 6..9` & `x = 111..114`, south sill `z = 90..92`)
  g.box(6, 0, 6, 9, DECK_Y - 1, D - 4, bluestone);
  g.box(W - 10, 0, 6, W - 7, DECK_Y - 1, D - 4, bluestone);
  g.box(6, 0, 90, W - 7, 4, 92, graniteBed);
  g.box(6, 2, 34, 9, 6, 90, tideMoss);
  g.box(W - 10, 2, 34, W - 7, 6, 90, tideMoss);

  // 2. North Dressed Bluestone Embankment Quay (`z = 6..34, y = 0..16`)
  g.box(8, 0, 6, W - 9, 6, 34, tideMoss);
  g.box(8, 6, 6, W - 9, DECK_Y - 2, 34, bluestone);
  g.box(8, DECK_Y - 1, 6, W - 9, DECK_Y, 34, capstone);
  // Arched drainage sluice opening on south face of north quay (`x = 54..66, z = 31..35, y = 3..11`)
  g.clearBox(54, 3, 30, 66, 10, 35);
  for (let gx = 56; gx <= 64; gx += 2) {
    g.box(gx, 3, 33, gx, 10, 33, ironDark);
  }
  // Bronze sluice discharge spout jutting south into `canal_under_boardwalk_channel` (`x = 58..62, z = 64..68, y = 12..14`)
  g.box(58, 12, 64, 62, 14, 68, bronzeGold);

  // 3. Tarred-Pine Piling Trestle & Walkable Plank Boardwalk (`z = 34..68, y = 16`)
  for (const pz of [42, 54, 66]) {
    for (const px of [14, 36, 60, 84, 106]) {
      addPiling(g, px, pz, pz === 66 ? DECK_Y + 6 : DECK_Y - 2, tarredPine, ironDark, pz === 66 ? bronzeGold : null);
    }
    g.box(10, DECK_Y - 3, pz - 1, W - 11, DECK_Y - 1, pz + 1, pineBeam);
    // Diagonal X-bracing between pilings
    for (let t = 0; t <= 10; t += 1) {
      const yD = 4 + Math.round((t / 10) * 10);
      g.box(16 + Math.round((t / 10) * 18), yD, pz, 17 + Math.round((t / 10) * 18), yD + 1, pz, pineBeam);
      g.box(104 - Math.round((t / 10) * 18), yD, pz, 105 - Math.round((t / 10) * 18), yD + 1, pz, pineBeam);
    }
  }
  for (const sx of [14, 36, 60, 84, 106]) {
    g.box(sx - 1, DECK_Y - 2, DECK_Z0, sx + 1, DECK_Y - 1, DECK_Z1, pineBeam);
  }
  // Anti-slip slatted pine boardwalk planking (`z = 34..68, y = DECK_Y`)
  for (let pz = DECK_Z0; pz <= DECK_Z1; pz += 2) {
    g.box(10, DECK_Y, pz, W - 11, DECK_Y, pz + 1, (pz % 4 === 0) ? pinePlank : pineLight);
  }
  // Timber edge bull-rails & west/east stepped quay entry stairs
  g.box(10, DECK_Y + 1, DECK_Z1 - 1, 44, DECK_Y + 2, DECK_Z1, tarredPine);
  g.box(76, DECK_Y + 1, DECK_Z1 - 1, W - 11, DECK_Y + 2, DECK_Z1, tarredPine);
  // Mooring bollards flanking south landing
  for (const bx of [24, 42, 78, 96]) {
    g.box(bx - 1, DECK_Y + 1, DECK_Z1 - 2, bx + 1, DECK_Y + 5, DECK_Z1, ironDark);
    g.box(bx - 2, DECK_Y + 5, DECK_Z1 - 3, bx + 2, DECK_Y + 6, DECK_Z1 + 1, bronzeGold);
  }
  // West & East stepped side ramps (`x = 6..10` and `x = 110..114`, `z = 40..54`)
  g.box(6, DECK_Y - 2, 40, 10, DECK_Y, 54, capstone);
  g.box(W - 11, DECK_Y - 2, 40, W - 7, DECK_Y, 54, capstone);

  // 4. Dry-Carved Bluestone Live-Fish Holding Pool on Boardwalk (`x = 48..72, z = 41..53`, zero static water!)
  g.box(LIVE_X0 - 1, DECK_Y + 1, LIVE_Z0 - 1, LIVE_X1 + 1, LIVE_RIM_Y, LIVE_Z1 + 1, bluestone);
  g.box(LIVE_X0 - 1, LIVE_RIM_Y, LIVE_Z0 - 1, LIVE_X1 + 1, LIVE_RIM_Y, LIVE_Z1 + 1, capstone);
  g.clearBox(LIVE_X0, LIVE_FLOOR_Y + 1, LIVE_Z0, LIVE_X1, LIVE_RIM_Y + 2, LIVE_Z1);
  // Bronze aerator pump standpipe on north rim (`x = 59..61, z = 39..43, y = 17..28`)
  g.box(59, DECK_Y + 1, 39, 61, DECK_Y + 11, 41, ironDark);
  g.box(59, DECK_Y + 10, 41, 61, DECK_Y + 11, 44, bronzeGold);

  // 5. South (+Z) Canal-Skiff Unloading Gantry (`z = GANTRY_Z = 66`)
  const gantryStamp = wallFrame(g, 'front', GANTRY_Z);
  steppedPier(gantryStamp, {
    center: MID_X - 16, base: DECK_Y, spring: DECK_Y + 15, half: 2,
    stone: bluestone, trim: capstone,
  });
  steppedPier(gantryStamp, {
    center: MID_X + 16, base: DECK_Y, spring: DECK_Y + 15, half: 2,
    stone: bluestone, trim: capstone,
  });
  for (const gx of [MID_X - 16, MID_X + 16]) {
    g.box(gx - 1, DECK_Y + 15, GANTRY_Z - 1, gx + 1, DECK_Y + 33, GANTRY_Z + 1, tarredPine);
    g.box(gx - 3, DECK_Y + 27, GANTRY_Z - 1, gx + 3, DECK_Y + 30, GANTRY_Z + 1, pineBeam);
  }
  g.box(MID_X - 20, DECK_Y + 31, GANTRY_Z - 2, MID_X + 20, DECK_Y + 34, GANTRY_Z + 2, tarredPine);
  g.box(MID_X - 21, DECK_Y + 35, GANTRY_Z - 3, MID_X + 21, DECK_Y + 36, GANTRY_Z + 3, nauticalBlue);
  g.box(MID_X - 18, DECK_Y + 37, GANTRY_Z - 2, MID_X + 18, DECK_Y + 37, GANTRY_Z + 2, copperCap);
  // Twin warm gantry night lanterns (`emissive_glow` 3x3x3)
  for (const lx of [MID_X - 11, MID_X + 11]) {
    g.box(lx, DECK_Y + 28, GANTRY_Z, lx, DECK_Y + 31, GANTRY_Z, ironDark);
    g.box(lx - 1, DECK_Y + 27, GANTRY_Z - 1, lx + 1, DECK_Y + 27, GANTRY_Z + 1, bronzeGold);
    g.box(lx - 1, DECK_Y + 24, GANTRY_Z - 1, lx + 1, DECK_Y + 26, GANTRY_Z + 1, 0xffd066, 'emissive_glow');
    g.box(lx - 1, DECK_Y + 23, GANTRY_Z - 1, lx + 1, DECK_Y + 23, GANTRY_Z + 1, ironDark);
  }
  // Gantry side pennant arms
  for (const px of [MID_X - 20, MID_X + 20]) {
    g.box(px - 2, DECK_Y + 29, GANTRY_Z + 1, px + 2, DECK_Y + 29, GANTRY_Z + 3, ironDark);
  }

  // 6. North Quay Twin-Bay Fishmarket Pavilion (`x = 12..108, z = 8..34, y = 16..60`)
  g.box(PAV_X0, DECK_Y + 1, PAV_Z0, PAV_X1, DECK_Y + 11, PAV_Z0 + 2, bluestone);
  g.box(PAV_X0, DECK_Y + 12, PAV_Z0, PAV_X1, PAV_EAVE, PAV_Z0 + 2, weatheredWall);
  // West & East partial wing walls
  g.box(PAV_X0, DECK_Y + 1, PAV_Z0, PAV_X0 + 2, DECK_Y + 11, PAV_Z0 + 12, bluestone);
  g.box(PAV_X0, DECK_Y + 12, PAV_Z0, PAV_X0 + 2, PAV_EAVE, PAV_Z0 + 12, weatheredWall);
  g.box(PAV_X1 - 2, DECK_Y + 1, PAV_Z0, PAV_X1, DECK_Y + 11, PAV_Z0 + 12, bluestone);
  g.box(PAV_X1 - 2, DECK_Y + 12, PAV_Z0, PAV_X1, PAV_EAVE, PAV_Z0 + 12, weatheredWall);

  // Heavy pine pavilion posts & rafters
  for (const px of [PAV_X0 + 1, 36, MID_X, 84, PAV_X1 - 1]) {
    g.box(px - 1, DECK_Y + 1, PAV_Z0, px + 1, PAV_EAVE + 2, PAV_Z0 + 2, tarredPine);
    g.box(px - 1, DECK_Y + 1, PAV_Z1 - 2, px + 1, PAV_EAVE, PAV_Z1, tarredPine);
    g.box(px - 1, PAV_EAVE - 2, PAV_Z0, px + 1, PAV_EAVE, PAV_Z1, pineBeam);
  }
  g.box(PAV_X0 - 1, PAV_EAVE - 2, PAV_Z1 - 2, PAV_X1 + 1, PAV_EAVE, PAV_Z1, tarredPine);
  g.box(PAV_X0 - 1, PAV_EAVE - 2, PAV_Z0, PAV_X1 + 1, PAV_EAVE, PAV_Z0 + 2, tarredPine);

  // 2 Recessed Glazed Clerestory Transom Windows in North Backwall (`glassPanes` #1 & #2)
  const glassRecords = [];
  for (const wx of [22, 86]) {
    g.box(wx - 1, DECK_Y + 15, PAV_Z0 - 1, wx + 11, DECK_Y + 24, PAV_Z0 + 3, tarredPine);
    g.clearBox(wx, DECK_Y + 16, PAV_Z0 - 2, wx + 10, DECK_Y + 23, PAV_Z0 + 4);
    g.box(wx + 5, DECK_Y + 16, PAV_Z0 + 1, wx + 5, DECK_Y + 23, PAV_Z0 + 1, tarredPine);
    glassRecords.push({ axis: 'z', x: wx + 5.5, y: DECK_Y + 20.0, z: PAV_Z0 + 1.5, w: 1.1, h: 0.8 });
  }

  // Solid Watertight Nautical Blue-and-Cream Striped Pitched Roof (`y = 46..60`)
  const pavMidZ = 21;
  for (let dz = 0; dz <= 16; dz += 1) {
    const ry = 59 - Math.floor((dz * 13) / 16);
    const zN = pavMidZ - dz;
    const zS = pavMidZ + dz;
    for (let sx = PAV_X0 - 3; sx <= PAV_X1 + 3; sx += 1) {
      const stripe = Math.floor((sx - PAV_X0 + 6) / 6) % 2 === 0 ? nauticalBlue : sailCream;
      if (zN >= 3 && zN < D) g.box(sx, ry - 1, zN, sx, ry, zN, stripe);
      if (zS >= 3 && zS < D) g.box(sx, ry - 1, zS, sx, ry, zS, stripe);
    }
    if (dz <= 12) {
      g.box(PAV_X0, PAV_EAVE, zN, PAV_X0 + 1, ry - 1, zS, pinePlank);
      g.box(PAV_X1 - 1, PAV_EAVE, zN, PAV_X1, ry - 1, zS, pinePlank);
    }
  }
  g.box(PAV_X0 - 3, 59, pavMidZ - 1, PAV_X1 + 3, 60, pavMidZ + 1, bronzeGold);
  g.box(MID_X - 2, 60, pavMidZ - 2, MID_X + 2, 60, pavMidZ + 2, copperCap);

  // Twin Warm Pavilion Eave Night Lanterns (`emissive_glow` 3x3x3)
  for (const lx of [36, 84]) {
    g.box(lx, PAV_EAVE - 4, PAV_Z1 - 1, lx, PAV_EAVE - 1, PAV_Z1 - 1, ironDark);
    g.box(lx - 1, PAV_EAVE - 7, PAV_Z1 - 2, lx + 1, PAV_EAVE - 5, PAV_Z1, 0xffd066, 'emissive_glow');
    g.box(lx - 1, PAV_EAVE - 4, PAV_Z1 - 2, lx + 1, PAV_EAVE - 4, PAV_Z1, bronzeGold);
  }
  // Rear banner hanger rods on north exterior
  for (const bx of [44, 76]) {
    g.box(bx - 3, 41, PAV_Z0 - 2, bx + 3, 41, PAV_Z0 - 1, ironDark);
  }

  // 7. West Bay: Fresh-Catch Iced Display Counter, Creels, Brine Barrels & Smoked-Fish Vitrine
  g.box(18, DECK_Y + 1, 25, 50, DECK_Y + 9, 31, pineBeam);
  g.box(17, DECK_Y + 10, 24, 51, DECK_Y + 10, 32, pineLight);
  // Crushed ice bed & silver fish rows on counter
  g.box(19, DECK_Y + 11, 25, 38, DECK_Y + 12, 30, iceCrushed);
  for (let fx = 21; fx <= 36; fx += 4) {
    g.box(fx, DECK_Y + 13, 26, fx + 2, DECK_Y + 13, 29, silverFish);
  }
  // Glazed smoked-fish display vitrine (`x = 40..49, z = 25..30`, `glassPanes` #3)
  g.box(40, DECK_Y + 11, 25, 49, DECK_Y + 18, 30, tarredPine);
  g.clearBox(41, DECK_Y + 12, 26, 48, DECK_Y + 17, 31);
  g.box(42, DECK_Y + 12, 27, 47, DECK_Y + 13, 29, coralRed);
  glassRecords.push({ axis: 'z', x: 45.0, y: DECK_Y + 15.0, z: 30.5, w: 0.8, h: 0.6 });
  // Back brine barrels & reed creels
  addBrineBarrel(g, 22, DECK_Y + 1, 15, pinePlank, pineLight, ironDark);
  addBrineBarrel(g, 30, DECK_Y + 1, 15, pinePlank, pineLight, ironDark);
  g.box(37, DECK_Y + 1, 13, 43, DECK_Y + 6, 19, reedCreel);

  // 8. East Bay: Fish-Drying Racks, Curing Counter, Glazed Brine Vitrine & Ice Strongbox Base
  g.box(70, DECK_Y + 1, 25, 102, DECK_Y + 9, 31, pineBeam);
  g.box(69, DECK_Y + 10, 24, 103, DECK_Y + 10, 32, pineLight);
  // Glazed brine-jar vitrine (`x = 71..80, z = 25..30`, `glassPanes` #4)
  g.box(71, DECK_Y + 11, 25, 80, DECK_Y + 18, 30, tarredPine);
  g.clearBox(72, DECK_Y + 12, 26, 79, DECK_Y + 17, 31);
  g.box(74, DECK_Y + 12, 27, 77, DECK_Y + 15, 29, ochreTrim);
  glassRecords.push({ axis: 'z', x: 76.0, y: DECK_Y + 15.0, z: 30.5, w: 0.8, h: 0.6 });
  // Multi-tier timber fish-drying rack (`x = 84..100, z = 25..30, y = 27..39`)
  g.box(84, DECK_Y + 11, 27, 85, DECK_Y + 23, 28, tarredPine);
  g.box(99, DECK_Y + 11, 27, 100, DECK_Y + 23, 28, tarredPine);
  for (const ry of [DECK_Y + 16, DECK_Y + 22]) {
    g.box(84, ry, 27, 100, ry, 28, pineBeam);
    for (let dx = 87; dx <= 97; dx += 3) {
      g.box(dx, ry - 4, 27, dx + 1, ry - 1, 28, silverFish);
    }
  }
  // Iron-bound Fishmonger Ice Strongbox base (`x = 87..97, z = 12..19, y = 17..23`, lid is kinetic CHEST_NODE!)
  g.box(87, DECK_Y + 1, 12, 97, DECK_Y + 7, 19, tarredPine);
  g.box(87, DECK_Y + 1, 12, 97, DECK_Y + 2, 19, ironDark);
  g.box(87, DECK_Y + 6, 12, 97, DECK_Y + 7, 19, ironDark);
  g.box(91, DECK_Y + 4, 19, 93, DECK_Y + 6, 20, bronzeGold);
  addBrineBarrel(g, 76, DECK_Y + 1, 15, pinePlank, pineLight, ironDark);

  // Align all dynamic channels & kinetic pivots to exact occupied voxel bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => +((vx - cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `fishmarket_glass_pane_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
        tint: 0xd8eaf4,
        opacity: 0.42,
      })
    )
  );

  // 8 Nautical Pennants, Pavilion Valances & Windbreak Tarps (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'gantry_west_pennant', axis: 'z', x: MID_X - 20, y: DECK_Y + 28, z: GANTRY_Z + 3, w: 0.55, h: 1.45, tint: 0x29527a, phase: 0.0 },
    { id: 'gantry_east_pennant', axis: 'z', x: MID_X + 20, y: DECK_Y + 28, z: GANTRY_Z + 3, w: 0.55, h: 1.45, tint: 0xa33b30, phase: 0.6 },
    { id: 'pav_west_valance', axis: 'z', x: 34, y: PAV_EAVE - 2, z: PAV_Z1 + 1, w: 2.0, h: 0.55, tint: 0x29527a, phase: 1.2 },
    { id: 'pav_east_valance', axis: 'z', x: 86, y: PAV_EAVE - 2, z: PAV_Z1 + 1, w: 2.0, h: 0.55, tint: 0xe5dac4, phase: 1.8 },
    { id: 'west_windbreak_tarp', axis: 'x', x: PAV_X0 - 1, y: PAV_EAVE - 4, z: 26, w: 1.4, h: 1.2, tint: 0xc99234, phase: 2.4 },
    { id: 'east_windbreak_tarp', axis: 'x', x: PAV_X1 + 1, y: PAV_EAVE - 4, z: 26, w: 1.4, h: 1.2, tint: 0x29527a, phase: 3.0 },
    { id: 'rear_west_banner', axis: 'z', x: 44, y: 40, z: PAV_Z0 - 2, w: 0.65, h: 1.5, tint: 0xa33b30, phase: 3.6 },
    { id: 'rear_east_banner', axis: 'z', x: 76, y: 40, z: PAV_Z0 - 2, w: 0.65, h: 1.5, tint: 0x29527a, phase: 4.2 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, b.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.09,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (2 pools + 2 pour flows, zero static water voxels)
  const makePool = (pid, x0, x1, z0, z1, by, ly, ry, waveM) => Object.freeze({
    id: pid,
    outlineXZ: Object.freeze([
      Object.freeze([toX(x0 + 0.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(z1 + 0.5)]),
      Object.freeze([toX(x0 + 0.5), toZ(z1 + 0.5)]),
    ]),
    bottomY: toY(by),
    levelY: toY(ly),
    rimY: toY(ry),
    waveM,
  });
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      makePool('live_fish_holding_pool', LIVE_X0, LIVE_X1, LIVE_Z0, LIVE_Z1, LIVE_FLOOR_Y, LIVE_LEVEL_Y, LIVE_RIM_Y, 0.02),
      makePool('canal_under_boardwalk_channel', CANAL_X0, CANAL_X1, CANAL_Z0, CANAL_Z1, CANAL_FLOOR_Y, CANAL_LEVEL_Y, CANAL_RIM_Y, 0.04),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'live_pool_aerator_pour',
        kind: 'pour',
        source: Object.freeze([toX(60), toY(DECK_Y + 10), toZ(44)]),
        receiver: 'live_fish_holding_pool',
        landingXZ: Object.freeze([toX(60), toZ(46)]),
        widthM: 0.14,
      }),
      Object.freeze({
        id: 'canal_sluice_pour',
        kind: 'pour',
        source: Object.freeze([toX(60), toY(13), toZ(68)]),
        receiver: 'canal_under_boardwalk_channel',
        landingXZ: Object.freeze([toX(60), toZ(72)]),
        widthM: 0.24,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Swinging Wrought-Iron Pulley Block & Catch Basket (8x14x8)
  const hoistGrid = new VoxelCraftGrid(8, 14, 8, { voxelSizeMeters: VS });
  hoistGrid.box(3, 6, 3, 4, 13, 4, ironDark);
  hoistGrid.box(2, 10, 2, 5, 12, 5, bronzeGold);
  hoistGrid.box(1, 0, 1, 6, 5, 6, reedCreel);
  hoistGrid.box(2, 5, 2, 5, 6, 5, silverFish);
  const hoistPivot = Object.freeze([toX(MID_X), toY(DECK_Y + 18), toZ(GANTRY_Z)]);

  // Sub-mesh B: Operable Hinged Ice Strongbox Lid (11x3x8)
  const chestGrid = new VoxelCraftGrid(11, 3, 8, { voxelSizeMeters: VS });
  chestGrid.box(0, 0, 0, 10, 1, 7, tarredPine);
  chestGrid.box(1, 2, 1, 9, 2, 6, pineBeam);
  chestGrid.box(0, 0, 0, 1, 2, 7, ironDark);
  chestGrid.box(9, 0, 0, 10, 2, 7, ironDark);
  chestGrid.box(4, 0, 7, 6, 1, 7, bronzeGold);
  const chestPivot = Object.freeze([toX(92), toY(DECK_Y + 8), toZ(15.5)]);

  // Sub-mesh C: Wind-Reactive Bronze Fish-Shaped Weathervane atop North Pavilion Ridge (12x9x4)
  const vaneGrid = new VoxelCraftGrid(12, 9, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, ironDark);
  vaneGrid.box(2, 5, 1, 9, 7, 2, bronzeGold);
  vaneGrid.box(0, 4, 1, 2, 8, 2, copperCap);
  vaneGrid.box(9, 6, 1, 11, 6, 2, bronzeGold);
  const vanePivot = Object.freeze([toX(MID_X), toY(60), toZ(pavMidZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hoistPivot }),
    Object.freeze({ ...kineticParts[1], pivot: chestPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.76,
    metalness: 0.24,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    waterLayout,
    kineticParts: resolvedKineticParts,
  });

  const hoistNode = buildKineticSubNode(HOIST_NODE, hoistGrid, hoistPivot, lodLevel);
  const chestNode = buildKineticSubNode(CHEST_NODE, chestGrid, chestPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    hoistNode,
    chestNode,
    vaneNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
