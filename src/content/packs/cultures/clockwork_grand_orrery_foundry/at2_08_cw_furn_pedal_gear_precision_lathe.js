/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/at2_08_cw_furn_pedal_gear_precision_lathe.js
 * AT2-08 Seat 8 Standalone Atomic Furnishing Module:
 * `c4_cw_furn_pedal_gear_precision_lathe` - 脚踏齿轮精密车床 (Pedal-Driven Precision Gear Lathe).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Clockwork Grand Orrery Foundry cast-iron and brass
 *     pedal-driven precision lathe flush on Y = 0, with twin arched cast-iron machine legs,
 *     treadle foot-pedal linkage, six-spoked cast-iron flywheel and belt riser, twin
 *     machined steel guide ways, left clockwork gear headstock with empty open three-jaw
 *     brass chuck, sliding cross-slide carriage with empty tool post, sliding tailstock
 *     with conical dead-center, bare right walnut staging bench (surfaceTopY = 0.80m), and
 *     an under-bed brass-pulled machinist tool drawer.
 *  2. Zero baked pickupable goods (no baked gear blanks in the chuck, turning chisels,
 *     vernier calipers, oil cans, or brass shavings); all workpieces, cutting tools, and
 *     machined parts attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_cw_furn_pedal_gear_precision_lathe';

const VS = 0.016;
const DIM_X = 104;
const DIM_Y = 84;
const DIM_Z = 48;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.8; // Bare walnut & cast-iron bench deck at y = 50 * 0.016m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'drive_flywheel_spin',
    kind: 'cast_iron_spoked_flywheel',
    pivotMeters: [-0.448, 0.352, 0],
    axis: 'x',
    rangeDeg: [0, 360],
  }),
  Object.freeze({
    id: 'treadle_pedal_rock',
    kind: 'foot_treadle_crank_pedal',
    pivotMeters: [-0.064, 0.128, 0.144],
    axis: 'x',
    rangeDeg: [-15, 18],
  }),
  Object.freeze({
    id: 'tailstock_carriage_slide',
    kind: 'sliding_lathe_tailstock',
    pivotMeters: [0.352, 1.04, -0.016],
    axis: 'x',
    travelMeters: 0.42,
  }),
  Object.freeze({
    id: 'tool_drawer_slide',
    kind: 'underbed_machinist_drawer',
    pivotMeters: [0.224, 0.624, 0.192],
    axis: 'z',
    travelMeters: 0.24,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '脚踏齿轮精密车床',
  nameEn: 'Pedal-Driven Precision Gear Lathe',
  lore: '发条大浑天仪铸造厂制式铸铁与黄铜脚踏精密车床，重型双立脚紧贴地面，配脚踏连杆踏板与铸铁六辐大飞轮、床身精密双导轨、左端齿轮变速箱与空置三爪黄铜卡盘、刀架滑台、右端可滑移尾座顶针及床下空置工具抽屉。',
  category: 'furnishing',
  domain: 'cultures',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.28,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'cultures',
    'clockwork_grand_orrery_foundry',
    'precision_lathe',
    'clockwork_station',
    'atomic_host',
    'at2_08',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 24,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'drive_flywheel',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 360]),
      pivotLocal: Object.freeze([-0.448, 0.352, 0]),
    }),
    Object.freeze({
      node: 'treadle_pedal',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-15, 18]),
      pivotLocal: Object.freeze([-0.064, 0.128, 0.144]),
    }),
    Object.freeze({
      node: 'tailstock_carriage',
      kind: 'slide',
      axis: Object.freeze([1, 0, 0]),
      rangeM: Object.freeze([-0.28, 0.14]),
      pivotLocal: Object.freeze([0.352, 1.04, -0.016]),
    }),
    Object.freeze({
      node: 'tool_drawer',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.24]),
      pivotLocal: Object.freeze([0.224, 0.624, 0.192]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_lathe_station',
      kind: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_chuck_input',
      kind: 'input',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 1.056, z: -0.016 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_gear_output',
      kind: 'output',
      part: 'tailstock_carriage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 1.056, z: -0.016 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_bench_surface',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.54, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.54, y: SURFACE_TOP_Y, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.54, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_tool_drawer',
      kind: 'storage',
      part: 'tool_drawer',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.224, y: 0.624, z: 0.192 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_treadle_drive',
      kind: 'control',
      part: 'treadle_pedal',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.064, y: 0.128, z: 0.144 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0, z: 0.94 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lathe_clockwork_station',
      kind: 'station',
      domain: 'clockwork',
      socket: 'sock_lathe_station',
      at: Object.freeze([0, SURFACE_TOP_Y, 0.36]),
    }),
    Object.freeze({
      id: 'chuck_blank_input',
      kind: 'input',
      socket: 'sock_chuck_input',
      at: Object.freeze([-0.24, 1.056, -0.016]),
      accepts: Object.freeze([
        'brass_ingot',
        'steel_rod',
        'gear_blank',
        'copper_disc',
        'clockwork_shaft',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'machined_gear_output',
      kind: 'output',
      socket: 'sock_gear_output',
      node: 'tailstock_carriage',
      at: Object.freeze([0.22, 1.056, -0.016]),
      accepts: Object.freeze([
        'precision_gear',
        'brass_pinion',
        'escapement_wheel',
        'orrery_ring',
        'clockwork_part',
      ]),
      slots: 4,
    }),
    Object.freeze({
      id: 'lathe_bench_surface',
      kind: 'surface',
      socket: 'sock_bench_surface',
      at: Object.freeze([0.54, SURFACE_TOP_Y, 0]),
      accepts: Object.freeze([
        'turning_chisel',
        'vernier_caliper',
        'oil_can',
        'blueprint_scroll',
        'brass_gear',
      ]),
      clearanceM: Object.freeze([0.34, 0.24, 0.38]),
    }),
    Object.freeze({
      id: 'tool_drawer_storage',
      kind: 'storage',
      socket: 'sock_tool_drawer',
      node: 'tool_drawer',
      at: Object.freeze([0.224, 0.624, 0.192]),
      accepts: Object.freeze(['turning_chisel', 'vernier_caliper', 'oil_can', 'gear_blank', 'brass_file']),
      slots: 8,
    }),
    Object.freeze({
      id: 'treadle_drive_control',
      kind: 'control',
      socket: 'sock_treadle_drive',
      node: 'treadle_pedal',
      at: Object.freeze([-0.064, 0.128, 0.144]),
    }),
  ]),
});

