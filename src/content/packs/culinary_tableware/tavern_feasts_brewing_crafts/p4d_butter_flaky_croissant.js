/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_butter_flaky_croissant.js
 * Session 5 Phase 4 (Wave P4F25 / Seat neon02) standalone Culinary V3.2 module:
 * `c7_tav_butter_flaky_croissant` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Butter Flaky Croissant (`黄油酥皮可颂` / `Butter Flaky Croissant`):
 * - Oval cream-glazed porcelain breakfast plate with cobalt-blue rim trim,
 *   grounded strictly flush at y = 0 (`glazed_ceramic`).
 * - Two curved laminated golden-amber butter croissants with crisp layered
 *   pastry ridges, egg-wash sheen (`glazed_ceramic`), and scattered flaky crumbs
 *   across the plate.
 * - Accompanied by a curled pat of pale-yellow cultured butter, a tiny clear
 *   glass pot of glowing apricot jam (`translucent_crystal`), and a forged
 *   brass-handled butter knife (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_butter_flaky_croissant';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 22;
const GRID_D = 44;
const CX = 29;
const CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黄油酥皮可颂',
  nameEn: 'Butter Flaky Croissant',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 2, style: 'porcelain_breakfast_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['croissant', 'pastry', 'butter', 'jam', 'breakfast', 'tavern', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.08, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.08, 0.22]),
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
 * Stamps the oval cream-glazed porcelain breakfast plate with cobalt-blue trim,
 * grounded strictly flush at gy = 0 (`glazed_ceramic`).
 */
function buildPorcelainBreakfastPlate(g, pal, isLod1) {
  // 1. Grounded oval foot ring (gy = 0..1)
  for (let z = 4; z <= 40; z += 1) {
    for (let x = 4; x <= 54; x += 1) {
      const dFoot = Math.hypot((x - CX) / 17.5, (z - CZ) / 12.2);
      if (dFoot <= 1.0 && dFoot >= 0.84) {
        setSafe(g, x, 0, z, pal.porcelainShadow(x, 0, z), 'glazed_ceramic');
      }
      if (dFoot <= 1.02) {
        setSafe(g, x, 1, z, pal.porcelainCream(x, 1, z), 'glazed_ceramic');
      }
    }
  }

  // 2. Plate well floor (gy = 2) and flared lip rim (gy = 3..4)
  for (let z = 4; z <= 40; z += 1) {
    for (let x = 4; x <= 54; x += 1) {
      const d = Math.hypot((x - CX) / 24.0, (z - CZ) / 17.2);
      if (d > 1.0) continue;

      if (d <= 0.78) {
        const isInnerStripe = !isLod1 && d >= 0.72 && d <= 0.77;
        const col = isInnerStripe ? pal.cobaltTrim(x, 2, z) : pal.porcelainCream(x, 2, z);
        setSafe(g, x, 2, z, col, 'glazed_ceramic');
      } else if (d <= 0.90) {
        setSafe(g, x, 2, z, pal.porcelainShadow(x, 2, z), 'glazed_ceramic');
        setSafe(g, x, 3, z, pal.porcelainCream(x, 3, z), 'glazed_ceramic');
      } else {
        setSafe(g, x, 3, z, pal.porcelainShadow(x, 3, z), 'glazed_ceramic');
        const isCobaltEdge = d >= 0.945;
        setSafe(
          g,
          x,
          4,
          z,
          isCobaltEdge ? pal.cobaltTrim(x, 4, z) : pal.porcelainBright(x, 4, z),
          'glazed_ceramic',
        );
      }
    }
  }
}

/**
 * Sculpts a single curved laminated golden-amber butter croissant with crisp
 * layered pastry ridges and egg-wash sheen.
 */
function buildCroissant(g, pal, centerX, centerZ, arcRadius, startAng, endAng, scale, isLod1) {
  const steps = 32;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0..1 from horn tip to horn tip
    const ang = startAng + (endAng - startAng) * t;
    const cx = centerX + Math.cos(ang) * arcRadius;
    const cz = centerZ + Math.sin(ang) * arcRadius;

    // Classic plump center belly tapering to crisp pointed horn tips
    const profile = Math.sin(t * Math.PI);
    // 5 overlapping laminated pastry segments creating crisp ridges
    const segmentPhase = (t * 5) % 1;
    const ridgeBoost = Math.sin(segmentPhase * Math.PI) * 0.55;
    const isFoldSeam = segmentPhase < 0.14 || segmentPhase > 0.88;

    const rHoriz = (1.1 + profile * 3.1 + ridgeBoost * profile) * scale;
    const rVert = (1.0 + profile * 2.8 + ridgeBoost * profile * 0.8) * scale;
    const baseY = 3.2 + profile * 2.4;

    const span = Math.ceil(rHoriz) + 1;
    const vSpan = Math.ceil(rVert) + 1;
    for (let dy = -vSpan; dy <= vSpan; dy += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const d = Math.hypot(dx / rHoriz, dy / rVert, dz / rHoriz);
          if (d > 1.0) continue;
          const x = Math.round(cx + dx);
          const y = Math.max(3, Math.round(baseY + dy));
          const z = Math.round(cz + dz);

          const h = hash3(x, y, z);
          const isTopCrust = dy >= rVert * 0.45 && d > 0.72;
          if (isFoldSeam && d > 0.65) {
            // Pale buttery laminated dough peeking inside the pastry folds
            setSafe(g, x, y, z, pal.pastryButter(x, y, z), 'matte_voxel');
          } else if (isTopCrust && !isLod1 && h > 0.48) {
            // Egg-wash toasted golden-amber glaze along the crisp ridge crests
            const gCol = profile > 0.65 ? pal.pastryAmberGlaze(x, y, z) : pal.pastryGold(x, y, z);
            setSafe(g, x, y, z, gCol, 'glazed_ceramic');
          } else {
            const col = profile < 0.25 || h < 0.25
              ? pal.pastryToasted(x, y, z)
              : (h > 0.65 ? pal.pastryGold(x, y, z) : pal.pastryAmber(x, y, z));
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the curled pat of pale yellow cultured butter, tiny clear glass pot
 * of translucent apricot jam with brass spoon, brass-handled butter knife, and
 * scattered flaky pastry crumbs.
 */
function buildButterJamKnifeAndCrumbs(g, pal, isLod1) {
  // 1. Curled pat of pale yellow cultured butter (x = 39, z = 25, gy = 3..6)
  const bx = 39;
  const bz = 25;
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const ang = t * Math.PI * 2.1;
    const rad = 0.6 + t * 2.2;
    const x = Math.round(bx + Math.cos(ang) * rad);
    const z = Math.round(bz + Math.sin(ang) * rad);
    const topY = 4 + Math.round((1 - t * 0.5) * 2.1);
    for (let y = 3; y <= topY; y += 1) {
      const col = y === topY ? pal.butterLight(x, y, z) : pal.butterCultured(x, y, z);
      setSafe(g, x, y, z, col, 'matte_voxel');
    }
  }

  // 2. Tiny clear glass pot of glowing apricot jam (x = 41, z = 14, gy = 3..9)
  const jx = 41;
  const jz = 14;
  for (let y = 3; y <= 9; y += 1) {
    const rOut = y === 3 ? 3.5 : (y <= 7 ? 4.1 : (y === 8 ? 3.7 : 3.9));
    const rIn = y === 3 ? -1 : rOut - 1.05;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = jx + dx;
        const z = jz + dz;
        if (r >= rIn) {
          const col = y === 9 ? pal.glassGleam(x, y, z) : pal.glassClear(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else if (y <= 7) {
          const h = hash3(x, y, z);
          const col = h > 0.72
            ? pal.jamChunk(x, y, z)
            : (y === 7 ? pal.jamBright(x, y, z) : pal.jamApricot(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
  // Tiny brass jam spoon resting upright in the apricot jam pot (gy = 6..12)
  for (let i = 0; i <= 6; i += 1) {
    const sx = jx + Math.round(i * 0.35);
    const sz = jz - Math.round(i * 0.25);
    setSafe(g, sx, 6 + i, sz, i >= 5 ? pal.brassBright(sx, 6 + i, sz) : pal.brassDark(sx, 6 + i, sz), 'metallic_forged');
  }

  // 3. Brass-handled butter knife resting along the front edge of the plate (x = 23..45, z = 32..33, gy = 3..4)
  // Rounded silver-steel spreader blade (x = 23..33)
  for (let x = 23; x <= 33; x += 1) {
    const zSpan = x <= 25 ? 0 : 1;
    for (let dz = 0; dz <= zSpan; dz += 1) {
      const z = 32 + dz;
      const col = dz === 0 ? pal.steelBright(x, 3, z) : pal.steelMid(x, 3, z);
      setSafe(g, x, 3, z, col, 'metallic_forged');
    }
  }
  // Burnished brass bolster & contoured brass handle (x = 34..45)
  for (let x = 34; x <= 45; x += 1) {
    const isBolster = x === 34 || x === 35;
    for (let y = 3; y <= 4; y += 1) {
      for (let z = 32; z <= 33; z += 1) {
        if (y === 4 && z === 33 && !isBolster && x < 43) continue;
        const col = isBolster || x >= 44 ? pal.brassBright(x, y, z) : pal.brassDark(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 4. Scattered flaky golden pastry crumbs across the porcelain plate (LOD0)
  if (!isLod1) {
    const crumbs = [
      [14, 28], [17, 30], [21, 29], [28, 28], [32, 26],
      [34, 19], [29, 13], [16, 12], [11, 20], [33, 29],
    ];
    for (let i = 0; i < crumbs.length; i += 1) {
      const [cx, cz] = crumbs[i];
      const col = i % 2 === 0 ? pal.pastryGold(cx, 3, cz) : pal.pastryAmber(cx, 3, cz);
      setSafe(g, cx, 3, cz, col, 'matte_voxel');
    }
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
    porcelainCream: paint('glaze', 0xf2eadc),
    porcelainBright: paint('glaze', 0xfaf6ed),
    porcelainShadow: paint('glaze', 0xd6cbb8),
    cobaltTrim: paint('glaze', 0x244c8c),

    pastryGold: paint('plaster', 0xe0a238),
    pastryAmber: paint('plaster', 0xc27622),
    pastryToasted: paint('timber', 0x944d15),
    pastryAmberGlaze: paint('glaze', 0xd48524),
    pastryButter: paint('plaster', 0xf2d485),

    butterCultured: paint('plaster', 0xedd77c),
    butterLight: paint('plaster', 0xf7eaab),

    glassClear: paint('glaze', 0xdaf0f8),
    glassGleam: paint('glaze', 0xf2fbff),

    jamApricot: paint('glaze', 0xe67c19),
    jamBright: paint('glaze', 0xf7a42c),
    jamChunk: paint('glaze', 0xb84c0e),

    steelBright: paint('metal', 0xd6dde6),
    steelMid: paint('metal', 0x9aa4b0),
    brassBright: paint('metal', 0xdca944),
    brassDark: paint('metal', 0xa67924),
  };

  // 1. Oval cream-glazed porcelain breakfast plate with cobalt trim at gy = 0..4
  buildPorcelainBreakfastPlate(g, pal, isLod1);

  // 2. Two curved laminated golden-amber butter croissants nestled on the plate
  buildCroissant(g, pal, 24, 24, 9.2, -2.65, -0.55, 1.0, isLod1);
  buildCroissant(g, pal, 23, 18, 8.6, 0.55, 2.55, 0.94, isLod1);

  // 3. Cultured butter curl, clear glass apricot jam pot, brass butter knife & crumbs
  buildButterJamKnifeAndCrumbs(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.144, y: 0.078, z: 0.102 }),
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
  name: '黄油酥皮可颂',
  nameEn: 'Butter Flaky Croissant',
  lore: '钴蓝镶边的奶白釉椭圆瓷早餐盘上，并卧着两枚层叠酥脆的金琥珀黄油可颂与散落酥屑，旁配卷花淡黄发酵黄油、晶莹玻璃杏子果酱小罐与黄铜柄黄油抹刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'croissant', 'pastry', 'butter', 'breakfast']),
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
    maxVertices: 36000,
    declaredVertices: 18000,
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
