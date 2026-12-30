/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_greysail_brigantine_clipper.js
 * Phase 2 Unlocked Vessel (V-MED): `c11_veh_greysail_brigantine_clipper` (灰帆双桅快船 / Greysail Brigantine Clipper).
 * Segmented 3-node hull (`stern`, `mid`, `bow`) at VS = 0.0625m (zero `three` imports):
 * L = 30.0m (target 25-34m), beam = 7.5m (target 6.5-8.5m), cabin headroom >= 2.4m.
 * 100% dry hollow planked-timber hull with `fluidContainers`, pure-data XPBD `clothParts` sails
 * and `riggingLines`, physical `windPropulsion`, `roomKit`, `interactionSockets`, and v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_greysail_brigantine_clipper';

const VS = 0.0625;
const SEG_X = 124; // 7.75m beam envelope
const SEG_Y = 128; // 8.00m mast/hull envelope per segment
const SEG_Z = 160; // 10.00m per segment x 3 = 30.00m total length

export const spec = Object.freeze({
  id: entryId,
  name: '灰帆双桅快船',
  nameZh: '灰帆双桅快船',
  nameEn: 'Greysail Brigantine Clipper',
  category: 'watercraft',
  tier: 'V-MED',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryHull: true,
  headroomM: 2.5,
  nominalLengthM: 30.0,
  nominalBeamM: 7.5,
  nominalHeightM: 12.8,
  segments: Object.freeze(['stern', 'mid', 'bow']),
  tags: Object.freeze(['watercraft', 'ship', 'brigantine', 'clipper', 'sail', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 460,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.78,
  rudderTorqueNm: 185000,
  maxHullSpeedMps: 7.4,
  draftM: 2.6,
  displacementTons: 280,
  propulsionMode: 'sail',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'rudder_blade', node: 'rudder_blade', kind: 'rudder', mode: 'actuator', travel: 'rotate', amplitude: 0.6109, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 2.0938, 14.75]) }),
  Object.freeze({ id: 'helm_wheel', node: 'helm_wheel', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0, 7.0313, 10.6875]) }),
  Object.freeze({ id: 'capstan_wheel', node: 'capstan_wheel', kind: 'capstan', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0, 4.25, 0.7813]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brigantine_bilge_hold',
    closedShell: true,
    initialMass: 0,
    capacityL: 42000,
    spillRimY: 3.6,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'brigantine_cargo_hatch_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 3.6, z: -1.5 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.4,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'sail_fore_course',
    kind: 'square_sail',
    material: 'fabric',
    color: 0x9aa2a8,
    anchors: Object.freeze([
      Object.freeze([-3.6, 10.5, -5.8]),
      Object.freeze([3.6, 10.5, -5.8]),
      Object.freeze([3.3, 6.0, -5.8]),
      Object.freeze([-3.3, 6.0, -5.8]),
    ]),
    thicknessM: 0.02,
    windResponse: 0.85,
  }),
  Object.freeze({
    id: 'sail_fore_topsail',
    kind: 'square_sail',
    material: 'fabric',
    color: 0xaab2b8,
    anchors: Object.freeze([
      Object.freeze([-2.8, 15.2, -5.8]),
      Object.freeze([2.8, 15.2, -5.8]),
      Object.freeze([3.2, 11.0, -5.8]),
      Object.freeze([-3.2, 11.0, -5.8]),
    ]),
    thicknessM: 0.02,
    windResponse: 0.90,
  }),
  Object.freeze({
    id: 'sail_main_gaff',
    kind: 'gaff_sail',
    material: 'fabric',
    color: 0x8f979e,
    anchors: Object.freeze([
      Object.freeze([0.0, 11.8, 3.2]),
      Object.freeze([0.0, 13.0, 8.2]),
      Object.freeze([0.0, 6.2, 9.6]),
      Object.freeze([0.0, 6.2, 3.2]),
    ]),
    thicknessM: 0.02,
    windResponse: 0.88,
  }),
  Object.freeze({
    id: 'sail_jib_headsail',
    kind: 'jib_sail',
    material: 'fabric',
    color: 0xb0b8be,
    anchors: Object.freeze([
      Object.freeze([0.0, 12.2, -5.8]),
      Object.freeze([0.0, 4.8, -14.5]),
      Object.freeze([0.0, 5.2, -9.2]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.92,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'rig_forestay',
    material: 'fabric',
    radiusM: 0.032,
    points: Object.freeze([
      Object.freeze([0.0, 14.5, -5.8]),
      Object.freeze([0.0, 4.6, -14.6]),
    ]),
  }),
  Object.freeze({
    id: 'rig_mainstay',
    material: 'fabric',
    radiusM: 0.032,
    points: Object.freeze([
      Object.freeze([0.0, 14.8, 3.0]),
      Object.freeze([0.0, 6.5, -5.8]),
    ]),
  }),
  Object.freeze({
    id: 'rig_shroud_port_fore',
    material: 'fabric',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([-3.5, 4.2, -5.8]),
      Object.freeze([-0.3, 12.2, -5.8]),
    ]),
  }),
  Object.freeze({
    id: 'rig_shroud_stbd_fore',
    material: 'fabric',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([3.5, 4.2, -5.8]),
      Object.freeze([0.3, 12.2, -5.8]),
    ]),
  }),
  Object.freeze({
    id: 'rig_shroud_port_main',
    material: 'fabric',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([-3.6, 4.2, 3.0]),
      Object.freeze([-0.3, 12.8, 3.0]),
    ]),
  }),
  Object.freeze({
    id: 'rig_shroud_stbd_main',
    material: 'fabric',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([3.6, 4.2, 3.0]),
      Object.freeze([0.3, 12.8, 3.0]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_brig_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.8, z: 9.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.8, z: 9.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.8, z: 8.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_brig_cargo_hatch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: -2.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: -2.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: -3.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_brig_cabin_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 5.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 6.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.6, z: 5.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_brig_capstan',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 3.6, z: 0.8 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.7, y: 3.6, z: 0.8 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 3.6, z: 0.8 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_brig_bow_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.8, z: -10.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.8, z: -10.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.8, z: -9.8 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_brig_helm', kind: 'helm', socket: 'sock_brig_helm', at: Object.freeze([0.0, 5.8, 10.2]) }),
    Object.freeze({
      id: 'port_brig_cargo_hatch',
      kind: 'storage',
      socket: 'sock_brig_cargo_hatch',
      at: Object.freeze([0.0, 3.6, -1.5]),
      accepts: Object.freeze(['cargo', 'barrel', 'crate']),
      slots: 16,
    }),
    Object.freeze({ id: 'port_brig_cabin_door', kind: 'door', socket: 'sock_brig_cabin_door', at: Object.freeze([0.0, 4.6, 6.6]) }),
    Object.freeze({ id: 'port_brig_capstan', kind: 'control', socket: 'sock_brig_capstan', at: Object.freeze([0.0, 4.3, 0.8]) }),
    Object.freeze({ id: 'port_brig_bow_bell', kind: 'clue', socket: 'sock_brig_bow_bell', at: Object.freeze([0.0, 4.6, -11.2]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([7.5, 8.0, 30.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'hull_plank', kind: 'wall', at: Object.freeze([0, 0.75, 0]), yaw: 0, sizeM: Object.freeze([0.25, 2.5, 8.0]), options: Object.freeze(['oak_plank']) }),
    Object.freeze({ id: 'companionway_stair', kind: 'stair', at: Object.freeze([0, 0.75, 6.2]), yaw: 0, sizeM: Object.freeze([1.4, 2.85, 3.2]), options: Object.freeze(['oak_companionway']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'lower_hold', floorId: 0, kind: 'hall', x: 0, z: -1.0, hx: 2.8, hz: 7.5, floorY: 0.75, ceiling: 2.6 }),
        Object.freeze({ roomId: 'quarterdeck_cabin', floorId: 1, kind: 'hall', x: 0, z: 9.2, hx: 2.7, hz: 3.2, floorY: 3.6, ceiling: 2.5 }),
      ]),
      connectors: Object.freeze([
        Object.freeze({ id: 'companionway_stair', kind: 'stair', from: 'lower_hold', to: 'quarterdeck_cabin' }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'hold_center', kind: 'room', at: Object.freeze([0, 0.75, -1.0]) }),
        Object.freeze({ id: 'helm_station', kind: 'room', at: Object.freeze([0, 3.6, 10.2]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'hull_plank', roomId: 'lower_hold' }),
      ]),
    }),
    Object.freeze({ id: 'oak_plank', kind: 'wall', material: 'timber' }),
    Object.freeze({
      id: 'oak_companionway',
      kind: 'stair',
      widthM: 1.0,
      points: Object.freeze([
        Object.freeze([0, 0, -1.0]),
        Object.freeze([0, 2.85, 1.0]),
      ]),
    }),
  ]),
});

