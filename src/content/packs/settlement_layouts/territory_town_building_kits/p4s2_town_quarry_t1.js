/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_quarry_t1.js
 * Phase 4 Wave P4B12 (Seat neon03) Building Asset Upgrade:
 * `c7_town_quarry_t1` - 露天采石站 / 采石石匠坊一阶 (Open-Cut Rubble Quarry Post T1).
 *
 * Industrial Masonry & Interactive Upgrades:
 *  - Grounded granite & packed-rubble quarry yard (`y = 0`, `11.0m x 7.2m x 7.8m`,
 *    VS = 0.1m, front +Z) combining a West open-cut stepped rock bench with an oak
 *    A-frame derrick crane, a central open-air stonecutting shed, and an East attached
 *    rough-stone mason's tool & chisel-tempering cabin.
 *  - West stepped quarry rock face with forged-iron splitting wedges, stacked rough
 *    granite blocks, and a heavy oak A-frame derrick boom suspending the separable
 *    kinetic `quarry_derrick_hoist_hook` (pulley sheave, chain & dressed ashlar block).
 *  - Central open-air cutting shed with a steep thatch-and-shingle gable roof, mason's
 *    banker bench, glowing coal brazier (`emissive_glow` >= 2x2x2), and canvas dust
 *    curtains (`clothParts`, `pin: 'top'`).
 *  - East rough-stone mason's cabin with `+Z` stepped-pier arched portal, operable
 *    `quarry_cabin_door_leaf` (`actuator`+`rotate`), 6 recessed glazed windows
 *    (`glassPanes`), chisel-tempering forge with true hollow vertical chimney flue,
 *    and South-East dry-masonry stone-cooling trough (`waterLayout` v2 pool + oak rain
 *    barrel `pour` flow, zero static water voxels).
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

export const entryId = 'c7_town_quarry_t1';

const VS = 0.1; // 0.10m per voxel
const W = 124;
const H = 84;
const D = 96;

const GRADE = 2;
const SHED_X0 = 34;
const CAB_X0 = 76;
const CAB_X1 = 112;
const BLD_Z0 = 18;
const BLD_Z1 = 68;
const CAB_CX = 94;
const PLATE = 38;
const RIDGE_Y = 58;

// South-East dry-masonry chisel-quenching & stone-cooling trough (zero static water voxels)
const POOL_X0 = 66;
const POOL_X1 = 80;
const POOL_Z0 = 74;
const POOL_Z1 = 82;
const POOL_FLOOR_Y = 3;
const POOL_LEVEL_Y = 6;
const POOL_RIM_Y = 8;

