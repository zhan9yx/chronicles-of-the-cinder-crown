/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_osmanthus_aged_rice_brew.js
 * Session 5 Phase 5 (Wave P5F13 / Seat neon02) standalone Culinary V3.2 module:
 * `c9_har_osmanthus_aged_rice_brew` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Golden Osmanthus Aged Rice Brew (`金桂陈米露` / `Golden Osmanthus Aged Rice Brew`):
 * - Carved blackwood serving tray with aged-brass corner brackets grounded strictly
 *   flush at y = 0 (semantic culinary/tableware materials, `metallic_forged`).
 * - Ice-crackle celadon porcelain wine urn (jiuweng) with twin bronze shoulder lug
 *   rings (`glazed_ceramic`, `metallic_forged`), draped at the neck with a sculpted
 *   unbleached linen collar tied in a crimson silk cord and front knot (semantic culinary/tableware materials),
 *   topped with a celadon dome cap.
 * - Two matching flared celadon porcelain wine cups filled with creamy pale-amber
 *   aged glutinous rice brew (`glazed_ceramic`) dotted with floating golden osmanthus
 *   petals (semantic culinary/tableware materials).
 * - Garnished on the blackwood tray with a freshly broken woody branch of glossy
 *   dark-green leaves and dense clusters of golden osmanthus blossoms (semantic culinary/tableware materials).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_osmanthus_aged_rice_brew';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 38;
const GRID_D = 44;

const URN_X = 20;
const URN_Z = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '金桂陈米露',
  nameEn: 'Golden Osmanthus Aged Rice Brew',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.060 }),
  serving: Object.freeze({ portions: 2, style: 'celadon_urn_osmanthus_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['osmanthus', 'rice_brew', 'celadon_urn', 'wine_cups', 'orchard', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.21, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.21, 0.20]),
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
 * Stamps the carved blackwood serving tray grounded strictly flush at gy = 0,
 * reinforced at all four corners with aged-brass L-brackets.
 */
function buildCarvedBlackwoodTray(g, pal) {
  const minX = 5;
  const maxX = 56;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 4 && z < minZ + 4 ? Math.hypot(minX + 4 - x, minZ + 4 - z) : 0) ||
          (x > maxX - 4 && z < minZ + 4 ? Math.hypot(x - (maxX - 4), minZ + 4 - z) : 0) ||
          (x < minX + 4 && z > maxZ - 4 ? Math.hypot(minX + 4 - x, z - (maxZ - 4)) : 0) ||
          (x > maxX - 4 && z > maxZ - 4 ? Math.hypot(x - (maxX - 4), z - (maxZ - 4)) : 0);
        if (cornerDist > 4.2 - inset * 0.4) continue;

        const isBrassCorner =
          y >= 1 &&
          ((x <= minX + 3 || x >= maxX - 3) && (z <= minZ + 3 || z >= maxZ - 3)) &&
          (x === minX || x === maxX || z === minZ || z === maxZ || (y === 2 && (x === minX + 1 || x === maxX - 1 || z === minZ + 1 || z === maxZ - 1)));
        if (isBrassCorner) {
          setSafe(g, x, y, z, y === 2 ? pal.brassBright(x, y, z) : pal.brassAged(x, y, z), 'metallic_forged');
          continue;
        }

        const isCarvedChannel =
          y === 2 &&
          (((x === minX + 2 || x === maxX - 2) && z >= minZ + 3 && z <= maxZ - 3) ||
           ((z === minZ + 2 || z === maxZ - 2) && x >= minX + 3 && x <= maxX - 3));
        const isEdge = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 3.5;
        const col = y === 0 || isEdge || isCarvedChannel
          ? pal.ebonyDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.65 ? pal.ebonySheen(x, y, z) : pal.ebonyBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_organic');
      }
    }
  }
}

/**
 * Outer radius profile of the ice-crackle celadon wine urn (gy = 3..29).
 */
