/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_cellar_hidden_ledger.js
 * Phase 6 Standalone Deterministic Hard-Voxel Story Clue Prop Module:
 * `c11_sty_cellar_hidden_ledger` - Cellar Secret Brass-Clasp Ledger & Magnifying Glass
 * (地窖暗格铜扣密账本与放大镜).
 *
 * Pure hard-voxel craft (recessed cellar stone-and-timber hideaway plinth, oxblood leather-bound
 * thick account ledger with ribbed spine, gilded parchment pages, brass corner protectors and
 * clasp lock, turned ebony-and-brass magnifying glass with warm quartz lens; zero three imports):
 *  - Recessed cellar hideaway timber-and-stone box plinth grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Thick leather-bound secret ledger with brass corner plates, fore-edge clasp lock, and protruding cipher slip.
 *  - Resting brass-rimmed magnifying glass with turned ebony grip and warm amber-quartz lens.
 *  - Articulated hanging brass ledger-clasp key (`cellar_clasp_key`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_cellar_hidden_ledger';

const VS = 0.008;
const NX = 59;
const NY = 34;
const NZ = 47;
const MID_X = 29.5;
const MID_Z = 23.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const STONE_CELLAR = paint('ashlar', 0x62656b);
const TIMBER_BOX = paint('timber', 0x543824);
const LEATHER_OXBLOOD = paint('silk', 0x6b2626);
const LEATHER_DARK = paint('silk', 0x451818);
const PAGE_CREAM = paint('plaster', 0xeee3c8);
const PAGE_AGED = paint('plaster', 0xd7c6a0);
const INK_CHARCOAL = paint('ashlar', 0x353230);
const INK_CRIMSON = paint('glaze', 0xa82828);
const BRASS_BRIGHT = paint('metal', 0xe2b74e);
const BRASS_AGED = paint('metal', 0xa47d2d);
const COPPER_RIVET = paint('metal', 0xc06d3c);
const EBONY_HANDLE = paint('timber', 0x262220);
const LENS_QUARTZ = paint('glaze', 0xe6d8a8);

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_CLOTH = 'cloth';
const MAT_METAL = 'forged_metal';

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

const stampRing = (g, cx, y, cz, rOuter, rInner, fn, mat = MAT_METAL) => {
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
  name: '地窖暗格铜扣密账本与放大镜',
  nameEn: 'Cellar Secret Brass-Clasp Ledger and Magnifying Glass',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '地窖暗格铜扣密账本与放大镜',
  nameEn: 'Cellar Secret Brass-Clasp Ledger and Magnifying Glass',
  lore: '藏于地窖石砖暗格内的私账密本。暗红牛皮封壳四角铆接黄铜护角与铜扣锁舌，厚重米黄书页间夹着一截朱墨暗号纸条，书面上斜放着一柄乌木柄黄铜框水晶放大镜，锁扣旁悬着一枚细小铜匙。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story_prop']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'secret_ledger',
    'magnifying_glass',
    'cellar',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'cellar_clasp_key',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.22,
    cycleSeconds: 3.2,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_cellar_hidden_ledger_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_hidden_ledger","kind":"clue","socket":"sock_c11_sty_cellar_hidden_ledger_front","at":[-0.044,0.16,-0.004]}),
    Object.freeze({"id":"turn_clasp_key","kind":"control","socket":"sock_c11_sty_cellar_hidden_ledger_front","node":"cellar_clasp_key","at":[0.108,0.104,-0.004]}),
  ]),
});

function buildHiddenLedgerGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Recessed Cellar Stone & Timber Secret-Compartment Plinth grounded at y = 0..6
  pBox(g, 3, 0, 4, 55, 2, 42, STONE_CELLAR, MAT_STONE);
  pBox(g, 5, 3, 6, 53, 5, 40, TIMBER_BOX, MAT_WOOD);
  // Subtle compartment rim lip
  pBox(g, 4, 5, 5, 54, 6, 41, (x, y, z) => {
    if (x > 6 && x < 52 && z > 7 && z < 39) return null;
    return STONE_CELLAR(x, y, z);
  }, MAT_STONE);

  // 2. Thick Oxblood Leather-Bound Secret Ledger (x: 8..40, y: 6..19, z: 8..38)
  // Bottom & top heavy leather boards (y: 6..7 and 18..19)
  for (const [y0, y1] of [[6, 7], [18, 19]]) {
    pBox(g, 8, y0, 8, 40, y1, 38, (x, y, z) => {
      // Embossed dark leather border inset
      const onBorder = x === 11 || x === 37 || z === 11 || z === 35;
      if (onBorder && x >= 11 && x <= 37 && z >= 11 && z <= 35) return LEATHER_DARK(x, y, z);
      return LEATHER_OXBLOOD(x, y, z);
    }, MAT_CLOTH);
  }

  // Ribbed leather spine along left edge (x: 7..9, y: 6..19, z: 8..38)
  pBox(g, 7, 6, 8, 9, 19, 38, (x, y, z) => {
    const isRib = z === 12 || z === 18 || z === 24 || z === 30 || z === 34;
    if (isRib && x === 7) return BRASS_AGED(x, y, z);
    return isRib ? LEATHER_DARK(x, y, z) : LEATHER_OXBLOOD(x, y, z);
  }, MAT_CLOTH);

  // Thick cream-parchment page block between covers (x: 10..39, y: 8..17, z: 9..37)
  pBox(g, 10, 8, 9, 39, 17, 37, (x, y, z) => {
    // Hollow interior saves vertices while keeping 2-voxel solid edges
    if (x > 11 && x < 38 && z > 10 && z < 36) return null;
    return y % 2 === 0 ? PAGE_CREAM(x, y, z) : PAGE_AGED(x, y, z);
  }, MAT_CLOTH);

  // Protruding cipher slip bookmark sticking out from fore-edge & bottom edge
  pBox(g, 38, 12, 13, 46, 12, 20, (x, y, z) => {
    if (x >= 41 && x <= 44 && (z === 15 || z === 18)) return INK_CRIMSON(x, y, z);
    return PAGE_CREAM(x, y, z);
  }, MAT_CLOTH);
  // Crimson ribbon bookmark draping down front edge (z = 38..40)
  pBox(g, 20, 6, 38, 22, 13, 39, INK_CRIMSON, MAT_CLOTH);

  // Burnished brass corner protectors on all 4 corners of top & bottom covers
  for (const [cx0, cx1] of [[8, 13], [35, 40]]) {
    for (const [cz0, cz1] of [[8, 13], [33, 38]]) {
      pBox(g, cx0, 18, cz0, cx1, 20, cz1, (x, y, z) => {
        if (Math.abs(x - (cx0 === 8 ? 8 : 40)) + Math.abs(z - (cz0 === 8 ? 8 : 38)) > 5) return null;
        return BRASS_BRIGHT(x, y, z);
      }, MAT_METAL);
      pBox(g, cx0, 6, cz0, cx1, 7, cz1, (x, y, z) => {
        if (Math.abs(x - (cx0 === 8 ? 8 : 40)) + Math.abs(z - (cz0 === 8 ? 8 : 38)) > 5) return null;
        return BRASS_AGED(x, y, z);
      }, MAT_METAL);
    }
  }

  // Central embossed brass ledger crest medallion on top cover (x: 19..27, z: 18..28, y = 20)
  pBox(g, 19, 20, 19, 27, 20, 27, (x, y, z) => {
    const d = Math.hypot(x - 23, z - 23);
    if (d > 4.2) return null;
    if (d < 1.8) return COPPER_RIVET(x, y, z);
    return BRASS_BRIGHT(x, y, z);
  }, MAT_METAL);

  // Heavy brass clasp lock hasp on fore-edge (x: 39..42, y: 8..19, z: 21..26)
  pBox(g, 39, 9, 21, 41, 19, 26, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 41, 12, 23, 42, 15, 24, INK_CHARCOAL, MAT_METAL);
  pSet(g, 41, 10, 22, COPPER_RIVET, MAT_METAL);
  pSet(g, 41, 10, 25, COPPER_RIVET, MAT_METAL);

  // 3. Turned Ebony-Handle & Brass-Rimmed Magnifying Glass resting atop ledger (y: 20..26)
  // Lens ring centered at (30, 21..23, 28), radius 7.5
  for (let y = 21; y <= 23; y += 1) {
    stampRing(g, 30, y, 28, 7.6, 5.8, y === 22 ? BRASS_BRIGHT : BRASS_AGED, MAT_METAL);
  }
  // Warm polished quartz magnifying lens inside brass rim
  stampDisc(g, 30, 22, 28, 5.7, LENS_QUARTZ, MAT_STONE);
  // Brass ferrule neck & turned ebony wood handle extending diagonally (+X, +Z) toward (50, 22, 38)
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const hx = Math.round(37 + t * 14);
    const hz = Math.round(31 + t * 7);
    const hy = Math.round(22 - t * 2);
    const isFerrule = s <= 3 || s >= 16;
    const fn = isFerrule ? BRASS_BRIGHT : EBONY_HANDLE;
    const mat = isFerrule ? MAT_METAL : MAT_WOOD;
    pBox(g, hx - 1, hy - 1, hz - 1, hx + 1, hy + 1, hz + 1, fn, mat);
  }

  // Small brass-nibbed dip pen resting on right side of plinth (x: 46..50, z: 9..28, y: 6..8)
  pBox(g, 47, 6, 10, 48, 7, 26, EBONY_HANDLE, MAT_WOOD);
  pBox(g, 47, 6, 26, 48, 7, 30, BRASS_BRIGHT, MAT_METAL);

  return g;
}

function buildClaspKeyChild(lodStep) {
  // Local grid 6 x 9 x 5 small ornate brass clasp key hanging beside lock hasp
  const g = new VoxelCraftGrid(6, 9, 5, { voxelSizeMeters: VS });
  // Bow ring at top (y: 5..8)
  pBox(g, 1, 5, 2, 4, 8, 2, (x, y, z) => {
    if (x >= 2 && x <= 3 && y >= 6 && y <= 7) return null;
    return BRASS_BRIGHT(x, y, z);
  }, MAT_METAL);
  // Key shaft & teeth (y: 0..4)
  pBox(g, 2, 0, 2, 2, 5, 2, BRASS_AGED, MAT_METAL);
  pBox(g, 3, 0, 2, 4, 1, 2, COPPER_RIVET, MAT_METAL);
  pSet(g, 3, 2, 2, BRASS_BRIGHT, MAT_METAL);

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
    name: 'cellar_clasp_key',
    position: { x: wx(43), y: wy(8), z: wz(23) },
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

  const g = buildHiddenLedgerGrid();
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

  const children = [buildClaspKeyChild(lodStep)];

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
    children,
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
