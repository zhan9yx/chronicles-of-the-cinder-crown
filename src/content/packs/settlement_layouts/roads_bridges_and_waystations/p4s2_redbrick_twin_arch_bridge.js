/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_redbrick_twin_arch_bridge.js
 * Phase 4 Wave P4B16 -> Unified Variant B Precision Upgrade (0.0625m / 1/16m):
 * `c10_rdw_redbrick_twin_arch_bridge` - 红砖双拱桥 (Red-Brick Twin-Arch Carriage Bridge).
 *
 * Imperial Highway Masonry & Interactive Upgrades:
 *  - Grounded dry-stone riverbed apron (`y = 0`) carrying twin semicircular kiln-fired
 *    red-brick arch vaults (4.0m clear span each), projecting pale limestone voussoirs
 *    via `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`), proud keystones,
 *    recessed intrados brick ribs, iron tie-rod star plates, and massive triangular
 *    limestone cutwater starlings on the central pier.
 *  - Open dry-masonry twin arch river channels wired via `waterLayout` v2 (2 arch channel
 *    pools + 2 bridge-spandrel drainage scupper `pour` flows; zero static water voxels).
 *  - Wide cobblestone carriage roadway (`3.6m` deck elevation) with dual cool-granite
 *    wheel-rut tracks, raised drainage curbs, recessed brick parapets, dentil cornice
 *    courses, twin central cutwater pedestrian refuges with stone benches, and a northwest
 *    red-brick toll and watch kiosk with arched window (`glassPanes`), hipped slate roof
 *    with ridge ribs, and stepped hearth chimney stack.
 *  - Six wrought-iron bridge lamp standards (`emissive_glow` cores + 10 `glassPanes`),
 *    4 crimson-gold highway bridge pennants (`clothParts`, `pin: 'top'`), 8 atomic v1
 *    interaction ports (`toll_kiosk_coffer` 12 slots), and 3 separable kinetic sub-meshes:
 *    operable `bridge_west_toll_gate` (`actuator`+`rotate`) and twin oscillating river
 *    navigation lanterns (`bridge_west_river_lantern`, `bridge_east_river_lantern`).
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

export const entryId = 'c10_rdw_redbrick_twin_arch_bridge';

const VS = 0.0625; // 1/16m (62.5mm) Unified Variant B micro-voxel craft
const W = 256; // 16.00m
const H = 144; // 9.00m
const D = 132; // 8.25m

const X0 = 6;
const X1 = 248; // 243 voxels = 15.19m
const Z0 = 20;
const Z1 = 110; // main deck 91 voxels = 5.69m; cutwater starlings z=10..120 = 6.94m

const WEST_CX = 80; // clear arch span x = 48..112 (4.0m)
const EAST_CX = 176; // clear arch span x = 144..208 (4.0m)
const PIER_CX = 128; // central cutwater pier x = 113..143
const SPRING_Y = 19;
const ARCH_R = 32;
const DECK_Y = 58; // 3.625m carriage roadway elevation
const PARAPET_TOP_Y = 78; // 4.875m limestone coping crest

// Twin dry-masonry arch river channels (zero static water voxels)
const WATER_FLOOR_Y = 5;
const WATER_LEVEL_Y = 14;
const WATER_RIM_Y = 21;

const GATE_NODE = 'bridge_west_toll_gate';
const WEST_RIVER_LANTERN = 'bridge_west_river_lantern';
const EAST_RIVER_LANTERN = 'bridge_east_river_lantern';

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 105,
  name: '红砖双拱桥',
  nameEn: 'Red-Brick Twin-Arch Carriage Bridge',
  lore: '官道干线宽阔双孔红砖券拱桥，中墩砌棱角分水尖石鼻抵御春汛，桥面容两辆重车并驰，西北桥头设红砖税卡值守亭并立六座铁铸路灯柱。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'twin_arch_carriage_bridge',
  footprintM: Object.freeze([15.2, 7.0]),
  heightM: 7.8,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 3.7,
  doorClearHeightM: 3.0,
  groundOffsetY: 0,
  style: 'imperial_redbrick_twin_arch_bridge',
  tags: Object.freeze(['road_network', 'bridge', 'redbrick_bridge', 'carriage_highway']),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'twin_semicircular_redbrick_arch_vaults_with_limestone_voussoirs_cutwater_starling_and_lamps',
    openings: Object.freeze(['west_arch_river_channel', 'east_arch_river_channel']),
    ornament: Object.freeze(['limestone_voussoirs', 'proud_keystones', 'triangular_cutwater_pier', 'drainage_scuppers']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'upstream_cutwater_nose_twin_redbrick_arches_northwest_toll_kiosk_and_balustrade',
    openings: Object.freeze(['west_arch_upstream_channel', 'east_arch_upstream_channel']),
    ornament: Object.freeze(['upstream_cutwater_nose', 'recessed_brick_parapet_panels', 'kiosk_slate_roof']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_carriage_approach_with_redbrick_toll_kiosk_operable_barrier_and_twin_corner_lamps',
    openings: Object.freeze(['west_carriage_approach']),
    ornament: Object.freeze(['toll_kiosk_facade', 'operable_toll_barrier', 'highway_pennants']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_carriage_approach_with_flared_wing_walls_stone_bollards_and_twin_corner_lamps',
    openings: Object.freeze(['east_carriage_approach']),
    ornament: Object.freeze(['flared_wing_walls', 'corner_lamp_standards', 'highway_pennants']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.0]),
  zones: Object.freeze([
    Object.freeze({ id: 'carriage_roadway_deck', floor: 0, purpose: 'dual_lane_highway_carriage_crossing' }),
    Object.freeze({ id: 'west_bridgehead_toll_kiosk', floor: 0, purpose: 'highway_toll_collection_and_watchroom' }),
    Object.freeze({ id: 'central_cutwater_refuges', floor: 0, purpose: 'pedestrian_passing_bays_with_stone_benches' }),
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
    approachLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx).toFixed(3), y, z: +(z + dz).toFixed(3) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx * 1.4).toFixed(3), y, z: +(z + dz * 1.4).toFixed(3) }) }),
    facing,
  });
}