function hullHalfWidth(globalZ) {
  // globalZ in [-15, +15]; tapers smoothly at bow (-15) and transom stern (+15)
  if (globalZ < -5.0) {
    const t = Math.max(0, Math.min(1, (globalZ + 15.0) / 10.0));
    return 0.4 + 3.35 * Math.pow(t, 0.78);
  }
  if (globalZ > 9.0) {
    const t = Math.max(0, Math.min(1, (15.0 - globalZ) / 6.0));
    return 2.45 + 1.30 * Math.pow(t, 0.7);
  }
  return 3.75; // 7.5m beam
}

function buildSegment(segName, zCenterM, options = {}) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, { voxelSizeMeters: VS });
  const oakDark = paint('timber', 0x452d1d);
  const oakHull = paint('timber', 0x6b472b);
  const deckOak = paint('timber', 0x9c7850);
  const iron = paint('metal', 0x2c3239);
  const brass = paint('metal', 0xd1a447);

  const halfLen = (SEG_Z * VS) * 0.5;
  const cx = SEG_X * 0.5;

  for (let iz = 0; iz < SEG_Z; iz += 1) {
    const localZ = (iz + 0.5) * VS - halfLen;
    const gz = zCenterM + localZ;
    const hw = hullHalfWidth(gz);
    const maxVX = Math.min(cx - 1, Math.round(hw / VS));

    // Keel spine grounded at y = 0
    g.box(Math.floor(cx - 2), 0, iz, Math.floor(cx + 2), 6, iz, oakDark, 'timber');

    // Hollow planked timber hull walls (y = 6..58 => deck at y = 56..57 = 3.56m)
    const isBowStem = segName === 'bow' && (iz <= 6 || maxVX <= 8);
    const isSternEnd = segName === 'stern' && iz >= SEG_Z - 5;
    for (let iy = 6; iy <= 56; iy += 1) {
      const flare = 0.62 + 0.38 * Math.min(1, (iy - 6) / 38);
      const r = Math.max(3, Math.round(maxVX * flare));
      const xL = Math.max(0, Math.floor(cx - r));
      const xR = Math.min(SEG_X - 1, Math.ceil(cx + r));
      const col = iy < 22 ? oakDark : oakHull;
      if (isBowStem || isSternEnd) {
        // Solid sealed bow stempost / stern transom wall (zero split prow or open stern!)
        g.box(xL, iy, iz, xR, iy, iz, oakDark, 'timber');
        continue;
      }
      // Outer hull planking (2 voxels thick, hollow interior!)
      g.box(xL, iy, iz, Math.min(SEG_X - 1, xL + 2), iy, iz, col, 'timber');
      g.box(Math.max(0, xR - 2), iy, iz, xR, iy, iz, col, 'timber');
      // Solid lower bilge floor at y = 10..11
      if (iy === 10 || iy === 11) {
        g.box(xL, iy, iz, xR, iy, iz, oakDark, 'timber');
      }
      // Main weather deck planking at y = 55..56
      if (iy === 55 || iy === 56) {
        const hatchOpen = segName === 'mid' && gz >= -2.5 && gz <= 0.5;
        if (hatchOpen) {
          g.box(xL, iy, iz, Math.floor(cx - 22), iy, iz, deckOak, 'timber');
          g.box(Math.floor(cx + 22), iy, iz, xR, iy, iz, deckOak, 'timber');
        } else {
          g.box(xL, iy, iz, xR, iy, iz, deckOak, 'timber');
        }
      }
    }

    // Gunwale bulwarks (y = 57..68)
    const bxL = Math.max(0, Math.floor(cx - maxVX));
    const bxR = Math.min(SEG_X - 1, Math.ceil(cx + maxVX));
    g.box(bxL, 57, iz, Math.min(SEG_X - 1, bxL + 2), 68, iz, oakDark, 'timber');
    g.box(Math.max(0, bxR - 2), 57, iz, bxR, 68, iz, oakDark, 'timber');

    // Stern transom wall & quarterdeck cabin (headroom >= 2.5m => y = 57..98)
    if (segName === 'stern' && gz >= 6.6 && gz <= 13.8) {
      g.box(bxL + 4, 57, iz, bxL + 7, 96, iz, oakHull, 'timber');
      g.box(bxR - 7, 57, iz, bxR - 4, 96, iz, oakHull, 'timber');
      g.box(bxL + 4, 96, iz, bxR - 4, 98, iz, deckOak, 'timber');
      if (gz >= 13.4) {
        g.box(bxL + 4, 57, iz, bxR - 4, 96, iz, oakDark, 'timber');
      }
    }
  }

  // Segment-specific deck masts & yards (NO blocky voxel sail slabs!)
  if (segName === 'mid') {
    // Foremast stub + mainmast column & timber yards
    g.box(Math.floor(cx - 3), 56, 38, Math.floor(cx + 3), 125, 44, oakDark, 'timber'); // foremast
    g.box(Math.floor(cx - 3), 56, 128, Math.floor(cx + 3), 127, 134, oakDark, 'timber'); // mainmast
    g.box(8, 108, 40, SEG_X - 9, 111, 42, oakHull, 'timber'); // fore yard
    g.box(16, 122, 40, SEG_X - 17, 124, 42, oakHull, 'timber'); // topsail yard
    // Capstan iron base stays static; brass capstan_wheel lives in a pivoted child sub-grid (y=66..69).
    g.box(Math.floor(cx - 6), 57, 86, Math.floor(cx + 6), 65, 98, iron, 'iron');
  } else if (segName === 'bow') {
    // Bowsprit & brass figurehead bell collar
    g.box(Math.floor(cx - 3), 62, 0, Math.floor(cx + 3), 68, 60, oakDark, 'timber');
    g.box(Math.floor(cx - 2), 68, 48, Math.floor(cx + 2), 78, 52, brass, 'brass');
  } else if (segName === 'stern') {
    // Rudder post, helm pedestal & stern brass lanterns (rudder_blade and helm_wheel are pivoted child sub-grids).
    g.box(Math.floor(cx - 3), 8, 148, Math.floor(cx + 3), 64, 154, oakDark, 'timber');
    g.box(Math.floor(cx - 4), 98, 92, Math.floor(cx + 4), 112, 98, brass, 'brass');
    g.box(16, 98, 142, 22, 106, 148, brass, 'brass');
    g.box(SEG_X - 23, 98, 142, SEG_X - 17, 106, 148, brass, 'brass');
  }

  options?.inspectGrid?.(g, segName, [0, 0, zCenterM]);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, { lodLevel: options.lodLevel ?? 0 });
}

