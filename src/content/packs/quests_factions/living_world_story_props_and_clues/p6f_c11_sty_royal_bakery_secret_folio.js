/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_royal_bakery_secret_folio.js
 * Session 5 Phase 6 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_royal_bakery_secret_folio` - Royal Bakery Secret Recipe Gold-Clasped Folio Box (皇家烘焙坊秘传食谱金扣书匣).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_royal_bakery_secret_folio';

const VS = 0.009;
const NX = 48;
const NY = 32;
const NZ = 42;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const WALNUT_ROYAL = paint('timber', 0x48261a);
const WALNUT_POLISH = paint('timber', 0x6c3c28);
const VELVET_CRIMSON = paint('silk', 0x8a1f2c);
const VELVET_DEEP = paint('silk', 0x5c141d);
const GOLD_BRIGHT = paint('metal', 0xe8bf4f);
const GOLD_AGED = paint('metal', 0xa67e26);
const COPPER_HINGE = paint('metal', 0xb86a3a);
const PARCHMENT_PAGE = paint('plaster', 0xf2e8cf);
const PARCHMENT_EDGE = paint('plaster', 0xdac79c);
const INK_RECIPE = paint('ashlar', 0x362820);
const SAFFRON_SPICE = paint('ashlar', 0xd98a26);
const RIBBON_SILK = paint('silk', 0xb82e3c);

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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '皇家烘焙坊秘传食谱金扣书匣',
  nameEn: 'Royal Bakery Secret Recipe Gold-Clasped Folio Box',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '皇家烘焙坊秘传食谱金扣书匣',
  nameEn: 'Royal Bakery Secret Recipe Gold-Clasped Folio Box',
  lore: '宫廷御用烘焙坊珍藏的胡桃木鎏金双扣书匣。四角鎏金狮爪稳托绯红丝绒内衬，匣内静置金边秘传羊皮纸食谱册与绸带书签，旁配黄铜麦穗糕点印模与藏红花香料小瓶。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'royal_bakery',
    'folio',
    'gold_clasp',
    'recipe_box',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'folio_clasp_lid',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.08,
    cycleSeconds: 4.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_royal_bakery_secret_folio_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_recipe_folio","kind":"clue","socket":"sock_c11_sty_royal_bakery_secret_folio_front","at":[0,0.126,0]}),
    Object.freeze({"id":"control_folio_lid","kind":"control","socket":"sock_c11_sty_royal_bakery_secret_folio_front","node":"folio_clasp_lid","at":[0,0.144,0]}),
  ]),
});

function buildFolioBoxGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four Gilded Lion-Paw Brass Corner Feet grounded flush at y = 0..2
  for (const [fx, fz] of [[5, 6], [41, 6], [5, 34], [41, 34]]) {
    pBox(g, fx - 1, 0, fz - 1, fx + 2, 1, fz + 2, GOLD_AGED, MAT_METAL);
    pBox(g, fx, 2, fz, fx + 1, 2, fz + 1, GOLD_BRIGHT, MAT_METAL);
  }

  // 2. Walnut Presentation Folio Chest Base (y = 2..14, x = 4..43, z = 5..36)
  pBox(g, 4, 2, 5, 43, 4, 36, WALNUT_ROYAL, MAT_WOOD);
  // Outer walls with crimson velvet interior tray
  pBox(g, 4, 5, 5, 43, 14, 7, WALNUT_POLISH, MAT_WOOD);
  pBox(g, 4, 5, 34, 43, 14, 36, WALNUT_POLISH, MAT_WOOD);
  pBox(g, 4, 5, 5, 6, 14, 36, WALNUT_POLISH, MAT_WOOD);
  pBox(g, 41, 5, 5, 43, 14, 36, WALNUT_POLISH, MAT_WOOD);
  // Crimson velvet interior bed (y = 5..6)
  pBox(g, 7, 5, 8, 40, 6, 33, (x, y, z) => (((x + z) % 4 === 0) ? VELVET_DEEP(x, y, z) : VELVET_CRIMSON(x, y, z)), MAT_STONE);

  // Decorative brass corner filigree trims & twin front gold clasp hasps (+Z face)
  for (const [cx, cz] of [[4, 5], [41, 5], [4, 34], [41, 34]]) {
    pBox(g, cx, 4, cz, cx + 2, 14, cz + 2, GOLD_AGED, MAT_METAL);
  }
  for (const hx of [14, 31]) {
    pBox(g, hx, 9, 36, hx + 2, 14, 37, GOLD_BRIGHT, MAT_METAL);
    pSet(g, hx + 1, 11, 37, COPPER_HINGE, MAT_METAL);
  }
  // Royal wheat-sheaf emblem centered on front apron
  pBox(g, 21, 7, 36, 26, 12, 37, GOLD_BRIGHT, MAT_METAL);
  pBox(g, 22, 8, 37, 25, 11, 37, VELVET_CRIMSON, MAT_STONE);
  pBox(g, 23, 8, 37, 24, 11, 37, GOLD_BRIGHT, MAT_METAL);

  // Rear copper barrel hinges along -Z edge (z = 4..5)
  for (const hx of [12, 33]) {
    pBox(g, hx, 12, 4, hx + 3, 15, 5, COPPER_HINGE, MAT_METAL);
  }

  // 3. Thick Gilded-Edge Secret Recipe Folio resting inside (x = 8..31, y = 7..15, z = 10..31)
  pBox(g, 8, 7, 10, 31, 8, 31, VELVET_DEEP, MAT_STONE);
  pBox(g, 9, 9, 11, 30, 14, 30, (x, y, z) => {
    const onEdge = x === 9 || x === 30 || z === 11 || z === 30;
    if (onEdge) return (y % 2 === 0) ? GOLD_BRIGHT(x, y, z) : PARCHMENT_EDGE(x, y, z);
    if (y === 14 && (z % 3 === 0) && x >= 12 && x <= 27) return INK_RECIPE(x, y, z);
    return PARCHMENT_PAGE(x, y, z);
  }, MAT_STONE);
  // Crimson silk ribbon bookmark draping over front lip
  pBox(g, 19, 14, 24, 21, 15, 36, RIBBON_SILK, MAT_STONE);
  pBox(g, 19, 10, 36, 21, 15, 37, RIBBON_SILK, MAT_STONE);

  // 4. Companion Brass Pastry-Stamp Seal & Saffron Spice Jar in Right Compartment (x = 33..40)
  stampDisc(g, 36, 7, 14, 2.8, GOLD_BRIGHT, MAT_METAL);
  stampDisc(g, 36, 8, 14, 2.5, GOLD_AGED, MAT_METAL);
  for (let y = 9; y <= 14; y += 1) {
    stampDisc(g, 36, y, 14, y >= 13 ? 1.8 : 1.1, WALNUT_POLISH, MAT_WOOD);
  }
  // Small saffron-spice jar at (x = 36, z = 25)
  for (let y = 7; y <= 13; y += 1) {
    stampDisc(g, 36, y, 25, y === 13 ? 1.8 : 2.6, y <= 11 ? SAFFRON_SPICE : GOLD_BRIGHT, y <= 11 ? MAT_STONE : MAT_METAL);
  }

  return g;
}

function buildFolioLidChild(lodStep) {
  // Hinged walnut & gold-filigree upper box lid (40 x 6 x 32), placed at y = 15 atop box rim
  const g = new VoxelCraftGrid(40, 6, 32, { voxelSizeMeters: VS });
  pBox(g, 0, 0, 0, 39, 2, 31, WALNUT_ROYAL, MAT_WOOD);
  pBox(g, 1, 3, 1, 38, 4, 30, WALNUT_POLISH, MAT_WOOD);
  // Recessed crimson velvet & gold crest inlay panel on top of lid
  pBox(g, 5, 4, 5, 34, 4, 26, (x, y, z) => {
    const border = x === 5 || x === 34 || z === 5 || z === 26;
    return border ? GOLD_BRIGHT(x, y, z) : VELVET_CRIMSON(x, y, z);
  }, MAT_STONE);
  // Raised gilded royal crown-and-wheat relief medallion at center of lid
  pBox(g, 16, 4, 12, 23, 5, 19, GOLD_BRIGHT, MAT_METAL);
  pBox(g, 18, 5, 14, 21, 5, 17, GOLD_AGED, MAT_METAL);
  // Matching gold clasp tabs along front rim
  pBox(g, 10, 0, 31, 12, 3, 31, GOLD_BRIGHT, MAT_METAL);
  pBox(g, 27, 0, 31, 29, 3, 31, GOLD_BRIGHT, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'folio_clasp_lid',
    position: { x: wx(24), y: wy(15), z: wz(21) },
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

  const g = buildFolioBoxGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildFolioLidChild(lodStep)];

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
