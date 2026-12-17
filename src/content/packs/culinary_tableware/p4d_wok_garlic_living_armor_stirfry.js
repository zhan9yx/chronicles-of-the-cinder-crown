/**
 * @file src/content/packs/culinary_tableware/p4d_wok_garlic_living_armor_stirfry.js
 * Session 5 Phase 4 (Wave P4F21 / Seat neon04) standalone culinary tableware module:
 * `c2_dish_wok_garlic_living_armor_stirfry` (pack_c2_culinary_tableware_feasts).
 *
 * Wok Garlic Living-Armor Stirfry (铁镬蒜香活甲爆炒):
 * - Round-bottomed forged carbon-steel mini serving wok with dual riveted ear
 *   handles resting stably in a wrought-iron ring stand strictly grounded at
 *   y = 0 (`metallic_forged`), heaped with glossy dark-garlic-glazed savory
 *   living-armor plate morsels, golden fried garlic slices, bright red chili
 *   pods, and jade bok choy greens (`glazed_ceramic`), finished with a brass
 *   wok spatula resting on the rim (`metallic_forged`), sizzling garlic-soy
 *   glaze pool, and rising wisps of wok-hei translucent steam
 *   (`translucent_crystal`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';

export const ASSET_ID = 'c2_dish_wok_garlic_living_armor_stirfry';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 30;
const GRID_D = 54;
const WOK_CX = 30;
const WOK_CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铁镬蒜香活甲爆炒',
  category: 'small_prop',
  subCategory: 'tavern_banquet_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.095 }),
  serving: Object.freeze({ portions: 2, style: 'mini_serving_wok' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'stirfry', 'wok', 'garlic', 'living_armor', 'spicy', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.16, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.16, 0.28]),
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
 * Stamps the wrought-iron ring stand strictly grounded at gy = 0 (`metallic_forged`).
 */
