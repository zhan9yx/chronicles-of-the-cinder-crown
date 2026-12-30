import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_greyharbor_kraken_tapestry';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港航海巨兽挂毯';
export const displayNameEn = 'Greyharbor Nautical Kraken Tapestry';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass', 'timber']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['harbor_inn', 'guild_hall', 'captain_cabin']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'kingdom_greyharbor_south', 'wall',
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
  const W = 46, H = 64, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 22.5, rodY = 59;

  // -Z wall-mount timber brackets
  for (const bx of [10, 35]) {
    for (let y = 57; y <= 61; y++) {
      g.set(bx, y, 0, rgb(0x3a2a1e, (y - 59) * 5, 0, -2), 'timber');
      g.set(bx, y, 1, rgb(0x4c3626, (y - 59) * 5, 2, -2), 'timber');
    }
    g.set(bx, rodY, 2, rgb(0x5e4430, 8, 4, 0), 'timber');
  }

  // Driftwood-toned ship spar crossbar + brass capstan finials
  for (let x = 3; x <= 42; x++) {
    for (let y = 58; y <= 60; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 58 || y === 60) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0x523b2a, ((x * 5) % 3 - 1) * 6, 0, -2), 'timber');
      }
    }
  }
  for (const side of [-1, 1]) {
    const startX = side < 0 ? 2 : 43;
    for (let i = 0; i <= 1; i++) {
      const fx = startX + side * i;
      for (let dy = -2 + i; dy <= 2 - i; dy++) {
        g.set(fx, rodY + dy, 3, rgb(0xc89a3d, 10, 6, -4), 'brass');
        g.set(fx, rodY + dy, 4, rgb(0xdab050, 8, 6, 0), 'brass');
      }
    }
  }

  // Brass hanging rings bridging rod and banner top
  for (let x = 7; x <= 38; x += 4) {
    for (let z = 2; z <= 4; z++) {
      g.set(x, 58, z, rgb(0xc89a3d, 8, 6, 0), 'brass');
      g.set(x, 57, z, rgb(0xd4aa4a, 8, 6, 0), 'brass');
      g.set(x, 56, z, rgb(0xb88c34, 4, 2, -2), 'brass');
    }
  }

  // Sea-slate & indigo banner body with rope-like silk border and grounded bottom fringe
  for (let x = 6; x <= 39; x++) {
    const wave = Math.sin((x - 6) * 0.28) * 0.5;
    for (let y = 3; y <= 56; y++) {
      const zBack = clamp(2 + Math.round(wave + Math.sin(y * 0.16) * 0.25), 1, 3);
      const isBorder = x <= 8 || x >= 37 || y >= 53 || y <= 6;
      const weave = ((x + y) % 2 === 0) ? 7 : -7;
      for (let z = zBack; z <= zBack + 1; z++) {
        if (isBorder) {
          g.set(x, y, z, rgb(0x2d4a58, weave, weave + 4, weave + 8), 'fabric');
        } else {
          const depthTone = Math.round((y - 25) * 0.55);
          g.set(x, y, z, rgb(0x1b3044, weave + depthTone * 0.3, weave + depthTone * 0.6, weave + depthTone), 'fabric');
        }
      }
      if ((x === 7 || x === 38) && y % 6 === 0) {
        g.set(x, y, zBack + 2, rgb(0xc89e40, 8, 6, -4), 'brass');
      }
    }
    // Grounded braided hemp/silk fringe at y = 0..2
    for (let y = 0; y <= 2; y++) {
      const isBrassTip = (x % 4 === 0) && y === 0;
      g.set(x, y, 2, isBrassTip ? rgb(0xc89a3d, 10, 6, -2) : rgb(0xb8a684, ((x % 2) * 8 - 4), 2, 0), isBrassTip ? 'brass' : 'silk');
      g.set(x, y, 3, rgb(0xc8b490, 4, 2, 0), 'silk');
    }
  }

  // Rolling sea wave crests at y = 9..17
  for (let x = 9; x <= 36; x++) {
    const wy = 13 + Math.round(Math.sin(x * 0.5) * 2.2);
    for (let y = wy - 2; y <= wy; y++) {
      const foam = y === wy;
      g.set(x, y, 4, foam ? rgb(0xd4e6ee, 10, 12, 16) : rgb(0x306a82, 0, 6, 12), foam ? 'silk' : 'fabric');
    }
  }

  // +1v/+2v proud embossed coral-crimson Kraken mantle & curling tentacles
  for (let y = 16; y <= 50; y++) {
    for (let x = 10; x <= 35; x++) {
      const dx = x - cx;
      const dy = y - 36;
      const isMantle = (dy >= -3 && dy <= 11) && (Math.hypot(dx * 1.15, (dy - 4) * 0.78) <= 6.2);
      const isEye = dy >= -1 && dy <= 0 && (Math.abs(Math.abs(dx) - 2.5) <= 0.7);
      if (isEye) {
        g.set(x, y, 5, rgb(0xf0cc54, 14, 10, -4), 'brass');
      } else if (isMantle) {
        const shade = (6 - Math.abs(dx)) * 2 + dy;
        g.set(x, y, 4, rgb(0x9a3630, shade, shade * 0.3, shade * 0.2), 'silk');
        if (Math.abs(dx) <= 3.5 && dy >= 0 && dy <= 8) {
          g.set(x, y, 5, rgb(0xb8463e, shade + 4, 4, 2), 'silk');
        }
      }
    }
  }
  // 6 sinuous curling tentacles
  for (let ti = 0; ti < 6; ti++) {
    const side = ti < 3 ? -1 : 1;
    const lane = ti % 3;
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const tx = Math.round(cx + side * (2 + t * (6 + lane * 3.5) + Math.sin(t * Math.PI * 1.9 + lane) * 2.1));
      const ty = Math.round(33 - t * (13 + lane * 2.2) + Math.cos(t * Math.PI * 1.5) * 1.2);
      if (tx < 9 || tx > 36 || ty < 12 || ty > 40) continue;
      g.set(tx, ty, 4, rgb(0xa83e36, (s % 2) * 8 - 4, 0, 0), 'silk');
      if (s % 4 === 0) g.set(tx, ty, 5, rgb(0xd8b88a, 6, 4, 2), 'silk');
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
