/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_torn_dual_dye_formula.js
 * Session 5 Overnight Wave P6F07 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_torn_dual_dye_formula` - Torn Dual-Dye Formula Scroll and Pigment Saucers (撕裂双色染坊秘方羊皮卷与彩粉碟).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_torn_dual_dye_formula';

const VS = 0.010;
const NX = 58;
const NY = 22;
const NZ = 44;

// Immediate-evaluated surface paint palettes (strictly mineral/organic dry pigments, zero blue water)
const CEDAR_SLAB = paint('timber', 0x5c3e28);
const CEDAR_DARK = paint('timber', 0x3e2819);
const PARCHMENT_CREAM = paint('plaster', 0xede2c5);
const PARCHMENT_EDGE = paint('plaster', 0xd4c19a);
const INK_SEPIA = paint('ashlar', 0x382a24);
const MADDER_CRIMSON = paint('plaster', 0xc43238);
const OCHRE_SAFFRON = paint('plaster', 0xe6a628);
const CERAMIC_WHITE = paint('ashlar', 0xe0dcd2);
const CERAMIC_RIM = paint('ashlar', 0xa69e92);
const BRASS_SPOON = paint('metal', 0xdcb34e);
const IRON_WEIGHT = paint('metal', 0x3a404a);

const MAT_TIMBER = 'timber';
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

const stampRing = (g, cx, y, cz, rIn, rOut, fn, mat = MAT_STONE) => {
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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '撕裂双色染坊秘方羊皮卷与彩粉碟',
  nameEn: 'Torn Dual-Dye Formula Scroll and Pigment Saucers',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '染坊秘室案头抢救出的撕裂羊皮配方卷。卷面自斜中撕成两半，残存墨迹与茜草红、藤黄双色染斑清晰可辨，一角压着锻铁镇纸；右侧两只素白釉陶彩粉碟分别盛满细研茜草绯粉与藤黄矿粉，旁搁黄铜小药匙。',
  category: 'prop',
  domain: 'quests_factions',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue']),
  tags: Object.freeze([
    'story_clue',
    'dye_formula',
    'torn_scroll',
    'pigment_saucer',
    'investigation',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_torn_dual_dye_formula_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_dye_formula_scroll","kind":"clue","socket":"sock_c11_sty_torn_dual_dye_formula_front","at":[0,0.08,0]}),
  ]),
});

function buildTornDyeFormulaGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded cedar dyehouse workbench board (y = 0..3)
  pBox(g, 2, 0, 2, 55, 1, 41, CEDAR_DARK, MAT_TIMBER);
  pBox(g, 1, 1, 1, 56, 3, 42, CEDAR_SLAB, MAT_TIMBER);
  for (const [bx, bz] of [[3, 3], [54, 3], [3, 40], [54, 40]]) {
    pSet(g, bx, 3, bz, BRASS_SPOON, MAT_METAL);
  }

  // 2. Torn Dual-Dye Parchment Scroll on left-center (x = 5..36, z = 6..37, y = 4..5)
  // Left wooden scroll roller rod (x = 5..7)
  pBox(g, 5, 4, 5, 7, 6, 38, CEDAR_DARK, MAT_TIMBER);
  pBox(g, 5, 4, 4, 7, 6, 5, BRASS_SPOON, MAT_METAL);
  pBox(g, 5, 4, 38, 7, 6, 39, BRASS_SPOON, MAT_METAL);
  // Right wooden scroll roller rod (x = 34..36)
  pBox(g, 34, 4, 5, 36, 6, 38, CEDAR_DARK, MAT_TIMBER);
  pBox(g, 34, 4, 4, 36, 6, 5, BRASS_SPOON, MAT_METAL);
  pBox(g, 34, 4, 38, 36, 6, 39, BRASS_SPOON, MAT_METAL);

  // Parchment body split diagonally by a jagged tear gap showing cedar board beneath
  for (let z = 7; z <= 36; z += 1) {
    const tearCenter = 17 + Math.round((z - 7) * 0.28 + Math.sin(z * 0.9) * 1.3);
    for (let x = 8; x <= 33; x += 1) {
      if (Math.abs(x - tearCenter) <= 1) continue; // Jagged torn gap
      const isTearEdge = Math.abs(x - tearCenter) === 2;
      const isOuterEdge = z === 7 || z === 36;
      const col = isTearEdge || isOuterEdge ? PARCHMENT_EDGE : PARCHMENT_CREAM;
      pSet(g, x, 4, z, col, MAT_STONE);
    }
  }

  // Handwritten sepia ink formula lines & dual dye swatches on parchment
  for (let z = 10; z <= 33; z += 3) {
    const tearCenter = 17 + Math.round((z - 7) * 0.28 + Math.sin(z * 0.9) * 1.3);
    for (let x = 10; x <= 31; x += 1) {
      if (Math.abs(x - tearCenter) <= 3) continue;
      if ((x + z) % 5 === 0) continue;
      pSet(g, x, 4, z, INK_SEPIA, MAT_STONE);
    }
  }
  // Crimson madder stain on upper-left torn edge & saffron-ochre stain on lower-right torn edge
  stampDisc(g, 14, 4, 15, 2.8, MADDER_CRIMSON, MAT_STONE);
  stampDisc(g, 28, 4, 29, 3.0, OCHRE_SAFFRON, MAT_STONE);

  // Heavy forged-iron hexagonal paperweight holding down upper-left scroll corner (x = 12, z = 10)
  stampDisc(g, 12, 5, 10, 2.8, IRON_WEIGHT, MAT_METAL);
  stampDisc(g, 12, 6, 10, 2.6, IRON_WEIGHT, MAT_METAL);
  stampDisc(g, 12, 7, 10, 2.1, IRON_WEIGHT, MAT_METAL);
  stampDisc(g, 12, 8, 10, 1.3, BRASS_SPOON, MAT_METAL);

  // 3. Right side: Two Glazed Ceramic Pigment Saucers with Heaped Dry Dye Powders
  const saucers = [
    { cx: 46, cz: 13, powder: MADDER_CRIMSON },
    { cx: 46, cz: 30, powder: OCHRE_SAFFRON },
  ];
  for (const s of saucers) {
    stampDisc(g, s.cx, 4, s.cz, 6.2, CERAMIC_RIM, MAT_STONE);
    stampDisc(g, s.cx, 5, s.cz, 6.8, CERAMIC_WHITE, MAT_STONE);
    stampRing(g, s.cx, 6, s.cz, 5.4, 7.2, CERAMIC_WHITE, MAT_STONE);
    stampRing(g, s.cx, 7, s.cz, 5.8, 7.3, CERAMIC_RIM, MAT_STONE);
    // Conical heaped dry mineral pigment mound inside saucer
    stampDisc(g, s.cx, 6, s.cz, 5.2, s.powder, MAT_STONE);
    stampDisc(g, s.cx, 7, s.cz, 4.3, s.powder, MAT_STONE);
    stampDisc(g, s.cx, 8, s.cz, 3.1, s.powder, MAT_STONE);
    stampDisc(g, s.cx, 9, s.cz, 1.8, s.powder, MAT_STONE);
    pSet(g, s.cx, 10, s.cz, s.powder, MAT_STONE);
  }

  // Brass dosing spoon resting between the two saucers (x = 39..51, z = 21..22, y = 4..5)
  pBox(g, 40, 4, 21, 50, 4, 22, BRASS_SPOON, MAT_METAL);
  stampDisc(g, 40, 4, 21, 1.8, BRASS_SPOON, MAT_METAL);
  pSet(g, 40, 5, 21, MADDER_CRIMSON, MAT_STONE);
  stampDisc(g, 51, 4, 21, 1.4, BRASS_SPOON, MAT_METAL);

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

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildTornDyeFormulaGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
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
