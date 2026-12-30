/**
 * @file src/content/packs/wardrobe/v7_elder_garments/grm_univ_elder_matron_apron_dress.js
 * V7-PRESET-04 Slice 2: Elder Matron Apron Gown.
 * Rule #11 pure-human clamp: allowedRaces strictly ['human'].
 */
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_elder_matron_apron_dress';
export const VOXEL_SIZE = 0.03125;

const SLOT = 'outfit';
const MATERIAL_KEYS = Object.freeze(['fabric']);
const FIT_SPEC = Object.freeze({ ankleLength: true, broadWaistTie: true });
export const allowedAgeCohorts = Object.freeze(['middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['female']);
export const allowedRaces = Object.freeze(['human']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', 'teardown_v7_option3', 'elder_cohort']),
    mounts: Object.freeze([SLOT]),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['torso_core', 'pelvis_hip', 'thigh_upper']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function gownShade(x, y, z, pleat, heightT) {
  const weave = Math.sin(x * 1.15 + y * 0.9 + z * 1.05) * 0.5 + 0.5;
  const dark = 0x3b4958;
  const mid = 0x55687a;
  const light = 0x73889a;
  let c = mixHex(dark, mid, clamp(0.28 + pleat * 0.45 + weave * 0.27, 0, 1));
  c = mixHex(c, light, clamp(heightT * 0.36 + pleat * 0.28 - 0.16, 0, 1));
  return c;
}

function apronShade(x, y, z, pleat) {
  const weave = Math.sin(x * 1.6 - y * 1.1 + z * 1.4) * 0.5 + 0.5;
  const dark = 0xb8aa92;
  const mid = 0xd6c9b2;
  const light = 0xece3d2;
  let c = mixHex(dark, mid, clamp(0.32 + pleat * 0.4 + weave * 0.28, 0, 1));
  c = mixHex(c, light, clamp((y / 28) * 0.32 + pleat * 0.25 - 0.12, 0, 1));
  return c;
}

function sashShade(x, y, z) {
  const weave = Math.sin(x * 1.4 + y * 1.7 + z * 1.2) * 0.5 + 0.5;
  return mixHex(0x8e7c64, 0xc9b99e, clamp(0.3 + weave * 0.5 + (y - 23) * 0.08, 0, 1));
}

function buildItemGrid() {
  const W = 28;
  const H = 40;
  const D = 22;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 13.5;
  const cz = 10.5;

  // Ankle-length flared pleated hollow skirt and sculpted elder bodice (y = 0..37)
  for (let y = 0; y <= 37; y++) {
    let rxOut, rzOut;
    if (y <= 23) {
      // Gently flared ankle-length skirt tapering toward waist
      const t = y / 23;
      rxOut = 10.2 - t * 3.1;
      rzOut = 8.4 - t * 2.55;
    } else if (y <= 33) {
      // Relaxed elder bodice broadening slightly to shoulders
      const t = (y - 23) / 10;
      rxOut = 7.1 + Math.sin(t * Math.PI * 0.65) * 1.15;
      rzOut = 5.85 + Math.sin(t * Math.PI * 0.85) * 0.55;
    } else {
      // Sloped rounded shoulder dome narrowing into neck opening
      const t = (y - 33) / 4;
      rxOut = 8.25 - t * 4.45;
      rzOut = 5.95 - t * 2.65;
    }

    const wall = y <= 2 ? 1.55 : y >= 33 ? 1.45 : 1.35;
    const rxIn = Math.max(1.8, rxOut - wall);
    const rzIn = Math.max(1.6, rzOut - wall);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const pleatAmp = y <= 23 ? (1 - y / 23) * 0.52 + 0.14 : 0.08;
        const pleat = Math.sin(ang * 14.0) * 0.5 + 0.5;
        const rModOut = 1.0 + (pleat - 0.5) * (pleatAmp / Math.max(4, rxOut));
        const dOut = Math.hypot(dx / (rxOut * rModOut), dz / (rzOut * rModOut));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);

        if (dOut <= 1.0 && dIn >= 1.0) {
          // Soft curved neck opening at top center
          if (y === 37 && Math.hypot(dx / 3.0, dz / 2.5) < 1.0) continue;
          // Subtle front hem trim wave at y = 0..1
          if (y <= 1) {
            g.set(x, y, z, mixHex(0x2f3b47, 0x4c5d6f, pleat * 0.65 + (y * 0.25)), 'fabric');
          } else {
            g.set(x, y, z, gownShade(x, y, z, pleat, y / 37), 'fabric');
          }
        }
      }
    }
  }

  // Soft curved standing collar rim at neckline (y = 37..38)
  for (let y = 37; y <= 38; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / 4.2, dz / 3.4);
        const dIn = Math.hypot(dx / 2.7, dz / 2.15);
        if (dOut <= 1.0 && dIn >= 1.0) {
          const n = Math.sin(x * 1.4 + z * 1.3 + y) * 0.5 + 0.5;
          g.set(x, y, z, mixHex(0xc8baa0, 0xe9dfcd, n * 0.7 + (y - 37) * 0.3), 'fabric');
        }
      }
    }
  }

  // Sloped hollow cylindrical three-quarter sleeves (left & right)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 9; s++) {
      const t = s / 9;
      const scx = cx + side * (7.35 + t * 5.15);
      const scy = 33.4 - t * 8.2;
      const scz = cz + t * 0.6;
      const rOut = 2.65 - t * 0.55;
      const rIn = rOut - 1.15;
      for (let y = Math.floor(scy - rOut - 1); y <= Math.ceil(scy + rOut + 1); y++) {
        for (let z = Math.floor(scz - rOut - 1); z <= Math.ceil(scz + rOut + 1); z++) {
          for (let x = Math.floor(scx - rOut - 1); x <= Math.ceil(scx + rOut + 1); x++) {
            if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;
            const d = Math.hypot(x - scx, y - scy, z - scz);
            if (d <= rOut && d >= rIn) {
              const pleat = Math.sin((y + s) * 1.3 + z * 0.9) * 0.5 + 0.5;
              const isCuff = s >= 8;
              const col = isCuff
                ? mixHex(0xc7b9a1, 0xe8decc, pleat * 0.65)
                : gownShade(x, y, z, pleat, y / 37);
              g.set(x, y, z, col, 'fabric');
            }
          }
        }
      }
    }
  }

  // Wraparound curved front apron panel facing +Z (y = 5..31)
  for (let y = 5; y <= 31; y++) {
    const isBib = y >= 24;
    const t = y <= 23 ? y / 23 : (y - 24) / 7;
    const baseRx = isBib ? 7.1 + Math.sin(t * Math.PI * 0.65) * 1.15 : 10.2 - t * 3.1;
    const baseRz = isBib ? 5.85 + Math.sin(t * Math.PI * 0.85) * 0.55 : 8.4 - t * 2.55;
    const rx = baseRx + 0.9;
    const rz = baseRz + 0.95;
    const maxAng = isBib ? 0.52 - t * 0.14 : 1.05 - t * 0.16;

    for (let z = Math.floor(cz); z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz <= 0) continue;
        // Angle from +Z center axis
        const ang = Math.atan2(Math.abs(dx), dz);
        if (ang > maxAng) continue;
        const dOut = Math.hypot(dx / rx, dz / rz);
        const dIn = Math.hypot(dx / (baseRx - 0.1), dz / (baseRz - 0.1));
        if (dOut <= 1.02 && dIn >= 0.96) {
          const pleat = Math.sin(ang * 16.0) * 0.5 + 0.5;
          const isTrim = y === 5 || y === 6 || y === 31 || ang > maxAng - 0.1;
          const col = isTrim
            ? mixHex(0xd9ceb8, 0xf2ead9, pleat * 0.5)
            : apronShade(x, y, z, pleat);
          g.set(x, y, z, col, 'fabric');
        }
      }
    }
  }

  // Broad wraparound waist sash (y = 22..24) + 3D knotted bow on -Z back
  for (let y = 22; y <= 24; y++) {
    const t = y / 23;
    const rx = 10.2 - Math.min(1, t) * 3.1 + 1.05;
    const rz = 8.4 - Math.min(1, t) * 2.55 + 1.1;
    const rxIn = rx - 1.65;
    const rzIn = rz - 1.65;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / rx, dz / rz);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.0 && dIn >= 1.0) {
          g.set(x, y, z, sashShade(x, y, z), 'fabric');
        }
      }
    }
  }

  // Rear 3D sash bow knot & draped twin tails (-Z)
  for (let y = 21; y <= 25; y++) {
    for (let x = 11; x <= 16; x++) {
      const bz = Math.round(cz - 6.8);
      if (bz >= 0 && Math.hypot((x - cx) / 1.4, (y - 23) / 1.4) <= 1.0) {
        g.set(x, y, bz, sashShade(x, y, bz), 'fabric');
        if (bz - 1 >= 0) g.set(x, y, bz - 1, mixHex(0xa8967c, 0xd8cab2, (y - 21) / 4), 'fabric');
      }
    }
  }
  for (const side of [-1, 1]) {
    // Bow loop
    for (let s = 0; s <= 4; s++) {
      const lx = Math.round(cx + side * (1.5 + s * 0.85));
      const lyTop = 24 + (s <= 2 ? 1 : 0);
      const lyBot = 22;
      const lz = Math.round(cz - 7.3 - (s === 2 ? 0.8 : 0.2));
      if (lx >= 0 && lx < W && lz >= 0 && lz < D) {
        g.set(lx, lyTop, lz, sashShade(lx, lyTop, lz), 'fabric');
        g.set(lx, lyBot, lz, sashShade(lx, lyBot, lz), 'fabric');
        g.set(lx, 23, Math.max(0, lz - 1), mixHex(0xb8a68c, 0xdfd3be, 0.55), 'fabric');
      }
    }
    // Draped tail
    for (let s = 0; s <= 7; s++) {
      const tx = Math.round(cx + side * (1.3 + s * 0.32));
      const ty = 22 - s;
      const tz = Math.max(0, Math.round(cz - 7.5 - s * 0.12));
      if (tx >= 0 && tx < W && ty >= 0 && tz >= 0) {
        g.set(tx, ty, tz, sashShade(tx, ty, tz), 'fabric');
        if (tx + side >= 0 && tx + side < W) {
          g.set(tx + side, ty, tz, mixHex(0x8e7c64, 0xc3b296, 0.45), 'fabric');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, VOXEL_SIZE * 2);
  dst.materialKeys = [...MATERIAL_KEYS];
  dst._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let hex = 0, mat = MATERIAL_KEYS[0], best = -1;
    for (let oy = 0; oy < 2; oy++) for (let oz = 0; oz < 2; oz++) for (let ox = 0; ox < 2; ox++) {
      const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
      if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
      const c = src.get(sx, sy, sz); if (!c) continue;
      const mk = src.materialKeys[(c >>> 24) - 1] || MATERIAL_KEYS[0];
      const sc = oy + oz;
      if (sc > best) { best = sc; hex = c & 0xffffff; mat = mk; }
    }
    if (hex) dst.set(x, y, z, hex, mat);
  }
  dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : { ...maybeCtx, ...maybeOpts };
  const isLod1 = Number(opts?.lodLevel ?? opts?.lod ?? 0) >= 1;
  const g0 = buildItemGrid();
  const targetGrid = isLod1 ? downsample2x(g0) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(id, targetGrid, { ...opts, lodLevel: 0, lod: 0 }, {
    category: 'garment',
    slot: SLOT,
    targetStandard: 'teardown_v7_option3',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    garmentMeta,
    GARMENT_DESCRIPTOR,
    atomicSpec,
  });
}

export function buildVisual(opts = {}) { return build(ITEM_ID, opts); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_v7_elder_garments',
  name: '祖母素纹围裙长裙',
  nameEn: 'Elder Matron Apron Gown',
  category: 'garment',
  slot: SLOT,
  hostSlot: SLOT,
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
