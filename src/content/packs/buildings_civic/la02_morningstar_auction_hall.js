import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_morningstar_stepped_vault_auction_hall';

const VS = 0.0625; // 16 voxels/m (6.25cm)
const SCALE = 1.18; // preserves canonical footprint <= 6% while fitting clean 0.0625m grid
const OX = -10;
const OZ = -10;
const GRADE = 14;
const FINE_GRADE = Math.round(GRADE * SCALE);
const MIN_Y = -(FINE_GRADE * VS);

const W = 248;
const H = 220;
const D = 216;

const A = 24;
const B = 224;
const C = 34;
const D_WALL = 178;
const MID = 124;
const MID_Z = 106;
const PLATE = 130;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 56;
const FLOOR3_Y = 94;

function makeKineticTransform(x = 0, y = 0, z = 0) {
  const mkVec = (vx = 0, vy = 0, vz = 0) => ({
    x: vx,
    y: vy,
    z: vz,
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
    x: qx,
    y: qy,
    z: qz,
    w: qw,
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

function createSplitScaledGrid(fg, eastFg, topFg, eastTopFg, s, dimX, dimY, dimZ, ox, oz) {
  const sx0 = (v) => Math.round(v * s) + ox;
  const sx1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + ox);
  const sy0 = (v) => Math.round(v * s);
  const sy1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const sz0 = (v) => Math.round(v * s) + oz;
  const sz1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + oz);
  const SPLIT = 256;

  function writeRange(fx0, fy0, fz0, fx1, fy1, fz1, col, mat = 'ashlar') {
    if (col === 0 || col === null || col === undefined) {
      clearRange(fx0, fy0, fz0, fx1, fy1, fz1);
      return;
    }
    const semMat = mat || 'ashlar';
    const put = (target, x0, y0, z0, x1, y1, z1, xOff, yOff) => {
      if (x1 < x0 || y1 < y0 || z1 < z0) return;
      const colFn = typeof col === 'function' && (xOff || yOff)
        ? (x, y, z) => col(x + xOff, y + yOff, z)
        : col;
      target.box(x0, y0, z0, x1, y1, z1, colFn, semMat);
    };
    if (fx0 < SPLIT && fy0 < SPLIT) {
      put(fg, Math.max(0, fx0), Math.max(0, fy0), fz0, Math.min(SPLIT - 1, fx1), Math.min(SPLIT - 1, fy1), fz1, 0, 0);
    }
    if (eastFg && fx1 >= SPLIT && fy0 < SPLIT) {
      put(eastFg, Math.max(0, fx0 - SPLIT), Math.max(0, fy0), fz0, fx1 - SPLIT, Math.min(SPLIT - 1, fy1), fz1, SPLIT, 0);
    }
    if (topFg && fx0 < SPLIT && fy1 >= SPLIT) {
      put(topFg, Math.max(0, fx0), Math.max(0, fy0 - SPLIT), fz0, Math.min(SPLIT - 1, fx1), fy1 - SPLIT, fz1, 0, SPLIT);
    }
    if (eastTopFg && fx1 >= SPLIT && fy1 >= SPLIT) {
      put(eastTopFg, Math.max(0, fx0 - SPLIT), Math.max(0, fy0 - SPLIT), fz0, fx1 - SPLIT, fy1 - SPLIT, fz1, SPLIT, SPLIT);
    }
  }

  function clearRange(fx0, fy0, fz0, fx1, fy1, fz1) {
    if (fx0 < SPLIT && fy0 < SPLIT) fg.clearBox(Math.max(0, fx0), Math.max(0, fy0), fz0, Math.min(SPLIT - 1, fx1), Math.min(SPLIT - 1, fy1), fz1);
    if (eastFg && fx1 >= SPLIT && fy0 < SPLIT) eastFg.clearBox(Math.max(0, fx0 - SPLIT), Math.max(0, fy0), fz0, fx1 - SPLIT, Math.min(SPLIT - 1, fy1), fz1);
    if (topFg && fx0 < SPLIT && fy1 >= SPLIT) topFg.clearBox(Math.max(0, fx0), Math.max(0, fy0 - SPLIT), fz0, Math.min(SPLIT - 1, fx1), fy1 - SPLIT, fz1);
    if (eastTopFg && fx1 >= SPLIT && fy1 >= SPLIT) eastTopFg.clearBox(Math.max(0, fx0 - SPLIT), Math.max(0, fy0 - SPLIT), fz0, fx1 - SPLIT, fy1 - SPLIT, fz1);
  }

  return {
    dimX, dimY, dimZ, w: dimX, h: dimY, d: dimZ, width: dimX, height: dimY, depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, col, mat = 'ashlar') {
      const ax = Math.min(x0, x1), bx = Math.max(x0, x1);
      const ay = Math.min(y0, y1), by = Math.max(y0, y1);
      const az = Math.min(z0, z1), bz = Math.max(z0, z1);
      const fx0 = sx0(ax), fy0 = sy0(ay), fz0 = sz0(az);
      writeRange(fx0, fy0, fz0, sx1(bx, fx0), sy1(by, fy0), sz1(bz, fz0), col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const ax = Math.min(x0, x1), bx = Math.max(x0, x1);
      const ay = Math.min(y0, y1), by = Math.max(y0, y1);
      const az = Math.min(z0, z1), bz = Math.max(z0, z1);
      const fx0 = sx0(ax), fy0 = sy0(ay), fz0 = sz0(az);
      clearRange(fx0, fy0, fz0, sx1(bx, fx0), sy1(by, fy0), sz1(bz, fz0));
    },
    set(x, y, z, col, mat = 'ashlar') {
      const fx0 = sx0(x), fy0 = sy0(y), fz0 = sz0(z);
      writeRange(fx0, fy0, fz0, sx1(x, fx0), sy1(y, fy0), sz1(z, fz0), col, mat);
    },
    clear(x, y, z) {
      const fx0 = sx0(x), fy0 = sy0(y), fz0 = sz0(z);
      clearRange(fx0, fy0, fz0, sx1(x, fx0), sy1(y, fy0), sz1(z, fz0));
    },
    get(x, y, z) {
      const fx = sx0(x), fy = sy0(y), fz = sz0(z);
      if (fx >= SPLIT && fy >= SPLIT && eastTopFg) return eastTopFg.get(fx - SPLIT, fy - SPLIT, fz);
      if (fx >= SPLIT && eastFg) return eastFg.get(fx - SPLIT, fy, fz);
      if (fy >= SPLIT && topFg) return topFg.get(fx, fy - SPLIT, fz);
      return fg.get(fx, fy, fz);
    },
  };
}

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) =>
    wf(u0, v0, d0, u1, v1, d1, color, color === 0 ? undefined : (key || defaultMat));
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.5313, y: 0, z: 8.25 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5313, y: 0, z: 7.35 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5313, y: 0, z: 8.25 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2537, y: 0, z: -0.375 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2537, y: 0, z: -1.125 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2537, y: 0, z: -0.375 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.3163, y: 0, z: 1.425 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.3163, y: 0, z: 0.675 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.3163, y: 0, z: 1.425 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.3163, y: 0, z: -0.65 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.3163, y: 0, z: -1.35 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.3163, y: 0, z: -0.65 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.5313, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5313, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5313, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0.5313, 0, 7.35]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.2537, 0, -1.125]), domain: 'cooking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([2.3163, 0, 0.675]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([2.3163, 0, -1.35]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0.5313, 1.4, 0]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 17.0,
  depthM: 14.375,
  storeyHeightsM: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS * SCALE).toFixed(4),
    +((FLOOR3_Y - FLOOR2_Y) * VS * SCALE).toFixed(4),
    +((PLATE - FLOOR3_Y) * VS * SCALE).toFixed(4),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.65,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'royal_portico_plaza_frontage',
      planeCoordM: 7.1875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 17.0,
      flushFace: false,
      cornerType: 'royal_corner_turret',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'treasury_escort_apse_alley',
      planeCoordM: -7.1875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 17.0,
      flushFace: false,
      cornerType: 'chamfered_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'vip_bay_arcade_flank',
      planeCoordM: -7.9688,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 14.375,
      flushFace: false,
      cornerType: 'royal_corner_turret',
    }),
    Object.freeze({
      side: 'right',
      kind: 'vip_bay_arcade_flank',
      planeCoordM: 9.0313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 14.375,
      flushFace: false,
      cornerType: 'royal_corner_turret',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'royal_auction_main_portal',
      at: Object.freeze([0.5313, 0, 7.35]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.36,
      clearHeightM: 2.65,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_morningstar_main_hall',
      minX: -7.9688,
      maxX: 9.0313,
      minZ: -7.1875,
      maxZ: 7.1875,
      baseY: MIN_Y,
      topY: 0.0,
      profile: 'stepped_royal_ashlar_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'stepped_royal_plinth_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([MIN_Y, 0.15]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'main_auction_hall_limestone',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.15, 8.6]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cornice_and_quoins',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.15, 9.8]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'stepped_vault_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([8.6, 14.9375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_auction_stair_lantern_w', kind: 'lantern', at: Object.freeze([-2.86, 0.94, 7.15]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.94 }),
    Object.freeze({ id: 'fix_auction_stair_lantern_e', kind: 'lantern', at: Object.freeze([3.92, 0.94, 7.15]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.94 }),
    Object.freeze({ id: 'fix_auction_pediment_bell', kind: 'bell', at: Object.freeze([0.5313, 9.48, 5.55]), normal: Object.freeze([0, 0, 1]), clearanceM: 9.48 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'morningstar_auction_hall',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  shortName: 'morningstar_auction_hall',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((FLOOR3_Y - FLOOR2_Y) * VS).toFixed(4),
    +((PLATE - FLOOR3_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(32 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_auction_rotunda',
      name: '中央拍卖大厅与展台区',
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
      id: 'vip_balcony_boxes',
      name: '二层环廊贵宾包厢层',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'clerestory_appraisal_vault',
      name: '三层穹顶采光回廊与鉴宝秘室',
      story: 3,
      floorY: +((FLOOR3_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 10 - MID) * VS).toFixed(3),
        maxX: +((B - 10 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 10 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'morningstar_auction_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.5313, 9.48, 5.55]),
    amplitude: 0.24,
    speed: 2.244,
  }),
  Object.freeze({
    node: 'morningstar_vault_grille',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.5313, 1.56, -6.28]),
    amplitude: 1.4,
    speed: 1.2,
    cycleSeconds: 5.0,
  }),
]);

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  for (const ch of h.object3D.children ?? []) {
    if (ch?.position && typeof ch.position.y === 'number') {
      ch.position.y = +(ch.position.y + dy).toFixed(5);
    }
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  if (h.object3D?.bounds) {
    h.object3D.bounds.min.y = h.bounds.min.y;
    h.object3D.bounds.max.y = h.bounds.max.y;
  }
  return h;
}

function getOccupiedBounds(gridObj) {
  const { dimX, dimY, dimZ, cells } = gridObj;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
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

function buildKineticSubmesh(name, subGrid, pivotVox, worldPivot, ctx) {
  ctx?.inspectGrid?.(subGrid, name);
  const pb = getOccupiedBounds(subGrid);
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

function buildAuctionBellChild(worldPivot, ctx) {
  const bg = new VoxelCraftGrid(18, 22, 18, { voxelSizeMeters: VS });
  const bronzeDark = 0x7c582b;
  const bronzeMid = 0xa67a3c;
  const goldRim = 0xe0b144;
  const ironCol = 0x2c3138;
  // Forged iron yoke & suspension headstock at top (y = 18..20)
  bg.box(3, 18, 7, 14, 20, 10, ironCol, 'iron');
  bg.box(7, 16, 7, 10, 18, 10, bronzeDark, 'brass');
  // Sculpted flared bronze bell body (y = 4..16)
  for (let dy = 0; dy <= 12; dy += 1) {
    const t = dy / 12;
    const rad = Math.max(2, Math.round(2.5 + 4.8 * Math.pow(t, 1.35)));
    const y = 16 - dy;
    const col = dy >= 10 ? goldRim : dy <= 2 ? bronzeDark : bronzeMid;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad + 0.25 && (dy <= 2 || d >= rad - 1.5)) {
          bg.set(9 + dx, y, 9 + dz, col, 'brass');
        }
      }
    }
  }
  // Forged iron bell clapper hanging below lip
  bg.box(8, 1, 8, 10, 4, 10, ironCol, 'iron');
  return buildKineticSubmesh('morningstar_auction_bell', bg, [9, 19, 9], worldPivot, ctx);
}

function buildVaultGrilleChild(worldPivot, ctx) {
  const gg = new VoxelCraftGrid(36, 18, 6, { voxelSizeMeters: VS });
  const ironCol = 0x2a2f36;
  const brassCol = 0xdba93c;
  // Upper gilded brass header rail & lower forged iron crossbars
  gg.box(1, 14, 2, 34, 16, 3, brassCol, 'brass');
  gg.box(1, 8, 2, 34, 9, 3, ironCol, 'iron');
  gg.box(1, 2, 2, 34, 3, 3, ironCol, 'iron');
  // 9 vertical forged iron spears with gilded tips
  for (let gx = 2; gx <= 34; gx += 4) {
    gg.box(gx, 1, 2, gx + 1, 15, 3, gx === 18 ? brassCol : ironCol, gx === 18 ? 'brass' : 'iron');
    gg.box(gx, 0, 2, gx + 1, 0, 3, brassCol, 'brass');
  }
  return buildKineticSubmesh('morningstar_vault_grille', gg, [18, 14, 2.5], worldPivot, ctx);
}

function stampStringcourse(stamp, u0, u1, y, stone, trim, accent) {
  stamp(u0, y, 0, u1, y + 1, 2, stone, 'ashlar');
  stamp(u0, y + 2, 0, u1, y + 3, 4, trim, 'ashlar');
  stamp(u0, y + 4, 0, u1, y + 4, 2, accent, 'ashlar');
  for (let u = u0 + 4; u <= u1 - 4; u += 16) {
    stamp(u, y - 2, 1, u + 2, y, 3, trim, 'ashlar');
  }
}

function stampArchedWindow(g, face, plane, uCenter, ySill, halfW, straightH, colors, paneRecords, isSide, barred = false) {
  const stamp = typedWallFrame(g, face, plane, 'ashlar');
  const { trim, stoneFlat, darkStone, iron, wood } = colors;
  const springY = ySill + straightH;
  const totalH = straightH + halfW;

  // Carve full through-wall opening cleanly (2-vox stepped arch for crisp silhouette & greedy mesh efficiency)
  stamp(uCenter - halfW, ySill, -6, uCenter + halfW, springY, 2, 0);
  for (let dx = -halfW; dx <= halfW; dx += 2) {
    const ux1 = Math.min(halfW, dx + 1);
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    if (arcY > 0) {
      stamp(uCenter + dx, springY, -6, uCenter + ux1, springY + arcY, 2, 0);
    }
  }

  // Deep moulded sill, apron brackets, and jamb surrounds
  stamp(uCenter - halfW - 3, ySill - 2, -2, uCenter + halfW + 3, ySill - 1, 4, trim, 'ashlar');
  stamp(uCenter - halfW - 2, ySill - 4, 1, uCenter - halfW, ySill - 3, 3, stoneFlat, 'ashlar');
  stamp(uCenter + halfW, ySill - 4, 1, uCenter + halfW + 2, ySill - 3, 3, stoneFlat, 'ashlar');
  stamp(uCenter - halfW - 2, ySill, -1, uCenter - halfW - 1, springY, 3, trim, 'ashlar');
  stamp(uCenter + halfW + 1, ySill, -1, uCenter + halfW + 2, springY, 3, trim, 'ashlar');

  // Masonry arch ring with keystone
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius: Math.max(5, halfW),
    thickness: barred ? 2 : 3,
    depth: barred ? 3 : 4,
    stone: stoneFlat,
    joint: darkStone,
    key: trim,
  });

  // Recessed warm amber interior glow at d = -5 (cleanly behind glass pane at d = -3 -> 0 occlusion!)
  const warmCol = barred ? 0xf2c879 : 0xffdb8a;
  stamp(uCenter - halfW + 1, ySill + 1, -5, uCenter + halfW - 1, springY + Math.max(1, Math.floor(halfW * 0.55)), -5, warmCol, 'emissive_lamp');

  // Recessed mullions / treasury security bars at d = -1 (in front of glass pane)
  const mullionMat = barred ? 'iron' : 'timber';
  const mullionCol = barred ? iron : wood;
  const arcYCenter = halfW;
  stamp(uCenter, ySill, -1, uCenter, springY + Math.max(0, arcYCenter - 1), -1, mullionCol, mullionMat);
  const midBarY = ySill + Math.floor(straightH * 0.55);
  stamp(uCenter - halfW + 1, midBarY, -1, uCenter + halfW - 1, midBarY, -1, mullionCol, mullionMat);

  // Record true glass pane cleanly in the open air recess at d = -3 (between -1 mullions and -5 emissive backing)
  const paneCenterY = ySill + totalH * 0.45;
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const recessPlane = plane + sign * (-3);
  paneRecords.push({
    x: isSide ? recessPlane : uCenter,
    y: paneCenterY,
    z: isSide ? uCenter : recessPlane,
    w: (halfW * 2 - 2) * VS,
    h: (totalH * 0.78) * VS,
    isSide,
    tint: barred ? 0x89a8b8 : 0xaad0de,
  });
}

function stampVipBayWindow(g, face, plane, uCenter, yBase, colors, paneRecords) {
  const stamp = typedWallFrame(g, face, plane, 'ashlar');
  const { stoneFlat, trim, darkStone, wood, copper, gold } = colors;
  const halfW = 9;
  const bayH = 22;

  // Corbelled stone base console projecting 6 cells proud
  stamp(uCenter - halfW - 2, yBase - 4, 1, uCenter + halfW + 2, yBase - 3, 2, stoneFlat, 'ashlar');
  stamp(uCenter - halfW - 2, yBase - 2, 1, uCenter + halfW + 2, yBase - 1, 4, stoneFlat, 'ashlar');
  stamp(uCenter - halfW - 3, yBase, 0, uCenter + halfW + 3, yBase + 1, 6, trim, 'ashlar');

  // Carved stone balustrade parapet along bottom of VIP box
  stamp(uCenter - halfW - 1, yBase + 2, 4, uCenter + halfW + 1, yBase + 6, 5, stoneFlat, 'ashlar');
  for (let u = uCenter - halfW + 1; u <= uCenter + halfW - 1; u += 3) {
    stamp(u, yBase + 3, 5, u + 1, yBase + 5, 5, darkStone, 'stone');
  }
  stamp(uCenter - halfW - 2, yBase + 7, 3, uCenter + halfW + 2, yBase + 7, 6, trim, 'ashlar');

  // Carve walk-in bay alcove cleanly through main wall (0 -> clearBox!)
  stamp(uCenter - halfW + 1, yBase + 8, -6, uCenter + halfW - 1, yBase + bayH - 1, 4, 0);
  // Warm gilded interior backing inside VIP viewing box (d = -2)
  stamp(uCenter - halfW + 2, yBase + 9, -2, uCenter + halfW - 2, yBase + bayH - 2, -2, 0xffd782, 'emissive_lamp');

  // Corner mullions and transoms of projecting bay window
  for (const dx of [-halfW - 1, -3, 3, halfW + 1]) {
    const isStone = Math.abs(dx) > 5;
    stamp(uCenter + dx, yBase + 8, 4, uCenter + dx + (dx < 0 ? 1 : -1), yBase + bayH, 5, isStone ? trim : wood, isStone ? 'ashlar' : 'timber');
  }
  stamp(uCenter - halfW, yBase + 16, 4, uCenter + halfW, yBase + 16, 5, wood, 'timber');

  // Stepped patinated copper hood canopy over VIP bay with gilded crest trim
  stamp(uCenter - halfW - 3, yBase + bayH + 1, 0, uCenter + halfW + 3, yBase + bayH + 2, 6, trim, 'ashlar');
  stamp(uCenter - halfW - 2, yBase + bayH + 3, 0, uCenter + halfW + 2, yBase + bayH + 4, 4, copper, 'brass');
  stamp(uCenter - halfW, yBase + bayH + 5, 0, uCenter + halfW, yBase + bayH + 5, 2, gold, 'brass');

  // Record true glass pane cleanly in air at d = +1 (between -2 backing and +4 mullions)
  const sign = face === 'left' ? -1 : 1;
  paneRecords.push({
    x: plane + sign * 1,
    y: yBase + 14.5,
    z: uCenter,
    w: (halfW * 2 - 4) * VS,
    h: 11 * VS,
    isSide: true,
    tint: 0xa4c6d4,
  });
}

function buildGroundedRoyalTower(g, cx, cz, colors, paneRecords, bannerRecords) {
  const { foundation, ashlarXY, stoneFlat, trim, darkStone, slate, copper, gold, iron } = colors;
  const rBase = 17;

  // 1. 100% SOLID GROUNDED TOWER BASE (gy = 0 .. GRADE) with stepped skirt
  g.box(cx - rBase - 2, 0, cz - rBase - 2, cx + rBase + 2, 5, cz + rBase + 2, foundation, 'stone');
  g.box(cx - rBase - 1, 6, cz - rBase - 1, cx + rBase + 1, 10, cz + rBase + 1, foundation, 'stone');
  g.box(cx - rBase, 11, cz - rBase, cx + rBase, GRADE + 2, cz + rBase, stoneFlat, 'ashlar');
  g.box(cx - rBase - 1, GRADE + 3, cz - rBase - 1, cx + rBase + 1, GRADE + 4, cz + rBase + 1, trim, 'ashlar');

  // 2. Hollowed 3-story tower shaft (gy = 15 .. 148) with thick masonry walls & corner quoins
  const shaftR = 15;
  g.box(cx - shaftR, GRADE + 5, cz - shaftR, cx + shaftR, 148, cz + shaftR, stoneFlat, 'ashlar');
  g.clearBox(cx - shaftR + 4, GRADE + 5, cz - shaftR + 4, cx + shaftR - 4, 146, cz + shaftR - 4);
  g.box(cx - shaftR + 3, FLOOR2_Y - 1, cz - shaftR + 3, cx + shaftR - 3, FLOOR2_Y, cz + shaftR - 3, darkStone, 'ashlar');
  g.box(cx - shaftR + 3, FLOOR3_Y - 1, cz - shaftR + 3, cx + shaftR - 3, FLOOR3_Y, cz + shaftR - 3, darkStone, 'ashlar');

  // Corner rusticated quoins alternating every 6 cells up the entire tower
  for (let y = GRADE + 6; y <= 144; y += 6) {
    const wide = ((y - GRADE) / 6) % 2 === 0;
    const qSpan = wide ? 4 : 3;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x0 = sx < 0 ? cx - shaftR - 1 : cx + shaftR - qSpan + 1;
        const x1 = sx < 0 ? cx - shaftR + qSpan - 1 : cx + shaftR + 1;
        const z0 = sz < 0 ? cz - shaftR - 1 : cz + shaftR - qSpan + 1;
        const z1 = sz < 0 ? cz - shaftR + qSpan - 1 : cz + shaftR + 1;
        g.box(x0, y, z0, x1, y + 4, z1, trim, 'ashlar');
      }
    }
  }

  // Horizontal tower stringcourses at every story + corbelled machicolation cornice
  for (const sy of [FLOOR2_Y - 1, FLOOR3_Y - 1, PLATE - 2]) {
    g.box(cx - shaftR - 2, sy, cz - shaftR - 2, cx + shaftR + 2, sy + 2, cz + shaftR + 2, trim, 'ashlar');
    for (let u = -shaftR + 2; u <= shaftR - 2; u += 8) {
      g.box(cx + u, sy - 2, cz + shaftR + 1, cx + u + 1, sy - 1, cz + shaftR + 2, darkStone, 'ashlar');
      g.box(cx + u, sy - 2, cz - shaftR - 2, cx + u + 1, sy - 1, cz - shaftR - 1, darkStone, 'ashlar');
      g.box(cx + shaftR + 1, sy - 2, cz + u, cx + shaftR + 2, sy - 1, cz + u + 1, darkStone, 'ashlar');
      g.box(cx - shaftR - 2, sy - 2, cz + u, cx - shaftR - 1, sy - 1, cz + u + 1, darkStone, 'ashlar');
    }
  }

  // Deep lancet windows on front and outer flank of each tower (stories 2 & 3) with warm amber interior glow
  const outerSide = cx < MID ? -1 : 1;
  for (const wy of [FLOOR2_Y + 8, FLOOR3_Y + 8]) {
    g.clearBox(cx - 4, wy, cz + shaftR - 5, cx + 4, wy + 18, cz + shaftR + 2);
    g.box(cx - 6, wy - 2, cz + shaftR - 1, cx + 6, wy - 1, cz + shaftR + 3, trim, 'ashlar');
    g.box(cx - 6, wy + 19, cz + shaftR - 1, cx + 6, wy + 21, cz + shaftR + 3, trim, 'ashlar');
    g.box(cx - 3, wy + 1, cz + shaftR - 4, cx + 3, wy + 17, cz + shaftR - 4, 0xffd782, 'emissive_lamp');
    g.box(cx, wy, cz + shaftR - 1, cx, wy + 18, cz + shaftR, iron, 'iron');
    paneRecords.push({
      x: cx,
      y: wy + 9,
      z: cz + shaftR - 2.5,
      w: 6 * VS,
      h: 15 * VS,
      isSide: false,
      tint: 0x99bdcc,
    });

    const ox = cx + outerSide * shaftR;
    g.clearBox(ox - outerSide * 5, wy, cz - 4, ox + outerSide * 2, wy + 18, cz + 4);
    g.box(ox - outerSide, wy - 2, cz - 6, ox + outerSide * 3, wy - 1, cz + 6, trim, 'ashlar');
    g.box(ox - outerSide, wy + 19, cz - 6, ox + outerSide * 3, wy + 21, cz + 6, trim, 'ashlar');
    g.box(ox - outerSide * 4, wy + 1, cz - 3, ox - outerSide * 4, wy + 17, cz + 3, 0xffd782, 'emissive_lamp');
    g.box(ox - outerSide, wy, cz, ox, wy + 18, cz, iron, 'iron');
    paneRecords.push({
      x: ox - outerSide * 2.5,
      y: wy + 9,
      z: cz,
      w: 6 * VS,
      h: 15 * VS,
      isSide: true,
      tint: 0x99bdcc,
    });
  }

  // Tower banner bracket on front face
  const barY = FLOOR2_Y + 4;
  g.box(cx - 6, barY, cz + shaftR + 1, cx + 6, barY + 1, cz + shaftR + 5, iron, 'iron');
  bannerRecords.push({
    x: cx,
    y: barY - 12,
    z: cz + shaftR + 5,
    w: 0.78,
    h: 1.95,
    tint: 0x8f2626,
  });

  // Corbelled parapet crown & crenellations (gy = 148 .. 156)
  g.box(cx - shaftR - 2, 148, cz - shaftR - 2, cx + shaftR + 2, 151, cz + shaftR + 2, trim, 'ashlar');
  g.box(cx - shaftR - 2, 152, cz - shaftR - 2, cx + shaftR + 2, 156, cz + shaftR + 2, stoneFlat, 'ashlar');
  g.clearBox(cx - shaftR + 1, 152, cz - shaftR + 1, cx + shaftR - 1, 156, cz + shaftR - 1);
  for (let u = -shaftR; u <= shaftR; u += 6) {
    g.clearBox(cx + u, 154, cz + shaftR - 1, cx + u + 2, 156, cz + shaftR + 3);
    g.clearBox(cx + u, 154, cz - shaftR - 3, cx + u + 2, 156, cz - shaftR + 1);
    g.clearBox(cx + shaftR - 1, 154, cz + u, cx + shaftR + 3, 156, cz + u + 2);
    g.clearBox(cx - shaftR - 3, 154, cz + u, cx - shaftR + 1, 156, cz + u + 2);
  }

  // Stepped octagonal royal spire (gy = 154 .. 196) + gilded morningstar finial (gy = 196 .. 208)
  for (let tier = 0; tier < 6; tier++) {
    const y0 = 154 + tier * 7;
    const y1 = Math.min(196, y0 + 6);
    const t = (tier * 7) / 42;
    const rad = Math.max(2, Math.round(13 * (1 - t * 0.85)));
    for (let dx = -rad; dx <= rad; dx += 2) {
      const qx = Math.min(rad, dx + 1);
      const adx = Math.floor(Math.abs(dx) / 2) * 2;
      for (let dz = -rad; dz <= rad; dz += 2) {
        const qz = Math.min(rad, dz + 1);
        const adz = Math.floor(Math.abs(dz) / 2) * 2;
        if (adx + adz <= Math.round(rad * 1.42)) {
          g.box(cx + dx, y0, cz + dz, cx + qx, y1 - 1, cz + qz, slate, 'tile');
          g.box(cx + dx, y1, cz + dz, cx + qx, y1, cz + qz, copper, 'brass');
        }
      }
    }
  }
  g.box(cx - 1, 196, cz - 1, cx + 1, 204, cz + 1, gold, 'brass');
  g.box(cx - 3, 200, cz, cx + 3, 201, cz, gold, 'brass');
  g.box(cx, 200, cz - 3, cx, 201, cz + 3, gold, 'brass');
  g.box(cx, 205, cz, cx, 208, cz, gold, 'brass');
}

function buildSteppedVaultDome(g, colors, paneRecords) {
  const { stoneFlat, trim, darkStone, slate, copper, gold, iron } = colors;
  const rx0 = 54;
  const rz0 = 42;

  // Tier 1: Octagonal Clerestory Drum (gy = PLATE .. 152) with 2-vox quantized octagonal faces
  for (let dx = -rx0; dx <= rx0; dx += 2) {
    const qx = Math.min(rx0, dx + 1);
    const adx = Math.floor(Math.abs(dx) / 2) * 2;
    for (let dz = -rz0; dz <= rz0; dz += 2) {
      const qz = Math.min(rz0, dz + 1);
      const adz = Math.floor(Math.abs(dz) / 2) * 2;
      const oct = adx / rx0 + adz / rz0;
      const inCore = adx <= rx0 - 12 && adz <= rz0 - 10;
      if (oct <= 1.32 && !inCore) {
        const isRib = Math.abs(dx) < 3 || Math.abs(dz) < 3;
        g.box(MID + dx, PLATE, MID_Z + dz, MID + qx, 149, MID_Z + qz, isRib ? trim : stoneFlat, 'ashlar');
        g.box(MID + dx, 150, MID_Z + dz, MID + qx, 152, MID_Z + qz, trim, 'ashlar');
      }
    }
  }

  // 4 cardinal clerestory dome windows with warm inner light & zero-occlusion glass panes
  for (const sz of [-1, 1]) {
    const wz = MID_Z + sz * rz0;
    g.clearBox(MID - 10, PLATE + 4, wz - 6, MID + 10, PLATE + 17, wz + 6);
    g.box(MID - 12, PLATE + 2, wz - 2, MID + 12, PLATE + 3, wz + 2, trim, 'ashlar');
    g.box(MID - 12, PLATE + 18, wz - 2, MID + 12, PLATE + 19, wz + 2, trim, 'ashlar');
    g.box(MID - 9, PLATE + 5, wz - sz * 5, MID + 9, PLATE + 16, wz - sz * 5, 0xffd782, 'emissive_lamp');
    g.box(MID, PLATE + 4, wz, MID, PLATE + 17, wz, iron, 'iron');
    paneRecords.push({
      x: MID,
      y: PLATE + 10.5,
      z: wz - sz * 2.5,
      w: 16 * VS,
      h: 11 * VS,
      isSide: false,
      tint: 0xaad0de,
    });
  }
  for (const sx of [-1, 1]) {
    const wx = MID + sx * rx0;
    g.clearBox(wx - 6, PLATE + 4, MID_Z - 10, wx + 6, PLATE + 17, MID_Z + 10);
    g.box(wx - 2, PLATE + 2, MID_Z - 12, wx + 2, PLATE + 3, MID_Z + 12, trim, 'ashlar');
    g.box(wx - 2, PLATE + 18, MID_Z - 12, wx + 2, PLATE + 19, MID_Z + 12, trim, 'ashlar');
    g.box(wx - sx * 5, PLATE + 5, MID_Z - 9, wx - sx * 5, PLATE + 16, MID_Z + 9, 0xffd782, 'emissive_lamp');
    g.box(wx, PLATE + 4, MID_Z, wx, PLATE + 17, MID_Z, iron, 'iron');
    paneRecords.push({
      x: wx - sx * 2.5,
      y: PLATE + 10.5,
      z: MID_Z,
      w: 16 * VS,
      h: 11 * VS,
      isSide: true,
      tint: 0xaad0de,
    });
  }

  // Tiers 2 & 3: Stepped Ribbed Vault Dome (gy = 153 .. 189) in 4 distinct stepped terraces
  const tiers = [
    { y0: 153, y1: 162, rx: 48, rz: 38, col: slate, colMat: 'tile', rib: copper, ribMat: 'brass' },
    { y0: 163, y1: 172, rx: 38, rz: 30, col: slate, colMat: 'tile', rib: trim, ribMat: 'ashlar' },
    { y0: 173, y1: 181, rx: 28, rz: 22, col: copper, colMat: 'brass', rib: gold, ribMat: 'brass' },
    { y0: 182, y1: 189, rx: 18, rz: 15, col: copper, colMat: 'brass', rib: gold, ribMat: 'brass' },
  ];
  for (const tier of tiers) {
    const rx = tier.rx;
    const rz = tier.rz;
    for (let dx = -rx; dx <= rx; dx += 2) {
      const qx = Math.min(rx, dx + 1);
      const adx = Math.floor(Math.abs(dx) / 2) * 2;
      for (let dz = -rz; dz <= rz; dz += 2) {
        const qz = Math.min(rz, dz + 1);
        const adz = Math.floor(Math.abs(dz) / 2) * 2;
        const oct = adx / rx + adz / rz;
        if (oct <= 1.32) {
          const isRib = Math.abs(dx) <= 2 || Math.abs(dz) <= 2;
          const c = isRib ? tier.rib : tier.col;
          const mk = isRib ? tier.ribMat : tier.colMat;
          g.box(MID + dx, tier.y0, MID_Z + dz, MID + qx, tier.y1 - 1, MID_Z + qz, c, mk);
          g.box(MID + dx, tier.y1, MID_Z + dz, MID + qx, tier.y1, MID_Z + qz, trim, 'ashlar');
        }
      }
    }
  }

  // Tier 4: Morningstar Lantern Cupola (gy = 190 .. 204) & Sunburst Finial (gy = 204 .. 216)
  for (let y = 190; y <= 202; y++) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= 10 && d >= 6.5) {
          const pillar = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) || y <= 192 || y >= 200;
          if (pillar) {
            g.set(MID + dx, y, MID_Z + dz, y >= 200 ? gold : trim, y >= 200 ? 'brass' : 'ashlar');
          }
        }
      }
    }
  }
  g.box(MID - 4, 193, MID_Z - 4, MID + 4, 198, MID_Z + 4, 0xffdf96, 'emissive_lamp');

  g.box(MID - 2, 203, MID_Z - 2, MID + 2, 208, MID_Z + 2, gold, 'brass');
  g.box(MID - 6, 208, MID_Z - 1, MID + 6, 209, MID_Z + 1, gold, 'brass');
  g.box(MID - 1, 208, MID_Z - 6, MID + 1, 209, MID_Z + 6, gold, 'brass');
  g.box(MID - 1, 209, MID_Z - 1, MID + 1, 216, MID_Z + 1, gold, 'brass');
  g.box(MID - 56, PLATE - 1, MID_Z - 44, MID + 56, PLATE, MID_Z + 44, darkStone, 'stone');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const fg = grid(256, 256, 256, VS);
  const eastFg = grid(48, 256, 256, VS);
  const topFg = grid(256, 32, 256, VS);
  const eastTopFg = grid(48, 32, 256, VS);
  const g = createSplitScaledGrid(fg, eastFg, topFg, eastTopFg, SCALE, W, H, D, OX, OZ);

  // Orthogonal face-tangent running-bond ashlar brushes tuned to stay cleanly under 330k LOD0 verts
  const ashlarXY = paint('ashlar', 0xd5c8b1, { plane: 'xy', courseH: 18, blockW: 40, variance: 0.08, mortar: false });
  const ashlarZY = paint('ashlar', 0xd5c8b1, { plane: 'zy', courseH: 18, blockW: 40, variance: 0.08, mortar: false });
  const trimStone = 0xeee4cf;
  const darkStone = 0x8a7f71;
  const roofDeckXZ = 0x9b9182;
  const slateTile = 0x35495a;
  const copperPatina = 0x457c73;
  const goldTrim = 0xdba83e;
  const ironMetal = 0x2d3138;
  const woodTimber = 0x5c3c28;
  const carpetCrimson = 0x96272e;

  const foundationWeathered = (_x, y, _z) => (y <= 7 ? 0x56514b : 0x67615a);

  const colors = {
    foundation: foundationWeathered,
    ashlarXY,
    ashlarZY,
    stoneFlat: shadeColorHex(0xd4c7b0, 1.0),
    interiorPlaster: 0xe6decb,
    trim: trimStone,
    darkStone,
    roofDeckXZ,
    slate: slateTile,
    copper: copperPatina,
    gold: goldTrim,
    iron: ironMetal,
    wood: woodTimber,
    lamp: 0xffd782,
    floorMarble: 0xc9beaa,
    daisStone: 0xa89b86,
    carpet: carpetCrimson,
  };

  const paneRecords = [];
  const bannerRecords = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED FOUNDATION & STEPPED PLINTH (gy = 0 .. GRADE = 14)
  // =========================================================================
  g.box(A - 6, 0, C - 6, B + 6, 5, D_WALL + 6, colors.foundation, 'stone');
  g.box(A - 4, 6, C - 4, B + 4, 10, D_WALL + 4, colors.foundation, 'stone');
  g.box(A - 2, 11, C - 2, B + 2, GRADE, D_WALL + 2, colors.darkStone, 'stone');
  g.box(A - 3, GRADE + 1, C - 3, B + 3, GRADE + 2, D_WALL + 3, colors.trim, 'ashlar');

  // =========================================================================
  // 2. MAIN 3-STORY STRUCTURAL SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  // Solid structural masonry core + orthogonal XY/ZY ashlar exterior skins on front & flanks
  g.box(A, GRADE + 3, C, B, PLATE, D_WALL, colors.stoneFlat, 'ashlar');
  g.box(A, GRADE + 3, D_WALL - 1, B, PLATE, D_WALL, colors.ashlarXY, 'ashlar');
  g.box(A, GRADE + 3, C, A + 1, PLATE, D_WALL, colors.ashlarZY, 'ashlar');
  g.box(B - 1, GRADE + 3, C, B, PLATE, D_WALL, colors.ashlarZY, 'ashlar');
  // Smooth warm limestone interior wall lining (shares ashlar bucket to avoid hidden seam quad doubling)
  g.box(A + 4, FLOOR1_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4, colors.interiorPlaster, 'ashlar');
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);

  // Story 1 floor (marble auction hall) + octagonal auctioneer dais
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, colors.floorMarble, 'ashlar');
  g.box(MID - 18, FLOOR1_Y + 1, MID_Z - 12, MID + 18, FLOOR1_Y + 3, MID_Z + 12, colors.daisStone, 'ashlar');
  g.box(MID - 14, FLOOR1_Y + 4, MID_Z - 8, MID + 14, FLOOR1_Y + 4, MID_Z + 8, colors.trim, 'ashlar');

  // Story 2 VIP viewing balcony slab with grand central atrium opening
  g.box(A + 5, FLOOR2_Y - 1, C + 5, B - 5, FLOOR2_Y, D_WALL - 5, colors.floorMarble, 'ashlar');
  g.clearBox(MID - 44, FLOOR2_Y - 1, MID_Z - 32, MID + 44, FLOOR2_Y, MID_Z + 32);
  g.box(MID - 46, FLOOR2_Y + 1, MID_Z - 34, MID + 46, FLOOR2_Y + 7, MID_Z + 34, colors.trim, 'ashlar');
  g.clearBox(MID - 44, FLOOR2_Y + 1, MID_Z - 32, MID + 44, FLOOR2_Y + 7, MID_Z + 32);

  // Story 3 Clerestory Dome Gallery & Rear Appraisal Treasury Chamber
  g.box(A + 5, FLOOR3_Y - 1, C + 5, B - 5, FLOOR3_Y, D_WALL - 5, colors.floorMarble, 'ashlar');
  g.clearBox(MID - 36, FLOOR3_Y - 1, MID_Z - 26, MID + 36, FLOOR3_Y, MID_Z + 26);
  g.box(MID - 38, FLOOR3_Y + 1, MID_Z - 28, MID + 38, FLOOR3_Y + 7, MID_Z + 28, colors.trim, 'ashlar');
  g.clearBox(MID - 36, FLOOR3_Y + 1, MID_Z - 26, MID + 36, FLOOR3_Y + 7, MID_Z + 26);

  // Interior structural limestone columns supporting balconies & dome ring
  for (const cx of [MID - 46, MID + 46]) {
    for (const cz of [MID_Z - 34, MID_Z, MID_Z + 34]) {
      g.box(cx - 3, FLOOR1_Y + 1, cz - 3, cx + 3, PLATE - 1, cz + 3, colors.darkStone, 'ashlar');
      g.box(cx - 4, FLOOR1_Y + 1, cz - 4, cx + 4, FLOOR1_Y + 3, cz + 4, colors.trim, 'ashlar');
      g.box(cx - 4, FLOOR2_Y - 3, cz - 4, cx + 4, FLOOR2_Y - 1, cz + 4, colors.trim, 'ashlar');
      g.box(cx - 4, FLOOR3_Y - 3, cz - 4, cx + 4, FLOOR3_Y - 1, cz + 4, colors.trim, 'ashlar');
    }
  }

  // Dual symmetric interior staircases along left & right aisles
  for (const sx of [-1, 1]) {
    const stX0 = sx < 0 ? A + 8 : B - 20;
    const stX1 = sx < 0 ? A + 20 : B - 8;
    for (let step = 0; step < 21; step++) {
      const y = FLOOR1_Y + 1 + step * 2;
      const z = 58 + step * 2;
      g.box(stX0, y - 1, z, stX1, y, z + 1, colors.darkStone, 'ashlar');
    }
    g.clearBox(stX0, FLOOR2_Y - 1, 58, stX1, FLOOR2_Y, 102);

    for (let step = 0; step < 19; step++) {
      const y = FLOOR2_Y + 1 + step * 2;
      const z = 112 + step * 2;
      g.box(stX0, y - 1, z, stX1, y, z + 1, colors.darkStone, 'ashlar');
    }
    g.clearBox(stX0, FLOOR3_Y - 1, 112, stX1, FLOOR3_Y, 152);
  }

  // Roof deck slab around central dome opening + perimeter royal balustrade parapet
  g.box(A - 4, PLATE - 1, C - 4, B + 4, PLATE + 1, D_WALL + 4, colors.roofDeckXZ, 'ashlar');
  g.clearBox(MID - 48, PLATE - 1, MID_Z - 36, MID + 48, PLATE + 1, MID_Z + 36);
  // Roof parapet balustrade along rear deck edge (breaks flat roof slab silhouette)
  g.box(A + 18, PLATE + 2, C - 2, B - 18, PLATE + 7, C + 1, colors.trim, 'ashlar');
  for (let u = A + 24; u <= B - 24; u += 12) {
    g.clearBox(u, PLATE + 3, C - 3, u + 3, PLATE + 5, C + 2);
  }
  g.box(A + 18, PLATE + 8, C - 3, B - 18, PLATE + 9, C + 2, colors.trim, 'ashlar');
  // Corner stone urn finials atop rear corners
  for (const ux of [A + 4, B - 4]) {
    g.box(ux - 3, PLATE + 2, C - 3, ux + 3, PLATE + 10, C + 3, colors.trim, 'ashlar');
    g.box(ux - 2, PLATE + 11, C - 2, ux + 2, PLATE + 14, C + 2, colors.gold, 'brass');
  }

  // =========================================================================
  // 3. TWIN GROUNDED ROYAL TOWERS (gy = 0 .. 208, 100% SOLID TO GROUND)
  // =========================================================================
  buildGroundedRoyalTower(g, A + 4, D_WALL - 10, colors, paneRecords, bannerRecords);
  buildGroundedRoyalTower(g, B - 4, D_WALL - 10, colors, paneRecords, bannerRecords);

  // =========================================================================
  // 4. FRONT FACADE (z = D_WALL = 178): Royal Portico, Stairs, Loggia, Morningstar Pediment
  // =========================================================================
  const frontWall = typedWallFrame(g, 'front', D_WALL, 'ashlar');

  // Solid grounded grand welcome staircase massif (gy = 0 .. 14) + sweeping cut-stone steps + crimson carpet runner
  g.box(MID - 46, 0, D_WALL + 1, MID + 46, GRADE, D_WALL + 22, colors.foundation, 'stone');
  for (let s = 0; s < 7; s++) {
    const stepY = GRADE - s;
    const z0 = D_WALL + 16 + s * 2;
    g.box(MID - 42 - s, 0, z0, MID + 42 + s, stepY, z0 + 2, colors.darkStone, 'stone');
    g.box(MID - 42 - s, stepY, z0, MID + 42 + s, stepY, z0 + 1, colors.trim, 'ashlar');
    // Ceremonial crimson carpet runner centered on grand approach stairs
    g.box(MID - 12, stepY, z0, MID + 12, stepY, z0 + 1, colors.carpet, 'silk');
    g.box(MID - 13, stepY, z0, MID - 13, stepY, z0 + 1, colors.gold, 'brass');
    g.box(MID + 13, stepY, z0, MID + 13, stepY, z0 + 1, colors.gold, 'brass');
  }
  g.box(MID - 12, GRADE, D_WALL + 1, MID + 12, GRADE, D_WALL + 16, colors.carpet, 'silk');

  // Flanking grand stair cheek piers with bronze-hooded stone lanterns
  for (const sx of [-1, 1]) {
    const cx = MID + sx * 46;
    g.box(cx - 3, 0, D_WALL + 1, cx + 3, GRADE + 8, D_WALL + 28, colors.stoneFlat, 'ashlar');
    g.box(cx - 4, GRADE + 9, D_WALL + 1, cx + 4, GRADE + 10, D_WALL + 29, colors.trim, 'ashlar');
    g.box(cx - 2, GRADE + 11, D_WALL + 24, cx + 2, GRADE + 15, D_WALL + 28, colors.lamp, 'emissive_lamp');
    g.box(cx - 3, GRADE + 16, D_WALL + 23, cx + 3, GRADE + 17, D_WALL + 29, colors.iron, 'iron');
    g.box(cx - 1, GRADE + 18, D_WALL + 25, cx + 1, GRADE + 19, D_WALL + 27, colors.gold, 'brass');
  }

  // Front Royal Portico Arcade (4 stepped piers + 3 grand arches projecting 14 cells forward)
  const porticoZ = D_WALL + 14;
  const porticoFace = typedWallFrame(g, 'front', porticoZ, 'ashlar');
  for (const px of [MID - 42, MID - 16, MID + 16, MID + 42]) {
    g.box(px - 5, 0, porticoZ - 5, px + 5, GRADE + 2, porticoZ + 5, colors.foundation, 'stone');
    steppedPier(porticoFace, {
      center: px,
      base: GRADE + 2,
      spring: FLOOR2_Y - 12,
      half: 4,
      stone: colors.stoneFlat,
      trim: colors.trim,
    });
    g.box(px - 3, FLOOR2_Y - 4, D_WALL, px + 3, FLOOR2_Y, porticoZ + 2, colors.trim, 'ashlar');
  }
  archRing(porticoFace, { center: MID, spring: FLOOR2_Y - 12, radius: 12, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.gold });
  archRing(porticoFace, { center: MID - 29, spring: FLOOR2_Y - 12, radius: 9, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });
  archRing(porticoFace, { center: MID + 29, spring: FLOOR2_Y - 12, radius: 9, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });

  // Portico roof terrace / 2nd-story ceremonial balcony with balustrade
  g.box(MID - 48, FLOOR2_Y - 1, D_WALL, MID + 48, FLOOR2_Y + 2, porticoZ + 5, colors.trim, 'ashlar');
  g.box(MID - 48, FLOOR2_Y + 3, porticoZ + 2, MID + 48, FLOOR2_Y + 9, porticoZ + 4, colors.stoneFlat, 'ashlar');
  for (let u = MID - 44; u <= MID + 44; u += 4) {
    g.clearBox(u, FLOOR2_Y + 4, porticoZ + 2, u + 1, FLOOR2_Y + 7, porticoZ + 4);
  }
  g.box(MID - 49, FLOOR2_Y + 10, porticoZ + 1, MID + 49, FLOOR2_Y + 11, porticoZ + 5, colors.trim, 'ashlar');

  // Front main entrance walkthrough portal (mid +- 16, clear height 36 cells, 100% unobstructed!)
  frontWall(MID - 16, FLOOR1_Y + 1, -7, MID + 16, FLOOR1_Y + 26, 2, 0);
  for (let dx = -16; dx <= 16; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.65);
    frontWall(MID + dx, FLOOR1_Y + 26, -7, MID + dx, FLOOR1_Y + 26 + arcY, 2, 0);
  }
  archRing(frontWall, { center: MID, spring: FLOOR1_Y + 26, radius: 16, thickness: 4, depth: 6, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.gold });
  // Carved timber & bronze auction charter notice board flanking the royal portal
  frontWall(MID - 28, FLOOR1_Y + 10, 1, MID - 20, FLOOR1_Y + 22, 2, colors.wood, 'timber');
  frontWall(MID - 27, FLOOR1_Y + 11, 2, MID - 21, FLOOR1_Y + 21, 3, colors.gold, 'brass');
  frontWall(MID + 20, FLOOR1_Y + 10, 1, MID + 28, FLOOR1_Y + 22, 2, colors.wood, 'timber');
  frontWall(MID + 21, FLOOR1_Y + 11, 2, MID + 27, FLOOR1_Y + 21, 3, colors.gold, 'brass');

  // Front 1st, 2nd & 3rd story vertical pilasters, horizontal stringcourses & arched loggia windows
  for (const px of [MID - 58, MID - 34, MID - 14, MID + 14, MID + 34, MID + 58]) {
    steppedPier(frontWall, { center: px, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(frontWall, { center: px, base: FLOOR3_Y + 2, spring: PLATE - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }
  stampStringcourse(frontWall, A + 20, B - 20, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(frontWall, A + 20, B - 20, FLOOR3_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(frontWall, A + 20, B - 20, PLATE - 4, colors.stoneFlat, colors.trim, colors.darkStone);

  for (const wx of [MID - 46, MID, MID + 46]) {
    const hw = wx === MID ? 8 : 6;
    stampArchedWindow(g, 'front', D_WALL, wx, FLOOR2_Y + 7, hw, 15, colors, paneRecords, false, false);
    stampArchedWindow(g, 'front', D_WALL, wx, FLOOR3_Y + 7, hw, 13, colors, paneRecords, false, false);
  }
  for (const wx of [MID - 56, MID + 56]) {
    stampArchedWindow(g, 'front', D_WALL, wx, FLOOR1_Y + 12, 6, 16, colors, paneRecords, false, false);
  }

  // Ceremonial crimson-gold heraldic banners hung on front portico piers
  for (const bx of [MID - 42, MID - 16, MID + 16, MID + 42]) {
    const bY = FLOOR2_Y - 5;
    porticoFace(bx - 5, bY, 2, bx + 5, bY + 1, 6, colors.iron, 'iron');
    bannerRecords.push({
      x: bx,
      y: bY - 12,
      z: porticoZ + 6,
      w: 0.72,
      h: 1.9,
      tint: Math.abs(bx - MID) < 25 ? 0xb5322a : 0x992828,
    });
  }

  // Gilded Morningstar Pediment Gable above front cornice (gy = PLATE .. 154) with open bell niche for `morningstar_auction_bell`
  for (let row = 0; row <= 22; row++) {
    const half = Math.max(2, 48 - row * 2);
    frontWall(MID - half, PLATE + row, -2, MID + half, PLATE + row, 3, row === 22 || row < 2 ? colors.trim : colors.stoneFlat, 'ashlar');
    frontWall(MID - half - 2, PLATE + row, 2, MID - half, PLATE + row, 5, colors.trim, 'ashlar');
    frontWall(MID + half, PLATE + row, 2, MID + half + 2, PLATE + row, 5, colors.trim, 'ashlar');
  }
  // Carve open bell belfry arch inside front pediment to house kinetic `morningstar_auction_bell`
  frontWall(MID - 8, PLATE + 2, -4, MID + 8, PLATE + 16, 6, 0);
  frontWall(MID - 10, PLATE + 1, 1, MID - 9, PLATE + 17, 5, colors.gold, 'brass');
  frontWall(MID + 9, PLATE + 1, 1, MID + 10, PLATE + 17, 5, colors.gold, 'brass');
  frontWall(MID - 10, PLATE + 17, 1, MID + 10, PLATE + 18, 5, colors.gold, 'brass');
  // Gilded sunburst relief flanking the bell niche
  frontWall(MID - 24, PLATE + 6, 4, MID - 16, PLATE + 8, 5, colors.gold, 'brass');
  frontWall(MID + 16, PLATE + 6, 4, MID + 24, PLATE + 8, 5, colors.gold, 'brass');

  // =========================================================================
  // 5. REAR FACADE (z = C = 34): Treasury Escort Gate, Octagonal Apse, Barred Windows, Downspouts
  // =========================================================================
  const rearWall = typedWallFrame(g, 'rear', C, 'ashlar');

  g.box(MID - 42, 0, 14, MID + 42, GRADE + 2, C, colors.foundation, 'stone');
  g.box(MID - 38, GRADE + 3, 18, MID + 38, FLOOR3_Y + 4, C, colors.stoneFlat, 'ashlar');
  g.clearBox(MID - 32, FLOOR1_Y + 1, 24, MID + 32, FLOOR3_Y, C + 6);
  for (const sx of [-1, 1]) {
    g.clearBox(MID + sx * 34, GRADE + 3, 14, MID + sx * 42, FLOOR3_Y + 4, 21);
    const bx = MID + sx * 35;
    g.box(bx - 4, 0, 18, bx + 4, FLOOR3_Y + 2, 26, colors.darkStone, 'stone');
    g.box(bx - 5, FLOOR2_Y - 2, 17, bx + 5, FLOOR2_Y, 27, colors.trim, 'ashlar');
    g.box(bx - 5, FLOOR3_Y - 2, 17, bx + 5, FLOOR3_Y, 27, colors.trim, 'ashlar');
  }
  for (let i = 0; i <= 14; i++) {
    const shrink = i * 2;
    const isTrim = i % 4 === 0;
    g.box(MID - 38 + shrink, FLOOR3_Y + 5 + i, 18 + Math.floor(i * 0.9), MID + 38 - shrink, FLOOR3_Y + 5 + i, C, isTrim ? colors.trim : colors.copper, isTrim ? 'ashlar' : 'brass');
  }

  const apseFace = typedWallFrame(g, 'rear', 18, 'ashlar');
  // Open rear treasury escort archway (houses kinetic `morningstar_vault_grille`)
  apseFace(MID - 14, FLOOR1_Y + 1, -8, MID + 14, FLOOR1_Y + 24, 2, 0);
  for (let dx = -14; dx <= 14; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)) * 0.65);
    apseFace(MID + dx, FLOOR1_Y + 24, -8, MID + dx, FLOOR1_Y + 24 + arcY, 2, 0);
  }
  archRing(apseFace, { center: MID, spring: FLOOR1_Y + 24, radius: 14, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.gold });
  for (const sx of [-1, 1]) {
    apseFace(MID + sx * 19, FLOOR1_Y + 20, 1, MID + sx * 21, FLOOR1_Y + 24, 4, colors.lamp, 'emissive_lamp');
    apseFace(MID + sx * 19, FLOOR1_Y + 25, 1, MID + sx * 21, FLOOR1_Y + 26, 4, colors.iron, 'iron');
  }
  for (const px of [MID - 24, MID + 24]) {
    steppedPier(apseFace, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(apseFace, { center: px, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }
  stampStringcourse(apseFace, MID - 34, MID + 34, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(apseFace, MID - 34, MID + 34, FLOOR3_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampArchedWindow(g, 'rear', 18, MID - 12, FLOOR2_Y + 7, 5, 14, colors, paneRecords, false, true);
  stampArchedWindow(g, 'rear', 18, MID + 12, FLOOR2_Y + 7, 5, 14, colors, paneRecords, false, true);

  for (const px of [A + 10, A + 36, A + 62, B - 62, B - 36, B - 10]) {
    steppedPier(rearWall, { center: px, base: GRADE + 2, spring: PLATE - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }
  stampStringcourse(rearWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(rearWall, A + 2, B - 2, FLOOR3_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(rearWall, A + 2, B - 2, PLATE - 4, colors.stoneFlat, colors.trim, colors.darkStone);

  for (const wx of [A + 23, A + 49, B - 49, B - 23]) {
    stampArchedWindow(g, 'rear', C, wx, FLOOR1_Y + 14, 5, 14, colors, paneRecords, false, true);
    stampArchedWindow(g, 'rear', C, wx, FLOOR2_Y + 8, 5, 14, colors, paneRecords, false, true);
    stampArchedWindow(g, 'rear', C, wx, FLOOR3_Y + 7, 5, 12, colors, paneRecords, false, true);
  }
  stampArchedWindow(g, 'rear', C, MID - 22, FLOOR3_Y + 7, 6, 13, colors, paneRecords, false, true);
  stampArchedWindow(g, 'rear', C, MID + 22, FLOOR3_Y + 7, 6, 13, colors, paneRecords, false, true);

  for (const dx of [A + 12, B - 12]) {
    rearWall(dx - 1, GRADE + 2, 1, dx + 1, PLATE, 3, colors.darkStone, 'stone');
    rearWall(dx - 3, GRADE, 1, dx + 3, GRADE + 2, 6, colors.foundation, 'stone');
    for (let y = GRADE + 10; y <= PLATE - 6; y += 14) {
      rearWall(dx - 2, y, 1, dx + 2, y + 1, 4, colors.iron, 'iron');
    }
  }
  rearWall(A - 2, PLATE - 2, 1, B + 2, PLATE, 6, colors.trim, 'ashlar');
  rearWall(A - 3, PLATE + 1, 1, B + 3, PLATE + 3, 9, colors.slate, 'tile');
  for (let u = A + 4; u <= B - 4; u += 8) {
    rearWall(u, PLATE - 6, 1, u + 2, PLATE - 3, 5, colors.wood, 'timber');
  }

  // =========================================================================
  // 6. LEFT & RIGHT FACADES (x = A = 24, x = B = 224): Arcade, Buttresses, VIP Bays, Dormers, Lamps
  // =========================================================================
  const sideBayCenters = [52, 82, 112, 142];
  const sidePierZ = [38, 67, 97, 127, 156];

  for (const face of ['left', 'right']) {
    const plane = face === 'left' ? A : B;
    const sWall = typedWallFrame(g, face, plane, 'ashlar');

    stampStringcourse(sWall, C + 2, D_WALL - 14, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
    stampStringcourse(sWall, C + 2, D_WALL - 14, FLOOR3_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
    stampStringcourse(sWall, C + 2, D_WALL - 14, PLATE - 4, colors.stoneFlat, colors.trim, colors.darkStone);

    for (const pz of sidePierZ) {
      steppedPier(sWall, { center: pz, base: GRADE + 2, spring: FLOOR2_Y - 10, half: 3, stone: colors.stoneFlat, trim: colors.trim });
      steppedPier(sWall, { center: pz, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    }

    for (const bz of sideBayCenters) {
      sWall(bz - 9, FLOOR1_Y + 3, -3, bz + 9, FLOOR2_Y - 12, 1, colors.darkStone, 'stone');
      archRing(sWall, { center: bz, spring: FLOOR2_Y - 12, radius: 9, thickness: 3, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });
      stampArchedWindow(g, face, plane, bz, FLOOR1_Y + 12, 6, 13, colors, paneRecords, true, false);
      stampVipBayWindow(g, face, plane, bz, FLOOR2_Y + 4, colors, paneRecords);
      stampArchedWindow(g, face, plane, bz, FLOOR3_Y + 7, 6, 12, colors, paneRecords, true, false);
    }

    for (const lz of [67, 97, 127]) {
      sWall(lz - 1, FLOOR2_Y - 8, 2, lz + 1, FLOOR2_Y - 7, 7, colors.iron, 'iron');
      sWall(lz - 1, FLOOR2_Y - 12, 4, lz + 1, FLOOR2_Y - 9, 6, colors.lamp, 'emissive_lamp');
      sWall(lz - 2, FLOOR2_Y - 13, 3, lz + 2, FLOOR2_Y - 13, 7, colors.iron, 'iron');
    }

    sWall(C - 2, PLATE - 2, 1, D_WALL - 14, PLATE, 6, colors.trim, 'ashlar');
    for (let ry = 0; ry < 14; ry++) {
      const isBand = ry % 4 === 0;
      sWall(C - 2, PLATE + 1 + ry, 8 - ry, D_WALL - 14, PLATE + 1 + ry, 9 - ry, isBand ? colors.copper : colors.slate, isBand ? 'brass' : 'tile');
    }
    for (const dz of [68, 124]) {
      sWall(dz - 7, PLATE + 1, -2, dz + 7, PLATE + 14, 4, colors.stoneFlat, 'ashlar');
      sWall(dz - 4, PLATE + 3, -4, dz + 4, PLATE + 11, 5, 0);
      sWall(dz - 3, PLATE + 4, -3, dz + 3, PLATE + 10, -3, 0xffd782, 'emissive_lamp');
      sWall(dz - 5, PLATE + 2, 3, dz + 5, PLATE + 2, 5, colors.trim, 'ashlar');
      sWall(dz, PLATE + 3, 2, dz, PLATE + 11, 2, colors.wood, 'timber');
      for (let gRow = 0; gRow <= 7; gRow++) {
        const hw = Math.max(1, 8 - gRow);
        const isRidge = gRow === 7;
        sWall(dz - hw, PLATE + 13 + gRow, -3, dz + hw, PLATE + 13 + gRow, 6, isRidge ? colors.copper : colors.slate, isRidge ? 'brass' : 'tile');
      }
      const sign = face === 'left' ? -1 : 1;
      paneRecords.push({
        x: plane + sign * 0,
        y: PLATE + 7,
        z: dz,
        w: 6 * VS,
        h: 6 * VS,
        isSide: true,
        tint: 0xa2c6d4,
      });
    }
  }

  // =========================================================================
  // 7. STEPPED VAULTED DOME & MORNINGSTAR LANTERN CUPOLA (gy = 130 .. 216)
  // =========================================================================
  buildSteppedVaultDome(g, colors, paneRecords);

  // =========================================================================
  // 8. CONVERT GLASS PANES, CLOTH BANNERS & KINETIC PIVOTS TO MEASURED METERS
  // =========================================================================
  const baseBox = getOccupiedBounds(fg);
  const baseCenterX = (baseBox.minX + baseBox.maxX + 1) * 0.5;
  const baseCenterZ = (baseBox.minZ + baseBox.maxZ + 1) * 0.5;
  const toLocal = (x, y, z) => [
    +(((x + 0.5) * SCALE + OX - baseCenterX) * VS).toFixed(4),
    +(((y + 0.5) * SCALE - baseBox.minY - FINE_GRADE) * VS).toFixed(4),
    +(((z + 0.5) * SCALE + OZ - baseCenterZ) * VS).toFixed(4),
  ];

  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [+(p.w * SCALE).toFixed(4), +(p.h * SCALE).toFixed(4)],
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
        phase: idx * 0.7,
      }));

  const bellWorldPivot = toLocal(MID, PLATE + 15, D_WALL + 2);
  const grilleWorldPivot = toLocal(MID, FLOOR1_Y + 26, 17);
  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      node: 'morningstar_auction_bell',
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze(bellWorldPivot),
      amplitude: 0.24,
      speed: 2.244,
    }),
    Object.freeze({
      node: 'morningstar_vault_grille',
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze(grilleWorldPivot),
      amplitude: 1.4,
      speed: 1.2,
      cycleSeconds: 5.0,
    }),
  ]);

  const shellSpec = Object.freeze({
    id,
    stories: 3,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    groundedTowers: 2,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'stepped_royal_ashlar_plinth',
    towersGroundedToZero: true,
  });

  const handle = finish(id, fg, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    groundOffsetY: 0,
  });

  const attachPart = (partGrid, offX, offY, partSuffix) => {
    const pb = getOccupiedBounds(partGrid);
    if (pb.maxX < pb.minX) return;
    ctx?.inspectGrid?.(partGrid, partSuffix);
    const partHandle = buildCraftAssetHandle(`${id}_${partSuffix}`, partGrid, { lodLevel: ctx.lodLevel ?? 0 });
    const partCenterX = (pb.minX + pb.maxX + 1) * 0.5;
    const partCenterZ = (pb.minZ + pb.maxZ + 1) * 0.5;
    const dx = (offX + partCenterX - baseCenterX) * VS;
    const dy = (offY + pb.minY - baseBox.minY) * VS;
    const dz = (partCenterZ - baseCenterZ) * VS;
    for (const buf of partHandle.object3D?.buffers ?? []) {
      const pos = buf.positions;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += dx;
        pos[i + 1] += dy;
        pos[i + 2] += dz;
      }
      handle.object3D.buffers.push(buf);
    }
    for (const ch of partHandle.object3D?.children ?? []) {
      handle.object3D.children.push(ch);
    }
    if (partHandle.bounds) {
      handle.bounds.min.x = Math.min(handle.bounds.min.x, partHandle.bounds.min.x + dx);
      handle.bounds.max.x = Math.max(handle.bounds.max.x, partHandle.bounds.max.x + dx);
      handle.bounds.min.y = Math.min(handle.bounds.min.y, partHandle.bounds.min.y + dy);
      handle.bounds.max.y = Math.max(handle.bounds.max.y, partHandle.bounds.max.y + dy);
      handle.bounds.min.z = Math.min(handle.bounds.min.z, partHandle.bounds.min.z + dz);
      handle.bounds.max.z = Math.max(handle.bounds.max.z, partHandle.bounds.max.z + dz);
    }
  };
  attachPart(eastFg, 256, 0, 'east');
  attachPart(topFg, 0, 256, 'top');
  attachPart(eastTopFg, 256, 256, 'east_top');

  // Shift static buffers down by MIN_Y first, then mount kinetic child Groups at exact final world pivots
  shiftHandleY(handle, MIN_Y);

  const bellChild = buildAuctionBellChild(bellWorldPivot, ctx);
  const grilleChild = buildVaultGrilleChild(grilleWorldPivot, ctx);
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  for (const ch of [bellChild, grilleChild]) {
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

const _S2W6_FLOORS = Object.freeze([
  0,
  +((FLOOR2_Y - GRADE) * VS).toFixed(4),
  +((FLOOR3_Y - GRADE) * VS).toFixed(4),
]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[17.8001,16.8,15.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.6176,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.1008,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.6176,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.1008,"z":0,"hx":3.3592,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":3.3992,"z":0,"hx":3.0608,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-3.1008,"z":0,"hx":3.3592,"hz":5.7,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":3.3992,"z":0,"hx":3.0608,"hz":5.7,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4212,0,0],[1.8688,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.4212,2.75,0],[1.8688,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.1008,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[3.3992,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-3.1008,2.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[3.3992,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.6176,"z":0,"hx":2.8424,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.8824,"z":0,"hx":3.5776,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-3.6176,"z":0,"hx":2.8424,"hz":5.7,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.8824,"z":0,"hx":3.5776,"hz":5.7,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-2.1964,0,0],[1.0936,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-2.1964,2.75,0],[1.0936,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.6176,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.8824,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-3.6176,2.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.8824,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : [0, 0, 0];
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
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : [0, 0, 0];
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
