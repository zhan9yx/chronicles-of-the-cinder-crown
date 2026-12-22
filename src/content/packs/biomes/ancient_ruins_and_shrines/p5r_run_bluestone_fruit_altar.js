/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_bluestone_fruit_altar.js
 * Session 5 Phase 5 (Wave P5F14 / Seat neon04) standalone Part R relic module:
 * `c10_run_bluestone_fruit_altar` (`pack_c10_ancient_ruins_and_shrines`).
 *
 * Polished Bluestone Fresh-Fruit Altar (青石鲜果桌):
 * - Outdoor ancient-ruins monolithic bluestone offering table (~1.20m wide x 0.96m tall)
 *   strictly grounded at y = 0 with twin carved stone leg piers, recessed relief apron,
 *   and a smoothly worn patina bluestone tabletop (`stone_ashlar`).
 * - Lush moss cushions and clusters of prayer wildflowers tucked into the stone plinth
 *   feet (`stone_ashlar` + `glazed_ceramic` blossoms).
 * - Central coarse-stoneware tripod incense censer with forged-bronze loop ears
 *   (`metallic_forged`), pale incense ash, upright sticks, and faint glowing embers
 *   (`emissive_glow`).
 * - Footed bronze offering platter (`metallic_forged`) piled with glossy golden tangerines
 *   and crimson orchard fruits (`glazed_ceramic`), paired with two white-porcelain sake
 *   libation cups on a bronze coaster (`glazed_ceramic` + `metallic_forged`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c10_run_bluestone_fruit_altar';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 52;
const GRID_D = 36;
const CX = 32;
const CZ = 18;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '青石鲜果桌',
  nameEn: 'Polished Bluestone Fresh-Fruit Altar',
  category: 'relic',
  subCategory: 'shrine_offering_altar',
  voxelSizeMeters: VOXEL_SIZE,
  altarHeightMeters: 0.80,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'altar_front_pray',
      kind: 'pray_altar',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.80 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'altar_offering_surface',
      kind: 'surface',
      socket: 'altar_front_pray',
      at: Object.freeze([0, 0.80, 0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['offering', 'fruit', 'incense', 'small_prop']),
      clearanceM: Object.freeze([0.42, 0.30, 0.28]),
    }),
    Object.freeze({
      id: 'altar_incense_censer',
      kind: 'light',
      socket: 'altar_front_pray',
      at: Object.freeze([0, 0.92, -0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel, grounding, and embers.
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
        let chosenMatKey = 'stone_ashlar';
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
              const matKey = src.materialKeys[matId - 1] || 'stone_ashlar';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'emissive_glow') score += 14;
              else if (matKey === 'metallic_forged') score += 6;
              else if (matKey === 'glazed_ceramic') score += 4;
              if (oy === 1) score += 1;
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
 * Sculpts the twin carved bluestone leg piers, stepped ground plinths (gy = 0..4),
 * lower stretcher beam, and carved relief apron beneath the altar slab.
 */
function buildBluestoneLegsAndApron(g, pal) {
  const legCenters = [15, 49];

  for (const lx of legCenters) {
    // 1. Stepped ground plinth feet (gy = 0..4), strictly flush at gy = 0
    for (let y = 0; y <= 4; y += 1) {
      const halfX = y <= 1 ? 7 : (y <= 3 ? 6 : 5);
      const halfZ = y <= 1 ? 11 : (y <= 3 ? 10 : 9);
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        for (let dx = -halfX; dx <= halfX; dx += 1) {
          // Chamfer extreme outer corners on upper plinth tiers
          if (y >= 2 && Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
          const x = lx + dx;
          const z = CZ + dz;
          const isDamp = y <= 2;
          const col = isDamp ? pal.stoneDamp(x, y, z) : pal.stoneMid(x, y, z);
          g.set(x, y, z, col, 'stone_ashlar');
        }
      }
    }

    // 2. Sculpted waisted stone column piers with vertical flutes (gy = 5..28)
    for (let y = 5; y <= 28; y += 1) {
      const isCollar = y <= 7 || y >= 26;
      const halfX = isCollar ? 5 : 4;
      const halfZ = isCollar ? 9 : 8;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        for (let dx = -halfX; dx <= halfX; dx += 1) {
          // Carve twin decorative vertical flutes on front/back faces of the pier shaft
          if (!isCollar && Math.abs(dz) === halfZ && (Math.abs(dx) === 2)) continue;
          // Carve recessed side niche along outer/inner flanks
          if (!isCollar && y >= 10 && y <= 23 && Math.abs(dx) === halfX && Math.abs(dz) <= 3) continue;
          const x = lx + dx;
          const z = CZ + dz;
          const isEdge = Math.abs(dx) === halfX || Math.abs(dz) === halfZ;
          const col = isCollar ? pal.stoneLight(x, y, z)
            : (isEdge ? pal.stoneMid(x, y, z) : pal.stoneDark(x, y, z));
          g.set(x, y, z, col, 'stone_ashlar');
        }
      }
    }

    // 3. Flared stone corbel capitals supporting the tabletop (gy = 29..33)
    for (let y = 29; y <= 33; y += 1) {
      const flare = Math.floor((y - 28) / 2);
      const halfX = 5 + flare;
      const halfZ = 9 + flare;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        for (let dx = -halfX; dx <= halfX; dx += 1) {
          const x = lx + dx;
          const z = CZ + dz;
          const col = y >= 32 ? pal.stoneLight(x, y, z) : pal.stoneMid(x, y, z);
          g.set(x, y, z, col, 'stone_ashlar');
        }
      }
    }
  }

  // 4. Lower carved stone stretcher beam connecting both piers (gy = 11..14)
  for (let y = 11; y <= 14; y += 1) {
    for (let x = 19; x <= 45; x += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if ((y === 11 || y === 14) && Math.abs(dz) === 3) continue;
        const z = CZ + dz;
        const col = y === 14 ? pal.stoneLight(x, y, z) : pal.stoneDark(x, y, z);
        g.set(x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // 5. Upper carved apron beam with recessed sacred relief panel (gy = 28..33)
  for (let y = 28; y <= 33; y += 1) {
    for (let x = 19; x <= 45; x += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        const z = CZ + dz;
        // Hollow inner underside cavity cleanly
        if (y <= 31 && Math.abs(dz) <= 6) continue;
        // Recessed decorative relief frame on front/back apron faces
        const isFrontBack = Math.abs(dz) === 9;
        const isPanelRecess = isFrontBack && y >= 29 && y <= 32 && Math.abs(x - CX) >= 4 && Math.abs(x - CX) <= 10;
        if (isPanelRecess) continue;
        // Central carved shrine seal boss on front/back apron
        const isSealBoss = isFrontBack && y >= 29 && y <= 32 && Math.abs(x - CX) <= 2;
        const col = isSealBoss ? pal.stonePatina(x, y, z)
          : (y >= 32 ? pal.stoneLight(x, y, z) : pal.stoneMid(x, y, z));
        g.set(x, y, z, col, 'stone_ashlar');
      }
    }
  }
}

/**
 * Sculpts the monolithic polished bluestone tabletop slab (gy = 34..39)
 * with chamfered moldings, weathered edge nicks, and hand-rubbed patina.
 */
function buildBluestoneTabletop(g, pal) {
  for (let y = 34; y <= 39; y += 1) {
    const x0 = y === 34 ? 4 : (y === 39 ? 3 : 2);
    const x1 = y === 34 ? 59 : (y === 39 ? 60 : 61);
    const z0 = y === 34 ? 5 : (y === 39 ? 4 : 3);
    const z1 = y === 34 ? 30 : (y === 39 ? 31 : 32);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Subtle chamfered outer corners
        const onCorner = (x === x0 || x === x1) && (z === z0 || z === z1);
        if (onCorner && (y === 34 || y === 39)) continue;

        // Decorative waist groove around slab edge at gy = 36
        const onEdge = x === x0 || x === x1 || z === z0 || z === z1;
        if (y === 36 && onEdge && ((x + z) % 2 === 0)) continue;

        // Subtle ancient weather nick at back-right edge
        if (y === 39 && x >= 59 && z <= 5) continue;

        if (y === 39) {
          // Polished hand-rubbed patina in the central altar field
          const distCenter = Math.hypot((x - CX) / 24, (z - CZ) / 11);
          const grain = hash3D(x, y, z, 19);
          const col = distCenter < 0.72 && grain > 0.22
            ? pal.stonePatina(x, y, z)
            : (distCenter < 0.92 ? pal.stonePolished(x, y, z) : pal.stoneMid(x, y, z));
          g.set(x, y, z, col, 'stone_ashlar');
        } else {
          const col = onEdge ? pal.stoneDark(x, y, z) : pal.stoneMid(x, y, z);
          g.set(x, y, z, col, 'stone_ashlar');
        }
      }
    }
  }
}

/**
 * Sculpts lush moss cushions creeping across the bluestone plinth feet and
 * delicate clusters of prayer wildflowers tucked into the mossy stone crevices.
 */
function buildBaseMossAndWildflowers(g, pal) {
  const mossPads = [
    { cx: 9, cz: 26, rx: 4.2, rz: 3.4, topY: 3 },
    { cx: 21, cz: 27, rx: 3.8, rz: 3.0, topY: 3 },
    { cx: 11, cz: 9, rx: 4.0, rz: 3.2, topY: 4 },
    { cx: 44, cz: 27, rx: 4.0, rz: 3.0, topY: 3 },
    { cx: 55, cz: 25, rx: 4.2, rz: 3.5, topY: 4 },
    { cx: 53, cz: 10, rx: 3.8, rz: 3.2, topY: 3 },
  ];

  for (let i = 0; i < mossPads.length; i += 1) {
    const mp = mossPads[i];
    for (let y = 0; y <= mp.topY; y += 1) {
      const shrink = 1 - y * 0.16;
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const ell = Math.hypot(dx / (mp.rx * shrink), dz / (mp.rz * shrink));
          if (ell > 1.0) continue;
          const x = Math.round(mp.cx + dx);
          const z = Math.round(mp.cz + dz);
          if (x < 1 || x >= GRID_W - 1 || z < 1 || z >= GRID_D - 1) continue;
          const h = hash3D(x, y, z, 47 + i);
          if (y === mp.topY && h < 0.35) continue;
          const col = h > 0.65 ? pal.mossBright(x, y, z)
            : (h > 0.3 ? pal.mossMid(x, y, z) : pal.mossDark(x, y, z));
          g.set(x, y, z, col, 'foliage_moss');
        }
      }
    }
  }

  // Subtle creeping moss patch on back-right stone slab corner (gy = 38..39)
  for (let x = 56; x <= 60; x += 1) {
    for (let z = 4; z <= 7; z += 1) {
      if (Math.hypot(x - 59, z - 5) <= 2.6 && hash3D(x, 39, z, 71) > 0.25) {
        g.set(x, 39, z, pal.mossMid(x, 39, z), 'foliage_moss');
      }
    }
  }

  // Clusters of prayer wildflowers nestled in the moss around both plinth feet
  const flowers = [
    { base: [8, 2, 27], tip: [6, 8, 29], petal: 'flowerWhite' },
    { base: [10, 2, 28], tip: [9, 7, 30], petal: 'flowerGold' },
    { base: [21, 2, 28], tip: [22, 8, 30], petal: 'flowerLavender' },
    { base: [44, 2, 28], tip: [43, 8, 30], petal: 'flowerGold' },
    { base: [55, 2, 26], tip: [57, 9, 28], petal: 'flowerWhite' },
    { base: [53, 2, 28], tip: [54, 7, 30], petal: 'flowerLavender' },
    { base: [10, 2, 8], tip: [8, 8, 6], petal: 'flowerWhite' },
    { base: [54, 2, 9], tip: [56, 8, 7], petal: 'flowerGold' },
  ];

  for (let f = 0; f < flowers.length; f += 1) {
    const fl = flowers[f];
    const mid = [
      Math.round((fl.base[0] + fl.tip[0]) / 2),
      Math.round((fl.base[1] + fl.tip[1]) / 2),
      Math.round((fl.base[2] + fl.tip[2]) / 2),
    ];
    strand(g, [fl.base, mid, fl.tip], (x, y, z) => pal.stemGreen(x, y, z), 0, 'foliage_moss');
    // Small leaf pair midway up stem
    g.set(mid[0] + 1, mid[1], mid[2], pal.mossBright(mid[0] + 1, mid[1], mid[2]), 'foliage_moss');
    // Blossom crown at tip (`glazed_ceramic` so petals read crisply)
    const [tx, ty, tz] = fl.tip;
    const petalFn = pal[fl.petal];
    g.set(tx, ty, tz, pal.flowerGold(tx, ty, tz), 'glazed_ceramic');
    for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const px = tx + ox;
      const pz = tz + oz;
      if (px >= 1 && px < GRID_W - 1 && pz >= 1 && pz < GRID_D - 1) {
        g.set(px, ty, pz, petalFn(px, ty, pz), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the central coarse-stoneware tripod incense censer with bronze
 * loop ears, pale incense ash, three upright incense sticks, and faint
 * glowing embers (`emissive_glow`).
 */
function buildStonewareIncenseCenser(g, pal) {
  const ccx = CX;
  const ccz = CZ - 2;

  // 1. Three splayed coarse-clay tripod feet (gy = 40..41)
  const feetAngles = [Math.PI * 0.5, Math.PI * 1.167, Math.PI * 1.833];
  for (const ang of feetAngles) {
    const fx = Math.round(ccx + Math.cos(ang) * 3.6);
    const fz = Math.round(ccz + Math.sin(ang) * 3.6);
    for (let y = 40; y <= 41; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          g.set(fx + dx, y, fz + dz, pal.clayDark(fx + dx, y, fz + dz), 'clay_terracotta');
        }
      }
    }
  }

  // 2. Rounded coarse-stoneware cauldron body (gy = 41..46)
  for (let y = 41; y <= 46; y += 1) {
    const t = (y - 41) / 5;
    const outerR = y === 46 ? 4.8 : 4.2 + Math.sin(t * Math.PI) * 1.2;
    const innerR = 3.4;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = ccx + dx;
        const z = ccz + dz;
        if (y >= 43 && r <= innerR) {
          g.clear(x, y, z);
          continue;
        }
        if (y === 46 && r >= innerR + 0.3) {
          // Thin forged-bronze lip inlay on censer mouth
          g.set(x, y, z, pal.bronzeMid(x, y, z), 'metallic_forged');
        } else {
          const isBand = y === 44;
          const col = isBand ? pal.clayLight(x, y, z)
            : (y <= 42 ? pal.clayDark(x, y, z) : pal.clayMid(x, y, z));
          g.set(x, y, z, col, 'stone_ashlar');
        }
      }
    }
  }

  // 3. Twin forged-bronze loop ears on -X and +X sides (gy = 44..47)
  for (const side of [-1, 1]) {
    const ex = ccx + side * 5;
    for (let y = 44; y <= 47; y += 1) {
      for (let k = 0; k <= 1; k += 1) {
        if (y === 45 && k === 0) continue; // ear loop opening
        const x = ex + side * k;
        g.set(x, y, ccz, y === 47 ? pal.bronzeBright(x, y, ccz) : pal.bronzeDark(x, y, ccz), 'metallic_forged');
      }
    }
  }

  // 4. Pale incense ash bed (gy = 43..45) & glowing coal flecks
  for (let y = 43; y <= 45; y += 1) {
    const ashR = y === 45 ? 2.4 : 3.2;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) > ashR) continue;
        const x = ccx + dx;
        const z = ccz + dz;
        g.set(x, y, z, pal.ashGrey(x, y, z), 'ash_ember');
      }
    }
  }
  // Subtle warm ash embers (`emissive_glow`)
  g.set(ccx - 1, 45, ccz + 1, pal.emberDeep(ccx - 1, 45, ccz + 1), 'emissive_glow');
  g.set(ccx + 1, 45, ccz - 1, pal.emberDeep(ccx + 1, 45, ccz - 1), 'emissive_glow');

  // 5. Three upright prayer incense sticks with faint glowing ember tips (gy = 45..49)
  const sticks = [
    [ccx, 49, ccz],
    [ccx - 1, 48, ccz - 1],
    [ccx + 1, 48, ccz + 1],
  ];
  for (const [sx, topY, sz] of sticks) {
    for (let y = 45; y < topY; y += 1) {
      g.set(sx, y, sz, pal.incenseStick(sx, y, sz), 'ash_ember');
    }
    g.set(sx, topY, sz, pal.emberTip(sx, topY, sz), 'emissive_glow');
  }
}

