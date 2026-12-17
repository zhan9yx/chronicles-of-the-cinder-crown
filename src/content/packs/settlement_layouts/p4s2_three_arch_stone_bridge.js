/**
 * @file src/content/packs/settlement_layouts/p4s2_three_arch_stone_bridge.js
 * Phase 4 Wave P4B10 (Seat neon01) Building Asset Upgrade:
 * `c1_settle_landmark_three_arch_stone_bridge` - 三孔分水尖青石拱桥
 * (Three-Arch Cutwater Ashlar Stone Bridge).
 *
 * Civil Engineering & Architectural Upgrades:
 *  - Cambered three-arch dressed bluestone & limestone bridge spanning Z (`+Z` South
 *    monumental toll-arch entry to `-Z` North exit, `9.6m x 8.4m x 16.4m`, VS = 0.1m),
 *    with river flowing beneath all three vaulted stone arches along X.
 *  - Three hollow semicircular masonry arches with projecting ashlar archivolts,
 *    gilt-bronze keystones, and twin stepped triangular cutwater prows (`分水尖`)
 *    supporting cantilevered pedestrian refuge bays (`避车眺望台`) and wrought-iron
 *    bridge lanterns (`emissive_glow` >= 2x2x2).
 *  - Strict v2 `waterLayout` (3 river-channel pools beneath the three stone arches +
 *    2 bronze bridge-deck scupper `pour` flows, zero static water voxels).
 *  - South (`+Z`) monumental bridgehead toll archway with watertight slate hip rooflet,
 *    passable stone Tollkeeper Booth (`storageProfile: bridge_toll_strongbox`, 4 recessed
 *    glazed windows + 8 glazed lantern panes -> `glassPanes = 12`), 8 Morningstar
 *    heraldic bridge banners (`clothParts`), and 3 separable kinetic sub-meshes:
 *    operable `bridge_toll_barrier` (`actuator`+`rotate`), wind-reactive
 *    `bridge_crown_weathervane`, and oscillating `river_gauge_lantern_pendulum`.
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

export const entryId = 'c1_settle_landmark_three_arch_stone_bridge';

const VS = 0.1; // 0.10m per voxel
const W = 96;
const H = 96;
const D = 164;

const MID_X = 48;
const MID_Z = 82;

// Bridge masonry body X bounds (4.8m wide carriageway + parapets)
const BR_X0 = 24;
const BR_X1 = 72;
const BR_Z0 = 8;
const BR_Z1 = 156;

// Cambered deck heights
const DECK_END = 24;    // 2.4m at abutments
const DECK_CROWN = 34;  // 3.4m at mid-span (z=82)

// Three vaulted arch centers along Z (river flows along X)
const ARCH_N_Z = 39;    // North arch z = 27..51 (radius 12)
const ARCH_C_Z = 82;    // Central grand arch z = 67..97 (radius 15)
const ARCH_S_Z = 125;   // South arch z = 113..137 (radius 12)

// Two river pier centers with stepped triangular cutwater prows
const PIER_N_Z = 59;
const PIER_S_Z = 105;

// South (+Z) bridgehead toll arch & attached West Tollkeeper Booth
const TOLL_ARCH_Z = 148;
const BOOTH_X0 = 10;
const BOOTH_X1 = 24;
const BOOTH_Z0 = 138;
const BOOTH_Z1 = 156;
const BOOTH_PLATE = 50;

// Riverbed & v2 waterLayout constants (zero static water voxels)
const WATER_FLOOR_Y = 2;
const WATER_LEVEL_Y = 12;
const WATER_RIM_Y = 20;

const GATE_NODE = 'bridge_toll_barrier';
const VANE_NODE = 'bridge_crown_weathervane';
const PENDULUM_NODE = 'river_gauge_lantern_pendulum';

export const spec = Object.freeze({
  id: entryId,
  name: '三孔分水尖青石拱桥',
  nameEn: 'Three-Arch Cutwater Ashlar Stone Bridge',
  category: 'building',
  subCategory: 'river_crossing_infrastructure',
  polityId: 'kingdom_morningstar',
  buildingRole: 'infrastructure_stone_arch_bridge',
  footprintM: Object.freeze([9.6, 16.4]),
  heightM: 8.4,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 3.6,
  doorClearHeightM: 3.8,
  style: 'morningstar_ashlar_river_bridge',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'monumental_bridgehead_toll_arch_with_stepped_piers_toll_booth_and_lanterns',
    openings: Object.freeze(['south_bridgehead_arch', 'toll_booth_south_window']),
    ornament: Object.freeze(['ashlar_archivolt_keystone', 'slate_hip_rooflet', 'operable_toll_barrier', 'heraldic_banners']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'north_bridgehead_abutment_piers_with_twin_lantern_standards_and_banners',
    openings: Object.freeze(['north_bridgehead_exit']),
    ornament: Object.freeze(['dressed_stone_obelisk_piers', 'wrought_iron_lanterns', 'heraldic_banners']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'three_vaulted_stone_arches_with_upstream_triangular_cutwater_prows_and_refuge_bays',
    openings: Object.freeze(['north_river_arch', 'central_river_arch', 'south_river_arch', 'toll_booth_west_window']),
    ornament: Object.freeze(['stepped_cutwater_prows', 'gilt_bronze_keystones', 'bronze_deck_scupper', 'refuge_lamp_standards']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'three_vaulted_stone_arches_with_downstream_cutwater_prows_and_refuge_bays',
    openings: Object.freeze(['north_river_arch', 'central_river_arch', 'south_river_arch']),
    ornament: Object.freeze(['stepped_cutwater_prows', 'gilt_bronze_keystones', 'bronze_deck_scupper', 'refuge_lamp_standards']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.8]),
  zones: Object.freeze([
    Object.freeze({ id: 'south_bridgehead_toll_arch', floor: 0, purpose: 'carriage_entry_and_toll_checkpoint' }),
    Object.freeze({ id: 'tollkeeper_watch_booth', floor: 0, purpose: 'toll_ledger_and_strongbox' }),
    Object.freeze({ id: 'cambered_cobble_carriageway', floor: 0, purpose: 'two_carriage_river_crossing' }),
    Object.freeze({ id: 'cutwater_refuge_bays', floor: 0, purpose: 'pedestrian_overlook_and_river_watch' }),
  ]),
});

function makeSocket(id, kind, label, pos, facing) {
  const [x, y, z] = pos;
  const dx = facing === "+X" ? 0.6 : facing === "-X" ? -0.6 : 0;
  const dz = facing === "+Z" ? 0.6 : facing === "-Z" ? -0.6 : 0;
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
  style: "morningstar_civic_bridge",
  interactionSockets: Object.freeze([
    makeSocket("south_bridge_entry", "door", "南桥头税关拱门", [0.0, 2.5, 6.8], "+Z"),
    makeSocket("north_bridge_exit", "door", "北桥头官道出口", [0.0, 2.5, -7.2], "-Z"),
    makeSocket("tollkeeper_counter", "counter", "过桥税登记窗", [-2.5, 2.5, 6.4], "+X"),
    makeSocket("bridge_toll_strongbox", "storage", "桥税铁匣", [-3.1, 2.5, 6.0], "+Z"),
    makeSocket("nw_refuge_overlook", "clue", "西北分水尖眺望台", [-2.4, 3.2, -2.3], "-X"),
    makeSocket("ne_refuge_overlook", "clue", "东北分水尖眺望台", [2.4, 3.2, -2.3], "+X"),
    makeSocket("sw_refuge_overlook", "clue", "西南分水尖眺望台", [-2.4, 3.2, 2.3], "-X"),
    makeSocket("se_refuge_overlook", "clue", "东南分水尖眺望台", [2.4, 3.2, 2.3], "+X"),
  ]),
  storageProfile: Object.freeze({
    id: "bridge_toll_strongbox",
    kind: "chest",
    containerType: "iron_bound_toll_chest",
    slots: 18,
    tags: Object.freeze(["bridge_tolls", "transit_passes", "lantern_oil", "guard_ledgers"]),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: "actuator",
    travel: "rotate",
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.4, 2.5, 6.7]),
    range: 1.45,
    speed: 1.8,
    defaultState: "closed",
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: "wind",
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 7.6, 6.6]),
    amplitude: 0.35,
    speed: 1.5,
    phase: 0.4,
  }),
  Object.freeze({
    id: PENDULUM_NODE,
    node: PENDULUM_NODE,
    mode: "oscillate",
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0, 5.6, 6.6]),
    amplitude: 0.14,
    speed: 1.1,
    phase: 0.0,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: "south_bridge_entry", kind: "door", socket: "south_bridge_entry", node: GATE_NODE, at: Object.freeze([0.0, 2.5, 6.8]) }),
    Object.freeze({ id: "north_bridge_exit", kind: "door", socket: "north_bridge_exit", at: Object.freeze([0.0, 2.5, -7.2]) }),
    Object.freeze({ id: "tollkeeper_counter", kind: "counter", socket: "tollkeeper_counter", at: Object.freeze([-2.5, 2.5, 6.4]) }),
    Object.freeze({
      id: "bridge_toll_strongbox",
      kind: "storage",
      socket: "bridge_toll_strongbox",
      at: Object.freeze([-3.1, 2.5, 6.0]),
      slots: 18,
      accepts: Object.freeze(["bridge_tolls", "transit_passes", "lantern_oil", "guard_ledgers"]),
    }),
    Object.freeze({ id: "nw_refuge_overlook", kind: "clue", socket: "nw_refuge_overlook", at: Object.freeze([-2.4, 3.2, -2.3]) }),
    Object.freeze({ id: "ne_refuge_overlook", kind: "clue", socket: "ne_refuge_overlook", at: Object.freeze([2.4, 3.2, -2.3]) }),
    Object.freeze({ id: "sw_refuge_overlook", kind: "clue", socket: "sw_refuge_overlook", at: Object.freeze([-2.4, 3.2, 2.3]) }),
    Object.freeze({ id: "se_refuge_overlook", kind: "clue", socket: "se_refuge_overlook", at: Object.freeze([2.4, 3.2, 2.3]) }),
  ]),
});

function deckYAt(z) {
  const norm = Math.min(1, Math.abs(z - MID_Z) / 74);
  return Math.round(DECK_CROWN - norm * norm * (DECK_CROWN - DECK_END));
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
    roughness: 0.68,
    metalness: 0.34,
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

function carveVaultedArchAlongX(g, x0, x1, zCenter, radius, springY, archivoltCol, jointCol, keyCol) {
  for (let dz = -radius; dz <= radius; dz += 1) {
    const z = zCenter + dz;
    const archH = Math.floor(Math.sqrt(Math.max(0, radius * radius - dz * dz)));
    const topY = springY + archH;
    g.clearBox(x0 - 2, WATER_FLOOR_Y, z, x1 + 2, topY, z);
    const ringCol = (Math.abs(dz) % 3 === 0) ? jointCol : archivoltCol;
    g.box(x0 - 1, topY + 1, z, x0, topY + 3, z, ringCol);
    g.box(x1, topY + 1, z, x1 + 1, topY + 3, z, ringCol);
  }
  const crownY = springY + radius;
  g.box(x0 - 2, crownY + 1, zCenter - 2, x0, crownY + 4, zCenter + 2, keyCol);
  g.box(x1, crownY + 1, zCenter - 2, x1 + 2, crownY + 4, zCenter + 2, keyCol);
}

function addLanternStandard(g, cx, yBase, cz, ironDark, bronzeTrim, copperRoof, glassRecords, addGlass) {
  g.box(cx - 2, yBase, cz - 2, cx + 2, yBase + 2, cz + 2, ironDark);
  g.box(cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 13, cz + 1, ironDark);
  g.box(cx - 3, yBase + 13, cz - 3, cx + 3, yBase + 14, cz + 3, bronzeTrim);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, yBase + 15, cz + dz, cx + dx, yBase + 20, cz + dz, bronzeTrim);
    }
  }
  g.box(cx - 1, yBase + 15, cz - 1, cx + 1, yBase + 19, cz + 1, 0xffd066, 'emissive_glow');
  g.box(cx - 3, yBase + 21, cz - 3, cx + 3, yBase + 22, cz + 3, copperRoof);
  g.box(cx - 1, yBase + 23, cz - 1, cx + 1, yBase + 24, cz + 1, bronzeTrim);
  if (addGlass) {
    glassRecords.push({ axis: 'z', x: cx + 0.5, y: yBase + 17.5, z: cz + 2.5, w: 0.45, h: 0.55 });
    glassRecords.push({ axis: 'z', x: cx + 0.5, y: yBase + 17.5, z: cz - 1.5, w: 0.45, h: 0.55 });
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated integer hex palette (16 distinct colors)
  const bluestoneDeep = paint("ashlar", 0x434d56);
  const bluestoneMid = paint("ashlar", 0x5b6772);
  const bluestoneLight = paint("ashlar", 0x7a8792);
  const limestoneTrim = paint("ashlar", 0xc4bfb2);
  const cobbleDark = paint("ashlar", 0x636b70);
  const cobbleLight = paint("ashlar", 0x8a9196);
  const riverMoss = paint("plaster", 0x3a5c46);
  const slateRoof = paint("tile", 0x2f4354);
  const slateLight = paint("tile", 0x466075);
  const copperRoof = paint("tile", 0x3d7a6c);
  const oakTimber = paint("timber", 0x4d3726);
  const oakPlank = paint("timber", 0x73553b);
  const ironDark = paint("metal", 0x242931);
  const ironSteel = paint("metal", 0x596574);
  const giltBronze = paint("metal", 0xb8923e);
  const plasterWarm = paint("plaster", 0xd8d1c2);

  // 1. Grounded Riverbed Cobble & Silt Slab (y = 0..2, grounded solidly to y=0)
  g.box(6, 0, 4, 89, 1, 159, bluestoneDeep);
  g.box(6, 0, 4, 89, 14, 18, bluestoneDeep);
  g.box(6, 15, 4, 89, 20, 18, bluestoneMid);
  g.box(6, 21, 4, 89, 22, 18, limestoneTrim);
  g.box(6, 0, 144, 89, 14, 159, bluestoneDeep);
  g.box(6, 15, 144, 89, 20, 159, bluestoneMid);
  g.box(6, 21, 144, 89, 22, 159, limestoneTrim);

  // 2. Cambered Masonry Bridge Body, Bordered Cobble Carriageway & Paneled Parapets (z = 8..156)
  for (let z = BR_Z0; z <= BR_Z1; z += 1) {
    const dy = deckYAt(z);
    g.box(BR_X0, 2, z, BR_X1, 9, z, riverMoss);
    const courseCol = (z % 8 === 0) ? bluestoneLight : bluestoneMid;
    g.box(BR_X0, 10, z, BR_X1, dy - 1, z, courseCol);

    const paveCol = (z % 4 < 2) ? cobbleLight : cobbleDark;
    g.box(BR_X0 + 6, dy, z, BR_X1 - 6, dy, z, paveCol);
    g.box(MID_X - 1, dy, z, MID_X + 1, dy, z, limestoneTrim);
    g.box(BR_X0 + 3, dy, z, BR_X0 + 5, dy + 1, z, limestoneTrim);
    g.box(BR_X1 - 5, dy, z, BR_X1 - 3, dy + 1, z, limestoneTrim);

    g.box(BR_X0 - 1, dy - 1, z, BR_X0, dy, z, limestoneTrim);
    g.box(BR_X1, dy - 1, z, BR_X1 + 1, dy, z, limestoneTrim);

    const isPierPost = (z % 14) <= 2;
    const parCol = isPierPost ? limestoneTrim : bluestoneLight;
    g.box(BR_X0, dy + 1, z, BR_X0 + 2, dy + 9, z, parCol);
    g.box(BR_X1 - 2, dy + 1, z, BR_X1, dy + 9, z, parCol);
    if (!isPierPost) {
      g.clearBox(BR_X0, dy + 3, z, BR_X0, dy + 7, z);
      g.clearBox(BR_X1, dy + 3, z, BR_X1, dy + 7, z);
    }
    g.box(BR_X0 - 1, dy + 10, z, BR_X0 + 3, dy + 11, z, limestoneTrim);
    g.box(BR_X1 - 3, dy + 10, z, BR_X1 + 1, dy + 11, z, limestoneTrim);
  }

  for (let step = 0; step < 3; step += 1) {
    const sy = DECK_END - step;
    g.box(BR_X0 + 4, 0, 156 + step, BR_X1 - 4, sy, 156 + step, step % 2 === 0 ? cobbleLight : limestoneTrim);
    g.box(BR_X0 + 4, 0, 7 - step, BR_X1 - 4, sy, 7 - step, step % 2 === 0 ? cobbleLight : limestoneTrim);
  }

  // 3. Carve Three Hollow Vaulted Masonry Arches Along X with Archivolts & Gilt-Bronze Keystones
  carveVaultedArchAlongX(g, BR_X0, BR_X1, ARCH_N_Z, 12, 13, limestoneTrim, bluestoneDeep, giltBronze);
  carveVaultedArchAlongX(g, BR_X0, BR_X1, ARCH_C_Z, 15, 14, limestoneTrim, bluestoneDeep, giltBronze);
  carveVaultedArchAlongX(g, BR_X0, BR_X1, ARCH_S_Z, 12, 13, limestoneTrim, bluestoneDeep, giltBronze);

  // Twin Bronze Deck-Drainage Scupper Spouts at Mid-Span (z = 82) pouring into `central_arch_channel`
  g.box(BR_X0 - 4, DECK_CROWN - 2, MID_Z - 1, BR_X0, DECK_CROWN, MID_Z + 1, giltBronze);
  g.box(BR_X1, DECK_CROWN - 2, MID_Z - 1, BR_X1 + 4, DECK_CROWN, MID_Z + 1, giltBronze);

  // 4. Twin Stepped Triangular Cutwater Prows (`分水尖`), Pedestrian Refuge Bays & Lantern Standards
  const glassRecords = [];
  for (const pierZ of [PIER_N_Z, PIER_S_Z]) {
    const dy = deckYAt(pierZ);
    for (let step = 0; step < 8; step += 1) {
      const halfZ = Math.max(1, 8 - step);
      const topY = dy - 2 - step;
      const prowCol = step === 0 ? bluestoneDeep : (step % 2 === 0 ? bluestoneMid : limestoneTrim);
      g.box(BR_X0 - 1 - step, 0, pierZ - halfZ, BR_X0 - 1 - step, 8, pierZ + halfZ, riverMoss);
      g.box(BR_X0 - 1 - step, 9, pierZ - halfZ, BR_X0 - 1 - step, topY, pierZ + halfZ, prowCol);
      g.box(BR_X1 + 1 + step, 0, pierZ - halfZ, BR_X1 + 1 + step, 8, pierZ + halfZ, riverMoss);
      g.box(BR_X1 + 1 + step, 9, pierZ - halfZ, BR_X1 + 1 + step, topY, pierZ + halfZ, prowCol);
    }
    g.box(BR_X0 - 6, dy - 3, pierZ - 6, BR_X0, dy, pierZ + 6, limestoneTrim);
    g.box(BR_X1, dy - 3, pierZ - 6, BR_X1 + 6, dy, pierZ + 6, limestoneTrim);
    g.clearBox(BR_X0, dy + 1, pierZ - 4, BR_X0 + 2, dy + 11, pierZ + 4);
    g.clearBox(BR_X1 - 2, dy + 1, pierZ - 4, BR_X1, dy + 11, pierZ + 4);
    g.box(BR_X0 - 6, dy + 1, pierZ - 6, BR_X0 - 5, dy + 10, pierZ + 6, bluestoneLight);
    g.box(BR_X0 - 7, dy + 10, pierZ - 7, BR_X0 - 4, dy + 11, pierZ + 7, limestoneTrim);
    g.box(BR_X1 + 5, dy + 1, pierZ - 6, BR_X1 + 6, dy + 10, pierZ + 6, bluestoneLight);
    g.box(BR_X1 + 4, dy + 10, pierZ - 7, BR_X1 + 7, dy + 11, pierZ + 7, limestoneTrim);
    addLanternStandard(g, BR_X0 - 5, dy + 12, pierZ, ironDark, giltBronze, copperRoof, glassRecords, pierZ === PIER_S_Z);
    addLanternStandard(g, BR_X1 + 5, dy + 12, pierZ, ironDark, giltBronze, copperRoof, glassRecords, pierZ === PIER_S_Z);
  }

  // 5. South (+Z) Monumental Bridgehead Toll Archway & North (-Z) Twin Obelisk Lantern Piers
  const southDeckY = deckYAt(TOLL_ARCH_Z);
  const tollStamp = wallFrame(g, 'front', TOLL_ARCH_Z, 0, 0);
  steppedPier(tollStamp, {
    center: BR_X0 + 3, base: southDeckY, spring: southDeckY + 24, half: 3, depth: 6,
    stone: bluestoneMid, trim: limestoneTrim, dark: bluestoneDeep,
  });
  steppedPier(tollStamp, {
    center: BR_X1 - 3, base: southDeckY, spring: southDeckY + 24, half: 3, depth: 6,
    stone: bluestoneMid, trim: limestoneTrim, dark: bluestoneDeep,
  });
  archRing(tollStamp, {
    center: MID_X, spring: southDeckY + 23, radius: 17, thickness: 3, depth: 6,
    stone: limestoneTrim, joint: bluestoneDeep, key: giltBronze,
  });
  g.box(BR_X0, southDeckY + 38, TOLL_ARCH_Z - 4, BR_X1, southDeckY + 42, TOLL_ARCH_Z + 4, bluestoneLight);
  g.box(BR_X0 - 2, southDeckY + 42, TOLL_ARCH_Z - 5, BR_X1 + 2, southDeckY + 43, TOLL_ARCH_Z + 5, limestoneTrim);
  for (let ry = 0; ry <= 9; ry += 1) {
    const col = (ry % 3 === 0) ? slateLight : slateRoof;
    const x0 = BR_X0 - 2 + ry * 2;
    const x1 = BR_X1 + 2 - ry * 2;
    const z0 = TOLL_ARCH_Z - 5 + Math.floor(ry * 0.5);
    const z1 = TOLL_ARCH_Z + 5 - Math.floor(ry * 0.5);
    g.box(x0, southDeckY + 44 + ry, z0, x1, southDeckY + 44 + ry, z1, col);
  }
  g.box(MID_X - 8, southDeckY + 51, TOLL_ARCH_Z - 1, MID_X + 8, southDeckY + 52, TOLL_ARCH_Z + 1, copperRoof);

  for (const [lx, lz, addG] of [
    [BR_X0 + 1, 155, true],
    [BR_X1 - 1, 155, true],
    [BR_X0 + 1, 9, false],
    [BR_X1 - 1, 9, false],
  ]) {
    const by = deckYAt(lz);
    g.box(lx - 2, by + 1, lz - 2, lx + 2, by + 13, lz + 2, bluestoneMid);
    g.box(lx - 3, by + 13, lz - 3, lx + 3, by + 14, lz + 3, limestoneTrim);
    addLanternStandard(g, lx, by + 15, lz, ironDark, giltBronze, copperRoof, glassRecords, addG);
  }

  // 6. Passable Stone Tollkeeper Watch Booth (West South-Bridgehead Flank, x = 10..24, z = 138..156)
  const boothBaseY = southDeckY;
  g.box(BOOTH_X0, 0, BOOTH_Z0, BOOTH_X1, boothBaseY, BOOTH_Z1, bluestoneDeep);
  g.box(BOOTH_X0, boothBaseY + 1, BOOTH_Z0, BOOTH_X1, BOOTH_PLATE, BOOTH_Z1, plasterWarm);
  g.box(BOOTH_X0, boothBaseY + 1, BOOTH_Z0, BOOTH_X1, boothBaseY + 6, BOOTH_Z1, bluestoneMid);
  g.clearBox(BOOTH_X0 + 2, boothBaseY + 1, BOOTH_Z0 + 2, BOOTH_X1 - 2, BOOTH_PLATE - 1, BOOTH_Z1 - 2);
  for (const px of [BOOTH_X0, BOOTH_X1]) {
    for (const pz of [BOOTH_Z0, BOOTH_Z1]) {
      g.box(px - 1, boothBaseY + 1, pz - 1, px + 1, BOOTH_PLATE, pz + 1, limestoneTrim);
    }
  }
  g.clearBox(BOOTH_X1 - 3, boothBaseY + 1, 144, BOOTH_X1 + 4, boothBaseY + 20, 151);
  g.box(BOOTH_X1 - 1, boothBaseY + 20, 143, BOOTH_X1 + 1, boothBaseY + 22, 152, oakTimber);
  g.box(BOOTH_X0 + 3, boothBaseY + 1, 140, BOOTH_X1 - 3, boothBaseY + 8, 143, oakTimber);
  g.box(BOOTH_X0 + 3, boothBaseY + 9, 140, BOOTH_X1 - 3, boothBaseY + 9, 143, oakPlank);
  g.box(BOOTH_X0 + 3, boothBaseY + 1, 151, BOOTH_X0 + 9, boothBaseY + 6, 154, ironDark);
  g.box(BOOTH_X0 + 3, boothBaseY + 3, 150, BOOTH_X0 + 9, boothBaseY + 4, 155, giltBronze);
  g.box(BOOTH_X0 + 6, BOOTH_PLATE - 6, 146, BOOTH_X0 + 8, BOOTH_PLATE - 4, 148, 0xffd066, 'emissive_glow');
  g.box(BOOTH_X0 + 7, BOOTH_PLATE - 3, 147, BOOTH_X0 + 7, BOOTH_PLATE + 3, 147, ironDark);

  const boothMidX = Math.floor((BOOTH_X0 + BOOTH_X1) * 0.5);
  g.clearBox(boothMidX - 2, boothBaseY + 10, BOOTH_Z1 - 2, boothMidX + 2, boothBaseY + 18, BOOTH_Z1 + 2);
  g.box(boothMidX - 3, boothBaseY + 9, BOOTH_Z1 - 1, boothMidX + 3, boothBaseY + 9, BOOTH_Z1 + 1, limestoneTrim);
  glassRecords.push({ axis: 'z', x: boothMidX + 0.5, y: boothBaseY + 14.5, z: BOOTH_Z1 + 0.5, w: 0.5, h: 0.8 });
  g.clearBox(boothMidX - 2, boothBaseY + 10, BOOTH_Z0 - 2, boothMidX + 2, boothBaseY + 18, BOOTH_Z0 + 2);
  g.box(boothMidX - 3, boothBaseY + 9, BOOTH_Z0 - 1, boothMidX + 3, boothBaseY + 9, BOOTH_Z0 + 1, limestoneTrim);
  glassRecords.push({ axis: 'z', x: boothMidX + 0.5, y: boothBaseY + 14.5, z: BOOTH_Z0 + 0.5, w: 0.5, h: 0.8 });
  for (const wz of [142, 151]) {
    g.clearBox(BOOTH_X0 - 2, boothBaseY + 10, wz - 2, BOOTH_X0 + 2, boothBaseY + 18, wz + 2);
    g.box(BOOTH_X0 - 1, boothBaseY + 9, wz - 3, BOOTH_X0 + 1, boothBaseY + 9, wz + 3, limestoneTrim);
    glassRecords.push({ axis: 'x', x: BOOTH_X0 + 0.5, y: boothBaseY + 14.5, z: wz + 0.5, w: 0.5, h: 0.8 });
  }
  for (let dy = 0; dy <= 9; dy += 1) {
    const span = Math.max(1, 9 - dy);
    const col = (dy % 3 === 0) ? slateLight : slateRoof;
    g.box(boothMidX - span, BOOTH_PLATE + dy, BOOTH_Z0 - 2, boothMidX + span, BOOTH_PLATE + dy + 1, BOOTH_Z1 + 2, col);
  }
  g.box(boothMidX - 1, BOOTH_PLATE + 10, BOOTH_Z0 - 2, boothMidX + 1, BOOTH_PLATE + 11, BOOTH_Z1 + 2, copperRoof);

  // 7. 8 Morningstar Heraldic Bridge Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: BR_X0 + 3, y: southDeckY + 36, z: TOLL_ARCH_Z + 4, w: 0.62, h: 1.55, tint: 0x244878, phase: 0.2 },
    { axis: 'z', x: BR_X1 - 3, y: southDeckY + 36, z: TOLL_ARCH_Z + 4, w: 0.62, h: 1.55, tint: 0xc29332, phase: 0.9 },
    { axis: 'z', x: BR_X0 + 1, y: deckYAt(9) + 26, z: 6, w: 0.58, h: 1.40, tint: 0x244878, phase: 1.6 },
    { axis: 'z', x: BR_X1 - 1, y: deckYAt(9) + 26, z: 6, w: 0.58, h: 1.40, tint: 0xc29332, phase: 2.3 },
    { axis: 'x', x: BR_X0 - 7, y: deckYAt(PIER_N_Z) + 24, z: PIER_N_Z, w: 0.55, h: 1.35, tint: 0x244878, phase: 1.0 },
    { axis: 'x', x: BR_X1 + 7, y: deckYAt(PIER_N_Z) + 24, z: PIER_N_Z, w: 0.55, h: 1.35, tint: 0xc29332, phase: 1.8 },
    { axis: 'x', x: BR_X0 - 7, y: deckYAt(PIER_S_Z) + 24, z: PIER_S_Z, w: 0.55, h: 1.35, tint: 0xc29332, phase: 2.6 },
    { axis: 'x', x: BR_X1 + 7, y: deckYAt(PIER_S_Z) + 24, z: PIER_S_Z, w: 0.55, h: 1.35, tint: 0x244878, phase: 3.4 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, giltBronze);
    } else {
      g.box(b.x - 1, b.y, b.z - 3, b.x + 1, b.y + 1, b.z + 3, giltBronze);
    }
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
        tint: 0xf4dfa6,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.axis === 'x' ? b.x + (b.x < cx ? -0.5 : 0.5) : b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.axis === 'z' ? b.z + (b.z > cz ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze(b.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (3 river-channel pools under the three arches + 2 deck scupper pour flows)
  const makeChannelPool = (pid, z0, z1) => Object.freeze({
    id: pid,
    outlineXZ: Object.freeze([
      Object.freeze([toX(8.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(87.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(87.5), toZ(z1 + 0.5)]),
      Object.freeze([toX(8.5), toZ(z1 + 0.5)]),
    ]),
    bottomY: toY(WATER_FLOOR_Y),
    levelY: toY(WATER_LEVEL_Y),
    rimY: toY(WATER_RIM_Y),
    waveM: 0.04,
  });
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      makeChannelPool('north_arch_channel', 27, 51),
      makeChannelPool('central_arch_channel', 67, 97),
      makeChannelPool('south_arch_channel', 113, 137),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'west_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(BR_X0 - 4), toY(DECK_CROWN - 1), toZ(MID_Z)]),
        receiver: 'central_arch_channel',
        landingXZ: Object.freeze([toX(BR_X0 - 8), toZ(MID_Z)]),
        widthM: 0.18,
      }),
      Object.freeze({
        id: 'east_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(BR_X1 + 4), toY(DECK_CROWN - 1), toZ(MID_Z)]),
        receiver: 'central_arch_channel',
        landingXZ: Object.freeze([toX(BR_X1 + 8), toZ(MID_Z)]),
        widthM: 0.18,
      }),
    ]),
  });

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Iron-and-Oak Bridge Toll Barrier Gate Leaf (16x22x2)
  const gateGrid = new VoxelCraftGrid(16, 22, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 21, 1, ironDark);
  gateGrid.box(14, 0, 0, 15, 21, 1, ironDark);
  gateGrid.box(0, 0, 0, 15, 2, 1, oakTimber);
  gateGrid.box(0, 19, 0, 15, 21, 1, oakTimber);
  gateGrid.box(0, 9, 0, 15, 11, 1, giltBronze);
  for (const gx of [5, 10]) {
    gateGrid.box(gx, 3, 0, gx + 1, 18, 1, ironSteel);
  }
  const gatePivot = Object.freeze([toX(BR_X0 + 10), toY(southDeckY + 1), toZ(TOLL_ARCH_Z + 1)]);

  // Sub-mesh B: Wind-Reactive Morningstar Gilt-Bronze Weathervane atop Toll Arch Rooflet (12x10x4)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, ironDark);
  vaneGrid.box(0, 6, 1, 11, 7, 2, giltBronze);
  vaneGrid.box(0, 5, 1, 3, 8, 2, ironSteel);
  vaneGrid.box(9, 6, 1, 11, 8, 2, giltBronze);
  const vanePivot = Object.freeze([toX(MID_X), toY(southDeckY + 53), toZ(TOLL_ARCH_Z)]);

  // Sub-mesh C: Oscillating Hanging River-Gauge Bronze Lantern beneath South Toll Arch (6x10x6)
  const pendGrid = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  pendGrid.box(2, 6, 2, 3, 9, 3, ironDark);
  pendGrid.box(1, 5, 1, 4, 5, 4, giltBronze);
  pendGrid.box(2, 2, 2, 3, 4, 3, 0xffd066, 'emissive_glow');
  pendGrid.box(1, 0, 1, 4, 1, 4, ironDark);
  const pendPivot = Object.freeze([toX(MID_X), toY(southDeckY + 30), toZ(TOLL_ARCH_Z)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: pendPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.76,
    metalness: 0.25,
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

  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);
  const pendNode = buildKineticSubNode(PENDULUM_NODE, pendGrid, pendPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    vaneNode,
    pendNode,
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
