/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_hunter_spiced_sausage.js
 * Session 5 Phase 4 - Wave P4F15 (Hunter Spiced Sausage).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_hunter_spiced_sausage` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Thick rustic oak cutting board with paddle handle and juice groove grounded
 *   flush at y = 0 across both LOD0 and LOD1.
 * - Two glossy char-grilled russet spiced smoked sausages (one whole with dark
 *   grill cross-marks and glistening oil sheen via `translucent_crystal`; one
 *   diagonally sliced revealing marbled spiced meat and cracked peppercorns).
 * - Paired with a small glazed ceramic dish of whole-grain yellow mustard
 *   (`glazed_ceramic`), fanned dill pickle slices, thick dark rye bread slices,
 *   and a forged steel hunter's dining knife (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_hunter_spiced_sausage';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 18;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '猎人香料烤肠板',
  nameEn: 'Hunter Spiced Sausage',
  category: 'small_prop',
  subCategory: 'culinary_charcuterie',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.048 }),
  serving: Object.freeze({ portions: 2, style: 'cutting_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['sausage', 'charcuterie', 'board', 'tavern', 'snack', 'small_prop']),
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

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the thick rustic oak cutting board with paddle handle and subtle top
 * juice groove grounded strictly flush at gy = 0..2 (both LOD0 and LOD1).
 */
function buildOakCuttingBoard(g, pal, isLod1) {
  // Main rectangular board with softly rounded corners (x: 4..50, z: 6..38, gy = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 6; z <= 38; z += 1) {
      for (let x = 4; x <= 50; x += 1) {
        const dx = Math.max(0, Math.abs(x - 27) - 20.5);
        const dz = Math.max(0, Math.abs(z - 22) - 13.5);
        if (Math.hypot(dx, dz) > 2.8) continue;
        // Subtle perimeter juice groove on top face in LOD0
        const onGroove = !isLod1 && y === 2 && (
          ((x === 7 || x === 47) && z >= 9 && z <= 35) ||
          ((z === 9 || z === 35) && x >= 7 && x <= 47)
        );
        if (onGroove) continue;
        const isEdge = x <= 5 || x >= 49 || z <= 7 || z >= 37;
        const col = y === 0
          ? pal.oakDark(x, y, z)
          : (isEdge ? pal.oakRim(x, y, z) : pal.oakWarm(x, y, z));
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Carved oak paddle handle with hanging hole on +X end (x: 50..59, z: 18..26, gy = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 18; z <= 26; z += 1) {
      for (let x = 50; x <= 59; x += 1) {
        const dEnd = Math.hypot((x - 56) / 3.4, (z - 22) / 4.2);
        if (x > 55 && dEnd > 1.0) continue;
        // Hanging hole through handle
        if (Math.hypot(x - 55, z - 22) < 1.6) continue;
        const col = y === 0 ? pal.oakDark(x, y, z) : pal.oakWarm(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts two plump glossy char-grilled hunter spiced sausages:
 * - Upper sausage: whole curved link with dark charcoal grill marks and glossy oil sheen.
 * - Lower sausage: half-link plus 4 angled diagonal slices showing meat marbling & peppercorns.
 */
function buildSpicedSausages(g, pal, isLod1) {
  // 1. Whole curved smoked sausage (x: 9..36, z ~ 14.5 + gentle curve, gy = 3..8)
  for (let x = 9; x <= 36; x += 1) {
    const t = (x - 9) / 27;
    const cz = 14.2 + Math.sin(t * Math.PI) * 1.8;
    // Pinched casing tips at both ends
    const endFactor = Math.min(1, Math.min(t * 7.5, (1 - t) * 7.5));
    const r = 0.9 + 2.1 * Math.sqrt(Math.max(0, endFactor));
    for (let y = 3; y <= 9; y += 1) {
      for (let z = 10; z <= 20; z += 1) {
        const d = Math.hypot(z - cz, y - 5.6);
        if (d > r) continue;
        // Diagonal char-grill cross-hatch marks
        const grill = ((x + z) % 6 === 0) || (!isLod1 && ((x - z + 60) % 8 === 0));
        const isTopSheen = y >= 7 && d > r - 1.05 && !grill && ((x + z) % 2 === 0);
        if (isTopSheen) {
          g.set(x, y, z, pal.sausageOilSheen(x, y, z), 'translucent_crystal');
        } else if (grill && y >= 5) {
          g.set(x, y, z, pal.charMark(x, y, z), 'matte_voxel');
        } else {
          g.set(x, y, z, pal.sausageSkin(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 2. Lower half-link spiced sausage (x: 9..24, z ~ 23.5, gy = 3..8) with angled cut face
  for (let x = 9; x <= 25; x += 1) {
    const t = (x - 9) / 16;
    const cz = 23.5 - Math.sin(t * Math.PI * 0.7) * 0.9;
    const startFactor = Math.min(1, t * 5.0);
    const r = 1.0 + 2.0 * Math.sqrt(Math.max(0, startFactor));
    for (let y = 3; y <= 9; y += 1) {
      for (let z = 19; z <= 28; z += 1) {
        // Diagonal cut plane at x + 0.5 * (z - cz) > 23.8
        const cutVal = x + 0.45 * (z - cz);
        if (cutVal > 24.4) continue;
        const d = Math.hypot(z - cz, y - 5.6);
        if (d > r) continue;
        const onCutFace = cutVal >= 23.3;
        if (onCutFace) {
          const isPepper = !isLod1 && ((x * 3 + y * 5 + z * 7) % 11 === 0);
          const isFat = ((x * 7 + y * 3 + z * 5) % 7 === 0);
          const col = isPepper
            ? pal.peppercorn(x, y, z)
            : (isFat ? pal.sausageFat(x, y, z) : pal.sausageMeat(x, y, z));
          g.set(x, y, z, col, 'matte_voxel');
        } else {
          const grill = (x + z) % 6 === 0;
          const isTopSheen = y >= 7 && d > r - 1.0 && !grill && ((x + z) % 2 === 0);
          if (isTopSheen) {
            g.set(x, y, z, pal.sausageOilSheen(x, y, z), 'translucent_crystal');
          } else {
            g.set(x, y, z, grill && y >= 5 ? pal.charMark(x, y, z) : pal.sausageSkin(x, y, z), 'matte_voxel');
          }
        }
      }
    }
  }

  // 3. Four fanned diagonal sausage slices (x: 27..38, z: 21..27, gy = 3..6)
  const slices = [
    { cx: 28, cz: 23, y0: 3 },
    { cx: 31, cz: 24, y0: 3 },
    { cx: 34, cz: 23, y0: 3 },
    { cx: 37, cz: 25, y0: 3 },
  ];
  for (const sl of slices) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx / 2.2, dz / 3.0);
          if (d > 1.0) continue;
          const x = sl.cx + dx;
          const y = sl.y0 + dy;
          const z = sl.cz + dz;
          const isCasing = d > 0.76;
          if (isCasing) {
            g.set(x, y, z, pal.sausageSkin(x, y, z), 'matte_voxel');
          } else if (dy === 2) {
            const isPepper = !isLod1 && ((x + z * 3) % 7 === 0);
            const isFat = ((x * 5 + z) % 6 === 0);
            const col = isPepper
              ? pal.peppercorn(x, y, z)
              : (isFat ? pal.sausageFat(x, y, z) : pal.sausageMeat(x, y, z));
            g.set(x, y, z, col, 'matte_voxel');
          } else {
            g.set(x, y, z, pal.sausageMeat(x, y, z), 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Adds a small glazed ceramic condiment dish (`glazed_ceramic`) filled with
 * whole-grain yellow mustard seeds.
 */
function buildMustardDish(g, pal, isLod1) {
  const mx = 43;
  const mz = 14;
  // Glazed ceramic ramekin walls & base (gy = 3..7)
  for (let y = 3; y <= 7; y += 1) {
    const rOut = 4.6 + (y - 3) * 0.25;
    const rIn = y === 3 ? 0 : 3.4 + (y - 4) * 0.2;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = mx + dx;
        const z = mz + dz;
        g.set(x, y, z, y === 7 ? pal.dishRim(x, y, z) : pal.dishWhite(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // Whole-grain yellow mustard filling (gy = 4..6) with dark mustard seed flecks
  for (let y = 4; y <= 6; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > (y === 6 ? 3.6 : 3.4)) continue;
        const x = mx + dx;
        const z = mz + dz;
        const isSeed = !isLod1 && y === 6 && ((dx * 5 + dz * 7 + 40) % 7 === 0);
        const isGlint = y === 6 && r <= 1.8 && !isSeed;
        if (isGlint) {
          g.set(x, y, z, pal.mustardBright(x, y, z), 'translucent_crystal');
        } else {
          g.set(x, y, z, isSeed ? pal.mustardSeed(x, y, z) : pal.mustardGold(x, y, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Adds fanned ridged dill pickle slices and two thick rustic dark rye bread
 * slices on the cutting board.
 */
function buildPicklesAndRyeBread(g, pal, isLod1) {
  // 1. Three fanned dill pickle slices near (x: 42..46, z: 23..28)
  const pickles = [
    { cx: 43, cz: 23, y: 3 },
    { cx: 45, cz: 26, y: 3 },
    { cx: 42, cz: 27, y: 4 },
  ];
  for (const pk of pickles) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 2.4) continue;
        const x = pk.cx + dx;
        const z = pk.cz + dz;
        const isRind = r > 1.65;
        g.set(x, pk.y, z, isRind ? pal.pickleRind(x, pk.y, z) : pal.pickleCore(x, pk.y, z), 'matte_voxel');
      }
    }
  }

  // 2. Two thick rustic dark rye bread slices shingled on the lower-left (x: 9..24, z: 29..36)
  const breads = [
    { x0: 9, x1: 17, z0: 30, z1: 35, y0: 3, y1: 4 },
    { x0: 15, x1: 24, z0: 30, z1: 36, y0: 4, y1: 5 },
  ];
  for (const br of breads) {
    for (let y = br.y0; y <= br.y1; y += 1) {
      for (let z = br.z0; z <= br.z1; z += 1) {
        for (let x = br.x0; x <= br.x1; x += 1) {
          const isCrust = x === br.x0 || x === br.x1 || z === br.z0 || z === br.z1;
          const isSeed = !isLod1 && y === br.y1 && !isCrust && ((x * 3 + z * 5) % 9 === 0);
          const col = isCrust
            ? pal.ryeCrust(x, y, z)
            : (isSeed ? pal.ryeSeed(x, y, z) : pal.ryeCrumb(x, y, z));
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Places a forged steel hunter's dining knife (`metallic_forged` blade + dark
 * walnut handle) resting along the lower-right edge of the oak cutting board.
 */
function buildHunterKnife(g, pal, isLod1) {
  const kz = 33;
  // Forged steel blade (x: 27..39, z: 32..34, gy = 3)
  for (let x = 27; x <= 39; x += 1) {
    const t = (x - 27) / 12;
    // Tapered drop-point tip on the -X end
    const zMin = t < 0.25 ? kz : kz - 1;
    const zMax = kz + 1;
    for (let z = zMin; z <= zMax; z += 1) {
      const isSpine = z === zMin;
      g.set(x, 3, z, isSpine ? pal.steelDark(x, 3, z) : pal.steelBright(x, 3, z), 'metallic_forged');
    }
  }

  // Steel bolster collar (x: 40, z: 32..34, gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let z = kz - 1; z <= kz + 1; z += 1) {
      g.set(40, y, z, pal.steelDark(40, y, z), 'metallic_forged');
    }
  }

  // Riveted dark walnut wooden knife handle (x: 41..48, z: 32..34, gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let z = kz - 1; z <= kz + 1; z += 1) {
      for (let x = 41; x <= 48; x += 1) {
        const isRivet = !isLod1 && y === 4 && z === kz && (x === 43 || x === 46);
        g.set(x, y, z, isRivet ? pal.steelBright(x, y, z) : pal.walnutGrip(x, y, z), isRivet ? 'metallic_forged' : 'matte_voxel');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakWarm: paint('timber', 0xb58350),
    oakRim: paint('timber', 0x8c6036),
    oakDark: paint('endgrain', 0x664222),

    sausageSkin: paint('glaze', 0x8f331c),
    sausageOilSheen: paint('glaze', 0xc95a2e),
    charMark: paint('endgrain', 0x2b1710),
    sausageMeat: paint('plaster', 0xb5483a),
    sausageFat: paint('silk', 0xf0dfca),
    peppercorn: paint('ashlar', 0x211e1d),

    dishWhite: paint('glaze', 0xf2ede2),
    dishRim: paint('glaze', 0xc9b99b),
    mustardGold: paint('plaster', 0xdca822),
    mustardBright: paint('glaze', 0xf2c63d),
    mustardSeed: paint('ashlar', 0x4f3518),

    pickleRind: paint('silk', 0x2f6b2e),
    pickleCore: paint('silk', 0x9ec466),

    ryeCrust: paint('endgrain', 0x3b2619),
    ryeCrumb: paint('plaster', 0x6b4a33),
    ryeSeed: paint('plaster', 0xd6c298),

    steelBright: paint('metal', 0xd4dce6),
    steelDark: paint('metal', 0x8d99a8),
    walnutGrip: paint('timber', 0x472d1c),
  };

  // 1. Thick oak cutting board grounded strictly at gy = 0
  buildOakCuttingBoard(g, pal, isLod1);

  // 2. Two char-grilled glossy spiced sausages (whole + diagonally sliced)
  buildSpicedSausages(g, pal, isLod1);

  // 3. Small glazed ceramic dish of whole-grain yellow mustard (`glazed_ceramic`)
  buildMustardDish(g, pal, isLod1);

  // 4. Dill pickle slices and thick dark rye bread slices
  buildPicklesAndRyeBread(g, pal, isLod1);

  // 5. Forged steel hunter's dining knife (`metallic_forged`)
  buildHunterKnife(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.174, y: 0.054, z: 0.102 }),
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
  name: '猎人香料烤肠板',
  nameEn: 'Hunter Spiced Sausage',
  lore: '厚实橡木长切板上横卧两根带炭烤网格纹的油亮红褐香料熏肠，其中一根斜切数片露出肥瘦相间的肉粒与黑胡椒籽，旁配白釉小瓷碟黄芥末籽酱、酸黄瓜片、黑面包片与钢制猎人餐刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'sausage', 'charcuterie', 'tavern_banquet']),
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
