import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_humble_wire_lantern';
export const VOXEL_SIZE = 0.008;

const ALLOWED_MATERIALS = Object.freeze(['iron', 'glass']);
const WORLD_TAGS = Object.freeze(['prop', 'common_everyday', 'lighting', 'lantern']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['surface', 'hand_r']),
    tags: WORLD_TAGS,
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: 'lighting',
  standardId: 'prop.small',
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

function ironColor(x, y, z, trim) {
  const h = hash3(x, y, z, 29);
  const dark = trim ? 0x262a2f : 0x363b42;
  const mid = trim ? 0x454b54 : 0x5c646e;
  const hi = 0x9aa3ae;
  return mixHex(mixHex(dark, mid, h * 0.8), hi, h > 0.78 ? 0.52 : 0.1);
}

function glassColor(x, y, z) {
  const h = hash3(x, y, z, 61);
  return mixHex(0xc8dbe4, 0xecf4f8, clamp(0.45 + h * 0.5, 0, 1));
}

function sculpt(g) {
  const cx = 14;
  const cz = 14;

  // Stepped iron base fount (y=0..8)
  for (let y = 0; y <= 8; y++) {
    const rad = y <= 1 ? 10.5 : y <= 4 ? 9.8 : y <= 7 ? 8.2 : 9.2;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rad) {
          g.set(x, y, z, ironColor(x, y, z, y === 1 || y === 8), 'iron');
        }
      }
    }
  }

  // Hollow cylindrical glass globe (y=9..24)
  for (let y = 9; y <= 24; y++) {
    const f = (y - 9) / 15;
    const midBulge = Math.sin(f * Math.PI) * 1.4;
    const outerR = 7.4 + midBulge;
    const innerR = outerR - 1.15;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d >= innerR && d <= outerR) {
          g.set(x, y, z, glassColor(x, y, z), 'glass');
        }
      }
    }
  }

  // 4 vertical iron wire guard struts connecting base rim to cap rim
  const struts = [[9, 0], [-9, 0], [0, 9], [0, -9]];
  for (let y = 8; y <= 26; y++) {
    for (const [sx, sz] of struts) {
      g.set(cx + sx, y, cz + sz, ironColor(cx + sx, y, cz + sz, true), 'iron');
      if (Math.abs(sx) > 0) {
        g.set(cx + (sx > 0 ? sx - 1 : sx + 1), y, cz, ironColor(cx + sx, y, cz, true), 'iron');
      } else {
        g.set(cx, y, cz + (sz > 0 ? sz - 1 : sz + 1), ironColor(cx, y, cz + sz, true), 'iron');
      }
    }
  }
  // Mid horizontal wire guard ring (y=16)
  for (let a = 0; a < Math.PI * 2; a += 0.08) {
    const wx = Math.round(cx + Math.cos(a) * 9.0);
    const wz = Math.round(cz + Math.sin(a) * 9.0);
    g.set(wx, 16, wz, ironColor(wx, 16, wz, true), 'iron');
  }

  // Central small iron wick burner pedestal rising from base fount (y=8..13)
  for (let y = 8; y <= 13; y++) {
    const r = y <= 10 ? 2.4 : 1.5;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(cx + dx, y, cz + dz, ironColor(cx + dx, y, cz + dz, true), 'iron');
        }
      }
    }
  }

  // Unlit dry soot-charred wick stub on central iron burner pedestal (zero emissive voxels)
  g.set(cx, 14, cz, 0x302b26, 'iron');
  g.set(cx, 15, cz, 0x221f1c, 'iron');

  // Vented domed iron top cap (y=25..34)
  for (let y = 25; y <= 34; y++) {
    const f = (y - 25) / 9;
    const rad = y === 25 ? 10.2 : y <= 27 ? 8.8 - (y - 26) * 0.6 : Math.max(2.2, 7.6 - (f - 0.2) * 6.5);
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rad) {
          if (y === 29 && (Math.abs(x - cx) === 3 || Math.abs(z - cz) === 3)) continue; // vent slots
          g.set(x, y, z, ironColor(x, y, z, y === 25 || y === 34), 'iron');
        }
      }
    }
  }

  // Top carry ring (y=33..41, solidly anchored into dome top and 6-connected)
  const ringPts = [
    [cx - 2, 33, cz], [cx - 3, 35, cz], [cx - 3, 39, cz], [cx - 2, 41, cz],
    [cx + 2, 41, cz], [cx + 3, 39, cz], [cx + 3, 35, cz], [cx + 2, 33, cz],
  ];
  for (let i = 0; i < ringPts.length - 1; i++) {
    const a = ringPts[i], b = ringPts[i + 1];
    const steps = Math.max(1, Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) + Math.abs(b[2] - a[2]));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const rx = Math.round(a[0] + (b[0] - a[0]) * k);
      const ry = Math.round(a[1] + (b[1] - a[1]) * k);
      const rz = Math.round(a[2] + (b[2] - a[2]) * k);
      g.set(rx, ry, rz, ironColor(rx, ry, rz, true), 'iron');
      g.set(rx, ry, rz + 1, ironColor(rx, ry, rz + 1, true), 'iron');
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(29, 43, 29, VOXEL_SIZE);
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
    subKind: 'lighting',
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
  name: '铁丝护网油灯',
  nameEn: 'Humble Tin Wire Lantern',
  category: 'prop',
  subKind: 'lighting',
  standardId: 'prop.small',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  worldTags: WORLD_TAGS,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
