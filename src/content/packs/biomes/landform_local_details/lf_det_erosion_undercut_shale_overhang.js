/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_erosion_undercut_shale_overhang.js
 * Wave BLD-LANDFORM-DETAIL-42 (Slice L03)
 * lf_det_erosion_undercut_shale_overhang - 水蚀掏空页岩悬檐
 * True-scale local geological formation at voxelSizeMeters = 0.0625 (16 voxels = 1.0 m).
 * Fissile laminated dark shale ledge deeply undercut beneath a sturdy protruding
 * upper sandstone cap shelf, grounded solidly at y = 0 with fallen shale platelets.
 * Strictly dry-shell: zero water, zero floating voxels.
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'lf_det_erosion_undercut_shale_overhang';
export const name = 'Undercut Shale Overhang';
export const nameZh = '水蚀掏空页岩悬檐';
export const category = 'biome_wonder';
export const subGroup = 'erosion';
export const landformFamily = 'erosion';
export const voxelSizeMeters = 0.0625;
export const dryShell = true;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = voxelSizeMeters;
const DIM_X = 82;
const DIM_Y = 62;
const DIM_Z = 68;
const CX = 41;

const SHALE_PAL = Object.freeze([0x2c323a, 0x383f49, 0x454c56, 0x242930, 0x4c4d50]);
const SAND_PAL = Object.freeze([0xb89c72, 0xc9af84, 0xa3855d, 0xd4be95, 0x937652]);

