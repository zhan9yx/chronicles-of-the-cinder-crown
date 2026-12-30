import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_morningstar_sun_tapestry_l';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '晨星旭日纹大型挂毯';
export const displayNameEn = 'Morningstar Sunburst Grand Tapestry';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['manor_hall', 'guild_hall', 'chapel']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'kingdom_morningstar', 'wall',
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
  const W = 50, H = 70, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 24.5, cy = 38.0, rodY = 65;

  // -Z wall-mount timber brackets
  for (const bx of [10, 39]) {
    for (let y = 63; y <= 67; y++) {
      g.set(bx, y, 0, rgb(0x4a3121, (y - 65) * 5, 2, -2), 'timber');
      g.set(bx, y, 1, rgb(0x5e3f2a, (y - 65) * 5, 2, -2), 'timber');
    }
    g.set(bx, rodY, 2, rgb(0x704c34, 8, 4, 0), 'timber');
  }

  // Timber hanging crossbar + brass crown finials
  for (let x = 3; x <= 46; x++) {
    for (let y = 64; y <= 66; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 64 || y === 66) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0x5c3c26, ((x % 3) - 1) * 6, 0, -2), 'timber');
      }
    }
  }
  for (const side of [-1, 1]) {
    const startX = side < 0 ? 2 : 47;
    for (let i = 0; i <= 2; i++) {
      const fx = startX + side * i;
      const r = i === 0 ? 2 : (i === 1 ? 2 : 1);
      for (let dy = -r; dy <= r; dy++) {
        g.set(fx, rodY + dy, 3, rgb(0xd8ae48, 12 - i * 4, 8, -4), 'brass');
        if (Math.abs(dy) <= 1) g.set(fx, rodY + dy, 4, rgb(0xe8c460, 10, 8, -2), 'brass');
      }
    }
  }

  // Hanging brass rings
  for (let x = 8; x <= 41; x += 4) {
    g.set(x, 62, 4, rgb(0xd4a840, 10, 6, 0), 'brass');
    g.set(x, 63, 4, rgb(0xe4bc56, 8, 6, 0), 'brass');
    g.set(x + 1, 63, 3, rgb(0xb0842c, 0, 0, -2), 'brass');
  }

  // Grand royal crimson & gold-silk tapestry body with bottom fringe grounded at y=0
  for (let x = 6; x <= 43; x++) {
    const wave = Math.sin((x - 6) * 0.25) * 0.55;
    for (let y = 4; y <= 62; y++) {
      const zBack = clamp(2 + Math.round(wave + Math.sin(y * 0.14) * 0.28), 1, 3);
      const isOuterBorder = x <= 8 || x >= 41 || y >= 59 || y <= 7;
      const isGoldFiligree = x === 9 || x === 40 || y === 58 || y === 8;
      const weave = ((x + y) % 2 === 0) ? 7 : -7;

      for (let z = zBack; z <= zBack + 1; z++) {
        if (isOuterBorder) {
          g.set(x, y, z, rgb(0x1f3154, weave, weave, weave + 8), 'fabric');
        } else if (isGoldFiligree) {
          g.set(x, y, z, rgb(0xdca83c, weave + 8, weave + 6, -4), 'silk');
        } else {
          g.set(x, y, z, rgb(0x881f28, weave, weave * 0.4, weave * 0.5), 'fabric');
        }
      }
      // Corner brass bosses
      if ((x === 7 || x === 42) && (y === 6 || y === 60)) {
        g.set(x, y, zBack + 2, rgb(0xe6be54, 14, 10, 0), 'brass');
      }
    }

    // Continuous brass & silk bullion bottom fringe reaching y = 0
    for (let y = 0; y <= 3; y++) {
      const isBrass = (x % 3 === 0) && y <= 2;
      const c = isBrass ? rgb(0xd8aa42, (y === 0 ? 12 : 4), 6, -4) : rgb(0xf0cc6a, ((x % 2) * 8 - 4), 4, -4);
      g.set(x, y, 2, c, isBrass ? 'brass' : 'silk');
      g.set(x, y, 3, rgb(c, 6, 4, 0), isBrass ? 'brass' : 'silk');
    }
  }

  // +1v/+2v proud embossed Morningstar sunburst emblem
  for (let y = 16; y <= 56; y++) {
    for (let x = 10; x <= 39; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      // 12-point alternating long/short sunburst rays
      const rayMod = Math.abs(Math.sin(angle * 6));
      const maxRay = ((Math.round((angle + Math.PI) / (Math.PI / 6)) % 2) === 0) ? 16.5 : 11.5;

      if (dist <= 5.5) {
        g.set(x, y, 4, rgb(0xf2c95a, 10, 8, -4), 'silk');
        g.set(x, y, 5, rgb(0xfce082, 12, 10, 0), dist <= 3.0 ? 'brass' : 'silk');
      } else if (dist <= 7.2) {
        g.set(x, y, 4, rgb(0xc89632, 8, 6, -4), 'brass');
      } else if (dist <= maxRay && rayMod > 0.72) {
        const tipFade = clamp((maxRay - dist) * 2.5, -10, 12);
        g.set(x, y, 4, rgb(0xeab848, tipFade, tipFade * 0.8, -6), 'silk');
        if (dist <= maxRay - 3.5) {
          g.set(x, y, 5, rgb(0xf6d068, tipFade, tipFade * 0.8, -2), 'brass');
        }
      }
    }
  }

  // Embossed lower dawn arc scroll
  for (let dx = -12; dx <= 12; dx++) {
    const px = Math.round(cx + dx);
    const py = Math.round(14 + Math.cos(dx * 0.14) * 2.5);
    g.set(px, py, 4, rgb(0xe8c05a, 8, 6, -2), 'silk');
    g.set(px, py + 1, 4, rgb(0xd0a23c, 6, 4, -4), 'brass');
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
  const prioMap = { fabric: 1, silk: 2, timber: 3, brass: 4 };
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
