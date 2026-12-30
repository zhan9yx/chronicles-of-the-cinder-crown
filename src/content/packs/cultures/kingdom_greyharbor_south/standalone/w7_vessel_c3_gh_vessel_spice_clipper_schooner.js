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
  Object.freeze({ id: 'kp_clipper_wheel', node: 'clipper_helm_wheel', kind: 'rotor', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, pivot: Object.freeze([0.0313, 6.0938, -11.2188]), axis: Object.freeze([0, 0, 1]), rangeDeg: Object.freeze([0, 360]) }),
  Object.freeze({ id: 'kp_clipper_rudder', node: 'clipper_rudder', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.5585, pivot: Object.freeze([0.0313, 1.7188, -14.5938]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-32, 32]) }),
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
    // Rudder blade and brass helm wheel move into pivoted child sub-grids (zero duplicates).
    g.box(CX - 3, DECK_Y, 92, CX + 3, SEG_Y - 1, 98, darkOak, 'timber');
    g.box(CX - 3, QDECK_Y, 52, CX + 3, QDECK_Y + 16, 58, darkOak, 'timber');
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

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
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
  const darkOak = paint('timber', 0x422a1b);
  const brass = paint('metal', 0xcba14a);
  const wheelSub = new VoxelCraftGrid(13, 13, 3, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  wheelSub.box(0, 5, 0, 12, 7, 2, brass, 'brass');
  wheelSub.box(5, 0, 0, 7, 12, 2, brass, 'brass');
  const rudSub = new VoxelCraftGrid(5, 35, 7, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  rudSub.box(0, 0, 0, 4, 34, 6, darkOak, 'timber');

  const sternOffZ = -10.0 - (SEG_Z * 0.5) * VS;
  const partSpecs = [
    { id: 'kp_clipper_wheel', node: 'clipper_helm_wheel', kind: 'rotor', axis: [0, 0, 1], amplitude: 6.2832, rangeDeg: Object.freeze([0, 360]), originCell: [CX - 6, QDECK_Y + 9, 59], pivotCell: [CX + 0.5, QDECK_Y + 15.5, 60.5], sub: wheelSub },
    { id: 'kp_clipper_rudder', node: 'clipper_rudder', kind: 'hinge', axis: [0, 1, 0], amplitude: 0.5585, rangeDeg: Object.freeze([-32, 32]), originCell: [CX - 2, 10, 0], pivotCell: [CX + 0.5, 27.5, 6.5], sub: rudSub },
  ];
  const children = [];
  const subHandles = [];
  const resolvedKineticParts = [];
  for (const p of partSpecs) {
    const sb = measureOcc(p.sub);
    const pivot = [
      +((p.pivotCell[0] - CX) * VS).toFixed(4),
      +(p.pivotCell[1] * VS).toFixed(4),
      +(p.pivotCell[2] * VS + sternOffZ).toFixed(4),
    ];
    safeCtx?.inspectGrid?.(p.sub, p.node, pivot);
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
    totalVerts += subHandle.stats?.vertexCount || 0;
    totalTriangles += subHandle.stats?.triangleCount || 0;
    totalQuads += subHandle.stats?.quadCount || 0;
    totalSolidVoxels += subHandle.stats?.solidVoxels || 0;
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

  const stats = {
    vertexCount: totalVerts,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    solidVoxels: totalSolidVoxels,
    voxelSizeMeters: VS,
    drawCalls: (totalDrawCalls || mergedBuffers.length) + subHandles.length,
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
    children,
    stats,
    userData: { assetId: resolvedId, craftTier: 'v2_sculpted', hasBakedAO: true, segmentCount: 3 },
    disposed: false,
    dispose() { this.disposed = true; this.buffers.length = 0; for (const sh of subHandles) sh.dispose?.(); },
  };

  return {
    assetId: resolvedId, craftTier: 'v2_sculpted', object3D, bounds, stats,
    spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts: Object.freeze(resolvedKineticParts), groundOffsetY: 0,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() { if (disposed) return; disposed = true; object3D.dispose(); },
  };
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c3_gh_vessel_spice_clipper_schooner', 'ship_standard'); }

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
