/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_carpenter_planing_bench.js
 * AT2-01 Seat 3 Standalone Atomic Furnishing Module:
 * `c6_home_carpenter_planing_bench` - 田园木工刨床工台 (Beechwood Joiner Vise and Planing Workbench).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: heavy mortise-and-tenon European joiner's planing bench crafted
 *     from laminated hard beech and honey oak, featuring wedged tusk-tenon trestle legs with iron
 *     floor ferrules, full finished rear back-apron, empty slatted lower lumber shelf, articulated
 *     under-bench tool drawer with brass cup pull, thick laminated tabletop slab with recessed
 *     bench-dog mortise holes, brass dovetail alignment track, rear tool-well trough with right-end
 *     shavings drop chute, low slotted rear chisel rail, twin-screw front face vise, and right-end
 *     sliding tail vise.
 *  2. Strictly zero baked pickupable goods (no baked timber boards, hand planes, wood shavings,
 *     chisels, mallets, or wicker baskets); all workpieces and tools attach dynamically via
 *     `atomicSpec` interaction ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_carpenter_planing_bench';

const VS = 0.015; // 15mm fine joinery woodworking grain
const DIM_X = 136; // 2.04m width
const DIM_Y = 72; // 1.08m total height
const DIM_Z = 68; // 1.02m depth

const MAT_METAL = 'forged_metal';

const TOP_SLAB_MAX_Y = 56;
const SURFACE_TOP_Y = +((TOP_SLAB_MAX_Y + 1) * VS).toFixed(4); // 0.855m ergonomic planing height

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'vise_front_jaw_lead_screw',
    kind: 'twin_screw_face_vise',
    node: 'vise_front_jaw',
    pivotMeters: [-0.435, 0.765, 0.36],
    axis: 'z',
    travelMeters: 0.18,
  }),
  Object.freeze({
    id: 'vise_tail_jaw_lead_screw',
    kind: 'sliding_end_tail_vise',
    node: 'vise_tail_jaw',
    pivotMeters: [0.855, 0.78, 0.12],
    axis: 'x',
    travelMeters: 0.16,
  }),
  Object.freeze({
    id: 'drawer_tool_right_slide',
    kind: 'sliding_wooden_drawer',
    node: 'drawer_tool_right',
    pivotMeters: [0.33, 0.555, 0.27],
    axis: 'z',
    travelMeters: 0.28,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '田园木工刨床工台',
  nameEn: 'Beechwood Joiner Vise and Planing Workbench',
  lore: '厚重山毛榉与暖橡木榫卯刨床工台，桌面开有贯通方孔木栓眼、黄铜燕尾导槽与后置刨花落槽，左侧装配双螺杆前夹虎钳，右端设滑轨尾钳，下方配通透横撑置物架与可抽拉木工屉，静待夹紧原木与排布刨凿。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'brewing_artisan_workshop',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 1.005,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'workshop',
    'carpentry',
    'planing_bench',
    'kingdom_morningstar',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 60,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'vise_front_jaw',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.18]),
      pivot: Object.freeze([-0.435, 0.765, 0.36]),
    }),
    Object.freeze({
      node: 'vise_tail_jaw',
      kind: 'slide',
      axis: Object.freeze([1, 0, 0]),
      rangeM: Object.freeze([0, 0.16]),
      pivot: Object.freeze([0.855, 0.78, 0.12]),
    }),
    Object.freeze({
      node: 'drawer_tool_right',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.28]),
      pivot: Object.freeze([0.33, 0.555, 0.27]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_plane_timber_front',
      actionId: 'plane_lumber_at_bench',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.0, z: 0.64 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.06, y: 0.0, z: 1.08 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_front_vise_clamp',
      actionId: 'operate_bench_vise',
      part: 'vise_front_jaw',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.435, y: 0.0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.435, y: 0.0, z: 0.70 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.435, y: 0.0, z: 1.12 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_tail_vise_clamp',
      actionId: 'operate_tail_vise',
      part: 'vise_tail_jaw',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.48, y: 0.0, z: 0.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 1.22, y: 0.0, z: 0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.62, y: 0.0, z: 0.12 }) }),
      yawRad: -Math.PI * 0.5,
    }),
    Object.freeze({
      id: 'sock_right_tool_drawer',
      actionId: 'access_carpenter_drawer',
      part: 'drawer_tool_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.33, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.33, y: 0.0, z: 0.68 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.33, y: 0.0, z: 1.10 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_lower_lumber_shelf',
      actionId: 'access_lumber_shelf',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.64 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.08 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_carpentry',
      kind: 'station',
      socket: 'sock_plane_timber_front',
      at: Object.freeze([-0.06, SURFACE_TOP_Y, 0.04]),
      domain: 'carpentry',
    }),
    Object.freeze({
      id: 'input_rough_timber',
      kind: 'input',
      socket: 'sock_plane_timber_front',
      at: Object.freeze([-0.32, SURFACE_TOP_Y, 0.04]),
      slots: 4,
      accepts: Object.freeze(['raw_timber', 'lumber_plank', 'hardwood_billet', 'wood_glue']),
    }),
    Object.freeze({
      id: 'output_planed_joinery',
      kind: 'output',
      socket: 'sock_plane_timber_front',
      at: Object.freeze([0.44, SURFACE_TOP_Y, 0.04]),
      slots: 4,
      accepts: Object.freeze(['planed_plank', 'wood_component', 'furniture_part', 'carved_wood']),
    }),
    Object.freeze({
      id: 'surface_planing_bed',
      kind: 'surface',
      socket: 'sock_plane_timber_front',
      at: Object.freeze([-0.04, SURFACE_TOP_Y, 0.04]),
      clearanceM: Object.freeze([1.14, 0.48, 0.34]),
      accepts: Object.freeze(['lumber_plank', 'carpentry_tool', 'hand_plane', 'wood_component']),
    }),
    Object.freeze({
      id: 'display_rear_tool_well',
      kind: 'display',
      socket: 'sock_plane_timber_front',
      at: Object.freeze([0.0, 0.825, -0.22]),
      clearanceM: Object.freeze([1.32, 0.34, 0.14]),
      accepts: Object.freeze(['carpentry_tool', 'chisel', 'mallet', 'hand_saw', 'measuring_square']),
    }),
    Object.freeze({
      id: 'control_front_vise',
      kind: 'control',
      socket: 'sock_front_vise_clamp',
      node: 'vise_front_jaw',
      at: Object.freeze([-0.435, 0.765, 0.36]),
    }),
    Object.freeze({
      id: 'control_tail_vise',
      kind: 'control',
      socket: 'sock_tail_vise_clamp',
      node: 'vise_tail_jaw',
      at: Object.freeze([0.855, 0.78, 0.12]),
    }),
    Object.freeze({
      id: 'storage_tool_drawer',
      kind: 'storage',
      socket: 'sock_right_tool_drawer',
      node: 'drawer_tool_right',
      at: Object.freeze([0.33, 0.555, 0.0]),
      slots: 4,
      accepts: Object.freeze(['carpentry_tool', 'chisel', 'wood_peg', 'sandpaper', 'wood_oil']),
    }),
    Object.freeze({
      id: 'storage_lower_shelf',
      kind: 'storage',
      socket: 'sock_lower_lumber_shelf',
      at: Object.freeze([0.0, 0.255, 0.0]),
      slots: 4,
      accepts: Object.freeze(['raw_timber', 'lumber_plank', 'hardwood_billet', 'tool_chest']),
    }),
  ]),
});

