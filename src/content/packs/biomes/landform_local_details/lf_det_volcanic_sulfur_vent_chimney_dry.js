/**
 * @file lf_det_volcanic_sulfur_vent_chimney_dry.js
 * Volcanic local landform detail: Dry Sulfur Fumarole Vent Chimney (干式硫华喷气岩囱)
 * Strictly dry-shell true-scale geological outcrop (voxelSizeMeters = 0.0625, 16 vox/m).
 * ZERO smoke, ZERO steam, ZERO flame, ZERO static water voxels.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'lf_det_volcanic_sulfur_vent_chimney_dry';
const NAME = 'Dry Sulfur Vent Chimney';
const NAME_ZH = '干式硫华喷气岩囱';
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

const BASALT = [0x2a282a, 0x383436, 0x464143];
const OCHRE = [0x9c6623, 0xb67b29, 0xc9922c];
const SULFUR = [0xd4b228, 0xe2c742, 0xebd865];
const GYPSUM = [0xbeb7a7, 0xcdc6b6];

function stampChimney(g, W, H, D, cx, cz, baseR, topR, height, throatR, seed) {
  const x0 = Math.max(2, Math.floor(cx - baseR - 2));
  const x1 = Math.min(W - 3, Math.ceil(cx + baseR + 2));
  const z0 = Math.max(2, Math.floor(cz - baseR - 2));
  const z1 = Math.min(D - 3, Math.ceil(cz + baseR + 2));

  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const angle = Math.atan2(dz, dx);
      const dist = Math.hypot(dx, dz);

      // Craggy vertical fluted fumarole ribs
      const flute = Math.sin(angle * 7 + seed) * 0.9 + Math.cos(angle * 4 - seed * 0.7) * 0.7;
      const rimH = Math.min(H - 2, Math.round(height + Math.sin(angle * 5 + seed) * 2.2));
      const throatDepth = Math.round(height * 0.48);

      for (let y = 0; y <= rimH; y++) {
        const t = y / Math.max(1, rimH);
        const outerR = baseR * (1 - t) + topR * t + flute * (0.6 + 0.5 * (1 - t));
        if (dist > outerR) continue;

        // Hollow dry dark throat descending from top rim
        const inThroat = y > rimH - throatDepth && dist < throatR + (t - 0.6) * 0.8;
        if (inThroat) continue;

        const n = hash3(x, y, z, seed + 13);
        const isRim = y >= rimH - 5 && dist >= throatR - 0.5;
        const streak = Math.sin(angle * 6 + y * 0.08 + seed) > 0.28;
        const onOuter = dist > outerR - 2.3;

        if (y <= rimH - throatDepth + 1 && dist < throatR + 0.8) {
          // Dark charred dry throat floor
          g.set(x, y, z, BASALT[0], 'stone');
        } else if (isRim && (n > 0.2 || dist < throatR + 2.2)) {
          // Vivid canary-yellow sulfur crystal encrustation on rim
          g.set(x, y, z, SULFUR[Math.floor(n * SULFUR.length)], 'sand');
        } else if (onOuter && streak && t > 0.25) {
          // Ochre & yellow mineral flow streaks running down flanks
          const col = t > 0.62 ? SULFUR[Math.floor(n * 2)] : OCHRE[Math.floor(n * OCHRE.length)];
          g.set(x, y, z, col, t > 0.62 ? 'sand' : 'soil');
        } else if (onOuter && t > 0.4 && n > 0.78) {
          // Chalky pale gypsum-ash crust patches
          g.set(x, y, z, GYPSUM[Math.floor(n * GYPSUM.length)], 'stone');
        } else if (t > 0.45 && n > 0.45) {
          g.set(x, y, z, OCHRE[Math.floor(n * 2)], 'soil');
        } else {
          g.set(x, y, z, BASALT[Math.floor(n * BASALT.length)], 'stone');
        }
      }
    }
  }
}

export function build(opts = {}) {
  const W = 58; // 3.625m
  const H = 64; // 4.0m
  const D = 54; // 3.375m
  const g = grid(W, H, D, VS);
  const cx = 29;
  const cz = 27;

  // Grounded mineral sinter apron connecting all dry chimneys at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - cx) / 25;
      const dz = (z - cz) / 23;
      const r2 = dx * dx + dz * dz;
      const wobble = (hash2(Math.floor(x / 3), Math.floor(z / 3), 23) - 0.5) * 0.26;
      if (r2 + wobble > 0.94) continue;
      const bh = Math.max(2, Math.round(4.8 * (1 - Math.min(1, r2)) + hash2(x, z, 11) * 1.6));
      for (let y = 0; y < bh; y++) {
        const n = hash3(x, y, z, 5);
        if (y === bh - 1 && r2 < 0.42 && n > 0.42) {
          g.set(x, y, z, OCHRE[Math.floor(n * OCHRE.length)], 'soil');
        } else if (y === bh - 1 && r2 < 0.65 && n > 0.72) {
          g.set(x, y, z, GYPSUM[Math.floor(n * GYPSUM.length)], 'stone');
        } else {
          g.set(x, y, z, BASALT[Math.floor(n * BASALT.length)], 'stone');
        }
      }
    }
  }

  // Primary tall dry fumarole chimney spire (3.5m tall) + 2 subsidiary dry vents
  stampChimney(g, W, H, D, 27, 25, 13.5, 6.8, 56, 3.6, 17);
  stampChimney(g, W, H, D, 41, 30, 8.8, 4.6, 29, 2.3, 41);
  stampChimney(g, W, H, D, 19, 36, 7.6, 4.0, 21, 1.9, 67);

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
