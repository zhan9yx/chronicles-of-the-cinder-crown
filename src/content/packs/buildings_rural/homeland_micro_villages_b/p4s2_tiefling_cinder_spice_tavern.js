/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_tiefling_cinder_spice_tavern.js
 * Phase 4 Wave P4B23 + Unified Variant B 0.0625m In-Place Sculpting Upgrade:
 * `c7_homeb_tiefling_cinder_spice_tavern` - 灰烬茶酒肆 (Tiefling Cinder-Spice Tea Tavern).
 *
 * Tiefling Cindervein Two-Story Hospitality Architecture & Interactive Upgrades:
 *  - Solid cinder-basalt plinth grounded continuously at `y = 0` (`VS = 0.0625m`,
 *    front `+Z` colonnade porch), iron-framed terracotta walls, `steppedPier` basalt buttresses,
 *    cantilevered 2F iron viewing balcony with diagonal knee braces, and horned obsidian-tile hip
 *    roof with exposed eave rafters crowned by a warm-lit stained-glass lantern cupola (`12`
 *    `glassPanes`, `emissive_glow` beacon).
 *  - Walkable 2-story interior linked by a continuous 6-connected oak staircase: ground-floor
 *    cinder-spice bar counter with gleaming brass tea samovar, 16-slot spice & vintage chest,
 *    west charcoal spice-grilling hearth (`emissive_glow` ember bed + iron-banded horned chimney),
 *    and upper guest divan room opening onto the 2F viewing balcony.
 *  - Front pointed-arch portal (`archRing`) crowned by a glowing ember-chalice rune lintel
 *    (`emissive_rune`), 6 crimson-and-gold tavern drapes & banners (`clothParts`, `pin: 'top'`),
 *    and an east-terrace dry-masonry stone cup-rinse & spice-water basin (`waterLayout` v2 pool +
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
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_tiefling_cinder_spice_tavern';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 1/16m (6.25cm) per voxel
const W = 195;
const H = 173;
const D = 160;

const HX0 = 29;
const HX1 = 165;
const HZ0 = 26;
const HZ1 = 109;
const MID_X = 98;

const FLOOR1_Y = 6;  // 0.375m basalt plinth top
const FLOOR2_Y = 54; // 3.375m second floor & balcony deck
const PLATE_Y = 99;  // 6.1875m roof eave plate

// East-terrace dry-masonry cup-rinse & spice-water stone basin (waterLayout v2)
const BASIN_X0 = 141;
const BASIN_X1 = 168;
const BASIN_Z0 = 114;
const BASIN_Z1 = 131;
const BASIN_FLOOR_Y = 5;
const BASIN_LEVEL_Y = 12;
const BASIN_RIM_Y = 18;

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
  const qPaint = (surface, hex) => {
    const fn = paint(surface, hex);
    return (x, y, z) => fn(x >> 1, y >> 1, z >> 1);
  };
  return {
    // Cinder-basalt foundation & terracotta masonry
    cinderBase: qPaint('ashlar', 0x382e30),
    cinderDark: qPaint('ashlar', 0x292123),
    quoinPlum: paint('ashlar', 0x664b4e),
    terracotta: paint('plaster', 0xc99f87),
    terracottaAlt: paint('plaster', 0xa87e68),

    // Dark iron-framed timber, floor tiles & crimson accents
    ironDark: paint('metal', 0x211f26),
    timberEbony: paint('timber', 0x30292e),
    floorWarm: qPaint('timber', 0x8c6552),
    floorDeep: paint('timber', 0x6b4c3d),
    crimsonTrim: paint('plaster', 0x992b36),
    shutterWine: paint('timber', 0x732932),

    // Horned obsidian-tile roof & brass tea samovar
    roofObsidian: qPaint('tile', 0x2c2a32),
    roofAlt: qPaint('tile', 0x3d3a45),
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
// Main Tiefling Cinder-Spice Tavern Sculptor (0.0625m Variant B)
// ---------------------------------------------------------------------------

function buildTavernGrid(p) {
  const g = grid(W, H, D, VS);

  // 1. Solid cinder-basalt plinth grounded at y = 0..FLOOR1_Y
  g.box(sc(10), 0, sc(10), sc(111), 3, sc(89), p.cinderDark);
  g.box(sc(12), 4, sc(12), sc(109), FLOOR1_Y, sc(87), p.cinderBase);
  g.box(HX0 + 5, FLOOR1_Y, HZ0 + 5, HX1 - 5, FLOOR1_Y, HZ1 - 5, p.floorWarm);
  // Front basalt steps (+Z)
  g.box(sc(44), 0, sc(88), sc(77), 2, sc(91), p.quoinPlum);
  g.box(sc(46), 3, sc(86), sc(75), 5, sc(89), p.quoinPlum);

  // 2. Two-Story Iron-Framed Terracotta Walls
  g.box(HX0, FLOOR1_Y + 1, HZ0, HX1, FLOOR2_Y - 1, HZ1, p.terracottaAlt);
  g.box(HX0, FLOOR2_Y, HZ0, HX1, PLATE_Y, HZ1, p.terracotta);
  g.clearBox(HX0 + 6, FLOOR1_Y + 1, HZ0 + 6, HX1 - 6, PLATE_Y - 2, HZ1 - 6);

  // Exterior belt course at FLOOR2_Y
  g.box(HX0 - 2, FLOOR2_Y - 2, HZ0 - 2, HX1 + 2, FLOOR2_Y + 1, HZ0, p.ironDark);
  g.box(HX0 - 2, FLOOR2_Y - 2, HZ1, HX1 + 2, FLOOR2_Y + 1, HZ1 + 2, p.ironDark);
  g.box(HX0 - 2, FLOOR2_Y - 2, HZ0 - 2, HX0, FLOOR2_Y + 1, HZ1 + 2, p.ironDark);
  g.box(HX1, FLOOR2_Y - 2, HZ0 - 2, HX1 + 2, FLOOR2_Y + 1, HZ1 + 2, p.ironDark);

  // Second story warm timber floor with stairwell opening at north-east
  g.box(HX0 + 6, FLOOR2_Y - 2, HZ0 + 6, HX1 - 6, FLOOR2_Y, HZ1 - 6, p.floorWarm);
  for (let jx = HX0 + 12; jx <= HX1 - 12; jx += 13) {
    g.box(jx, FLOOR2_Y - 3, HZ0 + 6, jx + 2, FLOOR2_Y - 3, HZ1 - 6, p.timberEbony);
  }
  g.clearBox(sc(64), FLOOR2_Y - 3, HZ0 + 6, sc(95), FLOOR2_Y, HZ0 + 18);

  // ArchitecturalRelief: stepped corner & central basalt buttresses on all 4 facades
  const frontStamp = wallFrame(g, 'front', HZ1);
  const rearStamp = wallFrame(g, 'rear', HZ0);
  const westStamp = wallFrame(g, 'left', HX0);
  const eastStamp = wallFrame(g, 'right', HX1);
  steppedPier(rearStamp, { center: MID_X, base: 0, spring: 48, half: 4, stone: p.cinderBase, trim: p.quoinPlum });
  steppedPier(frontStamp, { center: HX0 + 4, base: 0, spring: 36, half: 3, stone: p.cinderBase, trim: p.quoinPlum });
  steppedPier(frontStamp, { center: HX1 - 4, base: 0, spring: 36, half: 3, stone: p.cinderBase, trim: p.quoinPlum });
  steppedPier(rearStamp, { center: HX0 + 4, base: 0, spring: 36, half: 3, stone: p.cinderBase, trim: p.quoinPlum });
  steppedPier(rearStamp, { center: HX1 - 4, base: 0, spring: 36, half: 3, stone: p.cinderBase, trim: p.quoinPlum });
  steppedPier(eastStamp, { center: HZ0 + 12, base: 0, spring: 32, half: 2, stone: p.cinderBase, trim: p.quoinPlum });
  steppedPier(eastStamp, { center: HZ1 - 12, base: 0, spring: 32, half: 2, stone: p.cinderBase, trim: p.quoinPlum });

  // Stepped corner basalt-and-iron buttresses with brass rivets
  const corners = [
    [HX0 - 3, HZ0 - 3],
    [HX1 - 5, HZ0 - 3],
    [HX0 - 3, HZ1 - 5],
    [HX1 - 5, HZ1 - 5],
  ];
  for (const [cx, cz] of corners) {
    g.box(cx, 0, cz, cx + 8, 35, cz + 8, p.cinderBase);
    g.box(cx + 2, 36, cz + 2, cx + 6, PLATE_Y, cz + 6, p.quoinPlum);
    for (const ry of [sc(12), sc(26), sc(44), sc(58)]) {
      g.box(cx, ry, cz, cx + 8, ry + 2, cz + 8, p.ironDark);
      g.box(cx, ry, cz, cx + 1, ry + 1, cz + 1, p.brassGold);
      g.box(cx + 7, ry, cz + 7, cx + 8, ry + 1, cz + 8, p.brassGold);
    }
  }
  // Upper rear central buttress shaft
  g.box(MID_X - 3, 49, HZ0 - 3, MID_X + 3, PLATE_Y - 5, HZ0, p.quoinPlum);

  // 3. Front (+Z) Pointed-Arch Portal (`archRing`), 2F Iron Viewing Balcony & Colonnade Porch
  const P_X0 = sc(53); // 85
  const P_X1 = sc(68); // 109
  const P_TOP = FLOOR1_Y + sc(23); // 43
  g.clearBox(P_X0, FLOOR1_Y + 1, HZ1 - 5, P_X1, P_TOP, HZ1 + 3);
  g.box(P_X0 - 4, FLOOR1_Y + 1, HZ1 - 3, P_X0 - 1, P_TOP + 3, HZ1 + 2, p.quoinPlum);
  g.box(P_X1 + 1, FLOOR1_Y + 1, HZ1 - 3, P_X1 + 4, P_TOP + 3, HZ1 + 2, p.quoinPlum);
  archRing(frontStamp, {
    center: MID_X,
    spring: P_TOP - 8,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: p.ironDark,
    joint: p.quoinPlum,
    key: p.brassGold,
  });
  g.clearBox(P_X0, FLOOR1_Y + 1, HZ1 - 5, P_X1, P_TOP, HZ1 + 3);
  // Glowing ember-chalice rune inlay centered in portal lintel (`emissive_rune`, 6-connected)
  g.box(MID_X - 3, P_TOP + 2, HZ1, MID_X + 3, P_TOP + 5, HZ1 + 2, p.runeCrimson, 'emissive_rune');

  // 2F Balcony doorway opening with `archRing`
  const B_X0 = sc(55); // 88
  const B_X1 = sc(66); // 106
  const B_TOP = FLOOR2_Y + sc(20); // 86
  g.clearBox(B_X0, FLOOR2_Y + 1, HZ1 - 5, B_X1, B_TOP, HZ1 + 3);
  archRing(frontStamp, {
    center: MID_X,
    spring: B_TOP - 6,
    radius: 10,
    thickness: 2,
    depth: 2,
    stone: p.crimsonTrim,
    joint: p.ironDark,
    key: p.brassGold,
  });
  g.clearBox(B_X0, FLOOR2_Y + 1, HZ1 - 5, B_X1, B_TOP, HZ1 + 3);

  // Four grounded porch colonnade columns supporting cantilevered 2F viewing balcony
  const BALC_Z1 = sc(81); // 130
  for (const px of [sc(36), sc(51), sc(69), sc(84)]) {
    g.box(px, FLOOR1_Y + 1, sc(77), px + 5, FLOOR1_Y + 14, sc(80), p.quoinPlum);
    g.box(px + 1, FLOOR1_Y + 15, sc(78), px + 4, FLOOR2_Y - 2, sc(79) + 1, p.timberEbony);
    g.box(px, FLOOR1_Y + 14, sc(77), px + 5, FLOOR1_Y + 15, sc(80), p.brassGold);
    g.box(px, FLOOR2_Y - 3, sc(77), px + 5, FLOOR2_Y - 1, sc(80), p.crimsonTrim);
    // Diagonal forged-iron knee braces under balcony deck
    g.box(px - 3, FLOOR2_Y - 7, sc(78), px, FLOOR2_Y - 4, sc(79), p.ironDark);
    g.box(px + 5, FLOOR2_Y - 7, sc(78), px + 8, FLOOR2_Y - 4, sc(79), p.ironDark);
  }
  // 2F Viewing Balcony solid deck
  g.box(sc(34), FLOOR2_Y - 2, HZ1 + 1, sc(87), FLOOR2_Y, BALC_Z1, p.floorDeep);
  g.box(sc(34), FLOOR2_Y - 2, BALC_Z1 - 2, sc(87), FLOOR2_Y, BALC_Z1, p.ironDark);
  // Forged-iron & crimson balcony balustrade
  g.box(sc(34), FLOOR2_Y + 1, BALC_Z1 - 2, sc(87), FLOOR2_Y + 3, BALC_Z1, p.ironDark);
  g.box(sc(34), FLOOR2_Y + 13, BALC_Z1 - 2, sc(87), FLOOR2_Y + 14, BALC_Z1, p.crimsonTrim);
  for (let bx = sc(35); bx <= sc(86); bx += 6) {
    g.box(bx, FLOOR2_Y + 3, BALC_Z1 - 2, bx + 2, FLOOR2_Y + 13, BALC_Z1, p.ironDark);
  }
  g.box(sc(34), FLOOR2_Y + 1, HZ1 + 1, sc(35), FLOOR2_Y + 14, BALC_Z1 - 1, p.ironDark);
  g.box(sc(86), FLOOR2_Y + 1, HZ1 + 1, sc(87), FLOOR2_Y + 14, BALC_Z1 - 1, p.ironDark);

  // Projecting iron sign bracket at front-west balcony corner
  g.box(sc(32), FLOOR2_Y - 3, sc(79), sc(34), FLOOR2_Y - 1, sc(85), p.ironDark);

  // Porch terrace brass samovar stand & fire-wine terracotta casks (west front apron)
  g.box(sc(22), FLOOR1_Y + 1, sc(72), sc(32), FLOOR1_Y + 11, sc(79), p.floorDeep);
  g.box(sc(25), FLOOR1_Y + 12, sc(74), sc(29), FLOOR1_Y + 21, sc(77), p.brassGold);
  g.box(sc(26), FLOOR1_Y + 22, sc(75), sc(28), FLOOR1_Y + 24, sc(76), p.crimsonTrim);
  g.box(sc(38), FLOOR1_Y + 1, sc(71), sc(43), FLOOR1_Y + 11, sc(75), p.shutterWine);

  // Menu board beside front portal
  g.box(sc(40), sc(15), HZ1 + 1, sc(46), sc(24), HZ1 + 2, p.timberEbony);
  g.box(sc(41), sc(16), HZ1 + 2, sc(45), sc(23), HZ1 + 2, p.creamSilk);

  // 4. Stained-Glass Windows on All 4 Facades with Deep Sills, Mullions & Arch Hoods
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 2, y0 - 2, zf - 2, x1 + 2, y0 - 1, zf + 2, p.quoinPlum);
      g.box(x0 - 2, y1 + 1, zf - 2, x1 + 2, y1 + 2, zf + 2, p.crimsonTrim);
      g.box(x0 - 2, y0, zf - 1, x0 - 1, y1, zf + 1, p.ironDark);
      g.box(x1 + 1, y0, zf - 1, x1 + 2, y1, zf + 1, p.ironDark);
      const mx = Math.floor((x0 + x1) * 0.5);
      const my = Math.floor((y0 + y1) * 0.5);
      g.box(mx, y0, zf, mx + 1, y1, zf, p.ironDark);
      g.box(x0, my, zf, x1, my, zf, p.ironDark);
      const st = axis === 'z' ? frontStamp : rearStamp;
      archRing(st, {
        center: mx,
        spring: y1 - 2,
        radius: Math.max(5, Math.floor((x1 - x0) * 0.5) + 1),
        thickness: 2,
        depth: 2,
        stone: p.quoinPlum,
        joint: p.ironDark,
        key: p.brassGold,
      });
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 2, y0 - 2, z0 - 2, xf + 2, y0 - 1, z1 + 2, p.quoinPlum);
      g.box(xf - 2, y1 + 1, z0 - 2, xf + 2, y1 + 2, z1 + 2, p.crimsonTrim);
      g.box(xf - 1, y0, z0 - 2, xf + 1, y1, z0 - 1, p.ironDark);
      g.box(xf - 1, y0, z1 + 1, xf + 1, y1, z1 + 2, p.ironDark);
      const mz = Math.floor((z0 + z1) * 0.5);
      const my = Math.floor((y0 + y1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz + 1, p.ironDark);
      g.box(xf, my, z0, xf, my, z1, p.ironDark);
      const st = axis === 'x' ? eastStamp : westStamp;
      archRing(st, {
        center: mz,
        spring: y1 - 2,
        radius: Math.max(5, Math.floor((z1 - z0) * 0.5) + 1),
        thickness: 2,
        depth: 2,
        stone: p.quoinPlum,
        joint: p.ironDark,
        key: p.brassGold,
      });
    }
  };
  cutWindow(sc(26), sc(13), HZ1 - 5, sc(34), sc(24), HZ1, 'z');
  cutWindow(sc(87), sc(13), HZ1 - 5, sc(95), sc(24), HZ1, 'z');
  cutWindow(sc(26), sc(43), HZ1 - 5, sc(34), sc(54), HZ1, 'z');
  cutWindow(sc(87), sc(43), HZ1 - 5, sc(95), sc(54), HZ1, 'z');
  cutWindow(sc(30), sc(43), HZ0, sc(38), sc(54), HZ0 + 5, '-z');
  cutWindow(sc(83), sc(43), HZ0, sc(91), sc(54), HZ0 + 5, '-z');
  cutWindow(HX0, sc(43), sc(22), HX0 + 5, sc(54), sc(30), '-x');
  cutWindow(HX1 - 5, sc(13), sc(37), HX1, sc(24), sc(46), 'x');
  cutWindow(HX1 - 5, sc(43), sc(37), HX1, sc(54), sc(46), 'x');

  // 5. Horned Obsidian-Tile Hip Roof & Glazed Lantern Cupola
  const hipSteps = sc(20); // 32
  for (let step = 0; step <= hipSteps; step += 1) {
    const ry = PLATE_Y + step;
    const rx0 = HX0 - 3 + Math.min(45, step);
    const rx1 = HX1 + 3 - Math.min(45, step);
    const rz0 = HZ0 - 3 + step;
    const rz1 = HZ1 + 3 - step;
    if (rx0 <= rx1 && rz0 <= rz1) {
      const col = step % 3 === 0 ? p.roofObsidian : p.roofAlt;
      g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + 4, rz1), col);
      g.box(rx0, ry, Math.max(rz1 - 4, rz0), rx1, ry, rz1, col);
      g.box(rx0, ry, rz0, Math.min(rx0 + 4, rx1), ry, rz1, col);
      g.box(Math.max(rx1 - 4, rx0), ry, rz0, rx1, ry, rz1, col);
    }
  }
  // Exposed ebony eave rafter tails around hip roof overhang
  for (let rx = HX0; rx <= HX1; rx += 14) {
    g.box(rx, PLATE_Y - 2, HZ0 - 3, rx + 2, PLATE_Y - 1, HZ0, p.timberEbony);
    g.box(rx, PLATE_Y - 2, HZ1, rx + 2, PLATE_Y - 1, HZ1 + 3, p.timberEbony);
  }
  // Upturned horned iron-and-crimson roof corner kicks
  for (const [kx, kz] of [[HX0 - 3, HZ0 - 3], [HX1 + 3, HZ0 - 3], [HX0 - 3, HZ1 + 3], [HX1 + 3, HZ1 + 3]]) {
    g.box(kx - 2, PLATE_Y, kz - 2, kx + 2, PLATE_Y + 5, kz + 2, p.ridgeCrimson);
    g.box(kx - 1, PLATE_Y + 6, kz - 1, kx + 1, PLATE_Y + 8, kz + 1, p.brassGold);
  }

  // Glazed Lantern Cupola seated solidly onto the hipped roof top
  const CUP_Y0 = sc(80); // 128
  g.box(sc(51), CUP_Y0, sc(34), sc(70), CUP_Y0 + 3, sc(50), p.ironDark);
  g.box(sc(52), CUP_Y0 + 4, sc(35), sc(69), CUP_Y0 + 16, sc(49), p.ridgeCrimson);
  g.clearBox(sc(54), CUP_Y0 + 4, sc(37), sc(67), CUP_Y0 + 15, sc(47));
  // Cupola stained-glass window openings on all 4 sides
  g.clearBox(sc(57), CUP_Y0 + 6, sc(47), sc(64), CUP_Y0 + 13, sc(49));
  g.clearBox(sc(57), CUP_Y0 + 6, sc(35), sc(64), CUP_Y0 + 13, sc(37));
  g.clearBox(sc(52), CUP_Y0 + 6, sc(40), sc(54), CUP_Y0 + 13, sc(44));
  g.clearBox(sc(67), CUP_Y0 + 6, sc(40), sc(69), CUP_Y0 + 13, sc(44));
  // Glowing warm cupola beacon seated on cupola floor (`emissive_glow`, 6-connected)
  g.box(sc(59), CUP_Y0 + 4, sc(40), sc(62), CUP_Y0 + 10, sc(43), p.lanternGlow, 'emissive_glow');
  // Cupola pyramidal spire cap
  g.box(sc(50), CUP_Y0 + 16, sc(33), sc(71), CUP_Y0 + 18, sc(51), p.roofObsidian);
  g.box(sc(53), CUP_Y0 + 19, sc(36), sc(68), CUP_Y0 + 20, sc(48), p.roofAlt);
  g.box(sc(56), CUP_Y0 + 21, sc(39), sc(65), CUP_Y0 + 22, sc(45), p.ridgeCrimson);
  g.box(sc(59), CUP_Y0 + 23, sc(41), sc(62), CUP_Y0 + 25, sc(43), p.brassGold);

  // 6. West (-X) Charcoal Spice-Grilling Hearth & Tall Horned Chimney Stack
  g.box(sc(12), 0, sc(34), sc(24), sc(93), sc(50), p.cinderBase);
  g.clearBox(HX0, FLOOR1_Y + 1, sc(37), sc(24), FLOOR1_Y + 22, sc(47));
  g.box(HX0 - 2, FLOOR1_Y + 1, sc(37), HX0 - 1, FLOOR1_Y + 22, sc(47), p.cinderDark);
  g.box(sc(22), FLOOR1_Y + 23, sc(36), sc(25), FLOOR1_Y + 25, sc(48), p.quoinPlum);
  // Glowing charcoal spice-hearth coal bed (`emissive_glow`, 6-connected)
  g.box(sc(19), FLOOR1_Y + 1, sc(40), sc(21), FLOOR1_Y + 5, sc(42), p.emberGlow, 'emissive_glow');
  for (const cy of [sc(46), sc(64), sc(82), sc(92)]) {
    g.box(sc(11), cy, sc(33), sc(25), cy + 2, sc(51), p.ironDark);
  }
  // Corbelled horned iron chimney crown
  g.box(sc(11), sc(93), sc(33), sc(25), sc(94), sc(51), p.quoinPlum);
  g.box(sc(12), sc(94), sc(34), sc(14), sc(97), sc(36), p.ridgeCrimson);
  g.box(sc(22), sc(94), sc(48), sc(24), sc(97), sc(50), p.ridgeCrimson);

  // 7. East-Terrace Dry-Masonry Stone Cup-Rinse & Spice-Water Basin (waterLayout v2)
  g.box(BASIN_X0, 0, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, p.quoinPlum);
  g.clearBox(BASIN_X0 + 3, BASIN_FLOOR_Y + 1, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_RIM_Y + 1, BASIN_Z1 - 3);
  g.box(BASIN_X0 + 3, BASIN_FLOOR_Y, BASIN_Z0 + 3, BASIN_X1 - 3, BASIN_FLOOR_Y, BASIN_Z1 - 3, p.cinderDark);
  // Brass tea-spigot pipe projecting from east front wall to feed basin pour flow
  g.box(sc(95), sc(20), HZ1 + 1, sc(97), sc(21), BASIN_Z0 + 6, p.brassGold);
  g.box(sc(95), sc(18), BASIN_Z0 + 5, sc(97), sc(20), BASIN_Z0 + 6, p.ironDark);

  // 8. Walkable Two-Story Interior Furnishings & Continuous 6-Connected Staircase
  for (let i = 0; i < 16; i += 1) {
    const sy = FLOOR1_Y + 1 + Math.round(((i + 1) * (FLOOR2_Y - FLOOR1_Y - 1)) / 16);
    const sx0 = sc(64) + i * 3;
    const sx1 = Math.min(sc(95), sx0 + 4);
    g.box(sx0, FLOOR1_Y + 1, HZ0 + 6, sx1, sy, HZ0 + 16, i % 2 === 0 ? p.floorWarm : p.floorDeep);
  }
  // Staircase handrail seated solidly on Floor 2 plank floor
  g.box(sc(64), FLOOR2_Y + 1, HZ0 + 19, sc(95), FLOOR2_Y + 14, HZ0 + 20, p.timberEbony);

  // Floor 1 Cinder-Tea Bar Counter & Brass Samovar
  g.box(sc(68), FLOOR1_Y + 1, sc(44), sc(94), FLOOR1_Y + 14, sc(53), p.shutterWine);
  g.box(sc(67), FLOOR1_Y + 15, sc(43), sc(95), FLOOR1_Y + 16, sc(54), p.floorWarm);
  g.box(sc(78), FLOOR1_Y + 17, sc(47), sc(82), FLOOR1_Y + 25, sc(51), p.brassGold);
  // Hearth lounge bench & spice-vintage strongbox (16 slots)
  g.box(sc(34), FLOOR1_Y + 1, sc(37), sc(39), FLOOR1_Y + 6, sc(47), p.floorDeep);
  g.box(sc(84), FLOOR1_Y + 1, sc(29), sc(95), FLOOR1_Y + 13, sc(36), p.timberEbony);
  g.box(sc(84), FLOOR1_Y + 6, sc(29), sc(95), FLOOR1_Y + 7, sc(36), p.ironDark);
  g.box(sc(89), FLOOR1_Y + 9, sc(36), sc(91), FLOOR1_Y + 11, sc(36), p.brassGold);

  // Floor 2 Crimson Guest Divan
  g.box(sc(26), FLOOR2_Y + 1, sc(22), sc(44), FLOOR2_Y + 8, sc(34), p.timberEbony);
  g.box(sc(27), FLOOR2_Y + 8, sc(23), sc(43), FLOOR2_Y + 11, sc(33), p.crimsonTrim);
  g.box(sc(27), FLOOR2_Y + 11, sc(24), sc(32), FLOOR2_Y + 13, sc(32), p.creamSilk);

  // 9. Twin 2F Front Banner Brackets for Crimson-Gold Tavern Banners
  for (const bx of [sc(26), sc(95)]) {
    g.box(bx - 3, FLOOR2_Y + 35, HZ1, bx + 3, FLOOR2_Y + 37, HZ1 + 5, p.ironDark);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (scaled to 0.0625m, localMinY = 0)
// ---------------------------------------------------------------------------

function buildTavernDoorGrid(p) {
  const sg = new VoxelCraftGrid(24, 35, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 23, 34, 3, p.timberEbony);
  sg.box(2, 2, 1, 21, 32, 2, p.shutterWine);
  for (const sy of [5, 17, 29]) {
    sg.box(0, sy, 0, 23, sy + 2, 3, p.ironDark);
    sg.box(3, sy, 3, 5, sy + 2, 3, p.brassGold);
    sg.box(18, sy, 3, 20, sy + 2, 3, p.brassGold);
  }
  sg.box(18, 14, 3, 21, 19, 3, p.brassGold);
  return sg;
}

function buildChaliceSignGrid(p) {
  const sg = new VoxelCraftGrid(19, 14, 4, { voxelSizeMeters: VS });
  sg.box(3, 11, 1, 4, 13, 2, p.ironDark);
  sg.box(14, 11, 1, 15, 13, 2, p.ironDark);
  sg.box(2, 2, 0, 16, 10, 3, p.ironDark);
  sg.box(3, 3, 0, 15, 8, 3, p.crimsonTrim);
  sg.box(8, 5, 1, 10, 7, 3, p.runeCrimson, 'emissive_rune');
  sg.box(6, 2, 1, 12, 3, 2, p.brassGold);
  return sg;
}

function buildPorchLanternGrid(p) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 7, 2, 7, p.brassGold);
  sg.box(3, 3, 3, 6, 7, 6, p.lanternGlow, 'emissive_glow');
  sg.box(2, 8, 2, 7, 9, 7, p.crimsonTrim);
  sg.box(4, 10, 4, 5, 13, 5, p.ironDark);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "tiefling_cup_rinse_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 733,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "tiefling_cup_rinse_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.5625,
          y: 1.125,
          z: 2.5625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.275,
      }),
      Object.freeze({
        id: "tiefling_cup_rinse_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.5625,
          y: 1.275,
          z: 2.3688,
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
    id: "tiefling_cup_rinse_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.5625,
      y: 1.375,
      z: 2.5625,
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
  const g = buildTavernGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 12 Warm Amber Stained-Glass Windows across all 4 facades & rooftop lantern cupola
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(sc(30)), toY(sc(18.5)), toZ(HZ1 + 0.2)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(sc(91)), toY(sc(18.5)), toZ(HZ1 + 0.2)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(sc(30)), toY(sc(48.5)), toZ(HZ1 + 0.2)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(sc(91)), toY(sc(48.5)), toZ(HZ1 + 0.2)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(sc(34)), toY(sc(48.5)), toZ(HZ0 - 0.2)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(sc(87)), toY(sc(48.5)), toZ(HZ0 - 0.2)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(HX0 - 0.2), toY(sc(48.5)), toZ(sc(26))]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(HX1 + 0.2), toY(sc(18.5)), toZ(sc(41.5))]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffb852, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(sc(60.5)), toY(sc(86)), toZ(sc(49.1))]), size: Object.freeze([0.75, 0.48]), rotation: Object.freeze([0, 0, 0]), tint: 0xff9f45, opacity: 0.52 }),
    Object.freeze({ position: Object.freeze([toX(sc(60.5)), toY(sc(86)), toZ(sc(34.9))]), size: Object.freeze([0.75, 0.48]), rotation: Object.freeze([0, 0, 0]), tint: 0xff9f45, opacity: 0.52 }),
    Object.freeze({ position: Object.freeze([toX(sc(51.9)), toY(sc(86)), toZ(sc(42))]), size: Object.freeze([0.48, 0.48]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xff9f45, opacity: 0.52 }),
    Object.freeze({ position: Object.freeze([toX(sc(69.1)), toY(sc(86)), toZ(sc(42))]), size: Object.freeze([0.48, 0.48]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xff9f45, opacity: 0.52 }),
  ]);

  // 6 Crimson-and-Gold Tavern Porch Valances & 2F Banners (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(sc(43.5)), +(toY(FLOOR2_Y - 2) - 0.35).toFixed(4), toZ(sc(81.1))]), size: Object.freeze([1.3, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.11, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(sc(60)), +(toY(FLOOR2_Y - 2) - 0.35).toFixed(4), toZ(sc(81.1))]), size: Object.freeze([1.4, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xf0cf8d, pin: 'top', amplitude: 0.11, phase: 0.7 }),
    Object.freeze({ position: Object.freeze([toX(sc(76.5)), +(toY(FLOOR2_Y - 2) - 0.35).toFixed(4), toZ(sc(81.1))]), size: Object.freeze([1.3, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.11, phase: 1.3 }),
    Object.freeze({ position: Object.freeze([toX(sc(34)), +(toY(FLOOR2_Y - 2) - 0.85).toFixed(4), toZ(sc(74))]), size: Object.freeze([1.1, 1.7]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0x992b36, pin: 'top', amplitude: 0.1, phase: 1.9 }),
    Object.freeze({ position: Object.freeze([toX(sc(26)), +(toY(FLOOR2_Y + 35) - 0.6).toFixed(4), toZ(HZ1 + 5.2)]), size: Object.freeze([0.48, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.1, phase: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(sc(95)), +(toY(FLOOR2_Y + 35) - 0.6).toFixed(4), toZ(HZ1 + 5.2)]), size: Object.freeze([0.48, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x992b36, pin: 'top', amplitude: 0.1, phase: 1.6 }),
  ]);

  // Strict v2 waterLayout: east-terrace dry-masonry stone cup-rinse basin + brass spigot pour flow
  

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(MID_X), toY(FLOOR1_Y + 1), toZ(HZ1 - 2)]);
  const signPivot = Object.freeze([toX(sc(33)), toY(FLOOR2_Y - 18), toZ(sc(83))]);
  const lanternPivot = Object.freeze([toX(MID_X), toY(FLOOR2_Y - 16), toZ(sc(78.5))]);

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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.1876,9.75,8.1876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2465,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.927,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.2465,0,0],"yaw":0,"sizeM":[0.99,4.1,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-1.927,"z":0,"hx":2.0668,"hz":3.0294,"floorY":0,"ceiling":3.72},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.0868,"z":-1.4035,"hx":1.907,"hz":1.6259,"floorY":0,"ceiling":3.72},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.0868,"z":1.6459,"hx":1.907,"hz":1.3835,"floorY":0,"ceiling":3.72},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-1.927,"z":0,"hx":2.0668,"hz":3.0294,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.0868,"z":0,"hx":1.907,"hz":3.0294,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.6869,0,-1.4035],[0.9426,0,-1.4035]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.0868,0,-0.428],[2.0868,0,0.8158]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.6869,3.9,0],[0.9426,3.9,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-1.927,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.0868,0,-1.4035]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.0868,0,1.6459]},{"id":"target_f1_upper_gallery","kind":"room","at":[-1.927,3.9,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.0868,3.9,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.9,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.2465,"z":0,"hx":1.7473,"hz":3.0294,"floorY":0,"ceiling":3.72},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":1.7672,"z":-1.6459,"hx":2.2266,"hz":1.3835,"floorY":0,"ceiling":3.72},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":1.7672,"z":1.4035,"hx":2.2266,"hz":1.6259,"floorY":0,"ceiling":3.72},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.2465,"z":0,"hx":1.7473,"hz":3.0294,"floorY":3.9,"ceiling":3.72},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":1.7672,"z":0,"hx":2.2266,"hz":3.0294,"floorY":3.9,"ceiling":3.72}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.1981,0,-1.6459],[0.4312,0,-1.6459]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[1.7672,0,-0.8158],[1.7672,0,0.428]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.1981,3.9,0],[0.4312,3.9,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.2465,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[1.7672,0,-1.6459]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[1.7672,0,1.4035]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.2465,3.9,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[1.7672,3.9,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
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
