/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_live_fish_tub.js
 * AT2-02 Seat 5 Standalone Atomic Furnishing Module:
 * `c6_home_live_fish_tub` - 活鱼暂养木桶 (Bamboo-Fed Cypress Live-Fish Holding Tub).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only + ZERO baked water voxels: elevated slatted cedar drainage
 *     duckboard base resting flush on Y = 0, wide tapered cypress-stave holding tub bound with
 *     triple riveted copper and forged-iron hoops, articulated wooden side drain bung with brass
 *     collar (`plug_drain_front`), mortised cedar spring-water flume frame with hollow dry
 *     split-bamboo inflow trough and sliding inflow gate (`flume_inflow_gate`), and an empty
 *     rim-mounted cypress net-rest cross-board with outer forged-iron tackle hooks.
 *  2. Strictly zero baked water voxels (neither in the dry-carved tub cavity nor pouring from the
 *     bamboo flume) and zero baked pickupable goods (no baked live fish, dip nets, or creels);
 *     the dry tub cavity is registered in `spec.waterBasin` and all aquatic stock, water draws,
 *     and gear bind dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 12`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_live_fish_tub';

const VS = 0.015; // 15mm cooperage joinery grain
const DIM_X = 96; // 1.44m width
const DIM_Y = 72; // 1.08m height
const DIM_Z = 80; // 1.20m depth

const MAT_METAL = 'forged_metal';

const TUB_CX = 44;
const TUB_CZ = 41;
const SURFACE_TOP_Y = +(43 * VS).toFixed(4); // 0.645m rim-mounted net-rest board top

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

// Dry-carved cypress live-fish tub cavity (STRICTLY ZERO BAKED WATER VOXELS)
const FISH_TUB_WATER_BASIN = Object.freeze({
  id: 'live_fish_tub_holding_cavity',
  kind: 'dry_coopered_fish_holding_tub',
  bakedWaterVoxels: 0,
  floorY: toLocalY(13), // 0.195m dry inner staved tub bottom
  rimY: toLocalY(41), // 0.615m chamfered tub rim top
  waterLevelY: toLocalY(36), // 0.54m suggested runtime oxygenated water plane
  centerMeters: Object.freeze([toLocalX(TUB_CX), toLocalY(27), toLocalZ(TUB_CZ)]),
  radiusMeters: +(26.5 * VS).toFixed(4),
  boundsMeters: Object.freeze({
    minX: toLocalX(TUB_CX - 26),
    maxX: toLocalX(TUB_CX + 26),
    minY: toLocalY(13),
    maxY: toLocalY(41),
    minZ: toLocalZ(TUB_CZ - 26),
    maxZ: toLocalZ(TUB_CZ + 26),
  }),
  inlet: Object.freeze({
    x: toLocalX(62),
    y: toLocalY(48),
    z: toLocalZ(36),
  }),
  outlet: Object.freeze({
    x: toLocalX(32),
    y: toLocalY(16),
    z: toLocalZ(67),
  }),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'plug_drain_front_slide',
    kind: 'tapered_wooden_drain_bung',
    node: 'plug_drain_front',
    pivotMeters: [toLocalX(32), toLocalY(16), toLocalZ(70)],
    axis: 'z',
    travelMeters: 0.08,
  }),
  Object.freeze({
    id: 'flume_inflow_gate_slide',
    kind: 'bamboo_flume_sluice_gate',
    node: 'flume_inflow_gate',
    pivotMeters: [toLocalX(72), toLocalY(56), toLocalZ(36)],
    axis: 'y',
    travelMeters: 0.09,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '活鱼暂养木桶',
  nameEn: 'Bamboo-Fed Cypress Live-Fish Holding Tub',
  lore: '铜铁双箍宽口扁柏木大桶稳架于防潮排水木格底座，侧壁装有可拔排水木塞与引流劈竹水槽，桶缘搭设空置置网横板，干雕敞口桶腔静待注入活水与暂养鲜鱼。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'lakeside_fishing',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 0.96,
  requiresFrontAccessClearance: true,
  waterBasin: FISH_TUB_WATER_BASIN,
  tags: Object.freeze([
    'homestead',
    'fishing',
    'live_fish_tub',
    'bamboo_flume',
    'concord_emerald_bough',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 36,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'plug_drain_front',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.08]),
      pivot: Object.freeze([toLocalX(32), toLocalY(16), toLocalZ(70)]),
    }),
    Object.freeze({
      node: 'flume_inflow_gate',
      kind: 'slide',
      axis: Object.freeze([0, 1, 0]),
      rangeM: Object.freeze([0, 0.09]),
      pivot: Object.freeze([toLocalX(72), toLocalY(56), toLocalZ(36)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_scoop_live_fish',
      actionId: 'net_fresh_carp_from_tub',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.0, z: 0.64 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.0, z: 1.08 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_drain_bung_front',
      actionId: 'toggle_tub_drain_plug',
      part: 'plug_drain_front',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0.0, z: 0.68 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_flume_gate_right',
      actionId: 'adjust_spring_flume',
      part: 'flume_inflow_gate',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.94, y: 0.0, z: -0.06 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0.0, z: -0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.08, y: 0.0, z: -0.06 }) }),
      yawRad: -Math.PI * 0.5,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_live_fish_keeping',
      kind: 'station',
      socket: 'sock_scoop_live_fish',
      at: Object.freeze([toLocalX(TUB_CX), toLocalY(36), toLocalZ(TUB_CZ)]),
      domain: 'aquaculture',
    }),
    Object.freeze({
      id: 'water_holding_tub',
      kind: 'water',
      socket: 'sock_scoop_live_fish',
      at: Object.freeze([toLocalX(TUB_CX), toLocalY(36), toLocalZ(TUB_CZ)]),
    }),
    Object.freeze({
      id: 'storage_live_fish_tank',
      kind: 'storage',
      socket: 'sock_scoop_live_fish',
      at: Object.freeze([toLocalX(TUB_CX), toLocalY(24), toLocalZ(TUB_CZ)]),
      slots: 12,
      accepts: Object.freeze(['live_fish', 'fresh_carp', 'river_trout', 'shellfish', 'aquatic_bait']),
    }),
    Object.freeze({
      id: 'display_tub_water_surface',
      kind: 'display',
      socket: 'sock_scoop_live_fish',
      at: Object.freeze([toLocalX(TUB_CX), toLocalY(36), toLocalZ(TUB_CZ)]),
      clearanceM: Object.freeze([0.74, 0.34, 0.74]),
      accepts: Object.freeze(['fish', 'seafood', 'clam', 'crab', 'lotus_leaf']),
    }),
    Object.freeze({
      id: 'surface_rim_net_board',
      kind: 'surface',
      socket: 'sock_scoop_live_fish',
      at: Object.freeze([toLocalX(24), SURFACE_TOP_Y, toLocalZ(TUB_CZ)]),
      clearanceM: Object.freeze([0.32, 0.44, 0.52]),
      accepts: Object.freeze(['fishing_net', 'fish_creel', 'bait_bucket', 'fishing_tackle', 'produce_basket', 'rope_coil', 'watering_can']),
    }),
    Object.freeze({
      id: 'control_drain_bung',
      kind: 'control',
      socket: 'sock_drain_bung_front',
      node: 'plug_drain_front',
      at: Object.freeze([toLocalX(32), toLocalY(16), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'control_flume_gate',
      kind: 'control',
      socket: 'sock_flume_gate_right',
      node: 'flume_inflow_gate',
      at: Object.freeze([toLocalX(72), toLocalY(56), toLocalZ(36)]),
    }),
  ]),
});

function createPalette() {
  return {
    cedarDark: paint('timber', 0x523620),
    cedarWarm: paint('timber', 0x7a5130),
    cypressWarm: paint('timber', 0xa67848),
    cypressLight: paint('timber', 0xc2935e),
    cypressInner: paint('timber', 0x8f643d),
    bambooGreen: paint('timber', 0x628046),
    bambooNode: paint('timber', 0x8ea35d),
    wroughtIron: paint('metal', 0x353940),
    copperHoop: paint('metal', 0xb86a38),
    brassGold: paint('metal', 0xd4ab4c),
  };
}

function buildDuckboardBaseAndDryTub(g, P) {
  // 1. Elevated slatted drainage timber duckboard base resting flush on Y = 0 (y = 0..7)
  for (const bz of [12, 39, 65]) {
    g.box(10, 0, bz, 84, 4, bz + 4, P.cedarDark, 'timber');
    // Forged-iron skid shoes on outer ends resting at Y = 0
    g.box(10, 0, bz, 13, 1, bz + 4, P.wroughtIron, 'forged_metal');
    g.box(81, 0, bz, 84, 1, bz + 4, P.wroughtIron, 'forged_metal');
  }
  for (let sx = 10; sx <= 80; sx += 7) {
    g.box(sx, 5, 10, sx + 5, 7, 71, P.cedarWarm, 'timber');
  }

  // 2. Wide Tapered Coopered Cypress Holding Tub (y = 8..40, STRICTLY EMPTY DRY CAVITY!)
  const yMin = 8;
  const yMax = 40;
  for (let y = yMin; y <= yMax; y += 1) {
    const t = (y - yMin) / (yMax - yMin);
    const rOut = 27.0 + t * 4.0; // flares from 27 to 31 cells
    const rIn = rOut - 3.6;
    const isCopperHoop = (y >= 13 && y <= 15) || (y >= 34 && y <= 36);
    const isIronHoop = y >= 24 && y <= 26;
    const rScan = Math.ceil(rOut) + 1;

    for (let dz = -rScan; dz <= rScan; dz += 1) {
      for (let dx = -rScan; dx <= rScan; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut + 0.6) continue;
        const gx = TUB_CX + dx;
        const gz = TUB_CZ + dz;

        // Solid coopered floor deck at y = 8..12
        if (y <= 12) {
          if (d <= rOut) {
            g.set(gx, y, gz, y === 12 ? P.cypressInner : P.cedarWarm, y === 12 ? 'endgrain' : 'timber');
          }
          continue;
        }

        // Open dry hollow interior cavity above y = 12 (ZERO baked water or fish!)
        if (d < rIn) continue;

        // Outer riveted copper & iron binding hoops
        if ((isCopperHoop || isIronHoop) && d >= rOut - 1.1) {
          g.set(gx, y, gz, isCopperHoop ? P.copperHoop : P.wroughtIron, isCopperHoop ? 'brass' : 'forged_metal');
          continue;
        }

        if (d <= rOut) {
          if (y >= 39) {
            g.set(gx, y, gz, P.cypressLight, 'endgrain'); // chamfered rim lip
          } else {
            // Vertical stave striping around circumference
            const staveIdx = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 24);
            const col = d < rIn + 1.2 ? P.cypressInner : ((staveIdx & 1) === 0 ? P.cypressWarm : P.cypressLight);
            g.set(gx, y, gz, col, 'timber');
          }
        }
      }
    }
  }

  // Rivet bosses around the three metal hoops (8 evenly spaced rivets per hoop)
  for (const hy of [14, 25, 35]) {
    const rBoss = 28.0 + ((hy - yMin) / (yMax - yMin)) * 4.0 + 0.4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const rx = Math.round(TUB_CX + Math.cos(a) * rBoss);
      const rz = Math.round(TUB_CZ + Math.sin(a) * rBoss);
      g.set(rx, hy, rz, P.brassGold, 'brass');
    }
  }

  // 3. Front-Left Side Tapered Wooden Drain Bung & Brass Collar (`plug_drain_front`)
  g.box(30, 14, 65, 34, 18, 68, P.brassGold, 'brass');
  g.box(31, 15, 68, 33, 17, 72, P.cedarDark, 'endgrain');
  g.box(31, 15, 72, 33, 17, 73, P.wroughtIron, 'forged_metal'); // forged pull ring
}

function buildNetRestBoardAndBambooFlume(g, P) {
  // 1. Empty Rim-Mounted Cypress Net & Creel Rest Cross-Board on West Rim (y = 41..42 -> top 0.645m)
  // Strictly empty shelf surface (ZERO baked nets or buckets!)
  for (let dz = -17; dz <= 17; dz += 1) {
    const gx0 = 15;
    const gx1 = 33;
    const gz = TUB_CZ + dz;
    const dOuter = Math.hypot(gx0 - TUB_CX, dz);
    if (dOuter <= 34) {
      g.box(gx0, 41, gz, gx1, 42, gz, (Math.abs(dz) % 5 === 0) ? P.cypressWarm : P.cypressLight, 'timber');
    }
  }
  // Cleat battens locking board onto tub rim + twin outer forged-iron net-hanging hooks
  g.box(16, 39, 28, 32, 40, 30, P.cedarDark, 'timber');
  g.box(16, 39, 52, 32, 40, 54, P.cedarDark, 'timber');
  for (const hz of [33, 49]) {
    g.box(12, 38, hz, 15, 40, hz + 1, P.wroughtIron, 'forged_metal');
    g.box(12, 40, hz, 13, 42, hz + 1, P.brassGold, 'brass');
  }

  // 2. Right-Rear Mortised Cedar Spring-Water Flume Trestle & Hollow Dry Split-Bamboo Chute (y = 8..63)
  // Twin upright cedar posts anchored to duckboard base
  g.box(74, 8, 25, 78, 60, 29, P.cedarDark, 'timber');
  g.box(74, 8, 43, 78, 60, 47, P.cedarDark, 'timber');
  g.box(73, 24, 29, 79, 27, 43, P.cedarWarm, 'timber'); // lower cross-tie
  g.box(73, 55, 24, 79, 58, 48, P.cedarWarm, 'timber'); // upper flume cradle beam

  // Angled hollow split-bamboo inflow trough overhanging East tub rim (x = 60..89, z = 33..39, y = 47..63)
  // Dry carved U-trough — STRICTLY ZERO BAKED WATER STREAM VOXELS!
  for (let step = 0; step <= 28; step += 1) {
    const gx = 89 - step;
    const gy = 60 - Math.round((step / 28) * 13);
    const col = (step % 7 === 0) ? P.bambooNode : P.bambooGreen;
    g.box(gx, gy, 33, gx, gy + 1, 39, col, 'timber'); // trough floor
    g.box(gx, gy + 2, 33, gx, gy + 3, 34, col, 'timber'); // north trough lip
    g.box(gx, gy + 2, 38, gx, gy + 3, 39, col, 'timber'); // south trough lip
  }
  // Sliding wooden/brass inflow sluice gate (`flume_inflow_gate`) astride bamboo trough
  g.box(71, 52, 32, 73, 62, 33, P.wroughtIron, 'forged_metal');
  g.box(71, 52, 39, 73, 62, 40, P.wroughtIron, 'forged_metal');
  g.box(72, 54, 34, 72, 61, 38, P.cedarWarm, 'timber');
  g.box(71, 61, 35, 73, 63, 37, P.brassGold, 'brass'); // brass gate pull handle
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildDuckboardBaseAndDryTub(g, P);
  buildNetRestBoardAndBambooFlume(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c6_home_live_fish_tub_vessel",
    "kind": "live_fish_tub",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 240,
    "floorY": 0.173,
    "rimY": 0.816,
    "innerBoundsM": {
      "min": [
        -0.432,
        0.173,
        -0.351
      ],
      "max": [
        0.432,
        0.816,
        0.351
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.816,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.298
    },
    "pourPort": {
      "localPos": [
        0.389,
        0.816,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.123
    }
  }),
]);
