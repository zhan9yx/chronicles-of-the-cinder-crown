/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_crispy_spiced_squab.js
 * Session 5 Phase 5 (Wave P5F11 / Seat neon03) standalone Culinary V3.2 module:
 * `c9_har_crispy_spiced_squab` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Malt-Crisped Five-Spice Squab
 * (`脆皮香乳鸽` / `Malt-Crisped Five-Spice Squab`):
 * - Celadon-rimmed oval white porcelain banquet platter with thin gilded fillet
 *   grounded flush at y = 0 across both LOD0 and LOD1 (`glazed_ceramic` +
 *   `metallic_forged`).
 * - Two whole plump glossy mahogany-red malt-crisped roast squabs with full
 *   3D breast, folded wings, tucked drumsticks, and glassy caramelized skin
 *   sheen (`glazed_ceramic` + `matte_voxel`).
 * - Accompanied on the platter by a small celadon dipping saucer heaped with
 *   five-spice pepper-salt, two bright yellow lemon wedges, crisp emerald
 *   cilantro garnish (`matte_voxel`), and forged-silver serving tongs
 *   (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_crispy_spiced_squab';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '脆皮香乳鸽',
  nameEn: 'Malt-Crisped Five-Spice Squab',
  category: 'small_prop',
  subCategory: 'culinary_roast',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'celadon_rimmed_roast_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast', 'squab', 'crispy', 'five_spice', 'rare_crops', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.09, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.09, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'silver_serving_tongs',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.054, 0.018, 0.078]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.036,
    description: 'Forged-silver serving tongs resting along the front rim of the roast platter',
  }),
]);

/**
 * Sculpts the celadon-rimmed oval white porcelain platter grounded strictly
 * flush at gy = 0..3.
 */
