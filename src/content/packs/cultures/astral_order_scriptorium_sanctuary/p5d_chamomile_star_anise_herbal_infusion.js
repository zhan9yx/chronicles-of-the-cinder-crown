/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p5d_chamomile_star_anise_herbal_infusion.js
 * Session 5 Phase 5 (Wave P5F05 / Seat neon04) standalone dish_tableware module:
 * `c4_as_dish_chamomile_star_anise_herbal_infusion` (`pack_c4_culture_astral_order_scriptorium_sanctuary`).
 *
 * White-Jade Gaiwan & Glass Teapot of Glacier-Snow Chamomile and Star-Anise Tea
 * (白玉盖碗洋甘菊雪水清心茶 / 星象修院洋甘菊八角草本热茶具):
 * - Satin dark-walnut scriptorium tea tray strictly grounded at y = 0 with
 *   gilded brass corner clasps (`glazed_ceramic` + `metallic_forged`).
 * - Openwork brass tea-warmer pedestal housing a warm glowing tealight candle
 *   (`emissive_glow`), supporting a slender-necked translucent glass herbal
 *   infuser teapot (`translucent_crystal`) filled with golden chamomile infusion,
 *   white-petaled golden-hearted chamomile flowers, and star anise.
 * - Paired with a white-jade porcelain teacup & saucer brimming with golden tea,
 *   a slender hammered brass tea spoon (`metallic_forged`), and a spare star-anise
 *   and chamomile garnish on the tray.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c4_as_dish_chamomile_star_anise_herbal_infusion';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_astral_order_scriptorium_sanctuary';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 36;
const GRID_D = 38;
const TRAY_CX = 29;
const TRAY_CZ = 19;
const POT_CX = 19;
const POT_CZ = 19;
const CUP_CX = 42;
const CUP_CZ = 18;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '白玉盖碗洋甘菊雪水清心茶',
  nameEn: 'White-Jade Gaiwan of Glacier-Snow Chamomile and Star-Anise Tea',
  category: 'small_prop',
  subCategory: 'astral_herbal_tea_set',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.114 }),
  serving: Object.freeze({ portions: 2, style: 'herbal_glass_infuser_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tea',
      'herbal',
      'chamomile',
      'star_anise',
      'teapot',
      'porcelain',
      'astral',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.21, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.21, 0.22]),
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
              if (matKey === 'emissive_glow') score += 8;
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
 * Stamps the satin dark-walnut scriptorium tea tray grounded strictly at gy = 0..2
 * with gilded brass corner clasps.
 */
