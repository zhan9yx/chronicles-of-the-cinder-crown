import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_oak_hall_mirror_console_table';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const displayNameZh = '橡木玄关镜面边桌';
export const displayNameEn = 'Oak Hall Mirror and Console Table';

const MATERIAL_KEYS = Object.freeze(['timber', 'glass', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_flat',
  wallClearanceM: 0.05,
  roomTypes: Object.freeze(['inn_hall', 'manor_hall', 'parlor']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center']),
});

export const worldTags = Object.freeze([
  'furnishing', 'table', 'interior', 'seating_furniture',
  'kingdom_morningstar', 'universal', 'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'table',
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
  const W = 18, H = 28, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 8.5;

  // 4 carved oak legs at corners (y=0..11)
  for (const lx of [1, 16]) {
    for (const lz of [1, 6]) {
      for (let y = 0; y <= 11; y++) {
        const shade = ((y % 3 === 0) ? 8 : -4) + (lz === 6 ? 4 : -4);
        g.set(lx, y, lz, rgb(y === 0 ? 0x3e2718 : 0x5c3c24, shade, shade * 0.6, -2), 'timber');
      }
    }
  }

  // Lower stretcher shelf (y=3)
  for (let x = 1; x <= 16; x++) {
    for (let z = 1; z <= 6; z++) {
      const grain = ((x * 3 + z * 5) % 3 - 1) * 5;
      g.set(x, 3, z, rgb(0x563820, grain, grain * 0.6, -2), 'timber');
    }
  }

  // Apron & front drawer box (y=9..11) with twin brass pulls
  for (let x = 1; x <= 16; x++) {
    for (let y = 9; y <= 11; y++) {
      for (let z = 1; z <= 6; z++) {
        const isFront = z === 6;
        const isDrawer = isFront && y === 10 && x >= 3 && x <= 14;
        g.set(x, y, z, rgb(isDrawer ? 0x6c462b : 0x523520, (x % 2) * 6 - 3, 2, -2), 'timber');
      }
    }
  }
  // Twin brass drawer pulls proud at z=7
  for (const px of [5, 12]) {
    g.set(px, 10, 7, rgb(0xdcb04c, 12, 8, -2), 'brass');
  }

  // Overhanging console tabletop (y=12)
  for (let x = 0; x <= 17; x++) {
    for (let z = 0; z <= 7; z++) {
      const grain = ((x * 5 + z * 3) % 5 - 2) * 5;
      const edge = (x === 0 || x === 17 || z === 7);
      g.set(x, 12, z, rgb(edge ? 0x4c311e : 0x744c2e, grain, grain * 0.6, grain * 0.3), 'timber');
    }
  }

  // Arched carved-oak over-console mirror frame along rear -Z (y=13..27)
  for (let y = 13; y <= 26; y++) {
    const halfW = y <= 22 ? 6 : Math.max(2, Math.round(6 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 22) / 4.8, 2)))));
    const xL = Math.round(cx - halfW);
    const xR = Math.round(cx + halfW);
    for (let x = xL; x <= xR; x++) {
      const isFrame = (x === xL || x === xR || y === 13 || y === 26 || (y > 22 && (x === xL || x === xR)));
      if (isFrame) {
        const shade = ((x + y) % 2 === 0 ? 8 : -4) + (y - 18) * 0.6;
        g.set(x, y, 0, rgb(0x4a2f1d, shade, shade * 0.6, -2), 'timber');
        g.set(x, y, 1, rgb(0x6e482c, shade + 6, shade * 0.6, 0), 'timber');
        // Thin inner brass bead trim
        if ((x === xL + 1 || x === xR - 1) && y >= 14 && y <= 23) {
          g.set(x, y, 2, rgb(0xd4a640, 8, 6, -2), 'brass');
        }
      } else {
        g.set(x, y, 0, rgb(0x3f291a, 0, 0, -2), 'timber');
        const streak = ((x + y) % 6 === 0 || (x + y) % 6 === 1) ? 22 : 0;
        const gTone = (y - 18) * 1.4 + streak;
        g.set(x, y, 1, rgb(0xc4d8e4, gTone, gTone + 4, gTone + 8), 'glass');
      }
    }
  }
  // Crest ornament at y=27
  g.set(8, 27, 1, rgb(0xd8ae4a, 10, 6, -2), 'brass');
  g.set(9, 27, 1, rgb(0xe8c45e, 10, 8, 0), 'brass');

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
  const prioMap = { timber: 1, glass: 2, brass: 3 };
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0, bestP = -1;
        for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
            const v = src.cells[sy * src.dimX * src.dimZ + sz * src.dimX + sx];
            if (v) {
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'timber';
              const p = prioMap[mk] || 1;
              if (p > bestP) { bestP = p; best = v; }
            }
          }
        }
        if (best) {
          const mk = src.materialKeys[((best >>> 24) & 0xff) - 1] || 'timber';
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
