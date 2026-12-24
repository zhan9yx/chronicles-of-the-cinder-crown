import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_hydrothermal_mineral_crust_stepped_lip';
const VOXEL_SIZE = 0.0625;
const W = 80;
const H = 32;
const D = 60;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'glaze']);

function hash2(x, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x, z, seed = 313) {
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

function fbm(x, z, seed = 313) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.07 + 3.1, z * 2.03 + 5.7, seed + 13) * 0.3 +
    noise2(x * 4.15 + 6.9, z * 4.09 + 2.1, seed + 29) * 0.15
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

  const ivoryCrust = [0xf2ece0, 0xe5dcc9, 0xd4c7ad];
  const ochreBand = [0xdcb56b, 0xc99c4d, 0xb08036];
  const rustBand = [0xb35d32, 0x994823, 0x7a381d];
  const turquoiseBand = [0x76a8a2, 0x5d8d87, 0x48736f];
  const baseDark = [0x614c3b, 0x4f3d2f, 0x3e3025];

  // Five cascading terraced mineral-precipitate shelves descending toward +Z
  const stepLevels = [
    { zEnd: 17, h: 26, wobble: 2.2 },
    { zEnd: 25, h: 21, wobble: 2.8 },
    { zEnd: 34, h: 16, wobble: 3.1 },
    { zEnd: 43, h: 11, wobble: 2.9 },
    { zEnd: 51, h: 6, wobble: 2.5 },
  ];

  for (let z = 3; z < D - 3; z++) {
    for (let x = 4; x < W - 4; x++) {
      const nCoarse = fbm(x * 0.08, z * 0.08, 77);
      const nFine = fbm(x * 0.24, z * 0.24, 151);

      // Tapered organic footprint along X
      const xn = (x - W / 2) / 36;
      const archCurve = 1 - xn * xn * 0.92;
      if (archCurve < 0.08) continue;

      const xShift = xn * xn * 7.5; // slight amphitheater curve
      const zEff = z - xShift + Math.sin(x * 0.22 + nCoarse * 3.2) * 2.1;
      const zBackEdge = 17 + Math.sin(x * 0.31) * stepLevels[0].wobble * 0.65;
      const zRearBase = 3 + xn * xn * 7.0 + (nCoarse - 0.5) * 3.2;

      let stepIdx = -1;
      let targetH = -1;
      let isLip = false;

      if (zEff < zBackEdge - 4.0) {
        // Organic sloped rear rock apron behind the top terrace so back face is never a flat cut wall
        const backSpan = Math.max(4, (zBackEdge - 4.0) - zRearBase);
        const bt = (zEff - zRearBase) / backSpan;
        if (bt <= 0.0) continue;
        stepIdx = 0;
        const smoothSlope = Math.pow(Math.min(1, bt), 0.85);
        targetH = Math.max(1.5, stepLevels[0].h * smoothSlope);
        if (bt > 0.35 && bt < 0.88 && Math.sin(bt * 12 + nCoarse * 2.5) > 0.3) {
          targetH += 1.0; // subtle natural rock ledges on the back slope
        }
      } else {
        for (let i = 0; i < stepLevels.length; i++) {
          const s = stepLevels[i];
          const edge = s.zEnd + Math.sin(x * 0.31 + i * 1.4) * s.wobble * 0.65;
          if (zEff <= edge) {
            stepIdx = i;
            targetH = s.h;
            if (edge - zEff < 2.6) {
              isLip = true;
              // Slightly raised rounded precipitate overflow lip
              targetH += 1;
            } else if (edge - zEff < 6.0 && i > 0) {
              // Shallow dry micro-terracette pocket behind each lip
              targetH -= 1;
            }
            break;
          }
        }
      }

      if (stepIdx < 0) continue;

      // Soften ends naturally
      const edgeTaper = Math.min(1, Math.pow(archCurve, 0.45));
      const ribNoise = Math.sin(x * 0.62 + stepIdx * 1.7 + nCoarse * 3.0);
      const topY = Math.min(
        H - 3,
        Math.max(1, Math.round(targetH * edgeTaper + (nFine - 0.45) * 1.5))
      );

      for (let y = 0; y <= topY; y++) {
        const bandVal = (y * 0.26 + nCoarse * 1.8 + Math.sin(x * 0.09) * 0.7) % 4;
        const b = bandVal < 0 ? bandVal + 4 : bandVal;
        let color;
        let mat = 'stone';

        if (y <= 1) {
          color = pickFrom(baseDark, nFine);
        } else if (isLip && y >= topY - 1) {
          color = pickFrom(ivoryCrust, nFine * 0.65);
          mat = 'glaze';
        } else if (b < 1.15) {
          color = pickFrom(ivoryCrust, (b / 1.15) * 0.7 + nFine * 0.3);
          mat = y === topY || ribNoise > 0.35 ? 'glaze' : 'stone';
        } else if (b < 2.2) {
          color = pickFrom(ochreBand, ((b - 1.15) / 1.05) * 0.8 + nFine * 0.2);
          mat = y === topY ? 'glaze' : 'stone';
        } else if (b < 3.1) {
          color = pickFrom(rustBand, (b - 2.2) / 0.9);
          mat = 'stone';
        } else {
          // Discrete turquoise-mineral rock banding (strictly dry mineral stain, zero water)
          color = pickFrom(turquoiseBand, (b - 3.1) / 0.9);
          mat = nFine > 0.42 ? 'glaze' : 'stone';
        }

        g.set(x, y, z, color, mat);
      }

      // Small crystalline salt-crust stubs right along lip edges
      if (isLip && ribNoise > 0.52 && nFine > 0.56 && topY < H - 4) {
        g.set(x, topY + 1, z, 0xf4efe4, 'glaze');
        if (nFine > 0.72) g.set(x, topY + 2, z, 0xe7dfc9, 'glaze');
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
  name: 'Mineral Crust Stepped Lip',
  nameZh: '矿盐结晶阶状泉唇',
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
