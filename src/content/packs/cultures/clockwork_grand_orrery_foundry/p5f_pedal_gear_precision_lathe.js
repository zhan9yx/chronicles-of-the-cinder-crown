/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p5f_pedal_gear_precision_lathe.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c4_culture_clockwork_grand_orrery_foundry`:
 * `c4_cw_furn_pedal_gear_precision_lathe` (脚踏八角飞轮红铜精工车床台 / Octagonal-Flywheel Copper Precision Lathe).
 *
 * Pure deterministic hard-voxel horological lathe (zero fluid, fabric, or flora channels):
 * - Grounded twin cast-iron and red-copper A-frame machine legs (`groundOffsetY = 0`) with
 *   bolted brass floor shoes, lower crankshaft, wooden foot treadle pedal, and brass pitman rod.
 * - Red-copper and brass banded walnut workbench deck with recessed cast-iron chip pan,
 *   under-bed machinist tool drawer, twin machined steel prismatic guideways, sliding cross-slide
 *   tool carriage, and conical tailstock turning a miniature brass celestial star-ring.
 * - Right-hand inspection bench staging a brass vernier caliper, spare star-ring blanks, and an
 *   articulated brass magnifying lens stand (`glassPanes`).
 * - Headstock-mounted clockwork rune work lamp (`emissive_glow` + `emissive_rune`) plus a rear
 *   inspection rune beacon so front, rear, and side night views are brightly illuminated.
 * - Two pivot-centered kinetic sub-meshes (`position: {x, y, z}`, zero double-offset,
 *   `mode: 'rotate'`, `axis: [1, 0, 0]`): signature lower `octagonal_brass_flywheel` and
 *   headstock `precision_three_jaw_chuck`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_cw_furn_pedal_gear_precision_lathe';

const VS = 0.02; // 50 voxels/m (~1.72m wide x 1.50m tall x 0.72m deep)
const W = 92; // 1.84m
const H = 76; // 1.52m
const D = 44; // 0.88m

// Nominal occupied center: x in [4, 87] -> 46.0; z in [6, 38] -> 22.0
const CX = 46;
const CZ = 22;
const BENCH_TOP_Y = 43;

const FLYWHEEL_NODE = 'octagonal_brass_flywheel';
const CHUCK_NODE = 'precision_three_jaw_chuck';

const FLYWHEEL_PIVOT = Object.freeze([25, 18, 22]);
const CHUCK_PIVOT = Object.freeze([23, 53, 22]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_lathe_operator_front',
    role: 'station',
    label: '踩动脚踏板驱动八角黄铜飞轮并操控刀架精车星环零件',
    approachLocal: Object.freeze({ position: staticPos(42, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(42, BENCH_TOP_Y, 36) }),
    exitLocal: Object.freeze({ position: staticPos(42, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_lathe_inspection_surface',
    role: 'surface',
    label: '在右侧胡桃木校验台用游标卡尺与放大镜架核验星环公差',
    approachLocal: Object.freeze({ position: staticPos(74, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(74, BENCH_TOP_Y, 34) }),
    exitLocal: Object.freeze({ position: staticPos(74, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_lathe_headstock_control',
    role: 'control',
    label: '调节红铜车头变速箱与三爪精密黄铜卡盘转速',
    approachLocal: Object.freeze({ position: staticPos(22, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(23, 53, 30) }),
    exitLocal: Object.freeze({ position: staticPos(22, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_lathe_tool_drawer',
    role: 'storage',
    label: '打开床下红铜镶边精工抽屉取用备件与刻刀',
    approachLocal: Object.freeze({ position: staticPos(64, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(64, 35, 36) }),
    exitLocal: Object.freeze({ position: staticPos(64, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_lathe_rune_lamp',
    role: 'light',
    label: '点亮床头考工符文工作台灯照亮车床导轨',
    approachLocal: Object.freeze({ position: staticPos(15, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(16, 67, 22) }),
    exitLocal: Object.freeze({ position: staticPos(12, 0, 56) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'clockwork_grand_orrery_foundry',
  variantId: 'p5f_pedal_gear_precision_lathe',
  functionalSlotType: 'workbench_anvil',
  surfaceTopY: r4(BENCH_TOP_Y * VS),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'horologist_lathe_drawer',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: FLYWHEEL_NODE,
    node: FLYWHEEL_NODE,
    label: '底部八角形八辐黄铜驱动大飞轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    phase: 0.0,
    pivot: staticVec3(FLYWHEEL_PIVOT[0], FLYWHEEL_PIVOT[1], FLYWHEEL_PIVOT[2]),
  }),
  Object.freeze({
    id: CHUCK_NODE,
    node: CHUCK_NODE,
    label: '车头精密三爪黄铜卡盘与星环芯轴',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 2.6,
    phase: 0.4,
    pivot: staticVec3(CHUCK_PIVOT[0], CHUCK_PIVOT[1], CHUCK_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_lathe_craft_station',
      kind: 'station',
      domain: 'clockwork',
      socket: 'sock_lathe_operator_front',
      node: CHUCK_NODE,
      at: staticVec3(42, BENCH_TOP_Y, 22),
    }),
    Object.freeze({
      id: 'port_lathe_staging_surface',
      kind: 'surface',
      socket: 'sock_lathe_inspection_surface',
      at: staticVec3(74, BENCH_TOP_Y, 22),
      clearanceM: Object.freeze([0.46, 0.34, 0.44]),
      accepts: Object.freeze(['gear_blank', 'brass_ring', 'caliper_tool', 'optical_lens', 'clockwork', 'crafting_tool', 'tool', 'brass', 'compass', 'survey_tool']),
    }),
    Object.freeze({
      id: 'port_lathe_drawer_storage',
      kind: 'storage',
      socket: 'sock_lathe_tool_drawer',
      slots: 8,
      accepts: Object.freeze(['gear_blank', 'turning_chisel', 'caliper_tool', 'brass_ring']),
      at: staticVec3(64, 35, 34),
    }),
    Object.freeze({
      id: 'port_lathe_speed_control',
      kind: 'control',
      socket: 'sock_lathe_headstock_control',
      node: FLYWHEEL_NODE,
      at: staticVec3(23, 53, 22),
    }),
    Object.freeze({
      id: 'port_lathe_rune_light',
      kind: 'light',
      socket: 'sock_lathe_rune_lamp',
      at: staticVec3(16, 67, 22),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '脚踏八角飞轮红铜精工车床台',
  nameEn: 'Octagonal-Flywheel Copper Precision Lathe',
  category: 'furnishing',
  familyId: 'clockwork_grand_orrery_foundry',
  variantId: 'p5f_pedal_gear_precision_lathe',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  ironDark: paint('metal', 0x252a32),
  ironMid: paint('metal', 0x3e4652),
  steelBright: paint('metal', 0x9aa6b5),
  steelMirror: paint('metal', 0xc7d2de),
  copperDark: paint('metal', 0x803e24),
  copperMid: paint('metal', 0xb85e38),
  copperBright: paint('metal', 0xdc7f52),
  brassDark: paint('metal', 0x876526),
  brassMid: paint('metal', 0xc2973e),
  brassBright: paint('metal', 0xebca6e),
  walnutDark: paint('timber', 0x362318),
  walnutMid: paint('timber', 0x523624),
  walnutWarm: paint('timber', 0x6f4b32),
  leatherBelt: paint('fur', 0x5e341c),
  oakPedal: paint('timber', 0x855c38),
  glassRim: paint('glaze', 0xb0d8e0),
  lampWarm: paint('glaze', 0xffba4d),
  lampCore: paint('glaze', 0xffeaa8),
  runeCyan: paint('glaze', 0x52ecff),
  runeBlue: paint('glaze', 0x24b8e6),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'standard') {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildStaticLathe(g, isLod1) {
  // 1. Grounded Twin Cast-Iron & Red-Copper A-Frame Machine Legs (y = 0..40)
  for (const [lx0, lx1] of [
    [8, 13],
    [76, 81],
  ]) {
    // Broad bolted brass floor shoes (y = 0..2, z = 7..36)
    fillBox(g, lx0 - 1, 0, 7, lx1 + 1, 1, 36, P.brassDark, 'metal');
    fillBox(g, lx0, 2, 8, lx1, 3, 35, P.ironDark, 'metal');
    // Front & rear tapered cast-iron legs with copper central inlay
    fillBox(g, lx0, 4, 8, lx1, 39, 13, P.ironDark, 'metal');
    fillBox(g, lx0, 4, 30, lx1, 39, 35, P.ironDark, 'metal');
    fillBox(g, lx0 + 1, 6, 9, lx1 - 1, 37, 12, P.copperMid, 'metal');
    fillBox(g, lx0 + 1, 6, 31, lx1 - 1, 37, 34, P.copperMid, 'metal');
    // Upper & lower arch braces linking front & rear legs
    fillBox(g, lx0, 15, 14, lx1, 20, 29, P.ironMid, 'metal');
    fillBox(g, lx0, 34, 14, lx1, 39, 29, P.copperDark, 'metal');
  }

  // Lower horizontal rear pivot rod & wooden foot treadle pedal (y = 4..8, z = 12..35)
  fillBox(g, 14, 5, 11, 75, 6, 12, P.ironMid, 'metal');
  // Slatted oak foot treadle board anchored to rear pivot rod via twin iron arms
  fillBox(g, 35, 5, 12, 37, 6, 34, P.ironDark, 'metal');
  fillBox(g, 60, 5, 12, 62, 6, 34, P.ironDark, 'metal');
  fillBox(g, 33, 7, 23, 64, 8, 35, P.oakPedal, 'standard');
  if (!isLod1) {
    // Brass anti-slip tread ribs on foot pedal
    for (let pz = 25; pz <= 33; pz += 4) {
      fillBox(g, 35, 8, pz, 62, 8, pz, P.brassMid, 'metal');
    }
  }

  // Lower drive crankshaft axle spanning between both A-frame legs (y = 17..18, z = 21..22)
  fillBox(g, 14, 17, 21, 75, 18, 22, P.steelBright, 'metal');
  // Brass crankshaft journal collar & vertical pitman rod connecting treadle to crankshaft
  fillBox(g, 48, 16, 20, 51, 19, 23, P.brassMid, 'metal');
  fillBox(g, 49, 8, 21, 50, 16, 23, P.brassBright, 'metal');

  // Under-bed walnut & red-copper machinist tool drawer chest (x = 58..75, y = 29..39, z = 10..34)
  fillBox(g, 58, 29, 10, 75, 39, 34, P.walnutMid, 'standard');
  fillBox(g, 58, 29, 34, 75, 39, 34, P.copperDark, 'metal');
  fillBox(g, 60, 31, 34, 73, 37, 34, P.walnutWarm, 'standard');
  fillBox(g, 64, 34, 35, 69, 35, 35, P.brassBright, 'metal'); // Drawer pull
  // Rear drawer trim so rear view is finished
  fillBox(g, 58, 29, 10, 75, 39, 10, P.copperDark, 'metal');

  // 2. Red-Copper & Brass Banded Walnut Lathe Bench Deck (y = 40..43, x = 4..87, z = 6..38)
  fillBox(g, 5, 40, 7, 86, 42, 37, P.walnutDark, 'standard');
  fillBox(g, 6, 43, 8, 85, 43, 36, P.walnutMid, 'standard');
  // Beveled red-copper & brass perimeter frame
  fillBox(g, 4, 41, 6, 87, 43, 7, P.copperMid, 'metal');
  fillBox(g, 4, 41, 37, 87, 43, 38, P.copperMid, 'metal');
  fillBox(g, 4, 41, 6, 5, 43, 38, P.copperMid, 'metal');
  fillBox(g, 86, 41, 6, 87, 43, 38, P.copperMid, 'metal');
  for (const [cx0, cz0] of [
    [4, 6],
    [85, 6],
    [4, 36],
    [85, 36],
  ]) {
    fillBox(g, cx0, 40, cz0, cx0 + 2, 43, cz0 + 2, P.brassBright, 'metal');
  }
  // Recessed dark cast-iron chip pan under lathe ways (x = 20..58, z = 14..30)
  fillBox(g, 20, 43, 14, 58, 43, 30, P.ironDark, 'metal');

  // Taut solid leather drive belt straps rising from lower flywheel up into headstock (x = 24..25)
  fillBox(g, 24, 18, 17, 25, 49, 18, P.leatherBelt, 'standard');
  fillBox(g, 24, 18, 25, 25, 49, 26, P.leatherBelt, 'standard');

  // 3. Left Red-Copper & Brass Clockwork Headstock Housing (x = 7..21, y = 44..59, z = 15..29)
  fillBox(g, 7, 44, 15, 21, 58, 29, P.copperDark, 'metal');
  fillBox(g, 8, 45, 16, 20, 57, 28, P.copperMid, 'metal');
  // Stepped brass headstock crown & top oil-cup lubricator
  fillBox(g, 9, 58, 17, 19, 59, 27, P.brassMid, 'metal');
  fillBox(g, 16, 60, 21, 18, 61, 23, P.brassBright, 'metal');
  // Front & rear glowing rune tachometer dials inlaid on headstock sides (emissive_rune)
  fillBox(g, 11, 50, 29, 16, 54, 29, P.brassBright, 'metal');
  fillBox(g, 12, 51, 29, 15, 53, 29, P.runeCyan, 'emissive_rune');
  fillBox(g, 11, 50, 15, 16, 54, 15, P.brassBright, 'metal');
  fillBox(g, 12, 51, 15, 15, 53, 15, P.runeCyan, 'emissive_rune');

  // 4. Twin Machined Steel Guideways, Cross-Slide Carriage, Star-Ring Workpiece & Tailstock
  // Twin steel prismatic bed rails (x = 21..59, y = 44..47)
  fillBox(g, 21, 44, 18, 59, 47, 20, P.steelBright, 'metal');
  fillBox(g, 21, 44, 24, 59, 47, 26, P.steelBright, 'metal');
  fillBox(g, 21, 47, 18, 59, 47, 19, P.steelMirror, 'metal');
  fillBox(g, 21, 47, 25, 59, 47, 26, P.steelMirror, 'metal');
  // Front brass lead-screw & end brackets
  fillBox(g, 21, 45, 28, 59, 46, 28, P.brassMid, 'metal');
  fillBox(g, 58, 44, 17, 60, 48, 28, P.ironDark, 'metal');

  // Cross-slide carriage & angled turning tool post (x = 35..43, y = 46..54, z = 16..31)
  fillBox(g, 35, 47, 17, 43, 50, 29, P.ironMid, 'metal');
  fillBox(g, 37, 51, 24, 41, 55, 28, P.copperMid, 'metal');
  fillBox(g, 38, 52, 23, 39, 54, 26, P.steelMirror, 'metal'); // Cutting chisel touching star-ring
  // Front micrometer handwheels on carriage apron
  fillBox(g, 38, 47, 30, 40, 49, 31, P.brassBright, 'metal');

  // Miniature Brass Celestial Star-Ring Workpiece mounted along spindle axis (x = 34..42, y = 49..57, z = 18..26)
  // Supported cleanly by tailstock dead-center on right and mandrel on left
  fillBox(g, 31, 52, 21, 48, 54, 23, P.steelBright, 'metal'); // Mandrel shaft bridging chuck to tailstock
  for (let dy = -4; dy <= 4; dy++) {
    for (let dz = -4; dz <= 4; dz++) {
      const d = Math.hypot(dy, dz);
      if (d >= 2.6 && d <= 4.3) {
        fillBox(g, 34, 53 + dy, 22 + dz, 36, 53 + dy, 22 + dz, P.brassBright, 'metal');
      }
    }
  }
  // Tiny glowing rune engraving dot on star-ring rim
  fillBox(g, 35, 56, 21, 35, 57, 23, P.runeCyan, 'emissive_rune');

  // Right Sliding Tailstock with Conical Dead-Center & Rear Brass Handwheel (x = 49..58)
  fillBox(g, 49, 48, 17, 57, 57, 27, P.copperDark, 'metal');
  fillBox(g, 50, 50, 18, 56, 56, 26, P.copperMid, 'metal');
  fillBox(g, 46, 52, 21, 49, 54, 23, P.steelMirror, 'metal'); // Conical dead-center
  // Rear tailstock spoked handwheel (x = 59..60, y = 50..56, z = 19..25)
  fillBox(g, 57, 52, 21, 60, 54, 23, P.steelBright, 'metal');
  fillBox(g, 59, 50, 19, 60, 56, 25, P.brassMid, 'metal');
  clearBox(g, 59, 51, 20, 60, 55, 24);
  fillBox(g, 59, 52, 20, 60, 54, 24, P.brassBright, 'metal');

  // 5. Right Staging Bench: Brass Vernier Caliper, Spare Star-Rings & Magnifying Lens Stand
  // Brass Vernier Caliper lying flat on front-right walnut bench (x = 63..78, y = 44..45, z = 28..33)
  fillBox(g, 63, 44, 30, 78, 44, 31, P.brassBright, 'metal'); // Main scale beam
  fillBox(g, 63, 44, 27, 65, 45, 33, P.brassMid, 'metal'); // Fixed jaw
  fillBox(g, 70, 44, 27, 72, 45, 33, P.copperBright, 'metal'); // Sliding vernier jaw

  // Spare miniature brass star-ring blanks stacked on a turned peg (x = 65..70, y = 44..49, z = 15..20)
  fillBox(g, 67, 44, 17, 68, 49, 18, P.walnutDark, 'standard');
  fillBox(g, 65, 44, 15, 70, 45, 20, P.brassMid, 'metal');
  fillBox(g, 66, 46, 16, 69, 47, 19, P.brassBright, 'metal');

  // Articulated Brass Magnifying Lens Stand (x = 75..83, y = 44..60, z = 18..26)
  fillBox(g, 77, 44, 20, 82, 45, 25, P.brassDark, 'metal');
  fillBox(g, 79, 46, 22, 80, 53, 23, P.brassMid, 'metal');
  // Circular brass lens ring framing a magnifying glassPane (x = 74..81, y = 53..60, z = 22..23)
  fillBox(g, 74, 53, 22, 81, 60, 23, P.brassBright, 'metal');
  clearBox(g, 76, 55, 22, 79, 58, 23);

  // 6. Headstock Clockwork Rune Work Lamp (x = 10..22, y = 60..74, z = 16..27) + Rear Rune Beacon
  fillBox(g, 11, 59, 18, 15, 61, 22, P.copperDark, 'metal');
  fillBox(g, 12, 62, 19, 14, 72, 21, P.copperMid, 'metal');
  fillBox(g, 13, 71, 19, 21, 73, 23, P.copperBright, 'metal');
  // Flared octagonal brass-and-copper work lamp hood (x = 17..23, y = 68..70, z = 18..25)
  fillBox(g, 17, 68, 18, 23, 70, 25, P.brassMid, 'metal');
  clearBox(g, 18, 68, 19, 22, 68, 24);
  // Rune calibration ring around lamp hood rim (emissive_rune)
  fillBox(g, 17, 69, 18, 23, 69, 18, P.runeCyan, 'emissive_rune');
  fillBox(g, 17, 69, 25, 23, 69, 25, P.runeCyan, 'emissive_rune');
  // Bright warm-orange lamp filament core (3x3x3 emissive_glow) hanging below shade
  fillBox(g, 19, 65, 20, 21, 67, 22, P.lampWarm, 'emissive_glow');
  fillBox(g, 20, 66, 21, 20, 67, 21, P.lampCore, 'emissive_glow');

  // Right-Rear Bench Rune Inspection Beacon (x = 79..84, y = 44..54, z = 9..14) for rich rear/right night glow
  fillBox(g, 79, 44, 9, 84, 46, 14, P.copperDark, 'metal');
  fillBox(g, 80, 47, 10, 83, 51, 13, P.runeBlue, 'emissive_rune');
  fillBox(g, 81, 48, 11, 82, 50, 12, P.lampCore, 'emissive_glow');
  fillBox(g, 79, 52, 9, 84, 53, 14, P.brassBright, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.4,
    metalness: 0.78,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildOctagonalFlywheelGrid(isLod1) {
  // Signature octagonal 8-spoked brass drive flywheel (6x28x28) rotating around X
  const sg = new VoxelCraftGrid(6, 28, 28, { voxelSizeMeters: VS });
  const c = 13.5;
  // Center cast-iron & copper hub
  fillBox(sg, 0, 11, 11, 5, 16, 16, P.copperMid, 'metal');
  for (let y = 0; y < 28; y++) {
    for (let z = 0; z < 28; z++) {
      const ay = Math.abs(y - c);
      const az = Math.abs(z - c);
      // Octagonal norm: max(ay, az, (ay + az) / sqrt(2))
      const octR = Math.max(ay, az, (ay + az) * 0.7071);
      const isRim = octR >= 10.0 && octR <= 12.8;
      const isSpoke =
        octR < 10.4 &&
        (ay <= 1.0 || az <= 1.0 || (!isLod1 && Math.abs(ay - az) <= 1.1));
      if (isRim) {
        const col = octR >= 11.8 ? P.brassBright : P.brassMid;
        fillBox(sg, 1, y, z, 4, y, z, col, 'metal');
      } else if (isSpoke) {
        fillBox(sg, 2, y, z, 3, y, z, P.brassDark, 'metal');
      }
    }
  }
  return sg;
}

function buildPrecisionChuckGrid() {
  // Rotating 3-jaw brass precision lathe chuck (8x12x12) rotating around X
  const sg = new VoxelCraftGrid(8, 12, 12, { voxelSizeMeters: VS });
  const c = 5.5;
  // Spindle collar (x = 0..2)
  fillBox(sg, 0, 4, 4, 2, 7, 7, P.steelBright, 'metal');
  // Main cylindrical brass chuck body (x = 2..5)
  for (let y = 1; y < 11; y++) {
    for (let z = 1; z < 11; z++) {
      const d = Math.hypot(y - c, z - c);
      if (d <= 4.6) {
        fillBox(sg, 2, y, z, 5, y, z, d > 3.5 ? P.brassBright : P.brassMid, 'metal');
      }
    }
  }
  // 3 stepped hardened steel clamping jaws projecting +X (x = 6..7) at 0, 120, 240 deg
  for (let j = 0; j < 3; j++) {
    const ang = (j * Math.PI * 2) / 3;
    const jy = Math.round(c + Math.cos(ang) * 3.2);
    const jz = Math.round(c + Math.sin(ang) * 3.2);
    fillBox(sg, 6, jy - 1, jz - 1, 7, jy, jz, P.steelMirror, 'metal');
  }
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticLathe(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 3 optical glass panes: magnifying lens + front/back storm-glass shields on headstock work lamp
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'magnifying_lens_glass',
      position: Object.freeze([toX(77.5), toY(56.5), toZ(22.5)]),
      size: Object.freeze([0.08, 0.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd8f5ff,
      opacity: 0.32,
    }),
    Object.freeze({
      id: 'work_lamp_glass_front',
      position: Object.freeze([toX(20), toY(66.5), toZ(23.5)]),
      size: Object.freeze([0.1, 0.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'work_lamp_glass_back',
      position: Object.freeze([toX(20), toY(66.5), toZ(19.0)]),
      size: Object.freeze([0.1, 0.08]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
  ]);

  const flywheelPivotObj = { x: toX(FLYWHEEL_PIVOT[0]), y: toY(FLYWHEEL_PIVOT[1]), z: toZ(FLYWHEEL_PIVOT[2]) };
  const chuckPivotObj = { x: toX(CHUCK_PIVOT[0]), y: toY(CHUCK_PIVOT[1]), z: toZ(CHUCK_PIVOT[2]) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([flywheelPivotObj.x, flywheelPivotObj.y, flywheelPivotObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([chuckPivotObj.x, chuckPivotObj.y, chuckPivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.5,
    metalness: 0.62,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const flywheelNode = buildKineticSubNode(FLYWHEEL_NODE, buildOctagonalFlywheelGrid(isLod1), flywheelPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'center',
  });
  const chuckNode = buildKineticSubNode(CHUCK_NODE, buildPrecisionChuckGrid(), chuckPivotObj, lodLevel, {
    alignX: 'left',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    flywheelNode,
    chuckNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
