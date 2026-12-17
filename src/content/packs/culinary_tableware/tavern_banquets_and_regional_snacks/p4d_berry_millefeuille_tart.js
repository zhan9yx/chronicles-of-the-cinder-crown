/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_berry_millefeuille_tart.js
 * Session 5 Phase 4 (Wave P4F10 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_berry_millefeuille_tart` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Berry Millefeuille Tart (莓果千层酥挞):
 * - Gold-rimmed white porcelain dessert plate with strictly grounded foot ring at
 *   y = 0 (`glazed_ceramic` + `metallic_forged` gold trim), three crisp caramelized
 *   puff-pastry millefeuille tiers sandwiching pale-yellow vanilla custard cream
 *   rosettes (`matte_voxel`), crowned with plump indigo blueberries, crimson
 *   raspberries, and halved ruby strawberries draped in glistening translucent
 *   berry glaze (`translucent_crystal`), dusted with fine powdered sugar, accented
 *   with fresh green mint leaves, and accompanied by a small forged silver dessert
 *   fork (`metallic_forged`) resting along the plate rim.
 */

import { grid, paint, lathe, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_berry_millefeuille_tart';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 52;
const GRID_H = 24;
const GRID_D = 52;
const CX = 26;
const CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '莓果千层酥挞',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.088 }),
  serving: Object.freeze({ portions: 2, style: 'pastry_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'millefeuille', 'dessert', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.13, 0.3]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3, 0.13, 0.3]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Stamps the white porcelain dessert plate with gilded gold rim and a strictly
 * flat grounded foot ring at gy = 0 (minY === 0).
 */
function buildPorcelainPlate(g, pal, isLod1) {
  // Strictly flat grounded foot ring at gy = 0
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 11.0 && r <= 15.2) {
        g.set(CX + dx, 0, CZ + dz, pal.porcelainWarm(CX + dx, 0, CZ + dz), 1);
      }
    }
  }

  // Smooth lathed lower plate belly and central dessert well (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 18.2],
      [2, 21.4],
    ],
    pal.porcelain,
    1
  );

  // Delicate gilded inner fillet ring on plate floor (gy = 2)
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 18.2 && r <= 19.1) {
        g.set(CX + dx, 2, CZ + dz, pal.goldTrim(CX + dx, 2, CZ + dz), 'metallic_forged');
      }
    }
  }

  // Rising flared porcelain rim with gilded lip (gy = 3..4)
  for (let dz = -25; dz <= 25; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 18.5) continue;
      const theta = Math.atan2(dz, dx);
      const wave = isLod1 ? 0 : 0.45 * Math.cos(16 * theta);
      const rOut3 = 23.2 + wave;
      const rOut4 = 23.6 + wave;

      if (r <= rOut3) {
        g.set(CX + dx, 3, CZ + dz, pal.porcelain(CX + dx, 3, CZ + dz), 1);
      }
      if (r >= 21.4 && r <= rOut4) {
        const isGoldRim = r >= rOut4 - 1.1;
        g.set(
          CX + dx,
          4,
          CZ + dz,
          isGoldRim ? pal.goldTrim(CX + dx, 4, CZ + dz) : pal.porcelainRim(CX + dx, 4, CZ + dz),
          isGoldRim ? 'metallic_forged' : 1
        );
      }
    }
  }
}

/**
 * Sculpts a crisp flaky caramelized puff-pastry sheet with undulating laminated
 * edges (rectangular-oval patisserie slice centered at mx, mz).
 */
function stampPastryLayer(g, mx, mz, yBot, yTop, halfX, halfZ, pal, isLod1) {
  for (let y = yBot; y <= yTop; y += 1) {
    for (let dz = -halfZ - 1; dz <= halfZ + 1; dz += 1) {
      for (let dx = -halfX - 1; dx <= halfX + 1; dx += 1) {
        // Rounded rectangle SDF with subtle flaky puff undulation
        const qx = Math.max(0, Math.abs(dx) - (halfX - 2.2));
        const qz = Math.max(0, Math.abs(dz) - (halfZ - 2.2));
        const flake = isLod1 ? 0 : 0.42 * Math.sin(dx * 0.9 + y * 1.7) + 0.35 * Math.cos(dz * 0.85 - y);
        if (Math.hypot(qx, qz) > 2.35 + flake) continue;

        const gx = mx + dx;
        const gz = mz + dz;
        const isEdge = Math.abs(dx) >= halfX - 1 || Math.abs(dz) >= halfZ - 1;
        let col = pal.pastryGolden(gx, y, gz);
        if (y === yTop && isEdge) {
          col = pal.pastryCaramel(gx, y, gz);
        } else if (y === yTop) {
          col = hash2D(gx, gz, y * 11) > 0.45 ? pal.pastryCaramel(gx, y, gz) : pal.pastryGolden(gx, y, gz);
        } else if (isEdge && (dx + dz + y) % 2 === 0) {
          col = pal.pastryFlake(gx, y, gz);
        }
        g.set(gx, y, gz, col);
      }
    }
  }
}

/**
 * Sculpts piped pale-yellow vanilla custard cream layer bulging gently between
 * puff-pastry tiers, with perimeter piped pearls and vanilla bean flecks.
 */
function stampCustardLayer(g, mx, mz, yBot, yTop, halfX, halfZ, pal, isLod1) {
  for (let y = yBot; y <= yTop; y += 1) {
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        const qx = Math.max(0, Math.abs(dx) - (halfX - 2.0));
        const qz = Math.max(0, Math.abs(dz) - (halfZ - 2.0));
        if (Math.hypot(qx, qz) > 2.15) continue;

        const gx = mx + dx;
        const gz = mz + dz;
        const isPipedBulge = Math.abs(dx) >= halfX - 1 || Math.abs(dz) >= halfZ - 1;
        let col = isPipedBulge ? pal.custardLight(gx, y, gz) : pal.custardRich(gx, y, gz);
        if (!isLod1 && isPipedBulge && hash2D(gx, gz, y * 19) > 0.88) {
          col = pal.vanillaBean(gx, y, gz);
        }
        g.set(gx, y, gz, col);
      }
    }
  }

  // Piped custard pearl puffs along the visible front/side perimeter (LOD0 detail)
  if (!isLod1) {
    const yMid = (yBot + yTop) * 0.5;
    for (let dx = -halfX + 2; dx <= halfX - 2; dx += 3) {
      g.ellipsoid(mx + dx, yMid, mz + halfZ + 0.3, 1.35, 1.0, 1.15, pal.custardLight);
      g.ellipsoid(mx + dx, yMid, mz - halfZ - 0.3, 1.35, 1.0, 1.15, pal.custardLight);
    }
    for (let dz = -halfZ + 2; dz <= halfZ - 2; dz += 3) {
      g.ellipsoid(mx + halfX + 0.3, yMid, mz + dz, 1.15, 1.0, 1.35, pal.custardLight);
      g.ellipsoid(mx - halfX - 0.3, yMid, mz + dz, 1.15, 1.0, 1.35, pal.custardLight);
    }
  }
}

/**
 * Stamps a halved ruby strawberry showing pale pink-white cut flesh and glossy
 * crimson outer skin.
 */
function stampHalvedStrawberry(g, cx, cy, cz, angle, pal, isLod1) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  for (let dy = 0; dy <= 3; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const u = dx * ca + dz * sa; // along length
        const v = -dx * sa + dz * ca; // across width
        const uNorm = u / 3.2;
        if (uNorm < -0.9 || uNorm > 1.0) continue;
        const rLocal = 2.1 * Math.max(0.22, 1 - 0.5 * (uNorm + 0.8) * 0.55);
        const d2 = (v * v) / (rLocal * rLocal) + (dy * dy) / (2.4 * 2.4) + uNorm * uNorm * 0.42;
        if (d2 > 1.0) continue;

        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gy >= GRID_H) continue;

        // Cut face facing upward/outward shows pale pink-white inner flesh ringed by ruby skin
        const isCutCore = dy >= 2 && Math.abs(v) <= rLocal * 0.52 && uNorm > -0.45 && uNorm < 0.55;
        let col = isCutCore
          ? pal.strawberryFlesh(gx, gy, gz)
          : dy >= 2
            ? pal.strawberryGloss(gx, gy, gz)
            : pal.strawberryRuby(gx, gy, gz);

        if (!isLod1 && !isCutCore && dy >= 1 && hash2D(gx * 3, gz * 5, 31) > 0.85) {
          col = pal.berrySeed(gx, gy, gz);
        }
        g.set(gx, gy, gz, col, 1);
      }
    }
  }
}

/**
 * Stamps a plump glossy indigo blueberry.
 */
function stampBlueberry(g, cx, cy, cz, r, pal, isLod1) {
  const ir = Math.ceil(r) + 1;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = (dx * dx + dz * dz) / (r * r) + (dy * dy) / ((r * 0.88) * (r * 0.88));
        if (d2 > 1.0) continue;
        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gy < 12 || gy >= GRID_H) continue;
        let col = pal.blueberryIndigo(gx, gy, gz);
        if (dy > 0 && dx + dz >= 0) col = pal.blueberryBloom(gx, gy, gz);
        else if (dy < 0) col = pal.blueberryDeep(gx, gy, gz);
        g.set(gx, gy, gz, col, 1);
      }
    }
  }
  if (!isLod1) {
    g.set(Math.round(cx), Math.round(cy + r * 0.85), Math.round(cz), pal.blueberryDeep(cx, cy + 1, cz), 1);
  }
}

/**
 * Stamps a crimson raspberry drupelet dome.
 */
function stampRaspberry(g, cx, cy, cz, pal, isLod1) {
  g.ellipsoid(cx, cy + 0.6, cz, 1.75, 1.45, 1.75, pal.raspberryCrimson);
  g.ellipsoid(cx, cy + 1.4, cz, 1.35, 1.1, 1.35, pal.raspberryBright);
  if (!isLod1) {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const gx = Math.round(cx + Math.cos(a) * 1.4);
      const gz = Math.round(cz + Math.sin(a) * 1.4);
      g.set(gx, Math.round(cy + 1.1), gz, pal.raspberryBright(gx, cy + 1, gz));
    }
  }
  g.set(Math.round(cx), Math.round(cy + 2.2), Math.round(cz), pal.raspberryDeep(cx, cy + 2, cz));
}

/**
 * Drapes glistening translucent berry sugar glaze (`translucent_crystal`) over
 * the top pastry surface, berry shoulders, and delicate edge drips.
 */
function applyBerryGlaze(g, mx, mz, halfX, halfZ, pal, isLod1) {
  // Glossy translucent berry glaze pool coating the top pastry sheet (gy = 13..14)
  for (let dz = -halfZ + 1; dz <= halfZ - 1; dz += 1) {
    for (let dx = -halfX + 1; dx <= halfX - 1; dx += 1) {
      const gx = mx + dx;
      const gz = mz + dz;
      if ((Math.abs(dx) + Math.abs(dz)) % (isLod1 ? 3 : 2) === 0 && !g.isSolid(gx, 14, gz)) {
        g.set(gx, 14, gz, pal.glazeRuby(gx, 14, gz), 'translucent_crystal');
      }
    }
  }
  // Translucent ruby berry glaze drips cascading slightly down the pastry edges (gy = 10..13)
  const drips = [
    [mx - 5, mz + halfZ, 3],
    [mx + 2, mz + halfZ, 4],
    [mx - 2, mz - halfZ, 3],
    [mx + 5, mz - halfZ, 3],
    [mx - halfX, mz + 1, 3],
    [mx + halfX, mz - 2, 3],
  ];
  for (const [dx, dz, len] of drips) {
    for (let dy = 0; dy < len; dy += 1) {
      g.set(dx, 13 - dy, dz, dy === len - 1 ? pal.glazeBright(dx, 13 - dy, dz) : pal.glazeRuby(dx, 13 - dy, dz), 'translucent_crystal');
    }
  }
}

/**
 * Stamps fresh green mint leaves crowning the berry millefeuille.
 */
function buildMintGarnish(g, mx, mz, pal, isLod1) {
  const leaves = [
    { x0: mx - 1, z0: mz, angle: 0.4, len: 5.0 },
    { x0: mx + 1, z0: mz - 1, angle: 2.35, len: 4.8 },
    { x0: mx, z0: mz + 1, angle: 4.4, len: 4.6 },
  ];
  const steps = isLod1 ? 5 : 8;
  for (const leaf of leaves) {
    const ca = Math.cos(leaf.angle);
    const sa = Math.sin(leaf.angle);
    const nx = -sa;
    const nz = ca;
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const dist = t * leaf.len;
      const yc = 16.0 + Math.sin(t * Math.PI) * 2.4;
      const halfW = 1.65 * Math.sin(Math.pow(t, 0.75) * Math.PI);
      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
        if (Math.abs(w) > halfW + 0.15) continue;
        const gx = Math.round(leaf.x0 + ca * dist + nx * w);
        const gz = Math.round(leaf.z0 + sa * dist + nz * w);
        const gy = Math.round(yc + Math.abs(w) * 0.25);
        if (gy >= GRID_H) continue;
        const col = w === 0 ? pal.mintDark(gx, gy, gz) : t > 0.55 ? pal.mintBright(gx, gy, gz) : pal.mintMid(gx, gy, gz);
        g.set(gx, gy, gz, col);
      }
    }
  }
  strand(
    g,
    [
      [mx, 15, mz],
      [mx, 18, mz],
      [mx + 1, 20, mz + 1],
    ],
    pal.mintBright,
    0
  );
}

/**
 * Stamps a small forged silver dessert fork (`metallic_forged`) resting neatly
 * along the right side of the porcelain plate (x = 37..42, z = 14..38, gy = 3..4).
 */
function buildSilverDessertFork(g, pal, isLod1) {
  const fx = 39;
  // Tapered silver handle resting on the plate floor/rim (z = 24..38)
  for (let z = 24; z <= 38; z += 1) {
    const y = z >= 34 ? 4 : 3;
    g.set(fx, y, z, pal.silverPolished(fx, y, z), 'metallic_forged');
    if (z >= 33) {
      // Widened ornate silver handle finial
      g.set(fx - 1, y, z, pal.silverBright(fx - 1, y, z), 'metallic_forged');
      g.set(fx + 1, y, z, pal.silverBright(fx + 1, y, z), 'metallic_forged');
    }
  }
  // Fork shoulder & 3 crisp silver tines pointing toward -Z (z = 14..23)
  for (let dx = -1; dx <= 1; dx += 1) {
    g.set(fx + dx, 3, 23, pal.silverPolished(fx + dx, 3, 23), 'metallic_forged');
    g.set(fx + dx, 3, 22, pal.silverPolished(fx + dx, 3, 22), 'metallic_forged');
  }
  const tineOffsets = isLod1 ? [-1, 1] : [-1, 0, 1];
  for (const dx of tineOffsets) {
    for (let z = 15; z <= 21; z += 1) {
      const y = z <= 17 ? 4 : 3;
      g.set(fx + dx, y, z, pal.silverBright(fx + dx, y, z), 'metallic_forged');
    }
  }
}

/**
 * Dusts fine powdered sugar across the top puff pastry & berry shoulders (LOD0 only).
 */
function applyPowderedSugarDusting(g, mx, mz, halfX, halfZ, pal, isLod1) {
  if (isLod1) return;
  for (let dz = -halfZ; dz <= halfZ; dz += 1) {
    for (let dx = -halfX; dx <= halfX; dx += 1) {
      const gx = mx + dx;
      const gz = mz + dz;
      const h = hash2D(gx, gz, 109);
      if (h < 0.86) continue;
      for (let y = GRID_H - 2; y >= 12; y -= 1) {
        if (g.isSolid(gx, y, gz)) {
          if (y === 13 || (y >= 15 && y <= 18 && h > 0.91)) {
            g.set(gx, y, gz, pal.sugarDust(gx, y, gz));
          }
          break;
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    porcelain: paint('glaze', 0xf8f6f2),
    porcelainWarm: paint('glaze', 0xe8e2d8),
    porcelainRim: paint('glaze', 0xfffdf9),
    goldTrim: paint('metal', 0xdfb95a),
    silverPolished: paint('metal', 0xcbd5e1),
    silverBright: paint('metal', 0xe2e8f0),

    pastryGolden: paint('plaster', 0xd69640),
    pastryCaramel: paint('plaster', 0x9e581b),
    pastryFlake: paint('plaster', 0xebbc70),

    custardLight: paint('silk', 0xfcf2bd),
    custardRich: paint('silk', 0xf3dc88),
    vanillaBean: paint('ashlar', 0x453120),

    strawberryRuby: paint('glaze', 0xcc1d2a),
    strawberryGloss: paint('glaze', 0xf24b57),
    strawberryFlesh: paint('plaster', 0xfce0e2),
    berrySeed: paint('plaster', 0xf2cc55),

    blueberryIndigo: paint('glaze', 0x263569),
    blueberryDeep: paint('glaze', 0x182145),
    blueberryBloom: paint('glaze', 0x5d76b3),

    raspberryCrimson: paint('fur', 0xb81a49),
    raspberryBright: paint('fur', 0xdc3264),
    raspberryDeep: paint('fur', 0x7c0e2f),

    glazeRuby: paint('glaze', 0xe11d48),
    glazeBright: paint('glaze', 0xfb7185),

    mintDark: paint('silk', 0x1e6634),
    mintMid: paint('silk', 0x33964d),
    mintBright: paint('silk', 0x64c970),

    sugarDust: paint('plaster', 0xfaf8f5),
  };

  // Millefeuille centerpiece positioned slightly left of plate center so silver fork fits cleanly on right
  const mx = CX - 3;
  const mz = CZ;
  const halfX = 9;
  const halfZ = 12;

  // 1. Gold-rimmed white porcelain dessert plate strictly grounded at gy = 0
  buildPorcelainPlate(g, pal, isLod1);

  // 2. Three crisp caramelized puff-pastry tiers alternating with two piped vanilla custard cream layers
  stampPastryLayer(g, mx, mz, 3, 5, halfX, halfZ, pal, isLod1);
  stampCustardLayer(g, mx, mz, 6, 7, halfX - 1, halfZ - 1, pal, isLod1);
  stampPastryLayer(g, mx, mz, 8, 9, halfX, halfZ, pal, isLod1);
  stampCustardLayer(g, mx, mz, 10, 11, halfX - 1, halfZ - 1, pal, isLod1);
  stampPastryLayer(g, mx, mz, 12, 13, halfX, halfZ, pal, isLod1);

  // 3. Abundant top berry medley: halved strawberries, indigo blueberries, and crimson raspberries
  stampHalvedStrawberry(g, mx - 4, 14, mz - 6, -0.5, pal, isLod1);
  stampHalvedStrawberry(g, mx + 4, 14, mz - 5, 0.7, pal, isLod1);
  stampHalvedStrawberry(g, mx - 4, 14, mz + 6, 2.5, pal, isLod1);
  stampHalvedStrawberry(g, mx + 4, 14, mz + 5, -2.4, pal, isLod1);

  stampRaspberry(g, mx, 14, mz - 8, pal, isLod1);
  stampRaspberry(g, mx, 14, mz + 8, pal, isLod1);
  stampRaspberry(g, mx - 5, 14, mz, pal, isLod1);
  stampRaspberry(g, mx + 5, 14, mz, pal, isLod1);

  const blueberries = [
    [mx - 2, mz - 3, 1.55],
    [mx + 3, mz - 2, 1.45],
    [mx - 2, mz + 3, 1.55],
    [mx + 2, mz + 3, 1.45],
    [mx + 6, mz - 8, 1.35],
    [mx - 6, mz + 8, 1.35],
  ];
  for (const [bx, bz, br] of blueberries) {
    stampBlueberry(g, bx, 14.6, bz, br, pal, isLod1);
  }

  // 4. Translucent glossy berry sugar glaze pooling & dripping over the millefeuille (`translucent_crystal`)
  applyBerryGlaze(g, mx, mz, halfX, halfZ, pal, isLod1);

  // 5. Fresh green mint leaf garnish & sifted powdered sugar dusting (LOD0)
  buildMintGarnish(g, mx, mz, pal, isLod1);
  applyPowderedSugarDusting(g, mx, mz, halfX, halfZ, pal, isLod1);

  // 6. Small forged silver dessert fork resting along the right rim of the plate (`metallic_forged`)
  buildSilverDessertFork(g, pal, isLod1);

  const resolvedCtx = isLod1 ? { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 1, lod: ctx?.lod ?? ctx?.lodLevel ?? 1 } : ctx;
  const handle = finish(id || ASSET_ID, g, resolvedCtx, {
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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.156 }),
  max: Object.freeze({ x: 0.156, y: 0.132, z: 0.156 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '莓果千层酥挞',
  nameEn: 'Berry Millefeuille Tart',
  lore: '白瓷描金甜品碟中立放三层酥脆焦糖千层酥皮夹淡黄香草卡仕达奶油，顶层铺满蓝莓、树莓与切半草莓，淋覆晶亮莓果糖釉并撒微细糖粉与绿叶装饰，盘侧配小银叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'pastry', 'millefeuille', 'dessert', 'plate', 'small_prop']),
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
