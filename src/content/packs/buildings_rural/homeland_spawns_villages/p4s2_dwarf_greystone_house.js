/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_greystone_house.js
 * Phase 4 Wave P4B18 (Seat neon02) Building Asset Upgrade:
 * `c6_homeland_dwarf_greystone_house` - 灰岩矿屋 (Greystone Quarryman Dwelling).
 *
 * Copperanvil Mountain Dwarf Architecture & Interactive Upgrades:
 *  - Heavy dressed granite ashlar plinth grounded continuously at `y = 0` (`9.6m x 7.2m`,
 *    `VS = 0.1m`, front `+Z` portal), stepped corner buttress piers, bronze-riveted quoins,
 *    and a two-story stepped-gable granite dwelling with slate-slab roof and bronze ridge crest.
 *  - Walkable two-story interior linked by a continuous 6-connected stone-and-oak staircase:
 *    ground-floor quarryman hall with recessed stone hearth (`emissive_glow` 3x3x3 ember bed),
 *    dining/assay table, and 16-slot iron-bound miner's tool chest; upper-floor bunk room
 *    with timber plank floor and dual attic dormers (`10` transparent `glassPanes`).
 *  - Front timber-and-stone porch with octagonal-arched doorway crowned by a glowing dwarf
 *    geometric rune lintel (`emissive_rune` 4x2x2), flanking copper-caged gate lanterns
 *    (`emissive_glow` 3x3x3), 4 clan & guild banners (`clothParts`, `pin: 'top'`), and an
 *    east-flank dry-masonry rainwater & ore-wash stone trough (`waterLayout` v2 pool +
 *    bronze roof-spout `pour` flow, zero static water voxels).
 *  - Three separable kinetic sub-meshes (`localMinY = 0`, zero double-offset): operable
 *    iron-bound oak front door (`dwarf_house_front_door`, `actuator`+`rotate`), oscillating
 *    porch mining lantern (`dwarf_house_porch_lantern`), and rotating copper roof weathervane
 *    (`dwarf_house_vent_vane`).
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

export const entryId = 'c6_homeland_dwarf_greystone_house';

const OLD_VS = 0.1;
const VS = 0.0625; // 62.5mm unified Variant B greystone quarryman dwelling
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const W = 120;
const H = 104;
const D = 96;
const FINE_W = Math.round(W * SCALE); // 192
const FINE_H = Math.round(H * SCALE); // 166
const FINE_D = Math.round(D * SCALE); // 154

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, color, key) {
      this.box(x, y, z, x, y, z, color, key);
    },
  };
}

// Main two-story greystone house bounds
const HX0 = 18;
const HX1 = 101;
const HZ0 = 16;
const HZ1 = 68;
const MID_X = 60;

const FLOOR1_Y = 4; // 0.4m plinth top
const FLOOR2_Y = 34; // 3.4m second story floor
const PLATE_Y = 62; // 6.2m eave plate

// East-flank dry-masonry rainwater & ore-wash stone trough
const TROUGH_X0 = 84;
const TROUGH_X1 = 99;
const TROUGH_Z0 = 71;
const TROUGH_Z1 = 79;
const TROUGH_FLOOR_Y = 2;
const TROUGH_LEVEL_Y = 6;
const TROUGH_RIM_Y = 9;

const DOOR_NODE = 'dwarf_house_front_door';
const LANTERN_NODE = 'dwarf_house_porch_lantern';
const VANE_NODE = 'dwarf_house_vent_vane';

