/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_harbor_canvas_seafood_stall.js
 * Phase 4 Wave P4B19 + Unified Variant B 0.0625m In-Place Sculpting Upgrade:
 * `c6_homeland_harbor_canvas_seafood_stall` - 帆布海味摊 (Canvas-Awning Dried Seafood Stall).
 *
 * Greyharbor South Coastal Market Architecture & Interactive Upgrades:
 *  - Continuous coral-limestone quay plinth grounded at `y = 0` (`VS = 0.0625m`,
 *    front `+Z` trading gallery) with inlaid weathered harbor timber decking and stone steps.
 *  - Rear salt-curing & ice-storage shed with coral-stone dado, stepped piers (`steppedPier`),
 *    bleached driftwood clapboard walls, arched walkable interior doorway and window voussoirs
 *    (`archRing`), curing racks, 16-slot salted-catch ice crate, and pitched maritime slate roof
 *    with exposed eave rafters (`10` transparent `glassPanes`).
 *  - Front open ship-timber trading gallery with diagonal knee braces covered by a blue-and-white
 *    striped sailcloth awning and 6 breeze-animated harbor canvas valances & side curtains
 *    (`clothParts`, `pin: 'top'`), tiered mackerel/shrimp/shellfish display counter, and dual
 *    dry-masonry `waterLayout` v2 basins (live-fish holding tank with bronze aerator spout `pour`
 *    + west shellfish rinse stone basin with roof-eave spout `pour`; zero static water voxels).
 *  - Brass nautical post lanterns (`emissive_glow` cores) and 3 separable kinetic sub-meshes
 *    (`localMinY = 0`, zero double-offset): operable `seafood_stall_storage_door` (`actuator`+`rotate`),
 *    swaying carved fish signboard (`seafood_stall_fish_sign`), and oscillating harbor storm lantern
 *    (`seafood_stall_gale_lantern`).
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
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_harbor_canvas_seafood_stall';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 1/16m (6.25cm) per voxel
const W = 179;
const H = 115;
const D = 147;

const X0 = 22;
const X1 = 155;
const SHED_Z0 = 22;
const SHED_Z1 = 70;
const GALLERY_Z1 = 123;
const FLOOR_Y = 6;  // 0.375m quay plinth top
const EAVE_Y = 61;  // 3.8125m front gallery beam elevation

// East bay dry-masonry live-fish holding tank (waterLayout v2, zero static water voxels)
const TANK_X0 = 102;
const TANK_X1 = 149;
const TANK_Z0 = 86;
const TANK_Z1 = 112;
const TANK_FLOOR_Y = 11;
const TANK_LEVEL_Y = 19;
const TANK_RIM_Y = 24;

// West quay apron shellfish rinse stone basin (waterLayout v2)
const RINSE_X0 = 26;
const RINSE_X1 = 48;
const RINSE_Z0 = 114;
const RINSE_Z1 = 126;
const RINSE_FLOOR_Y = 3;
const RINSE_LEVEL_Y = 10;
const RINSE_RIM_Y = 14;

const DOOR_NODE = 'seafood_stall_storage_door';
const SIGN_NODE = 'seafood_stall_fish_sign';
const LANTERN_NODE = 'seafood_stall_gale_lantern';

