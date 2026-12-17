/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_pelt_bazaar_stall.js
 * Phase 4 Wave P4B20 (Seat neon03) Building Asset Upgrade:
 * `c6_homeland_orc_pelt_bazaar_stall` - 毛皮市摊 (Steppe Pelt and Leather Market Stall).
 *
 * Steppe Nomad Khanate Bazaar Architecture & Interactive Upgrades:
 *  - Rough dark basalt plinth grounded continuously at `y = 0` (`9.4m x 7.4m`, `VS = 0.1m`,
 *    front `+Z` bazaar arcade) with smoked-pine decking and front stone stepping slabs.
 *  - Rear hide-curing & counting room with basalt dado, smoked log walls, walkable doorway
 *    crowned by carved ox-horn trophies and glowing tribal rune lintel (`emissive_rune` 4x2x2),
 *    16-slot iron-bound pelt strongbox, leatherworking bench, and stitched-rawhide pitched roof
 *    (`10` transparent `glassPanes`).
 *  - Front open notched-timber bazaar arcade with bone-tipped horn trusses, sloped ochre-felt
 *    awning, 6 breeze-animated ochre-red felt curtains & tribal banners (`clothParts`, `pin: 'top'`),
 *    west pelt & saddle display counter, east basalt tanning & hide-soaking trough (`waterLayout`
 *    v2 dry-masonry pool + wooden eave chute `pour` flow; zero static water voxels), and
 *    grounded steppe fire brazier + bone-caged post lanterns (`emissive_glow` 3x3x3 cores).
 *  - Three separable kinetic sub-meshes (`localMinY = 0`, zero double-offset): operable
 *    `pelt_stall_storage_door` (`actuator`+`rotate`), swaying ox-horn merchant signboard
 *    (`pelt_stall_horn_sign`), and oscillating bone-cage lantern (`pelt_stall_totem_lantern`).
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

export const entryId = 'c6_homeland_orc_pelt_bazaar_stall';

const VS = 0.1; // 0.10m per voxel
const W = 114;
const H = 74;
const D = 94;

const X0 = 14;
const X1 = 99;
const SHED_Z0 = 14;
const SHED_Z1 = 44;
const GALLERY_Z1 = 78;
const FLOOR_Y = 4; // 0.4m basalt plinth top
const EAVE_Y = 38; // 3.8m front horn-beam eave plate

// East bay dry-masonry hide-soaking & tanning stone trough (waterLayout v2, zero static water)
const VAT_X0 = 64;
const VAT_X1 = 93;
const VAT_Z0 = 54;
const VAT_Z1 = 68;
const VAT_FLOOR_Y = 7;
const VAT_LEVEL_Y = 12;
const VAT_RIM_Y = 15;

const DOOR_NODE = 'pelt_stall_storage_door';
const SIGN_NODE = 'pelt_stall_horn_sign';
const LANTERN_NODE = 'pelt_stall_totem_lantern';

