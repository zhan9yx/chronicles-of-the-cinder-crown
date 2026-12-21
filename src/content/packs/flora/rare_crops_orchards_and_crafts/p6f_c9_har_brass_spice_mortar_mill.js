/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p6f_c9_har_brass_spice_mortar_mill.js
 * Session 5 Overnight Wave P6F03 Standalone Hard-Voxel Prop Module:
 * `c9_har_brass_spice_mortar_mill` - Brass Spice Mortar and Crank Mill (黄铜香料研钵与摇柄石磨).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_har_brass_spice_mortar_mill';

const VS = 0.010;
const NX = 62;
const NY = 52;
const NZ = 44;
const MID_X = 31.0;
const MID_Z = 22.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paint palettes
const WALNUT_DARK = paint('timber', 0x4b3120);
const WALNUT_MID = paint('timber', 0x6b472d);
const BRASS_BRIGHT = paint('metal', 0xdcb24c);
const BRASS_AGED = paint('metal', 0x9c762b);
const COPPER_TRIM = paint('metal', 0xbe6e3e);
const GRANITE_LIGHT = paint('ashlar', 0x8e9296);
const GRANITE_DARK = paint('ashlar', 0x5c6066);
const SAFFRON_RED = paint('plaster', 0xc9482c);
const TURMERIC_GOLD = paint('plaster', 0xe2a82e);
const TERRA_JAR = paint('plaster', 0xa65838);
const CORK_STOPPER = paint('timber', 0xb89668);
const EBONY_GRIP = paint('timber', 0x2a211c);

const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';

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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rIn, rOut, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(rOut);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= rIn && d <= rOut) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '黄铜香料研钵与摇柄石磨',
  nameEn: 'Brass Spice Mortar and Crank Mill',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '香料商坊与药草工棚常备的胡桃木托盘研磨套具。左侧为车削棱纹黄铜研钵与斜倚乌木柄铜杵，钵中盛着细碎红花与姜黄粉；右侧为双层青灰花岗岩小石磨，配黄铜箍带、漏斗料口与可旋转手摇铜柄，前缘并列两只陶釉香料小罐。',
  category: 'prop',
  domain: 'flora',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['craft']),
  tags: Object.freeze([
    'spice_craft',
    'mortar',
    'stone_mill',
    'brass',
    'tabletop_prop',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'mill_crank_handle',
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 6.2832,
    cycleSeconds: 4.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c9_har_brass_spice_mortar_mill_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"craft_spice_mill_crank","kind":"control","socket":"sock_c9_har_brass_spice_mortar_mill_front","node":"mill_crank_handle","at":[0.12,0.31,-0.01]}),
    Object.freeze({"id":"craft_brass_mortar_bowl","kind":"control","socket":"sock_c9_har_brass_spice_mortar_mill_front","at":[-0.15,0.19,-0.01]}),
  ]),
});

function buildMortarAndMillGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded walnut craft tray with recessed feet (y = 0..4)
  for (const [fx, fz] of [[4, 4], [57, 4], [4, 39], [57, 39]]) {
    pBox(g, fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, BRASS_AGED, MAT_METAL);
  }
  pBox(g, 3, 1, 3, 58, 3, 40, WALNUT_DARK, MAT_TIMBER);
  pBox(g, 5, 3, 5, 56, 3, 38, WALNUT_MID, MAT_TIMBER);
  // Raised bevelled tray rim with brass corner L-brackets
  pBox(g, 2, 3, 2, 59, 5, 4, WALNUT_DARK, MAT_TIMBER);
  pBox(g, 2, 3, 39, 59, 5, 41, WALNUT_DARK, MAT_TIMBER);
  pBox(g, 2, 3, 2, 4, 5, 41, WALNUT_DARK, MAT_TIMBER);
  pBox(g, 57, 3, 2, 59, 5, 41, WALNUT_DARK, MAT_TIMBER);
  for (const [cx0, cz0] of [[2, 2], [55, 2], [2, 37], [55, 37]]) {
    pBox(g, cx0, 4, cz0, cx0 + 4, 5, cz0 + 4, BRASS_BRIGHT, MAT_METAL);
  }

  // 2. Left assembly: Fluted Brass Spice Mortar & Tilted Pestle (cx = 16, cz = 21)
  const mx = 16;
  const mz = 21;
  // Stepped mortar base foot (y = 4..8)
  stampDisc(g, mx, 4, mz, 9.2, BRASS_AGED, MAT_METAL);
  stampDisc(g, mx, 5, mz, 8.6, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, mx, 6, mz, 7.2, COPPER_TRIM, MAT_METAL);
  stampDisc(g, mx, 7, mz, 6.2, BRASS_AGED, MAT_METAL);
  stampDisc(g, mx, 8, mz, 6.8, BRASS_BRIGHT, MAT_METAL);

  // Flared fluted mortar bowl wall (y = 9..22)
  for (let y = 9; y <= 22; y += 1) {
    const t = (y - 9) / 13;
    const rOut = 7.2 + t * 4.2 + (y === 14 || y === 19 ? 0.6 : 0);
    const rIn = y <= 11 ? 0 : Math.max(2.5, rOut - 2.3);
    const fn = y === 14 || y === 19 ? COPPER_TRIM : (y % 3 === 0 ? BRASS_AGED : BRASS_BRIGHT);
    if (rIn === 0) {
      stampDisc(g, mx, y, mz, rOut, fn, MAT_METAL);
    } else {
      stampRing(g, mx, y, mz, rIn, rOut, fn, MAT_METAL);
    }
  }
  // Ornate rolled lip rim at y = 22..23
  stampRing(g, mx, 22, mz, 8.8, 12.2, BRASS_BRIGHT, MAT_METAL);
  stampRing(g, mx, 23, mz, 9.2, 11.8, BRASS_AGED, MAT_METAL);
  // Twin side brass ring-lugs on mortar body
  for (const s of [-1, 1]) {
    pBox(g, mx + s * 10, 15, mz - 1, mx + s * 12, 18, mz + 1, COPPER_TRIM, MAT_METAL);
    pSet(g, mx + s * 11, 16, mz, BRASS_BRIGHT, MAT_METAL);
  }
  // Crushed saffron & turmeric spice bed inside mortar bowl (y = 12..15)
  stampDisc(g, mx, 12, mz, 6.6, SAFFRON_RED, MAT_STONE);
  stampDisc(g, mx, 13, mz, 6.2, SAFFRON_RED, MAT_STONE);
  stampDisc(g, mx, 14, mz, 4.6, TURMERIC_GOLD, MAT_STONE);
  stampDisc(g, mx, 15, mz, 2.5, SAFFRON_RED, MAT_STONE);

  // Tilted brass-and-ebony pestle leaning out of mortar bowl (y = 14..38)
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const px = mx - 1.5 + t * 8.5;
    const py = 14.5 + t * 22.5;
    const pz = mz - 1.0 - t * 4.5;
    const rad = t < 0.22 ? 2.1 : (t > 0.78 ? 2.0 : 1.35);
    const fn = t > 0.45 && t < 0.88 ? EBONY_GRIP : (t < 0.2 ? COPPER_TRIM : BRASS_BRIGHT);
    const mat = t > 0.45 && t < 0.88 ? MAT_TIMBER : MAT_METAL;
    stampSphere(g, px, py, pz, rad, fn, mat);
  }

  // 3. Right assembly: Granite Dual-Stone Spice Mill (cx = 43, cz = 21)
  const sx = 43;
  const sz = 21;
  // Wooden mill plinth collar (y = 4..6)
  stampDisc(g, sx, 4, sz, 13.8, WALNUT_DARK, MAT_TIMBER);
  stampDisc(g, sx, 5, sz, 13.5, WALNUT_MID, MAT_TIMBER);
  // Lower bedstone (y = 6..14) with carved spout lip toward +Z (front)
  for (let y = 6; y <= 14; y += 1) {
    const fn = y === 6 || y === 14 ? GRANITE_DARK : GRANITE_LIGHT;
    stampDisc(g, sx, y, sz, 12.2, fn, MAT_STONE);
  }
  // Copper retention hoop around lower bedstone
  stampRing(g, sx, 9, sz, 12.0, 12.8, COPPER_TRIM, MAT_METAL);
  stampRing(g, sx, 10, sz, 12.0, 12.8, BRASS_AGED, MAT_METAL);
  // Carved front stone spout & spilled golden turmeric powder mound
  pBox(g, sx - 2, 10, sz + 11, sx + 2, 12, sz + 15, GRANITE_LIGHT, MAT_STONE);
  pBox(g, sx - 1, 12, sz + 11, sx + 1, 12, sz + 15, TURMERIC_GOLD, MAT_STONE);
  stampDisc(g, sx, 4, sz + 14, 3.6, TURMERIC_GOLD, MAT_STONE);
  stampDisc(g, sx, 5, sz + 14, 2.4, TURMERIC_GOLD, MAT_STONE);

  // Upper rotating runner stone (y = 15..25) with vertical flutes & brass band
  for (let y = 15; y <= 25; y += 1) {
    const isBand = y === 19 || y === 20;
    const rOut = isBand ? 11.8 : 11.2;
    const rIn = y >= 22 ? 3.5 : 0;
    const fn = isBand ? BRASS_BRIGHT : (y % 2 === 0 ? GRANITE_LIGHT : GRANITE_DARK);
    const mat = isBand ? MAT_METAL : MAT_STONE;
    if (rIn === 0) {
      stampDisc(g, sx, y, sz, rOut, fn, mat);
    } else {
      stampRing(g, sx, y, sz, rIn, rOut, fn, mat);
    }
  }
  // Brass top spice hopper funnel (y = 25..30) filled with red-gold spice pods
  for (let y = 25; y <= 30; y += 1) {
    const rOut = 4.2 + (y - 25) * 0.7;
    const rIn = Math.max(2.0, rOut - 1.3);
    stampRing(g, sx, y, sz, rIn, rOut, y === 30 ? BRASS_BRIGHT : COPPER_TRIM, MAT_METAL);
  }
  stampDisc(g, sx, 26, sz, 3.2, SAFFRON_RED, MAT_STONE);
  stampDisc(g, sx, 27, sz, 3.4, TURMERIC_GOLD, MAT_STONE);
  // Central brass spindle rising to meet kinetic crank (y = 24..33)
  pBox(g, sx - 1, 24, sz - 1, sx + 1, 33, sz + 1, BRASS_AGED, MAT_METAL);

  // 4. Foreground miniature glazed terracotta spice jars on tray front-left (y = 4..14)
  for (const [jx, jz, h] of [[10, 34, 9], [20, 35, 7]]) {
    for (let dy = 0; dy < h; dy += 1) {
      const r = dy === 0 ? 2.4 : (dy < h - 2 ? 2.8 : 1.7);
      stampDisc(g, jx, 4 + dy, jz, r, dy === Math.floor(h / 2) ? BRASS_BRIGHT : TERRA_JAR, dy === Math.floor(h / 2) ? MAT_METAL : MAT_STONE);
    }
    stampDisc(g, jx, 4 + h, jz, 1.4, CORK_STOPPER, MAT_TIMBER);
    stampDisc(g, jx, 5 + h, jz, 1.2, CORK_STOPPER, MAT_TIMBER);
  }

  return g;
}

