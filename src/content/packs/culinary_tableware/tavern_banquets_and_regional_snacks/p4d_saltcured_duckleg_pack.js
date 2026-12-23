/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_saltcured_duckleg_pack.js
 * Session 5 Phase 4 (Wave P4F17 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_saltcured_duckleg_pack` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Salt-Cured Duck Leg Pack (`盐渍腊鸭腿包` / `Salt-Cured Duck Leg Pack`):
 * - Rustic pale-birch serving board with natural bark edges and carved grip tab
 *   resting strictly flush at y = 0 (semantic culinary/tableware materials).
 * - Folded unbleached linen and warm oiled-paper provision bundle cradling two
 *   plump amber-mahogany salt-cured duck legs with glossy rendered lacquer sheen
 *   (`translucent_crystal`), protruding pale knuckle bone ends, sparkling coarse
 *   sea-salt crystals (`glazed_ceramic`), star anise pod, and olive bay leaf
 *   tucked beneath crossed hemp twine.
 * - Accompanied by a small glazed stoneware dipping dish (`glazed_ceramic`)
 *   filled with glistening ruby-amber chili-vinegar oil (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_saltcured_duckleg_pack';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 22;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '盐渍腊鸭腿包',
  nameEn: 'Salt-Cured Duck Leg Pack',
  category: 'small_prop',
  subCategory: 'culinary_cured_meat',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'oiled_paper_provision_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['duck', 'cured_meat', 'provision', 'snack', 'banquet', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.08, 0.23]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.08, 0.23]),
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
 * Stamps the rustic birch serving board grounded strictly flush at gy = 0
 * (bounds.min.y === 0 across both LOD0 and LOD1).
 */
function buildBirchServingBoard(g, pal, isLod1) {
  const minX = 7;
  const maxX = 52;
  const minZ = 5;
  const maxZ = 38;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 3 && z < minZ + 3 ? Math.hypot(minX + 3 - x, minZ + 3 - z) : 0) ||
          (x > maxX - 3 && z < minZ + 3 ? Math.hypot(x - (maxX - 3), minZ + 3 - z) : 0) ||
          (x < minX + 3 && z > maxZ - 3 ? Math.hypot(minX + 3 - x, z - (maxZ - 3)) : 0) ||
          (x > maxX - 3 && z > maxZ - 3 ? Math.hypot(x - (maxX - 3), z - (maxZ - 3)) : 0);
        if (cornerDist > 3.1 - inset * 0.5) continue;

        const isOuterEdge = x === minX || x === maxX || z === minZ || z === maxZ;
        const isGrain = !isLod1 && y === 2 && ((z === 16 || z === 27) || hash3(x >> 2, 2, z) > 0.91);
        const col = isOuterEdge
          ? pal.birchBark(x, y, z)
          : (isGrain ? pal.birchGrain(x, y, z) : pal.birchLight(x, y, z));
        setSafe(g, x, y, z, col, 'matte_organic');
      }
    }
  }

  // Carved birch handle tab on the left (-X) side (gy = 1..2)
  for (let y = 1; y <= 2; y += 1) {
    for (let z = 17; z <= 26; z += 1) {
      for (let x = 2; x <= 7; x += 1) {
        if (x === 2 && (z === 17 || z === 26)) continue;
        if (x >= 4 && x <= 5 && z >= 21 && z <= 22) continue;
        const isRim = x === 2 || z === 17 || z === 26;
        setSafe(g, x, y, z, isRim ? pal.birchBark(x, y, z) : pal.birchLight(x, y, z), 'timber_oak');
      }
    }
  }
}

/**
 * Sculpts the folded linen cloth & oiled-paper provision wrap cradling the duck legs.
 */
function buildProvisionBundleWrap(g, pal, isLod1) {
  // Outer natural linen cloth layer (gy = 3)
  for (let z = 7; z <= 36; z += 1) {
    for (let x = 9; x <= 39; x += 1) {
      if ((x === 9 || x === 39) && (z < 10 || z > 33)) continue;
      const isBorder = x <= 10 || x >= 38 || z <= 8 || z >= 35;
      const col = isBorder ? pal.linenHem(x, 3, z) : pal.linenCloth(x, 3, z);
      setSafe(g, x, 3, z, col, 'matte_organic');
    }
  }

  // Inner warm oiled parchment sheet (gy = 4) with upturned folded collar flaps (gy = 5..6)
  for (let z = 9; z <= 34; z += 1) {
    for (let x = 11; x <= 37; x += 1) {
      const onRim = x === 11 || z === 9 || z === 34;
      const isCrease = !isLod1 && (Math.abs((x - 12) - (z - 10)) <= 1 || z === 21);
      const col = isCrease ? pal.paperCrease(x, 4, z) : pal.oiledPaper(x, 4, z);
      setSafe(g, x, 4, z, col, 'matte_organic');

      // Upturned provision bundle wrap lips along rear/front/left sides
      if (onRim && x <= 32) {
        setSafe(g, x, 5, z, pal.oiledPaper(x, 5, z), 'parchment_aged');
        if (!isLod1 && (x === 11 || (x >= 13 && x <= 29)) && (z === 9 || z === 34)) {
          setSafe(g, x, 6, z, pal.paperCrease(x, 6, z), 'parchment_aged');
        }
      }
    }
  }
}

/**
 * Sculpts a single glossy amber-mahogany salt-cured duck leg with plump thigh,
 * tapering shank, protruding pale knuckle bone end, and coarse sea-salt crystals.
 */
function buildCuredDuckLeg(g, pal, centerZ, xShift, isLod1) {
  // 1. Plump cured duck thigh & drumstick meat (x = 13..28 + xShift, gy = 5..10)
  for (let x = 13; x <= 29; x += 1) {
    const t = (x - 13) / 16; // 0 = plump thigh end, 1 = tapered ankle shank
    const rx = t < 0.45 ? 3.8 + Math.sin((t / 0.45) * Math.PI) * 0.9 : 3.8 * (1 - (t - 0.45) / 0.65) + 1.0;
    const ry = t < 0.45 ? 2.8 + Math.sin((t / 0.45) * Math.PI) * 0.5 : 2.8 * (1 - (t - 0.45) / 0.65) + 0.8;
    const baseY = 7.4 - (t > 0.6 ? (t - 0.6) * 1.4 : 0);

    for (let dy = -3; dy <= 4; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dz / rx, dy / ry);
        if (d > 1.0) continue;
        const wx = x + xShift;
        const wy = Math.max(5, Math.round(baseY + dy));
        const wz = centerZ + dz;
        const h = hash3(wx, wy, wz);

        const isTopSkin = dy >= ry - 1.05;
        // Coarse sea-salt crystals clinging to upper skin
        if (isTopSkin && h > 0.88) {
          setSafe(g, wx, wy, wz, pal.seaSalt(wx, wy, wz), 'glazed_ceramic');
        } else if (isTopSkin && h > 0.48) {
          // Glossy cured amber-mahogany rendered-fat lacquer sheen
          setSafe(g, wx, wy, wz, pal.duckGlaze(wx, wy, wz), 'translucent_crystal');
        } else {
          const col = h > 0.6
            ? pal.duckAmber(wx, wy, wz)
            : (h < 0.25 ? pal.duckDeep(wx, wy, wz) : pal.duckMahogany(wx, wy, wz));
          setSafe(g, wx, wy, wz, col, 'matte_organic');
        }
      }
    }
  }

  // 2. Protruding pale knuckle bone end (x = 30..35 + xShift, gy = 6..8)
  for (let x = 30; x <= 35; x += 1) {
    const wx = x + xShift;
    const isKnuckle = x >= 34;
    const r = isKnuckle ? 1.5 : 1.0;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dy, dz) > r) continue;
        if (isKnuckle && dz === 0 && dy === 0) continue;
        const wy = 7 + dy;
        const wz = centerZ + dz;
        const col = isKnuckle ? pal.boneTip(wx, wy, wz) : pal.boneShaft(wx, wy, wz);
        setSafe(g, wx, wy, wz, col, 'matte_organic');
      }
    }
  }

  // Subtle score lines / peppercorn specks on top in LOD0
  if (!isLod1) {
    for (let sx = 16; sx <= 22; sx += 3) {
      setSafe(g, sx + xShift, 10, centerZ - 1, pal.duckDeep(sx, 10, centerZ - 1), 'matte_organic');
      setSafe(g, sx + xShift, 10, centerZ + 1, pal.seaSalt(sx, 10, centerZ + 1), 'glazed_ceramic');
    }
  }
}

/**
 * Tucks a dark star anise pod, olive-sage bay leaf, and crossed hemp twine
 * across the cured duck legs and provision wrap.
 */
function buildAromaticsAndTwine(g, pal, isLod1) {
  // 1. Olive-sage dried bay leaf nestled between the two legs (x = 14..21, z = 20..23, gy = 9..10)
  for (let x = 14; x <= 21; x += 1) {
    const span = x <= 15 || x >= 20 ? 0 : 1;
    for (let dz = -span; dz <= span; dz += 1) {
      const z = 21 + dz;
      const isVein = dz === 0;
      setSafe(g, x, 9, z, isVein ? pal.bayVein(x, 9, z) : pal.bayLeaf(x, 9, z), 'foliage_herb');
    }
  }

  // 2. Dark star anise pod sitting beside the bay leaf (center at x = 25, z = 21, gy = 9..10)
  const ax = 25;
  const az = 21;
  setSafe(g, ax, 10, az, pal.aniseCenter(ax, 10, az), 'matte_organic');
  const petals = [
    [-2, 0], [2, 0], [0, -2], [0, 2],
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ];
  for (const [dx, dz] of petals) {
    setSafe(g, ax + dx, 9, az + dz, pal.anisePod(ax + dx, 9, az + dz), 'matte_organic');
    if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
      setSafe(g, ax + dx, 10, az + dz, pal.anisePod(ax + dx, 10, az + dz), 'matte_organic');
    }
  }

  // 3. Crossed rustic hemp twine binding the oiled-paper bundle (at x = 18 & x = 27)
  for (const tx of [18, 27]) {
    for (let z = 9; z <= 34; z += 1) {
      const yTop = z >= 12 && z <= 31 ? 11 : 6;
      setSafe(g, tx, yTop, z, pal.twineLight(tx, yTop, z), 'fiber_twine');
    }
    for (let y = 5; y <= 11; y += 1) {
      setSafe(g, tx, y, 10, pal.twineDark(tx, y, 10), 'fiber_twine');
      setSafe(g, tx, y, 33, pal.twineDark(tx, y, 33), 'fiber_twine');
    }
  }
  // Lengthwise twine bridge & knot between the two loops
  for (let x = 18; x <= 27; x += 1) {
    setSafe(g, x, 11, 21, pal.twineLight(x, 11, 21), 'fiber_twine');
  }
  setSafe(g, 22, 12, 21, pal.twineLight(22, 12, 21), 'fiber_twine');
  setSafe(g, 23, 12, 21, pal.twineBase(23, 12, 21), 'fiber_twine');

  // Extra scattered coarse sea-salt grains on the oiled paper (LOD0)
  if (!isLod1) {
    const saltGrains = [
      [13, 5, 21], [29, 5, 22], [16, 5, 32], [26, 5, 11], [32, 5, 20],
    ];
    for (const [x, y, z] of saltGrains) {
      setSafe(g, x, y, z, pal.seaSalt(x, y, z), 'glazed_ceramic');
    }
  }
}

/**
 * Sculpts the small glazed stoneware dipping dish (`glazed_ceramic`) filled with
 * glistening ruby-amber chili-vinegar oil (`translucent_crystal`).
 */
function buildChiliVinegarDippingDish(g, pal, isLod1) {
  const cx = 45;
  const cz = 26;

  // Footed glazed ceramic saucer (gy = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    const rOut = y === 3 ? 3.8 : (y === 4 ? 4.8 : (y === 5 ? 5.4 : 5.6));
    const rIn = y === 3 ? -1 : rOut - 1.3;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = cx + dx;
        const z = cz + dz;
        const col = y === 6
          ? pal.dishRim(x, y, z)
          : (y === 3 ? pal.dishShadow(x, y, z) : pal.dishCeladon(x, y, z));
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Glossy ruby-amber chili-vinegar oil pool inside the saucer (gy = 4..5)
  for (let y = 4; y <= 5; y += 1) {
    const rFill = y === 4 ? 3.5 : 4.0;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > rFill) continue;
        const x = cx + dx;
        const z = cz + dz;
        const h = hash3(x, y, z);
        if (y === 5 && !isLod1 && h > 0.85) {
          // Crushed red chili flake floating on oil surface
          setSafe(g, x, y, z, pal.chiliFlake(x, y, z), 'matte_organic');
        } else if (y === 5 && !isLod1 && h < 0.08) {
          // Pale minced garlic speck
          setSafe(g, x, y, z, pal.garlicBit(x, y, z), 'matte_organic');
        } else {
          const col = h > 0.5 ? pal.chiliOilBright(x, y, z) : pal.chiliOilDeep(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Small decorative glazed salt pinch pile / ceramic spoon rest near rear-right (x = 45, z = 12)
  const sx = 45;
  const sz = 12;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 2.4) continue;
      setSafe(g, sx + dx, 3, sz + dz, pal.seaSalt(sx + dx, 3, sz + dz), 'glazed_ceramic');
      if (r <= 1.2) {
        setSafe(g, sx + dx, 4, sz + dz, pal.seaSalt(sx + dx, 4, sz + dz), 'glazed_ceramic');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    birchLight: paint('timber', 0xd6c3a1),
    birchGrain: paint('timber', 0xbda47d),
    birchBark: paint('timber', 0x735b43),

    linenCloth: paint('plaster', 0xe0d6c2),
    linenHem: paint('plaster', 0xc4b79d),
    oiledPaper: paint('plaster', 0xd6b889),
    paperCrease: paint('plaster', 0xb59463),

    duckAmber: paint('glaze', 0x9e451d),
    duckMahogany: paint('timber', 0x732c14),
    duckDeep: paint('timber', 0x4d1a0b),
    duckGlaze: paint('glaze', 0xc25d27),

    boneShaft: paint('plaster', 0xede6d5),
    boneTip: paint('plaster', 0xd6ccb6),
    seaSalt: paint('glaze', 0xf7f7f2),

    bayLeaf: paint('silk', 0x627345),
    bayVein: paint('silk', 0x879964),
    anisePod: paint('timber', 0x4a291a),
    aniseCenter: paint('timber', 0x6e4129),

    twineLight: paint('silk', 0xcbb182),
    twineBase: paint('silk', 0xa88d5d),
    twineDark: paint('silk', 0x82693f),

    dishCeladon: paint('glaze', 0xc5d1c3),
    dishRim: paint('glaze', 0x5c3e2b),
    dishShadow: paint('glaze', 0x97a695),

    chiliOilBright: paint('glaze', 0xc92b16),
    chiliOilDeep: paint('glaze', 0x87160b),
    chiliFlake: paint('plaster', 0xe63c1e),
    garlicBit: paint('plaster', 0xf2e9cf),
  };

  // 1. Rustic birch serving board grounded flush at gy = 0
  buildBirchServingBoard(g, pal, isLod1);

  // 2. Folded linen & oiled-paper provision wrap
  buildProvisionBundleWrap(g, pal, isLod1);

  // 3. Two glossy amber-mahogany salt-cured duck legs with protruding bone ends
  buildCuredDuckLeg(g, pal, 15, 0, isLod1);
  buildCuredDuckLeg(g, pal, 27, 1, isLod1);

  // 4. Star anise, bay leaf, sea-salt crystals & crossed hemp twine
  buildAromaticsAndTwine(g, pal, isLod1);

  // 5. Small glazed stoneware dipping dish of chili-vinegar oil + coarse salt pinch
  buildChiliVinegarDippingDish(g, pal, isLod1);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.162, y: 0.078, z: 0.102 }),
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
  name: '盐渍腊鸭腿包',
  nameEn: 'Salt-Cured Duck Leg Pack',
  lore: '质朴白桦木板承托着油纸与粗麻布折成的行旅食包，露出一双油润琥珀枣红的盐渍腊鸭腿与微露骨端，撒着粗海盐晶粒并在麻绳下掖入八角与月桂叶，旁配一碟红亮辣醋蘸油。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'duck', 'cured_meat', 'provision', 'tavern_banquet']),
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
    maxVertices: 36000,
    declaredVertices: 20000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'timber_oak', 'parchment_aged', 'glazed_ceramic', 'translucent_crystal', 'foliage_herb', 'fiber_twine']),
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
