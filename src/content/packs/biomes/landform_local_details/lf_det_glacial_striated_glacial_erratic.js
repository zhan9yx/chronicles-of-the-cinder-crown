/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_glacial_striated_glacial_erratic.js
 * Wave BLD-LANDFORM-DETAIL-42: Striated Glacial Erratic Boulder.
 * Massive faceted foreign granite erratic resting solidly and deeply wedged into a grounded
 * glacial till and cobble bed, featuring subtle parallel ice-scoured striations across the
 * broad whaleback top, a plucked lee face, and crusty alpine lichen.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_glacial_striated_glacial_erratic';
export const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m

const DIM_X = 88; // 5.50 m
const DIM_Y = 56; // 3.50 m
const DIM_Z = 72; // 4.50 m
const CX = 44;
const CZ = 36;

const PAL = Object.freeze({
  graniteDeep: 0x5c6066,
  graniteDark: 0x73777d,
  graniteMid: 0x8e9196,
  granitePale: 0xaab0b5,
  graniteFeldspar: 0xbca6a0,
  graniteQuartz: 0xd0d4d8,
  grooveDark: 0x62666c,
  grooveBright: 0xaab0b6,
  tillDark: 0x4d4a45,
  tillMid: 0x67625b,
  tillGravel: 0x827c73,
  slateCobble: 0x46515d,
  lichenYellow: 0x9ea34a,
  lichenGreen: 0x708749,
  lichenRust: 0xb06d38,
  mossAlpine: 0x4c6b3b,
});

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fbm3(x, y, z) {
  const n1 = Math.sin(x * 0.12 + z * 0.08) * Math.cos(y * 0.12 - x * 0.06);
  const n2 = Math.sin(z * 0.25 - y * 0.19) * Math.cos(x * 0.22 + z * 0.14) * 0.45;
  return (n1 + n2) / 1.45;
}

function graniteSpeckle(x, y, z) {
  const h = hash3(x, y, z, 11);
  const grain = fbm3(x * 0.8, y * 0.7, z * 0.8);
  if (h > 0.91) return PAL.graniteQuartz;
  if (h > 0.80) return PAL.graniteFeldspar;
  if (h < 0.09) return PAL.graniteDeep;
  if (grain > 0.34) return PAL.granitePale;
  if (grain > -0.18) return PAL.graniteMid;
  return PAL.graniteDark;
}

function initMaterials(g) {
  g.materialKeys = ['stone', 'soil', 'foliage'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function buildGlacialTillAndCobbles(g) {
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 3; z < DIM_Z - 3; z++) {
      const nx = (x - CX) / 40.0;
      const nz = (z - CZ) / 31.0;
      const rad = Math.hypot(nx, nz);
      const edge = 0.95 + fbm3(x * 0.85, 1, z * 0.85) * 0.13;
      if (rad > edge) continue;

      const moundH = Math.max(1, Math.round((1.0 - rad / edge) * 11.0 + fbm3(x * 0.85, 2, z * 0.85) * 2.0));
      for (let y = 0; y <= moundH; y++) {
        const h = hash3(x, y, z, 41);
        const col = h > 0.62 ? PAL.tillGravel : h > 0.24 ? PAL.tillMid : PAL.tillDark;
        g.set(x, y, z, col, y >= moundH - 1 ? 'stone' : 'soil');
      }
    }
  }

  // Partially embedded glacial cobbles bracing the base collar of the erratic
  const cobbles = [
    [14, 24, 5.2, 3.8, 4.4], [20, 50, 5.8, 4.2, 4.6], [68, 22, 5.6, 4.0, 4.5],
    [70, 46, 5.8, 4.2, 4.8], [44, 58, 5.2, 3.6, 4.2], [32, 13, 4.8, 3.4, 4.0],
    [56, 55, 4.6, 3.2, 3.8], [18, 38, 4.4, 3.4, 3.9],
  ];
  for (const [cx, cz, rx, ry, rz] of cobbles) {
    let baseY = 2;
    for (let y = 14; y >= 0; y--) {
      if (g.get(cx, y, cz) !== 0) {
        baseY = y;
        break;
      }
    }
    const isSlate = hash3(cx, baseY, cz, 53) > 0.44;
    g.ellipsoid(
      cx, baseY + 1, cz, rx, ry, rz,
      (x, y, z) => (isSlate ? PAL.slateCobble : graniteSpeckle(x, y, z)),
      'stone'
    );
  }
}

