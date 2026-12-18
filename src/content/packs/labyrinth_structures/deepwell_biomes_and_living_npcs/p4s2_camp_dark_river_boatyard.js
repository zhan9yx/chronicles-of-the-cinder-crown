/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_dark_river_boatyard.js
 * Phase 4 S2 Mastercraft upgrade module (Unified Variant B VS = 0.0625m) for
 * `pack_c7_deepwell_biomes_and_living_npcs`: `c7_dw_camp_dark_river_boatyard` (暗河修船坞).
 *
 * Deepwell subterranean river boatyard and safe-camp architecture:
 * - Solid grounded slate-ashlar river quay from y = 0 (`groundOffsetY = 0`) split into a west
 *   covered wet-slip boat launch bay and an east walkable boatwright workshop facing +Z.
 * - Dry-carved mooring slipway canal (`west_boatyard_slipway_basin`) and forecourt oakum-soaking
 *   stone trough (`east_oakum_soaking_basin`) driven by strict v2 `waterLayout` (2 pools + 2 pour
 *   flows, zero static water voxels).
 * - Wide stepped-arch boat gate (`archRing` via `wallFrame`) and 6.25cm `steppedPier` facade
 *   buttresses, front pier rune navigation beacon pillar, fog-dispelling bronze braziers, and
 *   physically anchored navigation lanterns.
 * - Walkable east boatwright workshop with pitch-caulking charcoal hearth and iron flue, oak
 *   keel-planing workbench with Luping's repair journal, tung-oil casks, hemp oakum bundles, and
 *   spare oar racks.
 * - Stepped dark-shingle gable roof with overhanging slipway hoist gantry, 6 real glass windows
 *   (`glassPanes`), 4 maritime guild banners and weather-cloths (`clothParts`), and 3 pivot-centered
 *   kinetic sub-meshes (`localMinY === 0`, zero double-offset).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_dark_river_boatyard';

const VS = 0.0625; // 16 voxels/m (Unified Variant B)
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 184; // 11.50m
const H = 126; // 7.875m
const D = 164; // 10.25m

const CX = sc(72); // 92
const CZ = sc(64); // 82
const FLOOR_Y = sc(12); // 15
const PLATE_Y = sc(52); // 67

