/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la12_beast_tamer_paddock.js
 * Unified Single Gold Version (`VS = 0.0625m`, Zero-`matte_voxel` PBR):
 * `c6_guild_beast_tamer_paddock` (Beast Tamer Paddock / 驯兽围院)
 *
 * Signature Frontier Guild Beast-Tamer Compound & Tectonic Systems:
 *  1. Grounded Fieldstone Plinth & Packed-Earth Training Yard (`bufMinY === 0`, `groundOffsetY === 0`):
 *     Solid fieldstone foundation plinth beneath perimeter walls, twin gatehouse piers, and 2-story
 *     beast barn, topped with compacted-earth training arena (`soil`) and dressed ashlar entry flags.
 *  2. Front Stone-Pier Heavy Timber Gatehouse: monumental twin stone piers supporting a pitched
 *     cedar-shingle gatehouse roof, forged-iron beast-crest guild signboard with brass horns,
 *     storm lanterns (`emissive_lamp`), twin front guild banners (`clothParts`, `0.00 vox` pin gap),
 *     and an operable iron-banded timber corral gate leaf (`paddock_corral_gate` actuator, swung
 *     open parallel to the inner West pier so the 2.1875m gatehouse portal stays 100% unobstructed).
 *  3. Two-Story Half-Timbered Heavy Beast Barn & Hayloft: ground-floor beast stalls with timber
 *     partitions and golden straw bedding (`thatch`), continuous walkable interior timber staircase
 *     rising from 1F to the 2F hayloft (`levels_disconnected = 0`), steep pitched shingle gable roof
 *     with ridge-mounted rotating brass beast-horn weathervane (`paddock_wind_vane`), projecting
 *     front hay-hoist hood with rotating iron-and-brass pulley wheel (`hayloft_hoist_pulley`), and
 *     14 unobstructed shuttered leaded windows (`glassPanes`, `occludedGlassCount === 0`).
 *  4. Three-Sided Iron-Banded Corral Enclosure, Trainer Observation Deck & Dry Stone Trough:
 *     Fieldstone dwarf walls with iron-banded heavy cedar rails, West-flank raised wooden trainer
 *     observation deck with access stairs, watertight striped canvas sun-canopy (`fabric`) and
 *     pinned valance (`clothParts`), plus East-flank strictly DRY closed-shell stone drinking trough
 *     with timber pump spout (`fluidContainers` + `fluidSources`, zero static baked water voxels)
 *     and saddlery lean-to canvas shade awning.
 */

import { buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_guild_beast_tamer_paddock';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 1.00m solid fieldstone plinth height from y=0 to courtyard floor y=16
const ORIGIN_Y = 0;

// Canonical semantic materials (docs/architecture_research/semantic_material_table.json)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_SOIL = 'soil';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 224;
const DIM_Y = 184;
const DIM_Z = 212;

// Compound perimeter bounds
const PLAN_A = 22;
const PLAN_B = 202;
const PLAN_C = 24;
const PLAN_D = 188;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 112

// Exact tight occupied footprint (x: 16..208 -> span 193, z: 19..199 -> span 181, y: 0..172)
const EXT_X0 = PLAN_A - 6; // 16 (barn roof overhang)
const EXT_X1 = PLAN_B + 6; // 208
const EXT_Z0 = BARN_Z0_CONST(); // 19 (barn north roof overhang)
const EXT_Z1 = 199; // gatehouse front lanterns/roof
const STATIC_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 112.5
const STATIC_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 109.5

function BARN_Z0_CONST() {
  return 19;
}

// Rear 2-story beast barn & hayloft bounds
const BARN_Z0 = 24;
const BARN_Z1 = 96;
const BARN_ZMID = Math.floor((BARN_Z0 + BARN_Z1) / 2); // 60
const FLOOR2_Y = 74; // +4.625m from y=0 (+3.625m above courtyard floor)
const EAVE_Y = 118; // +7.375m from y=0
const RIDGE_Y = 156; // +9.75m from y=0

// East flank dry-laid stone drinking trough (ZERO baked water voxels)
const TROUGH = Object.freeze({ x0: 174, x1: 188, z0: 126, z1: 154, floorY: 20, rimY: 30 });

// Kinetic node identifiers (reconciled with p4s2)
const PULLEY_NODE = 'hayloft_hoist_pulley';
const VANE_NODE = 'paddock_wind_vane';
const GATE_NODE = 'paddock_corral_gate';

// Kinetic subgrid anchors (exact integer root voxel offsets)
const PULLEY_VOX_OFFSET = Object.freeze([PLAN_MID - 2, EAVE_Y - 19, BARN_Z1 + 9]);
const VANE_VOX_OFFSET = Object.freeze([PLAN_MID - 8, RIDGE_Y + 6, BARN_ZMID - 3]);
const GATE_VOX_OFFSET = Object.freeze([95, GRADE + 1, 158]);

const r4 = (n) => +n.toFixed(4);
const toLocalX = (gx, cx = STATIC_CX) => r4((gx - cx) * VS);
const toLocalY = (gy, minY = 0) => r4((gy - minY) * VS);
const toLocalZ = (gz, cz = STATIC_CZ) => r4((gz - cz) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: EAVE_Y,
});

const waterTroughMeta = Object.freeze({
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'east_paddock_trough',
      minX: toLocalX(TROUGH.x0),
      maxX: toLocalX(TROUGH.x1 + 1),
      minZ: toLocalZ(TROUGH.z0),
      maxZ: toLocalZ(TROUGH.z1 + 1),
      floorY: toLocalY(TROUGH.floorY),
      rimY: toLocalY(TROUGH.rimY),
      suggestedWaterSurfaceY: toLocalY(TROUGH.rimY - 2),
    }),
  ]),
});

// Pure-data dry closed-shell fluid container sidecar (no raw boundsVoxels per Skill 24 v2.20)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_paddock_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 1680,
    spillRimY: toLocalY(TROUGH.rimY + 1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_paddock_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((TROUGH.x0 + TROUGH.x1 + 1) * 0.5),
          y: toLocalY(TROUGH.rimY + 1),
          z: toLocalZ((TROUGH.z0 + TROUGH.z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'east_paddock_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX((TROUGH.x0 + TROUGH.x1 + 1) * 0.5),
          y: toLocalY(TROUGH.rimY + 3),
          z: toLocalZ(TROUGH.z0 + 2),
        }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'east_paddock_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toLocalX((TROUGH.x0 + TROUGH.x1 + 1) * 0.5),
      y: toLocalY(TROUGH.rimY + 4),
      z: toLocalZ(TROUGH.z0 + 1),
    }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: PULLEY_NODE,
    node: PULLEY_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(PLAN_MID + 0.5), toLocalY(EAVE_Y - 1), toLocalZ(BARN_Z1 + 13.5)]),
    speed: 0.55,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(PLAN_MID + 0.5), toLocalY(RIDGE_Y + 9), toLocalZ(BARN_ZMID + 0.5)]),
    speed: 0.42,
  }),
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(96), toLocalY(GRADE + 1), toLocalZ(184)]),
    amplitude: 1.4,
    speed: 1.1,
  }),
]);

