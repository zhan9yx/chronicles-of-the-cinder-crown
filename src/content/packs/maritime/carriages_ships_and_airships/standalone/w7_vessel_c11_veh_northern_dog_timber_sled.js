/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_northern_dog_timber_sled.js
 * Wave S2W7-P2-01 (Seat 4): Northern Dog Timber Sled (V-LAND, real-world scale L=4.75m, W=2.0m).
 * Curved ash/oak ski runners with forged-iron shoeing, slatted dry cargo bed, driver push-arch,
 * pure-data XPBD cargo cover in clothParts + tow traces in riggingLines, runner/harness kineticParts,
 * strict atomicSpec v1, interactionSockets, fluidContainers, and roomKit.
 */

import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_veh_northern_dog_timber_sled';

const VS = 0.0625;
const DIM_X = 40; // 2.50m grid width (actual sled W = 2.00m)
const DIM_Y = 32; // 2.00m grid height (driver push-arch ~1.3125m)
const DIM_Z = 88; // 5.50m grid length (actual sled L = 4.75m)
const CX = 20;
const CZ = 44;

const BED_TOP_Y = 0.375; // voxel y=6

export const spec = Object.freeze({
  id: entryId,
  name: '北方犬拉原木雪橇',
  nameEn: 'Northern Dog Timber Sled',
  category: 'vehicle',
  subCategory: 'land_sled',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 5,
  heightM: 1.3125,
  hullLengthM: 4.75,
  beamWidthM: 2.0,
  cruiseSpeedMps: 5.4,
  propulsionRigType: 'sled_team',
  actionId: 'drive_northern_timber_sled',
  palette: Object.freeze({
    ashDark: 0x452d1d,
    ashMid: 0x6b472d,
    ashLight: 0x8f6340,
    ironShoe: 0x333942,
    ironDark: 0x22262c,
    brass: 0xc99636,
    hideCover: 0x695a46,
    rope: 0xb5955a,
  }),
  tags: Object.freeze(['c11', 'vehicle', 'sled', 'timber', 'dry_bed', 'w7_p2']),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'northern_sled_dry_bed',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: 0.75,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'sled_bed_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.75, z: -0.125 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.55,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'sled_cargo_cover_tarp',
    kind: 'xpbd_cargo_cover',
    material: 'fabric',
    colorHex: 0x695a46,
    widthM: 1.75,
    lengthM: 2.8,
    thicknessM: 0.014,
    anchorCornersLocal: Object.freeze([
      Object.freeze([-0.875, 0.875, -1.5]),
      Object.freeze([0.875, 0.875, -1.5]),
      Object.freeze([-0.875, 0.875, 1.3]),
      Object.freeze([0.875, 0.875, 1.3]),
    ]),
    stiffness: 0.84,
    damping: 0.16,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'tow_trace_port', material: 'rope', from: Object.freeze([-0.75, 0.4375, 1.875]), to: Object.freeze([-0.45, 0.375, 2.375]), radiusM: 0.016 }),
  Object.freeze({ id: 'tow_trace_stbd', material: 'rope', from: Object.freeze([0.75, 0.4375, 1.875]), to: Object.freeze([0.45, 0.375, 2.375]), radiusM: 0.016 }),
  Object.freeze({ id: 'tarp_tie_port', material: 'rope', from: Object.freeze([-0.875, 0.875, -0.1]), to: Object.freeze([-0.875, 0.375, -0.1]), radiusM: 0.01 }),
  Object.freeze({ id: 'tarp_tie_stbd', material: 'rope', from: Object.freeze([0.875, 0.875, -0.1]), to: Object.freeze([0.875, 0.375, -0.1]), radiusM: 0.01 }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'kp_sled_runner_l', kind: 'runner', mode: 'actuator', travel: 'slide', amplitude: 0.04, axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([-0.9063, 0.0938, 0]), travelM: 0.04 }),
  Object.freeze({ node: 'kp_sled_runner_r', kind: 'runner', mode: 'actuator', travel: 'slide', amplitude: 0.04, axis: Object.freeze([0, 0, 1]), pivot: Object.freeze([0.9063, 0.0938, 0]), travelM: 0.04 }),
  Object.freeze({ node: 'kp_harness_yoke', kind: 'hinge', mode: 'actuator', travel: 'rotate', amplitude: 0.3142, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0.0313, 0.4375, 2.1563]), rangeDeg: Object.freeze([-18, 18]) }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sled_driver_arch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: -2.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.65 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sled_cargo_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.35, y: 0, z: -0.125 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: BED_TOP_Y, z: -0.125 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.35, y: 0, z: -0.125 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sled_harness_yoke',
    part: 'kp_harness_yoke',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.65 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 2.1875 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.65 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'driver_helm', kind: 'helm', socket: 'sled_driver_arch', at: Object.freeze([0, 1.0625, -1.875]) }),
    Object.freeze({
      id: 'timber_bed_cargo',
      kind: 'cargo',
      socket: 'sled_cargo_port',
      at: Object.freeze([0, BED_TOP_Y, -0.125]),
      accepts: Object.freeze(['timber_bundle', 'crate', 'pelt_bale', 'supply_pack']),
      clearanceM: Object.freeze([1.5, 0.9, 2.6]),
    }),
    Object.freeze({
      id: 'harness_yoke_control',
      kind: 'control',
      socket: 'sled_harness_yoke',
      node: 'kp_harness_yoke',
      at: Object.freeze([0, 0.375, 2.1875]),
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2.0, 1.3125, 4.75]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0.375, -0.125]), yaw: 0, sizeM: Object.freeze([1, 0.8, 0.125]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'sled_bed', floorId: 0, kind: 'bed', x: 0, z: -0.125, hx: 0.85, hz: 1.4, floorY: 0.375, ceiling: 0.9375 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0.375, -0.125]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'sled_bed' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'iron' }),
  ]),
});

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
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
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
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  const b = handle.bounds;
  if (b?.min && b?.max) {
    b.min.x = +(b.min.x + dx).toFixed(4);
    b.min.y = +(b.min.y + dy).toFixed(4);
    b.min.z = +(b.min.z + dz).toFixed(4);
    b.max.x = +(b.max.x + dx).toFixed(4);
    b.max.y = +(b.max.y + dy).toFixed(4);
    b.max.z = +(b.max.z + dz).toFixed(4);
  }
}