function createPalette() {
  return {
    beechLight: paint('timber', 0xc99c63),
    beechWarm: paint('timber', 0xb3824b),
    oakHoney: paint('timber', 0x996d43),
    oakAged: paint('timber', 0x7a5432),
    walnutDark: paint('timber', 0x543620),
    leatherPad: paint('timber', 0x45281c),
    wroughtIron: paint('metal', 0x363a42),
    steelScrew: paint('metal', 0x767d87),
    brassGold: paint('metal', 0xd6ae4e),
  };
}

function buildMortisedTrestleAndDrawer(g, P) {
  // 1. Four heavy square laminated oak trestle legs resting flush on Y = 0 (y = 0..49)
  const legXs = [16, 108];
  const legZs = [16, 44];
  for (const lx of legXs) {
    for (const lz of legZs) {
      g.box(lx, 0, lz, lx + 7, 49, lz + 7, P.oakHoney);
      // Forged wrought-iron floor-guard foot ferrule (y = 0..2)
      g.box(lx, 0, lz, lx + 7, 2, lz + 7, P.wroughtIron, MAT_METAL);
      // Subtle chamfered knee-joint collar at stretcher level
      g.box(lx, 13, lz, lx + 7, 17, lz + 7, P.oakAged);
    }
    // Lower side trestle cross-rails with protruding tusk tenons & walnut wedges
    g.box(lx + 1, 13, 23, lx + 6, 18, 44, P.oakAged);
    g.box(lx + 2, 14, 14, lx + 5, 17, 15, P.walnutDark); // rear tenon tongue
    g.box(lx + 2, 14, 52, lx + 5, 17, 53, P.walnutDark); // front tenon tongue
    // Upper side apron rails locking front & rear legs
    g.box(lx + 1, 41, 23, lx + 6, 49, 44, P.oakAged);
  }

  // Longitudinal lower tie-beams with through-tenon wedges protruding beyond outer legs
  for (const bz of [18, 46]) {
    g.box(13, 13, bz, 118, 17, bz + 3, P.oakAged);
    // Contrasting walnut locking wedges on outer leg faces
    g.box(14, 12, bz + 1, 15, 18, bz + 2, P.walnutDark);
    g.box(116, 12, bz + 1, 117, 18, bz + 2, P.walnutDark);
  }

  // Diagonal mortised knee braces resisting horizontal planing thrust
  for (let i = 0; i < 9; i += 1) {
    g.box(24 + i, 33 + i, 18, 26 + i, 36 + i, 21, P.walnutDark);
    g.box(24 + i, 33 + i, 46, 26 + i, 36 + i, 49, P.walnutDark);
    g.box(107 - i, 33 + i, 18, 105 - i, 36 + i, 21, P.walnutDark);
    g.box(107 - i, 33 + i, 46, 105 - i, 36 + i, 49, P.walnutDark);
  }

  // Upper longitudinal front & rear apron beams
  g.box(23, 42, 17, 108, 49, 20, P.oakAged);
  g.box(23, 43, 47, 108, 49, 50, P.oakAged);

  // Complete finished rear timber back-apron panel (z = 16..17, y = 17..42)
  g.box(24, 17, 16, 107, 42, 17, P.walnutDark);
  for (let vx = 34; vx <= 98; vx += 16) {
    g.box(vx, 18, 15, vx + 1, 41, 16, P.oakAged);
  }

  // 2. Empty slatted lower lumber & tool-chest storage shelf (y = 15..16 -> top at 0.255m; ZERO baked goods)
  for (let sz = 22; sz <= 44; sz += 4) {
    g.box(24, 15, sz, 107, 16, sz + 2, P.beechWarm);
  }
  // Raised front lip rail along lower shelf edge
  g.box(24, 15, 48, 107, 17, 49, P.beechLight);

  // 3. Under-bench right articulated tool drawer cabinet (x = 66..106, y = 31..43, z = 18..50)
  g.box(66, 30, 18, 106, 31, 50, P.walnutDark); // drawer runner bottom
  g.box(65, 31, 18, 67, 43, 50, P.walnutDark); // left casing wall
  g.box(105, 31, 18, 107, 43, 50, P.walnutDark); // right casing wall
  // Closed dovetailed beech drawer front face with beveled walnut inset & brass cup pull
  g.box(68, 32, 48, 104, 42, 51, P.beechLight);
  g.box(70, 33, 51, 102, 41, 51, P.beechWarm);
  g.box(82, 36, 52, 90, 38, 53, P.brassGold, MAT_METAL); // forged brass cup pull
  g.box(84, 37, 53, 88, 37, 53, P.walnutDark); // pull recess shadow
}

