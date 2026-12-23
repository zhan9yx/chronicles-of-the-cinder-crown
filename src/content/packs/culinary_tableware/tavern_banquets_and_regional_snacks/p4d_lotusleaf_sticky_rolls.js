/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_lotusleaf_sticky_rolls.js
 * Session 5 Phase 4 (Wave P4F15 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_lotusleaf_sticky_rolls` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Lotusleaf Sticky Rolls (`荷叶糯米鸡卷盘` / `Lotusleaf Sticky Rolls`):
 * - Celadon-glazed round ceramic plate grounded flush at y = 0 across both
 *   LOD0 and LOD1 (`glazed_ceramic`), lined with a pleated emerald lotus leaf.
 * - Two half-unwrapped sticky rice chicken rolls with glistening glutinous
 *   rice (`translucent_crystal` oil sheen + semantic culinary/tableware materials), revealing soy-braised
 *   diced chicken, shiitake mushroom slices, and golden-orange salted egg yolk.
 * - Paired with a small celadon soy-sauce dipping saucer (`glazed_ceramic` +
 *   `translucent_crystal`) and a pair of rosewood chopsticks with forged brass
 *   tail bands (semantic culinary/tableware materials + `metallic_forged`) resting on a celadon rest.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_lotusleaf_sticky_rolls';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 18;
const GRID_D = 50;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '荷叶糯米鸡卷盘',
  nameEn: 'Lotusleaf Sticky Rolls',
  category: 'small_prop',
  subCategory: 'culinary_dimsum',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'round_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dimsum', 'sticky_rice', 'lotus_leaf', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.10, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.10, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the celadon-glazed round plate grounded strictly flush at gy = 0
 * with a softly flared lip and warm kiln-brown rim accent.
 */
function buildCeladonPlate(g, pal, isLod1) {
  const cx = 24;
  const cz = 22;
  for (let z = 2; z <= 42; z += 1) {
    for (let x = 4; x <= 44; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      // Grounded foot ring at gy = 0
      if (r <= 14.5) {
        const col = r >= 12.2 ? pal.celadonFoot(x, 0, z) : pal.celadonDeep(x, 0, z);
        g.set(x, 0, z, col, 'glazed_ceramic');
      }
      // Solid plate floor at gy = 1
      if (r <= 17.5) {
        g.set(x, 1, z, pal.celadonMain(x, 1, z), 'glazed_ceramic');
      }
      // Flared ceramic wall at gy = 2..3
      if (r >= 15.2 && r <= 19.2) {
        g.set(x, 2, z, pal.celadonMain(x, 2, z), 'glazed_ceramic');
      }
      if (r >= 17.4 && r <= 20.0) {
        const isLip = r >= 19.1;
        g.set(x, 3, z, isLip ? pal.celadonRim(x, 3, z) : pal.celadonBright(x, 3, z), 'glazed_ceramic');
      }
      if (!isLod1 && r >= 19.0 && r <= 20.1) {
        g.set(x, 4, z, pal.celadonRim(x, 4, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Spreads a pleated emerald lotus leaf lining across the interior of the
 * celadon plate with organic scalloped waves and radiating leaf veins.
 */
function buildLotusLeafBed(g, pal, isLod1) {
  const cx = 24;
  const cz = 22;
  for (let z = 5; z <= 39; z += 1) {
    for (let x = 7; x <= 41; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const wave = 1.2 * Math.sin(ang * 7) + 0.6 * Math.cos(ang * 11);
      const maxR = 15.6 + wave;
      if (r > maxR) continue;

      const isVein = !isLod1 && (Math.abs(Math.sin(ang * 6)) < 0.08 || r < 1.8);
      const isFoldRidge = r > 12.6 && Math.sin(ang * 7) > 0.35;
      const col = isVein
        ? pal.lotusVein(x, 2, z)
        : (r > 13.5 ? pal.lotusDark(x, 2, z) : pal.lotusMain(x, 2, z));
      g.set(x, 2, z, col, 'matte_organic');
      if (isFoldRidge) {
        g.set(x, 3, z, pal.lotusDark(x, 3, z), 'foliage_herb');
      }
    }
  }
}

/**
 * Sculpts one half-unwrapped sticky rice chicken roll cradled in folded lotus
 * leaf corners, exposing glistening glutinous rice, soy-braised chicken chunks,
 * shiitake mushroom slices, and a vibrant salted egg yolk half.
 */
function stampStickyRiceRoll(g, cx, cz, pal, isLod1) {
  const halfX = 7;
  const halfZ = 5;

  // 1. Folded lotus leaf cradle wrapping bottom & outer rim (gy = 3..7)
  for (let dz = -halfZ - 1; dz <= halfZ + 1; dz += 1) {
    for (let dx = -halfX - 1; dx <= halfX + 1; dx += 1) {
      const ex = dx / (halfX + 1.2);
      const ez = dz / (halfZ + 1.2);
      if (ex * ex + ez * ez > 1.05) continue;
      const gx = cx + dx;
      const gz = cz + dz;

      // Leaf base under parcel
      g.set(gx, 3, gz, pal.lotusDark(gx, 3, gz), 'foliage_herb');

      // Peeled-back folded leaf walls along the -Z, +Z, and -X edges
      const isOuterWall = Math.abs(dx) >= halfX || Math.abs(dz) >= halfZ;
      if (isOuterWall) {
        const wallH = dx < -halfX + 2 ? 7 : 6;
        for (let y = 4; y <= wallH; y += 1) {
          const isCrease = y === wallH;
          g.set(gx, y, gz, isCrease ? pal.lotusBright(gx, y, gz) : pal.lotusMain(gx, y, gz), 'foliage_herb');
        }
        // Flared peeled leaf corner lip
        if (!isLod1 && Math.abs(dz) === halfZ + 1 && Math.abs(dx) <= 4) {
          g.set(gx, 6, gz + Math.sign(dz), pal.lotusBright(gx, 6, gz + Math.sign(dz)), 'foliage_herb');
        }
      }
    }
  }

  // 2. Plump oil-glossy glutinous rice pillow (gy = 4..10)
  for (let y = 4; y <= 10; y += 1) {
    for (let dz = -halfZ + 1; dz <= halfZ - 1; dz += 1) {
      for (let dx = -halfX + 1; dx <= halfX - 1; dx += 1) {
        const nx = dx / (halfX - 0.5);
        const nz = dz / (halfZ - 0.5);
        const ny = (y - 6.2) / 4.2;
        if (nx * nx + nz * nz + ny * ny * 0.85 > 1.05) continue;

        const gx = cx + dx;
        const gz = cz + dz;
        const isTopLayer = y >= 9;
        const isGrainGlaze = isTopLayer && ((gx * 5 + gz * 7 + y * 3) % 3 === 0);

        if (isGrainGlaze) {
          g.set(gx, y, gz, pal.riceSheen(gx, y, gz), 'translucent_crystal');
        } else {
          const rCol = (gx + gz + y) % 4 === 0 ? pal.riceSoy(gx, y, gz) : pal.riceWarm(gx, y, gz);
          g.set(gx, y, gz, rCol, 'matte_organic');
        }
      }
    }
  }

  // 3. Exposed fillings nestled cleanly in the open top of the rice parcel
  // 3a. Salted egg yolk dome (vibrant orange-gold, dx = -1..2, dz = -1..1, gy = 9..11)
  for (let y = 9; y <= 11; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (y === 11 && (Math.abs(dx) + Math.abs(dz) > 1)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isOilDot = y === 11 && dx === 0 && dz === 0;
        g.set(
          gx,
          y,
          gz,
          isOilDot ? pal.yolkOil(gx, y, gz) : pal.yolkOrange(gx, y, gz),
          isOilDot ? 'translucent_crystal' : 'matte_organic',
        );
      }
    }
  }

  // 3b. Soy-braised reddish-brown diced chicken chunks (dx = -4..-2 and +2..+4)
  const chickenChunks = [
    { dx: -3, dz: 1 },
    { dx: -2, dz: -2 },
    { dx: 3, dz: -1 },
    { dx: 2, dz: 2 },
  ];
  for (const ch of chickenChunks) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let oz = 0; oz <= 1; oz += 1) {
        for (let ox = 0; ox <= 1; ox += 1) {
          const gx = cx + ch.dx + ox;
          const gz = cz + ch.dz + oz;
          const gy = 9 + dy;
          const isGlaze = dy === 1 && ox === 0 && oz === 0;
          g.set(
            gx,
            gy,
            gz,
            isGlaze ? pal.chickenGlaze(gx, gy, gz) : pal.chickenSoy(gx, gy, gz),
            isGlaze ? 'translucent_crystal' : 'matte_organic',
          );
        }
      }
    }
  }

  // 3c. Braised shiitake mushroom slices (dark umber cap + pale underside)
  const mushrooms = [
    { dx: -4, dz: -1 },
    { dx: 3, dz: 1 },
  ];
  for (const m of mushrooms) {
    for (let ox = -1; ox <= 1; ox += 1) {
      const gx = cx + m.dx + ox;
      const gz = cz + m.dz;
      g.set(gx, 9, gz, pal.mushroomStem(gx, 9, gz), 'matte_organic');
      g.set(gx, 10, gz, pal.mushroomCap(gx, 10, gz), 'matte_organic');
    }
  }

  // 3d. Fine scallion garnish flecks (LOD0 only)
  if (!isLod1) {
    g.set(cx - 1, 10, cz + 2, pal.scallion(cx - 1, 10, cz + 2), 'foliage_herb');
    g.set(cx + 2, 10, cz - 2, pal.scallion(cx + 2, 10, cz - 2), 'foliage_herb');
  }
}

/**
 * Sculpts the small celadon soy-sauce dipping saucer grounded flush at gy = 0
 * filled with glossy dark mahogany soy sauce (`translucent_crystal`).
 */
function buildSoySauceDish(g, pal, isLod1) {
  const cx = 52;
  const cz = 15;
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = cx + dx;
      const gz = cz + dz;
      if (r <= 4.6) {
        g.set(gx, 0, gz, pal.celadonFoot(gx, 0, gz), 'glazed_ceramic');
      }
      if (r <= 5.8) {
        g.set(gx, 1, gz, pal.celadonMain(gx, 1, gz), 'glazed_ceramic');
      }
      if (r >= 4.4 && r <= 6.4) {
        g.set(gx, 2, gz, pal.celadonMain(gx, 2, gz), 'glazed_ceramic');
      }
      if (r >= 5.2 && r <= 6.8) {
        g.set(gx, 3, gz, pal.celadonRim(gx, 3, gz), 'glazed_ceramic');
      }
      // Glossy soy sauce pool inside saucer (gy = 2..3)
      if (r < 4.4) {
        g.set(gx, 2, gz, pal.soySauceDeep(gx, 2, gz), 'translucent_crystal');
        if (r < 4.1) {
          const isChili = !isLod1 && ((dx === 1 && dz === -1) || (dx === -2 && dz === 1));
          g.set(
            gx,
            3,
            gz,
            isChili ? pal.chiliRed(gx, 3, gz) : pal.soySauceTop(gx, 3, gz),
            isChili ? 'matte_organic' : 'translucent_crystal',
          );
        }
      }
    }
  }
}

/**
 * Sculpts a pair of rosewood chopsticks with forged brass tail inlays resting
 * across a small celadon chopstick rest along the front edge (grounded gy = 0).
 */
function buildRosewoodChopsticks(g, pal) {
  // Celadon chopstick rest grounded flush at gy = 0..1 (x = 43..46, z = 43..48)
  for (let z = 43; z <= 48; z += 1) {
    for (let x = 43; x <= 46; x += 1) {
      g.set(x, 0, z, pal.celadonMain(x, 0, z), 'glazed_ceramic');
      if (z === 43 || z === 48 || z === 45 || z === 46) {
        g.set(x, 1, z, pal.celadonBright(x, 1, z), 'glazed_ceramic');
      }
    }
  }

  // Two parallel tapered rosewood chopsticks (z = 44 and z = 47, x = 10..56)
  for (const cz of [44, 47]) {
    for (let x = 10; x <= 56; x += 1) {
      const yBase = x >= 42 ? 1 : 0;
      const isBrassBand = x >= 52 && x <= 53;
      const isTailCap = x === 56;
      const mat = isBrassBand || isTailCap ? 'metallic_forged' : 'timber_walnut';
      const col = isBrassBand || isTailCap
        ? pal.brassBand(x, yBase, cz)
        : (x < 24 ? pal.rosewoodTip(x, yBase, cz) : pal.rosewoodMain(x, yBase, cz));
      g.set(x, yBase, cz, col, mat);
      // Thicker square handle profile toward the tail (+X)
      if (x >= 34) {
        g.set(x, yBase + 1, cz, col, mat);
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    celadonMain: paint('glaze', 0x9ec2b0),
    celadonBright: paint('glaze', 0xb6d6c6),
    celadonDeep: paint('glaze', 0x7ba18e),
    celadonFoot: paint('glaze', 0x8a9c91),
    celadonRim: paint('glaze', 0x94795d),

    lotusMain: paint('plaster', 0x3b7843),
    lotusDark: paint('plaster', 0x295930),
    lotusBright: paint('plaster', 0x549458),
    lotusVein: paint('plaster', 0x74b36d),

    riceWarm: paint('plaster', 0xebd9b0),
    riceSoy: paint('plaster', 0xd6b885),
    riceSheen: paint('glaze', 0xf7ebd0),

    chickenSoy: paint('plaster', 0x8f3a1c),
    chickenGlaze: paint('glaze', 0xb34c20),
    mushroomCap: paint('plaster', 0x472d1e),
    mushroomStem: paint('plaster', 0xb89c78),
    yolkOrange: paint('plaster', 0xf08c18),
    yolkOil: paint('glaze', 0xffad29),
    scallion: paint('plaster', 0x4ca638),

    soySauceDeep: paint('glaze', 0x3b180b),
    soySauceTop: paint('glaze', 0x5c2612),
    chiliRed: paint('plaster', 0xd92b24),

    rosewoodMain: paint('timber', 0x6b2218),
    rosewoodTip: paint('timber', 0x873224),
    brassBand: paint('metal', 0xd4a846),
  };

  // 1. Celadon round plate grounded flush at gy = 0
  buildCeladonPlate(g, pal, isLod1);

  // 2. Pleated emerald lotus leaf lining inside the plate
  buildLotusLeafBed(g, pal, isLod1);

  // 3. Two half-unwrapped sticky rice chicken rolls
  stampStickyRiceRoll(g, 20, 16, pal, isLod1);
  stampStickyRiceRoll(g, 28, 28, pal, isLod1);

  // 4. Small celadon soy-sauce dipping saucer
  buildSoySauceDish(g, pal, isLod1);

  // 5. Pair of rosewood chopsticks on a celadon rest
  buildRosewoodChopsticks(g, pal);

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
  min: Object.freeze({ x: -0.186, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.186, y: 0.084, z: 0.15 }),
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
  name: '荷叶糯米鸡卷盘',
  nameEn: 'Lotusleaf Sticky Rolls',
  lore: '青釉圆盘内铺展翠绿褶皱荷叶，包裹着两个解开半露的油润糯米鸡卷，露出酱红鸡肉丁、香菇与金橙咸蛋黄，旁配一小碟酱油蘸汁与一对镶铜红木筷子。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'dimsum', 'lotus_leaf', 'sticky_rice', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_organic', 'foliage_herb', 'translucent_crystal', 'metallic_forged', 'timber_walnut']),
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
