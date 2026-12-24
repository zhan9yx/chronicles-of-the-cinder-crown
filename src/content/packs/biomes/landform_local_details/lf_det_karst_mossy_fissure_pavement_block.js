/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_karst_mossy_fissure_pavement_block.js
 * Wave BLD-LANDFORM-DETAIL-42: Mossy Fissure Karst Pavement Block (Clints & Grikes).
 * Stepped flat-topped pale limestone slabs incised with deep mossy dissolution fissures,
 * asymmetric stone-tooth outcrops (rillenkarren), dark fissure soil, and rooted ferns.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_karst_mossy_fissure_pavement_block';
export const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m

const DIM_X = 84; // 5.25 m
const DIM_Y = 48; // 3.00 m
const DIM_Z = 76; // 4.75 m
const CX = 42;
const CZ = 38;

const PAL = Object.freeze({
  limeDeep: 0x5c5c56,
  limeShadow: 0x77766e,
  limeMid: 0x979488,
  limePale: 0xb4afa0,
  limeLight: 0xc9c3b2,
  limeSun: 0xd8d1c0,
  soilDark: 0x3b3126,
  soilMid: 0x514233,
  mossDeep: 0x2c4a24,
  mossMid: 0x456e30,
  mossBright: 0x649141,
  fernDark: 0x345a2a,
  fernBright: 0x598c3f,
});

function hash3(x, y, z, seed = 21) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fbm2(x, z) {
  const n1 = Math.sin(x * 0.14 + z * 0.09) * Math.cos(z * 0.13 - x * 0.07);
  const n2 = Math.sin(x * 0.31 - z * 0.27) * 0.45;
  return (n1 + n2) / 1.45;
}

