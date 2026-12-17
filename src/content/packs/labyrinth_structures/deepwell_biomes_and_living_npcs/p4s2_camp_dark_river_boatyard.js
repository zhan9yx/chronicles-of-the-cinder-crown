/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_dark_river_boatyard.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c7_deepwell_biomes_and_living_npcs`:
 * `c7_dw_camp_dark_river_boatyard` (暗河修船坞 / Subterranean River Boatwright Camp).
 *
 * Deepwell subterranean river boatyard and safe-camp architecture:
 * - Solid grounded slate-ashlar river quay from y = 0 (`groundOffsetY = 0`) split into a west
 *   covered wet-slip boat launch bay and an east walkable boatwright workshop facing +Z.
 * - Dry-carved mooring slipway canal (`west_boatyard_slipway_basin`) and forecourt oakum-soaking
 *   stone trough (`east_oakum_soaking_basin`) driven by strict v2 `waterLayout` (2 pools + 2 pour
 *   flows, zero static water voxels).
 * - Wide stepped-arch boat gate (`archRing` via `wallFrame`) admitting flat-bottomed skiffs,
 *   front pier rune navigation beacon pillar (`emissive_rune` 3x5x3), fog-dispelling bronze
 *   braziers and physically anchored navigation lanterns (`emissive_glow` >= 2x2x2).
 * - Walkable east boatwright workshop (`boatyard_wright_workshop`) with pitch-caulking charcoal
 *   hearth and iron flue, oak keel-planing workbench with Luping's repair journal, tung-oil casks,
 *   hemp oakum bundles, and spare oar racks.
 * - Stepped dark-shingle gable roof with overhanging slipway hoist gantry, 6 real glass windows
 *   (`glassPanes`), 4 maritime guild banners and weather-cloths (`clothParts`), and 3 pivot-centered
 *   kinetic sub-meshes (`localMinY === 0`, zero double-offset): moored iron-prowed river skiff,
 *   hoist winch arm, and ridge draft vane.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_dark_river_boatyard';

const VS = 0.08; // 12.5 voxels/m
const W = 144; // 11.52m
const H = 98; // 7.84m
const D = 128; // 10.24m

const CX = 72;
const CZ = 64;
const FLOOR_Y = 12;
const PLATE_Y = 52;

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
  a: 14,
  b: 130,
  c: 16,
  d: 104,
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
      boundsVoxels: Object.freeze({ x0: 71, x1: 126, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'boatyard_wet_slip_hall',
      name: '暗河石拱泊船滑道舱',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 18, x1: 68, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 100 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_workshop_quay_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 82, x1: 106, y0: 0, y1: FLOOR_Y, z0: 104, z1: 116 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_boatyard_workshop_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(27 * VS),
      boundsVoxels: Object.freeze({ x0: 85, x1: 102, y0: FLOOR_Y + 1, y1: 40, z0: 100, z1: 106 }),
    }),
    Object.freeze({
      id: 'south_slipway_boat_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 59, y0: 6, y1: 40, z0: 100, z1: 106 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'west_boatyard_slipway_basin',
      kind: 'boatyard_mooring_slipway',
      bedYMeters: r4(4 * VS),
      rimYMeters: r4(12 * VS),
      surfaceYMeters: r4(10.2 * VS),
      boundsVoxels: Object.freeze({ x0: 24, y0: 4, z0: 22, x1: 59, y1: 12, z1: 120 }),
    }),
    Object.freeze({
      id: 'east_oakum_soaking_basin',
      kind: 'oakum_soaking_trough',
      bedYMeters: r4(13 * VS),
      rimYMeters: r4(18 * VS),
      surfaceYMeters: r4(16.8 * VS),
      boundsVoxels: Object.freeze({ x0: 109, y0: 13, z0: 109, x1: 122, y1: 18, z1: 117 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hoist_winch_control',
    role: 'control',
    label: '摇动滑道起吊绞盘臂',
    approachLocal: Object.freeze({ position: staticPos(65, FLOOR_Y, 108) }),
    contactLocal: Object.freeze({ position: staticPos(42, 50, 110) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 114) }),
  }),
  Object.freeze({
    id: 'sock_moored_skiff_boarding',
    role: 'control',
    label: '检视泊岸铁头平底木舟',
    approachLocal: Object.freeze({ position: staticPos(64, FLOOR_Y, 78) }),
    contactLocal: Object.freeze({ position: staticPos(42, 12, 78) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 82) }),
  }),
  Object.freeze({
    id: 'sock_tung_oil_oakum_rack',
    role: 'storage',
    label: '取用桐油麻丝与备用船桨',
    approachLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(118, FLOOR_Y + 8, 72) }),
    exitLocal: Object.freeze({ position: staticPos(102, FLOOR_Y, 72) }),
  }),
  Object.freeze({
    id: 'sock_boatwright_journal',
    role: 'text',
    label: '翻阅老船匠鲁平的暗河船工修补录',
    approachLocal: Object.freeze({ position: staticPos(102, FLOOR_Y, 48) }),
    contactLocal: Object.freeze({ position: staticPos(104, FLOOR_Y + 9, 36) }),
    exitLocal: Object.freeze({ position: staticPos(98, FLOOR_Y, 54) }),
  }),
  Object.freeze({
    id: 'sock_slipway_water_gate',
    role: 'water',
    label: '查看暗河泊船滑道水位与注水闸口',
    approachLocal: Object.freeze({ position: staticPos(65, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(42, 12, 26) }),
    exitLocal: Object.freeze({ position: staticPos(68, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_fog_brazier_beacon',
    role: 'light',
    label: '拨旺防雾炭火盆与航标提灯',
    approachLocal: Object.freeze({ position: staticPos(82, FLOOR_Y, 42) }),
    contactLocal: Object.freeze({ position: staticPos(82, FLOOR_Y + 8, 30) }),
    exitLocal: Object.freeze({ position: staticPos(86, FLOOR_Y, 48) }),
  }),
  Object.freeze({
    id: 'sock_rune_beacon_clue',
    role: 'clue',
    label: '辨识码头符文航标柱暗礁刻度',
    approachLocal: Object.freeze({ position: staticPos(26, FLOOR_Y, 118) }),
    contactLocal: Object.freeze({ position: staticPos(18, 28, 116) }),
    exitLocal: Object.freeze({ position: staticPos(30, FLOOR_Y, 122) }),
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
    pivot: staticVec3(42, 10, 78),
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
    pivot: staticVec3(42, 54, 110),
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
    pivot: staticVec3(72, 85, 60),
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
      at: staticVec3(42, 54, 110),
    }),
    Object.freeze({
      id: 'port_moored_skiff_control',
      kind: 'control',
      socket: 'sock_moored_skiff_boarding',
      node: SKIFF_NODE,
      at: staticVec3(42, 12, 78),
    }),
    Object.freeze({
      id: 'port_tung_oil_oakum_storage',
      kind: 'storage',
      socket: 'sock_tung_oil_oakum_rack',
      slots: 18,
      accepts: Object.freeze(['tung_oil', 'hemp_oakum', 'spare_oar', 'iron_sheathing']),
      at: staticVec3(118, FLOOR_Y + 8, 72),
    }),
    Object.freeze({
      id: 'port_boatwright_journal_text',
      kind: 'text',
      socket: 'sock_boatwright_journal',
      at: staticVec3(104, FLOOR_Y + 9, 36),
    }),
    Object.freeze({
      id: 'port_slipway_water',
      kind: 'water',
      socket: 'sock_slipway_water_gate',
      at: staticVec3(42, 12, 26),
    }),
    Object.freeze({
      id: 'port_fog_brazier_light',
      kind: 'light',
      socket: 'sock_fog_brazier_beacon',
      at: staticVec3(82, FLOOR_Y + 8, 30),
    }),
    Object.freeze({
      id: 'port_rune_beacon_clue',
      kind: 'clue',
      socket: 'sock_rune_beacon_clue',
      at: staticVec3(18, 28, 116),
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
  doorClearWidthM: r3(36 * VS),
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Greyharbor subterranean boatyard palette (16 distinct surfaces)
  const C_QUAY_DARK = paint('ashlar', 0x2e3b40);
  const C_QUAY_MID = paint('ashlar', 0x4a585e);
  const C_QUAY_LIGHT = paint('ashlar', 0x6b7a80);
  const C_CALCITE_TRIM = paint('ashlar', 0xa2b2b5);
  const C_DAMP_MOSS = paint('plaster', 0x3f5e52);
  const C_OAK_DARK = paint('timber', 0x422d1d);
  const C_OAK_MID = paint('timber', 0x66472e);
  const C_OAK_WARM = paint('timber', 0x8c6542);
  const C_KEEL_PINE = paint('timber', 0xb08a58);
  const C_SHINGLE_DARK = paint('tile', 0x2d353b);
  const C_SHINGLE_MID = paint('tile', 0x455259);
  const C_IRON = paint('metal', 0x292f36);
  const C_BRONZE = paint('metal', 0xb88c42);
  const C_TAR_PITCH = paint('plaster', 0x262424);
  const C_OAKUM_HEMP = paint('silk', 0xc2b28a);
  const C_GUILD_TEAL = paint('silk', 0x2c6e73);

  const A = facadePlan.a; // 14
  const B = facadePlan.b; // 130
  const C = facadePlan.c; // 16
  const DW = facadePlan.d; // 104

  // 1. Solid Grounded Slate-Ashlar River Quay Foundation (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(10, 0, 12, 134, 3, 122, C_QUAY_DARK);
  g.box(A - 2, 4, C - 2, B + 2, FLOOR_Y, DW + 16, C_QUAY_MID);
  g.box(A - 2, FLOOR_Y, C - 2, B + 2, FLOOR_Y, DW + 16, C_QUAY_LIGHT);
  // Waterline damp moss bands along outer quay skirts
  for (let z = C; z <= DW + 14; z += 10) {
    g.box(10, 1, z, 12, 4, Math.min(z + 4, DW + 14), C_DAMP_MOSS);
    g.box(132, 1, z, 134, 4, Math.min(z + 4, DW + 14), C_DAMP_MOSS);
  }

  // 2. Dry-Carved West Mooring Slipway Canal (`x = 24..59, y = 4..12, z = 22..120`, ZERO static water voxels)
  g.clearBox(24, 4, 22, 59, FLOOR_Y + 1, 120);
  // Heavy timber rub-rails & iron mooring bollards along slipway quay lips
  g.box(22, FLOOR_Y, 22, 23, FLOOR_Y + 1, 120, C_OAK_DARK);
  g.box(60, FLOOR_Y, 22, 61, FLOOR_Y + 1, 120, C_OAK_DARK);
  for (const bz of [40, 70, 96, 114]) {
    g.box(62, FLOOR_Y + 1, bz - 1, 64, FLOOR_Y + 4, bz + 1, C_IRON);
    g.box(62, FLOOR_Y + 4, bz - 1, 64, FLOOR_Y + 5, bz + 1, C_BRONZE);
  }
  // Subterranean river sluice spout at back of slipway (`z = 20..24, x = 39..45, y = 14..21`)
  g.box(38, FLOOR_Y + 1, 18, 46, 22, 22, C_QUAY_DARK);
  g.box(40, 16, 21, 44, 20, 24, C_BRONZE);
  g.clearBox(41, 17, 22, 43, 19, 24);

  // 3. Forecourt Dry-Carved Oakum-Soaking Stone Trough (`x = 107..124, z = 107..119, y = 12..18`)
  g.box(107, FLOOR_Y, 107, 124, 18, 119, C_QUAY_MID);
  g.box(106, 17, 106, 125, 18, 120, C_CALCITE_TRIM);
  g.clearBox(109, 13, 109, 122, 18, 117);
  // Roof seepage downspout feeding soaking trough (`x = 115..117, z = 104..109, y = 19..52`)
  g.box(115, 22, 104, 117, PLATE_Y, 106, C_IRON);
  g.box(115, 22, 106, 117, 24, 110, C_BRONZE);

  // 4. Stepped Stone Workshop Approach Stairs (`x = 82..106, z = 105..116`)
  for (let step = 0; step < 4; step += 1) {
    const syTop = FLOOR_Y - step * 3;
    const z0 = DW + 2 + step * 3;
    const z1 = z0 + 3;
    g.box(82, 0, z0, 106, Math.max(3, syTop), z1, step % 2 === 0 ? C_CALCITE_TRIM : C_QUAY_LIGHT);
  }
  // Workshop timber plank floor (`x = 71..126, z = 20..100, y = FLOOR_Y`)
  g.box(71, FLOOR_Y, 20, 126, FLOOR_Y, 100, C_OAK_MID);
  for (let px = 72; px <= 125; px += 4) {
    g.box(px, FLOOR_Y, 20, px, FLOOR_Y, 100, C_OAK_DARK);
  }

  // 5. Main Perimeter Walls & Central Pier Arcade (`y = FLOOR_Y..PLATE_Y`)
  // West, East, Rear, and Front masonry walls
  g.box(A, FLOOR_Y, C, A + 5, PLATE_Y, DW, C_QUAY_MID);
  g.box(B - 5, FLOOR_Y, C, B, PLATE_Y, DW, C_QUAY_MID);
  g.box(A, FLOOR_Y, C, B, PLATE_Y, C + 5, C_QUAY_MID);
  g.box(A, FLOOR_Y, DW - 5, B, PLATE_Y, DW, C_QUAY_MID);

  // Lower stone dado & upper timber wall-plate band
  g.box(A - 1, FLOOR_Y, C - 1, B + 1, FLOOR_Y + 6, C + 1, C_QUAY_DARK);
  g.box(A - 1, FLOOR_Y, DW - 1, B + 1, FLOOR_Y + 6, DW + 1, C_QUAY_DARK);
  g.box(A - 1, FLOOR_Y, C, A + 1, FLOOR_Y + 6, DW, C_QUAY_DARK);
  g.box(B - 1, FLOOR_Y, C, B + 1, FLOOR_Y + 6, DW, C_QUAY_DARK);

  // Interior timber-framed partition colonnade between wet slipway and east workshop (`x = 67..71`)
  g.box(67, FLOOR_Y, C + 5, 71, PLATE_Y, DW - 5, C_OAK_MID);
  // Carve two wide internal walk-through arches connecting workshop to slipway quay
  g.clearBox(66, FLOOR_Y + 1, 34, 72, 38, 54);
  g.clearBox(66, FLOOR_Y + 1, 68, 72, 38, 88);
  for (const pz of [28, 60, 94]) {
    g.box(66, FLOOR_Y + 1, pz - 2, 72, PLATE_Y, pz + 2, C_OAK_DARK);
    g.box(66, 36, pz - 3, 72, 39, pz + 3, C_IRON);
  }

  // Exterior corner timber posts & stone buttresses on all 4 facades
  for (const pz of [24, 48, 72, 96]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A, PLATE_Y, pz + 2, C_QUAY_DARK);
    g.box(B, FLOOR_Y, pz - 2, B + 3, PLATE_Y, pz + 2, C_QUAY_DARK);
  }
  for (const px of [24, 62, 76, 120]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE_Y, C, C_QUAY_DARK);
  }

  // 6. Front (+Z) Monumental Boat-Gate Arch (`x = 24..59`) & East Workshop Door (`x = 85..102`)
  // Carve wide boat-entry arched portal facing +Z
  g.clearBox(24, 5, DW - 7, 59, 30, DW + 3);
  for (let y = 31; y <= 46; y += 1) {
    const dy = y - 30;
    const hw = Math.round(18 * Math.sqrt(Math.max(0, 1 - (dy / 16) * (dy / 16))));
    if (hw > 0) {
      g.clearBox(42 - hw, y, DW - 7, 42 + hw - 1, y, DW + 3);
    }
  }
  const frontStamp = wallFrame(g, 'front', DW);
  archRing(frontStamp, {
    center: 42,
    spring: 30,
    radius: 18,
    thickness: 4,
    depth: 5,
    stone: C_CALCITE_TRIM,
    joint: C_QUAY_DARK,
    key: C_BRONZE,
  });

  // East Workshop Doorway (`x = 85..102, y = 13..39, z = DW-5..DW`)
  g.clearBox(85, FLOOR_Y + 1, DW - 7, 102, 39, DW + 3);
  g.box(83, FLOOR_Y + 1, DW - 6, 84, 41, DW + 1, C_OAK_DARK);
  g.box(103, FLOOR_Y + 1, DW - 6, 104, 41, DW + 1, C_OAK_DARK);
  g.box(82, 40, DW - 6, 105, 42, DW + 2, C_OAK_WARM);
  g.box(84, 42, DW + 1, 103, 44, DW + 2, C_BRONZE);

  // 7. 6 Real-Glass Workshop & Quay Windows (`glassPanes`)
  const glassRecords = [];
  // Front workshop window (east of door: x = 110..121) + front gable clerestory window (x = 86..101, y = 56..64)
  g.clearBox(110, 23, DW - 6, 121, 35, DW + 1);
  g.box(109, 21, DW - 5, 122, 22, DW + 1, C_CALCITE_TRIM);
  g.box(109, 36, DW - 5, 122, 37, DW + 1, C_OAK_DARK);
  g.box(115, 23, DW - 3, 116, 35, DW - 2, C_IRON);
  glassRecords.push({ id: 'win_front_workshop', axis: 'z', x: 116, y: 29.5, z: DW - 2.5, w: 12 * VS, h: 13 * VS });

  // East wall twin windows (z = 34..46 & z = 74..86)
  for (const [wid, z0, z1] of [['win_east_north', 34, 46], ['win_east_south', 74, 86]]) {
    g.clearBox(B - 6, 23, z0, B + 1, 35, z1);
    g.box(B - 5, 21, z0 - 1, B + 1, 22, z1 + 1, C_CALCITE_TRIM);
    g.box(B - 5, 36, z0 - 1, B + 1, 37, z1 + 1, C_OAK_DARK);
    g.box(B - 3, 23, Math.floor((z0 + z1) / 2), B - 2, 35, Math.floor((z0 + z1) / 2), C_IRON);
    glassRecords.push({ id: wid, axis: 'x', x: B - 2.5, y: 29.5, z: (z0 + z1 + 1) * 0.5, w: 13 * VS, h: 13 * VS });
  }
  // West slipway ventilation windows (z = 54..66)
  g.clearBox(A - 1, 28, 54, A + 6, 38, 66);
  g.box(A - 1, 26, 53, A + 5, 27, 67, C_CALCITE_TRIM);
  g.box(A - 1, 39, 53, A + 5, 40, 67, C_OAK_DARK);
  glassRecords.push({ id: 'win_west_slipway', axis: 'x', x: A + 2.5, y: 33.5, z: 60.5, w: 13 * VS, h: 11 * VS });

  // Rear workshop twin windows (x = 84..96 & x = 108..120)
  for (const [wid, x0, x1] of [['win_rear_mid', 84, 96], ['win_rear_east', 108, 120]]) {
    g.clearBox(x0, 23, C - 1, x1, 35, C + 6);
    g.box(x0 - 1, 21, C - 1, x1 + 1, 22, C + 5, C_CALCITE_TRIM);
    g.box(x0 - 1, 36, C - 1, x1 + 1, 37, C + 5, C_OAK_DARK);
    g.box(Math.floor((x0 + x1) / 2), 23, C + 2, Math.floor((x0 + x1) / 2), 35, C + 3, C_IRON);
    glassRecords.push({ id: wid, axis: 'z', x: (x0 + x1 + 1) * 0.5, y: 29.5, z: C + 2.5, w: 13 * VS, h: 13 * VS });
  }

  // 8. Interior Boatwright Furnishings: Pitch Hearth, Keel Workbench, Tung-Oil & Oar Racks
  // Fog-Dispelling Pitch & Charcoal Brazier Hearth (`x = 75..89, z = 22..35`) + Iron Flue (`y = 24..86`)
  g.box(75, FLOOR_Y + 1, 22, 89, FLOOR_Y + 11, 35, C_QUAY_DARK);
  g.clearBox(78, FLOOR_Y + 3, 26, 86, FLOOR_Y + 9, 35);
  g.box(80, FLOOR_Y + 3, 27, 84, FLOOR_Y + 5, 31, 0xe86c2a, 'emissive_glow');
  // Pitch-caulking iron cauldron & flue stack rising through roof
  g.box(79, FLOOR_Y + 12, 25, 85, FLOOR_Y + 15, 31, C_TAR_PITCH);
  g.box(79, FLOOR_Y + 15, 24, 85, 84, 30, C_IRON);
  g.box(78, 82, 23, 86, 84, 31, C_BRONZE);

  // Boatwright Keel-Planing Workbench & Luping's Journal (`x = 96..118, z = 28..42`)
  g.box(96, FLOOR_Y + 1, 28, 118, FLOOR_Y + 7, 40, C_OAK_DARK);
  g.box(95, FLOOR_Y + 8, 27, 119, FLOOR_Y + 9, 41, C_OAK_WARM);
  g.box(101, FLOOR_Y + 10, 32, 108, FLOOR_Y + 10, 38, C_OAKUM_HEMP);
  g.box(112, FLOOR_Y + 10, 31, 116, FLOOR_Y + 12, 35, C_IRON);

  // Tung-Oil Casks, Hemp Oakum Bundles & Spare Oar Rack (`x = 114..124, z = 54..92`)
  g.box(116, FLOOR_Y + 1, 54, 124, FLOOR_Y + 22, 92, C_OAK_DARK);
  for (let oz = 56; oz <= 84; oz += 9) {
    g.box(113, FLOOR_Y + 1, oz, 119, FLOOR_Y + 8, oz + 6, C_OAK_WARM);
    g.box(113, FLOOR_Y + 3, oz, 119, FLOOR_Y + 4, oz + 6, C_IRON);
    g.box(114, FLOOR_Y + 9, oz + 1, 118, FLOOR_Y + 12, oz + 5, C_OAKUM_HEMP);
  }
  // Spare wooden oars leaning vertically against rack
  for (let ox = 117; ox <= 123; ox += 2) {
    g.box(ox, FLOOR_Y + 1, 56, ox, FLOOR_Y + 26, 57, C_KEEL_PINE);
    g.box(ox, FLOOR_Y + 24, 55, ox, FLOOR_Y + 29, 58, C_OAK_WARM);
  }

  // 9. Front Pier Rune Navigation Beacon Pillar (`x = 14..22, z = 112..120, y = 0..42`) & Fog Braziers
  g.box(14, FLOOR_Y, 112, 22, 22, 120, C_QUAY_DARK);
  g.box(15, 22, 113, 21, 25, 119, C_CALCITE_TRIM);
  // Bronze lantern cage corners + solid 3x5x3 emissive_rune navigation crystal core
  g.box(16, 26, 114, 20, 34, 118, C_BRONZE);
  g.clearBox(16, 27, 115, 20, 32, 117);
  g.clearBox(17, 27, 114, 19, 32, 118);
  g.box(17, 27, 115, 19, 32, 117, 0x62f0dc, 'emissive_rune');
  g.box(15, 34, 113, 21, 36, 119, C_IRON);
  g.box(17, 37, 115, 19, 41, 117, C_BRONZE);

  // Standing Bronze Fog-Dispelling Braziers (front central pier + workshop porch flanks)
  const fogBraziers = [
    [65, 115],
    [80, 108],
    [107, 108],
  ];
  for (const [bx, bz] of fogBraziers) {
    g.box(bx - 2, FLOOR_Y, bz - 2, bx + 2, FLOOR_Y + 5, bz + 2, C_QUAY_DARK);
    g.box(bx - 2, FLOOR_Y + 6, bz - 2, bx + 2, FLOOR_Y + 8, bz + 2, C_BRONZE);
    g.box(bx - 1, FLOOR_Y + 7, bz - 1, bx + 1, FLOOR_Y + 9, bz + 1, 0xffcc66, 'emissive_glow');
  }

  // 10. Stepped Dark-Shingle Gable Roof (`y = PLATE_Y..84`) + Overhanging Slipway Hoist Gantry
  g.box(A, PLATE_Y, C, B, PLATE_Y + 1, DW, C_OAK_DARK);
  for (let bx = A + 4; bx <= B - 4; bx += 14) {
    g.box(bx, PLATE_Y - 2, C - 4, bx + 2, PLATE_Y + 1, DW + 4, C_OAK_WARM);
  }
  for (let tier = 0; tier < 16; tier += 1) {
    const ry = PLATE_Y + 2 + tier * 2;
    const insetX = Math.min(54, tier * 3 + Math.floor(tier * 0.5));
    const x0 = A - 4 + insetX;
    const x1 = B + 4 - insetX;
    const z0 = C - 4;
    const z1 = DW + 4;
    if (x0 <= x1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, tier % 2 === 0 ? C_SHINGLE_MID : C_SHINGLE_DARK);
      // Fill front & rear gable end masonry/timber triangles
      if (x0 + 4 <= x1 - 4) {
        g.box(x0 + 3, ry, C, x1 - 3, ry + 1, C + 3, C_OAK_MID);
        g.box(x0 + 3, ry, DW - 3, x1 - 3, ry + 1, DW, C_OAK_MID);
      }
    }
  }
  // Ridge beam & bronze finials (`y = 82..86`)
  g.box(CX - 3, 82, C - 5, CX + 3, 84, DW + 5, C_IRON);
  g.box(CX - 1, 84, C - 5, CX + 1, 87, C - 3, C_BRONZE);
  g.box(CX - 1, 84, DW + 3, CX + 1, 87, DW + 5, C_BRONZE);

  // Overhanging timber slipway hoist gantry beam (`x = 39..45, y = 52..57, z = DW..DW+12`)
  g.box(39, PLATE_Y, DW - 4, 45, PLATE_Y + 5, DW + 10, C_OAK_DARK);
  g.box(40, PLATE_Y + 5, DW + 2, 44, PLATE_Y + 7, DW + 12, C_IRON);
  // Diagonal timber knee-braces supporting gantry beam into front wall
  g.box(39, PLATE_Y - 6, DW, 41, PLATE_Y, DW + 5, C_OAK_WARM);
  g.box(43, PLATE_Y - 6, DW, 45, PLATE_Y, DW + 5, C_OAK_WARM);

  // Physically anchored hanging navigation lanterns under front & rear eaves (`emissive_glow` 2x3x2)
  const eaveLanterns = [
    [22, DW + 3],
    [62, DW + 3],
    [122, DW + 3],
    [42, C - 3],
  ];
  for (const [lx, lz] of eaveLanterns) {
    // Iron stem extends solidly up into roof tier at PLATE_Y + 2
    g.box(lx, 44, lz, lx + 1, PLATE_Y + 2, lz + 1, C_IRON);
    g.box(lx - 1, 44, lz - 1, lx + 2, 45, lz + 2, C_BRONZE);
    g.box(lx, 41, lz, lx + 1, 43, lz + 1, 0xffd578, 'emissive_glow');
    g.box(lx - 1, 40, lz - 1, lx + 2, 40, lz + 2, C_BRONZE);
  }

  // Banner mounting crossbars physically anchored to front & east walls
  for (const bx of [22, 62]) {
    g.box(bx - 3, 46, DW, bx + 3, 47, DW + 2, C_BRONZE);
  }
  for (const bz of [40, 80]) {
    g.box(B, 45, bz - 5, B + 3, 46, bz + 5, C_OAK_WARM);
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

  // 4 maritime guild banners & workshop weather-cloths (clothParts with tint, pin: 'top', amplitude, phase)
  const clothParts = [
    {
      id: 'boatyard_pennant_west',
      position: [wx(22), wy(38), wz(DW + 2.2)],
      size: [r3(6 * VS), r3(16 * VS)],
      rotation: [0, 0, 0],
      tint: 0x2c6e73,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.2,
    },
    {
      id: 'boatyard_pennant_mid',
      position: [wx(62), wy(38), wz(DW + 2.2)],
      size: [r3(6 * VS), r3(16 * VS)],
      rotation: [0, 0, 0],
      tint: 0xd49435,
      pin: 'top',
      amplitude: 0.05,
      phase: 1.7,
    },
    {
      id: 'workshop_eave_cloth_north',
      position: [wx(B + 2.8), wy(38.5), wz(40)],
      size: [r3(10 * VS), r3(13 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x525d69,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.9,
    },
    {
      id: 'workshop_eave_cloth_south',
      position: [wx(B + 2.8), wy(38.5), wz(80)],
      size: [r3(10 * VS), r3(13 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xaba18a,
      pin: 'top',
      amplitude: 0.04,
      phase: 2.3,
    },
  ];

  // Strict v2 waterLayout for dry-carved mooring slipway canal + forecourt oakum-soaking trough
  const waterLayout = {
    version: 2,
    pools: [
      {
        id: 'west_boatyard_slipway_basin',
        outlineXZ: [
          [wx(24), wz(22)],
          [wx(59.9), wz(22)],
          [wx(59.9), wz(120.9)],
          [wx(24), wz(120.9)],
        ],
        bottomY: wy(4.2),
        levelY: wy(10.2),
        rimY: wy(12.2),
        waveM: 0.024,
      },
      {
        id: 'east_oakum_soaking_basin',
        outlineXZ: [
          [wx(109), wz(109)],
          [wx(122.9), wz(109)],
          [wx(122.9), wz(117.9)],
          [wx(109), wz(117.9)],
        ],
        bottomY: wy(13.2),
        levelY: wy(16.8),
        rimY: wy(18.2),
        waveM: 0.01,
      },
    ],
    flows: [
      {
        id: 'slipway_aquifer_sluice_pour',
        kind: 'pour',
        source: [wx(42), wy(17.5), wz(23.5)],
        receiver: 'west_boatyard_slipway_basin',
        landingXZ: [wx(42), wz(26)],
        widthM: r3(2.4 * VS),
      },
      {
        id: 'oakum_trough_gutter_pour',
        kind: 'pour',
        source: [wx(116), wy(22.5), wz(110)],
        receiver: 'east_oakum_soaking_basin',
        landingXZ: [wx(116), wz(111.5)],
        widthM: r3(1.5 * VS),
      },
    ],
  };

  // Resolved kineticParts aligned to occupied bounds
  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(42), wy(8.5), wz(78)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(42), wy(40), wz(110)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(CX), wy(84), wz(60)],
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
      waterLayout,
      kineticParts: resolvedKineticParts,
    }
  );

  // Build 3 pivot-centered separable kinetic sub-meshes (localMinY === 0, zero double-offset)
  // 1. Flat-bottomed iron-prowed wooden river skiff moored in slipway
  const skiffGrid = new VoxelCraftGrid(18, 10, 36, { voxelSizeMeters: VS });
  // Flat hull bottom + flared oak gunwales
  skiffGrid.box(3, 0, 4, 14, 1, 31, C_OAK_DARK);
  skiffGrid.box(2, 2, 3, 15, 5, 32, C_OAK_MID);
  skiffGrid.clearBox(4, 2, 6, 13, 6, 29);
  // Iron-clad bow sheathing (matching Luping's journal lore)
  skiffGrid.box(4, 1, 32, 13, 5, 34, C_IRON);
  skiffGrid.box(6, 2, 34, 11, 5, 35, C_IRON);
  // Three wooden rowing thwarts + bow navigation lantern (emissive_glow 2x2x2)
  skiffGrid.box(3, 4, 10, 14, 4, 12, C_KEEL_PINE);
  skiffGrid.box(3, 4, 18, 14, 4, 20, C_KEEL_PINE);
  skiffGrid.box(3, 4, 26, 14, 4, 28, C_KEEL_PINE);
  skiffGrid.box(8, 5, 31, 9, 7, 32, C_BRONZE);
  skiffGrid.box(8, 7, 31, 9, 8, 32, 0xffd578, 'emissive_glow');

  const skiffNode = buildKineticSubNode(
    SKIFF_NODE,
    skiffGrid,
    [wx(42), wy(8.5), wz(78)],
    lodLevel
  );

  // 2. Overhanging slipway boat-hoist winch arm & iron lifting hook
  const winchGrid = new VoxelCraftGrid(8, 16, 8, { voxelSizeMeters: VS });
  winchGrid.box(3, 6, 3, 4, 15, 4, C_IRON);
  winchGrid.box(2, 4, 2, 5, 6, 5, C_BRONZE);
  winchGrid.box(3, 0, 2, 4, 3, 5, C_IRON);
  winchGrid.box(2, 0, 3, 5, 1, 4, C_IRON);

  const winchNode = buildKineticSubNode(
    WINCH_NODE,
    winchGrid,
    [wx(42), wy(40), wz(110)],
    lodLevel
  );

  // 3. Ridge draft & river-fog wind vane
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, C_IRON);
  vaneGrid.box(1, 6, 1, 10, 7, 2, C_BRONZE);
  vaneGrid.box(8, 5, 1, 11, 8, 2, C_GUILD_TEAL);
  vaneGrid.box(0, 6, 1, 2, 7, 2, C_BRONZE);

  const vaneNode = buildKineticSubNode(
    VANE_NODE,
    vaneGrid,
    [wx(CX), wy(84), wz(60)],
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
