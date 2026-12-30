import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_hanging_tavern_pennant_string';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '酒馆横梁彩旗串饰';
export const displayNameEn = 'Ceiling Tavern Pennant Bunting String';

const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'fabric', 'silk']);

export const interiorPlacement = Object.freeze({
  mountType: 'ceiling_hanging',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'guild_hall', 'shop']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['ceiling_beam']),
});

export const worldTags = Object.freeze([
  'furnishing', 'decoration', 'interior', 'ceiling_hanging',
  'universal', 'ceiling',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['ceiling']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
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

function link6(g, x0, y0, z0, x1, y1, z1, col, mat) {
  let x = Math.round(x0), y = Math.round(y0), z = Math.round(z0);
  const tx = Math.round(x1), ty = Math.round(y1), tz = Math.round(z1);
  g.set(x, y, z, col, mat);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x), dy = Math.abs(ty - y), dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    g.set(x, y, z, col, mat);
  }
}

function buildGrid() {
  const W = 58, H = 23, D = 9;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const topY = 22;
  const cordTopY = 17;

  // 3 timber ceiling beam cleats
  for (const cx of [3, 28, 54]) {
    const cz = cx === 28 ? 6 : 2;
    for (let y = cordTopY; y <= topY; y++) {
      g.set(cx, y, cz, rgb(0x5c3e26, (y - 17) * 4, 2, -2), 'timber');
      g.set(cx, y, cz + 1, rgb(0x6e4c30, (y - 17) * 4, 2, -2), 'timber');
    }
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        g.set(cx + dx, topY, clamp(cz + dz, 0, D - 1), rgb(0x4a311e, (dx + dz) * 4, 2, -2), 'timber');
      }
    }
  }

  // Gently curving catenary hemp cord with Z sway >= 6v for true 3D depth
  const cordY = (x) => {
    const t = (x - 3) / 51; // 0..1
    return cordTopY - Math.sin(t * Math.PI) * 9.0;
  };
  const cordZ = (x) => {
    const t = (x - 3) / 51;
    return 2.2 + Math.sin(t * Math.PI) * 4.2;
  };

  let prev = null;
  for (let x = 3; x <= 54; x++) {
    const ix = x;
    const iy = Math.round(cordY(x));
    const iz = Math.round(cordZ(x));
    if (prev) link6(g, prev[0], prev[1], prev[2], ix, iy, iz, rgb(0xc4a468, (x % 2) * 8 - 4, 4, -2), 'thatch');
    prev = [ix, iy, iz];
  }

  // Strictly 6-connected vertical suspension tie-drop linking center ceiling cleat (x=28, z=6) to catenary cord
  {
    const dropY0 = Math.round(cordY(28));
    const dropZ = Math.round(cordZ(28));
    for (let y = dropY0; y <= topY; y++) {
      g.set(28, y, 6, rgb(0xc4a468, (y % 2) * 6 - 3, 4, -2), 'thatch');
    }
    if (dropZ !== 6) {
      link6(g, 28, dropY0, 6, 28, dropY0, dropZ, rgb(0xc4a468, 4, 2, -2), 'thatch');
    }
  }

  // 9 alternating crimson, gold, teal & ivory triangular swallowtail pennants
  const palette = [
    { col: 0x9e2a28, mat: 'fabric' }, // crimson
    { col: 0xe6b848, mat: 'silk' },   // gold
    { col: 0x266c72, mat: 'fabric' }, // teal
    { col: 0xf0e4c8, mat: 'silk' },   // ivory
  ];
  for (let pi = 0; pi < 9; pi++) {
    const pxCenter = Math.round(6.5 + pi * 5.6);
    const p = palette[pi % palette.length];
    const len = pi === 4 ? 8 : 7; // center pennant tip reaches y = 0!
    for (let dx = -2; dx <= 2; dx++) {
      const x = pxCenter + dx;
      const top = Math.round(cordY(x));
      const zc = clamp(Math.round(cordZ(x)), 1, D - 2);
      const colH = Math.max(2, len - Math.abs(dx) * 2);
      const bot = pi === 4 && dx === 0 ? 0 : Math.max(1, top - colH);
      for (let y = bot; y <= top; y++) {
        const shade = ((x + y) % 2 === 0 ? 6 : -6) + (y === bot ? -8 : 0);
        g.set(x, y, zc, rgb(p.col, shade, shade * 0.7, shade * 0.5), p.mat);
        g.set(x, y, zc + 1, rgb(p.col, shade + 6, shade * 0.7, shade * 0.5), p.mat);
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
  const prioMap = { fabric: 1, silk: 2, thatch: 3, timber: 4 };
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
