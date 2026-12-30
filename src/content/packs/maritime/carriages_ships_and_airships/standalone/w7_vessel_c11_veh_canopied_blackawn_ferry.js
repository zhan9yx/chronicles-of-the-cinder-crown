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

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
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
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.7854,
    pivot: Object.freeze([0, 1.2813, -2.8438]),
    axis: Object.freeze([0, 1, 0]),
    rangeDeg: Object.freeze([-45, 45]),
  }),
  Object.freeze({
    id: 'kp_rudder_blade',
    node: 'rudder_blade',
    kind: 'hinge',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.6109,
    pivot: Object.freeze([0, 0.5, -3.8125]),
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

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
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

  // 5. Forged iron pintle stays static; sweep oar and stern rudder blade live in pivoted sub-grids.
  g.box(CX - 2, 16, 16, CX + 2, 19, 20, ironDark, 'fabric');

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

  // Sweep oar sub-grid placed cleanly above/aft of pintle (y=8..22, z=0..15)
  const oarSub = new VoxelCraftGrid(15, 16, 17, { voxelSizeMeters: VS, materialKeys: ['thatch'] });
  strand(oarSub, [[1, 13, 15], [13, 1, 1]], bamboo, 0.8, 'thatch');

  // Rudder blade sub-grid behind sternpost (zero overlap with hull keel)
  const rudderSub = new VoxelCraftGrid(3, 12, 6, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  rudderSub.box(0, 0, 0, 2, 11, 5, darkHull, 'timber');

  const partSpecs = [
    {
      id: 'kp_stern_sweep_oar',
      node: 'stern_sweep_oar',
      amplitude: 0.7854,
      rangeDeg: Object.freeze([-45, 45]),
      sub: oarSub,
      originCell: [CX - 1, 7, 0],
      pivotCell: [CX + 0.5, 20.5, 15.5],
      bounds: measureOcc(oarSub),
    },
    {
      id: 'kp_rudder_blade',
      node: 'rudder_blade',
      amplitude: 0.6109,
      rangeDeg: Object.freeze([-35, 35]),
      sub: rudderSub,
      originCell: [CX - 1, 2, -6],
      pivotCell: [CX + 0.5, 8.0, 0.0],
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
      kind: 'hinge',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      pivot: Object.freeze([...pivot]),
      axis: Object.freeze([0, 1, 0]),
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_canopied_blackawn_ferry', 'skiff_riverboat'); }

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
