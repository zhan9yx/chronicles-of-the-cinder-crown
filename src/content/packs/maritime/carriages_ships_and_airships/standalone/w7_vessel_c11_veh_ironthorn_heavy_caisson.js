/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_ironthorn_heavy_caisson.js
 * Wave S2W7-P2-01 (Seat 4): Ironthorn Heavy Caisson (V-LAND, real-world scale L=4.625m, W=2.125m).
 * Dry armored bed with oak timber frame, forged-iron wheel rims & side shields, canopy bows
 * (interior headroom >= 1.9m), pure-data XPBD canvas tarp in clothParts, wheel kineticParts,
 * strict atomicSpec v1, interactionSockets, fluidContainers, and roomKit.
 */

import { paint } from '../../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_veh_ironthorn_heavy_caisson';

const VS = 0.0625;
const DIM_X = 40; // 2.50m grid width (actual caisson W = 2.125m)
const DIM_Y = 48; // 3.00m grid height (canopy arch ~2.5625m)
const DIM_Z = 88; // 5.50m grid length (actual caisson L = 4.625m)
const CX = 20;
const CZ = 44;

const BED_TOP_Y = 0.625; // voxel y=10

export const spec = Object.freeze({
  id: entryId,
  name: '铁棘重型弹药炮车',
  nameEn: 'Ironthorn Heavy Caisson',
  category: 'vehicle',
  subCategory: 'land_carriage',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 5,
  heightM: 2.5625,
  hullLengthM: 4.625,
  beamWidthM: 2.125,
  headroomM: 1.9375,
  cruiseSpeedMps: 4.2,
  propulsionRigType: 'draft_team',
  actionId: 'board_ironthorn_caisson',
  palette: Object.freeze({
    oakDark: 0x3b2619,
    oakMid: 0x5c3c26,
    oakLight: 0x7d5336,
    ironDark: 0x262a31,
    ironMid: 0x3d444e,
    brass: 0xc99636,
    canvas: 0x7a7364,
    thornSteel: 0x4c5460,
  }),
  tags: Object.freeze(['c11', 'vehicle', 'land_carriage', 'caisson', 'dry_bed', 'w7_p2']),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ironthorn_caisson_dry_bed',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: 1.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'caisson_bed_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.125, z: -0.25 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'caisson_canvas_tarp',
    kind: 'xpbd_canopy_tarp',
    material: 'fabric',
    colorHex: 0x7a7364,
    widthM: 1.94,
    lengthM: 2.88,
    thicknessM: 0.015,
    anchorCornersLocal: Object.freeze([
      Object.freeze([-0.97, 2.125, -1.875]),
      Object.freeze([0.97, 2.125, -1.875]),
      Object.freeze([-0.97, 2.125, 0.875]),
      Object.freeze([0.97, 2.125, 0.875]),
    ]),
    stiffness: 0.82,
    damping: 0.14,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'tarp_lashing_port_aft', material: 'rope', from: Object.freeze([-0.97, 2.125, -1.875]), to: Object.freeze([-0.94, 0.75, -1.875]), radiusM: 0.012 }),
  Object.freeze({ id: 'tarp_lashing_stbd_aft', material: 'rope', from: Object.freeze([0.97, 2.125, -1.875]), to: Object.freeze([0.94, 0.75, -1.875]), radiusM: 0.012 }),
  Object.freeze({ id: 'tarp_lashing_port_fore', material: 'rope', from: Object.freeze([-0.97, 2.125, 0.875]), to: Object.freeze([-0.94, 0.75, 0.875]), radiusM: 0.012 }),
  Object.freeze({ id: 'tarp_lashing_stbd_fore', material: 'rope', from: Object.freeze([0.97, 2.125, 0.875]), to: Object.freeze([0.94, 0.75, 0.875]), radiusM: 0.012 }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ node: 'kp_wheel_fl', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([-1, 0.5938, 0.4375]), radiusM: 0.5625 }),
  Object.freeze({ node: 'kp_wheel_fr', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([1, 0.5938, 0.4375]), radiusM: 0.5625 }),
  Object.freeze({ node: 'kp_wheel_rl', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([-1, 0.6563, -1.375]), radiusM: 0.625 }),
  Object.freeze({ node: 'kp_wheel_rr', kind: 'wheel', mode: 'actuator', travel: 'rotate', amplitude: 6.2832, axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([1, 0.6563, -1.375]), radiusM: 0.625 }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'caisson_driver_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.35, y: 0, z: 0.75 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0625, z: 0.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.35, y: 0, z: 0.75 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'caisson_rear_cargo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.45 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: BED_TOP_Y, z: -1.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -2.45 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'caisson_ammo_locker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0, z: -0.5 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.65, y: 0.9375, z: -0.5 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0, z: -0.5 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'caisson_hitch_control',
    part: 'kp_wheel_fl',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.55 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6875, z: 2.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.55 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'driver_seat', kind: 'seat', socket: 'caisson_driver_bench', at: Object.freeze([0, 1.0625, 0.75]) }),
    Object.freeze({
      id: 'ammo_bed_cargo',
      kind: 'cargo',
      socket: 'caisson_rear_cargo',
      at: Object.freeze([0, BED_TOP_Y, -0.5]),
      accepts: Object.freeze(['ammo_crate', 'powder_keg', 'supply_pack', 'tool']),
      clearanceM: Object.freeze([1.4, 1.1, 2.2]),
    }),
    Object.freeze({
      id: 'side_ammo_locker',
      kind: 'storage',
      socket: 'caisson_ammo_locker',
      at: Object.freeze([0.65, 0.9375, -0.5]),
      accepts: Object.freeze(['ammo_crate', 'bolt_bundle', 'iron_bar', 'tool']),
      slots: 6,
    }),
    Object.freeze({
      id: 'front_axle_control',
      kind: 'control',
      socket: 'caisson_hitch_control',
      node: 'kp_wheel_fl',
      at: Object.freeze([0, 0.6875, 2.25]),
    }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2.125, 2.5625, 4.625]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0.625, -0.5]), yaw: 0, sizeM: Object.freeze([1, 1, 0.125]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'cargo_bed', floorId: 0, kind: 'bed', x: 0, z: -0.5, hx: 0.9, hz: 1.35, floorY: 0.625, ceiling: 1.9375 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0.625, -0.5]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'cargo_bed' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'iron' }),
  ]),
});