function makeSocket(sockId, role, approach, contact, exit, part = null) {
  const rec = {
    id: sockId,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket(
    'socket_paddock_south_gatehouse',
    'door',
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(PLAN_D + 14)],
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(PLAN_D)],
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(PLAN_D - 14)],
  ),
  makeSocket(
    'socket_barn_main_portal',
    'door',
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(BARN_Z1 + 14)],
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(BARN_Z1)],
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(BARN_Z1 - 14)],
  ),
  makeSocket(
    'socket_beast_taming_ring',
    'station',
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(148)],
    [toLocalX(PLAN_MID), toLocalY(GRADE + 6), toLocalZ(138)],
    [toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(152)],
  ),
  makeSocket(
    'socket_saddlery_ledger_counter',
    'counter',
    [toLocalX(150), toLocalY(GRADE), toLocalZ(78)],
    [toLocalX(150), toLocalY(GRADE + 12), toLocalZ(68)],
    [toLocalX(150), toLocalY(GRADE), toLocalZ(82)],
  ),
  makeSocket(
    'socket_east_paddock_trough',
    'water',
    [toLocalX(162), toLocalY(GRADE), toLocalZ(140)],
    [toLocalX(172), toLocalY(TROUGH.rimY), toLocalZ(140)],
    [toLocalX(160), toLocalY(GRADE), toLocalZ(140)],
  ),
  makeSocket(
    'socket_hayloft_harness_vault',
    'storage',
    [toLocalX(148), toLocalY(FLOOR2_Y + 4), toLocalZ(64)],
    [toLocalX(148), toLocalY(FLOOR2_Y + 10), toLocalZ(48)],
    [toLocalX(148), toLocalY(FLOOR2_Y + 4), toLocalZ(68)],
  ),
  makeSocket(
    'socket_hayloft_hoist_control',
    'control',
    [toLocalX(PLAN_MID), toLocalY(FLOOR2_Y + 4), toLocalZ(BARN_Z1 - 10)],
    [toLocalX(PLAN_MID), toLocalY(FLOOR2_Y + 14), toLocalZ(BARN_Z1 - 2)],
    [toLocalX(PLAN_MID), toLocalY(FLOOR2_Y + 4), toLocalZ(BARN_Z1 - 14)],
    PULLEY_NODE,
  ),
  makeSocket(
    'socket_paddock_gate_control',
    'control',
    [toLocalX(92), toLocalY(GRADE), toLocalZ(176)],
    [toLocalX(96), toLocalY(GRADE + 12), toLocalZ(184)],
    [toLocalX(92), toLocalY(GRADE), toLocalZ(172)],
    GATE_NODE,
  ),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'guild_beast_tamer_paddock',
  storageProfile: Object.freeze({
    kind: 'hayloft_saddlery_harness_vault',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_paddock_south_gatehouse',
      kind: 'door',
      socket: 'socket_paddock_south_gatehouse',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'door_barn_main_portal',
      kind: 'door',
      socket: 'socket_barn_main_portal',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(GRADE), toLocalZ(BARN_Z1)]),
    }),
    Object.freeze({
      id: 'station_beast_taming_ring',
      kind: 'station',
      domain: 'beast_taming',
      socket: 'socket_beast_taming_ring',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(GRADE + 6), toLocalZ(138)]),
    }),
    Object.freeze({
      id: 'counter_saddlery_ledger',
      kind: 'counter',
      socket: 'socket_saddlery_ledger_counter',
      at: Object.freeze([toLocalX(150), toLocalY(GRADE + 12), toLocalZ(68)]),
    }),
    Object.freeze({
      id: 'water_east_paddock_trough',
      kind: 'water',
      socket: 'socket_east_paddock_trough',
      at: Object.freeze([toLocalX(172), toLocalY(TROUGH.rimY), toLocalZ(140)]),
    }),
    Object.freeze({
      id: 'storage_hayloft_harness_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['saddle', 'harness', 'feed', 'herb', 'tool']),
      socket: 'socket_hayloft_harness_vault',
      at: Object.freeze([toLocalX(148), toLocalY(FLOOR2_Y + 10), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'control_hayloft_hoist_pulley',
      kind: 'control',
      node: PULLEY_NODE,
      socket: 'socket_hayloft_hoist_control',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(EAVE_Y - 1), toLocalZ(BARN_Z1 + 13)]),
    }),
    Object.freeze({
      id: 'control_paddock_corral_gate',
      kind: 'control',
      node: GATE_NODE,
      socket: 'socket_paddock_gate_control',
      at: Object.freeze([toLocalX(96), toLocalY(GRADE + 12), toLocalZ(184)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: r4((EXT_X1 - EXT_X0 + 1) * VS),
  depthM: r4((EXT_Z1 - EXT_Z0 + 1) * VS),
  storeyHeightsM: Object.freeze([3.625, 2.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'freestanding_corral', offsetM: toLocalX(PLAN_A) }),
    Object.freeze({ side: 'right', kind: 'freestanding_corral', offsetM: toLocalX(PLAN_B + 1) }),
  ]),
  entranceSockets: Object.freeze(['socket_paddock_south_gatehouse', 'socket_barn_main_portal']),
  foundationFootprint: Object.freeze([
    Object.freeze([toLocalX(PLAN_A - 4), toLocalZ(PLAN_C - 4)]),
    Object.freeze([toLocalX(PLAN_B + 5), toLocalZ(PLAN_C - 4)]),
    Object.freeze([toLocalX(PLAN_B + 5), toLocalZ(PLAN_D + 7)]),
    Object.freeze([toLocalX(PLAN_A - 4), toLocalZ(PLAN_D + 7)]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ face: 'front', material: MAT_STONE, relief: 'gatehouse_pier_corral' }),
    Object.freeze({ face: 'rear', material: MAT_PLASTER, relief: 'half_timber_barn' }),
  ]),
  fixtureSockets: Object.freeze(['socket_east_paddock_trough', 'socket_hayloft_hoist_control']),
  awningClearanceM: r4(34 * VS),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '驯兽围院',
  nameEn: 'Beast Tamer Paddock',
  polityId: 'neutral_steppe_nomad_khanate',
  buildingRole: 'guild_beast_tamer_paddock',
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: EAVE_Y,
  ridgeY: RIDGE_Y,
  minY: ORIGIN_Y,
  doorW: 35 / 16,
  doorH: 52 / 16,
  waterTroughMeta,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  entryId,
  id,
  voxelSizeMeters: VS,
  frontageSpec,
});

