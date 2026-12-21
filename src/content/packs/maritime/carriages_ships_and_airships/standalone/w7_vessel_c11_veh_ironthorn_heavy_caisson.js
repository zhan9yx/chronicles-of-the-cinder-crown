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
  Object.freeze({ node: 'kp_wheel_fl', kind: 'wheel', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: -0.94, y: 0.5625, z: 0.4375 }), radiusM: 0.5625 }),
  Object.freeze({ node: 'kp_wheel_fr', kind: 'wheel', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0.94, y: 0.5625, z: 0.4375 }), radiusM: 0.5625 }),
  Object.freeze({ node: 'kp_wheel_rl', kind: 'wheel', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: -0.94, y: 0.625, z: -1.375 }), radiusM: 0.625 }),
  Object.freeze({ node: 'kp_wheel_rr', kind: 'wheel', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0.94, y: 0.625, z: -1.375 }), radiusM: 0.625 }),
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

export function build(id = entryId, ctx = {}) {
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

  // 1. Spoked armored iron-rimmed wheels grounded strictly at y = 0
  // Rear axle (z = CZ - 22 = 22, r = 10), front axle (z = CZ + 7 = 51, r = 9)
  buildWheelOnGrid(g, CX - 17, 10, 22, 10, ironDark, oakMid, brass);
  buildWheelOnGrid(g, CX + 15, 10, 22, 10, ironDark, oakMid, brass);
  buildWheelOnGrid(g, CX - 17, 9, 51, 9, ironDark, oakMid, brass);
  buildWheelOnGrid(g, CX + 15, 9, 51, 9, ironDark, oakMid, brass);

  // Axles & chassis beams
  g.box(CX - 16, 9, 21, CX + 16, 10, 23, ironDark, 'iron');
  g.box(CX - 16, 8, 50, CX + 16, 9, 52, ironDark, 'iron');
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

  options?.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(resolvedId, g, {
    lodLevel: options?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.kineticParts = kineticParts;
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