const SKIFF_NODE = 'boatyard_moored_river_skiff';
const WINCH_NODE = 'boatyard_hoist_winch_arm';
const VANE_NODE = 'boatyard_river_fog_vane';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: sc(14), // 18
  b: sc(130), // 166
  c: sc(16), // 20
  d: sc(104), // 133
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'boatyard_wright_workshop',
      name: '暗河修船匠营房与修补工坊',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: sc(71), x1: sc(126), y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: sc(20), z1: sc(100) }),
      walkable: true,
    }),
    Object.freeze({
      id: 'boatyard_wet_slip_hall',
      name: '暗河石拱泊船滑道舱',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: sc(18), x1: sc(68), y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: sc(20), z1: sc(100) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_workshop_quay_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(82), x1: sc(106), y0: 0, y1: FLOOR_Y, z0: sc(104), z1: sc(116) }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_boatyard_workshop_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(sc(18) * VS),
      clearHeightMeters: r3(sc(27) * VS),
      boundsVoxels: Object.freeze({ x0: sc(85), x1: sc(102), y0: FLOOR_Y + 1, y1: sc(40), z0: sc(100), z1: sc(106) }),
    }),
    Object.freeze({
      id: 'south_slipway_boat_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(sc(36) * VS),
      clearHeightMeters: r3(sc(34) * VS),
      boundsVoxels: Object.freeze({ x0: sc(24), x1: sc(59), y0: sc(6), y1: sc(40), z0: sc(100), z1: sc(106) }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_boatyard_slipway_basin',
      kind: 'boatyard_mooring_slipway',
      bedYMeters: r4(sc(4) * VS),
      rimYMeters: r4(FLOOR_Y * VS),
      surfaceYMeters: r4(10.2 * S * VS),
      boundsVoxels: Object.freeze({ x0: sc(24), y0: sc(4), z0: sc(22), x1: sc(59), y1: FLOOR_Y, z1: sc(120) }),
    }),
    Object.freeze({
      id: 'east_oakum_soaking_basin',
      kind: 'oakum_soaking_trough',
      bedYMeters: r4(sc(13) * VS),
      rimYMeters: r4(sc(18) * VS),
      surfaceYMeters: r4(16.8 * S * VS),
      boundsVoxels: Object.freeze({ x0: sc(109), y0: sc(13), z0: sc(109), x1: sc(122), y1: sc(18), z1: sc(117) }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hoist_winch_control',
    role: 'control',
    label: '摇动滑道起吊绞盘臂',
    approachLocal: Object.freeze({ position: staticPos(sc(65), FLOOR_Y, sc(108)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(42), sc(50), sc(110)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(114)) }),
  }),
  Object.freeze({
    id: 'sock_moored_skiff_boarding',
    role: 'control',
    label: '检视泊岸铁头平底木舟',
    approachLocal: Object.freeze({ position: staticPos(sc(64), FLOOR_Y, sc(78)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y, sc(78)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(82)) }),
  }),
  Object.freeze({
    id: 'sock_tung_oil_oakum_rack',
    role: 'storage',
    label: '取用桐油麻丝与备用船桨',
    approachLocal: Object.freeze({ position: staticPos(sc(108), FLOOR_Y, sc(72)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(118), FLOOR_Y + sc(8), sc(72)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(102), FLOOR_Y, sc(72)) }),
  }),
  Object.freeze({
    id: 'sock_boatwright_journal',
    role: 'text',
    label: '翻阅老船匠鲁平的暗河船工修补录',
    approachLocal: Object.freeze({ position: staticPos(sc(102), FLOOR_Y, sc(48)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(104), FLOOR_Y + sc(9), sc(36)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(98), FLOOR_Y, sc(54)) }),
  }),
  Object.freeze({
    id: 'sock_slipway_water_gate',
    role: 'water',
    label: '查看暗河泊船滑道水位与注水闸口',
    approachLocal: Object.freeze({ position: staticPos(sc(65), FLOOR_Y, sc(34)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y, sc(26)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(68), FLOOR_Y, sc(40)) }),
  }),
  Object.freeze({
    id: 'sock_fog_brazier_beacon',
    role: 'light',
    label: '拨旺防雾炭火盆与航标提灯',
    approachLocal: Object.freeze({ position: staticPos(sc(82), FLOOR_Y, sc(42)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(82), FLOOR_Y + sc(8), sc(30)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(86), FLOOR_Y, sc(48)) }),
  }),
  Object.freeze({
    id: 'sock_rune_beacon_clue',
    role: 'clue',
    label: '辨识码头符文航标柱暗礁刻度',
    approachLocal: Object.freeze({ position: staticPos(sc(26), FLOOR_Y, sc(118)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(18), sc(28), sc(116)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(30), FLOOR_Y, sc(122)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_dark_river_boatyards',
  variantId: 'p4s2_camp_dark_river_boatyard',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SKIFF_NODE,
    node: SKIFF_NODE,
    label: '暗河泊岸平底木舟',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.055,
    speed: 1.05,
    phase: 0.0,
    pivot: staticVec3(sc(42), sc(10), sc(78)),
  }),
  Object.freeze({
    id: WINCH_NODE,
    node: WINCH_NODE,
    label: '船坞起吊绞盘臂',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.08,
    speed: 0.85,
    phase: 1.1,
    pivot: staticVec3(sc(42), sc(54), sc(110)),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '船坞屋脊暗河风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.35,
    speed: 1.2,
    phase: 0.6,
    pivot: staticVec3(CX, sc(85), sc(60)),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_hoist_winch_control',
      kind: 'control',
      socket: 'sock_hoist_winch_control',
      node: WINCH_NODE,
      at: staticVec3(sc(42), sc(54), sc(110)),
    }),
    Object.freeze({
      id: 'port_moored_skiff_control',
      kind: 'control',
      socket: 'sock_moored_skiff_boarding',
      node: SKIFF_NODE,
      at: staticVec3(sc(42), FLOOR_Y, sc(78)),
    }),
    Object.freeze({
      id: 'port_tung_oil_oakum_storage',
      kind: 'storage',
      socket: 'sock_tung_oil_oakum_rack',
      slots: 18,
      accepts: Object.freeze(['tung_oil', 'hemp_oakum', 'spare_oar', 'iron_sheathing']),
      at: staticVec3(sc(118), FLOOR_Y + sc(8), sc(72)),
    }),
    Object.freeze({
      id: 'port_boatwright_journal_text',
      kind: 'text',
      socket: 'sock_boatwright_journal',
      at: staticVec3(sc(104), FLOOR_Y + sc(9), sc(36)),
    }),
    Object.freeze({
      id: 'port_slipway_water',
      kind: 'water',
      socket: 'sock_slipway_water_gate',
      at: staticVec3(sc(42), FLOOR_Y, sc(26)),
    }),
    Object.freeze({
      id: 'port_fog_brazier_light',
      kind: 'light',
      socket: 'sock_fog_brazier_beacon',
      at: staticVec3(sc(82), FLOOR_Y + sc(8), sc(30)),
    }),
    Object.freeze({
      id: 'port_rune_beacon_clue',
      kind: 'clue',
      socket: 'sock_rune_beacon_clue',
      at: staticVec3(sc(18), sc(28), sc(116)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '暗河修船坞',
  nameEn: 'Subterranean River Boatwright Camp',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'deepwell_dark_river_boatyards',
  variantId: 'p4s2_camp_dark_river_boatyard',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(sc(36) * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.76,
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_boatyard_slipway_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 13971,
    spillRimY: 0.95,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_boatyard_slipway_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.4406,
          y: 0.95,
          z: 0.3719,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.1475,
      }),
      Object.freeze({
        id: "west_boatyard_slipway_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.4406,
          y: 1.1,
          z: -3.4438,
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
    id: "east_oakum_soaking_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 284,
    spillRimY: 1.45,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_oakum_soaking_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.4657,
          y: 1.45,
          z: 3.7469,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2725,
      }),
      Object.freeze({
        id: "east_oakum_soaking_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.4657,
          y: 1.6,
          z: 3.5563,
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
    id: "west_boatyard_slipway_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.4406,
      y: 1.2,
      z: 0.3719,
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // VoxelV3SurfaceCraft procedural Greyharbor subterranean boatyard palette
  const C_QUAY_DARK = paint('ashlar', 0x2e3b40);
  const C_QUAY_MID = paint('ashlar', 0x4a585e);
  const C_QUAY_WARM = paint('ashlar', 0x5c6a70);
  const C_QUAY_LIGHT = paint('ashlar', 0x6b7a80);
  const C_CALCITE_TRIM = paint('ashlar', 0xa2b2b5);
  const C_DAMP_MOSS = paint('plaster', 0x3f5e52);
  const C_OAK_DARK = paint('timber', 0x422d1d);
  const C_OAK_MID = paint('timber', 0x66472e);
  const C_OAK_WARM = paint('timber', 0x8c6542);
  const C_KEEL_PINE = paint('timber', 0xb08a58);
  const C_SHINGLE_DARK = paint('tile', 0x2d353b);
  const C_SHINGLE_MID = paint('tile', 0x455259);
  const C_SHINGLE_MOSS = paint('tile', 0x384d49);
  const C_IRON = paint('metal', 0x292f36);
  const C_BRONZE = paint('metal', 0xb88c42);
  const C_BRONZE_DARK = paint('metal', 0x82622c);
  const C_TAR_PITCH = paint('plaster', 0x262424);
  const C_OAKUM_HEMP = paint('silk', 0xc2b28a);
  const C_GUILD_TEAL = paint('silk', 0x2c6e73);

  const A = facadePlan.a; // 18
  const B = facadePlan.b; // 166
  const C = facadePlan.c; // 20
  const DW = facadePlan.d; // 133

  // 1. Solid Grounded Slate-Ashlar River Quay Foundation (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(13, 0, 15, 172, 4, 156, C_QUAY_DARK);
  g.box(A - 3, 5, C - 3, B + 3, FLOOR_Y, DW + 20, C_QUAY_MID);
  g.box(A - 3, FLOOR_Y, C - 3, B + 3, FLOOR_Y, DW + 20, C_QUAY_LIGHT);
  // Waterline damp moss bands along outer quay skirts
  for (let z = C; z <= DW + 18; z += 13) {
    g.box(13, 1, z, 15, 5, Math.min(z + 5, DW + 18), C_DAMP_MOSS);
    g.box(170, 1, z, 172, 5, Math.min(z + 5, DW + 18), C_DAMP_MOSS);
  }

  // 2. Dry-Carved West Mooring Slipway Canal (ZERO static water voxels)
  g.clearBox(sc(24), sc(4), sc(22), sc(59), FLOOR_Y + 1, sc(120));
  // Heavy timber rub-rails & iron mooring bollards along slipway quay lips
  g.box(sc(22), FLOOR_Y, sc(22), sc(23), FLOOR_Y + 1, sc(120), C_OAK_DARK);
  g.box(sc(60), FLOOR_Y, sc(22), sc(61), FLOOR_Y + 1, sc(120), C_OAK_DARK);
  for (const bz of [sc(40), sc(70), sc(96), sc(114)]) {
    g.box(sc(62), FLOOR_Y + 1, bz - 1, sc(64), FLOOR_Y + 5, bz + 1, C_IRON);
    g.box(sc(62), FLOOR_Y + 5, bz - 1, sc(64), FLOOR_Y + 6, bz + 1, C_BRONZE);
  }
  // Subterranean river sluice spout at back of slipway
  g.box(sc(38), FLOOR_Y + 1, sc(18), sc(46), sc(22), sc(22), C_QUAY_DARK);
  g.box(sc(40), sc(16), sc(21), sc(44), sc(20), sc(24), C_BRONZE);
  g.clearBox(sc(41), sc(17), sc(22), sc(43), sc(19), sc(24));

  // 3. Forecourt Dry-Carved Oakum-Soaking Stone Trough
  g.box(sc(107), FLOOR_Y, sc(107), sc(124), sc(18), sc(119), C_QUAY_MID);
  g.box(sc(106), sc(17), sc(106), sc(125), sc(18), sc(120), C_CALCITE_TRIM);
  g.clearBox(sc(109), sc(13), sc(109), sc(122), sc(18), sc(117));
  // Roof seepage downspout feeding soaking trough
  g.box(sc(115), sc(22), DW, sc(117), PLATE_Y, DW + 3, C_IRON);
  g.box(sc(115), sc(22), DW + 3, sc(117), sc(24), sc(110), C_BRONZE);

  // 4. Stepped Stone Workshop Approach Stairs
  for (let step = 0; step < 4; step += 1) {
    const syTop = FLOOR_Y - Math.round(step * 3.8);
    const z0 = DW + 3 + step * 4;
    const z1 = z0 + 3;
    g.box(sc(82), 0, z0, sc(106), Math.max(4, syTop), z1, step % 2 === 0 ? C_CALCITE_TRIM : C_QUAY_LIGHT);
  }
  // Workshop timber plank floor
  g.box(sc(71), FLOOR_Y, sc(20), sc(126), FLOOR_Y, sc(100), C_OAK_MID);
  for (let px = sc(72); px <= sc(125); px += 5) {
    g.box(px, FLOOR_Y, sc(20), px, FLOOR_Y, sc(100), C_OAK_DARK);
  }

  // 5. Main Perimeter Walls & Central Pier Arcade (`y = FLOOR_Y..PLATE_Y`)
  const wallT = 6;
  g.box(A, FLOOR_Y, C, A + wallT, PLATE_Y, DW, C_QUAY_MID);
  g.box(B - wallT, FLOOR_Y, C, B, PLATE_Y, DW, C_QUAY_MID);
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + wallT, C_QUAY_MID);
  g.box(A, FLOOR_Y, DW - wallT, B, PLATE_Y, DW, C_QUAY_MID);

  // Lower stone dado & upper timber wall-plate band
  g.box(A - 1, FLOOR_Y, C - 1, B + 1, FLOOR_Y + 8, C + 1, C_QUAY_DARK);
  g.box(A - 1, FLOOR_Y, DW - 1, B + 1, FLOOR_Y + 8, DW + 1, C_QUAY_DARK);
  g.box(A - 1, FLOOR_Y, C, A + 1, FLOOR_Y + 8, DW, C_QUAY_DARK);
  g.box(B - 1, FLOOR_Y, C, B + 1, FLOOR_Y + 8, DW, C_QUAY_DARK);

  // Interior timber-framed partition colonnade between wet slipway and east workshop
  g.box(sc(67), FLOOR_Y, C + wallT, sc(71), PLATE_Y, DW - wallT, C_OAK_MID);
  g.clearBox(sc(66), FLOOR_Y + 1, sc(34), sc(72), sc(38), sc(54));
  g.clearBox(sc(66), FLOOR_Y + 1, sc(68), sc(72), sc(38), sc(88));
  for (const pz of [sc(28), sc(60), sc(94)]) {
    g.box(sc(66), FLOOR_Y + 1, pz - 3, sc(72), PLATE_Y, pz + 3, C_OAK_DARK);
    g.box(sc(66), sc(36), pz - 4, sc(72), sc(39), pz + 4, C_IRON);
  }

  // ArchitecturalRelief 6.25cm stepped piers on West, East, and Rear facades
  const frontStamp = wallFrame(g, 'front', DW);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const pz of [sc(24), sc(48), sc(72), sc(96)]) {
    steppedPier(leftStamp, { center: pz, base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 3, stone: C_QUAY_WARM, trim: C_CALCITE_TRIM });
    steppedPier(rightStamp, { center: pz, base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 3, stone: C_QUAY_WARM, trim: C_CALCITE_TRIM });
  }
  for (const px of [sc(24), sc(62), sc(76), sc(120)]) {
    steppedPier(rearStamp, { center: px, base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 3, stone: C_QUAY_WARM, trim: C_CALCITE_TRIM });
  }
  steppedPier(frontStamp, { center: sc(74), base: FLOOR_Y + 1, spring: PLATE_Y - 2, half: 3, stone: C_QUAY_WARM, trim: C_CALCITE_TRIM });

  // 6. Front (+Z) Monumental Boat-Gate Arch & East Workshop Door
  const archCx = sc(42); // 54
  const archSpring = sc(30); // 38
  const archR = sc(18); // 23
  g.clearBox(sc(24), sc(5), DW - 9, sc(59), archSpring, DW + 4);
  for (let y = archSpring + 1; y <= archSpring + 21; y += 1) {
    const dy = y - archSpring;
    const hw = Math.round(archR * Math.sqrt(Math.max(0, 1 - (dy / 21) * (dy / 21))));
    if (hw > 0) {
      g.clearBox(archCx - hw, y, DW - 9, archCx + hw - 1, y, DW + 4);
    }
  }
  archRing(frontStamp, {
    center: archCx,
    spring: archSpring,
    radius: archR,
    thickness: 5,
    depth: 6,
    stone: C_CALCITE_TRIM,
    joint: C_QUAY_DARK,
    key: C_BRONZE,
  });

  // East Workshop Doorway + ArchitecturalRelief arch header
  const doorX0 = sc(85);
  const doorX1 = sc(102);
  const doorMid = Math.round((doorX0 + doorX1) * 0.5);
  g.clearBox(doorX0, FLOOR_Y + 1, DW - 9, doorX1, sc(39), DW + 4);
  g.box(doorX0 - 2, FLOOR_Y + 1, DW - 8, doorX0 - 1, sc(41), DW + 2, C_OAK_DARK);
  g.box(doorX1 + 1, FLOOR_Y + 1, DW - 8, doorX1 + 2, sc(41), DW + 2, C_OAK_DARK);
  g.box(doorX0 - 3, sc(40), DW - 8, doorX1 + 3, sc(42), DW + 3, C_OAK_WARM);
  g.box(doorX0 - 1, sc(42), DW + 1, doorX1 + 1, sc(44), DW + 3, C_BRONZE);
  if (!isLod1) {
    archRing(frontStamp, {
      center: doorMid,
      spring: sc(41),
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: C_CALCITE_TRIM,
      joint: C_QUAY_DARK,
      key: C_BRONZE_DARK,
    });
  }

  // 7. 6 Real-Glass Workshop & Quay Windows (`glassPanes`)
  const glassRecords = [];
  // Front workshop window
  g.clearBox(sc(110), sc(23), DW - 8, sc(121), sc(35), DW + 2);
  g.box(sc(109), sc(21), DW - 6, sc(122), sc(22), DW + 2, C_CALCITE_TRIM);
  g.box(sc(109), sc(36), DW - 6, sc(122), sc(37), DW + 2, C_OAK_DARK);
  g.box(sc(115), sc(23), DW - 4, sc(116), sc(35), DW - 3, C_IRON);
  g.box(sc(110), sc(29), DW - 4, sc(121), sc(29), DW - 3, C_IRON);
  glassRecords.push({ id: 'win_front_workshop', axis: 'z', x: sc(116), y: 29.5 * S, z: DW - 3.2, w: 12 * 0.08, h: 13 * 0.08 });

  // East wall twin windows
  for (const [wid, z0, z1] of [['win_east_north', sc(34), sc(46)], ['win_east_south', sc(74), sc(86)]]) {
    g.clearBox(B - 8, sc(23), z0, B + 2, sc(35), z1);
    g.box(B - 6, sc(21), z0 - 2, B + 2, sc(22), z1 + 2, C_CALCITE_TRIM);
    g.box(B - 6, sc(36), z0 - 2, B + 2, sc(37), z1 + 2, C_OAK_DARK);
    g.box(B - 4, sc(23), Math.floor((z0 + z1) / 2), B - 3, sc(35), Math.floor((z0 + z1) / 2), C_IRON);
    g.box(B - 4, sc(29), z0, B - 3, sc(29), z1, C_IRON);
    glassRecords.push({ id: wid, axis: 'x', x: B - 3.2, y: 29.5 * S, z: (z0 + z1 + 1) * 0.5, w: 13 * 0.08, h: 13 * 0.08 });
  }
  // West slipway ventilation window
  g.clearBox(A - 2, sc(28), sc(54), A + 8, sc(38), sc(66));
  g.box(A - 2, sc(26), sc(53), A + 6, sc(27), sc(67), C_CALCITE_TRIM);
  g.box(A - 2, sc(39), sc(53), A + 6, sc(40), sc(67), C_OAK_DARK);
  glassRecords.push({ id: 'win_west_slipway', axis: 'x', x: A + 3.2, y: 33.5 * S, z: 60.5 * S, w: 13 * 0.08, h: 11 * 0.08 });

  // Rear workshop twin windows
  for (const [wid, x0, x1] of [['win_rear_mid', sc(84), sc(96)], ['win_rear_east', sc(108), sc(120)]]) {
    g.clearBox(x0, sc(23), C - 2, x1, sc(35), C + 8);
    g.box(x0 - 2, sc(21), C - 2, x1 + 2, sc(22), C + 6, C_CALCITE_TRIM);
    g.box(x0 - 2, sc(36), C - 2, x1 + 2, sc(37), C + 6, C_OAK_DARK);
    g.box(Math.floor((x0 + x1) / 2), sc(23), C + 3, Math.floor((x0 + x1) / 2), sc(35), C + 4, C_IRON);
    g.box(x0, sc(29), C + 3, x1, sc(29), C + 4, C_IRON);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 29.5 * S, z: C + 3.2, w: 13 * 0.08, h: 13 * 0.08 });
  }

  // 8. Interior Boatwright Furnishings: Pitch Hearth, Keel Workbench, Tung-Oil & Oar Racks
  g.box(sc(75), FLOOR_Y + 1, sc(22), sc(89), FLOOR_Y + sc(11), sc(35), C_QUAY_DARK);
  g.clearBox(sc(78), FLOOR_Y + 4, sc(26), sc(86), FLOOR_Y + sc(9), sc(35));
  g.box(sc(80), FLOOR_Y + 4, sc(27), sc(84), FLOOR_Y + 7, sc(31), 0xe86c2a, 'emissive_glow');
  // Pitch-caulking iron cauldron & stepped flue stack rising through roof
  g.box(sc(79), FLOOR_Y + sc(12), sc(25), sc(85), FLOOR_Y + sc(15), sc(31), C_TAR_PITCH);
  g.box(sc(79), FLOOR_Y + sc(15), sc(24), sc(85), sc(84), sc(30), C_IRON);
  g.box(sc(78), sc(82), sc(23), sc(86), sc(84), sc(31), C_BRONZE);
  g.box(sc(77), sc(84), sc(22), sc(87), sc(85), sc(32), C_BRONZE_DARK);

  // Boatwright Keel-Planing Workbench & Luping's Journal
  g.box(sc(96), FLOOR_Y + 1, sc(28), sc(118), FLOOR_Y + sc(7), sc(40), C_OAK_DARK);
  g.box(sc(95), FLOOR_Y + sc(8), sc(27), sc(119), FLOOR_Y + sc(9), sc(41), C_OAK_WARM);
  g.box(sc(101), FLOOR_Y + sc(10), sc(32), sc(108), FLOOR_Y + sc(10) + 1, sc(38), C_OAKUM_HEMP);
  g.box(sc(112), FLOOR_Y + sc(10), sc(31), sc(116), FLOOR_Y + sc(12), sc(35), C_IRON);

  // Tung-Oil Casks, Hemp Oakum Bundles & Spare Oar Rack
  g.box(sc(116), FLOOR_Y + 1, sc(54), sc(124), FLOOR_Y + sc(22), sc(92), C_OAK_DARK);
  for (let oz = 56; oz <= 84; oz += 9) {
    g.box(sc(113), FLOOR_Y + 1, sc(oz), sc(119), FLOOR_Y + sc(8), sc(oz + 6), C_OAK_WARM);
    g.box(sc(113), FLOOR_Y + 4, sc(oz), sc(119), FLOOR_Y + 5, sc(oz + 6), C_IRON);
    g.box(sc(114), FLOOR_Y + sc(9), sc(oz + 1), sc(118), FLOOR_Y + sc(12), sc(oz + 5), C_OAKUM_HEMP);
  }
  for (let ox = 117; ox <= 123; ox += 2) {
    g.box(sc(ox), FLOOR_Y + 1, sc(56), sc(ox) + 1, FLOOR_Y + sc(26), sc(57), C_KEEL_PINE);
    g.box(sc(ox), FLOOR_Y + sc(24), sc(55), sc(ox) + 1, FLOOR_Y + sc(29), sc(58), C_OAK_WARM);
  }

  // 9. Front Pier Rune Navigation Beacon Pillar & Fog Braziers
  g.box(sc(14), FLOOR_Y, sc(112), sc(22), sc(22), sc(120), C_QUAY_DARK);
  g.box(sc(15), sc(22), sc(113), sc(21), sc(25), sc(119), C_CALCITE_TRIM);
  g.box(sc(16), sc(26), sc(114), sc(20), sc(34), sc(118), C_BRONZE);
  g.clearBox(sc(16), sc(27), sc(115), sc(20), sc(32), sc(117));
  g.clearBox(sc(17), sc(27), sc(114), sc(19), sc(32), sc(118));
  g.box(sc(17), sc(27), sc(115), sc(19), sc(32), sc(117), 0x62f0dc, 'emissive_rune');
  g.box(sc(15), sc(34), sc(113), sc(21), sc(36), sc(119), C_IRON);
  g.box(sc(17), sc(37), sc(115), sc(19), sc(41), sc(117), C_BRONZE);

  // Standing Bronze Fog-Dispelling Braziers
  const fogBraziers = [
    [sc(65), sc(115)],
    [sc(80), sc(108)],
    [sc(107), sc(108)],
  ];
  for (const [bx, bz] of fogBraziers) {
    g.box(bx - 3, FLOOR_Y, bz - 3, bx + 3, FLOOR_Y + 6, bz + 3, C_QUAY_DARK);
    g.box(bx - 3, FLOOR_Y + 7, bz - 3, bx + 3, FLOOR_Y + 10, bz + 3, C_BRONZE);
    g.box(bx - 2, FLOOR_Y + 9, bz - 2, bx + 2, FLOOR_Y + 12, bz + 2, 0xffcc66, 'emissive_glow');
  }

  // 10. Stepped Dark-Shingle Gable Roof (`y = PLATE_Y..108`) + Overhanging Slipway Hoist Gantry
  g.box(A, PLATE_Y, C, B, PLATE_Y + 2, DW, C_OAK_DARK);
  for (let bx = A + 5; bx <= B - 5; bx += 14) {
    g.box(bx, PLATE_Y - 3, C - 5, bx + 2, PLATE_Y + 1, DW + 5, C_OAK_WARM);
  }
  for (let tier = 0; tier < 20; tier += 1) {
    const ry = PLATE_Y + 2 + tier * 2;
    const insetX = Math.min(69, Math.round(tier * 3.55));
    const x0 = A - 5 + insetX;
    const x1 = B + 5 - insetX;
    const z0 = C - 5;
    const z1 = DW + 5;
    if (x0 <= x1) {
      const shPaint = tier % 3 === 0 ? C_SHINGLE_MID : (tier % 3 === 1 ? C_SHINGLE_DARK : C_SHINGLE_MOSS);
      g.box(x0, ry, z0, x1, ry + 1, z1, shPaint);
      if (x0 + 5 <= x1 - 5) {
        g.box(x0 + 4, ry, C, x1 - 4, ry + 1, C + 4, C_OAK_MID);
        g.box(x0 + 4, ry, DW - 4, x1 - 4, ry + 1, DW, C_OAK_MID);
      }
    }
  }
  // Ridge beam & bronze finials (`y = 105..112`, 7.0625m total)
  g.box(CX - 4, 105, C - 6, CX + 4, 108, DW + 6, C_IRON);
  g.box(CX - 2, 108, C - 6, CX + 2, 112, C - 4, C_BRONZE);
  g.box(CX - 2, 108, DW + 4, CX + 2, 112, DW + 6, C_BRONZE);

  // Overhanging timber slipway hoist gantry beam
  g.box(sc(39), PLATE_Y, DW - 5, sc(45), PLATE_Y + 6, DW + 13, C_OAK_DARK);
  g.box(sc(40), PLATE_Y + 6, DW + 3, sc(44), PLATE_Y + 9, DW + 15, C_IRON);
  g.box(sc(39), PLATE_Y - 8, DW, sc(41), PLATE_Y, DW + 6, C_OAK_WARM);
  g.box(sc(43), PLATE_Y - 8, DW, sc(45), PLATE_Y, DW + 6, C_OAK_WARM);

  // Physically anchored hanging navigation lanterns under front & rear eaves
  const eaveLanterns = [
    [sc(22), DW + 4],
    [sc(62), DW + 4],
    [sc(122), DW + 4],
    [sc(42), C - 4],
  ];
  for (const [lx, lz] of eaveLanterns) {
    g.box(lx, sc(44), lz, lx + 1, PLATE_Y + 2, lz + 1, C_IRON);
    g.box(lx - 1, sc(44), lz - 1, lx + 2, sc(45), lz + 2, C_BRONZE);
    g.box(lx, sc(41), lz, lx + 1, sc(43), lz + 1, 0xffd578, 'emissive_glow');
    g.box(lx - 1, sc(40), lz - 1, lx + 2, sc(40) + 1, lz + 2, C_BRONZE);
  }

  // Banner mounting crossbars physically anchored to front & east walls
  for (const bx of [sc(22), sc(62)]) {
    g.box(bx - 4, sc(46), DW, bx + 4, sc(47), DW + 3, C_BRONZE);
  }
  for (const bz of [sc(40), sc(80)]) {
    g.box(B, sc(45), bz - 6, B + 4, sc(46), bz + 6, C_OAK_WARM);
  }

  // Required inspection hook before meshing
  ctx?.inspectGrid?.(g, 'root');

  // Measure actual occupied bounds for exact overlay & kinetic alignment
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 real glass panes (2-tuple positive size)
  const glassPanes = glassRecords.map((rec) => ({
    id: rec.id,
    position: [wx(rec.x), wy(rec.y), wz(rec.z)],
    size: [r3(rec.w), r3(rec.h)],
    rotation: rec.axis === 'x' ? [0, Math.PI * 0.5, 0] : [0, 0, 0],
    tint: 0xffd88c,
    opacity: 0.44,
  }));

  // 4 maritime guild banners & workshop weather-cloths
  const clothParts = [
    {
      id: 'boatyard_pennant_west',
      position: [wx(sc(22)), wy(sc(38)), wz(DW + 2.8)],
      size: [r3(6 * 0.08), r3(16 * 0.08)],
      rotation: [0, 0, 0],
      tint: 0x2c6e73,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.2,
    },
    {
      id: 'boatyard_pennant_mid',
      position: [wx(sc(62)), wy(sc(38)), wz(DW + 2.8)],
      size: [r3(6 * 0.08), r3(16 * 0.08)],
      rotation: [0, 0, 0],
      tint: 0xd49435,
      pin: 'top',
      amplitude: 0.05,
      phase: 1.7,
    },
    {
      id: 'workshop_eave_cloth_north',
      position: [wx(B + 3.6), wy(38.5 * S), wz(sc(40))],
      size: [r3(10 * 0.08), r3(13 * 0.08)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x525d69,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.9,
    },
    {
      id: 'workshop_eave_cloth_south',
      position: [wx(B + 3.6), wy(38.5 * S), wz(sc(80))],
      size: [r3(10 * 0.08), r3(13 * 0.08)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xaba18a,
      pin: 'top',
      amplitude: 0.04,
      phase: 2.3,
    },
  ];

  // Strict v2 waterLayout for dry-carved mooring slipway canal + forecourt oakum-soaking trough
  

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(sc(42)), wy(8.5 * S), wz(sc(78))],
    },
    {
      ...kineticParts[1],
      pivot: [wx(sc(42)), wy(sc(40)), wz(sc(110))],
    },
    {
      ...kineticParts[2],
      pivot: [wx(CX), wy(108), wz(sc(60))],
    },
  ];

  const handle = finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.84,
      metalness: 0.18,
      groundOffsetY: 0,
      spec,
      facadePlan,
      interiorMeta,
      furnishingMeta,
      atomicSpec,
      glassPanes,
      clothParts,
      kineticParts: resolvedKineticParts,
    }
  );

  // Build 3 pivot-centered separable kinetic sub-meshes (localMinY === 0, zero double-offset)
  // 1. Flat-bottomed iron-prowed wooden river skiff moored in slipway
  const skiffGrid = new VoxelCraftGrid(23, 13, 46, { voxelSizeMeters: VS });
  skiffGrid.box(4, 0, 5, 18, 2, 40, C_OAK_DARK);
  skiffGrid.box(3, 3, 4, 19, 6, 41, C_OAK_MID);
  skiffGrid.clearBox(5, 3, 8, 17, 8, 37);
  skiffGrid.box(5, 1, 41, 17, 6, 43, C_IRON);
  skiffGrid.box(8, 3, 43, 14, 6, 45, C_IRON);
  skiffGrid.box(4, 5, 13, 18, 5, 15, C_KEEL_PINE);
  skiffGrid.box(4, 5, 23, 18, 5, 25, C_KEEL_PINE);
  skiffGrid.box(4, 5, 33, 18, 5, 35, C_KEEL_PINE);
  skiffGrid.box(10, 6, 40, 12, 9, 41, C_BRONZE);
  skiffGrid.box(10, 9, 40, 12, 11, 41, 0xffd578, 'emissive_glow');

  const skiffNode = buildKineticSubNode(
    SKIFF_NODE,
    skiffGrid,
    [wx(sc(42)), wy(8.5 * S), wz(sc(78))],
    lodLevel
  );

  // 2. Overhanging slipway boat-hoist winch arm & iron lifting hook
  const winchGrid = new VoxelCraftGrid(10, 20, 10, { voxelSizeMeters: VS });
  winchGrid.box(4, 8, 4, 5, 19, 5, C_IRON);
  winchGrid.box(3, 5, 3, 6, 8, 6, C_BRONZE);
  winchGrid.box(4, 0, 3, 5, 4, 6, C_IRON);
  winchGrid.box(3, 0, 4, 6, 1, 5, C_IRON);

  const winchNode = buildKineticSubNode(
    WINCH_NODE,
    winchGrid,
    [wx(sc(42)), wy(sc(40)), wz(sc(110))],
    lodLevel
  );

  // 3. Ridge draft & river-fog wind vane
  const vaneGrid = new VoxelCraftGrid(16, 13, 6, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 2, 8, 10, 3, C_IRON);
  vaneGrid.box(1, 8, 2, 13, 9, 3, C_BRONZE);
  vaneGrid.box(10, 6, 2, 14, 10, 3, C_GUILD_TEAL);
  vaneGrid.box(0, 8, 2, 3, 9, 3, C_BRONZE);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(108), wz(sc(60))],
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    skiffNode,
    winchNode,
    vaneNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,7.125,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.05,"hz":3.6,"floorY":0,"ceiling":6.0562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
