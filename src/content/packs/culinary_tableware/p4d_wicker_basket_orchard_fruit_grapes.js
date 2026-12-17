/**
 * @file src/content/packs/culinary_tableware/p4d_wicker_basket_orchard_fruit_grapes.js
 * Session 5 Phase 4 (Wave P4F23 / Seat neon04) standalone culinary tableware module:
 * `c5_cul_wicker_basket_orchard_fruit_grapes` (pack_c2_culinary_tableware_feasts).
 *
 * Wicker Basket Orchard Fruit & Grapes (柳编果篮果园鲜果葡萄):
 * - Oval braided-wicker harvest fruit basket with side grip loops strictly
 *   grounded at y = 0 and draped with a cream linen cloth liner (`matte_voxel`),
 *   heaped with glossy crimson orchard apples and golden-green pears
 *   (`glazed_ceramic`), fuzzy sunset-blush peaches (`matte_voxel`), cascading
 *   clusters of deep-purple and emerald-green grapes draping over the basket
 *   rim (`translucent_crystal`), and fresh sculpted grapevine leaves.
 */

import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';

export const ASSET_ID = 'c5_cul_wicker_basket_orchard_fruit_grapes';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 28;
const GRID_D = 48;
const CX = 31;
const CZ = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '柳编果篮果园鲜果葡萄',
  category: 'small_prop',
  subCategory: 'tavern_banquet_centerpiece',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 6, style: 'harvest_fruit_basket' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'fruit', 'basket', 'grapes', 'apples', 'pears', 'peaches', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.15, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 0.15, 0.25]),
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
 * Stamps the oval braided-wicker harvest basket strictly grounded at gy = 0
 * with braided rim, side grip loops, and draped cream linen cloth (`matte_voxel`).
 */
function buildWickerBasketAndLinen(g, pal) {
  for (let y = 0; y <= 11; y += 1) {
    const t = Math.min(1, y / 10);
    const rxOut = 18.2 + t * 5.2;
    const rzOut = 12.6 + t * 4.0;
    const rxIn = y <= 1 ? -1 : rxOut - 2.0;
    const rzIn = y <= 1 ? -1 : rzOut - 1.9;

    for (let z = 4; z <= GRID_D - 5; z += 1) {
      for (let x = 4; x <= GRID_W - 5; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        if (dOut > 1.0) continue;

        const dIn = rxIn < 0 ? 2.0 : Math.hypot(dx / rxIn, dz / rzIn);
        const ang = Math.atan2(dz, dx);

        if (y === 11) {
          // Braided rope rim crest
          if (dIn >= 0.94) {
            const braid = Math.sin(ang * 24) > 0;
            g.set(x, y, z, braid ? pal.wickerLight(x, y, z) : pal.wickerMid(x, y, z));
          }
          continue;
        }

        if (dIn >= 1.0 || y <= 1) {
          // Woven horizontal & vertical wicker reed texture
          const weavePhase = (Math.floor(ang * 10) + y) % 2 === 0;
          let col;
          if (y === 0) {
            col = pal.wickerDark(x, y, z);
          } else if (y === 10) {
            col = Math.sin(ang * 24 + 1.2) > 0 ? pal.wickerLight(x, y, z) : pal.wickerDark(x, y, z);
          } else {
            col = weavePhase ? pal.wickerLight(x, y, z) : (y % 2 === 0 ? pal.wickerMid(x, y, z) : pal.wickerDark(x, y, z));
          }
          g.set(x, y, z, col);
        } else if (y === 2 || dIn >= 0.86) {
          // Cream linen cloth lining the interior floor and inner walls
          const fold = Math.sin(ang * 8 + y * 0.6) > 0.2;
          g.set(x, y, z, fold ? pal.linenCream(x, y, z) : pal.linenFold(x, y, z));
        }
      }
    }
  }

  // Draped cream linen cloth flaps hanging softly over the basket rim at 4 diagonal quadrants
  for (let z = 4; z <= GRID_D - 5; z += 1) {
    for (let x = 4; x <= GRID_W - 5; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const ang = Math.atan2(dz, dx);
      // Four diagonal cloth corner drapes
      const drapeWave = Math.sin(ang * 2) * Math.sin(ang * 2);
      if (drapeWave < 0.62) continue;

      const dRim = Math.hypot(dx / 24.4, dz / 17.6);
      const dInner = Math.hypot(dx / 21.8, dz / 15.2);
      if (dRim <= 1.0 && dInner >= 0.96) {
        const yMin = Math.round(10 - (drapeWave - 0.62) * 10);
        for (let y = Math.max(6, yMin); y <= 11; y += 1) {
          const isFold = (x + z + y) % 3 === 0;
          g.set(x, y, z, isFold ? pal.linenFold(x, y, z) : pal.linenCream(x, y, z));
        }
      }
    }
  }

  // Braided wicker side grip loops on -X and +X ends of the basket (gy = 10..13)
  for (const side of [-1, 1]) {
    const hx = CX + side * 23;
    for (let z = CZ - 4; z <= CZ + 4; z += 1) {
      const dz = Math.abs(z - CZ);
      const yTop = dz <= 2 ? 13 : 12;
      for (let ox = 0; ox <= 2; ox += 1) {
        const gx = hx + side * ox;
        if (gx < 2 || gx >= GRID_W - 2) continue;
        if (ox === 2 || dz >= 3) {
          g.set(gx, yTop, z, ox === 2 ? pal.wickerLight(gx, yTop, z) : pal.wickerMid(gx, yTop, z));
          g.set(gx, yTop - 1, z, pal.wickerDark(gx, yTop - 1, z));
        }
      }
    }
  }
}

