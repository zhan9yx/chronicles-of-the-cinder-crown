/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_herb_seared_fish_fillet.js
 * Session 5 Phase 4 (Wave P4F26 / Seat neon04) standalone culinary tableware module:
 * `c7_tav_herb_seared_fish_fillet` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Herb Seared Fish Fillet (香草香煎鱼排):
 * - Elongated sea-green glazed oval ceramic fish platter strictly grounded at
 *   y = 0 (`glazed_ceramic`), holding a velvety lemon-butter sauce pool dotted
 *   with capers (`glazed_ceramic`), five roasted green asparagus spears
 *   (`matte_voxel`), a pan-seared crisp golden-skinned white river-fish fillet
 *   (`matte_voxel` flesh + `glazed_ceramic` scored seared skin) topped with a
 *   charred lemon wheel and fresh dill fronds, finished with a forged silver
 *   fish knife resting on the platter rim (`metallic_forged`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c7_tav_herb_seared_fish_fillet';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 16;
const GRID_D = 42;
const CX = 32;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '香草香煎鱼排',
  category: 'small_prop',
  subCategory: 'tavern_banquet_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.062 }),
  serving: Object.freeze({ portions: 1, style: 'oval_fish_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'fish', 'fillet', 'seared', 'asparagus', 'platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.09, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.09, 0.22]),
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
 * Stamps the elongated sea-green glazed oval ceramic fish platter strictly
 * grounded at gy = 0 (`glazed_ceramic`) and the velvety lemon-butter sauce pool.
 */
function buildSeaGreenFishPlatterAndSauce(g, pal) {
  for (let z = 2; z <= GRID_D - 3; z += 1) {
    for (let x = 2; x <= GRID_W - 3; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;

      // Grounded oval ceramic foot ring at gy = 0
      const footOut = Math.hypot(dx / 22.0, dz / 12.2);
      const footIn = Math.hypot(dx / 18.6, dz / 9.2);
      if (footOut <= 1.0 && footIn >= 1.0) {
        g.set(x, 0, z, pal.seaDeep(x, 0, z), 'glazed_ceramic');
      }

      // Solid oval platter base & well floor (gy = 1..2)
      if (Math.hypot(dx / 24.8, dz / 14.0) <= 1.0) {
        g.set(x, 1, z, pal.seaDeep(x, 1, z), 'glazed_ceramic');
      }
      if (Math.hypot(dx / 26.8, dz / 15.4) <= 1.0) {
        g.set(x, 2, z, pal.seaMid(x, 2, z), 'glazed_ceramic');
      }

      // Upturned sea-green glazed oval rim (gy = 3..4)
      for (let y = 3; y <= 4; y += 1) {
        const dOut = Math.hypot(dx / (28.5 + (y - 3) * 1.1), dz / (16.2 + (y - 3) * 0.9));
        const dIn = Math.hypot(dx / (24.6 + (y - 3) * 1.8), dz / (13.4 + (y - 3) * 1.4));
        if (dOut <= 1.0 && dIn >= 1.0) {
          const isRimLip = y === 4 && dOut >= 0.92;
          const col = isRimLip ? pal.seaRim(x, y, z) : pal.seaLight(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }

      // Velvety pale-gold lemon-butter beurre-blanc sauce pool in the well (gy = 3)
      const sauceR = Math.hypot(dx / 20.5, dz / 10.6);
      if (sauceR <= 1.0) {
        const swirl = Math.sin(dx * 0.35 + dz * 0.45);
        let col = pal.sauceGold(x, 3, z);
        if (sauceR >= 0.88) col = pal.sauceEdge(x, 3, z);
        else if (swirl > 0.35) col = pal.sauceCream(x, 3, z);
        g.set(x, 3, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps five roasted green asparagus spears laid diagonally across the
 * lemon-butter sauce bed (`matte_voxel`).
 */
function buildRoastedAsparagus(g, pal) {
  const spears = [
    { x0: 14, z0: 25, x1: 38, z1: 12 },
    { x0: 17, z0: 27, x1: 41, z1: 14 },
    { x0: 21, z0: 29, x1: 45, z1: 16 },
    { x0: 26, z0: 30, x1: 48, z1: 19 },
    { x0: 31, z0: 30, x1: 50, z1: 22 },
  ];

  for (const sp of spears) {
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const gx = Math.round(sp.x0 + (sp.x1 - sp.x0) * t);
      const gz = Math.round(sp.z0 + (sp.z1 - sp.z0) * t);
      if (gx < 4 || gx >= GRID_W - 4 || gz < 4 || gz >= GRID_D - 4) continue;

      const isChar = (i === 9 || i === 18) && (gx + gz) % 2 === 0;
      let col;
      if (isChar) col = pal.charDark(gx, 4, gz);
      else if (t >= 0.84) col = pal.aspTip(gx, 4, gz);
      else if (t <= 0.22) col = pal.aspBase(gx, 4, gz);
      else col = pal.aspMid(gx, 4, gz);

      g.set(gx, 4, gz, col);
      // Slight rounded volume on the stalk & bud tip
      if (t >= 0.86 || i % 3 === 0) {
        g.set(gx, 5, gz, t >= 0.86 ? pal.aspTip(gx, 5, gz) : pal.aspMid(gx, 5, gz));
      }
    }
  }
}

/**
 * Stamps the pan-seared crisp golden-skinned white river-fish fillet resting
 * atop the asparagus & lemon-butter sauce (`matte_voxel` flaky white flesh +
 * `glazed_ceramic` golden scored seared skin).
 */
function buildSearedFishFillet(g, pal) {
  const fcx = 31;
  const fcz = 20;
  const yaw = -0.12;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  for (let u = -16; u <= 16; u += 1) {
    // Classic river-fish fillet taper: plump shoulder at u < 0 tapering gently to tail at u > 0
    const taper = 1.0 - Math.max(0, u + 4) * 0.028;
    const halfV = Math.max(1.8, 5.6 * taper * Math.sqrt(Math.max(0.05, 1 - (u / 16.5) ** 2)));
    const maxH = Math.max(2, Math.round(4.6 * taper * Math.sqrt(Math.max(0.15, 1 - (u / 17.5) ** 2))));

    const maxV = Math.ceil(halfV);
    for (let v = -maxV; v <= maxV; v += 1) {
      if (Math.abs(v) > halfV) continue;
      const gx = Math.round(fcx + u * cosY - v * sinY);
      const gz = Math.round(fcz + u * sinY + v * cosY);
      if (gx < 4 || gx >= GRID_W - 4 || gz < 4 || gz >= GRID_D - 4) continue;

      const nv = Math.abs(v) / Math.max(1, halfV);
      const localTop = Math.max(1, Math.round(maxH * Math.sqrt(Math.max(0.18, 1 - nv * nv * 0.72))));

      for (let dy = 0; dy <= localTop; dy += 1) {
        const gy = 5 + dy;
        if (gy >= GRID_H - 1) continue;

        if (dy === localTop) {
          // Crisp golden pan-seared fish skin with 4 diagonal score lines (`glazed_ceramic`)
          const scoreLine = Math.abs((u + v * 0.7 + 18) % 7) <= 0.65;
          const n = hash3D(gx * 5, gy, gz * 7, 43);
          let col;
          if (scoreLine) {
            col = pal.skinChar(gx, gy, gz);
          } else if (nv >= 0.76 || n > 0.65) {
            col = pal.skinCrisp(gx, gy, gz);
          } else {
            col = pal.skinGold(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        } else {
          // Flaky tender pearly-white river-fish flesh (`matte_voxel`)
          const flake = (u + dy) % 3 === 0;
          g.set(gx, gy, gz, flake ? pal.fishFlake(gx, gy, gz) : pal.fishWhite(gx, gy, gz));
        }
      }
    }
  }
}

/**
 * Stamps the charred lemon wheel, feathery fresh dill fronds (`matte_voxel`),
 * and glossy brined capers (`glazed_ceramic`).
 */
function buildLemonDillAndCapers(g, pal) {
  // 1. Charred lemon wheel perched diagonally atop the center-left of the fillet
  const lcx = 26;
  const lcy = 10.2;
  const lcz = 19.5;
  const cosP = Math.cos(0.45);
  const sinP = Math.sin(0.45);

  for (let u = -4; u <= 4; u += 1) {
    for (let v = -4; v <= 4; v += 1) {
      const d = Math.hypot(u, v);
      if (d > 3.7) continue;
      const gx = Math.round(lcx + u);
      const gy = Math.round(lcy + v * sinP);
      const gz = Math.round(lcz + v * cosP);
      if (gy < 6 || gy >= GRID_H - 1) continue;

      const isChar = (u === 2 && v === -1) || (u === -2 && v === 2);
      let col;
      if (isChar) col = pal.charDark(gx, gy, gz);
      else if (d >= 2.95) col = pal.lemonRind(gx, gy, gz);
      else if (d >= 2.35 || Math.abs(u) <= 0.4 || Math.abs(v) <= 0.4) col = pal.lemonPith(gx, gy, gz);
      else col = pal.lemonPulp(gx, gy, gz);
      g.set(gx, gy, gz, col);
    }
  }

  // 2. Feathery fresh dill fronds fanned over the golden fish skin & sauce (`matte_voxel`)
  const dillSprigs = [
    [[29, 10, 19], [34, 10, 18], [39, 9, 19]],
    [[32, 10, 20], [36, 10, 22], [41, 9, 23]],
    [[20, 9, 22], [17, 8, 24], [14, 5, 26]],
  ];
  for (const pts of dillSprigs) {
    strand(g, pts, (x, y, z) => pal.dillDeep(x, y, z), 0);
    for (let i = 0; i < pts.length; i += 1) {
      const [px, py, pz] = pts[i];
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = px + ox;
        const nz = pz + oz;
        if (nx > 4 && nx < GRID_W - 4 && nz > 4 && nz < GRID_D - 4) {
          g.set(nx, py, nz, (ox + oz) > 0 ? pal.dillBright(nx, py, nz) : pal.dillDeep(nx, py, nz));
        }
      }
    }
  }

  // 3. Glossy brined capers dotted over the lemon-butter sauce and fish fillet (`glazed_ceramic`)
  const capers = [
    [16, 4, 18], [22, 4, 14], [30, 4, 13], [43, 4, 24],
    [36, 4, 28], [24, 4, 28], [19, 4, 26], [46, 4, 21],
    [31, 10, 21], [37, 9, 19], [22, 9, 20],
  ];
  for (const [cx, cy, cz] of capers) {
    g.set(cx, cy, cz, pal.caperGreen(cx, cy, cz), 'glazed_ceramic');
  }
}

/**
 * Stamps the forged silver fish knife resting along the front rim of the oval
 * fish platter (`metallic_forged`).
 */
function buildSilverFishKnife(g, pal) {
  const kz = 34;
  // Classic curved & notched silver fish-knife blade (x = 19..38, gy = 4..5)
  for (let x = 19; x <= 53; x += 1) {
    if (x <= 37) {
      // Wide curved blade tapering smoothly to a pointed tip at x = 19
      const tipT = Math.min(1, (x - 19) / 6);
      const bladeW = x >= 35 ? 1 : Math.round(1 + tipT);
      for (let dz = 0; dz <= bladeW; dz += 1) {
        const gz = kz - dz;
        const isNotch = x === 35 && dz === 1;
        if (isNotch) continue;
        g.set(x, 5, gz, dz === bladeW ? pal.silverBright(x, 5, gz) : pal.silverMid(x, 5, gz), 'metallic_forged');
      }
    } else if (x <= 40) {
      // Bolster collar resting on the rim
      for (let dz = -1; dz <= 1; dz += 1) {
        g.set(x, 5, kz + dz, pal.silverBright(x, 5, kz + dz), 'metallic_forged');
        g.set(x, 4, kz + dz, pal.silverDark(x, 4, kz + dz), 'metallic_forged');
      }
    } else {
      // Weighted forged silver handle extending along the front-right rim
      const halfW = x >= 49 ? 1 : 0;
      for (let dz = -halfW; dz <= halfW; dz += 1) {
        g.set(x, 5, kz + dz, pal.silverMid(x, 5, kz + dz), 'metallic_forged');
        g.set(x, 4, kz + dz, pal.silverDark(x, 4, kz + dz), 'metallic_forged');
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
    seaDeep: paint('glaze', 0x386963),
    seaMid: paint('glaze', 0x58948c),
    seaLight: paint('glaze', 0x82bfb6),
    seaRim: paint('glaze', 0x2b524d),

    sauceEdge: paint('glaze', 0xe3c259),
    sauceGold: paint('glaze', 0xf5df8c),
    sauceCream: paint('glaze', 0xfaf0c0),

    aspBase: paint('glaze', 0x8cb858),
    aspMid: paint('glaze', 0x3b7d2d),
    aspTip: paint('glaze', 0x224d1d),
    charDark: paint('ashlar', 0x291e16),

    fishWhite: paint('plaster', 0xfaf7f0),
    fishFlake: paint('plaster', 0xebe3d3),
    skinGold: paint('glaze', 0xd9983b),
    skinCrisp: paint('glaze', 0xa8601d),
    skinChar: paint('glaze', 0x5c2e0e),

    lemonRind: paint('glaze', 0xf5d018),
    lemonPith: paint('plaster', 0xfaf5dc),
    lemonPulp: paint('glaze', 0xfaeb78),

    dillDeep: paint('glaze', 0x297528),
    dillBright: paint('glaze', 0x4fb846),
    caperGreen: paint('glaze', 0x465e26),

    silverDark: paint('metal', 0x7d858e),
    silverMid: paint('metal', 0xb2bac2),
    silverBright: paint('metal', 0xe0e6ec),
  };

  // 1. Elongated sea-green glazed oval ceramic fish platter grounded at gy = 0 & lemon-butter sauce
  buildSeaGreenFishPlatterAndSauce(g, pal);

  // 2. Roasted green asparagus spears laid across the sauce bed
  buildRoastedAsparagus(g, pal);

  // 3. Pan-seared crisp golden-skinned white river-fish fillet
  buildSearedFishFillet(g, pal);

  // 4. Charred lemon wheel, fresh dill fronds & brined capers
  buildLemonDillAndCapers(g, pal);

  // 5. Forged silver fish knife resting on the front rim
  buildSilverFishKnife(g, pal);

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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.18, y: 0.078, z: 0.108 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '香草香煎鱼排',
  nameEn: 'Herb Seared Fish Fillet',
  lore: '修长海青釉椭圆瓷鱼盘稳贴桌面，盘底铺陈丝滑柠檬黄油酱与脆烤绿芦笋，上卧金黄酥皮香煎白肉河鱼排，点缀炭烤柠檬片、翠绿莳萝叶与酸豆，盘缘配银质鱼刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'banquet', 'fish', 'fillet', 'seared', 'asparagus', 'platter', 'small_prop']),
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
