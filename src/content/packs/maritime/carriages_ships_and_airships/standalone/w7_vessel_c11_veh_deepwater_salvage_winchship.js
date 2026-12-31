/**
 * Standalone Vessel -- c11_veh_deepwater_salvage_winchship (Deepwater Salvage Winch Vessel)
 * Wave S2W7-P2-01 (V-MED, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 29.0m (segmented bow 9.0m / mid 11.0m / stern 9.0m), beam = 7.5m, H = 10.5m.
 * Walkable multi-deck: lower hold floor y = 0.625m (ceiling 3.00m -> headroom 2.375m),
 * main deck y = 3.125m, aft cabin floor y = 3.125m (ceiling 5.625m -> headroom 2.50m).
 * Dry hollow bilge hull (fluidContainers closedShell: true, initialMass: 0).
 * Pure-data XPBD lateen sails (clothParts) + riggingLines + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_deepwater_salvage_winchship';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'fabric', 'stone']);

const P = Object.freeze({
  keelDark: 0x27272a,
  hullLower: 0x3f3f46,
  hullMain: 0x5c4033,
  hullAlt: 0x785543,
  deckPlank: 0x9c7259,
  mastWood: 0x4a3222,
  sailMain: 0x64748b,
  sailStripe: 0xcbd5e1,
  trimBrass: 0xb45309,
  trimGold: 0xeab308,
  metalDark: 0x1e293b,
  bannerOrange: 0xc2410c,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  // 9.0m long (z: 144 vox), 7.5m wide (x: 120 vox), 6.25m tall (y: 100 vox)
  const g = makeGrid(120, 100, 144);
  const cx = 60;
  const hullTimber = paint('timber', P.hullMain);
  const deckTimber = paint('timber', P.deckPlank);
  const darkTimber = paint('timber', P.mastWood);
  const iron = paint('metal', P.hullLower);
  const brass = paint('metal', P.trimBrass);

  for (let z = 0; z < 144; z++) {
    const t = z / 143; // 0 = bow tip (-Z), 1 = midship join (+Z)
    const hw = Math.max(4, Math.round(4 + 54 * Math.pow(t, 0.72)));
    const keelY = Math.round(14 - 12 * Math.pow(t, 0.8));
    const deckY = 50;
    const bulY = 66 + Math.round(8 * (1 - t));
    // Keel & dry lower hull (sealed bow stempost at prow)
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, iron, 'iron');
    if (z <= 5 || hw <= 8) {
      g.box(cx - hw, keelY + 4, z, cx + hw, bulY, z, hullTimber, 'timber');
    } else {
      g.box(cx - hw, keelY + 4, z, cx - hw + 5, bulY, z, hullTimber, 'timber');
      g.box(cx + hw - 5, keelY + 4, z, cx + hw, bulY, z, hullTimber, 'timber');
    }
    // Main weather deck planks
    if (hw > 8) {
      g.box(cx - hw + 4, deckY - 2, z, cx + hw - 4, deckY, z, deckTimber, 'timber');
    }
    // Lower hold floor planks
    if (hw > 10 && z > 36) {
      g.box(cx - hw + 5, 10, z, cx + hw - 5, 11, z, darkTimber, 'timber');
    }
    // Brass hull banding
    if (z % 24 === 0) {
      g.box(cx - hw - 1, deckY - 4, z, cx - hw, deckY + 2, z + 3, brass, 'brass');
      g.box(cx + hw, deckY - 4, z, cx + hw + 1, deckY + 2, z + 3, brass, 'brass');
    }
  }
  // Bowsprit spar & anchor catheads
  strand(g, [[cx, 60, 48], [cx, 74, 2]], darkTimber, 2.5, 'timber');
  g.box(cx - 26, 62, 34, cx - 18, 68, 42, iron, 'iron');
  g.box(cx + 18, 62, 34, cx + 26, 68, 42, iron, 'iron');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // 11.0m long (z: 176 vox), 7.5m wide (x: 120 vox), 10.5m tall (y: 168 vox)
  const g = makeGrid(120, 168, 176);
  const cx = 60;
  const hw = 58; // 7.25m outer hull, 7.5m with fenders
  const hullTimber = paint('timber', P.hullMain);
  const deckTimber = paint('timber', P.deckPlank);
  const darkTimber = paint('timber', P.mastWood);
  const iron = paint('metal', P.hullLower);
  const brass = paint('metal', P.trimBrass);

  // Keel & dry hollow lower hold shell
  g.box(cx - hw + 6, 2, 0, cx + hw - 6, 6, 175, iron, 'iron');
  g.box(cx - hw, 6, 0, cx + hw, 10, 175, hullTimber, 'timber');
  // Walkable lower hold floor at y = 10 (0.625m) -> underside of main deck y = 48 (headroom = 2.375m >= 2.3m)
  g.box(cx - hw + 5, 9, 0, cx + hw - 5, 10, 175, darkTimber, 'timber');
  // Outer planked walls up to bulwark y = 66
  g.box(cx - hw, 10, 0, cx - hw + 5, 66, 175, hullTimber, 'timber');
  g.box(cx + hw - 5, 10, 0, cx + hw, 66, 175, hullTimber, 'timber');
  // Vertical exterior oak fender ribs
  for (let z = 12; z < 176; z += 24) {
    g.box(cx - hw - 2, 12, z, cx - hw, 66, z + 3, darkTimber, 'timber');
    g.box(cx + hw, 12, z, cx + hw + 2, 66, z + 3, darkTimber, 'timber');
  }
  // Main weather deck at y = 48..50 (3.125m) with open central cargo hatch
  g.box(cx - hw + 5, 48, 0, cx + hw - 5, 50, 175, deckTimber, 'timber');
  g.clearBox(cx - 18, 48, 60, cx + 18, 50, 124);
  // Hatch coaming rim
  g.box(cx - 20, 50, 58, cx + 20, 54, 60, darkTimber, 'timber');
  g.box(cx - 20, 50, 124, cx + 20, 54, 126, darkTimber, 'timber');
  g.box(cx - 20, 50, 58, cx - 18, 54, 126, darkTimber, 'timber');
  g.box(cx + 18, 50, 58, cx + 20, 54, 126, darkTimber, 'timber');

  // Main timber mast (z = 44, rising to y = 164 => 10.25m)
  g.box(cx - 5, 10, 39, cx + 5, 164, 49, darkTimber, 'timber');
  g.box(cx - 7, 50, 37, cx + 7, 56, 51, iron, 'iron');
  g.box(cx - 7, 130, 37, cx + 7, 134, 51, brass, 'brass');
  // Cross-yard spar (upper sail anchor)
  g.box(cx - 52, 136, 42, cx + 52, 140, 46, darkTimber, 'timber');

  // Deck cargo winch & brass binnacle
  g.box(cx - 12, 50, 14, cx + 12, 62, 26, iron, 'iron');
  g.box(cx - 15, 54, 17, cx + 15, 58, 23, brass, 'brass');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // 9.0m long (z: 144 vox), 7.5m wide (x: 120 vox), 9.0m tall (y: 144 vox)
  const g = makeGrid(120, 144, 144);
  const cx = 60;
  const hullTimber = paint('timber', P.hullMain);
  const deckTimber = paint('timber', P.deckPlank);
  const darkTimber = paint('timber', P.mastWood);
  const iron = paint('metal', P.hullLower);
  const brass = paint('metal', P.trimBrass);

  for (let z = 0; z < 144; z++) {
    const t = 1 - z / 143;
    const hw = Math.max(24, Math.round(24 + 34 * Math.pow(t, 0.55)));
    const keelY = Math.round(2 + 12 * Math.pow(1 - t, 1.1));
    const deckY = 50;
    const bulY = 66;
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, iron, 'iron');
    if (z >= 139) {
      g.box(cx - hw, keelY + 4, z, cx + hw, bulY, z, hullTimber, 'timber');
    } else {
      g.box(cx - hw, keelY + 4, z, cx - hw + 5, bulY, z, hullTimber, 'timber');
      g.box(cx + hw - 5, keelY + 4, z, cx + hw, bulY, z, hullTimber, 'timber');
    }
    g.box(cx - hw + 4, deckY - 2, z, cx + hw - 4, deckY, z, deckTimber, 'timber');
  }
  // Aft deckhouse cabin: floor y=50 (3.125m), roof y=90..94 (interior headroom = 40 vox = 2.50m >= 2.3m)
  g.box(cx - 34, 50, 10, cx + 34, 90, 68, darkTimber, 'timber');
  g.clearBox(cx - 30, 50, 14, cx + 30, 90, 64);
  // Front doorway opening into cabin
  g.clearBox(cx - 10, 50, 10, cx + 10, 82, 16);
  // Cabin roof
  g.box(cx - 36, 90, 8, cx + 36, 94, 70, darkTimber, 'timber');
  g.box(cx - 38, 92, 6, cx + 38, 95, 72, brass, 'brass');
  // Helm wheel pedestal on cabin roof bridge
  g.box(cx - 4, 95, 22, cx + 4, 110, 28, darkTimber, 'timber');
  g.box(cx - 8, 106, 20, cx + 8, 116, 24, brass, 'brass');

  // Aft double-beam timber salvage gantry + cast-iron ratchet winch
  strand(g, [[cx - 30, 50, 90], [cx - 24, 134, 130]], darkTimber, 3.0, 'timber');
  strand(g, [[cx + 30, 50, 90], [cx + 24, 134, 130]], darkTimber, 3.0, 'timber');
  g.box(cx - 28, 130, 126, cx + 28, 138, 134, iron, 'iron');
  g.box(cx - 10, 126, 124, cx + 10, 130, 136, brass, 'brass');
  // Gantry ratchet winch drum on aft deck
  g.box(cx - 18, 50, 86, cx + 18, 68, 104, iron, 'iron');
  g.box(cx - 20, 54, 90, cx + 20, 64, 100, brass, 'brass');
  // Rudder blade below transom
  g.box(cx - 3, 10, 136, cx + 3, 48, 143, darkTimber, 'timber');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${entryId}_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Deepwater Salvage Winch Vessel',
  category: 'vessel',
  classCode: 'V-MED',
  targetLengthM: 29.0,
  targetBeamM: 7.5,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Broad-beamed salvage ship with planked timber hull, aft cabin, double-beam gantry crane, and cast-iron ratchet winch for deepwater recovery.',
  tags: Object.freeze(['c11', 'vessel', 'seafaring', 'salvage_ship', 'winch_crane', 'dry_hull']),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'salvage_ship_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 48000,
    spillRimY: 3.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 3.125, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'main_lateen_sail',
    kind: 'sail',
    position: Object.freeze([0, 6.2, -2.5]),
    size: Object.freeze([6.4, 4.8]),
    rotation: Object.freeze([0, 0.08, 0]),
    tint: P.sailStripe,
    pin: 'top',
    amplitude: 0.14,
    phase: 0,
  }),
  Object.freeze({
    id: 'fore_staysail',
    kind: 'sail',
    position: Object.freeze([0, 5.2, -8.5]),
    size: Object.freeze([3.2, 3.6]),
    rotation: Object.freeze([0.2, 0, 0]),
    tint: P.sailMain,
    pin: 'left',
    amplitude: 0.12,
    phase: 0.9,
  }),
  Object.freeze({
    id: 'gantry_salvage_pennant',
    kind: 'pennant',
    position: Object.freeze([0, 9.1, 13.5]),
    size: Object.freeze([2.2, 1.0]),
    rotation: Object.freeze([0, 1.570796, 0]),
    tint: P.bannerOrange,
    pin: 'left',
    amplitude: 0.18,
    phase: 1.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'main_forestay', from: Object.freeze([0, 10.1, -2.75]), to: Object.freeze([0, 4.6, -14.2]), radiusM: 0.04, material: 'rope' }),
  Object.freeze({ id: 'main_backstay', from: Object.freeze([0, 10.1, -2.75]), to: Object.freeze([0, 5.9, 6.6]), radiusM: 0.04, material: 'rope' }),
  Object.freeze({ id: 'port_main_shroud', from: Object.freeze([0, 9.8, -2.75]), to: Object.freeze([-3.55, 4.1, -2.75]), radiusM: 0.035, material: 'rope' }),
  Object.freeze({ id: 'starboard_main_shroud', from: Object.freeze([0, 9.8, -2.75]), to: Object.freeze([3.55, 4.1, -2.75]), radiusM: 0.035, material: 'rope' }),
  Object.freeze({ id: 'gantry_winch_hoist', from: Object.freeze([0, 8.1, 13.6]), to: Object.freeze([0, 4.0, 13.6]), radiusM: 0.045, material: 'iron_chain' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 195,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.76,
  rudderTorqueNm: 68000,
  maxHullSpeedMps: 9.2,
  draftM: 1.65,
  displacementTons: 84,
  propulsionMode: 'lateen_sail_and_winch',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [7.5, 10.5, 29.0], options: ['primary_plan'] },
    { id: 'cabin_bulkhead', kind: 'wall', at: [0, 3.125, 6.2], yaw: 0, sizeM: [3.6, 2.5, 0.3], options: ['timber_bulkhead'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'main_deck_and_cabin', floorId: 1, kind: 'shell', x: 0, z: 2.5, hx: 3.1, hz: 7.2, floorY: 3.125, ceiling: 2.5 },
      ],
      connectors: [],
      targets: [{ id: 'bridge_helm_focus', kind: 'room', at: [0, 3.125, 7.2] }],
      parts: [{ id: 'cabin_bulkhead', roomId: 'main_deck_and_cabin' }],
    },
    { id: 'timber_bulkhead', kind: 'wall', material: 'timber' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bridge_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.9, z: 7.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.9, z: 6.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.9, z: 8.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_salvage_winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: 10.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.9, z: 11.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: 10.1 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_cargo_hatch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: 0.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: 1.6 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: -0.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_cabin_locker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8, y: 3.125, z: 7.8 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 3.9, z: 7.8 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 3.125, z: 7.8 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_bow_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: -9.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.1, z: -10.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: -9.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: -0.5 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'bridge_helm', kind: 'helm', socket: 'sock_bridge_helm', at: Object.freeze([0, 6.9, 6.8]) }),
    Object.freeze({ id: 'salvage_winch', kind: 'control', socket: 'sock_salvage_winch', at: Object.freeze([0, 3.9, 11.4]) }),
    Object.freeze({ id: 'cargo_hatch', kind: 'cargo', socket: 'sock_cargo_hatch', at: Object.freeze([0, 3.125, 1.6]), accepts: Object.freeze(['crate', 'relic']), clearanceM: Object.freeze([1.5, 1.5, 1.5]) }),
    Object.freeze({ id: 'cabin_locker', kind: 'storage', socket: 'sock_cabin_locker', at: Object.freeze([-1.4, 3.9, 7.8]), accepts: Object.freeze(['tool', 'rope']), slots: 8 }),
    Object.freeze({ id: 'bow_lantern', kind: 'light', socket: 'sock_bow_lantern', at: Object.freeze([0, 4.1, -10.8]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([0, 0.625, 0.8]) }),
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
    { handle: bow, offset: [0, 0, -10.0] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 10.0] },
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_deepwater_salvage_winchship', 'ship_standard'); }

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
