import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_linen_food_wrap';
export const VOXEL_SIZE = 0.008;
export const fluidContainers = Object.freeze([]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'travel_wrap']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});
export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'travel_wrap',
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  fluidSources: Object.freeze([]),
});

function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
function lerp(a, b, t) { return a + (b - a) * t; }
function rgbInt(r, g, b) {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return (cr << 16) | (cg << 8) | cb;
}
function lerpHex(c0, c1, t) {
  const k = clamp01(t);
  return rgbInt(
    lerp((c0 >> 16) & 255, (c1 >> 16) & 255, k),
    lerp((c0 >> 8) & 255, (c1 >> 8) & 255, k),
    lerp(c0 & 255, c1 & 255, k),
  );
}
function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function downsample2x(src, pitch) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, pitch * 2);
  dst.materialKeys = [];
  dst._matIndexByKey = new Map();
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let best = null;
        let bestCount = 0;
        const counts = new Map();
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (!src.inBounds(sx, sy, sz)) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v || (v >>> 24) === 0) continue;
              const cnt = (counts.get(v) || 0) + 1;
              counts.set(v, cnt);
              if (cnt > bestCount) { bestCount = cnt; best = v; }
            }
          }
        }
        if (best !== null) {
          const slot = best >>> 24;
          dst.set(x, y, z, best & 0xFFFFFF, src.materialKeys[slot - 1]);
        }
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function sculptAsset(g) {
  const cx = 15.5, cz = 15.5;
  // Plump gathered cloth parcel body (y=0..12, span ~0.184m)
  for (let y = 0; y <= 12; y += 1) {
    const ty = y / 12;
    const belly = Math.sin(ty * Math.PI * 0.88 + 0.16);
    const pinch = ty > 0.72 ? 1.0 - (ty - 0.72) * 1.95 : 1.0;
    const rx = 10.6 * belly * pinch;
    const rz = 9.8 * belly * pinch;
    for (let z = 3; z <= 28; z += 1) {
      for (let x = 3; x <= 28; x += 1) {
        const dx = (x - cx) / Math.max(1.2, rx);
        const dz = (z - cz) / Math.max(1.2, rz);
        const angle = Math.atan2(dz, dx);
        // Diagonal folded cloth corner pleats
        const fold = 0.09 * Math.sin(angle * 4 + ty * 1.2);
        const d = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dz), 2.3) + fold;
        if (d > 1.0) continue;
        const n = hash3(x, y, z);
        const weave = ((x + y) & 1) === 0 ? 0.12 : 0;
        const shade = lerpHex(0xb8a68a, 0xe8dcc4, ty * 0.4 + n * 0.45 + weave);
        g.set(x, y, z, shade, 'fabric');
      }
    }
  }
  // Tied double rabbit-ear cloth knots flaring outward at top (y=11..18)
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      const ex = cx + s * (1.2 + 5.6 * t);
      const ey = 11.2 + 6.4 * Math.sin(t * Math.PI * 0.78);
      const ez = cz + s * 0.8 * Math.sin(t * Math.PI);
      const r = lerp(1.9, 1.3, t) + 0.5 * Math.sin(t * Math.PI);
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dx, dy, dz) > r) continue;
            const vx = Math.round(ex + dx), vy = Math.round(ey + dy), vz = Math.round(ez + dz);
            const n = hash3(vx, vy, vz);
            g.set(vx, vy, vz, lerpHex(0xc4b397, 0xefe5d0, n * 0.6 + t * 0.3), 'fabric');
          }
        }
      }
    }
  }

  // Additive 3D relief pass: raised (+1 voxel proud) wheat-straw twine cords, waist cinch & knot bow
  const hasFabricNeighbor = (x, y, z) => {
    for (const [ox, oy, oz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const nx = x + ox, ny = y + oy, nz = z + oz;
      if (!g.inBounds(nx, ny, nz)) continue;
      const c = g.get(nx, ny, nz);
      if (c && g.materialKeys[(c >>> 24) - 1] === 'fabric') return true;
    }
    return false;
  };
  const cordVoxels = [];
  for (let y = 0; y <= 11; y += 1) {
    const isWaist = y === 9 || y === 10;
    for (let z = 1; z <= 30; z += 1) {
      for (let x = 1; x <= 30; x += 1) {
        if (g.get(x, y, z)) continue;
        const isCross = (Math.abs(x - cx) <= 1.05 || Math.abs(z - cz) <= 1.05) && y <= 10;
        if (!isWaist && !isCross) continue;
        if (hasFabricNeighbor(x, y, z)) {
          cordVoxels.push([x, y, z]);
        }
      }
    }
  }
  for (const [x, y, z] of cordVoxels) {
    const n = hash3(x, y, z);
    const twist = ((x + y + z) & 1) === 0 ? 0.14 : 0;
    g.set(x, y, z, lerpHex(0x9e773e, 0xdcba74, n * 0.55 + twist), 'thatch');
  }
  // Raised front waist knot & small straw bow tails anchored directly onto the +Z waist cinch
  let frontZ = 20;
  for (let z = 30; z >= 18; z -= 1) {
    const c = g.get(Math.round(cx), 9, z);
    if (c) { frontZ = z; break; }
  }
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const kx = Math.round(cx + dx), ky = 9 + dy, kz = Math.min(30, frontZ + 1);
      if (g.inBounds(kx, ky, kz)) {
        g.set(kx, ky, kz, lerpHex(0x8f6934, 0xe2c37d, hash3(kx, ky, kz) * 0.65), 'thatch');
      }
    }
  }
  for (const s of [-1, 1]) {
    const tx = Math.round(cx + s * 2);
    if (g.inBounds(tx, 8, Math.min(30, frontZ + 1))) {
      g.set(tx, 8, Math.min(30, frontZ + 1), lerpHex(0xa88246, 0xd9b772, hash3(tx, 8, frontZ)), 'thatch');
    }
    if (g.inBounds(tx, 9, Math.min(30, frontZ))) {
      g.set(tx, 9, Math.min(30, frontZ), lerpHex(0xa88246, 0xd9b772, hash3(tx, 9, frontZ)), 'thatch');
    }
  }
  g.pruneFloatingVoxels();
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object' ? idOrOpts : maybeOpts) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);
  const g0 = grid(32, 24, 32, VOXEL_SIZE);
  g0.materialKeys = [];
  g0._matIndexByKey = new Map();
  sculptAsset(g0);
  const target = lod >= 1 ? downsample2x(g0, VOXEL_SIZE) : g0;
  return finish(resolvedId, target, ctx, {
    voxelSizeMeters: target.voxelSizeMeters ?? (lod >= 1 ? VOXEL_SIZE * 2 : VOXEL_SIZE),
    materialKeys: Object.freeze(['fabric', 'thatch']),
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
    fluidContainers,
    fluidSources: Object.freeze([]),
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
  name: '麻布捆包干粮',
  nameEn: 'Linen Food Wrap Parcel',
  category: 'prop',
  subKind: 'travel_wrap',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: Object.freeze(['fabric', 'thatch']),
  atomicSpec,
  furnishingMeta,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'travel_wrap']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
