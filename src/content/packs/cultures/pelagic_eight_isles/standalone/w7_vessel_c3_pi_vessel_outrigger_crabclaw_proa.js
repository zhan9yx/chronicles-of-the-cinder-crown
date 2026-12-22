/**
 * @file src/content/packs/cultures/pelagic_eight_isles/standalone/w7_vessel_c3_pi_vessel_outrigger_crabclaw_proa.js
 * Wave S2W7-P2-03 Standalone Phase 2 Vessel (V-COAST):
 * `c3_pi_vessel_outrigger_crabclaw_proa` - Pelagic Outrigger Crabclaw Proa.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 20.00m (320 voxels along Z, target V-COAST band 16-22m)
 *  - Beam: 5.50m (88 voxels across main hull + lashed crossbeams + outrigger ama, V-COAST 4.2-6.2m)
 *  - Walkable deck & woven shelter cabin headroom: 2.375m (38 voxels >= 2.2m)
 *  - Dry hollow planked timber hull & outrigger float (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD crabclaw sail & pennant in clothParts + riggingLines
 *  - Physical windPropulsion + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_pi_vessel_outrigger_crabclaw_proa';

const VS = 0.0625;
const DIM_X = 96; // 6.00m grid (main hull + crossbeams + outrigger float span 88 vox = 5.50m)
const DIM_Y = 128; // 8.00m grid
const DIM_Z = 320; // 20.00m length (V-COAST: 16-22m)

const MAIN_X = 24; // slim double-ended main vaka hull
const AMA_X = 82; // outrigger float (ama) connected via hardwood akas
const DECK_Y = 20; // 1.25m bridged platform deck

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Pelagic Outrigger Crabclaw Proa',
  nameEn: 'Pelagic Outrigger Crabclaw Proa',
  lore: 'A swift pelagic voyaging proa pairing a narrow double-ended planked hull with a lashed outrigger float, a woven-shelter cross-deck platform (2.375m headroom), dry bilge chambers, and a sweeping pandanus crabclaw sail.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'outrigger_proa',
  vesselClass: 'V-COAST',
  voxelSizeMeters: VS,
  lengthM: 20.0,
  beamM: 5.5,
  heightM: 7.875,
  headroomM: 2.375,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c3', 'pelagic', 'vessel', 'outrigger', 'crabclaw', 'proa', 'v_coast', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 52.0,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.9,
  rudderTorqueNm: 5200,
  maxHullSpeedMps: 11.4,
  draftM: 0.85,
  displacementTons: 9.8,
  propulsionMode: 'crabclaw_sail_and_steering_paddle',
});

export const fluidContainers = Object.freeze([
  Object.freeze({ id: 'proa_vaka_bilge_dry', closedShell: true, initialMass: 0, capacityLiters: 980, note: 'Dry hollow main vaka hull bilge compartment.' }),
  Object.freeze({ id: 'proa_ama_float_dry', closedShell: true, initialMass: 0, capacityLiters: 640, note: 'Dry sealed outrigger ama float buoyancy void.' }),
]);

export const clothParts = Object.freeze([
  Object.freeze({ id: 'proa_crabclaw_sail', kind: 'xpbd_sail', position: Object.freeze([toX(30), toY(78), toZ(160)]), size: Object.freeze([5.6, 6.2]), rotation: Object.freeze([0, Math.PI * 0.5, -0.2]), tint: 0xe6d2a4, pin: 'leading_edge', amplitude: 0.14, phase: 0.0 }),
  Object.freeze({ id: 'proa_shelter_roof_mat', kind: 'xpbd_canopy_awning', position: Object.freeze([toX(50), toY(58), toZ(150)]), size: Object.freeze([2.8, 4.2]), rotation: Object.freeze([-Math.PI * 0.5, 0, 0]), tint: 0xcab07e, pin: 'edges', amplitude: 0.05, phase: 0.5 }),
  Object.freeze({ id: 'proa_wind_pennant', kind: 'xpbd_pennant', position: Object.freeze([toX(MAIN_X), toY(120), toZ(158)]), size: Object.freeze([1.8, 0.35]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0xbe4a32, pin: 'leading_edge', amplitude: 0.18, phase: 0.9 }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'stay_vaka_fore', from: Object.freeze([toX(MAIN_X), toY(118), toZ(160)]), to: Object.freeze([toX(MAIN_X), toY(28), toZ(284)]), radiusM: 0.016, material: 'coir_rope' }),
  Object.freeze({ id: 'stay_vaka_aft', from: Object.freeze([toX(MAIN_X), toY(118), toZ(160)]), to: Object.freeze([toX(MAIN_X), toY(28), toZ(36)]), radiusM: 0.016, material: 'coir_rope' }),
  Object.freeze({ id: 'shroud_ama_center', from: Object.freeze([toX(MAIN_X), toY(116), toZ(160)]), to: Object.freeze([toX(AMA_X), toY(18), toZ(160)]), radiusM: 0.018, material: 'coir_rope' }),
  Object.freeze({ id: 'shroud_ama_fore', from: Object.freeze([toX(MAIN_X), toY(112), toZ(160)]), to: Object.freeze([toX(AMA_X), toY(18), toZ(206)]), radiusM: 0.014, material: 'coir_rope' }),
  Object.freeze({ id: 'shroud_ama_aft', from: Object.freeze([toX(MAIN_X), toY(112), toZ(160)]), to: Object.freeze([toX(AMA_X), toY(18), toZ(114)]), radiusM: 0.014, material: 'coir_rope' }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'kp_steering_paddle', node: 'proa_steering_paddle', kind: 'hinge', pivot: Object.freeze([toX(MAIN_X), toY(20), toZ(48)]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-40, 40]) }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([6.0, 8.0, 20.0]), options: Object.freeze(['proa_deck_plan']) }),
    Object.freeze({ id: 'shelter_screen', kind: 'wall', at: Object.freeze([toX(50), toY(DECK_Y), toZ(150)]), yaw: 0, sizeM: Object.freeze([1.8, 2.0, 0.2]), options: Object.freeze(['woven_pandanus']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'proa_deck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'proa_platform_shelter', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.375, kind: 'cabin', x: toX(50), z: toZ(150), hx: 1.4, hz: 2.2 }),
        Object.freeze({ roomId: 'vaka_steering_deck', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.375, kind: 'helm', x: toX(MAIN_X), z: toZ(88), hx: 0.85, hz: 2.2 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({ id: 'vaka_to_shelter', kind: 'doorway', from: 'vaka_steering_deck', to: 'proa_platform_shelter', points: Object.freeze([Object.freeze([toX(MAIN_X + 6), toY(DECK_Y), toZ(116)]), Object.freeze([toX(50), toY(DECK_Y), toZ(140)])]) }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 't_platform_cargo', kind: 'cargo', at: Object.freeze([toX(50), toY(DECK_Y), toZ(150)]) }),
        Object.freeze({ id: 't_vaka_helm', kind: 'helm', at: Object.freeze([toX(MAIN_X), toY(DECK_Y), toZ(88)]) }),
      ]),
      parts: Object.freeze([Object.freeze({ id: 'shelter_screen', roomId: 'proa_platform_shelter' })]),
    }),
    Object.freeze({ id: 'woven_pandanus', kind: 'wall', material: 'pandanus_mat' }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'buoyancy_datum', role: 'datum', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(10), z: toZ(160) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(10), z: toZ(160) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(10), z: toZ(160) }), yaw: 0 }) }),
  Object.freeze({ id: 'waterline_ref', role: 'reference', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(13), z: toZ(160) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(13), z: toZ(160) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(13), z: toZ(160) }), yaw: 0 }) }),
  Object.freeze({ id: 'bilge_drain', role: 'drain', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X + 6), y: toY(DECK_Y), z: toZ(132) }), yaw: -Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(12), z: toZ(132) }), yaw: -Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X + 8), y: toY(DECK_Y), z: toZ(132) }), yaw: -Math.PI * 0.5 }) }),
  Object.freeze({ id: 'helm_wheel', role: 'helm_control', part: 'proa_steering_paddle', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(DECK_Y), z: toZ(66) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(DECK_Y), z: toZ(54) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(DECK_Y), z: toZ(74) }), yaw: 0 }) }),
  Object.freeze({ id: 'cargo_bay', role: 'platform_cargo', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: toY(DECK_Y), z: toZ(162) }), yaw: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: toY(DECK_Y), z: toZ(150) }), yaw: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: toY(DECK_Y), z: toZ(166) }), yaw: Math.PI }) }),
  Object.freeze({ id: 'boarding_gangway', role: 'boarding', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(AMA_X + 10), y: toY(DECK_Y), z: toZ(156) }), yaw: -Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(68), y: toY(DECK_Y), z: toZ(156) }), yaw: -Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(AMA_X + 12), y: toY(DECK_Y), z: toZ(156) }), yaw: -Math.PI * 0.5 }) }),
  Object.freeze({ id: 'mooring_cleat', role: 'mooring', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X - 12), y: toY(DECK_Y), z: toZ(248) }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X - 4), y: toY(24), z: toZ(248) }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X - 14), y: toY(DECK_Y), z: toZ(248) }), yaw: Math.PI * 0.5 }) }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'helm_steering_paddle', kind: 'helm', socket: 'helm_wheel', node: 'proa_steering_paddle', at: Object.freeze([toX(MAIN_X), toY(20), toZ(48)]) }),
    Object.freeze({ id: 'cargo_platform_bay', kind: 'cargo', socket: 'cargo_bay', at: Object.freeze([toX(50), toY(DECK_Y), toZ(150)]), accepts: Object.freeze(['cargo_crate', 'basket', 'supply_sack', 'amphora']), clearanceM: Object.freeze([2.0, 1.8, 2.6]) }),
    Object.freeze({ id: 'boarding_outrigger_side', kind: 'door', socket: 'boarding_gangway', at: Object.freeze([toX(68), toY(DECK_Y), toZ(156)]) }),
    Object.freeze({ id: 'control_bilge_bail', kind: 'control', socket: 'bilge_drain', at: Object.freeze([toX(MAIN_X), toY(12), toZ(132)]) }),
    Object.freeze({ id: 'control_bow_cleat', kind: 'control', socket: 'mooring_cleat', at: Object.freeze([toX(MAIN_X - 4), toY(24), toZ(248)]) }),
  ]),
});

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'thatch', 'fabric'],
  });
  const koaLight = paint('timber', 0xa47142);
  const koaDark = paint('timber', 0x583820);
  const coralPaint = paint('ashlar', 0xc86d52);
  const brass = paint('metal', 0xc79d44);

  // 1. Main double-ended vaka hull (z=0..319 -> 20.00m length)
  for (let z = 0; z < DIM_Z; z++) {
    const t = z / (DIM_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.62);
    const hw = Math.max(2, Math.round(taper * 16));
    const sheer = Math.round(Math.pow(2 * t - 1, 2) * 14);
    const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 8));
    const topY = 24 + sheer;
    g.box(MAIN_X - hw, botY, z, MAIN_X + hw, botY + 2, z, koaDark, 'timber');
    g.box(MAIN_X - hw, botY + 1, z, MAIN_X - Math.max(1, hw - 2), topY, z, z % 12 < 2 ? koaDark : koaLight, 'timber');
    g.box(MAIN_X + Math.max(1, hw - 2), botY + 1, z, MAIN_X + hw, topY, z, z % 12 < 2 ? koaDark : koaLight, 'timber');
    g.box(MAIN_X - hw, 14, z, MAIN_X - hw, 16, z, coralPaint, 'timber');
    g.box(MAIN_X + hw, 14, z, MAIN_X + hw, 16, z, coralPaint, 'timber');
    if (z >= 40 && z <= 280 && hw > 4) {
      g.box(MAIN_X - (hw - 2), DECK_Y - 1, z, MAIN_X + (hw - 2), DECK_Y, z, koaLight, 'timber');
    }
  }

  // 2. Outrigger float (ama, z=84..236, outer x=88 => span 88-8=80..88 vox ~ 5.5m total beam)
  for (let z = 84; z <= 236; z++) {
    const t = (z - 84) / (236 - 84);
    const hw = Math.max(2, Math.round(Math.pow(Math.sin(t * Math.PI), 0.5) * 6));
    g.box(AMA_X - hw, 2, z, AMA_X + hw, 14, z, koaLight, 'timber');
    g.box(AMA_X - hw, 8, z, AMA_X + hw, 10, z, coralPaint, 'timber');
  }

  // 3. Lashed hardwood crossbeams (akas) & bridged platform deck
  for (let az = 104; az <= 216; az += 28) {
    g.box(MAIN_X, DECK_Y - 2, az - 2, AMA_X, DECK_Y, az + 2, koaDark, 'timber');
    strand(g, [[AMA_X, DECK_Y - 1, az], [AMA_X, 12, az]], koaDark, 0.9, 'timber');
  }
  g.box(MAIN_X + 10, DECK_Y - 1, 104, AMA_X - 8, DECK_Y, 216, koaLight, 'timber');

  // 4. Open woven-shelter frame (2.375m headroom, mat roof in clothParts)
  for (const px of [MAIN_X + 12, AMA_X - 10]) {
    for (const pz of [112, 188]) {
      g.box(px - 1, DECK_Y, pz - 1, px + 1, DECK_Y + 38, pz + 1, koaDark, 'timber');
    }
  }
  g.box(MAIN_X + 12, DECK_Y + 36, 112, AMA_X - 10, DECK_Y + 38, 114, koaDark, 'thatch');
  g.box(MAIN_X + 12, DECK_Y + 36, 186, AMA_X - 10, DECK_Y + 38, 188, koaDark, 'thatch');

  // 5. Tall central mast & angled crabclaw yard spar (XPBD sail in clothParts)
  g.box(MAIN_X - 2, DECK_Y, 158, MAIN_X + 2, 124, 162, koaDark, 'timber');
  strand(g, [[MAIN_X, 28, 160], [MAIN_X, 112, 238]], koaLight, 1.0, 'timber');
  g.box(MAIN_X - 2, 122, 158, MAIN_X + 2, 126, 162, brass, 'timber');

  // 6. Steering paddle & bow mooring cleat
  strand(g, [[MAIN_X, 22, 48], [MAIN_X - 6, 4, 28]], koaLight, 1.0, 'timber');
  g.box(MAIN_X - 6, 22, 246, MAIN_X - 2, 25, 250, brass, 'timber');

  opts?.inspectGrid?.(g, 'root');
  const handle = finish(resolvedId, g, { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 }, {
    spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts, groundOffsetY: 0,
  });
  Object.assign(handle, { spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts, groundOffsetY: 0 });
  return handle;
}

export const buildVisual = build;
export default build;
