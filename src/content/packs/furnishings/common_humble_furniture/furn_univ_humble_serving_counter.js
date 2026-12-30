/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_humble_serving_counter.js
 * COMMON-09 standalone furnishing: Plain Plank Service Counter (朴素木板小柜台).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_humble_serving_counter';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 106;
const GRID_H = 52;
const GRID_D = 42;
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'counter', 'tavern']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'counter',
  surfaceTopY: 0.8125,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: 0, hx: 0.72, hz: 0.24 }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'serve_customer',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.85]),
      contactLocal: Object.freeze([0, 0.8125, 0.28]),
      exitLocal: Object.freeze([0, 0, 0.85]),
    }),
    Object.freeze({
      id: 'serve_clerk',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, -0.85]),
      contactLocal: Object.freeze([0, 0.8125, -0.28]),
      exitLocal: Object.freeze([0, 0, -0.85]),
    }),
  ]),
});

function hash3(x, y, z, seed = 487) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.90) << 8)
    | clampByte((base & 255) + d * 0.78);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[((cell >>> 24) & 0xff) - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildServingCounterGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const woodLight = 0xb58654;
  const woodBase = 0x916439;
  const woodDark = 0x624022;
  const endBase = 0xa87545;
  const endDark = 0x744b28;
  const ironDark = 0x393e46;
  const ironEdge = 0x606874;

  const paintTimber = (x, y, z, horizSeam = false) => {
    const n = hash3(x, y, z, 491);
    const plankId = horizSeam ? Math.floor(z / 8) : Math.floor(x / 9);
    const plankBaseShift = (hash3(plankId, horizSeam ? 1 : 2, 0, 521) - 0.5) * 14;
    const along = horizSeam ? x : y;
    const across = horizSeam ? z : x;
    const grainWave = Math.sin(along * 0.08 + plankId * 2.1 + hash3(plankId, across, 0, 523) * 0.8);
    const grainShift = grainWave > 0.55 ? 8 : (grainWave < -0.55 ? -6 : 0);
    const base = plankBaseShift > 3 ? woodLight : woodBase;
    g.set(x, y, z, jitterHex(base, plankBaseShift + grainShift + (n - 0.5) * 14), 'timber');
  };

  // 1. Overhanging thick plank counter top (y = 48..51, exact 52 voxels = 0.8125m)
  // Physically recess internal plank seam rows on y = 51, darkening y = 50 underneath
  for (let y = 48; y <= 51; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      const isTopSeam = z > 3 && z < GRID_D - 4 && (z % 8 === 0);
      for (let x = 0; x < GRID_W; x += 1) {
        const isEndX = x <= 2 || x >= GRID_W - 3;
        const isEndZ = z <= 1 || z >= GRID_D - 2;
        if (isEndX || isEndZ) {
          const ring = ((x + z + y) % 3 === 0) ? endDark : endBase;
          g.set(x, y, z, jitterHex(ring, (hash3(x, y, z, 499) - 0.5) * 16), 'endgrain');
        } else if (y === 51 && isTopSeam) {
          continue; // physically recessed 1-voxel plank groove
        } else if (y === 50 && isTopSeam) {
          g.set(x, y, z, jitterHex(woodDark, (hash3(x, y, z, 513) - 0.5) * 10), 'timber');
        } else {
          paintTimber(x, y, z, true);
        }
      }
    }
  }

  // 2. Closed left & right side end walls (x = 4..7 and x = 98..101, z = 5..36, y = 0..47)
  // Carve 1-voxel recessed panel cavities on outer faces (x === 4 and x === 101)
  for (const [x0, x1, outerX] of [[4, 7, 4], [98, 101, 101]]) {
    for (let y = 0; y <= 47; y += 1) {
      const inPanelY = (y >= 8 && y <= 20) || (y >= 26 && y <= 40);
      for (let z = 5; z <= 36; z += 1) {
        const inPanelZ = z >= 9 && z <= 32;
        for (let x = x0; x <= x1; x += 1) {
          if (x === outerX && inPanelY && inPanelZ) continue; // recessed panel relief
          paintTimber(x, y, z, false);
        }
      }
    }
  }

  // 3. Paneled customer-facing front facade (+Z side, z = 34..36, y = 0..47)
  for (let y = 0; y <= 47; y += 1) {
    for (let x = 8; x <= 97; x += 1) {
      const isRail = y <= 5 || y >= 42 || (y >= 22 && y <= 24);
      const isStile = ((x - 8) % 22) <= 3 || x >= 94;
      for (let z = 34; z <= 36; z += 1) {
        if (z === 36 && !isRail && !isStile) continue; // recessed panel relief
        paintTimber(x, y, z, false);
      }
    }
  }

  // 3b. Additive forged iron corner L-straps extruded +1 voxel proud outside timber walls
  const strapYs = [6, 7, 42, 43];
  for (const y of strapYs) {
    // Side end outer protrusions (x = 3 on left, x = 102 on right)
    for (const [px, zList] of [
      [3, [5, 6, 7, 8, 33, 34, 35, 36]],
      [102, [5, 6, 7, 8, 33, 34, 35, 36]],
    ]) {
      for (const z of zList) {
        const n = hash3(px, y, z, 503);
        g.set(px, y, z, jitterHex(y % 2 === 0 ? ironEdge : ironDark, (n - 0.5) * 12), 'iron');
      }
    }
    // Front (+Z = 37) and rear corner (-Z = 4) L-strap legs
    for (const x of [4, 5, 6, 7, 8, 9, 10, 95, 96, 97, 98, 99, 100, 101]) {
      const n = hash3(x, y, 37, 509);
      g.set(x, y, 37, jitterHex(y % 2 === 0 ? ironEdge : ironDark, (n - 0.5) * 12), 'iron');
    }
    for (const x of [4, 5, 6, 7, 98, 99, 100, 101]) {
      g.set(x, y, 4, jitterHex(ironDark, (hash3(x, y, 4, 511) - 0.5) * 12), 'iron');
    }
  }

  // 4. Hollow open rear clerk storage shelves (-Z side, z = 6..33 open!)
  for (const shelfY of [4, 24]) {
    for (let y = shelfY; y <= shelfY + 2; y += 1) {
      for (let z = 6; z <= 33; z += 1) {
        for (let x = 8; x <= 97; x += 1) {
          paintTimber(x, y, z, true);
        }
      }
    }
  }
  // Center vertical storage divider
  for (let y = 4; y <= 47; y += 1) {
    for (let z = 7; z <= 33; z += 1) {
      for (let x = 51; x <= 54; x += 1) {
        paintTimber(x, y, z, false);
      }
    }
  }
  // Rear corner support feet down to y = 0
  for (const [x0, x1] of [[48, 57]]) {
    for (let y = 0; y <= 3; y += 1) {
      for (let z = 6; z <= 10; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          paintTimber(x, y, z, false);
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildServingCounterGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_common_humble_furniture',
  name: '朴素木板小柜台',
  nameEn: 'Plain Plank Service Counter',
  category: 'furnishing',
  subKind: 'counter',
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'counter', 'tavern']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
