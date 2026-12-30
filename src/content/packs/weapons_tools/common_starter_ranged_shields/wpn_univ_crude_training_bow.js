import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_crude_training_bow';
export const VOXEL_SIZE = 0.008;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'bow']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subKind: 'bow',
  standardId: 'weapon.ranged',
});
export const weaponMeta = Object.freeze({
  weaponClass: 'bow',
  gripMode: 'bow',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    position: Object.freeze([0, 0.576, 0.06]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    position: Object.freeze([0, 0.576, -0.14]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  launchOrigin: Object.freeze([0, 0.576, 0.14]),
});

const ALLOWED_MATERIALS = Object.freeze(["timber", "fabric"]);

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

function drawLine3D(g, x0, y0, z0, x1, y1, z1, r, colorFn, mat) {
  const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const steps = Math.max(1, Math.ceil(dist * 2));
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const sx = x0 + (x1 - x0) * f;
    const sy = y0 + (y1 - y0) * f;
    const sz = z0 + (z1 - z0) * f;
    const rad = typeof r === 'function' ? r(f) : r;
    const rr = Math.ceil(rad);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dz = -rr; dz <= rr; dz++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (rad > 0.6 && Math.hypot(dx, dy, dz) > rad) continue;
          const ix = Math.round(sx + dx);
          const iy = Math.round(sy + dy);
          const iz = Math.round(sz + dz);
          if (iy < 0) continue;
          g.set(ix, iy, iz, colorFn(ix, iy, iz, f), mat);
        }
      }
    }
  }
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
        let pickRgb = 0, pickMat = null, bestCount = 0;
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
          ng.set(x, y - minY, z, v & 0xFFFFFF, g.materialKeys[mId - 1]);
        }
      }
    }
    return ng;
  }
  return g;
}

function sculpt(g) {
  const cx = 7;
  const H = 143; // 144 * 0.008 = 1.152m
  const midY = H / 2;
  const stringZ = 6;
  const woodColor = (x, y, z, f) => {
    const h = hash3(x, y, z, 19);
    const grain = Math.sin(y * 0.45 + x * 1.1) * 0.5 + 0.5;
    return mixHex(mixHex(0x4c2d17, 0x82532e, grain * 0.72 + (1 - Math.abs(f * 2 - 1)) * 0.18), 0xae7947, h * 0.32);
  };
  const linenColor = (x, y, z, f) => {
    const h = hash3(x, y, z, 43);
    const weave = ((y + z) % 2 === 0) ? 0.18 : -0.12;
    return mixHex(mixHex(0xa8926e, 0xd4c29a, clamp(0.5 + weave, 0, 1)), 0xe6d8b4, h * 0.25);
  };
  // Curved sapling bow stave from y=0 to y=143
  let prevX = cx, prevY = 0, prevZ = stringZ;
  for (let y = 0; y <= H; y++) {
    const t = (y - midY) / midY; // -1 .. 1
    // Gentle classic D-bow recurve curve peaking forward at grip (+Z)
    const arch = 1 - t * t;
    const tipCurl = Math.abs(t) > 0.85 ? (Math.abs(t) - 0.85) * 4.5 : 0;
    const z = Math.round(stringZ + arch * 23 - tipCurl);
    const isGrip = Math.abs(y - midY) <= 7;
    const r = isGrip ? 2.15 : Math.max(1.0, 1.95 - Math.abs(t) * 0.95);
    const colFn = isGrip ? linenColor : woodColor;
    const mat = isGrip ? 'fabric' : 'timber';
    drawLine3D(g, prevX, prevY, prevZ, cx, y, z, r, colFn, mat);
    prevX = cx; prevY = y; prevZ = z;
  }
  // Nock grooves & wrapped bowstring loops at both tips (y=2 and y=H-2)
  for (const ny of [1, 2, H - 2, H - 1]) {
    g.set(cx, ny, stringZ, 0xceb88e, 'fabric');
    g.set(cx, ny, stringZ + 1, 0xc2ab80, 'fabric');
  }
  // Taut continuous bowstring connecting bottom nock to top nock
  for (let y = 2; y <= H - 2; y++) {
    const h = hash3(cx, y, stringZ, 71);
    const cord = mixHex(0xb49f78, 0xe8d9b5, h * 0.65 + ((y % 3 === 0) ? 0.25 : 0));
    g.set(cx, y, stringZ, cord, 'fabric');
    // Serving wrap around center arrow nocking point
    if (Math.abs(y - midY) <= 5) {
      g.set(cx, y, stringZ + 1, mixHex(0x8e7752, 0xc2ab80, h * 0.5), 'fabric');
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(14, 148, 38, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'weapon_tool',
    subKind: 'bow',
    materialKeys: ALLOWED_MATERIALS,
    atomicSpec,
    furnishingMeta,
    weaponMeta,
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
  packId: 'pack_weapons_common_starter_ranged_shields',
  name: '练习用软木短弓',
  nameEn: 'Crude Training Bow',
  category: 'weapon_tool',
  subKind: 'bow',
  standardId: 'weapon.ranged',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  weaponMeta,
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'bow']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
