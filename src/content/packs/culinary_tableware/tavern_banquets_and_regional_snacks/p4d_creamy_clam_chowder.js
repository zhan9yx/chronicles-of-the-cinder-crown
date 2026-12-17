/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_creamy_clam_chowder.js
 * Session 5 Phase 4 - Wave P4F13 (Creamy Clam Chowder).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_creamy_clam_chowder` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Wide-rimmed coastal sea-blue glazed soup bowl (`glazed_ceramic`) seated on
 *   a shallow pale-wood serving board grounded flush at y = 0 across both LOD0
 *   and LOD1.
 * - Filled with rich velvety cream clam chowder (`translucent_crystal` glossy
 *   surface sheen over creamy broth), brimming with open ribbed clam shells and
 *   plump clam meat, diced potatoes, smoky crispy bacon bits, and fresh parsley.
 * - Accompanied by two golden square soda crackers and a forged silver soup
 *   spoon (`metallic_forged`) resting beside the bowl on the wooden coaster.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_creamy_clam_chowder';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 22;
const GRID_D = 50;
const BX = 23;
const BZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '奶油蛤蜊浓汤碗',
  nameEn: 'Creamy Clam Chowder',
  category: 'small_prop',
  subCategory: 'culinary_soup',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'soup_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['soup', 'chowder', 'clam', 'seafood', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.12, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.12, 0.30]),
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
 * Builds the shallow pale-wood coaster / serving board grounded strictly flush
 * at gy = 0..1 (guaranteed bounds.min.y === 0 across both LOD0 and LOD1).
 */
function buildPaleWoodCoaster(g, pal) {
  const cx = 29;
  const cz = 25;
  for (let y = 0; y <= 1; y += 1) {
    for (let z = 6; z <= 44; z += 1) {
      for (let x = 4; x <= 53; x += 1) {
        // Soft rounded-rectangle coaster footprint
        const rx = Math.max(0, Math.abs(x - cx) - 18.5);
        const rz = Math.max(0, Math.abs(z - cz) - 13.0);
        if (Math.hypot(rx, rz) > 5.8) continue;
        const isRim = Math.hypot(rx, rz) > 4.6;
        const col = y === 0
          ? pal.woodBase(x, y, z)
          : (isRim ? pal.woodRim(x, y, z) : pal.woodLight(x, y, z));
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the wide-rimmed sea-blue glazed soup bowl (`glazed_ceramic`) seated
 * on the left-center of the pale wood coaster.
 */
function buildSeaBlueSoupBowl(g, pal, isLod1) {
  // Bowl foot & solid base floor (gy = 2..4)
  lathe(
    g,
    BX,
    BZ,
    [
      [2, 10.6],
      [3, 12.4],
      [4, 14.0],
    ],
    pal.bowlCream,
    'glazed_ceramic',
  );

  // Curved stoneware bowl walls (gy = 5..12) + broad flared sea-blue rim (gy = 13..14)
  const profile = [
    [5, 14.8, 12.2],
    [6, 15.4, 12.8],
    [7, 15.9, 13.4],
    [8, 16.3, 13.8],
    [9, 16.6, 14.1],
    [10, 16.9, 14.3],
    [11, 17.2, 14.4],
    [12, 17.8, 14.5],
    [13, 19.6, 14.8],
    [14, 20.2, 16.2],
  ];

  for (const [y, rOut, rIn] of profile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = BX + dx;
        const z = BZ + dz;
        if (!inBounds(x, y, z)) continue;
        const isBlueRim = y >= 13 || (y === 12 && r >= rOut - 1.4);
        const isBlueStripe = !isLod1 && (y === 8 || y === 9) && r >= rOut - 1.0;
        let col;
        if (isBlueRim) {
          col = r >= rOut - 1.3 ? pal.seaBlueDeep(x, y, z) : pal.seaBlueGlaze(x, y, z);
        } else if (isBlueStripe) {
          col = pal.seaBlueGlaze(x, y, z);
        } else {
          col = pal.bowlCream(x, y, z);
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Fills the bowl with velvety creamy clam chowder topped with a glossy
 * `translucent_crystal` cream & melted-butter surface layer.
 */
function buildChowderBroth(g, pal, isLod1) {
  for (let y = 9; y <= 12; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 14.4) continue;
        const x = BX + dx;
        const z = BZ + dz;
        if (y === 12) {
          const swirl = Math.sin(dx * 0.45 + dz * 0.35) * Math.cos(dz * 0.42 - dx * 0.28);
          const col = swirl > 0.55 && !isLod1
            ? pal.butterSheen(x, y, z)
            : (r > 12.2 ? pal.chowderRich(x, y, z) : pal.chowderCream(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        } else {
          g.set(x, y, z, pal.chowderRich(x, y, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Sculpts open ribbed clam shells with plump clam meat, diced potatoes, smoky
 * crispy bacon bits, and bright green parsley floating in the chowder.
 */
function buildChowderToppings(g, pal, isLod1) {
  // 1. Two open ribbed clam shells with creamy clam meat nestled inside
  const clams = [
    { cx: BX - 4, cz: BZ - 3, yaw: 0.4 },
    { cx: BX + 4, cz: BZ + 3, yaw: -2.2 },
  ];
  for (const c of clams) {
    const ca = Math.cos(c.yaw);
    const sa = Math.sin(c.yaw);
    // Upper hinged ribbed shell valve tilted upward (gy = 13..16)
    for (let u = -3; u <= 3; u += 1) {
      for (let v = -2; v <= 3; v += 1) {
        const d = Math.hypot(u / 3.2, (v - 0.5) / 2.8);
        if (d > 1.0) continue;
        const x = Math.round(c.cx + u * ca - v * sa);
        const z = Math.round(c.cz + u * sa + v * ca);
        const y = Math.round(13 + Math.max(0, v + 1) * 0.75);
        if (!inBounds(x, y, z)) continue;
        const rib = (Math.abs(u) % 2 === 0);
        g.set(x, y, z, rib ? pal.clamShellDark(x, y, z) : pal.clamShellLight(x, y, z), 'glazed_ceramic');
      }
    }
    // Plump warm clam meat resting in the lower half-shell at gy = 13
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -2; dx <= 1; dx += 1) {
        const x = c.cx + dx;
        const z = c.cz + dz;
        if (!inBounds(x, 13, z)) continue;
        g.set(x, 13, z, pal.clamMeat(x, 13, z), 'matte_voxel');
      }
    }
  }

  // 2. Tender diced potato cubes (土豆丁)
  const potatoes = [
    [BX + 4, BZ - 5],
    [BX - 6, BZ + 4],
    [BX + 1, BZ + 7],
    [BX - 8, BZ - 1],
    [BX + 7, BZ - 1],
  ];
  for (const [px, pz] of potatoes) {
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        g.set(px + dx, 13, pz + dz, pal.potatoCube(px + dx, 13, pz + dz), 'matte_voxel');
        if (!isLod1 && dx === 0 && dz === 0) {
          g.set(px, 14, pz, pal.potatoLight(px, 14, pz), 'matte_voxel');
        }
      }
    }
  }

  // 3. Crispy smoky bacon crumbles (培根碎)
  const bacons = isLod1
    ? [
        [BX - 1, BZ + 2],
        [BX + 2, BZ - 2],
        [BX - 5, BZ + 7],
        [BX + 6, BZ + 6],
      ]
    : [
        [BX - 1, BZ + 2],
        [BX + 2, BZ - 2],
        [BX - 5, BZ + 7],
        [BX + 6, BZ + 6],
        [BX - 2, BZ - 7],
        [BX + 8, BZ - 4],
        [BX - 9, BZ + 2],
      ];
  for (const [bx, bz] of bacons) {
    g.set(bx, 13, bz, pal.baconCrisp(bx, 13, bz), 'matte_voxel');
    if (!isLod1) {
      g.set(bx + 1, 13, bz, pal.baconFat(bx + 1, 13, bz), 'matte_voxel');
    }
  }

  // 4. Chopped fresh green parsley (欧芹)
  const parsleys = isLod1
    ? [
        [BX, BZ],
        [BX - 3, BZ + 5],
        [BX + 5, BZ - 3],
        [BX - 6, BZ - 6],
      ]
    : [
        [BX, BZ],
        [BX - 3, BZ + 5],
        [BX + 5, BZ - 3],
        [BX - 6, BZ - 6],
        [BX + 3, BZ + 8],
        [BX - 8, BZ + 4],
        [BX + 9, BZ + 1],
        [BX - 1, BZ - 4],
      ];
  for (const [gx, gz] of parsleys) {
    g.set(gx, 13, gz, pal.parsleyBright(gx, 13, gz), 'matte_voxel');
    if (!isLod1) {
      g.set(gx, 13, gz + 1, pal.parsleyDark(gx, 13, gz + 1), 'matte_voxel');
    }
  }
}

/**
 * Adds two golden-baked square soda crackers and a forged silver soup spoon
 * (`metallic_forged`) on the +X side of the pale wood coaster.
 */
function buildCrackersAndSilverSpoon(g, pal, isLod1) {
  // Two slightly staggered square soda crackers at (x: 42..50, z: 12..21, gy = 2..4)
  const crackers = [
    { cx: 46, cz: 15, y: 2 },
    { cx: 48, cz: 18, y: 3 },
  ];
  for (const cr of crackers) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const x = cr.cx + dx;
        const z = cr.cz + dz;
        if (!inBounds(x, cr.y, z)) continue;
        const isEdge = Math.abs(dx) === 3 || Math.abs(dz) === 3;
        const isDockHole = !isLod1 && (Math.abs(dx) === 1 && Math.abs(dz) === 1);
        const col = isDockHole
          ? pal.crackerToast(x, cr.y, z)
          : (isEdge ? pal.crackerToast(x, cr.y, z) : pal.crackerGold(x, cr.y, z));
        g.set(x, cr.y, z, col, 'matte_voxel');
      }
    }
  }

  // Forged silver soup spoon resting neatly on the +X/+Z board edge (x ~ 46..50, z: 25..42)
  const sx = 47;
  // Oval silver spoon bowl (z: 24..30)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx / 2.4, dz / 3.4);
      if (d > 1.0) continue;
      const x = sx + dx;
      const z = 27 + dz;
      if (!inBounds(x, 3, z)) continue;
      g.set(x, 2, z, pal.silverDark(x, 2, z), 'metallic_forged');
      if (d > 0.58) {
        g.set(x, 3, z, pal.silverBright(x, 3, z), 'metallic_forged');
      }
    }
  }

  // Tapered silver spoon handle (z: 31..42)
  for (let z = 31; z <= 42; z += 1) {
    const x = sx + (z >= 39 ? 1 : 0);
    if (!inBounds(x, 3, z)) continue;
    g.set(x, 2, z, pal.silverDark(x, 2, z), 'metallic_forged');
    g.set(x, 3, z, pal.silverBright(x, 3, z), 'metallic_forged');
    if (!isLod1 && z >= 39 && inBounds(x - 1, 3, z)) {
      g.set(x - 1, 3, z, pal.silverBright(x - 1, 3, z), 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    woodLight: paint('timber', 0xd8c3a3),
    woodBase: paint('timber', 0xb89d76),
    woodRim: paint('timber', 0xa68963),

    bowlCream: paint('glaze', 0xf4efe4),
    seaBlueGlaze: paint('glaze', 0x2e75a8),
    seaBlueDeep: paint('glaze', 0x1e537d),

    chowderCream: paint('glaze', 0xf5ebd2),
    chowderRich: paint('silk', 0xe8d9b5),
    butterSheen: paint('glaze', 0xf7df94),

    clamShellDark: paint('glaze', 0x4b5c6e),
    clamShellLight: paint('glaze', 0x9aa9b8),
    clamMeat: paint('silk', 0xe8c7a7),

    potatoCube: paint('plaster', 0xedd796),
    potatoLight: paint('plaster', 0xf7e7b5),

    baconCrisp: paint('plaster', 0x8f3424),
    baconFat: paint('plaster', 0xd99e84),

    parsleyDark: paint('silk', 0x1f6e32),
    parsleyBright: paint('silk', 0x48b552),

    crackerGold: paint('plaster', 0xe3bd74),
    crackerToast: paint('plaster', 0xb88642),

    silverBright: paint('metal', 0xdce3eb),
    silverDark: paint('metal', 0x9aa6b5),
  };

  // 1. Shallow pale-wood serving coaster grounded flush at gy = 0
  buildPaleWoodCoaster(g, pal);

  // 2. Wide-rimmed coastal sea-blue glazed soup bowl (`glazed_ceramic`)
  buildSeaBlueSoupBowl(g, pal, isLod1);

  // 3. Velvety cream clam chowder broth (`translucent_crystal` sheen)
  buildChowderBroth(g, pal, isLod1);

  // 4. Open clam shells, clam meat, diced potatoes, bacon bits, and parsley
  buildChowderToppings(g, pal, isLod1);

  // 5. Two golden soda crackers and forged silver soup spoon (`metallic_forged`)
  buildCrackersAndSilverSpoon(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.156, y: 0.102, z: 0.114 }),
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
  name: '奶油蛤蜊浓汤碗',
  nameEn: 'Creamy Clam Chowder',
  lore: '海蓝釉边宽檐瓷汤碗稳坐于浅木托垫之上，碗内盛满泛着奶油光泽的乳白蛤蜊浓汤，浮有开口带肋蛤蜊壳与肥美蛤肉、绵软土豆丁、焦香培根碎与鲜翠欧芹，碗侧配有两枚酥脆苏打饼干与银质汤勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'soup', 'chowder', 'seafood', 'tavern_banquet']),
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
