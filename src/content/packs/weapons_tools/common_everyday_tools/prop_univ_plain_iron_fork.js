import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_plain_iron_fork';
export const VOXEL_SIZE = 0.005;

function hash3(x, y, z, seed = 709) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + d));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 1.05)));
  return (r << 16) | (g << 8) | b;
}

function buildForkGrid() {
  const dimX = 48;
  const dimY = 14;
  const dimZ = 22;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const ironBase = 0x5c626a;
  const ironBright = 0x7b828c;
  const ironDark = 0x3b4047;
  const woodBase = 0x8b623c;
  const woodDark = 0x624227;
  const woodLight = 0xa77c52;

  const cz = 11;

  // 1. Two tapered forged iron tines (x = 2..16), resting lightly arched from y=1..0
  for (let x = 2; x <= 16; x++) {
    const ty = x <= 5 ? 1 : (x <= 12 ? 0 : 1);
    const zOffset = x <= 6 ? 2 : 3;
    const hBase = Math.round((hash3(x, ty, cz, 11) - 0.5) * 20);
    const col = x <= 4 ? ironBright : (x % 3 === 0 ? ironDark : ironBase);

    for (const dir of [-1, 1]) {
      const z = cz + dir * zOffset;
      g.set(x, ty, z, jitterHex(col, hBase), 'iron');
      if (x >= 10) {
        g.set(x, ty + 1, z, jitterHex(ironBright, hBase), 'iron');
      }
      // Subtle shoulder connection near x=13..16
      if (x >= 14) {
        g.set(x, ty, z - dir, jitterHex(ironBase, hBase), 'iron');
      }
    }
  }

  // 2. Arched fork shoulder / crotch bridge (x = 15..19)
  for (let x = 15; x <= 19; x++) {
    const hw = x === 15 ? 3 : (x <= 17 ? 3 : 2);
    const yBase = x >= 17 ? 1 : 0;
    for (let z = cz - hw; z <= cz + hw; z++) {
      for (let y = yBase; y <= yBase + 1; y++) {
        const h = hash3(x, y, z, 23);
        const d = Math.round((h - 0.5) * 22);
        g.set(x, y, z, jitterHex(y > yBase ? ironBright : ironDark, d), 'iron');
      }
    }
  }

  // 3. Cambered forged neck & bolster (x = 19..26)
  for (let x = 19; x <= 26; x++) {
    const hw = x >= 24 ? 1 : 1;
    const yBase = x >= 22 ? 2 : 1;
    for (let z = cz - hw; z <= cz + hw; z++) {
      const h = hash3(x, yBase, z, 37);
      const d = Math.round((h - 0.5) * 22);
      g.set(x, yBase, z, jitterHex(ironDark, d), 'iron');
      g.set(x, yBase + 1, z, jitterHex(ironBase, d), 'iron');
      if (x === 25 || x === 26) {
        // Bolster collar
        g.set(x, yBase - 1, z, jitterHex(ironDark, d), 'iron');
        g.set(x, yBase + 2, z, jitterHex(ironBright, d), 'iron');
      }
    }
  }

  // 4. Full-tang iron core + riveted timber grip scales (x = 27..45)
  for (let x = 27; x <= 45; x++) {
    const t = (x - 27) / 18;
    const hw = t > 0.72 ? 2 : (t > 0.2 ? 2 : 1);
    const yCenter = 2;
    const isRivet = (x === 31 || x === 37 || x === 42);

    // Iron center tang visible along top/bottom and butt
    for (let z = cz - hw; z <= cz + hw; z++) {
      const h = hash3(x, yCenter, z, 53);
      const d = Math.round((h - 0.5) * 18);
      if (x === 45 && Math.abs(z - cz) > 1) continue;
      g.set(x, yCenter, z, jitterHex(x === 45 ? ironDark : ironBase, d), 'iron');
    }

    // Timber scales above and below tang
    for (const sideY of [-1, 1]) {
      const y = yCenter + sideY;
      for (let z = cz - hw; z <= cz + hw; z++) {
        if (x >= 44 && Math.abs(z - cz) === 2) continue;
        const h = hash3(x, y, z, 67);
        const d = Math.round((h - 0.5) * 24);
        if (isRivet && z === cz) {
          g.set(x, y, z, jitterHex(ironBright, 12), 'iron');
        } else {
          const wBase = sideY > 0 ? woodLight : woodDark;
          g.set(x, y, z, jitterHex(h > 0.68 ? woodBase : wBase, d), 'timber');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  mountType: 'tabletop',
  surfaceTags: ['table', 'counter', 'shelf', 'kitchen'],
  voxelSizeMeters: VOXEL_SIZE,
};

export const atomicSpec = {
  item: {
    mounts: ['tabletop', 'hand_R'],
    tags: ['dish_tableware', 'utensil', 'fork', 'iron', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildForkGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid };
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'dish_tableware',
  standardId: 'prop.dish_tableware',
  subKind: 'kitchen_tool',
  displayNameZh: '双齿铁制餐叉',
  displayNameEn: 'Plain Two-Prong Iron Fork',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['iron', 'timber'],
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
