/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_pottery_kick_throw_wheel.js
 * Phase 5 Standalone Pure Hard-Voxel Workshop Machine Module:
 * `c11_mch_pottery_kick_throw_wheel` - Pottery Kick Throwing Wheel (陶艺脚踏坯轮).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid white oak, granite, cast iron,
 * brass, and sculpted terracotta clay; zero fluid, cloth, or foliage channels):
 *  - Heavy four-post white-oak mortise-and-tenon frame with integrated inclined beechwood potter's
 *    saddle seat grounded cleanly at Y = 0.0m (`groundOffsetY = 0`, `bufMinY = 0`).
 *  - Articulated rotating wheel assembly (`pottery_wheel_assembly`, `mode: 'rotate'`, `axis: [0, 1, 0]`,
 *    zero double-offset) combining the lower iron-banded granite kick flywheel, central forged iron
 *    spindle, upper golden brass wheelhead, and sculpted two-handled wet terracotta amphora vase.
 *  - Timber splash-guard surround, front clay-lump wooden box with shaping ribs, rear greenware drying
 *    shelf holding unfired terracotta bowls and a pitcher, and a tall forged-iron workshop lamp stand
 *    with a `4x5x4` `emissive_glow` lantern core clearly visible from front, back, and side night angles.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_pottery_kick_throw_wheel';

const VS = 0.02;
const NX = 88;
const NY = 78;
const NZ = 60;
const CX = NX / 2; // 44.0 (symmetric base skids span x: 4..83 -> center 44.0)
const CZ = NZ / 2; // 30.0 (symmetric base skids span z: 4..55 -> center 30.0)

const wx = (gx) => +((gx - CX) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - CZ) * VS).toFixed(4);

// Immediate-evaluated surface paints
const OAK = paint('timber', 0x735236);
const OAK_DARK = paint('timber', 0x4c3422);
const BEECH_SEAT = paint('timber', 0xa67c52);
const GRANITE = paint('ashlar', 0x6c727a);
const GRANITE_DARK = paint('ashlar', 0x484d54);
const CAST_IRON = paint('metal', 0x2b2f36);
const BRASS = paint('metal', 0xcfa342);
const TERRACOTTA_WET = paint('plaster', 0xb85a3a);
const TERRACOTTA_DRY = paint('plaster', 0xc97b59);
const SLIP_CLAY = paint('plaster', 0x8f6b54);

const EMISSIVE_GLOW_HEX = 0xffcf6e;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(x, y, z) : fn;
  if (!col) return;
  g.set(x, y, z, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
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

const stampBowl = (g, cx, by, cz, rOuter, h, fn) => {
  for (let dy = 0; dy < h; dy += 1) {
    const r = rOuter * (0.55 + 0.45 * (dy / Math.max(1, h - 1)));
    const rIn = dy === 0 ? 0 : Math.max(0, r - 1.3);
    for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && d >= rIn) {
          pSet(g, cx + dx, by + dy, cz + dz, fn, MAT_STONE);
        }
      }
    }
  }
};

export const spec = Object.freeze({
  id: entryId,
  name: '陶艺脚踏坯轮',
  nameEn: 'Pottery Kick Throwing Wheel',
  lore: '陶艺工坊拉制陶瓶与粗陶碗钵的传统脚踏式石轮机台。四柱硬橡木榫卯框架集成倾斜陶工座凳，下层花岗岩铁箍脚踢大飞轮借铁立轴带动上层黄铜拉坯圆盘与双耳红陶坯，旁置挡泥围板、盛泥木盒、待烧陶碗架与铁架暖光工坊灯。',
  category: 'furnishing',
  domain: 'premises',
  packId: 'pack_c11_artisan_workshops_and_machines',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station']),
  tags: Object.freeze([
    'artisan_workshop',
    'pottery',
    'kick_wheel',
    'crafting_station',
    'terracotta',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'pottery_wheel_assembly',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  footprintMeters: Object.freeze({ width: 1.60, depth: 1.04, height: 1.54 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_potter_seat',
      role: 'station',
      part: 'pottery_wheel_assembly',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.45, y: 0, z: 0.85 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0.66, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.50, y: 0, z: 0.95 }) }),
    }),
    Object.freeze({
      id: 'sock_potter_bench',
      role: 'seat',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: -0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0.66, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.60, y: 0, z: -0.92 }) }),
    }),
    Object.freeze({
      id: 'sock_workshop_lamp',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: -0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 1.32, z: -0.38 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: -0.88 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_pottery_wheel',
      kind: 'station',
      domain: 'pottery',
      socket: 'sock_potter_seat',
      node: 'pottery_wheel_assembly',
      at: Object.freeze([wx(31), wy(41), wz(30)]),
    }),
    Object.freeze({
      id: 'seat_potter_bench',
      kind: 'seat',
      socket: 'sock_potter_bench',
      at: Object.freeze([wx(72), wy(33), wz(30)]),
    }),
    Object.freeze({
      id: 'light_workshop_lamp',
      kind: 'light',
      socket: 'sock_workshop_lamp',
      at: Object.freeze([wx(13), wy(67), wz(11)]),
    }),
  ]),
});

function buildFrameGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Symmetric Heavy White-Oak Base Skids & Floor Footings (x: 4..83, z: 4..55, y: 0..4)
  pBox(g, 4, 0, 4, 83, 3, 9, OAK_DARK, MAT_WOOD);
  pBox(g, 4, 0, 50, 83, 3, 55, OAK_DARK, MAT_WOOD);
  // End tie-beams & central lower thrust-bearing crossbeam
  pBox(g, 5, 0, 10, 11, 3, 49, OAK_DARK, MAT_WOOD);
  pBox(g, 77, 0, 10, 82, 3, 49, OAK_DARK, MAT_WOOD);
  pBox(g, 28, 3, 6, 34, 6, 53, OAK, MAT_WOOD);
  // Cast-iron lower spindle thrust bearing cup at center (31, 7, 30)
  pBox(g, 29, 7, 28, 33, 7, 32, CAST_IRON, MAT_METAL);

  // 2. Four Heavy White-Oak Corner Posts Framing the Kick Wheel (x: 6..56, z: 5..54, y: 4..40)
  for (const [px, pz] of [[6, 5], [6, 50], [52, 5], [52, 50]]) {
    pBox(g, px, 4, pz, px + 4, 40, pz + 4, OAK, MAT_WOOD);
    // Cast-iron base angle brackets
    pBox(g, px - 1, 3, pz - 1, px + 5, 5, pz + 5, CAST_IRON, MAT_METAL);
  }
  // Upper horizontal side rails (y: 35..38)
  pBox(g, 6, 35, 5, 56, 38, 9, OAK, MAT_WOOD);
  pBox(g, 6, 35, 50, 56, 38, 54, OAK, MAT_WOOD);
  pBox(g, 6, 35, 10, 10, 38, 49, OAK, MAT_WOOD);
  pBox(g, 52, 35, 10, 56, 38, 49, OAK, MAT_WOOD);

  // Upper bearing collar crossbeam (y: 33..35, spanning z: 8..51, x: 29..33) with bronze bushing
  pBox(g, 29, 33, 8, 33, 35, 51, OAK_DARK, MAT_WOOD);
  pBox(g, 29, 36, 28, 33, 36, 32, BRASS, MAT_METAL);

  // 3. Integrated Inclined Potter's Saddle Seat (x: 56..82, z: 16..43, y: 4..42)
  // Rear seat legs & diagonal support struts
  for (const sz of [16, 39]) {
    pBox(g, 76, 4, sz, 80, 32, sz + 4, OAK, MAT_WOOD);
    pBox(g, 62, 4, sz, 66, 29, sz + 4, OAK, MAT_WOOD);
    // Diagonal strut connecting seat frame to main wheel posts
    for (let s = 0; s < 10; s += 1) {
      pBox(g, 56 + s, 14 + s, sz + 1, 58 + s, 16 + s, sz + 3, OAK_DARK, MAT_WOOD);
    }
  }
  pBox(g, 62, 27, 16, 80, 29, 43, OAK_DARK, MAT_WOOD);
  // Contoured inclined beechwood saddle seat (tilted slightly forward toward -X wheelhead)
  for (let x = 61; x <= 82; x += 1) {
    const sy = 30 + Math.floor((x - 61) / 5);
    pBox(g, x, sy, 16, x, sy + 2, 43, BEECH_SEAT, MAT_WOOD);
  }
  // Curved rear lumbar backrest rail (x: 79..82, y: 35..42)
  pBox(g, 79, 34, 17, 81, 41, 19, OAK, MAT_WOOD);
  pBox(g, 79, 34, 40, 81, 41, 42, OAK, MAT_WOOD);
  pBox(g, 79, 38, 17, 82, 42, 42, BEECH_SEAT, MAT_WOOD);

  // 4. Timber Splash-Guard Table Surround & Open Circular Throwing Well (y: 38..44)
  for (let z = 5; z <= 54; z += 1) {
    for (let x = 6; x <= 56; x += 1) {
      const r = Math.hypot(x - 31, z - 30);
      // Leave generous circular open well (radius 15) for the rotating brass wheelhead & amphora
      if (r >= 15.0) {
        pBox(g, x, 38, z, x, 39, z, OAK, MAT_WOOD);
        // Raised splash-guard rim lip around outer edges & well inner lip
        if (x <= 8 || x >= 54 || z <= 7 || z >= 52 || r <= 16.4) {
          pBox(g, x, 40, z, x, 43, z, OAK_DARK, MAT_WOOD);
        }
      }
    }
  }

  // 5. Front-Left Wooden Clay Box with Sculpted Wet Clay Lump & Shaping Ribs (x: 9..22, z: 42..52)
  pBox(g, 9, 40, 42, 22, 45, 52, OAK_DARK, MAT_WOOD);
  pBox(g, 11, 41, 44, 20, 44, 50, SLIP_CLAY, MAT_STONE);
  // Sculpted wet clay wedge ready for throwing
  pBox(g, 12, 45, 45, 18, 48, 49, TERRACOTTA_WET, MAT_STONE);
  // Wooden potter's rib tools resting beside the clay box
  pBox(g, 42, 40, 45, 50, 41, 47, BEECH_SEAT, MAT_WOOD);
  pBox(g, 44, 40, 49, 51, 41, 50, BEECH_SEAT, MAT_WOOD);

  // 6. Rear Greenware Drying Ledge with Unfired Terracotta Bowls & Pitcher (x: 16..55, z: 4..14)
  pBox(g, 16, 40, 4, 55, 42, 14, BEECH_SEAT, MAT_WOOD);
  // Three sculpted unfired terracotta bowls + narrow-neck clay pitcher
  stampBowl(g, 24, 43, 9, 4.2, 5, TERRACOTTA_DRY);
  stampBowl(g, 35, 43, 9, 3.8, 5, TERRACOTTA_DRY);
  stampBowl(g, 46, 43, 9, 4.2, 4, TERRACOTTA_DRY);
  // Small unfired pitcher perched on right corner of rear ledge
  pBox(g, 51, 43, 7, 53, 48, 9, TERRACOTTA_DRY, MAT_STONE);
  pBox(g, 51, 49, 7, 53, 51, 9, TERRACOTTA_WET, MAT_STONE);

  // 7. Workshop Forged-Iron Lantern Stand at Rear-Left Corner (x: 7..16, z: 6..15, y: 40..76)
  pBox(g, 7, 40, 6, 9, 74, 8, CAST_IRON, MAT_METAL);
  pBox(g, 8, 72, 7, 14, 74, 12, CAST_IRON, MAT_METAL);
  // Hanging open 4-pillar iron lantern cage centered at (13, 66, 11)
  pBox(g, 10, 63, 8, 16, 64, 14, CAST_IRON, MAT_METAL);
  for (const [lx, lz] of [[10, 8], [16, 8], [10, 14], [16, 14]]) {
    pBox(g, lx, 65, lz, lx, 70, lz, CAST_IRON, MAT_METAL);
  }
  // Bright 4x5x4 emissive_glow lantern core (visible front, back, and both sides at night!)
  pBox(g, 11, 65, 9, 14, 69, 12, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Conical iron & brass lantern hood
  pBox(g, 9, 70, 7, 17, 71, 15, CAST_IRON, MAT_METAL);
  pBox(g, 11, 72, 9, 15, 73, 13, BRASS, MAT_METAL);
  pBox(g, 12, 74, 10, 14, 76, 12, BRASS, MAT_METAL);

  return g;
}