/**
 * Stamps a glossy crimson orchard apple (`glazed_ceramic`) with subtle crown
 * dimple and woody stem (`matte_voxel`).
 */
function stampApple(g, cx, cy, cz, rad, pal) {
  const ir = Math.ceil(rad) + 1;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const rHoriz = Math.hypot(dx, dz);
        // Characteristic crown dimple at top of apple
        const dimple = dy > rad * 0.45 && rHoriz < 1.6 ? 0.65 : 0;
        const dist = Math.hypot(dx, (dy + dimple) * 1.06, dz);
        if (dist > rad) continue;

        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gy < 3 || gy >= GRID_H - 1) continue;

        let col = pal.appleBright(gx, gy, gz);
        if (dy < -1) col = pal.appleDeep(gx, gy, gz);
        else if (dy >= 2 && dx < 0) col = pal.appleHighlight(gx, gy, gz);
        g.set(gx, gy, gz, col, 'glazed_ceramic');
      }
    }
  }
  // Short woody apple stem
  const sx = Math.round(cx);
  const sz = Math.round(cz);
  const sy = Math.round(cy + rad);
  if (sy < GRID_H - 2) {
    g.set(sx, sy, sz, pal.stemBrown(sx, sy, sz));
    g.set(sx, sy + 1, sz, pal.stemBrown(sx, sy + 1, sz));
  }
}

/**
 * Stamps a glossy golden-green orchard pear (`glazed_ceramic`) with bulbous
 * lower belly, tapered upper neck, and woody stem (`matte_voxel`).
 */
function stampPear(g, cx, cy, cz, tiltX, tiltZ, pal) {
  for (let dy = -4; dy <= 6; dy += 1) {
    // Bulbous bottom (dy = -4..0, r ~ 4.2) tapering into slender pear neck (dy = 1..6, r ~ 2.0)
    const rSlice = dy <= 0
      ? 4.2 * Math.sqrt(Math.max(0.05, 1 - ((dy + 1.2) / 3.4) ** 2))
      : Math.max(1.2, 3.6 - dy * 0.42);
    const ir = Math.ceil(rSlice);
    const ox = dy * tiltX;
    const oz = dy * tiltZ;

    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) > rSlice) continue;
        const gx = Math.round(cx + ox + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + oz + dz);
        if (gy < 3 || gy >= GRID_H - 1) continue;

        let col = pal.pearGreen(gx, gy, gz);
        if (dx > 1 && dy <= 1) col = pal.pearBlush(gx, gy, gz);
        else if (dy >= 1 || dz < 0) col = pal.pearGold(gx, gy, gz);
        g.set(gx, gy, gz, col, 'glazed_ceramic');
      }
    }
  }
  // Woody pear stem at tip
  const tx = Math.round(cx + 6 * tiltX);
  const ty = Math.min(GRID_H - 2, Math.round(cy + 7));
  const tz = Math.round(cz + 6 * tiltZ);
  g.set(tx, ty, tz, pal.stemBrown(tx, ty, tz));
}