function createPalette() {
  return {
    ironDeep: paint('metal', 0x252b34),
    ironCast: paint('metal', 0x3b4452),
    steelWay: paint('metal', 0x8a97a6),
    brassBright: paint('metal', 0xe2b44b),
    copperRich: paint('metal', 0xb8663a),
    bronzeAged: paint('metal', 0x8f6630),
    walnutDeep: paint('timber', 0x3f291c),
    walnutWarm: paint('timber', 0x6b472f),
    leatherBelt: paint('timber', 0x5c3620),
  };
}

function buildFlywheel(g, P, fx, cy, cz, radius) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      const y = cy + dy;
      const z = cz + dz;
      if (y < 2) continue;
      // Heavy outer cast-iron rim with brass inlay band
      if (dist <= radius && dist >= radius - 2.2) {
        g.box(fx - 1, y, z, fx + 1, y, z, P.ironDeep, MAT_METAL);
        if (dist >= radius - 1.1) {
          g.box(fx, y, z, fx, y, z, P.brassBright, MAT_METAL);
        }
      } else if (dist < radius - 2.2) {
        // Hub & 6 cast spokes
        const ang = Math.atan2(dy, dz);
        const spokeHit = Math.abs(Math.sin(ang * 3)) < 0.18;
        if (dist <= 3.2 || spokeHit) {
          g.box(fx, y, z, fx, y, z, P.ironCast, MAT_METAL);
        }
      }
    }
  }
  g.box(fx - 2, cy - 1, cz - 1, fx + 2, cy + 1, cz + 1, P.brassBright, MAT_METAL);
}

