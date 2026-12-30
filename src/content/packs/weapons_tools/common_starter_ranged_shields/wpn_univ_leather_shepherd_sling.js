import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_leather_shepherd_sling';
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
  standardId: 'weapon.tool',
});
export const weaponMeta = Object.freeze({
  weaponClass: 'tool_gather',
  gripMode: 'one_hand',
  gripDiameterMeters: 0.030,
  gripSocket: Object.freeze({
    position: Object.freeze([0, 0.50, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  toolActionPoint: Object.freeze([0, 0.04, 0]),
});

const ALLOWED_MATERIALS = Object.freeze(["fur", "fabric"]);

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
  const cx = 14, cz = 11;
  const leatherCol = (x, y, z, f) => {
    const h = hash3(x, y, z, 29);
    const edgeStitch = ((x + y) % 3 === 0) ? 0.18 : 0;
    return mixHex(mixHex(0x4a2c19, 0x7c4a2b, clamp(0.35 + f * 0.45 + edgeStitch, 0, 1)), 0xa86f44, h * 0.3);
  };
  const cordCol = (x, y, z, f) => {
    const h = hash3(x, y, z, 67);
    const braid = Math.sin(y * 1.4 + x * 0.8) * 0.5 + 0.5;
    return mixHex(mixHex(0x9c845a, 0xcab384, braid * 0.72), 0xe8d9b5, h * 0.28);
  };
  // Cupped stitched leather stone pouch at bottom (y=0..11)
  for (let y = 0; y <= 11; y++) {
    const f = y / 11;
    const rx = 2.6 + Math.sin(f * Math.PI) * 5.2;
    const rz = 2.2 + Math.sin(f * Math.PI) * 3.4;
    for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.05 || (y >= 3 && y <= 9 && d < 0.62)) continue;
        // Side split leather pouch wings
        const col = leatherCol(cx + dx, y, cz + dz, f);
        g.set(cx + dx, y, cz + dz, col, 'fur');
      }
    }
  }
  // Twin braided hemp cords rising from left & right pouch eyelets to top finger loop (~0.60m = 96 voxels)
  drawLine3D(g, cx - 4, 8, cz, cx - 3, 46, cz, 1.15, cordCol, 'fabric');
  drawLine3D(g, cx - 3, 46, cz, cx - 2, 83, cz, 1.05, cordCol, 'fabric');
  drawLine3D(g, cx + 4, 8, cz, cx + 3, 46, cz, 1.15, cordCol, 'fabric');
  drawLine3D(g, cx + 3, 46, cz, cx + 2, 81, cz, 1.05, cordCol, 'fabric');
  // Reinforced leather eyelets tying cords to pouch
  drawLine3D(g, cx - 4, 6, cz, cx - 4, 11, cz, 1.3, leatherCol, 'fur');
  drawLine3D(g, cx + 4, 6, cz, cx + 4, 11, cz, 1.3, leatherCol, 'fur');
  // Finger loop at top of retention cord (y=82..95)
  for (let a = 0; a < Math.PI * 2; a += 0.12) {
    const lx = Math.round(cx - 2 + Math.cos(a) * 3.8);
    const ly = Math.round(89 + Math.sin(a) * 6.0);
    g.set(lx, ly, cz, cordCol(lx, ly, cz, a / (Math.PI * 2)), 'fabric');
    g.set(lx, ly, cz + 1, mixHex(cordCol(lx, ly, cz, 0.5), 0x8a744e, 0.25), 'fabric');
  }
  // Knotted release tassel tab meeting top loop cleanly
  drawLine3D(g, cx + 2, 80, cz, cx - 1, 84, cz, 1.05, cordCol, 'fabric');
  for (let y = 78; y <= 82; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      g.set(cx + 2 + dx, y, cz, leatherCol(cx + 2 + dx, y, cz, 0.6), 'fur');
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(28, 100, 22, VOXEL_SIZE);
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
  name: '牧人编绳皮投索',
  nameEn: 'Leather Shepherd Sling',
  category: 'weapon_tool',
  subKind: 'ranged_misc',
  standardId: 'weapon.tool',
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
