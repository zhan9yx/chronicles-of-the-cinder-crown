import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_salt_pork_slab';
export const VOXEL_SIZE = 0.008;

const W = 28;
const H = 18;
const D = 28;
const CX = 14;
const CZ = 14;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['common_everyday', 'salt_pork', 'cured_meat', 'protein', 'staple']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'dish_tableware',
  subKind: 'staple_protein',
  displayNameZh: '粗盐腌猪肉块',
  displayNameEn: 'Salt Pork Slab',
  everydayStarterTier: 'common_everyday',
  zeroMatteVoxel: true,
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const RIND_PALETTE = [0x9c6b3b, 0xa87644, 0x8f5f32, 0xb5844e, 0x7e5028];
const FAT_PALETTE = [0xf2e4cc, 0xead8bc, 0xf6ecd8, 0xe2cca9, 0xdcc29b];
const LEAN_PALETTE = [0xa84f48, 0x99423d, 0xb65d54, 0x8b3833, 0xc06c62, 0x7d302c];
const MARBLE_PALETTE = [0xd8a898, 0xcf9a88, 0xe2b8a8, 0xc48b78];
const CURED_EDGE_PALETTE = [0x6e332c, 0x7a3d34, 0x5f2a24, 0x85463c];
const SALT_PALETTE = [0xf8f9fa, 0xeef1f4, 0xe4e8ee, 0xd8dfe8, 0xfdfdfd, 0xeceae3];

function buildSaltPorkGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['skin_living'];
  g._matIndexByKey = new Map([['skin_living', 1]]);

  const halfX = 9.6; // ~0.154m long (with salt crust stays <= 0.176m)
  const halfZ = 7.2; // ~0.115m wide
  const maxY = 8;    // ~0.072m tall (y = 0..8)

  for (let x = 2; x < W - 2; x += 1) {
    const dx = x - CX + 0.5;
    for (let z = 3; z < D - 3; z += 1) {
      const dz = z - CZ + 0.5;
      // Organic slightly tapered rounded brick silhouette
      const warpX = Math.sin(z * 0.45) * 0.35 + Math.cos(z * 0.25) * 0.2;
      const warpZ = Math.cos(x * 0.38) * 0.32 + Math.sin(x * 0.21) * 0.2;
      const nx = Math.abs(dx + warpX) / halfX;
      const nz = Math.abs(dz + warpZ) / halfZ;
      const roundedDist = Math.pow(nx, 4.2) + Math.pow(nz, 4.2);
      if (roundedDist > 1.0) continue;

      // Subtle crown height variation across top fat surface
      const edgeDrop = roundedDist > 0.72 ? Math.floor((roundedDist - 0.72) / 0.28 * 1.4) : 0;
      const topY = maxY - edgeDrop;

      for (let y = 0; y <= topY; y += 1) {
        const h = hash3(x, y, z);
        const onOuterWall = roundedDist > 0.78;
        let col;

        if (y === 0) {
          // Bottom tough cured pork rind with subtle crosshatch scoring
          const scored = (Math.abs(x - z) % 5 === 0) || (Math.abs(x + z) % 6 === 0);
          col = scored ? 0x6f4723 : RIND_PALETTE[Math.floor(h * RIND_PALETTE.length)];
        } else if (y === 1) {
          // Rind-to-subcutaneous fat transition
          col = h > 0.62
            ? RIND_PALETTE[Math.floor(h * RIND_PALETTE.length)]
            : FAT_PALETTE[Math.floor(h * FAT_PALETTE.length)];
        } else {
          // Wavy streaky pork belly stratification (alternating fat / lean / marbling)
          const wave = Math.sin(x * 0.38 + z * 0.22) * 0.55 + Math.cos(z * 0.5 - x * 0.14) * 0.35;
          const sy = y + wave;
          const isFatBand = (sy >= 1.5 && sy < 3.1) || (sy >= 4.7 && sy < 6.0) || (sy >= 7.2);
          const isMarbleBand = Math.abs(sy - 3.1) < 0.38 || Math.abs(sy - 4.7) < 0.38 || Math.abs(sy - 6.0) < 0.35;

          if (isFatBand) {
            col = FAT_PALETTE[Math.floor(h * FAT_PALETTE.length)];
          } else if (isMarbleBand) {
            col = MARBLE_PALETTE[Math.floor(h * MARBLE_PALETTE.length)];
          } else {
            col = LEAN_PALETTE[Math.floor(h * LEAN_PALETTE.length)];
          }

          // Slightly darker air-cured crust along outer sides
          if (onOuterWall && !isFatBand && h > 0.42) {
            col = CURED_EDGE_PALETTE[Math.floor(h * CURED_EDGE_PALETTE.length)];
          }
          // Subtle cut-fat grain on top face
          if (y === topY && h < 0.22) {
            col = MARBLE_PALETTE[Math.floor(h * MARBLE_PALETTE.length)];
          }
        }

        // Flush-crusted salt specks directly embedded in the top fat face for a natural dry-cure finish
        const topSalt = (y === topY && hash3(x * 3 + 7, topY, z * 5 + 11) > 0.68);
        if (topSalt) {
          col = SALT_PALETTE[Math.floor(hash3(x, 19, z) * SALT_PALETTE.length)];
          g.set(x, y, z, col, 'plaster');
        } else {
          g.set(x, y, z, col, 'skin_living');
        }
      }

      // Sparse raised coarse salt crystal flakes clustered on the top surface
      const sh = hash3(x * 3 + 7, topY + 1, z * 5 + 11);
      if (sh > 0.78 && topY >= 7 && roundedDist < 0.72) {
        const sc = SALT_PALETTE[Math.floor(hash3(x, 19, z) * SALT_PALETTE.length)];
        g.set(x, topY + 1, z, sc, 'plaster');
      }
    }
  }

  // Very sparse salt flecks embedded into upper outer crevices (no protruding spikes)
  for (let x = 2; x < W - 2; x += 1) {
    for (let z = 3; z < D - 3; z += 1) {
      for (let y = 3; y <= 7; y += 1) {
        if (!g.get(x, y, z)) continue;
        const exposed =
          !g.get(x + 1, y, z) || !g.get(x - 1, y, z) ||
          !g.get(x, y, z + 1) || !g.get(x, y, z - 1);
        if (!exposed) continue;
        const sh = hash3(x * 11, y * 7, z * 13);
        if (sh > 0.90) {
          g.set(x, y, z, SALT_PALETTE[Math.floor(sh * 5) % SALT_PALETTE.length], 'plaster');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = buildSaltPorkGrid();
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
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
  name: '粗盐腌猪肉块',
  nameEn: 'Salt Pork Slab',
  category: 'dish_tableware',
  subKind: 'staple_protein',
  voxelSizeMeters: VOXEL_SIZE,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
