/**
 * @file src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_river_twin_oar_skiff.js
 * Wave S2W7-P2-03 Standalone Phase 2 Vessel (V-SKIFF):
 * `c2_sea_vessel_river_twin_oar_skiff` - River Twin-Oar Skiff.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 8.00m (128 voxels along Z, target V-SKIFF band 6-10m)
 *  - Beam: 2.75m (44 voxels along X, target V-SKIFF band 2.2-3.4m)
 *  - Walkable planked deck + twin oarlocks + dry hollow bilge
 *  - Pure-data XPBD lugsail & sun awning in clothParts + riggingLines
 *  - Physical windPropulsion + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_sea_vessel_river_twin_oar_skiff';

const VS = 0.0625;
const DIM_X = 48; // 3.00m grid (hull beam 44 voxels = 2.75m)
const DIM_Y = 64; // 4.00m grid
const DIM_Z = 128; // 8.00m length (V-SKIFF: 6-10m)

const CX = 24;
const DECK_Y = 10; // 0.625m walkable deck

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'River Twin-Oar Skiff',
  nameEn: 'River Twin-Oar Skiff',
  lore: 'A nimble cedar-planked river skiff with twin iron oarlocks, rowing thwarts, dry hollow bilge floorboards, a light removable lugsail mast, and a stern tiller rudder.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'river_skiff',
  vesselClass: 'V-SKIFF',
  voxelSizeMeters: VS,
  lengthM: 8.0,
  beamM: 2.75,
  heightM: 3.875,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c2', 'vessel', 'skiff', 'river', 'twin_oar', 'v_skiff', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 9.8,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.7,
  rudderTorqueNm: 1450,
  maxHullSpeedMps: 4.9,
  draftM: 0.36,
  displacementTons: 1.4,
  propulsionMode: 'twin_oars_and_lugsail',
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'skiff_bilge_dry',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 290,
    note: 'Dry hollow lapstrake timber bilge under skiff floorboards.',
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'skiff_lugsail',
    kind: 'xpbd_sail',
    position: Object.freeze([0, toY(42), toZ(88)]),
    size: Object.freeze([2.4, 2.5]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xede0c4,
    pin: 'top',
    amplitude: 0.1,
    phase: 0.0,
  }),
  Object.freeze({
    id: 'skiff_aft_awning',
    kind: 'xpbd_canopy_awning',
    position: Object.freeze([0, toY(30), toZ(38)]),
    size: Object.freeze([2.2, 1.8]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xd9c7a3,
    pin: 'edges',
    amplitude: 0.04,
    phase: 0.6,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'forestay_bow', from: Object.freeze([0, toY(58), toZ(88)]), to: Object.freeze([0, toY(18), toZ(122)]), radiusM: 0.012, material: 'hemp_rope' }),
  Object.freeze({ id: 'shroud_port', from: Object.freeze([0, toY(56), toZ(88)]), to: Object.freeze([toX(CX - 20), toY(16), toZ(84)]), radiusM: 0.01, material: 'hemp_rope' }),
  Object.freeze({ id: 'shroud_starboard', from: Object.freeze([0, toY(56), toZ(88)]), to: Object.freeze([toX(CX + 20), toY(16), toZ(84)]), radiusM: 0.01, material: 'hemp_rope' }),
  Object.freeze({ id: 'sheet_aft', from: Object.freeze([toX(CX + 12), toY(28), toZ(88)]), to: Object.freeze([toX(CX + 16), toY(16), toZ(34)]), radiusM: 0.01, material: 'hemp_rope' }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'kp_oar_port', node: 'oar_port', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.7854, pivot: Object.freeze([-1.3125, 1.1563, -0.0938]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-45, 45]) }),
  Object.freeze({ id: 'kp_oar_starboard', node: 'oar_starboard', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.7854, pivot: Object.freeze([1.3125, 1.1563, -0.0938]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-45, 45]) }),
  Object.freeze({ id: 'kp_rudder_tiller', node: 'rudder_tiller', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.6109, pivot: Object.freeze([0, 0.6563, -3.5]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-35, 35]) }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([3.0, 4.0, 8.0]), options: Object.freeze(['skiff_deck_plan']) }),
    Object.freeze({ id: 'thwart_slot', kind: 'wall', at: Object.freeze([0, toY(DECK_Y), toZ(64)]), yaw: 0, sizeM: Object.freeze([1.8, 1.0, 0.2]), options: Object.freeze(['cedar_thwart']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'skiff_deck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'mid_rowing_well', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.0, kind: 'deck', x: 0, z: toZ(64), hx: 1.0, hz: 1.8 }),
        Object.freeze({ roomId: 'stern_tiller_seat', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.0, kind: 'helm', x: 0, z: toZ(24), hx: 0.9, hz: 0.6 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({ id: 'stern_to_mid', kind: 'doorway', from: 'stern_tiller_seat', to: 'mid_rowing_well', points: Object.freeze([Object.freeze([0, toY(DECK_Y), toZ(30)]), Object.freeze([0, toY(DECK_Y), toZ(40)])]) }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 't_rowing_thwart', kind: 'seat', at: Object.freeze([0, toY(DECK_Y), toZ(64)]) }),
        Object.freeze({ id: 't_tiller_helm', kind: 'helm', at: Object.freeze([0, toY(DECK_Y), toZ(24)]) }),
      ]),
      parts: Object.freeze([Object.freeze({ id: 'thwart_slot', roomId: 'mid_rowing_well' })]),
    }),
    Object.freeze({ id: 'cedar_thwart', kind: 'wall', material: 'cedar_timber' }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'buoyancy_datum', role: 'datum', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(6), z: toZ(64) }), yaw: 0 }) }),
  Object.freeze({ id: 'waterline_ref', role: 'reference', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(7), z: toZ(64) }), yaw: 0 }) }),
  Object.freeze({ id: 'bilge_drain', role: 'drain', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 10), y: toY(DECK_Y), z: toZ(44) }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 6), y: toY(8), z: toZ(44) }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 12), y: toY(DECK_Y), z: toZ(44) }), yaw: Math.PI * 0.5 }) }),
  Object.freeze({ id: 'helm_wheel', role: 'helm_control', part: 'rudder_tiller', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(28) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(20) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(32) }), yaw: 0 }) }),
  Object.freeze({ id: 'cargo_bay', role: 'cargo_deck', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(78) }), yaw: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(72) }), yaw: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(DECK_Y), z: toZ(82) }), yaw: Math.PI }) }),
  Object.freeze({ id: 'boarding_gangway', role: 'boarding', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 26), y: toY(DECK_Y), z: toZ(86) }), yaw: -Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 18), y: toY(DECK_Y), z: toZ(86) }), yaw: -Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX + 28), y: toY(DECK_Y), z: toZ(86) }), yaw: -Math.PI * 0.5 }) }),
  Object.freeze({ id: 'mooring_cleat', role: 'mooring', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 22), y: toY(DECK_Y), z: toZ(108) }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 16), y: toY(16), z: toZ(108) }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX - 24), y: toY(DECK_Y), z: toZ(108) }), yaw: Math.PI * 0.5 }) }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'helm_skiff_tiller', kind: 'helm', socket: 'helm_wheel', node: 'rudder_tiller', at: Object.freeze([0, toY(16), toZ(12)]) }),
    Object.freeze({ id: 'seat_rower_mid', kind: 'seat', socket: 'cargo_bay', at: Object.freeze([0, toY(DECK_Y + 4), toZ(62)]) }),
    Object.freeze({ id: 'cargo_fore_well', kind: 'cargo', socket: 'cargo_bay', at: Object.freeze([0, toY(DECK_Y), toZ(76)]), accepts: Object.freeze(['cargo_crate', 'basket', 'supply_sack']), clearanceM: Object.freeze([1.2, 1.0, 1.2]) }),
    Object.freeze({ id: 'boarding_starboard_side', kind: 'door', socket: 'boarding_gangway', at: Object.freeze([toX(CX + 18), toY(DECK_Y), toZ(86)]) }),
    Object.freeze({ id: 'control_bilge_plug', kind: 'control', socket: 'bilge_drain', at: Object.freeze([toX(CX - 6), toY(8), toZ(44)]) }),
    Object.freeze({ id: 'control_bow_cleat', kind: 'control', socket: 'mooring_cleat', at: Object.freeze([toX(CX - 16), toY(16), toZ(108)]) }),
  ]),
});

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'fabric'],
  });
  const cedar = paint('timber', 0xa67848);
  const oakDark = paint('timber', 0x5c3e24);
  const ashOar = paint('timber', 0xbe9a68);
  const ironDark = paint('metal', 0x3f434a);
  const brass = paint('metal', 0xc79d44);

  for (let z = 0; z < DIM_Z; z++) {
    const t = z / (DIM_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.56);
    const halfBeam = Math.max(2, Math.round(taper * 22));
    const sheer = Math.round(Math.pow(2 * t - 1, 2) * 5);
    const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 4));
    const gunwaleY = 16 + sheer;

    g.box(CX - Math.max(1, halfBeam - 3), botY, z, CX + Math.max(1, halfBeam - 3), botY + 2, z, oakDark, 'timber');
    if (z >= 14 && z <= 112) {
      g.box(CX - Math.max(1, halfBeam - 2), DECK_Y - 1, z, CX + Math.max(1, halfBeam - 2), DECK_Y, z, cedar, 'timber');
    }
    const lap = (z % 8 === 0) ? 1 : 0;
    const hb = Math.min(22, halfBeam + lap);
    g.box(CX - hb, botY + 1, z, CX - Math.max(1, halfBeam - 2), gunwaleY, z, z % 12 < 2 ? oakDark : cedar, 'timber');
    g.box(CX + Math.max(1, halfBeam - 2), botY + 1, z, CX + hb, gunwaleY, z, z % 12 < 2 ? oakDark : cedar, 'timber');
    g.box(CX - hb, gunwaleY, z, CX - Math.max(1, halfBeam - 3), gunwaleY + 1, z, oakDark, 'timber');
    g.box(CX + Math.max(1, halfBeam - 3), gunwaleY, z, CX + hb, gunwaleY + 1, z, oakDark, 'timber');
  }

  // Rowing thwarts anchored solidly into the hull side planking at each station
  for (const tz of [38, 62, 82]) {
    const tStation = tz / (DIM_Z - 1);
    const halfBeam = Math.max(2, Math.round(Math.pow(Math.sin(tStation * Math.PI), 0.56) * 22));
    const thwartSpan = Math.max(1, halfBeam - 1);
    g.box(CX - thwartSpan, DECK_Y + 4, tz, CX + thwartSpan, DECK_Y + 5, tz + 5, cedar, 'timber');
    // Supporting thwart risers down onto deck floor so seats carry load cleanly
    g.box(CX - thwartSpan, DECK_Y, tz + 1, CX - thwartSpan + 1, DECK_Y + 4, tz + 4, oakDark, 'timber');
    g.box(CX + thwartSpan - 1, DECK_Y, tz + 1, CX + thwartSpan, DECK_Y + 4, tz + 4, oakDark, 'timber');
  }
  // Twin iron oarlocks stay static; outboard oars and paddle blades move to pivoted child sub-grids.
  const hempRope = paint('thatch', 0xc7a772);
  for (const side of [-1, 1]) {
    const ox = CX + side * 21;
    g.box(ox - 1, 16, 61, ox + 1, 19, 63, ironDark, 'iron');
  }
  // Light mast & yard spar (XPBD lugsail in clothParts)
  g.box(CX - 1, DECK_Y, 87, CX + 1, 59, 89, oakDark, 'timber');
  g.box(CX - 18, 54, 87, CX + 18, 56, 89, ashOar, 'timber');
  g.box(CX - 2, 58, 87, CX + 2, 60, 89, brass, 'iron');
  // Lower boom/spar anchoring bottom edge of sail with subtle billow curve
  g.box(CX - 16, 26, 87, CX + 16, 28, 89, ashOar, 'timber');
  // Visible voxel hemp rigging lines/stays anchoring masthead to bow & gunwales (zero floating parts)
  strand(g, [[CX, 58, 89], [CX, 20, 122]], hempRope, 0.55, 'fabric'); // forestay to bow stem
  strand(g, [[CX, 56, 88], [CX - 20, 17, 84]], hempRope, 0.55, 'fabric'); // port shroud
  strand(g, [[CX, 56, 88], [CX + 20, 17, 84]], hempRope, 0.55, 'fabric'); // starboard shroud
  strand(g, [[CX - 16, 27, 88], [CX - 17, 17, 52]], hempRope, 0.5, 'fabric'); // port sheet/brace
  strand(g, [[CX + 16, 27, 88], [CX + 17, 17, 52]], hempRope, 0.5, 'fabric'); // starboard sheet/brace
  // Subtle curved canvas reefing-seam ribs bridging yard to boom for tactile sail silhouette
  for (let sy = 28; sy <= 54; sy++) {
    const u = (sy - 28) / 26;
    const billowZ = Math.round(Math.sin(u * Math.PI) * 2.2);
    const isSeam = sy === 36 || sy === 45;
    for (let sx = CX - 15; sx <= CX + 15; sx += 1) {
      if (isSeam || sx === CX - 15 || sx === CX + 15) {
        g.set(sx, sy, 88 + billowZ, isSeam ? 0xcfb993 : 0xdccaa8, 'fabric');
      }
    }
  }
  // Stern rudder & tiller move into rudder_tiller pivoted child sub-grid (zero duplicates).
  // Bow mooring cleat
  g.box(CX - 17, 17, 106, CX - 14, 19, 110, brass, 'iron');

  // Wave-23C P1: 4 sturdy stanchion posts + frame rails anchoring skiff_aft_awning (y=30, z=24..52)
  // Aft posts anchored to hull gunwale at z=24 (halfBeam=16), fore posts anchored to gunwale/thwart edges at z=52 (halfBeam=21)
  const awningPosts = [
    [CX - 15, 24],
    [CX + 15, 24],
    [CX - 17, 52],
    [CX + 17, 52],
  ];
  for (const [px, pz] of awningPosts) {
    g.box(px - 1, DECK_Y + 1, pz - 1, px + 1, 30, pz + 1, oakDark, 'timber');
    g.box(px - 1, 16, pz - 1, px + 1, 18, pz + 1, ironDark, 'iron');
  }
  // Aft & fore cross-beams supporting the awning ends at y=29..30
  g.box(CX - 16, 29, 23, CX + 16, 30, 25, cedar, 'timber');
  g.box(CX - 18, 29, 51, CX + 18, 30, 53, cedar, 'timber');
  // Side rails bridging aft posts (x=CX+-15, z=24) to fore posts (x=CX+-17, z=52)
  strand(g, [[CX - 15, 30, 24], [CX - 17, 30, 52]], cedar, 0.9, 'timber');
  strand(g, [[CX + 15, 30, 24], [CX + 17, 30, 52]], cedar, 0.9, 'timber');
  // Central ridge rail tying cross-beams together
  g.box(CX - 1, 29, 24, CX + 1, 30, 52, cedar, 'timber');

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
  const makeOarSub = (side) => {
    const ox = CX + side * 21;
    const minGX = Math.min(CX + side * 12, CX + side * 23) - 2;
    const maxGX = Math.max(CX + side * 12, CX + side * 23) + 2;
    const minGY = 12;
    const minGZ = 25;
    const sub = new VoxelCraftGrid(maxGX - minGX + 1, 9, 45, { voxelSizeMeters: VS, materialKeys: ['timber'] });
    strand(sub, [[CX + side * 12 - minGX, 16 - minGY, 68 - minGZ], [ox - minGX, 18 - minGY, 62 - minGZ]], ashOar, 0.72, 'timber');
    strand(sub, [[ox - minGX, 18 - minGY, 62 - minGZ], [CX + side * 23 - minGX, 14 - minGY, 34 - minGZ]], ashOar, 0.72, 'timber');
    sub.box(
      CX + side * 23 - (side < 0 ? 1 : 0) - minGX, 12 - minGY, 26 - minGZ,
      CX + side * 23 + (side > 0 ? 1 : 0) - minGX, 15 - minGY, 34 - minGZ,
      cedar, 'timber'
    );
    sub.box(CX + side * 23 - minGX, 13 - minGY, 25 - minGZ, CX + side * 23 - minGX, 14 - minGY, 26 - minGZ, oakDark, 'timber');
    return {
      id: side < 0 ? 'kp_oar_port' : 'kp_oar_starboard',
      node: side < 0 ? 'oar_port' : 'oar_starboard',
      amplitude: 0.7854,
      rangeDeg: Object.freeze([-45, 45]),
      sub,
      originCell: [minGX, minGY, minGZ],
      pivotCell: [ox + 0.5, 18.5, 62.5],
      bounds: measureOcc(sub),
    };
  };
  const rudSub = new VoxelCraftGrid(3, 14, 21, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  rudSub.box(0, 0, 0, 2, 12, 6, oakDark, 'timber');
  rudSub.box(0, 11, 6, 2, 13, 20, ashOar, 'timber');
  const partSpecs = [
    makeOarSub(-1),
    makeOarSub(1),
    {
      id: 'kp_rudder_tiller',
      node: 'rudder_tiller',
      amplitude: 0.6109,
      rangeDeg: Object.freeze([-35, 35]),
      sub: rudSub,
      originCell: [CX - 1, 4, 2],
      pivotCell: [CX + 0.5, 10.5, 8.0],
      bounds: measureOcc(rudSub),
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
  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;

  const handle = finish(resolvedId, g, { ...opts, lodLevel }, {
    spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts, groundOffsetY: 0,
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
    opts?.inspectGrid?.(p.sub, p.node, pivot);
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
  Object.assign(handle, { spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts: Object.freeze(resolvedKineticParts), groundOffsetY: 0 });
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c2_sea_vessel_river_twin_oar_skiff', 'skiff_riverboat'); }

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
