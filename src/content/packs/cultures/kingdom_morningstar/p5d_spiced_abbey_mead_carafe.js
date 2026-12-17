/**
 * @file src/content/packs/cultures/kingdom_morningstar/p5d_spiced_abbey_mead_carafe.js
 * Session 5 Phase 5 (Wave P5F03 / Seat neon04) standalone dish_tableware module:
 * `c3_ms_dish_spiced_abbey_mead_carafe` (`pack_c3_culture_kingdom_morningstar`).
 *
 * Griffin Pewter-Lidded Spiced Abbey Mead Carafe (狮鹫锡盖玻璃壶肉桂蜂蜜酒):
 * - Beveled dark walnut serving tray grounded strictly at y = 0 with gilded
 *   brass corner inlays (`matte_voxel` + `metallic_forged`).
 * - Tall long-necked clear glass abbey mead carafe filled with luminous golden
 *   amber honey mead (`translucent_crystal`), adorned with a gilded neck collar,
 *   stamped crimson beeswax abbey seal (`glazed_ceramic`), curved pouring handle,
 *   and a hinged griffin-crested pewter lid (`metallic_forged`).
 * - Paired with two stemmed gold-rimmed clear glass goblets filled with golden
 *   mead and a small glazed spice dish holding rolled cinnamon sticks, star
 *   anise, and clove buds.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c3_ms_dish_spiced_abbey_mead_carafe';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_kingdom_morningstar';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 42;
const GRID_D = 38;
const TRAY_CX = 29;
const TRAY_CZ = 19;
const CARAFE_CX = 18;
const CARAFE_CZ = 19;
const SPICE_CX = 35;
const SPICE_CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '狮鹫锡盖玻璃壶肉桂蜂蜜酒',
  nameEn: 'Griffin Pewter-Lidded Spiced Abbey Mead Carafe',
  category: 'small_prop',
  subCategory: 'abbey_mead_service',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.114 }),
  serving: Object.freeze({ portions: 2, style: 'abbey_mead_carafe_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'mead',
      'carafe',
      'abbey',
      'honey',
      'spiced',
      'glassware',
      'tableware',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.24, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.24, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              let score = dy === 0 ? (2 - oy) : (oy + 1);
              if (matKey === 'metallic_forged') score += 3;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the beveled dark-walnut serving tray strictly grounded at gy = 0..2
 * with raised perimeter molding and gilded brass corner plates.
 */
