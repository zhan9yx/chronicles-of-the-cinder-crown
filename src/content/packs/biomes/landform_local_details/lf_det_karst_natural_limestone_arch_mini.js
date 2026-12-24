/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_karst_natural_limestone_arch_mini.js
 * Wave BLD-LANDFORM-DETAIL-42: Mini Natural Limestone Karst Arch.
 * Weathered limestone bridge/arch with walkable hollow opening (>= 2.6m tall, >= 2.2m wide),
 * solution-pitted undercut piers, horizontal bedding strata, and a grassy mossy crown.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_karst_natural_limestone_arch_mini';
export const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m

const DIM_X = 100; // 6.25 m
const DIM_Y = 72;  // 4.50 m
const DIM_Z = 52;  // 3.25 m
const CX = 50;
const CZ = 26;

const PAL = Object.freeze({
  limeDark: 0x615d54,
  limeShadow: 0x7a7468,
  limeMid: 0x989080,
  limeWarm: 0xb1a894,
  limePale: 0xc6bca6,
  limeCream: 0xd6ccb6,
  pitShadow: 0x524e46,
  soilDark: 0x4d3f31,
  soilMid: 0x64523f,
  grassDeep: 0x3b5f2c,
  grassMid: 0x557d39,
  grassBright: 0x749e47,
  mossVelvet: 0x466d32,
  bloomWhite: 0xe6e0cf,
});

function hash3(x, y, z, seed = 13) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fbm3(x, y, z) {
  const n1 = Math.sin(x * 0.13 + z * 0.11) * Math.cos(y * 0.12 - z * 0.07);
  const n2 = Math.sin(z * 0.25 - x * 0.19) * Math.cos(y * 0.22 + x * 0.14) * 0.5;
  const n3 = Math.sin(x * 0.49 + y * 0.41 - z * 0.37) * 0.25;
  return (n1 + n2 + n3) / 1.75;
}

function limestoneColor(x, y, z, isPitEdge = false) {
  const strata = Math.sin(y * 0.36 + fbm3(x * 0.55, y * 0.25, z * 0.55) * 1.9);
  const h = hash3(x >> 1, y, z >> 1, 17);
  if (isPitEdge) return h > 0.45 ? PAL.pitShadow : PAL.limeDark;
  if (strata > 0.55) return h > 0.45 ? PAL.limeCream : PAL.limePale;
  if (strata > 0.1) return h > 0.45 ? PAL.limeWarm : PAL.limeMid;
  if (strata > -0.4) return h > 0.45 ? PAL.limeMid : PAL.limeShadow;
  return h > 0.4 ? PAL.limeShadow : PAL.limeDark;
}