function buildWheelAssemblyChild(lodStep) {
  // Local grid 35 x 52 x 35 (VS = 0.02m -> 0.70m x 1.04m x 0.70m), centered at (17, y, 17)
  // Placed at world pos { x: wx(31), y: wy(8), z: wz(30) } -> world Y spans 0.16m .. 1.20m
  const g = new VoxelCraftGrid(35, 52, 35, { voxelSizeMeters: VS });
  const cx = 17;
  const cz = 17;

  // 1. Central Forged Iron Spindle (local y: 0..32)
  pBox(g, cx - 1, 0, cz - 1, cx + 1, 32, cz + 1, CAST_IRON, MAT_METAL);

  // 2. Massive Lower Granite Kick Flywheel with Cast-Iron Outer Tire Band (local y: 3..8, radius = 16.5)
  for (let y = 3; y <= 8; y += 1) {
    for (let z = 0; z < 35; z += 1) {
      for (let x = 0; x < 35; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 16.5) {
          if (r >= 15.2) {
            pSet(g, x, y, z, CAST_IRON, MAT_METAL);
          } else {
            const isGroove = (y === 8 || y === 3) && (Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1);
            pSet(g, x, y, z, isGroove ? GRANITE_DARK : GRANITE, MAT_STONE);
          }
        }
      }
    }
  }

  // 3. Upper Golden Brass Throwing Wheelhead (local y: 31..33, radius = 11.5)
  for (let y = 31; y <= 33; y += 1) {
    for (let z = 5; z <= 29; z += 1) {
      for (let x = 5; x <= 29; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 11.5) {
          const isRing = y === 33 && (Math.abs(r - 5.0) < 0.6 || Math.abs(r - 8.5) < 0.6);
          pSet(g, x, y, z, isRing ? CAST_IRON : BRASS, MAT_METAL);
        }
      }
    }
  }

  // 4. Sculpted Half-Thrown Two-Handled Red Terracotta Amphora Vase (local y: 34..51)
  const vaseProfile = [
    [34, 4.2], [35, 4.8], [36, 5.6], [37, 6.4], [38, 7.0], [39, 7.3],
    [40, 7.2], [41, 6.8], [42, 6.0], [43, 5.0], [44, 4.0], [45, 3.5],
    [46, 3.4], [47, 3.6], [48, 4.2], [49, 4.8], [50, 5.1], [51, 4.8],
  ];
  for (const [vy, rOut] of vaseProfile) {
    const rIn = vy <= 35 ? 0 : Math.max(0, rOut - 1.5);
    for (let z = 8; z <= 26; z += 1) {
      for (let x = 8; x <= 26; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= rOut && r >= rIn) {
          const isRib = vy === 39 || vy === 45 || vy === 50;
          pSet(g, x, vy, z, isRib ? SLIP_CLAY : TERRACOTTA_WET, MAT_STONE);
        }
      }
    }
  }
  // Twin curved loop handles on +X and -X sides of amphora (local y: 40..49)
  for (const sx of [-1, 1]) {
    pBox(g, cx + sx * 5, 47, cz - 1, cx + sx * 8, 48, cz + 1, TERRACOTTA_WET, MAT_STONE);
    pBox(g, cx + sx * 8, 41, cz - 1, cx + sx * 9, 47, cz + 1, TERRACOTTA_WET, MAT_STONE);
    pBox(g, cx + sx * 6, 40, cz - 1, cx + sx * 8, 41, cz + 1, TERRACOTTA_WET, MAT_STONE);
  }

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'pottery_wheel_assembly',
    position: { x: wx(31), y: wy(8), z: wz(30) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildFrameGrid();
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

  const children = [buildWheelAssemblyChild(lodStep)];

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

  const allNodes = [object3D, ...children];
  let vertexCount = 0;
  let drawCalls = 0;
  for (const node of allNodes) {
    if (node?.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
      vertexCount += node.stats.vertexCount;
      drawCalls += node.stats.drawCalls;
    } else {
      const bufs = node?.buffers ?? [];
      drawCalls += bufs.length;
      for (const buf of bufs) {
        if (buf?.positions?.length) vertexCount += Math.floor(buf.positions.length / 3);
      }
    }
  }

  return {
    id,
    entryId: id,
    craftTier: 'v3_mastercraft',
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: {
      voxelSizeMeters: VS * lodStep,
      vertexCount,
      drawCalls,
    },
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
