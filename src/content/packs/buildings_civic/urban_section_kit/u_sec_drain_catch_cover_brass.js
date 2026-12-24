import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_drain_catch_cover_brass';

const VOXEL_SIZE = 0.05;
const DIM_X = 20;
const DIM_Y = 4;
const DIM_Z = 20;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '铜嵌石框街口暗渠井盖',
  subGroup: 'drainage',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([1.0, 0.2, 1.0]),
  zones: Object.freeze(['inner_city', 'plaza', 'high_city']),
  dryShell: true,
});

const STONE_LIGHT = 0xa9a398;
const STONE_MID = 0x8f897e;
const STONE_COOL = 0x767570;
const STONE_MORTAR = 0x4f4c46;
const STONE_DAMP = 0x3b3b37;
const STONE_DEEP = 0x262623;
const SILT_DARK = 0x2c2821;
const SILT_MID = 0x3d362c;
const SILT_GRIT = 0x4e463a;

const BRASS_BRIGHT = 0xc9a255;
const BRASS_WARM = 0xb08941;
const BRASS_MID = 0x8f6e33;
const BRASS_DARK = 0x695026;
const VERDIGRIS = 0x4c7061;
const IRON_SEAT = 0x373a3d;
const MOSS_DARK = 0x3b4e2b;
const MOSS_LIGHT = 0x556b38;

