import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_hydrothermal_iron_ochre_seep_ledge_dry';
const VOXEL_SIZE = 0.0625;
const W = 76;
const H = 38;
const D = 64;
const CANONICAL_MATERIALS = Object.freeze(['stone', 'soil', 'sand', 'glaze']);

function hash2(x, z, seed = 631) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x, z, seed = 631) {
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

function fbm(x, z, seed = 631) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.05 + 4.7, z * 2.13 + 3.1, seed + 29) * 0.3 +
    noise2(x * 4.19 + 7.3, z * 4.07 + 6.1, seed + 61) * 0.15
  );
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function smax(a, b, k = 3.5) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
}

function pickFrom(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

function benchHeight(wx, wz, cx, cz, rx, rz, peak, flatTop = 0.36, angle = 0) {
  const dx = wx - cx;
  const dz = wz - cz;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const lx = (dx * ca - dz * sa) / rx;
  const lz = (dx * sa + dz * ca) / rz;
  const d = Math.hypot(lx, lz);
  if (d >= 1.15) return -2;
  const plateau = 1 - smoothstep(flatTop, 1.08, d);
  return peak * Math.pow(plateau, 0.78);
}

function flowMask(wx, wz, x0, z0, x1, z1, r0, r1) {
  const vx = x1 - x0;
  const vz = z1 - z0;
  const len2 = Math.max(1e-4, vx * vx + vz * vz);
  const t = Math.max(0, Math.min(1, ((wx - x0) * vx + (wz - z0) * vz) / len2));
  const px = x0 + vx * t;
  const pz = z0 + vz * t;
  const d = Math.hypot(wx - px, wz - pz);
  const r = r0 + (r1 - r0) * t;
  if (d >= r * 1.18) return { w: 0, t };
  const w = 1 - smoothstep(r * 0.42, r * 1.12, d);
  return { w, t };
}

export function build(opts = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATERIALS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  // Cool dark host slate/andesite contrasting with continuous dried iron-ochre mineral terraces
  const hostRock = [0x6a6e72, 0x575b5f, 0x45494d, 0x35393d];
  const mineralSoil = [0x6d5240, 0x5b4436, 0x4c3a30];
  const ironRust = [0xc96c2e, 0xb05323, 0x913b1c, 0x6f2a18];
  const limoniteAmber = [0xdc983b, 0xc67f2b, 0xa86421];
  const dryCrustEdge = [0xe2d4bc, 0xcfbc9f, 0xb9a487];

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const nCoarse = fbm(x * 0.065, z * 0.065, 67);
      const nMid = fbm(x * 0.14, z * 0.14, 103);
      const nFine = fbm(x * 0.25, z * 0.25, 149);

      // Asymmetric domain warp for organic stratification
      const wx = x + (nCoarse - 0.5) * 8.5 + (nMid - 0.5) * 2.8;
      const wz = z + (fbm(x * 0.07, z * 0.07, 211) - 0.5) * 7.5 + (nMid - 0.5) * 2.4;

      // Perimeter skirt taper so every edge grounds cleanly to y = 0 with zero clipping
      const ex = Math.min(x - 2, W - 3 - x);
      const ez = Math.min(z - 2, D - 3 - z);
      const edgeFade = smoothstep(0, 7.0, Math.min(ex, ez));
      if (edgeFade <= 0.01) continue;

      // Four asymmetric overlapping stepped rock benches (no symmetric prism)
      const hWestBluff = benchHeight(wx, wz, 25, 21, 19.5, 13.5, 22.5, 0.34, -0.22);
      const hCenterBench = benchHeight(wx, wz, 42, 23, 18.0, 13.0, 15.8, 0.38, 0.18);
      const hEastShoulder = benchHeight(wx, wz, 56, 31, 13.5, 12.5, 10.2, 0.35, -0.35);
      const hFrontTerrace = benchHeight(wx, wz, 37, 38, 28.5, 18.5, 7.6, 0.42, 0.09);

      let rawH = smax(hWestBluff, hCenterBench, 4.2);
      rawH = smax(rawH, hEastShoulder, 3.8);
      rawH = smax(rawH, hFrontTerrace, 4.6);

      // Soft lower skirt foot tying the entire outcrop organically into the ground plane
      const hFoot = benchHeight(wx, wz, 38, 32, 34.5, 27.5, 2.8, 0.55, 0.05);
      rawH = smax(rawH, hFoot, 3.2);

      rawH *= edgeFade;
      if (rawH < 0.45) continue;

      // Continuous mineral seepage channels flowing directly down the united stepped surface
      const fMain = flowMask(wx, wz, 26, 22, 34, 48, 5.2, 16.5);
      const fBranch = flowMask(wx, wz, 42, 25, 49, 45, 4.5, 12.5);
      const fBridge = flowMask(wx, wz, 31, 33, 46, 36, 7.0, 8.5);
      const seepW = Math.max(fMain.w, fBranch.w * 0.94, fBridge.w * 0.85);
      const seepT = fMain.w >= fBranch.w ? fMain.t : fBranch.t;

      // Subtle terraced travertine micro-stepping (no razor cliffs, no pinched seams)
      const stepFreq = seepW > 0.25 ? 2.6 : 3.2;
      const stepPhase = rawH / stepFreq;
      const stepped = (Math.floor(stepPhase) + smoothstep(0.28, 0.76, stepPhase - Math.floor(stepPhase))) * stepFreq;
      const rib = seepW > 0.2 ? Math.sin((wx * 0.48 + wz * 0.22) + nCoarse * 3.0) * 0.45 * seepW : 0;
      const crustLift = seepW > 0.15 ? smoothstep(0.15, 0.85, seepW) * (1.25 + (1 - seepT) * 0.55) : 0;
      const microNoise = (nFine - 0.48) * 1.15;

      const finalH = (rawH * 0.48 + stepped * 0.52) + crustLift + rib + microNoise;
      const topY = Math.min(H - 2, Math.max(0, Math.round(finalH)));
      if (topY < 1 && rawH < 0.8) continue;

      const isSeep = seepW > 0.26;
      const isSeepEdge = seepW > 0.16 && seepW <= 0.44;
      const isRimLip = seepW > 0.3 && Math.abs((stepPhase - Math.floor(stepPhase)) - 0.72) < 0.15;

      for (let y = 0; y <= topY; y++) {
        const strataBand = ((y * 0.29 + nCoarse * 1.4) % 1 + 1) % 1;
        let color;
        let mat = 'stone';

        if (isSeep && y >= topY - 3) {
          if ((isSeepEdge || isRimLip) && y >= topY - 1 && nFine > 0.34) {
            color = pickFrom(dryCrustEdge, nFine);
            mat = y === topY && nFine > 0.58 ? 'glaze' : 'sand';
          } else if (seepT < 0.36 && y >= topY - 1 && nFine > 0.36) {
            color = pickFrom(limoniteAmber, nFine * 0.75 + strataBand * 0.25);
            mat = 'glaze';
          } else {
            color = pickFrom(ironRust, Math.min(0.99, seepT * 0.52 + strataBand * 0.28 + nFine * 0.26));
            mat = y === topY && nFine > 0.42 ? 'glaze' : 'stone';
          }
        } else if (isSeepEdge && y >= topY - 2) {
          if (y === topY && nFine > 0.48) {
            color = pickFrom(dryCrustEdge, nFine * 0.85);
            mat = 'sand';
          } else {
            color = pickFrom(mineralSoil, nFine * 0.65 + strataBand * 0.35);
            mat = 'soil';
          }
        } else {
          // Cool dark slate/andesite host rock with warm soil scree at the grounded skirt
          const shadeT = strataBand * 0.58 + nFine * 0.42;
          if (y <= 1 && nMid > 0.42) {
            color = pickFrom(mineralSoil, shadeT);
            mat = 'soil';
          } else {
            color = pickFrom(hostRock, y < 3 ? Math.min(0.99, shadeT + 0.28) : shadeT);
            mat = 'stone';
          }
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
  name: 'Dry Iron Ochre Seep Ledge',
  nameZh: '铁赭色矿质渗岩干台',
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
