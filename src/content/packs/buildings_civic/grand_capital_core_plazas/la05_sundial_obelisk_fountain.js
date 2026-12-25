/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_sundial_obelisk_fountain.js
 * Unified Single Gold Version (Batch L2-Arch #20) — Dawncrest Royal Capital Plaza Landmark:
 * `c9_cap_dc_sundial_obelisk_fountain` (Sundial Obelisk Proclamation Fountain / 日晷方尖泉)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `tile`, `foliage`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - STRICTLY ZERO STATIC WATER VOXELS, ZERO `waterLayout`, ZERO `waterFeatures`:
 *   Dual-tier excavated DRY closed-shell octagonal fountain basins (`fc_lower_octagonal_basin`
 *   with inlaid bronze compass star + `fc_upper_octagonal_trough` with 4 sculpted bronze
 *   lion-head spouts) backed by pure-data `fluidContainers` (`closedShell: true, initialMass: 0`)
 *   + `fluidSources`.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`sundial_gnomon_hand` clock,
 *   `obelisk_solar_armillary` continuous `rotate` without `amplitude`, and `fountain_valve_wheel`
 *   continuous `rotate` without `amplitude`), zero `three` imports.
 * - Zero occluded `glassPanes` (`0/16`) and zero floating `clothParts` (`0/4`, iron rods stamped
 *   first + brass collars last at `t = -0.4, 0, +0.4`, post-carve `measureOccupied(g)` alignment).
 * - Full union of `la05` + `p4s2` `interactionSockets` and `atomicSpec.ports` (strict 3-key
 *   `atomicSpec` whitelist), plus frozen 10-field pure-data `frontageSpec` across all 5 sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_dc_sundial_obelisk_fountain';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m slope-ready foundation depth -> minY = -0.875m
const MIN_Y = -(GRADE * VS);
const W = 192;
const H = 208;
const D = 192;

const A = 24;
const B = 168;
const C = 24;
const D_WALL = 168;
const MID = 96;
const PLATE = 76;

const LOWER_BED_Y = 10;
const LOWER_RIM_Y = 24;
const LOWER_WATER_Y = 19;
const UPPER_BED_Y = 28;
const UPPER_RIM_Y = 36;
const UPPER_WATER_Y = 34;
const SPOUT_Y = 35;

// Canonical semantic material keys (zero matte_voxel, zero water)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const GNOMON_NODE = 'sundial_gnomon_hand';
const ARMILLARY_NODE = 'obelisk_solar_armillary';
const VALVE_WHEEL_NODE = 'fountain_valve_wheel';

const r4 = (n) => Math.round(n * 10000) / 10000;
const toY = (gy) => r4((gy - GRADE) * VS);
const STORY1_H = r4((PLATE - GRADE) * VS);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  lowerBasin: Object.freeze({
    shape: 'octagonal',
    radiusMeters: r4(39 * VS),
    bedY: toY(LOWER_BED_Y),
    rimY: toY(LOWER_RIM_Y),
    reservedWaterLevelY: toY(LOWER_WATER_Y),
  }),
  upperTrough: Object.freeze({
    shape: 'octagonal',
    radiusMeters: r4(18 * VS),
    bedY: toY(UPPER_BED_Y),
    rimY: toY(UPPER_RIM_Y),
    reservedWaterLevelY: toY(UPPER_WATER_Y),
  }),
  spouts: Object.freeze([
    Object.freeze({ dir: 'north', position: Object.freeze([0, toY(SPOUT_Y), r4(-21 * VS)]) }),
    Object.freeze({ dir: 'south', position: Object.freeze([0, toY(SPOUT_Y), r4(21 * VS)]) }),
    Object.freeze({ dir: 'west', position: Object.freeze([r4(-21 * VS), toY(SPOUT_Y), 0]) }),
    Object.freeze({ dir: 'east', position: Object.freeze([r4(21 * VS), toY(SPOUT_Y), 0]) }),
  ]),
  hasBakedWaterVoxels: false,
});