function hash2(x, z, seed = 11) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function stoneTone(x, y, z) {
  const blockX = x < 10 ? 0 : 1;
  const blockZ = z < 10 ? 0 : 1;
  const h = hash2(blockX, blockZ, 31 + y);
  if (h < 0.25) return STONE_MID;
  if (h < 0.55) return STONE_LIGHT;
  if (h < 0.8) return STONE_COOL;
  return 0x9b9488;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const ashlarPaint = paint('ashlar', STONE_MID, { plane: 'xz', blockW: 10, blockD: 10, mortar: true });

  // Solid grounded dry basin floor at y = 0 (minY === 0)
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const inBasin = x >= 4 && x <= 15 && z >= 4 && z <= 15;
      if (inBasin) {
        const dCenter = Math.hypot(x - 9.5, z - 9.5);
        const h = hash2(x, z, 19);
        if (dCenter < 3.6) {
          g.set(x, 0, z, h < 0.45 ? SILT_DARK : STONE_DEEP, h < 0.65 ? 'soil' : 'stone');
        } else if (h < 0.5) {
          g.set(x, 0, z, SILT_MID, 'soil');
        } else {
          g.set(x, 0, z, STONE_DAMP, 'stone');
        }
      } else {
        const edge = x === 0 || x === DIM_X - 1 || z === 0 || z === DIM_Z - 1;
        g.set(x, 0, z, edge ? STONE_COOL : STONE_DAMP, 'stone');
      }
    }
  }

  // Dressed stone surround frame at y = 1..2 with recessed seating shelf
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const distOuter = Math.min(x, DIM_X - 1 - x, z, DIM_Z - 1 - z);
      const isCornerOuter = (x === 0 || x === DIM_X - 1) && (z === 0 || z === DIM_Z - 1);
      if (distOuter <= 3) {
        const isJoint = (x === 9 || x === 10 || z === 9 || z === 10) && distOuter <= 2;
        const c1 = isJoint ? STONE_MORTAR : stoneTone(x, 1, z);
        g.set(x, 1, z, c1, 'ashlar');
        if (!isCornerOuter) {
          const c2 = isJoint ? STONE_MORTAR : ashlarPaint(x, 2, z);
          g.set(x, 2, z, distOuter === 3 ? IRON_SEAT : c2, distOuter === 3 ? 'iron' : 'ashlar');
        } else {
          g.set(x, 2, z, STONE_COOL, 'stone');
        }
      } else if (x === 4 || x === 15 || z === 4 || z === 15) {
        // Inner stone seating lip for the brass grate
        g.set(x, 1, z, STONE_DAMP, 'stone');
      } else {
        // Dry dark silt ridge pebbles inside the recessed sump
        const h = hash2(x, z, 73);
        if (h < 0.14) {
          g.set(x, 1, z, SILT_GRIT, 'soil');
        }
      }
    }
  }

  // Top beveled stone curb frame at y = 3
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const distOuter = Math.min(x, DIM_X - 1 - x, z, DIM_Z - 1 - z);
      if (distOuter === 1 || distOuter === 2) {
        const isJoint = (x === 9 && distOuter <= 2) || (z === 9 && distOuter <= 2);
        const h = hash2(x, z, 41);
        let col = stoneTone(x, 3, z);
        if (isJoint) {
          col = STONE_MORTAR;
        } else if (distOuter === 1 && h > 0.72) {
          col = STONE_LIGHT;
        } else if (distOuter === 2 && h < 0.3) {
          col = STONE_COOL;
        }
        g.set(x, 3, z, col, 'ashlar');
      }
    }
  }

  // Subtle corner bevel trims on top stone frame
  g.clear(1, 3, 1);
  g.clear(18, 3, 1);
  g.clear(1, 3, 18);
  g.clear(18, 3, 18);

  // Outer brass seating collar at y = 2..3 (x,z in 3..16)
  for (let i = 3; i <= 16; i += 1) {
    const brassPts = [
      [i, 3], [i, 16], [3, i], [16, i],
    ];
    for (const [bx, bz] of brassPts) {
      const isCorner = (bx === 3 || bx === 16) && (bz === 3 || bz === 16);
      if (isCorner) continue;
      const h = hash2(bx, bz, 59);
      const col = h < 0.25 ? BRASS_DARK : h < 0.6 ? BRASS_MID : BRASS_WARM;
      g.set(bx, 2, bz, col, 'brass');
      g.set(bx, 3, bz, h > 0.78 ? BRASS_BRIGHT : BRASS_WARM, 'brass');
    }
  }

  // Patinated brass grate plate with slotted vents at y = 2..3 (x,z in 4..15)
  for (let z = 4; z <= 15; z += 1) {
    for (let x = 4; x <= 15; x += 1) {
      const onInnerBorder = x === 4 || x === 15 || z === 4 || z === 15;
      const onCrossSpine = z === 9 || z === 10;
      const onSlotBar = x % 2 === 0;
      const inCornerPad = (x <= 5 || x >= 14) && (z <= 5 || z >= 14);
      const h = hash2(x, z, 97);

      if (onInnerBorder || inCornerPad) {
        g.set(x, 2, z, BRASS_DARK, 'brass');
        if (inCornerPad && ((x === 4 || x === 15) || (z === 4 || z === 15))) {
          g.set(x, 3, z, h < 0.4 ? VERDIGRIS : BRASS_MID, 'brass');
        } else {
          g.set(x, 3, z, h < 0.35 ? BRASS_MID : BRASS_WARM, 'brass');
        }
      } else if (onCrossSpine) {
        g.set(x, 2, z, BRASS_DARK, 'brass');
        g.set(x, 3, z, h < 0.45 ? BRASS_WARM : BRASS_BRIGHT, 'brass');
      } else if (onSlotBar) {
        // Slotted drain bars with crisp 1-voxel air gaps between them
        g.set(x, 2, z, h < 0.4 ? BRASS_DARK : BRASS_MID, 'brass');
        g.set(x, 3, z, h < 0.35 ? BRASS_MID : h < 0.78 ? BRASS_WARM : BRASS_BRIGHT, 'brass');
      }
    }
  }

  // Raised corner rivets on brass frame
  const rivets = [
    [5, 5], [14, 5], [5, 14], [14, 14],
  ];
  for (const [rx, rz] of rivets) {
    g.set(rx, 3, rz, BRASS_BRIGHT, 'brass');
    g.set(rx === 5 ? 4 : 15, 2, rz, VERDIGRIS, 'brass');
  }

  // Tiny weathered moss tufts in outer stone seams
  g.set(0, 2, 9, MOSS_DARK, 'foliage');
  g.set(0, 2, 10, MOSS_LIGHT, 'foliage');
  g.set(19, 2, 9, MOSS_DARK, 'foliage');
  g.set(9, 2, 0, MOSS_DARK, 'foliage');
  g.set(10, 2, 0, MOSS_LIGHT, 'foliage');
  g.set(10, 2, 19, MOSS_DARK, 'foliage');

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