function buildRunnerSubGrid(side, ashDark, ashMid, ironShoe) {
  const rx0 = side < 0 ? CX - 16 : CX + 13;
  const oy = 0;
  const oz = 6;
  const sub = new VoxelCraftGrid(3, 12, 76, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron'],
  });
  sub.box(0, 0, 0, 2, 0, 66, ironShoe, 'iron');
  sub.box(0, 1, 0, 2, 2, 66, ashMid, 'timber');
  for (let z = 73; z <= 81; z++) {
    const t = (z - 72) / 9;
    const yLift = Math.round(t * t * 9);
    sub.box(0, yLift, z - oz, 2, yLift, z - oz, ironShoe, 'iron');
    sub.box(0, yLift + 1, z - oz, 2, yLift + 2, z - oz, ashDark, 'timber');
  }
  return {
    node: side < 0 ? 'kp_sled_runner_l' : 'kp_sled_runner_r',
    kind: 'runner',
    travel: 'slide',
    amplitude: 0.04,
    axis: [0, 0, 1],
    sub,
    originCell: [rx0, oy, oz],
    pivotCell: [rx0 + 1.5, 1.5, 44.0],
    bounds: measureOcc(sub),
  };
}

function buildYokeSubGrid(brass) {
  const sub = new VoxelCraftGrid(17, 2, 3, {
    voxelSizeMeters: VS,
    materialKeys: ['brass'],
  });
  sub.box(0, 0, 0, 16, 1, 2, brass, 'brass');
  return {
    node: 'kp_harness_yoke',
    kind: 'hinge',
    travel: 'rotate',
    amplitude: 0.3142,
    axis: [1, 0, 0],
    rangeDeg: Object.freeze([-18, 18]),
    sub,
    originCell: [CX - 8, 6, 77],
    pivotCell: [CX + 0.5, 7.0, 78.5],
    bounds: measureOcc(sub),
  };
}