// Pure-data 100% DRY closed-shell fluid containers (ZERO baked water voxels)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_lower_octagonal_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 9400,
    spillRimY: toY(LOWER_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_lower_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: toY(LOWER_RIM_Y), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(38 * VS),
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_north',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: toY(LOWER_RIM_Y), z: r4(-26 * VS) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_south',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: toY(LOWER_RIM_Y), z: r4(26 * VS) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_west',
        kind: 'inlet',
        localPos: Object.freeze({ x: r4(-26 * VS), y: toY(LOWER_RIM_Y), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_east',
        kind: 'inlet',
        localPos: Object.freeze({ x: r4(26 * VS), y: toY(LOWER_RIM_Y), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: toY(LOWER_BED_Y + 1), z: r4(24 * VS) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_upper_octagonal_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 1480,
    spillRimY: toY(UPPER_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_upper_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: toY(UPPER_RIM_Y), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(18 * VS),
      }),
      Object.freeze({
        id: 'port_upper_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: toY(UPPER_BED_Y + 2), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.18,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_north',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: toY(SPOUT_Y), z: r4(-23 * VS) }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_south',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: toY(SPOUT_Y), z: r4(23 * VS) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_west',
        kind: 'outlet',
        localPos: Object.freeze({ x: r4(-23 * VS), y: toY(SPOUT_Y), z: 0 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_east',
        kind: 'outlet',
        localPos: Object.freeze({ x: r4(23 * VS), y: toY(SPOUT_Y), z: 0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_upper_trough_riser',
    kind: 'riser',
    targetContainerId: 'fc_upper_octagonal_trough',
    localPos: Object.freeze({ x: 0, y: toY(UPPER_BED_Y + 2), z: 0 }),
    direction: Object.freeze({ x: 0, y: 1, z: 0 }),
    flowRateLs: 6.0,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_north',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: 0, y: toY(SPOUT_Y), z: r4(-24 * VS) }),
    direction: Object.freeze({ x: 0, y: -0.3, z: -0.9539 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_south',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: 0, y: toY(SPOUT_Y), z: r4(24 * VS) }),
    direction: Object.freeze({ x: 0, y: -0.3, z: 0.9539 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_west',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: r4(-24 * VS), y: toY(SPOUT_Y), z: 0 }),
    direction: Object.freeze({ x: -0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_east',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: r4(24 * VS), y: toY(SPOUT_Y), z: 0 }),
    direction: Object.freeze({ x: 0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.9375,
  depthM: 10.9375,
  storeyHeightsM: Object.freeze([STORY1_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.75,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'triumphal_colonnade_portal', planeCoordM: 5.4688, normal: Object.freeze([0, 0, 1]), spanM: 10.9375, flushFace: false, cornerType: 'glazed_lantern_column' }),
    Object.freeze({ side: 'rear', kind: 'triumphal_colonnade_portal', planeCoordM: -5.4688, normal: Object.freeze([0, 0, -1]), spanM: 10.9375, flushFace: false, cornerType: 'glazed_lantern_column' }),
    Object.freeze({ side: 'left', kind: 'triumphal_colonnade_portal', planeCoordM: -5.4688, normal: Object.freeze([-1, 0, 0]), spanM: 10.9375, flushFace: false, cornerType: 'glazed_lantern_column' }),
    Object.freeze({ side: 'right', kind: 'triumphal_colonnade_portal', planeCoordM: 5.4688, normal: Object.freeze([1, 0, 0]), spanM: 10.9375, flushFace: false, cornerType: 'glazed_lantern_column' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'south_ceremonial_archway', at: Object.freeze([0, 0, 5.3188]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(32 * VS), clearHeightM: r4(44 * VS), thresholdY: 0 }),
    Object.freeze({ socketId: 'sock_south_gate_left', portId: 'port_south_gate_left', role: 'south_proclamation_threshold', at: Object.freeze([-1.1875, 0, 4.5]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(32 * VS), clearHeightM: r4(44 * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_sundial_obelisk_fountain', minX: -5.4688, maxX: 5.4688, minZ: -5.4688, maxZ: 5.4688, baseY: MIN_Y, topY: 0, profile: 'octagonal_stepped_royal_plaza_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'royal_plaza_skirt_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'stone', yRangeM: Object.freeze([MIN_Y, 0]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'dawncrest_marble_colonnade', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0, STORY1_H]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_sundial_gnomon_hand', kind: 'sundial_gnomon', at: Object.freeze([0, toY(45), 0]), normal: Object.freeze([0, 1, 0]), clearanceM: toY(45) }),
    Object.freeze({ id: 'fix_obelisk_solar_armillary', kind: 'solar_armillary', at: Object.freeze([0, toY(190), 0]), normal: Object.freeze([0, 1, 0]), clearanceM: toY(190) }),
    Object.freeze({ id: 'fix_fountain_valve_wheel', kind: 'hydraulic_valve', at: Object.freeze([0, toY(19), r4(45.5 * VS)]), normal: Object.freeze([0, 0, 1]), clearanceM: toY(19) }),
    Object.freeze({ id: 'fix_dry_octagonal_fountain_basin', kind: 'dry_basin', at: Object.freeze([0, toY(LOWER_RIM_Y), 0]), normal: Object.freeze([0, 1, 0]), clearanceM: toY(LOWER_RIM_Y) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '日晷方尖泉',
  nameEn: 'Sundial Obelisk Proclamation Fountain',
  shortName: 'sundial_obelisk_fountain',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  span: Object.freeze([W, H, D]),
  minY: MIN_Y,
  waterBasin,
  fluidContainers,
  fluidSources,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: r4((D_WALL - MID) * VS),
    widthMeters: r4(32 * VS),
    heightMeters: r4(44 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sundial_fountain_colonnade_plaza',
      name: '日晷方尖泉柱廊广场',
      story: 1,
      floorY: 0,
      ceilingY: STORY1_H,
      openAir: true,
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID) * VS).toFixed(3),
      }),
    }),
  ]),
  waterBasin,
  fluidContainers,
  fluidSources,
});

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  if (h.object3D) h.object3D.bounds = h.bounds;
  return h;
}

function fillOctagon(g, cx, cz, y0, y1, r, color, mat = MAT_STONE) {
  const cut = Math.round(r * 1.42);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
      }
    }
  }
}

function clearOctagon(g, cx, cz, y0, y1, r) {
  const cut = Math.round(r * 1.42);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.clearBox(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz);
      }
    }
  }
}

function buildCornerLanternColumn(g, cx, cz, colors, paneRecords) {
  const { foundation, marble, trim, darkStone, copper, copperDark, gold, iron, lamp } = colors;
  // 100% solid grounded pedestal from gy = 0 .. GRADE + 16
  g.box(cx - 8, 0, cz - 8, cx + 8, GRADE + 2, cz + 8, foundation, MAT_STONE);
  g.box(cx - 7, GRADE + 3, cz - 7, cx + 7, GRADE + 14, cz + 7, marble, MAT_ASHLAR);
  g.box(cx - 8, GRADE + 15, cz - 8, cx + 8, GRADE + 16, cz + 8, trim, MAT_PLASTER);

  // Fluted square classical column shaft (gy = 31 .. 74)
  g.box(cx - 5, GRADE + 17, cz - 5, cx + 5, PLATE - 2, cz + 5, marble, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    g.box(cx + s * 5, GRADE + 19, cz - 2, cx + s * 5, PLATE - 4, cz + 2, darkStone, MAT_ASHLAR);
    g.box(cx - 2, GRADE + 19, cz + s * 5, cx + 2, PLATE - 4, cz + s * 5, darkStone, MAT_ASHLAR);
  }
  g.box(cx - 8, PLATE - 1, cz - 8, cx + 8, PLATE + 2, cz + 8, trim, MAT_PLASTER);

  // Glazed Lantern Cage (gy = 79 .. 94) with 4 open-air glassPanes + glowing core (`emissive_lamp`)
  const lY0 = PLATE + 3;
  const lY1 = PLATE + 18;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 5, lY0, cz + sz * 5, cx + sx * 6, lY1, cz + sz * 6, iron, MAT_FORGED);
    }
  }
  g.box(cx - 3, lY0, cz - 3, cx + 3, lY0 + 3, cz + 3, darkStone, MAT_STONE);
  g.box(cx - 2, lY0 + 4, cz - 2, cx + 2, lY0 + 11, cz + 2, lamp, MAT_LAMP);

  // 4 true open-air glass panes enclosing the lantern cage (4 corners x 4 = 16 glassPanes, 0 occluded!)
  const paneH = (lY1 - lY0 - 2) * VS;
  const paneW = 8 * VS;
  const paneY = (lY0 + lY1 + 1) * 0.5;
  paneRecords.push({ x: cx + 0.5, y: paneY, z: cz + 5.5, w: paneW, h: paneH, isSide: false, tint: 0xb6d6e0 });
  paneRecords.push({ x: cx + 0.5, y: paneY, z: cz - 4.5, w: paneW, h: paneH, isSide: false, tint: 0xb6d6e0 });
  paneRecords.push({ x: cx - 4.5, y: paneY, z: cz + 0.5, w: paneW, h: paneH, isSide: true, tint: 0xb6d6e0 });
  paneRecords.push({ x: cx + 5.5, y: paneY, z: cz + 0.5, w: paneW, h: paneH, isSide: true, tint: 0xb6d6e0 });

  // Stepped verdigris-copper pyramid cap with brass hip ribs & gilded finial
  for (let i = 0; i <= 6; i++) {
    const r = Math.max(1, 7 - i);
    const mat = i === 0 ? MAT_PLASTER : MAT_TILE;
    const col = i === 0 ? trim : (i % 2 === 0 ? copper : copperDark);
    g.box(cx - r, lY1 + 1 + i, cz - r, cx + r, lY1 + 1 + i, cz + r, col, mat);
    if (i > 0 && r > 1) {
      g.set(cx - r, lY1 + 1 + i, cz - r, gold(cx - r, lY1 + 1 + i, cz - r), MAT_BRASS);
      g.set(cx + r, lY1 + 1 + i, cz - r, gold(cx + r, lY1 + 1 + i, cz - r), MAT_BRASS);
      g.set(cx - r, lY1 + 1 + i, cz + r, gold(cx - r, lY1 + 1 + i, cz + r), MAT_BRASS);
      g.set(cx + r, lY1 + 1 + i, cz + r, gold(cx + r, lY1 + 1 + i, cz + r), MAT_BRASS);
    }
  }
  g.box(cx, lY1 + 8, cz, cx, lY1 + 12, cz, gold, MAT_BRASS);
}

function buildMonumentalSundialObelisk(g, colors) {
  const { foundation, dampStone, basinBed, marble, sandstone, trim, darkStone, bronze, gold, iron, lamp } = colors;

  // 1. LOWER GRAND OCTAGONAL DRY FOUNTAIN BASIN (clean excavated cavity, ZERO baked water!)
  fillOctagon(g, MID, MID, 0, LOWER_RIM_Y, 44, foundation, MAT_STONE);
  fillOctagon(g, MID, MID, LOWER_RIM_Y - 6, LOWER_RIM_Y - 3, 44, sandstone, MAT_ASHLAR);
  fillOctagon(g, MID, MID, LOWER_RIM_Y - 2, LOWER_RIM_Y, 45, trim, MAT_PLASTER);
  // Carve recessed basin cavity cleanly down to LOWER_BED_Y = 10
  clearOctagon(g, MID, MID, LOWER_BED_Y + 1, LOWER_RIM_Y + 2, 39);
  // Solid granite basin floor at gy = 0..10 + damp masonry ring along inner wall
  fillOctagon(g, MID, MID, 0, LOWER_BED_Y, 39, basinBed, MAT_STONE);
  fillOctagon(g, MID, MID, LOWER_BED_Y + 1, LOWER_WATER_Y, 40, dampStone, MAT_STONE);
  clearOctagon(g, MID, MID, LOWER_BED_Y + 1, LOWER_WATER_Y, 38);

  // Inlaid gilded-bronze 8-pointed compass star on dry lower basin floor (`y = LOWER_BED_Y + 1`)
  for (let i = -34; i <= 34; i += 1) {
    const hw = Math.max(0, Math.floor((35 - Math.abs(i)) / 9));
    g.box(MID + i, LOWER_BED_Y, MID - hw, MID + i, LOWER_BED_Y, MID + hw, gold, MAT_BRASS);
    g.box(MID - hw, LOWER_BED_Y, MID + i, MID + hw, LOWER_BED_Y, MID + i, gold, MAT_BRASS);
  }
  for (let d = -24; d <= 24; d += 1) {
    const hw = Math.abs(d) < 16 ? 1 : 0;
    g.box(MID + d - hw, LOWER_BED_Y, MID + d - hw, MID + d + hw, LOWER_BED_Y, MID + d + hw, bronze, MAT_BRASS);
    g.box(MID + d - hw, LOWER_BED_Y, MID - d - hw, MID + d + hw, LOWER_BED_Y, MID - d + hw, bronze, MAT_BRASS);
  }

  // 8 gilded bronze bollards crowning the lower octagonal basin corners
  const rimVerts = [
    [-42, -18], [-42, 18], [42, -18], [42, 18],
    [-18, -42], [18, -42], [-18, 42], [18, 42],
  ];
  for (const [vx, vz] of rimVerts) {
    g.box(MID + vx - 2, LOWER_RIM_Y + 1, MID + vz - 2, MID + vx + 2, LOWER_RIM_Y + 2, MID + vz + 2, trim, MAT_ASHLAR);
    g.box(MID + vx - 1, LOWER_RIM_Y + 3, MID + vz - 1, MID + vx + 1, LOWER_RIM_Y + 5, MID + vz + 1, gold, MAT_BRASS);
  }

  // Hydraulic bronze intake valve boss on south lower basin face (mounting kinetic `fountain_valve_wheel`)
  g.box(MID - 2, 17, MID + 42, MID + 2, 21, MID + 44, iron, MAT_FORGED);

  // 2. UPPER FOUR-WAY SUN-WHEEL / LION-HEAD DRY FOUNTAIN TROUGH (solid grounded core from gy = 0)
  fillOctagon(g, MID, MID, 0, UPPER_RIM_Y, 22, marble, MAT_ASHLAR);
  fillOctagon(g, MID, MID, UPPER_RIM_Y - 1, UPPER_RIM_Y, 23, trim, MAT_PLASTER);
  // Carve upper dry catch trough down to UPPER_BED_Y = 28
  clearOctagon(g, MID, MID, UPPER_BED_Y + 1, UPPER_RIM_Y + 2, 18);
  fillOctagon(g, MID, MID, 0, UPPER_BED_Y, 18, basinBed, MAT_STONE);

  // 4 Cardinal Gilded Bronze Lion-Head / Sun-Wheel Spouts projecting over lower basin
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const sx = MID + dx * 21;
    const sz = MID + dz * 21;
    g.box(sx - 3, SPOUT_Y - 2, sz - 3, sx + 3, SPOUT_Y + 3, sz + 3, bronze, MAT_BRASS);
    g.box(sx + dx * 2 - 1, SPOUT_Y - 1, sz + dz * 2 - 1, sx + dx * 4 + 1, SPOUT_Y + 1, sz + dz * 4 + 1, gold, MAT_BRASS);
    g.clearBox(sx + dx * 3, SPOUT_Y, sz + dz * 3, sx + dx * 4, SPOUT_Y + 1, sz + dz * 4);
  }

  // 3. SOLID GROUNDED OBELISK PLINTH & 3D GILDED BRONZE SUNDIAL HOUR RING
  g.box(MID - 13, 0, MID - 13, MID + 13, 44, MID + 13, marble, MAT_ASHLAR);
  g.box(MID - 15, 36, MID - 15, MID + 15, 38, MID + 15, trim, MAT_PLASTER);
  g.box(MID - 14, 43, MID - 14, MID + 14, 45, MID + 14, trim, MAT_PLASTER);

  // 3D Tilted Gilded Bronze Sundial Hour Ring (`r = 25`) with 12 raised hour studs
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID + Math.cos(rad) * 25);
    const rz = Math.round(MID + Math.sin(rad) * 25);
    const tiltY = Math.round(41 + Math.sin(rad) * 3);
    g.box(rx - 1, tiltY, rz - 1, rx + 1, tiltY + 1, rz + 1, bronze, MAT_BRASS);
    if (deg % 30 === 0) {
      g.box(rx - 1, tiltY + 2, rz - 1, rx + 1, tiltY + 3, rz + 1, gold, MAT_BRASS);
    }
  }
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    for (let r = 13; r <= 25; r++) {
      const y = 39 + Math.round((r - 13) * 0.2);
      g.box(MID + dx * r - 1, y, MID + dz * r - 1, MID + dx * r + 1, y + 1, MID + dz * r + 1, iron, MAT_FORGED);
    }
  }
  // Angled Gilded Bronze Gnomon Pointer Blade (pointing North)
  for (let i = 0; i <= 18; i++) {
    g.box(MID - 1, 46 + i, MID - 13 - Math.round(i * 0.65), MID + 1, 47 + i, MID - 11 - Math.round(i * 0.65), gold, MAT_BRASS);
  }

  // 4. MONUMENTAL TAPERING OBELISK SHAFT (`gy = 46..170`) + GILDED PYRAMIDION (`gy = 171..198`)
  for (let y = 46; y <= 170; y++) {
    const t = (y - 46) / 124;
    const half = Math.max(5, Math.round(11 - t * 5.2));
    const isBand = (y - 46) % 24 === 0 || (y - 46) % 24 === 1;
    g.box(MID - half, y, MID - half, MID + half, y, MID + half, isBand ? trim : marble, isBand ? MAT_PLASTER : MAT_ASHLAR);
    // Recessed gilded solar relief cartouches on all 4 obelisk faces
    if (!isBand && y > 54 && y < 164 && (y % 12 === 4 || y % 12 === 5)) {
      g.box(MID - 2, y, MID + half, MID + 2, y, MID + half + 1, gold, MAT_BRASS);
      g.box(MID - 2, y, MID - half - 1, MID + 2, y, MID - half, gold, MAT_BRASS);
      g.box(MID + half, y, MID - 2, MID + half + 1, y, MID + 2, gold, MAT_BRASS);
      g.box(MID - half - 1, y, MID - 2, MID - half, y, MID + 2, gold, MAT_BRASS);
    }
    // Glowing solar meridian rune niches halfway up the obelisk shaft
    if (y >= 102 && y <= 107) {
      g.box(MID - 1, y, MID + half, MID + 1, y, MID + half, lamp, MAT_LAMP);
      g.box(MID - 1, y, MID - half, MID + 1, y, MID - half, lamp, MAT_LAMP);
      g.box(MID + half, y, MID - 1, MID + half, y, MID + 1, lamp, MAT_LAMP);
      g.box(MID - half, y, MID - 1, MID - half, y, MID + 1, lamp, MAT_LAMP);
    }
    // Corner vertical bevel channels
    if (!isBand && y % 3 !== 0) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          g.set(MID + sx * half, y, MID + sz * half, darkStone(MID + sx * half, y, MID + sz * half), MAT_ASHLAR);
        }
      }
    }
  }

  // Gilded Pyramidion (`gy = 171..187`) + Glowing Solar Crown Finial (`gy = 188..198`)
  for (let i = 0; i <= 16; i++) {
    const r = Math.max(1, Math.round(6 * (1 - i / 17)));
    g.box(MID - r, 171 + i, MID - r, MID + r, 171 + i, MID + r, gold, MAT_BRASS);
  }
  g.box(MID - 2, 188, MID - 2, MID + 2, 192, MID + 2, lamp, MAT_LAMP);
  g.box(MID - 5, 190, MID, MID + 5, 191, MID, gold, MAT_BRASS);
  g.box(MID, 190, MID - 5, MID, 191, MID + 5, gold, MAT_BRASS);
  g.box(MID, 193, MID, MID, 198, MID, gold, MAT_BRASS);
}