function initMaterials(g) {
  g.materialKeys = ['stone', 'soil', 'foliage'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

// Distance to nearest organic curved grike fissure line (returns 0 inside fissure)
function fissureMask(x, z) {
  const wx = x + Math.sin(z * 0.13) * 4.5 + Math.cos(z * 0.06) * 2.5;
  const wz = z + Math.sin(x * 0.11) * 4.0 + Math.cos(x * 0.05) * 2.2;

  const d1 = Math.abs(wx - 28);
  const d2 = Math.abs(wx - 54);
  const d3 = Math.abs(wz - 25);
  const d4 = Math.abs(wz - 50);
  const dDiag = Math.abs((wx - 42) * 0.65 + (wz - 38) * 0.76);
  const minD = Math.min(d1, d2, d3, d4, dDiag * 1.15);
  return minD;
}

function buildPavement(g) {
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      const nx = (x - CX) / 38.0;
      const nz = (z - CZ) / 34.0;
      const rad = Math.hypot(nx * 0.96, nz * 1.02);
      const edge = 0.94 + fbm2(x * 1.1, z * 1.1) * 0.16;
      if (rad > edge) continue;

      // Grounded bedrock base slab y = 0..4
      for (let y = 0; y <= 3; y++) {
        g.set(x, y, z, y < 2 ? PAL.limeDeep : PAL.limeShadow, 'stone');
      }

      const dFiss = fissureMask(x, z);
      const isGrike = dFiss < 2.2 + Math.sin(x * 0.3 + z * 0.25) * 0.55;

      if (isGrike) {
        // Damp dark soil & lush moss carpet inside deep dissolution grike
        const floorY = 3 + Math.round(Math.max(0, 1 - dFiss * 0.2) * 1);
        g.set(x, floorY, z, hash3(x, floorY, z, 37) > 0.45 ? PAL.soilDark : PAL.soilMid, 'soil');
        if (hash3(x, floorY + 1, z, 43) > 0.22) {
          const m = hash3(x, floorY + 2, z, 47);
          g.set(x, floorY + 1, z, m > 0.65 ? PAL.mossBright : m > 0.28 ? PAL.mossMid : PAL.mossDeep, 'foliage');
        }
        continue;
      }

      // Stepped clint height: rising toward back-left (-Z, -X) karst stone teeth (石芽)
      const slopeBias = Math.max(0, (-nz * 0.55 - nx * 0.42 + 0.55));
      const baseSlab = 11 + Math.round(slopeBias * 14);
      const blockStep = Math.round(fbm2(x * 0.45, z * 0.45) * 4.5);

      // Prominent sculpted stone-teeth clusters on the NW & NE rear edge
      const tooth1 = Math.max(0, 1 - Math.hypot((x - 24) / 10, (z - 19) / 9)) * 22;
      const tooth2 = Math.max(0, 1 - Math.hypot((x - 39) / 11, (z - 16) / 9)) * 16;
      const tooth3 = Math.max(0, 1 - Math.hypot((x - 62) / 9, (z - 21) / 8)) * 14;
      const toothPeak = Math.max(tooth1, tooth2, tooth3);

      // Rillenkarren vertical solution flutes on taller stone-teeth shoulders
      const flute = toothPeak > 4 ? Math.sin(x * 1.45 + z * 0.9) * 1.2 : 0;

      // Soften slab height right at outer perimeter for natural grounding
      const rimFalloff = rad > edge - 0.16 ? (rad - (edge - 0.16)) / 0.16 : 0;
      const topY = Math.min(
        DIM_Y - 4,
        Math.max(5, Math.round((baseSlab + blockStep + toothPeak + flute) * (1 - rimFalloff * 0.62)))
      );

      for (let y = 4; y <= topY; y++) {
        const strata = Math.sin(y * 0.42 + fbm2(x * 0.5, z * 0.5) * 1.4);
        const h = hash3(x >> 1, y, z >> 1, 59);
        let col = PAL.limeMid;
        if (y >= topY - 1) col = h > 0.4 ? PAL.limeSun : PAL.limeLight;
        else if (strata > 0.4) col = h > 0.45 ? PAL.limeLight : PAL.limePale;
        else if (strata > -0.25) col = h > 0.45 ? PAL.limeMid : PAL.limeShadow;
        else col = PAL.limeDeep;
        g.set(x, y, z, col, 'stone');
      }

      // Moss hugging the damp rims of fissures and lower ledges
      if (dFiss < 4.1 && hash3(x, topY, z, 61) > 0.35) {
        const h = hash3(x, topY + 1, z, 67);
        g.set(x, topY, z, h > 0.6 ? PAL.mossBright : h > 0.25 ? PAL.mossMid : PAL.mossDeep, 'foliage');
      }
    }
  }
}

function addFernTuft(g, rx, ry, rz, len, seed) {
  const fronds = 5 + (Math.floor(seed * 3) % 2);
  for (let i = 0; i < fronds; i++) {
    const ang = (i / fronds) * Math.PI * 2 + seed;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    const pts = [];
    for (let s = 0; s <= 4; s++) {
      const t = s / 4;
      pts.push([
        rx + dx * len * t,
        ry + Math.sin(t * Math.PI * 0.8) * len * 0.65,
        rz + dz * len * t,
      ]);
    }
    strand(g, pts, (x, y, z) => (hash3(x, y, z, 79) > 0.48 ? PAL.fernBright : PAL.fernDark), 0, 'foliage');
  }
}

function populateGrikeFerns(g) {
  const spots = [
    [28, 25], [28, 50], [54, 25], [54, 50],
    [40, 26], [35, 38], [46, 44], [27, 36], [55, 38],
  ];
  spots.forEach(([fx, fz], idx) => {
    for (let y = 16; y >= 1; y--) {
      if (g.get(fx, y, fz) !== 0 && g.get(fx, y + 1, fz) === 0) {
        addFernTuft(g, fx, y + 1, fz, 4.8 + (idx % 3) * 0.9, idx * 0.9);
        break;
      }
    }
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Mossy Fissure Karst Pavement Block',
  nameZh: '青苔裂隙石林岩块',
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

  // 1. Stepped limestone clints, deep mossy grikes, and rear rillenkarren stone teeth
  buildPavement(g);

  // 2. Rooted fern tufts emerging from damp dissolution fissures
  populateGrikeFerns(g);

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
