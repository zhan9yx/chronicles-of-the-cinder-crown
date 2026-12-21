/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_orchard_grafting_slate.js
 * Session 5 Phase 6 Standalone Hard-Voxel Story Clue Prop Module:
 * `c11_sty_orchard_grafting_slate` - Orchard Grafting Engraved Slate & Pruning-Knife Rack (果园嫁接刻纹石板与修枝小刀架).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_orchard_grafting_slate';

const VS = 0.011;
const NX = 50;
const NY = 46;
const NZ = 38;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const ASH_WOOD = paint('timber', 0x7c5838);
const ASH_DARK = paint('timber', 0x4f3622);
const CHERRY_HANDLE = paint('timber', 0x7d3226);
const SLATE_DARK = paint('ashlar', 0x353b42);
const SLATE_MID = paint('ashlar', 0x4c545e);
const CHALK_WHITE = paint('plaster', 0xe8e4d8);
const CHALK_LEAF = paint('ashlar', 0x6f9658);
const STEEL_BLADE = paint('metal', 0x9aa4b0);
const COPPER_RIVET = paint('metal', 0xc2703d);
const BRASS_PLUMB = paint('metal', 0xd6ab48);
const TWINE_LINEN = paint('timber', 0xc9b486);
const CLAY_POT = paint('ashlar', 0x9e5334);
const GRAFT_WAX = paint('plaster', 0xdca84a);

const MAT_WOOD = 'wood';
const MAT_STONE = 'stone';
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

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '果园嫁接刻纹石板与修枝小刀架',
  nameEn: 'Orchard Grafting Engraved Slate and Pruning-Knife Rack',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '果园嫁接刻纹石板与修枝小刀架',
  nameEn: 'Orchard Grafting Engraved Slate and Pruning-Knife Rack',
  lore: '老果农记录秘传果树嫁接法的青灰刻纹石板架。白蜡木榫卯台架稳承包铜石板，板面粉笔浅刻砧木劈接与芽接图谱，前槽整齐安放两柄弯刃修枝小刀、蜡线团与陶钵嫁接蜡，侧挂木质品种牌。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story', 'craft']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'orchard',
    'grafting_slate',
    'pruning_knife',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'grafting_tag_plumb',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    cycleSeconds: 3.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_orchard_grafting_slate_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_grafting_diagram","kind":"clue","socket":"sock_c11_sty_orchard_grafting_slate_front","at":[-0.033,0.286,-0.022]}),
    Object.freeze({"id":"control_cultivar_tag","kind":"control","socket":"sock_c11_sty_orchard_grafting_slate_front","node":"grafting_tag_plumb","at":[0.209,0.242,-0.033]}),
  ]),
});

function buildOrchardSlateGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Oiled Ashwood Workbench Base Runners grounded flush at y = 0..3
  pBox(g, 4, 0, 6, 40, 2, 33, ASH_DARK, MAT_WOOD);
  pBox(g, 5, 3, 7, 39, 4, 32, ASH_WOOD, MAT_WOOD);
  // Raised lower tool-rack divider tray at front (z = 21..32, y = 4..7)
  pBox(g, 5, 5, 31, 39, 7, 32, ASH_DARK, MAT_WOOD);
  pBox(g, 5, 5, 21, 6, 7, 32, ASH_DARK, MAT_WOOD);
  pBox(g, 38, 5, 21, 39, 7, 32, ASH_DARK, MAT_WOOD);

  // 2. Upright Oak Slate Frame Pillars & Rear Braces (y = 4..44, z = 14..18)
  for (const px of [6, 37]) {
    pBox(g, px, 4, 14, px + 2, 44, 18, ASH_DARK, MAT_WOOD);
    // Rear diagonal support leg down to z = 7
    for (let s = 0; s <= 16; s += 1) {
      const y = 4 + s;
      const z = 7 + Math.round(s * 0.45);
      pBox(g, px, y, z, px + 2, y + 1, z + 1, ASH_WOOD, MAT_WOOD);
    }
  }
  // Top and bottom pegged rails + copper corner rivets
  pBox(g, 6, 42, 14, 39, 45, 18, ASH_WOOD, MAT_WOOD);
  pBox(g, 6, 9, 14, 39, 11, 18, ASH_WOOD, MAT_WOOD);
  for (const [rx, ry] of [[7, 10], [38, 10], [7, 43], [38, 43]]) {
    pBox(g, rx, ry, 18, rx, ry, 19, COPPER_RIVET, MAT_METAL);
  }
  // Side wooden peg extending +X at y = 36 for kinetic `grafting_tag_plumb`
  pBox(g, 39, 35, 15, 45, 37, 17, ASH_DARK, MAT_WOOD);
  pBox(g, 44, 36, 16, 45, 37, 16, COPPER_RIVET, MAT_METAL);

  // 3. Engraved Dark Orchard Slate Tablet (x = 9..36, y = 12..41, z = 15..17)
  pBox(g, 9, 12, 15, 36, 41, 17, (x, y, z) => {
    if (z === 17) {
      // Chalk-etched botanical grafting diagram on front slate face (+Z)
      const stem = (x === 20 || x === 21) && y >= 15 && y <= 27;
      const cleftLeft = (x - 20 === -(y - 27)) && y >= 27 && y <= 34;
      const cleftRight = (x - 21 === (y - 27)) && y >= 27 && y <= 35;
      const budLeaf = Math.hypot(x - 29, y - 35) <= 2.3 || Math.hypot(x - 13, y - 33) <= 2.1;
      const noteBar = (y === 20 || y === 23) && x >= 25 && x <= 34;
      if (budLeaf) return CHALK_LEAF(x, y, z);
      if (stem || cleftLeft || cleftRight || noteBar) return CHALK_WHITE(x, y, z);
    }
    return ((x + y) % 6 === 0) ? SLATE_MID(x, y, z) : SLATE_DARK(x, y, z);
  }, MAT_STONE);

  // 4. Pruning-Knife Rack holding Two Curved Steel Grafting Knives (x = 8..22, z = 23..30)
  pBox(g, 8, 5, 23, 21, 9, 25, ASH_WOOD, MAT_WOOD);
  for (const kx of [11, 17]) {
    // Cherrywood handle + brass bolster + curved steel pruning blade resting forward
    pBox(g, kx, 9, 22, kx + 1, 11, 26, CHERRY_HANDLE, MAT_WOOD);
    pBox(g, kx, 9, 26, kx + 1, 11, 27, BRASS_PLUMB, MAT_METAL);
    pBox(g, kx, 10, 27, kx, 11, 30, STEEL_BLADE, MAT_METAL);
    pSet(g, kx, 9, 30, STEEL_BLADE, MAT_METAL);
  }

  // 5. Waxed Linen Grafting Twine Spool (x = 26, z = 26) & Terracotta Pot of Amber Grafting Wax (x = 34, z = 26)
  for (let y = 5; y <= 10; y += 1) {
    stampDisc(g, 26, y, 26, y === 5 || y === 10 ? 2.6 : 2.3, y === 5 || y === 10 ? ASH_DARK : TWINE_LINEN, MAT_WOOD);
  }
  for (let y = 5; y <= 11; y += 1) {
    const r = 2.6 + (y - 5) * 0.22;
    stampDisc(g, 34, y, 26, r, y >= 10 ? GRAFT_WAX : CLAY_POT, MAT_STONE);
  }

  return g;
}

function buildTagPlumbChild(lodStep) {
  // Suspended cultivar tag & brass plumb bob (7 x 18 x 5), hanging from side peg at x = 44, y = 18..36
  const g = new VoxelCraftGrid(7, 18, 5, { voxelSizeMeters: VS });
  const cx = 3;
  const cz = 2;
  // Linen suspension cord up to side peg
  pBox(g, cx, 13, cz, cx, 17, cz, TWINE_LINEN, MAT_WOOD);
  // Carved ashwood cultivar plaque with chalk markings
  pBox(g, 1, 5, cz, 5, 13, cz + 1, ASH_WOOD, MAT_WOOD);
  pBox(g, 2, 10, cz + 1, 4, 10, cz + 1, CHALK_WHITE, MAT_STONE);
  pBox(g, 2, 8, cz + 1, 4, 8, cz + 1, CHALK_LEAF, MAT_STONE);
  // Small tapered brass plumb weight at bottom
  pBox(g, cx, 3, cz, cx, 4, cz, TWINE_LINEN, MAT_WOOD);
  pBox(g, 2, 1, cz, 4, 2, cz + 1, BRASS_PLUMB, MAT_METAL);
  pSet(g, cx, 0, cz, COPPER_RIVET, MAT_METAL);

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
    name: 'grafting_tag_plumb',
    position: { x: wx(44), y: wy(18), z: wz(16) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const g = buildOrchardSlateGrid();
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

  const children = [buildTagPlumbChild(lodStep)];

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
    lod: lodLevel,
    lodLevel,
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
