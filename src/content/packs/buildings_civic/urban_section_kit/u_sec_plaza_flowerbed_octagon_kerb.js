/**
 * @file src/content/packs/buildings_civic/urban_section_kit/u_sec_plaza_flowerbed_octagon_kerb.js
 * Wave BLD-URBAN-SECTION-32 / Slice U05: Plaza Flowerbed Octagon Kerb
 *
 * Footprint: 2.8m (W) x 0.75m (H) x 2.8m (D), Voxel size: 0.05m.
 * Octagonal dressed limestone kerb with chamfered coping and 8 corner keystones
 * enclosing a tiered dark soil bed with layered ornamental shrubs and flower clusters.
 * Strictly dry-shell, zero three imports, zero top-level build().
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_plaza_flowerbed_octagon_kerb';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '八角石缘广场中心低矮花坛',
  subGroup: 'greenbelt',
  worldRole: 'street_prop',
  zones: Object.freeze(['plaza', 'inner_city', 'high_city']),
  footprintM: Object.freeze([2.8, 0.75, 2.8]),
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
});

function hash2(x, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * Math.SQRT1_2);
}

const LIMESTONE_LIGHT = 0xd6cab2;
const LIMESTONE_MID = 0xc5b89e;
const LIMESTONE_BASE = 0x8f8675;
const KEYSTONE_COL = 0xe0d6c0;
const MOSS_COL = 0x486335;
const SOIL_PALETTE = Object.freeze([0x3b2d22, 0x473629, 0x30241b, 0x523f30]);
const SHRUB_PALETTE = Object.freeze([0x2f4d28, 0x3c5f31, 0x4a703a, 0x578042, 0x263f21]);
const FLOWER_CORAL = Object.freeze([0xc9624b, 0xdc7a5f]);
const FLOWER_GOLD = Object.freeze([0xdcb144, 0xebd06a]);
const FLOWER_LAVENDER = Object.freeze([0x8f74ad, 0xb096cc]);

export function build(id = entryId, ctx = {}) {
  const S = 56; // 2.8m x 2.8m
  const H = 16; // 0.80m headroom, occupied max y = 14 (0.75m)
  const g = grid(S, H, S, VOXEL_SIZE);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const cx = (S - 1) * 0.5;
  const cz = (S - 1) * 0.5;

  const kerbPaint = paint('ashlar', LIMESTONE_MID, {
    courseH: 3,
    blockW: 7,
    blockD: 7,
    variance: 0.045,
  });

  // 1. Octagonal stone plinth (y = 0..1), dressed kerb wall (y = 2..5), coping (y = 5..6)
  for (let z = 0; z < S; z += 1) {
    for (let x = 0; x < S; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const od = octDist(dx, dz);
      const h = hash2(x, z, 37);

      // Solid octagonal base slab at y = 0..1 for full grounded contact
      if (od <= 26.2) {
        const baseCol = od > 25.2 ? LIMESTONE_BASE : 0x7d7668;
        g.set(x, 0, z, h > 0.86 && od > 24.8 ? MOSS_COL : baseCol, h > 0.86 && od > 24.8 ? 'foliage' : 'stone');
        if (od <= 25.8) {
          g.set(x, 1, z, od > 24.6 ? LIMESTONE_BASE : 0x5c5349, 'stone');
        }
      }

      // Main dressed limestone kerb wall (y = 2..4)
      if (od >= 20.6 && od <= 24.8) {
        const ang = Math.atan2(dz, dx);
        const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24);
        for (let y = 2; y <= 4; y += 1) {
          const isLowerMoss = y === 2 && od > 24.0 && hash2(x, z, 43) > 0.82;
          if (isLowerMoss) {
            g.set(x, y, z, MOSS_COL, 'foliage');
          } else {
            const seam = y === 3 ? ((seg + 1) % 3 === 0) : (seg % 3 === 0);
            const col = y === 2
              ? LIMESTONE_BASE
              : seam
                ? LIMESTONE_MID
                : (hash2(seg, y, 59) > 0.5 ? LIMESTONE_LIGHT : LIMESTONE_MID);
            g.set(x, y, z, col, 'ashlar');
          }
        }
      }

      // Projecting chamfered coping cap (y = 5..6)
      if (od >= 19.9 && od <= 25.6) {
        g.set(x, 5, z, od > 24.9 ? LIMESTONE_MID : LIMESTONE_LIGHT, 'ashlar');
      }
      if (od >= 20.4 && od <= 25.0) {
        g.set(x, 6, z, od < 21.1 || od > 24.3 ? LIMESTONE_MID : KEYSTONE_COL, 'ashlar');
      }

      // Enclosed tiered dark soil bed
      if (od < 20.8) {
        const mound = od < 8 ? 6 : od < 14 ? 5 : 4;
        for (let y = 2; y <= mound; y += 1) {
          const sc = SOIL_PALETTE[Math.floor(hash2(x + y * 3, z, 61) * SOIL_PALETTE.length)];
          g.set(x, y, z, sc, 'soil');
        }
      }
    }
  }

  // 2. 8 projecting corner keystones at the octagonal vertices
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const kx = cx + Math.cos(ang) * 25.1;
    const kz = cz + Math.sin(ang) * 25.1;
    const ix = Math.round(kx);
    const iz = Math.round(kz);
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 3) continue;
        const px = ix + dx;
        const pz = iz + dz;
        for (let y = 0; y <= 6; y += 1) {
          const isReveal = y === 3 && Math.abs(dx) + Math.abs(dz) >= 2;
          const col = isReveal ? LIMESTONE_BASE : y >= 6 ? KEYSTONE_COL : LIMESTONE_LIGHT;
          g.set(px, y, pz, col, 'ashlar');
        }
        if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
          g.set(px, 7, pz, KEYSTONE_COL, 'ashlar');
        }
      }
    }
  }

  // 3. Low trimmed boxwood border ring inside the kerb
  for (let z = 0; z < S; z += 1) {
    for (let x = 0; x < S; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const od = octDist(dx, dz);
      if (od >= 15.6 && od <= 19.2) {
        const h = hash2(x, z, 89);
        const topY = h > 0.72 ? 7 : 6;
        for (let y = 5; y <= topY; y += 1) {
          const col = SHRUB_PALETTE[Math.min(SHRUB_PALETTE.length - 1, Math.floor(hash2(x, z + y * 5, 97) * 4))];
          g.set(x, y, z, col, 'foliage');
        }
        if (h > 0.90) {
          g.set(x, topY + 1, z, SHRUB_PALETTE[3], 'foliage');
        }
      }
    }
  }

  // 4. Mid-tier ornamental shrub mounds + flower clusters
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const bx = cx + Math.cos(ang) * 11.8;
    const bz = cz + Math.sin(ang) * 11.8;
    const shrubR = 3.8 + (i % 2) * 0.5;
    g.ellipsoid(bx, 7.2, bz, shrubR, 2.7, shrubR, (x, y, z) => {
      const h = hash2(x, z + y * 7, 131 + i);
      return SHRUB_PALETTE[y >= 8 ? (h > 0.45 ? 3 : 2) : (h > 0.5 ? 1 : 0)];
    }, 'foliage');

    // Colorful micro-voxel flower cluster on each shrub crown
    const fSet = i % 3 === 0 ? FLOWER_CORAL : i % 3 === 1 ? FLOWER_GOLD : FLOWER_LAVENDER;
    for (let k = 0; k < 5; k += 1) {
      const fa = ang + (k - 2) * 0.55;
      const fx = Math.round(bx + Math.cos(fa) * (1.2 + (k % 2) * 0.9));
      const fz = Math.round(bz + Math.sin(fa) * (1.2 + (k % 2) * 0.9));
      const fy = 9 + (k % 2);
      g.set(fx, fy, fz, fSet[k % fSet.length], 'foliage');
      if (k % 2 === 0) {
        g.set(fx + 1, fy, fz, fSet[(k + 1) % fSet.length], 'foliage');
      }
    }
  }

  // 5. Central woody stems + hero layered ornamental shrub dome (max y = 14)
  for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) {
    g.box(Math.round(cx + ox), 6, Math.round(cz + oz), Math.round(cx + ox), 9, Math.round(cz + oz), 0x4f3b28, 'timber');
  }
  g.ellipsoid(cx, 10.0, cz, 7.0, 3.3, 7.0, (x, y, z) => {
    const h = hash2(x, z + y * 11, 181);
    return SHRUB_PALETTE[y >= 11 ? (h > 0.4 ? 3 : 2) : (h > 0.6 ? 1 : 4)];
  }, 'foliage');
  g.ellipsoid(cx, 12.2, cz, 4.4, 2.2, 4.4, (x, y, z) => {
    const h = hash2(x, z + y * 13, 193);
    return SHRUB_PALETTE[h > 0.5 ? 3 : 2];
  }, 'foliage');

  // Crown blossoms on the central shrub
  for (let i = 0; i < 12; i += 1) {
    const ang = (i * Math.PI * 2) / 12 + 0.2;
    const rad = i % 2 === 0 ? 4.8 : 2.6;
    const fx = Math.round(cx + Math.cos(ang) * rad);
    const fz = Math.round(cz + Math.sin(ang) * rad);
    const fy = i % 2 === 0 ? 12 : 14;
    const fSet = i % 3 === 0 ? FLOWER_GOLD : i % 3 === 1 ? FLOWER_CORAL : FLOWER_LAVENDER;
    g.set(fx, fy, fz, fSet[i % 2], 'foliage');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
