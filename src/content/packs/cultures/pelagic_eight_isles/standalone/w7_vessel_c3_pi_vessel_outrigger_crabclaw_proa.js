/**
 * @file src/content/packs/cultures/pelagic_eight_isles/standalone/w7_vessel_c3_pi_vessel_outrigger_crabclaw_proa.js
 * Wave S2W7-P2-03 Standalone Phase 2 Vessel (V-COAST):
 * `c3_pi_vessel_outrigger_crabclaw_proa` - Pelagic Outrigger Crabclaw Proa.
 *
 * Real-world human (1.76m) scale at VS = 0.0625m:
 *  - Length: 20.00m (320 voxels along Z, target V-COAST band 16-22m)
 *  - Beam: 5.50m (88 voxels across main hull + lashed crossbeams + outrigger ama, V-COAST 4.2-6.2m)
 *  - Walkable deck & woven shelter cabin headroom: 2.375m (38 voxels >= 2.2m)
 *  - Dry hollow planked timber hull & outrigger float (fluidContainers closedShell: true, initialMass: 0)
 *  - Pure-data XPBD crabclaw sail & pennant in clothParts + riggingLines
 *  - Physical windPropulsion + strict v1 atomicSpec + compileRoomKit-valid roomKit
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
  strand,
} from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_pi_vessel_outrigger_crabclaw_proa';

const VS = 0.0625;
const DIM_X = 96; // 6.00m grid (main hull + crossbeams + outrigger float span 88 vox = 5.50m)
const DIM_Y = 128; // 8.00m grid
const DIM_Z = 320; // 20.00m length (V-COAST: 16-22m)

const MAIN_X = 24; // slim double-ended main vaka hull
const AMA_X = 82; // outrigger float (ama) connected via hardwood akas
const DECK_Y = 20; // 1.25m bridged platform deck

const toX = (gx) => +((gx - DIM_X * 0.5) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - DIM_Z * 0.5) * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: 'Pelagic Outrigger Crabclaw Proa',
  nameEn: 'Pelagic Outrigger Crabclaw Proa',
  lore: 'A swift pelagic voyaging proa pairing a narrow double-ended planked hull with a lashed outrigger float, a woven-shelter cross-deck platform (2.375m headroom), dry bilge chambers, and a sweeping pandanus crabclaw sail.',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'outrigger_proa',
  vesselClass: 'V-COAST',
  voxelSizeMeters: VS,
  lengthM: 20.0,
  beamM: 5.5,
  heightM: 7.875,
  headroomM: 2.375,
  requiresFrontAccessClearance: true,
  tags: Object.freeze(['c3', 'pelagic', 'vessel', 'outrigger', 'crabclaw', 'proa', 'v_coast', 'w7']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 52.0,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.9,
  rudderTorqueNm: 5200,
  maxHullSpeedMps: 11.4,
  draftM: 0.85,
  displacementTons: 9.8,
  propulsionMode: 'crabclaw_sail_and_steering_paddle',
});

export const fluidContainers = Object.freeze([
  Object.freeze({ id: 'proa_vaka_bilge_dry', closedShell: true, initialMass: 0, capacityLiters: 980, note: 'Dry hollow main vaka hull bilge compartment.' }),
  Object.freeze({ id: 'proa_ama_float_dry', closedShell: true, initialMass: 0, capacityLiters: 640, note: 'Dry sealed outrigger ama float buoyancy void.' }),
]);

export const clothParts = Object.freeze([
  Object.freeze({ id: 'proa_crabclaw_sail', kind: 'xpbd_sail', position: Object.freeze([toX(30), toY(78), toZ(160)]), size: Object.freeze([5.6, 6.2]), rotation: Object.freeze([0, Math.PI * 0.5, -0.2]), tint: 0xe6d2a4, pin: 'leading_edge', amplitude: 0.14, phase: 0.0 }),
  Object.freeze({ id: 'proa_shelter_roof_mat', kind: 'xpbd_canopy_awning', position: Object.freeze([toX(50), toY(58), toZ(150)]), size: Object.freeze([2.8, 4.2]), rotation: Object.freeze([-Math.PI * 0.5, 0, 0]), tint: 0xcab07e, pin: 'edges', amplitude: 0.05, phase: 0.5 }),
  Object.freeze({ id: 'proa_wind_pennant', kind: 'xpbd_pennant', position: Object.freeze([toX(MAIN_X), toY(120), toZ(158)]), size: Object.freeze([1.8, 0.35]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0xbe4a32, pin: 'leading_edge', amplitude: 0.18, phase: 0.9 }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'stay_vaka_fore', from: Object.freeze([toX(MAIN_X), toY(118), toZ(160)]), to: Object.freeze([toX(MAIN_X), toY(28), toZ(284)]), radiusM: 0.016, material: 'coir_rope' }),
  Object.freeze({ id: 'stay_vaka_aft', from: Object.freeze([toX(MAIN_X), toY(118), toZ(160)]), to: Object.freeze([toX(MAIN_X), toY(28), toZ(36)]), radiusM: 0.016, material: 'coir_rope' }),
  Object.freeze({ id: 'shroud_ama_center', from: Object.freeze([toX(MAIN_X), toY(116), toZ(160)]), to: Object.freeze([toX(AMA_X), toY(18), toZ(160)]), radiusM: 0.018, material: 'coir_rope' }),
  Object.freeze({ id: 'shroud_ama_fore', from: Object.freeze([toX(MAIN_X), toY(112), toZ(160)]), to: Object.freeze([toX(AMA_X), toY(18), toZ(206)]), radiusM: 0.014, material: 'coir_rope' }),
  Object.freeze({ id: 'shroud_ama_aft', from: Object.freeze([toX(MAIN_X), toY(112), toZ(160)]), to: Object.freeze([toX(AMA_X), toY(18), toZ(114)]), radiusM: 0.014, material: 'coir_rope' }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'kp_steering_paddle', node: 'proa_steering_paddle', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.6981, pivot: Object.freeze([-1.5, 1.4063, -4.9688]), axis: Object.freeze([0, 1, 0]), rangeDeg: Object.freeze([-40, 40]) }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([6.0, 8.0, 20.0]), options: Object.freeze(['proa_deck_plan']) }),
    Object.freeze({ id: 'shelter_screen', kind: 'wall', at: Object.freeze([toX(50), toY(DECK_Y), toZ(150)]), yaw: 0, sizeM: Object.freeze([1.8, 2.0, 0.2]), options: Object.freeze(['woven_pandanus']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'proa_deck_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'proa_platform_shelter', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.375, kind: 'cabin', x: toX(50), z: toZ(150), hx: 1.4, hz: 2.2 }),
        Object.freeze({ roomId: 'vaka_steering_deck', floorId: 0, floorY: toY(DECK_Y), ceiling: 2.375, kind: 'helm', x: toX(MAIN_X), z: toZ(88), hx: 0.85, hz: 2.2 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({ id: 'vaka_to_shelter', kind: 'doorway', from: 'vaka_steering_deck', to: 'proa_platform_shelter', points: Object.freeze([Object.freeze([toX(MAIN_X + 6), toY(DECK_Y), toZ(116)]), Object.freeze([toX(50), toY(DECK_Y), toZ(140)])]) }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 't_platform_cargo', kind: 'cargo', at: Object.freeze([toX(50), toY(DECK_Y), toZ(150)]) }),
        Object.freeze({ id: 't_vaka_helm', kind: 'helm', at: Object.freeze([toX(MAIN_X), toY(DECK_Y), toZ(88)]) }),
      ]),
      parts: Object.freeze([Object.freeze({ id: 'shelter_screen', roomId: 'proa_platform_shelter' })]),
    }),
    Object.freeze({ id: 'woven_pandanus', kind: 'wall', material: 'pandanus_mat' }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'buoyancy_datum', role: 'datum', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(10), z: toZ(160) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(10), z: toZ(160) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(10), z: toZ(160) }), yaw: 0 }) }),
  Object.freeze({ id: 'waterline_ref', role: 'reference', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(13), z: toZ(160) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(13), z: toZ(160) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(13), z: toZ(160) }), yaw: 0 }) }),
  Object.freeze({ id: 'bilge_drain', role: 'drain', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X + 6), y: toY(DECK_Y), z: toZ(132) }), yaw: -Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(12), z: toZ(132) }), yaw: -Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X + 8), y: toY(DECK_Y), z: toZ(132) }), yaw: -Math.PI * 0.5 }) }),
  Object.freeze({ id: 'helm_wheel', role: 'helm_control', part: 'proa_steering_paddle', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(DECK_Y), z: toZ(66) }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(DECK_Y), z: toZ(54) }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X), y: toY(DECK_Y), z: toZ(74) }), yaw: 0 }) }),
  Object.freeze({ id: 'cargo_bay', role: 'platform_cargo', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: toY(DECK_Y), z: toZ(162) }), yaw: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: toY(DECK_Y), z: toZ(150) }), yaw: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: toY(DECK_Y), z: toZ(166) }), yaw: Math.PI }) }),
  Object.freeze({ id: 'boarding_gangway', role: 'boarding', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(AMA_X + 10), y: toY(DECK_Y), z: toZ(156) }), yaw: -Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(68), y: toY(DECK_Y), z: toZ(156) }), yaw: -Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(AMA_X + 12), y: toY(DECK_Y), z: toZ(156) }), yaw: -Math.PI * 0.5 }) }),
  Object.freeze({ id: 'mooring_cleat', role: 'mooring', approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X - 12), y: toY(DECK_Y), z: toZ(248) }), yaw: Math.PI * 0.5 }), contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X - 4), y: toY(24), z: toZ(248) }), yaw: Math.PI * 0.5 }), exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MAIN_X - 14), y: toY(DECK_Y), z: toZ(248) }), yaw: Math.PI * 0.5 }) }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'helm_steering_paddle', kind: 'helm', socket: 'helm_wheel', node: 'proa_steering_paddle', at: Object.freeze([toX(MAIN_X), toY(20), toZ(48)]) }),
    Object.freeze({ id: 'cargo_platform_bay', kind: 'cargo', socket: 'cargo_bay', at: Object.freeze([toX(50), toY(DECK_Y), toZ(150)]), accepts: Object.freeze(['cargo_crate', 'basket', 'supply_sack', 'amphora']), clearanceM: Object.freeze([2.0, 1.8, 2.6]) }),
    Object.freeze({ id: 'boarding_outrigger_side', kind: 'door', socket: 'boarding_gangway', at: Object.freeze([toX(68), toY(DECK_Y), toZ(156)]) }),
    Object.freeze({ id: 'control_bilge_bail', kind: 'control', socket: 'bilge_drain', at: Object.freeze([toX(MAIN_X), toY(12), toZ(132)]) }),
    Object.freeze({ id: 'control_bow_cleat', kind: 'control', socket: 'mooring_cleat', at: Object.freeze([toX(MAIN_X - 4), toY(24), toZ(248)]) }),
  ]),
});

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'thatch', 'fabric'],
  });
  const koaLight = paint('timber', 0xa47142);
  const koaDark = paint('timber', 0x583820);
  const coralPaint = paint('ashlar', 0xc86d52);
  const brass = paint('metal', 0xc79d44);

  // 1. Main double-ended vaka hull (z=0..319 -> 20.00m length)
  for (let z = 0; z < DIM_Z; z++) {
    const t = z / (DIM_Z - 1);
    const taper = Math.pow(Math.sin(t * Math.PI), 0.62);
    const hw = Math.max(2, Math.round(taper * 16));
    const sheer = Math.round(Math.pow(2 * t - 1, 2) * 14);
    const botY = Math.max(0, Math.round(Math.pow(2 * t - 1, 2) * 8));
    const topY = 24 + sheer;
    g.box(MAIN_X - hw, botY, z, MAIN_X + hw, botY + 2, z, koaDark, 'timber');
    g.box(MAIN_X - hw, botY + 1, z, MAIN_X - Math.max(1, hw - 2), topY, z, z % 12 < 2 ? koaDark : koaLight, 'timber');
    g.box(MAIN_X + Math.max(1, hw - 2), botY + 1, z, MAIN_X + hw, topY, z, z % 12 < 2 ? koaDark : koaLight, 'timber');
    g.box(MAIN_X - hw, 14, z, MAIN_X - hw, 16, z, coralPaint, 'timber');
    g.box(MAIN_X + hw, 14, z, MAIN_X + hw, 16, z, coralPaint, 'timber');
    if (z >= 40 && z <= 280 && hw > 4) {
      g.box(MAIN_X - (hw - 2), DECK_Y - 1, z, MAIN_X + (hw - 2), DECK_Y, z, koaLight, 'timber');
    }
  }

  // 2. Outrigger float (ama, z=84..236, outer x=88 => span 88-8=80..88 vox ~ 5.5m total beam)
  for (let z = 84; z <= 236; z++) {
    const t = (z - 84) / (236 - 84);
    const hw = Math.max(2, Math.round(Math.pow(Math.sin(t * Math.PI), 0.5) * 6));
    g.box(AMA_X - hw, 2, z, AMA_X + hw, 14, z, koaLight, 'timber');
    g.box(AMA_X - hw, 8, z, AMA_X + hw, 10, z, coralPaint, 'timber');
  }

  // 3. Lashed hardwood crossbeams (akas) & bridged platform deck
  for (let az = 104; az <= 216; az += 28) {
    g.box(MAIN_X, DECK_Y - 2, az - 2, AMA_X, DECK_Y, az + 2, koaDark, 'timber');
    strand(g, [[AMA_X, DECK_Y - 1, az], [AMA_X, 12, az]], koaDark, 0.9, 'timber');
  }
  g.box(MAIN_X + 10, DECK_Y - 1, 104, AMA_X - 8, DECK_Y, 216, koaLight, 'timber');

  // 4. Open woven-shelter frame (2.375m headroom, mat roof in clothParts)
  for (const px of [MAIN_X + 12, AMA_X - 10]) {
    for (const pz of [112, 188]) {
      g.box(px - 1, DECK_Y, pz - 1, px + 1, DECK_Y + 38, pz + 1, koaDark, 'timber');
    }
  }
  g.box(MAIN_X + 12, DECK_Y + 36, 112, AMA_X - 10, DECK_Y + 38, 114, koaDark, 'thatch');
  g.box(MAIN_X + 12, DECK_Y + 36, 186, AMA_X - 10, DECK_Y + 38, 188, koaDark, 'thatch');

  // 5. Tall central mast & angled crabclaw yard spar (XPBD sail in clothParts)
  g.box(MAIN_X - 2, DECK_Y, 158, MAIN_X + 2, 124, 162, koaDark, 'timber');
  strand(g, [[MAIN_X, 28, 160], [MAIN_X, 112, 238]], koaLight, 1.0, 'timber');
  g.box(MAIN_X - 2, 122, 158, MAIN_X + 2, 126, 162, brass, 'timber');

  // 6. Bow mooring cleat (steering paddle moves into proa_steering_paddle pivoted child sub-grid).
  g.box(MAIN_X - 6, 22, 246, MAIN_X - 2, 25, 250, brass, 'timber');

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
  const ox = MAIN_X - 8;
  const oy = 2;
  const oz = 26;
  const padSub = new VoxelCraftGrid(11, 22, 25, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  strand(padSub, [[8, 20, 22], [2, 2, 2]], koaLight, 1.0, 'timber');
  const padBounds = measureOcc(padSub);
  const staticBounds = measureOcc(g);
  const uMinX = Math.min(staticBounds.minX, padBounds.minX + ox);
  const uMaxX = Math.max(staticBounds.maxX, padBounds.maxX + ox);
  const uMinY = Math.min(staticBounds.minY, padBounds.minY + oy);
  const uMaxY = Math.max(staticBounds.maxY, padBounds.maxY + oy);
  const uMinZ = Math.min(staticBounds.minZ, padBounds.minZ + oz);
  const uMaxZ = Math.max(staticBounds.maxZ, padBounds.maxZ + oz);
  const fullOff = [-((uMinX + uMaxX + 1) * 0.5) * VS, -(uMinY * VS), -((uMinZ + uMaxZ + 1) * 0.5) * VS];
  const staticOff = [-((staticBounds.minX + staticBounds.maxX + 1) * 0.5) * VS, -(staticBounds.minY * VS), -((staticBounds.minZ + staticBounds.maxZ + 1) * 0.5) * VS];
  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;

  const pivotCell = [MAIN_X + 0.5, 22.5, 48.5];
  const pivot = [
    +(pivotCell[0] * VS + fullOff[0]).toFixed(4),
    +(pivotCell[1] * VS + fullOff[1]).toFixed(4),
    +(pivotCell[2] * VS + fullOff[2]).toFixed(4),
  ];
  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      id: 'kp_steering_paddle',
      node: 'proa_steering_paddle',
      kind: 'hinge',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: 0.6981,
      pivot: Object.freeze([...pivot]),
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([-40, 40]),
    }),
  ]);

  const handle = finish(resolvedId, g, { ...opts, lodLevel }, {
    spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts: resolvedKineticParts, groundOffsetY: 0,
  });
  shiftHandlePos(handle, fullOff[0] - staticOff[0], fullOff[1] - staticOff[1], fullOff[2] - staticOff[2]);
  handle.bounds = {
    min: { x: +(uMinX * VS + fullOff[0]).toFixed(4), y: +(uMinY * VS + fullOff[1]).toFixed(4), z: +(uMinZ * VS + fullOff[2]).toFixed(4) },
    max: { x: +((uMaxX + 1) * VS + fullOff[0]).toFixed(4), y: +((uMaxY + 1) * VS + fullOff[1]).toFixed(4), z: +((uMaxZ + 1) * VS + fullOff[2]).toFixed(4) },
  };
  handle.object3D.bounds = handle.bounds;
  opts?.inspectGrid?.(padSub, 'proa_steering_paddle', pivot);
  const padHandle = buildCraftAssetHandle('proa_steering_paddle', padSub, { lodLevel, pivotOrigin: 'center' });
  const padCenter = [(padBounds.minX + padBounds.maxX + 1) * 0.5, (padBounds.minY + padBounds.maxY + 1) * 0.5, (padBounds.minZ + padBounds.maxZ + 1) * 0.5];
  shiftHandlePos(
    padHandle,
    (padCenter[0] + ox - pivotCell[0]) * VS,
    (padCenter[1] + oy - pivotCell[1]) * VS,
    (padCenter[2] + oz - pivotCell[2]) * VS
  );
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push({
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: 'proa_steering_paddle',
    position: { x: pivot[0], y: pivot[1], z: pivot[2] },
    rotation: [0, 0, 0],
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: [1, 1, 1],
    buffers: padHandle.object3D.buffers,
    bounds: padHandle.bounds,
    children: padHandle.object3D.children ?? [],
    userData: { kineticNode: 'proa_steering_paddle', pivot: Object.freeze([...pivot]) },
  });
  if (handle.stats) {
    handle.stats = {
      ...handle.stats,
      vertexCount: (handle.stats.vertexCount || 0) + (padHandle.stats?.vertexCount || 0),
      triangleCount: (handle.stats.triangleCount || 0) + (padHandle.stats?.triangleCount || 0),
      quadCount: (handle.stats.quadCount || 0) + (padHandle.stats?.quadCount || 0),
      solidVoxels: (handle.stats.solidVoxels || 0) + (padHandle.stats?.solidVoxels || 0),
      drawCalls: (handle.stats.drawCalls || 0) + (padHandle.stats?.drawCalls || 0),
    };
  }
  const baseDispose = handle.dispose?.bind(handle);
  handle.dispose = () => {
    padHandle.dispose?.();
    baseDispose?.();
  };
  Object.assign(handle, { spec, atomicSpec, interactionSockets, roomKit, fluidContainers, clothParts, riggingLines, windPropulsion, kineticParts: resolvedKineticParts, groundOffsetY: 0 });
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c3_pi_vessel_outrigger_crabclaw_proa', 'ship_standard'); }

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
