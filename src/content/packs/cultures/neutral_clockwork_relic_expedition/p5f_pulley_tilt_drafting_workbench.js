/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p5f_pulley_tilt_drafting_workbench.js
 * Phase 5 Standalone Pure Hard-Voxel Cultural Workbench Module:
 * `c3_cw_furn_pulley_tilt_drafting_workbench` - Pulley-Tilt Clockwork Drafting Workbench (考工滑轮可调倾角绘图大工台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid cast iron, walnut, birch,
 * machined brass, red copper, glazed enamel shade, and sculpted parchment; zero fluid, cloth, or
 * foliage channels):
 *  - Heavy riveted cast-iron splayed A-frame trestle with walnut under-table tool drawers and rolled
 *    blueprint scroll rack grounded cleanly at Y = 0.0m (`groundOffsetY = 0`, `bufMinY = 0`).
 *  - Dual curved golden brass sector tilt gears, rear counterweight guide column with braided cable
 *    and copper-banded cast-iron counterweight cylinder.
 *  - Wide ergonomic slanted birch drafting board displaying a Prussian-blue mechanical blueprint with
 *    white gear-train schematics, parallel T-square, brass dividers, and scale straightedge.
 *  - Overhead red-copper gantry supporting a cantilevered emerald-green draftsman lamp shade with a
 *    bright `12x4x6` `emissive_glow` warm light bar clearly visible from front, back, and side night angles.
 *  - Two zero-double-offset rotating brass kinetic parts (`drafting_tilt_handwheel` &
 *    `pulley_counterweight_wheel`) wired to static top-level `atomicSpec` v1 and `furnishingMeta`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_cw_furn_pulley_tilt_drafting_workbench';

const VS = 0.02;
const NX = 88;
const NY = 96;
const NZ = 56;
// Symmetric floor feet span x: 4..83 -> (4+83+1)/2 = 44.0, z: 4..51 -> (4+51+1)/2 = 28.0
const MID_X = 44.0;
const MID_Z = 28.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const CAST_IRON = paint('metal', 0x2a2f38);
const WALNUT = paint('timber', 0x5c3d28);
const WALNUT_DARK = paint('timber', 0x3b2618);
const BIRCH_BOARD = paint('timber', 0xd6ba8c);
const BLUEPRINT_BLUE = paint('plaster', 0x1d4b82);
const BLUEPRINT_LINE = paint('plaster', 0xdceeff);
const BRASS_BRIGHT = paint('metal', 0xdcb04a);
const BRASS_AGED = paint('metal', 0x99742b);
const COPPER = paint('metal', 0xb8643c);
const EMERALD_SHADE = paint('glaze', 0x1e6b4a);
const PARCHMENT_ROLL = paint('plaster', 0xede2c8);
const ROPE_CABLE = paint('silk', 0x9c896a);

const EMISSIVE_GLOW_HEX = 0xffdf80;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_METAL) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_METAL) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

export const spec = Object.freeze({
  id: entryId,
  name: '考工滑轮可调倾角绘图大工台',
  nameEn: 'Pulley-Tilt Clockwork Drafting Workbench',
  lore: '考工遗迹远征队制图师测绘发条机件的重型可调倾角大工台。锻铁双侧 A 字支架配黄铜扇形倾角齿轮与配重滑轮机构，宽大桦木斜板铺展深蓝考工蓝图与平行丁字尺、圆规，台下嵌胡桃木图纸抽屉与卷轴筒架，顶悬红铜绿罩绘图暖灯。',
  category: 'furnishing',
  domain: 'cultures',
  packId: 'pack_c3_culture_clockwork_relic_expedition',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station', 'light']),
  tags: Object.freeze([
    'culture_clockwork_relic_expedition',
    'furnishing',
    'drafting_workbench',
    'clockwork',
    'engineering_station',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'drafting_tilt_handwheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.7,
  }),
  Object.freeze({
    node: 'pulley_counterweight_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({ kind: 'drawer_chest', slots: 12 }),
  footprintMeters: Object.freeze({ width: 1.60, depth: 0.96, height: 1.88 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_drafting_front',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.96, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_tilt_right',
      role: 'control',
      part: 'drafting_tilt_handwheel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.04, y: 0, z: 0.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 0.88, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.14, y: 0, z: 0.18 }) }),
    }),
    Object.freeze({
      id: 'sock_drawers_front',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0.44, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_lamp_switch',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.64 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 1.38, z: -0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.76, y: 0, z: 0.76 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_clockwork_drafting',
      kind: 'station',
      domain: 'engineering',
      socket: 'sock_drafting_front',
      at: Object.freeze([0, 0.98, 0]),
    }),
    Object.freeze({
      id: 'control_tilt_handwheel',
      kind: 'control',
      socket: 'sock_tilt_right',
      node: 'drafting_tilt_handwheel',
      at: Object.freeze([wx(81), wy(44), wz(28)]),
    }),
    Object.freeze({
      id: 'storage_blueprint_drawers',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['blueprint', 'scroll', 'tool', 'ink']),
      socket: 'sock_drawers_front',
      at: Object.freeze([wx(52), wy(22), wz(32)]),
    }),
    Object.freeze({
      id: 'light_drafting_lamp',
      kind: 'light',
      socket: 'sock_lamp_switch',
      at: Object.freeze([wx(44), wy(76), wz(28)]),
    }),
  ]),
});

function buildDraftingGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Symmetric Heavy Cast-Iron Splayed A-Frame Trestle Legs (x: 4..83, z: 4..51, y: 0..46)
  for (const [lx, side] of [[6, -1], [76, 1]]) {
    // Broad grounded cast-iron floor skid foot (y: 0..3, z: 4..51)
    pBox(g, lx - 2, 0, 4, lx + 7, 2, 51, CAST_IRON, MAT_METAL);
    pBox(g, lx - 1, 3, 7, lx + 6, 4, 48, CAST_IRON, MAT_METAL);
    // Brass anchor bolt heads on floor feet
    for (const bz of [6, 49]) {
      pBox(g, lx - 1, 3, bz, lx, 3, bz, BRASS_BRIGHT, MAT_METAL);
      pBox(g, lx + 5, 3, bz, lx + 6, 3, bz, BRASS_BRIGHT, MAT_METAL);
    }
    // Front & rear splayed A-frame cast-iron legs converging at tilt axle (z = 28, y = 44)
    for (let y = 4; y <= 44; y += 1) {
      const t = (y - 4) / 40;
      const zFront = Math.round(46 - t * 17);
      const zRear = Math.round(9 + t * 17);
      pBox(g, lx, y, zFront - 1, lx + 5, y, zFront + 2, CAST_IRON, MAT_METAL);
      pBox(g, lx, y, zRear - 2, lx + 5, y, zRear + 1, CAST_IRON, MAT_METAL);
    }
    // Heavy cast-iron trunnion bearing hub at (y = 42..46, z = 25..31)
    pBox(g, lx - 1, 41, 24, lx + 6, 47, 32, CAST_IRON, MAT_METAL);
    pBox(g, lx - 2, 43, 26, lx + 7, 45, 30, BRASS_AGED, MAT_METAL);

    // Curved Toothed Golden Brass Sector Tilt Gear beside each trunnion (y: 34..49, z: 16..40)
    const gx = side < 0 ? lx + 6 : lx - 2;
    for (let a = -55; a <= 55; a += 4) {
      const rad = (a * Math.PI) / 180;
      const sy = Math.round(44 - Math.cos(rad) * 11.5);
      const sz = Math.round(28 + Math.sin(rad) * 11.5);
      pBox(g, gx, sy - 1, sz - 1, gx + 1, sy + 1, sz + 1, BRASS_BRIGHT, MAT_METAL);
    }
    // Connecting gear spoke from trunnion to sector arc
    pBox(g, gx, 35, 27, gx + 1, 44, 29, BRASS_AGED, MAT_METAL);
  }

  // Horizontal heavy steel crossbar axle + lower footrest tie-beam
  pBox(g, 11, 11, 25, 76, 15, 31, CAST_IRON, MAT_METAL);
  pBox(g, 11, 43, 27, 76, 45, 29, CAST_IRON, MAT_METAL);

  // 2. Under-Table Walnut 3-Drawer Chest & Blueprint Scroll Rack (x: 15..72, z: 14..36, y: 14..32)
  // Left bay: Slatted blueprint roll cubby rack (x: 15..36)
  pBox(g, 15, 14, 15, 37, 16, 35, WALNUT, MAT_WOOD);
  pBox(g, 15, 30, 15, 37, 32, 35, WALNUT, MAT_WOOD);
  pBox(g, 15, 16, 15, 17, 30, 35, WALNUT_DARK, MAT_WOOD);
  pBox(g, 35, 16, 15, 37, 30, 35, WALNUT_DARK, MAT_WOOD);
  pBox(g, 17, 22, 16, 35, 23, 34, WALNUT, MAT_WOOD);
  // Rolled blueprint tubes resting inside rack
  for (const [rx, ry] of [[21, 18], [29, 18], [21, 25], [29, 25]]) {
    pBox(g, rx - 2, ry, 16, rx + 2, ry + 3, 36, PARCHMENT_ROLL, MAT_STONE);
    pBox(g, rx - 2, ry + 1, 25, rx + 2, ry + 2, 27, COPPER, MAT_METAL);
  }
  // Right bay: 3-Drawer Drafting Tool Chest (x: 38..72, z: 15..35, y: 14..32)
  pBox(g, 38, 14, 15, 72, 32, 35, WALNUT, MAT_WOOD);
  for (const dy of [16, 21, 26]) {
    pBox(g, 40, dy, 35, 70, dy + 3, 36, WALNUT_DARK, MAT_WOOD);
    pBox(g, 52, dy + 1, 36, 58, dy + 2, 37, BRASS_BRIGHT, MAT_METAL);
  }

  // 3. Rear Right Counterweight Guide Column & Cast-Iron Counterweight Cylinder (x: 74..82, z: 6..13)
  pBox(g, 77, 4, 9, 79, 64, 11, CAST_IRON, MAT_METAL);
  pBox(g, 76, 62, 8, 80, 64, 12, BRASS_AGED, MAT_METAL);
  // Taut solid braided cable descending from pulley down to counterweight
  pBox(g, 78, 35, 9, 78, 60, 10, ROPE_CABLE, MAT_WOOD);
  // Heavy copper-banded cylindrical cast-iron counterweight (y: 18..35)
  for (let y = 18; y <= 35; y += 1) {
    const isBand = y === 19 || y === 34;
    for (let z = 6; z <= 14; z += 1) {
      for (let x = 74; x <= 82; x += 1) {
        if (Math.hypot(x - 78, z - 10) <= 3.6) {
          pSet(g, x, y, z, isBand ? COPPER : CAST_IRON, MAT_METAL);
        }
      }
    }
  }

  // 4. Wide Slanted Birch Drafting Board & Detailed Prussian-Blue Mechanical Blueprint (x: 8..79, z: 10..48)
  for (let z = 10; z <= 48; z += 1) {
    const t = (z - 10) / 38;
    const boardY = Math.round(58 - t * 18);
    // Birch drafting slab with walnut edge frame
    pBox(g, 8, boardY - 2, z, 79, boardY, z, (z <= 11 || z >= 47) ? WALNUT : BIRCH_BOARD, MAT_WOOD);
    pBox(g, 8, boardY - 2, z, 10, boardY, z, WALNUT, MAT_WOOD);
    pBox(g, 77, boardY - 2, z, 79, boardY, z, WALNUT, MAT_WOOD);

    // Pinned Prussian-Blue Mechanical Blueprint Sheet (x: 14..73, z: 14..43)
    if (z >= 14 && z <= 43) {
      for (let x = 14; x <= 73; x += 1) {
        const isBorder = x === 15 || x === 72 || z === 15 || z === 42;
        const rGear1 = Math.hypot(x - 35, z - 27);
        const rGear2 = Math.hypot(x - 53, z - 24);
        const isGearLine = Math.abs(rGear1 - 8.5) < 0.75 || Math.abs(rGear1 - 3.5) < 0.7 || Math.abs(rGear2 - 6.0) < 0.75;
        const isAxis = (z === 27 && x >= 22 && x <= 64) || (x === 35 && z >= 17 && z <= 38);
        pSet(g, x, boardY + 1, z, (isBorder || isGearLine || isAxis) ? BLUEPRINT_LINE : BLUEPRINT_BLUE, MAT_STONE);
      }
    }
  }
  // Four brass corner thumbtacks on blueprint
  for (const [tx, tz] of [[15, 15], [72, 15], [15, 42], [72, 42]]) {
    const ty = Math.round(58 - ((tz - 10) / 38) * 18) + 2;
    pSet(g, tx, ty, tz, BRASS_BRIGHT, MAT_METAL);
  }
  // Front brass pencil-ledge tray along z = 47..48
  pBox(g, 10, 41, 47, 77, 43, 48, BRASS_AGED, MAT_METAL);

  // Parallel T-square ruler & brass drafting instruments resting flush on sloped board
  const tsqY = Math.round(58 - ((36 - 10) / 38) * 18) + 2;
  pBox(g, 9, tsqY, 35, 13, tsqY + 1, 39, WALNUT_DARK, MAT_WOOD);
  pBox(g, 13, tsqY, 36, 67, tsqY, 38, BRASS_BRIGHT, MAT_METAL);
  // Brass dividers compass resting on upper right blueprint (z: 20..28, x: 58..66)
  for (let i = 0; i <= 7; i += 1) {
    const cz = 20 + i;
    const cy = Math.round(58 - ((cz - 10) / 38) * 18) + 2;
    pSet(g, 62 - Math.floor(i * 0.4), cy, cz, BRASS_BRIGHT, MAT_METAL);
    pSet(g, 62 + Math.floor(i * 0.4), cy, cz, BRASS_BRIGHT, MAT_METAL);
  }

  // 5. Overhead Red-Copper Lamp Gantry & Cantilevered Emerald-Green Draftsman Lamp (y: 44..91)
  // Twin rear red-copper tubular uprights anchored to left & right cast-iron trestle hubs
  pBox(g, 9, 44, 10, 12, 88, 13, COPPER, MAT_METAL);
  pBox(g, 75, 44, 10, 78, 88, 13, COPPER, MAT_METAL);
  // Horizontal top gantry bridge bar
  pBox(g, 9, 86, 10, 78, 89, 13, COPPER, MAT_METAL);
  // Brass corner elbow fittings
  pBox(g, 8, 85, 9, 13, 90, 14, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 74, 85, 9, 79, 90, 14, BRASS_BRIGHT, MAT_METAL);
  // Central cantilevered brass swing arm projecting forward over the drafting board
  pBox(g, 42, 85, 11, 45, 88, 30, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 42, 82, 27, 45, 86, 30, BRASS_AGED, MAT_METAL);
  // Classic emerald-green glazed draftsman banker lamp shade (x: 34..53, y: 78..82, z: 24..33)
  pBox(g, 35, 81, 25, 52, 82, 32, EMERALD_SHADE, MAT_STONE);
  pBox(g, 34, 78, 24, 53, 80, 33, EMERALD_SHADE, MAT_STONE);
  // Hollow underside of lamp shade filled with bright warm emissive_glow light bar (12x4x6)
  pBox(g, 38, 75, 26, 49, 78, 31, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Brass shade end-caps
  pBox(g, 33, 78, 26, 34, 81, 31, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 53, 78, 26, 54, 81, 31, BRASS_BRIGHT, MAT_METAL);

  return g;
}