function urnRadiusAt(y) {
  if (y === 3) return 6.4; // exposed clay foot
  if (y === 4) return 6.8;
  if (y <= 18) {
    const t = (y - 4) / 14;
    return 6.8 + Math.sin(t * Math.PI * 0.62) * 3.1; // plump shoulder ~9.9
  }
  if (y <= 25) {
    const t = (y - 18) / 7;
    return 9.9 - t * 4.7; // graceful taper into neck ~5.2
  }
  return 5.2 + (y - 25) * 0.35; // flared jar mouth (y = 26..29)
}

/**
 * Sculpts the ice-crackle celadon wine urn with twin bronze shoulder lug rings,
 * sculpted unbleached linen neck collar, crimson silk cord tie & celadon lid.
 */
function buildCeladonWineUrn(g, pal) {
  // 1. Stoneware foot & ice-crackle celadon glazed body (gy = 3..29)
  for (let y = 3; y <= 29; y += 1) {
    const rOut = urnRadiusAt(y);
    const rIn = y <= 5 ? -1 : Math.max(0, rOut - 1.7);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = URN_X + dx;
        const z = URN_Z + dz;

        if (r >= rIn) {
          if (y === 3) {
            setSafe(g, x, y, z, pal.footClay(x, y, z), 'ceramic_stoneware');
            continue;
          }
          // Sculpted linen seal collar & crimson silk cord around neck (gy = 24..28)
          if (y >= 24 && y <= 27 && r >= rOut - 0.95) {
            if (y === 26) {
              setSafe(g, x, y, z, pal.crimsonCord(x, y, z), 'cloth_velvet');
            } else {
              const fold = Math.sin(Math.atan2(dz, dx) * 9) > 0;
              setSafe(g, x, y, z, fold ? pal.linenLight(x, y, z) : pal.linenBase(x, y, z), 'cloth_linen');
            }
            continue;
          }
          // Ice-crackle celadon glaze with subtle golden-brown crackle crazing lines
          const ang = Math.atan2(dz, dx);
          const crackle = Math.abs(Math.sin(y * 0.85 + Math.cos(ang * 4) * 2.2) + Math.cos(ang * 6 + y * 0.4));
          const isCrackleLine = crackle < 0.13 && y >= 6 && y <= 23;
          let col;
          if (y === 29) {
            col = pal.celadonRim(x, y, z);
          } else if (isCrackleLine) {
            col = pal.celadonCrackle(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.62 ? pal.celadonLight(x, y, z) : pal.celadonBase(x, y, z);
          }
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        } else if (y <= 25) {
          setSafe(g, x, y, z, pal.brewAmber(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Front crimson silk cord bow knot & hanging twin tassel tails on +Z neck (gy = 20..26)
  const kz = URN_Z + Math.round(urnRadiusAt(26)) + 1;
  setSafe(g, URN_X, 26, kz, pal.crimsonBright(URN_X, 26, kz), 'cloth_velvet');
  setSafe(g, URN_X - 1, 26, kz, pal.crimsonCord(URN_X - 1, 26, kz), 'cloth_velvet');
  setSafe(g, URN_X + 1, 26, kz, pal.crimsonCord(URN_X + 1, 26, kz), 'cloth_velvet');
  for (let y = 21; y <= 25; y += 1) {
    const zTail = URN_Z + Math.round(urnRadiusAt(y)) + 1;
    setSafe(g, URN_X - 1, y, zTail, pal.crimsonBright(URN_X - 1, y, zTail), 'cloth_velvet');
    if (y >= 22) {
      setSafe(g, URN_X + 1, y, zTail, pal.crimsonCord(URN_X + 1, y, zTail), 'cloth_velvet');
    }
  }

  // 2. Twin cast-bronze shoulder lug rings on -X and +X shoulders (gy = 18..22)
  for (const side of [-1, 1]) {
    const lx = URN_X + side * 10;
    for (let y = 18; y <= 22; y += 1) {
      const ext = (y === 18 || y === 22) ? 0 : side;
      setSafe(g, lx + ext, y, URN_Z, y === 22 ? pal.brassBright(lx + ext, y, URN_Z) : pal.brassAged(lx + ext, y, URN_Z), 'metallic_forged');
      setSafe(g, lx + ext, y, URN_Z + 1, pal.brassAged(lx + ext, y, URN_Z + 1), 'metallic_forged');
    }
  }

  // 3. Fitted celadon dome cap & lotus-bud knob (gy = 30..34)
  for (let y = 30; y <= 34; y += 1) {
    const rCap = y === 30 ? 5.6 : (y === 31 ? 4.8 : (y === 32 ? 3.2 : (y === 33 ? 1.4 : 0.9)));
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (Math.hypot(dx, dz) > rCap) continue;
        const x = URN_X + dx;
        const z = URN_Z + dz;
        const col = y >= 33
          ? pal.celadonRim(x, y, z)
          : (y === 30 ? pal.celadonGroove(x, y, z) : pal.celadonLight(x, y, z));
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts a matching flared celadon porcelain wine cup filled with creamy
 * pale-amber aged rice brew and floating golden osmanthus blossom petals.
 */
function buildCeladonWineCup(g, pal, cx, cz) {
  const brewTopY = 9;

  for (let y = 3; y <= 11; y += 1) {
    const t = (y - 3) / 8;
    const rOut = y === 3 ? 3.2 : 3.4 + Math.sin(t * Math.PI * 0.58) * 2.5; // flares to ~5.9
    const rIn = y <= 4 ? -1 : Math.max(0, rOut - 1.25);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (r >= rIn) {
          if (y === 3) {
            setSafe(g, x, y, z, pal.footClay(x, y, z), 'ceramic_stoneware');
          } else {
            const col = y === 11
              ? pal.celadonRim(x, y, z)
              : (y <= 5 ? pal.celadonGroove(x, y, z) : pal.celadonLight(x, y, z));
            setSafe(g, x, y, z, col, 'glazed_ceramic');
          }
        } else if (y <= brewTopY) {
          if (y === brewTopY) {
            const h = hash3(x, y, z);
            if (h > 0.78 && r < rIn - 0.6) {
              // Delicate golden osmanthus blossom petals floating on rice brew
              setSafe(g, x, y, z, h > 0.9 ? pal.osmanthusBright(x, y, z) : pal.osmanthusGold(x, y, z), 'matte_organic');
            } else {
              // Creamy pale-amber aged glutinous rice brew
              const col = h > 0.55 ? pal.brewCream(x, y, z) : pal.brewAmber(x, y, z);
              setSafe(g, x, y, z, col, 'glazed_ceramic');
            }
          } else {
            setSafe(g, x, y, z, pal.brewAmber(x, y, z), 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Sculpts a freshly broken woody branch of glossy dark-green osmanthus leaves
 * and dense fragrant clusters of golden osmanthus flowers resting on the tray.
 */
function buildOsmanthusBranch(g, pal) {
  // Woody twig curving from (30, 32) toward (42, 23) (gy = 3..6)
  for (let s = 0; s <= 13; s += 1) {
    const tx = 29 + s;
    const tz = 32 - Math.round(s * 0.55);
    const ty = 3 + (s >= 6 && s <= 11 ? 1 : 0);
    setSafe(g, tx, ty, tz, pal.twigBark(tx, ty, tz), 'timber_oak');
  }

  // Four glossy dark-green osmanthus leaves fanning from twig (gy = 3..5)
  const leaves = [
    { ox: 32, oz: 29, dxDir: -1, dzDir: -1 },
    { ox: 35, oz: 31, dxDir: 1, dzDir: 1 },
    { ox: 38, oz: 25, dxDir: -1, dzDir: -1 },
    { ox: 41, oz: 27, dxDir: 1, dzDir: 1 },
  ];
  for (const lf of leaves) {
    for (let s = 0; s <= 3; s += 1) {
      const lx = lf.ox + s * lf.dxDir;
      const lz = lf.oz + s * lf.dzDir;
      const ly = s >= 2 ? 4 : 3;
      setSafe(g, lx, ly, lz, pal.leafDark(lx, ly, lz), 'foliage_herb');
      setSafe(g, lx + lf.dxDir, ly, lz, pal.leafBright(lx + lf.dxDir, ly, lz), 'foliage_herb');
    }
  }

  // Three dense fragrant clusters of miniature golden osmanthus florets (gy = 4..7)
  const clusters = [
    [33, 4, 30],
    [37, 5, 28],
    [40, 5, 25],
  ];
  for (const [fx, fy, fz] of clusters) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx, dy * 1.1, dz);
          if (d > 2.15) continue;
          const x = fx + dx;
          const y = fy + dy;
          const z = fz + dz;
          const h = hash3(x, y, z);
          if (h < 0.22 && d > 1.2) continue;
          const col = h > 0.65
            ? pal.osmanthusBright(x, y, z)
            : (h < 0.32 ? pal.osmanthusAmber(x, y, z) : pal.osmanthusGold(x, y, z));
          setSafe(g, x, y, z, col, 'matte_organic');
        }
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
    ebonyBase: paint('timber', 0x2b1f1c),
    ebonySheen: paint('timber', 0x45322c),
    ebonyDark: paint('timber', 0x17100e),
    brassBright: paint('metal', 0xdeb147),
    brassAged: paint('metal', 0x9e7526),

    footClay: paint('plaster', 0xb39f86),
    celadonBase: paint('glaze', 0x7cb0a1),
    celadonLight: paint('glaze', 0xaed9cc),
    celadonGroove: paint('glaze', 0x4c7d70),
    celadonCrackle: paint('glaze', 0x6e5e46),
    celadonRim: paint('glaze', 0xc9b48d),

    linenBase: paint('plaster', 0xe3d6bd),
    linenLight: paint('plaster', 0xf5ecd9),
    crimsonCord: paint('plaster', 0x9e1b1b),
    crimsonBright: paint('plaster', 0xc92a2a),

    brewCream: paint('glaze', 0xf7edd2),
    brewAmber: paint('glaze', 0xe6cf93),

    twigBark: paint('timber', 0x4d331d),
    leafDark: paint('plaster', 0x245930),
    leafBright: paint('plaster', 0x3d8247),
    osmanthusGold: paint('plaster', 0xf0ae24),
    osmanthusBright: paint('plaster', 0xffd54a),
    osmanthusAmber: paint('plaster', 0xd47e15),
  };

  // 1. Carved blackwood serving tray grounded flush at gy = 0
  buildCarvedBlackwoodTray(g, pal);

  // 2. Ice-crackle celadon wine urn with bronze lugs, linen collar & crimson cord
  buildCeladonWineUrn(g, pal);

  // 3. Two matching celadon wine cups filled with aged rice brew & golden osmanthus
  buildCeladonWineCup(g, pal, 45, 15);
  buildCeladonWineCup(g, pal, 48, 29);

  // 4. Fresh broken branch of golden osmanthus blossoms & dark-green leaves
  buildOsmanthusBranch(g, pal);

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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.156, y: 0.21, z: 0.096 }),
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
  name: '金桂陈米露',
  nameEn: 'Golden Osmanthus Aged Rice Brew',
  lore: '雕花黑木镶铜角托盘上坐着冰裂纹青瓷小酒瓮，配双铜提耳、素布领口与红绳流苏结，旁置两只青瓷小酒盏盛满乳白微黄陈米露与金桂花瓣，折枝金桂点缀盘畔。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'osmanthus', 'rice_brew', 'celadon_urn', 'orchard']),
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
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'matte_organic', 'ceramic_stoneware', 'cloth_velvet', 'cloth_linen', 'glazed_ceramic', 'timber_oak', 'foliage_herb']),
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
