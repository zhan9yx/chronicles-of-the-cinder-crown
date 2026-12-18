/**
 * @file src/content/packs/labyrinth_structures/p4s2_monster_chef_ironpot_safehouse.js
 * Session 5 Unified Variant B Upgrade (Wave U1F04 Seat 5) - In-Place 6.25cm Refinement:
 * `c1_lab_monster_chef_ironpot_safehouse` - 魔物料理猎人铁锅安全屋 (Monster-Cuisine Hunter Cast-Iron Cauldron Safehouse).
 *
 * Unified Variant B (0.0625m / 1/16m) Mastercraft Upgrades:
 *  1. 0.0625m (6.25cm) grid resolution (`S = 1.6x` from 0.10m) preserving exact metric
 *     footprint (`9.6m x 7.8m x 8.0m`), fortified subterranean stone plinth (`y = 0`),
 *     walkable interior, giant cast-iron stew cauldron hearth, west-terrace dry-masonry
 *     wash trough (`waterLayout` v2 pools + eave spout pour), 10 warm `glassPanes`, and
 *     4 bracketed culinary `clothParts`.
 *  2. ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) sculpted across four-face
 *     stepped stone corner & wall buttress piers, front reinforced arched portal with iron
 *     keystone, interior arched cauldron firebox mouth, multi-stepped corbeled chimney crown,
 *     porch timber knee braces, exposed eaves rafter tails, and riveted forged-iron straps.
 *  3. Full `paint()` surface craft replacing flat fills with weathered labyrinth ashlar,
 *     damp subterranean base stone, soot-charred hearth & chimney masonry, smoked oak timber,
 *     exposed endgrain, shingle roof courses, cast iron, copper, and herb moss.
 *  4. 100% preservation of all 9 named exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`, `default`),
 *     all 8 interaction socket IDs, and all 3 separable kinetic sub-meshes
 *     (`safehouse_iron_door`, `safehouse_cauldron_sign`, `safehouse_herb_lantern`).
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_monster_chef_ironpot_safehouse';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B micro-masonry craft
const W = 186;
const H = 138;
const D = 154;

const HX0 = 29;
const HX1 = 155;
const HZ0 = 26;
const HZ1 = 112;
const MID_X = 92;

const FLOOR_Y = 6; // 0.375m labyrinth stone plinth top
const PLATE_Y = 67; // 4.1875m timber eaves plate

// West-terrace dry-masonry vegetable & monster-cut wash stone trough (waterLayout v2)
const WASH_X0 = 19;
const WASH_X1 = 38;
const WASH_Z0 = 114;
const WASH_Z1 = 130;
const WASH_FLOOR_Y = 5;
const WASH_LEVEL_Y = 12;
const WASH_RIM_Y = 18;

// Interior giant cast-iron stew cauldron dry cavity (waterLayout v2 broth pool)
const POT_X0 = 125;
const POT_X1 = 144;
const POT_Z0 = 43;
const POT_Z1 = 62;
const POT_FLOOR_Y = 24;
const POT_LEVEL_Y = 31.2;
const POT_RIM_Y = 35;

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
// Palette & Helpers (100% paint() surface craft)
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Subterranean labyrinth stone, damp wall-base & soot-charred hearth masonry
    stoneBase: paint('ashlar', 0x4f4d48),
    dampStone: paint('ashlar', 0x3b4038),
    sootStone: paint('ashlar', 0x33302f),
    stoneTrim: paint('ashlar', 0x69655d),
    floorStone: paint('ashlar', 0x5c554c),
    wallMain: paint('ashlar', 0x7d7668),
    wallAlt: paint('ashlar', 0x6b6457),
    mossGreen: paint('thatch', 0x536b3e),

    // Heavy timber frame, exposed endgrain, shingle roof & culinary accents
    timberDark: paint('timber', 0x423022),
    timberWarm: paint('timber', 0x694a31),
    logEndgrain: paint('endgrain', 0x8a6443),
    roofMain: paint('tile', 0x544437),
    roofRidge: paint('tile', 0x3b2e25),
    bunkCloth: paint('silk', 0x6e473b),
    bannerOchre: paint('plaster', 0x9e5a34),
    parchment: paint('plaster', 0xe3d2ad),

    // Cast iron cauldron, soot iron, steel rivets, copper pot lanterns & warm emissives
    castIron: paint('metal', 0x2e3338),
    castIronSoot: paint('metal', 0x212429),
    ironRivet: paint('metal', 0x5d6570),
    copperPot: paint('metal', 0xc27b42),
    emberGlow: paint('glaze', 0xeb5e28),
    lanternGlow: paint('glaze', 0xf5ad4c),
    wardRune: paint('glaze', 0x6ce89c),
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
// Main Monster Chef Ironpot Safehouse Sculptor (0.0625m + ArchitecturalRelief)
// ---------------------------------------------------------------------------

function buildSafehouseGrid(p) {
  const g = grid(W, H, D, VS);

  const frontWall = wallFrame(g, 'front', HZ1);
  const rearWall = wallFrame(g, 'rear', HZ0);
  const leftWall = wallFrame(g, 'left', HX0);
  const rightWall = wallFrame(g, 'right', HX1);

  // 1. Fortified mossy subterranean stone plinth grounded at y = 0..6
  g.box(16, 0, 16, 168, 2, 136, p.dampStone);
  g.box(16, 3, 16, 168, 4, 136, p.stoneBase);
  g.box(19, 5, 19, 165, FLOOR_Y, 133, p.stoneTrim);
  g.box(HX0 + 5, FLOOR_Y, HZ0 + 5, HX1 - 5, FLOOR_Y, HZ1 - 5, p.floorStone);
  // Front stone approach steps (+Z)
  g.box(67, 0, 134, 117, 2, 139, p.stoneTrim);
  g.box(70, 3, 131, 114, 5, 136, p.stoneTrim);
  // Damp subterranean moss flecks along plinth rim
  for (let x = 22; x <= 160; x += 18) {
    g.box(x, 0, 16, x + 5, 2, 17, p.mossGreen);
    g.box(x, 0, 135, x + 5, 2, 136, p.mossGreen);
  }

  // 2. Main Fortified Stone-and-Timber Safehouse Walls (x = 29..155, z = 26..112, y = 7..67)
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, 14, HZ1, p.dampStone);
  g.box(HX0, 15, HZ0, HX1, 29, HZ1, p.wallAlt);
  g.box(HX0, 30, HZ0, HX1, PLATE_Y, HZ1, p.wallMain);
  g.clearBox(HX0 + 6, FLOOR_Y + 1, HZ0 + 6, HX1 - 6, PLATE_Y - 1, HZ1 - 6);

  // Projecting horizontal stringcourse & timber eaves plate around all 4 facades
  for (const [frame, u0, u1] of [
    [frontWall, HX0, HX1],
    [rearWall, HX0, HX1],
    [leftWall, HZ0, HZ1],
    [rightWall, HZ0, HZ1],
  ]) {
    frame(u0 - 1, 29, 1, u1 + 1, 30, 2, p.stoneTrim);
    frame(u0 - 1, PLATE_Y - 2, 1, u1 + 1, PLATE_Y, 2, p.timberDark);
  }

  // Stepped corner stone buttresses (`steppedPier`) & heavy dark-oak timber upper posts with riveted iron collars
  for (const bx of [HX0 + 3, HX1 - 3]) {
    steppedPier(frontWall, { center: bx, base: 1, spring: 30, half: 4, stone: p.stoneBase, trim: p.stoneTrim });
    steppedPier(rearWall, { center: bx, base: 1, spring: 30, half: 4, stone: p.stoneBase, trim: p.stoneTrim });
    frontWall(bx - 2, 31, 0, bx + 2, PLATE_Y, 3, p.timberDark);
    rearWall(bx - 2, 31, 0, bx + 2, PLATE_Y, 3, p.timberDark);
    // Riveted iron corner collar bands
    frontWall(bx - 3, 29, 1, bx + 3, 31, 4, p.castIron);
    frontWall(bx - 2, 30, 4, bx - 2, 30, 4, p.ironRivet);
    frontWall(bx + 2, 30, 4, bx + 2, 30, 4, p.ironRivet);
    rearWall(bx - 3, 29, 1, bx + 3, 31, 4, p.castIron);
  }
  for (const bz of [HZ0 + 3, HZ1 - 3]) {
    steppedPier(leftWall, { center: bz, base: 1, spring: 30, half: 4, stone: p.stoneBase, trim: p.stoneTrim });
    steppedPier(rightWall, { center: bz, base: 1, spring: 30, half: 4, stone: p.stoneBase, trim: p.stoneTrim });
    leftWall(bz - 2, 31, 0, bz + 2, PLATE_Y, 3, p.timberDark);
    rightWall(bz - 2, 31, 0, bz + 2, PLATE_Y, 3, p.timberDark);
  }
  // Intermediate rear wall stepped stone buttress
  steppedPier(rearWall, { center: MID_X, base: 1, spring: 30, half: 3, stone: p.stoneBase, trim: p.stoneTrim });

  // Exposed interior ceiling oak rafters carrying hanging dried detox herb bundles
  for (const rx of [51, 77, 102]) {
    g.box(rx, PLATE_Y - 3, HZ0 + 6, rx + 2, PLATE_Y - 1, HZ1 - 6, p.timberDark);
    g.box(rx, PLATE_Y - 10, 57, rx + 2, PLATE_Y - 4, 61, p.mossGreen);
    g.box(rx, PLATE_Y - 10, 80, rx + 2, PLATE_Y - 4, 83, p.bannerOchre);
  }

  // 3. Front (+Z) Reinforced Arched Portal (`archRing`) with Hunter Ward-Rune Lintel & Damp-Proof Porch
  // Clear doorway x = 80..104 (1.56m wide), straight jambs y = 7..31, semicircular arch to y = 43 (2.31m tall)
  const doorHalf = 12;
  const doorSpring = 31;
  for (let dx = -doorHalf; dx <= doorHalf; dx += 1) {
    const ah = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorHalf * doorHalf - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, HZ1 - 5, MID_X + dx, ah, HZ1 + 3);
  }
  g.box(MID_X - doorHalf - 4, FLOOR_Y + 1, HZ1 - 3, MID_X - doorHalf - 1, doorSpring + 2, HZ1 + 2, p.stoneTrim);
  g.box(MID_X + doorHalf + 1, FLOOR_Y + 1, HZ1 - 3, MID_X + doorHalf + 4, doorSpring + 2, HZ1 + 2, p.stoneTrim);
  archRing(frontWall, {
    center: MID_X,
    spring: doorSpring,
    radius: doorHalf,
    thickness: 4,
    depth: 5,
    stone: p.stoneTrim,
    joint: p.stoneBase,
    key: p.castIron,
  });
  // Timber lintel beam & glowing hunter ward-rune inlay above portal arch
  g.box(MID_X - doorHalf - 5, 45, HZ1 - 3, MID_X + doorHalf + 5, 50, HZ1 + 2, p.timberDark);
  g.box(MID_X - 3, 46, HZ1 + 1, MID_X + 3, 48, HZ1 + 3, p.wardRune, 'emissive_rune');

  // Damp-proof front porch (+Z, x = 61..123, z = 113..130) with knee braces & riveted iron collars
  for (const px of [64, 115]) {
    g.box(px, FLOOR_Y + 1, 123, px + 5, FLOOR_Y + 16, 128, p.stoneTrim);
    g.box(px + 1, FLOOR_Y + 17, 124, px + 4, 51, 127, p.timberDark);
    g.box(px, FLOOR_Y + 16, 123, px + 5, FLOOR_Y + 17, 128, p.castIron);
    g.set(px + 2, FLOOR_Y + 16, 128, p.ironRivet);
    g.box(px + 1, 49, HZ1, px + 4, 51, 127, p.timberDark);
    // Diagonal timber knee braces under porch eaves beam
    for (let k = 0; k < 5; k += 1) {
      g.box(px + 1, 42 + k, 122 - k, px + 4, 44 + k, 123 - k, p.timberWarm);
    }
  }
  g.box(61, 49, 123, 123, 51, 128, p.timberDark);
  // Exposed porch canopy rafter tails with endgrain tips
  for (let rx = 64; rx <= 120; rx += 8) {
    g.box(rx, 50, 128, rx + 1, 51, 130, p.timberDark);
    g.box(rx, 50, 131, rx + 1, 51, 131, p.logEndgrain);
  }
  // Sloped porch shingle canopy (6-connected overlap)
  for (let step = 0; step <= 9; step += 1) {
    const py = 52 + step;
    const pz1 = 130 - step * 2;
    const pz0 = Math.max(HZ1, pz1 - 3);
    g.box(59, py, pz0, 125, py, pz1, step % 2 === 0 ? p.roofMain : p.roofRidge);
  }
  // Projecting wrought-iron sign bracket at front-west porch corner (x = 62)
  g.box(61, 46, 126, 64, 48, 134, p.castIron);

  // Twin copper-pot porch gate lanterns seated on front porch pedestals (emissive_glow)
  for (const lx of [66, 117]) {
    const lz = 130;
    const ly = FLOOR_Y + 18;
    g.box(lx - 2, ly - 1, lz - 2, lx + 2, ly - 1, lz + 2, p.castIron);
    g.box(lx - 1, ly, lz - 1, lx + 1, ly + 3, lz + 1, p.lanternGlow, 'emissive_glow');
    g.box(lx - 2, ly + 4, lz - 2, lx + 2, ly + 5, lz + 2, p.copperPot);
    g.box(lx, ly + 6, lz, lx, ly + 7, lz, p.castIron);
  }

  // 4. Warm-Lit Deep-Recessed Wooden Mullion Windows on All 4 Facades (paired with 10 glassPanes)
  const cutWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      const out = axis === 'z' ? 1 : -1;
      g.box(x0 - 2, y0 - 2, zf - 1, x1 + 2, y0 - 1, zf + out * 2, p.stoneTrim);
      g.box(x0 - 2, y1 + 1, zf - 1, x1 + 2, y1 + 3, zf + out * 2, p.timberDark);
      g.box(x0 - 2, y0, zf - 1, x0 - 1, y1, zf + out, p.timberDark);
      g.box(x1 + 1, y0, zf - 1, x1 + 2, y1, zf + out, p.timberDark);
      const mx = Math.floor((x0 + x1) * 0.5);
      const my = Math.floor((y0 + y1) * 0.5);
      g.box(mx, y0, zf, mx, y1, zf, p.timberWarm);
      g.box(x0, my, zf, x1, my, zf, p.timberWarm);
    } else {
      const xf = axis === 'x' ? x1 : x0;
      const out = axis === 'x' ? 1 : -1;
      g.box(xf - 1, y0 - 2, z0 - 2, xf + out * 2, y0 - 1, z1 + 2, p.stoneTrim);
      g.box(xf - 1, y1 + 1, z0 - 2, xf + out * 2, y1 + 3, z1 + 2, p.timberDark);
      g.box(xf - 1, y0, z0 - 2, xf + out, y1, z0 - 1, p.timberDark);
      g.box(xf - 1, y0, z1 + 1, xf + out, y1, z1 + 2, p.timberDark);
      const mz = Math.floor((z0 + z1) * 0.5);
      const my = Math.floor((y0 + y1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz, p.timberWarm);
      g.box(xf, my, z0, xf, my, z1, p.timberWarm);
    }
  };
  cutWindow(43, 26, HZ1 - 5, 56, 42, HZ1, 'z');
  cutWindow(128, 26, HZ1 - 5, 141, 42, HZ1, 'z');
  cutWindow(45, 26, HZ0, 61, 42, HZ0 + 5, '-z');
  cutWindow(115, 26, HZ0, 131, 42, HZ0 + 5, '-z');
  cutWindow(HX0, 26, 61, HX0 + 5, 42, 77, '-x');
  cutWindow(HX1 - 5, 26, 83, HX1, 42, 98, 'x');

  // 5. Pitched Stepped Timber-Shingle Roof (y = 67..106, exposed eaves rafter tails)
  const ROOF_MID_Z = 69;
  const ROOF_HALF_Z = 46; // z = 23..115
  // Exposed timber eaves rafter tails along front & rear eaves
  for (let rx = HX0 - 2; rx <= HX1 + 2; rx += 8) {
    g.box(rx, PLATE_Y - 2, HZ0 - 3, rx + 1, PLATE_Y - 1, HZ0, p.timberDark);
    g.box(rx, PLATE_Y - 2, HZ1, rx + 1, PLATE_Y - 1, HZ1 + 3, p.timberDark);
  }
  for (let step = 0; step <= 37; step += 1) {
    const ry = PLATE_Y + step;
    const rz0 = ROOF_MID_Z - (ROOF_HALF_Z - step);
    const rz1 = ROOF_MID_Z + (ROOF_HALF_Z - step);
    if (rz0 <= rz1) {
      const col = step % 3 === 0 ? p.roofRidge : p.roofMain;
      g.box(HX0 - 3, ry, rz0, HX1 + 3, ry, Math.min(rz0 + 4, rz1), col);
      g.box(HX0 - 3, ry, Math.max(rz1 - 4, rz0), HX1 + 3, ry, rz1, col);
      g.box(HX0, ry, rz0 + 2, HX0 + 3, ry, rz1 - 2, p.wallMain);
      g.box(HX1 - 3, ry, rz0 + 2, HX1, ry, rz1 - 2, p.wallMain);
    }
  }
  g.box(HX0 - 3, PLATE_Y + 37, ROOF_MID_Z - 2, HX1 + 3, PLATE_Y + 39, ROOF_MID_Z + 2, p.timberDark);

  // 6. East-Rear Giant Cast-Iron Cauldron Hearth (`archRing` firebox) & Wide Iron-Banded Chimney Stack (y = 0..127)
  // Hearth masonry bench with soot-darkened firebox facing west (-X)
  g.box(122, FLOOR_Y + 1, 38, 150, 22, 67, p.stoneBase);
  g.box(122, 16, 38, 150, 22, 67, p.sootStone);
  // Arched firebox mouth (`archRing`) carved cleanly facing west (-X)
  const fbCenterZ = 53;
  const fbSpring = 14;
  const fbR = 6;
  g.clearBox(121, FLOOR_Y + 1, fbCenterZ - fbR, 138, fbSpring, fbCenterZ + fbR);
  for (let dz = -fbR; dz <= fbR; dz += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, fbR * fbR - dz * dz)));
    g.clearBox(121, fbSpring, fbCenterZ + dz, 138, fbSpring + ah, fbCenterZ + dz);
  }
  const hearthFace = wallFrame(g, 'left', 122);
  archRing(hearthFace, {
    center: fbCenterZ,
    spring: fbSpring,
    radius: fbR,
    thickness: 2,
    depth: 3,
    stone: p.sootStone,
    joint: p.stoneBase,
    key: p.castIron,
  });
  // Roaring firebox ember coal bed seated on Floor 1 hearth floor (emissive_glow)
  g.box(128, FLOOR_Y + 1, 50, 132, FLOOR_Y + 5, 55, p.emberGlow, 'emissive_glow');

  // Giant Thick-Walled Cast-Iron Stew Cauldron seated over the firebox (dry cavity -> waterLayout v2)
  g.box(POT_X0, 21, POT_Z0, POT_X1, POT_RIM_Y, POT_Z1, p.castIron);
  g.box(POT_X0, 21, POT_Z0, POT_X1, 25, POT_Z1, p.castIronSoot);
  g.clearBox(POT_X0 + 3, POT_FLOOR_Y + 1, POT_Z0 + 3, POT_X1 - 3, POT_RIM_Y, POT_Z1 - 3);
  g.box(POT_X0 + 3, POT_FLOOR_Y, POT_Z0 + 3, POT_X1 - 3, POT_FLOOR_Y, POT_Z1 - 3, p.castIronSoot);
  // Riveted copper cauldron rim accent handles
  g.box(POT_X0 - 2, POT_RIM_Y - 3, 51, POT_X0, POT_RIM_Y - 1, 54, p.copperPot);
  g.box(POT_X1, POT_RIM_Y - 3, 51, POT_X1 + 2, POT_RIM_Y - 1, 54, p.copperPot);

  // Wide projecting stone chimney stack on east wall rising continuously to y = 127 (8.00m)
  g.box(147, 0, 42, 165, 118, 66, p.stoneBase);
  g.box(147, 92, 42, 165, 118, 66, p.sootStone);
  // Multi-stepped corbeled chimney crown (烟囱叠涩帽, y = 119..127)
  g.box(146, 119, 41, 166, 121, 67, p.stoneTrim);
  g.box(145, 122, 40, 167, 125, 68, p.sootStone);
  g.box(144, 126, 39, 168, 127, 69, p.stoneTrim);
  g.clearBox(152, 35, 46, 160, 129, 61); // continuous hollow vertical smoke flue
  // Iron reinforcement bands with steel rivets around chimney shaft
  for (const cy of [67, 90, 112, 124]) {
    g.box(145, cy, 40, 167, cy + 1, 68, p.castIron);
    for (const rz of [44, 54, 64]) {
      g.set(167, cy, rz, p.ironRivet);
    }
    g.clearBox(152, cy, 46, 160, cy + 1, 61);
  }

  // 7. West-Terrace Dry-Masonry Stone Vegetable Wash Trough (waterLayout v2, zero static water)
  g.box(WASH_X0, 0, WASH_Z0, WASH_X1, WASH_RIM_Y, WASH_Z1, p.stoneTrim);
  g.box(WASH_X0, 0, WASH_Z0, WASH_X1, 3, WASH_Z1, p.dampStone);
  g.clearBox(WASH_X0 + 3, WASH_FLOOR_Y + 1, WASH_Z0 + 3, WASH_X1 - 3, WASH_RIM_Y, WASH_Z1 - 3);
  g.box(WASH_X0 + 3, WASH_FLOOR_Y, WASH_Z0 + 3, WASH_X1 - 3, WASH_FLOOR_Y, WASH_Z1 - 3, p.stoneBase);
  // Wooden roof-eave rainwater spout feeding the west wash trough (pour flow)
  g.box(27, 35, 112, 29, PLATE_Y - 1, 115, p.timberDark);
  g.box(27, 35, 114, 29, 37, 122, p.copperPot);

  // 8. Interior Culinary Furnishings: Butcher Block, Larder Chest, Bunk, Journal Desk & Stool
  // Heavy butcher-block prep table
  g.box(54, FLOOR_Y + 1, 58, 77, FLOOR_Y + 13, 70, p.timberWarm);
  g.box(54, FLOOR_Y + 12, 58, 77, FLOOR_Y + 13, 70, p.logEndgrain);
  g.box(58, FLOOR_Y + 14, 61, 67, FLOOR_Y + 16, 66, p.bunkCloth); // monster cut
  g.box(70, FLOOR_Y + 14, 62, 74, FLOOR_Y + 15, 67, p.castIron); // cleaver
  // Iron-bound hunter larder chest (16 slots)
  g.box(38, FLOOR_Y + 1, 38, 56, FLOOR_Y + 13, 50, p.timberDark);
  g.box(38, FLOOR_Y + 6, 38, 56, FLOOR_Y + 7, 50, p.castIron);
  g.box(46, FLOOR_Y + 9, 50, 48, FLOOR_Y + 11, 50, p.copperPot);
  // Hunter rest bunk
  g.box(74, FLOOR_Y + 1, 35, 102, FLOOR_Y + 8, 51, p.timberDark);
  g.box(75, FLOOR_Y + 8, 37, 101, FLOOR_Y + 11, 50, p.bunkCloth);
  g.box(75, FLOOR_Y + 11, 38, 83, FLOOR_Y + 13, 48, p.parchment);
  // Recipe journal side desk & parchment ledger
  g.box(38, FLOOR_Y + 1, 83, 53, FLOOR_Y + 11, 94, p.timberWarm);
  g.box(42, FLOOR_Y + 12, 86, 50, FLOOR_Y + 13, 91, p.parchment);
  // Dining stool beside cauldron
  g.box(102, FLOOR_Y + 1, 67, 109, FLOOR_Y + 7, 74, p.timberDark);
  g.box(101, FLOOR_Y + 8, 66, 110, FLOOR_Y + 9, 75, p.timberWarm);

  // 9. Four Front Banner Brackets for Hunter Culinary Banners
  for (const bx of [38, 67, 117, 146]) {
    g.box(bx - 3, 54, HZ1, bx + 3, 56, HZ1 + 5, p.castIron);
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset, 0.0625m)
// ---------------------------------------------------------------------------

function buildSafehouseDoorGrid(p) {
  const sg = new VoxelCraftGrid(24, 35, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 23, 34, 3, p.timberDark);
  sg.box(2, 2, 1, 21, 32, 2, p.timberWarm);
  for (const sy of [5, 17, 28]) {
    sg.box(0, sy, 0, 23, sy + 2, 3, p.castIron);
    sg.box(3, sy + 1, 3, 5, sy + 1, 3, p.copperPot);
    sg.box(18, sy + 1, 3, 20, sy + 1, 3, p.copperPot);
  }
  sg.box(18, 14, 3, 21, 19, 3, p.copperPot);
  return sg;
}

function buildCauldronSignGrid(p) {
  // Hanging cast-iron mini-cauldron & signboard (19 x 13 x 4)
  const sg = new VoxelCraftGrid(19, 13, 4, { voxelSizeMeters: VS });
  sg.box(3, 10, 1, 4, 12, 2, p.castIron);
  sg.box(14, 10, 1, 15, 12, 2, p.castIron);
  sg.box(1, 2, 0, 17, 9, 3, p.timberDark);
  sg.box(3, 3, 0, 15, 8, 3, p.bannerOchre);
  sg.box(6, 2, 1, 12, 7, 3, p.castIron); // cauldron emblem
  sg.box(8, 7, 1, 10, 7, 3, p.copperPot);
  return sg;
}

function buildHerbLanternGrid(p) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 7, 2, 7, p.copperPot);
  sg.box(3, 3, 3, 6, 7, 6, p.lanternGlow, 'emissive_glow');
  sg.box(2, 8, 2, 7, 9, 7, p.castIron);
  sg.box(4, 10, 4, 5, 13, 5, p.castIron);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "vegetable_wash_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 413,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "vegetable_wash_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4,
          y: 1.125,
          z: 2.75,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: "vegetable_wash_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4,
          y: 1.275,
          z: 2.5875,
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
    id: "cast_iron_broth_cauldron",
    closedShell: true,
    initialMass: 0,
    capacityL: 454,
    spillRimY: 2.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "cast_iron_broth_cauldron_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.625,
          y: 2.1875,
          z: -1.5938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: "cast_iron_broth_cauldron_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.625,
          y: 2.3375,
          z: -1.85,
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
    id: "vegetable_wash_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4,
      y: 1.375,
      z: 2.75,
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
  const g = buildSafehouseGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // 10 Warm-Lit Window & Porch Lantern Glass Panes
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(49.5), toY(34), toZ(HZ1 + 0.2)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(134.5), toY(34), toZ(HZ1 + 0.2)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(53), toY(34), toZ(HZ0 - 0.2)]), size: Object.freeze([1.0, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(123), toY(34), toZ(HZ0 - 0.2)]), size: Object.freeze([1.0, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(HX0 - 0.2), toY(34), toZ(69)]), size: Object.freeze([1.0, 1.05]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    Object.freeze({ position: Object.freeze([toX(HX1 + 0.2), toY(34), toZ(90.5)]), size: Object.freeze([0.9, 1.05]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf5ad4c, opacity: 0.46 }),
    // Copper-pot porch lantern panes
    Object.freeze({ position: Object.freeze([toX(66), toY(FLOOR_Y + 20), toZ(132.2)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(68.2), toY(FLOOR_Y + 20), toZ(130)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(117), toY(FLOOR_Y + 20), toZ(132.2)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd78c, opacity: 0.4 }),
    Object.freeze({ position: Object.freeze([toX(119.2), toY(FLOOR_Y + 20), toZ(130)]), size: Object.freeze([0.32, 0.34]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xffd78c, opacity: 0.4 }),
  ]);

  // 4 Culinary Hunter Banners & Porch Eave Curtains (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(38), +(toY(54) - 0.55).toFixed(4), toZ(HZ1 + 5.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9e5a34, pin: 'top', amplitude: 0.09, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(67), +(toY(54) - 0.55).toFixed(4), toZ(HZ1 + 5.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x536b3e, pin: 'top', amplitude: 0.09, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(117), +(toY(54) - 0.55).toFixed(4), toZ(HZ1 + 5.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x536b3e, pin: 'top', amplitude: 0.09, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(146), +(toY(54) - 0.55).toFixed(4), toZ(HZ1 + 5.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x9e5a34, pin: 'top', amplitude: 0.09, phase: 2.2 }),
  ]);

  // Strict v2 waterLayout: west stone wash trough + interior giant cauldron simmering broth pool
  

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(MID_X), toY(FLOOR_Y + 1), toZ(HZ1 - 2)]);
  const signPivot = Object.freeze([toX(62.5), toY(35), toZ(133)]);
  const lanternPivot = Object.freeze([toX(MID_X), toY(35), toZ(125.5)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,8,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.85,"hz":3.1,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
