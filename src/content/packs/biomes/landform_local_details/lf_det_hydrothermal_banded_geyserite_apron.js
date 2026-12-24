import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_hydrothermal_banded_geyserite_apron';
const VOXEL_SIZE = 0.0625;
const W = 92;
const H = 26;
const D = 84;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'glaze']);

function hash2(x, z, seed = 521) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x, z, seed = 521) {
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

function fbm(x, z, seed = 521) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.09 + 5.1, z * 2.11 + 2.7, seed + 31) * 0.3 +
    noise2(x * 4.17 + 1.9, z * 4.13 + 8.3, seed + 59) * 0.15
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

  // Concentric hydrothermal mineral band palettes (strictly dry rock)
  const ringPalettes = [
    { colors: [0xf2ece0, 0xe6dfd0], mat: 'glaze' }, // alabaster geyserite
    { colors: [0xc9c4ba, 0xb5afa5], mat: 'stone' }, // silver-grey sinter
    { colors: [0xd9ab5b, 0xc4923f], mat: 'glaze' }, // golden-ochre mineral ring
    { colors: [0xb86435, 0x9c4c26], mat: 'stone' }, // rust-orange band
    { colors: [0x82a69f, 0x698c85], mat: 'glaze' }, // pale verdigris mineral ring
    { colors: [0x78533b, 0x61412d], mat: 'stone' }, // dusty umber outer ring
  ];
  const throatDark = [0x47413c, 0x36312d, 0x26221f];

  const cx = 42;
  const cz = 40;
  const rx = 40;
  const rz = 36;

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const nCoarse = fbm(x * 0.065, z * 0.065, 91);
      const nFine = fbm(x * 0.21, z * 0.21, 173);

      const dx = (x - cx) / rx;
      const dz = (z - cz) / rz;
      const ang = Math.atan2(dz, dx);
      const baseD = Math.hypot(dx, dz);

      const lobe =
        Math.sin(ang * 5 + 0.7) * 0.07 +
        Math.cos(ang * 8 - 0.5) * 0.045 +
        (nCoarse - 0.5) * 0.14;
      const d = baseD + lobe;
      if (d > 1.03) continue;

      // Subtle radial erosion runnels radiating from dry vent
      const runnel = Math.sin(ang * 14 + nCoarse * 3.0) > 0.78 ? -0.8 : 0;

      let h;
      let isThroat = false;
      let isCollar = false;

      if (d < 0.13) {
        // Sunken dry geyser throat
        const t = d / 0.13;
        h = 7 + Math.pow(t, 1.5) * 10;
        isThroat = true;
      } else if (d < 0.22) {
        // Raised dry sinter collar framing the throat
        const t = (d - 0.13) / 0.09;
        h = 17 + Math.sin(t * Math.PI) * 4.5 + (nFine - 0.5) * 1.1;
        isCollar = true;
      } else {
        // Sweeping apron descending in 6 fine concentric micro-terraces
        const apronT = (d - 0.22) / 0.81;
        const smooth = 16.5 * Math.pow(Math.max(0, 1 - apronT), 0.72) + 1.0;
        const terraceSteps = Math.floor(apronT * 6.5);
        const stepFrac = (apronT * 6.5) - terraceSteps;
        const lipBoost = stepFrac > 0.82 ? 0.9 : 0;
        h = Math.round(smooth * 0.55 + ((6.5 - terraceSteps) * 2.15) * 0.45 + lipBoost + runnel + (nFine - 0.45) * 1.1);
      }

      const topY = Math.max(1, Math.min(H - 2, Math.round(h)));

      // Determine concentric mineral band index from warped radius
      const bandCoord = (d * 9.5 + (nCoarse - 0.5) * 0.65);
      const bandIdx = Math.floor(Math.max(0, bandCoord)) % ringPalettes.length;
      const ring = ringPalettes[bandIdx];

      for (let y = 0; y <= topY; y++) {
        let color;
        let mat = 'stone';

        if (isThroat && y >= topY - 3) {
          color = pickFrom(throatDark, nFine);
        } else if (isCollar && y >= topY - 2) {
          color = pickFrom(ringPalettes[0].colors, nFine);
          mat = 'glaze';
        } else if (y === 0) {
          color = pickFrom(ringPalettes[5].colors, nFine);
        } else if (y >= topY - 1) {
          color = pickFrom(ring.colors, nFine * 0.75 + (y / H) * 0.25);
          mat = ring.mat;
        } else {
          // Slightly muted stratified interior matching ring tone
          color = pickFrom(ring.colors, Math.min(0.99, 0.35 + nFine * 0.55));
          mat = 'stone';
        }

        g.set(x, y, z, color, mat);
      }
    }
  }

  // Scattered low fused geyserite sinter bead nodules near outer margin
  const beads = [
    [18, 28, 2.5],
    [68, 24, 2.8],
    [71, 56, 2.6],
    [26, 65, 2.9],
    [54, 69, 2.4],
  ];
  for (const [bx, bz, br] of beads) {
    g.ellipsoid(bx, 1, bz, br, 2.0, br, 0xe6dfd0, 'glaze');
    g.ellipsoid(bx, 0, bz, br * 1.15, 1.2, br * 1.15, 0x8f7356, 'stone');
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
  name: 'Banded Geyserite Apron',
  nameZh: '条带间歇泉华岩裙',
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
