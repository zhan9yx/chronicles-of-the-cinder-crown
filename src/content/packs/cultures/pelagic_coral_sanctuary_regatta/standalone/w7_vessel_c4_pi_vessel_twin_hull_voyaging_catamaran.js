/**
 * Standalone Vessel -- c4_pi_vessel_twin_hull_voyaging_catamaran (Pelagic Twin-Hull Voyaging Catamaran)
 * Wave S2W7-P2-03 (V-COAST, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 19.0m (segmented bow 5.5m / mid 8.0m / stern 5.5m), beam = 5.5m, H = 9.0m.
 * Twin planked outrigger hulls bridged by walkable cross-deck + central shelter cabin
 * (floor y = 1.00m, roof underside y = 3.50m -> headroom 2.50m >= 2.2m).
 * Dry hollow bilge shells (fluidContainers closedShell: true, initialMass: 0).
 * Pure-data XPBD crab-claw sails (clothParts) + riggingLines + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_pi_vessel_twin_hull_voyaging_catamaran';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'silk', 'stone']);

const P = Object.freeze({
  hullDark: 0x3b2618,
  hullMain: 0x7c4f2b,
  deckPlank: 0xc29b6b,
  coralTrim: 0xbe123c,
  tealAccent: 0x0f766e,
  brassTrim: 0xd97706,
  sailCream: 0xf0e4bc,
  ironDark: 0x1e293b,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  // 5.5m long (z: 88 vox), 5.5m wide (x: 88 vox), 7.5m tall (y: 120 vox to carry bowsprit, forestay & jib spars)
  const g = makeGrid(88, 120, 88);
  const hull = paint('timber', P.hullMain);
  const darkWood = paint('timber', P.hullDark);
  const brass = paint('metal', P.brassTrim);
  const rope = paint('timber', 0x5c4632);

  for (const hcx of [16, 72]) {
    for (let z = 0; z < 88; z++) {
      const t = z / 87;
      const hw = Math.max(2, Math.round(2 + 10 * Math.pow(t, 0.72)));
      const keelY = Math.round(12 - 10 * Math.pow(t, 0.8));
      const gunY = Math.round(22 + 4 * t);
      g.box(hcx - hw, keelY, z, hcx + hw, keelY + 3, z, P.hullDark, 'timber');
      g.box(hcx - hw, keelY + 3, z, hcx - hw + 2, gunY, z, hull, 'timber');
      g.box(hcx + hw - 2, keelY + 3, z, hcx + hw, gunY, z, hull, 'timber');
      if (z % 16 === 0) {
        g.box(hcx - hw - 1, gunY - 2, z, hcx + hw + 1, gunY, z + 2, P.coralTrim, 'timber');
      }
    }
  }
  // Forward cross-aka bridge beam
  g.box(16, 16, 62, 72, 20, 74, darkWood, 'timber');
  // Timber deck knees anchoring bowsprit base into bridge beam and inner hulls
  g.box(38, 16, 62, 50, 22, 87, darkWood, 'timber');
  g.box(40, 20, 70, 48, 25, 87, hull, 'timber');

  // Timber bowsprit extending forward from cross-aka bridge beam past both bows to z = 2 (z_world = -9.38m)
  strand(g, [[44, 20, 86], [44, 30, 4]], darkWood, 2.0, 'timber');
  g.box(41, 28, 2, 47, 33, 8, brass, 'brass'); // bowsprit tip stay collar
  g.box(41, 22, 46, 47, 27, 50, brass, 'brass'); // mid lashing band
  // Lateral whisker stays / knees bracing bowsprit cleanly onto twin hulls
  strand(g, [[22, 22, 34], [44, 27, 24]], darkWood, 1.3, 'timber');
  strand(g, [[66, 22, 34], [44, 27, 24]], darkWood, 1.3, 'timber');
  strand(g, [[20, 21, 66], [44, 24, 56]], darkWood, 1.2, 'timber');
  strand(g, [[68, 21, 66], [44, 24, 56]], darkWood, 1.2, 'timber');
  // Forward dolphin-striker stay from bowsprit down to cross-aka bridge
  strand(g, [[44, 28, 16], [44, 17, 64]], rope, 0.9, 'timber');

  // Taut diagonal forestay rising from bowsprit tip [44,30,6] to bow/mid seam [44,114,87] (continues to masthead)
  strand(g, [[44, 30, 6], [44, 114, 87]], rope, 1.1, 'timber');
  // Raked jib spar / luff stay anchored directly onto bowsprit supporting fore_jib_sail ([0, 4.4, -5.8])
  // fore_jib_sail rotated [0.18,0,0] spans y_vox = 49 (z=55) to y_vox = 96 (z=64) across x = 25..63
  strand(g, [[44, 24, 48], [44, 49, 55]], darkWood, 1.3, 'timber');
  strand(g, [[44, 49, 55], [44, 96, 64]], darkWood, 1.2, 'timber');
  // Upper jib yard & lower jib boom anchoring top and bottom edges of maroon fore_jib_sail
  g.box(24, 95, 62, 64, 98, 66, darkWood, 'timber');
  g.box(24, 48, 53, 64, 51, 57, darkWood, 'timber');
  g.box(41, 94, 61, 47, 99, 67, brass, 'brass');
  g.box(41, 47, 52, 47, 52, 58, brass, 'brass');
  // Upper halyard lashing connecting jib head straight into main diagonal forestay
  strand(g, [[44, 96, 64], [44, 96, 70]], rope, 1.0, 'timber');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // 8.0m long (z: 128 vox), 5.5m wide (x: 88 vox), 9.0m tall (y: 144 vox)
  const g = makeGrid(88, 144, 128);
  const cx = 44;
  const hull = paint('timber', P.hullMain);
  const deck = paint('timber', P.deckPlank);
  const brass = paint('metal', P.brassTrim);

  // Twin parallel dry hollow hulls
  for (const hcx of [16, 72]) {
    g.box(hcx - 12, 2, 0, hcx + 12, 6, 127, P.hullDark, 'timber');
    g.box(hcx - 12, 6, 0, hcx - 9, 20, 127, hull, 'timber');
    g.box(hcx + 9, 6, 0, hcx + 12, 20, 127, hull, 'timber');
    g.box(hcx - 10, 14, 0, hcx + 10, 16, 127, deck, 'timber');
  }
  // Cross-deck bridge platform spanning twin hulls (floor y = 16 -> 1.00m)
  g.box(12, 14, 8, 76, 16, 120, deck, 'timber');
  for (const bz of [16, 48, 80, 112]) {
    g.box(10, 11, bz - 2, 78, 14, bz + 2, P.hullDark, 'timber');
  }
  // Central open-air shelter cabin: floor y=16 -> roof underside y=56 (headroom = 40 vox = 2.50m >= 2.2m)
  g.box(cx - 18, 16, 36, cx + 18, 56, 92, P.tealAccent, 'timber');
  g.clearBox(cx - 15, 16, 40, cx + 15, 56, 88);
  // Fore & aft cabin entrance openings
  g.clearBox(cx - 8, 16, 36, cx + 8, 48, 42);
  g.clearBox(cx - 8, 16, 86, cx + 8, 48, 92);
  // Sloped thatch/timber cabin roof
  g.box(cx - 22, 56, 32, cx + 22, 60, 96, P.hullDark, 'timber');
  g.box(cx - 20, 60, 34, cx + 20, 62, 94, brass, 'brass');
  // Central voyaging mast rising to y = 140 (8.75m)
  g.box(cx - 3, 16, 20, cx + 3, 140, 26, P.hullDark, 'timber');
  g.box(cx - 4, 132, 19, cx + 4, 140, 27, brass, 'brass');
  // Continuation of diagonal forestay from bow/mid seam [44, 114, 0] right into masthead brass collar
  strand(g, [[cx, 114, 0], [cx, 136, 22]], paint('timber', 0x5c4632), 1.1, 'timber');
  // Timber bowsprit heel scarf joint tying mid cross-deck smoothly into bow segment
  g.box(cx - 6, 16, 0, cx + 6, 22, 24, P.hullDark, 'timber');
  // Aft cargo crate on deck
  g.box(cx - 10, 16, 98, cx + 10, 26, 112, P.hullDark, 'timber');
  g.box(cx - 10, 25, 98, cx + 10, 27, 112, brass, 'brass');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // 5.5m long (z: 88 vox), 5.5m wide (x: 88 vox), 4.0m tall (y: 64 vox)
  const g = makeGrid(88, 64, 88);
  const hull = paint('timber', P.hullMain);

  for (const hcx of [16, 72]) {
    for (let z = 0; z < 88; z++) {
      const t = 1 - z / 87;
      const hw = Math.max(2, Math.round(2 + 10 * Math.pow(t, 0.72)));
      const keelY = Math.round(2 + 10 * Math.pow(1 - t, 1.05));
      const gunY = Math.round(22 + 4 * (1 - t));
      g.box(hcx - hw, keelY, z, hcx + hw, keelY + 3, z, P.hullDark, 'timber');
      g.box(hcx - hw, keelY + 3, z, hcx - hw + 2, gunY, z, hull, 'timber');
      g.box(hcx + hw - 2, keelY + 3, z, hcx + hw, gunY, z, hull, 'timber');
    }
    // Twin stern steering oars
    strand(g, [[hcx, 20, 74], [hcx, 4, 86]], P.hullDark, 1.4, 'timber');
  }
  // Aft cross-aka bridge beam
  g.box(16, 16, 14, 72, 20, 26, P.hullDark, 'timber');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${entryId}_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Pelagic Twin-Hull Voyaging Catamaran',
  category: 'vessel',
  classCode: 'V-COAST',
  targetLengthM: 19.0,
  targetBeamM: 5.5,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Twin-hull ocean voyaging catamaran bridged by a planked cross-deck, teal sanctuary shelter cabin, and crab-claw sails.',
  tags: Object.freeze(['c4', 'pelagic', 'vessel', 'catamaran', 'voyager', 'dry_hull']),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'catamaran_port_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 4800,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: -1.75, y: 1.0, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'main_crab_claw_sail',
    position: Object.freeze([0, 5.2, -2.5]),
    size: Object.freeze([4.2, 4.4, 0.12]),
    rotation: Object.freeze([0, 0.1, 0]),
    tint: P.sailCream,
    pin: 'leading_edge',
    amplitude: 0.14,
    phase: 0,
  }),
  Object.freeze({
    id: 'fore_jib_sail',
    position: Object.freeze([0, 4.4, -5.8]),
    size: Object.freeze([2.4, 3.0, 0.1]),
    rotation: Object.freeze([0.18, 0, 0]),
    tint: P.coralTrim,
    pin: 'leading_edge',
    amplitude: 0.12,
    phase: 0.85,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'cat_forestay', from: Object.freeze([0, 8.6, -2.5]), to: Object.freeze([0, 1.5, -8.8]), radiusM: 0.03, material: 'rope' }),
  Object.freeze({ id: 'cat_backstay', from: Object.freeze([0, 8.6, -2.5]), to: Object.freeze([0, 3.8, 3.2]), radiusM: 0.03, material: 'rope' }),
  Object.freeze({ id: 'port_shroud', from: Object.freeze([0, 8.2, -2.5]), to: Object.freeze([-2.2, 1.25, -2.5]), radiusM: 0.025, material: 'rope' }),
  Object.freeze({ id: 'starboard_shroud', from: Object.freeze([0, 8.2, -2.5]), to: Object.freeze([2.2, 1.25, -2.5]), radiusM: 0.025, material: 'rope' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 118,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.86,
  rudderTorqueNm: 31000,
  maxHullSpeedMps: 13.2,
  draftM: 0.72,
  displacementTons: 14.4,
  propulsionMode: 'twin_hull_crab_claw_sail',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [5.5, 9.0, 19.0], options: ['primary_plan'] },
    { id: 'shelter_trim', kind: 'wall', at: [0, 1.0, 0], yaw: 0, sizeM: [2.2, 2.5, 0.25], options: ['teal_trim'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'bridge_deck_shelter', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 1.6, hz: 2.6, floorY: 1.0, ceiling: 2.5 },
      ],
      connectors: [],
      targets: [{ id: 'helm_focus', kind: 'room', at: [0, 1.0, -1.8] }],
      parts: [{ id: 'shelter_trim', roomId: 'bridge_deck_shelter' }],
    },
    { id: 'teal_trim', kind: 'wall', material: 'timber' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_catamaran_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 3.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 4.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.9 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_deck_crate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 1.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.5, z: 2.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 1.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_cabin_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.2, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: -0.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 1.0, z: 0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 1.0, z: 0.4 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 1.0, z: 0 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'catamaran_helm', kind: 'helm', socket: 'sock_catamaran_helm', at: Object.freeze([0, 1.4, 4.2]) }),
    Object.freeze({ id: 'deck_crate', kind: 'storage', socket: 'sock_deck_crate', at: Object.freeze([0, 1.5, 2.4]), accepts: Object.freeze(['supply_crate', 'rope', 'tool']), slots: 8 }),
    Object.freeze({ id: 'cabin_lantern', kind: 'light', socket: 'sock_cabin_lantern', at: Object.freeze([0, 3.2, 0]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([-1.75, 1.0, 0.4]) }),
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
    { handle: bow, offset: [0, 0, -6.75] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 6.75] },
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c4_pi_vessel_twin_hull_voyaging_catamaran', 'ship_standard'); }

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
