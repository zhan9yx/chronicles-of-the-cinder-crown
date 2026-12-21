/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p6f_c11_col_porcelain_gaiwan_teaset.js
 * Session 5 Phase 6 Standalone Hard-Voxel Prop Module:
 * `c11_col_porcelain_gaiwan_teaset` - Cobalt-and-White Porcelain Gaiwan Teaset (青花釉白瓷盖碗茶盘茶具组).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_col_porcelain_gaiwan_teaset';

const VS = 0.009;
const NX = 58;
const NY = 32;
const NZ = 42;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const ROSEWOOD_DARK = paint('timber', 0x3b221a);
const ROSEWOOD_MID = paint('timber', 0x5c3426);
const BAMBOO_SLAT = paint('timber', 0xb8945a);
const BRASS_CORNER = paint('metal', 0xcfa447);
const BRASS_AGED = paint('metal', 0x8f6b28);
const PORCELAIN_WHITE = paint('plaster', 0xf2f0eb);
const PORCELAIN_CREAM = paint('plaster', 0xe2dfd6);
const COBALT_DEEP = paint('glaze', 0x1d3f7a);
const COBALT_BRIGHT = paint('glaze', 0x2f62ad);
const CELADON_GLAZE = paint('glaze', 0x8ea99c);
const TEA_LEAF_AMBER = paint('ashlar', 0x7b4c22);
const BRONZE_CADDY = paint('metal', 0x6b5239);
const GOLD_RIM = paint('metal', 0xdfb95c);

const MAT_WOOD = 'wood';
const MAT_STONE = 'stone';
const MAT_METAL = 'forged_metal';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rOuter, rInner, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(rOuter);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOuter && d >= rInner) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '青花釉白瓷盖碗茶盘茶具组',
  nameEn: 'Cobalt-and-White Porcelain Gaiwan Teaset',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: 'pack_c11_music_arts_and_collectibles',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '青花釉白瓷盖碗茶盘茶具组',
  nameEn: 'Cobalt-and-White Porcelain Gaiwan Teaset',
  lore: '雅室茶席陈设的青花白瓷盖碗茶具套组。紫檀包铜边竹格茶盘稳承莲瓣托碟与青花缠枝盖碗，配公道杯、双品茗杯、古铜茶叶罐及竹茶则，釉色温润如玉。',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: 'pack_c11_music_arts_and_collectibles',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['collectible', 'craft']),
  tags: Object.freeze([
    'prop',
    'collectible',
    'teaset',
    'porcelain',
    'gaiwan',
    'cobalt_glaze',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'gaiwan_lid',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.06,
    cycleSeconds: 4.4,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_gaiwan_center","kind":"clue","socket":"c11_col_porcelain_gaiwan_teaset_sock_pedestal","at":[-0.081,0.126,0]}),
    Object.freeze({"id":"control_gaiwan_lid","kind":"control","socket":"c11_col_porcelain_gaiwan_teaset_sock_pedestal","node":"gaiwan_lid","at":[-0.081,0.153,0]}),
  ]),
});

function buildTeasetGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four carved rosewood tray feet grounded flush at y = 0..1
  for (const [fx, fz] of [[4, 4], [53, 4], [4, 37], [53, 37]]) {
    pBox(g, fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, ROSEWOOD_DARK, MAT_WOOD);
    pBox(g, fx - 1, 0, fz - 1, fx + 1, 1, fz + 1, BRASS_AGED, MAT_METAL);
  }

  // 2. Rosewood tray frame with bamboo drainage slats (y = 2..5)
  pBox(g, 2, 2, 2, 55, 4, 39, ROSEWOOD_DARK, MAT_WOOD);
  pBox(g, 4, 4, 4, 53, 4, 37, (x, y, z) => ((x % 3 === 0) ? ROSEWOOD_MID(x, y, z) : BAMBOO_SLAT(x, y, z)), MAT_WOOD);
  // Raised outer gallery rim (y = 5..6)
  pBox(g, 2, 5, 2, 55, 6, 3, ROSEWOOD_MID, MAT_WOOD);
  pBox(g, 2, 5, 38, 55, 6, 39, ROSEWOOD_MID, MAT_WOOD);
  pBox(g, 2, 5, 2, 3, 6, 39, ROSEWOOD_MID, MAT_WOOD);
  pBox(g, 54, 5, 2, 55, 6, 39, ROSEWOOD_MID, MAT_WOOD);
  // Corner brass brackets on tray rim
  for (const [cx, cz] of [[2, 2], [53, 2], [2, 37], [53, 37]]) {
    pBox(g, cx, 5, cz, cx + 2, 6, cz + 2, BRASS_CORNER, MAT_METAL);
  }

  // 3. Centerpiece Cobalt-and-White Porcelain Gaiwan on Lotus Saucer (cx = 20, cz = 22)
  const gx = 20;
  const gz = 22;
  stampDisc(g, gx, 5, gz, 8.8, PORCELAIN_CREAM, MAT_STONE);
  stampRing(g, gx, 6, gz, 9.5, 6.2, (x, y, z) => (((x + z) & 1) === 0 ? COBALT_DEEP(x, y, z) : PORCELAIN_WHITE(x, y, z)), MAT_STONE);
  stampRing(g, gx, 7, gz, 10.0, 8.2, GOLD_RIM, MAT_METAL);
  // Gaiwan foot ring & rounded bowl (y = 6..16)
  stampDisc(g, gx, 6, gz, 4.5, PORCELAIN_CREAM, MAT_STONE);
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const rOut = 4.6 + Math.sin(t * Math.PI * 0.65) * 3.8 + t * 1.1;
    const rIn = Math.max(0, rOut - 1.5);
    const y = 7 + dy;
    const colFn = (x, yy, z) => {
      if (dy === 10) return GOLD_RIM(x, yy, z);
      if (dy >= 4 && dy <= 7) {
        const ang = Math.atan2(z - gz, x - gx);
        const wave = Math.sin(ang * 6 + dy * 0.9);
        if (wave > 0.28) return COBALT_DEEP(x, yy, z);
        if (wave > -0.1) return COBALT_BRIGHT(x, yy, z);
      }
      if (dy === 2) return COBALT_DEEP(x, yy, z);
      return PORCELAIN_WHITE(x, yy, z);
    };
    if (dy <= 1) {
      stampDisc(g, gx, y, gz, rOut, PORCELAIN_WHITE, MAT_STONE);
    } else {
      stampRing(g, gx, y, gz, rOut, rIn, colFn, dy === 10 ? MAT_METAL : MAT_STONE);
    }
  }
  // Dried roasted amber tea leaves nestled inside the gaiwan base (zero blue water)
  stampDisc(g, gx, 9, gz, 4.4, TEA_LEAF_AMBER, MAT_STONE);
  stampDisc(g, gx, 10, gz, 3.5, TEA_LEAF_AMBER, MAT_STONE);

  // 4. Porcelain Fairness Pitcher / Cha Hai (cx = 40, cz = 14)
  const px = 40;
  const pz = 14;
  stampDisc(g, px, 5, pz, 4.4, PORCELAIN_CREAM, MAT_STONE);
  for (let dy = 0; dy <= 11; dy += 1) {
    const t = dy / 11;
    const rOut = 4.2 + Math.sin(t * Math.PI * 0.85) * 2.4 - (dy > 8 ? (dy - 8) * 0.35 : 0);
    const rIn = Math.max(0, rOut - 1.3);
    const y = 6 + dy;
    const fn = (x, yy, z) => {
      if (dy === 11) return GOLD_RIM(x, yy, z);
      if (dy >= 4 && dy <= 7 && ((x + z) % 3 === 0)) return COBALT_BRIGHT(x, yy, z);
      if (dy === 3 || dy === 8) return COBALT_DEEP(x, yy, z);
      return PORCELAIN_WHITE(x, yy, z);
    };
    if (dy <= 1) stampDisc(g, px, y, pz, rOut, PORCELAIN_WHITE, MAT_STONE);
    else stampRing(g, px, y, pz, rOut, rIn, fn, dy === 11 ? MAT_METAL : MAT_STONE);
  }
  // Pitcher pouring spout (-X) and loop handle (+X)
  pBox(g, px - 7, 15, pz - 1, px - 4, 17, pz + 1, PORCELAIN_WHITE, MAT_STONE);
  pBox(g, px - 8, 16, pz, px - 7, 17, pz, COBALT_DEEP, MAT_STONE);
  pBox(g, px + 5, 14, pz - 1, px + 8, 15, pz + 1, PORCELAIN_WHITE, MAT_STONE);
  pBox(g, px + 7, 9, pz - 1, px + 8, 14, pz + 1, PORCELAIN_CREAM, MAT_STONE);
  pBox(g, px + 5, 8, pz - 1, px + 7, 9, pz + 1, PORCELAIN_WHITE, MAT_STONE);

  // 5. Two Matching Celadon-Lined Cobalt Tasting Cups
  for (const [cx, cz] of [[36, 29], [47, 27]]) {
    stampDisc(g, cx, 5, cz, 3.0, PORCELAIN_CREAM, MAT_STONE);
    for (let dy = 0; dy <= 5; dy += 1) {
      const rOut = 2.8 + dy * 0.32;
      const y = 6 + dy;
      if (dy <= 1) {
        stampDisc(g, cx, y, cz, rOut, CELADON_GLAZE, MAT_STONE);
      } else {
        stampRing(g, cx, y, cz, rOut, rOut - 1.1, (x, yy, z) => (dy === 3 ? COBALT_DEEP(x, yy, z) : PORCELAIN_WHITE(x, yy, z)), MAT_STONE);
      }
    }
    stampRing(g, cx, 11, cz, 4.3, 3.3, GOLD_RIM, MAT_METAL);
  }

  // 6. Antique Bronze Tea Caddy with Lid (cx = 11, cz = 10)
  const tx = 11;
  const tz = 10;
  for (let dy = 0; dy <= 11; dy += 1) {
    const r = dy <= 1 ? 3.8 : (dy <= 9 ? 4.4 : 3.2);
    const fn = dy === 5 || dy === 9 ? BRASS_CORNER : BRONZE_CADDY;
    stampDisc(g, tx, 5 + dy, tz, r, fn, MAT_METAL);
  }
  stampDisc(g, tx, 17, tz, 3.8, BRASS_CORNER, MAT_METAL);
  stampDisc(g, tx, 18, tz, 1.8, GOLD_RIM, MAT_METAL);
  pBox(g, tx, 19, tz, tx, 20, tz, GOLD_RIM, MAT_METAL);

  // 7. Carved Bamboo Tea Scoop resting diagonally on front edge
  pBox(g, 8, 5, 33, 24, 6, 35, BAMBOO_SLAT, MAT_WOOD);
  pBox(g, 24, 5, 32, 28, 7, 36, ROSEWOOD_MID, MAT_WOOD);

  return g;
}

