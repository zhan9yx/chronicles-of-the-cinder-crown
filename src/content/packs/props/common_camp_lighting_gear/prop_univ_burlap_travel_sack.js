import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_burlap_travel_sack';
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
    capacity_ml: 18000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'grain_heap',
    rim_y: 0.4125,
    min: Object.freeze([-0.15, 0.025, -0.1375]),
    max: Object.freeze([0.15, 0.40, 0.1375]),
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

function burlapColor(x, y, z, fold) {
  const h = hash3(x, y, z, 19);
  const weave = ((x % 2 === 0 ? 0.08 : -0.06) + (y % 2 === 0 ? 0.06 : -0.05));
  const c = mixHex(0x634b31, 0x997850, clamp(0.45 + fold * 0.35 + weave, 0, 1));
  return mixHex(c, 0xb99a6c, h * 0.32);
}

function ropeColor(x, y, z) {
  const h = hash3(x, y, z, 73);
  const braid = ((x + y + z) % 2 === 0) ? 0.16 : -0.08;
  return mixHex(mixHex(0x8e7238, 0xc9a659, clamp(0.55 + braid, 0, 1)), 0xe5ca82, h * 0.34);
}

function sculpt(g) {
  const cx = 16;
  const cz = 14;
  const height = 35; // 35 * 0.0125 = 0.4375m tall slumped pear-shaped sack

  for (let y = 0; y < height; y++) {
    const f = y / (height - 1);
    // Subtle slump lean to +X
    const leanX = Math.sin(f * Math.PI) * 1.1;
    let rx, rz;
    if (f < 0.72) {
      const belly = Math.sin((f / 0.72) * Math.PI * 0.85);
      rx = 11.2 + belly * 3.4 - (f > 0.35 ? (f - 0.35) * 16.0 : 0);
      rz = 10.0 + belly * 2.8 - (f > 0.35 ? (f - 0.35) * 13.5 : 0);
    } else if (f < 0.80) {
      rx = 6.2;
      rz = 5.4;
    } else {
      const flare = (f - 0.80) / 0.20;
      rx = 6.2 + flare * 3.6;
      rz = 5.4 + flare * 3.0;
    }
    rx = Math.max(5.2, rx);
    rz = Math.max(4.6, rz);

    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - (cx + leanX);
        const dz = z - cz;
        const ang = Math.atan2(dx, dz);
        const ruffle = f >= 0.72 ? Math.sin(ang * 7.0) * 0.72 : Math.sin(ang * 4.0) * 0.45;
        const norm = Math.hypot(dx / (rx + ruffle), dz / (rz + ruffle));

        if (y <= 1) {
          if (norm <= 1.0) g.set(x, y, z, burlapColor(x, y, z, 0.3), 'fabric');
        } else {
          // Deep hollow empty dry sack cavity — thick watertight neck & collar shell (>= 2 solid voxels)
          const innerBand = f >= 0.68 ? 0.66 : 0.74;
          if (norm >= innerBand && norm <= 1.05) {
            const fold = Math.sin(ang * 5.0) * 0.5 + 0.5;
            g.set(x, y, z, burlapColor(x, y, z, fold), 'fabric');
          }
        }
      }
    }
  }

  // Additive +1v proud braided thatch hemp rope tie wrapping continuously outside the cinched neck (y=25..27)
  for (let y = 25; y <= 27; y++) {
    const f = y / (height - 1);
    const leanX = Math.sin(f * Math.PI) * 1.1;
    const rx = 6.2;
    const rz = 5.4;
    for (let a = 0; a < 120; a++) {
      const ang = (a / 120) * Math.PI * 2;
      const ruffle = Math.sin(ang * 7.0) * 0.72;
      const ox = (rx + ruffle) * 1.08 + 0.8;
      const oz = (rz + ruffle) * 1.08 + 0.8;
      const x = Math.round(cx + leanX + Math.sin(ang) * ox);
      const z = Math.round(cz + Math.cos(ang) * oz);
      // Anchor slightly into outer burlap surface + protrude +1v outward (6-connected)
      g.set(x, y, z, ropeColor(x, y, z), 'thatch');
      const ix = Math.round(cx + leanX + Math.sin(ang) * (ox - 0.9));
      const iz = Math.round(cz + Math.cos(ang) * (oz - 0.9));
      g.set(ix, y, iz, ropeColor(ix, y, iz), 'thatch');
    }
  }

  // Knotted hemp rope bow & dangling ends on front neck (y=21..28, z=+Z) connected solidly to proud ring
  const neckLeanX = Math.round(Math.sin((26 / (height - 1)) * Math.PI) * 1.1);
  const kx = cx + neckLeanX;
  const knotZ = cz + 7;
  for (let z = cz + 5; z <= knotZ + 1; z++) {
    g.set(kx, 26, z, ropeColor(kx, 26, z), 'thatch');
    g.set(kx + 1, 26, z, ropeColor(kx + 1, 26, z), 'thatch');
  }
  for (let dy = 0; dy <= 2; dy++) {
    g.set(kx, 25 + dy, knotZ + 1, ropeColor(kx, 25 + dy, knotZ + 1), 'thatch');
    g.set(kx + 1, 25 + dy, knotZ + 1, ropeColor(kx + 1, 25 + dy, knotZ + 1), 'thatch');
  }
  for (let y = 21; y <= 25; y++) {
    g.set(kx - 1, y, knotZ + 1, ropeColor(kx - 1, y, knotZ + 1), 'thatch');
    g.set(kx + 2, y, knotZ + 1, ropeColor(kx + 2, y, knotZ + 1), 'thatch');
  }
  g.set(kx, 25, knotZ + 1, ropeColor(kx, 25, knotZ + 1), 'thatch');
  g.set(kx + 1, 25, knotZ + 1, ropeColor(kx + 1, 25, knotZ + 1), 'thatch');
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(34, 37, 30, VOXEL_SIZE);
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
  name: '扎口粗麻旅行袋',
  nameEn: 'Burlap Travel Sack',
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
