import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_ironthorn_wolf_banner_tapestry';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铁棘霜狼战旗挂毯';
export const displayNameEn = 'Ironthorn Frostwolf Banner Tapestry';

const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'iron', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['lodge', 'barracks', 'guild_hall']),
  cultures: Object.freeze(['frosthold']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'marches_ironthorn', 'wall',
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
  const W = 44, H = 66, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 21.5, cy = 35.0, rodY = 61;

  // -Z wall-mount timber brackets
  for (const bx of [9, 34]) {
    for (let y = 59; y <= 63; y++) {
      g.set(bx, y, 0, rgb(0x3f2d22, (y - 61) * 5, 0, -2), 'timber');
      g.set(bx, y, 1, rgb(0x523b2c, (y - 61) * 6, 2, -2), 'timber');
    }
    g.set(bx, rodY, 2, rgb(0x644838, 8, 4, 0), 'timber');
  }

  // Iron spear-tip crossbar
  for (let x = 4; x <= 39; x++) {
    for (let y = 60; y <= 62; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 60 || y === 62) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0x545c64, ((x % 4 === 0) ? 10 : -4) + (y - 61) * 6, 4, 6), 'iron');
      }
    }
  }

  // Spear-tip iron finials + hanging wolf fur pelage tufts at both ends
  for (const side of [-1, 1]) {
    const startX = side < 0 ? 3 : 40;
    for (let i = 0; i <= 3; i++) {
      const fx = startX + side * i;
      const spanY = i === 0 ? 2 : (i === 1 ? 1 : (i === 2 ? 1 : 0));
      for (let dy = -spanY; dy <= spanY; dy++) {
        g.set(fx, rodY + dy, 3, rgb(0x7c848e, i * 8, i * 8, i * 10), 'iron');
      }
    }
    const tx = side < 0 ? 5 : 38;
    for (let y = 51; y <= 59; y++) {
      const f = ((y * 5) % 3 - 1) * 10;
      g.set(tx, y, 4, rgb(0xb8bcc2, f, f, f + 4), 'fur');
      if (y <= 55 && y >= 52) g.set(tx + side, y, 4, rgb(0x8e9298, f - 6, f - 6, f - 2), 'fur');
    }
  }

  // Hanging iron rings along top edge
  for (let x = 7; x <= 36; x += 4) {
    for (let y = 58; y <= 60; y++) {
      g.set(x, y, 4, rgb(0x6e7680, (y - 58) * 8, 6, 8), 'iron');
      g.set(x + 1, y, 3, rgb(0x4c545c, 0, 0, 2), 'iron');
    }
  }

  // Jagged 3-point frost-grey & pine-dark pennant tail touching y = 0
  for (let x = 6; x <= 37; x++) {
    const distX = Math.abs(x - cx);
    let bottomY = 12;
    if (distX <= 4) bottomY = Math.max(0, Math.round((distX - 0.5) * 1.4)); // center point down to y=0
    else if (distX >= 10) bottomY = Math.round(Math.max(2, (15.5 - distX) * 1.4)); // side points down to y=2
    else bottomY = Math.round(8 + (10 - Math.abs(distX - 7)) * 0.8);
    const wave = Math.sin((x - 6) * 0.27) * 0.55;
    for (let y = bottomY; y <= 58; y++) {
      const zBack = clamp(2 + Math.round(wave + Math.sin(y * 0.15) * 0.3), 1, 3);
      const isBorder = (x <= 8 || x >= 35 || y >= 55 || y <= bottomY + 1);
      const weave = ((x + y) % 2 === 0) ? 7 : -7;
      for (let z = zBack; z <= zBack + 1; z++) {
        if (isBorder) {
          g.set(x, y, z, rgb(0x9ea8b2, weave + 4, weave + 6, weave + 8), 'fur');
        } else {
          const frost = Math.sin(y * 0.35) * 8;
          g.set(x, y, z, rgb(0x283834, weave + frost * 0.4, weave + frost * 0.7, weave + frost), 'fabric');
        }
      }
      // Studded iron boss accents along raised border
      if ((x === 7 || x === 36) && y % 8 === 0 && y >= 16 && y <= 52) {
        g.set(x, y, zBack + 2, rgb(0x8c949e, 14, 14, 18), 'iron');
      }
    }
  }

  // +1v proud embossed snarling Frost-Wolf profile in silver-white fur
  const wolfMask = (dx, dy) => {
    // Stylized wolf head silhouette centered at (0, 0)
    if (Math.hypot(dx * 0.9, dy * 1.0) <= 7.2) return true; // cranium & ruff
    if (dy >= 4 && dy <= 11 && Math.abs(dx - 3.5) <= 2.2 - (dy - 4) * 0.22) return true; // far ear
    if (dy >= 4 && dy <= 12 && Math.abs(dx + 3.0) <= 2.4 - (dy - 4) * 0.22) return true; // near ear
    if (dx >= 4 && dx <= 11 && dy >= -2 && dy <= 3 - (dx - 4) * 0.28) return true; // upper snout
    if (dx >= 4 && dx <= 10 && dy >= -5 && dy <= -2.5) return true; // lower snarling jaw
    if (dy <= -6 && dy >= -11 && Math.abs(dx) <= 6.5 - (-dy - 6) * 0.7) return true; // chest fur beard
    return false;
  };
  for (let dy = -12; dy <= 13; dy++) {
    for (let dx = -9; dx <= 12; dx++) {
      if (!wolfMask(dx, dy)) continue;
      const px = Math.round(cx + dx);
      const py = Math.round(cy + dy);
      if (px < 9 || px > 34 || py < 16 || py > 52) continue;
      const isEye = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 3;
      const shade = dy * 1.2 + dx * 0.8 + ((dx + dy) % 2 === 0 ? 8 : -6);
      if (isEye) {
        g.set(px, py, 5, rgb(0x88d4f0, 12, 18, 22), 'iron');
      } else {
        g.set(px, py, 4, rgb(0xd8dfe6, shade, shade, shade + 4), 'fur');
        if (Math.abs(dx) <= 5 && dy >= -3 && dy <= 5) {
          g.set(px, py, 5, rgb(0xe8eef4, shade + 6, shade + 6, shade + 8), 'fur');
        }
      }
    }
  }

  // Angular runic border chevron lines beneath wolf emblem
  for (let dx = -6; dx <= 6; dx++) {
    const px = Math.round(cx + dx);
    const py = 18 + Math.round(Math.abs(dx) * 0.5);
    g.set(px, py, 4, rgb(0xc8d2dc, 8, 10, 12), 'iron');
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
  const prioMap = { fabric: 1, fur: 2, timber: 3, iron: 4 };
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
