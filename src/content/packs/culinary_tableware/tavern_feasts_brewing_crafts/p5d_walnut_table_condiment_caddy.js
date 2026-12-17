/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p5d_walnut_table_condiment_caddy.js
 * Session 5 Phase 5 - Wave P5F10 (Walnut Tavern Table Condiment Caddy).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_walnut_table_condiment_caddy`
 * (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Compartmentalized dark-walnut tavern condiment caddy box grounded strictly
 *   flush at y = 0 across both LOD0 and LOD1, reinforced with brass corner
 *   brackets and crowned by a central horizontal brass carry handle
 *   (`matte_organic`, `metallic_forged`).
 * - Left compartment holds a tall emerald-green glass olive oil cruet with a
 *   slender curved brass pouring spout and a clear-glass red-wine vinegar
 *   bottle filled with ruby vinegar and cork stopper (`translucent_crystal`).
 * - Right compartment holds a white-glazed porcelain sea-salt cellar, a warm
 *   ochre-glazed stoneware mustard crock (`glazed_ceramic`), a turned oak
 *   black-pepper mill with brass finial, and neatly folded cream-linen tavern
 *   napkins tucked upright.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_walnut_table_condiment_caddy';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 48;
const GRID_D = 48;
const CX = 31;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '胡桃木餐台组',
  nameEn: 'Walnut Tavern Table Condiment Caddy',
  category: 'dish_tableware',
  subCategory: 'culinary_tavern_condiment_caddy',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient_tableware', foodSurfaceY: 0.095 }),
  serving: Object.freeze({ portions: 4, style: 'walnut_brass_condiment_caddy' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['condiment_caddy', 'walnut', 'olive_oil', 'vinegar', 'pepper_mill', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.24, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.24, 0.24]),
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
 * 1. Builds the compartmentalized dark-walnut caddy box grounded strictly flush
 * at gy = 0..13 with brass corner straps and a tall central brass carry handle.
 */
function buildWalnutCaddyAndBrassHandle(g, pal) {
  const x0 = CX - 26;
  const x1 = CX + 26;
  const z0 = CZ - 18;
  const z1 = CZ + 18;

  // Solid walnut base (gy = 0..2)
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      for (let y = 0; y <= 2; y++) {
        const col = y === 0
          ? pal.walnutDark
          : ((x + z * 2) % 6 === 0 ? pal.walnutGrain : pal.walnutMid);
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Outer perimeter walls (gy = 3..13) with brass corner L-brackets
  for (let y = 3; y <= 13; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const dxE = Math.min(x - x0, x1 - x);
        const dzE = Math.min(z - z0, z1 - z);
        if (dxE > 1 && dzE > 1) continue;

        // Slight scalloped dip along front/back center walls for visibility
        const isFrontBackMid = (dzE <= 1) && Math.abs(x - CX) <= 14;
        if (y === 13 && isFrontBackMid) continue;

        const isCornerBracket =
          dxE <= 2 && dzE <= 2 && (y === 4 || y === 5 || y === 10 || y === 11);

        if (isCornerBracket && (dxE === 0 || dzE === 0)) {
          g.set(x, y, z, y % 2 === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
        } else {
          const col = y >= 12
            ? pal.walnutLight
            : ((x * 3 + y * 5 + z) % 7 === 0 ? pal.walnutDark : pal.walnutMid);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Internal walnut dividers: central longitudinal divider (x = CX-1..CX) & cross divider (z = CZ)
  for (let y = 3; y <= 12; y++) {
    for (let z = z0 + 2; z <= z1 - 2; z++) {
      g.set(CX - 1, y, z, pal.walnutDark, 'matte_organic');
      g.set(CX, y, z, pal.walnutMid, 'matte_organic');
    }
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      if (y <= 10) {
        g.set(x, y, CZ, pal.walnutDark, 'matte_organic');
      }
    }
  }

  // Two vertical walnut handle posts rising from the central divider (x = CX-1..CX, z = CZ-14 & CZ+14)
  for (const pz of [CZ - 14, CZ + 14]) {
    for (let y = 13; y <= 33; y++) {
      for (let dx = -1; dx <= 0; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const x = CX + dx;
          const z = pz + dz;
          if (!inBounds(x, y, z)) continue;
          // Brass reinforcement collars at top & base of handle posts
          if (y === 13 || y === 14 || y >= 31) {
            g.set(x, y, z, y === 33 ? pal.brassBright : pal.brassMid, 'metallic_forged');
          } else {
            g.set(x, y, z, dx === 0 ? pal.walnutMid : pal.walnutDark, 'matte_organic');
          }
        }
      }
    }
  }

  // Horizontal forged brass carry handle bar spanning between the two posts (gy = 32..35)
  for (let z = CZ - 15; z <= CZ + 15; z++) {
    const isGripCenter = Math.abs(z - CZ) <= 7;
    const hy = isGripCenter ? 34 : 33;
    for (let dx = -1; dx <= 0; dx++) {
      for (let dy = 0; dy <= 1; dy++) {
        const x = CX + dx;
        const y = hy + dy;
        if (!inBounds(x, y, z)) continue;
        const col = isGripCenter
          ? (dy === 1 ? pal.brassBright : pal.brassMid)
          : pal.brassDark;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * 2. Builds the left compartment contents:
 * - Back-left: Tall emerald-green glass olive oil cruet with slender curved brass spout.
 * - Front-left: Clear-glass red-wine vinegar bottle filled with ruby vinegar & cork stopper.
 */
function buildOilAndVinegarBottles(g, pal) {
  // 2A. Emerald-green glass olive oil bottle (cx = CX - 13, cz = CZ - 9, gy = 3..33)
  const ox = CX - 13;
  const oz = CZ - 9;
  for (let y = 3; y <= 29; y++) {
    let outerR;
    if (y <= 18) outerR = 5.4;
    else if (y <= 23) outerR = 5.4 - ((y - 18) / 5) * 3.0;
    else outerR = 2.3;

    const innerR = y <= 4 ? 0 : Math.max(0, outerR - 1.15);
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = ox + dx;
        const z = oz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          // Cream parchment tavern label wrapped around mid-body (gy = 10..15)
          if (y >= 10 && y <= 15 && dx < -2) {
            g.set(x, y, z, y === 10 || y === 15 ? pal.labelBorder : pal.labelCream, 'matte_organic');
          } else {
            const col = (dx + y) % 3 === 0 ? pal.oilGlassBright : pal.oilGlassMid;
            g.set(x, y, z, col, 'translucent_crystal');
          }
        } else if (y <= 17) {
          g.set(x, y, z, pal.oilLiquid, 'translucent_crystal');
        }
      }
    }
  }
  // Brass pourer collar & curved pouring spout (gy = 29..36)
  for (let y = 29; y <= 32; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) > 2.2) continue;
        g.set(ox + dx, y, oz + dz, y === 32 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    }
  }
  for (let s = 0; s <= 5; s++) {
    const sx = ox - Math.round(s * 0.85);
    const sy = 32 + Math.round(s * 0.75);
    if (inBounds(sx, sy, oz)) g.set(sx, sy, oz, pal.brassBright, 'metallic_forged');
  }

  // 2B. Red-wine vinegar glass bottle (cx = CX - 13, cz = CZ + 9, gy = 3..29)
  const vx = CX - 13;
  const vz = CZ + 9;
  for (let y = 3; y <= 26; y++) {
    let outerR;
    if (y <= 15) outerR = 5.2;
    else if (y <= 20) outerR = 5.2 - ((y - 15) / 5) * 2.8;
    else outerR = 2.3;

    const innerR = y <= 4 ? 0 : Math.max(0, outerR - 1.15);
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = vx + dx;
        const z = vz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          if (y >= 9 && y <= 13 && dz > 2) {
            g.set(x, y, z, y === 9 || y === 13 ? pal.vinegarLabelEdge : pal.labelCream, 'matte_organic');
          } else {
            g.set(x, y, z, y >= 21 ? pal.clearGlass : pal.vinegarGlass, 'translucent_crystal');
          }
        } else if (y <= 15) {
          g.set(x, y, z, pal.vinegarRuby, 'translucent_crystal');
        }
      }
    }
  }
  // Natural tapered cork stopper on top of the vinegar bottle (gy = 26..29)
  for (let y = 26; y <= 29; y++) {
    const cr = y <= 27 ? 1.8 : 2.1;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) > cr) continue;
        g.set(vx + dx, y, vz + dz, (dx + y) % 2 === 0 ? pal.corkLight : pal.corkMid, 'matte_organic');
      }
    }
  }
}

/**
 * 3. Builds the right compartment contents:
 * - Back-right inner: White porcelain sea-salt jar with cobalt rim & cork lid.
 * - Back-right outer: Ochre stoneware mustard crock with tiny wooden mustard spoon.
 * - Front-right inner: Turned oak black-pepper mill with brass finial nut.
 * - Front-right outer: Stack of folded cream-linen tavern napkins with crimson stripe.
 */
function buildRightBayCondimentsAndNapkins(g, pal) {
  // 3A. White-glazed porcelain sea-salt cellar (cx = CX + 8, cz = CZ - 9, gy = 3..18)
  const sx = CX + 8;
  const sz = CZ - 9;
  for (let y = 3; y <= 15; y++) {
    const outerR = y <= 5 ? 4.4 : (y <= 12 ? 4.8 : 4.2);
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        if (Math.hypot(dx, dz) > outerR) continue;
        const x = sx + dx;
        const z = sz + dz;
        if (!inBounds(x, y, z)) continue;
        let col = pal.porcelainWhite;
        if (y === 12) col = pal.porcelainBlueBand;
        else if (y <= 4) col = pal.porcelainShade;
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
  // Domed cork stopper lid on salt jar (gy = 16..18)
  for (let y = 16; y <= 18; y++) {
    const rMax = y === 18 ? 2.4 : 3.6;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) > rMax) continue;
        g.set(sx + dx, y, sz + dz, y === 18 ? pal.corkLight : pal.corkMid, 'matte_organic');
      }
    }
  }

  // 3B. Ochre-glazed stoneware mustard crock (cx = CX + 19, cz = CZ - 9, gy = 3..16)
  const mx = CX + 19;
  const mz = CZ - 9;
  for (let y = 3; y <= 15; y++) {
    const outerR = y <= 5 ? 4.2 : (y <= 12 ? 4.6 : 4.0);
    const innerR = y <= 11 ? 0 : 2.9;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = mx + dx;
        const z = mz + dz;
        if (!inBounds(x, y, z)) continue;
        if (r >= innerR) {
          const col = y >= 14 ? pal.mustardCrockRim : (y <= 6 ? pal.mustardCrockDark : pal.mustardCrockMid);
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y <= 13) {
          g.set(x, y, z, pal.mustardPaste, 'glazed_ceramic');
        }
      }
    }
  }
  // Tiny wooden mustard spoon sticking diagonally out of the crock (gy = 14..20)
  for (let s = 0; s <= 6; s++) {
    const lx = mx + Math.round(s * 0.45);
    const ly = 14 + s;
    const lz = mz - Math.round(s * 0.35);
    if (inBounds(lx, ly, lz)) g.set(lx, ly, lz, pal.corkLight, 'matte_organic');
  }

  // 3C. Turned dark-oak black-pepper mill (cx = CX + 8, cz = CZ + 9, gy = 3..27)
  const px = CX + 8;
  const pz = CZ + 9;
  for (let y = 3; y <= 24; y++) {
    let outerR;
    if (y <= 5) outerR = 4.6;
    else if (y <= 14) {
      // Classic hourglass waist tapering at y = 11
      const u = (y - 10.5) / 4.5;
      outerR = 3.2 + u * u * 1.4;
    } else if (y <= 18) outerR = 4.2;
    else if (y === 19) outerR = 3.1; // Grinding neck seam
    else {
      // Rounded dome grinder cap (gy = 20..24)
      const u = (y - 21.5) / 3.2;
      outerR = 4.1 * Math.sqrt(Math.max(0.15, 1 - u * u * 0.85));
    }

    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        if (Math.hypot(dx, dz) > outerR) continue;
        const x = px + dx;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;
        if (y === 19) {
          g.set(x, y, z, pal.brassMid, 'metallic_forged');
        } else {
          const col = (dx + y) % 3 === 0 ? pal.pepperMillLight : pal.pepperMillDark;
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
  // Polished brass top finial nut on pepper mill (gy = 25..27)
  for (let y = 25; y <= 27; y++) {
    const rMax = y === 26 ? 1.5 : 1.0;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) > rMax) continue;
        g.set(px + dx, y, pz + dz, y === 27 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    }
  }

  // 3D. Stack of neatly folded cream-linen tavern napkins tucked upright (front-right outer bay)
  for (let x = CX + 15; x <= CX + 23; x++) {
    for (let z = CZ + 3; z <= CZ + 15; z++) {
      // Three distinct folded linen sheets separated by subtle crease shading
      const sheetIdx = Math.floor((x - (CX + 15)) / 3);
      const isCrease = (x - (CX + 15)) % 3 === 2;
      const maxH = 18 - sheetIdx;
      for (let y = 3; y <= maxH; y++) {
        if (!inBounds(x, y, z)) continue;
        const isCrimsonStripe = (z === CZ + 5 || z === CZ + 13) && y >= 11;
        let col = pal.linenCream;
        if (isCrimsonStripe) col = pal.linenStripe;
        else if (isCrease) col = pal.linenFold;
        else if (y === maxH) col = pal.linenBright;
        g.set(x, y, z, col, 'matte_organic');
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
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, col, mat) => _rawSet(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat);

  const pal = {
    // Dark walnut caddy box
    walnutDark: paint('timber', 0x3b2214),
    walnutMid: paint('timber', 0x573420),
    walnutLight: paint('timber', 0x72472d),
    walnutGrain: paint('timber', 0x472919),
    // Polished brass handle, brackets, spout & pepper-mill finial
    brassDark: paint('metal', 0x8a6422),
    brassMid: paint('metal', 0xc2933a),
    brassBright: paint('metal', 0xe6be62),
    // Olive oil & red-wine vinegar glass bottles (translucent_crystal)
    oilGlassMid: paint('glaze', 0x3a7a3e),
    oilGlassBright: paint('glaze', 0x58a254),
    oilLiquid: paint('glaze', 0xb8a632),
    clearGlass: paint('glaze', 0xdde8ec),
    vinegarGlass: paint('glaze', 0xa63a48),
    vinegarRuby: paint('glaze', 0x7c1424),
    // Labels & natural cork stoppers
    labelCream: paint('plaster', 0xede3cc),
    labelBorder: paint('timber', 0x5c7a3e),
    vinegarLabelEdge: paint('timber', 0x8f2432),
    corkMid: paint('timber', 0xaa7b4c),
    corkLight: paint('timber', 0xc79a66),
    // White porcelain salt jar & ochre stoneware mustard crock (glazed_ceramic)
    porcelainWhite: paint('glaze', 0xf2f0ea),
    porcelainShade: paint('glaze', 0xdcd9d0),
    porcelainBlueBand: paint('glaze', 0x3e6a9c),
    mustardCrockDark: paint('glaze', 0x7d4c22),
    mustardCrockMid: paint('glaze', 0xa86b2c),
    mustardCrockRim: paint('glaze', 0xc88c3e),
    mustardPaste: paint('glaze', 0xdca828),
    // Turned oak pepper mill & folded linen napkins
    pepperMillDark: paint('timber', 0x2e1a12),
    pepperMillLight: paint('timber', 0x4d2c1e),
    linenCream: paint('silk', 0xebe3d2),
    linenBright: paint('silk', 0xf7f2e6),
    linenFold: paint('silk', 0xd2c7b2),
    linenStripe: paint('silk', 0x9e282c),
  };

  // 1. Compartmentalized dark-walnut caddy box with brass brackets & horizontal carry handle
  buildWalnutCaddyAndBrassHandle(g, pal);

  // 2. Left bay: green glass olive oil cruet with brass spout & red-wine vinegar bottle
  buildOilAndVinegarBottles(g, pal);

  // 3. Right bay: white porcelain salt jar, ochre mustard crock, pepper mill & folded napkins
  buildRightBayCondimentsAndNapkins(g, pal);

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
  min: Object.freeze({ x: -0.165, y: 0, z: -0.115 }),
  max: Object.freeze({ x: 0.165, y: 0.225, z: 0.115 }),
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
  name: '胡桃木餐台组',
  nameEn: 'Walnut Tavern Table Condiment Caddy',
  lore: '黄铜横柄分格胡桃木餐台提盒，左格立着绿玻璃橄榄油铜嘴壶与红酒醋瓶，右格收齐白瓷海盐罐、黑胡椒磨、芥末陶罐与餐巾。',
  category: 'dish_tableware',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'condiment_caddy', 'walnut', 'tavern']),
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
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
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
