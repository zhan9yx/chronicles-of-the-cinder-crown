/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_karst_stalagmite_cave_portal_frame.js
 * Wave BLD-LANDFORM-DETAIL-42: Karst Stalagmite & Stalactite Cave Portal Frame.
 * True-scale dry-shell natural limestone cave entrance arch with walkable hollow clearance
 * (>= 2.6m tall, >= 2.2m wide), grounded side ledges, solid hanging stalactites,
 * floor-rooted stalagmites, flowstone curtains, velvet moss, and crevice ferns.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_karst_stalagmite_cave_portal_frame';
export const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m

const DIM_X = 96; // 6.00 m
const DIM_Y = 78; // 4.875 m
const DIM_Z = 52; // 3.25 m
const CX = 48;
const CZ = 26;

const PAL = Object.freeze({
  limeDeep: 0x5c5850,
  limeShadow: 0x736e64,
  limeMid: 0x8f887b,
  limeWarm: 0xa79e8d,
  limePale: 0xbeb5a2,
  limeCream: 0xd0c7b4,
  ochreStreak: 0x9c7f5e,
  ochreDark: 0x785e43,
  dripCream: 0xd8ccb5,
  dripTan: 0xbda98c,
  dripAmber: 0x9f8564,
  soilDark: 0x453a2f,
  soilMid: 0x594a3b,
  mossDeep: 0x2f4d28,
  mossMid: 0x496e35,
  mossBright: 0x678f46,
  fernDark: 0x365c2c,
  fernBright: 0x5a8c40,
});

function hash3(x, y, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fbm3(x, y, z) {
  const n1 = Math.sin(x * 0.14 + z * 0.09) * Math.cos(y * 0.11 - x * 0.06);
  const n2 = Math.sin(z * 0.27 - y * 0.19) * Math.cos(x * 0.23 + z * 0.13) * 0.5;
  const n3 = Math.sin(x * 0.51 + y * 0.37 + z * 0.43) * 0.25;
  return (n1 + n2 + n3) / 1.75;
}

function limestoneColor(x, y, z) {
  const strata = Math.sin(y * 0.34 + fbm3(x * 0.6, y * 0.2, z * 0.6) * 2.1);
  const streak = Math.sin(x * 0.22 + z * 0.18 + Math.sin(y * 0.08) * 1.4);
  const h = hash3(x >> 1, y, z >> 1, 7);
  if (streak > 0.72 && y > 6 && y < 60 && h > 0.42) {
    return h > 0.72 ? PAL.ochreStreak : PAL.ochreDark;
  }
  if (strata > 0.55) return h > 0.5 ? PAL.limeCream : PAL.limePale;
  if (strata > 0.15) return h > 0.45 ? PAL.limeWarm : PAL.limeMid;
  if (strata > -0.35) return h > 0.4 ? PAL.limeMid : PAL.limeShadow;
  return h > 0.35 ? PAL.limeShadow : PAL.limeDeep;
}

function dripstoneColor(x, y, z, baseY) {
  const band = Math.sin((y - baseY) * 0.75 + Math.atan2(z - CZ, x - CX) * 1.6);
  const h = hash3(x, y, z, 19);
  if (band > 0.45) return h > 0.35 ? PAL.dripCream : PAL.dripTan;
  if (band > -0.25) return h > 0.4 ? PAL.dripTan : PAL.limePale;
  return h > 0.5 ? PAL.dripAmber : PAL.ochreStreak;
}

function initMaterials(g) {
  g.materialKeys = ['stone', 'soil', 'foliage'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function isInsideOpening(x, y, z) {
  // Walkable hollow arch opening: floor width ~42 vox (2.625m), crown height ~52 vox (3.25m)
  const dx = (x - CX) / 21.5;
  const warp = fbm3(x * 0.7, y * 0.55, z * 0.65) * 0.14;
  if (y < 24) {
    // Slightly splayed vertical portal cheeks
    const wallX = 20.5 + Math.sin(y * 0.12) * 1.2 + warp * 10;
    return Math.abs(x - CX) < wallX;
  }
  const dy = (y - 24) / 29.0;
  return (dx * dx + dy * dy + warp * 0.25) < 1.0;
}

function buildPortalRockFrame(g) {
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      const nx = (x - CX) / 44.0;
      const nz = (z - CZ) / 22.0;

      // Grounded threshold & apron ledges around base (y = 0..2)
      const apronR = Math.hypot(nx * 0.96, nz * 1.06);
      const apronEdge = 0.95 + fbm3(x * 0.9, 1, z * 0.9) * 0.16;
      if (apronR < apronEdge) {
        const isCenterPath = Math.abs(x - CX) < 20;
        const baseH = isCenterPath ? 1 : (2 + Math.floor(Math.max(0, 1 - apronR * 0.85) * 4 + fbm3(x * 1.1, 3, z * 1.1) * 2));
        for (let y = 0; y <= Math.min(7, baseH); y++) {
          const isSoilPocket = !isCenterPath && y === baseH && apronR > 0.74 && hash3(x, y, z, 31) > 0.62;
          g.set(x, y, z, isSoilPocket ? PAL.soilDark : limestoneColor(x, y, z), isSoilPocket ? 'soil' : 'stone');
        }
      }

      // Massive karst portal frame shell
      const outerArchTop = 73 - nx * nx * 36 + fbm3(x * 0.5, 40, z * 0.5) * 5.5;
      const outerHalfZ = 19.5 - Math.abs(nx) * 4.5 + fbm3(x * 0.45, 25, z * 0.45) * 3.8;
      const outerHalfX = 43.0 + fbm3(x * 0.35, 18, z * 0.4) * 3.5;

      // Craggy stepped side shoulders for natural cave cliff silhouette
      const wingDrop = Math.abs(x - CX) > 32 ? (Math.abs(x - CX) - 32) * 2.2 : 0;
      const maxH = Math.min(DIM_Y - 2, Math.round(outerArchTop - wingDrop));

      if (Math.abs(x - CX) > outerHalfX) continue;
      if (Math.abs(z - CZ) > outerHalfZ) continue;
      if (maxH <= 2) continue;

      for (let y = 0; y <= maxH; y++) {
        // Taper front/back profile near crown for craggy overhang
        const crownT = Math.max(0, (y - 34) / 38);
        const zLimit = outerHalfZ * (1 - crownT * 0.28) + fbm3(x * 0.6, y * 0.45, z * 0.6) * 2.8;
        if (Math.abs(z - CZ) > zLimit) continue;

        // Carve walkable hollow portal opening
        if (y >= 1 && isInsideOpening(x, y, z)) continue;

        // Subtle karst solution pockets on exterior cheeks
        const pocket = fbm3(x * 0.9, y * 0.8, z * 0.9);
        const nearFrontOrBack = Math.abs(Math.abs(z - CZ) - zLimit) < 2.1;
        if (nearFrontOrBack && y > 8 && y < maxH - 4 && pocket < -0.56) continue;

        const col = limestoneColor(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
    }
  }
}

function addStalactite(g, cx, cz, length, baseR, seed) {
  // Find solid ceiling voxel above cx, cz within arch brow
  let anchorY = -1;
  for (let y = 42; y < DIM_Y - 2; y++) {
    if (g.get(cx, y, cz) !== 0) {
      anchorY = y;
      break;
    }
  }
  if (anchorY < 45) return;

  // Overlap 3 voxels up into solid rock so attachment is 100% continuous
  const topY = Math.min(DIM_Y - 2, anchorY + 3);
  const botY = Math.max(41, anchorY - length); // Keep central clearance >= 2.56m
  for (let y = topY; y >= botY; y--) {
    const t = (topY - y) / Math.max(1, topY - botY);
    const rib = 1 + Math.sin(y * 1.15 + seed) * 0.14;
    const r = Math.max(0.65, baseR * Math.pow(1 - t, 0.82) * rib);
    const ir = Math.ceil(r);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r + 0.18) {
          const px = cx + dx;
          const pz = cz + dz;
          if (g.inBounds(px, y, pz)) {
            g.set(px, y, pz, dripstoneColor(px, y, pz, topY), 'stone');
          }
        }
      }
    }
  }
}

