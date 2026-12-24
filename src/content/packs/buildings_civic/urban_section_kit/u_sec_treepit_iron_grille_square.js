import { grid, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_treepit_iron_grille_square';

const VOXEL_SIZE = 0.05;
const W = 36;
const H = 5;
const D = 36;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '方形雕花铸铁行道树池箅',
  subGroup: 'greenbelt',
  waveId: 'BLD-URBAN-SECTION-32',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([1.8, 0.25, 1.8]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'street_prop',
  zones: Object.freeze(['commercial', 'inner_city', 'plaza']),
  dryShell: true,
});

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const STONE_PALETTE = [
  0x7e7a72, 0x89847b, 0x938d83, 0x736f67, 0x67635c,
];
const MORTAR_DARK = 0x4b4741;
const IRON_DARK = 0x22262b;
const IRON_MID = 0x2d3238;
const IRON_HIGH = 0x3f464e;
const IRON_RUST = 0x4a3428;
const BRASS_TARNISH = 0x9c7b3d;
const BRASS_BRIGHT = 0xc29e54;
const SOIL_PALETTE = [
  0x261d15, 0x31241a, 0x3c2c1f, 0x473526, 0x1e1610,
];
const PEBBLE_PALETTE = [0x5d5b56, 0x6e6a62, 0x4f4d49];
const MOSS_PALETTE = [0x3b522c, 0x4c6835, 0x5c7a3e];
const LEAF_FLECK_PALETTE = [0x6d4a26, 0x7f582c];

