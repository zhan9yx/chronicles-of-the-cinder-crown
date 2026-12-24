import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_stone_buttress_footing_corner';
export const id = entryId;
export const nameZh = '转角斜撑扶壁墙脚石座';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Corner Stone Buttress Footing',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['civic', 'old_quarter', 'citadel', 'inner_city']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.2, 1.5, 1.2]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 24;
const H = 30;
const D = 24;

// Quantized palettes for heavy corner ashlar, quoin caps, glacis drip stones, damp base, iron strap, brass rivets & moss
const QUOIN_LIGHT = [0x78746b, 0x827e74, 0x6f6b62, 0x8c877c];
const BUTTRESS_MID = [0x5c5a55, 0x65635d, 0x52504b, 0x6d6b64];
const FOOTING_DARK = [0x3d4144, 0x464a4e, 0x33373a, 0x4e5358];
const GLACIS_CAP = [0x686c72, 0x72777e, 0x5e6268, 0x7c828a];
const MORTAR_DARK = 0x1d1f21;
const IRON_PAL = [0x2a2e34, 0x353a42, 0x404650];
const BRASS_PAL = [0xa88640, 0xc49f4f];
const MOSS_PAL = [0x384f2b, 0x466035, 0x2d4023];
const SILT_PAL = [0x322d27, 0x3b352e, 0x27231e];

