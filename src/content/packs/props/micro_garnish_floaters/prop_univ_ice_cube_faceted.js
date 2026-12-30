import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_ice_cube_faceted';
export const VOXEL_SIZE = 0.00625;
export const buoyancy = Object.freeze({
  density_kg_m3: 917,
  mount_mode: 'buoyant_surface',
  fluidInteraction: true,
});
export const suggestedRecipeTags = Object.freeze(["iced_tea_mint", "coastal_tonic"]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'garnish', 'ice_cube', 'buoyant_surface']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

const ALLOWED_MATERIALS = Object.freeze(["ice", "glass"]);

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
  const cx = 16, cz = 16, cy = 6.2;
  for (let y = 0; y <= 12; y++) {
    for (let z = 8; z <= 24; z++) {
      for (let x = 8; x <= 24; x++) {
        const dx = (x - cx) / 6.6;
        const dy = (y - cy) / 6.1;
        const dz = (z - cz) / 6.6;
        // Asymmetric chamfered octahedral-box blend (beveled facets, not a plain box)
        const boxD = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
        const octD = (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) / 2.02;
        const bevel = Math.abs(dx + dz * 0.45) * 0.22 + Math.abs(dy - dx * 0.25) * 0.14;
        const meltDip = (y >= 10 && Math.hypot(dx, dz) < 0.52) ? 0.18 : 0;
        const d = Math.max(boxD, octD) + bevel * 0.35 + meltDip;
        if (d > 1.04) continue;
        // Skew upper planes subtly like hand-cracked crystal block
        const distSurf = 1.04 - d;
        const h = hash3(x, y, z, 127);
        const crack = Math.abs(Math.sin(x * 0.85 - y * 0.72 + z * 0.55)) < 0.095;
        const edgeFacet = Math.abs(dx) > 0.74 && Math.abs(dz) > 0.74 || y >= 11 || y === 0;
        if (edgeFacet || distSurf < 0.13) {
          const glassCol = mixHex(mixHex(0x9bdcf8, 0xd8f4ff, clamp((y / 12) * 0.65 + (crack ? 0.35 : 0), 0, 1)), 0xf2fbff, h * 0.25);
          g.set(x, y, z, glassCol, 'glass');
        } else {
          const deep = 0x4ca9de;
          const mid = 0x7acdf2;
          const light = 0xc5efff;
          let col = mixHex(deep, mid, clamp(y / 11 + distSurf * 0.3, 0, 1));
          if (crack || h > 0.76) col = mixHex(col, light, crack ? 0.72 : 0.38);
          g.set(x, y, z, col, 'ice');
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
  name: '晶透切面冰块',
  nameEn: 'Faceted Ice Cube',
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
