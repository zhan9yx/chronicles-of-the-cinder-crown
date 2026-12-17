/**
 * @file src/content/packs/labyrinth_structures/p4s2_monster_chef_ironpot_safehouse.js
 * Phase 4 Wave P4B24 (Seat neon02) Building Asset Upgrade:
 * `c1_lab_monster_chef_ironpot_safehouse` - 魔物料理猎人铁锅安全屋 (Monster-Cuisine Hunter Cast-Iron Cauldron Safehouse).
 *
 * Subterranean Labyrinth Culinary Safehouse & Interactive Upgrades:
 *  - Fortified mossy labyrinth-stone plinth grounded continuously at `y = 0` (`9.6m x 7.6m`,
 *    `VS = 0.1m`, front `+Z` reinforced portal), heavy dark-oak timber framing, stepped
 *    shingle roof, damp-proof front porch, and wide iron-banded chimney stack (`8.0m` tall).
 *  - Walkable fortified interior featuring an east-rear giant cast-iron stew cauldron hearth
 *    (`emissive_glow` 3x3x3 firebox ember bed + dry-cavity `waterLayout` v2 simmering broth
 *    pool), butcher-block prep table, 16-slot iron-bound larder chest, hunter's rest bunk,
 *    left-behind monster-cuisine journal, and overhead rafters hung with dried detox herbs.
 *  - Front arched portal crowned by a glowing hunter ward-rune lintel (`emissive_rune` 4x2x2)
 *    and flanked by copper-pot porch lanterns (`emissive_glow` 3x3x3), 10 warm `glassPanes`,
 *    4 culinary banners (`clothParts`, `pin: 'top'`), and a west-terrace dry-masonry stone
 *    vegetable wash trough (`waterLayout` v2 pool + wooden eave spout `pour` flow; zero static
 *    water voxels).
 *  - Three separable kinetic sub-meshes (`localMinY = 0`, zero double-offset): operable
 *    monster-proof iron-strapped door (`safehouse_iron_door`, `actuator`+`rotate`), swaying
 *    cauldron signboard (`safehouse_cauldron_sign`), and oscillating copper-pot porch lantern
 *    (`safehouse_herb_lantern`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_monster_chef_ironpot_safehouse';

const VS = 0.1; // 0.10m per voxel
const W = 116;
const H = 86;
const D = 96;

const HX0 = 18;
const HX1 = 97;
const HZ0 = 16;
const HZ1 = 70;
const MID_X = 58;

const FLOOR_Y = 4; // 0.4m labyrinth stone plinth top
const PLATE_Y = 42; // 4.2m timber eaves plate

// West-terrace dry-masonry vegetable & monster-cut wash stone trough (waterLayout v2)
const WASH_X0 = 12;
const WASH_X1 = 24;
const WASH_Z0 = 71;
const WASH_Z1 = 81;
const WASH_FLOOR_Y = 3;
const WASH_LEVEL_Y = 7.5;
const WASH_RIM_Y = 11;

// Interior giant cast-iron stew cauldron dry cavity (waterLayout v2 broth pool)
const POT_X0 = 78;
const POT_X1 = 90;
const POT_Z0 = 27;
const POT_Z1 = 39;
const POT_FLOOR_Y = 15;
const POT_LEVEL_Y = 19.5;
const POT_RIM_Y = 22;

const DOOR_NODE = 'safehouse_iron_door';
const SIGN_NODE = 'safehouse_cauldron_sign';
const LANTERN_NODE = 'safehouse_herb_lantern';

export const spec = Object.freeze({
  id: entryId,
  name: '魔物料理猎人铁锅安全屋',
  nameEn: 'Monster-Cuisine Hunter Cast-Iron Cauldron Safehouse',
  lore: '由资深迷宫猎人与雾沼药厨联手加固的地下中继安全屋，室内架设厚壁铸铁大汤锅与排烟石灶，横梁悬吊风干去毒香草束，外廊筑洗菜石槽并立铁箍防魔木门。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_mistfen_apothecary_coven',
  buildingRole: 'labyrinth_chef_safehouse',
  footprintM: Object.freeze([9.6, 7.6]),
  heightM: 8.0,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.6,
  doorClearHeightM: 2.3,
  groundOffsetY: 0,
  style: 'labyrinth_hunter_culinary_safehouse',
  tags: Object.freeze([
    'labyrinth_structure',
    'enterable_dwelling',
    'monster_cuisine',
    'cooking_pot_station',
    'hunter_safehouse',
    'left_behind_journal',
  ]),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'fortified_stone_arched_portal_with_timber_porch_ward_rune_lintel_and_wash_trough',
    openings: Object.freeze(['front_safehouse_portal', 'front_mullion_windows']),
    ornament: Object.freeze(['emissive_ward_rune_lintel', 'cauldron_signboard', 'copper_pot_lanterns', 'culinary_banners']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'mossy_dungeon_ashlar_rear_wall_with_timber_bracing_and_warm_lit_windows',
    openings: Object.freeze(['rear_mullion_windows']),
    ornament: Object.freeze(['stepped_stone_buttresses', 'iron_corner_brackets']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_stone_wall_with_dry_masonry_wash_trough_rain_spout_and_spice_drying_rack',
    openings: Object.freeze(['west_mullion_window']),
    ornament: Object.freeze(['vegetable_wash_trough', 'herb_drying_rack', 'eave_spout']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_projecting_cauldron_hearth_chimney_stack_with_iron_bands_and_side_window',
    openings: Object.freeze(['chimney_flue_crown', 'east_mullion_window']),
    ornament: Object.freeze(['iron_banded_chimney', 'hearth_masonry_mass']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.5]),
  zones: Object.freeze([
    Object.freeze({ id: 'cauldron_kitchen_hall', floor: 0, purpose: 'monster_cuisine_cauldron_cooking_and_butcher_prep' }),
    Object.freeze({ id: 'hunter_rest_nook', floor: 0, purpose: 'safehouse_bunk_larder_storage_and_recipe_journal' }),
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
  style: 'labyrinth_monster_chef_safehouse',
  furniture: Object.freeze([
    Object.freeze({ id: 'giant_iron_cauldron', kind: 'cauldron', label: '厚壁铸铁魔物大汤锅' }),
    Object.freeze({ id: 'butcher_prep_block', kind: 'table', label: '魔物解剖厚木砧台' }),
    Object.freeze({ id: 'hunter_larder_chest', kind: 'chest', label: '铁箍香草肉干储藏箱' }),
    Object.freeze({ id: 'hunter_safehouse_bunk', kind: 'bed', label: '猎人行军休整木床' }),
    Object.freeze({ id: 'vegetable_wash_trough', kind: 'basin', label: '西廊洗菜石槽' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'hunter_larder_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    makeSocket('safehouse_fortified_door', 'door', '铁箍防魔橡木门', [0.0, 0.5, 2.0], '+Z'),
    makeSocket('giant_iron_cauldron_stove', 'station', '铸铁大汤锅石灶', [2.4, 0.5, -1.4], '-X'),
    makeSocket('vegetable_wash_trough', 'water', '西廊石砌洗菜水槽', [-3.8, 0.5, 2.8], '+Z'),
    makeSocket('hunter_larder_chest', 'storage', '铁箍香草肉干储藏箱', [-2.8, 0.5, -2.0], '+Z'),
    makeSocket('hunter_dining_stool', 'seat', '炉边木凳', [0.8, 0.5, -0.4], '+X'),
    makeSocket('hunter_safehouse_bunk', 'rest', '猎人行军休整木床', [-0.4, 0.5, -2.2], '+Z'),
    makeSocket('monster_cuisine_journal', 'text', '魔物解剖与铁锅火候札记', [-2.8, 1.0, 0.6], '+X'),
    makeSocket('butcher_anatomy_block', 'clue', '魔物解剖厚木砧台', [-1.8, 0.5, -0.8], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 0.5, 1.9]),
    range: 1.48,
    speed: 2.0,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-1.9, 2.5, 3.4]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.2,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0, 2.2, 3.0]),
    amplitude: 0.15,
    speed: 1.35,
    phase: 1.0,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'safehouse_fortified_door',
      kind: 'door',
      socket: 'safehouse_fortified_door',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 0.5, 2.0]),
    }),
    Object.freeze({
      id: 'giant_iron_cauldron_stove',
      kind: 'station',
      socket: 'giant_iron_cauldron_stove',
      domain: 'cooking',
      at: Object.freeze([2.4, 0.5, -1.4]),
    }),
    Object.freeze({
      id: 'vegetable_wash_trough',
      kind: 'water',
      socket: 'vegetable_wash_trough',
      at: Object.freeze([-3.8, 0.5, 2.8]),
    }),
    Object.freeze({
      id: 'hunter_larder_chest',
      kind: 'storage',
      socket: 'hunter_larder_chest',
      at: Object.freeze([-2.8, 0.5, -2.0]),
      accepts: Object.freeze(['meat', 'herb', 'spice', 'ration']),
      slots: 16,
    }),
    Object.freeze({
      id: 'hunter_dining_stool',
      kind: 'seat',
      socket: 'hunter_dining_stool',
      at: Object.freeze([0.8, 0.5, -0.4]),
    }),
    Object.freeze({
      id: 'hunter_safehouse_bunk',
      kind: 'rest',
      socket: 'hunter_safehouse_bunk',
      at: Object.freeze([-0.4, 0.5, -2.2]),
    }),
    Object.freeze({
      id: 'monster_cuisine_journal',
      kind: 'text',
      socket: 'monster_cuisine_journal',
      at: Object.freeze([-2.8, 1.0, 0.6]),
    }),
    Object.freeze({
      id: 'butcher_anatomy_block',
      kind: 'clue',
      socket: 'butcher_anatomy_block',
      at: Object.freeze([-1.8, 0.5, -0.8]),
    }),
  ]),
});

// ---------------------------------------------------------------------------
// Palette & Helpers
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Subterranean labyrinth stone & damp moss
    stoneBase: paint('ashlar', 0x4f4d48),
    stoneTrim: paint('ashlar', 0x69655d),
    floorStone: paint('ashlar', 0x5c554c),
    wallMain: paint('ashlar', 0x7d7668),
    wallAlt: paint('ashlar', 0x6b6457),
    mossGreen: paint('ashlar', 0x536b3e),

    // Heavy timber frame, shingle roof & culinary accents
    timberDark: paint('timber', 0x423022),
    timberWarm: paint('timber', 0x694a31),
    roofMain: paint('tile', 0x544437),
    roofRidge: paint('tile', 0x3b2e25),
    bunkCloth: paint('plaster', 0x6e473b),
    bannerOchre: paint('plaster', 0x9e5a34),
    parchment: paint('plaster', 0xe3d2ad),

    // Cast iron cauldron, copper pot lanterns & warm emissives
    castIron: paint('metal', 0x2e3338),
    copperPot: paint('metal', 0xc27b42),
    emberGlow: paint('plaster', 0xeb5e28),
    lanternGlow: paint('plaster', 0xf5ad4c),
    wardRune: paint('plaster', 0x6ce89c),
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
// Main Monster Chef Ironpot Safehouse Sculptor
// ---------------------------------------------------------------------------

function buildSafehouseGrid(p) {
  const g = grid(W, H, D, VS);

  // 1. Fortified mossy subterranean stone plinth grounded at y = 0..4
  g.box(10, 0, 10, 105, 2, 85, p.stoneBase);
  g.box(12, 3, 12, 103, FLOOR_Y, 83, p.stoneTrim);
  g.box(HX0 + 3, FLOOR_Y, HZ0 + 3, HX1 - 3, FLOOR_Y, HZ1 - 3, p.floorStone);
  // Front stone approach steps (+Z)
  g.box(42, 0, 84, 73, 1, 87, p.stoneTrim);
  g.box(44, 2, 82, 71, 3, 85, p.stoneTrim);
  // Damp subterranean moss flecks along plinth rim
  for (let x = 14; x <= 100; x += 12) {
    g.box(x, 0, 10, x + 3, 1, 10, p.mossGreen);
    g.box(x, 0, 85, x + 3, 1, 85, p.mossGreen);
  }

  // 2. Main Fortified Stone-and-Timber Safehouse Walls (x = 18..97, z = 16..70, y = 5..42)
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, 18, HZ1, p.wallAlt);
  g.box(HX0, 19, HZ0, HX1, PLATE_Y, HZ1, p.wallMain);
  g.clearBox(HX0 + 4, FLOOR_Y + 1, HZ0 + 4, HX1 - 4, PLATE_Y - 1, HZ1 - 4);

  // Stepped corner stone buttresses & heavy dark-oak timber framing
  const corners = [
    [HX0 - 2, HZ0 - 2],
    [HX1 - 3, HZ0 - 2],
    [HX0 - 2, HZ1 - 3],
    [HX1 - 3, HZ1 - 3],
  ];
  for (const [cx, cz] of corners) {
    g.box(cx, 0, cz, cx + 5, 18, cz + 5, p.stoneBase);
    g.box(cx + 1, 19, cz + 1, cx + 4, PLATE_Y, cz + 4, p.timberDark);
    g.box(cx, 18, cz, cx + 5, 19, cz + 5, p.castIron);
  }
  // Exposed interior ceiling oak rafters carrying hanging dried detox herb bundles
  for (const rx of [32, 48, 64]) {
    g.box(rx, PLATE_Y - 2, HZ0 + 4, rx + 1, PLATE_Y - 1, HZ1 - 4, p.timberDark);
    g.box(rx, PLATE_Y - 6, 36, rx + 1, PLATE_Y - 3, 38, p.mossGreen);
    g.box(rx, PLATE_Y - 6, 50, rx + 1, PLATE_Y - 3, 52, p.bannerOchre);
  }

  // 3. Front (+Z) Reinforced Arched Portal with Hunter Ward-Rune Lintel & Damp-Proof Porch
  // Clear doorway x = 50..65 (1.6m wide), y = 5..27 (2.3m tall)
  g.clearBox(50, FLOOR_Y + 1, HZ1 - 3, 65, FLOOR_Y + 23, HZ1 + 1);
  g.box(47, FLOOR_Y + 1, HZ1 - 2, 49, FLOOR_Y + 25, HZ1 + 1, p.stoneTrim);
  g.box(66, FLOOR_Y + 1, HZ1 - 2, 68, FLOOR_Y + 25, HZ1 + 1, p.stoneTrim);
  g.box(47, FLOOR_Y + 24, HZ1 - 2, 68, FLOOR_Y + 28, HZ1 + 1, p.timberDark);
  // Glowing hunter ward-rune inlay centered in portal lintel (4x2x2 emissive_rune, 6-connected)
  g.box(56, FLOOR_Y + 25, HZ1, 59, FLOOR_Y + 26, HZ1 + 1, p.wardRune, 'emissive_rune');

  // Damp-proof front porch (+Z, x = 38..77, z = 71..81)
  for (const px of [40, 72]) {
    g.box(px, FLOOR_Y + 1, 77, px + 3, FLOOR_Y + 10, 80, p.stoneTrim);
    g.box(px + 1, FLOOR_Y + 11, 78, px + 2, 32, 79, p.timberDark);
    g.box(px, FLOOR_Y + 10, 77, px + 3, FLOOR_Y + 10, 80, p.castIron);
    g.box(px + 1, 31, HZ1, px + 2, 32, 79, p.timberDark);
  }
  g.box(38, 31, 77, 77, 32, 80, p.timberDark);
  // Sloped porch shingle canopy (6-connected 3-voxel Z overlap per step)
  for (let step = 0; step <= 6; step += 1) {
    const py = 33 + step;
    const pz1 = 81 - step * 2;
    const pz0 = Math.max(HZ1, pz1 - 2);
    g.box(37, py, pz0, 78, py, pz1, step % 2 === 0 ? p.roofMain : p.roofRidge);
  }
  // Projecting wrought-iron sign bracket at front-west porch corner (x = 39)
  g.box(38, 29, 79, 40, 30, 84, p.castIron);

  // Twin copper-pot porch gate lanterns seated on front porch pedestals (emissive_glow 3x3x3)
  for (const lx of [41, 73]) {
    const lz = 81;
    const ly = FLOOR_Y + 11;
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly - 1, lz + 1, p.castIron);
    g.box(lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, p.lanternGlow, 'emissive_glow');
    g.box(lx - 1, ly + 3, lz - 1, lx + 1, ly + 3, lz + 1, p.copperPot);
    g.set(lx, ly + 4, lz, p.castIron);
  }

  // 4. Warm-Lit Wooden Mullion Windows on All 4 Facades (paired with glassPanes)
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 1, y0 - 1, zf - 1, x1 + 1, y0 - 1, zf + 1, p.stoneTrim);
      g.box(x0 - 1, y1 + 1, zf - 1, x1 + 1, y1 + 1, zf + 1, p.timberDark);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zf, mx, y1, zf, p.timberWarm);
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 1, y0 - 1, z0 - 1, xf + 1, y0 - 1, z1 + 1, p.stoneTrim);
      g.box(xf - 1, y1 + 1, z0 - 1, xf + 1, y1 + 1, z1 + 1, p.timberDark);
      const mz = Math.floor((z0 + z1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz, p.timberWarm);
    }
  };
  cutWindow(27, 16, HZ1 - 3, 35, 26, HZ1, 'z');
  cutWindow(80, 16, HZ1 - 3, 88, 26, HZ1, 'z');
  cutWindow(28, 16, HZ0, 38, 26, HZ0 + 3, '-z');
  cutWindow(72, 16, HZ0, 82, 26, HZ0 + 3, '-z');
  cutWindow(HX0, 16, 38, HX0 + 3, 26, 48, '-x');
  cutWindow(HX1 - 3, 16, 52, HX1, 26, 61, 'x');

  // 5. Pitched Stepped Timber-Shingle Roof (y = 42..66, 6-connected overlap)
  const ROOF_MID_Z = 43;
  const ROOF_HALF_Z = 29; // z = 14..72
  for (let step = 0; step <= 23; step += 1) {
    const ry = PLATE_Y + step;
    const rz0 = ROOF_MID_Z - (ROOF_HALF_Z - step);
    const rz1 = ROOF_MID_Z + (ROOF_HALF_Z - step);
    if (rz0 <= rz1) {
      const col = step % 2 === 0 ? p.roofMain : p.roofRidge;
      g.box(HX0 - 2, ry, rz0, HX1 + 2, ry, Math.min(rz0 + 3, rz1), col);
      g.box(HX0 - 2, ry, Math.max(rz1 - 3, rz0), HX1 + 2, ry, rz1, col);
      g.box(HX0, ry, rz0 + 1, HX0 + 2, ry, rz1 - 1, p.wallMain);
      g.box(HX1 - 2, ry, rz0 + 1, HX1, ry, rz1 - 1, p.wallMain);
    }
  }
  g.box(HX0 - 2, PLATE_Y + 23, ROOF_MID_Z - 1, HX1 + 2, PLATE_Y + 24, ROOF_MID_Z + 1, p.timberDark);

  // 6. East-Rear Giant Cast-Iron Cauldron Hearth & Wide Iron-Banded Chimney Stack (y = 0..80)
  // Hearth masonry bench & hollow firebox facing west (-X)
  g.box(76, FLOOR_Y + 1, 24, 94, 14, 42, p.stoneBase);
  g.clearBox(76, FLOOR_Y + 1, 29, 86, 11, 37);
  // 3x3x3 roaring firebox ember coal bed seated on Floor 1 hearth floor (emissive_glow, 6-connected)
  g.box(80, FLOOR_Y + 1, 32, 82, FLOOR_Y + 3, 34, p.emberGlow, 'emissive_glow');

  // Giant Thick-Walled Cast-Iron Stew Cauldron seated over the firebox (dry cavity -> waterLayout v2)
  g.box(POT_X0, 13, POT_Z0, POT_X1, POT_RIM_Y, POT_Z1, p.castIron);
  g.clearBox(POT_X0 + 2, POT_FLOOR_Y + 1, POT_Z0 + 2, POT_X1 - 2, POT_RIM_Y, POT_Z1 - 2);
  g.box(POT_X0 + 2, POT_FLOOR_Y, POT_Z0 + 2, POT_X1 - 2, POT_FLOOR_Y, POT_Z1 - 2, p.castIron);
  // Copper cauldron rim accent handles
  g.box(POT_X0 - 1, POT_RIM_Y - 2, 32, POT_X0, POT_RIM_Y - 1, 34, p.copperPot);
  g.box(POT_X1, POT_RIM_Y - 2, 32, POT_X1 + 1, POT_RIM_Y - 1, 34, p.copperPot);

  // Wide projecting stone chimney stack on east wall rising continuously to y = 80
  g.box(92, 0, 26, 103, 79, 41, p.stoneBase);
  g.clearBox(95, 22, 29, 100, 79, 38); // continuous hollow vertical smoke flue
  for (const cy of [42, 56, 70, 78]) {
    g.box(91, cy, 25, 104, cy + 1, 42, p.castIron);
    g.clearBox(95, cy, 29, 100, cy + 1, 38);
  }

  // 7. West-Terrace Dry-Masonry Stone Vegetable Wash Trough (waterLayout v2, zero static water)
  g.box(WASH_X0, 0, WASH_Z0, WASH_X1, WASH_RIM_Y, WASH_Z1, p.stoneTrim);
  g.clearBox(WASH_X0 + 2, WASH_FLOOR_Y + 1, WASH_Z0 + 2, WASH_X1 - 2, WASH_RIM_Y, WASH_Z1 - 2);
  g.box(WASH_X0 + 2, WASH_FLOOR_Y, WASH_Z0 + 2, WASH_X1 - 2, WASH_FLOOR_Y, WASH_Z1 - 2, p.stoneBase);
  // Wooden roof-eave rainwater spout feeding the west wash trough (pour flow)
  g.box(17, 22, 70, 18, PLATE_Y - 1, 72, p.timberDark);
  g.box(17, 22, 71, 18, 23, 76, p.copperPot);

  // 8. Interior Culinary Furnishings: Butcher Block, Larder Chest, Bunk, Journal Desk & Stool
  // Heavy butcher-block prep table
  g.box(34, FLOOR_Y + 1, 36, 48, FLOOR_Y + 8, 44, p.timberWarm);
  g.box(36, FLOOR_Y + 9, 38, 42, FLOOR_Y + 10, 41, p.bunkCloth); // monster cut
  g.box(44, FLOOR_Y + 9, 39, 46, FLOOR_Y + 9, 42, p.castIron); // cleaver
  // Iron-bound hunter larder chest (16 slots)
  g.box(24, FLOOR_Y + 1, 24, 35, FLOOR_Y + 8, 31, p.timberDark);
  g.box(24, FLOOR_Y + 4, 24, 35, FLOOR_Y + 4, 31, p.castIron);
  g.box(29, FLOOR_Y + 6, 31, 30, FLOOR_Y + 7, 31, p.copperPot);
  // Hunter rest bunk
  g.box(46, FLOOR_Y + 1, 22, 64, FLOOR_Y + 5, 32, p.timberDark);
  g.box(47, FLOOR_Y + 5, 23, 63, FLOOR_Y + 7, 31, p.bunkCloth);
  g.box(47, FLOOR_Y + 7, 24, 52, FLOOR_Y + 8, 30, p.parchment);
  // Recipe journal side desk & parchment ledger
  g.box(24, FLOOR_Y + 1, 52, 33, FLOOR_Y + 7, 59, p.timberWarm);
  g.box(26, FLOOR_Y + 8, 54, 31, FLOOR_Y + 8, 57, p.parchment);
  // Dining stool beside cauldron
  g.box(64, FLOOR_Y + 1, 42, 68, FLOOR_Y + 4, 46, p.timberDark);
  g.box(63, FLOOR_Y + 5, 41, 69, FLOOR_Y + 5, 47, p.timberWarm);

  // 9. Four Front Banner Brackets for Hunter Culinary Banners
  for (const bx of [24, 42, 73, 91]) {
    g.box(bx - 2, 34, HZ1, bx + 2, 35, HZ1 + 3, p.castIron);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildSafehouseDoorGrid(p) {
  const sg = new VoxelCraftGrid(15, 22, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 14, 21, 2, p.timberDark);
  sg.box(1, 1, 1, 13, 20, 1, p.timberWarm);
  for (const sy of [3, 11, 18]) {
    sg.box(0, sy, 0, 14, sy + 1, 2, p.castIron);
    sg.box(2, sy, 2, 3, sy + 1, 2, p.copperPot);
    sg.box(11, sy, 2, 12, sy + 1, 2, p.copperPot);
  }
  sg.box(11, 9, 2, 13, 12, 2, p.copperPot);
  return sg;
}

function buildCauldronSignGrid(p) {
  // Hanging cast-iron mini-cauldron & signboard (12 x 8 x 3)
  const sg = new VoxelCraftGrid(12, 8, 3, { voxelSizeMeters: VS });
  sg.box(2, 6, 1, 2, 7, 1, p.castIron);
  sg.box(9, 6, 1, 9, 7, 1, p.castIron);
  sg.box(1, 1, 0, 10, 5, 2, p.timberDark);
  sg.box(2, 2, 0, 9, 4, 2, p.bannerOchre);
  sg.box(4, 1, 1, 7, 4, 2, p.castIron); // cauldron emblem
  sg.box(5, 4, 1, 6, 4, 2, p.copperPot);
  return sg;
}

function buildHerbLanternGrid(p) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 4, 1, 4, p.copperPot);
  sg.box(2, 2, 2, 3, 4, 3, p.lanternGlow, 'emissive_glow');
  sg.box(1, 5, 1, 4, 5, 4, p.castIron);
  sg.box(2, 6, 2, 3, 8, 3, p.castIron);
  return sg;
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.82,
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
  const g = buildSafehouseGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 10 Warm-Lit Window & Porch Lantern Glass Panes
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(31), toY(21), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(84), toY(21), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(33), toY(21), toZ(HZ0 - 0.1)]), size: Object.freeze([1.0, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(77), toY(21), toZ(HZ0 - 0.1)]), size: Object.freeze([1.0, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(HX0 - 0.1), toY(21), toZ(43)]), size: Object.freeze([1.0, 1.05]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(HX1 + 0.1), toY(21), toZ(56.5)]), size: Object.freeze([0.9, 1.05]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    // Copper-pot porch lantern panes
    Object.freeze({ position: Object.freeze([toX(41), toY(FLOOR_Y + 12), toZ(82.6)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(42.6), toY(FLOOR_Y + 12), toZ(81)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(73), toY(FLOOR_Y + 12), toZ(82.6)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(74.6), toY(FLOOR_Y + 12), toZ(81)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.4 }),
  ]);

  // 4 Culinary Hunter Banners & Porch Eave Curtains (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(24), +(toY(34) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9e5a34, pin: 'top', amplitude: 0.09, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(42), +(toY(34) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x536b3e, pin: 'top', amplitude: 0.09, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(73), +(toY(34) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x536b3e, pin: 'top', amplitude: 0.09, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(91), +(toY(34) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9e5a34, pin: 'top', amplitude: 0.09, phase: 2.2 }),
  ]);

  // Strict v2 waterLayout: west stone wash trough + interior giant cauldron simmering broth pool
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'vegetable_wash_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(WASH_X0 + 2), toZ(WASH_Z0 + 2)]),
          Object.freeze([toX(WASH_X1 - 2), toZ(WASH_Z0 + 2)]),
          Object.freeze([toX(WASH_X1 - 2), toZ(WASH_Z1 - 2)]),
          Object.freeze([toX(WASH_X0 + 2), toZ(WASH_Z1 - 2)]),
        ]),
        bottomY: toY(WASH_FLOOR_Y),
        levelY: toY(WASH_LEVEL_Y),
        rimY: toY(WASH_RIM_Y),
        waveM: 0.02,
      }),
      Object.freeze({
        id: 'cast_iron_broth_cauldron',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POT_X0 + 2), toZ(POT_Z0 + 2)]),
          Object.freeze([toX(POT_X1 - 2), toZ(POT_Z0 + 2)]),
          Object.freeze([toX(POT_X1 - 2), toZ(POT_Z1 - 2)]),
          Object.freeze([toX(POT_X0 + 2), toZ(POT_Z1 - 2)]),
        ]),
        bottomY: toY(POT_FLOOR_Y),
        levelY: toY(POT_LEVEL_Y),
        rimY: toY(POT_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'eave_wash_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(17.5), toY(22), toZ(75.5)]),
        receiver: 'vegetable_wash_trough',
        landingXZ: Object.freeze([toX(18), toZ(76)]),
        widthM: 0.12,
      }),
    ]),
  });

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(57.5), toY(FLOOR_Y + 1), toZ(HZ1 - 1)]);
  const signPivot = Object.freeze([toX(39), toY(22), toZ(83)]);
  const lanternPivot = Object.freeze([toX(MID_X), toY(22), toZ(78.5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.84,
    metalness: 0.26,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, buildSafehouseDoorGrid(p), doorPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, buildCauldronSignGrid(p), signPivot, lodLevel);
  const lanternNode = buildKineticSubNode(LANTERN_NODE, buildHerbLanternGrid(p), lanternPivot, lodLevel);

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
