/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_inland_flatbottom_grainbarge.js
 * Wave S2W7-P2-01 (Seat 4): Inland Flat-Bottom Grain Barge (V-COAST, scaled UP to real-world L=18.0m, beam=5.0m).
 * 3-segment planked timber hull (`stern` / `mid` / `bow`) at native VS = 0.0625m, dry 3-bay recessed
 * grain cargo hold, walk-in stern cabin (headroom >= 2.2m), pure-data XPBD mast sail & hold tarp
 * in clothParts, riggingLines, windPropulsion, fluidContainers, roomKit, interactionSockets,
 * and strict atomicSpec v1 preserving storageProfile.slots === sum(storage port slots) = 12 parity.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_veh_inland_flatbottom_grainbarge';

const VS = 0.0625;
const SEG_X = 96; // 6.00m wide (actual beam = 5.00m)
const SEG_Y = 112; // 7.00m tall
const SEG_Z = 96; // 6.00m per segment -> 3 segments = 18.00m total hull length
const CX = 48;
const CZ = 48;

const DECK_Y = 24; // 1.50m weather deck
const DECK_M = DECK_Y * VS;
const CABIN_CEIL_Y = 62; // 3.875m -> interior headroom = 38 voxels = 2.375m >= 2.2m
const SEAT_TOP_Y = 1.9375;

export const spec = Object.freeze({
  id: entryId,
  name: '内河平底运粮驳船',
  nameEn: 'Inland Flat-Bottom Grain Barge',
  category: 'vessel',
  subCategory: 'barge_and_pleasureboat',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  footprintW: 5,
  footprintD: 18,
  heightM: 7.0,
  hullLengthM: 18.0,
  beamWidthM: 5.0,
  cabinHeadroomM: 2.375,
  cruiseSpeedMps: 4.8,
  propulsionRigType: 'sprit_barge_rig',
  actionId: 'pilot_grain_barge',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 2,
    displaySlotCapacity: 3,
    storageSlotCapacity: 12,
    customerSeatCapacity: 1,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_flatbottom_grainbarge_p2',
    appearanceSignature: 'flatbottom_cedar_grain_barge_18m_3bay_hold_stern_cabin_tiller',
    biomeTags: Object.freeze(['inland_canal', 'river_gorge']),
    cultureTags: Object.freeze(['kingdom_morningstar', 'kingdom_greyharbor_south']),
    interactionPurpose: 'river_bulk_grain_transport',
  }),
  palette: Object.freeze({
    keelDark: 0x3b261a,
    hullLower: 0x4f3220,
    hullMain: 0x6e4830,
    hullAlt: 0x82583c,
    deckPlank: 0xa16b47,
    cabinWood: 0x5c3a21,
    ropeHemp: 0xc9963b,
    metalDark: 0x333a45,
    brass: 0xd99b26,
    sailCanvas: 0xd9ccb2,
  }),
  tags: Object.freeze(['c11', 'vehicle', 'rivercraft', 'grain_barge', 'logistics', 'dry_hull', 'w7_p2']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 48.0,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.68,
  rudderTorqueNm: 14200,
  maxHullSpeedMps: 6.2,
  draftM: 1.05,
  displacementTons: 42.0,
  propulsionMode: 'sail_and_oar_sweep',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'grainbarge_dry_cargo_hold',
    closedShell: true,
    initialMass: 0,
    capacityL: 12400,
    spillRimY: DECK_M,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'grainbarge_hold_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: DECK_M, z: 0.5 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.6,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'grainbarge_spritsail',
    kind: 'xpbd_sail',
    material: 'fabric',
    colorHex: 0xd9ccb2,
    areaM2: 36.0,
    widthM: 5.4,
    heightM: 6.2,
    thicknessM: 0.018,
    anchorCornersLocal: Object.freeze([
      Object.freeze([0, 2.8, 1.8]),
      Object.freeze([0, 9.0, 1.8]),
      Object.freeze([0, 2.8, -3.6]),
      Object.freeze([0, 8.2, -3.2]),
    ]),
    stiffness: 0.84,
    damping: 0.14,
  }),
  Object.freeze({
    id: 'grainbarge_hold_tarp',
    kind: 'xpbd_cargo_cover',
    material: 'fabric',
    colorHex: 0x8f7a58,
    widthM: 3.4,
    lengthM: 6.2,
    thicknessM: 0.016,
    anchorCornersLocal: Object.freeze([
      Object.freeze([-1.7, 1.85, -2.5]),
      Object.freeze([1.7, 1.85, -2.5]),
      Object.freeze([-1.7, 1.85, 3.7]),
      Object.freeze([1.7, 1.85, 3.7]),
    ]),
    stiffness: 0.86,
    damping: 0.16,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'barge_forestay', material: 'rope', from: Object.freeze([0, 2.0, 8.4]), to: Object.freeze([0, 9.0, 1.9]), radiusM: 0.02 }),
  Object.freeze({ id: 'barge_shroud_port', material: 'rope', from: Object.freeze([-2.4, 1.7, 1.6]), to: Object.freeze([0, 8.8, 1.9]), radiusM: 0.018 }),
  Object.freeze({ id: 'barge_shroud_stbd', material: 'rope', from: Object.freeze([2.4, 1.7, 1.6]), to: Object.freeze([0, 8.8, 1.9]), radiusM: 0.018 }),
  Object.freeze({ id: 'barge_mainsheet', material: 'rope', from: Object.freeze([0, 2.8, -3.6]), to: Object.freeze([0, 1.7, -7.0]), radiusM: 0.016 }),
]);

