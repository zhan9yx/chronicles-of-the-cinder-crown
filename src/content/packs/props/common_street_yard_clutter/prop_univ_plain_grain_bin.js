import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_plain_grain_bin';
export const VOXEL_SIZE = 0.03125;
export const DEFAULT_RECIPE = 'grain_heap';
export const defaultRecipe = 'grain_heap';
export const dryShell = true;
export const dryShellOnly = true;

export const fluidContainers = [
  {
    id: 'primary_cavity',
    shape: 'box',
    capacity_ml: 180000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'grain_heap',
    rim_y: +(20 * VOXEL_SIZE).toFixed(4),
    min: [-0.42, +(5 * VOXEL_SIZE).toFixed(4), -0.28],
    max: [0.42, +(20 * VOXEL_SIZE).toFixed(4), 0.28],
  },
];

function hash3(x, y, z, seed = 881) {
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

function box(g, x0, y0, z0, x1, y1, z1, hex, mat, seed = 17, amp = 14) {
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        const d = Math.round((hash3(x, y, z, seed) - 0.5) * amp);
        g.set(x, y, z, jitterHex(hex, d), mat);
      }
    }
  }
}

function line3(g, x0, y0, z0, x1, y1, z1, hex, mat, seed = 31) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    if (cx >= 0 && cx < g.dimX && cy >= 0 && cy < g.dimY && cz >= 0 && cz < g.dimZ) {
      g.set(cx, cy, cz, jitterHex(hex, Math.round((hash3(cx, cy, cz, seed) - 0.5) * 10)), mat);
    }
  }
}

