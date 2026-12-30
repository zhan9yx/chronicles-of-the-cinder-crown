/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_highalt_sounding_aerostat.js
 * Phase 2 Unlocked Vessel (V-AIR): `c11_veh_highalt_sounding_aerostat` (高空测候浮艇 / High-Altitude Sounding Aerostat).
 * Segmented 2-node keel & walkable gondola assembly at VS = 0.0625m (zero `three` imports):
 * L = 18.0m (target 12-36m), gondola cabin headroom >= 2.3m.
 * 100% dry hollow hull/gondola with `fluidContainers`, pure-data XPBD envelope/sail `clothParts`
 * and `riggingLines`, physical `windPropulsion`, `roomKit`, `interactionSockets`, and v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_highalt_sounding_aerostat';

const VS = 0.0625;
const SEG_X = 72;  // 4.50m
const SEG_Y = 96;  // 6.00m
const SEG_Z = 144; // 9.00m x 2 = 18.00m total length

export const spec = Object.freeze({
  id: entryId,
  name: '高空测候浮艇',
  nameZh: '高空测候浮艇',
  nameEn: 'High-Altitude Sounding Aerostat',
  category: 'airship',
  tier: 'V-AIR',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryHull: true,
  headroomM: 2.35,
  nominalLengthM: 18.0,
  nominalWidthM: 4.5,
  nominalHeightM: 11.2,
  segments: Object.freeze(['fore', 'aft']),
  tags: Object.freeze(['airship', 'aerostat', 'sounding', 'wind', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 195,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.64,
  rudderTorqueNm: 42000,
  maxHullSpeedMps: 11.5,
  draftM: 0.0,
  displacementTons: 4.8,
  propulsionMode: 'aerostat_wind_vane',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'aft_wind_rudder', node: 'aft_wind_rudder', kind: 'rudder', mode: 'actuator', travel: 'rotate', amplitude: 0.6109, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0.0313, 4.8125, 8.875]) }),
  Object.freeze({ id: 'sounding_winch_drum', node: 'sounding_winch_drum', kind: 'winch', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0.0313, 1.125, 2.1563]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'aerostat_ballast_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 1200,
    spillRimY: 0.9,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'aerostat_ballast_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.9, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'aerostat_main_envelope',
    kind: 'balloon_envelope',
    material: 'fabric',
    color: 0xd9d2c0,
    anchors: Object.freeze([
      Object.freeze([0.0, 5.4, -8.8]),
      Object.freeze([0.0, 5.4, 8.8]),
      Object.freeze([-2.8, 7.6, 0.0]),
      Object.freeze([2.8, 7.6, 0.0]),
    ]),
    thicknessM: 0.025,
    windResponse: 0.45,
  }),
  Object.freeze({
    id: 'aerostat_dorsal_vane',
    kind: 'fin_sail',
    material: 'fabric',
    color: 0xb85239,
    anchors: Object.freeze([
      Object.freeze([0.0, 8.2, 5.0]),
      Object.freeze([0.0, 10.6, 7.8]),
      Object.freeze([0.0, 6.2, 8.6]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.72,
  }),
  Object.freeze({
    id: 'aerostat_stabilizer_port',
    kind: 'fin_sail',
    material: 'fabric',
    color: 0xb85239,
    anchors: Object.freeze([
      Object.freeze([-1.6, 5.2, 4.6]),
      Object.freeze([-3.8, 5.2, 7.6]),
      Object.freeze([-1.6, 5.2, 8.2]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.70,
  }),
  Object.freeze({
    id: 'aerostat_stabilizer_stbd',
    kind: 'fin_sail',
    material: 'fabric',
    color: 0xb85239,
    anchors: Object.freeze([
      Object.freeze([1.6, 5.2, 4.6]),
      Object.freeze([3.8, 5.2, 7.6]),
      Object.freeze([1.6, 5.2, 8.2]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.70,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'aero_suspend_fl',
    material: 'iron',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-1.2, 2.8, -2.5]),
      Object.freeze([-2.2, 6.2, -3.5]),
    ]),
  }),
  Object.freeze({
    id: 'aero_suspend_fr',
    material: 'iron',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([1.2, 2.8, -2.5]),
      Object.freeze([2.2, 6.2, -3.5]),
    ]),
  }),
  Object.freeze({
    id: 'aero_suspend_rl',
    material: 'iron',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-1.2, 2.8, 2.5]),
      Object.freeze([-2.2, 6.2, 3.5]),
    ]),
  }),
  Object.freeze({
    id: 'aero_suspend_rr',
    material: 'iron',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([1.2, 2.8, 2.5]),
      Object.freeze([2.2, 6.2, 3.5]),
    ]),
  }),
  Object.freeze({
    id: 'aero_sounding_tether',
    material: 'fabric',
    radiusM: 0.015,
    points: Object.freeze([
      Object.freeze([0.0, 1.4, 2.2]),
      Object.freeze([0.0, 0.2, 2.2]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_aero_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: -2.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: -2.6 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: -1.6 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_aero_winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 1.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 2.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.65, z: 1.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_aero_ballast_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0.65, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.65, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.65, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_aero_barometer_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0.65, z: -0.5 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.65, z: -0.5 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.65, z: -0.5 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_aero_helm', kind: 'helm', socket: 'sock_aero_helm', at: Object.freeze([0.0, 1.45, -2.85]) }),
    Object.freeze({ id: 'port_aero_winch', kind: 'control', socket: 'sock_aero_winch', at: Object.freeze([0.0, 1.4, 2.2]) }),
    Object.freeze({
      id: 'port_aero_ballast_storage',
      kind: 'storage',
      socket: 'sock_aero_ballast_storage',
      at: Object.freeze([-1.1, 1.0, 0.0]),
      accepts: Object.freeze(['ballast', 'instrument', 'supply']),
      slots: 8,
    }),
    Object.freeze({
      id: 'port_aero_barometer_display',
      kind: 'display',
      socket: 'sock_aero_barometer_display',
      at: Object.freeze([1.1, 1.5, -0.5]),
      accepts: Object.freeze(['instrument', 'chart']),
      clearanceM: Object.freeze([0.45, 0.45, 0.3]),
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.5, 6.0, 18.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'cabin_bulkhead', kind: 'wall', at: Object.freeze([0, 0.65, 0]), yaw: 0, sizeM: Object.freeze([0.2, 2.35, 6.0]), options: Object.freeze(['brass_frame']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'gondola_deck', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.45, hz: 3.4, floorY: 0.65, ceiling: 3.0 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'instrument_bench', kind: 'room', at: Object.freeze([0, 0.65, -0.5]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'cabin_bulkhead', roomId: 'gondola_deck' }),
      ]),
    }),
    Object.freeze({ id: 'brass_frame', kind: 'wall', material: 'brass' }),
  ]),
});

