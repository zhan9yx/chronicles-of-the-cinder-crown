/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_quarry_t1.js
 * Phase 4 Wave P4B12 (Seat neon03) Building Asset Upgrade (Unified Variant B, 6.25cm):
 * `c7_town_quarry_t1` - 露天采石站 / 采石石匠坊一阶 (Open-Cut Rubble Quarry Post T1).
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

const VS = 0.0625;
const S = 1.6;
const sc = (n) => Math.round(n * S);

const W = sc(124); // 198
const H = sc(84); // 134
const D = sc(96); // 154

const GRADE = 3;
const SHED_X0 = sc(34); // 54
const CAB_X0 = sc(76); // 122
const CAB_X1 = sc(112); // 179
const BLD_Z0 = sc(18); // 29
const BLD_Z1 = sc(68); // 109
const CAB_CX = sc(94); // 150
const PLATE = sc(38); // 61
const RIDGE_Y = sc(58); // 93

// South-East dry-masonry chisel-quenching & stone-cooling trough (zero static water voxels)
const POOL_X0 = sc(66); // 106
const POOL_X1 = sc(80); // 128
const POOL_Z0 = sc(74); // 118
const POOL_Z1 = sc(82); // 131
const POOL_FLOOR_Y = sc(3); // 5
const POOL_LEVEL_Y = sc(6); // 10
const POOL_RIM_Y = sc(8); // 13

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