export const spec = Object.freeze({
  id: entryId,
  name: '帆布海味摊',
  nameEn: 'Canvas-Awning Dried Seafood Stall',
  lore: '撑着青白船帆布遮阳棚的灰港海味集摊，前敞木案码放盐渍鲭鱼、虾干竹匾与贝类，东侧砌石活鱼水槽由青铜压水泵注入活水，后间为腌制冰储库房。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  zoneKey: 'harbor_isles',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'homeland_market_pavilion',
  compactStructure: true,
  footprintM: Object.freeze([9.2, 7.2]),
  heightM: 6.2,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.6,
  doorClearHeightM: 2.3,
  groundOffsetY: 0,
  style: 'greyharbor_coastal_seafood_stall',
  tags: Object.freeze(['homeland', 'harbor', 'seafood', 'market', 'greyharbor_south']),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'open_shiptimber_seafood_gallery_under_striped_sailcloth_awning_with_live_fish_tank_and_lanterns',
    openings: Object.freeze(['front_trading_gallery_bays', 'curing_room_partition_door']),
    ornament: Object.freeze(['striped_sailcloth_awning', 'carved_fish_signboard', 'brass_post_lanterns', 'harbor_valances']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'coral_limestone_dado_and_driftwood_clapboard_curing_shed_with_mullion_windows',
    openings: Object.freeze(['rear_curing_windows']),
    ornament: Object.freeze(['coral_stone_quoins', 'timber_braces', 'maritime_slate_eaves']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_trading_bay_with_shellfish_rinse_basin_side_canvas_curtain_and_shed_window',
    openings: Object.freeze(['west_gallery_bay', 'west_shed_window']),
    ornament: Object.freeze(['shellfish_rinse_basin', 'side_wind_curtain', 'roof_downspout']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_live_fish_tank_bay_with_bronze_aerator_pump_side_canvas_curtain_and_shed_window',
    openings: Object.freeze(['east_gallery_bay', 'east_shed_window']),
    ornament: Object.freeze(['live_fish_holding_tank', 'bronze_water_pump', 'side_wind_curtain']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.2]),
  zones: Object.freeze([
    Object.freeze({ id: 'front_seafood_trading_gallery', floor: 0, purpose: 'fresh_catch_display_and_live_fish_tank' }),
    Object.freeze({ id: 'rear_curing_and_ice_room', floor: 0, purpose: 'salted_fish_curing_and_ice_storage' }),
  ]),
});

function makeSocket(id, kind, label, pos, facing) {
  const [x, y, z] = pos;
  const dx = facing === '+X' ? 0.6 : facing === '-X' ? -0.6 : 0;
  const dz = facing === '+Z' ? 0.6 : facing === '-Z' ? -0.6 : 0;
  return Object.freeze({
    id,
    kind,
    label,
    position: Object.freeze([x, y, z]),
    facing,
    approachLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx).toFixed(3), y, z: +(z + dz).toFixed(3) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx * 1.2).toFixed(3), y, z: +(z + dz * 1.2).toFixed(3) }) }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'greyharbor_seafood_market_stall',
  furniture: Object.freeze([
    Object.freeze({ id: 'seafood_display_counter', kind: 'counter', label: '柚木阶梯海味货案' }),
    Object.freeze({ id: 'live_fish_tank', kind: 'basin', label: '珊瑚岩活鱼水池' }),
    Object.freeze({ id: 'salted_catch_ice_crate', kind: 'chest', label: '冰盐海获储藏箱' }),
    Object.freeze({ id: 'fish_prep_block', kind: 'workbench', label: '剖鱼砧板台' }),
    Object.freeze({ id: 'quay_patron_stool', kind: 'stool', label: '码头试味木凳' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'salt_ice_fish_crate',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    makeSocket('curing_room_door', 'door', '腌制冰库木门', [0.0, 0.5, -0.4], '+Z'),
    makeSocket('seafood_trade_counter', 'counter', '海味货案柜台', [-2.2, 0.5, 1.8], '+Z'),
    makeSocket('live_fish_holding_tank', 'water', '珊瑚岩活鱼水池', [2.2, 0.5, 1.8], '+Z'),
    makeSocket('shellfish_rinse_basin', 'water', '西侧贝类淘洗石盆', [-3.2, 0.5, 2.8], '+Z'),
    makeSocket('salted_catch_ice_crate', 'storage', '冰盐海获储藏箱', [-2.6, 0.5, -2.0], '+Z'),
    makeSocket('fish_prep_table', 'station', '剖鱼腌制砧台', [2.4, 0.5, -1.8], '+Z'),
    makeSocket('quay_patron_stool', 'seat', '码头试味木凳', [-0.6, 0.5, 2.4], '-Z'),
    makeSocket('daily_catch_price_board', 'text', '今日渔获时价木牌', [-1.2, 1.5, 0.2], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 0.5, -0.4]),
    range: 1.45,
    speed: 2.0,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-2.7, 2.9, 3.2]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.3,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([2.2, 2.6, 1.8]),
    amplitude: 0.15,
    speed: 1.35,
    phase: 1.1,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'curing_room_door',
      kind: 'door',
      socket: 'curing_room_door',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 0.5, -0.4]),
    }),
    Object.freeze({
      id: 'seafood_trade_counter',
      kind: 'counter',
      socket: 'seafood_trade_counter',
      at: Object.freeze([-2.2, 0.5, 1.8]),
    }),
    Object.freeze({
      id: 'live_fish_holding_tank',
      kind: 'water',
      socket: 'live_fish_holding_tank',
      at: Object.freeze([2.2, 0.5, 1.8]),
    }),
    Object.freeze({
      id: 'shellfish_rinse_basin',
      kind: 'water',
      socket: 'shellfish_rinse_basin',
      at: Object.freeze([-3.2, 0.5, 2.8]),
    }),
    Object.freeze({
      id: 'salted_catch_ice_crate',
      kind: 'storage',
      socket: 'salted_catch_ice_crate',
      at: Object.freeze([-2.6, 0.5, -2.0]),
      accepts: Object.freeze(['fish', 'shellfish', 'salt', 'ice']),
      slots: 16,
    }),
    Object.freeze({
      id: 'fish_prep_table',
      kind: 'station',
      socket: 'fish_prep_table',
      domain: 'cooking',
      at: Object.freeze([2.4, 0.5, -1.8]),
    }),
    Object.freeze({
      id: 'quay_patron_stool',
      kind: 'seat',
      socket: 'quay_patron_stool',
      at: Object.freeze([-0.6, 0.5, 2.4]),
    }),
    Object.freeze({
      id: 'daily_catch_price_board',
      kind: 'text',
      socket: 'daily_catch_price_board',
      at: Object.freeze([-1.2, 1.5, 0.2]),
    }),
  ]),
});

