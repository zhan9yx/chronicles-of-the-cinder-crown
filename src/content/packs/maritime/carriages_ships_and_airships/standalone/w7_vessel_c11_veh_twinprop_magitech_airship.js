/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_twinprop_magitech_airship.js
 * Phase 2 Unlocked Vessel (V-AIR): `c11_veh_twinprop_magitech_airship` (双桨魔导飞艇 / Twin-Prop Magitech Airship).
 * Segmented 2-node keel & walkable armored bridge assembly at VS = 0.0625m (zero `three` imports):
 * L = 24.0m (target 12-36m), walkable gondola bridge headroom = 2.40m (>= 2.2m).
 * Twin lateral propeller `kineticParts`, 100% dry hollow hull with `fluidContainers`, pure-data XPBD
 * envelope/fin `clothParts` and `riggingLines`, physical `windPropulsion`, `roomKit`, `interactionSockets`,
 * and strict v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_twinprop_magitech_airship';

const VS = 0.0625;
const SEG_X = 80;  // 5.00m
const SEG_Y = 104; // 6.50m
const SEG_Z = 192; // 12.00m x 2 = 24.00m total length

export const spec = Object.freeze({
  id: entryId,
  name: '双桨魔导飞艇',
  nameZh: '双桨魔导飞艇',
  nameEn: 'Twin-Prop Magitech Airship',
  category: 'airship',
  tier: 'V-AIR',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryHull: true,
  headroomM: 2.40,
  nominalLengthM: 24.0,
  nominalWidthM: 5.0,
  nominalHeightM: 12.8,
  segments: Object.freeze(['bow', 'stern']),
  tags: Object.freeze(['airship', 'magitech', 'twinprop', 'wind', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 180,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.58,
  rudderTorqueNm: 64000,
  maxHullSpeedMps: 18.0,
  draftM: 0.0,
  displacementTons: 9.2,
  propulsionMode: 'twinprop_magitech_hybrid',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'port_magitech_propeller', node: 'port_magitech_propeller', kind: 'propeller', axis: 'z', pivot: Object.freeze([-2.8, 2.6, 1.5]) }),
  Object.freeze({ id: 'starboard_magitech_propeller', node: 'starboard_magitech_propeller', kind: 'propeller', axis: 'z', pivot: Object.freeze([2.8, 2.6, 1.5]) }),
  Object.freeze({ id: 'aft_magitech_rudder', node: 'aft_magitech_rudder', kind: 'rudder', axis: 'y', pivot: Object.freeze([0, 4.8, 11.2]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'magitech_airship_ballast_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 2000,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'magitech_airship_ballast_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.0, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'magitech_dirigible_envelope',
    kind: 'balloon_envelope',
    material: 'silk',
    color: 0x3b4d63,
    anchors: Object.freeze([
      Object.freeze([0.0, 6.0, -11.6]),
      Object.freeze([0.0, 6.0, 11.6]),
      Object.freeze([-3.8, 8.8, 0.0]),
      Object.freeze([3.8, 8.8, 0.0]),
    ]),
    thicknessM: 0.028,
    windResponse: 0.36,
  }),
  Object.freeze({
    id: 'magitech_port_fin',
    kind: 'fin_sail',
    material: 'silk',
    color: 0x2c6e8a,
    anchors: Object.freeze([
      Object.freeze([-2.2, 6.8, 7.2]),
      Object.freeze([-4.6, 6.8, 10.6]),
      Object.freeze([-1.8, 6.8, 11.4]),
    ]),
    thicknessM: 0.020,
    windResponse: 0.62,
  }),
  Object.freeze({
    id: 'magitech_stbd_fin',
    kind: 'fin_sail',
    material: 'silk',
    color: 0x2c6e8a,
    anchors: Object.freeze([
      Object.freeze([2.2, 6.8, 7.2]),
      Object.freeze([4.6, 6.8, 10.6]),
      Object.freeze([1.8, 6.8, 11.4]),
    ]),
    thicknessM: 0.020,
    windResponse: 0.62,
  }),
  Object.freeze({
    id: 'magitech_stern_ensign',
    kind: 'pennant',
    material: 'silk',
    color: 0xe3b34c,
    anchors: Object.freeze([
      Object.freeze([0.0, 11.2, 10.4]),
      Object.freeze([0.0, 11.0, 12.6]),
    ]),
    thicknessM: 0.012,
    windResponse: 0.92,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'rig_magitech_port_fore',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([-2.0, 3.2, -5.8]),
      Object.freeze([-3.4, 8.2, -4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_stbd_fore',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([2.0, 3.2, -5.8]),
      Object.freeze([3.4, 8.2, -4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_port_aft',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([-2.0, 3.2, 5.8]),
      Object.freeze([-3.4, 8.2, 4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_stbd_aft',
    material: 'iron',
    radiusM: 0.022,
    points: Object.freeze([
      Object.freeze([2.0, 3.2, 5.8]),
      Object.freeze([3.4, 8.2, 4.4]),
    ]),
  }),
  Object.freeze({
    id: 'rig_magitech_bow_brace',
    material: 'iron',
    radiusM: 0.024,
    points: Object.freeze([
      Object.freeze([0.0, 2.4, -11.2]),
      Object.freeze([0.0, 6.0, -11.6]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_magitech_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: -3.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: -3.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: -2.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_magitech_core_console',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 2.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 1.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_magitech_door_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.3, y: 0.55, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.7, y: 0.55, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0.55, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_magitech_nav_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0.55, z: -1.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.70, z: -1.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 0.55, z: -1.0 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_magitech_helm', kind: 'helm', socket: 'sock_magitech_helm', at: Object.freeze([0.0, 1.55, -4.2]) }),
    Object.freeze({ id: 'port_magitech_core_console', kind: 'control', socket: 'sock_magitech_core_console', at: Object.freeze([0.0, 1.45, 2.8]) }),
    Object.freeze({ id: 'port_magitech_door_port', kind: 'door', socket: 'sock_magitech_door_port', at: Object.freeze([-1.65, 1.50, 0.0]) }),
    Object.freeze({ id: 'port_magitech_nav_seat', kind: 'seat', socket: 'sock_magitech_nav_seat', at: Object.freeze([1.25, 0.95, -1.0]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.8, 4.2, 12.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'bridge_bulkhead', kind: 'wall', at: Object.freeze([0, 0.55, 0]), yaw: 0, sizeM: Object.freeze([0.18, 2.3, 4.8]), options: Object.freeze(['brass_bulkhead']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'gondola_bridge', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.65, hz: 4.8, floorY: 0.55, ceiling: 2.40 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'bridge_center', kind: 'room', at: Object.freeze([0, 0.55, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'bridge_bulkhead', roomId: 'gondola_bridge' }),
      ]),
    }),
    Object.freeze({ id: 'brass_bulkhead', kind: 'wall', material: 'timber' }),
  ]),
});

function buildAirshipSegment(segName, options = {}, offset = [0, 0, 0]) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, { voxelSizeMeters: VS });
  const ironDark = paint('metal', 0x2d333b);
  const ironMid = paint('metal', 0x454e58);
  const brass = paint('metal', 0xd6ad4b);
  const oakDeck = paint('timber', 0x6e4b2e);
  const manaGlow = paint('glaze', 0x52c4e8);

  const cx = Math.floor(SEG_X / 2);

  for (let z = 0; z < SEG_Z; z++) {
    const endTaper = segName === 'bow' ? Math.max(0, 1 - z / 44) : Math.max(0, 1 - (SEG_Z - 1 - z) / 44);
    const halfW = Math.max(4, Math.round(28 - endTaper * 22));
    // Armored keel spine & dorsal envelope cradle
    g.box(cx - 3, 4, z, cx + 3, 7, z, ironDark, 'forged_metal');
    g.box(cx - 2, 92, z, cx + 2, 96, z, ironMid, 'forged_metal');
    if (z % 20 === 0) {
      g.box(cx - halfW, 7, z, cx + halfW, 9, z, brass, 'forged_metal');
      g.box(cx - halfW, 9, z, cx - halfW + 1, 50, z, ironDark, 'forged_metal');
      g.box(cx + halfW - 1, 9, z, cx + halfW, 50, z, ironDark, 'forged_metal');
    }

    // Hollow walkable bridge / engine gondola on inner 65% of each segment
    const inGondola = segName === 'bow' ? z >= 64 : z <= SEG_Z - 64;
    if (inGondola) {
      const gh = 26;
      g.box(cx - gh, 8, z, cx + gh, 9, z, oakDeck, 1);
      g.box(cx - gh, 10, z, cx - gh + 1, 49, z, ironMid, 'forged_metal');
      g.box(cx + gh - 1, 10, z, cx + gh, 49, z, ironMid, 'forged_metal');
      // Brass armor trim & mana conduit strip
      g.box(cx - gh, 24, z, cx - gh, 26, z, brass, 'forged_metal');
      g.box(cx + gh, 24, z, cx + gh, 26, z, brass, 'forged_metal');
      // Overhead bridge roof leaving >= 2.40m clear headroom (y = 10..50 -> 2.5m)
      g.box(cx - gh, 50, z, cx + gh, 52, z, ironDark, 'forged_metal');
    }
  }

  if (segName === 'bow') {
    g.box(cx - 5, 10, 4, cx + 5, 22, 16, brass, 'forged_metal'); // armored ram nose cap
    g.box(cx - 4, 14, 84, cx + 4, 26, 92, brass, 'forged_metal'); // helm console
    g.box(cx - 2, 22, 86, cx + 2, 24, 90, manaGlow, 'emissive_glass');
  } else {
    // Twin lateral magitech propeller outriggers & housings (port & starboard)
    for (const side of [-1, 1]) {
      const px = cx + side * 34;
      g.box(Math.min(cx, px), 36, 18, Math.max(cx, px), 40, 26, ironDark, 'forged_metal');
      g.box(px - 3, 33, 12, px + 3, 43, 34, brass, 'forged_metal');
      // Nacelle glowing intake ring
      g.box(px - 2, 35, 11, px + 2, 41, 11, manaGlow, 'emissive_glass');
      // Hub & cross blades
      g.box(px - 1, 37, 35, px + 1, 39, 39, ironMid, 'forged_metal');
      g.box(px - 12, 37, 37, px + 12, 39, 38, ironDark, 'forged_metal');
      g.box(px - 1, 26, 37, px + 1, 50, 38, ironDark, 'forged_metal');
    }
    // Aft magitech core pedestal & rudder spar
    g.box(cx - 5, 10, 38, cx + 5, 28, 52, ironDark, 'forged_metal');
    g.box(cx - 3, 14, 42, cx + 3, 24, 48, manaGlow, 'emissive_glass');
    g.box(cx - 2, 54, SEG_Z - 14, cx + 2, 92, SEG_Z - 8, ironMid, 'forged_metal');
  }

  options?.inspectGrid?.(g, segName, offset);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    materialKey: 'forged_metal',
    groundOffsetY: 0,
    lodLevel: options.lodLevel ?? 0,
  });
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const options =
    idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)
      ? idOrCtx
      : maybeCtx && typeof maybeCtx === 'object'
        ? maybeCtx
        : {};
  const segDepthM = SEG_Z * VS; // 12.0m
  const bowHandle = buildAirshipSegment('bow', options, [0, 0, -segDepthM * 0.5]);
  const sternHandle = buildAirshipSegment('stern', options, [0, 0, segDepthM * 0.5]);

  const halfLenM = segDepthM;   // 12.0m -> total 24.0m
  const halfWidthM = (SEG_X * VS) * 0.5;
  const maxHeightM = SEG_Y * VS;

  const placedSegments = [
    { name: 'bow', position: [0, 0, -segDepthM * 0.5], handle: bowHandle },
    { name: 'stern', position: [0, 0, segDepthM * 0.5], handle: sternHandle },
  ];

  const children = [];
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let drawCalls = 0;
  let solidVoxels = 0;

  for (const seg of placedSegments) {
    const obj = seg.handle.object3D;
    children.push({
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
    });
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
