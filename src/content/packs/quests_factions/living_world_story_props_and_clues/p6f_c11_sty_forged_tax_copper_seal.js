/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_forged_tax_copper_seal.js
 * Phase 6 Standalone Deterministic Hard-Voxel Story Clue Prop Module:
 * `c11_sty_forged_tax_copper_seal` - Forged Tax Officer Bronze Seal & Cinnabar Inkpad Box
 * (伪造税官青铜官印与朱砂印泥盒).
 *
 * Pure hard-voxel craft (walnut presentation tray, cast bronze & forged copper square tax seal
 * with sculpted beast knop, celadon porcelain cinnabar inkpad box with open lid, crimson silk
 * cord, and stamped parchment receipt; zero three imports):
 *  - Beveled dark-walnut desktop tray grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Heavy forged bronze-copper official tax seal with stepped plinth, telltale filed edge notch,
 *    and sculpted lion-knop handle.
 *  - Open celadon-ivory porcelain inkpad box filled with rich vermilion cinnabar paste and lid resting beside.
 *  - Articulated crimson silk seal-tassel pendant (`seal_tassel_pendant`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_forged_tax_copper_seal';

const VS = 0.008;
const NX = 55;
const NY = 44;
const NZ = 39;
const MID_X = 27.5;
const MID_Z = 19.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const WALNUT_TRAY = paint('timber', 0x5c3923);
const WALNUT_DARK = paint('timber', 0x3f2616);
const BRONZE_SEAL = paint('metal', 0x876c3f);
const BRONZE_PATINA = paint('metal', 0x4f7867);
const COPPER_FORGED = paint('metal', 0xc26e3c);
const BRASS_RIM = paint('metal', 0xdfb44c);
const PORCELAIN_IVORY = paint('glaze', 0xece6d8);
const PORCELAIN_CELADON = paint('glaze', 0x7ba494);
const CINNABAR_PASTE = paint('glaze', 0xb82422);
const CINNABAR_DARK = paint('glaze', 0x8c1b1a);
const SILK_CRIMSON = paint('silk', 0xa82528);
const PARCHMENT_SLIP = paint('plaster', 0xeadec2);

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

const stampRing = (g, cx, y, cz, rOuter, rInner, fn, mat = MAT_STONE) => {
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

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(r);
  for (let dy = -rr; dy <= rr; dy += 1) {
    for (let dz = -rr; dz <= rr; dz += 1) {
      for (let dx = -rr; dx <= rr; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= r) {
          pSet(g, cx + dx, cy + dy, cz + dz, fn, mat);
        }
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '伪造税官青铜官印与朱砂印泥盒',
  nameEn: 'Forged Tax Officer Bronze Seal and Cinnabar Inkpad Box',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '伪造税官青铜官印与朱砂印泥盒',
  nameEn: 'Forged Tax Officer Bronze Seal and Cinnabar Inkpad Box',
  lore: '暗查税赋舞弊案的关键物证套装。胡桃木托盘左侧稳立一枚私铸青铜瑞兽钮方印，印台边缘留有刻意挫磨的新铜刮痕并悬绯红印绶；右侧敞开青瓷鎏金圆盒，露出鲜艳朱砂印泥与试印税票残页。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story_prop']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'bronze_seal',
    'cinnabar_box',
    'forgery',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'seal_tassel_pendant',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.20,
    cycleSeconds: 2.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_forged_tax_copper_seal_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_forged_seal","kind":"clue","socket":"sock_c11_sty_forged_tax_copper_seal_front","at":[-0.092,0.176,0.004]}),
    Object.freeze({"id":"swing_seal_tassel","kind":"control","socket":"sock_c11_sty_forged_tax_copper_seal_front","node":"seal_tassel_pendant","at":[-0.156,0.152,0.004]}),
  ]),
});

function buildTaxSealGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Beveled Dark-Walnut Evidence Presentation Tray grounded at y = 0..5
  pBox(g, 3, 0, 4, 51, 1, 34, WALNUT_DARK, MAT_WOOD);
  pBox(g, 2, 2, 3, 52, 4, 35, WALNUT_TRAY, MAT_WOOD);
  // Raised brass-trimmed rim around tray perimeter (y = 5..6)
  pBox(g, 2, 5, 3, 52, 6, 35, (x, y, z) => {
    if (x > 4 && x < 50 && z > 5 && z < 33) return null;
    if ((x <= 5 || x >= 49) && (z <= 6 || z >= 32)) return BRASS_RIM(x, y, z);
    return WALNUT_DARK(x, y, z);
  }, MAT_WOOD);

  // Stamped parchment tax test slip resting on front-left tray bed (y = 5)
  pBox(g, 6, 5, 25, 26, 5, 32, (x, y, z) => {
    const inStamp = x >= 11 && x <= 17 && z >= 27 && z <= 31;
    if (inStamp && (x === 11 || x === 17 || z === 27 || z === 31 || ((x + z) % 2 === 0))) {
      return CINNABAR_PASTE(x, y, z);
    }
    return PARCHMENT_SLIP(x, y, z);
  }, MAT_CLOTH);

  // 2. Heavy Forged Bronze & Copper Square Tax Official Seal (x: 8..24, z: 9..24, y: 5..39)
  // Lower cinnabar-stained seal foot (y: 5..7)
  pBox(g, 8, 5, 9, 24, 7, 24, (x, y, z) => {
    if (y === 5) return CINNABAR_DARK(x, y, z);
    // Bright copper filed forgery scratch mark on front-right corner
    if (x >= 21 && z >= 21) return COPPER_FORGED(x, y, z);
    return BRONZE_SEAL(x, y, z);
  }, MAT_METAL);

  // Stepped square bronze seal block (y: 8..18)
  pBox(g, 8, 8, 9, 24, 15, 24, (x, y, z) => {
    if (y === 12 && (x === 8 || x === 24 || z === 9 || z === 24)) return BRONZE_PATINA(x, y, z);
    if (x >= 22 && y <= 11 && z >= 21) return COPPER_FORGED(x, y, z);
    return BRONZE_SEAL(x, y, z);
  }, MAT_METAL);
  pBox(g, 10, 16, 11, 22, 18, 22, (x, y, z) =>
    (y === 18 ? COPPER_FORGED(x, y, z) : BRONZE_SEAL(x, y, z)),
    MAT_METAL,
  );

  // Sculpted ceremonial beast/lion-knop handle atop seal (y: 19..38)
  // Pedestal collar
  pBox(g, 12, 19, 13, 20, 21, 20, BRONZE_PATINA, MAT_METAL);
  // Crouching beast haunches & arched spine
  stampSphere(g, 16, 25, 16.5, 4.6, BRONZE_SEAL, MAT_METAL);
  stampSphere(g, 16, 30, 18.0, 4.0, COPPER_FORGED, MAT_METAL);
  stampSphere(g, 16, 34, 19.5, 3.3, BRONZE_SEAL, MAT_METAL);
  // Crown crest & brass eyelet hole through knop
  pBox(g, 15, 36, 16, 17, 39, 21, BRASS_RIM, MAT_METAL);
  // Crimson silk cord loop emerging left (-X) toward swinging tassel
  pBox(g, 8, 27, 19, 13, 28, 20, SILK_CRIMSON, MAT_CLOTH);

  // 3. Round Celadon-Ivory Porcelain Cinnabar Inkpad Box (center x = 38, z = 22, y: 5..15)
  for (let y = 5; y <= 14; y += 1) {
    const r = y <= 6 ? 7.6 : (y <= 12 ? 9.2 : 8.8);
    if (y <= 8) {
      stampDisc(g, 38, y, 22, r, y === 5 ? BRASS_RIM : PORCELAIN_IVORY, MAT_STONE);
    } else {
      const fn = y === 14 ? BRASS_RIM : (y === 11 ? PORCELAIN_CELADON : PORCELAIN_IVORY);
      const mat = y === 14 ? MAT_METAL : MAT_STONE;
      stampRing(g, 38, y, 22, r, 6.8, fn, mat);
    }
  }
  // Rich domed vermilion cinnabar ink-paste cushion inside box (y: 9..13)
  for (let y = 9; y <= 13; y += 1) {
    const r = y === 13 ? 5.6 : 6.7;
    stampDisc(g, 38, y, 22, r, (x, yy, z) =>
      (((x + z) % 3 === 0) ? CINNABAR_DARK(x, yy, z) : CINNABAR_PASTE(x, yy, z)),
      MAT_STONE,
    );
  }

  // 4. Removed Porcelain Inkpad Lid resting tilted behind box (center x = 40, z = 9, y: 5..17)
  for (let y = 5; y <= 16; y += 1) {
    const t = (y - 5) / 11;
    const cz = Math.round(10 - t * 2);
    const rx = Math.round(7.5 * Math.sin(t * Math.PI * 0.85 + 0.2));
    for (let dx = -rx; dx <= rx; dx += 1) {
      const fn = Math.abs(dx) >= rx - 1 ? BRASS_RIM : (y % 4 === 0 ? PORCELAIN_CELADON : PORCELAIN_IVORY);
      const mat = Math.abs(dx) >= rx - 1 ? MAT_METAL : MAT_STONE;
      pBox(g, 40 + dx, y, cz - 1, 40 + dx, y, cz + 1, fn, mat);
    }
  }

  return g;
}

function buildTasselChild(lodStep) {
  // Local grid 5 x 11 x 5 crimson silk tassel with brass bead hanging from seal knop
  const g = new VoxelCraftGrid(5, 11, 5, { voxelSizeMeters: VS });
  pBox(g, 2, 7, 2, 2, 10, 2, SILK_CRIMSON, MAT_CLOTH);
  pBox(g, 1, 5, 1, 3, 6, 3, BRASS_RIM, MAT_METAL);
  pBox(g, 1, 0, 1, 3, 4, 3, (x, y, z) =>
    (y === 0 ? COPPER_FORGED(x, y, z) : SILK_CRIMSON(x, y, z)),
    MAT_CLOTH,
  );

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_CLOTH;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'seal_tassel_pendant',
    position: { x: wx(8), y: wy(17), z: wz(20) },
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

  const g = buildTaxSealGrid();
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

  const children = [buildTasselChild(lodStep)];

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
