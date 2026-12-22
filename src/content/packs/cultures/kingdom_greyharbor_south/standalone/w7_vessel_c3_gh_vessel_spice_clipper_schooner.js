/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/standalone/w7_vessel_c3_gh_vessel_spice_clipper_schooner.js
 * Wave S2W7-P2-03 Standalone Phase 2 Vessel (V-MED):
 * `c3_gh_vessel_spice_clipper_schooner` - Greyharbor Spice Clipper Schooner.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m, segmented into stern / mid / bow sub-nodes:
 *  - Length: 30.00m total (3 x 10.00m segments, target V-MED band 25-34m)
 *  - Beam: 7.50m (120 voxels across X, target V-MED band 6.5-8.5m)
 *  - Walkable multi-deck cabin headroom: 2.375m (38 voxels >= 2.3m)
 *  - Dry hollow planked hull (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD gaff schooner sails & jib in clothParts + riggingLines
 *  - Physical windPropulsion + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';
import {
  paint,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_gh_vessel_spice_clipper_schooner';

const VS = 0.0625;
const SEG_Z = 160; // 10.00m per segment x 3 = 30.00m total length (V-MED: 25-34m)
const SEG_X = 124; // 7.75m grid (hull beam 120 vox = 7.50m, V-MED: 6.5-8.5m)
const SEG_Y = 128; // 8.00m hull + deckhouse + lower mast stubs

const CX = 62;
const HOLD_Y = 14; // 0.875m dry spice hold deck
const DECK_Y = 44; // 2.75m main weather deck
const QDECK_Y = 82; // 5.125m aft deckhouse roof / helm deck (2.375m cabin headroom)

const toY = (gy) => +(gy * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Greyharbor Spice Clipper Schooner',
  nameEn: 'Greyharbor Spice Clipper Schooner',
  lore: 'A sleek twin-masted Greyharbor spice clipper built in three segmented hull sections (stern, midship, bow), with a sharp raked bowsprit, brass-trimmed aft cabin (2.375m headroom), dry spice cargo hold, and fore-and-aft gaff schooner sails.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'spice_clipper_schooner',
  vesselClass: 'V-MED',
  voxelSizeMeters: VS,
  lengthM: 30.0,
  beamM: 7.5,
  heightM: 21.0,
  headroomM: 2.375,
  requiresFrontAccessClearance: true,
  segments: Object.freeze(['stern', 'mid', 'bow']),
  tags: Object.freeze(['c3', 'greyharbor', 'vessel', 'clipper', 'schooner', 'v_med', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 245.0,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.91,
  rudderTorqueNm: 19500,
  maxHullSpeedMps: 13.2,
  draftM: 2.4,
  displacementTons: 215.0,
  propulsionMode: 'twin_mast_gaff_schooner_sail',
});

export const fluidContainers = Object.freeze([
  Object.freeze({ id: 'clipper_bilge_stern_dry', closedShell: true, initialMass: 0, capacityLiters: 5400, note: 'Dry hollow stern hull bilge compartment.' }),
  Object.freeze({ id: 'clipper_bilge_mid_dry', closedShell: true, initialMass: 0, capacityLiters: 7800, note: 'Dry hollow midship spice hold bilge compartment.' }),
  Object.freeze({ id: 'clipper_bilge_bow_dry', closedShell: true, initialMass: 0, capacityLiters: 4200, note: 'Dry hollow bow hull bilge compartment.' }),
]);

export const clothParts = Object.freeze([
  Object.freeze({ id: 'fore_gaff_sail', kind: 'xpbd_sail', position: Object.freeze([0, 11.2, 5.5]), size: Object.freeze([7.2, 6.8]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0xf4ead2, pin: 'leading_edge', amplitude: 0.14, phase: 0.0 }),
  Object.freeze({ id: 'main_gaff_sail', kind: 'xpbd_sail', position: Object.freeze([0, 12.6, -4.0]), size: Object.freeze([8.4, 7.6]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0xf0e3c4, pin: 'leading_edge', amplitude: 0.16, phase: 0.4 }),
  Object.freeze({ id: 'clipper_jib_sail', kind: 'xpbd_sail', position: Object.freeze([0, 8.6, 12.8]), size: Object.freeze([4.4, 4.6]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0xede0c2, pin: 'leading_edge', amplitude: 0.12, phase: 0.9 }),
  Object.freeze({ id: 'aft_awning_panel', kind: 'xpbd_canopy_awning', position: Object.freeze([0, 7.6, -9.8]), size: Object.freeze([4.8, 4.2]), rotation: Object.freeze([-Math.PI * 0.5, 0, 0]), tint: 0xd9cbb0, pin: 'edges', amplitude: 0.05, phase: 1.2 }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'forestay_bowsprit', from: Object.freeze([0, 18.0, 5.5]), to: Object.freeze([0, 5.0, 14.5]), radiusM: 0.026, material: 'tarred_hemp' }),
  Object.freeze({ id: 'springstay_masts', from: Object.freeze([0, 19.5, -4.0]), to: Object.freeze([0, 17.5, 5.5]), radiusM: 0.026, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_fore_port', from: Object.freeze([0, 18.0, 5.5]), to: Object.freeze([-3.5, 3.6, 5.5]), radiusM: 0.022, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_fore_starboard', from: Object.freeze([0, 18.0, 5.5]), to: Object.freeze([3.5, 3.6, 5.5]), radiusM: 0.022, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_main_port', from: Object.freeze([0, 19.5, -4.0]), to: Object.freeze([-3.6, 3.6, -4.0]), radiusM: 0.022, material: 'tarred_hemp' }),
  Object.freeze({ id: 'shroud_main_starboard', from: Object.freeze([0, 19.5, -4.0]), to: Object.freeze([3.6, 3.6, -4.0]), radiusM: 0.022, material: 'tarred_hemp' }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'kp_clipper_wheel', node: 'clipper_helm_wheel', kind: 'rotor', pivot: Object.freeze([0, toY(QDECK_Y + 16), -10.5]), axis: Object.freeze([0, 0, 1]), rangeDeg: Object.freeze([0, 360]) }),
  Object.freeze({ id: 'kp_clipper_rudder', node: 'clipper_rudder', kind: 'hinge', pivot: Object.freeze([0, 1.8, -14.5]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-32, 32]) }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8.0, 8.0, 30.0]), options: Object.freeze(['clipper_multideck_plan']) }),
    Object.freeze({ id: 'cabin_bulkhead', kind: 'wall', at: Object.freeze([0, toY(DECK_Y), -9.5]), yaw: 0, sizeM: Object.freeze([4.4, 2.1, 0.25]), options: Object.freeze(['mahogany_bulkhead']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'clipper_multideck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'fore_spice_hold', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.375, kind: 'hold', x: 0, z: 6.5, hx: 2.6, hz: 4.5 }),
        Object.freeze({ roomId: 'mid_weather_deck', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.375, kind: 'deck', x: 0, z: -1.5, hx: 3.1, hz: 4.0 }),
        Object.freeze({ roomId: 'aft_captains_salon', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.375, kind: 'cabin', x: 0, z: -9.5, hx: 2.8, hz: 3.5 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({ id: 'fore_to_mid', kind: 'doorway', from: 'fore_spice_hold', to: 'mid_weather_deck', points: Object.freeze([Object.freeze([0, toY(DECK_Y), 3.0]), Object.freeze([0, toY(DECK_Y), 1.0])]) }),
        Object.freeze({ id: 'mid_to_aft', kind: 'doorway', from: 'mid_weather_deck', to: 'aft_captains_salon', points: Object.freeze([Object.freeze([0, toY(DECK_Y), -4.5]), Object.freeze([0, toY(DECK_Y), -7.0])]) }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 't_spice_hold', kind: 'cargo', at: Object.freeze([0, toY(DECK_Y), 6.5]) }),
        Object.freeze({ id: 't_main_deck', kind: 'deck', at: Object.freeze([0, toY(DECK_Y), -1.5]) }),
        Object.freeze({ id: 't_salon_helm', kind: 'helm', at: Object.freeze([0, toY(DECK_Y), -9.5]) }),
      ]),
      parts: Object.freeze([Object.freeze({ id: 'cabin_bulkhead', roomId: 'aft_captains_salon' })]),
    }),
    Object.freeze({ id: 'mahogany_bulkhead', kind: 'wall', material: 'greyharbor_mahogany' }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'buoyancy_datum', role: 'datum', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.6, z: 0 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.6, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.6, z: 0 }), yaw: 0 }) }),
  Object.freeze({ id: 'waterline_ref', role: 'reference', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.4, z: 0 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.4, z: 0 }), yaw: 0 }) }),
  Object.freeze({ id: 'bilge_drain', role: 'drain', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: toY(HOLD_Y), z: -2.0 }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: toY(HOLD_Y), z: -2.0 }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: toY(HOLD_Y), z: -2.0 }), yaw: Math.PI * 0.5 }) }),
  Object.freeze({ id: 'helm_wheel', role: 'helm_control', part: 'clipper_helm_wheel', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(QDECK_Y), z: -9.2 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(QDECK_Y), z: -10.3 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(QDECK_Y), z: -8.4 }), yaw: 0 }) }),
  Object.freeze({ id: 'cargo_bay', role: 'spice_hold', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(HOLD_Y), z: 2.0 }), yaw: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(HOLD_Y), z: 0.0 }), yaw: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toY(HOLD_Y), z: 3.0 }), yaw: Math.PI }) }),
  Object.freeze({ id: 'boarding_gangway', role: 'boarding', approachLocal: Object.freeze({ position: Object.freeze({ x: 4.5, y: toY(DECK_Y), z: 1.5 }), yaw: -Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 3.4, y: toY(DECK_Y), z: 1.5 }), yaw: -Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 4.8, y: toY(DECK_Y), z: 1.5 }), yaw: -Math.PI * 0.5 }) }),
  Object.freeze({ id: 'mooring_cleat', role: 'mooring', approachLocal: Object.freeze({ position: Object.freeze({ x: -3.8, y: toY(DECK_Y), z: 9.0 }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.9, y: toY(DECK_Y + 6), z: 9.0 }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -4.2, y: toY(DECK_Y), z: 9.0 }), yaw: Math.PI * 0.5 }) }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'helm_clipper_wheel', kind: 'helm', socket: 'helm_wheel', node: 'clipper_helm_wheel', at: Object.freeze([0, toY(QDECK_Y + 16), -10.5]) }),
    Object.freeze({ id: 'cargo_spice_hold', kind: 'cargo', socket: 'cargo_bay', at: Object.freeze([0, toY(HOLD_Y), 0.0]), accepts: Object.freeze(['spice_crate', 'cargo_crate', 'barrel', 'supply_sack']), clearanceM: Object.freeze([3.6, 1.9, 4.4]) }),
    Object.freeze({ id: 'boarding_starboard_gangway', kind: 'door', socket: 'boarding_gangway', at: Object.freeze([3.4, toY(DECK_Y), 1.5]) }),
    Object.freeze({ id: 'control_bilge_pump', kind: 'control', socket: 'bilge_drain', at: Object.freeze([-0.6, toY(HOLD_Y), -2.0]) }),
    Object.freeze({ id: 'control_bow_cleat', kind: 'control', socket: 'mooring_cleat', at: Object.freeze([-2.9, toY(DECK_Y + 6), 9.0]) }),
  ]),
});

