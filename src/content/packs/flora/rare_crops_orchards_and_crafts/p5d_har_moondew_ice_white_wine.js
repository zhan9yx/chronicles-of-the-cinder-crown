/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_moondew_ice_white_wine.js
 * Session 5 Phase 5 (Wave P5F12 / Seat neon04) standalone dish_tableware module:
 * `c9_har_moondew_ice_white_wine` (`pack_c9_rare_crops_orchards_and_crafts`).
 *
 * Moondew Late-Frost Ice White Wine (月露冰白酿):
 * - Dark frost-slate serving tray strictly grounded at y = 0 (`matte_voxel`)
 *   framed by a raised silver-plated gallery rim (`metallic_forged`).
 * - Flared silver-plated twin-ring ice bucket (`metallic_forged`) heaped with
 *   glistening faceted crushed ice cubes (`translucent_crystal`), cradling a
 *   slender tilted emerald-green glass ice-wine bottle with a crescent-moon
 *   ivory label (`glazed_ceramic`) and gleaming silver foil neck capsule.
 * - Paired with two stemmed crystal wine glasses filled with luminous pale
 *   golden-green ice white wine (`translucent_crystal`) and a frosted cluster
 *   of silver-white moondew grapes (`glazed_ceramic` + `matte_voxel` stem).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c9_har_moondew_ice_white_wine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 44;
const GRID_D = 38;
const TRAY_CX = 29;
const TRAY_CZ = 19;
const BUCK_CX = 18;
const BUCK_CZ = 19;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '月露冰白酿',
  nameEn: 'Moondew Late-Frost Ice White Wine',
  category: 'small_prop',
  subCategory: 'chilled_ice_wine_service',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 2, style: 'silver_ice_bucket_wine_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'wine',
      'ice_wine',
      'moondew',
      'ice_bucket',
      'silver',
      'crystal',
      'grapes',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.25, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.25, 0.22]),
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
 * Stamps the dark frost-slate serving tray base grounded strictly at gy = 0..1
 * (`matte_voxel`) framed by a gleaming silver-plated gallery rim (`metallic_forged`).
 */