function hash2(x, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 37) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function tint(hex, mul) {
  const r = clamp(Math.round(((hex >> 16) & 255) * mul), 0, 255);
  const g = clamp(Math.round(((hex >> 8) & 255) * mul), 0, 255);
  const b = clamp(Math.round((hex & 255) * mul), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function shaleColor(x, y, z, darkMul = 1.0) {
  const lam = Math.abs(Math.floor(y + Math.sin(x * 0.1) * 1.2)) % SHALE_PAL.length;
  const base = SHALE_PAL[lam];
  const streak = 0.9 + hash3(Math.floor(x / 3), y, Math.floor(z / 2), 61) * 0.18;
  return tint(base, streak * darkMul);
}

function sandstoneColor(x, y, z, darkMul = 1.0) {
  const course = Math.abs(Math.floor((y + Math.sin(x * 0.08 + z * 0.06) * 1.1) / 3)) % SAND_PAL.length;
  const base = SAND_PAL[course];
  const grain = 0.9 + hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 71) * 0.18;
  return tint(base, grain * darkMul);
}

function buildOverhangFormation(g) {
  for (let x = 5; x < DIM_X - 5; x++) {
    const nx = (x - CX) / 36;
    if (Math.abs(nx) > 1.0) continue;

    // Wing taper so ends wrap back naturally into the hillside silhouette
    const wing = Math.cos(nx * Math.PI * 0.48);
    const backZ = Math.round(7 + (1 - wing) * 10 + Math.sin(x * 0.14) * 2.2);

    // Lower solid bedrock ledge apron reaching forward under the overhang
    const apronFrontZ = Math.round(backZ + 12 + wing * 40 + Math.sin(x * 0.19) * 3.0);
    for (let z = backZ; z <= Math.min(DIM_Z - 4, apronFrontZ); z++) {
      const t = (z - backZ) / Math.max(1, apronFrontZ - backZ);
      const apronH = Math.max(1, Math.round(4.5 * (1 - t * 0.72) + Math.sin(x * 0.25 + z * 0.22) * 0.9));
      for (let y = 0; y <= apronH; y++) {
        g.set(x, y, z, shaleColor(x, y, z, y === apronH ? 1.04 : 0.86), 'stone');
      }
    }

    // Main rock wall (y = 3..58) with deeply undercut dark shale notch (y = 6..32)
    // beneath a sturdy projecting sandstone caprock shelf (y = 33..56).
    const maxY = Math.round(46 + wing * 11 + Math.sin(x * 0.17) * 2.0);
    for (let y = 0; y <= maxY; y++) {
      let frontZ;
      const isShale = y <= 32 + Math.round(Math.sin(x * 0.11) * 1.5);

      if (isShale) {
        // Deep concave undercut notch strongest around y = 18 and center x
        const notchT = clamp((y - 4) / 28, 0, 1);
        const undercut = Math.sin(notchT * Math.PI) * (15.5 + wing * 6.5);
        const flakeOut = (y % 3 === 0 ? 1.2 : 0) + Math.sin(x * 0.35 + y * 0.7) * 0.8;
        frontZ = Math.round(backZ + 22 + wing * 16 - undercut + flakeOut);
      } else {
        // Sturdy cantilevered sandstone overhang projecting forward
        const capT = (y - 33) / Math.max(1, maxY - 33);
        const browStep = capT < 0.2 ? capT * 14 : capT > 0.75 ? -(capT - 0.75) * 16 : 2.8;
        const jointCrack = Math.abs(Math.sin(x * 0.23)) < 0.08 ? -2 : 0;
        frontZ = Math.round(backZ + 24 + wing * 26 + browStep + jointCrack + Math.cos(x * 0.21 + y * 0.12) * 1.6);
      }

      // Organic rear slope so BACK 3/4 and SIDE (+X) have a natural hillside bevel instead of a sheer cut wall
      const yT = y / Math.max(1, maxY);
      const backSlope = Math.round(Math.pow(Math.max(0, yT - 0.12), 1.35) * 10 + Math.sin(x * 0.21 + y * 0.14) * 1.4);
      const rowBackZ = backZ + backSlope;

      frontZ = clamp(frontZ, rowBackZ + 6, DIM_Z - 4);
      for (let z = rowBackZ; z <= frontZ; z++) {
        // Slightly darken deep interior pocket for natural cavity contrast
        const insideNotch = isShale && y > 8 && y < 31 && z > frontZ - 5;
        if (isShale) {
          g.set(x, y, z, shaleColor(x, y, z, insideNotch ? 0.72 : 0.96), 'stone');
        } else {
          const underside = y <= 35 && z > frontZ - 14;
          const col = sandstoneColor(x, y, z, underside ? 0.76 : 1.0);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }
}

function buildShalePlateletsAndMoss(g, isLod1) {
  // Fallen thin flat shale platelets piled along the dry undercut drip-line
  const plates = [
    [CX - 14, 4, 45, 7.2, 1.4, 4.8],
    [CX + 9, 4, 48, 8.0, 1.5, 5.2],
    [CX - 3, 5, 42, 6.4, 1.6, 4.2],
    [CX + 21, 3, 40, 6.0, 1.3, 4.4],
    [CX - 23, 3, 36, 5.8, 1.4, 4.1],
  ];
  for (const [px, py, pz, rx, ry, rz] of plates) {
    g.ellipsoid(px, py, pz, rx, ry, rz, (x, y, z) => shaleColor(x, y, z, 1.08), 'stone');
    g.ellipsoid(px, 1, pz, rx * 0.8, 2.2, rz * 0.8, (x, y, z) => shaleColor(x, y, z, 0.82), 'stone');
  }

  // Thick flank buttress ribs anchoring ends solidly down to y = 0
  g.ellipsoid(CX - 26, 12, 26, 9.5, 13.0, 10.5, (x, y, z) => shaleColor(x, y, z, 0.92), 'stone');
  g.ellipsoid(CX + 26, 12, 27, 9.5, 13.0, 10.0, (x, y, z) => shaleColor(x, y, z, 0.94), 'stone');

  if (!isLod1) {
    // Sparse dry moss/lichen patches clinging to the sunlit sandstone brow
    const mossSpots = [
      [CX - 12, 54, 46, 3.2, 1.6, 2.5],
      [CX + 6, 55, 48, 3.8, 1.5, 2.8],
      [CX + 18, 50, 41, 2.8, 1.4, 2.3],
    ];
    for (const [mx, my, mz, rx, ry, rz] of mossSpots) {
      g.ellipsoid(
        mx,
        my,
        mz,
        rx,
        ry,
        rz,
        (x, y, z) => tint(hash2(x, z, 41) > 0.45 ? 0x587640 : 0x3c542e, 0.9 + hash3(x, y, z, 3) * 0.2),
        'foliage'
      );
    }
  }
}

export function build(opts = {}) {
  const isLod1 = (opts?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildOverhangFormation(g);
  buildShalePlateletsAndMoss(g, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(id, g, opts, {
    category,
    subGroup,
    landformFamily,
    voxelSizeMeters: VS,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    groundOffsetY: 0,
  });
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category,
  subGroup,
  landformFamily,
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