/**
 * Sculpts the footed bronze offering platter piled with glossy golden
 * tangerines and crimson orchard fruits on the left side of the altar.
 */
function buildBronzeFruitPlatter(g, pal) {
  const pcx = 15;
  const pcz = CZ + 1;

  // 1. Footed bronze pedestal ring (gy = 40) & dish rim (gy = 41..42)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dz);
      const x = pcx + dx;
      const z = pcz + dz;
      if (r <= 4.4) {
        g.set(x, 40, z, pal.bronzeDark(x, 40, z), 'metallic_forged');
      }
      if (r <= 7.2) {
        g.set(x, 41, z, r >= 5.6 ? pal.bronzeBright(x, 41, z) : pal.bronzeMid(x, 41, z), 'metallic_forged');
      }
      if (r >= 6.0 && r <= 7.6) {
        const col = hash3D(x, 42, z, 83) > 0.72 ? pal.bronzeVerdigris(x, 42, z) : pal.bronzeBright(x, 42, z);
        g.set(x, 42, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Plump golden tangerines (`黄柑`) & glossy crimson orchard fruits (`红果`)
  const fruits = [
    { cx: pcx - 3, cy: 43, cz: pcz - 2, r: 2.2, type: 'tangerine' },
    { cx: pcx + 3, cy: 43, cz: pcz - 2, r: 2.2, type: 'redfruit' },
    { cx: pcx - 3, cy: 43, cz: pcz + 3, r: 2.1, type: 'redfruit' },
    { cx: pcx + 3, cy: 43, cz: pcz + 3, r: 2.2, type: 'tangerine' },
    { cx: pcx, cy: 43, cz: pcz + 0, r: 2.2, type: 'tangerine' },
    { cx: pcx - 1, cy: 45, cz: pcz - 1, r: 2.0, type: 'redfruit' },
    { cx: pcx + 2, cy: 45, cz: pcz + 1, r: 1.9, type: 'tangerine' },
  ];

  for (let i = 0; i < fruits.length; i += 1) {
    const fr = fruits[i];
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx / fr.r, (dy - 0.3) / (fr.r * 0.85), dz / fr.r);
          if (d > 1.0) continue;
          const x = fr.cx + dx;
          const y = fr.cy + dy;
          const z = fr.cz + dz;
          if (y <= 41) continue;
          let col;
          if (fr.type === 'tangerine') {
            col = dy >= 1 ? pal.tangerineBright(x, y, z) : pal.tangerineMid(x, y, z);
          } else {
            col = dy >= 1 ? pal.redFruitBright(x, y, z) : pal.redFruitDeep(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
    // Tiny dark-green citrus leaf / stem at top of upper fruits
    if (fr.cy >= 45 || i === 0) {
      g.set(fr.cx, fr.cy + 2, fr.cz, pal.stemGreen(fr.cx, fr.cy + 2, fr.cz), 'foliage_moss');
      g.set(fr.cx + 1, fr.cy + 2, fr.cz, pal.mossBright(fr.cx + 1, fr.cy + 2, fr.cz), 'foliage_moss');
    }
  }
}

/**
 * Sculpts two delicate white-porcelain sake libation cups resting on a small
 * rectangular bronze coaster tray on the right side of the altar.
 */
function buildPorcelainSakeCups(g, pal) {
  // 1. Small bronze libation coaster tray (gy = 40)
  for (let z = CZ - 5; z <= CZ + 7; z += 1) {
    for (let x = 44; x <= 55; x += 1) {
      const onRim = x === 44 || x === 55 || z === CZ - 5 || z === CZ + 7;
      g.set(x, 40, z, onRim ? pal.bronzeBright(x, 40, z) : pal.bronzeDark(x, 40, z), 'metallic_forged');
    }
  }

  // 2. Pair of white-porcelain sake cups (gy = 41..43)
  const cups = [
    [48, CZ - 1],
    [51, CZ + 4],
  ];
  for (const [cx, cz] of cups) {
    for (let y = 41; y <= 43; y += 1) {
      const outerR = y === 41 ? 1.8 : 2.3;
      const innerR = 1.25;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (r > outerR) continue;
          const x = cx + dx;
          const z = cz + dz;
          if (y === 43 && r <= innerR) {
            g.clear(x, y, z);
            continue;
          }
          if (y === 42 && r <= innerR) {
            // Clear pale-jade sake liquid surface inside the porcelain cup
            g.set(x, y, z, pal.sakeClear(x, y, z), 'glazed_ceramic');
          } else {
            const col = y === 43 ? pal.porcelainRim(x, y, z) : pal.porcelainWhite(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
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
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stoneDamp: paint('ashlar', 0x3b4852),
    stoneDark: paint('ashlar', 0x4e5d69),
    stoneMid: paint('ashlar', 0x677785),
    stoneLight: paint('ashlar', 0x80909e),
    stonePolished: paint('ashlar', 0x768794),
    stonePatina: paint('glaze', 0x5c6e7a),

    mossDark: paint('plaster', 0x325229),
    mossMid: paint('plaster', 0x4b7837),
    mossBright: paint('plaster', 0x6fa34b),
    stemGreen: paint('timber', 0x3f662b),

    flowerWhite: paint('glaze', 0xf2f0e6),
    flowerGold: paint('glaze', 0xf2c94c),
    flowerLavender: paint('glaze', 0xc9a7e0),

    clayDark: paint('ashlar', 0x523b2d),
    clayMid: paint('ashlar', 0x785641),
    clayLight: paint('ashlar', 0x9c765c),
    ashGrey: paint('plaster', 0xbab6ae),
    incenseStick: paint('timber', 0x6b472b),

    emberDeep: paint('glaze', 0xd94814),
    emberTip: paint('glaze', 0xff8c2b),

    bronzeDark: paint('metal', 0x4f432b),
    bronzeMid: paint('metal', 0x7a653e),
    bronzeBright: paint('metal', 0xa68953),
    bronzeVerdigris: paint('metal', 0x5d8270),

    tangerineMid: paint('glaze', 0xe07b16),
    tangerineBright: paint('glaze', 0xf5a22a),
    redFruitDeep: paint('glaze', 0x991c22),
    redFruitBright: paint('glaze', 0xd12e30),

    porcelainWhite: paint('glaze', 0xebe8e0),
    porcelainRim: paint('glaze', 0xd6d2c7),
    sakeClear: paint('glaze', 0xdce8e0),
  };

  // 1. Twin carved bluestone leg piers, stepped plinths & relief apron (gy = 0..33)
  buildBluestoneLegsAndApron(g, pal);

  // 2. Monolithic polished bluestone tabletop slab (gy = 34..39)
  buildBluestoneTabletop(g, pal);

  // 3. Base moss cushions and prayer wildflower clusters around stone feet
  buildBaseMossAndWildflowers(g, pal);

  // 4. Central coarse-stoneware tripod incense censer with glowing embers
  buildStonewareIncenseCenser(g, pal);

  // 5. Footed bronze offering platter with golden tangerines and red fruits
  buildBronzeFruitPlatter(g, pal);

  // 6. Pair of white-porcelain sake libation cups on bronze coaster
  buildPorcelainSakeCups(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding & embers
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
  min: Object.freeze({ x: -0.60, y: 0, z: -0.30 }),
  max: Object.freeze({ x: 0.60, y: 1.00, z: 0.30 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '青石鲜果桌',
  nameEn: 'Polished Bluestone Fresh-Fruit Altar',
  lore: '磨出包浆的整块青石供桌上陈列粗陶香炉、黄柑红果与清酒小盏，桌脚青苔间插着祈福野花。',
  category: 'relic',
  domain: 'ancient_ruins_and_shrines',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'shrine',
    'altar',
    'bluestone',
    'incense',
    'fruit_offering',
    'sake',
    'ruins',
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
