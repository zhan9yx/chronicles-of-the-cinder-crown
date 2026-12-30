import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_pewter_tankard_lid';
export const VOXEL_SIZE = 0.00625;
export const defaultRecipe = 'amber_tavern_ale';
export const initialVolumeLiters = 0;
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 520,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'amber_tavern_ale',
    rim_y: 0.14375,
    min: Object.freeze([-0.044, 0.0125, -0.044]),
    max: Object.freeze([0.044, 0.14375, 0.044]),
  }),
]);
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'metal_tableware']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});
export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'metal_tableware',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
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
  const cx = 14.5, cz = 16.5;
  // Slightly tapered hollow pewter tankard body (y=0..23 -> 0.15m tall, base diam ~0.1125m)
  for (let y = 0; y <= 23; y += 1) {
    const t = y / 23;
    const isFoot = y <= 2;
    const isBandLow = y === 4 || y === 5;
    const isBandHigh = y === 17 || y === 18;
    const isRim = y === 23;
    const outerR = (isFoot ? 8.8 - y * 0.35 : lerp(7.9, 6.9, t)) + (isBandLow || isBandHigh || isRim ? 0.55 : 0);
    const innerR = y <= 1 ? -1 : lerp(6.3, 5.5, t);
    for (let z = 4; z <= 29; z += 1) {
      for (let x = 4; x <= 26; x += 1) {
        const dx = x - cx, dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR || r <= innerR) continue;
        const n = hash3(x, y, z);
        const angle = Math.atan2(dz, dx);
        const brush = 0.5 + 0.5 * Math.sin(angle * 8 + y * 0.18);
        if (isBandLow || isBandHigh) {
          const c = lerpHex(0x6c727a, 0xa2a9b2, brush * 0.55 + n * 0.45);
          g.set(x, y, z, c, 'metal');
        } else if (isRim) {
          const c = lerpHex(0x9aa2ac, 0xc9d0d8, n * 0.55 + brush * 0.45);
          g.set(x, y, z, c, 'metal');
        } else if (r <= innerR + 0.85 && y >= 2) {
          const c = lerpHex(0x555b63, 0x7b828c, n * 0.65 + t * 0.35);
          g.set(x, y, z, c, 'metal');
        } else {
          const patina = clamp01(1 - t) * 0.25;
          const c = lerpHex(0x7c838c, 0xb8c0ca, brush * 0.4 + n * 0.4 + t * 0.2 - patina);
          g.set(x, y, z, c, 'metal');
        }
      }
    }
  }
  // S-scroll pewter strap handle on +X side (y=4..22)
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const hy = lerp(4, 21.5, t);
    const bulge = 5.4 * Math.sin(t * Math.PI) + 1.1 * Math.sin(t * Math.PI * 2);
    const hx = cx + lerp(7.6, 6.8, t) + bulge;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 0; dx += 1) {
        const vx = Math.round(hx + dx), vy = Math.round(hy), vz = Math.round(cz + dz);
        const n = hash3(vx, vy, vz);
        g.set(vx, vy, vz, lerpHex(0x6e757e, 0xaab2bc, n * 0.65 + Math.abs(dz) * 0.2), 'metal');
      }
    }
  }
  // Dark forged-iron hinge block + thumb-lever at top of handle
  for (let z = 14; z <= 19; z += 1) {
    for (let y = 21; y <= 24; y += 1) {
      for (let x = 21; x <= 24; x += 1) {
        const n = hash3(x, y, z);
        g.set(x, y, z, lerpHex(0x2d3036, 0x4e545e, n * 0.7 + (y === 24 ? 0.2 : 0)), 'iron');
      }
    }
  }
  // Hinged domed pewter lid tilted open ~60 deg backward over the +X hinge
  const hx0 = 21.5, hy0 = 23.0;
  const ang = -1.04; // ~60 deg open toward +X / +Y
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let lz = -7; lz <= 7; lz += 1) {
    for (let lx = -14; lx <= 0; lx += 1) {
      const dr = Math.hypot(lx + 7.0, lz);
      if (dr > 7.2) continue;
      const domeH = 2.4 * Math.max(0, 1 - (dr / 7.2) ** 2);
      for (let th = 0; th <= 1.2; th += 0.6) {
        const ly = domeH + th;
        const wx = Math.round(hx0 + lx * ca - ly * sa);
        const wy = Math.round(hy0 + lx * sa + ly * ca);
        const wz = Math.round(cz + lz);
        if (!g.inBounds(wx, wy, wz)) continue;
        const n = hash3(wx, wy, wz);
        const rim = dr > 5.8;
        const c = rim
          ? lerpHex(0x6c737c, 0x9aa2ad, n * 0.7)
          : lerpHex(0x88909a, 0xc9d1da, n * 0.55 + clamp01(domeH / 2.4) * 0.45);
        g.set(wx, wy, wz, c, 'metal');
      }
    }
  }
  // Small iron finial knob on outer apex of opened lid
  {
    const lx = -7.0, ly = 3.8;
    const fx = Math.round(hx0 + lx * ca - ly * sa);
    const fy = Math.round(hy0 + lx * sa + ly * ca);
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;
          g.set(fx + dx, fy + dy, Math.round(cz + dz), lerpHex(0x32363c, 0x585f6a, hash3(fx + dx, fy + dy, dz)), 'iron');
        }
      }
    }
  }
  g.pruneFloatingVoxels();
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object' ? idOrOpts : maybeOpts) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);
  const g0 = grid(34, 38, 34, VOXEL_SIZE);
  g0.materialKeys = [];
  g0._matIndexByKey = new Map();
  sculptAsset(g0);
  const target = lod >= 1 ? downsample2x(g0, VOXEL_SIZE) : g0;
  return finish(resolvedId, target, ctx, {
    voxelSizeMeters: target.voxelSizeMeters ?? (lod >= 1 ? VOXEL_SIZE * 2 : VOXEL_SIZE),
    materialKeys: Object.freeze(['metal', 'iron']),
    atomicSpec,
    furnishingMeta,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe,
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
  name: '旧锡带盖酒杯',
  nameEn: 'Plain Lidded Pewter Tankard',
  category: 'prop',
  subKind: 'metal_tableware',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: Object.freeze(['metal', 'iron']),
  atomicSpec,
  furnishingMeta,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'metal_tableware']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