function buildAerostatSegment(segName, options = {}, offset = [0, 0, 0]) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'brass', 'fabric', 'silk'],
  });
  const oakDark = paint('timber', 0x4b311f);
  const spruce = paint('timber', 0x9c7a4d);
  const iron = paint('metal', 0x3b424a);
  const brass = paint('metal', 0xd6ae4c);
  const cx = Math.floor(SEG_X * 0.5);

  // Rigid overhead truss keel spine spanning full 18.0m
  g.box(cx - 2, 74, 0, cx + 2, 78, SEG_Z - 1, iron, 'iron');
  g.box(cx - 3, 78, 0, cx + 3, 81, SEG_Z - 1, brass, 'brass');

  // Walkable hollow sounding gondola cabin (y = 8..48 => interior headroom >= 2.35m)
  const gStart = segName === 'fore' ? 76 : 0;
  const gEnd = segName === 'fore' ? SEG_Z - 1 : 68;
  g.box(cx - 24, 6, gStart, cx + 24, 10, gEnd, oakDark, 'timber'); // dry floor deck
  g.box(cx - 24, 10, gStart, cx - 21, 46, gEnd, spruce, 'timber'); // port wall
  g.box(cx + 21, 10, gStart, cx + 24, 46, gEnd, spruce, 'timber'); // stbd wall
  g.box(cx - 24, 46, gStart, cx + 24, 49, gEnd, oakDark, 'timber'); // gondola roof deck

  // Vertical & diagonal brass/iron ribs connecting gondola roof solidly to overhead keel spine
  for (let rz = gStart + 12; rz <= gEnd - 8; rz += 24) {
    g.box(cx - 22, 48, rz, cx - 20, 74, rz + 2, iron, 'iron');
    g.box(cx + 20, 48, rz, cx + 22, 74, rz + 2, iron, 'iron');
    g.box(cx - 22, 72, rz, cx + 22, 75, rz + 2, brass, 'brass');
    strand(g, [[cx - 21, 48, rz + 1], [cx - 2, 76, rz + 1]], iron, 1.0, 'iron');
    strand(g, [[cx + 21, 48, rz + 1], [cx + 2, 76, rz + 1]], iron, 1.0, 'iron');
  }

  // Grounded landing skids (y = 0..6)
  g.box(cx - 20, 0, gStart + 6, cx - 16, 6, gEnd - 6, oakDark, 'timber');
  g.box(cx + 16, 0, gStart + 6, cx + 20, 6, gEnd - 6, oakDark, 'timber');

  if (segName === 'fore') {
    // Nose cone collar at z = 0..10 & diagonal bracing back to front cabin bulkhead
    g.box(cx - 6, 70, 0, cx + 6, 86, 10, brass, 'brass');
    g.box(cx - 24, 10, gStart, cx + 24, 46, gStart + 3, oakDark, 'timber');
    strand(g, [[cx, 44, gStart + 2], [cx, 76, 12]], iron, 1.4, 'iron');
    // Helm pedestal & brass binnacle
    g.box(cx - 4, 11, gStart + 14, cx + 4, 24, gStart + 20, brass, 'brass');
  } else {
    // Rear cabin bulkhead & tail rudder post braced into cabin frame; sounding_winch_drum and aft_wind_rudder are pivoted child sub-grids.
    g.box(cx - 24, 10, gEnd - 3, cx + 24, 46, gEnd, oakDark, 'timber');
    g.box(cx - 6, 11, 28, cx + 6, 22, 40, iron, 'iron');
    g.box(cx - 4, 62, 132, cx + 4, 92, 141, brass, 'brass');
    strand(g, [[cx, 44, gEnd - 2], [cx, 74, 134]], iron, 1.4, 'iron');
    strand(g, [[cx, 12, gEnd - 2], [cx, 64, 134]], iron, 1.2, 'iron');
  }

  options?.inspectGrid?.(g, segName, offset);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, { lodLevel: options.lodLevel ?? 0 });
}

