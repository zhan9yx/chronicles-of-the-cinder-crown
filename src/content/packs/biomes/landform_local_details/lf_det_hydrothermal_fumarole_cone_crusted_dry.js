import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_hydrothermal_fumarole_cone_crusted_dry';
const VOXEL_SIZE = 0.0625;
const W = 60;
const H = 56;
const D = 60;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'glaze']);

function hash2(x, z, seed = 419) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x, z, seed = 419) {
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

function fbm(x, z, seed = 419) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.13 + 2.9, z * 2.09 + 7.1, seed + 23) * 0.3 +
    noise2(x * 4.21 + 5.3, z * 4.17 + 1.7, seed + 47) * 0.15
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

  const basaltPalette = [0x59524c, 0x48423d, 0x38332f, 0x2c2825];
  const sulfateCrust = [0xe6e1d5, 0xd4cec2, 0xbdb7ab];
  const sulfurPalette = [0xdfc260, 0xcba944, 0xb08a2f];
  const rustAccent = [0xb36a35, 0x944e25];

  const mainCx = 30;
  const mainCz = 30;

  // Two secondary fused fumarole mini-cones buttressing the main cone
  const sideCones = [
    { cx: 43, cz: 23, baseR: 12.5, topR: 4.5, h: 26, throatD: 10 },
    { cx: 18, cz: 39, baseR: 11.0, topR: 4.0, h: 20, throatD: 8 },
  ];

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const nCoarse = fbm(x * 0.09, z * 0.09, 53);
      const nFine = fbm(x * 0.25, z * 0.25, 127);

      const dx = x - mainCx;
      const dz = z - mainCz;
      const ang = Math.atan2(dz, dx);
      const dist = Math.hypot(dx, dz);

      // Sharp vertical fluted mineral ribs radiating from summit
      const rib =
        Math.sin(ang * 8 + 0.3) * 1.45 +
        Math.cos(ang * 13 - 0.8) * 0.85;
      const effDist = dist + rib * 0.52;
      const maxBaseR = 24.5 + (nCoarse - 0.5) * 3.5;

      let topY = -1;
      let zone = 'body';

      if (effDist < maxBaseR) {
        const rn = Math.max(0, effDist / maxBaseR);
        // Steep concave volcanic fumarole profile
        let h = 46 * Math.pow(Math.max(0, 1 - rn), 0.92) + 2;
        h += (nFine - 0.45) * 2.2 + rib * 0.55 * (1 - rn * 0.5);

        // Jagged summit crown collar & deep hollow dry vent shaft
        const rimR = 6.2 + Math.sin(ang * 5 + 0.4) * 0.9;
        if (dist < rimR + 3.2) {
          if (dist >= rimR - 0.6) {
            const crestT = Math.max(0, 1 - Math.abs(dist - (rimR + 1.0)) / 2.2);
            const jag = Math.max(0, Math.sin(ang * 7 + nFine * 4.0)) * 4.5 + (nFine - 0.3) * 2.2;
            h = Math.max(h, 43 + crestT * 4.2 + jag);
            zone = 'rim';
          } else {
            const innerT = dist / Math.max(1, rimR - 0.6);
            h = 23 + Math.pow(innerT, 1.8) * 19 + (nFine - 0.5) * 1.5;
            zone = 'throat';
          }
        }
        topY = Math.round(h);
      }

      // Evaluate side mini-cones
      for (const sc of sideCones) {
        const sdx = x - sc.cx;
        const sdz = z - sc.cz;
        const sAng = Math.atan2(sdz, sdx);
        const sDist = Math.hypot(sdx, sdz) + Math.sin(sAng * 6) * 0.7;
        if (sDist < sc.baseR) {
          const srn = sDist / sc.baseR;
          let sh = sc.h * Math.pow(Math.max(0, 1 - srn), 0.85) + (nFine - 0.45) * 1.5;
          if (sDist < sc.topR * 0.65) {
            sh -= (1 - sDist / (sc.topR * 0.65)) * sc.throatD;
            if (Math.round(sh) > topY) {
              topY = Math.round(sh);
              zone = 'throat';
            }
          } else if (sDist < sc.topR * 1.15) {
            sh += 2.2 + Math.max(0, Math.sin(sAng * 5)) * 1.8;
            if (Math.round(sh) > topY) {
              topY = Math.round(sh);
              zone = 'rim';
            }
          } else if (Math.round(sh) > topY) {
            topY = Math.round(sh);
            zone = 'body';
          }
        }
      }

      if (topY < 1) continue;
      topY = Math.min(H - 2, topY);

      for (let y = 0; y <= topY; y++) {
        const hNorm = y / Math.max(1, topY);
        const crustFactor = hNorm * 0.68 + rib * 0.08 + nCoarse * 0.35;
        let color;
        let mat = 'stone';

        if (zone === 'throat' && y >= topY - 4) {
          color = pickFrom(basaltPalette, 0.75 + nFine * 0.25);
        } else if (zone === 'rim' && y >= topY - 6) {
          if (nFine > 0.42) {
            color = pickFrom(sulfurPalette, nFine * 0.75 + (y / H) * 0.25);
            mat = 'glaze';
          } else {
            color = pickFrom(sulfateCrust, nFine * 0.8);
            mat = 'glaze';
          }
        } else if (y <= 4) {
          color = pickFrom(basaltPalette, nFine * 0.65);
        } else if (crustFactor > 0.72 && rib > -0.2) {
          color = nFine > 0.56
            ? pickFrom(sulfurPalette, nCoarse)
            : pickFrom(sulfateCrust, nFine * 0.8);
          mat = nFine > 0.48 ? 'glaze' : 'stone';
        } else if (crustFactor > 0.56 && nFine > 0.52) {
          color = pickFrom(rustAccent, nCoarse);
          mat = 'stone';
        } else {
          color = pickFrom(basaltPalette, Math.max(0, Math.min(0.99, (1 - hNorm) * 0.65 + nFine * 0.35)));
        }

        g.set(x, y, z, color, mat);
      }
    }
  }

  // Upward-pointing crystalline sulfur-salt spire teeth fused around the main crater lip
  const toothCount = 9;
  for (let i = 0; i < toothCount; i++) {
    const a = (i / toothCount) * Math.PI * 2 + 0.25;
    const tx = Math.round(mainCx + Math.cos(a) * 6.8);
    const tz = Math.round(mainCz + Math.sin(a) * 6.8);
    const baseY = 44;
    const spireH = 4 + (i % 3) * 2;
    for (let dy = 0; dy <= spireH; dy++) {
      const col = dy >= spireH - 1 ? 0xebcf6e : dy >= 2 ? 0xd2b34c : 0xe0dbd0;
      g.set(tx, baseY + dy, tz, col, 'glaze');
      if (dy < spireH - 1) {
        g.set(tx + (Math.cos(a) > 0 ? 1 : -1), baseY + dy, tz, 0xd8d2c6, 'stone');
      }
    }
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
  name: 'Crusted Dry Fumarole Cone',
  nameZh: '干式硫盐结壳喷气锥',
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
