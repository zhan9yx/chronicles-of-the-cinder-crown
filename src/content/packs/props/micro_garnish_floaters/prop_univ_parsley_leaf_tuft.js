import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_parsley_leaf_tuft';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({
  density_kg_m3: 380,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});
export const suggestedRecipeTags = Object.freeze(["simmering_herb_stew", "plain_oat_porridge"]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'herb_sprig', 'buoyant_surface']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

const ALLOWED_MATERIALS = Object.freeze(["foliage"]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

function createCleanGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  const primary = ALLOWED_MATERIALS[0];
  g.materialKeys = [primary];
  g._matIndexByKey = new Map([[primary, 1]]);
  return g;
}

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = createCleanGrid(nw, nh, nd, src.voxelSizeMeters * 2);
  const dx = src.dimX, dz = src.dimZ, dy = src.dimY;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        let pickRgb = 0;
        let pickMat = null;
        let bestCount = 0;
        const matCounts = new Map();
        for (let oy = 0; oy < 2; oy++) {
          const sy = y * 2 + oy;
          if (sy >= dy) continue;
          for (let oz = 0; oz < 2; oz++) {
            const sz = z * 2 + oz;
            if (sz >= dz) continue;
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox;
              if (sx >= dx) continue;
              const v = src.cells[sx + sz * dx + sy * dx * dz];
              if (!v) continue;
              const mId = v >>> 24;
              if (!mId) continue;
              const mKey = src.materialKeys[mId - 1];
              const c = (matCounts.get(mKey) || 0) + 1;
              matCounts.set(mKey, c);
              if (c > bestCount) {
                bestCount = c;
                pickMat = mKey;
                pickRgb = v & 0xFFFFFF;
              }
            }
          }
        }
        if (pickMat) {
          dst.set(x, y, z, pickRgb, pickMat);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function groundToZero(g) {
  const dx = g.dimX, dy = g.dimY, dz = g.dimZ;
  let minY = dy;
  for (let y = 0; y < dy; y++) {
    for (let z = 0; z < dz; z++) {
      for (let x = 0; x < dx; x++) {
        if (g.cells[x + z * dx + y * dx * dz]) {
          minY = y;
          y = dy; z = dz; break;
        }
      }
    }
  }
  if (minY > 0 && minY < dy) {
    const ng = createCleanGrid(dx, dy, dz, g.voxelSizeMeters);
    for (let y = minY; y < dy; y++) {
      for (let z = 0; z < dz; z++) {
        for (let x = 0; x < dx; x++) {
          const v = g.cells[x + z * dx + y * dx * dz];
          if (!v) continue;
          const mId = v >>> 24;
          const mKey = g.materialKeys[mId - 1];
          ng.set(x, y - minY, z, v & 0xFFFFFF, mKey);
        }
      }
    }
    return ng;
  }
  return g;
}

function sculpt(g) {
  const cx = 16, cz = 16;
  const lobes = [
    [0, 3.6, 0, 4.4],
    [-4.2, 3.2, -1.8, 3.5],
    [4.0, 3.0, -2.0, 3.4],
    [-2.4, 3.4, 3.8, 3.6],
    [3.0, 3.8, 3.2, 3.7],
    [0.2, 6.2, 0.5, 3.5],
  ];
  for (let y = 0; y <= 10; y++) {
    for (let z = 8; z <= 24; z++) {
      for (let x = 8; x <= 24; x++) {
        let best = 99;
        let lobeIdx = 0;
        for (let i = 0; i < lobes.length; i++) {
          const [lx, ly, lz, lr] = lobes[i];
          const dx = x - (cx + lx);
          const dy = (y - ly) * 1.08;
          const dz = z - (cz + lz);
          const ruffle = Math.sin(x * 1.25 + i * 2.1) * Math.cos(z * 1.35 + y * 0.9) * 1.05;
          const d = Math.hypot(dx, dy, dz) - lr + ruffle;
          if (d < best) { best = d; lobeIdx = i; }
        }
        if (best <= 0.15) {
          // Carve airy curled parsley pockets inside
          const pocket = hash3(x, y, z, 53);
          if (best > -1.35 && best < -0.55 && pocket > 0.72) continue;
          const t = clamp((y / 9) * 0.7 + (0.15 - best) * 0.12, 0, 1);
          const dark = 0x194d22;
          const mid = 0x2c7d32;
          const bright = 0x5cb346;
          const highlight = 0x89d15e;
          let col = mixHex(dark, mid, t * 1.2);
          col = mixHex(col, bright, clamp(t * 1.25 - 0.35 + (lobeIdx === 5 ? 0.18 : 0), 0, 1));
          if (y >= 7 || best > -0.35) col = mixHex(col, highlight, 0.32 * pocket);
          g.set(x, y, z, col, 'foliage');
        }
      }
    }
  }
  // Short leafy base connecting cleanly to y=0
  for (let z = 14; z <= 18; z++) {
    for (let x = 14; x <= 18; x++) {
      g.set(x, 0, z, mixHex(0x1f5928, 0x38883c, hash3(x, 0, z, 19)), 'foliage');
      g.set(x, 1, z, mixHex(0x23632c, 0x459944, hash3(x, 1, z, 23)), 'foliage');
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(32, 24, 32, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'prop',
    subKind: 'herb_sprig',
    dryShell: true,
    dryShellOnly: true,
    buoyancy,
    suggestedRecipeTags,
    materialKeys: ALLOWED_MATERIALS,
    atomicSpec,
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
  name: '碎叶欧芹浮饰簇',
  nameEn: 'Curled Parsley Leaf Tuft',
  category: 'prop',
  subKind: 'herb_sprig',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'herb_sprig', 'buoyant_surface']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