function buildSoundingEnvelope(options = {}) {
  // Hollow thin-shell high-altitude ivory/parchment & brass ribbed sounding balloon envelope (VS = 0.125m)
  // 18.0m long (dimZ = 144), 6.25m wide (dimX = 50), 6.0m tall (dimY = 48).
  // Ventral keel locks flush onto overhead truss spine at y_world = 4.6875m.
  const VS_ENV = 0.125;
  const EX = 52;
  const EY = 52;
  const EZ = 144;
  const g = new VoxelCraftGrid(EX, EY, EZ, {
    voxelSizeMeters: VS_ENV,
    materialKeys: ['fabric', 'brass', 'iron', 'timber'],
  });
  const ivory = paint('silk', 0xd9d2c0);
  const parchment = paint('silk', 0xcac0aa);
  const russet = paint('silk', 0xb85239);
  const brass = paint('metal', 0xd6ae4c);
  const iron = paint('metal', 0x3b424a);

  const ecx = Math.floor(EX / 2); // 26
  const ecy = 22;                 // belly rests at y = 2 -> world y = 4.6875m
  const ecz = Math.floor(EZ / 2); // 72
  const rxMax = 21;               // 2.625m radius (5.25m beam)
  const ryMax = 20;               // 2.5m vertical radius (5.0m hull height)
  const rzMax = 66;               // 8.25m half-length (16.5m envelope + nose/tail fittings)

  function profileRadius(z) {
    const t = (z - ecz) / rzMax;
    if (t < -1 || t > 1) return 0;
    const asym = t > 0 ? 1 - 0.14 * t * t : 1 + 0.05 * (1 - t * t);
    return Math.sqrt(Math.max(0, 1 - t * t)) * asym;
  }

  for (let z = ecz - rzMax; z <= ecz + rzMax; z++) {
    const p = profileRadius(z);
    if (p <= 0.02) continue;
    const rx = Math.max(1.5, rxMax * p);
    const ry = Math.max(1.5, ryMax * p);
    const isHoop = z % 18 === 0;
    const isBand = Math.abs(z - (ecz - 18)) <= 2 || Math.abs(z - (ecz + 18)) <= 2;
    for (let y = Math.floor(ecy - ry - 1); y <= Math.ceil(ecy + ry + 1); y++) {
      const dy = (y - ecy) / ry;
      if (dy * dy > 1.05) continue;
      for (let x = Math.floor(ecx - rx - 1); x <= Math.ceil(ecx + rx + 1); x++) {
        const dx = (x - ecx) / rx;
        const d2 = dx * dx + dy * dy;
        // Crisp 1-voxel hollow thin-shell band
        if (d2 >= 0.84 && d2 <= 1.01) {
          const ang = Math.atan2(dy, dx);
          const panel = Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 10);
          const isStrake = Math.abs(dy) < 0.08 || Math.abs(dx) < 0.07;
          if (isHoop) {
            g.set(x, y, z, brass(x, y, z), 'brass');
          } else if (isStrake) {
            g.set(x, y, z, iron(x, y, z), 'iron');
          } else if (isBand) {
            g.set(x, y, z, russet(x, y, z), 'fabric');
          } else {
            g.set(x, y, z, (panel % 2 === 0 ? ivory : parchment)(x, y, z), 'fabric');
          }
        }
      }
    }
    // Ventral brass/iron cradle keel seated onto truss spine
    const bellyY = Math.round(ecy - ry);
    g.box(ecx - 1, Math.max(1, bellyY - 1), z, ecx + 1, bellyY + 1, z, iron, 'iron');
  }

  // Forward brass sounding nose cone, anemometer probe & downward clamp post joining truss nose collar
  g.box(ecx - 3, ecy - 3, 2, ecx + 3, ecy + 3, 8, brass, 'brass');
  g.box(ecx - 1, ecy - 1, 0, ecx + 1, ecy + 1, 2, iron, 'iron');
  g.box(ecx - 1, 1, 4, ecx + 1, ecy - 2, 7, brass, 'brass');
  // Aft brass cap, dorsal sensor ridge & downward clamp post joining aft rudder collar
  g.box(ecx - 3, ecy - 3, EZ - 8, ecx + 3, ecy + 3, EZ - 2, brass, 'brass');
  g.box(ecx - 1, 1, EZ - 9, ecx + 1, ecy - 2, EZ - 6, brass, 'brass');
  g.box(ecx - 1, ecy + ryMax, ecz - 30, ecx + 1, ecy + ryMax + 1, ecz + 34, brass, 'brass');

  // Cruciform terracotta/russet tail vanes matching clothParts metadata
  for (let dz = 0; dz < 24; dz++) {
    const z = ecz + 38 + dz;
    const p = profileRadius(z);
    const finH = Math.round(9 * (dz / 24) + 2);
    const baseTop = Math.round(ecy + ryMax * p) - 1;
    g.box(ecx, baseTop, z, ecx, Math.min(EY - 2, baseTop + finH), z, russet, 'fabric');
    const baseSide = Math.round(rxMax * p) - 1;
    const finW = Math.round(7 * (dz / 24) + 2);
    g.box(Math.max(1, ecx - baseSide - finW), ecy, z, ecx - baseSide, ecy, z, russet, 'fabric');
    g.box(ecx + baseSide, ecy, z, Math.min(EX - 2, ecx + baseSide + finW), ecy, z, russet, 'fabric');
  }
  g.box(ecx, ecy + 9, ecz + 60, ecx, EY - 2, ecz + 62, brass, 'brass');

  options?.inspectGrid?.(g, 'envelope', [0, 4.6875, 0]);
  return buildCraftAssetHandle(`${entryId}_envelope`, g, { lodLevel: options.lodLevel ?? 0 });
}