function buildStriatedErratic(g) {
  // Broad angular whaleback boulder wedged deeply into the till mound (wider in X, flatter crown)
  const bx = CX - 2;
  const bz = CZ - 1;
  const by = 18;

  // Store outer height per (x, z) so striations score shallowly along the smoothed top face
  const topHeights = new Int16Array(DIM_X * DIM_Z).fill(-1);

  for (let x = 8; x < DIM_X - 8; x++) {
    for (let z = 8; z < DIM_Z - 8; z++) {
      for (let y = 1; y < DIM_Y - 4; y++) {
        // Elongated along glacial flow axis (X) with broader flat-shouldered mass
        const dx = (x - bx) / (x < bx ? 31.0 : 25.0);
        const dz = (z - bz) / 23.0;
        const dy = (y - by) / (y < by ? 18.0 : 24.5);

        // Superellipsoid exponent ~2.7 gives a chunky, faceted boulder rather than a sphere
        const norm = Math.pow(Math.abs(dx), 2.7) + Math.pow(Math.abs(dz), 2.5) + Math.pow(Math.abs(dy), 2.6);
        const chip = fbm3(x * 0.42, y * 0.42, z * 0.42) * 0.16;

        // Planar shear facets for authentic glacial cleavage & plucked lee face (+X)
        const leePlane = (x - bx) * 0.045 - (y - by) * 0.022;
        const frontRamp = -(x - bx) * 0.026 + (y - by) * 0.024;
        const topPlane = (y - by) * 0.048 + (z - bz) * 0.008;
        const sideFacet = Math.abs(z - bz) * 0.045 + (y - by) * 0.015;

        if (norm + chip > 1.0) continue;
        if (leePlane > 0.96) continue;
        if (frontRamp > 1.02) continue;
        if (topPlane > 0.95) continue;
        if (sideFacet > 1.06) continue;

        const col = graniteSpeckle(x, y, z);
        g.set(x, y, z, col, 'stone');
        const idx = z * DIM_X + x;
        if (y > topHeights[idx]) topHeights[idx] = y;
      }
    }
  }

  // Score crisp, shallow (1-voxel) parallel ice-scoured striations along the X flow axis on top shoulders
  for (let x = 10; x < DIM_X - 10; x++) {
    for (let z = 12; z < DIM_Z - 12; z++) {
      const y = topHeights[z * DIM_X + x];
      if (y < 24) continue;
      const grooveCenter = [19, 25, 31, 36, 42, 48, 53];
      for (const gz of grooveCenter) {
        const wav = gz + Math.sin(x * 0.09 + gz * 0.3) * 0.85;
        const dz = Math.abs(z - wav);
        if (dz < 0.68) {
          // Subtle abraded dark groove line along the granite crown
          g.set(x, y, z, PAL.grooveDark, 'stone');
        } else if (dz < 1.25 && hash3(x, y, z, 71) > 0.35) {
          // Quartz-bruised striation shoulder flanking the groove
          g.set(x, y, z, PAL.grooveBright, 'stone');
        }
      }
    }
  }
}

function addAlpineLichen(g) {
  for (let x = 10; x < DIM_X - 10; x++) {
    for (let z = 10; z < DIM_Z - 10; z++) {
      for (let y = DIM_Y - 3; y >= 5; y--) {
        if (g.get(x, y, z) !== 0 && g.get(x, y + 1, z) === 0) {
          const patch = fbm3(x * 0.85, y * 0.35, z * 0.85);
          const h = hash3(x, y, z, 83);
          const existing = g.get(x, y, z);
          // Avoid covering dark ice grooves so striations remain clearly legible
          if (existing === PAL.grooveDark) break;
          if (y > 28 && patch > 0.38 && h > 0.38) {
            const col = h > 0.80 ? PAL.lichenRust : h > 0.52 ? PAL.lichenYellow : PAL.lichenGreen;
            g.set(x, y, z, col, 'foliage');
          } else if (y >= 4 && y <= 14 && patch > 0.22 && x > CX + 4) {
            g.set(x, y, z, PAL.mossAlpine, 'foliage');
          }
          break;
        }
      }
    }
  }
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Striated Glacial Erratic Boulder',
  nameZh: '冰川擦痕漂砾巨石',
  category: 'biome_wonder',
  subGroup: 'glacial',
  landformFamily: 'glacial',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  initMaterials(g);

  // 1. Grounded glacial till mound and partially buried cobble collar
  buildGlacialTillAndCobbles(g);

  // 2. Massive faceted foreign granite erratic with parallel ice-scoured striations
  buildStriatedErratic(g);

  // 3. Crusty alpine lichen on upper whaleback and sheltered lee moss
  addAlpineLichen(g);

  // 4. Enforce 100% connected dry shell grounded at y = 0
  g.pruneFloatingVoxels();

  return finish(ITEM_ID, g, opts, {
    category: 'biome_wonder',
    subGroup: 'glacial',
    landformFamily: 'glacial',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    groundOffsetY: 0,
  });
}

export default entry;
