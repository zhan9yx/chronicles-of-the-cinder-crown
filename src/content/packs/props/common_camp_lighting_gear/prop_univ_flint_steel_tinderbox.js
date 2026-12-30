import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_flint_steel_tinderbox';
export const VOXEL_SIZE = 0.00625;

const CANONICAL_MATERIAL_KEYS = ['iron', 'stone', 'thatch'];
const STANDARD_ID = 'prop.small';

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mixHex(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (a >>> 16) & 0xff, ag = (a >>> 8) & 0xff, ab = a & 0xff;
  const br = (b >>> 16) & 0xff, bg = (b >>> 8) & 0xff, bb = b & 0xff;
  return (clampByte(ar + (br - ar) * k) << 16)
    | (clampByte(ag + (bg - ag) * k) << 8)
    | clampByte(ab + (bb - ab) * k);
}

function jitterHex(hex, amount, n) {
  const d = Math.round((n - 0.5) * 2 * amount);
  const r = clampByte(((hex >>> 16) & 0xff) + d);
  const g = clampByte(((hex >>> 8) & 0xff) + Math.round(d * 0.94));
  const b = clampByte((hex & 0xff) + Math.round(d * 0.9));
  return (r << 16) | (g << 8) | b;
}

function makeTinderboxGrid() {
  // ~0.1875m x 0.13125m x 0.15m (30 x 21 x 24)
  const dimX = 30;
  const dimY = 21;
  const dimZ = 24;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const ironDark = 0x2d3035;
  const ironMid = 0x454a52;
  const ironBright = 0x676d77;
  const rustTint = 0x5c3f2e;

  const flintDark = 0x3b4046;
  const flintMid = 0x5e646c;
  const flintEdge = 0x899099;

  const tinderDark = 0x5e4120;
  const tinderMid = 0x8a6432;
  const tinderLight = 0xb58d4f;

  // Rounded oval/stadium pocket iron box centered at x=14.5, z=13.5, base y=0..8
  const bx = 14.5;
  const bz = 13.5;
  const halfStraight = 5.5;
  const endR = 7.2;

  function stadiumDist(x, z) {
    const clampedX = Math.max(bx - halfStraight, Math.min(bx + halfStraight, x));
    return Math.hypot(x - clampedX, z - bz);
  }

  for (let y = 0; y <= 8; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const d = stadiumDist(x, z);
        if (d > endR) continue;
        const n = hash3(x, y, z);
        const isBottom = y <= 1;
        const isWall = d >= endR - 1.55;
        const isRimBead = y === 8 && d >= endR - 1.85;
        if (isBottom || isWall || isRimBead) {
          let hex = isRimBead ? ironBright : mixHex(ironDark, ironMid, 0.35 + n * 0.55);
          if (y === 0) hex = mixHex(hex, ironDark, 0.45);
          if (n > 0.84 && !isRimBead) hex = mixHex(hex, rustTint, 0.42);
          g.set(x, y, z, jitterHex(hex, 10, n), 'iron');
        }
      }
    }
  }

  // Front thumb-clasp tab on the +Z lip
  for (let y = 4; y <= 8; y++) {
    for (let x = 13; x <= 16; x++) {
      const z = y === 8 ? 21 : 20;
      g.set(x, y, z, jitterHex(y === 8 ? ironBright : ironMid, 8, hash3(x, y, z)), 'iron');
    }
  }

  // Back hinge barrel along z = 6..7, x = 10..19, y = 7..9
  for (let x = 10; x <= 19; x++) {
    const isPin = x % 3 === 0;
    const h = isPin ? ironBright : ironDark;
    g.set(x, 7, 6, jitterHex(h, 8, hash3(x, 7, 6)), 'iron');
    g.set(x, 8, 6, jitterHex(h, 8, hash3(x, 8, 6)), 'iron');
    g.set(x, 8, 7, jitterHex(ironMid, 8, hash3(x, 8, 7)), 'iron');
    g.set(x, 9, 6, jitterHex(ironMid, 8, hash3(x, 9, 6)), 'iron');
  }

  // Open hinged lid angled backward (~110 deg open from closed) from hinge (z=6, y=9)
  // Lid plane rises up and slightly back toward z=1..6, y=9..20
  for (let ly = 0; ly <= 12; ly++) {
    const t = ly / 12;
    const y = Math.round(9 + ly * 0.92);
    const zBase = 6.2 - ly * 0.36;
    const z = Math.round(zBase);
    // Oval-ish lid width matching the box stadium shape
    const halfW = ly <= 3 ? 11.5 - (3 - ly) * 0.9 : ly >= 9 ? 11.5 - (ly - 9) * 1.45 : 11.8;
    for (let x = Math.round(bx - halfW); x <= Math.round(bx + halfW); x++) {
      if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) continue;
      const dx = Math.abs(x - bx);
      const isEdge = ly === 0 || ly === 12 || dx >= halfW - 1.3;
      const n = hash3(x, y, z);
      const hex = isEdge ? mixHex(ironMid, ironBright, 0.55) : mixHex(ironDark, ironMid, 0.25 + n * 0.45);
      g.set(x, y, z, jitterHex(hex, 10, n), 'iron');
      // Slightly cupped outer dome ridge
      if (!isEdge && z - 1 >= 0) {
        const domeHex = mixHex(ironDark, ironMid, 0.45 + n * 0.35);
        g.set(x, y, z - 1, jitterHex(domeHex, 9, n), 'iron');
      }
      // Subtle stamped lid border flange
      if (isEdge && z + 1 < dimZ && ly > 0 && ly < 12) {
        g.set(x, y, z + 1, jitterHex(ironBright, 7, n), 'iron');
      }
    }
  }

  // Nest of dry golden-brown char-tinder ('thatch') filling the left-center interior (y = 2..6)
  for (let y = 2; y <= 6; y++) {
    for (let z = 8; z <= 19; z++) {
      for (let x = 4; x <= 20; x++) {
        const d = stadiumDist(x, z);
        if (d > endR - 1.8) continue;
        // Fluffy irregular mound taller on the left side
        const dx = (x - 10.5) / 6.8;
        const dz = (z - 13.5) / 4.8;
        const mound = 5.9 - (dx * dx + dz * dz) * 2.2 + Math.sin(x * 1.4 + z * 0.9) * 0.75;
        if (y <= mound) {
          const n = hash3(x, y, z);
          const fiber = (Math.sin(x * 2.1 - z * 1.7 + y * 0.9) * 0.5 + 0.5) * 0.6 + n * 0.4;
          const hex = fiber < 0.45
            ? mixHex(tinderDark, tinderMid, fiber / 0.45)
            : mixHex(tinderMid, tinderLight, (fiber - 0.45) / 0.55);
          // Slight wispy voids on upper surface
          if (y >= 5 && n < 0.22) continue;
          g.set(x, y, z, jitterHex(hex, 14, n), 'thatch');
        }
      }
    }
  }
  // A few protruding straw strands rising off the tinder nest
  const wisps = [
    [[7, 5, 11], [6, 6, 10], [6, 7, 9]],
    [[11, 6, 15], [12, 7, 15], [13, 8, 14]],
    [[9, 6, 13], [8, 7, 13]],
  ];
  for (const w of wisps) {
    for (const [x, y, z] of w) {
      g.set(x, y, z, jitterHex(tinderLight, 12, hash3(x, y, z)), 'thatch');
    }
  }

  // Sharp flaked grey flint stone piece resting inside on right-front over tinder (y = 3..7)
  for (let y = 3; y <= 7; y++) {
    for (let z = 11; z <= 18; z++) {
      for (let x = 15; x <= 23; x++) {
        if (stadiumDist(x, z) > endR - 1.5 && y < 6) continue;
        // Faceted wedge shape tapering toward +X/+Z striker edge
        const nx = (x - 18.8) / 4.2;
        const nz = (z - 14.5) / 3.4;
        const ny = (y - 4.7) / 2.2;
        const facet = Math.abs(nx) * 0.88 + Math.abs(nz) * 0.72 + Math.abs(ny) * 0.82;
        if (facet <= 1.08 - (y === 7 ? 0.22 : 0)) {
          const n = hash3(x, y, z);
          const isChippedEdge = facet > 0.78 || y === 7;
          const hex = isChippedEdge
            ? mixHex(flintMid, flintEdge, 0.5 + n * 0.45)
            : mixHex(flintDark, flintMid, 0.3 + n * 0.5);
          g.set(x, y, z, jitterHex(hex, 10, n), 'stone');
        }
      }
    }
  }

  // C-looped forged iron fire-striker resting across the front-right rim edge (1 connected component!)
  // Spine bar along the front lip + curled C-hooks looping inward and over the corner
  const strikerPts = [
    // Heavy flat striking bar angled across +X/+Z rim at y = 8..9
    [16, 8, 19], [17, 8, 19], [18, 8, 19], [19, 8, 18], [20, 8, 18], [21, 8, 17], [22, 8, 16],
    [16, 9, 19], [17, 9, 19], [18, 9, 19], [19, 9, 18], [20, 9, 18], [21, 9, 17], [22, 9, 16],
    // Inner curled horn going back along rim
    [23, 9, 15], [24, 9, 14], [24, 9, 13], [24, 9, 12], [23, 9, 11], [22, 9, 10],
    [23, 10, 14], [23, 10, 13], [23, 10, 12], [22, 10, 11],
    // Opposite curled scroll tail rising slightly above front rim
    [15, 9, 19], [14, 9, 18], [13, 10, 18], [13, 10, 17], [14, 10, 16], [15, 10, 16],
    // Connecting saddle down onto the box rim and flint edge
    [19, 7, 18], [20, 7, 18], [21, 7, 17], [22, 8, 15], [23, 8, 14],
    [22, 8, 11], [21, 8, 10], [20, 8, 10],
  ];
  for (const [x, y, z] of strikerPts) {
    if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) continue;
    const n = hash3(x, y, z);
    const hex = y >= 10 ? ironBright : mixHex(ironDark, ironBright, 0.45 + n * 0.4);
    g.set(x, y, z, jitterHex(hex, 8, n), 'iron');
  }

  if (typeof g.pruneFloatingVoxels === "function") g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const dimX = Math.max(1, Math.ceil(src.dimX / 2));
  const dimY = Math.max(1, Math.ceil(src.dimY / 2));
  const dimZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dimX, dimY, dimZ, src.voxelSizeMeters * 2);

  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        let best = 0;
        let bestSlot = 0;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y * 2 + dy;
          if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z * 2 + dz;
            if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx;
              if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              const slot = v >>> 24;
              if (v && slot > 0 && (!best || slot > bestSlot)) {
                best = v;
                bestSlot = slot;
              }
            }
          }
        }
        if (best) {
          dst.set(x, y, z, best & 0xffffff, src.materialKeys[bestSlot - 1]);
        }
      }
    }
  }
  if (typeof dst.pruneFloatingVoxels === "function") dst.pruneFloatingVoxels();
  return dst;
}

