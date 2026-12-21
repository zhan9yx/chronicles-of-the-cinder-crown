/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p6f_c7_life_bamboo_long_fishing_rod.js
 * Session 5 Overnight Track C (Wave P6F01):
 * `c7_life_bamboo_long_fishing_rod` - Emerald-Node Long Bamboo Fishing Rod with Brass Reel (翠节长竹钓竿与绕线铜轮).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_life_bamboo_long_fishing_rod';

const VS = 0.012;
const NX = 112;
const NY = 48;
const NZ = 26;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Surface paints (evaluated immediately to hex integers)
const BAMBOO_EMERALD = paint('timber', 0x4e7c3e);
const BAMBOO_OLIVE = paint('timber', 0x6f8f45);
const BAMBOO_NODE = paint('timber', 0x2e4523);
const CORK_GRIP = paint('plaster', 0xc2935b);
const WALNUT_STAND = paint('timber', 0x4a2f1d);
const OAK_BRACE = paint('timber', 0x734e30);
const BRASS_BRIGHT = paint('metal', 0xdcb04a);
const BRASS_AGED = paint('metal', 0x9b742a);
const COPPER_TRIM = paint('metal', 0xb8663a);
const IRON_DARK = paint('metal', 0x2f343c);
const SILK_CRIMSON = paint('silk', 0xa8282c);
const HEMP_LINE = paint('silk', 0xd8cdb4);
const FLOAT_IVORY = paint('plaster', 0xf0e8d4);
const FLOAT_VERMILION = paint('glaze', 0xd93b2b);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_FABRIC = 'fabric';
const MAT_CERAMIC = 'ceramic';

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
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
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

function bufferToMeasureNode(buf, yOffset = 0) {
  const posArr = buf.positions || [];
  const colArr = buf.colors || [];
  const count = buf.vertexCount ?? Math.floor(posArr.length / 3);
  let minY = Infinity;
  for (let i = 1; i < posArr.length; i += 3) {
    const y = posArr[i] + yOffset;
    if (y < minY) minY = y;
  }
  return {
    name: buf.materialKey || buf.name || 'default',
    geometry: {
      attributes: {
        position: { count },
        color: {
          count,
          getX: (i) => colArr[i * 3] ?? 0,
          getY: (i) => colArr[i * 3 + 1] ?? 0,
          getZ: (i) => colArr[i * 3 + 2] ?? 0,
        },
      },
      boundingBox: { min: { y: Number.isFinite(minY) ? minY : 0 } },
      computeBoundingBox() {},
    },
    children: [],
  };
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '翠节长竹钓竿与绕线铜轮',
  nameEn: 'Emerald-Node Long Bamboo Fishing Rod',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '翠节长竹钓竿与绕线铜轮',
  nameEn: 'Emerald-Node Long Bamboo Fishing Rod',
  lore: '精选岭南老青竹烘烤矫直而成的长节钓竿，竹节饱满分明，软木握柄缠以朱红丝线，配侧装黄铜绕线轮与双色浮标，架于胡桃木岸边支座上随时出钓。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['fishing', 'bamboo_rod', 'life_skill', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'brass_fishing_reel',
    mode: 'spin',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.35,
    cycleSeconds: 4.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c7_life_bamboo_long_fishing_rod_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"grip_bamboo_rod","kind":"control","socket":"sock_c7_life_bamboo_long_fishing_rod_front","node":"brass_fishing_reel","at":[-0.384,0.132,0.024]}),
  ]),
});

function buildRodGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const cz = 12;

  // 1. Grounded walnut & oak riverbank twin-fork rod rest cradle (y: 0..17)
  // Rear low cradle at x = 14..22
  pBox(g, 12, 0, cz - 5, 22, 1, cz + 5, WALNUT_STAND, MAT_WOOD);
  pBox(g, 14, 2, cz - 3, 20, 3, cz + 3, OAK_BRACE, MAT_WOOD);
  pBox(g, 16, 4, cz - 2, 18, 9, cz - 1, WALNUT_STAND, MAT_WOOD);
  pBox(g, 16, 4, cz + 1, 18, 9, cz + 2, WALNUT_STAND, MAT_WOOD);
  pBox(g, 16, 4, cz - 1, 18, 7, cz + 1, OAK_BRACE, MAT_WOOD);
  // Brass corner pins on rear base
  pSet(g, 13, 1, cz - 4, BRASS_AGED, MAT_METAL);
  pSet(g, 21, 1, cz - 4, BRASS_AGED, MAT_METAL);
  pSet(g, 13, 1, cz + 4, BRASS_AGED, MAT_METAL);
  pSet(g, 21, 1, cz + 4, BRASS_AGED, MAT_METAL);

  // Front taller Y-fork cradle at x = 50..60
  pBox(g, 48, 0, cz - 6, 58, 1, cz + 6, WALNUT_STAND, MAT_WOOD);
  pBox(g, 50, 2, cz - 4, 56, 3, cz + 4, OAK_BRACE, MAT_WOOD);
  pBox(g, 52, 4, cz - 2, 54, 16, cz + 2, WALNUT_STAND, MAT_WOOD);
  // Y-fork notch cradling the bamboo shaft around y = 19..21
  pBox(g, 52, 16, cz - 3, 54, 22, cz - 2, OAK_BRACE, MAT_WOOD);
  pBox(g, 52, 16, cz + 2, 54, 22, cz + 3, OAK_BRACE, MAT_WOOD);
  pBox(g, 52, 16, cz - 1, 54, 18, cz + 1, BRASS_AGED, MAT_METAL);

  // Connecting floor runner plank between the two cradles (y: 0..1)
  pBox(g, 22, 0, cz - 2, 48, 1, cz + 2, WALNUT_STAND, MAT_WOOD);
  pBox(g, 24, 1, cz - 1, 46, 1, cz + 1, OAK_BRACE, MAT_WOOD);

  // 2. Long jointed emerald bamboo fishing rod angled from butt (x=4, y=6) to tip (x=106, y=38)
  const x0 = 4;
  const y0 = 6.5;
  const x1 = 106;
  const y1 = 38.5;
  const steps = 160;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const rx = x0 + (x1 - x0) * t;
    // Slight natural upward flex curve near the slender tip
    const ry = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 1.4;
    const isGrip = t < 0.16;
    const isReelSeat = t >= 0.16 && t < 0.22;
    const isNode = !isGrip && !isReelSeat && (Math.floor(t * 100) % 13 === 0);

    let rad = isGrip ? 2.4 : isReelSeat ? 2.1 : 1.9 - t * 1.05;
    if (isNode) rad += 0.45;

    let fn = BAMBOO_EMERALD;
    let mat = MAT_WOOD;
    if (t < 0.02) {
      fn = BRASS_BRIGHT;
      mat = MAT_METAL;
    } else if (isGrip) {
      fn = i % 7 === 0 ? SILK_CRIMSON : CORK_GRIP;
      mat = i % 7 === 0 ? MAT_FABRIC : MAT_WOOD;
    } else if (isReelSeat) {
      fn = i % 3 === 0 ? COPPER_TRIM : BRASS_AGED;
      mat = MAT_METAL;
    } else if (isNode) {
      fn = BAMBOO_NODE;
      mat = MAT_WOOD;
    } else {
      fn = (Math.floor(i / 4) % 2 === 0) ? BAMBOO_EMERALD : BAMBOO_OLIVE;
    }
    stampSphere(g, rx, ry, cz, rad, fn, mat);
  }

  // 3. Crimson silk whipping & brass wire line-guide rings along the underside of the rod
  for (const gt of [0.34, 0.52, 0.70, 0.86, 0.99]) {
    const gx = x0 + (x1 - x0) * gt;
    const gy = y0 + (y1 - y0) * gt + Math.sin(gt * Math.PI) * 1.4;
    // Crimson thread wrap
    stampSphere(g, gx, gy, cz, 1.55 - gt * 0.45, SILK_CRIMSON, MAT_FABRIC);
    // Brass wire guide eye hanging just below shaft
    const eyeY = Math.round(gy - 2.4);
    const ix = Math.round(gx);
    pSet(g, ix, eyeY + 1, cz, BRASS_BRIGHT, MAT_METAL);
    pSet(g, ix, eyeY, cz - 1, BRASS_BRIGHT, MAT_METAL);
    pSet(g, ix, eyeY, cz + 1, BRASS_BRIGHT, MAT_METAL);
    pSet(g, ix, eyeY - 1, cz, BRASS_AGED, MAT_METAL);
  }

  // 4. Brass reel mounting foot under the reel seat (x = 22..26, y = 10..13)
  pBox(g, 22, 11, cz, 26, 13, cz + 3, BRASS_AGED, MAT_METAL);
  pBox(g, 23, 10, cz + 2, 25, 11, cz + 4, COPPER_TRIM, MAT_METAL);

  // 5. Taut hemp fishing line dropping from tip (x=106, y=38) down to resting bobber & iron hook at y=0..6
  for (let y = 10; y <= 37; y += 1) {
    const swayX = 106 + Math.round(Math.sin(y * 0.14) * 0.6);
    pSet(g, swayX, y, cz, HEMP_LINE, MAT_FABRIC);
  }
  // Two-tone painted bobber float resting on ground beside rod tip (x = 104..108, y = 0..10)
  pBox(g, 105, 0, cz - 1, 107, 1, cz + 1, WALNUT_STAND, MAT_WOOD);
  stampSphere(g, 106, 4.0, cz, 2.5, FLOAT_IVORY, MAT_CERAMIC);
  stampSphere(g, 106, 6.2, cz, 2.3, FLOAT_VERMILION, MAT_CERAMIC);
  pBox(g, 106, 8, cz, 106, 10, cz, BRASS_BRIGHT, MAT_METAL);
  // Small dark forged-iron hook coiled beside the float at y = 0..1
  pBox(g, 100, 0, cz + 2, 103, 0, cz + 2, IRON_DARK, MAT_METAL);
  pSet(g, 100, 0, cz + 3, IRON_DARK, MAT_METAL);
  pSet(g, 101, 0, cz + 4, IRON_DARK, MAT_METAL);
  pSet(g, 102, 1, cz + 3, BRASS_BRIGHT, MAT_METAL);

  return g;
}

