/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p6f_c7_life_bankside_landing_net.js
 * Session 5 Overnight Track C (Wave P6F01):
 * `c7_life_bankside_landing_net` - Riverbank Bentwood Landing Net (河岸曲木抄鱼网兜).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_life_bankside_landing_net';

const VS = 0.010;
const NX = 48;
const NY = 34;
const NZ = 112;

// Immediate-evaluated surface paints
const ASH_BENTWOOD = paint('timber', 0xc9a56e);
const WALNUT_LAMINATE = paint('timber', 0x5c3a22);
const OAK_THROAT = paint('timber', 0x875c35);
const LEATHER_GRIP = paint('timber', 0x4f2c1b);
const LEATHER_STITCH = paint('timber', 0x7a482c);
const BRASS_RING = paint('metal', 0xd8aa44);
const BRASS_RIVET = paint('metal', 0xa67a29);
const TWINE_CRIMSON = paint('silk', 0x9c2b2e);
const HEMP_MESH_LIGHT = paint('silk', 0xd7caa8);
const HEMP_MESH_MID = paint('silk', 0xb6a47e);
const HEMP_MESH_DAMP = paint('silk', 0x7d7055);
const STONE_REST = paint('ashlar', 0x6b7075);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_FABRIC = 'fabric';
const MAT_STONE = 'stone';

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
  name: '河岸曲木抄鱼网兜',
  nameEn: 'Riverbank Bentwood Landing Net',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '河岸曲木抄鱼网兜',
  nameEn: 'Riverbank Bentwood Landing Net',
  lore: '白蜡木与胡桃木蒸汽热弯压合而成的椭圆形曲木抄网，木柄缠以深棕鞍革与黄铜挂环，喉部朱红蜡绳紧扎铜铆加固，深兜手织麻绳菱格网兜承重耐水。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['fishing', 'landing_net', 'bentwood', 'life_skill', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c7_life_bankside_landing_net_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"grip_landing_net","kind":"control","socket":"sock_c7_life_bankside_landing_net_front","at":[0,0.14,-0.36]}),
  ]),
});

function buildLandingNetGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const cx = 24;

  // 1. Small riverside cobblestone rest under handle neck so net sits cleanly at y = 0 with hoop raised
  for (let y = 0; y <= 6; y += 1) {
    const rx = 6.5 - y * 0.45;
    const rz = 5.5 - y * 0.35;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
          pSet(g, cx + dx, y, 42 + dz, STONE_REST, MAT_STONE);
        }
      }
    }
  }

  // 2. Turned wooden handle (z: 6..50, rising gently from y = 2 at pommel to y = 16 at Y-throat)
  for (let z = 6; z <= 50; z += 1) {
    const t = (z - 6) / 44;
    const cy = 2.6 + t * 14.4;
    const isPommel = z <= 8;
    const isLeather = z >= 9 && z <= 26;
    const isBinding = z >= 46 && z <= 50;
    const r = isPommel ? 2.4 : isLeather ? 2.6 : isBinding ? 2.7 : 2.2;
    let fn = ASH_BENTWOOD;
    let mat = MAT_WOOD;
    if (isPommel) {
      fn = BRASS_RING;
      mat = MAT_METAL;
    } else if (isLeather) {
      fn = (z % 4 === 0) ? LEATHER_STITCH : LEATHER_GRIP;
      mat = MAT_FABRIC;
    } else if (isBinding) {
      fn = (z % 2 === 0) ? TWINE_CRIMSON : BRASS_RIVET;
      mat = (z % 2 === 0) ? MAT_FABRIC : MAT_METAL;
    } else {
      fn = (z % 5 === 0) ? WALNUT_LAMINATE : ASH_BENTWOOD;
    }
    stampSphere(g, cx, cy, z, r, fn, mat);
  }
  // Brass lanyard ring at pommel tip (z = 2..5, grounded at y = 0..4)
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI * 2;
    const rz = 4.2 + Math.cos(ang) * 2.2;
    const ry = 2.2 + Math.sin(ang) * 2.0;
    pSet(g, cx, ry, rz, BRASS_RING, MAT_METAL);
    pSet(g, cx + 1, ry, rz, BRASS_RIVET, MAT_METAL);
  }

  // 3. Laminated oval steam-bent ash & walnut hoop (z: 50..104, center at z=77, rx=19, rz=27)
  // Hoop rises slightly toward far tip (y = 17 at throat to y = 25 at far bow)
  const hoopCZ = 77;
  const rxHoop = 19.0;
  const rzHoop = 27.0;
  const hoopYAtZ = (z) => 17.0 + ((z - 50) / 54) * 8.0;

  // Solid oak triangular throat wedge where hoop arms meet handle (z: 49..58)
  for (let z = 49; z <= 58; z += 1) {
    const w = Math.round(2.5 + (z - 49) * 0.65);
    const cy = Math.round(hoopYAtZ(z));
    pBox(g, cx - w, cy - 1, z, cx + w, cy + 1, z, OAK_THROAT, MAT_WOOD);
  }
  pSet(g, cx, 18, 53, BRASS_RING, MAT_METAL);
  pSet(g, cx, 18, 56, BRASS_RING, MAT_METAL);

  // Steam-bent laminated hoop rim (inner walnut ply + outer ash ply)
  const segs = 120;
  for (let i = 0; i < segs; i += 1) {
    const ang = (i / segs) * Math.PI * 2;
    const hx = cx + Math.sin(ang) * rxHoop;
    const hz = hoopCZ - Math.cos(ang) * rzHoop;
    const hy = hoopYAtZ(hz);
    stampSphere(g, hx, hy, hz, 2.0, ASH_BENTWOOD, MAT_WOOD);
    // Darker walnut inner lamination stripe
    const ix = cx + Math.sin(ang) * (rxHoop - 1.2);
    const iz = hoopCZ - Math.cos(ang) * (rzHoop - 1.2);
    stampSphere(g, ix, hy, iz, 1.15, WALNUT_LAMINATE, MAT_WOOD);
    // Crimson binding knots along hoop rim where net attaches
    if (i % 8 === 0) {
      stampSphere(g, hx, hy - 0.8, hz, 1.35, TWINE_CRIMSON, MAT_FABRIC);
    }
  }

  // 4. Deep hand-knotted hemp lattice mesh basket hanging down to ground y = 0..2
  const stepsU = 36;
  const stepsV = 24;
  for (let iv = 1; iv <= stepsV; iv += 1) {
    const v = iv / stepsV; // 0 = hoop rim, 1 = bottom of basket
    // Basket tapers gently as it hangs down into a rounded sack resting on ground (minY = 0)
    const shrink = Math.cos(v * Math.PI * 0.44);
    const drop = Math.sin(v * Math.PI * 0.5) * 18.0;
    for (let iu = 0; iu < stepsU; iu += 1) {
      const ang = (iu / stepsU) * Math.PI * 2;
      const mx = cx + Math.sin(ang) * rxHoop * shrink;
      const mz = hoopCZ - Math.cos(ang) * rzHoop * shrink;
      const my = Math.max(0, hoopYAtZ(mz) - drop);
      // Diamond woven lattice pattern + solid knotted bottom pocket
      const isStrand = (iu % 3 === 0) || (iv % 3 === 0) || ((iu + iv) % 4 === 0) || iv >= stepsV - 2;
      if (!isStrand) continue;
      const colFn = my <= 3 ? HEMP_MESH_DAMP : (iv % 2 === 0 ? HEMP_MESH_LIGHT : HEMP_MESH_MID);
      pSet(g, mx, my, mz, colFn, MAT_FABRIC);
      if (iv >= stepsV - 2) {
        pSet(g, mx, Math.max(0, my - 1), mz, HEMP_MESH_DAMP, MAT_FABRIC);
      }
    }
  }
  // Grounded woven net bottom patch resting cleanly on y = 0..1
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      if ((dx * dx) / 36 + (dz * dz) / 49 <= 1.0 && ((dx + dz) % 2 === 0)) {
        pSet(g, cx + dx, 0, hoopCZ + dz, HEMP_MESH_DAMP, MAT_FABRIC);
        pSet(g, cx + dx, 1, hoopCZ + dz, HEMP_MESH_MID, MAT_FABRIC);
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

  const g = buildLandingNetGrid();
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
