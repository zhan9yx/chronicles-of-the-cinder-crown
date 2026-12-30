import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_patched_trousers';
export const VOXEL_SIZE = 0.03125;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_full_leg', kneeReinforce: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'legs', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['legs']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'legs',
  hostSlot: 'legs',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['pelvis', 'legs']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
});
export const GARMENT_DESCRIPTOR = garmentMeta;

function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rgb(hex, dr, dg, db) {
  const r = clamp(((hex >>> 16) & 255) + Math.round(dr), 0, 255);
  const g = clamp(((hex >>> 8) & 255) + Math.round(dg), 0, 255);
  const b = clamp((hex & 255) + Math.round(db), 0, 255);
  return (r << 16) | (g << 8) | b;
}

function twillTone(x, y, z, delta = 0) {
  const twill = ((x + y * 2 + z) % 4 - 1.5) * 3.0;
  const s = (y - 9) * 1.4 + (z - 6.5) * 2.5 - Math.abs(x - 8.5) * 1.1 + twill + delta;
  return rgb(0x705c45, s, s * 0.9, s * 0.78);
}

function makeGrid() {
  const W = 18, H = 20, D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const cx = 8.5, cz = 6.5;

  // 1. Sculpted rounded elliptical pelvis & pleated waistband (y = 13..19)
  for (let y = 13; y <= 19; y++) {
    const isBand = y >= 18;
    const rxOut = isBand ? 5.65 : 5.95 - Math.abs(y - 15.5) * 0.1;
    const rzOut = isBand ? 3.95 : 4.25 - Math.abs(y - 15.5) * 0.08;
    const rxIn = 4.25;
    const rzIn = 2.75;
    for (let z = 1; z < D - 1; z++) {
      for (let x = 1; x < W - 1; x++) {
        const dx = x - cx, dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const pleat = !isBand ? Math.sin(ang * 6.0) * 0.15 : 0;
        const dOut = Math.hypot(dx / (rxOut + pleat), dz / (rzOut + pleat * 0.7));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          const boost = y === 19 ? 12 : (y === 18 ? -10 : pleat * 25);
          g.set(x, y, z, twillTone(x, y, z, boost), 'fabric');
        }
      }
    }
  }
  // +1v belt loops around elliptical waistband (y = 18..19)
  for (const angDeg of [25, 155, 215, 270, 325]) {
    const rad = (angDeg * Math.PI) / 180;
    const lx = Math.round(cx + Math.cos(rad) * 5.8);
    const lz = Math.round(cz + Math.sin(rad) * 4.15);
    if (lx >= 1 && lx < W - 1 && lz >= 1 && lz < D - 1) {
      g.set(lx, 18, lz, rgb(0x4f3f2e, 4, 2, 0), 'fabric');
      g.set(lx, 19, lz, rgb(0x5c4a36, 8, 5, 2), 'fabric');
    }
  }
  // Front fly placket ridge (+Z)
  for (let y = 14; y <= 18; y++) {
    g.set(8, y, 11, twillTone(8, y, 11, 8), 'fabric');
  }

  // Curved crotch bridge at y = 12..13 keeping both leg tubes hollow
  for (let z = 4; z <= 9; z++) {
    if (Math.abs(z - cz) <= 2.8) {
      g.set(8, 13, z, twillTone(8, 13, z, -10), 'fabric');
      g.set(9, 13, z, twillTone(9, 13, z, -10), 'fabric');
      if (Math.abs(z - cz) >= 1.6) {
        g.set(8, 12, z, twillTone(8, 12, z, -12), 'fabric');
        g.set(9, 12, z, twillTone(9, 12, z, -12), 'fabric');
      }
    }
  }

  // 2. Twin tapered cylindrical hollow trouser legs (y = 0..13) with rolled ankle cuffs & curved knee patches
  for (const isLeft of [true, false]) {
    for (let y = 0; y <= 13; y++) {
      const t = y / 13;
      const legCx = isLeft ? (5.4 + t * 0.35) : (11.6 - t * 0.35);
      const isCuff = y <= 1;
      // Subtle knee bend forward offset around y = 6..7
      const kneeShiftZ = Math.exp(-Math.pow((y - 6.5) / 2.6, 2)) * 0.45;
      const legCz = cz + kneeShiftZ;
      const rxOut = isCuff ? 2.95 : (2.45 + t * 0.55);
      const rzOut = isCuff ? 3.35 : (2.8 + t * 0.65);
      const rxIn = 1.42 + t * 0.25;
      const rzIn = 1.68 + t * 0.32;
      for (let z = 1; z < D - 1; z++) {
        for (let x = 1; x < W - 1; x++) {
          const dOut = Math.hypot((x - legCx) / rxOut, (z - legCz) / rzOut);
          const dIn = Math.hypot((x - legCx) / rxIn, (z - legCz) / rzIn);
          if (dOut <= 1.0 && dIn >= 1.0) {
            const cuffHighlight = isCuff ? 20 - y * 6 : 0;
            g.set(x, y, z, twillTone(x, y, z, cuffHighlight), 'fabric');
          }
        }
      }

      // +1v curved chamfered knee reinforcement patch wrapping front-knee curve (y = 5..8)
      if (y >= 5 && y <= 8) {
        for (let x = Math.round(legCx - 2); x <= Math.round(legCx + 2); x++) {
          const dx = Math.abs(x - legCx);
          const dy = Math.abs(y - 6.5);
          if (dx + dy * 0.8 <= 2.35) {
            // Find outermost +Z solid voxel on this column and step +1v proud
            let maxZ = -1;
            for (let z = D - 2; z >= 6; z--) {
              if (g.get(x, y, z)) { maxZ = z; break; }
            }
            if (maxZ >= 7 && maxZ + 1 < D) {
              const isStitch = (y === 5 || y === 8 || dx >= 1.4);
              const patchCol = isStitch
                ? rgb(0xa88c68, (y - 6.5) * 4, 2, -2)
                : rgb(0x927653, (y - 6.5) * 5, (x - legCx) * 3, 0);
              g.set(x, y, maxZ + 1, patchCol, 'fabric');
            }
          }
        }
      }
    }
  }

  // 3. Curved +1v hip cargo/patch pockets on outer hips (y = 13..16)
  for (const isLeft of [true, false]) {
    for (let y = 13; y <= 16; y++) {
      for (let z = 5; z <= 8; z++) {
        const px = isLeft ? 2 : 15;
        const innerX = isLeft ? 3 : 14;
        if (g.get(innerX, y, z) && !(y === 13 && (z === 5 || z === 8))) {
          const flap = y === 16 ? 10 : -8;
          g.set(px, y, z, twillTone(px, y, z, flap), 'fabric');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const nx = Math.max(1, Math.ceil(src.dimX / 2));
  const ny = Math.max(1, Math.ceil(src.dimY / 2));
  const nz = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, pitch);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(src.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) {
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        let best = 0;
        outer:
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.get(sx, sy, sz);
                if (v) { best = v; break outer; }
              }
            }
          }
        }
        if (best) dst.set(x, y, z, best & 0xffffff, 'fabric');
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = makeGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'garment',
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}
export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(opts = {}) { return build(ITEM_ID, opts); }

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_child_garments',
  name: '童装耐磨补丁长裤',
  nameEn: 'Child Patched Everyday Trousers',
  category: 'garment',
  slot: 'legs',
  hostSlot: 'legs',
  targetStandard: 'teardown_v7_option3',
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec: FIT_SPEC,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
});
export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
