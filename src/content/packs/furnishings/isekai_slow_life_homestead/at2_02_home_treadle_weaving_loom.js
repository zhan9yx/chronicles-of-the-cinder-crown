/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_treadle_weaving_loom.js
 * AT2-02 Seat 10 Standalone Atomic Furnishing Module:
 * `c6_home_treadle_weaving_loom` - 脚踏木织布机 (Cherrywood Four-Treadle Handweaving Loom).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: double-frame mortise-and-tenon cherrywood and honey-oak floor
 *     loom with wrought-iron floor shoes resting flush on Y = 0, overhead castle crossbeam with
 *     brass harness pulleys, bare octagonal rear warp beam and front cloth take-up roller with
 *     forged-iron ratchet gears, chamfered breast beam, suspended dual heddle frames with empty
 *     wire heddles (`heddle_harness_bank`), swinging overhead-pivoted steel-reed beater frame
 *     (`batten_reed_frame`), four-treadle hinged foot pedal bank (`treadle_pedal_bank`), and an
 *     integrated cherrywood weaver's bench with an empty slatted under-seat supply tray.
 *  2. Strictly zero baked pickupable goods (no baked yarn baskets, wool skeins, finished cloth
 *     bolts, woven runner drapes, or loose flying shuttles); all yarn inputs, woven cloth outputs,
 *     shuttles, seating, and loom controls bind dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 4`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_treadle_weaving_loom';

const VS = 0.016; // 16mm fine hardwood loom joinery grain
const DIM_X = 114; // 1.824m width
const DIM_Y = 112; // 1.792m height
const DIM_Z = 98; // 1.568m depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +(56 * VS).toFixed(4); // 0.896m front breast beam top

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'heddle_harness_bank_lift',
    kind: 'reciprocating_heddle_frames',
    node: 'heddle_harness_bank',
    pivotMeters: [toLocalX(57), toLocalY(60), toLocalZ(38)],
    axis: 'y',
    travelMeters: 0.08,
  }),
  Object.freeze({
    id: 'batten_reed_frame_swing',
    kind: 'overhead_pivoted_beater',
    node: 'batten_reed_frame',
    pivotMeters: [toLocalX(57), toLocalY(96), toLocalZ(51)],
    axis: 'x',
    swingDeg: 14,
  }),
  Object.freeze({
    id: 'treadle_pedal_bank_pivot',
    kind: 'hinged_foot_treadles',
    node: 'treadle_pedal_bank',
    pivotMeters: [toLocalX(57), toLocalY(5), toLocalZ(20)],
    axis: 'x',
    swingDeg: 18,
  }),
  Object.freeze({
    id: 'shuttle_race_travel_channel',
    kind: 'shuttle_race_metadata',
    pivotMeters: [toLocalX(57), toLocalY(52), toLocalZ(52)],
    axis: 'x',
    travelMeters: 0.96,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '脚踏木织布机',
  nameEn: 'Cherrywood Four-Treadle Handweaving Loom',
  lore: '双框架樱桃木榫卯高架脚踏织布机，配备黄铜滑轮顶梁、前后棘轮经轴与卷布轴、悬吊式双综框与钢筘打纬座、底部四联脚踏连杆以及一体木质织工坐凳与凳下空置纱托，静待上经穿综与往复织布。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'brewing_artisan_workshop',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 1.712,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'workshop',
    'weaving_loom',
    'textiles',
    'concord_emerald_bough',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 4,
    capacityKg: 24,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'heddle_harness_bank',
      kind: 'slide',
      axis: Object.freeze([0, 1, 0]),
      rangeM: Object.freeze([-0.08, 0.08]),
      pivot: Object.freeze([toLocalX(57), toLocalY(60), toLocalZ(38)]),
    }),
    Object.freeze({
      node: 'batten_reed_frame',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([-14, 14]),
      pivot: Object.freeze([toLocalX(57), toLocalY(96), toLocalZ(51)]),
    }),
    Object.freeze({
      node: 'treadle_pedal_bank',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 18]),
      pivot: Object.freeze([toLocalX(57), toLocalY(5), toLocalZ(20)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_sit_weaver_bench',
      actionId: 'weave_linen_at_treadle_loom',
      actorAnchor: 'pelvis',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.496, z: 0.464 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.18 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_batten_beater_operate',
      actionId: 'operate_loom_beater',
      part: 'batten_reed_frame',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.18 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_treadle_pedals_operate',
      actionId: 'press_loom_treadles',
      part: 'treadle_pedal_bank',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.18 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_heddle_harness_adjust',
      actionId: 'adjust_loom_heddles',
      part: 'heddle_harness_bank',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0.0, z: -0.176 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 0.0, z: -0.176 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 0.0, z: -0.176 }) }),
      yawRad: -Math.PI * 0.5,
    }),
    Object.freeze({
      id: 'sock_rear_warp_beam',
      actionId: 'load_warp_yarn',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.18 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_under_bench_storage',
      actionId: 'access_weaver_storage',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.8 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.18 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_weaving',
      kind: 'station',
      socket: 'sock_sit_weaver_bench',
      at: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(63)]),
      domain: 'weaving',
    }),
    Object.freeze({
      id: 'seat_weaver_bench',
      kind: 'seat',
      socket: 'sock_sit_weaver_bench',
      at: Object.freeze([0.0, toLocalY(31), toLocalZ(78)]),
    }),
    Object.freeze({
      id: 'input_warp_yarn',
      kind: 'input',
      socket: 'sock_rear_warp_beam',
      at: Object.freeze([0.0, toLocalY(51), toLocalZ(16)]),
      slots: 4,
      accepts: Object.freeze(['yarn_skein', 'linen_thread', 'wool_yarn', 'silk_spool', 'dye_thread']),
    }),
    Object.freeze({
      id: 'output_woven_cloth',
      kind: 'output',
      socket: 'sock_sit_weaver_bench',
      at: Object.freeze([0.0, toLocalY(33), toLocalZ(56)]),
      slots: 4,
      accepts: Object.freeze(['woven_cloth', 'linen_bolt', 'tapestry_runner', 'wool_fabric']),
    }),
    Object.freeze({
      id: 'control_batten_beater',
      kind: 'control',
      socket: 'sock_batten_beater_operate',
      node: 'batten_reed_frame',
      at: Object.freeze([0.0, toLocalY(57), toLocalZ(51)]),
    }),
    Object.freeze({
      id: 'control_treadle_pedals',
      kind: 'control',
      socket: 'sock_treadle_pedals_operate',
      node: 'treadle_pedal_bank',
      at: Object.freeze([0.0, toLocalY(11), toLocalZ(54)]),
    }),
    Object.freeze({
      id: 'control_heddle_harness',
      kind: 'control',
      socket: 'sock_heddle_harness_adjust',
      node: 'heddle_harness_bank',
      at: Object.freeze([0.0, toLocalY(60), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'surface_breast_beam_ledge',
      kind: 'surface',
      socket: 'sock_sit_weaver_bench',
      at: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(63)]),
      clearanceM: Object.freeze([1.04, 0.28, 0.16]),
      accepts: Object.freeze(['weaving_shuttle', 'bobbin_spool', 'shears', 'small_prop']),
    }),
    Object.freeze({
      id: 'storage_under_bench_tray',
      kind: 'storage',
      socket: 'sock_under_bench_storage',
      at: Object.freeze([0.0, toLocalY(13), toLocalZ(78)]),
      slots: 4,
      accepts: Object.freeze(['yarn_skein', 'weaving_shuttle', 'bobbin_spool', 'woven_cloth']),
    }),
  ]),
});

function createPalette() {
  return {
    cherryWarm: paint('timber', 0x7d4c33),
    cherryLight: paint('timber', 0x996142),
    cherryDark: paint('timber', 0x543120),
    oakHoney: paint('timber', 0xa87a4a),
    beechLight: paint('timber', 0xc79e69),
    hempCord: paint('silk', 0xb8a37b),
    wroughtIron: paint('metal', 0x363a42),
    steelReed: paint('metal', 0x8a929c),
    brassGold: paint('metal', 0xd6ae4e),
  };
}

function buildDoubleCastleFrameAndBeams(g, P) {
  // 1. Grounded mortised floor sleeper skids & 4 heavy cherrywood upright corner posts (y = 0..103)
  for (const px of [18, 90]) {
    // Full-length side floor sleeper skid resting flush on Y = 0 (z = 11..84, y = 0..4)
    g.box(px, 0, 11, px + 5, 4, 84, P.cherryDark, 'timber');
    // Forged-iron floor-guard shoes at skid ends resting at Y = 0
    g.box(px, 0, 11, px + 5, 1, 15, P.wroughtIron, 'forged_metal');
    g.box(px, 0, 80, px + 5, 1, 84, P.wroughtIron, 'forged_metal');

    // Front & rear upright corner posts (z = 14..19 and z = 60..65, y = 4..100)
    for (const pz of [14, 60]) {
      g.box(px, 4, pz, px + 5, 99, pz + 5, P.cherryWarm, 'timber');
      // Molded finial cap atop post (y = 100..103)
      g.box(px - 1, 100, pz - 1, px + 6, 102, pz + 6, P.cherryDark, 'endgrain');
      g.box(px + 1, 103, pz + 1, px + 4, 104, pz + 4, P.brassGold, 'brass');
    }

    // Side structural rails: lower tie-rail, mid breast-level rail, top castle tie-rail
    g.box(px + 1, 15, 20, px + 4, 19, 59, P.cherryDark, 'timber');
    g.box(px, 48, 13, px + 5, 53, 66, P.cherryLight, 'timber');
    g.box(px + 1, 95, 13, px + 4, 99, 66, P.cherryLight, 'timber');

    // Diagonal mortised knee braces stiffen the tall loom castle
    for (let i = 0; i < 6; i += 1) {
      g.box(px + 1, 87 + i, 20 + i, px + 4, 89 + i, 22 + i, P.cherryDark, 'timber');
      g.box(px + 1, 87 + i, 58 - i, px + 4, 89 + i, 60 - i, P.cherryDark, 'timber');
    }
  }

  // Rear & front lower transverse floor stretchers tying left & right skids
  g.box(24, 1, 15, 89, 5, 19, P.cherryDark, 'timber');
  g.box(24, 1, 61, 89, 5, 65, P.cherryDark, 'timber');

  // 2. Overhead Castle Pulley Crossbeam & 3 Brass Pulley Sheaves (y = 96..106, z = 34..42)
  g.box(16, 96, 34, 97, 101, 42, P.cherryLight, 'timber');
  g.box(18, 101, 35, 95, 102, 41, P.cherryDark, 'timber');
  for (const rx of [34, 57, 80]) {
    g.box(rx - 2, 102, 36, rx + 2, 106, 40, P.wroughtIron, 'forged_metal');
    g.box(rx - 1, 103, 35, rx + 1, 105, 41, P.brassGold, 'brass');
  }

  // 3. Bare Turned Rear Warp Beam (z = 16..18, y = 48..54) & Forged-Iron Ratchet Gear (NO baked yarn!)
  g.box(24, 49, 15, 89, 53, 19, P.oakHoney, 'timber');
  g.box(24, 48, 16, 89, 54, 18, P.beechLight, 'timber'); // octagonal turned beam flats
  // Wooden warp beam end flanges
  g.box(25, 45, 12, 26, 57, 22, P.cherryDark, 'endgrain');
  g.box(87, 45, 12, 88, 57, 22, P.cherryDark, 'endgrain');
  // Right-side forged-iron toothed ratchet wheel & pawl
  g.box(96, 46, 13, 99, 56, 21, P.wroughtIron, 'forged_metal');
  g.box(99, 50, 16, 101, 52, 18, P.brassGold, 'brass');

  // 4. Front Chamfered Breast Beam (y = 51..55 -> surfaceTopY = 0.896m) & Bare Cloth Take-Up Roller
  g.box(17, 51, 61, 96, 55, 65, P.beechLight, 'timber');
  g.box(17, 55, 62, 96, 55, 64, P.oakHoney, 'timber');
  // Bare lower front cloth take-up roller (z = 54..58, y = 30..35; NO baked cloth bolt!)
  g.box(24, 31, 54, 89, 34, 58, P.oakHoney, 'timber');
  g.box(24, 30, 55, 89, 35, 57, P.beechLight, 'timber');
  g.box(96, 28, 52, 99, 37, 60, P.wroughtIron, 'forged_metal'); // take-up iron ratchet gear
}

function buildHeddlesBeaterTreadlesAndBench(g, P) {
  // 1. Suspended Dual Heddle Frames (`heddle_harness_bank`, z = 34 & z = 42, y = 42..76)
  // Empty wire heddles ready for dynamic warp threading
  for (const [hz, hyOff] of [[34, 2], [42, -2]]) {
    // Upper & lower cherrywood heddle shafts + side stiles
    g.box(26, 73 + hyOff, hz, 87, 75 + hyOff, hz + 2, P.cherryWarm, 'timber');
    g.box(26, 42 + hyOff, hz, 87, 44 + hyOff, hz + 2, P.cherryWarm, 'timber');
    g.box(26, 44 + hyOff, hz, 27, 73 + hyOff, hz + 2, P.cherryDark, 'timber');
    g.box(86, 44 + hyOff, hz, 87, 73 + hyOff, hz + 2, P.cherryDark, 'timber');
    // Taut hemp harness suspension cords up to castle pulley beam
    g.box(34, 76 + hyOff, hz + 1, 34, 95, hz + 1, P.hempCord, 'fabric');
    g.box(79, 76 + hyOff, hz + 1, 79, 95, hz + 1, P.hempCord, 'fabric');
    // Fine vertical metallic wire-heddle bars (empty heddle eyes)
    for (let wx = 30; wx <= 83; wx += 5) {
      g.box(wx, 45 + hyOff, hz + 1, wx, 72 + hyOff, hz + 1, P.steelReed, 'iron');
    }
  }

  // 2. Overhead-Pivoted Swinging Beater & Steel Reed Frame (`batten_reed_frame`, z = 50..52)
  // Twin vertical side swords descending from castle rail pivot
  g.box(24, 48, 50, 26, 95, 52, P.cherryLight, 'timber');
  g.box(87, 48, 50, 89, 95, 52, P.cherryLight, 'timber');
  g.box(23, 94, 49, 27, 97, 53, P.brassGold, 'brass'); // left pivot journal
  g.box(86, 94, 49, 90, 97, 53, P.brassGold, 'brass'); // right pivot journal
  // Upper beater hand-cap rail & lower shuttle-race beam (empty, ZERO baked shuttle!)
  g.box(24, 65, 50, 89, 68, 52, P.oakHoney, 'timber');
  g.box(24, 47, 50, 89, 50, 53, P.oakHoney, 'timber');
  // Fine vertical forged-steel reed comb teeth (y = 51..64)
  for (let rx = 28; rx <= 85; rx += 3) {
    g.box(rx, 51, 51, rx, 64, 51, P.steelReed, 'iron');
  }

  // 3. Four Hinged Beechwood Foot Treadle Pedals (`treadle_pedal_bank`, y = 5..14, z = 20..58)
  g.box(24, 5, 19, 89, 6, 21, P.wroughtIron, 'forged_metal'); // rear iron pedal hinge axle
  const treadleXs = [40, 51, 62, 73];
  for (let i = 0; i < treadleXs.length; i += 1) {
    const tx = treadleXs[i];
    const lift = (i % 2) * 3;
    // Stepped sloping pedal bar from rear hinge up to front foot-pad
    for (let step = 0; step <= 7; step += 1) {
      const z0 = 20 + step * 5;
      const z1 = Math.min(58, z0 + 5);
      const ty = 6 + Math.round((step / 7) * (4 + lift));
      g.box(tx - 1, ty, z0, tx + 1, ty + 1, z1, P.beechLight, 'timber');
    }
    // Vertical hemp tie-up lamm cord connecting treadle to heddle frame
    g.box(tx, 10 + lift, 38, tx, 41, 38, P.hempCord, 'fabric');
  }

  // 4. Integrated Cherrywood Weaver's Bench (z = 71..85, y = 0..31) & Empty Under-Seat Tray (y = 11..12)
  for (const bx of [29, 80]) {
    g.box(bx, 0, 72, bx + 4, 27, 84, P.cherryWarm, 'timber');
    g.box(bx, 0, 72, bx + 4, 1, 84, P.wroughtIron, 'forged_metal'); // iron bench foot shoe
  }
  // Empty slatted under-seat yarn & shuttle storage tray (y = 11..12 -> top 0.208m; ZERO baked goods!)
  g.box(34, 11, 73, 79, 12, 75, P.cherryDark, 'timber');
  g.box(34, 11, 77, 79, 12, 79, P.oakHoney, 'timber');
  g.box(34, 11, 81, 79, 12, 83, P.cherryDark, 'timber');
  // Smooth contoured cherrywood weaver's seat plank (y = 28..30 -> top 0.496m)
  g.box(25, 28, 71, 88, 30, 85, P.cherryLight, 'timber');
  g.box(26, 30, 72, 87, 30, 84, P.beechLight, 'timber');
  // Guarantee unobstructed sitting headspace above weaver's bench
  g.clearBox(26, 31, 71, 87, 68, 85);
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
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
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildDoubleCastleFrameAndBeams(g, P);
  buildHeddlesBeaterTreadlesAndBench(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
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

  return handle;
}