function buildGrainBinGrid() {
  const dimX = 42;
  const dimY = 38;
  const dimZ = 34;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const oakBase = 0x8f663e;
  const oakAlt = 0x805833;
  const oakDark = 0x5c3e23;
  const oakRim = 0xa2784c;
  const ironBase = 0x45494e;
  const ironDark = 0x2f3338;
  const ironLight = 0x5e646b;

  // 1. 4 sturdy corner post feet (y = 0..21) + lower skirt
  const postCoords = [
    [4, 7],
    [35, 7],
    [4, 27],
    [35, 27],
  ];
  for (const [px, pz] of postCoords) {
    const topY = pz < 15 ? 21 : 19;
    box(g, px, 0, pz, px + 2, topY, pz + 2, oakDark, 'timber', 11, 14);
  }

  // 2. Solid dry timber floor inside bin (y = 3..4)
  for (let x = 5; x <= 36; x++) {
    for (let z = 8; z <= 28; z++) {
      const plankCol = (z % 4 === 0) ? oakDark : ((Math.floor(z / 4) % 2 === 0) ? oakBase : oakAlt);
      g.set(x, 3, z, jitterHex(oakDark, Math.round((hash3(x, 3, z, 19) - 0.5) * 12)), 'timber');
      g.set(x, 4, z, jitterHex(plankCol, Math.round((hash3(x, 4, z, 23) - 0.5) * 12)), 'timber');
    }
  }

  // 3. Recessed tongue-and-groove plank walls (DEEP HOLLOW EMPTY DRY CAVITY x=7..34, z=10..26, y=5..20!)
  // Rear wall (z = 8..9, y = 4..20)
  for (let x = 6; x <= 35; x++) {
    for (let y = 4; y <= 20; y++) {
      const isSeam = (y % 4 === 0);
      const col = y === 20 ? oakRim : (isSeam ? oakDark : ((Math.floor(y / 4) % 2 === 0) ? oakBase : oakAlt));
      g.set(x, y, 8, jitterHex(col, Math.round((hash3(x, y, 8, 29) - 0.5) * 14)), 'timber');
      g.set(x, y, 9, jitterHex(oakAlt, Math.round((hash3(x, y, 9, 31) - 0.5) * 12)), 'timber');
    }
  }
  // Front wall (z = 27..28, y = 4..18)
  for (let x = 6; x <= 35; x++) {
    for (let y = 4; y <= 18; y++) {
      const isSeam = (y % 4 === 0);
      const col = y === 18 ? oakRim : (isSeam ? oakDark : ((Math.floor(y / 4) % 2 === 0) ? oakBase : oakAlt));
      g.set(x, y, 27, jitterHex(oakAlt, Math.round((hash3(x, y, 27, 37) - 0.5) * 12)), 'timber');
      g.set(x, y, 28, jitterHex(col, Math.round((hash3(x, y, 28, 41) - 0.5) * 14)), 'timber');
    }
  }
  // Left & Right side walls (sloping slightly from rear y=20 down to front y=18)
  for (const [xOuter, xInner] of [[5, 6], [36, 35]]) {
    for (let z = 9; z <= 27; z++) {
      const topY = Math.round(20 - ((z - 9) / 18) * 2);
      for (let y = 4; y <= topY; y++) {
        const isSeam = (y % 4 === 0);
        const col = y === topY ? oakRim : (isSeam ? oakDark : ((Math.floor(y / 4) % 2 === 0) ? oakBase : oakAlt));
        g.set(xOuter, y, z, jitterHex(col, Math.round((hash3(xOuter, y, z, 43) - 0.5) * 14)), 'timber');
        g.set(xInner, y, z, jitterHex(oakAlt, Math.round((hash3(xInner, y, z, 47) - 0.5) * 12)), 'timber');
      }
    }
  }

  // Rim trim framing the open bin mouth
  box(g, 5, 19, 27, 36, 19, 29, oakRim, 'timber', 53, 10);
  box(g, 5, 21, 7, 36, 21, 9, oakRim, 'timber', 59, 10);

  // 4. +1-voxel proud forged iron corner L-straps & front hasp latch
  for (const ly of [6, 15]) {
    // Front-left & front-right corner straps
    box(g, 3, ly, 27, 3, ly + 1, 30, ironBase, 'iron', 61, 12);
    box(g, 3, ly, 30, 8, ly + 1, 30, ironDark, 'iron', 67, 12);
    box(g, 38, ly, 27, 38, ly + 1, 30, ironBase, 'iron', 71, 12);
    box(g, 33, ly, 30, 38, ly + 1, 30, ironDark, 'iron', 73, 12);
    // Rear corner straps
    box(g, 3, ly, 6, 3, ly + 1, 9, ironBase, 'iron', 79, 12);
    box(g, 3, ly, 6, 8, ly + 1, 6, ironDark, 'iron', 83, 12);
    box(g, 38, ly, 6, 38, ly + 1, 9, ironBase, 'iron', 89, 12);
    box(g, 33, ly, 6, 38, ly + 1, 6, ironDark, 'iron', 97, 12);
  }
  // Front iron staple latch plate (+1v proud at z = 29)
  box(g, 19, 15, 29, 22, 18, 29, ironBase, 'iron', 101, 10);
  box(g, 20, 16, 30, 21, 17, 30, ironLight, 'iron', 103, 10);

  // 5. Rear +1v proud forged iron strap hinges (y = 18..22, z = 6..7)
  for (const hx of [10, 30]) {
    box(g, hx, 18, 6, hx + 1, 22, 7, ironDark, 'iron', 107, 10);
    g.set(hx, 21, 6, ironLight, 'iron');
    g.set(hx + 1, 21, 6, ironLight, 'iron');
  }

  // 6. Slanted plank lid propped open ~45 degrees from rear hinge (z = 8, y = 21)
  const hingeY = 21;
  const hingeZ = 8;
  const lidAngle = 0.86; // ~49 degrees open so interior cavity is wide open
  const cosA = Math.cos(lidAngle);
  const sinA = Math.sin(lidAngle);
  for (let x = 4; x <= 37; x++) {
    for (let u = 0; u <= 21; u++) {
      const py = Math.round(hingeY + u * sinA);
      const pz = Math.round(hingeZ + u * cosA * 0.82);
      if (py < 0 || py >= dimY || pz < 0 || pz >= dimZ) continue;
      const isSeam = (u % 4 === 0);
      const isBatten = (x === 10 || x === 11 || x === 30 || x === 31);
      const col = isSeam ? oakDark : ((Math.floor(u / 4) % 2 === 0) ? oakBase : oakAlt);
      g.set(x, py, pz, jitterHex(col, Math.round((hash3(x, py, pz, 109) - 0.5) * 14)), 'timber');
      g.set(x, py + 1, pz, jitterHex(col, Math.round((hash3(x, py + 1, pz, 113) - 0.5) * 12)), 'timber');
      // Underside wooden cross-battens + iron hinge straps continuing onto lid
      if (isBatten && u >= 1 && u <= 18) {
        g.set(x, py - 1, pz, jitterHex(oakDark, Math.round((hash3(x, py - 1, pz, 127) - 0.5) * 10)), 'timber');
        if (u <= 10) {
          g.set(x, py + 2, pz, jitterHex(ironBase, Math.round((hash3(x, py + 2, pz, 131) - 0.5) * 10)), 'iron');
        }
      }
    }
  }
  // Iron front lip handle on underside edge of open lid
  const edgeY = Math.round(hingeY + 21 * sinA);
  const edgeZ = Math.round(hingeZ + 21 * cosA * 0.82);
  box(g, 19, edgeY - 1, edgeZ + 1, 22, edgeY, edgeZ + 1, ironLight, 'iron', 137, 10);

  // 7. Forged iron prop stay rod supporting the open lid on the right (+X) side
  const stayTopY = Math.round(hingeY + 13 * sinA);
  const stayTopZ = Math.round(hingeZ + 13 * cosA * 0.82);
  line3(g, 35, 19, 24, 35, stayTopY, stayTopZ, ironDark, 'iron', 139);
  line3(g, 34, 19, 24, 34, stayTopY, stayTopZ, ironBase, 'iron', 149);

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'yard_vessel',
  mountType: 'ground',
  surfaceTags: ['yard', 'exterior', 'granary', 'barn', 'village'],
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: [
    {
      id: 'scoop_front',
      action: 'scoop',
      approachLocal: [0, 0, 0.72],
      contactLocal: [0, 0.65, 0.25],
      exitLocal: [0, 0, 0.78],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'yard_vessel', 'grain_bin', 'dry_shell', 'timber', 'iron', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildGrainBinGrid();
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
  name: '带盖粗木粮囤箱',
  nameEn: 'Plain Wooden Grain Bin',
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
