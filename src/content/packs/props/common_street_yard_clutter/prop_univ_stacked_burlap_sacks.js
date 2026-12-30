import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_stacked_burlap_sacks';
export const VOXEL_SIZE = 0.02;

function hash3(x, y, z, seed = 953) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.78)));
  return (r << 16) | (g << 8) | b;
}

function drawLyingSack(g, cx, cy, cz, rx, ry, rz, yawRad, burlapMain, burlapDark, ropeMain, ropeDark, seedBase) {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const reachXZ = Math.ceil(Math.hypot(rx, rz)) + 3;
  const reachY = Math.ceil(ry) + 3;

  const gx0 = Math.max(0, Math.floor(cx - reachXZ));
  const gx1 = Math.min(g.dimX - 1, Math.ceil(cx + reachXZ));
  const gy0 = Math.max(0, Math.floor(cy - reachY));
  const gy1 = Math.min(g.dimY - 1, Math.ceil(cy + reachY));
  const gz0 = Math.max(0, Math.floor(cz - reachXZ));
  const gz1 = Math.min(g.dimZ - 1, Math.ceil(cz + reachXZ));

  for (let gx = gx0; gx <= gx1; gx++) {
    for (let gy = gy0; gy <= gy1; gy++) {
      for (let gz = gz0; gz <= gz1; gz++) {
        const wx = gx - cx;
        const ly = gy - cy;
        const wz = gz - cz;
        // Inverse-mapped local coordinates: zero rotation pinholes!
        const lx = wx * cosY + wz * sinY;
        const lz = -wx * sinY + wz * cosY;

        // Pinched tied neck toward +lx end + ruffled gathered tuft past tie
        let localScaleYZ = 1.0;
        const nx = lx / rx;
        if (nx > 0.52 && nx <= 0.80) {
          localScaleYZ = 1.0 - ((nx - 0.52) / 0.28) * 0.52;
        } else if (nx > 0.80) {
          localScaleYZ = 0.48 + ((nx - 0.80) / 0.28) * 0.22;
        }

        const effRy = Math.max(2.0, ry * localScaleYZ);
        const effRz = Math.max(2.2, rz * localScaleYZ);
        const ny = ly / effRy;
        const nz = lz / effRz;
        const pleat = Math.sin(Math.atan2(nz, ny) * 4.0) * (nx > 0.55 ? 0.08 : 0.03);
        const d2 = nx * nx * 0.92 + ny * ny * (ly < 0 ? 1.38 : 0.95) + nz * nz - pleat;

        const isTieBand = Math.abs(nx - 0.75) < 0.095;
        const isSideWelt = Math.abs(ly) <= 0.85 && nx > -0.82 && nx < 0.66 && Math.abs(lz) >= effRz - 0.5 && Math.abs(lz) <= effRz + 0.95;

        // +1-voxel proud 3D hemp tie collar & stitched side-seam welt
        if (isTieBand && d2 >= 0.45 && d2 <= 1.36) {
          const col = ly >= 0 ? ropeMain : ropeDark;
          g.set(gx, gy, gz, jitterHex(col, Math.round((hash3(gx, gy, gz, seedBase + 5) - 0.5) * 12)), 'thatch');
          continue;
        }
        if (isSideWelt && d2 <= 1.24) {
          g.set(gx, gy, gz, jitterHex(ropeDark, Math.round((hash3(gx, gy, gz, seedBase + 9) - 0.5) * 10)), 'thatch');
          continue;
        }

        if (d2 > 1.0) continue;
        // Hollow pinched tuft opening at the tied end
        if (nx > 0.90 && (ny * ny + nz * nz) < 0.22) continue;

        const weave = ((Math.round(lx) + Math.round(lz) + gy) & 1) === 0 ? 5 : -5;
        const col = ly < -effRy * 0.35 ? burlapDark : burlapMain;
        g.set(gx, gy, gz, jitterHex(col, weave + Math.round((hash3(gx, gy, gz, seedBase) - 0.5) * 9)), 'fabric');
      }
    }
  }
}

