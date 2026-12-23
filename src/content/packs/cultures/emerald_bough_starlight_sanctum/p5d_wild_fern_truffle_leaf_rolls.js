/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/p5d_wild_fern_truffle_leaf_rolls.js
 * Session 5 Phase 5 (Wave P5F07 / Seat neon02) standalone Culinary V3.2 module:
 * `c4_eb_dish_wild_fern_truffle_leaf_rolls` (pack_c4_culture_emerald_bough_starlight_sanctum).
 *
 * Sculpted Jade Platter of Black-Truffle Fiddlehead Fern Leaf Rolls
 * (`碧玉长盘松露蕨菜嫩叶卷` / `Jade Platter of Black-Truffle Fiddlehead Fern Leaf Rolls`):
 * - Elongated celadon-emerald nephrite jade platter with gold-filigree rim edging
 *   grounded strictly flush at y = 0 (`glazed_ceramic`, `metallic_forged`).
 * - Four neatly arranged emerald broad-leaf rolls tied with golden-chive ribbons,
 *   diagonally sliced at the front to reveal snowy pine-nut white curd cheese,
 *   minced black truffle shavings, toasted pine nuts, and tender fern hearts
 *   (semantic culinary/tableware materials, `translucent_crystal`).
 * - Sculptural spiral-curled fiddlehead fern shoots arched beside the rolls,
 *   paired with a small jade truffle-oil dipping dish and gold-tipped dining picks.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_eb_dish_wild_fern_truffle_leaf_rolls';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_emerald_bough_starlight_sanctum';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 26;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '碧玉长盘松露蕨菜嫩叶卷',
  nameEn: 'Jade Platter of Black-Truffle Fiddlehead Fern Leaf Rolls',
  category: 'small_prop',
  subCategory: 'culinary_entree',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 4, style: 'jade_platter_leaf_rolls' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['jade_platter', 'truffle', 'fiddlehead_fern', 'leaf_rolls', 'emerald_bough', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.08, 0.17]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.08, 0.17]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the elongated emerald-celadon jade platter with recessed foot ring
 * grounded strictly flush at gy = 0 and a gold-filigree raised rim.
 */
