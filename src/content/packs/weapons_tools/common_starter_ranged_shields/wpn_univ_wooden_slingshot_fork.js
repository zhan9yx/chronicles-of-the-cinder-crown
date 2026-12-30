import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_wooden_slingshot_fork';
export const VOXEL_SIZE = 0.00625;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'ranged_misc']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subKind: 'ranged_misc',
  standardId: 'weapon.staff',
});
export const weaponMeta = Object.freeze({
  weaponClass: 'wand',
  gripMode: 'one_hand',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    position: Object.freeze([0, 0.10, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  castOrigin: Object.freeze([0, 0.26, 0]),
});

const ALLOWED_MATERIALS = Object.freeze(["timber", "fur"]);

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
  const cx = 16, cz = 18;
  const woodCol = (x, y, z, f) => {
    const h = hash3(x, y, z, 37);
    const grain = Math.sin(y * 0.5 + x * 0.8) * 0.5 + 0.5;
    return mixHex(mixHex(0x52311a, 0x8c5a32, grain * 0.72 + f * 0.15), 0xba8450, h * 0.3);
  };
  const bandCol = (x, y, z, f) => {
    const h = hash3(x, y, z, 61);
    return mixHex(mixHex(0x8c5630, 0xc28550, f * 0.65), 0xdca46c, h * 0.35);
  };
  // Peeled hardwood handle (y=0..22, ~0.14m)
  drawLine3D(g, cx, 0, cz, cx, 23, cz, 2.6, woodCol, 'timber');
  // Base chamfered pommel ring
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx, dz) <= 2.9) {
        g.set(cx + dx, 0, cz + dz, mixHex(0x4a2b16, 0x7c4c29, hash3(cx + dx, 0, cz + dz, 11)), 'timber');
      }
    }
  }
  // Y-fork branches rising cleanly to y=47 (48 * 0.00625 = 0.30m)
  drawLine3D(g, cx, 22, cz, cx - 8, 34, cz, 2.1, woodCol, 'timber');
  drawLine3D(g, cx - 8, 34, cz, cx - 10, 46, cz, 1.85, woodCol, 'timber');
  drawLine3D(g, cx, 22, cz, cx + 8, 34, cz, 2.1, woodCol, 'timber');
  drawLine3D(g, cx + 8, 34, cz, cx + 10, 46, cz, 1.85, woodCol, 'timber');
  // Leather fork-tip wraps
  for (const fx of [cx - 10, cx + 10]) {
    for (let y = 43; y <= 47; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dz) <= 2.35) g.set(fx + dx, y, cz + dz, bandCol(fx + dx, y, cz + dz, 0.72), 'fur');
        }
      }
    }
  }
  // Twin elastic leather bands arcing smoothly back (-Z) to a rear leather ammo pouch
  drawLine3D(g, cx - 10, 45, cz, cx - 5, 38, cz - 7, 1.15, bandCol, 'fur');
  drawLine3D(g, cx - 5, 38, cz - 7, cx - 2, 34, cz - 13, 1.1, bandCol, 'fur');
  drawLine3D(g, cx + 10, 45, cz, cx + 5, 38, cz - 7, 1.15, bandCol, 'fur');
  drawLine3D(g, cx + 5, 38, cz - 7, cx + 2, 34, cz - 13, 1.1, bandCol, 'fur');
  // Rear stitched leather ammo pouch at (cx, 31..37, cz-13..cz-12)
  for (let y = 31; y <= 37; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.hypot(dx / 3.3, (y - 34) / 3.3) <= 1.05) {
        g.set(cx + dx, y, cz - 13, mixHex(0x6e3d20, 0xb87a46, hash3(cx + dx, y, cz - 13, 89)), 'fur');
        g.set(cx + dx, y, cz - 12, mixHex(0x5a3118, 0x9c6538, hash3(cx + dx, y, cz - 12, 97)), 'fur');
      }
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(32, 52, 32, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'weapon_tool',
    subKind: 'ranged_misc',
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
  name: '树杈缠皮弹弓',
  nameEn: 'Forked Wood Slingshot',
  category: 'weapon_tool',
  subKind: 'ranged_misc',
  standardId: 'weapon.staff',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  weaponMeta,
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'ranged_misc']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