function buildScriptoriumTray(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 25.8 : 26.8;
    const hz = y === 0 ? 15.6 : 16.6;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const d = roundedRectSDF(x, z, TRAY_CX, TRAY_CZ, hx, hz, 3.6);
        if (d > 0) continue;

        const isRim = d >= -1.8;
        if (y === 2 && !isRim) continue;

        const isCorner = y >= 1 && isRim && Math.abs(x - TRAY_CX) >= 21.5 && Math.abs(z - TRAY_CZ) >= 11.5;
        if (isCorner) {
          g.set(x, y, z, y === 2 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z), 'metallic_forged');
          continue;
        }

        const grain = Math.floor(z + Math.sin(x * 0.14) * 1.2);
        let col = pal.walnutMid(x, y, z);
        if (y === 0 || isRim) col = pal.walnutDark(x, y, z);
        else if (grain % 4 === 0) col = pal.walnutGrain(x, y, z);
        else if (hash3D(x, y, z, 29) > 0.74) col = pal.walnutWarm(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps a small white-petaled golden-hearted chamomile blossom.
 */
function stampChamomileFlower(g, cx, cy, cz, pal) {
  g.set(cx, cy, cz, pal.chamomileGold(cx, cy, cz), 'glazed_ceramic');
  g.set(cx, cy + 1, cz, pal.chamomileGold(cx, cy + 1, cz), 'glazed_ceramic');
  const petals = [
    [-2, 0], [2, 0], [0, -2], [0, 2],
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ];
  for (const [dx, dz] of petals) {
    const x = cx + dx;
    const z = cz + dz;
    g.set(x, cy, z, pal.petalWhite(x, cy, z), 'glazed_ceramic');
  }
}

/**
 * Stamps the openwork brass tea-warmer stand with glowing tealight candle
 * (`emissive_glow`), slender-necked translucent glass herbal teapot filled with
 * golden chamomile tea, floating chamomile blossoms, and star anise (`gy = 2..30`).
 */
function buildWarmerAndGlassTeapot(g, pal) {
  // 1. Openwork brass tea-warmer pedestal base (gy = 2..9)
  for (let y = 2; y <= 9; y += 1) {
    const isBottomPlate = y === 2;
    const isTopRing = y === 8 || y === 9;
    const rOut = isBottomPlate ? 8.2 : (isTopRing ? 7.6 : 7.8);
    const rIn = isBottomPlate ? 0 : (isTopRing ? 5.6 : 6.0);

    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        // Four openwork arch windows around the candle chamber (gy = 3..7)
        if (y >= 3 && y <= 7) {
          const ang = Math.atan2(dz, dx);
          const isPillar = Math.abs(Math.cos(ang * 2)) < 0.38;
          if (!isPillar) continue;
        }
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = isTopRing || r >= rOut - 1.0 ? pal.brassBright(x, y, z) : pal.brassDark(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Wax tealight cup & warm glowing candle flame (`emissive_glow`, gy = 3..8)
  for (let y = 3; y <= 4; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > 2.3) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const isCup = Math.hypot(dx, dz) >= 1.7;
        g.set(x, y, z, isCup ? pal.brassMid(x, y, z) : pal.candleWax(x, y, z), isCup ? 'metallic_forged' : 'glazed_ceramic');
      }
    }
  }
  for (let y = 5; y <= 8; y += 1) {
    const rLim = y === 5 ? 1.1 : (y === 6 ? 1.5 : (y === 7 ? 1.0 : 0.6));
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rLim) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = y === 6 && Math.hypot(dx, dz) <= 0.7 ? pal.flameCore(x, y, z)
          : (y >= 7 ? pal.flameGold(x, y, z) : pal.flameOrange(x, y, z));
        g.set(x, y, z, col, 'emissive_glow');
      }
    }
  }

  // 3. Slender-necked translucent glass herbal teapot (gy = 9..26)
  const potProfile = [
    [9, 5.8], [10, 7.0], [11, 7.8], [12, 8.2], [13, 8.4],
    [14, 8.4], [15, 8.2], [16, 7.8], [17, 7.2], [18, 6.4],
    [19, 5.5], [20, 4.7], [21, 4.1], [22, 3.8], [23, 3.8],
    [24, 4.0], [25, 4.4], [26, 4.6],
  ];

  for (const [y, rOut] of potProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const isWall = r >= rOut - 1.15 || y === 9;

        // Brass neck infuser collar at gy = 23..24
        if ((y === 23 || y === 24) && r >= rOut - 0.9) {
          g.set(x, y, z, y === 24 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z), 'metallic_forged');
          continue;
        }

        if (y >= 10 && y <= 17 && !isWall) {
          // Luminous golden chamomile tea liquid inside the glass belly
          const col = y === 17 ? pal.teaBright(x, y, z)
            : (y >= 14 ? pal.teaGold(x, y, z) : pal.teaAmber(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (isWall) {
          const col = y <= 17 ? pal.glassWarmTint(x, y, z)
            : (y >= 21 ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z));
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Floating white-petaled chamomile blossoms & star anise suspended in the golden tea
  stampChamomileFlower(g, POT_CX - 2, 16, POT_CZ + 1, pal);
  stampChamomileFlower(g, POT_CX + 2, 15, POT_CZ - 2, pal);
  // Star anise floating near the top-front of the tea infusion
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const tx = Math.round(POT_CX + 1 + Math.cos(ang) * 2.1);
    const tz = Math.round(POT_CZ + 3 + Math.sin(ang) * 2.1);
    strand(
      g,
      [[POT_CX + 1, 16, POT_CZ + 3], [tx, 16, tz]],
      (x, y, z) => pal.aniseDark(x, y, z),
      0,
      'glazed_ceramic',
    );
  }

  // 4. Domed brass-and-glass teapot lid with astral finial (gy = 26..30)
  for (let y = 26; y <= 30; y += 1) {
    const rOut = y === 26 ? 4.4 : (y === 27 ? 3.4 : (y === 28 ? 2.0 : 1.0));
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = y >= 28 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 5. Curved clear glass pouring spout on +X side (gy = 13..23)
  const spoutPts = [
    [POT_CX + 7, 13, POT_CZ],
    [POT_CX + 10, 15, POT_CZ],
    [POT_CX + 11, 19, POT_CZ],
    [POT_CX + 12, 22, POT_CZ],
    [POT_CX + 13, 23, POT_CZ],
  ];
  strand(g, spoutPts, (x, y, z) => pal.glassHighlight(x, y, z), 0, 'translucent_crystal');
  strand(
    g,
    spoutPts.map(([px, py, pz]) => [px, py - 1, pz]),
    (x, y, z) => pal.glassClear(x, y, z),
    0,
    'translucent_crystal',
  );

  // 6. Curved glass pouring handle on -X side (gy = 13..24)
  const handlePts = [
    [POT_CX - 4, 24, POT_CZ],
    [POT_CX - 10, 23, POT_CZ],
    [POT_CX - 12, 19, POT_CZ],
    [POT_CX - 11, 14, POT_CZ],
    [POT_CX - 8, 13, POT_CZ],
  ];
  strand(g, handlePts, (x, y, z) => pal.glassHighlight(x, y, z), 0, 'translucent_crystal');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.glassClear(x, y, z),
    0,
    'translucent_crystal',
  );

  // 7. Delicate rising herbal tea steam wisp from the spout tip (gy = 25..33)
  const steamPts = [
    [POT_CX + 13, 25, POT_CZ],
    [POT_CX + 14, 27, POT_CZ - 1],
    [POT_CX + 12, 30, POT_CZ + 1],
    [POT_CX + 13, 33, POT_CZ],
  ];
  strand(g, steamPts, (x, y, z) => pal.steamWisp(x, y, z), 0, 'translucent_crystal');
}

/**
 * Stamps the white-jade porcelain teacup & saucer filled with golden tea,
 * a slender hammered brass tea spoon, and a tray garnish of star anise & chamomile.
 */
function buildPorcelainCupAndBrassSpoon(g, pal) {
  // 1. White-jade porcelain saucer with delicate gilded rim (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rOut = y === 2 ? 7.0 : 8.2;
    const rIn = y === 2 ? 0 : 6.0;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = CUP_CX + dx;
        const z = CUP_CZ + dz;
        const isGoldRim = y === 3 && r >= rOut - 0.9;
        const col = isGoldRim ? pal.brassBright(x, y, z)
          : (y === 3 ? pal.jadeLight(x, y, z) : pal.jadeWhite(x, y, z));
        g.set(x, y, z, col, isGoldRim ? 'metallic_forged' : 'glazed_ceramic');
      }
    }
  }

  // 2. White-jade porcelain teacup brimming with golden chamomile tea (gy = 3..10)
  for (let y = 3; y <= 10; y += 1) {
    const rOut = y <= 4 ? 4.0 : (y <= 7 ? 4.8 + (y - 4) * 0.25 : 5.6);
    const rIn = y <= 4 ? 0 : rOut - 1.25;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CUP_CX + dx;
        const z = CUP_CZ + dz;
        if (r >= rIn) {
          const isRimGold = y === 10 && r >= rOut - 0.95;
          const col = isRimGold ? pal.brassBright(x, y, z)
            : (y >= 9 ? pal.jadeLight(x, y, z) : pal.jadeWhite(x, y, z));
          g.set(x, y, z, col, isRimGold ? 'metallic_forged' : 'glazed_ceramic');
        } else if (y >= 6 && y <= 9) {
          const col = y === 9 ? pal.teaBright(x, y, z) : pal.teaGold(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Floating chamomile blossom on the teacup tea surface
  stampChamomileFlower(g, CUP_CX - 1, 9, CUP_CZ, pal);

  // Curved white porcelain cup handle on +X side (gy = 5..9)
  const cupEar = [
    [CUP_CX + 6, 9, CUP_CZ],
    [CUP_CX + 8, 8, CUP_CZ],
    [CUP_CX + 8, 6, CUP_CZ],
    [CUP_CX + 6, 5, CUP_CZ],
  ];
  strand(g, cupEar, (x, y, z) => pal.jadeWhite(x, y, z), 0, 'glazed_ceramic');

  // 3. Slender hammered brass tea spoon resting along the front-right tray (gy = 2..3)
  const spoonZ = 29;
  for (let x = 35; x <= 49; x += 1) {
    if (x <= 39) {
      // Oval spoon bowl
      for (let dz = -1; dz <= 1; dz += 1) {
        if (x === 35 && Math.abs(dz) > 0) continue;
        g.set(x, 2, spoonZ + dz, pal.brassMid(x, 2, spoonZ + dz), 'metallic_forged');
      }
    } else {
      // Tapered brass handle with astral finial bud
      g.set(x, 2, spoonZ, x >= 47 ? pal.brassBright(x, 2, spoonZ) : pal.brassMid(x, 2, spoonZ), 'metallic_forged');
      if (x === 48) {
        g.set(x, 3, spoonZ, pal.brassBright(x, 3, spoonZ), 'metallic_forged');
      }
    }
  }

  // 4. Spare dried star anise & fresh chamomile garnish tucked on the back-right tray
  const ax = 46;
  const az = 7;
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const tx = Math.round(ax + Math.cos(ang) * 2.1);
    const tz = Math.round(az + Math.sin(ang) * 2.1);
    strand(g, [[ax, 2, az], [tx, 3, tz]], (x, y, z) => pal.aniseDark(x, y, z), 0, 'glazed_ceramic');
  }
  stampChamomileFlower(g, 36, 2, 7, pal);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutDark: paint('timber', 0x2e1c11),
    walnutMid: paint('timber', 0x4a2d1b),
    walnutGrain: paint('timber', 0x21130b),
    walnutWarm: paint('timber', 0x694229),

    brassDark: paint('metal', 0x87621d),
    brassMid: paint('metal', 0xbf9130),
    brassBright: paint('metal', 0xebd06a),

    candleWax: paint('plaster', 0xf2ebd9),
    flameOrange: paint('glaze', 0xff7b1c),
    flameGold: paint('glaze', 0xffc43d),
    flameCore: paint('glaze', 0xfff5b3),

    glassClear: paint('glaze', 0xd4eaf5),
    glassHighlight: paint('glaze', 0xeef8fc),
    glassWarmTint: paint('glaze', 0xe0d6b4),

    teaAmber: paint('glaze', 0xc98a18),
    teaGold: paint('glaze', 0xe8b52e),
    teaBright: paint('glaze', 0xfad861),

    petalWhite: paint('plaster', 0xfaf8f2),
    chamomileGold: paint('glaze', 0xf2b51d),
    aniseDark: paint('timber', 0x4a2414),

    jadeWhite: paint('glaze', 0xebeae0),
    jadeLight: paint('glaze', 0xfaf9f2),

    steamWisp: paint('silk', 0xeaf4fa),
  };

  // 1. Dark-walnut scriptorium tea tray grounded strictly at gy = 0
  buildScriptoriumTray(g, pal);

  // 2. Openwork brass tea-warmer stand, glowing tealight candle & glass herbal teapot
  buildWarmerAndGlassTeapot(g, pal);

  // 3. White-jade porcelain teacup & saucer, brass tea spoon & herbal garnishes
  buildPorcelainCupAndBrassSpoon(g, pal);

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
  max: Object.freeze({ x: 0.159, y: 0.204, z: 0.099 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '白玉盖碗洋甘菊雪水清心茶',
  nameEn: 'White-Jade Gaiwan of Glacier-Snow Chamomile and Star-Anise Tea',
  lore: '胡桃木茶船托举温润八角羊脂白玉盖碗与黄铜微光温茶滤壶，澄澈金黄高山雪水茶汤中舒展着整朵黄金洋甘菊与八角星茴，专解长时间抄经观星之目眩神疲。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'tea',
    'herbal',
    'chamomile',
    'star_anise',
    'teapot',
    'porcelain',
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