function buildLaminatedBeechTopAndToolWell(g, P) {
  // Thick laminated hard-beech benchtop slab (x = 12..120, y = 50..56 -> surfaceTopY = 0.855m, z = 14..52)
  // Alternating laminated beechwood glue-up strips for authentic joiner's slab craft
  for (let z = 14; z <= 52; z += 1) {
    const stripCol = ((Math.floor((z - 14) / 4)) & 1) === 0 ? P.beechLight : P.beechWarm;
    g.box(16, 50, z, 116, 56, z, stripCol);
  }

  // Heavy dovetailed end-cap breadboard battens (x = 12..15 and x = 117..120)
  g.box(12, 50, 14, 15, 56, 52, P.oakHoney);
  g.box(117, 50, 14, 120, 56, 52, P.oakHoney);
  // Contrasting finger-dovetail pins along end-cap seams
  for (let dz = 17; dz <= 49; dz += 6) {
    g.box(15, 50, dz, 16, 56, dz + 2, P.walnutDark);
    g.box(116, 50, dz, 117, 56, dz + 2, P.walnutDark);
  }

  // Deep recessed rear tool-well trough (x = 17..115, z = 16..23, y = 52..56) — strictly EMPTY
  g.clearBox(17, 52, 16, 115, 57, 23);
  g.box(17, 51, 16, 115, 51, 23, P.oakAged); // recessed trough floor
  // Right-end shavings drop chute cutout at x = 109..115, z = 17..22
  g.clearBox(109, 50, 17, 115, 57, 22);
  g.box(108, 50, 16, 108, 56, 23, P.wroughtIron, MAT_METAL); // iron chute lip guard

  // Inlaid brass dovetail alignment guide track along benchtop (z = 26, y = 56)
  g.box(18, 56, 26, 114, 56, 26, P.brassGold, MAT_METAL);

  // Row of 7 square recessed bench-dog mortise holes (z = 44..45, strictly empty holes with brass collars)
  for (let hx = 24; hx <= 108; hx += 14) {
    g.box(hx - 1, 56, 43, hx + 2, 56, 46, P.brassGold, MAT_METAL);
    g.clearBox(hx, 52, 44, hx + 1, 57, 45);
  }

  // Low fixed rear splash-rail & empty slotted chisel rack bar (y = 57..66, z = 13..15)
  g.box(14, 57, 13, 118, 66, 15, P.oakHoney);
  g.box(13, 66, 12, 119, 67, 16, P.walnutDark); // beveled top cap rail
  // Empty brass-lined chisel notches along upper face (ZERO baked chisels!)
  for (let cx = 24; cx <= 108; cx += 12) {
    g.clearBox(cx, 64, 15, cx + 2, 67, 16);
    g.box(cx - 1, 65, 15, cx - 1, 66, 15, P.brassGold, MAT_METAL);
  }

  // Corner wrought-iron reinforcement brackets under tabletop corners
  for (const bx of [12, 118]) {
    for (const bz of [14, 50]) {
      g.box(bx, 50, bz, bx + 2, 52, bz + 2, P.wroughtIron, MAT_METAL);
    }
  }
}

