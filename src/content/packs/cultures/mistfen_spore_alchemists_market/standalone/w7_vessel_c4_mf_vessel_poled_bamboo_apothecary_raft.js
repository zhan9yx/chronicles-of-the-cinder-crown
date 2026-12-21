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
  const deck = paint('timber', P.deckPlank);
  const brass = paint('metal', P.brassTrim);

  // Lashed parallel bamboo raft logs (hollowed dry under-deck spacing)
  for (let lx = 6; lx <= 42; lx += 6) {
    g.box(lx - 2, 1, 6, lx + 2, 6, 122, bamboo, 'timber');
    g.box(lx - 1, 4, 2, lx + 1, 7, 10, P.bambooLight, 'timber');
    g.box(lx - 1, 4, 118, lx + 1, 7, 126, P.bambooLight, 'timber');
  }
  // Cross-lashing beams & rope bindings
  for (const lz of [18, 44, 70, 96, 112]) {
    g.box(4, 6, lz - 1, 44, 8, lz + 1, P.ropeHem, 'timber');
  }
  // Walkable slatted timber apothecary deck at y = 8..9 (0.5625m)
  g.box(6, 8, 16, 42, 9, 112, deck, 'timber');

  // Corner bamboo canopy poles (floor y = 9 -> cross-beam y = 47 => headroom 2.375m)
  for (const [px, pz] of [[9, 32], [39, 32], [9, 88], [39, 88]]) {
    g.box(px - 1, 9, pz - 1, px + 1, 48, pz + 1, P.bambooDark, 'timber');
  }
  g.box(8, 47, 30, 40, 49, 34, P.bambooDark, 'timber');
  g.box(8, 47, 86, 40, 49, 90, P.bambooDark, 'timber');
  g.box(8, 47, 30, 11, 49, 90, P.bambooDark, 'timber');
  g.box(37, 47, 30, 40, 49, 90, P.bambooDark, 'timber');

  // Apothecary drying rack & brass herb chest on starboard side
  g.box(28, 9, 44, 38, 22, 76, P.bambooDark, 'timber');
  g.box(29, 21, 45, 37, 23, 75, brass, 'brass');
  // Long bamboo quanting pole resting along port rail
  strand(g, [[8, 11, 14], [8, 11, 116]], P.bambooLight, 1.0, 'timber');
  // Short fore lantern post
  strand(g, [[cx, 9, 20], [cx, 56, 20]], P.bambooDark, 1.2, 'timber');
  g.box(cx - 2, 52, 18, cx + 2, 57, 22, brass, 'brass');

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

export function build(idOrOpts = {}, maybeCtx = {}) {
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
