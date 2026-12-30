/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_biplane_balsa_patrolcraft.js
 * Wave S2W7-P2-01 Standalone Phase 2 Vessel (V-AIR):
 * `c11_veh_biplane_balsa_patrolcraft` - Twin-Wing Balsa Mountain Flyer.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 14.00m (224 voxels along Z, target V-AIR band 12-36m)
 *  - Walkable balsa gondola cabin headroom: 2.3125m (37 voxels)
 *  - Dry hollow hull (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD wings/envelope/fins in clothParts + bracing stays in riggingLines
 *  - Physical windPropulsion metadata + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_biplane_balsa_patrolcraft';

const VS = 0.0625;
const DIM_X = 56; // 3.50m gondola/skid frame width
const DIM_Y = 72; // 4.50m total frame height
const DIM_Z = 224; // 14.00m hull/fuselage length (V-AIR: 12-36m)

const CX = 28;
const DECK_Y = 18; // 1.125m walkable gondola floor

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Twin-Wing Balsa Mountain Flyer',
  nameEn: 'Twin-Wing Balsa Mountain Flyer',
  lore: 'A light balsa and lashed-bamboo patrol airframe with a walkable timber gondola, twin-blade nose propeller, landing skids, and braced fabric biplane wings built for ridge-line reconnaissance.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'airship_patrol',
  vesselClass: 'V-AIR',
  voxelSizeMeters: VS,
  lengthM: 14.0,
  beamM: 3.25,
  heightM: 4.375,
  headroomM: 2.3125,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c11', 'vessel', 'airship', 'biplane', 'patrolcraft', 'v_air', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 42.5,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.78,
  rudderTorqueNm: 6800,
  maxHullSpeedMps: 18.5,
  draftM: 0.0,
  displacementTons: 1.85,
  propulsionMode: 'wind_and_propeller_airframe',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'patrol_gondola_bilge_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 180,
    note: 'Dry sealed balsa gondola belly void for ballast and rainwater tracking.',
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'wing_upper_port',
    kind: 'xpbd_airfoil_wing',
    position: Object.freeze([-4.2, toY(60), toZ(134)]),
    size: Object.freeze([7.0, 2.2]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xe6dcc5,
    pin: 'leading_edge',
    amplitude: 0.05,
    phase: 0.0,
  }),
  Object.freeze({
    id: 'wing_upper_starboard',
    kind: 'xpbd_airfoil_wing',
    position: Object.freeze([4.2, toY(60), toZ(134)]),
    size: Object.freeze([7.0, 2.2]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xe6dcc5,
    pin: 'leading_edge',
    amplitude: 0.05,
    phase: 0.2,
  }),
  Object.freeze({
    id: 'wing_lower_port',
    kind: 'xpbd_airfoil_wing',
    position: Object.freeze([-3.9, toY(30), toZ(130)]),
    size: Object.freeze([6.4, 2.0]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xdccfb4,
    pin: 'leading_edge',
    amplitude: 0.04,
    phase: 0.4,
  }),
  Object.freeze({
    id: 'wing_lower_starboard',
    kind: 'xpbd_airfoil_wing',
    position: Object.freeze([3.9, toY(30), toZ(130)]),
    size: Object.freeze([6.4, 2.0]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xdccfb4,
    pin: 'leading_edge',
    amplitude: 0.04,
    phase: 0.6,
  }),
  Object.freeze({
    id: 'tail_rudder_fin',
    kind: 'xpbd_vertical_fin',
    position: Object.freeze([0, toY(42), toZ(20)]),
    size: Object.freeze([1.8, 2.4]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0xc95b3c,
    pin: 'leading_edge',
    amplitude: 0.06,
    phase: 0.9,
  }),
  Object.freeze({
    id: 'dorsal_gas_envelope_trim',
    kind: 'xpbd_envelope_panel',
    position: Object.freeze([0, toY(64), toZ(92)]),
    size: Object.freeze([2.6, 5.2]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xefe6d2,
    pin: 'edges',
    amplitude: 0.03,
    phase: 1.2,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'stay_port_front',
    from: Object.freeze([toX(CX - 14), toY(58), toZ(150)]),
    to: Object.freeze([toX(CX - 22), toY(28), toZ(126)]),
    radiusM: 0.012,
    material: 'steel_cable',
  }),
  Object.freeze({
    id: 'stay_starboard_front',
    from: Object.freeze([toX(CX + 14), toY(58), toZ(150)]),
    to: Object.freeze([toX(CX + 22), toY(28), toZ(126)]),
    radiusM: 0.012,
    material: 'steel_cable',
  }),
  Object.freeze({
    id: 'stay_tail_port',
    from: Object.freeze([toX(CX - 12), toY(56), toZ(110)]),
    to: Object.freeze([toX(CX - 4), toY(36), toZ(28)]),
    radiusM: 0.01,
    material: 'steel_cable',
  }),
  Object.freeze({
    id: 'stay_tail_starboard',
    from: Object.freeze([toX(CX + 12), toY(56), toZ(110)]),
    to: Object.freeze([toX(CX + 4), toY(36), toZ(28)]),
    radiusM: 0.01,
    material: 'steel_cable',
  }),
  Object.freeze({
    id: 'control_cable_rudder_port',
    from: Object.freeze([toX(CX - 10), toY(28), toZ(148)]),
    to: Object.freeze([toX(CX - 2), toY(34), toZ(18)]),
    radiusM: 0.008,
    material: 'braided_wire',
  }),
  Object.freeze({
    id: 'control_cable_rudder_starboard',
    from: Object.freeze([toX(CX + 10), toY(28), toZ(148)]),
    to: Object.freeze([toX(CX + 2), toY(34), toZ(18)]),
    radiusM: 0.008,
    material: 'braided_wire',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_nose_propeller',
    node: 'nose_propeller',
    kind: 'rotor',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 6.2832,
    pivot: Object.freeze([0, toY(34.5), toZ(220.0)]),
    axis: Object.freeze([0, 0, 1]),
    rangeDeg: Object.freeze([0, 360]),
  }),
  Object.freeze({
    id: 'kp_helm_yoke',
    node: 'helm_yoke',
    kind: 'hinge',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.6981,
    pivot: Object.freeze([0, toY(DECK_Y + 14.5), toZ(162.5)]),
    axis: Object.freeze([0, 0, 1]),
    rangeDeg: Object.freeze([-40, 40]),
  }),
  Object.freeze({
    id: 'kp_tail_rudder',
    node: 'tail_rudder',
    kind: 'hinge',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.5236,
    pivot: Object.freeze([0, toY(42.5), toZ(3.0)]),
    axis: Object.freeze([0, 1, 0]),
    rangeDeg: Object.freeze([-30, 30]),
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([3.5, 4.5, 14.0]),
      options: Object.freeze(['biplane_gondola_plan']),
    }),
    Object.freeze({
      id: 'cockpit_bulkhead',
      kind: 'wall',
      at: Object.freeze([0, toY(DECK_Y), toZ(148)]),
      yaw: 0,
      sizeM: Object.freeze([1.6, 2.0, 0.2]),
      options: Object.freeze(['balsa_bulkhead']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'biplane_gondola_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'gondola_cockpit',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.3,
          kind: 'helm',
          x: 0,
          z: toZ(154),
          hx: 1.0,
          hz: 1.6,
        }),
        Object.freeze({
          roomId: 'gondola_cargo_bay',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.3,
          kind: 'hold',
          x: 0,
          z: toZ(106),
          hx: 1.0,
          hz: 1.4,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'cockpit_cargo_pass',
          kind: 'doorway',
          from: 'gondola_cockpit',
          to: 'gondola_cargo_bay',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), toZ(134)]),
            Object.freeze([0, toY(DECK_Y), toZ(120)]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({
          id: 't_pilot_helm',
          kind: 'helm',
          at: Object.freeze([0, toY(DECK_Y), toZ(158)]),
        }),
        Object.freeze({
          id: 't_patrol_cargo',
          kind: 'cargo',
          at: Object.freeze([0, toY(DECK_Y), toZ(106)]),
        }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'cockpit_bulkhead', roomId: 'gondola_cockpit' }),
      ]),
    }),
    Object.freeze({
      id: 'balsa_bulkhead',
      kind: 'wall',
      material: 'balsa_timber',
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'buoyancy_datum',
    role: 'datum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(112) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(112) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(112) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'waterline_ref',
    role: 'reference',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(112) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(112) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(112) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'bilge_drain',
    role: 'drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 14), y: toY(DECK_Y), z: toZ(92) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 10), y: toY(16), z: toZ(92) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 16), y: toY(DECK_Y), z: toZ(92) }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'helm_wheel',
    role: 'helm_control',
    part: 'helm_yoke',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(150) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(158) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(146) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cargo_bay',
    role: 'cargo_hold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(114) }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(106) }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(118) }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'boarding_gangway',
    role: 'boarding',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 26), y: 0, z: toZ(134) }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 18), y: toY(DECK_Y), z: toZ(134) }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 28), y: 0, z: toZ(134) }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'mooring_cleat',
    role: 'mooring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 22), y: 0, z: toZ(180) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 16), y: toY(DECK_Y + 6), z: toZ(180) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 24), y: 0, z: toZ(180) }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'pilot_seat',
    role: 'pilot_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(146) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(150) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(142) }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'helm_patrol_yoke',
      kind: 'helm',
      socket: 'helm_wheel',
      node: 'helm_yoke',
      at: Object.freeze([0, toY(DECK_Y + 14), toZ(162)]),
    }),
    Object.freeze({
      id: 'seat_pilot_cockpit',
      kind: 'seat',
      socket: 'pilot_seat',
      at: Object.freeze([0, toY(DECK_Y + 7), toZ(150)]),
    }),
    Object.freeze({
      id: 'cargo_patrol_bay',
      kind: 'cargo',
      socket: 'cargo_bay',
      at: Object.freeze([0, toY(DECK_Y), toZ(106)]),
      accepts: Object.freeze(['supply_pack', 'signal_flare_case', 'cargo_crate']),
      clearanceM: Object.freeze([1.4, 1.3, 1.8]),
    }),
    Object.freeze({
      id: 'boarding_starboard_entry',
      kind: 'door',
      socket: 'boarding_gangway',
      at: Object.freeze([toX(CX + 18), toY(DECK_Y), toZ(134)]),
    }),
    Object.freeze({
      id: 'control_bilge_drain',
      kind: 'control',
      socket: 'bilge_drain',
      at: Object.freeze([toX(CX - 10), toY(16), toZ(92)]),
    }),
    Object.freeze({
      id: 'control_mooring_bow',
      kind: 'control',
      socket: 'mooring_cleat',
      at: Object.freeze([toX(CX - 16), toY(DECK_Y + 6), toZ(180)]),
    }),
    Object.freeze({
      id: 'datum_buoyancy_center',
      kind: 'resource',
      socket: 'buoyancy_datum',
      at: Object.freeze([0, toY(DECK_Y), toZ(112)]),
    }),
  ]),
});