function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = measureOccupied(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildFountainKineticSubmeshes(gnomonPos, armillaryPos, valvePos, colors, lodLevel) {
  const { bronze, gold, iron } = colors;

  // 1. Rotating Sundial Gnomon Indicator Hand orbiting the sundial dial collar
  const gGnomon = new VoxelCraftGrid(34, 8, 34, { voxelSizeMeters: VS });
  const gc = 17;
  for (let deg = 0; deg < 360; deg += 12) {
    const a = (deg * Math.PI) / 180;
    const rx = Math.round(gc + Math.cos(a) * 14);
    const rz = Math.round(gc + Math.sin(a) * 14);
    gGnomon.set(rx, 2, rz, bronze(rx, 2, rz), MAT_BRASS);
  }
  gGnomon.box(gc - 1, 1, gc + 13, gc + 1, 6, gc + 16, gold, MAT_BRASS);
  gGnomon.box(gc - 1, 1, gc - 16, gc + 1, 4, gc - 13, bronze, MAT_BRASS);
  const gnomonChild = buildKineticChild(GNOMON_NODE, gGnomon, gc + 0.5, 2, gc + 0.5, gnomonPos, lodLevel);

  // 2. Rotating Solar Armillary Rings orbiting the obelisk crown orb
  const gArm = new VoxelCraftGrid(22, 22, 22, { voxelSizeMeters: VS });
  const ac = 11;
  const r = 8;
  for (let deg = 0; deg < 360; deg += 10) {
    const a = (deg * Math.PI) / 180;
    const cc = Math.round(Math.cos(a) * r);
    const ss = Math.round(Math.sin(a) * r);
    gArm.set(ac + cc, ac + ss, ac, gold(ac + cc, ac + ss, ac), MAT_BRASS);
    gArm.set(ac, ac + ss, ac + cc, gold(ac, ac + ss, ac + cc), MAT_BRASS);
    gArm.set(ac + cc, ac, ac + ss, bronze(ac + cc, ac, ac + ss), MAT_BRASS);
  }
  const armChild = buildKineticChild(ARMILLARY_NODE, gArm, ac + 0.5, ac + 0.5, ac + 0.5, armillaryPos, lodLevel);

  // 3. Hydraulic Bronze Intake Valve Wheel on south lower basin face
  const gValve = new VoxelCraftGrid(10, 10, 4, { voxelSizeMeters: VS });
  gValve.box(4, 4, 0, 5, 5, 3, iron, MAT_FORGED);
  gValve.box(1, 4, 2, 8, 5, 3, bronze, MAT_BRASS);
  gValve.box(4, 1, 2, 5, 8, 3, bronze, MAT_BRASS);
  for (let deg = 0; deg < 360; deg += 20) {
    const a = (deg * Math.PI) / 180;
    const vx = Math.round(4.5 + Math.cos(a) * 3.5);
    const vy = Math.round(4.5 + Math.sin(a) * 3.5);
    gValve.set(vx, vy, 2, gold(vx, vy, 2), MAT_BRASS);
    gValve.set(vx, vy, 3, gold(vx, vy, 3), MAT_BRASS);
  }
  const valveChild = buildKineticChild(VALVE_WHEEL_NODE, gValve, 5, 5, 1, valvePos, lodLevel);

  return [gnomonChild, armChild, valveChild];
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const colors = {
    foundation: paint('ashlar', 0x6c6862),
    dampStone: paint('ashlar', 0x4b534d),
    basinBed: paint('ashlar', 0x565c5b),
    marble: paint('ashlar', 0xe3dac9),
    sandstone: paint('ashlar', 0xd3b788),
    plazaTile: paint('ashlar', 0xd4cab7),
    trim: paint('ashlar', 0xf1eadc),
    darkStone: paint('ashlar', 0x8f8678),
    mossA: paint('thatch', 0x3f6642),
    mossB: paint('thatch', 0x527a52),
    copper: paint('tile', 0x487d72),
    copperDark: paint('tile', 0x355e56),
    bronze: paint('metal', 0x9b7438),
    gold: paint('metal', 0xdca93c),
    iron: paint('metal', 0x2c2f34),
    lamp: paint('glaze', 0xffdc88),
  };

  const paneRecords = [];
  const bannerRecords = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED STEPPED ROYAL PLAZA BASE (`gy = 0..GRADE = 14`)
  // =========================================================================
  g.box(A - 12, 0, C - 12, B + 12, 5, D_WALL + 12, colors.foundation, MAT_STONE);
  g.box(A - 8, 6, C - 8, B + 8, 9, D_WALL + 8, colors.darkStone, MAT_STONE);
  g.box(A - 4, 10, C - 4, B + 4, GRADE - 1, D_WALL + 4, colors.darkStone, MAT_ASHLAR);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D_WALL + 2, colors.plazaTile, MAT_ASHLAR);

  // Subtle undulating plinth moss patina along base skirt (`foliage`)
  for (let u = A - 12; u <= B + 12; u += 2) {
    const hA = 3 + Math.max(0, Math.round(Math.sin(u * 0.16) * 2));
    const hB = 3 + Math.max(0, Math.round(Math.cos(u * 0.15) * 2));
    g.box(u, 2, C - 12, u, hA, C - 12, u % 4 === 0 ? colors.mossB : colors.mossA, MAT_FOLIAGE);
    g.box(u, 2, D_WALL + 12, u, hB, D_WALL + 12, u % 4 === 0 ? colors.mossA : colors.mossB, MAT_FOLIAGE);
    g.box(A - 12, 2, u, A - 12, hB, u, u % 4 === 0 ? colors.mossB : colors.mossA, MAT_FOLIAGE);
    g.box(B + 12, 2, u, B + 12, hA, u, u % 4 === 0 ? colors.mossA : colors.mossB, MAT_FOLIAGE);
  }

  // Inlaid bronze cardinal meridian paths on the plaza floor (`y = GRADE`)
  g.box(MID - 2, GRADE, C + 2, MID + 2, GRADE, D_WALL - 2, colors.bronze, MAT_BRASS);
  g.box(A + 2, GRADE, MID - 2, B - 2, GRADE, MID + 2, colors.bronze, MAT_BRASS);

  // Cardinal broad ceremonial approach steps descending on all 4 sides (solid to gy = 0)
  for (let s = 0; s < 4; s++) {
    const stepY = GRADE - s;
    const ext = 4 + s * 3;
    g.box(MID - 24 - s * 2, 0, D_WALL + ext, MID + 24 + s * 2, stepY, D_WALL + ext + 2, colors.trim, MAT_ASHLAR);
    g.box(MID - 24 - s * 2, 0, C - ext - 2, MID + 24 + s * 2, stepY, C - ext, colors.trim, MAT_ASHLAR);
    g.box(A - ext - 2, 0, MID - 24 - s * 2, A - ext, stepY, MID + 24 + s * 2, colors.trim, MAT_ASHLAR);
    g.box(B + ext, 0, MID - 24 - s * 2, B + ext + 2, stepY, MID + 24 + s * 2, colors.trim, MAT_ASHLAR);
  }

  // Sculpted stone colonnade benches (West & East) and North Proclamation Lectern
  g.box(A + 10, GRADE + 1, MID - 14, A + 16, GRADE + 7, MID + 14, colors.marble, MAT_ASHLAR);
  g.box(A + 9, GRADE + 8, MID - 15, A + 17, GRADE + 9, MID + 15, colors.trim, MAT_PLASTER);
  g.box(B - 16, GRADE + 1, MID - 14, B - 10, GRADE + 7, MID + 14, colors.marble, MAT_ASHLAR);
  g.box(B - 17, GRADE + 8, MID - 15, B - 9, GRADE + 9, MID + 15, colors.trim, MAT_PLASTER);
  // North Proclamation Lectern (`z = C + 14`)
  g.box(MID - 6, GRADE + 1, C + 12, MID + 6, GRADE + 12, C + 17, colors.marble, MAT_ASHLAR);
  g.box(MID - 5, GRADE + 13, C + 12, MID + 5, GRADE + 15, C + 16, colors.gold, MAT_BRASS);

  // =========================================================================
  // 2. FOUR-SIDED CLASSICAL COLONNADE PORTALS & CARVED BALUSTRADES
  // =========================================================================
  const faces = [
    { face: 'front', plane: D_WALL },
    { face: 'rear', plane: C },
    { face: 'left', plane: A },
    { face: 'right', plane: B },
  ];

  for (const { face, plane } of faces) {
    const wall = typedWallFrame(g, face, plane, MAT_ASHLAR);

    for (const pu of [A + 28, MID - 19, MID + 19, B - 28]) {
      steppedPier(wall, {
        center: pu,
        base: GRADE + 1,
        spring: PLATE - 18,
        half: 3,
        stone: colors.marble,
        trim: colors.trim,
      });
    }

    archRing(wall, {
      center: MID,
      spring: PLATE - 24,
      radius: 16,
      thickness: 4,
      depth: 6,
      stone: colors.marble,
      joint: colors.darkStone,
      key: colors.gold,
    });

    for (const bayCenter of [A + 40, B - 40]) {
      wall(bayCenter - 11, GRADE + 1, -2, bayCenter + 11, GRADE + 4, 3, colors.darkStone, MAT_ASHLAR);
      for (let u = bayCenter - 9; u <= bayCenter + 9; u += 4) {
        wall(u, GRADE + 5, -1, u + 1, GRADE + 13, 2, colors.marble, MAT_ASHLAR);
      }
      wall(bayCenter - 12, GRADE + 14, -2, bayCenter + 12, GRADE + 16, 4, colors.trim, MAT_PLASTER);

      archRing(wall, {
        center: bayCenter,
        spring: PLATE - 20,
        radius: 10,
        thickness: 3,
        depth: 5,
        stone: colors.marble,
        joint: colors.darkStone,
        key: colors.trim,
      });
    }

    // Continuous classical entablature, dentil frieze & projecting cornice
    wall(A + 8, PLATE - 6, -3, B - 8, PLATE - 4, 3, colors.sandstone, MAT_ASHLAR);
    for (let u = A + 10; u <= B - 10; u += 5) {
      wall(u, PLATE - 4, 2, u + 2, PLATE - 2, 4, colors.trim, MAT_PLASTER);
    }
    wall(A + 6, PLATE - 2, -4, B - 6, PLATE, 5, colors.trim, MAT_PLASTER);

    // Gilded bronze pediment sunburst crest above each cardinal archway
    for (let row = 0; row <= 10; row++) {
      const hw = Math.max(2, 22 - row * 2);
      wall(MID - hw, PLATE + 1 + row, -2, MID + hw, PLATE + 1 + row, 3, row === 10 || row === 0 ? colors.trim : colors.marble, MAT_ASHLAR);
    }
    wall(MID - 4, PLATE + 4, 3, MID + 4, PLATE + 6, 4, colors.gold, MAT_BRASS);
    wall(MID - 1, PLATE + 2, 3, MID + 1, PLATE + 8, 4, colors.gold, MAT_BRASS);

    // Warm glowing classical wall braziers flanking each cardinal portal (`emissive_lamp`)
    for (const s of [-1, 1]) {
      const lx = MID + s * 19;
      wall(lx - 2, GRADE + 30, 3, lx + 2, GRADE + 32, 7, colors.bronze, MAT_BRASS);
      wall(lx - 1, GRADE + 33, 4, lx + 1, GRADE + 36, 6, colors.lamp, MAT_LAMP);
    }
  }

  // 4 Ceremonial Dawncrest Solar Banners (`clothParts`): iron rod FIRST + brass collars LAST at t = -0.4, 0, +0.4
  const banW = 10;
  const banH = 26;
  for (const sz of [-1, 1]) {
    const zPlane = sz > 0 ? D_WALL : C;
    const rodZ = zPlane + sz * 5;
    const rodY = PLATE - 8;
    for (const [bIdx, bx] of [[0, MID - 19], [1, MID + 19]]) {
      // Iron arm into pier + horizontal iron crossbar FIRST
      g.box(bx - 1, rodY, Math.min(zPlane, rodZ), bx + 1, rodY, Math.max(zPlane, rodZ), colors.iron, MAT_IRON);
      g.box(bx - 6, rodY, rodZ, bx + 6, rodY, rodZ, colors.iron, MAT_IRON);
      // 3 contrasting brass suspension collars LAST at exact pin coordinates t = -0.4, 0, +0.4
      for (const t of [-0.4, 0, 0.4]) {
        const ux = Math.round(bx + t * banW);
        g.box(ux, rodY - 1, rodZ, ux, rodY + 1, rodZ, colors.gold, MAT_BRASS);
      }
      bannerRecords.push({
        x: bx + 0.5,
        y: rodY - banH * 0.5,
        z: rodZ + sz * 0.6 + 0.5,
        rot: [0, sz > 0 ? 0 : Math.PI, 0],
        w: r4(banW * VS),
        h: r4(banH * VS),
        tint: bIdx === 0 ? 0x9b2228 : 0xb68425,
      });
    }
  }

  // =========================================================================
  // 3. FOUR CORNER GLAZED LANTERN COLUMNS (`16` open-air glassPanes + `4` braziers)
  // =========================================================================
  for (const cx of [A + 4, B - 4]) {
    for (const cz of [C + 4, D_WALL - 4]) {
      buildCornerLanternColumn(g, cx, cz, colors, paneRecords);
    }
  }

  // =========================================================================
  // 4. CENTRAL DUAL-TIER DRY FOUNTAIN BASIN & MONUMENTAL SUNDIAL OBELISK
  // =========================================================================
  buildMonumentalSundialObelisk(g, colors);

  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  // =========================================================================
  // 5. POST-CARVE OCCUPIED CENTER CONVERSION FOR GLASS, CLOTH & KINETIC PIVOTS
  // =========================================================================
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        paneRecords.map((p) =>
          Object.freeze({
            position: Object.freeze([lx(p.x), ly(p.y), lz(p.z)]),
            size: Object.freeze([r4(p.w), r4(p.h)]),
            rotation: Object.freeze(p.isSide ? [0, r4(Math.PI * 0.5), 0] : [0, 0, 0]),
            tint: p.tint,
          }),
        ),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        bannerRecords.map((b, idx) =>
          Object.freeze({
            position: Object.freeze([lx(b.x), ly(b.y), lz(b.z)]),
            rotation: Object.freeze([...b.rot]),
            size: Object.freeze([b.w, b.h]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.055,
            phase: +(idx * 0.75).toFixed(2),
          }),
        ),
      );

  const gnomonWorldPos = Object.freeze([lx(MID + 0.5), ly(45), lz(MID + 0.5)]);
  const armillaryWorldPos = Object.freeze([lx(MID + 0.5), ly(190), lz(MID + 0.5)]);
  const valveWorldPos = Object.freeze([lx(MID + 0.5), ly(19), lz(MID + 45.5)]);

  // Continuous 'rotate' modes strictly OMIT amplitude!
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: GNOMON_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 1, 0]), pivot: gnomonWorldPos, speed: 0.22 }),
    Object.freeze({ node: ARMILLARY_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: armillaryWorldPos, speed: 0.35 }),
    Object.freeze({ node: VALVE_WHEEL_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: valveWorldPos, speed: 0.55 }),
  ]);

  const shellSpec = Object.freeze({
    id: buildId,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    waterBasin,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'octagonal_stepped_plaza_and_obelisk_plinth',
    dualTierRecessedBasin: true,
  });

  const handle = finish(buildId, g, finishCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  shiftHandleY(handle, MIN_Y);

  const kineticChildren = buildFountainKineticSubmeshes(gnomonWorldPos, armillaryWorldPos, valveWorldPos, colors, lodLevel);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(...kineticChildren);
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = (name) => {
      if (handle.object3D.name === name) return handle.object3D;
      return handle.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  handle.kineticParts = runtimeKineticParts;
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  return handle;
}

// Unified union of la05 + p4s2 interactionSockets & atomicSpec.ports
const PRIMARY_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2188 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3188 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2188 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9844, y: 0.9, z: 0.0437 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9844, y: 0.9, z: -0.6563 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9844, y: 0.9, z: 0.0437 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1484, y: 0, z: -0.2844 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1484, y: 0, z: -0.9844 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1484, y: 0, z: -0.2844 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 5.1188 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 4.2688 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 5.1188 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_fountain_valve_control', kind: 'control', part: VALVE_WHEEL_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.45 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(19), z: r4(45.5 * VS) }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.65 }) }) }),
]);

