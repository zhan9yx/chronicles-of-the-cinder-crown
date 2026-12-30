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

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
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
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 6.2832,
    pivot: Object.freeze([0, 2.6563, -0.3438]),
    axis: Object.freeze([0, 0, 1]),
    rangeDeg: Object.freeze([0, 360]),
  }),
  Object.freeze({
    id: 'kp_rudder_port',
    node: 'rudder_port',
    kind: 'hinge',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.6109,
    pivot: Object.freeze([-1.75, 0.9063, -7.5]),
    axis: Object.freeze([0, 1, 0]),
    rangeDeg: Object.freeze([-35, 35]),
  }),
  Object.freeze({
    id: 'kp_rudder_starboard',
    node: 'rudder_starboard',
    kind: 'hinge',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.6109,
    pivot: Object.freeze([1.75, 0.9063, -7.5]),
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

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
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
    // Stern pintle hardware stays static; rudder blades move into pivoted child sub-grids.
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
  // Helm pedestal stays static; brass helm wheel moves into pivoted child sub-grid (z=121..123).
  g.box(CX - 3, DECK_Y, 124, CX + 3, DECK_Y + 18, 128, hullDark, 'timber');

  // 4. Coastal main mast, boom & bowsprit (XPBD sails live in clothParts)
  g.box(CX - 2, DECK_Y, 174, CX + 2, 124, 178, hullDark, 'timber');
  g.box(CX - 2, 122, 174, CX + 2, 126, 178, brass, 'brass');
  // Horizontal boom & gaff spar
  g.box(CX - 2, 54, 108, CX + 2, 57, 174, teak, 'timber');
  strand(g, [[CX, 114, 176], [CX, 92, 120]], teak, 1, 'timber');
  // Bowsprit running to z=280
  g.box(CX - 2, DECK_Y + 2, 220, CX + 2, DECK_Y + 5, 280, hullDark, 'timber');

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

  const wheelSub = new VoxelCraftGrid(13, 13, 3, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  wheelSub.box(0, 5, 0, 12, 7, 2, brass, 'brass');
  wheelSub.box(5, 0, 0, 7, 12, 2, brass, 'brass');
  const makeRudderSub = (node, hx) => {
    const rSub = new VoxelCraftGrid(3, 21, 6, { voxelSizeMeters: VS, materialKeys: ['timber'] });
    rSub.box(0, 0, 0, 2, 20, 5, hullDark, 'timber');
    return {
      id: node === 'rudder_port' ? 'kp_rudder_port' : 'kp_rudder_starboard',
      node,
      kind: 'hinge',
      axis: [0, 1, 0],
      amplitude: 0.6109,
      rangeDeg: Object.freeze([-35, 35]),
      sub: rSub,
      originCell: [hx - 1, 4, 2],
      pivotCell: [hx + 0.5, 14.5, 8.0],
      bounds: measureOcc(rSub),
    };
  };
  const partSpecs = [
    {
      id: 'kp_helm_wheel',
      node: 'helm_wheel_node',
      kind: 'rotor',
      axis: [0, 0, 1],
      amplitude: 6.2832,
      rangeDeg: Object.freeze([0, 360]),
      sub: wheelSub,
      originCell: [CX - 6, DECK_Y + 12, 121],
      pivotCell: [CX + 0.5, DECK_Y + 18.5, 122.5],
      bounds: measureOcc(wheelSub),
    },
    makeRudderSub('rudder_port', PORT_HX),
    makeRudderSub('rudder_starboard', STBD_HX),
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

  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.windPropulsion = windPropulsion;
  handle.kineticParts = Object.freeze(resolvedKineticParts);
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_catamaran_coral_fishingboat', 'ship_standard'); }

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
