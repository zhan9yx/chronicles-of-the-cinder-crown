import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wood_trencher_flat';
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
  // Medieval farmhouse rectangular hardwood trencher (35 x 25 x 5 voxels @ 0.008m = 0.28 x 0.20 x 0.04m)
  const x0 = 2, x1 = 36, z0 = 2, z1 = 26;
  for (let y = 0; y <= 5; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        // Beveled outer corners and sloped base apron
        const cornerD = Math.max(0, 2 - Math.min(x - x0, x1 - x)) + Math.max(0, 2 - Math.min(z - z0, z1 - z));
        if (cornerD >= 3) continue;
        if (y === 0 && (x === x0 || x === x1 || z === z0 || z === z1)) continue;

        const inMainWell = x >= 5 && x <= 26 && z >= 5 && z <= 23;
        const inSaltWell = Math.hypot(x - 31.2, z - 8.5) <= 2.9;
        const inOuterWall = !(inMainWell || inSaltWell);

        // Carve recessed main basin (y >= 3) and smaller deeper salt well (y >= 3)
        if (y >= 3 && (inMainWell || inSaltWell)) {
          // Slight curved inner lip at y === 3
          if (y === 3 && inMainWell && (x === 5 || x === 26 || z === 5 || z === 23)) {
            // keep beveled shoulder
          } else {
            continue;
          }
        }
        // Subtle chamfer on top rim outer edge
        if (y === 5 && (x === x0 || x === x1 || z === z0 || z === z1)) continue;

        const h = hash3(x, y, z, 61);
        const plankGrain = Math.sin(z * 1.15 + Math.sin(x * 0.22) * 1.3) * 0.5 + 0.5;
        const isEndCut = (x <= x0 + 1 || x >= x1 - 1) || (y === 2 && (inMainWell || inSaltWell));
        if (isEndCut) {
          const endCol = mixHex(mixHex(0x8c5933, 0xc08a54, plankGrain * 0.72), 0xd4a26a, h * 0.25);
          g.set(x, y, z, endCol, 'endgrain');
        } else {
          const dark = 0x52321a;
          const mid = 0x85532c;
          const light = 0xb27944;
          let col = mixHex(dark, mid, plankGrain * 0.75 + (y / 5) * 0.22);
          if (inOuterWall && y >= 4) col = mixHex(col, light, 0.28 + h * 0.25);
          else col = mixHex(col, light, h * 0.22);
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
  let g = createCleanGrid(40, 9, 30, VOXEL_SIZE);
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
  name: '方槽硬木餐盘',
  nameEn: 'Carved Wooden Trencher',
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