function buildGaiwanLidChild(lodStep) {
  // Local grid 19 x 9 x 19 -> rests cleanly on gaiwan rim at y = 17
  const g = new VoxelCraftGrid(19, 9, 19, { voxelSizeMeters: VS });
  const c = 9;
  stampRing(g, c, 0, c, 7.6, 5.2, GOLD_RIM, MAT_METAL);
  stampDisc(g, c, 1, c, 7.8, (x, y, z) => (((x + z) % 3 === 0) ? COBALT_BRIGHT(x, y, z) : PORCELAIN_WHITE(x, y, z)), MAT_STONE);
  stampDisc(g, c, 2, c, 7.0, PORCELAIN_WHITE, MAT_STONE);
  stampDisc(g, c, 3, c, 5.8, (x, y, z) => (Math.hypot(x - c, z - c) > 3.6 ? COBALT_DEEP(x, y, z) : PORCELAIN_WHITE(x, y, z)), MAT_STONE);
  stampDisc(g, c, 4, c, 4.0, PORCELAIN_WHITE, MAT_STONE);
  // Ring finial knob on top of lid
  stampRing(g, c, 5, c, 2.5, 1.0, PORCELAIN_CREAM, MAT_STONE);
  stampRing(g, c, 6, c, 2.7, 1.2, COBALT_DEEP, MAT_STONE);
  stampRing(g, c, 7, c, 2.4, 1.2, GOLD_RIM, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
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
    name: 'gaiwan_lid',
    position: { x: wx(20), y: wy(17), z: wz(22) },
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

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const g = buildTeasetGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildGaiwanLidChild(lodStep)];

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
    lod: lodLevel,
    lodLevel,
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
