/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_harbor_canvas_seafood_stall.js
 * Phase 4 Wave P4B19 (Seat neon02) Building Asset Upgrade:
 * `c6_homeland_harbor_canvas_seafood_stall` - 帆布海味摊 (Canvas-Awning Dried Seafood Stall).
 *
 * Greyharbor South Coastal Market Architecture & Interactive Upgrades:
 *  - Continuous coral-limestone quay plinth grounded at `y = 0` (`9.2m x 7.2m`, `VS = 0.1m`,
 *    front `+Z` trading gallery) with inlaid weathered harbor timber decking and stone steps.
 *  - Rear salt-curing & ice-storage shed with coral-stone dado, bleached driftwood clapboard
 *    walls, walkable interior doorway, curing racks, 16-slot salted-catch ice crate, and
 *    pitched maritime slate roof (`10` transparent `glassPanes`).
 *  - Front open ship-timber trading gallery covered by a blue-and-white striped sailcloth
 *    awning and 6 breeze-animated harbor canvas valances & side curtains (`clothParts`, `pin: 'top'`),
 *    tiered mackerel/shrimp/shellfish display counter, and dual dry-masonry `waterLayout` v2
 *    basins (live-fish holding tank with bronze aerator spout `pour` + west shellfish rinse
 *    stone basin with roof-eave spout `pour`; zero static water voxels).
 *  - Brass nautical post lanterns (`emissive_glow` 3x3x3 cores) and 3 separable kinetic
 *    sub-meshes (`localMinY = 0`, zero double-offset): operable `seafood_stall_storage_door`
 *    (`actuator`+`rotate`), swaying carved fish signboard (`seafood_stall_fish_sign`), and
 *    oscillating harbor storm lantern (`seafood_stall_gale_lantern`).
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

export const entryId = 'c6_homeland_harbor_canvas_seafood_stall';

const VS = 0.1; // 0.10m per voxel
const W = 112;
const H = 72;
const D = 92;

const X0 = 14;
const X1 = 97;
const SHED_Z0 = 14;
const SHED_Z1 = 44;
const GALLERY_Z1 = 77;
const FLOOR_Y = 4; // 0.4m quay plinth top
const EAVE_Y = 38; // 3.8m front gallery beam elevation

// East bay dry-masonry live-fish holding tank (waterLayout v2, zero static water voxels)
const TANK_X0 = 64;
const TANK_X1 = 93;
const TANK_Z0 = 54;
const TANK_Z1 = 70;
const TANK_FLOOR_Y = 7;
const TANK_LEVEL_Y = 12;
const TANK_RIM_Y = 15;

// West quay apron shellfish rinse stone basin (waterLayout v2)
const RINSE_X0 = 16;
const RINSE_X1 = 30;
const RINSE_Z0 = 71;
const RINSE_Z1 = 79;
const RINSE_FLOOR_Y = 2;
const RINSE_LEVEL_Y = 6;
const RINSE_RIM_Y = 9;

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
// Main Harbor Seafood Stall Sculptor
// ---------------------------------------------------------------------------

