import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_wide_mouth_salve_jar';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const subKind = 'jar';
export const displayNameEn = 'Wide-Mouth Glass Salve Jar';
export const displayNameZh = '宽口药膏玻璃罐';
export const DEFAULT_RECIPE = 'soothing_herb_salve';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'timber', 'brass']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'jar',
    capacity_ml: 180,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.34375,
    min: Object.freeze([-0.15625, 0.03125, -0.15625]),
    max: Object.freeze([0.15625, 0.34375, 0.15625]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['vessel', 'common_everyday', subKind, 'dry_shell']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: CATEGORY,
  subKind,
  displayNameEn,
  displayNameZh,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

const JAR_GLASS = [0xdbeae4, 0xc7dfd6, 0xb2d2c7, 0xe8f3ee];
const JAR_EDGE = [0x82aca0, 0x6f988c];
const WOOD_LID = [0x8a613b, 0x7a5432, 0x9c7249, 0x664427];
const BRASS_RING = [0xc9a14a, 0xb58d38, 0xdcb862];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0, bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) for (let oz = 0; oz < 2; oz += 1) for (let ox = 0; ox < 2; ox += 1) {
          const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
          if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
          const cell = src.get(sx, sy, sz);
          if (!cell) continue;
          const c = (counts.get(cell) || 0) + 1;
          counts.set(cell, c);
          if (c > bestCount) { bestCount = c; bestCell = cell; }
        }
        if (bestCell) {
          const matId = (bestCell >>> 24) & 0xff;
          dst.set(x, y, z, bestCell & 0xffffff, src.materialKeys[matId - 1] || MATERIAL_KEYS[0]);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  const W = 18, H = 16, D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 8.5, cz = 8.5;

  // Squat wide-mouth pale glass salve jar with +1-voxel threaded/rolled rim collar (y=0..10)
  for (let y = 0; y <= 10; y += 1) {
    let rOut, rIn;
    if (y === 0) {
      rOut = 6.2; rIn = 0;
    } else if (y <= 7) {
      rOut = 6.55; rIn = 4.65; // generous hollow dry interior cavity
    } else if (y === 8) {
      rOut = 5.6; rIn = 4.2; // recessed jar neck
    } else {
      rOut = y === 9 ? 6.45 : 6.15; // +1-voxel proud threaded rim collar
      rIn = 4.2;
    }

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const n = hash3(x, y, z);
        const ang = Math.atan2(dz, dx);
        const spec = Math.cos(ang - 0.9) > 0.65 || Math.cos(ang + 2.2) > 0.85;
        const hex = (y === 0 || y >= 9)
          ? mixHex(JAR_EDGE[(x + z) % 2], JAR_GLASS[0], n * 0.45)
          : spec
            ? mixHex(JAR_GLASS[3], JAR_GLASS[0], n * 0.35)
            : mixHex(JAR_GLASS[(x + y) % 3], JAR_EDGE[1], n * 0.25);
        g.set(x, y, z, hex, 'glass');
      }
    }
  }

  // Fitted timber lid + proud brass grip ring/collar seated atop rim (y=10..13), leaving cavity below hollow
  for (let y = 10; y <= 13; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        const n = hash3(x, y + 7, z);
        if (y === 10 && r <= 4.35 && r >= 2.2) {
          g.set(x, y, z, mixHex(WOOD_LID[0], WOOD_LID[3], n * 0.4), 'timber');
        } else if (y === 11 && r <= 6.25) {
          const isBrass = r >= 5.25;
          g.set(x, y, z, isBrass ? mixHex(BRASS_RING[(x + z) % 3], BRASS_RING[0], n * 0.35) : mixHex(WOOD_LID[(x + z) % 4], WOOD_LID[2], n * 0.4), isBrass ? 'brass' : 'timber');
        } else if (y === 12 && r <= 5.55) {
          g.set(x, y, z, mixHex(WOOD_LID[(x + z) % 3], WOOD_LID[3], n * 0.35), 'timber');
        } else if (y === 13 && r <= 1.85) {
          // Small central brass lid knob
          g.set(x, y, z, mixHex(BRASS_RING[(x + z) % 3], BRASS_RING[2], n * 0.35), 'brass');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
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
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});
export const ENTRIES = Object.freeze([entry]);
export default entry;
