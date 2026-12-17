/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_tiefling_cinder_spice_tavern.js
 * Phase 4 Wave P4B23 (Seat neon02) Building Asset Upgrade:
 * `c7_homeb_tiefling_cinder_spice_tavern` - 灰烬茶酒肆 (Tiefling Cinder-Spice Tea Tavern).
 *
 * Tiefling Cindervein Two-Story Hospitality Architecture & Interactive Upgrades:
 *  - Solid cinder-basalt plinth grounded continuously at `y = 0` (`10.2m x 8.0m`, `VS = 0.1m`,
 *    front `+Z` colonnade porch), iron-framed terracotta walls, stepped basalt buttresses,
 *    cantilevered 2F iron viewing balcony, and horned obsidian-tile hip roof crowned by a
 *    warm-lit stained-glass lantern cupola (`12` `glassPanes`, `emissive_glow` 4x4x4 beacon).
 *  - Walkable 2-story interior linked by a continuous 6-connected oak staircase: ground-floor
 *    cinder-spice bar counter with gleaming brass tea samovar, 16-slot spice & vintage chest,
 *    west charcoal spice-grilling hearth (`emissive_glow` 3x3x3 ember bed + 9.6m iron-banded
 *    horned chimney), and upper guest divan room opening onto the 2F viewing balcony.
 *  - Front pointed-arch portal crowned by a glowing ember-chalice rune lintel (`emissive_rune`
 *    4x2x2), 6 crimson-and-gold tavern drapes & banners (`clothParts`, `pin: 'top'`), and an
 *    east-terrace dry-masonry stone cup-rinse & spice-water basin (`waterLayout` v2 pool +
 *    brass wall spigot `pour` flow; zero static water voxels).
 *  - Three separable kinetic sub-meshes (`localMinY = 0`, zero double-offset): operable
 *    `tavern_front_door` (`actuator`+`rotate`), swaying glowing ember-chalice signboard
 *    (`tavern_chalice_sign`), and oscillating painted brass porch lantern (`tavern_porch_lantern`).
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

export const entryId = 'c7_homeb_tiefling_cinder_spice_tavern';

const VS = 0.1; // 0.10m per voxel
const W = 122;
const H = 108;
const D = 100;

const HX0 = 18;
const HX1 = 103;
const HZ0 = 16;
const HZ1 = 68;
const MID_X = 61;

const FLOOR1_Y = 4; // 0.4m basalt plinth top
const FLOOR2_Y = 34; // 3.4m second floor & balcony deck
const PLATE_Y = 62; // 6.2m roof eave plate

// East-terrace dry-masonry cup-rinse & spice-water stone basin (waterLayout v2)
const BASIN_X0 = 88;
const BASIN_X1 = 105;
const BASIN_Z0 = 71;
const BASIN_Z1 = 82;
const BASIN_FLOOR_Y = 3;
const BASIN_LEVEL_Y = 7.5;
const BASIN_RIM_Y = 11;

const DOOR_NODE = 'tavern_front_door';
const SIGN_NODE = 'tavern_chalice_sign';
const LANTERN_NODE = 'tavern_porch_lantern';

