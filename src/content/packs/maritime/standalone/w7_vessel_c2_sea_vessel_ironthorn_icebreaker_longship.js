/**
 * @file src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_ironthorn_icebreaker_longship.js
 * Wave S2W7-P2-02 (Seat 4): Ironthorn Icebreaker Longship (V-MED, L=28.5m, beam=7.5m).
 * 3-segment iron-shod timber hull (`stern` / `mid` / `bow`) at native VS = 0.0625m,
 * reinforced forged-iron prow ram, hollow dry bilge, walk-in armored deckhouse
 * (headroom 2.50m >= 2.3m), pure-data XPBD square sail & storm jib in clothParts,
 * riggingLines, windPropulsion, fluidContainers, roomKit, interactionSockets, and strict atomicSpec v1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c2_sea_vessel_ironthorn_icebreaker_longship';

const VS = 0.0625;
const SEG_X = 128; // 8.00m wide (actual beam = 7.50m)
const SEG_Y = 128; // 8.00m tall
const SEG_Z = 152; // 9.50m per segment -> 3 segments = 28.50m total length
const CX = 64;
const CZ = 76;

const DECK_Y = 28; // 1.75m weather deck
const DECK_M = DECK_Y * VS;
const CABIN_CEIL_Y = 68; // 4.25m -> interior headroom = 2.50m >= 2.3m

export const spec = Object.freeze({
  id: entryId,
  name: '铁棘破冰长船',
  nameEn: 'Ironthorn Icebreaker Longship',
  category: 'vessel',
  subCategory: 'icebreaker_longship',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  realWorldDimensionsM: Object.freeze({ length: 28.5, beam: 7.5, height: 7.6 }),
  deckHeadroomM: 2.5,
  hullClass: 'V-MED',
  palette: Object.freeze({
    hullDark: 0x2c241d,
    hullMain: 0x4b3b2c,
    hullAlt: 0x5c4936,
    deckPlank: 0x826b4f,
    ironPlate: 0x3b4248,
    ironLight: 0x565f66,
    brass: 0xb99247,
    ropeHemp: 0x99845c,
  }),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 118,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.76,
  rudderTorqueNm: 38500,
  maxHullSpeedMps: 8.8,
  draftM: 2.15,
  displacementTons: 128.0,
  propulsionMode: 'square_sail_and_oar_banks',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `${entryId}_dry_hull_bilge`,
    kind: 'hull_bilge',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 21000,
    boundsLocal: Object.freeze({
      min: Object.freeze([-2.8, 0.25, -11.5]),
      max: Object.freeze([2.8, 1.55, 11.2]),
    }),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'longship_mainsail_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xd9cfc0,
    widthM: 8.8,
    heightM: 9.6,
    anchorTop: Object.freeze([0, 14.8, 0.8]),
    anchorBottom: Object.freeze([0, 5.2, 0.8]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.9,
    damping: 0.16,
  }),
  Object.freeze({
    id: 'longship_storm_jib_xpbd',
    kind: 'sail',
    material: 'silk',
    colorHex: 0xcabfaf,
    widthM: 4.8,
    heightM: 6.4,
    anchorTop: Object.freeze([0, 12.2, 1.2]),
    anchorBottom: Object.freeze([0, 2.8, 12.6]),
    mastAxis: Object.freeze([0, 1, 0]),
    stiffness: 0.88,
    damping: 0.16,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'longship_forestay', material: 'rope', from: Object.freeze([0, 2.8, 13.4]), to: Object.freeze([0, 13.8, 0.8]), radiusM: 0.026 }),
  Object.freeze({ id: 'longship_shroud_port', material: 'rope', from: Object.freeze([-3.6, 2.0, 0.6]), to: Object.freeze([0, 13.6, 0.8]), radiusM: 0.024 }),
  Object.freeze({ id: 'longship_shroud_stbd', material: 'rope', from: Object.freeze([3.6, 2.0, 0.6]), to: Object.freeze([0, 13.6, 0.8]), radiusM: 0.024 }),
  Object.freeze({ id: 'longship_backstay', material: 'rope', from: Object.freeze([0, 4.4, -12.0]), to: Object.freeze([0, 13.8, 0.8]), radiusM: 0.024 }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'kp_longship_rudder', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.6981, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 1.4063, -13.5]), rangeDeg: Object.freeze([-40, 40]) }),
  Object.freeze({ node: 'kp_longship_hatch', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 1.6581, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, DECK_M + 0.25, 4.5]), rangeDeg: Object.freeze([0, 95]) }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'longship_helm_station',
    part: 'kp_longship_rudder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -10.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -12.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: DECK_M, z: -10.8 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'longship_cabin_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -3.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -4.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: DECK_M, z: -2.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'longship_cargo_hatch',
    part: 'kp_longship_hatch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: DECK_M, z: 3.8 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 3.8 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: DECK_M, z: 3.8 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'longship_helm', kind: 'helm', socket: 'longship_helm_station', node: 'kp_longship_rudder', at: Object.freeze([0, 2.65, -12.2]) }),
    Object.freeze({ id: 'longship_cabin_door', kind: 'door', socket: 'longship_cabin_entry', at: Object.freeze([0, DECK_M, -4.4]) }),
    Object.freeze({
      id: 'longship_hold_cargo',
      kind: 'cargo',
      socket: 'longship_cargo_hatch',
      node: 'kp_longship_hatch',
      at: Object.freeze([0, 0.75, 3.8]),
      accepts: Object.freeze(['ore_crate', 'timber_bundle', 'supply_crate', 'coal_sack', 'cargo_crate', 'crate', 'grain_sack', 'burlap_sack', 'barrel', 'ale_cask', 'rope_coil']),
      clearanceM: Object.freeze([3.0, 1.3, 4.2]),
    }),
    Object.freeze({
      id: 'longship_armory_locker',
      kind: 'storage',
      socket: 'longship_cabin_entry',
      at: Object.freeze([1.4, DECK_M + 0.6, -7.2]),
      accepts: Object.freeze(['ice_axe', 'lantern', 'rope_coil', 'ration_pack', 'iron_bar']),
      slots: 10,
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([7.5, 4.3, 28.5]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, DECK_M, -7.2]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_iron', 'trim_brass']) }),
    Object.freeze({ id: 'hold_stair', kind: 'stair', at: Object.freeze([0, 0.375, 4.2]), yaw: 0, sizeM: Object.freeze([1.2, 1.45, 2.0]), options: Object.freeze(['hold_ladder']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_deck', floorId: 0, kind: 'deck', x: 0, z: 3.5, hx: 2.8, hz: 7.0, floorY: DECK_M, ceiling: 2.5 }),
        Object.freeze({ roomId: 'aft_deckhouse', floorId: 0, kind: 'cabin', x: 0, z: -7.0, hx: 2.5, hz: 3.6, floorY: DECK_M, ceiling: 2.5 }),
        Object.freeze({ roomId: 'dry_hold', floorId: -1, kind: 'hold', x: 0, z: 2.0, hx: 2.4, hz: 4.5, floorY: 0.375, ceiling: 1.375 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'deck_to_cabin',
          kind: 'walk',
          from: 'main_deck',
          to: 'aft_deckhouse',
          points: Object.freeze([
            Object.freeze([0, DECK_M, -3.45]),
            Object.freeze([0, DECK_M, -3.65]),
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
        Object.freeze({ id: 'main_deck_focus', kind: 'room', at: Object.freeze([0, DECK_M, 3.5]) }),
        Object.freeze({ id: 'aft_deckhouse_focus', kind: 'room', at: Object.freeze([0, DECK_M, -7.0]) }),
        Object.freeze({ id: 'dry_hold_focus', kind: 'room', at: Object.freeze([0, 0.375, 2.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'aft_deckhouse' }),
      ]),
    }),
    Object.freeze({
      id: 'hold_ladder',
      kind: 'stair',
      widthM: 0.8,
      points: Object.freeze([
        Object.freeze([0, 0, -0.5]),
        Object.freeze([0, 1.375, 0.5]),
      ]),
    }),
    Object.freeze({ id: 'trim_iron', kind: 'wall', material: 'metal' }),
    Object.freeze({ id: 'trim_brass', kind: 'wall', material: 'brass' }),
  ]),
});

function halfBeamVoxels(zM) {
  if (zM < -14.25 || zM > 14.25) return 0;
  if (zM < -9.5) return Math.max(12, Math.round(60 * (0.45 + 0.55 * Math.sin(((zM + 14.25) / 4.75) * Math.PI * 0.5))));
  if (zM > 8.5) return Math.max(6, Math.round(60 * Math.sin(((14.25 - zM) / 5.75) * Math.PI * 0.55)));
  return 60; // 2*60*0.0625 = 7.50m beam
}

function makePainters() {
  return {
    dark: paint('timber', spec.palette.hullDark),
    main: paint('timber', spec.palette.hullMain),
    alt: paint('timber', spec.palette.hullAlt),
    deck: paint('timber', spec.palette.deckPlank),
    iron: paint('metal', spec.palette.ironPlate),
    ironLight: paint('metal', spec.palette.ironLight),
    brass: paint('metal', spec.palette.brass),
    rope: paint('thatch', spec.palette.ropeHemp),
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
    const botHb = Math.max(5, hb - 12);
    const isHold = zM >= -2.5 && zM <= 6.5;

    // Grounded iron-shod keel & bottom hull
    g.box(CX - botHb, 0, lz, CX + botHb, 3, lz, P.iron, 'metal');
    g.box(CX - hb + 4, 4, lz, CX + hb - 4, 5, lz, P.dark, 'timber');

    // Solid ironclad bow stempost & closed aft stern transom (zero open ends or split prow!)
    if (zM >= 13.3 || hb <= 10) {
      g.box(CX - hb, 4, lz, CX + hb, DECK_Y + 11, lz, P.iron, 'metal');
      g.box(CX - hb, DECK_Y + 12, lz, CX + hb, DECK_Y + 13, lz, P.ironLight, 'metal');
      continue;
    }
    if (zM <= -13.8) {
      g.box(CX - hb, 4, lz, CX + hb, DECK_Y + 11, lz, P.dark, 'timber');
      g.box(CX - hb, DECK_Y + 12, lz, CX + hb, DECK_Y + 13, lz, P.ironLight, 'metal');
      continue;
    }

    for (const side of [-1, 1]) {
      const x0 = side < 0 ? CX - hb : CX + hb - 4;
      const isIceBelt = zM > 6.5;
      g.box(x0, 6, lz, x0 + 4, DECK_Y, lz, isIceBelt ? P.iron : (((lz >> 3) & 1) ? P.main : P.alt), isIceBelt ? 'metal' : 'timber');
      // Shielded bulwark & iron caprail
      g.box(x0, DECK_Y + 1, lz, x0 + 4, DECK_Y + 11, lz, P.dark, 'timber');
      g.box(x0, DECK_Y + 12, lz, x0 + 4, DECK_Y + 13, lz, P.ironLight, 'metal');
    }

    if (isHold) {
      g.box(CX - hb + 5, 6, lz, CX + hb - 5, 6, lz, P.deck, 'timber');
    } else {
      g.box(CX - hb + 4, DECK_Y - 1, lz, CX + hb - 4, DECK_Y, lz, P.deck, 'timber');
    }

    // Armored aft deckhouse (zM in [-10.8, -3.5], headroom y=29..68 = 2.50m)
    if (zM >= -10.8 && zM <= -3.5) {
      const cw = Math.min(hb - 6, 40);
      if (zM <= -10.5 || zM >= -3.8) {
        g.box(CX - cw, DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz, P.main, 'timber');
        if (zM >= -3.8) {
          g.clearBox(CX - 12, DECK_Y + 1, lz, CX + 12, DECK_Y + 34, lz);
        }
      } else {
        g.box(CX - cw, DECK_Y + 1, lz, CX - cw + 3, CABIN_CEIL_Y, lz, P.main, 'timber');
        g.box(CX + cw - 3, DECK_Y + 1, lz, CX + cw, CABIN_CEIL_Y, lz, P.main, 'timber');
      }
      g.box(CX - cw - 2, CABIN_CEIL_Y + 1, lz, CX + cw + 2, CABIN_CEIL_Y + 3, lz, P.iron, 'metal');
      g.box(CX - cw, CABIN_CEIL_Y + 4, lz, CX + cw, CABIN_CEIL_Y + 4, lz, P.dark, 'timber');
      if (lz % 8 < 2) {
        g.box(CX - cw - 1, CABIN_CEIL_Y + 4, lz, CX + cw + 1, CABIN_CEIL_Y + 6, lz, P.ironLight, 'metal');
      }
      g.box(CX - cw - 1, CABIN_CEIL_Y + 4, lz, CX - cw + 1, CABIN_CEIL_Y + 7, lz, P.brass, 'metal');
      g.box(CX + cw - 1, CABIN_CEIL_Y + 4, lz, CX + cw + 1, CABIN_CEIL_Y + 7, lz, P.brass, 'metal');
    }
  }

  // Central mainmast lower step in mid segment
  if (segName === 'mid') {
    const mz = CZ + Math.round(0.8 / VS);
    g.box(CX - 4, DECK_Y, mz - 4, CX + 4, SEG_Y - 1, mz + 4, P.dark, 'timber');
    g.box(CX - 5, DECK_Y + 20, mz - 5, CX + 5, DECK_Y + 22, mz + 5, P.ironLight, 'metal');
    g.box(CX - 5, DECK_Y + 56, mz - 5, CX + 5, DECK_Y + 58, mz + 5, P.ironLight, 'metal');
  }

  // Reinforced icebreaker prow ram in bow segment
  if (segName === 'bow') {
    const bz = CZ + Math.round(3.8 / VS);
    g.box(CX - 5, 0, bz - 10, CX + 5, DECK_Y + 8, bz + 8, P.iron, 'metal');
    g.box(CX - 3, DECK_Y + 9, bz + 2, CX + 3, DECK_Y + 22, bz + 10, P.ironLight, 'metal');
    g.box(CX - 2, DECK_Y + 23, bz + 4, CX + 2, DECK_Y + 27, bz + 8, P.brass, 'metal');
  }

  // Stern rudder bracket stays static; rudder blade moves into kp_longship_rudder pivoted child sub-grid.
  if (segName === 'stern') {
    const rz = CZ - Math.round(4.0 / VS);
    g.box(CX - 3, DECK_Y + 15, rz - 2, CX + 3, DECK_Y + 20, rz + 8, P.brass, 'metal');
  }

  options?.inspectGrid?.(g, segName);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildLongshipMastRig(P, options) {
  const gx = 164;
  const gy = 160;
  const gz = 28;
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VS, centerX: cx, centerZ: cz });
  g.box(cx - 4, 0, cz - 4, cx + 4, 84, cz + 4, P.dark, 'timber');
  g.box(cx - 3, 84, cz - 3, cx + 3, gy - 8, cz + 3, P.main, 'timber');
  g.box(cx - 4, gy - 8, cz - 4, cx + 4, gy - 3, cz + 4, P.brass, 'metal');
  // Iron-banded crow's nest & broad northern square-sail yardarm
  g.box(cx - 12, 76, cz - 10, cx + 12, 79, cz + 10, P.dark, 'timber');
  g.box(cx - 12, 80, cz - 10, cx + 12, 84, cz + 10, P.iron, 'metal');
  g.clearBox(cx - 9, 80, cz - 7, cx + 9, 85, cz + 7);
  g.box(cx - 4, 76, cz - 4, cx + 4, 86, cz + 4, P.dark, 'timber');
  g.box(cx - 72, 62, cz + 3, cx + 72, 67, cz + 8, P.dark, 'timber');
  g.box(cx - 48, 122, cz + 3, cx + 48, 126, cz + 7, P.main, 'timber');
  g.box(cx - 5, 63, cz - 2, cx + 5, 66, cz + 6, P.ironLight, 'metal');
  options?.inspectGrid?.(g, 'mainmast_rig');
  return buildCraftAssetHandle(`${entryId}_mainmast_rig`, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const p of parts) {
    const b = p.bounds;
    const o = p.localOffset;
    if (!b) continue;
    minX = Math.min(minX, b.min.x + o.x);
    minY = Math.min(minY, b.min.y + o.y);
    minZ = Math.min(minZ, b.min.z + o.z);
    maxX = Math.max(maxX, b.max.x + o.x);
    maxY = Math.max(maxY, b.max.y + o.y);
    maxZ = Math.max(maxZ, b.max.z + o.z);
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
    { name: 'stern', zOffsetM: -9.5 },
    { name: 'mid', zOffsetM: 0.0 },
    { name: 'bow', zOffsetM: 9.5 },
  ];
  const specs = [
    ...segDefs.map((s) => ({
      name: s.name,
      localOffset: { x: 0, y: 0, z: s.zOffsetM },
      handle: buildSegment(s.name, s.zOffsetM, P, options),
    })),
    {
      name: 'mainmast_rig',
      localOffset: { x: 0, y: 7.75, z: 0.8 },
      handle: buildLongshipMastRig(P, options),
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
  const rudSub = new VoxelCraftGrid(5, DECK_Y + 13, 7, { voxelSizeMeters: VS, materialKeys: ['iron'] });
  rudSub.box(0, 0, 0, 4, DECK_Y + 12, 6, P.iron, 'iron');
  const hatchSub = new VoxelCraftGrid(32, 3, 28, { voxelSizeMeters: VS, materialKeys: ['timber', 'iron'] });
  hatchSub.box(0, 0, 0, 31, 1, 27, P.main, 'timber');
  hatchSub.box(0, 2, 0, 31, 2, 1, P.iron, 'iron');
  hatchSub.box(0, 2, 26, 31, 2, 27, P.iron, 'iron');

  const partSpecs = [
    { node: 'kp_longship_rudder', axis: [0, 1, 0], amplitude: 0.6981, rangeDeg: Object.freeze([-40, 40]), pivot: [0, +((22.5) * VS).toFixed(4), -13.5], shift: [0, 0, -3.5 * VS], sub: rudSub },
    { node: 'kp_longship_hatch', axis: [1, 0, 0], amplitude: 1.6581, rangeDeg: Object.freeze([0, 95]), pivot: [0, DECK_M + 0.25, 4.5], shift: [0, 0, -14 * VS], sub: hatchSub },
  ];
  const subHandles = [];
  const resolvedKineticParts = [];
  for (const p of partSpecs) {
    options?.inspectGrid?.(p.sub, p.node, p.pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    shiftHandlePos(subHandle, p.shift[0], p.shift[1], p.shift[2]);
    children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: p.node,
      position: { x: p.pivot[0], y: p.pivot[1], z: p.pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: p.node, pivot: Object.freeze([...p.pivot]) },
    });
    subHandles.push(subHandle);
    vertexCount += subHandle.stats?.vertexCount || 0;
    triangleCount += subHandle.stats?.triangleCount || 0;
    solidVoxels += subHandle.stats?.solidVoxels || 0;
    resolvedKineticParts.push(Object.freeze({
      node: p.node,
      kind: 'hinge',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      axis: Object.freeze([...p.axis]),
      pivot: Object.freeze([...p.pivot]),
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
    stats: Object.freeze({ vertexCount, triangleCount, solidVoxels, partCount: parts.length + partSpecs.length, voxelSizeMeters: VS }),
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c2_sea_vessel_ironthorn_icebreaker_longship', 'ship_standard'); }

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
