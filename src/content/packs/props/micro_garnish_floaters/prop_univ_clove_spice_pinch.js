import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clove_spice_pinch';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({
  density_kg_m3: 780,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});
export const suggestedRecipeTags = Object.freeze(["mulled_wine_spice", "spiced_broth"]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'spice_dry', 'buoyant_surface']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

const ALLOWED_MATERIALS = Object.freeze(["endgrain", "soil"]);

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
  // 26-connected interlocking pile of 5 sculpted whole clove buds (stem + 4-sepal calyx + crown)
  const addClove = (x0, y0, z0, dx, dy, dz, len, seed) => {
    const dlen = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / dlen, uy = dy / dlen, uz = dz / dlen;
    // Orthogonal basis
    const tx = Math.abs(uy) < 0.8 ? -uz : 1;
    const tz = Math.abs(uy) < 0.8 ? ux : 0;
    const tlen = Math.hypot(tx, 0, tz) || 1;
    const bx = tx / tlen, bz = tz / tlen;
    const wx = uy * bz, wy = uz * bx - ux * bz, wz = -uy * bx;
    for (let u = 0; u <= len; u += 0.35) {
      const f = u / len;
      const sx = x0 + ux * u;
      const sy = y0 + uy * u;
      const sz = z0 + uz * u;
      const r = f < 0.62 ? (0.85 - f * 0.15) : (f < 0.8 ? 1.25 : 1.05);
      for (let oy = -r; oy <= r; oy += 0.5) {
        for (let oz = -r; oz <= r; oz += 0.5) {
          for (let ox = -r; ox <= r; ox += 0.5) {
            if (Math.hypot(ox, oy, oz) > r) continue;
            const ix = Math.round(sx + ox);
            const iy = Math.max(0, Math.round(sy + oy));
            const iz = Math.round(sz + oz);
            const h = hash3(ix, iy, iz, seed);
            if (f < 0.64) {
              const stem = mixHex(mixHex(0x281710, 0x45281c, f * 0.6), 0x5c3624, h * 0.45);
              g.set(ix, iy, iz, stem, 'soil');
            } else {
              const bud = mixHex(mixHex(0x4b2416, 0x7c4026, (f - 0.6) * 1.9), 0xa8603a, h * 0.45);
              g.set(ix, iy, iz, bud, 'endgrain');
            }
          }
        }
      }
    }
    // 4 splayed calyx sepals at f ~ 0.72
    const cx = x0 + ux * (len * 0.72);
    const cy = y0 + uy * (len * 0.72);
    const cz = z0 + uz * (len * 0.72);
    const dirs = [[bx, 0, bz], [-bx, 0, -bz], [wx, wy, wz], [-wx, -wy, -wz]];
    for (const [rx, ry, rz] of dirs) {
      for (let s = 1.0; s <= 2.3; s += 0.5) {
        const ix = Math.round(cx + (rx + ux * 0.45) * s);
        const iy = Math.max(0, Math.round(cy + (ry + uy * 0.45) * s));
        const iz = Math.round(cz + (rz + uz * 0.45) * s);
        const col = mixHex(0x522a19, 0x8e4f2c, hash3(ix, iy, iz, seed + 13));
        g.set(ix, iy, iz, col, 'endgrain');
      }
    }
  };
  addClove(11, 1, 13, 1, 0.25, 0.4, 9.2, 11);
  addClove(19, 1, 11, -0.8, 0.35, 0.75, 9.0, 23);
  addClove(14, 1, 21, 0.45, 0.32, -0.9, 8.8, 37);
  addClove(13, 2, 17, 0.9, 0.42, -0.35, 7.6, 53);
  addClove(18, 2, 18, -0.7, 0.55, -0.5, 7.2, 71);
  // Subtle dark spice dust collar linking contact points at y=0
  for (let z = 12; z <= 19; z++) {
    for (let x = 12; x <= 19; x++) {
      if (Math.hypot(x - 15.5, z - 15.5) < 3.6 && hash3(x, 0, z, 97) > 0.32) {
        g.set(x, 0, z, mixHex(0x2b1911, 0x4f2e1e, hash3(x, 0, z, 103)), 'soil');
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
    subKind: 'spice_dry',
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
  name: '丁香花蕾散粒',
  nameEn: 'Clove Bud Spice Pinch',
  category: 'prop',
  subKind: 'spice_dry',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  buoyancy,
  suggestedRecipeTags,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'micro_garnish', 'spice_dry', 'buoyant_surface']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
