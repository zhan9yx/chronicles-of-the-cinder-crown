/**
 * c6_mnt_merchant_four_wheel_wagon - 行商四轮木板大货车 (Four-Wheel Open-Bed Timber Merchant Wagon)
 * AT2-08 Seat 2 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host open-bed cargo wagon: zero baked crates, barrels, grain sacks, coin pouches,
 *   or lanterns; all cargo, tools, and driver interactions dock through atomicSpec ports
 * - Four iron-shod spoked oak wheels grounded flush at Y = 0.0m (smaller steerable front pair
 *   with iron fifth-wheel steering bolster, larger rear load-bearing pair)
 * - Twin oak draft shafts with iron singletree drawbar, elevated wooden coachman bench with
 *   slanted footboard and brass rein-rail, and bare corner lantern hook stanchion
 * - Wide empty planked oak flatbed cargo box enclosed by open slatted timber stake-rails,
 *   a hinged drop-down rear unloading tailgate (rear_tailgate), and an under-chassis lockable
 *   hardware toolbox (underbody_toolbox)
 * - Full v1 atomicSpec validated by readAtomicSpec: driver seat, rein control, flatbed cargo bay,
 *   flatbed surface, and 12-slot underbody toolbox storage matching storageProfile.slots
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.028;
const W = 84;
const H = 56;
const D = 132;

const CX = 42;
const CZ = 66;

const BED_TOP_Y = 28;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c6_mnt_merchant_four_wheel_wagon';

export const spec = Object.freeze({
  id: entryId,
  name: '行商四轮木板大货车',
  nameEn: 'Four-Wheel Open-Bed Timber Merchant Wagon',
  category: 'vehicle',
  functionalSlotType: 'cargo_wagon',
  lore: '经典行商四轮敞口木板大货车，前小后大四只铁箍辐条木轮配转向桥与牵引双辕，前排设木质车夫座与斜脚踏板，车厢为空置宽大木栅栏平板货斗，尾部带可放倒卸货挡板与车底锁扣工具盒。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 4,
  heightM: toWorldY(50),
  palette: Object.freeze({
    oakDark: 0x4d301c,
    oakMain: 0x7e5130,
    oakPlank: 0xa67449,
    ironDark: 0x2f353e,
    brassGold: 0xdca840,
    leatherSeat: 0x6b3d24,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(BED_TOP_Y),
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'underbody_wagon_toolbox',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'rear_tailgate',
      kind: 'hinge_flap',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(42), toWorldY(28), toWorldZ(123)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
    Object.freeze({
      node: 'underbody_toolbox',
      kind: 'hinge_lid',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(57), toWorldY(22), toWorldZ(74)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_driver_bench',
      actionId: 'drive_merchant_wagon',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -1.42, y: 0.0, z: -0.72 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -1.04, y: 0.0, z: -0.72 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -1.62, y: 0.0, z: -0.72 }),
      }),
      yawRad: Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_rear_tailgate',
      actionId: 'load_merchant_wagon_cargo',
      part: 'rear_tailgate',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 2.18 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.76 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 2.38 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_cargo_side',
      actionId: 'place_wagon_bed_goods',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 1.48, y: 0.0, z: 0.52 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 1.12, y: 0.0, z: 0.52 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 1.68, y: 0.0, z: 0.52 }),
      }),
      yawRad: -Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_underbody_toolbox',
      actionId: 'open_wagon_toolbox',
      part: 'underbody_toolbox',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 1.42, y: 0.0, z: 0.22 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 1.04, y: 0.0, z: 0.22 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 1.62, y: 0.0, z: 0.22 }),
      }),
      yawRad: -Math.PI / 2,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'driver_bench_seat',
      kind: 'seat',
      socket: 'sock_driver_bench',
      at: [toWorldX(42), toWorldY(38), toWorldZ(40)],
    },
    {
      id: 'wagon_rein_control',
      kind: 'control',
      socket: 'sock_driver_bench',
      at: [toWorldX(42), toWorldY(42), toWorldZ(28)],
    },
    {
      id: 'flatbed_main_cargo',
      kind: 'cargo',
      socket: 'sock_rear_tailgate',
      node: 'rear_tailgate',
      at: [toWorldX(42), toWorldY(BED_TOP_Y), toWorldZ(86)],
      accepts: ['trade_crate', 'supply_barrel', 'grain_sack', 'fabric_bolt', 'cargo_chest'],
      clearanceM: [1.46, 0.95, 2.02],
    },
    {
      id: 'flatbed_deck_surface',
      kind: 'surface',
      socket: 'sock_cargo_side',
      at: [toWorldX(42), toWorldY(BED_TOP_Y), toWorldZ(86)],
      accepts: ['trade_crate', 'supply_barrel', 'grain_sack', 'coin_pouch', 'lantern'],
      clearanceM: [1.44, 0.8, 1.98],
    },
    {
      id: 'underbody_toolbox_storage',
      kind: 'storage',
      socket: 'sock_underbody_toolbox',
      node: 'underbody_toolbox',
      at: [toWorldX(42), toWorldY(18), toWorldZ(74)],
      accepts: ['repair_tool', 'wheel_grease', 'spare_linchpin', 'coin_pouch', 'lantern', 'rope_coil'],
      slots: 12,
    },
  ],
};

function drawHeavyWheel(g, x0, x1, cy, cz, radius, P, detailed) {
  const rimInner = radius - 3;
  const tireInner = radius - 1.4;
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= radius && dist >= rimInner) {
        const y = cy + dy;
        const z = cz + dz;
        if (y >= 0 && y < H && z >= 0 && z < D) {
          const isTire = dist >= tireInner;
          g.box(x0, y, z, x1, y, z, isTire ? P.ironDark : P.oakDark, isTire ? 'metal' : 'wood');
        }
      }
    }
  }
  // Turned oak hub nave & brass linchpin cap
  g.box(x0 - 1, cy - 3, cz - 3, x1 + 1, cy + 3, cz + 3, P.oakMain, 'wood');
  g.box(x0 - 1, cy - 1, cz - 1, x1 + 1, cy + 1, cz + 1, P.brassGold, 'metal');

  // Heavy cardinal oak spokes
  g.box(x0 + 1, cy - rimInner, cz - 1, x1 - 1, cy + rimInner, cz + 1, P.oakMain, 'wood');
  g.box(x0 + 1, cy - 1, cz - rimInner, x1 - 1, cy + 1, cz + rimInner, P.oakMain, 'wood');

  // Diagonal spokes in LOD0
  if (detailed) {
    const dMax = Math.floor(rimInner * 0.72);
    for (let d = -dMax; d <= dMax; d += 1) {
      g.box(x0 + 1, cy + d, cz + d, x1 - 1, cy + d, cz + d, P.oakMain, 'wood');
      g.box(x0 + 1, cy + d, cz - d, x1 - 1, cy + d, cz - d, P.oakMain, 'wood');
    }
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const detailed = lod === 0;

  const g = grid(W, H, D, VS);
  const P = spec.palette;

  // 1. Four iron-shod spoked oak wheels grounded flush at Y = 0
  // Smaller front steerable wheels (radius 13, center y = 13, z = 38)
  drawHeavyWheel(g, 6, 9, 13, 38, 13, P, detailed);
  drawHeavyWheel(g, 74, 77, 13, 38, 13, P, detailed);
  // Larger rear load-bearing wheels (radius 17, center y = 17, z = 104)
  drawHeavyWheel(g, 6, 9, 17, 104, 17, P, detailed);
  drawHeavyWheel(g, 74, 77, 17, 104, 17, P, detailed);

  // 2. Front steering axle bolster (fifth-wheel turntable) & rear heavy axle
  g.box(9, 12, 36, 74, 15, 40, P.ironDark, 'metal');
  g.box(22, 15, 34, 61, 19, 42, P.oakDark, 'wood');
  // Iron steering turntable ring between front axle bolster and chassis frame
  g.box(34, 19, 32, 49, 22, 44, P.ironDark, 'metal');
  // Rear heavy iron axle & timber load bolster
  g.box(9, 16, 102, 74, 19, 106, P.ironDark, 'metal');
  g.box(18, 19, 100, 65, 24, 108, P.oakDark, 'wood');

  // Longitudinal heavy oak chassis stringers (y = 21..24, z = 24..124)
  for (const sx of [22, 59]) {
    g.box(sx, 21, 24, sx + 3, 24, 124, P.oakDark, 'wood');
  }

  // 3. Twin wooden draft shafts & iron singletree drawbar (z = 2..36)
  for (const px of [24, 58]) {
    g.box(px, 16, 2, px + 2, 18, 35, P.oakMain, 'wood');
    if (detailed) {
      g.box(px, 16, 2, px + 2, 18, 4, P.ironDark, 'metal'); // iron shaft tip collar
    }
  }
  g.box(22, 16, 15, 61, 18, 17, P.ironDark, 'metal'); // singletree crossbar
  g.box(40, 15, 17, 43, 18, 35, P.oakDark, 'wood'); // center draft tongue

  // 4. Wide empty planked oak flatbed deck (x = 14..69, y = 24..27, z = 28..124)
  g.box(14, 24, 28, 69, 27, 124, P.oakDark, 'wood');
  if (detailed) {
    // Alternating planked oak decking strips inside cargo bed
    for (let px = 16; px <= 66; px += 4) {
      const mat = ((px - 16) / 4) % 2 === 0 ? P.oakPlank : P.oakMain;
      g.box(px, 27, 48, Math.min(67, px + 3), 27, 122, mat, 'wood');
    }
  } else {
    g.box(16, 27, 48, 67, 27, 122, P.oakPlank, 'wood');
  }

  // 5. Front coachman bench, slanted footboard & rein-rail (z = 26..48, y = 25..49)
  // Slanted footboard & front kick-shield
  g.box(16, 25, 26, 67, 30, 32, P.oakMain, 'wood');
  g.box(16, 28, 26, 67, 38, 28, P.oakDark, 'wood');
  // Brass rein-guard bar above front dash
  g.box(22, 39, 27, 23, 42, 27, P.brassGold, 'metal');
  g.box(60, 39, 27, 61, 42, 27, P.brassGold, 'metal');
  g.box(22, 42, 27, 61, 42, 27, P.brassGold, 'metal');
  // Elevated wooden coachman bench (z = 35..46, y = 28..37)
  g.box(16, 28, 36, 19, 36, 46, P.oakDark, 'wood');
  g.box(64, 28, 36, 67, 36, 46, P.oakDark, 'wood');
  g.box(16, 35, 35, 67, 37, 46, P.oakPlank, 'wood');
  g.box(19, 37, 36, 64, 38, 45, P.leatherSeat, 'cloth'); // driver seat pad
  // Coachman backrest & wrought-iron armrests (z = 46..48, y = 37..47)
  g.box(16, 37, 46, 67, 47, 48, P.oakDark, 'wood');
  g.box(18, 39, 46, 65, 45, 47, P.oakMain, 'wood');
  if (detailed) {
    // Bare wrought-iron lantern hook stanchion on front-right corner (zero baked lantern)
    g.box(67, 36, 30, 68, 48, 31, P.ironDark, 'metal');
    g.box(68, 47, 30, 72, 48, 31, P.ironDark, 'metal');
  }

  // 6. Open slatted timber stake-rail cargo walls (z = 48..122, y = 28..45)
  for (const wx of [14, 67]) {
    // Vertical stake posts along cargo bed sides
    for (let pz = 50; pz <= 122; pz += 18) {
      g.box(wx, 28, pz, wx + 2, 46, pz + 2, P.oakDark, 'wood');
      if (detailed) {
        g.box(wx, 26, pz, wx + 2, 29, pz + 2, P.ironDark, 'metal'); // iron stake pocket
      }
    }
    // Three horizontal timber fence slats along each side wall
    for (const sy of [31, 37, 43]) {
      g.box(wx, sy, 48, wx + 2, sy + 2, 123, P.oakMain, 'wood');
    }
  }
  // Front cargo bulkhead wall separating driver bench from empty cargo bed
  g.box(16, 28, 48, 67, 44, 49, P.oakMain, 'wood');

  // 7. Hinged drop-down rear unloading tailgate (z = 122..125, y = 28..43)
  g.box(17, 28, 122, 66, 30, 124, P.oakDark, 'wood');
  g.box(17, 34, 122, 66, 36, 124, P.oakMain, 'wood');
  g.box(17, 40, 122, 66, 42, 124, P.oakMain, 'wood');
  // Vertical tailgate battens & wrought-iron strap hinges
  for (const tx of [24, 41, 58]) {
    g.box(tx, 27, 123, tx + 2, 43, 125, P.ironDark, 'metal');
  }
  if (detailed) {
    // Side iron tailgate latch hooks
    g.box(15, 41, 123, 17, 42, 124, P.brassGold, 'metal');
    g.box(66, 41, 123, 68, 42, 124, P.brassGold, 'metal');
  }

  // 8. Under-chassis lockable iron-strapped toolbox between axles (x = 26..57, y = 14..22, z = 64..84)
  g.box(26, 14, 64, 57, 22, 84, P.oakDark, 'wood');
  g.box(56, 15, 66, 58, 21, 82, P.oakMain, 'wood'); // hinged side access door on +X
  g.box(57, 17, 73, 59, 19, 75, P.brassGold, 'metal'); // brass lock hasp
  if (detailed) {
    g.box(26, 14, 64, 57, 15, 66, P.ironDark, 'metal');
    g.box(26, 14, 82, 57, 15, 84, P.ironDark, 'metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'wheel_front_left_spin',
      targetNode: 'wheel_front_left',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(7), toWorldY(13), toWorldZ(38)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'wheel_front_right_spin',
      targetNode: 'wheel_front_right',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(75), toWorldY(13), toWorldZ(38)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'wheel_rear_left_spin',
      targetNode: 'wheel_rear_left',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(7), toWorldY(17), toWorldZ(104)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'wheel_rear_right_spin',
      targetNode: 'wheel_rear_right',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(75), toWorldY(17), toWorldZ(104)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'rear_tailgate_drop',
      targetNode: 'rear_tailgate',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(42), toWorldY(28), toWorldZ(123)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
    Object.freeze({
      id: 'underbody_toolbox_open',
      targetNode: 'underbody_toolbox',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(57), toWorldY(22), toWorldZ(74)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_driver_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.42, y: 0.0, z: -0.72 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.04, y: 0.0, z: -0.72 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.62, y: 0.0, z: -0.72 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_rear_tailgate',
    part: 'rear_tailgate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.18 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.76 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.38 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_cargo_side',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.48, y: 0.0, z: 0.52 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 0.0, z: 0.52 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.68, y: 0.0, z: 0.52 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_underbody_toolbox',
    part: 'underbody_toolbox',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.42, y: 0.0, z: 0.22 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.04, y: 0.0, z: 0.22 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.62, y: 0.0, z: 0.22 }), yaw: -Math.PI / 2 }),
  }),
]);

// Articulated tailgate/toolbox nodes live in furnishingMeta.articulations; wheels stay in kineticParts.
export const kineticParts = Object.freeze([
  Object.freeze({ id: 'wheel_front_left', node: 'wheel_front_left', kind: 'wheel', axis: 'x', pivot: Object.freeze([toWorldX(7), toWorldY(13), toWorldZ(38)]) }),
  Object.freeze({ id: 'wheel_front_right', node: 'wheel_front_right', kind: 'wheel', axis: 'x', pivot: Object.freeze([toWorldX(75), toWorldY(13), toWorldZ(38)]) }),
  Object.freeze({ id: 'wheel_rear_left', node: 'wheel_rear_left', kind: 'wheel', axis: 'x', pivot: Object.freeze([toWorldX(7), toWorldY(17), toWorldZ(104)]) }),
  Object.freeze({ id: 'wheel_rear_right', node: 'wheel_rear_right', kind: 'wheel', axis: 'x', pivot: Object.freeze([toWorldX(75), toWorldY(17), toWorldZ(104)]) }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'merchant_wagon_dry_bed',
    closedShell: true,
    initialMass: 0,
    capacityL: 1400,
    spillRimY: 1.32,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'merchant_wagon_bed_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.32, z: 0.55 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'merchant_wagon_awning',
    kind: 'cargo_awning',
    material: 'silk',
    color: 0xd9cdb4,
    anchors: Object.freeze([
      Object.freeze([-0.78, 1.38, -0.4]),
      Object.freeze([0.78, 1.38, -0.4]),
      Object.freeze([-0.78, 1.38, 1.6]),
      Object.freeze([0.78, 1.38, 1.6]),
    ]),
    thicknessM: 0.016,
    windResponse: 0.65,
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2.4, 2.2, 3.8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'stake_rail', kind: 'wall', at: Object.freeze([0, 0.784, 0.5]), yaw: 0, sizeM: Object.freeze([0.12, 0.6, 1.8]), options: Object.freeze(['oak_rail']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'wagon_flatbed', floorId: 0, kind: 'hall', x: 0, z: 0.5, hx: 0.75, hz: 1.0, floorY: 0.784, ceiling: 1.1 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'flatbed_center', kind: 'room', at: Object.freeze([0, 0.784, 0.5]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'stake_rail', roomId: 'wagon_flatbed' }),
      ]),
    }),
    Object.freeze({ id: 'oak_rail', kind: 'wall', material: 'timber' }),
  ]),
});

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  fluidContainers,
  clothParts,
  kineticParts,
  build,
  buildVisual,
});
