/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_striped_silk_aerostat.js
 * Phase 2 Unlocked Vessel (V-AIR): `c11_veh_striped_silk_aerostat` (条纹绸缎飞艇 / Striped Silk Aerostat).
 * Segmented 2-node keel & walkable gondola assembly at VS = 0.0625m (zero `three` imports):
 * L = 20.0m (target 12-36m), walkable gondola headroom = 2.35m (>= 2.2m).
 * 100% dry hollow hull/gondola with `fluidContainers`, pure-data XPBD silk envelope/sail `clothParts`
 * and `riggingLines`, physical `windPropulsion`, `roomKit`, `interactionSockets`, and v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_striped_silk_aerostat';

const VS = 0.0625;
const SEG_X = 72;  // 4.50m
const SEG_Y = 96;  // 6.00m
const SEG_Z = 160; // 10.00m x 2 = 20.00m total length

export const spec = Object.freeze({
  id: entryId,
  name: '条纹绸缎飞艇',
  nameZh: '条纹绸缎飞艇',
  nameEn: 'Striped Silk Aerostat',
  category: 'airship',
  tier: 'V-AIR',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryHull: true,
  headroomM: 2.35,
  nominalLengthM: 20.0,
  nominalWidthM: 4.5,
  nominalHeightM: 12.2,
  segments: Object.freeze(['fore', 'aft']),
  tags: Object.freeze(['airship', 'aerostat', 'silk', 'wind', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 240,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.68,
  rudderTorqueNm: 48000,
  maxHullSpeedMps: 12.5,
  draftM: 0.0,
  displacementTons: 5.4,
  propulsionMode: 'silk_envelope_sail',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'aft_silk_rudder', node: 'aft_silk_rudder', kind: 'rudder', axis: 'y', pivot: Object.freeze([0, 4.6, 9.2]) }),
  Object.freeze({ id: 'ballast_winch_drum', node: 'ballast_winch_drum', kind: 'winch', axis: 'x', pivot: Object.freeze([0, 1.4, 2.4]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'striped_aerostat_ballast_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 1400,
    spillRimY: 0.9,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'striped_aerostat_ballast_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.9, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'striped_silk_main_envelope',
    kind: 'balloon_envelope',
    material: 'silk',
    color: 0xe6d3b3,
    anchors: Object.freeze([
      Object.freeze([0.0, 5.6, -9.6]),
      Object.freeze([0.0, 5.6, 9.6]),
      Object.freeze([-3.2, 8.2, 0.0]),
      Object.freeze([3.2, 8.2, 0.0]),
    ]),
    thicknessM: 0.022,
    windResponse: 0.48,
  }),
  Object.freeze({
    id: 'striped_silk_crimson_gore',
    kind: 'balloon_stripe',
    material: 'silk',
    color: 0xa6322d,
    anchors: Object.freeze([
      Object.freeze([0.0, 6.2, -9.2]),
      Object.freeze([0.0, 10.8, 0.0]),
      Object.freeze([0.0, 6.2, 9.2]),
    ]),
    thicknessM: 0.022,
    windResponse: 0.50,
  }),
  Object.freeze({
    id: 'striped_silk_dorsal_fin',
    kind: 'fin_sail',
    material: 'silk',
    color: 0xa6322d,
    anchors: Object.freeze([
      Object.freeze([0.0, 8.6, 5.2]),
      Object.freeze([0.0, 11.4, 8.4]),
      Object.freeze([0.0, 6.6, 9.4]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.74,
  }),
  Object.freeze({
    id: 'striped_silk_stern_pennant',
    kind: 'pennant',
    material: 'silk',
    color: 0xd9a743,
    anchors: Object.freeze([
      Object.freeze([0.0, 11.4, 8.4]),
      Object.freeze([0.0, 11.2, 10.2]),
    ]),
    thicknessM: 0.012,
    windResponse: 0.90,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'rig_suspend_port_fore',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-1.6, 3.0, -4.4]),
      Object.freeze([-2.8, 7.6, -3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_suspend_stbd_fore',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([1.6, 3.0, -4.4]),
      Object.freeze([2.8, 7.6, -3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_suspend_port_aft',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-1.6, 3.0, 4.4]),
      Object.freeze([-2.8, 7.6, 3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_suspend_stbd_aft',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([1.6, 3.0, 4.4]),
      Object.freeze([2.8, 7.6, 3.2]),
    ]),
  }),
  Object.freeze({
    id: 'rig_bow_mooring_stay',
    material: 'silk',
    radiusM: 0.020,
    points: Object.freeze([
      Object.freeze([0.0, 2.2, -9.2]),
      Object.freeze([0.0, 5.6, -9.6]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_silk_aero_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: -2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: -2.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: -1.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_silk_aero_door_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.5, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.5, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.5, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_silk_aero_ballast',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 2.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 2.4 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 1.6 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_silk_aero_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0.5, z: 0.5 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.65, z: 0.5 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.5, z: 0.5 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_silk_aero_helm', kind: 'helm', socket: 'sock_silk_aero_helm', at: Object.freeze([0.0, 1.5, -3.2]) }),
    Object.freeze({ id: 'port_silk_aero_door_port', kind: 'door', socket: 'sock_silk_aero_door_port', at: Object.freeze([-1.45, 1.4, 0.0]) }),
    Object.freeze({ id: 'port_silk_aero_ballast', kind: 'control', socket: 'sock_silk_aero_ballast', at: Object.freeze([0.0, 1.4, 2.4]) }),
    Object.freeze({ id: 'port_silk_aero_bench', kind: 'seat', socket: 'sock_silk_aero_bench', at: Object.freeze([1.1, 0.9, 0.5]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.2, 4.0, 10.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'gondola_rib', kind: 'wall', at: Object.freeze([0, 0.5, 0]), yaw: 0, sizeM: Object.freeze([0.16, 2.2, 4.0]), options: Object.freeze(['silk_rib']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'gondola_salon', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.4, hz: 4.0, floorY: 0.5, ceiling: 2.35 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'salon_center', kind: 'room', at: Object.freeze([0, 0.5, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'gondola_rib', roomId: 'gondola_salon' }),
      ]),
    }),
    Object.freeze({ id: 'silk_rib', kind: 'wall', material: 'timber' }),
  ]),
});

function buildAerostatSegment(segName, options = {}, offset = [0, 0, 0]) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, { voxelSizeMeters: VS });
  const oakDark = paint('timber', 0x52341f);
  const spruce = paint('timber', 0xa68252);
  const iron = paint('metal', 0x3b424a);
  const brass = paint('metal', 0xdcb452);
  const silkCream = paint('silk', 0xe6d3b3);
  const silkRed = paint('silk', 0xa6322d);

  const cx = Math.floor(SEG_X / 2);

  // Longitudinal keel truss running full 10m segment (20m total)
  for (let z = 0; z < SEG_Z; z++) {
    const endTaper = segName === 'fore' ? Math.max(0, 1 - z / 38) : Math.max(0, 1 - (SEG_Z - 1 - z) / 38);
    const halfW = Math.max(3, Math.round(24 - endTaper * 19));
    // Lower keel rail & upper suspension spine
    g.box(cx - 2, 4, z, cx + 2, 6, z, oakDark, 1);
    g.box(cx - 1, 86, z, cx + 1, 89, z, spruce, 1);
    if (z % 16 === 0) {
      g.box(cx - halfW, 7, z, cx + halfW, 8, z, brass, 'forged_metal');
      g.box(cx - halfW, 8, z, cx - halfW + 1, 46, z, oakDark, 1);
      g.box(cx + halfW - 1, 8, z, cx + halfW, 46, z, oakDark, 1);
    }

    // Hollow walkable gondola deck & cabin walls on inner 60% of each segment
    const inGondola = segName === 'fore' ? z >= 60 : z <= SEG_Z - 60;
    if (inGondola) {
      const gh = 22;
      g.box(cx - gh, 8, z, cx + gh, 9, z, spruce, 1);
      g.box(cx - gh, 10, z, cx - gh + 1, 46, z, silkCream, 1);
      g.box(cx + gh - 1, 10, z, cx + gh, 46, z, silkCream, 1);
      // Crimson silk decorative band along gondola side
      g.box(cx - gh, 22, z, cx - gh, 26, z, silkRed, 1);
      g.box(cx + gh, 22, z, cx + gh, 26, z, silkRed, 1);
      // Overhead cabin roof rail leaving >= 2.35m interior headroom (y = 10..48 -> 2.375m)
      g.box(cx - gh, 47, z, cx + gh, 48, z, oakDark, 1);
      if (z % 12 === 0) {
        g.box(cx - gh - 1, 16, z, cx + gh + 1, 17, z, brass, 'forged_metal');
      }
    }
  }

  // Segment-specific fittings
  if (segName === 'fore') {
    g.box(cx - 4, 10, 4, cx + 4, 18, 14, brass, 'forged_metal'); // nose mooring cap
    g.box(cx - 3, 14, 72, cx + 3, 24, 78, iron, 'forged_metal'); // helm binnacle pedestal
  } else {
    // Aft rudder mount & ballast winch drum
    g.box(cx - 2, 10, 34, cx + 2, 22, 42, iron, 'forged_metal');
    g.box(cx - 6, 12, 36, cx + 6, 16, 40, brass, 'forged_metal');
    g.box(cx - 2, 50, SEG_Z - 12, cx + 2, 86, SEG_Z - 6, oakDark, 1);
  }

  options?.inspectGrid?.(g, segName, offset);
  const handle = buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    materialKey: 'timber',
    groundOffsetY: 0,
    lodLevel: options.lodLevel ?? 0,
  });
  return handle;
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const options = idOrCtx && typeof idOrCtx === 'object' ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const segDepthM = SEG_Z * VS; // 10.0m
  const foreHandle = buildAerostatSegment('fore', options, [0, 0, -segDepthM * 0.5]);
  const aftHandle = buildAerostatSegment('aft', options, [0, 0, segDepthM * 0.5]);

  const halfLenM = segDepthM;   // 10.0m -> total 20.0m
  const halfWidthM = (SEG_X * VS) * 0.5;
  const maxHeightM = SEG_Y * VS;

  const placedSegments = [
    { name: 'fore', position: [0, 0, -segDepthM * 0.5], handle: foreHandle },
    { name: 'aft', position: [0, 0, segDepthM * 0.5], handle: aftHandle },
  ];

  const children = [];
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let drawCalls = 0;
  let solidVoxels = 0;

  for (const seg of placedSegments) {
    const obj = seg.handle.object3D;
    const node = {
      isObject3D: true,
      type: 'Group',
      name: seg.name,
      position: seg.position,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      bounds: obj.bounds,
      buffers: obj.buffers,
      children: obj.children || [],
      stats: seg.handle.stats,
    };
    children.push(node);
    const st = seg.handle.stats || {};
    vertexCount += st.vertexCount || 0;
    triangleCount += st.triangleCount || 0;
    quadCount += st.quadCount || 0;
    drawCalls += st.drawCalls || 0;
    solidVoxels += st.solidVoxels || 0;
  }

  const bounds = {
    min: { x: -halfWidthM, y: 0, z: -halfLenM },
    max: { x: halfWidthM, y: maxHeightM, z: halfLenM },
  };

  const stats = {
    vertexCount,
    triangleCount,
    quadCount,
    drawCalls,
    solidVoxels,
    voxelSizeMeters: VS,
  };

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds,
    children,
    stats,
    userData: { entryId, tier: 'V-AIR', dryHull: true },
    disposed: false,
    dispose() {
      this.disposed = true;
      for (const seg of placedSegments) seg.handle.dispose?.();
    },
  };

  return {
    assetId: entryId,
    entryId,
    spec,
    object3D,
    bounds,
    stats,
    kineticParts,
    fluidContainers,
    clothParts,
    riggingLines,
    windPropulsion,
    interactionSockets,
    atomicSpec,
    roomKit,
    groundOffsetY: 0,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
      object3D.dispose();
    },
  };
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