function makeMaterials() {
  return {
    stoneBase: paint('ashlar', 0x59534a),
    stoneQuoin: paint('ashlar', 0x857b6d),
    stoneLight: paint('ashlar', 0x8f8577),
    stuccoWall: paint('plaster', 0xcfb898),
    timberDark: paint('timber', 0x4c331f),
    timberFrame: paint('timber', 0x5c3f27),
    timberWarm: paint('timber', 0x7c5636),
    plankFloor: paint('timber', 0x8a6944),
    yardEarth: paint('plaster', 0xa8875e),
    roofShingle: paint('tile', 0x634b37),
    roofRidge: paint('tile', 0x947558),
    shutterGreen: paint('timber', 0x4d6644),
    strawGold: paint('thatch', 0xd9b862),
    ironDark: paint('metal', 0x332f2a),
    ironLight: paint('metal', 0x524c45),
    brassAccent: paint('metal', 0xc49a48),
    canopyGreen: paint('plaster', 0x527344),
    canopyCream: paint('plaster', 0xdcd0b8),
    canopyAmber: paint('plaster', 0xb86f2c),
    lanternGlow: () => 0xffc24f,
    awningGreen: 0x527344,
    awningCream: 0xd8cab0,
    bannerAmber: 0xb86f2c,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_STONE) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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

/* ============================================================================
 * 1. Grounded Fieldstone Plinth, Packed-Earth Arena & Stone Thresholds
 * ========================================================================== */

function buildCompoundFoundation(g, m) {
  // Solid fieldstone plinth beneath entire compound (y = 0..GRADE-2)
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE - 2, PLAN_D + 6, m.stoneBase, MAT_STONE);
  // Warm packed-earth training arena floor inside paddock courtyard
  fillBox(g, PLAN_A + 2, GRADE - 1, BARN_Z1, PLAN_B - 2, GRADE, PLAN_D - 2, m.yardEarth, MAT_SOIL);
  // Dressed stone floor inside the heavy beast barn
  fillBox(g, PLAN_A, GRADE - 1, BARN_Z0, PLAN_B, GRADE, BARN_Z1, m.stoneQuoin, MAT_ASHLAR);
  // Stone-flagged entry walkway from front timber gatehouse into barn aisle
  fillBox(g, PLAN_MID - 16, GRADE, BARN_Z1, PLAN_MID + 16, GRADE, PLAN_D + 6, m.stoneQuoin, MAT_ASHLAR);
  // Front stepped stone threshold ramp outside gatehouse (y = 0..GRADE)
  for (let s = 0; s < 4; s += 1) {
    const sy = Math.max(2, GRADE - s * 4);
    const sz = PLAN_D + 7 + s * 2;
    fillBox(g, PLAN_MID - 17, 0, sz, PLAN_MID + 17, sy, sz + 1, m.stoneQuoin, MAT_ASHLAR);
  }
}

/* ============================================================================
 * 2. Rear Two-Story Half-Timbered Beast Barn, Hayloft & Hoist
 * ========================================================================== */

function carveShutteredWindowZ(g, m, cx, y0, y1, wallZ, dir, halfW, glassRaw) {
  const zIn = dir > 0 ? wallZ - 6 : wallZ - 1;
  const zOut = dir > 0 ? wallZ + 1 : wallZ + 6;
  clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);

  // Timber sill, header & forest-green flanking wooden shutters projecting outward
  fillBox(g, cx - halfW - 2, y0 - 2, wallZ + dir * 1, cx + halfW + 2, y0 - 1, wallZ + dir * 3, m.timberFrame, MAT_TIMBER);
  fillBox(g, cx - halfW - 2, y1 + 1, wallZ + dir * 1, cx + halfW + 2, y1 + 2, wallZ + dir * 3, m.timberFrame, MAT_TIMBER);
  fillBox(g, cx - halfW - 6, y0, wallZ + dir * 1, cx - halfW - 1, y1, wallZ + dir * 2, m.shutterGreen, MAT_TIMBER);
  fillBox(g, cx + halfW + 1, y0, wallZ + dir * 1, cx + halfW + 6, y1, wallZ + dir * 2, m.shutterGreen, MAT_TIMBER);

  // Outer timber mullion cross at wallZ; recessed glass cleanly behind at wallZ - dir * 2.5
  fillBox(g, cx, y0, wallZ, cx, y1, wallZ, m.timberDark, MAT_TIMBER);
  fillBox(g, cx - halfW, Math.floor((y0 + y1) / 2), wallZ, cx + halfW, Math.floor((y0 + y1) / 2), wallZ, m.timberDark, MAT_TIMBER);

  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: wallZ + 0.5 - dir * 2.5,
    rot: [0, dir > 0 ? 0 : Math.PI, 0],
    size: [r4((halfW * 2 - 2) * VS), r4((y1 - y0 - 2) * VS)],
    tint: 0xf0d6a0,
  });
}