export const spec = Object.freeze({
  id: entryId,
  name: '灰烬茶酒肆',
  nameEn: 'Tiefling Cinder-Spice Tea Tavern',
  lore: '飘散肉桂丁香与炭焙红茶热香的双层玄铁红泥酒肆，二层挑出锻铁观景小廊，翘角黑曜瓦顶立彩绘灯楼，门前红金布棚下摆着黄铜茶釜、火酒陶坛与洗杯石槽。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  homelandGroup: 'tiefling_cindervein',
  premisesCategory: 'riverside_tavern',
  polityId: 'marches_ironthorn',
  buildingRole: 'tiefling_cinder_spice_tavern',
  footprintM: Object.freeze([10.2, 8.0]),
  heightM: 9.6,
  voxelSizeMeters: VS,
  stories: 2,
  frontDir: '+Z',
  doorClearWidthM: 1.6,
  doorClearHeightM: 2.3,
  groundOffsetY: 0,
  style: 'tiefling_cindervein_spice_tavern',
  tags: Object.freeze(['buildings_rural', 'homeland', 'tiefling', 'tea_tavern', 'leasable']),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'pointed_arch_colonnade_porch_with_2f_iron_balcony_crimson_drapes_and_glazed_lantern_cupola',
    openings: Object.freeze(['front_tavern_portal', 'balcony_doorway', 'front_stained_windows', 'cupola_windows']),
    ornament: Object.freeze(['emissive_chalice_rune_lintel', 'brass_samovar_terrace', 'crimson_gold_drapes', 'horned_iron_eaves']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'iron_framed_terracotta_rear_wall_with_stepped_basalt_buttresses_and_stained_windows',
    openings: Object.freeze(['rear_upper_windows']),
    ornament: Object.freeze(['basalt_buttresses', 'iron_tie_bands', 'horned_roof_ridge']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_spice_grilling_hearth_mass_and_tall_iron_banded_horned_chimney_stack',
    openings: Object.freeze(['horned_chimney_crown', 'west_upper_window']),
    ornament: Object.freeze(['iron_banded_chimney', 'crimson_shutters']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_terracotta_wall_with_brass_water_spigot_cup_rinse_stone_basin_and_wine_casks',
    openings: Object.freeze(['east_ground_window', 'east_upper_window']),
    ornament: Object.freeze(['dry_masonry_cup_rinse_basin', 'brass_spigot', 'fire_wine_casks']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 2,
  clearHeadroomM: Object.freeze([2.8, 2.6]),
  zones: Object.freeze([
    Object.freeze({ id: 'ground_tea_and_spice_hall', floor: 0, purpose: 'samovar_bar_spice_hearth_and_dining_hall' }),
    Object.freeze({ id: 'upper_balcony_lounge', floor: 1, purpose: 'guest_divan_room_and_viewing_balcony' }),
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
  style: 'tiefling_cinder_spice_tavern',
  furniture: Object.freeze([
    Object.freeze({ id: 'cinder_tea_bar_counter', kind: 'counter', label: '黄铜茶釜香料吧台' }),
    Object.freeze({ id: 'spice_grill_hearth', kind: 'hearth', label: '炭焙香料壁炉' }),
    Object.freeze({ id: 'cup_rinse_stone_basin', kind: 'basin', label: '东廊石砌洗杯水槽' }),
    Object.freeze({ id: 'spice_vintage_chest', kind: 'chest', label: '铁箍香料陈酿箱' }),
    Object.freeze({ id: 'upper_guest_divan', kind: 'bed', label: '二层绯红客榻' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'spice_vintage_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    makeSocket('tavern_main_door', 'door', '绯红铆铁酒馆正门', [0.0, 0.5, 1.8], '+Z'),
    makeSocket('cinder_tea_bar_counter', 'counter', '黄铜茶釜香料吧台', [1.8, 0.5, 0.2], '+Z'),
    makeSocket('spice_grill_hearth', 'station', '西侧炭焙香料壁炉', [-3.4, 0.5, -0.6], '+X'),
    makeSocket('cup_rinse_stone_basin', 'water', '东廊石砌洗杯水槽', [3.5, 0.5, 2.7], '+Z'),
    makeSocket('spice_vintage_chest', 'storage', '铁箍香料陈酿箱', [2.8, 0.5, -1.6], '+Z'),
    makeSocket('hearth_lounge_bench', 'seat', '炉边木质茶凳', [-2.0, 0.5, -0.6], '-X'),
    makeSocket('upper_guest_divan', 'rest', '二层绯红客榻', [-2.4, 3.5, -1.6], '+Z'),
    makeSocket('cinder_menu_board', 'text', '今日炭茶火酒水牌', [-1.8, 1.5, 2.0], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 0.5, 1.7]),
    range: 1.48,
    speed: 2.0,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-2.8, 2.7, 3.3]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.2,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0, 2.4, 2.9]),
    amplitude: 0.15,
    speed: 1.35,
    phase: 1.1,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tavern_main_door',
      kind: 'door',
      socket: 'tavern_main_door',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 0.5, 1.8]),
    }),
    Object.freeze({
      id: 'cinder_tea_bar_counter',
      kind: 'counter',
      socket: 'cinder_tea_bar_counter',
      at: Object.freeze([1.8, 0.5, 0.2]),
    }),
    Object.freeze({
      id: 'spice_grill_hearth',
      kind: 'station',
      socket: 'spice_grill_hearth',
      domain: 'cooking',
      at: Object.freeze([-3.4, 0.5, -0.6]),
    }),
    Object.freeze({
      id: 'cup_rinse_stone_basin',
      kind: 'water',
      socket: 'cup_rinse_stone_basin',
      at: Object.freeze([3.5, 0.5, 2.7]),
    }),
    Object.freeze({
      id: 'spice_vintage_chest',
      kind: 'storage',
      socket: 'spice_vintage_chest',
      at: Object.freeze([2.8, 0.5, -1.6]),
      accepts: Object.freeze(['spice', 'tea', 'wine', 'ration']),
      slots: 16,
    }),
    Object.freeze({
      id: 'hearth_lounge_bench',
      kind: 'seat',
      socket: 'hearth_lounge_bench',
      at: Object.freeze([-2.0, 0.5, -0.6]),
    }),
    Object.freeze({
      id: 'upper_guest_divan',
      kind: 'rest',
      socket: 'upper_guest_divan',
      at: Object.freeze([-2.4, 3.5, -1.6]),
    }),
    Object.freeze({
      id: 'cinder_menu_board',
      kind: 'text',
      socket: 'cinder_menu_board',
      at: Object.freeze([-1.8, 1.5, 2.0]),
    }),
  ]),
});