// ---------------------------------------------------------------------------
// Palette & Helpers
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Coral-limestone harbor quay masonry
    coralLight: paint('ashlar', 0xcfc4ae),
    coralMid: paint('ashlar', 0xb3a68e),
    coralDark: paint('ashlar', 0x877d6b),
    seaMoss: paint('ashlar', 0x5c7563),

    // Salt-bleached driftwood & ship-timber teak
    driftwood: paint('timber', 0x8c7c68),
    teakWarm: paint('timber', 0x7c5434),
    teakDark: paint('timber', 0x4f3522),
    bambooTan: paint('timber', 0xc9a86a),

    // Sailcloth canvas & coastal glazed roof tiles
    sailBlue: paint('plaster', 0x2f6387),
    sailCream: paint('plaster', 0xe8dec8),
    coralAccent: paint('plaster', 0xb84635),
    seaTile: paint('tile', 0x355c73),
    seaTileDark: paint('tile', 0x284759),

    // Seafood goods (mackerel silver, dried shrimp coral, clam pearl)
    fishSilver: paint('metal', 0x8ea7b8),
    shrimpOrange: paint('plaster', 0xd96e3b),
    clamPearl: paint('plaster', 0xe5dfd0),

    // Harbor brass, copper patina, wrought iron & warm lantern glow
    brassWarm: paint('metal', 0xc79a42),
    copperPatina: paint('metal', 0x4b8779),
    ironDark: paint('metal', 0x2c3238),
    lanternGlow: paint('plaster', 0xffd77a),
  };
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.width;
  const gy = g.dimY ?? g.height;
  const gz = g.dimZ ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.isSolid ? g.isSolid(x, y, z) : g.get(x, y, z) !== 0) {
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
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// ---------------------------------------------------------------------------
// Main Harbor Seafood Stall Sculptor (0.0625m Variant B)
// ---------------------------------------------------------------------------

function buildStallGrid(p) {
  const g = grid(W, H, D, VS);
  const SHED_TOP = sc(40); // 64
  const DADO_TOP = sc(16); // 26

  // 1. Continuous coral-limestone quay plinth grounded at y = 0..FLOOR_Y
  g.box(sc(10), 0, sc(10), sc(101), 3, sc(81), p.coralDark);
  g.box(sc(12), 4, sc(12), sc(99), FLOOR_Y, sc(79), p.coralMid);
  // Inlaid weathered harbor timber deck across front gallery & interior
  g.box(X0 + 2, FLOOR_Y, SHED_Z0 + 2, X1 - 2, FLOOR_Y, GALLERY_Z1 - 2, p.driftwood);
  // Front stone boarding steps (+Z)
  g.box(sc(34), 0, sc(80), sc(77), 2, sc(83), p.coralLight);
  g.box(sc(36), 3, sc(79), sc(75), 5, sc(81), p.coralLight);
  // Tidal sea-moss flecks along quay foundation edge
  for (let x = sc(12); x <= sc(98); x += 16) {
    g.box(x, 0, sc(10), x + 5, 2, sc(10), p.seaMoss);
    g.box(x, 0, sc(81), x + 5, 2, sc(81), p.seaMoss);
  }

  // 2. Rear Salt-Curing & Ice-Storage Shed (x = X0..X1, z = SHED_Z0..SHED_Z1, y = FLOOR_Y+1..SHED_TOP)
  g.box(X0, FLOOR_Y + 1, SHED_Z0, X1, DADO_TOP, SHED_Z1, p.coralLight);
  // Molded coral-stone dado belt course
  g.box(X0 - 1, DADO_TOP + 1, SHED_Z0 - 1, X1 + 1, DADO_TOP + 2, SHED_Z1 + 1, p.coralMid);
  g.box(X0, DADO_TOP + 3, SHED_Z0, X1, SHED_TOP, SHED_Z1, p.driftwood);
  g.clearBox(X0 + 5, FLOOR_Y + 1, SHED_Z0 + 5, X1 - 5, SHED_TOP - 2, SHED_Z1 - 5);

  // ArchitecturalRelief: stepped coral-stone piers at shed corners & mid-bays
  const rearStamp = wallFrame(g, 'rear', SHED_Z0);
  const partStamp = wallFrame(g, 'front', SHED_Z1);
  const westStamp = wallFrame(g, 'left', X0);
  const eastStamp = wallFrame(g, 'right', X1);
  for (const px of [X0 + 2, sc(42), sc(69), X1 - 2]) {
    steppedPier(rearStamp, { center: px, base: FLOOR_Y + 1, spring: DADO_TOP + 2, half: 2, stone: p.coralLight, trim: p.coralDark });
    steppedPier(partStamp, { center: px, base: FLOOR_Y + 1, spring: DADO_TOP + 2, half: 2, stone: p.coralLight, trim: p.coralDark });
  }
  steppedPier(westStamp, { center: SHED_Z0 + 6, base: FLOOR_Y + 1, spring: DADO_TOP + 2, half: 2, stone: p.coralLight, trim: p.coralDark });
  steppedPier(westStamp, { center: SHED_Z1 - 6, base: FLOOR_Y + 1, spring: DADO_TOP + 2, half: 2, stone: p.coralLight, trim: p.coralDark });
  steppedPier(eastStamp, { center: SHED_Z0 + 6, base: FLOOR_Y + 1, spring: DADO_TOP + 2, half: 2, stone: p.coralLight, trim: p.coralDark });
  steppedPier(eastStamp, { center: SHED_Z1 - 6, base: FLOOR_Y + 1, spring: DADO_TOP + 2, half: 2, stone: p.coralLight, trim: p.coralDark });

  // Ship-timber corner posts & mid-wall pilasters above dado on rear shed
  for (const px of [X0, sc(42), sc(69), X1 - 3]) {
    g.box(px, DADO_TOP + 2, SHED_Z0 - 2, px + 3, SHED_TOP, SHED_Z0 + 3, p.teakDark);
    g.box(px, DADO_TOP + 2, SHED_Z1 - 3, px + 3, SHED_TOP, SHED_Z1 + 2, p.teakDark);
  }
  // Eaves timber frieze beam around rear shed top
  g.box(X0 - 2, SHED_TOP - 2, SHED_Z0 - 2, X1 + 2, SHED_TOP, SHED_Z0 + 1, p.teakDark);
  g.box(X0 - 2, SHED_TOP - 2, SHED_Z1 - 1, X1 + 2, SHED_TOP, SHED_Z1 + 2, p.teakDark);

  // Open walkable interior doorway on +Z partition wall with `archRing` timber-and-stone arch
  const DOOR_X0 = sc(48); // 77
  const DOOR_X1 = sc(63); // 101
  const DOOR_MID = Math.floor((DOOR_X0 + DOOR_X1) * 0.5); // 89
  const DOOR_TOP = FLOOR_Y + sc(23); // 43
  g.clearBox(DOOR_X0, FLOOR_Y + 1, SHED_Z1 - 4, DOOR_X1, DOOR_TOP, SHED_Z1 + 3);
  g.box(DOOR_X0 - 3, FLOOR_Y + 1, SHED_Z1 - 3, DOOR_X0 - 1, DOOR_TOP + 2, SHED_Z1 + 2, p.teakDark);
  g.box(DOOR_X1 + 1, FLOOR_Y + 1, SHED_Z1 - 3, DOOR_X1 + 3, DOOR_TOP + 2, SHED_Z1 + 2, p.teakDark);
  archRing(partStamp, {
    center: DOOR_MID,
    spring: DOOR_TOP - 7,
    radius: 13,
    thickness: 3,
    depth: 2,
    stone: p.teakWarm,
    joint: p.ironDark,
    key: p.brassWarm,
  });
  g.clearBox(DOOR_X0, FLOOR_Y + 1, SHED_Z1 - 4, DOOR_X1, DOOR_TOP, SHED_Z1 + 3);

  // Recessed mullion windows with deep stone sills, timber lintels & `archRing` hoods
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 2, y0 - 2, zf - 2, x1 + 2, y0 - 1, zf + 2, p.coralLight);
      g.box(x0 - 2, y1 + 1, zf - 2, x1 + 2, y1 + 2, zf + 2, p.teakDark);
      g.box(x0 - 2, y0, zf - 1, x0 - 1, y1, zf + 1, p.teakDark);
      g.box(x1 + 1, y0, zf - 1, x1 + 2, y1, zf + 1, p.teakDark);
      const mx = Math.floor((x0 + x1) * 0.5);
      const my = Math.floor((y0 + y1) * 0.5);
      g.box(mx, y0, zf, mx + 1, y1, zf, p.teakWarm);
      g.box(x0, my, zf, x1, my, zf, p.teakWarm);
      const st = axis === 'z' ? partStamp : rearStamp;
      archRing(st, {
        center: mx,
        spring: y1 - 2,
        radius: Math.max(5, Math.floor((x1 - x0) * 0.5) + 1),
        thickness: 2,
        depth: 2,
        stone: p.coralLight,
        joint: p.teakDark,
        key: p.brassWarm,
      });
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 2, y0 - 2, z0 - 2, xf + 2, y0 - 1, z1 + 2, p.coralLight);
      g.box(xf - 2, y1 + 1, z0 - 2, xf + 2, y1 + 2, z1 + 2, p.teakDark);
      g.box(xf - 1, y0, z0 - 2, xf + 1, y1, z0 - 1, p.teakDark);
      g.box(xf - 1, y0, z1 + 1, xf + 1, y1, z1 + 2, p.teakDark);
      const mz = Math.floor((z0 + z1) * 0.5);
      const my = Math.floor((y0 + y1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz + 1, p.teakWarm);
      g.box(xf, my, z0, xf, my, z1, p.teakWarm);
      const st = axis === 'x' ? eastStamp : westStamp;
      archRing(st, {
        center: mz,
        spring: y1 - 2,
        radius: Math.max(5, Math.floor((z1 - z0) * 0.5) + 1),
        thickness: 2,
        depth: 2,
        stone: p.coralLight,
        joint: p.teakDark,
        key: p.brassWarm,
      });
    }
  };
  // Rear (-Z) 2 windows
  cutWindow(sc(24), sc(18), SHED_Z0, sc(34), sc(29), SHED_Z0 + 4, '-z');
  cutWindow(sc(77), sc(18), SHED_Z0, sc(87), sc(29), SHED_Z0 + 4, '-z');
  // West (-X) & East (+X) shed windows
  cutWindow(X0, sc(18), sc(24), X0 + 4, sc(29), sc(34), '-x');
  cutWindow(X1 - 4, sc(18), sc(24), X1, sc(29), sc(34), 'x');
  // Partition (+Z) service windows flanking the doorway
  cutWindow(sc(24), sc(18), SHED_Z1 - 4, sc(34), sc(29), SHED_Z1, 'z');
  cutWindow(sc(77), sc(18), SHED_Z1 - 4, sc(87), sc(29), SHED_Z1, 'z');

  // Daily catch price board mounted on partition wall beside doorway
  g.box(sc(38), sc(16), SHED_Z1 + 1, sc(45), sc(25), SHED_Z1 + 2, p.teakDark);
  g.box(sc(39), sc(17), SHED_Z1 + 2, sc(44), sc(24), SHED_Z1 + 2, p.sailCream);

  // Rear shed interior: salted-catch ice crate, fish prep table, curing rack & counter lantern
  g.box(sc(22), FLOOR_Y + 1, sc(22), sc(34), FLOOR_Y + 13, sc(30), p.teakDark);
  g.box(sc(22), FLOOR_Y + 6, sc(22), sc(34), FLOOR_Y + 7, sc(30), p.ironDark);
  g.box(sc(27), FLOOR_Y + 9, sc(30), sc(29), FLOOR_Y + 11, sc(30), p.brassWarm);
  // Fish prep & curing table on east interior
  g.box(sc(72), FLOOR_Y + 1, sc(22), sc(88), FLOOR_Y + 13, sc(32), p.teakWarm);
  g.box(sc(74), FLOOR_Y + 14, sc(25), sc(82), FLOOR_Y + 15, sc(29), p.fishSilver);
  // Interior brass counter lamp (emissive_glow seated on table)
  g.box(sc(84), FLOOR_Y + 14, sc(26), sc(86), FLOOR_Y + 15, sc(28), p.ironDark);
  g.box(sc(84), FLOOR_Y + 16, sc(26), sc(85), FLOOR_Y + 18, sc(27), p.lanternGlow, 'emissive_glow');
  g.box(sc(84), FLOOR_Y + 19, sc(26), sc(86), FLOOR_Y + 20, sc(28), p.brassWarm);

  // 3. Pitched Maritime Glazed-Tile Roof over Rear Shed (y = 64..92, 6-connected overlap)
  const roofSteps = sc(16); // 26
  for (let step = 0; step <= roofSteps; step += 1) {
    const ry = SHED_TOP + step;
    const rz0 = SHED_Z0 - 3 + step;
    const rz1 = SHED_Z1 + 3 - step;
    if (rz0 <= rz1) {
      const col = step % 3 === 0 ? p.seaTile : p.seaTileDark;
      g.box(X0 - 3, ry, rz0, X1 + 3, ry, Math.min(rz0 + 3, rz1), col);
      g.box(X0 - 3, ry, Math.max(rz1 - 3, rz0), X1 + 3, ry, rz1, col);
      // Solid driftwood gable infill at west & east ends
      g.box(X0, ry, rz0 + 2, X0 + 3, ry, rz1 - 2, p.driftwood);
      g.box(X1 - 3, ry, rz0 + 2, X1, ry, rz1 - 2, p.driftwood);
    }
  }
  // Exposed eave rafter tails under rear shed roof
  for (let rx = X0 + 4; rx <= X1 - 4; rx += 12) {
    g.box(rx, SHED_TOP - 2, SHED_Z0 - 3, rx + 1, SHED_TOP - 1, SHED_Z0, p.teakWarm);
  }
  // Copper patina ridge cap
  const ridgeY = SHED_TOP + roofSteps;
  const ridgeZ = Math.floor((SHED_Z0 + SHED_Z1) * 0.5);
  g.box(X0 - 3, ridgeY, ridgeZ - 2, X1 + 3, ridgeY + 2, ridgeZ + 2, p.copperPatina);

  // 4. Front Open Ship-Timber Trading Gallery (+Z, z = 71..123)
  // Four grounded gallery columns with coral stone pedestals, iron collars & diagonal knee braces
  for (const px of [sc(16), sc(42), sc(69), sc(94)]) {
    g.box(px, FLOOR_Y + 1, sc(73), px + 5, FLOOR_Y + 14, sc(76), p.coralLight);
    g.box(px + 1, FLOOR_Y + 15, sc(74), px + 4, EAVE_Y, sc(75) + 1, p.teakDark);
    g.box(px, FLOOR_Y + 14, sc(73), px + 5, FLOOR_Y + 15, sc(76), p.ironDark);
    // Diagonal ship-timber knee braces at column capitals
    g.box(px - 3, EAVE_Y - 6, sc(74), px, EAVE_Y - 3, sc(75), p.teakWarm);
    g.box(px + 5, EAVE_Y - 6, sc(74), px + 8, EAVE_Y - 3, sc(75), p.teakWarm);
    // Overhead tie beams connecting each post back to rear shed wall
    g.box(px + 1, EAVE_Y - 2, SHED_Z1, px + 4, EAVE_Y, sc(76), p.teakDark);
  }
  // Front longitudinal ship-timber eave header beam
  g.box(X0, EAVE_Y - 2, sc(73), X1 + 3, EAVE_Y, sc(76), p.teakDark);

  // Projecting wrought-iron sign bracket at front-west eave for oscillating carved fish sign
  g.box(sc(28), EAVE_Y - 3, sc(75), sc(30), EAVE_Y - 1, sc(80), p.ironDark);

  // 5. Blue-and-White Striped Sailcloth Awning (sloping gently from z = SHED_Z1 to z = 126)
  const awningSteps = 13;
  for (let step = 0; step <= awningSteps; step += 1) {
    const ay = EAVE_Y + step;
    const az1 = sc(79) - step * 4;
    const az0 = Math.max(SHED_Z1, az1 - 6);
    for (let x = X0 - 2; x <= X1 + 2; x += 1) {
      const stripe = Math.floor((x - X0) / 8) % 2 === 0 ? p.sailBlue : p.sailCream;
      g.box(x, ay, az0, x, ay, az1, stripe);
    }
  }
  // Scalloped coral-red awning trim along front lip
  g.box(X0 - 2, EAVE_Y, sc(78), X1 + 2, EAVE_Y + 1, sc(79), p.coralAccent);

  // 6. Tiered Seafood Display Counter (west gallery bay)
  g.box(sc(18), FLOOR_Y + 1, sc(54), sc(48), FLOOR_Y + 13, sc(66), p.teakWarm);
  g.box(sc(18), FLOOR_Y + 14, sc(54), sc(48), FLOOR_Y + 16, sc(59), p.teakDark);
  // Bamboo trays loaded with salted mackerel, dried coral shrimp, and pearl clams
  g.box(sc(20), FLOOR_Y + 17, sc(55), sc(29), FLOOR_Y + 17, sc(58), p.bambooTan);
  g.box(sc(21), FLOOR_Y + 18, sc(56), sc(28), FLOOR_Y + 19, sc(57), p.fishSilver);
  g.box(sc(32), FLOOR_Y + 17, sc(55), sc(41), FLOOR_Y + 17, sc(58), p.bambooTan);
  g.box(sc(33), FLOOR_Y + 18, sc(56), sc(40), FLOOR_Y + 19, sc(57), p.shrimpOrange);
  g.box(sc(20), FLOOR_Y + 14, sc(61), sc(31), FLOOR_Y + 14, sc(64), p.bambooTan);
  g.box(sc(21), FLOOR_Y + 15, sc(62), sc(30), FLOOR_Y + 16, sc(63), p.clamPearl);
  g.box(sc(34), FLOOR_Y + 14, sc(61), sc(45), FLOOR_Y + 14, sc(64), p.bambooTan);
  g.box(sc(35), FLOOR_Y + 15, sc(62), sc(44), FLOOR_Y + 16, sc(63), p.fishSilver);
  // Quay patron stool beside counter
  g.box(sc(48), FLOOR_Y + 1, sc(68), sc(52), FLOOR_Y + 6, sc(72), p.teakDark);
  g.box(sc(47), FLOOR_Y + 7, sc(67), sc(53), FLOOR_Y + 8, sc(73), p.teakWarm);

  // 7. Dry-Masonry Live-Fish Holding Tank (east bay, waterLayout v2, zero static water voxels)
  g.box(TANK_X0, FLOOR_Y + 1, TANK_Z0, TANK_X1, TANK_RIM_Y, TANK_Z1, p.coralLight);
  g.box(TANK_X0 - 1, TANK_RIM_Y, TANK_Z0 - 1, TANK_X1 + 1, TANK_RIM_Y, TANK_Z1 + 1, p.coralMid);
  g.clearBox(TANK_X0 + 3, TANK_FLOOR_Y + 1, TANK_Z0 + 3, TANK_X1 - 3, TANK_RIM_Y + 1, TANK_Z1 - 3);
  g.box(TANK_X0 + 3, TANK_FLOOR_Y, TANK_Z0 + 3, TANK_X1 - 3, TANK_FLOOR_Y, TANK_Z1 - 3, p.coralDark);
  // Patinated bronze harbor aerator water pump mounted on tank north rim
  g.box(sc(77), TANK_RIM_Y + 1, TANK_Z0, sc(80), TANK_RIM_Y + 11, TANK_Z0 + 3, p.copperPatina);
  g.box(sc(78), TANK_RIM_Y + 8, TANK_Z0 + 3, sc(79), TANK_RIM_Y + 10, TANK_Z0 + 8, p.brassWarm);

  // 8. West Quay Apron Shellfish Rinse Stone Basin (waterLayout v2, zero static water voxels)
  g.box(RINSE_X0, 0, RINSE_Z0, RINSE_X1, RINSE_RIM_Y, RINSE_Z1, p.coralLight);
  g.clearBox(RINSE_X0 + 3, RINSE_FLOOR_Y + 1, RINSE_Z0 + 3, RINSE_X1 - 3, RINSE_RIM_Y + 1, RINSE_Z1 - 3);
  g.box(RINSE_X0 + 3, RINSE_FLOOR_Y, RINSE_Z0 + 3, RINSE_X1 - 3, RINSE_FLOOR_Y, RINSE_Z1 - 3, p.coralDark);
  // Bronze eave downspout feeding the shellfish rinse basin
  g.box(sc(15), sc(22), sc(74), sc(16), EAVE_Y - 1, sc(75), p.copperPatina);
  g.box(sc(16), sc(22), sc(74), sc(21), sc(23), sc(75), p.brassWarm);

  // 9. Twin Brass Nautical Post Lanterns at Outer Front Corners (emissive_glow)
  for (const lx of [sc(17), sc(95)]) {
    const lz = sc(75);
    const ly = EAVE_Y + 1;
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, p.ironDark);
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 6, lz + 1, p.lanternGlow, 'emissive_glow');
    g.box(lx - 2, ly + 7, lz - 2, lx + 2, ly + 7, lz + 2, p.brassWarm);
    g.box(lx, ly + 8, lz, lx, ly + 9, lz, p.copperPatina);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (scaled to 0.0625m, localMinY = 0)
