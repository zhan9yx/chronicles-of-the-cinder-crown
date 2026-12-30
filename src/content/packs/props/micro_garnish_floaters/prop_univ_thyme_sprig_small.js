import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_thyme_sprig_small';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({
  density_kg_m3: 480,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});
export const suggestedRecipeTags = Object.freeze(["simmering_herb_stew", "mushroom_soup"]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'herb_sprig', 'buoyant_surface']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

const ALLOWED_MATERIALS = Object.freeze(["foliage", "timber"]);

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
  // Delicate branching thyme stems grounded at y=0
  const drawStem = (x0, y0, z0, x1, y1, z1, arch, steps, leafLen, seed) => {
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = x0 + (x1 - x0) * f + Math.sin(f * Math.PI) * arch;
      const y = y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 1.4;
      const z = z0 + (z1 - z0) * f;
      const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
      const stemCol = mixHex(0x5c422c, 0x7c6042, hash3(ix, iy, iz, seed) * 0.65 + f * 0.35);
      g.set(ix, Math.max(0, iy), iz, stemCol, 'timber');
      if (i >= 2 && i % 2 === 0) {
        for (const sgn of [-1, 1]) {
          const ang = sgn * (1.05 + (i % 4) * 0.14);
          const lx = Math.cos(ang), lz = Math.sin(ang) * 0.4;
          for (let u = 0.8; u <= leafLen; u += 0.55) {
            const lf = u / leafLen;
            const px = Math.round(x + lx * u);
            const py = Math.max(0, Math.round(y + lf * 1.1));
            const pz = Math.round(z + lz * u);
            const c = mixHex(mixHex(0x2f5a2d, 0x619645, lf * 0.75 + f * 0.25), 0x94c25e, hash3(px, py, pz, seed + 5) * 0.35);
            g.set(px, py, pz, c, 'foliage');
            if (u > 1.2 && u < leafLen - 0.5) {
              g.set(px, py, pz + (sgn > 0 ? 1 : -1), mixHex(c, 0x3f7036, 0.35), 'foliage');
            }
          }
        }
      }
    }
  };
  drawStem(15, 0, 7, 16, 1.2, 24, 1.4, 24, 2.7, 13);
  drawStem(15.5, 0.8, 12, 10.5, 2.5, 19, -0.8, 14, 2.2, 29);
  drawStem(16.2, 1.2, 15, 21.8, 3.0, 21, 0.9, 14, 2.2, 47);
  // Crown leaves at base so grounded silhouette is lush
  for (let a = 0; a < 6; a++) {
    const ang = a * (Math.PI / 3);
    const lx = Math.round(15 + Math.cos(ang) * 1.6);
    const lz = Math.round(9 + Math.sin(ang) * 1.6);
    g.set(lx, 0, lz, mixHex(0x3a6e34, 0x7ab252, hash3(lx, 0, lz, 7)), 'foliage');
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
  name: '百里香细叶嫩枝',
  nameEn: 'Small Thyme Sprig',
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
