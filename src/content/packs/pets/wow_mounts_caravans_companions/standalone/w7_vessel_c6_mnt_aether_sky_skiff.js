/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/standalone/w7_vessel_c6_mnt_aether_sky_skiff.js
 * Phase 2 Unlocked Vessel (V-AIR): `c6_mnt_aether_sky_skiff` (以太天舟 / Aether Sky Skiff).
 * Segmented 2-node planked timber & brass sky skiff assembly at VS = 0.0625m (zero `three` imports):
 * L = 18.0m (target 12-36m), walkable cabin/gondola headroom = 2.35m (>= 2.2m).
 * 100% dry hollow hull with `fluidContainers`, pure-data XPBD aether sails/envelope `clothParts`
 * and `riggingLines`, physical `windPropulsion`, `roomKit`, `interactionSockets`, and v1 `atomicSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mnt_aether_sky_skiff';

const VS = 0.0625;
const SEG_X = 76;  // 4.75m
const SEG_Y = 96;  // 6.00m
const SEG_Z = 144; // 9.00m x 2 = 18.00m total length

export const spec = Object.freeze({
  id: entryId,
  name: '以太天舟',
  nameZh: '以太天舟',
  nameEn: 'Aether Sky Skiff',
  category: 'airship',
  tier: 'V-AIR',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dryHull: true,
  headroomM: 2.35,
  nominalLengthM: 18.0,
  nominalWidthM: 4.75,
  nominalHeightM: 10.6,
  segments: Object.freeze(['fore', 'aft']),
  tags: Object.freeze(['airship', 'skiff', 'aether', 'wind', 'dry_hull']),
});

export const windPropulsion = Object.freeze({
  sailAreaM2: 210,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.72,
  rudderTorqueNm: 52000,
  maxHullSpeedMps: 15.5,
  draftM: 0.0,
  displacementTons: 6.2,
  propulsionMode: 'aether_sail_hybrid',
});

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'aether_stern_rudder', node: 'aether_stern_rudder', kind: 'rudder', axis: 'y', pivot: Object.freeze([0, 2.8, 8.6]) }),
  Object.freeze({ id: 'aether_capstan_winch', node: 'aether_capstan_winch', kind: 'winch', axis: 'y', pivot: Object.freeze([0, 2.2, -1.8]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'aether_skiff_dry_bilge',
    closedShell: true,
    initialMass: 0,
    capacityL: 1600,
    spillRimY: 1.4,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'aether_skiff_bilge_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.4, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'aether_mainsail',
    kind: 'square_sail',
    material: 'silk',
    color: 0xd9ecff,
    anchors: Object.freeze([
      Object.freeze([-3.2, 8.8, -1.5]),
      Object.freeze([3.2, 8.8, -1.5]),
      Object.freeze([-3.4, 3.8, -1.5]),
      Object.freeze([3.4, 3.8, -1.5]),
    ]),
    thicknessM: 0.018,
    windResponse: 0.80,
  }),
  Object.freeze({
    id: 'aether_port_wing_sail',
    kind: 'fin_sail',
    material: 'silk',
    color: 0x7cb8e8,
    anchors: Object.freeze([
      Object.freeze([-2.2, 3.2, -4.0]),
      Object.freeze([-5.8, 3.8, 2.0]),
      Object.freeze([-2.2, 3.0, 5.2]),
    ]),
    thicknessM: 0.016,
    windResponse: 0.72,
  }),
  Object.freeze({
    id: 'aether_stbd_wing_sail',
    kind: 'fin_sail',
    material: 'silk',
    color: 0x7cb8e8,
    anchors: Object.freeze([
      Object.freeze([2.2, 3.2, -4.0]),
      Object.freeze([5.8, 3.8, 2.0]),
      Object.freeze([2.2, 3.0, 5.2]),
    ]),
    thicknessM: 0.016,
    windResponse: 0.72,
  }),
  Object.freeze({
    id: 'aether_stern_pennant',
    kind: 'pennant',
    material: 'silk',
    color: 0xe6b94c,
    anchors: Object.freeze([
      Object.freeze([0.0, 9.6, -1.5]),
      Object.freeze([0.0, 9.4, 1.8]),
    ]),
    thicknessM: 0.012,
    windResponse: 0.92,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({
    id: 'rig_aether_forestay',
    material: 'silk',
    radiusM: 0.020,
    points: Object.freeze([
      Object.freeze([0.0, 2.6, -8.4]),
      Object.freeze([0.0, 9.2, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_aether_backstay',
    material: 'silk',
    radiusM: 0.020,
    points: Object.freeze([
      Object.freeze([0.0, 3.0, 8.2]),
      Object.freeze([0.0, 9.2, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_aether_shroud_port',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-2.2, 2.8, -1.5]),
      Object.freeze([-0.3, 8.8, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_aether_shroud_stbd',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([2.2, 2.8, -1.5]),
      Object.freeze([0.3, 8.8, -1.5]),
    ]),
  }),
  Object.freeze({
    id: 'rig_aether_wing_brace_port',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([-2.2, 3.2, -1.5]),
      Object.freeze([-5.8, 3.8, 2.0]),
    ]),
  }),
  Object.freeze({
    id: 'rig_aether_wing_brace_stbd',
    material: 'silk',
    radiusM: 0.018,
    points: Object.freeze([
      Object.freeze([2.2, 3.2, -1.5]),
      Object.freeze([5.8, 3.8, 2.0]),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_skiff_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 4.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 4.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 3.6 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_skiff_cargo_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: -2.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: -3.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: -1.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_skiff_capstan',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 1.5, z: -1.8 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 1.5, z: -1.8 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3, y: 1.5, z: -1.8 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_skiff_door_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 1.5, z: 0.8 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 1.5, z: 0.8 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 1.5, z: 0.8 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_skiff_helm', kind: 'helm', socket: 'sock_skiff_helm', at: Object.freeze([0.0, 2.5, 5.2]) }),
    Object.freeze({
      id: 'port_skiff_cargo_chest',
      kind: 'storage',
      socket: 'sock_skiff_cargo_chest',
      at: Object.freeze([0.0, 2.0, -3.4]),
      accepts: Object.freeze(['supply', 'cargo', 'aether_crystal']),
      slots: 8,
    }),
    Object.freeze({ id: 'port_skiff_capstan', kind: 'control', socket: 'sock_skiff_capstan', at: Object.freeze([0.0, 2.2, -1.8]) }),
    Object.freeze({ id: 'port_skiff_door_port', kind: 'door', socket: 'sock_skiff_door_port', at: Object.freeze([-1.55, 2.4, 0.8]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.4, 4.4, 12.0]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'cabin_rib', kind: 'wall', at: Object.freeze([0, 1.5, 0]), yaw: 0, sizeM: Object.freeze([0.16, 2.2, 4.0]), options: Object.freeze(['oak_rib']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'skiff_gondola', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 1.5, hz: 4.2, floorY: 1.5, ceiling: 2.35 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'skiff_center', kind: 'room', at: Object.freeze([0, 1.5, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'cabin_rib', roomId: 'skiff_gondola' }),
      ]),
    }),
    Object.freeze({ id: 'oak_rib', kind: 'wall', material: 'timber' }),
  ]),
});

function buildSkiffSegment(segName, options = {}, offset = [0, 0, 0]) {
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, { voxelSizeMeters: VS });
  const oakDark = paint('timber', 0x4b301d);
  const oakDeck = paint('timber', 0x9c7448);
  const brass = paint('metal', 0xd6ad4b);
  const iron = paint('metal', 0x3b424a);
  const aetherCrystal = paint('glaze', 0x6cd4ff);

  const cx = Math.floor(SEG_X / 2);

  for (let z = 0; z < SEG_Z; z++) {
    const endTaper = segName === 'fore' ? Math.max(0, 1 - z / 52) : Math.max(0, 1 - (SEG_Z - 1 - z) / 48);
    const halfW = Math.max(4, Math.round(32 - endTaper * 26));
    // Planked keel & dry hollow boat hull (y = 0..22)
    g.box(cx - halfW, 0, z, cx + halfW, 3, z, oakDark, 1);
    for (let y = 4; y <= 22; y++) {
      const col = y === 14 || y === 15 ? brass : oakDark;
      g.box(cx - halfW, y, z, cx - halfW + 2, y, z, col, y === 14 || y === 15 ? 'forged_metal' : 1);
      g.box(cx + halfW - 2, y, z, cx + halfW, y, z, col, y === 14 || y === 15 ? 'forged_metal' : 1);
    }
    // Walkable planked oak deck (y = 23..24 -> 1.50m)
    g.box(cx - halfW, 23, z, cx + halfW, 24, z, oakDeck, 1);
    // Gunwale rails
    g.box(cx - halfW, 25, z, cx - halfW + 1, 30, z, z % 14 === 0 ? brass : oakDark, z % 14 === 0 ? 'forged_metal' : 1);
    g.box(cx + halfW - 1, 25, z, cx + halfW, 30, z, z % 14 === 0 ? brass : oakDark, z % 14 === 0 ? 'forged_metal' : 1);
  }

  if (segName === 'fore') {
    // Glowing aether prow core & central mast base
    g.box(cx - 4, 8, 6, cx + 4, 20, 18, brass, 'forged_metal');
    g.box(cx - 2, 11, 8, cx + 2, 17, 16, aetherCrystal, 'emissive_glass');
    // Main mast rising cleanly (rigged with XPBD sails in clothParts)
    g.box(cx - 2, 25, 118, cx + 2, 92, 122, oakDark, 1);
    g.box(cx - 26, 84, 119, cx + 26, 87, 121, oakDeck, 1); // upper yardarm
    // Capstan winch & cargo chest
    g.box(cx - 4, 25, 108, cx + 4, 34, 114, iron, 'forged_metal');
    g.box(cx - 8, 25, 82, cx + 8, 32, 94, oakDark, 1);
  } else {
    // Walkable aft cabin shelter with >= 2.35m headroom (y = 25..64 -> 2.43m)
    const ch = 22;
    g.box(cx - ch, 25, 24, cx + ch, 63, 76, oakDark, 1);
    g.clearBox(cx - ch + 2, 25, 26, cx + ch - 2, 62, 74);
    g.box(cx - ch - 1, 64, 22, cx + ch + 1, 66, 78, brass, 'forged_metal');
    // Aft helm binnacle & stern rudder post
    g.box(cx - 3, 25, 78, cx + 3, 38, 86, brass, 'forged_metal');
    g.box(cx - 2, 12, SEG_Z - 10, cx + 2, 54, SEG_Z - 4, iron, 'forged_metal');
    // Twin aft aether stabilizer crystal pods
    for (const side of [-1, 1]) {
      const px = cx + side * 26;
      g.box(px - 3, 18, 96, px + 3, 28, 128, brass, 'forged_metal');
      g.box(px - 1, 20, 124, px + 1, 26, 129, aetherCrystal, 'emissive_glass');
    }
  }

  options?.inspectGrid?.(g, segName, offset);
  return buildCraftAssetHandle(`${entryId}_${segName}`, g, {
    materialKey: 'timber',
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
  const segDepthM = SEG_Z * VS; // 9.0m
  const foreHandle = buildSkiffSegment('fore', options, [0, 0, -segDepthM * 0.5]);
  const aftHandle = buildSkiffSegment('aft', options, [0, 0, segDepthM * 0.5]);

  const halfLenM = segDepthM;   // 9.0m -> total 18.0m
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
    windPropulsion,
    kineticParts,
    fluidContainers,
    clothParts,
    riggingLines,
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
