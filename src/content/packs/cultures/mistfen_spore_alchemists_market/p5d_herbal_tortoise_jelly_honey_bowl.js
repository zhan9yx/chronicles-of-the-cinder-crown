/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/p5d_herbal_tortoise_jelly_honey_bowl.js
 * Session 5 Phase 5 (Wave P5F08 / Seat neon02) standalone Culinary V3.2 module:
 * `c4_mf_dish_herbal_tortoise_jelly_honey_bowl` (pack_c4_culture_mistfen_spore_alchemists_market).
 *
 * Sculpted Celadon Lotus-Bowl Honeysuckle-Honey Glazed Herbal Tortoise Jelly
 * (`青瓷莲纹碗金银花蜜淋龟苓膏` / `Celadon Lotus-Bowl Honeysuckle-Honey Glazed Herbal Tortoise Jelly`):
 * - Slatted aged-bamboo dessert coaster tray with dark rattan-bound border grounded
 *   strictly flush at y = 0 (`matte_voxel`).
 * - Mistfen pale-celadon porcelain shallow bowl sculpted with ten overlapping lotus
 *   petal reliefs and subtle warm crackle lip (`glazed_ceramic`).
 * - Filled with neatly cut glossy obsidian-black herbal tortoise jelly cubes
 *   (`glazed_ceramic`) drenched in ribbons and pools of translucent golden
 *   honeysuckle honey (`translucent_crystal`), crowned with delicate white-and-gold
 *   honeysuckle blossoms and herbal leaves (`matte_voxel`).
 * - Paired with a matching celadon porcelain spoon resting obliquely on the rim
 *   and a miniature celadon honey drizzler pitcher on the bamboo tray corner.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_mf_dish_herbal_tortoise_jelly_honey_bowl';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_mistfen_spore_alchemists_market';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 28;
const GRID_D = 52;

