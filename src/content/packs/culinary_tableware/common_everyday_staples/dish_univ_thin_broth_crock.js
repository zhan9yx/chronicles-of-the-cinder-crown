import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_thin_broth_crock';
export const VOXEL_SIZE = 0.00625;
export const defaultRecipe = 'simmering_herb_stew';

const W = 34;
const H = 22;
const D = 34;
const CX = 16.5;
const CZ = 16.5;

const CAVITY_INNER_R_M = +(8.4 * VOXEL_SIZE).toFixed(5);
const CAVITY_FLOOR_Y_M = +(3 * VOXEL_SIZE).toFixed(5);
const CAVITY_RIM_Y_M = +(17 * VOXEL_SIZE).toFixed(5);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 420,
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
    tags: Object.freeze(['common_everyday', 'crock', 'broth_pot', 'earthenware', 'empty_vessel']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'dish_tableware',
  subKind: 'empty_vessel_dish',
  displayNameZh: '农家清汤陶盅',
  displayNameEn: 'Thin Broth Clay Crock',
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

const CLAY_PALETTE = [
  0x9f593b, 0x914e32, 0xad6646, 0x84442b, 0xb87250,
  0x975336, 0xa56041, 0x7a3e27, 0xc27b58,
];
const GLAZE_BROWN_PALETTE = [
  0x593420, 0x673d26, 0x4d2c1a, 0x73462d, 0x422515,
  0x603822, 0x4a2918, 0x7a4c32, 0x3a2012,
];
const GLAZE_INNER_PALETTE = [
  0x6e432b, 0x603823, 0x7b4c32, 0x522e1c,
  0x673e27, 0x845438, 0x583320,
];
const RIM_HIGHLIGHT = [0x8c5a3e, 0x7c4e35, 0x996648, 0xa47152, 0x70462e];

function buildCrockGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['tile'];
  g._matIndexByKey = new Map([['tile', 1]]);

  // 17 voxels tall = 0.10625m, belly diameter 24 vox = 0.15m
  const OUTER_R = [8.6, 9.5, 10.4, 11.1, 11.6, 11.9, 12.0, 12.0, 11.9, 11.7, 11.4, 11.0, 10.5, 10.2, 10.4, 10.8, 10.6];
  const INNER_R = [0,   0,   0,    8.5,  9.2,  9.6,  9.8,  9.8,  9.7,  9.5,  9.2,  8.8,  8.4,  8.2,  8.3,  8.6,  8.6];

  for (let y = 0; y <= 16; y += 1) {
    const rOut = OUTER_R[y];
    const rIn = INNER_R[y];

    for (let x = 1; x < W - 1; x += 1) {
      const dx = x - CX;
      for (let z = 1; z < D - 1; z += 1) {
        const dz = z - CZ;
        const r = Math.hypot(dx, dz);
        const h = hash3(x, y, z);

        if (y <= 2) {
          // Grounded solid earthenware base floor (hollow dry cavity begins at y = 3)
          if (r <= rOut) {
            if (y === 2 && r <= 8.5) {
              const col = GLAZE_INNER_PALETTE[Math.floor(h * GLAZE_INNER_PALETTE.length)];
              g.set(x, y, z, col, 'glaze');
            } else {
              const col = CLAY_PALETTE[Math.floor(h * CLAY_PALETTE.length)];
              g.set(x, y, z, col, 'tile');
            }
          }
          continue;
        }

        // Strictly hollow interior cavity
        if (r < rIn || r > rOut) continue;

        const angle = Math.atan2(dz, dx);
        const dripLine = 8.4 + Math.sin(angle * 4.0 + 0.3) * 0.9 + Math.cos(angle * 2.0 - 0.5) * 0.6;
        const nearInner = r <= rIn + 1.1;
        const isRim = y >= 15;

        if (isRim) {
          const col = y === 16
            ? RIM_HIGHLIGHT[Math.floor(h * RIM_HIGHLIGHT.length)]
            : GLAZE_BROWN_PALETTE[Math.floor(h * GLAZE_BROWN_PALETTE.length)];
          g.set(x, y, z, col, 'glaze');
        } else if (nearInner) {
          // Glazed dark chestnut inner wall
          const col = y <= 5
            ? GLAZE_BROWN_PALETTE[Math.floor(h * GLAZE_BROWN_PALETTE.length)]
            : GLAZE_INNER_PALETTE[Math.floor(h * GLAZE_INNER_PALETTE.length)];
          g.set(x, y, z, col, 'glaze');
        } else if (y >= dripLine) {
          // Upper belly dark umber glaze with subtle kiln highlights
          const col = GLAZE_BROWN_PALETTE[Math.floor(h * GLAZE_BROWN_PALETTE.length)];
          g.set(x, y, z, col, 'glaze');
        } else {
          // Raw unglazed terracotta lower belly with wheel-thrown bands
          const band = (y % 2 === 0) ? 0 : 1;
          const col = CLAY_PALETTE[(Math.floor(h * 4) + band) % CLAY_PALETTE.length];
          g.set(x, y, z, col, 'tile');
        }
      }
    }
  }

  // Two symmetric pinched ear/lug handles fused solidly into the shoulder on -X and +X
  for (const side of [-1, 1]) {
    for (let y = 9; y <= 13; y += 1) {
      const t = (y - 9) / 4;
      const arch = Math.sin(t * Math.PI);
      const ext = Math.round(11.0 + arch * 3.1);
      const xStart = Math.round(CX + side * 9.5);
      const xEnd = Math.round(CX + side * ext);
      const lo = Math.min(xStart, xEnd);
      const hi = Math.max(xStart, xEnd);

      for (let x = lo; x <= hi; x += 1) {
        const dzHalf = (y === 11) ? 2 : 1;
        for (let z = Math.round(CZ) - dzHalf; z <= Math.round(CZ) + dzHalf; z += 1) {
          const h = hash3(x, y, z);
          const col = GLAZE_BROWN_PALETTE[Math.floor(h * GLAZE_BROWN_PALETTE.length)];
          g.set(x, y, z, col, 'glaze');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = buildCrockGrid();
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
  name: '农家清汤陶盅',
  nameEn: 'Thin Broth Clay Crock',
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