function buildSilverRimmedTray(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 25.8 : 26.8;
    const hz = y === 0 ? 15.6 : 16.6;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const d = roundedRectSDF(x, z, TRAY_CX, TRAY_CZ, hx, hz, 3.8);
        if (d > 0) continue;

        const isRim = d >= -1.7;
        if (y === 2 && !isRim) continue;

        if (isRim && y >= 1) {
          const col = y === 2 ? pal.silverBright(x, y, z) : pal.silverMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
          continue;
        }

        const n = hash3D(x, y, z, 29);
        const col = y === 0 ? pal.slateDark(x, y, z)
          : (n > 0.72 ? pal.slateLight(x, y, z) : pal.slateMid(x, y, z));
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the flared silver-plated twin-ring ice bucket (`metallic_forged`,
 * gy = 2..20), heaped glistening crushed ice cubes (`translucent_crystal`),
 * and the slender tilted emerald-green glass ice-wine bottle (`gy = 14..41`).
 */
function buildIceBucketAndWineBottle(g, pal) {
  // 1. Stepped silver pedestal base & flared ice bucket body (gy = 2..20)
  const bucketProfile = [
    [2, 7.6, 0], [3, 7.0, 0], [4, 6.4, 0],
    [5, 7.2, 5.2], [6, 7.6, 6.0], [7, 8.0, 6.5],
    [8, 8.3, 6.8], [9, 8.6, 7.1], [10, 8.9, 7.4],
    [11, 9.1, 7.6], [12, 9.4, 7.8], [13, 9.4, 7.9],
    [14, 9.6, 8.1], [15, 9.8, 8.3], [16, 10.0, 8.5],
    [17, 10.1, 8.6], [18, 10.3, 8.8], [19, 10.6, 9.0],
    [20, 10.8, 9.3],
  ];

  for (const [y, rOut, rIn] of bucketProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = BUCK_CX + dx;
        const z = BUCK_CZ + dz;

        const isBeadBand = y === 12 || y === 19 || y === 20;
        const isInner = rIn > 0 && r <= rIn + 0.9;
        let col = pal.silverMid(x, y, z);
        if (isBeadBand) col = pal.silverBright(x, y, z);
        else if (isInner || y === 2) col = pal.silverDark(x, y, z);
        else if ((Math.floor(Math.atan2(dz, dx) * 6) + y) % 5 === 0) col = pal.silverBright(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 2. Twin hanging silver ring handles on -Z and +Z sides of the bucket (gy = 13..17)
  for (const side of [-1, 1]) {
    const zRing = BUCK_CZ + side * 11;
    // Stud boss attaching ring to bucket wall
    g.set(BUCK_CX, 16, BUCK_CZ + side * 10, pal.silverBright(BUCK_CX, 16, BUCK_CZ + side * 10), 'metallic_forged');
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const rr = Math.hypot(dx, dy);
        if (rr < 1.2 || rr > 2.3) continue;
        const x = BUCK_CX + dx;
        const y = 15 + dy;
        if (zRing < 1 || zRing >= GRID_D - 1) continue;
        g.set(x, y, zRing, dy >= 0 ? pal.silverBright(x, y, zRing) : pal.silverDark(x, y, zRing), 'metallic_forged');
      }
    }
  }

  // 3. Heaped glistening faceted crushed ice cubes inside the bucket (`translucent_crystal`, gy = 14..21)
  for (let y = 14; y <= 21; y += 1) {
    const rLim = y <= 18 ? 8.4 : (y === 19 ? 8.8 : (y === 20 ? 8.2 : 6.4));
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const x = BUCK_CX + dx;
        const z = BUCK_CZ + dz;
        const cubeN = hash3D(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 67);
        if (y >= 20 && cubeN < 0.42) continue;
        const col = cubeN > 0.72 ? pal.iceBright(x, y, z)
          : (cubeN > 0.38 ? pal.iceClear(x, y, z) : pal.iceBlue(x, y, z));
        g.set(x, y, z, col, 'translucent_crystal');
      }
    }
  }

  // 4. Slender tilted emerald-green glass ice-wine bottle nestled in the ice (gy = 14..41)
  // Axis runs from base (20.5, 14.0, 19.0) tilting toward -X to top (11.5, 41.0, 19.0)
  const bx0 = 20.5;
  const by0 = 14.0;
  const bz0 = 19.0;
  const dxAxis = -9.0;
  const dyAxis = 27.0;
  const axisLen = Math.hypot(dxAxis, dyAxis);
  const ux = dxAxis / axisLen;
  const uy = dyAxis / axisLen;
  // Perpendicular vector in XY plane
  const px = -uy;
  const py = ux;

  for (let s = 0; s <= Math.ceil(axisLen); s += 0.5) {
    const t = s / axisLen;
    // Rhine/Alsace slender tapered ice-wine bottle profile
    let rLim;
    if (t < 0.56) {
      rLim = 3.7;
    } else if (t < 0.74) {
      const u = (t - 0.56) / 0.18;
      rLim = 3.7 - u * 1.9;
    } else if (t < 0.96) {
      rLim = 1.8;
    } else {
      rLim = 2.05; // subtle lip ring
    }

    const cx = bx0 + ux * s;
    const cy = by0 + uy * s;
    const span = Math.ceil(rLim) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dp = -span; dp <= span; dp += 1) {
        const r = Math.hypot(dp, dz);
        if (r > rLim) continue;
        const gx = Math.round(cx + px * dp);
        const gy = Math.round(cy + py * dp);
        const gz = Math.round(bz0 + dz);
        if (gx < 2 || gx >= GRID_W - 2 || gy < 13 || gy >= GRID_H - 1 || gz < 2 || gz >= GRID_D - 2) continue;

        // Gleaming silver foil capsule wrapping upper neck & cork (t >= 0.78)
        if (t >= 0.78) {
          const isNeckBand = t <= 0.82;
          const col = isNeckBand ? pal.silverDark(gx, gy, gz) : pal.silverBright(gx, gy, gz);
          g.set(gx, gy, gz, col, 'metallic_forged');
          continue;
        }

        // Crescent-moon ivory-and-silver wine label on +Z front face (t in 0.28..0.52)
        if (t >= 0.28 && t <= 0.52 && dz >= rLim - 1.1 && Math.abs(dp) <= 2.4) {
          const inMoon = Math.hypot(dp - 0.2, (t - 0.40) * 14) <= 1.25
            && Math.hypot(dp - 0.9, (t - 0.40) * 14) > 0.95;
          const col = inMoon ? pal.labelGoldMoon(gx, gy, gz)
            : (Math.abs(dp) >= 2.0 ? pal.labelBorder(gx, gy, gz) : pal.labelIvory(gx, gy, gz));
          g.set(gx, gy, gz, col, 'glazed_ceramic');
          continue;
        }

        // Emerald-green glass bottle shell & luminous pale golden-green wine core
        const isWall = r >= rLim - 1.05;
        const col = isWall
          ? (dp > 1.2 ? pal.bottleGreenLight(gx, gy, gz) : pal.bottleGreenDeep(gx, gy, gz))
          : pal.wineGoldGreen(gx, gy, gz);
        g.set(gx, gy, gz, col, 'translucent_crystal');
      }
    }
  }
}

/**
 * Stamps one stemmed crystal white-wine glass filled with luminous pale
 * golden-green moondew ice wine (`translucent_crystal`, gy = 2..21).
 */
