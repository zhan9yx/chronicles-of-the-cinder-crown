/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_caramel_custard_ramekin.js
 * Session 5 Phase 4 - Wave P4F12 (Caramel Custard Ramekin).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_caramel_custard_ramekin` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Shallow round white-glazed porcelain saucer with a flat foot ring grounded
 *   flush at y = 0 across both LOD0 and LOD1 (`glazed_ceramic`).
 * - Vertically fluted white ceramic ramekin (`glazed_ceramic`) cradling silky
 *   pale-yellow egg custard (`matte_voxel`) topped with a glossy torched-amber
 *   caramelized sugar glass crust (`translucent_crystal`).
 * - Garnished with two ruby-red berries and a fresh green mint sprig, accompanied
 *   by a forged silver dessert spoon resting beside the ramekin (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_caramel_custard_ramekin';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 26;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '焦糖布丁烤盅',
  nameEn: 'Caramel Custard Ramekin',
  category: 'small_prop',
  subCategory: 'culinary_dessert',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.080 }),
  serving: Object.freeze({ portions: 1, style: 'dessert_ramekin' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dessert', 'custard', 'caramel', 'ramekin', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.13, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.13, 0.24]),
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
 * Builds the shallow round white-glazed porcelain saucer with a flat grounded
 * foot ring at gy = 0..1 (strictly bounds.min.y === 0 on both LOD0 and LOD1).
 */
function buildPorcelainSaucer(g, pal, isLod1) {
  // Grounded flat foot ring at gy = 0
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 9.4 && r <= 14.4) {
        const x = CX + dx;
        const z = CZ + dz;
        g.set(x, 0, z, pal.porcelainFoot(x, 0, z), 'glazed_ceramic');
      }
    }
  }

  // Smooth lathed saucer floor (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 16.6],
      [2, 19.6],
    ],
    pal.porcelainWhite,
    'glazed_ceramic',
  );

  // Gently flared porcelain saucer rim (gy = 3..4) with subtle warm gilt trim
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 17.0 || r > 21.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isOuterLip = r >= 20.4;
      g.set(x, 3, z, isOuterLip ? pal.saucerGilt(x, 3, z) : pal.porcelainWhite(x, 3, z), 'glazed_ceramic');
      if (r >= 19.2) {
        g.set(x, 4, z, isOuterLip ? pal.saucerGilt(x, 4, z) : pal.porcelainCream(x, 4, z), 'glazed_ceramic');
      }
    }
  }

  // Subtle recessed saucer well ring in LOD0
  if (!isLod1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= 12.6 && r <= 13.4) {
          g.set(CX + dx, 2, CZ + dz, pal.porcelainShade(CX + dx, 2, CZ + dz), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Sculpts the white-glazed ceramic ramekin with classic vertical fluted grooves
 * (`glazed_ceramic`) seated cleanly at the center of the saucer.
 */
function buildFlutedRamekin(g, pal, isLod1) {
  // Solid ramekin base seated on saucer (gy = 3..5)
  lathe(
    g,
    CX,
    CZ,
    [
      [3, 10.6],
      [4, 11.2],
      [5, 11.4],
    ],
    pal.porcelainWhite,
    'glazed_ceramic',
  );

  // Vertically fluted cylindrical walls (gy = 6..15) + smooth rolled upper lip (gy = 16..17)
  for (let y = 6; y <= 17; y += 1) {
    const isLip = y >= 16;
    const baseOut = isLip ? 12.2 : 11.4 + (y - 6) * 0.04;
    const rIn = 9.4;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const fluteWave = isLip ? 0 : (isLod1 ? 0.45 : 0.68) * Math.cos(16 * theta);
        const rOut = baseOut + fluteWave;
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const inGroove = !isLip && fluteWave < -0.25 && r >= rOut - 1.1;
        const col = isLip
          ? pal.porcelainCream(x, y, z)
          : (inGroove ? pal.porcelainShade(x, y, z) : pal.porcelainWhite(x, y, z));
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Fills the ramekin with silky pale-yellow egg custard (`matte_voxel`) and tops
 * it with a glossy torched-amber caramelized sugar glass crust (`translucent_crystal`).
 */
function buildCustardAndCaramelCrust(g, pal, isLod1) {
  // Silky pale-yellow egg custard body (gy = 11..14)
  for (let y = 11; y <= 14; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 9.5) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = y === 14 ? pal.custardLight(x, y, z) : pal.custardWarm(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Glossy amber-mahogany caramelized sugar glass crust (gy = 15..16, `translucent_crystal`)
  for (let y = 15; y <= 16; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 9.4) continue;
        if (y === 16 && r > 8.6) continue;
        const x = CX + dx;
        const z = CZ + dz;
        // Organic torched sugar blister mottling
        const mottle = Math.sin(dx * 0.65 + dz * 0.42) * Math.cos(dz * 0.58 - dx * 0.35);
        let col;
        if (mottle > 0.45 && !isLod1) {
          col = pal.caramelTorched(x, y, z);
        } else if (r > 7.4 || mottle < -0.35) {
          col = pal.caramelDeep(x, y, z);
        } else {
          col = pal.caramelAmber(x, y, z);
        }
        g.set(x, y, z, col, 'translucent_crystal');
      }
    }
  }
}

/**
 * Garnishes the caramelized sugar top with two plump ruby-red berries and a
 * fresh emerald-green mint sprig.
 */
function buildBerriesAndMint(g, pal, isLod1) {
  // Two plump red berries (gy = 17..20) slightly off-center on the caramel crust
  const berries = [
    { cx: CX - 2, cz: CZ - 1, r: 2.3 },
    { cx: CX + 2, cz: CZ + 1, r: 2.1 },
  ];
  for (const b of berries) {
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, (dy - 1.5) * 1.1, dz);
          if (d > b.r) continue;
          const x = b.cx + dx;
          const y = 17 + dy;
          const z = b.cz + dz;
          const isGlint = dy >= 2 && dx <= 0 && dz >= 0;
          g.set(x, y, z, isGlint ? pal.berryHighlight(x, y, z) : pal.berryRed(x, y, z), isGlint ? 'translucent_crystal' : 'matte_voxel');
        }
      }
    }
  }

  // Fresh arched mint sprig (2 leaves fanning out beside the berries)
  const leaves = isLod1
    ? [{ dx: -1, dz: 1, len: 5 }]
    : [
        { dx: -1, dz: 1, len: 6 },
        { dx: 1, dz: -1, len: 5 },
      ];
  for (const lf of leaves) {
    for (let i = 1; i <= lf.len; i += 1) {
      const t = i / lf.len;
      const lx = Math.round(CX + lf.dx * i * 0.95);
      const lz = Math.round(CZ + lf.dz * i * 0.95);
      const ly = Math.round(17 + Math.sin(t * Math.PI) * 3.0);
      const width = i >= 2 && i <= lf.len - 1 ? 1 : 0;
      for (let w = -width; w <= width; w += 1) {
        const px = lx + (lf.dz !== 0 ? w : 0);
        const pz = lz + (lf.dx !== 0 ? w : 0);
        if (!inBounds(px, ly, pz)) continue;
        const col = w === 0 ? pal.mintBright(px, ly, pz) : pal.mintDark(px, ly, pz);
        g.set(px, ly, pz, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Places a slender forged silver dessert spoon (`metallic_forged`) resting
 * horizontally along the +X edge of the porcelain saucer.
 */
function buildSilverDessertSpoon(g, pal, isLod1) {
  const sx = CX + 15;
  // Oval silver spoon bowl resting on saucer (gy = 3..4, z = CZ - 8 .. CZ - 2)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx / 2.2, dz / 3.4);
      if (d > 1.0) continue;
      const x = sx + dx;
      const z = CZ - 5 + dz;
      if (!inBounds(x, 4, z)) continue;
      const isBowlRim = d > 0.62;
      g.set(x, 3, z, pal.silverDark(x, 3, z), 'metallic_forged');
      if (isBowlRim) {
        g.set(x, 4, z, pal.silverBright(x, 4, z), 'metallic_forged');
      }
    }
  }

  // Slender tapered silver handle extending along +Z across the saucer rim (z = CZ - 1 .. CZ + 15)
  for (let dz = -1; dz <= 15; dz += 1) {
    const z = CZ + dz;
    const x = sx + (dz >= 11 ? 1 : 0);
    const y = dz >= 9 ? 5 : 4;
    if (!inBounds(x, y, z)) continue;
    g.set(x, y, z, pal.silverBright(x, y, z), 'metallic_forged');
    if (!isLod1 && (dz >= 12 || dz <= 1)) {
      if (inBounds(x - 1, y, z)) {
        g.set(x - 1, y, z, pal.silverDark(x - 1, y, z), 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    porcelainWhite: paint('glaze', 0xf6f4ee),
    porcelainCream: paint('glaze', 0xebe6da),
    porcelainShade: paint('glaze', 0xd6d0c4),
    porcelainFoot: paint('glaze', 0xc9c1b2),
    saucerGilt: paint('metal', 0xc9a354),

    custardLight: paint('silk', 0xf7e396),
    custardWarm: paint('silk', 0xebd073),

    caramelAmber: paint('glaze', 0xd97d1a),
    caramelDeep: paint('glaze', 0xa64d0c),
    caramelTorched: paint('glaze', 0x6b2a08),

    berryRed: paint('glaze', 0xc41e2e),
    berryHighlight: paint('glaze', 0xf0545e),

    mintDark: paint('silk', 0x1f6b34),
    mintBright: paint('silk', 0x4db862),

    silverBright: paint('metal', 0xdce3eb),
    silverDark: paint('metal', 0x9faab8),
  };

  // 1. Shallow porcelain saucer grounded flush at gy = 0
  buildPorcelainSaucer(g, pal, isLod1);

  // 2. Vertically fluted white ceramic ramekin (`glazed_ceramic`)
  buildFlutedRamekin(g, pal, isLod1);

  // 3. Silky egg custard & glossy amber caramelized sugar glass crust (`translucent_crystal`)
  buildCustardAndCaramelCrust(g, pal, isLod1);

  // 4. Two ruby-red berries & fresh mint sprig
  buildBerriesAndMint(g, pal, isLod1);

  // 5. Forged silver dessert spoon resting beside the ramekin (`metallic_forged`)
  buildSilverDessertSpoon(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.110, y: 0, z: -0.110 }),
  max: Object.freeze({ x: 0.110, y: 0.105, z: 0.110 }),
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
  name: '焦糖布丁烤盅',
  nameEn: 'Caramel Custard Ramekin',
  lore: '浅圆白釉瓷托碟中端坐一只带竖棱凹纹的陶瓷烤盅，内盛嫩黄丝滑蛋奶布丁，表层凝结琥珀色焦脆焦糖玻璃壳，顶缀两颗红浆果与鲜翠薄荷嫩芽，碟边横放一柄银质甜品小勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'dessert', 'custard', 'caramel', 'tavern_banquet']),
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
    declaredVertices: 20000,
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
