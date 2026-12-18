/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_duergar_quench_hammer_forge.js
 * Phase 4 Wave P4B21 (Seat neon03) Building Asset Upgrade:
 * `c7_homeb_duergar_quench_hammer_forge` - 淬火锻锤坊 (Duergar Quench-Hammer Forge).
 *
 * Dark-Basalt & Riveted-Iron Industrial Heavy Forge Upgrades:
 *  - Solid dark-basalt foundation plinth grounded continuously at `y = 0` (`10.6m x 8.4m`,
 *    `VS = 0.1m`, front `+Z` arched hot-forging bay) with stepped basalt corner buttresses,
 *    riveted iron structural straps, and a stepped-slate roof crowned by a ventilated
 *    clerestory monitor (`10` warm-lit `glassPanes`).
 *  - West roaring blast furnace (`emissive_glow` 4x3x4 molten coal bed) venting through a
 *    tall iron-banded basalt chimney stack (`9.2m` tall), flanked by a coal/coke bunker;
 *    center-front mechanical trip-hammer stanchion paired with a horned iron anvil bearing
 *    a glowing forged rune ingot (`emissive_rune` 2x2x2), and front portal crowned by a
 *    forged duergar rune lintel (`emissive_rune` 6x2x2).
 *  - Front-east large dry-masonry black-basalt quenching trough (`waterLayout` v2 pool +
 *    overhead iron quench-pipe `pour` flow; zero static water voxels), 4 rust-red forged
 *    guild banners (`clothParts`, `pin: 'top'`), twin iron-caged gate lanterns (`emissive_glow`),
 *    and 16-slot riveted iron ingot vault (`atomicSpec` v1, 8 ports).
 *  - Three separable kinetic sub-meshes (`localMinY = 0`, zero double-offset): rhythmic
 *    mechanical trip-hammer arm (`duergar_trip_hammer_arm`, `oscillate`), furnace bellows
 *    (`duergar_forge_bellows`, `oscillate`), and operable riveted-iron workshop gate
 *    (`duergar_forge_portcullis`, `actuator`+`rotate`).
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

export const entryId = 'c7_homeb_duergar_quench_hammer_forge';

const OLD_VS = 0.1;
const VS = 0.0625; // 62.5mm unified Variant B duergar basalt forge
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const W = 126;
const H = 98;
const D = 104;
const FINE_W = Math.round(W * SCALE); // 202
const FINE_H = Math.round(H * SCALE); // 157
const FINE_D = Math.round(D * SCALE); // 166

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

const HX0 = 18;
const HX1 = 107;
const HZ0 = 16;
const HZ1 = 74;
const MID_X = 63;

const FLOOR_Y = 4; // 0.4m basalt plinth top
const PLATE_Y = 46; // 4.6m main forge eave plate

// Front-east dry-masonry black-basalt quenching trough (waterLayout v2, zero static water)
const QUENCH_X0 = 76;
const QUENCH_X1 = 105;
const QUENCH_Z0 = 76;
const QUENCH_Z1 = 88;
const QUENCH_FLOOR_Y = 5;
const QUENCH_LEVEL_Y = 10.5;
const QUENCH_RIM_Y = 14;

const HAMMER_NODE = 'duergar_trip_hammer_arm';
const BELLOWS_NODE = 'duergar_forge_bellows';
const GATE_NODE = 'duergar_forge_portcullis';

