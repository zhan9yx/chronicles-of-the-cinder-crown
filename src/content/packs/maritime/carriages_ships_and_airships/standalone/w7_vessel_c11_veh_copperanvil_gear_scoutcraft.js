/**
 * Standalone Vessel -- c11_veh_copperanvil_gear_scoutcraft (Copperanvil Clockwork Scout Craft)
 * Wave S2W7-P2-01 (V-AIR, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 18.0m (segmented bow 5.5m / mid 7.0m / stern 5.5m), beam = 4.75m, H = 5.25m.
 * Walkable riveted brass/timber gondola cabin: floor y = 0.625m, roof underside y = 3.125m (headroom 2.50m).
 * Dry hollow ballast hull (fluidContainers closedShell: true, initialMass: 0).
 * Pure-data XPBD envelope/sail panels (clothParts) + riggingLines + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_copperanvil_gear_scoutcraft';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'fabric', 'stone']);

const P = Object.freeze({
  hullDark: 0x334155,
  hullSlate: 0x475569,
  woodDark: 0x78350f,
  woodMid: 0xb45309,
  woodWarm: 0xd97706,
  metalDark: 0x1e293b,
  brassBright: 0xfacc15,
  envA: 0x92400e,
  envB: 0xf59e0b,
  envC: 0x64748b,
  trimLight: 0xfef08a,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  // 5.5m long (z: 88 vox), 4.75m wide (x: 76 vox), 4.0m tall (y: 64 vox)
  const g = makeGrid(76, 64, 88);
  const cx = 38;
  const timber = paint('timber', P.woodDark);
  const brass = paint('metal', P.woodWarm);
  const iron = paint('metal', P.hullDark);

  for (let z = 0; z < 88; z++) {
    const t = z / 87;
    const hw = Math.max(4, Math.round(4 + 30 * Math.pow(t, 0.7)));
    const keelY = Math.round(12 - 10 * Math.pow(t, 0.8));
    const gunY = Math.round(24 + 4 * t);
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, iron, 'iron');
    g.box(cx - hw + 3, keelY + 4, z, cx + hw - 3, keelY + 7, z, timber, 'timber');
    g.box(cx - hw, keelY + 4, z, cx - hw + 3, gunY, z, brass, 'brass');
    g.box(cx + hw - 3, keelY + 4, z, cx + hw, gunY, z, brass, 'brass');
    if (z % 12 === 0) {
      g.box(cx - hw - 1, keelY + 8, z, cx - hw, gunY, z + 2, iron, 'iron');
      g.box(cx + hw, keelY + 8, z, cx + hw + 1, gunY, z + 2, iron, 'iron');
    }
  }
  // Forward brass observation telescope barrel
  g.box(cx - 4, 24, 0, cx + 4, 32, 32, brass, 'brass');
  g.clearBox(cx - 2, 26, 0, cx + 2, 30, 4);
  g.box(cx - 5, 23, 2, cx + 5, 33, 6, P.brassBright, 'brass');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // 7.0m long (z: 112 vox), 4.75m wide (x: 76 vox), 5.25m tall (y: 84 vox)
  const g = makeGrid(76, 84, 112);
  const cx = 38;
  const hw = 34;
  const timber = paint('timber', P.woodDark);
  const timberWarm = paint('timber', P.woodMid);
  const brass = paint('metal', P.woodWarm);
  const iron = paint('metal', P.hullDark);

  // Riveted iron keel & dry hollow ballast shell
  g.box(cx - hw + 4, 2, 0, cx + hw - 4, 5, 111, iron, 'iron');
  g.box(cx - hw, 5, 0, cx + hw, 9, 111, brass, 'brass');
  // Walkable cabin floor at y = 10 (0.625m)
  g.box(cx - hw + 3, 9, 0, cx + hw - 3, 10, 111, timberWarm, 'timber');
  // Hollow riveted side walls with louvered ventilation ribs
  g.box(cx - hw, 9, 0, cx - hw + 3, 50, 111, brass, 'brass');
  g.box(cx + hw - 3, 9, 0, cx + hw, 50, 111, brass, 'brass');
  // Open side observation ports
  for (const wz of [20, 56, 88]) {
    g.clearBox(cx - hw, 24, wz - 8, cx - hw + 3, 40, wz + 8);
    g.clearBox(cx + hw - 3, 24, wz - 8, cx + hw, 40, wz + 8);
  }
  // Overhead deck / roof at y = 50..53 (interior headroom = 40 vox = 2.50m >= 2.2m)
  g.box(cx - hw, 50, 0, cx + hw, 53, 111, iron, 'iron');
  g.box(cx - hw + 2, 53, 2, cx + hw - 2, 54, 109, timber, 'timber');

  // Clockwork coaxial rotor pylon & brass ring shroud on roof
  g.box(cx - 5, 53, 50, cx + 5, 74, 62, iron, 'iron');
  g.box(cx - 8, 68, 48, cx + 8, 72, 64, P.brassBright, 'brass');
  g.box(cx - 28, 74, 53, cx + 28, 77, 59, brass, 'brass');
  g.box(cx - 3, 74, 28, cx + 3, 77, 84, brass, 'brass');

  // Exterior brass gear housings on port/starboard flanks
  for (const side of [-1, 1]) {
    const gx = side < 0 ? 0 : 72;
    g.box(gx, 16, 44, gx + 3, 38, 68, P.brassBright, 'brass');
    g.box(gx + 1, 20, 48, gx + 2, 34, 64, iron, 'iron');
  }

  // Interior helm & survey chart table
  g.box(cx - 4, 10, 14, cx + 4, 24, 22, iron, 'iron');
  g.box(cx - 6, 24, 16, cx + 6, 28, 20, P.brassBright, 'brass');
  g.box(cx - 10, 10, 68, cx + 10, 22, 82, timber, 'timber');
  g.box(cx - 11, 22, 67, cx + 11, 23, 83, timberWarm, 'timber');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // 5.5m long (z: 88 vox), 4.75m wide (x: 76 vox), 4.25m tall (y: 68 vox)
  const g = makeGrid(76, 68, 88);
  const cx = 38;
  const brass = paint('metal', P.woodWarm);
  const iron = paint('metal', P.hullDark);
  const timber = paint('timber', P.woodDark);

  for (let z = 0; z < 88; z++) {
    const t = 1 - z / 87;
    const hw = Math.max(6, Math.round(6 + 28 * Math.pow(t, 0.7)));
    const keelY = Math.round(2 + 12 * Math.pow(1 - t, 1.05));
    const gunY = Math.round(28 + 6 * (1 - t));
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, iron, 'iron');
    g.box(cx - hw + 2, keelY + 4, z, cx + hw - 2, keelY + 7, z, timber, 'timber');
    g.box(cx - hw, keelY + 4, z, cx - hw + 3, gunY, z, brass, 'brass');
    g.box(cx + hw - 3, keelY + 4, z, cx + hw, gunY, z, brass, 'brass');
  }
  // Aft rudder fin mast & brass exhaust vent
  g.box(cx - 3, 14, 72, cx + 3, 62, 80, iron, 'iron');
  g.box(cx - 6, 30, 56, cx + 6, 48, 68, brass, 'brass');
  strand(g, [[cx, 50, 10], [cx, 60, 74]], iron, 1.5, 'iron');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${entryId}_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Copperanvil Clockwork Scout Craft',
  category: 'vessel',
  classCode: 'V-AIR',
  targetLengthM: 18.0,
  targetBeamM: 4.75,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Riveted brass observation craft with louvered vents, clockwork gear housings, coaxial rotor pylon, and forward survey telescope.',
  tags: Object.freeze(['c11', 'vessel', 'airship', 'clockwork_rotor', 'scout_craft', 'dry_hull']),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'scoutcraft_dry_ballast_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 3400,
    spillRimY: 1.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 1.5, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'upper_trim_envelope_sail',
    kind: 'envelope_sail',
    position: Object.freeze([0, 4.9, 0.0]),
    size: Object.freeze([3.2, 7.6]),
    rotation: Object.freeze([-1.570796, 0, 0]),
    tint: P.envB,
    pin: 'top',
    amplitude: 0.07,
    phase: 0,
  }),
  Object.freeze({
    id: 'port_stabilizer_fin_cloth',
    kind: 'fin_sail',
    position: Object.freeze([-2.4, 2.8, 6.2]),
    size: Object.freeze([1.8, 2.6]),
    rotation: Object.freeze([-1.562778, -0.099679, 0.0804]),
    tint: P.envA,
    pin: 'top',
    amplitude: 0.09,
    phase: 0.9,
  }),
  Object.freeze({
    id: 'starboard_stabilizer_fin_cloth',
    kind: 'fin_sail',
    position: Object.freeze([2.4, 2.8, 6.2]),
    size: Object.freeze([1.8, 2.6]),
    rotation: Object.freeze([-1.562778, 0.099679, -0.0804]),
    tint: P.envA,
    pin: 'top',
    amplitude: 0.09,
    phase: 1.8,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'pylon_forestay', from: Object.freeze([0, 4.75, 0]), to: Object.freeze([0, 1.8, -8.2]), radiusM: 0.03, material: 'iron_cable' }),
  Object.freeze({ id: 'pylon_backstay', from: Object.freeze([0, 4.75, 0]), to: Object.freeze([0, 3.6, 8.0]), radiusM: 0.03, material: 'iron_cable' }),
  Object.freeze({ id: 'port_shroud', from: Object.freeze([0, 4.75, 0]), to: Object.freeze([-2.3, 3.2, 0.0]), radiusM: 0.025, material: 'iron_cable' }),
  Object.freeze({ id: 'starboard_shroud', from: Object.freeze([0, 4.75, 0]), to: Object.freeze([2.3, 3.2, 0.0]), radiusM: 0.025, material: 'iron_cable' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 82,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.78,
  rudderTorqueNm: 22000,
  maxHullSpeedMps: 16.0,
  draftM: 0.0,
  displacementTons: 6.4,
  propulsionMode: 'clockwork_sail_airship',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [4.75, 5.25, 7.2], options: ['primary_plan'] },
    { id: 'bulkhead', kind: 'wall', at: [0, 0.625, 0], yaw: 0, sizeM: [3.6, 2.5, 0.25], options: ['brass_bulkhead'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'gondola_deck', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 1.75, hz: 3.1, floorY: 0.625, ceiling: 2.5 },
      ],
      connectors: [],
      targets: [{ id: 'scout_helm_focus', kind: 'room', at: [0, 0.625, -2.0] }],
      parts: [{ id: 'bulkhead', roomId: 'gondola_deck' }],
    },
    { id: 'brass_bulkhead', kind: 'wall', material: 'brass' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_scout_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: -1.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.625, z: -2.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: -0.9 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_rotor_throttle',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 0.625, z: -1.2 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4, y: 1.5, z: -1.2 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.625, z: -1.2 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_chart_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 1.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_scout_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8, y: 0.625, z: 1.4 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 1.1, z: 1.4 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.625, z: 1.4 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_cabin_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: -0.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.6, z: -0.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0.1 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'scout_helm', kind: 'helm', socket: 'sock_scout_helm', at: Object.freeze([0, 1.625, -2.25]) }),
    Object.freeze({ id: 'rotor_throttle', kind: 'control', socket: 'sock_rotor_throttle', at: Object.freeze([1.4, 1.5, -1.2]) }),
    Object.freeze({ id: 'chart_station', kind: 'station', socket: 'sock_chart_station', at: Object.freeze([0, 1.4, 1.25]), domain: 'crafting' }),
    Object.freeze({ id: 'scout_storage', kind: 'storage', socket: 'sock_scout_storage', at: Object.freeze([-1.5, 1.1, 1.4]), accepts: Object.freeze(['tool', 'scroll']), slots: 6 }),
    Object.freeze({ id: 'cabin_lantern', kind: 'light', socket: 'sock_cabin_lantern', at: Object.freeze([0, 2.6, -0.2]) }),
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
    { handle: bow, offset: [0, 0, -6.25] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 6.25] },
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_copperanvil_gear_scoutcraft', 'sky_airship_transit'); }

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
