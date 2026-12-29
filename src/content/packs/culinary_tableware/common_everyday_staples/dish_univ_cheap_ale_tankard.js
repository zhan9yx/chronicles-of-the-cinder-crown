import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_cheap_ale_tankard';
export const VOXEL_SIZE = 0.00625;
export const defaultRecipe = 'amber_tavern_ale';

const W = 32;
const H = 26;
const D = 32;
const CX = 13.5; // Offset slightly left so thick +X handle sits centered in grid
const CZ = 15.5;

const CAVITY_INNER_R_M = +(6.6 * VOXEL_SIZE).toFixed(5);
const CAVITY_FLOOR_Y_M = +(3 * VOXEL_SIZE).toFixed(5);
const CAVITY_RIM_Y_M = +(22 * VOXEL_SIZE).toFixed(5);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 500,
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
    tags: Object.freeze(['common_everyday', 'tankard', 'wooden_mug', 'ale_mug', 'empty_vessel']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'dish_tableware',
  subKind: 'empty_vessel_dish',
  displayNameZh: '粗木箍麦酒杯',
  displayNameEn: 'Cheap Ale Tankard',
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

const STAVE_PALETTES = [
  [0x8d5e37, 0x80542f, 0x996940],
  [0x764c2b, 0x6b4325, 0x835632],
  [0x9d6c43, 0x90613a, 0xa8774d],
  [0x6e4728, 0x623e21, 0x7a502f],
];
const INSIDE_WOOD = [0x4f321c, 0x593920, 0x452a16, 0x634025];
const IRON_PALETTE = [0x3b3f46, 0x464b54, 0x30343a, 0x515762];
const RIVET_PALETTE = [0x6c737f, 0x5a606b, 0x7c8492];

function buildTankardGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const maxY = 21; // 22 voxels tall = 0.1375m

  for (let y = 0; y <= maxY; y += 1) {
    const t = y / maxY;
    // Slight barrel taper: wide lower body, narrower rim
    const rOuter = 9.05 - t * 0.72 + Math.sin(t * Math.PI) * 0.25;
    const rInner = rOuter - 2.05;
    const isIronBand = (y >= 3 && y <= 5) || (y >= 16 && y <= 18);
    const bandR = isIronBand ? rOuter + 0.52 : rOuter;

    for (let x = 1; x < W - 1; x += 1) {
      const dx = x - CX;
      for (let z = 1; z < D - 1; z += 1) {
        const dz = z - CZ;
        const r = Math.hypot(dx, dz);
        const h = hash3(x, y, z);

        if (y <= 2) {
          // Solid heavy oak bottom plank floor (hollow dry cavity opens at y = 3)
          if (r <= rOuter) {
            const seam = Math.abs(Math.round(dz) % 4) === 0;
            const col = y === 2
              ? INSIDE_WOOD[Math.floor(h * INSIDE_WOOD.length)]
              : (seam ? 0x4e311a : STAVE_PALETTES[Math.abs(Math.floor(dz / 4)) % STAVE_PALETTES.length][Math.floor(h * 3)]);
            g.set(x, y, z, col, 'timber');
          }
          continue;
        }

        // Strictly hollow interior cylinder for y >= 3
        if (r < rInner || r > bandR) continue;

        const angle = Math.atan2(dz, dx) + Math.PI;
        const staveIdx = Math.floor((angle / (Math.PI * 2)) * 12);
        const staveFrac = ((angle / (Math.PI * 2)) * 12) % 1;
        const isSeam = staveFrac < 0.08 || staveFrac > 0.92;

        if (isIronBand && r > rOuter - 0.55) {
          const isRivetRow = y === 4 || y === 17;
          const rivetAng = (angle / (Math.PI * 2)) * 10;
          const nearRivet = isRivetRow && Math.abs((rivetAng % 1) - 0.5) < 0.14 && r > rOuter + 0.1;
          const col = nearRivet
            ? RIVET_PALETTE[Math.floor(h * RIVET_PALETTE.length)]
            : IRON_PALETTE[Math.floor(h * IRON_PALETTE.length)];
          g.set(x, y, z, col, 'iron');
        } else if (r <= rInner + 0.95) {
          // Darkened aged oak interior staves
          const col = isSeam ? 0x3b2413 : INSIDE_WOOD[Math.floor(h * INSIDE_WOOD.length)];
          g.set(x, y, z, col, 'timber');
        } else {
          // Vertical timber staves with seam darkening & subtle grain
          const pal = STAVE_PALETTES[staveIdx % STAVE_PALETTES.length];
          const col = isSeam ? 0x4a2e18 : pal[(Math.floor(h * 3) + (y % 5 === 0 ? 1 : 0)) % pal.length];
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

  // Proud forged iron rivets protruding slightly outside the two barrel hoops
  for (const ry of [4, 17]) {
    const rBand = 9.05 - (ry / maxY) * 0.72 + Math.sin((ry / maxY) * Math.PI) * 0.25 + 0.95;
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2 + 0.25;
      if (Math.cos(ang) > 0.72) continue; // skip directly behind handle anchor
      const rx = Math.round(CX + Math.cos(ang) * rBand);
      const rz = Math.round(CZ + Math.sin(ang) * rBand);
      if (rx >= 1 && rx < W - 1 && rz >= 1 && rz < D - 1) {
        g.set(rx, ry, rz, RIVET_PALETTE[i % RIVET_PALETTE.length], 'iron');
      }
    }
  }

  // Chunky carved timber D-handle on +X side, firmly embedded into both barrel bands
  for (let y = 4; y <= 18; y += 1) {
    const t = (y - 4) / 14;
    const arch = Math.sin(t * Math.PI);
    const xBase = Math.round(CX + 7.5);
    const xOut = Math.round(CX + 10.0 + arch * 4.4);
    const isEndAnchor = y <= 6 || y >= 16;

    const xStart = isEndAnchor ? xBase : Math.max(xBase + 1, xOut - 2);
    for (let x = xStart; x <= xOut; x += 1) {
      for (let z = Math.round(CZ) - 1; z <= Math.round(CZ) + 1; z += 1) {
        const h = hash3(x, y, z);
        if (Math.abs(z - Math.round(CZ)) === 1 && !isEndAnchor && x === xOut && h > 0.35) continue;
        const pal = STAVE_PALETTES[1];
        const col = (y <= 5 || y >= 17) && x === Math.round(CX + 9.2)
          ? IRON_PALETTE[0]
          : pal[Math.floor(h * pal.length)];
        const mat = ((y <= 5 || y >= 17) && x === Math.round(CX + 9.2)) ? 'iron' : 'timber';
        g.set(x, y, z, col, mat);
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = buildTankardGrid();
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
  name: '粗木箍麦酒杯',
  nameEn: 'Cheap Ale Tankard',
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
