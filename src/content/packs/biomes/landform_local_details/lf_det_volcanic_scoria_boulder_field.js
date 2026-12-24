/**
 * @file lf_det_volcanic_scoria_boulder_field.js
 * Volcanic local landform detail: Red Scoria & Breccia Boulder Field (赤红熔渣角砾岩堆)
 * Strictly dry-shell true-scale geological outcrop (voxelSizeMeters = 0.0625, 16 vox/m).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'lf_det_volcanic_scoria_boulder_field';
const NAME = 'Volcanic Scoria Boulder Field';
const NAME_ZH = '赤红熔渣角砾岩堆';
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

const SCORIA_RED = [0x4c1e1a, 0x622620, 0x7a3228, 0x8f3e30, 0xa24e3b];
const CLINKER_DARK = [0x262222, 0x332e2e, 0x423a39, 0x524846];
const GRIT_SOIL = [0x593026, 0x6c3c2f, 0x472821];

function stampAngularBoulder(g, W, H, D, bcx, bcy, bcz, rx, ry, rz, seed, redBias) {
  const planes = [];
  for (let i = 0; i < 6; i++) {
    const a = hash2(seed, i * 7, 13) * Math.PI * 2;
    const e = (hash2(seed, i * 11, 23) - 0.35) * 1.1;
    const nx = Math.cos(a) * Math.cos(e);
    const ny = Math.sin(e);
    const nz = Math.sin(a) * Math.cos(e);
    const d = 0.72 + hash2(seed, i * 13, 37) * 0.28;
    planes.push([nx, ny, nz, d]);
  }

  const x0 = Math.max(1, Math.floor(bcx - rx - 1));
  const x1 = Math.min(W - 2, Math.ceil(bcx + rx + 1));
  const y0 = Math.max(0, Math.floor(bcy - ry - 1));
  const y1 = Math.min(H - 2, Math.ceil(bcy + ry + 1));
  const z0 = Math.max(1, Math.floor(bcz - rz - 1));
  const z1 = Math.min(D - 2, Math.ceil(bcz + rz + 1));

  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        const nx = (x - bcx) / rx;
        const ny = (y - bcy) / ry;
        const nz = (z - bcz) / rz;
        let dist = nx * nx + ny * ny + nz * nz;
        if (dist > 1.08) continue;

        let clipped = false;
        for (let p = 0; p < planes.length; p++) {
          const [px, py, pz, pd] = planes[p];
          if (nx * px + ny * py + nz * pz > pd) {
            clipped = true;
            break;
          }
        }
        if (clipped) continue;

        // Vesicular porous scoria gas-bubble pits on outer shell
        const isShell = dist > 0.62;
        if (isShell) {
          const pore = hash3(x, y, z, seed + 101);
          const poreCluster = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), seed + 57);
          if (pore < 0.17 && poreCluster > 0.42 && y > 2) continue;
        }

        const n = hash3(x, y, z, seed + 19);
        const macro = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), seed + 7);
        const isRed = macro + redBias > 0.42;
        if (isRed) {
          const idx = Math.max(0, Math.min(SCORIA_RED.length - 1, Math.floor((n * 0.65 + (ny * 0.3 + 0.35)) * SCORIA_RED.length * 0.85)));
          g.set(x, y, z, SCORIA_RED[idx], 'stone');
        } else {
          const idx = Math.max(0, Math.min(CLINKER_DARK.length - 1, Math.floor(n * CLINKER_DARK.length)));
          g.set(x, y, z, CLINKER_DARK[idx], 'stone');
        }
      }
    }
  }
}

export function build(opts = {}) {
  const W = 88;
  const H = 44;
  const D = 76;
  const g = grid(W, H, D, VS);
  const cx = 44;
  const cz = 38;

  // Connected cinder & rust-ash ground pad at y = 0
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = (x - cx) / 40;
      const dz = (z - cz) / 34;
      const r2 = dx * dx + dz * dz;
      const wobble = (hash2(Math.floor(x / 4), Math.floor(z / 4), 17) - 0.5) * 0.28;
      if (r2 + wobble > 0.94) continue;
      const ridge = Math.exp(-((x - 42) ** 2 + (z - 34) ** 2) / 380) * 6.5;
      const moundH = Math.max(2, Math.round(2.5 + (1 - Math.min(1, r2)) * 3.8 + ridge + hash2(x, z, 43) * 1.6));
      for (let y = 0; y < moundH; y++) {
        const n = hash3(x, y, z, 33);
        const macro = hash2(Math.floor(x / 3), Math.floor(z / 3), 27);
        if (y === moundH - 1 && macro > 0.56) {
          g.set(x, y, z, SCORIA_RED[Math.floor(n * 3)], 'stone');
        } else if (macro > 0.25) {
          g.set(x, y, z, GRIT_SOIL[Math.floor(n * GRIT_SOIL.length)], 'soil');
        } else {
          g.set(x, y, z, CLINKER_DARK[Math.floor(n * CLINKER_DARK.length)], 'stone');
        }
      }
    }
  }

  // Primary angular scoria boulders anchored deep into the ground pad
  stampAngularBoulder(g, W, H, D, 38, 14, 34, 17, 15, 14, 101, 0.22);
  stampAngularBoulder(g, W, H, D, 56, 10, 32, 13, 12, 11, 202, 0.08);
  stampAngularBoulder(g, W, H, D, 30, 8, 48, 12, 10, 10, 303, 0.30);

  // Secondary breccia chunks & clinker debris fused into the mound
  stampAngularBoulder(g, W, H, D, 52, 7, 50, 10, 8, 9, 404, 0.16);
  stampAngularBoulder(g, W, H, D, 22, 6, 32, 9, 7, 8, 505, -0.05);
  stampAngularBoulder(g, W, H, D, 66, 5, 42, 8, 6, 8, 606, 0.26);
  stampAngularBoulder(g, W, H, D, 43, 5, 19, 9, 7, 7, 707, 0.02);
  stampAngularBoulder(g, W, H, D, 62, 5, 22, 7, 6, 7, 808, 0.18);
  stampAngularBoulder(g, W, H, D, 21, 4, 46, 7, 5, 6, 909, 0.12);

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
