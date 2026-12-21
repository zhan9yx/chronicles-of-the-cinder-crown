/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_faded_bounty_poster_board.js
 * Phase 6 Standalone Deterministic Hard-Voxel Story Clue Prop Module:
 * `c11_sty_faded_bounty_poster_board` - Faded Bounty Poster Timber Board (褪色旧悬赏告示木板架).
 *
 * Pure hard-voxel craft (weathered oak posts, slatted pine backing, cedar shingle rain-hood,
 * forged iron corner straps, stone ballast wedges, and layered faded parchment bounty posters
 * pinned with copper tacks and crimson wax seals; zero three imports):
 *  - Twin oak cross-foot sleds & stone wedges grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Slatted notice board sheltered by a pitched cedar-shingle gable canopy.
 *  - Three overlapping weathered bounty notices with charcoal sketch marks and red wax seals.
 *  - Articulated swinging wooden reward tag (`bounty_swinging_tag`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_faded_bounty_poster_board';

const VS = 0.016;
const NX = 75;
const NY = 114;
const NZ = 35;
const CX = 37;
const CZ = 17;
const MID_X = 37.5;
const MID_Z = 17.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const OAK_POST = paint('timber', 0x6f4d32);
const OAK_DARK = paint('timber', 0x4b3321);
const PINE_BOARD = paint('timber', 0x936e48);
const SHINGLE_CEDAR = paint('timber', 0x5c3e2c);
const SHINGLE_WEATH = paint('timber', 0x775742);
const IRON_STRAP = paint('metal', 0x30343c);
const COPPER_TACK = paint('metal', 0xc6733f);
const BRASS_HOOK = paint('metal', 0xd6aa48);
const STONE_WEDGE = paint('ashlar', 0x7c7e82);
const PARCHMENT_AGED = paint('plaster', 0xe2d3af);
const PARCHMENT_FADED = paint('plaster', 0xcbb992);
const CHARCOAL_INK = paint('ashlar', 0x3b3836);
const WAX_CRIMSON = paint('glaze', 0xa62a2c);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';
const MAT_CLOTH = 'cloth';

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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '褪色旧悬赏告示木板架',
  nameEn: 'Faded Bounty Poster Timber Board',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '褪色旧悬赏告示木板架',
  nameEn: 'Faded Bounty Poster Timber Board',
  lore: '立于古镇岔口日晒雨淋的旧悬赏木板架。带斜撑的橡木双柱上方覆以雪松木瓦小雨檐，松木背板上以紫铜钉与红蜡封印钉着三张泛黄卷边的陈旧通缉令，下沿悬着一块随风轻晃的木质赏金牌。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story_prop']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'bounty_board',
    'wanted_poster',
    'timber',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'bounty_swinging_tag',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.18,
    cycleSeconds: 3.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_faded_bounty_poster_board_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_bounty_posters","kind":"clue","socket":"sock_c11_sty_faded_bounty_poster_board_front","at":[-0.008,1.088,0.12]}),
    Object.freeze({"id":"swing_bounty_tag","kind":"control","socket":"sock_c11_sty_faded_bounty_poster_board_front","node":"bounty_swinging_tag","at":[-0.008,0.512,0.024]}),
  ]),
});

function buildBountyBoardGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Twin Grounded Oak Cross-Foot Sleds & Stone Ballast Wedges (y: 0..8)
  for (const px of [12, 62]) {
    // Ground sled running along Z (z: 4..30)
    pBox(g, px - 3, 0, 4, px + 3, 4, 30, OAK_DARK, MAT_WOOD);
    // Stone stabilizing wedges beside sled ends
    pBox(g, px - 4, 0, 5, px + 4, 2, 8, STONE_WEDGE, MAT_STONE);
    pBox(g, px - 4, 0, 26, px + 4, 2, 29, STONE_WEDGE, MAT_STONE);
    // Iron foot brackets
    pBox(g, px - 3, 4, 13, px + 3, 6, 21, IRON_STRAP, MAT_METAL);

    // Main vertical weathered oak support post (y: 5..100)
    pBox(g, px - 2, 5, CZ - 2, px + 2, 100, CZ + 2, (x, y, z) =>
      (y % 9 === 0 ? OAK_DARK(x, y, z) : OAK_POST(x, y, z)),
      MAT_WOOD,
    );

    // Front & back diagonal timber knee braces (y: 5..24)
    for (let s = 0; s <= 18; s += 1) {
      const by = 5 + s;
      const dz = Math.round(11 - s * 0.52);
      pBox(g, px - 1, by, CZ + dz - 1, px + 1, by + 1, CZ + dz + 1, OAK_DARK, MAT_WOOD);
      pBox(g, px - 1, by, CZ - dz - 1, px + 1, by + 1, CZ - dz + 1, OAK_DARK, MAT_WOOD);
    }
  }

  // Lower horizontal stretcher beam connecting the two posts (y: 12..16)
  pBox(g, 14, 12, CZ - 1, 60, 16, CZ + 1, OAK_DARK, MAT_WOOD);

  // 2. Framed Slatted Pine Notice Board Panel (x: 15..59, y: 40..94, z: 16..18)
  // Outer dark oak frame rails
  pBox(g, 15, 40, CZ - 2, 59, 43, CZ + 2, OAK_DARK, MAT_WOOD);
  pBox(g, 15, 91, CZ - 2, 59, 94, CZ + 2, OAK_DARK, MAT_WOOD);
  // Forged iron corner L-straps on notice board frame
  for (const [cx0, cx1] of [[15, 19], [55, 59]]) {
    pBox(g, cx0, 40, CZ - 2, cx1, 44, CZ + 2, IRON_STRAP, MAT_METAL);
    pBox(g, cx0, 90, CZ - 2, cx1, 94, CZ + 2, IRON_STRAP, MAT_METAL);
  }
  // Horizontal slatted pine backing planks (y: 44..90)
  pBox(g, 15, 44, CZ - 1, 59, 90, CZ + 1, (x, y, z) =>
    (y % 7 === 0 ? OAK_DARK(x, y, z) : PINE_BOARD(x, y, z)),
    MAT_WOOD,
  );

  // 3. Three Layered Weathered & Faded Parchment Bounty Posters on +Z Face (z = CZ + 2)
  // Left yellowed smaller notice (x: 18..30, y: 63..86)
  pBox(g, 18, 63, CZ + 2, 30, 86, CZ + 2, (x, y, z) => {
    if (y === 82 && x >= 20 && x <= 28) return CHARCOAL_INK(x, y, z);
    if ((y === 75 || y === 71 || y === 67) && x >= 20 && x <= 27 && x % 2 === 0) return CHARCOAL_INK(x, y, z);
    return PARCHMENT_FADED(x, y, z);
  }, MAT_CLOTH);
  pSet(g, 24, 85, CZ + 3, COPPER_TACK, MAT_METAL);

  // Central large faded Wanted poster with charcoal silhouette & red wax seal (x: 29..47, y: 49..84)
  pBox(g, 29, 49, CZ + 2, 47, 84, CZ + 2, (x, y, z) => {
    // Torn bottom-right corner
    if (x >= 44 && y <= 52) return null;
    // Header bar
    if (y >= 80 && y <= 81 && x >= 32 && x <= 44) return WAX_CRIMSON(x, y, z);
    // Framed charcoal portrait box (x: 33..43, y: 64..77)
    const inFrame = x >= 33 && x <= 43 && y >= 64 && y <= 77;
    if (inFrame) {
      if (x === 33 || x === 43 || y === 64 || y === 77) return CHARCOAL_INK(x, y, z);
      // Rough silhouette head & shoulders inside portrait
      const headD = Math.hypot(x - 38, (y - 72) * 1.1);
      if (headD <= 2.6 || (y <= 68 && Math.abs(x - 38) <= 3)) return CHARCOAL_INK(x, y, z);
    }
    // Text lines below portrait
    if ((y === 60 || y === 57 || y === 54) && x >= 32 && x <= 43 && (x % 3 !== 0)) {
      return CHARCOAL_INK(x, y, z);
    }
    return PARCHMENT_AGED(x, y, z);
  }, MAT_CLOTH);
  // Copper tacks & stamped crimson wax seal on central poster
  pSet(g, 31, 83, CZ + 3, COPPER_TACK, MAT_METAL);
  pSet(g, 45, 83, CZ + 3, COPPER_TACK, MAT_METAL);
  pBox(g, 32, 51, CZ + 3, 34, 53, CZ + 3, WAX_CRIMSON, MAT_STONE);

  // Right curled old reward slip (x: 46..56, y: 58..78)
  pBox(g, 46, 58, CZ + 2, 56, 78, CZ + 2, (x, y, z) => {
    if ((y === 73 || y === 69 || y === 64) && x >= 48 && x <= 54) return CHARCOAL_INK(x, y, z);
    return PARCHMENT_FADED(x, y, z);
  }, MAT_CLOTH);
  pSet(g, 51, 77, CZ + 3, COPPER_TACK, MAT_METAL);

  // 4. Pitched Cedar-Shingle Gable Rain-Hood Canopy (y: 95..113)
  pBox(g, 6, 95, CZ - 10, 68, 97, CZ + 10, OAK_DARK, MAT_WOOD);
  for (let dy = 0; dy <= 14; dy += 1) {
    const halfZ = Math.max(1, 12 - Math.floor(dy * 0.85));
    const y = 98 + dy;
    const isRidge = dy >= 13;
    for (let x = 5; x <= 69; x += 1) {
      const shingleFn = isRidge
        ? OAK_DARK
        : (((x >> 2) + dy) % 2 === 0 ? SHINGLE_CEDAR : SHINGLE_WEATH);
      pBox(g, x, y, CZ - halfZ, x, y, CZ - halfZ + 2, shingleFn, MAT_WOOD);
      pBox(g, x, y, CZ + halfZ - 2, x, y, CZ + halfZ, shingleFn, MAT_WOOD);
    }
  }
  // Iron ridge cap & gable finials
  pBox(g, 5, 112, CZ - 1, 69, 113, CZ + 1, IRON_STRAP, MAT_METAL);

  // Brass eyelet rings under bottom notice frame for kinetic swinging tag
  pBox(g, CX - 4, 38, CZ, CX - 4, 39, CZ, BRASS_HOOK, MAT_METAL);
  pBox(g, CX + 4, 38, CZ, CX + 4, 39, CZ, BRASS_HOOK, MAT_METAL);

  return g;
}

function buildSwingingTagChild(lodStep) {
  // Local grid 13 x 9 x 3 hanging wooden reward-status placard below main board
  const g = new VoxelCraftGrid(13, 9, 3, { voxelSizeMeters: VS });
  pBox(g, 1, 1, 1, 11, 6, 1, PINE_BOARD, MAT_WOOD);
  pBox(g, 0, 0, 1, 12, 6, 1, (x, y, z) => {
    if (x > 0 && x < 12 && y > 0 && y < 6) return null;
    return OAK_DARK(x, y, z);
  }, MAT_WOOD);
  // Crimson seal & chain links
  pBox(g, 5, 2, 2, 7, 4, 2, WAX_CRIMSON, MAT_STONE);
  pBox(g, 2, 6, 1, 2, 8, 1, BRASS_HOOK, MAT_METAL);
  pBox(g, 10, 6, 1, 10, 8, 1, BRASS_HOOK, MAT_METAL);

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
    name: 'bounty_swinging_tag',
    position: { x: wx(CX), y: wy(30), z: wz(CZ) },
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

  const g = buildBountyBoardGrid();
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

  const children = [buildSwingingTagChild(lodStep)];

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