function buildStallGrid(p) {
  const g = grid(W, H, D, VS);

  // 1. Continuous coral-limestone quay plinth grounded at y = 0..4
  g.box(10, 0, 10, 101, 2, 81, p.coralDark);
  g.box(12, 3, 12, 99, FLOOR_Y, 79, p.coralMid);
  // Inlaid weathered harbor timber deck across front gallery & interior
  g.box(X0 + 1, FLOOR_Y, SHED_Z0 + 1, X1 - 1, FLOOR_Y, GALLERY_Z1 - 1, p.driftwood);
  // Front stone boarding steps (+Z)
  g.box(34, 0, 80, 77, 1, 83, p.coralLight);
  g.box(36, 2, 79, 75, 3, 81, p.coralLight);
  // Tidal sea-moss flecks along quay foundation edge
  for (let x = 12; x <= 98; x += 10) {
    g.box(x, 0, 10, x + 3, 1, 10, p.seaMoss);
    g.box(x, 0, 81, x + 3, 1, 81, p.seaMoss);
  }

  // 2. Rear Salt-Curing & Ice-Storage Shed (x = 14..97, z = 14..44, y = 5..40)
  g.box(X0, FLOOR_Y + 1, SHED_Z0, X1, 16, SHED_Z1, p.coralLight);
  g.box(X0, 17, SHED_Z0, X1, 40, SHED_Z1, p.driftwood);
  g.clearBox(X0 + 3, FLOOR_Y + 1, SHED_Z0 + 3, X1 - 3, 39, SHED_Z1 - 3);
  // Ship-timber corner posts & mid-wall pilasters on rear shed
  for (const px of [X0, 42, 69, X1 - 2]) {
    g.box(px, FLOOR_Y + 1, SHED_Z0 - 1, px + 2, 40, SHED_Z0 + 2, p.teakDark);
    g.box(px, FLOOR_Y + 1, SHED_Z1 - 2, px + 2, 40, SHED_Z1 + 1, p.teakDark);
  }
  // Open walkable interior doorway on +Z partition wall (x = 48..63, y = 5..27)
  g.clearBox(48, FLOOR_Y + 1, SHED_Z1 - 2, 63, FLOOR_Y + 23, SHED_Z1 + 1);
  g.box(46, FLOOR_Y + 1, SHED_Z1 - 2, 47, FLOOR_Y + 24, SHED_Z1 + 1, p.teakDark);
  g.box(64, FLOOR_Y + 1, SHED_Z1 - 2, 65, FLOOR_Y + 24, SHED_Z1 + 1, p.teakDark);
  g.box(46, FLOOR_Y + 24, SHED_Z1 - 2, 65, FLOOR_Y + 26, SHED_Z1 + 1, p.teakWarm);

  // Recessed mullion windows on rear (-Z), west (-X), east (+X), and partition (+Z)
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 1, y0 - 1, zf - 1, x1 + 1, y0 - 1, zf + 1, p.coralLight);
      g.box(x0 - 1, y1 + 1, zf - 1, x1 + 1, y1 + 1, zf + 1, p.teakDark);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zf, mx, y1, zf, p.teakWarm);
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 1, y0 - 1, z0 - 1, xf + 1, y0 - 1, z1 + 1, p.coralLight);
      g.box(xf - 1, y1 + 1, z0 - 1, xf + 1, y1 + 1, z1 + 1, p.teakDark);
      const mz = Math.floor((z0 + z1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz, p.teakWarm);
    }
  };
  // Rear (-Z) 2 windows
  cutWindow(24, 18, SHED_Z0, 34, 29, SHED_Z0 + 2, '-z');
  cutWindow(77, 18, SHED_Z0, 87, 29, SHED_Z0 + 2, '-z');
  // West (-X) & East (+X) shed windows
  cutWindow(X0, 18, 24, X0 + 2, 29, 34, '-x');
  cutWindow(X1 - 2, 18, 24, X1, 29, 34, 'x');
  // Partition (+Z) service windows flanking the doorway
  cutWindow(24, 18, SHED_Z1 - 2, 34, 29, SHED_Z1, 'z');
  cutWindow(77, 18, SHED_Z1 - 2, 87, 29, SHED_Z1, 'z');

  // Daily catch price board mounted on partition wall beside doorway
  g.box(38, 16, SHED_Z1 + 1, 45, 25, SHED_Z1 + 1, p.teakDark);
  g.box(39, 17, SHED_Z1 + 1, 44, 24, SHED_Z1 + 1, p.sailCream);

  // Rear shed interior: salted-catch ice crate, fish prep table, curing rack & counter lantern
  g.box(22, FLOOR_Y + 1, 22, 34, FLOOR_Y + 8, 30, p.teakDark);
  g.box(22, FLOOR_Y + 4, 22, 34, FLOOR_Y + 4, 30, p.ironDark);
  g.box(27, FLOOR_Y + 6, 30, 29, FLOOR_Y + 7, 30, p.brassWarm);
  // Fish prep & curing table on east interior
  g.box(72, FLOOR_Y + 1, 22, 88, FLOOR_Y + 8, 32, p.teakWarm);
  g.box(74, FLOOR_Y + 9, 25, 82, FLOOR_Y + 9, 29, p.fishSilver);
  // Interior brass counter lamp (emissive_glow 2x2x2 seated on table)
  g.box(84, FLOOR_Y + 9, 26, 86, FLOOR_Y + 9, 28, p.ironDark);
  g.box(84, FLOOR_Y + 10, 26, 85, FLOOR_Y + 11, 27, p.lanternGlow, 'emissive_glow');
  g.box(84, FLOOR_Y + 12, 26, 86, FLOOR_Y + 12, 28, p.brassWarm);

  // 3. Pitched Maritime Glazed-Tile Roof over Rear Shed (y = 40..58, 6-connected overlap)
  for (let step = 0; step <= 16; step += 1) {
    const ry = 40 + step;
    const rz0 = SHED_Z0 - 2 + step;
    const rz1 = SHED_Z1 + 2 - step;
    if (rz0 <= rz1) {
      const col = step % 2 === 0 ? p.seaTile : p.seaTileDark;
      g.box(X0 - 2, ry, rz0, X1 + 2, ry, Math.min(rz0 + 2, rz1), col);
      g.box(X0 - 2, ry, Math.max(rz1 - 2, rz0), X1 + 2, ry, rz1, col);
      // Solid driftwood gable infill at west & east ends
      g.box(X0, ry, rz0 + 1, X0 + 2, ry, rz1 - 1, p.driftwood);
      g.box(X1 - 2, ry, rz0 + 1, X1, ry, rz1 - 1, p.driftwood);
    }
  }
  // Copper patina ridge cap
  g.box(X0 - 2, 56, 28, X1 + 2, 57, 30, p.copperPatina);

  // 4. Front Open Ship-Timber Trading Gallery (+Z, z = 45..77)
  // Four grounded gallery columns with coral stone pedestals & iron collars
  for (const px of [16, 42, 69, 94]) {
    g.box(px, FLOOR_Y + 1, 73, px + 3, FLOOR_Y + 9, 76, p.coralLight);
    g.box(px + 1, FLOOR_Y + 10, 74, px + 2, EAVE_Y, 75, p.teakDark);
    g.box(px, FLOOR_Y + 9, 73, px + 3, FLOOR_Y + 9, 76, p.ironDark);
    // Overhead tie beams connecting each post back to rear shed wall
    g.box(px + 1, EAVE_Y - 1, SHED_Z1, px + 2, EAVE_Y, 76, p.teakDark);
  }
  // Front longitudinal ship-timber eave header beam
  g.box(14, EAVE_Y - 1, 73, 99, EAVE_Y, 76, p.teakDark);

  // Projecting wrought-iron sign bracket at front-west eave (x = 29) for oscillating carved fish sign
  g.box(28, EAVE_Y - 2, 75, 30, EAVE_Y - 1, 80, p.ironDark);

  // 5. Blue-and-White Striped Sailcloth Awning (y = 38..46, sloping gently from z = 44 to z = 79)
  // Step by 1 in Y, shifting by 4 in Z with 5-voxel Z depth so every step overlaps >= 1 voxel (100% 6-connected!)
  for (let step = 0; step <= 8; step += 1) {
    const ay = EAVE_Y + step;
    const az1 = 79 - step * 4;
    const az0 = Math.max(SHED_Z1, az1 - 5);
    for (let x = X0 - 1; x <= X1 + 1; x += 1) {
      const stripe = Math.floor((x - X0) / 5) % 2 === 0 ? p.sailBlue : p.sailCream;
      g.box(x, ay, az0, x, ay, az1, stripe);
    }
  }
  // Scalloped coral-red awning trim along front lip
  g.box(X0 - 1, EAVE_Y, 78, X1 + 1, EAVE_Y, 79, p.coralAccent);

  // 6. Tiered Seafood Display Counter (west gallery bay, x = 18..48, z = 54..66)
  g.box(18, FLOOR_Y + 1, 54, 48, FLOOR_Y + 8, 66, p.teakWarm);
  g.box(18, FLOOR_Y + 9, 54, 48, FLOOR_Y + 10, 59, p.teakDark); // upper display tier
  // Bamboo trays loaded with salted mackerel, dried coral shrimp, and pearl clams
  g.box(20, FLOOR_Y + 11, 55, 29, FLOOR_Y + 11, 58, p.bambooTan);
  g.box(21, FLOOR_Y + 12, 56, 28, FLOOR_Y + 12, 57, p.fishSilver);
  g.box(32, FLOOR_Y + 11, 55, 41, FLOOR_Y + 11, 58, p.bambooTan);
  g.box(33, FLOOR_Y + 12, 56, 40, FLOOR_Y + 12, 57, p.shrimpOrange);
  g.box(20, FLOOR_Y + 9, 61, 31, FLOOR_Y + 9, 64, p.bambooTan);
  g.box(21, FLOOR_Y + 10, 62, 30, FLOOR_Y + 10, 63, p.clamPearl);
  g.box(34, FLOOR_Y + 9, 61, 45, FLOOR_Y + 9, 64, p.bambooTan);
  g.box(35, FLOOR_Y + 10, 62, 44, FLOOR_Y + 10, 63, p.fishSilver);
  // Quay patron stool beside counter
  g.box(48, FLOOR_Y + 1, 68, 52, FLOOR_Y + 4, 72, p.teakDark);
  g.box(47, FLOOR_Y + 5, 67, 53, FLOOR_Y + 5, 73, p.teakWarm);

  // 7. Dry-Masonry Live-Fish Holding Tank (east bay, waterLayout v2, zero static water voxels)
  g.box(TANK_X0, FLOOR_Y + 1, TANK_Z0, TANK_X1, TANK_RIM_Y, TANK_Z1, p.coralLight);
  g.clearBox(TANK_X0 + 2, TANK_FLOOR_Y + 1, TANK_Z0 + 2, TANK_X1 - 2, TANK_RIM_Y, TANK_Z1 - 2);
  g.box(TANK_X0 + 2, TANK_FLOOR_Y, TANK_Z0 + 2, TANK_X1 - 2, TANK_FLOOR_Y, TANK_Z1 - 2, p.coralDark);
  // Patinated bronze harbor aerator water pump mounted on tank north rim (feeds pour flow)
  g.box(77, TANK_RIM_Y + 1, TANK_Z0, 80, TANK_RIM_Y + 7, TANK_Z0 + 2, p.copperPatina);
  g.box(78, TANK_RIM_Y + 5, TANK_Z0 + 2, 79, TANK_RIM_Y + 6, TANK_Z0 + 5, p.brassWarm);

  // 8. West Quay Apron Shellfish Rinse Stone Basin (waterLayout v2, zero static water voxels)
  g.box(RINSE_X0, 0, RINSE_Z0, RINSE_X1, RINSE_RIM_Y, RINSE_Z1, p.coralLight);
  g.clearBox(RINSE_X0 + 2, RINSE_FLOOR_Y + 1, RINSE_Z0 + 2, RINSE_X1 - 2, RINSE_RIM_Y, RINSE_Z1 - 2);
  g.box(RINSE_X0 + 2, RINSE_FLOOR_Y, RINSE_Z0 + 2, RINSE_X1 - 2, RINSE_FLOOR_Y, RINSE_Z1 - 2, p.coralDark);
  // Bronze eave downspout feeding the shellfish rinse basin
  g.box(15, 22, 74, 16, EAVE_Y - 1, 75, p.copperPatina);
  g.box(16, 22, 74, 21, 23, 75, p.brassWarm);

  // 9. Twin Brass Nautical Post Lanterns at Outer Front Corners (emissive_glow 3x3x3)
  for (const lx of [17, 95]) {
    const lz = 75;
    const ly = EAVE_Y + 1;
    g.box(lx - 1, ly, lz - 1, lx + 1, ly, lz + 1, p.ironDark);
    g.box(lx - 1, ly + 1, lz - 1, lx + 1, ly + 3, lz + 1, p.lanternGlow, 'emissive_glow');
    g.box(lx - 1, ly + 4, lz - 1, lx + 1, ly + 4, lz + 1, p.brassWarm);
    g.set(lx, ly + 5, lz, p.copperPatina);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildStorageDoorGrid(p) {
  const sg = new VoxelCraftGrid(15, 22, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 14, 21, 2, p.teakDark);
  sg.box(1, 1, 1, 13, 20, 1, p.teakWarm);
  for (const sy of [3, 11, 18]) {
    sg.box(0, sy, 0, 14, sy + 1, 2, p.ironDark);
  }
  sg.box(11, 9, 2, 13, 12, 2, p.brassWarm);
  return sg;
}

function buildFishSignGrid(p) {
  // Carved wooden mackerel signboard with brass trim & suspension rods (12 x 8 x 3)
  const sg = new VoxelCraftGrid(12, 8, 3, { voxelSizeMeters: VS });
  // Suspension chains at top (y = 6..7)
  sg.box(2, 6, 1, 2, 7, 1, p.ironDark);
  sg.box(9, 6, 1, 9, 7, 1, p.ironDark);
  // Fish body plaque (y = 0..5)
  sg.box(1, 1, 0, 10, 5, 2, p.sailBlue);
  sg.box(2, 2, 0, 9, 4, 2, p.fishSilver);
  sg.box(0, 0, 1, 1, 5, 1, p.coralAccent); // tail fin
  sg.box(10, 2, 1, 11, 4, 1, p.brassWarm); // head accent
  return sg;
}

function buildGaleLanternGrid(p) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 4, 1, 4, p.brassWarm);
  sg.box(2, 2, 2, 3, 4, 3, p.lanternGlow, 'emissive_glow');
  sg.box(1, 5, 1, 4, 5, 4, p.copperPatina);
  sg.box(2, 6, 2, 3, 8, 3, p.ironDark);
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

