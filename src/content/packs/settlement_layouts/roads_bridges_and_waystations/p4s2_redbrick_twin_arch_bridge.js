/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_redbrick_twin_arch_bridge.js
 * Phase 4 Wave P4B16 (Seat neon03) Building Asset Upgrade:
 * `c10_rdw_redbrick_twin_arch_bridge` - 红砖双拱桥 (Red-Brick Twin-Arch Carriage Bridge).
 *
 * Imperial Highway Masonry & Interactive Upgrades:
 *  - Grounded dry-stone riverbed apron (`y = 0`) carrying twin semicircular kiln-fired
 *    red-brick arch vaults (4.0m clear span each), projecting pale limestone voussoirs,
 *    proud keystones, recessed intrados brick ribs, and massive triangular limestone
 *    cutwater starlings on the central pier.
 *  - Open dry-masonry twin arch river channels wired via `waterLayout` v2 (2 arch channel
 *    pools + 2 bridge-spandrel drainage scupper `pour` flows; zero static water voxels).
 *  - Wide cobblestone carriage roadway (`3.6m` deck elevation) with dual cool-granite
 *    wheel-rut tracks, raised drainage curbs, recessed brick parapets, twin central
 *    cutwater pedestrian refuges with stone benches, and a northwest red-brick toll
 *    and watch kiosk with arched window (`glassPanes`), hipped slate roof, and hearth stack.
 *  - Six wrought-iron bridge lamp standards (`emissive_glow` 3x3x3 cores + 10 `glassPanes`),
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

export const entryId = 'c10_rdw_redbrick_twin_arch_bridge';

const VS = 0.1; // 0.10m per voxel
const W = 160;
const H = 88;
const D = 82;

const X0 = 4;
const X1 = 155;
const Z0 = 12;
const Z1 = 69;

const WEST_CX = 50; // clear arch span x = 30..70 (4.0m)
const EAST_CX = 110; // clear arch span x = 90..130 (4.0m)
const PIER_CX = 80; // central cutwater pier x = 71..89
const SPRING_Y = 12;
const ARCH_R = 20;
const DECK_Y = 36; // 3.6m carriage roadway elevation
const PARAPET_TOP_Y = 49; // 4.9m limestone coping crest

// Twin dry-masonry arch river channels (zero static water voxels)
const WATER_FLOOR_Y = 3;
const WATER_LEVEL_Y = 9;
const WATER_RIM_Y = 13;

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
    // Kiln-fired red brick & mortar
    brickWarm: paint('ashlar', 0x9b4433),
    brickDeep: paint('ashlar', 0x7e3426),
    brickBurnt: paint('ashlar', 0x67291e),
    mortarCream: paint('plaster', 0xcbbda5),

    // Dressed pale limestone & granite river masonry
    limestone: paint('ashlar', 0xc9c2b2),
    limestoneTrim: paint('ashlar', 0xd8d1c2),
    limestoneDark: paint('ashlar', 0x9b9485),
    riverbedStone: paint('ashlar', 0x6a6e6a),
    mossStone: paint('ashlar', 0x5d6e52),

    // Carriage cobblestone pavers & wheel-rut tracks
    cobbleWarm: paint('ashlar', 0x8d8578),
    cobbleCool: paint('ashlar', 0x6f757c),

    // Kiosk timber, slate roof & copper trim
    oakDark: paint('timber', 0x5c3e26),
    oakWarm: paint('timber', 0x7d5736),
    slateBlue: paint('tile', 0x455364),
    slateDark: paint('tile', 0x34404f),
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
  // Grounded limestone pedestal welded into the parapet
  g.box(cx - 2, baseY, cz - 2, cx + 2, baseY + 12, cz + 2, p.limestone);
  g.box(cx - 2, baseY + 12, cz - 2, cx + 2, baseY + 13, cz + 2, p.limestoneTrim);

  // Wrought-iron shaft
  g.box(cx - 1, baseY + 14, cz - 1, cx, baseY + 26, cz, p.ironDark);
  g.box(cx - 1, baseY + 14, cz - 1, cx + 1, baseY + 15, cz + 1, p.ironDark);

  // Optional banner arm extending inward along X
  if (bannerDirX !== 0) {
    const xStart = bannerDirX > 0 ? cx : cx - 6;
    const xEnd = bannerDirX > 0 ? cx + 6 : cx;
    g.box(xStart, baseY + 22, cz, xEnd, baseY + 23, cz, p.ironDark);
    const tipX = bannerDirX > 0 ? cx + 6 : cx - 6;
    g.box(tipX, baseY + 22, cz, tipX, baseY + 23, cz, p.brassWarm);
  }

  // Lantern iron tray (5x5), 4 corner mullions, 3x3x3 emissive_glow core, and pyramidal cap
  const trayY = baseY + 27;
  g.box(cx - 2, trayY, cz - 2, cx + 2, trayY, cz + 2, p.ironDark);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, trayY + 1, cz + dz, cx + dx, trayY + 5, cz + dz, p.ironDark);
    }
  }
  // 3x3x3 emissive_glow core seated directly on trayY (6-connected)
  g.box(cx - 1, trayY + 1, cz - 1, cx + 1, trayY + 3, cz + 1, p.lanternGlow, 'emissive_glow');

  // Pyramidal lantern cap + brass finial
  g.box(cx - 2, trayY + 6, cz - 2, cx + 2, trayY + 6, cz + 2, p.ironDark);
  g.box(cx - 1, trayY + 7, cz - 1, cx + 1, trayY + 7, cz + 1, p.ironDark);
  g.set(cx, trayY + 8, cz, p.brassWarm);
}