export const kineticMetadata = Object.freeze([
  Object.freeze({ node: 'rudder_tiller_arm', type: 'hinge', kind: 'hinge', axis: Object.freeze([0, 1, 0]), pivotLocal: Object.freeze({ x: 0, y: 1.9, z: -8.3 }), angle: 0.733, rangeDeg: Object.freeze([-42, 42]) }),
  Object.freeze({ node: 'hatch_cover_panel', type: 'hinge', kind: 'hinge', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0, y: 1.68, z: 4.5 }), angle: 1.658, rangeDeg: Object.freeze([0, 95]) }),
]);

// Articulated nodes live in furnishingMeta.articulations to keep AtomicSpec node bindings unambiguous.
export const kineticParts = Object.freeze([]);

const SOCK_HELM = `sock_${entryId}_helm`;
const SOCK_SEAT = `sock_${entryId}_seat`;
const SOCK_CARGO_PORT = `sock_${entryId}_cargo_port`;
const SOCK_CARGO_STBD = `sock_${entryId}_cargo_stbd`;
const SOCK_CABIN = `sock_${entryId}_cabin`;
const SOCK_BOW = `sock_${entryId}_bow`;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: SOCK_HELM,
    part: 'rudder_tiller_arm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -7.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -7.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: DECK_M, z: -7.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: SOCK_SEAT,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -6.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SEAT_TOP_Y, z: -7.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: DECK_M, z: -6.8 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: SOCK_CARGO_PORT,
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.9, y: 0, z: 0.2 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.1, y: DECK_M, z: 0.2 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.9, y: 0, z: 0.2 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: SOCK_CARGO_STBD,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.9, y: 0, z: 2.4 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: DECK_M, z: 2.4 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.9, y: 0, z: 2.4 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: SOCK_CABIN,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -6.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -5.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: DECK_M, z: -6.6 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: SOCK_BOW,
    part: 'hatch_cover_panel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 6.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 5.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: DECK_M, z: 6.8 }), yaw: Math.PI / 2 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'cargo_vessel',
  surfaceTopY: DECK_M,
  seatY: SEAT_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: -1.6, hx: 1.6, hz: 1.0 }),
    Object.freeze({ x: 0, z: 0.6, hx: 1.6, hz: 1.0 }),
    Object.freeze({ x: 0, z: 2.8, hx: 1.6, hz: 1.0 }),
    Object.freeze({ x: 0, z: 6.8, hx: 1.2, hz: 0.8 }),
  ]),
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 2400,
  }),
  articulations: kineticMetadata,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'cargo_hold_aft', kind: 'cargo', socket: SOCK_CARGO_PORT, at: Object.freeze([0, 0.5, -1.6]), accepts: Object.freeze(['grain_sack', 'crate', 'barrel', 'bale', 'timber_bundle', 'cargo_pack']), clearanceM: Object.freeze([3.2, 1.4, 2.0]) }),
    Object.freeze({ id: 'cargo_hold_mid', kind: 'cargo', socket: SOCK_CARGO_PORT, at: Object.freeze([0, 0.5, 0.6]), accepts: Object.freeze(['grain_sack', 'crate', 'barrel', 'bale', 'timber_bundle', 'cargo_pack']), clearanceM: Object.freeze([3.2, 1.4, 2.0]) }),
    Object.freeze({ id: 'cargo_hold_fore', kind: 'cargo', socket: SOCK_CARGO_STBD, at: Object.freeze([0, 0.5, 2.8]), accepts: Object.freeze(['grain_sack', 'crate', 'barrel', 'bale', 'timber_bundle', 'cargo_pack']), clearanceM: Object.freeze([3.2, 1.4, 2.0]) }),
    Object.freeze({ id: 'storage_stern_cabin_locker', kind: 'storage', socket: SOCK_CABIN, at: Object.freeze([0, DECK_M + 0.5, -4.6]), accepts: Object.freeze(['grain_sack', 'provision_box', 'rope_coil', 'lantern', 'tool', 'ledger']), slots: 6 }),
    Object.freeze({ id: 'storage_bow_hatch_locker', kind: 'storage', socket: SOCK_BOW, node: 'hatch_cover_panel', at: Object.freeze([0, DECK_M + 0.2, 4.9]), accepts: Object.freeze(['rope_coil', 'anchor', 'oar', 'fishing_net', 'lantern', 'tarp_roll']), slots: 6 }),
    Object.freeze({ id: 'seat_helmsman_bench', kind: 'seat', socket: SOCK_SEAT, at: Object.freeze([0, SEAT_TOP_Y, -7.2]) }),
    Object.freeze({ id: 'control_rudder_tiller', kind: 'control', socket: SOCK_HELM, node: 'rudder_tiller_arm', at: Object.freeze([0, 1.9, -7.8]) }),
    Object.freeze({ id: 'surface_foredeck_workpad', kind: 'surface', socket: SOCK_CARGO_STBD, at: Object.freeze([0, DECK_M, 6.8]), accepts: Object.freeze(['lantern', 'rope_coil', 'bucket', 'crate', 'manifest', 'small_prop']), clearanceM: Object.freeze([2.0, 0.8, 1.2]) }),
    Object.freeze({ id: 'surface_gunwale_oar_rack', kind: 'surface', socket: SOCK_CARGO_PORT, at: Object.freeze([-2.2, DECK_M + 0.3, 0.6]), accepts: Object.freeze(['oar', 'boat_hook', 'punting_pole', 'fishing_rod']), clearanceM: Object.freeze([0.4, 1.65, 3.6]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([5.0, 3.9, 18.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, DECK_M, -4.6]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
    Object.freeze({ id: 'hold_stair', kind: 'stair', at: Object.freeze([0, 0.4375, 4.0]), yaw: 0, sizeM: Object.freeze([1.2, 1.125, 2.0]), options: Object.freeze(['hold_ladder']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_deck', floorId: 0, kind: 'deck', x: 0, z: 6.0, hx: 1.9, hz: 2.2, floorY: DECK_M, ceiling: 2.375 }),
        Object.freeze({ roomId: 'stern_cabin', floorId: 0, kind: 'cabin', x: 0, z: -4.6, hx: 1.75, hz: 2.1, floorY: DECK_M, ceiling: 2.375 }),
        Object.freeze({ roomId: 'grain_hold', floorId: -1, kind: 'hold', x: 0, z: 0.6, hx: 1.9, hz: 3.4, floorY: 0.4375, ceiling: 1.0625 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'deck_to_cabin',
          kind: 'walk',
          from: 'main_deck',
          to: 'stern_cabin',
          points: Object.freeze([
            Object.freeze([0, DECK_M, 3.8]),
            Object.freeze([0, DECK_M, -2.5]),
          ]),
        }),
        Object.freeze({
          id: 'hold_stair',
          kind: 'stair',
          from: 'grain_hold',
          to: 'main_deck',
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'main_deck_focus', kind: 'room', at: Object.freeze([0, DECK_M, 6.0]) }),
        Object.freeze({ id: 'stern_cabin_focus', kind: 'room', at: Object.freeze([0, DECK_M, -4.6]) }),
        Object.freeze({ id: 'grain_hold_focus', kind: 'room', at: Object.freeze([0, 0.4375, 0.6]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'stern_cabin' }),
      ]),
    }),
    Object.freeze({
      id: 'hold_ladder',
      kind: 'stair',
      widthM: 0.8,
      points: Object.freeze([
        Object.freeze([0, 0, -0.5]),
        Object.freeze([0, 1.0625, 0.5]),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'brass' }),
  ]),
});

function halfBeamVoxels(zM) {
  if (zM < -9.0 || zM > 9.0) return 0;
  if (zM < -6.4) {
    const t = (zM + 9.0) / 2.6;
    return Math.round(28 + 12 * Math.sin(t * Math.PI * 0.5));
  }
  if (zM > 6.2) {
    const t = (9.0 - zM) / 2.8;
    return Math.round(26 + 14 * Math.sin(t * Math.PI * 0.5));
  }
  return 40; // 2*40*0.0625 = 5.00m beam
}

function makePainters() {
  return {
    keelDark: paint('timber', spec.palette.keelDark),
    hullLower: paint('timber', spec.palette.hullLower),
    hullMain: paint('timber', spec.palette.hullMain),
    hullAlt: paint('timber', spec.palette.hullAlt),
    deckPlank: paint('timber', spec.palette.deckPlank),
    cabinWood: paint('timber', spec.palette.cabinWood),
    ropeHemp: paint('thatch', spec.palette.ropeHemp),
    ironDark: paint('metal', spec.palette.metalDark),
    brass: paint('metal', spec.palette.brass),
  };
}

function buildSegment(segName, zOffsetM, P, options) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    centerX: CX,
    centerZ: CZ,
  });

  for (let lz = 0; lz < SEG_Z; lz++) {
    const zM = zOffsetM + (lz - CZ) * VS;
    const hb = halfBeamVoxels(zM);
    if (hb <= 0) continue;
    const botHb = Math.max(12, hb - 4);
    const isHold = zM >= -2.5 && zM <= 4.0;

    // Grounded flat pitch-sealed bottom hull floor (y = 0..5)
    g.box(CX - botHb, 0, lz, CX + botHb, 3, lz, P.keelDark, 'timber');
    g.box(CX - hb + 2, 4, lz, CX + hb - 2, 5, lz, P.hullLower, 'timber');

    if (isHold) {
      g.box(CX - hb + 5, 6, lz, CX + hb - 5, 6, lz, P.deckPlank, 'timber');
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? CX - hb : CX + hb - 5;
        const x1 = side < 0 ? CX - hb + 5 : CX + hb;
        g.box(x0, 6, lz, x1, 14, lz, P.hullLower, 'timber');
        g.box(x0, 15, lz, x1, DECK_Y, lz, (lz & 8) ? P.hullMain : P.hullAlt, 'timber');
        g.box(x0, DECK_Y + 1, lz, x1, DECK_Y + 4, lz, P.keelDark, 'timber');
      }
      // Side walk gangways along outer hold perimeter
      g.box(CX - hb + 2, DECK_Y, lz, CX - hb + 10, DECK_Y, lz, P.deckPlank, 'timber');
      g.box(CX + hb - 10, DECK_Y, lz, CX + hb - 2, DECK_Y, lz, P.deckPlank, 'timber');
    } else {
      g.box(CX - hb, 6, lz, CX + hb, 14, lz, P.hullLower, 'timber');
      g.box(CX - hb, 15, lz, CX + hb, DECK_Y - 1, lz, (lz & 8) ? P.hullMain : P.hullAlt, 'timber');
      g.box(CX - hb + 2, DECK_Y, lz, CX + hb - 2, DECK_Y, lz, P.deckPlank, 'timber');
      g.box(CX - hb, DECK_Y + 1, lz, CX - hb + 3, DECK_Y + 5, lz, P.keelDark, 'timber');
      g.box(CX + hb - 3, DECK_Y + 1, lz, CX + hb, DECK_Y + 5, lz, P.keelDark, 'timber');
    }

    // Stern cabin shell (zM in [-6.5, -2.5], interior headroom y = 24..62 = 2.375m >= 2.2m)
    if (segName === 'stern' && zM >= -6.5 && zM <= -2.6) {
      const cabHalf = 28;
      g.box(CX - cabHalf, DECK_Y + 1, lz, CX + cabHalf, CABIN_CEIL_Y, lz, P.cabinWood, 'timber');
      if (zM >= -6.1 && zM <= -2.9) {
        g.clearBox(CX - cabHalf + 4, DECK_Y + 1, lz, CX + cabHalf - 4, CABIN_CEIL_Y - 3, lz);
      }
      g.box(CX - cabHalf - 2, CABIN_CEIL_Y, lz, CX + cabHalf + 2, CABIN_CEIL_Y + 2, lz, P.keelDark, 'timber');
    }
  }

  if (segName === 'stern') {
    // Open stern cabin doorway facing helmsman
    g.clearBox(CX - 10, DECK_Y + 1, 34, CX + 10, 56, 46);
    // Helmsman bench & rudder/tiller
    g.box(CX - 14, DECK_Y + 1, 20, CX + 14, DECK_Y + 7, 28, P.deckPlank, 'timber');
    g.box(CX - 2, 2, 0, CX + 2, 26, 6, P.keelDark, 'timber');
    g.box(CX - 2, 27, 4, CX + 2, 31, 22, P.hullMain, 'timber');
    g.box(CX - 3, 27, 20, CX + 3, 31, 24, P.brass, 'brass');
  } else if (segName === 'mid') {
    // 2 transverse bulkheads splitting the empty hold into 3 cargo bays
    for (const bz of [24, 60]) {
      g.box(CX - 34, 7, bz, CX + 34, 18, bz + 2, P.hullLower, 'timber');
      g.box(CX - 34, 19, bz, CX + 34, 20, bz + 2, P.deckPlank, 'timber');
    }
    // Raised oak hatch coaming
    g.box(CX - 34, DECK_Y + 1, 8, CX - 31, DECK_Y + 6, 95, P.cabinWood, 'timber');
    g.box(CX + 31, DECK_Y + 1, 8, CX + 34, DECK_Y + 6, 95, P.cabinWood, 'timber');
    // Stub mast step for XPBD spritsail (NO voxel sail slab!)
    g.box(CX - 3, DECK_Y, 74, CX + 3, SEG_Y - 2, 80, P.cabinWood, 'timber');
    g.box(CX - 4, 40, 73, CX + 4, 43, 81, P.brass, 'brass');
  } else if (segName === 'bow') {
    // Stowed hatch cover panel on forward lip
    g.box(CX - 30, DECK_Y + 1, 12, CX + 30, DECK_Y + 4, 28, P.hullMain, 'timber');
    g.box(CX - 4, DECK_Y + 4, 18, CX + 4, DECK_Y + 5, 22, P.brass, 'brass');
    // Twin forged-iron mooring bollards & hemp bow bumper
    g.box(CX - 18, DECK_Y + 1, 56, CX - 13, DECK_Y + 8, 61, P.ironDark, 'iron');
    g.box(CX + 13, DECK_Y + 1, 56, CX + 18, DECK_Y + 8, 61, P.ironDark, 'iron');
    g.box(CX - 22, 14, 92, CX + 22, 24, 95, P.ropeHemp, 'timber');
  }

  options?.inspectGrid?.(g, segName);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildBargeSpritMastRig(P, options) {
  const gx = 24;
  const gy = 84;
  const gz = 64;
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VS, centerX: cx, centerZ: cz });
  g.box(cx - 2, 0, cz - 2, cx + 2, gy - 6, cz + 2, P.cabinWood, 'timber');
  g.box(cx - 3, gy - 6, cz - 3, cx + 3, gy - 2, cz + 3, P.brass, 'brass');
  for (let i = 0; i < 28; i++) {
    const lz = cz - i;
    const ly = 32 + Math.round(i * 0.9);
    if (ly < gy - 4) g.box(cx - 1, ly, lz, cx + 1, ly + 2, lz, P.hullMain, 'timber');
  }
  options?.inspectGrid?.(g, 'sprit_mast_rig');
  return buildCraftAssetHandle(`${entryId}_sprit_mast_rig`, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const { x: ox, y: oy, z: oz } = part.localOffset;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function __origBuildW13(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();
  const segDefs = [
    { name: 'stern', zOffsetM: -6.0 },
    { name: 'mid', zOffsetM: 0.0 },
    { name: 'bow', zOffsetM: 6.0 },
  ];
  const specs = [
    ...segDefs.map((s) => ({
      name: s.name,
      localOffset: { x: 0, y: 0, z: s.zOffsetM },
      handle: buildSegment(s.name, s.zOffsetM, P, options),
    })),
    {
      name: 'sprit_mast_rig',
      localOffset: { x: 0, y: 6.75, z: (77 - CZ) * VS },
      handle: buildBargeSpritMastRig(P, options),
    },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || s.handle.buffers,
    children: s.handle.object3D.children || [],
  }));

  const bounds = computeAssembledBounds(parts);
  let vertexCount = 0, triangleCount = 0, solidVoxels = 0;
  for (const p of parts) {
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  return {
    id: entryId,
    entryId,
    groundOffsetY: 0,
    object3D: {
      name: entryId,
      position: { x: 0, y: 0, z: 0 },
      children,
      bounds,
      dispose() {
        for (const s of specs) s.handle.dispose?.();
      },
    },
    parts,
    bounds,
    stats: Object.freeze({ vertexCount, triangleCount, solidVoxels, partCount: parts.length, voxelSizeMeters: VS }),
    spec,
    furnishingMeta,
    windPropulsion,
    fluidContainers,
    clothParts,
    riggingLines,
    kineticParts,
    interactionSockets,
    atomicSpec,
    roomKit,
    glassPanes: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const s of specs) s.handle.dispose?.();
    },
  };
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  windPropulsion,
  fluidContainers,
  clothParts,
  riggingLines,
  kineticParts,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_inland_flatbottom_grainbarge', 'river_barge_packet'); }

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
