/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_glacial_crescent_moraine_boulder_pile.js
 * Wave BLD-LANDFORM-DETAIL-42: Crescent Terminal Moraine Boulder Pile.
 * Curved horseshoe ridge of unsorted angular granite and fractured slate boulders
 * embedded in glacial gravel till with wind-drifted snow patches (`snow`).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_glacial_crescent_moraine_boulder_pile';
export const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m

const DIM_X = 100; // 6.25 m
const DIM_Y = 44;  // 2.75 m
const DIM_Z = 74;  // 4.625 m
const CX = 50;
const CZ = 42;

const PAL = Object.freeze({
  tillDark: 0x4c4a47,
  tillMid: 0x66625c,
  tillGravel: 0x827d75,
  graniteDark: 0x70747a,
  graniteMid: 0x8d9196,
  granitePale: 0xacb1b6,
  granitePink: 0xbba8a2,
  slateDeep: 0x3b4550,
  slateMid: 0x4f5c69,
  slateLight: 0x677582,
  snowShade: 0xcbd8e4,
  snowMid: 0xdfe8f0,
  snowBright: 0xf1f5f9,
});

function hash3(x, y, z, seed = 37) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fbm3(x, y, z) {
  const n1 = Math.sin(x * 0.13 + z * 0.11) * Math.cos(y * 0.15 - z * 0.08);
  const n2 = Math.sin(z * 0.27 - x * 0.21) * Math.cos(y * 0.23 + x * 0.12) * 0.45;
  return (n1 + n2) / 1.45;
}

function initMaterials(g) {
  g.materialKeys = ['stone', 'soil', 'snow'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function graniteColor(x, y, z) {
  const h = hash3(x, y, z, 19);
  if (h > 0.84) return PAL.granitePink;
  if (h > 0.56) return PAL.granitePale;
  if (h > 0.22) return PAL.graniteMid;
  return PAL.graniteDark;
}

function slateColor(x, y, z) {
  const band = Math.sin(y * 0.65 + x * 0.28 - z * 0.18);
  const h = hash3(x, y, z, 23);
  if (band > 0.35) return h > 0.4 ? PAL.slateLight : PAL.slateMid;
  if (band > -0.3) return PAL.slateMid;
  return PAL.slateDeep;
}

function buildCrescentTillRidge(g) {
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      // Crescent arc sweeping around (CX, CZ) open toward +Z
      const arcX = (x - CX) / 36.0;
      const arcZ = (z - (CZ + 4)) / 24.0;
      const ang = Math.atan2(arcZ, arcX); // -PI..0 is back curve
      const rad = Math.hypot(arcX, arcZ);

      // Focus height along the horseshoe ridge (rad ~ 0.65..1.05, north arc)
      const ridgeDist = Math.abs(rad - 0.82);
      const isNorthArc = arcZ < 0.38;
      if (!isNorthArc && ridgeDist > 0.42) continue;
      if (ridgeDist > 0.58) continue;

      const angleWeight = Math.max(0, Math.min(1, (-Math.sin(ang) + 0.38) / 1.15));
      const profile = Math.max(0, 1 - ridgeDist / 0.54);
      const ridgeH = Math.round(profile * profile * angleWeight * 26 + fbm3(x * 0.7, 3, z * 0.7) * 3.5);
      if (ridgeH <= 0) continue;

      for (let y = 0; y <= ridgeH; y++) {
        const h = hash3(x, y, z, 43);
        const col = h > 0.64 ? PAL.tillGravel : h > 0.28 ? PAL.tillMid : PAL.tillDark;
        g.set(x, y, z, col, y >= ridgeH - 1 ? 'stone' : 'soil');
      }
    }
  }
}

