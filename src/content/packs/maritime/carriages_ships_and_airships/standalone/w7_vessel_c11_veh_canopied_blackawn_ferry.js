/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_canopied_blackawn_ferry.js
 * Wave S2W7-P2-01 Standalone Phase 2 Vessel (V-SKIFF):
 * `c11_veh_canopied_blackawn_ferry` - Black-Mat Canopied River Ferry.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 8.00m (128 voxels along Z, target V-SKIFF band 6-10m)
 *  - Beam: 2.75m (44 voxels along X, target V-SKIFF band 2.2-3.4m)
 *  - Dry hollow planked timber hull (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD black-felt awning & river lugsail in clothParts + riggingLines
 *  - Physical windPropulsion metadata + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_canopied_blackawn_ferry';

const VS = 0.0625;
const DIM_X = 48; // 3.00m grid (hull beam 44 voxels = 2.75m)
const DIM_Y = 64; // 4.00m grid (hull + arched bamboo hoops + stub mast)
const DIM_Z = 128; // 8.00m length (V-SKIFF: 6-10m)

const CX = 24;
const DECK_Y = 10; // 0.625m wide walkable ferry deck

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Black-Mat Canopied River Ferry',
  nameEn: 'Black-Mat Canopied River Ferry',
  lore: 'A cedar-planked river ferry with a wide walkable deck, arched bamboo canopy hoops draped in oiled black-felt awning cloth, stern sculling sweep, and a small forward lugsail for fair river winds.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'river_ferry',
  vesselClass: 'V-SKIFF',
  voxelSizeMeters: VS,
  lengthM: 8.0,
  beamM: 2.75,
  heightM: 3.875,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c11', 'vessel', 'ferry', 'skiff', 'blackawn', 'v_skiff', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 11.4,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.72,
  rudderTorqueNm: 1850,
  maxHullSpeedMps: 4.8,
  draftM: 0.42,
  displacementTons: 2.1,
  propulsionMode: 'sail_and_sculling_sweep',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ferry_bilge_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 420,
    note: 'Dry hollow planked timber bilge shell under ferry floorboards.',
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'black_felt_awning_center',
    kind: 'xpbd_canopy_awning',
    position: Object.freeze([0, toY(34), toZ(64)]),
    size: Object.freeze([2.6, 3.8]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0x262422,
    pin: 'edges',
    amplitude: 0.04,
    phase: 0.0,
  }),
  Object.freeze({
    id: 'ferry_bow_lugsail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, toY(42), toZ(104)]),
    size: Object.freeze([2.3, 2.5]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xdccbb0,
    pin: 'top',
    amplitude: 0.09,
    phase: 0.6,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'forestay_bow',
    from: Object.freeze([0, toY(60), toZ(106)]),
    to: Object.freeze([0, toY(18), toZ(124)]),
    radiusM: 0.014,
    material: 'hemp_rope',
  }),
  Object.freeze({
    id: 'shroud_port',
    from: Object.freeze([0, toY(58), toZ(106)]),
    to: Object.freeze([toX(CX - 20), toY(16), toZ(98)]),
    radiusM: 0.012,
    material: 'hemp_rope',
  }),
  Object.freeze({
    id: 'shroud_starboard',
    from: Object.freeze([0, toY(58), toZ(106)]),
    to: Object.freeze([toX(CX + 20), toY(16), toZ(98)]),
    radiusM: 0.012,
    material: 'hemp_rope',
  }),
  Object.freeze({
    id: 'mainsheet_aft',
    from: Object.freeze([toX(CX + 12), toY(28), toZ(104)]),
    to: Object.freeze([toX(CX + 16), toY(16), toZ(38)]),
    radiusM: 0.01,
    material: 'hemp_rope',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_stern_sweep_oar',
    node: 'stern_sweep_oar',
    kind: 'hinge',
    pivot: Object.freeze([0, toY(18), toZ(18)]),
    axis: Object.freeze([0, 1, 0]),
    rangeDeg: Object.freeze([-45, 45]),
  }),
  Object.freeze({
    id: 'kp_rudder_blade',
    node: 'rudder_blade',
    kind: 'hinge',
    pivot: Object.freeze([0, toY(10), toZ(6)]),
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
      sizeM: Object.freeze([3.0, 4.0, 8.0]),
      options: Object.freeze(['ferry_deck_plan']),
    }),
    Object.freeze({
      id: 'awning_arch_slot',
      kind: 'wall',
      at: Object.freeze([0, toY(DECK_Y), toZ(64)]),
      yaw: 0,
      sizeM: Object.freeze([1.8, 1.8, 0.2]),
      options: Object.freeze(['bamboo_hoop_arch']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'ferry_deck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'passenger_awning_deck',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.0,
          kind: 'cabin',
          x: 0,
          z: toZ(64),
          hx: 1.0,
          hz: 1.8,
        }),
        Object.freeze({
          roomId: 'stern_ferryman_well',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.0,
          kind: 'helm',
          x: 0,
          z: toZ(24),
          hx: 0.9,
          hz: 0.6,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'well_to_cabin',
          kind: 'doorway',
          from: 'stern_ferryman_well',
          to: 'passenger_awning_deck',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), toZ(30)]),
            Object.freeze([0, toY(DECK_Y), toZ(40)]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({
          id: 't_passenger_bench',
          kind: 'seat',
          at: Object.freeze([0, toY(DECK_Y), toZ(64)]),
        }),
        Object.freeze({
          id: 't_ferryman_helm',
          kind: 'helm',
          at: Object.freeze([0, toY(DECK_Y), toZ(24)]),
        }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'awning_arch_slot', roomId: 'passenger_awning_deck' }),
      ]),
    }),
    Object.freeze({
      id: 'bamboo_hoop_arch',
      kind: 'wall',
      material: 'bamboo_black_felt',
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'buoyancy_datum',
    role: 'datum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'waterline_ref',
    role: 'reference',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'bilge_drain',
    role: 'drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 10), y: toY(DECK_Y), z: toZ(38) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 8), y: toY(8), z: toZ(38) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 12), y: toY(DECK_Y), z: toZ(38) }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'helm_wheel',
    role: 'helm_control',
    part: 'stern_sweep_oar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(28) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(22) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(32) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cargo_bay',
    role: 'cargo_deck',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(88) }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(80) }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(92) }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'boarding_gangway',
    role: 'boarding',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 26), y: toY(DECK_Y), z: toZ(92) }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 18), y: toY(DECK_Y), z: toZ(92) }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 28), y: toY(DECK_Y), z: toZ(92) }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'mooring_cleat',
    role: 'mooring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 22), y: toY(DECK_Y), z: toZ(110) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 16), y: toY(16), z: toZ(110) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 24), y: toY(DECK_Y), z: toZ(110) }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'helm_sculling_sweep',
      kind: 'helm',
      socket: 'helm_wheel',
      node: 'stern_sweep_oar',
      at: Object.freeze([0, toY(18), toZ(20)]),
    }),
    Object.freeze({
      id: 'seat_passenger_port',
      kind: 'seat',
      socket: 'cargo_bay',
      at: Object.freeze([toX(CX - 12), toY(DECK_Y + 6), toZ(64)]),
    }),
    Object.freeze({
      id: 'seat_passenger_starboard',
      kind: 'seat',
      socket: 'cargo_bay',
      at: Object.freeze([toX(CX + 12), toY(DECK_Y + 6), toZ(64)]),
    }),
    Object.freeze({
      id: 'cargo_foredeck_bay',
      kind: 'cargo',
      socket: 'cargo_bay',
      at: Object.freeze([0, toY(DECK_Y), toZ(82)]),
      accepts: Object.freeze(['cargo_crate', 'basket', 'supply_sack']),
      clearanceM: Object.freeze([1.4, 1.2, 1.2]),
    }),
    Object.freeze({
      id: 'boarding_starboard_gunwale',
      kind: 'door',
      socket: 'boarding_gangway',
      at: Object.freeze([toX(CX + 18), toY(DECK_Y), toZ(92)]),
    }),
    Object.freeze({
      id: 'control_bilge_plug',
      kind: 'control',
      socket: 'bilge_drain',
      at: Object.freeze([toX(CX - 8), toY(8), toZ(38)]),
    }),
    Object.freeze({
      id: 'control_bow_cleat',
      kind: 'control',
      socket: 'mooring_cleat',
      at: Object.freeze([toX(CX - 16), toY(16), toZ(110)]),
    }),
  ]),
});