// ---------------------------------------------------------------------------
// Palette & Helpers
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Cinder-basalt foundation & terracotta masonry
    cinderBase: paint('ashlar', 0x382e30),
    cinderDark: paint('ashlar', 0x292123),
    quoinPlum: paint('ashlar', 0x664b4e),
    terracotta: paint('plaster', 0xc99f87),
    terracottaAlt: paint('plaster', 0xa87e68),

    // Dark iron-framed timber, floor tiles & crimson accents
    ironDark: paint('metal', 0x211f26),
    timberEbony: paint('timber', 0x30292e),
    floorWarm: paint('timber', 0x8c6552),
    floorDeep: paint('timber', 0x6b4c3d),
    crimsonTrim: paint('plaster', 0x992b36),
    shutterWine: paint('timber', 0x732932),

    // Horned obsidian-tile roof & brass tea samovar
    roofObsidian: paint('tile', 0x2c2a32),
    roofAlt: paint('tile', 0x3d3a45),
    ridgeCrimson: paint('tile', 0xad3b42),
    brassGold: paint('metal', 0xe6ad45),
    creamSilk: paint('plaster', 0xf0cf8d),

    // Warm tavern ember glow & arcane spice-chalice rune
    emberGlow: paint('plaster', 0xff8b2e),
    lanternGlow: paint('plaster', 0xffc65c),
    runeCrimson: paint('plaster', 0xff5e7a),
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
// Main Tiefling Cinder-Spice Tavern Sculptor
// ---------------------------------------------------------------------------

