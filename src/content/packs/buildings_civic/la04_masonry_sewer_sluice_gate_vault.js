/**
 * @file src/content/packs/buildings_civic/la04_masonry_sewer_sluice_gate_vault.js
 * Unified Gold-Standard Mastercraft Module - `c5_civ_masonry_sewer_sluice_gate_vault` (砖石下水道水闸拱库).
 *
 * V3 Mastercraft 2-story hydraulic masonry vault house at 1/16m lattice (`GRADE = 14`, `minY = -0.875m`):
 * - 100% canonical semantic materials (0 `matte_voxel` ID 29, 0 undeclared kinetic material keys).
 * - STRICTLY DRY CLOSED-SHELL CULVERT CHANNEL: zero static water voxels, zero `waterFeatures`,
 *   zero `waterLayout`; undulating mossy wet-line patina stone along dry culvert flanks, dressed
 *   dry flagstone channel bed, co-exported `fluidContainers` (`closedShell: true, initialMass: 0`)
 *   and `fluidSources` (`channel_inlet`) ready for runtime physical fluid simulation.
 * - Sculpted blind-arched stone exterior stair landing (eliminating flat dark monolith block),
 *   rusticated masonry voussoir arches on front & rear portals, buttressed wing-walls, warm iron
 *   tunnel lanterns, depth-shaded warm backlit barred arched windows, pitched slate roof with
 *   copper ridge crest & 4 dormers.
 * - Two real articulated pure-data kinetic submeshes built on compact canonical grids:
 *   `sluice_iron_grate` (`mode: 'oscillate'`, vertical lift slide travel) and `sluice_winch_wheel`
 *   (`mode: 'rotate'`, spoked iron & brass windlass gear wheel).
 * - Preserves all v1 `interactionSockets`, `atomicSpec` (strict 3-key whitelist), `roomKit`, and
 *   exports frozen pure-data `frontageSpec` (all 10 fields) across all descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_masonry_sewer_sluice_gate_vault';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m
const W = 192;
const H = 168;
const D = 176;

const A = 24;
const B = 168;
const C = 28;
const D_WALL = 148;
const MID = 96;
const MID_Z = 88;
const PLATE = 108;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 60;
const CHANNEL_HALF_W = 22;
const CHANNEL_BED_Y = 4;
const CHANNEL_RIM_Y = 18;
const WATER_LEVEL_Y = 10;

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
  channelBedY: +((CHANNEL_BED_Y - GRADE) * VS).toFixed(4),
  channelRimY: +((CHANNEL_RIM_Y - GRADE) * VS).toFixed(4),
  reservedWaterLevelY: +((WATER_LEVEL_Y - GRADE) * VS).toFixed(4),
  minX: +((-CHANNEL_HALF_W) * VS).toFixed(4),
  maxX: +((CHANNEL_HALF_W) * VS).toFixed(4),
  minZ: +((16 - MID_Z) * VS).toFixed(4),
  maxZ: +((160 - MID_Z) * VS).toFixed(4),
  hasBakedWaterVoxels: false,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: +((46) * VS).toFixed(4),
    y: +((FLOOR2_Y - GRADE) * VS).toFixed(4),
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(18 * VS).toFixed(4),
    heightMeters: +(32 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sluice_vault_inspection_catwalks',
      name: '一层两侧检修石栈道与闸槽拱室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'winch_mechanism_and_records_room',
      name: '二层水闸绞盘启闭机房与水务记录室',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3438 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4438 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3438 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9169, y: 0.9, z: 0.1487 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9169, y: 0.9, z: -0.5513 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9169, y: 0.9, z: 0.1487 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0697, y: 0, z: -0.1269 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0697, y: 0, z: -0.8269 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0697, y: 0, z: -0.1269 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 4.2438 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 3.3938 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 4.2438 }), yaw: 6.2832 }),
  }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.4438]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-0.9169, 0.9, -0.5513]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0697, 0, -0.8269]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.6, 3.3938]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'sluice_iron_grate',
    mode: 'oscillate',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.21875, 0.9375, 3.5625]),
    amplitude: 0.85,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'sluice_winch_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-0.21875, 2.875, 3.8125]),
    speed: 0.55,
  }),
]);

// Strictly DRY closed-shell culvert channel metadata (ZERO static water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c5_civ_masonry_sewer_sluice_gate_vault_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 16008,
    spillRimY: 0.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c5_civ_masonry_sewer_sluice_gate_vault_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.25, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.375,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'sewer_culvert_drainage_channel_source',
    kind: 'channel_inlet',
    targetContainerId: 'c5_civ_masonry_sewer_sluice_gate_vault_basin',
    flowRateLs: 18,
    localPos: Object.freeze({ x: 0, y: -0.25, z: -4.25 }),
    direction: Object.freeze({ x: 0, y: 0, z: 1 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
    radiusM: 0.45,
    allowedKinds: Object.freeze(['water']),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.1875,
  depthM: 9.1875,
  storeyHeightsM: Object.freeze([2.875, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'canal_sluice_portal_front',
      planeCoordM: 3.75,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'buttressed_hydraulic_gatehouse',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'canal_outflow_rear',
      planeCoordM: -3.75,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'buttressed_hydraulic_gatehouse',
    }),
    Object.freeze({
      side: 'left',
      kind: 'embankment_flank',
      planeCoordM: -4.5,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.5,
      flushFace: false,
      cornerType: 'stepped_masonry_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'stair_access_flank',
      planeCoordM: 5.1875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.5,
      flushFace: false,
      cornerType: 'vaulted_stair_landing',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'sluice_vault_front_entry',
      at: Object.freeze([0, 0, 4.4438]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(44 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_sluice_gatehouse_main',
      minX: -4.875,
      maxX: 4.875,
      minZ: -4.125,
      maxZ: 4.125,
      baseY: -0.875,
      topY: 0,
      profile: 'stepped_masonry_channel_vault_plinth',
    }),
    Object.freeze({
      id: 'plinth_culvert_wing_aprons',
      minX: -1.75,
      maxX: 1.75,
      minZ: -4.5,
      maxZ: 4.5,
      baseY: -0.875,
      topY: 0.25,
      profile: 'dry_culvert_masonry_wing_walls',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'culvert_plinth_and_wetline',
      coordMode: 'wall_uv',
      materialKey: 'stone',
      layerHint: 'damp_mossy_culvert_masonry',
    }),
    Object.freeze({
      zone: 'story1_rusticated_vault',
      coordMode: 'wall_uv',
      materialKey: 'ashlar',
      layerHint: 'coursed_canal_ashlar',
    }),
    Object.freeze({
      zone: 'story2_winch_gatehouse',
      coordMode: 'wall_uv',
      materialKey: 'ashlar',
      layerHint: 'dressed_limestone_gatehouse',
    }),
    Object.freeze({
      zone: 'pitched_slate_roof',
      coordMode: 'wall_triplanar',
      materialKey: 'tile',
      layerHint: 'banded_slate_roof_tile',
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_sluice_lantern_west', kind: 'lantern', at: Object.freeze([-1.9688, 2.0, 4.1875]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.8 }),
    Object.freeze({ id: 'fix_sluice_lantern_east', kind: 'lantern', at: Object.freeze([1.5313, 2.0, 4.1875]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.8 }),
    Object.freeze({ id: 'fix_sluice_iron_grate', kind: 'kinetic_gate', at: Object.freeze([-0.21875, 0.9375, 3.5625]), normal: Object.freeze([0, 0, 1]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_sluice_winch_wheel', kind: 'kinetic_winch', at: Object.freeze([-0.21875, 3.6875, 3.8125]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.1 }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: '砖石下水道水闸拱库',
  nameEn: 'Masonry Sewer Sluice Gate Vault',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  kineticParts,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'masonry_sewer_sluice_gate_vault',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin,
  frontageSpec,
});

function _clearableSemanticWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const f = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    if (color === 0) {
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])
      );
      return;
    }
    f(u0, v0, d0, u1, v1, d1, color, key ?? defaultMat);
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
  h.object3D.bounds = h.bounds;
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function stampStringcourse(stamp, u0, u1, y, stone, trim, darkStone) {
  stamp(u0, y, 0, u1, y + 1, 2, stone, 'ashlar');
  stamp(u0, y + 2, 0, u1, y + 3, 4, trim, 'ashlar');
  stamp(u0, y + 4, 0, u1, y + 4, 2, darkStone, 'stone');
  for (let u = u0 + 4; u <= u1 - 4; u += 7) {
    stamp(u, y - 2, 1, u + 2, y, 3, trim, 'ashlar');
  }
}

function stampArchedWindow(g, face, plane, uCenter, ySill, halfW, straightH, colors, paneRecords, isSide, barred = true) {
  const stamp = _clearableSemanticWallFrame(g, face, plane, 'ashlar');
  const { stoneFlat, trimFlat, darkStoneFlat, iron, wood, lampCore, lampEdge } = colors;
  const springY = ySill + straightH;
  const totalH = straightH + halfW;

  // 1. Moulded sill, corbel blocks & jambs
  stamp(uCenter - halfW - 3, ySill - 2, -2, uCenter + halfW + 3, ySill - 1, 4, trimFlat, 'ashlar');
  stamp(uCenter - halfW - 2, ySill - 4, 1, uCenter - halfW, ySill - 3, 3, darkStoneFlat, 'stone');
  stamp(uCenter + halfW, ySill - 4, 1, uCenter + halfW + 2, ySill - 3, 3, darkStoneFlat, 'stone');
  stamp(uCenter - halfW - 2, ySill, -1, uCenter - halfW - 1, springY, 3, trimFlat, 'ashlar');
  stamp(uCenter + halfW + 1, ySill, -1, uCenter + halfW + 2, springY, 3, trimFlat, 'ashlar');

  // 2. Full through-wall recess opening
  stamp(uCenter - halfW, ySill, -6, uCenter + halfW, springY, 2, 0);
  for (let dx = -halfW; dx <= halfW; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    if (arcY > 0) {
      stamp(uCenter + dx, springY, -6, uCenter + dx, springY + arcY, 2, 0);
    }
  }

  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 5,
    stone: stoneFlat,
    joint: darkStoneFlat,
    key: trimFlat,
  });

  // 3. Depth-shaded warm candlelit utility glazing (recessed at d = -4, framed by dark reveal)
  for (let dx = -halfW + 1; dx <= halfW - 1; dx += 1) {
    const arcY = Math.round(Math.sqrt(Math.max(0, (halfW - 1) * (halfW - 1) - dx * dx)));
    const isCore = Math.abs(dx) <= Math.max(1, Math.floor(halfW * 0.45));
    const col = isCore ? lampCore : lampEdge;
    stamp(uCenter + dx, ySill + 2, -4, uCenter + dx, springY - 1, -4, col, 'emissive_lamp');
    if (arcY > 1) {
      stamp(uCenter + dx, springY, -4, uCenter + dx, springY + arcY - 1, -4, lampEdge, 'emissive_lamp');
    }
  }

  // 4. Forged-iron security bars or timber mullions (strictly in front of glow)
  const barMat = barred ? 'iron' : 'timber';
  const barCol = barred ? iron : wood;
  for (const dx of [-Math.floor(halfW * 0.5), 0, Math.floor(halfW * 0.5)]) {
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    stamp(uCenter + dx, ySill, -2, uCenter + dx, springY + arcY - 1, -1, barCol, barMat);
  }
  const midY = ySill + Math.floor(straightH * 0.5);
  stamp(uCenter - halfW + 1, midY, -2, uCenter + halfW - 1, midY, -1, barCol, barMat);

  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const recessPlane = plane + sign * (-3);
  paneRecords.push({
    x: isSide ? recessPlane : uCenter,
    y: ySill + totalH * 0.48,
    z: isSide ? uCenter : recessPlane,
    w: (halfW * 2) * VS,
    h: (totalH * 0.9) * VS,
    isSide,
    tint: barred ? 0x84a0ae : 0x9bc0cc,
  });
}

function stampRearSluiceGrille(g, zPlane, springY, colors) {
  const { iron, brassFlat } = colors;
  for (let dx = -CHANNEL_HALF_W + 3; dx <= CHANNEL_HALF_W - 3; dx += 5) {
    const arcTop = springY + Math.round(Math.sqrt(Math.max(0, CHANNEL_HALF_W * CHANNEL_HALF_W - dx * dx))) - 1;
    g.box(MID + dx, CHANNEL_BED_Y + 3, zPlane, MID + dx, arcTop, zPlane, iron, 'iron');
  }
  for (const hy of [14, 24, 34, 44]) {
    const hw = hy > springY
      ? Math.floor(Math.sqrt(Math.max(0, CHANNEL_HALF_W * CHANNEL_HALF_W - (hy - springY) ** 2))) - 1
      : CHANNEL_HALF_W - 1;
    if (hw > 2) {
      g.box(MID - hw, hy, zPlane, MID + hw, hy, zPlane, iron, 'iron');
    }
  }
  for (const sx of [-1, 1]) {
    g.box(MID + sx * 12, 34, zPlane, MID + sx * 12, FLOOR2_Y + 10, zPlane, brassFlat, 'brass');
  }
}

// Kinetic Submesh #1: Articulated Front Forged-Iron Sluice Portcullis Grate (compact canonical grid)
function buildSluiceGrateGrid(colors) {
  const sw = CHANNEL_HALF_W * 2 + 2; // 46
  const sh = 50;
  const sd = 4;
  const sg = grid(sw, sh, sd, VS);
  const cx = CHANNEL_HALF_W + 1;
  const springLocal = 24;
  // Heavy forged-iron perimeter beam & riveted crossbars
  sg.box(2, 1, 1, sw - 3, 3, 2, colors.iron, 'forged_metal');
  sg.box(2, 13, 1, sw - 3, 14, 2, colors.iron, 'iron');
  sg.box(2, 23, 1, sw - 3, 25, 2, colors.iron, 'forged_metal');
  sg.box(5, 33, 1, sw - 6, 34, 2, colors.iron, 'iron');
  // Vertical portcullis grate bars contoured cleanly under vault arch
  for (let dx = -CHANNEL_HALF_W + 3; dx <= CHANNEL_HALF_W - 3; dx += 4) {
    const arcTop = Math.min(sh - 3, springLocal + Math.round(Math.sqrt(Math.max(0, CHANNEL_HALF_W * CHANNEL_HALF_W - dx * dx))) - 1);
    sg.box(cx + dx, 1, 1, cx + dx + 1, arcTop, 2, colors.iron, 'iron');
  }
  // Brass guide shoes & twin vertical toothed lift racks rising into winch slot
  sg.box(1, 2, 0, 3, 24, 3, colors.brassFlat, 'brass');
  sg.box(sw - 4, 2, 0, sw - 2, 24, 3, colors.brassFlat, 'brass');
  for (const sx of [-1, 1]) {
    sg.box(cx + sx * 12 - 1, 24, 1, cx + sx * 12 + 1, sh - 1, 2, colors.brass, 'brass');
  }
  return sg;
}

// Kinetic Submesh #2: Articulated Spoked Cast-Iron & Brass Windlass Gear Wheel (compact canonical grid)
function buildWinchWheelGrid(colors) {
  const sg = grid(16, 16, 4, VS);
  const c = 8;
  for (let x = 1; x <= 15; x++) {
    for (let y = 1; y <= 15; y++) {
      const r = Math.hypot(x - c, y - c);
      if (r >= 5.5 && r <= 7.2) {
        const isTooth = (Math.abs(x - c) + Math.abs(y - c)) % 3 === 0;
        sg.box(x, y, 1, x, y, 2, isTooth ? colors.brassFlat : colors.iron, isTooth ? 'brass' : 'forged_metal');
      } else if (r <= 2.2) {
        sg.box(x, y, 0, x, y, 3, colors.brass, 'brass');
      } else if (x === c || y === c || Math.abs(x - c) === Math.abs(y - c)) {
        sg.box(x, y, 1, x, y, 2, colors.iron, 'iron');
      }
    }
  }
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivot, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, pivot);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivot;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D.buffers,
    bounds: subHandle.bounds,
    children: subHandle.object3D.children ?? [],
    userData: { kineticNode: nodeName, pivot },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  return subHandle;
}

function buildSlateRoofAndDormers(g, colors, paneRecords) {
  const { stoneFlat, trimFlat, wood, slate, slateBand, copper, brassFlat, iron, lampCore } = colors;
  const x0 = A - 6;
  const x1 = B + 6;
  const z0 = C - 6;
  const z1 = D_WALL + 6;
  const halfSpanX = (x1 - x0) * 0.5;
  const ridgeH = 40;

  for (let x = x0; x <= x1; x++) {
    const dist = Math.abs(x - MID);
    const t = Math.min(1, dist / halfSpanX);
    const yTop = PLATE + 2 + Math.round(ridgeH * (1 - t));
    const isBand = Math.floor(dist / 6) % 2 === 0;
    const col = dist <= 2 ? copper : (isBand ? slate : slateBand);
    const mat = dist <= 2 ? 'forged_metal' : 'tile';
    g.box(x, yTop - 2, z0, x, yTop, z1, col, mat);

    if (x >= A && x <= B) {
      g.box(x, PLATE, C, x, yTop - 2, C + 3, stoneFlat, 'ashlar');
      g.box(x, PLATE, D_WALL - 3, x, yTop - 2, D_WALL, stoneFlat, 'ashlar');
      g.box(x, yTop - 3, z0, x, yTop + 1, z0 + 2, trimFlat, 'ashlar');
      g.box(x, yTop - 3, z1 - 2, x, yTop + 1, z1, trimFlat, 'ashlar');
    }
  }
  g.box(MID - 2, PLATE + ridgeH + 2, z0 - 2, MID + 2, PLATE + ridgeH + 4, z1 + 2, copper, 'forged_metal');
  for (const fz of [C + 4, D_WALL - 4]) {
    g.box(MID, PLATE + ridgeH + 5, fz, MID, PLATE + ridgeH + 14, fz, brassFlat, 'brass');
    g.box(MID - 2, PLATE + ridgeH + 9, fz, MID + 2, PLATE + ridgeH + 10, fz, brassFlat, 'brass');
  }

  for (const sx of [-1, 1]) {
    const dx = MID + sx * 42;
    for (const dz of [MID_Z - 26, MID_Z + 26]) {
      const yBase = PLATE + 14;
      g.box(dx - 8, yBase, dz - 8, dx + 8, yBase + 15, dz + 8, stoneFlat, 'ashlar');
      g.clearBox(dx - 6, yBase + 2, dz - 5, dx + 10 * sx, yBase + 12, dz + 5);
      // Warm interior dormer glow behind timber cross mullions
      g.box(dx + sx * 3, yBase + 3, dz - 4, dx + sx * 3, yBase + 11, dz + 4, lampCore, 'emissive_lamp');
      g.box(dx + sx * 7, yBase + 1, dz - 7, dx + sx * 10, yBase + 2, dz + 7, trimFlat, 'ashlar');
      g.box(dx + sx * 6, yBase + 2, dz, dx + sx * 6, yBase + 12, dz, wood, 'timber');
      g.box(dx + sx * 6, yBase + 7, dz - 5, dx + sx * 6, yBase + 7, dz + 5, wood, 'timber');
      for (let r = 0; r <= 7; r++) {
        const hw = Math.max(1, 9 - r);
        g.box(dx - 10, yBase + 14 + r, dz - hw, dx + 10, yBase + 14 + r, dz + hw, r === 7 ? copper : slate, r === 7 ? 'forged_metal' : 'tile');
      }
      paneRecords.push({
        x: dx + sx * 5,
        y: yBase + 7,
        z: dz,
        w: 10 * VS,
        h: 10 * VS,
        isSide: true,
        tint: 0x99bdcc,
      });
    }
  }

  // Hollow-flue iron ventilation chimney on roof for winch house
  g.box(MID - 20, PLATE + 24, MID_Z - 6, MID - 12, PLATE + 44, MID_Z + 2, stoneFlat, 'ashlar');
  g.box(MID - 21, PLATE + 44, MID_Z - 7, MID - 11, PLATE + 46, MID_Z + 3, trimFlat, 'ashlar');
  g.box(MID - 18, PLATE + 47, MID_Z - 4, MID - 14, PLATE + 50, MID_Z, iron, 'iron');
  g.clearBox(MID - 17, PLATE + 38, MID_Z - 3, MID - 15, PLATE + 51, MID_Z - 1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Orthogonal macro-course surface craft palettes (zero matte_voxel, LOD0 <= 335k)
  const dampMoss = paint('ashlar', 0x3f4e43, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.065 });
  const dampSilt = paint('ashlar', 0x4e524a, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.055 });
  const colors = {
    foundation: paint('ashlar', 0x575652, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.05 }),
    foundationZY: paint('ashlar', 0x575652, { plane: 'zy', courseH: 8, blockD: 18, variance: 0.05 }),
    foundationFlat: 0x565552,
    dampStone: (x, y, z) => {
      const wave = 8 + Math.round(Math.sin(z * 0.16 + x * 0.12) * 2.2);
      return y <= wave ? dampMoss(x, y, z) : dampSilt(x, y, z);
    },
    channelBed: paint('ashlar', 0x4b4e49, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.055 }),
    ashlarXY: paint('ashlar', 0x9b9891, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.055 }),
    ashlarZY: paint('ashlar', 0x9b9891, { plane: 'zy', courseH: 8, blockD: 18, variance: 0.055 }),
    stoneFlat: paint('ashlar', 0x98968f, { courseH: 6, blockW: 16, variance: 0.055 }),
    upperStoneXY: paint('ashlar', 0xb8b2a6, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.055 }),
    upperStoneZY: paint('ashlar', 0xb8b2a6, { plane: 'zy', courseH: 8, blockD: 18, variance: 0.055 }),
    upperStoneFlat: paint('ashlar', 0xb5afa3, { courseH: 6, blockW: 16, variance: 0.05 }),
    trimFlat: paint('ashlar', 0xd1cbbd, { courseH: 6, blockW: 14, variance: 0.045 }),
    darkStoneFlat: paint('ashlar', 0x6b6a65, { courseH: 6, blockW: 14, variance: 0.05 }),
    slate: paint('tile', 0x3b4854, { courseH: 6, blockW: 16, variance: 0.05 }),
    slateBand: paint('tile', 0x313c47, { courseH: 6, blockW: 16, variance: 0.05 }),
    copper: paint('metal', 0x457d72, { variance: 0.05 }),
    brass: paint('metal', 0xcfa042, { variance: 0.045 }),
    brassFlat: 0xcfa042,
    iron: 0x292d33,
    wood: 0x5c3e2a,
    lamp: 0xffd782,
    lampCore: 0xffcf73,
    lampEdge: 0xd69445,
    catwalkStone: 0x848179,
  };

  const paneRecords = [];
  const bannerRecords = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED FOUNDATION & DRY RECESSED MASONRY CULVERT CHANNEL
  // =========================================================================
  g.box(A - 6, 0, C - 6, B + 6, 5, D_WALL + 6, colors.foundation, 'stone');
  g.box(A - 4, 6, C - 4, B + 4, 10, D_WALL + 4, colors.foundationFlat, 'stone');
  g.box(A - 2, 11, C - 2, B + 2, GRADE, D_WALL + 2, colors.darkStoneFlat, 'stone');
  g.box(A - 3, GRADE + 1, C - 3, B + 3, GRADE + 2, D_WALL + 3, colors.trimFlat, 'ashlar');

  // Extended masonry wing-wall aprons front & rear (z = 16..160), 100% solid down to gy = 0
  g.box(MID - CHANNEL_HALF_W - 7, 0, 16, MID + CHANNEL_HALF_W + 7, CHANNEL_RIM_Y, 160, colors.foundation, 'stone');
  // Undulating mossy wet-line patina stone along dry culvert walls (ZERO static water!)
  g.box(MID - CHANNEL_HALF_W - 4, 4, 16, MID + CHANNEL_HALF_W + 4, 13, 160, colors.dampStone, 'stone');
  // Dressed stone coping rim & buttressed wing-wall end bollards
  g.box(MID - CHANNEL_HALF_W - 7, CHANNEL_RIM_Y - 1, 16, MID - CHANNEL_HALF_W - 1, CHANNEL_RIM_Y + 1, 160, colors.trimFlat, 'ashlar');
  g.box(MID + CHANNEL_HALF_W + 1, CHANNEL_RIM_Y - 1, 16, MID + CHANNEL_HALF_W + 7, CHANNEL_RIM_Y + 1, 160, colors.trimFlat, 'ashlar');
  for (const bz of [17, 159]) {
    for (const sx of [-1, 1]) {
      const bx = MID + sx * (CHANNEL_HALF_W + 4);
      g.box(bx - 3, 0, bz - 2, bx + 3, CHANNEL_RIM_Y + 5, bz + 2, colors.darkStoneFlat, 'stone');
      g.box(bx - 4, CHANNEL_RIM_Y + 5, bz - 3, bx + 4, CHANNEL_RIM_Y + 6, bz + 3, colors.trimFlat, 'ashlar');
    }
  }

  // =========================================================================
  // 2. MAIN 2-STORY STRUCTURAL SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  g.box(A, GRADE + 3, C, B, FLOOR2_Y, D_WALL, colors.stoneFlat, 'ashlar');
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, D_WALL, colors.upperStoneFlat, 'ashlar');
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);

  // Orthogonal exterior ashlar skin layers
  g.box(A, GRADE + 3, D_WALL - 1, B, FLOOR2_Y, D_WALL, colors.ashlarXY, 'ashlar');
  g.box(A, GRADE + 3, C, B, FLOOR2_Y, C + 1, colors.ashlarXY, 'ashlar');
  g.box(A, GRADE + 3, C, A + 1, FLOOR2_Y, D_WALL, colors.ashlarZY, 'ashlar');
  g.box(B - 1, GRADE + 3, C, B, FLOOR2_Y, D_WALL, colors.ashlarZY, 'ashlar');

  g.box(A, FLOOR2_Y + 1, D_WALL - 1, B, PLATE, D_WALL, colors.upperStoneXY, 'ashlar');
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + 1, colors.upperStoneXY, 'ashlar');
  g.box(A, FLOOR2_Y + 1, C, A + 1, PLATE, D_WALL, colors.upperStoneZY, 'ashlar');
  g.box(B - 1, FLOOR2_Y + 1, C, B, PLATE, D_WALL, colors.upperStoneZY, 'ashlar');

  // Carve CLEAN DRY RECESSED CULVERT CHANNEL CAVITY (z = 16..160, gy = 5..30 + barrel vault!)
  // ZERO static water voxels; dressed stone channel bed remains solid at gy = 0..4!
  g.box(MID - CHANNEL_HALF_W, 0, 16, MID + CHANNEL_HALF_W, CHANNEL_BED_Y, 160, colors.channelBed, 'stone');
  g.clearBox(MID - CHANNEL_HALF_W, CHANNEL_BED_Y + 1, 16, MID + CHANNEL_HALF_W, 30, 160);
  const vaultSpringY = 30;
  for (let dx = -CHANNEL_HALF_W; dx <= CHANNEL_HALF_W; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, CHANNEL_HALF_W * CHANNEL_HALF_W - dx * dx)));
    g.clearBox(MID + dx, vaultSpringY, C - 4, MID + dx, vaultSpringY + arcY, D_WALL + 4);
    g.box(MID + dx, vaultSpringY + arcY + 1, C, MID + dx, vaultSpringY + arcY + 3, D_WALL, colors.darkStoneFlat, 'stone');
  }

  // Warm iron tunnel lanterns mounted inside the vaulted dry culvert ceiling flanks
  for (const lz of [C + 20, MID_Z, D_WALL - 20]) {
    for (const sx of [-1, 1]) {
      const lx = MID + sx * (CHANNEL_HALF_W - 2);
      g.box(lx, 27, lz, lx, 31, lz, colors.iron, 'iron');
      g.box(lx - 1, 24, lz - 1, lx + 1, 26, lz + 1, colors.lamp, 'emissive_lamp');
    }
  }

  // Story 1 flanking dry stone inspection catwalks & iron safety railings
  g.box(A + 5, FLOOR1_Y, C + 5, MID - CHANNEL_HALF_W - 2, CHANNEL_RIM_Y, D_WALL - 5, colors.catwalkStone, 'stone');
  g.box(MID + CHANNEL_HALF_W + 2, FLOOR1_Y, C + 5, B - 5, CHANNEL_RIM_Y, D_WALL - 5, colors.catwalkStone, 'stone');
  for (const sx of [-1, 1]) {
    const rx = MID + sx * (CHANNEL_HALF_W + 2);
    g.box(rx, CHANNEL_RIM_Y + 8, C + 8, rx, CHANNEL_RIM_Y + 8, D_WALL - 8, colors.iron, 'iron');
    for (let z = C + 10; z <= D_WALL - 10; z += 12) {
      g.box(rx, CHANNEL_RIM_Y + 1, z, rx, CHANNEL_RIM_Y + 8, z, colors.iron, 'iron');
    }
  }

  // Story 2 floor slab, heavy piers, winch frame & interior stairs
  g.box(A + 5, FLOOR2_Y - 1, C + 5, B - 5, FLOOR2_Y, D_WALL - 5, colors.catwalkStone, 'stone');
  for (const cx of [MID - 28, MID + 28]) {
    for (const cz of [MID_Z - 26, MID_Z + 26]) {
      g.box(cx - 2, FLOOR2_Y + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, colors.darkStoneFlat, 'stone');
    }
  }
  g.box(MID - 14, FLOOR2_Y + 1, MID_Z - 4, MID - 11, FLOOR2_Y + 14, MID_Z + 4, colors.iron, 'forged_metal');
  g.box(MID + 11, FLOOR2_Y + 1, MID_Z - 4, MID + 14, FLOOR2_Y + 14, MID_Z + 4, colors.iron, 'forged_metal');
  g.box(MID - 14, FLOOR2_Y + 8, MID_Z - 2, MID + 14, FLOOR2_Y + 11, MID_Z + 2, colors.wood, 'timber');
  g.clearBox(MID - 13, FLOOR2_Y - 1, D_WALL - 4, MID - 11, FLOOR2_Y, D_WALL - 2);
  g.clearBox(MID + 11, FLOOR2_Y - 1, D_WALL - 4, MID + 13, FLOOR2_Y, D_WALL - 2);

  for (let step = 0; step < 21; step++) {
    const y = CHANNEL_RIM_Y + 1 + step * 2;
    const z = C + 14 + step * 2;
    g.box(A + 8, y - 1, z, A + 18, y, z + 1, colors.darkStoneFlat, 'stone');
  }
  g.clearBox(A + 8, FLOOR2_Y - 1, C + 14, A + 18, FLOOR2_Y, C + 58);

  // =========================================================================
  // 3. FRONT FACADE (z = D_WALL = 148): Vault Arch, Kinetic Gate/Winch, Sculpted Stair Undercroft
  // =========================================================================
  const frontWall = _clearableSemanticWallFrame(g, 'front', D_WALL, 'ashlar');

  for (const px of [A + 8, MID - 28, MID + 28, B - 8]) {
    g.box(px - 4, 0, D_WALL - 2, px + 4, GRADE + 2, D_WALL + 6, colors.foundationFlat, 'stone');
    steppedPier(frontWall, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 4, half: 4, stone: colors.stoneFlat, trim: colors.trimFlat });
    steppedPier(frontWall, { center: px, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.upperStoneFlat, trim: colors.trimFlat });
  }
  stampStringcourse(frontWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trimFlat, colors.darkStoneFlat);
  stampStringcourse(frontWall, A + 2, B - 2, PLATE - 4, colors.upperStoneFlat, colors.trimFlat, colors.darkStoneFlat);

  // Grand megalithic voussoir vault arch ring (kinetic `sluice_iron_grate` sits cleanly at z = D_WALL - 3!)
  archRing(frontWall, {
    center: MID,
    spring: vaultSpringY,
    radius: CHANNEL_HALF_W,
    thickness: 5,
    depth: 7,
    stone: colors.stoneFlat,
    joint: colors.darkStoneFlat,
    key: colors.trimFlat,
  });
  // External recessed vertical brass chain chase guides & lower belt-course winch housing bracket
  for (const sx of [-1, 1]) {
    frontWall(MID + sx * 12, FLOOR2_Y - 6, 0, MID + sx * 12, FLOOR2_Y + 8, 2, colors.iron, 'iron');
  }
  frontWall(MID - 5, FLOOR2_Y - 2, 1, MID + 5, FLOOR2_Y + 4, 4, colors.darkStoneFlat, 'stone');
  frontWall(MID - 2, FLOOR2_Y, 3, MID + 2, FLOOR2_Y + 2, 7, colors.brassFlat, 'brass');

  // Front Story 1 flanking barred arched windows + warm iron sluice lanterns
  stampArchedWindow(g, 'front', D_WALL, A + 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  stampArchedWindow(g, 'front', D_WALL, B - 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  for (const lx of [MID - 28, MID + 28]) {
    frontWall(lx - 1, FLOOR2_Y - 12, 3, lx + 1, FLOOR2_Y - 11, 8, colors.iron, 'iron');
    frontWall(lx - 1, FLOOR2_Y - 16, 5, lx + 1, FLOOR2_Y - 13, 7, colors.lamp, 'emissive_lamp');
  }

  // Story 2 Front Gatehouse Entry (right bay) + SCULPTED ARCHED STONE STAIR LANDING (replaces flat dark box!)
  const entryX = B - 26;
  frontWall(entryX - 9, FLOOR2_Y + 1, -7, entryX + 9, FLOOR2_Y + 26, 2, 0);
  for (let dx = -9; dx <= 9; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, 9 * 9 - dx * dx)) * 0.7);
    frontWall(entryX + dx, FLOOR2_Y + 26, -7, entryX + dx, FLOOR2_Y + 26 + arcY, 2, 0);
  }
  archRing(frontWall, { center: entryX, spring: FLOOR2_Y + 26, radius: 9, thickness: 3, depth: 5, stone: colors.upperStoneFlat, joint: colors.darkStoneFlat, key: colors.trimFlat });

  // Sculpted masonry stair platform with blind-arch undercroft vault, dressed quoins & iron balustrade!
  const landX0 = entryX - 11; // 131
  const landX1 = B + 2; // 170
  const landZ1 = D_WALL + 12; // 160
  g.box(landX0, 0, D_WALL + 1, landX1, GRADE + 2, landZ1, colors.foundation, 'stone');
  g.box(landX0, GRADE + 3, D_WALL + 1, landX1, FLOOR2_Y - 1, landZ1, colors.ashlarXY, 'ashlar');
  // Carve recessed vaulted undercroft arch into front face of stair platform (x = 141..161, y = 14..44)
  const archCx = Math.floor((landX0 + landX1) / 2); // 150
  g.clearBox(archCx - 9, GRADE + 1, D_WALL + 5, archCx + 9, 36, landZ1 + 1);
  for (let dx = -9; dx <= 9; dx++) {
    const ay = Math.round(Math.sqrt(Math.max(0, 9 * 9 - dx * dx)));
    g.clearBox(archCx + dx, 36, D_WALL + 5, archCx + dx, 36 + ay, landZ1 + 1);
    g.box(archCx + dx, 36 + ay + 1, landZ1 - 2, archCx + dx, 36 + ay + 3, landZ1 + 1, colors.trimFlat, 'ashlar');
  }
  // Iron utility storage grate & warm sconce inside recessed stair undercroft
  for (let gx = archCx - 7; gx <= archCx + 7; gx += 3) {
    g.box(gx, GRADE + 1, D_WALL + 7, gx, 43, D_WALL + 7, colors.iron, 'iron');
  }
  g.box(archCx - 8, 28, D_WALL + 7, archCx + 8, 28, D_WALL + 7, colors.iron, 'iron');
  g.box(archCx - 1, 37, D_WALL + 8, archCx + 1, 39, D_WALL + 9, colors.lamp, 'emissive_lamp');
  // Dressed corner quoins & molded top cornice on stair landing
  for (let qy = GRADE + 4; qy <= FLOOR2_Y - 6; qy += 8) {
    g.box(landX0 - 1, qy, landZ1 - 3, landX0 + 3, qy + 4, landZ1 + 1, colors.trimFlat, 'ashlar');
    g.box(landX1 - 3, qy, landZ1 - 3, landX1 + 1, qy + 4, landZ1 + 1, colors.trimFlat, 'ashlar');
  }
  g.box(landX0 - 1, FLOOR2_Y - 1, D_WALL + 1, landX1 + 1, FLOOR2_Y + 1, landZ1 + 1, colors.trimFlat, 'ashlar');
  // Open wrought-iron balustrade along landing edge
  g.box(landX0, FLOOR2_Y + 9, landZ1, landX1, FLOOR2_Y + 10, landZ1, colors.iron, 'iron');
  for (let rx = landX0; rx <= landX1; rx += 5) {
    g.box(rx, FLOOR2_Y + 2, landZ1, rx, FLOOR2_Y + 9, landZ1, colors.iron, 'iron');
  }
  g.box(landX0, FLOOR2_Y + 9, D_WALL + 1, landX0, FLOOR2_Y + 10, landZ1, colors.iron, 'iron');
  g.box(landX0, FLOOR2_Y + 2, D_WALL + 6, landX0, FLOOR2_Y + 9, D_WALL + 6, colors.iron, 'iron');
  // Exterior stone access steps along right flank with iron handrail posts
  for (let s = 0; s < 12; s++) {
    const sy = GRADE + s * 4;
    const sx0 = B + 3;
    const sz0 = D_WALL + 12 - s * 2;
    const stepTop = Math.min(FLOOR2_Y, sy + 3);
    g.box(sx0, 0, sz0, sx0 + 8, stepTop - 1, sz0 + 2, colors.foundationZY, 'stone');
    g.box(sx0, stepTop, sz0, sx0 + 8, stepTop, sz0 + 2, colors.trimFlat, 'ashlar');
    if (s % 2 === 0) {
      g.box(sx0 + 8, stepTop + 1, sz0 + 1, sx0 + 8, stepTop + 8, sz0 + 1, colors.iron, 'iron');
    }
    g.box(sx0 + 8, stepTop + 8, sz0, sx0 + 8, stepTop + 9, sz0 + 2, colors.iron, 'iron');
  }

  // Story 2 Front windows + 2 Municipal Waterworks Banners
  stampArchedWindow(g, 'front', D_WALL, MID, FLOOR2_Y + 9, 8, 15, colors, paneRecords, false, false);
  stampArchedWindow(g, 'front', D_WALL, A + 26, FLOOR2_Y + 9, 6, 15, colors, paneRecords, false, false);

  for (const bx of [MID - 28, MID + 28]) {
    const bY = PLATE - 10;
    frontWall(bx - 5, bY, 2, bx + 5, bY + 1, 7, colors.iron, 'iron');
    bannerRecords.push({
      x: bx,
      y: bY - 12,
      z: D_WALL + 7,
      w: 0.72,
      h: 1.85,
      tint: 0x255873,
    });
  }

  // Sculpted Copper & Brass Municipal Waterworks Crest in Front Gable
  frontWall(MID - 7, PLATE + 9, 1, MID + 7, PLATE + 21, 3, colors.copper, 'forged_metal');
  frontWall(MID - 4, PLATE + 12, 2, MID + 4, PLATE + 18, 4, colors.trimFlat, 'ashlar');
  frontWall(MID - 2, PLATE + 14, 3, MID + 2, PLATE + 16, 5, colors.brassFlat, 'brass');
  frontWall(MID - 11, PLATE + 14, 1, MID + 11, PLATE + 16, 3, colors.copper, 'forged_metal');

  // =========================================================================
  // 4. REAR FACADE (z = C = 28): Outflow Arch, Iron Grille, Cantilevered Catwalk, Downspouts
  // =========================================================================
  const rearWall = _clearableSemanticWallFrame(g, 'rear', C, 'ashlar');

  for (const px of [A + 8, MID - 28, MID + 28, B - 8]) {
    g.box(px - 4, 0, C - 6, px + 4, GRADE + 2, C + 2, colors.foundationFlat, 'stone');
    steppedPier(rearWall, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 4, half: 4, stone: colors.stoneFlat, trim: colors.trimFlat });
    steppedPier(rearWall, { center: px, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.upperStoneFlat, trim: colors.trimFlat });
  }
  stampStringcourse(rearWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trimFlat, colors.darkStoneFlat);
  stampStringcourse(rearWall, A + 2, B - 2, PLATE - 4, colors.upperStoneFlat, colors.trimFlat, colors.darkStoneFlat);

  archRing(rearWall, {
    center: MID,
    spring: vaultSpringY,
    radius: CHANNEL_HALF_W,
    thickness: 5,
    depth: 7,
    stone: colors.stoneFlat,
    joint: colors.darkStoneFlat,
    key: colors.trimFlat,
  });
  stampRearSluiceGrille(g, C + 3, vaultSpringY, colors);

  rearWall(A + 12, FLOOR2_Y, 1, B - 12, FLOOR2_Y + 1, 10, colors.iron, 'forged_metal');
  rearWall(A + 12, FLOOR2_Y + 9, 9, B - 12, FLOOR2_Y + 9, 10, colors.iron, 'iron');
  for (let u = A + 14; u <= B - 14; u += 10) {
    rearWall(u, FLOOR2_Y + 2, 9, u, FLOOR2_Y + 9, 10, colors.iron, 'iron');
    rearWall(u, FLOOR2_Y - 6, 1, u + 1, FLOOR2_Y - 1, 7, colors.iron, 'forged_metal');
  }

  stampArchedWindow(g, 'rear', C, A + 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  stampArchedWindow(g, 'rear', C, B - 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  for (const wx of [A + 26, MID, B - 26]) {
    stampArchedWindow(g, 'rear', C, wx, FLOOR2_Y + 9, wx === MID ? 8 : 6, 15, colors, paneRecords, false, true);
  }

  for (const dx of [A + 14, B - 14]) {
    rearWall(dx - 1, GRADE + 2, 1, dx + 1, PLATE, 3, colors.darkStoneFlat, 'stone');
    rearWall(dx - 3, GRADE, 1, dx + 3, GRADE + 2, 6, colors.foundationFlat, 'stone');
    for (let y = GRADE + 10; y <= PLATE - 6; y += 14) {
      rearWall(dx - 2, y, 1, dx + 2, y + 1, 4, colors.iron, 'iron');
    }
  }

  // =========================================================================
  // 5. LEFT & RIGHT FACADES (x = A = 24, x = B = 168)
  // =========================================================================
  const sideBayZ = [48, 88, 128];
  const sidePierZ = [32, 68, 108, 144];

  for (const face of ['left', 'right']) {
    const plane = face === 'left' ? A : B;
    const sWall = _clearableSemanticWallFrame(g, face, plane, 'ashlar');

    stampStringcourse(sWall, C + 2, D_WALL - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trimFlat, colors.darkStoneFlat);
    stampStringcourse(sWall, C + 2, D_WALL - 2, PLATE - 4, colors.upperStoneFlat, colors.trimFlat, colors.darkStoneFlat);

    for (const pz of sidePierZ) {
      steppedPier(sWall, { center: pz, base: GRADE + 2, spring: FLOOR2_Y - 4, half: 3, stone: colors.stoneFlat, trim: colors.trimFlat });
      steppedPier(sWall, { center: pz, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.upperStoneFlat, trim: colors.trimFlat });
    }

    for (const bz of sideBayZ) {
      stampArchedWindow(g, face, plane, bz, FLOOR1_Y + 14, 6, 13, colors, paneRecords, true, true);
      stampArchedWindow(g, face, plane, bz, FLOOR2_Y + 9, 7, 15, colors, paneRecords, true, false);
    }

    for (let u = C + 6; u <= D_WALL - 6; u += 10) {
      sWall(u, PLATE - 7, 1, u + 2, PLATE - 3, 5, colors.trimFlat, 'ashlar');
    }
    for (const lz of [68, 108]) {
      sWall(lz - 1, FLOOR2_Y - 10, 2, lz + 1, FLOOR2_Y - 9, 7, colors.iron, 'iron');
      sWall(lz - 1, FLOOR2_Y - 14, 4, lz + 1, FLOOR2_Y - 11, 6, colors.lamp, 'emissive_lamp');
    }
  }

  // =========================================================================
  // 6. PITCHED STONE-SLATE ROOF & 4 SCULPTED DORMER WINDOWS
  // =========================================================================
  buildSlateRoofAndDormers(g, colors, paneRecords);

  // =========================================================================
  // 7. LOCAL METER SPACE CONVERSION & ARTICULATED KINETIC SUBMESHES
  // =========================================================================
  const { cx, cz } = measureOccupiedCenter(g);
  const toLocal = (x, y, z) => [
    +((x - cx) * VS).toFixed(5),
    +((y - GRADE) * VS).toFixed(5),
    +((z - cz) * VS).toFixed(5),
  ];

  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [+p.w.toFixed(4), +p.h.toFixed(4)],
        ...(p.isSide ? { rotation: [0, Math.PI / 2, 0] } : {}),
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.8,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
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
    skirtStyle: 'stepped_masonry_channel_vault_plinth',
    recessedWaterChannel: true,
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    frontageSpec,
    moduleMeta,
    spec,
    groundOffsetY: 0,
  });

  shiftHandleY(handle, MIN_Y);

  // Attach articulated kinetic sluice gate & windlass wheel (100% canonical semantic materials!)
  const gratePivot = toLocal(MID, 30, D_WALL - 3);
  const winchPivot = toLocal(MID, FLOOR2_Y + 1, D_WALL + 7);
  const subHandles = [
    attachKineticChild(handle, 'sluice_iron_grate', buildSluiceGrateGrid(colors), gratePivot, ctx),
    attachKineticChild(handle, 'sluice_winch_wheel', buildWinchWheelGrid(colors), winchPivot, ctx),
  ];

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  const baseDispose = handle.dispose?.bind(handle) ?? (() => {});
  handle.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose();
  };

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.9876, 10.9875, 9.9876], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.168, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.8582, 0, 0], yaw: 0, sizeM: [0.93, 3.2, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.168, 0, 0], yaw: 0, sizeM: [0.93, 3.2, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -1.8582, z: 0, hx: 2.0131, hz: 3.4913, floorY: 0, ceiling: 2.85 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 2.0531, z: 0, hx: 1.8182, hz: 3.4913, floorY: 0, ceiling: 2.85 },
        { roomId: 'f1_upper_landing', floorId: 1, kind: 'storage', x: -1.8582, z: 0, hx: 2.0131, hz: 3.4913, floorY: 3, ceiling: 3.25 },
        { roomId: 'f1_lookout_bay', floorId: 1, kind: 'bedroom', x: 2.0531, z: 0, hx: 1.8182, hz: 3.4913, floorY: 3, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-0.8516, 0, 0], [1.144, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_upper_landing', to: 'f1_lookout_bay', points: [[-0.8516, 3, 0], [1.144, 3, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_guard_chamber', to: 'f1_upper_landing' },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-1.8582, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [2.0531, 0, 0] },
        { id: 'target_f1_upper_landing', kind: 'room', at: [-1.8582, 3, 0] },
        { id: 'target_f1_lookout_bay', kind: 'room', at: [2.0531, 3, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_guard_chamber' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_guard_chamber', floorId: 0, kind: 'hall', x: -2.168, z: 0, hx: 1.7034, hz: 3.4913, floorY: 0, ceiling: 2.85 },
        { roomId: 'f0_watch_alcove', floorId: 0, kind: 'storage', x: 1.7434, z: 0, hx: 2.1279, hz: 3.4913, floorY: 0, ceiling: 2.85 },
        { roomId: 'f1_upper_landing', floorId: 1, kind: 'storage', x: -2.168, z: 0, hx: 1.7034, hz: 3.4913, floorY: 3, ceiling: 3.25 },
        { roomId: 'f1_lookout_bay', floorId: 1, kind: 'bedroom', x: 1.7434, z: 0, hx: 2.1279, hz: 3.4913, floorY: 3, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_guard_chamber', to: 'f0_watch_alcove', points: [[-1.3163, 0, 0], [0.6795, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_upper_landing', to: 'f1_lookout_bay', points: [[-1.3163, 3, 0], [0.6795, 3, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_guard_chamber', to: 'f1_upper_landing' },
      ],
      targets: [
        { id: 'target_f0_guard_chamber', kind: 'room', at: [-2.168, 0, 0] },
        { id: 'target_f0_watch_alcove', kind: 'room', at: [1.7434, 0, 0] },
        { id: 'target_f1_upper_landing', kind: 'room', at: [-2.168, 3, 0] },
        { id: 'target_f1_lookout_bay', kind: 'room', at: [1.7434, 3, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_guard_chamber' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const id = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(id, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    if (handle.object3D?.userData) {
      handle.object3D.userData.frontageSpec = frontageSpec;
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : [0, 1.5, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (gp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [0.5, 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : 0x8ea4a8;
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : [0, 2.0, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (cp.axis === 'x' ? Math.PI / 2 : 0);
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : [0, yaw, 0];
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [0.45, 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : 0x8b3a2e;
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'slide', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
export default build;
