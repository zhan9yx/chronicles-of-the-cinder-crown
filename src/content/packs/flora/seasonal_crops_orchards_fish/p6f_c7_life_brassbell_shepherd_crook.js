/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p6f_c7_life_brassbell_shepherd_crook.js
 * Phase 6 Standalone Deterministic Hard-Voxel Prop Module:
 * `c7_life_brassbell_shepherd_crook` - Brassbell Shepherd Crook (铜铃牧羊曲柄长杖).
 *
 * Pure hard-voxel craft (ash wood, leather wrap, wrought iron, burnished brass, copper, stone stand,
 * and dyed wool tassel; zero three imports, zero fluid channels):
 *  - Rustic stone-and-timber display socket grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Lathe-carved ash-wood staff with wrought-iron ferrule, cross-wrapped leather grip, and brass collars.
 *  - Graceful curved J-hook crook arch with brass finial and scarlet woolen tassel knot.
 *  - Articulated swinging burnished brass shepherd bell (`shepherd_brass_bell`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_life_brassbell_shepherd_crook';

const VS = 0.012;
const NX = 39;
const NY = 146;
const NZ = 31;
const CX = 15;
const CZ = 15;
const MID_X = 19.5;
const MID_Z = 15.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const ASH_WOOD = paint('timber', 0x9b6e44);
const ASH_DARK = paint('timber', 0x6c482a);
const STAND_OAK = paint('timber', 0x563923);
const LEATHER_GRIP = paint('silk', 0x4b2f20);
const LEATHER_STITCH = paint('silk', 0x7d5336);
const BRASS_BRIGHT = paint('metal', 0xdfb24c);
const BRASS_AGED = paint('metal', 0x9f772b);
const COPPER_RING = paint('metal', 0xbe6d3c);
const WROUGHT_IRON = paint('metal', 0x2f343c);
const STONE_BASE = paint('ashlar', 0x74777d);
const STONE_LIGHT = paint('ashlar', 0x96999f);
const WOOL_RED = paint('silk', 0xa82a2c);
const WOOL_CREAM = paint('silk', 0xe2d5ba);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';
const MAT_CLOTH = 'cloth';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_WOOD) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_WOOD) => {
  const rr = Math.ceil(r);
  for (let dy = -rr; dy <= rr; dy += 1) {
    for (let dz = -rr; dz <= rr; dz += 1) {
      for (let dx = -rr; dx <= rr; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= r) {
          pSet(g, cx + dx, cy + dy, cz + dz, fn, mat);
        }
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '铜铃牧羊曲柄长杖',
  nameEn: 'Brassbell Shepherd Crook',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜铃牧羊曲柄长杖',
  nameEn: 'Brassbell Shepherd Crook',
  lore: '高地牧人世代沿用的白蜡木曲柄长杖。杖尾包覆锻铁尖箍稳立于石木杖座，中段缠绕耐磨牛皮握把与紫铜束环，顶端弯卷成圆润羊钩并垂悬一枚清脆黄铜牧铃与绯红毛绒流苏。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['ranch', 'chime']),
  tags: Object.freeze([
    'prop',
    'shepherd',
    'crook',
    'brass_bell',
    'pastoral',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'shepherd_brass_bell',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.22,
    cycleSeconds: 2.6,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c7_life_brassbell_shepherd_crook_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"chime_shepherd_bell","kind":"control","socket":"sock_c7_life_brassbell_shepherd_crook_front","node":"shepherd_brass_bell","at":[0.09,1.368,-0.006]}),
    Object.freeze({"id":"grip_crook_shaft","kind":"control","socket":"sock_c7_life_brassbell_shepherd_crook_front","at":[-0.054,0.888,-0.006]}),
  ]),
});

function buildCrookGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded rustic stone-and-timber display plinth (y: 0..7)
  stampDisc(g, CX + 3, 0, CZ, 12.2, STONE_BASE, MAT_STONE);
  stampDisc(g, CX + 3, 1, CZ, 11.8, STONE_BASE, MAT_STONE);
  stampDisc(g, CX + 3, 2, CZ, 10.6, STONE_LIGHT, MAT_STONE);
  stampDisc(g, CX + 3, 3, CZ, 9.6, STONE_LIGHT, MAT_STONE);
  stampDisc(g, CX, 4, CZ, 6.2, STAND_OAK, MAT_WOOD);
  stampDisc(g, CX, 5, CZ, 5.4, STAND_OAK, MAT_WOOD);
  stampDisc(g, CX, 6, CZ, 4.4, WROUGHT_IRON, MAT_METAL);
  stampDisc(g, CX, 7, CZ, 3.6, WROUGHT_IRON, MAT_METAL);

  // Small iron anchor cleats on the stone base
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bx = Math.round(CX + 3 + Math.cos(ang) * 9.5);
    const bz = Math.round(CZ + Math.sin(ang) * 9.5);
    pBox(g, bx - 1, 2, bz - 1, bx + 1, 4, bz + 1, WROUGHT_IRON, MAT_METAL);
  }

  // 2. Wrought-iron ferrule & carved ash-wood staff shaft (y: 8..112)
  for (let y = 8; y <= 112; y += 1) {
    let r = 2.15;
    let fn = (y % 5 === 0) ? ASH_DARK : ASH_WOOD;
    let mat = MAT_WOOD;

    if (y <= 17) {
      // Lower iron ferrule boot
      r = 2.35 - ((y - 8) / 9) * 0.15;
      fn = y === 17 ? BRASS_AGED : WROUGHT_IRON;
      mat = MAT_METAL;
    } else if (y === 48 || y === 49 || y === 82 || y === 83) {
      // Decorative copper & brass binding collars framing leather grip
      r = 2.65;
      fn = (y === 48 || y === 83) ? BRASS_BRIGHT : COPPER_RING;
      mat = MAT_METAL;
    } else if (y >= 50 && y <= 81) {
      // Cross-wrapped stitched leather grip
      r = 2.45;
      fn = ((y % 4 === 0) ? LEATHER_STITCH : LEATHER_GRIP);
      mat = MAT_CLOTH;
    } else if (y >= 107 && y <= 111) {
      // Upper brass neck sleeve & scarlet wool tassel wrap
      r = y === 109 ? 2.85 : 2.55;
      fn = (y === 108 || y === 110) ? WOOL_RED : BRASS_BRIGHT;
      mat = (y === 108 || y === 110) ? MAT_CLOTH : MAT_METAL;
    } else if (y % 11 === 0) {
      // Subtle carved pastoral measuring ring notches
      r = 2.35;
      fn = ASH_DARK;
    }

    stampDisc(g, CX, y, CZ, r, fn, mat);
  }

  // Hanging scarlet & cream wool tassel tails tied at y = 108 on -X side
  for (let i = 0; i < 14; i += 1) {
    const ty = 107 - i;
    const tx = CX - 3 - Math.floor(i * 0.15);
    const fn = i > 10 ? WOOL_CREAM : WOOL_RED;
    stampSphere(g, tx, ty, CZ + (i % 2 === 0 ? 1 : -1), i > 9 ? 1.5 : 1.1, fn, MAT_CLOTH);
  }

  // 3. Iconic J-Hook Shepherd Crook Arch (y: 112..143, arching +X to x = 35 and curling inward)
  const steps = 64;
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    // Semicircular arch from angle PI (left shaft top at x=15) over PI/2 (top at y=141) to -0.35*PI (inward curl)
    const ang = Math.PI - t * Math.PI * 1.42;
    const archCenterX = CX + 9.5;
    const archCenterY = 128.0;
    const radX = 9.5 - t * 1.4;
    const radY = 14.0 - t * 2.2;
    const px = archCenterX + Math.cos(ang) * radX;
    const py = archCenterY + Math.sin(ang) * radY;
    const thickness = 2.15 - t * 0.45;
    const isBand = s === 18 || s === 36 || s === 54;
    const fn = isBand ? BRASS_BRIGHT : (s % 4 === 0 ? ASH_DARK : ASH_WOOD);
    const mat = isBand ? MAT_METAL : MAT_WOOD;
    stampSphere(g, px, py, CZ, thickness, fn, mat);
  }

  // Brass spiral finial cap at crook tip
  stampSphere(g, CX + 13.5, 117.5, CZ, 2.2, BRASS_BRIGHT, MAT_METAL);
  stampSphere(g, CX + 12.2, 117.0, CZ, 1.4, COPPER_RING, MAT_METAL);

  // Upper brass eyelet loop under the crook crown (x = 27, y = 138..140) holding the bell cord
  pBox(g, 26, 134, CZ, 28, 139, CZ, BRASS_AGED, MAT_METAL);
  pBox(g, 27, 126, CZ, 27, 134, CZ, LEATHER_STITCH, MAT_CLOTH);

  return g;
}

function buildBellChild(lodStep) {
  // Local grid 11 x 14 x 11 (VS = 0.012m -> 0.132m x 0.168m x 0.132m)
  const g = new VoxelCraftGrid(11, 14, 11, { voxelSizeMeters: VS });
  // Flared brass shepherd bell skirt (y: 2..11)
  for (let y = 2; y <= 11; y += 1) {
    const t = (y - 2) / 9;
    const r = 4.2 * (1 - t * 0.52);
    const fn = (y === 2 || y === 6) ? BRASS_AGED : (y === 10 ? COPPER_RING : BRASS_BRIGHT);
    stampDisc(g, 5, y, 5, r, fn, MAT_METAL);
  }
  // Hollow bell mouth rim & hanging iron clapper ball (y: 0..3)
  stampSphere(g, 5, 1.5, 5, 1.6, WROUGHT_IRON, MAT_METAL);
  // Top suspension ring (y: 12..13)
  pBox(g, 4, 12, 5, 6, 13, 5, BRASS_AGED, MAT_METAL);

  const meshed = g.meshWithBakedAO({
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
    name: 'shepherd_brass_bell',
    position: { x: wx(27), y: wy(114), z: wz(CZ) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : entryId;
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildCrookGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildBellChild(lodStep)];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  const meshStats = computeMeshStats(object3D);

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    craftTier: 'v3_mastercraft',
    bounds: meshed.bounds,
    stats: { voxelSizeMeters: VS * lodStep, vertexCount: meshStats.vertexCount, drawCalls: meshStats.drawCalls },
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  ASSET_META,
  spec,
  atomicSpec,
  kineticParts,
  build,
};

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