function buildJadePlatter(g, pal) {
  const minX = 5;
  const maxX = 56;
  const minZ = 7;
  const maxZ = 34;

  // 1. Foot ring & solid jade platter floor (gy = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 3 : (y === 1 ? 1 : 0);
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerR = 6.5 - inset * 0.6;
        const cornerDist =
          (x < minX + 7 && z < minZ + 7 ? Math.hypot(minX + 7 - x, minZ + 7 - z) : 0) ||
          (x > maxX - 7 && z < minZ + 7 ? Math.hypot(x - (maxX - 7), minZ + 7 - z) : 0) ||
          (x < minX + 7 && z > maxZ - 7 ? Math.hypot(minX + 7 - x, z - (maxZ - 7)) : 0) ||
          (x > maxX - 7 && z > maxZ - 7 ? Math.hypot(x - (maxX - 7), z - (maxZ - 7)) : 0);
        if (cornerDist > cornerR) continue;

        // Natural nephrite jade marble vein pattern
        const vein = Math.sin(x * 0.22 + z * 0.31 + Math.sin(x * 0.08) * 2.0);
        let col;
        if (y === 0) {
          col = pal.jadeDark(x, y, z);
        } else if (vein > 0.72) {
          col = pal.jadeVein(x, y, z);
        } else {
          col = hash3(x, y, z) > 0.6 ? pal.jadeLight(x, y, z) : pal.jadeBase(x, y, z);
        }
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Curved jade lip wall & elven-gold filigree rim edging (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const cornerDist =
          (x < minX + 7 && z < minZ + 7 ? Math.hypot(minX + 7 - x, minZ + 7 - z) : 0) ||
          (x > maxX - 7 && z < minZ + 7 ? Math.hypot(x - (maxX - 7), minZ + 7 - z) : 0) ||
          (x < minX + 7 && z > maxZ - 7 ? Math.hypot(minX + 7 - x, z - (maxZ - 7)) : 0) ||
          (x > maxX - 7 && z > maxZ - 7 ? Math.hypot(x - (maxX - 7), z - (maxZ - 7)) : 0);
        if (cornerDist > 6.5) continue;

        const isOuterEdge = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 5.4;
        const isInnerLip = x === minX + 1 || x === maxX - 1 || z === minZ + 1 || z === maxZ - 1 || cornerDist > 4.4;
        if (!isOuterEdge && !isInnerLip) continue;

        if (y === 4 && isOuterEdge) {
          const isFiligree = ((x + z) & 1) === 0;
          setSafe(g, x, y, z, isFiligree ? pal.goldBright(x, y, z) : pal.goldAged(x, y, z), 'metallic_forged');
        } else if (y === 3 && isOuterEdge) {
          setSafe(g, x, y, z, pal.jadeTranslucent(x, y, z), 'translucent_crystal');
        } else if (y === 3 && isInnerLip) {
          setSafe(g, x, y, z, pal.jadeLight(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Sculpts the four neatly arranged emerald broad-leaf rolls filled with black
 * truffle shavings, snowy pine-nut white cheese, and crisp fern hearts.
 */
function buildTruffleFernLeafRolls(g, pal) {
  const rollCentersX = [13, 22, 31, 40];
  const rollLen = 15; // along Z: z = 13..27
  const zStart = 13;
  const radius = 3.55;

  for (let idx = 0; idx < rollCentersX.length; idx += 1) {
    const cx = rollCentersX[idx];
    const zShift = (idx & 1) === 0 ? 0 : 1; // subtle natural stagger
    const cy = 6.2;

    for (let s = 0; s < rollLen; s += 1) {
      const z = zStart + s + zShift;
      const isFrontCut = s >= rollLen - 2;
      const isBackFold = s <= 1;
      const isChiveTie = s === 7;

      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const x = cx + dx;
          const y = Math.round(cy + dy);
          if (y < 3) continue;
          const r = Math.hypot(dx, dy * 1.08);
          const localR = isBackFold ? radius * 0.86 : radius;
          if (r > localR) continue;

          if (isFrontCut && r < localR - 0.85) {
            // Exposed cross-section: snowy pine-nut white curd cheese, black truffle flecks & pine nuts
            const h = hash3(x, y, z);
            if (Math.hypot(dx, dy) < 1.15) {
              // Tender fiddlehead fern core in center
              setSafe(g, x, y, z, pal.fernBright(x, y, z), 'foliage_herb');
            } else if (h > 0.68 || (dx === -1 && dy === 1) || (dx === 1 && dy === -1)) {
              // Shaved black truffle chunks
              setSafe(g, x, y, z, h > 0.85 ? pal.truffleVein(x, y, z) : pal.truffleBlack(x, y, z), 'matte_organic');
            } else if (h < 0.22) {
              // Toasted golden pine nut
              setSafe(g, x, y, z, pal.pineNut(x, y, z), 'matte_organic');
            } else {
              // Creamy white curd cheese
              setSafe(g, x, y, z, pal.cheeseWhite(x, y, z), 'matte_organic');
            }
          } else if (isChiveTie && r >= localR - 1.1) {
            // Thin tied golden-chive herb ribbon wrapping the waist
            setSafe(g, x, y, z, pal.chiveRibbon(x, y, z), 'foliage_herb');
          } else {
            // Steamed emerald broad-leaf wrapper with subtle leaf veins & oil sheen
            const isLeafVein = Math.abs((s + dx) % 4) === 0;
            const isOilGlaze = dy >= 3 && s >= 4 && s <= 10 && Math.abs(dx) <= 1 && hash3(x, y, z) > 0.55;
            if (isOilGlaze) {
              setSafe(g, x, y, z, pal.oilGlaze(x, y, z), 'translucent_crystal');
            } else {
              const col = isLeafVein
                ? pal.leafVein(x, y, z)
                : (dy < 0 ? pal.leafDark(x, y, z) : pal.leafEmerald(x, y, z));
              setSafe(g, x, y, z, col, 'matte_organic');
            }
          }
        }
      }
    }

    // Small shaved black truffle & pine-nut garnish perched atop each roll waist (gy = 10)
    setSafe(g, cx, 10, zStart + 7 + zShift, pal.truffleBlack(cx, 10, zStart + 7 + zShift), 'matte_organic');
    setSafe(g, cx + 1, 10, zStart + 8 + zShift, pal.pineNut(cx + 1, 10, zStart + 8 + zShift), 'matte_organic');
  }
}

/**
 * Sculpts two spiral-curled tender fiddlehead fern shoots arching on the platter
 * beside the rolls, plus a matching jade truffle-oil dipping dish and dining picks.
 */
function buildFiddleheadFernsAndDippingDish(g, pal) {
  // 1. Two spiral-curled fiddlehead fern fronds (x = 45..52, z = 11..20, gy = 3..11)
  const ferns = [
    { ox: 48, oz: 13, dirZ: 1 },
    { ox: 49, oz: 18, dirZ: -1 },
  ];
  for (const fn of ferns) {
    // Rising tender green stem
    for (let y = 3; y <= 8; y += 1) {
      const sx = fn.ox - Math.round((y - 3) * 0.3);
      const sz = fn.oz;
      setSafe(g, sx, y, sz, y >= 6 ? pal.fernBright(sx, y, sz) : pal.fernStem(sx, y, sz), 'foliage_herb');
      setSafe(g, sx + 1, y, sz, pal.fernStem(sx + 1, y, sz), 'foliage_herb');
    }
    // Spiral fiddlehead coil at the tip (gy = 7..11)
    for (let a = 0; a <= 18; a += 1) {
      const ang = (a / 18) * Math.PI * 2.15;
      const rad = 2.6 - (a / 18) * 1.9;
      const fx = Math.round(fn.ox + Math.cos(ang) * rad);
      const fy = Math.round(9.0 + Math.sin(ang) * rad);
      const fz = fn.oz + (a > 12 ? fn.dirZ : 0);
      const col = a > 12 ? pal.fernTip(fx, fy, fz) : pal.fernBright(fx, fy, fz);
      setSafe(g, fx, fy, fz, col, 'matte_organic');
    }
  }

  // 2. Small matching jade truffle-oil dipping dish (center = (48, z = 26), gy = 3..6)
  const dx0 = 48;
  const dz0 = 26;
  for (let y = 3; y <= 5; y += 1) {
    const rOut = y === 3 ? 3.8 : (y === 4 ? 4.4 : 4.6);
    const rIn = y === 3 ? -1 : rOut - 1.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (r >= rIn) {
          if (y === 5) {
            setSafe(g, x, y, z, pal.goldBright(x, y, z), 'metallic_forged');
          } else {
            setSafe(g, x, y, z, pal.jadeLight(x, y, z), 'glazed_ceramic');
          }
        } else if (y === 4) {
          const isTruffleSpeck = hash3(x, y, z) > 0.78;
          if (isTruffleSpeck) {
            setSafe(g, x, y, z, pal.truffleBlack(x, y, z), 'matte_organic');
          } else {
            setSafe(g, x, y, z, pal.truffleOil(x, y, z), 'translucent_crystal');
          }
        }
      }
    }
  }

  // 3. Pair of gold-tipped carved dining picks resting neatly along front edge (z = 30..31, gy = 3)
  for (let x = 14; x <= 38; x += 1) {
    const isGoldCap = x <= 16;
    setSafe(g, x, 3, 30, isGoldCap ? pal.goldBright(x, 3, 30) : pal.pickWood(x, 3, 30), isGoldCap ? 'metallic_forged' : 'timber_oak');
    setSafe(g, x, 3, 32, isGoldCap ? pal.goldAged(x, 3, 32) : pal.pickWood(x, 3, 32), isGoldCap ? 'metallic_forged' : 'timber_oak');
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
    jadeBase: paint('glaze', 0x3b8c6e),
    jadeLight: paint('glaze', 0x66b896),
    jadeDark: paint('glaze', 0x225945),
    jadeVein: paint('glaze', 0xa8e0c7),
    jadeTranslucent: paint('glaze', 0x7cd4b0),

    goldBright: paint('metal', 0xe6bd53),
    goldAged: paint('metal', 0xb88b2e),

    leafEmerald: paint('plaster', 0x2f7d3a),
    leafDark: paint('plaster', 0x1c4f24),
    leafVein: paint('plaster', 0x54a858),
    chiveRibbon: paint('plaster', 0xb5c94f),

    cheeseWhite: paint('plaster', 0xf7f2e4),
    truffleBlack: paint('timber', 0x1f1917),
    truffleVein: paint('timber', 0x4a3d35),
    pineNut: paint('plaster', 0xe0bd77),

    fernStem: paint('plaster', 0x3a8c38),
    fernBright: paint('plaster', 0x6ec246),
    fernTip: paint('plaster', 0xa6db65),

    oilGlaze: paint('glaze', 0xc4d975),
    truffleOil: paint('glaze', 0xc99224),
    pickWood: paint('timber', 0xc7a777),
  };

  // 1. Elongated celadon-emerald jade platter with gold-filigree rim grounded at gy = 0
  buildJadePlatter(g, pal);

  // 2. Four emerald broad-leaf rolls filled with black truffle, white cheese & pine nuts
  buildTruffleFernLeafRolls(g, pal);

  // 3. Spiral fiddlehead fern shoots, jade truffle-oil dipping dish & gold-tipped picks
  buildFiddleheadFernsAndDippingDish(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.084 }),
  max: Object.freeze({ x: 0.156, y: 0.072, z: 0.084 }),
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
  name: '碧玉长盘松露蕨菜嫩叶卷',
  nameEn: 'Jade Platter of Black-Truffle Fiddlehead Fern Leaf Rolls',
  lore: '青碧玉石镶金边长盘上整齐码放四枚翠绿阔叶卷，斜切口露出黑松露碎、鲜嫩拳头蕨与松仁白酪，旁佐卷曲嫩蕨芽、黑松露油玉碟与金头竹签。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'jade_platter', 'truffle', 'fiddlehead_fern', 'emerald_bough']),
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
    declaredVertices: 20000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'metallic_forged', 'translucent_crystal', 'foliage_herb', 'matte_organic', 'timber_oak']),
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
