import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_plinth_weathered_moss_skirt';
export const id = entryId;
export const nameZh = '湿润青苔石砌墙基护脚段';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Weathered Mossy Ashlar Plinth Skirt',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['inner_city', 'old_quarter', 'harbor', 'civic']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.6, 0.9, 0.6]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 32;
const H = 18;
const D = 12;

// Quantized palettes for weathered ashlar, dark damp plinth base, plaster wall stub, moss layers, silt, iron & brass
const PLASTER_PAL = [0x9f9789, 0xa8a092, 0x948c7e];
const DRIP_SILL = [0x6e7278, 0x777b82, 0x62666c, 0x80848b];
const ASHLAR_UPPER = [0x66645e, 0x6e6c65, 0x5c5a54, 0x76746c];
const ASHLAR_DAMP = [0x3d4240, 0x454b48, 0x343937, 0x4e5450];
const COBBLE_PAL = [0x4b4e52, 0x54585d, 0x404347];
const MORTAR_DARK = 0x1e201f;
const MOSS_DEEP = [0x2b4222, 0x355029, 0x3f5e30];
const MOSS_BRIGHT = [0x4d6f38, 0x5b7f42];
const SILT_PAL = [0x322d27, 0x3c362f, 0x28241f];
const IRON_PAL = [0x2d3138, 0x383d45];
const BRASS_PAL = [0xa88640, 0xc29c4d];

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(idArg = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarPaint = paint('ashlar', 0x67655e, {
    blockW: 8,
    blockD: 4,
    courseH: 4,
    mortar: true,
    variance: 0.1,
  });

  // 1. Solid grounded street skirt & dry rainwater drip channel (y = 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const inDripGroove = z === 8 || z === 9;
      if (inDripGroove) {
        const sh = hash3(x, 0, z, 11);
        if (sh < 0.42) {
          g.set(x, 0, z, MOSS_DEEP[Math.floor(sh * 7) % MOSS_DEEP.length], 'foliage');
        } else {
          g.set(x, 0, z, SILT_PAL[Math.floor(hash3(x, z, 0, 17) * SILT_PAL.length)], 'soil');
        }
      } else {
        const row = Math.floor(z / 3);
        const sx = x + ((row & 1) * 2);
        const isJoint = (sx % 4 === 0) || (z % 3 === 0);
        if (isJoint) {
          g.set(x, 0, z, hash3(x, 0, z, 19) < 0.3 ? MOSS_DEEP[0] : MORTAR_DARK, hash3(x, 0, z, 19) < 0.3 ? 'foliage' : 'stone');
        } else {
          g.set(x, 0, z, COBBLE_PAL[Math.floor(hash3(sx >> 2, 0, row, 23) * COBBLE_PAL.length)], 'stone');
        }
      }
    }
  }

  // Outer cobblestone apron stones at y = 1 (z = 10..11)
  for (let z = 10; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const sx = x + ((z & 1) * 2);
      if (sx % 4 === 0) continue;
      if (hash3(sx >> 2, 1, z, 29) > 0.2) {
        g.set(x, 1, z, COBBLE_PAL[Math.floor(hash3(sx >> 2, 2, z, 31) * COBBLE_PAL.length)], 'stone');
      }
    }
  }

  // 2. Battered rusticated ashlar plinth (flush rear at z = 0)
  // Step profile from heavy toe at bottom (z=7 at y=0..2) to z=5 at y=7..11
  for (let y = 0; y <= 11; y++) {
    const faceZ = y <= 2 ? 7 : (y <= 6 ? 6 : 5);
    const course = Math.floor(y / 4);
    for (let x = 0; x < W; x++) {
      const sx = x + ((course & 1) * 4);
      const isVerticalJoint = sx % 8 === 0;
      const isHorizontalJoint = y === 3 || y === 7 || y === 11;

      for (let z = 0; z <= faceZ; z++) {
        // Chamfer top outer edge of battered steps
        if ((y === 2 || y === 6) && z === faceZ && isVerticalJoint) continue;
        // Subtle weathered chip along exposed lower plinth stone
        if (y === 2 && z === 7 && (x === 9 || x === 22)) continue;

        if (z === faceZ && (isVerticalJoint || isHorizontalJoint)) {
          const mossGrow = y <= 7 && hash3(x, y, z, 43) < (y <= 3 ? 0.72 : 0.4);
          if (mossGrow) {
            const mc = y <= 2 ? MOSS_BRIGHT[Math.floor(hash3(x, y, z, 47) * MOSS_BRIGHT.length)] : MOSS_DEEP[Math.floor(hash3(x, y, z, 53) * MOSS_DEEP.length)];
            g.set(x, y, z, mc, 'foliage');
          } else {
            g.set(x, y, z, MORTAR_DARK, 'stone');
          }
          continue;
        }

        if (y <= 3) {
          g.set(x, y, z, ASHLAR_DAMP[Math.floor(hash3(sx >> 3, course, z, 59) * ASHLAR_DAMP.length)], 'ashlar');
        } else if (z === faceZ) {
          g.set(x, y, z, ashlarPaint(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, ASHLAR_UPPER[Math.floor(hash3(sx >> 3, course, z, 61) * ASHLAR_UPPER.length)], 'ashlar');
        }
      }
    }
  }

  // 3. Carved drip-molding water-table sill (y = 12..13, overhanging to z = 6 at y=12, beveled to z = 5 at y=13)
  for (let x = 0; x < W; x++) {
    const isJoint = x % 8 === 0;
    for (let z = 0; z <= 6; z++) {
      if (isJoint && z === 6) {
        g.set(x, 12, z, MORTAR_DARK, 'stone');
      } else {
        g.set(x, 12, z, DRIP_SILL[Math.floor(hash3(x >> 3, 12, z, 67) * 3)], 'ashlar');
      }
    }
    for (let z = 0; z <= 5; z++) {
      if (isJoint && z === 5) {
        g.set(x, 13, z, MORTAR_DARK, 'stone');
      } else {
        g.set(x, 13, z, DRIP_SILL[z === 5 ? 3 : 1], 'ashlar');
      }
    }
  }

  // 4. Upper weathered plaster wall stub (y = 14..17, z = 0..3, flush at z = 0)
  for (let y = 14; y < H; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z <= 3; z++) {
        const shade = y === 14
          ? ASHLAR_UPPER[2] // subtle shadow transition band above water table
          : PLASTER_PAL[Math.floor(hash3(x >> 2, y >> 1, z, 71) * PLASTER_PAL.length)];
        g.set(x, y, z, shade, y === 14 ? 'stone' : 'plaster');
      }
    }
  }

  // 5. Recessed iron tie-rod patress anchor plates & brass bolts along the plinth face
  for (const ax of [6, 25]) {
    for (let dy = 0; dy <= 2; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) === 1 && dy === 0) continue;
        g.set(ax + dx, 8 + dy, 5, IRON_PAL[(ax + dy) % IRON_PAL.length], 'forged_metal');
      }
    }
    g.set(ax, 9, 6, IRON_PAL[0], 'forged_metal');
    g.set(ax, 9, 6, BRASS_PAL[ax < 16 ? 0 : 1], 'brass');
  }

  // 6. Lush layered moss pillows tucked under the drip ledge and clinging to the plinth toe
  const mossClusters = [
    // Under drip ledge / upper seams
    [3, 11, 5], [4, 11, 5], [11, 11, 5], [12, 11, 5], [20, 11, 5], [27, 11, 5], [28, 11, 5],
    // Mid-plinth step shelf (y=7, z=6)
    [2, 7, 6], [3, 7, 6], [4, 7, 6], [10, 7, 6], [11, 7, 6], [16, 7, 6], [17, 7, 6], [23, 7, 6], [24, 7, 6], [29, 7, 6],
    // Lower damp plinth toe (y=1..3, z=7..8)
    [1, 3, 7], [2, 3, 7], [5, 1, 8], [6, 1, 8], [6, 2, 7], [7, 1, 8],
    [13, 1, 8], [14, 1, 8], [14, 2, 7], [15, 1, 8], [18, 1, 8],
    [21, 1, 8], [22, 1, 8], [22, 2, 7], [26, 1, 8], [27, 1, 8], [28, 2, 7],
    [3, 1, 9], [14, 1, 9], [23, 1, 9], [27, 1, 9],
  ];
  for (let i = 0; i < mossClusters.length; i++) {
    const [mx, my, mz] = mossClusters[i];
    const pal = i % 3 === 0 ? MOSS_BRIGHT : MOSS_DEEP;
    g.set(mx, my, mz, pal[i % pal.length], 'foliage');
  }

  return finish(idArg, g, ctx, {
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