function hash3(x, y, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(idArg = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarPaint = paint('ashlar', 0x64625c, {
    blockW: 6,
    blockD: 6,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });

  // 1. Solid grounded street & spread-footing stone pad (y = 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const joint = (x % 4 === 0) || (z % 4 === 0);
      if (joint) {
        const sh = hash3(x, 0, z, 11);
        g.set(x, 0, z, sh < 0.3 ? MOSS_PAL[0] : SILT_PAL[Math.floor(sh * 5) % SILT_PAL.length], sh < 0.3 ? 'foliage' : 'soil');
      } else {
        g.set(x, 0, z, FOOTING_DARK[Math.floor(hash3(x >> 2, 0, z >> 2, 17) * FOOTING_DARK.length)], 'stone');
      }
    }
  }

  // 2. Stepped corner masonry wing stubs (flush at z = 0 and x = 0)
  // Wing along X (z = 0..4), Wing along Z (x = 0..4)
  for (let y = 0; y < H; y++) {
    const course = Math.floor(y / 4);
    for (let x = 0; x < W; x++) {
      const maxZ = y <= 5 ? 6 : 4;
      for (let z = 0; z <= maxZ; z++) {
        // Taper far ends slightly at bottom plinth? Keep clean modular flush back
        if (x > 16 && z > 4) continue;
        const isMortar = (y % 4 === 0) || ((x + (course & 1) * 3) % 6 === 0);
        if (y === 5 && z === 6) {
          g.set(x, y, z, GLACIS_CAP[3], 'ashlar');
        } else if (z === maxZ && isMortar) {
          g.set(x, y, z, MORTAR_DARK, 'stone');
        } else if (y <= 4) {
          g.set(x, y, z, FOOTING_DARK[Math.floor(hash3(x >> 2, course, z, 23) * FOOTING_DARK.length)], 'ashlar');
        } else {
          g.set(x, y, z, z === maxZ ? ashlarPaint(x, y, z) : BUTTRESS_MID[Math.floor(hash3(x >> 2, course, z, 29) * BUTTRESS_MID.length)], 'ashlar');
        }
      }
    }
    for (let z = 0; z < D; z++) {
      const maxX = y <= 5 ? 6 : 4;
      for (let x = 0; x <= maxX; x++) {
        if (z > 16 && x > 4) continue;
        const isMortar = (y % 4 === 0) || ((z + (course & 1) * 3) % 6 === 0);
        if (y === 5 && x === 6) {
          g.set(x, y, z, GLACIS_CAP[3], 'ashlar');
        } else if (x === maxX && isMortar) {
          g.set(x, y, z, MORTAR_DARK, 'stone');
        } else if (y <= 4) {
          g.set(x, y, z, FOOTING_DARK[Math.floor(hash3(x, course, z >> 2, 31) * FOOTING_DARK.length)], 'ashlar');
        } else {
          g.set(x, y, z, x === maxX ? ashlarPaint(x, y, z) : BUTTRESS_MID[Math.floor(hash3(x, course, z >> 2, 37) * BUTTRESS_MID.length)], 'ashlar');
        }
      }
    }
  }

  // 3. Heavy battered corner buttress core with 3 setback tiers
  // Tier 0 (spread footing): y = 0..4, reaches x + z <= 27, bounded by 18x18
  // Tier 1 (lower raking body): y = 5..12, reaches x + z <= 22, bounded by 15x15
  // Tier 2 (mid buttress shaft): y = 13..21, reaches x + z <= 17, bounded by 12x12
  // Tier 3 (upper corner pier with quoins): y = 22..29, x <= 9, z <= 9
  const tiers = [
    { y0: 0, y1: 4, maxCoord: 18, maxDiag: 27, isFooting: true },
    { y0: 5, y1: 12, maxCoord: 15, maxDiag: 22, isFooting: false },
    { y0: 13, y1: 21, maxCoord: 12, maxDiag: 17, isFooting: false },
    { y0: 22, y1: 29, maxCoord: 9, maxDiag: 14, isFooting: false },
  ];

  for (const t of tiers) {
    for (let y = t.y0; y <= t.y1; y++) {
      const course = Math.floor(y / 3);
      const isLongQuoin = (course & 1) === 0;
      for (let z = 0; z <= t.maxCoord; z++) {
        for (let x = 0; x <= t.maxCoord; x++) {
          if (x + z > t.maxDiag) continue;
          // Subtle chamfered corner cap on very top of each tier
          const isOuter = x === t.maxCoord || z === t.maxCoord || x + z === t.maxDiag;
          if (y === t.y1 && isOuter && !t.isFooting) {
            g.set(x, y, z, GLACIS_CAP[Math.floor(hash3(x, y, z, 61) * GLACIS_CAP.length)], 'ashlar');
            continue;
          }
          if (y === t.y0 && y > 0 && isOuter) {
            // Sloped drip throat transition right beneath glacis setback
            g.set(x, y, z, GLACIS_CAP[1], 'ashlar');
            continue;
          }
          const isMortar = (y % 3 === 0) || (isOuter && ((x + z) % 5 === 0));
          if (isMortar && isOuter) {
            const moss = y <= 12 && hash3(x, y, z, 67) < 0.35;
            g.set(x, y, z, moss ? MOSS_PAL[1] : MORTAR_DARK, moss ? 'foliage' : 'stone');
            continue;
          }
          // Alternating dressed light corner quoins
          const onQuoinCorner = x + z >= t.maxDiag - 3 && (isLongQuoin ? (x >= t.maxCoord - 4 || z >= t.maxCoord - 4) : (x >= t.maxCoord - 2 || z >= t.maxCoord - 2));
          if (t.isFooting) {
            g.set(x, y, z, FOOTING_DARK[Math.floor(hash3(x >> 2, y, z >> 2, 71) * FOOTING_DARK.length)], 'ashlar');
          } else if (onQuoinCorner) {
            g.set(x, y, z, QUOIN_LIGHT[Math.floor(hash3(course, x >> 2, z >> 2, 73) * QUOIN_LIGHT.length)], 'ashlar');
          } else {
            g.set(x, y, z, BUTTRESS_MID[Math.floor(hash3(x >> 2, course, z >> 2, 79) * BUTTRESS_MID.length)], 'ashlar');
          }
        }
      }
    }
  }

  // 4. Sloped glacis drip stones wrapping the setbacks (y = 5, 13, 22)
  const glacisSteps = [
    { y: 5, innerDiag: 22, outerDiag: 26, maxC: 17 },
    { y: 13, innerDiag: 17, outerDiag: 21, maxC: 14 },
    { y: 22, innerDiag: 14, outerDiag: 16, maxC: 11 },
  ];
  for (const gs of glacisSteps) {
    for (let z = 0; z <= gs.maxC; z++) {
      for (let x = 0; x <= gs.maxC; x++) {
        const d = x + z;
        if (d > gs.innerDiag && d <= gs.outerDiag) {
          g.set(x, gs.y, z, GLACIS_CAP[(x + z) % GLACIS_CAP.length], 'ashlar');
        }
      }
    }
  }

  // 5. Forged-iron structural tie-band & corner gusset strap at mid-buttress (y = 16..17)
  for (let z = 0; z <= 13; z++) {
    for (let x = 0; x <= 13; x++) {
      if (x + z > 18) continue;
      const onOuter = x === 12 || z === 12 || x + z === 17 || x + z === 18;
      if (onOuter) {
        g.set(x, 16, z, IRON_PAL[(x + z) % IRON_PAL.length], 'forged_metal');
        g.set(x, 17, z, IRON_PAL[(x + z + 1) % IRON_PAL.length], 'iron');
      }
    }
  }
  // Brass rivet studs on the iron tie-band
  const rivets = [[12, 16, 5], [5, 16, 12], [10, 16, 8], [8, 16, 10], [9, 17, 9]];
  for (let i = 0; i < rivets.length; i++) {
    const [rx, ry, rz] = rivets[i];
    g.set(rx, ry, rz, BRASS_PAL[i % BRASS_PAL.length], 'brass');
  }

  // 6. Moss cushions tucked into glacis ledges and footing toe crevices
  const mossPts = [
    [18, 1, 8], [18, 1, 10], [8, 1, 18], [10, 1, 18], [14, 1, 14], [15, 1, 13], [13, 1, 15],
    [16, 5, 9], [9, 5, 16], [12, 5, 13], [13, 5, 12],
    [13, 13, 6], [6, 13, 13], [10, 13, 10],
    [19, 1, 5], [5, 1, 19], [16, 1, 11], [11, 1, 16],
    [10, 22, 5], [5, 22, 10], [20, 1, 4], [4, 1, 20],
  ];
  for (let i = 0; i < mossPts.length; i++) {
    const [mx, my, mz] = mossPts[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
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