export function build(id = entryId, ctx = {}) {
  const options = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' ? id : entryId;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    centerX: CX,
    centerZ: CZ,
  });

  const ashDark = paint('timber', spec.palette.ashDark);
  const ashMid = paint('timber', spec.palette.ashMid);
  const ashLight = paint('timber', spec.palette.ashLight);
  const ironShoe = paint('metal', spec.palette.ironShoe);
  const ironDark = paint('metal', spec.palette.ironDark);
  const brass = paint('metal', spec.palette.brass);

  // 1. Stanchion posts stay in static grid; twin curved ski runners live in pivoted child sub-grids.
  for (const side of [-1, 1]) {
    const rx0 = side < 0 ? CX - 16 : CX + 13;
    const rx1 = rx0 + 2;
    for (let sz = 14; sz <= 66; sz += 13) {
      g.box(rx0, 3, sz, rx1, 5, sz + 1, ashDark, 'timber');
    }
  }

  // 2. Transverse cross-beams & slatted dry cargo bed (y = 5..6, top = 0.375m)
  for (let bz = 14; bz <= 66; bz += 13) {
    g.box(CX - 15, 4, bz, CX + 15, 5, bz + 1, ashDark, 'timber');
  }
  for (let px = -13; px <= 13; px += 4) {
    g.box(CX + px, 5, 16, CX + px + 2, 6, 68, ashLight, 'timber');
  }

  // 3. Low timber cargo cradle side rails & corner tie-down cleats (no baked tarp slab!)
  for (const sx of [CX - 15, CX + 14]) {
    for (let sz = 18; sz <= 66; sz += 12) {
      g.box(sx, 6, sz, sx + 1, 13, sz + 1, ashDark, 'timber');
    }
    g.box(sx, 12, 18, sx + 1, 13, 66, ashMid, 'timber');
    g.box(sx, 8, 18, sx + 1, 9, 66, ashMid, 'timber');
    g.box(sx, 13, 41, sx + 1, 14, 43, brass, 'brass');
  }

  // Rear standing driver footplate & curved push-arch handlebar (y = 6..20 -> 1.3125m)
  g.box(CX - 12, 5, 10, CX + 12, 6, 15, ashMid, 'timber');
  g.box(CX - 13, 6, 15, CX - 12, 18, 16, ashDark, 'timber');
  g.box(CX + 12, 6, 15, CX + 13, 18, 16, ashDark, 'timber');
  g.box(CX - 13, 19, 14, CX + 13, 20, 15, ashLight, 'timber');
  g.box(CX - 13, 19, 14, CX - 11, 20, 15, ironDark, 'iron');
  g.box(CX + 11, 19, 14, CX + 13, 20, 15, ironDark, 'iron');

  // Front angled brushbow (brass harness pull yoke lives in kp_harness_yoke child sub-grid)
  g.box(CX - 12, 7, 74, CX + 12, 8, 76, ironDark, 'iron');

  const staticBounds = measureOcc(g);
  const partSpecs = [
    buildRunnerSubGrid(-1, ashDark, ashMid, ironShoe),
    buildRunnerSubGrid(1, ashDark, ashMid, ironShoe),
    buildYokeSubGrid(brass),
  ];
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

  options?.inspectGrid?.(g, 'root');
  const lodLevel = options?.lodLevel ?? 0;
  const handle = buildCraftAssetHandle(resolvedId, g, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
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
    options?.inspectGrid?.(p.sub, p.node, pivot);
    const subHandle = buildCraftAssetHandle(p.node, p.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenterCell = [
      (p.bounds.minX + p.bounds.maxX + 1) * 0.5,
      (p.bounds.minY + p.bounds.maxY + 1) * 0.5,
      (p.bounds.minZ + p.bounds.maxZ + 1) * 0.5,
    ];
    shiftHandlePos(
      subHandle,
      (subCenterCell[0] + p.originCell[0] - p.pivotCell[0]) * VS,
      (subCenterCell[1] + p.originCell[1] - p.pivotCell[1]) * VS,
      (subCenterCell[2] + p.originCell[2] - p.pivotCell[2]) * VS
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
      node: p.node,
      kind: p.kind,
      mode: 'actuator',
      travel: p.travel,
      amplitude: p.amplitude,
      axis: Object.freeze([...p.axis]),
      pivot: Object.freeze([...pivot]),
      ...(p.travel === 'slide' ? { travelM: 0.04 } : { rangeDeg: p.rangeDeg }),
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
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.kineticParts = Object.freeze(resolvedKineticParts);
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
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