// ---------------------------------------------------------------------------
// Main Bridge Sculptor
// ---------------------------------------------------------------------------

function buildMainBridgeGrid(p) {
  const g = grid(W, H, D, VS);

  // 1. Continuous dry-stone riverbed apron grounded at y = 0..2
  g.box(X0, 0, Z0 - 2, X1, 2, Z1 + 2, p.riverbedStone);
  for (let x = X0; x <= X1; x += 6) {
    g.box(x, 2, Z0 - 2, Math.min(X1, x + 2), 2, Z0 - 1, p.mossStone);
    g.box(x, 2, Z1 + 1, Math.min(X1, x + 2), 2, Z1 + 2, p.mossStone);
  }

  // 2. West & East stone/brick abutments with flared approach wing walls
  g.box(X0, 0, Z0, 29, DECK_Y, Z1, p.brickWarm);
  g.box(X0, 0, Z0, 29, 13, Z1, p.limestone);
  g.box(X0, 0, Z0, 29, 5, Z1, p.limestoneDark);
  g.box(X0, 0, Z0 - 2, 12, 46, Z0, p.limestone);
  g.box(X0, 0, Z1, 12, 46, Z1 + 2, p.limestone);

  g.box(131, 0, Z0, X1, DECK_Y, Z1, p.brickWarm);
  g.box(131, 0, Z0, X1, 13, Z1, p.limestone);
  g.box(131, 0, Z0, X1, 5, Z1, p.limestoneDark);
  g.box(147, 0, Z0 - 2, X1, 46, Z0, p.limestone);
  g.box(147, 0, Z1, X1, 46, Z1 + 2, p.limestone);

  // 3. Central cutwater pier (x = 71..89) with upstream (-Z) and downstream (+Z) triangular starlings
  g.box(71, 0, Z0, 89, DECK_Y, Z1, p.brickWarm);
  g.box(71, 0, Z0, 89, 14, Z1, p.limestone);
  g.box(71, 0, Z0, 89, 5, Z1, p.limestoneDark);
  for (let y = 16; y <= 34; y += 4) {
    g.box(71, y, Z0, 72, y + 1, Z1, p.limestoneTrim);
    g.box(88, y, Z0, 89, y + 1, Z1, p.limestoneTrim);
  }

  // Triangular cutwater starlings projecting north (z = 6..11) and south (z = 70..75)
  for (let dz = 1; dz <= 6; dz += 1) {
    const hw = Math.max(1, 9 - Math.floor(dz * 1.35));
    const capY = 34 - Math.floor(dz * 0.8);
    g.box(PIER_CX - hw, 0, Z0 - dz, PIER_CX + hw, capY, Z0 - dz, p.limestone);
    g.box(PIER_CX - hw, 0, Z1 + dz, PIER_CX + hw, capY, Z1 + dz, p.limestone);
    g.box(PIER_CX - hw, 0, Z0 - dz, PIER_CX + hw, 5, Z0 - dz, p.limestoneDark);
    g.box(PIER_CX - hw, 0, Z1 + dz, PIER_CX + hw, 5, Z1 + dz, p.limestoneDark);
    g.box(PIER_CX - hw, capY, Z0 - dz, PIER_CX + hw, capY + 1, Z0 - dz, p.limestoneTrim);
    g.box(PIER_CX - hw, capY, Z1 + dz, PIER_CX + hw, capY + 1, Z1 + dz, p.limestoneTrim);
  }
  // Flood-level carved gauge stripes on south cutwater nose
  for (let y = 8; y <= 20; y += 3) {
    g.box(PIER_CX - 1, y, Z1 + 5, PIER_CX + 1, y, Z1 + 5, p.ironDark);
  }

  // 4. Twin semicircular red-brick arch spandrels, intrados ribs, limestone voussoirs & keystones
  for (const cx of [WEST_CX, EAST_CX]) {
    for (let x = cx - ARCH_R; x <= cx + ARCH_R; x += 1) {
      const aY = archIntradosY(x, cx);
      const spandrelBase = aY + 1;

      // Main brick barrel spandrel
      g.box(x, spandrelBase, Z0, x, DECK_Y, Z1, p.brickWarm);

      // Mortar accent courses on outer faces
      for (const cy of [22, 28, 34]) {
        if (cy >= spandrelBase) {
          g.set(x, cy, Z0, p.mortarCream);
          g.set(x, cy, Z1, p.mortarCream);
        }
      }

      // Recessed brick intrados stiffening ribs along the arch underside
      for (const rz of [17, 29, 41, 53, 64]) {
        if (aY > SPRING_Y) {
          g.box(x, aY, rz, x, aY, rz + 1, p.brickDeep);
        }
      }

      // Projecting pale limestone voussoir ring on both north (Z0-1) and south (Z1+1) facades
      const vTop = Math.min(DECK_Y, spandrelBase + 2);
      const isAlt = Math.abs(x - cx) % 4 < 2;
      const vColor = isAlt ? p.limestoneTrim : p.limestone;
      g.box(x, spandrelBase, Z0 - 1, x, vTop, Z0 - 1, vColor);
      g.box(x, spandrelBase, Z1 + 1, x, vTop, Z1 + 1, vColor);
    }

    // Proud limestone keystones at arch crowns
    g.box(cx - 2, 32, Z0 - 2, cx + 2, 36, Z0 - 1, p.limestoneTrim);
    g.box(cx - 2, 32, Z1 + 1, cx + 2, 36, Z1 + 2, p.limestoneTrim);

    // Carved limestone drainage scupper spouts at arch crowns (feeds waterLayout pour flows)
    g.box(cx - 1, 35, Z1 + 1, cx + 1, 36, Z1 + 3, p.limestoneDark);
    g.box(cx, 36, Z1 + 2, cx, 36, Z1 + 3, p.ironDark);
  }

  // Horizontal limestone cornice stringcourse running full bridge length at deck level
  g.box(X0, 35, Z0 - 1, X1, 36, Z0 - 1, p.limestoneTrim);
  g.box(X0, 35, Z1 + 1, X1, 36, Z1 + 1, p.limestoneTrim);

  // 5. Carriage Roadway Deck (y = 36), dual wheel-rut tracks & raised drainage curbs
  g.box(X0, DECK_Y, Z0 + 5, X1, DECK_Y, Z1 - 5, p.cobbleWarm);
  g.box(X0, DECK_Y, 27, X1, DECK_Y, 30, p.cobbleCool);
  g.box(X0, DECK_Y, 51, X1, DECK_Y, 54, p.cobbleCool);
  g.box(X0, DECK_Y + 1, Z0 + 5, X1, DECK_Y + 1, Z0 + 6, p.limestone);
  g.box(X0, DECK_Y + 1, Z1 - 6, X1, DECK_Y + 1, Z1 - 5, p.limestone);

  // 6. Red-brick parapets along north (z = 13..16) and south (z = 65..68) with recessed panels
  g.box(X0, DECK_Y + 1, Z0 + 1, X1, PARAPET_TOP_Y - 2, Z0 + 4, p.brickWarm);
  g.box(X0, DECK_Y + 1, Z1 - 4, X1, PARAPET_TOP_Y - 2, Z1 - 1, p.brickWarm);
  for (let px = 32; px <= 126; px += 16) {
    if (px >= 70 && px <= 88) continue;
    g.clearBox(px, DECK_Y + 4, Z0 + 1, px + 8, PARAPET_TOP_Y - 4, Z0 + 1);
    g.clearBox(px, DECK_Y + 4, Z1 - 1, px + 8, PARAPET_TOP_Y - 4, Z1 - 1);
    g.box(px, DECK_Y + 4, Z0 + 2, px + 8, PARAPET_TOP_Y - 4, Z0 + 2, p.brickDeep);
    g.box(px, DECK_Y + 4, Z1 - 2, px + 8, PARAPET_TOP_Y - 4, Z1 - 2, p.brickDeep);
  }
  g.box(X0, PARAPET_TOP_Y - 1, Z0, X1, PARAPET_TOP_Y, Z0 + 4, p.limestoneTrim);
  g.box(X0, PARAPET_TOP_Y - 1, Z1 - 4, X1, PARAPET_TOP_Y, Z1, p.limestoneTrim);

  // 7. Central Cutwater Pedestrian Refuges (north & south) with carved stone benches
  g.clearBox(75, DECK_Y + 1, Z0, 85, PARAPET_TOP_Y, Z0 + 4);
  g.clearBox(75, DECK_Y + 1, Z1 - 4, 85, PARAPET_TOP_Y, Z1);

  // North refuge deck & surrounding parapet
  g.box(74, 33, 8, 86, DECK_Y, Z0 + 1, p.limestone);
  g.box(74, DECK_Y + 1, 8, 86, PARAPET_TOP_Y - 2, 9, p.brickWarm);
  g.box(74, DECK_Y + 1, 8, 75, PARAPET_TOP_Y - 2, Z0 + 2, p.brickWarm);
  g.box(85, DECK_Y + 1, 8, 86, PARAPET_TOP_Y - 2, Z0 + 2, p.brickWarm);
  g.box(74, PARAPET_TOP_Y - 1, 8, 86, PARAPET_TOP_Y, 10, p.limestoneTrim);
  g.box(74, PARAPET_TOP_Y - 1, 8, 75, PARAPET_TOP_Y, Z0 + 3, p.limestoneTrim);
  g.box(85, PARAPET_TOP_Y - 1, 8, 86, PARAPET_TOP_Y, Z0 + 3, p.limestoneTrim);
  g.box(76, DECK_Y + 1, 10, 84, DECK_Y + 4, 12, p.limestoneTrim);

  // South refuge deck & surrounding parapet
  g.box(74, 33, Z1 - 1, 86, DECK_Y, 73, p.limestone);
  g.box(74, DECK_Y + 1, 72, 86, PARAPET_TOP_Y - 2, 73, p.brickWarm);
  g.box(74, DECK_Y + 1, Z1 - 2, 75, PARAPET_TOP_Y - 2, 73, p.brickWarm);
  g.box(85, DECK_Y + 1, Z1 - 2, 86, PARAPET_TOP_Y - 2, 73, p.brickWarm);
  g.box(74, PARAPET_TOP_Y - 1, 71, 86, PARAPET_TOP_Y, 73, p.limestoneTrim);
  g.box(74, PARAPET_TOP_Y - 1, Z1 - 3, 75, PARAPET_TOP_Y, 73, p.limestoneTrim);
  g.box(85, PARAPET_TOP_Y - 1, Z1 - 3, 86, PARAPET_TOP_Y, 73, p.limestoneTrim);
  g.box(76, DECK_Y + 1, 69, 84, DECK_Y + 4, 71, p.limestoneTrim);

  // 8. Northwest Bridgehead Red-Brick Toll & Watch Kiosk (x = 10..27, z = 12..25, y = 37..60)
  const KX0 = 10;
  const KX1 = 27;
  const KZ0 = 12;
  const KZ1 = 25;
  const K_EAVE_Y = 60;
  g.box(KX0, DECK_Y + 1, KZ0, KX1, K_EAVE_Y, KZ1, p.brickWarm);
  g.clearBox(KX0 + 2, DECK_Y + 1, KZ0 + 2, KX1 - 2, K_EAVE_Y - 2, KZ1 - 2);
  g.box(KX0, DECK_Y + 1, KZ0, KX1, DECK_Y + 4, KZ1, p.limestone);
  g.clearBox(KX0 + 2, DECK_Y + 1, KZ0 + 2, KX1 - 2, DECK_Y + 4, KZ1 - 2);
  for (let y = DECK_Y + 6; y <= K_EAVE_Y - 2; y += 4) {
    g.box(KX0, y, KZ0, KX0 + 1, y + 1, KZ0 + 1, p.limestoneTrim);
    g.box(KX1 - 1, y, KZ0, KX1, y + 1, KZ0 + 1, p.limestoneTrim);
    g.box(KX0, y, KZ1 - 1, KX0 + 1, y + 1, KZ1, p.limestoneTrim);
    g.box(KX1 - 1, y, KZ1 - 1, KX1, y + 1, KZ1, p.limestoneTrim);
  }
  // Walkable kiosk entrance doorway on +X side
  g.clearBox(KX1 - 1, DECK_Y + 1, 16, KX1, DECK_Y + 18, 21);
  g.box(KX1 - 1, DECK_Y + 19, 15, KX1, DECK_Y + 20, 22, p.limestoneTrim);

  // Arched toll counter window on +Z side
  g.clearBox(15, DECK_Y + 7, KZ1 - 1, 21, DECK_Y + 15, KZ1);
  g.box(14, DECK_Y + 6, KZ1 - 1, 22, DECK_Y + 6, KZ1 + 1, p.limestoneTrim);
  g.box(14, DECK_Y + 16, KZ1 - 1, 22, DECK_Y + 17, KZ1, p.limestoneTrim);
  g.box(18, DECK_Y + 7, KZ1, 18, DECK_Y + 15, KZ1, p.oakDark);

  // Kiosk interior counter desk & iron-bound toll coffer
  g.box(13, DECK_Y + 1, 21, 23, DECK_Y + 6, 23, p.oakWarm);
  g.box(13, DECK_Y + 1, 15, 16, DECK_Y + 5, 18, p.oakDark);
  g.box(13, DECK_Y + 3, 15, 16, DECK_Y + 3, 18, p.ironDark);
  g.box(14, DECK_Y + 4, 18, 15, DECK_Y + 4, 18, p.brassWarm);

  // Exterior tariff notice board mounted on kiosk +Z wall
  g.box(23, DECK_Y + 6, KZ1 + 1, 26, DECK_Y + 13, KZ1 + 1, p.oakDark);
  g.box(24, DECK_Y + 7, KZ1 + 1, 25, DECK_Y + 12, KZ1 + 1, p.mortarCream);

  // Hipped blue-slate kiosk roof (y = 60..71) + copper ridge finial
  for (let step = 0; step <= 8; step += 1) {
    const ry = K_EAVE_Y + step;
    const rx0 = KX0 - 1 + step;
    const rx1 = KX1 + 1 - step;
    const rz0 = KZ0 - 1 + Math.min(6, step);
    const rz1 = KZ1 + 1 - Math.min(6, step);
    if (rx0 <= rx1 && rz0 <= rz1) {
      g.box(rx0, ry, rz0, rx1, ry, rz1, step % 2 === 0 ? p.slateBlue : p.slateDark);
    }
  }
  g.box(16, K_EAVE_Y + 9, 18, 21, K_EAVE_Y + 10, 19, p.copperPatina);
  g.box(18, K_EAVE_Y + 11, 18, 19, K_EAVE_Y + 13, 19, p.brassWarm);

  // Brick hearth chimney stack rising from kiosk roof
  g.box(12, DECK_Y + 1, 13, 15, K_EAVE_Y + 16, 16, p.brickBurnt);
  g.box(11, K_EAVE_Y + 16, 12, 16, K_EAVE_Y + 17, 17, p.limestoneTrim);

  // 9. Six Wrought-Iron Bridge Lamp Standards (4 corners with banner arms + 2 central refuges)
  buildLampStandard(g, 8, 14, DECK_Y + 1, p, +1);
  buildLampStandard(g, 8, 67, DECK_Y + 1, p, +1);
  buildLampStandard(g, 151, 14, DECK_Y + 1, p, -1);
  buildLampStandard(g, 151, 67, DECK_Y + 1, p, -1);
  buildLampStandard(g, PIER_CX, 9, DECK_Y + 1, p, 0);
  buildLampStandard(g, PIER_CX, 72, DECK_Y + 1, p, 0);

  // 10. Stone approach bollards at far west & east bridgeheads
  for (const bx of [5, 154]) {
    for (const bz of [18, 63]) {
      g.box(bx, DECK_Y + 1, bz, bx + 1, DECK_Y + 8, bz + 1, p.limestone);
      g.box(bx, DECK_Y + 9, bz, bx + 1, DECK_Y + 9, bz + 1, p.limestoneTrim);
    }
  }

  return g;
}

