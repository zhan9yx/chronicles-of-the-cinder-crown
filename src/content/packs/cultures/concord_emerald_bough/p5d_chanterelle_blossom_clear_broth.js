/**
 * @file src/content/packs/cultures/concord_emerald_bough/p5d_chanterelle_blossom_clear_broth.js
 * Session 5 Phase 5 (Wave P5F02 / Seat neon03) standalone Culinary V3.2 module:
 * `c3_eb_dish_chanterelle_blossom_clear_broth` (pack_c3_culture_concord_emerald_bough).
 *
 * Sculpted White-Jade Lotus Bowl Chanterelle Blossom Dew Broth
 * (`白玉荷叶碗鲜菌百花凝露羹` / `White-Jade Lotus Bowl Chanterelle Blossom Dew Broth`):
 * - Carved natural wood leaf-shaped serving tray grounded flush at y = 0 across
 *   both LOD0 and LOD1 (semantic culinary/tableware materials).
 * - Deep lotus-petal celadon-jade ceramic soup bowl embossed with emerald
 *   branch-and-leaf motifs and silver-trimmed petal lip (`glazed_ceramic` +
 *   `metallic_forged`).
 * - Filled with limpid golden chanterelle-and-blossom clear dew broth
 *   (`translucent_crystal`), floating sculpted golden chanterelle mushrooms,
 *   delicate pale-pink edible blossom petals, and tiny emerald herb leaves.
 * - Accompanied on the wooden leaf tray by a carved wooden soup spoon with
 *   silver inlay and a matching small celadon-jade blossom saucer.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_eb_dish_chanterelle_blossom_clear_broth';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_concord_emerald_bough';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 22;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '白玉荷叶碗鲜菌百花凝露羹',
  nameEn: 'White-Jade Lotus Bowl Chanterelle Blossom Dew Broth',
  category: 'small_prop',
  subCategory: 'culinary_soup',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'jade_lotus_soup_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['soup', 'broth', 'chanterelle', 'emerald_bough', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.10, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.10, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the carved natural-wood leaf-shaped serving tray grounded strictly
 * flush at gy = 0..2 (semantic culinary/tableware materials).
 */
function buildWoodenLeafTray(g, pal) {
  const cx = 32;
  const cz = 24;

  for (let z = 5; z <= 43; z += 1) {
    for (let x = 5; x <= 58; x += 1) {
      const nx = (x - cx) / 25.5;
      // Pointed leaf contour narrowing gently toward +X tip and rounding at -X base
      const leafPinch = nx > 0 ? Math.pow(1 - nx * 0.65, 0.65) : (1 - Math.abs(nx) * 0.22);
      const nz = (z - cz) / Math.max(4.0, 17.5 * leafPinch);
      const e = Math.hypot(nx, nz);
      if (e > 1.0) continue;

      // Grounded flat tray base (gy = 0..1)
      g.set(x, 0, z, pal.trayDeep(x, 0, z), 'timber_oak');
      const isMidrib = Math.abs(z - cz) <= 1 && x >= 10 && x <= 54;
      g.set(x, 1, z, isMidrib ? pal.trayVein(x, 1, z) : pal.trayMain(x, 1, z), 'timber_oak');

      // Raised carved leaf border rim (gy = 2)
      if (e >= 0.88) {
        g.set(x, 2, z, pal.trayRim(x, 2, z), 'timber_oak');
      }
    }
  }

  // Curved carved woody leaf-stem handle extending on -X (x = 2..7, z = 23..26, gy = 0..2)
  for (let x = 2; x <= 7; x += 1) {
    const zOff = x <= 4 ? 1 : 0;
    for (let dz = 0; dz <= 1; dz += 1) {
      g.set(x, 0, 24 + zOff + dz, pal.trayDeep(x, 0, 24 + zOff + dz), 'timber_oak');
      g.set(x, 1, 24 + zOff + dz, pal.trayRim(x, 1, 24 + zOff + dz), 'timber_oak');
      if (x <= 4) {
        g.set(x, 2, 24 + zOff + dz, pal.trayRim(x, 2, 24 + zOff + dz), 'timber_oak');
      }
    }
  }
}

/**
 * Sculpts the deep lotus-petal celadon-jade soup bowl embossed with emerald
 * leaf motifs, filled with crystal-clear golden chanterelle dew broth,
 * floating chanterelle mushrooms, and pale-pink edible blossom petals.
 */
