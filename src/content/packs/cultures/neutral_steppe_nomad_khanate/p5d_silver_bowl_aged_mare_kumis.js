/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p5d_silver_bowl_aged_mare_kumis.js
 * Session 5 Phase 5 (Wave P5F05 / Seat neon03) standalone Culinary V3.2 module:
 * `c3_sk_dish_silver_bowl_aged_mare_kumis` (pack_c3_culture_steppe_nomad_khanate).
 *
 * Sculpted Silver-Mounted Birch-Bowl Aged Milk-Skin Mare Kumis
 * (`银镶桦木碗陈酿奶皮马奶酒` / `Silver-Mounted Birch-Bowl Aged Milk-Skin Mare Kumis`):
 * - Carved wooden serving tray with embossed steppe leather-tooled inlay and
 *   silver corner studs grounded flush at y = 0 across both LOD0 and LOD1
 *   (semantic culinary/tableware materials + `metallic_forged`).
 * - Hammered forged-silver wide-mouth ceremonial kumis bowl with birch-ring
 *   belly accent and twin forged-silver ear handles inlaid with bright steppe
 *   turquoise cabochons (`metallic_forged` + `glazed_ceramic` + semantic culinary/tableware materials).
 * - Creamy-white lightly foaming fermented mare kumis surface topped with
 *   golden milk-skin swirls and bright sea-buckthorn berries
 *   (`translucent_crystal` + semantic culinary/tableware materials).
 * - Accompanied on the tray by a small silver-rimmed dish heaped with steppe
 *   dried milk curds (`aaruul`) and a chased silver spoon with turquoise finial.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_sk_dish_silver_bowl_aged_mare_kumis';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_steppe_nomad_khanate';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '银镶桦木碗陈酿奶皮马奶酒',
  nameEn: 'Silver-Mounted Birch-Bowl Aged Milk-Skin Mare Kumis',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'cool', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 1, style: 'steppe_silver_kumis_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'kumis', 'silver_bowl', 'steppe_nomad_khanate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.09, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.09, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the carved wooden steppe tray with embossed leather-tooled center
 * inlay and silver corner studs grounded strictly flush at gy = 0..2.
 */