function buildWheelOnGrid(g, wx, cy, cz, r, ironDark, oakMid, brass) {
  const r2 = r * r;
  const ir2 = (r - 2) * (r - 2);
  for (let dy = -r; dy <= r; dy++) {
    for (let dz = -r; dz <= r; dz++) {
      const d2 = dy * dy + dz * dz;
      if (d2 > r2) continue;
      if (d2 >= ir2) {
        g.box(wx, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, ironDark, 'iron');
      } else if (d2 <= 4) {
        g.box(wx, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, brass, 'brass');
      } else if (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1) {
        g.box(wx, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, oakMid, 'timber');
      }
    }
  }
}

function __origBuildW13(id = entryId, ctx = {}) {
  const options = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' ? id : entryId;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    centerX: CX,
    centerZ: CZ,
  });

  const oakDark = paint('timber', spec.palette.oakDark);
  const oakMid = paint('timber', spec.palette.oakMid);
  const oakLight = paint('timber', spec.palette.oakLight);
  const ironDark = paint('metal', spec.palette.ironDark);
  const ironMid = paint('metal', spec.palette.ironMid);
  const brass = paint('metal', spec.palette.brass);

  // 1. Spoked armored wheels are emitted as pivoted kinetic child sub-grids (zero duplicates).
  // Axles stop cleanly at inner wheel hub faces (x = CX-15 .. CX+14)
  g.box(CX - 15, 9, 21, CX + 14, 10, 23, ironDark, 'iron');
  g.box(CX - 15, 8, 50, CX + 14, 9, 52, ironDark, 'iron');
  g.box(CX - 12, 8, 13, CX - 9, 9, 58, oakDark, 'timber');
  g.box(CX + 9, 8, 13, CX + 12, 9, 58, oakDark, 'timber');

  // Forward hitch tongue & draft shafts (extending to z = 81 -> L = (81-7)*0.0625 = 4.625m)
  g.box(CX - 10, 9, 58, CX - 8, 10, 81, oakMid, 'timber');
  g.box(CX + 8, 9, 58, CX + 10, 10, 81, oakMid, 'timber');
  g.box(CX - 10, 9, 64, CX + 10, 10, 66, ironMid, 'iron');
  g.box(CX - 10, 9, 78, CX - 8, 10, 81, ironDark, 'iron');
  g.box(CX + 8, 9, 78, CX + 10, 10, 81, ironDark, 'iron');

  // 2. Dry planked oak cargo bed (z = 12..58, y = 9..10 -> top = 0.625m)
  g.box(CX - 14, 9, 12, CX + 14, 10, 58, oakLight, 'timber');
  // Rear tailgate (z = 12..13, y = 11..18)
  g.box(CX - 14, 11, 12, CX + 14, 18, 13, oakMid, 'timber');
  g.box(CX - 14, 17, 12, CX + 14, 18, 13, ironDark, 'iron');

  // Ironthorn side armored shields & ribs (z = 12..58, y = 11..20)
  for (const sx of [CX - 15, CX + 14]) {
    g.box(sx, 11, 12, sx + 1, 19, 58, ironMid, 'iron');
    g.box(sx, 19, 12, sx + 1, 20, 58, ironDark, 'iron');
    for (let rz = 14; rz <= 56; rz += 10) {
      g.box(sx, 11, rz, sx + 1, 20, rz + 1, brass, 'brass');
    }
  }

  // Front bulkhead & driver bench (z = 52..58)
  g.box(CX - 14, 11, 57, CX + 14, 21, 58, oakDark, 'timber');
  g.box(CX - 13, 14, 53, CX + 13, 16, 57, oakLight, 'timber');
  // Brass footrest & grab rail
  g.box(CX - 12, 11, 59, CX + 12, 11, 60, brass, 'brass');

  // 3. Arched oak canopy bow ribs (headroom: y = 10..41 -> 31 voxels = 1.9375m >= 1.9m)
  for (const bz of [14, 28, 42, 56]) {
    g.box(CX - 15, 20, bz, CX - 14, 34, bz + 1, oakDark, 'timber');
    g.box(CX + 14, 20, bz, CX + 15, 34, bz + 1, oakDark, 'timber');
    for (let dx = -15; dx <= 15; dx++) {
      const u = dx / 15;
      const ay = 34 + Math.round(Math.cos(u * Math.PI * 0.5) * 7);
      g.box(CX + dx, ay, bz, CX + dx, ay, bz + 1, oakMid, 'timber');
    }
  }
  // Ridge pole & side purlins (no thick voxel tarp slab — XPBD clothParts handles the tarp!)
  g.box(CX - 1, 40, 14, CX + 1, 41, 57, oakDark, 'timber');
  g.box(CX - 15, 34, 14, CX - 14, 35, 57, oakDark, 'timber');
  g.box(CX + 14, 34, 14, CX + 15, 35, 57, oakDark, 'timber');

  // Rear axle bumper extending to z = 7 -> L = (81-7+1)*0.0625 = 4.6875m
  g.box(CX - 14, 9, 7, CX + 14, 11, 11, ironDark, 'iron');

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

