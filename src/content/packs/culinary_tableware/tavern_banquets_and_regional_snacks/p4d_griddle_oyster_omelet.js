/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_griddle_oyster_omelet.js
 * Session 5 Phase 4 - Wave P4F14 (Griddle Oyster Omelet).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_griddle_oyster_omelet` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Black cast-iron sizzling round griddle pan (`metallic_forged`) with twin
 *   lug handles seated inside a thick wooden heat-trivet board grounded flush
 *   at y = 0 across both LOD0 and LOD1.
 * - Topped with a crispy-edged golden egg omelet folded with glossy translucent
 *   sweet-potato starch gel (`translucent_crystal`), studded with plump fresh
 *   oysters and crisp green bok choy leaves, drizzled with glossy coral-red
 *   sweet-chili sauce and chopped scallions.
 * - Accompanied by a pair of tapered bamboo chopsticks resting along the wooden
 *   serving board edge.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_griddle_oyster_omelet';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 18;
const GRID_D = 54;
const PX = 24;
const PZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铁板海蛎煎',
  nameEn: 'Griddle Oyster Omelet',
  category: 'small_prop',
  subCategory: 'culinary_griddle',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.054 }),
  serving: Object.freeze({ portions: 2, style: 'griddle_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['griddle', 'oyster', 'omelet', 'seafood', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.10, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.10, 0.32]),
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
 * Builds the thick wooden heat-trivet board grounded strictly flush at gy = 0..1
 * (guaranteed bounds.min.y === 0 across both LOD0 and LOD1).
 */
function buildWoodenHeatBoard(g, pal) {
  // Circular wooden trivet under the round griddle + right-side chopstick rest strip
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 5; z <= 49; z += 1) {
      for (let x = 2; x <= 55; x += 1) {
        const rPan = Math.hypot(x - PX, z - PZ);
        const onTrivet = rPan <= (y === 2 ? 20.6 : 21.6);
        const onSideRest = x >= 40 && x <= 53 && z >= 8 && z <= 46 && y <= 1;
        if (!onTrivet && !onSideRest) continue;
        // Shallow recessed cradle at y = 2 so the cast-iron pan sits snugly inside
        if (y === 2 && rPan < 18.0) continue;
        const isOuter = rPan >= 19.6 || x >= 52;
        const col = y === 0
          ? pal.woodChar(x, y, z)
          : (isOuter ? pal.woodDark(x, y, z) : pal.woodWarm(x, y, z));
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the black cast-iron sizzling round griddle pan (`metallic_forged`)
 * with raised lip and twin curved side lug handles.
 */
function buildCastIronGriddle(g, pal, isLod1) {
  // Solid cast-iron griddle floor seated in the wooden trivet (gy = 2..3)
  lathe(
    g,
    PX,
    PZ,
    [
      [2, 17.6],
      [3, 18.2],
    ],
    pal.castIronDark,
    'metallic_forged',
  );

  // Flared cast-iron skillet rim wall (gy = 4..6)
  for (let y = 4; y <= 6; y += 1) {
    const rOut = 18.4 + (y - 4) * 0.4;
    const rIn = 16.4 + (y - 4) * 0.3;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = PX + dx;
        const z = PZ + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y === 6 ? pal.castIronSheen(x, y, z) : pal.castIronDark(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Twin curved cast-iron lug handles symmetrically on -Z and +Z (gy = 5..7)
  for (const side of [-1, 1]) {
    const baseZ = PZ + side * 19;
    for (let y = 5; y <= 7; y += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        for (let k = 0; k <= 3; k += 1) {
          const x = PX + dx;
          const z = baseZ + side * k;
          if (!inBounds(x, y, z)) continue;
          const isArch = Math.abs(dx) >= 3 || k >= 2 || y === 7;
          const isGap = Math.abs(dx) <= 2 && k === 1 && y === 6;
          if (!isArch || isGap) continue;
          const col = (!isLod1 && y === 7) ? pal.castIronSheen(x, y, z) : pal.castIronDark(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Sculpts the crispy-edged golden egg omelet folded with translucent shimmering
 * sweet-potato starch gel (`translucent_crystal`).
 */
function buildOysterOmeletBase(g, pal, isLod1) {
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const r = Math.hypot(dx, dz);
      const theta = Math.atan2(dz, dx);
      // Organic wavy pan-fried crispy lacy edge
      const wave = 1.15 * Math.sin(theta * 5 + 0.6) + 0.65 * Math.cos(theta * 9);
      const maxR = 14.8 + wave;
      if (r > maxR) continue;

      const x = PX + dx;
      const z = PZ + dz;
      const isCrispyRim = r >= maxR - 2.2;
      const foldHeight = Math.sin(dx * 0.36 + dz * 0.28) * Math.cos(dz * 0.32 - dx * 0.24);
      const topY = isCrispyRim ? 5 : (foldHeight > 0.25 ? 7 : 6);

      // Golden fried egg base layers (gy = 4..topY)
      for (let y = 4; y <= topY; y += 1) {
        if (isCrispyRim) {
          g.set(x, y, z, y === topY ? pal.eggCrisp(x, y, z) : pal.eggBrown(x, y, z), 'matte_voxel');
        } else if (y === topY && foldHeight > 0.08 && !isLod1) {
          // Glossy translucent sweet-potato starch gel pockets (`translucent_crystal`)
          g.set(x, y, z, pal.starchGel(x, y, z), 'translucent_crystal');
        } else if (y === topY && foldHeight > 0.22 && isLod1) {
          g.set(x, y, z, pal.starchGel(x, y, z), 'translucent_crystal');
        } else {
          const eggCol = y === topY ? pal.eggBright(x, y, z) : pal.eggGolden(x, y, z);
          g.set(x, y, z, eggCol, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Embeds plump fresh oysters, crisp green bok choy leaves, glossy coral-red
 * sweet-chili haishan sauce ribbons (`translucent_crystal`), and chopped scallions.
 */
function buildOystersGreensAndSauce(g, pal, isLod1) {
  // 1. Crisp emerald bok choy leaves peeking out of the omelet folds
  const leaves = [
    { cx: PX - 8, cz: PZ - 6, dx: -1, dz: -1 },
    { cx: PX + 9, cz: PZ - 5, dx: 1, dz: -1 },
    { cx: PX - 9, cz: PZ + 7, dx: -1, dz: 1 },
    { cx: PX + 8, cz: PZ + 8, dx: 1, dz: 1 },
    { cx: PX, cz: PZ - 10, dx: 0, dz: -1 },
  ];
  for (const lf of leaves) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > 2.4) continue;
        const x = lf.cx + dx;
        const z = lf.cz + dz;
        const isStem = Math.abs(dx - lf.dx) <= 0 && Math.abs(dz - lf.dz) <= 0;
        g.set(x, 7, z, isStem ? pal.bokChoyStem(x, 7, z) : pal.bokChoyGreen(x, 7, z), 'matte_voxel');
        if (!isLod1 && Math.hypot(dx, dz) <= 1.2) {
          g.set(x, 8, z, pal.bokChoyBright(x, 8, z), 'matte_voxel');
        }
      }
    }
  }

  // 2. Seven plump tender fresh oyster morsels nestled into the starch & egg folds
  const oysters = [
    { cx: PX - 4, cz: PZ - 4, yaw: 0.3 },
    { cx: PX + 4, cz: PZ - 3, yaw: -0.5 },
    { cx: PX - 1, cz: PZ + 2, yaw: 0.8 },
    { cx: PX - 6, cz: PZ + 3, yaw: -0.2 },
    { cx: PX + 5, cz: PZ + 4, yaw: 1.1 },
    { cx: PX + 1, cz: PZ - 7, yaw: 0.0 },
    { cx: PX - 2, cz: PZ + 8, yaw: -0.7 },
  ];
  for (const oy of oysters) {
    const ca = Math.cos(oy.yaw);
    const sa = Math.sin(oy.yaw);
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let u = -2; u <= 2; u += 1) {
        for (let v = -1; v <= 1; v += 1) {
          const d = Math.hypot(u / 2.2, v / 1.5, (dy - 0.8) / 1.4);
          if (d > 1.0) continue;
          const x = Math.round(oy.cx + u * ca - v * sa);
          const z = Math.round(oy.cz + u * sa + v * ca);
          const y = 7 + dy;
          if (!inBounds(x, y, z)) continue;
          const isRim = Math.abs(u) >= 2 && dy === 0;
          const col = isRim ? pal.oysterRim(x, y, z) : (dy === 2 ? pal.oysterBright(x, y, z) : pal.oysterMeat(x, y, z));
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 3. Glossy coral-red sweet-chili haishan sauce zigzag drizzle (`translucent_crystal`)
  const saucePoints = [
    [PX - 9, PZ - 5],
    [PX - 2, PZ - 7],
    [PX - 6, PZ - 1],
    [PX + 6, PZ - 3],
    [PX - 4, PZ + 4],
    [PX + 7, PZ + 2],
    [PX + 1, PZ + 8],
  ];
  for (let i = 0; i < saucePoints.length - 1; i += 1) {
    const [x0, z0] = saucePoints[i];
    const [x1, z1] = saucePoints[i + 1];
    const steps = isLod1 ? 6 : 10;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const z = Math.round(z0 + (z1 - z0) * t);
      g.set(x, 8, z, pal.sauceCoral(x, 8, z), 'translucent_crystal');
      if (!isLod1) {
        g.set(x + 1, 8, z, pal.sauceBright(x + 1, 8, z), 'translucent_crystal');
        if (s % 2 === 0) g.set(x, 9, z, pal.sauceBright(x, 9, z), 'translucent_crystal');
      }
    }
  }

  // 4. Fresh chopped scallions sprinkled over the sizzling omelet
  const scallions = isLod1
    ? [
        [PX - 3, PZ - 2],
        [PX + 3, PZ + 1],
        [PX, PZ + 5],
        [PX + 2, PZ - 5],
      ]
    : [
        [PX - 3, PZ - 2],
        [PX + 3, PZ + 1],
        [PX, PZ + 5],
        [PX + 2, PZ - 5],
        [PX - 7, PZ],
        [PX + 7, PZ - 1],
        [PX - 4, PZ + 6],
        [PX + 4, PZ + 6],
      ];
  for (const [sx, sz] of scallions) {
    g.set(sx, 9, sz, pal.scallionBright(sx, 9, sz), 'matte_voxel');
    if (!isLod1) {
      g.set(sx + 1, 9, sz, pal.bokChoyGreen(sx + 1, 9, sz), 'matte_voxel');
    }
  }
}

/**
 * Places a pair of tapered warm-bamboo chopsticks resting neatly parallel on
 * the +X extension of the wooden serving board.
 */
function buildBambooChopsticks(g, pal) {
  const sticks = [
    { x0: 47, x1: 48 },
    { x0: 50, x1: 51 },
  ];
  for (const st of sticks) {
    for (let z = 11; z <= 43; z += 1) {
      const t = (z - 11) / 32;
      const x = Math.round(st.x0 + (st.x1 - st.x0) * t);
      if (!inBounds(x, 3, z)) continue;
      const col = z % 9 === 0 ? pal.bambooNode(x, 2, z) : pal.bambooLight(x, 2, z);
      g.set(x, 2, z, col, 'matte_voxel');
      // Tapered thickness: thicker grip at high z, fine tip at low z
      if (t > 0.35) {
        g.set(x, 3, z, col, 'matte_voxel');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    woodWarm: paint('timber', 0xa67346),
    woodDark: paint('timber', 0x734b2b),
    woodChar: paint('endgrain', 0x4d311c),

    castIronDark: paint('metal', 0x2a2d33),
    castIronSheen: paint('metal', 0x4a5059),

    eggGolden: paint('plaster', 0xe6b43e),
    eggBright: paint('plaster', 0xf5d062),
    eggCrisp: paint('plaster', 0xb86a22),
    eggBrown: paint('plaster', 0x874516),

    starchGel: paint('glaze', 0xebe6d1),

    oysterMeat: paint('silk', 0xdcd5c5),
    oysterBright: paint('silk', 0xf0ece0),
    oysterRim: paint('silk', 0x626b6e),

    bokChoyGreen: paint('silk', 0x2a853c),
    bokChoyBright: paint('silk', 0x52bd5a),
    bokChoyStem: paint('silk', 0xe6edd8),
    scallionBright: paint('silk', 0x62d458),

    sauceCoral: paint('glaze', 0xd94b38),
    sauceBright: paint('glaze', 0xf26b4e),

    bambooLight: paint('timber', 0xd9be82),
    bambooNode: paint('timber', 0xa88b52),
  };

  // 1. Thick wooden heat-trivet board grounded strictly at gy = 0
  buildWoodenHeatBoard(g, pal);

  // 2. Black cast-iron sizzling round griddle pan (`metallic_forged`)
  buildCastIronGriddle(g, pal, isLod1);

  // 3. Crispy-edged golden egg omelet & translucent sweet-potato starch gel (`translucent_crystal`)
  buildOysterOmeletBase(g, pal, isLod1);

  // 4. Plump oysters, bok choy leaves, coral-red sweet-chili sauce, and scallions
  buildOystersGreensAndSauce(g, pal, isLod1);

  // 5. Pair of bamboo chopsticks resting along the board edge
  buildBambooChopsticks(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.138 }),
  max: Object.freeze({ x: 0.162, y: 0.066, z: 0.138 }),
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
  name: '铁板海蛎煎',
  nameEn: 'Griddle Oyster Omelet',
  lore: '黑色铸铁圆形双耳平底铁板稳坐于厚实木托之上，盘内摊铺焦边金黄蛋饼与晶莹半透明红薯粉芡，嵌满饱满鲜嫩牡蛎肉与翠绿小白菜叶，淋上珊瑚红甜辣海山酱并撒以鲜葱花，旁配一对温润竹筷。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'griddle', 'oyster', 'omelet', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal']),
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
