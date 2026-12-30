import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_tavern_harvest_festival_tapestry';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '酒馆丰收庆典窄挂毯';
export const displayNameEn = 'Tavern Harvest Festival Wall Tapestry';

const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch', 'timber', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['tavern', 'inn_room', 'kitchen']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'universal', 'wall',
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
  const W = 32, H = 58, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 15.5, rodY = 53;

  // -Z wall-mount timber brackets
  for (const bx of [7, 24]) {
    for (let y = 51; y <= 55; y++) {
      g.set(bx, y, 0, rgb(0x4a3120, (y - 53) * 4, 2, -2), 'timber');
      g.set(bx, y, 1, rgb(0x604028, (y - 53) * 4, 2, -2), 'timber');
    }
    g.set(bx, rodY, 2, rgb(0x744e32, 6, 4, 0), 'timber');
  }

  // Timber crossbar + brass barrel-cap finials
  for (let x = 2; x <= 29; x++) {
    for (let y = 52; y <= 54; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 52 || y === 54) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0x68452a, ((x % 3) - 1) * 5, 0, -2), 'timber');
      }
    }
  }
  for (const side of [-1, 1]) {
    const fx = side < 0 ? 1 : 30;
    for (let dy = -2; dy <= 2; dy++) {
      g.set(fx, rodY + dy, 3, rgb(0xc89a3d, 8, 6, -4), 'brass');
    }
  }

  // Brass hanging rings bridging rod and banner top
  for (let x = 6; x <= 25; x += 4) {
    for (let z = 2; z <= 4; z++) {
      g.set(x, 52, z, rgb(0xc89a3d, 8, 6, 0), 'brass');
      g.set(x, 51, z, rgb(0xd4a644, 8, 6, 0), 'brass');
      g.set(x, 50, z, rgb(0xb88a32, 4, 2, -2), 'brass');
    }
  }

  // Narrow warm rust-linen tavern banner with swallowtail / bottom straw tassel grounded at y=0
  for (let x = 5; x <= 26; x++) {
    const wave = Math.sin((x - 5) * 0.35) * 0.4;
    for (let y = 3; y <= 50; y++) {
      const zBack = clamp(2 + Math.round(wave), 1, 3);
      const isBorder = x <= 6 || x >= 25 || y >= 47 || y <= 6;
      const weave = ((x + y) % 2 === 0) ? 6 : -6;
      for (let z = zBack; z <= zBack + 1; z++) {
        if (isBorder) {
          g.set(x, y, z, rgb(0x4b5c2c, weave, weave + 4, -2), 'fabric');
        } else {
          g.set(x, y, z, rgb(0xa84824, weave, weave * 0.6, weave * 0.3), 'fabric');
        }
      }
    }
    // Golden straw thatch bottom tassel reaching y = 0
    for (let y = 0; y <= 2; y++) {
      const s = ((x % 2) * 10 - 5) + y * 3;
      g.set(x, y, 2, rgb(0xd4b054, s, s * 0.8, -4), 'thatch');
      g.set(x, y, 3, rgb(0xe4c268, s, s * 0.8, -2), 'thatch');
    }
  }

  // +1v/+2v proud embossed golden wheat sheaf tied with brass band
  for (let y = 14; y <= 41; y++) {
    const t = (y - 26) / 14; // -1..1
    const spread = 1.4 + Math.abs(t) * 4.4;
    for (let x = Math.round(cx - spread); x <= Math.round(cx + spread); x++) {
      if (Math.abs(x - cx) < spread - 2.6 && Math.abs(t) > 0.35 && ((x + Math.round(cx)) % 2 === 0)) continue;
      if (y >= 24 && y <= 27) {
        g.set(x, y, 4, rgb(0xc89a3d, 10, 6, -4), 'brass');
        g.set(x, y, 5, rgb(0xdcb04e, 10, 8, -2), 'brass');
      } else {
        const gShade = ((x * 3 + y) % 3 - 1) * 9;
        g.set(x, y, 4, rgb(0xdcb656, gShade, gShade * 0.8, -4), 'thatch');
        if (y >= 34 || Math.abs(x - cx) <= 1.2) {
          g.set(x, y, 5, rgb(0xecd074, gShade + 4, gShade * 0.8, 0), 'thatch');
        }
      }
    }
  }

  // Small brass goblet rim motif near bottom
  for (let dx = -3; dx <= 3; dx++) {
    g.set(Math.round(cx + dx), 10, 4, rgb(0xd4a440, 8, 6, -2), 'brass');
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
  const prioMap = { fabric: 1, thatch: 2, timber: 3, brass: 4 };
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