export const spec = Object.freeze({
  id: entryId,
  name: '灰岩矿屋',
  nameEn: 'Greystone Quarryman Dwelling',
  lore: '铜砧山麓矿工以厚花岗岩条石砌成的两层抗风石屋，阶梯山墙配青石板陡坡顶与青铜脊饰，门楣嵌发光矮人符文，前廊旁设石砌集雨洗矿槽与矿镐焦炭箱。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  zoneKey: 'dwarf_mining',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'homeland_spawn_dwelling',
  footprintM: Object.freeze([9.6, 7.2]),
  heightM: 9.4,
  voxelSizeMeters: VS,
  stories: 2,
  frontDir: '+Z',
  doorClearWidthM: 1.6,
  doorClearHeightM: 2.3,
  groundOffsetY: 0,
  style: 'copperanvil_dwarf_greystone',
  tags: Object.freeze(['homeland', 'dwarf', 'quarry', 'stonehouse', 'copperanvil']),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'battered_granite_two_story_facade_with_octagonal_rune_portal_timber_porch_and_twin_dormers',
    openings: Object.freeze(['front_rune_portal', 'ground_flank_windows', 'upper_story_windows', 'attic_dormers']),
    ornament: Object.freeze(['emissive_rune_lintel', 'bronze_corner_quoins', 'clan_banners', 'copper_gate_lanterns']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'buttressed_granite_ashlar_rear_wall_with_recessed_upper_windows_and_slate_eaves',
    openings: Object.freeze(['rear_upper_windows']),
    ornament: Object.freeze(['stepped_stone_buttresses', 'bronze_tie_plates']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'stepped_gable_west_wall_anchored_by_massive_granite_hearth_chimney_and_copper_cap',
    openings: Object.freeze(['chimney_flue_crown']),
    ornament: Object.freeze(['stepped_gable_parapet', 'granite_chimney_stack', 'copper_chimney_cap']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'stepped_gable_east_wall_with_recessed_casements_roof_downspout_and_ore_wash_trough',
    openings: Object.freeze(['east_ground_window', 'east_upper_window']),
    ornament: Object.freeze(['stepped_gable_parapet', 'bronze_downspout', 'dry_masonry_ore_wash_trough']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 2,
  clearHeadroomM: Object.freeze([2.8, 2.6]),
  zones: Object.freeze([
    Object.freeze({ id: 'ground_hearth_hall', floor: 0, purpose: 'quarryman_hearth_dining_and_tool_storage' }),
    Object.freeze({ id: 'upper_bunk_loft', floor: 1, purpose: 'miner_sleeping_quarters_and_assay_desk' }),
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
  style: 'copperanvil_quarryman_interior',
  furniture: Object.freeze([
    Object.freeze({ id: 'stone_hearth', kind: 'hearth', label: '花岗岩矿屋壁炉' }),
    Object.freeze({ id: 'miner_tool_chest', kind: 'chest', label: '铁箍矿镐工具箱' }),
    Object.freeze({ id: 'hearth_oak_bench', kind: 'bench', label: '炉边厚橡木长凳' }),
    Object.freeze({ id: 'upper_quarryman_bed', kind: 'bed', label: '二层矿工木床' }),
    Object.freeze({ id: 'mineral_assay_table', kind: 'table', label: '矿石标本检验案' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'miner_strongbox',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    makeSocket('front_iron_door', 'door', '铁箍橡木正门', [0.0, 0.5, 2.0], '+Z'),
    makeSocket('hearth_cooking_station', 'station', '花岗岩壁炉灶膛', [-3.4, 0.5, -0.6], '+X'),
    makeSocket('ore_wash_trough', 'water', '东侧石砌洗矿水槽', [3.2, 0.5, 2.8], '+Z'),
    makeSocket('miner_tool_chest', 'storage', '铁箍矿镐工具箱', [2.6, 0.5, -1.5], '+Z'),
    makeSocket('hearth_oak_bench', 'seat', '炉边厚橡木长凳', [-2.2, 0.5, -0.6], '-X'),
    makeSocket('upper_quarryman_bed', 'rest', '二层矿工木床', [-2.4, 3.5, -1.6], '+Z'),
    makeSocket('rune_lintel_inscription', 'text', '门楣矮人符文刻石', [0.0, 2.8, 2.2], '+Z'),
    makeSocket('mineral_assay_table', 'clue', '矿石标本检验案', [0.6, 0.5, -0.4], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.8, 0.5, 2.0]),
    range: 1.48,
    speed: 2.1,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0, 2.4, 3.0]),
    amplitude: 0.14,
    speed: 1.4,
    phase: 0.4,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 8.9, -0.5]),
    speed: 0.65,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_iron_door',
      kind: 'door',
      socket: 'front_iron_door',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 0.5, 2.0]),
    }),
    Object.freeze({
      id: 'hearth_cooking_station',
      kind: 'station',
      socket: 'hearth_cooking_station',
      domain: 'cooking',
      at: Object.freeze([-3.4, 0.5, -0.6]),
    }),
    Object.freeze({
      id: 'ore_wash_trough',
      kind: 'water',
      socket: 'ore_wash_trough',
      at: Object.freeze([3.2, 0.5, 2.8]),
    }),
    Object.freeze({
      id: 'miner_tool_chest',
      kind: 'storage',
      socket: 'miner_tool_chest',
      at: Object.freeze([2.6, 0.5, -1.5]),
      accepts: Object.freeze(['ore', 'tool', 'coal', 'ration']),
      slots: 16,
    }),
    Object.freeze({
      id: 'hearth_oak_bench',
      kind: 'seat',
      socket: 'hearth_oak_bench',
      at: Object.freeze([-2.2, 0.5, -0.6]),
    }),
    Object.freeze({
      id: 'upper_quarryman_bed',
      kind: 'rest',
      socket: 'upper_quarryman_bed',
      at: Object.freeze([-2.4, 3.5, -1.6]),
    }),
    Object.freeze({
      id: 'rune_lintel_inscription',
      kind: 'text',
      socket: 'rune_lintel_inscription',
      at: Object.freeze([0.0, 2.8, 2.2]),
    }),
    Object.freeze({
      id: 'mineral_assay_table',
      kind: 'clue',
      socket: 'mineral_assay_table',
      at: Object.freeze([0.6, 0.5, -0.4]),
    }),
  ]),
});

