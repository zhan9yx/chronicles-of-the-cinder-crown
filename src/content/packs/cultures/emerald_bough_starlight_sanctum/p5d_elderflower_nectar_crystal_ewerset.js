/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/p5d_elderflower_nectar_crystal_ewerset.js
 * Session 5 Phase 5 - Wave P5F07 (Fluorite Blossom-Neck Ewer Set of Elderflower Nectar).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c4_eb_dish_elderflower_nectar_crystal_ewerset`
 * (`pack_c4_culture_emerald_bough_starlight_sanctum`):
 * - Leaf-shaped moon-silver filigree serving tray with raised vine border and
 *   central engraved rib, grounded strictly flush at y = 0 across both LOD0
 *   and LOD1 (`metallic_forged`).
 * - Tall translucent moon-white fluorite blossom-neck ewer with bulbous belly,
 *   slender tapered neck, six-petal lily-blossom pouring lip, silver botanical
 *   S-curve handle, and golden elderflower nectar core (`translucent_crystal`).
 * - Paired with two turned celadon-jade tasting cups filled with clear
 *   elderflower nectar (`glazed_ceramic`) and a tiny jade blossom dish holding
 *   luminous morning-dew elderflower clusters (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_eb_dish_elderflower_nectar_crystal_ewerset';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_emerald_bough_starlight_sanctum';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 52;
const GRID_D = 54;
const CX = 29;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '莹石花颈壶接骨木花蜜露饮',
  nameEn: 'Fluorite Blossom-Neck Ewer Set of Elderflower Nectar',
  category: 'dish_tableware',
  subCategory: 'culinary_emerald_nectar_ewerset',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled_morning_dew', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 2, style: 'fluorite_ewer_jade_cups_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ewer', 'fluorite', 'jade_cup', 'elderflower', 'nectar', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.27, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.27, 0.28]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the scalloped leaf-shaped moon-silver filigree serving tray
 * grounded strictly flush at gy = 0..2 with raised vine rim and engraved leaf veins.
 */
function buildSilverLeafTray(g, pal) {
  for (let dx = -24; dx <= 24; dx++) {
    for (let dz = -21; dz <= 21; dz++) {
      const angle = Math.atan2(dz, dx);
      // Graceful 6-lobe botanical leaf-petal tray contour
      const lobe = 1.0 + 0.07 * Math.cos(angle * 6);
      const nx = dx / (22.5 * lobe);
      const nz = dz / (19.5 * lobe);
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;

      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isRim = d >= 0.89;
      const isVein = Math.abs(dz) <= 1 || (Math.abs(Math.abs(dz) - Math.abs(dx) * 0.65) < 0.85 && d < 0.84);

      // Base grounded strictly at gy = 0..1
      g.set(x, 0, z, isRim ? pal.silverDeep : pal.silverDark, 'metallic_forged');
      g.set(x, 1, z, isVein ? pal.silverBright : pal.silverMid, 'metallic_forged');

      // Raised vine-work silver gallery rim at gy = 2..3
      if (isRim) {
        const rimWave = Math.sin(angle * 12) > 0;
        g.set(x, 2, z, rimWave ? pal.silverBright : pal.silverMid, 'metallic_forged');
        if (d >= 0.94 && rimWave) {
          g.set(x, 3, z, pal.silverHighlight, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * 2. Builds the tall translucent moon-white fluorite blossom-neck ewer positioned
 * at the back-left focal point (`ex = CX - 6, ez = CZ - 4`), with silver foot collar,
 * glowing golden elderflower nectar belly, slender neck, 6-petal lily-blossom lip,
 * and botanical silver S-curve handle.
 */
function buildFluoriteBlossomEwer(g, pal) {
  const ex = CX - 6;
  const ez = CZ - 4;

  // Silver filigree pedestal foot collar (gy = 2..5)
  for (let y = 2; y <= 5; y++) {
    const outerR = y === 2 ? 7.4 : (y === 3 ? 6.6 : (y === 4 ? 5.8 : 6.4));
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = ex + dx;
        const z = ez + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y === 5 ? pal.silverHighlight : ((dx + dz) % 2 === 0 ? pal.silverBright : pal.silverMid);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Translucent moon-white fluorite bulbous belly, slender neck & 6-petal blossom mouth (gy = 6..43)
  for (let y = 6; y <= 43; y++) {
    let outerR;
    let petalAmp = 0;
    if (y <= 21) {
      // Faceted pear-shaped belly peaking around y = 13
      const u = (y - 13.5) / 8.5;
      outerR = 9.4 * Math.sqrt(Math.max(0.18, 1 - u * u * 0.68));
      petalAmp = 0.45;
    } else if (y <= 34) {
      // Graceful slender tapered neck
      const t = (y - 21) / 13;
      outerR = 4.6 - t * 1.45;
      petalAmp = 0.25;
    } else {
      // Flared 6-petal lily-blossom pouring mouth (y = 35..43)
      const t = (y - 34) / 9;
      outerR = 3.2 + Math.pow(t, 1.35) * 4.4;
      petalAmp = 0.85 * t;
    }

    const wallThick = y <= 21 ? 1.85 : (y <= 34 ? 1.35 : 1.25);
    const innerR = Math.max(0, outerR - wallThick);

    for (let dx = -11; dx <= 11; dx++) {
      for (let dz = -11; dz <= 11; dz++) {
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const petalMod = Math.cos(angle * 6) * petalAmp;
        // Pouring spout elongation toward +X/+Z at the blossom mouth
        const spoutBoost = (y >= 36 && Math.cos(angle - 0.5) > 0.6) ? (y - 35) * 0.28 : 0;
        const effOuterR = outerR + petalMod + spoutBoost;

        if (r > effOuterR) continue;
        // Scalloped petal tips along top rim (y = 41..43)
        if (y >= 41 && Math.cos(angle * 6) < (y - 40) * 0.22 && spoutBoost === 0) continue;

        const x = ex + dx;
        const z = ez + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          // Moon-white / pale-mint translucent fluorite walls
          const isFacetRidge = Math.cos(angle * 6) > 0.45;
          const isBlossomTip = y >= 39;
          let col = pal.fluoriteBody;
          if (isBlossomTip) {
            col = isFacetRidge ? pal.fluoriteFrost : pal.fluoriteMint;
          } else if (y === 22 || y === 34) {
            // Delicate silver neck ring bands
            g.set(x, y, z, pal.silverHighlight, 'metallic_forged');
            continue;
          } else {
            col = isFacetRidge ? pal.fluoriteHighlight : ((y % 4 === 0) ? pal.fluoriteMint : pal.fluoriteBody);
          }
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y >= 7 && y <= 19) {
          // Luminous golden elderflower nectar filled inside the ewer belly
          const isCenterGlow = r <= 4.2 && y >= 10 && y <= 16 && ((x + y + z) % 3 === 0);
          if (isCenterGlow) {
            g.set(x, y, z, pal.nectarGlow, 'emissive_glow');
          } else {
            g.set(x, y, z, y >= 17 ? pal.nectarLight : pal.nectarAmber, 'translucent_crystal');
          }
        }
      }
    }
  }

  // Graceful botanical moon-silver S-curve handle sweeping along the -X/-Z side of the ewer
  const handleSteps = 44;
  for (let i = 0; i <= handleSteps; i++) {
    const t = i / handleSteps;
    const hy = 12 + t * 24;
    // S-curve outward arch reaching -X
    const arch = Math.sin(t * Math.PI) * 6.8 + Math.sin(t * Math.PI * 2) * 1.4;
    const hx = ex - (3.8 + arch);
    const hz = ez - Math.sin(t * Math.PI) * 1.5;

    for (let dx = -1; dx <= 0; dx++) {
      for (let dz = -1; dz <= 0; dz++) {
        const x = Math.round(hx + dx);
        const y = Math.round(hy);
        const z = Math.round(hz + dz);
        if (!inBounds(x, y, z)) continue;
        const col = i % 3 === 0 ? pal.silverHighlight : pal.silverBright;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Builds two turned celadon-jade tasting cups filled with clear golden
 * elderflower nectar on the front-right and right-back of the silver tray.
 */
function buildCeladonJadeCups(g, pal) {
  const cups = [
    { cx: CX + 10, cz: CZ + 6 },
    { cx: CX + 11, cz: CZ - 7 },
  ];

  for (const cup of cups) {
    // Tiny silver foot ring at gy = 2
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > 3.6) continue;
        g.set(cup.cx + dx, 2, cup.cz + dz, pal.silverBright, 'metallic_forged');
      }
    }

    // Fluted celadon-jade cup body (gy = 3..12)
    for (let y = 3; y <= 12; y++) {
      const t = (y - 3) / 9;
      const outerR = 3.6 + Math.sin(t * Math.PI * 0.68) * 2.2 + (y >= 11 ? 0.35 : 0);
      const innerR = y <= 4 ? 0 : outerR - 1.35;

      for (let dx = -7; dx <= 7; dx++) {
        for (let dz = -7; dz <= 7; dz++) {
          const r = Math.hypot(dx, dz);
          const angle = Math.atan2(dz, dx);
          const flute = Math.cos(angle * 8) * 0.22;
          if (r > outerR + flute) continue;

          const x = cup.cx + dx;
          const z = cup.cz + dz;
          if (!inBounds(x, y, z)) continue;

          if (r >= innerR) {
            let col = pal.jadeMid;
            if (y === 12) col = pal.jadeRim;
            else if (y <= 5) col = pal.jadeDeep;
            else if (Math.cos(angle * 8) > 0.35) col = pal.jadeLight;
            g.set(x, y, z, col, 'glazed_ceramic');
          } else if (y >= 5 && y <= 10) {
            // Limpid golden-honey elderflower nectar inside the jade cup
            const isDewSparkle = y === 10 && r <= 1.2 && (x + z) % 2 === 0;
            if (isDewSparkle) {
              g.set(x, y, z, pal.nectarGlow, 'emissive_glow');
            } else {
              g.set(x, y, z, y === 10 ? pal.nectarLight : pal.nectarAmber, 'translucent_crystal');
            }
          }
        }
      }
    }
  }
}

/**
 * 4. Builds a dainty jade blossom saucer at the front-left of the tray holding
 * fresh cream-white elderflower umbels with glowing starlight morning dew motes.
 */
function buildElderflowerGarnishDish(g, pal) {
  const dx0 = CX - 7;
  const dz0 = CZ + 11;

  // Small scalloped celadon-jade blossom saucer (gy = 2..4)
  for (let y = 2; y <= 4; y++) {
    const outerR = y === 2 ? 4.4 : (y === 3 ? 5.6 : 6.0);
    const innerR = y <= 3 ? 0 : 4.6;
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const r = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx);
        if (r > outerR + Math.cos(a * 5) * 0.35) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (!inBounds(x, y, z)) continue;
        if (r >= innerR) {
          g.set(x, y, z, y === 4 ? pal.jadeRim : pal.jadeLight, 'glazed_ceramic');
        }
      }
    }
  }

  // Elderflower blossom clusters (tiny glowing cream-white star florets & pale jade stems)
  const florets = [
    [dx0 - 2, 5, dz0 - 1],
    [dx0 + 1, 5, dz0 - 2],
    [dx0 + 2, 5, dz0 + 1],
    [dx0 - 1, 5, dz0 + 2],
    [dx0, 6, dz0],
  ];
  for (const [fx, fy, fz] of florets) {
    if (inBounds(fx, fy - 1, fz)) g.set(fx, fy - 1, fz, pal.jadeDeep, 'glazed_ceramic');
    if (inBounds(fx, fy, fz)) g.set(fx, fy, fz, pal.starDewGlow, 'emissive_glow');
    for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      if (inBounds(fx + ox, fy, fz + oz)) {
        g.set(fx + ox, fy, fz + oz, pal.fluoriteFrost, 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Moon-silver filigree tray & ewer fittings
    silverDark: paint('metal', 0x7b8594),
    silverDeep: paint('metal', 0x94a0b0),
    silverMid: paint('metal', 0xb6c2d1),
    silverBright: paint('metal', 0xd6e0ec),
    silverHighlight: paint('metal', 0xedf4fc),
    // Moon-white / pale-mint translucent fluorite ewer
    fluoriteBody: paint('glaze', 0xd8eef0),
    fluoriteMint: paint('glaze', 0xbce6dc),
    fluoriteHighlight: paint('glaze', 0xebf8fa),
    fluoriteFrost: paint('glaze', 0xf6fcfd),
    // Clear golden elderflower nectar
    nectarAmber: paint('glaze', 0xe2ba54),
    nectarLight: paint('glaze', 0xf5d97e),
    // Celadon-jade tasting cups & blossom dish
    jadeDeep: paint('glaze', 0x427c6c),
    jadeMid: paint('glaze', 0x62a490),
    jadeLight: paint('glaze', 0x8cc7b4),
    jadeRim: paint('glaze', 0xbde2d4),
    // Soft luminous starlight-nectar & morning-dew elderflower glow (emissive_glow)
    nectarGlow: paint('glaze', 0xffea9c),
    starDewGlow: paint('glaze', 0xd6fcff),
  };

  // 1. Leaf-shaped moon-silver filigree serving tray grounded strictly at gy = 0..2
  buildSilverLeafTray(g, pal);

  // 2. Tall moon-white fluorite blossom-neck ewer with silver handle & golden nectar
  buildFluoriteBlossomEwer(g, pal);

  // 3. Two turned celadon-jade tasting cups filled with elderflower nectar
  buildCeladonJadeCups(g, pal);

  // 4. Dainty jade blossom saucer with luminous elderflower clusters
  buildElderflowerGarnishDish(g, pal);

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
  min: Object.freeze({ x: -0.150, y: 0, z: -0.135 }),
  max: Object.freeze({ x: 0.150, y: 0.265, z: 0.135 }),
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
  name: '莹石花颈壶接骨木花蜜露饮',
  nameEn: 'Fluorite Blossom-Neck Ewer Set of Elderflower Nectar',
  lore: '以半透明月白莹石琢出细长花颈壶颈的酒具组合，配两只青玉小盏，壶内接骨木花与晨露酿就的蜜饮清冽微甜。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'ewer', 'fluorite', 'jade_cup', 'emerald_bough']),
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
    declaredVertices: 25000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'translucent_crystal', 'glazed_ceramic', 'emissive_glow']),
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
