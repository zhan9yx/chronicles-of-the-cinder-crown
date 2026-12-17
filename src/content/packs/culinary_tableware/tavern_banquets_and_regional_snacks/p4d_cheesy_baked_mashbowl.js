/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_cheesy_baked_mashbowl.js
 * Session 5 Phase 4 (Wave P4F12 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_cheesy_baked_mashbowl` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Cheesy Baked Mashbowl (`芝士焗薯泥碗` / `Cheesy Baked Mashbowl`):
 * - Caramel-brown glazed thick-walled twin-handled stoneware gratin bowl
 *   (`glazed_ceramic`) resting on a grained wooden trivet pad grounded flush
 *   at y = 0 across both LOD0 and LOD1.
 * - Brimming with velvety butter-cream mashed potatoes (`matte_voxel`), crowned
 *   by a bubbly golden oven-browned melted cheese crust with glistening cheese
 *   oil sheen (`translucent_crystal`), topped with crispy bacon bits, chopped
 *   green parsley, and cracked black pepper, accompanied by a broad forged
 *   metal spoon (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_cheesy_baked_mashbowl';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 22;
const GRID_D = 48;
const CX = 22;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '芝士焗薯泥碗',
  nameEn: 'Cheesy Baked Mashbowl',
  category: 'small_prop',
  subCategory: 'culinary_gratin',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 2, style: 'gratin_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['gratin', 'bowl', 'cheese', 'hot_dish', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.13, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.13, 0.28]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Stamps the warm-grained walnut wood trivet pad grounded strictly flat at gy = 0..1.
 */
function buildWoodTrivet(g, pal) {
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 16.8) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isBevel = r >= 15.6;
      g.set(x, 0, z, pal.woodDeep(x, 0, z), 'matte_voxel');
      g.set(x, 1, z, isBevel ? pal.woodEdge(x, 1, z) : pal.woodWarm(x, 1, z), 'matte_voxel');
    }
  }
}

/**
 * Sculpts the caramel-brown glazed thick-walled twin-handled baking bowl.
 */
function buildGlazedGratinBowl(g, pal) {
  // Sturdy glazed stoneware bowl foot & solid bottom (gy = 2..5)
  lathe(
    g,
    CX,
    CZ,
    [
      [2, 11.4],
      [3, 12.6],
      [4, 13.6],
      [5, 14.4],
    ],
    pal.bowlCaramel,
    'glazed_ceramic',
  );

  // Thick-walled fluted caramel-brown glazed sides (gy = 6..13)
  const profile = [
    [6, 14.9, 11.4],
    [7, 15.2, 11.8],
    [8, 15.4, 12.1],
    [9, 15.5, 12.3],
    [10, 15.5, 12.4],
    [11, 15.6, 12.5],
    [12, 15.8, 12.5],
    [13, 15.9, 12.6],
  ];

  for (const [y, rOut, rIn] of profile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);
        const rib = Math.cos(ang * 20) > 0.35;
        let col = rib ? pal.bowlHighlight(x, y, z) : pal.bowlCaramel(x, y, z);
        if (y === 13 && r <= rIn + 1.2) col = pal.bowlCreamRim(x, y, z);
        else if (y <= 7) col = pal.bowlDeep(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Twin thick glazed lug handles protruding on -X and +X (gy = 10..12)
  for (const s of [-1, 1]) {
    const xStart = s < 0 ? CX - 19 : CX + 15;
    const xEnd = s < 0 ? CX - 15 : CX + 19;
    for (let x = xStart; x <= xEnd; x += 1) {
      const distOut = Math.abs(x - (CX + s * 15));
      const halfZ = Math.max(2, Math.round(4.0 - distOut * 0.45));
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        for (let y = 10; y <= 12; y += 1) {
          // Hollow finger slot inside the ear handle
          if (distOut === 2 && Math.abs(dz) <= 1 && y === 11) continue;
          const gz = CZ + dz;
          g.set(x, y, gz, y === 12 ? pal.bowlHighlight(x, y, gz) : pal.bowlCaramel(x, y, gz), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Fills the bowl with velvety mashed potatoes and crowns it with a golden
 * bubbling oven-baked cheese gratin crust (`translucent_crystal` melted sheen),
 * crispy bacon bits, chopped parsley, and cracked black pepper.
 */
function buildMashAndCheeseGratin(g, pal, isLod1) {
  // 1. Creamy whipped mashed potato interior (gy = 6..12)
  for (let y = 6; y <= 12; y += 1) {
    const maxR = y <= 10 ? 12.2 : 12.4;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        if (Math.hypot(dx, dz) > maxR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        g.set(x, y, z, y >= 11 ? pal.mashBright(x, y, z) : pal.mashCream(x, y, z), 'matte_voxel');
      }
    }
  }

  // 2. Bubbly golden-brown oven-baked melted cheese gratin dome (gy = 13..16)
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 12.8) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const wave = Math.sin(dx * 0.55) * Math.cos(dz * 0.55);
      const domeH = Math.round(14.8 - (r / 13.0) ** 2 * 1.8 + wave * 0.85);
      for (let y = 13; y <= domeH; y += 1) {
        const isTop = y === domeH;
        const h = hash2D(x, z, 31);
        const isGratinBlister = isTop && (wave > 0.42 || (r > 9.5 && h > 0.55));
        const isMeltSheen = isTop && !isGratinBlister && (wave < -0.15 || h > 0.68);
        if (isMeltSheen) {
          // Glistening translucent melted cheese butter-oil sheen (`translucent_crystal`)
          g.set(x, y, z, h > 0.82 ? pal.cheeseOilBright(x, y, z) : pal.cheeseOilAmber(x, y, z), 'translucent_crystal');
        } else if (isGratinBlister) {
          g.set(x, y, z, pal.cheeseBroiled(x, y, z), 'matte_voxel');
        } else {
          g.set(x, y, z, y >= 14 ? pal.cheeseGold(x, y, z) : pal.cheeseCream(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 3. Melted cheese drips bubbling gently over two spots on the glazed bowl lip (`translucent_crystal`)
  const drips = [
    [CX + 11, CZ + 8],
    [CX - 10, CZ + 9],
  ];
  for (const [dx0, dz0] of drips) {
    g.set(dx0, 14, dz0, pal.cheeseOilAmber(dx0, 14, dz0), 'translucent_crystal');
    g.set(dx0, 13, dz0 + 1, pal.cheeseOilBright(dx0, 13, dz0 + 1), 'translucent_crystal');
    if (!isLod1) g.set(dx0, 12, dz0 + 1, pal.cheeseOilAmber(dx0, 12, dz0 + 1), 'translucent_crystal');
  }

  // 4. Crispy seared bacon bits scattered over the golden cheese crust
  const baconSpots = isLod1
    ? [
        [CX - 5, CZ - 4],
        [CX + 5, CZ - 3],
        [CX - 3, CZ + 5],
        [CX + 4, CZ + 5],
        [CX, CZ - 1],
      ]
    : [
        [CX - 5, CZ - 4],
        [CX + 5, CZ - 3],
        [CX - 3, CZ + 5],
        [CX + 4, CZ + 5],
        [CX, CZ - 1],
        [CX + 7, CZ + 1],
        [CX - 7, CZ + 1],
        [CX + 1, CZ - 7],
        [CX - 1, CZ + 7],
      ];

  for (const [bx, bz] of baconSpots) {
    let topY = 14;
    for (let y = 17; y >= 13; y -= 1) {
      if (g.isSolid(bx, y, bz)) {
        topY = y + 1;
        break;
      }
    }
    if (topY >= GRID_H - 1) continue;
    g.set(bx, topY, bz, pal.baconCrisp(bx, topY, bz), 'matte_voxel');
    g.set(bx + 1, topY, bz, pal.baconDark(bx + 1, topY, bz), 'matte_voxel');
    if (!isLod1) {
      g.set(bx, topY, bz + 1, pal.baconStreak(bx, topY, bz + 1), 'matte_voxel');
    }
  }

  // 5. Chopped fresh green parsley & cracked black pepper flecks
  const parsleySpots = isLod1
    ? [[CX - 2, CZ - 2], [CX + 3, CZ + 2], [CX - 5, CZ + 3], [CX + 3, CZ - 5]]
    : [[CX - 2, CZ - 2], [CX + 3, CZ + 2], [CX - 5, CZ + 3], [CX + 3, CZ - 5], [CX + 1, CZ + 4], [CX - 4, CZ - 6], [CX + 6, CZ - 2], [CX - 6, CZ - 1]];
  for (const [px, pz] of parsleySpots) {
    for (let y = 17; y >= 13; y -= 1) {
      if (g.isSolid(px, y, pz)) {
        const ty = Math.min(GRID_H - 2, y + 1);
        g.set(px, ty, pz, pal.parsleyBright(px, ty, pz), 'matte_voxel');
        if (!isLod1) g.set(px + 1, ty, pz, pal.parsleyDark(px + 1, ty, pz), 'matte_voxel');
        break;
      }
    }
  }

  // Cracked black pepper specks in LOD0
  if (!isLod1) {
    for (let dz = -10; dz <= 10; dz += 2) {
      for (let dx = -10; dx <= 10; dx += 2) {
        if (Math.hypot(dx, dz) > 10.5) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (hash2D(x, z, 83) < 0.86) continue;
        for (let y = 16; y >= 13; y -= 1) {
          if (g.isSolid(x, y, z)) {
            g.set(x, y, z, pal.pepperCrack(x, y, z), 'matte_voxel');
            break;
          }
        }
      }
    }
  }
}

/**
 * Sculpts a broad forged metal serving spoon resting neatly beside the right
 * edge of the wooden trivet (`metallic_forged`, grounded flush at gy = 0..2).
 */
function buildBroadMetalSpoon(g, pal) {
  const sx = 46;
  // Tapered forged handle (z = 8..25)
  for (let z = 8; z <= 25; z += 1) {
    const halfW = z <= 13 ? 1 : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const gx = sx + dx;
      g.set(gx, 0, z, pal.spoonDark(gx, 0, z), 'metallic_forged');
      g.set(gx, 1, z, pal.spoonSilver(gx, 1, z), 'metallic_forged');
    }
  }
  // Broad dished oval spoon bowl (z = 26..38, centered at z = 32)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = Math.hypot(dx / 3.2, dz / 6.0);
      if (d > 1.02) continue;
      const gx = sx + dx;
      const gz = 32 + dz;
      const isRim = d >= 0.68;
      g.set(gx, 0, gz, pal.spoonDark(gx, 0, gz), 'metallic_forged');
      if (isRim) {
        g.set(gx, 1, gz, pal.spoonSilver(gx, 1, gz), 'metallic_forged');
        g.set(gx, 2, gz, pal.spoonBright(gx, 2, gz), 'metallic_forged');
      } else {
        g.set(gx, 1, gz, pal.spoonBright(gx, 1, gz), 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    woodWarm: paint('timber', 0x8f5f38),
    woodEdge: paint('timber', 0x734928),
    woodDeep: paint('timber', 0x57361c),

    bowlCaramel: paint('glaze', 0x824822),
    bowlHighlight: paint('glaze', 0xa66230),
    bowlDeep: paint('glaze', 0x5c3015),
    bowlCreamRim: paint('glaze', 0xe8d9be),

    mashCream: paint('plaster', 0xf0e3c4),
    mashBright: paint('plaster', 0xfaf2dc),

    cheeseGold: paint('plaster', 0xf0ba37),
    cheeseCream: paint('plaster', 0xf7d76e),
    cheeseBroiled: paint('plaster', 0xb8621a),
    cheeseOilBright: paint('glaze', 0xffd23f),
    cheeseOilAmber: paint('glaze', 0xe69819),

    baconCrisp: paint('fur', 0x993026),
    baconDark: paint('fur', 0x6b1d17),
    baconStreak: paint('plaster', 0xe0b59c),

    parsleyDark: paint('silk', 0x247832),
    parsleyBright: paint('silk', 0x56c45e),
    pepperCrack: paint('ashlar', 0x29231f),

    spoonSilver: paint('metal', 0xd0d9e3),
    spoonBright: paint('metal', 0xe8eff5),
    spoonDark: paint('metal', 0x8e9aa8),
  };

  // 1. Grained wooden trivet pad grounded flat at gy = 0
  buildWoodTrivet(g, pal);

  // 2. Caramel-brown glazed thick-walled twin-handled gratin bowl
  buildGlazedGratinBowl(g, pal);

  // 3. Mashed potatoes, bubbling golden cheese gratin, bacon bits, parsley & pepper
  buildMashAndCheeseGratin(g, pal, isLod1);

  // 4. Broad forged metal serving spoon alongside the trivet
  buildBroadMetalSpoon(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.144 }),
  max: Object.freeze({ x: 0.162, y: 0.108, z: 0.144 }),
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
  name: '芝士焗薯泥碗',
  nameEn: 'Cheesy Baked Mashbowl',
  lore: '焦糖褐釉双耳厚壁烤碗稳坐于木纹隔热垫上，碗内盛满绵密奶白土豆泥，顶层烤出拉丝微焦的金黄起司焗壳与融芝油光，撒焦脆培根丁、鲜绿欧芹碎与黑胡椒粒，旁配一把锻钢宽勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'gratin', 'cheese', 'bowl', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal', 'metallic_forged']),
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
