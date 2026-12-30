import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_vsl_square_reagent_bottle';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'vessel';
export const subKind = 'square_bottle';
export const displayNameEn = 'Heavy Square Glass Reagent Bottle';
export const displayNameZh = '方体试剂玻璃瓶';
export const DEFAULT_RECIPE = 'clear_alchemy_spirit';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const MATERIAL_KEYS = Object.freeze(['glass', 'endgrain', 'fabric']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'square_bottle',
    capacity_ml: 240,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.53125,
    min: Object.freeze([-0.125, 0.03125, -0.125]),
    max: Object.freeze([0.125, 0.53125, 0.125]),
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

const BLUE_GLASS = [0xbfdcf0, 0xa8cde6, 0x92bddb, 0xd8ecf7];
const BLUE_DEEP = [0x6f9ec2, 0x5c8ab0];
const LABEL_TONES = [0xebe3cd, 0xddd3b8, 0xc9be9f, 0x7e6d53];
const CORK_TONES = [0xc9a06c, 0xb28752, 0x986f3e];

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
  const W = 16, H = 22, D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 7.5, cz = 7.5;

  // Heavy chamfered-corner square clear-blue reagent bottle with recessed panel faces (+1-voxel corner relief)
  for (let y = 0; y <= 16; y += 1) {
    if (y <= 11) {
      const half = 5;
      for (let z = 2; z <= 13; z += 1) {
        for (let x = 2; x <= 13; x += 1) {
          const ax = Math.abs(x - cx), az = Math.abs(z - cz);
          // Chamfer outer corners
          if (ax > half + 0.5 || az > half + 0.5) continue;
          if (ax + az > 9.6) continue;
          // Recessed 1-voxel panel relief inside walls on y=2..9
          const isHollow = y >= 1 && ax <= 3.6 && az <= 3.6;
          if (isHollow) continue;
          const isPanelRecess = y >= 2 && y <= 9 && (ax < 3.0 || az < 3.0) && (ax > 4.6 || az > 4.6);
          if (isPanelRecess && (Math.abs(ax - 5.5) < 0.2 || Math.abs(az - 5.5) < 0.2)) continue;
          const n = hash3(x, y, z);
          const isEdge = ax > 4.2 && az > 4.2 || y === 0 || y === 11;
          const hex = isEdge
            ? mixHex(BLUE_DEEP[0], BLUE_GLASS[1], n * 0.45)
            : mixHex(BLUE_GLASS[(x + y + z) % 4], BLUE_DEEP[1], n * 0.3);
          g.set(x, y, z, hex, 'glass');
        }
      }
    } else if (y <= 13) {
      // Chamfered sloping shoulder overlapping solidly with y=11 top rim
      const rOut = y === 12 ? 4.85 : 3.65;
      const rIn = y === 12 ? 2.2 : 1.4;
      for (let z = 0; z < D; z += 1) {
        for (let x = 0; x < W; x += 1) {
          const r = Math.hypot(x - cx, z - cz);
          if (r > rOut || r < rIn) continue;
          const n = hash3(x, y, z);
          g.set(x, y, z, mixHex(BLUE_GLASS[(x + y) % 3], BLUE_DEEP[0], n * 0.35), 'glass');
        }
      }
    } else {
      // Short sturdy neck + wide lip (y=14..16)
      const rOut = y === 16 ? 3.55 : 2.85;
      for (let z = 0; z < D; z += 1) {
        for (let x = 0; x < W; x += 1) {
          const r = Math.hypot(x - cx, z - cz);
          if (r > rOut || r < 1.35) continue;
          const n = hash3(x, y, z);
          g.set(x, y, z, mixHex(y === 16 ? BLUE_DEEP[0] : BLUE_GLASS[3], BLUE_GLASS[1], n * 0.4), 'glass');
        }
      }
    }
  }

  // Proud front reagent fabric parchment label (z=13, y=3..8, x=4..11)
  for (let y = 3; y <= 8; y += 1) {
    for (let x = 4; x <= 11; x += 1) {
      const n = hash3(x, y + 3, 13);
      const isBorder = y === 3 || y === 8 || x === 4 || x === 11;
      const isGlyph = !isBorder && (y === 5 || y === 6) && x >= 6 && x <= 9;
      g.set(x, y, 13, (isBorder || isGlyph) ? LABEL_TONES[3] : mixHex(LABEL_TONES[(x + y) % 3], LABEL_TONES[2], n * 0.35), 'fabric');
    }
  }

  // Ground-glass faceted stopper with endgrain collar gasket (y=15..20)
  for (let y = 15; y <= 20; y += 1) {
    if (y <= 17) {
      for (let z = 5; z <= 10; z += 1) for (let x = 5; x <= 10; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= (y === 17 ? 1.95 : 1.75)) g.set(x, y, z, CORK_TONES[(x + y) % 3], 'endgrain');
      }
    } else {
      // Faceted flat octagonal glass stopper knob
      const half = y === 18 ? 2.2 : y === 19 ? 2.9 : 2.2;
      for (let z = 4; z <= 11; z += 1) for (let x = 4; x <= 11; x += 1) {
        const ax = Math.abs(x - cx), az = Math.abs(z - cz);
        if (ax <= half && az <= half && ax + az <= half * 1.45) {
          g.set(x, y, z, mixHex(BLUE_GLASS[3], BLUE_GLASS[0], hash3(x, y, z) * 0.4), 'glass');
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
