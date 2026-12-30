import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_laundry_wash_tub';
export const VOXEL_SIZE = 0.02;
export const DEFAULT_RECIPE = 'wash_water';
export const defaultRecipe = 'wash_water';
export const dryShell = true;
export const dryShellOnly = true;

export const fluidContainers = [
  {
    id: 'primary_cavity',
    shape: 'bucket',
    capacity_ml: 38000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'wash_water',
    rim_y: +(19 * VOXEL_SIZE).toFixed(4),
    min: [-0.26, +(3 * VOXEL_SIZE).toFixed(4), -0.26],
    max: [0.26, +(19 * VOXEL_SIZE).toFixed(4), 0.26],
  },
];

function hash3(x, y, z, seed = 701) {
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

function buildWashTubGrid() {
  const dimX = 40;
  const dimY = 25;
  const dimZ = 38;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0x9b7048;
  const woodAlt = 0x8d633d;
  const woodDark = 0x6b492c;
  const woodRim = 0xad8258;
  const ironBase = 0x45494e;
  const ironDark = 0x2f3338;
  const ironLight = 0x5c6268;

  const cx = 19.5;
  const cz = 18.5;

  // 1. Coopered flared wooden wash tub (Rule #9: deep wide-open hollow empty cavity, 0 water voxels!)
  for (let y = 0; y <= 18; y++) {
    const t = y / 18;
    const rOut = 13.4 + t * 2.8;
    const rIn = y <= 2 ? -1 : rOut - 2.1;

    for (let x = 1; x < dimX - 1; x++) {
      for (let z = 1; z < dimZ - 1; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        if (dist > rOut || dist < rIn) continue;

        const ang = Math.atan2(dz, dx);
        const staveCount = 16;
        const stavePhase = ((ang + Math.PI) / (Math.PI * 2)) * staveCount;
        const staveIdx = Math.floor(stavePhase);
        const staveFrac = stavePhase - staveIdx;

        // 1-voxel exterior stave groove for authentic coopered stave relief
        const isExterior = dist >= rOut - 0.9;
        if (y > 0 && isExterior && (staveFrac < 0.09 || staveFrac > 0.91)) continue;

        const h = hash3(x, y, z, 19);
        const d = Math.round((h - 0.5) * 16);
        let col = (staveIdx % 2 === 0) ? woodBase : woodAlt;
        if (y === 18) col = woodRim;
        else if (y <= 2) col = woodDark;
        else if (y === 3 && dist < rOut - 1.5) col = woodDark;
        g.set(x, y, z, jitterHex(col, d), 'timber');
      }
    }
  }

  // 2. Two raised side lug handle ears along ±X (y = 16..22) with open finger cutouts
  for (const sign of [-1, 1]) {
    for (let y = 16; y <= 22; y++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (y >= 18 && y <= 20 && Math.abs(dz) <= 1) continue; // finger grip hole
        const gz = Math.round(cz + dz);
        const gx0 = Math.round(cx + sign * 14.5);
        const gx1 = Math.round(cx + sign * 16.5);
        const xMin = Math.min(gx0, gx1);
        const xMax = Math.max(gx0, gx1);
        for (let gx = xMin; gx <= xMax; gx++) {
          if (gx < 0 || gx >= dimX || gz < 0 || gz >= dimZ) continue;
          const col = y === 22 ? woodRim : (Math.abs(dz) === 3 ? woodDark : woodBase);
          g.set(gx, y, gz, jitterHex(col, Math.round((hash3(gx, y, gz, 43) - 0.5) * 14)), 'timber');
        }
      }
    }
  }

  // 3. Two +1-voxel proud forged iron barrel hoops (zero flush 2D swaps!)
  for (const hoopY of [4, 5, 13, 14]) {
    const t = hoopY / 18;
    const rTub = 13.4 + t * 2.8;
    const rHoopIn = rTub - 0.1;
    const rHoopOut = rTub + 1.15;
    for (let x = 0; x < dimX; x++) {
      for (let z = 0; z < dimZ; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        if (dist < rHoopIn || dist > rHoopOut) continue;
        const ang = Math.atan2(dz, dx);
        const isRivet = Math.abs(ang) < 0.08 || Math.abs(Math.abs(ang) - Math.PI) < 0.08;
        const col = isRivet ? ironLight : (hoopY % 2 === 0 ? ironDark : ironBase);
        g.set(x, hoopY, z, jitterHex(col, Math.round((hash3(x, hoopY, z, 67) - 0.5) * 14)), 'iron');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'yard_vessel',
  mountType: 'ground',
  surfaceTags: ['yard', 'exterior', 'laundry', 'village'],
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: [
    {
      id: 'wash_front',
      action: 'wash',
      approachLocal: [0, 0, 0.58],
      contactLocal: [0, 0.36, 0.18],
      exitLocal: [0, 0, 0.65],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'yard_vessel', 'wash_tub', 'dry_shell', 'timber', 'iron', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildWashTubGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta, fluidContainers, defaultRecipe: DEFAULT_RECIPE };
}

export const buildVisual = build;

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'prop',
  standardId: 'prop.yard',
  name: '木箍大号洗衣盆',
  nameEn: 'Wooden Laundry Wash Tub',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
