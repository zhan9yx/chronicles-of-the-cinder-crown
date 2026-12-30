/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_stacked_roof_shingles.js
 * COMMON-10 prop.yard: Stacked Spare Roof Shingles (备用木瓦叠放垛).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_stacked_roof_shingles';
export const VOXEL_SIZE = 0.02;

const MAT_KEYS = Object.freeze(['tile', 'timber']);
const GRID_W = 48; // 0.96m
const GRID_H = 30; // 0.60m
const GRID_D = 38; // 0.76m

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'roof_shingles', 'pallet_stack']),
    mounts: Object.freeze(['ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.yard',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  return (clampByte(((baseHex >>> 16) & 0xff) + d) << 16)
    | (clampByte(((baseHex >>> 8) & 0xff) + d) << 8)
    | clampByte((baseHex & 0xff) + d);
}

function buildShinglesGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const RUNNER_DARK = 0x563c24;
  const SLAT_MID = 0x7b5836;
  const SLAT_LIGHT = 0x926b44;
  const STAKE_WOOD = 0x684829;
  const BATTEN_CORD = 0x876a45;

  const TILE_BASE = [0x8b6745, 0x7c5a3a, 0x6f4f32, 0x96724e, 0x6a503a];

  // Low pallet skid with 3 runner channels along X (open air gaps between runners!)
  // Runners at z=3..6, z=17..20, z=31..34, y=0..2, x=2..45
  for (const [z0, z1] of [[3, 6], [17, 20], [31, 34]]) {
    for (let y = 0; y <= 2; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = 2; x <= 45; x += 1) {
          g.set(x, y, z, jitterHex(RUNNER_DARK, 10, hash3(x, y, z, 3)), 'timber');
        }
      }
    }
  }

  // Pallet top deck slats running across Z with 2-voxel air gaps along X
  for (let x = 3; x <= 44; x += 6) {
    for (let dx = 0; dx < 4; dx += 1) {
      const px = x + dx;
      if (px > 45) continue;
      for (let z = 2; z <= 35; z += 1) {
        const c = (dx === 0 || dx === 3) ? SLAT_LIGHT : SLAT_MID;
        g.set(px, 3, z, jitterHex(c, 11, hash3(px, 3, z, 7)), 'timber');
      }
    }
  }

  // Side timber containment stakes (2 per side, rising past lower bundles)
  const stakePositions = [
    [2, 5, 22], [2, 32, 20],
    [45, 5, 19], [45, 32, 21],
  ];
  for (const [sx, sz, hMax] of stakePositions) {
    for (let y = 0; y <= hMax; y += 1) {
      g.set(sx, y, sz, jitterHex(STAKE_WOOD, 10, hash3(sx, y, sz, 11)), 'timber');
      g.set(sx, y, sz + 1, jitterHex(STAKE_WOOD, 10, hash3(sx, y, sz + 1, 13)), 'timber');
    }
  }

  // Cross batten tie cleats linking front & back stakes horizontally on each end
  for (const sx of [2, 45]) {
    for (let z = 5; z <= 33; z += 1) {
      g.set(sx, 11, z, jitterHex(BATTEN_CORD, 9, hash3(sx, 11, z, 17)), 'timber');
    }
  }

  // Helper to lay one stacked bundle of overlapping tapered wooden/terracotta-toned roof shingles
  function placeShingleBundle(xStart, xEnd, zStart, zEnd, yBase, courses, seedBase, shiftPerCourse = 0) {
    for (let c = 0; c < courses; c += 1) {
      const y = yBase + c * 2;
      const sxOff = Math.round(c * shiftPerCourse);
      const jitterZ = (c % 2 === 0 ? 0 : 1);
      // Individual shingle widths along X separated by crisp 1v kerf grooves every 5..6 vox
      let x = xStart + sxOff;
      let shingleIdx = 0;
      while (x < xEnd) {
        const w = 4 + (hash3(x, c, seedBase, 19) > 0.45 ? 1 : 0);
        const x1 = Math.min(xEnd, x + w - 1);
        const baseCol = TILE_BASE[(shingleIdx + c + seedBase) % TILE_BASE.length];
        const overHangZ = Math.round((hash3(shingleIdx, c, seedBase, 23) - 0.5) * 2);

        for (let px = x; px <= x1; px += 1) {
          for (let pz = zStart + jitterZ; pz <= zEnd + overHangZ; pz += 1) {
            if (pz < 2 || pz > 35 || px < 3 || px > 44) continue;
            // Lower course layer (full)
            g.set(px, y, pz, jitterHex(baseCol, 12, hash3(px, y, pz, seedBase + 29)), 'tile');
            // Upper overlapping step layer (recessed at front edge by 1v for real 3D shingle lip!)
            if (y + 1 < GRID_H - 1 && pz <= zEnd + overHangZ - 1 && ((px + c) % 3 !== 0 || pz < zEnd + overHangZ - 2)) {
              const colTop = jitterHex(baseCol, 10, hash3(px, y + 1, pz, seedBase + 31));
              g.set(px, y + 1, pz, colTop, 'tile');
            }
          }
        }
        x += w + (shingleIdx % 2 === 0 ? 1 : 0);
        shingleIdx += 1;
      }
      // Thin spacer lath/sticker strip under every 3rd course for drying airflow
      if (c > 0 && c % 3 === 0) {
        for (let px = Math.max(3, xStart + sxOff); px <= Math.min(44, xEnd); px += 1) {
          g.set(px, y - 1, zStart + 4, jitterHex(SLAT_MID, 9, hash3(px, y - 1, zStart + 4, 37)), 'timber');
          g.set(px, y - 1, zEnd - 4, jitterHex(SLAT_MID, 9, hash3(px, y - 1, zEnd - 4, 41)), 'timber');
        }
      }
    }
  }

  // 3 stepped bundles: tall rear-left stack, medium right stack, low front leaning stack
  placeShingleBundle(4, 24, 4, 19, 4, 12, 101, 0);
  placeShingleBundle(26, 44, 5, 20, 4, 9, 202, -0.15);
  placeShingleBundle(6, 26, 20, 34, 4, 6, 303, 0.2);

  // One small angled spare bundle resting atop the front right pallet corner
  for (let i = 0; i < 6; i += 1) {
    const y = 4 + Math.floor(i * 1.1);
    const z0 = 22 + i;
    const z1 = Math.min(34, 31 + Math.floor(i * 0.4));
    for (let px = 28; px <= 41; px += 1) {
      if (px === 34) continue; // split between two shingle rows
      for (let pz = z0; pz <= z1; pz += 1) {
        const col = TILE_BASE[(px > 34 ? 1 : 0) + (i % 3)];
        g.set(px, y, pz, jitterHex(col, 11, hash3(px, y, pz, 404)), 'tile');
        if (y + 1 < GRID_H && pz <= z1 - 1) {
          g.set(px, y + 1, pz, jitterHex(col, 10, hash3(px, y + 1, pz, 405)), 'tile');
        }
      }
    }
  }

  // Bind tallest bundle with a proud timber strap/batten cleat across top
  for (let z = 5; z <= 18; z += 1) {
    g.set(14, 28, z, jitterHex(BATTEN_CORD, 9, hash3(14, 28, z, 501)), 'timber');
  }
  for (let y = 4; y <= 28; y += 1) {
    g.set(14, y, 5, jitterHex(BATTEN_CORD, 9, hash3(14, y, 5, 502)), 'timber');
    g.set(14, y, 18, jitterHex(BATTEN_CORD, 9, hash3(14, y, 18, 503)), 'timber');
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src, primaryKey = 'timber') {
  const nw = Math.max(2, Math.ceil(src.dimX / 2));
  const nh = Math.max(2, Math.ceil(src.dimY / 2));
  const nd = Math.max(2, Math.ceil(src.dimZ / 2));
  const out = grid(nw, nh, nd, src.voxelSize * 2);
  out.materialKeys = [primaryKey];
  out._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = y * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = z * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = y === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) out.set(x, y, z, chosenHex, chosenMat);
      }
    }
  }
  out.pruneFloatingVoxels();
  return out;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g0 = buildShinglesGrid();
  const g = lod >= 1 ? downsample2x(g0, 'timber') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
    grid: g,
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'yard_clutter',
  standardId: 'prop.yard',
  voxelSizeMeters: VOXEL_SIZE,
  name: '备用木瓦叠放垛',
  nameEn: 'Stacked Spare Roof Shingles',
  displayNameZh: '备用木瓦叠放垛',
  displayNameEn: 'Stacked Spare Roof Shingles',
  materialKeys: MAT_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
