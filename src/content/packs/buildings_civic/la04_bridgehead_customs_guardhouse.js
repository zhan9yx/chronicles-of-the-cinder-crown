/**
 * @file src/content/packs/buildings_civic/la04_bridgehead_customs_guardhouse.js
 * Upgraded Single Gold-Version Civic Landmark Module:
 * `c5_civ_bridgehead_customs_guardhouse` (桥头关税哨楼 — Bridgehead Customs Guardhouse).
 *
 * Authentic 2-story fortified river-bridge customs guardhouse (`VS = 1/16 = 0.0625m`,
 * `GRADE = 14`, `minY = -0.875m`) featuring an upstream pointed stone cutwater pier with
 * undulating river-waterline weathering, cantilevered 2F river & road watch bartizans, front
 * checkpoint sentry booth & cantilevered rain canopy, rear cargo arch with timber weighing
 * hoist beam & bronze scale hook, true hollow hearth chimney, 4 pitched slate dormers, two real
 * sculpted kinetic child Group submeshes (`customs_barrier_arm`, `customs_portcullis_grate`)
 * with canonical semantic materials, zero `matte_voxel`, and frozen pure-data `frontageSpec`
 * across all 5 export sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_bridgehead_customs_guardhouse';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m
const MIN_Y = -(GRADE * VS);

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 34;
const PLAN_D = 138;
const PLAN_MID = 108;

function makeKineticTransform(x = 0, y = 0, z = 0) {
  const mkVec = (vx = 0, vy = 0, vz = 0) => ({
    x: vx, y: vy, z: vz,
    clone() { return mkVec(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  });
  const mkQuat = (qx = 0, qy = 0, qz = 0, qw = 1) => ({
    x: qx, y: qy, z: qz, w: qw,
    clone() { return mkQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  });
  return { position: mkVec(x, y, z), quaternion: mkQuat(0, 0, 0, 1), updateMatrix() {} };
}

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) =>
    wf(u0, v0, d0, u1, v1, d1, color, key || defaultMat);
}

function typedLockRoof(g, opts, wallMat = 'ashlar', coverMat = 'tile') {
  const proxy = {
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      const mk = mat || (col === opts.wall ? wallMat : coverMat);
      return g.box(x0, y0, z0, x1, y1, z1, col, mk);
    },
    get roofSeams() { return g.roofSeams; },
    set roofSeams(v) { g.roofSeams = v; },
  };
  lockRoof(proxy, opts);
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.625 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.725 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.625 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2272, y: 0, z: 0.0188 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2272, y: 0, z: -0.7312 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2272, y: 0, z: 0.0188 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2272, y: 0, z: -0.1775 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2272, y: 0, z: -0.8775 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2272, y: 0, z: -0.1775 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 4.725]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2272, 0, -0.7312]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.2272, 0, -0.8775]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.6875,
  depthM: 9.75,
  storeyHeightsM: Object.freeze([
    +((FLOOR_2 - FLOOR_1) * VS).toFixed(4),
    +((PLATE - FLOOR_2) * VS).toFixed(4),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'bridgehead_checkpoint_canopy_frontage',
      planeCoordM: 4.875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.6875,
      flushFace: false,
      cornerType: 'sentry_checkpoint_booth',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'cargo_inspection_yard_facade',
      planeCoordM: -4.875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.6875,
      flushFace: false,
      cornerType: 'buttressed_stone_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'upstream_cutwater_river_flank',
      planeCoordM: -5.8438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.75,
      flushFace: false,
      cornerType: 'cutwater_pier_prow',
    }),
    Object.freeze({
      side: 'right',
      kind: 'bridge_roadway_bartizan_flank',
      planeCoordM: 5.8438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.75,
      flushFace: false,
      cornerType: 'cantilevered_bartizan',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'customs_guardhouse_main_archway',
      at: Object.freeze([0, 0, 4.725]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(34 * VS).toFixed(4),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_bridgehead_guardhouse_and_cutwater',
      minX: -5.8438,
      maxX: 5.8438,
      minZ: -4.875,
      maxZ: 4.875,
      baseY: MIN_Y,
      topY: 0,
      profile: 'river_cutwater_bridgehead_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'river_cutwater_tidal_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([MIN_Y, 0.35]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'fortified_guardhouse_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.35, 6.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cornice_parapet_and_bartizan_corbels',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.35, 6.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'guardhouse_pitched_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([6.375, 10.1875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_guardhouse_portal_lantern_w', kind: 'lantern', at: Object.freeze([-1.125, 1.5, 2.75]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.5 }),
    Object.freeze({ id: 'fix_guardhouse_portal_lantern_e', kind: 'lantern', at: Object.freeze([1.125, 1.5, 2.75]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.5 }),
    Object.freeze({ id: 'fix_guardhouse_rear_hoist', kind: 'hoist', at: Object.freeze([2.375, 5.875, -4.6]), normal: Object.freeze([0, 0, -1]), clearanceM: 5.875 }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR_2 - FLOOR_1) * VS,
    (PLATE - FLOOR_2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 24 * VS,
    heightMeters: 34 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'customs_inspection_vault_hall',
      name: '一层通关登记查验厅与税库',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'bridgehead_watch_lookout_room',
      name: '二层桥头哨长值守瞭望室',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'bridgehead_customs_guardhouse',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: MIN_Y,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  shortName: 'bridgehead_customs_guardhouse',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'customs_barrier_arm',
    label: '桥头关卡升降警戒栏杆',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-1.875, 0.875, 4.1875]),
    amplitude: 0.72,
    speed: 1.4,
  }),
  Object.freeze({
    node: 'customs_portcullis_grate',
    label: '哨楼南门上置铁闸栅',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, -1, 0]),
    pivot: Object.freeze([0, 2.0, 2.375]),
    amplitude: 2.0,
    speed: 1.2,
  }),
]);

function measureOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftHandleByGrade(handle, gradeMeters) {
  if (!handle) return;
  if (handle.bounds) {
    handle.bounds.min.y = +(handle.bounds.min.y - gradeMeters).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y - gradeMeters).toFixed(5);
  }
  if (handle.object3D?.bounds) {
    handle.object3D.bounds.min.y = handle.bounds.min.y;
    handle.object3D.bounds.max.y = handle.bounds.max.y;
  }
  if (Array.isArray(handle.object3D?.buffers)) {
    for (const buf of handle.object3D.buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= gradeMeters;
      }
    }
  }
}

function buildKineticSubmesh(name, subGrid, pivotVox, worldPivot, ctx) {
  ctx?.inspectGrid?.(subGrid, name);
  const pb = measureOccupiedBounds(subGrid);
  if (pb.maxX < pb.minX) return null;
  const subHandle = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel: ctx?.lodLevel ?? 0 });
  const centerX = (pb.minX + pb.maxX + 1) * 0.5;
  const centerZ = (pb.minZ + pb.maxZ + 1) * 0.5;
  const offX = (centerX - pivotVox[0]) * VS;
  const offY = (pb.minY - pivotVox[1]) * VS;
  const offZ = (centerZ - pivotVox[2]) * VS;
  const buffers = [];
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += offX;
      pos[i + 1] += offY;
      pos[i + 2] += offZ;
    }
    buf.name = `${name}_${buf.materialKey || 'mesh'}`;
    buffers.push(buf);
  }
  return {
    name,
    type: 'Group',
    ...makeKineticTransform(worldPivot[0], worldPivot[1], worldPivot[2]),
    buffers,
    children: [],
    getObjectByName(query) {
      return query === name ? this : null;
    },
  };
}

function buildBarrierArmChild(worldPivot, ctx) {
  // Lifted customs boom barrier arm anchored at left stanchion (x=78) angled upward across checkpoint lane
  const bg = new VoxelCraftGrid(64, 28, 6, { voxelSizeMeters: VS });
  const ironCol = 0x2a2f36;
  const brassCol = 0xc99a3e;
  const crimsonCol = 0x9b2d23;
  const creamCol = 0xe8ddc2;
  // Heavy forged-iron counterweight block & brass hinge collar at pivot (x = 2..8, y = 2..6)
  bg.box(1, 2, 1, 7, 6, 4, ironCol, 'iron');
  bg.box(6, 2, 1, 9, 6, 4, brassCol, 'brass');
  // Striped diagonal lifted oak toll barrier pole extending cleanly to x = 62, y = 24
  for (let i = 0; i <= 52; i += 1) {
    const bx = 9 + i;
    const by = 4 + Math.round(i * 0.36);
    const isStripe = (i % 8) < 4;
    bg.box(bx, by, 2, bx, by + 2, 3, isStripe ? crimsonCol : creamCol, 'timber');
    if (i % 16 === 0) {
      bg.box(bx, by, 1, bx + 1, by + 2, 4, ironCol, 'iron');
    }
  }
  // Brass tip cap at end of lifted arm
  bg.box(61, 22, 2, 62, 24, 3, brassCol, 'brass');
  return buildKineticSubmesh('customs_barrier_arm', bg, [7.5, 4.5, 2.5], worldPivot, ctx);
}

function buildPortcullisGrateChild(worldPivot, ctx) {
  // Forged-iron & brass-spiked customs portcullis grate stowed cleanly at the top of the south archway
  const pg = new VoxelCraftGrid(26, 8, 4, { voxelSizeMeters: VS });
  const ironCol = 0x2a2f36;
  const brassCol = 0xc99a3e;
  pg.box(1, 5, 1, 24, 6, 2, ironCol, 'iron');
  pg.box(1, 2, 1, 24, 3, 2, ironCol, 'iron');
  for (let gx = 2; gx <= 23; gx += 3) {
    pg.box(gx, 1, 1, gx + 1, 6, 2, ironCol, 'iron');
    pg.box(gx, 0, 1, gx + 1, 0, 2, brassCol, 'brass');
  }
  return buildKineticSubmesh('customs_portcullis_grate', pg, [13, 6, 1.5], worldPivot, ctx);
}

function carveBarredArchWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = typedWallFrame(g, face, plane, 'ashlar');
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const rectH = height - halfW;
  const p0 = pt(uCenter - halfW, yBase, -6);
  const p1 = pt(uCenter + halfW, yBase + rectH, 3);
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );
  for (let dy = 0; dy <= halfW; dy += 1) {
    const span = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    if (span > 0) {
      const q0 = pt(uCenter - span, yBase + rectH + dy, -6);
      const q1 = pt(uCenter + span, yBase + rectH + dy, 3);
      g.clearBox(
        Math.min(q0[0], q1[0]), Math.min(q0[1], q1[1]), Math.min(q0[2], q1[2]),
        Math.max(q0[0], q1[0]), Math.max(q0[1], q1[1]), Math.max(q0[2], q1[2]),
      );
    }
    stamp(uCenter - span - 2, yBase + rectH + dy, 0, uCenter - span - 1, yBase + rectH + dy, 3, mat.trim, 'ashlar');
    stamp(uCenter + span + 1, yBase + rectH + dy, 0, uCenter + span + 2, yBase + rectH + dy, 3, mat.trim, 'ashlar');
  }
  stamp(uCenter - 1, yBase + height, 0, uCenter + 1, yBase + height + 2, 4, mat.trim, 'ashlar');
  stamp(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 3, mat.trim, 'ashlar');
  stamp(uCenter - halfW - 1, yBase, -3, uCenter - halfW - 1, yBase + rectH, 2, mat.stoneDark, 'stone');
  stamp(uCenter + halfW + 1, yBase, -3, uCenter + halfW + 1, yBase + rectH, 2, mat.stoneDark, 'stone');

  // Forged-iron customs grille bars at d = 0
  for (let bu = -halfW + 2; bu <= halfW - 2; bu += 3) {
    stamp(uCenter + bu, yBase, 0, uCenter + bu, yBase + rectH + Math.floor(halfW * 0.5), 0, mat.iron, 'iron');
  }
  const midY = yBase + Math.floor(rectH * 0.5);
  stamp(uCenter - halfW, midY, 0, uCenter + halfW, midY, 0, mat.iron, 'iron');

  // Clear interior recess and place warm amber candlelit watchhouse glow behind glass pane
  const c0 = pt(uCenter - halfW, yBase, -5);
  const c1 = pt(uCenter + halfW, yBase + height, -1);
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );
  // Warm interior glow strictly recessed behind glass plane (`d = -5` vs glass at `-2`)
  stamp(uCenter - halfW + 1, yBase + 1, -5, uCenter + halfW - 1, yBase + rectH + Math.max(1, Math.floor(halfW * 0.5)), -5, 0xffd584, 'emissive_lamp');

  const glassD = -2.5;
  const gp = pt(uCenter, yBase + height * 0.46, glassD);
  glassList.push({
    position: localFn(gp[0], gp[1], gp[2]),
    size: [(halfW * 2 - 2) * VS, (height - 4) * VS],
    rotationY: side ? Math.PI * 0.5 : 0,
    tint: 0x92b4c2,
  });
}

function addLantern(g, face, plane, u, y, mat) {
  const stamp = typedWallFrame(g, face, plane, 'iron');
  stamp(u, y + 3, 1, u, y + 4, 4, mat.iron, 'iron');
  stamp(u - 1, y, 3, u + 1, y + 2, 5, mat.lampGlow, 'emissive_lamp');
  stamp(u - 1, y + 3, 3, u + 1, y + 3, 5, mat.iron, 'iron');
  stamp(u - 1, y - 1, 3, u + 1, y - 1, 5, mat.brass, 'brass');
}

function buildInteriorStair(g, x0, x1, zStart, zEnd, yFrom, yTo, mat) {
  const steps = Math.max(10, Math.floor((yTo - yFrom) / 2));
  const dir = zEnd >= zStart ? 1 : -1;
  const spanZ = Math.abs(zEnd - zStart);
  for (let i = 0; i < steps; i += 1) {
    const za = Math.round(zStart + dir * spanZ * (i / steps));
    const zb = Math.round(zStart + dir * spanZ * ((i + 1) / steps));
    const yTop = yFrom + Math.round((yTo - yFrom) * ((i + 1) / steps));
    g.box(x0, Math.max(yFrom, yTop - 3), Math.min(za, zb), x1, yTop, Math.max(za, zb), mat.stoneSolid, 'stone');
  }
}

function addDormer(g, cx, zFront, yBase, mat, glassList, localFn, facingSign) {
  const zBack = zFront - facingSign * 14;
  const zMin = Math.min(zFront, zBack);
  const zMax = Math.max(zFront, zBack);
  g.box(cx - 8, yBase, zMin, cx - 7, yBase + 16, zMax, mat.stoneSolid, 'ashlar');
  g.box(cx + 7, yBase, zMin, cx + 8, yBase + 16, zMax, mat.stoneSolid, 'ashlar');
  g.box(cx - 8, yBase, zFront, cx + 8, yBase + 16, zFront + facingSign, mat.trim, 'ashlar');
  g.clearBox(cx - 5, yBase + 3, zFront - facingSign * 4, cx + 5, yBase + 13, zFront + facingSign * 2);
  g.box(cx - 4, yBase + 4, zFront - facingSign * 4, cx + 4, yBase + 12, zFront - facingSign * 4, 0xffd584, 'emissive_lamp');
  g.box(cx, yBase + 3, zFront, cx, yBase + 13, zFront, mat.iron, 'iron');
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = yBase + 16 + Math.max(0, 10 - Math.abs(dx));
    g.box(cx + dx, ry, zMin - 1, cx + dx, ry + 1, zMax + 2, mat.roofSlate, 'tile');
  }
  glassList.push({
    position: localFn(cx, yBase + 8, zFront - facingSign * 2.0),
    size: [8 * VS, 8 * VS],
    rotationY: 0,
    tint: 0x92b4c2,
  });
}

function buildSideWatchBartizan(g, sideSign, wallX, zCenter, mat) {
  const outX = wallX + sideSign * 14;
  const xMin = Math.min(wallX, outX);
  const xMax = Math.max(wallX, outX);
  for (let k = 0; k < 7; k += 1) {
    const bx = wallX + sideSign * (k * 2 + 1);
    const lo = Math.min(wallX, bx);
    const hi = Math.max(wallX, bx);
    g.box(lo, FLOOR_2 - 12 + k, zCenter - 12 + Math.floor(k * 0.4), hi, FLOOR_2 - 11 + k, zCenter + 12 - Math.floor(k * 0.4), mat.trim, 'ashlar');
  }
  g.box(xMin, FLOOR_2 - 4, zCenter - 13, xMax, PLATE + 4, zCenter + 13, mat.stoneZY, 'ashlar');
  g.clearBox(xMin + (sideSign < 0 ? 3 : -2), FLOOR_2, zCenter - 9, xMax - (sideSign > 0 ? 3 : -2), PLATE, zCenter + 9);
  g.box(xMin - 1, PLATE + 3, zCenter - 14, xMax + 1, PLATE + 6, zCenter + 14, mat.trim, 'ashlar');
  for (let dy = 0; dy <= 12; dy += 1) {
    const spanZ = Math.max(2, 14 - dy);
    const rx = sideSign < 0 ? outX + Math.floor(dy * 0.7) : outX - Math.floor(dy * 0.7);
    g.box(Math.min(wallX, rx), PLATE + 7 + dy, zCenter - spanZ, Math.max(wallX, rx), PLATE + 7 + dy, zCenter + spanZ, mat.roofSlate, 'tile');
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(216, 188, 184, VS);

  // Orthogonal face-tangent river-fortress stone, undulating tidal damp/moss, timber & slate craft
  const plinthBase = paint('ashlar', 0x5c605e, { courseH: 6, blockW: 14, variance: 0.085 });
  const waterlineWave = (x, y, z) => {
    const base = plinthBase(x, y, z);
    const tideH = 8 + Math.round(Math.sin(x * 0.09) * 2.5 + Math.cos(z * 0.09) * 2.5);
    if (y <= tideH - 3) return shadeColorHex(0x3a4842, 0.92 + ((x + z) & 1) * 0.06); // river moss waterline
    if (y <= tideH) return shadeColorHex(base, 0.80);
    return base;
  };
  const stoneXY = paint('ashlar', 0xa8a090, { plane: 'xy', courseH: 8, blockW: 16, variance: 0.085 });
  const stoneZY = paint('ashlar', 0xa8a090, { plane: 'zy', courseH: 8, blockW: 16, variance: 0.085 });
  const mat = {
    plinth: waterlineWave,
    waterline: waterlineWave,
    stone: stoneXY,
    stoneXY,
    stoneZY,
    stoneSolid: 0xa69e8e,
    stoneDark: paint('ashlar', 0x7a756b, { courseH: 8, blockW: 16, variance: 0.075, mortar: false }),
    trim: paint('ashlar', 0xd1c7b2, { courseH: 8, blockW: 18, variance: 0.06, mortar: false }),
    floorStone: paint('ashlar', 0x8e887a, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.07 }),
    floorWood: 0x765337,
    timber: paint('timber', 0x62422b, { plankW: 6, variance: 0.08 }),
    timberDark: paint('timber', 0x412b1c, { plankW: 6, variance: 0.075 }),
    roofSlate: paint('tile', 0x334756, { courseH: 6, blockW: 12, variance: 0.085 }),
    iron: paint('metal', 0x2f343a, { variance: 0.06 }),
    brass: paint('metal', 0xbf913b, { variance: 0.07 }),
    bronze: paint('metal', 0xbf913b, { variance: 0.07 }),
    lampGlow: shadeColorHex(0xffcf78, 1.0),
  };

  // =========================================================================
  // 1. DEEP SOLID FOUNDATION (gy = 0..14) + UPSTREAM CUTWATER PIER TO gy = 0
  // =========================================================================
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, GRADE, PLAN_D + 2, mat.plinth, 'stone');
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 7, PLAN_D + 6, mat.waterline, 'stone');
  // Front inspection canopy & sentry booth solid footings to gy = 0
  g.box(44, 0, PLAN_D, 172, GRADE, 170, mat.plinth, 'stone');
  g.box(40, 0, PLAN_D, 176, 6, 173, mat.waterline, 'stone');
  // Upstream Triangular Pointed Stone Cutwater Pier with undulating river-moss waterline & iron mooring rings
  for (let dx = 0; dx <= 24; dx += 1) {
    const x = PLAN_A - dx;
    const halfZ = Math.max(1, Math.round(26 - dx * 1.04));
    const topY = dx > 20 ? 32 : 40 - Math.floor(dx * 0.25);
    g.box(x, 0, 86 - halfZ, x, 12, 86 + halfZ, mat.waterline, 'stone');
    g.box(x, 13, 86 - halfZ, x, topY - 2, 86 + halfZ, mat.stoneDark, 'stone');
    g.box(x, topY - 1, 86 - halfZ, x, topY, 86 + halfZ, mat.trim, 'ashlar');
  }
  // Forged-iron river barge mooring ring on cutwater prow
  g.box(PLAN_A - 21, 18, 85, PLAN_A - 19, 22, 87, mat.iron, 'iron');
  // Left-rear duty hearth chimney footing solid to gy = 0
  g.box(24, 0, 38, PLAN_A + 2, GRADE, 56, mat.plinth, 'stone');

  // =========================================================================
  // 2. MAIN 2-STORY GUARDHOUSE SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stoneSolid, 'ashlar');
  // Orthogonal exterior dressed masonry skins on all 4 facades
  g.box(PLAN_A, FLOOR_1, PLAN_D - 1, PLAN_B, PLATE, PLAN_D, mat.stoneXY, 'ashlar');
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_C + 1, mat.stoneXY, 'ashlar');
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_A + 1, PLATE, PLAN_D, mat.stoneZY, 'ashlar');
  g.box(PLAN_B - 1, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stoneZY, 'ashlar');

  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PLAN_D - 4);

  // Story 1 flagstone floor & Story 2 timber plank floor
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone, 'stone');
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood, 'timber');

  // Structural interior piers & ceiling joists
  for (const cx of [78, 138]) {
    for (const cz of [62, 110]) {
      g.box(cx - 2, FLOOR_1 + 1, cz - 2, cx + 2, FLOOR_2 - 3, cz + 2, mat.stoneDark, 'stone');
      g.box(cx - 2, FLOOR_2 + 1, cz - 2, cx + 2, PLATE - 3, cz + 2, mat.stoneDark, 'stone');
    }
  }
  for (let bx = PLAN_A + 16; bx <= PLAN_B - 16; bx += 22) {
    g.box(bx - 1, FLOOR_2 - 3, PLAN_C + 4, bx + 1, FLOOR_2 - 2, PLAN_D - 4, mat.timberDark, 'timber');
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 2, PLAN_D - 4, mat.timberDark, 'timber');
  }
  // Story 1 tax vault partition with open doorway
  g.box(144, FLOOR_1 + 1, 96, 146, FLOOR_2 - 3, PLAN_D - 4, mat.stoneDark, 'stone');
  g.clearBox(144, FLOOR_1 + 1, 108, 146, FLOOR_1 + 26, 122);
  // Walkable interior stone staircase Story 1 -> Story 2
  g.clearBox(44, FLOOR_2 - 2, 54, 60, FLOOR_2, 104);
  buildInteriorStair(g, 45, 58, 100, 58, FLOOR_1 + 1, FLOOR_2, mat);

  // =========================================================================
  // 3. CONTINUOUS HORIZONTAL MOLDINGS, CORBELS & CRENELLATED PARAPET
  // =========================================================================
  const frontW = typedWallFrame(g, 'front', PLAN_D, 'ashlar');
  const rearW = typedWallFrame(g, 'rear', PLAN_C, 'ashlar');
  const leftW = typedWallFrame(g, 'left', PLAN_A, 'ashlar');
  const rightW = typedWallFrame(g, 'right', PLAN_B, 'ashlar');

  const bands = [
    [frontW, PLAN_A, PLAN_B],
    [rearW, PLAN_A, PLAN_B],
    [leftW, PLAN_C, PLAN_D],
    [rightW, PLAN_C, PLAN_D],
  ];
  for (const [w, u0, u1] of bands) {
    w(u0 - 1, GRADE, 0, u1 + 1, GRADE + 4, 3, mat.trim, 'ashlar');
    w(u0, GRADE + 5, 0, u1, GRADE + 6, 2, mat.stoneDark, 'stone');
    w(u0, 38, 0, u1, 40, 2, mat.trim, 'ashlar');
    w(u0 - 1, FLOOR_2 - 2, 0, u1 + 1, FLOOR_2 + 2, 4, mat.trim, 'ashlar');
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, FLOOR_2 - 6, 1, u + 1, FLOOR_2 - 3, 3, mat.stoneDark, 'stone');
    }
    w(u0, 90, 0, u1, 92, 2, mat.trim, 'ashlar');
    w(u0 - 1, PLATE - 4, 0, u1 + 1, PLATE + 1, 4, mat.trim, 'ashlar');
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, PLATE - 8, 1, u + 1, PLATE - 5, 4, mat.stoneDark, 'stone');
    }
    for (let u = u0 + 2; u <= u1 - 6; u += 10) {
      w(u, PLATE + 2, 0, u + 5, PLATE + 8, 3, mat.stoneDark, 'stone');
    }
  }

  // =========================================================================
  // 4. FRONT FACADE: CUSTOMS ARCH, INSPECTION CANOPY, BOOM STANCHIONS, SENTRY BOOTH & CREST
  // =========================================================================
  for (const x of [52, 86, 130, 164]) {
    steppedPier(frontW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneSolid, trim: mat.trim });
    frontW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim, 'ashlar');
  }
  // Open Customs Inspection Stone Archway Portal (unobstructed; hosts kinetic `customs_portcullis_grate` at top!)
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 35, PLAN_D + 5);
  archRing(frontW, { center: PLAN_MID, spring: FLOOR_1 + 23, radius: 12, thickness: 4, depth: 5, stone: mat.stoneSolid, joint: mat.stoneDark, key: mat.bronze });
  // Carved bronze customs tariff notice plaque mounted beside sentry booth & portal
  frontW(PLAN_MID - 24, FLOOR_1 + 14, 1, PLAN_MID - 16, FLOOR_1 + 26, 2, mat.timberDark, 'timber');
  frontW(PLAN_MID - 23, FLOOR_1 + 15, 2, PLAN_MID - 17, FLOOR_1 + 25, 3, mat.bronze, 'brass');

  // Cantilevered Front Inspection Rain Canopy (x = 76..140, z = 138..164) with exposed timber rafters
  for (const px of [78, 138]) {
    g.box(px - 3, GRADE, 158, px + 3, GRADE + 8, 164, mat.trim, 'ashlar');
    g.box(px - 2, GRADE + 9, 159, px + 2, 48, 163, mat.timberDark, 'timber');
    for (let k = 0; k < 6; k += 1) {
      g.box(px - 1, 42 + k, 158 - k, px + 1, 43 + k, 159 - k, mat.timber, 'timber');
    }
  }
  for (let rx = 78; rx <= 138; rx += 10) {
    g.box(rx - 1, 47, PLAN_D + 1, rx + 1, 49, 164, mat.timberDark, 'timber');
  }
  for (let dz = 0; dz <= 26; dz += 1) {
    const ry = 58 - Math.floor(dz * 0.38);
    g.box(74, ry, PLAN_D + dz, 142, ry + 2, PLAN_D + dz, mat.roofSlate, 'tile');
  }

  // Checkpoint Sentry Booth on front-west corner (x = 46..68, z = 138..160), grounded to gy = 0
  g.box(46, GRADE, PLAN_D, 68, 52, 160, mat.stoneXY, 'ashlar');
  g.clearBox(50, GRADE + 1, PLAN_D + 2, 64, 48, 156);
  g.clearBox(53, GRADE + 14, 155, 61, 38, 162);
  g.box(54, GRADE + 15, 153, 60, 36, 153, 0xffd584, 'emissive_lamp');
  g.clearBox(63, GRADE + 1, 142, 70, 40, 154);
  for (let dy = 0; dy <= 10; dy += 1) {
    const shrink = Math.floor(dy * 0.9);
    g.box(45 + shrink, 52 + dy, PLAN_D + shrink, 69 - shrink, 52 + dy, 161 - shrink, mat.roofSlate, 'tile');
  }

  // Forged-iron counterweight stanchions for kinetic `customs_barrier_arm` (z = 164..168)
  g.box(76, GRADE, 164, 80, GRADE + 16, 168, mat.iron, 'iron');
  g.box(75, GRADE + 13, 163, 81, GRADE + 15, 169, mat.bronze, 'brass');
  g.box(136, GRADE, 164, 140, GRADE + 14, 168, mat.iron, 'iron');
  g.box(135, GRADE + 13, 164, 141, GRADE + 15, 168, mat.bronze, 'brass');

  // Carved Stone Customs Crest Gable Pediment (x = 92..124, y = 116..148)
  for (let dx = -16; dx <= 16; dx += 1) {
    const gh = 118 + Math.max(0, 28 - Math.round(Math.abs(dx) * 1.65));
    g.box(PLAN_MID + dx, 117, PLAN_D - 1, PLAN_MID + dx, gh, PLAN_D + 3, mat.stoneSolid, 'ashlar');
    g.box(PLAN_MID + dx, gh, PLAN_D, PLAN_MID + dx, gh + 2, PLAN_D + 4, mat.trim, 'ashlar');
  }
  // Bronze Customs Key & Bridge-Arch Emblem on Gable
  g.box(PLAN_MID - 1, 122, PLAN_D + 4, PLAN_MID + 1, 140, PLAN_D + 5, mat.bronze, 'brass');
  g.box(PLAN_MID - 5, 136, PLAN_D + 4, PLAN_MID + 5, 140, PLAN_D + 5, mat.bronze, 'brass');
  g.box(PLAN_MID + 1, 125, PLAN_D + 4, PLAN_MID + 6, 128, PLAN_D + 5, mat.bronze, 'brass');

  // Banner crossbars & lanterns on front
  for (const bx of [52, 86, 130, 164]) {
    g.box(bx - 4, 108, PLAN_D + 4, bx + 4, 109, PLAN_D + 8, mat.iron, 'iron');
  }
  addLantern(g, 'front', PLAN_D, 90, 38, mat);
  addLantern(g, 'front', PLAN_D, 126, 38, mat);
  addLantern(g, 'front', 160, 57, 42, mat);

  // =========================================================================
  // 5. REAR FACADE: CARGO ARCH, OVERHANGING WEIGHING HOIST BEAM, BUTTRESSES & DOWNSPOUTS
  // =========================================================================
  for (const x of [50, 86, 126, 166]) {
    steppedPier(rearW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneSolid, trim: mat.trim });
    rearW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim, 'ashlar');
  }
  // Rear Courtyard Cargo Inspection Archway (x = 136..156, open pass-through)
  g.clearBox(137, FLOOR_1 + 1, PLAN_C - 5, 155, FLOOR_1 + 30, PLAN_C + 5);
  archRing(rearW, { center: 146, spring: FLOOR_1 + 21, radius: 9, thickness: 3, depth: 5, stone: mat.stoneSolid, joint: mat.stoneDark, key: mat.trim });
  g.box(132, GRADE, PLAN_C - 6, 135, GRADE + 10, PLAN_C - 3, mat.stoneDark, 'stone');
  g.box(157, GRADE, PLAN_C - 6, 160, GRADE + 10, PLAN_C - 3, mat.stoneDark, 'stone');

  // Overhanging Weighing Hoist Beam + Pulley & Cargo Hook above Rear Cargo Arch
  g.box(144, 108, 18, 148, 112, PLAN_C + 4, mat.timberDark, 'timber');
  for (let k = 0; k < 6; k += 1) {
    g.box(145, 102 + k, PLAN_C - 2 - k, 147, 103 + k, PLAN_C - 1 - k, mat.timber, 'timber');
  }
  g.box(145, 104, 19, 147, 107, 22, mat.iron, 'iron');
  g.box(146, 86, 20, 146, 104, 20, mat.iron, 'iron');
  g.box(144, 82, 19, 148, 86, 21, mat.bronze, 'brass');

  // Rear forged-iron drainage downspouts down to stone splash blocks
  for (const dx of [PLAN_A + 3, PLAN_B - 3]) {
    g.box(dx - 1, GRADE + 2, PLAN_C - 3, dx + 1, PLATE - 2, PLAN_C - 1, mat.iron, 'iron');
    g.box(dx - 2, PLATE - 3, PLAN_C - 4, dx + 2, PLATE, PLAN_C - 1, mat.iron, 'iron');
    g.box(dx - 2, GRADE, PLAN_C - 5, dx + 2, GRADE + 2, PLAN_C - 1, mat.trim, 'ashlar');
  }
  addLantern(g, 'rear', PLAN_C, 132, 38, mat);
  addLantern(g, 'rear', PLAN_C, 160, 38, mat);

  // =========================================================================
  // 6. LEFT & RIGHT FACADES: CANTILEVERED 2F WATCH BARTIZANS & TRUE HOLLOW CHIMNEY
  // =========================================================================
  for (const bz of [48, 74, 100, 126]) {
    steppedPier(leftW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneSolid, trim: mat.trim });
    leftW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim, 'ashlar');
    steppedPier(rightW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stoneSolid, trim: mat.trim });
    rightW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim, 'ashlar');
  }
  buildSideWatchBartizan(g, -1, PLAN_A, 86, mat);
  buildSideWatchBartizan(g, 1, PLAN_B, 86, mat);

  // Duty Hearth Stone Chimney Stack on Left-Rear Flank (gy = 0..176) with TRUE HOLLOW FLUE
  g.box(25, GRADE, 40, PLAN_A + 1, 174, 54, mat.stoneDark, 'stone');
  g.box(23, 170, 38, PLAN_A + 2, 172, 56, mat.trim, 'ashlar');
  g.box(24, 173, 39, PLAN_A + 1, 176, 55, mat.stoneSolid, 'ashlar');
  g.clearBox(28, FLOOR_1 + 2, 44, PLAN_A + 5, FLOOR_1 + 20, 50);
  g.clearBox(29, FLOOR_1 + 16, 45, 33, 178, 49);

  addLantern(g, 'left', PLAN_A, 62, 42, mat);
  addLantern(g, 'left', PLAN_A, 114, 42, mat);
  addLantern(g, 'right', PLAN_B, 62, 42, mat);
  addLantern(g, 'right', PLAN_B, 114, 42, mat);

  // =========================================================================
  // 7. MAIN PITCHED SLATE ROOF (typedLockRoof -> 0 matte_voxel!), RIDGE CREST & CHIMNEY FLUE
  // =========================================================================
  typedLockRoof(g, {
    x0: PLAN_A + 2,
    x1: PLAN_B - 2,
    z0: PLAN_C + 2,
    z1: PLAN_D - 2,
    plate: PLATE + 2,
    rise: 46,
    hip: false,
    kick: 2,
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.stoneSolid,
    over: 5,
  }, 'ashlar', 'tile');
  g.box(PLAN_A, PLATE + 48, 85, PLAN_B, PLATE + 52, 87, mat.iron, 'iron');
  // Gilded brass gable ridge finials
  for (const fx of [PLAN_A + 2, PLAN_B - 2]) {
    g.box(fx - 1, PLATE + 52, 85, fx + 1, PLATE + 56, 87, mat.bronze, 'brass');
  }
  g.clearBox(29, FLOOR_1 + 16, 45, 33, 178, 49);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE ALL TRUE GLASS WINDOWS + DORMERS + BANNERS
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const local = (gx, gy, gz) => [
    +((gx - occ.cx) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occ.cz) * VS).toFixed(4),
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front barred arch windows (Story 1 east bay + Story 2 across front -> 4 panes)
  carveBarredArchWindow(g, 'front', PLAN_D, 148, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  for (const wx of [69, PLAN_MID, 148]) {
    carveBarredArchWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);
  }

  // Rear barred arch windows (Story 1 & Story 2 -> 4 panes)
  carveBarredArchWindow(g, 'rear', PLAN_C, 68, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', PLAN_C, 106, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', PLAN_C, 68, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', PLAN_C, 106, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);

  // Left & Right barred arch windows + 2F lookout bartizan windows (6 panes)
  carveBarredArchWindow(g, 'left', PLAN_A, 113, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'left', PLAN_A, 113, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'left', PLAN_A - 14, 86, FLOOR_2 + 10, 4, 20, mat, glassPanes, local);
  carveBarredArchWindow(g, 'right', PLAN_B, 61, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'right', PLAN_B, 113, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'right', PLAN_B + 14, 86, FLOOR_2 + 10, 4, 20, mat, glassPanes, local);

  // Front & rear roof dormers (4 panes -> total 18 glassPanes)
  addDormer(g, 72, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 144, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 72, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);
  addDormer(g, 144, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);

  // 6 Wind-Driven Customs Guardhouse Banners cleanly anchored on masonry piers
  for (const bx of [52, 86, 130, 164]) {
    const topY = Math.round(94 + (1.85 * 0.5) / VS);
    g.box(bx - 5, topY - 1, PLAN_D + 1, bx + 5, topY + 1, PLAN_D + 3, mat.iron, 'iron');
    g.box(bx - 1, topY - 1, PLAN_D - 1, bx + 1, topY + 1, PLAN_D + 2, mat.iron, 'iron');
    clothParts.push({
      position: local(bx, 94, PLAN_D + 2),
      size: [0.62, 1.82],
      tint: bx === 86 || bx === 130 ? 0x264c6b : 0xb8862e,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  // Side watch-bartizan pennants mounted with forged-iron brackets on solid north cheek (z=74, clear of bartizan window!)
  const sideTopY = Math.round(98 + (1.45 * 0.5) / VS);
  g.box(PLAN_A - 16, sideTopY - 1, 71, PLAN_A - 13, sideTopY + 1, 77, mat.iron, 'iron');
  g.box(PLAN_B + 13, sideTopY - 1, 71, PLAN_B + 16, sideTopY + 1, 77, mat.iron, 'iron');
  clothParts.push({
    position: local(PLAN_A - 15, 98, 74),
    size: [0.48, 1.45],
    tint: 0x264c6b,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });
  clothParts.push({
    position: local(PLAN_B + 15, 98, 74),
    size: [0.48, 1.45],
    tint: 0x264c6b,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & REAL KINETIC SUBMESHES
  // =========================================================================
  const barrierPivot = Object.freeze(local(78, GRADE + 14, 166));
  const portcullisPivot = Object.freeze(local(PLAN_MID, FLOOR_1 + 33, PLAN_D + 1));
  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: 'customs_barrier_arm',
      label: '桥头关卡升降警戒栏杆',
      mode: 'actuator',
      travel: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: barrierPivot,
      amplitude: 0.72,
      speed: 1.4,
    }),
    Object.freeze({
      node: 'customs_portcullis_grate',
      label: '哨楼南门上置铁闸栅',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, -1, 0]),
      pivot: portcullisPivot,
      amplitude: 2.0,
      speed: 1.2,
    }),
  ]);

  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    cutwaterPierFooting: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  const handle = finish(id, g, ctx, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    groundOffsetY: -(GRADE * VS),
  });

  shiftHandleByGrade(handle, GRADE * VS);

  // Mount real sculpted kinetic submeshes as named child Groups with canonical materials
  const barrierChild = buildBarrierArmChild(barrierPivot, ctx);
  const portcullisChild = buildPortcullisGrateChild(portcullisPivot, ctx);
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  for (const ch of [barrierChild, portcullisChild]) {
    if (ch) handle.object3D.children.push(ch);
  }
  const prevGet = typeof handle.object3D.getObjectByName === 'function'
    ? handle.object3D.getObjectByName.bind(handle.object3D)
    : null;
  handle.object3D.getObjectByName = (targetName) => {
    for (const ch of handle.object3D.children) {
      if (ch && ch.name === targetName) return ch;
    }
    return prevGet ? prevGet(targetName) : null;
  };
  handle.kineticParts = resolvedKineticParts;
  return handle;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.4876,11.8625,10.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.1318,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1318,"z":0,"hx":2.3095,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.3495,"z":0,"hx":2.0918,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.1318,"z":0,"hx":2.3095,"hz":3.705,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.3495,"z":0,"hx":2.0918,"hz":3.705,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9771,0,0],[1.3036,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.9771,3.25,0],[1.3036,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1318,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.3495,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.1318,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.3495,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.4871,"z":0,"hx":1.9542,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9942,"z":0,"hx":2.4472,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.4871,"z":0,"hx":1.9542,"hz":3.705,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.9942,"z":0,"hx":2.4472,"hz":3.705,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.51,0,0],[0.7706,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.51,3.25,0],[0.7706,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.4871,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9942,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.4871,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.9942,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.spec = spec;
    handle.frontageSpec = frontageSpec;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : [0, 1.5, 0];
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : 0;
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
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : 0;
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
  }
  return handle;
}
export const buildVisual = build;
