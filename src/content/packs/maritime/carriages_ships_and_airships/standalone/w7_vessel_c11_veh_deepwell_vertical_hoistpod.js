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
  // Fore stabilizer guide boom: 4.5m long (z: 72 vox), 3.5m wide (x: 56 vox), 3.75m tall (y: 60 vox)
  // Spans z = -6.50..-2.00m at offset [0, 0, -4.25], meeting mid cabin flush with zero air gap.
  const g = makeGrid(56, 60, 72);
  const cx = 28;
  const iron = paint('metal', P.metalDark);
  const timber = paint('timber', P.woodDark);
  const brass = paint('metal', P.metalAccent);

  // Inner steel coupling yoke bolted flush against mid cabin buffer base & corner stanchions (z = 66..71)
  g.box(cx - 26, 0, 66, cx + 26, 4, 71, iron, 'iron');
  g.box(cx - 24, 4, 67, cx - 20, 50, 71, iron, 'iron');
  g.box(cx + 20, 4, 67, cx + 24, 50, 71, iron, 'iron');
  g.box(cx - 26, 48, 66, cx + 26, 52, 71, iron, 'iron');
  // Grounded forward skid/shoe tie under cross brace so bow shares y = 0 datum with mid
  g.box(cx - 18, 0, 34, cx + 18, 4, 42, iron, 'iron');
  g.box(cx - 16, 4, 36, cx - 12, 12, 40, iron, 'iron');
  g.box(cx + 12, 4, 36, cx + 16, 12, 40, iron, 'iron');

  // Truss boom rails converging continuously from coupling yoke corner posts to forward guide shoe
  strand(g, [[cx - 22, 4, 70], [cx - 4, 20, 4]], iron, 1.8, 'iron');
  strand(g, [[cx + 22, 4, 70], [cx + 4, 20, 4]], iron, 1.8, 'iron');
  strand(g, [[cx - 22, 48, 70], [cx - 4, 28, 4]], timber, 1.6, 'timber');
  strand(g, [[cx + 22, 48, 70], [cx + 4, 28, 4]], timber, 1.6, 'timber');
  // Secondary diagonal mid-tension struts
  strand(g, [[cx - 22, 26, 70], [cx - 14, 13, 38]], iron, 1.2, 'iron');
  strand(g, [[cx + 22, 26, 70], [cx + 14, 13, 38]], iron, 1.2, 'iron');
  // Forward bumper guide wheel & brass hub
  g.box(cx - 8, 16, 0, cx + 8, 32, 8, iron, 'iron');
  g.box(cx - 10, 20, 2, cx + 10, 28, 6, brass, 'brass');
  g.box(cx - 2, 32, 2, cx + 2, 36, 6, brass, 'brass');
  // Cross brace timber plank
  g.box(cx - 18, 12, 34, cx + 18, 15, 42, timber, 'timber');
  g.box(cx - 12, 36, 36, cx + 12, 39, 40, iron, 'iron');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // Central octagonal ironbound hoist cabin with steel outrigger drogue davits & pennant staff
  // 5.0m long (z: 80 vox), 4.75m wide (x: 76 vox to reach x = +-2.2m drogue anchors), 5.125m tall (y: 82 vox)
  const g = makeGrid(76, 82, 80);
  const cx = 38;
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
  // Symmetrical ironbound corner stanchions (headroom floor y=8 -> ceiling y=48 => 2.50m >= 2.2m)
  for (const [sx0, sx1, sz0, sz1] of [
    [-24, -20, -28, -24],
    [20, 24, -28, -24],
    [-24, -20, 24, 28],
    [20, 24, 24, 28],
  ]) {
    g.box(cx + sx0, 8, cz + sz0, cx + sx1, 52, cz + sz1, iron, 'iron');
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

  // Brass rear signal-pennant staff & stay extending to crown_signal_pennant at [0, 4.9, 1.6] (cz + 26, y = 78)
  g.box(cx - 1, 74, cz + 10, cx + 1, 76, cz + 27, brass, 'brass');
  g.box(cx - 1, 71, cz + 25, cx + 1, 81, cz + 27, brass, 'brass');
  strand(g, [[cx, 56, cz + 26], [cx, 75, cz + 26]], iron, 0.9, 'iron');

  // Port & starboard steel outrigger davit/bracket arms reaching exact drogue anchors at x = +-2.2m (+-35 vox)
  for (const side of [-1, 1]) {
    const xInner = cx + side * 24;
    const xOuter = cx + side * 35;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);
    // Longitudinal spreader rail holding top_edge of stabilizer drogue at y = 54..55 (~3.4m)
    g.box(cx + side * 34 - 1, 53, cz - 19, cx + side * 34 + 1, 55, cz + 19, iron, 'iron');
    g.box(cx + side * 34 - 1, 53, cz - 20, cx + side * 34 + 1, 55, cz - 18, brass, 'brass');
    g.box(cx + side * 34 - 1, 53, cz + 18, cx + side * 34 + 1, 55, cz + 20, brass, 'brass');
    // Three upper horizontal steel davit arms from cabin roof/cornice out to spreader rail
    for (const dz of [-16, 0, 16]) {
      g.box(x0, 52, cz + dz - 1, x1, 55, cz + dz + 1, iron, 'iron');
    }
    // Lower mid-cage guide bracket arms stabilizing drogue center at y = 25..27 (~1.65m)
    for (const dz of [-16, 16]) {
      strand(g, [[cx + side * 22, 34, cz + dz], [cx + side * 35, 53, cz + dz]], iron, 1.0, 'iron');
    }
    g.box(x0, 25, cz - 2, x1, 27, cz + 2, iron, 'iron');
    g.box(cx + side * 34 - 1, 24, cz - 3, cx + side * 34 + 1, 28, cz + 3, brass, 'brass');
    strand(g, [[cx + side * 25, 4, cz], [cx + side * 35, 25, cz]], iron, 1.0, 'iron');
  }

  // Interior hoist brake lever console
  g.box(cx - 18, 8, cz - 6, cx - 12, 24, cz + 6, iron, 'iron');
  g.box(cx - 16, 24, cz - 2, cx - 14, 30, cz + 2, P.trimGold, 'brass');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // Aft stabilizer guide boom: 4.5m long (z: 72 vox), 3.5m wide (x: 56 vox), 3.75m tall (y: 60 vox)
  // Spans z = +2.00..+6.50m at offset [0, 0, +4.25], meeting mid cabin flush with zero air gap.
  const g = makeGrid(56, 60, 72);
  const cx = 28;
  const iron = paint('metal', P.metalDark);
  const timber = paint('timber', P.woodDark);
  const brass = paint('metal', P.metalAccent);

  // Inner steel coupling yoke bolted flush against mid cabin buffer base & corner stanchions (z = 0..5)
  g.box(cx - 26, 0, 0, cx + 26, 4, 5, iron, 'iron');
  g.box(cx - 24, 4, 0, cx - 20, 50, 4, iron, 'iron');
  g.box(cx + 20, 4, 0, cx + 24, 50, 4, iron, 'iron');
  g.box(cx - 26, 48, 0, cx + 26, 52, 5, iron, 'iron');
  // Grounded aft skid/shoe tie under cross brace so stern shares y = 0 datum with mid
  g.box(cx - 18, 0, 30, cx + 18, 4, 38, iron, 'iron');
  g.box(cx - 16, 4, 32, cx - 12, 12, 36, iron, 'iron');
  g.box(cx + 12, 4, 32, cx + 16, 12, 36, iron, 'iron');

  strand(g, [[cx - 22, 4, 1], [cx - 4, 20, 67]], iron, 1.8, 'iron');
  strand(g, [[cx + 22, 4, 1], [cx + 4, 20, 67]], iron, 1.8, 'iron');
  strand(g, [[cx - 22, 48, 1], [cx - 4, 28, 67]], timber, 1.6, 'timber');
  strand(g, [[cx + 22, 48, 1], [cx + 4, 28, 67]], timber, 1.6, 'timber');
  strand(g, [[cx - 22, 26, 1], [cx - 14, 13, 34]], iron, 1.2, 'iron');
  strand(g, [[cx + 22, 26, 1], [cx + 14, 13, 34]], iron, 1.2, 'iron');
  // Aft counterweight bumper shoe
  g.box(cx - 8, 16, 63, cx + 8, 32, 71, iron, 'iron');
  g.box(cx - 10, 20, 65, cx + 10, 28, 69, brass, 'brass');
  g.box(cx - 2, 32, 65, cx + 2, 36, 69, brass, 'brass');
  g.box(cx - 18, 12, 30, cx + 18, 15, 38, timber, 'timber');
  g.box(cx - 12, 36, 32, cx + 12, 39, 36, iron, 'iron');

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
    kind: 'drogue',
    position: Object.freeze([-2.2, 2.5, 0]),
    size: Object.freeze([2.4, 1.8]),
    rotation: Object.freeze([-1.570796, 1.490796, 1.570796]),
    tint: P.envA,
    pin: 'top',
    amplitude: 0.08,
    phase: 0,
  }),
  Object.freeze({
    id: 'starboard_stabilizer_drogue',
    kind: 'drogue',
    position: Object.freeze([2.2, 2.5, 0]),
    size: Object.freeze([2.4, 1.8]),
    rotation: Object.freeze([1.570796, 1.490796, -1.570796]),
    tint: P.envB,
    pin: 'top',
    amplitude: 0.08,
    phase: 0.85,
  }),
  Object.freeze({
    id: 'crown_signal_pennant',
    kind: 'pennant',
    position: Object.freeze([0, 4.9, 1.6]),
    size: Object.freeze([1.8, 0.9]),
    rotation: Object.freeze([0, 1.570796, 0]),
    tint: P.bannerRed,
    pin: 'left',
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

function __origBuildW13(idOrOpts = {}, maybeCtx) {
  const options = typeof idOrOpts === 'object' && idOrOpts !== null
    ? idOrOpts
    : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const bow = buildBow(options);
  const mid = buildMid(options);
  const stern = buildStern(options);
  const handle = combineParts([
    { handle: bow, offset: [0, 0, -4.25] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 4.25] },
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_deepwell_vertical_hoistpod', 'sky_airship_transit'); }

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
