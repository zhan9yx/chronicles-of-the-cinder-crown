import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_hydrothermal_silica_sinter_mound_dry';
const VOXEL_SIZE = 0.0625;
const W = 72;
const H = 44;
const D = 72;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'glaze']);

function hash2(x, z, seed = 211) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x, z, seed = 211) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi, seed);
  const b = hash2(xi + 1, zi, seed);
  const c = hash2(xi, zi + 1, seed);
  const d = hash2(xi + 1, zi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x, z, seed = 211) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.1 + 4.3, z * 2.0 + 6.7, seed + 19) * 0.3 +
    noise2(x * 4.2 + 8.1, z * 4.1 + 1.9, seed + 37) * 0.15
  );
}

function pickFrom(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

export function build(opts = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATERIALS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  const pearlPalette = [0xf2f0ea, 0xe6e2d8, 0xd8d3c8, 0xc7c1b5];
  const shadowSinter = [0xa8a298, 0x938d84, 0x7c766f];
  const peachLip = [0xe0bfa0, 0xd1a47e, 0xb88156];
  const turquoiseTrace = [0x8eb4af, 0x729994];
  const throatDark = [0x59514a, 0x453e39, 0x332e2a];

  const mainCx = 34;
  const mainCz = 36;
  const subCx = 50;
  const subCz = 25;

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const nCoarse = fbm(x * 0.08, z * 0.08, 41);
      const nFine = fbm(x * 0.22, z * 0.22, 83);

      // Main silica sinter dome
      const dx = x - mainCx;
      const dz = z - mainCz;
      const ang = Math.atan2(dz, dx);
      const dist = Math.hypot(dx, dz);

      const radialLobes =
        Math.sin(ang * 5 + 0.5) * 2.3 +
        Math.cos(ang * 9 - 1.1) * 1.3 +
        Math.sin(ang * 13 + nCoarse * 3.0) * 0.8;
      const effR = dist + radialLobes * 0.55;
      const maxR = 29 + (nCoarse - 0.5) * 4.0;

      let topY = -1;
      let isThroat = false;
      let isRim = false;
      let rimDist = 99;

      if (effR < maxR) {
        const rn = effR / maxR;
        // Broad flared apron rising to bulbous dome shoulder
        let h = 34 * Math.pow(Math.max(0, 1 - rn), 0.78) + 2.5;
        // Cauliflower sinter ridges radiating down flanks
        const sinterRidge = Math.sin(ang * 7 + rn * 5.2 + nCoarse * 2.5);
        h += sinterRidge * 1.7 * (1 - rn * 0.65) + (nFine - 0.45) * 1.8;

        // Raised bulbous collar around dry apex vent crater
        const ventR = dist / (6.8 + Math.sin(ang * 4) * 0.9);
        if (ventR < 1.55) {
          if (ventR >= 0.92) {
            const collarT = (ventR - 0.92) / 0.63;
            h += Math.sin(collarT * Math.PI) * 5.2 + (nFine - 0.5) * 1.2;
            isRim = true;
            rimDist = Math.abs(ventR - 1.2);
          } else {
            // Deep dry funnel vent throat
            const throatDepth = Math.pow(Math.max(0, 1 - ventR / 0.92), 1.35) * 16.5;
            h = 33 - throatDepth + (nFine - 0.5) * 1.0;
            isThroat = true;
          }
        }
        topY = Math.round(h);
      }

      // Secondary parasitic sinter blister fused to northeast slope
      const sdx = x - subCx;
      const sdz = z - subCz;
      const sAng = Math.atan2(sdz, sdx);
      const sDist = Math.hypot(sdx, sdz) + Math.sin(sAng * 6 + 1.2) * 0.9;
      if (sDist < 15.5) {
        const srn = sDist / 15.5;
        let sh = 20 * Math.pow(Math.max(0, 1 - srn), 0.8) + (nFine - 0.45) * 1.4;
        if (sDist < 3.6) {
          sh -= (1 - sDist / 3.6) * 6.0;
          if (sh > topY) isThroat = true;
        } else if (sDist < 5.8) {
          sh += Math.sin(((sDist - 3.6) / 2.2) * Math.PI) * 2.4;
          if (sh > topY) isRim = true;
        }
        if (Math.round(sh) > topY) {
          topY = Math.round(sh);
        }
      }

      if (topY < 1) continue;
      topY = Math.min(H - 2, topY);

      for (let y = 0; y <= topY; y++) {
        const band = ((y * 0.28 + nCoarse * 2.2) % 1 + 1) % 1;
        let color;
        let mat = 'stone';

        if (isThroat && y >= topY - 4) {
          if (y >= topY - 1 && dist < 6.4 && dist > 4.2) {
            color = pickFrom(turquoiseTrace, nFine);
            mat = 'glaze';
          } else {
            color = pickFrom(throatDark, (y / Math.max(1, topY)) * 0.5 + nFine * 0.5);
          }
        } else if (isRim && y >= topY - 3) {
          color = rimDist < 0.25 && nFine > 0.38
            ? pickFrom(peachLip, band * 0.6 + nFine * 0.4)
            : pickFrom(pearlPalette, nFine * 0.7);
          mat = 'glaze';
        } else if (y <= 3) {
          color = pickFrom(shadowSinter, nFine * 0.7 + (y / 4) * 0.3);
        } else if (band < 0.72) {
          const lobeGlaze = Math.sin(ang * 7 + y * 0.2) > 0.28;
          color = pickFrom(pearlPalette, band * 0.55 + nFine * 0.45);
          mat = lobeGlaze || y >= topY - 1 ? 'glaze' : 'stone';
        } else if (nCoarse > 0.54 && y > 6) {
          color = pickFrom(peachLip, (band - 0.72) / 0.28);
          mat = 'stone';
        } else {
          color = pickFrom(shadowSinter, (band - 0.72) / 0.28);
        }

        g.set(x, y, z, color, mat);
      }
    }
  }

  // Add subtle bulbous sinter nodules around the lower apron perimeter
  const nodules = [
    [16, 48, 3.2],
    [22, 57, 2.7],
    [47, 56, 3.4],
    [57, 45, 2.9],
    [19, 21, 2.6],
  ];
  for (const [nx, nz, nr] of nodules) {
    g.ellipsoid(nx, 2, nz, nr, nr * 0.85, nr, 0xe4dfd5, 'glaze');
    g.ellipsoid(nx, 0, nz, nr * 1.15, 2, nr * 1.15, 0xbab3a8, 'stone');
  }

  g.pruneFloatingVoxels();

  return finish(ID, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    voxelSizeMeters: VOXEL_SIZE,
  });
}

export const entry = Object.freeze({
  id: ID,
  name: 'Dry Silica Sinter Mound',
  nameZh: '干式硅华喷泉丘壳',
  category: 'biome_wonder',
  subGroup: 'hydrothermal',
  landformFamily: 'hydrothermal',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
