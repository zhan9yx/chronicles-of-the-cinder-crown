/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_century_shop_heirloom_sign.js
 * Session 5 Overnight Track C (Wave P6F09):
 * `c11_sty_century_shop_heirloom_sign` - Century-Old Shop Heirloom Gilded Carved-Wood Signboard (百年老店传世鎏金雕木老字号招牌).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_century_shop_heirloom_sign';

const VS = 0.016;
const NX = 64;
const NY = 56;
const NZ = 20;

// Immediate-evaluated surface paints
const STONE_BASE = paint('ashlar', 0x69655e);
const STONE_DARK = paint('ashlar', 0x4b4842);
const ROSEWOOD_DARK = paint('timber', 0x3b1b14);
const ROSEWOOD_MID = paint('timber', 0x5c2b1f);
const LACQUER_EBONY = paint('glaze', 0x261515);
const GILT_BRIGHT = paint('metal', 0xefc352);
const GILT_AGED = paint('metal', 0xb3842d);
const SEAL_CINNABAR = paint('glaze', 0xb82420);
const TILE_CHARCOAL = paint('ashlar', 0x3a3d42);
const TILE_RIDGE = paint('ashlar', 0x545861);
const TASSEL_CRIMSON = paint('silk', 0xa61e24);
const BRONZE_FITTING = paint('metal', 0x735b36);

const MAT_WOOD = 'wood';
const MAT_STONE = 'stone';
const MAT_METAL = 'forged_metal';
const MAT_CERAMIC = 'ceramic';
const MAT_FABRIC = 'fabric';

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
  name: '百年老店传世鎏金雕木老字号招牌',
  nameEn: 'Century Shop Heirloom Gilded Carved-Wood Signboard',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '百年老店传世鎏金雕木老字号招牌',
  nameEn: 'Century Shop Heirloom Gilded Carved-Wood Signboard',
  lore: '青石抱鼓底座承托紫檀双柱与黛瓦翘角门檐，正中悬嵌黑漆雕花老字号金字牌匾，左钤朱砂印章、四角嵌鎏金云纹铜饰，檐下垂双缕绯红金穗流苏。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['story_clue', 'heirloom_sign', 'giltwood', 'shop_plaque', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_century_shop_heirloom_sign_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_heirloom_sign","kind":"control","socket":"sock_c11_sty_century_shop_heirloom_sign_front","at":[0,0.48,0.16]}),
  ]),
});

function buildHeirloomSignGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Twin carved stone drum plinths grounded flush at y = 0..6
  for (const bx of [4, 52]) {
    pBox(g, bx, 0, 3, bx + 7, 2, 16, STONE_DARK, MAT_STONE);
    pBox(g, bx + 1, 3, 5, bx + 6, 5, 14, STONE_BASE, MAT_STONE);
    pBox(g, bx + 2, 6, 7, bx + 5, 7, 12, BRONZE_FITTING, MAT_METAL);
  }
  // Low tie-beam connecting the two stone bases (y = 8..10)
  pBox(g, 9, 8, 8, 54, 10, 11, ROSEWOOD_DARK, MAT_WOOD);

  // 2. Twin rosewood upright pillars (x: 6..9 and 54..57, y: 8..46)
  pBox(g, 6, 8, 8, 9, 46, 11, ROSEWOOD_MID, MAT_WOOD);
  pBox(g, 54, 8, 8, 57, 46, 11, ROSEWOOD_MID, MAT_WOOD);
  // Decorative carved cloud-scroll knee braces under top lintel
  pBox(g, 10, 40, 9, 14, 43, 10, GILT_AGED, MAT_METAL);
  pBox(g, 49, 40, 9, 53, 43, 10, GILT_AGED, MAT_METAL);
  // Upper lintel beam
  pBox(g, 4, 44, 7, 59, 46, 12, ROSEWOOD_DARK, MAT_WOOD);

  // 3. Protective upturned charcoal-tile canopy roof (y: 47..54)
  for (let layer = 0; layer <= 5; layer += 1) {
    const y = 47 + layer;
    const z0 = 3 + layer;
    const z1 = 16 - layer;
    const x0 = 2 + Math.floor(layer * 0.5);
    const x1 = 61 - Math.floor(layer * 0.5);
    if (z0 <= z1) {
      for (let x = x0; x <= x1; x += 1) {
        const isRib = x % 3 === 0;
        const col = isRib ? TILE_RIDGE : TILE_CHARCOAL;
        pBox(g, x, y, z0, x, y, z1, col, MAT_STONE);
      }
    }
  }
  // Upturned eaves tips & gilded ridge finials
  pBox(g, 1, 48, 4, 2, 49, 15, TILE_RIDGE, MAT_STONE);
  pBox(g, 61, 48, 4, 62, 49, 15, TILE_RIDGE, MAT_STONE);
  pBox(g, 5, 53, 9, 58, 54, 10, TILE_RIDGE, MAT_STONE);
  pBox(g, 4, 53, 9, 6, 55, 10, GILT_BRIGHT, MAT_METAL);
  pBox(g, 57, 53, 9, 59, 55, 10, GILT_BRIGHT, MAT_METAL);
  pBox(g, 30, 54, 9, 33, 55, 10, GILT_BRIGHT, MAT_METAL);

  // 4. Grand heirloom lacquered signboard suspended between pillars (x: 11..52, y: 17..41, z: 7..12)
  // Outer carved rosewood & giltwood stepped frame
  pBox(g, 11, 17, 7, 52, 41, 12, ROSEWOOD_DARK, MAT_WOOD);
  pBox(g, 12, 18, 7, 51, 40, 12, GILT_AGED, MAT_METAL);
  // Deep lacquered ebony-burgundy inner plaque face on front & back
  pBox(g, 14, 20, 7, 49, 38, 12, LACQUER_EBONY, MAT_CERAMIC);

  // Gilt brass corner scroll inlays on front & back (z = 13 and z = 6)
  for (const [cx, cy] of [[12, 18], [49, 18], [12, 38], [49, 38]]) {
    pBox(g, cx, cy, 13, cx + 2, cy + 2, 13, GILT_BRIGHT, MAT_METAL);
    pBox(g, cx, cy, 6, cx + 2, cy + 2, 6, GILT_BRIGHT, MAT_METAL);
  }

  // 5. Relief-carved gilded calligraphy motifs & cinnabar heritage seal (front z = 13, back z = 6)
  const stampBothFaces = (x, y, col, mat) => {
    pSet(g, x, y, 13, col, mat);
    pSet(g, x, y, 6, col, mat);
  };
  const boxBothFaces = (x0, y0, x1, y1, col, mat) => {
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        stampBothFaces(x, y, col, mat);
      }
    }
  };

  // Crimson cinnabar shop seal on left (x: 16..19, y: 26..32)
  boxBothFaces(16, 26, 19, 32, SEAL_CINNABAR, MAT_CERAMIC);
  stampBothFaces(17, 28, GILT_BRIGHT, MAT_METAL);
  stampBothFaces(18, 30, GILT_BRIGHT, MAT_METAL);

  // Three stylized bold gold-leaf heritage emblem glyphs across center
  // Glyph 1 (x: 22..28, y: 23..35)
  boxBothFaces(22, 34, 28, 35, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(25, 23, 25, 34, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(23, 28, 27, 29, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(22, 23, 28, 24, GILT_AGED, MAT_METAL);
  // Glyph 2 (x: 31..37, y: 23..35)
  boxBothFaces(31, 33, 37, 34, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(31, 24, 32, 34, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(36, 24, 37, 34, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(31, 29, 37, 30, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(32, 23, 36, 24, GILT_BRIGHT, MAT_METAL);
  // Glyph 3 (x: 40..46, y: 23..35)
  boxBothFaces(40, 34, 46, 35, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(43, 24, 43, 34, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(41, 29, 45, 30, GILT_BRIGHT, MAT_METAL);
  boxBothFaces(40, 24, 42, 26, GILT_AGED, MAT_METAL);
  boxBothFaces(44, 24, 46, 26, GILT_AGED, MAT_METAL);

  // Small gilded century-founding date plaque centered beneath signboard (y: 12..15)
  pBox(g, 25, 12, 8, 38, 15, 11, BRONZE_FITTING, MAT_METAL);
  pBox(g, 27, 13, 12, 36, 14, 12, GILT_BRIGHT, MAT_METAL);

  // 6. Twin crimson-and-gold silk heirloom tassels hanging from eaves (x: 13 and 50, y: 31..43)
  for (const tx of [12, 51]) {
    pBox(g, tx, 42, 13, tx, 43, 13, GILT_BRIGHT, MAT_METAL);
    pBox(g, tx, 39, 13, tx, 41, 13, GILT_AGED, MAT_METAL);
    pBox(g, tx, 33, 13, tx, 38, 13, TASSEL_CRIMSON, MAT_FABRIC);
  }

  return g;
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildHeirloomSignGrid();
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
    craftTier: 'v3_mastercraft',
    userData: { craftTier: 'v3_mastercraft' },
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
    stats: (() => {
      let vc = 0;
      let dc = 0;
      const walk = (n) => {
        if (!n) return;
        if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
          vc += n.stats.vertexCount;
          dc += n.stats.drawCalls;
        } else {
          for (const buf of n.buffers || []) {
            const p = buf?.positions || buf?.geometry?.attributes?.position?.array;
            vc += p ? Math.floor(p.length / 3) : 0;
            dc += 1;
          }
        }
        for (const c of n.children || []) walk(c);
      };
      walk(object3D);
      return { voxelSizeMeters: VS * lodStep, vertexCount: vc, drawCalls: dc };
    })(),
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
