/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_mushroom_stuffed_chicken_wings.js
 * Session 5 Phase 4 (Wave P4F27 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_mushroom_stuffed_chicken_wings` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Mushroom-Stuffed Chicken Wings (`菌菇酿烤鸡翅` / `Mushroom-Stuffed Chicken Wings`):
 * - Oval dark-brown glazed stoneware platter grounded flush at y = 0 across
 *   both LOD0 and LOD1 (`glazed_ceramic`).
 * - Four plump mahogany-gold glazed boneless chicken wings stuffed with savory
 *   diced wild mushrooms and fresh herbs peeking from the open ends, sprinkled
 *   with toasted white sesame seeds and fresh green scallion rings, with light
 *   translucent steam wisps curling above.
 * - Paired beside the platter with a tiny matching stoneware dipping dish of
 *   glossy sweet-spicy glaze (`glazed_ceramic` + `translucent_crystal`, grounded
 *   at y = 0) and a slender forged steel appetizer pick (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_mushroom_stuffed_chicken_wings';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 20;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '菌菇酿烤鸡翅',
  nameEn: 'Mushroom-Stuffed Chicken Wings',
  category: 'small_prop',
  subCategory: 'culinary_roast',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.06 }),
  serving: Object.freeze({ portions: 2, style: 'oval_stoneware_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['wings', 'chicken', 'mushroom', 'platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.11, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.11, 0.26]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the oval dark-brown glazed stoneware platter grounded strictly flush
 * at gy = 0 (`glazed_ceramic`).
 */
function buildDarkStonewarePlatter(g, pal, isLod1) {
  const cx = 25;
  const cz = 22;
  for (let z = 6; z <= 38; z += 1) {
    for (let x = 2; x <= 48; x += 1) {
      const nx = (x - cx) / 22.8;
      const nz = (z - cz) / 15.2;
      const e = Math.hypot(nx, nz);
      if (e > 1.02) continue;

      // Grounded flat foot ring at gy = 0
      if (e <= 0.78) {
        g.set(x, 0, z, pal.stoneFoot(x, 0, z), 'glazed_ceramic');
      }
      // Platter floor at gy = 1
      if (e <= 0.89) {
        g.set(x, 1, z, pal.stoneMain(x, 1, z), 'glazed_ceramic');
      }
      // Flared dark-brown stoneware rim at gy = 2..3
      if (e >= 0.79 && e <= 0.96) {
        g.set(x, 2, z, pal.stoneMain(x, 2, z), 'glazed_ceramic');
      }
      if (e >= 0.87 && e <= 1.02) {
        g.set(x, 3, z, e >= 0.96 ? pal.stoneRim(x, 3, z) : pal.stoneBright(x, 3, z), 'glazed_ceramic');
      }
      if (!isLod1 && e >= 0.95 && e <= 1.02) {
        g.set(x, 4, z, pal.stoneRim(x, 4, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts one plump mahogany-gold glazed boneless chicken wing stuffed with
 * savory diced wild mushrooms and fresh herbs peeking from the open +Z end,
 * topped with toasted sesame seeds and fresh green scallions.
 */
function stampStuffedWing(g, cx, cz, zShift, pal, isLod1) {
  const zMid = cz + zShift;

  // 1. Plump stuffed boneless wing body (z = zMid - 8 .. zMid + 6, gy = 2..8)
  for (let dz = -8; dz <= 6; dz += 1) {
    const t = (dz + 8) / 14; // 0 = tapered crispy wingtip (-Z), 1 = wide stuffed mouth (+Z)
    const rx = 1.6 + Math.sin(t * Math.PI * 0.82) * 2.1 + t * 0.6;
    const ry = 1.4 + Math.sin(t * Math.PI * 0.85) * 1.9 + t * 0.4;
    const yMid = 3.6 + Math.sin(t * Math.PI * 0.75) * 1.4;
    const xCurve = Math.sin(t * Math.PI) * 0.8;
    const rxI = Math.ceil(rx);
    const ryI = Math.ceil(ry);

    for (let dy = -ryI; dy <= ryI; dy += 1) {
      for (let dx = -rxI; dx <= rxI; dx += 1) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const gx = Math.round(cx + xCurve + dx);
        const gy = Math.round(yMid + dy);
        const gz = zMid + dz;
        if (gy < 2) continue;

        // Open stuffed mouth pocket at +Z (dz >= 5)
        if (dz >= 5 && d < 0.72) continue;

        const isTopCrest = dy >= Math.floor(ry * 0.45);
        const isSesame = !isLod1 && isTopCrest && ((gx * 13 + gz * 17) % 11 === 0);
        const isGlazeShine = !isSesame && isTopCrest && ((gx * 5 + gz * 7) % 3 === 0);
        const isCrispTip = dz <= -6;

        if (isSesame) {
          g.set(gx, gy, gz, pal.sesame(gx, gy, gz), 'matte_voxel');
        } else if (isGlazeShine) {
          g.set(gx, gy, gz, pal.wingGlazeSheen(gx, gy, gz), 'translucent_crystal');
        } else if (isCrispTip) {
          g.set(gx, gy, gz, pal.wingChar(gx, gy, gz), 'glazed_ceramic');
        } else {
          const col = isTopCrest ? pal.wingGold(gx, gy, gz) : pal.wingMahogany(gx, gy, gz);
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Savory diced wild mushrooms & chopped herbs brimming out of the +Z end (dz = 5..9)
  for (let dz = 5; dz <= 9; dz += 1) {
    const r = dz <= 7 ? 2.1 : 1.5;
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dy - 1.3) > r) continue;
        const gx = cx + dx;
        const gy = 3 + dy;
        const gz = zMid + dz;
        const hash = Math.abs(gx * 7 + gy * 11 + gz * 5) % 5;
        let col;
        if (hash === 0) col = pal.herbBright(gx, gy, gz);
        else if (hash <= 2) col = pal.shroomDark(gx, gy, gz);
        else col = pal.shroomStem(gx, gy, gz);
        g.set(gx, gy, gz, col, 'matte_voxel');
      }
    }
  }

  // 3. Fresh emerald green scallion garnish flecks across the top of the wing
  const scPts = [
    [cx, 7, zMid - 2],
    [cx + 1, 7, zMid + 1],
    [cx - 1, 7, zMid + 3],
  ];
  for (const [sx, sy, sz] of scPts) {
    g.set(sx, sy, sz, pal.scallionBright(sx, sy, sz), 'matte_voxel');
    if (!isLod1) {
      g.set(sx + 1, sy, sz, pal.scallionDeep(sx + 1, sy, sz), 'matte_voxel');
    }
  }
}

/**
 * Sculpts the tiny matching dark-brown stoneware dipping dish filled with
 * glossy sweet-spicy glaze (`glazed_ceramic` + `translucent_crystal`), a
 * slender forged steel appetizer pick, and light rising steam wisps.
 */
function buildDippingDishPickAndSteam(g, pal, isLod1) {
  // 1. Tiny dipping dish grounded flush at gy = 0 beside the platter (dx = 54, dz = 27)
  const dx0 = 54;
  const dz0 = 27;
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = dx0 + dx;
      const gz = dz0 + dz;
      if (r <= 4.4) {
        g.set(gx, 0, gz, pal.stoneFoot(gx, 0, gz), 'glazed_ceramic');
      }
      if (r <= 5.4) {
        g.set(gx, 1, gz, pal.stoneMain(gx, 1, gz), 'glazed_ceramic');
      }
      if (r >= 4.2 && r <= 6.0) {
        g.set(gx, 2, gz, pal.stoneMain(gx, 2, gz), 'glazed_ceramic');
      }
      if (r >= 4.9 && r <= 6.3) {
        g.set(gx, 3, gz, pal.stoneRim(gx, 3, gz), 'glazed_ceramic');
      }
      // Glossy sweet-spicy chili glaze pool inside dish (gy = 2..3)
      if (r < 4.2) {
        g.set(gx, 2, gz, pal.dipDeep(gx, 2, gz), 'translucent_crystal');
        if (r < 3.9) {
          const isChiliFlake = !isLod1 && ((dx * 7 + dz * 11) % 7 === 0);
          g.set(
            gx,
            3,
            gz,
            isChiliFlake ? pal.chiliFlake(gx, 3, gz) : pal.dipGlaze(gx, 3, gz),
            isChiliFlake ? 'matte_voxel' : 'translucent_crystal',
          );
        }
      }
    }
  }

  // 2. Slender forged steel appetizer pick resting cleanly at gy = 0 beside the dish
  for (let x = 47; x <= 59; x += 1) {
    const isRing = x >= 57;
    g.set(x, 0, 15, isRing ? pal.steelBright(x, 0, 15) : pal.steelMid(x, 0, 15), 'metallic_forged');
    if (isRing) {
      g.set(x, 0, 14, pal.steelBright(x, 0, 14), 'metallic_forged');
      g.set(x, 0, 16, pal.steelBright(x, 0, 16), 'metallic_forged');
    }
  }

  // 3. Light curling translucent steam wisps rising above the hot wings (gy = 10..17)
  const wisps = isLod1
    ? [
        [17, 11, 22], [18, 13, 22], [17, 15, 23],
        [32, 11, 23], [33, 13, 23], [32, 15, 22],
      ]
    : [
        [16, 10, 22], [17, 11, 22], [17, 12, 23], [18, 13, 23], [17, 14, 22], [18, 15, 22], [17, 16, 23],
        [25, 10, 21], [26, 11, 21], [25, 12, 22], [26, 13, 22], [25, 14, 21], [26, 15, 21],
        [33, 10, 23], [34, 11, 23], [33, 12, 22], [34, 13, 22], [33, 14, 23], [34, 15, 23],
      ];
  for (const [wx, wy, wz] of wisps) {
    g.set(wx, wy, wz, pal.steamWisp(wx, wy, wz), 'translucent_crystal');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stoneFoot: paint('glaze', 0x33241c),
    stoneMain: paint('glaze', 0x4a3326),
    stoneBright: paint('glaze', 0x634534),
    stoneRim: paint('glaze', 0x7a543c),

    wingMahogany: paint('glaze', 0x8a3614),
    wingGold: paint('glaze', 0xb8581c),
    wingChar: paint('glaze', 0x4f1e0c),
    wingGlazeSheen: paint('glaze', 0xd97624),
    sesame: paint('plaster', 0xf7edd2),

    shroomDark: paint('plaster', 0x4a3020),
    shroomStem: paint('plaster', 0xc9b38f),
    herbBright: paint('plaster', 0x5ca847),
    scallionDeep: paint('plaster', 0x2f7d32),
    scallionBright: paint('plaster', 0x58ba4c),

    dipDeep: paint('glaze', 0x7d190e),
    dipGlaze: paint('glaze', 0xc22b18),
    chiliFlake: paint('plaster', 0xeb3c24),

    steelMid: paint('metal', 0x9aa4b0),
    steelBright: paint('metal', 0xdce4ec),

    steamWisp: paint('glaze', 0xedf5f7),
  };

  // 1. Oval dark-brown glazed stoneware platter grounded flush at gy = 0
  buildDarkStonewarePlatter(g, pal, isLod1);

  // 2. Four plump mahogany-gold mushroom-stuffed chicken wings
  stampStuffedWing(g, 13, 22, -1, pal, isLod1);
  stampStuffedWing(g, 21, 22, 1, pal, isLod1);
  stampStuffedWing(g, 29, 22, -1, pal, isLod1);
  stampStuffedWing(g, 37, 22, 1, pal, isLod1);

  // 3. Tiny sweet-spicy glaze dipping dish, steel appetizer pick & steam wisps
  buildDippingDishPickAndSteam(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.186, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.186, y: 0.108, z: 0.132 }),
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
  name: '菌菇酿烤鸡翅',
  nameEn: 'Mushroom-Stuffed Chicken Wings',
  lore: '深褐釉椭圆粗陶盘中码放四只饱满焦亮的红褐蜜釉去骨烤鸡翅，尾端露出喷香炒野菌丁与香草，撒白芝麻与青葱碎并冒着细雾，旁配甜辣亮汁小蘸碟与锻钢小签。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'wings', 'chicken', 'mushroom', 'tavern_feast']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_voxel', 'translucent_crystal', 'metallic_forged']),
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