function buildTooledLeatherWoodTray(g, pal) {
  const minX = 4;
  const maxX = 59;
  const minZ = 4;
  const maxZ = 41;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dxEdge = Math.min(x - minX, maxX - x);
      const dzEdge = Math.min(z - minZ, maxZ - z);
      if (dxEdge + dzEdge < 5) continue;

      const isOuterRim = dxEdge <= 1 || dzEdge <= 1 || (dxEdge + dzEdge === 5);
      const isInnerWoodFrame = !isOuterRim && (dxEdge <= 3 || dzEdge <= 3);
      const isSilverStud = (dxEdge === 2 && dzEdge === 2) || (dxEdge === 2 && z === 22) || (dzEdge === 2 && x === 31);

      // Grounded flat tray base (gy = 0)
      g.set(x, 0, z, pal.woodDeep(x, 0, z), 'timber_oak');

      // Softened blind-tooled steppe leather inlay vs carved walnut wood frame (gy = 1)
      if (isOuterRim || isInnerWoodFrame) {
        g.set(x, 1, z, pal.woodMain(x, 1, z), 'timber_oak');
      } else {
        const isBorderLine = dxEdge === 4 || dzEdge === 4;
        const cellX = ((x - minX - 4) % 10 + 10) % 10;
        const cellZ = ((z - minZ - 4) % 10 + 10) % 10;
        const distDiamond = Math.abs(cellX - 5) + Math.abs(cellZ - 5);
        const isGentleDiamond = distDiamond === 4;
        const col = isBorderLine
          ? pal.leatherBorder(x, 1, z)
          : (isGentleDiamond ? pal.leatherTooled(x, 1, z) : pal.leatherBase(x, 1, z));
        g.set(x, 1, z, col, 'matte_organic');
      }

      // Raised carved wood rim & hammered silver studs (gy = 2)
      if (isOuterRim) {
        g.set(x, 2, z, pal.woodRim(x, 2, z), 'timber_oak');
      } else if (isSilverStud) {
        g.set(x, 2, z, pal.silverBright(x, 2, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the hammered forged-silver wide-mouth ceremonial kumis bowl with
 * twin turquoise-inlaid silver ear handles, filled with creamy-white foaming
 * fermented mare kumis, golden milk-skin ribbons, and sea-buckthorn berries.
 */
function buildSilverKumisBowl(g, pal) {
  const bx = 24;
  const bz = 21;

  // 1. Wide-mouth footed hammered silver bowl (gy = 2..13)
  for (let y = 2; y <= 13; y += 1) {
    const t = (y - 2) / 11;
    const rOut = y <= 3 ? 8.2 : (8.5 + Math.pow(t, 0.65) * 5.3);
    const rIn = y <= 4 ? 0 : (rOut - 1.6);

    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = bx + dx;
        const gz = bz + dz;

        if (r >= rIn) {
          // Hammered silver dimple texture + warm birchwood belly inlay band at gy = 5..7
          const isBirchBand = y >= 5 && y <= 7 && r >= rOut - 1.15;
          if (isBirchBand) {
            const grain = ((gx * 3 + gz * 5) & 3) === 0;
            g.set(gx, y, gz, grain ? pal.birchGrain(gx, y, gz) : pal.birchBand(gx, y, gz), 'timber_oak');
          } else {
            const dimple = ((gx * 5 + y * 7 + gz * 3) % 5) === 0;
            const col = y >= 12
              ? pal.silverRim(gx, y, gz)
              : (dimple ? pal.silverHammerShadow(gx, y, gz) : pal.silverMain(gx, y, gz));
            g.set(gx, y, gz, col, 'metallic_forged');
          }
        } else if (y >= 5 && y <= 10) {
          // Fermented creamy-white mare kumis body & translucent milky top sheen
          if (y === 10) {
            const foamRing = r >= rIn - 2.1 && ((gx * 3 + gz * 7) % 3 !== 0);
            if (foamRing) {
              g.set(gx, y, gz, pal.kumisFoam(gx, y, gz), 'matte_organic');
            } else {
              const swirl = Math.sin(r * 0.7 + Math.atan2(dz, dx) * 2) > 0.25;
              const col = swirl ? pal.kumisSheen(gx, y, gz) : pal.kumisLiquid(gx, y, gz);
              g.set(gx, y, gz, col, 'translucent_crystal');
            }
          } else {
            g.set(gx, y, gz, pal.kumisDeep(gx, y, gz), 'glazed_ceramic');
          }
        }
      }
    }
  }

  // 2. Twin forged-silver ear handles inlaid with bright turquoise cabochons (-X and +X)
  for (const side of [-1, 1]) {
    for (let y = 9; y <= 12; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const earDepth = y === 12 ? 3 : 2;
        for (let step = 0; step <= earDepth; step += 1) {
          const gx = bx + side * (13 + step);
          const gz = bz + dz;
          // Hollow loop gap on lower middle of handle
          if (y === 10 && Math.abs(dz) <= 1 && step === 1) continue;
          const isTurquoise = y === 12 && Math.abs(dz) <= 1 && (step === 1 || step === 2);
          if (isTurquoise) {
            const tCol = dz === 0 ? pal.turquoiseBright(gx, y, gz) : pal.turquoiseDeep(gx, y, gz);
            g.set(gx, y, gz, tCol, 'glazed_ceramic');
          } else {
            g.set(gx, y, gz, pal.silverBright(gx, y, gz), 'metallic_forged');
          }
        }
      }
    }
  }

  // 3. Rich golden milk-skin (奶皮子) swirl ribbons, micro-foam & sea-buckthorn berries (gy = 11)
  const milkSkinPoints = [
    [-4, -2], [-3, -3], [-2, -3], [-1, -2], [0, -1],
    [1, 0], [2, 1], [3, 2], [4, 2], [3, 3],
    [-4, 2], [-3, 3], [-2, 3], [2, -3], [3, -2],
  ];
  for (const [ox, oz] of milkSkinPoints) {
    const gx = bx + ox;
    const gz = bz + oz;
    const isRichGold = (Math.abs(ox) + Math.abs(oz)) % 2 === 0;
    g.set(gx, 11, gz, isRichGold ? pal.milkSkinGold(gx, 11, gz) : pal.milkSkinCream(gx, 11, gz), 'matte_organic');
  }

  // Tiny floating micro-foam flecks near rim
  const foamSpecks = [
    [-7, -4], [-6, 5], [6, -5], [7, 4], [0, -8], [-1, 8],
  ];
  for (const [ox, oz] of foamSpecks) {
    g.set(bx + ox, 11, bz + oz, pal.kumisFoam(bx + ox, 11, bz + oz), 'matte_organic');
  }

  // Bright amber sea-buckthorn berries (沙棘果粒) floating on the milk-skin
  const berries = [
    [bx - 2, 11, bz - 1],
    [bx + 1, 11, bz + 2],
    [bx + 3, 11, bz - 1],
  ];
  for (const [rx, ry, rz] of berries) {
    g.set(rx, ry, rz, pal.berryAmber(rx, ry, rz), 'matte_organic');
  }
}

/**
 * Sculpts the small silver-rimmed birch snack dish heaped with steppe dried
 * milk curds (奶疙瘩) and the chased forged-silver spoon with turquoise finial.
 */
function buildMilkCurdsDishAndSilverSpoon(g, pal) {
  // 1. Small silver-rimmed birch dish on the right side (sx = 48, sz = 18, gy = 2..5)
  const sx = 48;
  const sz = 18;
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = sx + dx;
      const gz = sz + dz;
      if (r <= 5.4) {
        g.set(gx, 2, gz, pal.woodDeep(gx, 2, gz), 'timber_oak');
      }
      if (r <= 6.2) {
        g.set(gx, 3, gz, pal.birchBand(gx, 3, gz), 'timber_oak');
      }
      if (r >= 5.3 && r <= 6.8) {
        g.set(gx, 4, gz, pal.silverRim(gx, 4, gz), 'metallic_forged');
      }
    }
  }

  // Heaped irregular steppe dried milk curds (奶疙瘩 / aaruul) inside the small dish (gy = 4..7)
  const curds = [
    { cx: sx - 2, cz: sz - 1, w: 2, d: 2, h: 2 },
    { cx: sx + 1, cz: sz - 2, w: 2, d: 2, h: 2 },
    { cx: sx - 1, cz: sz + 2, w: 2, d: 2, h: 2 },
    { cx: sx + 2, cz: sz + 1, w: 2, d: 2, h: 2 },
    { cx: sx, cz: sz, w: 2, d: 2, h: 3 },
  ];
  for (const cd of curds) {
    for (let dy = 0; dy < cd.h; dy += 1) {
      for (let dz = 0; dz < cd.d; dz += 1) {
        for (let dx = 0; dx < cd.w; dx += 1) {
          const gx = cd.cx + dx;
          const gy = 4 + dy;
          const gz = cd.cz + dz;
          const isToastedEdge = dy === cd.h - 1 && ((gx + gz) & 1) === 0;
          const col = isToastedEdge ? pal.curdToasted(gx, gy, gz) : pal.curdIvory(gx, gy, gz);
          g.set(gx, gy, gz, col, 'matte_organic');
        }
      }
    }
  }

  // 2. Chased forged-silver spoon with turquoise finial along the front of the tray (z = 34..37, gy = 2..3)
  const spz = 35;
  // Finial pommel with turquoise cabochon bead (x = 16..18)
  g.set(16, 2, spz, pal.silverBright(16, 2, spz), 'metallic_forged');
  g.set(17, 2, spz, pal.turquoiseBright(17, 2, spz), 'glazed_ceramic');
  g.set(17, 3, spz, pal.turquoiseDeep(17, 3, spz), 'glazed_ceramic');
  g.set(18, 2, spz, pal.silverBright(18, 2, spz), 'metallic_forged');

  // Chased forged-silver handle shaft (x = 19..38)
  for (let x = 19; x <= 38; x += 1) {
    const isChase = x % 4 === 0;
    g.set(x, 2, spz, isChase ? pal.silverHammerShadow(x, 2, spz) : pal.silverMain(x, 2, spz), 'metallic_forged');
    if (x <= 24) {
      g.set(x, 2, spz + 1, pal.silverBright(x, 2, spz + 1), 'metallic_forged');
    }
  }

  // Deep oval silver tasting spoon bowl (x = 39..47, z = spz-2 .. spz+2, gy = 2..3)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const e = Math.hypot(dx / 4.2, dz / 2.5);
      if (e > 1.0) continue;
      const gx = 43 + dx;
      const gz = spz + dz;
      g.set(gx, 2, gz, pal.silverMain(gx, 2, gz), 'metallic_forged');
      if (e >= 0.62) {
        g.set(gx, 3, gz, pal.silverRim(gx, 3, gz), 'metallic_forged');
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
    woodDeep: paint('timber', 0x4a2f1c),
    woodMain: paint('timber', 0x6e482c),
    woodRim: paint('timber', 0x8a5e3b),
    leatherBase: paint('plaster', 0x613c26),
    leatherTooled: paint('plaster', 0x6f472e),
    leatherBorder: paint('plaster', 0x52311e),

    birchBand: paint('timber', 0xc9a36f),
    birchGrain: paint('timber', 0xa67f4d),

    silverHammerShadow: paint('metal', 0x9aa4b0),
    silverMain: paint('metal', 0xc8d0da),
    silverBright: paint('metal', 0xe2e8f0),
    silverRim: paint('metal', 0xf0f4f8),

    turquoiseDeep: paint('glaze', 0x1a8f96),
    turquoiseBright: paint('glaze', 0x3ec6cc),

    kumisDeep: paint('glaze', 0xe6e0d1),
    kumisLiquid: paint('glaze', 0xf5f2e6),
    kumisSheen: paint('glaze', 0xfcfaf2),
    kumisFoam: paint('plaster', 0xffffff),

    milkSkinCream: paint('plaster', 0xf2e3b8),
    milkSkinGold: paint('plaster', 0xe3c378),
    berryAmber: paint('plaster', 0xe6841c),

    curdIvory: paint('plaster', 0xf0e4c8),
    curdToasted: paint('plaster', 0xd6b882),
  };

  // 1. Carved leather-tooled wood tray grounded flush at gy = 0
  buildTooledLeatherWoodTray(g, pal);

  // 2. Hammered forged-silver kumis bowl with turquoise ears, foaming kumis & milk-skin
  buildSilverKumisBowl(g, pal);

  // 3. Silver-rimmed dried milk curds snack dish & chased silver spoon
  buildMilkCurdsDishAndSilverSpoon(g, pal);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.174, y: 0.084, z: 0.114 }),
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
  name: '银镶桦木碗陈酿奶皮马奶酒',
  nameEn: 'Silver-Mounted Birch-Bowl Aged Milk-Skin Mare Kumis',
  lore: '雕花皮纹木托盘上端放草原汗国锤纹锻银宽口碗，双银耳镶嵌绿松石，乳白微沫的陈酿马奶酒面浮着金黄奶皮与沙棘果粒，旁配奶疙瘩小碟与银勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'beverage', 'kumis', 'silver_bowl', 'steppe_nomad_khanate', 'cultures']),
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
    sharedMaterialKeys: Object.freeze(['timber_oak', 'matte_organic', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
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