function buildClipperMastRig(rigName, heightVox, lowerYardHW, topYardHW, options = {}, offset = [0, 0, 0]) {
  const gx = Math.min(200, lowerYardHW * 2 + 12);
  const gy = Math.min(220, heightVox);
  const gz = 28;
  const cx = Math.floor(gx / 2);
  const cz = Math.floor(gz / 2);
  const g = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VS });
  const oakDark = paint('timber', 0x452d1d);
  const oakHull = paint('timber', 0x6b472b);
  const iron = paint('metal', 0x2c3239);
  const brass = paint('metal', 0xd1a447);
  const nestY = Math.round(gy * 0.38);
  const topY = Math.round(gy * 0.76);
  g.box(cx - 3, 0, cz - 3, cx + 3, nestY + 6, cz + 3, oakDark, 'timber');
  g.box(cx - 2, nestY, cz - 2, cx + 2, gy - 6, cz + 2, oakHull, 'timber');
  g.box(cx - 3, gy - 6, cz - 3, cx + 3, gy - 2, cz + 3, brass, 'brass');
  g.box(cx - 12, nestY - 2, cz - 10, cx + 12, nestY + 1, cz + 10, oakDark, 'timber');
  g.box(cx - 12, nestY + 2, cz - 10, cx + 12, nestY + 5, cz + 10, brass, 'brass');
  g.clearBox(cx - 9, nestY + 2, cz - 7, cx + 9, nestY + 6, cz + 7);
  g.box(cx - 3, nestY - 2, cz - 3, cx + 3, nestY + 7, cz + 3, oakDark, 'timber');
  g.box(cx - lowerYardHW, nestY - 10, cz - 4, cx + lowerYardHW, nestY - 6, cz - 1, oakDark, 'timber');
  g.box(cx - topYardHW, topY - 8, cz - 4, cx + topYardHW, topY - 5, cz - 1, oakHull, 'timber');
  g.box(cx - 4, nestY - 9, cz - 4, cx + 4, nestY - 7, cz + 2, iron, 'iron');
  options?.inspectGrid?.(g, rigName, offset);
  return buildCraftAssetHandle(`${entryId}_${rigName}`, g, { lodLevel: options.lodLevel ?? 0 });
}