function buildFrontFaceViseAndTailVise(g, P) {
  // 1. Front Twin-Screw Woodworker's Face Vise (x = 22..56, z = 53..62, y = 45..56)
  // Heavy laminated oak chop jaw
  g.box(22, 45, 56, 56, 56, 60, P.oakHoney);
  g.box(22, 55, 56, 56, 56, 60, P.beechLight); // flush top bevel
  g.box(23, 46, 55, 55, 55, 55, P.leatherPad); // protective leather jaw liner
  // Twin steel/iron lead screws & brass escutcheon collars bridging bench apron and jaw
  for (const sx of [29, 49]) {
    g.box(sx - 1, 49, 51, sx + 1, 51, 61, P.steelScrew, MAT_METAL);
    g.box(sx - 2, 48, 60, sx + 2, 52, 61, P.brassGold, MAT_METAL);
  }
  // Central wrought-iron garter hub & hardwood tommy-bar turn handle with walnut end knobs
  g.box(37, 48, 60, 41, 52, 63, P.wroughtIron, MAT_METAL);
  g.box(38, 41, 62, 40, 59, 63, P.beechWarm);
  g.box(37, 39, 61, 41, 41, 64, P.walnutDark); // bottom turned knob
  g.box(37, 59, 61, 41, 61, 64, P.walnutDark); // top turned knob

  // 2. Right-End Sliding Joiner's Tail Vise (x = 121..132, z = 32..51, y = 48..56)
  // Heavy beech tail-vise jaw block with recessed bench-dog slot
  g.box(122, 48, 32, 127, 56, 51, P.oakHoney);
  g.box(122, 55, 32, 127, 56, 51, P.beechLight);
  g.box(121, 49, 33, 121, 55, 50, P.leatherPad); // inner leather grip pad
  g.clearBox(124, 52, 44, 125, 57, 45); // tail-vise dog mortise hole
  // Forged steel lead screw, brass thrust collar & vertical hardwood crank handle
  g.box(120, 51, 41, 130, 53, 43, P.steelScrew, MAT_METAL);
  g.box(127, 50, 40, 128, 54, 44, P.brassGold, MAT_METAL);
  g.box(130, 50, 40, 132, 54, 44, P.wroughtIron, MAT_METAL);
  g.box(131, 44, 41, 132, 60, 43, P.beechWarm);
  g.box(130, 42, 40, 133, 44, 44, P.walnutDark);
  g.box(130, 60, 40, 133, 62, 44, P.walnutDark);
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

  buildMortisedTrestleAndDrawer(g, P);
  buildLaminatedBeechTopAndToolWell(g, P);
  buildFrontFaceViseAndTailVise(g, P);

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
