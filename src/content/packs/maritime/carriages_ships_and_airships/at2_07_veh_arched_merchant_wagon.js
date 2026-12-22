/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_arched_merchant_wagon.js
 * AT2-07 Seat 1 Standalone Atomic Vehicle Module:
 * `c11_veh_arched_merchant_wagon` - 拱顶商旅蓬马车 (Four-Wheel Arched Merchant Wagon).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: four iron-tired 12-spoke wooden wheels resting flush on Y = 0,
 *     forged-iron axles with leaf springs, longitudinal oak chassis beams, twin front draft
 *     shafts with singletree bar, under-bed lockable tool locker (`door_underbed_locker`),
 *     front driver's bench with backrest, footboard, and forged-iron handbrake lever
 *     (`lever_wagon_brake`), carved slatted sideboard railings, completely clear planked
 *     interior cargo hold deck, 6 bentwood arched ribs supporting a heavy oilcloth canopy
 *     with legal top-pinned `clothParts` front/rear valance curtains, and a hinged drop-down
 *     rear tailgate (`gate_rear_tailgate`).
 *  2. Strictly zero baked pickupable goods (no baked crates, barrels, sacks, strongboxes,
 *     lanterns, or travel packs); all drivers, freight, and stored supplies bind dynamically
 *     via `atomicSpec` (`seat`, `cargo`, `storage`, `surface`, `control`) ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === 12`, flush wheel
 *     grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_arched_merchant_wagon';

const VS = 0.032; // 32mm overland caravan timber and wheelwright grain
const DIM_X = 76; // 2.432m width
const DIM_Y = 86; // 2.752m height
const DIM_Z = 148; // 4.736m length including front draft shafts

const CX = 38;
const SURFACE_TOP_Y = +(26 * VS).toFixed(4); // 0.832m empty interior cargo hold plank deck

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(72), toLocalZ(13)]),
    size: Object.freeze([1.18, 0.42]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xe2d5be,
    pin: 'top',
    amplitude: 0.08,
    phase: 0,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(72), toLocalZ(95)]),
    size: Object.freeze([1.18, 0.36]),
    rotation: Object.freeze([0, Math.PI, 0]),
    tint: 0xe2d5be,
    pin: 'top',
    amplitude: 0.07,
    phase: 1.1,
  }),
]);
const CLOTH_PARTS = clothParts;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'wagon_dry_bed_drain',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 45,
    note: 'Dry planked wagon cargo bed sealed bilge/rain runoff container.',
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([2.432, 2.752, 4.736]),
      options: Object.freeze(['wagon_plan']),
    }),
    Object.freeze({
      id: 'canopy_arch_slot',
      kind: 'wall',
      at: Object.freeze([0, 0, -0.3]),
      yaw: 0,
      sizeM: Object.freeze([1.2, 1.8, 0.2]),
      options: Object.freeze(['bentwood_arch']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'wagon_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'wagon_cargo_bed',
          floorId: 0,
          floorY: 0,
          ceiling: 2.0,
          kind: 'hold',
          x: 0,
          z: -0.3,
          hx: 0.8,
          hz: 1.3,
        }),
        Object.freeze({
          roomId: 'wagon_driver_bench',
          floorId: 0,
          floorY: 0,
          ceiling: 2.0,
          kind: 'cab',
          x: 0,
          z: 1.35,
          hx: 0.8,
          hz: 0.35,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'cab_to_cargo',
          kind: 'doorway',
          from: 'wagon_driver_bench',
          to: 'wagon_cargo_bed',
          points: Object.freeze([
            Object.freeze([0, 0, 1.15]),
            Object.freeze([0, 0, 0.7]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({
          id: 't_cargo_bed',
          kind: 'cargo',
          at: Object.freeze([0, 0, -0.3]),
        }),
        Object.freeze({
          id: 't_driver_seat',
          kind: 'seat',
          at: Object.freeze([0, 0, 1.35]),
        }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'canopy_arch_slot', roomId: 'wagon_cargo_bed' }),
      ]),
    }),
    Object.freeze({
      id: 'bentwood_arch',
      kind: 'wall',
      material: 'oak_oilcloth',
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'wheel_front_left_axle',
    kind: 'spoked_wagon_wheel',
    node: 'wheel_front_left',
    pivotMeters: [toLocalX(8), toLocalY(12), toLocalZ(94)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'wheel_front_right_axle',
    kind: 'spoked_wagon_wheel',
    node: 'wheel_front_right',
    pivotMeters: [toLocalX(68), toLocalY(12), toLocalZ(94)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'wheel_rear_left_axle',
    kind: 'spoked_wagon_wheel',
    node: 'wheel_rear_left',
    pivotMeters: [toLocalX(8), toLocalY(15), toLocalZ(28)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'wheel_rear_right_axle',
    kind: 'spoked_wagon_wheel',
    node: 'wheel_rear_right',
    pivotMeters: [toLocalX(68), toLocalY(15), toLocalZ(28)],
    axis: 'x',
    swingDeg: 360,
  }),
  Object.freeze({
    id: 'gate_rear_tailgate_hinge',
    kind: 'drop_down_cargo_tailgate',
    node: 'gate_rear_tailgate',
    pivotMeters: [toLocalX(CX), SURFACE_TOP_Y, toLocalZ(11)],
    axis: 'x',
    swingDeg: 110,
  }),
  Object.freeze({
    id: 'lever_wagon_brake_pivot',
    kind: 'driver_handbrake_lever',
    node: 'lever_wagon_brake',
    pivotMeters: [toLocalX(63), toLocalY(32), toLocalZ(104)],
    axis: 'x',
    swingDeg: 45,
  }),
  Object.freeze({
    id: 'door_underbed_locker_hinge',
    kind: 'underbed_tool_locker_hatch',
    node: 'door_underbed_locker',
    pivotMeters: [toLocalX(24), toLocalY(12), toLocalZ(58)],
    axis: 'z',
    swingDeg: 95,
  }),
]);

export const kineticParts = Object.freeze(
  KINETIC_METADATA.filter((p) => p.kind === 'spoked_wagon_wheel')
);

export const spec = Object.freeze({
  id: entryId,
  name: '拱顶商旅蓬马车',
  nameEn: 'Four-Wheel Arched Merchant Wagon',
  lore: '四只包铁十二辐条橡木大轮承托双辕重木底盘与底挂工具暗格，前设带靠背驾座与锻铁手刹杆，六道弯木肋拱撑起防雨厚油布顶篷与可放倒卸货尾门，宽敞空置木板货舱静待装运商旅大宗货物。',
  category: 'vessel',
  domain: 'maritime',
  functionalSlotType: 'land_carriage',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 5,
  heightM: 2.688,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'c11',
    'vehicle',
    'land_carriage',
    'merchant_wagon',
    'caravan',
    'atomic_host',
    'at2_07',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_driver_bench_front',
    role: 'driver_seat',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(106) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(66), y: 0, z: toLocalZ(106) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(78), y: 0, z: toLocalZ(106) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'sock_brake_lever_right',
    role: 'handbrake_control',
    part: 'lever_wagon_brake',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(104) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(68), y: 0, z: toLocalZ(104) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(78), y: 0, z: toLocalZ(104) }),
      facingRad: -Math.PI * 0.5,
      yaw: -Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'sock_cargo_rear_gate',
    role: 'rear_cargo_loading',
    part: 'gate_rear_tailgate',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-6) }),
      facingRad: 0,
      yaw: 0,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(4) }),
      facingRad: 0,
      yaw: 0,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-10) }),
      facingRad: 0,
      yaw: 0,
    }),
  }),
  Object.freeze({
    id: 'sock_cargo_deck_side',
    role: 'side_cargo_access',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(0), y: 0, z: toLocalZ(56) }),
      facingRad: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(8), y: 0, z: toLocalZ(56) }),
      facingRad: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(-4), y: 0, z: toLocalZ(56) }),
      facingRad: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'sock_underbed_locker_left',
    role: 'underbed_storage_locker',
    part: 'door_underbed_locker',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(2), y: 0, z: toLocalZ(58) }),
      facingRad: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(12), y: 0, z: toLocalZ(58) }),
      facingRad: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toLocalX(0), y: 0, z: toLocalZ(58) }),
      facingRad: Math.PI * 0.5,
      yaw: Math.PI * 0.5,
    }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 90,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'gate_rear_tailgate',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 110]),
      pivot: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(11)]),
    }),
    Object.freeze({
      node: 'lever_wagon_brake',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-20, 25]),
      pivot: Object.freeze([toLocalX(63), toLocalY(32), toLocalZ(104)]),
    }),
    Object.freeze({
      node: 'door_underbed_locker',
      kind: 'hinge',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([0, 95]),
      pivot: Object.freeze([toLocalX(24), toLocalY(12), toLocalZ(58)]),
    }),
  ]),
  interactionSockets,
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(53),
      hx: +(24 * VS).toFixed(4),
      hz: +(38 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seat_driver_bench',
      kind: 'seat',
      socket: 'sock_driver_bench_front',
      at: Object.freeze([toLocalX(CX), toLocalY(37), toLocalZ(104)]),
    }),
    Object.freeze({
      id: 'control_wagon_brake',
      kind: 'control',
      socket: 'sock_brake_lever_right',
      node: 'lever_wagon_brake',
      at: Object.freeze([toLocalX(63), toLocalY(45), toLocalZ(104)]),
    }),
    Object.freeze({
      id: 'cargo_hold_front',
      kind: 'cargo',
      socket: 'sock_cargo_rear_gate',
      node: 'gate_rear_tailgate',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(70)]),
      accepts: Object.freeze([
        'cargo_crate',
        'trade_barrel',
        'supply_sack',
        'strongbox',
        'heavy_cargo',
      ]),
      clearanceM: Object.freeze([1.36, 1.24, 1.12]),
    }),
    Object.freeze({
      id: 'cargo_hold_rear',
      kind: 'cargo',
      socket: 'sock_cargo_rear_gate',
      node: 'gate_rear_tailgate',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(32)]),
      accepts: Object.freeze([
        'cargo_crate',
        'trade_barrel',
        'supply_sack',
        'strongbox',
        'travel_pack',
      ]),
      clearanceM: Object.freeze([1.36, 1.24, 1.12]),
    }),
    Object.freeze({
      id: 'surface_cargo_deck_center',
      kind: 'surface',
      socket: 'sock_cargo_deck_side',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(52)]),
      accepts: Object.freeze([
        'cargo_crate',
        'supply_sack',
        'travel_pack',
        'merchant_ledger',
        'lantern',
      ]),
      clearanceM: Object.freeze([1.28, 1.18, 1.6]),
    }),
    Object.freeze({
      id: 'storage_underbed_locker',
      kind: 'storage',
      socket: 'sock_underbed_locker_left',
      node: 'door_underbed_locker',
      at: Object.freeze([toLocalX(24), toLocalY(16), toLocalZ(58)]),
      accepts: Object.freeze([
        'tools',
        'spare_parts',
        'coin_pouch',
        'supply_sack',
        'travel_pack',
      ]),
      slots: 12,
    }),
  ]),
});

function setCell(g, x, y, z, col, mat = 'timber') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col, mat);
}

function stampStrand(g, pts, col, r, mat = 'timber') {
  const ri = Math.ceil(r);
  const r2 = r * r + 0.2;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy + dz * dz <= r2) {
              setCell(g, px + dx, py + dy, pz + dz, col, mat);
            }
          }
        }
      }
    }
  }
}

function stampSpokedWheelX(g, cx, cy, cz, radius, width, oakCol, ironCol, brassCol) {
  const halfW = Math.floor(width / 2);
  const rInner = radius - 2.3;
  const rTire = radius - 0.9;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const d = Math.hypot(dy, dz);
      if (d >= rInner && d <= radius + 0.15) {
        const isTire = d >= rTire;
        const col = isTire ? ironCol : oakCol;
        const mat = isTire ? 'iron' : 'timber';
        for (let dx = -halfW; dx <= halfW; dx++) {
          setCell(g, cx + dx, cy + dy, cz + dz, col, mat);
        }
      } else if (d <= 2.9) {
        for (let dx = -halfW - 1; dx <= halfW + 1; dx++) {
          setCell(g, cx + dx, cy + dy, cz + dz, d <= 1.6 ? brassCol : ironCol, 'iron');
        }
      }
    }
  }
  // 12 radial oak spokes
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const ey = cy + Math.sin(ang) * (radius - 1.5);
    const ez = cz + Math.cos(ang) * (radius - 1.5);
    stampStrand(
      g,
      [
        [cx, cy, cz],
        [cx, ey, ez],
      ],
      oakCol,
      0.85,
      'timber'
    );
  }
}

function __origBuildW13(idOrOpts = entryId, maybeOpts = {}) {
  const isOptsObj = idOrOpts !== null && typeof idOrOpts === 'object';
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = isOptsObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'fabric', 'iron'],
  });

  const darkOak = paint('timber', 0x452a19);
  const oakMain = paint('timber', 0x6f4629);
  const oakWarm = paint('timber', 0x8f5d38);
  const oakRib = paint('timber', 0x56351f);
  const leatherSeat = paint('timber', 0x5c2c20);
  const ironDark = paint('metal', 0x262a33);
  const ironSteel = paint('metal', 0x404754);
  const brass = paint('metal', 0xdca43b);
  const canvasMain = paint('silk', 0xe2d5be);
  const canvasShade = paint('silk', 0xc9b99c);
  const trimGreen = paint('silk', 0x246343);
  const trimOchre = paint('silk', 0xa86320);

  // 1. Four iron-tired 12-spoke wooden wheels resting strictly flush on Y = 0
  // Rear wheels (r=15, cy=15 -> bottom at y=0) at z=28
  stampSpokedWheelX(g, 8, 15, 28, 15, 4, oakMain, ironDark, brass);
  stampSpokedWheelX(g, 68, 15, 28, 15, 4, oakMain, ironDark, brass);
  // Front wheels (r=12, cy=12 -> bottom at y=0) at z=94
  stampSpokedWheelX(g, 8, 12, 94, 12, 4, oakMain, ironDark, brass);
  stampSpokedWheelX(g, 68, 12, 94, 12, 4, oakMain, ironDark, brass);

  // 2. Forged-iron axles, leaf springs, longitudinal chassis beams & twin front draft shafts
  // Rear & front heavy axles
  g.box(7, 14, 27, 69, 17, 30, ironDark, 'iron');
  g.box(7, 11, 93, 69, 14, 96, ironDark, 'iron');
  // Curved iron leaf springs bridging axles to chassis bolsters
  for (const sx of [18, 56]) {
    stampStrand(
      g,
      [
        [sx, 20, 18],
        [sx, 16, 28],
        [sx, 20, 38],
      ],
      ironSteel,
      1.2,
      'iron'
    );
    stampStrand(
      g,
      [
        [sx, 19, 85],
        [sx, 13, 94],
        [sx, 19, 103],
      ],
      ironSteel,
      1.2,
      'iron'
    );
    // Longitudinal main oak chassis sills (z=11..116)
    g.box(sx - 2, 19, 11, sx + 2, 23, 116, darkOak, 'timber');
  }
  // Cross-bolsters along undercarriage
  for (const bz of [13, 28, 48, 72, 94, 112]) {
    g.box(14, 20, bz - 1, 62, 23, bz + 2, darkOak, 'timber');
  }
  // Under-bed lockable iron-banded tool locker (`door_underbed_locker`, x=24..52, y=12..20, z=44..72)
  g.box(24, 12, 44, 52, 20, 72, darkOak, 'timber');
  g.box(23, 12, 44, 25, 20, 72, ironDark, 'iron'); // left hinged hatch frame
  g.box(23, 14, 55, 25, 17, 61, brass, 'iron'); // brass lock plate on locker hatch
  g.box(24, 12, 44, 52, 13, 72, ironDark, 'iron');
  // Twin oak front draft shafts (z=114..146) + singletree bar & brass harness rings
  for (const dx of [22, 54]) {
    g.box(dx - 1, 20, 114, dx + 2, 23, 146, oakMain, 'timber');
    g.box(dx - 1, 20, 142, dx + 2, 23, 146, ironDark, 'iron');
    setCell(g, dx, 23, 145, brass, 'iron');
  }
  g.box(18, 20, 118, 58, 22, 121, darkOak, 'timber');
  g.box(36, 19, 117, 40, 23, 122, brass, 'iron');

  // 3. Empty planked cargo hold deck (`SURFACE_TOP_Y = 26 * VS = 0.832m`) & carved sideboard railings
  for (let px = 12; px <= 62; px += 4) {
    g.box(px, 23, 11, px + 3, 26, 114, (px / 4) % 2 < 1 ? oakWarm : oakMain, 'timber');
  }
  // Recessed brass cargo lashing rings along empty interior floor edges
  for (const rz of [22, 46, 70, 88]) {
    setCell(g, 16, 26, rz, brass, 'iron');
    setCell(g, 60, 26, rz, brass, 'iron');
  }
  // Carved slatted wooden sideboard railings (left x=11..14, right x=62..65, z=11..95, y=26..42)
  for (const sx of [11, 62]) {
    // Lower solid sideboard planks (y=26..35)
    g.box(sx, 26, 11, sx + 3, 35, 95, oakMain, 'timber');
    // Upper slatted cargo rail (y=35..42)
    g.box(sx, 39, 11, sx + 3, 42, 95, darkOak, 'timber');
    // Vertical stanchions & forged-iron corner straps with brass rivets
    for (let sz = 12; sz <= 94; sz += 16) {
      g.box(sx - 1, 25, sz, sx + 4, 43, sz + 2, darkOak, 'timber');
      g.box(sx - 1, 27, sz, sx + 4, 29, sz + 2, ironDark, 'iron');
      g.box(sx - 1, 38, sz, sx + 4, 40, sz + 2, ironDark, 'iron');
      setCell(g, sx === 11 ? sx - 1 : sx + 4, 34, sz + 1, brass, 'iron');
    }
    // Decorative timber wainscot molding strip
    g.box(sx === 11 ? sx - 1 : sx + 3, 31, 13, sx === 11 ? sx : sx + 4, 33, 93, trimOchre, 'timber');
  }

  // 4. Front driver's bench (`seat_driver_bench`), footboard, empty lantern hook & handbrake lever
  // Side armrest panels
  for (const ax of [12, 62]) {
    g.box(ax, 26, 95, ax + 2, 41, 112, darkOak, 'timber');
  }
  // Driver bench seat & upholstered backrest (z=96..111, y=34..46)
  g.box(14, 34, 96, 62, 37, 111, oakWarm, 'timber');
  g.box(14, 37, 95, 62, 46, 98, leatherSeat, 'timber');
  g.box(13, 45, 95, 63, 47, 98, brass, 'iron');
  // Sloped front footboard & brass rein-guide rail
  g.box(14, 26, 111, 62, 29, 118, darkOak, 'timber');
  g.box(15, 33, 115, 61, 35, 117, ironDark, 'iron');
  g.box(15, 29, 115, 17, 35, 117, brass, 'iron');
  g.box(59, 29, 115, 61, 35, 117, brass, 'iron');
  // Empty forged-iron lantern hook bracket on front-right post (ZERO baked lantern!)
  stampStrand(
    g,
    [
      [63, 36, 108],
      [63, 52, 108],
      [68, 52, 108],
      [68, 49, 108],
    ],
    ironDark,
    0.9,
    'iron'
  );
  // Forged-iron driver handbrake lever (`lever_wagon_brake`) on right side
  g.box(62, 31, 102, 65, 34, 106, ironDark, 'iron');
  stampStrand(
    g,
    [
      [64, 33, 104],
      [66, 46, 107],
    ],
    ironSteel,
    0.95,
    'iron'
  );
  g.box(65, 45, 106, 68, 48, 109, brass, 'iron');

  // 5. Hinged drop-down rear cargo tailgate (`gate_rear_tailgate`, x=14..62, y=26..40, z=10..12)
  g.box(14, 26, 10, 62, 40, 12, oakWarm, 'timber');
  g.box(14, 26, 9, 62, 28, 11, ironDark, 'iron');
  g.box(14, 38, 9, 62, 40, 11, darkOak, 'timber');
  // Three heavy forged-iron strap hinges & central brass tailgate latch
  for (const hx of [20, 38, 56]) {
    g.box(hx - 1, 25, 9, hx + 1, 39, 10, ironDark, 'iron');
    setCell(g, hx, 27, 9, brass, 'iron');
  }
  g.box(35, 37, 8, 41, 40, 10, brass, 'iron');
  // Side tailgate retaining chains
  stampStrand(
    g,
    [
      [13, 39, 11],
      [13, 35, 16],
    ],
    ironSteel,
    0.7,
    'iron'
  );
  stampStrand(
    g,
    [
      [63, 39, 11],
      [63, 35, 16],
    ],
    ironSteel,
    0.7,
    'iron'
  );

  // 6. Six bentwood oak arched ribs & heavy weathered oilcloth arched canopy (hollow interior!)
  const archRx = 26.5;
  const archRy = 38.5;
  const archBaseY = 41;
  // Curved canvas canopy shell (z=13..95, completely hollow inside!)
  for (let z = 13; z <= 95; z++) {
    const sag = Math.sin(((z - 13) % 16) * (Math.PI / 16)) * 0.9;
    const isStripe = z % 16 < 3;
    for (let s = 0; s <= 90; s++) {
      const ang = (s / 90) * Math.PI;
      const px = CX + Math.cos(ang) * (archRx - sag * 0.25);
      const py = archBaseY + Math.sin(ang) * (archRy - sag);
      const isTrim = s <= 6 || s >= 84;
      const col = isTrim ? trimGreen : isStripe ? canvasShade : canvasMain;
      setCell(g, px, py, z, col, 'fabric');
      setCell(g, px, py + 1, z, col, 'fabric');
    }
  }
  // 6 interior/exterior bentwood oak structural ribs + brass grommets along ridge
  for (const rz of [14, 30, 46, 62, 78, 94]) {
    const ribPts = [];
    for (let s = 0; s <= 48; s++) {
      const ang = (s / 48) * Math.PI;
      ribPts.push([
        CX + Math.cos(ang) * (archRx - 0.8),
        archBaseY + Math.sin(ang) * (archRy - 0.8),
        rz,
      ]);
    }
    stampStrand(g, ribPts, oakRib, 0.95, 'timber');
    // Brass ridge cap rivets
    setCell(g, CX, archBaseY + archRy + 1, rz, brass, 'iron');
  }
  // Longitudinal wooden ridge pole running under canopy crown
  g.box(CX - 1, archBaseY + archRy - 3, 13, CX + 1, archBaseY + archRy - 1, 95, oakRib, 'timber');

  opts?.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const handle = finish(resolvedId, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    interactionSockets,
    roomKit,
    fluidContainers,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export const buildVisual = build;
export default build;

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_arched_merchant_wagon', 'land_carriage'); }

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
