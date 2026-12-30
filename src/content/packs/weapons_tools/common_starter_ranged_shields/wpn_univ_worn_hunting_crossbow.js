import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_worn_hunting_crossbow';
export const VOXEL_SIZE = 0.008;
export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'crossbow']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subKind: 'crossbow',
  standardId: 'weapon.ranged',
});
export const weaponMeta = Object.freeze({
  weaponClass: 'crossbow',
  gripMode: 'two_hand',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    position: Object.freeze([0, 0.088, -0.18]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    position: Object.freeze([0, 0.112, 0.12]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  launchOrigin: Object.freeze([0, 0.136, 0.42]),
});

const ALLOWED_MATERIALS = Object.freeze(["timber", "iron", "fabric"]);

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
  const cx = 45;
  const woodCol = (x, y, z, f) => {
    const h = hash3(x, y, z, 23);
    const grain = Math.sin(x * 0.9 + z * 0.35) * 0.5 + 0.5;
    return mixHex(mixHex(0x4b2c16, 0x80502c, grain * 0.7 + f * 0.2), 0xad7844, h * 0.3);
  };
  const ironCol = (x, y, z) => {
    const h = hash3(x, y, z, 59);
    const sheen = Math.sin(x * 0.4 + z * 0.4) * 0.5 + 0.5;
    return mixHex(mixHex(0x3a3f46, 0x676f79, sheen * 0.65 + h * 0.25), 0x9aa3ad, h > 0.72 ? 0.55 : 0.15);
  };
  const cordCol = (x, y, z) => {
    const h = hash3(x, y, z, 83);
    return mixHex(0xb8a178, 0xe8d9b4, h * 0.65 + ((x + z) % 2 === 0 ? 0.2 : 0));
  };
  // Wooden stock / tiller running along Z from z=4 (butt) to z=96 (nose) -> with stirrup to z=107 (~0.83m)
  for (let z = 4; z <= 96; z++) {
    const f = (z - 4) / 92;
    const buttDrop = z < 32 ? Math.round((32 - z) * 0.22) : 0;
    const yBot = Math.max(0, 7 - buttDrop);
    const yTop = z < 30 ? 15 - Math.round((30 - z) * 0.12) : 16;
    const halfW = z < 24 ? 2 : 3;
    for (let y = yBot; y <= yTop; y++) {
      for (let x = cx - halfW; x <= cx + halfW; x++) {
        // Bolt flight groove along top centerline in front of nut (z=42..96)
        if (y === yTop && x === cx && z >= 42) continue;
        g.set(x, y, z, woodCol(x, y, z, f), 'timber');
      }
    }
  }
  // Iron trigger lever underneath rear tiller (z=26..44)
  drawLine3D(g, cx, 7, 44, cx, 4, 24, 0.7, (x, y, z) => ironCol(x, y, z), 'iron');
  drawLine3D(g, cx, 7, 42, cx, 16, 42, 1.0, (x, y, z) => ironCol(x, y, z), 'iron'); // iron nut catch
  // Front iron binding bands holding the prod lath at z=84..90
  for (let y = 8; y <= 17; y++) {
    for (let z = 84; z <= 90; z++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (y === 17 && Math.abs(dx) === 0) continue;
        g.set(cx + dx, y, z, ironCol(cx + dx, y, z), 'iron');
      }
    }
  }
  // Transverse curved iron/steel prod bow lath (spanX ~ 84 voxels = 0.67m)
  const tipLX = 3, tipRX = 87, tipZ = 72, prodY = 14;
  let pxL = cx, pzL = 88, pxR = cx, pzR = 88;
  for (let s = 1; s <= 42; s++) {
    const f = s / 42;
    const curveZ = Math.round(88 - f * f * 16);
    const thick = Math.max(1.0, 2.2 - f * 1.1);
    const lx = cx - s, rx = cx + s;
    drawLine3D(g, pxL, prodY, pzL, lx, prodY, curveZ, thick, (x, y, z) => ironCol(x, y, z), 'iron');
    drawLine3D(g, pxR, prodY, pzR, rx, prodY, curveZ, thick, (x, y, z) => ironCol(x, y, z), 'iron');
    pxL = lx; pzL = curveZ; pxR = rx; pzR = curveZ;
  }
  // Front iron foot stirrup projecting forward to z=107
  drawLine3D(g, cx - 2, 12, 95, cx - 7, 12, 105, 0.85, ironCol, 'iron');
  drawLine3D(g, cx + 2, 12, 95, cx + 7, 12, 105, 0.85, ironCol, 'iron');
  drawLine3D(g, cx - 7, 12, 105, cx + 7, 12, 105, 0.85, ironCol, 'iron');
  // Taut connected bowstring drawn back from both prod tips to the iron nut (z=42)
  drawLine3D(g, tipLX, prodY, tipZ, cx, 15, 42, 0.6, cordCol, 'fabric');
  drawLine3D(g, tipRX, prodY, tipZ, cx, 15, 42, 0.6, cordCol, 'fabric');
  // Grounded rear stock rest foot touching y=0
  for (let z = 4; z <= 10; z++) {
    for (let y = 0; y <= 3; y++) {
      for (let x = cx - 2; x <= cx + 2; x++) {
        g.set(x, y, z, woodCol(x, y, z, 0.1), 'timber');
      }
    }
  }

}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  let g = createCleanGrid(90, 26, 110, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();
  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  return finish(id, g, opts, {
    category: 'weapon_tool',
    subKind: 'crossbow',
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
  name: '旧木臂铁扣猎弩',
  nameEn: 'Worn Hunting Crossbow',
  category: 'weapon_tool',
  subKind: 'crossbow',
  standardId: 'weapon.ranged',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  atomicSpec,
  furnishingMeta,
  weaponMeta,
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'crossbow']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
