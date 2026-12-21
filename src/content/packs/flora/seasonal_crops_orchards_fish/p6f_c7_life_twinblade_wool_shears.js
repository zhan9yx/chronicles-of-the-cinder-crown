/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p6f_c7_life_twinblade_wool_shears.js
 * Session 5 Overnight Track C (Wave P6F01):
 * `c7_life_twinblade_wool_shears` - Forged-Steel Twin-Blade Wool Shears (锻钢双刃剪羊毛大剪).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_life_twinblade_wool_shears';

const VS = 0.008;
const NX = 46;
const NY = 24;
const NZ = 66;

// Immediate-evaluated surface paints
const IRON_HAMMERED = paint('metal', 0x2f353d);
const STEEL_FORGED = paint('metal', 0x76818e);
const STEEL_EDGE = paint('metal', 0xc9d2dc);
const STEEL_GUNMETAL = paint('metal', 0x4b535e);
const BRASS_COLLAR = paint('metal', 0xd6a642);
const COPPER_RIVET = paint('metal', 0xb66538);
const LEATHER_WRAP = paint('timber', 0x5c341f);
const LEATHER_LIGHT = paint('timber', 0x824c2d);
const OAK_BLOCK = paint('timber', 0x6b4a2c);
const OAK_DARK = paint('timber', 0x472f1c);
const WOOL_IVORY = paint('silk', 0xf2ece0);
const WOOL_CREAM = paint('silk', 0xd9cfb9);
const HEMP_TWINE = paint('silk', 0xa6895b);

const MAT_METAL = 'forged_metal';
const MAT_WOOD = 'wood';
const MAT_FABRIC = 'fabric';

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

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_METAL) => {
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
  name: '锻钢双刃剪羊毛大剪',
  nameEn: 'Forged-Steel Twin-Blade Wool Shears',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '锻钢双刃剪羊毛大剪',
  nameEn: 'Forged-Steel Twin-Blade Wool Shears',
  lore: '牧羊人手锻弹簧弓柄剪羊毛大剪，黑铁回弹弓身配棕革护指缠柄与黄铜束箍，双片斜磨精钢利刃呈锐角交错，置于浸油橡木托板与新剪羊绒小捆之上。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['shearing', 'wool_shears', 'forged_steel', 'life_skill', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c7_life_twinblade_wool_shears_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"grip_wool_shears","kind":"control","socket":"sock_c7_life_twinblade_wool_shears_front","at":[0,0.08,-0.1]}),
  ]),
});

function buildWoolShearsGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const cx = 20;

  // 1. Low rustic oiled-oak shearing rest board grounded flush at y = 0..4
  pBox(g, 4, 0, 6, 40, 2, 58, OAK_DARK, MAT_WOOD);
  pBox(g, 5, 3, 7, 39, 4, 57, OAK_BLOCK, MAT_WOOD);
  // Subtle wood plank seam & brass corner nails
  pBox(g, 19, 4, 7, 19, 4, 57, OAK_DARK, MAT_WOOD);
  for (const [nx, nz] of [[7, 9], [37, 9], [7, 55], [37, 55]]) {
    pSet(g, nx, 4, nz, BRASS_COLLAR, MAT_METAL);
  }

  // 2. Heart-shaped forged spring-steel bow handle (z: 8..22, centered at x = cx, y = 5..10)
  const bowSteps = 64;
  for (let i = 0; i <= bowSteps; i += 1) {
    const t = i / bowSteps;
    const ang = -Math.PI * 0.78 + t * Math.PI * 1.56;
    const bx = cx + Math.sin(ang) * 7.5;
    const bz = 14.5 - Math.cos(ang) * 6.0;
    const fn = (i % 6 === 0) ? STEEL_GUNMETAL : IRON_HAMMERED;
    pBox(g, bx - 1, 5, bz - 1, bx + 1, 9, bz + 1, fn, MAT_METAL);
  }
  // Copper reinforcing rivet at rear bow apex
  pBox(g, cx - 1, 6, 8, cx + 1, 8, 9, COPPER_RIVET, MAT_METAL);

  // 3. Twin tapering spring shanks extending from bow (z = 19) to blade shoulders (z = 36)
  for (const side of [-1, 1]) {
    for (let z = 19; z <= 36; z += 1) {
      const t = (z - 19) / 17;
      // Converges slightly toward scissor waist then flares slightly at shoulder
      const sx = cx + side * (6.2 * (1 - t) + 3.2 * t);
      const isLeather = z >= 22 && z <= 31;
      const isCollar = z === 32 || z === 33;
      const fn = isCollar
        ? BRASS_COLLAR
        : isLeather
          ? (z % 3 === 0 ? LEATHER_LIGHT : LEATHER_WRAP)
          : IRON_HAMMERED;
      const mat = isLeather ? MAT_FABRIC : MAT_METAL;
      pBox(g, sx - 1, 5, z, sx + 1, isLeather ? 10 : 8, z, fn, mat);
    }
  }

  // 4. Twin beveled forged-steel shearing blades crossing in an open V (z: 36..61)
  // Left blade angles gently inward-right; right blade angles gently inward-left, slightly raised for V-clearance
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const bz = 36 + t * 25;
    const width = Math.max(1.2, 4.4 * (1 - t * 0.78));

    // Lower-left blade (y = 5..7)
    const lxOuter = cx - (4.2 * (1 - t) + 0.6 * t);
    const lxInner = lxOuter + width;
    for (let x = Math.round(lxOuter); x <= Math.round(lxInner); x += 1) {
      const isEdge = x >= Math.round(lxInner) - 1;
      const isSpine = x <= Math.round(lxOuter) + 1;
      const fn = isEdge ? STEEL_EDGE : isSpine ? STEEL_GUNMETAL : STEEL_FORGED;
      pBox(g, x, 5, bz, x, isSpine ? 7 : 6, bz, fn, MAT_METAL);
    }

    // Upper-right blade slightly angled open & elevated (y = 7..9) for unmistakable twin-blade silhouette
    const rxOuter = cx + (5.2 * (1 - t) + 7.2 * t);
    const rxInner = rxOuter - width;
    for (let x = Math.round(rxInner); x <= Math.round(rxOuter); x += 1) {
      const isEdge = x <= Math.round(rxInner) + 1;
      const isSpine = x >= Math.round(rxOuter) - 1;
      const fn = isEdge ? STEEL_EDGE : isSpine ? STEEL_GUNMETAL : STEEL_FORGED;
      pBox(g, x, 7, bz, x, isSpine ? 9 : 8, bz, fn, MAT_METAL);
    }
  }

  // 5. Small freshly sheared ivory wool fleece bundle tied with hemp twine on right edge of board (x: 30..40, z: 12..28)
  for (const [wx0, wy0, wz0, wr] of [
    [34, 8, 16, 4.4],
    [35, 9, 21, 4.8],
    [34, 8, 25, 4.0],
    [33, 12, 20, 3.6],
  ]) {
    stampSphere(
      g,
      wx0,
      wy0,
      wz0,
      wr,
      (x, y, z) => (((x + y + z) & 2) === 0 ? WOOL_IVORY : WOOL_CREAM),
      MAT_FABRIC,
    );
  }
  // Hemp twine band cinched around middle of wool fleece bundle (z = 20..21)
  for (let y = 5; y <= 15; y += 1) {
    for (let x = 30; x <= 40; x += 1) {
      if (Math.hypot(x - 34.5, y - 9.5) >= 3.8 && Math.hypot(x - 34.5, y - 9.5) <= 5.2) {
        pSet(g, x, y, 20, HEMP_TWINE, MAT_FABRIC);
      }
    }
  }

  return g;
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildWoolShearsGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children: [],
  };

  const root = {
    name: `${id}_measure_root`,
    children: rootBuffers.map((b) => bufferToMeasureNode(b, 0)),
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
