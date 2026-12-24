/**
 * Standalone Vessel -- c4_mf_vessel_poled_bamboo_apothecary_raft (Mistfen Poled Bamboo Apothecary Raft)
 * Wave S2W7-P2-03 (V-SKIFF, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 8.0m (128 vox), beam = 3.0m (48 vox), H = 3.75m (60 vox).
 * Lashed bamboo-timber pontoon deck with apothecary herb rack, canopy frame (headroom 2.4m),
 * dry hollow bilge box (fluidContainers closedShell: true, initialMass: 0).
 * Pure-data XPBD awning/sail (clothParts) + riggingLines + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_mf_vessel_poled_bamboo_apothecary_raft';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'silk', 'stone']);

const P = Object.freeze({
  bambooDark: 0x5c532d,
  bambooMain: 0x8a7e44,
  bambooLight: 0xb5a664,
  deckPlank: 0x7c5a3a,
  ropeHem: 0xa68959,
  awningMoss: 0x3f6212,
  sailCream: 0xe7e0c9,
  brassTrim: 0xb45309,
  ironDark: 0x27272a,
});

function buildHullGrid(options) {
  // 8.0m long (z: 128 vox), 3.0m wide (x: 48 vox), 3.75m tall (y: 60 vox)
  const g = new VoxelCraftGrid(48, 60, 128, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
  const cx = 24;
  const bamboo = paint('timber', P.bambooMain);
  const bambooNode = paint('timber', P.bambooDark);
  const bambooRim = paint('timber', P.bambooLight);
  const deck = paint('timber', P.deckPlank);
  const brass = paint('metal', P.brassTrim);
  const iron = paint('metal', P.ironDark);
  const rope = paint('timber', P.ropeHem);
  const awningDark = paint('timber', 0x2f4810);
  const awningMid = paint('timber', P.awningMoss);
  const gourd = paint('timber', 0xc9923d);
  const ceramic = paint('glaze', 0xd6d3c4);
  const herbGreen = paint('timber', 0x5c7c2c);
  const crateWood = paint('timber', 0x6b4b2f);

  // 1. Nine curved, segmented parallel bamboo raft logs with upturned bows & sterns + node rings
  for (let lx = 6; lx <= 42; lx += 4.5) {
    const ix = Math.round(lx);
    const outerDist = Math.abs(ix - cx);
    const zStart = Math.round(3 + outerDist * 0.25);
    const zEnd = Math.round(125 - outerDist * 0.25);
    for (let z = zStart; z <= zEnd; z += 1) {
      const bowLift = z < 18 ? Math.floor((18 - z) * 0.35) : 0;
      const sternLift = z > 110 ? Math.floor((z - 110) * 0.3) : 0;
      const lift = Math.max(bowLift, sternLift);
      const isNode = z % 9 === 0;
      const r = isNode ? 2 : 2;
      const col = isNode ? bambooNode : (z % 2 === 0 ? bamboo : bambooRim);
      g.box(ix - r, 1 + lift, z, ix + r, 5 + lift, z, col, 'timber');
    }
  }
  // Curved bow & stern bumper cross-spars
  g.box(9, 8, 5, 39, 10, 8, rope, 'timber');
  g.box(9, 7, 120, 39, 9, 123, rope, 'timber');

  // 2. Heavy cross-lashing beams & hemp rope bindings
  for (const lz of [18, 32, 48, 64, 80, 96, 112]) {
    g.box(4, 6, lz - 1, 44, 7, lz + 1, bambooNode, 'timber');
    for (const rx of [6, 15, 24, 33, 42]) {
      g.box(rx - 1, 6, lz - 2, rx + 1, 8, lz + 2, rope, 'timber');
    }
  }

  // 3. Walkable slatted timber apothecary deck with recessed center runner planks
  for (let z = 16; z <= 112; z += 2) {
    const col = z % 4 === 0 ? deck : bambooNode;
    g.box(7, 8, z, 41, 9, z + 1, col, 'timber');
  }
  g.box(6, 9, 16, 8, 10, 112, bambooRim, 'timber');
  g.box(40, 9, 16, 42, 10, 112, bambooRim, 'timber');

  // 4. Low bamboo gunwale side railings with stanchions & curved bow guardrail
  for (const rz of [20, 32, 44, 56, 68, 80, 92, 104]) {
    g.box(6, 10, rz, 7, 17, rz + 1, bambooNode, 'timber');
    g.box(41, 10, rz, 42, 17, rz + 1, bambooNode, 'timber');
  }
  g.box(6, 16, 20, 7, 17, 104, bambooRim, 'timber');
  g.box(41, 16, 20, 42, 17, 104, bambooRim, 'timber');
  g.box(6, 13, 20, 7, 13, 104, rope, 'timber');
  g.box(41, 13, 20, 42, 13, 104, rope, 'timber');

  // 5. Corner canopy poles + diagonal bamboo knee-braces + arched wu-peng curved canopy ribs
  const poleCoords = [[9, 32], [39, 32], [9, 60], [39, 60], [9, 88], [39, 88]];
  for (const [px, pz] of poleCoords) {
    g.box(px - 1, 9, pz - 1, px + 1, 44, pz + 1, bambooNode, 'timber');
    g.box(px - 1, 10, pz - 1, px + 1, 12, pz + 1, rope, 'timber');
    g.box(px - 1, 38, pz - 1, px + 1, 40, pz + 1, rope, 'timber');
  }
  // Eave side-plates
  g.box(8, 43, 28, 11, 45, 92, bambooNode, 'timber');
  g.box(37, 43, 28, 40, 45, 92, bambooNode, 'timber');
  // Diagonal corner knee-braces
  for (const [px, pz, dz] of [[9, 32, 1], [39, 32, 1], [9, 88, -1], [39, 88, -1]]) {
    strand(g, [[px, 34, pz], [px, 43, pz + dz * 9]], bambooRim, 0.9, 'timber');
  }
  // Arched curved bamboo-mat canopy (wu-peng profile with ridge beam & ribs)
  for (let z = 28; z <= 92; z += 1) {
    const isRib = z % 8 === 0;
    for (let x = 6; x <= 42; x += 1) {
      const dx = (x - cx) / 18;
      const archY = Math.round(52 - dx * dx * 8.5);
      const col = isRib ? bambooNode : (z % 3 === 0 ? awningDark : awningMid);
      g.box(x, archY, z, x, archY + (isRib ? 1 : 0), z, col, 'timber');
    }
  }
  // Central ridge bamboo spine with brass end-caps
  g.box(cx - 1, 52, 26, cx + 1, 54, 94, bambooRim, 'timber');
  g.box(cx - 2, 52, 25, cx + 2, 54, 27, brass, 'brass');
  g.box(cx - 2, 52, 93, cx + 2, 54, 95, brass, 'brass');

  // 6. Apothecary Herb Drawer Cabinet & Brass-Trimmed Preparation Counter (starboard)
  g.box(27, 10, 42, 39, 25, 78, crateWood, 'timber');
  g.box(26, 25, 41, 40, 26, 79, bambooNode, 'timber');
  // Recessed drawer faces with brass ring pulls
  for (let dy = 12; dy <= 22; dy += 4) {
    for (let dz = 45; dz <= 75; dz += 6) {
      g.box(26, dy, dz, 26, dy + 2, dz + 4, bambooRim, 'timber');
      g.box(25, dy + 1, dz + 2, 25, dy + 1, dz + 2, brass, 'brass');
    }
  }
  // Ceramic medicine jars, mortar & drying herb trays on counter
  g.box(28, 27, 45, 32, 31, 49, ceramic, 'stone');
  g.box(29, 32, 46, 31, 33, 48, iron, 'iron');
  g.box(34, 27, 52, 38, 30, 56, gourd, 'timber');
  g.box(28, 27, 60, 36, 28, 74, bambooRim, 'timber');
  g.box(29, 29, 61, 35, 30, 73, herbGreen, 'timber');

  // 7. Hanging drying herb bundles & medicine gourds beneath canopy eaves
  for (const [hx, hz, col] of [
    [13, 40, herbGreen], [13, 54, gourd], [13, 68, herbGreen], [13, 80, gourd],
    [35, 40, gourd], [35, 56, herbGreen], [35, 72, gourd],
  ]) {
    strand(g, [[hx, 45, hz], [hx, 37, hz]], rope, 0.5, 'timber');
    g.box(hx - 1, 34, hz - 1, hx + 1, 37, hz + 1, col, 'timber');
  }

  // 8. Port-side wicker medicinal baskets & coiled mooring rope
  for (const bz of [40, 52, 76]) {
    g.box(10, 10, bz - 4, 17, 16, bz + 4, rope, 'timber');
    g.box(11, 16, bz - 3, 16, 17, bz + 3, herbGreen, 'timber');
  }
  g.box(12, 10, 100, 18, 12, 106, rope, 'timber');
  g.box(13, 12, 101, 17, 13, 105, bambooRim, 'timber');

  // 9. Long bamboo quanting pole along port rail + stern steering sweep oar
  strand(g, [[8, 18, 12], [8, 18, 118]], bambooRim, 0.9, 'timber');
  strand(g, [[cx, 10, 108], [cx, 15, 122]], bambooNode, 1.0, 'timber');
  g.box(cx - 2, 13, 122, cx + 2, 16, 126, bambooRim, 'timber');

  // 10. Fore lantern mast, cross-yard & diagonal standing stays
  strand(g, [[cx, 9, 20], [cx, 56, 20]], bambooNode, 1.2, 'timber');
  strand(g, [[cx - 10, 48, 20], [cx + 10, 48, 20]], bambooRim, 0.8, 'timber');
  strand(g, [[cx, 54, 20], [9, 17, 20]], rope, 0.45, 'timber');
  strand(g, [[cx, 54, 20], [39, 17, 20]], rope, 0.45, 'timber');
  strand(g, [[cx, 54, 20], [cx, 53, 28]], rope, 0.45, 'timber');
  // Hanging brass bow lantern
  g.box(cx - 2, 50, 17, cx + 2, 55, 21, brass, 'brass');
  g.box(cx - 1, 51, 18, cx + 1, 54, 20, paint('glaze', 0xffe8a6), 'stone');

  options.inspectGrid?.(g, 'root');
  return buildCraftAssetHandle(entryId, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Mistfen Poled Bamboo Apothecary Raft',
  category: 'vessel',
  classCode: 'V-SKIFF',
  targetLengthM: 8.0,
  targetBeamM: 3.0,
  headroomM: 2.375,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Lashed bamboo raft with slatted herb deck, mossy cloth canopy, brass apothecary chest, and long fenland poling spar.',
  tags: Object.freeze(['c4', 'mistfen', 'vessel', 'raft', 'apothecary', 'dry_hull']),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'apothecary_raft_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 900,
    spillRimY: 0.5625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 0.5625, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'moss_canopy_awning',
    position: Object.freeze([0, 3.1, -0.2]),
    size: Object.freeze([2.2, 0.1, 3.8]),
    rotation: Object.freeze([0, 0, 0]),
    tint: P.awningMoss,
    pin: 'center_spar',
    amplitude: 0.08,
    phase: 0,
  }),
  Object.freeze({
    id: 'sprit_skiff_sail',
    position: Object.freeze([0, 2.5, -2.5]),
    size: Object.freeze([1.6, 1.8, 0.08]),
    rotation: Object.freeze([0, 0.12, 0]),
    tint: P.sailCream,
    pin: 'top_edge',
    amplitude: 0.1,
    phase: 0.85,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'fore_stay', from: Object.freeze([0, 3.5, -2.75]), to: Object.freeze([0, 0.65, -3.9]), radiusM: 0.018, material: 'rope' }),
  Object.freeze({ id: 'port_shroud', from: Object.freeze([0, 3.5, -2.75]), to: Object.freeze([-1.1, 0.65, -2.2]), radiusM: 0.016, material: 'rope' }),
  Object.freeze({ id: 'starboard_shroud', from: Object.freeze([0, 3.5, -2.75]), to: Object.freeze([1.1, 0.65, -2.2]), radiusM: 0.016, material: 'rope' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 18,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.68,
  rudderTorqueNm: 3800,
  maxHullSpeedMps: 5.2,
  draftM: 0.28,
  displacementTons: 1.6,
  propulsionMode: 'poled_bamboo_sail_raft',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [3.0, 3.75, 8.0], options: ['primary_plan'] },
    { id: 'canopy_trim', kind: 'wall', at: [0, 0.5625, 0], yaw: 0, sizeM: [2.0, 2.375, 0.25], options: ['bamboo_trim'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'raft_deck', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 1.15, hz: 2.4, floorY: 0.5625, ceiling: 2.375 },
      ],
      connectors: [],
      targets: [{ id: 'herb_chest_focus', kind: 'room', at: [0.5, 0.5625, 0] }],
      parts: [{ id: 'canopy_trim', roomId: 'raft_deck' }],
    },
    { id: 'bamboo_trim', kind: 'wall', material: 'timber' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_poling_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.5625, z: 1.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8, y: 1.1, z: 2.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0.5625, z: 1.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_herb_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.1, y: 0.5625, z: 0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 1.15, z: 0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0.5625, z: 0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_bow_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: -2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.3, z: -2.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: -1.6 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 0.9 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 1.3 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 0.6 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'poling_helm', kind: 'helm', socket: 'sock_poling_helm', at: Object.freeze([-0.8, 1.1, 2.4]) }),
    Object.freeze({ id: 'herb_chest', kind: 'storage', socket: 'sock_herb_chest', at: Object.freeze([0.6, 1.15, 0]), accepts: Object.freeze(['herb', 'potion', 'tool']), slots: 6 }),
    Object.freeze({ id: 'bow_lantern', kind: 'light', socket: 'sock_bow_lantern', at: Object.freeze([0, 3.3, -2.75]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([0, 0.5625, 1.3]) }),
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

function __arch46OrigBuild(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c4_mf_vessel_poled_bamboo_apothecary_raft', 'skiff_riverboat'); }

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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