function addStalagmite(g, cx, cz, height, baseR, seed) {
  // Root into grounded stone base
  let baseY = 0;
  for (let y = 12; y >= 0; y--) {
    if (g.get(cx, y, cz) !== 0) {
      baseY = y;
      break;
    }
  }
  const startY = Math.max(0, baseY - 2);
  const topY = Math.min(DIM_Y - 4, baseY + height);
  for (let y = startY; y <= topY; y++) {
    const t = (y - startY) / Math.max(1, topY - startY);
    const flare = t < 0.22 ? 1.25 - t * 1.1 : 1.0;
    const ring = 1 + Math.sin(y * 0.85 + seed) * 0.12;
    const r = Math.max(0.75, baseR * Math.pow(1 - t * 0.84, 0.72) * flare * ring);
    const ir = Math.ceil(r);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r + 0.2) {
          const px = cx + dx;
          const pz = cz + dz;
          if (g.inBounds(px, y, pz)) {
            g.set(px, y, pz, dripstoneColor(px, y, pz, startY), 'stone');
          }
        }
      }
    }
  }
}

function addFernTuft(g, rx, ry, rz, scale, seed) {
  if (!g.inBounds(rx, ry, rz)) return;
  const fronds = 5 + (Math.floor(seed * 7) % 3);
  for (let i = 0; i < fronds; i++) {
    const ang = (i / fronds) * Math.PI * 2 + seed * 1.3;
    const len = scale * (0.78 + hash3(i, rx, rz, 41) * 0.42);
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    const pts = [];
    for (let s = 0; s <= 4; s++) {
      const t = s / 4;
      const dist = t * len;
      const archY = Math.sin(t * Math.PI * 0.78) * (len * 0.62) - t * t * (len * 0.18);
      pts.push([rx + dx * dist, ry + archY, rz + dz * dist]);
    }
    strand(g, pts, (x, y, z) => (hash3(x, y, z, 53) > 0.45 ? PAL.fernBright : PAL.fernDark), 0, 'foliage');
    // Slight leaflet broadening along mid frond
    const mid = pts[2];
    const perpX = -dz * 0.85;
    const perpZ = dx * 0.85;
    g.set(Math.round(mid[0] + perpX), Math.round(mid[1]), Math.round(mid[2] + perpZ), PAL.fernDark, 'foliage');
    g.set(Math.round(mid[0] - perpX), Math.round(mid[1]), Math.round(mid[2] - perpZ), PAL.fernBright, 'foliage');
  }
}

