/**
 * c11_veh_birch_carved_outing_cart - 白桦雕花游春敞篷马车 (Carved Silver-Birch Open Excursion Phaeton)
 * AT2-07 Seat 2 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host open-top excursion carriage: zero baked picnic hampers, flower bouquets, parasols,
 *   teapots, or luggage trunks; all passengers and outing gear dock through atomicSpec ports
 * - Four slender iron-shod spoked silver-birch wheels grounded flush at Y = 0.0m (smaller front
 *   wheels, taller rear wheels) paired with curved steel elliptical leaf-spring suspension
 * - Carved silver-birch openwork lattice sideboards, low left/right side entry doors, iron-and-birch
 *   side foot-steps, curved dashboard splash-guard with brass rein rail, and twin birch pulling shafts
 * - Empty front driver and rear passenger tufted leather bench seats with an under-bench hinged
 *   storage locker (rear_seat_locker) and a slatted rear luggage carrier tray
 * - Full v1 atomicSpec validated by readAtomicSpec: dual bench seats, rein control, rear luggage
 *   cargo bay, luggage tray surface, and 6-slot under-seat storage matching storageProfile.slots
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.022;
const W = 84;
const H = 64;
const D = 128;

const CX = 42;
const CZ = 64;

const LUGGAGE_TRAY_Y = 29;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c11_veh_birch_carved_outing_cart';

export const spec = Object.freeze({
  id: entryId,
  name: '白桦雕花游春敞篷马车',
  nameEn: 'Carved Silver-Birch Open Excursion Phaeton',
  category: 'vehicle',
  functionalSlotType: 'land_carriage',
  lore: '浅色白桦木精雕藤蔓镂空围栏的轻盈双排敞篷游春马车，配细辐条包铁木轮、弧形钢板弹簧减震、前后双排皮革软垫空座椅、侧向踏脚蹬板、双拉车木辕与车尾空置行李架托盘。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 3,
  heightM: toWorldY(58),
  palette: Object.freeze({
    birchPale: 0xe6dcc8,
    birchWarm: 0xc8b18c,
    walnutTrim: 0x614029,
    leatherTan: 0x8f5638,
    leatherCushion: 0xb07551,
    steelSpring: 0x353b45,
    brassGold: 0xdca944,
    sageAccent: 0x4b7f6c,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(LUGGAGE_TRAY_Y),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'under_bench_outing_locker',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'side_entry_door_left',
      kind: 'hinge_door',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(16), toWorldY(33), toWorldZ(54)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
    Object.freeze({
      node: 'side_entry_door_right',
      kind: 'hinge_door',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(67), toWorldY(33), toWorldZ(54)]),
      minRad: -1.5708,
      maxRad: 0,
    }),
    Object.freeze({
      node: 'rear_seat_locker',
      kind: 'hinge_lid',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(42), toWorldY(34), toWorldZ(87)]),
      minRad: 0,
      maxRad: 1.3963,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_driver_seat',
      actionId: 'drive_birch_outing_cart',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -1.32, y: 0.0, z: -0.44 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.94, y: 0.0, z: -0.44 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -1.48, y: 0.0, z: -0.44 }),
      }),
      yawRad: Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_passenger_seat',
      actionId: 'sit_birch_outing_cart',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 1.32, y: 0.0, z: 0.36 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.94, y: 0.0, z: 0.36 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 1.48, y: 0.0, z: 0.36 }),
      }),
      yawRad: -Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_rear_luggage',
      actionId: 'load_outing_luggage',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.56 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.24 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.72 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_seat_locker',
      actionId: 'open_under_seat_locker',
      part: 'rear_seat_locker',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 1.3, y: 0.0, z: 0.42 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.92, y: 0.0, z: 0.42 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 1.46, y: 0.0, z: 0.42 }),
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
      socket: 'sock_driver_seat',
      at: [toWorldX(42), toWorldY(36), toWorldZ(43)],
    },
    {
      id: 'passenger_bench_seat',
      kind: 'seat',
      socket: 'sock_passenger_seat',
      at: [toWorldX(42), toWorldY(36), toWorldZ(80)],
    },
    {
      id: 'rein_driver_control',
      kind: 'control',
      socket: 'sock_driver_seat',
      at: [toWorldX(42), toWorldY(45), toWorldZ(28)],
    },
    {
      id: 'rear_luggage_rack_cargo',
      kind: 'cargo',
      socket: 'sock_rear_luggage',
      at: [toWorldX(42), toWorldY(LUGGAGE_TRAY_Y), toWorldZ(110)],
      accepts: ['picnic_basket', 'luggage_trunk', 'travel_bag', 'flower_bouquet', 'parasol', 'produce_basket', 'cargo_crate', 'crate', 'parcel', 'tied_parcel', 'burlap_sack'],
      clearanceM: [0.92, 0.58, 0.4],
    },
    {
      id: 'rear_luggage_tray_surface',
      kind: 'surface',
      socket: 'sock_rear_luggage',
      at: [toWorldX(42), toWorldY(LUGGAGE_TRAY_Y), toWorldZ(110)],
      accepts: ['picnic_basket', 'tea_set', 'flower_bouquet', 'parasol', 'travel_bag'],
      clearanceM: [0.9, 0.42, 0.34],
    },
    {
      id: 'under_seat_locker_storage',
      kind: 'storage',
      socket: 'sock_seat_locker',
      node: 'rear_seat_locker',
      at: [toWorldX(42), toWorldY(30), toWorldZ(80)],
      accepts: ['picnic_basket', 'tea_set', 'blanket_roll', 'parasol', 'travel_bag'],
      slots: 6,
    },
  ],
};

function drawSlenderWheel(g, x0, x1, cy, cz, radius, P, detailed) {
  const rimInner = radius - 2.2;
  const tireInner = radius - 1.1;
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= radius && dist >= rimInner) {
        const y = cy + dy;
        const z = cz + dz;
        if (y >= 0 && y < H && z >= 0 && z < D) {
          const isTire = dist >= tireInner;
          g.box(x0, y, z, x1, y, z, isTire ? P.steelSpring : P.birchPale, isTire ? 'metal' : 'wood');
        }
      }
    }
  }
  // Turned birch hub & brass axle cap
  g.box(x0 - 1, cy - 2, cz - 2, x1 + 1, cy + 2, cz + 2, P.birchWarm, 'wood');
  g.box(x0 - 1, cy - 1, cz - 1, x1 + 1, cy + 1, cz + 1, P.brassGold, 'metal');

  // Slender cardinal spokes
  g.box(x0 + 1, cy - Math.floor(rimInner), cz, x1 - 1, cy + Math.floor(rimInner), cz, P.birchPale, 'wood');
  g.box(x0 + 1, cy, cz - Math.floor(rimInner), x1 - 1, cy, cz + Math.floor(rimInner), P.birchPale, 'wood');

  // Diagonal spokes in LOD0 for airy carriage craftsmanship
  if (detailed) {
    const dMax = Math.floor(rimInner * 0.72);
    for (let d = -dMax; d <= dMax; d += 1) {
      g.box(x0 + 1, cy + d, cz + d, x1 - 1, cy + d, cz + d, P.birchPale, 'wood');
      g.box(x0 + 1, cy + d, cz - d, x1 - 1, cy + d, cz - d, P.birchPale, 'wood');
    }
  }
}

function drawLeafSpring(g, x, axleY, cz, halfSpan, P) {
  // Elliptical steel leaf-spring suspension arch between axle and carriage bed
  for (let dz = -halfSpan; dz <= halfSpan; dz += 1) {
    const t = dz / halfSpan;
    const archUp = Math.round((1 - t * t) * 4);
    const yLower = axleY + 1 + Math.round(t * t * 3);
    const yUpper = axleY + 4 + archUp;
    g.box(x, yLower, cz + dz, x + 1, yLower, cz + dz, P.steelSpring, 'metal');
    g.box(x, yUpper, cz + dz, x + 1, yUpper, cz + dz, P.steelSpring, 'metal');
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

  // 1. Four slender iron-shod spoked birch wheels grounded flush at Y = 0
  // Front wheels: radius 13, center y = 13, z = 38
  drawSlenderWheel(g, 7, 9, 13, 38, 13, P, detailed);
  drawSlenderWheel(g, 74, 76, 13, 38, 13, P, detailed);
  // Rear wheels: radius 16, center y = 16, z = 90
  drawSlenderWheel(g, 7, 9, 16, 90, 16, P, detailed);
  drawSlenderWheel(g, 74, 76, 16, 90, 16, P, detailed);

  // Transverse wrought-iron axles
  g.box(9, 12, 37, 74, 14, 39, P.steelSpring, 'metal');
  g.box(9, 15, 89, 74, 17, 91, P.steelSpring, 'metal');

  // 2. Curved steel elliptical leaf-spring suspension & longitudinal chassis beams
  for (const sx of [18, 64]) {
    drawLeafSpring(g, sx, 14, 38, 9, P);
    drawLeafSpring(g, sx, 16, 90, 10, P);
    g.box(sx, 22, 26, sx + 2, 24, 102, P.walnutTrim, 'wood');
  }

  // 3. Twin graceful pale-birch pulling shafts & whiffletree crossbar (z = 2..32)
  for (const px of [24, 58]) {
    for (let z = 2; z <= 32; z += 1) {
      const sy = Math.round(18 + ((32 - z) / 30) * 5);
      g.box(px, sy, z, px + 1, sy + 1, z, P.birchPale, 'wood');
    }
    if (detailed) {
      g.box(px, 23, 2, px + 1, 24, 4, P.brassGold, 'metal'); // brass tip ferrule
    }
  }
  // Curved whiffletree singletree bar at z = 14..16
  g.box(23, 20, 14, 60, 21, 16, P.birchWarm, 'wood');
  g.box(40, 20, 16, 43, 21, 26, P.steelSpring, 'metal'); // drawbar link

  // 4. Open-top silver-birch phaeton floor deck & side entry foot-steps (y = 24..27, z = 26..100)
  g.box(16, 24, 26, 67, 27, 100, P.birchWarm, 'wood');
  g.box(18, 27, 28, 65, 27, 98, P.birchPale, 'wood');
  // Side iron-and-birch entry foot-steps (y = 14..16, z = 55..65)
  for (const [stepX0, stepX1, hangerX] of [
    [10, 15, 15],
    [68, 73, 67],
  ]) {
    g.box(stepX0, 14, 55, stepX1, 15, 65, P.birchWarm, 'wood');
    g.box(stepX0, 14, 55, stepX1, 14, 65, P.steelSpring, 'metal');
    g.box(hangerX, 15, 56, hangerX + 1, 24, 57, P.steelSpring, 'metal');
    g.box(hangerX, 15, 63, hangerX + 1, 24, 64, P.steelSpring, 'metal');
  }

  // 5. Carved pale-birch openwork lattice sideboards & low side entry doors (y = 28..42)
  for (const sx of [16, 66]) {
    // Lower skirt rail & upper walnut handrail
    g.box(sx, 28, 28, sx + 1, 31, 98, P.birchPale, 'wood');
    g.box(sx, 40, 28, sx + 1, 42, 53, P.walnutTrim, 'wood');
    g.box(sx, 40, 67, sx + 1, 42, 98, P.walnutTrim, 'wood');
    // Low side entry door panel between z = 54..66 (shorter height y = 28..37 for easy boarding)
    g.box(sx, 28, 54, sx + 1, 37, 66, P.birchPale, 'wood');
    g.box(sx, 36, 54, sx + 1, 37, 66, P.walnutTrim, 'wood');
    if (detailed) {
      g.box(sx, 33, 64, sx + 1, 34, 65, P.brassGold, 'metal'); // door latch handle
    }
    // Openwork carved vine-lattice balusters along front & rear side panels
    const latticeStep = detailed ? 4 : 8;
    for (let lz = 30; lz <= 96; lz += latticeStep) {
      if (lz >= 54 && lz <= 66) continue;
      g.box(sx, 31, lz, sx + 1, 40, lz + 1, P.birchPale, 'wood');
      if (detailed && lz + 2 <= 96 && !(lz + 2 >= 53 && lz + 2 <= 67)) {
        g.box(sx, 35, lz + 2, sx + 1, 36, lz + 2, P.sageAccent, 'wood'); // carved vine rosette inlay
      }
    }
  }

  // Front curved birch dashboard splash-guard & brass rein-rail (z = 26..29, y = 28..45)
  g.box(16, 28, 26, 67, 42, 28, P.birchPale, 'wood');
  g.box(17, 42, 26, 66, 43, 28, P.walnutTrim, 'wood');
  // Brass rein-guard rail mounted above dashboard
  g.box(22, 44, 27, 23, 46, 27, P.brassGold, 'metal');
  g.box(60, 44, 27, 61, 46, 27, P.brassGold, 'metal');
  g.box(22, 46, 27, 61, 46, 27, P.brassGold, 'metal');

  // 6. Front driver & rear passenger empty tufted leather bench seats (zero baked items)
  // Front bench (z = 36..51, cushion top at y = 36)
  g.box(18, 28, 37, 65, 33, 50, P.birchWarm, 'wood');
  g.box(19, 34, 37, 64, 36, 49, P.leatherTan, 'cloth');
  g.box(20, 36, 38, 63, 36, 48, P.leatherCushion, 'cloth');
  // Front bench low backrest (z = 49..52, y = 36..49)
  g.box(18, 36, 50, 65, 49, 52, P.birchPale, 'wood');
  g.box(20, 38, 49, 63, 47, 50, P.leatherCushion, 'cloth');
  g.box(18, 48, 50, 65, 50, 52, P.walnutTrim, 'wood');

  // Rear passenger bench (z = 74..90, cushion top at y = 36) + enclosed under-seat locker
  g.box(18, 28, 74, 65, 33, 90, P.birchWarm, 'wood');
  if (detailed) {
    // Under-seat locker door trim & brass latch on front face of rear bench base (z = 74)
    g.box(24, 29, 73, 59, 32, 74, P.birchPale, 'wood');
    g.box(40, 30, 73, 43, 31, 73, P.brassGold, 'metal');
  }
  g.box(19, 34, 74, 64, 36, 88, P.leatherTan, 'cloth');
  g.box(20, 36, 75, 63, 36, 87, P.leatherCushion, 'cloth');
  // Tall scrolled rear backrest (z = 88..92, y = 36..56)
  g.box(18, 36, 89, 65, 54, 92, P.birchPale, 'wood');
  g.box(20, 38, 88, 63, 52, 89, P.leatherCushion, 'cloth');
  g.box(17, 53, 89, 66, 56, 92, P.walnutTrim, 'wood');
  if (detailed) {
    // Brass carriage lamp stanchions on rear seat corners (empty mounting brackets, zero baked lanterns)
    g.box(16, 44, 91, 17, 49, 92, P.brassGold, 'metal');
    g.box(66, 44, 91, 67, 49, 92, P.brassGold, 'metal');
  }

  // 7. Rear empty slatted luggage rack tray (x = 20..63, y = 25..34, z = 101..119)
  g.box(20, 26, 101, 63, 28, 119, P.walnutTrim, 'wood');
  if (detailed) {
    for (let lx = 22; lx <= 61; lx += 5) {
      g.box(lx, 28, 102, lx + 2, 28, 118, P.birchPale, 'wood');
    }
  } else {
    g.box(22, 28, 102, 61, 28, 118, P.birchPale, 'wood');
  }
  // Low brass perimeter guard rail around the empty luggage tray (y = 29..33)
  for (const gx of [20, 63]) {
    g.box(gx, 29, 102, gx, 33, 102, P.brassGold, 'metal');
    g.box(gx, 29, 118, gx, 33, 118, P.brassGold, 'metal');
    g.box(gx, 33, 102, gx, 33, 118, P.brassGold, 'metal');
  }
  g.box(20, 33, 118, 63, 33, 118, P.brassGold, 'metal');
  // Iron support brackets under luggage tray
  for (const bx of [24, 59]) {
    g.box(bx, 23, 98, bx + 1, 26, 116, P.steelSpring, 'metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'wheel_front_left_spin',
      targetNode: 'wheel_front_left',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(8), toWorldY(13), toWorldZ(38)]),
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
      pivot: Object.freeze([toWorldX(8), toWorldY(16), toWorldZ(90)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'wheel_rear_right_spin',
      targetNode: 'wheel_rear_right',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(75), toWorldY(16), toWorldZ(90)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'side_entry_door_left_hinge',
      targetNode: 'side_entry_door_left',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(16), toWorldY(33), toWorldZ(54)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
    Object.freeze({
      id: 'side_entry_door_right_hinge',
      targetNode: 'side_entry_door_right',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(67), toWorldY(33), toWorldZ(54)]),
      minRad: -1.5708,
      maxRad: 0,
    }),
    Object.freeze({
      id: 'rear_seat_locker_hinge',
      targetNode: 'rear_seat_locker',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(42), toWorldY(34), toWorldZ(87)]),
      minRad: 0,
      maxRad: 1.3963,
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
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}