// ---------------------------------------------------------------------------
// Palette & Helpers
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Copperanvil greystone granite masonry
    graniteMain: paint('ashlar', 0x7c8288),
    graniteLight: paint('ashlar', 0x9aa0a6),
    graniteDark: paint('ashlar', 0x585e64),
    granitePlinth: paint('ashlar', 0x4b5157),
    sootStone: paint('ashlar', 0x3b3e42),

    // Heavy slate roof slabs
    slateMain: paint('tile', 0x3f4c59),
    slateDark: paint('tile', 0x2f3a45),

    // Smoked mountain oak timber & planks
    oakDark: paint('timber', 0x4f3521),
    oakWarm: paint('timber', 0x734e30),
    oakPlank: paint('timber', 0x875f3d),

    // Forged bronze, copper patina, wrought iron & coal
    bronze: paint('metal', 0xb8863c),
    copperPatina: paint('metal', 0x4d8274),
    ironDark: paint('metal', 0x292d33),
    coalBlack: paint('ashlar', 0x232528),
    oreAmber: paint('metal', 0xc97b2c),

    // Bedding textile & emissive cores
    woolIndigo: paint('plaster', 0x354d73),
    linenCream: paint('plaster', 0xd6cdb8),
    emberGlow: paint('plaster', 0xff9b3d),
    lanternGlow: paint('plaster', 0xffd678),
    runeCyan: paint('plaster', 0x6ce8ff),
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
// Main Dwarf Greystone House Sculptor
// ---------------------------------------------------------------------------