function buildSegment(segmentName, zStartGlobal, lodLevel, ctx, offset) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'brass', 'iron', 'fabric'],
  });
  const mahogany = paint('timber', 0x7b472d);
  const darkOak = paint('timber', 0x422a1b);
  const slateHull = paint('ashlar', 0x4b5563);
  const brass = paint('metal', 0xcba14a);

  for (let lz = 0; lz < SEG_Z; lz++) {
    const gz = zStartGlobal + lz;
    const t = gz / (3 * SEG_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.48);
    const halfBeam = Math.max(3, Math.round(taper * 60)); // max 120 vox = 7.50m beam
    const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 10));
    const isSternCabin = gz < 128;
    const gunwaleY = isSternCabin ? QDECK_Y + 12 : DECK_Y + 14;

    g.box(CX - 2, botY, lz, CX + 2, botY + 3, lz, darkOak, 'timber');
    g.box(CX - Math.max(3, halfBeam - 4), botY + 2, lz, CX + Math.max(3, halfBeam - 4), botY + 4, lz, darkOak, 'timber');
    // Solid sealed stern transom & bow stempost (zero open ends or split prow!)
    const isSternEnd = segmentName === 'stern' && lz <= 4;
    const isBowStem = segmentName === 'bow' && (lz >= SEG_Z - 7 || halfBeam <= 8);
    if (isBowStem) {
      g.box(CX - halfBeam, botY, lz, CX + halfBeam, gunwaleY, lz, darkOak, 'timber');
      continue;
    }
    if (isSternEnd) {
      g.box(CX - halfBeam, botY, lz, CX + halfBeam, gunwaleY, lz, darkOak, 'timber');
      g.box(CX - Math.max(4, halfBeam - 5), QDECK_Y + 2, lz, CX + Math.max(4, halfBeam - 5), QDECK_Y + 10, lz, brass, 'brass');
      continue;
    }

    const sideCol = (lz % 14 < 2) ? darkOak : mahogany;
    g.box(CX - halfBeam, botY + 2, lz, CX - Math.max(2, halfBeam - 3), gunwaleY, lz, sideCol, 'timber');
    g.box(CX + Math.max(2, halfBeam - 3), botY + 2, lz, CX + halfBeam, gunwaleY, lz, sideCol, 'timber');
    g.box(CX - halfBeam, 26, lz, CX - halfBeam, 29, lz, slateHull, 'iron');
    g.box(CX + halfBeam, 26, lz, CX + halfBeam, 29, lz, slateHull, 'iron');

    if (halfBeam > 14) g.box(CX - (halfBeam - 3), HOLD_Y - 1, lz, CX + (halfBeam - 3), HOLD_Y, lz, mahogany, 'timber');
    if (halfBeam > 12) g.box(CX - (halfBeam - 3), DECK_Y - 1, lz, CX + (halfBeam - 3), DECK_Y, lz, mahogany, 'timber');
    if (isSternCabin && halfBeam > 12) g.box(CX - (halfBeam - 3), QDECK_Y - 1, lz, CX + (halfBeam - 3), QDECK_Y, lz, darkOak, 'timber');
  }

  if (segmentName === 'stern') {
    g.box(CX - 24, QDECK_Y + 4, 2, CX + 24, QDECK_Y + 10, 6, brass, 'brass');
    g.box(CX - 2, 10, 0, CX + 2, 44, 6, darkOak, 'timber');
    g.box(CX - 3, DECK_Y, 92, CX + 3, SEG_Y - 1, 98, darkOak, 'timber');
    g.box(CX - 3, QDECK_Y, 52, CX + 3, QDECK_Y + 16, 58, darkOak, 'timber');
    g.box(CX - 6, QDECK_Y + 12, 54, CX + 6, QDECK_Y + 18, 56, brass, 'brass');
  } else if (segmentName === 'mid') {
    g.box(CX - 4, HOLD_Y, 12, CX + 4, SEG_Y - 1, 20, darkOak, 'timber');
    g.box(CX - 4, DECK_Y, 122, CX + 4, SEG_Y - 1, 130, darkOak, 'timber');
    g.box(CX - 54, DECK_Y, 104, CX - 48, DECK_Y + 6, 110, brass, 'brass');
    g.box(CX + 48, DECK_Y, 104, CX + 54, DECK_Y + 6, 110, brass, 'brass');
  } else if (segmentName === 'bow') {
    g.box(CX - 3, DECK_Y + 12, 100, CX + 3, DECK_Y + 16, SEG_Z - 1, darkOak, 'timber');
    g.box(CX - 2, DECK_Y + 10, SEG_Z - 4, CX + 2, DECK_Y + 18, SEG_Z - 1, brass, 'brass');
  }

  ctx?.inspectGrid?.(g, segmentName, offset);
  return buildCraftAssetHandle(`${entryId}_${segmentName}`, g, { lodLevel });
}

