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

function __origBuildW13(id = entryId, ctx = {}) {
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

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c6_mnt_merchant_four_wheel_wagon', 'land_carriage'); }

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
