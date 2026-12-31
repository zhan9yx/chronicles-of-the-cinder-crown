/**
 * Standalone Vessel -- c11_veh_silverlake_painted_pleasureboat (Silverlake Carved Pleasure Boat)
 * Wave S2W7-P2-02 (V-SKIFF, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 9.0m (144 vox), beam = 2.75m (44 vox), H = 4.25m (68 vox).
 * Walkable deck with vermilion-lacquered carved columns, tea bench, and thin XPBD silk canopy/sail.
 * Dry hollow bilge hull (fluidContainers closedShell: true, initialMass: 0).
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_silverlake_painted_pleasureboat';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'silk', 'stone']);

const P = Object.freeze({
  keelDark: 0x3b1d14,
  hullLower: 0x5c2b1e,
  hullMain: 0x7f1d1d,
  hullAlt: 0x991b1b,
  deckPlank: 0xb45309,
  mastWood: 0x78350f,
  sailMain: 0xf0e4bc,
  sailStripe: 0xf0da84,
  trimTeal: 0x0f766e,
  trimGold: 0xfacc15,
  metalDark: 0x1e293b,
  bannerBlue: 0x1e3a8a,
});

function buildHullGrid(options) {
  // 9.0m long (z: 144 vox), 2.75m wide (x: 44 vox), 4.25m tall (y: 68 vox)
  const g = new VoxelCraftGrid(44, 68, 144, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
  const cx = 22;
  const hullTimber = paint('timber', P.hullMain);
  const deckTimber = paint('timber', P.deckPlank);
  const darkTimber = paint('timber', P.keelDark);
  const brass = paint('metal', P.trimGold);

  for (let z = 0; z < 144; z++) {
    const u = Math.abs((z - 72) / 72); // 0 midship, 1 bow/stern tip
    const hw = Math.max(2, Math.round(2 + 19 * Math.pow(Math.max(0, 1 - u * u), 0.55)));
    const keelY = Math.round(1 + 7 * Math.pow(u, 1.8));
    const gunY = Math.round(16 + 5 * Math.pow(u, 1.5));
    // Keel & dry hollow bilge
    g.box(cx - hw, keelY, z, cx + hw, keelY + 3, z, darkTimber, 'timber');
    g.box(cx - hw, keelY + 3, z, cx - hw + 2, gunY, z, hullTimber, 'timber');
    g.box(cx + hw - 2, keelY + 3, z, cx + hw, gunY, z, hullTimber, 'timber');
    if (hw > 3 && z > 16 && z < 128) {
      g.box(cx - hw + 2, 7, z, cx + hw - 2, 8, z, deckTimber, 'timber');
    }
    // Teal & gold painted gunwale trim
    if (z % 12 === 0 && hw > 4) {
      g.box(cx - hw - 1, gunY - 2, z, cx - hw, gunY, z + 2, P.trimTeal, 'timber');
      g.box(cx + hw, gunY - 2, z, cx + hw + 1, gunY, z + 2, P.trimTeal, 'timber');
    }
  }
  // Curved carved vermilion pavilion columns (floor y=8 -> eaves y=48 => headroom = 2.50m)
  for (const pz of [38, 72, 106]) {
    g.box(cx - 17, 8, pz, cx - 15, 48, pz + 2, P.hullAlt, 'timber');
    g.box(cx + 15, 8, pz, cx + 17, 48, pz + 2, P.hullAlt, 'timber');
    g.box(cx - 18, 48, pz, cx + 18, 50, pz + 2, P.trimTeal, 'timber');
    g.box(cx - 19, 49, pz, cx + 19, 50, pz + 2, brass, 'brass');
  }
  // Longitudinal eaves beams
  g.box(cx - 17, 46, 36, cx - 15, 48, 108, P.mastWood, 'timber');
  g.box(cx + 15, 46, 36, cx + 17, 48, 108, P.mastWood, 'timber');
  // Central low tea table & cushioned seating benches
  g.box(cx - 6, 8, 62, cx + 6, 15, 82, P.mastWood, 'timber');
  g.box(cx - 7, 15, 61, cx + 7, 16, 83, brass, 'brass');
  g.box(cx - 14, 8, 60, cx - 10, 12, 84, deckTimber, 'timber');
  g.box(cx + 10, 8, 60, cx + 14, 12, 84, deckTimber, 'timber');
  // Short decorative fore lantern mast
  strand(g, [[cx, 16, 18], [cx, 62, 18]], P.mastWood, 1.2, 'timber');
  g.box(cx - 2, 58, 16, cx + 2, 64, 20, brass, 'brass');

  options.inspectGrid?.(g, 'root');
  return buildCraftAssetHandle(entryId, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Silverlake Carved Pleasure Boat',
  category: 'vessel',
  classCode: 'V-SKIFF',
  targetLengthM: 9.0,
  targetBeamM: 2.75,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Vermilion-lacquered lake pleasure skiff with carved pavilion columns, teal-and-gold trim, low tea table, and silk awning.',
  tags: Object.freeze(['c11', 'vessel', 'rivercraft', 'pleasure_boat', 'slow_life', 'dry_hull']),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'silverlake_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 1650,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 1.0, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'pavilion_silk_canopy',
    kind: 'canopy',
    position: Object.freeze([0, 3.2, 0]),
    size: Object.freeze([2.4, 4.4]),
    rotation: Object.freeze([-1.570796, 0, 0]),
    tint: P.sailMain,
    pin: 'top',
    amplitude: 0.06,
    phase: 0,
  }),
  Object.freeze({
    id: 'fore_lateen_skiff_sail',
    kind: 'sail',
    position: Object.freeze([0, 2.9, -2.9]),
    size: Object.freeze([1.8, 1.8]),
    rotation: Object.freeze([0, 0.1, 0]),
    tint: P.sailStripe,
    pin: 'top',
    amplitude: 0.1,
    phase: 0.85,
  }),
  Object.freeze({
    id: 'stern_lake_pennant',
    kind: 'pennant',
    position: Object.freeze([0, 2.3, 4.2]),
    size: Object.freeze([1.2, 0.65]),
    rotation: Object.freeze([0, 1.570796, 0]),
    tint: P.bannerBlue,
    pin: 'left',
    amplitude: 0.12,
    phase: 1.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'fore_mast_stay', from: Object.freeze([0, 3.9, -3.375]), to: Object.freeze([0, 1.3, -4.4]), radiusM: 0.018, material: 'rope' }),
  Object.freeze({ id: 'port_mast_shroud', from: Object.freeze([0, 3.9, -3.375]), to: Object.freeze([-1.1, 1.1, -3.1]), radiusM: 0.016, material: 'rope' }),
  Object.freeze({ id: 'starboard_mast_shroud', from: Object.freeze([0, 3.9, -3.375]), to: Object.freeze([1.1, 1.1, -3.1]), radiusM: 0.016, material: 'rope' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 24,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.72,
  rudderTorqueNm: 5400,
  maxHullSpeedMps: 6.8,
  draftM: 0.45,
  displacementTons: 2.2,
  propulsionMode: 'lake_sail_and_oar_skiff',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [2.75, 4.25, 9.0], options: ['primary_plan'] },
    { id: 'pavilion_trim', kind: 'wall', at: [0, 0.5, 0], yaw: 0, sizeM: [2.0, 2.5, 0.25], options: ['lacquer_trim'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'pavilion_deck', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 1.0, hz: 2.4, floorY: 0.5, ceiling: 2.5 },
      ],
      connectors: [],
      targets: [{ id: 'tea_table_focus', kind: 'room', at: [0, 0.5, 0] }],
      parts: [{ id: 'pavilion_trim', roomId: 'pavilion_deck' }],
    },
    { id: 'lacquer_trim', kind: 'wall', material: 'timber' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_skiff_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 3.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_tea_seat_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.5, z: 0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.75, y: 0.75, z: 0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0.5, z: 0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_bow_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -2.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.7, z: -3.375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: -2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 0.7 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'skiff_helm', kind: 'helm', socket: 'sock_skiff_helm', at: Object.freeze([0, 1.1, 3.4]) }),
    Object.freeze({ id: 'tea_seat_port', kind: 'seat', socket: 'sock_tea_seat_port', at: Object.freeze([-0.75, 0.75, 0]) }),
    Object.freeze({ id: 'bow_lantern', kind: 'light', socket: 'sock_bow_lantern', at: Object.freeze([0, 3.7, -3.375]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([0, 0.5, 1.4]) }),
  ]),
});

function __origBuildW13(idOrOpts = {}, maybeCtx = {}) {
  const options = idOrOpts && typeof idOrOpts === 'object' ? idOrOpts : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const handle = buildHullGrid(options);
  handle.entryId = entryId;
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_silverlake_painted_pleasureboat', 'skiff_riverboat'); }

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