function stampCrystalWineGlass(g, cx, cz, pal) {
  // 1. Clear crystal circular foot (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rLim = y === 2 ? 3.8 : 2.3;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > rLim) continue;
        g.set(cx + dx, y, cz + dz, pal.crystalClear(cx + dx, y, cz + dz), 'translucent_crystal');
      }
    }
  }

  // 2. Slender crystal stem (gy = 4..10)
  for (let y = 4; y <= 10; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) > 1.0) continue;
        g.set(cx + dx, y, cz + dz, pal.crystalHighlight(cx + dx, y, cz + dz), 'translucent_crystal');
      }
    }
  }

  // 3. Tall white-wine crystal tulip bowl filled with golden-green ice wine (gy = 11..21)
  const bowlProfile = [
    [11, 2.4], [12, 3.5], [13, 4.1], [14, 4.4], [15, 4.5],
    [16, 4.5], [17, 4.4], [18, 4.3], [19, 4.2], [20, 4.1], [21, 4.1],
  ];
  for (const [y, rOut] of bowlProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;
        const isWall = r >= rOut - 1.05 || y === 11;

        if (y >= 12 && y <= 17 && !isWall) {
          const col = y === 17 ? pal.wineBright(x, y, z) : pal.wineGoldGreen(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (isWall) {
          const col = y >= 19 ? pal.crystalHighlight(x, y, z) : pal.crystalClear(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Stamps a small frosted cluster of silver-white moondew grapes with a curved
 * woody vine stem resting on the front-right of the serving tray.
 */
function buildFrostedMoondewGrapes(g, pal) {
  const grapes = [
    [33, 3, 25, 1.55], [36, 3, 24, 1.6], [39, 3, 25, 1.55],
    [34, 3, 28, 1.55], [37, 3, 27, 1.6], [40, 3, 28, 1.5],
    [36, 3, 30, 1.5], [35, 5, 26, 1.55], [38, 5, 26, 1.55],
    [37, 5, 28, 1.45], [36, 6, 26, 1.35],
  ];

  for (let i = 0; i < grapes.length; i += 1) {
    const [gx0, gy0, gz0, rLim] = grapes[i];
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy, dz) > rLim) continue;
          const x = gx0 + dx;
          const y = gy0 + dy;
          const z = gz0 + dz;
          const col = dy >= 1 ? pal.grapeFrost(x, y, z)
            : (i % 2 === 0 ? pal.grapeSilver(x, y, z) : pal.grapeJade(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Short curved woody grapevine stem crowning the cluster
  strand(
    g,
    [[36, 7, 25], [35, 8, 24], [33, 8, 23]],
    (x, y, z) => pal.vineStem(x, y, z),
    0,
    'matte_voxel',
  );
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    slateDark: paint('ashlar', 0x1e2430),
    slateMid: paint('ashlar', 0x2c3545),
    slateLight: paint('ashlar', 0x414d63),

    silverDark: paint('metal', 0x7c8694),
    silverMid: paint('metal', 0xb8c2cf),
    silverBright: paint('metal', 0xe8eff7),

    iceBlue: paint('glaze', 0x9ed6f0),
    iceClear: paint('glaze', 0xd1effc),
    iceBright: paint('glaze', 0xf2fbff),

    bottleGreenDeep: paint('glaze', 0x1b5e36),
    bottleGreenLight: paint('glaze', 0x358c52),

    labelIvory: paint('glaze', 0xf2efe4),
    labelBorder: paint('glaze', 0x5c738f),
    labelGoldMoon: paint('glaze', 0xd9b84e),

    crystalClear: paint('glaze', 0xd9eef7),
    crystalHighlight: paint('glaze', 0xf2faff),

    wineGoldGreen: paint('glaze', 0xc9e368),
    wineBright: paint('glaze', 0xe8fa9b),

    grapeJade: paint('glaze', 0xb5d9cf),
    grapeSilver: paint('glaze', 0xd6ebe6),
    grapeFrost: paint('glaze', 0xf2faf8),
    vineStem: paint('timber', 0x4f3b26),
  };

  // 1. Silver-rimmed dark frost-slate serving tray grounded strictly at gy = 0
  buildSilverRimmedTray(g, pal);

  // 2. Silver-plated twin-ring ice bucket, crushed ice & tilted emerald ice-wine bottle
  buildIceBucketAndWineBottle(g, pal);

  // 3. Two stemmed crystal wine glasses filled with luminous golden-green ice wine
  stampCrystalWineGlass(g, 38, 12, pal);
  stampCrystalWineGlass(g, 46, 21, pal);

  // 4. Small frosted cluster of silver-white moondew grapes on the front-right tray
  buildFrostedMoondewGrapes(g, pal);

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
  max: Object.freeze({ x: 0.159, y: 0.252, z: 0.099 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '月露冰白酿',
  nameEn: 'Moondew Late-Frost Ice White Wine',
  lore: '霜夜采摘银镜月露葡萄带冰压榨陈酿，修长绿玻瓶内酒液澄澈微泛金绿，入口冰爽清甜满溢白桃梨香。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'wine',
    'ice_wine',
    'moondew',
    'ice_bucket',
    'silver',
    'crystal',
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
