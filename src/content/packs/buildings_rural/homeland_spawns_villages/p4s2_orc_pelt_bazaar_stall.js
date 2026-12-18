/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_pelt_bazaar_stall.js
 * Session 2 Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c6_homeland_orc_pelt_bazaar_stall` - 毛皮市摊 (Steppe Pelt and Leather Market Stall).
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

export const entryId = 'c6_homeland_orc_pelt_bazaar_stall';

const VS = 0.0625; // 1/16m micro-voxel standard (S = 1.6 from 0.10m)
const s = (v) => Math.round(v * 1.6);

const W = s(114); // 182
const H = s(74);  // 118
const D = s(94);  // 150

const X0 = s(14);         // 22
const X1 = s(99);         // 158
const SHED_Z0 = s(14);    // 22
const SHED_Z1 = s(44);    // 70
const GALLERY_Z1 = s(78); // 125
const FLOOR_Y = s(4);     // 6 (0.375m basalt plinth top)
const EAVE_Y = s(38);     // 61 (3.8125m front horn-beam eave plate)

// East bay dry-masonry hide-soaking & tanning stone trough (waterLayout v2, zero static water)
const VAT_X0 = s(64);
const VAT_X1 = s(93);
const VAT_Z0 = s(54);
const VAT_Z1 = s(68);
const VAT_FLOOR_Y = s(7);
const VAT_LEVEL_Y = s(12);
const VAT_RIM_Y = s(15);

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
    basaltDark: paint('ashlar', 0x3f4044),
    basaltMid: paint('ashlar', 0x57585e),
    basaltLight: paint('ashlar', 0x73747a),
    steppeEarth: paint('ashlar', 0x876f52),

    pineChar: paint('timber', 0x453123),
    pineWarm: paint('timber', 0x6b4930),
    rawhideTan: paint('plaster', 0xb89365),
    rawhideDark: paint('plaster', 0x8f6b43),

    ochreRed: paint('silk', 0x9c3626),
    ochreGold: paint('silk', 0xc78d38),
    wolfGrey: paint('fur', 0x8d8c88),
    bearBrown: paint('fur', 0x5c3c28),
    ivoryBone: paint('plaster', 0xe2d8c0),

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

  // 1. Continuous rough basalt plinth grounded at y = 0..FLOOR_Y
  g.box(s(10), 0, s(10), s(103), 3, s(83), p.basaltDark);
  g.box(s(12), 4, s(12), s(101), FLOOR_Y, s(81), p.basaltMid);
  g.box(X0 + 2, FLOOR_Y, SHED_Z0 + 2, X1 - 2, FLOOR_Y, GALLERY_Z1 - 2, p.pineWarm);
  // Front basalt stepping slabs (+Z)
  g.box(s(36), 0, s(82), s(77), 2, s(85), p.basaltLight);
  g.box(s(38), 3, s(80), s(75), 5, s(83), p.basaltLight);

  // 2. Rear Hide-Curing & Counting Room
  const SHED_TOP = s(40); // 64
  const DADO_TOP = s(14); // 22
  g.box(X0, FLOOR_Y + 1, SHED_Z0, X1, DADO_TOP, SHED_Z1, p.basaltLight);
  g.box(X0, DADO_TOP + 1, SHED_Z0, X1, SHED_TOP, SHED_Z1, p.pineChar);
  // Alternating smoked log courses on exterior
  for (let ly = DADO_TOP + 2; ly <= SHED_TOP - 3; ly += 6) {
    g.box(X0, ly, SHED_Z0, X1, ly + 2, SHED_Z0, p.pineWarm);
    g.box(X0, ly, SHED_Z1, X1, ly + 2, SHED_Z1, p.pineWarm);
    g.box(X0, ly, SHED_Z0, X0, ly + 2, SHED_Z1, p.pineWarm);
    g.box(X1, ly, SHED_Z0, X1, ly + 2, SHED_Z1, p.pineWarm);
  }
  g.clearBox(X0 + 5, FLOOR_Y + 1, SHED_Z0 + 5, X1 - 5, SHED_TOP - 2, SHED_Z1 - 5);

  // ArchitecturalRelief: Stepped basalt-and-timber piers on all 4 rear-shed faces + doorway archRing
  const shedFront = wallFrame(g, 'front', SHED_Z1);
  const shedRear = wallFrame(g, 'rear', SHED_Z0);
  const shedLeft = wallFrame(g, 'left', X0);
  const shedRight = wallFrame(g, 'right', X1);

  for (const stamp of [shedFront, shedRear]) {
    stamp(X0, DADO_TOP - 1, 0, X1, DADO_TOP + 1, 2, p.ironDark);
    for (const u of [X0 + 3, s(42), s(70), X1 - 3]) {
      steppedPier(stamp, {
        center: u, base: FLOOR_Y + 1, spring: SHED_TOP - 4, half: 2,
        stone: p.pineChar, trim: p.ironDark,
      });
    }
  }
  for (const stamp of [shedLeft, shedRight]) {
    stamp(SHED_Z0, DADO_TOP - 1, 0, SHED_Z1, DADO_TOP + 1, 2, p.ironDark);
    for (const u of [SHED_Z0 + 3, SHED_Z1 - 3]) {
      steppedPier(stamp, {
        center: u, base: FLOOR_Y + 1, spring: SHED_TOP - 4, half: 2,
        stone: p.pineChar, trim: p.ironDark,
      });
    }
  }

  // Wide walkable doorway on +Z partition wall + archRing + ox-horn & emissive rune lintel
  g.clearBox(s(49), FLOOR_Y + 1, SHED_Z1 - 4, s(64), FLOOR_Y + s(23), SHED_Z1 + 3);
  archRing(shedFront, {
    center: s(56.5),
    spring: FLOOR_Y + s(16),
    radius: s(8),
    thickness: 3,
    depth: 3,
    stone: p.pineWarm,
    joint: p.ironDark,
    key: p.bronzeWarm,
  });
  g.box(s(47), FLOOR_Y + 1, SHED_Z1 - 3, s(48) + 1, FLOOR_Y + s(24), SHED_Z1 + 2, p.pineChar);
  g.box(s(65), FLOOR_Y + 1, SHED_Z1 - 3, s(66) + 1, FLOOR_Y + s(24), SHED_Z1 + 2, p.pineChar);
  g.box(s(47), FLOOR_Y + s(24), SHED_Z1 - 3, s(66) + 1, FLOOR_Y + s(27), SHED_Z1 + 2, p.pineWarm);
  // Glowing tribal rune emblem inset on doorway lintel
  g.box(s(55), FLOOR_Y + s(25), SHED_Z1, s(58), FLOOR_Y + s(26), SHED_Z1 + 2, p.runeAmber, 'emissive_rune');
  // Twin curved ox-horn trophy arms rising symmetrically from lintel ends
  g.box(s(47), FLOOR_Y + s(27), SHED_Z1 + 1, s(50), FLOOR_Y + s(28), SHED_Z1 + 3, p.ivoryBone);
  g.box(s(45), FLOOR_Y + s(28), SHED_Z1 + 1, s(47), FLOOR_Y + s(30), SHED_Z1 + 3, p.ivoryBone);
  g.box(s(63), FLOOR_Y + s(27), SHED_Z1 + 1, s(66), FLOOR_Y + s(28), SHED_Z1 + 3, p.ivoryBone);
  g.box(s(66), FLOOR_Y + s(28), SHED_Z1 + 1, s(68), FLOOR_Y + s(30), SHED_Z1 + 3, p.ivoryBone);

  // Recessed timber-lattice windows on all 4 rear-shed faces
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 2, y0 - 2, zf - 2, x1 + 2, y0 - 1, zf + 2, p.basaltLight);
      g.box(x0 - 2, y1 + 1, zf - 2, x1 + 2, y1 + 2, zf + 2, p.ochreRed);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zf, mx + 1, y1, zf, p.pineWarm);
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 2, y0 - 2, z0 - 2, xf + 2, y0 - 1, z1 + 2, p.basaltLight);
      g.box(xf - 2, y1 + 1, z0 - 2, xf + 2, y1 + 2, z1 + 2, p.ochreRed);
      const mz = Math.floor((z0 + z1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz + 1, p.pineWarm);
    }
  };
  cutWindow(s(24), s(18), SHED_Z0, s(34), s(29), SHED_Z0 + 4, '-z');
  cutWindow(s(79), s(18), SHED_Z0, s(89), s(29), SHED_Z0 + 4, '-z');
  cutWindow(X0, s(18), s(24), X0 + 4, s(29), s(34), '-x');
  cutWindow(X1 - 4, s(18), s(24), X1, s(29), s(34), 'x');
  cutWindow(s(24), s(18), SHED_Z1 - 4, s(34), s(29), SHED_Z1, 'z');
  cutWindow(s(79), s(18), SHED_Z1 - 4, s(89), s(29), SHED_Z1, 'z');

  // Barter tally board mounted beside doorway
  g.box(s(39), s(16), SHED_Z1 + 1, s(46), s(25), SHED_Z1 + 2, p.pineChar);
  g.box(s(40), s(17), SHED_Z1 + 2, s(45), s(24), SHED_Z1 + 2, p.rawhideTan);

  // Rear storage room interior: iron-bound pelt strongbox, leatherworking bench & rolled hides
  g.box(s(22), FLOOR_Y + 1, s(22), s(34), FLOOR_Y + s(8), s(30), p.pineChar);
  g.box(s(22), FLOOR_Y + s(4), s(22), s(34), FLOOR_Y + s(4) + 1, s(30), p.ironDark);
  g.box(s(27), FLOOR_Y + s(6), s(30), s(29), FLOOR_Y + s(7), s(30) + 1, p.bronzeWarm);
  g.box(s(74), FLOOR_Y + 1, s(22), s(90), FLOOR_Y + s(8), s(32), p.pineWarm);
  g.box(s(76), FLOOR_Y + s(9), s(24), s(83), FLOOR_Y + s(10), s(29), p.wolfGrey);
  g.box(s(85), FLOOR_Y + s(9), s(25), s(89), FLOOR_Y + s(10), s(30), p.bearBrown);

  // 3. Stitched Rawhide & Smoked-Leather Pitched Roof over Rear Shed
  const roofSteps = s(16); // 26
  for (let step = 0; step <= roofSteps; step += 1) {
    const ry = SHED_TOP + step;
    const rz0 = SHED_Z0 - 3 + step;
    const rz1 = SHED_Z1 + 3 - step;
    if (rz0 <= rz1) {
      const col = step % 2 === 0 ? p.rawhideTan : p.rawhideDark;
      g.box(X0 - 3, ry, rz0, X1 + 3, ry, Math.min(rz0 + 3, rz1), col);
      g.box(X0 - 3, ry, Math.max(rz1 - 3, rz0), X1 + 3, ry, rz1, col);
      g.box(X0, ry, rz0 + 2, X0 + 3, ry, rz1 - 2, p.pineChar);
      g.box(X1 - 3, ry, rz0 + 2, X1, ry, rz1 - 2, p.pineChar);
    }
  }
  // Bone-and-iron ridge spine with horn finials
  const ridgeY = SHED_TOP + roofSteps;
  const ridgeZ = Math.round((SHED_Z0 + SHED_Z1) * 0.5);
  g.box(X0 - 3, ridgeY, ridgeZ - 2, X1 + 3, ridgeY + 2, ridgeZ + 2, p.ironDark);
  g.box(X0 - 3, ridgeY + 3, ridgeZ - 2, X0, ridgeY + 8, ridgeZ + 2, p.ivoryBone);
  g.box(X1, ridgeY + 3, ridgeZ - 2, X1 + 3, ridgeY + 8, ridgeZ + 2, p.ivoryBone);

  // 4. Front Open Notched-Timber Pelt Bazaar Arcade (+Z)
  for (const px of [s(16), s(42), s(70), s(95)]) {
    g.box(px, FLOOR_Y + 1, s(74), px + 5, FLOOR_Y + s(9), s(77), p.basaltLight);
    g.box(px + 1, FLOOR_Y + s(10), s(75), px + 4, EAVE_Y, s(76) + 1, p.pineChar);
    g.box(px, FLOOR_Y + s(9), s(74), px + 5, FLOOR_Y + s(9) + 1, s(77), p.ironDark);
    g.box(px + 1, EAVE_Y - 2, SHED_Z1, px + 4, EAVE_Y, s(77), p.pineChar);
    g.box(px + 1, EAVE_Y - 2, s(78), px + 4, EAVE_Y, s(80), p.ivoryBone);
  }
  g.box(X0, EAVE_Y - 2, s(74), s(100), EAVE_Y, s(77), p.pineChar);

  // Projecting iron sign bracket at front-west eave for oscillating ox-horn signboard
  g.box(s(28), EAVE_Y - 3, s(76), s(30), EAVE_Y - 1, s(81), p.ironDark);

  // 5. Sloped Ochre-Felt & Rawhide Striped Front Awning
  const awningSteps = s(8); // 13
  for (let step = 0; step <= awningSteps; step += 1) {
    const ay = EAVE_Y + step;
    const az1 = s(79) - Math.round((step * (s(79) - SHED_Z1)) / awningSteps);
    const az0 = Math.max(SHED_Z1, az1 - 7);
    for (let x = X0 - 2; x <= X1 + 2; x += 1) {
      const stripe = Math.floor((x - X0) / 9) % 2 === 0 ? p.ochreRed : p.rawhideTan;
      g.box(x, ay, az0, x, ay, az1, stripe);
    }
  }
  g.box(X0 - 2, EAVE_Y, s(78), X1 + 2, EAVE_Y + 1, s(79), p.ochreGold);

  // 6. West Bay Pelt & Saddle Display Counter
  g.box(s(18), FLOOR_Y + 1, s(54), s(48), FLOOR_Y + s(8), s(66), p.pineWarm);
  g.box(s(18), FLOOR_Y + s(9), s(54), s(48), FLOOR_Y + s(10), s(59), p.pineChar);
  g.box(s(20), FLOOR_Y + s(11), s(55), s(30), FLOOR_Y + s(12), s(58), p.wolfGrey);
  g.box(s(33), FLOOR_Y + s(11), s(55), s(44), FLOOR_Y + s(12), s(58), p.bearBrown);
  g.box(s(20), FLOOR_Y + s(9), s(61), s(31), FLOOR_Y + s(10), s(64), p.ochreRed);
  g.box(s(34), FLOOR_Y + s(9), s(61), s(45), FLOOR_Y + s(10), s(64), p.ivoryBone);
  // Fur-topped wooden trading stool beside counter
  g.box(s(48), FLOOR_Y + 1, s(68), s(52), FLOOR_Y + s(4), s(72), p.pineChar);
  g.box(s(47), FLOOR_Y + s(5), s(67), s(53), FLOOR_Y + s(5) + 1, s(73), p.wolfGrey);

  // 7. East Bay Dry-Masonry Basalt Tanning & Hide-Soaking Trough (waterLayout v2, zero static water)
  g.box(VAT_X0, FLOOR_Y + 1, VAT_Z0, VAT_X1, VAT_RIM_Y, VAT_Z1, p.basaltLight);
  g.clearBox(VAT_X0 + 3, VAT_FLOOR_Y + 1, VAT_Z0 + 3, VAT_X1 - 3, VAT_RIM_Y, VAT_Z1 - 3);
  g.box(VAT_X0 + 3, VAT_FLOOR_Y, VAT_Z0 + 3, VAT_X1 - 3, VAT_FLOOR_Y, VAT_Z1 - 3, p.basaltDark);
  // Wooden rainwater & tanning-liquor eave chute feeding the basalt trough
  g.box(s(95), s(22), s(60), s(97), EAVE_Y - 1, s(62), p.pineWarm);
  g.box(s(88), s(22), s(60), s(96), s(23), s(62), p.pineWarm);

  // 8. Front-East Grounded Basalt Steppe Fire Brazier
  g.box(s(85), FLOOR_Y + 1, s(72), s(93), FLOOR_Y + s(6), s(80), p.basaltDark);
  g.box(s(86), FLOOR_Y + s(7), s(73), s(92), FLOOR_Y + s(8), s(79), p.ironDark);
  g.clearBox(s(87), FLOOR_Y + s(7), s(74), s(91), FLOOR_Y + s(8), s(78));
  g.box(s(88), FLOOR_Y + s(7), s(75), s(90), FLOOR_Y + s(9), s(77), p.fireGlow, 'emissive_glow');

  // 9. Twin Bone-and-Iron Totem Post Lanterns at Outer Front Corners
  for (const lx of [s(17), s(96)]) {
    const lz = s(75);
    const ly = EAVE_Y + 1;
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, p.ironDark);
    g.box(lx - 2, ly + 2, lz - 2, lx + 2, ly + 5, lz + 2, p.lanternGlow, 'emissive_glow');
    g.box(lx - 2, ly + 6, lz - 2, lx + 2, ly + 7, lz + 2, p.ivoryBone);
    g.box(lx - 1, ly + 8, lz - 1, lx + 1, ly + 9, lz + 1, p.ochreRed);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (scaled 1.6x for VS = 0.0625)
// ---------------------------------------------------------------------------

function buildStorageDoorGrid(p) {
  const sg = new VoxelCraftGrid(24, 35, 5, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 23, 34, 4, p.pineChar);
  sg.box(2, 2, 1, 21, 32, 3, p.pineWarm);
  for (const sy of [5, 17, 29]) {
    sg.box(0, sy, 0, 23, sy + 2, 4, p.ironDark);
  }
  sg.box(18, 14, 3, 21, 19, 4, p.bronzeWarm);
  return sg;
}

function buildHornSignGrid(p) {
  const sg = new VoxelCraftGrid(19, 13, 5, { voxelSizeMeters: VS });
  sg.box(3, 10, 2, 4, 12, 2, p.ironDark);
  sg.box(14, 10, 2, 15, 12, 2, p.ironDark);
  sg.box(2, 2, 0, 16, 8, 4, p.ochreRed);
  sg.box(3, 3, 0, 15, 7, 4, p.rawhideTan);
  sg.box(0, 5, 1, 3, 8, 3, p.ivoryBone);
  sg.box(15, 5, 1, 18, 8, 3, p.ivoryBone);
  return sg;
}

function buildTotemLanternGrid(p) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 7, 2, 7, p.ironDark);
  sg.box(3, 3, 3, 6, 7, 6, p.lanternGlow, 'emissive_glow');
  sg.box(2, 8, 2, 7, 9, 7, p.ivoryBone);
  sg.box(3, 10, 3, 6, 13, 6, p.ironDark);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "basalt_tanning_soak_vat",
    closedShell: true,
    initialMass: 0,
    capacityL: 2212,
    spillRimY: 1.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "basalt_tanning_soak_vat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.1563,
          y: 1.5,
          z: 1.3126,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.425,
      }),
      Object.freeze({
        id: "basalt_tanning_soak_vat_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.1563,
          y: 1.65,
          z: 0.9313,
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
    id: "basalt_tanning_soak_vat_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.1563,
      y: 1.75,
      z: 1.3126,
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
  const g = buildBazaarGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 10 Transparent Glass Panes: 6 storage-room lattice windows + 4 corner lantern panels
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(s(29)), toY(s(23.5)), toZ(SHED_Z0 - 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(s(84)), toY(s(23.5)), toZ(SHED_Z0 - 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(X0 - 0.2), toY(s(23.5)), toZ(s(29))]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.2), toY(s(23.5)), toZ(s(29))]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf0e4cf, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(s(29)), toY(s(23.5)), toZ(SHED_Z1 + 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffdeb0, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(s(84)), toY(s(23.5)), toZ(SHED_Z1 + 0.2)]), size: Object.freeze([0.95, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffdeb0, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(s(17)), toY(EAVE_Y + 4), toZ(s(76.6))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(s(18.6)), toY(EAVE_Y + 4), toZ(s(75))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(s(96)), toY(EAVE_Y + 4), toZ(s(76.6))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.38 }),
    Object.freeze({ position: Object.freeze([toX(s(97.6)), toY(EAVE_Y + 4), toZ(s(75))]), size: Object.freeze([0.32, 0.36]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.38 }),
  ]);

  // 6 Steppe Ochre-Red Felt Wind Curtains & Hide Drapes (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(s(28)), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(s(79.1))]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c3626, pin: 'top', amplitude: 0.12, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(s(48)), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(s(79.1))]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0xc78d38, pin: 'top', amplitude: 0.12, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(s(68)), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(s(79.1))]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c3626, pin: 'top', amplitude: 0.12, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(s(88)), +(toY(EAVE_Y) - 0.38).toFixed(4), toZ(s(79.1))]), size: Object.freeze([1.4, 0.76]), rotation: Object.freeze([0, 0, 0]), tint: 0xb89365, pin: 'top', amplitude: 0.12, phase: 2.2 }),
    Object.freeze({ position: Object.freeze([toX(X0 - 0.3), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(s(60))]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0x9c3626, pin: 'top', amplitude: 0.11, phase: 0.5 }),
    Object.freeze({ position: Object.freeze([toX(X1 + 0.3), +(toY(EAVE_Y) - 0.95).toFixed(4), toZ(s(60))]), size: Object.freeze([1.6, 1.9]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xb89365, pin: 'top', amplitude: 0.11, phase: 1.8 }),
  ]);

  // Strict v2 waterLayout: dry-masonry basalt tanning trough + timber chute pour flow
  

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(s(56.5)), toY(FLOOR_Y + 1), toZ(SHED_Z1 - 2)]);
  const signPivot = Object.freeze([toX(s(29)), toY(EAVE_Y - s(10)), toZ(s(80))]);
  const lanternPivot = Object.freeze([toX(s(34)), toY(EAVE_Y - s(11)), toZ(s(62))]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.375,6.25,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.75,"hz":3.05,"floorY":0,"ceiling":5.3125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
