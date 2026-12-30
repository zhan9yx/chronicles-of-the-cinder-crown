import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_plain_tin_oil_flask';
export const VOXEL_SIZE = 0.00625;
export const DEFAULT_RECIPE = 'lamp_oil';
export const defaultRecipe = 'lamp_oil';
export const dryShell = true;
export const dryShellOnly = true;

// Remap oil flask coating/contents to canonical 'glaze' (never 'oil'); interior remains 100% dry hollow
const ALLOWED_MATERIALS = Object.freeze(['iron', 'glaze']);
const WORLD_TAGS = Object.freeze(['prop', 'common_everyday', 'lighting_vessel', 'hollow_vessel']);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'bottle',
    capacity_ml: 500,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'lamp_oil',
    rim_y: 0.20,
    min: Object.freeze([-0.068, 0.0125, -0.044]),
    max: Object.freeze([0.068, 0.1938, 0.044]),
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
  subKind: 'lighting_vessel',
  standardId: 'prop.small',
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: 'lamp_oil',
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

function tinColor(x, y, z, seam) {
  const h = hash3(x, y, z, 23);
  const sheen = Math.sin(x * 0.45 + y * 0.25) * 0.5 + 0.5;
  const dark = seam ? 0x3b4047 : 0x5c636d;
  const mid = seam ? 0x626a74 : 0x8d959f;
  const hi = 0xc5ccd4;
  let c = mixHex(dark, mid, clamp(0.45 + sheen * 0.35, 0, 1));
  return mixHex(c, hi, h > 0.72 ? 0.45 : h * 0.25);
}

function glazeColor(x, y, z) {
  const h = hash3(x, y, z, 67);
  return mixHex(mixHex(0x1f2524, 0x333e3a, h * 0.75), 0x55635d, h > 0.7 ? 0.5 : 0.14);
}

function drawSeg6(g, a, b, colorFn, mat) {
  const steps = Math.max(1, Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) + Math.abs(b[2] - a[2]));
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const sx = Math.round(a[0] + (b[0] - a[0]) * f);
    const sy = Math.round(a[1] + (b[1] - a[1]) * f);
    const sz = Math.round(a[2] + (b[2] - a[2]) * f);
    g.set(sx, sy, sz, colorFn(sx, sy, sz), mat);
    g.set(sx + 1, sy, sz, colorFn(sx + 1, sy, sz), mat);
  }
}

function sculpt(g) {
  const cx = 13;
  const cz = 10;

  // Flattened oval tin camp oil flask hollow shell (y=0..25)
  for (let y = 0; y <= 25; y++) {
    const f = y / 25;
    let rx, rz;
    if (y <= 1) {
      rx = 9.2;
      rz = 5.8;
    } else if (f < 0.72) {
      const swell = Math.sin((f / 0.72) * Math.PI * 0.65);
      rx = 9.2 + swell * 1.9;
      rz = 5.8 + swell * 1.6;
    } else {
      const t = (f - 0.72) / 0.28;
      rx = 10.9 - t * 6.8;
      rz = 7.2 - t * 3.4;
    }
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const norm = Math.hypot(dx / rx, dz / rz);
        if (y <= 1) {
          if (norm <= 1.0) g.set(x, y, z, tinColor(x, y, z, y === 1), 'iron');
        } else {
          const innerMin = y >= 21 ? 0.68 : 0.80;
          if (norm >= innerMin && norm <= 1.04) {
            const isSeam = Math.abs(dz) <= 0.7 && Math.abs(dx) >= rx * 0.86;
            const isShoulder = y >= 20 && y <= 25;
            if (isShoulder && !isSeam) {
              g.set(x, y, z, glazeColor(x, y, z), 'glaze');
            } else {
              g.set(x, y, z, tinColor(x, y, z, isSeam), 'iron');
            }
          }
        }
      }
    }
  }

  // Open hollow narrow pouring neck (y=26..33, cavity completely empty!)
  for (let y = 26; y <= 33; y++) {
    const isLip = y === 33;
    const outerR = isLip ? 4.3 : 3.6;
    const innerR = 2.0;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= innerR && d <= outerR) {
          g.set(x, y, z, y === 26 ? glazeColor(x, y, z) : tinColor(x, y, z, isLip), y === 26 ? 'glaze' : 'iron');
        }
      }
    }
  }

  // Short connected side strap/chain tethering an unstoppered tin cap on +X side
  const tetherPts = [
    [cx + 3, 29, cz],
    [cx + 7, 29, cz],
    [cx + 8, 25, cz],
    [cx + 10, 22, cz],
  ];
  for (let i = 0; i < tetherPts.length - 1; i++) {
    drawSeg6(g, tetherPts[i], tetherPts[i + 1], (x, y, z) => tinColor(x, y, z, true), 'iron');
  }
  // Unstoppered tin cap hanging at (cx+10, 18..22, cz)
  for (let y = 18; y <= 22; y++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= 2.3) {
          if (y < 22 && d < 1.1) continue;
          g.set(cx + 10 + dx, y, cz + dz, tinColor(cx + 10 + dx, y, cz + dz, y === 22), 'iron');
        }
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(28, 35, 22, VOXEL_SIZE);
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
    subKind: 'lighting_vessel',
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
  name: '旧铁皮扁灯油壶',
  nameEn: 'Plain Tin Oil Flask',
  category: 'prop',
  subKind: 'lighting_vessel',
  standardId: 'prop.small',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: 'lamp_oil',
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
