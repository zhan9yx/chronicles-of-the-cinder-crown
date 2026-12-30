import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_apprentice_smock';
export const VOXEL_SIZE = 0.03125;
export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);
const FIT_SPEC = Object.freeze({ proportionClass: 'child_mid_thigh', waistTie: true });

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'torso', 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze(['torso']),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: 'torso',
  hostSlot: 'torso',
  targetStandard: 'teardown_v7_option3',
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['torso', 'shoulders']),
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

function smockTone(x, y, z, delta = 0) {
  const linen = ((x * 5 + y * 3 + z * 7) % 5 - 2) * 2.4;
  const s = (y - 8.5) * 1.5 + (z - 7.0) * 2.4 - Math.abs(x - 10.5) * 0.95 + linen + delta;
  return rgb(0xc7b594, s, s * 0.92, s * 0.8);
}

function leatherTone(x, y, z, delta = 0) {
  const g = ((x * 3 + y * 7 + z * 5) % 4 - 1.5) * 3.5 + delta;
  return rgb(0x644026, g + (z - 7) * 1.8, (g + (z - 7) * 1.4) * 0.82, g * 0.65);
}

function makeGrid() {
  const W = 22, H = 19, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));

  const cx = 10.5, cz = 7.0;

  // 1. Sculpted A-line flared hollow linen apprentice smock torso (y = 0..17)
  for (let y = 0; y <= 17; y++) {
    let rxOut, rzOut;
    if (y <= 6) {
      // Flared pleated lower smock skirt below cinched leather belt
      const t = (6 - y) / 6;
      rxOut = 5.45 + t * 1.45;
      rzOut = 3.95 + t * 1.05;
    } else if (y <= 14) {
      // Softly bloused chest above belt
      const blouse = Math.sin(((y - 6) / 8) * Math.PI) * 0.55;
      rxOut = 5.55 + blouse;
      rzOut = 4.0 + blouse * 0.65;
    } else {
      // Rounded shoulder slope tapering into open neck collar
      const st = (y - 14) / 3;
      rxOut = 5.7 - st * 1.85;
      rzOut = 4.05 - st * 0.95;
    }
    const rxIn = Math.max(2.35, rxOut - 1.35);
    const rzIn = Math.max(1.95, rzOut - 1.25);

    for (let z = 1; z < D - 1; z++) {
      for (let x = 1; x < W - 1; x++) {
        const dx = x - cx, dz = z - cz;
        const ang = Math.atan2(dz, dx);
        // Draped vertical fabric folds stronger on skirt & chest
        const foldAmp = y <= 5 ? 0.28 : (y >= 8 && y <= 13 ? 0.16 : 0.06);
        const fold = Math.sin(ang * 7.0) * foldAmp;
        const dOut = Math.hypot(dx / (rxOut + fold), dz / (rzOut + fold * 0.75));
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);

        // Front +Z V-neck collar slit at y = 14..17
        if (y >= 14 && dz > 1.2 && Math.abs(dx) <= (y - 13) * 0.55) continue;
        // Open armhole passages at y = 11..14 so hollow sleeves connect cleanly
        if (y >= 11 && y <= 14 && Math.abs(dx) >= rxOut - 1.1 && Math.abs(dz) <= 1.65) continue;

        if (dOut <= 1.0 && dIn >= 1.0) {
          const trim = y === 0 ? -14 : (y >= 16 ? 12 : fold * 36);
          g.set(x, y, z, smockTone(x, y, z, trim), 'fabric');
        }
      }
    }
  }

  // +1v rolled collar lapel framing neck opening & front placket (y = 13..18)
  for (let z = 4; z <= 10; z++) {
    for (let x = 6; x <= 15; x++) {
      const dx = x - cx, dz = z - cz;
      if (dz > 1.4 && Math.abs(dx) < 1.2) continue;
      const d = Math.hypot(dx / 3.9, dz / 3.1);
      if (d >= 0.78 && d <= 1.05) {
        g.set(x, 18, z, smockTone(x, 18, z, 14), 'fabric');
      }
    }
  }
  // Leather lace ties across front V-neck (+Z)
  g.set(10, 14, 11, leatherTone(10, 14, 11, 6), 'fur');
  g.set(11, 14, 11, leatherTone(11, 14, 11, 6), 'fur');
  g.set(10, 13, 11, leatherTone(10, 13, 11, -4), 'fur');

  // 2. Sloped cylindrical hollow Raglan short sleeves (angling downward from shoulder y=15 to cuff y=9..13)
  for (const isLeft of [true, false]) {
    for (let step = 0; step <= 4; step++) {
      const sxCenter = isLeft ? (5.0 - step * 0.9) : (16.0 + step * 0.9);
      const syCenter = 13.4 - step * 0.55;
      const isCuff = step === 4;
      const rOut = isCuff ? 2.75 : 2.48;
      const rIn = 1.32;
      for (let y = 9; y <= 16; y++) {
        for (let z = 3; z <= 11; z++) {
          for (let x = Math.max(0, Math.floor(sxCenter - 1.2)); x <= Math.min(W - 1, Math.ceil(sxCenter + 1.2)); x++) {
            const d = Math.hypot((y - syCenter) / rOut, (z - cz) / rOut);
            const dInner = Math.hypot((y - syCenter) / rIn, (z - cz) / rIn);
            if (d <= 1.0 && dInner >= 1.0) {
              g.set(x, y, z, smockTone(x, y, z, isCuff ? 16 : 2), 'fabric');
            }
          }
        }
      }
    }
  }

  // 3. Curved elliptical +1v `fur` leather waist belt tie, knotted front tails & side tool loop (y = 6..7)
  for (let z = 1; z < D - 1; z++) {
    for (let x = 2; x < W - 2; x++) {
      const d = Math.hypot((x - cx) / 6.15, (z - cz) / 4.55);
      const dIn = Math.hypot((x - cx) / 4.85, (z - cz) / 3.45);
      if (d <= 1.0 && dIn >= 1.0) {
        g.set(x, 6, z, leatherTone(x, 6, z, 4), 'fur');
        if (Math.abs(x - cx) < 2.2 && z > cz) {
          g.set(x, 7, z, leatherTone(x, 7, z, 10), 'fur');
        }
      }
    }
  }
  // Knotted leather belt tails draping down front-left (+Z)
  for (const [tx, ty, tz] of [[9, 5, 11], [9, 4, 12], [9, 3, 12], [11, 5, 11], [11, 4, 11]]) {
    g.set(tx, ty, tz, leatherTone(tx, ty, tz, 6), 'fur');
  }
  // Curved leather apprentice tool holster loop on right hip (+X)
  for (const [hx, hy, hz] of [[16, 6, 7], [17, 6, 7], [17, 5, 7], [17, 4, 7], [16, 4, 7]]) {
    g.set(hx, hy, hz, leatherTone(hx, hy, hz, 2), 'fur');
  }

  // 4. Curved +1v front patch pockets following A-line skirt curvature (y = 2..4)
  for (const side of [-1, 1]) {
    for (let y = 2; y <= 4; y++) {
      for (let ox = 1.6; ox <= 4.0; ox += 0.9) {
        const px = Math.round(cx + side * ox);
        let maxZ = -1;
        for (let z = D - 2; z >= 7; z--) {
          if (g.get(px, y, z)) { maxZ = z; break; }
        }
        if (maxZ >= 8 && maxZ + 1 < D) {
          const rim = y === 4 ? 10 : -8;
          g.set(px, y, maxZ + 1, smockTone(px, y, maxZ + 1, rim), 'fabric');
        }
      }
    }
  }

  // Ensure open hollow interior core wasn't bridged by belt inner ring
  for (let y = 0; y <= 17; y++) {
    for (let z = 5; z <= 9; z++) {
      for (let x = 7; x <= 14; x++) {
        if (Math.hypot((x - cx) / 3.8, (z - cz) / 2.4) < 1.0) {
          g.cells[x + y * g._strideY + z * g._strideZ] = 0;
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
        let bestHex = 0, bestMat = 'fabric', bestScore = -1;
        for (let oy = 0; oy < 2; oy++) {
          for (let oz = 0; oz < 2; oz++) {
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox, sy = y * 2 + oy, sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[((v >>> 24) & 0xff) - 1] || 'fabric';
              const sc = (mk === 'fur' ? 4 : 1) + oy;
              if (sc > bestScore) { bestScore = sc; bestHex = v & 0xffffff; bestMat = mk; }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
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
  name: '童装学徒粗布罩衫',
  nameEn: 'Child Apprentice Work Smock',
  category: 'garment',
  slot: 'torso',
  hostSlot: 'torso',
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
