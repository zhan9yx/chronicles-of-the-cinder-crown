import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_crude_arrow_bundle';
export const VOXEL_SIZE = 0.00625;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'ammo']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: 'ammo',
  standardId: 'prop.small',
});

const ALLOWED_MATERIALS = Object.freeze(["timber", "feather", "iron"]);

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
  const cx = 16, cz = 16;
  const shaftCol = (x, y, z, f) => {
    const h = hash3(x, y, z, 17);
    const grain = Math.sin(y * 0.65 + x * 0.9) * 0.5 + 0.5;
    return mixHex(mixHex(0x54341c, 0x8e6036, grain * 0.72 + f * 0.15), 0xb98a56, h * 0.3);
  };
  const ironCol = (x, y, z) => {
    const h = hash3(x, y, z, 53);
    return mixHex(mixHex(0x3a3f46, 0x707882, h * 0.65), 0xa8b1bc, h > 0.75 ? 0.5 : 0.12);
  };
  const fletchCol = (x, y, z, seed) => {
    const h = hash3(x, y, z, seed);
    const barb = ((y + x + z) % 2 === 0) ? 0.18 : -0.1;
    const base = seed % 2 === 0 ? 0xc8c0b2 : 0x9c8f7a;
    return mixHex(mixHex(0x6e6253, base, clamp(0.55 + barb, 0, 1)), 0xebe6dc, h * 0.32);
  };
  // 6 slightly splayed arrows crossing tightly at a waist iron collar (y=46..54) -> 1 connected sheaf
  const arrows = [
    [-5, 0, -4, 4, 0, 3, 106, 11],
    [5, 0, -4, -4, 0, 3, 104, 23],
    [0, 0, -6, 0, 0, 5, 108, 37],
    [-6, 0, 2, 5, 0, -2, 102, 53],
    [4, 0, 5, -4, 0, -4, 105, 71],
    [0, 0, 0, 0, 0, 0, 110, 89],
  ];
  for (const [bx, by, bz, tx, ty, tz, hMax, seed] of arrows) {
    const x0 = cx + bx, z0 = cz + bz;
    const x1 = cx + tx, z1 = cz + tz;
    // Wooden arrow shaft
    drawLine3D(g, x0, 0, z0, x1, hMax - 9, z1, 1.0, shaftCol, 'timber');
    // Forged iron bodkin/broadhead arrowhead at top tip
    for (let k = 0; k <= 9; k++) {
      const f = k / 9;
      const yf = (hMax - 9 + k) / hMax;
      const ax = Math.round(x0 + (x1 - x0) * yf);
      const az = Math.round(z0 + (z1 - z0) * yf);
      const ay = hMax - 9 + k;
      const halfW = f < 0.35 ? 1.35 : Math.max(0, 1.55 * (1 - (f - 0.35) / 0.65));
      for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
        g.set(ax + dx, ay, az, ironCol(ax + dx, ay, az), 'iron');
      }
      g.set(ax, ay, az, ironCol(ax, ay, az), 'iron');
    }
    // 3-vane feather fletchings near base (y=6..24)
    for (let y = 6; y <= 24; y++) {
      const yf = y / hMax;
      const fx = Math.round(x0 + (x1 - x0) * yf);
      const fz = Math.round(z0 + (z1 - z0) * yf);
      const vaneW = (y < 10 || y > 21) ? 1 : 2;
      for (let w = 1; w <= vaneW; w++) {
        g.set(fx + w, y, fz, fletchCol(fx + w, y, fz, seed), 'feather');
        g.set(fx - w, y, fz, fletchCol(fx - w, y, fz, seed + 1), 'feather');
        g.set(fx, y, fz + w, fletchCol(fx, y, fz + w, seed + 2), 'feather');
      }
    }
  }
  // Forged iron binding collar clasping all 6 arrow shafts together at waist (y=46..54)
  for (let y = 46; y <= 54; y++) {
    const rad = y === 46 || y === 54 ? 4.5 : 4.1;
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          g.set(cx + dx, y, cz + dz, ironCol(cx + dx, y, cz + dz), 'iron');
        }
      }
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(32, 114, 32, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'prop',
    subKind: 'ammo',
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
  packId: 'pack_weapons_common_starter_ranged_shields',
  name: '粗削羽箭捆束',
  nameEn: 'Bundle of Crude Fletched Arrows',
  category: 'prop',
  subKind: 'ammo',
  standardId: 'prop.small',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  
  worldTags: Object.freeze(['prop', 'common_everyday', 'ammo']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