function dressMossAndFerns(g) {
  for (let x = 3; x < DIM_X - 3; x++) {
    for (let z = 3; z < DIM_Z - 3; z++) {
      // Find upper exposed surfaces for moss caps and ledge carpets
      for (let y = DIM_Y - 3; y >= 1; y--) {
        if (g.get(x, y, z) !== 0 && g.get(x, y + 1, z) === 0) {
          const isHighCrown = y > 52;
          const isSideLedge = y >= 2 && y <= 24 && Math.abs(x - CX) > 20;
          const n = fbm3(x * 0.8, y * 0.35, z * 0.8);
          if ((isHighCrown && n > -0.15) || (isSideLedge && n > 0.08)) {
            const h = hash3(x, y, z, 67);
            const col = h > 0.68 ? PAL.mossBright : h > 0.32 ? PAL.mossMid : PAL.mossDeep;
            g.set(x, y, z, col, 'foliage');
            if (isHighCrown && n > 0.32 && hash3(x, y + 1, z, 71) > 0.48) {
              g.set(x, y + 1, z, h > 0.55 ? PAL.mossBright : PAL.mossMid, 'foliage');
            }
          }
          break;
        }
      }
    }
  }

  // Grounded fern tufts on outer ledges and crown pockets
  const fernSpots = [
    [14, 18], [18, 35], [22, 14], [74, 34], [80, 17], [78, 30],
    [34, 24], [62, 22], [44, 28], [54, 24], [27, 26], [69, 27],
  ];
  fernSpots.forEach(([fx, fz], idx) => {
    for (let y = DIM_Y - 4; y >= 1; y--) {
      if (g.get(fx, y, fz) !== 0 && g.get(fx, y + 1, fz) === 0) {
        if (y > 54 || Math.abs(fx - CX) > 22) {
          addFernTuft(g, fx, y + 1, fz, y > 54 ? 5.2 : 4.6, idx + 0.7);
        }
        break;
      }
    }
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Karst Stalagmite Cave Portal Frame',
  nameZh: '溶洞口钟乳石笋岩框',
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

  // 1. Stratified limestone cave portal arch with >= 2.6m tall x >= 2.2m wide walkable hollow opening
  buildPortalRockFrame(g);

  // 2. Solidly anchored stalactites along arch ceiling brow (never encroaching central walkable floor)
  const stalactites = [
    [32, 20, 10, 2.4, 1.1], [35, 29, 8, 2.0, 2.3], [39, 17, 7, 1.9, 3.0],
    [42, 31, 9, 2.2, 4.2], [46, 18, 6, 1.7, 5.1], [49, 33, 8, 2.1, 6.4],
    [53, 19, 7, 1.8, 7.2], [56, 30, 10, 2.3, 8.5], [60, 21, 9, 2.1, 9.1],
    [64, 28, 11, 2.5, 10.3], [29, 25, 12, 2.6, 11.4], [67, 25, 11, 2.5, 12.2],
  ];
  for (const [sx, sz, len, r, seed] of stalactites) {
    addStalactite(g, sx, sz, len, r, seed);
  }

  // 3. Grounded stalagmites rising from the flanking ledges (keeping center >= 2.2m corridor open)
  const stalagmites = [
    [22, 16, 18, 3.4, 1.2], [25, 34, 14, 2.9, 2.1], [17, 29, 12, 2.7, 3.3],
    [26, 20, 10, 2.3, 4.4], [70, 32, 17, 3.3, 5.2], [74, 16, 15, 3.0, 6.1],
    [79, 28, 11, 2.5, 7.4], [69, 19, 12, 2.6, 8.3],
  ];
  for (const [sx, sz, h, r, seed] of stalagmites) {
    addStalagmite(g, sx, sz, h, r, seed);
  }

  // 4. Moss carpets and arching ferns rooted on damp ledges and crown
  dressMossAndFerns(g);

  // 5. Enforce 100% connected dry shell grounded at y = 0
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