function buildSchoonerMastRig(rigName, heightVox, gaffLenVox, lodLevel, ctx, offset) {
  const gx = 96;
  const gy = Math.min(208, heightVox);
  const gz = Math.max(40, gaffLenVox + 16);
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'brass', 'iron', 'fabric'],
  });
  const darkOak = paint('timber', 0x422a1b);
  const mahogany = paint('timber', 0x7b472d);
  const brass = paint('metal', 0xcba14a);
  const topY = Math.round(gy * 0.56);
  g.box(cx - 3, 0, cz - 3, cx + 3, topY + 6, cz + 3, darkOak, 'timber');
  g.box(cx - 2, topY, cz - 2, cx + 2, gy - 6, cz + 2, mahogany, 'timber');
  g.box(cx - 3, gy - 6, cz - 3, cx + 3, gy - 2, cz + 3, brass, 'brass');
  // Schooner crosstrees & angled fore-and-aft gaff boom
  g.box(cx - 14, topY - 2, cz - 4, cx + 14, topY, cz + 4, darkOak, 'timber');
  g.box(cx - 14, topY, cz - 2, cx + 14, topY + 1, cz + 2, brass, 'brass');
  for (let i = 0; i < gaffLenVox; i++) {
    const lz = cz - i;
    const ly = topY - 12 + Math.round(i * 0.28);
    if (lz >= 2 && ly < gy - 4) {
      g.box(cx - 2, ly, lz, cx + 2, ly + 2, lz, darkOak, 'timber');
    }
  }
  ctx?.inspectGrid?.(g, rigName, offset);
  return buildCraftAssetHandle(`${entryId}_${rigName}`, g, { lodLevel });
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const safeCtx = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = safeCtx.lodLevel ?? safeCtx.lod ?? 0;
  const segSpecs = [
    { name: 'stern', zStartGlobal: 0, zOffsetM: -10.0 },
    { name: 'mid', zStartGlobal: SEG_Z, zOffsetM: 0.0 },
    { name: 'bow', zStartGlobal: SEG_Z * 2, zOffsetM: 10.0 },
  ];

  const mergedBuffers = [];
  const unionMin = { x: Infinity, y: Infinity, z: Infinity };
  const unionMax = { x: -Infinity, y: -Infinity, z: -Infinity };
  let totalVerts = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let totalSolidVoxels = 0;
  let totalDrawCalls = 0;
  let maxDistinctColors = 0;

  function appendPart(h, ox, oy, oz) {
    for (const buf of (h.object3D?.buffers || [])) {
      const pos = buf.positions || buf.position;
      if (pos) {
        for (let i = 0; i < pos.length; i += 3) {
          pos[i] += ox;
          pos[i + 1] += oy;
          pos[i + 2] += oz;
        }
        totalVerts += pos.length / 3;
      }
      mergedBuffers.push(buf);
    }
    const st = h.stats;
    if (st) {
      totalTriangles += Number.isFinite(st.triangleCount) ? st.triangleCount : 0;
      totalQuads += Number.isFinite(st.quadCount) ? st.quadCount : 0;
      totalSolidVoxels += Number.isFinite(st.solidVoxels) ? st.solidVoxels : 0;
      totalDrawCalls += Number.isFinite(st.drawCalls) ? st.drawCalls : 0;
      if (Number.isFinite(st.distinctColorCount) && st.distinctColorCount > maxDistinctColors) {
        maxDistinctColors = st.distinctColorCount;
      }
    }
    const b = h.bounds;
    if (b) {
      unionMin.x = Math.min(unionMin.x, b.min.x + ox);
      unionMin.y = Math.min(unionMin.y, b.min.y + oy);
      unionMin.z = Math.min(unionMin.z, b.min.z + oz);
      unionMax.x = Math.max(unionMax.x, b.max.x + ox);
      unionMax.y = Math.max(unionMax.y, b.max.y + oy);
      unionMax.z = Math.max(unionMax.z, b.max.z + oz);
    }
  }

  for (const s of segSpecs) {
    appendPart(buildSegment(s.name, s.zStartGlobal, lodLevel, safeCtx, [0, 0, s.zOffsetM]), 0, 0, s.zOffsetM);
  }
  const mizzenZ = -10.0 + (95 - 80) * VS;
  const mainZ = (16 - 80) * VS;
  const foreZ = (126 - 80) * VS;
  appendPart(buildSchoonerMastRig('mizzen_rig', 156, 36, lodLevel, safeCtx, [0, 7.75, mizzenZ]), 0, 7.75, mizzenZ);
  appendPart(buildSchoonerMastRig('main_rig', 196, 48, lodLevel, safeCtx, [0, 7.75, mainZ]), 0, 7.75, mainZ);
  appendPart(buildSchoonerMastRig('fore_rig', 184, 44, lodLevel, safeCtx, [0, 7.75, foreZ]), 0, 7.75, foreZ);

  const stats = {
    vertexCount: totalVerts,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    solidVoxels: totalSolidVoxels,
    voxelSizeMeters: VS,
    drawCalls: totalDrawCalls || mergedBuffers.length,
    distinctColorCount: maxDistinctColors,
    segmentCount: 3,
  };

  let disposed = false;
  const bounds = { min: unionMin, max: unionMax };
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${resolvedId}_craft_v2`,
    assetId: resolvedId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    bounds,
    buffers: mergedBuffers,
    children: [],
    stats,
    userData: { assetId: resolvedId, craftTier: 'v2_sculpted', hasBakedAO: true, segmentCount: 3 },
    disposed: false,
    dispose() { this.disposed = true; this.buffers.length = 0; },
  };

  return {
    assetId: resolvedId, craftTier: 'v2_sculpted', object3D, bounds, stats,
    spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts, groundOffsetY: 0,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() { if (disposed) return; disposed = true; object3D.dispose(); },
  };
}

export const buildVisual = build;
export default build;