export const spec = Object.freeze({
  id: entryId,
  name: '淬火锻锤坊',
  nameEn: 'Duergar Quench-Hammer Forge',
  lore: '带重型杠杆落锤架与玄武岩淬火水槽的深炉锻坊，灰矮人铁匠驱动鼓风炉膛与机械落锤锻造重甲，再浸入冷水槽腾起白雾，屋脊设透气天窗并悬铁铸锻坊旗帜。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  homelandGroup: 'duergar_deepforge',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'duergar_quench_hammer_forge',
  footprintM: Object.freeze([10.6, 8.4]),
  heightM: 9.2,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.6,
  doorClearHeightM: 2.6,
  groundOffsetY: 0,
  style: 'duergar_basalt_industrial_forge',
  tags: Object.freeze(['buildings_rural', 'homeland', 'duergar', 'forge', 'quench_hammer', 'leasable']),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'arched_basalt_hot_forging_portal_with_rune_lintel_quench_trough_and_monitor_roof',
    openings: Object.freeze(['front_forge_portal', 'front_grated_windows', 'clerestory_monitor_windows']),
    ornament: Object.freeze(['emissive_rune_lintel', 'iron_gate_lanterns', 'basalt_quench_trough', 'forge_banners']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'buttressed_dark_basalt_wall_with_riveted_iron_straps_and_grated_service_windows',
    openings: Object.freeze(['rear_grated_windows']),
    ornament: Object.freeze(['stepped_basalt_buttresses', 'riveted_iron_bands']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'massive_blast_furnace_hood_tall_iron_banded_chimney_stack_and_coke_bunker',
    openings: Object.freeze(['chimney_flue_crown', 'west_grated_window']),
    ornament: Object.freeze(['iron_banded_chimney', 'coal_coke_bunker', 'blast_bellows']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_basalt_forge_wall_with_quench_water_supply_pipe_tool_rack_and_grated_window',
    openings: Object.freeze(['east_grated_window']),
    ornament: Object.freeze(['overhead_quench_pipe', 'hanging_forge_tools']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([4.0]),
  zones: Object.freeze([
    Object.freeze({ id: 'hot_forging_hammer_floor', floor: 0, purpose: 'trip_hammer_anvil_and_blast_furnace_workfloor' }),
    Object.freeze({ id: 'east_ingot_vault_bay', floor: 0, purpose: 'refined_ingot_storage_and_tool_maintenance' }),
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
  style: 'duergar_heavy_forge_workshop',
  furniture: Object.freeze([
    Object.freeze({ id: 'horned_rune_anvil', kind: 'anvil', label: '符文重铁砧' }),
    Object.freeze({ id: 'blast_furnace', kind: 'furnace', label: '深炉鼓风熔铁炉' }),
    Object.freeze({ id: 'basalt_quench_trough', kind: 'basin', label: '黑玄武岩淬火槽' }),
    Object.freeze({ id: 'duergar_ingot_vault', kind: 'chest', label: '铆铁钢锭保险箱' }),
    Object.freeze({ id: 'smith_iron_stool', kind: 'stool', label: '锻匠铁箍木凳' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'duergar_ingot_vault',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    makeSocket('forge_iron_gate', 'door', '铆铁锻坊大门', [-0.5, 0.5, 2.2], '+Z'),
    makeSocket('rune_anvil_station', 'station', '符文重铁砧锻台', [0.0, 0.5, 0.2], '+Z'),
    makeSocket('blast_furnace_smelter', 'station', '西侧深炉熔铁炉', [-3.4, 0.5, -0.4], '+X'),
    makeSocket('basalt_quench_trough', 'water', '前东侧玄武岩淬火槽', [2.8, 0.5, 3.0], '+Z'),
    makeSocket('duergar_ingot_vault', 'storage', '铆铁钢锭保险箱', [3.2, 0.5, -2.0], '+Z'),
    makeSocket('smith_iron_stool', 'seat', '锻匠铁箍木凳', [1.4, 0.5, -0.6], '-X'),
    makeSocket('forge_order_slate', 'text', '重甲锻造委托石板', [-2.2, 1.5, 2.4], '+Z'),
    makeSocket('trip_hammer_lever', 'control', '机械落锤制动拉杆', [-1.4, 0.5, 0.2], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HAMMER_NODE,
    node: HAMMER_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-0.8, 1.8, -0.2]),
    amplitude: 0.24,
    speed: 2.2,
    phase: 0.0,
  }),
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-3.2, 1.2, 1.2]),
    amplitude: 0.16,
    speed: 1.8,
    phase: 0.8,
  }),
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.5, 0.5, 2.1]),
    range: 1.48,
    speed: 1.9,
    defaultState: 'closed',
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'forge_iron_gate',
      kind: 'door',
      socket: 'forge_iron_gate',
      node: GATE_NODE,
      at: Object.freeze([-0.5, 0.5, 2.2]),
    }),
    Object.freeze({
      id: 'rune_anvil_station',
      kind: 'station',
      socket: 'rune_anvil_station',
      domain: 'smithing',
      at: Object.freeze([0.0, 0.5, 0.2]),
    }),
    Object.freeze({
      id: 'blast_furnace_smelter',
      kind: 'station',
      socket: 'blast_furnace_smelter',
      domain: 'smelting',
      at: Object.freeze([-3.4, 0.5, -0.4]),
    }),
    Object.freeze({
      id: 'basalt_quench_trough',
      kind: 'water',
      socket: 'basalt_quench_trough',
      at: Object.freeze([2.8, 0.5, 3.0]),
    }),
    Object.freeze({
      id: 'duergar_ingot_vault',
      kind: 'storage',
      socket: 'duergar_ingot_vault',
      at: Object.freeze([3.2, 0.5, -2.0]),
      accepts: Object.freeze(['ingot', 'ore', 'coal', 'armor']),
      slots: 16,
    }),
    Object.freeze({
      id: 'smith_iron_stool',
      kind: 'seat',
      socket: 'smith_iron_stool',
      at: Object.freeze([1.4, 0.5, -0.6]),
    }),
    Object.freeze({
      id: 'forge_order_slate',
      kind: 'text',
      socket: 'forge_order_slate',
      at: Object.freeze([-2.2, 1.5, 2.4]),
    }),
    Object.freeze({
      id: 'trip_hammer_lever',
      kind: 'control',
      socket: 'trip_hammer_lever',
      node: HAMMER_NODE,
      at: Object.freeze([-1.4, 0.5, 0.2]),
    }),
  ]),
});

