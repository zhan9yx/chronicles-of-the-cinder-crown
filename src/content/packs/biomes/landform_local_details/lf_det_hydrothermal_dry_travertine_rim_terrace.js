import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_hydrothermal_dry_travertine_rim_terrace';
const VOXEL_SIZE = 0.0625;
const W = 88;
const H = 36;
const D = 76;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'glaze']);

function hash2(x, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x, z, seed = 101) {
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

function fbm(x, z, seed = 101) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.03 + 7.1, z * 2.07 + 3.4, seed + 17) * 0.3 +
    noise2(x * 4.11 + 2.3, z * 4.05 + 9.2, seed + 41) * 0.15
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

  const ivoryPalette = [0xf2e9d8, 0xeadec8, 0xe0d0b4, 0xd4c09e];
  const warmBandPalette = [0xc9ae83, 0xba9668, 0xa87e4f, 0x8f663c];
  const basinFloorPalette = [0xd8c9ad, 0xcab897, 0xb8a37f, 0xa38b65];
  const darkBasePalette = [0x8b7050, 0x765d41, 0x624c34];

  // Four overlapping dry scalloped travertine rimstone pools descending toward +Z
  const pools = [
    { cx: 44, cz: 22, rx: 22, rz: 15, rimY: 28, floorY: 21, rimW: 3.1, scallopAmp: 2.0, scallopFreq: 7, phase: 0.4 },
    { cx: 29, cz: 38, rx: 19, rz: 14, rimY: 20, floorY: 13, rimW: 2.8, scallopAmp: 1.8, scallopFreq: 6, phase: 1.6 },
    { cx: 59, cz: 41, rx: 18, rz: 13, rimY: 17, floorY: 11, rimW: 2.7, scallopAmp: 1.7, scallopFreq: 6, phase: 2.7 },
    { cx: 44, cz: 54, rx: 21, rz: 13, rimY: 11, floorY: 5, rimW: 2.5, scallopAmp: 1.9, scallopFreq: 8, phase: 0.9 },
  ];

  // Solid rear buttress ridge anchoring the highest terrace
  const rearMoundCx = 44;
  const rearMoundCz = 14;

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const nFine = fbm(x * 0.14, z * 0.14, 303);
      const nCoarse = fbm(x * 0.06, z * 0.06, 19);
      const fluteWave = Math.sin(x * 0.58 + z * 0.27 + nCoarse * 4.5);

      let maxTop = -1;
      let zone = 'outer'; // 'rim', 'basin', 'wall', 'apron'
      let poolRef = null;
      let distNormBest = 99;

      // Grounded rear travertine shoulder behind the upper pool
      {
        const dx = (x - rearMoundCx) / 24;
        const dz = (z - rearMoundCz) / 11;
        const d = Math.hypot(dx, dz) + (nCoarse - 0.5) * 0.22;
        if (d < 1.08) {
          const h = Math.round(29 * Math.pow(Math.max(0, 1 - d * 0.85), 0.72) + nFine * 3.0);
          if (h > maxTop) {
            maxTop = h;
            zone = d < 0.7 ? 'apron' : 'wall';
            distNormBest = d;
          }
        }
      }

      // Evaluate each scalloped pool from lowest to highest so upper pools sit cleanly on top
      for (let i = pools.length - 1; i >= 0; i--) {
        const p = pools[i];
        const dx = x - p.cx;
        const dz = z - p.cz;
        const ang = Math.atan2(dz, dx);
        const scallop =
          Math.sin(ang * p.scallopFreq + p.phase) * p.scallopAmp * 0.55 +
          Math.cos(ang * (p.scallopFreq * 2 - 1) - p.phase) * p.scallopAmp * 0.28;
        const rScale = 1 + scallop / Math.max(10, p.rx);
        const d = Math.hypot(dx / (p.rx * rScale), dz / (p.rz * rScale));

        // Base apron skirt reaching solidly to y = 0
        const skirtMax = 1.24 + (nCoarse - 0.5) * 0.14;
        if (d <= skirtMax) {
          let h = -1;
          let zType = 'apron';

          if (d <= 0.80) {
            // Concave dry empty basin floor with fine radial crack relief
            const dish = 1 - Math.pow(d / 0.80, 2.2);
            const crack = Math.abs(Math.sin(ang * 9 + nFine * 5)) < 0.12 ? -1 : 0;
            h = Math.round(p.floorY - dish * 1.6 + (nFine - 0.45) * 1.4 + crack * 0.5);
            zType = 'basin';
          } else if (d <= 1.03) {
            // Raised rounded travertine rimstone dam wall
            const rimT = (d - 0.80) / 0.23;
            const arch = Math.sin(rimT * Math.PI);
            const crestWave = (nFine - 0.5) * 1.6 + Math.sin(ang * p.scallopFreq + p.phase) * 0.65;
            h = Math.round(p.rimY - 1.5 + arch * 2.8 + crestWave);
            zType = 'rim';
          } else {
            // Exterior fluted travertine drapery wall sloping solidly to ground
            const wallT = (d - 1.03) / (skirtMax - 1.03);
            const flute = fluteWave > 0.25 ? 1.15 : fluteWave < -0.35 ? -0.6 : 0;
            const curve = Math.pow(Math.max(0, 1 - wallT), 0.78);
            h = Math.round(p.rimY * curve + flute * (1 - wallT * 0.65) + (nFine - 0.5) * 1.3);
            zType = 'wall';
          }

          // Higher pool overrides if it creates a taller feature (or inside its own basin)
          if (zType === 'basin' && i === 0 && d < 0.76) {
            maxTop = Math.min(Math.max(h, p.floorY - 2), p.rimY - 3);
            zone = zType;
            poolRef = p;
            distNormBest = d;
          } else if (h > maxTop) {
            maxTop = h;
            zone = zType;
            poolRef = p;
            distNormBest = d;
          }
        }
      }

      if (maxTop < 1) continue;
      const topY = Math.min(H - 2, maxTop);

      for (let y = 0; y <= topY; y++) {
        // Horizontal sedimentary travertine banding
        const bandCoord = y * 0.34 + nCoarse * 2.8 + Math.sin(x * 0.11 + z * 0.13) * 0.8;
        const bandFrac = ((bandCoord % 1) + 1) % 1;
        const isDripStreak = fluteWave > 0.38 && nFine > 0.42;

        let color;
        let mat = 'stone';

        if (y <= 2) {
          color = pickFrom(darkBasePalette, nFine * 0.65 + (y / 3) * 0.35);
        } else if (zone === 'rim' && y >= topY - 2) {
          color = pickFrom(ivoryPalette, nFine * 0.6 + (bandFrac < 0.5 ? 0.1 : 0.35));
          mat = y >= topY - 1 ? 'glaze' : 'stone';
        } else if (zone === 'basin' && y >= topY - 1) {
          color = pickFrom(basinFloorPalette, nFine * 0.8 + distNormBest * 0.25);
          mat = nFine > 0.62 ? 'glaze' : 'stone';
        } else if (isDripStreak && y > 3) {
          color = pickFrom(warmBandPalette, bandFrac * 0.7 + nFine * 0.3);
          mat = bandFrac > 0.55 ? 'glaze' : 'stone';
        } else if (bandFrac < 0.62) {
          color = pickFrom(ivoryPalette, Math.min(0.99, bandFrac + nFine * 0.35));
          if (y === topY && poolRef) mat = 'glaze';
        } else {
          color = pickFrom(warmBandPalette, (bandFrac - 0.62) / 0.38);
        }

        g.set(x, y, z, color, mat);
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
  name: 'Dry Travertine Rim Terrace',
  nameZh: '干式阶梯钙华泉台边沿',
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
