/**
 * @file lf_det_volcanic_obsidian_dyke_outcrop.js
 * Volcanic local landform detail: Obsidian Dyke Outcrop (黑曜石岩脉露头)
 * Strictly dry-shell true-scale geological outcrop (voxelSizeMeters = 0.0625, 16 vox/m).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'lf_det_volcanic_obsidian_dyke_outcrop';
const NAME = 'Volcanic Obsidian Dyke Outcrop';
const NAME_ZH = '黑曜石岩脉露头';
const VS = 0.0625;

function hash3(x, y, z, s = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, s = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const OBSIDIAN = [0x12151c, 0x191e28, 0x222936, 0x2d3748, 0x3b475c];
const HOST_ROCK = [0x514c48, 0x5f5954, 0x6d665f, 0x7b736b];
const BAKED_MARGIN = [0x67402c, 0x784b34, 0x87583d];

export function build(opts = {}) {
  const W = 80;
  const H = 60;
  const D = 56;
  const g = grid(W, H, D, VS);
  const cx = 40;
  const cz = 28;

  // Grounded volcanic rock pad
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - cx) / 36;
      const dz = (z - cz) / 24;
      const r2 = dx * dx + dz * dz;
      const w = (hash2(Math.floor(x / 3), Math.floor(z / 3), 13) - 0.5) * 0.24;
      if (r2 + w > 0.94) continue;
      const bh = Math.max(2, Math.round(4.5 * (1 - Math.min(1, r2)) + hash2(x, z, 19) * 1.8));
      for (let y = 0; y < bh; y++) {
        const n = hash3(x, y, z, 7);
        g.set(x, y, z, HOST_ROCK[Math.floor(n * 3)], 'stone');
      }
    }
  }

  // Host rhyolite-basalt shoulders split by the diagonal obsidian dyke
  for (let x = 6; x < W - 6; x++) {
    const ux = (x - cx) / 32;
    const along = Math.abs(ux);
    if (along > 1.0) continue;
    for (let z = 6; z < D - 6; z++) {
      const dykeCenterZ = cz + Math.sin(x * 0.085) * 3.8 + (x - cx) * 0.12;
      const distFromDyke = Math.abs(z - dykeCenterZ);
      if (distFromDyke < 4.5 || distFromDyke > 21) continue;

      const sideFade = Math.max(0, 1 - (distFromDyke - 4.5) / 16.5);
      const endFade = Math.max(0, 1 - along * along * 0.9);
      const ridgeNoise = hash2(Math.floor(x / 3), Math.floor(z / 3), 47) * 8 - 3;
      const shoulderH = Math.round((8 + 26 * sideFade * endFade + ridgeNoise) * (z < dykeCenterZ ? 0.95 : 0.78));
      const clampedH = Math.max(0, Math.min(H - 14, shoulderH));

      for (let y = 0; y <= clampedH; y++) {
        const isMargin = distFromDyke < 7.2 && y > 2;
        const n = hash3(x, y, z, 61);
        const strata = Math.floor((y + Math.sin(x * 0.11) * 2) / 5);
        if (isMargin && (n > 0.28 || distFromDyke < 5.6)) {
          g.set(x, y, z, BAKED_MARGIN[Math.floor(n * BAKED_MARGIN.length)], 'soil');
        } else {
          const idx = Math.max(0, Math.min(HOST_ROCK.length - 1, Math.floor((n * 0.6 + (strata % 3) * 0.22) * HOST_ROCK.length * 0.9)));
          g.set(x, y, z, HOST_ROCK[idx], 'stone');
        }
      }
    }
  }

  // Sweeping jagged obsidian dyke blade rising out of the fracture seam
  for (let x = 8; x < W - 8; x++) {
    const ux = (x - cx) / 31;
    if (Math.abs(ux) > 1.0) continue;
    const endFade = Math.pow(Math.max(0, 1 - ux * ux), 0.7);
    const dykeCenterZ = cz + Math.sin(x * 0.085) * 3.8 + (x - cx) * 0.12;

    // Dramatic stepped volcanic glass fin profile
    const spirePeak =
      Math.exp(-Math.pow((x - 42) / 10, 2)) * 20 +
      Math.exp(-Math.pow((x - 24) / 8, 2)) * 11 +
      Math.exp(-Math.pow((x - 58) / 7, 2)) * 9;
    const finSawtooth = (Math.floor(hash2(Math.floor(x / 4), 1, 83) * 3) - 1) * 2.5;
    const maxDykeY = Math.min(H - 3, Math.max(6, Math.round((24 + spirePeak + finSawtooth) * endFade + 6)));

    for (let y = 0; y <= maxDykeY; y++) {
      // Slight diagonal shear lean of the dyke with height
      const leanZ = dykeCenterZ + (y - 16) * 0.14;
      const taper = 1 - Math.max(0, (y - 10) / (maxDykeY + 4)) * 0.65;
      const halfThick = Math.max(1.2, 5.2 * taper * (0.75 + 0.25 * endFade));

      const z0 = Math.max(2, Math.floor(leanZ - halfThick));
      const z1 = Math.min(D - 3, Math.ceil(leanZ + halfThick));

      for (let z = z0; z <= z1; z++) {
        const dz = Math.abs(z - leanZ);
        if (dz > halfThick) continue;

        // Conchoidal fracture ripple bands along glossy obsidian face
        const ripple = Math.sin(Math.hypot((x - 40) * 0.35, (y - 24) * 0.42)) * 0.5 + 0.5;
        const ripple2 = Math.sin(Math.hypot((x - 23) * 0.4, (y - 18) * 0.45)) * 0.5 + 0.5;
        const band = Math.max(ripple, ripple2);
        const edgeGlow = dz > halfThick - 1.15 || y > maxDykeY - 2;

        let idx = Math.floor(band * 3);
        if (edgeGlow) idx = Math.min(OBSIDIAN.length - 1, idx + 2);
        const h = hash3(x, y, z, 113);
        if (h < 0.15) idx = Math.max(0, idx - 1);

        g.set(x, y, z, OBSIDIAN[idx], 'glaze');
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
