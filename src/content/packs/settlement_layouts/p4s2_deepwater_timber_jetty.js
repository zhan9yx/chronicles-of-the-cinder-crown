/**
 * @file src/content/packs/settlement_layouts/p4s2_deepwater_timber_jetty.js
 * Session 5 Unified Variant B Building Asset Upgrade (0.0625m):
 * `c1_settle_landmark_deepwater_timber_jetty` - 深水系缆橡木长栈桥与起重架
 * (Deepwater Oak Mooring Jetty and Cargo Derrick).
 *
 * Maritime Architecture & Upgrades:
 *  - Grounded coastal granite seawall abutment & stepped cobblestone ramp (+Z entry),
 *    extending north (-Z) across a deepwater harbor basin on rock-filled crib caissons
 *    and tarred-oak X-braced pilings (`11.7m x 7.9m x 14.5m`, VS = 0.0625m, front +Z).
 *  - Twin deepwater harbor berthing basins flanking the timber trestle paired with
 *    strict v2 `waterLayout` (2 deepwater pools + 2 seawall/crib sluice `pour` flows,
 *    zero static water voxels).
 *  - Passable Dockmaster Watchhouse & Cargo Tally Shed on the west jetty flank with
 *    solid watertight slate-blue gable roof, corbeled masonry stove chimney, 6 recessed
 *    glazed watchhouse windows + 4 beacon lantern panes (`glassPanes = 10`), warm interior
 *    lantern (`emissive_glow` >= 2x2x2), harbor manifest counter, and customs strongbox
 *    (`storageProfile`).
 *  - Wide seaward T-head berthing quay with iron-hooped fender pilings, cast-iron
 *    mooring bollards, twin glazed harbor signal-beacon masts (`emissive_glow` >= 2x2x2),
 *    8 maritime sailcloth awnings & signal pennants (`clothParts`), and 3 separable
 *    kinetic sub-meshes: slewing `harbor_derrick_jib` cargo crane boom, wind-reactive
 *    `harbor_wind_sock_vane`, and operable `jetty_customs_gate` (`actuator`+`rotate`).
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

export const entryId = 'c1_settle_landmark_deepwater_timber_jetty';

const VS = 0.0625; // 1/16m (6.25cm) unified Variant B resolution (S = 1.6x)
const W = 206;
const H = 192;
const D = 250;

const MID_X = 102;
const DECK_Y = 35;     // Main timber jetty deck top (~2.19m above harbor bed y=0)

// Landward granite seawall abutment (+Z front)
const SHORE_Z0 = 182;
const SHORE_Z1 = 237;
const GATE_Z = 205;

// Central timber causeway trestle
const CAUSEWAY_X0 = 77;
const CAUSEWAY_X1 = 128;

// Dockmaster Watchhouse & Cargo Tally Shed (West flank pier)
const WH_X0 = 29;
const WH_X1 = 77;
const WH_Z0 = 115;
const WH_Z1 = 173;
const WH_PLATE = 86;   // Eaves at ~5.38m (3.1m clear interior headroom)

// Seaward T-head berthing quay (-Z north)
const QUAY_X0 = 16;
const QUAY_X1 = 189;
const QUAY_Z0 = 22;
const QUAY_Z1 = 77;

// Twin deepwater harbor berthing pools (v2 waterLayout, zero static water voxels)
const WPOOL_X0 = 19;
const WPOOL_X1 = 74;
const WPOOL_Z0 = 80;
const WPOOL_Z1 = 112;
const EPOOL_X0 = 131;
const EPOOL_X1 = 186;
const EPOOL_Z0 = 80;
const EPOOL_Z1 = 179;
const WATER_FLOOR_Y = 3;
const WATER_LEVEL_Y = 22;
const WATER_RIM_Y = DECK_Y;

// Crane turntable & twin beacon mast coordinates
const CRANE_X = 102;
const CRANE_Z = 50;
const NW_BEACON_X = 29;
const NE_BEACON_X = 176;
const BEACON_Z = 35;

const DERRICK_NODE = 'harbor_derrick_jib';
const VANE_NODE = 'harbor_wind_sock_vane';
const GATE_NODE = 'jetty_customs_gate';

export const spec = Object.freeze({
  id: entryId,
  name: '深水系缆橡木长栈桥与起重架',
  nameEn: 'Deepwater Oak Mooring Jetty and Cargo Derrick',
  category: 'building',
  subCategory: 'harbor_infrastructure',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'infrastructure_harbor_jetty_crane',
  footprintM: Object.freeze([12.8, 15.6]),
  heightM: 10.6,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 3.4,
  doorClearHeightM: 3.6,
  groundOffsetY: 0,
  style: 'greyharbor_coastal_timber_granite',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'stepped_granite_seawall_ramp_with_customs_arch_gate_and_signal_banners',
    openings: Object.freeze(['customs_entry_arch', 'watchhouse_south_door', 'watchhouse_south_windows']),
    ornament: Object.freeze(['granite_ashlar_quoining', 'iron_customs_gate_leaf', 'twin_entry_lanterns', 'harbor_banners']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'deepwater_t_head_berthing_quay_with_twin_beacon_masts_and_derrick_crane',
    openings: Object.freeze(['seaward_berth_edge', 'watchhouse_north_windows']),
    ornament: Object.freeze(['iron_hooped_fender_pilings', 'cast_iron_mooring_bollards', 'beacon_lantern_cages', 'slewing_derrick_jib']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'watchhouse_gable_with_masonry_chimney_and_west_berthing_basin',
    openings: Object.freeze(['watchhouse_west_windows', 'west_trestle_pilings']),
    ornament: Object.freeze(['slate_gable_bargeboards', 'stone_stove_chimney', 'tarred_oak_x_bracing']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'open_east_berthing_basin_with_tally_awning_and_seawall_sluice_spout',
    openings: Object.freeze(['watchhouse_tally_door', 'east_trestle_pilings']),
    ornament: Object.freeze(['sailcloth_cargo_awning', 'seawall_drainage_spout', 'cargo_crates_and_rope_reels']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.1]),
  zones: Object.freeze([
    Object.freeze({ id: 'seawall_customs_approach', floor: 0, purpose: 'landward_ramp_and_customs_gate' }),
    Object.freeze({ id: 'dockmaster_watchhouse', floor: 0, purpose: 'harbor_tally_counter_and_strongbox' }),
    Object.freeze({ id: 'timber_trestle_causeway', floor: 0, purpose: 'cargo_cartway_over_deepwater_basins' }),
    Object.freeze({ id: 't_head_berthing_quay', floor: 0, purpose: 'ship_mooring_bollards_and_derrick_loading' }),
  ]),
});

function makeSocket(id, kind, label, pos, approachOffset, facing, part) {
  const [x, y, z] = pos;
  const [ax, ay, az] = approachOffset;
  const ap = Object.freeze({ x: +(x + ax).toFixed(3), y: +(y + ay).toFixed(3), z: +(z + az).toFixed(3) });
  const cp = Object.freeze({ x, y, z });
  return Object.freeze({
    id,
    kind,
    label,
    facing,
    ...(part ? { part } : {}),
    position: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: ap }),
    contactLocal: Object.freeze({ position: cp }),
    exitLocal: Object.freeze({ position: ap }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'greyharbor_maritime_jetty',
  interactionSockets: Object.freeze([
    makeSocket('jetty_entry_gate', 'door', '港务栈桥闸门', [0.0, 2.3, 5.2], [0, 0, 1.0], '+Z', GATE_NODE),
    makeSocket('harbor_manifest_counter', 'counter', '港务记账台', [-2.8, 2.3, 1.4], [0.8, 0, 0], '+X'),
    makeSocket('customs_cargo_vault', 'storage', '关税封存铁箱', [-3.8, 2.3, 0.2], [0, 0, 0.8], '+Z'),
    makeSocket('derrick_winch_station', 'control', '起重机绞盘位', [0.0, 2.3, -4.0], [0, 0, 0.9], '-Z', DERRICK_NODE),
    makeSocket('west_harbor_water', 'water', '西泊位深水池', [-3.4, 2.3, -1.8], [0.8, 0, 0], '+X'),
    makeSocket('nw_beacon_mast', 'light', '西北航标灯塔', [-4.6, 2.3, -5.6], [0, 0, 0.9], '+Z'),
    makeSocket('ne_beacon_mast', 'light', '东北航标灯塔', [4.6, 2.3, -5.6], [0, 0, 0.9], '+Z'),
  ]),
  storageProfile: Object.freeze({
    id: 'customs_cargo_vault',
    kind: 'iron_bound_customs_strongbox',
    slots: 24,
    tags: Object.freeze(['harbor_manifests', 'customs_seals', 'maritime_cargo', 'rope_and_tackle']),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DERRICK_NODE,
    node: DERRICK_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 6.4, -4.7]),
    amplitude: 0.42,
    speed: 0.28,
    phase: 0.0,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([4.6, 7.6, -5.6]),
    amplitude: 0.35,
    speed: 1.4,
    phase: 0.6,
  }),
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.4, 2.3, 5.1]),
    range: 1.45,
    speed: 1.8,
    defaultState: 'closed',
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'jetty_entry_gate', kind: 'door', socket: 'jetty_entry_gate', node: GATE_NODE, at: Object.freeze([0.0, 2.3, 5.2]) }),
    Object.freeze({ id: 'harbor_manifest_counter', kind: 'counter', socket: 'harbor_manifest_counter', at: Object.freeze([-2.8, 2.3, 1.4]) }),
    Object.freeze({
      id: 'customs_cargo_vault',
      kind: 'storage',
      socket: 'customs_cargo_vault',
      at: Object.freeze([-3.8, 2.3, 0.2]),
      slots: 24,
      accepts: Object.freeze(['harbor_manifests', 'customs_seals', 'maritime_cargo', 'rope_and_tackle']),
    }),
    Object.freeze({ id: 'derrick_winch_station', kind: 'control', socket: 'derrick_winch_station', node: DERRICK_NODE, at: Object.freeze([0.0, 2.3, -4.0]) }),
    Object.freeze({ id: 'west_harbor_water', kind: 'water', socket: 'west_harbor_water', at: Object.freeze([-3.4, 2.3, -1.8]) }),
    Object.freeze({ id: 'nw_beacon_mast', kind: 'light', socket: 'nw_beacon_mast', at: Object.freeze([-4.6, 2.3, -5.6]) }),
    Object.freeze({ id: 'ne_beacon_mast', kind: 'light', socket: 'ne_beacon_mast', at: Object.freeze([4.6, 2.3, -5.6]) }),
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
        if (g.get(x, y, z) !== 0) {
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
    roughness: 0.65,
    metalness: 0.35,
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

function addWatchhouseWindow(g, side, wallCoord, uStart, yStart, widthU, heightY, frameCol, trimCol, glassRecords) {
  const uMid = uStart + widthU * 0.5;
  const yMid = yStart + heightY * 0.5;
  if (side === 'front' || side === 'rear') {
    const z0 = wallCoord - 3;
    const z1 = wallCoord + 3;
    g.box(uStart - 2, yStart - 2, z0, uStart + widthU + 1, yStart + heightY + 1, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 2, uStart + widthU - 1, yStart + heightY - 1, z1 + 2);
    // Projecting stone sill and drip lintel
    g.box(uStart - 3, yStart - 3, z0 - 2, uStart + widthU + 2, yStart - 1, z1 + 2, trimCol);
    g.box(uStart - 3, yStart + heightY, z0 - 2, uStart + widthU + 2, yStart + heightY + 2, z1 + 2, trimCol);
    // Mullion & transom crossbars
    const xm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    g.box(uStart, ym, wallCoord, uStart + widthU - 1, ym, wallCoord, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 3;
    const x1 = wallCoord + 3;
    g.box(x0, yStart - 2, uStart - 2, x1, yStart + heightY + 1, uStart + widthU + 1, frameCol);
    g.clearBox(x0 - 2, yStart, uStart, x1 + 2, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 2, yStart - 3, uStart - 3, x1 + 2, yStart - 1, uStart + widthU + 2, trimCol);
    g.box(x0 - 2, yStart + heightY, uStart - 3, x1 + 2, yStart + heightY + 2, uStart + widthU + 2, trimCol);
    const zm = Math.floor(uMid);
    const ym = Math.floor(yMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    g.box(wallCoord, ym, uStart, wallCoord, ym, uStart + widthU - 1, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}

function addPilingWithBands(g, cx, cz, yBot, yTop, oakCol, ironCol, capCol) {
  g.box(cx - 3, yBot, cz - 3, cx + 3, yTop, cz + 3, oakCol);
  for (const by of [yBot + 8, yBot + 22, yTop - 5]) {
    if (by >= yBot && by <= yTop) {
      g.box(cx - 3, by, cz - 3, cx + 3, by + 1, cz + 3, ironCol);
    }
  }
  if (capCol) {
    g.box(cx - 3, yTop, cz - 3, cx + 3, yTop + 1, cz + 3, capCol);
  }
}

function addMooringBollard(g, cx, yBase, cz, ironDark, ironSteel, ropeCol) {
  g.box(cx - 3, yBase, cz - 3, cx + 3, yBase + 2, cz + 3, ironDark);
  g.box(cx - 2, yBase + 3, cz - 2, cx + 2, yBase + 10, cz + 2, ironDark);
  g.box(cx - 3, yBase + 11, cz - 3, cx + 3, yBase + 12, cz + 3, ironSteel);
  g.box(cx - 3, yBase + 5, cz - 3, cx + 3, yBase + 6, cz + 3, ropeCol);
}

function addCargoCrate(g, x0, y0, z0, w, h, d, woodCol, bandCol) {
  g.box(x0, y0, z0, x0 + w - 1, y0 + h - 1, z0 + d - 1, woodCol);
  g.box(x0, y0, z0, x0 + w - 1, y0 + 1, z0 + d - 1, bandCol);
  g.box(x0, y0 + h - 2, z0, x0 + w - 1, y0 + h - 1, z0 + d - 1, bandCol);
  g.box(x0, y0, z0, x0 + 1, y0 + h - 1, z0 + 1, bandCol);
  g.box(x0 + w - 2, y0, z0 + d - 2, x0 + w - 1, y0 + h - 1, z0 + d - 1, bandCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_berthing_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 13750,
    spillRimY: 2.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_berthing_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.5,
          y: 2.1875,
          z: -2.1875,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.8,
      }),
      Object.freeze({
        id: "west_berthing_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.5,
          y: 2.3375,
          z: -3.0375,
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
    id: "east_berthing_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 42539,
    spillRimY: 2.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_berthing_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.5,
          y: 2.1875,
          z: -0.0938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.375,
      }),
      Object.freeze({
        id: "east_berthing_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.5,
          y: 2.3375,
          z: -3.0375,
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
    id: "west_berthing_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.5,
      y: 2.4375,
      z: -2.1875,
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

  // VoxelV3SurfaceCraft procedural material palette (24 rich maritime weathered surfaces)
  const graniteDeep = paint('ashlar', 0x3f474d);
  const graniteWet = paint('ashlar', 0x485258);
  const graniteMid = paint('ashlar', 0x586268);
  const graniteLight = paint('ashlar', 0x78838a);
  const graniteSoot = paint('ashlar', 0x3b3f44);
  const capstone = paint('ashlar', 0xb8b3a6);
  const cobbleWarm = paint('ashlar', 0x9b9588);
  const tideMoss = paint('plaster', 0x355846);
  const barnacleStone = paint('plaster', 0x4a6353);
  const tarredOak = paint('timber', 0x2d2119);
  const oakWet = paint('timber', 0x3d2c20);
  const oakBeam = paint('timber', 0x4b3626);
  const oakPlank = paint('timber', 0x6d5038);
  const oakLight = paint('timber', 0x8b6a4c);
  const oakSalt = paint('timber', 0x7c6753);
  const plasterWarm = paint('plaster', 0xd5cec0);
  const plasterBase = paint('plaster', 0xbdb6a6);
  const slateRoof = paint('tile', 0x324654);
  const slateLight = paint('tile', 0x476173);
  const slateDeep = paint('tile', 0x273844);
  const ironDark = paint('metal', 0x252a32);
  const ironSteel = paint('metal', 0x596473);
  const bronzeTrim = paint('metal', 0xa6823c);
  const copperRoof = paint('tile', 0x3c7669);
  const copperPatina = paint('tile', 0x528d7e);
  const hempRope = paint('thatch', 0xb69564);
  const kelpDark = paint('plaster', 0x274538);
  const sandstoneTrim = paint('ashlar', 0x9c8e78);
  const oakDrift = paint('timber', 0x98836b);
  const rustIron = paint('metal', 0x5c3c2e);
  const brassBright = paint('metal', 0xc79e49);
  const cargoCrimson = paint('plaster', 0x8f3a32);
  const cargoNavy = paint('plaster', 0x2c4766);

  // 1. Harbor Bed Silt & Stone Perimeter Foundation (y = 0..3) grounded solidly to y=0
  g.box(13, 0, 19, 192, 2, 240, graniteDeep);
  g.box(16, 3, 77, 189, 3, 182, graniteDeep);
  g.clearBox(WPOOL_X0, WATER_FLOOR_Y, WPOOL_Z0, WPOOL_X1, DECK_Y + 6, WPOOL_Z1);
  g.clearBox(EPOOL_X0, WATER_FLOOR_Y, EPOOL_Z0, EPOOL_X1, DECK_Y + 6, EPOOL_Z1);

  // 2. Coastal Granite Seawall Abutment & Stepped Approach Ramp (+Z front, z = 182..247, y = 0..35)
  g.box(13, 0, SHORE_Z0, 192, 4, SHORE_Z1, kelpDark);
  g.box(13, 5, SHORE_Z0, 192, 9, SHORE_Z1, tideMoss);
  g.box(13, 10, SHORE_Z0, 192, 13, SHORE_Z1, barnacleStone);
  g.box(13, 14, SHORE_Z0, 192, 30, SHORE_Z1, graniteMid);
  g.box(13, 31, SHORE_Z0, 192, DECK_Y, SHORE_Z1, graniteLight);
  // Seawall battered buttress piers & ashlar coping stones facing harbor (-Z)
  for (let x = 16; x <= 186; x += 13) {
    g.box(x, 12, SHORE_Z0 - 2, x + 8, 29, SHORE_Z0, graniteWet);
    g.box(x, 30, SHORE_Z0 - 2, x + 9, 33, SHORE_Z0 + 1, graniteLight);
    g.box(x - 1, 34, SHORE_Z0 - 2, x + 10, DECK_Y, SHORE_Z0 + 2, capstone);
  }
  // Stepped cobblestone landward ramp at +Z entrance (z = 231..246, strictly < D=250)
  for (let step = 0; step < 5; step += 1) {
    const sy = DECK_Y - step * 3;
    const sz0 = SHORE_Z1 - 6 + step * 3;
    g.box(MID_X - 29, 0, sz0, MID_X + 29, sy, sz0 + 3, step % 2 === 0 ? cobbleWarm : capstone);
  }
  // Low stone seawall parapets flanking the +Z approach with recessed coping
  g.box(16, DECK_Y + 1, SHORE_Z0 + 3, 70, DECK_Y + 13, SHORE_Z0 + 9, graniteMid);
  g.box(15, DECK_Y + 14, SHORE_Z0 + 2, 71, DECK_Y + 16, SHORE_Z0 + 10, capstone);
  g.box(134, DECK_Y + 1, SHORE_Z0 + 3, 189, DECK_Y + 13, SHORE_Z0 + 9, graniteMid);
  g.box(133, DECK_Y + 14, SHORE_Z0 + 2, 190, DECK_Y + 16, SHORE_Z0 + 10, capstone);

  // Bronze Sluice Drainage Spout on East Seawall
  g.box(154, 27, SHORE_Z0 - 5, 163, 32, SHORE_Z0 + 2, bronzeTrim);
  g.box(156, 28, SHORE_Z0 - 5, 161, 30, SHORE_Z0 - 4, ironDark);

  // Landward +Z Customs Entry Archway & Twin Stepped Stone Gate Piers (z = GATE_Z = 205)
  const gateFrontStamp = wallFrame(g, 'front', GATE_Z);
  steppedPier(gateFrontStamp, {
    center: MID_X - 29, base: DECK_Y, spring: DECK_Y + 42, half: 5,
    stone: graniteMid, trim: capstone,
  });
  steppedPier(gateFrontStamp, {
    center: MID_X + 29, base: DECK_Y, spring: DECK_Y + 42, half: 5,
    stone: graniteMid, trim: capstone,
  });
  archRing(gateFrontStamp, {
    center: MID_X, spring: DECK_Y + 38, radius: 25, thickness: 5, depth: 8,
    stone: capstone, joint: graniteDeep, key: bronzeTrim,
  });
  g.box(MID_X - 32, DECK_Y + 61, GATE_Z - 5, MID_X + 32, DECK_Y + 70, GATE_Z + 5, oakBeam);
  g.box(MID_X - 35, DECK_Y + 71, GATE_Z - 6, MID_X + 35, DECK_Y + 74, GATE_Z + 6, slateRoof);
  g.box(MID_X - 36, DECK_Y + 75, GATE_Z - 4, MID_X + 36, DECK_Y + 76, GATE_Z + 4, slateLight);
  g.box(MID_X - 18, DECK_Y + 63, GATE_Z + 5, MID_X + 18, DECK_Y + 69, GATE_Z + 6, cargoNavy);
  g.box(MID_X - 14, DECK_Y + 65, GATE_Z + 6, MID_X + 14, DECK_Y + 68, GATE_Z + 6, brassBright);
  g.box(MID_X - 33, DECK_Y + 61, GATE_Z - 5, MID_X + 33, DECK_Y + 62, GATE_Z + 5, sandstoneTrim);
  // Twin warm glowing customs gate lanterns (`emissive_glow` 5x5x5)
  for (const lx of [MID_X - 29, MID_X + 29]) {
    g.box(lx - 3, DECK_Y + 26, GATE_Z + 5, lx + 3, DECK_Y + 27, GATE_Z + 10, ironDark);
    g.box(lx - 2, DECK_Y + 28, GATE_Z + 6, lx + 2, DECK_Y + 32, GATE_Z + 10, 0xffc85c, 'emissive_glow');
    g.box(lx - 3, DECK_Y + 33, GATE_Z + 5, lx + 3, DECK_Y + 35, GATE_Z + 11, bronzeTrim);
  }

  // 3. Timber Trestle Causeway (x = 77..128, z = 77..182) & Tarred-Oak Pilings + X-Bracing
  for (let bz = 86; bz <= 173; bz += 22) {
    for (const bx of [80, 102, 125]) {
      addPilingWithBands(g, bx, bz, 0, DECK_Y - 3, tarredOak, ironDark, null);
    }
    g.box(CAUSEWAY_X0 - 2, DECK_Y - 6, bz - 3, CAUSEWAY_X1 + 2, DECK_Y - 3, bz + 3, oakBeam);
    for (let t = 0; t <= 10; t += 1) {
      const yDiag = 6 + Math.round((t / 10) * 22);
      const xL = 82 + Math.round((t / 10) * 18);
      const xR = 123 - Math.round((t / 10) * 18);
      g.box(xL, yDiag, bz - 1, xL + 2, yDiag + 2, bz + 1, oakWet);
      g.box(xR, yDiag, bz - 1, xR + 2, yDiag + 2, bz + 1, oakWet);
    }
  }
  for (const sx of [80, 91, 102, 114, 125]) {
    g.box(sx - 1, DECK_Y - 5, QUAY_Z0 + 3, sx + 1, DECK_Y - 2, SHORE_Z0, oakBeam);
  }
  // Weathered timber causeway planks (4-voxel plank courses for crisp joinery without excess verts)
  for (let pz = QUAY_Z1; pz <= SHORE_Z0; pz += 4) {
    const mod4 = Math.floor((pz - QUAY_Z1) / 4) % 4;
    const col = mod4 === 0 ? oakPlank : mod4 === 1 ? oakLight : mod4 === 2 ? oakSalt : oakDrift;
    g.box(CAUSEWAY_X0, DECK_Y - 1, pz, CAUSEWAY_X1, DECK_Y, Math.min(SHORE_Z0, pz + 3), col);
  }
  // Curb beams, mooring posts, and hemp safety line on east edge
  g.box(CAUSEWAY_X1 - 2, DECK_Y + 1, QUAY_Z1, CAUSEWAY_X1 + 1, DECK_Y + 3, SHORE_Z0, tarredOak);
  g.box(CAUSEWAY_X0 - 1, DECK_Y + 1, QUAY_Z1, CAUSEWAY_X0 + 2, DECK_Y + 3, WH_Z0, tarredOak);
  for (let pz = 83; pz <= 173; pz += 16) {
    g.box(CAUSEWAY_X1 - 1, DECK_Y + 1, pz - 1, CAUSEWAY_X1 + 1, DECK_Y + 16, pz + 1, oakBeam);
    g.box(CAUSEWAY_X1 - 1, DECK_Y + 16, pz - 1, CAUSEWAY_X1 + 1, DECK_Y + 18, pz + 1, ironSteel);
  }
  g.box(CAUSEWAY_X1, DECK_Y + 13, QUAY_Z1, CAUSEWAY_X1, DECK_Y + 14, SHORE_Z0, hempRope);

  // 4. Dockmaster Watchhouse & Cargo Tally Shed (West Flank Pier, x = 29..77, z = 115..173)
  g.box(WH_X0 - 3, 0, WH_Z0 - 3, WH_X1 + 2, 9, WH_Z1 + 3, tideMoss);
  g.box(WH_X0 - 3, 10, WH_Z0 - 3, WH_X1 + 2, 14, WH_Z1 + 3, barnacleStone);
  g.box(WH_X0 - 3, 15, WH_Z0 - 3, WH_X1 + 2, DECK_Y - 3, WH_Z1 + 3, graniteDeep);
  g.box(WH_X0 - 3, DECK_Y - 2, WH_Z0 - 3, WH_X1 + 2, DECK_Y, WH_Z1 + 3, oakPlank);
  // West Crib Bronze Drainage Spout discharging cleanly north into `west_berthing_basin`
  g.box(42, 27, WH_Z0 - 6, 51, 32, WH_Z0, bronzeTrim);
  g.box(44, 28, WH_Z0 - 6, 49, 30, WH_Z0 - 5, ironDark);
  for (const px of [WH_X0 - 3, WH_X0 + 22, WH_X1]) {
    for (const pz of [WH_Z0 - 3, WH_Z1 + 3]) {
      addPilingWithBands(g, px, pz, 0, DECK_Y + 2, tarredOak, ironDark, ironSteel);
    }
  }

  // Watchhouse masonry plinth, damp plaster band, warm upper plaster & hollow interior
  g.box(WH_X0, DECK_Y + 1, WH_Z0, WH_X1, DECK_Y + 11, WH_Z1, graniteMid);
  g.box(WH_X0, DECK_Y + 12, WH_Z0, WH_X1, DECK_Y + 16, WH_Z1, plasterBase);
  g.box(WH_X0, DECK_Y + 17, WH_Z0, WH_X1, WH_PLATE, WH_Z1, plasterWarm);
  g.clearBox(WH_X0 + 5, DECK_Y + 1, WH_Z0 + 5, WH_X1 - 5, WH_PLATE - 2, WH_Z1 - 5);

  // ArchitecturalRelief corner stepped piers on front (+Z) & right (+X) facades
  const whFrontStamp = wallFrame(g, 'front', WH_Z1);
  steppedPier(whFrontStamp, { center: WH_X0 + 2, base: DECK_Y + 1, spring: WH_PLATE - 2, half: 3, stone: graniteMid, trim: capstone });
  steppedPier(whFrontStamp, { center: WH_X1 - 2, base: DECK_Y + 1, spring: WH_PLATE - 2, half: 3, stone: graniteMid, trim: capstone });

  // Half-timbered posts & mid-rail framing
  for (const px of [WH_X0, WH_X0 + 24, WH_X1]) {
    g.box(px - 1, DECK_Y + 1, WH_Z0 - 1, px + 1, WH_PLATE, WH_Z0 + 1, oakBeam);
    g.box(px - 1, DECK_Y + 1, WH_Z1 - 1, px + 1, WH_PLATE, WH_Z1 + 1, oakBeam);
  }
  for (const pz of [WH_Z0, WH_Z0 + 29, WH_Z1]) {
    g.box(WH_X0 - 1, DECK_Y + 1, pz - 1, WH_X0 + 1, WH_PLATE, pz + 1, oakBeam);
    g.box(WH_X1 - 1, DECK_Y + 1, pz - 1, WH_X1 + 1, WH_PLATE, pz + 1, oakBeam);
  }
  g.box(WH_X0 - 1, DECK_Y + 32, WH_Z0 - 1, WH_X1 + 1, DECK_Y + 34, WH_Z0 + 1, oakBeam);
  g.box(WH_X0 - 1, DECK_Y + 32, WH_Z1 - 1, WH_X1 + 1, DECK_Y + 34, WH_Z1 + 1, oakBeam);
  g.box(WH_X0 - 1, DECK_Y + 32, WH_Z0 - 1, WH_X0 + 1, DECK_Y + 34, WH_Z1 + 1, oakBeam);
  g.box(WH_X1 - 1, DECK_Y + 32, WH_Z0 - 1, WH_X1 + 1, DECK_Y + 34, WH_Z1 + 1, oakBeam);

  // Passable Watchhouse Doorways (+X jetty-facing tally doorway & +Z seawall doorway) with arched lintels
  const whRightStamp = wallFrame(g, 'right', WH_X1);
  archRing(whRightStamp, {
    center: 147, spring: DECK_Y + 34, radius: 9, thickness: 3, depth: 4,
    stone: capstone, joint: graniteDeep, key: bronzeTrim,
  });
  g.clearBox(WH_X1 - 6, DECK_Y + 1, 138, WH_X1 + 6, DECK_Y + 38, 157);
  g.box(WH_X1 - 2, DECK_Y + 38, 136, WH_X1 + 2, DECK_Y + 41, 159, oakBeam);

  archRing(whFrontStamp, {
    center: 56, spring: DECK_Y + 34, radius: 8, thickness: 3, depth: 4,
    stone: capstone, joint: graniteDeep, key: bronzeTrim,
  });
  g.clearBox(48, DECK_Y + 1, WH_Z1 - 6, 64, DECK_Y + 38, WH_Z1 + 6);
  g.box(46, DECK_Y + 38, WH_Z1 - 2, 66, DECK_Y + 41, WH_Z1 + 2, oakBeam);

  // Watchhouse Interior: Harbor Manifest Counter, Customs Iron Strongbox & Warm Lantern Core
  g.box(38, DECK_Y + 1, 134, 61, DECK_Y + 14, 142, oakBeam);
  g.box(37, DECK_Y + 15, 133, 62, DECK_Y + 16, 144, oakLight);
  g.box(37, DECK_Y + 1, 122, 50, DECK_Y + 11, 130, ironDark);
  g.box(37, DECK_Y + 6, 120, 50, DECK_Y + 8, 131, bronzeTrim);
  g.box(51, WH_PLATE - 13, 142, 55, WH_PLATE - 9, 146, 0xffc85c, 'emissive_glow');
  g.box(53, WH_PLATE - 8, 144, 53, WH_PLATE - 1, 144, ironDark);

  // 6 Recessed Glazed Watchhouse Windows (+ 4 beacon lantern panes below = 10 `glassPanes`)
  const glassRecords = [];
  addWatchhouseWindow(g, 'front', WH_Z1, 34, DECK_Y + 18, 10, 17, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'rear', WH_Z0, 35, DECK_Y + 18, 10, 17, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'rear', WH_Z0, 58, DECK_Y + 18, 10, 17, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'left', WH_X0, 123, DECK_Y + 18, 10, 17, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'left', WH_X0, 150, DECK_Y + 18, 10, 17, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'right', WH_X1, 122, DECK_Y + 18, 10, 17, oakBeam, capstone, glassRecords);

  // Solid Watertight Slate-Blue Pitched Gable Roof (ridge along Z, y = WH_PLATE..115, zero slits)
  const whMidX = Math.floor((WH_X0 + WH_X1) * 0.5);
  const roofRise = 29;
  for (let dy = 0; dy <= roofRise; dy += 2) {
    const span = Math.max(2, 29 - dy);
    const col = (dy % 6 === 0) ? slateLight : (dy % 4 === 0 ? slateDeep : slateRoof);
    g.box(whMidX - span, WH_PLATE + dy, WH_Z0 - 5, whMidX + span, WH_PLATE + dy + 2, WH_Z1 + 5, col);
    // Carved timber bargeboards on north and south gables
    g.box(whMidX - span, WH_PLATE + dy, WH_Z0 - 5, whMidX - span + 2, WH_PLATE + dy + 2, WH_Z0 - 3, oakBeam);
    g.box(whMidX + span - 2, WH_PLATE + dy, WH_Z0 - 5, whMidX + span, WH_PLATE + dy + 2, WH_Z0 - 3, oakBeam);
    g.box(whMidX - span, WH_PLATE + dy, WH_Z1 + 3, whMidX - span + 2, WH_PLATE + dy + 2, WH_Z1 + 5, oakBeam);
    g.box(whMidX + span - 2, WH_PLATE + dy, WH_Z1 + 3, whMidX + span, WH_PLATE + dy + 2, WH_Z1 + 5, oakBeam);
  }
  // Patinated copper ridge cresting
  g.box(whMidX - 2, WH_PLATE + roofRise + 1, WH_Z0 - 6, whMidX + 2, WH_PLATE + roofRise + 2, WH_Z1 + 6, copperRoof);
  g.box(whMidX - 1, WH_PLATE + roofRise + 3, WH_Z0 - 6, whMidX + 1, WH_PLATE + roofRise + 3, WH_Z1 + 6, copperPatina);
  // Corbeled Masonry Stove Chimney with soot-charred crown (top y = 125 -> 7.875m)
  g.box(WH_X0 - 5, 0, 138, WH_X0 + 2, 112, 147, graniteMid);
  g.box(WH_X0 - 5, 113, 138, WH_X0 + 2, 121, 147, graniteSoot);
  g.box(WH_X0 - 6, 122, 136, WH_X0 + 3, 125, 149, capstone);

  // 5. Seaward T-Head Berthing Quay (x = 16..189, z = 22..77, y = 35)
  for (const cx of [29, 64, 102, 141, 176]) {
    g.box(cx - 10, 0, 29, cx + 10, 9, 70, tideMoss);
    g.box(cx - 10, 10, 29, cx + 10, 14, 70, barnacleStone);
    g.box(cx - 10, 15, 29, cx + 10, DECK_Y - 5, 70, graniteDeep);
    for (const dx of [-10, 10]) {
      for (const dz of [29, 70]) {
        addPilingWithBands(g, cx + dx, dz, 0, DECK_Y - 2, tarredOak, ironDark, null);
      }
    }
  }
  for (const qz of [26, 42, 58, 74]) {
    g.box(QUAY_X0, DECK_Y - 5, qz - 2, QUAY_X1, DECK_Y - 2, qz + 2, oakBeam);
  }
  for (let px = QUAY_X0; px <= QUAY_X1; px += 4) {
    const mod4 = Math.floor((px - QUAY_X0) / 4) % 4;
    const col = mod4 === 0 ? oakPlank : mod4 === 1 ? oakLight : mod4 === 2 ? oakSalt : oakDrift;
    g.box(px, DECK_Y - 1, QUAY_Z0, Math.min(QUAY_X1, px + 3), DECK_Y, QUAY_Z1, col);
  }
  // Heavy tarred-oak quay bull-rails
  g.box(QUAY_X0 - 2, DECK_Y - 2, QUAY_Z0 - 2, QUAY_X1 + 2, DECK_Y + 2, QUAY_Z0, tarredOak);
  g.box(QUAY_X0 - 2, DECK_Y - 2, QUAY_Z0, QUAY_X0, DECK_Y + 2, QUAY_Z1, tarredOak);
  g.box(QUAY_X1, DECK_Y - 2, QUAY_Z0, QUAY_X1 + 2, DECK_Y + 2, QUAY_Z1, tarredOak);

  // Iron-hooped seaward fender pilings
  for (const fx of [19, 48, 80, 125, 157, 186]) {
    addPilingWithBands(g, fx, QUAY_Z0 - 3, 0, DECK_Y + 19, tarredOak, rustIron, brassBright);
  }
  for (const fz of [42, 67]) {
    addPilingWithBands(g, QUAY_X0 - 3, fz, 0, DECK_Y + 16, tarredOak, ironDark, ironSteel);
    addPilingWithBands(g, QUAY_X1 + 3, fz, 0, DECK_Y + 16, tarredOak, ironDark, ironSteel);
  }

  // Cast-iron mooring bollards wrapped with hemp hawsers
  for (const [bx, bz] of [[42, 29], [74, 29], [131, 29], [163, 29], [26, 58], [179, 58]]) {
    addMooringBollard(g, bx, DECK_Y + 1, bz, ironDark, ironSteel, hempRope);
  }

  // Cargo crates & coiled hawser reels on quay deck
  addCargoCrate(g, 45, DECK_Y + 1, 54, 14, 13, 14, oakLight, rustIron);
  addCargoCrate(g, 61, DECK_Y + 1, 58, 11, 10, 11, cargoCrimson, bronzeTrim);
  addCargoCrate(g, 48, DECK_Y + 14, 56, 10, 10, 10, oakSalt, ironDark);
  addCargoCrate(g, 134, DECK_Y + 1, 54, 14, 13, 13, oakDrift, rustIron);
  addCargoCrate(g, 150, DECK_Y + 1, 56, 11, 11, 11, cargoNavy, brassBright);
  g.box(118, DECK_Y + 1, 58, 126, DECK_Y + 8, 66, hempRope);
  g.box(120, DECK_Y + 9, 60, 124, DECK_Y + 10, 64, oakBeam);

  // 6. Twin Glazed Harbor Signal-Beacon Masts (NW & NE corners of T-Head, y = 35..121)
  for (const bx of [NW_BEACON_X, NE_BEACON_X]) {
    g.box(bx - 6, DECK_Y + 1, BEACON_Z - 6, bx + 6, DECK_Y + 13, BEACON_Z + 6, graniteMid);
    g.box(bx - 8, DECK_Y + 13, BEACON_Z - 8, bx + 8, DECK_Y + 15, BEACON_Z + 8, capstone);
    g.box(bx - 3, DECK_Y + 16, BEACON_Z - 3, bx + 3, 93, BEACON_Z + 3, oakBeam);
    for (const hy of [61, 74, 86]) {
      g.box(bx - 5, hy, BEACON_Z - 5, bx + 5, hy + 2, BEACON_Z + 5, ironDark);
    }
    g.box(bx - 8, 93, BEACON_Z - 8, bx + 8, 96, BEACON_Z + 8, ironDark);
    g.box(bx - 6, 96, BEACON_Z - 6, bx + 6, 98, BEACON_Z + 6, bronzeTrim);
    for (const dx of [-6, 6]) {
      for (const dz of [-6, 6]) {
        g.box(bx + dx, 98, BEACON_Z + dz, bx + dx + (dx < 0 ? 1 : -1), 112, BEACON_Z + dz + (dz < 0 ? 1 : -1), bronzeTrim);
      }
    }
    g.box(bx - 3, 99, BEACON_Z - 3, bx + 3, 109, BEACON_Z + 3, 0xffc85c, 'emissive_glow');
    glassRecords.push({ axis: 'z', x: bx + 0.5, y: 105.0, z: BEACON_Z + 7.2, w: 0.7, h: 0.8 });
    glassRecords.push({ axis: 'z', x: bx + 0.5, y: 105.0, z: BEACON_Z - 5.6, w: 0.7, h: 0.8 });
    g.box(bx - 8, 112, BEACON_Z - 8, bx + 8, 114, BEACON_Z + 8, copperRoof);
    g.box(bx - 5, 115, BEACON_Z - 5, bx + 5, 117, BEACON_Z + 5, copperPatina);
    g.box(bx - 2, 118, BEACON_Z - 2, bx + 2, 120, BEACON_Z + 2, brassBright);
  }

  // 7. Towering Heavy-Timber Cargo Derrick Crane Pedestal & Winch Frame (Center T-Head, x = 102, z = 50)
  g.box(CRANE_X - 13, DECK_Y + 1, CRANE_Z - 13, CRANE_X + 13, DECK_Y + 10, CRANE_Z + 13, graniteMid);
  g.box(CRANE_X - 11, DECK_Y + 11, CRANE_Z - 11, CRANE_X + 11, DECK_Y + 14, CRANE_Z + 11, ironDark);
  g.box(CRANE_X - 10, DECK_Y + 15, CRANE_Z - 10, CRANE_X + 10, DECK_Y + 17, CRANE_Z + 10, bronzeTrim);
  g.box(CRANE_X - 5, 53, CRANE_Z - 5, CRANE_X + 5, 102, CRANE_Z + 5, tarredOak);
  for (let t = 0; t <= 12; t += 1) {
    const sy = 54 + Math.round((t / 12) * 26);
    const off = Math.max(5, 13 - Math.round((t / 12) * 8));
    g.box(CRANE_X - off, sy, CRANE_Z - 2, CRANE_X - off + 2, sy + 2, CRANE_Z + 2, oakBeam);
    g.box(CRANE_X + off - 2, sy, CRANE_Z - 2, CRANE_X + off, sy + 2, CRANE_Z + 2, oakBeam);
    g.box(CRANE_X - 2, sy, CRANE_Z - off, CRANE_X + 2, sy + 2, CRANE_Z - off + 2, oakBeam);
    g.box(CRANE_X - 2, sy, CRANE_Z + off - 2, CRANE_X + 2, sy + 2, CRANE_Z + off, oakBeam);
  }
  g.box(CRANE_X - 8, 54, CRANE_Z + 8, CRANE_X + 8, 67, CRANE_Z + 14, ironDark);
  g.box(CRANE_X - 6, 58, CRANE_Z + 10, CRANE_X + 6, 64, CRANE_Z + 13, hempRope);
  g.box(CRANE_X - 10, 56, CRANE_Z + 10, CRANE_X - 8, 66, CRANE_Z + 13, bronzeTrim);
  g.box(CRANE_X + 8, 56, CRANE_Z + 10, CRANE_X + 10, 66, CRANE_Z + 13, bronzeTrim);
  g.box(CRANE_X - 6, 99, CRANE_Z - 6, CRANE_X + 6, 102, CRANE_Z + 6, ironSteel);

  // 8. 8 Maritime Sailcloth Awnings & Harbor Signal Pennants (`clothParts`, pin: 'top')
  const clothAnchors = [
    { axis: 'x', x: WH_X1 + 10, y: DECK_Y + 42, z: 131, w: 1.15, h: 1.10, tint: 0xd8cdb4, phase: 0.2 },
    { axis: 'x', x: WH_X1 + 10, y: DECK_Y + 42, z: 157, w: 1.15, h: 1.10, tint: 0x9c3b32, phase: 0.8 },
    { axis: 'z', x: NW_BEACON_X + 8, y: 86, z: BEACON_Z, w: 0.65, h: 1.50, tint: 0x26486e, phase: 1.4 },
    { axis: 'z', x: NE_BEACON_X - 8, y: 86, z: BEACON_Z, w: 0.65, h: 1.50, tint: 0x26486e, phase: 2.0 },
    { axis: 'z', x: MID_X - 29, y: DECK_Y + 54, z: GATE_Z + 6, w: 0.65, h: 1.60, tint: 0x9c3b32, phase: 2.6 },
    { axis: 'z', x: MID_X + 29, y: DECK_Y + 54, z: GATE_Z + 6, w: 0.65, h: 1.60, tint: 0xc49538, phase: 3.2 },
    { axis: 'x', x: QUAY_X0 - 3, y: DECK_Y + 16, z: 42, w: 0.55, h: 1.10, tint: 0xc49538, phase: 1.1 },
    { axis: 'x', x: QUAY_X1 + 3, y: DECK_Y + 16, z: 42, w: 0.55, h: 1.10, tint: 0x9c3b32, phase: 2.4 },
  ];
  g.box(WH_X1, DECK_Y + 42, 120, WH_X1 + 11, DECK_Y + 43, 168, oakBeam);
  g.box(NW_BEACON_X + 3, 86, BEACON_Z - 2, NW_BEACON_X + 14, 88, BEACON_Z + 2, ironDark);
  g.box(NE_BEACON_X - 14, 86, BEACON_Z - 2, NE_BEACON_X - 3, 88, BEACON_Z + 2, ironDark);
  for (const bx of [MID_X - 29, MID_X + 29]) {
    g.box(bx - 5, DECK_Y + 54, GATE_Z + 3, bx + 5, DECK_Y + 56, GATE_Z + 8, bronzeTrim);
  }
  g.box(QUAY_X0 - 5, DECK_Y + 16, 37, QUAY_X0 - 2, DECK_Y + 18, 46, ironDark);
  g.box(QUAY_X1 + 2, DECK_Y + 16, 37, QUAY_X1 + 5, DECK_Y + 18, 46, ironDark);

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
        tint: 0xd9e8f0,
        opacity: 0.44,
      })
    )
  );

  const clothParts = Object.freeze(
    clothAnchors.map((b) =>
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
        amplitude: 0.09,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (2 deepwater harbor berthing pools + 2 crib/seawall sluice pour flows)
  const makePool = (pid, x0, x1, z0, z1) => Object.freeze({
    id: pid,
    outlineXZ: Object.freeze([
      Object.freeze([toX(x0 + 0.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(z1 + 0.5)]),
      Object.freeze([toX(x0 + 0.5), toZ(z1 + 0.5)]),
    ]),
    bottomY: toY(WATER_FLOOR_Y),
    levelY: toY(WATER_LEVEL_Y),
    rimY: toY(WATER_RIM_Y),
    waveM: 0.05,
  });
  

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Slewing Heavy-Timber Triangular-Truss Cargo Derrick Jib Boom (16x45x70)
  const jibGrid = new VoxelCraftGrid(16, 45, 70, { voxelSizeMeters: VS });
  jibGrid.box(5, 0, 42, 10, 13, 48, ironDark);
  jibGrid.box(3, 5, 50, 11, 14, 66, graniteMid);
  jibGrid.box(3, 8, 50, 11, 10, 66, ironSteel);
  for (let t = 0; t <= 20; t += 1) {
    const bz = 42 - t * 2;
    const by = 6 + Math.round((t / 20) * 32);
    jibGrid.box(5, by, bz, 10, by + 3, bz + 2, oakBeam);
    if (t % 4 === 0) {
      jibGrid.box(5, by, bz, 10, by + 3, bz, ironDark);
    }
  }
  jibGrid.box(6, 14, 43, 8, 40, 46, tarredOak);
  jibGrid.box(6, 38, 3, 8, 40, 45, ironSteel);
  jibGrid.box(5, 34, 2, 10, 38, 6, bronzeTrim);
  jibGrid.box(6, 13, 3, 8, 32, 5, hempRope);
  jibGrid.box(5, 6, 2, 10, 11, 6, ironDark);
  jibGrid.box(6, 3, 3, 8, 5, 6, ironSteel);
  const jibPivot = Object.freeze([toX(CRANE_X), toY(102), toZ(CRANE_Z)]);

  // Sub-mesh B: Wind-Reactive Harbor Signal Vane atop NE Beacon Lantern (20x16x6)
  const vaneGrid = new VoxelCraftGrid(20, 16, 6, { voxelSizeMeters: VS });
  vaneGrid.box(8, 0, 2, 10, 14, 3, ironDark);
  vaneGrid.box(0, 10, 2, 18, 11, 3, bronzeTrim);
  vaneGrid.box(0, 8, 2, 5, 13, 3, ironSteel);
  vaneGrid.box(14, 10, 2, 18, 13, 3, bronzeTrim);
  const vanePivot = Object.freeze([toX(NE_BEACON_X), toY(121), toZ(BEACON_Z)]);

  // Sub-mesh C: Operable Iron-and-Oak Jetty Customs Gate Leaf (22x35x3)
  const gateGrid = new VoxelCraftGrid(22, 35, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 34, 2, ironDark);
  gateGrid.box(19, 0, 0, 21, 34, 2, ironDark);
  gateGrid.box(0, 0, 0, 21, 3, 2, oakBeam);
  gateGrid.box(0, 31, 0, 21, 34, 2, oakBeam);
  gateGrid.box(0, 14, 0, 21, 18, 2, bronzeTrim);
  for (const gx of [6, 13]) {
    gateGrid.box(gx, 4, 0, gx + 2, 30, 2, ironSteel);
  }
  const gatePivot = Object.freeze([toX(MID_X - 22), toY(DECK_Y + 1), toZ(GATE_Z + 2)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: jibPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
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

  const jibNode = buildKineticSubNode(DERRICK_NODE, jibGrid, jibPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);
  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    jibNode,
    vaneNode,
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,7.875,14.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.65,"hz":5.8,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
