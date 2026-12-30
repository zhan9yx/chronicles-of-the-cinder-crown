import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_wooden_washbasin_stand';
export const VOXEL_SIZE = 0.015625;
export const DEFAULT_RECIPE = 'wash_water';
export const defaultRecipe = 'wash_water';
export const dryShell = true;
export const dryShellOnly = true;

export const fluidContainers = [
  {
    id: 'primary_cavity',
    shape: 'hemisphere',
    capacity_ml: 8500,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'wash_water',
    rim_y: +(52 * VOXEL_SIZE).toFixed(4),
    min: [-0.22, +(39 * VOXEL_SIZE).toFixed(4), -0.22],
    max: [0.22, +(52 * VOXEL_SIZE).toFixed(4), 0.22],
  },
];

function hash3(x, y, z, seed = 821) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.85)));
  return (r << 16) | (g << 8) | b;
}

function buildWashstandGrid() {
  const dimX = 52;
  const dimY = 56;
  const dimZ = 42;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0xa97f50;
  const woodDark = 0x7e5a34;
  const woodLight = 0xc29867;
  const tileBase = 0xded6c5;
  const tileShade = 0xc4b9a4;
  const tileRim = 0xe8e2d6;
  const ironBase = 0x4d535b;
  const ironBright = 0x6f7782;

  const lx0 = 9, lx1 = 44;
  const lz0 = 4, lz1 = 37;
  const cx = 26.5;
  const cz = 20.5;

  // 1. Four sturdy pine legs (y = 0..43)
  for (const [px0, px1] of [[lx0, lx0 + 3], [lx1 - 3, lx1]]) {
    for (const [pz0, pz1] of [[lz0, lz0 + 3], [lz1 - 3, lz1]]) {
      for (let x = px0; x <= px1; x++) {
        for (let z = pz0; z <= pz1; z++) {
          for (let y = 0; y <= 43; y++) {
            // Slight taper near foot
            if (y <= 5 && (x === px0 || x === px1) && (z === pz0 || z === pz1)) continue;
            const h = hash3(x, y, z, 11);
            const d = Math.round((h - 0.5) * 20);
            g.set(x, y, z, jitterHex(y <= 6 ? woodDark : woodBase, d), 'timber');
          }
        }
      }
    }
  }

  // 2. Lower slatted pine storage shelf (y = 12..13)
  for (let x = lx0 + 1; x <= lx1 - 1; x++) {
    for (let z = lz0 + 1; z <= lz1 - 1; z++) {
      if ((z - lz0) % 5 === 4) continue; // slats with airflow gaps
      for (let y = 12; y <= 13; y++) {
        const h = hash3(x, y, z, 19);
        const d = Math.round((h - 0.5) * 20);
        g.set(x, y, z, jitterHex(y === 13 ? woodLight : woodDark, d), 'timber');
      }
    }
  }

  // 3. Upper apron rails (y = 39..42)
  for (let y = 39; y <= 42; y++) {
    for (let x = lx0; x <= lx1; x++) {
      for (const z of [lz0, lz0 + 1, lz1 - 1, lz1]) {
        const h = hash3(x, y, z, 29);
        const d = Math.round((h - 0.5) * 20);
        g.set(x, y, z, jitterHex(woodBase, d), 'timber');
      }
    }
    for (let z = lz0; z <= lz1; z++) {
      for (const x of [lx0, lx0 + 1, lx1 - 1, lx1]) {
        const h = hash3(x, y, z, 37);
        const d = Math.round((h - 0.5) * 20);
        g.set(x, y, z, jitterHex(woodBase, d), 'timber');
      }
    }
  }

  // 4. Cut-out tabletop (y = 43..45) cradling the dry ceramic basin
  for (let x = lx0 - 1; x <= lx1 + 1; x++) {
    for (let z = lz0 - 1; z <= lz1 + 1; z++) {
      const dist = Math.hypot(x - cx, z - cz);
      if (dist < 11.2) continue; // circular opening for basin
      for (let y = 43; y <= 45; y++) {
        if (y === 45 && (x === lx0 - 1 || x === lx1 + 1 || z === lz0 - 1 || z === lz1 + 1)) continue;
        const h = hash3(x, y, z, 43);
        const d = Math.round((h - 0.5) * 20);
        g.set(x, y, z, jitterHex(y === 45 ? woodLight : woodBase, d), 'timber');
      }
    }
  }

  // 5. Forged iron corner L-braces & side towel bar (left side x = 3..8)
  for (const z of [lz0 + 3, lz1 - 3]) {
    for (let x = 4; x <= lx0; x++) {
      g.set(x, 41, z, jitterHex(ironBase, 0), 'iron');
    }
  }
  for (let z = lz0 + 3; z <= lz1 - 3; z++) {
    g.set(4, 41, z, jitterHex(ironBright, 8), 'iron');
  }
  // Iron corner braces under apron
  for (const [bx, dx] of [[lx0 + 3, 1], [lx1 - 3, -1]]) {
    for (const bz of [lz0 + 1, lz1 - 1]) {
      g.set(bx, 38, bz, jitterHex(ironBase, -4), 'iron');
      g.set(bx + dx, 38, bz, jitterHex(ironBase, 0), 'iron');
      g.set(bx, 37, bz, jitterHex(ironBase, -6), 'iron');
    }
  }

  // 6. Wide flared cream ceramic tile washbasin (y = 38..51, DEEP HOLLOW DRY BOWL, 0 water!)
  for (let y = 38; y <= 51; y++) {
    const t = (y - 38) / 13; // 0 bottom, 1 flared rim
    const rOuter = 7.5 + Math.pow(t, 0.72) * 7.2; // flares cleanly to ~14.7 radius
    const rInner = y <= 39 ? -1 : Math.max(0, rOuter - (y >= 50 ? 1.8 : 2.1));

    for (let x = Math.floor(cx - 16); x <= Math.ceil(cx + 16); x++) {
      for (let z = Math.floor(cz - 16); z <= Math.ceil(cz + 16); z++) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > rOuter || dist <= rInner) continue;
        const h = hash3(x, y, z, 71);
        const d = Math.round((h - 0.5) * 16);
        const isRim = y >= 50;
        const isLower = y <= 41 || dist < rInner + 0.9;
        g.set(x, y, z, jitterHex(isRim ? tileRim : (isLower ? tileShade : tileBase), d), 'tile');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'basin_furniture',
  mountType: 'ground',
  surfaceTags: ['floor', 'bedroom', 'bath', 'washroom'],
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: [
    {
      id: 'wash_front',
      action: 'wash',
      approachLocal: [0, 0, 0.68],
      contactLocal: [0, 0.78, 0.22],
      exitLocal: [0, 0, 0.72],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['furnishing', 'basin', 'washstand', 'dry_shell', 'tile', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildWashstandGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta, fluidContainers, defaultRecipe: DEFAULT_RECIPE };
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
  subKind: 'basin_furniture',
  displayNameZh: '木架空盆洗漱台',
  displayNameEn: 'Simple Wooden Washbasin Stand',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['timber', 'tile', 'iron'],
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