function placeAngularBoulder(g, cx, cz, rx, ry, rz, isSlate, tiltX = 0, tiltZ = 0) {
  // Ground firmly into ridge top so boulder is embedded cleanly
  let groundY = 1;
  for (let y = 32; y >= 0; y--) {
    if (g.get(cx, y, cz) !== 0) {
      groundY = y;
      break;
    }
  }
  const cy = groundY + Math.round(ry * 0.34);
  const pad = Math.ceil(Math.max(rx, ry, rz)) + 3;

  for (let x = Math.max(1, cx - pad); x <= Math.min(DIM_X - 2, cx + pad); x++) {
    for (let z = Math.max(1, cz - pad); z <= Math.min(DIM_Z - 2, cz + pad); z++) {
      for (let y = Math.max(0, cy - pad); y <= Math.min(DIM_Y - 3, cy + pad); y++) {
        const lx = x - cx;
        const ly = y - cy;
        const lz = z - cz;
        const rly = ly + lx * tiltX + lz * tiltZ;
        // Faceted angular superellipsoid norm for glacial debris character
        const d = Math.pow(Math.abs(lx / rx), 2.5) + Math.pow(Math.abs(rly / ry), 2.5) + Math.pow(Math.abs(lz / rz), 2.5);
        const chip = fbm3(x * 0.9, y * 0.9, z * 0.9) * 0.18;
        if (d + chip <= 1.0) {
          g.set(x, y, z, isSlate ? slateColor(x, y, z) : graniteColor(x, y, z), 'stone');
        }
      }
    }
  }
}

function populateMoraineBoulders(g) {
  // Unsorted angular granite & tilted slate boulders crowning the horseshoe ridge
  const boulders = [
    // Central high crest
    [50, 19, 11.0, 11.5, 8.8, false, 0.14, -0.1],
    [39, 21, 8.6, 8.5, 7.2, true, -0.24, 0.18],
    [61, 21, 9.0, 8.8, 7.0, true, 0.22, 0.12],
    [46, 26, 6.8, 6.2, 6.0, false, -0.12, -0.15],
    [55, 25, 6.4, 6.8, 5.6, false, 0.18, 0.08],
    // West horn tapering down
    [30, 26, 6.8, 6.0, 5.5, false, -0.2, 0.15],
    [22, 33, 5.5, 4.8, 5.0, true, 0.28, -0.1],
    [16, 42, 4.8, 3.8, 4.2, false, 0.1, 0.2],
    [27, 36, 4.4, 3.6, 4.0, true, -0.15, -0.2],
    // East horn tapering down
    [70, 27, 7.0, 6.2, 5.6, false, 0.2, 0.15],
    [78, 35, 5.4, 4.8, 4.8, true, -0.22, -0.12],
    [83, 44, 4.6, 3.8, 4.4, false, 0.14, -0.18],
    [72, 38, 4.2, 3.4, 3.9, true, 0.18, 0.2],
    // Scattered inner apron cobbles
    [38, 31, 4.0, 3.0, 3.6, true, 0.1, -0.1],
    [61, 31, 4.2, 3.2, 3.5, false, -0.15, 0.12],
  ];
  for (const [cx, cz, rx, ry, rz, isSlate, tx, tz] of boulders) {
    placeAngularBoulder(g, cx, cz, rx, ry, rz, isSlate, tx, tz);
  }
}

function dustSnowPatches(g) {
  for (let x = 4; x < DIM_X - 4; x++) {
    for (let z = 4; z < DIM_Z - 4; z++) {
      let topY = -1;
      for (let y = DIM_Y - 2; y >= 1; y--) {
        if (g.get(x, y, z) !== 0) {
          topY = y;
          break;
        }
      }
      if (topY < 3) continue;

      // Snow settles in sheltered concave inner lee pockets and flat upper ledges
      const n = fbm3(x * 0.72, topY * 0.45, z * 0.72);
      const isInnerLee = z > 20 && z < 44 && Math.abs(x - CX) < 30;
      const isHighLedge = topY > 18 && n > 0.16;
      if ((isInnerLee && n > 0.08) || isHighLedge) {
        const h = hash3(x, topY, z, 91);
        const col = h > 0.58 ? PAL.snowBright : h > 0.24 ? PAL.snowMid : PAL.snowShade;
        if (g.inBounds(x, topY + 1, z)) {
          g.set(x, topY + 1, z, col, 'snow');
        }
        // Subtle 2-voxel drift in deepest hollows
        if (isInnerLee && n > 0.42 && g.inBounds(x, topY + 2, z)) {
          g.set(x, topY + 2, z, PAL.snowBright, 'snow');
        }
      }
    }
  }
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Crescent Terminal Moraine Boulder Pile',
  nameZh: '弧形终碛冰碛石堆',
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

  // 1. Curved horseshoe terminal-moraine till ridge
  buildCrescentTillRidge(g);

  // 2. Unsorted angular granite and tilted slate boulders
  populateMoraineBoulders(g);

  // 3. Wind-drifted dusted snow patches on sheltered pockets and upper ledges
  dustSnowPatches(g);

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
