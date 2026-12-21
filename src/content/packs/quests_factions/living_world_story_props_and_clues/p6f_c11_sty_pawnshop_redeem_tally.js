/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_pawnshop_redeem_tally.js
 * Session 5 Overnight Wave P6F07 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_pawnshop_redeem_tally` - Pawnshop Split Redemption Tally and Abacus Tray (当铺双联赎票木符与算盘托盘).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_pawnshop_redeem_tally';

const VS = 0.010;
const NX = 56;
const NY = 24;
const NZ = 44;

// Immediate-evaluated surface paint palettes
const ROSEWOOD_DARK = paint('timber', 0x47231c);
const ROSEWOOD_MID = paint('timber', 0x6b3528);
const BAMBOO_TALLY = paint('timber', 0xd6ba82);
const BAMBOO_EDGE = paint('timber', 0xb3945c);
const BEAD_AMBER = paint('glaze', 0xc97d2c);
const BEAD_EBONY = paint('timber', 0x2a1f1c);
const BRASS_ROD = paint('metal', 0xdcb34e);
const BRASS_AGED = paint('metal', 0x99742a);
const CINNABAR_WAX = paint('plaster', 0xb82e28);
const INK_DARK = paint('ashlar', 0x262428);
const SILK_CORD = paint('silk', 0x9c2824);

const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';

const pSet = (g, x, y, z, fn, mat = MAT_TIMBER) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_TIMBER) => {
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_TIMBER) => {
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
  name: '当铺双联赎票木符与算盘托盘',
  nameEn: 'Pawnshop Split Redemption Tally and Abacus Tray',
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
  lore: '老字号当铺柜台遗落的红木包铜托盘。左侧置有一架七档铜杆琥珀珠算盘，算珠定格在某笔可疑典当账目；右侧并排放置剖口严丝合缝的双联竹木赎票符，骑缝盖着朱砂火漆印，旁配铜盖印泥盒与红丝绳结。',
  category: 'prop',
  domain: 'quests_factions',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue']),
  tags: Object.freeze([
    'story_clue',
    'pawnshop',
    'tally_stick',
    'abacus',
    'investigation',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_pawnshop_redeem_tally_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_pawnshop_tally","kind":"clue","socket":"sock_c11_sty_pawnshop_redeem_tally_front","at":[0,0.08,0]}),
  ]),
});

function buildPawnshopTallyGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded rosewood counter tray with brass feet & corner guards (y = 0..4)
  for (const [fx, fz] of [[4, 4], [51, 4], [4, 39], [51, 39]]) {
    pBox(g, fx - 1, 0, fz - 1, fx + 1, 1, fz + 1, BRASS_AGED, MAT_METAL);
  }
  pBox(g, 2, 1, 2, 53, 3, 41, ROSEWOOD_DARK, MAT_TIMBER);
  pBox(g, 4, 3, 4, 51, 3, 39, ROSEWOOD_MID, MAT_TIMBER);
  // Raised perimeter tray lip
  pBox(g, 2, 3, 2, 53, 5, 3, ROSEWOOD_DARK, MAT_TIMBER);
  pBox(g, 2, 3, 40, 53, 5, 41, ROSEWOOD_DARK, MAT_TIMBER);
  pBox(g, 2, 3, 2, 3, 5, 41, ROSEWOOD_DARK, MAT_TIMBER);
  pBox(g, 52, 3, 2, 53, 5, 41, ROSEWOOD_DARK, MAT_TIMBER);
  for (const [cx, cz] of [[2, 2], [50, 2], [2, 38], [50, 38]]) {
    pBox(g, cx, 3, cz, cx + 3, 5, cz + 3, BRASS_ROD, MAT_METAL);
  }

  // 2. Left half: Classic 7-column Rosewood & Brass Abacus (x = 5..30, z = 6..37, y = 4..9)
  pBox(g, 5, 4, 6, 30, 8, 8, ROSEWOOD_DARK, MAT_TIMBER);
  pBox(g, 5, 4, 35, 30, 8, 37, ROSEWOOD_DARK, MAT_TIMBER);
  pBox(g, 5, 4, 6, 7, 8, 37, ROSEWOOD_DARK, MAT_TIMBER);
  pBox(g, 28, 4, 6, 30, 8, 37, ROSEWOOD_DARK, MAT_TIMBER);
  // Horizontal divider beam (z = 16..18)
  pBox(g, 6, 5, 16, 29, 8, 18, ROSEWOOD_MID, MAT_TIMBER);
  for (const [bx, bz] of [[5, 6], [29, 6], [5, 36], [29, 36]]) {
    pBox(g, bx, 8, bz, bx + 1, 9, bz + 1, BRASS_ROD, MAT_METAL);
  }

  // 7 brass rods with upper (heaven) and lower (earth) counting beads
  const rodXs = [9, 12, 15, 18, 21, 24, 26];
  const upperActive = [1, 0, 1, 1, 0, 1, 0];
  const lowerCounts = [3, 1, 4, 2, 0, 3, 2];
  for (let i = 0; i < rodXs.length; i += 1) {
    const rx = rodXs[i];
    pBox(g, rx, 6, 8, rx, 6, 35, BRASS_ROD, MAT_METAL);
    // Upper heaven bead
    const uz = upperActive[i] ? 14 : 10;
    pBox(g, rx - 1, 5, uz, rx + 1, 7, uz + 1, i % 2 === 0 ? BEAD_AMBER : BEAD_EBONY, MAT_STONE);
    // Lower earth beads (active pushed toward beam z = 20.., rest at z = 32..)
    for (let b = 0; b < 4; b += 1) {
      const active = b < lowerCounts[i];
      const bz = active ? 20 + b * 3 : 33 - (3 - b) * 3;
      pBox(g, rx - 1, 5, bz, rx + 1, 7, bz + 1, (i + b) % 2 === 0 ? BEAD_AMBER : BEAD_EBONY, MAT_STONE);
    }
  }

  // 3. Right half: Split Twin Wooden Redemption Tally Sticks (x = 34..49, z = 7..29, y = 4..7)
  // Left tally half (x = 34..40) with carved sawtooth notches on inner seam
  pBox(g, 34, 4, 8, 40, 6, 27, BAMBOO_TALLY, MAT_TIMBER);
  pBox(g, 34, 4, 8, 35, 6, 27, BAMBOO_EDGE, MAT_TIMBER);
  // Right tally half slightly separated by 1 voxel to emphasize matched split clue (x = 42..48)
  pBox(g, 42, 4, 8, 48, 6, 27, BAMBOO_TALLY, MAT_TIMBER);
  pBox(g, 47, 4, 8, 48, 6, 27, BAMBOO_EDGE, MAT_TIMBER);

  // Matching split notches & dark brush-ink tally marks on both wooden halves
  for (let z = 11; z <= 24; z += 3) {
    pSet(g, 40, 6, z, BAMBOO_EDGE, MAT_TIMBER);
    pSet(g, 42, 6, z + 1, BAMBOO_EDGE, MAT_TIMBER);
    pBox(g, 36, 6, z, 38, 6, z, INK_DARK, MAT_STONE);
    pBox(g, 44, 6, z, 46, 6, z, INK_DARK, MAT_STONE);
  }
  // Cinnabar wax split-seal bridging the center seam (z = 16..20, y = 7..8)
  stampDisc(g, 41, 7, 18, 2.8, CINNABAR_WAX, MAT_STONE);
  stampDisc(g, 41, 8, 18, 1.8, CINNABAR_WAX, MAT_STONE);

  // Red silk cord loop threaded through top holes of tally sticks (z = 5..8)
  pBox(g, 36, 6, 6, 46, 6, 7, SILK_CORD, MAT_STONE);
  pBox(g, 36, 5, 7, 37, 6, 9, SILK_CORD, MAT_STONE);
  pBox(g, 45, 5, 7, 46, 6, 9, SILK_CORD, MAT_STONE);

  // 4. Front-right brass cinnabar seal-ink box & brass pawn weight (z = 31..38)
  stampDisc(g, 39, 4, 34, 3.6, BRASS_AGED, MAT_METAL);
  stampDisc(g, 39, 5, 34, 3.6, BRASS_ROD, MAT_METAL);
  stampDisc(g, 39, 6, 34, 3.2, BRASS_ROD, MAT_METAL);
  stampDisc(g, 39, 6, 34, 2.4, CINNABAR_WAX, MAT_STONE);
  // Small stepped brass pawn counter-weight beside ink box (x = 47, z = 34)
  for (let y = 4; y <= 11; y += 1) {
    const r = y <= 8 ? 2.1 : (y === 9 ? 1.2 : 1.7);
    stampDisc(g, 47, y, 34, r, y % 2 === 0 ? BRASS_ROD : BRASS_AGED, MAT_METAL);
  }

  return g;
}

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildPawnshopTallyGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_TIMBER;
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