export function build(id = entryId, ctx = {}) {
  const p = makePalette();
  const g = buildStallGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 10 Transparent Glass Panes: 6 shed mullion windows + 4 corner lantern panes
  const glassPanes = Object.freeze([
    // Rear (-Z) shed windows
    Object.freeze({ position: Object.freeze([toX(29), toY(23.5), toZ(SHED_Z0 - 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8eef7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(82), toY(23.5), toZ(SHED_Z0 - 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8eef7, opacity: 0.42 }),
    // West (-X) & East (+X) shed windows
    Object.freeze({ position: Object.freeze([toX(X0 - 0.1), toY(23.5), toZ(29)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xd8eef7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.1), toY(23.5), toZ(29)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xd8eef7, opacity: 0.42 }),
    // Partition (+Z) service windows
    Object.freeze({ position: Object.freeze([toX(29), toY(23.5), toZ(SHED_Z1 + 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8bd, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(82), toY(23.5), toZ(SHED_Z1 + 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8bd, opacity: 0.4 }),
    // Outer front post lantern glass panels
    Object.freeze({ position: Object.freeze([toX(17), toY(EAVE_Y + 3), toZ(76.6)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe7ad, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(18.6), toY(EAVE_Y + 3), toZ(75)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffe7ad, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(95), toY(EAVE_Y + 3), toZ(76.6)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe7ad, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(96.6), toY(EAVE_Y + 3), toZ(75)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffe7ad, opacity: 0.38 }),
  ]);

  // 6 Breeze-Animated Sailcloth Valances & Side Curtains (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    // 4 front eave valance banners (+Z)
    Object.freeze({ position: Object.freeze([toX(28), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f6387, pin: 'top', amplitude: 0.12, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(48), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0xe8dec8, pin: 'top', amplitude: 0.12, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(68), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f6387, pin: 'top', amplitude: 0.12, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(86), +(toY(EAVE_Y) - 0.36).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.72]), rotation: Object.freeze([0, 0, 0]), tint: 0xb84635, pin: 'top', amplitude: 0.12, phase: 2.2 }),
    // 2 side wind-screen canvas curtains (-X and +X)
    Object.freeze({ position: Object.freeze([toX(X0 - 0.2), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(60)]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xe8dec8, pin: 'top', amplitude: 0.11, phase: 0.5 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.2), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(60)]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xe8dec8, pin: 'top', amplitude: 0.11, phase: 1.8 }),
  ]);

  // Strict v2 waterLayout: live-fish holding tank + west shellfish rinse basin (2 pools + 2 pour flows)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'harbor_live_fish_tank',
        outlineXZ: Object.freeze([
          Object.freeze([toX(TANK_X0 + 2), toZ(TANK_Z0 + 2)]),
          Object.freeze([toX(TANK_X1 - 2), toZ(TANK_Z0 + 2)]),
          Object.freeze([toX(TANK_X1 - 2), toZ(TANK_Z1 - 2)]),
          Object.freeze([toX(TANK_X0 + 2), toZ(TANK_Z1 - 2)]),
        ]),
        bottomY: toY(TANK_FLOOR_Y),
        levelY: toY(TANK_LEVEL_Y),
        rimY: toY(TANK_RIM_Y),
        waveM: 0.025,
      }),
      Object.freeze({
        id: 'shellfish_rinse_basin',
        outlineXZ: Object.freeze([
          Object.freeze([toX(RINSE_X0 + 2), toZ(RINSE_Z0 + 2)]),
          Object.freeze([toX(RINSE_X1 - 2), toZ(RINSE_Z0 + 2)]),
          Object.freeze([toX(RINSE_X1 - 2), toZ(RINSE_Z1 - 2)]),
          Object.freeze([toX(RINSE_X0 + 2), toZ(RINSE_Z1 - 2)]),
        ]),
        bottomY: toY(RINSE_FLOOR_Y),
        levelY: toY(RINSE_LEVEL_Y),
        rimY: toY(RINSE_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'aerator_pump_pour',
        kind: 'pour',
        source: Object.freeze([toX(78.5), toY(TANK_RIM_Y + 5.5), toZ(TANK_Z0 + 5)]),
        receiver: 'harbor_live_fish_tank',
        landingXZ: Object.freeze([toX(78.5), toZ(TANK_Z0 + 6)]),
        widthM: 0.12,
      }),
      Object.freeze({
        id: 'eave_rinse_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(21), toY(22.5), toZ(74.5)]),
        receiver: 'shellfish_rinse_basin',
        landingXZ: Object.freeze([toX(22), toZ(75)]),
        widthM: 0.12,
      }),
    ]),
  });

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(55.5), toY(FLOOR_Y + 1), toZ(SHED_Z1 - 1)]);
  const signPivot = Object.freeze([toX(29), toY(EAVE_Y - 10), toZ(79)]);
  const lanternPivot = Object.freeze([toX(78), toY(EAVE_Y - 11), toZ(62)]);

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
    waterLayout,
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
