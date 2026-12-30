import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_slatted_supply_crate';
export const VOXEL_SIZE = 0.015625;

function hash3(x, y, z, seed = 811) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.78)));
  return (r << 16) | (g << 8) | b;
}

function buildCrateGrid() {
  const dimX = 54;
  const dimY = 40;
  const dimZ = 40;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0xa77d4e;
  const woodDark = 0x7c5832;
  const woodLight = 0xc09665;
  const egBase = 0x8b6238;
  const egRing = 0x674626;

  const x0 = 2, x1 = 51;
  const z0 = 2, z1 = 37;
  const topY = 36;

  // 1. Two bottom skid runners (y = 0..2)
  for (const [sz0, sz1] of [[z0 + 2, z0 + 6], [z1 - 6, z1 - 2]]) {
    for (let x = x0; x <= x1; x++) {
      for (let z = sz0; z <= sz1; z++) {
        for (let y = 0; y <= 2; y++) {
          const h = hash3(x, y, z, 11);
          const d = Math.round((h - 0.5) * 20);
          const isEnd = (x === x0 || x === x1);
          g.set(x, y, z, jitterHex(isEnd ? egBase : woodDark, d), isEnd ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // 2. Slatted hollow crate floor (y = 3..4) with 2-voxel gaps
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const zMod = (z - z0) % 7;
      if (zMod >= 5) continue;
      for (let y = 3; y <= 4; y++) {
        const h = hash3(x, y, z, 17);
        const d = Math.round((h - 0.5) * 22);
        g.set(x, y, z, jitterHex(y === 3 ? woodDark : woodBase, d), 'timber');
      }
    }
  }

  // 3. Four corner posts (y = 3..36) with exposed endgrain top faces
  for (const [px0, px1] of [[x0, x0 + 3], [x1 - 3, x1]]) {
    for (const [pz0, pz1] of [[z0, z0 + 3], [z1 - 3, z1]]) {
      for (let x = px0; x <= px1; x++) {
        for (let z = pz0; z <= pz1; z++) {
          for (let y = 3; y <= topY; y++) {
            const h = hash3(x, y, z, 29);
            const d = Math.round((h - 0.5) * 20);
            const isTop = y === topY || y === topY - 1;
            if (isTop) {
              const isInner = (x === px0 + 1 || x === px0 + 2) && (z === pz0 + 1 || z === pz0 + 2);
              g.set(x, y, z, jitterHex(isInner ? egRing : egBase, d), 'endgrain');
            } else {
              g.set(x, y, z, jitterHex(woodDark, d), 'timber');
            }
          }
        }
      }
    }
  }

  // 4. Horizontal exterior slats with genuine 2-voxel ventilation gaps
  const slatBands = [[5, 8], [11, 14], [17, 20], [23, 26], [29, 32], [34, 36]];
  for (const [sy0, sy1] of slatBands) {
    for (let y = sy0; y <= sy1; y++) {
      // Front & Back slats
      for (let x = x0; x <= x1; x++) {
        for (const z of [z0, z0 + 1, z1 - 1, z1]) {
          const h = hash3(x, y, z, 41);
          const d = Math.round((h - 0.5) * 22);
          const isEnd = x === x0 || x === x1;
          const base = y === sy1 ? woodLight : woodBase;
          g.set(x, y, z, jitterHex(isEnd ? egBase : base, d), isEnd ? 'endgrain' : 'timber');
        }
      }
      // Left & Right slats
      for (let z = z0 + 2; z <= z1 - 2; z++) {
        for (const x of [x0, x0 + 1, x1 - 1, x1]) {
          const h = hash3(x, y, z, 53);
          const d = Math.round((h - 0.5) * 22);
          const base = y === sy1 ? woodLight : woodBase;
          g.set(x, y, z, jitterHex(base, d), 'timber');
        }
      }
    }
  }

  // 5. Diagonal timber brace slats inside front & back walls
  for (let i = 0; i <= 29; i++) {
    const y = 5 + i;
    const xF = x0 + 4 + Math.round((i / 29) * (x1 - x0 - 8));
    const xB = x1 - 4 - Math.round((i / 29) * (x1 - x0 - 8));
    for (let dx = -1; dx <= 1; dx++) {
      const h1 = hash3(xF + dx, y, z1 - 2, 67);
      g.set(xF + dx, y, z1 - 2, jitterHex(woodDark, Math.round((h1 - 0.5) * 18)), 'timber');
      const h2 = hash3(xB + dx, y, z0 + 2, 71);
      g.set(xB + dx, y, z0 + 2, jitterHex(woodDark, Math.round((h2 - 0.5) * 18)), 'timber');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'storage',
  mountType: 'ground',
  surfaceTags: ['floor', 'warehouse', 'market', 'dock'],
  voxelSizeMeters: VOXEL_SIZE,
  interactionSockets: [
    {
      id: 'access_front',
      action: 'inspect',
      approachLocal: [0, 0, 0.72],
      contactLocal: [0, 0.42, 0.25],
      exitLocal: [0, 0, 0.75],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['furnishing', 'storage', 'crate', 'slatted', 'timber', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildCrateGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta };
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'storage',
  displayNameZh: '条板粗木储物箱',
  displayNameEn: 'Slatted Wooden Crate',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'endgrain'],
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
