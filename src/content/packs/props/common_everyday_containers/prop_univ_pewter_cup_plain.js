import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_pewter_cup_plain';
export const VOXEL_SIZE = 0.00625;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;
export const defaultRecipe = 'well_water';
export const fluidContainers = Object.freeze([
  {
    "id": "primary_cavity",
    "shape": "cylinder",
    "capacity_ml": 280,
    "closedShell": true,
    "initialMass": 0,
    "initialVolumeLiters": 0,
    "rim_y": 0.11875,
    "min": [
      -0.04375,
      0.01875,
      -0.04375
    ],
    "max": [
      0.04375,
      0.1125,
      0.04375
    ],
    "defaultRecipe": "well_water"
  }
].map((c) => Object.freeze(c)));

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'metal_tableware']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: 'metal_tableware',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: 'well_water',
  fluidContainers,
});

const ALLOWED_MATERIALS = Object.freeze(["metal"]);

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
  const cx = 11, cz = 11, H = 18;
  // Plain medieval hammered pewter cup: short flared pedestal foot, waist beading, flared rolled lip
  for (let y = 0; y <= H; y++) {
    const f = y / H;
    let rOut = 5.4 + f * 1.7;
    if (y === 0) rOut = 6.5;
    else if (y === 1) rOut = 5.9;
    else if (y === 2) rOut = 5.1;
    else if (y === 3) rOut = 5.3;
    else if (y === 11 || y === 12) rOut += 0.35; // subtle hammered waist band
    else if (y === H) rOut += 0.52; // rolled flared lip
    const rIn = y <= 3 ? 0 : Math.max(4.0, rOut - 1.35);
    const maxR = Math.ceil(rOut) + 1;
    for (let dz = -maxR; dz <= maxR; dz++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const r = Math.hypot(dx, dz);
        if (r > rOut + 0.15) continue;
        if (r < rIn - 0.1) continue;
        const ix = cx + dx, iz = cz + dz;
        const ang = Math.atan2(dz, dx);
        const h = hash3(ix, y, iz, 109);
        // Hammered pewter dimples & vertical sheen banding
        const hammer = Math.sin(ix * 1.9 + y * 1.4) * Math.cos(iz * 1.9 - y * 1.1) * 0.5 + 0.5;
        const sheen = Math.cos(ang - 0.7) * 0.5 + 0.5;
        const dark = 0x5c626b;
        const mid = 0x8b929c;
        const bright = 0xc3c9d1;
        const warmPatina = 0x7b7870;
        let col = mixHex(dark, mid, clamp(0.28 + sheen * 0.45 + hammer * 0.25, 0, 1));
        if (y === H || y === 11 || y === 12 || y === 0) col = mixHex(col, bright, 0.36 + sheen * 0.22);
        else if (r <= rIn + 0.7 && y > 3) col = mixHex(col, dark, 0.32);
        else col = mixHex(col, warmPatina, h * 0.28);
        col = mixHex(col, h > 0.65 ? 0xd4dae2 : 0x4f545c, Math.abs(h - 0.5) * 0.35);
        g.set(ix, y, iz, col, 'metal');
      }
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(22, 22, 22, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'prop',
    subKind: 'metal_tableware',
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: 'well_water',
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
  name: '素面铅锡水杯',
  nameEn: 'Plain Pewter Cup',
  category: 'prop',
  subKind: 'metal_tableware',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: 'well_water',
  fluidContainers,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'metal_tableware']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