function buildCeladonOvalPlatter(g, pal) {
  const cx = 32;
  const cz = 23;
  const rx = 28.5;
  const rz = 19.0;

  for (let z = 3; z <= 43; z += 1) {
    for (let x = 3; x <= 61; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const e = Math.hypot(nx, nz);
      if (e > 1.0) continue;

      // Grounded flat oval foot (gy = 0)
      if (e <= 0.84) {
        g.set(x, 0, z, pal.porcelainShadow(x, 0, z), 'glazed_ceramic');
      }

      // Main white porcelain platter dish (gy = 1)
      if (e <= 0.94) {
        const isGoldFillet = e >= 0.74 && e <= 0.78;
        g.set(
          x,
          1,
          z,
          isGoldFillet ? pal.goldFillet(x, 1, z) : pal.porcelainMain(x, 1, z),
          isGoldFillet ? 'metallic_forged' : 'glazed_ceramic',
        );
      }

      // Raised celadon-jade flared rim (gy = 2..3)
      if (e >= 0.80) {
        const isCeladonBand = e >= 0.86;
        g.set(x, 2, z, isCeladonBand ? pal.celadonMain(x, 2, z) : pal.porcelainBright(x, 2, z), 'glazed_ceramic');
      }
      if (e >= 0.92) {
        g.set(x, 3, z, pal.celadonRim(x, 3, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts a single whole glossy mahogany-red malt-crisped roast squab with
 * rounded breast, folded wings, and tucked drumsticks.
 */
function sculptRoastSquab(g, pal, cx, cz, flipDir) {
  // 1. Plump oval roast squab torso/breast (gy = 2..11)
  for (let y = 2; y <= 11; y += 1) {
    const dy = (y - 5.6) / 4.8;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        // Taper gracefully toward the neck (-X*flipDir) and rump (+X*flipDir)
        const lx = dx * flipDir;
        const neckPinch = lx < 0 ? (1 - Math.abs(lx) / 14) : (1 - lx / 20);
        const r = Math.hypot(lx / 8.6, dz / (5.4 * Math.max(0.55, neckPinch)), dy);
        if (r > 1.0) continue;
        // Flatten underside onto platter
        if (y === 2 && r > 0.82) continue;

        const gx = cx + dx;
        const gz = cz + dz;
        const isCrispBlister = y >= 8 && ((gx * 7 + gz * 11) % 7 === 0);
        const isCaramelRidge = y >= 9 && Math.abs(dz) <= 1;
        const isMeatSeam = y === 4 && lx >= 4 && Math.abs(dz) >= 3 && r >= 0.84;

        if (isMeatSeam) {
          g.set(gx, y, gz, pal.squabMeat(gx, y, gz), 'matte_voxel');
        } else if (isCaramelRidge) {
          g.set(gx, y, gz, pal.skinAmberHighlight(gx, y, gz), 'glazed_ceramic');
        } else if (isCrispBlister) {
          g.set(gx, y, gz, pal.skinCharRed(gx, y, gz), 'glazed_ceramic');
        } else {
          const col = y >= 7 ? pal.skinMahogany(gx, y, gz) : pal.skinDeepGlaze(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Pair of tucked crispy folded wings flanking the breast (sideZ = -1, +1)
  for (const sideZ of [-1, 1]) {
    for (let i = -4; i <= 2; i += 1) {
      const gx = cx + i * flipDir;
      const gz = cz + sideZ * (5 + (i >= -2 && i <= 0 ? 1 : 0));
      for (let y = 3; y <= 6; y += 1) {
        if (y === 6 && Math.abs(i + 1) > 2) continue;
        const col = y === 6 ? pal.skinAmberHighlight(gx, y, gz) : pal.skinMahogany(gx, y, gz);
        g.set(gx, y, gz, col, 'glazed_ceramic');
      }
    }
  }

  // 3. Pair of plump roasted drumsticks tucked toward the rear end (+X*flipDir) with pale bone tips
  for (const sideZ of [-1, 1]) {
    for (let dy = 0; dy <= 4; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx / 2.2, dz / 1.5, (dy - 1.8) / 2.2) > 1.0) continue;
          const gx = cx + (5 + dx) * flipDir;
          const gy = 3 + dy;
          const gz = cz + sideZ * 4 + dz;
          const col = dy >= 3 ? pal.skinAmberHighlight(gx, gy, gz) : pal.skinMahogany(gx, gy, gz);
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
    // Protruding pale roasted drumstick knuckle bone tip (`matte_voxel`)
    for (let b = 0; b <= 2; b += 1) {
      const bx = cx + (8 + b) * flipDir;
      const by = 4 + (b === 2 ? 1 : 0);
      const bz = cz + sideZ * (4 - Math.floor(b * 0.5));
      g.set(bx, by, bz, pal.boneIvory(bx, by, bz), 'matte_voxel');
    }
  }
}

/**
 * Sculpts the celadon pepper-salt dipping dish, bright yellow fresh lemon
 * wedges, crisp emerald cilantro sprigs, and forged-silver serving tongs.
 */
function buildSidesGarnishAndTongs(g, pal) {
  // 1. Small celadon-rimmed five-spice pepper-salt dipping dish (sx = 49, sz = 15, gy = 2..5)
  const sx = 49;
  const sz = 15;
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 5.2) continue;
      const gx = sx + dx;
      const gz = sz + dz;
      if (r <= 4.1) {
        g.set(gx, 2, gz, pal.porcelainShadow(gx, 2, gz), 'glazed_ceramic');
      }
      g.set(gx, 3, gz, r >= 4.2 ? pal.celadonRim(gx, 3, gz) : pal.porcelainBright(gx, 3, gz), 'glazed_ceramic');
      if (r >= 4.0) {
        g.set(gx, 4, gz, pal.celadonMain(gx, 4, gz), 'glazed_ceramic');
      } else if (r <= 3.1) {
        // Heaped five-spice pepper-salt cone (`matte_voxel`)
        const h = r <= 1.5 ? 2 : 1;
        for (let dy = 0; dy < h; dy += 1) {
          const gy = 4 + dy;
          const isPepper = ((gx * 7 + gz * 13 + dy * 5) % 4) === 0;
          const isSpice = ((gx * 5 + gz * 11) % 7) === 0;
          const col = isPepper
            ? pal.pepperDark(gx, gy, gz)
            : (isSpice ? pal.fiveSpiceWarm(gx, gy, gz) : pal.saltIvory(gx, gy, gz));
          g.set(gx, gy, gz, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Two fresh yellow lemon wedges nestled at front-left (gy = 2..5)
  const wedges = [
    { wx: 14, wz: 30 },
    { wx: 21, wz: 33 },
  ];
  for (const wd of wedges) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx / 3.2, dz / 2.2);
        if (d > 1.0) continue;
        const gx = wd.wx + dx;
        const gz = wd.wz + dz;
        const isRind = dz >= 1 || d >= 0.82;
        g.set(gx, 2, gz, isRind ? pal.lemonRind(gx, 2, gz) : pal.lemonPith(gx, 2, gz), 'matte_voxel');
        if (dz <= 1) {
          const col = dz === 1 ? pal.lemonPith(gx, 3, gz) : pal.lemonFlesh(gx, 3, gz);
          g.set(gx, 3, gz, col, 'matte_voxel');
        }
        if (dz <= 0 && Math.abs(dx) <= 2) {
          g.set(gx, 4, gz, pal.lemonFlesh(gx, 4, gz), 'matte_voxel');
        }
      }
    }
  }

  // 3. Crisp emerald cilantro sprigs tucked around the roast squabs (gy = 2..4)
  const sprigs = [
    [13, 2, 16], [14, 3, 15], [15, 2, 17],
    [32, 2, 11], [33, 3, 12], [34, 2, 11],
    [47, 2, 25], [48, 3, 26], [49, 2, 25],
    [27, 2, 34], [28, 3, 33], [29, 2, 34],
  ];
  for (let i = 0; i < sprigs.length; i += 1) {
    const [cx, cy, cz] = sprigs[i];
    const col = i % 2 === 0 ? pal.cilantroBright(cx, cy, cz) : pal.cilantroDeep(cx, cy, cz);
    g.set(cx, cy, cz, col, 'matte_voxel');
    g.set(cx + 1, cy, cz, pal.cilantroBright(cx + 1, cy, cz), 'matte_voxel');
  }

  // 4. Forged-silver serving tongs resting along the front-right rim (x = 32..50, z = 34..37, gy = 2..3)
  // Joined spring arch at x = 32..34
  for (let z = 35; z <= 37; z += 1) {
    g.set(32, 2, z, pal.silverMain(32, 2, z), 'metallic_forged');
    g.set(33, 2, z, pal.silverBright(33, 2, z), 'metallic_forged');
  }
  // Twin slender silver arms (z = 35 and z = 37) flaring into scalloped paddle tips at x = 47..50
  for (const tz of [35, 37]) {
    for (let x = 34; x <= 50; x += 1) {
      const col = x % 4 === 0 ? pal.silverBright(x, 2, tz) : pal.silverMain(x, 2, tz);
      g.set(x, 2, tz, col, 'metallic_forged');
      if (x >= 47) {
        g.set(x, 3, tz, pal.silverBright(x, 3, tz), 'metallic_forged');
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
    porcelainShadow: paint('glaze', 0xd8dcd9),
    porcelainMain: paint('glaze', 0xf3f5f2),
    porcelainBright: paint('glaze', 0xfcfdfb),

    celadonMain: paint('glaze', 0x8fb8a3),
    celadonRim: paint('glaze', 0x62967c),
    goldFillet: paint('metal', 0xd9ad45),

    skinDeepGlaze: paint('glaze', 0x6e2412),
    skinMahogany: paint('glaze', 0x9e3616),
    skinAmberHighlight: paint('glaze', 0xc9551e),
    skinCharRed: paint('glaze', 0x52180c),
    squabMeat: paint('plaster', 0xe3b896),
    boneIvory: paint('plaster', 0xf2e8d5),

    saltIvory: paint('plaster', 0xf0ece0),
    pepperDark: paint('plaster', 0x3b312a),
    fiveSpiceWarm: paint('plaster', 0xa67449),

    lemonRind: paint('plaster', 0xf0c929),
    lemonPith: paint('plaster', 0xfaf3d7),
    lemonFlesh: paint('plaster', 0xf7e06d),

    cilantroDeep: paint('plaster', 0x266e33),
    cilantroBright: paint('plaster', 0x45a14f),

    silverMain: paint('metal', 0xc4ccd6),
    silverBright: paint('metal', 0xe4ebf2),
  };

  // 1. Celadon-rimmed oval white porcelain platter grounded flush at gy = 0
  buildCeladonOvalPlatter(g, pal);

  // 2. Two plump glossy mahogany-red malt-crisped roast squabs
  sculptRoastSquab(g, pal, 23, 19, 1);
  sculptRoastSquab(g, pal, 36, 26, -1);

  // 3. Celadon pepper-salt saucer, lemon wedges, cilantro garnish & silver tongs
  buildSidesGarnishAndTongs(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.174, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.174, y: 0.072, z: 0.12 }),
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
  name: '脆皮香乳鸽',
  nameEn: 'Malt-Crisped Five-Spice Squab',
  lore: '青边描金白瓷椭圆盘中并排盛着两只油亮焦红的麦芽糖脆皮乳鸽，立体折翅与饱满鸽腿清晰可辨，旁配五香椒盐青瓷小碟、鲜柠檬角、翠绿香菜与锻银餐夹。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'roast', 'squab', 'crispy', 'five_spice', 'rare_crops']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'matte_voxel', 'metallic_forged']),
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
