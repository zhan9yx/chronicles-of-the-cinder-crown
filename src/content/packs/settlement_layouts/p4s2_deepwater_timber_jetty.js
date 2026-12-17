/**
 * @file src/content/packs/settlement_layouts/p4s2_deepwater_timber_jetty.js
 * Phase 4 Wave P4B09 (Seat neon01) Building Asset Upgrade:
 * `c1_settle_landmark_deepwater_timber_jetty` - 深水系缆橡木长栈桥与起重架
 * (Deepwater Oak Mooring Jetty and Cargo Derrick).
 *
 * Maritime Architecture & Upgrades:
 *  - Grounded coastal granite seawall abutment & stepped cobblestone ramp (+Z entry),
 *    extending north (-Z) across a deepwater harbor basin on rock-filled crib caissons
 *    and tarred-oak X-braced pilings (`12.8m x 10.6m x 15.6m`, VS = 0.1m, front +Z).
 *  - Twin deepwater harbor berthing basins flanking the timber trestle paired with
 *    strict v2 `waterLayout` (2 deepwater pools + 2 seawall/crib sluice `pour` flows,
 *    zero static water voxels).
 *  - Passable Dockmaster Watchhouse & Cargo Tally Shed on the west jetty flank with
 *    solid watertight slate-blue gable roof, masonry stove chimney, 6 recessed glazed
 *    watchhouse windows + 4 beacon lantern panes (`glassPanes = 10`), warm interior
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

const VS = 0.1; // 0.10m per voxel
const W = 128;
const H = 120;
const D = 156;

const MID_X = 64;
const DECK_Y = 22;     // Main timber jetty deck top (2.2m above harbor bed y=0)

// Landward granite seawall abutment (+Z front)
const SHORE_Z0 = 114;
const SHORE_Z1 = 148;
const GATE_Z = 128;

// Central timber causeway trestle
const CAUSEWAY_X0 = 48;
const CAUSEWAY_X1 = 80;

// Dockmaster Watchhouse & Cargo Tally Shed (West flank pier)
const WH_X0 = 18;
const WH_X1 = 48;
const WH_Z0 = 72;
const WH_Z1 = 108;
const WH_PLATE = 54;   // Eaves at 5.4m (3.1m clear interior headroom)

// Seaward T-head berthing quay (-Z north)
const QUAY_X0 = 10;
const QUAY_X1 = 118;
const QUAY_Z0 = 14;
const QUAY_Z1 = 48;

// Twin deepwater harbor berthing pools (v2 waterLayout, zero static water voxels)
const WPOOL_X0 = 12;
const WPOOL_X1 = 46;
const WPOOL_Z0 = 50;
const WPOOL_Z1 = 70;
const EPOOL_X0 = 82;
const EPOOL_X1 = 116;
const EPOOL_Z0 = 50;
const EPOOL_Z1 = 112;
const WATER_FLOOR_Y = 2;
const WATER_LEVEL_Y = 14;
const WATER_RIM_Y = DECK_Y;

// Crane turntable & twin beacon mast coordinates
const CRANE_X = 64;
const CRANE_Z = 31;
const NW_BEACON_X = 18;
const NE_BEACON_X = 110;
const BEACON_Z = 22;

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
    const z0 = wallCoord - 2;
    const z1 = wallCoord + 2;
    g.box(uStart - 1, yStart - 1, z0, uStart + widthU, yStart + heightY, z1, frameCol);
    g.clearBox(uStart, yStart, z0 - 1, uStart + widthU - 1, yStart + heightY - 1, z1 + 1);
    g.box(uStart - 2, yStart - 2, z0 - 1, uStart + widthU + 1, yStart - 1, z1 + 1, trimCol);
    g.box(uStart - 2, yStart + heightY, z0 - 1, uStart + widthU + 1, yStart + heightY + 1, z1 + 1, trimCol);
    const xm = Math.floor(uMid);
    g.box(xm, yStart, wallCoord, xm, yStart + heightY - 1, wallCoord, frameCol);
    glassRecords.push({ axis: 'z', x: uMid, y: yMid, z: wallCoord + 0.5, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  } else {
    const x0 = wallCoord - 2;
    const x1 = wallCoord + 2;
    g.box(x0, yStart - 1, uStart - 1, x1, yStart + heightY, uStart + widthU, frameCol);
    g.clearBox(x0 - 1, yStart, uStart, x1 + 1, yStart + heightY - 1, uStart + widthU - 1);
    g.box(x0 - 1, yStart - 2, uStart - 2, x1 + 1, yStart - 1, uStart + widthU + 1, trimCol);
    g.box(x0 - 1, yStart + heightY, uStart - 2, x1 + 1, yStart + heightY + 1, uStart + widthU + 1, trimCol);
    const zm = Math.floor(uMid);
    g.box(wallCoord, yStart, zm, wallCoord, yStart + heightY - 1, zm, frameCol);
    glassRecords.push({ axis: 'x', x: wallCoord + 0.5, y: yMid, z: uMid, w: +(widthU * VS).toFixed(3), h: +(heightY * VS).toFixed(3) });
  }
}

function addPilingWithBands(g, cx, cz, yBot, yTop, oakCol, ironCol, capCol) {
  g.box(cx - 2, yBot, cz - 2, cx + 2, yTop, cz + 2, oakCol);
  for (const by of [yBot + 5, yBot + 14, yTop - 3]) {
    if (by >= yBot && by <= yTop) {
      g.box(cx - 2, by, cz - 2, cx + 2, by + 1, cz + 2, ironCol);
    }
  }
  if (capCol) {
    g.box(cx - 2, yTop, cz - 2, cx + 2, yTop + 1, cz + 2, capCol);
  }
}

function addMooringBollard(g, cx, yBase, cz, ironDark, ironSteel, ropeCol) {
  g.box(cx - 2, yBase, cz - 2, cx + 2, yBase + 1, cz + 2, ironDark);
  g.box(cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 6, cz + 1, ironDark);
  g.box(cx - 2, yBase + 7, cz - 2, cx + 2, yBase + 8, cz + 2, ironSteel);
  g.box(cx - 2, yBase + 3, cz - 2, cx + 2, yBase + 4, cz + 2, ropeCol);
}

function addCargoCrate(g, x0, y0, z0, w, h, d, woodCol, bandCol) {
  g.box(x0, y0, z0, x0 + w - 1, y0 + h - 1, z0 + d - 1, woodCol);
  g.box(x0, y0, z0, x0 + w - 1, y0, z0 + d - 1, bandCol);
  g.box(x0, y0 + h - 1, z0, x0 + w - 1, y0 + h - 1, z0 + d - 1, bandCol);
  g.box(x0, y0, z0, x0, y0 + h - 1, z0, bandCol);
  g.box(x0 + w - 1, y0, z0 + d - 1, x0 + w - 1, y0 + h - 1, z0 + d - 1, bandCol);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // VoxelV3SurfaceCraft procedural material palette (17 distinct surfaces)
  const graniteDeep = paint('ashlar', 0x41494f);
  const graniteMid = paint('ashlar', 0x586268);
  const graniteLight = paint('ashlar', 0x78838a);
  const capstone = paint('ashlar', 0xb8b3a6);
  const tideMoss = paint('plaster', 0x375947);
  const tarredOak = paint('timber', 0x2e221a);
  const oakBeam = paint('timber', 0x4a3525);
  const oakPlank = paint('timber', 0x6d5038);
  const oakLight = paint('timber', 0x8b6a4c);
  const plasterWarm = paint('plaster', 0xd5cec0);
  const slateRoof = paint('tile', 0x324654);
  const slateLight = paint('tile', 0x476173);
  const ironDark = paint('metal', 0x252a32);
  const ironSteel = paint('metal', 0x596473);
  const bronzeTrim = paint('metal', 0xa6823c);
  const copperRoof = paint('tile', 0x3c7669);
  const hempRope = paint('thatch', 0xb69564);

  // 1. Harbor Bed Silt & Stone Perimeter Foundation (y = 0..2) grounded solidly to y=0
  g.box(8, 0, 12, 120, 1, 150, graniteDeep);
  g.box(10, 2, 48, 118, 2, 114, graniteDeep);
  g.clearBox(WPOOL_X0, WATER_FLOOR_Y, WPOOL_Z0, WPOOL_X1, DECK_Y + 4, WPOOL_Z1);
  g.clearBox(EPOOL_X0, WATER_FLOOR_Y, EPOOL_Z0, EPOOL_X1, DECK_Y + 4, EPOOL_Z1);

  // 2. Coastal Granite Seawall Abutment & Stepped Approach Ramp (+Z front, z = 114..154, y = 0..22)
  g.box(8, 0, SHORE_Z0, 120, 6, SHORE_Z1, tideMoss);
  g.box(8, 6, SHORE_Z0, 120, 19, SHORE_Z1, graniteMid);
  g.box(8, 20, SHORE_Z0, 120, DECK_Y, SHORE_Z1, graniteLight);
  for (let x = 10; x <= 116; x += 8) {
    g.box(x, 8, SHORE_Z0 - 1, x + 5, 18, SHORE_Z0, graniteLight);
    g.box(x, 21, SHORE_Z0 - 1, x + 6, DECK_Y, SHORE_Z0 + 1, capstone);
  }
  // Stepped cobblestone landward ramp at +Z entrance (z = 144..154, strictly < D=156)
  for (let step = 0; step < 5; step += 1) {
    const sy = DECK_Y - step * 2;
    const sz0 = SHORE_Z1 - 4 + step * 2;
    g.box(MID_X - 18, 0, sz0, MID_X + 18, sy, sz0 + 2, step % 2 === 0 ? graniteLight : capstone);
  }
  // Low stone seawall parapets flanking the +Z approach
  g.box(10, DECK_Y + 1, SHORE_Z0 + 2, 44, DECK_Y + 8, SHORE_Z0 + 6, graniteMid);
  g.box(9, DECK_Y + 9, SHORE_Z0 + 1, 45, DECK_Y + 10, SHORE_Z0 + 7, capstone);
  g.box(84, DECK_Y + 1, SHORE_Z0 + 2, 118, DECK_Y + 8, SHORE_Z0 + 6, graniteMid);
  g.box(83, DECK_Y + 9, SHORE_Z0 + 1, 119, DECK_Y + 10, SHORE_Z0 + 7, capstone);

  // Bronze Sluice Drainage Spout on East Seawall (West spout mounted on Watchhouse North crib wall below)
  g.box(96, 17, SHORE_Z0 - 3, 102, 20, SHORE_Z0 + 1, bronzeTrim);

  // Landward +Z Customs Entry Archway & Twin Stone Gate Piers (z = GATE_Z = 128)
  const gateFrontStamp = wallFrame(g, 'front', GATE_Z);
  steppedPier(gateFrontStamp, {
    center: MID_X - 18, base: DECK_Y, spring: DECK_Y + 26, half: 3,
    stone: graniteMid, trim: capstone,
  });
  steppedPier(gateFrontStamp, {
    center: MID_X + 18, base: DECK_Y, spring: DECK_Y + 26, half: 3,
    stone: graniteMid, trim: capstone,
  });
  archRing(gateFrontStamp, {
    center: MID_X, spring: DECK_Y + 24, radius: 16, thickness: 3, depth: 5,
    stone: capstone, joint: graniteDeep, key: bronzeTrim,
  });
  g.box(MID_X - 20, DECK_Y + 38, GATE_Z - 3, MID_X + 20, DECK_Y + 44, GATE_Z + 3, oakBeam);
  g.box(MID_X - 22, DECK_Y + 44, GATE_Z - 4, MID_X + 22, DECK_Y + 46, GATE_Z + 4, slateRoof);
  g.box(MID_X - 10, DECK_Y + 40, GATE_Z + 3, MID_X + 10, DECK_Y + 43, GATE_Z + 4, bronzeTrim);
  // Twin warm glowing customs gate lanterns (`emissive_glow` 3x3x3)
  for (const lx of [MID_X - 18, MID_X + 18]) {
    g.box(lx - 2, DECK_Y + 16, GATE_Z + 3, lx + 2, DECK_Y + 17, GATE_Z + 6, ironDark);
    g.box(lx - 1, DECK_Y + 18, GATE_Z + 4, lx + 1, DECK_Y + 20, GATE_Z + 6, 0xffc85c, 'emissive_glow');
    g.box(lx - 2, DECK_Y + 21, GATE_Z + 3, lx + 2, DECK_Y + 22, GATE_Z + 7, bronzeTrim);
  }

  // 3. Timber Trestle Causeway (x = 48..80, z = 48..114) & Tarred-Oak Pilings + X-Bracing
  for (let bz = 54; bz <= 108; bz += 14) {
    for (const bx of [50, 64, 78]) {
      addPilingWithBands(g, bx, bz, 0, DECK_Y - 2, tarredOak, ironDark, null);
    }
    g.box(CAUSEWAY_X0 - 1, DECK_Y - 4, bz - 2, CAUSEWAY_X1 + 1, DECK_Y - 2, bz + 2, oakBeam);
    for (let t = 0; t <= 12; t += 1) {
      const yDiag = 4 + Math.round((t / 12) * 14);
      const xL = 51 + Math.round((t / 12) * 12);
      const xR = 77 - Math.round((t / 12) * 12);
      g.box(xL, yDiag, bz - 1, xL + 1, yDiag + 1, bz + 1, oakBeam);
      g.box(xR, yDiag, bz - 1, xR + 1, yDiag + 1, bz + 1, oakBeam);
    }
  }
  for (const sx of [50, 57, 64, 71, 78]) {
    g.box(sx - 1, DECK_Y - 3, QUAY_Z0 + 2, sx + 1, DECK_Y - 1, SHORE_Z0, oakBeam);
  }
  for (let pz = QUAY_Z1; pz <= SHORE_Z0; pz += 2) {
    const col = (pz % 4 === 0) ? oakPlank : oakLight;
    g.box(CAUSEWAY_X0, DECK_Y, pz, CAUSEWAY_X1, DECK_Y, pz + 1, col);
  }
  g.box(CAUSEWAY_X1 - 1, DECK_Y + 1, QUAY_Z1, CAUSEWAY_X1 + 1, DECK_Y + 2, SHORE_Z0, tarredOak);
  g.box(CAUSEWAY_X0 - 1, DECK_Y + 1, QUAY_Z1, CAUSEWAY_X0 + 1, DECK_Y + 2, WH_Z0, tarredOak);
  for (let pz = 52; pz <= 108; pz += 10) {
    g.box(CAUSEWAY_X1 - 1, DECK_Y + 1, pz - 1, CAUSEWAY_X1 + 1, DECK_Y + 10, pz + 1, oakBeam);
    g.box(CAUSEWAY_X1 - 1, DECK_Y + 10, pz - 1, CAUSEWAY_X1 + 1, DECK_Y + 11, pz + 1, ironSteel);
  }
  g.box(CAUSEWAY_X1, DECK_Y + 8, QUAY_Z1, CAUSEWAY_X1, DECK_Y + 9, SHORE_Z0, hempRope);

  // 4. Dockmaster Watchhouse & Cargo Tally Shed (West Flank Pier, x = 18..48, z = 72..108)
  g.box(WH_X0 - 2, 0, WH_Z0 - 2, WH_X1 + 1, 6, WH_Z1 + 2, tideMoss);
  g.box(WH_X0 - 2, 6, WH_Z0 - 2, WH_X1 + 1, DECK_Y - 2, WH_Z1 + 2, graniteDeep);
  g.box(WH_X0 - 2, DECK_Y - 1, WH_Z0 - 2, WH_X1 + 1, DECK_Y, WH_Z1 + 2, oakPlank);
  // West Crib Bronze Drainage Spout discharging cleanly north into `west_berthing_basin`
  g.box(26, 17, WH_Z0 - 4, 32, 20, WH_Z0, bronzeTrim);
  for (const px of [WH_X0 - 2, WH_X0 + 14, WH_X1]) {
    for (const pz of [WH_Z0 - 2, WH_Z1 + 2]) {
      addPilingWithBands(g, px, pz, 0, DECK_Y + 1, tarredOak, ironDark, ironSteel);
    }
  }

  g.box(WH_X0, DECK_Y + 1, WH_Z0, WH_X1, DECK_Y + 7, WH_Z1, graniteMid);
  g.box(WH_X0, DECK_Y + 8, WH_Z0, WH_X1, WH_PLATE, WH_Z1, plasterWarm);
  g.clearBox(WH_X0 + 3, DECK_Y + 1, WH_Z0 + 3, WH_X1 - 3, WH_PLATE - 1, WH_Z1 - 3);
  for (const px of [WH_X0, WH_X0 + 15, WH_X1]) {
    g.box(px - 1, DECK_Y + 1, WH_Z0 - 1, px + 1, WH_PLATE, WH_Z0 + 1, oakBeam);
    g.box(px - 1, DECK_Y + 1, WH_Z1 - 1, px + 1, WH_PLATE, WH_Z1 + 1, oakBeam);
  }
  for (const pz of [WH_Z0, WH_Z0 + 18, WH_Z1]) {
    g.box(WH_X0 - 1, DECK_Y + 1, pz - 1, WH_X0 + 1, WH_PLATE, pz + 1, oakBeam);
    g.box(WH_X1 - 1, DECK_Y + 1, pz - 1, WH_X1 + 1, WH_PLATE, pz + 1, oakBeam);
  }
  g.box(WH_X0 - 1, DECK_Y + 20, WH_Z0 - 1, WH_X1 + 1, DECK_Y + 21, WH_Z0 + 1, oakBeam);
  g.box(WH_X0 - 1, DECK_Y + 20, WH_Z1 - 1, WH_X1 + 1, DECK_Y + 21, WH_Z1 + 1, oakBeam);
  g.box(WH_X0 - 1, DECK_Y + 20, WH_Z0 - 1, WH_X0 + 1, DECK_Y + 21, WH_Z1 + 1, oakBeam);
  g.box(WH_X1 - 1, DECK_Y + 20, WH_Z0 - 1, WH_X1 + 1, DECK_Y + 21, WH_Z1 + 1, oakBeam);

  // Passable Watchhouse Doorways (+X jetty-facing tally doorway & +Z seawall doorway)
  g.clearBox(WH_X1 - 4, DECK_Y + 1, 86, WH_X1 + 4, DECK_Y + 24, 98);
  g.box(WH_X1 - 1, DECK_Y + 24, 85, WH_X1 + 1, DECK_Y + 26, 99, oakBeam);
  g.clearBox(30, DECK_Y + 1, WH_Z1 - 4, 40, DECK_Y + 24, WH_Z1 + 4);
  g.box(29, DECK_Y + 24, WH_Z1 - 1, 41, DECK_Y + 26, WH_Z1 + 1, oakBeam);

  // Watchhouse Interior: Harbor Manifest Counter, Customs Iron Strongbox & Warm Lantern Core
  g.box(24, DECK_Y + 1, 84, 38, DECK_Y + 9, 89, oakBeam);
  g.box(23, DECK_Y + 10, 83, 39, DECK_Y + 10, 90, oakLight);
  g.box(23, DECK_Y + 1, 76, 31, DECK_Y + 7, 81, ironDark);
  g.box(23, DECK_Y + 4, 75, 31, DECK_Y + 5, 82, bronzeTrim);
  g.box(32, WH_PLATE - 8, 89, 34, WH_PLATE - 6, 91, 0xffc85c, 'emissive_glow');
  g.box(33, WH_PLATE - 5, 90, 33, WH_PLATE - 1, 90, ironDark);

  // 6 Recessed Glazed Watchhouse Windows (+ 4 beacon lantern panes below = 10 `glassPanes`)
  const glassRecords = [];
  addWatchhouseWindow(g, 'front', WH_Z1, 21, DECK_Y + 11, 6, 11, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'rear', WH_Z0, 22, DECK_Y + 11, 6, 11, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'rear', WH_Z0, 36, DECK_Y + 11, 6, 11, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'left', WH_X0, 77, DECK_Y + 11, 6, 11, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'left', WH_X0, 94, DECK_Y + 11, 6, 11, oakBeam, capstone, glassRecords);
  addWatchhouseWindow(g, 'right', WH_X1, 76, DECK_Y + 11, 6, 11, oakBeam, capstone, glassRecords);

  // Solid Watertight Slate-Blue Pitched Gable Roof (ridge along Z, y = WH_PLATE..72, zero slits)
  const whMidX = Math.floor((WH_X0 + WH_X1) * 0.5);
  const roofRise = 18;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const span = Math.max(1, 18 - dy);
    const col = (dy % 4 === 0) ? slateLight : slateRoof;
    g.box(whMidX - span, WH_PLATE + dy, WH_Z0 - 3, whMidX + span, WH_PLATE + dy + 1, WH_Z1 + 3, col);
    g.box(whMidX - span, WH_PLATE + dy, WH_Z0 - 3, whMidX - span + 1, WH_PLATE + dy + 1, WH_Z0 - 2, oakBeam);
    g.box(whMidX + span - 1, WH_PLATE + dy, WH_Z0 - 3, whMidX + span, WH_PLATE + dy + 1, WH_Z0 - 2, oakBeam);
    g.box(whMidX - span, WH_PLATE + dy, WH_Z1 + 2, whMidX - span + 1, WH_PLATE + dy + 1, WH_Z1 + 3, oakBeam);
    g.box(whMidX + span - 1, WH_PLATE + dy, WH_Z1 + 2, whMidX + span, WH_PLATE + dy + 1, WH_Z1 + 3, oakBeam);
  }
  g.box(whMidX - 1, WH_PLATE + roofRise + 1, WH_Z0 - 4, whMidX + 1, WH_PLATE + roofRise + 2, WH_Z1 + 4, copperRoof);
  g.box(WH_X0 - 3, 0, 86, WH_X0 + 1, 76, 92, graniteMid);
  g.box(WH_X0 - 4, 76, 85, WH_X0 + 2, 78, 93, capstone);

  // 5. Seaward T-Head Berthing Quay (x = 10..118, z = 14..48, y = 22)
  for (const cx of [18, 40, 64, 88, 110]) {
    g.box(cx - 6, 0, 18, cx + 6, 6, 44, tideMoss);
    g.box(cx - 6, 6, 18, cx + 6, DECK_Y - 3, 44, graniteDeep);
    for (const dx of [-6, 6]) {
      for (const dz of [18, 44]) {
        addPilingWithBands(g, cx + dx, dz, 0, DECK_Y - 1, tarredOak, ironDark, null);
      }
    }
  }
  for (const qz of [16, 26, 36, 46]) {
    g.box(QUAY_X0, DECK_Y - 3, qz - 1, QUAY_X1, DECK_Y - 1, qz + 1, oakBeam);
  }
  for (let px = QUAY_X0; px <= QUAY_X1; px += 2) {
    const col = (px % 4 === 0) ? oakPlank : oakLight;
    g.box(px, DECK_Y, QUAY_Z0, px + 1, DECK_Y, QUAY_Z1, col);
  }
  g.box(QUAY_X0 - 1, DECK_Y - 1, QUAY_Z0 - 1, QUAY_X1 + 1, DECK_Y + 1, QUAY_Z0, tarredOak);
  g.box(QUAY_X0 - 1, DECK_Y - 1, QUAY_Z0, QUAY_X0, DECK_Y + 1, QUAY_Z1, tarredOak);
  g.box(QUAY_X1, DECK_Y - 1, QUAY_Z0, QUAY_X1 + 1, DECK_Y + 1, QUAY_Z1, tarredOak);

  for (const fx of [12, 30, 50, 78, 98, 116]) {
    addPilingWithBands(g, fx, QUAY_Z0 - 2, 0, DECK_Y + 12, tarredOak, ironDark, ironSteel);
  }
  for (const fz of [26, 42]) {
    addPilingWithBands(g, QUAY_X0 - 2, fz, 0, DECK_Y + 10, tarredOak, ironDark, ironSteel);
    addPilingWithBands(g, QUAY_X1 + 2, fz, 0, DECK_Y + 10, tarredOak, ironDark, ironSteel);
  }

  for (const [bx, bz] of [[26, 18], [46, 18], [82, 18], [102, 18], [16, 36], [112, 36]]) {
    addMooringBollard(g, bx, DECK_Y + 1, bz, ironDark, ironSteel, hempRope);
  }

  addCargoCrate(g, 28, DECK_Y + 1, 34, 9, 8, 9, oakLight, ironDark);
  addCargoCrate(g, 38, DECK_Y + 1, 36, 7, 6, 7, oakPlank, bronzeTrim);
  addCargoCrate(g, 30, DECK_Y + 9, 35, 6, 6, 6, oakPlank, ironDark);
  addCargoCrate(g, 84, DECK_Y + 1, 34, 9, 8, 8, oakLight, ironDark);
  addCargoCrate(g, 94, DECK_Y + 1, 35, 7, 7, 7, oakPlank, bronzeTrim);
  g.box(74, DECK_Y + 1, 36, 79, DECK_Y + 5, 41, hempRope);
  g.box(75, DECK_Y + 6, 37, 78, DECK_Y + 6, 40, oakBeam);

  // 6. Twin Glazed Harbor Signal-Beacon Masts (NW & NE corners of T-Head, y = 22..76)
  for (const bx of [NW_BEACON_X, NE_BEACON_X]) {
    g.box(bx - 4, DECK_Y + 1, BEACON_Z - 4, bx + 4, DECK_Y + 8, BEACON_Z + 4, graniteMid);
    g.box(bx - 5, DECK_Y + 8, BEACON_Z - 5, bx + 5, DECK_Y + 9, BEACON_Z + 5, capstone);
    g.box(bx - 2, DECK_Y + 10, BEACON_Z - 2, bx + 2, 58, BEACON_Z + 2, oakBeam);
    for (const hy of [38, 46, 54]) {
      g.box(bx - 3, hy, BEACON_Z - 3, bx + 3, hy + 1, BEACON_Z + 3, ironDark);
    }
    g.box(bx - 5, 58, BEACON_Z - 5, bx + 5, 60, BEACON_Z + 5, ironDark);
    g.box(bx - 4, 60, BEACON_Z - 4, bx + 4, 61, BEACON_Z + 4, bronzeTrim);
    for (const dx of [-4, 4]) {
      for (const dz of [-4, 4]) {
        g.box(bx + dx, 61, BEACON_Z + dz, bx + dx, 70, BEACON_Z + dz, bronzeTrim);
      }
    }
    g.box(bx - 2, 62, BEACON_Z - 2, bx + 2, 68, BEACON_Z + 2, 0xffc85c, 'emissive_glow');
    glassRecords.push({ axis: 'z', x: bx + 0.5, y: 65.5, z: BEACON_Z + 4.5, w: 0.7, h: 0.8 });
    glassRecords.push({ axis: 'z', x: bx + 0.5, y: 65.5, z: BEACON_Z - 3.5, w: 0.7, h: 0.8 });
    g.box(bx - 5, 70, BEACON_Z - 5, bx + 5, 71, BEACON_Z + 5, copperRoof);
    g.box(bx - 3, 72, BEACON_Z - 3, bx + 3, 73, BEACON_Z + 3, copperRoof);
    g.box(bx - 1, 74, BEACON_Z - 1, bx + 1, 75, BEACON_Z + 1, bronzeTrim);
  }

  // 7. Towering Heavy-Timber Cargo Derrick Crane Pedestal & Winch Frame (Center T-Head, x = 64, z = 31)
  g.box(CRANE_X - 8, DECK_Y + 1, CRANE_Z - 8, CRANE_X + 8, DECK_Y + 6, CRANE_Z + 8, graniteMid);
  g.box(CRANE_X - 7, DECK_Y + 7, CRANE_Z - 7, CRANE_X + 7, DECK_Y + 9, CRANE_Z + 7, ironDark);
  g.box(CRANE_X - 6, DECK_Y + 10, CRANE_Z - 6, CRANE_X + 6, DECK_Y + 11, CRANE_Z + 6, bronzeTrim);
  g.box(CRANE_X - 3, 33, CRANE_Z - 3, CRANE_X + 3, 64, CRANE_Z + 3, tarredOak);
  for (let t = 0; t <= 16; t += 1) {
    const sy = 34 + t;
    const off = Math.max(3, 8 - Math.round((t / 16) * 5));
    g.box(CRANE_X - off, sy, CRANE_Z - 1, CRANE_X - off + 1, sy + 1, CRANE_Z + 1, oakBeam);
    g.box(CRANE_X + off - 1, sy, CRANE_Z - 1, CRANE_X + off, sy + 1, CRANE_Z + 1, oakBeam);
    g.box(CRANE_X - 1, sy, CRANE_Z - off, CRANE_X + 1, sy + 1, CRANE_Z - off + 1, oakBeam);
    g.box(CRANE_X - 1, sy, CRANE_Z + off - 1, CRANE_X + 1, sy + 1, CRANE_Z + off, oakBeam);
  }
  g.box(CRANE_X - 5, 34, CRANE_Z + 5, CRANE_X + 5, 42, CRANE_Z + 9, ironDark);
  g.box(CRANE_X - 4, 36, CRANE_Z + 6, CRANE_X + 4, 40, CRANE_Z + 8, hempRope);
  g.box(CRANE_X - 6, 35, CRANE_Z + 6, CRANE_X - 5, 41, CRANE_Z + 8, bronzeTrim);
  g.box(CRANE_X + 5, 35, CRANE_Z + 6, CRANE_X + 6, 41, CRANE_Z + 8, bronzeTrim);
  g.box(CRANE_X - 4, 62, CRANE_Z - 4, CRANE_X + 4, 64, CRANE_Z + 4, ironSteel);

  // 8. 8 Maritime Sailcloth Awnings & Harbor Signal Pennants (`clothParts`, pin: 'top')
  const clothAnchors = [
    { axis: 'x', x: WH_X1 + 6, y: DECK_Y + 26, z: 82, w: 1.15, h: 1.10, tint: 0xd8cdb4, phase: 0.2 },
    { axis: 'x', x: WH_X1 + 6, y: DECK_Y + 26, z: 98, w: 1.15, h: 1.10, tint: 0x9c3b32, phase: 0.8 },
    { axis: 'z', x: NW_BEACON_X + 5, y: 54, z: BEACON_Z, w: 0.65, h: 1.50, tint: 0x26486e, phase: 1.4 },
    { axis: 'z', x: NE_BEACON_X - 5, y: 54, z: BEACON_Z, w: 0.65, h: 1.50, tint: 0x26486e, phase: 2.0 },
    { axis: 'z', x: MID_X - 18, y: DECK_Y + 34, z: GATE_Z + 4, w: 0.65, h: 1.60, tint: 0x9c3b32, phase: 2.6 },
    { axis: 'z', x: MID_X + 18, y: DECK_Y + 34, z: GATE_Z + 4, w: 0.65, h: 1.60, tint: 0xc49538, phase: 3.2 },
    { axis: 'x', x: QUAY_X0 - 2, y: DECK_Y + 10, z: 26, w: 0.55, h: 1.10, tint: 0xc49538, phase: 1.1 },
    { axis: 'x', x: QUAY_X1 + 2, y: DECK_Y + 10, z: 26, w: 0.55, h: 1.10, tint: 0x9c3b32, phase: 2.4 },
  ];
  g.box(WH_X1, DECK_Y + 26, 75, WH_X1 + 7, DECK_Y + 27, 105, oakBeam);
  g.box(NW_BEACON_X + 2, 54, BEACON_Z - 1, NW_BEACON_X + 9, 55, BEACON_Z + 1, ironDark);
  g.box(NE_BEACON_X - 9, 54, BEACON_Z - 1, NE_BEACON_X - 2, 55, BEACON_Z + 1, ironDark);
  for (const bx of [MID_X - 18, MID_X + 18]) {
    g.box(bx - 3, DECK_Y + 34, GATE_Z + 2, bx + 3, DECK_Y + 35, GATE_Z + 5, bronzeTrim);
  }
  g.box(QUAY_X0 - 3, DECK_Y + 10, 23, QUAY_X0 - 1, DECK_Y + 11, 29, ironDark);
  g.box(QUAY_X1 + 1, DECK_Y + 10, 23, QUAY_X1 + 3, DECK_Y + 11, 29, ironDark);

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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      makePool('west_berthing_basin', WPOOL_X0, WPOOL_X1, WPOOL_Z0, WPOOL_Z1),
      makePool('east_berthing_basin', EPOOL_X0, EPOOL_X1, EPOOL_Z0, EPOOL_Z1),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'west_crib_sluice_pour',
        kind: 'pour',
        source: Object.freeze([toX(29), toY(18), toZ(WH_Z0 - 3)]),
        receiver: 'west_berthing_basin',
        landingXZ: Object.freeze([toX(29), toZ(WPOOL_Z1 - 3)]),
        widthM: 0.24,
      }),
      Object.freeze({
        id: 'east_seawall_sluice_pour',
        kind: 'pour',
        source: Object.freeze([toX(99), toY(18), toZ(SHORE_Z0 - 2)]),
        receiver: 'east_berthing_basin',
        landingXZ: Object.freeze([toX(99), toZ(EPOOL_Z1 - 3)]),
        widthM: 0.24,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Slewing Heavy-Timber Triangular-Truss Cargo Derrick Jib Boom (10x28x44)
  const jibGrid = new VoxelCraftGrid(10, 28, 44, { voxelSizeMeters: VS });
  jibGrid.box(3, 0, 26, 6, 8, 30, ironDark);
  jibGrid.box(2, 3, 31, 7, 9, 41, graniteMid);
  jibGrid.box(2, 5, 31, 7, 6, 41, ironSteel);
  for (let t = 0; t <= 26; t += 1) {
    const bz = 26 - t;
    const by = 4 + Math.round((t / 26) * 20);
    jibGrid.box(3, by, bz, 6, by + 2, bz + 1, oakBeam);
    if (t % 5 === 0) {
      jibGrid.box(3, by, bz, 6, by + 2, bz, ironDark);
    }
  }
  jibGrid.box(4, 9, 27, 5, 25, 29, tarredOak);
  jibGrid.box(4, 24, 2, 5, 25, 28, ironSteel);
  jibGrid.box(3, 21, 1, 6, 24, 4, bronzeTrim);
  jibGrid.box(4, 8, 2, 5, 20, 3, hempRope);
  jibGrid.box(3, 4, 1, 6, 7, 4, ironDark);
  jibGrid.box(4, 2, 2, 5, 3, 4, ironSteel);
  const jibPivot = Object.freeze([toX(CRANE_X), toY(64), toZ(CRANE_Z)]);

  // Sub-mesh B: Wind-Reactive Harbor Signal Vane atop NE Beacon Lantern (12x10x4)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, ironDark);
  vaneGrid.box(0, 6, 1, 11, 7, 2, bronzeTrim);
  vaneGrid.box(0, 5, 1, 3, 8, 2, ironSteel);
  vaneGrid.box(9, 6, 1, 11, 8, 2, bronzeTrim);
  const vanePivot = Object.freeze([toX(NE_BEACON_X), toY(76), toZ(BEACON_Z)]);

  // Sub-mesh C: Operable Iron-and-Oak Jetty Customs Gate Leaf (14x22x2)
  const gateGrid = new VoxelCraftGrid(14, 22, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 21, 1, ironDark);
  gateGrid.box(12, 0, 0, 13, 21, 1, ironDark);
  gateGrid.box(0, 0, 0, 13, 2, 1, oakBeam);
  gateGrid.box(0, 19, 0, 13, 21, 1, oakBeam);
  gateGrid.box(0, 9, 0, 13, 11, 1, bronzeTrim);
  for (const gx of [4, 8]) {
    gateGrid.box(gx, 3, 0, gx + 1, 18, 1, ironSteel);
  }
  const gatePivot = Object.freeze([toX(MID_X - 14), toY(DECK_Y + 1), toZ(GATE_Z + 1)]);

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
    waterLayout,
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