function assembleSegments(specs) {
  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));
  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D?.buffers || s.handle.buffers || [],
    children: s.handle.object3D?.children || [],
  }));
  const min = { x: Infinity, y: Infinity, z: Infinity };
  const max = { x: -Infinity, y: -Infinity, z: -Infinity };
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    const [ox, oy, oz] = p.localOffset;
    min.x = Math.min(min.x, p.bounds.min.x + ox);
    min.y = Math.min(min.y, p.bounds.min.y + oy);
    min.z = Math.min(min.z, p.bounds.min.z + oz);
    max.x = Math.max(max.x, p.bounds.max.x + ox);
    max.y = Math.max(max.y, p.bounds.max.y + oy);
    max.z = Math.max(max.z, p.bounds.max.z + oz);
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }
  const bounds = { min, max };
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds,
    buffers: [],
    children,
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };
  return {
    assetId: entryId,
    entryId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds,
    stats: Object.freeze({
      vertexCount,
      triangleCount,
      solidVoxels,
      drawCalls: parts.reduce((a, p) => a + (p.stats?.drawCalls || 1), 0),
      voxelSizeMeters: VS,
    }),
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      object3D.dispose();
    },
  };
}

function measureOcc(grid) {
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
}

function shiftHandlePos(handle, dx, dy, dz) {
  if (dx === 0 && dy === 0 && dz === 0) return;
  const seen = new Set();
  for (const buf of handle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos || seen.has(pos)) continue;
    seen.add(pos);
    for (let i = 0; i < pos.length; i += 3) { pos[i] += dx; pos[i + 1] += dy; pos[i + 2] += dz; }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.x = +(handle.bounds.min.x + dx).toFixed(4);
    handle.bounds.min.y = +(handle.bounds.min.y + dy).toFixed(4);
    handle.bounds.min.z = +(handle.bounds.min.z + dz).toFixed(4);
    handle.bounds.max.x = +(handle.bounds.max.x + dx).toFixed(4);
    handle.bounds.max.y = +(handle.bounds.max.y + dy).toFixed(4);
    handle.bounds.max.z = +(handle.bounds.max.z + dz).toFixed(4);
  }
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const options =
    idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)
      ? idOrCtx
      : maybeCtx && typeof maybeCtx === 'object'
        ? maybeCtx
        : {};
  const lodLevel = options.lodLevel ?? 0;
  const specs = [
    { name: 'bow', localOffset: [0, 0, -10.0], handle: buildSegment('bow', -10.0, options) },
    { name: 'mid', localOffset: [0, 0, 0.0], handle: buildSegment('mid', 0.0, options) },
    { name: 'stern', localOffset: [0, 0, 10.0], handle: buildSegment('stern', 10.0, options) },
    { name: 'foremast_rig', localOffset: [0, 7.75, (41 - 80) * VS], handle: buildClipperMastRig('foremast_rig', 180, 72, 54, options, [0, 7.75, (41 - 80) * VS]) },
    { name: 'mainmast_rig', localOffset: [0, 7.75, (131 - 80) * VS], handle: buildClipperMastRig('mainmast_rig', 204, 82, 62, options, [0, 7.75, (131 - 80) * VS]) },
  ];
  const h = assembleSegments(specs);
  const cx = SEG_X * 0.5;
  const segHalfX = cx * VS;
  const segHalfZ = (SEG_Z * 0.5) * VS;
  const oakDark = paint('timber', 0x452d1d);
  const brass = paint('metal', 0xd1a447);

  // Rudder blade in stern grid coords (z=156..159 clears closed transom)
  const rudderSub = new VoxelCraftGrid(5, 51, 4, { voxelSizeMeters: VS, materialKeys: ['timber'] });
  rudderSub.box(0, 0, 0, 4, 50, 3, oakDark, 'timber');
  // Brass helm wheel ahead of pedestal (z=90..91)
  const wheelSub = new VoxelCraftGrid(17, 17, 2, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  wheelSub.box(0, 7, 0, 16, 9, 1, brass, 'brass');
  wheelSub.box(7, 0, 0, 9, 16, 1, brass, 'brass');
  // Brass capstan wheel & bars above iron base (y=66..69)
  const capstanSub = new VoxelCraftGrid(17, 4, 17, { voxelSizeMeters: VS, materialKeys: ['brass'] });
  capstanSub.box(0, 0, 6, 16, 3, 10, brass, 'brass');
  capstanSub.box(6, 0, 0, 10, 3, 16, brass, 'brass');

  const partSpecs = [
    { id: 'rudder_blade', node: 'rudder_blade', kind: 'rudder', axis: [0, 1, 0], amplitude: 0.6109, segOff: [0, 0, 10.0], originCell: [Math.floor(cx - 2), 8, 156], pivotCell: [cx, 33.5, 156.0], sub: rudderSub },
    { id: 'helm_wheel', node: 'helm_wheel', kind: 'wheel', axis: [0, 0, 1], amplitude: 6.2832, segOff: [0, 0, 10.0], originCell: [Math.floor(cx - 8), 104, 90], pivotCell: [cx, 112.5, 91.0], sub: wheelSub },
    { id: 'capstan_wheel', node: 'capstan_wheel', kind: 'capstan', axis: [0, 1, 0], amplitude: 6.2832, segOff: [0, 0, 0.0], originCell: [Math.floor(cx - 8), 66, 84], pivotCell: [cx, 68.0, 92.5], sub: capstanSub },
  ];
  const subHandles = [];
  const resolvedKineticParts = [];
  let extraVerts = 0, extraTris = 0, extraVoxels = 0;
  for (const p of partSpecs) {
    const sb = measureOcc(p.sub);
    const pivot = [
      +(p.pivotCell[0] * VS - segHalfX + p.segOff[0]).toFixed(4),
      +(p.pivotCell[1] * VS + p.segOff[1]).toFixed(4),
      +(p.pivotCell[2] * VS - segHalfZ + p.segOff[2]).toFixed(4),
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
    h.object3D.children.push({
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
    const wbMinZ = (sb.minZ + p.originCell[2]) * VS - segHalfZ + p.segOff[2];
    const wbMaxZ = (sb.maxZ + 1 + p.originCell[2]) * VS - segHalfZ + p.segOff[2];
    h.bounds.min.z = +Math.min(h.bounds.min.z, wbMinZ).toFixed(4);
    h.bounds.max.z = +Math.max(h.bounds.max.z, wbMaxZ).toFixed(4);
    subHandles.push(subHandle);
    extraVerts += subHandle.stats?.vertexCount || 0;
    extraTris += subHandle.stats?.triangleCount || 0;
    extraVoxels += subHandle.stats?.solidVoxels || 0;
    resolvedKineticParts.push(Object.freeze({
      id: p.id,
      node: p.node,
      kind: p.kind,
      mode: 'actuator',
      travel: 'rotate',
      amplitude: p.amplitude,
      axis: Object.freeze([...p.axis]),
      pivot: Object.freeze([...pivot]),
    }));
  }
  h.stats = Object.freeze({
    ...h.stats,
    vertexCount: (h.stats.vertexCount || 0) + extraVerts,
    triangleCount: (h.stats.triangleCount || 0) + extraTris,
    solidVoxels: (h.stats.solidVoxels || 0) + extraVoxels,
  });
  const baseDispose = h.dispose?.bind(h);
  h.dispose = () => {
    for (const sh of subHandles) sh.dispose?.();
    baseDispose?.();
  };
  h.spec = spec;
  h.windPropulsion = windPropulsion;
  h.kineticParts = Object.freeze(resolvedKineticParts);
  h.fluidContainers = fluidContainers;
  h.clothParts = clothParts;
  h.riggingLines = riggingLines;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.groundOffsetY = 0;
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  windPropulsion,
  kineticParts,
  fluidContainers,
  clothParts,
  riggingLines,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_greysail_brigantine_clipper', 'ship_standard'); }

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