const DOOR_NODE = 'quarry_cabin_door_leaf';
const HOIST_NODE = 'quarry_derrick_hoist_hook';
const LANTERN_NODE = 'quarry_shed_work_lantern';

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 710,
  name: '露天采石站',
  nameEn: 'Open-Cut Rubble Quarry Post',
  lore: '依岩阶夯筑的露天采石站与石匠切石工棚，西侧立重木三角吊石架与楔裂岩台，中段为透风茅草板瓦切石廊与炭盆烤暖区，东侧接条石工具锻凿小屋及干砌淬冷石水槽。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_quarry_t1',
  footprintM: Object.freeze([11.0, 7.8]),
  heightM: 7.2,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.5,
  doorClearHeightM: 2.3,
  groundOffsetY: 0,
  style: 'frontier_open_cut_quarry_post',
  tags: Object.freeze(['territory_kit', 'stone_quarry', 'tier_1', 'masonry', 'production']),
  kit: Object.freeze({
    upgradeLineId: 'stone_quarry',
    tier: 1,
    maxTier: 3,
    prerequisiteId: null,
    buildCostGp: 95,
    timberUnits: 26,
    stoneUnits: 12,
    ironUnits: 6,
    residentBeds: 1,
    jobSlots: 2,
    jobRoleTag: 'quarry_mason',
    defenseRating: 6,
  }),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'west_derrick_crane_central_open_cutting_shed_and_east_arched_mason_cabin',
    openings: Object.freeze(['quarry_south_door', 'open_cutting_shed_south_bay', 'cabin_front_window_e']),
    ornament: Object.freeze(['a_frame_derrick_crane', 'stepped_stone_portal', 'mason_cooling_trough', 'canvas_dust_curtains']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'stepped_pier_windbreak_masonry_wall_with_rear_haul_door_and_forge_chimney',
    openings: Object.freeze(['quarry_north_door', 'cabin_rear_window_w', 'cabin_rear_window_e']),
    ornament: Object.freeze(['stepped_stone_buttresses', 'hollow_flue_forge_chimney', 'stacked_rubble_blocks']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'stepped_granite_quarry_bench_with_iron_wedges_and_derrick_backstay',
    openings: Object.freeze(['open_cutting_shed_west_bay']),
    ornament: Object.freeze(['stepped_rock_cut_bench', 'iron_splitting_wedges', 'timber_derrick_frame']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'rough_stone_mason_cabin_gable_with_recessed_windows_and_tool_canopy',
    openings: Object.freeze(['cabin_east_window_n', 'cabin_east_window_s']),
    ornament: Object.freeze(['stone_corner_quoins', 'oak_timber_eaves', 'hanging_work_lantern']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.4]),
  zones: Object.freeze([
    Object.freeze({ id: 'west_quarry_bench_and_derrick', floor: 0, purpose: 'rock_splitting_and_block_hoisting' }),
    Object.freeze({ id: 'central_stonecutting_shed', floor: 0, purpose: 'mason_banker_bench_and_ashlar_stacking' }),
    Object.freeze({ id: 'east_mason_tool_cabin', floor: 0, purpose: 'chisel_tempering_forge_and_tool_storage' }),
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
  style: 'frontier_quarry_masonry',
  interactionSockets: Object.freeze([
    makeSocket('quarry_south_door', 'door', '石匠工具屋正门', [3.2, 0.3, 2.2], '+Z'),
    makeSocket('quarry_north_door', 'door', '北侧运石后门', [3.2, 0.3, -2.8], '-Z'),
    makeSocket('mason_banker_bench', 'station', '石匠修整切石案', [-0.6, 0.3, 0.0], '+Z'),
    makeSocket('chisel_tempering_forge', 'station', '凿具淬火小铁炉', [3.8, 0.3, -1.8], '+Z'),
    makeSocket('mason_chisel_chest', 'storage', '钢凿楔子铁箍箱', [4.2, 0.3, 0.6], '-X'),
    makeSocket('cut_ashlar_stockpile', 'storage', '粗凿条石堆垛', [-1.8, 0.3, -1.6], '+Z'),
    makeSocket('derrick_hoist_winch', 'control', '三角吊石木架绞盘', [-3.6, 0.3, 1.4], '+Z'),
    makeSocket('mason_cooling_trough', 'water', '石匠冷却淬火石槽', [1.2, 0.3, 3.2], '+Z'),
  ]),
  storageProfile: Object.freeze({
    id: 'mason_chisel_chest',
    kind: 'quarry_chest',
    containerType: 'iron_bound_mason_chest',
    slots: 20,
    tags: Object.freeze(['iron_chisels', 'splitting_wedges', 'mallets', 'chalk_lines', 'rubble_stone', 'dressed_ashlar', 'flagstone_slabs']),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([2.6, 0.3, 2.2]),
    range: 1.45,
    speed: 1.7,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-3.8, 3.4, 1.6]),
    amplitude: 0.14,
    speed: 1.15,
    phase: 0.0,
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.4, 2.8, 2.2]),
    amplitude: 0.12,
    speed: 1.4,
    phase: 0.6,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'quarry_south_door', kind: 'door', socket: 'quarry_south_door', node: DOOR_NODE, at: Object.freeze([3.2, 0.3, 2.2]) }),
    Object.freeze({ id: 'quarry_north_door', kind: 'door', socket: 'quarry_north_door', at: Object.freeze([3.2, 0.3, -2.8]) }),
    Object.freeze({ id: 'mason_banker_bench', kind: 'station', socket: 'mason_banker_bench', domain: 'stonecutting', at: Object.freeze([-0.6, 0.3, 0.0]) }),
    Object.freeze({ id: 'chisel_tempering_forge', kind: 'station', socket: 'chisel_tempering_forge', domain: 'tool_tempering', at: Object.freeze([3.8, 0.3, -1.8]) }),
    Object.freeze({
      id: 'mason_chisel_chest',
      kind: 'storage',
      socket: 'mason_chisel_chest',
      at: Object.freeze([4.2, 0.3, 0.6]),
      slots: 12,
      accepts: Object.freeze(['iron_chisels', 'splitting_wedges', 'mallets', 'chalk_lines']),
    }),
    Object.freeze({
      id: 'cut_ashlar_stockpile',
      kind: 'storage',
      socket: 'cut_ashlar_stockpile',
      at: Object.freeze([-1.8, 0.3, -1.6]),
      slots: 8,
      accepts: Object.freeze(['rubble_stone', 'dressed_ashlar', 'flagstone_slabs']),
    }),
    Object.freeze({ id: 'derrick_hoist_winch', kind: 'control', socket: 'derrick_hoist_winch', node: HOIST_NODE, at: Object.freeze([-3.6, 0.3, 1.4]) }),
    Object.freeze({ id: 'mason_cooling_trough', kind: 'water', socket: 'mason_cooling_trough', at: Object.freeze([1.2, 0.3, 3.2]) }),
  ]),
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.width;
  const gy = g.dimY ?? g.height;
  const gz = g.dimZ ?? g.depth;
  let minX = gx, maxX = -1;
  let minY = gy, maxY = -1;
  let minZ = gz, maxZ = -1;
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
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
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

function addQuarryWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, sillCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 2;
    const z1 = wallCoord + 2;
    g.box(uStart - 1, yStart - 1, z0, uStart + widthU, yStart + heightY, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 2, yStart - 2, z0 - 1, uStart + widthU + 1, yStart - 1, z1 + 1, sillCol);
    g.box(uStart - 2, yStart + heightY, z0 - 1, uStart + widthU + 1, yStart + heightY + 1, z1 + 1, sillCol);
    const xm = Math.floor(uMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 2;
    const x1 = wallCoord + 2;
    g.box(x0, yStart - 1, uStart - 1, x1, yStart + heightY, uStart + widthU, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 2, uStart - 2, x1 + 1, yStart - 1, uStart + widthU + 1, sillCol);
    g.box(x0 - 1, yStart + heightY, uStart - 2, x1 + 1, yStart + heightY + 1, uStart + widthU + 1, sillCol);
    const zm = Math.floor(uMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated multi-surface quarry palette (16 distinct colors)
  const graniteDeep = paint('ashlar', 0x454b52);
  const graniteMid = paint('ashlar', 0x676f77);
  const graniteLight = paint('ashlar', 0x8b9299);
  const dressedAshlar = paint('ashlar', 0xb6b3a8);
  const gravelYard = paint('plaster', 0x7a766d);
  const stoneDust = paint('plaster', 0xc7c1b4);
  const oakDark = paint('timber', 0x3a281b);
  const oakBeam = paint('timber', 0x563d28);
  const oakPlank = paint('timber', 0x7c5b3e);
  const endGrain = paint('endgrain', 0xc8a472);
  const thatchGold = paint('thatch', 0xb7964d);
  const thatchShade = paint('thatch', 0x8a6d33);
  const slateShingle = paint('tile', 0x424e59);
  const ironDark = paint('metal', 0x242931);
  const ironSteel = paint('metal', 0x687482);
  const bronzeTrim = paint('metal', 0xb28a3d);

  // 1. Grounded Granite & Crushed-Gravel Quarry Yard (y = 0..GRADE=2, solid to y=0)
  g.box(8, 0, 12, 116, 1, 86, graniteDeep);
  g.box(8, GRADE, 12, 116, GRADE, 86, gravelYard);
  // Flagstone work floor inside central cutting shed & East mason's cabin
  g.box(SHED_X0, GRADE, BLD_Z0, CAB_X1, GRADE, BLD_Z1, graniteMid);
  for (let px = SHED_X0 + 4; px <= CAB_X1 - 4; px += 6) {
    g.box(px, GRADE, BLD_Z0 + 3, px + 3, GRADE, BLD_Z1 - 3, graniteLight);
  }

  // 2. West Open-Cut Stepped Granite Quarry Bench & Heavy Timber A-Frame Derrick Crane (x = 10..33)
  // Stepped rock-cut quarry ledges along West & NW edge (solidly seated on y = GRADE)
  g.box(10, GRADE + 1, 16, 28, GRADE + 6, 48, graniteDeep);
  g.box(10, GRADE + 7, 16, 22, GRADE + 13, 38, graniteMid);
  g.box(10, GRADE + 14, 16, 16, GRADE + 19, 30, graniteLight);
  // Forged-iron splitting wedges driven into top quarry ledge + rubble blocks
  for (const wz of [22, 26, 30]) {
    g.box(17, GRADE + 14, wz, 19, GRADE + 16, wz + 1, ironSteel);
  }
  g.box(14, GRADE + 1, 52, 24, GRADE + 6, 62, dressedAshlar);
  g.box(16, GRADE + 1, 66, 26, GRADE + 5, 74, graniteLight);
  // Heavy Oak A-Frame Derrick Crane + Cantilevered Jib Boom (6-connected!)
  // Base counterweight stone anchor & timber sill
  g.box(16, GRADE + 1, 46, 30, GRADE + 4, 52, graniteDeep);
  g.box(17, GRADE + 4, 47, 29, GRADE + 5, 51, oakDark);
  // Twin A-frame legs rising & converging to apex (x = 23, y = 44, z = 49)
  for (let h = 0; h <= 36; h += 1) {
    const t = h / 36;
    const lx = Math.round(18 + t * 5);
    const rx = Math.round(28 - t * 5);
    g.box(lx, GRADE + 5 + h, 48, lx + 1, GRADE + 6 + h, 50, oakBeam);
    g.box(rx - 1, GRADE + 5 + h, 48, rx, GRADE + 6 + h, 50, oakBeam);
  }
  // Back-stay diagonal strut anchored into NW rock bench (z = 34..49)
  for (let k = 0; k <= 16; k += 1) {
    const y = GRADE + 14 + Math.round(k * 1.6);
    const z = 34 + k;
    g.box(22, y, z, 24, y + 2, z + 1, oakDark);
  }
  // Forward cantilevered jib boom extending South to z = 63 (where kinetic hoist hook hangs!)
  g.box(22, 42, 48, 24, 44, 64, oakBeam);
  g.box(21, 41, 47, 25, 45, 51, ironDark);
  g.box(22, 41, 61, 24, 45, 64, ironSteel);
  // Hand-crank timber winch drum at derrick base
  g.box(19, GRADE + 8, 48, 27, GRADE + 10, 50, oakPlank);
  g.box(28, GRADE + 8, 48, 29, GRADE + 11, 50, ironDark);

  // 3. Central Open-Air Stonecutting Shed (x = 34..76, z = 18..68)
  // Solid North granite windbreak wall with steppedPier pilasters
  g.box(SHED_X0, GRADE + 1, BLD_Z0, CAB_X0, PLATE, BLD_Z0 + 3, graniteMid);
  const northStamp = wallFrame(g, 'rear', BLD_Z0, 0, 0);
  steppedPier(northStamp, {
    center: 44, base: GRADE, spring: GRADE + 20, half: 2,
    stone: graniteMid, trim: dressedAshlar,
  });
  steppedPier(northStamp, {
    center: 64, base: GRADE, spring: GRADE + 20, half: 2,
    stone: graniteMid, trim: dressedAshlar,
  });
  // Stone-shoed heavy oak posts along South open facade (z = BLD_Z1)
  for (const px of [SHED_X0 + 1, 54]) {
    g.box(px - 2, GRADE + 1, BLD_Z1 - 2, px + 2, GRADE + 6, BLD_Z1 + 2, dressedAshlar);
    g.box(px - 1, GRADE + 7, BLD_Z1 - 1, px + 1, PLATE, BLD_Z1 + 1, oakDark);
  }
  g.box(SHED_X0, PLATE - 2, BLD_Z1 - 1, CAB_X0, PLATE, BLD_Z1 + 1, oakBeam);
  g.box(SHED_X0, PLATE - 2, BLD_Z0, SHED_X0 + 2, PLATE, BLD_Z1, oakBeam);

  // Shed Interior: Mason's Banker Bench, Half-Dressed Ashlar Block, Ashlar Stack & Coal Brazier
  g.box(46, GRADE + 1, 42, 62, GRADE + 8, 50, oakBeam);
  g.box(45, GRADE + 8, 41, 63, GRADE + 9, 51, oakPlank);
  g.box(50, GRADE + 10, 44, 58, GRADE + 14, 48, dressedAshlar);
  g.box(47, GRADE + 10, 44, 49, GRADE + 11, 47, ironSteel);
  // Stepped dressed ashlar stockpile along North windbreak wall
  g.box(38, GRADE + 1, 24, 52, GRADE + 9, 32, dressedAshlar);
  g.box(40, GRADE + 10, 25, 50, GRADE + 14, 31, graniteLight);
  g.box(56, GRADE + 1, 24, 68, GRADE + 7, 32, graniteLight);
  // Warm Stonecutting Yard Coal Brazier (`emissive_glow` 3x3x3 seated in iron bowl!)
  g.box(64, GRADE + 1, 56, 68, GRADE + 5, 60, ironDark);
  g.box(65, GRADE + 6, 57, 67, GRADE + 8, 59, 0xff8c2e, 'emissive_glow');

  // 4. East Attached Rough-Stone Mason's Tool & Chisel-Tempering Cabin (x = 76..112, z = 18..68)
  g.box(CAB_X0, GRADE + 1, BLD_Z0, CAB_X1, PLATE, BLD_Z1, graniteLight);
  g.clearBox(CAB_X0 + 3, GRADE + 1, BLD_Z0 + 3, CAB_X1 - 3, PLATE - 1, BLD_Z1 - 3);
  // Corner dressed-ashlar quoins & oak eaves tie-beams
  for (const [qx, qz] of [[CAB_X0, BLD_Z0], [CAB_X1 - 3, BLD_Z0], [CAB_X0, BLD_Z1 - 3], [CAB_X1 - 3, BLD_Z1 - 3]]) {
    g.box(qx - 1, GRADE + 1, qz - 1, qx + 3, PLATE, qz + 3, dressedAshlar);
  }
  g.box(CAB_X0 - 1, PLATE - 2, BLD_Z0 - 1, CAB_X1 + 1, PLATE, BLD_Z1 + 1, oakDark);
  g.clearBox(CAB_X0 + 2, PLATE - 2, BLD_Z0 + 2, CAB_X1 - 2, PLATE, BLD_Z1 - 2);

  // Passable doorways: West shed-to-cabin arch, South (+Z) main arched portal, North (-Z) haul exit
  g.clearBox(CAB_X0 - 2, GRADE + 1, 38, CAB_X0 + 4, GRADE + 23, 52);
  g.box(CAB_X0 - 1, GRADE + 23, 37, CAB_X0 + 3, GRADE + 25, 53, oakDark);

  g.clearBox(CAB_CX - 7, GRADE + 1, BLD_Z1 - 4, CAB_CX + 7, GRADE + 23, BLD_Z1 + 4);
  const frontStamp = wallFrame(g, 'front', BLD_Z1, 0, 0);
  steppedPier(frontStamp, {
    center: CAB_CX - 10, base: GRADE, spring: GRADE + 16, half: 2,
    stone: graniteMid, trim: dressedAshlar,
  });
  steppedPier(frontStamp, {
    center: CAB_CX + 10, base: GRADE, spring: GRADE + 16, half: 2,
    stone: graniteMid, trim: dressedAshlar,
  });
  archRing(frontStamp, {
    center: CAB_CX, spring: GRADE + 15, radius: 8, thickness: 2, depth: 5,
    stone: dressedAshlar, joint: graniteDeep, key: bronzeTrim,
  });

  g.clearBox(CAB_CX - 5, GRADE + 1, BLD_Z0 - 4, CAB_CX + 5, GRADE + 22, BLD_Z0 + 4);
  g.box(CAB_CX - 7, GRADE + 22, BLD_Z0 - 2, CAB_CX + 7, GRADE + 24, BLD_Z0 + 2, oakDark);

  // 6 Recessed Glazed Windows on Front, Rear & East Cabin Walls (`glassPanes`)
  const glassRecords = [];
  addQuarryWindow(g, 'front', BLD_Z1, 102, GRADE + 12, 6, 10, oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'rear', BLD_Z0, 80, GRADE + 12, 6, 10, oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'rear', BLD_Z0, 102, GRADE + 12, 6, 10, oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'right', CAB_X1, 26, GRADE + 12, 7, 11, oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'right', CAB_X1, 46, GRADE + 12, 7, 11, oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'front', BLD_Z1, 79, GRADE + 12, 5, 10, oakDark, dressedAshlar, glassRecords);

  // Projecting iron bracket on SW cabin corner for oscillating `quarry_shed_work_lantern`
  g.box(CAB_X0 - 1, GRADE + 31, BLD_Z1 + 1, CAB_X0 + 1, GRADE + 32, BLD_Z1 + 4, ironDark);

  // East Cabin Interior: Chisel-Tempering Forge with TRUE Unobstructed Vertical Flue + Tool Chest
  const fX0 = 98, fX1 = 108, fZ0 = 20, fZ1 = 30;
  g.box(fX0, GRADE + 1, fZ0, fX1, GRADE + 18, fZ1, graniteMid);
  g.box(fX0 + 1, GRADE + 19, fZ0 + 1, fX1 - 1, 68, fZ1 - 1, graniteLight);
  g.box(fX0, 66, fZ0, fX1, 68, fZ1, dressedAshlar);
  // Firebox facing South (+Z) with glowing embers (`emissive_glow` 3x3x3)
  g.clearBox(fX0 + 3, GRADE + 4, fZ0 + 3, fX1 - 3, GRADE + 14, fZ1 + 2);
  g.box(fX0 + 4, GRADE + 4, fZ0 + 4, fX0 + 6, GRADE + 6, fZ0 + 6, 0xff9438, 'emissive_glow');
  // True continuous vertical hollow flue straight out chimney crown
  g.clearBox(fX0 + 4, GRADE + 8, fZ0 + 4, fX1 - 4, 72, fZ1 - 4);
  // Iron-bound mason chisel & wedge chest + interior collar beam & hanging lantern
  g.box(100, GRADE + 1, 48, 108, GRADE + 7, 56, ironDark);
  g.box(99, GRADE + 4, 48, 108, GRADE + 5, 56, bronzeTrim);
  g.box(CAB_X0 + 1, PLATE - 2, 42, CAB_X1 - 1, PLATE - 1, 44, oakBeam);
  g.box(CAB_CX - 1, PLATE - 7, 42, CAB_CX + 1, PLATE - 5, 44, 0xffd066, 'emissive_glow');
  g.box(CAB_CX, PLATE - 4, 43, CAB_CX, PLATE - 2, 43, ironDark);

  // 5. Continuous Steep Gable Roof Spanning Both Cutting Shed & Mason Cabin (x = 30..116)
  const zMid = Math.floor((BLD_Z0 + BLD_Z1) * 0.5); // 43
  const halfSpan = (BLD_Z1 - BLD_Z0) * 0.5 + 4; // 29
  const rise = RIDGE_Y - PLATE; // 20
  // East stone gable triangle & central timber partition gable triangle
  for (let y = PLATE + 1; y <= RIDGE_Y - 1; y += 1) {
    const t = (y - PLATE) / rise;
    const hw = Math.max(1, Math.round((1 - t) * ((BLD_Z1 - BLD_Z0) * 0.5)));
    g.box(CAB_X1 - 2, y, zMid - hw, CAB_X1, y, zMid + hw, graniteLight);
    g.box(CAB_X0, y, zMid - hw, CAB_X0 + 2, y, zMid + hw, oakPlank);
  }
  // Roof slopes: golden-thatch over West cutting shed (x <= 76), slate-shingle over East cabin (x > 76)
  for (let y = PLATE - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE) / rise);
    const span = Math.max(1, Math.round((1 - t) * halfSpan));
    const zn = zMid - span;
    const zs = zMid + span;
    const thCol = (y % 3 === 0) ? thatchShade : thatchGold;
    const slCol = (y % 3 === 0) ? graniteMid : slateShingle;
    g.box(SHED_X0 - 4, y, zn, CAB_X0, y, zn + 2, thCol);
    g.box(SHED_X0 - 4, y, zs - 2, CAB_X0, y, zs, thCol);
    g.box(CAB_X0 + 1, y, zn, CAB_X1 + 4, y, zn + 2, slCol);
    g.box(CAB_X0 + 1, y, zs - 2, CAB_X1 + 4, y, zs, slCol);
  }
  g.box(SHED_X0 - 5, RIDGE_Y, zMid - 1, CAB_X1 + 5, RIDGE_Y + 2, zMid + 1, oakDark);

  // Shed ceiling collar beam & warm work lantern (`emissive_glow` 3x3x3, chained to beam!)
  g.box(SHED_X0 + 1, PLATE - 2, 42, CAB_X0 - 1, PLATE - 1, 44, oakBeam);
  g.box(54, PLATE - 7, 42, 56, PLATE - 5, 44, 0xffd066, 'emissive_glow');
  g.box(55, PLATE - 4, 43, 55, PLATE - 2, 43, ironDark);

  // 6. South-East Dry-Masonry Chisel-Quenching & Stone-Cooling Trough + Rain Barrel (ZERO static water!)
  g.box(POOL_X0, GRADE + 1, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z1, graniteMid);
  g.clearBox(POOL_X0 + 2, POOL_FLOOR_Y + 1, POOL_Z0 + 2, POOL_X1 - 2, POOL_RIM_Y + 2, POOL_Z1 - 2);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z0 + 1, dressedAshlar);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z1 - 1, POOL_X1, POOL_RIM_Y, POOL_Z1, dressedAshlar);
  // Oak rainwater barrel & bronze spout feeding trough (waterLayout v2 pour source)
  g.box(POOL_X0 - 6, GRADE + 1, POOL_Z0 + 1, POOL_X0 - 1, GRADE + 12, POOL_Z1 - 1, oakPlank);
  g.box(POOL_X0 - 6, GRADE + 4, POOL_Z0 + 1, POOL_X0 - 1, GRADE + 5, POOL_Z1 - 1, ironDark);
  g.box(POOL_X0 - 6, GRADE + 9, POOL_Z0 + 1, POOL_X0 - 1, GRADE + 10, POOL_Z1 - 1, ironDark);
  g.box(POOL_X0 - 1, GRADE + 9, POOL_Z0 + 3, POOL_X0 + 2, GRADE + 10, POOL_Z0 + 5, bronzeTrim);

  // 7. 4 Quarry Canvas Dust Curtains & Ochre Masonry Pennants (`clothParts`, pin: 'top')
  const clothAnchors = [
    { x: 44, y: PLATE - 3, z: BLD_Z1 + 1, w: 1.25, h: 1.45, tint: 0xd2c6ae, phase: 0.2 },
    { x: 64, y: PLATE - 3, z: BLD_Z1 + 1, w: 1.25, h: 1.45, tint: 0xd2c6ae, phase: 1.0 },
    { x: CAB_CX - 10, y: GRADE + 22, z: BLD_Z1 + 2, w: 0.56, h: 1.15, tint: 0xb28a3d, phase: 1.8 },
    { x: CAB_CX + 10, y: GRADE + 22, z: BLD_Z1 + 2, w: 0.56, h: 1.15, tint: 0xb28a3d, phase: 2.5 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 3, b.y, b.z - 2, b.x + 3, b.y + 1, b.z + 1, oakBeam);
  }

  // Exact tight occupied bounds alignment matching meshWithBakedAO()
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (x) => +((x - cx) * VS).toFixed(4);
  const toY = (y) => +((y - occ.minY) * VS).toFixed(4);
  const toZ = (z) => +((z - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([toX(w.x), toY(w.y), toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        rotation: Object.freeze(w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: 0xeedcb4,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    clothAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z + 0.5),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 stone-cooling trough pool + 1 rain-barrel spout pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'mason_cooling_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 1.5), toZ(POOL_Z0 + 1.5)]),
          Object.freeze([toX(POOL_X1 - 1.5), toZ(POOL_Z0 + 1.5)]),
          Object.freeze([toX(POOL_X1 - 1.5), toZ(POOL_Z1 - 1.5)]),
          Object.freeze([toX(POOL_X0 + 1.5), toZ(POOL_Z1 - 1.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'barrel_quench_pour',
        kind: 'pour',
        source: Object.freeze([toX(POOL_X0 + 2), toY(GRADE + 9), toZ(POOL_Z0 + 4)]),
        receiver: 'mason_cooling_trough',
        landingXZ: Object.freeze([toX(POOL_X0 + 4), toZ(POOL_Z0 + 4)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Iron-Strapped Mason Cabin Door Leaf (14x22x2)
  const doorGrid = new VoxelCraftGrid(14, 22, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 13, 21, 1, oakPlank);
  doorGrid.box(0, 0, 0, 1, 21, 1, oakDark);
  doorGrid.box(12, 0, 0, 13, 21, 1, oakDark);
  doorGrid.box(0, 3, 0, 13, 4, 1, ironDark);
  doorGrid.box(0, 17, 0, 13, 18, 1, ironDark);
  doorGrid.box(10, 10, 0, 11, 12, 1, bronzeTrim);
  const doorPivot = Object.freeze([toX(CAB_CX - 7), toY(GRADE + 1), toZ(BLD_Z1 + 1)]);

  // Sub-mesh B: Oscillating Derrick Pulley Chain, Caliper & Suspended Dressed Granite Block (8x16x8)
  const hoistGrid = new VoxelCraftGrid(8, 16, 8, { voxelSizeMeters: VS });
  hoistGrid.box(3, 8, 3, 4, 15, 4, ironDark);
  hoistGrid.box(2, 6, 2, 5, 8, 5, ironSteel);
  hoistGrid.box(0, 0, 0, 7, 5, 7, dressedAshlar);
  hoistGrid.box(0, 2, 0, 7, 3, 7, ironDark);
  const hoistPivot = Object.freeze([toX(23), toY(25), toZ(63)]);

  // Sub-mesh C: Swinging Quarry Shed Iron Work Lantern (6x9x6)
  const lanternGrid = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  lanternGrid.box(2, 6, 2, 3, 8, 3, ironDark);
  lanternGrid.box(1, 5, 1, 4, 5, 4, bronzeTrim);
  lanternGrid.box(2, 2, 2, 3, 4, 3, 0xffd066, 'emissive_glow');
  lanternGrid.box(1, 0, 1, 4, 1, 4, ironDark);
  const lanternPivot = Object.freeze([toX(CAB_X0), toY(GRADE + 22), toZ(BLD_Z1 + 3)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: hoistPivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.82,
    metalness: 0.24,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel);
  const hoistNode = buildKineticSubNode(HOIST_NODE, hoistGrid, hoistPivot, lodLevel);
  const lanternNode = buildKineticSubNode(LANTERN_NODE, lanternGrid, lanternPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    hoistNode,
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