function buildHouseGrid(p) {
  const fg = grid(FINE_W, FINE_H, FINE_D, VS);
  const g = createScaledGrid(fg, SCALE);

  // 1. Continuous dressed granite plinth grounded at y = 0..4
  g.box(12, 0, 12, 107, 1, 83, p.granitePlinth);
  g.box(14, 2, 14, 105, FLOOR1_Y, 81, p.graniteDark);
  // Front stone approach steps (+Z)
  g.box(46, 0, 82, 73, 1, 85, p.graniteLight);
  g.box(48, 2, 80, 71, 3, 83, p.graniteLight);

  // 2. Main two-story greystone walls (4 voxels thick) & hollow walkable interior
  g.box(HX0, FLOOR1_Y + 1, HZ0, HX1, PLATE_Y, HZ1, p.graniteMain);
  g.clearBox(HX0 + 4, FLOOR1_Y + 1, HZ0 + 4, HX1 - 4, PLATE_Y - 1, HZ1 - 4);

  // Horizontal dressed stone belt course between Story 1 & Story 2 + top eave cornice
  g.box(HX0 - 1, FLOOR2_Y - 1, HZ0 - 1, HX1 + 1, FLOOR2_Y + 1, HZ1 + 1, p.graniteLight);
  g.clearBox(HX0, FLOOR2_Y - 1, HZ0, HX1, FLOOR2_Y + 1, HZ1);
  // Re-establish interior wall thickness along belt course
  g.box(HX0, FLOOR2_Y - 1, HZ0, HX1, FLOOR2_Y + 1, HZ0 + 3, p.graniteMain);
  g.box(HX0, FLOOR2_Y - 1, HZ1 - 3, HX1, FLOOR2_Y + 1, HZ1, p.graniteMain);
  g.box(HX0, FLOOR2_Y - 1, HZ0, HX0 + 3, FLOOR2_Y + 1, HZ1, p.graniteMain);
  g.box(HX1 - 3, FLOOR2_Y - 1, HZ0, HX1, FLOOR2_Y + 1, HZ1, p.graniteMain);

  // Second story oak timber plank floor (y = 33..34) with stairwell opening at north-east
  g.box(HX0 + 4, FLOOR2_Y - 1, HZ0 + 4, HX1 - 4, FLOOR2_Y, HZ1 - 4, p.oakPlank);
  // Exposed oak ceiling joists underneath floor 2
  for (let jx = HX0 + 8; jx <= HX1 - 8; jx += 8) {
    g.box(jx, FLOOR2_Y - 2, HZ0 + 4, jx + 1, FLOOR2_Y - 2, HZ1 - 4, p.oakDark);
  }
  // Open stairwell cutout on floor 2 (x = 64..95, z = 20..27)
  g.clearBox(64, FLOOR2_Y - 2, HZ0 + 4, 95, FLOOR2_Y, HZ0 + 11);

  // 3. Stepped Corner Buttress Piers & Bronze-Riveted Quoins
  const corners = [
    [HX0 - 2, HZ0 - 2],
    [HX1 - 3, HZ0 - 2],
    [HX0 - 2, HZ1 - 3],
    [HX1 - 3, HZ1 - 3],
  ];
  for (const [cx, cz] of corners) {
    g.box(cx, 0, cz, cx + 5, 22, cz + 5, p.graniteDark);
    g.box(cx + 1, 23, cz + 1, cx + 4, PLATE_Y, cz + 4, p.graniteLight);
    for (let qy = 8; qy <= PLATE_Y - 4; qy += 8) {
      g.box(cx, qy, cz, cx + 5, qy + 1, cz + 5, p.bronze);
      g.clearBox(cx + 2, qy, cz + 2, cx + 3, qy + 1, cz + 3);
    }
  }
  // Rear mid-wall buttress pier (-Z)
  g.box(MID_X - 3, 0, HZ0 - 3, MID_X + 3, 30, HZ0, p.graniteDark);
  g.box(MID_X - 2, 31, HZ0 - 2, MID_X + 2, PLATE_Y - 4, HZ0, p.graniteLight);

  // 4. Front Octagonal-Arched Portal (+Z) with Emissive Dwarf Rune Lintel
  // Clear doorway x = 52..67 (1.6m wide), y = 5..27 (2.3m tall), z = 65..68
  g.clearBox(52, FLOOR1_Y + 1, HZ1 - 3, 67, FLOOR1_Y + 23, HZ1);
  // Heavy beveled granite portal jambs & octagonal arch header
  g.box(49, FLOOR1_Y + 1, HZ1 - 2, 51, FLOOR1_Y + 25, HZ1 + 1, p.graniteLight);
  g.box(68, FLOOR1_Y + 1, HZ1 - 2, 70, FLOOR1_Y + 25, HZ1 + 1, p.graniteLight);
  g.box(49, FLOOR1_Y + 24, HZ1 - 2, 70, FLOOR1_Y + 28, HZ1 + 1, p.graniteDark);
  g.box(51, FLOOR1_Y + 24, HZ1 + 1, 68, FLOOR1_Y + 27, HZ1 + 1, p.bronze);
  // Glowing dwarf geometric rune inlay centered in portal lintel (6x2x2 emissive_rune, 6-connected)
  g.box(57, FLOOR1_Y + 25, HZ1, 62, FLOOR1_Y + 26, HZ1 + 1, p.runeCyan, 'emissive_rune');

  // 5. Front Timber-and-Stone Porch (+Z, x = 40..79, z = 69..80)
  // Twin stone-base oak pillars supporting pitched slate porch canopy
  for (const px of [42, 75]) {
    g.box(px, FLOOR1_Y + 1, 76, px + 3, FLOOR1_Y + 11, 79, p.graniteLight);
    g.box(px + 1, FLOOR1_Y + 12, 77, px + 2, FLOOR2_Y - 1, 78, p.oakDark);
    g.box(px, FLOOR1_Y + 11, 76, px + 3, FLOOR1_Y + 11, 79, p.bronze);
    g.box(px, FLOOR2_Y - 2, 76, px + 3, FLOOR2_Y - 1, 79, p.bronze);
  }
  // Porch timber tie beam & side brackets connecting back to main wall
  g.box(41, FLOOR2_Y - 1, 76, 79, FLOOR2_Y, 79, p.oakDark);
  g.box(42, FLOOR2_Y - 1, HZ1, 45, FLOOR2_Y, 76, p.oakDark);
  g.box(75, FLOOR2_Y - 1, HZ1, 78, FLOOR2_Y, 76, p.oakDark);
  // Pitched slate porch roof (y = 34..40)
  for (let step = 0; step <= 6; step += 1) {
    const pz = 80 - step * 2;
    const py = FLOOR2_Y + step;
    g.box(40, py, Math.max(HZ1, pz - 2), 80, py, Math.min(80, pz), step % 2 === 0 ? p.slateMain : p.slateDark);
  }
  g.box(40, FLOOR2_Y + 6, HZ1, 80, FLOOR2_Y + 6, HZ1 + 1, p.bronze);

  // Twin copper-caged gate lanterns mounted on porch pillar plinths (emissive_glow 3x3x3)
  for (const lx of [43, 76]) {
    const lz = 80;
    const ly = FLOOR1_Y + 12;
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly - 1, lz + 1, p.ironDark);
    g.box(lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, p.lanternGlow, 'emissive_glow');
    g.box(lx - 1, ly + 3, lz - 1, lx + 1, ly + 3, lz + 1, p.copperPatina);
    g.set(lx, ly + 4, lz, p.bronze);
  }

  // Porch-side ore crate & coal coke barrel on west front terrace (x = 20..36, z = 71..78)
  g.box(22, FLOOR1_Y + 1, 72, 29, FLOOR1_Y + 7, 77, p.oakWarm);
  g.box(22, FLOOR1_Y + 3, 72, 29, FLOOR1_Y + 3, 77, p.ironDark);
  g.box(24, FLOOR1_Y + 8, 73, 27, FLOOR1_Y + 9, 76, p.oreAmber);
  g.box(32, FLOOR1_Y + 1, 72, 36, FLOOR1_Y + 8, 76, p.oakDark);
  g.box(33, FLOOR1_Y + 8, 73, 35, FLOOR1_Y + 9, 75, p.coalBlack);

  // 6. East-Flank Dry-Masonry Rainwater & Ore-Wash Stone Trough (waterLayout v2, zero static water)
  g.box(TROUGH_X0, 0, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, p.graniteLight);
  g.clearBox(TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y, TROUGH_Z1 - 2);
  g.box(TROUGH_X0 + 2, TROUGH_FLOOR_Y, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_FLOOR_Y, TROUGH_Z1 - 2, p.graniteDark);
  // Bronze roof downspout pipe running down east front corner to feed trough pour flow
  g.box(91, FLOOR2_Y - 4, HZ1 + 1, 92, PLATE_Y, HZ1 + 2, p.copperPatina);
  g.box(91, FLOOR2_Y - 4, HZ1 + 1, 92, FLOOR2_Y - 3, TROUGH_Z0 + 3, p.bronze);

  // 7. Recessed Granite Windows on All 4 Facades (paired with glassPanes)
  const cutWindow = (x0, y0, z0, x1, y1, z1, sillAxis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (sillAxis === 'z') {
      const zFace = z1;
      g.box(x0 - 1, y0 - 1, zFace - 1, x1 + 1, y0 - 1, zFace + 1, p.graniteLight);
      g.box(x0 - 1, y1 + 1, zFace - 1, x1 + 1, y1 + 1, zFace + 1, p.bronze);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zFace, mx, y1, zFace, p.ironDark);
    } else if (sillAxis === '-z') {
      const zFace = z0;
      g.box(x0 - 1, y0 - 1, zFace - 1, x1 + 1, y0 - 1, zFace + 1, p.graniteLight);
      g.box(x0 - 1, y1 + 1, zFace - 1, x1 + 1, y1 + 1, zFace + 1, p.bronze);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zFace, mx, y1, zFace, p.ironDark);
    } else {
      const xFace = x1;
      g.box(xFace - 1, y0 - 1, z0 - 1, xFace + 1, y0 - 1, z1 + 1, p.graniteLight);
      g.box(xFace - 1, y1 + 1, z0 - 1, xFace + 1, y1 + 1, z1 + 1, p.bronze);
      const mz = Math.floor((z0 + z1) * 0.5);
      g.box(xFace, y0, mz, xFace, y1, mz, p.ironDark);
    }
  };

  // Front (+Z) windows: 2 ground floor, 2 second floor
  cutWindow(27, 13, HZ1 - 3, 35, 23, HZ1, 'z');
  cutWindow(84, 13, HZ1 - 3, 92, 23, HZ1, 'z');
  cutWindow(27, 43, HZ1 - 3, 35, 53, HZ1, 'z');
  cutWindow(84, 43, HZ1 - 3, 92, 53, HZ1, 'z');
  // Rear (-Z) windows: 2 second floor
  cutWindow(30, 43, HZ0, 38, 53, HZ0 + 3, '-z');
  cutWindow(81, 43, HZ0, 89, 53, HZ0 + 3, '-z');
  // East (+X) windows: 1 ground floor, 1 second floor
  cutWindow(HX1 - 3, 13, 37, HX1, 23, 45, 'x');
  cutWindow(HX1 - 3, 43, 37, HX1, 53, 45, 'x');

  // 8. Stepped-Gable Heavy Slate-Slab Roof (y = 62..88), Bronze Ridge & Twin Front Dormers
  const ROOF_HALF_Z = 27; // covers z = 15..69
  const ROOF_MID_Z = 42;
  for (let step = 0; step <= 26; step += 1) {
    const ry = PLATE_Y + step;
    const rz0 = ROOF_MID_Z - (ROOF_HALF_Z - step);
    const rz1 = ROOF_MID_Z + (ROOF_HALF_Z - step);
    if (rz0 <= rz1) {
      // Hollow attic under roof slopes, solid slate roof shell (2 voxels thick)
      g.box(HX0 - 1, ry, rz0, HX1 + 1, ry, Math.min(rz0 + 2, rz1), step % 2 === 0 ? p.slateMain : p.slateDark);
      g.box(HX0 - 1, ry, Math.max(rz1 - 2, rz0), HX1 + 1, ry, rz1, step % 2 === 0 ? p.slateMain : p.slateDark);
      // Solid stepped granite gable end walls at west (HX0..HX0+2) & east (HX1-2..HX1)
      g.box(HX0, ry, rz0 + 1, HX0 + 2, ry, rz1 - 1, p.graniteMain);
      g.box(HX1 - 2, ry, rz0 + 1, HX1, ry, rz1 - 1, p.graniteMain);
      // Stepped gable coping blocks every 4 voxels
      if (step % 4 === 0) {
        g.box(HX0 - 1, ry + 1, rz0, HX0 + 2, ry + 2, rz0 + 2, p.graniteLight);
        g.box(HX0 - 1, ry + 1, rz1 - 2, HX0 + 2, ry + 2, rz1, p.graniteLight);
        g.box(HX1 - 2, ry + 1, rz0, HX1 + 1, ry + 2, rz0 + 2, p.graniteLight);
        g.box(HX1 - 2, ry + 1, rz1 - 2, HX1 + 1, ry + 2, rz1, p.graniteLight);
      }
    }
  }
  // Bronze ridge spine & central weathervane pedestal
  g.box(HX0 - 1, PLATE_Y + 26, ROOF_MID_Z - 1, HX1 + 1, PLATE_Y + 27, ROOF_MID_Z + 1, p.bronze);
  g.box(MID_X - 1, PLATE_Y + 27, ROOF_MID_Z - 1, MID_X + 1, PLATE_Y + 28, ROOF_MID_Z + 1, p.copperPatina);

  // Twin front (+Z) attic dormers at x = 36..46 and x = 73..83
  for (const dx0 of [36, 73]) {
    const dx1 = dx0 + 10;
    g.box(dx0, PLATE_Y + 4, 58, dx1, PLATE_Y + 15, 67, p.graniteMain);
    g.clearBox(dx0 + 2, PLATE_Y + 6, 61, dx1 - 2, PLATE_Y + 13, 67);
    g.box(dx0 + 5, PLATE_Y + 6, 67, dx0 + 5, PLATE_Y + 13, 67, p.ironDark);
    g.box(dx0 - 1, PLATE_Y + 15, 57, dx1 + 1, PLATE_Y + 16, 68, p.slateDark);
    g.box(dx0 + 1, PLATE_Y + 17, 57, dx1 - 1, PLATE_Y + 18, 68, p.slateMain);
    g.box(dx0 + 3, PLATE_Y + 19, 57, dx1 - 3, PLATE_Y + 19, 68, p.bronze);
  }

  // 9. Massive West-Gable Granite Hearth & Chimney Stack (y = 0..92) + Ember Bed
  g.box(13, 0, 35, 24, 90, 49, p.graniteDark);
  g.box(14, 2, 36, 23, 88, 48, p.graniteMain);
  // Real hollow firebox opening facing interior (+X) on Floor 1
  g.clearBox(18, FLOOR1_Y + 1, 38, 24, FLOOR1_Y + 13, 46);
  g.box(17, FLOOR1_Y + 1, 38, 17, FLOOR1_Y + 13, 46, p.sootStone);
  g.box(22, FLOOR1_Y + 14, 37, 25, FLOOR1_Y + 16, 47, p.graniteLight); // stone mantle
  // 3x3x3 glowing ember coal bed seated directly on Floor 1 hearth floor (6-connected)
  g.box(19, FLOOR1_Y + 1, 40, 21, FLOOR1_Y + 3, 42, p.emberGlow, 'emissive_glow');
  // Copper chimney crown cap
  g.box(12, 90, 34, 25, 91, 50, p.graniteLight);
  g.box(14, 92, 36, 23, 93, 48, p.copperPatina);

  // 10. Walkable Interior Furnishings & Continuous 6-Connected Staircase
  // Continuous stone-and-oak staircase along north wall (x = 64..93, z = 20..26, y = 5..34)
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1_Y + 1 + i * 2;
    const sx0 = 64 + i * 2;
    const sx1 = Math.min(95, sx0 + 3);
    g.box(sx0, FLOOR1_Y + 1, 20, sx1, sy + 1, 26, i % 2 === 0 ? p.graniteLight : p.oakWarm);
  }
  // Staircase timber handrail on +Z edge
  g.box(64, FLOOR2_Y + 1, 28, 95, FLOOR2_Y + 9, 28, p.oakDark);

  // Floor 1 oak dining/assay table (x = 58..72, z = 37..46) & hearth bench (x = 34..39, z = 37..47)
  g.box(58, FLOOR1_Y + 1, 37, 60, FLOOR1_Y + 6, 39, p.oakDark);
  g.box(70, FLOOR1_Y + 1, 37, 72, FLOOR1_Y + 6, 39, p.oakDark);
  g.box(58, FLOOR1_Y + 1, 44, 60, FLOOR1_Y + 6, 46, p.oakDark);
  g.box(70, FLOOR1_Y + 1, 44, 72, FLOOR1_Y + 6, 46, p.oakDark);
  g.box(57, FLOOR1_Y + 7, 36, 73, FLOOR1_Y + 8, 47, p.oakWarm);
  g.box(63, FLOOR1_Y + 9, 40, 66, FLOOR1_Y + 10, 42, p.oreAmber); // mineral sample
  // Hearth bench
  g.box(34, FLOOR1_Y + 1, 37, 39, FLOOR1_Y + 4, 47, p.oakWarm);

  // Floor 1 iron-bound miner's tool chest (x = 80..91, z = 29..35)
  g.box(80, FLOOR1_Y + 1, 29, 91, FLOOR1_Y + 7, 35, p.oakDark);
  g.box(80, FLOOR1_Y + 4, 29, 91, FLOOR1_Y + 4, 35, p.ironDark);
  g.box(85, FLOOR1_Y + 5, 35, 86, FLOOR1_Y + 6, 35, p.bronze);

  // Floor 2 quarryman timber bed (x = 26..44, z = 22..34)
  g.box(26, FLOOR2_Y + 1, 22, 44, FLOOR2_Y + 5, 34, p.oakDark);
  g.box(27, FLOOR2_Y + 5, 23, 43, FLOOR2_Y + 7, 33, p.woolIndigo);
  g.box(27, FLOOR2_Y + 7, 24, 32, FLOOR2_Y + 8, 32, p.linenCream);

  // 11. Four Iron Banner Brackets on Front (+Z) Facade for Clan & Guild Cloth Banners
  for (const bx of [31, 45, 74, 88]) {
    const by = bx === 45 || bx === 74 ? FLOOR2_Y + 8 : FLOOR2_Y + 18;
    g.box(bx - 2, by, HZ1, bx + 2, by + 1, HZ1 + 3, p.ironDark);
  }

  // 12. Native 6.25cm ArchitecturalRelief & Quarryman Masonry Detailing
  const fHx0 = Math.round(HX0 * SCALE); // 29
  const fHx1 = Math.round((HX1 + 1) * SCALE) - 1; // 162
  const fHz0 = Math.round(HZ0 * SCALE); // 26
  const fHz1 = Math.round((HZ1 + 1) * SCALE) - 1; // 109
  const fMidX = Math.round(MID_X * SCALE); // 96
  const fFloor1 = Math.round(FLOOR1_Y * SCALE); // 6
  const fPlate = Math.round(PLATE_Y * SCALE); // 99

  const frontFrame = wallFrame(fg, 'front', fHz1);
  steppedPier(frontFrame, { center: fHx0 + 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: p.graniteDark, trim: p.bronze });
  steppedPier(frontFrame, { center: fHx1 - 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: p.graniteDark, trim: p.bronze });
  archRing(frontFrame, { center: fMidX, spring: 46, radius: 13, thickness: 3, depth: 3, stone: p.graniteLight, joint: p.graniteDark });

  const rearFrame = wallFrame(fg, 'rear', fHz0);
  steppedPier(rearFrame, { center: fHx0 + 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: p.graniteDark, trim: p.bronze });
  steppedPier(rearFrame, { center: fHx1 - 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: p.graniteDark, trim: p.bronze });
  archRing(rearFrame, { center: fMidX, spring: 46, radius: 10, thickness: 2, depth: 2, stone: p.graniteLight, joint: p.graniteDark });

  const westFrame = wallFrame(fg, 'left', fHx0);
  steppedPier(westFrame, { center: Math.round(42 * SCALE), base: fFloor1, spring: fPlate - 4, half: 4, stone: p.graniteDark, trim: p.copperPatina });
  archRing(westFrame, { center: Math.round(42 * SCALE), spring: 108, radius: 6, thickness: 2, depth: 2, stone: p.graniteLight, joint: p.graniteDark });

  const eastFrame = wallFrame(fg, 'right', fHx1);
  steppedPier(eastFrame, { center: fHz0 + 8, base: fFloor1, spring: fPlate - 4, half: 2, stone: p.graniteDark, trim: p.bronze });
  steppedPier(eastFrame, { center: fHz1 - 8, base: fFloor1, spring: fPlate - 4, half: 2, stone: p.graniteDark, trim: p.bronze });
  archRing(eastFrame, { center: Math.round(42 * SCALE), spring: 58, radius: 8, thickness: 2, depth: 2, stone: p.graniteLight, joint: p.graniteDark });

  // Fine 6.25cm bronze-accented granite eave dentils along Front & Rear cornices
  for (let fx = fHx0 + 4; fx <= fHx1 - 4; fx += 7) {
    fg.box(fx, fPlate - 2, fHz1 + 1, fx + 2, fPlate, fHz1 + 2, p.graniteLight);
    fg.box(fx, fPlate - 2, fHz0 - 2, fx + 2, fPlate, fHz0 - 1, p.graniteLight);
  }
  // Re-clear front rune portal passage
  g.clearBox(MID_X - 8, FLOOR1_Y + 1, HZ1 - 4, MID_X + 7, FLOOR1_Y + 23, HZ1 + 4);

  return fg;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildFrontDoorGrid(p) {
  const fsg = new VoxelCraftGrid(Math.round(16 * SCALE), Math.round(22 * SCALE), Math.round(3 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  sg.box(0, 0, 0, 15, 21, 2, p.oakDark);
  sg.box(1, 1, 1, 14, 20, 1, p.oakWarm);
  // Horizontal iron hinge straps & bronze studs
  for (const sy of [3, 10, 17]) {
    sg.box(0, sy, 0, 15, sy + 1, 2, p.ironDark);
    sg.box(2, sy, 2, 3, sy + 1, 2, p.bronze);
    sg.box(12, sy, 2, 13, sy + 1, 2, p.bronze);
  }
  // Forged bronze ring handle
  sg.box(12, 9, 2, 14, 12, 2, p.bronze);
  return fsg;
}

function buildPorchLanternGrid(p) {
  const fsg = new VoxelCraftGrid(Math.round(6 * SCALE), Math.round(9 * SCALE), Math.round(6 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  sg.box(1, 0, 1, 4, 1, 4, p.ironDark);
  sg.box(2, 2, 2, 3, 4, 3, p.lanternGlow, 'emissive_glow');
  sg.box(1, 5, 1, 4, 5, 4, p.copperPatina);
  sg.box(2, 6, 2, 3, 8, 3, p.ironDark);
  return fsg;
}

function buildWeathervaneGrid(p) {
  const fsg = new VoxelCraftGrid(Math.round(11 * SCALE), Math.round(10 * SCALE), Math.round(3 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  // Vertical spindle grounded at y = 0..9
  sg.box(5, 0, 1, 5, 9, 1, p.ironDark);
  sg.box(4, 0, 0, 6, 1, 2, p.bronze);
  // Horizontal copper pickaxe-arrow vane blade at y = 6..8
  sg.box(0, 7, 1, 10, 7, 1, p.copperPatina);
  sg.box(0, 6, 1, 2, 8, 1, p.bronze);
  sg.box(8, 6, 1, 9, 8, 1, p.bronze);
  return fsg;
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
    id: "dwarf_ore_wash_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 308,
    spillRimY: 0.9,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "dwarf_ore_wash_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.15,
          y: 0.9,
          z: 2.5938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.16,
      }),
      Object.freeze({
        id: "dwarf_ore_wash_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.15,
          y: 1.05,
          z: 2.5438,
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
    id: "dwarf_ore_wash_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.15,
      y: 1.15,
      z: 2.5938,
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
  const g = buildHouseGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx * SCALE - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy * SCALE - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz * SCALE - occ.cz) * VS).toFixed(4);

  // 10 Transparent Glass Panes across front, rear, east, and attic dormers
  const glassPanes = Object.freeze([
    // Front (+Z) ground & second floor
    Object.freeze({ position: Object.freeze([toX(31), toY(18), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9ebf7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(88), toY(18), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9ebf7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(31), toY(48), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9ebf7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(88), toY(48), toZ(HZ1 + 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9ebf7, opacity: 0.42 }),
    // Front (+Z) attic dormers
    Object.freeze({ position: Object.freeze([toX(41), toY(PLATE_Y + 9.5), toZ(67.1)]), size: Object.freeze([0.65, 0.75]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4ad, opacity: 0.44 }),
    Object.freeze({ position: Object.freeze([toX(78), toY(PLATE_Y + 9.5), toZ(67.1)]), size: Object.freeze([0.65, 0.75]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4ad, opacity: 0.44 }),
    // Rear (-Z) second floor
    Object.freeze({ position: Object.freeze([toX(34), toY(48), toZ(HZ0 - 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9ebf7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(85), toY(48), toZ(HZ0 - 0.1)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9ebf7, opacity: 0.42 }),
    // East (+X) ground & second floor
    Object.freeze({ position: Object.freeze([toX(HX1 + 0.1), toY(18), toZ(41)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xd9ebf7, opacity: 0.42 }),
    Object.freeze({ position: Object.freeze([toX(HX1 + 0.1), toY(48), toZ(41)]), size: Object.freeze([0.85, 1.05]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xd9ebf7, opacity: 0.42 }),
  ]);

  // 4 Dwarf Clan & Mining Guild Banners (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(31), +(toY(FLOOR2_Y + 18) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x324b73, pin: 'top', amplitude: 0.09, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(45), +(toY(FLOOR2_Y + 8) - 0.45).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.44, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f3426, pin: 'top', amplitude: 0.09, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(74), +(toY(FLOOR2_Y + 8) - 0.45).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.44, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f3426, pin: 'top', amplitude: 0.09, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(88), +(toY(FLOOR2_Y + 18) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x324b73, pin: 'top', amplitude: 0.09, phase: 2.2 }),
  ]);

  // Strict v2 waterLayout: dry-masonry rainwater & ore-wash stone trough + bronze spout pour flow
  

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorPivot = Object.freeze([toX(59.5), toY(FLOOR1_Y + 1), toZ(HZ1 - 1.5)]);
  const lanternPivot = Object.freeze([toX(MID_X), toY(FLOOR2_Y - 10), toZ(77.5)]);
  const vanePivot = Object.freeze([toX(MID_X), toY(PLATE_Y + 28), toZ(42)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: lanternPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.84,
    metalness: 0.25,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, buildFrontDoorGrid(p), doorPivot, lodLevel);
  const lanternNode = buildKineticSubNode(LANTERN_NODE, buildPorchLanternGrid(p), lanternPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, buildWeathervaneGrid(p), vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    lanternNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,9.375,7.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.9,"hz":3,"floorY":0,"ceiling":7.9688}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
