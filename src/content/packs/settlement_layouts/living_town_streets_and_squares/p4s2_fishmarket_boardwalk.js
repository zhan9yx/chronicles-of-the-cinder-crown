/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_fishmarket_boardwalk.js
 * Phase 4 Wave P4B13 Building Asset Upgrade (Unified Standard Variant B, 6.25cm micro-voxel relief):
 * `c8_str_fishmarket_boardwalk` - 鱼市木栈桥 (Canal-Side Pine Fishmarket Boardwalk).
 *
 * Waterfront Commerce Architecture & Upgrades:
 *  - Grounded granite canal bed, tide-moss embankment quay, and tarred-pine piling
 *    trestle boardwalk (`10.8m x 8.8m x 6.1m`, VS = 0.0625m, front +Z) with `archRing`
 *    canal sluice, mooring bollards, and stepped timber/stone approaches.
 *  - Twin-bay north quay fishmarket pavilion with dressed-stone wainscot, `steppedPier`
 *    rear buttresses, weathered pine backwall, 2 recessed `archRing`-framed glazed
 *    clerestory transoms + 2 glazed display vitrines (`glassPanes = 4`), solid watertight
 *    nautical blue-and-cream striped pitched roof, fresh-catch counters, brine barrels,
 *    multi-tier fish-drying racks, and iron-bound fishmonger ice & tally strongbox
 *    (`storageProfile: 24 slots`).
 *  - Strict v2 `waterLayout` (zero static water voxels): 1 dry-carved bluestone
 *    `live_fish_holding_pool` on the boardwalk deck with bronze aerator `pour` flow +
 *    1 `canal_under_boardwalk_channel` pool beneath the southern pier fed by a quay
 *    sluice `pour` flow.
 *  - South (+Z) canal-skiff unloading gantry with `steppedPier` stone plinths and carved
 *    `archRing` portal span, 4 warm night fishmarket lanterns (`emissive_glow`), 8 nautical
 *    guild pennants & awning valances (`clothParts`), and 3 separable kinetic sub-meshes:
 *    swinging `fishmarket_hoist_pulley` (`oscillate`), hinged `fish_ice_chest_lid`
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
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_fishmarket_boardwalk';

const VS = 0.0625; // 6.25cm micro-voxel grid (1.6x upgrade from 0.10m)
const W = 192;
const H = 116;
const D = 154;

const MID_X = 96;
const DECK_Y = 26; // Walkable pine boardwalk deck top at y=26 (1.625m above canal bed y=0)

// North quay fishmarket pavilion footprint
const PAV_X0 = 19;
const PAV_X1 = 173;
const PAV_Z0 = 13;
const PAV_Z1 = 54;
const PAV_EAVE = 74;

// Boardwalk deck span over canal pilings
const DECK_Z0 = 54;
const DECK_Z1 = 109;

// South waterside unloading gantry
const GANTRY_Z = 106;

// Dry-carved live-fish holding pool on boardwalk deck (strict v2 waterLayout)
const LIVE_X0 = 78;
const LIVE_X1 = 114;
const LIVE_Z0 = 67;
const LIVE_Z1 = 83;
const LIVE_FLOOR_Y = DECK_Y + 3;
const LIVE_LEVEL_Y = DECK_Y + 10;
const LIVE_RIM_Y = DECK_Y + 13;

// Southern canal water channel beneath & seaward of boardwalk (strict v2 waterLayout)
const CANAL_X0 = 16;
const CANAL_X1 = 176;
const CANAL_Z0 = 106;
const CANAL_Z1 = 144;
const CANAL_FLOOR_Y = 3;
const CANAL_LEVEL_Y = 16;
const CANAL_RIM_Y = DECK_Y - 2;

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