const CANONICAL_MATERIALS = Object.freeze(['timber', 'thatch', 'fabric']);

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts && typeof idOrOpts === 'object' && !Array.isArray(idOrOpts);
  const id = isOptsObj ? (idOrOpts.entryId || idOrOpts.id || entryId) : (idOrOpts || entryId);
  const ctx = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: CANONICAL_MATERIALS,
  });
  const cedarPlank = paint('timber', 0x9b6e44);
  const darkHull = paint('timber', 0x5c3e26);
  const bamboo = paint('timber', 0xb6955a);
  const ironDark = paint('metal', 0x3b3f47);
  const brass = paint('metal', 0xc29843);

  // 1. Dry hollow lapstrake timber hull (z = 0..127 -> exact 8.00m length, max beam 44 voxels -> 2.75m)
  for (let z = 0; z < DIM_Z; z++) {
    const t = z / (DIM_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.55);
    const halfBeam = Math.max(2, Math.round(taper * 22));
    const sheer = Math.round((Math.pow(2 * t - 1, 2)) * 5);
    const botY = Math.max(0, Math.round((Math.pow(2 * t - 1, 2)) * 4));
    const gunwaleY = 16 + sheer;

    // Flat river-skiff bottom & keel
    g.box(CX - Math.max(1, halfBeam - 3), botY, z, CX + Math.max(1, halfBeam - 3), botY + 2, z, darkHull, 'timber');
    g.box(CX - 1, Math.max(0, botY - 1), z, CX + 1, botY + 1, z, darkHull, 'timber');

    // Walkable planked deck (hollow bilge cavity underneath)
    if (z >= 14 && z <= 112) {
      g.box(CX - Math.max(1, halfBeam - 2), DECK_Y - 1, z, CX + Math.max(1, halfBeam - 2), DECK_Y, z, cedarPlank, 'timber');
    }

    // Lapstrake hull side strakes
    const lapOut = (z % 8 === 0) ? 1 : 0;
    const hb = Math.min(22, halfBeam + lapOut);
    g.box(CX - hb, botY + 1, z, CX - Math.max(1, halfBeam - 2), gunwaleY, z, z % 12 < 2 ? darkHull : cedarPlank, 'timber');
    g.box(CX + Math.max(1, halfBeam - 2), botY + 1, z, CX + hb, gunwaleY, z, z % 12 < 2 ? darkHull : cedarPlank, 'timber');
    // Gunwale cap rail
    g.box(CX - hb, gunwaleY, z, CX - Math.max(1, halfBeam - 3), gunwaleY + 1, z, darkHull, 'timber');
    g.box(CX + Math.max(1, halfBeam - 3), gunwaleY, z, CX + hb, gunwaleY + 1, z, darkHull, 'timber');
  }

  // Brass mooring cleats on bow port & starboard gunwales
  g.box(CX - 17, 17, 108, CX - 14, 19, 112, brass, 'fabric');
  g.box(CX + 14, 17, 108, CX + 17, 19, 112, brass, 'fabric');

  // 2. Interior passenger bench planks (port & starboard, hollow walk aisle down center)
  for (const bx of [CX - 16, CX + 10]) {
    g.box(bx, DECK_Y + 4, 38, bx + 6, DECK_Y + 5, 86, cedarPlank, 'timber');
    for (const lz of [40, 62, 84]) {
      g.box(bx + 1, DECK_Y + 1, lz, bx + 5, DECK_Y + 4, lz + 2, darkHull, 'timber');
    }
  }

  // 3. Arched bamboo canopy hoops (black-felt cloth lives in clothParts, NOT baked blocks)
  for (const hz of [36, 48, 60, 72, 84, 92]) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      pts.push([
        CX + Math.cos(a) * 19,
        16 + Math.sin(a) * 20,
        hz,
      ]);
    }
    strand(g, pts, bamboo, 0.9, 'thatch');
  }
  // Bamboo ridge pole
  g.box(CX - 1, 35, 36, CX + 1, 37, 92, bamboo, 'thatch');

  // 4. Forward timber mast & horizontal yard spar (sail cloth in clothParts)
  g.box(CX - 1, DECK_Y, 104, CX + 1, 61, 107, darkHull, 'timber');
  g.box(CX - 18, 56, 104, CX + 18, 58, 106, bamboo, 'thatch');
  g.box(CX - 2, 60, 104, CX + 2, 62, 107, brass, 'fabric');

  // 5. Stern sculling sweep oar & forged iron pintle
  g.box(CX - 2, 16, 16, CX + 2, 19, 20, ironDark, 'fabric');
  strand(g, [[CX, 19, 18], [CX + 12, 8, 2]], bamboo, 0.8, 'thatch');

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
