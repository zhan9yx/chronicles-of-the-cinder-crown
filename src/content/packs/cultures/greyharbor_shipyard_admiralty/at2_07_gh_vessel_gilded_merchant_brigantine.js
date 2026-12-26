/**
 * Greyharbor Gilded Merchant Brigantine -- c4_gh_vessel_gilded_merchant_brigantine
 * Wave S2W7-P2-03 (V-MED, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 29.0m (segmented bow 9.0m / mid 11.0m / stern 9.0m), beam = 7.5m, H = 11.25m.
 * Walkable multi-deck: lower cargo hold floor y = 0.625m (ceiling 3.00m -> headroom 2.375m),
 * main weather deck y = 3.125m, stern cabin floor y = 3.125m (ceiling 5.625m -> headroom 2.50m >= 2.3m).
 * Dry hollow bilge hull (fluidContainers closedShell: true, initialMass: 0).
 * Preserves entryId, spec, furnishingMeta (storageProfile.slots === sum(storage slots) = 16).
 * Pure-data XPBD sails (clothParts) + riggingLines + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_gh_vessel_gilded_merchant_brigantine';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'silk', 'stone']);

const P = Object.freeze({
  teakDark: 0x3b2314,
  teakMain: 0x633b22,
  teakLight: 0x9c6841,
  deckPlank: 0xb88b5a,
  copperHull: 0x9c5a3c,
  navyBulwark: 0x1e3a5f,
  goldGilt: 0xe6b84c,
  ironDark: 0x262c36,
  sailCream: 0xf2e8d2,
  pennantNavy: 0x1e3a8a,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  // 9.0m long (z: 144 vox), 7.5m wide (x: 120 vox), 10.5m tall (y: 168 vox)
  const g = makeGrid(120, 168, 144);
  const cx = 60;
  const hull = paint('timber', P.teakMain);
  const deck = paint('timber', P.deckPlank);
  const gilt = paint('metal', P.goldGilt);

  for (let z = 0; z < 144; z++) {
    const t = z / 143;
    const hw = Math.max(4, Math.round(4 + 54 * Math.pow(t, 0.7)));
    const keelY = Math.round(14 - 12 * Math.pow(t, 0.8));
    const deckY = 50;
    const bulY = 66 + Math.round(8 * (1 - t));
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, P.copperHull, 'iron');
    if (z <= 5 || hw <= 8) {
      g.box(cx - hw, keelY + 4, z, cx + hw, bulY, z, hull, 'timber');
    } else {
      g.box(cx - hw, keelY + 4, z, cx - hw + 5, bulY, z, hull, 'timber');
      g.box(cx + hw - 5, keelY + 4, z, cx + hw, bulY, z, hull, 'timber');
    }
    // Navy upper bulwark & gilded waist stripe
    g.box(cx - hw, deckY + 2, z, cx - hw + 3, bulY, z, P.navyBulwark, 'timber');
    g.box(cx + hw - 3, deckY + 2, z, cx + hw, bulY, z, P.navyBulwark, 'timber');
    if (z % 16 === 0) {
      g.box(cx - hw - 1, deckY, z, cx - hw, deckY + 3, z + 3, gilt, 'brass');
      g.box(cx + hw, deckY, z, cx + hw + 1, deckY + 3, z + 3, gilt, 'brass');
    }
    if (hw > 8) {
      g.box(cx - hw + 4, deckY - 2, z, cx + hw - 4, deckY, z, deck, 'timber');
    }
  }
  // Gilded sea-lion figurehead & stout bowsprit
  strand(g, [[cx, 58, 44], [cx, 78, 2]], P.teakDark, 2.8, 'timber');
  g.box(cx - 5, 50, 14, cx + 5, 64, 28, gilt, 'brass');
  // Foremast rising to y = 164 (10.25m)
  g.box(cx - 4, 50, 96, cx + 4, 164, 104, P.teakDark, 'timber');
  g.box(cx - 48, 132, 98, cx + 48, 136, 102, P.teakDark, 'timber');
  g.box(cx - 6, 128, 94, cx + 6, 132, 106, gilt, 'brass');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // 11.0m long (z: 176 vox), 7.5m wide (x: 120 vox), 11.25m tall (y: 180 vox)
  const g = makeGrid(120, 180, 176);
  const cx = 60;
  const hw = 58;
  const hull = paint('timber', P.teakMain);
  const deck = paint('timber', P.deckPlank);
  const gilt = paint('metal', P.goldGilt);

  // Coppered keel & dry hollow lower cargo hold (floor y=10 -> ceiling y=48 => 2.375m headroom)
  g.box(cx - hw + 6, 2, 0, cx + hw - 6, 6, 175, P.copperHull, 'iron');
  g.box(cx - hw, 6, 0, cx + hw, 10, 175, P.teakDark, 'timber');
  g.box(cx - hw + 5, 9, 0, cx + hw - 5, 10, 175, P.teakLight, 'timber');
  // Outer planked walls & navy bulwarks
  g.box(cx - hw, 10, 0, cx - hw + 5, 50, 175, hull, 'timber');
  g.box(cx + hw - 5, 10, 0, cx + hw, 50, 175, hull, 'timber');
  g.box(cx - hw, 50, 0, cx - hw + 4, 66, 175, P.navyBulwark, 'timber');
  g.box(cx + hw - 4, 50, 0, cx + hw, 66, 175, P.navyBulwark, 'timber');
  g.box(cx - hw - 1, 48, 0, cx - hw, 51, 175, gilt, 'brass');
  g.box(cx + hw, 48, 0, cx + hw + 1, 51, 175, gilt, 'brass');
  // Main weather deck with open cargo hatch coaming
  g.box(cx - hw + 5, 48, 0, cx + hw - 5, 50, 175, deck, 'timber');
  g.clearBox(cx - 20, 48, 60, cx + 20, 50, 124);
  g.box(cx - 22, 50, 58, cx + 22, 55, 60, P.teakDark, 'timber');
  g.box(cx - 22, 50, 124, cx + 22, 55, 126, P.teakDark, 'timber');
  g.box(cx - 22, 50, 58, cx - 20, 55, 126, P.teakDark, 'timber');
  g.box(cx + 20, 50, 58, cx + 22, 55, 126, P.teakDark, 'timber');

  // Main mast rising to y = 176 (11.0m) + lower/upper yardarms
  g.box(cx - 5, 10, 30, cx + 5, 176, 40, P.teakDark, 'timber');
  g.box(cx - 54, 146, 33, cx + 54, 150, 37, P.teakDark, 'timber');
  g.box(cx - 42, 106, 33, cx + 42, 110, 37, P.teakDark, 'timber');
  g.box(cx - 7, 142, 28, cx + 7, 146, 42, gilt, 'brass');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // 9.0m long (z: 144 vox), 7.5m wide (x: 120 vox), 9.0m tall (y: 144 vox)
  const g = makeGrid(120, 144, 144);
  const cx = 60;
  const hull = paint('timber', P.teakMain);
  const deck = paint('timber', P.deckPlank);
  const gilt = paint('metal', P.goldGilt);

  for (let z = 0; z < 144; z++) {
    const t = 1 - z / 143;
    const hw = Math.max(28, Math.round(28 + 30 * Math.pow(t, 0.55)));
    const keelY = Math.round(2 + 12 * Math.pow(1 - t, 1.1));
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, P.copperHull, 'iron');
    if (z >= 139) {
      g.box(cx - hw, keelY + 4, z, cx + hw, 66, z, hull, 'timber');
      g.box(cx - hw + 4, 52, z, cx + hw - 4, 62, z, P.navyBulwark, 'timber');
    } else {
      g.box(cx - hw, keelY + 4, z, cx - hw + 5, 66, z, hull, 'timber');
      g.box(cx + hw - 5, keelY + 4, z, cx + hw, 66, z, hull, 'timber');
    }
    g.box(cx - hw + 4, 48, z, cx + hw - 4, 50, z, deck, 'timber');
  }
  // Aft captain cabin & quarterdeck (floor y=50 -> ceiling y=90 => headroom 2.50m >= 2.3m)
  g.box(cx - 38, 50, 12, cx + 38, 90, 118, P.navyBulwark, 'timber');
  g.clearBox(cx - 34, 50, 16, cx + 34, 90, 114);
  g.clearBox(cx - 10, 50, 12, cx + 10, 82, 18);
  g.box(cx - 40, 90, 10, cx + 40, 94, 120, deck, 'timber');
  g.box(cx - 42, 92, 8, cx + 42, 96, 122, gilt, 'brass');
  // Helm wheel pedestal on quarterdeck
  g.box(cx - 4, 94, 42, cx + 4, 110, 48, P.teakDark, 'timber');
  g.box(cx - 8, 106, 40, cx + 8, 116, 44, gilt, 'brass');
  // Stern rudder blade
  g.box(cx - 3, 10, 136, cx + 3, 48, 143, P.teakDark, 'timber');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${entryId}_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Greyharbor Gilded Sea-Lion Twin-Mast Armed Merchant Brigantine',
  category: 'vessel',
  classCode: 'V-MED',
  targetLengthM: 29.0,
  targetBeamM: 7.5,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  contributionSpec: Object.freeze({
    comfortScoreDelta: 8,
    displaySlotCapacity: 4,
    storageSlotCapacity: 16,
    customerSeatCapacity: 2,
    lightRadiusM: 4,
  }),
  tags: Object.freeze(['c4', 'greyharbor', 'vessel', 'brigantine', 'merchant_ship', 'dry_hull']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_brigantine_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.875, z: 9.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.9, z: 8.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.875, z: 9.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'helm_poop_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.875, z: 9.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.9, z: 8.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.875, z: 10.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'quarterdeck_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2, y: 5.875, z: 10.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 6.2, z: 10.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 5.875, z: 10.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'main_cargo_hold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 3.125, z: 0.6 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: 0.6 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 3.125, z: 0.6 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'foredeck_mooring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: -10.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: -11.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: -9.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_main_hold_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 3.125, z: 0.4 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.125, z: 0.4 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 3.125, z: 0.4 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_cabin_locker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 3.125, z: 8.2 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 3.85, z: 8.2 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 3.125, z: 8.2 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_midship_cargo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 3.125, z: 0.4 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 3.125, z: 0.4 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 3.125, z: 0.4 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 0.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: -0.5 }), yaw: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'admiralty_merchant_brigantine',
  surfaceTopY: 3.125,
  storageProfile: Object.freeze({
    slots: 16,
    capacityKg: 1200,
  }),
  articulations: Object.freeze([
    Object.freeze({ node: 'helm_ship_wheel', kind: 'rotary_wheel', axis: 'z', pivotLocal: Object.freeze({ x: 0, y: 6.9, z: 8.6 }) }),
  ]),
  interactionSockets,
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brigantine_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 54000,
    spillRimY: 3.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 3.125, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'main_course_sail',
    position: Object.freeze([0, 7.6, -2.9]),
    size: Object.freeze([6.4, 3.8, 0.14]),
    rotation: Object.freeze([0, 0.06, 0]),
    tint: P.sailCream,
    pin: 'top_edge',
    amplitude: 0.15,
    phase: 0,
  }),
  Object.freeze({
    id: 'fore_topsail',
    position: Object.freeze([0, 6.9, -7.7]),
    size: Object.freeze([5.6, 3.2, 0.12]),
    rotation: Object.freeze([0, 0.06, 0]),
    tint: P.sailCream,
    pin: 'top_edge',
    amplitude: 0.14,
    phase: 0.85,
  }),
  Object.freeze({
    id: 'admiralty_masthead_pennant',
    position: Object.freeze([0, 10.6, -2.1]),
    size: Object.freeze([0.1, 0.9, 2.4]),
    rotation: Object.freeze([0, 0, 0]),
    tint: P.pennantNavy,
    pin: 'leading_edge',
    amplitude: 0.18,
    phase: 1.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'main_forestay', from: Object.freeze([0, 10.8, -3.2]), to: Object.freeze([0, 4.9, -14.2]), radiusM: 0.04, material: 'rope' }),
  Object.freeze({ id: 'main_backstay', from: Object.freeze([0, 10.8, -3.2]), to: Object.freeze([0, 5.9, 9.5]), radiusM: 0.04, material: 'rope' }),
  Object.freeze({ id: 'port_main_shroud', from: Object.freeze([0, 10.4, -3.2]), to: Object.freeze([-3.55, 4.1, -3.2]), radiusM: 0.035, material: 'rope' }),
  Object.freeze({ id: 'starboard_main_shroud', from: Object.freeze([0, 10.4, -3.2]), to: Object.freeze([3.55, 4.1, -3.2]), radiusM: 0.035, material: 'rope' }),
  Object.freeze({ id: 'fore_shroud_port', from: Object.freeze([0, 10.0, -7.8]), to: Object.freeze([-3.1, 4.1, -7.8]), radiusM: 0.032, material: 'rope' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 245,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.82,
  rudderTorqueNm: 76000,
  maxHullSpeedMps: 11.4,
  draftM: 1.85,
  displacementTons: 118,
  propulsionMode: 'twin_mast_brigantine_sail',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [7.5, 11.25, 29.0], options: ['primary_plan'] },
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
      targets: [{ id: 'helm_focus', kind: 'room', at: [0, 3.125, 7.2] }],
      parts: [{ id: 'cabin_bulkhead', roomId: 'main_deck_and_cabin' }],
    },
    { id: 'timber_bulkhead', kind: 'wall', material: 'timber' },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'helm_wheel_control', kind: 'helm', socket: 'helm_poop_wheel', at: Object.freeze([0, 6.9, 8.6]) }),
    Object.freeze({ id: 'quarterdeck_captain_seat', kind: 'seat', socket: 'quarterdeck_bench', at: Object.freeze([1.5, 6.2, 10.8]) }),
    Object.freeze({ id: 'main_hold_storage', kind: 'storage', socket: 'main_cargo_hold', at: Object.freeze([0, 3.125, 0.4]), accepts: Object.freeze(['trade_crate', 'spice_barrel', 'silk_bale', 'supply_chest']), slots: 12 }),
    Object.freeze({ id: 'cabin_locker_storage', kind: 'storage', socket: 'sock_cabin_locker', at: Object.freeze([-1.6, 3.85, 8.2]), accepts: Object.freeze(['sea_chart', 'ship_logbook', 'gold_bullion_chest', 'brass_sextant']), slots: 4 }),
    Object.freeze({ id: 'midship_cargo_bay', kind: 'cargo', socket: 'sock_midship_cargo', at: Object.freeze([0.5, 3.125, 0.4]), accepts: Object.freeze(['trade_crate', 'spice_barrel', 'silk_bale', 'cargo_crate', 'crate', 'barrel', 'wine_barrel', 'ale_cask', 'parcel', 'burlap_sack']), clearanceM: Object.freeze([1.6, 1.4, 1.8]) }),
    Object.freeze({ id: 'chart_lectern_surface', kind: 'surface', socket: 'sock_brigantine_helm', at: Object.freeze([1.1, 6.75, 8.8]), accepts: Object.freeze(['sea_chart', 'brass_sextant', 'ship_logbook', 'deck_lantern']), clearanceM: Object.freeze([0.75, 0.55, 0.65]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([0, 0.625, 0.8]) }),
  ]),
});

function combineParts(parts) {
  const children = [];
  const buffers = [];
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const p of parts) {
    const [ox, oy, oz] = p.offset;
    p.handle.object3D.position = { x: ox, y: oy, z: oz };
    children.push(p.handle.object3D);
    const pBufs = p.handle.object3D?.buffers ?? p.handle.buffers ?? (p.handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
    for (const b of pBufs) {
      buffers.push(b);
      if (b?.positions) {
        for (let i = 0; i < b.positions.length; i += 3) {
          const x = b.positions[i] + ox;
          const y = b.positions[i + 1] + oy;
          const z = b.positions[i + 2] + oz;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let rawExposedFaceCount = 0;
  let solidVoxels = 0;
  let maxDistinctColors = 0;
  const distinctColors = new Set();
  for (const p of parts) {
    const st = p.handle.stats ?? p.handle.object3D?.userData?.stats ?? null;
    if (st) {
      if (Number.isFinite(st.vertexCount)) vertexCount += st.vertexCount;
      if (Number.isFinite(st.triangleCount)) triangleCount += st.triangleCount;
      if (Number.isFinite(st.quadCount)) quadCount += st.quadCount;
      if (Number.isFinite(st.rawExposedFaceCount)) rawExposedFaceCount += st.rawExposedFaceCount;
      if (Number.isFinite(st.solidVoxels)) solidVoxels += st.solidVoxels;
      if (Number.isFinite(st.distinctColorCount) && st.distinctColorCount > maxDistinctColors) {
        maxDistinctColors = st.distinctColorCount;
      }
    }
  }
  if (vertexCount === 0) {
    for (const b of buffers) {
      if (b?.positions) vertexCount += Math.floor(b.positions.length / 3);
      if (b?.indices) triangleCount += Math.floor(b.indices.length / 3);
    }
  }
  for (const b of buffers) {
    const cols = b?.colors;
    if (cols && cols.length >= 3) {
      for (let i = 0; i < cols.length; i += 3) {
        const key = (Math.round(cols[i] * 255) << 16) | (Math.round(cols[i + 1] * 255) << 8) | Math.round(cols[i + 2] * 255);
        distinctColors.add(key);
      }
    }
  }
  const distinctColorCount = distinctColors.size > 0 ? distinctColors.size : maxDistinctColors;
  const drawCalls = buffers.length;
  const greedyCompressionRatio = rawExposedFaceCount > 0 ? +(quadCount / rawExposedFaceCount).toFixed(4) : 1;
  const stats = Object.freeze({
    vertexCount,
    triangleCount,
    quadCount,
    rawExposedFaceCount,
    drawCalls,
    solidVoxels,
    distinctColorCount,
    hasBakedAO: true,
    greedyCompressionRatio,
    voxelSizeMeters: VS,
  });
  const bounds = {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
  return {
    id: entryId,
    entryId,
    bounds,
    stats,
    object3D: { name: entryId, children, buffers, userData: { assetId: entryId, bounds, stats } },
    buffers,
    dispose() {
      for (const p of parts) p.handle.dispose?.();
    },
  };
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const options = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const bow = buildBow(options);
  const mid = buildMid(options);
  const stern = buildStern(options);
  const handle = combineParts([
    { handle: bow, offset: [0, 0, -10.0] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 10.0] },
  ]);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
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
  furnishingMeta,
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c4_gh_vessel_gilded_merchant_brigantine', 'ship_standard'); }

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
