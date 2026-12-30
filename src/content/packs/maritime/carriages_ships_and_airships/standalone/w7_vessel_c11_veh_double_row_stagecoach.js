/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_double_row_stagecoach.js
 * Phase 2 Unlocked Vessel (V-LAND): `c11_veh_double_row_stagecoach` (驿路双排驿车 / Double-Row Stagecoach).
 * Real-world 1.76m human scale at VS = 0.0625m: L=5.375m, W=2.125m, H=2.875m, cabin headroom >= 1.95m.
 * 100% dry hollow cabin/floor well with pure-data `fluidContainers`, XPBD `clothParts` & `riggingLines`,
 * rotary wheel `kineticParts`, `roomKit`, `interactionSockets`, and strict v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_double_row_stagecoach';

const VS = 0.0625;
const DIM_X = 36; // 2.25m
const DIM_Y = 48; // 3.00m
const DIM_Z = 88; // 5.50m
const CX = 18;
const CZ = 44;

export const spec = Object.freeze({
  id: entryId,
  name: '驿路双排驿车',
  nameZh: '驿路双排驿车',
  nameEn: 'Double-Row Stagecoach',
  category: 'vehicle',
  tier: 'V-LAND',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryBed: true,
  headroomM: 1.95,
  nominalLengthM: 5.375,
  nominalWidthM: 2.125,
  nominalHeightM: 2.875,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['vehicle', 'land', 'stagecoach', 'carriage', 'dry_bed']),
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'wheel_fl', node: 'wheel_fl', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([-0.9688, 0.5313, -1.375]) }),
  Object.freeze({ id: 'wheel_fr', node: 'wheel_fr', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0.9688, 0.5313, -1.375]) }),
  Object.freeze({ id: 'wheel_rl', node: 'wheel_rl', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([-0.9688, 0.6563, 1.375]) }),
  Object.freeze({ id: 'wheel_rr', node: 'wheel_rr', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0.9688, 0.6563, 1.375]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'stagecoach_cabin_floor_well',
    closedShell: true,
    initialMass: 0,
    capacityL: 180,
    spillRimY: 0.94,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'stagecoach_floor_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.94, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.55,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'stagecoach_roof_canopy',
    kind: 'canopy',
    material: 'fabric',
    color: 0x5c4b37,
    anchors: Object.freeze([
      Object.freeze([-0.82, 2.75, -1.15]),
      Object.freeze([0.82, 2.75, -1.15]),
      Object.freeze([0.82, 2.75, 1.15]),
      Object.freeze([-0.82, 2.75, 1.15]),
    ]),
    thicknessM: 0.015,
    windResponse: 0.35,
  }),
  Object.freeze({
    id: 'stagecoach_curtain_left',
    kind: 'curtain',
    material: 'fabric',
    color: 0x7d3a2c,
    anchors: Object.freeze([
      Object.freeze([-0.84, 2.25, -0.75]),
      Object.freeze([-0.84, 2.25, 0.75]),
    ]),
    dropM: 0.68,
    windResponse: 0.65,
  }),
  Object.freeze({
    id: 'stagecoach_curtain_right',
    kind: 'curtain',
    material: 'fabric',
    color: 0x7d3a2c,
    anchors: Object.freeze([
      Object.freeze([0.84, 2.25, -0.75]),
      Object.freeze([0.84, 2.25, 0.75]),
    ]),
    dropM: 0.68,
    windResponse: 0.65,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'stagecoach_roof_lash_left',
    material: 'fabric',
    radiusM: 0.014,
    points: Object.freeze([
      Object.freeze([-0.82, 2.78, -1.10]),
      Object.freeze([-0.82, 2.86, 0.0]),
      Object.freeze([-0.82, 2.78, 1.10]),
    ]),
  }),
  Object.freeze({
    id: 'stagecoach_roof_lash_right',
    material: 'fabric',
    radiusM: 0.014,
    points: Object.freeze([
      Object.freeze([0.82, 2.78, -1.10]),
      Object.freeze([0.82, 2.86, 0.0]),
      Object.freeze([0.82, 2.78, 1.10]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_stagecoach_door_left',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.0, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 0.0, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.0, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_stagecoach_driver_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.55, z: -1.35 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.65, z: -1.55 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8, y: 1.55, z: -1.35 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_stagecoach_passenger_row',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 0.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.88, z: 0.45 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.75, y: 0.75, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_stagecoach_rear_trunk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.35 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.55 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_stagecoach_door_left', kind: 'door', socket: 'sock_stagecoach_door_left', at: Object.freeze([-0.88, 1.35, 0.0]) }),
    Object.freeze({ id: 'port_stagecoach_driver_helm', kind: 'helm', socket: 'sock_stagecoach_driver_seat', at: Object.freeze([0.0, 1.85, -1.65]) }),
    Object.freeze({ id: 'port_stagecoach_passenger_seat', kind: 'seat', socket: 'sock_stagecoach_passenger_row', at: Object.freeze([0.0, 1.05, 0.55]) }),
    Object.freeze({
      id: 'port_stagecoach_rear_trunk',
      kind: 'storage',
      socket: 'sock_stagecoach_rear_trunk',
      at: Object.freeze([0.0, 1.12, 1.68]),
      accepts: Object.freeze(['luggage', 'mail', 'supply']),
      slots: 6,
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2.25, 3.0, 5.5]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'trim_panel', kind: 'wall', at: Object.freeze([0, 0.75, 0]), yaw: 0, sizeM: Object.freeze([0.12, 1.95, 2.2]), options: Object.freeze(['oak_panel']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'coach_cabin', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 0.85, hz: 1.15, floorY: 0.75, ceiling: 1.95 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'cabin_center', kind: 'room', at: Object.freeze([0, 0.75, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'trim_panel', roomId: 'coach_cabin' }),
      ]),
    }),
    Object.freeze({ id: 'oak_panel', kind: 'wall', material: 'timber' }),
  ]),
});

