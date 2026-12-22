/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_catamaran_coral_fishingboat.js
 * Wave S2W7-P2-01 Standalone Phase 2 Vessel (V-COAST):
 * `c11_veh_catamaran_coral_fishingboat` - Twin-Hull Coral Outrigger Boat.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 18.00m (288 voxels along Z, target V-COAST band 16-22m)
 *  - Beam: 5.25m (84 voxels along X, target V-COAST band 4.2-6.2m)
 *  - Walkable cross-deck & enclosed deckhouse cabin headroom: 2.375m (38 voxels >= 2.2m)
 *  - Dry hollow twin timber hulls (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD mainsail/jib/awning in clothParts + riggingLines
 *  - Physical windPropulsion metadata + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_catamaran_coral_fishingboat';

const VS = 0.0625;
const DIM_X = 88; // 5.50m grid (twin hulls span 84 voxels = 5.25m beam)
const DIM_Y = 128; // 8.00m grid (hulls + 2.375m cabin + coastal mast)
const DIM_Z = 288; // 18.00m length (V-COAST: 16-22m)

const CX = 44;
const DECK_Y = 24; // 1.50m bridged main deck above waterline
const PORT_HX = 16; // port hull centerline (x=2..30)
const STBD_HX = 72; // starboard hull centerline (x=58..86)

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Twin-Hull Coral Outrigger Boat',
  nameEn: 'Twin-Hull Coral Outrigger Boat',
  lore: 'A coastal twin-hull timber catamaran lashed with heavy hardwood crossbeams, featuring a dry livewell work deck, a 2.375m headroom deckhouse cabin, twin steering rudders, and swept lateen sails for reef fishing.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'coastal_fishing_catamaran',
  vesselClass: 'V-COAST',
  voxelSizeMeters: VS,
  lengthM: 18.0,
  beamM: 5.25,
  heightM: 7.875,
  headroomM: 2.375,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c11', 'vessel', 'catamaran', 'fishingboat', 'coral', 'v_coast', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 46.8,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.84,
  rudderTorqueNm: 5400,
  maxHullSpeedMps: 8.6,
  draftM: 0.92,
  displacementTons: 14.5,
  propulsionMode: 'twin_hull_sail_and_rudder',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'port_hull_bilge_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 1200,
    note: 'Dry hollow port catamaran hull bilge shell.',
  }),
  Object.freeze({
    id: 'starboard_hull_bilge_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 1200,
    note: 'Dry hollow starboard catamaran hull bilge shell.',
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'catamaran_mainsail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, toY(84), toZ(162)]),
    size: Object.freeze([4.8, 5.2]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xefe3c8,
    pin: 'top',
    amplitude: 0.12,
    phase: 0.0,
  }),
  Object.freeze({
    id: 'catamaran_jib_sail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, toY(64), toZ(226)]),
    size: Object.freeze([2.8, 3.6]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0xe6d4b3,
    pin: 'leading_edge',
    amplitude: 0.1,
    phase: 0.5,
  }),
  Object.freeze({
    id: 'aft_sun_awning',
    kind: 'xpbd_canopy_awning',
    position: Object.freeze([0, toY(64), toZ(66)]),
    size: Object.freeze([4.0, 3.6]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xd4c29a,
    pin: 'edges',
    amplitude: 0.05,
    phase: 1.0,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'forestay_center',
    from: Object.freeze([0, toY(122), toZ(176)]),
    to: Object.freeze([0, toY(28), toZ(266)]),
    radiusM: 0.018,
    material: 'hemp_rope',
  }),
  Object.freeze({
    id: 'shroud_port_main',
    from: Object.freeze([0, toY(118), toZ(176)]),
    to: Object.freeze([toX(PORT_HX - 10), toY(26), toZ(154)]),
    radiusM: 0.016,
    material: 'hemp_rope',
  }),
  Object.freeze({
    id: 'shroud_starboard_main',
    from: Object.freeze([0, toY(118), toZ(176)]),
    to: Object.freeze([toX(STBD_HX + 10), toY(26), toZ(154)]),
    radiusM: 0.016,
    material: 'hemp_rope',
  }),
  Object.freeze({
    id: 'backstay_port',
    from: Object.freeze([0, toY(120), toZ(176)]),
    to: Object.freeze([toX(PORT_HX), toY(26), toZ(48)]),
    radiusM: 0.015,
    material: 'hemp_rope',
  }),
  Object.freeze({
    id: 'backstay_starboard',
    from: Object.freeze([0, toY(120), toZ(176)]),
    to: Object.freeze([toX(STBD_HX), toY(26), toZ(48)]),
    radiusM: 0.015,
    material: 'hemp_rope',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_helm_wheel',
    node: 'helm_wheel_node',
    kind: 'rotor',
    pivot: Object.freeze([0, toY(DECK_Y + 18), toZ(126)]),
    axis: Object.freeze([0, 0, 1]),
    rangeDeg: Object.freeze([0, 360]),
  }),
  Object.freeze({
    id: 'kp_rudder_port',
    node: 'rudder_port',
    kind: 'hinge',
    pivot: Object.freeze([toX(PORT_HX), toY(16), toZ(10)]),
    axis: Object.freeze([0, 1, 0]),
    rangeDeg: Object.freeze([-35, 35]),
  }),
  Object.freeze({
    id: 'kp_rudder_starboard',
    node: 'rudder_starboard',
    kind: 'hinge',
    pivot: Object.freeze([toX(STBD_HX), toY(16), toZ(10)]),
    axis: Object.freeze([0, 1, 0]),
    rangeDeg: Object.freeze([-35, 35]),
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([5.5, 8.0, 18.0]),
      options: Object.freeze(['catamaran_deck_plan']),
    }),
    Object.freeze({
      id: 'deckhouse_bulkhead',
      kind: 'wall',
      at: Object.freeze([0, toY(DECK_Y), toZ(132)]),
      yaw: 0,
      sizeM: Object.freeze([3.2, 2.0, 0.2]),
      options: Object.freeze(['teak_bulkhead']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'catamaran_deck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'deckhouse_cabin',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.375,
          kind: 'cabin',
          x: 0,
          z: toZ(110),
          hx: 1.8,
          hz: 2.0,
        }),
        Object.freeze({
          roomId: 'aft_fishing_deck',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.375,
          kind: 'deck',
          x: 0,
          z: toZ(54),
          hx: 2.1,
          hz: 1.5,
        }),
        Object.freeze({
          roomId: 'fore_net_deck',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.375,
          kind: 'deck',
          x: 0,
          z: toZ(176),
          hx: 2.0,
          hz: 1.8,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'cabin_to_aft_deck',
          kind: 'doorway',
          from: 'deckhouse_cabin',
          to: 'aft_fishing_deck',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), toZ(86)]),
            Object.freeze([0, toY(DECK_Y), toZ(70)]),
          ]),
        }),
        Object.freeze({
          id: 'cabin_to_fore_deck',
          kind: 'doorway',
          from: 'deckhouse_cabin',
          to: 'fore_net_deck',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), toZ(134)]),
            Object.freeze([0, toY(DECK_Y), toZ(154)]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({
          id: 't_cabin_helm',
          kind: 'helm',
          at: Object.freeze([0, toY(DECK_Y), toZ(122)]),
        }),
        Object.freeze({
          id: 't_aft_livewell',
          kind: 'cargo',
          at: Object.freeze([0, toY(DECK_Y), toZ(54)]),
        }),
        Object.freeze({
          id: 't_fore_work',
          kind: 'cargo',
          at: Object.freeze([0, toY(DECK_Y), toZ(176)]),
        }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'deckhouse_bulkhead', roomId: 'deckhouse_cabin' }),
      ]),
    }),
    Object.freeze({
      id: 'teak_bulkhead',
      kind: 'wall',
      material: 'teak_timber',
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'buoyancy_datum',
    role: 'datum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(144) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(144) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(144) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'waterline_ref',
    role: 'reference',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(15), z: toZ(144) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(15), z: toZ(144) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(15), z: toZ(144) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'bilge_drain',
    role: 'drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PORT_HX), y: toY(DECK_Y), z: toZ(66) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PORT_HX), y: toY(16), z: toZ(66) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PORT_HX + 8), y: toY(DECK_Y), z: toZ(66) }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'helm_wheel',
    role: 'helm_control',
    part: 'helm_wheel_node',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(118) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(124) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(112) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cargo_bay',
    role: 'fish_livewell_cargo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(62) }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(54) }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(66) }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'boarding_gangway',
    role: 'boarding',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(STBD_HX + 18), y: toY(DECK_Y), z: toZ(150) }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(STBD_HX + 8), y: toY(DECK_Y), z: toZ(150) }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(STBD_HX + 20), y: toY(DECK_Y), z: toZ(150) }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'mooring_cleat',
    role: 'mooring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(PORT_HX - 14), y: toY(DECK_Y), z: toZ(214) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(PORT_HX - 6), y: toY(28), z: toZ(214) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(PORT_HX - 16), y: toY(DECK_Y), z: toZ(214) }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'helm_catamaran_wheel',
      kind: 'helm',
      socket: 'helm_wheel',
      node: 'helm_wheel_node',
      at: Object.freeze([0, toY(DECK_Y + 18), toZ(126)]),
    }),
    Object.freeze({
      id: 'cargo_livewell_hold',
      kind: 'cargo',
      socket: 'cargo_bay',
      at: Object.freeze([0, toY(DECK_Y), toZ(54)]),
      accepts: Object.freeze(['fish_crate', 'coral_basket', 'cargo_crate', 'barrel']),
      clearanceM: Object.freeze([2.4, 1.8, 2.0]),
    }),
    Object.freeze({
      id: 'boarding_starboard_beam',
      kind: 'door',
      socket: 'boarding_gangway',
      at: Object.freeze([toX(STBD_HX + 8), toY(DECK_Y), toZ(150)]),
    }),
    Object.freeze({
      id: 'control_bilge_pump',
      kind: 'control',
      socket: 'bilge_drain',
      at: Object.freeze([toX(PORT_HX), toY(16), toZ(66)]),
    }),
    Object.freeze({
      id: 'control_bow_cleat',
      kind: 'control',
      socket: 'mooring_cleat',
      at: Object.freeze([toX(PORT_HX - 6), toY(28), toZ(214)]),
    }),
    Object.freeze({
      id: 'station_fishing_deck',
      kind: 'station',
      socket: 'cargo_bay',
      domain: 'maritime',
      at: Object.freeze([0, toY(DECK_Y), toZ(176)]),
    }),
  ]),
});

