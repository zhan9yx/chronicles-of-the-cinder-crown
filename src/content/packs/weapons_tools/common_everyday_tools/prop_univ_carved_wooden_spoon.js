import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_carved_wooden_spoon';
export const VOXEL_SIZE = 0.005;

function hash3(x, y, z, seed = 701) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.85)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.7)));
  return (r << 16) | (g << 8) | b;
}

function buildSpoonGrid() {
  const dimX = 48;
  const dimY = 14;
  const dimZ = 22;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const timberBase = 0xa97e50;
  const timberDark = 0x7e5a34;
  const timberLight = 0xc19868;
  const endgrainBase = 0x8d653c;
  const endgrainRing = 0x6c4b2a;

  const cz = 11;

  // 1. Hand-carved hollow oval bowl (x = 2..16, concave dry interior, resting on y = 0)
  for (let x = 2; x <= 16; x++) {
    for (let z = 4; z <= 18; z++) {
      const nx = (x - 9.0) / 7.2;
      const nz = (z - cz) / 6.6;
      const r2 = nx * nx + nz * nz;
      if (r2 > 1.0) continue;

      const r = Math.sqrt(r2);
      // Outer bottom curves up toward rim
      const outerY = r > 0.86 ? 2 : (r > 0.62 ? 1 : 0);
      // Rim rises gently to y=4..5, inner cavity hollowed down to y=1..2
      const rimY = 4 + (x <= 5 ? 0 : 0);
      const innerFloorY = r > 0.80 ? rimY : (r > 0.56 ? 2 : 1);

      for (let y = outerY; y <= rimY; y++) {
        const isWall = r >= 0.76 || y <= innerFloorY;
        if (!isWall) continue;

        const h = hash3(x, y, z, 17);
        const d = Math.round((h - 0.5) * 24);
        const isEndgrain = (r < 0.75 && y === innerFloorY && ((Math.round(r * 6) % 2) === 0)) || (x <= 3 && h > 0.55);

        if (isEndgrain) {
          g.set(x, y, z, jitterHex(h > 0.5 ? endgrainBase : endgrainRing, d), 'endgrain');
        } else {
          const base = y === 0 ? timberDark : (y === rimY ? timberLight : timberBase);
          g.set(x, y, z, jitterHex(base, d), 'timber');
        }
      }
    }
  }

  // 2. Slightly cranked neck transition (x = 15..22)
  for (let x = 15; x <= 22; x++) {
    const t = (x - 15) / 7;
    const cy = Math.round(3 + t * 0.5);
    const hw = t < 0.5 ? 2 : 1;
    for (let z = cz - hw; z <= cz + hw; z++) {
      for (let y = cy - 1; y <= cy + 1; y++) {
        if (y === cy + 1 && Math.abs(z - cz) === hw && t > 0.3) continue;
        const h = hash3(x, y, z, 29);
        const d = Math.round((h - 0.5) * 22);
        g.set(x, y, z, jitterHex(y < cy ? timberDark : timberBase, d), 'timber');
      }
    }
  }

  // 3. Faceted rustic handle (x = 22..45) gently sloping slightly down at butt tip
  for (let x = 22; x <= 45; x++) {
    const t = (x - 22) / 23;
    const hw = t > 0.7 ? 2 : (t > 0.25 ? 1.5 : 1.2);
    const cy = t > 0.85 ? 2 : 3;
    const yMin = t > 0.7 ? cy - 1 : cy - 1;
    const yMax = t > 0.75 ? cy + 1 : cy;

    for (let z = cz - 2; z <= cz + 2; z++) {
      if (Math.abs(z - cz) > hw) continue;
      for (let y = yMin; y <= yMax; y++) {
        const h = hash3(x, y, z, 43);
        const d = Math.round((h - 0.5) * 24);
        const isButt = x === 45;
        const isGrainStreak = ((z + x) % 5 === 0 && h > 0.6);

        if (isButt || isGrainStreak) {
          const eg = isButt ? endgrainRing : endgrainBase;
          g.set(x, y, z, jitterHex(eg, d), 'endgrain');
        } else {
          const base = y === yMax ? timberLight : (y === yMin ? timberDark : timberBase);
          g.set(x, y, z, jitterHex(base, d), 'timber');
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
    tags: ['dish_tableware', 'utensil', 'spoon', 'wood', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildSpoonGrid();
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
  displayNameZh: '粗雕圆木餐勺',
  displayNameEn: 'Carved Wooden Spoon',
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
