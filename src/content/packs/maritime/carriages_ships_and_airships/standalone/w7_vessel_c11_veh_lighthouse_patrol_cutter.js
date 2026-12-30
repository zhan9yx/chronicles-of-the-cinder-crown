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
  Object.freeze({ node: 'kp_cutter_rudder', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.6632, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0.0313, 0.8125, -8.5938]), rangeDeg: Object.freeze([-38, 38]) }),
  Object.freeze({ node: 'kp_cutter_helm_wheel', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0.0313, 2.6563, -5]), rangeDeg: Object.freeze([-540, 540]) }),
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
    // Open forward cabin doorway; rudder blade and helm wheel move into pivoted child sub-grids.
    g.clearBox(CX - 9, DECK_Y + 1, 78, CX + 9, 58, 95);
    g.box(CX - 3, 24, 2, CX + 3, 30, 8, P.brass, 'brass');
    // Helm pedestal inside cabin
    g.box(CX - 4, DECK_Y + 1, 56, CX + 4, 42, 62, P.cabinTrim, 'timber');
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
  const lodLevel = options?.lodLevel ?? 0;
  const rudderSub = new VoxelCraftGrid(5, 22, 7, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  rudderSub.box(0, 0, 0, 4, 21, 6, P.keelDark, 'timber');
  const wheelSub = new VoxelCraftGrid(13, 13, 2, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  wheelSub.box(0, 5, 0, 12, 7, 1, P.brass, 'brass');
  wheelSub.box(5, 0, 0, 7, 12, 1, P.brass, 'brass');

  const segOff = [0, 0, -6.0];
  const partSpecs = [
    { node: 'kp_cutter_rudder', kind: 'hinge', axis: [0, 1, 0], amplitude: 0.6632, rangeDeg: Object.freeze([-38, 38]), originCell: [CX - 2, 2, 0], pivotCell: [CX + 0.5, 13.0, 6.5], sub: rudderSub },
    { node: 'kp_cutter_helm_wheel', kind: 'wheel', axis: [0, 0, 1], amplitude: 6.2832, rangeDeg: Object.freeze([-540, 540]), originCell: [CX - 6, 36, 63], pivotCell: [CX + 0.5, 42.5, 64.0], sub: wheelSub },
  ];
  const subHandles = [];
  const resolvedKineticParts = [];
  let extraVerts = 0, extraTris = 0, extraVoxels = 0;
  for (const p of partSpecs) {
    const sb = measureOcc(p.sub);
    const pivot = [
      +((p.pivotCell[0] - CX) * VS + segOff[0]).toFixed(4),
      +(p.pivotCell[1] * VS + segOff[1]).toFixed(4),
      +((p.pivotCell[2] - CZ) * VS + segOff[2]).toFixed(4),
    ];
    options?.inspectGrid?.(p.sub, p.node, pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenter = [(sb.minX + sb.maxX + 1) * 0.5, (sb.minY + sb.maxY + 1) * 0.5, (sb.minZ + sb.maxZ + 1) * 0.5];
    shiftHandlePos(
      subHandle,
      (subCenter[0] + p.originCell[0] - p.pivotCell[0]) * VS,
      (subCenter[1] + p.originCell[1] - p.pivotCell[1]) * VS,
      (subCenter[2] + p.originCell[2] - p.pivotCell[2]) * VS
    );
    children.push({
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
    extraVoxels += subHandle.stats?.solidVoxels || 0;
    resolvedKineticParts.push(Object.freeze({
      node: p.node,
      kind: p.kind,
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      axis: Object.freeze([...p.axis]),
      pivot: Object.freeze([...pivot]),
      rangeDeg: p.rangeDeg,
    }));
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
        for (const sh of subHandles) sh.dispose?.();
      },
    },
    parts,
    bounds,
    stats: Object.freeze({ vertexCount: vertexCount + extraVerts, triangleCount: triangleCount + extraTris, solidVoxels: solidVoxels + extraVoxels, partCount: parts.length + partSpecs.length, voxelSizeMeters: VS }),
    spec,
    windPropulsion,
    fluidContainers,
    clothParts,
    riggingLines,
    kineticParts: Object.freeze(resolvedKineticParts),
    interactionSockets,
    atomicSpec,
    roomKit,
    glassPanes: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const s of specs) s.handle.dispose?.();
      for (const sh of subHandles) sh.dispose?.();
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_lighthouse_patrol_cutter', 'ship_standard'); }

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