function weathered(paintFn) {
  return (x, y, z) => {
    const hex = paintFn(x, y, z);
    const band = Math.min(1, Math.max(0, y / H));
    const lift = 0.93 + band * 0.14;
    const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * (lift + 0.01))));
    const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * lift)));
    const b = Math.min(255, Math.max(0, Math.round((hex & 255) * (lift - 0.01))));
    return (r << 16) | (g << 8) | b;
  };
}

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
    const z0 = wallCoord - 3;
    const z1 = wallCoord + 3;
    g.box(uStart - 2, yStart - 2, z0, uStart + widthU + 1, yStart + heightY + 1, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 2, uStart + widthU - 1, yStart + heightY - 1, z1 + 2);
    g.box(uStart - 3, yStart - 3, z0 - 2, uStart + widthU + 2, yStart - 1, z1 + 2, sillCol);
    g.box(uStart - 3, yStart + heightY, z0 - 2, uStart + widthU + 2, yStart + heightY + 2, z1 + 2, sillCol);
    const xm = Math.floor(uMid);
    g.box(xm, yStart, wallCoord, xm + 1, yStart + heightY - 1, wallCoord + 1, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 3;
    const x1 = wallCoord + 3;
    g.box(x0, yStart - 2, uStart - 2, x1, yStart + heightY + 1, uStart + widthU + 1, frameCol);
    g.clearBox(x0 - 2, yStart, uStart, x1 + 2, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 2, yStart - 3, uStart - 3, x1 + 2, yStart - 1, uStart + widthU + 2, sillCol);
    g.box(x0 - 2, yStart + heightY, uStart - 3, x1 + 2, yStart + heightY + 2, uStart + widthU + 2, sillCol);
    const zm = Math.floor(uMid);
    g.box(wallCoord, yStart, zm, wallCoord + 1, yStart + heightY - 1, zm + 1, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "mason_cooling_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 266,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "mason_cooling_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 1.0313,
          y: 0.8125,
          z: 2.8438,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
      Object.freeze({
        id: "mason_cooling_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 1.0313,
          y: 0.9625,
          z: 2.7438,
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
    id: "mason_cooling_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 1.0313,
      y: 1.0625,
      z: 2.8438,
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
  const g = grid(W, H, D, VS);

  const graniteDeep = weathered(paint('ashlar', 0x454b52));
  const graniteMid = weathered(paint('ashlar', 0x676f77));
  const graniteLight = weathered(paint('ashlar', 0x8b9299));
  const dressedAshlar = weathered(paint('ashlar', 0xb6b3a8));
  const gravelYard = weathered(paint('plaster', 0x7a766d));
  const oakDark = weathered(paint('timber', 0x3a281b));
  const oakBeam = weathered(paint('timber', 0x563d28));
  const oakPlank = weathered(paint('timber', 0x7c5b3e));
  const thatchGold = weathered(paint('thatch', 0xb7964d));
  const thatchShade = weathered(paint('thatch', 0x8a6d33));
  const slateShingle = weathered(paint('tile', 0x424e59));
  const ironDark = paint('metal', 0x242931);
  const ironSteel = paint('metal', 0x687482);
  const bronzeTrim = paint('metal', 0xb28a3d);

  // 1. Grounded Granite & Crushed-Gravel Quarry Yard (y = 0..GRADE)
  g.box(sc(8), 0, sc(12), sc(116), GRADE - 1, sc(86), graniteDeep);
  g.box(sc(8), GRADE, sc(12), sc(116), GRADE, sc(86), gravelYard);
  g.box(SHED_X0, GRADE, BLD_Z0, CAB_X1, GRADE, BLD_Z1, graniteMid);
  for (let px = SHED_X0 + 6; px <= CAB_X1 - 6; px += 10) {
    g.box(px, GRADE, BLD_Z0 + 5, px + 5, GRADE, BLD_Z1 - 5, graniteLight);
  }

  // 2. West Open-Cut Stepped Granite Quarry Bench & Heavy Timber A-Frame Derrick Crane
  g.box(sc(10), GRADE + 1, sc(16), sc(28), GRADE + sc(6), sc(48), graniteDeep);
  g.box(sc(10), GRADE + sc(6) + 1, sc(16), sc(22), GRADE + sc(13), sc(38), graniteMid);
  g.box(sc(10), GRADE + sc(13) + 1, sc(16), sc(16), GRADE + sc(19), sc(30), graniteLight);
  for (const wz of [sc(22), sc(26), sc(30)]) {
    g.box(sc(17), GRADE + sc(14), wz, sc(19), GRADE + sc(16), wz + 2, ironSteel);
  }
  g.box(sc(14), GRADE + 1, sc(52), sc(24), GRADE + sc(6), sc(62), dressedAshlar);
  g.box(sc(16), GRADE + 1, sc(66), sc(26), GRADE + sc(5), sc(74), graniteLight);

  // Heavy Oak A-Frame Derrick Crane + Cantilevered Jib Boom
  g.box(sc(16), GRADE + 1, sc(46), sc(30), GRADE + sc(4), sc(52), graniteDeep);
  g.box(sc(17), GRADE + sc(4), sc(47), sc(29), GRADE + sc(5) + 1, sc(51), oakDark);
  const derrickH = sc(36);
  for (let h = 0; h <= derrickH; h += 1) {
    const t = h / derrickH;
    const lx = Math.round(sc(18) + t * sc(5));
    const rx = Math.round(sc(28) - t * sc(5));
    g.box(lx, GRADE + sc(5) + h, sc(48), lx + 2, GRADE + sc(6) + h, sc(50), oakBeam);
    g.box(rx - 2, GRADE + sc(5) + h, sc(48), rx, GRADE + sc(6) + h, sc(50), oakBeam);
  }
  const staySteps = sc(16);
  for (let k = 0; k <= staySteps; k += 1) {
    const y = GRADE + sc(14) + Math.round(k * 1.6);
    const z = sc(34) + k;
    g.box(sc(22), y, z, sc(24), y + 3, z + 2, oakDark);
  }
  g.box(sc(22), sc(42), sc(48), sc(24), sc(44) + 1, sc(64), oakBeam);
  g.box(sc(21), sc(41), sc(47), sc(25), sc(45) + 1, sc(51), ironDark);
  g.box(sc(22), sc(41), sc(61), sc(24), sc(45) + 1, sc(64), ironSteel);
  g.box(sc(19), GRADE + sc(8), sc(48), sc(27), GRADE + sc(10), sc(50), oakPlank);
  g.box(sc(28), GRADE + sc(8), sc(48), sc(29) + 1, GRADE + sc(11), sc(50), ironDark);

  // 3. Central Open-Air Stonecutting Shed
  g.box(SHED_X0, GRADE + 1, BLD_Z0, CAB_X0, PLATE, BLD_Z0 + 5, graniteMid);
  const northStamp = wallFrame(g, 'rear', BLD_Z0);
  steppedPier(northStamp, {
    center: sc(44), base: GRADE, spring: GRADE + sc(20), half: 3,
    stone: graniteMid, trim: dressedAshlar,
  });
  steppedPier(northStamp, {
    center: sc(64), base: GRADE, spring: GRADE + sc(20), half: 3,
    stone: graniteMid, trim: dressedAshlar,
  });
  for (const px of [SHED_X0 + 2, sc(54)]) {
    g.box(px - 3, GRADE + 1, BLD_Z1 - 3, px + 3, GRADE + sc(6), BLD_Z1 + 3, dressedAshlar);
    g.box(px - 2, GRADE + sc(6) + 1, BLD_Z1 - 2, px + 2, PLATE, BLD_Z1 + 2, oakDark);
  }
  g.box(SHED_X0, PLATE - 3, BLD_Z1 - 2, CAB_X0, PLATE, BLD_Z1 + 2, oakBeam);
  g.box(SHED_X0, PLATE - 3, BLD_Z0, SHED_X0 + 3, PLATE, BLD_Z1, oakBeam);

  // Shed Interior: Mason's Banker Bench, Ashlar Stack & Coal Brazier
  g.box(sc(46), GRADE + 1, sc(42), sc(62), GRADE + sc(8), sc(50), oakBeam);
  g.box(sc(45), GRADE + sc(8), sc(41), sc(63), GRADE + sc(9) + 1, sc(51), oakPlank);
  g.box(sc(50), GRADE + sc(10), sc(44), sc(58), GRADE + sc(14), sc(48), dressedAshlar);
  g.box(sc(47), GRADE + sc(10), sc(44), sc(49), GRADE + sc(11) + 1, sc(47), ironSteel);
  g.box(sc(38), GRADE + 1, sc(24), sc(52), GRADE + sc(9), sc(32), dressedAshlar);
  g.box(sc(40), GRADE + sc(10), sc(25), sc(50), GRADE + sc(14), sc(31), graniteLight);
  g.box(sc(56), GRADE + 1, sc(24), sc(68), GRADE + sc(7), sc(32), graniteLight);
  g.box(sc(64), GRADE + 1, sc(56), sc(68), GRADE + sc(5), sc(60), ironDark);
  g.box(sc(65), GRADE + sc(6), sc(57), sc(67), GRADE + sc(8), sc(59), 0xff8c2e, 'emissive_glow');

  // 4. East Attached Rough-Stone Mason's Tool & Chisel-Tempering Cabin
  g.box(CAB_X0, GRADE + 1, BLD_Z0, CAB_X1, PLATE, BLD_Z1, graniteLight);
  g.clearBox(CAB_X0 + 5, GRADE + 1, BLD_Z0 + 5, CAB_X1 - 5, PLATE - 2, BLD_Z1 - 5);
  for (const [qx, qz] of [[CAB_X0, BLD_Z0], [CAB_X1 - 5, BLD_Z0], [CAB_X0, BLD_Z1 - 5], [CAB_X1 - 5, BLD_Z1 - 5]]) {
    g.box(qx - 2, GRADE + 1, qz - 2, qx + 5, PLATE, qz + 5, dressedAshlar);
  }
  g.box(CAB_X0 - 2, PLATE - 3, BLD_Z0 - 2, CAB_X1 + 2, PLATE, BLD_Z1 + 2, oakDark);
  g.clearBox(CAB_X0 + 3, PLATE - 3, BLD_Z0 + 3, CAB_X1 - 3, PLATE, BLD_Z1 - 3);

  // Passable doorways & ArchitecturalRelief portals
  g.clearBox(CAB_X0 - 3, GRADE + 1, sc(38), CAB_X0 + 6, GRADE + sc(23), sc(52));
  g.box(CAB_X0 - 2, GRADE + sc(23), sc(37), CAB_X0 + 5, GRADE + sc(25), sc(53), oakDark);

  const frontStamp = wallFrame(g, 'front', BLD_Z1);
  const eastStamp = wallFrame(g, 'right', CAB_X1);
  steppedPier(frontStamp, {
    center: CAB_CX - sc(10), base: GRADE, spring: GRADE + sc(16), half: 3,
    stone: graniteMid, trim: dressedAshlar,
  });
  steppedPier(frontStamp, {
    center: CAB_CX + sc(10), base: GRADE, spring: GRADE + sc(16), half: 3,
    stone: graniteMid, trim: dressedAshlar,
  });
  steppedPier(eastStamp, {
    center: sc(43), base: GRADE, spring: GRADE + sc(20), half: 3,
    stone: graniteMid, trim: dressedAshlar,
  });
  archRing(frontStamp, {
    center: CAB_CX, spring: GRADE + sc(15), radius: sc(8), thickness: 3, depth: 5,
    stone: dressedAshlar, joint: graniteDeep, key: bronzeTrim,
  });
  g.clearBox(CAB_CX - sc(7), GRADE + 1, BLD_Z1 - 6, CAB_CX + sc(7), GRADE + sc(23), BLD_Z1 + 6);

  archRing(northStamp, {
    center: CAB_CX, spring: GRADE + sc(15), radius: sc(6), thickness: 3, depth: 3,
    stone: dressedAshlar, joint: graniteDeep, key: bronzeTrim,
  });
  g.clearBox(CAB_CX - sc(5), GRADE + 1, BLD_Z0 - 6, CAB_CX + sc(5), GRADE + sc(22), BLD_Z0 + 6);
  g.box(CAB_CX - sc(7), GRADE + sc(22), BLD_Z0 - 3, CAB_CX + sc(7), GRADE + sc(24), BLD_Z0 + 3, oakDark);

  // 6 Recessed Glazed Windows on Front, Rear & East Cabin Walls (`glassPanes`)
  const glassRecords = [];
  addQuarryWindow(g, 'front', BLD_Z1, sc(102), GRADE + sc(12), sc(6), sc(10), oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'rear', BLD_Z0, sc(80), GRADE + sc(12), sc(6), sc(10), oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'rear', BLD_Z0, sc(102), GRADE + sc(12), sc(6), sc(10), oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'right', CAB_X1, sc(26), GRADE + sc(12), sc(7), sc(11), oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'right', CAB_X1, sc(46), GRADE + sc(12), sc(7), sc(11), oakDark, dressedAshlar, glassRecords);
  addQuarryWindow(g, 'front', BLD_Z1, sc(79), GRADE + sc(12), sc(5), sc(10), oakDark, dressedAshlar, glassRecords);

  // Projecting iron bracket on SW cabin corner for oscillating `quarry_shed_work_lantern`
  g.box(CAB_X0 - 2, GRADE + sc(31), BLD_Z1 + 2, CAB_X0 + 2, GRADE + sc(32) + 1, BLD_Z1 + 6, ironDark);

  // East Cabin Interior: Chisel-Tempering Forge with TRUE Unobstructed Vertical Flue + Tool Chest
  const fX0 = sc(98), fX1 = sc(108), fZ0 = sc(20), fZ1 = sc(30);
  g.box(fX0, GRADE + 1, fZ0, fX1, GRADE + sc(18), fZ1, graniteMid);
  g.box(fX0 + 2, GRADE + sc(18) + 1, fZ0 + 2, fX1 - 2, sc(68), fZ1 - 2, graniteLight);
  g.box(fX0, sc(66), fZ0, fX1, sc(68) + 1, fZ1, dressedAshlar);
  g.clearBox(fX0 + 5, GRADE + sc(4), fZ0 + 5, fX1 - 5, GRADE + sc(14), fZ1 + 3);
  g.box(fX0 + 6, GRADE + sc(4), fZ0 + 6, fX0 + 10, GRADE + sc(6), fZ0 + 10, 0xff9438, 'emissive_glow');
  g.clearBox(fX0 + 6, GRADE + sc(8), fZ0 + 6, fX1 - 6, sc(72), fZ1 - 6);

  g.box(sc(100), GRADE + 1, sc(48), sc(108), GRADE + sc(7), sc(56), ironDark);
  g.box(sc(99), GRADE + sc(4), sc(48), sc(108), GRADE + sc(5) + 1, sc(56), bronzeTrim);
  g.box(CAB_X0 + 2, PLATE - 3, sc(42), CAB_X1 - 2, PLATE - 1, sc(44), oakBeam);
  g.box(CAB_CX - 2, PLATE - 11, sc(42), CAB_CX + 2, PLATE - 8, sc(44), 0xffd066, 'emissive_glow');
  g.box(CAB_CX, PLATE - 7, sc(43), CAB_CX + 1, PLATE - 3, sc(43) + 1, ironDark);

  // 5. Continuous Steep Gable Roof Spanning Both Cutting Shed & Mason Cabin
  const zMid = Math.floor((BLD_Z0 + BLD_Z1) * 0.5);
  const halfSpan = Math.round((BLD_Z1 - BLD_Z0) * 0.5) + 6;
  const rise = RIDGE_Y - PLATE;
  for (let y = PLATE + 1; y <= RIDGE_Y - 1; y += 1) {
    const t = (y - PLATE) / rise;
    const hw = Math.max(2, Math.round((1 - t) * ((BLD_Z1 - BLD_Z0) * 0.5)));
    g.box(CAB_X1 - 3, y, zMid - hw, CAB_X1, y, zMid + hw, graniteLight);
    g.box(CAB_X0, y, zMid - hw, CAB_X0 + 3, y, zMid + hw, oakPlank);
  }
  for (let y = PLATE - 2; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE) / rise);
    const span = Math.max(2, Math.round((1 - t) * halfSpan));
    const zn = zMid - span;
    const zs = zMid + span;
    const thCol = (y % 4 === 0) ? thatchShade : thatchGold;
    const slCol = (y % 4 === 0) ? graniteMid : slateShingle;
    g.box(SHED_X0 - 6, y, zn, CAB_X0, y, zn + 3, thCol);
    g.box(SHED_X0 - 6, y, zs - 3, CAB_X0, y, zs, thCol);
    g.box(CAB_X0 + 1, y, zn, CAB_X1 + 6, y, zn + 3, slCol);
    g.box(CAB_X0 + 1, y, zs - 3, CAB_X1 + 6, y, zs, slCol);
  }
  g.box(SHED_X0 - 8, RIDGE_Y, zMid - 2, CAB_X1 + 8, RIDGE_Y + 3, zMid + 2, oakDark);

  g.box(SHED_X0 + 2, PLATE - 3, sc(42), CAB_X0 - 2, PLATE - 1, sc(44), oakBeam);
  g.box(sc(54), PLATE - 11, sc(42), sc(56), PLATE - 8, sc(44), 0xffd066, 'emissive_glow');
  g.box(sc(55), PLATE - 7, sc(43), sc(55) + 1, PLATE - 3, sc(43) + 1, ironDark);

  // 6. South-East Dry-Masonry Chisel-Quenching & Stone-Cooling Trough + Rain Barrel (ZERO static water!)
  g.box(POOL_X0, GRADE + 1, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z1, graniteMid);
  g.clearBox(POOL_X0 + 3, POOL_FLOOR_Y + 1, POOL_Z0 + 3, POOL_X1 - 3, POOL_RIM_Y + 3, POOL_Z1 - 3);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z0, POOL_X1, POOL_RIM_Y + 1, POOL_Z0 + 2, dressedAshlar);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z1 - 2, POOL_X1, POOL_RIM_Y + 1, POOL_Z1, dressedAshlar);
  g.box(POOL_X0 - 10, GRADE + 1, POOL_Z0 + 2, POOL_X0 - 2, GRADE + sc(12), POOL_Z1 - 2, oakPlank);
  g.box(POOL_X0 - 10, GRADE + sc(4), POOL_Z0 + 2, POOL_X0 - 2, GRADE + sc(5) + 1, POOL_Z1 - 2, ironDark);
  g.box(POOL_X0 - 10, GRADE + sc(9), POOL_Z0 + 2, POOL_X0 - 2, GRADE + sc(10) + 1, POOL_Z1 - 2, ironDark);
  g.box(POOL_X0 - 2, GRADE + sc(9), POOL_Z0 + 5, POOL_X0 + 3, GRADE + sc(10) + 1, POOL_Z0 + 8, bronzeTrim);

  // 7. 4 Quarry Canvas Dust Curtains & Ochre Masonry Pennants (`clothParts`, pin: 'top')
  const clothAnchors = [
    { x: sc(44), y: PLATE - 5, z: BLD_Z1 + 2, w: 1.25, h: 1.45, tint: 0xd2c6ae, phase: 0.2 },
    { x: sc(64), y: PLATE - 5, z: BLD_Z1 + 2, w: 1.25, h: 1.45, tint: 0xd2c6ae, phase: 1.0 },
    { x: CAB_CX - sc(10), y: GRADE + sc(22), z: BLD_Z1 + 3, w: 0.56, h: 1.15, tint: 0xb28a3d, phase: 1.8 },
    { x: CAB_CX + sc(10), y: GRADE + sc(22), z: BLD_Z1 + 3, w: 0.56, h: 1.15, tint: 0xb28a3d, phase: 2.5 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 5, b.y, b.z - 3, b.x + 5, b.y + 2, b.z + 2, oakBeam);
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
          toZ(b.z + 1),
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

  

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const doorGrid = new VoxelCraftGrid(22, 35, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 21, 34, 2, oakPlank);
  doorGrid.box(0, 0, 0, 2, 34, 2, oakDark);
  doorGrid.box(19, 0, 0, 21, 34, 2, oakDark);
  doorGrid.box(0, 5, 0, 21, 7, 2, ironDark);
  doorGrid.box(0, 27, 0, 21, 29, 2, ironDark);
  doorGrid.box(16, 16, 0, 18, 19, 2, bronzeTrim);
  const doorPivot = Object.freeze([toX(CAB_CX - sc(7)), toY(GRADE + 1), toZ(BLD_Z1 + 2)]);

  const hoistGrid = new VoxelCraftGrid(13, 26, 13, { voxelSizeMeters: VS });
  hoistGrid.box(5, 13, 5, 7, 25, 7, ironDark);
  hoistGrid.box(3, 10, 3, 9, 13, 9, ironSteel);
  hoistGrid.box(0, 0, 0, 12, 9, 12, dressedAshlar);
  hoistGrid.box(0, 3, 0, 12, 5, 12, ironDark);
  const hoistPivot = Object.freeze([toX(sc(23)), toY(sc(25)), toZ(sc(63))]);

  const lanternGrid = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  lanternGrid.box(4, 10, 4, 5, 13, 5, ironDark);
  lanternGrid.box(2, 8, 2, 7, 9, 7, bronzeTrim);
  lanternGrid.box(3, 3, 3, 6, 7, 6, 0xffd066, 'emissive_glow');
  lanternGrid.box(2, 0, 2, 7, 2, 7, ironDark);
  const lanternPivot = Object.freeze([toX(CAB_X0), toY(GRADE + sc(22)), toZ(BLD_Z1 + 5)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,7,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.4,"hz":3.05,"floorY":0,"ceiling":5.95}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