function box(g, x0, y0, z0, x1, y1, z1, col, mat = 1) {
  g.box(
    Math.max(0, Math.min(DIM_X - 1, Math.round(x0))),
    Math.max(0, Math.min(DIM_Y - 1, Math.round(y0))),
    Math.max(0, Math.min(DIM_Z - 1, Math.round(z0))),
    Math.max(0, Math.min(DIM_X - 1, Math.round(x1))),
    Math.max(0, Math.min(DIM_Y - 1, Math.round(y1))),
    Math.max(0, Math.min(DIM_Z - 1, Math.round(z1))),
    col,
    mat,
  );
}

function drawWheel(g, cx, cy, cz, r, rimCol, woodCol, brassCol) {
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > r + 0.35 || d < r - 1.35) {
        if (d <= 2.1) g.set(cx, cy + dy, cz + dz, brassCol, 'brass');
        else if (d < r - 1.1 && (Math.abs(dy) <= 0.6 || Math.abs(dz) <= 0.6 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 0.7)) {
          g.set(cx, cy + dy, cz + dz, woodCol, 'timber');
        }
        continue;
      }
      g.set(cx, cy + dy, cz + dz, d > r - 0.55 ? rimCol : woodCol, d > r - 0.55 ? 'iron' : 'timber');
    }
  }
  box(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, brassCol, 'brass');
}

function buildStagecoachGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const oakDark = paint('timber', 0x4b2f1d);
  const oakMid = paint('timber', 0x73492a);
  const coachRed = paint('timber', 0x842921);
  const ironDark = paint('metal', 0x2c3138);
  const brass = paint('metal', 0xd1a447);
  const leather = paint('silk', 0x5c3c28);
  const stoneStep = paint('ashlar', 0x696d73);

  // Twin chassis longitudinal rails & cross bolsters
  box(g, 10, 7, 16, 12, 9, 72, oakDark, 'timber');
  box(g, 24, 7, 16, 26, 9, 72, oakDark, 'timber');
  for (const bz of [20, 32, 44, 56, 68]) {
    box(g, 8, 8, bz - 1, 28, 10, bz + 1, ironDark, 'iron');
  }
  // Forward draft tongue / pole reaching z = 2 (L ~ 5.375m)
  box(g, 17, 7, 2, 19, 9, 20, oakMid, 'timber');
  box(g, 16, 7, 2, 20, 9, 4, ironDark, 'iron');

  // Four spoked wheels are emitted as pivoted kinetic child sub-grids (zero duplicates).
  // Axles stop at inner wheel hub faces (x=4..31) & leaf springs
  box(g, 4, 7, 21, 31, 9, 23, ironDark, 'iron');
  box(g, 4, 9, 65, 31, 11, 67, ironDark, 'iron');
  box(g, 9, 9, 18, 11, 12, 26, ironDark, 'iron');
  box(g, 25, 9, 18, 27, 12, 26, ironDark, 'iron');
  box(g, 9, 11, 62, 11, 14, 70, ironDark, 'iron');
  box(g, 25, 11, 62, 27, 14, 70, ironDark, 'iron');

  // Hollow walkable stagecoach cabin (y = 12..44 => interior headroom ~ 1.95m)
  box(g, 5, 11, 26, 30, 12, 62, oakDark, 'timber'); // dry floor deck
  box(g, 5, 12, 26, 30, 24, 27, coachRed, 'timber'); // front wall lower
  box(g, 5, 24, 26, 30, 42, 27, oakMid, 'timber');   // front wall upper
  box(g, 5, 12, 61, 30, 42, 62, coachRed, 'timber'); // rear wall
  // Side lower panels with open doorway/window bays (x = 5..6 & 29..30)
  for (const sx of [5, 29]) {
    box(g, sx, 12, 26, sx + 1, 26, 38, coachRed, 'timber');
    box(g, sx, 12, 50, sx + 1, 26, 62, coachRed, 'timber');
    box(g, sx, 26, 26, sx + 1, 42, 31, oakDark, 'timber');
    box(g, sx, 26, 57, sx + 1, 42, 62, oakDark, 'timber');
    box(g, sx, 40, 26, sx + 1, 43, 62, oakDark, 'timber');
    // Iron boarding steps below doors
    box(g, sx === 5 ? 3 : 31, 6, 40, sx === 5 ? 5 : 33, 7, 48, stoneStep, 'stone');
  }
  // Double-row interior passenger benches facing each other
  box(g, 7, 13, 28, 28, 17, 36, leather, 'fabric');
  box(g, 7, 13, 52, 28, 17, 60, leather, 'fabric');

  // Roof deck, brass luggage rail & twin coach lamps
  box(g, 4, 43, 25, 31, 44, 63, oakDark, 'timber');
  box(g, 5, 44, 26, 30, 45, 27, brass, 'brass');
  box(g, 5, 44, 61, 30, 45, 62, brass, 'brass');
  box(g, 5, 44, 26, 6, 45, 62, brass, 'brass');
  box(g, 29, 44, 26, 30, 45, 62, brass, 'brass');
  // Front brass lamps
  box(g, 4, 34, 23, 6, 38, 25, brass, 'brass');
  box(g, 29, 34, 23, 31, 38, 25, brass, 'brass');

  // Elevated driver's box seat (front) & rear luggage trunk reaching z = 86
  box(g, 9, 25, 16, 27, 29, 26, leather, 'fabric');
  box(g, 9, 22, 12, 27, 25, 16, oakDark, 'timber');
  box(g, 8, 12, 64, 28, 24, 80, oakMid, 'timber');
  box(g, 8, 12, 64, 28, 14, 80, ironDark, 'iron');
  box(g, 8, 22, 64, 28, 24, 80, brass, 'brass');
  box(g, 11, 10, 78, 25, 12, 86, oakDark, 'timber'); // rear bumper / luggage rack

  return g;
}

function measureOcc(grid) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = grid;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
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