function buildTinderbox(opts = {}) {
  const lodLevel = opts?.lodLevel ?? 0;
  let g = makeTinderboxGrid();
  if (lodLevel >= 1) g = downsample2x(g);
  const finishCtx = lodLevel >= 1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;
  return finish(ITEM_ID, g, finishCtx);
}

export const furnishingMeta = {
  id: ITEM_ID,
  standardId: STANDARD_ID,
  category: 'prop',
  subKind: 'camp_gear',
  displayNameZh: '打火石铁火镰盒',
  displayNameEn: 'Flint & Steel Tinderbox',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  dimensionsM: [0.1875, 0.13125, 0.15],
};

export const atomicSpec = {
  item: {
    mounts: ['table_top', 'floor_rest', 'pack_slot'],
    tags: ['common_everyday', 'camp_gear', 'tinderbox', 'flint_and_steel', 'firestarting'],
  },
};

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  return buildTinderbox(opts);
}

export function buildVisual(opts = {}) {
  return buildTinderbox(opts);
}

export function createInstance(opts = {}) {
  return {
    id: ITEM_ID,
    entry,
    visual: buildVisual(opts),
    furnishingMeta,
  };
}

export const entry = {
  id: ITEM_ID,
  category: 'prop',
  standardId: STANDARD_ID,
  subKind: 'camp_gear',
  displayNameZh: '打火石铁火镰盒',
  displayNameEn: 'Flint & Steel Tinderbox',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
