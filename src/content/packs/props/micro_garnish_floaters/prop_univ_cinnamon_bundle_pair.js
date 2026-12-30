import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_cinnamon_bundle_pair';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({
  density_kg_m3: 650,
  mount_mode: 'rim_clip',
  fluidInteraction: true,
});
export const suggestedRecipeTags = Object.freeze(["mulled_wine_spice", "spiced_tea"]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'spice_dry', 'rim_clip']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

const ALLOWED_MATERIALS = Object.freeze(["timber", "fabric"]);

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
  // Paired hollow rolled cinnamon quills tied with braided hemp twine & knot
  const drawQuill = (baseX, baseY, yaw, seed) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (let u = -9; u <= 9; u += 0.5) {
      const f = (u + 9) / 18;
      for (let t = 0; t <= Math.PI * 2; t += 0.25) {
        for (const rr of [2.1, 2.7]) {
          // Open C-curl hollow scroll
          if (t > 1.2 && t < 1.95) continue;
          const lx = Math.cos(t) * rr;
          const ly = Math.sin(t) * rr;
          const x = Math.round(baseX + sy * u + cy * lx);
          const y = Math.max(0, Math.round(baseY + ly));
          const z = Math.round(16 + cy * u - sy * lx);
          const h = hash3(x, y, z, seed);
          const stripe = Math.sin(u * 0.75 + t * 3.0) * 0.5 + 0.5;
          const col = mixHex(mixHex(0x4a2413, 0x824121, stripe * 0.7 + f * 0.2), 0xb26736, h * 0.42);
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  };
  drawQuill(13.2, 2.7, -0.14, 17);
  drawQuill(18.6, 2.7, 0.14, 31);
  // Central braided twine band wrapping both quills tightly
  for (let z = 14; z <= 17; z++) {
    const twist = (z % 2 === 0) ? 0.22 : -0.12;
    for (let a = 0; a < Math.PI * 2; a += 0.12) {
      const rx = 5.9, ry = 3.35;
      const x = Math.round(15.9 + Math.cos(a) * rx);
      const y = Math.max(0, Math.round(2.7 + Math.sin(a) * ry));
      const h = hash3(x, y, z, 83);
      const cordCol = mixHex(mixHex(0x9c7f52, 0xcab07e, (Math.sin(a * 6 + z * 1.8) * 0.5 + 0.5) * 0.75 + twist), 0xe2ca98, h * 0.22);
      g.set(x, y, z, cordCol, 'fabric');
    }
  }
  // Raised twine knot & two short tail ends on top
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = 15; dz <= 16; dz++) {
      g.set(16 + dx, 6, dz, mixHex(0xb89c6c, 0xdcc290, hash3(16 + dx, 6, dz, 91)), 'fabric');
    }
  }
  g.set(15, 7, 15, 0xc9ae7c, 'fabric');
  g.set(14, 8, 14, 0xd8bf8d, 'fabric');
  g.set(17, 7, 16, 0xbea170, 'fabric');
  g.set(18, 8, 17, 0xd4ba88, 'fabric');
  // Grounded contact pad under wrap
  for (let x = 13; x <= 19; x++) {
    g.set(x, 0, 15, mixHex(0x8e7248, 0xb29664, hash3(x, 0, 15, 97)), 'fabric');
    g.set(x, 0, 16, mixHex(0x967a4e, 0xbca06d, hash3(x, 0, 16, 99)), 'fabric');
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
  name: '双支肉桂香料束',
  nameEn: 'Paired Cinnamon Stick Bundle',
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
  worldTags: Object.freeze(['prop', 'micro_garnish', 'spice_dry', 'rim_clip']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
