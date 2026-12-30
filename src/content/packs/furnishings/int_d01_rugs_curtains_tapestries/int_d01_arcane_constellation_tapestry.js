import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_arcane_constellation_tapestry';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '秘法星穹深蓝挂毯';
export const displayNameEn = 'Arcane Constellation Indigo Tapestry';

const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass', 'emissive_rune']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['study', 'library', 'apothecary']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'neutral_astral_monastic_order', 'universal', 'wall',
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
  const W = 46, H = 66, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 22.5, cy = 35.0, rodY = 61;

  // -Z wall-mount brass astrolabe brackets
  for (const bx of [10, 35]) {
    for (let y = 59; y <= 63; y++) {
      g.set(bx, y, 0, rgb(0x8e6c28, (y - 61) * 4, 2, -2), 'brass');
      g.set(bx, y, 1, rgb(0xb08a38, (y - 61) * 4, 2, -2), 'brass');
    }
    g.set(bx, rodY, 2, rgb(0xc8a044, 6, 4, 0), 'brass');
  }

  // Polished brass rod + star-disc finials
  for (let x = 4; x <= 41; x++) {
    for (let y = 60; y <= 62; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 60 || y === 62) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0xc8a042, ((x % 4) === 0 ? 10 : -4), 4, -2), 'brass');
      }
    }
  }
  for (const side of [-1, 1]) {
    const fx = side < 0 ? 3 : 42;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          g.set(fx + dx, rodY + dy, 3, rgb(0xe4c25e, 10, 8, 0), 'brass');
        }
      }
    }
  }

  // Hanging brass rings orthogonally 6-connected across z=2..4 from crossbar (y=60, z=3) into banner top (y=58)
  for (let x = 8; x <= 37; x += 4) {
    for (let z = 2; z <= 4; z++) {
      g.set(x, 59, z, rgb(0xd4ae4a, 8, 6, 0), 'brass');
      g.set(x, 58, z, rgb(0xb88c34, 4, 2, -2), 'brass');
    }
  }

  // Deep midnight-indigo silk banner with dark fabric border grounded at y=0
  for (let x = 7; x <= 38; x++) {
    const wave = Math.sin((x - 7) * 0.25) * 0.45;
    for (let y = 3; y <= 58; y++) {
      const zBack = clamp(2 + Math.round(wave + Math.sin(y * 0.14) * 0.22), 1, 3);
      const isBorder = x <= 9 || x >= 36 || y >= 55 || y <= 6;
      const weave = ((x + y) % 2 === 0) ? 6 : -6;
      for (let z = zBack; z <= zBack + 1; z++) {
        if (isBorder) {
          const isTrimDot = (x === 8 || x === 37 || y === 5 || y === 56) && ((x + y) % 4 === 0);
          g.set(x, y, z, isTrimDot ? rgb(0xd8b24c, 8, 6, -2) : rgb(0x161b34, weave, weave, weave + 8), isTrimDot ? 'brass' : 'fabric');
        } else {
          const nebula = Math.sin(x * 0.22) * Math.cos(y * 0.18) * 14;
          g.set(x, y, z, rgb(0x19234a, weave + nebula * 0.5, weave + nebula * 0.6, weave + nebula + 10), 'silk');
        }
      }
    }
    // Grounded indigo silk & brass star-drop fringe reaching y = 0
    for (let y = 0; y <= 2; y++) {
      const isBrass = (x % 4 === 0) && y === 0;
      g.set(x, y, 2, isBrass ? rgb(0xdca844, 10, 8, 0) : rgb(0x283666, 0, 4, 8), isBrass ? 'brass' : 'silk');
      g.set(x, y, 3, isBrass ? rgb(0xf0d068, 10, 8, 0) : rgb(0x34467c, 4, 6, 12), isBrass ? 'brass' : 'silk');
    }
  }

  // +1v proud embossed brass astrolabe armillary ring
  for (let y = 18; y <= 52; y++) {
    for (let x = 10; x <= 35; x++) {
      const r = Math.hypot(x - cx, y - cy);
      if (Math.abs(r - 12.2) <= 0.85 || Math.abs(r - 7.8) <= 0.65) {
        g.set(x, y, 4, rgb(0xd8b24e, 8, 6, -2), 'brass');
      }
    }
  }

  // Emissive arcane constellation star nodes & rune arcs
  const stars = [
    [22, 35], [16, 42], [29, 43], [14, 31], [31, 30], [18, 25], [27, 24],
    [22, 48], [22, 18], [13, 47], [32, 47], [13, 18], [32, 18],
  ];
  for (const [sx, sy] of stars) {
    g.set(sx, sy, 4, rgb(0x96e4ff, 14, 14, 18), 'emissive_rune');
    g.set(sx, sy, 5, rgb(0xc8f4ff, 18, 18, 22), 'emissive_rune');
  }
  // Thin emissive constellation connecting lines between core stars
  const pairs = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 7], [2, 7], [5, 6], [5, 8], [6, 8]];
  for (const [a, b] of pairs) {
    const [x0, y0] = stars[a];
    const [x1, y1] = stars[b];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x0 + ((x1 - x0) * i) / steps);
      const py = Math.round(y0 + ((y1 - y0) * i) / steps);
      g.set(px, py, 4, rgb(0x74c8f2, 8, 10, 14), 'emissive_rune');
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
  const prioMap = { silk: 1, fabric: 2, brass: 3, emissive_rune: 4 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'silk';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'silk';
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
