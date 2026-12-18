/**
 * @file src/content/packs/settlement_layouts/p4s2_three_arch_stone_bridge.js
 * Phase 4 Wave P4B10 -> Unified Variant B Precision Upgrade (0.0625m / 1/16m):
 * `c1_settle_landmark_three_arch_stone_bridge` - 三孔分水尖青石拱桥
 * (Three-Arch Cutwater Ashlar Stone Bridge).
 *
 * Civil Engineering & Architectural Upgrades (VS = 0.0625m):
 *  - Cambered three-arch dressed bluestone & limestone bridge spanning Z (`+Z` South
 *    monumental toll-arch entry to `-Z` North exit), with river flowing beneath all
 *    three vaulted stone arches along X.
 *  - Three hollow semicircular masonry arches with `ArchitecturalRelief` (`wallFrame`,
 *    `archRing`, `steppedPier`) projecting ashlar archivolts, gilt-bronze keystones,
 *    waterline damp stone courses, under-cornice dentils, and twin stepped triangular
 *    cutwater prows (`分水尖`) supporting cantilevered pedestrian refuge bays and
 *    wrought-iron bridge lanterns (`emissive_glow`).
 *  - Strict v2 `waterLayout` (3 river-channel pools beneath the three stone arches +
 *    2 bronze bridge-deck scupper `pour` flows, zero static water voxels).
 *  - South (`+Z`) monumental bridgehead toll archway with watertight slate hip rooflet,
 *    passable stone Tollkeeper Booth (`storageProfile: bridge_toll_strongbox`, 12
 *    `glassPanes`), 8 Morningstar heraldic bridge banners (`clothParts`), and 3 separable
 *    kinetic sub-meshes: `bridge_toll_barrier`, `bridge_crown_weathervane`, and
 *    `river_gauge_lantern_pendulum`.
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

const VS = 0.0625; // 1/16m (62.5mm) Unified Variant B micro-voxel craft
const W = 154; // 9.625m
const H = 154; // 9.625m
const D = 264; // 16.50m

const MID_X = 77;
const MID_Z = 131;

// Bridge masonry body X bounds (4.81m wide carriageway + parapets)
const BR_X0 = 38;
const BR_X1 = 115;
const BR_Z0 = 13;
const BR_Z1 = 250;

// Cambered deck heights
const DECK_END = 38;    // 2.375m at abutments
const DECK_CROWN = 54;  // 3.375m at mid-span (z=131)

// Three vaulted arch centers along Z (river flows along X)
const ARCH_N_Z = 62;    // North arch (radius 19)
const ARCH_C_Z = 131;   // Central grand arch (radius 24)
const ARCH_S_Z = 200;   // South arch (radius 19)

// Two river pier centers with stepped triangular cutwater prows
const PIER_N_Z = 94;
const PIER_S_Z = 168;

// South (+Z) bridgehead toll arch & attached West Tollkeeper Booth
const TOLL_ARCH_Z = 237;
const BOOTH_X0 = 16;
const BOOTH_X1 = 38;
const BOOTH_Z0 = 221;
const BOOTH_Z1 = 250;
const BOOTH_PLATE = 80;

// Riverbed & v2 waterLayout constants (zero static water voxels)
const WATER_FLOOR_Y = 3;
const WATER_LEVEL_Y = 19;
const WATER_RIM_Y = 32;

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
  const norm = Math.min(1, Math.abs(z - MID_Z) / 118);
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

function carveVaultedArchAlongX(g, x0, x1, zCenter, radius, springY) {
  for (let dz = -radius; dz <= radius; dz += 1) {
    const z = zCenter + dz;
    const archH = Math.floor(Math.sqrt(Math.max(0, radius * radius - dz * dz)));
    const topY = springY + archH;
    g.clearBox(x0 - 3, WATER_FLOOR_Y, z, x1 + 3, topY, z);
  }
}

function addLanternStandard(g, cx, yBase, cz, ironDark, bronzeTrim, copperRoof, glowMat, glassRecords, addGlass) {
  g.box(cx - 3, yBase, cz - 3, cx + 3, yBase + 3, cz + 3, ironDark);
  g.box(cx - 1, yBase + 4, cz - 1, cx + 1, yBase + 21, cz + 1, ironDark);
  g.box(cx - 4, yBase + 21, cz - 4, cx + 4, yBase + 23, cz + 4, bronzeTrim);
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      g.box(cx + dx, yBase + 24, cz + dz, cx + dx, yBase + 32, cz + dz, bronzeTrim);
    }
  }
  g.box(cx - 2, yBase + 24, cz - 2, cx + 2, yBase + 30, cz + 2, glowMat, 'emissive_glow');
  g.box(cx - 4, yBase + 33, cz - 4, cx + 4, yBase + 35, cz + 4, copperRoof);
  g.box(cx - 2, yBase + 36, cz - 2, cx + 2, yBase + 38, cz + 2, bronzeTrim);
  if (addGlass) {
    glassRecords.push({ axis: 'z', x: cx + 0.5, y: yBase + 28, z: cz + 4, w: 0.45, h: 0.55 });
    glassRecords.push({ axis: 'z', x: cx + 0.5, y: yBase + 28, z: cz - 3, w: 0.45, h: 0.55 });
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "north_arch_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 34169,
    spillRimY: 2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "north_arch_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 2,
          z: -4.2813,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.95,
      }),
      Object.freeze({
        id: "north_arch_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 2.15,
          z: -5.3188,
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
    id: "central_arch_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 43162,
    spillRimY: 2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "central_arch_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 2,
          z: 0.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.2,
      }),
      Object.freeze({
        id: "central_arch_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 2.15,
          z: -1.3188,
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
    id: "south_arch_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 34169,
    spillRimY: 2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "south_arch_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 2,
          z: 4.3438,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.95,
      }),
      Object.freeze({
        id: "south_arch_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 2.15,
          z: 3.3063,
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
    id: "north_arch_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 2.25,
      z: -4.2813,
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

  // Surface-crafted paint() palette (rich architectural weathering & stone/metal tonal range)
  const bluestoneDeep = paint("ashlar", 0x434d56);
  const bluestoneDamp = paint("ashlar", 0x353e46);
  const bluestoneMid = paint("ashlar", 0x5b6772);
  const bluestoneShadow = paint("ashlar", 0x4e5964);
  const bluestoneLight = paint("ashlar", 0x7a8792);
  const limestoneTrim = paint("ashlar", 0xc4bfb2);
  const limestoneWeather = paint("ashlar", 0xb2ada0);
  const cobbleDark = paint("ashlar", 0x636b70);
  const cobbleLight = paint("ashlar", 0x8a9196);
  const riverMoss = paint("plaster", 0x3a5c46);
  const slateRoof = paint("tile", 0x2f4354);
  const slateLight = paint("tile", 0x466075);
  const slateRib = paint("tile", 0x3a5266);
  const copperRoof = paint("tile", 0x3d7a6c);
  const oakTimber = paint("timber", 0x4d3726);
  const oakPlank = paint("timber", 0x73553b);
  const oakEnd = paint("endgrain", 0x5c422c);
  const ironDark = paint("metal", 0x242931);
  const ironSteel = paint("metal", 0x596574);
  const giltBronze = paint("metal", 0xb8923e);
  const plasterWarm = paint("plaster", 0xd8d1c2);
  const lanternGlow = paint("plaster", 0xffd066);

  // 1. Grounded Riverbed Cobble & Silt Slab (y = 0..2, grounded solidly to y=0)
  g.box(10, 0, 6, 143, 2, 255, bluestoneDamp);
  g.box(10, 0, 6, 143, 22, 29, bluestoneDeep);
  g.box(10, 0, 6, 143, 10, 29, bluestoneDamp);
  g.box(10, 23, 6, 143, 32, 29, bluestoneMid);
  g.box(10, 33, 6, 143, 35, 29, limestoneTrim);
  g.box(10, 0, 230, 143, 22, 255, bluestoneDeep);
  g.box(10, 0, 230, 143, 10, 255, bluestoneDamp);
  g.box(10, 23, 230, 143, 32, 255, bluestoneMid);
  g.box(10, 33, 230, 143, 35, 255, limestoneTrim);

  // 2. Cambered Masonry Bridge Body, Bordered Cobble Carriageway & Paneled Parapets (z = 13..250)
  for (let z = BR_Z0; z <= BR_Z1; z += 1) {
    const dy = deckYAt(z);
    g.box(BR_X0, 3, z, BR_X1, 14, z, riverMoss);
    const courseCol = (z % 12 === 0) ? bluestoneLight : bluestoneMid;
    g.box(BR_X0, 15, z, BR_X1, dy - 1, z, courseCol);
    // Under-cornice shadow course
    g.box(BR_X0, dy - 4, z, BR_X0 + 1, dy - 2, z, bluestoneShadow);
    g.box(BR_X1 - 1, dy - 4, z, BR_X1, dy - 2, z, bluestoneShadow);

    const paveCol = (z % 6 < 3) ? cobbleLight : cobbleDark;
    g.box(BR_X0 + 9, dy, z, BR_X1 - 9, dy, z, paveCol);
    g.box(MID_X - 2, dy, z, MID_X + 2, dy, z, limestoneTrim);
    g.box(BR_X0 + 5, dy, z, BR_X0 + 8, dy + 2, z, limestoneWeather);
    g.box(BR_X1 - 8, dy, z, BR_X1 - 5, dy + 2, z, limestoneWeather);

    g.box(BR_X0 - 2, dy - 2, z, BR_X0, dy, z, limestoneTrim);
    g.box(BR_X1, dy - 2, z, BR_X1 + 2, dy, z, limestoneTrim);

    const isPierPost = (z % 22) <= 3;
    const parCol = isPierPost ? limestoneTrim : bluestoneLight;
    g.box(BR_X0, dy + 1, z, BR_X0 + 4, dy + 14, z, parCol);
    g.box(BR_X1 - 4, dy + 1, z, BR_X1, dy + 14, z, parCol);
    if (!isPierPost) {
      g.clearBox(BR_X0, dy + 4, z, BR_X0 + 1, dy + 11, z);
      g.clearBox(BR_X1 - 1, dy + 4, z, BR_X1, dy + 11, z);
    }
    g.box(BR_X0 - 2, dy + 15, z, BR_X0 + 5, dy + 17, z, limestoneTrim);
    g.box(BR_X1 - 5, dy + 15, z, BR_X1 + 2, dy + 17, z, limestoneTrim);
  }

  for (let step = 0; step < 5; step += 1) {
    const sy = DECK_END - step;
    g.box(BR_X0 + 6, 0, 250 + step, BR_X1 - 6, sy, 250 + step, step % 2 === 0 ? cobbleLight : limestoneTrim);
    g.box(BR_X0 + 6, 0, 12 - step, BR_X1 - 6, sy, 12 - step, step % 2 === 0 ? cobbleLight : limestoneTrim);
  }

  // 3. Carve Three Hollow Vaulted Masonry Arches Along X + ArchitecturalRelief Arch Rings
  carveVaultedArchAlongX(g, BR_X0, BR_X1, ARCH_N_Z, 19, 21);
  carveVaultedArchAlongX(g, BR_X0, BR_X1, ARCH_C_Z, 24, 22);
  carveVaultedArchAlongX(g, BR_X0, BR_X1, ARCH_S_Z, 19, 21);

  const westSide = wallFrame(g, 'left', BR_X0);
  const eastSide = wallFrame(g, 'right', BR_X1);
  for (const sideFrame of [westSide, eastSide]) {
    archRing(sideFrame, {
      center: ARCH_N_Z, spring: 21, radius: 19, thickness: 4, depth: 3,
      stone: limestoneTrim, joint: bluestoneDeep, key: giltBronze,
    });
    archRing(sideFrame, {
      center: ARCH_C_Z, spring: 22, radius: 24, thickness: 4, depth: 3,
      stone: limestoneTrim, joint: bluestoneDeep, key: giltBronze,
    });
    archRing(sideFrame, {
      center: ARCH_S_Z, spring: 21, radius: 19, thickness: 4, depth: 3,
      stone: limestoneTrim, joint: bluestoneDeep, key: giltBronze,
    });
  }

  // Twin Bronze Deck-Drainage Scupper Spouts at Mid-Span (z = 131) pouring into `central_arch_channel`
  g.box(BR_X0 - 6, DECK_CROWN - 3, MID_Z - 2, BR_X0, DECK_CROWN, MID_Z + 2, giltBronze);
  g.box(BR_X1, DECK_CROWN - 3, MID_Z - 2, BR_X1 + 6, DECK_CROWN, MID_Z + 2, giltBronze);

  // 4. Twin Stepped Triangular Cutwater Prows (`分水尖`), Pedestrian Refuge Bays & Lantern Standards
  const glassRecords = [];
  for (const pierZ of [PIER_N_Z, PIER_S_Z]) {
    const dy = deckYAt(pierZ);
    for (let step = 0; step < 12; step += 1) {
      const halfZ = Math.max(1, 13 - step);
      const topY = dy - 3 - Math.floor(step * 1.1);
      const prowCol = step === 0 ? bluestoneDeep : (step % 2 === 0 ? bluestoneMid : limestoneWeather);
      g.box(BR_X0 - 1 - step, 0, pierZ - halfZ, BR_X0 - 1 - step, 13, pierZ + halfZ, riverMoss);
      g.box(BR_X0 - 1 - step, 14, pierZ - halfZ, BR_X0 - 1 - step, topY, pierZ + halfZ, prowCol);
      g.box(BR_X1 + 1 + step, 0, pierZ - halfZ, BR_X1 + 1 + step, 13, pierZ + halfZ, riverMoss);
      g.box(BR_X1 + 1 + step, 14, pierZ - halfZ, BR_X1 + 1 + step, topY, pierZ + halfZ, prowCol);
    }
    g.box(BR_X0 - 10, dy - 5, pierZ - 10, BR_X0, dy, pierZ + 10, limestoneTrim);
    g.box(BR_X1, dy - 5, pierZ - 10, BR_X1 + 10, dy, pierZ + 10, limestoneTrim);
    g.clearBox(BR_X0, dy + 1, pierZ - 6, BR_X0 + 4, dy + 17, pierZ + 6);
    g.clearBox(BR_X1 - 4, dy + 1, pierZ - 6, BR_X1, dy + 17, pierZ + 6);
    g.box(BR_X0 - 10, dy + 1, pierZ - 10, BR_X0 - 8, dy + 16, pierZ + 10, bluestoneLight);
    g.box(BR_X0 - 11, dy + 16, pierZ - 11, BR_X0 - 6, dy + 18, pierZ + 11, limestoneTrim);
    g.box(BR_X1 + 8, dy + 1, pierZ - 10, BR_X1 + 10, dy + 16, pierZ + 10, bluestoneLight);
    g.box(BR_X1 + 6, dy + 16, pierZ - 11, BR_X1 + 11, dy + 18, pierZ + 11, limestoneTrim);
    addLanternStandard(g, BR_X0 - 8, dy + 19, pierZ, ironDark, giltBronze, copperRoof, lanternGlow, glassRecords, pierZ === PIER_S_Z);
    addLanternStandard(g, BR_X1 + 8, dy + 19, pierZ, ironDark, giltBronze, copperRoof, lanternGlow, glassRecords, pierZ === PIER_S_Z);
  }

  // 5. South (+Z) Monumental Bridgehead Toll Archway & North (-Z) Twin Obelisk Lantern Piers
  const southDeckY = deckYAt(TOLL_ARCH_Z);
  const tollStamp = wallFrame(g, 'front', TOLL_ARCH_Z);
  steppedPier(tollStamp, {
    center: BR_X0 + 5, base: southDeckY, spring: southDeckY + 38, half: 5, depth: 8,
    stone: bluestoneMid, trim: limestoneTrim, dark: bluestoneDeep,
  });
  steppedPier(tollStamp, {
    center: BR_X1 - 5, base: southDeckY, spring: southDeckY + 38, half: 5, depth: 8,
    stone: bluestoneMid, trim: limestoneTrim, dark: bluestoneDeep,
  });
  archRing(tollStamp, {
    center: MID_X, spring: southDeckY + 37, radius: 27, thickness: 5, depth: 8,
    stone: limestoneTrim, joint: bluestoneDeep, key: giltBronze,
  });
  g.box(BR_X0, southDeckY + 61, TOLL_ARCH_Z - 6, BR_X1, southDeckY + 67, TOLL_ARCH_Z + 6, bluestoneLight);
  g.box(BR_X0 - 3, southDeckY + 67, TOLL_ARCH_Z - 8, BR_X1 + 3, southDeckY + 69, TOLL_ARCH_Z + 8, limestoneTrim);
  for (let ry = 0; ry <= 14; ry += 1) {
    const col = (ry % 4 === 0) ? slateLight : (ry % 4 === 2 ? slateRib : slateRoof);
    const x0 = BR_X0 - 3 + ry * 2;
    const x1 = BR_X1 + 3 - ry * 2;
    const z0 = TOLL_ARCH_Z - 8 + Math.floor(ry * 0.5);
    const z1 = TOLL_ARCH_Z + 8 - Math.floor(ry * 0.5);
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, southDeckY + 70 + ry, z0, x1, southDeckY + 70 + ry, z1, col);
    }
  }
  g.box(MID_X - 13, southDeckY + 82, TOLL_ARCH_Z - 2, MID_X + 13, southDeckY + 84, TOLL_ARCH_Z + 2, copperRoof);

  for (const [lx, lz, addG] of [
    [BR_X0 + 2, 248, true],
    [BR_X1 - 2, 248, true],
    [BR_X0 + 2, 14, false],
    [BR_X1 - 2, 14, false],
  ]) {
    const by = deckYAt(lz);
    g.box(lx - 3, by + 1, lz - 3, lx + 3, by + 21, lz + 3, bluestoneMid);
    g.box(lx - 5, by + 21, lz - 5, lx + 5, by + 23, lz + 5, limestoneTrim);
    addLanternStandard(g, lx, by + 24, lz, ironDark, giltBronze, copperRoof, lanternGlow, glassRecords, addG);
  }

  // 6. Passable Stone Tollkeeper Watch Booth (West South-Bridgehead Flank, x = 16..38, z = 221..250)
  const boothBaseY = southDeckY;
  g.box(BOOTH_X0, 0, BOOTH_Z0, BOOTH_X1, boothBaseY, BOOTH_Z1, bluestoneDeep);
  g.box(BOOTH_X0, 0, BOOTH_Z0, BOOTH_X1, 10, BOOTH_Z1, bluestoneDamp);
  g.box(BOOTH_X0, boothBaseY + 1, BOOTH_Z0, BOOTH_X1, BOOTH_PLATE, BOOTH_Z1, plasterWarm);
  g.box(BOOTH_X0, boothBaseY + 1, BOOTH_Z0, BOOTH_X1, boothBaseY + 10, BOOTH_Z1, bluestoneMid);
  g.clearBox(BOOTH_X0 + 3, boothBaseY + 1, BOOTH_Z0 + 3, BOOTH_X1 - 3, BOOTH_PLATE - 2, BOOTH_Z1 - 3);
  for (const px of [BOOTH_X0, BOOTH_X1]) {
    for (const pz of [BOOTH_Z0, BOOTH_Z1]) {
      g.box(px - 1, boothBaseY + 1, pz - 1, px + 1, BOOTH_PLATE, pz + 1, limestoneTrim);
    }
  }
  g.clearBox(BOOTH_X1 - 5, boothBaseY + 1, 230, BOOTH_X1 + 6, boothBaseY + 32, 242);
  g.box(BOOTH_X1 - 2, boothBaseY + 32, 229, BOOTH_X1 + 2, boothBaseY + 35, 243, oakTimber);
  g.box(BOOTH_X0 + 5, boothBaseY + 1, 224, BOOTH_X1 - 5, boothBaseY + 13, 229, oakTimber);
  g.box(BOOTH_X0 + 5, boothBaseY + 14, 224, BOOTH_X1 - 5, boothBaseY + 15, 229, oakPlank);
  g.box(BOOTH_X0 + 5, boothBaseY + 1, 242, BOOTH_X0 + 14, boothBaseY + 10, 246, ironDark);
  g.box(BOOTH_X0 + 5, boothBaseY + 5, 240, BOOTH_X0 + 14, boothBaseY + 7, 247, giltBronze);
  g.box(BOOTH_X0 + 10, BOOTH_PLATE - 10, 234, BOOTH_X0 + 13, BOOTH_PLATE - 6, 237, lanternGlow, 'emissive_glow');
  g.box(BOOTH_X0 + 11, BOOTH_PLATE - 5, 235, BOOTH_X0 + 12, BOOTH_PLATE + 5, 236, ironDark);

  const boothMidX = Math.floor((BOOTH_X0 + BOOTH_X1) * 0.5);
  g.clearBox(boothMidX - 3, boothBaseY + 16, BOOTH_Z1 - 3, boothMidX + 3, boothBaseY + 29, BOOTH_Z1 + 3);
  g.box(boothMidX - 5, boothBaseY + 14, BOOTH_Z1 - 2, boothMidX + 5, boothBaseY + 15, BOOTH_Z1 + 2, limestoneTrim);
  glassRecords.push({ axis: 'z', x: boothMidX + 0.5, y: boothBaseY + 23, z: BOOTH_Z1 + 0.5, w: 0.5, h: 0.8 });
  g.clearBox(boothMidX - 3, boothBaseY + 16, BOOTH_Z0 - 3, boothMidX + 3, boothBaseY + 29, BOOTH_Z0 + 3);
  g.box(boothMidX - 5, boothBaseY + 14, BOOTH_Z0 - 2, boothMidX + 5, boothBaseY + 15, BOOTH_Z0 + 2, limestoneTrim);
  glassRecords.push({ axis: 'z', x: boothMidX + 0.5, y: boothBaseY + 23, z: BOOTH_Z0 + 0.5, w: 0.5, h: 0.8 });
  for (const wz of [227, 242]) {
    g.clearBox(BOOTH_X0 - 3, boothBaseY + 16, wz - 3, BOOTH_X0 + 3, boothBaseY + 29, wz + 3);
    g.box(BOOTH_X0 - 2, boothBaseY + 14, wz - 5, BOOTH_X0 + 2, boothBaseY + 15, wz + 5, limestoneTrim);
    glassRecords.push({ axis: 'x', x: BOOTH_X0 + 0.5, y: boothBaseY + 23, z: wz + 0.5, w: 0.5, h: 0.8 });
  }
  for (let dy = 0; dy <= 14; dy += 1) {
    const span = Math.max(2, 14 - dy);
    const col = (dy % 4 === 0) ? slateLight : (dy % 4 === 2 ? slateRib : slateRoof);
    g.box(boothMidX - span, BOOTH_PLATE + dy, BOOTH_Z0 - 3, boothMidX + span, BOOTH_PLATE + dy + 1, BOOTH_Z1 + 3, col);
  }
  // Booth eave rafter tails
  for (let rz = BOOTH_Z0; rz <= BOOTH_Z1; rz += 8) {
    g.box(BOOTH_X0 - 2, BOOTH_PLATE - 1, rz, BOOTH_X0, BOOTH_PLATE, rz + 1, oakEnd);
  }
  g.box(boothMidX - 2, BOOTH_PLATE + 15, BOOTH_Z0 - 3, boothMidX + 2, BOOTH_PLATE + 17, BOOTH_Z1 + 3, copperRoof);

  // 7. 8 Morningstar Heraldic Bridge Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: BR_X0 + 5, y: southDeckY + 58, z: TOLL_ARCH_Z + 6, w: 0.62, h: 1.55, tint: 0x244878, phase: 0.2 },
    { axis: 'z', x: BR_X1 - 5, y: southDeckY + 58, z: TOLL_ARCH_Z + 6, w: 0.62, h: 1.55, tint: 0xc29332, phase: 0.9 },
    { axis: 'z', x: BR_X0 + 2, y: deckYAt(14) + 42, z: 10, w: 0.58, h: 1.40, tint: 0x244878, phase: 1.6 },
    { axis: 'z', x: BR_X1 - 2, y: deckYAt(14) + 42, z: 10, w: 0.58, h: 1.40, tint: 0xc29332, phase: 2.3 },
    { axis: 'x', x: BR_X0 - 11, y: deckYAt(PIER_N_Z) + 38, z: PIER_N_Z, w: 0.55, h: 1.35, tint: 0x244878, phase: 1.0 },
    { axis: 'x', x: BR_X1 + 11, y: deckYAt(PIER_N_Z) + 38, z: PIER_N_Z, w: 0.55, h: 1.35, tint: 0xc29332, phase: 1.8 },
    { axis: 'x', x: BR_X0 - 11, y: deckYAt(PIER_S_Z) + 38, z: PIER_S_Z, w: 0.55, h: 1.35, tint: 0xc29332, phase: 2.6 },
    { axis: 'x', x: BR_X1 + 11, y: deckYAt(PIER_S_Z) + 38, z: PIER_S_Z, w: 0.55, h: 1.35, tint: 0x244878, phase: 3.4 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 2, b.x + 5, b.y + 2, b.z + 2, giltBronze);
    } else {
      g.box(b.x - 2, b.y, b.z - 5, b.x + 2, b.y + 2, b.z + 5, giltBronze);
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
          toX(b.axis === 'x' ? b.x + (b.x < cx ? -0.8 : 0.8) : b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.axis === 'z' ? b.z + (b.z > cz ? 0.8 : -0.8) : b.z),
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
      Object.freeze([toX(13.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(140.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(140.5), toZ(z1 + 0.5)]),
      Object.freeze([toX(13.5), toZ(z1 + 0.5)]),
    ]),
    bottomY: toY(WATER_FLOOR_Y),
    levelY: toY(WATER_LEVEL_Y),
    rimY: toY(WATER_RIM_Y),
    waveM: 0.04,
  });
  

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Iron-and-Oak Bridge Toll Barrier Gate Leaf (26x35x3)
  const gateGrid = new VoxelCraftGrid(26, 35, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 34, 2, ironDark);
  gateGrid.box(23, 0, 0, 25, 34, 2, ironDark);
  gateGrid.box(0, 0, 0, 25, 4, 2, oakTimber);
  gateGrid.box(0, 30, 0, 25, 34, 2, oakTimber);
  gateGrid.box(0, 14, 0, 25, 18, 2, giltBronze);
  for (const gx of [8, 16]) {
    gateGrid.box(gx, 5, 0, gx + 2, 29, 2, ironSteel);
  }
  const gatePivot = Object.freeze([toX(BR_X0 + 16), toY(southDeckY + 2), toZ(TOLL_ARCH_Z + 2)]);

  // Sub-mesh B: Wind-Reactive Morningstar Gilt-Bronze Weathervane atop Toll Arch Rooflet (19x16x6)
  const vaneGrid = new VoxelCraftGrid(19, 16, 6, { voxelSizeMeters: VS });
  vaneGrid.box(8, 0, 2, 10, 15, 3, ironDark);
  vaneGrid.box(0, 10, 2, 18, 12, 3, giltBronze);
  vaneGrid.box(0, 8, 2, 5, 13, 3, ironSteel);
  vaneGrid.box(14, 10, 2, 18, 13, 3, giltBronze);
  const vanePivot = Object.freeze([toX(MID_X), toY(southDeckY + 85), toZ(TOLL_ARCH_Z)]);

  // Sub-mesh C: Oscillating Hanging River-Gauge Bronze Lantern beneath South Toll Arch (10x16x10)
  const pendGrid = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  pendGrid.box(4, 10, 4, 5, 15, 5, ironDark);
  pendGrid.box(2, 8, 2, 7, 9, 7, giltBronze);
  pendGrid.box(3, 3, 3, 6, 7, 6, lanternGlow, 'emissive_glow');
  pendGrid.box(2, 0, 2, 7, 2, 7, ironDark);
  const pendPivot = Object.freeze([toX(MID_X), toY(southDeckY + 48), toZ(TOLL_ARCH_Z)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.375,7.875,15.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.35,"hz":6.25,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