function assembleSegments(specs) {
  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));
  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    bounds: s.handle.bounds,
    buffers: s.handle.object3D?.buffers || s.handle.buffers || [],
    children: s.handle.object3D?.children || [],
  }));
  const min = { x: Infinity, y: Infinity, z: Infinity };
  const max = { x: -Infinity, y: -Infinity, z: -Infinity };
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    const [ox, oy, oz] = p.localOffset;
    min.x = Math.min(min.x, p.bounds.min.x + ox);
    min.y = Math.min(min.y, p.bounds.min.y + oy);
    min.z = Math.min(min.z, p.bounds.min.z + oz);
    max.x = Math.max(max.x, p.bounds.max.x + ox);
    max.y = Math.max(max.y, p.bounds.max.y + oy);
    max.z = Math.max(max.z, p.bounds.max.z + oz);
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }
  const bounds = { min, max };
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds,
    buffers: [],
    children,
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };
  return {
    assetId: entryId,
    entryId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds,
    stats: Object.freeze({
      vertexCount,
      triangleCount,
      solidVoxels,
      drawCalls: parts.reduce((a, p) => a + (p.stats?.drawCalls || 1), 0),
      voxelSizeMeters: VS,
    }),
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      object3D.dispose();
    },
  };
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const options = idOrCtx && typeof idOrCtx === 'object' ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const lodLevel = options.lodLevel ?? 0;
  const specs = [
    { name: 'fore', localOffset: [0, 0, -4.5], handle: buildAerostatSegment('fore', options, [0, 0, -4.5]) },
    { name: 'aft', localOffset: [0, 0, 4.5], handle: buildAerostatSegment('aft', options, [0, 0, 4.5]) },
    { name: 'envelope', localOffset: [0, 4.6875, 0], handle: buildSoundingEnvelope(options) },
  ];
  const h = assembleSegments(specs);
  const measureOcc = (grid) => {
    const { dimX: X, dimY: Y, dimZ: Z, cells } = grid;
    let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
    const strideY = X * Z;
    for (let y = 0; y < Y; y++) {
      const yOff = y * strideY;
      for (let z = 0; z < Z; z++) {
        const zOff = yOff + z * X;
        for (let x = 0; x < X; x++) {
          if (!cells[zOff + x]) continue;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
    return { minX, maxX, minY, maxY, minZ, maxZ };
  };
  const shiftHandlePos = (hnd, dx, dy, dz) => {
    if (dx === 0 && dy === 0 && dz === 0) return;
    const seen = new Set();
    for (const buf of hnd.object3D?.buffers ?? []) {
      const pos = buf?.positions;
      if (!pos || seen.has(pos)) continue;
      seen.add(pos);
      for (let i = 0; i < pos.length; i += 3) { pos[i] += dx; pos[i + 1] += dy; pos[i + 2] += dz; }
    }
    if (hnd.bounds?.min && hnd.bounds?.max) {
      hnd.bounds.min.x = +(hnd.bounds.min.x + dx).toFixed(4);
      hnd.bounds.min.y = +(hnd.bounds.min.y + dy).toFixed(4);
      hnd.bounds.min.z = +(hnd.bounds.min.z + dz).toFixed(4);
      hnd.bounds.max.x = +(hnd.bounds.max.x + dx).toFixed(4);
      hnd.bounds.max.y = +(hnd.bounds.max.y + dy).toFixed(4);
      hnd.bounds.max.z = +(hnd.bounds.max.z + dz).toFixed(4);
    }
  };
  const cx = Math.floor(SEG_X / 2);
  const aftOffZ = 4.5 - (SEG_Z * VS) * 0.5;
  const russet = paint('silk', 0xb85239);
  const brass = paint('metal', 0xd6ae4c);

  const rudderSub = new VoxelCraftGrid(3, 28, 6, { voxelSizeMeters: VS, materialKeys: ['fabric', 'brass'] });
  rudderSub.box(0, 0, 0, 2, 27, 4, russet, 'fabric');
  rudderSub.box(0, 12, 0, 2, 15, 5, brass, 'brass');

  const winchSub = new VoxelCraftGrid(17, 6, 5, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  winchSub.box(0, 0, 0, 16, 5, 4, brass, 'brass');
  winchSub.clearBox(4, 0, 0, 12, 5, 4);

  const partSpecs = [
    { id: 'aft_wind_rudder', node: 'aft_wind_rudder', kind: 'rudder', axis: [0, 1, 0], amplitude: 0.6109, originCell: [cx - 1, 63, 142], pivotCell: [cx + 0.5, 77.0, 142.0], sub: rudderSub },
    { id: 'sounding_winch_drum', node: 'sounding_winch_drum', kind: 'winch', axis: [1, 0, 0], amplitude: 6.2832, originCell: [cx - 8, 15, 32], pivotCell: [cx + 0.5, 18.0, 34.5], sub: winchSub },
  ];
  const subHandles = [];
  const resolvedKineticParts = [];
  let extraVerts = 0, extraTris = 0, extraVoxels = 0;
  for (const p of partSpecs) {
    const sb = measureOcc(p.sub);
    const pivot = [
      +((p.pivotCell[0] - cx) * VS).toFixed(4),
      +(p.pivotCell[1] * VS).toFixed(4),
      +(p.pivotCell[2] * VS + aftOffZ).toFixed(4),
    ];
    options?.inspectGrid?.(p.sub, p.node, pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenter = [(sb.minX + sb.maxX + 1) * 0.5, (sb.minY + sb.maxY + 1) * 0.5, (sb.minZ + sb.maxZ + 1) * 0.5];
    shiftHandlePos(
      subHandle,
      (subCenter[0] + p.originCell[0] - p.pivotCell[0]) * VS,
      (subCenter[1] + p.originCell[1] - p.pivotCell[1]) * VS,
      (subCenter[2] + p.originCell[2] - p.pivotCell[2]) * VS
    );
    h.object3D.children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: p.node,
      position: { x: pivot[0], y: pivot[1], z: pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: p.node, pivot: Object.freeze([...pivot]) },
    });
    h.bounds.max.z = +Math.max(h.bounds.max.z, (sb.maxZ + 1 + p.originCell[2]) * VS + aftOffZ).toFixed(4);
    subHandles.push(subHandle);
    extraVerts += subHandle.stats?.vertexCount || 0;
    extraTris += subHandle.stats?.triangleCount || 0;
    extraVoxels += subHandle.stats?.solidVoxels || 0;
    resolvedKineticParts.push(Object.freeze({
      id: p.id,
      node: p.node,
      kind: p.kind,
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      axis: Object.freeze([...p.axis]),
      pivot: Object.freeze([...pivot]),
    }));
  }
  h.stats = Object.freeze({
    ...h.stats,
    vertexCount: (h.stats.vertexCount || 0) + extraVerts,
    triangleCount: (h.stats.triangleCount || 0) + extraTris,
    solidVoxels: (h.stats.solidVoxels || 0) + extraVoxels,
  });
  const baseObjDispose = h.object3D.dispose.bind(h.object3D);
  h.object3D.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseObjDispose();
  };
  h.spec = spec;
  h.windPropulsion = windPropulsion;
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
  windPropulsion,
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_highalt_sounding_aerostat', 'sky_airship_transit'); }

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