// ---------------------------------------------------------------------------

function buildStorageDoorGrid(p) {
  const sg = new VoxelCraftGrid(24, 35, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 23, 34, 3, p.teakDark);
  sg.box(2, 2, 1, 21, 32, 2, p.teakWarm);
  for (const sy of [5, 17, 29]) {
    sg.box(0, sy, 0, 23, sy + 2, 3, p.ironDark);
  }
  sg.box(18, 14, 3, 21, 19, 3, p.brassWarm);
  return sg;
}

function buildFishSignGrid(p) {
  const sg = new VoxelCraftGrid(19, 13, 4, { voxelSizeMeters: VS });
  sg.box(3, 10, 1, 4, 12, 2, p.ironDark);
  sg.box(14, 10, 1, 15, 12, 2, p.ironDark);
  sg.box(2, 2, 0, 16, 8, 3, p.sailBlue);
  sg.box(3, 3, 0, 14, 6, 3, p.fishSilver);
  sg.box(0, 0, 1, 2, 8, 2, p.coralAccent);
  sg.box(16, 3, 1, 18, 6, 2, p.brassWarm);
  return sg;
}

function buildGaleLanternGrid(p) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 7, 2, 7, p.brassWarm);
  sg.box(3, 3, 3, 6, 7, 6, p.lanternGlow, 'emissive_glow');
  sg.box(2, 8, 2, 7, 9, 7, p.copperPatina);
  sg.box(4, 10, 4, 5, 13, 5, p.ironDark);
  return sg;
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.78,
    metalness: 0.24,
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
    position: Object.freeze([...pivot]),
    pivot: Object.freeze([...pivot]),
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