const BOWL_X = 24;
const BOWL_Z = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '青瓷莲纹碗金银花蜜淋龟苓膏',
  nameEn: 'Celadon Lotus-Bowl Honeysuckle-Honey Glazed Herbal Tortoise Jelly',
  category: 'small_prop',
  subCategory: 'culinary_dessert',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.090 }),
  serving: Object.freeze({ portions: 1, style: 'celadon_lotus_bowl_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['celadon_bowl', 'tortoise_jelly', 'honeysuckle_honey', 'herbal_dessert', 'mistfen', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.14, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.14, 0.25]),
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
 * Stamps the slatted aged-bamboo dessert saucer tray grounded flush at gy = 0.
 */
function buildBambooSaucerTray(g, pal) {
  const minX = 6;
  const maxX = 49;
  const minZ = 5;
  const maxZ = 45;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 7 && z < minZ + 7 ? Math.hypot(minX + 7 - x, minZ + 7 - z) : 0) ||
          (x > maxX - 7 && z < minZ + 7 ? Math.hypot(x - (maxX - 7), minZ + 7 - z) : 0) ||
          (x < minX + 7 && z > maxZ - 7 ? Math.hypot(minX + 7 - x, z - (maxZ - 7)) : 0) ||
          (x > maxX - 7 && z > maxZ - 7 ? Math.hypot(x - (maxX - 7), z - (maxZ - 7)) : 0);
        if (cornerDist > 7.2 - inset * 0.6) continue;

        const isBorder = x <= minX + 1 || x >= maxX - 1 || z <= minZ + 1 || z >= maxZ - 1 || cornerDist > 5.8;
        const isSlatGroove = y === 2 && (z % 4 === 0);
        let col;
        if (y === 0 || isBorder) {
          col = pal.bambooRim(x, y, z);
        } else if (isSlatGroove) {
          col = pal.bambooDark(x, y, z);
        } else {
          col = hash3(x >> 2, y, z) > 0.6 ? pal.bambooLight(x, y, z) : pal.bambooBase(x, y, z);
        }
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Outer radius profile of the celadon lotus-petal shallow bowl (gy = 3..16).
 */
function lotusBowlRadiusAt(y, ang) {
  if (y <= 4) return 7.6; // recessed foot ring
  const t = (y - 4) / 12; // 0..1
  const base = 8.0 + Math.sin(t * Math.PI * 0.52) * 6.4; // flares to ~14.4
  // 10-petal lotus relief undulation around exterior
  const petalWave = Math.abs(Math.sin(ang * 5)) * (0.45 + t * 0.45);
  return base + petalWave;
}

/**
 * Sculpts the celadon lotus-petal shallow bowl, neatly diced obsidian-black
 * herbal tortoise jelly cubes, golden honeysuckle honey drizzle, and blossoms.
 */
function buildCeladonLotusBowlAndJelly(g, pal) {
  // 1. Recessed stoneware foot & ten-petal celadon lotus bowl walls (gy = 3..16)
  for (let y = 3; y <= 16; y += 1) {
    const span = 16;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const r = Math.hypot(dx, dz);
        const rOut = lotusBowlRadiusAt(y, ang);
        if (r > rOut) continue;
        const rIn = y <= 5 ? -1 : rOut - 1.75;
        if (r < rIn) continue;

        const x = BOWL_X + dx;
        const z = BOWL_Z + dz;

        if (y === 3) {
          // Unglazed stoneware foot ring
          setSafe(g, x, y, z, pal.footClay(x, y, z), 'matte_voxel');
        } else {
          // Carved lotus petal valley vs crest shading in celadon glaze
          const petalCrest = Math.abs(Math.sin(ang * 5));
          const isRim = y === 16;
          let col;
          if (isRim) {
            col = pal.celadonRim(x, y, z);
          } else if (petalCrest < 0.22 && r >= rOut - 1.1) {
            col = pal.celadonGroove(x, y, z);
          } else if (petalCrest > 0.78 || y >= 14) {
            col = pal.celadonLight(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.65 ? pal.celadonLight(x, y, z) : pal.celadonBase(x, y, z);
          }
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Glossy obsidian-black herbal tortoise jelly cubes & golden honey pools (gy = 6..15)
  for (let y = 6; y <= 15; y += 1) {
    const maxR = y <= 11 ? 11.2 : (y === 12 ? 11.4 : (y === 13 ? 10.6 : (y === 14 ? 8.8 : 6.2)));
    const span = Math.ceil(maxR) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > maxR) continue;
        const x = BOWL_X + dx;
        const z = BOWL_Z + dz;

        // Diamond-rotated cube grid so tortoise jelly reads as cleanly diced translucent-black blocks
        const u = dx + dz;
        const v = dx - dz;
        const inCutGroove = (Math.abs(u) % 6 === 0) || (Math.abs(v) % 6 === 0);
        const blockHash = hash3(Math.floor(u / 6), 1, Math.floor(v / 6));
        const blockTopY = 12 + Math.floor(blockHash * 3.6); // staggered cube tops gy = 12..15

        if (y <= 11) {
          // Lower jelly bed & honey-filled interstices
          if (inCutGroove && y >= 10) {
            setSafe(g, x, y, z, pal.honeyAmber(x, y, z), 'translucent_crystal');
          } else {
            setSafe(g, x, y, z, pal.jellyDeep(x, y, z), 'glazed_ceramic');
          }
        } else if (y <= blockTopY) {
          if (inCutGroove) {
            if (y <= 13) {
              // Translucent golden honeysuckle honey pooling between jelly cubes
              setSafe(g, x, y, z, y === 13 ? pal.honeyBright(x, y, z) : pal.honeyAmber(x, y, z), 'translucent_crystal');
            }
          } else {
            // Glossy obsidian-black tortoise jelly cube with subtle espresso-brown edge highlight
            const isCubeEdge = (Math.abs(u) % 6 === 1 || Math.abs(v) % 6 === 1) && y === blockTopY;
            const col = isCubeEdge ? pal.jellyHighlight(x, y, z) : pal.jellyBlack(x, y, z);
            setSafe(g, x, y, z, col, 'glazed_ceramic');
          }
        }
      }
    }
  }

  // 3. Glossy drizzled ribbons of golden honeysuckle honey across the top jelly mound (gy = 14..16)
  for (let s = -7; s <= 7; s += 1) {
    const hx = BOWL_X + s;
    const hz1 = BOWL_Z + Math.round(Math.sin(s * 0.55) * 4.5);
    const hz2 = BOWL_Z - 2 + Math.round(Math.cos(s * 0.5) * 4.0);
    const hy = Math.hypot(s, hz1 - BOWL_Z) < 6.5 ? 16 : 15;
    setSafe(g, hx, hy, hz1, pal.honeyBright(hx, hy, hz1), 'translucent_crystal');
    setSafe(g, hx, hy - 1, hz1, pal.honeyAmber(hx, hy - 1, hz1), 'translucent_crystal');
    if (Math.abs(s) <= 5) {
      setSafe(g, hx, 15, hz2, pal.honeyBright(hx, 15, hz2), 'translucent_crystal');
    }
  }

  // 4. Twin-toned white-and-gold honeysuckle blossoms & herbal leaves atop jelly (gy = 16..18)
  const flowers = [
    { cx: BOWL_X - 2, cy: 16, cz: BOWL_Z + 1 },
    { cx: BOWL_X + 2, cy: 16, cz: BOWL_Z - 2 },
  ];
  for (const fl of flowers) {
    setSafe(g, fl.cx, fl.cy, fl.cz, pal.flowerGold(fl.cx, fl.cy, fl.cz), 'matte_voxel');
    setSafe(g, fl.cx + 1, fl.cy + 1, fl.cz, pal.flowerWhite(fl.cx + 1, fl.cy + 1, fl.cz), 'matte_voxel');
    setSafe(g, fl.cx - 1, fl.cy + 1, fl.cz, pal.flowerWhite(fl.cx - 1, fl.cy + 1, fl.cz), 'matte_voxel');
    setSafe(g, fl.cx, fl.cy + 1, fl.cz + 1, pal.flowerGold(fl.cx, fl.cy + 1, fl.cz + 1), 'matte_voxel');
    setSafe(g, fl.cx, fl.cy + 1, fl.cz - 1, pal.flowerWhite(fl.cx, fl.cy + 1, fl.cz - 1), 'matte_voxel');
  }
  // Two crisp emerald herbal leaves tucked beside blossoms
  const leafPts = [
    [-4, 16, 2], [-5, 16, 3], [-4, 16, 3],
    [4, 16, -3], [5, 16, -3], [4, 16, -2],
  ];
  for (const [dx, y, dz] of leafPts) {
    setSafe(g, BOWL_X + dx, y, BOWL_Z + dz, pal.herbLeaf(BOWL_X + dx, y, BOWL_Z + dz), 'matte_voxel');
  }
}

/**
 * Sculpts the matching celadon porcelain spoon resting across the bowl rim
 * and a miniature celadon honey drizzler jug on the bamboo tray corner.
 */
function buildCeladonSpoonAndHoneyJug(g, pal) {
  // 1. Celadon porcelain Chinese-style spoon resting obliquely on +X/-Z rim (gy = 15..22)
  // Spoon bowl dipped inside the right side of the bowl (x = 30..34, z = 20..24, gy = 15..16)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 2.4) continue;
      const x = BOWL_X + 7 + dx;
      const z = BOWL_Z - 3 + dz;
      const isEdge = r > 1.3;
      setSafe(g, x, isEdge ? 16 : 15, z, pal.celadonLight(x, 16, z), 'glazed_ceramic');
    }
  }
  // Curved celadon handle extending up and out over the rim (gy = 16..22)
  for (let s = 0; s <= 10; s += 1) {
    const sx = BOWL_X + 9 + Math.round(s * 0.85);
    const sy = 16 + Math.round(s * 0.55);
    const sz = BOWL_Z - 4 - Math.round(s * 0.45);
    setSafe(g, sx, sy, sz, pal.celadonLight(sx, sy, sz), 'glazed_ceramic');
    setSafe(g, sx, sy, sz + 1, pal.celadonBase(sx, sy, sz + 1), 'glazed_ceramic');
  }

  // 2. Miniature celadon honeysuckle-honey drizzler jug on front-right tray corner (gy = 3..13)
  const jx = 42;
  const jz = 35;
  for (let y = 3; y <= 12; y += 1) {
    let rOut;
    if (y === 3) rOut = 3.4;
    else if (y <= 7) rOut = 3.8 + Math.sin(((y - 3) / 4) * Math.PI * 0.7) * 1.1;
    else if (y <= 10) rOut = 4.2 - (y - 7) * 0.45;
    else rOut = 3.2 + (y - 10) * 0.3;

    const rIn = y <= 4 ? -1 : Math.max(0, rOut - 1.2);
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = jx + dx;
        const z = jz + dz;
        if (r >= rIn) {
          const col = y === 12
            ? pal.celadonRim(x, y, z)
            : (y <= 4 ? pal.celadonGroove(x, y, z) : pal.celadonBase(x, y, z));
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        } else if (y <= 11) {
          setSafe(g, x, y, z, y >= 10 ? pal.honeyBright(x, y, z) : pal.honeyAmber(x, y, z), 'translucent_crystal');
        }
      }
    }
  }
  // Tiny curved celadon handle on mini honey jug (+X side, gy = 6..11)
  for (let y = 6; y <= 11; y += 1) {
    const ext = (y === 6 || y === 11) ? 4 : 6;
    setSafe(g, jx + ext, y, jz, pal.celadonLight(jx + ext, y, jz), 'glazed_ceramic');
    if (y === 6 || y === 11) {
      setSafe(g, jx + 5, y, jz, pal.celadonBase(jx + 5, y, jz), 'glazed_ceramic');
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
    bambooBase: paint('timber', 0x9c7b46),
    bambooLight: paint('plaster', 0xc4a46a),
    bambooDark: paint('timber', 0x6b5028),
    bambooRim: paint('timber', 0x453116),
    footClay: paint('plaster', 0xb5a48b),

    celadonBase: paint('glaze', 0x7cb09e),
    celadonLight: paint('glaze', 0xa7d4c4),
    celadonGroove: paint('glaze', 0x4d7d6d),
    celadonRim: paint('glaze', 0xc9b48d),

    jellyBlack: paint('glaze', 0x1a1310),
    jellyDeep: paint('glaze', 0x2b1b12),
    jellyHighlight: paint('glaze', 0x4d311f),

    honeyAmber: paint('glaze', 0xd98414),
    honeyBright: paint('glaze', 0xffbf2e),

    flowerWhite: paint('plaster', 0xfcf8eb),
    flowerGold: paint('plaster', 0xf5c842),
    herbLeaf: paint('plaster', 0x3b8038),
  };

  // 1. Slatted aged-bamboo dessert saucer tray grounded flush at gy = 0
  buildBambooSaucerTray(g, pal);

  // 2. Mistfen celadon lotus-petal bowl with diced tortoise jelly & golden honey
  buildCeladonLotusBowlAndJelly(g, pal);

  // 3. Matching celadon porcelain spoon & miniature honey drizzler jug
  buildCeladonSpoonAndHoneyJug(g, pal);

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
  min: Object.freeze({ x: -0.132, y: 0, z: -0.123 }),
  max: Object.freeze({ x: 0.132, y: 0.138, z: 0.123 }),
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
  name: '青瓷莲纹碗金银花蜜淋龟苓膏',
  nameEn: 'Celadon Lotus-Bowl Honeysuckle-Honey Glazed Herbal Tortoise Jelly',
  lore: '盛于雾沼青瓷莲瓣浅碗中的乌亮龟苓膏切块，淋上晶莹野生金银花蜜并缀金银花瓣，配青瓷小勺、竹制托盘与袖珍青瓷蜜壶，清甜回甘。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'celadon_bowl', 'tortoise_jelly', 'honeysuckle_honey', 'mistfen']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'translucent_crystal', 'matte_voxel']),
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
