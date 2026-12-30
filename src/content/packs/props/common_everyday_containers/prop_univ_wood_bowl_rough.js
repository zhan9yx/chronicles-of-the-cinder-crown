import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wood_bowl_rough';
export const VOXEL_SIZE = 0.00625;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;
export const defaultRecipe = 'plain_oat_porridge';
export const fluidContainers = Object.freeze([
  {
    "id": "primary_cavity",
    "shape": "hemisphere",
    "capacity_ml": 520,
    "closedShell": true,
    "initialMass": 0,
    "initialVolumeLiters": 0,
    "rim_y": 0.08125,
    "min": [
      -0.075,
      0.0125,
      -0.075
    ],
    "max": [
      0.075,
      0.075,
      0.075
    ],
    "defaultRecipe": "plain_oat_porridge"
  }
].map((c) => Object.freeze(c)));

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
  initialVolumeLiters: 0,
  defaultRecipe: 'plain_oat_porridge',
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
  const cx = 17, cz = 17, H = 13;
  // Hand-adzed faceted thick-walled wooden bowl with bark-tinted rim/base & 100% dry hollow cavity
  for (let y = 0; y <= H; y++) {
    const f = y / H;
    const rCurve = 8.4 + Math.pow(f, 0.62) * 5.8;
    const rIn = y <= 1 ? 0 : Math.max(6.2, rCurve - 2.35);
    const maxR = Math.ceil(rCurve) + 2;
    for (let dz = -maxR; dz <= maxR; dz++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const ang = Math.atan2(dz, dx);
        // Subtle 14-facet hand-adzed outer polygon wobble
        const adze = Math.cos(ang * 14 + y * 0.35) * 0.32;
        const r = Math.hypot(dx, dz);
        const rOut = rCurve + adze;
        if (r > rOut + 0.1) continue;
        if (r < rIn - 0.1) continue;
        const ix = cx + dx, iz = cz + dz;
        const h = hash3(ix, y, iz, 29);
        const ring = Math.sin(r * 2.1 + Math.sin(ang * 2) * 0.5) * 0.5 + 0.5;
        const isRim = y === H || (y === H - 1 && r >= rIn - 0.2 && r <= rIn + 0.9);
        const isFloor = y <= 1;
        if (isRim || isFloor) {
          const endCol = mixHex(mixHex(0x8e5c34, 0xc28b54, ring * 0.72 + (r / 15) * 0.2), 0xd8a66e, h * 0.28);
          g.set(ix, y, iz, endCol, 'endgrain');
        } else {
          const barkTint = y <= 3 ? 0.38 : (r > rOut - 0.85 ? 0.22 : 0);
          const sideGrain = Math.sin(dx * 0.9 + dz * 0.35 + y * 0.22) * 0.5 + 0.5;
          let col = mixHex(0x4c2d17, 0x7e4e29, sideGrain * 0.75 + f * 0.2);
          col = mixHex(col, 0xa86f3e, h * 0.32);
          if (barkTint > 0) col = mixHex(col, 0x382011, barkTint);
          g.set(ix, y, iz, col, 'timber');
        }
      }
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(34, 18, 34, VOXEL_SIZE);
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
    initialVolumeLiters: 0,
    defaultRecipe: 'plain_oat_porridge',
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
  name: '粗刨圆木餐碗',
  nameEn: 'Rough Turned Wooden Bowl',
  category: 'prop',
  subKind: 'wood_tableware',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: 'plain_oat_porridge',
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
