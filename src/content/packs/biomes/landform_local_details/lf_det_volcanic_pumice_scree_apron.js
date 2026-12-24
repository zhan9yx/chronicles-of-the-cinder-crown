/**
 * @file lf_det_volcanic_pumice_scree_apron.js
 * Volcanic local landform detail: Pumice Scree Apron (浮石碎屑坡脚堆裙)
 * Strictly dry-shell true-scale geological outcrop (voxelSizeMeters = 0.0625, 16 vox/m).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'lf_det_volcanic_pumice_scree_apron';
const NAME = 'Volcanic Pumice Scree Apron';
const NAME_ZH = '浮石碎屑坡脚堆裙';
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

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, scale = 10, s = 29) {
  const fx = x / scale;
  const fz = z / scale;
  const ix = Math.floor(fx);
  const iz = Math.floor(fz);
  const tx = smoothstep(fx - ix);
  const tz = smoothstep(fz - iz);
  const v00 = hash2(ix, iz, s);
  const v10 = hash2(ix + 1, iz, s);
  const v01 = hash2(ix, iz + 1, s);
  const v11 = hash2(ix + 1, iz + 1, s);
  const a = v00 + (v10 - v00) * tx;
  const b = v01 + (v11 - v01) * tx;
  return a + (b - a) * tz;
}

const PUMICE = [0x9f9687, 0xb2a896, 0xc3b9a6, 0xd1c8b6];
const ASH_BAND = [0x7c7468, 0x8d8476, 0x6c655c];
const TEPHRA_DARK = [0x3b3836, 0x4a4643, 0x58534e];

function stampPumiceChunk(g, W, H, D, cx, cy, cz, rx, ry, rz, seed) {
  const x0 = Math.max(2, Math.floor(cx - rx - 1));
  const x1 = Math.min(W - 3, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(H - 2, Math.ceil(cy + ry + 1));
  const z0 = Math.max(2, Math.floor(cz - rz - 1));
  const z1 = Math.min(D - 3, Math.ceil(cz + rz + 1));
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        const dist = dx * dx + dy * dy + dz * dz;
        if (dist > 1.0) continue;
        // Frothy porous pumice surface pits
        if (dist > 0.68 && hash3(x, y, z, seed + 17) < 0.14 && y > 2) continue;
        const n = hash3(x, y, z, seed);
        g.set(x, y, z, PUMICE[Math.floor(n * PUMICE.length)], 'stone');
      }
    }
  }
}

export function build(opts = {}) {
  const W = 96; // 6.0m
  const H = 48; // 3.0m (headroom above craggy ridge crest)
  const D = 82; // 5.125m
  const g = grid(W, H, D, VS);
  const cx = 48;
  const ridgeZ = 22;

  for (let x = 2; x < W - 2; x++) {
    const lx = x - cx;
    const ridgeWarp = (noise2(x, 0, 14, 71) - 0.5) * 6.0;
    const rz = ridgeZ + ridgeWarp;

    // Asymmetric natural basalt headwall ridge height (peaks well below H-2)
    const ridgeCore = Math.exp(-Math.pow((lx + 4) / 18, 2)) * 1.0 + Math.exp(-Math.pow((lx - 14) / 13, 2)) * 0.62;
    const crag = (noise2(x, 12, 6, 83) - 0.5) * 6.5 + (noise2(x, 24, 3.2, 97) - 0.5) * 2.5;
    const crestH = Math.max(0, 29 * Math.min(1.08, ridgeCore) + crag * Math.min(1, ridgeCore));

    // Curved fan lobes along +Z so outer toe is never a straight line
    const lobeA = Math.exp(-Math.pow((x - 36) / 21, 2));
    const lobeB = Math.exp(-Math.pow((x - 62) / 18, 2)) * 0.88;
    const lobeC = Math.exp(-Math.pow((x - 49) / 26, 2)) * 0.55;
    const lobeReach = Math.max(lobeA, lobeB, lobeC);

    for (let z = 2; z < D - 2; z++) {
      const nBroad = noise2(x, z, 11, 19);
      const nFine = noise2(x, z, 4.5, 53);
      const dz = z - rz;

      // Rear rock shoulder (-Z side of ridge) slopes organically down to ground
      let headH = 0;
      if (dz < 0) {
        const backReach = 10 + 11 * Math.min(1, ridgeCore) + (nBroad - 0.5) * 5.0;
        const bt = Math.max(0, 1 + dz / backReach);
        headH = crestH * Math.pow(bt, 1.35);
      } else {
        // Steeper front face dropping smoothly into the pumice talus apron
        const frontReach = 9 + 6 * Math.min(1, ridgeCore) + (nBroad - 0.5) * 3.5;
        const ft = Math.max(0, 1 - dz / frontReach);
        headH = crestH * Math.pow(ft, 1.55);
      }

      // Scalloped lobate pumice scree apron fanning outward along +Z
      let apronH = 0;
      let apronT = 1.5;
      if (dz >= -5) {
        const maxToe = 30 + 24 * lobeReach + (nBroad - 0.5) * 11 + (nFine - 0.5) * 4.5;
        apronT = Math.max(0, dz + 5) / (maxToe + 5);
        // Smooth radial width envelope that rounds both sides and front toe
        const halfSpan = 20 + 22 * Math.pow(Math.max(0, Math.min(1, apronT)), 0.72) + (nBroad - 0.5) * 7.5;
        const fanU = Math.abs(lx - 1.5 * Math.sin(z * 0.06)) / Math.max(8, halfSpan);
        const edgeMask = 1 - Math.pow(fanU, 2.2) - Math.pow(Math.max(0, apronT - 0.08), 2.1) * 0.92;
        if (edgeMask > 0) {
          const lobeBoost = 0.62 + 0.48 * Math.max(lobeA, lobeB);
          apronH = Math.pow(Math.max(0, 1 - apronT), 1.25) * 23 * lobeBoost * Math.pow(edgeMask, 0.55);
        }
      }

      const rawH = Math.max(headH, apronH);
      // Taper cleanly to 0 at perimeter; add scattered single-voxel scree pebbles at y=0
      if (rawH < 0.75) {
        if (dz > -6 && rawH > 0.18 && hash2(x, z, 131) < 0.24) {
          const pn = hash2(x, z, 137);
          g.set(x, 0, z, pn > 0.45 ? PUMICE[Math.floor(pn * PUMICE.length)] : ASH_BAND[Math.floor(pn * ASH_BAND.length)], 'sand');
        }
        continue;
      }

      const totalH = Math.min(H - 4, Math.max(1, Math.round(rawH + (nFine - 0.5) * 2.2 + hash2(x, z, 37) * 0.8)));

      for (let y = 0; y < totalH; y++) {
        const n = hash3(x, y, z, 43);
        const strata = (y + Math.sin(x * 0.08 + z * 0.07) * 2.2 + (nBroad - 0.5) * 2.0) % 9;

        const isHeadrock = headH >= apronH * 0.86 && (dz < 11 || y > apronH * 0.72 + 1);
        if (isHeadrock) {
          // Subtle darker basalt/tephra strata on the weathered rear ridge
          const tone = (y + Math.round(nFine * 2)) % 7 === 0 ? 2 : Math.floor(n * TEPHRA_DARK.length);
          g.set(x, y, z, TEPHRA_DARK[tone], 'stone');
        } else if (strata < 1.2 && y > 3) {
          // Thin dark volcanic tephra bedding layer
          g.set(x, y, z, TEPHRA_DARK[Math.floor(n * 2)], 'stone');
        } else if (strata < 3.4) {
          g.set(x, y, z, ASH_BAND[Math.floor(n * ASH_BAND.length)], 'soil');
        } else if (y === totalH - 1 && apronT > 0.5) {
          // Finer pale pumice sand grit along outer apron toe
          g.set(x, y, z, PUMICE[Math.floor(n * PUMICE.length)], 'sand');
        } else {
          g.set(x, y, z, PUMICE[Math.floor(n * PUMICE.length)], 'stone');
        }
      }
    }
  }

  // Coarser pumice chunks sorted near upper/mid talus apron, firmly embedded in scree
  stampPumiceChunk(g, W, H, D, 35, 13, 31, 6, 4.5, 5, 101);
  stampPumiceChunk(g, W, H, D, 57, 12, 34, 6.5, 4.5, 5.5, 202);
  stampPumiceChunk(g, W, H, D, 46, 10, 41, 5, 4, 5, 303);
  stampPumiceChunk(g, W, H, D, 30, 7, 47, 5, 3.5, 4.5, 404);
  stampPumiceChunk(g, W, H, D, 63, 6, 51, 5, 3.5, 4.5, 505);
  stampPumiceChunk(g, W, H, D, 43, 4.5, 58, 4.5, 3, 4, 606);
  stampPumiceChunk(g, W, H, D, 55, 3.5, 61, 4, 2.5, 3.5, 707);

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
