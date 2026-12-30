import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_ice_shard_cluster';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({
  density_kg_m3: 880,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});
export const suggestedRecipeTags = Object.freeze(["iced_tea_mint", "berry_cooler"]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'ice_cube', 'buoyant_surface']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

const ALLOWED_MATERIALS = Object.freeze(["ice", "snow"]);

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
  const shards = [
    { x: 16, z: 16, h: 14, r: 4.1, leanX: 0.12, leanZ: -0.08, seed: 11 },
    { x: 12.2, z: 14.5, h: 10, r: 3.1, leanX: -0.35, leanZ: -0.22, seed: 23 },
    { x: 19.6, z: 15.0, h: 11, r: 3.2, leanX: 0.32, leanZ: -0.15, seed: 37 },
    { x: 15.2, z: 20.1, h: 9, r: 3.0, leanX: -0.12, leanZ: 0.34, seed: 53 },
    { x: 18.2, z: 19.2, h: 8, r: 2.8, leanX: 0.24, leanZ: 0.26, seed: 71 },
  ];
  for (const s of shards) {
    for (let y = 0; y <= s.h; y++) {
      const f = y / s.h;
      const ox = s.x + y * s.leanX;
      const oz = s.z + y * s.leanZ;
      const rad = s.r * (1 - f * 0.84) + (f < 0.2 ? 0.45 : 0);
      for (let dz = -Math.ceil(rad) - 1; dz <= Math.ceil(rad) + 1; dz++) {
        for (let dx = -Math.ceil(rad) - 1; dx <= Math.ceil(rad) + 1; dx++) {
          const d = Math.abs(dx) * 0.72 + Math.abs(dz) * 0.72 + Math.max(Math.abs(dx), Math.abs(dz)) * 0.38;
          if (d > rad) continue;
          const ix = Math.round(ox + dx);
          const iz = Math.round(oz + dz);
          const h = hash3(ix, y, iz, s.seed);
          const isFrostEdge = (y <= 1 && d > rad * 0.45) || (f > 0.78 && h > 0.48) || (d > rad * 0.78 && h > 0.72);
          if (isFrostEdge) {
            const snowCol = mixHex(0xd8eefa, 0xf7fcff, clamp(f * 0.55 + h * 0.45, 0, 1));
            g.set(ix, y, iz, snowCol, 'snow');
          } else {
            const deep = 0x4ca6db;
            const mid = 0x82cff2;
            const sharp = 0xcaf0ff;
            let col = mixHex(deep, mid, clamp(f * 0.85 + 0.15, 0, 1));
            if (d > rad * 0.65 || h > 0.74) col = mixHex(col, sharp, 0.52);
            g.set(ix, y, iz, col, 'ice');
          }
        }
      }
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
    subKind: 'ice_cube',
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
  name: '碎冰浮层簇',
  nameEn: 'Crushed Ice Shard Cluster',
  category: 'prop',
  subKind: 'ice_cube',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'ice_cube', 'buoyant_surface']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
