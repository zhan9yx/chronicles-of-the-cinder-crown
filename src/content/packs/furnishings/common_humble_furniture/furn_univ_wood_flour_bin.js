/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_wood_flour_bin.js
 * COMMON-09 standalone Rule #9 hollow dry vessel: Slanted-Lid Flour Bin (斜盖松木面粉柜).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_wood_flour_bin';
export const VOXEL_SIZE = 0.015625;
export const DEFAULT_RECIPE = 'flour_heap';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const GRID_W = 54;
const GRID_H = 66;
const GRID_D = 40;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron']);
const PRIMARY_MAT = 'timber';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'box',
    capacity_ml: 45000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.46875,
    min: Object.freeze([-0.32, 0.109375, -0.20]),
    max: Object.freeze([0.32, 0.46875, 0.20]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage_vessel', 'flour_bin', 'container']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'storage_vessel',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'access_front',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.80]),
      contactLocal: Object.freeze([0, 0.47, 0.22]),
      exitLocal: Object.freeze([0, 0, 0.80]),
    }),
  ]),
});

function hash3(x, y, z, seed = 443) {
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

function buildFlourBinGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const pineLight = 0xc99c68;
  const pineBase = 0xae7f4b;
  const pineDark = 0x80572f;
  const ironDark = 0x383d45;
  const ironEdge = 0x5c6470;

  const paintWood = (x, y, z, plankAxis = 'x') => {
    const n = hash3(x, y, z, 449);
    const plankId = plankAxis === 'x' ? Math.floor(x / 7) : Math.floor(y / 6);
    const plankShift = (hash3(plankId, plankAxis === 'x' ? 3 : 7, 0, 541) - 0.5) * 14;
    const along = plankAxis === 'x' ? z : x;
    const grainWave = Math.sin(along * 0.14 + plankId * 1.9 + hash3(plankId, x & 3, y & 3, 547) * 0.6);
    const grainShift = grainWave > 0.55 ? 8 : (grainWave < -0.55 ? -6 : 0);
    const base = plankShift > 3 ? pineLight : pineBase;
    g.set(x, y, z, jitterHex(base, plankShift + grainShift + (n - 0.5) * 14), 'timber');
  };

  // 1. Four sturdy short corner legs (y = 0..4, minY === 0)
  const legXs = [[3, 7], [46, 50]];
  const legZs = [[4, 8], [31, 35]];
  for (const [x0, x1] of legXs) {
    for (const [z0, z1] of legZs) {
      for (let y = 0; y <= 4; y += 1) {
        for (let z = z0; z <= z1; z += 1) {
          for (let x = x0; x <= x1; x += 1) {
            paintWood(x, y, z, 'x');
          }
        }
      }
    }
  }

  // 2. Hollow dry rectangular wooden chest body (x=3..50, z=4..35)
  // Front wall (+Z) height y=30; rear wall (-Z) height y=38
  for (let z = 4; z <= 35; z += 1) {
    const tZ = (z - 4) / 31;
    const topY = Math.round(38 - tZ * 8);
    for (let x = 3; x <= 50; x += 1) {
      const isOuterX = x <= 5 || x >= 48;
      const isOuterZ = z <= 6 || z >= 33;
      const onExtFaceX = (x === 3 || x === 50);
      const onExtFaceZ = (z === 4 || z === 35);
      for (let y = 5; y <= topY; y += 1) {
        const isFloor = y <= 6;
        if (!isFloor && !isOuterX && !isOuterZ) continue;
        // Physically recess exterior plank seams 1 voxel deep away from corners/rims
        const isExtGrooveX = onExtFaceX && y > 6 && y < topY - 1 && z > 6 && z < 33 && (y % 6 === 0);
        const isExtGrooveZ = onExtFaceZ && y > 6 && y < topY - 1 && x > 5 && x < 48 && (x % 7 === 0);
        if (isExtGrooveX || isExtGrooveZ) continue;
        const isInnerSeamX = (x === 4 || x === 49) && y > 6 && (y % 6 === 0);
        const isInnerSeamZ = (z === 5 || z === 34) && y > 6 && (x % 7 === 0);
        if (isInnerSeamX || isInnerSeamZ) {
          g.set(x, y, z, jitterHex(pineDark, (hash3(x, y, z, 451) - 0.5) * 10), 'timber');
        } else {
          paintWood(x, y, z, isOuterX && !isOuterZ ? 'y' : 'x');
        }
      }
    }
  }

  // 2b. Additive forged iron corner L-straps extruded +1 voxel proud outside the bin corners
  for (const y of [8, 9, 26, 27]) {
    const col = (n) => jitterHex(y === 27 ? ironEdge : ironDark, (n - 0.5) * 14);
    for (const [cx, xDir, xLeg] of [[3, -1, [3, 4, 5, 6]], [50, 1, [47, 48, 49, 50]]]) {
      for (const [cz, zDir, zLeg] of [[4, -1, [4, 5, 6, 7]], [35, 1, [32, 33, 34, 35]]]) {
        for (const z of zLeg) {
          g.set(cx + xDir, y, z, col(hash3(cx + xDir, y, z, 457)), 'iron');
        }
        for (const x of xLeg) {
          g.set(x, y, cz + zDir, col(hash3(x, y, cz + zDir, 457)), 'iron');
        }
      }
    }
  }

  // 3. Forged iron strap hinges along rear top edge (z = 3..8, y = 35..41)
  for (const hx0 of [11, 39]) {
    for (let x = hx0; x <= hx0 + 3; x += 1) {
      for (let z = 3; z <= 8; z += 1) {
        for (let y = 35; y <= 41; y += 1) {
          if (z >= 7 && y < 38) continue;
          const n = hash3(x, y, z, 461);
          g.set(x, y, z, jitterHex(y >= 40 ? ironEdge : ironDark, (n - 0.5) * 14), 'iron');
        }
      }
    }
  }

  // 4. Slanted hinged wooden lid propped open ~50 degrees from rear hinge (z=6, y=38)
  const hingeZ = 6;
  const hingeY = 38;
  const lidLen = 30;
  const lidAngle = 0.88; // radians upward from horizontal (+Z -> +Y)
  const cosA = Math.cos(lidAngle);
  const sinA = Math.sin(lidAngle);
  for (let s2 = 0; s2 <= lidLen * 2; s2 += 1) {
    const s = s2 * 0.5;
    const lz0 = hingeZ + s * cosA;
    const ly0 = hingeY + s * sinA;
    for (let th = 0; th <= 1; th += 1) {
      const lz = Math.round(lz0 - th * sinA);
      const ly = Math.round(ly0 + th * cosA);
      if (lz < 0 || lz >= GRID_D || ly < 0 || ly >= GRID_H) continue;
      for (let x = 2; x <= 51; x += 1) {
        paintWood(x, ly, lz, 'x');
      }
    }
    // Additive forged iron edge & hinge straps protruding +1 voxel proud of lid top face
    const pz = Math.round(lz0 - 2 * sinA);
    const py = Math.round(ly0 + 2 * cosA);
    if (pz >= 0 && pz < GRID_D && py >= 0 && py < GRID_H) {
      for (let x = 2; x <= 51; x += 1) {
        const isIronEdge = (x <= 3 || x >= 50) && (s >= 27.5 && s <= 29.5);
        const isHingeTail = (s <= 8.5) && ((x >= 11 && x <= 14) || (x >= 39 && x <= 42));
        if (isIronEdge || isHingeTail) {
          g.set(x, py, pz, jitterHex(isHingeTail ? ironEdge : ironDark, (hash3(x, py, pz, 467) - 0.5) * 14), 'iron');
        }
      }
    }
  }

  // Small iron latch pull on lid front edge
  const latchZ = Math.round(hingeZ + lidLen * cosA) + 1;
  const latchY = Math.round(hingeY + lidLen * sinA);
  for (let x = 25; x <= 28; x += 1) {
    if (g.inBounds(x, latchY, latchZ)) g.set(x, latchY, latchZ, ironEdge, 'iron');
    if (g.inBounds(x, latchY - 1, latchZ)) g.set(x, latchY - 1, latchZ, ironDark, 'iron');
  }

  // 5. Forged iron side stay bar propping the lid open on +X inside wall
  const stayX0 = 47;
  const startZ = 21;
  const startY = 32;
  const endZ = Math.round(hingeZ + 17 * cosA);
  const endY = Math.round(hingeY + 17 * sinA);
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40;
    const sz = Math.round(startZ + (endZ - startZ) * t);
    const sy = Math.round(startY + (endY - startY) * t);
    for (let dx = -1; dx <= 0; dx += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        const wx = stayX0 + dx;
        const wz = sz + dz;
        if (g.inBounds(wx, sy, wz)) {
          g.set(wx, sy, wz, jitterHex(dx === -1 ? ironEdge : ironDark, (hash3(wx, sy, wz, 479) - 0.5) * 12), 'iron');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildFlourBinGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
    dryShell: true,
    dryShellOnly: true,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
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
  name: '斜盖松木面粉柜',
  nameEn: 'Slanted-Lid Flour Bin',
  category: 'furnishing',
  subKind: 'storage_vessel',
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'storage_vessel', 'flour_bin', 'container']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
