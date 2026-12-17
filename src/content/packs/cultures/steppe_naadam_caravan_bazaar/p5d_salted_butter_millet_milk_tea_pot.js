/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p5d_salted_butter_millet_milk_tea_pot.js
 * Session 5 Phase 5 (Wave P5F09 / Seat neon02) standalone Culinary V3.2 module:
 * `c4_sk_dish_salted_butter_millet_milk_tea_pot` (pack_c4_culture_steppe_naadam_caravan_bazaar).
 *
 * Sculpted Tall-Necked Brass Ewer & Roasted-Millet Salted Butter Milk Tea
 * (`高颈黄铜执壶炒米咸酥油奶茶` / `Tall-Necked Brass Ewer Roasted-Millet Salted Butter Milk Tea`):
 * - Dark-birch caravan serving tray with inlaid silver-brass border trim grounded
 *   strictly flush at y = 0 (`matte_voxel`, `metallic_forged`).
 * - Hammered octagonal tall-necked brass ewer (dombo) with chased silver collar
 *   bands, front turquoise cabochon medallion, sweeping S-curve pouring spout,
 *   high-arched handle, and hinged domed lid with lotus-bud finial
 *   (`metallic_forged`, `glazed_ceramic`).
 * - Silver-rimmed carved birchwood tea bowl brimming with rich salted butter milk
 *   tea (`glazed_ceramic`), glistening melted butter droplets (`translucent_crystal`),
 *   floating toasted golden millet grains (`matte_voxel`), and a rising steam wisp.
 * - Accompanied by a small silver-rimmed side dish heaped with roasted millet and
 *   a miniature hammered brass scoop.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_sk_dish_salted_butter_millet_milk_tea_pot';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_steppe_naadam_caravan_bazaar';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 46;
const GRID_D = 44;

const POT_X = 22;
const POT_Z = 22;
const BOWL_X = 46;
const BOWL_Z = 18;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '高颈黄铜执壶炒米咸酥油奶茶',
  nameEn: 'Tall-Necked Brass Ewer Roasted-Millet Salted Butter Milk Tea',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 2, style: 'steppe_brass_ewer_tea_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['brass_ewer', 'milk_tea', 'roasted_millet', 'birch_bowl', 'steppe', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.26, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.26, 0.20]),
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
 * Blended octagonal distance metric for crisp eight-faceted hammered brass ewer.
 */
function octRadius(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const oct = Math.max(ax, az, (ax + az) * 0.70710678);
  const euc = Math.hypot(dx, dz);
  return oct * 0.84 + euc * 0.16;
}

/**
 * Stamps the steppe dark-birch caravan serving tray grounded flush at gy = 0,
 * accented with inlaid chased-silver border strips and brass corner studs.
 */