function shadeHex(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function weatherPaint(surface, baseHex) {
  const fn = paint(surface, baseHex);
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const base = fn(qx, qy, qz);
    const wave = Math.sin(qx * 0.11 + qz * 0.13) * 0.026 + Math.cos(qy * 0.17 - qx * 0.07) * 0.022;
    let tint = 1 + wave;
    if (surface === 'ashlar') {
      const damp = qy <= 18 ? -0.07 * (1 - qy / 18) : 0;
      const sun = qy > 26 ? Math.min(0.05, (qy - 26) * 0.0014) : 0;
      tint += damp + sun;
    } else if (surface === 'timber') {
      const waterline = qy <= 24 ? -0.06 * (1 - qy / 24) : 0;
      const salt = qy > 28 ? Math.min(0.045, (qy - 28) * 0.001) : 0;
      tint += waterline + salt;
    } else if (surface === 'silk') {
      tint += Math.max(0, (qy - 72) / 30) * 0.07;
    }
    return shadeHex(base, tint);
  };
}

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
  g.box(cx - 3, 0, cz - 3, cx + 3, yTop, cz + 3, pineDark);
  for (const by of [8, 19, yTop - 3]) {
    if (by >= 1 && by <= yTop) {
      g.box(cx - 3, by, cz - 3, cx + 3, by + 1, cz + 3, ironDark);
    }
  }
  if (capCol) {
    g.box(cx - 3, yTop, cz - 3, cx + 3, yTop + 2, cz + 3, capCol);
  }
}