export const furnishingMeta = Object.freeze({
  furniture: Object.freeze([
    Object.freeze({ id: 'toll_desk', kind: 'counter', label: '税卡木柜台' }),
    Object.freeze({ id: 'toll_strongbox', kind: 'chest', label: '路税铁箍钱箱' }),
    Object.freeze({ id: 'north_refuge_bench', kind: 'bench', label: '北分水避让石凳' }),
    Object.freeze({ id: 'south_refuge_bench', kind: 'bench', label: '南分水避让石凳' }),
    Object.freeze({ id: 'tariff_board', kind: 'sign', label: '官道过桥税率木牌' }),
    Object.freeze({ id: 'flood_gauge', kind: 'marker', label: '中墩春汛水位刻尺' }),
  ]),
  storageProfile: Object.freeze({
    kind: 'toll_strongbox',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    makeSocket('toll_gate', 'door', '西桥头税卡横杆', [-5.3, 3.7, -0.3], '+Z'),
    makeSocket('west_river_channel', 'water', '西孔拱下河道', [-3.0, 0.9, 2.8], '+Z'),
    makeSocket('east_river_channel', 'water', '东孔拱下河道', [3.0, 0.9, 2.8], '+Z'),
    makeSocket('toll_coffer', 'storage', '路税铁箍钱箱', [-6.5, 3.7, -2.2], '+X'),
    makeSocket('north_bench', 'seat', '北分水避让石凳', [0.0, 3.7, -2.9], '+Z'),
    makeSocket('south_bench', 'seat', '南分水避让石凳', [0.0, 3.7, 2.9], '-Z'),
    makeSocket('tariff_board', 'text', '官道过桥税率牌', [-5.5, 4.4, -1.4], '+Z'),
    makeSocket('flood_gauge', 'clue', '中墩水位刻度尺', [0.0, 1.4, 3.2], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-5.3, 3.7, -0.3]),
    range: 1.36,
    speed: 1.8,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: WEST_RIVER_LANTERN,
    node: WEST_RIVER_LANTERN,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-3.0, 2.3, 2.7]),
    amplitude: 0.14,
    speed: 1.3,
    phase: 0.2,
  }),
  Object.freeze({
    id: EAST_RIVER_LANTERN,
    node: EAST_RIVER_LANTERN,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([3.0, 2.3, 2.7]),
    amplitude: 0.14,
    speed: 1.3,
    phase: 1.7,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'west_toll_gate_door',
      kind: 'door',
      socket: 'toll_gate',
      node: GATE_NODE,
      at: Object.freeze([-5.3, 3.7, -0.3]),
    }),
    Object.freeze({
      id: 'west_arch_river_water',
      kind: 'water',
      socket: 'west_river_channel',
      at: Object.freeze([-3.0, 0.9, 2.8]),
    }),
    Object.freeze({
      id: 'east_arch_river_water',
      kind: 'water',
      socket: 'east_river_channel',
      at: Object.freeze([3.0, 0.9, 2.8]),
    }),
    Object.freeze({
      id: 'toll_kiosk_coffer',
      kind: 'storage',
      socket: 'toll_coffer',
      at: Object.freeze([-6.5, 3.7, -2.2]),
      accepts: Object.freeze(['coin', 'document', 'supply']),
      slots: 12,
    }),
    Object.freeze({
      id: 'north_refuge_bench',
      kind: 'seat',
      socket: 'north_bench',
      at: Object.freeze([0.0, 3.7, -2.9]),
    }),
    Object.freeze({
      id: 'south_refuge_bench',
      kind: 'seat',
      socket: 'south_bench',
      at: Object.freeze([0.0, 3.7, 2.9]),
    }),
    Object.freeze({
      id: 'toll_tariff_board',
      kind: 'text',
      socket: 'tariff_board',
      at: Object.freeze([-5.5, 4.4, -1.4]),
    }),
    Object.freeze({
      id: 'cutwater_flood_gauge',
      kind: 'clue',
      socket: 'flood_gauge',
      at: Object.freeze([0.0, 1.4, 3.2]),
    }),
  ]),
});

