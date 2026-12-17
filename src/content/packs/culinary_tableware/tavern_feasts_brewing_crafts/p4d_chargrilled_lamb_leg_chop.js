/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_chargrilled_lamb_leg_chop.js
 * Session 5 Phase 4 (Wave P4F25 / Seat neon04) standalone culinary tableware module:
 * `c7_tav_chargrilled_lamb_leg_chop` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Chargrilled Lamb Leg Chop (炭烤羊腿排):
 * - Notched beveled oak serving board strictly grounded at y = 0 (`matte_voxel`)
 *   nesting a heavy dark cast-iron sizzle platter (`metallic_forged`), loaded
 *   with two thick char-striped bone-in lamb leg chops with rosemary-garlic
 *   herb crust and protruding frenched bone tips (`matte_voxel`), blistered
 *   charred cherry tomatoes on the vine (`glazed_ceramic`), a roasted garlic
 *   bulb (`matte_voxel`), and a small hammered copper bowl of glossy emerald
 *   mint sauce (`metallic_forged` + `glazed_ceramic`) resting on the right ledge.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c7_tav_chargrilled_lamb_leg_chop';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 20;
const GRID_D = 48;
const PLATTER_CX = 25;
const PLATTER_CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '炭烤羊腿排',
  category: 'small_prop',
  subCategory: 'tavern_banquet_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.068 }),
  serving: Object.freeze({ portions: 2, style: 'cast_iron_sizzle_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'lamb', 'chop', 'chargrilled', 'sizzle_platter', 'mint_sauce', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.1, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.1, 0.25]),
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
              const score = dy === 0 ? (2 - oy) : (oy + 1);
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
 * Stamps the notched oak serving board strictly grounded at gy = 0 (`matte_voxel`)
 * and the nested heavy dark cast-iron sizzle platter (`metallic_forged`).
 */
function buildOakBoardAndCastIronPlatter(g, pal) {
  // 1. Notched beveled oak board strictly grounded at gy = 0..2
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 28.0 : 29.2;
    const hz = y === 0 ? 17.6 : 18.6;
    for (let z = 4; z <= GRID_D - 5; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const dBoard = roundedRectSDF(x, z, 32, 24, hx, hz, 3.8);
        if (dBoard > 0) continue;

        // Carved finger-grip side notches on the left & right board ends
        const leftNotch = Math.hypot(x - 2.6, z - 24) < 3.0;
        const rightNotch = Math.hypot(x - 61.4, z - 24) < 3.0;
        if (leftNotch || rightNotch) continue;

        // Recessed cradle pocket at gy = 2 for the cast-iron sizzle platter
        if (y === 2 && roundedRectSDF(x, z, PLATTER_CX, PLATTER_CZ, 19.2, 14.0, 5.2) < 0) continue;

        const isBevel = dBoard >= -1.3;
        let col = pal.oakMid(x, y, z);
        if (y === 0 || isBevel) col = pal.oakDark(x, y, z);
        else if ((z + Math.floor(Math.sin(x * 0.15) * 1.5)) % 4 === 0) col = pal.oakGrain(x, y, z);
        else if (hash3D(x, y, z, 11) > 0.72) col = pal.oakLight(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }

  // 2. Heavy dark cast-iron sizzle platter seated in the oak board (`metallic_forged`, gy = 2..5)
  for (let z = 8; z <= 40; z += 1) {
    for (let x = 5; x <= 45; x += 1) {
      const dBase = roundedRectSDF(x, z, PLATTER_CX, PLATTER_CZ, 18.6, 13.4, 5.0);
      if (dBase <= 0) {
        g.set(x, 2, z, pal.ironDark(x, 2, z), 'metallic_forged');
        // Subtle cast-iron sear-rib ridges on platter floor (gy = 3)
        const isRib = (x + z) % 4 === 0 && dBase < -2.0;
        g.set(x, 3, z, isRib ? pal.ironHighlight(x, 3, z) : pal.ironMid(x, 3, z), 'metallic_forged');
      }

      // Raised cast-iron platter rim walls (gy = 4..5)
      for (let y = 4; y <= 5; y += 1) {
        const dOut = roundedRectSDF(x, z, PLATTER_CX, PLATTER_CZ, 19.4 + (y - 4) * 0.5, 14.2 + (y - 4) * 0.5, 5.4);
        const dIn = roundedRectSDF(x, z, PLATTER_CX, PLATTER_CZ, 17.5 + (y - 4) * 0.5, 12.3 + (y - 4) * 0.5, 4.4);
        if (dOut <= 0 && dIn >= 0) {
          g.set(x, y, z, y === 5 ? pal.ironHighlight(x, y, z) : pal.ironDark(x, y, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Stamps one thick char-striped bone-in lamb leg chop with rosemary-garlic herb
 * crust and protruding frenched ivory bone tip (`matte_voxel`).
 */
function stampLambLegChop(g, cfg, pal) {
  const { cx, cz, yBase, yaw } = cfg;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // 1. Thick oval-teardrop lamb chop meat cut (u in [-7..7], v in [-5..5], dy in [0..4])
  for (let dy = 0; dy <= 4; dy += 1) {
    const gy = yBase + dy;
    if (gy < 4 || gy >= GRID_H - 1) continue;
    const edgeShrink = dy === 0 || dy === 4 ? 0.88 : 1.0;

    for (let v = -5; v <= 5; v += 1) {
      for (let u = -7; u <= 7; u += 1) {
        // Slightly broader meaty eye at u < 0 tapering toward the bone end at u > 0
        const halfV = (4.8 - Math.max(0, u) * 0.24) * edgeShrink;
        const ell = Math.hypot(u / (6.8 * edgeShrink), v / Math.max(1.2, halfV));
        if (ell > 1.0) continue;

        const gx = Math.round(cx + u * cosY - v * sinY);
        const gz = Math.round(cz + u * sinY + v * cosY);
        if (gx < 3 || gx >= GRID_W - 3 || gz < 3 || gz >= GRID_D - 3) continue;

        // Diagonal char-grill stripes across the top surface
        const grillWave = Math.sin((u + v * 0.85) * 1.45);
        const isCharStripe = dy === 4 && grillWave > 0.62;
        const n = hash3D(gx * 5, gy * 3, gz * 7, 37);

        let col;
        if (isCharStripe) {
          col = pal.charBlack(gx, gy, gz);
        } else if (dy === 4 && n > 0.84) {
          // Rosemary-garlic herb crust flecks on top
          col = n > 0.92 ? pal.herbGreen(gx, gy, gz) : pal.garlicGold(gx, gy, gz);
        } else if (dy === 2 && ell >= 0.86) {
          // Juicy rosy-medium-rare seared edge peek
          col = pal.lambMedium(gx, gy, gz);
        } else if (dy === 0 || ell >= 0.88) {
          col = pal.lambDark(gx, gy, gz);
        } else {
          col = n > 0.55 ? pal.lambMid(gx, gy, gz) : pal.lambSear(gx, gy, gz);
        }
        g.set(gx, gy, gz, col);
      }
    }
  }

  // 2. Protruding frenched ivory bone shaft extending out from the +u end of the chop
  for (let u = 5; u <= 12; u += 1) {
    const lift = Math.floor((u - 5) * 0.35);
    const halfW = u >= 11 ? 1.25 : 0.9;
    for (let v = -1; v <= 1; v += 1) {
      if (Math.abs(v) > halfW) continue;
      const gx = Math.round(cx + u * cosY - v * sinY);
      const gz = Math.round(cz + u * sinY + v * cosY);
      if (gx < 2 || gx >= GRID_W - 2 || gz < 2 || gz >= GRID_D - 2) continue;

      for (let dy = 0; dy <= 1; dy += 1) {
        const gy = Math.min(GRID_H - 2, yBase + 2 + lift + dy);
        const isTipChar = u >= 11 && dy === 1;
        g.set(gx, gy, gz, isTipChar ? pal.boneChar(gx, gy, gz) : pal.boneIvory(gx, gy, gz));
      }
    }
  }
}

/**
 * Stamps blistered charred cherry tomatoes on the vine (`glazed_ceramic` +
 * `matte_voxel` vine) and a roasted golden garlic bulb (`matte_voxel`).
 */
function buildTomatoesAndRoastedGarlic(g, pal) {
  // 1. Charred cherry tomatoes on the vine along the front-left corner of the platter
  const vinePts = [
    [10, 6, 30],
    [13, 6, 33],
    [17, 6, 35],
    [21, 6, 34],
  ];
  strand(g, vinePts, (x, y, z) => pal.vineGreen(x, y, z), 0);

  const tomatoes = [
    [11, 5.5, 29],
    [12, 5.5, 34],
    [16, 5.5, 32],
    [18, 5.5, 36],
    [22, 5.5, 34],
  ];
  for (const [tx, ty, tz] of tomatoes) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy * 1.1, dz) > 2.05) continue;
          const gx = Math.round(tx + dx);
          const gy = Math.round(ty + dy);
          const gz = Math.round(tz + dz);
          if (gy < 4 || gy >= GRID_H - 1) continue;
          const isBlister = dy >= 1 && dx === 1 && dz === 0;
          const col = isBlister
            ? pal.charBlack(gx, gy, gz)
            : (dy >= 0 ? pal.tomatoBright(gx, gy, gz) : pal.tomatoDeep(gx, gy, gz));
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Roasted golden garlic bulb tucked at the back-right corner of the sizzle platter
  const gcx = 36;
  const gcy = 6.2;
  const gcz = 15.5;
  for (let dy = -2; dy <= 3; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const lobe = 1.0 + 0.1 * Math.cos(ang * 7);
        const dist = Math.hypot(dx / (3.4 * lobe), dy / 2.8, dz / (3.4 * lobe));
        if (dist > 1.0) continue;

        const gx = Math.round(gcx + dx);
        const gy = Math.round(gcy + dy);
        const gz = Math.round(gcz + dz);
        if (gy < 4 || gy >= GRID_H - 1) continue;

        let col;
        if (dy >= 2) {
          // Caramelized golden roasted garlic cloves exposed at sliced crown
          col = Math.cos(ang * 7) > 0.2 ? pal.garlicGold(gx, gy, gz) : pal.garlicRoast(gx, gy, gz);
        } else if (dy <= -1) {
          col = pal.garlicRoast(gx, gy, gz);
        } else {
          col = pal.garlicSkin(gx, gy, gz);
        }
        g.set(gx, gy, gz, col);
      }
    }
  }
}

/**
 * Stamps the small hammered copper dipping bowl (`metallic_forged`) filled with
 * glossy vibrant emerald mint sauce (`glazed_ceramic`) on the right oak ledge.
 */
function buildCopperMintSauceBowl(g, pal) {
  const bcx = 52;
  const bcz = 24;

  for (let y = 3; y <= 9; y += 1) {
    const t = (y - 3) / 6;
    const rOut = 4.6 + t * 1.8;
    const rIn = y <= 4 ? -1 : rOut - 1.25;

    for (let z = bcz - 7; z <= bcz + 7; z += 1) {
      for (let x = bcx - 7; x <= bcx + 7; x += 1) {
        const r = Math.hypot(x - bcx, z - bcz);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          const isRim = y === 9;
          const col = isRim
            ? pal.copperBright(x, y, z)
            : (hash3D(x, y, z, 53) > 0.5 ? pal.copperMid(x, y, z) : pal.copperDark(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        } else if (y <= 8) {
          // Glossy emerald-green mint sauce (`glazed_ceramic`)
          const n = hash3D(x, y, z, 71);
          let col = pal.mintBright(x, y, z);
          if (y === 8 && n > 0.72) col = pal.mintHighlight(x, y, z);
          else if (y <= 6 || n < 0.28) col = pal.mintDeep(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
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
    oakDark: paint('timber', 0x5c3c22),
    oakMid: paint('timber', 0x8a5d36),
    oakLight: paint('timber', 0xad7a4b),
    oakGrain: paint('timber', 0x704a2b),

    ironDark: paint('metal', 0x1e2126),
    ironMid: paint('metal', 0x323740),
    ironHighlight: paint('metal', 0x4d5563),

    charBlack: paint('ashlar', 0x1c1412),
    lambDark: paint('timber', 0x3b1a10),
    lambSear: paint('timber', 0x632e1a),
    lambMid: paint('timber', 0x874428),
    lambMedium: paint('plaster', 0xb85249),

    boneIvory: paint('plaster', 0xf2e8d5),
    boneChar: paint('timber', 0x9c8260),

    herbGreen: paint('glaze', 0x337a2e),
    vineGreen: paint('timber', 0x2b5e22),
    garlicGold: paint('plaster', 0xebd07d),
    garlicRoast: paint('timber', 0xb58445),
    garlicSkin: paint('plaster', 0xf0dfc0),

    tomatoBright: paint('glaze', 0xdb211a),
    tomatoDeep: paint('glaze', 0x8f110c),

    copperDark: paint('metal', 0x8a421c),
    copperMid: paint('metal', 0xbf652e),
    copperBright: paint('metal', 0xe68c4c),

    mintDeep: paint('glaze', 0x1c6b28),
    mintBright: paint('glaze', 0x3ba83e),
    mintHighlight: paint('glaze', 0x78d463),
  };

  // 1. Notched oak board grounded at gy = 0 & nested dark cast-iron sizzle platter
  buildOakBoardAndCastIronPlatter(g, pal);

  // 2. Two thick char-striped bone-in lamb leg chops with frenched bones
  stampLambLegChop(g, { cx: 20.5, cz: 18.5, yBase: 4, yaw: 0.24 }, pal);
  stampLambLegChop(g, { cx: 27.5, cz: 26.5, yBase: 5, yaw: -0.22 }, pal);

  // 3. Blistered charred cherry tomatoes on the vine & roasted garlic bulb
  buildTomatoesAndRoastedGarlic(g, pal);

  // 4. Small hammered copper bowl of glossy emerald mint sauce on right oak ledge
  buildCopperMintSauceBowl(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-38% of lod0Vertices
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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.18, y: 0.084, z: 0.114 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '炭烤羊腿排',
  nameEn: 'Chargrilled Lamb Leg Chop',
  lore: '凹槽橡木托板稳贴桌面，嵌着厚重黑铁滋滋烤盘，盘中两块烤出斜纹焦痕的带骨羊腿排覆有迷迭香蒜蓉香草脆壳并探出修整洁净的骨柄，配烤爆带枝樱桃番茄、金褐烤整蒜与一只盛满翠绿薄荷酱的锤纹小铜碗。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'banquet', 'lamb', 'chop', 'chargrilled', 'sizzle_platter', 'mint_sauce', 'small_prop']),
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