function buildLatheVoxels(g, P) {
  // 1. Heavy cast-iron twin A-frame machine legs flush on Y = 0 (left x = 14, right x = 89)
  for (const lx of [14, 89]) {
    // Broad bolted cast-iron floor pads flush at Y = 0
    g.box(lx - 4, 0, 8, lx + 4, 3, 39, P.ironDeep, MAT_METAL);
    g.box(lx - 3, 4, 10, lx + 3, 6, 37, P.ironCast, MAT_METAL);
    // Brass floor anchor bolts
    for (const bz of [10, 37]) {
      g.box(lx - 3, 4, bz, lx - 3, 4, bz, P.brassBright, MAT_METAL);
      g.box(lx + 3, 4, bz, lx + 3, 4, bz, P.brassBright, MAT_METAL);
    }
    // Twin front & rear cast-iron leg columns with central gothic lightening arch
    g.box(lx - 2, 6, 12, lx + 2, 46, 17, P.ironCast, MAT_METAL);
    g.box(lx - 2, 6, 30, lx + 2, 46, 35, P.ironCast, MAT_METAL);
    g.box(lx - 2, 36, 17, lx + 2, 46, 30, P.ironDeep, MAT_METAL);
    g.box(lx - 2, 16, 17, lx + 2, 20, 30, P.ironDeep, MAT_METAL);
  }

  // 2. Lower crankshaft axle, 6-spoked flywheel & foot treadle linkage (y = 4..36)
  // Horizontal steel crankshaft spanning between the two legs (y = 21..23, z = 23..25)
  g.box(16, 21, 23, 87, 23, 25, P.steelWay, MAT_METAL);
  // Large cast-iron & brass flywheel on left side of crankshaft (x = 24, y = 22, z = 24, r = 14)
  buildFlywheel(g, P, 24, 22, 24, 14);
  // Vertical leather drive belt rising from flywheel up to headstock pulley
  g.box(23, 35, 19, 25, 62, 20, P.leatherBelt);
  g.box(23, 35, 28, 25, 62, 29, P.leatherBelt);

  // Rear pivot bar & hinged cast-iron slatted foot treadle pedal (x = 30..74, z = 14..38)
  g.box(16, 6, 14, 87, 8, 16, P.ironDeep, MAT_METAL);
  g.box(32, 6, 16, 35, 8, 35, P.ironCast, MAT_METAL);
  g.box(68, 6, 16, 71, 8, 35, P.ironCast, MAT_METAL);
  // Slanted foot treadle grid plate at front (y = 7..10, z = 27..38)
  g.box(30, 7, 28, 73, 9, 38, P.ironDeep, MAT_METAL);
  for (let tx = 34; tx <= 69; tx += 6) {
    g.box(tx, 9, 29, tx + 2, 10, 37, P.brassBright, MAT_METAL);
  }
  // Brass pitman connecting rod linking treadle to crankshaft eccentric
  g.box(32, 9, 23, 34, 22, 25, P.brassBright, MAT_METAL);

  // 3. Under-bed brass-pulled machinist tool drawer (x = 54..82, y = 34..45, z = 14..35)
  g.box(54, 34, 14, 82, 45, 35, P.walnutDeep);
  g.box(56, 36, 35, 80, 43, 36, P.walnutWarm);
  g.box(64, 39, 36, 72, 40, 37, P.brassBright, MAT_METAL);
  g.box(67, 39, 37, 69, 40, 38, P.bronzeAged, MAT_METAL);

  // 4. Main oiled walnut & cast-iron lathe bench deck (y = 46..50 -> surfaceTopY = 0.80m)
  g.box(8, 46, 10, 96, 49, 38, P.walnutDeep);
  g.box(10, 49, 11, 94, 50, 37, P.walnutWarm);
  // Brass rim molding along front bench apron
  g.box(8, 48, 38, 96, 49, 38, P.brassBright, MAT_METAL);

  // 5. Twin machined steel prismatic guide ways & front bronze leadscrew (x = 16..76, y = 51..54)
  g.box(16, 51, 16, 76, 54, 19, P.steelWay, MAT_METAL);
  g.box(16, 51, 27, 76, 54, 30, P.steelWay, MAT_METAL);
  g.box(16, 51, 19, 76, 52, 27, P.ironDeep, MAT_METAL);
  // Front bronze precision leadscrew & end bearing pillow blocks
  g.box(14, 51, 32, 78, 52, 33, P.bronzeAged, MAT_METAL);
  for (const bx of [15, 76]) {
    g.box(bx, 50, 31, bx + 2, 54, 34, P.brassBright, MAT_METAL);
  }

  // 6. Left-end clockwork gear headstock & empty open three-jaw brass chuck (x = 12..34)
  g.box(12, 55, 14, 28, 75, 32, P.ironDeep, MAT_METAL);
  g.box(13, 57, 15, 27, 73, 31, P.copperRich, MAT_METAL);
  g.box(14, 75, 16, 26, 77, 30, P.brassBright, MAT_METAL);
  // Exposed left-flank index gear train (x = 10..11)
  g.box(10, 61, 18, 11, 71, 28, P.brassBright, MAT_METAL);
  g.box(10, 56, 20, 11, 61, 25, P.bronzeAged, MAT_METAL);
  // Front brass speed-selector dial & lever
  g.box(18, 63, 32, 22, 67, 33, P.brassBright, MAT_METAL);
  g.box(20, 65, 33, 21, 70, 34, P.steelWay, MAT_METAL);

  // Spindle nose & empty open three-jaw brass scroll chuck (x = 29..34, center y = 66, z = 23)
  g.box(28, 64, 21, 30, 68, 25, P.steelWay, MAT_METAL);
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 5.2 && dist >= 2.1) {
        g.box(31, 66 + dy, 23 + dz, 33, 66 + dy, 23 + dz, P.brassBright, MAT_METAL);
      }
    }
  }
  // 3 distinct stepped steel chuck jaws around empty hollow center bore (ZERO baked gear blank!)
  g.box(34, 69, 22, 35, 71, 24, P.steelWay, MAT_METAL);
  g.box(34, 62, 18, 35, 64, 20, P.steelWay, MAT_METAL);
  g.box(34, 62, 26, 35, 64, 28, P.steelWay, MAT_METAL);

  // 7. Center cross-slide tool-post carriage (x = 42..53, y = 52..67, empty tool post)
  g.box(42, 53, 15, 53, 57, 34, P.ironCast, MAT_METAL);
  g.box(44, 58, 18, 51, 61, 31, P.steelWay, MAT_METAL);
  // Empty 4-way brass tool-post clamp & top T-bolt (ZERO baked cutting chisel!)
  g.box(46, 62, 21, 49, 66, 25, P.brassBright, MAT_METAL);
  g.box(45, 67, 22, 50, 68, 24, P.steelWay, MAT_METAL);
  // Twin front brass micrometer handwheels on carriage apron
  g.box(43, 52, 35, 47, 56, 37, P.brassBright, MAT_METAL);
  g.box(49, 55, 34, 52, 58, 36, P.bronzeAged, MAT_METAL);

  // 8. Right-end sliding tailstock & hardened conical dead-center (x = 60..76, y = 55..73)
  g.box(64, 55, 16, 75, 62, 30, P.ironCast, MAT_METAL);
  g.box(65, 63, 19, 75, 70, 27, P.ironDeep, MAT_METAL);
  g.box(68, 70, 22, 71, 73, 24, P.brassBright, MAT_METAL); // top quill lock lever
  // Tapered hardened-steel dead-center pointing left toward empty chuck
  g.box(61, 65, 22, 64, 67, 24, P.steelWay, MAT_METAL);
  g.box(59, 66, 23, 60, 66, 23, P.steelWay, MAT_METAL);
  // Rear brass tailstock feed handwheel (x = 76..79)
  g.box(76, 65, 22, 77, 67, 24, P.bronzeAged, MAT_METAL);
  g.box(78, 62, 19, 79, 70, 27, P.brassBright, MAT_METAL);
  g.box(78, 64, 21, 79, 68, 25, 0);
}

function alignFloorToZero(handle) {
  if (!handle?.object3D) return;
  const buffers = Array.isArray(handle.object3D.buffers) ? handle.object3D.buffers : [];
  let minY = Infinity;
  for (let i = 0; i < buffers.length; i += 1) {
    const pos = buffers[i]?.positions;
    if (!pos) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  buildLatheVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  handle.groundOffsetY = 0;

  return handle;
}