function carveShutteredWindowX(g, m, cz, y0, y1, wallX, dir, halfW, glassRaw) {
  const xIn = dir > 0 ? wallX - 6 : wallX - 1;
  const xOut = dir > 0 ? wallX + 1 : wallX + 6;
  clearBox(g, xIn, y0, cz - halfW, xOut, y1, cz + halfW);

  fillBox(g, wallX + dir * 1, y0 - 2, cz - halfW - 2, wallX + dir * 3, y0 - 1, cz + halfW + 2, m.timberFrame, MAT_TIMBER);
  fillBox(g, wallX + dir * 1, y1 + 1, cz - halfW - 2, wallX + dir * 3, y1 + 2, cz + halfW + 2, m.timberFrame, MAT_TIMBER);
  fillBox(g, wallX + dir * 1, y0, cz - halfW - 6, wallX + dir * 2, y1, cz - halfW - 1, m.shutterGreen, MAT_TIMBER);
  fillBox(g, wallX + dir * 1, y0, cz + halfW + 1, wallX + dir * 2, y1, cz + halfW + 6, m.shutterGreen, MAT_TIMBER);

  fillBox(g, wallX, y0, cz, wallX, y1, cz, m.timberDark, MAT_TIMBER);
  fillBox(g, wallX, Math.floor((y0 + y1) / 2), cz - halfW, wallX, Math.floor((y0 + y1) / 2), cz + halfW, m.timberDark, MAT_TIMBER);

  glassRaw.push({
    gx: wallX + 0.5 - dir * 2.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: cz + 0.5,
    rot: [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
    size: [r4((halfW * 2 - 2) * VS), r4((y1 - y0 - 2) * VS)],
    tint: 0xf0d6a0,
  });
}

function buildBeastBarnAndHayloft(g, m, glassRaw) {
  const wallT = 5;

  // Lower stone wainscot (y = GRADE..42, MAT_STONE) + Upper warm stucco walls (y = 43..EAVE_Y, MAT_PLASTER)
  fillBox(g, PLAN_A, GRADE, BARN_Z0, PLAN_B, 42, BARN_Z0 + wallT - 1, m.stoneBase, MAT_STONE);
  fillBox(g, PLAN_A, 43, BARN_Z0, PLAN_B, EAVE_Y, BARN_Z0 + wallT - 1, m.stuccoWall, MAT_PLASTER);

  fillBox(g, PLAN_A, GRADE, BARN_Z1 - wallT + 1, PLAN_B, 42, BARN_Z1, m.stoneBase, MAT_STONE);
  fillBox(g, PLAN_A, 43, BARN_Z1 - wallT + 1, PLAN_B, EAVE_Y, BARN_Z1, m.stuccoWall, MAT_PLASTER);

  fillBox(g, PLAN_A, GRADE, BARN_Z0, PLAN_A + wallT - 1, 42, BARN_Z1, m.stoneBase, MAT_STONE);
  fillBox(g, PLAN_A, 43, BARN_Z0, PLAN_A + wallT - 1, EAVE_Y, BARN_Z1, m.stuccoWall, MAT_PLASTER);

  fillBox(g, PLAN_B - wallT + 1, GRADE, BARN_Z0, PLAN_B, 42, BARN_Z1, m.stoneBase, MAT_STONE);
  fillBox(g, PLAN_B - wallT + 1, 43, BARN_Z0, PLAN_B, EAVE_Y, BARN_Z1, m.stuccoWall, MAT_PLASTER);

  // Full-span 2F timber hayloft floor slab (y = FLOOR2_Y..FLOOR2_Y + 3)
  fillBox(g, PLAN_A + 2, FLOOR2_Y, BARN_Z0 + 2, PLAN_B - 2, FLOOR2_Y + 3, BARN_Z1 - 2, m.plankFloor, MAT_TIMBER);

  // Heavy half-timbering exterior posts, sill beams & horizontal stringcourses on all 4 barn walls
  for (const [zFace, dir] of [[BARN_Z1, 1], [BARN_Z0, -1]]) {
    for (const by of [42, FLOOR2_Y - 1, EAVE_Y - 3]) {
      fillBox(g, PLAN_A - 1, by, zFace + dir * 1, PLAN_B + 1, by + 3, zFace + dir * 2, m.timberFrame, MAT_TIMBER);
    }
    for (let px = PLAN_A + 2; px <= PLAN_B - 2; px += 28) {
      fillBox(g, px - 1, 42, zFace + dir * 1, px + 2, EAVE_Y, zFace + dir * 2, m.timberFrame, MAT_TIMBER);
    }
    const stamp = semanticWallFrame(g, dir > 0 ? 'front' : 'rear', zFace, MAT_ASHLAR);
    for (const px of [PLAN_A + 5, 84, 140, PLAN_B - 5]) {
      steppedPier(stamp, {
        center: px,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 3,
        stone: m.stoneBase,
        trim: m.stoneQuoin,
      });
    }
  }
  for (const [xFace, dir] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    for (const by of [42, FLOOR2_Y - 1, EAVE_Y - 3]) {
      fillBox(g, xFace + dir * 1, by, BARN_Z0 - 1, xFace + dir * 2, by + 3, BARN_Z1 + 1, m.timberFrame, MAT_TIMBER);
    }
    for (const pz of [BARN_Z0 + 4, BARN_ZMID, BARN_Z1 - 4]) {
      fillBox(g, xFace + dir * 1, 42, pz - 2, xFace + dir * 2, EAVE_Y, pz + 2, m.timberFrame, MAT_TIMBER);
    }
    const stamp = semanticWallFrame(g, dir > 0 ? 'right' : 'left', xFace, MAT_ASHLAR);
    for (const pz of [BARN_Z0 + 6, BARN_Z1 - 6]) {
      steppedPier(stamp, {
        center: pz,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 3,
        stone: m.stoneBase,
        trim: m.stoneQuoin,
      });
    }
  }

  // Wide Central 1F Barn Archway Opening onto Paddock Courtyard (+Z, x = 94..130, y = GRADE+1..66)
  clearBox(g, 94, GRADE + 1, BARN_Z1 - 7, 130, 50, BARN_Z1 + 4);
  for (let dy = 1; dy <= 16; dy += 1) {
    const dxMax = Math.floor(Math.sqrt(Math.max(0, 18 * 18 - dy * dy)));
    clearBox(g, PLAN_MID - dxMax, 50 + dy, BARN_Z1 - 7, PLAN_MID + dxMax, 50 + dy, BARN_Z1 + 4);
  }
  const barnFrontStamp = semanticWallFrame(g, 'front', BARN_Z1, MAT_ASHLAR);
  archRing(barnFrontStamp, {
    center: PLAN_MID,
    spring: 50,
    radius: 18,
    thickness: 4,
    depth: 3,
    stone: m.stoneQuoin,
    joint: m.stoneBase,
    key: m.brassAccent,
  });

  // 2F Front Hayloft Double Loading Doorway (x = 100..124, y = FLOOR2_Y+4..EAVE_Y-6) + Open Timber Shutters
  clearBox(g, 100, FLOOR2_Y + 4, BARN_Z1 - 6, 124, EAVE_Y - 6, BARN_Z1 + 3);
  fillBox(g, 98, FLOOR2_Y + 3, BARN_Z1 + 1, 126, FLOOR2_Y + 5, BARN_Z1 + 4, m.timberDark, MAT_TIMBER);
  for (const [dx0, dx1] of [[88, 98], [126, 136]]) {
    fillBox(g, dx0, FLOOR2_Y + 5, BARN_Z1 + 1, dx1, EAVE_Y - 7, BARN_Z1 + 2, m.timberWarm, MAT_TIMBER);
    fillBox(g, dx0, FLOOR2_Y + 12, BARN_Z1 + 3, dx1, FLOOR2_Y + 13, BARN_Z1 + 3, m.ironDark, MAT_IRON);
    fillBox(g, dx0, EAVE_Y - 14, BARN_Z1 + 3, dx1, EAVE_Y - 13, BARN_Z1 + 3, m.ironDark, MAT_IRON);
  }

  // Shuttered Glass Windows (`glassPanes`) on all 4 barn facades (14 panes)
  for (const wx of [54, 170]) {
    carveShutteredWindowZ(g, m, wx, GRADE + 28, GRADE + 48, BARN_Z1, 1, 7, glassRaw);
    carveShutteredWindowZ(g, m, wx, FLOOR2_Y + 12, EAVE_Y - 10, BARN_Z1, 1, 7, glassRaw);
  }
  for (const wx of [54, PLAN_MID, 170]) {
    carveShutteredWindowZ(g, m, wx, GRADE + 28, GRADE + 48, BARN_Z0, -1, 7, glassRaw);
    carveShutteredWindowZ(g, m, wx, FLOOR2_Y + 12, EAVE_Y - 10, BARN_Z0, -1, 7, glassRaw);
  }
  for (const [xFace, dir] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    carveShutteredWindowX(g, m, BARN_ZMID, GRADE + 28, GRADE + 48, xFace, dir, 7, glassRaw);
    carveShutteredWindowX(g, m, BARN_ZMID, FLOOR2_Y + 12, EAVE_Y - 10, xFace, dir, 7, glassRaw);
  }

  // Steep Pitched Cedar-Shingle Gable Roof (ridge along X at z = BARN_ZMID, overhang 5 cells)
  const halfSpan = Math.floor((BARN_Z1 - BARN_Z0) / 2) + 5; // 41
  const roofH = RIDGE_Y - EAVE_Y; // 38
  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = EAVE_Y + Math.round((1 - dz / halfSpan) * roofH);
    for (const sz of [-1, 1]) {
      const z = BARN_ZMID + sz * dz;
      if (dz <= halfSpan - 5) {
        fillBox(g, PLAN_A, EAVE_Y, z, PLAN_A + wallT - 1, ry, z, m.stuccoWall, MAT_PLASTER);
        fillBox(g, PLAN_B - wallT + 1, EAVE_Y, z, PLAN_B, ry, z, m.stuccoWall, MAT_PLASTER);
      }
      fillBox(g, PLAN_A - 5, ry, z, PLAN_B + 5, ry + 2, z, m.roofShingle, MAT_TILE);
      if (ry > EAVE_Y + 2) {
        fillBox(g, PLAN_A - 3, ry - 1, z, PLAN_B + 3, ry - 1, z, m.timberDark, MAT_TIMBER);
      }
    }
  }
  // Warm timber ridge beam & weathervane mounting pedestal
  fillBox(g, PLAN_A - 6, RIDGE_Y + 2, BARN_ZMID - 2, PLAN_B + 6, RIDGE_Y + 5, BARN_ZMID + 2, m.roofRidge, MAT_TILE);
  fillBox(g, PLAN_MID - 1, RIDGE_Y + 5, BARN_ZMID - 1, PLAN_MID + 1, RIDGE_Y + 7, BARN_ZMID + 1, m.ironDark, MAT_IRON);

  // Projecting Front Hay-Hoist Gable Hood & Static Iron Pulley Yoke (wheel+hook built in kinetic child!)
  fillBox(g, PLAN_MID - 14, EAVE_Y + 2, BARN_Z1, PLAN_MID + 14, EAVE_Y + 14, BARN_Z1 + 14, m.roofShingle, MAT_TILE);
  clearBox(g, PLAN_MID - 11, EAVE_Y, BARN_Z1 + 1, PLAN_MID + 11, EAVE_Y + 10, BARN_Z1 + 14);
  fillBox(g, PLAN_MID - 2, EAVE_Y + 4, BARN_Z1 - 4, PLAN_MID + 2, EAVE_Y + 8, BARN_Z1 + 16, m.timberDark, MAT_TIMBER);
  const pulZ = BARN_Z1 + 13;
  fillBox(g, PLAN_MID - 2, EAVE_Y + 2, pulZ - 2, PLAN_MID + 2, EAVE_Y + 4, pulZ + 2, m.ironDark, MAT_IRON);

  // 1F Interior Beast Stalls, Saddlery Counter, Straw Bedding & Solid Timber Staircase to 2F Hayloft
  fillBox(g, 56, GRADE + 1, BARN_Z0 + 6, 59, GRADE + 22, BARN_Z0 + 44, m.timberFrame, MAT_TIMBER);
  fillBox(g, 82, GRADE + 1, BARN_Z0 + 6, 85, GRADE + 22, BARN_Z0 + 44, m.timberFrame, MAT_TIMBER);
  fillBox(g, 32, GRADE + 1, BARN_Z0 + 8, 52, GRADE + 5, BARN_Z0 + 30, m.strawGold, MAT_THATCH);
  fillBox(g, 62, GRADE + 1, BARN_Z0 + 8, 78, GRADE + 5, BARN_Z0 + 30, m.strawGold, MAT_THATCH);

  fillBox(g, 140, GRADE + 1, BARN_Z0 + 6, 143, GRADE + 22, BARN_Z0 + 44, m.timberFrame, MAT_TIMBER);
  fillBox(g, 146, GRADE + 1, BARN_Z0 + 8, 164, GRADE + 5, BARN_Z0 + 30, m.strawGold, MAT_THATCH);
  // 1F Saddlery ledger counter
  fillBox(g, 144, GRADE + 1, 64, 162, GRADE + 13, 72, m.timberDark, MAT_TIMBER);
  fillBox(g, 143, GRADE + 14, 63, 163, GRADE + 15, 73, m.timberWarm, MAT_TIMBER);

  // Continuous solid interior timber staircase rising along East-North interior wall (x = 178..194, z = 32..68)
  clearBox(g, 177, FLOOR2_Y - 1, 30, 195, FLOOR2_Y + 4, 70);
  const stairSteps = 20;
  const totalRise = FLOOR2_Y + 3 - GRADE;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 1 + Math.round(((s + 1) / stairSteps) * totalRise);
    const sz = 68 - Math.round((s * 36) / stairSteps);
    fillBox(g, 178, Math.max(GRADE + 1, sy - 4), sz, 194, sy, sz + 2, m.timberFrame, MAT_TIMBER);
    fillBox(g, 178, sy, sz, 194, sy, sz + 1, m.timberWarm, MAT_TIMBER);
  }
  // 2F Hayloft safety guardrail, harness storage chest & stacked hay bales
  fillBox(g, 176, FLOOR2_Y + 4, 30, 177, FLOOR2_Y + 14, 70, m.timberDark, MAT_TIMBER);
  fillBox(g, 30, FLOOR2_Y + 4, BARN_Z0 + 10, 62, FLOOR2_Y + 18, BARN_Z0 + 36, m.strawGold, MAT_THATCH);
  fillBox(g, 140, FLOOR2_Y + 4, 42, 158, FLOOR2_Y + 13, 52, m.timberDark, MAT_TIMBER);
  fillBox(g, 140, FLOOR2_Y + 8, 42, 158, FLOOR2_Y + 9, 53, m.ironDark, MAT_IRON);
  fillBox(g, 148, FLOOR2_Y + 8, 53, 150, FLOOR2_Y + 10, 53, m.brassAccent, MAT_BRASS);
}