const CANONICAL_MATERIALS = Object.freeze(['timber', 'fabric', 'brass']);

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts && typeof idOrOpts === 'object' && !Array.isArray(idOrOpts);
  const id = isOptsObj ? (idOrOpts.entryId || idOrOpts.id || entryId) : (idOrOpts || entryId);
  const ctx = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const teak = paint('timber', 0x9c6b3d);
  const hullDark = paint('timber', 0x5d3d22);
  const coralTrim = paint('ashlar', 0xc96e55);
  const ironDark = paint('metal', 0x3f434a);
  const brass = paint('metal', 0xc89d47);

  // 1. Twin dry hollow planked timber catamaran hulls (z=0..287 -> 18.00m length, outer beam 5.25m)
  for (const hx of [PORT_HX, STBD_HX]) {
    for (let z = 0; z < DIM_Z; z++) {
      const t = z / (DIM_Z - 1);
      const taper = Math.pow(Math.sin(t * Math.PI), 0.55);
      const hw = Math.max(2, Math.round(taper * 14)); // max outer x = 72+14 = 86, min = 16-14 = 2 => 84 vox = 5.25m
      const sheer = Math.round(Math.pow(2 * t - 1, 2) * 5);
      const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 4));
      const topY = 26 + sheer;

      // Keel & bottom shell
      g.box(hx - hw, botY, z, hx + hw, botY + 2, z, hullDark, 'timber');
      // Hollow shell side strakes (lapstrake stepped outer skin)
      const isStrake = z % 12 < 2;
      g.box(hx - hw, botY + 1, z, hx - Math.max(1, hw - 2), topY, z, isStrake ? hullDark : teak, 'timber');
      g.box(hx + Math.max(1, hw - 2), botY + 1, z, hx + hw, topY, z, isStrake ? hullDark : teak, 'timber');
      // Coral accent stripe along waterline strake
      g.box(hx - hw, 15, z, hx - hw, 17, z, coralTrim, 'fabric');
      g.box(hx + hw, 15, z, hx + hw, 17, z, coralTrim, 'fabric');
      // Top inner cap deck per hull
      if (z >= 16 && z <= 264) {
        g.box(hx - Math.max(1, hw - 2), DECK_Y - 1, z, hx + Math.max(1, hw - 2), DECK_Y, z, teak, 'timber');
      }
    }
    // Stern rudder blade & pintle hardware
    g.box(hx - 1, 4, 2, hx + 1, 24, 8, hullDark, 'timber');
    g.box(hx - 2, 14, 8, hx + 2, 18, 12, ironDark, 'brass');
  }

  // 2. Heavy hardwood crossbeams & bridged walkable main deck (z = 40..226)
  for (let bz = 44; bz <= 220; bz += 22) {
    g.box(PORT_HX - 8, DECK_Y - 3, bz - 2, STBD_HX + 8, DECK_Y - 1, bz + 2, hullDark, 'timber');
  }
  // Main planked cross-deck
  g.box(PORT_HX - 6, DECK_Y - 1, 40, STBD_HX + 6, DECK_Y, 224, teak, 'timber');
  // Deck perimeter stanchions & top rail
  for (let rz = 44; rz <= 220; rz += 24) {
    g.box(PORT_HX - 8, DECK_Y, rz, PORT_HX - 6, DECK_Y + 12, rz + 2, hullDark, 'timber');
    g.box(STBD_HX + 6, DECK_Y, rz, STBD_HX + 8, DECK_Y + 12, rz + 2, hullDark, 'timber');
  }
  g.box(PORT_HX - 8, DECK_Y + 11, 44, PORT_HX - 6, DECK_Y + 13, 220, hullDark, 'timber');
  g.box(STBD_HX + 6, DECK_Y + 11, 44, STBD_HX + 8, DECK_Y + 13, 220, hullDark, 'timber');
  // Brass mooring cleats
  g.box(PORT_HX - 9, DECK_Y + 1, 212, PORT_HX - 5, DECK_Y + 4, 216, brass, 'brass');
  g.box(STBD_HX + 5, DECK_Y + 1, 212, STBD_HX + 9, DECK_Y + 4, 216, brass, 'brass');

  // 3. Enclosed deckhouse cabin (z = 78..142, headroom = 38 voxels = 2.375m)
  const cabTop = DECK_Y + 38;
  g.box(CX - 30, DECK_Y, 78, CX - 28, cabTop, 142, teak, 'timber');
  g.box(CX + 28, DECK_Y, 78, CX + 30, cabTop, 142, teak, 'timber');
  // Front/rear walls with wide open walkable doorways
  g.box(CX - 30, DECK_Y, 78, CX - 10, cabTop, 80, teak, 'timber');
  g.box(CX + 10, DECK_Y, 78, CX + 30, cabTop, 80, teak, 'timber');
  g.box(CX - 10, DECK_Y + 32, 78, CX + 10, cabTop, 80, teak, 'timber');
  g.box(CX - 30, DECK_Y, 140, CX - 10, cabTop, 142, teak, 'timber');
  g.box(CX + 10, DECK_Y, 140, CX + 30, cabTop, 142, teak, 'timber');
  g.box(CX - 10, DECK_Y + 32, 140, CX + 10, cabTop, 142, teak, 'timber');
  // Cabin roof & coral cornice trim
  g.box(CX - 32, cabTop, 76, CX + 32, cabTop + 2, 144, hullDark, 'timber');
  g.box(CX - 32, cabTop - 2, 76, CX + 32, cabTop - 1, 144, coralTrim, 'fabric');
  // Helm pedestal & brass wheel inside cabin
  g.box(CX - 3, DECK_Y, 124, CX + 3, DECK_Y + 18, 128, hullDark, 'timber');
  g.box(CX - 6, DECK_Y + 16, 125, CX + 6, DECK_Y + 20, 127, brass, 'brass');

  // 4. Coastal main mast, boom & bowsprit (XPBD sails live in clothParts)
  g.box(CX - 2, DECK_Y, 174, CX + 2, 124, 178, hullDark, 'timber');
  g.box(CX - 2, 122, 174, CX + 2, 126, 178, brass, 'brass');
  // Horizontal boom & gaff spar
  g.box(CX - 2, 54, 108, CX + 2, 57, 174, teak, 'timber');
  strand(g, [[CX, 114, 176], [CX, 92, 120]], teak, 1, 'timber');
  // Bowsprit running to z=280
  g.box(CX - 2, DECK_Y + 2, 220, CX + 2, DECK_Y + 5, 280, hullDark, 'timber');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 }, {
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
