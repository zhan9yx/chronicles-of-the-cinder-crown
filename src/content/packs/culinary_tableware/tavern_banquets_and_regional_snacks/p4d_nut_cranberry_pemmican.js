/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_nut_cranberry_pemmican.js
 * Session 5 Phase 4 (Wave P4F16 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_nut_cranberry_pemmican` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Nut & Cranberry Pemmican (`坚果蔓越莓肉干饼` / `Nut & Cranberry Pemmican`):
 * - Weathered pine travel board with chamfered edges and carved grip tab resting
 *   strictly flush at y = 0 (`wood_oak`).
 * - Folded waxed linen/parchment wrap laid across the board (`linen_cloth`),
 *   holding a rustic stack of dense dark-mahogany pemmican travel bars studded
 *   with ruby dried cranberries (`glazed_ceramic` candied sheen) and pale crushed
 *   walnuts/almonds, bound with crossed hemp twine and a top knot.
 * - Accompanied by a small glazed stoneware pinch dish holding loose dried
 *   cranberries and toasted nuts (`glazed_ceramic`), plus a brass-riveted forged
 *   steel trail knife with dark walnut handle scales (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_nut_cranberry_pemmican';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 20;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '坚果蔓越莓肉干饼',
  nameEn: 'Nut & Cranberry Pemmican',
  category: 'small_prop',
  subCategory: 'culinary_ration',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 3, style: 'trail_ration_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pemmican', 'ration', 'cranberry', 'nuts', 'snack', 'small_prop']),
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
 * Stamps the weathered pine travel board grounded strictly flush at gy = 0
 * (bounds.min.y === 0 across both LOD0 and LOD1).
 */
function buildPineTravelBoard(g, pal, isLod1) {
  const minX = 7;
  const maxX = 50;
  const minZ = 5;
  const maxZ = 36;

  // Main pine plank body (gy = 0..2) with chamfered corners
  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 3 && z < minZ + 3 ? Math.hypot(minX + 3 - x, minZ + 3 - z) : 0) ||
          (x > maxX - 3 && z < minZ + 3 ? Math.hypot(x - (maxX - 3), minZ + 3 - z) : 0) ||
          (x < minX + 3 && z > maxZ - 3 ? Math.hypot(minX + 3 - x, z - (maxZ - 3)) : 0) ||
          (x > maxX - 3 && z > maxZ - 3 ? Math.hypot(x - (maxX - 3), z - (maxZ - 3)) : 0);
        if (cornerDist > 3.1 - inset * 0.6) continue;

        const isEdge = x === minX || x === maxX || z === minZ || z === maxZ;
        const isSeam = !isLod1 && y === 2 && (z === 15 || z === 26);
        const col = isEdge || isSeam
          ? pal.pineDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.65 ? pal.pineLight(x, y, z) : pal.pineBase(x, y, z));
        setSafe(g, x, y, z, col, 'wood_oak');
      }
    }
  }

  // Carved wooden travel handle tab on the left (-X) side with hanging hole (gy = 1..2)
  for (let y = 1; y <= 2; y += 1) {
    for (let z = 16; z <= 25; z += 1) {
      for (let x = 2; x <= 7; x += 1) {
        if (x === 2 && (z === 16 || z === 25)) continue;
        // Center leather-lanyard hole in the handle
        if (x >= 4 && x <= 5 && z >= 20 && z <= 21) continue;
        const isRim = x === 2 || z === 16 || z === 25;
        const col = isRim ? pal.pineDark(x, y, z) : pal.pineBase(x, y, z);
        setSafe(g, x, y, z, col, 'wood_oak');
      }
    }
  }
}

/**
 * Lays down the folded waxed linen / parchment ration wrap on the board (gy = 3..4).
 */
function buildWaxedLinenWrap(g, pal, isLod1) {
  const minX = 9;
  const maxX = 36;
  const minZ = 8;
  const maxZ = 33;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      // Slightly organic folded parchment silhouette
      const wave = Math.round(Math.sin(x * 0.25) * 0.7 + Math.cos(z * 0.22) * 0.7);
      if (x === minX && (z < minZ + 3 || z > maxZ - 2)) continue;
      if (x === maxX && (z < minZ + 2 || z > maxZ - 3)) continue;

      const isFoldCrease = !isLod1 && (Math.abs((x - 10) - (z - 9)) <= 1 || x === 22);
      const isEdge = x <= minX + 1 || x >= maxX - 1 || z <= minZ + 1 || z >= maxZ - 1;
      const col = isFoldCrease
        ? pal.linenFold(x, 3, z)
        : (isEdge ? pal.linenEdge(x, 3, z) : pal.linenWarm(x, 3, z));
      setSafe(g, x, 3, z, col, 'linen_cloth');

      // Turned-up folded corner flap on front-left & rear-left
      if ((x <= minX + 3 && z <= minZ + 3 && (x - minX) + (z - minZ) <= 4) ||
          (x <= minX + 3 && z >= maxZ - 3 && (x - minX) + (maxZ - z) <= 4)) {
        setSafe(g, x, 4, z, pal.linenEdge(x, 4, z), 'linen_cloth');
      } else if (wave > 0 && isEdge && !isLod1) {
        setSafe(g, x, 3, z, pal.linenFold(x, 3, z), 'linen_cloth');
      }
    }
  }
}

/**
 * Stamps a single dense dark-mahogany pemmican travel bar studded with ruby
 * dried cranberries and pale crushed walnuts/almonds.
 */
function stampPemmicanBar(g, pal, x0, x1, y0, y1, z0, z1, isLod1) {
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Subtle hand-pressed rounded bevel on top edges
        const onCorner = (x === x0 || x === x1) && (z === z0 || z === z1);
        if (y === y1 && onCorner) continue;

        const r = hash3(x, y, z);
        const isSurface = y === y1 || x === x0 || x === x1 || z === z0 || z === z1;

        if (isSurface && r > 0.84) {
          // Ruby dried cranberry jewel (glazed_ceramic on top for candied sheen)
          const cCol = r > 0.92 ? pal.cranberryBright(x, y, z) : pal.cranberryDeep(x, y, z);
          setSafe(g, x, y, z, cCol, y === y1 ? 'glazed_ceramic' : 'organic_food');
        } else if (isSurface && r < 0.14) {
          // Pale crushed walnut / almond chunk
          const nCol = r < 0.07 ? pal.nutPale(x, y, z) : pal.nutToasted(x, y, z);
          setSafe(g, x, y, z, nCol, 'organic_food');
        } else {
          // Dense dark-mahogany tallow-cured meat matrix
          const mCol = r > 0.62
            ? pal.pemmicanLight(x, y, z)
            : (r < 0.28 ? pal.pemmicanDeep(x, y, z) : pal.pemmicanBase(x, y, z));
          setSafe(g, x, y, z, mCol, 'organic_food');
        }
      }
    }
  }

  // Extra pressed cranberry/nut studs proud on top surface in LOD0
  if (!isLod1) {
    for (let z = z0 + 1; z <= z1 - 1; z += 2) {
      for (let x = x0 + 1; x <= x1 - 1; x += 2) {
        const h = hash3(x + 17, y1 + 1, z + 31);
        if (h > 0.82) {
          setSafe(g, x, y1, z, pal.cranberryBright(x, y1, z), 'glazed_ceramic');
        } else if (h < 0.12) {
          setSafe(g, x, y1, z, pal.nutPale(x, y1, z), 'organic_food');
        }
      }
    }
  }
}

/**
 * Sculpts the stacked pemmican travel bars, a sliced tasting wedge, and crossed
 * hemp twine binding with a rustic knot.
 */
function buildPemmicanStackAndTwine(g, pal, isLod1) {
  // Base Bar A (rear): x = 12..30, y = 4..7, z = 11..18
  stampPemmicanBar(g, pal, 12, 30, 4, 7, 11, 18, isLod1);

  // Base Bar B (front): x = 12..30, y = 4..7, z = 20..27
  stampPemmicanBar(g, pal, 12, 30, 4, 7, 20, 27, isLod1);

  // Top Stacked Bar C (centered across A & B): x = 13..29, y = 8..11, z = 15..23
  stampPemmicanBar(g, pal, 13, 29, 8, 11, 15, 23, isLod1);

  // Sliced half-bar / tasting cut resting in front-right of the parchment: x = 19..28, y = 4..6, z = 29..32
  stampPemmicanBar(g, pal, 19, 28, 4, 6, 29, 32, isLod1);

  // Crossed hemp twine binding around the stacked bars (wrapping at x = 18 & x = 24, plus lengthwise at z = 19)
  const twineXs = [18, 24];
  for (const tx of twineXs) {
    // Top across Bar C (y = 12)
    for (let z = 15; z <= 23; z += 1) {
      setSafe(g, tx, 12, z, pal.twineLight(tx, 12, z), 'rope_hemp');
    }
    // Vertical sides of Bar C (y = 8..11)
    for (let y = 8; y <= 11; y += 1) {
      setSafe(g, tx, y, 14, pal.twineBase(tx, y, 14), 'rope_hemp');
      setSafe(g, tx, y, 24, pal.twineBase(tx, y, 24), 'rope_hemp');
    }
    // Shoulder across Base Bars A & B (y = 8)
    for (let z = 11; z <= 14; z += 1) {
      setSafe(g, tx, 8, z, pal.twineBase(tx, 8, z), 'rope_hemp');
    }
    for (let z = 24; z <= 27; z += 1) {
      setSafe(g, tx, 8, z, pal.twineBase(tx, 8, z), 'rope_hemp');
    }
    // Outer vertical drops down to parchment (y = 4..7)
    for (let y = 4; y <= 7; y += 1) {
      setSafe(g, tx, y, 10, pal.twineDark(tx, y, 10), 'rope_hemp');
      setSafe(g, tx, y, 28, pal.twineDark(tx, y, 28), 'rope_hemp');
    }
  }

  // Lengthwise hemp twine tie across Top Bar C (z = 19, y = 12) + side drops
  for (let x = 13; x <= 29; x += 1) {
    setSafe(g, x, 12, 19, pal.twineLight(x, 12, 19), 'rope_hemp');
  }
  for (let y = 8; y <= 11; y += 1) {
    setSafe(g, 12, y, 19, pal.twineBase(12, y, 19), 'rope_hemp');
    setSafe(g, 30, y, 19, pal.twineBase(30, y, 19), 'rope_hemp');
  }

  // Hemp twine bow & knot atop Bar C (x = 20..22, y = 12..13, z = 18..20)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
      setSafe(g, 21 + dx, 13, 19 + dz, pal.twineLight(21 + dx, 13, 19 + dz), 'rope_hemp');
    }
  }
  // Trailing knot tails
  if (!isLod1) {
    setSafe(g, 22, 12, 17, pal.twineBase(22, 12, 17), 'rope_hemp');
    setSafe(g, 23, 12, 16, pal.twineDark(23, 12, 16), 'rope_hemp');
    setSafe(g, 20, 12, 21, pal.twineBase(20, 12, 21), 'rope_hemp');
    setSafe(g, 19, 12, 22, pal.twineDark(19, 12, 22), 'rope_hemp');
  }
}

/**
 * Sculpts a small glazed stoneware pinch dish (`glazed_ceramic`) in the rear-right
 * corner of the board filled with loose ruby cranberries and toasted nut halves.
 */
function buildStonewarePinchDish(g, pal, isLod1) {
  const cx = 43;
  const cz = 12;

  // Footed glazed ceramic bowl (gy = 3..6)
  for (let y = 3; y <= 6; y += 1) {
    const rOut = y === 3 ? 3.8 : (y === 4 ? 4.6 : (y === 5 ? 5.1 : 5.3));
    const rIn = y === 3 ? -1 : rOut - 1.3;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = cx + dx;
        const z = cz + dz;
        const col = y === 6
          ? pal.ceramicRim(x, y, z)
          : (y === 3 ? pal.ceramicDark(x, y, z) : pal.ceramicGlaze(x, y, z));
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Loose dried cranberries & toasted walnuts heaped inside the bowl (gy = 4..6)
  for (let y = 4; y <= 6; y += 1) {
    const rFill = y === 6 ? 2.6 : 3.4;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) > rFill) continue;
        const x = cx + dx;
        const z = cz + dz;
        const h = hash3(x, y, z);
        if (y === 6 && h < 0.35) continue;
        if (h > 0.48) {
          setSafe(g, x, y, z, h > 0.75 ? pal.cranberryBright(x, y, z) : pal.cranberryDeep(x, y, z), 'glazed_ceramic');
        } else {
          setSafe(g, x, y, z, h < 0.24 ? pal.nutPale(x, y, z) : pal.nutToasted(x, y, z), 'organic_food');
        }
      }
    }
  }

  // Scattered stray cranberries & walnut crumbs near the board front (LOD0 detail)
  if (!isLod1) {
    const crumbs = [
      [13, 3, 30, true],
      [15, 3, 31, false],
      [31, 3, 29, true],
      [33, 3, 31, false],
      [39, 3, 18, true],
    ];
    for (const [x, y, z, isBerry] of crumbs) {
      setSafe(
        g,
        x,
        y,
        z,
        isBerry ? pal.cranberryBright(x, y, z) : pal.nutPale(x, y, z),
        isBerry ? 'glazed_ceramic' : 'organic_food',
      );
    }
  }
}

/**
 * Sculpts the small brass-riveted forged trail knife resting beside the pemmican
 * stack on the right side of the pine travel board (`metallic_forged` + walnut).
 */
function buildBrassRivetedTrailKnife(g, pal) {
  // Knife oriented along Z at x = 42..45, z = 20..34, gy = 3..4
  // 1. Forged drop-point steel blade (z = 20..26, gy = 3)
  for (let z = 20; z <= 26; z += 1) {
    const xStart = z <= 21 ? 43 : 42;
    const xEnd = z === 20 ? 43 : 44;
    for (let x = xStart; x <= xEnd; x += 1) {
      const isEdge = x === xStart;
      const col = isEdge ? pal.steelEdge(x, 3, z) : pal.steelSpine(x, 3, z);
      setSafe(g, x, 3, z, col, 'metallic_forged');
    }
    // Slight spine thickness on upper rear blade
    if (z >= 22) {
      setSafe(g, 44, 4, z, pal.steelSpine(44, 4, z), 'metallic_forged');
    }
  }

  // 2. Burnished brass bolster guard (z = 27, x = 42..45, gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let x = 42; x <= 45; x += 1) {
      setSafe(g, x, y, 27, pal.brassBright(x, y, 27), 'metallic_forged');
    }
  }

  // 3. Dark walnut handle scales with twin brass rivets & pommel cap (z = 28..34, gy = 3..4)
  for (let z = 28; z <= 34; z += 1) {
    for (let y = 3; y <= 4; y += 1) {
      for (let x = 42; x <= 44; x += 1) {
        if (z === 34) {
          // Brass butt pommel cap
          setSafe(g, x, y, z, pal.brassDark(x, y, z), 'metallic_forged');
          continue;
        }
        const isRivet = y === 4 && x === 43 && (z === 29 || z === 32);
        if (isRivet) {
          setSafe(g, x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
        } else {
          const isTang = y === 3 && x === 43;
          setSafe(
            g,
            x,
            y,
            z,
            isTang ? pal.steelSpine(x, y, z) : pal.walnutGrip(x, y, z),
            isTang ? 'metallic_forged' : 'wood_walnut',
          );
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    pineBase: paint('timber', 0x9b744c),
    pineLight: paint('timber', 0xb38a5e),
    pineDark: paint('timber', 0x6b4b2e),

    linenWarm: paint('plaster', 0xdfd3b6),
    linenEdge: paint('plaster', 0xcab893),
    linenFold: paint('plaster', 0xb39f79),

    pemmicanBase: paint('timber', 0x52231b),
    pemmicanLight: paint('timber', 0x693024),
    pemmicanDeep: paint('timber', 0x3b1610),

    cranberryBright: paint('glaze', 0xc22239),
    cranberryDeep: paint('glaze', 0x8f1426),

    nutPale: paint('plaster', 0xe8d5b0),
    nutToasted: paint('plaster', 0xcba877),

    twineLight: paint('silk', 0xc9ae7d),
    twineBase: paint('silk', 0xa98b5b),
    twineDark: paint('silk', 0x846941),

    ceramicGlaze: paint('glaze', 0xdcd3c0),
    ceramicRim: paint('glaze', 0x6b4c35),
    ceramicDark: paint('glaze', 0xa89b84),

    steelEdge: paint('metal', 0xc8d0da),
    steelSpine: paint('metal', 0x6f7885),
    brassBright: paint('metal', 0xd6a642),
    brassDark: paint('metal', 0x9e7426),
    walnutGrip: paint('timber', 0x3d2416),
  };

  // 1. Weathered pine travel board grounded flush at gy = 0
  buildPineTravelBoard(g, pal, isLod1);

  // 2. Folded waxed linen/parchment wrap
  buildWaxedLinenWrap(g, pal, isLod1);

  // 3. Stacked mahogany pemmican bars with cranberries, nuts & hemp twine binding
  buildPemmicanStackAndTwine(g, pal, isLod1);

  // 4. Glazed stoneware pinch dish with loose cranberries & toasted walnuts
  buildStonewarePinchDish(g, pal, isLod1);

  // 5. Brass-riveted forged steel trail knife with dark walnut grip
  buildBrassRivetedTrailKnife(g, pal);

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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.156, y: 0.084, z: 0.096 }),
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
  name: '坚果蔓越莓肉干饼',
  nameEn: 'Nut & Cranberry Pemmican',
  lore: '风化松木行旅切板上铺着折叠蜡布油纸，叠放着麻绳扎捆的深红褐色紧实肉干饼，表面嵌满红宝石般的蔓越莓干与烤核桃杏仁碎，旁配一只釉陶小碟与黄铜铆钉钢刃行旅小刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'pemmican', 'ration', 'cranberry', 'tavern_banquet']),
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
    maxVertices: 36000,
    declaredVertices: 20000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['wood_oak', 'linen_cloth', 'organic_food', 'rope_hemp', 'wood_walnut', 'metallic_forged', 'glazed_ceramic']),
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