const CANONICAL_MATERIALS = Object.freeze(['timber', 'fabric', 'brass', 'iron']);

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts && typeof idOrOpts === 'object' && !Array.isArray(idOrOpts);
  const id = isOptsObj ? (idOrOpts.entryId || idOrOpts.id || entryId) : (idOrOpts || entryId);
  const ctx = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const balsaLight = paint('timber', 0xc99c68);
  const balsaDark = paint('timber', 0x7d5735);
  const ashFrame = paint('timber', 0x9b7042);
  const ironDark = paint('metal', 0x3f434a);
  const brass = paint('metal', 0xc59a46);
  const trimRed = paint('silk', 0xa84632);

  // 1. Landing skids resting flush on Y = 0
  for (const sx of [CX - 18, CX + 18]) {
    g.box(sx - 1, 0, 108, sx + 1, 2, 186, ashFrame, 'timber');
    g.box(sx - 1, 2, 184, sx + 1, 6, 192, ashFrame, 'timber');
    // Skid struts up to fuselage keel
    strand(g, [[sx, 2, 122], [CX + (sx < CX ? -12 : 12), 18, 126]], ironDark, 1, 'iron');
    strand(g, [[sx, 2, 168], [CX + (sx < CX ? -12 : 12), 18, 164]], ironDark, 1, 'iron');
  }

  // 2. Dry hollow walkable fuselage gondola (z = 82..204, width tapering toward nose)
  for (let z = 82; z <= 204; z++) {
    const t = (z - 82) / (204 - 82);
    const halfW = Math.round(14 + Math.sin(t * Math.PI) * 7);
    const topY = z < 118 ? 44 : z < 176 ? 56 : 46;
    const isRib = z % 14 === 0;
    const sideMat = isRib ? balsaDark : balsaLight;

    // Floor planks (solid deck at DECK_Y)
    g.box(CX - halfW, 14, z, CX + halfW, DECK_Y, z, balsaLight, 'timber');
    // Keel spine
    g.box(CX - 2, 11, z, CX + 2, 14, z, balsaDark, 'timber');
    // Side walls (hollow interior for walkable headroom >= 2.2m)
    if (z >= 84 && z <= 200) {
      const wallTop = z >= 126 && z <= 144 ? 32 : 38;
      g.box(CX - halfW, DECK_Y, z, CX - halfW + 2, wallTop, z, sideMat, 'timber');
      g.box(CX + halfW - 2, DECK_Y, z, CX + halfW, wallTop, z, sideMat, 'timber');
      // Red patrol trim stripe
      g.box(CX - halfW, 28, z, CX - halfW, 30, z, trimRed, 'fabric');
      g.box(CX + halfW, 28, z, CX + halfW, 30, z, trimRed, 'fabric');
    }
    // Overhead canopy frame ribs (z=86..126 cargo bay & z=146..170 cockpit brow)
    if (isRib && z <= 168) {
      g.box(CX - halfW, topY, z, CX + halfW, topY + 2, z, balsaDark, 'timber');
      g.box(CX - halfW, 38, z, CX - halfW + 2, topY, z, ashFrame, 'timber');
      g.box(CX + halfW - 2, 38, z, CX + halfW, topY, z, ashFrame, 'timber');
    }
  }
  // Forward nose cowling & brass spinner (propeller blades move to nose_propeller child sub-grid at z=219..220)
  g.box(CX - 10, 22, 200, CX + 10, 44, 212, ironDark, 'iron');
  g.box(CX - 6, 26, 212, CX + 6, 40, 218, brass, 'brass');
  g.box(CX - 2, 31, 221, CX + 2, 35, 223, brass, 'brass');

  // 3. Tapered open-truss tail boom (z=0..82)
  for (let z = 0; z <= 82; z++) {
    const u = z / 82;
    const hw = Math.max(2, Math.round(3 + u * 11));
    const botY = Math.round(28 - u * 10);
    const topY = Math.round(38 + u * 8);
    // Four corner longerons
    g.box(CX - hw, botY, z, CX - hw + 1, botY + 1, z, ashFrame, 'timber');
    g.box(CX + hw - 1, botY, z, CX + hw, botY + 1, z, ashFrame, 'timber');
    g.box(CX - hw, topY, z, CX - hw + 1, topY + 1, z, ashFrame, 'timber');
    g.box(CX + hw - 1, topY, z, CX + hw, topY + 1, z, ashFrame, 'timber');
    if (z % 12 === 0 || z === 0) {
      g.box(CX - hw, botY, z, CX + hw, botY + 1, z + 1, balsaDark, 'timber');
      g.box(CX - hw, topY, z, CX + hw, topY + 1, z + 1, balsaDark, 'timber');
      g.box(CX - hw, botY, z, CX - hw + 1, topY, z + 1, balsaDark, 'timber');
      g.box(CX + hw - 1, botY, z, CX + hw, topY, z + 1, balsaDark, 'timber');
    }
  }
  // Tailpost (z=3..6) & horizontal stabilizer spars; tail_rudder flap lives at z=0..2 child sub-grid
  g.box(CX - 1, 24, 3, CX + 1, 62, 6, balsaDark, 'timber');
  g.box(CX - 22, 36, 10, CX + 22, 38, 16, balsaLight, 'timber');
  g.box(CX - 1, 60, 4, CX + 1, 62, 6, brass, 'brass');

  // 4. Cockpit pilot seat & compass pedestal (control yoke moves to helm_yoke child sub-grid)
  g.box(CX - 5, DECK_Y + 1, 146, CX + 5, DECK_Y + 6, 154, balsaDark, 'timber');
  g.box(CX - 5, DECK_Y + 6, 145, CX + 5, DECK_Y + 16, 147, trimRed, 'fabric');
  g.box(CX - 2, DECK_Y + 1, 160, CX + 2, DECK_Y + 12, 164, ironDark, 'iron');

  // 5. Biplane interplane cabane struts (XPBD wing fabric sits in clothParts)
  for (const sx of [CX - 14, CX + 14]) {
    strand(g, [[sx, 28, 126], [sx, 60, 126]], ashFrame, 1, 'timber');
    strand(g, [[sx, 28, 146], [sx, 60, 146]], ashFrame, 1, 'timber');
  }
  // Upper/lower root wing spars
  g.box(CX - 26, 59, 124, CX + 26, 61, 128, balsaDark, 'timber');
  g.box(CX - 26, 59, 144, CX + 26, 61, 148, balsaDark, 'timber');
  g.box(CX - 26, 29, 124, CX + 26, 31, 128, balsaDark, 'timber');
  g.box(CX - 26, 29, 142, CX + 26, 31, 146, balsaDark, 'timber');

  const measureOcc = (grid) => {
    const { dimX: X, dimY: Y, dimZ: Z, cells } = grid;
    let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
    const strideY = X * Z;
    for (let y = 0; y < Y; y++) {
      const yOff = y * strideY;
      for (let z = 0; z < Z; z++) {
        const zOff = yOff + z * X;
        for (let x = 0; x < X; x++) {
          if (!cells[zOff + x]) continue;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
    return { minX, maxX, minY, maxY, minZ, maxZ };
  };
  const shiftHandlePos = (hnd, dx, dy, dz) => {
    if (dx === 0 && dy === 0 && dz === 0) return;
    const seen = new Set();
    for (const buf of hnd.object3D?.buffers ?? []) {
      const pos = buf?.positions;
      if (!pos || seen.has(pos)) continue;
      seen.add(pos);
      for (let i = 0; i < pos.length; i += 3) { pos[i] += dx; pos[i + 1] += dy; pos[i + 2] += dz; }
    }
    if (hnd.bounds?.min && hnd.bounds?.max) {
      hnd.bounds.min.x = +(hnd.bounds.min.x + dx).toFixed(4);
      hnd.bounds.min.y = +(hnd.bounds.min.y + dy).toFixed(4);
      hnd.bounds.min.z = +(hnd.bounds.min.z + dz).toFixed(4);
      hnd.bounds.max.x = +(hnd.bounds.max.x + dx).toFixed(4);
      hnd.bounds.max.y = +(hnd.bounds.max.y + dy).toFixed(4);
      hnd.bounds.max.z = +(hnd.bounds.max.z + dz).toFixed(4);
    }
  };

  const propSub = new VoxelCraftGrid(5, 41, 2, { voxelSizeMeters: VS, materialKeys: ['timber', 'brass'] });
  propSub.box(0, 0, 0, 4, 40, 1, balsaDark, 'timber');
  propSub.box(1, 0, 0, 3, 40, 0, brass, 'brass');

  const yokeSub = new VoxelCraftGrid(15, 3, 3, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  yokeSub.box(0, 0, 0, 14, 2, 2, brass, 'brass');

  const rudderSub = new VoxelCraftGrid(3, 33, 3, { voxelSizeMeters: VS, materialKeys: ['timber', 'brass'] });
  rudderSub.box(0, 0, 0, 2, 32, 2, balsaDark, 'timber');
  rudderSub.box(0, 30, 0, 2, 32, 1, brass, 'brass');

  const partSpecs = [
    {
      id: 'kp_nose_propeller',
      node: 'nose_propeller',
      kind: 'rotor',
      axis: [0, 0, 1],
      amplitude: 6.2832,
      rangeDeg: Object.freeze([0, 360]),
      sub: propSub,
      originCell: [CX - 2, 14, 219],
      pivotCell: [CX + 0.5, 34.5, 220.0],
      bounds: measureOcc(propSub),
    },
    {
      id: 'kp_helm_yoke',
      node: 'helm_yoke',
      kind: 'hinge',
      axis: [0, 0, 1],
      amplitude: 0.6981,
      rangeDeg: Object.freeze([-40, 40]),
      sub: yokeSub,
      originCell: [CX - 7, DECK_Y + 13, 161],
      pivotCell: [CX + 0.5, DECK_Y + 14.5, 162.5],
      bounds: measureOcc(yokeSub),
    },
    {
      id: 'kp_tail_rudder',
      node: 'tail_rudder',
      kind: 'hinge',
      axis: [0, 1, 0],
      amplitude: 0.5236,
      rangeDeg: Object.freeze([-30, 30]),
      sub: rudderSub,
      originCell: [CX - 1, 26, 0],
      pivotCell: [CX + 0.5, 42.5, 3.0],
      bounds: measureOcc(rudderSub),
    },
  ];
  const staticBounds = measureOcc(g);
  let uMinX = staticBounds.minX, uMaxX = staticBounds.maxX;
  let uMinY = staticBounds.minY, uMaxY = staticBounds.maxY;
  let uMinZ = staticBounds.minZ, uMaxZ = staticBounds.maxZ;
  for (const p of partSpecs) {
    const [ox, oy, oz] = p.originCell;
    if (p.bounds.minX + ox < uMinX) uMinX = p.bounds.minX + ox;
    if (p.bounds.maxX + ox > uMaxX) uMaxX = p.bounds.maxX + ox;
    if (p.bounds.minY + oy < uMinY) uMinY = p.bounds.minY + oy;
    if (p.bounds.maxY + oy > uMaxY) uMaxY = p.bounds.maxY + oy;
    if (p.bounds.minZ + oz < uMinZ) uMinZ = p.bounds.minZ + oz;
    if (p.bounds.maxZ + oz > uMaxZ) uMaxZ = p.bounds.maxZ + oz;
  }
  const fullOff = [-((uMinX + uMaxX + 1) * 0.5) * VS, -(uMinY * VS), -((uMinZ + uMaxZ + 1) * 0.5) * VS];
  const staticOff = [-((staticBounds.minX + staticBounds.maxX + 1) * 0.5) * VS, -(staticBounds.minY * VS), -((staticBounds.minZ + staticBounds.maxZ + 1) * 0.5) * VS];

  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    interactionSockets,
    roomKit,
    fluidContainers,
    clothParts,
    riggingLines,
    windPropulsion,
    kineticParts,
    groundOffsetY: 0,
  });
  shiftHandlePos(handle, fullOff[0] - staticOff[0], fullOff[1] - staticOff[1], fullOff[2] - staticOff[2]);
  handle.bounds = {
    min: { x: +(uMinX * VS + fullOff[0]).toFixed(4), y: +(uMinY * VS + fullOff[1]).toFixed(4), z: +(uMinZ * VS + fullOff[2]).toFixed(4) },
    max: { x: +((uMaxX + 1) * VS + fullOff[0]).toFixed(4), y: +((uMaxY + 1) * VS + fullOff[1]).toFixed(4), z: +((uMaxZ + 1) * VS + fullOff[2]).toFixed(4) },
  };
  handle.object3D.bounds = handle.bounds;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  const subHandles = [];
  const resolvedKineticParts = [];
  let extraVerts = 0, extraTris = 0, extraQuads = 0, extraVoxels = 0, extraDraws = 0;
  for (const p of partSpecs) {
    const pivot = [
      +(p.pivotCell[0] * VS + fullOff[0]).toFixed(4),
      +(p.pivotCell[1] * VS + fullOff[1]).toFixed(4),
      +(p.pivotCell[2] * VS + fullOff[2]).toFixed(4),
    ];
    ctx.inspectGrid?.(p.sub, p.node, pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenter = [(p.bounds.minX + p.bounds.maxX + 1) * 0.5, (p.bounds.minY + p.bounds.maxY + 1) * 0.5, (p.bounds.minZ + p.bounds.maxZ + 1) * 0.5];
    shiftHandlePos(
      subHandle,
      (subCenter[0] + p.originCell[0] - p.pivotCell[0]) * VS,
      (subCenter[1] + p.originCell[1] - p.pivotCell[1]) * VS,
      (subCenter[2] + p.originCell[2] - p.pivotCell[2]) * VS
    );
    handle.object3D.children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: p.node,
      position: { x: pivot[0], y: pivot[1], z: pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: p.node, pivot: Object.freeze([...pivot]) },
    });
    subHandles.push(subHandle);
    extraVerts += subHandle.stats?.vertexCount || 0;
    extraTris += subHandle.stats?.triangleCount || 0;
    extraQuads += subHandle.stats?.quadCount || 0;
    extraVoxels += subHandle.stats?.solidVoxels || 0;
    extraDraws += subHandle.stats?.drawCalls || 0;
    resolvedKineticParts.push(Object.freeze({
      id: p.id,
      node: p.node,
      kind: p.kind,
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      pivot: Object.freeze([...pivot]),
      axis: Object.freeze([...p.axis]),
      rangeDeg: p.rangeDeg,
    }));
  }
  if (handle.stats) {
    handle.stats = {
      ...handle.stats,
      vertexCount: (handle.stats.vertexCount || 0) + extraVerts,
      triangleCount: (handle.stats.triangleCount || 0) + extraTris,
      quadCount: (handle.stats.quadCount || 0) + extraQuads,
      solidVoxels: (handle.stats.solidVoxels || 0) + extraVoxels,
      drawCalls: (handle.stats.drawCalls || 0) + extraDraws,
    };
  }
  const baseDispose = handle.dispose?.bind(handle);
  handle.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose?.();
  };
  handle.kineticParts = Object.freeze(resolvedKineticParts);

  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.windPropulsion = windPropulsion;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_biplane_balsa_patrolcraft', 'sky_airship_transit'); }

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
