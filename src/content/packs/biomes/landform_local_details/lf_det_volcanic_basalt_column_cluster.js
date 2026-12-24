/**
 * @file lf_det_volcanic_basalt_column_cluster.js
 * Volcanic local landform detail: Hexagonal Basalt Column Cluster (火山六棱玄武岩柱簇)
 * Strictly dry-shell true-scale geological outcrop (voxelSizeMeters = 0.0625, 16 vox/m).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'lf_det_volcanic_basalt_column_cluster';
const NAME = 'Volcanic Basalt Column Cluster';
const NAME_ZH = '火山六棱玄武岩柱簇';
const VS = 0.0625;

function hash3(x, y, z, s = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, s = 31) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hexDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, ax * 0.5 + az * 0.8660254);
}

const BASALT_PALETTE = [0x262930, 0x2f333b, 0x373c45, 0x414752, 0x4b515c];
const RUST_PALETTE = [0x5d4133, 0x6f4e3c, 0x7d5a43];
const ASH_PALETTE = [0x6e706d, 0x7f807a, 0x909088];

export function build(opts = {}) {
  const W = 76;
  const H = 64;
  const D = 72;
  const g = grid(W, H, D, VS);
  const cx = 38;
  const cz = 36;

  // Hexagonal close-packed column specs: [dx, dz, radius, height, jointOffset, tiltType]
  const stepX = 11.2;
  const stepZ = 9.7;
  const cols = [
    // Tall central core spires
    [0, 0, 6.2, 56, 2, 0],
    [stepX * 0.5, -stepZ, 5.9, 51, 5, 1],
    [-stepX * 0.5, -stepZ, 5.9, 48, 1, 2],
    [stepX, 0, 6.0, 44, 4, 0],
    [-stepX, 0, 6.0, 46, 3, 1],
    [stepX * 0.5, stepZ, 5.8, 39, 6, 2],
    [-stepX * 0.5, stepZ, 5.8, 42, 0, 0],
    // Mid-tier stepped ring
    [0, -stepZ * 2, 5.6, 37, 4, 1],
    [stepX, -stepZ * 2, 5.5, 31, 2, 0],
    [-stepX, -stepZ * 2, 5.5, 34, 7, 2],
    [stepX * 1.5, -stepZ, 5.7, 30, 3, 1],
    [-stepX * 1.5, -stepZ, 5.6, 33, 5, 0],
    [stepX * 1.5, stepZ, 5.6, 26, 1, 2],
    [-stepX * 1.5, stepZ, 5.6, 28, 6, 1],
    [0, stepZ * 2, 5.5, 25, 4, 0],
    [stepX, stepZ * 2, 5.4, 21, 2, 2],
    [-stepX, stepZ * 2, 5.4, 23, 5, 1],
    // Outer low fractured stubs
    [stepX * 2, 0, 5.2, 18, 3, 0],
    [-stepX * 2, 0, 5.3, 19, 1, 2],
    [stepX * 0.5, stepZ * 3 - 0.5, 5.1, 14, 4, 1],
    [-stepX * 0.5, stepZ * 3 - 0.5, 5.2, 16, 2, 0],
    [stepX * 0.5, -stepZ * 3 + 0.5, 5.2, 22, 6, 2],
    [-stepX * 0.5, -stepZ * 3 + 0.5, 5.1, 20, 3, 1],
  ];

  // Solid grounded volcanic bedrock plinth so every column fuses seamlessly at y=0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - cx) / 31;
      const dz = (z - cz) / 29;
      const r2 = dx * dx + dz * dz;
      const edgeNoise = (hash2(Math.floor(x / 3), Math.floor(z / 3), 11) - 0.5) * 0.24;
      if (r2 + edgeNoise > 0.94) continue;
      const baseH = Math.max(2, Math.round(5.5 * (1 - Math.min(1, r2)) + hash2(x, z, 19) * 2.2));
      for (let y = 0; y < baseH; y++) {
        const n = hash3(x, y, z, 5);
        let mat = 'stone';
        let col = BASALT_PALETTE[Math.min(4, Math.floor(n * 4))];
        if (y === baseH - 1 && r2 > 0.48 && hash2(Math.floor(x / 2), Math.floor(z / 2), 23) > 0.48) {
          mat = 'soil';
          col = RUST_PALETTE[Math.floor(n * RUST_PALETTE.length)];
        } else if (y === baseH - 1 && n > 0.72) {
          col = ASH_PALETTE[Math.floor(hash2(x, z, 29) * ASH_PALETTE.length)];
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Sculpt each hexagonal basalt prism with stepped cooling joints and concave fracture top
  for (let ci = 0; ci < cols.length; ci++) {
    const [odx, odz, rad, hMax, jOff, tiltType] = cols[ci];
    const pcx = cx + odx;
    const pcz = cz + odz;
    const minX = Math.max(1, Math.floor(pcx - rad - 1));
    const maxX = Math.min(W - 2, Math.ceil(pcx + rad + 1));
    const minZ = Math.max(1, Math.floor(pcz - rad - 1));
    const maxZ = Math.min(D - 2, Math.ceil(pcz + rad + 1));

    const toneBase = Math.floor(hash2(ci, 3, 71) * 3);
    const tiltDirX = tiltType === 0 ? 0.14 : tiltType === 1 ? -0.16 : 0.05;
    const tiltDirZ = tiltType === 0 ? 0.06 : tiltType === 1 ? -0.09 : 0.18;

    for (let x = minX; x <= maxX; x++) {
      for (let z = minZ; z <= maxZ; z++) {
        const lx = x - pcx;
        const lz = z - pcz;
        const hd = hexDist(lx, lz);
        if (hd > rad) continue;

        // Slight slanted cleavage plane on broken column top + concave ball-and-socket dish
        const dish = Math.max(0, 1 - hd / rad) * 1.1;
        const localTop = Math.round(hMax + lx * tiltDirX + lz * tiltDirZ - dish * 0.8);
        const topY = Math.max(5, Math.min(H - 2, localTop));

        // 1-voxel top-edge chamfer for crisp faceted basalt silhouette
        const onOuterRim = hd > rad - 0.95;

        for (let y = 0; y <= topY; y++) {
          // Horizontal stepped cooling fracture grooves every 8-10 voxels
          const jointPhase = (y + jOff) % 9;
          const isJoint = jointPhase === 0 && onOuterRim && y > 4 && y < topY - 1;
          if (isJoint) continue;

          // Chamfer top corners lightly
          if (y === topY && hd > rad - 0.75) continue;

          const h = hash3(x, y, z, 41 + ci);
          let colIdx = toneBase + (onOuterRim ? 1 : 0);
          if (y === topY || (y === topY - 1 && hd > rad - 1.2)) {
            colIdx = Math.min(4, colIdx + 1);
          }
          if (jointPhase === 1 && onOuterRim) {
            colIdx = Math.max(0, colIdx - 1);
          }
          if (h > 0.82) colIdx = Math.min(4, colIdx + 1);
          else if (h < 0.16) colIdx = Math.max(0, colIdx - 1);

          let col = BASALT_PALETTE[Math.max(0, Math.min(4, colIdx))];
          let mat = 'stone';

          // Warm rust-iron weathering in lower crevices and fractured ledges
          if (y <= 11 && onOuterRim && hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 97) > 0.62) {
            col = RUST_PALETTE[Math.floor(h * RUST_PALETTE.length)];
            mat = 'soil';
          } else if (y === topY && h > 0.58) {
            // Subtle pale volcanic ash dusting on flat tops
            col = ASH_PALETTE[Math.floor(hash2(x, z, 63) * ASH_PALETTE.length)];
          } else if (y === topY && hd < rad * 0.55 && h < 0.35) {
            col = 0x56463a;
          }

          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  return finish(ID, g, opts, {
    name: NAME,
    nameZh: NAME_ZH,
    category: 'biome_wonder',
    subGroup: 'volcanic',
    landformFamily: 'volcanic',
    voxelSizeMeters: VS,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ID,
  name: NAME,
  nameZh: NAME_ZH,
  category: 'biome_wonder',
  subGroup: 'volcanic',
  landformFamily: 'volcanic',
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
