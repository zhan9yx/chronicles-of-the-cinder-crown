/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_nightwatch_lost_whistle.js
 * Session 5 Overnight Wave P6F07 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_nightwatch_lost_whistle` - Nightwatch Lost Brass Whistle and Chain Case (巡夜人遗失黄铜警哨与挂链盒).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_nightwatch_lost_whistle';

const VS = 0.009;
const NX = 48;
const NY = 24;
const NZ = 42;

// Immediate-evaluated surface paint palettes
const OAK_DARK = paint('timber', 0x3f2b1d);
const OAK_WARM = paint('timber', 0x62422a);
const VELVET_CRIMSON = paint('silk', 0x7a1f28);
const VELVET_DEEP = paint('silk', 0x56151c);
const BRASS_BRIGHT = paint('metal', 0xe2b850);
const BRASS_AGED = paint('metal', 0xa27b2e);
const COPPER_BADGE = paint('metal', 0xc26e3c);
const IRON_CORNER = paint('metal', 0x353b44);
const PARCHMENT_SLIP = paint('plaster', 0xe9dec2);
const INK_MARK = paint('ashlar', 0x2b272c);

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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '巡夜人遗失黄铜警哨与挂链盒',
  nameEn: 'Nightwatch Lost Brass Whistle and Chain Case',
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
  lore: '城卫巡夜队遗失在暗巷中的铁角橡木警哨盒。敞开的盒盖内侧嵌有铜铸巡夜徽章，深红绒垫中横置一枚刻槽黄铜警哨，细长黄铜挂链自哨尾垂落至盒外，一旁压着弯曲铜徽与折角巡逻签条。',
  category: 'prop',
  domain: 'quests_factions',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue']),
  tags: Object.freeze([
    'story_clue',
    'nightwatch',
    'brass_whistle',
    'chain_box',
    'investigation',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_nightwatch_lost_whistle_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_nightwatch_whistle","kind":"clue","socket":"sock_c11_sty_nightwatch_lost_whistle_front","at":[0,0.08,0]}),
  ]),
});

function buildNightwatchWhistleGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded iron-bound dark-oak whistle case (x = 8..40, z = 8..28, y = 0..8)
  for (const [fx, fz] of [[10, 10], [38, 10], [10, 26], [38, 26]]) {
    pBox(g, fx - 1, 0, fz - 1, fx + 1, 1, fz + 1, IRON_CORNER, MAT_METAL);
  }
  pBox(g, 8, 1, 8, 40, 3, 28, OAK_DARK, MAT_TIMBER);
  // Case perimeter walls (y = 3..8)
  pBox(g, 8, 3, 8, 40, 8, 10, OAK_WARM, MAT_TIMBER);
  pBox(g, 8, 3, 26, 40, 8, 28, OAK_WARM, MAT_TIMBER);
  pBox(g, 8, 3, 8, 10, 8, 28, OAK_WARM, MAT_TIMBER);
  pBox(g, 38, 3, 8, 40, 8, 28, OAK_WARM, MAT_TIMBER);
  // Forged iron corner straps & front brass clasp
  for (const [cx, cz] of [[8, 8], [38, 8], [8, 26], [38, 26]]) {
    pBox(g, cx, 1, cz, cx + 2, 8, cz + 2, IRON_CORNER, MAT_METAL);
  }
  pBox(g, 22, 4, 28, 26, 7, 29, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 24, 5, 29, IRON_CORNER, MAT_METAL);

  // Crimson velvet interior lining cushion (y = 4..5)
  pBox(g, 11, 4, 11, 37, 5, 25, VELVET_CRIMSON, MAT_STONE);
  pBox(g, 13, 5, 14, 35, 5, 22, VELVET_DEEP, MAT_STONE);

  // 2. Propped-open hinged oak lid rising at rear (z = 4..9, y = 8..22)
  for (let dy = 0; dy <= 13; dy += 1) {
    const lz = 8 - Math.floor(dy * 0.25);
    pBox(g, 8, 9 + dy, lz, 40, 9 + dy, lz + 2, OAK_DARK, MAT_TIMBER);
    if (dy >= 2 && dy <= 11) {
      pBox(g, 11, 9 + dy, lz + 2, 37, 9 + dy, lz + 2, VELVET_CRIMSON, MAT_STONE);
    }
  }
  // Twin brass rear hinges at y = 8..9
  pBox(g, 13, 8, 7, 17, 10, 9, BRASS_AGED, MAT_METAL);
  pBox(g, 31, 8, 7, 35, 10, 9, BRASS_AGED, MAT_METAL);
  // Engraved brass nightwatch crest plaque mounted inside open lid
  pBox(g, 21, 13, 8, 27, 18, 9, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 23, 14, 9, 25, 17, 9, COPPER_BADGE, MAT_METAL);

  // 3. Fluted Brass Nightwatch Signal Whistle resting on velvet bed (x = 14..34, z = 18, y = 6..11)
  // Cylindrical sound barrel (x = 15..27)
  for (let x = 15; x <= 27; x += 1) {
    const fn = x % 3 === 0 ? BRASS_AGED : BRASS_BRIGHT;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dy, dz) <= 2.4) {
          // Carved rectangular fipple sound notch on top at x = 22..25
          if (x >= 22 && x <= 25 && dy >= 1 && Math.abs(dz) <= 1) continue;
          pSet(g, x, 8 + dy, 18 + dz, fn, MAT_METAL);
        }
      }
    }
  }
  // Tapered brass mouthpiece extending +X (x = 28..34)
  for (let x = 28; x <= 34; x += 1) {
    const t = (x - 28) / 6;
    const h = Math.max(1, Math.round(2 - t));
    pBox(g, x, 8 - h, 17, x, 8 + Math.max(0, h - 1), 19, x === 34 ? COPPER_BADGE : BRASS_BRIGHT, MAT_METAL);
  }
  // Rear suspension eyelet ring at x = 13..14
  pBox(g, 13, 7, 17, 14, 9, 19, COPPER_BADGE, MAT_METAL);
  pSet(g, 13, 8, 18, VELVET_CRIMSON, MAT_STONE);

  // 4. Linked Brass Chain spilling out from whistle eyelet over front rim onto ground (y = 0..8)
  const chainPts = [
    [13, 8, 18], [12, 7, 21], [12, 7, 24], [13, 8, 27],
    [14, 6, 29], [15, 3, 30], [16, 1, 32], [19, 1, 34],
    [22, 1, 35], [25, 1, 34], [28, 1, 33], [31, 1, 35],
    [33, 1, 37], [30, 1, 38], [26, 1, 38], [22, 1, 37],
  ];
  for (let i = 0; i < chainPts.length; i += 1) {
    const [cx, cy, cz] = chainPts[i];
    pBox(g, cx, Math.max(0, cy - 1), cz, cx + 1, cy, cz + 1, i % 2 === 0 ? BRASS_BRIGHT : BRASS_AGED, MAT_METAL);
  }

  // 5. Bent copper nightwatch badge token & folded parchment patrol slip beside box front-right
  stampDisc(g, 38, 0, 34, 3.0, COPPER_BADGE, MAT_METAL);
  stampDisc(g, 38, 1, 34, 2.6, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 38, 1, 34, IRON_CORNER, MAT_METAL);
  // Folded patrol slip on front-left ground (x = 3..14, z = 31..39, y = 0..1)
  pBox(g, 3, 0, 31, 13, 1, 39, PARCHMENT_SLIP, MAT_STONE);
  pBox(g, 5, 1, 33, 11, 1, 33, INK_MARK, MAT_STONE);
  pBox(g, 5, 1, 35, 10, 1, 35, INK_MARK, MAT_STONE);
  pBox(g, 5, 1, 37, 9, 1, 37, INK_MARK, MAT_STONE);

  return g;
}

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildNightwatchWhistleGrid();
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
