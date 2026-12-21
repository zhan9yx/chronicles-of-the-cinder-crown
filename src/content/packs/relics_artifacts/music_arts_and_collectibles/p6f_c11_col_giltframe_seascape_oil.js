/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p6f_c11_col_giltframe_seascape_oil.js
 * Session 5 Overnight Track C (Wave P6F05):
 * `c11_col_giltframe_seascape_oil` - Gilded Carved-Frame Coastal Sunset Oil Painting on Easel (鎏金雕框海景油画画架).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_col_giltframe_seascape_oil';

const VS = 0.015;
const NX = 58;
const NY = 88;
const NZ = 44;

// Immediate-evaluated surface paints (sunset coastal impasto palette without static bright-blue water blocks)
const MAHOGANY_EASEL = paint('timber', 0x4d281a);
const WALNUT_DARK = paint('timber', 0x331a10);
const GILT_GOLD_BRIGHT = paint('metal', 0xe8be4e);
const GILT_GOLD_AGED = paint('metal', 0xb68928);
const BRONZE_FOOT = paint('metal', 0x7c5a26);
const CANVAS_SKY_AMBER = paint('plaster', 0xf0b254);
const CANVAS_SKY_CORAL = paint('plaster', 0xd96b43);
const CANVAS_SKY_GOLD = paint('plaster', 0xf7d881);
const CANVAS_CLIFF_OCHRE = paint('ashlar', 0x8c623d);
const CANVAS_CLIFF_DARK = paint('ashlar', 0x543a27);
const CANVAS_HORIZON_SLATE = paint('ashlar', 0x465259);
const CANVAS_HORIZON_JADE = paint('ashlar', 0x5c6e6a);
const CANVAS_TOWER_IVORY = paint('plaster', 0xf2ead6);
const CANVAS_SAIL_CREAM = paint('silk', 0xebdfc4);
const EMISSIVE_BEACON = 0xffe27a;

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_FABRIC = 'fabric';
const MAT_GLOW = 'emissive_glow';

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
  name: '鎏金雕框海景油画画架',
  nameEn: 'Gilded Carved-Frame Seascape Oil Easel',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: 'pack_c11_music_arts_and_collectibles',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '鎏金雕框海景油画画架',
  nameEn: 'Gilded Carved-Frame Seascape Oil Easel',
  lore: '桃花心木三足陈列画架稳承一幅巴洛克卷草鎏金雕框海景油画，画布以厚涂暮金色调描绘灯塔岬角、归帆剪影与晚霞余晖，铜饰画托与三角拉撑扎实稳固。',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: 'pack_c11_music_arts_and_collectibles',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['art', 'oil_painting', 'gilt_frame', 'easel', 'collectible', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"view_seascape_oil","kind":"control","socket":"c11_col_giltframe_seascape_oil_sock_pedestal","at":[0,0.86,0.24]}),
  ]),
});

function buildEaselOilGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const cx = 29;

  // 1. Three-legged mahogany artist's easel grounded solidly at y = 0..85
  // Front-left & front-right A-frame legs slanting inward and backward from (x=10/48, y=0, z=32) to (x=27/31, y=84, z=18)
  for (let y = 0; y <= 84; y += 1) {
    const t = y / 84;
    const lx = 10 + t * 17;
    const rx = 48 - t * 17;
    const lz = 32 - t * 14;
    const fn = y <= 3 ? BRONZE_FOOT : (y % 6 === 0 ? WALNUT_DARK : MAHOGANY_EASEL);
    const mat = y <= 3 ? MAT_METAL : MAT_WOOD;
    pBox(g, lx - 1, y, lz - 1, lx + 1, y, lz + 1, fn, mat);
    pBox(g, rx - 1, y, lz - 1, rx + 1, y, lz + 1, fn, mat);
  }
  // Rear tripod support leg extending back from top hinge (x=29, y=80, z=17) to floor (x=29, y=0, z=4)
  for (let y = 0; y <= 80; y += 1) {
    const t = y / 80;
    const bz = 4 + t * 13;
    const fn = y <= 3 ? BRONZE_FOOT : MAHOGANY_EASEL;
    const mat = y <= 3 ? MAT_METAL : MAT_WOOD;
    pBox(g, cx - 1, y, bz - 1, cx + 1, y, bz + 1, fn, mat);
  }
  // Top carved finial crown & brass hinge pin (y = 82..87)
  pBox(g, cx - 3, 82, 16, cx + 3, 85, 20, WALNUT_DARK, MAT_WOOD);
  pBox(g, cx - 1, 86, 17, cx + 1, 87, 19, GILT_GOLD_BRIGHT, MAT_METAL);

  // Horizontal lower stabilizer crossbar & brass chain tie to rear leg (y = 16..18)
  pBox(g, 13, 16, 28, 45, 18, 30, WALNUT_DARK, MAT_WOOD);
  pBox(g, cx - 1, 17, 7, cx + 1, 17, 28, BRONZE_FOOT, MAT_METAL);

  // Sculpted picture shelf ledge at y = 32..35 supporting the heavy gilt frame
  pBox(g, 6, 32, 24, 52, 35, 31, WALNUT_DARK, MAT_WOOD);
  pBox(g, 7, 35, 29, 51, 36, 31, GILT_GOLD_AGED, MAT_METAL);

  // 2. Grand Baroque Carved Gilded Frame (x: 7..51, y: 36..78, tilted along easel plane z = 27 -> 20)
  for (let y = 36; y <= 78; y += 1) {
    const ty = (y - 36) / 42;
    const zPlane = Math.round(27 - ty * 7);
    const isTopBot = y <= 41 || y >= 73;
    for (let x = 7; x <= 51; x += 1) {
      const isSide = x <= 12 || x >= 46;
      if (isTopBot || isSide) {
        const isOuterScroll = x === 7 || x === 51 || y === 36 || y === 78;
        const isInnerFillet = (x === 12 || x === 46) && y >= 41 && y <= 73
          || (y === 41 || y === 73) && x >= 12 && x <= 46;
        const isCornerCartouche = (x <= 13 || x >= 45) && (y <= 42 || y >= 72);
        const col = isCornerCartouche || isInnerFillet
          ? GILT_GOLD_BRIGHT
          : (isOuterScroll ? GILT_GOLD_AGED : ((x + y) % 3 === 0 ? GILT_GOLD_BRIGHT : GILT_GOLD_AGED));
        pBox(g, x, y, zPlane - 1, x, y, zPlane + (isCornerCartouche ? 2 : 1), col, MAT_METAL);
      } else {
        // 3. Linen oil-painting canvas (x: 13..45, y: 42..72) — warm golden-hour coastal headland scene
        // Back canvas stretcher backing
        pSet(g, x, y, zPlane - 1, WALNUT_DARK, MAT_WOOD);
        let colFn = CANVAS_SKY_AMBER;
        let mat = MAT_FABRIC;
        const relY = y - 42; // 0..30
        const relX = x - 13; // 0..32
        // Golden sun disc near center-left horizon
        const sunDist = Math.hypot(relX - 11, relY - 17);
        // Right rocky headland cliff silhouette
        const cliffH = relX >= 18 ? Math.round(9 + (relX - 18) * 0.65 + Math.sin(relX * 0.7) * 1.4) : 0;
        // White lighthouse tower atop cliff (relX: 25..28, relY: 16..26)
        const isLighthouse = relX >= 25 && relX <= 28 && relY >= 15 && relY <= 25;
        const isBeacon = relX >= 26 && relX <= 27 && relY >= 24 && relY <= 25;
        // Distant cream sailboat silhouette (relX: 11..15, relY: 10..15)
        const isSail = relX >= 12 && relX <= 15 && relY >= 11 && relY <= 15 && (relY - 11) <= (15 - relX) * 1.4;

        if (isBeacon) {
          colFn = EMISSIVE_BEACON;
          mat = MAT_GLOW;
        } else if (isLighthouse) {
          colFn = relY === 23 ? CANVAS_SKY_CORAL : CANVAS_TOWER_IVORY;
        } else if (relY <= cliffH && relX >= 18) {
          colFn = relY >= cliffH - 2 ? CANVAS_CLIFF_OCHRE : CANVAS_CLIFF_DARK;
        } else if (isSail) {
          colFn = CANVAS_SAIL_CREAM;
        } else if (relY <= 10) {
          // Evening slate-jade reflective horizon with warm gold sun shimmer column
          const isShimmer = Math.abs(relX - 11) <= 2 && (relY % 2 === 0);
          colFn = isShimmer ? CANVAS_SKY_GOLD : ((relX + relY) % 3 === 0 ? CANVAS_HORIZON_JADE : CANVAS_HORIZON_SLATE);
        } else if (sunDist <= 3.6) {
          colFn = CANVAS_SKY_GOLD;
        } else if (relY <= 18) {
          colFn = (relY + Math.floor(relX / 4)) % 2 === 0 ? CANVAS_SKY_AMBER : CANVAS_SKY_CORAL;
        } else {
          colFn = relY >= 26 ? CANVAS_SKY_CORAL : CANVAS_SKY_AMBER;
        }
        pSet(g, x, y, zPlane, colFn, mat);
      }
    }
  }

  return g;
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
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildEaselOilGrid();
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
