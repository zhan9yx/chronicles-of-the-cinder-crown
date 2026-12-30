import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_open_burlap_grain_sack';
export const VOXEL_SIZE = 0.0125;
export const DEFAULT_RECIPE = 'grain_heap';
export const defaultRecipe = 'grain_heap';
export const dryShell = true;
export const dryShellOnly = true;

const ALLOWED_MATERIALS = Object.freeze(['fabric', 'thatch']);
const WORLD_TAGS = Object.freeze(['prop', 'common_everyday', 'camp_vessel', 'hollow_vessel']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'sack',
    capacity_ml: 22000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'grain_heap',
    rim_y: 0.3625,
    min: Object.freeze([-0.1625, 0.025, -0.15]),
    max: Object.freeze([0.1625, 0.35, 0.15]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['surface', 'hand_r']),
    tags: WORLD_TAGS,
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: 'camp_vessel',
  standardId: 'prop.small',
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: 'grain_heap',
  fluidContainers,
});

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

function groundToZero(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        if (cells[x + y * _strideY + z * _strideZ] >>> 24) {
          minY = y;
          y = dimY; z = dimZ; break;
        }
      }
    }
  }
  if (minY > 0 && minY < dimY) {
    const ng = createCleanGrid(dimX, dimY, dimZ, g.voxelSizeMeters);
    for (let y = minY; y < dimY; y++) {
      for (let z = 0; z < dimZ; z++) {
        for (let x = 0; x < dimX; x++) {
          const v = cells[x + y * _strideY + z * _strideZ];
          const slot = v >>> 24;
          if (!v || slot === 0) continue;
          ng.set(x, y - minY, z, v & 0xffffff, g.materialKeys[slot - 1]);
        }
      }
    }
    return ng;
  }
  return g;
}

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = createCleanGrid(nw, nh, nd, src.voxelSizeMeters * 2);
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = src;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        let pickRgb = 0, pickMat = null, bestCount = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy++) {
          const sy = y * 2 + oy;
          if (sy >= dimY) continue;
          for (let oz = 0; oz < 2; oz++) {
            const sz = z * 2 + oz;
            if (sz >= dimZ) continue;
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox;
              if (sx >= dimX) continue;
              const v = cells[sx + sy * _strideY + sz * _strideZ];
              const slot = v >>> 24;
              if (!v || slot === 0) continue;
              const mk = src.materialKeys[slot - 1];
              const c = (counts.get(mk) || 0) + 1;
              counts.set(mk, c);
              if (c > bestCount) {
                bestCount = c;
                pickMat = mk;
                pickRgb = v & 0xffffff;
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

function burlapColor(x, y, z, isCuff) {
  const h = hash3(x, y, z, 31);
  const weave = ((x % 2 === 0 ? 0.08 : -0.06) + (y % 2 === 0 ? 0.06 : -0.05));
  const a = isCuff ? 0x7b5f3d : 0x5c452b;
  const b = isCuff ? 0xb49263 : 0x94734a;
  return mixHex(mixHex(a, b, clamp(0.45 + weave + h * 0.3, 0, 1)), 0xcfb07e, h > 0.72 ? 0.25 : 0);
}

function stitchColor(x, y, z) {
  const h = hash3(x, y, z, 67);
  return mixHex(mixHex(0x8e7239, 0xc9a85d, h * 0.75), 0xe6cb82, h > 0.75 ? 0.4 : 0.1);
}

function sculpt(g) {
  const cx = 18;
  const cz = 16;
  const bodyH = 26; // body + rolled cuff reaches y=30 (0.375m)

  // Standing wide-open hollow burlap grain sack body (y=0..25)
  for (let y = 0; y < bodyH; y++) {
    const f = y / (bodyH - 1);
    const bulge = Math.sin(f * Math.PI * 0.85) * 1.8;
    const rx = 13.0 + bulge;
    const rz = 11.8 + bulge * 0.85;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dx, dz);
        const crease = Math.sin(ang * 4.0 + f * 1.4) * 0.55;
        const norm = Math.hypot(dx / (rx + crease), dz / (rz + crease * 0.8));

        if (y <= 1) {
          if (norm <= 1.0) g.set(x, y, z, burlapColor(x, y, z, false), 'fabric');
        } else if (norm >= 0.86 && norm <= 1.02) {
          // Stitched side seam hemp thread down left/right flanks
          const isSeam = Math.abs(dz) <= 1 && Math.abs(dx) >= rx * 0.90 && y % 2 === 0;
          g.set(x, y, z, isSeam ? stitchColor(x, y, z) : burlapColor(x, y, z, false), isSeam ? 'thatch' : 'fabric');
        }
      }
    }
  }

  // Chunky folded-over rolled top cuff (y=24..29) revealing wide hollow interior
  for (let y = 24; y <= 29; y++) {
    const f = (y - 24) / 5;
    const outerRx = 15.8 - Math.abs(f - 0.5) * 1.6;
    const outerRz = 14.2 - Math.abs(f - 0.5) * 1.4;
    const innerRx = 12.2;
    const innerRz = 11.0;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const oNorm = Math.hypot(dx / outerRx, dz / outerRz);
        const iNorm = Math.hypot(dx / innerRx, dz / innerRz);
        if (oNorm <= 1.02 && iNorm >= 0.98) {
          const isTrim = y === 24 && oNorm >= 0.95;
          g.set(x, y, z, isTrim ? stitchColor(x, y, z) : burlapColor(x, y, z, true), isTrim ? 'thatch' : 'fabric');
        }
      }
    }
  }

  // Bottom stitched ear lugs on ±X flanks
  for (const side of [-1, 1]) {
    for (let y = 0; y <= 3; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        g.set(cx + side * 14, y, cz + dz, stitchColor(cx + side * 14, y, cz + dz), 'thatch');
        if (y <= 1) {
          g.set(cx + side * 15, y, cz + dz, burlapColor(cx + side * 15, y, cz + dz, false), 'fabric');
        }
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(36, 32, 32, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();

  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  if (typeof opts.inspectGrid === 'function') {
    opts.inspectGrid(g);
  }
  return finish(id, g, opts, {
    category: 'prop',
    subKind: 'camp_vessel',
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
  packId: 'pack_props_common_camp_lighting_gear',
  name: '敞口麻袋空壳',
  nameEn: 'Open Burlap Grain Sack Shell',
  category: 'prop',
  subKind: 'camp_vessel',
  standardId: 'prop.small',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: 'grain_heap',
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  worldTags: WORLD_TAGS,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