// ---------------------------------------------------------------------------
// Main Build Entry
// ---------------------------------------------------------------------------


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "harbor_live_fish_tank",
    closedShell: true,
    initialMass: 0,
    capacityL: 2603,
    spillRimY: 1.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "harbor_live_fish_tank_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.25,
          y: 1.5,
          z: 1.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: "harbor_live_fish_tank_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.25,
          y: 1.65,
          z: 1.025,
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
    id: "shellfish_rinse_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 258,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "shellfish_rinse_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.2813,
          y: 0.875,
          z: 2.8125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "shellfish_rinse_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.2813,
          y: 1.025,
          z: 2.775,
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
    id: "harbor_live_fish_tank_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.25,
      y: 1.75,
      z: 1.5,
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
  const p = makePalette();
  const g = buildStallGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 10 Transparent Glass Panes: 6 shed mullion windows + 4 corner lantern panes
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(sc(29)), toY(sc(23.5)), toZ(SHED_Z0 - 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8eef7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(sc(82)), toY(sc(23.5)), toZ(SHED_Z0 - 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8eef7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(X0 - 0.2), toY(sc(23.5)), toZ(sc(29))]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xd8eef7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.2), toY(sc(23.5)), toZ(sc(29))]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xd8eef7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(sc(29)), toY(sc(23.5)), toZ(SHED_Z1 + 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8bd, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(sc(82)), toY(sc(23.5)), toZ(SHED_Z1 + 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8bd, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(sc(17)), toY(EAVE_Y + 4), toZ(sc(76.6))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe7ad, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(sc(18.6)), toY(EAVE_Y + 4), toZ(sc(75))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffe7ad, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(sc(95)), toY(EAVE_Y + 4), toZ(sc(76.6))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe7ad, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(sc(96.6)), toY(EAVE_Y + 4), toZ(sc(75))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffe7ad, opacity: 0.38 }),
  ]);

  // 6 Breeze-Animated Sailcloth Valances & Side Curtains (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(sc(28)), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(sc(79.1))]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f6387, pin: 'top', amplitude: 0.12, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(sc(48)), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(sc(79.1))]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0xe8dec8, pin: 'top', amplitude: 0.12, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(sc(68)), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(sc(79.1))]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f6387, pin: 'top', amplitude: 0.12, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(sc(86)), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(sc(79.1))]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0xb84635, pin: 'top', amplitude: 0.12, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([toX(X0 - 0.3), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(sc(60))]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xe8dec8, pin: 'top', amplitude: 0.11, phase: 0.5 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.3), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(sc(60))]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xe8dec8, pin: 'top', amplitude: 0.11, phase: 1.8 }),
  ]);

  // Strict v2 waterLayout: live-fish holding tank + west shellfish rinse basin (2 pools + 2 pour flows)
  

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(sc(55.5)), toY(FLOOR_Y + 1), toZ(SHED_Z1 - 2)]);
  const signPivot = Object.freeze([toX(sc(29)), toY(EAVE_Y - 16), toZ(sc(79))]);
  const lanternPivot = Object.freeze([toX(sc(78)), toY(EAVE_Y - 18), toZ(sc(62))]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.82,
    metalness: 0.22,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, buildStorageDoorGrid(p), doorPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, buildFishSignGrid(p), signPivot, lodLevel);
  const lanternNode = buildKineticSubNode(LANTERN_NODE, buildGaleLanternGrid(p), lanternPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    signNode,
    lanternNode,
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,5.875,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.7,"hz":2.95,"floorY":0,"ceiling":4.9937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
