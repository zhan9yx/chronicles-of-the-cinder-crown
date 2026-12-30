import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wood_platter_round';
export const VOXEL_SIZE = 0.008;
export const dryShell = true;
export const dryShellOnly = true;
export const fluidContainers = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'wood_tableware']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: 'wood_tableware',
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
});

const ALLOWED_MATERIALS = Object.freeze(["timber", "endgrain"]);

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
        if (pickMat) dst.set(x, y, z, pickRgb, pickMat);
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
  const cx = 20, cz = 19;
  // Turned wide flat stepped-rim round wooden platter with subtle crescent side lug ears
  for (let y = 0; y <= 4; y++) {
    const rMax = y === 0 ? 12.8 : (y === 1 ? 14.6 : 16.2);
    for (let z = 1; z <= 36; z++) {
      for (let x = 1; x <= 38; x++) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        const onLug = y >= 2 && y <= 3 && Math.abs(dz) <= 4.2 && Math.abs(dx) >= 15.2 && Math.abs(dx) <= 18.2 && Math.hypot(Math.abs(dx) - 15.4, dz * 0.8) <= 3.6;
        if (r > rMax && !onLug) continue;
        // Stepped recessed serving center (y >= 3, r <= 12.4)
        if (y === 4 && r <= 12.8) continue;
        if (y === 3 && r <= 11.4) continue;
        const h = hash3(x, y, z, 83);
        const ring = Math.sin(r * 1.45 + Math.sin(Math.atan2(dz, dx) * 2) * 0.4) * 0.5 + 0.5;
        const isEnd = y === 2 || y === 4 || (y === 3 && r <= 12.8 && r > 11.4);
        if (isEnd) {
          const endCol = mixHex(mixHex(0x8e5c34, 0xc38c55, ring * 0.72 + (r / 17) * 0.18), 0xd9a870, h * 0.28);
          g.set(x, y, z, endCol, 'endgrain');
        } else {
          const grain = Math.sin(dx * 0.7 + Math.sin(dz * 0.25) * 1.1) * 0.5 + 0.5;
          let col = mixHex(0x52311a, 0x88562e, grain * 0.72 + (y / 4) * 0.22);
          col = mixHex(col, 0xb57b45, h * 0.3);
          if (onLug) col = mixHex(col, 0xc28a52, 0.25);
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(40, 9, 38, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'prop',
    subKind: 'wood_tableware',
    dryShell: true,
    dryShellOnly: true,
    fluidContainers,
    materialKeys: ALLOWED_MATERIALS,
    atomicSpec,
    furnishingMeta,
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
  packId: 'pack_props_common_everyday_containers',
  name: '圆边木质分菜盘',
  nameEn: 'Round Wooden Platter',
  category: 'prop',
  subKind: 'wood_tableware',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'wood_tableware']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
