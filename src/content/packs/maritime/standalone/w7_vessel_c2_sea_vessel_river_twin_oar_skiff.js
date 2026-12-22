/**
 * @file src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_river_twin_oar_skiff.js
 * Wave S2W7-P2-03 Standalone Phase 2 Vessel (V-SKIFF):
 * `c2_sea_vessel_river_twin_oar_skiff` - River Twin-Oar Skiff.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 8.00m (128 voxels along Z, target V-SKIFF band 6-10m)
 *  - Beam: 2.75m (44 voxels along X, target V-SKIFF band 2.2-3.4m)
 *  - Walkable planked deck + twin oarlocks + dry hollow bilge
 *  - Pure-data XPBD lugsail & sun awning in clothParts + riggingLines
 *  - Physical windPropulsion + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_vessel_river_twin_oar_skiff';

const VS = 0.0625;
const DIM_X = 48; // 3.00m grid (hull beam 44 voxels = 2.75m)
const DIM_Y = 64; // 4.00m grid
const DIM_Z = 128; // 8.00m length (V-SKIFF: 6-10m)

const CX = 24;
const DECK_Y = 10; // 0.625m walkable deck

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'River Twin-Oar Skiff',
  nameEn: 'River Twin-Oar Skiff',
  lore: 'A nimble cedar-planked river skiff with twin iron oarlocks, rowing thwarts, dry hollow bilge floorboards, a light removable lugsail mast, and a stern tiller rudder.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'river_skiff',
  vesselClass: 'V-SKIFF',
  voxelSizeMeters: VS,
  lengthM: 8.0,
  beamM: 2.75,
  heightM: 3.875,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c2', 'vessel', 'skiff', 'river', 'twin_oar', 'v_skiff', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 9.8,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.7,
  rudderTorqueNm: 1450,
  maxHullSpeedMps: 4.9,
  draftM: 0.36,
  displacementTons: 1.4,
  propulsionMode: 'twin_oars_and_lugsail',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'skiff_bilge_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 290,
    note: 'Dry hollow lapstrake timber bilge under skiff floorboards.',
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'skiff_lugsail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, toY(42), toZ(88)]),
    size: Object.freeze([2.4, 2.5]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xede0c4,
    pin: 'top',
    amplitude: 0.1,
    phase: 0.0,
  }),
  Object.freeze({
    id: 'skiff_aft_awning',
    kind: 'xpbd_canopy_awning',
    position: Object.freeze([0, toY(30), toZ(38)]),
    size: Object.freeze([2.2, 1.8]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xd9c7a3,
    pin: 'edges',
    amplitude: 0.04,
    phase: 0.6,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'forestay_bow', from: Object.freeze([0, toY(58), toZ(88)]), to: Object.freeze([0, toY(18), toZ(122)]), radiusM: 0.012, material: 'hemp_rope' }),
  Object.freeze({ id: 'shroud_port', from: Object.freeze([0, toY(56), toZ(88)]), to: Object.freeze([toX(CX - 20), toY(16), toZ(84)]), radiusM: 0.01, material: 'hemp_rope' }),
  Object.freeze({ id: 'shroud_starboard', from: Object.freeze([0, toY(56), toZ(88)]), to: Object.freeze([toX(CX + 20), toY(16), toZ(84)]), radiusM: 0.01, material: 'hemp_rope' }),
  Object.freeze({ id: 'sheet_aft', from: Object.freeze([toX(CX + 12), toY(28), toZ(88)]), to: Object.freeze([toX(CX + 16), toY(16), toZ(34)]), radiusM: 0.01, material: 'hemp_rope' }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'kp_oar_port', node: 'oar_port', kind: 'hinge', pivot: Object.freeze([toX(CX - 21), toY(17), toZ(62)]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-45, 45]) }),
  Object.freeze({ id: 'kp_oar_starboard', node: 'oar_starboard', kind: 'hinge', pivot: Object.freeze([toX(CX + 21), toY(17), toZ(62)]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-45, 45]) }),
  Object.freeze({ id: 'kp_rudder_tiller', node: 'rudder_tiller', kind: 'hinge', pivot: Object.freeze([0, toY(16), toZ(10)]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-35, 35]) }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([3.0, 4.0, 8.0]), options: Object.freeze(['skiff_deck_plan']) }),
    Object.freeze({ id: 'thwart_slot', kind: 'wall', at: Object.freeze([0, toY(DECK_Y), toZ(64)]), yaw: 0, sizeM: Object.freeze([1.8, 1.0, 0.2]), options: Object.freeze(['cedar_thwart']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'skiff_deck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'mid_rowing_well', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.0, kind: 'deck', x: 0, z: toZ(64), hx: 1.0, hz: 1.8 }),
        Object.freeze({ roomId: 'stern_tiller_seat', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.0, kind: 'helm', x: 0, z: toZ(24), hx: 0.9, hz: 0.6 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({ id: 'stern_to_mid', kind: 'doorway', from: 'stern_tiller_seat', to: 'mid_rowing_well', points: Object.freeze([Object.freeze([0, toY(DECK_Y), toZ(30)]), Object.freeze([0, toY(DECK_Y), toZ(40)])]) }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 't_rowing_thwart', kind: 'seat', at: Object.freeze([0, toY(DECK_Y), toZ(64)]) }),
        Object.freeze({ id: 't_tiller_helm', kind: 'helm', at: Object.freeze([0, toY(DECK_Y), toZ(24)]) }),
      ]),
      parts: Object.freeze([Object.freeze({ id: 'thwart_slot', roomId: 'mid_rowing_well' })]),
    }),
    Object.freeze({ id: 'cedar_thwart', kind: 'wall', material: 'cedar_timber' }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'buoyancy_datum', role: 'datum', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }) }),
  Object.freeze({ id: 'waterline_ref', role: 'reference', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }) }),
  Object.freeze({ id: 'bilge_drain', role: 'drain', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 10), y: toY(DECK_Y), z: toZ(44) }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 6), y: toY(8), z: toZ(44) }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 12), y: toY(DECK_Y), z: toZ(44) }), yaw: Math.PI * 0.5 }) }),
  Object.freeze({ id: 'helm_wheel', role: 'helm_control', part: 'rudder_tiller', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(28) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(20) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(32) }), yaw: 0 }) }),
  Object.freeze({ id: 'cargo_bay', role: 'cargo_deck', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(78) }), yaw: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(72) }), yaw: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(82) }), yaw: Math.PI }) }),
  Object.freeze({ id: 'boarding_gangway', role: 'boarding', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 26), y: toY(DECK_Y), z: toZ(86) }), yaw: -Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 18), y: toY(DECK_Y), z: toZ(86) }), yaw: -Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 28), y: toY(DECK_Y), z: toZ(86) }), yaw: -Math.PI * 0.5 }) }),
  Object.freeze({ id: 'mooring_cleat', role: 'mooring', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 22), y: toY(DECK_Y), z: toZ(108) }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 16), y: toY(16), z: toZ(108) }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 24), y: toY(DECK_Y), z: toZ(108) }), yaw: Math.PI * 0.5 }) }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'helm_skiff_tiller', kind: 'helm', socket: 'helm_wheel', node: 'rudder_tiller', at: Object.freeze([0, toY(16), toZ(12)]) }),
    Object.freeze({ id: 'seat_rower_mid', kind: 'seat', socket: 'cargo_bay', at: Object.freeze([0, toY(DECK_Y + 4), toZ(62)]) }),
    Object.freeze({ id: 'cargo_fore_well', kind: 'cargo', socket: 'cargo_bay', at: Object.freeze([0, toY(DECK_Y), toZ(76)]), accepts: Object.freeze(['cargo_crate', 'basket', 'supply_sack']), clearanceM: Object.freeze([1.2, 1.0, 1.2]) }),
    Object.freeze({ id: 'boarding_starboard_side', kind: 'door', socket: 'boarding_gangway', at: Object.freeze([toX(CX + 18), toY(DECK_Y), toZ(86)]) }),
    Object.freeze({ id: 'control_bilge_plug', kind: 'control', socket: 'bilge_drain', at: Object.freeze([toX(CX - 6), toY(8), toZ(44)]) }),
    Object.freeze({ id: 'control_bow_cleat', kind: 'control', socket: 'mooring_cleat', at: Object.freeze([toX(CX - 16), toY(16), toZ(108)]) }),
  ]),
});

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'fabric'],
  });
  const cedar = paint('timber', 0xa67848);
  const oakDark = paint('timber', 0x5c3e24);
  const ashOar = paint('timber', 0xbe9a68);
  const ironDark = paint('metal', 0x3f434a);
  const brass = paint('metal', 0xc79d44);

  for (let z = 0; z < DIM_Z; z++) {
    const t = z / (DIM_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.56);
    const halfBeam = Math.max(2, Math.round(taper * 22));
    const sheer = Math.round(Math.pow(2 * t - 1, 2) * 5);
    const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 4));
    const gunwaleY = 16 + sheer;

    g.box(CX - Math.max(1, halfBeam - 3), botY, z, CX + Math.max(1, halfBeam - 3), botY + 2, z, oakDark, 'timber');
    if (z >= 14 && z <= 112) {
      g.box(CX - Math.max(1, halfBeam - 2), DECK_Y - 1, z, CX + Math.max(1, halfBeam - 2), DECK_Y, z, cedar, 'timber');
    }
    const lap = (z % 8 === 0) ? 1 : 0;
    const hb = Math.min(22, halfBeam + lap);
    g.box(CX - hb, botY + 1, z, CX - Math.max(1, halfBeam - 2), gunwaleY, z, z % 12 < 2 ? oakDark : cedar, 'timber');
    g.box(CX + Math.max(1, halfBeam - 2), botY + 1, z, CX + hb, gunwaleY, z, z % 12 < 2 ? oakDark : cedar, 'timber');
    g.box(CX - hb, gunwaleY, z, CX - Math.max(1, halfBeam - 3), gunwaleY + 1, z, oakDark, 'timber');
    g.box(CX + Math.max(1, halfBeam - 3), gunwaleY, z, CX + hb, gunwaleY + 1, z, oakDark, 'timber');
  }

  // Rowing thwarts
  for (const tz of [38, 62, 82]) {
    g.box(CX - 16, DECK_Y + 4, tz, CX + 16, DECK_Y + 5, tz + 5, cedar, 'timber');
  }
  // Twin iron oarlocks & resting wooden oars
  for (const side of [-1, 1]) {
    const ox = CX + side * 21;
    g.box(ox - 1, 16, 61, ox + 1, 19, 63, ironDark, 'iron');
    strand(g, [[ox, 18, 62], [CX + side * 6, 15, 42]], ashOar, 0.7, 'timber');
  }
  // Light mast & yard spar (XPBD lugsail in clothParts)
  g.box(CX - 1, DECK_Y, 87, CX + 1, 59, 89, oakDark, 'timber');
  g.box(CX - 18, 54, 87, CX + 18, 56, 89, ashOar, 'timber');
  g.box(CX - 2, 58, 87, CX + 2, 60, 89, brass, 'iron');
  // Stern rudder & tiller
  g.box(CX - 1, 4, 2, CX + 1, 16, 8, oakDark, 'timber');
  g.box(CX - 1, 15, 8, CX + 1, 17, 22, ashOar, 'timber');
  // Bow mooring cleat
  g.box(CX - 17, 17, 106, CX - 14, 19, 110, brass, 'iron');

  opts?.inspectGrid?.(g, 'root');
  const handle = finish(resolvedId, g, { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 }, {
    spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts, groundOffsetY: 0,
  });
  Object.assign(handle, { spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts, groundOffsetY: 0 });
  return handle;
}

export const buildVisual = build;
export default build;