// ---------------------------------------------------------------------------
// Palette & Geometry Helpers
// ---------------------------------------------------------------------------

function makePalette() {
  return {
    // Kiln-fired red brick, damp waterline brick, eave-shadow brick & mortar
    brickWarm: paint('ashlar', 0x9b4433),
    brickDeep: paint('ashlar', 0x7e3426),
    brickBurnt: paint('ashlar', 0x67291e),
    brickDamp: paint('ashlar', 0x5c2b22),
    brickShadow: paint('ashlar', 0x702f23),
    mortarCream: paint('plaster', 0xcbbda5),

    // Dressed pale limestone, waterline damp limestone & granite river masonry
    limestone: paint('ashlar', 0xc9c2b2),
    limestoneTrim: paint('ashlar', 0xd8d1c2),
    limestoneDark: paint('ashlar', 0x9b9485),
    limestoneDamp: paint('ashlar', 0x7a786c),
    riverbedStone: paint('ashlar', 0x6a6e6a),
    mossStone: paint('ashlar', 0x5d6e52),

    // Carriage cobblestone pavers & wheel-rut tracks
    cobbleWarm: paint('ashlar', 0x8d8578),
    cobbleCool: paint('ashlar', 0x6f757c),
    cobbleEdge: paint('ashlar', 0x7c766b),

    // Kiosk timber, slate roof & copper trim
    oakDark: paint('timber', 0x5c3e26),
    oakWarm: paint('timber', 0x7d5736),
    oakEnd: paint('endgrain', 0x69472b),
    slateBlue: paint('tile', 0x455364),
    slateDark: paint('tile', 0x34404f),
    slateRib: paint('tile', 0x526275),
    copperPatina: paint('metal', 0x568c7d),

    // Wrought iron, brass & emissive lantern core
    ironDark: paint('metal', 0x2d3136),
    brassWarm: paint('metal', 0xc09545),
    lanternGlow: paint('plaster', 0xffd17a),
    tollRed: paint('timber', 0x8f2c24),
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

function archIntradosY(x, cx) {
  const dx = x - cx;
  const sq = ARCH_R * ARCH_R - dx * dx;
  if (sq <= 0) return SPRING_Y;
  return SPRING_Y + Math.floor(Math.sqrt(sq));
}

function buildLampStandard(g, cx, cz, baseY, p, bannerDirX = 0) {
  // Grounded stepped limestone pedestal welded into the parapet
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 4, cz + 3, p.limestoneDark);
  g.box(cx - 3, baseY + 5, cz - 3, cx + 3, baseY + 19, cz + 3, p.limestone);
  g.box(cx - 4, baseY + 19, cz - 4, cx + 4, baseY + 21, cz + 4, p.limestoneTrim);

  // Wrought-iron flanged shaft
  g.box(cx - 2, baseY + 22, cz - 2, cx + 2, baseY + 24, cz + 2, p.ironDark);
  g.box(cx - 1, baseY + 25, cz - 1, cx + 1, baseY + 42, cz + 1, p.ironDark);
  g.box(cx - 2, baseY + 32, cz - 2, cx + 2, baseY + 33, cz + 2, p.brassWarm);

  // Optional banner arm extending inward along X with scroll brace
  if (bannerDirX !== 0) {
    const xStart = bannerDirX > 0 ? cx : cx - 10;
    const xEnd = bannerDirX > 0 ? cx + 10 : cx;
    g.box(xStart, baseY + 35, cz, xEnd, baseY + 37, cz, p.ironDark);
    const braceX = bannerDirX > 0 ? cx + 3 : cx - 3;
    g.box(Math.min(cx, braceX), baseY + 32, cz, Math.max(cx, braceX), baseY + 34, cz, p.ironDark);
    const tipX = bannerDirX > 0 ? cx + 10 : cx - 10;
    g.box(tipX, baseY + 35, cz, tipX, baseY + 37, cz, p.brassWarm);
  }

  // Lantern iron tray (7x7), 4 corner mullions, 3x5x3 emissive_glow core, and pyramidal cap
  const trayY = baseY + 43;
  g.box(cx - 3, trayY, cz - 3, cx + 3, trayY + 1, cz + 3, p.ironDark);
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      g.box(cx + dx, trayY + 2, cz + dz, cx + dx, trayY + 9, cz + dz, p.ironDark);
    }
  }
  // Emissive_glow core seated directly on trayY (6-connected)
  g.box(cx - 1, trayY + 2, cz - 1, cx + 1, trayY + 6, cz + 1, p.lanternGlow, 'emissive_glow');

  // Pyramidal lantern cap + brass finial
  g.box(cx - 3, trayY + 10, cz - 3, cx + 3, trayY + 10, cz + 3, p.ironDark);
  g.box(cx - 2, trayY + 11, cz - 2, cx + 2, trayY + 11, cz + 2, p.ironDark);
  g.box(cx - 1, trayY + 12, cz - 1, cx + 1, trayY + 12, cz + 1, p.brassWarm);
  g.box(cx, trayY + 13, cz, cx, trayY + 14, cz, p.brassWarm);
}

// ---------------------------------------------------------------------------
// Main Bridge Sculptor
// ---------------------------------------------------------------------------

