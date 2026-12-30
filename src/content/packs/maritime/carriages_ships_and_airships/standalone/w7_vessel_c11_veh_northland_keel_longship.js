/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_northland_keel_longship.js
 * Wave S2W7-P2-02 Standalone Phase 2 Vessel (V-COAST):
 * `c11_veh_northland_keel_longship` - Northland Keel Longship.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 20.00m (320 voxels along Z, target V-COAST band 16-22m)
 *  - Beam: 5.00m (80 voxels along X, target V-COAST band 4.2-6.2m)
 *  - Walkable planked deck + aft shelter headroom: 2.375m (38 voxels >= 2.2m)
 *  - Dry hollow clinker-planked hull (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD square sail + pennant in clothParts + riggingLines
 *  - Physical windPropulsion metadata + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_northland_keel_longship';

const VS = 0.0625;
const DIM_X = 88; // 5.50m grid (hull beam 80 voxels = 5.00m)
const DIM_Y = 128; // 8.00m grid (keel + clinker hull + tall square-sail mast)
const DIM_Z = 320; // 20.00m length (V-COAST: 16-22m)

const CX = 44;
const DECK_Y = 20; // 1.25m main walkable planked deck

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Northland Keel Longship',
  nameEn: 'Northland Keel Longship',
  lore: 'A clinker-planked oak longship with a sweeping dragon-prow stempost, iron-rimmed gunwale shields, rowing benches, a dry timber bilge, aft steering oar, and a broad square sail rigged for coastal and fjord crossings.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'coastal_longship',
  vesselClass: 'V-COAST',
  voxelSizeMeters: VS,
  lengthM: 20.0,
  beamM: 5.0,
  heightM: 7.875,
  headroomM: 2.375,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c11', 'vessel', 'longship', 'northland', 'keel', 'v_coast', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 64.0,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.86,
  rudderTorqueNm: 7200,
  maxHullSpeedMps: 9.4,
  draftM: 1.05,
  displacementTons: 18.2,
  propulsionMode: 'square_sail_and_oars',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'longship_bilge_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 2100,
    note: 'Dry hollow clinker-planked oak bilge cavity below removable floorboards.',
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'longship_square_sail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, toY(80), toZ(162)]),
    size: Object.freeze([6.4, 5.2]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xf1e5cb,
    pin: 'top',
    amplitude: 0.14,
    phase: 0.0,
  }),
  Object.freeze({
    id: 'longship_masthead_pennant',
    kind: 'xpbd_pennant',
    position: Object.freeze([0, toY(122), toZ(154)]),
    size: Object.freeze([2.4, 0.45]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: 0xa63429,
    pin: 'leading_edge',
    amplitude: 0.18,
    phase: 0.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'forestay_prow',
    from: Object.freeze([0, toY(120), toZ(162)]),
    to: Object.freeze([0, toY(42), toZ(296)]),
    radiusM: 0.02,
    material: 'tarred_hemp',
  }),
  Object.freeze({
    id: 'backstay_stern',
    from: Object.freeze([0, toY(120), toZ(162)]),
    to: Object.freeze([0, toY(38), toZ(26)]),
    radiusM: 0.02,
    material: 'tarred_hemp',
  }),
  Object.freeze({
    id: 'shroud_port_fore',
    from: Object.freeze([0, toY(116), toZ(162)]),
    to: Object.freeze([toX(CX - 34), toY(28), toZ(176)]),
    radiusM: 0.018,
    material: 'tarred_hemp',
  }),
  Object.freeze({
    id: 'shroud_port_aft',
    from: Object.freeze([0, toY(116), toZ(162)]),
    to: Object.freeze([toX(CX - 34), toY(28), toZ(148)]),
    radiusM: 0.018,
    material: 'tarred_hemp',
  }),
  Object.freeze({
    id: 'shroud_starboard_fore',
    from: Object.freeze([0, toY(116), toZ(162)]),
    to: Object.freeze([toX(CX + 34), toY(28), toZ(176)]),
    radiusM: 0.018,
    material: 'tarred_hemp',
  }),
  Object.freeze({
    id: 'shroud_starboard_aft',
    from: Object.freeze([0, toY(116), toZ(162)]),
    to: Object.freeze([toX(CX + 34), toY(28), toZ(148)]),
    radiusM: 0.018,
    material: 'tarred_hemp',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_steering_oar',
    node: 'steering_oar_node',
    kind: 'hinge',
    mode: 'actuator',
    travel: 'rotate',
    amplitude: 0.6109,
    pivot: Object.freeze([2.0625, 1.6563, -4.9688]),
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
      sizeM: Object.freeze([5.5, 8.0, 20.0]),
      options: Object.freeze(['longship_deck_plan']),
    }),
    Object.freeze({
      id: 'aft_shelter_wall',
      kind: 'wall',
      at: Object.freeze([0, toY(DECK_Y), toZ(66)]),
      yaw: 0,
      sizeM: Object.freeze([2.6, 2.0, 0.2]),
      options: Object.freeze(['oak_plank_screen']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'longship_deck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'aft_helm_deck',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.375,
          kind: 'helm',
          x: 0,
          z: toZ(66),
          hx: 1.5,
          hz: 1.8,
        }),
        Object.freeze({
          roomId: 'midship_rowing_well',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.375,
          kind: 'deck',
          x: 0,
          z: toZ(160),
          hx: 1.9,
          hz: 3.4,
        }),
        Object.freeze({
          roomId: 'fore_lookout_deck',
          floorId: 0,
          floorY: toY(DECK_Y),
          ceiling: 2.375,
          kind: 'deck',
          x: 0,
          z: toZ(254),
          hx: 1.4,
          hz: 1.8,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'aft_to_midship',
          kind: 'doorway',
          from: 'aft_helm_deck',
          to: 'midship_rowing_well',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), toZ(88)]),
            Object.freeze([0, toY(DECK_Y), toZ(114)]),
          ]),
        }),
        Object.freeze({
          id: 'midship_to_fore',
          kind: 'doorway',
          from: 'midship_rowing_well',
          to: 'fore_lookout_deck',
          points: Object.freeze([
            Object.freeze([0, toY(DECK_Y), toZ(206)]),
            Object.freeze([0, toY(DECK_Y), toZ(232)]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({
          id: 't_aft_helm',
          kind: 'helm',
          at: Object.freeze([0, toY(DECK_Y), toZ(66)]),
        }),
        Object.freeze({
          id: 't_midship_cargo',
          kind: 'cargo',
          at: Object.freeze([0, toY(DECK_Y), toZ(160)]),
        }),
        Object.freeze({
          id: 't_fore_watch',
          kind: 'lookout',
          at: Object.freeze([0, toY(DECK_Y), toZ(254)]),
        }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'aft_shelter_wall', roomId: 'aft_helm_deck' }),
      ]),
    }),
    Object.freeze({
      id: 'oak_plank_screen',
      kind: 'wall',
      material: 'tarred_oak',
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'buoyancy_datum',
    role: 'datum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(160) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(160) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(12), z: toZ(160) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'waterline_ref',
    role: 'reference',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(16), z: toZ(160) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(16), z: toZ(160) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(16), z: toZ(160) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'bilge_drain',
    role: 'drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 14), y: toY(DECK_Y), z: toZ(126) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 10), y: toY(12), z: toZ(126) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 16), y: toY(DECK_Y), z: toZ(126) }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'helm_wheel',
    role: 'helm_control',
    part: 'steering_oar_node',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 18), y: toY(DECK_Y), z: toZ(66) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 26), y: toY(DECK_Y), z: toZ(54) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 14), y: toY(DECK_Y), z: toZ(74) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cargo_bay',
    role: 'cargo_hold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(148) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(136) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(154) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'boarding_gangway',
    role: 'boarding',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 44), y: toY(DECK_Y), z: toZ(180) }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 34), y: toY(DECK_Y), z: toZ(180) }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 46), y: toY(DECK_Y), z: toZ(180) }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'mooring_cleat',
    role: 'mooring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 26), y: toY(DECK_Y), z: toZ(256) }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 18), y: toY(28), z: toZ(256) }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 28), y: toY(DECK_Y), z: toZ(256) }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'helm_steering_oar',
      kind: 'helm',
      socket: 'helm_wheel',
      node: 'steering_oar_node',
      at: Object.freeze([toX(CX + 26), toY(26), toZ(48)]),
    }),
    Object.freeze({
      id: 'cargo_midship_hold',
      kind: 'cargo',
      socket: 'cargo_bay',
      at: Object.freeze([0, toY(DECK_Y), toZ(136)]),
      accepts: Object.freeze(['cargo_crate', 'barrel', 'supply_sack', 'chest']),
      clearanceM: Object.freeze([2.2, 1.6, 2.4]),
    }),
    Object.freeze({
      id: 'boarding_starboard_mid',
      kind: 'door',
      socket: 'boarding_gangway',
      at: Object.freeze([toX(CX + 34), toY(DECK_Y), toZ(180)]),
    }),
    Object.freeze({
      id: 'control_bilge_bailer',
      kind: 'control',
      socket: 'bilge_drain',
      at: Object.freeze([toX(CX - 10), toY(12), toZ(126)]),
    }),
    Object.freeze({
      id: 'control_bow_mooring',
      kind: 'control',
      socket: 'mooring_cleat',
      at: Object.freeze([toX(CX - 18), toY(28), toZ(256)]),
    }),
    Object.freeze({
      id: 'seat_aft_helm_bench',
      kind: 'seat',
      socket: 'cargo_bay',
      at: Object.freeze([0, toY(DECK_Y + 6), toZ(86)]),
    }),
  ]),
});

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'fabric'],
  });
  const oakLight = paint('timber', 0x93663c);
  const oakDark = paint('timber', 0x4c331e);
  const ironDark = paint('metal', 0x3b3f46);
  const brass = paint('metal', 0xc79d44);
  const shieldRed = paint('silk', 0x9e3226);
  const shieldBlue = paint('silk', 0x2d5478);

  // 1. Clinker-planked oak hull with upturned bow & stern stems (z=0..319 -> 20.00m length, max beam 80 vox -> 5.00m)
  for (let z = 0; z < DIM_Z; z++) {
    const t = z / (DIM_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.62);
    const halfBeam = Math.max(2, Math.round(taper * 40));
    const sheer = Math.round(Math.pow(2 * t - 1, 2) * 18);
    const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 10));
    const gunwaleY = 26 + sheer;

    // Deep oak keel spine
    g.box(CX - 2, botY, z, CX + 2, botY + 3, z, oakDark, 'timber');
    // Clinker stepped hull shell
    const lap = (z % 10 < 2) ? 1 : 0;
    const hb = Math.min(40, halfBeam + lap);
    g.box(CX - Math.max(2, halfBeam - 2), botY + 1, z, CX + Math.max(2, halfBeam - 2), botY + 3, z, oakDark, 'timber');
    g.box(CX - hb, botY + 1, z, CX - Math.max(2, halfBeam - 3), gunwaleY, z, z % 14 < 2 ? oakDark : oakLight, 'timber');
    g.box(CX + Math.max(2, halfBeam - 3), botY + 1, z, CX + hb, gunwaleY, z, z % 14 < 2 ? oakDark : oakLight, 'timber');
    // Gunwale cap rail
    g.box(CX - hb, gunwaleY, z, CX - Math.max(2, halfBeam - 4), gunwaleY + 2, z, oakDark, 'timber');
    g.box(CX + Math.max(2, halfBeam - 4), gunwaleY, z, CX + hb, gunwaleY + 2, z, oakDark, 'timber');

    // Removable planked floorboards (dry hollow bilge underneath)
    if (z >= 36 && z <= 284 && halfBeam > 8) {
      g.box(CX - (halfBeam - 4), DECK_Y - 1, z, CX + (halfBeam - 4), DECK_Y, z, oakLight, 'timber');
    }
  }

  // Sweeping dragon prow & stern curl finials
  g.box(CX - 2, 42, 310, CX + 2, 62, 318, oakDark, 'timber');
  g.box(CX - 3, 58, 306, CX + 3, 66, 315, brass, 'iron');
  g.box(CX - 2, 42, 2, CX + 2, 58, 10, oakDark, 'timber');
  g.box(CX - 3, 54, 5, CX + 3, 62, 13, brass, 'iron');

  // 2. Painted round gunwale shields along midship
  for (let i = 0; i < 8; i++) {
    const sz = 92 + i * 20;
    const t = sz / (DIM_Z - 1);
    const hb = Math.round(Math.pow(Math.sin(t * Math.PI), 0.62) * 40);
    const sCol = i % 2 === 0 ? shieldRed : shieldBlue;
    g.box(CX - hb - 1, 22, sz - 5, CX - hb, 32, sz + 5, sCol, 'fabric');
    g.box(CX - hb - 1, 26, sz - 1, CX - hb - 1, 28, sz + 1, ironDark, 'iron');
    g.box(CX + hb, 22, sz - 5, CX + hb + 1, 32, sz + 5, sCol, 'fabric');
    g.box(CX + hb + 1, 26, sz - 1, CX + hb + 1, 28, sz + 1, ironDark, 'iron');
  }

  // 3. Rower benches (leave center aisle walkable)
  for (let bz = 84; bz <= 236; bz += 24) {
    g.box(CX - 28, DECK_Y + 4, bz, CX - 10, DECK_Y + 6, bz + 6, oakLight, 'timber');
    g.box(CX + 10, DECK_Y + 4, bz, CX + 28, DECK_Y + 6, bz + 6, oakLight, 'timber');
  }

  // 4. Central timber mast & horizontal yard spar (XPBD square sail in clothParts)
  g.box(CX - 3, DECK_Y - 2, 159, CX + 3, DECK_Y + 4, 165, oakDark, 'timber');
  g.box(CX - 2, DECK_Y, 160, CX + 2, 124, 164, oakDark, 'timber');
  g.box(CX - 38, 108, 160, CX + 38, 112, 164, oakLight, 'timber');
  g.box(CX - 2, 122, 160, CX + 2, 126, 164, brass, 'iron');

  // 5. Starboard quarter iron boss stays static; steering oar moves into pivoted child sub-grid.
  g.box(CX + 26, 22, 46, CX + 32, 30, 52, ironDark, 'iron');

  // Brass bow mooring cleats
  g.box(CX - 20, 27, 254, CX - 16, 30, 258, brass, 'iron');
  g.box(CX + 16, 27, 254, CX + 20, 30, 258, brass, 'iron');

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

  // Steering oar sub-grid outside the iron boss (zero duplicate voxels)
  const ox = CX + 33;
  const oy = 4;
  const oz = 28;
  const oarSub = new VoxelCraftGrid(6, 25, 23, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  strand(oarSub, [[0, 22, 20], [3, 2, 2]], oakLight, 1.2, 'timber');
  const oarBounds = measureOcc(oarSub);
  const staticBounds = measureOcc(g);
  const uMinX = Math.min(staticBounds.minX, oarBounds.minX + ox);
  const uMaxX = Math.max(staticBounds.maxX, oarBounds.maxX + ox);
  const uMinY = Math.min(staticBounds.minY, oarBounds.minY + oy);
  const uMaxY = Math.max(staticBounds.maxY, oarBounds.maxY + oy);
  const uMinZ = Math.min(staticBounds.minZ, oarBounds.minZ + oz);
  const uMaxZ = Math.max(staticBounds.maxZ, oarBounds.maxZ + oz);
  const fullOff = [-((uMinX + uMaxX + 1) * 0.5) * VS, -(uMinY * VS), -((uMinZ + uMaxZ + 1) * 0.5) * VS];
  const staticOff = [-((staticBounds.minX + staticBounds.maxX + 1) * 0.5) * VS, -(staticBounds.minY * VS), -((staticBounds.minZ + staticBounds.maxZ + 1) * 0.5) * VS];

  const lodLevel = safeCtx.lodLevel ?? safeCtx.lod ?? 0;
  const pivotCell = [CX + 33.5, 26.5, 48.5];
  const pivot = [
    +(pivotCell[0] * VS + fullOff[0]).toFixed(4),
    +(pivotCell[1] * VS + fullOff[1]).toFixed(4),
    +(pivotCell[2] * VS + fullOff[2]).toFixed(4),
  ];
  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      id: 'kp_steering_oar',
      node: 'steering_oar_node',
      kind: 'hinge',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: 0.6109,
      pivot: Object.freeze([...pivot]),
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([-35, 35]),
    }),
  ]);

  const handle = finish(resolvedId, g, { ...safeCtx, lodLevel }, {
    spec,
    atomicSpec,
    interactionSockets,
    roomKit,
    fluidContainers,
    clothParts,
    riggingLines,
    windPropulsion,
    kineticParts: resolvedKineticParts,
    groundOffsetY: 0,
  });
  shiftHandlePos(handle, fullOff[0] - staticOff[0], fullOff[1] - staticOff[1], fullOff[2] - staticOff[2]);
  handle.bounds = {
    min: { x: +(uMinX * VS + fullOff[0]).toFixed(4), y: +(uMinY * VS + fullOff[1]).toFixed(4), z: +(uMinZ * VS + fullOff[2]).toFixed(4) },
    max: { x: +((uMaxX + 1) * VS + fullOff[0]).toFixed(4), y: +((uMaxY + 1) * VS + fullOff[1]).toFixed(4), z: +((uMaxZ + 1) * VS + fullOff[2]).toFixed(4) },
  };
  handle.object3D.bounds = handle.bounds;
  safeCtx.inspectGrid?.(oarSub, 'steering_oar_node', pivot);
  const oarHandle = buildCraftAssetHandle('steering_oar_node', oarSub, { lodLevel, pivotOrigin: 'center' });
  const oarCenter = [(oarBounds.minX + oarBounds.maxX + 1) * 0.5, (oarBounds.minY + oarBounds.maxY + 1) * 0.5, (oarBounds.minZ + oarBounds.maxZ + 1) * 0.5];
  shiftHandlePos(
    oarHandle,
    (oarCenter[0] + ox - pivotCell[0]) * VS,
    (oarCenter[1] + oy - pivotCell[1]) * VS,
    (oarCenter[2] + oz - pivotCell[2]) * VS
  );
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push({
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: 'steering_oar_node',
    position: { x: pivot[0], y: pivot[1], z: pivot[2] },
    rotation: [0, 0, 0],
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: [1, 1, 1],
    buffers: oarHandle.object3D.buffers,
    bounds: oarHandle.bounds,
    children: oarHandle.object3D.children ?? [],
    userData: { kineticNode: 'steering_oar_node', pivot: Object.freeze([...pivot]) },
  });
  if (handle.stats) {
    handle.stats = {
      ...handle.stats,
      vertexCount: (handle.stats.vertexCount || 0) + (oarHandle.stats?.vertexCount || 0),
      triangleCount: (handle.stats.triangleCount || 0) + (oarHandle.stats?.triangleCount || 0),
      quadCount: (handle.stats.quadCount || 0) + (oarHandle.stats?.quadCount || 0),
      solidVoxels: (handle.stats.solidVoxels || 0) + (oarHandle.stats?.solidVoxels || 0),
      drawCalls: (handle.stats.drawCalls || 0) + (oarHandle.stats?.drawCalls || 0),
    };
  }
  const baseDispose = handle.dispose?.bind(handle);
  handle.dispose = () => {
    oarHandle.dispose?.();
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
  handle.kineticParts = resolvedKineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_northland_keel_longship', 'ship_standard'); }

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
