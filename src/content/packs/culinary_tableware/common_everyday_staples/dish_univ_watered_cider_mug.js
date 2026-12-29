import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_watered_cider_mug';
export const VOXEL_SIZE = 0.00625;
export const defaultRecipe = 'autumn_cider';

const W = 32;
const H = 24;
const D = 32;
const CX = 13.5; // Offset slightly left so D-handle balances cleanly in grid
const CZ = 15.5;

const CAVITY_INNER_R_M = +(6.0 * VOXEL_SIZE).toFixed(5);
const CAVITY_FLOOR_Y_M = +(3 * VOXEL_SIZE).toFixed(5);
const CAVITY_RIM_Y_M = +(19 * VOXEL_SIZE).toFixed(5);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 350,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: CAVITY_RIM_Y_M,
    min: Object.freeze([-CAVITY_INNER_R_M, CAVITY_FLOOR_Y_M, -CAVITY_INNER_R_M]),
    max: Object.freeze([CAVITY_INNER_R_M, CAVITY_RIM_Y_M, CAVITY_INNER_R_M]),
    defaultRecipe,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['common_everyday', 'mug', 'cider_mug', 'terracotta', 'empty_vessel']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'dish_tableware',
  subKind: 'empty_vessel_dish',
  displayNameZh: '粗陶淡果酒杯',
  displayNameEn: 'Watered Cider Mug',
  everydayStarterTier: 'common_everyday',
  zeroMatteVoxel: true,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const TERRACOTTA_OUT = [
  0xb96a46, 0xac5f3d, 0xc47751, 0x9f5434, 0xcc825c,
  0xb26441, 0xc97b55, 0x964e2f, 0xd48c66,
];
const TERRACOTTA_GROOVE = [0x8c472c, 0x964e31, 0x7f3e26, 0x844228, 0x9e5436];
const TERRACOTTA_IN = [0x753c25, 0x69341f, 0x82442b, 0x5c2c19, 0x703822, 0x89492f];
const RIM_FIRED = [0x964d32, 0xa85d3f, 0x864229, 0xb86d4d, 0x9f5437, 0xc27756];
const HANDLE_CLAY = [0xa85b3a, 0x9a5031, 0xb56845, 0x8e472b, 0xbc704c];

function buildMugGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['tile'];
  g._matIndexByKey = new Map([['tile', 1]]);

  const maxY = 18; // 19 voxels tall = 0.11875m

  for (let y = 0; y <= maxY; y += 1) {
    const t = y / maxY;
    // Wheel-thrown gentle belly swell and slightly flared drinking rim
    const swell = Math.sin(t * Math.PI) * 0.55;
    const flare = y >= 16 ? (y - 15) * 0.18 : 0;
    const rOuter = 7.8 + swell + flare;
    const rInner = rOuter - 1.95;

    for (let x = 1; x < W - 1; x += 1) {
      const dx = x - CX;
      for (let z = 1; z < D - 1; z += 1) {
        const dz = z - CZ;
        const r = Math.hypot(dx, dz);
        const h = hash3(x, y, z);

        if (y === 0) {
          // Grounded kiln-fired foot base
          if (r <= rOuter - 0.15) {
            const col = TERRACOTTA_GROOVE[Math.floor(h * TERRACOTTA_GROOVE.length)];
            g.set(x, y, z, col, 'tile');
          }
          continue;
        }

        if (y <= 2) {
          // Solid clay floor (hollow cavity opens cleanly at y = 3)
          if (r <= rOuter) {
            const col = y === 2
              ? TERRACOTTA_IN[Math.floor(h * TERRACOTTA_IN.length)]
              : TERRACOTTA_OUT[Math.floor(h * TERRACOTTA_OUT.length)];
            g.set(x, y, z, col, 'tile');
          }
          continue;
        }

        // Strictly hollow interior cylinder for y >= 3
        if (r < rInner || r > rOuter) continue;

        const isThrowGroove = (y === 5 || y === 8 || y === 11 || y === 14);
        const nearInner = r <= rInner + 0.95;

        if (y >= 17) {
          const col = RIM_FIRED[Math.floor(h * RIM_FIRED.length)];
          g.set(x, y, z, col, 'tile');
        } else if (nearInner) {
          const col = TERRACOTTA_IN[Math.floor(h * TERRACOTTA_IN.length)];
          g.set(x, y, z, col, 'tile');
        } else if (isThrowGroove) {
          const col = TERRACOTTA_GROOVE[Math.floor(h * TERRACOTTA_GROOVE.length)];
          g.set(x, y, z, col, 'tile');
        } else {
          // Warm kiln-blushed exterior variation
          const blush = dx < -1 ? 1 : 0;
          const col = TERRACOTTA_OUT[(Math.floor(h * 4) + blush) % TERRACOTTA_OUT.length];
          g.set(x, y, z, col, 'tile');
        }
      }
    }
  }

  // Sturdy D-shaped clay strap handle anchored deeply into the +X mug wall
  for (let y = 4; y <= 15; y += 1) {
    const t = (y - 4) / 11;
    const arch = Math.sin(t * Math.PI);
    const xBase = Math.round(CX + 6.6);
    const xOut = Math.round(CX + 8.6 + arch * 3.8);
    const isAnchor = y <= 5 || y >= 14;
    const xStart = isAnchor ? xBase : Math.max(xBase + 1, xOut - 1);

    for (let x = xStart; x <= xOut; x += 1) {
      for (let z = Math.round(CZ) - 1; z <= Math.round(CZ) + 1; z += 1) {
        const h = hash3(x, y, z);
        if (Math.abs(z - Math.round(CZ)) === 1 && !isAnchor && x === xOut && h > 0.4) continue;
        const col = HANDLE_CLAY[Math.floor(h * HANDLE_CLAY.length)];
        g.set(x, y, z, col, 'tile');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = buildMugGrid();
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe,
    fluidContainers,
    voxelPitchM: VOXEL_SIZE,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export function createInstance(ctx = {}) {
  return build(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '粗陶淡果酒杯',
  nameEn: 'Watered Cider Mug',
  category: 'dish_tableware',
  subKind: 'empty_vessel_dish',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
