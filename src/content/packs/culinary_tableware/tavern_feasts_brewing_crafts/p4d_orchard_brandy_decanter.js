/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_orchard_brandy_decanter.js
 * Session 5 Phase 4 - Wave P4F28 (Orchard Brandy Decanter).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_orchard_brandy_decanter` (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Brass-rimmed dark walnut liquor tray with corner gallery trim and end
 *   handles (`matte_voxel` + `metallic_forged`), grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1.
 * - Square-shouldered cut-crystal brandy decanter with diamond-cut facets,
 *   brass neck collar, and faceted crystal stopper filled with glowing warm
 *   amber-mahogany orchard brandy (`translucent_crystal`).
 * - Paired with a wide-bowled tulip crystal brandy snifter containing a pour
 *   of orchard brandy, plus a tiny hammered brass tasting dish holding dried
 *   apricot halves and dried orchard pear slices (`glazed_ceramic` +
 *   `matte_voxel`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_orchard_brandy_decanter';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 46;
const GRID_D = 46;
const CX = 31;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '果园白兰地醒酒壶组',
  nameEn: 'Orchard Brandy Decanter',
  category: 'small_prop',
  subCategory: 'culinary_tavern_spirits',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.120 }),
  serving: Object.freeze({ portions: 4, style: 'brandy_decanter_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tavern', 'brandy', 'decanter', 'snifter', 'crystal', 'walnut_tray', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.25, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.25, 0.22]),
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
 * Builds the brass-rimmed dark walnut liquor tray grounded strictly flush at
 * gy = 0..4 across both LOD0 and LOD1.
 */
function buildBrassRimmedWalnutTray(g, pal, isLod1) {
  const halfW = 23;
  const halfD = 16;
  const cornerR = 3.2;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const cx = Math.max(0, Math.abs(dx) - (halfW - cornerR));
      const cz = Math.max(0, Math.abs(dz) - (halfD - cornerR));
      const cDist = Math.hypot(cx, cz);
      if (cDist > cornerR) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const isPerimeter =
        Math.abs(dx) >= halfW - 1 ||
        Math.abs(dz) >= halfD - 1 ||
        cDist > cornerR - 1.25;

      // Grounded walnut tray slab (`gy = 0..2`)
      for (let y = 0; y <= 2; y += 1) {
        if (!inBounds(x, y, z)) continue;
        const grain = ((dz + 20) % 5 === 0);
        const col = isPerimeter
          ? pal.walnutEdge(x, y, z)
          : grain
            ? pal.walnutGrain(x, y, z)
            : pal.walnutMain(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }

      // Forged brass gallery rim (`gy = 3..4`)
      if (isPerimeter) {
        const isRailPost =
          isLod1 ||
          Math.abs(dx) >= halfW - 2 ||
          ((dx + 30) % 4 === 0) ||
          ((dz + 20) % 4 === 0);
        if (isRailPost && inBounds(x, 3, z)) {
          g.set(x, 3, z, pal.brassDark(x, 3, z), 'metallic_forged');
        }
        if (inBounds(x, 4, z)) {
          g.set(x, 4, z, pal.brassBright(x, 4, z), 'metallic_forged');
        }
      }
    }
  }

  // Low forged-brass end handles at +/-X (`dx = +/-24..25`, `gy = 4..5`)
  for (const side of [-1, 1]) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const isEndPost = Math.abs(dz) >= 4;
      const hx = CX + side * (isEndPost ? 24 : 25);
      const hz = CZ + dz;
      if (inBounds(hx, 5, hz)) {
        g.set(hx, 5, hz, pal.brassBright(hx, 5, hz), 'metallic_forged');
      }
      if (isEndPost && inBounds(hx, 4, hz)) {
        g.set(hx, 4, hz, pal.brassDark(hx, 4, hz), 'metallic_forged');
      }
    }
  }
}

/**
 * Builds the square-shouldered cut-crystal brandy decanter with diamond-cut
 * facets, brass neck collar, and faceted crystal stopper (`gy = 3..40`), filled
 * with warm amber-mahogany orchard brandy (`translucent_crystal`).
 */
function buildCrystalBrandyDecanter(g, pal, isLod1) {
  const dx0 = CX - 10;
  const dz0 = CZ - 1;

  // Heavy square chamfered crystal base & body (`gy = 3..25`)
  for (let y = 3; y <= 25; y += 1) {
    // Taper gently at the square shoulders (`gy = 23..25`)
    const halfSpan = y <= 22 ? 7.2 : y === 23 ? 6.2 : y === 24 ? 4.8 : 3.4;
    const chamfer = y <= 22 ? 11.4 : halfSpan * 1.65;
    const innerSpan = halfSpan - 1.35;

    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > halfSpan || az > halfSpan || ax + az > chamfer) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (!inBounds(x, y, z)) continue;

        const isOuterWall =
          y <= 5 ||
          y >= 24 ||
          ax >= innerSpan ||
          az >= innerSpan ||
          ax + az >= chamfer - 1.6;

        if (isOuterWall) {
          // Diamond-cut crystal crosshatch facets on the vertical square sides
          const isFacet =
            !isLod1 &&
            y >= 7 &&
            y <= 21 &&
            (((dx + y) % 4 === 0) || ((dz - y) % 4 === 0));
          const col = isFacet ? pal.crystalSparkle(x, y, z) : pal.crystalClear(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y <= 19) {
          // Glowing amber-mahogany orchard brandy filling the decanter
          const col = y >= 17 ? pal.brandyAmberTop(x, y, z) : pal.brandyMahogany(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Cylindrical crystal neck (`gy = 26..33`) + forged brass collar (`gy = 27`)
  for (let y = 26; y <= 33; y += 1) {
    const rOut = y === 33 ? 3.4 : y === 32 ? 3.0 : 2.6;
    const rIn = 1.45;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (!inBounds(x, y, z)) continue;
        if (y === 27 && r >= rOut - 0.9) {
          g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
        } else {
          g.set(x, y, z, pal.crystalClear(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // Faceted octagonal crystal stopper (`gy = 33..40`)
  const stopperProfile = [
    [33, 1.5],
    [34, 2.3],
    [35, 3.4],
    [36, 4.0],
    [37, 4.0],
    [38, 3.4],
    [39, 2.4],
    [40, 1.3],
  ];
  for (const [y, rad] of stopperProfile) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        // Octagonal diamond cut silhouette
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (!inBounds(x, y, z)) continue;
        const isRidge = !isLod1 && (Math.abs(dx) === Math.abs(dz) || y === 36 || y === 37);
        const col = isRidge ? pal.crystalSparkle(x, y, z) : pal.crystalClear(x, y, z);
        g.set(x, y, z, col, 'translucent_crystal');
      }
    }
  }
}

/**
 * Builds the wide-bowled tulip crystal brandy snifter (`gy = 3..22`) with a
 * warm pour of amber-mahogany brandy in its lower belly.
 */
function buildCrystalBrandySnifter(g, pal, isLod1) {
  const sx = CX + 9;
  const sz = CZ - 4;

  // Foot & short stem (`gy = 3..8`)
  lathe(
    g,
    sx,
    sz,
    [
      [3, 4.6],
      [4, 2.2],
      [5, 1.4],
      [6, 1.3],
      [7, 1.5],
      [8, 2.4],
    ],
    pal.crystalClear,
    'translucent_crystal',
  );

  // Wide-bowled tulip snifter (`gy = 9..22`)
  const bowlProfile = [
    [9, 4.4], [10, 5.7], [11, 6.5], [12, 7.0],
    [13, 7.2], [14, 7.2], [15, 7.0], [16, 6.7],
    [17, 6.3], [18, 5.9], [19, 5.5], [20, 5.2],
    [21, 5.0], [22, 4.9],
  ];

  for (const [y, rOut] of bowlProfile) {
    const rIn = y === 9 ? 0 : rOut - 1.1;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = sx + dx;
        const z = sz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= rIn || y === 9) {
          const isHighlight = !isLod1 && (y === 22 || (dx > 0 && dz < 0 && r > rOut - 0.9));
          const col = isHighlight ? pal.crystalSparkle(x, y, z) : pal.crystalClear(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y >= 10 && y <= 14) {
          const col = y === 14 ? pal.brandyAmberTop(x, y, z) : pal.brandyMahogany(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Builds the tiny hammered brass tasting dish (`gy = 3..5`) holding two
 * dried apricot halves and two dried orchard pear slices (`gy = 5..7`).
 */
function buildBrassFruitDish(g, pal, isLod1) {
  const fx = CX + 11;
  const fz = CZ + 8;

  // Shallow hammered round brass dish (`gy = 3..5`)
  lathe(
    g,
    fx,
    fz,
    [
      [3, 4.8],
      [4, 5.8],
    ],
    pal.brassDark,
    'metallic_forged',
  );
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 4.8 || r > 6.1) continue;
      const x = fx + dx;
      const z = fz + dz;
      if (inBounds(x, 5, z)) {
        g.set(x, 5, z, pal.brassBright(x, 5, z), 'metallic_forged');
      }
    }
  }

  // Two glossy deep-orange dried apricot halves (`gy = 5..7`)
  const apricots = [
    [fx - 2, fz - 2],
    [fx + 2, fz - 1],
  ];
  for (const [ax, az] of apricots) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (r > (dy === 1 ? 1.5 : 2.1)) continue;
          const x = ax + dx;
          const y = 5 + dy;
          const z = az + dz;
          if (!inBounds(x, y, z)) continue;
          const isCenterDimple = !isLod1 && dy === 1 && r < 0.7;
          const col = isCenterDimple ? pal.apricotDeep(x, y, z) : pal.apricotOrange(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Two dried orchard pear slices (`gy = 5..6`) with russet skin rim & seed pips
  const pears = [
    { px: fx - 2, pz: fz + 2, y: 5 },
    { px: fx + 2, pz: fz + 2, y: 6 },
  ];
  for (const p of pears) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        // Tapered pear-slice silhouette
        const ell = (dx * dx) / (2.3 * 2.3) + (dz * dz) / (1.8 * 1.8);
        if (ell > 1.0) continue;
        const x = p.px + dx;
        const z = p.pz + dz;
        if (!inBounds(x, p.y, z)) continue;
        const isSkin = ell > 0.72;
        const isSeed = !isLod1 && dx === 0 && dz === 0;
        let col;
        if (isSeed) {
          col = pal.pearSeed(x, p.y, z);
        } else if (isSkin) {
          col = pal.pearSkin(x, p.y, z);
        } else {
          col = pal.pearFlesh(x, p.y, z);
        }
        g.set(x, p.y, z, col, 'matte_voxel');
        if (p.y === 6 && inBounds(x, 5, z)) {
          g.set(x, 5, z, pal.pearFlesh(x, 5, z), 'matte_voxel');
        }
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
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    walnutMain: paint('timber', 0x5c3a24),
    walnutGrain: paint('endgrain', 0x452918),
    walnutEdge: paint('endgrain', 0x3b2214),
    brassDark: paint('metal', 0xb38432),
    brassBright: paint('metal', 0xddb24e),
    crystalClear: paint('glaze', 0xdbeaf2),
    crystalSparkle: paint('glaze', 0xf4fbff),
    brandyMahogany: paint('glaze', 0x8a3414),
    brandyAmberTop: paint('glaze', 0xc9641e),
    apricotOrange: paint('glaze', 0xe67a1e),
    apricotDeep: paint('glaze', 0xb85212),
    pearFlesh: paint('plaster', 0xe6cf98),
    pearSkin: paint('timber', 0xa67438),
    pearSeed: paint('endgrain', 0x3d2416),
  };

  // 1. Brass-rimmed walnut liquor tray grounded at gy = 0..4
  buildBrassRimmedWalnutTray(g, pal, isLod1);

  // 2. Square-shouldered cut-crystal brandy decanter with faceted stopper
  buildCrystalBrandyDecanter(g, pal, isLod1);

  // 3. Wide-bowled crystal brandy snifter glass
  buildCrystalBrandySnifter(g, pal, isLod1);

  // 4. Tiny brass dish with dried apricot & pear slices
  buildBrassFruitDish(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.155, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.155, y: 0.246, z: 0.105 }),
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
  name: '果园白兰地醒酒壶组',
  nameEn: 'Orchard Brandy Decanter',
  lore: '黄铜镶边核桃木酒盘上端放着方肩刻面水晶白兰地醒酒壶，壶颈束有黄铜环并配多面切割水晶塞，壶内盛满温润琥珀红褐果园白兰地，旁配宽腹郁金香水晶品酒杯与盛放杏干及梨干片的小黄铜碟。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tavern', 'brandy', 'decanter', 'crystal', 'feast']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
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