export const spec = Object.freeze({
  id: entryId,
  name: '毛皮市摊',
  nameEn: 'Steppe Pelt and Leather Market Stall',
  lore: '挂着赭红粗呢挡风帘的草原部落皮货市摊，玄武岩基台托起熏黑松木牛角架与缝制生皮顶棚，西案码放狼皮毯与牛皮鞍具，东侧砌石硝皮水槽旁燃着玄武岩暖炉火盆。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  zoneKey: 'orc_steppe',
  polityId: 'neutral_steppe_nomad_khanate',
  buildingRole: 'homeland_market_pavilion',
  footprintM: Object.freeze([9.4, 7.4]),
  heightM: 6.2,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.6,
  doorClearHeightM: 2.3,
  groundOffsetY: 0,
  style: 'steppe_khanate_pelt_bazaar',
  tags: Object.freeze(['homeland', 'orc', 'pelt', 'market', 'nomad_khanate']),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'notched_timber_horn_truss_pelt_arcade_with_ochre_felt_awning_brazier_and_tanning_vat',
    openings: Object.freeze(['front_pelt_arcade_bays', 'rear_hide_room_door']),
    ornament: Object.freeze(['ox_horn_trophies', 'emissive_tribal_rune_lintel', 'ochre_felt_banners', 'steppe_fire_brazier']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'basalt_dado_and_smoked_pine_log_storage_wall_with_timber_lattice_windows',
    openings: Object.freeze(['rear_storage_windows']),
    ornament: Object.freeze(['bone_tipped_rafters', 'iron_log_straps', 'rawhide_roof_eaves']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_pelt_counter_bay_with_felt_windbreak_curtain_and_storage_window',
    openings: Object.freeze(['west_arcade_bay', 'west_storage_window']),
    ornament: Object.freeze(['pelt_stretching_frame', 'side_felt_curtain']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_tanning_vat_bay_with_timber_water_chute_fire_brazier_and_storage_window',
    openings: Object.freeze(['east_arcade_bay', 'east_storage_window']),
    ornament: Object.freeze(['basalt_tanning_vat', 'steppe_fire_brazier', 'side_felt_curtain']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.2]),
  zones: Object.freeze([
    Object.freeze({ id: 'front_pelt_bazaar_arcade', floor: 0, purpose: 'fur_and_leather_trading_display_and_tanning_vat' }),
    Object.freeze({ id: 'rear_hide_curing_room', floor: 0, purpose: 'cured_pelt_storage_and_leatherworking_bench' }),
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
  style: 'steppe_nomad_pelt_bazaar',
  furniture: Object.freeze([
    Object.freeze({ id: 'pelt_display_counter', kind: 'counter', label: '熏松木皮货交易案' }),
    Object.freeze({ id: 'basalt_tanning_vat', kind: 'basin', label: '玄武岩硝皮浸水槽' }),
    Object.freeze({ id: 'pelt_bale_strongbox', kind: 'chest', label: '铁箍毛皮货箱' }),
    Object.freeze({ id: 'leather_curing_bench', kind: 'workbench', label: '熟皮刮削工作台' }),
    Object.freeze({ id: 'steppe_fire_brazier', kind: 'brazier', label: '玄武岩暖炉火盆' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'pelt_bale_strongbox',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    makeSocket('hide_room_door', 'door', '生皮储藏室木门', [0.0, 0.5, -0.4], '+Z'),
    makeSocket('pelt_trade_counter', 'counter', '狼皮鞍具交易柜台', [-2.2, 0.5, 1.8], '+Z'),
    makeSocket('tanning_soak_trough', 'water', '东侧玄武岩硝皮水槽', [2.2, 0.5, 1.6], '+Z'),
    makeSocket('pelt_bale_strongbox', 'storage', '铁箍毛皮货箱', [-2.6, 0.5, -2.0], '+Z'),
    makeSocket('leather_curing_bench', 'station', '熟皮刮削工作台', [2.4, 0.5, -1.8], '+Z'),
    makeSocket('trader_fur_stool', 'seat', '兽皮木墩座', [-0.6, 0.5, 2.4], '-Z'),
    makeSocket('bazaar_barter_tally', 'text', '草原皮货以物易物牌', [-1.2, 1.5, 0.2], '+Z'),
    makeSocket('hearth_brazier_warmth', 'light', '玄武岩暖炉火盆', [3.2, 0.5, 2.9], '+Z'),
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
    pivot: Object.freeze([-2.8, 2.8, 3.2]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.3,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-2.2, 2.7, 1.5]),
    amplitude: 0.15,
    speed: 1.35,
    phase: 1.2,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hide_room_door',
      kind: 'door',
      socket: 'hide_room_door',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 0.5, -0.4]),
    }),
    Object.freeze({
      id: 'pelt_trade_counter',
      kind: 'counter',
      socket: 'pelt_trade_counter',
      at: Object.freeze([-2.2, 0.5, 1.8]),
    }),
    Object.freeze({
      id: 'tanning_soak_trough',
      kind: 'water',
      socket: 'tanning_soak_trough',
      at: Object.freeze([2.2, 0.5, 1.6]),
    }),
    Object.freeze({
      id: 'pelt_bale_strongbox',
      kind: 'storage',
      socket: 'pelt_bale_strongbox',
      at: Object.freeze([-2.6, 0.5, -2.0]),
      accepts: Object.freeze(['pelt', 'leather', 'bone', 'tinder']),
      slots: 16,
    }),
    Object.freeze({
      id: 'leather_curing_bench',
      kind: 'station',
      socket: 'leather_curing_bench',
      domain: 'leatherworking',
      at: Object.freeze([2.4, 0.5, -1.8]),
    }),
    Object.freeze({
      id: 'trader_fur_stool',
      kind: 'seat',
      socket: 'trader_fur_stool',
      at: Object.freeze([-0.6, 0.5, 2.4]),
    }),
    Object.freeze({
      id: 'bazaar_barter_tally',
      kind: 'text',
      socket: 'bazaar_barter_tally',
      at: Object.freeze([-1.2, 1.5, 0.2]),
    }),
    Object.freeze({
      id: 'hearth_brazier_warmth',
      kind: 'light',
      socket: 'hearth_brazier_warmth',
      at: Object.freeze([3.2, 0.5, 2.9]),
    }),
  ]),
});

// ---------------------------------------------------------------------------
// Palette & Helpers
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Rough steppe basalt & ochre earth
    basaltDark: paint('ashlar', 0x3f4044),
    basaltMid: paint('ashlar', 0x57585e),
    basaltLight: paint('ashlar', 0x73747a),
    steppeEarth: paint('ashlar', 0x876f52),

    // Smoked pine logs, tanned leather & rawhide roof
    pineChar: paint('timber', 0x453123),
    pineWarm: paint('timber', 0x6b4930),
    rawhideTan: paint('plaster', 0xb89365),
    rawhideDark: paint('plaster', 0x8f6b43),

    // Tribal ochre-red felt, wolf & bear pelts, carved bone
    ochreRed: paint('plaster', 0x9c3626),
    ochreGold: paint('plaster', 0xc78d38),
    wolfGrey: paint('plaster', 0x8d8c88),
    bearBrown: paint('timber', 0x5c3c28),
    ivoryBone: paint('plaster', 0xe2d8c0),

    // Forged dark iron, bronze studs & warm emissive cores
    ironDark: paint('metal', 0x26292e),
    bronzeWarm: paint('metal', 0xb8863c),
    fireGlow: paint('plaster', 0xff9436),
    lanternGlow: paint('plaster', 0xffd170),
    runeAmber: paint('plaster', 0xffb84d),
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
// Main Steppe Pelt Bazaar Stall Sculptor
// ---------------------------------------------------------------------------

function buildBazaarGrid(p) {
  const g = grid(W, H, D, VS);

  // 1. Continuous rough basalt plinth grounded at y = 0..4
  g.box(10, 0, 10, 103, 2, 83, p.basaltDark);
  g.box(12, 3, 12, 101, FLOOR_Y, 81, p.basaltMid);
  // Smoked pine deck & steppe earth inlay
  g.box(X0 + 1, FLOOR_Y, SHED_Z0 + 1, X1 - 1, FLOOR_Y, GALLERY_Z1 - 1, p.pineWarm);
  // Front basalt stepping slabs (+Z)
  g.box(36, 0, 82, 77, 1, 85, p.basaltLight);
  g.box(38, 2, 80, 75, 3, 83, p.basaltLight);

  // 2. Rear Hide-Curing & Counting Room (x = 14..99, z = 14..44, y = 5..40)
  g.box(X0, FLOOR_Y + 1, SHED_Z0, X1, 14, SHED_Z1, p.basaltLight);
  g.box(X0, 15, SHED_Z0, X1, 40, SHED_Z1, p.pineChar);
  // Alternating smoked log courses on exterior
  for (let ly = 16; ly <= 38; ly += 4) {
    g.box(X0, ly, SHED_Z0, X1, ly + 1, SHED_Z0, p.pineWarm);
    g.box(X0, ly, SHED_Z1, X1, ly + 1, SHED_Z1, p.pineWarm);
    g.box(X0, ly, SHED_Z0, X0, ly + 1, SHED_Z1, p.pineWarm);
    g.box(X1, ly, SHED_Z0, X1, ly + 1, SHED_Z1, p.pineWarm);
  }
  g.clearBox(X0 + 3, FLOOR_Y + 1, SHED_Z0 + 3, X1 - 3, 39, SHED_Z1 - 3);
  // Heavy corner & bay timber posts with iron tie straps
  for (const px of [X0, 42, 70, X1 - 2]) {
    g.box(px, FLOOR_Y + 1, SHED_Z0 - 1, px + 2, 40, SHED_Z0 + 2, p.pineChar);
    g.box(px, FLOOR_Y + 1, SHED_Z1 - 2, px + 2, 40, SHED_Z1 + 1, p.pineChar);
    g.box(px, 14, SHED_Z0 - 1, px + 2, 15, SHED_Z0 + 2, p.ironDark);
    g.box(px, 14, SHED_Z1 - 2, px + 2, 15, SHED_Z1 + 1, p.ironDark);
  }

  // Wide walkable doorway on +Z partition wall (x = 49..64, y = 5..27) + ox-horn & emissive rune lintel
  g.clearBox(49, FLOOR_Y + 1, SHED_Z1 - 2, 64, FLOOR_Y + 23, SHED_Z1 + 1);
  g.box(47, FLOOR_Y + 1, SHED_Z1 - 2, 48, FLOOR_Y + 24, SHED_Z1 + 1, p.pineChar);
  g.box(65, FLOOR_Y + 1, SHED_Z1 - 2, 66, FLOOR_Y + 24, SHED_Z1 + 1, p.pineChar);
  g.box(47, FLOOR_Y + 24, SHED_Z1 - 2, 66, FLOOR_Y + 27, SHED_Z1 + 1, p.pineWarm);
  // Glowing tribal rune emblem inset on doorway lintel (4x2x2 emissive_rune, 6-connected)
  g.box(55, FLOOR_Y + 25, SHED_Z1, 58, FLOOR_Y + 26, SHED_Z1 + 1, p.runeAmber, 'emissive_rune');
  // Twin curved ox-horn trophy arms rising symmetrically from lintel ends (6-connected)
  g.box(47, FLOOR_Y + 27, SHED_Z1 + 1, 50, FLOOR_Y + 28, SHED_Z1 + 2, p.ivoryBone);
  g.box(45, FLOOR_Y + 28, SHED_Z1 + 1, 47, FLOOR_Y + 30, SHED_Z1 + 2, p.ivoryBone);
  g.box(63, FLOOR_Y + 27, SHED_Z1 + 1, 66, FLOOR_Y + 28, SHED_Z1 + 2, p.ivoryBone);
  g.box(66, FLOOR_Y + 28, SHED_Z1 + 1, 68, FLOOR_Y + 30, SHED_Z1 + 2, p.ivoryBone);

  // Recessed timber-lattice windows on all 4 rear-shed faces
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 1, y0 - 1, zf - 1, x1 + 1, y0 - 1, zf + 1, p.basaltLight);
      g.box(x0 - 1, y1 + 1, zf - 1, x1 + 1, y1 + 1, zf + 1, p.ochreRed);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zf, mx, y1, zf, p.pineWarm);
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 1, y0 - 1, z0 - 1, xf + 1, y0 - 1, z1 + 1, p.basaltLight);
      g.box(xf - 1, y1 + 1, z0 - 1, xf + 1, y1 + 1, z1 + 1, p.ochreRed);
      const mz = Math.floor((z0 + z1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz, p.pineWarm);
    }
  };
  cutWindow(24, 18, SHED_Z0, 34, 29, SHED_Z0 + 2, '-z');
  cutWindow(79, 18, SHED_Z0, 89, 29, SHED_Z0 + 2, '-z');
  cutWindow(X0, 18, 24, X0 + 2, 29, 34, '-x');
  cutWindow(X1 - 2, 18, 24, X1, 29, 34, 'x');
  cutWindow(24, 18, SHED_Z1 - 2, 34, 29, SHED_Z1, 'z');
  cutWindow(79, 18, SHED_Z1 - 2, 89, 29, SHED_Z1, 'z');

  // Barter tally board mounted beside doorway
  g.box(39, 16, SHED_Z1 + 1, 46, 25, SHED_Z1 + 1, p.pineChar);
  g.box(40, 17, SHED_Z1 + 1, 45, 24, SHED_Z1 + 1, p.rawhideTan);

  // Rear storage room interior: iron-bound pelt strongbox, leatherworking bench & rolled hides
  g.box(22, FLOOR_Y + 1, 22, 34, FLOOR_Y + 8, 30, p.pineChar);
  g.box(22, FLOOR_Y + 4, 22, 34, FLOOR_Y + 4, 30, p.ironDark);
  g.box(27, FLOOR_Y + 6, 30, 29, FLOOR_Y + 7, 30, p.bronzeWarm);
  g.box(74, FLOOR_Y + 1, 22, 90, FLOOR_Y + 8, 32, p.pineWarm);
  g.box(76, FLOOR_Y + 9, 24, 83, FLOOR_Y + 10, 29, p.wolfGrey);
  g.box(85, FLOOR_Y + 9, 25, 89, FLOOR_Y + 10, 30, p.bearBrown);

  // 3. Stitched Rawhide & Smoked-Leather Pitched Roof over Rear Shed (y = 40..58, 6-connected)
  for (let step = 0; step <= 16; step += 1) {
    const ry = 40 + step;
    const rz0 = SHED_Z0 - 2 + step;
    const rz1 = SHED_Z1 + 2 - step;
    if (rz0 <= rz1) {
      const col = step % 2 === 0 ? p.rawhideTan : p.rawhideDark;
      g.box(X0 - 2, ry, rz0, X1 + 2, ry, Math.min(rz0 + 2, rz1), col);
      g.box(X0 - 2, ry, Math.max(rz1 - 2, rz0), X1 + 2, ry, rz1, col);
      g.box(X0, ry, rz0 + 1, X0 + 2, ry, rz1 - 1, p.pineChar);
      g.box(X1 - 2, ry, rz0 + 1, X1, ry, rz1 - 1, p.pineChar);
    }
  }
  // Bone-and-iron ridge spine with horn finials
  g.box(X0 - 2, 56, 28, X1 + 2, 57, 30, p.ironDark);
  g.box(X0 - 2, 58, 28, X0, 61, 30, p.ivoryBone);
  g.box(X1, 58, 28, X1 + 2, 61, 30, p.ivoryBone);

  // 4. Front Open Notched-Timber Pelt Bazaar Arcade (+Z, z = 45..78)
  for (const px of [16, 42, 70, 95]) {
    g.box(px, FLOOR_Y + 1, 74, px + 3, FLOOR_Y + 9, 77, p.basaltLight);
    g.box(px + 1, FLOOR_Y + 10, 75, px + 2, EAVE_Y, 76, p.pineChar);
    g.box(px, FLOOR_Y + 9, 74, px + 3, FLOOR_Y + 9, 77, p.ironDark);
    g.box(px + 1, EAVE_Y - 1, SHED_Z1, px + 2, EAVE_Y, 77, p.pineChar);
    // Bone-tipped projecting rafter horns at front eave
    g.box(px + 1, EAVE_Y - 1, 78, px + 2, EAVE_Y, 80, p.ivoryBone);
  }
  g.box(14, EAVE_Y - 1, 74, 100, EAVE_Y, 77, p.pineChar);

  // Projecting iron sign bracket at front-west eave (x = 29) for oscillating ox-horn signboard
  g.box(28, EAVE_Y - 2, 76, 30, EAVE_Y - 1, 81, p.ironDark);

  // 5. Sloped Ochre-Felt & Rawhide Striped Front Awning (y = 38..46, 6-connected overlap)
  for (let step = 0; step <= 8; step += 1) {
    const ay = EAVE_Y + step;
    const az1 = 79 - step * 4;
    const az0 = Math.max(SHED_Z1, az1 - 5);
    for (let x = X0 - 1; x <= X1 + 1; x += 1) {
      const stripe = Math.floor((x - X0) / 6) % 2 === 0 ? p.ochreRed : p.rawhideTan;
      g.box(x, ay, az0, x, ay, az1, stripe);
    }
  }
  g.box(X0 - 1, EAVE_Y, 78, X1 + 1, EAVE_Y, 79, p.ochreGold);

  // 6. West Bay Pelt & Saddle Display Counter (x = 18..48, z = 54..66)
  g.box(18, FLOOR_Y + 1, 54, 48, FLOOR_Y + 8, 66, p.pineWarm);
  g.box(18, FLOOR_Y + 9, 54, 48, FLOOR_Y + 10, 59, p.pineChar);
  // Folded wolf pelts, bear hides, saddlebags & bone whistles
  g.box(20, FLOOR_Y + 11, 55, 30, FLOOR_Y + 12, 58, p.wolfGrey);
  g.box(33, FLOOR_Y + 11, 55, 44, FLOOR_Y + 12, 58, p.bearBrown);
  g.box(20, FLOOR_Y + 9, 61, 31, FLOOR_Y + 10, 64, p.ochreRed);
  g.box(34, FLOOR_Y + 9, 61, 45, FLOOR_Y + 10, 64, p.ivoryBone);
  // Fur-topped wooden trading stool beside counter
  g.box(48, FLOOR_Y + 1, 68, 52, FLOOR_Y + 4, 72, p.pineChar);
  g.box(47, FLOOR_Y + 5, 67, 53, FLOOR_Y + 5, 73, p.wolfGrey);

  // 7. East Bay Dry-Masonry Basalt Tanning & Hide-Soaking Trough (waterLayout v2, zero static water)
  g.box(VAT_X0, FLOOR_Y + 1, VAT_Z0, VAT_X1, VAT_RIM_Y, VAT_Z1, p.basaltLight);
  g.clearBox(VAT_X0 + 2, VAT_FLOOR_Y + 1, VAT_Z0 + 2, VAT_X1 - 2, VAT_RIM_Y, VAT_Z1 - 2);
  g.box(VAT_X0 + 2, VAT_FLOOR_Y, VAT_Z0 + 2, VAT_X1 - 2, VAT_FLOOR_Y, VAT_Z1 - 2, p.basaltDark);
  // Wooden rainwater & tanning-liquor eave chute feeding the basalt trough (pour flow)
  g.box(95, 22, 60, 97, EAVE_Y - 1, 62, p.pineWarm);
  g.box(88, 22, 60, 96, 23, 62, p.pineWarm);

  // 8. Front-East Grounded Basalt Steppe Fire Brazier (emissive_glow 3x3x3 ember core)
  g.box(85, FLOOR_Y + 1, 72, 93, FLOOR_Y + 6, 80, p.basaltDark);
  g.box(86, FLOOR_Y + 7, 73, 92, FLOOR_Y + 8, 79, p.ironDark);
  g.clearBox(87, FLOOR_Y + 7, 74, 91, FLOOR_Y + 8, 78);
  g.box(88, FLOOR_Y + 7, 75, 90, FLOOR_Y + 9, 77, p.fireGlow, 'emissive_glow');

  // 9. Twin Bone-and-Iron Totem Post Lanterns at Outer Front Corners (emissive_glow 3x3x3)
  for (const lx of [17, 96]) {
    const lz = 75;
    const ly = EAVE_Y + 1;
    g.box(lx - 1, ly, lz - 1, lx + 1, ly, lz + 1, p.ironDark);
    g.box(lx - 1, ly + 1, lz - 1, lx + 1, ly + 3, lz + 1, p.lanternGlow, 'emissive_glow');
    g.box(lx - 1, ly + 4, lz - 1, lx + 1, ly + 4, lz + 1, p.ivoryBone);
    g.set(lx, ly + 5, lz, p.ochreRed);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildStorageDoorGrid(p) {
  const sg = new VoxelCraftGrid(15, 22, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 14, 21, 2, p.pineChar);
  sg.box(1, 1, 1, 13, 20, 1, p.pineWarm);
  for (const sy of [3, 11, 18]) {
    sg.box(0, sy, 0, 14, sy + 1, 2, p.ironDark);
  }
  sg.box(11, 9, 2, 13, 12, 2, p.bronzeWarm);
  return sg;
}

function buildHornSignGrid(p) {
  // Carved ox-horn & painted hide merchant signboard (12 x 8 x 3)
  const sg = new VoxelCraftGrid(12, 8, 3, { voxelSizeMeters: VS });
  sg.box(2, 6, 1, 2, 7, 1, p.ironDark);
  sg.box(9, 6, 1, 9, 7, 1, p.ironDark);
  sg.box(1, 1, 0, 10, 5, 2, p.ochreRed);
  sg.box(2, 2, 0, 9, 4, 2, p.rawhideTan);
  sg.box(0, 3, 1, 2, 5, 1, p.ivoryBone);
  sg.box(9, 3, 1, 11, 5, 1, p.ivoryBone);
  return sg;
}

function buildTotemLanternGrid(p) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 4, 1, 4, p.ironDark);
  sg.box(2, 2, 2, 3, 4, 3, p.lanternGlow, 'emissive_glow');
  sg.box(1, 5, 1, 4, 5, 4, p.ivoryBone);
  sg.box(2, 6, 2, 3, 8, 3, p.ironDark);
  return sg;
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.82,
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
  const g = buildBazaarGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 10 Transparent Glass Panes: 6 storage-room lattice windows + 4 corner lantern panels
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(29), toY(23.5), toZ(SHED_Z0 - 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(84), toY(23.5), toZ(SHED_Z0 - 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(X0 - 0.1), toY(23.5), toZ(29)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.1), toY(23.5), toZ(29)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(29), toY(23.5), toZ(SHED_Z1 + 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffdeb0, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(84), toY(23.5), toZ(SHED_Z1 + 0.1)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffdeb0, opacity: 0.42 }),
    // Outer front post lantern panes
    Object.freeze({ position: Object.freeze([toX(17), toY(EAVE_Y + 3), toZ(76.6)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(18.6), toY(EAVE_Y + 3), toZ(75)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(96), toY(EAVE_Y + 3), toZ(76.6)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(97.6), toY(EAVE_Y + 3), toZ(75)]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.38 }),
  ]);

  // 6 Steppe Ochre-Red Felt Wind Curtains & Hide Drapes (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(28), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c3626, pin: 'top', amplitude: 0.12, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(48), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0xc78d38, pin: 'top', amplitude: 0.12, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(68), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c3626, pin: 'top', amplitude: 0.12, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(88), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(79.1)]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0xb89365, pin: 'top', amplitude: 0.12, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([toX(X0 - 0.2), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(60)]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0x9c3626, pin: 'top', amplitude: 0.11, phase: 0.5 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.2), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(60)]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xb89365, pin: 'top', amplitude: 0.11, phase: 1.8 }),
  ]);

  // Strict v2 waterLayout: dry-masonry basalt tanning trough + timber chute pour flow
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'basalt_tanning_soak_vat',
        outlineXZ: Object.freeze([
          Object.freeze([toX(VAT_X0 + 2), toZ(VAT_Z0 + 2)]),
          Object.freeze([toX(VAT_X1 - 2), toZ(VAT_Z0 + 2)]),
          Object.freeze([toX(VAT_X1 - 2), toZ(VAT_Z1 - 2)]),
          Object.freeze([toX(VAT_X0 + 2), toZ(VAT_Z1 - 2)]),
        ]),
        bottomY: toY(VAT_FLOOR_Y),
        levelY: toY(VAT_LEVEL_Y),
        rimY: toY(VAT_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'tanning_chute_pour',
        kind: 'pour',
        source: Object.freeze([toX(88), toY(22.5), toZ(61)]),
        receiver: 'basalt_tanning_soak_vat',
        landingXZ: Object.freeze([toX(86), toZ(61)]),
        widthM: 0.12,
      }),
    ]),
  });

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(56.5), toY(FLOOR_Y + 1), toZ(SHED_Z1 - 1)]);
  const signPivot = Object.freeze([toX(29), toY(EAVE_Y - 10), toZ(80)]);
  const lanternPivot = Object.freeze([toX(34), toY(EAVE_Y - 11), toZ(62)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.84,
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
  const signNode = buildKineticSubNode(SIGN_NODE, buildHornSignGrid(p), signPivot, lodLevel);
  const lanternNode = buildKineticSubNode(LANTERN_NODE, buildTotemLanternGrid(p), lanternPivot, lodLevel);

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
