import { grid, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_treepit_raised_granite_collar';

const VOXEL_SIZE = 0.05;
const W = 40;
const H = 10;
const D = 40;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '花岗岩抬高砌边行道树池',
  subGroup: 'greenbelt',
  waveId: 'BLD-URBAN-SECTION-32',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([2.0, 0.5, 2.0]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'street_prop',
  zones: Object.freeze(['plaza', 'high_city', 'inner_city']),
  dryShell: true,
});

function hash2(x, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const GRANITE_LIGHT = [0x9e9c96, 0xa8a59e, 0x908f8a];
const GRANITE_MID = [0x7e7e7a, 0x878681, 0x737472];
const GRANITE_DARK = [0x585a59, 0x4e504f, 0x626361];
const MORTAR = 0x3b3d3b;
const IRON_CLAMP = 0x2c3035;
const BRASS_CLAMP = 0x8f743e;

const SOIL_PALETTE = [0x241b13, 0x2f2318, 0x3b2c1e, 0x463524, 0x1d150f];
const SAND_GRAVEL = [0x7c7262, 0x8c816f, 0x6c6354];
const PEBBLE_PALETTE = [0x6e6f6b, 0x82807a, 0x595b58, 0x948d82];
const MOSS_PALETTE = [0x385028, 0x486632, 0x58783c, 0x668646];

const graniteWallXY = paint('ashlar', 0x84837e, { plane: 'xy', courseH: 3, blockW: 8, mortar: true, variance: 0.09 });
const graniteWallZY = paint('ashlar', 0x84837e, { plane: 'zy', courseH: 3, blockD: 8, mortar: true, variance: 0.09 });
const graniteCopingXZ = paint('ashlar', 0x9a9891, { plane: 'xz', blockW: 10, blockD: 6, mortar: true, variance: 0.08 });

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) * 0.5;
  const cz = (D - 1) * 0.5;

  // 1. Solid plinth base (y = 0..1), multi-course granite collar walls (y = 2..6), overhanging coping (y = 7..9)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const edgeDist = Math.min(x, z, W - 1 - x, D - 1 - z);
      const isOuterFaceX = x <= 1 || x >= W - 2;
      const isCorner = (x < 5 || x >= W - 5) && (z < 5 || z >= D - 5);

      // Plinth course y = 0..1 across full wall perimeter
      if (edgeDist < 6) {
        for (let y = 0; y <= 1; y++) {
          const along = isOuterFaceX ? z : x;
          const isVertJoint = !isCorner && along % 10 === 0;
          let c = isVertJoint
            ? MORTAR
            : GRANITE_DARK[Math.floor(hash2(x + y * 3, z, 11) * GRANITE_DARK.length)];
          if (y === 0 && edgeDist === 0 && hash2(x, z, 19) < 0.28) {
            c = MOSS_PALETTE[0];
          }
          g.set(x, y, z, c, y === 0 ? 'stone' : 'ashlar');
        }
      }

      // Main dressed granite shaft y = 2..6 (inset 1 voxel from outer face for P1 shadow reveal)
      if (edgeDist >= 1 && edgeDist < 6) {
        for (let y = 2; y <= 6; y++) {
          const isCourseBed = y === 4;
          const wallC = isOuterFaceX ? graniteWallZY(x, y, z) : graniteWallXY(x, y, z);
          const hG = hash2(x, z + y * 13, 37);
          let c = wallC;
          if (isCourseBed && edgeDist === 1) {
            c = MORTAR;
          } else if (isCorner && edgeDist === 1 && y % 2 === 0) {
            c = GRANITE_LIGHT[Math.floor(hG * GRANITE_LIGHT.length)];
          } else if (hG < 0.14) {
            c = GRANITE_MID[Math.floor(hG * 10) % GRANITE_MID.length];
          } else if (y === 2 && edgeDist === 1 && hG > 0.82) {
            c = MOSS_PALETTE[Math.floor(hash2(x, z, 43) * 2)];
          }
          // Subtle mortar notch along major vertical joints on outer wall
          if (edgeDist === 1 && !isCorner) {
            const along = isOuterFaceX ? z : x;
            const stagger = y < 4 ? 0 : 4;
            if ((along + stagger) % 8 === 0) {
              c = MORTAR;
            }
          }
          g.set(x, y, z, c, 'ashlar');
        }
      }

      // Overhanging chamfered granite coping stones y = 7..9
      if (edgeDist < 6) {
        const isMiter = (x === z || x === W - 1 - z) && edgeDist < 6;
        const along = (x < 6 || x >= W - 6) ? z : x;
        const isSlabJoint = !isCorner && along % 10 === 0;

        for (let y = 7; y <= 8; y++) {
          const isOuterChamfer = y === 7 && edgeDist === 0 && ((x === 0 || x === W - 1) && (z === 0 || z === D - 1));
          if (isOuterChamfer) continue;

          let c = graniteCopingXZ(x, y, z);
          if (isMiter || isSlabJoint) {
            c = MORTAR;
          } else if (edgeDist === 0 && y === 7) {
            // Underside drip edge slightly shaded
            c = GRANITE_DARK[2];
          } else if (hash2(x, z, 59 + y) < 0.22) {
            c = GRANITE_LIGHT[Math.floor(hash2(x, z, 67) * GRANITE_LIGHT.length)];
          }
          g.set(x, y, z, c, 'ashlar');
        }

        // Top chamfered cap at y = 9 (inset 1 voxel on outer and inner arris)
        const isInnerLip = edgeDist === 5;
        const isOuterLip = edgeDist === 0;
        if (!isOuterLip && !isInnerLip) {
          let c = graniteCopingXZ(x, 9, z);
          if (isMiter || isSlabJoint) {
            c = MORTAR;
          } else {
            const hTop = hash2(x, z, 71);
            if (hTop < 0.30) c = GRANITE_LIGHT[Math.floor(hTop * 9) % GRANITE_LIGHT.length];
            else if (hTop > 0.88 && (isSlabJoint || edgeDist === 4)) c = MOSS_PALETTE[1];
          }
          g.set(x, 9, z, c, 'ashlar');
        }
      }

      // 2. Interior solid soil bed & gravel drainage ring (x, z in 6..33)
      if (edgeDist >= 6) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);

        // Grounded fill y = 0..5 so no hollow gap beneath
        for (let y = 0; y <= 5; y++) {
          const s = SOIL_PALETTE[Math.floor(hash2(x + y * 5, z - y * 3, 101) * SOIL_PALETTE.length)];
          g.set(x, y, z, s, 'soil');
        }

        // Surface layer y = 6 with sandy-gravel border, sculpted loam mound, pebbles & moss
        const hSurf = hash2(x, z, 131);
        if (edgeDist <= 7) {
          const sandC = SAND_GRAVEL[Math.floor(hSurf * SAND_GRAVEL.length)];
          g.set(x, 6, z, sandC, 'sand');
          if (hSurf < 0.25) {
            g.set(x, 7, z, MOSS_PALETTE[Math.floor(hash2(x, z, 137) * 3)], 'foliage');
          }
        } else {
          const topSoil = SOIL_PALETTE[Math.floor(hSurf * SOIL_PALETTE.length)];
          g.set(x, 6, z, topSoil, 'soil');

          // Gentle organic soil mound rising to y = 7 near center
          if (r < 9.5 && hSurf < 0.72 - r * 0.04) {
            g.set(x, 7, z, SOIL_PALETTE[Math.floor(hash2(x, z, 149) * SOIL_PALETTE.length)], 'soil');
          }

          // Rounded granite pebbles and clover/moss tufts
          const hDec = hash2(x, z, 163);
          if (hDec < 0.07) {
            const pY = g.isSolid(x, 7, z) ? 8 : 7;
            g.set(x, pY, z, PEBBLE_PALETTE[Math.floor(hash2(x, z, 167) * PEBBLE_PALETTE.length)], 'stone');
          } else if (hDec >= 0.07 && hDec < 0.16 && r > 3.2) {
            const mY = g.isSolid(x, 7, z) ? 8 : 7;
            const mC = MOSS_PALETTE[Math.floor(hash2(x, z, 173) * MOSS_PALETTE.length)];
            g.set(x, mY, z, mC, 'foliage');
          }
        }
      }
    }
  }

  // 3. Forged iron & brass masonry tie-clamps bridging coping miter joints
  const clamps = [
    [[2, 3], [3, 2]],
    [[W - 3, 3], [W - 4, 2]],
    [[2, D - 4], [3, D - 3]],
    [[W - 3, D - 4], [W - 4, D - 3]],
  ];
  for (let i = 0; i < clamps.length; i++) {
    const [a, b] = clamps[i];
    g.set(a[0], 9, a[1], i % 2 === 0 ? IRON_CLAMP : BRASS_CLAMP, i % 2 === 0 ? 'iron' : 'brass');
    g.set(b[0], 9, b[1], i % 2 === 0 ? IRON_CLAMP : BRASS_CLAMP, i % 2 === 0 ? 'iron' : 'brass');
  }

  // Subtle corner moss tufts resting on lower plinth lip
  const cornerMoss = [
    [0, 1], [1, 0], [W - 1, 1], [W - 2, 0],
    [0, D - 2], [1, D - 1], [W - 1, D - 2], [W - 2, D - 1],
  ];
  for (const [mx, mz] of cornerMoss) {
    if (hash2(mx, mz, 199) < 0.7) {
      g.set(mx, 1, mz, MOSS_PALETTE[Math.floor(hash2(mx, mz, 201) * 2)], 'foliage');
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
