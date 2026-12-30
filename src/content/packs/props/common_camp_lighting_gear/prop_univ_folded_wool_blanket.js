import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_folded_wool_blanket';
export const VOXEL_SIZE = 0.008;

const CANONICAL_MATERIAL_KEYS = ['fabric'];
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
  const g = clampByte(((hex >>> 8) & 0xff) + Math.round(d * 0.96));
  const b = clampByte((hex & 0xff) + Math.round(d * 0.94));
  return (r << 16) | (g << 8) | b;
}

function makeFoldedBlanketGrid() {
  // ~0.432m x 0.128m x 0.32m (54 x 16 x 40)
  const dimX = 54;
  const dimY = 16;
  const dimZ = 40;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woolShadow = 0x45494e;
  const woolDark = 0x62676e;
  const woolMid = 0x848990;
  const woolLight = 0xa7abb0;
  const stitchTone = 0xc5bfb1;
  const stripeTone = 0x4d5966;

  function woolColor(x, y, z, layerIdx) {
    const n = hash3(x, y, z);
    const weave = ((x + z) % 2 === 0 ? 0.12 : -0.06) + Math.sin(x * 0.42 + z * 0.35) * 0.08;
    const t = Math.max(0, Math.min(1, 0.48 + weave + (n - 0.5) * 0.32 + layerIdx * 0.06));
    let hex = t < 0.42 ? mixHex(woolDark, woolMid, t / 0.42) : mixHex(woolMid, woolLight, (t - 0.42) / 0.58);
    // Subtle woven slate stripe along the blanket borders
    if ((z >= 5 && z <= 6) || (z >= 33 && z <= 34)) {
      hex = mixHex(hex, stripeTone, 0.65);
    }
    return jitterHex(hex, 10, n);
  }

  // Tri-folded blanket layers: solid 2-voxel-thick cloth sheets with crisp 3-voxel air-gap creases
  // Layer 0 (bottom): y = 0..1, x = 4..48, z = 2..37
  // Layer 1 (middle): y = 5..6, x = 5..49, z = 2..37
  // Layer 2 (top):    y = 10..11, x = 4..46, z = 2..37
  const layers = [
    { y0: 0, y1: 1, x0: 4, x1: 48, z0: 2, z1: 37 },
    { y0: 5, y1: 6, x0: 5, x1: 49, z0: 2, z1: 37 },
    { y0: 10, y1: 11, x0: 4, x1: 46, z0: 2, z1: 37 },
  ];

  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let z = L.z0; z <= L.z1; z++) {
        for (let x = L.x0; x <= L.x1; x++) {
          // Slight soft pillowing / rounded corners in XZ
          const cornerX = Math.max(0, Math.abs(x - (L.x0 + L.x1) / 2) - ((L.x1 - L.x0) / 2 - 2.2));
          const cornerZ = Math.max(0, Math.abs(z - (L.z0 + L.z1) / 2) - ((L.z1 - L.z0) / 2 - 2.2));
          if (cornerX > 0 && cornerZ > 0 && Math.hypot(cornerX, cornerZ) > 2.4) continue;

          // Subtle top-surface drape undulation (gentle extra fold tuft on top layer)
          let hex = woolColor(x, y, z, li);
          // Contrast blanket-stitch edging around the outer edges of the folded stack
          const isStitchEdge = (z === L.z0 || z === L.z1) && (x % 3 === 0) && (y === L.y0 || y === L.y1);
          if (isStitchEdge) hex = jitterHex(stitchTone, 8, hash3(x, y, z));
          // Darken inner air-gap underside
          if (li > 0 && y === L.y0) hex = mixHex(hex, woolShadow, 0.45);

          g.set(x, y, z, hex, 'fabric');
        }
      }
    }
  }

  // Right U-fold rounded bend connecting Layer 0 (y=0..1) and Layer 1 (y=5..6) at x = 46..52
  for (let z = 3; z <= 36; z++) {
    for (let y = 0; y <= 6; y++) {
      const cy = 3.0;
      const t = (y - cy) / 3.2;
      const xOut = Math.round(47.8 + Math.sqrt(Math.max(0, 1 - t * t)) * 4.0);
      const xStart = (y <= 1 || y >= 5) ? 46 : Math.max(46, xOut - 1);
      for (let x = xStart; x <= xOut; x++) {
        if (x < 0 || x >= dimX) continue;
        const hex = woolColor(x, y, z, 0.5);
        g.set(x, y, z, hex, 'fabric');
      }
    }
  }

  // Left U-fold rounded bend connecting Layer 1 (y=5..6) and Layer 2 (y=10..11) at x = 1..6
  for (let z = 3; z <= 36; z++) {
    for (let y = 5; y <= 11; y++) {
      const cy = 8.0;
      const t = (y - cy) / 3.2;
      const xOut = Math.round(5.4 - Math.sqrt(Math.max(0, 1 - t * t)) * 3.8);
      const xEnd = (y <= 6 || y >= 10) ? 6 : Math.min(6, xOut + 1);
      for (let x = xOut; x <= xEnd; x++) {
        if (x < 0 || x >= dimX) continue;
        const hex = woolColor(x, y, z, 1.5);
        g.set(x, y, z, hex, 'fabric');
      }
    }
  }

  // Short fringed end border hanging off the top layer right edge (x = 46..49, y = 10..11)
  for (let z = 4; z <= 35; z += 2) {
    const fLen = 2 + (hash3(z, 10, 1) > 0.55 ? 1 : 0);
    for (let i = 1; i <= fLen; i++) {
      const x = 46 + i;
      if (x >= dimX) continue;
      const y = i >= 2 ? 10 : 11;
      g.set(x, y, z, jitterHex(stitchTone, 12, hash3(x, y, z)), 'fabric');
    }
  }

  // Also a subtle lower fringe peek along x = 4..46, z = 0..1 on the bottom layer
  for (let x = 6; x <= 44; x += 2) {
    g.set(x, 0, 1, jitterHex(stitchTone, 10, hash3(x, 0, 1)), 'fabric');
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

function buildFoldedBlanket(opts = {}) {
  const lodLevel = opts?.lodLevel ?? 0;
  let g = makeFoldedBlanketGrid();
  if (lodLevel >= 1) g = downsample2x(g);
  const finishCtx = lodLevel >= 1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;
  return finish(ITEM_ID, g, finishCtx);
}

export const furnishingMeta = {
  id: ITEM_ID,
  standardId: STANDARD_ID,
  category: 'prop',
  subKind: 'camp_gear',
  displayNameZh: '折叠素灰毛毯',
  displayNameEn: 'Folded Grey Wool Blanket',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  dimensionsM: [0.432, 0.128, 0.32],
};

export const atomicSpec = {
  item: {
    mounts: ['floor_rest', 'bed_top', 'shelf_top'],
    tags: ['common_everyday', 'camp_gear', 'blanket', 'folded', 'bedding'],
  },
};

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  return buildFoldedBlanket(opts);
}

export function buildVisual(opts = {}) {
  return buildFoldedBlanket(opts);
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
  displayNameZh: '折叠素灰毛毯',
  displayNameEn: 'Folded Grey Wool Blanket',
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
