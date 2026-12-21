/**
 * Standalone Vessel -- c11_veh_deepwell_vertical_hoistpod (Deep-Shaft Vertical Hoist Cabin)
 * Wave S2W7-P2-01 (V-AIR, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 13.0m (segmented fore guide boom 4.0m / mid cabin 5.0m / aft guide boom 4.0m),
 * beam = 4.25m, H = 5.0m.
 * Walkable octagonal oak hoist cabin: floor y = 0.50m, roof underside y = 3.00m (headroom 2.50m).
 * Dry hollow sump/ballast shell (fluidContainers closedShell: true, initialMass: 0).
 * Pure-data XPBD stabilizer wind-drogues (clothParts) + riggingLines + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_deepwell_vertical_hoistpod';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'fabric', 'stone']);

const P = Object.freeze({
  cradleWood: 0x3f2d21,
  woodDark: 0x4a2e1b,
  woodMid: 0x6b4226,
  woodWarm: 0x855231,
  metalDark: 0x1e293b,
  metalAccent: 0xd97706,
  envA: 0x78350f,
  envB: 0x92400e,
  trimGold: 0xfacc15,
  bannerRed: 0xdc2626,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  // Fore stabilizer guide boom: 4.0m long (z: 64 vox), 3.0m wide (x: 48 vox), 3.5m tall (y: 56 vox)
  const g = makeGrid(48, 56, 64);
  const cx = 24;
  const iron = paint('metal', P.metalDark);
  const timber = paint('timber', P.woodDark);
  const brass = paint('metal', P.metalAccent);

  // Truss boom rails converging to forward guide shoe
  strand(g, [[cx - 18, 12, 62], [cx - 4, 20, 4]], iron, 1.8, 'iron');
  strand(g, [[cx + 18, 12, 62], [cx + 4, 20, 4]], iron, 1.8, 'iron');
  strand(g, [[cx - 16, 44, 62], [cx - 4, 26, 4]], timber, 1.5, 'timber');
  strand(g, [[cx + 16, 44, 62], [cx + 4, 26, 4]], timber, 1.5, 'timber');
  // Forward bumper guide wheel & brass hub
  g.box(cx - 8, 16, 0, cx + 8, 30, 8, iron, 'iron');
  g.box(cx - 10, 20, 2, cx + 10, 26, 6, brass, 'brass');
  // Cross brace timber plank
  g.box(cx - 16, 12, 34, cx + 16, 15, 42, timber, 'timber');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // Central octagonal ironbound hoist cabin: 5.0m long (z: 80 vox), 4.25m wide (x: 68 vox), 5.0m tall (y: 80 vox)
  const g = makeGrid(68, 80, 80);
  const cx = 34;
  const cz = 40;
  const timber = paint('timber', P.woodMid);
  const darkTimber = paint('timber', P.woodDark);
  const iron = paint('metal', P.metalDark);
  const brass = paint('metal', P.metalAccent);

  // Shock-absorbing buffer base & dry sump shell
  g.box(cx - 28, 0, cz - 32, cx + 28, 4, cz + 32, iron, 'iron');
  g.box(cx - 26, 4, cz - 30, cx + 26, 7, cz + 30, darkTimber, 'timber');
  // Walkable oak cabin floor at y = 8 (0.50m)
  g.box(cx - 24, 7, cz - 28, cx + 24, 8, cz + 28, timber, 'timber');
  // Ironbound corner stanchions (headroom floor y=8 -> ceiling y=48 => 2.50m >= 2.2m)
  for (const [sx, sz] of [[-24, -28], [22, -28], [-24, 24], [22, 24]]) {
    g.box(cx + sx, 8, cz + sz, cx + sx + 4, 52, cz + sz + 4, iron, 'iron');
  }
  // Low protective wainscot rails on fore/aft ends & open side doors
  g.box(cx - 24, 8, cz - 28, cx + 24, 24, cz - 25, darkTimber, 'timber');
  g.box(cx - 24, 8, cz + 25, cx + 24, 24, cz + 28, darkTimber, 'timber');
  // Upper brass tie-ring cornice
  g.box(cx - 26, 48, cz - 30, cx + 26, 52, cz + 30, iron, 'iron');
  g.clearBox(cx - 20, 48, cz - 24, cx + 20, 52, cz + 24);
  // Roof canopy beam grid
  g.box(cx - 28, 52, cz - 32, cx + 28, 56, cz + 32, darkTimber, 'timber');
  g.box(cx - 6, 56, cz - 8, cx + 6, 76, cz + 8, iron, 'iron');
  // Overhead biting gear-crown assembly
  g.box(cx - 18, 66, cz - 14, cx + 18, 72, cz + 14, brass, 'brass');
  g.box(cx - 12, 72, cz - 10, cx + 12, 78, cz + 10, P.trimGold, 'brass');
  // Interior hoist brake lever console
  g.box(cx - 18, 8, cz - 6, cx - 12, 24, cz + 6, iron, 'iron');
  g.box(cx - 16, 24, cz - 2, cx - 14, 30, cz + 2, P.trimGold, 'brass');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // Aft stabilizer guide boom: 4.0m long (z: 64 vox), 3.0m wide (x: 48 vox), 3.5m tall (y: 56 vox)
  const g = makeGrid(48, 56, 64);
  const cx = 24;
  const iron = paint('metal', P.metalDark);
  const timber = paint('timber', P.woodDark);
  const brass = paint('metal', P.metalAccent);

  strand(g, [[cx - 18, 12, 2], [cx - 4, 20, 60]], iron, 1.8, 'iron');
  strand(g, [[cx + 18, 12, 2], [cx + 4, 20, 60]], iron, 1.8, 'iron');
  strand(g, [[cx - 16, 44, 2], [cx - 4, 26, 60]], timber, 1.5, 'timber');
  strand(g, [[cx + 16, 44, 2], [cx + 4, 26, 60]], timber, 1.5, 'timber');
  // Aft counterweight bumper shoe
  g.box(cx - 8, 16, 56, cx + 8, 30, 63, iron, 'iron');
  g.box(cx - 10, 20, 58, cx + 10, 26, 62, brass, 'brass');
  g.box(cx - 16, 12, 22, cx + 16, 15, 30, timber, 'timber');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${entryId}_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Deep-Shaft Vertical Hoist Cabin',
  category: 'vessel',
  classCode: 'V-AIR',
  targetLengthM: 13.0,
  targetBeamM: 4.25,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Ironbound octagonal oak hoist cabin with shock-absorbing base, fore/aft shaft guide booms, and overhead biting gear crown.',
  tags: Object.freeze(['c11', 'vessel', 'vertical_hoist', 'mine_elevator', 'transit', 'dry_hull']),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'hoistpod_dry_sump',
    closedShell: true,
    initialMass: 0,
    capacityL: 1200,
    spillRimY: 0.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 0.5, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'port_stabilizer_drogue',
    position: Object.freeze([-2.2, 2.5, 0]),
    size: Object.freeze([0.1, 1.8, 2.4]),
    rotation: Object.freeze([0, 0, 0.08]),
    tint: P.envA,
    pin: 'top_edge',
    amplitude: 0.08,
    phase: 0,
  }),
  Object.freeze({
    id: 'starboard_stabilizer_drogue',
    position: Object.freeze([2.2, 2.5, 0]),
    size: Object.freeze([0.1, 1.8, 2.4]),
    rotation: Object.freeze([0, 0, -0.08]),
    tint: P.envB,
    pin: 'top_edge',
    amplitude: 0.08,
    phase: 0.85,
  }),
  Object.freeze({
    id: 'crown_signal_pennant',
    position: Object.freeze([0, 4.9, 1.6]),
    size: Object.freeze([0.08, 0.9, 1.8]),
    rotation: Object.freeze([0, 0, 0]),
    tint: P.bannerRed,
    pin: 'leading_edge',
    amplitude: 0.14,
    phase: 1.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'fore_hoist_stay', from: Object.freeze([0, 4.7, 0]), to: Object.freeze([0, 1.6, -6.2]), radiusM: 0.032, material: 'iron_cable' }),
  Object.freeze({ id: 'aft_hoist_stay', from: Object.freeze([0, 4.7, 0]), to: Object.freeze([0, 1.6, 6.2]), radiusM: 0.032, material: 'iron_cable' }),
  Object.freeze({ id: 'port_guide_cable', from: Object.freeze([-1.6, 4.5, 0]), to: Object.freeze([-1.6, 0.5, 0]), radiusM: 0.03, material: 'iron_cable' }),
  Object.freeze({ id: 'starboard_guide_cable', from: Object.freeze([1.6, 4.5, 0]), to: Object.freeze([1.6, 0.5, 0]), radiusM: 0.03, material: 'iron_cable' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 44,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.65,
  rudderTorqueNm: 11000,
  maxHullSpeedMps: 11.5,
  draftM: 0.0,
  displacementTons: 4.5,
  propulsionMode: 'vertical_hoist_sail_pod',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [4.25, 5.0, 5.0], options: ['primary_plan'] },
    { id: 'gate', kind: 'door', at: [1.5, 0.5, 0], yaw: Math.PI / 2, sizeM: [1.4, 2.2, 0.25], options: ['iron_gate'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'hoist_cabin', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 1.5, hz: 1.75, floorY: 0.5, ceiling: 2.5 },
      ],
      connectors: [],
      targets: [{ id: 'hoist_console_focus', kind: 'room', at: [-0.8, 0.5, 0] }],
      parts: [{ id: 'gate', roomId: 'hoist_cabin' }],
    },
    { id: 'iron_gate', kind: 'door', frame: 'iron', sizeM: [1.2, 2.0, 0.2] },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hoist_brake_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0.5, z: 0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 1.5, z: 0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.1, y: 0.5, z: 0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_side_boarding_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0.5, z: 0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 1.3, z: 0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.5, z: 0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_hoist_crate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 1.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0.3 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_overhead_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.8, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -0.3 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_passenger_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -0.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: -1.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -0.3 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'hoist_brake_control', kind: 'control', socket: 'sock_hoist_brake_control', at: Object.freeze([-0.95, 1.5, 0]) }),
    Object.freeze({ id: 'side_boarding_door', kind: 'door', socket: 'sock_side_boarding_door', at: Object.freeze([1.5, 1.3, 0]) }),
    Object.freeze({ id: 'hoist_crate', kind: 'storage', socket: 'sock_hoist_crate', at: Object.freeze([0, 1.0, 1.2]), accepts: Object.freeze(['tool', 'ore']), slots: 6 }),
    Object.freeze({ id: 'overhead_lantern', kind: 'light', socket: 'sock_overhead_lantern', at: Object.freeze([0, 2.8, 0]) }),
    Object.freeze({ id: 'passenger_bench', kind: 'passenger', socket: 'sock_passenger_bench', at: Object.freeze([0, 0.9, -1.1]) }),
  ]),
});

function combineParts(parts) {
  const buffers = [];
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    const [ox, oy, oz] = p.offset;
    solidVoxels += p.handle.stats?.solidVoxels || 0;
    const pBufs = p.handle.object3D?.buffers ?? p.handle.buffers ?? (p.handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
    for (const b of pBufs) {
      if (b?.positions) {
        const pos = new Float32Array(b.positions.length);
        for (let i = 0; i < b.positions.length; i += 3) {
          const x = b.positions[i] + ox;
          const y = b.positions[i + 1] + oy;
          const z = b.positions[i + 2] + oz;
          pos[i] = x;
          pos[i + 1] = y;
          pos[i + 2] = z;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
        vertexCount += pos.length / 3;
        triangleCount += b.indices ? Math.floor(b.indices.length / 3) : Math.floor(pos.length / 9);
        buffers.push({ ...b, positions: pos });
      } else {
        buffers.push(b);
      }
    }
  }
  const bounds = {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
  const stats = Object.freeze({ vertexCount, triangleCount, solidVoxels, partCount: parts.length, voxelSizeMeters: VS });
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    buffers,
    children: [],
    bounds,
    stats,
    userData: { assetId: entryId, bounds },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
    },
  };
  return {
    id: entryId,
    assetId: entryId,
    entryId,
    bounds,
    stats,
    object3D,
    buffers,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      for (const p of parts) p.handle.dispose?.();
    },
  };
}

export function build(idOrOpts = {}, maybeCtx) {
  const options = typeof idOrOpts === 'object' && idOrOpts !== null
    ? idOrOpts
    : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const bow = buildBow(options);
  const mid = buildMid(options);
  const stern = buildStern(options);
  const handle = combineParts([
    { handle: bow, offset: [0, 0, -4.5] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 4.5] },
  ]);
  handle.spec = spec;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.windPropulsion = windPropulsion;
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  roomKit,
  fluidContainers,
  clothParts,
  riggingLines,
  windPropulsion,
  kineticParts,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
