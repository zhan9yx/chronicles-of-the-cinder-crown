/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_miniature_ship_bottle.js
 * Session 5 Phase 5 - Wave P5F27 (Miniature Ship in a Bottle).
 *
 * Implements the V3.2 Mastercraft collectible relic
 * `c11_col_miniature_ship_bottle`
 * (`pack_c11_music_arts_and_collectibles`):
 * - Carved horizontal mahogany display cradle grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`timber_oak`), featuring twin openwork arched
 *   U-supports carved via `g.clear()` and a riveted brass nautical plaque
 *   (`metallic_forged`).
 * - Clear blown-glass long bottle with punted heel, tapered shoulder, and
 *   hollowed interior (`g.clear()`), filled across its lower belly with sculpted
 *   azure-to-turquoise resin sea swells (`translucent_crystal`) and glossy
 *   white foam crests (`glazed_ceramic`).
 * - Miniature three-masted caravel inside the bottle with walnut hull, brass
 *   gunport and stern-lantern trim, billowing cream-white solid micro-voxel
 *   sails, bowsprit jib, and crimson masthead pennant.
 * - Porous cork stopper sealed at the bottle mouth with thickly dipped glossy
 *   crimson sealing wax (`glazed_ceramic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_miniature_ship_bottle';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 70;
const GRID_H = 38;
const GRID_D = 32;
const CX = 35;
const BY = 20;
const CZ = 16;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '帆船玻璃瓶',
  nameEn: 'Miniature Ship in a Bottle',
  category: 'relic',
  subCategory: 'collectible_ship_in_bottle',
  voxelSizeMeters: VOXEL_SIZE,
  collectible: Object.freeze({
    theme: 'nautical_craft',
    vessel: 'three_masted_caravel',
    seal: 'crimson_wax_cork',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bottle', 'ship', 'nautical', 'glass', 'collectible', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.39, 0.21, 0.17]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.39, 0.21, 0.17]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_ship_bottle',
      kind: 'inspect',
      offset: Object.freeze([0, 0.12, 0.16]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Returns the outer glass bottle radius at local horizontal coordinate dx.
 */
function bottleOuterRadius(dx) {
  if (dx < -26 || dx > 27) return 0;
  if (dx <= 14) {
    // Rounded heel bevel at left end (dx = -26..-24)
    if (dx < -23) {
      const t = (dx + 26) / 3.0;
      return 8.5 + Math.sin(t * Math.PI * 0.5) * 2.9;
    }
    return 11.4;
  }
  if (dx <= 21) {
    // Smooth blown-glass shoulder taper from body to neck
    const t = (dx - 14) / 7.0;
    const smooth = 0.5 - 0.5 * Math.cos(t * Math.PI);
    return 11.4 * (1 - smooth) + 4.3 * smooth;
  }
  // Cylindrical bottle neck with flared lip ring at dx = 26..27
  return dx >= 26 ? 5.1 : 4.3;
}

/**
 * 1. Builds the carved dark-mahogany horizontal cradle stand grounded strictly
 * flush at gy = 0..2 across both LOD0 and LOD1 (`timber_oak`), with twin
 * openwork arched U-supports (`g.clear()`) and a riveted brass nautical plaque
 * (`metallic_forged`).
 */
function buildMahoganyCradle(g, pal) {
  // Molded mahogany plinth base (dx in [-23..+16], dz in [-9..+9], gy = 0..2)
  for (let dx = -23; dx <= 16; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      if (Math.abs(dx + 3.5) + Math.abs(dz) > 27.5) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isRim = dx <= -22 || dx >= 15 || Math.abs(dz) >= 8;
      const topY = isRim ? 1 : 2;
      for (let y = 0; y <= topY; y++) {
        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
        let col = pal.mahoganyMid;
        if (y === 0) col = pal.mahoganyDark;
        else if (isRim) col = pal.mahoganyHighlight;
        else col = hash <= 4 ? pal.mahoganyDark : (hash >= 14 ? pal.mahoganyHighlight : pal.mahoganyMid);
        g.set(x, y, z, col, 'cork_wood');
      }
    }
  }

  // Riveted brass nautical nameplate inlaid on the front plinth rail
  for (let dx = -10; dx <= 3; dx++) {
    for (let y = 1; y <= 2; y++) {
      const x = CX + dx;
      const z = CZ + 8;
      if (!inBounds(x, y, z)) continue;
      const isRivet = (dx === -9 || dx === 2) && y === 2;
      g.set(x, y, z, isRivet ? pal.brassBright : (y === 2 ? pal.brassMid : pal.brassDark), 'metallic_forged');
    }
  }

  // Twin curved mahogany U-cradle risers supporting the cylindrical bottle belly
  const riserCenters = [-16, 8];
  for (const rcx of riserCenters) {
    for (let ox = -1; ox <= 1; ox++) {
      const x = CX + rcx + ox;
      for (let dz = -9; dz <= 9; dz++) {
        const z = CZ + dz;
        for (let y = 3; y <= 14; y++) {
          if (!inBounds(x, y, z)) continue;
          const distBottle = Math.hypot(y - BY, dz);
          // Carve curved cradle saddle matching bottle outer contour
          if (distBottle < 11.2) continue;
          // Carve decorative openwork arch beneath the cradle saddle via g.clear()
          if (y >= 4 && y <= 6 && Math.abs(dz) <= 4) {
            g.clear(x, y, z);
            continue;
          }
          // Trim outer shoulder taper above y = 10
          if (y > 10 && Math.abs(dz) < 7) continue;
          const isBrassPin = ox === 0 && y === 12 && Math.abs(dz) === 9;
          if (isBrassPin) {
            g.set(x, y, z, pal.brassBright, 'metallic_forged');
          } else {
            const col = ox === 0 ? pal.mahoganyHighlight : (y <= 5 ? pal.mahoganyDark : pal.mahoganyMid);
            g.set(x, y, z, col, 'cork_wood');
          }
        }
      }
    }
  }
}

/**
 * 2. Builds the hollow blown-glass long bottle shell (`translucent_crystal`)
 * with cleanly carved interior air chamber and neck bore via `g.clear()`.
 */
function buildBlownGlassBottle(g, pal) {
  for (let dx = -26; dx <= 27; dx++) {
    const rOut = bottleOuterRadius(dx);
    if (rOut <= 0) continue;
    const rIn = dx <= 14 ? Math.max(0, rOut - 1.25) : Math.max(2.6, rOut - 1.25);
    const isPuntBase = dx <= -24;
    const lim = Math.ceil(rOut + 1);

    for (let dy = -lim; dy <= lim; dy++) {
      for (let dz = -lim; dz <= lim; dz++) {
        const r = Math.hypot(dy, dz);
        if (r > rOut) continue;

        const x = CX + dx;
        const y = BY + dy;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (!isPuntBase && r < rIn) {
          g.clear(x, y, z);
          continue;
        }

        // Subtle blown-glass specular highlight strip along upper-front meridian
        const isSpecular = dy >= Math.round(rOut * 0.52) && dz >= 0 && dz <= Math.round(rOut * 0.65);
        const isLipOrPunt = isPuntBase || dx >= 25;
        let col = pal.glassClear;
        if (isSpecular) col = pal.glassSpecular;
        else if (isLipOrPunt || dy < -Math.round(rOut * 0.65)) col = pal.glassThick;

        g.set(x, y, z, col, 'translucent_crystal');
      }
    }
  }
}

/**
 * 3. Builds the sculpted azure-to-turquoise resin sea swells inside the lower
 * belly of the bottle (`translucent_crystal`) with glossy white foam crests
 * (`glazed_ceramic`), strictly as solid micro-voxels on the grid.
 */
function buildResinSeaWaves(g, pal) {
  for (let dx = -23; dx <= 16; dx++) {
    const rOut = bottleOuterRadius(dx);
    const rLimit = rOut - 1.35;
    if (rLimit <= 2) continue;

    for (let dz = -10; dz <= 10; dz++) {
      const waveTop =
        13.8 +
        Math.sin(dx * 0.34 + dz * 0.28) * 1.25 +
        Math.cos(dx * 0.19 - dz * 0.36) * 0.75;
      const topY = Math.round(waveTop);

      for (let y = 9; y <= topY; y++) {
        if (Math.hypot(y - BY, dz) >= rLimit) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 17;
        const isCrest = y === topY && waveTop >= 14.7;
        if (isCrest && hash <= 9) {
          g.set(x, y, z, pal.foamWhite, 'glazed_ceramic');
        } else if (y >= topY - 1) {
          g.set(x, y, z, hash <= 6 ? pal.resinTurquoise : pal.resinAzure, 'translucent_crystal');
        } else {
          g.set(x, y, z, y <= 11 ? pal.resinAbyss : pal.resinAzure, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * 4. Builds the miniature three-masted caravel sailing ship inside the bottle:
 * tapered walnut/teak hull, brass gunports & stern lantern, bowsprit, three
 * masts, billowing cream-white solid micro-voxel sails, and crimson pennant.
 */
function buildMiniatureShip(g, pal) {
  // A. Tapered wooden hull (dx in [-16..+8], y in [13..17])
  for (let dx = -16; dx <= 8; dx++) {
    const t = (dx + 16) / 24.0; // 0 at stern, 1 at bow tip
    const halfBeam =
      t < 0.72
        ? 3.2 * Math.sin(Math.min(1, t / 0.55) * Math.PI * 0.5) + 0.8
        : Math.max(0.4, 3.8 * (1 - (t - 0.72) / 0.30));
    const deckY = dx <= -10 ? 17 : (dx >= 4 ? 16 : 15);

    for (let y = 13; y <= deckY; y++) {
      const zMax = Math.max(0, Math.round(halfBeam * (0.65 + 0.35 * ((y - 13) / 4.0))));
      for (let dz = -zMax; dz <= zMax; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const isOuterSide = Math.abs(dz) === zMax;
        const isGunport = isOuterSide && y === 15 && dx >= -9 && dx <= 2 && ((dx & 3) === 0);
        if (isGunport) {
          g.set(x, y, z, pal.brassMid, 'metallic_forged');
        } else if (y === deckY && !isOuterSide) {
          g.set(x, y, z, pal.deckTeak, 'timber_oak');
        } else {
          const col = y === 13 ? pal.hullDark : (y === deckY ? pal.hullTrim : pal.hullWalnut);
          g.set(x, y, z, col, 'cork_wood');
        }
      }
    }
  }

  // Tiny brass stern lantern perched at the stern taffrail (dx = -17, y = 18)
  if (inBounds(CX - 17, 18, CZ)) g.set(CX - 17, 18, CZ, pal.brassBright, 'metallic_forged');

  // Angled wooden bowsprit extending forward toward the bottle shoulder
  for (let s = 0; s <= 5; s++) {
    const x = CX + 7 + s;
    const y = 16 + Math.floor(s * 0.55);
    if (inBounds(x, y, CZ)) {
      g.set(x, y, CZ, s === 2 ? pal.brassMid : pal.mastWood, 'timber_oak');
    }
  }

  // B. Three slender masts (mizzen, main, fore) with billowing solid micro-voxel sails
  const masts = [
    { dx: -11, yBase: 17, yTop: 26, sailHalfZ: 3, sailY0: 19, sailY1: 24 },
    { dx: -4, yBase: 15, yTop: 29, sailHalfZ: 4, sailY0: 18, sailY1: 27 },
    { dx: 3, yBase: 15, yTop: 27, sailHalfZ: 3, sailY0: 18, sailY1: 25 },
  ];

  for (const m of masts) {
    // Vertical wooden mast spar
    for (let y = m.yBase; y <= m.yTop; y++) {
      if (inBounds(CX + m.dx, y, CZ)) {
        g.set(CX + m.dx, y, CZ, y === m.yTop ? pal.brassBright : pal.mastWood, y === m.yTop ? 'metallic_forged' : 'timber_oak');
      }
    }

    // Cross-yards at top and bottom of the main square sail
    for (const yYard of [m.sailY0, m.sailY1]) {
      for (let dz = -m.sailHalfZ; dz <= m.sailHalfZ; dz++) {
        const x = CX + m.dx;
        const z = CZ + dz;
        if (inBounds(x, yYard, z)) g.set(x, yYard, z, pal.mastWood, 'timber_oak');
      }
    }

    // Forward-billowing cream-white square sail (two stacked tiers on main mast)
    for (let y = m.sailY0; y <= m.sailY1; y++) {
      const ty = (y - m.sailY0) / Math.max(1, m.sailY1 - m.sailY0);
      // Slight belly curve billowing toward +x (wind from astern)
      const bellyX = Math.round(Math.sin(ty * Math.PI) * 1.8);
      const zSpan = Math.max(2, Math.round(m.sailHalfZ * (1.0 - ty * 0.25)));
      for (let dz = -zSpan; dz <= zSpan; dz++) {
        const tz = Math.abs(dz) / Math.max(1, zSpan);
        const sx = CX + m.dx + 1 + Math.round(bellyX * (1 - tz * 0.45));
        const z = CZ + dz;
        if (!inBounds(sx, y, z)) continue;
        // Ensure sail stays comfortably inside glass interior wall
        if (Math.hypot(y - BY, dz) >= 9.6) continue;
        const col = ty > 0.65 ? pal.sailCream : (Math.abs(dz) === zSpan ? pal.sailShade : pal.sailWarm);
        g.set(sx, y, z, col, 'cloth_linen');
      }
    }
  }

  // Triangular fore-jib sail strung between foremast and bowsprit
  for (let s = 0; s <= 5; s++) {
    const x = CX + 5 + s;
    const yTop = 24 - s;
    const yBot = 18 + Math.floor(s * 0.35);
    for (let y = yBot; y <= yTop; y++) {
      if (!inBounds(x, y, CZ) || Math.hypot(y - BY, 0) >= 9.5) continue;
      g.set(x, y, CZ, y === yTop ? pal.sailCream : pal.sailWarm, 'cloth_linen');
    }
  }

  // Tiny crimson pennant fluttering from the mainmast top (`glazed_ceramic`)
  for (let s = 1; s <= 3; s++) {
    const x = CX - 4 + s;
    const y = 29 - (s === 3 ? 1 : 0);
    if (inBounds(x, y, CZ)) g.set(x, y, CZ, pal.waxRedBright, 'glazed_ceramic');
  }
}

/**
 * 5. Builds the porous tan cork stopper plugged into the bottle neck (`cork_wood`)
 * and thickly dipped glossy crimson sealing wax dripping over the glass lip
 * (`glazed_ceramic`).
 */
function buildWaxSealedCork(g, pal) {
  // Tapered cork plug seated inside neck (dx = +22..+30)
  for (let dx = 22; dx <= 30; dx++) {
    const rCork = dx <= 26 ? 2.75 : 3.35;
    const lim = Math.ceil(rCork);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dz = -lim; dz <= lim; dz++) {
        if (Math.hypot(dy, dz) > rCork) continue;
        const x = CX + dx;
        const y = BY + dy;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 29 + y * 13 + z * 19) >>> 0) % 13;
        const col = hash <= 3 ? pal.corkDark : (hash >= 10 ? pal.corkLight : pal.corkMid);
        g.set(x, y, z, col, 'cork_wood');
      }
    }
  }

  // Glossy crimson sealing-wax cap dipped over the cork crown & dripping onto the glass lip
  for (let dx = 25; dx <= 31; dx++) {
    const rWax = dx >= 28 ? 3.85 : 5.35;
    const lim = Math.ceil(rWax);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dz = -lim; dz <= lim; dz++) {
        const r = Math.hypot(dy, dz);
        if (r > rWax) continue;
        // Only coat the outer crown (dx >= 28) or wrap outside the glass neck lip (dx = 25..27)
        if (dx <= 27 && r < 4.2) continue;
        const ang = Math.atan2(dz, dy);
        // Uneven scalloped wax drip edge along the glass neck
        if (dx === 25 && Math.sin(ang * 4.0) < 0.25) continue;
        if (dx === 26 && Math.sin(ang * 4.0 + 0.6) < -0.35) continue;

        const x = CX + dx;
        const y = BY + dy;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const col = dy >= 2
          ? pal.waxRedBright
          : (dy <= -2 ? pal.waxRedDark : pal.waxRedMid);
        g.set(x, y, z, col, 'glazed_ceramic');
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
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Carved mahogany cradle stand (timber_oak)
    mahoganyDark: paint('timber', 0x341310),
    mahoganyMid: paint('timber', 0x5c221a),
    mahoganyHighlight: paint('timber', 0x823628),
    // Miniature three-masted caravel hull, masts & cream-white sails (cloth_linen)
    hullDark: paint('timber', 0x2c1b12),
    hullWalnut: paint('timber', 0x543422),
    hullTrim: paint('timber', 0x8a5e3c),
    deckTeak: paint('timber', 0xa67c52),
    mastWood: paint('timber', 0x7c5434),
    sailCream: paint('plaster', 0xf4eee0),
    sailWarm: paint('plaster', 0xe2d6be),
    sailShade: paint('plaster', 0xc2b398),
    // Porous cork stopper (cork_wood)
    corkDark: paint('timber', 0x7a5938),
    corkMid: paint('timber', 0xa67f52),
    corkLight: paint('timber', 0xc9a374),
    // Blown clear-aquamarine glass & azure resin sea swells (translucent_crystal)
    glassClear: paint('glaze', 0xd6eef0),
    glassThick: paint('glaze', 0x9ec8cc),
    glassSpecular: paint('glaze', 0xf4fcfd),
    resinAbyss: paint('glaze', 0x0e4278),
    resinAzure: paint('glaze', 0x1b76b8),
    resinTurquoise: paint('glaze', 0x42b4d6),
    // Glossy crimson sealing wax & white wave foam (glazed_ceramic)
    waxRedDark: paint('glaze', 0x6b1218),
    waxRedMid: paint('glaze', 0xa61c24),
    waxRedBright: paint('glaze', 0xd62e34),
    foamWhite: paint('glaze', 0xf2f8fa),
    // Brass cradle plaque & miniature ship trim (metallic_forged)
    brassDark: paint('metal', 0x73521c),
    brassMid: paint('metal', 0xba8d34),
    brassBright: paint('metal', 0xebd072),
  };

  // 1. Carved horizontal mahogany display cradle grounded flush at gy = 0..2
  buildMahoganyCradle(g, pal);

  // 2. Hollow blown-glass long bottle shell
  buildBlownGlassBottle(g, pal);

  // 3. Sculpted azure resin sea swells & foam crests inside the bottle belly
  buildResinSeaWaves(g, pal);

  // 4. Miniature three-masted caravel sailing ship inside the bottle
  buildMiniatureShip(g, pal);

  // 5. Porous cork stopper sealed with glossy crimson sealing wax
  buildWaxSealedCork(g, pal);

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
  min: Object.freeze({ x: -0.2, y: 0, z: -0.09 }),
  max: Object.freeze({ x: 0.2, y: 0.21, z: 0.09 }),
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
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '帆船玻璃瓶',
  nameEn: 'Miniature Ship in a Bottle',
  lore: '横卧红木托架的透亮吹制长玻璃瓶，瓶腹三桅白帆微缩海船与碧蓝树脂海浪，瓶口封红蜡软木塞。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'bottle', 'ship', 'nautical', 'glass', 'collectible']),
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
    sharedMaterialKeys: Object.freeze([
      'timber_oak',
      'cloth_linen',
      'cork_wood',
      'translucent_crystal',
      'glazed_ceramic',
      'metallic_forged',
    ]),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c11_col_miniature_ship_bottle_vessel",
    "kind": "beverage_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.512,
    "floorY": 0.035,
    "rimY": 0.163,
    "innerBoundsM": {
      "min": [
        -0.125,
        0.035,
        -0.05
      ],
      "max": [
        0.125,
        0.163,
        0.05
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.163,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.043
    },
    "pourPort": {
      "localPos": [
        0.113,
        0.163,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.017
    }
  }),
]);