function buildMillCrankChild(lodStep) {
  // Local grid 20 x 18 x 10 (center spindle at x = 4, z = 5, localMinY = 0)
  const g = new VoxelCraftGrid(20, 18, 10, { voxelSizeMeters: VS });
  // Brass central hub collar (y = 0..4)
  stampDisc(g, 4, 0, 5, 2.4, BRASS_AGED, MAT_METAL);
  stampDisc(g, 4, 1, 5, 2.4, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 4, 2, 5, 2.0, COPPER_TRIM, MAT_METAL);
  stampDisc(g, 4, 3, 5, 1.8, BRASS_BRIGHT, MAT_METAL);
  // Horizontal forged brass crank arm extending +X (x = 4..16, y = 2..4)
  pBox(g, 4, 2, 4, 16, 4, 6, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 6, 3, 4, 14, 3, 6, COPPER_TRIM, MAT_METAL);
  // Vertical turned walnut crank grip handle (x = 15..17, y = 4..16)
  for (let y = 4; y <= 15; y += 1) {
    const r = y >= 7 && y <= 12 ? 1.8 : 1.3;
    const fn = y === 4 || y === 15 ? BRASS_BRIGHT : EBONY_GRIP;
    const mat = y === 4 || y === 15 ? MAT_METAL : MAT_TIMBER;
    stampDisc(g, 16, y, 5, r, fn, mat);
  }
  stampDisc(g, 16, 16, 5, 1.4, COPPER_TRIM, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.82,
    heightGroundShade: 0.03,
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
    name: 'mill_crank_handle',
    position: { x: wx(43), y: wy(31), z: wz(21) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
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

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildMortarAndMillGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildMillCrankChild(lodStep)];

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

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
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
