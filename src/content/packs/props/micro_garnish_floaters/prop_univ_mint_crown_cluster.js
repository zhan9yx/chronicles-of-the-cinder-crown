import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_mint_crown_cluster';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({
  density_kg_m3: 390,
  mount_mode: 'rim_clip',
  fluidInteraction: true,
});
export const suggestedRecipeTags = Object.freeze(["citrus_mint_infusion", "berry_cooler"]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'herb_sprig', 'rim_clip']),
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
  const shadeLeaf = (t, vein, edge, x, y, z) => {
    const h = hash3(x, y, z, 11);
    const dark = 0x1d5b2e;
    const mid = 0x2e8544;
    const bright = 0x56b65e;
    const veinCol = 0x89d478;
    const tipCol = 0x73ca64;
    let c = mixHex(dark, mid, clamp(t * 1.15, 0, 1));
    c = mixHex(c, bright, clamp((t - 0.35) * 1.4, 0, 1));
    if (vein) c = mixHex(c, veinCol, 0.72);
    if (edge) c = mixHex(c, tipCol, 0.45);
    return mixHex(c, h > 0.5 ? 0x92de84 : 0x194b27, (h - 0.5) * 0.24);
  };
  // Short grounded central stem node
  for (let y = 0; y <= 9; y++) {
    const sway = Math.round(Math.sin(y * 0.35) * 0.5);
    const c = mixHex(0x23522b, 0x4b944e, y / 9);
    g.set(cx + sway, y, cz, c, 'foliage');
    if (y <= 5) {
      g.set(cx + sway + 1, y, cz, mixHex(c, 0x1b4522, 0.35), 'foliage');
      g.set(cx + sway, y, cz + 1, mixHex(c, 0x62b058, 0.25), 'foliage');
    }
  }
  const addLeaf = (baseY, ang, len, maxW, pitch, droop) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = -sa, pz = ca;
    for (let u = 0; u <= len; u += 0.35) {
      const f = u / len;
      const w = Math.sin(f * Math.PI) * maxW * (1 - 0.15 * f);
      const serrate = (Math.floor(u * 1.6) % 2 === 0 ? 0.32 : -0.18) * (f > 0.15 && f < 0.9 ? 1 : 0);
      const ly = baseY + u * pitch - f * f * droop;
      for (let v = -w - 0.6; v <= w + 0.6; v += 0.4) {
        if (Math.abs(v) > w + serrate) continue;
        const cup = Math.abs(v) * 0.22;
        const x = Math.round(cx + ca * u + px * v);
        const z = Math.round(cz + sa * u + pz * v);
        const y = Math.round(ly + cup);
        if (y < 0) continue;
        const vein = Math.abs(v) < 0.45 || (Math.abs(Math.abs(v) - ((u * 0.55) % 2.1)) < 0.22 && f < 0.8);
        const edge = Math.abs(v) > w - 0.4;
        g.set(x, y, z, shadeLeaf(f * 0.75 + (y / 12) * 0.25, vein, edge, x, y, z), 'foliage');
      }
    }
  };
  // 3 opposite decussate leaf tiers
  for (let i = 0; i < 4; i++) addLeaf(1.5 + (i % 2) * 0.6, i * (Math.PI / 2) + 0.15, 9.2, 3.1, 0.34, 2.2);
  for (let i = 0; i < 4; i++) addLeaf(4.5 + (i % 2) * 0.5, i * (Math.PI / 2) + Math.PI / 4 + 0.08, 7.6, 2.6, 0.48, 1.5);
  for (let i = 0; i < 4; i++) addLeaf(7.3, i * (Math.PI / 2) + 0.3, 4.8, 1.9, 0.65, 0.6);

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
  name: '薄荷叶冠顶饰',
  nameEn: 'Mint Crown Leaf Cluster',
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
  worldTags: Object.freeze(['prop', 'micro_garnish', 'herb_sprig', 'rim_clip']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
