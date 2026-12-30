import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_emerald_worldtree_tapestry';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠世界树丝织挂毯';
export const displayNameEn = 'Emerald Worldtree Silk Tapestry';

const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['sanctuary', 'library', 'parlor']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'concord_emerald_bough', 'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function buildGrid() {
  const W = 46, H = 68, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 22.5, rodY = 63;

  // -Z wall-mount living-bough timber brackets
  for (const bx of [10, 35]) {
    for (let y = 61; y <= 65; y++) {
      g.set(bx, y, 0, rgb(0x3e2d1e, (y - 63) * 4, 2, -2), 'timber');
      g.set(bx, y, 1, rgb(0x543c28, (y - 63) * 4, 2, -2), 'timber');
    }
    g.set(bx, rodY, 2, rgb(0x684b32, 6, 4, 0), 'timber');
  }

  // Gently arched timber crossbar with carved leaf finials
  for (let x = 4; x <= 41; x++) {
    for (let y = 62; y <= 64; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 62 || y === 64) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0x5a4029, ((x % 4) - 1.5) * 4, 2, -2), 'timber');
      }
    }
  }
  for (const side of [-1, 1]) {
    const startX = side < 0 ? 3 : 42;
    for (let i = 0; i <= 1; i++) {
      const fx = startX + side * i;
      for (let dy = -2 + i; dy <= 2 - i; dy++) {
        g.set(fx, rodY + dy, 3, rgb(0x6c4c32, 6, 4, 0), 'timber');
        g.set(fx, rodY + dy, 4, rgb(0x4c8a56, 8, 12, 4), 'silk');
      }
    }
  }

  // Hanging woven timber/silk loops orthogonally 6-connected across z=2..4 from crossbar (y=62, z=3) into banner top (y=60)
  for (let x = 8; x <= 37; x += 4) {
    for (let z = 2; z <= 4; z++) {
      g.set(x, 61, z, rgb(0x7c5a38, 6, 4, 0), 'timber');
      g.set(x, 60, z, rgb(0x9ac884, 8, 10, 4), 'silk');
    }
  }

  // Deep forest-green fabric tapestry with pale-sage silk borders grounded at y=0
  for (let x = 7; x <= 38; x++) {
    const wave = Math.sin((x - 7) * 0.25) * 0.5;
    for (let y = 3; y <= 60; y++) {
      const zBack = clamp(2 + Math.round(wave + Math.sin(y * 0.14) * 0.25), 1, 3);
      const isBorder = x <= 9 || x >= 36 || y >= 57 || y <= 6;
      const isVine = (x === 8 || x === 37) && ((y % 4) < 2);
      const weave = ((x + y) % 2 === 0) ? 7 : -7;
      for (let z = zBack; z <= zBack + 1; z++) {
        if (isBorder) {
          g.set(x, y, z, isVine ? rgb(0xa8d48c, 8, 10, 4) : rgb(0x284e38, weave, weave + 6, weave), isVine ? 'silk' : 'fabric');
        } else {
          const glow = Math.round(Math.max(0, 1 - Math.hypot(x - cx, y - 34) / 22) * 14);
          g.set(x, y, z, rgb(0x163226, weave + glow * 0.3, weave + glow, weave + glow * 0.5), 'fabric');
        }
      }
    }
    // Grounded silk fringe reaching y = 0
    for (let y = 0; y <= 2; y++) {
      const shade = ((x % 2 === 0) ? 8 : -6) + y * 4;
      g.set(x, y, 2, rgb(0x88b472, shade, shade, shade * 0.5), 'silk');
      g.set(x, y, 3, rgb(0xa4d08c, shade, shade + 4, shade * 0.5), 'silk');
    }
  }

  // +1v/+2v proud embossed Worldtree trunk, spreading roots & emerald silk canopy
  for (let y = 10; y <= 38; y++) {
    const trunkHalf = y < 18 ? 2 + (18 - y) * 0.45 : (y < 30 ? 2.0 : 1.5);
    for (let x = Math.round(cx - trunkHalf); x <= Math.round(cx + trunkHalf); x++) {
      const shade = (Math.abs(x - cx) < 1) ? 10 : -4;
      g.set(x, y, 4, rgb(0x7c5834, shade, shade * 0.7, shade * 0.4), 'timber');
      if (Math.abs(x - cx) <= 1.2 && y >= 15 && y <= 32) {
        g.set(x, y, 5, rgb(0x986f44, shade + 4, 4, 0), 'timber');
      }
    }
  }
  // Curling roots
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 10; s++) {
      const rx = Math.round(cx + side * (2 + s * 0.9));
      const ry = Math.round(13 - s * 0.5 + Math.sin(s * 0.7) * 1.1);
      if (rx >= 10 && rx <= 35 && ry >= 7 && ry <= 16) {
        g.set(rx, ry, 4, rgb(0x86623a, 6, 4, 0), 'timber');
      }
    }
  }
  // Lush layered emerald & golden-green silk canopy
  const clusters = [
    [0, 42, 9.5, 7.0, 0x3b8a50],
    [-6.5, 38, 6.2, 5.2, 0x2e7644],
    [6.5, 38, 6.2, 5.2, 0x2e7644],
    [0, 47, 6.5, 4.8, 0x56aa62],
    [-4.5, 43, 4.5, 3.8, 0x6ac06c],
    [4.5, 43, 4.5, 3.8, 0x6ac06c],
  ];
  for (const [ox, oy, rx, ry, col] of clusters) {
    for (let y = Math.floor(oy - ry); y <= Math.ceil(oy + ry); y++) {
      for (let x = Math.floor(cx + ox - rx); x <= Math.ceil(cx + ox + rx); x++) {
        const d = Math.hypot((x - (cx + ox)) / rx, (y - oy) / ry);
        if (d > 1.0 || x < 10 || x > 35 || y < 28 || y > 55) continue;
        const leaf = ((x * 3 + y * 5) % 3 - 1) * 10;
        const isBlossom = ((x * 7 + y * 13) % 19 === 0);
        const c = isBlossom ? rgb(0xeadc88, 10, 8, 0) : rgb(col, leaf, leaf + 6, leaf * 0.5);
        g.set(x, y, 4, c, 'silk');
        if (d <= 0.68) g.set(x, y, 5, rgb(c, 8, 10, 4), 'silk');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  const prioMap = { fabric: 1, silk: 2, timber: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'fabric';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'fabric';
          dst.set(x, y, z, best & 0xffffff, mk);
        }
      }
    }
  }
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