// ---------------------------------------------------------------------------
// Palette & Helpers
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Duergar deep-basalt & soot-stained industrial masonry
    basaltBase: paint('ashlar', 0x303136),
    basaltDark: paint('ashlar', 0x222328),
    basaltWall: paint('ashlar', 0x4c4f57),
    basaltQuoin: paint('ashlar', 0x5c5f69),
    floorTileA: paint('ashlar', 0x545761),
    floorTileB: paint('ashlar', 0x3e4047),

    // Stepped slate roof & charred oak timber
    slateRoof: paint('tile', 0x363940),
    slateDark: paint('tile', 0x272a30),
    oakChar: paint('timber', 0x5c422c),
    oakBeam: paint('timber', 0x7a593c),

    // Riveted iron, forged steel, bronze & rust-red forge trim
    ironDark: paint('metal', 0x24272d),
    steelBright: paint('metal', 0xb8c2cc),
    bronzeRivet: paint('metal', 0xb37f3b),
    forgeRust: paint('plaster', 0x8f3e24),
    cokeBlack: paint('ashlar', 0x1b1c20),

    // Molten furnace glow & duergar forge-rune emissives
    moltenGlow: paint('plaster', 0xff7b24),
    lanternGlow: paint('plaster', 0xff9e38),
    runeEmber: paint('plaster', 0xff5a2a),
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
// Main Duergar Quench-Hammer Forge Sculptor
// ---------------------------------------------------------------------------