function buildTavernGrid(p) {
  const g = grid(W, H, D, VS);

  // 1. Solid cinder-basalt plinth grounded at y = 0..4
  g.box(10, 0, 10, 111, 2, 89, p.cinderDark);
  g.box(12, 3, 12, 109, FLOOR1_Y, 87, p.cinderBase);
  g.box(HX0 + 3, FLOOR1_Y, HZ0 + 3, HX1 - 3, FLOOR1_Y, HZ1 - 3, p.floorWarm);
  // Front basalt steps (+Z)
  g.box(44, 0, 88, 77, 1, 91, p.quoinPlum);
  g.box(46, 2, 86, 75, 3, 89, p.quoinPlum);

  // 2. Two-Story Iron-Framed Terracotta Walls (x = 18..103, z = 16..68, y = 5..62)
  g.box(HX0, FLOOR1_Y + 1, HZ0, HX1, FLOOR2_Y - 1, HZ1, p.terracottaAlt);
  g.box(HX0, FLOOR2_Y, HZ0, HX1, PLATE_Y, HZ1, p.terracotta);
  g.clearBox(HX0 + 4, FLOOR1_Y + 1, HZ0 + 4, HX1 - 4, PLATE_Y - 1, HZ1 - 4);

  // Exterior belt course at FLOOR2_Y (y = 33..35)
  g.box(HX0 - 1, FLOOR2_Y - 1, HZ0 - 1, HX1 + 1, FLOOR2_Y + 1, HZ0, p.ironDark);
  g.box(HX0 - 1, FLOOR2_Y - 1, HZ1, HX1 + 1, FLOOR2_Y + 1, HZ1 + 1, p.ironDark);
  g.box(HX0 - 1, FLOOR2_Y - 1, HZ0 - 1, HX0, FLOOR2_Y + 1, HZ1 + 1, p.ironDark);
  g.box(HX1, FLOOR2_Y - 1, HZ0 - 1, HX1 + 1, FLOOR2_Y + 1, HZ1 + 1, p.ironDark);

  // Second story warm timber floor (y = 33..34) with stairwell opening at north-east
  g.box(HX0 + 4, FLOOR2_Y - 1, HZ0 + 4, HX1 - 4, FLOOR2_Y, HZ1 - 4, p.floorWarm);
  for (let jx = HX0 + 8; jx <= HX1 - 8; jx += 8) {
    g.box(jx, FLOOR2_Y - 2, HZ0 + 4, jx + 1, FLOOR2_Y - 2, HZ1 - 4, p.timberEbony);
  }
  g.clearBox(64, FLOOR2_Y - 2, HZ0 + 4, 95, FLOOR2_Y, HZ0 + 11);

  // Stepped corner basalt-and-iron buttresses
  const corners = [
    [HX0 - 2, HZ0 - 2],
    [HX1 - 3, HZ0 - 2],
    [HX0 - 2, HZ1 - 3],
    [HX1 - 3, HZ1 - 3],
  ];
  for (const [cx, cz] of corners) {
    g.box(cx, 0, cz, cx + 5, 22, cz + 5, p.cinderBase);
    g.box(cx + 1, 23, cz + 1, cx + 4, PLATE_Y, cz + 4, p.quoinPlum);
    for (const ry of [12, 26, 44, 58]) {
      g.box(cx, ry, cz, cx + 5, ry + 1, cz + 5, p.ironDark);
      g.set(cx, ry, cz, p.brassGold);
      g.set(cx + 5, ry, cz + 5, p.brassGold);
    }
  }
  // Rear central buttress pier (-Z)
  g.box(MID_X - 3, 0, HZ0 - 3, MID_X + 3, 30, HZ0, p.cinderBase);
  g.box(MID_X - 2, 31, HZ0 - 2, MID_X + 2, PLATE_Y - 3, HZ0, p.quoinPlum);

  // 3. Front (+Z) Pointed-Arch Portal, 2F Iron Viewing Balcony & Colonnade Porch
  // Ground portal clear opening (x = 53..68, y = 5..27)
  g.clearBox(53, FLOOR1_Y + 1, HZ1 - 3, 68, FLOOR1_Y + 23, HZ1 + 1);
  g.box(50, FLOOR1_Y + 1, HZ1 - 2, 52, FLOOR1_Y + 25, HZ1 + 1, p.quoinPlum);
  g.box(69, FLOOR1_Y + 1, HZ1 - 2, 71, FLOOR1_Y + 25, HZ1 + 1, p.quoinPlum);
  g.box(50, FLOOR1_Y + 24, HZ1 - 2, 71, FLOOR1_Y + 28, HZ1 + 1, p.ironDark);
  // Glowing ember-chalice rune inlay centered in portal lintel (4x2x2 emissive_rune, 6-connected)
  g.box(59, FLOOR1_Y + 25, HZ1, 62, FLOOR1_Y + 26, HZ1 + 1, p.runeCrimson, 'emissive_rune');

  // 2F Balcony doorway opening (x = 55..66, y = 35..54)
  g.clearBox(55, FLOOR2_Y + 1, HZ1 - 3, 66, FLOOR2_Y + 20, HZ1 + 1);
  g.box(53, FLOOR2_Y + 21, HZ1 - 2, 68, FLOOR2_Y + 22, HZ1 + 1, p.crimsonTrim);

  // Four grounded porch colonnade columns supporting cantilevered 2F viewing balcony
  for (const px of [36, 51, 69, 84]) {
    g.box(px, FLOOR1_Y + 1, 77, px + 3, FLOOR1_Y + 9, 80, p.quoinPlum);
    g.box(px + 1, FLOOR1_Y + 10, 78, px + 2, FLOOR2_Y - 1, 79, p.timberEbony);
    g.box(px, FLOOR1_Y + 9, 77, px + 3, FLOOR1_Y + 9, 80, p.brassGold);
    g.box(px, FLOOR2_Y - 2, 77, px + 3, FLOOR2_Y - 1, 80, p.crimsonTrim);
  }
  // 2F Viewing Balcony solid deck (x = 34..87, z = 69..81, y = 33..34)
  g.box(34, FLOOR2_Y - 1, HZ1 + 1, 87, FLOOR2_Y, 81, p.floorDeep);
  g.box(34, FLOOR2_Y - 1, 80, 87, FLOOR2_Y, 81, p.ironDark);
  // Forged-iron & crimson balcony balustrade (y = 35..43, grounded on y = 34)
  g.box(34, FLOOR2_Y + 1, 80, 87, FLOOR2_Y + 2, 81, p.ironDark);
  g.box(34, FLOOR2_Y + 8, 80, 87, FLOOR2_Y + 9, 81, p.crimsonTrim);
  for (let bx = 35; bx <= 86; bx += 4) {
    g.box(bx, FLOOR2_Y + 2, 80, bx + 1, FLOOR2_Y + 8, 81, p.ironDark);
  }
  g.box(34, FLOOR2_Y + 1, HZ1 + 1, 35, FLOOR2_Y + 9, 80, p.ironDark);
  g.box(86, FLOOR2_Y + 1, HZ1 + 1, 87, FLOOR2_Y + 9, 80, p.ironDark);

  // Projecting iron sign bracket at front-west balcony corner (x = 33) for oscillating chalice sign
  g.box(32, FLOOR2_Y - 2, 79, 34, FLOOR2_Y - 1, 85, p.ironDark);

  // Porch terrace brass samovar stand & fire-wine terracotta casks (west front apron)
  g.box(22, FLOOR1_Y + 1, 72, 32, FLOOR1_Y + 7, 79, p.floorDeep);
  g.box(25, FLOOR1_Y + 8, 74, 29, FLOOR1_Y + 13, 77, p.brassGold); // brass tea samovar
  g.box(26, FLOOR1_Y + 14, 75, 28, FLOOR1_Y + 15, 76, p.crimsonTrim);
  g.box(38, FLOOR1_Y + 1, 71, 43, FLOOR1_Y + 7, 75, p.shutterWine); // wine cask

  // Menu board beside front portal
  g.box(40, 15, HZ1 + 1, 46, 24, HZ1 + 1, p.timberEbony);
  g.box(41, 16, HZ1 + 1, 45, 23, HZ1 + 1, p.creamSilk);

  // 4. Stained-Glass Windows on All 4 Facades (paired with glassPanes)
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 1, y0 - 1, zf - 1, x1 + 1, y0 - 1, zf + 1, p.quoinPlum);
      g.box(x0 - 1, y1 + 1, zf - 1, x1 + 1, y1 + 1, zf + 1, p.crimsonTrim);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zf, mx, y1, zf, p.ironDark);
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 1, y0 - 1, z0 - 1, xf + 1, y0 - 1, z1 + 1, p.quoinPlum);
      g.box(xf - 1, y1 + 1, z0 - 1, xf + 1, y1 + 1, z1 + 1, p.crimsonTrim);
      const mz = Math.floor((z0 + z1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz, p.ironDark);
    }
  };
  cutWindow(26, 13, HZ1 - 3, 34, 24, HZ1, 'z');
  cutWindow(87, 13, HZ1 - 3, 95, 24, HZ1, 'z');
  cutWindow(26, 43, HZ1 - 3, 34, 54, HZ1, 'z');
  cutWindow(87, 43, HZ1 - 3, 95, 54, HZ1, 'z');
  cutWindow(30, 43, HZ0, 38, 54, HZ0 + 3, '-z');
  cutWindow(83, 43, HZ0, 91, 54, HZ0 + 3, '-z');
  cutWindow(HX0, 43, 22, HX0 + 3, 54, 30, '-x');
  cutWindow(HX1 - 3, 13, 37, HX1, 24, 46, 'x');
  cutWindow(HX1 - 3, 43, 37, HX1, 54, 46, 'x');

  // 5. Horned Obsidian-Tile Hip Roof (y = 62..82) & Glazed Lantern Cupola (y = 80..95)
  for (let step = 0; step <= 20; step += 1) {
    const ry = PLATE_Y + step;
    const rx0 = HX0 - 2 + Math.min(28, step);
    const rx1 = HX1 + 2 - Math.min(28, step);
    const rz0 = HZ0 - 2 + step;
    const rz1 = HZ1 + 2 - step;
    if (rx0 <= rx1 && rz0 <= rz1) {
      const col = step % 2 === 0 ? p.roofObsidian : p.roofAlt;
      g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + 3, rz1), col);
      g.box(rx0, ry, Math.max(rz1 - 3, rz0), rx1, ry, rz1, col);
      g.box(rx0, ry, rz0, Math.min(rx0 + 3, rx1), ry, rz1, col);
      g.box(Math.max(rx1 - 3, rx0), ry, rz0, rx1, ry, rz1, col);
    }
  }
  // Upturned horned iron-and-crimson roof corner kicks (6-connected to roof corners)
  for (const [kx, kz] of [[HX0 - 2, HZ0 - 2], [HX1 + 2, HZ0 - 2], [HX0 - 2, HZ1 + 2], [HX1 + 2, HZ1 + 2]]) {
    g.box(kx - 1, PLATE_Y, kz - 1, kx + 1, PLATE_Y + 3, kz + 1, p.ridgeCrimson);
    g.box(kx, PLATE_Y + 4, kz, kx, PLATE_Y + 5, kz, p.brassGold);
  }
  // Glazed Lantern Cupola seated solidly onto the hipped roof top (x = 51..70, z = 34..50, y = 80..95)
  g.box(51, 80, 34, 70, 82, 50, p.ironDark);
  g.box(52, 83, 35, 69, 90, 49, p.ridgeCrimson);
  g.clearBox(54, 83, 37, 67, 89, 47);
  // Cupola stained-glass window openings on all 4 sides
  g.clearBox(57, 84, 47, 64, 88, 49);
  g.clearBox(57, 84, 35, 64, 88, 37);
  g.clearBox(52, 84, 40, 54, 88, 44);
  g.clearBox(67, 84, 40, 69, 88, 44);
  // 4x4x4 glowing warm cupola beacon seated on y = 82 floor (emissive_glow, 6-connected)
  g.box(59, 83, 40, 62, 86, 43, p.lanternGlow, 'emissive_glow');
  // Cupola pyramidal spire cap
  g.box(50, 90, 33, 71, 91, 51, p.roofObsidian);
  g.box(53, 92, 36, 68, 92, 48, p.roofAlt);
  g.box(56, 93, 39, 65, 93, 45, p.ridgeCrimson);
  g.box(59, 94, 41, 62, 95, 43, p.brassGold);

  // 6. West (-X) Charcoal Spice-Grilling Hearth & Tall Horned Chimney Stack (y = 0..96)
  g.box(12, 0, 34, 24, 93, 50, p.cinderBase);
  g.clearBox(18, FLOOR1_Y + 1, 37, 24, FLOOR1_Y + 14, 47);
  g.box(17, FLOOR1_Y + 1, 37, 17, FLOOR1_Y + 14, 47, p.cinderDark);
  g.box(22, FLOOR1_Y + 15, 36, 25, FLOOR1_Y + 16, 48, p.quoinPlum);
  // 3x3x3 glowing charcoal spice-hearth coal bed (emissive_glow, 6-connected)
  g.box(19, FLOOR1_Y + 1, 40, 21, FLOOR1_Y + 3, 42, p.emberGlow, 'emissive_glow');
  for (const cy of [46, 64, 82, 92]) {
    g.box(11, cy, 33, 25, cy + 1, 51, p.ironDark);
  }
  // Horned iron chimney crown
  g.box(12, 94, 34, 14, 96, 36, p.ridgeCrimson);
  g.box(22, 94, 48, 24, 96, 50, p.ridgeCrimson);

  // 7. East-Terrace Dry-Masonry Stone Cup-Rinse & Spice-Water Basin (waterLayout v2)
  g.box(BASIN_X0, 0, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, p.quoinPlum);
  g.clearBox(BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y, BASIN_Z1 - 2);
  g.box(BASIN_X0 + 2, BASIN_FLOOR_Y, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_FLOOR_Y, BASIN_Z1 - 2, p.cinderDark);
  // Brass tea-spigot pipe projecting from east front wall to feed basin pour flow
  g.box(95, 20, HZ1 + 1, 97, 21, BASIN_Z0 + 4, p.brassGold);
  g.box(95, 18, BASIN_Z0 + 3, 97, 20, BASIN_Z0 + 4, p.ironDark);

  // 8. Walkable Two-Story Interior Furnishings & Continuous 6-Connected Staircase
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1_Y + 1 + i * 2;
    const sx0 = 64 + i * 2;
    const sx1 = Math.min(95, sx0 + 3);
    g.box(sx0, FLOOR1_Y + 1, 20, sx1, sy + 1, 26, i % 2 === 0 ? p.floorWarm : p.floorDeep);
  }
  // Staircase handrail seated solidly on Floor 2 plank floor at z = 28
  g.box(64, FLOOR2_Y + 1, 28, 95, FLOOR2_Y + 9, 28, p.timberEbony);

  // Floor 1 Cinder-Tea Bar Counter & Brass Samovar
  g.box(68, FLOOR1_Y + 1, 44, 94, FLOOR1_Y + 9, 53, p.shutterWine);
  g.box(67, FLOOR1_Y + 10, 43, 95, FLOOR1_Y + 10, 54, p.floorWarm);
  g.box(78, FLOOR1_Y + 11, 47, 82, FLOOR1_Y + 16, 51, p.brassGold);
  // Hearth lounge bench & spice-vintage strongbox (16 slots)
  g.box(34, FLOOR1_Y + 1, 37, 39, FLOOR1_Y + 4, 47, p.floorDeep);
  g.box(84, FLOOR1_Y + 1, 29, 95, FLOOR1_Y + 8, 36, p.timberEbony);
  g.box(84, FLOOR1_Y + 4, 29, 95, FLOOR1_Y + 4, 36, p.ironDark);
  g.box(89, FLOOR1_Y + 6, 36, 91, FLOOR1_Y + 7, 36, p.brassGold);

  // Floor 2 Crimson Guest Divan (x = 26..44, z = 22..34)
  g.box(26, FLOOR2_Y + 1, 22, 44, FLOOR2_Y + 5, 34, p.timberEbony);
  g.box(27, FLOOR2_Y + 5, 23, 43, FLOOR2_Y + 7, 33, p.crimsonTrim);
  g.box(27, FLOOR2_Y + 7, 24, 32, FLOOR2_Y + 8, 32, p.creamSilk);

  // 9. Twin 2F Front Banner Brackets for Crimson-Gold Tavern Banners
  for (const bx of [26, 95]) {
    g.box(bx - 2, FLOOR2_Y + 22, HZ1, bx + 2, FLOOR2_Y + 23, HZ1 + 3, p.ironDark);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildTavernDoorGrid(p) {
  const sg = new VoxelCraftGrid(15, 22, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 14, 21, 2, p.timberEbony);
  sg.box(1, 1, 1, 13, 20, 1, p.shutterWine);
  for (const sy of [3, 11, 18]) {
    sg.box(0, sy, 0, 14, sy + 1, 2, p.ironDark);
    sg.box(2, sy, 2, 3, sy + 1, 2, p.brassGold);
    sg.box(11, sy, 2, 12, sy + 1, 2, p.brassGold);
  }
  sg.box(11, 9, 2, 13, 12, 2, p.brassGold);
  return sg;
}

function buildChaliceSignGrid(p) {
  // Hanging glowing ember-chalice tavern signboard (12 x 9 x 3)
  const sg = new VoxelCraftGrid(12, 9, 3, { voxelSizeMeters: VS });
  sg.box(2, 7, 1, 2, 8, 1, p.ironDark);
  sg.box(9, 7, 1, 9, 8, 1, p.ironDark);
  sg.box(1, 1, 0, 10, 6, 2, p.ironDark);
  sg.box(2, 2, 0, 9, 5, 2, p.crimsonTrim);
  // Glowing ember chalice emblem (2x2x2 emissive_rune, 6-connected)
  sg.box(5, 3, 1, 6, 4, 2, p.runeCrimson, 'emissive_rune');
  sg.box(4, 1, 1, 7, 2, 1, p.brassGold);
  return sg;
}

function buildPorchLanternGrid(p) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 4, 1, 4, p.brassGold);
  sg.box(2, 2, 2, 3, 4, 3, p.lanternGlow, 'emissive_glow');
  sg.box(1, 5, 1, 4, 5, 4, p.crimsonTrim);
  sg.box(2, 6, 2, 3, 8, 3, p.ironDark);
  return sg;
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.78,
    metalness: 0.28,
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
  const g = buildTavernGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 12 Warm Amber Stained-Glass Windows across all 4 facades & rooftop lantern cupola
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(30), toY(18.5), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(91), toY(18.5), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(30), toY(48.5), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(91), toY(48.5), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(34), toY(48.5), toZ(HZ0 - 0.1)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(87), toY(48.5), toZ(HZ0 - 0.1)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(HX0 - 0.1), toY(48.5), toZ(26)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(HX1 + 0.1), toY(18.5), toZ(41.5)]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffb852, opacity: 0.48 }),
    // Rooftop lantern cupola stained-glass panes
    Object.freeze({ position: Object.freeze([toX(60.5), toY(86), toZ(49.1)]), size: Object.freeze([0.75, 0.48]), rotation: Object.freeze([0, 0, 0]), tint: 0xff9f45, opacity: 0.52 }),
    Object.freeze({ position: Object.freeze([toX(60.5), toY(86), toZ(34.9)]), size: Object.freeze([0.75, 0.48]), rotation: Object.freeze([0, 0, 0]), tint: 0xff9f45, opacity: 0.52 }),
    Object.freeze({ position: Object.freeze([toX(51.9), toY(86), toZ(42)]), size: Object.freeze([0.48, 0.48]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xff9f45, opacity: 0.52 }),
    Object.freeze({ position: Object.freeze([toX(69.1), toY(86), toZ(42)]), size: Object.freeze([0.48, 0.48]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xff9f45, opacity: 0.52 }),
  ]);

  // 6 Crimson-and-Gold Tavern Porch Valances & 2F Banners (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(43.5), +(toY(FLOOR2_Y - 1) - 0.35).toFixed(4), toZ(81.1)]), size: Object.freeze([1.3, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.11, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(60), +(toY(FLOOR2_Y - 1) - 0.35).toFixed(4), toZ(81.1)]), size: Object.freeze([1.4, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xf0cf8d, pin: 'top', amplitude: 0.11, phase: 0.7 }),
    Object.freeze({ position: Object.freeze([toX(76.5), +(toY(FLOOR2_Y - 1) - 0.35).toFixed(4), toZ(81.1)]), size: Object.freeze([1.3, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.11, phase: 1.3 }),
    Object.freeze({ position: Object.freeze([toX(34), +(toY(FLOOR2_Y - 1) - 0.85).toFixed(4), toZ(74)]), size: Object.freeze([1.1, 1.7]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0x992b36, pin: 'top', amplitude: 0.1, phase: 1.9 }),
    Object.freeze({ position: Object.freeze([toX(26), +(toY(FLOOR2_Y + 22) - 0.6).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.1, phase: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(95), +(toY(FLOOR2_Y + 22) - 0.6).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.1, phase: 1.6 }),
  ]);

  // Strict v2 waterLayout: east-terrace dry-masonry stone cup-rinse basin + brass spigot pour flow
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'tiefling_cup_rinse_basin',
        outlineXZ: Object.freeze([
          Object.freeze([toX(BASIN_X0 + 2), toZ(BASIN_Z0 + 2)]),
          Object.freeze([toX(BASIN_X1 - 2), toZ(BASIN_Z0 + 2)]),
          Object.freeze([toX(BASIN_X1 - 2), toZ(BASIN_Z1 - 2)]),
          Object.freeze([toX(BASIN_X0 + 2), toZ(BASIN_Z1 - 2)]),
        ]),
        bottomY: toY(BASIN_FLOOR_Y),
        levelY: toY(BASIN_LEVEL_Y),
        rimY: toY(BASIN_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'brass_spigot_pour',
        kind: 'pour',
        source: Object.freeze([toX(96), toY(18), toZ(BASIN_Z0 + 3.5)]),
        receiver: 'tiefling_cup_rinse_basin',
        landingXZ: Object.freeze([toX(96), toZ(BASIN_Z0 + 4.5)]),
        widthM: 0.12,
      }),
    ]),
  });

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(60.5), toY(FLOOR1_Y + 1), toZ(HZ1 - 1)]);
  const signPivot = Object.freeze([toX(33), toY(FLOOR2_Y - 11), toZ(83)]);
  const lanternPivot = Object.freeze([toX(MID_X), toY(FLOOR2_Y - 10), toZ(78.5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.28,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, buildTavernDoorGrid(p), doorPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, buildChaliceSignGrid(p), signPivot, lodLevel);
  const lanternNode = buildKineticSubNode(LANTERN_NODE, buildPorchLanternGrid(p), lanternPivot, lodLevel);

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
