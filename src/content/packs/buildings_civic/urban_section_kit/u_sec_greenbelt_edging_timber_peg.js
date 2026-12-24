import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_greenbelt_edging_timber_peg';

const VOXEL_SIZE = 0.05;
const W = 48;
const H = 8;
const D = 14;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '防腐木桩卵石绿化带镶边',
  subGroup: 'greenbelt',
  waveId: 'BLD-URBAN-SECTION-32',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([2.4, 0.4, 0.7]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'street_prop',
  zones: Object.freeze(['residential', 'village', 'post_road']),
  dryShell: true,
});

function hash2(x, z, seed = 61) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const SOIL_PALETTE = [0x261d14, 0x33261a, 0x3f2f20, 0x4b3826, 0x1e160f];
const SAND_BED = [0x7d7260, 0x6f6554, 0x8a7f6c];
const COBBLE_PALETTE = [0x7d7c77, 0x8e8980, 0x666869, 0x998e7c, 0x555758, 0xa89f90];

// Creosote-darkened timber sides & warm-cool sawn endgrain tops
const TIMBER_DARK = [0x2e231a, 0x36291e, 0x261c15];
const TIMBER_MID = [0x453526, 0x513e2c, 0x3c2e21];
const ENDGRAIN_RING = [0x6e543b, 0x806346, 0x5a4430, 0x8e704f];
const MOSS_PALETTE = [0x395228, 0x4a6833, 0x5a7b3d, 0x6a8c47];
const IRON_FASTENER = 0x2e3034;

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Grounded verge base: front dirt bed (z = 0..3), river cobble channel (z = 4..9), mossy loam verge (z = 10..13)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 11);
      // Solid grounded foundation y = 0
      g.set(x, 0, z, SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)], 'soil');

      if (z <= 3) {
        // Compacted front verge edge
        if (h < 0.72) {
          g.set(x, 1, z, h < 0.25 ? SAND_BED[Math.floor(h * 12) % SAND_BED.length] : SOIL_PALETTE[Math.floor(h * 5)], h < 0.25 ? 'sand' : 'soil');
        }
      } else if (z <= 9) {
        // Gravelly sand bedding beneath river cobbles
        g.set(x, 1, z, SAND_BED[Math.floor(hash2(x, z, 23) * SAND_BED.length)], 'sand');
      } else {
        // Slightly raised mossy loam greenbelt verge stepping from y = 1..3
        const vergeTop = z >= 12 ? (h > 0.35 ? 3 : 2) : (h > 0.45 ? 2 : 1);
        for (let y = 1; y <= vergeTop; y++) {
          const sC = SOIL_PALETTE[Math.floor(hash2(x + y * 7, z, 37) * SOIL_PALETTE.length)];
          g.set(x, y, z, sC, 'soil');
        }
        // Organic grass & moss tufts along rear loam verge
        if (h < 0.58) {
          const mC = MOSS_PALETTE[Math.floor(hash2(x, z, 43) * MOSS_PALETTE.length)];
          g.set(x, vergeTop + 1, z, mC, 'foliage');
          if (z >= 12 && h < 0.22 && vergeTop + 2 < H) {
            g.set(x, vergeTop + 2, z, MOSS_PALETTE[3], 'foliage');
          }
        }
      }
    }
  }

  // 2. Individually sculpted rounded river cobbles nestled in the backing strip (z = 4..9)
  const cobbleCenters = [
    [2, 6, 1.8, 1.5], [6, 5, 1.6, 1.4], [10, 7, 1.9, 1.5], [14, 5, 1.7, 1.4],
    [18, 7, 1.8, 1.5], [22, 6, 2.0, 1.6], [26, 5, 1.7, 1.4], [30, 7, 1.9, 1.5],
    [34, 5, 1.6, 1.4], [38, 7, 1.8, 1.5], [42, 6, 1.9, 1.5], [45, 7, 1.6, 1.4],
    [5, 8, 1.5, 1.3], [13, 8, 1.6, 1.3], [21, 8, 1.5, 1.3], [29, 8, 1.6, 1.3],
    [37, 8, 1.5, 1.3], [44, 5, 1.5, 1.3], [8, 8, 1.4, 1.2], [17, 5, 1.4, 1.2],
    [25, 8, 1.4, 1.2], [33, 8, 1.4, 1.2], [40, 5, 1.4, 1.2], [1, 8, 1.3, 1.2],
  ];
  for (let i = 0; i < cobbleCenters.length; i++) {
    const [cx, cz, rx, rz] = cobbleCenters[i];
    const baseColor = COBBLE_PALETTE[i % COBBLE_PALETTE.length];
    const topColor = COBBLE_PALETTE[(i + 1) % COBBLE_PALETTE.length];
    const ry = i % 3 === 0 ? 1.5 : 1.1;
    g.ellipsoid(cx, 1.6, cz, rx, ry, rz, baseColor, 'stone');
    // Subtle sunlit pebble cap
    if (i % 2 === 0 && g.inBounds(Math.round(cx), 2, Math.round(cz))) {
      g.set(Math.round(cx), 2, Math.round(cz), topColor, 'stone');
    }
    // Small moss flecks tucked between cobbles
    const mx = Math.round(cx + rx);
    const mz = Math.round(cz + (i % 2 === 0 ? 1 : -1));
    if (g.inBounds(mx, 1, mz) && mz >= 4 && mz <= 10 && hash2(mx, mz, 79) < 0.55) {
      g.set(mx, 1, mz, MOSS_PALETTE[Math.floor(hash2(mx, mz, 83) * 3)], 'foliage');
    }
  }

  // 3. Row of 12 weathered creosote-darkened cylindrical timber edging pegs with alternating heights
  const pegHeights = [6, 5, 7, 5, 6, 7, 5, 6, 7, 6, 5, 7];
  for (let p = 0; p < 12; p++) {
    const px = p * 4;
    const pegH = pegHeights[p];
    const pcx = px + 1.5;
    const pcz = 2.0;

    for (let y = 0; y <= pegH; y++) {
      for (let dz = 0; dz <= 3; dz++) {
        for (let dx = 0; dx <= 3; dx++) {
          const x = px + dx;
          const z = dz;
          const isCorner = (dx === 0 || dx === 3) && (dz === 0 || dz === 3);

          // Cylindrical cross-section (skip outer 4 corners so pegs read round)
          if (isCorner) continue;

          // Ground damp darkening near soil line
          const hGrain = hash2(x, y * 5 + z, 113 + p * 7);
          let c;
          let mat = 'timber';
          if (y === pegH) {
            // Sawn endgrain top with concentric heartwood/sapwood ring shading
            const distFromCenter = Math.hypot(x - pcx, z - pcz);
            if (distFromCenter < 0.85) c = ENDGRAIN_RING[2];
            else if (distFromCenter < 1.35) c = ENDGRAIN_RING[1];
            else c = ENDGRAIN_RING[hGrain < 0.5 ? 0 : 3];
            mat = 'endgrain';
          } else if (y <= 1) {
            c = TIMBER_DARK[Math.floor(hGrain * TIMBER_DARK.length)];
          } else {
            // Vertical creosote grain variation
            const grainStripe = (x + z) % 2 === 0;
            c = grainStripe
              ? TIMBER_DARK[Math.floor(hGrain * TIMBER_DARK.length)]
              : TIMBER_MID[Math.floor(hGrain * TIMBER_MID.length)];
          }

          g.set(x, y, z, c, mat);
        }
      }
    }

    // Occasional moss speck tucked between pegs near the soil base
    if (p < 11 && hash2(px, 2, 173) < 0.5) {
      g.set(px + 3, 1, 3, MOSS_PALETTE[Math.floor(hash2(px, 3, 179) * 3)], 'foliage');
    }
  }

  // 4. Forged iron retention wire / bracket rail binding pegs along the rear face (y = 3, z = 4)
  for (let x = 2; x <= W - 3; x++) {
    if (x % 4 === 1 || x % 4 === 2) {
      g.set(x, 3, 4, IRON_FASTENER, 'iron');
    } else if (x % 4 === 3) {
      g.set(x, 3, 3, IRON_FASTENER, 'iron');
    }
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
