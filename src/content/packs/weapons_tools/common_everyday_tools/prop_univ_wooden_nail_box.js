import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wooden_nail_box';
export const VOXEL_SIZE = 0.00625;

function hash3(x, y, z, seed = 719) {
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

function buildNailBoxGrid() {
  const dimX = 44;
  const dimY = 24;
  const dimZ = 32;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0x9b7045;
  const woodDark = 0x73502f;
  const woodLight = 0xb58b5c;
  const ironBase = 0x545a62;
  const ironBright = 0x767e88;
  const ironDark = 0x363b42;

  const x0 = 1, x1 = 42;
  const z0 = 2, z1 = 29;
  const wallH = 11;
  const midZ = 15;

  // 1. Solid plank floor (y = 0..1)
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      for (let y = 0; y <= 1; y++) {
        const h = hash3(x, y, z, 19);
        const d = Math.round((h - 0.5) * 20);
        const plankSeam = (z === 11 || z === 20) ? -14 : 0;
        g.set(x, y, z, jitterHex(y === 0 ? woodDark : woodBase, d + plankSeam), 'timber');
      }
    }
  }

  // 2. Outer rabbeted plank walls (y = 2..11)
  for (let y = 2; y <= wallH; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const onXWall = x <= x0 + 1 || x >= x1 - 1;
        const onZWall = z <= z0 + 1 || z >= z1 - 1;
        if (!onXWall && !onZWall) continue;

        // Slight top bevel on outer edge
        if (y === wallH && ((x === x0 && z === z0) || (x === x1 && z === z0) || (x === x0 && z === z1) || (x === x1 && z === z1))) continue;

        const h = hash3(x, y, z, 31);
        const d = Math.round((h - 0.5) * 22);
        const isCornerPin = (x <= x0 + 1 || x >= x1 - 1) && (z <= z0 + 1 || z >= z1 - 1) && (y === 4 || y === 8);
        const isSeam = y === 6 ? -12 : 0;

        if (isCornerPin) {
          g.set(x, y, z, jitterHex(ironDark, d), 'iron');
        } else {
          const base = y === wallH ? woodLight : (y <= 3 ? woodDark : woodBase);
          g.set(x, y, z, jitterHex(base, d + isSeam), 'timber');
        }
      }
    }
  }

  // 3. Central wooden divider & arched carry handle (z = 15..16)
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    const distMid = Math.abs(x - 21.5);
    let topY = wallH;
    if (distMid <= 11.5) topY = 20 - Math.max(0, Math.floor((distMid - 7) * 1.4));
    else if (distMid <= 16.5) topY = 14 - Math.floor((distMid - 11.5) * 0.5);

    for (let z = midZ; z <= midZ + 1; z++) {
      for (let y = 2; y <= topY; y++) {
        // Cut out ergonomic finger carry grip hole
        if (y >= 13 && y <= 16 && distMid <= 6.5) continue;
        // Round top shoulders
        if (y === topY && distMid >= 10 && distMid <= 11.5) continue;

        const h = hash3(x, y, z, 47);
        const d = Math.round((h - 0.5) * 22);
        const base = y >= 17 ? woodLight : (y <= 4 ? woodDark : woodBase);
        g.set(x, y, z, jitterHex(base, d), 'timber');
      }
    }
  }

  // 4. Heaps of square-head forged iron nails filling both compartments (strictly grounded on floor y=2+)
  const placeNail = (x, y, z, dx, dz, len) => {
    for (let i = 0; i < len; i++) {
      const nx = x + dx * i;
      const nz = z + dz * i;
      if (nx <= x0 + 1 || nx >= x1 - 1 || nz <= z0 + 1 || nz >= z1 - 1) continue;
      if (nz === midZ || nz === midZ + 1) continue;
      const h = hash3(nx, y, nz, 73);
      const d = Math.round((h - 0.5) * 20);
      const isHead = (i === 0);
      g.set(nx, y, nz, jitterHex(isHead ? ironBright : (i % 2 === 0 ? ironBase : ironDark), d), 'iron');
      if (isHead && y + 1 < wallH - 1) {
        g.set(nx, y + 1, nz, jitterHex(ironBright, d + 8), 'iron');
      }
    }
  };

  // Fill bed of nails across left compartment (z = 4..14)
  for (let x = 4; x <= 39; x++) {
    for (let z = 4; z <= 14; z++) {
      const h = hash3(x, 2, z, 83);
      const cx = (x - 21) / 18;
      const cz = (z - 9) / 5.5;
      const mound = Math.max(0, 1 - (cx * cx * 0.7 + cz * cz * 0.8));
      const maxH = 2 + Math.round(mound * 3.8 + h * 1.4);
      for (let y = 2; y <= maxH; y++) {
        const d = Math.round((hash3(x, y, z, 97) - 0.5) * 26);
        const col = y === maxH ? ironBright : (y <= 3 ? ironDark : ironBase);
        g.set(x, y, z, jitterHex(col, d), 'iron');
      }
    }
  }

  // Fill bed of nails across right compartment (z = 17..27)
  for (let x = 4; x <= 39; x++) {
    for (let z = 17; z <= 27; z++) {
      const h = hash3(x, 2, z, 107);
      const cx = (x - 20) / 17;
      const cz = (z - 22) / 5.5;
      const mound = Math.max(0, 1 - (cx * cx * 0.8 + cz * cz * 0.7));
      const maxH = 2 + Math.round(mound * 3.2 + h * 1.3);
      for (let y = 2; y <= maxH; y++) {
        const d = Math.round((hash3(x, y, z, 113) - 0.5) * 26);
        const col = y === maxH ? ironBright : (y <= 3 ? ironDark : ironBase);
        g.set(x, y, z, jitterHex(col, d), 'iron');
      }
    }
  }

  // Recognizable larger square-head nails lying atop the mounds
  placeNail(8, 6, 7, 1, 0, 7);
  placeNail(20, 7, 9, 1, 0, 8);
  placeNail(32, 6, 11, -1, 0, 7);
  placeNail(10, 6, 20, 1, 0, 8);
  placeNail(25, 6, 23, 1, 0, 7);
  placeNail(18, 6, 25, -1, 0, 6);

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  mountType: 'tabletop',
  surfaceTags: ['table', 'workbench', 'floor', 'shelf'],
  voxelSizeMeters: VOXEL_SIZE,
};

export const atomicSpec = {
  item: {
    mounts: ['tabletop', 'ground'],
    tags: ['prop', 'workshop', 'nail_box', 'timber', 'iron', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildNailBoxGrid();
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
  category: 'prop',
  standardId: 'prop.small',
  subKind: 'workshop_prop',
  displayNameZh: '木盒装散铁钉',
  displayNameEn: 'Wooden Box of Iron Nails',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'iron'],
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