/* ============================================================================
 * 3. Front Heavy Timber Gatehouse, Iron-Banded Corral, Trainer Deck & Dry Trough
 * ========================================================================== */

function buildCorralGatehouseAndDeck(g, m, clothRaw) {
  // 1. Three-Sided Fieldstone Dwarf Wall + Iron-Banded Heavy Cedar Corral Fencing
  fillBox(g, PLAN_A, GRADE, BARN_Z1, PLAN_A + 5, GRADE + 16, PLAN_D, m.stoneBase, MAT_STONE);
  fillBox(g, PLAN_A - 1, GRADE + 17, BARN_Z1, PLAN_A + 6, GRADE + 18, PLAN_D, m.stoneQuoin, MAT_ASHLAR);
  fillBox(g, PLAN_B - 5, GRADE, BARN_Z1, PLAN_B, GRADE + 16, PLAN_D, m.stoneBase, MAT_STONE);
  fillBox(g, PLAN_B - 6, GRADE + 17, BARN_Z1, PLAN_B + 1, GRADE + 18, PLAN_D, m.stoneQuoin, MAT_ASHLAR);

  fillBox(g, PLAN_A, GRADE, PLAN_D - 5, 80, GRADE + 16, PLAN_D, m.stoneBase, MAT_STONE);
  fillBox(g, PLAN_A, GRADE + 17, PLAN_D - 6, 80, GRADE + 18, PLAN_D + 1, m.stoneQuoin, MAT_ASHLAR);
  fillBox(g, 144, GRADE, PLAN_D - 5, PLAN_B, GRADE + 16, PLAN_D, m.stoneBase, MAT_STONE);
  fillBox(g, 144, GRADE + 17, PLAN_D - 6, PLAN_B, GRADE + 18, PLAN_D + 1, m.stoneQuoin, MAT_ASHLAR);

  for (let pz = BARN_Z1 + 14; pz <= PLAN_D - 4; pz += 18) {
    for (const px of [PLAN_A + 2, PLAN_B - 3]) {
      fillBox(g, px - 1, GRADE + 18, pz - 1, px + 2, GRADE + 42, pz + 2, m.timberFrame, MAT_TIMBER);
      fillBox(g, px - 2, GRADE + 38, pz - 2, px + 3, GRADE + 40, pz + 3, m.ironDark, MAT_IRON);
    }
  }
  for (const ry of [GRADE + 25, GRADE + 35]) {
    fillBox(g, PLAN_A + 1, ry, BARN_Z1, PLAN_A + 4, ry + 2, PLAN_D - 2, m.timberWarm, MAT_TIMBER);
    fillBox(g, PLAN_B - 4, ry, BARN_Z1, PLAN_B - 1, ry + 2, PLAN_D - 2, m.timberWarm, MAT_TIMBER);
  }
  for (const px of [34, 54, 72, 152, 170, 190]) {
    fillBox(g, px - 1, GRADE + 18, PLAN_D - 4, px + 2, GRADE + 42, PLAN_D - 1, m.timberFrame, MAT_TIMBER);
    fillBox(g, px - 2, GRADE + 38, PLAN_D - 5, px + 3, GRADE + 40, PLAN_D, m.ironDark, MAT_IRON);
  }
  for (const ry of [GRADE + 25, GRADE + 35]) {
    fillBox(g, PLAN_A + 2, ry, PLAN_D - 4, 80, ry + 2, PLAN_D - 1, m.timberWarm, MAT_TIMBER);
    fillBox(g, 144, ry, PLAN_D - 4, PLAN_B - 2, ry + 2, PLAN_D - 1, m.timberWarm, MAT_TIMBER);
  }

  // 2. Front Monumental Stone-Pier & Heavy Timber Guild Beast-Tamer Gatehouse (x = 80..144, z = 178..192)
  for (const [gx0, gx1] of [[80, 94], [130, 144]]) {
    fillBox(g, gx0, GRADE, 178, gx1, GRADE + 48, 192, m.stoneBase, MAT_STONE);
    fillBox(g, gx0 - 1, GRADE + 49, 177, gx1 + 1, GRADE + 52, 193, m.stoneQuoin, MAT_ASHLAR);
    // Heavy vertical cedar gatehouse posts extending solidly into pitched gatehouse roof underside
    fillBox(g, gx0 + 3, GRADE + 53, 181, gx1 - 3, GRADE + 76, 189, m.timberFrame, MAT_TIMBER);
    // Wrought-iron gate lanterns mounted cleanly below banner sweep (y = GRADE + 21..28, >= 6 vox clear!)
    const lx = gx0 < PLAN_MID ? gx0 + 7 : gx1 - 7;
    fillBox(g, lx - 1, GRADE + 28, 193, lx + 1, GRADE + 30, 197, m.ironDark, MAT_IRON);
    fillBox(g, lx - 2, GRADE + 22, 194, lx + 2, GRADE + 27, 198, m.lanternGlow, MAT_LAMP);
    fillBox(g, lx - 2, GRADE + 27, 194, lx + 2, GRADE + 28, 198, m.ironDark, MAT_IRON);
    fillBox(g, lx - 2, GRADE + 21, 194, lx + 2, GRADE + 22, 198, m.ironDark, MAT_IRON);
  }
  // Heavy timber lintel beam spanning gate archway (clear width 35 = 2.1875m, clear height 52 = 3.25m)
  fillBox(g, 78, GRADE + 52, 180, 146, GRADE + 58, 190, m.timberDark, MAT_TIMBER);
  // Forged-iron beast-crest guild signboard with brass horn emblem suspended under gatehouse roof
  fillBox(g, PLAN_MID - 12, GRADE + 58, 191, PLAN_MID + 12, GRADE + 68, 192, m.ironDark, MAT_IRON);
  fillBox(g, PLAN_MID - 8, GRADE + 60, 193, PLAN_MID + 8, GRADE + 66, 193, m.brassAccent, MAT_BRASS);
  // Pitched cedar-shingle gatehouse roof (y = GRADE + 70..GRADE + 90)
  for (let dz = 0; dz <= 14; dz += 1) {
    const ry = GRADE + 70 + Math.round((1 - dz / 14) * 18);
    for (const sz of [-1, 1]) {
      fillBox(g, 74, ry, 185 + sz * dz, 150, ry + 2, 185 + sz * dz, m.roofShingle, MAT_TILE);
    }
  }
  fillBox(g, 72, GRADE + 89, 184, 152, GRADE + 91, 186, m.roofRidge, MAT_TILE);

  // Two Fluttering Guild Beast-Tamer Banners on Front Gatehouse Piers (`0.00 vox` pin gap!)
  const gateRodY = GRADE + 51; // y = 67 (top of banner flush at y = 67, bottom at y = 51 -> 6+ vox clear above lanterns!)
  const gateBarZ = 195;
  for (const [bx, tint] of [[87, m.awningGreen], [137, m.bannerAmber]]) {
    fillBox(g, bx - 5, gateRodY, 193, bx + 5, gateRodY + 1, gateBarZ, m.ironDark, MAT_IRON);
    // 1x1x1 contrasting brass pin collars at t = -0.4, 0, +0.4 on outer face z = gateBarZ (w = 10 vox -> dx = -4, 0, +4)
    for (const dx of [-4, 0, 4]) {
      g.set(bx + dx, gateRodY, gateBarZ, m.brassAccent(bx + dx, gateRodY, gateBarZ), MAT_BRASS);
    }
    clothRaw.push({
      gx: bx + 0.5,
      gy: gateRodY - 8,
      gz: gateBarZ + 1.05,
      rot: [0, 0, 0],
      size: [r4(10 * VS), r4(16 * VS)],
      tint,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  // 3. West Flank Raised Beast-Tamer Observation Timber Deck + Access Stair + Watertight Striped Canvas Canopy
  const deckY = GRADE + 36;
  for (const px of [28, 52]) {
    for (const pz of [112, 134, 156]) {
      fillBox(g, px, GRADE + 1, pz, px + 3, deckY + 26, pz + 3, m.timberFrame, MAT_TIMBER);
    }
  }
  fillBox(g, 28, deckY, 110, 56, deckY + 2, 158, m.plankFloor, MAT_TIMBER);
  fillBox(g, 54, deckY + 3, 110, 56, deckY + 14, 112, m.timberDark, MAT_TIMBER);
  fillBox(g, 54, deckY + 3, 156, 56, deckY + 14, 158, m.timberDark, MAT_TIMBER);
  fillBox(g, 54, deckY + 13, 110, 56, deckY + 15, 158, m.timberWarm, MAT_TIMBER);
  fillBox(g, 54, deckY + 8, 110, 56, deckY + 9, 158, m.timberWarm, MAT_TIMBER);

  // Continuous walkable wooden staircase ascending from paddock yard (z = 176 -> 158) onto trainer deck
  const deckSteps = 12;
  for (let s = 0; s < deckSteps; s += 1) {
    const sy = GRADE + 1 + Math.round(((s + 1) / deckSteps) * (deckY - GRADE));
    const sz = 176 - s * 1.5;
    fillBox(g, 34, Math.max(GRADE + 1, sy - 3), Math.round(sz), 48, sy, Math.round(sz) + 2, m.timberWarm, MAT_TIMBER);
  }
  // Sloped timber canopy rafters + watertight striped canvas roof (`MAT_FABRIC`) over trainer deck
  fillBox(g, 28, deckY + 26, 110, 56, deckY + 27, 112, m.timberDark, MAT_TIMBER);
  fillBox(g, 28, deckY + 26, 156, 56, deckY + 27, 158, m.timberDark, MAT_TIMBER);
  fillBox(g, 54, deckY + 26, 110, 56, deckY + 27, 158, m.timberDark, MAT_TIMBER);
  for (let x = 27; x <= 57; x += 1) {
    const slopeY = deckY + 28 + Math.round(((57 - x) / 30) * 6);
    for (let z = 110; z <= 158; z += 1) {
      const col = (Math.floor((z - 110) / 6) % 2 === 0) ? m.canopyGreen : m.canopyCream;
      g.set(x, slopeY, z, col(x, slopeY, z), MAT_FABRIC);
      g.set(x, slopeY + 1, z, col(x, slopeY + 1, z), MAT_FABRIC);
    }
  }
  // Pinned vertical canvas awning valance along East fascia of trainer deck canopy (`0.00 vox` pin gap!)
  const deckValRodY = deckY + 27;
  const deckValX = 56;
  for (const dz of [-16, 0, 16]) {
    g.set(deckValX, deckValRodY, 134 + dz, m.brassAccent(deckValX, deckValRodY, 134 + dz), MAT_BRASS);
  }
  clothRaw.push({
    kind: 'awning',
    gx: deckValX + 1.05,
    gy: deckValRodY - 2.5,
    gz: 134.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [r4(40 * VS), r4(5 * VS)],
    tint: m.awningGreen,
    pin: 'top',
    amplitude: 0.025,
  });

  // 4. East Flank Clean Recessed Dry-Laid Stone Drinking Trough + Timber Water Pump (ZERO BAKED WATER VOXELS!)
  fillBox(g, TROUGH.x0 - 4, GRADE, TROUGH.z0 - 4, TROUGH.x1 + 4, TROUGH.rimY, TROUGH.z1 + 4, m.stoneBase, MAT_STONE);
  fillBox(g, TROUGH.x0 - 4, TROUGH.rimY, TROUGH.z0 - 4, TROUGH.x1 + 4, TROUGH.rimY + 1, TROUGH.z1 + 4, m.stoneQuoin, MAT_ASHLAR);
  clearBox(g, TROUGH.x0, TROUGH.floorY + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimY + 3, TROUGH.z1);
  fillBox(g, TROUGH.x0, TROUGH.floorY - 1, TROUGH.z0, TROUGH.x1, TROUGH.floorY, TROUGH.z1, m.stoneLight, MAT_ASHLAR);
  // Rustic timber pump column with iron bands & brass spout at North edge of trough
  fillBox(g, 179, GRADE + 1, 118, 183, 38, 122, m.timberDark, MAT_TIMBER);
  fillBox(g, 178, 25, 117, 184, 26, 123, m.ironDark, MAT_IRON);
  fillBox(g, 178, 35, 117, 184, 36, 123, m.ironDark, MAT_IRON);
  fillBox(g, 180, 33, 122, 182, 34, 127, m.brassAccent, MAT_BRASS);

  // East Flank Saddlery Lean-To Shade Awning (watertight sloped striped canvas + pinned valance)
  for (const pz of [158, 178]) {
    fillBox(g, 172, GRADE + 1, pz, 174, GRADE + 34, pz + 2, m.timberFrame, MAT_TIMBER);
  }
  fillBox(g, 172, GRADE + 34, 158, 196, GRADE + 35, 160, m.timberDark, MAT_TIMBER);
  fillBox(g, 172, GRADE + 34, 178, 196, GRADE + 35, 180, m.timberDark, MAT_TIMBER);
  fillBox(g, 172, GRADE + 34, 158, 174, GRADE + 35, 180, m.timberDark, MAT_TIMBER);
  for (let x = 171; x <= 197; x += 1) {
    const slopeY = GRADE + 36 + Math.round(((x - 171) / 26) * 5);
    for (let z = 158; z <= 180; z += 1) {
      const col = (Math.floor((z - 158) / 5) % 2 === 0) ? m.canopyCream : m.canopyAmber;
      g.set(x, slopeY, z, col(x, slopeY, z), MAT_FABRIC);
      g.set(x, slopeY + 1, z, col(x, slopeY + 1, z), MAT_FABRIC);
    }
  }
  // Pinned vertical canvas valance along West fascia of saddlery awning (`0.00 vox` pin gap!)
  const eastValRodY = GRADE + 35;
  const eastValX = 172;
  for (const dz of [-8, 0, 8]) {
    g.set(eastValX, eastValRodY, 169 + dz, m.brassAccent(eastValX, eastValRodY, 169 + dz), MAT_BRASS);
  }
  clothRaw.push({
    kind: 'awning',
    gx: eastValX + 0.05,
    gy: eastValRodY - 2.5,
    gz: 169.5,
    rot: [0, -Math.PI * 0.5, 0],
    size: [r4(20 * VS), r4(5 * VS)],
    tint: m.awningCream,
    pin: 'top',
    amplitude: 0.025,
  });

  // Low Timber Training Jump-Hurdle on West-center of arena (clear of main stone walkway)
  fillBox(g, 66, GRADE + 1, 134, 68, GRADE + 12, 136, m.timberFrame, MAT_TIMBER);
  fillBox(g, 88, GRADE + 1, 134, 90, GRADE + 12, 136, m.timberFrame, MAT_TIMBER);
  fillBox(g, 66, GRADE + 9, 134, 90, GRADE + 11, 136, m.timberWarm, MAT_TIMBER);
}

/* ============================================================================
 * 4. Separable Kinetic Child Subgrids (Zero-matte canonical semantic PBR)
 * ========================================================================== */

function buildPulleySubGrid(m) {
  const sg = grid(5, 22, 9, VS);
  // Brass sheave wheel + wrought-iron axle & hanging hoist hook chain
  fillBox(sg, 1, 14, 1, 3, 21, 7, m.brassAccent, MAT_BRASS);
  fillBox(sg, 0, 17, 3, 4, 18, 5, m.ironDark, MAT_IRON);
  fillBox(sg, 2, 3, 4, 2, 14, 4, m.ironLight, MAT_IRON);
  fillBox(sg, 1, 0, 3, 3, 3, 5, m.ironDark, MAT_IRON);
  return sg;
}

function buildWindVaneSubGrid(m) {
  const sg = grid(17, 10, 7, VS);
  // Central forged-iron spindle + brass beast-horn weathervane arrow
  fillBox(sg, 8, 0, 3, 8, 9, 3, m.ironDark, MAT_IRON);
  fillBox(sg, 1, 4, 3, 15, 5, 3, m.brassAccent, MAT_BRASS);
  fillBox(sg, 13, 3, 2, 16, 6, 4, m.brassAccent, MAT_BRASS);
  fillBox(sg, 1, 3, 3, 4, 7, 3, m.ironLight, MAT_IRON);
  return sg;
}

function buildCorralGateSubGrid(m) {
  // Hinged open parallel to West inner gate pier (z = 158..184) -> unobstructed entrance!
  const sg = grid(4, 32, 27, VS);
  fillBox(sg, 0, 0, 24, 2, 31, 26, m.timberDark, MAT_TIMBER);
  fillBox(sg, 0, 0, 0, 2, 30, 2, m.timberDark, MAT_TIMBER);
  fillBox(sg, 0, 5, 0, 2, 8, 26, m.timberWarm, MAT_TIMBER);
  fillBox(sg, 0, 15, 0, 2, 18, 26, m.timberWarm, MAT_TIMBER);
  fillBox(sg, 0, 25, 0, 2, 28, 26, m.timberWarm, MAT_TIMBER);
  // Diagonal brace & iron strap hinges
  for (let i = 0; i < 20; i += 1) {
    const by = 8 + i;
    const bz = 3 + i;
    fillBox(sg, 1, by, bz, 2, by + 1, bz + 1, m.timberFrame, MAT_TIMBER);
  }
  fillBox(sg, 0, 6, 18, 3, 7, 26, m.ironDark, MAT_IRON);
  fillBox(sg, 0, 26, 18, 3, 27, 26, m.ironDark, MAT_IRON);
  fillBox(sg, 0, 16, 1, 3, 17, 3, m.brassAccent, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: +(buf.bounds.min.x + dx).toFixed(5), y: +(buf.bounds.min.y + dy).toFixed(5), z: +(buf.bounds.min.z + dz).toFixed(5) },
        max: { x: +(buf.bounds.max.x + dx).toFixed(5), y: +(buf.bounds.max.y + dy).toFixed(5), z: +(buf.bounds.max.z + dz).toFixed(5) },
      };
    }
  }
  const childBounds = subHandle.bounds
    ? {
        min: { x: +(subHandle.bounds.min.x + dx).toFixed(5), y: +(subHandle.bounds.min.y + dy).toFixed(5), z: +(subHandle.bounds.min.z + dz).toFixed(5) },
        max: { x: +(subHandle.bounds.max.x + dx).toFixed(5), y: +(subHandle.bounds.max.y + dy).toFixed(5), z: +(subHandle.bounds.max.z + dz).toFixed(5) },
      }
    : null;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: childBounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, voxelOffset },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  if (childBounds && handle.bounds?.max) {
    handle.bounds.max.y = Math.max(handle.bounds.max.y, +childBounds.max.y.toFixed(4));
  }
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

