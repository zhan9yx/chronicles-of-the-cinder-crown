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
  Object.freeze({ id: 'wheel_fl', node: 'wheel_fl', kind: 'wheel', axis: 'x', pivot: Object.freeze([-0.94, 0.50, -1.35]) }),
  Object.freeze({ id: 'wheel_fr', node: 'wheel_fr', kind: 'wheel', axis: 'x', pivot: Object.freeze([0.94, 0.50, -1.35]) }),
  Object.freeze({ id: 'wheel_rl', node: 'wheel_rl', kind: 'wheel', axis: 'x', pivot: Object.freeze([-0.94, 0.62, 1.35]) }),
  Object.freeze({ id: 'wheel_rr', node: 'wheel_rr', kind: 'wheel', axis: 'x', pivot: Object.freeze([0.94, 0.62, 1.35]) }),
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

  // Four spoked wheels grounded at y = 0
  drawWheel(g, 2, 8, 22, 8, ironDark, oakMid, brass);
  drawWheel(g, 33, 8, 22, 8, ironDark, oakMid, brass);
  drawWheel(g, 2, 10, 66, 10, ironDark, oakMid, brass);
  drawWheel(g, 33, 10, 66, 10, ironDark, oakMid, brass);

  // Axles & leaf springs
  box(g, 2, 7, 21, 33, 9, 23, ironDark, 'iron');
  box(g, 2, 9, 65, 33, 11, 67, ironDark, 'iron');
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

export function build(idOrCtx = {}, maybeCtx = {}) {
  const options =
    idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)
      ? idOrCtx
      : maybeCtx && typeof maybeCtx === 'object'
        ? maybeCtx
        : {};
  const g = buildStagecoachGrid();
  options?.inspectGrid?.(g, 'root');
  const h = buildCraftAssetHandle(entryId, g, { lodLevel: options.lodLevel ?? 0 });
  h.entryId = entryId;
  h.spec = spec;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.clothParts = clothParts;
  h.riggingLines = riggingLines;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.groundOffsetY = 0;
  return h;
}

export function buildVisual(options = {}) {
  return build(options);
}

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
