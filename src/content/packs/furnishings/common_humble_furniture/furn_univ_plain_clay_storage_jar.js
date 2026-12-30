import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_plain_clay_storage_jar';
export const VOXEL_SIZE = 0.015625;
export const DEFAULT_RECIPE = 'grain_heap';
export const defaultRecipe = 'grain_heap';
export const dryShell = true;
export const dryShellOnly = true;

export const fluidContainers = [
  {
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 28000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'grain_heap',
    rim_y: +(43 * VOXEL_SIZE).toFixed(4),
    min: [-0.20, +(3 * VOXEL_SIZE).toFixed(4), -0.20],
    max: [0.20, +(43 * VOXEL_SIZE).toFixed(4), 0.20],
  },
];

function hash3(x, y, z, seed = 839) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.85)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.72)));
  return (r << 16) | (g << 8) | b;
}

function buildJarGrid() {
  const dimX = 46;
  const dimY = 48;
  const dimZ = 42;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const clayBase = 0xb56945;
  const clayDark = 0x87492d;
  const clayLight = 0xcd825c;
  const egBase = 0x997044;
  const egDark = 0x71502e;
  const egRing = 0xb18758;

  const cx = 20;
  const cz = 21;

  // 1. Plump wide-bellied terracotta storage jar (y = 0..42, DEEP HOLLOW EMPTY INTERIOR!)
  for (let y = 0; y <= 42; y++) {
    let rOut = 10.5;
    if (y <= 3) rOut = 9.8 + y * 0.45;
    else if (y <= 21) {
      const t = (y - 3) / 18;
      rOut = 11.2 + Math.sin(t * Math.PI * 0.6) * 5.2;
    } else if (y <= 34) {
      const t = (y - 21) / 13;
      rOut = 16.2 - t * 6.2;
    } else if (y <= 38) {
      rOut = 9.8; // collared neck
    } else {
      // Flared rolled rim
      rOut = y === 42 ? 11.0 : 11.6;
    }
    const rIn = y <= 2 ? -1 : rOut - 2.1;

    for (let x = 2; x < dimX - 2; x++) {
      for (let z = 2; z < dimZ - 2; z++) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > rOut || dist < rIn) continue;

        const h = hash3(x, y, z, 19);
        const d = Math.round((h - 0.5) * 18);
        const isBand = (y === 25 || y === 26 || y === 30 || y === 31);
        const isRim = y >= 40;
        const base = isBand ? clayDark : (isRim ? clayLight : (y <= 5 ? clayDark : clayBase));
        g.set(x, y, z, jitterHex(base, d), 'tile');
      }
    }
  }

  // 2. Twin arched terracotta lug handles (y = 26..35, along ±Z)
  for (const sign of [-1, 1]) {
    for (let y = 26; y <= 35; y++) {
      const t = (y - 30.5) / 4.5;
      const zReach = Math.round(13.5 + (1 - t * t) * 4.2);
      const zBase = y <= 30 ? 13 : 10;
      for (let x = cx - 1; x <= cx + 1; x++) {
        for (let zz = zBase; zz <= zReach; zz++) {
          const gz = cz + sign * zz;
          if (zz < zReach - 1 && y >= 28 && y <= 33) continue; // open finger hole
          const h = hash3(x, y, gz, 43);
          g.set(x, y, gz, jitterHex(zz >= zReach - 1 ? clayLight : clayDark, Math.round((h - 0.5) * 18)), 'tile');
        }
      }
    }
  }

  // 3. Round wooden plank endgrain lid leaning propped against jar +X side (grounded y = 0!)
  const lidRadius = 9.0;
  for (let u = -10; u <= 10; u++) {
    for (let v = -10; v <= 10; v++) {
      const r = Math.hypot(u, v);
      if (r > lidRadius) continue;

      // Tilt lid back toward the jar belly so it touches both floor (y=0) and jar wall
      const py = Math.round(9 + v * 0.92);
      const px = Math.round(37 - v * 0.42);
      const pz = Math.round(cz + u);
      if (py < 0 || py >= dimY || px < 0 || px >= dimX || pz < 0 || pz >= dimZ) continue;

      for (let th = 0; th <= 1; th++) {
        const tx = px + th;
        if (tx >= dimX) continue;
        const h = hash3(tx, py, pz, 71);
        const d = Math.round((h - 0.5) * 20);
        const isRing = Math.round(r) % 3 === 0;
        const col = isRing ? egDark : (r > 7.5 ? egRing : egBase);
        g.set(tx, py, pz, jitterHex(col, d), 'endgrain');
      }
    }
  }
  // Short central wooden lid knob
  g.set(39, 9, cz, jitterHex(egDark, -4), 'endgrain');
  g.set(39, 9, cz + 1, jitterHex(egDark, 4), 'endgrain');
  g.set(39, 10, cz, jitterHex(egRing, 6), 'endgrain');
  g.set(39, 10, cz + 1, jitterHex(egRing, 2), 'endgrain');

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'storage_vessel',
  mountType: 'ground',
  surfaceTags: ['floor', 'pantry', 'kitchen', 'cellar'],
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: [
    {
      id: 'scoop_front',
      action: 'scoop',
      approachLocal: [0, 0, 0.58],
      contactLocal: [0, 0.64, 0.14],
      exitLocal: [0, 0, 0.62],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['furnishing', 'storage_vessel', 'jar', 'clay', 'dry_shell', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildJarGrid();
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
  subKind: 'storage_vessel',
  displayNameZh: '素陶大肚储粮缸',
  displayNameEn: 'Plain Clay Storage Jar',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['tile', 'endgrain'],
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