function shiftHandlePos(handle, dx, dy, dz) {
  if (dx === 0 && dy === 0 && dz === 0) return;
  const seen = new Set();
  for (const buf of handle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos || seen.has(pos)) continue;
    seen.add(pos);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  const b = handle.bounds;
  if (b?.min && b?.max) {
    b.min.x = +(b.min.x + dx).toFixed(4);
    b.min.y = +(b.min.y + dy).toFixed(4);
    b.min.z = +(b.min.z + dz).toFixed(4);
    b.max.x = +(b.max.x + dx).toFixed(4);
    b.max.y = +(b.max.y + dy).toFixed(4);
    b.max.z = +(b.max.z + dz).toFixed(4);
  }
}

function buildWheelSubGrid(cx, cy, cz, r) {
  const oakMid = paint('timber', 0x73492a);
  const ironDark = paint('metal', 0x2c3138);
  const brass = paint('metal', 0xd1a447);
  const ox = Math.max(0, cx - 1);
  const oy = Math.max(0, cy - r);
  const oz = Math.max(0, cz - r);
  const maxX = Math.min(DIM_X - 1, cx + 1);
  const maxY = Math.min(DIM_Y - 1, cy + r);
  const maxZ = Math.min(DIM_Z - 1, cz + r);
  const sub = new VoxelCraftGrid(maxX - ox + 1, maxY - oy + 1, maxZ - oz + 1, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'brass'],
  });
  const lcx = cx - ox;
  const lcy = cy - oy;
  const lcz = cz - oz;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > r + 0.35 || d < r - 1.35) {
        if (d <= 2.1) sub.set(lcx, lcy + dy, lcz + dz, brass, 'brass');
        else if (d < r - 1.1 && (Math.abs(dy) <= 0.6 || Math.abs(dz) <= 0.6 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 0.7)) {
          sub.set(lcx, lcy + dy, lcz + dz, oakMid, 'timber');
        }
        continue;
      }
      sub.set(lcx, lcy + dy, lcz + dz, d > r - 0.55 ? ironDark : oakMid, d > r - 0.55 ? 'iron' : 'timber');
    }
  }
  sub.box(
    Math.max(0, lcx - 1), Math.max(0, lcy - 1), Math.max(0, lcz - 1),
    Math.min(sub.dimX - 1, lcx + 1), Math.min(sub.dimY - 1, lcy + 1), Math.min(sub.dimZ - 1, lcz + 1),
    brass, 'brass'
  );
  return { sub, originCell: [ox, oy, oz], pivotCell: [cx + 0.5, cy + 0.5, cz + 0.5], bounds: measureOcc(sub) };
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const options =
    idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)
      ? idOrCtx
      : maybeCtx && typeof maybeCtx === 'object'
        ? maybeCtx
        : {};
  const g = buildStagecoachGrid();
  const staticBounds = measureOcc(g);
  const wheelSpecs = [
    { node: 'wheel_fl', ...buildWheelSubGrid(2, 8, 22, 8) },
    { node: 'wheel_fr', ...buildWheelSubGrid(33, 8, 22, 8) },
    { node: 'wheel_rl', ...buildWheelSubGrid(2, 10, 66, 10) },
    { node: 'wheel_rr', ...buildWheelSubGrid(33, 10, 66, 10) },
  ];
  let uMinX = staticBounds.minX, uMaxX = staticBounds.maxX;
  let uMinY = staticBounds.minY, uMaxY = staticBounds.maxY;
  let uMinZ = staticBounds.minZ, uMaxZ = staticBounds.maxZ;
  for (const w of wheelSpecs) {
    const [ox, oy, oz] = w.originCell;
    if (w.bounds.minX + ox < uMinX) uMinX = w.bounds.minX + ox;
    if (w.bounds.maxX + ox > uMaxX) uMaxX = w.bounds.maxX + ox;
    if (w.bounds.minY + oy < uMinY) uMinY = w.bounds.minY + oy;
    if (w.bounds.maxY + oy > uMaxY) uMaxY = w.bounds.maxY + oy;
    if (w.bounds.minZ + oz < uMinZ) uMinZ = w.bounds.minZ + oz;
    if (w.bounds.maxZ + oz > uMaxZ) uMaxZ = w.bounds.maxZ + oz;
  }
  const fullOff = [-((uMinX + uMaxX + 1) * 0.5) * VS, -(uMinY * VS), -((uMinZ + uMaxZ + 1) * 0.5) * VS];
  const staticOff = [-((staticBounds.minX + staticBounds.maxX + 1) * 0.5) * VS, -(staticBounds.minY * VS), -((staticBounds.minZ + staticBounds.maxZ + 1) * 0.5) * VS];
  options?.inspectGrid?.(g, 'root');
  const lodLevel = options.lodLevel ?? 0;
  const h = buildCraftAssetHandle(entryId, g, { lodLevel });
  shiftHandlePos(h, fullOff[0] - staticOff[0], fullOff[1] - staticOff[1], fullOff[2] - staticOff[2]);
  h.bounds = {
    min: { x: +(uMinX * VS + fullOff[0]).toFixed(4), y: +(uMinY * VS + fullOff[1]).toFixed(4), z: +(uMinZ * VS + fullOff[2]).toFixed(4) },
    max: { x: +((uMaxX + 1) * VS + fullOff[0]).toFixed(4), y: +((uMaxY + 1) * VS + fullOff[1]).toFixed(4), z: +((uMaxZ + 1) * VS + fullOff[2]).toFixed(4) },
  };
  h.object3D.bounds = h.bounds;
  if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
  const subHandles = [];
  const resolvedKineticParts = [];
  let extraVerts = 0, extraTris = 0, extraQuads = 0, extraVoxels = 0, extraDraws = 0;
  for (const w of wheelSpecs) {
    const pivot = [
      +(w.pivotCell[0] * VS + fullOff[0]).toFixed(4),
      +(w.pivotCell[1] * VS + fullOff[1]).toFixed(4),
      +(w.pivotCell[2] * VS + fullOff[2]).toFixed(4),
    ];
    options?.inspectGrid?.(w.sub, w.node, pivot);
    const subHandle = buildCraftAssetHandle(w.node, w.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenterCell = [
      (w.bounds.minX + w.bounds.maxX + 1) * 0.5,
      (w.bounds.minY + w.bounds.maxY + 1) * 0.5,
      (w.bounds.minZ + w.bounds.maxZ + 1) * 0.5,
    ];
    shiftHandlePos(
      subHandle,
      (subCenterCell[0] + w.originCell[0] - w.pivotCell[0]) * VS,
      (subCenterCell[1] + w.originCell[1] - w.pivotCell[1]) * VS,
      (subCenterCell[2] + w.originCell[2] - w.pivotCell[2]) * VS
    );
    h.object3D.children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: w.node,
      position: { x: pivot[0], y: pivot[1], z: pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: w.node, pivot: Object.freeze([...pivot]) },
    });
    subHandles.push(subHandle);
    extraVerts += subHandle.stats?.vertexCount || 0;
    extraTris += subHandle.stats?.triangleCount || 0;
    extraQuads += subHandle.stats?.quadCount || 0;
    extraVoxels += subHandle.stats?.solidVoxels || 0;
    extraDraws += subHandle.stats?.drawCalls || 0;
    resolvedKineticParts.push(Object.freeze({
      id: w.node,
      node: w.node,
      kind: 'wheel',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: 6.2832,
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([...pivot]),
    }));
  }
  if (h.stats) {
    h.stats = {
      ...h.stats,
      vertexCount: (h.stats.vertexCount || 0) + extraVerts,
      triangleCount: (h.stats.triangleCount || 0) + extraTris,
      quadCount: (h.stats.quadCount || 0) + extraQuads,
      solidVoxels: (h.stats.solidVoxels || 0) + extraVoxels,
      drawCalls: (h.stats.drawCalls || 0) + extraDraws,
    };
  }
  const baseDispose = h.dispose?.bind(h);
  h.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose?.();
  };
  h.entryId = entryId;
  h.spec = spec;
  h.kineticParts = Object.freeze(resolvedKineticParts);
  h.fluidContainers = fluidContainers;
  h.clothParts = clothParts;
  h.riggingLines = riggingLines;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.groundOffsetY = 0;
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  kineticParts,
  fluidContainers,
  clothParts,
  riggingLines,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_double_row_stagecoach', 'land_carriage'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