function buildJadeLotusBowlAndBroth(g, pal) {
  const bx = 24;
  const bz = 23;

  // 1. Footed lotus-petal celadon-jade deep soup bowl (gy = 2..14)
  for (let y = 2; y <= 14; y += 1) {
    const t = (y - 2) / 12;
    const baseROut = y <= 3 ? 8.8 : (9.2 + Math.pow(t, 0.72) * 4.4);
    const rIn = y <= 4 ? 0 : (baseROut - 1.7);

    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const petalWave = y >= 9 ? 0.55 * Math.sin(ang * 10) : 0;
        const rOut = baseROut + petalWave;
        if (r > rOut) continue;
        const gx = bx + dx;
        const gz = bz + dz;

        if (r >= rIn) {
          // Embossed emerald branch-and-leaf motif around outer belly (gy = 6..11)
          const leafPattern = y >= 6 && y <= 11 && r >= rOut - 1.1 && Math.abs(Math.sin(ang * 5 + (y - 6) * 0.45)) < 0.24;
          const isSilverCrest = y === 14 && petalWave > 0.28;
          if (isSilverCrest) {
            g.set(gx, y, gz, pal.silverTrim(gx, y, gz), 'metallic_forged');
          } else if (leafPattern) {
            g.set(gx, y, gz, pal.jadeLeafRelief(gx, y, gz), 'glazed_ceramic');
          } else {
            const col = y <= 3
              ? pal.jadeFoot(gx, y, gz)
              : (y >= 13 ? pal.jadeWhiteRim(gx, y, gz) : pal.jadeMain(gx, y, gz));
            g.set(gx, y, gz, col, 'glazed_ceramic');
          }
        } else if (y >= 5 && y <= 11) {
          // Crystal-clear golden chanterelle dew broth (`translucent_crystal`)
          const ripple = Math.sin(r * 0.8 + ang * 3);
          const col = y === 11
            ? (ripple > 0.35 ? pal.brothDewGold(gx, y, gz) : pal.brothClearGold(gx, y, gz))
            : pal.brothDeepAmber(gx, y, gz);
          g.set(gx, y, gz, col, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Floating golden chanterelle mushroom clusters (gy = 11..14)
  const chanterelles = [
    { ox: -4, oz: -3, r: 2.8 },
    { ox: 4, oz: -4, r: 2.5 },
    { ox: -5, oz: 4, r: 2.6 },
    { ox: 3, oz: 5, r: 2.7 },
    { ox: 0, oz: 0, r: 2.4 },
  ];
  for (const ch of chanterelles) {
    const cx = bx + ch.ox;
    const cz = bz + ch.oz;
    // Tender golden stem
    g.set(cx, 11, cz, pal.chantStem(cx, 11, cz), 'matte_organic');
    g.set(cx, 12, cz, pal.chantStem(cx, 12, cz), 'matte_organic');
    // Trumpet-fluted golden apricot cap (gy = 12..13)
    const rInt = Math.ceil(ch.r);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const ruffle = 0.35 * Math.sin(ang * 5);
        if (d > ch.r + ruffle) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const gy = d >= ch.r * 0.55 ? 13 : 12;
        const col = gy === 13 ? pal.chantBright(gx, gy, gz) : pal.chantGold(gx, gy, gz);
        g.set(gx, gy, gz, col, 'matte_organic');
      }
    }
  }

  // 3. Delicate pale-pink edible moon-orchid blossom petals & emerald herb leaves (gy = 12..13)
  const petals = [
    { ox: -1, oz: -6, dx: 1, dz: 0 },
    { ox: 6, oz: 0, dx: 0, dz: 1 },
    { ox: -7, oz: 0, dx: 1, dz: 1 },
    { ox: 0, oz: 7, dx: 1, dz: 0 },
    { ox: 5, oz: -1, dx: -1, dz: 1 },
    { ox: -3, oz: 2, dx: 1, dz: -1 },
  ];
  for (const pt of petals) {
    const px = bx + pt.ox;
    const pz = bz + pt.oz;
    g.set(px, 12, pz, pal.blossomPink(px, 12, pz), 'foliage_herb');
    g.set(px + pt.dx, 12, pz + pt.dz, pal.blossomIvory(px + pt.dx, 12, pz + pt.dz), 'foliage_herb');
    g.set(px, 13, pz + pt.dz, pal.blossomDew(px, 13, pz + pt.dz), 'translucent_crystal');
  }

  const herbs = [
    [bx - 2, 12, bz - 1],
    [bx + 2, 12, bz + 2],
    [bx + 1, 12, bz - 4],
  ];
  for (const [hx, hy, hz] of herbs) {
    g.set(hx, hy, hz, pal.herbEmerald(hx, hy, hz), 'foliage_herb');
    g.set(hx + 1, hy, hz, pal.herbBright(hx + 1, hy, hz), 'foliage_herb');
  }
}

/**
 * Sculpts the carved wooden soup spoon with silver inlay and the small
 * matching celadon-jade blossom saucer resting on the wooden leaf tray.
 */
function buildCarvedSpoonAndCeladonSaucer(g, pal) {
  // 1. Small celadon-jade blossom saucer on the right-rear lobe (sx = 46, sz = 19, gy = 2..5)
  const sx = 46;
  const sz = 19;
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = sx + dx;
      const gz = sz + dz;
      if (r <= 5.2) {
        g.set(gx, 2, gz, pal.jadeFoot(gx, 2, gz), 'glazed_ceramic');
      }
      if (r <= 6.2) {
        g.set(gx, 3, gz, pal.jadeMain(gx, 3, gz), 'glazed_ceramic');
      }
      if (r >= 5.2 && r <= 7.0) {
        g.set(gx, 4, gz, pal.jadeWhiteRim(gx, 4, gz), 'glazed_ceramic');
      }
    }
  }
  // Garnish on the small celadon saucer: two fresh blossom petals & golden chanterelle bud
  g.set(sx - 1, 4, sz, pal.chantBright(sx - 1, 4, sz), 'matte_organic');
  g.set(sx, 4, sz, pal.chantGold(sx, 4, sz), 'matte_organic');
  g.set(sx + 2, 4, sz - 1, pal.blossomPink(sx + 2, 4, sz - 1), 'foliage_herb');
  g.set(sx + 2, 4, sz, pal.blossomIvory(sx + 2, 4, sz), 'foliage_herb');
  g.set(sx, 4, sz + 2, pal.herbEmerald(sx, 4, sz + 2), 'foliage_herb');

  // 2. Carved wooden soup spoon resting along the front-right of the leaf tray (z = 34..37, gy = 2..3)
  const spz = 35;
  // Curved carved wood handle with silver leaf inlay bands (x = 18..38)
  for (let x = 18; x <= 38; x += 1) {
    const isInlay = x === 22 || x === 26;
    const col = isInlay ? pal.silverTrim(x, 2, spz) : pal.spoonWood(x, 2, spz);
    g.set(x, 2, spz, col, isInlay ? 'metallic_forged' : 'matte_organic');
    if (x <= 24) {
      g.set(x, 2, spz + 1, pal.spoonDeep(x, 2, spz + 1), 'timber_oak');
    }
  }
  // Deep carved oval wooden spoon bowl (x = 39..47, z = spz-2 .. spz+2, gy = 2..3)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const e = Math.hypot(dx / 4.2, dz / 2.5);
      if (e > 1.0) continue;
      const gx = 43 + dx;
      const gz = spz + dz;
      g.set(gx, 2, gz, pal.spoonDeep(gx, 2, gz), 'timber_oak');
      if (e >= 0.65) {
        g.set(gx, 3, gz, pal.spoonWood(gx, 3, gz), 'timber_oak');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    trayDeep: paint('timber', 0x6b4b2e),
    trayMain: paint('timber', 0x997046),
    trayVein: paint('timber', 0x805a36),
    trayRim: paint('timber', 0xb38859),

    jadeFoot: paint('glaze', 0x9eb8aa),
    jadeMain: paint('glaze', 0xc9e0d3),
    jadeWhiteRim: paint('glaze', 0xeaf5ee),
    jadeLeafRelief: paint('glaze', 0x4f9169),
    silverTrim: paint('metal', 0xdce6ed),

    brothDeepAmber: paint('glaze', 0xb87a1c),
    brothClearGold: paint('glaze', 0xe0a832),
    brothDewGold: paint('glaze', 0xf7cf63),

    chantStem: paint('plaster', 0xf0d68a),
    chantGold: paint('plaster', 0xe39b24),
    chantBright: paint('plaster', 0xf7be45),

    blossomPink: paint('silk', 0xf5b3c4),
    blossomIvory: paint('silk', 0xfcf2f5),
    blossomDew: paint('glaze', 0xfcd7e2),

    herbEmerald: paint('plaster', 0x388547),
    herbBright: paint('plaster', 0x5eb868),

    spoonDeep: paint('timber', 0x5c3c22),
    spoonWood: paint('timber', 0x875d38),
  };

  // 1. Carved natural-wood leaf-shaped tray grounded flush at gy = 0
  buildWoodenLeafTray(g, pal);

  // 2. Celadon-jade lotus deep soup bowl, clear golden broth, chanterelles & petals
  buildJadeLotusBowlAndBroth(g, pal);

  // 3. Carved wooden soup spoon & matching small celadon-jade saucer
  buildCarvedSpoonAndCeladonSaucer(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.18, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.18, y: 0.09, z: 0.132 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '白玉荷叶碗鲜菌百花凝露羹',
  nameEn: 'White-Jade Lotus Bowl Chanterelle Blossom Dew Broth',
  lore: '原木叶形托盘上坐着翠枝叶纹青白玉釉荷叶深汤碗，澄澈金黄的鸡油菌花瓣清汤中浮着鲜亮鸡油菌朵与淡粉月兰花瓣，旁配银饰雕花木勺与青瓷小碟。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'soup', 'chanterelle', 'emerald_bough', 'cultures']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['timber_oak', 'metallic_forged', 'glazed_ceramic', 'translucent_crystal', 'matte_organic', 'foliage_herb']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
