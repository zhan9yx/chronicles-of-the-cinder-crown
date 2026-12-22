/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p5d_bamboo_tube_glutinous_lotus_rice.js
 * Session 5 Phase 5 (Wave P5F04 / Seat neon03) standalone Culinary V3.2 module:
 * `c3_mf_dish_bamboo_tube_glutinous_lotus_rice` (pack_c3_culture_mistfen_apothecary_coven).
 *
 * Sculpted Fresh Bitter-Bamboo-Tube Lotus-Leaf Eight-Treasure Medicinal Rice
 * (`鲜翠苦竹筒荷香八宝药膳饭` / `Fresh Bitter-Bamboo-Tube Lotus-Leaf Eight-Treasure Medicinal Rice`):
 * - Rounded-rectangle woven bamboo mat tray with rattan-bound corners grounded
 *   flush at y = 0 across both LOD0 and LOD1 (`bamboo_woven` + `metallic_forged`).
 * - Obliquely split fresh emerald bitter-bamboo tube with raised nodal rings,
 *   pale bamboo pith, and its split half-lid propped behind the main culm
 *   (`bamboo_wood`).
 * - Tender emerald lotus leaf lining the split cavity and cradling a heaped
 *   mound of glistening pearly glutinous rice studded with crimson jujubes,
 *   creamy lotus seeds, diced cured meat, and honeyed glaze drops
 *   (`organic_food` + `translucent_crystal`).
 * - Accompanied by a celadon-jade dipping saucer filled with glossy herbal
 *   sauce (`glazed_ceramic` + `translucent_crystal`) and a pair of brass-banded
 *   bamboo chopsticks resting on a celadon chopstick pillow.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_mf_dish_bamboo_tube_glutinous_lotus_rice';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_mistfen_apothecary_coven';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '鲜翠苦竹筒荷香八宝药膳饭',
  nameEn: 'Fresh Bitter-Bamboo-Tube Lotus-Leaf Eight-Treasure Medicinal Rice',
  category: 'small_prop',
  subCategory: 'culinary_rice',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 1, style: 'split_bamboo_tube_mat' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['rice', 'bamboo_tube', 'lotus_leaf', 'mistfen_apothecary', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.10, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.10, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the woven bamboo serving mat tray grounded strictly flush at
 * gy = 0..2 with basket-weave shading and bound corner rims.
 */
function buildWovenBambooTray(g, pal) {
  const minX = 4;
  const maxX = 60;
  const minZ = 4;
  const maxZ = 42;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      // Chamfered rounded corners
      const dxEdge = Math.min(x - minX, maxX - x);
      const dzEdge = Math.min(z - minZ, maxZ - z);
      if (dxEdge + dzEdge < 4) continue;

      const isRim = dxEdge <= 1 || dzEdge <= 1 || (dxEdge + dzEdge === 4);
      const isCornerPin = (dxEdge === 2 && dzEdge === 2);

      // Grounded flat base (gy = 0)
      g.set(x, 0, z, pal.matBaseDark(x, 0, z), 'bamboo_woven');

      // Woven herringbone/checker bamboo strips (gy = 1)
      const stripPhase = ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0;
      const groove = (x % 3 === 0) || (z % 3 === 0);
      const weaveCol = groove
        ? pal.matGroove(x, 1, z)
        : (stripPhase ? pal.matWeaveLight(x, 1, z) : pal.matWeaveWarm(x, 1, z));
      g.set(x, 1, z, isRim ? pal.matRim(x, 1, z) : weaveCol, 'bamboo_woven');

      // Raised woven border rail & corner brass lashing pins (gy = 2)
      if (isRim) {
        const isLashing = dxEdge + dzEdge <= 6;
        g.set(x, 2, z, isLashing ? pal.rattanTie(x, 2, z) : pal.matRimBright(x, 2, z), 'bamboo_woven');
      } else if (isCornerPin) {
        g.set(x, 2, z, pal.brassBand(x, 2, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the obliquely split fresh bitter-bamboo tube resting on cradle
 * chocks, lined with emerald lotus leaf, filled with glistening glutinous rice
 * studded with jujubes, lotus seeds, and cured meat dice, plus the propped
 * split bamboo lid behind it.
 */
function buildBambooTubeAndLotusRice(g, pal) {
  const cy = 7.8;
  const cz = 22;
  const rOut = 7.2;
  const rIn = 5.6;

  // 1. Two low bamboo cradle chocks anchoring the cylinder onto the woven mat (gy = 2..3)
  for (const chockX of [16, 36]) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        g.set(chockX + dx, 2, cz + dz, pal.rattanTie(chockX + dx, 2, cz + dz), 'bamboo_woven');
        if (Math.abs(dz) >= 4) {
          g.set(chockX + dx, 3, cz + dz, pal.matRim(chockX + dx, 3, cz + dz), 'bamboo_woven');
        }
      }
    }
  }

  // 2. Main obliquely split fresh green bitter-bamboo tube (x = 9..43)
  for (let x = 9; x <= 43; x += 1) {
    const isEndNode = x <= 11 || x >= 41;
    const isMidNode = x === 26;
    const nodeBulge = (x === 11 || x === 26 || x === 41) ? 0.65 : 0;
    // Oblique split height: higher on the left closed node, gently lower toward right
    const splitCutY = 10.6 - ((x - 9) / 34) * 1.4;

    for (let y = 2; y <= 15; y += 1) {
      for (let z = 14; z <= 30; z += 1) {
        const dy = y - cy;
        const dz = z - cz;
        const r = Math.hypot(dy, dz);
        const effROut = rOut + nodeBulge;
        if (r > effROut) continue;

        // Open oblique split window on top of the middle section (x = 12..40)
        const inSplitOpening = !isEndNode && y > splitCutY && Math.abs(dz) < 5.6;
        if (inSplitOpening) continue;

        if (isEndNode || r >= rIn) {
          // Outer waxy green bamboo rind vs pale creamy inner bamboo wall/pith
          const isOuterSkin = r >= effROut - 1.25 || x === 9 || x === 43;
          let col;
          if (isMidNode || x === 11 || x === 41) {
            col = pal.bambooNode(x, y, z);
          } else if (isOuterSkin) {
            const stripe = (Math.floor(Math.atan2(dy, dz) * 7) & 1) === 0;
            col = stripe ? pal.bambooGreen(x, y, z) : pal.bambooJade(x, y, z);
          } else {
            col = pal.bambooPith(x, y, z);
          }
          g.set(x, y, z, col, 'bamboo_wood');
        } else if (r >= rIn - 1.1) {
          // Emerald lotus leaf liner cradling the rice inside the tube
          const isVein = ((x + z) % 5 === 0);
          g.set(x, y, z, isVein ? pal.lotusVein(x, y, z) : pal.lotusLeaf(x, y, z), 'foliage_herb');
        } else if (y <= splitCutY + 0.5) {
          // Inner packed glutinous rice body
          const grain = ((x * 5 + y * 7 + z * 3) & 3) === 0;
          g.set(x, y, z, grain ? pal.riceWarm(x, y, z) : pal.ricePearl(x, y, z), 'organic_food');
        }
      }
    }
  }

  // 3. Folded lotus leaf edges curling slightly above the split bamboo rim (x = 12..40)
  for (let x = 12; x <= 40; x += 1) {
    const wave = Math.sin(x * 0.55) > 0.25 ? 1 : 0;
    const rimY = Math.round(10.6 - ((x - 9) / 34) * 1.4);
    g.set(x, rimY + 1, cz - 5, pal.lotusLeaf(x, rimY + 1, cz - 5), 'foliage_herb');
    g.set(x, rimY + 1, cz + 5, pal.lotusLeafBright(x, rimY + 1, cz + 5), 'foliage_herb');
    if (wave) {
      g.set(x, rimY + 2, cz - 5, pal.lotusLeafBright(x, rimY + 2, cz - 5), 'foliage_herb');
      g.set(x, rimY + 1, cz + 6, pal.lotusLeaf(x, rimY + 1, cz + 6), 'foliage_herb');
    }
  }

  // 4. Heaped glistening glutinous rice mound rising cleanly above the oblique cut
  for (let x = 13; x <= 39; x += 1) {
    const nx = (x - 26) / 13.5;
    for (let dz = -4; dz <= 4; dz += 1) {
      const nz = dz / 4.6;
      const e = Math.hypot(nx, nz);
      if (e > 1.0) continue;
      const baseTopY = Math.round(10.6 - ((x - 9) / 34) * 1.4);
      const dome = Math.round((1 - e * e) * 3.1);
      for (let dy = 0; dy <= dome; dy += 1) {
        const y = baseTopY + dy;
        const z = cz + dz;
        const isGlazeDrop = dy === dome && ((x * 3 + z * 7) % 11 === 0);
        if (isGlazeDrop) {
          g.set(x, y, z, pal.riceGlaze(x, y, z), 'translucent_crystal');
        } else {
          const grain = ((x + y + z) & 1) === 0;
          g.set(x, y, z, grain ? pal.ricePearl(x, y, z) : pal.riceIvory(x, y, z), 'organic_food');
        }
      }
    }
  }

  // 5. Eight-treasure toppings studded onto the rice mound: jujubes, lotus seeds, cured meat dice, herbs
  const jujubes = [
    [18, 12, cz - 1], [27, 13, cz + 1], [34, 12, cz - 1], [23, 13, cz - 2],
  ];
  for (const [jx, jy, jz] of jujubes) {
    g.set(jx, jy, jz, pal.jujubeCrimson(jx, jy, jz), 'organic_food');
    g.set(jx + 1, jy, jz, pal.jujubeDark(jx + 1, jy, jz), 'organic_food');
    g.set(jx, jy + 1, jz, pal.jujubeCrimson(jx, jy + 1, jz), 'organic_food');
  }

  const lotusSeeds = [
    [15, 11, cz + 1], [21, 13, cz + 2], [25, 13, cz - 1],
    [30, 13, cz + 2], [32, 12, cz - 2], [37, 11, cz + 1],
  ];
  for (const [lx, ly, lz] of lotusSeeds) {
    g.set(lx, ly, lz, pal.lotusSeed(lx, ly, lz), 'organic_food');
    g.set(lx, ly + 1, lz, pal.lotusSeedBright(lx, ly + 1, lz), 'organic_food');
  }

  const curedMeatDice = [
    [19, 12, cz + 2], [24, 13, cz + 1], [29, 13, cz - 1], [35, 11, cz + 1],
  ];
  for (const [mx, my, mz] of curedMeatDice) {
    g.set(mx, my, mz, pal.curedMeatRed(mx, my, mz), 'organic_food');
    g.set(mx + 1, my, mz, pal.curedMeatFat(mx + 1, my, mz), 'organic_food');
  }

  const herbFlecks = [
    [22, 13, cz], [28, 13, cz], [33, 12, cz + 1],
  ];
  for (const [hx, hy, hz] of herbFlecks) {
    g.set(hx, hy, hz, pal.scallionBright(hx, hy, hz), 'foliage_herb');
  }

  // 6. Propped split bamboo half-lid resting behind the tube (x = 13..39, z = 7..13, gy = 2..6)
  for (let x = 13; x <= 39; x += 1) {
    const isNode = x === 26;
    for (let dz = 0; dz <= 4; dz += 1) {
      const z = 8 + dz;
      const archY = 2 + Math.round(Math.sin((dz / 4) * Math.PI) * 2.2);
      g.set(x, archY, z, isNode ? pal.bambooNode(x, archY, z) : pal.bambooGreen(x, archY, z), 'bamboo_wood');
      g.set(x, archY + 1, z, pal.bambooPith(x, archY + 1, z), 'bamboo_wood');
    }
  }
}

/**
 * Sculpts the small celadon-jade porcelain dipping saucer with glossy herbal
 * sauce and the pair of brass-banded bamboo chopsticks resting on a celadon
 * chopstick rest.
 */
function buildChopsticksAndCeladonSaucer(g, pal) {
  // 1. Small celadon-jade dipping saucer on the right side (sx = 51, sz = 18, gy = 2..5)
  const sx = 51;
  const sz = 18;
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = sx + dx;
      const gz = sz + dz;
      if (r <= 4.4) {
        g.set(gx, 2, gz, pal.celadonFoot(gx, 2, gz), 'glazed_ceramic');
      }
      if (r <= 5.4) {
        if (r <= 4.2) {
          g.set(gx, 3, gz, pal.celadonMain(gx, 3, gz), 'glazed_ceramic');
          // Glossy dark-amber herbal dipping sauce (`translucent_crystal`)
          const sheen = r < 2.2 && (dx + dz === 0);
          g.set(gx, 4, gz, sheen ? pal.sauceHighlight(gx, 4, gz) : pal.sauceAmber(gx, 4, gz), 'translucent_crystal');
        } else {
          g.set(gx, 3, gz, pal.celadonMain(gx, 3, gz), 'glazed_ceramic');
        }
      }
      if (r >= 4.4 && r <= 6.0) {
        g.set(gx, 4, gz, pal.celadonRim(gx, 4, gz), 'glazed_ceramic');
      }
    }
  }

  // 2. Miniature celadon bamboo-node chopstick rest (x = 42..45, z = 32..38, gy = 2..3)
  for (let x = 42; x <= 45; x += 1) {
    for (let z = 33; z <= 37; z += 1) {
      g.set(x, 2, z, pal.celadonFoot(x, 2, z), 'glazed_ceramic');
      if (z === 33 || z === 35 || z === 37) {
        g.set(x, 3, z, pal.celadonRim(x, 3, z), 'glazed_ceramic');
      }
    }
  }

  // 3. Pair of tapered bamboo chopsticks with brass grip bands resting across the front
  for (const czStick of [34, 36]) {
    for (let x = 14; x <= 52; x += 1) {
      const isBand = x === 48 || x === 50;
      // Gently elevated where crossing the celadon pillow
      const y = (x >= 38 && x <= 48) ? 3 : 2;
      if (isBand) {
        g.set(x, y, czStick, pal.brassBand(x, y, czStick), 'metallic_forged');
      } else {
        const col = x >= 44 ? pal.chopstickGrip(x, y, czStick) : pal.chopstickTip(x, y, czStick);
        g.set(x, y, czStick, col, 'bamboo_wood');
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
    matBaseDark: paint('timber', 0x6b4e2b),
    matGroove: paint('timber', 0x7d5d34),
    matWeaveWarm: paint('timber', 0xa68049),
    matWeaveLight: paint('timber', 0xc49d60),
    matRim: paint('timber', 0x8f6b39),
    matRimBright: paint('timber', 0xb89154),
    rattanTie: paint('timber', 0x52391d),

    bambooGreen: paint('plaster', 0x3b7a44),
    bambooJade: paint('plaster', 0x4f9654),
    bambooNode: paint('plaster', 0x2c5c33),
    bambooPith: paint('timber', 0xdfd3a8),

    lotusLeaf: paint('plaster', 0x236339),
    lotusLeafBright: paint('plaster', 0x36824d),
    lotusVein: paint('plaster', 0x4fa362),

    ricePearl: paint('plaster', 0xf2eee4),
    riceIvory: paint('plaster', 0xe8e0cf),
    riceWarm: paint('plaster', 0xdcd1ba),
    riceGlaze: paint('glaze', 0xfcf9f0),

    jujubeCrimson: paint('plaster', 0x9c2222),
    jujubeDark: paint('plaster', 0x6b1518),
    lotusSeed: paint('plaster', 0xe6d29c),
    lotusSeedBright: paint('plaster', 0xf5e8be),
    curedMeatRed: paint('plaster', 0x8c2e24),
    curedMeatFat: paint('plaster', 0xd9b38c),
    scallionBright: paint('plaster', 0x5cb85c),

    celadonFoot: paint('glaze', 0x8fa89e),
    celadonMain: paint('glaze', 0xb6d1c6),
    celadonRim: paint('glaze', 0xd9ebe3),

    sauceAmber: paint('glaze', 0x4a210c),
    sauceHighlight: paint('glaze', 0x7d3d18),

    chopstickTip: paint('timber', 0xc7a367),
    chopstickGrip: paint('timber', 0x7a572e),
    brassBand: paint('metal', 0xd4a644),
  };

  // 1. Woven bamboo mat tray grounded flush at gy = 0
  buildWovenBambooTray(g, pal);

  // 2. Obliquely split fresh bamboo tube, lotus leaf liner, eight-treasure glutinous rice & split lid
  buildBambooTubeAndLotusRice(g, pal);

  // 3. Celadon dipping saucer with glossy herbal sauce & bamboo chopsticks on celadon pillow
  buildChopsticksAndCeladonSaucer(g, pal);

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
  max: Object.freeze({ x: 0.174, y: 0.096, z: 0.114 }),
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
  name: '鲜翠苦竹筒荷香八宝药膳饭',
  nameEn: 'Fresh Bitter-Bamboo-Tube Lotus-Leaf Eight-Treasure Medicinal Rice',
  lore: '竹编垫盘上横置斜剖鲜翠苦竹筒，碧绿嫩荷叶包裹晶莹饱满的糯米饭，点缀红枣、莲子与腊肉丁，竹盖斜靠其后，旁配青瓷蘸碟与竹筷。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'rice', 'bamboo_tube', 'lotus_leaf', 'mistfen_apothecary', 'cultures']),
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
    sharedMaterialKeys: Object.freeze(['bamboo_woven', 'bamboo_wood', 'foliage_herb', 'organic_food', 'glazed_ceramic', 'translucent_crystal', 'metallic_forged']),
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
