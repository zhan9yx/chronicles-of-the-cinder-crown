/**
 * Standalone Vessel -- c11_veh_cliffcrosser_sail_glider (Cliff-Crosser Winged Sail Glider)
 * Wave S2W7-P2-01 (V-AIR, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 16.0m (segmented bow 5.0m / mid 6.0m / stern 5.0m), wingspan = 10.5m, H = 4.25m.
 * Walkable open-top whitewood gondola: floor y = 0.50m, canopy arch y = 2.90m (headroom 2.40m).
 * Dry hollow ballast hull (fluidContainers closedShell: true, initialMass: 0).
 * Pure-data XPBD sail wings (clothParts) + stay/halyard cables (riggingLines) + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_cliffcrosser_sail_glider';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'fabric', 'stone']);

const P = Object.freeze({
  cradleWood: 0x4a3222,
  woodDark: 0x5c3a21,
  woodMid: 0xd6c7ad,
  woodWarm: 0xe7dac6,
  metalDark: 0x475569,
  metalAccent: 0xd97706,
  ropeHemp: 0xa3e635,
  sailCream: 0xf0e4bc,
  sailGreen: 0x10b981,
  sailDeep: 0x047857,
  trimGold: 0xeab308,
  bannerRed: 0xe11d48,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  // 5.0m long (z: 80 vox), 3.75m wide (x: 60 vox), 3.5m tall (y: 56 vox)
  const g = makeGrid(60, 56, 80);
  const cx = 30;
  const timberLight = paint('timber', P.woodMid);
  const timberDark = paint('timber', P.woodDark);
  const brass = paint('metal', P.metalAccent);

  // Tapered whitewood bow hull curving down from gunwale (y=18) to keel (y=2)
  for (let z = 0; z < 80; z++) {
    const t = z / 79; // 0 = bow tip (-Z), 1 = midship join (+Z)
    const hw = Math.max(2, Math.round(2 + 22 * Math.pow(t, 0.72)));
    const keelY = Math.round(10 - 8 * Math.pow(t, 0.8));
    const gunY = Math.round(20 + 2 * t);
    // Floor planks (hollow interior inside hull)
    g.box(cx - hw + 2, keelY + 4, z, cx + hw - 2, keelY + 5, z, timberLight, 'timber');
    // Outer keel spine
    g.box(cx - 2, keelY, z, cx + 2, keelY + 3, z, timberDark, 'timber');
    // Port/starboard flared strakes
    g.box(cx - hw, keelY + 3, z, cx - hw + 2, gunY, z, timberLight, 'timber');
    g.box(cx + hw - 2, keelY + 3, z, cx + hw, gunY, z, timberLight, 'timber');
    // Brass rub-rail trim
    if (z % 8 === 0) {
      g.box(cx - hw - 1, gunY - 2, z, cx - hw, gunY, z, brass, 'brass');
      g.box(cx + hw, gunY - 2, z, cx + hw + 1, gunY, z, brass, 'brass');
    }
  }
  // Bowsprit spar & iron tip ring
  g.box(cx - 2, 18, 0, cx + 2, 21, 24, timberDark, 'timber');
  g.box(cx - 3, 17, 1, cx + 3, 22, 4, P.metalDark, 'iron');
  // Forward bulkhead at join
  g.box(cx - 20, 8, 76, cx + 20, 20, 79, timberDark, 'timber');
  g.clearBox(cx - 14, 10, 75, cx + 14, 22, 79);

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // 6.0m long (z: 96 vox), 10.5m wide including wing spars (x: 168 vox), 4.25m tall (y: 68 vox)
  const g = makeGrid(168, 68, 96);
  const cx = 84;
  const timberLight = paint('timber', P.woodMid);
  const timberWarm = paint('timber', P.woodWarm);
  const timberDark = paint('timber', P.woodDark);
  const brass = paint('metal', P.metalAccent);

  // Main gondola hull (x: cx-24..cx+24 -> 3.0m wide)
  const hw = 24;
  // Solid bottom hull keel & dry bilge box
  g.box(cx - hw + 2, 2, 0, cx + hw - 2, 4, 95, timberDark, 'timber');
  g.box(cx - hw, 4, 0, cx + hw, 7, 95, timberLight, 'timber');
  // Walkable cockpit floor at y = 8 (0.50m)
  g.box(cx - hw + 2, 7, 0, cx + hw - 2, 8, 95, timberWarm, 'timber');
  // Hollow sides up to gunwale y = 22 (1.375m)
  g.box(cx - hw, 7, 0, cx - hw + 3, 22, 95, timberLight, 'timber');
  g.box(cx + hw - 3, 7, 0, cx + hw, 22, 95, timberLight, 'timber');
  // Frame ribs every 16 voxels
  for (let z = 8; z < 96; z += 16) {
    g.box(cx - hw - 1, 6, z, cx - hw + 3, 23, z + 2, timberDark, 'timber');
    g.box(cx + hw - 3, 6, z, cx + hw + 1, 23, z + 2, timberDark, 'timber');
    g.box(cx - hw, 2, z, cx + hw, 4, z + 2, timberDark, 'timber');
  }
  // Helm pedestal inside cockpit (x=cx, z=28)
  g.box(cx - 3, 8, 24, cx + 3, 22, 32, timberDark, 'timber');
  g.box(cx - 5, 22, 26, cx + 5, 26, 30, brass, 'brass');
  // Supply locker on port side (z=60..76)
  g.box(cx - hw + 4, 8, 60, cx - hw + 12, 18, 76, timberDark, 'timber');
  g.box(cx - hw + 4, 17, 60, cx - hw + 12, 18, 76, brass, 'brass');

  // Overhead canopy ribs (floor y = 8 -> arch underside y = 46 => headroom = 2.375m >= 2.2m)
  for (const rz of [14, 48, 82]) {
    g.box(cx - hw, 22, rz, cx - hw + 3, 46, rz + 3, timberDark, 'timber');
    g.box(cx + hw - 3, 22, rz, cx + hw, 46, rz + 3, timberDark, 'timber');
    g.box(cx - hw, 46, rz, cx + hw, 49, rz + 3, timberDark, 'timber');
  }
  // Central ridge beam & short mast stub (y=46..66 -> 4.125m)
  g.box(cx - 2, 46, 8, cx + 2, 49, 88, timberDark, 'timber');
  g.box(cx - 3, 46, 44, cx + 3, 66, 50, timberDark, 'timber');
  g.box(cx - 4, 62, 43, cx + 4, 66, 51, brass, 'brass');

  // Swept bamboo-timber wing spars (span x: 0..167 => 10.5m total width)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 2 : cx + hw;
    const x1 = side < 0 ? cx - hw : 165;
    strand(g, [
      [side < 0 ? cx - hw : cx + hw, 24, 30],
      [side < 0 ? 2 : 165, 32, 44],
    ], timberWarm, 1.8, 'timber');
    strand(g, [
      [side < 0 ? cx - hw : cx + hw, 20, 62],
      [side < 0 ? 8 : 159, 28, 70],
    ], timberDark, 1.5, 'timber');
    // Wingtip iron skid bracket
    const tipX = side < 0 ? 2 : 164;
    g.box(tipX, 29, 41, tipX + 2, 35, 47, P.metalDark, 'iron');
    // Under-wing diagonal brace strut
    strand(g, [
      [side < 0 ? cx - hw + 2 : cx + hw - 2, 10, 42],
      [side < 0 ? cx - 48 : cx + 48, 28, 40],
    ], P.metalDark, 1.2, 'iron');
    // Brass spar sleeve near hull
    g.box(side < 0 ? x1 - 4 : x0, 22, 28, side < 0 ? x1 : x0 + 4, 27, 33, brass, 'brass');
  }

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // 5.0m long (z: 80 vox), 3.75m wide (x: 60 vox), 3.75m tall (y: 60 vox)
  const g = makeGrid(60, 60, 80);
  const cx = 30;
  const timberLight = paint('timber', P.woodMid);
  const timberDark = paint('timber', P.woodDark);
  const brass = paint('metal', P.metalAccent);

  for (let z = 0; z < 80; z++) {
    const t = 1 - z / 79; // 1 = midship join (-Z), 0 = stern tip (+Z)
    const hw = Math.max(4, Math.round(4 + 20 * Math.pow(t, 0.72)));
    const keelY = Math.round(2 + 8 * Math.pow(1 - t, 1.1));
    const gunY = Math.round(22 + 4 * (1 - t));
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, timberDark, 'timber');
    g.box(cx - hw + 2, keelY + 4, z, cx + hw - 2, keelY + 6, z, timberLight, 'timber');
    g.box(cx - hw, keelY + 4, z, cx - hw + 2, gunY, z, timberLight, 'timber');
    g.box(cx + hw - 2, keelY + 4, z, cx + hw, gunY, z, timberLight, 'timber');
  }
  // Aft rudder fin post & brass hinge straps
  g.box(cx - 2, 10, 70, cx + 2, 54, 76, timberDark, 'timber');
  g.box(cx - 3, 20, 69, cx + 3, 23, 77, brass, 'brass');
  g.box(cx - 3, 38, 69, cx + 3, 41, 77, brass, 'brass');
  // Rudder tail boom
  g.box(cx - 4, 48, 40, cx + 4, 52, 74, timberDark, 'timber');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${entryId}_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Cliff-Crosser Winged Sail Glider',
  category: 'vessel',
  classCode: 'V-AIR',
  targetLengthM: 16.0,
  targetBeamM: 10.5,
  headroomM: 2.4,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Ultralight whitewood narrow gondola with bamboo-spar sail glider wings and aft wind rudder, built for canyon thermal crossings.',
  tags: Object.freeze(['c11', 'vessel', 'sail_glider', 'canyon_flyer', 'wind_craft', 'dry_hull']),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cliffcrosser_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 1800,
    spillRimY: 1.375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 1.375, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'port_glider_wing_sail',
    kind: 'wing_sail',
    position: Object.freeze([-3.3, 1.9, 0.3]),
    size: Object.freeze([3.8, 2.2]),
    rotation: Object.freeze([-1.482414, -0.059412, 0.140249]),
    tint: P.sailCream,
    pin: 'top',
    amplitude: 0.06,
    phase: 0,
  }),
  Object.freeze({
    id: 'starboard_glider_wing_sail',
    kind: 'wing_sail',
    position: Object.freeze([3.3, 1.9, 0.3]),
    size: Object.freeze([3.8, 2.2]),
    rotation: Object.freeze([-1.482414, 0.059412, -0.140249]),
    tint: P.sailGreen,
    pin: 'top',
    amplitude: 0.06,
    phase: 0.85,
  }),
  Object.freeze({
    id: 'aft_rudder_pennant',
    kind: 'pennant',
    position: Object.freeze([0, 2.9, 7.6]),
    size: Object.freeze([1.6, 1.2]),
    rotation: Object.freeze([0, 1.570796, 0]),
    tint: P.bannerRed,
    pin: 'left',
    amplitude: 0.12,
    phase: 1.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'forestay_cable', from: Object.freeze([0, 4.0, 0]), to: Object.freeze([0, 1.25, -7.8]), radiusM: 0.025, material: 'rope' }),
  Object.freeze({ id: 'backstay_cable', from: Object.freeze([0, 4.0, 0]), to: Object.freeze([0, 3.2, 7.4]), radiusM: 0.025, material: 'rope' }),
  Object.freeze({ id: 'port_wing_stay', from: Object.freeze([0, 4.0, 0]), to: Object.freeze([-5.1, 2.0, 0.0]), radiusM: 0.022, material: 'rope' }),
  Object.freeze({ id: 'starboard_wing_stay', from: Object.freeze([0, 4.0, 0]), to: Object.freeze([5.1, 2.0, 0.0]), radiusM: 0.022, material: 'rope' }),
  Object.freeze({ id: 'port_sheet_line', from: Object.freeze([-3.6, 1.8, 1.4]), to: Object.freeze([-1.3, 1.35, 2.1]), radiusM: 0.02, material: 'rope' }),
  Object.freeze({ id: 'starboard_sheet_line', from: Object.freeze([3.6, 1.8, 1.4]), to: Object.freeze([1.3, 1.35, 2.1]), radiusM: 0.02, material: 'rope' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 68,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.84,
  rudderTorqueNm: 14500,
  maxHullSpeedMps: 18.5,
  draftM: 0.0,
  displacementTons: 2.8,
  propulsionMode: 'wind_sail_glider',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [3.2, 4.25, 6.2], options: ['primary_plan'] },
    { id: 'trim', kind: 'wall', at: [0, 0.5, 0], yaw: 0, sizeM: [2.8, 2.4, 0.25], options: ['timber_trim'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'cockpit_deck', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 1.25, hz: 2.6, floorY: 0.5, ceiling: 2.4 },
      ],
      connectors: [],
      targets: [{ id: 'helm_focus', kind: 'room', at: [0, 0.5, -1.0] }],
      parts: [{ id: 'trim', roomId: 'cockpit_deck' }],
    },
    { id: 'timber_trim', kind: 'wall', material: 'timber' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_glider_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -0.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.45, z: -1.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -0.1 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_wing_trim_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.5, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 1.35, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.5, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_cockpit_locker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.5, z: 1.25 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0.85, z: 1.25 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.5, z: 1.25 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_bow_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.35, z: -2.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -1.7 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0.9 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0.2 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'glider_helm', kind: 'helm', socket: 'sock_glider_helm', at: Object.freeze([0, 1.45, -1.25]) }),
    Object.freeze({ id: 'wing_trim_control', kind: 'control', socket: 'sock_wing_trim_control', at: Object.freeze([1.15, 1.35, 0.0]) }),
    Object.freeze({ id: 'cockpit_locker', kind: 'storage', socket: 'sock_cockpit_locker', at: Object.freeze([-1.0, 0.85, 1.25]), accepts: Object.freeze(['tool', 'rope']), slots: 4 }),
    Object.freeze({ id: 'bow_lantern', kind: 'light', socket: 'sock_bow_lantern', at: Object.freeze([0, 1.35, -2.6]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([0, 0.5, 0.9]) }),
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
    { handle: bow, offset: [0, 0, -5.5] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 5.5] },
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_cliffcrosser_sail_glider', 'sky_airship_transit'); }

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