function buildForgeGrid(p) {
  const fg = grid(FINE_W, FINE_H, FINE_D, VS);
  const g = createScaledGrid(fg, SCALE);

  // 1. Solid dark-basalt foundation plinth grounded at y = 0..4
  g.box(10, 0, 10, 115, 2, 93, p.basaltDark);
  g.box(12, 3, 12, 113, FLOOR_Y, 91, p.basaltBase);
  // Checkered basalt interior flagstone floor
  for (let x = HX0 + 4; x <= HX1 - 4; x += 6) {
    for (let z = HZ0 + 4; z <= HZ1 - 4; z += 6) {
      const col = ((x + z) / 6) % 2 === 0 ? p.floorTileA : p.floorTileB;
      g.box(x, FLOOR_Y, z, Math.min(HX1 - 4, x + 5), FLOOR_Y, Math.min(HZ1 - 4, z + 5), col);
    }
  }
  // Front basalt approach slabs (+Z)
  g.box(42, 0, 92, 83, 1, 95, p.basaltQuoin);
  g.box(44, 2, 90, 81, 3, 93, p.basaltQuoin);

  // 2. Main Industrial Basalt Forge Hall (x = 18..107, z = 16..74, y = 5..46)
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, PLATE_Y, HZ1, p.basaltWall);
  g.clearBox(HX0 + 4, FLOOR_Y + 1, HZ0 + 4, HX1 - 4, PLATE_Y - 1, HZ1 - 4);
  // Riveted iron exterior structural bands
  for (const by of [16, 30, 44]) {
    g.box(HX0 - 1, by, HZ0 - 1, HX1 + 1, by + 1, HZ0, p.ironDark);
    g.box(HX0 - 1, by, HZ1, HX1 + 1, by + 1, HZ1 + 1, p.ironDark);
    g.box(HX0 - 1, by, HZ0 - 1, HX0, by + 1, HZ1 + 1, p.ironDark);
    g.box(HX1, by, HZ0 - 1, HX1 + 1, by + 1, HZ1 + 1, p.ironDark);
  }

  // Stepped corner basalt buttress piers with bronze rivets
  const corners = [
    [HX0 - 2, HZ0 - 2],
    [HX1 - 3, HZ0 - 2],
    [HX0 - 2, HZ1 - 3],
    [HX1 - 3, HZ1 - 3],
  ];
  for (const [cx, cz] of corners) {
    g.box(cx, 0, cz, cx + 5, 22, cz + 5, p.basaltBase);
    g.box(cx + 1, 23, cz + 1, cx + 4, PLATE_Y, cz + 4, p.basaltQuoin);
    for (const ry of [10, 22, 36]) {
      g.box(cx, ry, cz, cx + 5, ry + 1, cz + 5, p.ironDark);
      g.set(cx, ry, cz, p.bronzeRivet);
      g.set(cx + 5, ry, cz + 5, p.bronzeRivet);
    }
  }
  // Rear central buttress pier (-Z)
  g.box(MID_X - 3, 0, HZ0 - 3, MID_X + 3, 28, HZ0, p.basaltBase);
  g.box(MID_X - 2, 29, HZ0 - 2, MID_X + 2, PLATE_Y - 2, HZ0, p.basaltQuoin);

  // 3. Front (+Z) Wide Arched Hot-Forging Portal with Emissive Duergar Rune Lintel
  // Clear opening x = 50..75 (2.6m wide), y = 5..30 (2.6m tall)
  g.clearBox(50, FLOOR_Y + 1, HZ1 - 3, 75, FLOOR_Y + 26, HZ1 + 1);
  // Riveted iron & basalt portal jambs + arched heavy lintel
  g.box(46, FLOOR_Y + 1, HZ1 - 2, 49, FLOOR_Y + 28, HZ1 + 2, p.basaltQuoin);
  g.box(76, FLOOR_Y + 1, HZ1 - 2, 79, FLOOR_Y + 28, HZ1 + 2, p.basaltQuoin);
  g.box(46, FLOOR_Y + 27, HZ1 - 2, 79, FLOOR_Y + 32, HZ1 + 2, p.ironDark);
  g.box(48, FLOOR_Y + 28, HZ1 + 2, 77, FLOOR_Y + 31, HZ1 + 2, p.basaltQuoin);
  // Glowing forged duergar rune inlay in portal lintel (6x2x2 emissive_rune, 6-connected)
  g.box(60, FLOOR_Y + 29, HZ1 + 1, 65, FLOOR_Y + 30, HZ1 + 2, p.runeEmber, 'emissive_rune');

  // Twin iron-caged furnace gate lanterns flanking the front portal (emissive_glow 3x3x3)
  for (const lx of [47, 78]) {
    const lz = HZ1 + 3;
    const ly = 24;
    g.box(lx - 1, ly - 1, HZ1 + 1, lx + 1, ly - 1, lz + 1, p.ironDark);
    g.box(lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, p.lanternGlow, 'emissive_glow');
    g.box(lx - 1, ly + 3, lz - 1, lx + 1, ly + 3, lz + 1, p.ironDark);
    g.set(lx, ly + 4, lz, p.bronzeRivet);
  }

  // Forge commission order slate on front-west wall
  g.box(38, 15, HZ1 + 1, 44, 24, HZ1 + 1, p.ironDark);
  g.box(39, 16, HZ1 + 1, 43, 23, HZ1 + 1, p.basaltQuoin);

  // 4. Grated Industrial Forge Windows on Front, Rear, West & East Facades (paired with glassPanes)
  const cutGratedWindow = (x0, y0, z0, x1, y1, z1, axis) => {
    g.clearBox(x0, y0, z0, x1, y1, z1);
    if (axis === 'z' || axis === '-z') {
      const zf = axis === 'z' ? z1 : z0;
      g.box(x0 - 1, y0 - 1, zf - 1, x1 + 1, y0 - 1, zf + 1, p.basaltQuoin);
      g.box(x0 - 1, y1 + 1, zf - 1, x1 + 1, y1 + 1, zf + 1, p.ironDark);
      const mx = Math.floor((x0 + x1) * 0.5);
      g.box(mx, y0, zf, mx, y1, zf, p.ironDark);
    } else {
      const xf = axis === 'x' ? x1 : x0;
      g.box(xf - 1, y0 - 1, z0 - 1, xf + 1, y0 - 1, z1 + 1, p.basaltQuoin);
      g.box(xf - 1, y1 + 1, z0 - 1, xf + 1, y1 + 1, z1 + 1, p.ironDark);
      const mz = Math.floor((z0 + z1) * 0.5);
      g.box(xf, y0, mz, xf, y1, mz, p.ironDark);
    }
  };
  cutGratedWindow(26, 18, HZ1 - 3, 35, 29, HZ1, 'z');
  cutGratedWindow(90, 18, HZ1 - 3, 99, 29, HZ1, 'z');
  cutGratedWindow(30, 18, HZ0, 40, 29, HZ0 + 3, '-z');
  cutGratedWindow(85, 18, HZ0, 95, 29, HZ0 + 3, '-z');
  cutGratedWindow(HX0, 18, 22, HX0 + 3, 29, 30, '-x');
  cutGratedWindow(HX1 - 3, 18, 38, HX1, 29, 48, 'x');

  // 5. Stepped-Slate Industrial Roof (y = 46..64) + Ventilated Clerestory Monitor Ridge (y = 62..72)
  const ROOF_MID_Z = 45;
  const ROOF_HALF_Z = 30; // z = 15..75
  for (let step = 0; step <= 21; step += 1) {
    const ry = PLATE_Y + step;
    const rz0 = ROOF_MID_Z - (ROOF_HALF_Z - step);
    const rz1 = ROOF_MID_Z + (ROOF_HALF_Z - step);
    if (rz0 <= rz1) {
      const col = step % 2 === 0 ? p.slateRoof : p.slateDark;
      g.box(HX0 - 2, ry, rz0, HX1 + 2, ry, Math.min(rz0 + 3, rz1), col);
      g.box(HX0 - 2, ry, Math.max(rz1 - 3, rz0), HX1 + 2, ry, rz1, col);
      // Solid basalt gable infill at west & east ends
      g.box(HX0, ry, rz0 + 1, HX0 + 2, ry, rz1 - 1, p.basaltWall);
      g.box(HX1 - 2, ry, rz0 + 1, HX1, ry, rz1 - 1, p.basaltWall);
    }
  }
  // Ventilated clerestory monitor sitting directly on the roof ridge (x = 34..91, z = 38..52, y = 62..72)
  g.box(34, 62, 36, 91, 69, 54, p.ironDark);
  g.clearBox(36, 63, 38, 89, 68, 52);
  // Clerestory monitor window cutouts on +Z and -Z faces (2 bays per side)
  for (const mx0 of [42, 70]) {
    g.clearBox(mx0, 64, 52, mx0 + 12, 67, 54);
    g.clearBox(mx0, 64, 36, mx0 + 12, 67, 38);
  }
  // Monitor stepped slate cap
  g.box(32, 69, 36, 93, 70, 54, p.slateRoof);
  g.box(34, 71, 39, 91, 71, 51, p.slateDark);
  g.box(36, 72, 43, 89, 72, 47, p.bronzeRivet);

  // 6. West (-X) Roaring Blast Furnace, Molten Coal Bed, Tall Iron-Banded Chimney & Coke Bunker
  g.box(12, 0, 34, 28, 36, 56, p.basaltBase);
  // Hollow firebox opening facing interior (+X)
  g.clearBox(18, FLOOR_Y + 1, 38, 28, FLOOR_Y + 15, 52);
  g.box(17, FLOOR_Y + 1, 38, 17, FLOOR_Y + 15, 52, p.cokeBlack);
  // 4x3x4 roaring molten furnace coal bed seated on firebox floor (emissive_glow, 6-connected)
  g.box(20, FLOOR_Y + 1, 43, 23, FLOOR_Y + 3, 46, p.moltenGlow, 'emissive_glow');
  // Tall iron-banded chimney shaft rising continuously to y = 92
  g.box(13, 36, 37, 25, 91, 53, p.basaltWall);
  g.clearBox(16, 36, 40, 22, 91, 50); // true hollow through-flue
  for (const cy of [46, 58, 70, 82, 90]) {
    g.box(12, cy, 36, 26, cy + 1, 54, p.ironDark);
    g.clearBox(16, cy, 40, 22, cy + 1, 50);
  }
  // Exterior west coal/coke bunker beside furnace
  g.box(12, FLOOR_Y + 1, 58, 20, FLOOR_Y + 8, 70, p.basaltQuoin);
  g.clearBox(13, FLOOR_Y + 3, 59, 19, FLOOR_Y + 8, 69);
  g.box(13, FLOOR_Y + 3, 59, 19, FLOOR_Y + 6, 69, p.cokeBlack);

  // 7. Interior Heavy Trip-Hammer Fulcrum Rig, Horned Rune Anvil, Ingot Vault & Smith Stool
  // Riveted-iron A-frame fulcrum stanchion (supports kinetic trip-hammer arm)
  g.box(44, FLOOR_Y + 1, 44, 50, FLOOR_Y + 17, 46, p.ironDark);
  g.box(44, FLOOR_Y + 1, 52, 50, FLOOR_Y + 17, 54, p.ironDark);
  g.box(45, FLOOR_Y + 14, 46, 49, FLOOR_Y + 16, 52, p.bronzeRivet);

  // Massive horned iron anvil on basalt anvil block + glowing forged rune ingot (emissive_rune 2x2x2)
  g.box(60, FLOOR_Y + 1, 45, 68, FLOOR_Y + 7, 53, p.basaltBase);
  g.box(61, FLOOR_Y + 8, 46, 67, FLOOR_Y + 11, 52, p.ironDark);
  g.box(59, FLOOR_Y + 10, 47, 69, FLOOR_Y + 11, 51, p.steelBright);
  g.box(63, FLOOR_Y + 12, 48, 64, FLOOR_Y + 13, 49, p.runeEmber, 'emissive_rune');

  // East-interior riveted iron ingot vault (16 slots) & smith's iron-banded stool
  g.box(88, FLOOR_Y + 1, 24, 101, FLOOR_Y + 9, 34, p.ironDark);
  g.box(89, FLOOR_Y + 5, 24, 100, FLOOR_Y + 5, 34, p.bronzeRivet);
  g.box(93, FLOOR_Y + 6, 34, 96, FLOOR_Y + 7, 34, p.steelBright);
  // Smith's stool
  g.box(74, FLOOR_Y + 1, 40, 78, FLOOR_Y + 4, 44, p.oakChar);
  g.box(73, FLOOR_Y + 5, 39, 79, FLOOR_Y + 5, 45, p.oakBeam);

  // 8. Front-East Dry-Masonry Black-Basalt Quenching Trough (waterLayout v2, zero static water)
  g.box(QUENCH_X0, 0, QUENCH_Z0, QUENCH_X1, QUENCH_RIM_Y, QUENCH_Z1, p.basaltBase);
  g.clearBox(QUENCH_X0 + 2, QUENCH_FLOOR_Y + 1, QUENCH_Z0 + 2, QUENCH_X1 - 2, QUENCH_RIM_Y, QUENCH_Z1 - 2);
  g.box(QUENCH_X0 + 2, QUENCH_FLOOR_Y, QUENCH_Z0 + 2, QUENCH_X1 - 2, QUENCH_FLOOR_Y, QUENCH_Z1 - 2, p.basaltDark);
  g.box(QUENCH_X0, QUENCH_RIM_Y, QUENCH_Z0, QUENCH_X1, QUENCH_RIM_Y, QUENCH_Z1, p.ironDark);
  g.clearBox(QUENCH_X0 + 2, QUENCH_RIM_Y, QUENCH_Z0 + 2, QUENCH_X1 - 2, QUENCH_RIM_Y, QUENCH_Z1 - 2);
  // Overhead iron quench-water supply pipe from east forge wall feeding the trough (pour flow)
  g.box(90, 26, 74, 92, 27, 82, p.ironDark);
  g.box(90, 22, 81, 92, 26, 82, p.bronzeRivet);

  // 9. Four Iron Banner Brackets on Front (+Z) Facade for Duergar Forge Guild Banners
  for (const bx of [23, 44, 81, 102]) {
    g.box(bx - 2, 37, HZ1, bx + 2, 38, HZ1 + 3, p.ironDark);
  }

  // 10. Native 6.25cm ArchitecturalRelief & Duergar Basalt/Copper Masonry Detailing
  const fHx0 = Math.round(HX0 * SCALE); // 29
  const fHx1 = Math.round((HX1 + 1) * SCALE) - 1; // 172
  const fHz0 = Math.round(HZ0 * SCALE); // 26
  const fHz1 = Math.round((HZ1 + 1) * SCALE) - 1; // 119
  const fMidX = Math.round(MID_X * SCALE); // 101
  const fFloor = Math.round(FLOOR_Y * SCALE); // 6
  const fPlate = Math.round(PLATE_Y * SCALE); // 74
  const tuffTrim = paint('ashlar', 0x6b605c);
  const forgedCopper = paint('metal', 0xb36d3e);

  const frontFrame = wallFrame(fg, 'front', fHz1);
  steppedPier(frontFrame, { center: fHx0 + 4, base: fFloor, spring: fPlate - 4, half: 3, stone: tuffTrim, trim: forgedCopper });
  steppedPier(frontFrame, { center: fHx1 - 4, base: fFloor, spring: fPlate - 4, half: 3, stone: tuffTrim, trim: forgedCopper });
  archRing(frontFrame, { center: fMidX, spring: 48, radius: 15, thickness: 3, depth: 3, stone: tuffTrim, joint: p.ironDark });

  const rearFrame = wallFrame(fg, 'rear', fHz0);
  steppedPier(rearFrame, { center: fHx0 + 4, base: fFloor, spring: fPlate - 4, half: 3, stone: tuffTrim, trim: forgedCopper });
  steppedPier(rearFrame, { center: fHx1 - 4, base: fFloor, spring: fPlate - 4, half: 3, stone: tuffTrim, trim: forgedCopper });
  archRing(rearFrame, { center: fMidX, spring: 42, radius: 11, thickness: 2, depth: 2, stone: tuffTrim, joint: p.ironDark });

  const westFrame = wallFrame(fg, 'left', fHx0);
  steppedPier(westFrame, { center: Math.round(45 * SCALE), base: fFloor, spring: fPlate - 4, half: 4, stone: tuffTrim, trim: forgedCopper });
  archRing(westFrame, { center: Math.round(45 * SCALE), spring: 84, radius: 6, thickness: 2, depth: 2, stone: tuffTrim, joint: p.ironDark });

  const eastFrame = wallFrame(fg, 'right', fHx1);
  steppedPier(eastFrame, { center: fHz0 + 8, base: fFloor, spring: fPlate - 4, half: 2, stone: tuffTrim, trim: forgedCopper });
  steppedPier(eastFrame, { center: fHz1 - 8, base: fFloor, spring: fPlate - 4, half: 2, stone: tuffTrim, trim: forgedCopper });
  archRing(eastFrame, { center: Math.round(45 * SCALE), spring: 44, radius: 9, thickness: 2, depth: 2, stone: tuffTrim, joint: p.ironDark });

  // Fine 6.25cm forged-copper eave corbel dentils along Front & Rear cornices
  for (let fx = fHx0 + 4; fx <= fHx1 - 4; fx += 7) {
    fg.box(fx, fPlate - 2, fHz1 + 1, fx + 2, fPlate, fHz1 + 2, forgedCopper);
    fg.box(fx, fPlate - 2, fHz0 - 2, fx + 2, fPlate, fHz0 - 1, forgedCopper);
  }
  // Re-clear front forge portal passage
  g.clearBox(MID_X - 13, FLOOR_Y + 1, HZ1 - 4, MID_X + 12, FLOOR_Y + 26, HZ1 + 4);

  return fg;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildTripHammerGrid(p) {
  // Heavy timber-and-iron mechanical trip-hammer lever arm + massive forged iron head (24 x 10 x 6)
  const fsg = new VoxelCraftGrid(Math.round(24 * SCALE), Math.round(10 * SCALE), Math.round(6 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  // Main horizontal oak lever beam (y = 3..5)
  sg.box(0, 3, 2, 20, 5, 3, p.oakBeam);
  // Fulcrum iron pivot collar near x = 4..7 (grounded to local y = 0..6)
  sg.box(4, 0, 1, 7, 6, 4, p.ironDark);
  sg.box(5, 2, 1, 6, 4, 4, p.bronzeRivet);
  // Massive forged iron hammer head at strike end (x = 17..23, y = 0..9)
  sg.box(17, 0, 0, 23, 9, 5, p.ironDark);
  sg.box(18, 0, 1, 22, 1, 4, p.steelBright);
  sg.box(18, 4, 0, 22, 5, 5, p.bronzeRivet);
  return fsg;
}

function buildForgeBellowsGrid(p) {
  // Heavy leather-and-iron blast furnace bellows leaf (14 x 8 x 10)
  const fsg = new VoxelCraftGrid(Math.round(14 * SCALE), Math.round(8 * SCALE), Math.round(10 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  sg.box(0, 0, 1, 13, 1, 8, p.oakChar);
  sg.box(1, 2, 2, 11, 5, 7, p.forgeRust);
  sg.box(0, 6, 1, 13, 7, 8, p.oakBeam);
  sg.box(0, 2, 4, 1, 4, 5, p.ironDark); // nozzle
  sg.box(12, 5, 4, 13, 7, 5, p.bronzeRivet); // handle
  return fsg;
}

function buildForgeGateGrid(p) {
  // Riveted-iron heavy workshop gate leaf (16 x 24 x 3)
  const fsg = new VoxelCraftGrid(Math.round(16 * SCALE), Math.round(24 * SCALE), Math.round(3 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  sg.box(0, 0, 0, 15, 23, 2, p.ironDark);
  sg.box(1, 1, 1, 14, 22, 1, p.basaltBase);
  for (const sy of [3, 11, 19]) {
    sg.box(0, sy, 0, 15, sy + 1, 2, p.steelBright);
    sg.box(2, sy, 2, 3, sy + 1, 2, p.bronzeRivet);
    sg.box(12, sy, 2, 13, sy + 1, 2, p.bronzeRivet);
  }
  sg.box(12, 10, 2, 14, 13, 2, p.bronzeRivet);
  return fsg;
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.72,
    metalness: 0.42,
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
    id: "duergar_basalt_quench_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1800,
    spillRimY: 1.4,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "duergar_basalt_quench_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.7375,
          y: 1.4,
          z: 2.8875,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.32,
      }),
      Object.freeze({
        id: "duergar_basalt_quench_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.7375,
          y: 1.55,
          z: 2.6375,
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
    id: "duergar_basalt_quench_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.7375,
      y: 1.65,
      z: 2.8875,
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
  const g = buildForgeGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx * SCALE - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy * SCALE - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz * SCALE - occ.cz) * VS).toFixed(4);

  // 10 Warm-Lit Forge & Clerestory Monitor Glass Panes
  const glassPanes = Object.freeze([
    // Front (+Z) grated forge windows
    Object.freeze({ position: Object.freeze([toX(30.5), toY(23.5), toZ(HZ1 + 0.1)]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf27d2e, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(94.5), toY(23.5), toZ(HZ1 + 0.1)]), size: Object.freeze([0.9, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf27d2e, opacity: 0.48 }),
    // Rear (-Z) grated forge windows
    Object.freeze({ position: Object.freeze([toX(35), toY(23.5), toZ(HZ0 - 0.1)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf27d2e, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(90), toY(23.5), toZ(HZ0 - 0.1)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xf27d2e, opacity: 0.48 }),
    // West (-X) & East (+X) grated forge windows
    Object.freeze({ position: Object.freeze([toX(HX0 - 0.1), toY(23.5), toZ(26)]), size: Object.freeze([0.85, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf27d2e, opacity: 0.48 }),
    Object.freeze({ position: Object.freeze([toX(HX1 + 0.1), toY(23.5), toZ(43)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]), tint: 0xf27d2e, opacity: 0.48 }),
    // Clerestory monitor windows (+Z & -Z)
    Object.freeze({ position: Object.freeze([toX(48), toY(65.5), toZ(52.1)]), size: Object.freeze([1.2, 0.35]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa03a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([toX(76), toY(65.5), toZ(52.1)]), size: Object.freeze([1.2, 0.35]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa03a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([toX(48), toY(65.5), toZ(37.9)]), size: Object.freeze([1.2, 0.35]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa03a, opacity: 0.5 }),
    Object.freeze({ position: Object.freeze([toX(76), toY(65.5), toZ(37.9)]), size: Object.freeze([1.2, 0.35]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa03a, opacity: 0.5 }),
  ]);

  // 4 Rust-Red & Ash-Grey Duergar Forge Guild Banners (`clothParts`, pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([toX(23), +(toY(37) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f3e24, pin: 'top', amplitude: 0.08, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([toX(44), +(toY(37) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x5c5f69, pin: 'top', amplitude: 0.08, phase: 0.8 }),
    Object.freeze({ position: Object.freeze([toX(81), +(toY(37) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x5c5f69, pin: 'top', amplitude: 0.08, phase: 1.5 }),
    Object.freeze({ position: Object.freeze([toX(102), +(toY(37) - 0.55).toFixed(4), toZ(HZ1 + 3.2)]), size: Object.freeze([0.48, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f3e24, pin: 'top', amplitude: 0.08, phase: 2.2 }),
  ]);

  // Strict v2 waterLayout: dry-masonry black-basalt quenching trough + overhead pipe pour flow
  

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const hammerPivot = Object.freeze([toX(54), toY(FLOOR_Y + 14), toZ(49)]);
  const bellowsPivot = Object.freeze([toX(32), toY(FLOOR_Y + 6), toZ(62)]);
  const gatePivot = Object.freeze([toX(58), toY(FLOOR_Y + 1), toZ(HZ1 - 1)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hammerPivot }),
    Object.freeze({ ...kineticParts[1], pivot: bellowsPivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.36,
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

  const hammerNode = buildKineticSubNode(HAMMER_NODE, buildTripHammerGrid(p), hammerPivot, lodLevel);
  const bellowsNode = buildKineticSubNode(BELLOWS_NODE, buildForgeBellowsGrid(p), bellowsPivot, lodLevel);
  const gateNode = buildKineticSubNode(GATE_NODE, buildForgeGateGrid(p), gatePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    hammerNode,
    bellowsNode,
    gateNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,9.25,8.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.25,"hz":3.45,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