/**
 * Stamps a velvety fuzzy sunset-blush peach (`matte_voxel`) with warm golden
 * base and rosy coral crown.
 */
function stampPeach(g, cx, cy, cz, rad, pal) {
  const ir = Math.ceil(rad) + 1;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dy * 1.05, dz);
        if (dist > rad) continue;
        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gy < 3 || gy >= GRID_H - 1) continue;

        let col = pal.peachCoral(gx, gy, gz);
        if (dy >= 1 && dx >= 0) col = pal.peachRose(gx, gy, gz);
        else if (dy <= -1) col = pal.peachGold(gx, gy, gz);
        g.set(gx, gy, gz, col);
      }
    }
  }
}

/**
 * Stamps a cascading cluster of translucent jewel-like grapes (`translucent_crystal`)
 * draping gracefully over the basket rim, plus sculpted green vine leaves (`matte_voxel`).
 */
function buildGrapeClustersAndVineLeaves(g, pal) {
  const stampBerry = (bx, by, bz, isPurple) => {
    const r = 1.65;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy, dz) > r) continue;
          const gx = Math.round(bx + dx);
          const gy = Math.round(by + dy);
          const gz = Math.round(bz + dz);
          if (gx < 2 || gx >= GRID_W - 2 || gy < 2 || gy >= GRID_H - 1 || gz < 2 || gz >= GRID_D - 2) continue;

          let col;
          if (isPurple) {
            col = dy >= 1
              ? pal.grapePurpleBloom(gx, gy, gz)
              : (dy <= -1 ? pal.grapePurpleDark(gx, gy, gz) : pal.grapePurpleMid(gx, gy, gz));
          } else {
            col = dy >= 1
              ? pal.grapeGreenBright(gx, gy, gz)
              : (dy <= -1 ? pal.grapeGreenDeep(gx, gy, gz) : pal.grapeGreenMid(gx, gy, gz));
          }
          g.set(gx, gy, gz, col, 'translucent_crystal');
        }
      }
    }
  };

  // 1. Deep-purple Concord grape cluster cascading over the front-left rim
  const purpleBerries = [
    [22, 16, 30], [25, 16, 31], [20, 15, 32], [23, 15, 33], [26, 15, 33],
    [19, 13, 35], [22, 13, 36], [25, 13, 36], [21, 12, 38], [24, 12, 38],
    [20, 10, 39], [23, 10, 40], [22, 8, 41], [24, 8, 40], [22, 6, 41],
  ];
  for (const [bx, by, bz] of purpleBerries) {
    stampBerry(bx, by, bz, true);
  }

  // 2. Emerald-green Muscat grape cluster cascading over the front-right rim
  const greenBerries = [
    [40, 15, 30], [43, 15, 31], [38, 14, 32], [41, 14, 33], [45, 14, 32],
    [40, 12, 35], [43, 12, 36], [46, 12, 35], [42, 10, 38], [45, 10, 37],
    [41, 8, 39], [44, 8, 39], [43, 6, 40],
  ];
  for (const [bx, by, bz] of greenBerries) {
    stampBerry(bx, by, bz, false);
  }

  // 3. Fresh sculpted grapevine leaves framing the fruit mound & grape clusters (`matte_voxel`)
  const leaves = [
    { cx: 17, cy: 14, cz: 31, yaw: 0.7 },
    { cx: 28, cy: 17, cz: 29, yaw: -0.4 },
    { cx: 46, cy: 14, cz: 29, yaw: -0.8 },
    { cx: 36, cy: 17, cz: 20, yaw: 1.9 },
  ];
  for (const lf of leaves) {
    const cosY = Math.cos(lf.yaw);
    const sinY = Math.sin(lf.yaw);
    for (let u = -4; u <= 4; u += 1) {
      for (let v = -3; v <= 3; v += 1) {
        const ang = Math.atan2(v, u);
        // 3-lobed palmate grapevine leaf contour
        const lobe = 1.0 + 0.18 * Math.cos(ang * 3);
        if (Math.hypot(u / (3.8 * lobe), v / (3.0 * lobe)) > 1.0) continue;
        const gx = Math.round(lf.cx + u * cosY - v * sinY);
        const gy = Math.round(lf.cy + (Math.abs(u) <= 1 ? 1 : 0));
        const gz = Math.round(lf.cz + u * sinY + v * cosY);
        if (gx < 2 || gx >= GRID_W - 2 || gy < 4 || gy >= GRID_H - 1 || gz < 2 || gz >= GRID_D - 2) continue;

        const isVein = Math.abs(v) === 0 || Math.abs(u) === 0;
        const col = isVein
          ? pal.leafBright(gx, gy, gz)
          : (u < 0 ? pal.leafDark(gx, gy, gz) : pal.leafMid(gx, gy, gz));
        g.set(gx, gy, gz, col);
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
    wickerDark: paint('timber', 0x6e4822),
    wickerMid: paint('timber', 0xa1703a),
    wickerLight: paint('timber', 0xcfa05f),

    linenCream: paint('silk', 0xf5ecd8),
    linenFold: paint('silk', 0xdccbb0),

    stemBrown: paint('timber', 0x543218),

    appleBright: paint('glaze', 0xdb1e26),
    appleDeep: paint('glaze', 0x910d15),
    appleHighlight: paint('glaze', 0xf75e4d),

    pearGreen: paint('glaze', 0x8ab53a),
    pearGold: paint('glaze', 0xd9cc42),
    pearBlush: paint('glaze', 0xe68b40),

    peachGold: paint('plaster', 0xf7bc59),
    peachCoral: paint('plaster', 0xf27949),
    peachRose: paint('plaster', 0xd9454c),

    grapePurpleDark: paint('glaze', 0x3b1252),
    grapePurpleMid: paint('glaze', 0x601f82),
    grapePurpleBloom: paint('glaze', 0x8b48b0),

    grapeGreenDeep: paint('glaze', 0x4c9124),
    grapeGreenMid: paint('glaze', 0x7dc736),
    grapeGreenBright: paint('glaze', 0xb8ed68),

    leafDark: paint('glaze', 0x225e24),
    leafMid: paint('glaze', 0x368734),
    leafBright: paint('glaze', 0x58b04a),
  };

  // 1. Oval braided-wicker harvest basket strictly grounded at gy = 0 & cream linen liner
  buildWickerBasketAndLinen(g, pal);

  // 2. Glossy crimson orchard apples (`glazed_ceramic`)
  stampApple(g, 21.5, 11.8, 17.5, 4.6, pal);
  stampApple(g, 30.5, 15.8, 21.5, 4.7, pal);
  stampApple(g, 19.0, 11.2, 26.5, 4.5, pal);

  // 3. Golden-green orchard pears (`glazed_ceramic`)
  stampPear(g, 40.5, 11.5, 18.0, 0.24, -0.08, pal);
  stampPear(g, 31.5, 11.5, 13.5, -0.10, -0.22, pal);

  // 4. Fuzzy sunset-blush peaches (`matte_voxel`)
  stampPeach(g, 30.5, 11.8, 29.0, 4.5, pal);
  stampPeach(g, 42.5, 11.2, 25.5, 4.4, pal);

  // 5. Cascading deep-purple & emerald-green grape clusters + fresh vine leaves
  buildGrapeClustersAndVineLeaves(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.162, y: 0.132, z: 0.114 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '柳编果篮果园鲜果葡萄',
  nameEn: 'Wicker Basket Orchard Fruit & Grapes',
  lore: '带双侧编织提耳的椭圆柳编丰收果篮衬以垂边米白亚麻布稳贴桌面，篮中堆满油亮绯红苹果、金绿西洋梨与绒面霞红鲜桃，深紫与翠绿两串晶莹葡萄携青翠藤叶垂挂篮沿。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'banquet', 'fruit', 'basket', 'grapes', 'apples', 'pears', 'peaches', 'small_prop']),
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
