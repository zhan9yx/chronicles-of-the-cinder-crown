/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_lighthouse_patrol_cutter.js
 * Wave S2W7-P2-01 (Seat 4): Lighthouse Patrol Cutter (V-COAST, real-world scale L=18.0m, beam=4.8m).
 * 3-segment planked timber hull (`stern` / `mid` / `bow`) at native VS = 0.0625m, hollow dry bilge,
 * walk-in aft wheelhouse cabin (headroom >= 2.2m), pure-data XPBD mainsail & jib in clothParts,
 * riggingLines, windPropulsion, fluidContainers, roomKit, interactionSockets, and strict atomicSpec v1.
 */

import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_veh_lighthouse_patrol_cutter';

const VS = 0.0625;
const SEG_X = 96; // 6.00m wide
const SEG_Y = 128; // 8.00m tall (cabin + stub mast base; sail handled via XPBD clothParts)
const SEG_Z = 96; // 6.00m per segment -> 3 segments = 18.00m total hull length
const CX = 48;
const CZ = 48;

const DECK_Y = 26; // 1.625m main weather deck
const DECK_M = DECK_Y * VS; // 1.625m
const CABIN_CEIL_Y = 64; // 4.00m -> interior headroom = 38 voxels = 2.375m >= 2.2m

export const spec = Object.freeze({
  id: entryId,
  name: '灯塔巡逻快艇',
  nameEn: 'Lighthouse Patrol Cutter',
  category: 'vessel',
  subCategory: 'coastal_cutter',
  functionalSlotType: 'patrol_vessel',
  voxelSizeMeters: VS,
  footprintW: 5,
  footprintD: 18,
  heightM: 8.0,
  hullLengthM: 18.0,
  beamWidthM: 4.8,
  cabinHeadroomM: 2.375,
  cruiseSpeedMps: 7.4,
  propulsionRigType: 'gaff_sloop',
  actionId: 'helm_patrol_cutter',
  palette: Object.freeze({
    keelDark: 0x2c2019,
    hullLower: 0x3b3d42,
    hullMain: 0x5c3e28,
    hullStripe: 0xc9a043,
    deckPlank: 0x9c724c,
    cabinWhite: 0xd8d1c2,
    cabinTrim: 0x452f20,
    ironDark: 0x292f38,
    brass: 0xd6a33e,
    sailCanvas: 0xe6dfd1,
  }),
  tags: Object.freeze(['c11', 'vessel', 'coastal_cutter', 'patrol', 'dry_hull', 'w7_p2']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 64.0,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.78,
  rudderTorqueNm: 18500,
  maxHullSpeedMps: 9.2,
  draftM: 1.35,
  displacementTons: 28.5,
  propulsionMode: 'sail_and_auxiliary_oar',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'patrol_cutter_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 6800,
    spillRimY: DECK_M,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'cutter_bilge_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: DECK_M, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.1,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'cutter_mainsail',
    kind: 'xpbd_sail',
    material: 'fabric',
    colorHex: 0xe6dfd1,
    areaM2: 44.0,
    widthM: 6.2,
    heightM: 7.4,
    thicknessM: 0.018,
    anchorCornersLocal: Object.freeze([
      Object.freeze([0, 3.2, 0.8]),
      Object.freeze([0, 10.6, 0.8]),
      Object.freeze([0, 3.2, -5.4]),
      Object.freeze([0, 9.2, -4.6]),
    ]),
    stiffness: 0.88,
    damping: 0.12,
  }),
  Object.freeze({
    id: 'cutter_jib_sail',
    kind: 'xpbd_sail',
    material: 'fabric',
    colorHex: 0xede7d9,
    areaM2: 20.0,
    widthM: 4.4,
    heightM: 6.8,
    thicknessM: 0.016,
    anchorCornersLocal: Object.freeze([
      Object.freeze([0, 2.3, 8.6]),
      Object.freeze([0, 9.8, 0.9]),
      Object.freeze([0, 2.4, 2.0]),
    ]),
    stiffness: 0.86,
    damping: 0.12,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'forestay', material: 'rope', from: Object.freeze([0, 2.3, 8.6]), to: Object.freeze([0, 10.6, 0.9]), radiusM: 0.02 }),
  Object.freeze({ id: 'backstay', material: 'rope', from: Object.freeze([0, 1.9, -8.4]), to: Object.freeze([0, 10.6, 0.9]), radiusM: 0.02 }),
  Object.freeze({ id: 'shroud_port', material: 'rope', from: Object.freeze([-2.3, 1.75, 0.6]), to: Object.freeze([0, 10.4, 0.9]), radiusM: 0.018 }),
  Object.freeze({ id: 'shroud_stbd', material: 'rope', from: Object.freeze([2.3, 1.75, 0.6]), to: Object.freeze([0, 10.4, 0.9]), radiusM: 0.018 }),
  Object.freeze({ id: 'mainsheet', material: 'rope', from: Object.freeze([0, 3.2, -5.4]), to: Object.freeze([0, 1.85, -7.2]), radiusM: 0.016 }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'kp_cutter_rudder', kind: 'hinge', axis: Object.freeze([0, 1, 0]), pivotLocal: Object.freeze({ x: 0, y: 1.25, z: -8.6 }), rangeDeg: Object.freeze([-38, 38]) }),
  Object.freeze({ node: 'kp_cutter_helm_wheel', kind: 'wheel', axis: Object.freeze([0, 0, 1]), pivotLocal: Object.freeze({ x: 0, y: 2.55, z: -3.8 }), rangeDeg: Object.freeze([-540, 540]) }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'cutter_helm_station',
    part: 'kp_cutter_helm_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -4.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -3.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: DECK_M, z: -4.8 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'cutter_cabin_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -1.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -2.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -0.9 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'cutter_mid_cargo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: DECK_M, z: 1.8 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.8 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: DECK_M, z: 1.8 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'cutter_bow_lookout',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 5.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 6.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: 5.0 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'cutter_helm', kind: 'helm', socket: 'cutter_helm_station', node: 'kp_cutter_helm_wheel', at: Object.freeze([0, 2.55, -3.8]) }),
    Object.freeze({ id: 'cutter_cabin_entry', kind: 'door', socket: 'cutter_cabin_door', at: Object.freeze([0, DECK_M, -2.0]) }),
    Object.freeze({
      id: 'cutter_hold_cargo',
      kind: 'cargo',
      socket: 'cutter_mid_cargo',
      at: Object.freeze([0, 0.75, 1.8]),
      accepts: Object.freeze(['supply_crate', 'signal_lamp_oil', 'rope_coil', 'grain_sack']),
      clearanceM: Object.freeze([2.2, 1.2, 2.8]),
    }),
    Object.freeze({
      id: 'cutter_supply_locker',
      kind: 'storage',
      socket: 'cutter_cabin_door',
      at: Object.freeze([1.1, 2.1, -3.6]),
      accepts: Object.freeze(['lantern', 'flare', 'spyglass', 'ledger', 'rope_coil']),
      slots: 8,
    }),
    Object.freeze({ id: 'cutter_bow_signal_lamp', kind: 'light', socket: 'cutter_bow_lookout', at: Object.freeze([0, 2.35, 7.6]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.8, 4.0, 18.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, DECK_M, -4.0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
    Object.freeze({ id: 'hold_stair', kind: 'stair', at: Object.freeze([0, 0.375, 2.5]), yaw: 0, sizeM: Object.freeze([1.2, 1.3125, 2.0]), options: Object.freeze(['hold_ladder']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_deck', floorId: 0, kind: 'deck', x: 0, z: 2.0, hx: 1.9, hz: 4.0, floorY: DECK_M, ceiling: 2.375 }),
        Object.freeze({ roomId: 'aft_cabin', floorId: 0, kind: 'cabin', x: 0, z: -4.0, hx: 1.65, hz: 2.2, floorY: DECK_M, ceiling: 2.375 }),
        Object.freeze({ roomId: 'dry_hold', floorId: -1, kind: 'hold', x: 0, z: 1.0, hx: 1.5, hz: 2.6, floorY: 0.375, ceiling: 1.25 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'deck_to_cabin',
          kind: 'walk',
          from: 'main_deck',
          to: 'aft_cabin',
          points: Object.freeze([
            Object.freeze([0, DECK_M, -1.9]),
            Object.freeze([0, DECK_M, -2.1]),
          ]),
        }),
        Object.freeze({
          id: 'hold_stair',
          kind: 'stair',
          from: 'dry_hold',
          to: 'main_deck',
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'main_deck_focus', kind: 'room', at: Object.freeze([0, DECK_M, 2.0]) }),
        Object.freeze({ id: 'aft_cabin_focus', kind: 'room', at: Object.freeze([0, DECK_M, -4.0]) }),
        Object.freeze({ id: 'dry_hold_focus', kind: 'room', at: Object.freeze([0, 0.375, 1.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'aft_cabin' }),
      ]),
    }),
    Object.freeze({
      id: 'hold_ladder',
      kind: 'stair',
      widthM: 0.8,
      points: Object.freeze([
        Object.freeze([0, 0, -0.5]),
        Object.freeze([0, 1.25, 0.5]),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'brass' }),
  ]),
});

// Half-beam in voxels at global zMeters in [-9.0, +9.0]
function halfBeamVoxels(zM) {
  if (zM < -9.0 || zM > 9.0) return 0;
  if (zM >= 3.0) {
    const t = (9.0 - zM) / 6.0;
    return Math.max(3, Math.round(38 * Math.pow(Math.sin(t * Math.PI * 0.5), 0.72)));
  }
  if (zM <= -5.5) {
    const t = (zM + 9.0) / 3.5;
    return Math.max(22, Math.round(22 + 16 * Math.sin(t * Math.PI * 0.5)));
  }
  return 38; // 2*38*0.0625 = 4.75m (~4.8m beam)
}

function makePainters() {
  return {
    keelDark: paint('timber', spec.palette.keelDark),
    hullLower: paint('timber', spec.palette.hullLower),
    hullMain: paint('timber', spec.palette.hullMain),
    hullStripe: paint('plaster', spec.palette.hullStripe),
    deckPlank: paint('timber', spec.palette.deckPlank),
    cabinWhite: paint('plaster', spec.palette.cabinWhite),
    cabinTrim: paint('timber', spec.palette.cabinTrim),
    ironDark: paint('metal', spec.palette.ironDark),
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
    const botHb = Math.max(2, Math.round(hb * 0.68));
    const isHold = zM >= -0.5 && zM <= 4.2;

    // Grounded keel & flat-bottom bilge strakes (y = 0..5)
    g.box(CX - botHb, 0, lz, CX + botHb, 2, lz, P.keelDark, 'timber');
    g.box(CX - hb + 2, 3, lz, CX + hb - 2, 5, lz, P.hullLower, 'timber');

    // Solid bow stempost & closed stern transom (zero split prow or open stern!)
    if (zM >= 8.3 || hb <= 7) {
      g.box(CX - hb, 4, lz, CX + hb, 33, lz, P.keelDark, 'timber');
      continue;
    }
    if (zM <= -8.6) {
      g.box(CX - hb, 4, lz, CX + hb, 33, lz, P.hullMain, 'timber');
      g.box(CX - hb, 23, lz, CX + hb, 24, lz, P.hullStripe, 'timber');
      continue;
    }

    // Hollow dry hull sides (y = 6..DECK_Y)
    const wallT = 4;
    if (isHold) {
      g.box(CX - hb + wallT, 6, lz, CX + hb - wallT, 6, lz, P.deckPlank, 'timber');
    } else {
      g.box(CX - hb + wallT, 6, lz, CX + hb - wallT, DECK_Y, lz, P.hullLower, 'timber');
      g.box(CX - hb + wallT, DECK_Y, lz, CX + hb - wallT, DECK_Y, lz, P.deckPlank, 'timber');
    }
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? CX - hb : CX + hb - wallT;
      const x1 = side < 0 ? CX - hb + wallT : CX + hb;
      g.box(x0, 6, lz, x1, 14, lz, P.hullLower, 'timber');
      g.box(x0, 15, lz, x1, 22, lz, P.hullMain, 'timber');
      g.box(x0, 23, lz, x1, 24, lz, P.hullStripe, 'timber');
      g.box(x0, 25, lz, x1, DECK_Y, lz, P.keelDark, 'timber');
      // Bulwark railing (y = 27..33)
      g.box(x0, DECK_Y + 1, lz, side < 0 ? x0 + 2 : x1, 33, lz, P.cabinTrim, 'timber');
    }
    if (isHold) {
      // Side walkways alongside cargo hatch
      g.box(CX - hb + 1, DECK_Y, lz, CX - hb + 8, DECK_Y, lz, P.deckPlank, 'timber');
      g.box(CX + hb - 8, DECK_Y, lz, CX + hb - 1, DECK_Y, lz, P.deckPlank, 'timber');
    }

    // Aft wheelhouse cabin (zM in [-6.5, -2.0], interior headroom y = 26..64 = 2.375m >= 2.2m)
    if (segName === 'stern' && zM >= -6.5 && zM <= -2.0) {
      const cabHalf = 28;
      g.box(CX - cabHalf, DECK_Y + 1, lz, CX + cabHalf, CABIN_CEIL_Y, lz, P.cabinWhite, 'timber');
      if (zM >= -6.1 && zM <= -2.3) {
        g.clearBox(CX - cabHalf + 3, DECK_Y + 1, lz, CX + cabHalf - 3, CABIN_CEIL_Y - 3, lz);
      }
      // Roof overhang cap & brass lamp trim
      g.box(CX - cabHalf - 2, CABIN_CEIL_Y, lz, CX + cabHalf + 2, CABIN_CEIL_Y + 2, lz, P.cabinTrim, 'timber');
    }
  }

  // Segment-specific landmarks
  if (segName === 'stern') {
    // Open forward cabin doorway & stern transom rudder
    g.clearBox(CX - 9, DECK_Y + 1, 78, CX + 9, 58, 95);
    g.box(CX - 2, 2, 0, CX + 2, 26, 6, P.keelDark, 'timber');
    g.box(CX - 3, 24, 2, CX + 3, 30, 8, P.brass, 'brass');
    // Helm pedestal inside cabin
    g.box(CX - 4, DECK_Y + 1, 56, CX + 4, 42, 62, P.cabinTrim, 'timber');
    g.box(CX - 2, 38, 63, CX + 2, 46, 64, P.brass, 'brass');
  } else if (segName === 'mid') {
    // Raised oak hatch coaming around dry hold
    g.box(CX - 28, DECK_Y + 1, 40, CX + 28, DECK_Y + 5, 43, P.cabinTrim, 'timber');
    g.box(CX - 28, DECK_Y + 1, 92, CX + 28, DECK_Y + 5, 95, P.cabinTrim, 'timber');
    // Central mainmast trunk (NO thick voxel sail slab — XPBD clothParts handles sails!)
    g.box(CX - 3, DECK_Y, 60, CX + 3, SEG_Y - 2, 66, P.cabinTrim, 'timber');
    g.box(CX - 4, 42, 59, CX + 4, 45, 67, P.brass, 'brass');
    g.box(CX - 4, 96, 59, CX + 4, 99, 67, P.ironDark, 'iron');
  } else if (segName === 'bow') {
    // Twin forged-iron mooring bollards & bow signal lamp post
    g.box(CX - 18, DECK_Y + 1, 46, CX - 13, DECK_Y + 8, 51, P.ironDark, 'iron');
    g.box(CX + 13, DECK_Y + 1, 46, CX + 18, DECK_Y + 8, 51, P.ironDark, 'iron');
    g.box(CX - 3, DECK_Y + 1, 70, CX + 3, DECK_Y + 14, 76, P.brass, 'brass');
    g.box(CX - 2, DECK_Y + 14, 71, CX + 2, DECK_Y + 18, 75, P.hullStripe, 'brass');
    // Short bowsprit spar
    g.box(CX - 2, 34, 80, CX + 2, 37, 95, P.cabinTrim, 'timber');
  }

  options?.inspectGrid?.(g, segName);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildCutterMastRig(P, options) {
  const gx = 32;
  const gy = 128;
  const gz = 80;
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VS, centerX: cx, centerZ: cz });
  g.box(cx - 3, 0, cz - 3, cx + 3, 72, cz + 3, P.cabinTrim, 'timber');
  g.box(cx - 2, 72, cz - 2, cx + 2, gy - 6, cz + 2, P.deckPlank, 'timber');
  g.box(cx - 3, gy - 6, cz - 3, cx + 3, gy - 2, cz + 3, P.brass, 'brass');
  g.box(cx - 10, 68, cz - 4, cx + 10, 71, cz + 4, P.cabinTrim, 'timber');
  // Gaff-rigged cutter spar extending aft
  for (let i = 0; i < 34; i++) {
    const lz = cz - i;
    const ly = 56 + Math.round(i * 0.45);
    g.box(cx - 2, ly, lz, cx + 2, ly + 2, lz, P.cabinTrim, 'timber');
  }
  options?.inspectGrid?.(g, 'mainmast_rig');
  return buildCraftAssetHandle(`${entryId}_mainmast_rig`, g, {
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

export function build(idOrCtx = {}, maybeCtx) {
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
      name: 'mainmast_rig',
      localOffset: { x: 0, y: 7.75, z: (63 - CZ) * VS },
      handle: buildCutterMastRig(P, options),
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
