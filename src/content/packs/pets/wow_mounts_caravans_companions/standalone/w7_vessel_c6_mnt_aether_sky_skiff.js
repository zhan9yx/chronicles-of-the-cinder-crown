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
  Object.freeze({ id: 'aether_stern_rudder', node: 'aether_stern_rudder', kind: 'rudder', mode: 'actuator', travel: 'rotate', amplitude: 0.6109, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0.0313, 2.0938, 8.75]) }),
  Object.freeze({ id: 'aether_capstan_winch', node: 'aether_capstan_winch', kind: 'winch', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([0.0313, 1.875, -2.0313]) }),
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
  const g = new VoxelCraftGrid(SEG_X, SEG_Y, SEG_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'forged_metal', 'emissive_glass'],
  });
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
    // Cargo chest stays static; capstan winch drum moves into aether_capstan_winch pivoted child sub-grid.
    g.box(cx - 8, 25, 82, cx + 8, 32, 94, oakDark, 1);
  } else {
    // Walkable aft cabin shelter with >= 2.35m headroom (y = 25..64 -> 2.43m)
    const ch = 22;
    g.box(cx - ch, 25, 24, cx + ch, 63, 76, oakDark, 1);
    g.clearBox(cx - ch + 2, 25, 26, cx + ch - 2, 62, 74);
    g.box(cx - ch - 1, 64, 22, cx + ch + 1, 66, 78, brass, 'forged_metal');
    // Aft helm binnacle (stern rudder blade moves into aether_stern_rudder pivoted child sub-grid)
    g.box(cx - 3, 25, 78, cx + 3, 38, 86, brass, 'forged_metal');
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

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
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
  const lodLevel = options.lodLevel ?? 0;
  const cx = Math.floor(SEG_X / 2);
  const iron = paint('metal', 0x3b424a);
  const brass = paint('metal', 0xd6ad4b);

  const rudSub = new VoxelCraftGrid(5, 43, 7, { voxelSizeMeters: VS, materialKeys: ['forged_metal'] });
  rudSub.box(0, 0, 0, 4, 42, 6, iron, 'forged_metal');

  const winchSub = new VoxelCraftGrid(9, 10, 7, { voxelSizeMeters: VS, materialKeys: ['forged_metal'] });
  winchSub.box(0, 0, 0, 8, 9, 6, iron, 'forged_metal');
  winchSub.box(0, 7, 1, 8, 9, 5, brass, 'forged_metal');

  const foreOffZ = -segDepthM;
  const aftOffZ = 0;
  const partSpecs = [
    { id: 'aether_stern_rudder', node: 'aether_stern_rudder', kind: 'rudder', axis: [0, 1, 0], amplitude: 0.6109, offZ: aftOffZ, originCell: [cx - 2, 12, SEG_Z - 10], pivotCell: [cx + 0.5, 33.5, SEG_Z - 4.0], sub: rudSub },
    { id: 'aether_capstan_winch', node: 'aether_capstan_winch', kind: 'winch', axis: [0, 1, 0], amplitude: 6.2832, offZ: foreOffZ, originCell: [cx - 4, 25, 108], pivotCell: [cx + 0.5, 30.0, 111.5], sub: winchSub },
  ];
  const subHandles = [];
  const resolvedKineticParts = [];
  for (const p of partSpecs) {
    const sb = measureOcc(p.sub);
    const pivot = [
      +((p.pivotCell[0] - cx) * VS).toFixed(4),
      +(p.pivotCell[1] * VS).toFixed(4),
      +(p.pivotCell[2] * VS + p.offZ).toFixed(4),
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
    vertexCount += subHandle.stats?.vertexCount || 0;
    triangleCount += subHandle.stats?.triangleCount || 0;
    quadCount += subHandle.stats?.quadCount || 0;
    drawCalls += subHandle.stats?.drawCalls || 0;
    solidVoxels += subHandle.stats?.solidVoxels || 0;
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
  stats.vertexCount = vertexCount;
  stats.triangleCount = triangleCount;
  stats.quadCount = quadCount;
  stats.drawCalls = drawCalls;
  stats.solidVoxels = solidVoxels;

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
      for (const sh of subHandles) sh.dispose?.();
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
    kineticParts: Object.freeze(resolvedKineticParts),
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c6_mnt_aether_sky_skiff', 'sky_airship_transit'); }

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