function buildWroughtIronStand(g, pal) {
  for (let z = WOK_CZ - 15; z <= WOK_CZ + 15; z += 1) {
    for (let x = WOK_CX - 15; x <= WOK_CX + 15; x += 1) {
      const dx = x - WOK_CX;
      const dz = z - WOK_CZ;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);

      // Strictly grounded circular wrought-iron base ring at gy = 0..1
      if (r >= 11.0 && r <= 13.4) {
        g.set(x, 0, z, pal.ironDark(x, 0, z), 'metallic_forged');
        if (r >= 11.4 && r <= 13.0) {
          g.set(x, 1, z, pal.ironMid(x, 1, z), 'metallic_forged');
        }
      }

      // Upper cradling ring at gy = 3..4
      if (r >= 10.6 && r <= 12.8) {
        g.set(x, 3, z, pal.ironDark(x, 3, z), 'metallic_forged');
        g.set(x, 4, z, pal.ironMid(x, 4, z), 'metallic_forged');
      }

      // Six vertical wrought-iron support struts connecting base ring to cradle ring
      const sector = Math.abs(Math.sin(ang * 3));
      if (r >= 11.2 && r <= 13.0 && sector < 0.24) {
        g.set(x, 2, z, pal.ironDark(x, 2, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Computes outer and inner radius of the round-bottomed forged carbon-steel
 * mini serving wok at height gy.
 */
function wokRadii(gy) {
  const t = Math.min(1, Math.max(0, (gy - 2) / 11));
  const rOut = 7.4 + Math.sin(t * Math.PI * 0.5) * 14.0;
  const rIn = gy <= 3 ? -1 : Math.max(0, rOut - 1.55);
  return { rOut, rIn };
}

/**
 * Stamps the round-bottomed forged carbon-steel mini serving wok with dual
 * riveted side ear handles (`metallic_forged`), plus the sizzling dark-amber
 * garlic-soy wok sauce pool (`translucent_crystal`).
 */
function buildCarbonSteelWokAndSauce(g, pal) {
  for (let y = 2; y <= 13; y += 1) {
    const { rOut, rIn } = wokRadii(y);
    for (let z = WOK_CZ - 22; z <= WOK_CZ + 22; z += 1) {
      for (let x = WOK_CX - 22; x <= WOK_CX + 22; x += 1) {
        const r = Math.hypot(x - WOK_CX, z - WOK_CZ);
        if (r > rOut) continue;

        if (rIn < 0 || r >= rIn) {
          // Seasoned forged carbon-steel wok body with hammered rim sheen
          const isRim = y === 13 || (y === 12 && r >= rOut - 1.0);
          let col;
          if (isRim) {
            col = pal.steelSheen(x, y, z);
          } else if (hash3D(x, y, z, 19) > 0.52) {
            col = pal.steelMid(x, y, z);
          } else {
            col = pal.steelDark(x, y, z);
          }
          g.set(x, y, z, col, 'metallic_forged');
        } else if (y >= 4 && y <= 7) {
          // Sizzling dark-amber garlic-soy wok sauce pool at bottom of wok
          const col = y <= 5 ? pal.sauceDeep(x, y, z) : pal.sauceAmber(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Dual riveted forged loop ear handles on -X and +X sides of the wok rim
  for (const side of [-1, 1]) {
    const hxBase = WOK_CX + side * 21;
    for (let z = WOK_CZ - 4; z <= WOK_CZ + 4; z += 1) {
      const dz = Math.abs(z - WOK_CZ);
      for (let step = 0; step <= 4; step += 1) {
        const x = hxBase + side * step;
        const isLoop = step === 4 || dz >= 3;
        if (!isLoop || x < 1 || x >= GRID_W - 1) continue;
        const y = step >= 2 ? 14 : 13;
        g.set(x, y, z, step === 4 ? pal.steelSheen(x, y, z) : pal.ironDark(x, y, z), 'metallic_forged');
        if (step === 0 && dz === 3) {
          // Rivet stud at handle attachment
          g.set(x - side, 12, z, pal.steelSheen(x - side, 12, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Stamps the heaped stir-fry of glossy dark-garlic-glazed savory living-armor
 * plate morsels, jade bok choy greens, bright red chilies, and golden fried
 * garlic slices (`glazed_ceramic`), plus rising wok-hei steam (`translucent_crystal`).
 */
function buildLivingArmorStirfryAndSteam(g, pal) {
  // 1. Seven glossy dark-garlic-glazed curved living-armor plate morsels
  const morsels = [
    { cx: WOK_CX - 6, cy: 9.5, cz: WOK_CZ - 5, rx: 4.8, ry: 2.6, rz: 3.4, yaw: 0.4 },
    { cx: WOK_CX + 6, cy: 9.5, cz: WOK_CZ - 4, rx: 4.6, ry: 2.5, rz: 3.3, yaw: -0.5 },
    { cx: WOK_CX - 7, cy: 9.2, cz: WOK_CZ + 5, rx: 4.5, ry: 2.5, rz: 3.2, yaw: -0.35 },
    { cx: WOK_CX + 5, cy: 9.4, cz: WOK_CZ + 6, rx: 4.7, ry: 2.6, rz: 3.3, yaw: 0.65 },
    { cx: WOK_CX - 1, cy: 11.8, cz: WOK_CZ - 2, rx: 4.8, ry: 2.7, rz: 3.5, yaw: 0.18 },
    { cx: WOK_CX + 2, cy: 12.2, cz: WOK_CZ + 3, rx: 4.6, ry: 2.6, rz: 3.4, yaw: -0.72 },
    { cx: WOK_CX - 2, cy: 14.2, cz: WOK_CZ + 1, rx: 4.3, ry: 2.4, rz: 3.2, yaw: 0.55 },
  ];

  for (const m of morsels) {
    const cosY = Math.cos(m.yaw);
    const sinY = Math.sin(m.yaw);
    const padX = Math.ceil(m.rx) + 1;
    const padY = Math.ceil(m.ry) + 1;
    const padZ = Math.ceil(m.rz) + 1;

    for (let dy = -padY; dy <= padY; dy += 1) {
      for (let dz = -padZ; dz <= padZ; dz += 1) {
        for (let dx = -padX; dx <= padX; dx += 1) {
          const u = dx * cosY + dz * sinY;
          const v = -dx * sinY + dz * cosY;
          // Curved arched armor-plate shell morsel silhouette
          const arch = dy - Math.cos((u / m.rx) * 1.1) * 0.8;
          const dist = Math.hypot(u / m.rx, arch / m.ry, v / m.rz);
          if (dist > 1.0) continue;

          const gx = Math.round(m.cx + dx);
          const gy = Math.round(m.cy + dy);
          const gz = Math.round(m.cz + dz);
          if (gy < 6 || gy >= GRID_H - 1) continue;
          const { rIn } = wokRadii(Math.min(13, gy));
          if (gy <= 13 && Math.hypot(gx - WOK_CX, gz - WOK_CZ) >= rIn - 0.1) continue;

          // Segmented ridge bands & caramelized dark-garlic glaze highlights
          const isRidge = Math.abs(Math.sin(u * 1.15)) > 0.78 && dy >= 0;
          let col = pal.armorGlaze(gx, gy, gz);
          if (isRidge) col = pal.armorSheen(gx, gy, gz);
          else if (dist >= 0.82 && dy >= 0) col = pal.armorEdge(gx, gy, gz);
          else if (dy < 0) col = pal.armorDark(gx, gy, gz);
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Jade bok choy greens (crisp pale stems + cupped emerald leaves) tucked around mound
  const bokChoys = [
    { cx: WOK_CX - 11, cy: 10.5, cz: WOK_CZ - 1, yaw: 0.2 },
    { cx: WOK_CX + 11, cy: 10.5, cz: WOK_CZ + 1, yaw: -2.9 },
    { cx: WOK_CX - 1, cy: 10.8, cz: WOK_CZ - 11, yaw: 1.5 },
    { cx: WOK_CX + 1, cy: 10.8, cz: WOK_CZ + 11, yaw: -1.6 },
    { cx: WOK_CX - 8, cy: 11.4, cz: WOK_CZ + 9, yaw: -0.9 },
    { cx: WOK_CX + 9, cy: 11.2, cz: WOK_CZ - 8, yaw: 2.2 },
  ];
  for (const b of bokChoys) {
    const cosY = Math.cos(b.yaw);
    const sinY = Math.sin(b.yaw);
    for (let u = -4; u <= 4; u += 1) {
      const wMax = u >= 0 ? 2.8 : 1.5;
      for (let v = -3; v <= 3; v += 1) {
        if (Math.hypot(u / 4.2, v / wMax) > 1.0) continue;
        const gx = Math.round(b.cx + u * cosY - v * sinY);
        const gz = Math.round(b.cz + u * sinY + v * cosY);
        const gy = Math.round(b.cy + (u >= 1 ? 1 : 0));
        if (gx < 2 || gx >= GRID_W - 2 || gz < 2 || gz >= GRID_D - 2 || gy >= GRID_H - 1) continue;
        const col = u < 0
          ? pal.bokStem(gx, gy, gz)
          : (Math.abs(v) >= 2 ? pal.bokBright(gx, gy, gz) : pal.bokLeaf(gx, gy, gz));
        g.set(gx, gy, gz, col, 'glazed_ceramic');
        g.set(gx, gy - 1, gz, u < 0 ? pal.bokStem(gx, gy - 1, gz) : pal.bokLeaf(gx, gy - 1, gz), 'glazed_ceramic');
      }
    }
  }

  // 3. Bright red stir-fried chili pods tossed across the top of the stir-fry
  const chilies = [
    [[WOK_CX - 8, 12, WOK_CZ - 3], [WOK_CX - 5, 13, WOK_CZ - 1], [WOK_CX - 2, 13, WOK_CZ - 2]],
    [[WOK_CX + 3, 14, WOK_CZ - 5], [WOK_CX + 6, 13, WOK_CZ - 3], [WOK_CX + 8, 12, WOK_CZ - 1]],
    [[WOK_CX - 5, 14, WOK_CZ + 4], [WOK_CX - 2, 15, WOK_CZ + 6], [WOK_CX + 1, 13, WOK_CZ + 7]],
    [[WOK_CX + 4, 14, WOK_CZ + 2], [WOK_CX + 7, 13, WOK_CZ + 4], [WOK_CX + 9, 12, WOK_CZ + 3]],
    [[WOK_CX - 1, 16, WOK_CZ], [WOK_CX + 2, 16, WOK_CZ - 1]],
  ];
  for (const pts of chilies) {
    strand(
      g,
      pts,
      (x, y, z) => ((x + z) % 2 === 0 ? pal.chiliBright(x, y, z) : pal.chiliDeep(x, y, z)),
      0,
      'glazed_ceramic'
    );
  }

  // 4. Golden fried garlic slices scattered generously over the armor morsels
  const garlics = [
    [WOK_CX - 4, 15, WOK_CZ + 1],
    [WOK_CX + 1, 15, WOK_CZ + 2],
    [WOK_CX - 2, 15, WOK_CZ - 3],
    [WOK_CX + 5, 14, WOK_CZ - 2],
    [WOK_CX - 7, 13, WOK_CZ + 2],
    [WOK_CX + 3, 14, WOK_CZ + 5],
    [WOK_CX - 5, 13, WOK_CZ - 6],
    [WOK_CX + 8, 12, WOK_CZ - 5],
    [WOK_CX - 9, 12, WOK_CZ + 4],
    [WOK_CX, 16, WOK_CZ + 1],
  ];
  for (const [gx, gy, gz] of garlics) {
    g.set(gx, gy, gz, pal.garlicGold(gx, gy, gz), 'glazed_ceramic');
    g.set(gx + 1, gy, gz, pal.garlicCrisp(gx + 1, gy, gz), 'glazed_ceramic');
  }

  // 5. Continuous rising wisps of wok-hei translucent steam (`translucent_crystal`)
  const steamWisps = [
    [
      [WOK_CX - 2, 15, WOK_CZ - 1],
      [WOK_CX - 3, 18, WOK_CZ],
      [WOK_CX - 1, 22, WOK_CZ - 1],
      [WOK_CX - 2, 26, WOK_CZ],
    ],
    [
      [WOK_CX + 3, 14, WOK_CZ + 2],
      [WOK_CX + 4, 17, WOK_CZ + 3],
      [WOK_CX + 2, 21, WOK_CZ + 2],
      [WOK_CX + 3, 25, WOK_CZ + 3],
    ],
  ];
  for (const pts of steamWisps) {
    strand(
      g,
      pts,
      (x, y, z) => (y >= 22 ? pal.steamTip(x, y, z) : pal.steamCore(x, y, z)),
      0,
      'translucent_crystal'
    );
  }
}

/**
 * Stamps the forged brass wok spatula (`chuan`) resting diagonally on the
 * front-right rim of the wok (`metallic_forged`).
 */
function buildBrassWokSpatula(g, pal) {
  // Curved brass shovel blade nestled inside the stir-fry edge
  const bladeCX = WOK_CX + 9;
  const bladeCZ = WOK_CZ + 7;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const gx = bladeCX + dx;
      const gz = bladeCZ + dz;
      const gy = 13 + (dx + dz > 1 ? 1 : 0);
      g.set(gx, gy, gz, pal.brassBright(gx, gy, gz), 'metallic_forged');
    }
  }

  // Slender forged brass shaft resting over the wok rim & extending outward
  strand(
    g,
    [
      [bladeCX + 2, 14, bladeCZ + 2],
      [WOK_CX + 15, 14, WOK_CZ + 13],
      [WOK_CX + 21, 17, WOK_CZ + 19],
      [WOK_CX + 25, 19, WOK_CZ + 23],
    ],
    (x, y, z) => ((x + z) % 2 === 0 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z)),
    0,
    'metallic_forged'
  );

  // Wrapped brass handle butt at the outer end
  for (let s = 0; s <= 3; s += 1) {
    const gx = Math.min(GRID_W - 2, WOK_CX + 22 + s);
    const gy = Math.min(GRID_H - 2, 17 + Math.floor(s * 0.65));
    const gz = Math.min(GRID_D - 2, WOK_CZ + 20 + s);
    g.set(gx, gy, gz, pal.brassDark(gx, gy, gz), 'metallic_forged');
    g.set(gx, gy + 1, gz, pal.brassMid(gx, gy + 1, gz), 'metallic_forged');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ironDark: paint('metal', 0x1e2126),
    ironMid: paint('metal', 0x323740),
    steelDark: paint('metal', 0x22262e),
    steelMid: paint('metal', 0x383f4a),
    steelSheen: paint('metal', 0x586373),

    sauceDeep: paint('glaze', 0x45180a),
    sauceAmber: paint('glaze', 0x783012),

    armorDark: paint('glaze', 0x3d1c12),
    armorGlaze: paint('glaze', 0x632d18),
    armorEdge: paint('glaze', 0x8f4722),
    armorSheen: paint('glaze', 0xb86c35),

    bokStem: paint('glaze', 0xe8f2d5),
    bokLeaf: paint('glaze', 0x2b8730),
    bokBright: paint('glaze', 0x4eb849),

    chiliBright: paint('glaze', 0xdb241a),
    chiliDeep: paint('glaze', 0x8f110c),

    garlicGold: paint('plaster', 0xf2cc72),
    garlicCrisp: paint('timber', 0xc48229),

    brassDark: paint('metal', 0x8a641c),
    brassMid: paint('metal', 0xba8f32),
    brassBright: paint('metal', 0xe8c45e),

    steamCore: paint('glaze', 0xdfe9f0),
    steamTip: paint('glaze', 0xf7fbff),
  };

  // 1. Wrought-iron ring stand strictly grounded at gy = 0
  buildWroughtIronStand(g, pal);

  // 2. Round-bottomed forged carbon-steel mini serving wok & garlic-soy sauce pool
  buildCarbonSteelWokAndSauce(g, pal);

  // 3. Living-armor stir-fry morsels, jade bok choy, red chilies, fried garlic & wok-hei steam
  buildLivingArmorStirfryAndSteam(g, pal);

  // 4. Forged brass wok spatula resting diagonally on the wok rim
  buildBrassWokSpatula(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.162, y: 0.162, z: 0.15 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '铁镬蒜香活甲爆炒',
  nameEn: 'Wok Garlic Living-Armor Stirfry',
  lore: '圆底锻打碳钢小铁镬稳坐于熟铁圈架上，镬中大火爆炒出油亮酱褐的蒜香活甲肉块、金黄炸蒜片、鲜红干辣椒与碧绿油菜，镬沿斜搁黄铜锅铲，热气腾腾散发镬气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'banquet', 'stirfry', 'wok', 'garlic', 'living_armor', 'spicy', 'small_prop']),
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