function addBrineBarrel(g, cx, y0, cz, pineMid, pineLight, ironDark) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 11, cz + 3, pineMid);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 9, cz + 3, pineLight);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 9, cz + 4, pineLight);
  g.box(cx - 4, y0 + 3, cz - 4, cx + 4, y0 + 4, cz + 4, ironDark);
  g.box(cx - 4, y0 + 8, cz - 4, cx + 4, y0 + 9, cz + 4, ironDark);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "live_fish_holding_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 1406,
    spillRimY: 2.4375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "live_fish_holding_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 2.4375,
          z: -0.1875,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: "live_fish_holding_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 2.5875,
          z: -0.5375,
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
  Object.freeze({
    id: "canal_under_boardwalk_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 31172,
    spillRimY: 1.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "canal_under_boardwalk_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.5,
          z: 2.9375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.95,
      }),
      Object.freeze({
        id: "canal_under_boardwalk_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.65,
          z: 1.9,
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
    id: "live_fish_holding_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 2.6875,
      z: -0.1875,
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
  const isCtxOnly = id && typeof id === 'object';
  const resolvedId = isCtxOnly ? entryId : (id || entryId);
  const resolvedCtx = isCtxOnly ? id : (ctx || {});
  const lodLevel = resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0;
  const isFar = lodLevel >= 1;

  const g = grid(W, H, D, VS);

  // VoxelV3SurfaceCraft procedural material palette (20 distinct weathered surfaces)
  const graniteBed = weatherPaint('ashlar', 0x3e474e);
  const bluestone = weatherPaint('ashlar', 0x566470);
  const stoneQuoin = weatherPaint('ashlar', 0x8f99a0);
  const capstone = weatherPaint('ashlar', 0xb7b8ae);
  const tideMoss = weatherPaint('plaster', 0x375946);
  const tarredPine = weatherPaint('timber', 0x2f231a);
  const pineBeam = weatherPaint('timber', 0x563d28);
  const pinePlank = weatherPaint('timber', 0x7b5a3c);
  const pineLight = weatherPaint('timber', 0x9c7852);
  const weatheredWall = weatherPaint('plaster', 0xd6cfc0);
  const nauticalBlue = weatherPaint('silk', 0x29527a);
  const sailCream = weatherPaint('silk', 0xe5dac4);
  const coralRed = weatherPaint('silk', 0xa33b30);
  const ochreTrim = weatherPaint('silk', 0xc99234);
  const silverFish = weatherPaint('glaze', 0x9bb5c7);
  const iceCrushed = weatherPaint('glaze', 0xd5e8f2);
  const reedCreel = weatherPaint('thatch', 0xb8965c);
  const ironDark = weatherPaint('metal', 0x262b32);
  const bronzeGold = weatherPaint('metal', 0xb88b3a);
  const copperCap = weatherPaint('tile', 0x3b7266);

  // 1. Grounded Granite Canal Bed & Perimeter Containment (`y = 0..2`, solid to y=0)
  // Occupied X: 10..182 (173 cells -> 10.8125m), Z: 8..148 (141 cells -> 8.8125m)
  g.box(10, 0, 10, 182, 2, 148, graniteBed);
  // Canal flank stone retaining walls framing the water channel (`x = 10..15` & `x = 177..182`, south sill `z = 144..148`)
  g.box(10, 0, 10, 15, DECK_Y - 1, 148, bluestone);
  g.box(177, 0, 10, 182, DECK_Y - 1, 148, bluestone);
  g.box(10, 0, 144, 182, 6, 148, graniteBed);
  g.box(10, 3, 54, 15, 10, 144, tideMoss);
  g.box(177, 3, 54, 182, 10, 144, tideMoss);

  // 2. North Dressed Bluestone Embankment Quay (`z = 10..54, y = 0..26`)
  g.box(13, 0, 10, 179, 10, 54, tideMoss);
  g.box(13, 10, 10, 179, DECK_Y - 3, 54, bluestone);
  g.box(13, DECK_Y - 2, 10, 179, DECK_Y, 54, capstone);

  // ArchitecturalRelief arched drainage sluice on south face of north quay (`z = 54`)
  const quayFrontStamp = wallFrame(g, 'front', 54);
  archRing(quayFrontStamp, {
    center: MID_X,
    spring: 9,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: bluestone,
    joint: graniteBed,
    key: capstone,
  });
  g.clearBox(86, 5, 48, 106, 16, 56);
  for (let gx = 89; gx <= 103; gx += 3) {
    g.box(gx, 5, 53, gx, 16, 53, ironDark);
  }
  // Bronze sluice discharge spout jutting south into `canal_under_boardwalk_channel`
  g.box(93, 19, 102, 99, 22, 109, bronzeGold);

  // 3. Tarred-Pine Piling Trestle & Walkable Plank Boardwalk (`z = 54..109, y = 26`)
  for (const pz of [67, 86, 106]) {
    for (const px of [22, 58, 96, 134, 170]) {
      addPiling(g, px, pz, pz === 106 ? DECK_Y + 10 : DECK_Y - 3, tarredPine, ironDark, pz === 106 ? bronzeGold : null);
    }
    g.box(16, DECK_Y - 5, pz - 2, 176, DECK_Y - 1, pz + 2, pineBeam);
    // Diagonal X-bracing between pilings
    for (let t = 0; t <= 14; t += 1) {
      const yD = 6 + Math.round((t / 14) * 16);
      const dx = Math.round((t / 14) * 29);
      g.box(25 + dx, yD, pz, 27 + dx, yD + 1, pz, pineBeam);
      g.box(167 - dx, yD, pz, 169 - dx, yD + 1, pz, pineBeam);
    }
  }
  for (const sx of [22, 58, 96, 134, 170]) {
    g.box(sx - 2, DECK_Y - 3, DECK_Z0, sx + 2, DECK_Y - 1, DECK_Z1, pineBeam);
  }
  // Anti-slip slatted pine boardwalk planking (`z = 54..109, y = DECK_Y`)
  for (let pz = DECK_Z0; pz <= DECK_Z1; pz += 3) {
    const pzEnd = Math.min(DECK_Z1, pz + 2);
    g.box(16, DECK_Y, pz, 176, DECK_Y, pzEnd, (Math.floor(pz / 3) % 2 === 0) ? pinePlank : pineLight);
  }
  // Timber edge bull-rails & west/east stepped quay entry stairs
  g.box(16, DECK_Y + 1, DECK_Z1 - 2, 70, DECK_Y + 3, DECK_Z1, tarredPine);
  g.box(122, DECK_Y + 1, DECK_Z1 - 2, 176, DECK_Y + 3, DECK_Z1, tarredPine);
  // Mooring bollards flanking south landing
  for (const bx of [38, 67, 125, 154]) {
    g.box(bx - 2, DECK_Y + 1, DECK_Z1 - 3, bx + 2, DECK_Y + 8, DECK_Z1, ironDark);
    g.box(bx - 3, DECK_Y + 8, DECK_Z1 - 4, bx + 3, DECK_Y + 10, DECK_Z1 + 1, bronzeGold);
  }
  // West & East stepped side ramps (`x = 10..16` and `x = 176..182`, `z = 64..86`)
  g.box(10, DECK_Y - 3, 64, 16, DECK_Y, 86, capstone);
  g.box(176, DECK_Y - 3, 64, 182, DECK_Y, 86, capstone);

  // 4. Dry-Carved Bluestone Live-Fish Holding Pool on Boardwalk (`x = 76..116, z = 65..85`, zero static water!)
  g.box(LIVE_X0 - 2, DECK_Y + 1, LIVE_Z0 - 2, LIVE_X1 + 2, LIVE_RIM_Y, LIVE_Z1 + 2, bluestone);
  g.box(LIVE_X0 - 2, LIVE_RIM_Y, LIVE_Z0 - 2, LIVE_X1 + 2, LIVE_RIM_Y, LIVE_Z1 + 2, capstone);
  g.clearBox(LIVE_X0, LIVE_FLOOR_Y + 1, LIVE_Z0, LIVE_X1, LIVE_RIM_Y + 3, LIVE_Z1);
  // Bronze aerator pump standpipe on north rim
  g.box(94, DECK_Y + 1, 62, 98, DECK_Y + 18, 66, ironDark);
  g.box(94, DECK_Y + 16, 66, 98, DECK_Y + 18, 70, bronzeGold);

  // 5. South (+Z) Canal-Skiff Unloading Gantry (`z = GANTRY_Z = 106`)
  const gantryStamp = wallFrame(g, 'front', GANTRY_Z);
  steppedPier(gantryStamp, {
    center: MID_X - 26,
    base: DECK_Y,
    spring: DECK_Y + 24,
    half: 3,
    stone: bluestone,
    trim: capstone,
  });
  steppedPier(gantryStamp, {
    center: MID_X + 26,
    base: DECK_Y,
    spring: DECK_Y + 24,
    half: 3,
    stone: bluestone,
    trim: capstone,
  });
  archRing(gantryStamp, {
    center: MID_X,
    spring: DECK_Y + 28,
    radius: 22,
    thickness: 3,
    depth: 3,
    stone: pineBeam,
    joint: tarredPine,
    key: bronzeGold,
  });

  for (const gx of [MID_X - 26, MID_X + 26]) {
    g.box(gx - 2, DECK_Y + 24, GANTRY_Z - 2, gx + 2, DECK_Y + 53, GANTRY_Z + 2, tarredPine);
    g.box(gx - 5, DECK_Y + 43, GANTRY_Z - 2, gx + 5, DECK_Y + 48, GANTRY_Z + 2, pineBeam);
  }
  g.box(MID_X - 32, DECK_Y + 50, GANTRY_Z - 3, MID_X + 32, DECK_Y + 55, GANTRY_Z + 3, tarredPine);
  g.box(MID_X - 34, DECK_Y + 56, GANTRY_Z - 4, MID_X + 34, DECK_Y + 58, GANTRY_Z + 4, nauticalBlue);
  g.box(MID_X - 29, DECK_Y + 59, GANTRY_Z - 3, MID_X + 29, DECK_Y + 60, GANTRY_Z + 3, copperCap);
  // Twin warm gantry night lanterns (`emissive_glow` 3x3x3)
  for (const lx of [MID_X - 18, MID_X + 18]) {
    g.box(lx, DECK_Y + 45, GANTRY_Z, lx, DECK_Y + 50, GANTRY_Z, ironDark);
    g.box(lx - 2, DECK_Y + 43, GANTRY_Z - 2, lx + 2, DECK_Y + 44, GANTRY_Z + 2, bronzeGold);
    g.box(lx - 1, DECK_Y + 39, GANTRY_Z - 1, lx + 1, DECK_Y + 42, GANTRY_Z + 1, 0xffd066, 'emissive_glow');
    g.box(lx - 2, DECK_Y + 38, GANTRY_Z - 2, lx + 2, DECK_Y + 38, GANTRY_Z + 2, ironDark);
  }
  // Gantry side pennant arms
  for (const px of [MID_X - 32, MID_X + 32]) {
    g.box(px - 3, DECK_Y + 46, GANTRY_Z + 2, px + 3, DECK_Y + 47, GANTRY_Z + 5, ironDark);
  }

  // 6. North Quay Twin-Bay Fishmarket Pavilion (`x = 19..173, z = 13..54, y = 26..97`)
  g.box(PAV_X0, DECK_Y + 1, PAV_Z0, PAV_X1, DECK_Y + 18, PAV_Z0 + 3, bluestone);
  g.box(PAV_X0, DECK_Y + 19, PAV_Z0, PAV_X1, PAV_EAVE, PAV_Z0 + 3, weatheredWall);
  // West & East partial wing walls
  g.box(PAV_X0, DECK_Y + 1, PAV_Z0, PAV_X0 + 3, DECK_Y + 18, PAV_Z0 + 19, bluestone);
  g.box(PAV_X0, DECK_Y + 19, PAV_Z0, PAV_X0 + 3, PAV_EAVE, PAV_Z0 + 19, weatheredWall);
  g.box(PAV_X1 - 3, DECK_Y + 1, PAV_Z0, PAV_X1, DECK_Y + 18, PAV_Z0 + 19, bluestone);
  g.box(PAV_X1 - 3, DECK_Y + 19, PAV_Z0, PAV_X1, PAV_EAVE, PAV_Z0 + 19, weatheredWall);

  // ArchitecturalRelief rear buttress piers & transom arches on North backwall (`z = PAV_Z0`)
  const rearStamp = wallFrame(g, 'rear', PAV_Z0);
  for (const pierX of [PAV_X0 + 2, MID_X, PAV_X1 - 2]) {
    steppedPier(rearStamp, {
      center: pierX,
      base: DECK_Y + 1,
      spring: PAV_EAVE - 2,
      half: 2,
      stone: bluestone,
      trim: stoneQuoin,
    });
  }

  // Heavy pine pavilion posts & rafters
  for (const px of [PAV_X0 + 2, 58, MID_X, 134, PAV_X1 - 2]) {
    g.box(px - 2, DECK_Y + 1, PAV_Z0, px + 2, PAV_EAVE + 3, PAV_Z0 + 3, tarredPine);
    g.box(px - 2, DECK_Y + 1, PAV_Z1 - 3, px + 2, PAV_EAVE, PAV_Z1, tarredPine);
    g.box(px - 2, PAV_EAVE - 3, PAV_Z0, px + 2, PAV_EAVE, PAV_Z1, pineBeam);
  }
  g.box(PAV_X0 - 2, PAV_EAVE - 3, PAV_Z1 - 3, PAV_X1 + 2, PAV_EAVE, PAV_Z1, tarredPine);
  g.box(PAV_X0 - 2, PAV_EAVE - 3, PAV_Z0, PAV_X1 + 2, PAV_EAVE, PAV_Z0 + 3, tarredPine);

  // 2 Recessed Glazed Clerestory Transom Windows in North Backwall (`glassPanes` #1 & #2)
  const glassRecords = [];
  for (const wx of [35, 138]) {
    g.box(wx - 2, DECK_Y + 24, PAV_Z0 - 1, wx + 18, DECK_Y + 38, PAV_Z0 + 4, tarredPine);
    g.clearBox(wx, DECK_Y + 26, PAV_Z0 - 3, wx + 16, DECK_Y + 36, PAV_Z0 + 5);
    if (!isFar) {
      g.box(wx + 8, DECK_Y + 26, PAV_Z0 + 1, wx + 8, DECK_Y + 36, PAV_Z0 + 2, tarredPine);
    }
    archRing(rearStamp, {
      center: wx + 8,
      spring: DECK_Y + 31,
      radius: 7,
      thickness: 2,
      depth: 2,
      stone: pineBeam,
      joint: tarredPine,
      key: stoneQuoin,
    });
    glassRecords.push({ axis: 'z', x: wx + 8.5, y: DECK_Y + 31.5, z: PAV_Z0 + 1.5, w: 1.1, h: 0.8 });
  }

  // Solid Watertight Nautical Blue-and-Cream Striped Pitched Roof (`y = 74..96`)
  const pavMidZ = 34;
  for (let dz = 0; dz <= 26; dz += 1) {
    const ry = 95 - Math.floor((dz * 21) / 26);
    const zN = pavMidZ - dz;
    const zS = pavMidZ + dz;
    for (let sx = PAV_X0 - 5; sx <= PAV_X1 + 5; sx += 1) {
      const stripe = Math.floor((sx - PAV_X0 + 10) / 10) % 2 === 0 ? nauticalBlue : sailCream;
      if (zN >= 8 && zN < D) g.box(sx, ry - 2, zN, sx, ry, zN, stripe);
      if (zS >= 8 && zS < D) g.box(sx, ry - 2, zS, sx, ry, zS, stripe);
    }
    if (dz <= 19) {
      g.box(PAV_X0, PAV_EAVE, zN, PAV_X0 + 2, ry - 1, zS, pinePlank);
      g.box(PAV_X1 - 2, PAV_EAVE, zN, PAV_X1, ry - 1, zS, pinePlank);
    }
  }
  g.box(PAV_X0 - 5, 94, pavMidZ - 2, PAV_X1 + 5, 96, pavMidZ + 2, bronzeGold);
  g.box(MID_X - 3, 96, pavMidZ - 3, MID_X + 3, 97, pavMidZ + 3, copperCap);

  // Twin Warm Pavilion Eave Night Lanterns (`emissive_glow` 3x3x3)
  for (const lx of [58, 134]) {
    g.box(lx, PAV_EAVE - 6, PAV_Z1 - 2, lx, PAV_EAVE - 1, PAV_Z1 - 2, ironDark);
    g.box(lx - 1, PAV_EAVE - 11, PAV_Z1 - 3, lx + 1, PAV_EAVE - 8, PAV_Z1 - 1, 0xffd066, 'emissive_glow');
    g.box(lx - 2, PAV_EAVE - 7, PAV_Z1 - 4, lx + 2, PAV_EAVE - 6, PAV_Z1, bronzeGold);
  }
  // Rear banner hanger rods on north exterior
  for (const bx of [70, 122]) {
    g.box(bx - 5, 66, PAV_Z0 - 3, bx + 5, 67, PAV_Z0 - 1, ironDark);
  }

  // 7. West Bay: Fresh-Catch Iced Display Counter, Creels, Brine Barrels & Smoked-Fish Vitrine
  g.box(29, DECK_Y + 1, 40, 80, DECK_Y + 14, 50, pineBeam);
  g.box(27, DECK_Y + 15, 38, 82, DECK_Y + 16, 51, pineLight);
  // Crushed ice bed & silver fish rows on counter
  g.box(30, DECK_Y + 17, 40, 61, DECK_Y + 19, 48, iceCrushed);
  for (let fx = 34; fx <= 58; fx += 6) {
    g.box(fx, DECK_Y + 20, 42, fx + 3, DECK_Y + 21, 46, silverFish);
  }
  // Glazed smoked-fish display vitrine (`x = 64..78, z = 40..48`, `glassPanes` #3)
  g.box(64, DECK_Y + 17, 40, 78, DECK_Y + 29, 48, tarredPine);
  g.clearBox(66, DECK_Y + 19, 42, 76, DECK_Y + 27, 50);
  g.box(67, DECK_Y + 19, 43, 75, DECK_Y + 21, 46, coralRed);
  glassRecords.push({ axis: 'z', x: 71.5, y: DECK_Y + 23.5, z: 48.5, w: 0.8, h: 0.6 });
  // Back brine barrels & reed creels
  addBrineBarrel(g, 35, DECK_Y + 1, 24, pinePlank, pineLight, ironDark);
  addBrineBarrel(g, 48, DECK_Y + 1, 24, pinePlank, pineLight, ironDark);
  g.box(59, DECK_Y + 1, 21, 69, DECK_Y + 10, 30, reedCreel);

  // 8. East Bay: Fish-Drying Racks, Curing Counter, Glazed Brine Vitrine & Ice Strongbox Base
  g.box(112, DECK_Y + 1, 40, 163, DECK_Y + 14, 50, pineBeam);
  g.box(110, DECK_Y + 15, 38, 165, DECK_Y + 16, 51, pineLight);
  // Glazed brine-jar vitrine (`x = 114..128, z = 40..48`, `glassPanes` #4)
  g.box(114, DECK_Y + 17, 40, 128, DECK_Y + 29, 48, tarredPine);
  g.clearBox(116, DECK_Y + 19, 42, 126, DECK_Y + 27, 50);
  g.box(118, DECK_Y + 19, 43, 124, DECK_Y + 24, 46, ochreTrim);
  glassRecords.push({ axis: 'z', x: 121.5, y: DECK_Y + 23.5, z: 48.5, w: 0.8, h: 0.6 });
  // Multi-tier timber fish-drying rack (`x = 134..160, z = 43..45`)
  g.box(134, DECK_Y + 17, 43, 136, DECK_Y + 37, 45, tarredPine);
  g.box(158, DECK_Y + 17, 43, 160, DECK_Y + 37, 45, tarredPine);
  for (const ry of [DECK_Y + 26, DECK_Y + 35]) {
    g.box(134, ry, 43, 160, ry + 1, 45, pineBeam);
    for (let dx = 139; dx <= 155; dx += 5) {
      g.box(dx, ry - 6, 43, dx + 2, ry - 1, 45, silverFish);
    }
  }
  // Iron-bound Fishmonger Ice Strongbox base (`x = 139..155, z = 19..30`, lid is kinetic CHEST_NODE!)
  g.box(139, DECK_Y + 1, 19, 155, DECK_Y + 11, 30, tarredPine);
  g.box(139, DECK_Y + 1, 19, 155, DECK_Y + 3, 30, ironDark);
  g.box(139, DECK_Y + 9, 19, 155, DECK_Y + 11, 30, ironDark);
  g.box(145, DECK_Y + 6, 30, 149, DECK_Y + 10, 32, bronzeGold);
  addBrineBarrel(g, 122, DECK_Y + 1, 24, pinePlank, pineLight, ironDark);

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
    { id: 'gantry_west_pennant', axis: 'z', x: MID_X - 32, y: DECK_Y + 45, z: GANTRY_Z + 5, w: 0.55, h: 1.45, tint: 0x29527a, phase: 0.0 },
    { id: 'gantry_east_pennant', axis: 'z', x: MID_X + 32, y: DECK_Y + 45, z: GANTRY_Z + 5, w: 0.55, h: 1.45, tint: 0xa33b30, phase: 0.6 },
    { id: 'pav_west_valance', axis: 'z', x: 54, y: PAV_EAVE - 3, z: PAV_Z1 + 2, w: 2.0, h: 0.55, tint: 0x29527a, phase: 1.2 },
    { id: 'pav_east_valance', axis: 'z', x: 138, y: PAV_EAVE - 3, z: PAV_Z1 + 2, w: 2.0, h: 0.55, tint: 0xe5dac4, phase: 1.8 },
    { id: 'west_windbreak_tarp', axis: 'x', x: PAV_X0 - 2, y: PAV_EAVE - 6, z: 42, w: 1.4, h: 1.2, tint: 0xc99234, phase: 2.4 },
    { id: 'east_windbreak_tarp', axis: 'x', x: PAV_X1 + 2, y: PAV_EAVE - 6, z: 42, w: 1.4, h: 1.2, tint: 0x29527a, phase: 3.0 },
    { id: 'rear_west_banner', axis: 'z', x: 70, y: 65, z: PAV_Z0 - 3, w: 0.65, h: 1.5, tint: 0xa33b30, phase: 3.6 },
    { id: 'rear_east_banner', axis: 'z', x: 122, y: 65, z: PAV_Z0 - 3, w: 0.65, h: 1.5, tint: 0x29527a, phase: 4.2 },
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
  

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // Sub-mesh A: Swinging Wrought-Iron Pulley Block & Catch Basket (13x22x13)
  const hoistGrid = new VoxelCraftGrid(13, 22, 13, { voxelSizeMeters: VS });
  hoistGrid.box(5, 10, 5, 7, 21, 7, ironDark);
  hoistGrid.box(3, 16, 3, 9, 19, 9, bronzeGold);
  hoistGrid.box(2, 0, 2, 10, 8, 10, reedCreel);
  hoistGrid.box(3, 8, 3, 9, 10, 9, silverFish);
  const hoistPivot = Object.freeze([toX(MID_X), toY(DECK_Y + 29), toZ(GANTRY_Z)]);

  // Sub-mesh B: Operable Hinged Ice Strongbox Lid (18x5x13)
  const chestGrid = new VoxelCraftGrid(18, 5, 13, { voxelSizeMeters: VS });
  chestGrid.box(0, 0, 0, 17, 2, 11, tarredPine);
  chestGrid.box(2, 3, 2, 15, 4, 9, pineBeam);
  chestGrid.box(0, 0, 0, 2, 4, 11, ironDark);
  chestGrid.box(15, 0, 0, 17, 4, 11, ironDark);
  chestGrid.box(7, 0, 11, 10, 2, 12, bronzeGold);
  const chestPivot = Object.freeze([toX(147), toY(DECK_Y + 12), toZ(24.5)]);

  // Sub-mesh C: Wind-Reactive Bronze Fish-Shaped Weathervane atop North Pavilion Ridge (19x14x6)
  const vaneGrid = new VoxelCraftGrid(19, 14, 6, { voxelSizeMeters: VS });
  vaneGrid.box(8, 0, 2, 10, 13, 3, ironDark);
  vaneGrid.box(3, 8, 2, 14, 11, 3, bronzeGold);
  vaneGrid.box(0, 6, 2, 3, 13, 3, copperCap);
  vaneGrid.box(14, 9, 2, 18, 10, 3, bronzeGold);
  const vanePivot = Object.freeze([toX(MID_X), toY(97), toZ(pavMidZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hoistPivot }),
    Object.freeze({ ...kineticParts[1], pivot: chestPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  resolvedCtx?.inspectGrid?.(g, 'root');
  const handle = finish(resolvedId, g, { ...resolvedCtx, lodLevel }, {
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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,6.125,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.35,"hz":3.55,"floorY":0,"ceiling":5.2062}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
