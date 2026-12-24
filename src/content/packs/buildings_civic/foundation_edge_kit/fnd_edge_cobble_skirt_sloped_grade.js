import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_cobble_skirt_sloped_grade';
export const entryId = id;
export const nameZh = '坡地建筑石基斜接碎石裙边';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  nameEn: 'Sloped-Grade Cobblestone Foundation Skirt',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'commercial', 'inner_city', 'rural']),
  voxelSizeMeters,
  footprintM: Object.freeze([2.0, 0.9, 1.2]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 40;
const H = 18;
const D = 24;

const STONE_LIGHT = [0x7e7c76, 0x86847d, 0x73716b, 0x8c8a82];
const STONE_MID = [0x5c5b55, 0x64635c, 0x6a6861, 0x54534e];
const STONE_DARK = [0x3d3c38, 0x45443f, 0x4c4b46];
const COBBLE_COOL = [0x54585f, 0x5f646c, 0x494d54, 0x696e77];
const COBBLE_WARM = [0x6b6359, 0x746b60, 0x5e564d];
const MORTAR = 0x262623;
const IRON_PAL = [0x2a2e33, 0x353a41, 0x40464e];
const SILT_PAL = [0x37312a, 0x413931, 0x2d2822];
const MOSS_PAL = [0x3b532e, 0x486439, 0x304525];

function hash2(a, b, seed = 47) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function skirtTopY(x, z) {
  // Wall crest slopes gently along X from y=11 (left high grade) down to y=5 (right low grade)
  const gx = x / (W - 1);
  const wallH = 11.4 - gx * 6.4;
  // Batter slopes outward from z=4 (wall face) to z=19 (cobble toe at ground)
  const tz = Math.max(0, Math.min(1, (z - 4) / 15));
  return Math.max(1, Math.round(wallH * (1 - tz) + 1.0 * tz));
}

export function build(itemId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const wallAshlar = paint('ashlar', 0x62615b, {
    plane: 'xy',
    blockW: 7,
    courseH: 4,
    mortar: true,
    variance: 0.09,
  });

  // 1. Solid grounded street/runoff sub-base at y=0 across full footprint
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const inSwale = z >= 19 && z <= 22;
      if (inSwale) {
        const h = hash2(x, z, 53);
        if (h < 0.22 && z === 19) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 59) * MOSS_PAL.length)], 'foliage');
        } else if (h < 0.7) {
          g.set(x, 0, z, SILT_PAL[Math.floor(hash2(x, z, 61) * SILT_PAL.length)], 'soil');
        } else {
          g.set(x, 0, z, COBBLE_COOL[0], 'stone');
        }
      } else {
        const c = STONE_DARK[Math.floor(hash2(x >> 2, z >> 2, 67) * STONE_DARK.length)];
        g.set(x, 0, z, c, 'stone');
      }
    }
  }

  // 2. Flush rear dressed ashlar foundation wall (z=0..3), stepping cleanly along grade
  for (let z = 0; z <= 3; z++) {
    for (let x = 0; x < W; x++) {
      const crestY = Math.round(17 - (x / (W - 1)) * 5);
      for (let y = 1; y <= crestY; y++) {
        // Bevel outer front edge of top cap course
        if (y === crestY && z === 3) continue;
        let col = wallAshlar(x, y, z);
        if (y >= crestY - 1) {
          const j = (x % 8 === 0) && x > 0 && x < W - 1;
          col = j ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 3, y, 71) * STONE_LIGHT.length)];
        } else if (y <= 3) {
          col = STONE_DARK[Math.floor(hash2(x >> 2, y, 73) * STONE_DARK.length)];
        }
        g.set(x, y, z, col, y >= crestY - 1 ? 'ashlar' : (y <= 3 ? 'stone' : 'ashlar'));
      }
    }
  }

  // 3. Dressed water-table sill course where the sloped cobble skirt joins the wall (z=4)
  for (let x = 0; x < W; x++) {
    const sy = skirtTopY(x, 4);
    for (let y = 1; y <= sy + 1; y++) {
      const j = (x % 6 === 0) && x > 0 && x < W - 1;
      const col = y === sy + 1
        ? (j ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 2, 2, 79) * STONE_LIGHT.length)])
        : (j ? MORTAR : STONE_MID[Math.floor(hash2(x >> 2, y, 83) * STONE_MID.length)]);
      g.set(x, y, 4, col, j ? 'stone' : 'ashlar');
    }
  }

  // 4. Sloped cobblestone batter skirt (z=5..19, tapering down across X and Z)
  for (let z = 5; z <= 19; z++) {
    const row = Math.floor(z / 3);
    for (let x = 0; x < W; x++) {
      const sy = skirtTopY(x, z);
      const sx = x + ((row & 1) * 2);
      const cobX = Math.floor(sx / 4);
      const isJoint = (sx % 4 === 0) || (z % 3 === 0);

      for (let y = 1; y <= sy; y++) {
        if (y < sy) {
          // Solid structural core beneath the cobble skin
          g.set(x, y, z, STONE_DARK[(x + z + y) % STONE_DARK.length], 'stone');
        } else if (isJoint) {
          // Recessed mortar / soil / moss seam on outer slope face
          const m = hash2(x, z, 89);
          if (m < 0.24 && (z >= 14 || x <= 6 || x >= 33)) {
            g.set(x, y, z, MOSS_PAL[Math.floor(hash2(x, z, 97) * MOSS_PAL.length)], 'foliage');
          } else if (m < 0.58) {
            g.set(x, y, z, SILT_PAL[Math.floor(hash2(x, z, 101) * SILT_PAL.length)], 'soil');
          } else {
            g.set(x, y, z, MORTAR, 'stone');
          }
        } else {
          // Individual multi-tone cool basalt & warm granite cobble
          const h = hash2(cobX, row, 103);
          const pal = h < 0.62 ? COBBLE_COOL : COBBLE_WARM;
          const col = pal[Math.floor(hash2(cobX, row, 107) * pal.length)];
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // 5. Outer dry curb edging stones bordering the runoff swale (z=23)
  for (let x = 0; x < W; x++) {
    const bx = Math.floor(x / 5);
    const j = (x % 5 === 0) && x > 0 && x < W - 1;
    const col = j ? MORTAR : STONE_MID[Math.floor(hash2(bx, 1, 109) * STONE_MID.length)];
    g.set(x, 1, 23, col, j ? 'stone' : 'ashlar');
  }

  // 6. Embedded dry weep-drain iron grate notch near lower-right toe (x=28..32)
  for (let x = 28; x <= 32; x++) {
    const sy = skirtTopY(x, 17);
    g.set(x, sy, 17, SILT_PAL[0], 'soil');
    g.set(x, sy, 18, x % 2 === 0 ? IRON_PAL[1] : IRON_PAL[0], 'forged_metal');
    if (x === 28 || x === 32) {
      g.set(x, sy + 1, 16, STONE_LIGHT[0], 'ashlar');
    }
  }
  // Low stone cheek curbs flanking the dry weep outlet
  g.set(27, 1, 19, STONE_MID[2], 'ashlar');
  g.set(33, 1, 19, STONE_MID[2], 'ashlar');

  // 7. Crevice moss and grit along wall toe & swale edges
  const mossSpots = [
    [3, 1, 19], [9, 1, 19], [16, 1, 19], [22, 1, 19],
    [35, 1, 19], [2, 1, 22], [18, 1, 22], [37, 1, 22],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }

  return finish(itemId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