function buildBrassReelChild(lodStep) {
  // Local 11 x 11 x 7 grid for side-mounted brass winding reel
  const g = new VoxelCraftGrid(11, 11, 7, { voxelSizeMeters: VS });
  const cx = 5;
  const cy = 5;
  // Back & front perforated brass sideplates (z = 1 and z = 5)
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 4.2 && (r >= 2.2 || r <= 1.2)) {
        pSet(g, cx + dx, cy + dy, 1, r > 3.2 ? BRASS_BRIGHT : BRASS_AGED, MAT_METAL);
        pSet(g, cx + dx, cy + dy, 5, r > 3.2 ? BRASS_BRIGHT : COPPER_TRIM, MAT_METAL);
      }
      if (r <= 3.1) {
        // Spool wound with hemp line (z = 2..4)
        pBox(g, cx + dx, cy + dy, 2, cx + dx, cy + dy, 4, HEMP_LINE, MAT_FABRIC);
      }
    }
  }
  // Center axle and wooden crank knob on outer face (z = 5..6)
  pBox(g, cx, cy, 0, cx, cy, 5, IRON_DARK, MAT_METAL);
  pBox(g, cx, cy, 5, cx + 3, cy + 1, 5, BRASS_BRIGHT, MAT_METAL);
  pBox(g, cx + 3, cy + 1, 6, cx + 3, cy + 2, 6, WALNUT_STAND, MAT_WOOD);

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
    name: 'brass_fishing_reel',
    position: { x: wx(24), y: wy(6), z: wz(16) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildRodGrid();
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

  const reelChild = buildBrassReelChild(lodStep);
  const children = [reelChild];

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

  const root = {
    name: `${id}_measure_root`,
    children: [
      ...rootBuffers.map((b) => bufferToMeasureNode(b, 0)),
      ...reelChild.buffers.map((b) => bufferToMeasureNode(b, reelChild.position.y)),
    ],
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
    root,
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
