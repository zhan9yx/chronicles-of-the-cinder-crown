import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_cork_stopper_float';
export const VOXEL_SIZE = 0.00625;
export const subKind = 'cork_bath_toy';
export const displayNameZh = '软木瓶塞浮块';
export const displayNameEn = 'Floating Cork Bottle Stopper';

const ALLOWED_KEYS = Object.freeze(['endgrain', 'timber']);

export const buoyancy = Object.freeze({
  density_kg_m3: 240,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});

export const suggestedRecipeTags = Object.freeze([
  'quench_water',
  'wash_water',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', subKind, buoyancy.mount_mode]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

const CORK_LIGHT = [0xc9a06c, 0xd4ad7a, 0xbf945e, 0xdab687];
const CORK_MID = [0xa87d4b, 0x9c7241, 0xb28755, 0x916739];
const CORK_PORE = [0x6b4728, 0x5c3c20, 0x7a5432];
const CAP_TIMBER = [0x785233, 0x875e3c, 0x694529, 0x936944, 0x5c3b22];

function downsampleLod1(src, nextVoxelSize) {
  const dx = Math.max(1, Math.ceil(src.dimX / 2));
  const dy = Math.max(1, Math.ceil(src.dimY / 2));
  const dz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dx, dy, dz, nextVoxelSize);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let bestCount = 0;
        let bestCell = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (cell === 0) continue;
              const c = (counts.get(cell) || 0) + 1;
              counts.set(cell, c);
              if (c > bestCount) {
                bestCount = c;
                bestCell = cell;
              }
            }
          }
        }
        if (bestCell !== 0) {
          const matId = (bestCell >>> 24) & 0xff;
          const rgb = bestCell & 0xffffff;
          const key = src.materialKeys[matId - 1] || ALLOWED_KEYS[0];
          dst.set(x, y, z, rgb, key);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildGrid() {
  const W = 28;
  const H = 18;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Resting horizontally on its side with chamfered frustum taper & recessed grip groove
  // Axis along X from x=7..19 (length 13 voxels -> 0.08125m >= 0.068m)
  const cz = 13.5;
  const cy = 5.4;

  for (let x = 7; x <= 19; x += 1) {
    const t = (x - 7) / 12; // 0 = narrow plug end, 1 = wide crown end
    let rad = 3.9 + t * 1.45;

    // Chamfer ends
    if (x === 7) rad -= 0.75;
    if (x === 19) rad -= 0.45;
    // Recessed finger-grip ring groove near wide crown
    if (x === 16) rad -= 0.55;

    const isEndCap = x <= 7 || x >= 18;
    const isTimberBand = isEndCap || x === 16;

    for (let y = 0; y < H; y += 1) {
      for (let z = 0; z < D; z += 1) {
        const dy = y - cy;
        const dz = z - cz;
        const d = Math.hypot(dy, dz);
        if (d > rad) continue;

        const n = hash3(x, y, z);
        if (isTimberBand) {
          const ring = Math.floor(d * 1.4) % 2 === 0;
          const base = CAP_TIMBER[(x + y + z + (ring ? 1 : 0)) % CAP_TIMBER.length];
          const hex = mixHex(base, ring ? 0xa3774f : 0x4f321b, n * 0.42);
          g.set(x, y, z, hex, 'timber');
        } else {
          // Porous speckled natural cork endgrain texture with subtle damp darkening on plug end
          let hex;
          if (n < 0.14) {
            hex = mixHex(CORK_PORE[(x * 3 + y + z) % CORK_PORE.length], 0x4e321a, n * 1.6);
          } else if (n < 0.52) {
            hex = mixHex(CORK_MID[(x + y * 2 + z) % CORK_MID.length], CORK_LIGHT[0], (n - 0.14) * 1.1);
          } else {
            hex = mixHex(CORK_LIGHT[(x + y + z * 2) % CORK_LIGHT.length], 0xe2c396, (n - 0.52) * 0.9);
          }
          if (t < 0.35) hex = mixHex(hex, 0x6f4b2b, (0.35 - t) * 0.65);
          g.set(x, y, z, hex, 'endgrain');
        }
      }
    }
  }

  // Ensure bottom row cleanly touches gy = 0 (resting flat on water surface)
  let minY = H;
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        if (g.get(x, y, z) !== 0 && y < minY) minY = y;
      }
    }
  }
  if (minY > 0 && minY < H) {
    const shifted = grid(W, H, D, VOXEL_SIZE);
    for (let y = minY; y < H; y += 1) {
      for (let z = 0; z < D; z += 1) {
        for (let x = 0; x < W; x += 1) {
          const cell = g.get(x, y, z);
          if (cell !== 0) {
            const matId = (cell >>> 24) & 0xff;
            const rgb = cell & 0xffffff;
            shifted.set(x, y - minY, z, rgb, g.materialKeys[matId - 1] || 'endgrain');
          }
        }
      }
    }
    shifted.pruneFloatingVoxels();
    return shifted;
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  return finish(id, g, ctx, {
    buoyancy,
    suggestedRecipeTags,
    materialKeys: ALLOWED_KEYS,
    atomicSpec,
    dryShell: true,
    dryShellOnly: true,
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_micro_garnish_floaters',
  name: displayNameZh,
  nameEn: displayNameEn,
  category: 'prop',
  subKind,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: ALLOWED_KEYS,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', subKind, buoyancy.mount_mode]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
