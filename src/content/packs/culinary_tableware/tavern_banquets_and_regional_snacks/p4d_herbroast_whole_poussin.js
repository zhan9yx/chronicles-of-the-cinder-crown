/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_herbroast_whole_poussin.js
 * Session 5 Phase 4 (Wave P4F14 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_herbroast_whole_poussin` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Herbroast Whole Poussin (`香草烤整只童子鸡` / `Herbroast Whole Poussin`):
 * - Warm-white oval glazed ceramic roasting platter grounded flush at y = 0
 *   across both LOD0 and LOD1 (`glazed_ceramic`), holding a golden herb-infused
 *   pan jus shimmer (`translucent_crystal`).
 * - Whole roasted poussin centered on the platter with amber-brown crispy skin,
 *   translucent honey-butter roast glaze highlights (`translucent_crystal`),
 *   tucked wings, plump drumsticks with exposed bone tips, and a cavity stuffed
 *   with bright lemon wedges and fresh rosemary sprigs.
 * - Surrounded by roasted baby potatoes, caramelized garlic heads, and blistered
 *   red and yellow cherry tomatoes, paired alongside a forged steel carving knife
 *   and two-prong carving fork (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_herbroast_whole_poussin';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 22;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '香草烤整只童子鸡',
  nameEn: 'Herbroast Whole Poussin',
  category: 'small_prop',
  subCategory: 'culinary_roast',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 2, style: 'roasting_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast', 'poultry', 'platter', 'banquet', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.13, 0.29]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.13, 0.29]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the oval warm-white glazed ceramic roasting platter grounded strictly
 * flat at gy = 0 with a shallow flared rim, side ear handles, and shimmering
 * golden roast pan jus inside the well.
 */
function buildOvalRoastingPlatter(g, pal, isLod1) {
  const cx = 31;
  const cz = 21;

  for (let z = 3; z <= 39; z += 1) {
    for (let x = 4; x <= 58; x += 1) {
      const nx = (x - cx) / 24.5;
      const nz = (z - cz) / 16.0;
      const e = Math.hypot(nx, nz);

      // Foot ring & base grounded flush at gy = 0
      if (e <= 0.78) {
        g.set(x, 0, z, pal.ceramicFoot(x, 0, z), 'glazed_ceramic');
      }
      // Solid platter floor at gy = 1
      if (e <= 0.88) {
        g.set(x, 1, z, pal.ceramicMain(x, 1, z), 'glazed_ceramic');
      }
      // Rising curved rim at gy = 2..3
      if (e >= 0.76 && e <= 0.96) {
        g.set(x, 2, z, pal.ceramicMain(x, 2, z), 'glazed_ceramic');
      }
      if (e >= 0.85 && e <= 1.02) {
        const rimCol = e >= 0.97 ? pal.ceramicRim(x, 3, z) : pal.ceramicMain(x, 3, z);
        g.set(x, 3, z, rimCol, 'glazed_ceramic');
      }
      if (!isLod1 && e >= 0.95 && e <= 1.03) {
        g.set(x, 4, z, pal.ceramicRim(x, 4, z), 'glazed_ceramic');
      }
      // Shallow golden herb-infused pan jus pooling inside the platter well (gy = 2)
      if (e <= 0.75) {
        const isJus = ((x * 3 + z * 5) & 7) !== 0;
        if (isJus) {
          g.set(x, 2, z, pal.roastJus(x, 2, z), 'translucent_crystal');
        } else {
          g.set(x, 2, z, pal.ceramicInner(x, 2, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Sculpted side ear handles at -X and +X (gy = 3..4)
  for (const side of [-1, 1]) {
    const hxStart = side < 0 ? 4 : 56;
    const hxEnd = side < 0 ? 6 : 58;
    for (let z = 18; z <= 24; z += 1) {
      for (let x = hxStart; x <= hxEnd; x += 1) {
        if ((z === 18 || z === 24) && (x === 4 || x === 58)) continue;
        g.set(x, 3, z, pal.ceramicRim(x, 3, z), 'glazed_ceramic');
        g.set(x, 4, z, pal.ceramicRim(x, 4, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the whole herb-roasted poussin centered on the platter with crisp
 * amber skin, glossy translucent roast glaze highlights, tucked wings, plump
 * drumsticks with exposed bone tips, and lemon-rosemary cavity stuffing.
 */
function buildWholePoussin(g, pal, isLod1) {
  const cx = 31;
  const cz = 21;

  // 1. Plump roasted body & twin breast contour (x = 19..42, z = 14..28, gy = 3..15)
  for (let y = 3; y <= 15; y += 1) {
    for (let z = 13; z <= 29; z += 1) {
      for (let x = 18; x <= 43; x += 1) {
        const nx = (x - cx) / 11.6;
        const nz = (z - cz) / 7.2;
        const ny = (y - 7.8) / 6.6;
        // Subtle keel ridge along breast top and taper toward neck (-X)
        const neckTaper = x < cx ? 1 + (cx - x) * 0.025 : 1;
        const breastLift = y > 9 ? -0.14 * Math.exp(-Math.pow((z - cz) / 3.2, 2)) : 0;
        const d2 = nx * nx * neckTaper + nz * nz + (ny + breastLift) * (ny + breastLift);
        if (d2 > 1.0) continue;

        // Carve open stuffing cavity at the +X rear end
        if (x >= 40 && Math.hypot(z - cz, y - 7.5) <= 3.1) continue;

        const isTopRidge = d2 >= 0.72 && y >= 11;
        const isGlazeSheen = isTopRidge && ((x * 7 + z * 11 + y * 5) % 3 === 0);
        const isCrispChar = d2 >= 0.84 && y >= 12 && ((x + z) % 5 === 0);

        if (isGlazeSheen) {
          g.set(x, y, z, pal.glazeHoney(x, y, z), 'translucent_crystal');
        } else if (isCrispChar) {
          g.set(x, y, z, pal.skinChar(x, y, z), 'matte_organic');
        } else if (y >= 10) {
          g.set(x, y, z, pal.skinAmber(x, y, z), 'matte_organic');
        } else {
          g.set(x, y, z, pal.skinRoast(x, y, z), 'matte_organic');
        }
      }
    }
  }

  // 2. Folded wings tucked snugly along both flanks (-Z and +Z)
  for (const side of [-1, 1]) {
    const wz = cz + side * 7;
    for (let y = 5; y <= 10; y += 1) {
      for (let x = 23; x <= 33; x += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const nx = (x - 28) / 5.2;
          const ny = (y - 7.5) / 2.6;
          if (nx * nx + ny * ny + dz * dz * 0.45 > 1.0) continue;
          const gz = wz + dz;
          const isGlaze = y >= 9 && (x + gz) % 3 === 0;
          g.set(
            x,
            y,
            gz,
            isGlaze ? pal.glazeHoney(x, y, gz) : pal.skinAmber(x, y, gz),
            isGlaze ? 'translucent_crystal' : 'matte_organic',
          );
        }
      }
    }
  }

  // 3. Plump thighs & drumsticks sweeping toward +X with exposed bone tips
  for (const side of [-1, 1]) {
    // Thigh & drumstick meat
    for (let t = 0; t <= 10; t += 1) {
      const f = t / 10;
      const gx = Math.round(31 + f * 9);
      const gz = Math.round(cz + side * (7.2 - f * 2.8));
      const gy = Math.round(6.5 + f * 4.2);
      const rad = f < 0.55 ? 2.5 : (2.2 - (f - 0.55) * 2.4);
      const rInt = Math.ceil(rad);
      for (let dy = -rInt; dy <= rInt; dy += 1) {
        for (let dz = -rInt; dz <= rInt; dz += 1) {
          for (let dx = -rInt; dx <= rInt; dx += 1) {
            if (Math.hypot(dx, dy, dz) > rad) continue;
            const px = gx + dx;
            const py = gy + dy;
            const pz = gz + dz;
            const isGlaze = dy > 0 && (px + pz) % 3 === 0;
            g.set(
              px,
              py,
              pz,
              isGlaze ? pal.glazeHoney(px, py, pz) : pal.skinCrisp(px, py, pz),
              isGlaze ? 'translucent_crystal' : 'matte_organic',
            );
          }
        }
      }
    }

    // Exposed pale bone tip protruding from drumstick end
    const bx = 41;
    const bz = cz + side * 4;
    g.set(bx, 10, bz, pal.boneTip(bx, 10, bz), 'bone_ivory');
    g.set(bx + 1, 11, bz, pal.boneTip(bx + 1, 11, bz), 'bone_ivory');
    if (!isLod1) {
      g.set(bx + 1, 10, bz, pal.boneTip(bx + 1, 10, bz), 'bone_ivory');
    }
  }

  // 4. Butcher's twine truss tying the ankles together
  for (let z = cz - 3; z <= cz + 3; z += 1) {
    g.set(40, 10, z, pal.twine(40, 10, z), 'fiber_twine');
  }

  // 5. Cavity stuffing: bright lemon wedge & aromatic rosemary sprigs at +X
  for (let y = 5; y <= 9; y += 1) {
    for (let z = cz - 2; z <= cz + 2; z += 1) {
      for (let x = 40; x <= 44; x += 1) {
        const d = Math.hypot((x - 41.5) / 2.6, (y - 7) / 2.2, (z - cz) / 2.4);
        if (d > 1.0) continue;
        const isRind = x >= 43 || y === 5 || Math.abs(z - cz) === 2;
        if (isRind) {
          g.set(x, y, z, pal.lemonRind(x, y, z), 'matte_organic');
        } else {
          g.set(x, y, z, pal.lemonPulp(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // Rosemary sprigs tucked into the cavity and draped across the golden breast
  const rosemaryStems = [
    { x0: 41, y0: 8, z0: cz - 1, dx: 1, dy: 0.4, dz: -0.6, len: 6 },
    { x0: 41, y0: 7, z0: cz + 1, dx: 1, dy: 0.3, dz: 0.5, len: 6 },
    { x0: 25, y0: 15, z0: cz - 1, dx: 1, dy: 0, dz: 0.35, len: 10 },
  ];
  for (const s of rosemaryStems) {
    for (let i = 0; i <= s.len; i += 1) {
      const px = Math.round(s.x0 + s.dx * i);
      const py = Math.round(s.y0 + s.dy * i);
      const pz = Math.round(s.z0 + s.dz * i);
      g.set(px, py, pz, pal.herbStem(px, py, pz), 'foliage_herb');
      if (!isLod1 && i > 0) {
        g.set(px, py, pz - 1, pal.rosemaryLeaf(px, py, pz - 1), 'foliage_herb');
        g.set(px, py, pz + 1, pal.rosemaryLeaf(px, py, pz + 1), 'foliage_herb');
        if (i % 2 === 0) {
          g.set(px, py + 1, pz, pal.rosemaryBright(px, py + 1, pz), 'foliage_herb');
        }
      }
    }
  }
}

/**
 * Stamps roasted baby potatoes, caramelized garlic heads, and blistered red
 * and yellow cherry tomatoes nesting around the poussin inside the platter.
 */
function buildRoastedGarnishes(g, pal, isLod1) {
  // 1. Roasted baby potatoes (golden skin, creamy cut tops, herb flecks)
  const potatoes = [
    { x: 14, z: 16, r: 2.6 },
    { x: 17, z: 27, r: 2.5 },
    { x: 24, z: 10, r: 2.4 },
    { x: 37, z: 10, r: 2.5 },
    { x: 47, z: 15, r: 2.6 },
    { x: 46, z: 27, r: 2.5 },
    { x: 26, z: 32, r: 2.4 },
  ];
  for (const p of potatoes) {
    const rInt = Math.ceil(p.r);
    for (let y = 3; y <= 6; y += 1) {
      for (let dz = -rInt; dz <= rInt; dz += 1) {
        for (let dx = -rInt; dx <= rInt; dx += 1) {
          const d = Math.hypot(dx / p.r, dz / p.r, (y - 4.3) / 1.9);
          if (d > 1.0) continue;
          const gx = p.x + dx;
          const gz = p.z + dz;
          const isCutFace = y === 6 && Math.hypot(dx, dz) <= 1.3;
          const isHerbFleck = !isLod1 && isCutFace && (gx + gz) % 3 === 0;
          const col = isHerbFleck
            ? pal.rosemaryLeaf(gx, y, gz)
            : (isCutFace ? pal.potatoCream(gx, y, gz) : pal.potatoSkin(gx, y, gz));
          g.set(gx, y, gz, col, 'matte_organic');
        }
      }
    }
  }

  // 2. Halved caramelized roasted garlic heads (papery husk + amber clove tops)
  const garlics = [
    { x: 15, z: 22 },
    { x: 32, z: 33 },
    { x: 49, z: 21 },
  ];
  for (const b of garlics) {
    for (let y = 3; y <= 6; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > (y === 6 ? 1.8 : 2.3)) continue;
          const gx = b.x + dx;
          const gz = b.z + dz;
          if (y >= 5 && d <= 1.5) {
            const isGlaze = y === 6 && (dx + dz) % 2 === 0;
            g.set(
              gx,
              y,
              gz,
              isGlaze ? pal.garlicGlaze(gx, y, gz) : pal.garlicClove(gx, y, gz),
              isGlaze ? 'translucent_crystal' : 'matte_organic',
            );
          } else {
            g.set(gx, y, gz, pal.garlicHusk(gx, y, gz), 'matte_organic');
          }
        }
      }
    }
  }

  // 3. Blistered ruby-red and sunny-yellow cherry tomatoes (`translucent_crystal` sheen)
  const tomatoes = [
    { x: 19, z: 12, yellow: false },
    { x: 31, z: 9, yellow: true },
    { x: 43, z: 11, yellow: false },
    { x: 49, z: 25, yellow: true },
    { x: 39, z: 32, yellow: false },
    { x: 21, z: 31, yellow: true },
    { x: 12, z: 19, yellow: false },
  ];
  for (const t of tomatoes) {
    for (let y = 3; y <= 5; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && y !== 4) continue;
          const gx = t.x + dx;
          const gz = t.z + dz;
          const col = t.yellow ? pal.tomatoYellow(gx, y, gz) : pal.tomatoRed(gx, y, gz);
          g.set(gx, y, gz, col, 'translucent_crystal');
        }
      }
    }
    if (!isLod1) {
      g.set(t.x, 6, t.z, pal.herbStem(t.x, 6, t.z), 'foliage_herb');
    }
  }
}

/**
 * Sculpts the paired forged steel carving knife and two-prong carving fork
 * resting flush at gy = 0..1 alongside the front edge of the platter.
 */
function buildCarvingCutlery(g, pal, isLod1) {
  // 1. Carving knife (z = 41..42, x = 9..53, grounded at gy = 0)
  for (let x = 9; x <= 23; x += 1) {
    for (let z = 41; z <= 42; z += 1) {
      const isRivet = !isLod1 && (x === 12 || x === 16 || x === 20) && z === 41;
      g.set(x, 0, z, pal.handleWalnut(x, 0, z), 'timber_walnut');
      g.set(
        x,
        1,
        z,
        isRivet ? pal.steelBright(x, 1, z) : pal.handleWalnut(x, 1, z),
        isRivet ? 'metallic_forged' : 'timber_walnut',
      );
    }
  }
  // Forged steel bolster (x = 24..25)
  for (let x = 24; x <= 25; x += 1) {
    for (let z = 41; z <= 42; z += 1) {
      g.set(x, 0, z, pal.steelDark(x, 0, z), 'metallic_forged');
      g.set(x, 1, z, pal.steelBright(x, 1, z), 'metallic_forged');
    }
  }
  // Long slender carving blade tapering cleanly to point (x = 26..53)
  for (let x = 26; x <= 53; x += 1) {
    const zMax = x >= 49 ? 41 : 42;
    for (let z = 41; z <= zMax; z += 1) {
      g.set(x, 0, z, z === zMax ? pal.steelBright(x, 0, z) : pal.steelMid(x, 0, z), 'metallic_forged');
    }
  }

  // 2. Two-prong carving fork (z = 45..46, x = 11..51, grounded at gy = 0)
  for (let x = 11; x <= 24; x += 1) {
    for (let z = 45; z <= 46; z += 1) {
      const isRivet = !isLod1 && (x === 14 || x === 18 || x === 21) && z === 45;
      g.set(x, 0, z, pal.handleWalnut(x, 0, z), 'timber_walnut');
      g.set(
        x,
        1,
        z,
        isRivet ? pal.steelBright(x, 1, z) : pal.handleWalnut(x, 1, z),
        isRivet ? 'metallic_forged' : 'timber_walnut',
      );
    }
  }
  // Fork neck & shoulder (x = 25..38)
  for (let x = 25; x <= 38; x += 1) {
    g.set(x, 0, 45, pal.steelMid(x, 0, 45), 'metallic_forged');
    if (x <= 27 || x >= 37) {
      g.set(x, 0, 46, pal.steelMid(x, 0, 46), 'metallic_forged');
    }
  }
  // Two parallel forged steel carving prongs (x = 39..51, z = 44 and z = 46)
  for (let x = 39; x <= 51; x += 1) {
    const col = x >= 48 ? pal.steelBright(x, 0, 44) : pal.steelMid(x, 0, 44);
    g.set(x, 0, 44, col, 'metallic_forged');
    g.set(x, 0, 46, col, 'metallic_forged');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ceramicMain: paint('glaze', 0xf3ede0),
    ceramicInner: paint('glaze', 0xebe3d3),
    ceramicRim: paint('glaze', 0xd9cbb5),
    ceramicFoot: paint('glaze', 0xc9bba4),

    roastJus: paint('glaze', 0xa65317),
    glazeHoney: paint('glaze', 0xd97d1e),
    skinAmber: paint('plaster', 0xb85e1a),
    skinRoast: paint('plaster', 0x9c4812),
    skinCrisp: paint('plaster', 0xc96e22),
    skinChar: paint('plaster', 0x692b0c),
    boneTip: paint('plaster', 0xebdcb9),
    twine: paint('silk', 0xd4be92),

    lemonRind: paint('plaster', 0xf2d138),
    lemonPulp: paint('glaze', 0xfae678),
    herbStem: paint('timber', 0x3b5926),
    rosemaryLeaf: paint('plaster', 0x4b7830),
    rosemaryBright: paint('plaster', 0x6b9c43),

    potatoSkin: paint('plaster', 0xc98d3e),
    potatoCream: paint('plaster', 0xf2df9b),
    garlicHusk: paint('plaster', 0xe6dac5),
    garlicClove: paint('plaster', 0xb87630),
    garlicGlaze: paint('glaze', 0x9c5514),
    tomatoRed: paint('glaze', 0xd92b24),
    tomatoYellow: paint('glaze', 0xf2bd29),

    handleWalnut: paint('timber', 0x4a2c1a),
    steelDark: paint('metal', 0x7c8691),
    steelMid: paint('metal', 0xb0bac4),
    steelBright: paint('metal', 0xdce4ec),
  };

  // 1. Warm-white oval glazed ceramic roasting platter grounded flush at gy = 0
  buildOvalRoastingPlatter(g, pal, isLod1);

  // 2. Herb-roasted whole poussin with crispy amber skin, glaze, lemon & rosemary
  buildWholePoussin(g, pal, isLod1);

  // 3. Roasted baby potatoes, caramelized garlic heads & red/yellow cherry tomatoes
  buildRoastedGarnishes(g, pal, isLod1);

  // 4. Forged steel carving knife & two-prong carving fork
  buildCarvingCutlery(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.192, y: 0, z: -0.144 }),
  max: Object.freeze({ x: 0.192, y: 0.108, z: 0.144 }),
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
  name: '香草烤整只童子鸡',
  nameEn: 'Herbroast Whole Poussin',
  lore: '椭圆暖白釉面大烤盘中央卧放一只烤至琥珀脆皮油亮的整只童子鸡，腹腔塞满柠檬与迷迭香枝，四周铺满烤小土豆、焦糖蒜头与红黄小番茄，旁配锻钢切肉刀叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'roast', 'poussin', 'herbs', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'translucent_crystal', 'matte_organic', 'bone_ivory', 'fiber_twine', 'foliage_herb', 'timber_walnut', 'metallic_forged']),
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