/* ============================================================================
 * 5. Structured Interior Metadata (Passable Courtyard + 2-Story Barn + Deck)
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 2.75]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  waterTroughMeta,
  fluidContainers,
  fluidSources,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: r4(5 * VS),
    gateClearWidthMeters: r4(35 * VS),
    gateClearHeightMeters: r4(52 * VS),
    barnPortalClearWidthMeters: r4(36 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'paddock_training_courtyard',
      nameZh: '中央驯兽沙地练场',
      nameEn: 'Central Beast Training Courtyard',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(56),
        maxX: toLocalX(170),
        minY: toLocalY(GRADE),
        maxY: toLocalY(86),
        minZ: toLocalZ(BARN_Z1),
        maxZ: toLocalZ(PLAN_D - 5),
      }),
    }),
    Object.freeze({
      id: 'beast_barn_ground_stalls',
      nameZh: '一层重木兽栏与鞍具通道',
      nameEn: 'Ground-Floor Heavy Beast Stalls & Tack Aisle',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 5),
        maxX: toLocalX(PLAN_B - 5),
        minY: toLocalY(GRADE),
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(BARN_Z0 + 5),
        maxZ: toLocalZ(BARN_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'trainer_observation_deck',
      nameZh: '西侧驯兽师瞭望木台',
      nameEn: 'West Trainer Elevated Observation Deck',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(28),
        maxX: toLocalX(56),
        minY: toLocalY(GRADE + 38),
        maxY: toLocalY(GRADE + 64),
        minZ: toLocalZ(110),
        maxZ: toLocalZ(158),
      }),
    }),
    Object.freeze({
      id: 'hayloft_hoist_chamber',
      nameZh: '二层草料吊装阁楼',
      nameEn: 'Second-Floor Hayloft & Hoist Chamber',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 5),
        maxX: toLocalX(PLAN_B - 5),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(EAVE_Y - 2),
        minZ: toLocalZ(BARN_Z0 + 5),
        maxZ: toLocalZ(BARN_Z1 - 5),
      }),
    }),
  ]),
});

/* ============================================================================
 * 6. Primary Module Builder (`build`)
 * ========================================================================== */

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const resolvedId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const resolvedCtx = (idArg && typeof idArg === 'object' && !Array.isArray(idArg)) ? idArg : (ctx || {});
  const lodLevel = resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];

  buildCompoundFoundation(g, m);
  buildBeastBarnAndHayloft(g, m, glassRaw);
  buildCorralGatehouseAndDeck(g, m, clothRaw);

  const occ = measureOccupied(g);
  const lx = (gx) => toLocalX(gx, occ.cx);
  const ly = (gy) => toLocalY(gy, occ.minY);
  const lz = (gz) => toLocalZ(gz, occ.cz);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf0d6a0,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) => {
      const part = {
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.045,
        phase: +(idx * 0.85).toFixed(2),
      };
      if (cp.kind) part.kind = cp.kind;
      return Object.freeze(part);
    }),
  );

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([lx(PLAN_MID + 0.5), ly(EAVE_Y - 1), lz(BARN_Z1 + 13.5)]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([lx(PLAN_MID + 0.5), ly(RIDGE_Y + 9), lz(BARN_ZMID + 0.5)]) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze([lx(96), ly(GRADE + 1), lz(184)]) }),
  ]);

  const halfWM = r4(((occ.maxX - occ.minX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxZ - occ.minZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  // Single root inspectGrid capture (Skill 24 v2.9)
  const effectiveCtx = { ...resolvedCtx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(resolvedId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    fluidContainers,
  });

  // Attach all 3 separable canonical kinetic child submeshes
  attachKineticChild(h, PULLEY_NODE, buildPulleySubGrid(m), PULLEY_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(h, VANE_NODE, buildWindVaneSubGrid(m), VANE_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(h, GATE_NODE, buildCorralGateSubGrid(m), GATE_VOX_OFFSET, occ, effectiveCtx);

  h.entryId = entryId;
  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = resolvedKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.bounds = h.bounds;
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [12.0625, 10.75, 11.3125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.567, 1.0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_paddock_yard', floorId: 0, kind: 'hall', x: 0, z: 2.0, hx: 4.5, hz: 2.8, floorY: 1.0, ceiling: 4.625 },
        { roomId: 'f0_beast_barn', floorId: 0, kind: 'storage', x: 0, z: -3.0, hx: 5.0, hz: 2.0, floorY: 1.0, ceiling: 4.625 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_paddock_yard', to: 'f0_beast_barn', points: [[0, 1.0, -0.5], [0, 1.0, -1.2]] },
      ],
      targets: [
        { id: 'target_f0_paddock_yard', kind: 'room', at: [0, 1.0, 2.0] },
        { id: 'target_f0_beast_barn', kind: 'room', at: [0, 1.0, -3.0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_paddock_yard' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_paddock_yard', floorId: 0, kind: 'hall', x: 0, z: 2.0, hx: 4.5, hz: 2.8, floorY: 1.0, ceiling: 4.625 },
        { roomId: 'f0_beast_barn', floorId: 0, kind: 'storage', x: 0, z: -3.0, hx: 5.0, hz: 2.0, floorY: 1.0, ceiling: 4.625 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_paddock_yard', to: 'f0_beast_barn', points: [[0, 1.0, -0.5], [0, 1.0, -1.2]] },
      ],
      targets: [
        { id: 'target_f0_paddock_yard', kind: 'room', at: [0, 1.0, 2.0] },
        { id: 'target_f0_beast_barn', kind: 'room', at: [0, 1.0, -3.0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_paddock_yard' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
  }
  return handle;
}
export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