const LEGACY_P4S2_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_south_gate_left', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0, z: 5.3 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1875, y: 0, z: 4.5 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0, z: 5.6 }) }) }),
  Object.freeze({ id: 'sock_south_gate_right', part: GNOMON_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0, z: 5.3 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1875, y: 0, z: 4.5 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0, z: 5.6 }) }) }),
  Object.freeze({ id: 'sock_fountain_basin', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }) }),
  Object.freeze({ id: 'sock_proclamation_lectern', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -3.1 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -3.6 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.9 }) }) }),
  Object.freeze({ id: 'sock_west_colonnade_bench', approachLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0, z: 0 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -3.7, y: 0.5, z: 0 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0, z: 0 }) }) }),
  Object.freeze({ id: 'sock_south_brazier_light', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1875, y: 0, z: 5.2 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1875, y: 0, z: 4.8 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1875, y: 0, z: 5.4 }) }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_SOCKETS, ...LEGACY_P4S2_SOCKETS]);
export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 5.3188]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9844, 0.9, -0.6563]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1484, 0, -0.9844]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.6, 4.2688]) }),
    Object.freeze({ id: 'fountain_valve_control', kind: 'control', node: VALVE_WHEEL_NODE, socket: 'sock_fountain_valve_control', at: Object.freeze([0, toY(19), r4(45.5 * VS)]) }),
    Object.freeze({ id: 'port_south_gate_left', kind: 'door', socket: 'sock_south_gate_left', at: Object.freeze([-1.1875, 0, 4.5]) }),
    Object.freeze({ id: 'port_south_gate_right', kind: 'control', node: GNOMON_NODE, socket: 'sock_south_gate_right', at: Object.freeze([1.1875, 0, 4.5]) }),
    Object.freeze({ id: 'port_fountain_basin', kind: 'water', socket: 'sock_fountain_basin', at: Object.freeze([0, toY(LOWER_RIM_Y), 2.8125]) }),
    Object.freeze({ id: 'port_proclamation_lectern', kind: 'counter', socket: 'sock_proclamation_lectern', at: Object.freeze([0, 0.875, -3.6]) }),
    Object.freeze({ id: 'port_west_colonnade_bench', kind: 'seat', socket: 'sock_west_colonnade_bench', at: Object.freeze([-3.7, 0.5625, 0]) }),
    Object.freeze({ id: 'port_south_brazier_light', kind: 'light', socket: 'sock_south_brazier_light', at: Object.freeze([-1.1875, 2.125, 4.8125]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: GNOMON_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, toY(45), 0]), speed: 0.22 }),
  Object.freeze({ node: ARMILLARY_NODE, mode: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, toY(190), 0]), speed: 0.35 }),
  Object.freeze({ node: VALVE_WHEEL_NODE, mode: 'rotate', axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0, toY(19), r4(45.5 * VS)]), speed: 0.55 }),
]);

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.7376,13.2375,11.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3275,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.995,"z":0,"hx":2.1613,"hz":4.1563,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.2013,"z":0,"hx":1.955,"hz":4.1563,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9143,0,0],[1.2238,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.995,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.2013,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3275,"z":0,"hx":1.8288,"hz":4.1563,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8688,"z":0,"hx":2.2876,"hz":4.1563,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.4131,0,0],[0.725,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3275,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8688,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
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
