/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_unbroken_wax_home_letter.js
 * Session 5 Overnight Track C (Wave P6F05):
 * `c11_sty_unbroken_wax_home_letter` - Unbroken Wax-Sealed Home Letter & Brass Paperweight Tray (未拆火漆家书与铜镇纸托盘).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_unbroken_wax_home_letter';

const VS = 0.008;
const NX = 54;
const NY = 22;
const NZ = 40;

// Immediate-evaluated surface paints
const WALNUT_TRAY = paint('timber', 0x4b2c1b);
const WALNUT_DARK = paint('timber', 0x301b10);
const FELT_LINING = paint('silk', 0x2f4d3a);
const PARCHMENT_CREAM = paint('plaster', 0xf2e6cc);
const PARCHMENT_EDGE = paint('plaster', 0xd9c6a0);
const INK_SCRIPT = paint('ashlar', 0x3b312a);
const WAX_SCARLET = paint('glaze', 0xb82224);
const WAX_DEEP = paint('glaze', 0x7d1418);
const RIBBON_CRIMSON = paint('silk', 0x992028);
const BRASS_BRIGHT = paint('metal', 0xdfb24c);
const BRASS_AGED = paint('metal', 0x9c752b);
const INKWELL_CERAMIC = paint('glaze', 0x2b3642);
const QUILL_IVORY = paint('plaster', 0xf5f1e6);
const QUILL_SHADOW = paint('plaster', 0xc9c2b2);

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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_CERAMIC) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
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
  name: '未拆火漆家书与铜镇纸托盘',
  nameEn: 'Unbroken Wax-Sealed Home Letter Tray',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '未拆火漆家书与铜镇纸托盘',
  nameEn: 'Unbroken Wax-Sealed Home Letter Tray',
  lore: '深胡桃木墨绿毡衬信笺托盘，静置一封尚未启封的羊皮纸家书：绯红丝带十字束紧，正中印有完整猩红纹章火漆印，旁伴雕狮黄铜镇纸、黑釉铜盖墨水瓶与象牙鹅毛笔。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['story_clue', 'letter', 'wax_seal', 'desk_tray', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_unbroken_wax_home_letter_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_unbroken_letter","kind":"control","socket":"sock_c11_sty_unbroken_wax_home_letter_front","at":[-0.04,0.06,0.02]}),
  ]),
});

function buildHomeLetterTrayGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Carved walnut correspondence desk tray grounded flush at y = 0..6
  pBox(g, 3, 0, 4, 50, 1, 35, WALNUT_DARK, MAT_WOOD);
  pBox(g, 2, 2, 3, 51, 3, 36, WALNUT_TRAY, MAT_WOOD);
  // Raised mitered tray rim walls (y = 4..6)
  pBox(g, 2, 4, 3, 51, 6, 5, WALNUT_TRAY, MAT_WOOD);
  pBox(g, 2, 4, 34, 51, 6, 36, WALNUT_TRAY, MAT_WOOD);
  pBox(g, 2, 4, 3, 4, 6, 36, WALNUT_TRAY, MAT_WOOD);
  pBox(g, 49, 4, 3, 51, 6, 36, WALNUT_TRAY, MAT_WOOD);
  // Brass corner inlay brackets & side pull handles
  for (const [cx, cz] of [[2, 3], [49, 3], [2, 34], [49, 34]]) {
    pBox(g, cx, 4, cz, cx + 2, 6, cz + 2, BRASS_BRIGHT, MAT_METAL);
  }
  pBox(g, 1, 4, 15, 2, 5, 24, BRASS_AGED, MAT_METAL);
  pBox(g, 51, 4, 15, 52, 5, 24, BRASS_AGED, MAT_METAL);

  // Forest-green felt tray lining (y = 3)
  pBox(g, 5, 3, 6, 48, 3, 33, FELT_LINING, MAT_FABRIC);

  // 2. Unbroken folded parchment home letter envelope (x: 8..34, y: 4..6, z: 12..30)
  pBox(g, 8, 4, 12, 34, 5, 30, PARCHMENT_EDGE, MAT_FABRIC);
  pBox(g, 9, 6, 13, 33, 6, 29, PARCHMENT_CREAM, MAT_FABRIC);
  // Diagonal triangular envelope flap seam lines
  for (let i = 0; i <= 12; i += 1) {
    pSet(g, 9 + i, 6, 13 + Math.round(i * 0.65), PARCHMENT_EDGE, MAT_FABRIC);
    pSet(g, 33 - i, 6, 13 + Math.round(i * 0.65), PARCHMENT_EDGE, MAT_FABRIC);
  }
  // Subtle handwritten ink address lines on lower-left corner
  pBox(g, 11, 6, 25, 19, 6, 25, INK_SCRIPT, MAT_FABRIC);
  pBox(g, 11, 6, 27, 17, 6, 27, INK_SCRIPT, MAT_FABRIC);

  // Crimson silk cross-binding ribbon wrapping the unbroken envelope
  pBox(g, 20, 6, 12, 22, 7, 30, RIBBON_CRIMSON, MAT_FABRIC);
  pBox(g, 8, 6, 20, 34, 7, 22, RIBBON_CRIMSON, MAT_FABRIC);

  // Unbroken embossed scarlet wax seal stamp right at envelope center (cx=21, cz=21, y=7..9)
  stampDisc(g, 21, 7, 21, 3.8, WAX_DEEP, MAT_CERAMIC);
  stampDisc(g, 21, 8, 21, 3.2, WAX_SCARLET, MAT_CERAMIC);
  stampDisc(g, 21, 9, 21, 1.6, WAX_DEEP, MAT_CERAMIC);
  pSet(g, 21, 9, 21, BRASS_BRIGHT, MAT_METAL); // subtle gold-leaf crest fleck

  // 3. Heavy sculpted brass bar paperweight resting along top edge of letter (x: 10..32, y: 4..9, z: 7..11)
  pBox(g, 10, 4, 7, 32, 6, 11, BRASS_AGED, MAT_METAL);
  pBox(g, 11, 7, 8, 31, 8, 10, BRASS_BRIGHT, MAT_METAL);
  // Raised lion-crest grip knob at center of paperweight
  pBox(g, 19, 9, 8, 23, 11, 10, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 20, 12, 9, 22, 12, 9, BRASS_AGED, MAT_METAL);

  // 4. Glazed dark-ceramic inkwell with brass hinged cap on right side (cx=42, cz=13, y=4..14)
  for (let y = 4; y <= 11; y += 1) {
    const r = y >= 10 ? 2.4 : 4.2;
    stampDisc(g, 42, y, 13, r, INKWELL_CERAMIC, MAT_CERAMIC);
  }
  stampDisc(g, 42, 12, 13, 2.8, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 42, 13, 13, 2.4, BRASS_AGED, MAT_METAL);
  pSet(g, 42, 14, 13, BRASS_BRIGHT, MAT_METAL);

  // 5. Ivory feather quill resting diagonally across brass pen-rest (x: 37..47, z: 20..32, y: 4..18)
  pBox(g, 38, 4, 24, 46, 5, 26, BRASS_AGED, MAT_METAL);
  pSet(g, 40, 6, 25, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 44, 6, 25, BRASS_BRIGHT, MAT_METAL);
  // Curved quill shaft & feathered plume rising cleanly toward rear-right
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const qx = 37 + t * 10;
    const qy = 5 + t * 13;
    const qz = 30 - t * 9;
    const isNib = i <= 2;
    pSet(g, qx, qy, qz, isNib ? BRASS_BRIGHT : QUILL_IVORY, isNib ? MAT_METAL : MAT_FABRIC);
    if (i >= 5) {
      // Feathered vane barbs fanning out along upper quill
      const barbW = Math.round(Math.sin(((i - 5) / 13) * Math.PI) * 2.5);
      for (let b = -barbW; b <= barbW; b += 1) {
        pSet(g, qx + b, qy, qz + Math.round(b * 0.4), b % 2 === 0 ? QUILL_IVORY : QUILL_SHADOW, MAT_FABRIC);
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

  const g = buildHomeLetterTrayGrid();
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