function buildCaissonWheelSubGrid(node, wx, cy, cz, r, ironDark, oakMid, brass) {
  const ox = wx;
  const oy = cy - r;
  const oz = cz - r;
  const sub = new VoxelCraftGrid(2, r * 2 + 1, r * 2 + 1, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'brass'],
  });
  buildWheelOnGrid(sub, 0, r, r, r, ironDark, oakMid, brass);
  return {
    node,
    radiusM: r * VS,
    sub,
    originCell: [ox, oy, oz],
    pivotCell: [wx + 1.0, cy + 0.5, cz + 0.5],
    bounds: measureOcc(sub),
  };
}

  const staticBounds = measureOcc(g);
  const wheelSpecs = [
    buildCaissonWheelSubGrid('kp_wheel_fl', CX - 17, 9, 51, 9, ironDark, oakMid, brass),
    buildCaissonWheelSubGrid('kp_wheel_fr', CX + 15, 9, 51, 9, ironDark, oakMid, brass),
    buildCaissonWheelSubGrid('kp_wheel_rl', CX - 17, 10, 22, 10, ironDark, oakMid, brass),
    buildCaissonWheelSubGrid('kp_wheel_rr', CX + 15, 10, 22, 10, ironDark, oakMid, brass),
  ];
  let uMinX = staticBounds.minX, uMaxX = staticBounds.maxX;
  let uMinY = staticBounds.minY, uMaxY = staticBounds.maxY;
  let uMinZ = staticBounds.minZ, uMaxZ = staticBounds.maxZ;
  for (const w of wheelSpecs) {
    const [ox, oy, oz] = w.originCell;
    if (w.bounds.minX + ox < uMinX) uMinX = w.bounds.minX + ox;
    if (w.bounds.maxX + ox > uMaxX) uMaxX = w.bounds.maxX + ox;
    if (w.bounds.minY + oy < uMinY) uMinY = w.bounds.minY + oy;
    if (w.bounds.maxY + oy > uMaxY) uMaxY = w.bounds.maxY + oy;
    if (w.bounds.minZ + oz < uMinZ) uMinZ = w.bounds.minZ + oz;
    if (w.bounds.maxZ + oz > uMaxZ) uMaxZ = w.bounds.maxZ + oz;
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
  for (const w of wheelSpecs) {
    const pivot = [
      +(w.pivotCell[0] * VS + fullOff[0]).toFixed(4),
      +(w.pivotCell[1] * VS + fullOff[1]).toFixed(4),
      +(w.pivotCell[2] * VS + fullOff[2]).toFixed(4),
    ];
    options?.inspectGrid?.(w.sub, w.node, pivot);
    const subHandle = buildCraftAssetHandle(w.node, w.sub, { lodLevel, pivotOrigin: 'center' });
    const subCenterCell = [
      (w.bounds.minX + w.bounds.maxX + 1) * 0.5,
      (w.bounds.minY + w.bounds.maxY + 1) * 0.5,
      (w.bounds.minZ + w.bounds.maxZ + 1) * 0.5,
    ];
    shiftHandlePos(
      subHandle,
      (subCenterCell[0] + w.originCell[0] - w.pivotCell[0]) * VS,
      (subCenterCell[1] + w.originCell[1] - w.pivotCell[1]) * VS,
      (subCenterCell[2] + w.originCell[2] - w.pivotCell[2]) * VS
    );
    handle.object3D.children.push({
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name: w.node,
      position: { x: pivot[0], y: pivot[1], z: pivot[2] },
      rotation: [0, 0, 0],
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: [1, 1, 1],
      buffers: subHandle.object3D.buffers,
      bounds: subHandle.bounds,
      children: subHandle.object3D.children ?? [],
      userData: { kineticNode: w.node, pivot: Object.freeze([...pivot]) },
    });
    subHandles.push(subHandle);
    extraVerts += subHandle.stats?.vertexCount || 0;
    extraTris += subHandle.stats?.triangleCount || 0;
    extraQuads += subHandle.stats?.quadCount || 0;
    extraVoxels += subHandle.stats?.solidVoxels || 0;
    extraDraws += subHandle.stats?.drawCalls || 0;
    resolvedKineticParts.push(Object.freeze({
      node: w.node,
      kind: 'wheel',
      mode: 'actuator',
      travel: 'rotate',
      amplitude: 6.2832,
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([...pivot]),
      radiusM: w.radiusM,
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_ironthorn_heavy_caisson', 'land_carriage'); }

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