function drawUprightSack(g, cx, cz, height, rx, rz, leanX, leanZ, burlapMain, burlapDark, ropeMain, ropeDark, seedBase) {
  for (let y = 0; y <= height; y++) {
    const t = y / height;
    const shiftX = leanX * t * t;
    const shiftZ = leanZ * t * t;
    let scale = 1.0;
    if (t < 0.14) scale = 0.88 + (t / 0.14) * 0.14;
    else if (t < 0.64) scale = 1.02 - ((t - 0.14) / 0.50) * 0.18;
    else if (t < 0.78) scale = 0.84 - ((t - 0.64) / 0.14) * 0.44;
    else scale = 0.40 + ((t - 0.78) / 0.22) * 0.26;

    const rxx = Math.max(2.6, rx * scale);
    const rzz = Math.max(2.6, rz * scale);
    const bx = cx + shiftX;
    const bz = cz + shiftZ;
    const isNeckRope = (t >= 0.74 && t <= 0.81);

    for (let x = Math.floor(bx - rxx - 3); x <= Math.ceil(bx + rxx + 3); x++) {
      for (let z = Math.floor(bz - rzz - 3); z <= Math.ceil(bz + rzz + 3); z++) {
        if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) continue;
        const dx = x - bx;
        const dz = z - bz;
        const ang = Math.atan2(dz, dx);
        const pleat = Math.sin(ang * 5.0) * (t > 0.66 ? 0.09 : 0.03);
        const d = Math.hypot(dx / rxx, dz / rzz) - pleat;

        // Scalloped ruffled top mouth edge (never a flat horizontal disc!)
        const topWave = Math.round((0.5 + 0.5 * Math.sin(ang * 4.0 + 0.7)) * 2.4);
        if (y > height - topWave) continue;

        if (isNeckRope) {
          if (d >= 0.62 && d <= 1.24) {
            const col = (Math.floor((ang + Math.PI) * 4) % 2 === 0) ? ropeMain : ropeDark;
            g.set(x, y, z, jitterHex(col, Math.round((hash3(x, y, z, seedBase + 19) - 0.5) * 10)), 'thatch');
            continue;
          }
        }

        // Proud +1v stitched vertical side seam welts
        const isSideWelt = Math.abs(dz) <= 0.75 && d >= 0.88 && d <= 1.15 && t > 0.08 && t < 0.73;
        if (isSideWelt) {
          g.set(x, y, z, jitterHex(ropeDark, Math.round((hash3(x, y, z, seedBase + 23) - 0.5) * 8)), 'thatch');
          continue;
        }

        if (d > 1.0) continue;
        // Hollow ruffled gathered collar interior above the neck tie
        if (t > 0.83 && d < 0.52) continue;

        const weave = ((x + y + z) & 1) === 0 ? 5 : -5;
        const col = (t < 0.14 || (t > 0.83 && d < 0.72)) ? burlapDark : burlapMain;
        g.set(x, y, z, jitterHex(col, weave + Math.round((hash3(x, y, z, seedBase) - 0.5) * 8)), 'fabric');
      }
    }
  }
}

function buildSacksGrid() {
  const dimX = 56;
  const dimY = 36;
  const dimZ = 44;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const bLight = 0xb89668;
  const bMid = 0xa68356;
  const bDark = 0x86673f;
  const bCool = 0x9e815c;
  const rMain = 0xc9af77;
  const rDark = 0x927846;

  drawLyingSack(g, 20, 6, 26, 13.5, 6.8, 9.2, 0.18, bLight, bDark, rMain, rDark, 17);
  drawLyingSack(g, 37, 6, 21, 13.0, 6.6, 9.0, -0.45, bMid, bDark, rMain, rDark, 41);
  drawLyingSack(g, 30, 13, 24, 12.2, 5.8, 8.2, 0.56, bCool, bDark, rMain, rDark, 73);
  drawUprightSack(g, 19, 13, 33, 10.6, 9.8, 2.2, 1.8, bLight, bDark, rMain, rDark, 109);

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'yard_clutter',
  mountType: 'ground',
  surfaceTags: ['yard', 'exterior', 'market', 'dock', 'barn', 'village'],
  voxelSizeMeters: VOXEL_SIZE,
  interactionSockets: [
    {
      id: 'load_front',
      action: 'loot',
      approachLocal: [0, 0, 0.72],
      contactLocal: [0, 0.34, 0.18],
      exitLocal: [0, 0, 0.78],
    },
  ],
};

export const atomicSpec = {
  version: 1,
  item: {
    mounts: ['ground'],
    tags: ['prop', 'yard_clutter', 'sacks', 'burlap', 'fabric', 'thatch', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildSacksGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta };
}

export const buildVisual = build;

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'prop',
  standardId: 'prop.yard',
  name: '码叠空粗麻袋堆',
  nameEn: 'Stacked Burlap Sacks',
  voxelSizeMeters: VOXEL_SIZE,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
