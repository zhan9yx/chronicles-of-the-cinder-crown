import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_plain_porridge_bowl';
export const VOXEL_SIZE = 0.00625;
export const defaultRecipe = 'plain_oat_porridge';

const W = 34;
const H = 20;
const D = 34;
const CX = 16.5;
const CZ = 16.5;

const CAVITY_INNER_R_M = +(10.5 * VOXEL_SIZE).toFixed(5);
const CAVITY_FLOOR_Y_M = +(3 * VOXEL_SIZE).toFixed(5);
const CAVITY_RIM_Y_M = +(13 * VOXEL_SIZE).toFixed(5);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'hemisphere',
    capacity_ml: 380,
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
    tags: Object.freeze(['common_everyday', 'bowl', 'porridge_bowl', 'stoneware', 'empty_vessel']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'dish_tableware',
  subKind: 'empty_vessel_dish',
  displayNameZh: '粗陶燕麦粥碗',
  displayNameEn: 'Plain Porridge Bowl',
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

const TILE_PALETTE = [0xa67452, 0x9b6948, 0xb2805c, 0x8f5f40, 0xbe8e6a, 0x84573a];
const FOOT_PALETTE = [0x7c5338, 0x875c40, 0x6f4930];
const GLAZE_OUT_PALETTE = [0xc9c2b2, 0xbeb6a4, 0xd4cdbe, 0xb2aa97, 0x9e9583];
const GLAZE_IN_PALETTE = [0xd8d0be, 0xcdc4b1, 0xe1dac9, 0xc2b8a3];
const GLAZE_POOL_PALETTE = [0x9f9988, 0x928b7a, 0xaaa492, 0x857f70];

function buildBowlGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['tile'];
  g._matIndexByKey = new Map([['tile', 1]]);

  // Profile by layer y = 0..12 (height 0.08125m, rim outer diameter 27 vox = 0.16875m)
  const OUTER_R = [7.6, 8.2, 9.5, 10.6, 11.4, 12.0, 12.5, 12.8, 13.0, 13.2, 13.3, 13.4, 13.3];
  const INNER_R = [0,   0,   0,   7.5,  8.6,  9.3,  9.8, 10.2, 10.5, 10.7, 10.9, 11.0, 11.1];

  for (let y = 0; y <= 12; y += 1) {
    const rOut = OUTER_R[y];
    const rIn = INNER_R[y];

    for (let x = 1; x < W - 1; x += 1) {
      const dx = x - CX;
      for (let z = 1; z < D - 1; z += 1) {
        const dz = z - CZ;
        const r = Math.hypot(dx, dz);
        const h = hash3(x, y, z);

        if (y === 0) {
          // Grounded thick ring foot (recessed center underside)
          if (r >= 5.6 && r <= rOut) {
            const col = FOOT_PALETTE[Math.floor(h * FOOT_PALETTE.length)];
            g.set(x, y, z, col, 'tile');
          }
          continue;
        }

        if (y <= 2) {
          // Solid thick bowl base floor (inner dry floor begins at y = 3)
          if (r <= rOut) {
            if (y === 2 && r <= 7.8) {
              // Inner bottom glaze visible from top-down once cavity opens above
              const col = h > 0.88
                ? 0x736c5e
                : GLAZE_POOL_PALETTE[Math.floor(h * GLAZE_POOL_PALETTE.length)];
              g.set(x, y, z, col, 'glaze');
            } else {
              const rib = y === 1 ? 0 : 1;
              const col = TILE_PALETTE[(Math.floor(h * TILE_PALETTE.length) + rib) % TILE_PALETTE.length];
              g.set(x, y, z, col, 'tile');
            }
          }
          continue;
        }

        // Hollow walls: strictly empty for r < rIn!
        if (r < rIn || r > rOut) continue;

        const angle = Math.atan2(dz, dx);
        const dripLine = 7.4 + Math.sin(angle * 3.0 + 0.4) * 1.15 + Math.cos(angle * 5.0 - 0.8) * 0.7;
        const nearInner = r <= rIn + 1.2;
        const nearRim = y >= 11;

        if (nearRim) {
          // Toasted iron-oxide rim lip glaze
          const col = y === 12 && r > rIn + 0.5 && r < rOut - 0.5
            ? (h > 0.5 ? 0x8f7a62 : 0x7e6b54)
            : GLAZE_OUT_PALETTE[Math.floor(h * GLAZE_OUT_PALETTE.length)];
          g.set(x, y, z, col, 'glaze');
        } else if (nearInner) {
          // Smooth creamy stoneware glaze inside cavity with iron speckles
          const isSpeck = h > 0.93;
          const col = isSpeck
            ? 0x6f6353
            : (y <= 4
              ? GLAZE_POOL_PALETTE[Math.floor(h * GLAZE_POOL_PALETTE.length)]
              : GLAZE_IN_PALETTE[Math.floor(h * GLAZE_IN_PALETTE.length)]);
          g.set(x, y, z, col, 'glaze');
        } else if (y >= dripLine) {
          // Exterior half-dipped drip glaze
          const dripEdge = y - dripLine < 0.7;
          const col = dripEdge
            ? 0xe4dfd1
            : GLAZE_OUT_PALETTE[Math.floor(h * GLAZE_OUT_PALETTE.length)];
          g.set(x, y, z, col, 'glaze');
        } else {
          // Raw unglazed coarse stoneware with subtle horizontal wheel throw rings
          const band = (y % 2 === 0) ? 0 : 2;
          const col = TILE_PALETTE[(Math.floor(h * 4) + band) % TILE_PALETTE.length];
          g.set(x, y, z, col, 'tile');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = buildBowlGrid();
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
  name: '粗陶燕麦粥碗',
  nameEn: 'Plain Porridge Bowl',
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