const kerbAshlar = paint('ashlar', 0x858077, { plane: 'xz', blockW: 9, blockD: 4, mortar: true, variance: 0.09 });

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) * 0.5;
  const cz = (D - 1) * 0.5;

  // 1. Solid outer stone kerb and full grounded soil sub-base at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const edgeDist = Math.min(x, z, W - 1 - x, D - 1 - z);
      const isKerb = edgeDist < 3;

      if (isKerb) {
        const isCorner = (x < 3 || x >= W - 3) && (z < 3 || z >= D - 3);
        const along = x < 3 || x >= W - 3 ? z : x;
        const isJoint = !isCorner && along % 9 === 0;
        const baseStone = kerbAshlar(x, 0, z);
        const hVal = hash2(x, z, 31);
        const picked = isJoint
          ? MORTAR_DARK
          : hVal < 0.14
            ? STONE_PALETTE[Math.floor(hash2(x, z, 7) * STONE_PALETTE.length)]
            : baseStone;

        // Grounded kerb body y = 0..3
        for (let y = 0; y <= 3; y++) {
          let c = picked;
          if (y === 0) c = isJoint ? 0x3b3833 : 0x524e47;
          else if (y === 1 && isJoint) c = MORTAR_DARK;
          g.set(x, y, z, c, y === 0 ? 'stone' : 'ashlar');
        }
        // Chamfered top course at y = 4 (inset outer edge and corners)
        const isOuterLip = edgeDist === 0;
        const isOuterCornerChamfer = (x === 1 || x === W - 2) && (z === 1 || z === D - 2);
        if (!isOuterLip && !isOuterCornerChamfer) {
          let topC = picked;
          if (edgeDist === 2 && !isJoint) {
            // Subtle sunlit inner arris highlight
            topC = STONE_PALETTE[2];
          }
          if (isJoint && edgeDist === 1) {
            topC = MORTAR_DARK;
          }
          g.set(x, 4, z, topC, 'ashlar');
        }

        // Small moss tufts nestled in stone joints and inner lower kerb seam
        if ((isJoint && edgeDist === 1 && hash2(x, z, 55) < 0.65) || (isCorner && edgeDist === 2 && hash2(x, z, 61) < 0.4)) {
          g.set(x, 4, z, MOSS_PALETTE[Math.floor(hash2(x, z, 63) * MOSS_PALETTE.length)], 'foliage');
        }
      } else {
        // Interior grounded soil floor y = 0..1
        const s0 = SOIL_PALETTE[Math.floor(hash2(x, z, 101) * SOIL_PALETTE.length)];
        const s1 = SOIL_PALETTE[Math.floor(hash2(x, z, 103) * SOIL_PALETTE.length)];
        g.set(x, 0, z, s0, 'soil');
        g.set(x, 1, z, s1, 'soil');

        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);

        // Mound dark loamy soil gently inside the central trunk opening
        if (r < 6.0) {
          const mound = r < 4.8 && hash2(x, z, 113) < 0.55;
          if (mound || r < 3.6) {
            const s2 = SOIL_PALETTE[Math.floor(hash2(x, z, 127) * SOIL_PALETTE.length)];
            g.set(x, 2, z, s2, 'soil');
          }
          // Pebbles, moss flecks, and fallen dry leaf specks inside opening
          const dec = hash2(x, z, 149);
          if (dec < 0.08 && r < 5.0) {
            g.set(x, 2, z, PEBBLE_PALETTE[Math.floor(hash2(x, z, 151) * PEBBLE_PALETTE.length)], 'stone');
          } else if (dec >= 0.08 && dec < 0.17 && r > 2.2) {
            g.set(x, 2, z, MOSS_PALETTE[Math.floor(hash2(x, z, 157) * MOSS_PALETTE.length)], 'foliage');
          } else if (dec >= 0.17 && dec < 0.24 && r > 1.8) {
            g.set(x, 2, z, LEAF_FLECK_PALETTE[Math.floor(hash2(x, z, 163) * LEAF_FLECK_PALETTE.length)], 'soil');
          }
        } else if (hash2(x, z, 179) < 0.10) {
          // Scattered pebbles under the openwork iron grating
          g.set(x, 2, z, PEBBLE_PALETTE[Math.floor(hash2(x, z, 181) * PEBBLE_PALETTE.length)], 'stone');
        } else if (edgeDist === 3) {
          // Stone/iron rebate shelf supporting grille perimeter
          g.set(x, 2, z, 0x3b3833, 'stone');
        }
      }
    }
  }

  // 2. Ornate cast-iron openwork grille panels (y = 3 base deck, y = 4 raised ribs and collar)
  for (let z = 3; z <= D - 4; z++) {
    for (let x = 3; x <= W - 4; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const edgeDist = Math.min(x, z, W - 1 - x, D - 1 - z);

      // Leave central circular tree-trunk opening clear
      if (r < 5.6) continue;

      const isOuterFrame = edgeDist === 3 || edgeDist === 4;
      const isCollarRing = r >= 5.6 && r <= 7.4;
      const isInnerRing = r >= 10.1 && r <= 11.4;
      const isOuterRing = r >= 13.7 && r <= 14.9;
      const isMidSeam = ax <= 0.7 || az <= 0.7;
      const isDiagRib = Math.abs(ax - az) <= 0.75;
      const isSubRadial = (ax >= 4.5 && az >= 4.5) && (Math.abs(ax - az * 2.0) <= 0.85 || Math.abs(az - ax * 2.0) <= 0.85);
      const isCornerTracery = edgeDist >= 5 && edgeDist <= 7 && (Math.abs(ax - 12.5) <= 1.0 || Math.abs(az - 12.5) <= 1.0);
      const isCrossStrut = (Math.abs(ax - 9.5) <= 0.6 || Math.abs(az - 9.5) <= 0.6) && r > 7.2 && r < 14.2;

      const solidIron =
        isOuterFrame ||
        isCollarRing ||
        isInnerRing ||
        isOuterRing ||
        isMidSeam ||
        isDiagRib ||
        isSubRadial ||
        isCornerTracery ||
        isCrossStrut;

      if (!solidIron) continue;

      // Support legs under outer frame & mid seam so the grating rests cleanly on y = 2
      if (edgeDist === 3) {
        g.set(x, 2, z, IRON_DARK, 'iron');
      }

      const hIron = hash2(x, z, 211);
      let baseIron = IRON_MID;
      let ironMat = 'iron';
      if (isCollarRing || isOuterFrame || isMidSeam) {
        baseIron = hIron < 0.25 ? IRON_HIGH : IRON_MID;
        ironMat = 'forged_metal';
      } else if (hIron < 0.16) {
        baseIron = IRON_RUST;
      } else if (hIron > 0.82) {
        baseIron = IRON_HIGH;
      } else if (hIron < 0.45) {
        baseIron = IRON_DARK;
      }

      g.set(x, 3, z, baseIron, ironMat);

      // Raised relief ribs at y = 4 on central collar, frame edge, and diagonal seams
      const raiseTop =
        (r >= 5.6 && r <= 6.8) ||
        edgeDist === 3 ||
        (isMidSeam && r >= 6.8 && edgeDist >= 3 && (x % 2 === 0 || z % 2 === 0));
      if (raiseTop) {
        const ribC = hIron < 0.18 ? IRON_RUST : IRON_HIGH;
        g.set(x, 4, z, ribC, 'forged_metal');
      }
    }
  }

  // 3. Brass fastener bolts uniting the 4 cast-iron quadrant panels
  const boltCoords = [
    [4, 4], [W - 5, 4], [4, D - 5], [W - 5, D - 5],
    [17, 4], [18, 4], [17, D - 5], [18, D - 5],
    [4, 17], [4, 18], [W - 5, 17], [W - 5, 18],
    [11, 17], [24, 17], [17, 11], [17, 24],
    [12, 12], [23, 12], [12, 23], [23, 23],
  ];
  for (let i = 0; i < boltCoords.length; i++) {
    const [bx, bz] = boltCoords[i];
    g.set(bx, 4, bz, i % 2 === 0 ? BRASS_BRIGHT : BRASS_TARNISH, 'brass');
  }

  // Ensure structural support piers at the 4 quadrant seam ends down to y = 0
  const piers = [
    [17, 17], [18, 17], [17, 18], [18, 18],
    [10, 17], [25, 17], [17, 10], [17, 25],
    [10, 10], [25, 10], [10, 25], [25, 25],
  ];
  for (const [px, pz] of piers) {
    if (g.isSolid(px, 3, pz)) {
      g.set(px, 2, pz, IRON_DARK, 'iron');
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
