/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p6f_c9_har_walnut_tiered_lunchbox.js
 * Phase 6 Standalone Deterministic Hard-Voxel Prop Module:
 * `c9_har_walnut_tiered_lunchbox` - Walnut Tiered Carrying Lunchbox (胡桃木提梁多层食盒).
 *
 * Pure hard-voxel craft (carved walnut wood, vermilion lacquer trim, burnished brass clasps,
 * copper corner pins, celadon jade lid knob, and woven rattan handle wrap; zero three imports):
 *  - Four carved walnut bracket feet & recessed plinth grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Three stacked lacquered walnut food tiers separated by recessed shadow grooves, inlaid with
 *    brass L-brackets and vermilion-lacquer horizontal trim bands.
 *  - Beveled domed walnut lid crowned by a celadon-jade porcelain knob and brass rosette collar.
 *  - Tall sweeping arched walnut overhead carrying handle with woven rattan grip wrap and an
 *    articulated brass tier-lock latch (`brass_tier_latch`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_har_walnut_tiered_lunchbox';

const VS = 0.009;
const NX = 55;
const NY = 70;
const NZ = 43;
const CX = 27;
const CZ = 21;
const MID_X = 27.5;
const MID_Z = 21.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const WALNUT_RICH = paint('timber', 0x6b4228);
const WALNUT_LIGHT = paint('timber', 0x875636);
const WALNUT_DARK = paint('timber', 0x452918);
const LACQUER_RED = paint('glaze', 0xa62c28);
const BRASS_BRIGHT = paint('metal', 0xe2b74f);
const BRASS_AGED = paint('metal', 0xa67e2d);
const COPPER_PIN = paint('metal', 0xc06d3c);
const JADE_KNOB = paint('glaze', 0x6ea88c);
const RATTAN_WRAP = paint('timber', 0xc8a363);
const IVORY_INLAY = paint('plaster', 0xebe2cc);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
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

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_STONE) => {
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
  name: '胡桃木提梁多层食盒',
  nameEn: 'Walnut Tiered Carrying Lunchbox',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '胡桃木提梁多层食盒',
  nameEn: 'Walnut Tiered Carrying Lunchbox',
  lore: '田园野餐与雅集送膳用的三层胡桃木提梁食盒。四隅雕花矮足稳承三叠暗红漆边木格，四角镶嵌黄铜包角与象牙细纹，覆面微拱盒盖顶嵌青瓷圆钮，藤缠拱形提梁侧配可动黄铜插销。',
  category: 'prop',
  domain: 'flora',
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['picnic', 'storage']),
  tags: Object.freeze([
    'prop',
    'lunchbox',
    'walnut',
    'tiered_box',
    'culinary',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'brass_tier_latch',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.18,
    cycleSeconds: 3.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c9_har_walnut_tiered_lunchbox_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"open_lunchbox_tiers","kind":"control","socket":"sock_c9_har_walnut_tiered_lunchbox_front","at":[-0.0045,0.432,-0.0045]}),
    Object.freeze({"id":"latch_brass_pin","kind":"control","socket":"sock_c9_har_walnut_tiered_lunchbox_front","node":"brass_tier_latch","at":[0.2115,0.288,-0.0045]}),
  ]),
});

function buildLunchboxGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four Carved Bracket Feet & Recessed Dark-Walnut Plinth (y: 0..6)
  for (const [fx0, fx1] of [[7, 13], [41, 47]]) {
    for (const [fz0, fz1] of [[6, 12], [30, 36]]) {
      pBox(g, fx0, 0, fz0, fx1, 4, fz1, WALNUT_DARK, MAT_WOOD);
      // Brass shoe cap on outer bottom corner
      pBox(g, fx0, 0, fz0, fx1, 1, fz1, BRASS_AGED, MAT_METAL);
    }
  }
  pBox(g, 8, 4, 7, 46, 6, 35, WALNUT_DARK, MAT_WOOD);
  // Subtle apron trim skirting around base
  pBox(g, 7, 5, 6, 47, 6, 36, (x, y, z) => {
    if (x > 9 && x < 45 && z > 8 && z < 34) return null;
    return BRASS_AGED(x, y, z);
  }, MAT_METAL);

  // 2. Three Stacked Lacquered Walnut Food Tiers (y: 7..18, 20..31, 33..44)
  const tiers = [
    { y0: 7, y1: 18 },
    { y0: 20, y1: 31 },
    { y0: 33, y1: 44 },
  ];
  for (const tier of tiers) {
    // Hollow shell (2-voxel thick wall) for crisp geometry and lean vertex count
    pBox(g, 8, tier.y0, 7, 46, tier.y1, 35, (x, y, z) => {
      const onOuterX = x <= 9 || x >= 45;
      const onOuterZ = z <= 8 || z >= 34;
      const onCapY = y === tier.y0 || y === tier.y1;
      if (!onOuterX && !onOuterZ && !onCapY) return null;

      // Vermilion lacquer accent stripe near bottom of each tier
      if (y === tier.y0 + 1 && (onOuterX || onOuterZ)) {
        return LACQUER_RED(x, y, z);
      }
      // Subtle ivory-inlay decorative band on front and back panels
      if (y === tier.y1 - 2 && onOuterZ && x >= 15 && x <= 39 && (x % 4 !== 0)) {
        return IVORY_INLAY(x, y, z);
      }
      return ((x + z) % 5 === 0) ? WALNUT_LIGHT(x, y, z) : WALNUT_RICH(x, y, z);
    }, MAT_WOOD);

    // Recessed dark-walnut divider groove between tiers
    pBox(g, 9, tier.y1 + 1, 8, 45, tier.y1 + 1, 34, WALNUT_DARK, MAT_WOOD);

    // Burnished brass L-corner clasps on all 4 vertical corners of each tier
    for (const [cx0, cx1] of [[8, 10], [44, 46]]) {
      for (const [cz0, cz1] of [[7, 9], [33, 35]]) {
        pBox(g, cx0, tier.y0, cz0, cx1, tier.y0 + 2, cz1, BRASS_BRIGHT, MAT_METAL);
        pBox(g, cx0, tier.y1 - 1, cz0, cx1, tier.y1, cz1, BRASS_BRIGHT, MAT_METAL);
      }
    }
  }

  // 3. Domed Beveled Walnut Lid & Celadon-Jade Knob (y: 45..54)
  pBox(g, 7, 45, 6, 47, 46, 36, WALNUT_DARK, MAT_WOOD);
  pBox(g, 9, 47, 8, 45, 48, 34, WALNUT_RICH, MAT_WOOD);
  pBox(g, 12, 49, 11, 42, 50, 31, WALNUT_LIGHT, MAT_WOOD);
  // Central brass rosette collar & celadon-jade porcelain handle knob
  pBox(g, CX - 3, 50, CZ - 3, CX + 3, 51, CZ + 3, BRASS_BRIGHT, MAT_METAL);
  stampSphere(g, CX, 53, CZ, 2.3, JADE_KNOB, MAT_STONE);

  // 4. Tall Sweeping Arched Walnut Overhead Carrying Handle (x: 4..50, y: 6..67)
  // Left & right vertical handle uprights gripping box sides
  for (const [ux0, ux1] of [[4, 7], [47, 50]]) {
    pBox(g, ux0, 6, CZ - 3, ux1, 56, CZ + 3, (x, y, z) => {
      if (y === 12 || y === 26 || y === 40 || y === 53) return BRASS_BRIGHT(x, y, z);
      if (z === CZ - 3 || z === CZ + 3) return WALNUT_DARK(x, y, z);
      return WALNUT_RICH(x, y, z);
    }, MAT_WOOD);
    // Copper through-pins anchoring upright to box base
    pBox(g, ux0, 8, CZ - 1, ux1, 10, CZ + 1, COPPER_PIN, MAT_METAL);
  }

  // Curved top carrying arch connecting left & right uprights (y: 56..67)
  for (let x = 5; x <= 49; x += 1) {
    const u = (x - CX) / 22;
    const archY = Math.round(65 - u * u * 9);
    const isGrip = Math.abs(x - CX) <= 8;
    pBox(g, x, archY - 2, CZ - 2, x, archY + 1, CZ + 2, (xx, yy, zz) => {
      if (isGrip) return (xx % 2 === 0 ? RATTAN_WRAP(xx, yy, zz) : WALNUT_LIGHT(xx, yy, zz));
      if (Math.abs(xx - CX) === 9) return BRASS_BRIGHT(xx, yy, zz);
      return WALNUT_DARK(xx, yy, zz);
    }, isGrip ? MAT_WOOD : MAT_WOOD);
  }

  // Small brass staple bracket on right upright (x = 51, y = 39) for articulated lock-pin latch
  pBox(g, 50, 38, CZ - 1, 52, 40, CZ + 1, BRASS_AGED, MAT_METAL);

  return g;
}

function buildLatchChild(lodStep) {
  // Local grid 4 x 10 x 5 articulated brass locking pin & ring on right upright
  const g = new VoxelCraftGrid(4, 10, 5, { voxelSizeMeters: VS });
  pBox(g, 1, 2, 2, 2, 9, 2, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 1, 0, 1, 2, 2, 3, COPPER_PIN, MAT_METAL);
  pSet(g, 2, 1, 2, BRASS_AGED, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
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
    name: 'brass_tier_latch',
    position: { x: wx(51), y: wy(30), z: wz(CZ) },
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

  const g = buildLunchboxGrid();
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

  const children = [buildLatchChild(lodStep)];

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
