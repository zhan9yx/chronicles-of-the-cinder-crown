/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_whole_crispy_suckling.js
 * Session 5 Phase 4 - Wave P4F19 (Whole Crispy Suckling Pig).
 *
 * Implements the V3.2 Mastercraft culinary banquet centerpiece
 * `c11_snk_whole_crispy_suckling` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Grand oval hammered-brass banquet platter (`metallic_forged`) with rolled
 *   rim and end handles seated on carved walnut riser feet grounded flush at
 *   y = 0 across both LOD0 and LOD1.
 * - Glazed lacquered mahogany-amber crispy whole roast suckling pig (semantic culinary/tableware materials
 *   with `translucent_crystal` crackling lacquer sheen) holding a glossy rosy
 *   apple in its mouth, resting on a bed of ruffled green lettuce leaves,
 *   accompanied by a glazed ceramic plum-hoisin dipping bowl (`glazed_ceramic`),
 *   roasted chestnuts, and fresh scallion curls.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_whole_crispy_suckling';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 72;
const GRID_H = 30;
const GRID_D = 48;
const CX = 36;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '脆皮烤乳猪',
  nameEn: 'Whole Crispy Suckling Pig',
  category: 'small_prop',
  subCategory: 'culinary_banquet',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.144 }),
  serving: Object.freeze({ portions: 8, style: 'banquet_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'roast', 'suckling_pig', 'platter', 'feast', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.56, 0.22, 0.36]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.56, 0.22, 0.36]),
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
 * Builds twin carved walnut banquet riser feet grounded strictly flush at
 * gy = 0..2 across both LOD0 and LOD1.
 */
function buildWalnutRisers(g, pal) {
  for (const ox of [-16, 16]) {
    for (let y = 0; y <= 2; y += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (y === 0 && Math.abs(dz) < 4) continue; // arched twin-foot cutout under riser
          const x = CX + ox + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;
          const col = y === 0 ? pal.walnutBase(x, y, z) : pal.walnutWarm(x, y, z);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * Sculpts the grand oval hammered-brass banquet platter (`metallic_forged`)
 * with raised rolled rim and twin decorative end handles.
 */
function buildHammeredBrassPlatter(g, pal, isLod1) {
  // Oval platter floor (gy = 2..3) & flared rolled rim (gy = 4..5)
  for (let y = 2; y <= 5; y += 1) {
    const rxOut = 28.5 + (y - 2) * 1.1;
    const rzOut = 17.5 + (y - 2) * 0.9;
    const rxIn = y <= 3 ? 0 : 25.5 + (y - 4) * 1.2;
    const rzIn = y <= 3 ? 0 : 14.8 + (y - 4) * 1.0;

    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -33; dx <= 33; dx += 1) {
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        if (dOut > 1.0) continue;
        if (rxIn > 0 && Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const dimple = !isLod1 && ((dx * 3 + dz * 5) % 7 === 0);
        const isLip = y === 5 || dOut > 0.92;
        const col = isLip
          ? pal.brassBright(x, y, z)
          : (dimple ? pal.brassDark(x, y, z) : pal.brassWarm(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Twin curved forged-brass banquet handles on -X and +X ends (gy = 5..7)
  for (const side of [-1, 1]) {
    const bx = CX + side * 32;
    for (let y = 5; y <= 7; y += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let k = 0; k <= 2; k += 1) {
          const x = bx + side * k;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;
          const isArch = Math.abs(dz) >= 3 || k === 2 || y === 7;
          const isGap = Math.abs(dz) <= 2 && k === 1 && y === 6;
          if (!isArch || isGap) continue;
          g.set(x, y, z, y === 7 ? pal.brassBright(x, y, z) : pal.brassDark(x, y, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Lays down a ruffled bed of crisp emerald-green lettuce leaves across the
 * brass platter floor.
 */
function buildLettuceBed(g, pal, isLod1) {
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const theta = Math.atan2(dz, dx);
      const frill = 0.08 * Math.sin(theta * 14) + 0.04 * Math.cos(theta * 9);
      const d = Math.hypot(dx / 24.5, dz / 14.5) + frill;
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const y = d > 0.78 && Math.sin(theta * 14) > 0.2 ? 5 : 4;
      const isRib = !isLod1 && Math.abs(Math.sin(theta * 7)) < 0.12 && d > 0.35;
      const col = isRib
        ? pal.lettuceRib(x, y, z)
        : (d > 0.72 ? pal.lettuceBright(x, y, z) : pal.lettuceDark(x, y, z));
      g.set(x, y, z, col, 'matte_organic');
    }
  }
}

/**
 * Sculpts the glazed lacquered mahogany-amber crispy whole roast suckling pig
 * with tucked legs, curled tail, crispy ears, and a rosy apple in its mouth.
 */
function buildRoastSucklingPig(g, pal, isLod1) {
  // 1. Plump roasted torso & haunches (x: CX - 18 .. CX + 13, z: CZ - 9 .. CZ + 9, gy = 5..19)
  for (let x = CX - 18; x <= CX + 13; x += 1) {
    const t = (x - (CX - 18)) / 31; // 0 = rump, 1 = shoulders
    const rxZ = 7.4 + Math.sin(t * Math.PI) * 1.8 - (t < 0.15 ? (0.15 - t) * 18 : 0);
    const ry = 6.2 + Math.sin(t * Math.PI) * 1.4 - (t < 0.15 ? (0.15 - t) * 14 : 0);
    const cy = 11.4 + Math.sin(t * Math.PI) * 0.8;

    for (let y = 5; y <= 19; y += 1) {
      for (let z = CZ - 10; z <= CZ + 10; z += 1) {
        const dz = z - CZ;
        const dy = y - cy;
        const d = Math.hypot(dz / Math.max(1.5, rxZ), dy / Math.max(1.5, ry));
        if (d > 1.0) continue;
        // Crispy scored crackling skin lines & translucent amber-mahogany lacquer glaze
        const isScore = !isLod1 && y >= 13 && ((x + z) % 5 === 0 || (x - z + 80) % 5 === 0);
        const isLacquerTop = y >= 14 && d > 0.80 && !isScore;
        if (isLacquerTop) {
          const col = y >= 17 ? pal.lacquerAmber(x, y, z) : pal.lacquerMahogany(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (isScore) {
          g.set(x, y, z, pal.crackleChar(x, y, z), 'matte_organic');
        } else {
          const col = y <= 8 ? pal.roastGold(x, y, z) : pal.roastMahogany(x, y, z);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // 2. Four tucked crispy roasted legs & trotters (hind & front, L & R)
  const legs = [
    { cx: CX - 12, cz: CZ - 8, dirX: -1 },
    { cx: CX - 12, cz: CZ + 8, dirX: -1 },
    { cx: CX + 7, cz: CZ - 8, dirX: 1 },
    { cx: CX + 7, cz: CZ + 8, dirX: 1 },
  ];
  for (const lg of legs) {
    for (let dy = 0; dy <= 5; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx / 3.0, dz / 2.2, (dy - 2.2) / 3.0);
          if (d > 1.0) continue;
          const x = lg.cx + dx;
          const y = 5 + dy;
          const z = lg.cz + dz;
          const isTrotter = dx * lg.dirX >= 2 && dy <= 1;
          g.set(x, y, z, isTrotter ? pal.crackleChar(x, y, z) : pal.roastMahogany(x, y, z), 'matte_organic');
        }
      }
    }
  }

  // 3. Curled little roasted tail at -X rump (x: CX - 20 .. CX - 18)
  for (let i = 0; i <= 4; i += 1) {
    const tx = CX - 19 - (i >= 2 ? 1 : 0);
    const ty = 12 + (i % 2);
    const tz = CZ + (i >= 3 ? 1 : 0);
    g.set(tx, ty, tz, pal.crackleChar(tx, ty, tz), 'matte_organic');
  }

  // 4. Sculpted roast pig head facing +X (x: CX + 12 .. CX + 22, gy = 7..17)
  for (let x = CX + 12; x <= CX + 22; x += 1) {
    const t = (x - (CX + 12)) / 10; // 0 = neck, 1 = snout tip
    const rxZ = 5.8 - t * 2.8;
    const ry = 5.0 - t * 2.2;
    const cy = 12.2 - t * 1.4;
    for (let y = 7; y <= 18; y += 1) {
      for (let z = CZ - 6; z <= CZ + 6; z += 1) {
        const d = Math.hypot((z - CZ) / Math.max(1.2, rxZ), (y - cy) / Math.max(1.2, ry));
        if (d > 1.0) continue;
        // Open lower jaw cavity at front for the rosy apple
        if (x >= CX + 19 && y <= 10 && Math.abs(z - CZ) <= 2) continue;
        const isEye = x === CX + 17 && y === 14 && Math.abs(z - CZ) === 3;
        const isGlaze = y >= 14 && d > 0.82 && !isEye;
        if (isEye) {
          g.set(x, y, z, pal.crackleChar(x, y, z), 'matte_organic');
        } else if (isGlaze) {
          g.set(x, y, z, pal.lacquerAmber(x, y, z), 'translucent_crystal');
        } else {
          g.set(x, y, z, pal.roastMahogany(x, y, z), 'matte_organic');
        }
      }
    }
  }

  // 5. Two crispy triangular ears perched atop the roast head (gy = 16..20)
  for (const side of [-1, 1]) {
    const ez = CZ + side * 4;
    for (let dy = 0; dy <= 4; dy += 1) {
      for (let dx = 0; dx <= 3 - Math.floor(dy * 0.6); dx += 1) {
        const x = CX + 14 + dx;
        const y = 16 + dy;
        const z = ez + (dy >= 3 ? side : 0);
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, dy >= 3 ? pal.crackleChar(x, y, z) : pal.roastGold(x, y, z), 'matte_organic');
      }
    }
  }

  // 6. Glossy rosy-red apple held in the pig's open mouth (x: CX + 20 .. CX + 25, gy = 7..12)
  const ax = CX + 22;
  const ay = 9.5;
  const az = CZ;
  for (let y = 7; y <= 12; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx / 2.6, (y - ay) / 2.5, dz / 2.6);
        if (d > 1.0) continue;
        const x = ax + dx;
        const z = az + dz;
        const isHighlight = y >= 11 && dx >= 0;
        g.set(x, y, z, isHighlight ? pal.appleBright(x, y, z) : pal.appleRed(x, y, z), isHighlight ? 'translucent_crystal' : 'matte_organic');
      }
    }
  }
  // Tiny stem & fresh green apple leaf atop the apple
  g.set(ax, 13, az, pal.walnutBase(ax, 13, az), 'matte_organic');
  g.set(ax + 1, 13, az + 1, pal.lettuceBright(ax + 1, 13, az + 1), 'foliage_herb');
}

/**
 * Adds the glazed ceramic plum-hoisin dipping bowl (`glazed_ceramic` +
 * `translucent_crystal`), roasted chestnuts, and fresh scallion curls around
 * the roast suckling pig.
 */
function buildBanquetSides(g, pal, isLod1) {
  // 1. Small glazed ceramic plum-hoisin dipping bowl at front-left (CX - 19, CZ + 10)
  const bx = CX - 19;
  const bz = CZ + 10;
  for (let y = 4; y <= 8; y += 1) {
    const rOut = 3.8 + (y - 4) * 0.25;
    const rIn = y === 4 ? 0 : 2.8 + (y - 5) * 0.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 8 ? pal.bowlRim(x, y, z) : pal.bowlCeladon(x, y, z), 'glazed_ceramic');
      }
    }
  }
  // Glossy dark plum-hoisin sauce inside the dipping bowl (`translucent_crystal`)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, dz) > 2.9) continue;
      g.set(bx + dx, 6, bz + dz, pal.hoisinDark(bx + dx, 6, bz + dz), 'glazed_amber');
      g.set(bx + dx, 7, bz + dz, pal.hoisinGlaze(bx + dx, 7, bz + dz), 'translucent_crystal');
    }
  }

  // 2. Six plump roasted chestnuts scattered along the platter flanks
  const chestnuts = [
    [CX - 22, CZ - 6],
    [CX - 15, CZ - 11],
    [CX - 4, CZ - 12],
    [CX + 9, CZ - 11],
    [CX - 6, CZ + 12],
    [CX + 11, CZ + 11],
  ];
  for (const [cx, cz] of chestnuts) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dy === 2 && (dx !== 0 || dz !== 0)) continue;
          const x = cx + dx;
          const y = 5 + dy;
          const z = cz + dz;
          if (!inBounds(x, y, z)) continue;
          const isSplit = dy === 2;
          g.set(x, y, z, isSplit ? pal.chestnutGold(x, y, z) : pal.chestnutShell(x, y, z), 'matte_organic');
        }
      }
    }
  }

  // 3. Fresh sliced scallion curls tucked around the pig's flanks
  const curls = isLod1
    ? [
        [CX + 2, CZ + 11],
        [CX - 10, CZ - 11],
        [CX + 18, CZ + 8],
      ]
    : [
        [CX + 2, CZ + 11],
        [CX - 10, CZ - 11],
        [CX + 18, CZ + 8],
        [CX + 18, CZ - 8],
        [CX - 2, CZ + 12],
        [CX + 3, CZ - 12],
      ];
  for (const [sx, sz] of curls) {
    g.set(sx, 5, sz, pal.scallionGreen(sx, 5, sz), 'foliage_herb');
    g.set(sx + 1, 6, sz, pal.scallionWhite(sx + 1, 6, sz), 'foliage_herb');
    if (!isLod1) {
      g.set(sx + 1, 6, sz + 1, pal.scallionGreen(sx + 1, 6, sz + 1), 'foliage_herb');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutWarm: paint('timber', 0x6b4429),
    walnutBase: paint('endgrain', 0x452a18),

    brassWarm: paint('metal', 0xc99a42),
    brassBright: paint('metal', 0xe6be65),
    brassDark: paint('metal', 0x8f6824),

    lettuceDark: paint('silk', 0x267532),
    lettuceBright: paint('silk', 0x4db54e),
    lettuceRib: paint('silk', 0xcbe3a6),

    roastMahogany: paint('glaze', 0x9c3d16),
    roastGold: paint('plaster', 0xc96b24),
    lacquerMahogany: paint('glaze', 0xb84616),
    lacquerAmber: paint('glaze', 0xde7a24),
    crackleChar: paint('endgrain', 0x3b1a0c),

    appleRed: paint('glaze', 0xc9222a),
    appleBright: paint('glaze', 0xf04848),

    bowlCeladon: paint('glaze', 0xd6e3d8),
    bowlRim: paint('glaze', 0xb3c7b8),
    hoisinDark: paint('ashlar', 0x381512),
    hoisinGlaze: paint('glaze', 0x63211a),

    chestnutShell: paint('endgrain', 0x5c2c16),
    chestnutGold: paint('plaster', 0xe6b85c),

    scallionGreen: paint('silk', 0x45b84b),
    scallionWhite: paint('silk', 0xf2f0e4),
  };

  // 1. Carved walnut riser feet grounded strictly flush at gy = 0
  buildWalnutRisers(g, pal);

  // 2. Grand oval hammered-brass banquet platter (`metallic_forged`)
  buildHammeredBrassPlatter(g, pal, isLod1);

  // 3. Bed of fresh ruffled green lettuce leaves
  buildLettuceBed(g, pal, isLod1);

  // 4. Glazed lacquered mahogany-amber crispy whole roast suckling pig + rosy apple
  buildRoastSucklingPig(g, pal, isLod1);

  // 5. Plum-hoisin glazed dipping bowl, roasted chestnuts, and scallion curls
  buildBanquetSides(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.276, y: 0, z: -0.168 }),
  max: Object.freeze({ x: 0.276, y: 0.168, z: 0.168 }),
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
  name: '脆皮烤乳猪',
  nameEn: 'Whole Crispy Suckling Pig',
  lore: '雕花胡桃木底座稳托宏伟的椭圆形锤纹黄铜宴会大盘，新鲜翠绿生菜叶上端卧整只油亮红褐琥珀脆皮烤乳猪，口衔红润苹果，周身环绕青瓷梅子海鲜蘸酱碟、烤栗子与鲜葱丝卷。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'banquet', 'roast', 'suckling_pig', 'tavern_banquet']),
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
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'translucent_crystal', 'foliage_herb', 'glazed_ceramic', 'glazed_amber']),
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
