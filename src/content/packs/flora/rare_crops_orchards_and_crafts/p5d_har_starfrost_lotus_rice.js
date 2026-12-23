/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_starfrost_lotus_rice.js
 * Session 5 Phase 5 (Wave P5F14 / Seat neon02) standalone Culinary V3.2 module:
 * `c9_har_starfrost_lotus_rice` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Starfrost Rice Lotus-Leaf Parcel (`星霜荷叶饭` / `Starfrost Rice Lotus-Leaf Parcel`):
 * - Round bent-bamboo steamer basket grounded strictly flush at y = 0, with
 *   slatted steam-vent floor, braided dark-rattan binding hoops, and brass seam
 *   rivets (semantic culinary/tableware materials, `metallic_forged`).
 * - Unfolded four-lobe fresh emerald lotus-leaf parcel draping over the steamer
 *   rim with radial leaf veins (semantic culinary/tableware materials).
 * - Plump steamed mound of glistening pearlescent-amber Starfrost crystal rice
 *   (`glazed_ceramic`, `translucent_crystal`) topped with diagonal red cured
 *   sausage slices, shredded golden dried scallops, braised shiitake cubes,
 *   chopped scallions (semantic culinary/tableware materials), and a rising warm steam wisp.
 * - Paired with a glossy white porcelain spoon resting across the steamer rim
 *   (`glazed_ceramic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_starfrost_lotus_rice';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 28;
const GRID_D = 56;

const CX = 28;
const CZ = 28;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '星霜荷叶饭',
  nameEn: 'Starfrost Rice Lotus-Leaf Parcel',
  category: 'small_prop',
  subCategory: 'culinary_entree',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 2, style: 'bamboo_steamer_lotus_rice' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['lotus_rice', 'starfrost_rice', 'bamboo_steamer', 'cured_sausage', 'orchard', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.14, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.14, 0.26]),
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
 * Stamps the round bent-bamboo steamer basket grounded strictly flush at gy = 0,
 * with slatted steam-vent floor, braided rattan binding hoops, and brass rivets.
 */
function buildBambooSteamer(g, pal) {
  const rOut = 19.2;
  const rIn = 17.2;

  // 1. Steamer cylindrical bamboo wall & braided rattan hoops (gy = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    const isHoop = y === 2 || y === 3 || y === 8 || y === 9;
    const localOut = isHoop ? rOut + 0.55 : rOut;
    const span = Math.ceil(localOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > localOut || r < rIn) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);

        // Four hammered brass seam rivets along the braided binding hoops
        const isRivetPos =
          (y === 2 || y === 8) &&
          r >= localOut - 0.9 &&
          Math.abs(Math.sin(ang * 2)) < 0.09;
        if (isRivetPos) {
          setSafe(g, x, y, z, pal.brassRivet(x, y, z), 'metallic_forged');
          continue;
        }

        if (isHoop && r >= rOut - 0.35) {
          const braid = Math.sin(ang * 24 + y * 1.6) > 0;
          const col = braid ? pal.rattanLight(x, y, z) : pal.rattanDark(x, y, z);
          setSafe(g, x, y, z, col, 'woven_wicker');
        } else {
          const isRim = y === 10 || y === 0;
          const col = isRim
            ? pal.bambooDark(x, y, z)
            : (hash3(x >> 1, y, z >> 1) > 0.6 ? pal.bambooLight(x, y, z) : pal.bambooBase(x, y, z));
          setSafe(g, x, y, z, col, 'woven_wicker');
        }
      }
    }
  }

  // 2. Slatted bamboo steam-vent floor inside steamer (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        if (Math.hypot(dx, dz) > 17.3) continue;
        // Leave narrow 1-voxel steam vent slots every 4 voxels on gy = 2
        if (y === 2 && (Math.abs(dz) % 4 === 0) && Math.abs(dx) > 4) continue;
        const x = CX + dx;
        const z = CZ + dz;
        setSafe(g, x, y, z, y === 3 ? pal.bambooBase(x, y, z) : pal.bambooDark(x, y, z), 'woven_wicker');
      }
    }
  }
}

/**
 * Sculpts the unfolded four-lobe fresh emerald lotus-leaf parcel lining the
 * steamer interior and draping gently outward over the four sides of the rim.
 */
function buildUnfoldedLotusLeaf(g, pal) {
  // 1. Lotus leaf bowl liner cradling the rice parcel (gy = 4..11)
  for (let y = 4; y <= 11; y += 1) {
    const rOuter = 16.8;
    const rInner = y <= 5 ? 0 : 12.2 + (y - 6) * 0.65;
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter || r < rInner) continue;
        const ang = Math.atan2(dz, dx);
        const lobeWave = Math.cos(ang * 4); // 4 unfolded lotus leaf lobes along +/-X and +/-Z
        const maxYForAng = 8.2 + lobeWave * 2.8;
        if (y > maxYForAng) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isVein = Math.abs(Math.sin(ang * 8)) < 0.14;
        const col = isVein
          ? pal.lotusVein(x, y, z)
          : (y >= 9 ? pal.lotusBright(x, y, z) : pal.lotusDeep(x, y, z));
        setSafe(g, x, y, z, col, 'foliage_herb');
      }
    }
  }

  // 2. Four folded-back emerald lotus leaf tips draping over the steamer rim (gy = 8..12)
  const lobeDirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
  ];
  for (const [dirX, dirZ] of lobeDirs) {
    for (let s = 15; s <= 21; s += 1) {
      const halfW = s <= 18 ? 6 : (s === 19 ? 5 : (s === 20 ? 3 : 2));
      const yDrape = s <= 17 ? 11 : (s === 18 ? 11 : (s === 19 ? 10 : (s === 20 ? 9 : 8)));
      for (let w = -halfW; w <= halfW; w += 1) {
        const x = CX + dirX * s + (dirZ !== 0 ? w : 0);
        const z = CZ + dirZ * s + (dirX !== 0 ? w : 0);
        const isVein = w === 0 || Math.abs(w) === 3;
        const col = isVein
          ? pal.lotusVein(x, yDrape, z)
          : (s >= 20 ? pal.lotusDeep(x, yDrape, z) : pal.lotusBright(x, yDrape, z));
        setSafe(g, x, yDrape, z, col, 'foliage_herb');
        if (s >= 17 && s <= 19) {
          setSafe(g, x, yDrape + 1, z, pal.lotusBright(x, yDrape + 1, z), 'foliage_herb');
        }
      }
    }
  }
}

/**
 * Sculpts the plump steamed Starfrost crystal glutinous rice mound, red cured
 * sausage slices, golden dried scallop shreds, braised shiitake cubes & scallions.
 */
function buildStarfrostRiceAndToppings(g, pal) {
  // 1. Plump steamed Starfrost crystal glutinous rice mound (gy = 5..14)
  for (let y = 5; y <= 14; y += 1) {
    const t = (y - 5) / 9;
    const rMax = y <= 8 ? 12.6 : 12.6 * Math.sqrt(Math.max(0.06, 1 - Math.pow((y - 8) / 6.8, 2)));
    const span = Math.ceil(rMax) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const grainBump = (hash3(CX + dx, y, CZ + dz) - 0.5) * 0.85;
        if (r + grainBump > rMax) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, y, z);

        if (y >= 10 && h > 0.72) {
          // Luminous crystalline Starfrost rice pearls catching soft frost-celadon light
          setSafe(g, x, y, z, h > 0.88 ? pal.starfrostCrystal(x, y, z) : pal.starfrostPearl(x, y, z), 'translucent_crystal');
        } else {
          // Glossy soy-infused steamed glutinous rice grains
          const col = h > 0.58
            ? pal.ricePearl(x, y, z)
            : (h < 0.25 ? pal.riceSoy(x, y, z) : pal.riceAmber(x, y, z));
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Five diagonal slices of crimson-amber Chinese cured sausage (la chang) (gy = 12..16)
  const sausages = [
    { cx: CX - 5, cy: 13, cz: CZ - 3 },
    { cx: CX - 2, cy: 14, cz: CZ + 4 },
    { cx: CX + 4, cy: 13, cz: CZ - 4 },
    { cx: CX + 1, cy: 15, cz: CZ - 1 },
    { cx: CX - 4, cy: 13, cz: CZ + 2 },
  ];
  for (const sg of sausages) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx / 2.2, dz / 1.7) > 1.0) continue;
        const x = sg.cx + dx;
        const z = sg.cz + dz;
        const y = sg.cy;
        const isFatSpeck = (dx === 0 && dz === 0) || (dx === 1 && dz === -1);
        const col = isFatSpeck ? pal.sausageFat(x, y, z) : pal.sausageRed(x, y, z);
        setSafe(g, x, y, z, col, 'matte_organic');
        setSafe(g, x, y + 1, z, isFatSpeck ? pal.sausageFat(x, y + 1, z) : pal.sausageBright(x, y + 1, z), 'matte_organic');
      }
    }
  }

  // 3. Shredded golden dried scallops (gan bei) & diced braised shiitake mushrooms (gy = 13..16)
  const mushrooms = [
    [CX + 5, 13, CZ + 2], [CX - 6, 12, CZ - 1], [CX + 2, 14, CZ + 5], [CX - 1, 14, CZ - 6],
  ];
  for (const [mx, my, mz] of mushrooms) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        setSafe(g, mx + dx, my, mz + dz, pal.shiitakeCap(mx + dx, my, mz + dz), 'matte_organic');
        if (Math.abs(dx) + Math.abs(dz) <= 1) {
          setSafe(g, mx + dx, my + 1, mz + dz, pal.shiitakeDark(mx + dx, my + 1, mz + dz), 'matte_organic');
        }
      }
    }
  }

  // Golden dried scallop strands & chopped bright emerald scallions on top mound
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      if (Math.hypot(dx, dz) > 6.2) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const h = hash3(x * 3, 15, z * 3);
      if (h > 0.89) {
        setSafe(g, x, 15, z, pal.scallopGold(x, 15, z), 'matte_organic');
      } else if (h < 0.08) {
        setSafe(g, x, 15, z, pal.scallionGreen(x, 15, z), 'foliage_herb');
      }
    }
  }

  // 4. Delicate warm translucent lotus steam wisp rising above the parcel (gy = 17..23)
  const steamPts = [
    [0, 17, 0], [1, 18, 0], [1, 19, -1], [0, 20, -1], [-1, 21, 0], [-1, 22, 1], [0, 23, 1],
    [-2, 18, 2], [-2, 19, 1], [-1, 20, 1],
  ];
  for (const [dx, y, dz] of steamPts) {
    setSafe(g, CX + dx, y, CZ + dz, pal.steamWisp(CX + dx, y, CZ + dz), 'translucent_crystal');
  }
}

/**
 * Sculpts a glossy white porcelain spoon tucked into the rice mound with its
 * handle resting gracefully over the front-right bamboo steamer rim.
 */
function buildPorcelainSpoon(g, pal) {
  // Spoon bowl nestled at (CX + 8, CZ + 6, gy = 11..12)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 2.3) continue;
      const x = CX + 8 + dx;
      const z = CZ + 6 + dz;
      const y = r > 1.3 ? 12 : 11;
      setSafe(g, x, y, z, pal.porcelainWhite(x, y, z), 'glazed_ceramic');
    }
  }
  // Curved white porcelain handle extending out over the rim (+X, +Z, gy = 12..17)
  for (let s = 0; s <= 11; s += 1) {
    const sx = CX + 10 + Math.round(s * 0.78);
    const sy = 12 + Math.round(s * 0.45);
    const sz = CZ + 7 + Math.round(s * 0.52);
    setSafe(g, sx, sy, sz, pal.porcelainWhite(sx, sy, sz), 'glazed_ceramic');
    setSafe(g, sx, sy, sz + 1, pal.porcelainShade(sx, sy, sz + 1), 'glazed_ceramic');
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
    bambooBase: paint('timber', 0xb88f4c),
    bambooLight: paint('plaster', 0xd9b875),
    bambooDark: paint('timber', 0x7d5d2b),
    rattanLight: paint('timber', 0x8a5d2e),
    rattanDark: paint('timber', 0x4f3216),
    brassRivet: paint('metal', 0xdeb147),

    lotusBright: paint('plaster', 0x2e7d3c),
    lotusDeep: paint('plaster', 0x1a4f25),
    lotusVein: paint('plaster', 0x5ca85a),

    ricePearl: paint('glaze', 0xf0e6cf),
    riceAmber: paint('glaze', 0xd6bc8b),
    riceSoy: paint('glaze', 0xad8855),
    starfrostPearl: paint('glaze', 0xe6f7fa),
    starfrostCrystal: paint('glaze', 0xbfe8f2),

    sausageRed: paint('plaster', 0x9e211b),
    sausageBright: paint('plaster', 0xc9382a),
    sausageFat: paint('plaster', 0xf5e8d3),
    shiitakeCap: paint('timber', 0x4f301e),
    shiitakeDark: paint('timber', 0x2b170c),
    scallopGold: paint('plaster', 0xebb946),
    scallionGreen: paint('plaster', 0x4ca83e),

    porcelainWhite: paint('glaze', 0xf7f7f2),
    porcelainShade: paint('glaze', 0xd9dfd9),
    steamWisp: paint('glaze', 0xeef6fa),
  };

  // 1. Round bent-bamboo steamer basket grounded flush at gy = 0
  buildBambooSteamer(g, pal);

  // 2. Unfolded four-lobe fresh emerald lotus-leaf parcel draping over rim
  buildUnfoldedLotusLeaf(g, pal);

  // 3. Glistening Starfrost crystal rice mound with cured sausage, scallop & shiitake
  buildStarfrostRiceAndToppings(g, pal);

  // 4. Glossy white porcelain spoon resting across the steamer rim
  buildPorcelainSpoon(g, pal);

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
  min: Object.freeze({ x: -0.129, y: 0, z: -0.129 }),
  max: Object.freeze({ x: 0.129, y: 0.144, z: 0.129 }),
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
  name: '星霜荷叶饭',
  nameEn: 'Starfrost Rice Lotus-Leaf Parcel',
  lore: '圆竹编藤蒸笼内铺展四瓣翠绿鲜荷叶，盛满油润晶亮的星霜晶米，佐切片红腊肠、金丝干贝、焖香菇丁与葱花，配白瓷小勺热气蒸腾。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'lotus_rice', 'starfrost_rice', 'bamboo_steamer', 'orchard']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'matte_organic', 'woven_wicker', 'foliage_herb', 'translucent_crystal', 'glazed_ceramic']),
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