function buildMainBridgeGrid(p) {
  const g = grid(W, H, D, VS);

  // 1. Continuous dry-stone riverbed apron grounded at y = 0..3
  g.box(X0, 0, Z0 - 3, X1, 3, Z1 + 3, p.riverbedStone);
  for (let x = X0; x <= X1; x += 9) {
    g.box(x, 3, Z0 - 3, Math.min(X1, x + 3), 3, Z0 - 1, p.mossStone);
    g.box(x, 3, Z1 + 1, Math.min(X1, x + 3), 3, Z1 + 3, p.mossStone);
  }

  // 2. West & East stone/brick abutments with flared approach wing walls & waterline moisture
  g.box(X0, 0, Z0, 47, DECK_Y, Z1, p.brickWarm);
  g.box(X0, 0, Z0, 47, 21, Z1, p.limestone);
  g.box(X0, 0, Z0, 47, 10, Z1, p.limestoneDamp);
  g.box(X0, 0, Z0 - 3, 19, 74, Z0, p.limestone);
  g.box(X0, 0, Z1, 19, 74, Z1 + 3, p.limestone);
  g.box(X0, 0, Z0 - 3, 19, 10, Z0, p.limestoneDamp);
  g.box(X0, 0, Z1, 19, 10, Z1 + 3, p.limestoneDamp);

  g.box(209, 0, Z0, X1, DECK_Y, Z1, p.brickWarm);
  g.box(209, 0, Z0, X1, 21, Z1, p.limestone);
  g.box(209, 0, Z0, X1, 10, Z1, p.limestoneDamp);
  g.box(235, 0, Z0 - 3, X1, 74, Z0, p.limestone);
  g.box(235, 0, Z1, X1, 74, Z1 + 3, p.limestone);
  g.box(235, 0, Z0 - 3, X1, 10, Z0, p.limestoneDamp);
  g.box(235, 0, Z1, X1, 10, Z1 + 3, p.limestoneDamp);

  // Quoins on abutment corners
  for (let y = 24; y <= DECK_Y - 4; y += 6) {
    g.box(X0, y, Z0, X0 + 3, y + 2, Z0 + 2, p.limestoneTrim);
    g.box(X0, y, Z1 - 2, X0 + 3, y + 2, Z1, p.limestoneTrim);
    g.box(X1 - 3, y, Z0, X1, y + 2, Z0 + 2, p.limestoneTrim);
    g.box(X1 - 3, y, Z1 - 2, X1, y + 2, Z1, p.limestoneTrim);
  }

  // 3. Central cutwater pier (x = 113..143) with upstream (-Z) and downstream (+Z) triangular starlings
  g.box(113, 0, Z0, 143, DECK_Y, Z1, p.brickWarm);
  g.box(113, 0, Z0, 143, 22, Z1, p.limestone);
  g.box(113, 0, Z0, 143, 10, Z1, p.limestoneDamp);
  for (let y = 25; y <= 54; y += 6) {
    g.box(113, y, Z0, 115, y + 2, Z1, p.limestoneTrim);
    g.box(141, y, Z0, 143, y + 2, Z1, p.limestoneTrim);
  }

  // Triangular cutwater starlings projecting north (z = 10..19) and south (z = 111..120)
  for (let dz = 1; dz <= 10; dz += 1) {
    const hw = Math.max(1, 14 - Math.floor(dz * 1.3));
    const capY = 54 - Math.floor(dz * 0.8);
    g.box(PIER_CX - hw, 0, Z0 - dz, PIER_CX + hw, capY, Z0 - dz, p.limestone);
    g.box(PIER_CX - hw, 0, Z1 + dz, PIER_CX + hw, capY, Z1 + dz, p.limestone);
    g.box(PIER_CX - hw, 0, Z0 - dz, PIER_CX + hw, 10, Z0 - dz, p.limestoneDamp);
    g.box(PIER_CX - hw, 0, Z1 + dz, PIER_CX + hw, 10, Z1 + dz, p.limestoneDamp);
    g.box(PIER_CX - hw, capY, Z0 - dz, PIER_CX + hw, capY + 2, Z0 - dz, p.limestoneTrim);
    g.box(PIER_CX - hw, capY, Z1 + dz, PIER_CX + hw, capY + 2, Z1 + dz, p.limestoneTrim);
  }
  // Flood-level carved gauge stripes on south cutwater nose
  for (let y = 13; y <= 34; y += 5) {
    g.box(PIER_CX - 2, y, Z1 + 8, PIER_CX + 2, y, Z1 + 8, p.ironDark);
  }

  // 4. Twin semicircular red-brick arch spandrels, intrados ribs & mortar courses
  for (const cx of [WEST_CX, EAST_CX]) {
    for (let x = cx - ARCH_R; x <= cx + ARCH_R; x += 1) {
      const aY = archIntradosY(x, cx);
      const spandrelBase = aY + 1;

      // Main brick barrel spandrel
      g.box(x, spandrelBase, Z0, x, DECK_Y, Z1, p.brickWarm);

      // Under-cornice shadow course
      if (DECK_Y - 3 >= spandrelBase) {
        g.box(x, DECK_Y - 3, Z0, x, DECK_Y - 2, Z0, p.brickShadow);
        g.box(x, DECK_Y - 3, Z1, x, DECK_Y - 2, Z1, p.brickShadow);
      }

      // Mortar accent courses on outer faces
      for (const cy of [35, 45, 53]) {
        if (cy >= spandrelBase) {
          g.set(x, cy, Z0, p.mortarCream);
          g.set(x, cy, Z1, p.mortarCream);
        }
      }

      // Recessed brick intrados stiffening ribs along the arch underside
      for (const rz of [27, 46, 65, 84, 102]) {
        if (aY > SPRING_Y) {
          g.box(x, aY, rz, x, aY, rz + 2, p.brickDeep);
        }
      }
    }

    // Carved limestone drainage scupper spouts at arch crowns (feeds waterLayout pour flows)
    g.box(cx - 2, 55, Z1 + 1, cx + 2, 58, Z1 + 5, p.limestoneDark);
    g.box(cx - 1, 57, Z1 + 3, cx + 1, 58, Z1 + 5, p.ironDark);
  }

  // ArchitecturalRelief: twin projecting limestone arch rings + stepped abutment & pier pilasters
  const frontBridge = wallFrame(g, 'front', Z1);
  const rearBridge = wallFrame(g, 'rear', Z0);
  for (const frame of [frontBridge, rearBridge]) {
    for (const cx of [WEST_CX, EAST_CX]) {
      archRing(frame, {
        center: cx,
        spring: SPRING_Y,
        radius: ARCH_R,
        thickness: 4,
        depth: 3,
        stone: p.limestoneTrim,
        joint: p.limestoneDark,
      });
    }
    steppedPier(frame, {
      center: 30,
      base: 4,
      spring: DECK_Y - 2,
      half: 4,
      stone: p.limestone,
      trim: p.limestoneTrim,
    });
    steppedPier(frame, {
      center: 224,
      base: 4,
      spring: DECK_Y - 2,
      half: 4,
      stone: p.limestone,
      trim: p.limestoneTrim,
    });
    steppedPier(frame, {
      center: 116,
      base: 4,
      spring: 54,
      half: 3,
      stone: p.limestone,
      trim: p.limestoneTrim,
    });
    steppedPier(frame, {
      center: 140,
      base: 4,
      spring: 54,
      half: 3,
      stone: p.limestone,
      trim: p.limestoneTrim,
    });
  }

  // Wrought-iron spandrel tie-rod star anchor plates
  for (const tx of [48, 112, 144, 208]) {
    g.box(tx - 1, 48, Z0 - 1, tx + 1, 50, Z0 - 1, p.ironDark);
    g.box(tx - 1, 48, Z1 + 1, tx + 1, 50, Z1 + 1, p.ironDark);
  }

  // Horizontal limestone cornice stringcourse + dentil blocks running full bridge length at deck level
  g.box(X0, 56, Z0 - 2, X1, 58, Z0 - 1, p.limestoneTrim);
  g.box(X0, 56, Z1 + 1, X1, 58, Z1 + 2, p.limestoneTrim);
  for (let dx = X0 + 2; dx <= X1 - 2; dx += 6) {
    g.box(dx, 54, Z0 - 1, dx + 2, 55, Z0 - 1, p.limestone);
    g.box(dx, 54, Z1 + 1, dx + 2, 55, Z1 + 1, p.limestone);
  }

  // 5. Carriage Roadway Deck (y = 58), dual wheel-rut tracks & raised drainage curbs
  g.box(X0, DECK_Y, Z0 + 8, X1, DECK_Y, Z1 - 8, p.cobbleWarm);
  g.box(X0, DECK_Y, 43, X1, DECK_Y, 48, p.cobbleCool);
  g.box(X0, DECK_Y, 82, X1, DECK_Y, 87, p.cobbleCool);
  g.box(X0, DECK_Y, Z0 + 8, X1, DECK_Y, Z0 + 11, p.cobbleEdge);
  g.box(X0, DECK_Y, Z1 - 11, X1, DECK_Y, Z1 - 8, p.cobbleEdge);
  g.box(X0, DECK_Y + 1, Z0 + 8, X1, DECK_Y + 2, Z0 + 10, p.limestone);
  g.box(X0, DECK_Y + 1, Z1 - 10, X1, DECK_Y + 2, Z1 - 8, p.limestone);

  // 6. Red-brick parapets along north (z = 21..27) and south (z = 103..109) with recessed panels
  g.box(X0, DECK_Y + 1, Z0 + 1, X1, PARAPET_TOP_Y - 3, Z0 + 7, p.brickWarm);
  g.box(X0, DECK_Y + 1, Z1 - 7, X1, PARAPET_TOP_Y - 3, Z1 - 1, p.brickWarm);
  for (let px = 50; px <= 202; px += 24) {
    if (px >= 110 && px <= 144) continue;
    g.clearBox(px, DECK_Y + 5, Z0 + 1, px + 14, PARAPET_TOP_Y - 6, Z0 + 2);
    g.clearBox(px, DECK_Y + 5, Z1 - 2, px + 14, PARAPET_TOP_Y - 6, Z1 - 1);
    g.box(px, DECK_Y + 5, Z0 + 3, px + 14, PARAPET_TOP_Y - 6, Z0 + 3, p.brickDeep);
    g.box(px, DECK_Y + 5, Z1 - 3, px + 14, PARAPET_TOP_Y - 6, Z1 - 3, p.brickDeep);
  }
  g.box(X0, PARAPET_TOP_Y - 2, Z0, X1, PARAPET_TOP_Y, Z0 + 7, p.limestoneTrim);
  g.box(X0, PARAPET_TOP_Y - 2, Z1 - 7, X1, PARAPET_TOP_Y, Z1, p.limestoneTrim);

  // 7. Central Cutwater Pedestrian Refuges (north & south) with carved stone benches
  g.clearBox(120, DECK_Y + 1, Z0, 136, PARAPET_TOP_Y, Z0 + 7);
  g.clearBox(120, DECK_Y + 1, Z1 - 7, 136, PARAPET_TOP_Y, Z1);

  // North refuge deck & surrounding parapet
  g.box(118, 53, 13, 138, DECK_Y, Z0 + 2, p.limestone);
  g.box(118, DECK_Y + 1, 13, 138, PARAPET_TOP_Y - 3, 15, p.brickWarm);
  g.box(118, DECK_Y + 1, 13, 120, PARAPET_TOP_Y - 3, Z0 + 3, p.brickWarm);
  g.box(136, DECK_Y + 1, 13, 138, PARAPET_TOP_Y - 3, Z0 + 3, p.brickWarm);
  g.box(118, PARAPET_TOP_Y - 2, 12, 138, PARAPET_TOP_Y, 16, p.limestoneTrim);
  g.box(118, PARAPET_TOP_Y - 2, 12, 120, PARAPET_TOP_Y, Z0 + 4, p.limestoneTrim);
  g.box(136, PARAPET_TOP_Y - 2, 12, 138, PARAPET_TOP_Y, Z0 + 4, p.limestoneTrim);
  g.box(122, DECK_Y + 1, 16, 134, DECK_Y + 6, 19, p.limestoneTrim);
  g.box(122, DECK_Y + 1, 16, 124, DECK_Y + 5, 19, p.limestoneDark);
  g.box(132, DECK_Y + 1, 16, 134, DECK_Y + 5, 19, p.limestoneDark);

  // South refuge deck & surrounding parapet
  g.box(118, 53, Z1 - 2, 138, DECK_Y, 117, p.limestone);
  g.box(118, DECK_Y + 1, 115, 138, PARAPET_TOP_Y - 3, 117, p.brickWarm);
  g.box(118, DECK_Y + 1, Z1 - 3, 120, PARAPET_TOP_Y - 3, 117, p.brickWarm);
  g.box(136, DECK_Y + 1, Z1 - 3, 138, PARAPET_TOP_Y - 3, 117, p.brickWarm);
  g.box(118, PARAPET_TOP_Y - 2, 114, 138, PARAPET_TOP_Y, 118, p.limestoneTrim);
  g.box(118, PARAPET_TOP_Y - 2, Z1 - 4, 120, PARAPET_TOP_Y, 118, p.limestoneTrim);
  g.box(136, PARAPET_TOP_Y - 2, Z1 - 4, 138, PARAPET_TOP_Y, 118, p.limestoneTrim);
  g.box(122, DECK_Y + 1, 111, 134, DECK_Y + 6, 114, p.limestoneTrim);
  g.box(122, DECK_Y + 1, 111, 124, DECK_Y + 5, 114, p.limestoneDark);
  g.box(132, DECK_Y + 1, 111, 134, DECK_Y + 5, 114, p.limestoneDark);

  // 8. Northwest Bridgehead Red-Brick Toll & Watch Kiosk (x = 16..43, z = 20..40, y = 59..96)
  const KX0 = 16;
  const KX1 = 43;
  const KZ0 = 20;
  const KZ1 = 40;
  const K_EAVE_Y = 96;
  g.box(KX0, DECK_Y + 1, KZ0, KX1, K_EAVE_Y, KZ1, p.brickWarm);
  g.clearBox(KX0 + 3, DECK_Y + 1, KZ0 + 3, KX1 - 3, K_EAVE_Y - 3, KZ1 - 3);
  g.box(KX0, DECK_Y + 1, KZ0, KX1, DECK_Y + 6, KZ1, p.limestone);
  g.clearBox(KX0 + 3, DECK_Y + 1, KZ0 + 3, KX1 - 3, DECK_Y + 6, KZ1 - 3);
  // Under-eave shadow band
  g.box(KX0, K_EAVE_Y - 3, KZ0, KX1, K_EAVE_Y - 1, KZ1, p.brickShadow);
  g.clearBox(KX0 + 3, K_EAVE_Y - 3, KZ0 + 3, KX1 - 3, K_EAVE_Y - 1, KZ1 - 3);
  // Corner limestone quoins on kiosk
  for (let y = DECK_Y + 9; y <= K_EAVE_Y - 4; y += 6) {
    g.box(KX0, y, KZ0, KX0 + 2, y + 2, KZ0 + 2, p.limestoneTrim);
    g.box(KX1 - 2, y, KZ0, KX1, y + 2, KZ0 + 2, p.limestoneTrim);
    g.box(KX0, y, KZ1 - 2, KX0 + 2, y + 2, KZ1, p.limestoneTrim);
    g.box(KX1 - 2, y, KZ1 - 2, KX1, y + 2, KZ1, p.limestoneTrim);
  }
  // Walkable kiosk entrance doorway on +X side
  g.clearBox(KX1 - 3, DECK_Y + 1, 26, KX1 + 1, DECK_Y + 29, 34);
  g.box(KX1 - 2, DECK_Y + 30, 24, KX1 + 1, DECK_Y + 32, 36, p.limestoneTrim);

  // Arched toll counter window on +Z side with ArchitecturalRelief archRing
  g.clearBox(24, DECK_Y + 11, KZ1 - 3, 34, DECK_Y + 24, KZ1 + 1);
  g.box(22, DECK_Y + 9, KZ1 - 2, 36, DECK_Y + 10, KZ1 + 2, p.limestoneTrim);
  const kioskFront = wallFrame(g, 'front', KZ1);
  archRing(kioskFront, {
    center: 29,
    spring: DECK_Y + 21,
    radius: 5,
    thickness: 2,
    depth: 2,
    stone: p.limestoneTrim,
    joint: p.limestoneDark,
  });
  g.box(29, DECK_Y + 11, KZ1, 29, DECK_Y + 24, KZ1, p.oakDark);

  // Kiosk interior counter desk & iron-bound toll coffer
  g.box(21, DECK_Y + 1, 34, 37, DECK_Y + 9, 37, p.oakWarm);
  g.box(20, DECK_Y + 10, 33, 38, DECK_Y + 10, 38, p.oakEnd);
  g.box(21, DECK_Y + 1, 24, 26, DECK_Y + 8, 29, p.oakDark);
  g.box(21, DECK_Y + 4, 24, 26, DECK_Y + 5, 29, p.ironDark);
  g.box(23, DECK_Y + 6, 29, 24, DECK_Y + 7, 29, p.brassWarm);

  // Exterior tariff notice board mounted on kiosk +Z wall
  g.box(37, DECK_Y + 10, KZ1 + 1, 42, DECK_Y + 21, KZ1 + 2, p.oakDark);
  g.box(38, DECK_Y + 11, KZ1 + 2, 41, DECK_Y + 20, KZ1 + 2, p.mortarCream);

  // Hipped blue-slate kiosk roof (y = 96..113) with raised hip ribs + copper ridge finial
  for (let step = 0; step <= 13; step += 1) {
    const ry = K_EAVE_Y + step;
    const rx0 = KX0 - 2 + step;
    const rx1 = KX1 + 2 - step;
    const rz0 = KZ0 - 2 + Math.min(10, step);
    const rz1 = KZ1 + 2 - Math.min(10, step);
    if (rx0 <= rx1 && rz0 <= rz1) {
      g.box(rx0, ry, rz0, rx1, ry, rz1, step % 2 === 0 ? p.slateBlue : p.slateDark);
      // Raised corner hip ribs
      g.set(rx0, ry + 1, rz0, p.slateRib);
      g.set(rx1, ry + 1, rz0, p.slateRib);
      g.set(rx0, ry + 1, rz1, p.slateRib);
      g.set(rx1, ry + 1, rz1, p.slateRib);
    }
  }
  g.box(26, K_EAVE_Y + 14, 29, 33, K_EAVE_Y + 16, 31, p.copperPatina);
  g.box(29, K_EAVE_Y + 17, 29, 30, K_EAVE_Y + 21, 31, p.brassWarm);

  // Brick hearth chimney stack rising from kiosk roof with stepped cap
  g.box(19, DECK_Y + 1, 21, 24, K_EAVE_Y + 25, 26, p.brickBurnt);
  g.box(18, K_EAVE_Y + 23, 20, 25, K_EAVE_Y + 24, 27, p.brickDeep);
  g.box(17, K_EAVE_Y + 25, 19, 26, K_EAVE_Y + 27, 28, p.limestoneTrim);
  g.box(19, K_EAVE_Y + 28, 21, 24, K_EAVE_Y + 28, 26, p.limestoneDark);

  // 9. Six Wrought-Iron Bridge Lamp Standards (4 corners with banner arms + 2 central refuges)
  buildLampStandard(g, 13, 23, DECK_Y + 1, p, +1);
  buildLampStandard(g, 13, 107, DECK_Y + 1, p, +1);
  buildLampStandard(g, 242, 23, DECK_Y + 1, p, -1);
  buildLampStandard(g, 242, 107, DECK_Y + 1, p, -1);
  buildLampStandard(g, PIER_CX, 14, DECK_Y + 1, p, 0);
  buildLampStandard(g, PIER_CX, 116, DECK_Y + 1, p, 0);

  // 10. Stone approach bollards at far west & east bridgeheads
  for (const bx of [8, 245]) {
    for (const bz of [29, 100]) {
      g.box(bx, DECK_Y + 1, bz, bx + 2, DECK_Y + 13, bz + 2, p.limestone);
      g.box(bx, DECK_Y + 14, bz, bx + 2, DECK_Y + 15, bz + 2, p.limestoneTrim);
    }
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildTollGateGrid(p) {
  const sg = new VoxelCraftGrid(10, 26, 48, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 7, 21, 7, p.ironDark);
  sg.box(3, 14, 3, 6, 18, 6, p.brassWarm);
  sg.box(2, 13, 0, 7, 18, 4, p.oakDark);
  for (let z = 5; z <= 44; z += 1) {
    const col = Math.floor(z / 6) % 2 === 0 ? p.tollRed : p.limestoneTrim;
    sg.box(3, 14, z, 5, 16, z, col);
  }
  sg.box(3, 14, 45, 5, 16, 47, p.brassWarm);
  return sg;
}

function buildRiverLanternGrid(p) {
  const sg = new VoxelCraftGrid(11, 16, 11, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 8, 1, 8, p.ironDark);
  for (const x of [2, 8]) {
    for (const z of [2, 8]) {
      sg.box(x, 2, z, x, 8, z, p.ironDark);
    }
  }
  sg.box(4, 2, 4, 6, 6, 6, p.lanternGlow, 'emissive_glow');
  sg.box(2, 9, 2, 8, 9, 8, p.ironDark);
  sg.box(3, 10, 3, 7, 11, 7, p.brassWarm);
  sg.box(5, 12, 5, 5, 15, 5, p.ironDark);
  return sg;
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.76,
    metalness: 0.3,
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
    id: "west_arch_river_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 23008,
    spillRimY: 1.3125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_arch_river_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.9688,
          y: 1.3125,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.55,
      }),
      Object.freeze({
        id: "west_arch_river_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.9688,
          y: 1.4625,
          z: -2.8188,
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
    id: "east_arch_river_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 23008,
    spillRimY: 1.3125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_arch_river_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0313,
          y: 1.3125,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.55,
      }),
      Object.freeze({
        id: "east_arch_river_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0313,
          y: 1.4625,
          z: -2.8188,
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
    id: "west_arch_river_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.9688,
      y: 1.5625,
      z: 0,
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
  const g = buildMainBridgeGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // Glass panes: 2 on toll kiosk window + 8 on the 4 corner carriage lamps
  const glassPanes = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(26.5), toY(DECK_Y + 17.5), toZ(40.2)]),
      size: Object.freeze([0.3, 0.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8ecfa,
      opacity: 0.42,
    }),
    Object.freeze({
      position: Object.freeze([toX(31.5), toY(DECK_Y + 17.5), toZ(40.2)]),
      size: Object.freeze([0.3, 0.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8ecfa,
      opacity: 0.42,
    }),
    ...[
      [13, 23],
      [13, 107],
      [242, 23],
      [242, 107],
    ].flatMap(([lx, lz]) => [
      Object.freeze({
        position: Object.freeze([toX(lx), toY(DECK_Y + 49), toZ(lz + 3.1)]),
        size: Object.freeze([0.32, 0.44]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xffe8b6,
        opacity: 0.38,
      }),
      Object.freeze({
        position: Object.freeze([toX(lx + 3.1), toY(DECK_Y + 49), toZ(lz)]),
        size: Object.freeze([0.32, 0.44]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xffe8b6,
        opacity: 0.38,
      }),
    ]),
  ]);

  // Cloth parts: 4 crimson-gold imperial highway bridge pennants hanging from corner lamp arms
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(20), +(toY(DECK_Y + 35) - 0.48).toFixed(4), toZ(23.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f2420,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(20), +(toY(DECK_Y + 35) - 0.48).toFixed(4), toZ(107.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc28f34,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toX(235), +(toY(DECK_Y + 35) - 0.48).toFixed(4), toZ(23.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc28f34,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(235), +(toY(DECK_Y + 35) - 0.48).toFixed(4), toZ(107.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f2420,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.3,
    }),
  ]);

  // Strict v2 waterLayout: 2 dry-masonry arch river channels + 2 spandrel drainage scupper pour flows
  

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const gatePivot = Object.freeze([toX(43), toY(DECK_Y + 1), toZ(61)]);
  const westLanternPivot = Object.freeze([toX(WEST_CX), toY(37), toZ(Z1 - 2)]);
  const eastLanternPivot = Object.freeze([toX(EAST_CX), toY(37), toZ(Z1 - 2)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: westLanternPivot }),
    Object.freeze({ ...kineticParts[2], pivot: eastLanternPivot }),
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

  const gateNode = buildKineticSubNode(GATE_NODE, buildTollGateGrid(p), gatePivot, lodLevel);
  const westNode = buildKineticSubNode(WEST_RIVER_LANTERN, buildRiverLanternGrid(p), westLanternPivot, lodLevel);
  const eastNode = buildKineticSubNode(EAST_RIVER_LANTERN, buildRiverLanternGrid(p), eastLanternPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    westNode,
    eastNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.25,7.875,7],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.1,"hz":2.8,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