function buildSteppeBirchTray(g, pal) {
  const minX = 5;
  const maxX = 58;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 5 && z < minZ + 5 ? Math.hypot(minX + 5 - x, minZ + 5 - z) : 0) ||
          (x > maxX - 5 && z < minZ + 5 ? Math.hypot(x - (maxX - 5), minZ + 5 - z) : 0) ||
          (x < minX + 5 && z > maxZ - 5 ? Math.hypot(minX + 5 - x, z - (maxZ - 5)) : 0) ||
          (x > maxX - 5 && z > maxZ - 5 ? Math.hypot(x - (maxX - 5), z - (maxZ - 5)) : 0);
        if (cornerDist > 5.2 - inset * 0.5) continue;

        const isCornerStud =
          y === 2 &&
          ((x === minX + 3 || x === maxX - 3) && (z === minZ + 3 || z === maxZ - 3));
        if (isCornerStud) {
          setSafe(g, x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
          continue;
        }

        const isSilverInlay =
          y === 2 &&
          (((x === minX + 1 || x === maxX - 1) && z >= minZ + 4 && z <= maxZ - 4) ||
           ((z === minZ + 1 || z === maxZ - 1) && x >= minX + 4 && x <= maxX - 4));
        if (isSilverInlay) {
          setSafe(g, x, y, z, pal.silverEdge(x, y, z), 'metallic_forged');
          continue;
        }

        const isBorder = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 4.2;
        const col = y === 0 || isBorder
          ? pal.trayDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.62 ? pal.trayWarm(x, y, z) : pal.trayBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Outer radius profile of the tall-necked octagonal brass ewer (gy = 3..35).
 */
function ewerRadiusAt(y) {
  if (y === 3) return 7.6;
  if (y === 4) return 6.8;
  if (y === 5) return 6.0;
  if (y <= 15) {
    const t = (y - 5) / 10;
    return 6.0 + Math.sin(t * Math.PI * 0.58) * 3.2; // broad octagonal belly ~9.2
  }
  if (y <= 24) {
    const t = (y - 15) / 9;
    return 9.2 - t * 5.1; // graceful taper to slender neck ~4.1
  }
  if (y <= 32) {
    return 4.1 + ((y - 24) / 8) * 0.35; // tall slender neck
  }
  return 4.6 + (y - 32) * 0.45; // flared rim lip (y = 33..35)
}

/**
 * Sculpts the tall-necked hammered octagonal brass ewer (dombo), chased silver
 * bands, turquoise belly cabochon, sweeping S-spout, scroll handle & domed lid.
 */
function buildBrassEwer(g, pal) {
  // 1. Octagonal brass body & chased silver bands (gy = 3..35)
  for (let y = 3; y <= 35; y += 1) {
    const rBase = ewerRadiusAt(y);
    const isSilverBand = y === 5 || y === 15 || y === 24 || y === 33;
    const rOut = isSilverBand ? rBase + 0.45 : rBase;
    const rIn = y <= 5 ? -1 : Math.max(0, rBase - 1.5);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = octRadius(dx, dz);
        if (r > rOut) continue;
        const x = POT_X + dx;
        const z = POT_Z + dz;

        if (r >= rIn) {
          const ang = Math.atan2(dz, dx);
          const isFacetRidge = Math.abs(Math.sin(ang * 4)) < 0.14 && r >= rOut - 0.85;
          let col;
          if (isSilverBand) {
            col = isFacetRidge ? pal.silverBright(x, y, z) : pal.silverEdge(x, y, z);
          } else if (isFacetRidge || y === 35) {
            col = pal.brassBright(x, y, z);
          } else if (y <= 4 || y === 23) {
            col = pal.brassDark(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.68 ? pal.brassBright(x, y, z) : pal.brassBase(x, y, z);
          }
          setSafe(g, x, y, z, col, 'metallic_forged');
        } else if (y <= 30) {
          setSafe(g, x, y, z, pal.teaDeep(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Front steppe turquoise cabochon medallion set in chased silver bezel (+Z belly, gy = 12..17)
  const medZ = POT_Z + Math.round(ewerRadiusAt(14)) + 1;
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 2.3) continue;
      const x = POT_X + dx;
      const y = 14 + dy;
      if (d <= 1.25) {
        setSafe(g, x, y, medZ, pal.turquoiseCab(x, y, medZ), 'glazed_ceramic');
      } else {
        setSafe(g, x, y, medZ, pal.silverBright(x, y, medZ), 'metallic_forged');
      }
    }
  }

  // 2. High-sweeping S-curve pouring spout on -X side (gy = 12..35)
  for (let s = 0; s <= 26; s += 1) {
    const t = s / 26;
    const sx = Math.round(POT_X - 8.2 - Math.sin(t * Math.PI * 0.72) * 6.4 - t * 2.0);
    const sy = Math.round(12 + t * 23);
    const rSpout = t < 0.25 ? 1.8 : (t < 0.8 ? 1.35 : 1.05);
    const span = Math.ceil(rSpout);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rSpout) continue;
        const x = sx + dx;
        const z = POT_Z + dz;
        const col = (s >= 24 || s === 12) ? pal.silverBright(x, sy, z) : (dz === 0 ? pal.brassBright(x, sy, z) : pal.brassBase(x, sy, z));
        setSafe(g, x, sy, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Tall arched brass scroll handle on +X side (gy = 10..34)
  for (let y = 10; y <= 34; y += 1) {
    const t = (y - 10) / 24;
    const rWall = ewerRadiusAt(y);
    const archOut = Math.sin(t * Math.PI) * 5.8 + Math.sin(t * Math.PI * 2) * 0.8;
    const hx = Math.round(POT_X + rWall + archOut);
    const startX = (y <= 12 || y >= 32) ? Math.round(POT_X + rWall - 0.5) : hx - 1;
    for (let x = startX; x <= hx; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = POT_Z + dz;
        const isTrim = y === 11 || y === 33;
        const col = isTrim
          ? pal.silverBright(x, y, z)
          : (dz === 0 ? pal.brassBright(x, y, z) : pal.brassDark(x, y, z));
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 4. Hinged domed octagonal brass lid & lotus-bud finial (gy = 36..43)
  for (let y = 36; y <= 40; y += 1) {
    const rLid = y === 36 ? 5.8 : (y === 37 ? 5.0 : (y === 38 ? 3.9 : (y === 39 ? 2.6 : 1.4)));
    const span = Math.ceil(rLid) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (octRadius(dx, dz) > rLid) continue;
        const x = POT_X + dx;
        const z = POT_Z + dz;
        const col = y === 36
          ? pal.silverEdge(x, y, z)
          : (y >= 39 ? pal.brassBright(x, y, z) : pal.brassBase(x, y, z));
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Turned lotus-bud brass finial knob (gy = 41..43)
  for (let y = 41; y <= 43; y += 1) {
    const rFin = y === 42 ? 1.4 : 0.8;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rFin) continue;
        setSafe(g, POT_X + dx, y, POT_Z + dz, y === 43 ? pal.silverBright(POT_X + dx, y, POT_Z + dz) : pal.brassBright(POT_X + dx, y, POT_Z + dz), 'metallic_forged');
      }
    }
  }
  // Hinged lid knuckle on +X rim (gy = 34..37)
  for (let y = 34; y <= 37; y += 1) {
    setSafe(g, POT_X + 6, y, POT_Z, pal.silverBright(POT_X + 6, y, POT_Z), 'metallic_forged');
    setSafe(g, POT_X + 7, y, POT_Z, pal.brassDark(POT_X + 7, y, POT_Z), 'metallic_forged');
  }
}

/**
 * Sculpts the silver-rimmed carved birchwood tea bowl brimming with salted
 * butter milk tea, floating toasted millet grains, melted butter droplets & steam.
 */
function buildBirchwoodTeaBowl(g, pal) {
  const teaTopY = 12;

  for (let y = 3; y <= 14; y += 1) {
    const t = (y - 3) / 11;
    const rOut = y <= 4 ? 5.6 : 6.0 + Math.sin(t * Math.PI * 0.55) * 3.4; // flares to ~9.4
    const rIn = y <= 4 ? -1 : rOut - 1.5;
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = BOWL_X + dx;
        const z = BOWL_Z + dz;

        if (r >= rIn) {
          if (y === 3 || y === 14 || (y === 13 && r >= rOut - 0.85)) {
            // Chased silver foot ring & hammered silver drinking rim
            const col = y === 14 ? pal.silverBright(x, y, z) : pal.silverEdge(x, y, z);
            setSafe(g, x, y, z, col, 'metallic_forged');
          } else {
            // Warm knotted golden birchwood bowl body
            const grain = hash3(x, y >> 1, z);
            const col = grain > 0.72
              ? pal.birchKnot(x, y, z)
              : (grain < 0.32 ? pal.birchLight(x, y, z) : pal.birchBase(x, y, z));
            setSafe(g, x, y, z, col, 'matte_voxel');
          }
        } else if (y <= teaTopY) {
          if (y === teaTopY) {
            const h = hash3(x, y, z);
            if (h > 0.78 && r < rIn - 0.8) {
              // Floating golden roasted millet grains (chao mi)
              setSafe(g, x, y, z, h > 0.9 ? pal.milletBright(x, y, z) : pal.milletToast(x, y, z), 'matte_voxel');
            } else if (h < 0.16 && r < rIn - 1.0) {
              // Glistening melted golden yak-butter oil eye
              setSafe(g, x, y, z, pal.butterGlow(x, y, z), 'translucent_crystal');
            } else {
              // Rich creamy salted brick-tea milk tea
              const col = h > 0.5 ? pal.teaCream(x, y, z) : pal.teaOchre(x, y, z);
              setSafe(g, x, y, z, col, 'glazed_ceramic');
            }
          } else {
            setSafe(g, x, y, z, pal.teaDeep(x, y, z), 'glazed_ceramic');
          }
        }
      }
    }
  }

  // Rising warm translucent steam curl above the hot salted milk tea bowl (gy = 15..21)
  const steamPts = [
    [0, 15, 0], [1, 16, 0], [1, 17, -1], [0, 18, -1], [-1, 19, 0], [-1, 20, 1], [0, 21, 1],
    [-2, 16, 1], [-2, 17, 1], [-1, 18, 0],
  ];
  for (const [dx, y, dz] of steamPts) {
    setSafe(g, BOWL_X + dx, y, BOWL_Z + dz, pal.steamWisp(BOWL_X + dx, y, BOWL_Z + dz), 'translucent_crystal');
  }
}

/**
 * Sculpts the small silver-rimmed birchwood side dish heaped with toasted golden
 * millet grains, a pat of pale steppe butter, and a miniature hammered brass scoop.
 */
function buildRoastedMilletDish(g, pal) {
  const mx = 46;
  const mz = 31;

  // 1. Small silver-rimmed birchwood side dish (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rOut = y === 3 ? 4.4 : (y === 4 ? 5.0 : 5.4);
    const rIn = y === 3 ? -1 : rOut - 1.25;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = mx + dx;
        const z = mz + dz;
        if (y === 5) {
          setSafe(g, x, y, z, pal.silverBright(x, y, z), 'metallic_forged');
        } else {
          setSafe(g, x, y, z, pal.birchBase(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 2. Mound of toasted golden millet grains & small pat of yak butter (gy = 4..7)
  for (let y = 4; y <= 7; y += 1) {
    const rMax = y <= 5 ? 3.9 : (y === 6 ? 3.0 : 1.7);
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > rMax) continue;
        const x = mx + dx;
        const z = mz + dz;
        const isButterPat = dx >= 1 && dz <= 0 && y >= 5 && y <= 6;
        if (isButterPat) {
          setSafe(g, x, y, z, pal.butterPat(x, y, z), 'matte_voxel');
        } else {
          const h = hash3(x, y, z);
          const col = h > 0.6 ? pal.milletBright(x, y, z) : (h < 0.28 ? pal.milletDark(x, y, z) : pal.milletToast(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 3. Miniature hammered brass millet scoop tucked into dish rim (gy = 5..8)
  for (let s = 0; s <= 6; s += 1) {
    const sx = mx - 2 - Math.round(s * 0.7);
    const sy = 5 + Math.round(s * 0.45);
    const sz = mz + 1 + Math.round(s * 0.35);
    setSafe(g, sx, sy, sz, pal.brassBright(sx, sy, sz), 'metallic_forged');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    trayBase: paint('timber', 0x5c3a22),
    trayWarm: paint('timber', 0x754c2e),
    trayDark: paint('timber', 0x382112),

    brassBase: paint('metal', 0xc49331),
    brassBright: paint('metal', 0xe8bc54),
    brassDark: paint('metal', 0x825e18),

    silverBright: paint('metal', 0xd6dce3),
    silverEdge: paint('metal', 0x9aa4b0),
    turquoiseCab: paint('glaze', 0x2ca8a0),

    birchBase: paint('timber', 0x9e6a3b),
    birchLight: paint('timber', 0xc28a53),
    birchKnot: paint('timber', 0x694220),

    teaCream: paint('glaze', 0xd9b382),
    teaOchre: paint('glaze', 0xbf8f54),
    teaDeep: paint('glaze', 0x8a5b2b),

    milletBright: paint('plaster', 0xf0c14b),
    milletToast: paint('timber', 0xc98b2e),
    milletDark: paint('timber', 0x875617),
    butterPat: paint('plaster', 0xf7e396),
    butterGlow: paint('glaze', 0xffd23d),
    steamWisp: paint('glaze', 0xedf4f7),
  };

  // 1. Dark-birch caravan serving tray grounded flush at gy = 0
  buildSteppeBirchTray(g, pal);

  // 2. Tall-necked hammered octagonal brass ewer (dombo) with spout, handle & domed lid
  buildBrassEwer(g, pal);

  // 3. Silver-rimmed birchwood tea bowl with salted butter milk tea & roasted millet
  buildBirchwoodTeaBowl(g, pal);

  // 4. Small roasted millet & steppe butter side dish with brass scoop
  buildRoastedMilletDish(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.162, y: 0.264, z: 0.096 }),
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
  name: '高颈黄铜执壶炒米咸酥油奶茶',
  nameEn: 'Tall-Necked Brass Ewer Roasted-Millet Salted Butter Milk Tea',
  lore: '锤揲八角高颈黄铜执壶配银箍与绿松石徽饰、S形弯流壶嘴与圆顶盖，旁佐镶银桦木茶碗盛满热气蒸腾的咸酥油奶茶、漂浮金黄炒糜子米与小碟酥油炒米。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'brass_ewer', 'milk_tea', 'roasted_millet', 'steppe']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'matte_voxel', 'glazed_ceramic', 'translucent_crystal']),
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
