import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_steppe_horse_clan_tapestry';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '草原骏马部族织锦挂毯';
export const displayNameEn = 'Steppe Horse-Clan Woven Tapestry';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'timber', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['lodge', 'tavern', 'shop']),
  cultures: Object.freeze(['sunspire']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'banner',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'tapestry',
  'neutral_steppe_nomad_khanate', 'wall',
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
  const W = 44, H = 60, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 21.5, rodY = 55;

  // -Z wall-mount timber brackets
  for (const bx of [9, 34]) {
    for (let y = 53; y <= 57; y++) {
      g.set(bx, y, 0, rgb(0x4a311f, (y - 55) * 4, 2, -2), 'timber');
      g.set(bx, y, 1, rgb(0x5f3f27, (y - 55) * 4, 2, -2), 'timber');
    }
    g.set(bx, rodY, 2, rgb(0x724c30, 6, 4, 0), 'timber');
  }

  // Timber pole + brass bell finials
  for (let x = 3; x <= 40; x++) {
    for (let y = 54; y <= 56; y++) {
      for (let z = 2; z <= 4; z++) {
        if ((y === 54 || y === 56) && (z === 2 || z === 4)) continue;
        g.set(x, y, z, rgb(0x624028, ((x % 3) - 1) * 6, 0, -2), 'timber');
      }
    }
  }
  for (const side of [-1, 1]) {
    const fx = side < 0 ? 2 : 41;
    for (let dy = -2; dy <= 2; dy++) {
      g.set(fx, rodY + dy, 3, rgb(0xd0a03d, 8, 6, -4), 'brass');
      if (Math.abs(dy) <= 1) g.set(fx + side, rodY + dy, 3, rgb(0xe4b850, 10, 8, -2), 'brass');
    }
  }

  // Brass hanging rings bridging rod and banner top
  for (let x = 7; x <= 36; x += 4) {
    for (let z = 2; z <= 4; z++) {
      g.set(x, 54, z, rgb(0xc89a3d, 8, 6, 0), 'brass');
      g.set(x, 53, z, rgb(0xd4a644, 8, 6, 0), 'brass');
      g.set(x, 52, z, rgb(0xb88a32, 4, 2, -2), 'brass');
    }
  }

  // Warm terracotta, turquoise & saffron steppe kilim weave grounded at y=0
  for (let x = 6; x <= 37; x++) {
    const wave = Math.sin((x - 6) * 0.28) * 0.45;
    for (let y = 3; y <= 52; y++) {
      const zBack = clamp(2 + Math.round(wave), 1, 3);
      const isBorder = x <= 8 || x >= 35 || y >= 49 || y <= 6;
      const weave = ((x + y) % 2 === 0 ? 7 : -7) + Math.round(Math.sin(x * 0.4 + y * 0.25) * 6);
      for (let z = zBack; z <= zBack + 1; z++) {
        if (isBorder) {
          const stepCol = ((x + y) % 4 < 2) ? 0x26626a : 0xe4b44a;
          g.set(x, y, z, rgb(stepCol, weave, weave * 0.7, weave * 0.5), isBorder && stepCol === 0xe4b44a ? 'silk' : 'fabric');
        } else if (y >= 42 || y <= 14) {
          const band = (y % 6 < 3) ? 0xb4522a : 0xdec288;
          g.set(x, y, z, rgb(band, weave, weave * 0.6, weave * 0.3), band === 0xdec288 ? 'silk' : 'fabric');
        } else {
          const grad = Math.round((y - 28) * 0.7);
          g.set(x, y, z, rgb(0x8f3022, weave + grad, weave * 0.5 + grad * 0.4, weave * 0.4), 'fabric');
        }
      }
    }
    // Grounded silk & brass fringe reaching y = 0
    for (let y = 0; y <= 2; y++) {
      const isBrass = (x % 4 === 0) && y === 0;
      g.set(x, y, 2, isBrass ? rgb(0xd4a440, 8, 6, -2) : rgb(0xe4d0a6, 0, 0, 0), isBrass ? 'brass' : 'silk');
      g.set(x, y, 3, rgb(0xefe0be, 6, 4, 0), 'silk');
    }
  }

  // +1v/+2v proud embossed running steppe horse profile in cream silk (all 4 legs 6-connected)
  const horsePts = [
    // body & haunches
    [-6, 0, 11, 4],
    // chest & neck
    [4, 1, 4, 8],
    // head & muzzle
    [6, 7, 5, 3],
    // flowing mane
    [3, 5, 2, 5],
    // tail
    [-9, 2, 4, 3],
    // front legs (stride, orthogonally connected into body & chest)
    [4, -5, 2, 6], [6, -4, 2, 6],
    // rear legs (stride, orthogonally connected into haunches)
    [-5, -5, 2, 6], [-7, -4, 2, 5],
  ];
  for (const [ox, oy, rw, rh] of horsePts) {
    for (let y = oy; y < oy + rh; y++) {
      for (let x = ox; x < ox + rw; x++) {
        const px = Math.round(cx + x);
        const py = Math.round(28 + y);
        if (px < 10 || px > 33 || py < 16 || py > 40) continue;
        g.set(px, py, 4, rgb(0xf0e0bc, 6, 4, 0), 'silk');
        if (rw >= 4 && rh >= 3) g.set(px, py, 5, rgb(0xfaf0d8, 8, 6, 2), 'silk');
      }
    }
  }
  // Brass sun-medallion above horse (stamped across z=4 and z=5, bridged to z=3 tapestry field)
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.3) {
        const mx = Math.round(cx - 2 + dx);
        const my = Math.round(37 + dy);
        g.set(mx, my, 4, rgb(0xcfa13c, 8, 6, -2), 'brass');
        g.set(mx, my, 5, rgb(0xe4b84a, 10, 8, -2), 'brass');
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