function initMaterials(g) {
  g.materialKeys = ['stone', 'soil', 'foliage'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function buildLimestoneArch(g) {
  for (let x = 2; x < DIM_X - 2; x++) {
    const nx = (x - CX) / 46.0; // -1..1
    const absNx = Math.abs(nx);

    // Bridge deck dips slightly toward the east pier for organic asymmetry
    const deckWave = fbm3(x * 0.55, 50, CZ * 0.4) * 3.0;
    const crownY = 63 - nx * nx * 24 - (nx > 0 ? nx * 3.5 : 0) + deckWave;
    const deckHalfZ = 14.5 + Math.pow(absNx, 1.5) * 7.5;

    for (let z = 3; z < DIM_Z - 3; z++) {
      const dz = z - CZ;

      // Grounded flared limestone apron under both piers
      const pierDistL = Math.hypot((x - 19) / 17.5, dz / 21.0);
      const pierDistR = Math.hypot((x - 81) / 17.5, dz / 21.0);
      const apronMin = Math.min(pierDistL, pierDistR);
      if (apronMin < 1.02 + fbm3(x * 0.9, 2, z * 0.9) * 0.14) {
        const apronH = Math.max(0, Math.round((1.05 - apronMin) * 8 + fbm3(x * 0.8, 4, z * 0.8) * 1.5));
        for (let y = 0; y <= Math.min(6, apronH); y++) {
          g.set(x, y, z, limestoneColor(x, y, z), 'stone');
        }
      }

      // Solid central flat bedrock threshold slab only 1 vox thick connecting piers at y=0
      if (Math.abs(x - CX) <= 34 && Math.abs(dz) <= 13 + fbm3(x * 0.4, 0, z * 0.5) * 2.5) {
        g.set(x, 0, z, limestoneColor(x, 0, z), 'stone');
      }

      // Natural curved bridge arch opening: >= 2.75m wide (44 vox), >= 3.0m tall (48 vox)
      const openDx = (x - CX) / 23.0;
      const archInnerY = openDx * openDx < 1.0
        ? 48.0 * Math.sqrt(Math.max(0, 1.0 - openDx * openDx)) + fbm3(x * 0.65, 22, z * 0.65) * 2.8
        : -1;

      const maxY = Math.min(DIM_Y - 5, Math.round(crownY));
      if (maxY < 2) continue;

      for (let y = 0; y <= maxY; y++) {
        // Hollow arch clearance
        if (y >= 1 && archInnerY > 0 && y < archInnerY) continue;

        // Pier outer silhouette: slightly undercut near y = 6..18, flared at y = 0..4
        const hT = y / Math.max(1, maxY);
        const undercut = (y >= 6 && y <= 18 && absNx > 0.42) ? -1.8 * Math.sin(((y - 6) / 12) * Math.PI) : 0;
        const flare = y < 5 ? (5 - y) * 0.9 : 0;
        const allowedZ = deckHalfZ * (1.0 - hT * 0.22) + undercut + flare + fbm3(x * 0.5, y * 0.45, z * 0.5) * 2.4;

        if (Math.abs(dz) > allowedZ) continue;
        // Trim far outer pier flanks gracefully
        const outerXLimit = 46.5 - Math.max(0, y - 14) * 0.26 + fbm3(x * 0.4, y * 0.35, z * 0.4) * 2.6;
        if (Math.abs(x - CX) > outerXLimit) continue;

        // Solution-pitted tafoni cavities on pier exterior faces
        const pitNoise = fbm3(x * 0.85, y * 0.85, z * 0.85);
        const isSurface = Math.abs(Math.abs(dz) - allowedZ) < 2.2;
        if (isSurface && y > 6 && y < maxY - 5 && pitNoise < -0.58) continue;

        const isPitRim = isSurface && pitNoise < -0.38;
        g.set(x, y, z, limestoneColor(x, y, z, isPitRim), 'stone');
      }
    }
  }
}

function addGrassTuft(g, rx, ry, rz, height, seed, withBloom = false) {
  const blades = 4 + (Math.floor(seed * 5) % 3);
  for (let i = 0; i < blades; i++) {
    const ang = (i / blades) * Math.PI * 2 + seed;
    const len = height * (0.7 + hash3(i, rx, rz, 83) * 0.45);
    const lean = 0.45 + hash3(rx, i, rz, 89) * 0.45;
    const pts = [
      [rx, ry, rz],
      [rx + Math.cos(ang) * lean * 1.4, ry + len * 0.55, rz + Math.sin(ang) * lean * 1.4],
      [rx + Math.cos(ang) * lean * 2.8, ry + len, rz + Math.sin(ang) * lean * 2.8],
    ];
    strand(g, pts, (x, y, z) => (y > ry + len * 0.5 ? PAL.grassBright : PAL.grassDeep), 0, 'foliage');
    if (withBloom && i === 0) {
      const tip = pts[2].map(Math.round);
      if (g.inBounds(tip[0], tip[1] + 1, tip[2])) {
        g.set(tip[0], tip[1] + 1, tip[2], PAL.bloomWhite, 'foliage');
      }
    }
  }
}

function dressGrassyCrown(g) {
  for (let x = 6; x < DIM_X - 6; x++) {
    for (let z = 6; z < DIM_Z - 6; z++) {
      let topY = -1;
      for (let y = DIM_Y - 2; y >= 1; y--) {
        if (g.get(x, y, z) !== 0) {
          topY = y;
          break;
        }
      }
      if (topY < 30) continue;

      const n = fbm3(x * 0.7, topY * 0.3, z * 0.7);
      const h = hash3(x, topY, z, 97);
      if (n > -0.28) {
        // Thin soil bed and mossy grass cap draped across the arch crown
        g.set(x, topY, z, h > 0.55 ? PAL.soilMid : PAL.soilDark, 'soil');
        if (g.inBounds(x, topY + 1, z)) {
          const grassCol = h > 0.7 ? PAL.grassBright : h > 0.35 ? PAL.grassMid : PAL.mossVelvet;
          g.set(x, topY + 1, z, grassCol, 'foliage');
        }
        // Subtle trailing moss over crown lip
        if (n > 0.25 && g.inBounds(x, topY - 1, z)) {
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (g.inBounds(x + dx, topY, z + dz) && g.get(x + dx, topY, z + dz) === 0 && g.get(x + dx, topY - 1, z + dz) !== 0) {
              g.set(x + dx, topY - 1, z + dz, PAL.mossVelvet, 'foliage');
            }
          }
        }
      }
    }
  }

  // Tufted alpine grasses and pale sea-thrift/wildflower tips along the arch spine
  const tuftCoords = [
    [28, 25], [34, 29], [40, 22], [46, 28], [51, 24],
    [57, 27], [63, 23], [69, 28], [44, 23], [55, 29],
  ];
  tuftCoords.forEach(([tx, tz], idx) => {
    for (let y = DIM_Y - 5; y >= 28; y--) {
      if (g.get(tx, y, tz) !== 0 && g.get(tx, y + 1, tz) === 0) {
        addGrassTuft(g, tx, y + 1, tz, 4.0 + (idx % 3) * 0.9, idx * 1.1, idx % 3 === 0);
        break;
      }
    }
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Mini Natural Limestone Karst Arch',
  nameZh: '灰岩天生小石桥拱',
  category: 'biome_wonder',
  subGroup: 'karst',
  landformFamily: 'karst',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  initMaterials(g);

  // 1. Stratified weathered limestone bridge arch with walkable clearance
  buildLimestoneArch(g);

  // 2. Grassy soil/moss crown cap with tufted grass and tiny wildflowers
  dressGrassyCrown(g);

  // 3. Enforce 100% connected dry shell grounded at y = 0
  g.pruneFloatingVoxels();

  return finish(ITEM_ID, g, opts, {
    category: 'biome_wonder',
    subGroup: 'karst',
    landformFamily: 'karst',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    groundOffsetY: 0,
  });
}

export default entry;