function buildWalnutTray(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 25.8 : 26.8;
    const hz = y === 0 ? 15.6 : 16.6;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const d = roundedRectSDF(x, z, TRAY_CX, TRAY_CZ, hx, hz, 3.8);
        if (d > 0) continue;

        const isRim = d >= -1.8;
        if (y === 2 && !isRim) continue;

        const isCornerPlate = y >= 1 && isRim && Math.abs(x - TRAY_CX) >= 21.5 && Math.abs(z - TRAY_CZ) >= 11.5;
        if (isCornerPlate) {
          g.set(x, y, z, y === 2 ? pal.goldBright(x, y, z) : pal.goldMid(x, y, z), 'metallic_forged');
          continue;
        }

        const grain = Math.floor(z + Math.sin(x * 0.14) * 1.3);
        let col = pal.walnutMid(x, y, z);
        if (y === 0 || isRim) col = pal.walnutDark(x, y, z);
        else if (grain % 4 === 0) col = pal.walnutGrain(x, y, z);
        else if (hash3D(x, y, z, 23) > 0.74) col = pal.walnutWarm(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the tall long-necked clear glass abbey mead carafe filled with golden
 * amber honey mead, gilded neck collar, crimson beeswax seal, curved pouring
 * handle, and hinged griffin-crested pewter lid (`gy = 2..39`).
 */
function buildAbbeyMeadCarafe(g, pal) {
  // 1. Stepped circular pewter-and-gold base ring (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rOut = y === 2 ? 6.6 : 6.0;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CARAFE_CX + dx;
        const z = CARAFE_CZ + dz;
        const isGoldTrim = r >= rOut - 1.0 && y === 3;
        const col = isGoldTrim ? pal.goldBright(x, y, z) : pal.pewterMid(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Bulbous teardrop glass belly & tall slender neck (gy = 4..32)
  const profile = [
    [4, 6.2], [5, 7.0], [6, 7.6], [7, 8.0], [8, 8.2],
    [9, 8.3], [10, 8.2], [11, 8.0], [12, 7.6], [13, 7.1],
    [14, 6.5], [15, 5.8], [16, 5.1], [17, 4.4], [18, 3.8],
    [19, 3.3], [20, 3.0], [21, 2.9], [22, 2.8], [23, 2.8],
    [24, 2.9], [25, 2.9], [26, 2.8], [27, 2.8], [28, 2.9],
    [29, 3.1], [30, 3.4], [31, 3.8], [32, 4.1],
  ];

  for (const [y, rOut] of profile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CARAFE_CX + dx;
        const z = CARAFE_CZ + dz;

        const isWall = r >= rOut - 1.15 || y === 4;
        // Gilded neck collar band at gy = 23..25
        if (y >= 23 && y <= 25 && r >= rOut - 0.9) {
          const col = y === 24 ? pal.goldBright(x, y, z) : pal.goldMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
          continue;
        }
        // Pouring lip gold trim at gy = 32
        if (y === 32 && r >= rOut - 1.1) {
          g.set(x, y, z, pal.goldBright(x, y, z), 'metallic_forged');
          continue;
        }

        if (y >= 5 && y <= 16 && !isWall) {
          // Luminous golden-amber abbey honey mead liquid inside the belly
          const col = y === 16 ? pal.meadBright(x, y, z)
            : (y >= 11 ? pal.meadGold(x, y, z) : pal.meadDeep(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (isWall) {
          const isWarmTint = y <= 16;
          const col = isWarmTint ? pal.glassAmberTint(x, y, z)
            : (y >= 28 ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 3. Stamped crimson-amber beeswax seal medallion & wax ribbon on +Z shoulder (gy = 17..23)
  strand(
    g,
    [[CARAFE_CX, 23, CARAFE_CZ + 3], [CARAFE_CX, 20, CARAFE_CZ + 4]],
    (x, y, z) => pal.waxDeep(x, y, z),
    0,
    'glazed_ceramic',
  );
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 2.2) continue;
      const x = CARAFE_CX + dx;
      const y = 18 + dy;
      const z = CARAFE_CZ + (y <= 17 ? 5 : 4);
      const isEmboss = r <= 1.0;
      const col = isEmboss ? pal.waxGold(x, y, z) : (r >= 1.6 ? pal.waxDeep(x, y, z) : pal.waxCrimson(x, y, z));
      g.set(x, y, z, col, 'glazed_ceramic');
    }
  }

  // 4. Hinged griffin-crested pewter dome lid crowning the carafe (gy = 33..39)
  for (let y = 33; y <= 36; y += 1) {
    const rOut = y === 33 ? 4.2 : (y === 34 ? 3.5 : (y === 35 ? 2.4 : 1.4));
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        const x = CARAFE_CX + dx;
        const z = CARAFE_CZ + dz;
        const col = y === 33 ? pal.pewterDark(x, y, z)
          : (y === 36 ? pal.goldBright(x, y, z) : pal.pewterMid(x, y, z));
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Sculpted griffin-crest finial arching forward toward the +X pouring spout (gy = 36..39)
  const griffinPts = [
    [CARAFE_CX - 1, 36, CARAFE_CZ],
    [CARAFE_CX, 38, CARAFE_CZ],
    [CARAFE_CX + 1, 39, CARAFE_CZ],
    [CARAFE_CX + 3, 38, CARAFE_CZ],
  ];
  strand(g, griffinPts, (x, y, z) => pal.goldBright(x, y, z), 0, 'metallic_forged');
  // Small pewter thumb-lever on the -X hinge side
  strand(
    g,
    [[CARAFE_CX - 4, 33, CARAFE_CZ], [CARAFE_CX - 6, 35, CARAFE_CZ]],
    (x, y, z) => pal.pewterLight(x, y, z),
    0,
    'metallic_forged',
  );

  // 5. Curved pewter & gilded pouring handle on the -X side (gy = 12..32)
  const handlePts = [
    [CARAFE_CX - 4, 32, CARAFE_CZ],
    [CARAFE_CX - 9, 31, CARAFE_CZ],
    [CARAFE_CX - 11, 25, CARAFE_CZ],
    [CARAFE_CX - 11, 18, CARAFE_CZ],
    [CARAFE_CX - 9, 13, CARAFE_CZ],
    [CARAFE_CX - 7, 12, CARAFE_CZ],
  ];
  strand(g, handlePts, (x, y, z) => pal.pewterLight(x, y, z), 0, 'metallic_forged');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.pewterDark(x, y, z),
    0,
    'metallic_forged',
  );
}

/**
 * Stamps one stemmed gold-rimmed clear glass mead goblet filled with golden
 * amber honey mead (`gy = 2..18`).
 */
function stampGoldRimmedGoblet(g, cx, cz, pal) {
  // 1. Gilded circular goblet foot (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rLim = y === 2 ? 3.8 : 2.6;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > rLim) continue;
        const x = cx + dx;
        const z = cz + dz;
        g.set(x, y, z, y === 2 ? pal.goldMid(x, y, z) : pal.goldBright(x, y, z), 'metallic_forged');
      }
    }
  }

  // 2. Slender glass stem with central gilded knop ring (gy = 4..8)
  for (let y = 4; y <= 8; y += 1) {
    const isKnop = y === 6;
    const rLim = isKnop ? 1.6 : 1.05;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rLim) continue;
        const x = cx + dx;
        const z = cz + dz;
        if (isKnop) {
          g.set(x, y, z, pal.goldBright(x, y, z), 'metallic_forged');
        } else {
          g.set(x, y, z, pal.glassClear(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 3. Tulip-shaped clear glass bowl filled with golden mead & gold rim (gy = 9..18)
  const bowlProfile = [
    [9, 2.5], [10, 3.6], [11, 4.3], [12, 4.6], [13, 4.7],
    [14, 4.7], [15, 4.6], [16, 4.5], [17, 4.5], [18, 4.6],
  ];
  for (const [y, rOut] of bowlProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;
        const isWall = r >= rOut - 1.1 || y === 9;

        if (y === 18 && isWall) {
          // Crisp gilded gold goblet rim
          g.set(x, y, z, pal.goldBright(x, y, z), 'metallic_forged');
        } else if (y >= 10 && y <= 14 && !isWall) {
          // Golden-amber honey mead inside goblet
          const col = y === 14 ? pal.meadBright(x, y, z) : pal.meadGold(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (isWall) {
          g.set(x, y, z, y >= 15 ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z), 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Stamps the small glazed abbey spice dish holding rolled cinnamon sticks,
 * a 6-pointed star-anise flower, and aromatic clove buds (`gy = 2..6`).
 */
function buildSpiceDish(g, pal) {
  // 1. Small cream-and-gold glazed ceramic spice saucer (gy = 2..4)
  for (let y = 2; y <= 4; y += 1) {
    const rOut = y === 2 ? 5.0 : (y === 3 ? 6.0 : 6.4);
    const rIn = y === 2 ? 0 : (y === 3 ? 4.4 : 5.3);
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = SPICE_CX + dx;
        const z = SPICE_CZ + dz;
        const isGoldRim = y === 4;
        const col = isGoldRim ? pal.goldBright(x, y, z) : pal.ceramicCream(x, y, z);
        g.set(x, y, z, col, isGoldRim ? 'metallic_forged' : 'glazed_ceramic');
      }
    }
  }

  // 2. Two rolled cinnamon sticks resting across the dish (gy = 3..5)
  strand(
    g,
    [[SPICE_CX - 4, 3, SPICE_CZ - 2], [SPICE_CX + 3, 5, SPICE_CZ - 3]],
    (x, y, z) => pal.cinnamonBark(x, y, z),
    0,
    'matte_voxel',
  );
  strand(
    g,
    [[SPICE_CX - 3, 4, SPICE_CZ - 1], [SPICE_CX + 4, 5, SPICE_CZ - 2]],
    (x, y, z) => pal.cinnamonWarm(x, y, z),
    0,
    'matte_voxel',
  );

  // 3. Six-pointed dark-mahogany star anise flower in the front-center of the dish
  const ax = SPICE_CX + 1;
  const az = SPICE_CZ + 2;
  g.set(ax, 3, az, pal.aniseSeed(ax, 3, az), 'matte_voxel');
  g.set(ax, 4, az, pal.aniseSeed(ax, 4, az), 'matte_voxel');
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const tx = Math.round(ax + Math.cos(ang) * 2.4);
    const tz = Math.round(az + Math.sin(ang) * 2.4);
    strand(
      g,
      [[ax, 3, az], [tx, 4, tz]],
      (x, y, z) => pal.aniseDark(x, y, z),
      0,
      'matte_voxel',
    );
  }

  // 4. Scattered aromatic clove buds beside the star anise
  const cloves = [
    [SPICE_CX - 3, 3, SPICE_CZ + 2],
    [SPICE_CX - 2, 3, SPICE_CZ + 3],
    [SPICE_CX + 3, 3, SPICE_CZ + 1],
  ];
  for (const [cx, cy, cz] of cloves) {
    g.set(cx, cy, cz, pal.aniseDark(cx, cy, cz), 'matte_voxel');
    g.set(cx, cy + 1, cz, pal.cinnamonBark(cx, cy + 1, cz), 'matte_voxel');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutDark: paint('timber', 0x301c10),
    walnutMid: paint('timber', 0x4d2e1b),
    walnutGrain: paint('timber', 0x24140b),
    walnutWarm: paint('timber', 0x6b4328),

    pewterDark: paint('metal', 0x5c636b),
    pewterMid: paint('metal', 0x879099),
    pewterLight: paint('metal', 0xb6bfc9),

    goldMid: paint('metal', 0xb88b2c),
    goldBright: paint('metal', 0xebc559),

    glassClear: paint('glaze', 0xd2e7f2),
    glassHighlight: paint('glaze', 0xedf7fc),
    glassAmberTint: paint('glaze', 0xdccaa4),

    meadDeep: paint('glaze', 0xa65c0e),
    meadGold: paint('glaze', 0xd98a1a),
    meadBright: paint('glaze', 0xf7bd3b),

    waxDeep: paint('glaze', 0x6e1318),
    waxCrimson: paint('glaze', 0xa81f28),
    waxGold: paint('glaze', 0xd99c38),

    ceramicCream: paint('glaze', 0xefe7d8),

    cinnamonBark: paint('timber', 0x6e3518),
    cinnamonWarm: paint('timber', 0x994f26),
    aniseDark: paint('timber', 0x3d1e12),
    aniseSeed: paint('timber', 0x7d4524),
  };

  // 1. Dark-walnut serving tray grounded strictly at gy = 0 with gilded corners
  buildWalnutTray(g, pal);

  // 2. Long-necked clear glass abbey mead carafe with griffin pewter lid & wax seal
  buildAbbeyMeadCarafe(g, pal);

  // 3. Two stemmed gold-rimmed clear glass goblets filled with golden honey mead
  stampGoldRimmedGoblet(g, 37, 11, pal);
  stampGoldRimmedGoblet(g, 46, 21, pal);

  // 4. Small glazed abbey spice dish with cinnamon sticks, star anise, and cloves
  buildSpiceDish(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving all silhouettes
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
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
  min: Object.freeze({ x: -0.159, y: 0, z: -0.099 }),
  max: Object.freeze({ x: 0.159, y: 0.24, z: 0.099 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '狮鹫锡盖玻璃壶肉桂蜂蜜酒',
  nameEn: 'Griffin Pewter-Lidded Spiced Abbey Mead Carafe',
  lore: '金穗修道院以草甸百花蜜与肉桂丁香陈酿的琥珀蜂蜜酒，盛于狮鹫锡制铰链盖玻璃醒酒壶中。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'mead',
    'carafe',
    'abbey',
    'honey',
    'spiced',
    'glassware',
    'small_prop',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
