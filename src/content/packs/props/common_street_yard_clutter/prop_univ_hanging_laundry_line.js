import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_hanging_laundry_line';
export const VOXEL_SIZE = 0.02;

function hash3(x, y, z, seed = 613) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.78)));
  return (r << 16) | (g << 8) | b;
}

function box(g, x0, y0, z0, x1, y1, z1, hex, mat, seed = 17, amp = 14) {
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        const d = Math.round((hash3(x, y, z, seed) - 0.5) * amp);
        g.set(x, y, z, jitterHex(hex, d), mat);
      }
    }
  }
}

function line3(g, x0, y0, z0, x1, y1, z1, hex, mat, thick = 0, seed = 31) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    box(g, cx - thick, cy - thick, cz - thick, cx + thick, cy + thick, cz + thick, hex, mat, seed, 12);
  }
}

function buildLaundryLineGrid() {
  const dimX = 112;
  const dimY = 86;
  const dimZ = 30;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodMain = 0x7c5737;
  const woodDark = 0x5c3e25;
  const woodPeg = 0xa77f56;
  const ropeCol = 0xc3ad84;
  const ropeDark = 0x9b855e;

  const linenCream = 0xd9d0be;
  const linenOat = 0xc9beaa;
  const towelRust = 0x9f5947;
  const towelStripe = 0xdfd3bf;
  const apronBlue = 0x5f7489;
  const apronTrim = 0x4b5e71;
  const scarfWarm = 0xd4c4a2;

  const cz = 14;
  const poles = [10, 101];

  // 1. Twin forked rustic timber clothes-prop poles on cross-foot bases
  for (const px of poles) {
    // Angled cross-foot skids grounded at y = 0
    box(g, px - 1, 0, cz - 11, px + 1, 2, cz + 11, woodDark, 'timber', 11, 14);
    box(g, px - 6, 0, cz - 1, px + 6, 2, cz + 1, woodDark, 'timber', 13, 14);
    // Diagonal brace struts locking feet to upright shaft
    line3(g, px, 2, cz - 9, px, 14, cz, woodMain, 'timber', 1, 17);
    line3(g, px, 2, cz + 9, px, 14, cz, woodMain, 'timber', 1, 19);
    line3(g, px + (px < 50 ? 5 : -5), 2, cz, px, 11, cz, woodMain, 'timber', 0, 23);

    // Main upright rustic pole shaft (slight natural taper/bow)
    for (let y = 1; y <= 76; y++) {
      const bow = Math.round(Math.sin(y * 0.08) * 0.4);
      const r = y < 22 ? 1 : 1;
      const col = (y % 9 === 0) ? woodDark : woodMain;
      box(g, px - r + bow, y, cz - 1, px + r + bow, y, cz + 1, col, 'timber', 29, 14);
    }
    // Forked Y-crutch at top
    line3(g, px, 74, cz, px, 83, cz - 5, woodMain, 'timber', 1, 37);
    line3(g, px, 74, cz, px, 83, cz + 5, woodMain, 'timber', 1, 41);
    // Cross-notch saddle for clothesline
    box(g, px - 1, 77, cz - 2, px + 1, 79, cz + 2, woodDark, 'timber', 43, 12);
  }

  // 2. Taut sagging catenary hemp clothesline cord (6-connected!)
  const cordY = (x) => {
    const u = (x - 55.5) / 45.5;
    return Math.round(70 + u * u * 8.5);
  };
  let prevY = cordY(poles[0]);
  for (let x = poles[0]; x <= poles[1]; x++) {
    const y = cordY(x);
    const col = (x % 3 === 0) ? ropeDark : ropeCol;
    // Wrap loop around poles and keep continuous vertical step between adjacent x
    const yMin = Math.min(prevY, y);
    const yMax = Math.max(prevY, y);
    for (let yy = yMin; yy <= yMax; yy++) {
      g.set(x, yy, cz, jitterHex(col, Math.round((hash3(x, yy, cz, 47) - 0.5) * 10)), 'fabric');
      g.set(x, yy, cz + 1, jitterHex(ropeDark, Math.round((hash3(x, yy, cz + 1, 53) - 0.5) * 10)), 'fabric');
    }
    prevY = y;
  }

  // Helper for wooden clothespins anchoring fabric to line
  const placePeg = (x, y) => {
    box(g, x, y - 1, cz - 1, x, y + 3, cz + 2, woodPeg, 'timber', 59, 10);
  };

  // Helper for draped pleated fabric panel hanging directly from cordY(x)
  const drapeCloth = (x0, x1, lengthFn, colFn, seedBase) => {
    for (let x = x0; x <= x1; x++) {
      const topY = cordY(x);
      const len = Math.round(lengthFn(x));
      const u = (x - x0) / Math.max(1, x1 - x0);
      for (let dy = 0; dy <= len; dy++) {
        const y = topY - dy;
        if (y < 4) continue;
        const t = dy / Math.max(1, len);
        // Natural hanging pleat wave growing toward hem
        const pleat = Math.sin(u * Math.PI * 3.5 + t * 0.7) * (0.6 + t * 1.4);
        const breeze = t * t * 1.8;
        const pz = Math.round(cz + pleat + breeze);
        const col = colFn(x, dy, len, u, t);
        const d = Math.round((hash3(x, y, pz, seedBase) - 0.5) * 12);
        g.set(x, y, pz, jitterHex(col, d), 'fabric');
        // Double thickness at top fold & slight pleat depth
        if (dy <= 2 || Math.abs(Math.sin(u * Math.PI * 3.5)) > 0.75) {
          g.set(x, y, pz + 1, jitterHex(col, d - 8), 'fabric');
        }
      }
    }
  };

  // 3a. Left: oatmeal linen tunic shirt with short draped sleeves
  drapeCloth(
    18,
    36,
    (x) => {
      const dMid = Math.abs(x - 27);
      if (dMid >= 6) return 15 + Math.sin(x * 0.6) * 1.0; // sleeves
      return 34 + Math.sin(x * 0.5) * 1.2;
    },
    (x, dy, len) => (dy >= len - 2 ? linenOat : linenCream),
    61
  );
  placePeg(22, cordY(22));
  placePeg(32, cordY(32));

  // 3b. Mid-left: faded terracotta kitchen towel with woven cream border stripe
  drapeCloth(
    42,
    55,
    (x) => 28 + Math.sin(x * 0.7) * 0.8,
    (x, dy, len) => (dy >= len - 5 && dy <= len - 3 ? towelStripe : towelRust),
    67
  );
  placePeg(44, cordY(44));
  placePeg(53, cordY(53));

  // 3c. Mid-right: muted slate-blue work apron with waist hem & front pocket
  drapeCloth(
    61,
    77,
    (x) => {
      const edge = Math.abs(x - 69);
      return edge >= 7 ? 30 : 38 + Math.sin(x * 0.4) * 1.1;
    },
    (x, dy, len) => {
      if (dy >= 14 && dy <= 22 && x >= 66 && x <= 72) return apronTrim;
      return dy >= len - 2 ? apronTrim : apronBlue;
    },
    73
  );
  placePeg(64, cordY(64));
  placePeg(74, cordY(74));

  // 3d. Right: warm cream woven scarf/kerchief
  drapeCloth(
    83,
    93,
    (x) => 21 + Math.sin((x - 83) * 0.6) * 2.5,
    (x, dy, len) => (dy >= len - 2 ? ropeDark : scarfWarm),
    79
  );
  placePeg(85, cordY(85));
  placePeg(91, cordY(91));

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'yard_clutter',
  mountType: 'ground',
  surfaceTags: ['yard', 'exterior', 'village', 'laundry'],
  voxelSizeMeters: VOXEL_SIZE,
  interactionSockets: [
    {
      id: 'hang_front',
      action: 'use',
      approachLocal: [0, 0, 0.78],
      contactLocal: [0, 1.38, 0.05],
      exitLocal: [0, 0, 0.85],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'yard_clutter', 'laundry_line', 'timber', 'fabric', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildLaundryLineGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta };
}

export const buildVisual = build;

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'prop',
  standardId: 'prop.yard',
  name: '双杆晾晒粗麻绳',
  nameEn: 'Hanging Laundry Line',
  voxelSizeMeters: VOXEL_SIZE,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