// ---------------------------------------------------------------------------
// Separable Kinetic Sub-Meshes (localMinY = 0, zero double-offset)
// ---------------------------------------------------------------------------

function buildTollGateGrid(p) {
  const sg = new VoxelCraftGrid(6, 16, 30, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 4, 13, 4, p.ironDark);
  sg.box(2, 9, 2, 3, 11, 3, p.brassWarm);
  sg.box(1, 8, 0, 4, 11, 2, p.oakDark);
  for (let z = 3; z <= 27; z += 1) {
    const col = Math.floor(z / 4) % 2 === 0 ? p.tollRed : p.limestoneTrim;
    sg.box(2, 9, z, 3, 10, z, col);
  }
  sg.box(2, 9, 28, 3, 10, 29, p.brassWarm);
  return sg;
}

function buildRiverLanternGrid(p) {
  const sg = new VoxelCraftGrid(7, 10, 7, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 5, 0, 5, p.ironDark);
  for (const x of [1, 5]) {
    for (const z of [1, 5]) {
      sg.box(x, 1, z, x, 5, z, p.ironDark);
    }
  }
  sg.box(2, 1, 2, 4, 3, 4, p.lanternGlow, 'emissive_glow');
  sg.box(1, 5, 1, 5, 5, 5, p.ironDark);
  sg.box(2, 6, 2, 4, 6, 4, p.brassWarm);
  sg.box(3, 7, 3, 3, 9, 3, p.ironDark);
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

export function build(id = entryId, ctx = {}) {
  const p = makePalette();
  const g = buildMainBridgeGrid(p);

  const occ = measureOccupied(g);
  const toX = (vx) => +((vx - occ.cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - occ.minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - occ.cz) * VS).toFixed(4);

  // Glass panes: 2 on toll kiosk window + 8 on the 4 corner carriage lamps
  const glassPanes = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(16.5), toY(DECK_Y + 11), toZ(25.1)]),
      size: Object.freeze([0.3, 0.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8ecfa,
      opacity: 0.42,
    }),
    Object.freeze({
      position: Object.freeze([toX(20.0), toY(DECK_Y + 11), toZ(25.1)]),
      size: Object.freeze([0.3, 0.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8ecfa,
      opacity: 0.42,
    }),
    ...[
      [8, 14],
      [8, 67],
      [151, 14],
      [151, 67],
    ].flatMap(([lx, lz]) => [
      Object.freeze({
        position: Object.freeze([toX(lx), toY(DECK_Y + 31), toZ(lz + 2.05)]),
        size: Object.freeze([0.32, 0.44]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xffe8b6,
        opacity: 0.38,
      }),
      Object.freeze({
        position: Object.freeze([toX(lx + 2.05), toY(DECK_Y + 31), toZ(lz)]),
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
      position: Object.freeze([toX(12.5), +(toY(DECK_Y + 22) - 0.48).toFixed(4), toZ(14.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f2420,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(12.5), +(toY(DECK_Y + 22) - 0.48).toFixed(4), toZ(67.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc28f34,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toX(147.5), +(toY(DECK_Y + 22) - 0.48).toFixed(4), toZ(14.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc28f34,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(147.5), +(toY(DECK_Y + 22) - 0.48).toFixed(4), toZ(67.5)]),
      size: Object.freeze([0.46, 0.96]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f2420,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.3,
    }),
  ]);

  // Strict v2 waterLayout: 2 dry-masonry arch river channels + 2 spandrel drainage scupper pour flows
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'west_arch_river_channel',
        outlineXZ: Object.freeze([
          Object.freeze([toX(31), toZ(Z0 - 1)]),
          Object.freeze([toX(69), toZ(Z0 - 1)]),
          Object.freeze([toX(69), toZ(Z1 + 2)]),
          Object.freeze([toX(31), toZ(Z1 + 2)]),
        ]),
        bottomY: toY(WATER_FLOOR_Y),
        levelY: toY(WATER_LEVEL_Y),
        rimY: toY(WATER_RIM_Y),
        waveM: 0.04,
      }),
      Object.freeze({
        id: 'east_arch_river_channel',
        outlineXZ: Object.freeze([
          Object.freeze([toX(91), toZ(Z0 - 1)]),
          Object.freeze([toX(129), toZ(Z0 - 1)]),
          Object.freeze([toX(129), toZ(Z1 + 2)]),
          Object.freeze([toX(91), toZ(Z1 + 2)]),
        ]),
        bottomY: toY(WATER_FLOOR_Y),
        levelY: toY(WATER_LEVEL_Y),
        rimY: toY(WATER_RIM_Y),
        waveM: 0.04,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'west_arch_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(WEST_CX), toY(35.5), toZ(Z1 + 3.2)]),
        receiver: 'west_arch_river_channel',
        landingXZ: Object.freeze([toX(WEST_CX), toZ(Z1 + 0.8)]),
        widthM: 0.16,
      }),
      Object.freeze({
        id: 'east_arch_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(EAST_CX), toY(35.5), toZ(Z1 + 3.2)]),
        receiver: 'east_arch_river_channel',
        landingXZ: Object.freeze([toX(EAST_CX), toZ(Z1 + 0.8)]),
        widthM: 0.16,
      }),
    ]),
  });

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const gatePivot = Object.freeze([toX(27), toY(DECK_Y + 1), toZ(38)]);
  const westLanternPivot = Object.freeze([toX(WEST_CX), toY(23), toZ(Z1 - 1)]);
  const eastLanternPivot = Object.freeze([toX(EAST_CX), toY(23), toZ(Z1 - 1)]);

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
    waterLayout,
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