function makeKineticChild(name, gridObj, worldPos, lodStep) {
  const meshed = gridObj.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });
  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

function buildTiltHandwheelChild(lodStep) {
  // 4-spoke machined golden brass handwheel in YZ plane (5 x 13 x 13 voxels), localMinY = 0
  // Placed on right side of trunnion hub at x = 83, y = 38 (center y = 44), z = 28
  const g = new VoxelCraftGrid(5, 13, 13, { voxelSizeMeters: VS });
  pBox(g, 0, 5, 5, 3, 7, 7, BRASS_AGED, MAT_METAL);
  pBox(g, 2, 1, 6, 3, 11, 6, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 2, 6, 1, 3, 6, 11, BRASS_BRIGHT, MAT_METAL);
  for (let y = 0; y < 13; y += 1) {
    for (let z = 0; z < 13; z += 1) {
      const r = Math.hypot(y - 6, z - 6);
      if (r >= 4.4 && r <= 5.8) {
        pBox(g, 2, y, z, 3, y, z, BRASS_BRIGHT, MAT_METAL);
      }
    }
  }
  // Walnut crank handle knob on rim
  pBox(g, 3, 6, 10, 4, 7, 11, WALNUT_DARK, MAT_WOOD);
  return makeKineticChild(
    'drafting_tilt_handwheel',
    g,
    { x: wx(84), y: wy(38), z: wz(28) },
    lodStep
  );
}

function buildPulleyWheelChild(lodStep) {
  // Rear brass counterweight pulley sheave in XY plane (9 x 9 x 5 voxels), localMinY = 0
  // Mounted on rear guide column top at x = 78, y = 58 (center y = 62), z = 10
  const g = new VoxelCraftGrid(9, 9, 5, { voxelSizeMeters: VS });
  for (let y = 0; y < 9; y += 1) {
    for (let x = 0; x < 9; x += 1) {
      const r = Math.hypot(x - 4, y - 4);
      if (r <= 4.0) {
        pBox(g, x, y, 1, x, y, 3, r <= 1.6 ? CAST_IRON : BRASS_BRIGHT, MAT_METAL);
      }
    }
  }
  return makeKineticChild(
    'pulley_counterweight_wheel',
    g,
    { x: wx(78), y: wy(58), z: wz(10) },
    lodStep
  );
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildDraftingGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildTiltHandwheelChild(lodStep),
    buildPulleyWheelChild(lodStep),
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
