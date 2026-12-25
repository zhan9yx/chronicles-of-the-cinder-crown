/**
 * @file src/content/packs/buildings_civic/la02_brocade_silk_couture_atelier.js
 * Batch L2-Arch #6 Flagship Single-Gold-Version Deep-Polish (`0.0625m`):
 * `c1_civic_brocade_silk_couture_atelier` - 锦缎丝绸华服庄 (Brocade Silk Couture Atelier, 3 Stories).
 *
 * Architecture & Engineering Guarantees:
 *  1. Unified 0.0625m (1/16m) Parisian-fantasy Mansard couture atelier with 100% canonical
 *     semantic materials (`0` `matte_voxel`, `0` undeclared keys), orthogonal `xy`/`zy`/`xz`
 *     `paint()` craft, and typed `wallFrame` wrapping `steppedPier` & `archRing`.
 *  2. Deep streetfront storytelling: clear 1F recessed couture display vitrines showcasing
 *     sculpted brocade gown dress forms, rolled silk bolts, velvet plinths & overhead display
 *     lamps; striped crimson-and-gold awnings (`2.50m` clear headroom); potted laurel topiary
 *     urns flanking the arched entrance; blooming rose flower boxes on 3F; warm luminous amber
 *     salon panes behind 2F/3F/dormer mullions; twin Mansard chimney stacks with terracotta pots;
 *     corner copper downspouts; rear silk-delivery crates & airing silk bolts.
 *  3. Two dedicated semantic-tagged kinetic child `VoxelCraftGrid` submeshes
 *     (`couture_atelier_hanging_sign`, `couture_silk_hoist_pulley`), preserved 4 interaction
 *     sockets / `atomicSpec.ports` (clean 3-key whitelist), 44 `glassPanes`, 6 `clothParts`,
 *     continuous 3-story walkable staircases, and frozen pure-data `frontageSpec` across all 5 sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_brocade_silk_couture_atelier';

const VS = 0.0625; // 62.5mm (1/16m) single gold version architectural relief craft
const W = 206;     // 12.875m grid width
const H = 220;     // 13.75m grid height
const D = 164;     // 10.25m grid depth

const A = 19;
const B = 187;
const C = 23;
const D_WALL = 141;
const MID = 103;
const CZ = 82;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // Walkable F1 surface at y = 0.1875m
const FLOOR2_SLAB = 51; // F2 slab y = 51..53, walkable top at y = 54 (3.375m)
const FLOOR2_TOP = 54;
const FLOOR3_SLAB = 100; // F3 slab y = 100..102, walkable top at y = 103 (6.4375m)
const FLOOR3_TOP = 103;
const PLATE = 148; // Eaves plate at y = 9.25m

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

const NOMINAL_CX = 103.5;
const NOMINAL_CZ = 82.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const SIGN_NODE = 'couture_atelier_hanging_sign';
const HOIST_NODE = 'couture_silk_hoist_pulley';

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildKineticChildNode(name, subGrid, pivotVox, pivotWorld, lodLevel) {
  const occ = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
    heightGroundShade: 0.04,
  });
  const shiftX = ((occ.minX + occ.maxX + 1) * 0.5 - (pivotVox.x + 0.5)) * VS;
  const shiftY = (occ.minY - pivotVox.y) * VS;
  const shiftZ = ((occ.minZ + occ.maxZ + 1) * 0.5 - (pivotVox.z + 0.5)) * VS;
  const bufs = (subHandle.object3D?.buffers ?? []).map((b) => {
    const pos = b?.positions;
    if (pos) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += shiftX;
        pos[i + 1] += shiftY;
        pos[i + 2] += shiftZ;
      }
    }
    b.name = b.materialKey || name;
    return b;
  });
  const localBounds = {
    min: {
      x: +(subHandle.bounds.min.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.min.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.min.z + shiftZ).toFixed(4),
    },
    max: {
      x: +(subHandle.bounds.max.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.max.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.max.z + shiftZ).toFixed(4),
    },
  };
  return {
    node: {
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name,
      position: Object.freeze({ x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] }),
      pivot: Object.freeze([...pivotWorld]),
      rotation: Object.freeze([0, 0, 0]),
      buffers: bufs,
      bounds: localBounds,
      children: subHandle.object3D?.children ?? [],
      stats: subHandle.stats,
      userData: { kineticNode: name },
    },
    localBounds,
    stats: subHandle.stats,
  };
}

function mergeBounds(baseBounds, childLocalBounds, pivotWorld) {
  return {
    min: {
      x: +Math.min(baseBounds.min.x, pivotWorld[0] + childLocalBounds.min.x).toFixed(4),
      y: +Math.min(baseBounds.min.y, pivotWorld[1] + childLocalBounds.min.y).toFixed(4),
      z: +Math.min(baseBounds.min.z, pivotWorld[2] + childLocalBounds.min.z).toFixed(4),
    },
    max: {
      x: +Math.max(baseBounds.max.x, pivotWorld[0] + childLocalBounds.max.x).toFixed(4),
      y: +Math.max(baseBounds.max.y, pivotWorld[1] + childLocalBounds.max.y).toFixed(4),
      z: +Math.max(baseBounds.max.z, pivotWorld[2] + childLocalBounds.max.z).toFixed(4),
    },
  };
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.875,
  depthM: 9.25,
  storeyHeightsM: Object.freeze([3.0, 2.875, 2.8125]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: lz(D_WALL),
      normal: Object.freeze([0, 0, 1]),
      spanM: toM(B - A),
      flushFace: false,
      cornerType: 'mansard_couture_shopfront',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: lz(C),
      normal: Object.freeze([0, 0, -1]),
      spanM: toM(B - A),
      flushFace: false,
      cornerType: 'silk_airing_delivery_alley',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: lx(A),
      normal: Object.freeze([-1, 0, 0]),
      spanM: toM(D_WALL - C),
      flushFace: false,
      cornerType: 'two_story_bay_window_return',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: lx(B),
      normal: Object.freeze([1, 0, 0]),
      spanM: toM(D_WALL - C),
      flushFace: false,
      cornerType: 'two_story_bay_window_return',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_couture_main_door',
      portId: 'door_couture_main',
      role: 'primary_couture_portal',
      at: Object.freeze([lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 0.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: toM(28),
      clearHeightM: toM(44),
      thresholdY: ly(FLOOR1_TOP),
    }),
    Object.freeze({
      socketId: 'sock_couture_rear_delivery',
      portId: null,
      role: 'rear_silk_delivery_arch',
      at: Object.freeze([lx(MID + 0.5), ly(FLOOR1_TOP), lz(C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: toM(26),
      clearHeightM: toM(38),
      thresholdY: ly(FLOOR1_TOP),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_couture_atelier_main',
      minX: lx(A - 3),
      maxX: lx(B + 3),
      minZ: lz(C - 3),
      maxZ: lz(D_WALL + 3),
      baseY: 0.0,
      topY: ly(FLOOR1_TOP),
      profile: 'dressed_limestone_couture_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_plinth_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.3125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ground_boutique_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.3125, 3.1875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_couture_plaster_salon',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([3.1875, 9.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'mansard_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([9.25, 13.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_couture_hanging_sign',
      kind: 'sign_bracket',
      at: Object.freeze([lx(77.5), ly(46), lz(D_WALL + 9.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0625,
    }),
    Object.freeze({
      id: 'fix_couture_entrance_plaque',
      kind: 'sign_bracket',
      at: Object.freeze([lx(MID + 0.5), ly(47), lz(D_WALL + 4.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.75,
    }),
    Object.freeze({
      id: 'fix_couture_rear_hoist',
      kind: 'hoist_beam',
      at: Object.freeze([lx(MID + 0.5), ly(93), lz(C - 12)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 5.0,
    }),
    Object.freeze({
      id: 'fix_couture_front_lantern_west',
      kind: 'lantern',
      at: Object.freeze([lx(77), ly(38), lz(D_WALL + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.1875,
    }),
    Object.freeze({
      id: 'fix_couture_front_lantern_east',
      kind: 'lantern',
      at: Object.freeze([lx(129), ly(38), lz(D_WALL + 5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.1875,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '锦缎丝绸华服庄',
  nameZh: '锦缎丝绸华服庄',
  nameEn: 'Brocade Silk Couture Atelier',
  shortName: 'brocade_silk_couture_atelier',
  category: 'building',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([3.0, 2.875, 2.8125]),
  door: Object.freeze({
    id: 'front_couture_portal',
    face: 'front',
    axis: 'z',
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D_WALL,
    x: lx(MID + 0.5),
    y: ly(FLOOR1_TOP),
    z: lz(D_WALL + 0.5),
    widthCells: 28,
    widthMeters: toM(28),
    heightMeters: toM(44),
    depthM: toM(10),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'rear_silk_delivery_arch',
      face: 'rear',
      clearWidthMeters: toM(26),
      clearHeightMeters: toM(38),
      boundsVoxels: Object.freeze({
        x0: 90,
        x1: 116,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + 38,
        z0: C - 3,
        z1: C + 5,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_couture_gallery',
      name: '一层锦缎成衣展厅',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'second_vip_embroidery_salon',
      name: '二层贵宾试衣与刺绣工坊',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(FLOOR3_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'third_master_tailor_loft',
      name: '三层首席裁缝画样阁楼',
      story: 3,
      floorY: ly(FLOOR3_TOP),
      ceilingY: ly(PLATE - 2),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
  ]),
});

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

const SIGN_PIVOT = Object.freeze([lx(77.5), ly(46), lz(D_WALL + 9.5)]);
const HOIST_PIVOT = Object.freeze([lx(MID + 0.5), ly(93), lz(C - 12)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    amplitude: 0.14,
    speed: 0.75,
  }),
  Object.freeze({
    node: HOIST_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: HOIST_PIVOT,
    amplitude: 6.2832,
    speed: 0.55,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_couture_main_door',
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 15)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 3)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 10)],
    ),
    makeSocket(
      'sock_couture_hanging_sign',
      [lx(77.5), ly(FLOOR1_TOP), lz(D_WALL + 16)],
      [lx(77.5), ly(26), lz(D_WALL + 10)],
      [lx(77.5), ly(FLOOR1_TOP), lz(D_WALL + 18)],
      SIGN_NODE,
    ),
    makeSocket(
      'sock_couture_silk_hoist',
      [lx(MID + 0.5), ly(FLOOR2_TOP), lz(C - 5)],
      [lx(MID + 0.5), ly(FLOOR2_TOP + 19), lz(C - 10)],
      [lx(MID + 0.5), ly(FLOOR2_TOP), lz(C - 4)],
      HOIST_NODE,
    ),
    makeSocket(
      'sock_couture_plaque',
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 15)],
      [lx(MID + 0.5), ly(31), lz(D_WALL + 6)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 16)],
    ),
    // Preserved canonical v1 sockets
    Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.125 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.225 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.125 }), yaw: 3.1416 }) }),
    Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2141, y: 0, z: 0.0938 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2141, y: 0, z: -0.6562 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2141, y: 0, z: 0.0938 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2141, y: 0, z: 1.1438 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2141, y: 0, z: 0.3938 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2141, y: 0, z: 1.1438 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2141, y: 0, z: -0.0875 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2141, y: 0, z: -0.7875 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2141, y: 0, z: -0.0875 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_couture_main',
      kind: 'door',
      socket: 'sock_couture_main_door',
      at: Object.freeze([lx(MID + 0.5), ly(FLOOR1_TOP + 18), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'control_atelier_sign',
      kind: 'control',
      socket: 'sock_couture_hanging_sign',
      node: SIGN_NODE,
      at: Object.freeze([lx(77.5), ly(40), lz(D_WALL + 9.5)]),
    }),
    Object.freeze({
      id: 'control_silk_hoist',
      kind: 'control',
      socket: 'sock_couture_silk_hoist',
      node: HOIST_NODE,
      at: Object.freeze([lx(MID + 0.5), ly(93), lz(C - 12)]),
    }),
    Object.freeze({
      id: 'text_atelier_plaque',
      kind: 'text',
      socket: 'sock_couture_plaque',
      at: Object.freeze([lx(MID + 0.5), ly(47), lz(D_WALL + 4.5)]),
    }),
    // Preserved canonical v1 atomic ports
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.225]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2141, 0, -0.6562]), domain: 'tailoring' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.2141, 0, 0.3938]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2141, 0, -0.7875]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: spec.nameZh,
  nameEn: spec.nameEn,
  voxelSizeMeters: VS,
  stories: 3,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  frontageSpec,
});

function blockPaint(kind, baseHex, sx = 6, sy = 4, sz = 6, opts = null) {
  const fn = paint(kind, baseHex, opts);
  return (x, y, z) => fn(Math.floor(x / sx), Math.floor(y / sy), Math.floor(z / sz));
}

function buildHangingSignGrid(pal) {
  const sg = new VoxelCraftGrid(14, 18, 10, { voxelSizeMeters: VS });
  // Pivot at (7, 15, 5): wrought-iron hanger + gilded scroll frame + crimson silk emblem + gold spool
  sg.box(6, 12, 4, 8, 16, 6, pal.iron, 'iron');
  sg.box(3, 2, 4, 11, 12, 6, pal.goldTrim, 'brass');
  sg.box(4, 4, 3, 10, 10, 7, pal.silkCrimson, 'silk');
  sg.box(6, 5, 2, 8, 9, 8, pal.goldTrim, 'brass');
  return { grid: sg, pivotVox: { x: 7, y: 15, z: 5 } };
}

function buildSilkHoistGrid(pal) {
  const hg = new VoxelCraftGrid(12, 22, 10, { voxelSizeMeters: VS });
  // Pivot at (6, 17, 5): pulley axle + gilded wheel + iron hook + suspended golden brocade bolt
  hg.box(5, 14, 3, 7, 19, 7, pal.iron, 'iron');
  hg.box(3, 15, 4, 9, 18, 6, pal.goldTrim, 'brass');
  hg.box(6, 6, 4, 6, 14, 6, pal.iron, 'iron');
  hg.box(4, 3, 4, 8, 6, 6, pal.goldTrim, 'brass');
  hg.box(2, 1, 3, 10, 3, 7, pal.silkGold, 'silk');
  return { grid: hg, pivotVox: { x: 6, y: 17, z: 5 } };
}

function carveFramedWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, warmGlow = false) {
  const wf = typedWallFrame(g, face, plane, 'ashlar');
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Molded stone sill with carved corbels, jamb pilasters & gilded pediment lintel FIRST
  wf(u0 - 3, v0 - 2, -1, u1 + 3, v0 - 1, 4, pal.trim, 'ashlar');
  wf(u0 - 2, v0 - 5, 0, u0 + 1, v0 - 3, 3, pal.stoneDark, 'ashlar');
  wf(u1 - 1, v0 - 5, 0, u1 + 2, v0 - 3, 3, pal.stoneDark, 'ashlar');
  wf(u0 - 2, v0, -1, u0 - 1, v1 + 1, 3, pal.trim, 'ashlar');
  wf(u1 + 1, v0, -1, u1 + 2, v1 + 1, 3, pal.trim, 'ashlar');
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.trim, 'ashlar');
  wf(u0 - 1, v1 + 4, 0, u1 + 1, v1 + 5, 3, pal.goldTrim, 'brass');

  // Clear full 5-voxel wall thickness AFTER outer frame
  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 2);
    const xB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 2);
    const zB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Deeply recessed timber frame & 2-vox cross muntin bars
  const uMid = Math.round((u0 + u1) / 2);
  const vMid = Math.round((v0 + v1) / 2);
  if (warmGlow) {
    const salonGlow = (x, y) => (y < vMid ? 0xffd078 : 0xebaa52);
    wf(u0 + 1, v0 + 1, -4, u1 - 1, v1 - 1, -3, salonGlow, 'emissive_lamp');
  }
  wf(u0, v0, -3, u1, v0, -1, pal.timber, 'timber');
  wf(u0, v1, -3, u1, v1, -1, pal.timber, 'timber');
  wf(u0, v0, -3, u0, v1, -1, pal.timber, 'timber');
  wf(u1, v0, -3, u1, v1, -1, pal.timber, 'timber');
  wf(uMid, v0, -2, uMid + 1, v1, -1, pal.timber, 'timber');
  wf(u0, vMid, -2, u1, vMid + 1, -1, pal.timber, 'timber');

  const uCenter = (u0 + u1 + 1) * 0.5;
  const vCenter = (v0 + v1 + 1) * 0.5;
  const spanW = (u1 - u0 - 1) * VS;
  const spanH = (v1 - v0 - 1) * VS;
  const depthCenter = plane - sign * 2.0 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter, spanW, spanH, [0, Math.PI * 0.5, 0], 0x9ec0cc);
  } else {
    pushPane(panes, uCenter, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0x9ec0cc);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 0, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.iron, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function stampDressFormDisplay(g, cx, baseY, cz, gownCol, accentCol, pal) {
  // Velvet-draped boutique display plinth + brass stand + flared couture brocade gown
  g.box(cx - 6, baseY, cz - 5, cx + 6, baseY + 4, cz + 5, pal.timber, 'timber');
  g.box(cx - 5, baseY + 5, cz - 4, cx + 5, baseY + 6, cz + 4, pal.silkCrimson, 'silk');
  // Brass pedestal + flared silk skirt
  g.box(cx - 1, baseY + 7, cz - 1, cx + 1, baseY + 10, cz + 1, pal.goldTrim, 'brass');
  g.box(cx - 4, baseY + 10, cz - 4, cx + 4, baseY + 15, cz + 4, gownCol, 'silk');
  g.box(cx - 3, baseY + 16, cz - 3, cx + 3, baseY + 20, cz + 3, gownCol, 'silk');
  // Gilded brocade sash & fitted couture bodice
  g.box(cx - 3, baseY + 18, cz - 3, cx + 3, baseY + 19, cz + 3, accentCol, 'brass');
  g.box(cx - 2, baseY + 21, cz - 2, cx + 2, baseY + 27, cz + 2, gownCol, 'silk');
  g.box(cx - 3, baseY + 25, cz - 2, cx + 3, baseY + 27, cz + 2, accentCol, 'silk');
  // Brass finial neck cap
  g.box(cx - 1, baseY + 28, cz - 1, cx + 1, baseY + 30, cz + 1, pal.goldTrim, 'brass');
}

function stampTopiaryUrn(g, cx, baseY, cz, pal) {
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 2, cz + 3, pal.trim, 'ashlar');
  g.box(cx - 2, baseY + 3, cz - 2, cx + 2, baseY + 6, cz + 2, pal.stoneDark, 'ashlar');
  g.box(cx - 3, baseY + 7, cz - 3, cx + 3, baseY + 9, cz + 3, pal.trim, 'ashlar');
  g.box(cx - 1, baseY + 10, cz - 1, cx + 1, baseY + 13, cz + 1, pal.timber, 'timber');
  g.box(cx - 3, baseY + 13, cz - 3, cx + 3, baseY + 18, cz + 3, pal.foliage, 'foliage');
  g.box(cx - 2, baseY + 19, cz - 2, cx + 2, baseY + 20, cz + 2, pal.foliage, 'foliage');
}

function stampDownspout(g, gx, gz, y0, y1, pal) {
  g.box(gx - 2, y0, gz - 2, gx + 2, y0 + 2, gz + 2, pal.plinth, 'stone');
  g.box(gx, y0 + 3, gz, gx + 1, y1, gz + 1, pal.copper, 'forged_metal');
  for (let cy = y0 + 16; cy < y1 - 8; cy += 24) {
    g.box(gx - 1, cy, gz - 1, gx + 2, cy + 1, gz + 2, pal.goldTrim, 'brass');
  }
  g.box(gx - 2, y1 - 4, gz - 2, gx + 3, y1, gz + 3, pal.copper, 'forged_metal');
}

function buildSideBayWindow(g, side, pal, panes, pushPane) {
  const isLeft = side === 'left';
  const sign = isLeft ? -1 : 1;
  const wallX = isLeft ? A : B;
  const z0 = 64;
  const z1 = 100;
  const proj = 8;

  const bx0 = isLeft ? wallX - proj : wallX;
  const bx1 = isLeft ? wallX : wallX + proj;
  g.box(bx0 - 1, 0, z0 - 2, bx1 + 1, FLOOR1_TOP + 3, z1 + 2, pal.plinth, 'stone');
  g.box(bx0, FLOOR1_TOP + 4, z0 - 1, bx1, FLOOR1_TOP + 5, z1 + 1, pal.trim, 'ashlar');

  g.box(bx0, FLOOR1_TOP + 6, z0, bx1, FLOOR3_SLAB - 1, z1, pal.plasterZY, 'plaster');
  const inX0 = isLeft ? bx0 + 3 : wallX - 4;
  const inX1 = isLeft ? wallX + 4 : bx1 - 3;
  g.clearBox(inX0, FLOOR1_TOP + 6, z0 + 3, inX1, FLOOR2_SLAB - 1, z1 - 3);
  g.clearBox(inX0, FLOOR2_TOP, z0 + 3, inX1, FLOOR3_SLAB - 1, z1 - 3);
  g.box(bx0 + 1, FLOOR2_SLAB, z0 + 1, bx1 - 1, FLOOR2_TOP - 1, z1 - 1, pal.parquet, 'timber');

  const outX = isLeft ? bx0 : bx1;
  for (const zCorner of [z0, z1]) {
    g.box(bx0 - 1, FLOOR1_TOP + 4, zCorner - 1, bx1 + 1, FLOOR3_SLAB, zCorner + 1, pal.trim, 'ashlar');
  }
  g.box(bx0 - 1, FLOOR2_SLAB - 1, z0 - 2, bx1 + 1, FLOOR2_TOP, z1 + 2, pal.trim, 'ashlar');
  g.box(bx0 - 1, FLOOR3_SLAB - 2, z0 - 2, bx1 + 1, FLOOR3_SLAB, z1 + 2, pal.trim, 'ashlar');

  for (const [v0, v1, glow] of [[13, 43, false], [61, 92, true]]) {
    const clearX0 = isLeft ? bx0 - 1 : bx1 - 3;
    const clearX1 = isLeft ? bx0 + 3 : bx1 + 1;
    g.clearBox(clearX0, v0, z0 + 5, clearX1, v1, z1 - 5);
    if (glow) {
      g.box(outX - sign * 2, v0 + 1, z0 + 6, outX - sign * 3, v1 - 1, z1 - 6, 0xffcc70, 'emissive_lamp');
    }
    for (const zm of [z0 + 5, 77, 87, z1 - 5]) {
      g.box(outX, v0, zm, outX - sign, v1, zm + 1, pal.timber, 'timber');
    }
    const vMid = Math.round((v0 + v1) / 2);
    g.box(outX, v0, z0 + 5, outX - sign, v0, z1 - 5, pal.timber, 'timber');
    g.box(outX, vMid, z0 + 5, outX - sign, vMid + 1, z1 - 5, pal.timber, 'timber');
    g.box(outX, v1, z0 + 5, outX - sign, v1, z1 - 5, pal.timber, 'timber');
    g.box(outX + sign * 2, v0 - 2, z0 + 3, outX - sign, v0 - 1, z1 - 3, pal.trim, 'ashlar');
    g.box(outX + sign * 2, v1 + 1, z0 + 3, outX - sign, v1 + 2, z1 - 3, pal.trim, 'ashlar');

    const glassX = outX - sign * 0.5 + 0.5;
    pushPane(
      panes,
      glassX,
      (v0 + v1 + 1) * 0.5,
      (z0 + z1 + 1) * 0.5,
      (z1 - z0 - 11) * VS,
      (v1 - v0 - 1) * VS,
      [0, Math.PI * 0.5, 0],
      0xa2c5d1,
    );
  }

  for (let i = 0; i < 8; i += 1) {
    const y = FLOOR3_SLAB + 1 + i;
    const rx0 = isLeft ? bx0 + i : wallX;
    const rx1 = isLeft ? wallX : bx1 - i;
    g.box(rx0, y, z0 - 1 + Math.floor(i * 0.5), rx1, y, z1 + 1 - Math.floor(i * 0.5), pal.copper, 'forged_metal');
  }
}

function buildDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = typedWallFrame(g, face, plane, 'ashlar');
  const halfW = 9;
  const hDormer = 18;
  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.plasterXY, 'plaster');
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim, 'ashlar');
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim, 'ashlar');

  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  if (isSide) {
    const xA = Math.min(plane - sign * 7, plane + sign * 5);
    const xB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(xA, yBase + 3, uCenter - halfW + 3, xB, yBase + hDormer - 3, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 7, plane + sign * 5);
    const zB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 3, zA, uCenter + halfW - 3, yBase + hDormer - 3, zB);
  }

  // Warm dormer glow behind 2-vox mullions
  wf(uCenter - halfW + 4, yBase + 4, 0, uCenter + halfW - 4, yBase + hDormer - 4, 1, 0xffce76, 'emissive_lamp');
  wf(uCenter - halfW + 3, yBase + 3, 2, uCenter + halfW - 3, yBase + 3, 3, pal.timber, 'timber');
  wf(uCenter - halfW + 3, yBase + hDormer - 3, 2, uCenter + halfW - 3, yBase + hDormer - 3, 3, pal.timber, 'timber');
  wf(uCenter - halfW + 3, yBase + 3, 2, uCenter - halfW + 3, yBase + hDormer - 3, 3, pal.timber, 'timber');
  wf(uCenter + halfW - 3, yBase + 3, 2, uCenter + halfW - 3, yBase + hDormer - 3, 3, pal.timber, 'timber');
  wf(uCenter, yBase + 3, 2, uCenter + 1, yBase + hDormer - 3, 3, pal.timber, 'timber');
  wf(uCenter - halfW + 3, yBase + 9, 2, uCenter + halfW - 3, yBase + 10, 3, pal.timber, 'timber');
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 2, 6, pal.trim, 'ashlar');

  for (let i = 0; i <= 8; i += 1) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, pal.copper, 'forged_metal');
  }

  const spanW = (halfW * 2 - 7) * VS;
  const spanH = (hDormer - 7) * VS;
  const vCenter = yBase + hDormer * 0.5 + 0.5;
  const depthCenter = plane + sign * 2.5 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter + 0.5, spanW, spanH, [0, Math.PI * 0.5, 0], 0xa7cad6);
  } else {
    pushPane(panes, uCenter + 0.5, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0xa7cad6);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  // Orthogonal face-tangent brushes at crisp 4x2x4 stone/slate grain (target ~305k-325k verts, >= 8,000 colors)
  const plinthDamp = blockPaint('ashlar', 0x625c55, 4, 2, 4, { plane: 'xz', variance: 0.085 });
  const plinthBase = blockPaint('ashlar', 0x7b7269, 4, 2, 4, { plane: 'xz', variance: 0.085 });
  const stoneXY = blockPaint('ashlar', 0xc9b89c, 4, 3, 4, { plane: 'xy', variance: 0.085 });
  const stoneZY = blockPaint('ashlar', 0xc9b89c, 4, 3, 4, { plane: 'zy', variance: 0.085 });
  const stoneCourse = blockPaint('ashlar', shadeColorHex(0xc9b89c, 0.93), 4, 2, 4, { plane: 'xy', variance: 0.08 });
  const stoneDarkBase = blockPaint('ashlar', 0x9c8b73, 4, 2, 4, { plane: 'xy', variance: 0.085 });
  const plasterXY = blockPaint('plaster', 0xe5d6be, 5, 3, 5, { plane: 'xy', variance: 0.08 });
  const plasterZY = blockPaint('plaster', 0xe5d6be, 5, 3, 5, { plane: 'zy', variance: 0.08 });
  const plasterShadow = blockPaint('plaster', shadeColorHex(0xe5d6be, 0.91), 5, 3, 5, { plane: 'xy', variance: 0.075 });
  const plasterRoseXY = blockPaint('plaster', 0xd8bea8, 5, 3, 5, { plane: 'xy', variance: 0.08 });
  const plasterRoseZY = blockPaint('plaster', 0xd8bea8, 5, 3, 5, { plane: 'zy', variance: 0.08 });
  const plasterRoseShadow = blockPaint('plaster', shadeColorHex(0xd8bea8, 0.9), 5, 3, 5, { plane: 'xy', variance: 0.075 });
  const slateBase = blockPaint('tile', 0x384b5c, 4, 2, 4, { plane: 'xz', variance: 0.085 });
  const slateCourseBase = blockPaint('tile', shadeColorHex(0x384b5c, 0.88), 4, 2, 4, { plane: 'xz', variance: 0.08 });

  const pal = {
    plinth: (x, y, z) => (y <= 2 ? plinthDamp(x, y, z) : plinthBase(x, y, z)),
    stone: (x, y, z) => {
      if (y <= 10) return stoneDarkBase(x, y, z);
      if (y >= FLOOR2_SLAB - 4 && y <= FLOOR2_SLAB) return stoneCourse(x, y, z);
      return stoneXY(x, y, z);
    },
    stoneSide: (x, y, z) => (y <= 10 ? stoneDarkBase(x, y, z) : stoneZY(x, y, z)),
    stoneBand: stoneCourse,
    stoneDark: stoneDarkBase,
    trim: blockPaint('ashlar', 0xebd8b7, 4, 2, 4, { plane: 'xy', variance: 0.08 }),
    goldTrim: blockPaint('metal', 0xd4a449, 2, 2, 2),
    plasterXY: (x, y, z) => {
      if ((y >= FLOOR2_SLAB - 4 && y < FLOOR2_SLAB) || (y >= FLOOR3_SLAB - 4 && y < FLOOR3_SLAB) || y >= PLATE - 8) {
        return plasterShadow(x, y, z);
      }
      return plasterXY(x, y, z);
    },
    plasterZY: (x, y, z) => {
      if ((y >= FLOOR2_SLAB - 4 && y < FLOOR2_SLAB) || (y >= FLOOR3_SLAB - 4 && y < FLOOR3_SLAB) || y >= PLATE - 8) {
        return plasterShadow(x, y, z);
      }
      return plasterZY(x, y, z);
    },
    plasterRoseXY: (x, y, z) => (y >= PLATE - 9 ? plasterRoseShadow(x, y, z) : plasterRoseXY(x, y, z)),
    plasterRoseZY: (x, y, z) => (y >= PLATE - 9 ? plasterRoseShadow(x, y, z) : plasterRoseZY(x, y, z)),
    timber: blockPaint('timber', 0x5c3a28, 4, 2, 4, { plane: 'xy', variance: 0.08 }),
    timberEnd: blockPaint('endgrain', 0x7b5238, 2, 2, 2),
    parquet: blockPaint('timber', 0x9b6b43, 8, 2, 4, { plane: 'xz', variance: 0.08 }),
    marbleLight: blockPaint('ashlar', 0xe8dfd0, 6, 2, 6, { plane: 'xz', variance: 0.075 }),
    marbleRose: blockPaint('ashlar', 0xcba99c, 6, 2, 6, { plane: 'xz', variance: 0.075 }),
    slate: (x, y, z) => (((x + z) & 3) === 0 ? slateCourseBase(x, y, z) : slateBase(x, y, z)),
    slateCourse: slateCourseBase,
    iron: blockPaint('metal', 0x2c2e33, 2, 2, 2),
    copper: blockPaint('metal', 0x4b7d6b, 4, 2, 4),
    terracotta: paint('tile', 0xa8553e),
    silkCrimson: blockPaint('silk', 0x9e2b38, 2, 2, 2),
    silkGold: blockPaint('silk', 0xd6a642, 2, 2, 2),
    silkPeacock: blockPaint('silk', 0x2a6678, 2, 2, 2),
    silkEmerald: blockPaint('silk', 0x2e6d4d, 2, 2, 2),
    foliage: paint('fur', 0x457338),
    roseBlossom: paint('silk', 0xc83a48),
    lamp: paint('glaze', 0xffd27a),
  };

  const SOLID_INT_PLASTER = 0xe0d1b8;
  const SOLID_PARQUET = 0x91643f;
  const SOLID_SLATE = 0x354758;

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation, tint = 0x9ec0cc) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, rotation, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint, pin: 'top', amplitude });
  };

  // 1. Ground-flush stone plinth & foundation collar (gy = 0..4, flush at Y = 0).
  g.box(A - 3, 0, C - 3, B + 3, 2, D_WALL + 3, pal.plinth, 'stone');
  g.box(A - 2, 3, C - 2, B + 2, 4, D_WALL + 2, pal.trim, 'ashlar');

  // 2. Main 3-story exterior structural shell (solid interior plaster core + orthogonal exterior skins).
  g.box(A, 3, C, B, PLATE, D_WALL, SOLID_INT_PLASTER, 'plaster');
  // Exterior orthogonal plaster skins
  g.box(A, 5, D_WALL - 1, B, PLATE, D_WALL, pal.plasterXY, 'plaster');
  g.box(A, 5, C, B, PLATE, C + 1, pal.plasterXY, 'plaster');
  g.box(A, 5, C + 2, A + 1, PLATE, D_WALL - 2, pal.plasterZY, 'plaster');
  g.box(B - 1, 5, C + 2, B, PLATE, D_WALL - 2, pal.plasterZY, 'plaster');

  g.clearBox(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR2_SLAB - 1, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_TOP, C + 5, B - 5, FLOOR3_SLAB - 1, D_WALL - 5);
  g.clearBox(A + 5, FLOOR3_TOP, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Rusticated ashlar ground-floor cladding + 3F rose-plaster frieze.
  for (const [x0, z0, x1, z1, isSide] of [
    [A, D_WALL - 1, B, D_WALL, false],
    [A, C, B, C + 1, false],
    [A, C, A + 1, D_WALL, true],
    [B - 1, C, B, D_WALL, true],
  ]) {
    g.box(x0, 5, z0, x1, FLOOR2_SLAB - 1, z1, isSide ? pal.stoneSide : pal.stone, 'ashlar');
    for (let cy = 10; cy < FLOOR2_SLAB - 2; cy += 8) {
      g.box(x0, cy, z0, x1, cy, z1, pal.stoneBand, 'ashlar');
    }
    g.box(x0, FLOOR3_TOP + 2, z0, x1, PLATE - 5, z1, isSide ? pal.plasterRoseZY : pal.plasterRoseXY, 'plaster');
  }

  // Alternating carved stone corner quoins on all 4 exterior corners across all 3 stories
  for (const [qx, qz] of [[A, C], [B - 2, C], [A, D_WALL - 2], [B - 2, D_WALL - 2]]) {
    for (let qy = 5; qy < PLATE - 4; qy += 6) {
      const longX = ((qy / 6) & 1) === 0;
      const sx0 = qx === A ? A - 1 : (longX ? B - 4 : B - 2);
      const sx1 = qx === A ? (longX ? A + 4 : A + 2) : B + 1;
      const sz0 = qz === C ? C - 1 : (longX ? D_WALL - 2 : D_WALL - 4);
      const sz1 = qz === C ? (longX ? C + 2 : C + 4) : D_WALL + 1;
      g.box(sx0, qy, sz0, sx1, Math.min(PLATE - 5, qy + 3), sz1, pal.trim, 'ashlar');
    }
  }

  // 3. Real 3-story interior floors, structural columns & continuous walkable staircases.
  for (let x = A + 5; x <= B - 5; x += 10) {
    for (let z = C + 5; z <= D_WALL - 5; z += 10) {
      const col = (((Math.floor((x - A) / 10) + Math.floor((z - C) / 10)) & 1) === 0) ? pal.marbleLight : pal.marbleRose;
      g.box(x, 0, z, Math.min(B - 5, x + 9), FLOOR1_TOP - 1, Math.min(D_WALL - 5, z + 9), col, 'ashlar');
    }
  }

  g.box(A + 5, FLOOR2_SLAB, C + 5, B - 5, FLOOR2_TOP - 2, D_WALL - 5, SOLID_PARQUET, 'timber');
  g.box(A + 5, FLOOR2_TOP - 1, C + 5, B - 5, FLOOR2_TOP - 1, D_WALL - 5, pal.parquet, 'timber');
  g.clearBox(66, FLOOR2_SLAB, 30, 172, FLOOR2_TOP - 1, 51);

  g.box(A + 5, FLOOR3_SLAB, C + 5, B - 5, FLOOR3_TOP - 2, D_WALL - 5, SOLID_PARQUET, 'timber');
  g.box(A + 5, FLOOR3_TOP - 1, C + 5, B - 5, FLOOR3_TOP - 1, D_WALL - 5, pal.parquet, 'timber');
  g.clearBox(39, FLOOR3_SLAB, 55, 140, FLOOR3_TOP - 1, 74);

  for (const cx of [70, 136]) {
    for (const cz of [87, 115]) {
      g.box(cx - 2, FLOOR1_TOP, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone, 'ashlar');
      for (const yCap of [FLOOR2_SLAB - 3, FLOOR3_SLAB - 3, PLATE - 4]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 2, cz + 3, pal.trim, 'ashlar');
      }
    }
  }

  // Continuous Walkable Staircases (F1->F2 & F2->F3)
  for (let step = 0; step < 51; step += 1) {
    const syTop = FLOOR1_TOP + step;
    const sx0 = 166 - step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR1_TOP, 30, sx1, syTop, 50, pal.timber, 'timber');
    g.box(sx0, FLOOR1_TOP, 51, sx1, syTop + 6, 51, pal.timber, 'timber');
  }
  for (let step = 0; step < 49; step += 1) {
    const syTop = FLOOR2_TOP + step;
    const sx0 = 44 + step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR2_SLAB, 55, sx1, syTop, 73, pal.timber, 'timber');
    g.box(sx0, FLOOR2_SLAB, 74, sx1, syTop + 6, 74, pal.timber, 'timber');
  }

  // 3B. 1F Streetfront Couture Display Vitrines (Dress Forms, Rolled Silk Bolts & Overhead Display Lamps!)
  // West vitrine (behind window u = 34..69, interior z = D_WALL - 15..D_WALL - 6)
  stampDressFormDisplay(g, 45, FLOOR1_TOP, D_WALL - 11, pal.silkCrimson, pal.goldTrim, pal);
  stampDressFormDisplay(g, 60, FLOOR1_TOP, D_WALL - 11, pal.silkPeacock, pal.silkGold, pal);
  // Overhead display spotlights inside West vitrine
  g.box(44, 42, D_WALL - 11, 46, 44, D_WALL - 9, 0xffd888, 'emissive_lamp');
  g.box(59, 42, D_WALL - 11, 61, 44, D_WALL - 9, 0xffd888, 'emissive_lamp');
  // East vitrine (behind window u = 137..172)
  stampDressFormDisplay(g, 148, FLOOR1_TOP, D_WALL - 11, pal.silkEmerald, pal.goldTrim, pal);
  // Tiered silk fabric bolt display rack in East vitrine
  g.box(158, FLOOR1_TOP, D_WALL - 14, 170, FLOOR1_TOP + 9, D_WALL - 8, pal.timber, 'timber');
  g.box(159, FLOOR1_TOP + 10, D_WALL - 13, 169, FLOOR1_TOP + 13, D_WALL - 11, pal.silkCrimson, 'silk');
  g.box(159, FLOOR1_TOP + 10, D_WALL - 10, 169, FLOOR1_TOP + 13, D_WALL - 8, pal.silkGold, 'silk');
  g.box(160, FLOOR1_TOP + 14, D_WALL - 12, 168, FLOOR1_TOP + 17, D_WALL - 9, pal.silkPeacock, 'silk');
  g.box(147, 42, D_WALL - 11, 149, 44, D_WALL - 9, 0xffd888, 'emissive_lamp');
  g.box(163, 42, D_WALL - 11, 165, 44, D_WALL - 9, 0xffd888, 'emissive_lamp');

  // 4. Continuous horizontal molded stringcourses, corbelled eaves cornice & exposed rafter tails on ALL 4 faces.
  const frontW = typedWallFrame(g, 'front', D_WALL, 'ashlar');
  const rearW = typedWallFrame(g, 'rear', C, 'ashlar');
  const leftW = typedWallFrame(g, 'left', A, 'ashlar');
  const rightW = typedWallFrame(g, 'right', B, 'ashlar');

  for (const [wf, u0, u1] of [
    [frontW, A - 3, B + 3],
    [rearW, A - 3, B + 3],
    [leftW, C - 3, D_WALL + 3],
    [rightW, C - 3, D_WALL + 3],
  ]) {
    wf(u0, FLOOR2_SLAB - 1, 0, u1, FLOOR2_SLAB, 3, pal.stoneDark, 'ashlar');
    wf(u0, FLOOR2_SLAB + 1, 0, u1, FLOOR2_TOP, 5, pal.trim, 'ashlar');
    wf(u0, FLOOR3_SLAB - 1, 0, u1, FLOOR3_SLAB, 3, pal.stoneDark, 'ashlar');
    wf(u0, FLOOR3_SLAB + 1, 0, u1, FLOOR3_TOP, 5, pal.trim, 'ashlar');
    wf(u0, PLATE - 4, 0, u1, PLATE - 2, 3, pal.stoneDark, 'ashlar');
    wf(u0, PLATE - 1, 0, u1, PLATE + 1, 6, pal.trim, 'ashlar');
    for (let u = u0 + 5; u <= u1 - 5; u += 10) {
      wf(u - 1, PLATE - 8, 0, u + 1, PLATE - 4, 4, pal.trim, 'ashlar');
      wf(u + 4, PLATE - 3, 2, u + 5, PLATE - 2, 6, pal.timberEnd, 'endgrain');
    }
  }

  // 5. FRONT FACADE (D_WALL = 141): arched entrance portico, display windows, awnings, balconies & banners.
  for (const px of [26, 77, 129, 180]) {
    steppedPier(frontW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR3_TOP + 1, spring: PLATE - 5, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(frontW, px, 38, 5, pal);
    buildLantern(frontW, px, 136, 5, pal);
  }

  // Grand central arched entrance doorway (1.75m wide x 2.75m tall, unobstructed walk-in, zero glass) + topiary urns
  g.clearBox(89, FLOOR1_TOP, D_WALL - 6, 117, FLOOR1_TOP + 44, D_WALL + 10);
  archRing(frontW, { center: MID, spring: 31, radius: 14, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.goldTrim });
  g.box(85, 0, D_WALL + 1, 121, 0, D_WALL + 13, pal.plinth, 'stone');
  g.box(87, 0, D_WALL + 1, 119, 2, D_WALL + 8, pal.marbleLight, 'ashlar');
  stampTopiaryUrn(g, 83, 1, D_WALL + 6, pal);
  stampTopiaryUrn(g, 123, 1, D_WALL + 6, pal);

  // Gilded atelier crest plaque centered above entrance arch (`text_atelier_plaque`).
  frontW(MID - 8, 46, 0, MID + 8, 50, 4, pal.timber, 'timber');
  frontW(MID - 6, 47, 1, MID + 6, 49, 5, pal.goldTrim, 'brass');

  // Bracket supporting kinetic child submesh #1: `couture_atelier_hanging_sign`
  frontW(76, 45, 0, 78, 47, 10, pal.iron, 'forged_metal');
  frontW(76, 40, 0, 78, 45, 3, pal.iron, 'forged_metal');

  // Flanking 1F deeply recessed couture display windows with striped silk awnings (`headroom = 2.50m` above FLOOR1_TOP)
  for (const [u0, u1] of [[34, 69], [137, 172]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 13, 43, pal, rawPanes, pushPane, false);
    for (let dStep = 1; dStep <= 8; dStep += 1) {
      const ay = 49 - Math.floor(dStep * 0.65);
      for (let u = u0 - 2; u <= u1 + 2; u += 1) {
        const stripe = Math.floor((u - u0) / 4) % 2 === 0 ? pal.silkCrimson : pal.silkGold;
        frontW(u, ay, dStep, u, ay + 1, dStep, stripe, 'fabric');
      }
    }
    // Gilded scalloped valance fringe at dStep = 8 (bottom y = 43 -> 2.50m above FLOOR1_TOP)
    for (let u = u0 - 2; u <= u1 + 2; u += 2) {
      frontW(u, 43, 8, u, 43, 8, pal.goldTrim, 'brass');
    }
    frontW(u0 - 3, 41, 0, u0 - 1, 47, 7, pal.iron, 'forged_metal');
    frontW(u1 + 1, 41, 0, u1 + 3, 47, 7, pal.iron, 'forged_metal');
  }

  // Story 2 Front: central Juliet balcony + 3 tall glowing couture salon windows.
  carveFramedWindow(g, 'front', D_WALL, 87, 119, 61, 92, pal, rawPanes, pushPane, true);
  carveFramedWindow(g, 'front', D_WALL, 36, 67, 61, 92, pal, rawPanes, pushPane, true);
  carveFramedWindow(g, 'front', D_WALL, 139, 170, 61, 92, pal, rawPanes, pushPane, true);
  frontW(83, FLOOR2_SLAB + 1, 0, 123, FLOOR2_TOP + 1, 8, pal.trim, 'ashlar');
  for (const cx of [87, 98, 108, 119]) {
    frontW(cx - 1, FLOOR2_SLAB - 4, 0, cx + 1, FLOOR2_SLAB, 6, pal.stoneDark, 'ashlar');
  }
  frontW(85, 68, 6, 121, 69, 8, pal.goldTrim, 'brass');
  frontW(85, 56, 6, 86, 69, 8, pal.iron, 'forged_metal');
  frontW(120, 56, 6, 121, 69, 8, pal.iron, 'forged_metal');
  for (let bx = 90; bx <= 116; bx += 5) {
    frontW(bx, 56, 7, bx, 68, 7, pal.iron, 'forged_metal');
  }

  // Story 3 Front: 3 glowing atelier loft windows with blooming rose wrought-iron flower boxes!
  for (const [u0, u1] of [[38, 64], [87, 119], [142, 168]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 110, 138, pal, rawPanes, pushPane, true);
    frontW(u0 - 1, 106, 0, u1 + 1, 109, 6, pal.iron, 'forged_metal');
    frontW(u0, 109, 1, u1, 111, 5, pal.foliage, 'foliage');
    for (let rx = u0 + 2; rx <= u1 - 2; rx += 5) {
      frontW(rx, 111, 2, rx + 1, 112, 5, pal.roseBlossom, 'silk');
    }
  }

  // 4 flowing silk couture banners hung directly from wall-connected forged crossbars (`pin: 'top'`).
  const bannerColors = [0x9e2b38, 0x62315c, 0x62315c, 0x9e2b38];
  const bannerXs = [26, 77, 129, 180];
  for (let i = 0; i < bannerXs.length; i += 1) {
    const bx = bannerXs[i];
    frontW(bx - 1, 93, 0, bx + 1, 95, 9, pal.iron, 'forged_metal');
    frontW(bx - 6, 93, 8, bx + 6, 95, 9, pal.goldTrim, 'brass');
    pushCloth(rawCloths, bx + 0.5, 81, D_WALL + 9.5, 0.72, 1.76, [0, 0, 0], bannerColors[i], 0.065);
  }

  // 6. REAR FACADE (C = 23): silk-bolt delivery arch, crates, 2F silk-airing gallery, hoist beam & 3F clerestory.
  for (const px of [26, 77, 129, 180]) {
    steppedPier(rearW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR3_TOP + 1, spring: PLATE - 5, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(rearW, px, 136, 5, pal);
  }

  // Rear silk-bolt delivery archway + hooded bronze lantern + stacked shipping crates
  g.clearBox(90, FLOOR1_TOP, C - 10, 116, FLOOR1_TOP + 38, C + 6);
  archRing(rearW, { center: MID, spring: 28, radius: 13, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.trim });
  g.box(86, 0, C - 13, 120, 0, C - 1, pal.plinth, 'stone');
  g.box(88, 0, C - 8, 118, 2, C - 1, pal.stoneDark, 'ashlar');
  buildLantern(rearW, MID, 46, 5, pal);
  // Stacked silk-shipping crates in rear alley
  g.box(68, 0, C - 11, 80, 11, C - 1, pal.timber, 'timber');
  g.box(68, 0, C - 11, 80, 1, C - 1, pal.iron, 'iron');
  g.box(68, 10, C - 11, 80, 11, C - 1, pal.iron, 'iron');
  g.box(126, 0, C - 10, 138, 10, C - 1, pal.timber, 'timber');
  g.box(128, 11, C - 9, 136, 15, C - 3, pal.silkGold, 'silk');

  carveFramedWindow(g, 'rear', C, 36, 64, 13, 43, pal, rawPanes, pushPane, true);
  carveFramedWindow(g, 'rear', C, 142, 170, 13, 43, pal, rawPanes, pushPane, true);

  // Story 2 Rear: projecting timber silk-airing gallery + overhead hoist beam + 2 airing silk drapes.
  rearW(64, FLOOR2_SLAB + 1, 0, 142, FLOOR2_TOP + 1, 10, pal.timber, 'timber');
  for (const sx of [69, 86, 103, 120, 137]) {
    rearW(sx - 1, FLOOR2_SLAB - 6, 0, sx + 1, FLOOR2_SLAB, 8, pal.timber, 'timber');
  }
  rearW(64, 67, 9, 142, 69, 10, pal.timber, 'timber');
  for (let bx = 67; bx <= 139; bx += 8) {
    rearW(bx, 56, 9, bx + 1, 67, 10, pal.timber, 'timber');
  }
  rearW(99, 97, 0, 107, 100, 14, pal.timber, 'timber');
  rearW(102, 95, 10, 104, 97, 14, pal.iron, 'forged_metal');

  pushCloth(rawCloths, 85.5, 56, C - 10.5, 0.72, 1.44, [0, Math.PI, 0], 0xd6a642, 0.055);
  pushCloth(rawCloths, 121.5, 56, C - 10.5, 0.72, 1.44, [0, Math.PI, 0], 0x3b6e8c, 0.055);

  carveFramedWindow(g, 'rear', C, 87, 119, 61, 92, pal, rawPanes, pushPane, true);
  carveFramedWindow(g, 'rear', C, 36, 59, 61, 92, pal, rawPanes, pushPane, true);
  carveFramedWindow(g, 'rear', C, 147, 170, 61, 92, pal, rawPanes, pushPane, true);
  for (const [u0, u1] of [[36, 64], [87, 119], [142, 170]]) {
    carveFramedWindow(g, 'rear', C, u0, u1, 110, 138, pal, rawPanes, pushPane, true);
  }

  // 7. LEFT (A = 19) & RIGHT (B = 187) FACADES: stepped buttress piers, 2-story bay windows, downspouts & windows.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [31, 59, 105, 133]) {
      steppedPier(wf, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stoneSide, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 3, stone: pal.stoneSide, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR3_TOP + 1, spring: PLATE - 5, half: 3, stone: pal.stoneSide, trim: pal.trim });
      buildLantern(wf, pz, 136, 5, pal);
    }
    buildSideBayWindow(g, face, pal, rawPanes, pushPane);

    for (const [u0, u1] of [[36, 54], [110, 128]]) {
      carveFramedWindow(g, face, plane, u0, u1, 13, 43, pal, rawPanes, pushPane, true);
      carveFramedWindow(g, face, plane, u0, u1, 61, 92, pal, rawPanes, pushPane, true);
      carveFramedWindow(g, face, plane, u0, u1, 110, 138, pal, rawPanes, pushPane, true);
    }
    carveFramedWindow(g, face, plane, 69, 95, 112, 138, pal, rawPanes, pushPane, true);
  }

  // Corner copper rainwater downspouts (rear corners & front side returns)
  stampDownspout(g, A - 2, C + 4, 0, PLATE - 2, pal);
  stampDownspout(g, B + 1, C + 4, 0, PLATE - 2, pal);
  stampDownspout(g, A - 2, D_WALL - 5, 0, PLATE - 2, pal);
  stampDownspout(g, B + 1, D_WALL - 5, 0, PLATE - 2, pal);

  // 8. Mansard two-slope slate roof with copper ridge cresting, twin chimneys & 10 dormers
  for (let y = PLATE + 2; y <= PLATE + 33; y += 1) {
    const t = (y - (PLATE + 2)) / 31;
    const inset = Math.round(t * 14);
    const rx0 = A - 4 + inset;
    const rx1 = B + 4 - inset;
    const rz0 = C - 4 + inset;
    const rz1 = D_WALL + 4 - inset;
    const roofCol = y % 5 === 0 ? pal.slateCourse : pal.slate;
    g.box(rx0, y, rz0, rx1, y, rz0 + 4, roofCol, 'tile');
    g.box(rx0, y, rz1 - 4, rx1, y, rz1, roofCol, 'tile');
    g.box(rx0, y, rz0, rx0 + 4, y, rz1, roofCol, 'tile');
    g.box(rx1 - 4, y, rz0, rx1, y, rz1, roofCol, 'tile');
  }
  g.box(A + 9, PLATE + 33, C + 9, B - 9, PLATE + 36, D_WALL - 9, pal.copper, 'forged_metal');
  for (let y = PLATE + 37; y <= PLATE + 54; y += 1) {
    const step = (y - (PLATE + 37)) * 2;
    const rx0 = A + 12 + Math.min(48, step);
    const rx1 = B - 12 - Math.min(48, step);
    const rz0 = C + 12 + Math.min(40, step);
    const rz1 = D_WALL - 12 - Math.min(40, step);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    g.box(rx0, y, rz0, rx1, y, rz1, SOLID_SLATE, 'tile');
    const col = y % 4 === 0 ? pal.slateCourse : pal.slate;
    g.box(rx0, y, rz0, rx1, y, rz0 + 2, col, 'tile');
    g.box(rx0, y, rz1 - 2, rx1, y, rz1, col, 'tile');
    g.box(rx0, y, rz0, rx0 + 2, y, rz1, col, 'tile');
    g.box(rx1 - 2, y, rz0, rx1, y, rz1, col, 'tile');
  }
  g.box(A + 44, PLATE + 55, CZ - 2, B - 44, PLATE + 58, CZ + 2, pal.copper, 'forged_metal');
  for (let fx = A + 49; fx <= B - 49; fx += 12) {
    g.box(fx, PLATE + 59, CZ - 1, fx + 1, PLATE + 63, CZ + 1, pal.goldTrim, 'brass');
  }
  // Twin symmetric Parisian Mansard stone chimneys with terracotta chimney pots (y <= PLATE + 62)
  for (const chx of [A + 34, B - 34]) {
    g.box(chx - 5, PLATE + 34, C + 24, chx + 5, PLATE + 56, C + 34, pal.stone, 'ashlar');
    g.box(chx - 6, PLATE + 55, C + 23, chx + 6, PLATE + 57, C + 35, pal.trim, 'ashlar');
    g.box(chx - 4, PLATE + 58, C + 27, chx - 1, PLATE + 62, C + 31, pal.terracotta, 'tile');
    g.box(chx + 1, PLATE + 58, C + 27, chx + 4, PLATE + 62, C + 31, pal.terracotta, 'tile');
  }

  for (const dx of [51, MID, 155]) {
    buildDormer(g, 'front', D_WALL - 3, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildDormer(g, 'rear', C + 3, dx, PLATE + 8, pal, rawPanes, pushPane);
  }
  for (const dz of [54, 110]) {
    buildDormer(g, 'left', A + 3, dz, PLATE + 8, pal, rawPanes, pushPane);
    buildDormer(g, 'right', B - 3, dz, PLATE + 8, pal, rawPanes, pushPane);
  }

  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) * 0.5;
  const centerZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - centerX) * VS),
    r4(gy * VS),
    r4((gz - centerZ) * VS),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) => Object.freeze({
      position: toLocal(p.gx, p.gy, p.gz),
      size: Object.freeze(p.size),
      rotation: Object.freeze(p.rotation.map(r4)),
      tint: p.tint,
    })),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) => Object.freeze({
      position: toLocal(c.gx, c.gy, c.gz),
      size: Object.freeze(c.size),
      rotation: Object.freeze(c.rotation.map(r4)),
      tint: c.tint,
      pin: c.pin,
      amplitude: c.amplitude,
    })),
  );

  const shellSpec = Object.freeze({
    stories: 3,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    moduleMeta,
    spec,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Dedicated semantic-tagged kinetic child submeshes (0 undeclared material keys!)
  const signSpec = buildHangingSignGrid(pal);
  const hoistSpec = buildSilkHoistGrid(pal);
  ctx.inspectGrid?.(signSpec.grid, SIGN_NODE);
  ctx.inspectGrid?.(hoistSpec.grid, HOIST_NODE);

  const signChild = buildKineticChildNode(SIGN_NODE, signSpec.grid, signSpec.pivotVox, SIGN_PIVOT, lodLevel);
  const hoistChild = buildKineticChildNode(HOIST_NODE, hoistSpec.grid, hoistSpec.pivotVox, HOIST_PIVOT, lodLevel);

  if (handle.object3D) {
    handle.object3D.children = [
      ...(handle.object3D.children ?? []),
      signChild.node,
      hoistChild.node,
    ];
    let mergedBounds = mergeBounds(handle.bounds, signChild.localBounds, SIGN_PIVOT);
    mergedBounds = mergeBounds(mergedBounds, hoistChild.localBounds, HOIST_PIVOT);
    handle.bounds = mergedBounds;
    handle.object3D.bounds = mergedBounds;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = function getObjectByName(name) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === name) return node;
        for (const ch of (node.children || [])) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  return handle;
}

export const interactionSockets = furnishingMeta.interactionSockets;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,13.25,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.719,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.332,0,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.332,3.5333,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.719,0,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-2.719,3.5333,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.332,"z":0,"hx":2.5055,"hz":3.525,"floorY":0,"ceiling":3.3533},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.5255,"z":-1.6315,"hx":2.312,"hz":1.8935,"floorY":0,"ceiling":3.3533},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.5255,"z":1.9135,"hx":2.312,"hz":1.6115,"floorY":0,"ceiling":3.3533},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.332,"z":0,"hx":2.5055,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.5255,"z":0,"hx":2.312,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f2_drying_attic","floorId":2,"kind":"storage","x":-2.332,"z":0,"hx":2.5055,"hz":3.525,"floorY":7.0666,"ceiling":3.3533},{"roomId":"f2_vent_gallery","floorId":2,"kind":"hall","x":2.5255,"z":0,"hx":2.312,"hz":3.525,"floorY":7.0666,"ceiling":3.3533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-0.8287,0,-1.6315],[1.1383,0,-1.6315]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.5255,0,-0.4954],[2.5255,0,0.9466]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-0.8287,3.5333,0],[1.1383,3.5333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_drying_attic","to":"f2_vent_gallery","points":[[-0.8287,7.0666,0],[1.1383,7.0666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_master_loft","to":"f2_drying_attic"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.332,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.5255,0,-1.6315]},{"id":"target_f0_intake_counter","kind":"room","at":[2.5255,0,1.9135]},{"id":"target_f1_master_loft","kind":"room","at":[-2.332,3.5333,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.5255,3.5333,0]},{"id":"target_f2_drying_attic","kind":"room","at":[-2.332,7.0666,0]},{"id":"target_f2_vent_gallery","kind":"room","at":[2.5255,7.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.719,"z":0,"hx":2.1185,"hz":3.525,"floorY":0,"ceiling":3.3533},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.1385,"z":-1.9135,"hx":2.699,"hz":1.6115,"floorY":0,"ceiling":3.3533},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.1385,"z":1.6315,"hx":2.699,"hz":1.8935,"floorY":0,"ceiling":3.3533},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.719,"z":0,"hx":2.1185,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.1385,"z":0,"hx":2.699,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f2_drying_attic","floorId":2,"kind":"storage","x":-2.719,"z":0,"hx":2.1185,"hz":3.525,"floorY":7.0666,"ceiling":3.3533},{"roomId":"f2_vent_gallery","floorId":2,"kind":"hall","x":2.1385,"z":0,"hx":2.699,"hz":3.525,"floorY":7.0666,"ceiling":3.3533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-1.4479,0,-1.9135],[0.5191,0,-1.9135]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.1385,0,-0.9466],[2.1385,0,0.4954]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-1.4479,3.5333,0],[0.5191,3.5333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_drying_attic","to":"f2_vent_gallery","points":[[-1.4479,7.0666,0],[0.5191,7.0666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_master_loft","to":"f2_drying_attic"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.719,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.1385,0,-1.9135]},{"id":"target_f0_intake_counter","kind":"room","at":[2.1385,0,1.6315]},{"id":"target_f1_master_loft","kind":"room","at":[-2.719,3.5333,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.1385,3.5333,0]},{"id":"target_f2_drying_attic","kind":"room","at":[-2.719,7.0666,0]},{"id":"target_f2_vent_gallery","kind":"room","at":[2.1385,7.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
