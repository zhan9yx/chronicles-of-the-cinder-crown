/**
 * @file src/content/packs/props_wilds/monster_lairs_t1_t3/lairBuilders.js
 * Shared pure-JS micro-voxel sculpting primitives built directly on VoxelCraftKernel
 * and VoxelV3SurfaceCraft for `pack_monster_lairs_t1_t3`.
 * Zero Three.js imports, zero matte_voxel fallbacks, zero smooth primitives.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_LAIR_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 23) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

export function shadeHex(hex, factor) {
  const r = clamp(Math.round(((hex >>> 16) & 255) * factor), 0, 255);
  const g = clamp(Math.round(((hex >>> 8) & 255) * factor), 0, 255);
  const b = clamp(Math.round((hex & 255) * factor), 0, 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeLairGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  for (const key of cleanKeys) {
    if (!CANONICAL_LAIR_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_monster_lairs_t1_t3`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function makePalettes() {
  return {
    barkXY: paint('timber', 0x5c422c, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.11 }),
    barkZY: paint('timber', 0x543b26, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.11 }),
    barkDark: paint('timber', 0x3b2a1c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 }),
    plankXZ: paint('timber', 0x765436, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.10 }),
    plankXY: paint('timber', 0x6f4e32, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.10 }),
    deadwood: paint('timber', 0x3d3632, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.12 }),
    deadwoodDark: paint('timber', 0x2a2422, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.10 }),
    endgrain: paint('endgrain', 0xb68b5a, { variance: 0.10 }),
    stoneXY: paint('ashlar', 0x726f67, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.11 }),
    stoneXZ: paint('ashlar', 0x7a766d, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.10 }),
    stoneDark: paint('ashlar', 0x4f4d48, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.11 }),
    basaltXY: paint('ashlar', 0x34363d, { plane: 'xy', courseH: 5, blockW: 7, variance: 0.10 }),
    basaltDark: paint('ashlar', 0x23242b, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.09 }),
    basaltXZ: paint('ashlar', 0x3a3d46, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.10 }),
    limestoneXY: paint('ashlar', 0x8f8a7c, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.10 }),
    limestoneDark: paint('ashlar', 0x656157, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.10 }),
    terracottaXY: paint('ashlar', 0x8c563f, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.11 }),
    bone: paint('plaster', 0xd6cab0, { plane: 'xy', variance: 0.09 }),
    boneAged: paint('plaster', 0xb8aa8b, { plane: 'xy', variance: 0.10 }),
    tuskIvory: paint('plaster', 0xe2d8c0, { plane: 'xy', variance: 0.08 }),
    iron: paint('metal', 0x4a4f57, { variance: 0.09 }),
    ironRust: paint('metal', 0x62463a, { variance: 0.11 }),
    steel: paint('metal', 0x8b95a3, { variance: 0.08 }),
    silverWire: paint('metal', 0xb6beca, { variance: 0.07 }),
    brass: paint('metal', 0xb88f44, { variance: 0.08 }),
    bronze: paint('metal', 0x8b7042, { variance: 0.10 }),
    verdigris: paint('metal', 0x4f7e72, { variance: 0.11 }),
    crimsonLacquer: paint('glaze', 0x8d2222, { variance: 0.09 }),
    rope: paint('thatch', 0xa4885a, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.09 }),
    reedXZ: paint('thatch', 0x9b864c, { plane: 'xz', courseH: 3, blockW: 5, variance: 0.12 }),
    reedXY: paint('thatch', 0x87743f, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.12 }),
    reedDark: paint('thatch', 0x60522e, { plane: 'xy', courseH: 3, blockW: 4, variance: 0.11 }),
    hideBrown: paint('plaster', 0x6f4c30, { plane: 'xz', variance: 0.11 }),
    hideDark: paint('plaster', 0x4c3422, { plane: 'xz', variance: 0.10 }),
    hideTan: paint('plaster', 0x8e6640, { plane: 'xz', variance: 0.10 }),
    hideOchre: paint('plaster', 0x9b5a2e, { plane: 'xy', variance: 0.10 }),
    furGrey: paint('fur', 0x6e6257, { variance: 0.12 }),
    furDark: paint('fur', 0x3b332d, { variance: 0.10 }),
    furFrost: paint('fur', 0x9da0a3, { variance: 0.10 }),
    clothRed: paint('silk', 0x8e2422, { variance: 0.09 }),
    clothOchre: paint('silk', 0x9b4d22, { variance: 0.10 }),
    silkDrow: paint('silk', 0x3b2149, { variance: 0.09 }),
    spiderSilk: paint('silk', 0xcfd6dc, { variance: 0.08 }),
    moss: paint('fur', 0x465e30, { variance: 0.12 }),
    mossDark: paint('fur', 0x314521, { variance: 0.11 }),
    mud: paint('plaster', 0x4a3b2c, { plane: 'xz', variance: 0.10 }),
    soilDark: paint('plaster', 0x3f3226, { plane: 'xz', variance: 0.11 }),
    snow: paint('plaster', 0xcfd8e2, { plane: 'xz', variance: 0.06 }),
    ice: paint('glaze', 0x88c8e2, { variance: 0.09 }),
    voidBlack: () => 0x16141a,
    emberOrange: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff9d32 : 0xffcb5c,
    emberCore: () => 0xffe48c,
    spiritTeal: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x42ded0 : 0x8ef7eb,
    amberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffa838 : 0xffd268,
    violetGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa95cf5 : 0xd8a8ff,
    venomGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5be86b : 0xb2ff8c,
  };
}

/**
 * 6-connected Bresenham/supercover thick tapered line — guarantees zero diagonal breaks
 * so `pruneFloatingVoxels({ policy: 'ground' })` never drops thin poles, chains, or guy ropes.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const knotAmp = opts.knotAmp ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 1.5));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const knot = knotAmp ? Math.sin(t * Math.PI * 3.1 + (opts.seed ?? 0)) * knotAmp : 0;
    const cx = p0[0] + dx * t + bendX * bow + knot * 0.4;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow + knot * 0.25;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    // Bridge any 6-connected step gap whenever sphere radius cannot guarantee face overlap
    if (prev && r < 1.25) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        if (g.inBounds(px, py, pz)) {
          g.set(px, py, pz, evalColor(colorFn, px, py, pz, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      if (g.inBounds(cur[0], cur[1], cur[2])) {
        g.set(cur[0], cur[1], cur[2], evalColor(colorFn, cur[0], cur[1], cur[2], t), matKey);
      }
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12) {
              const px = cur[0] + ox;
              const py = cur[1] + oy;
              const pz = cur[2] + oz;
              if (g.inBounds(px, py, pz)) {
                g.set(px, py, pz, evalColor(colorFn, px, py, pz, t), matKey);
              }
            }
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawCap(g, x, y, z, r, colorFn, matKey) {
  const ir = Math.ceil(r);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        const px = Math.round(x + dx);
        const py = Math.round(y);
        const pz = Math.round(z + dz);
        if (g.inBounds(px, py, pz)) {
          g.set(px, py, pz, evalColor(colorFn, px, py, pz, 0), matKey);
        }
      }
    }
  }
}

/**
 * Draw an organic multi-segment curved bone/rib/tusk/horn from control points
 * `[[x, y, z, radius], ...]`.
 */
export function drawBoneCurve(g, pts, colorFn, tipColorFn = null, matKey = 'plaster') {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const isLast = i === pts.length - 2;
    drawBeam(
      g,
      [a[0], a[1], a[2]],
      [b[0], b[1], b[2]],
      a[3],
      b[3],
      (x, y, z, t) => {
        if (isLast && tipColorFn && t > 0.55) return evalColor(tipColorFn, x, y, z, t);
        return evalColor(colorFn, x, y, z, (i + t) / (pts.length - 1));
      },
      matKey
    );
  }
}

/**
 * Helical/crossed rope lashing wrapped around a joint at `(cx, cy, cz)`.
 */
export function drawRopeLashing(g, cx, cy, cz, radius, wraps = 3, colorFn = 0xa4885a, matKey = 'thatch') {
  for (let w = 0; w < wraps; w += 1) {
    const wy = cy + (w - (wraps - 1) * 0.5) * 1.15;
    const segs = Math.max(16, Math.round(radius * 9));
    for (let s = 0; s < segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const tilt = Math.sin(a + w * 1.25) * 0.55;
      const px = Math.round(cx + Math.cos(a) * radius);
      const py = Math.round(wy + tilt);
      const pz = Math.round(cz + Math.sin(a) * radius);
      if (g.inBounds(px, py, pz)) {
        g.set(px, py, pz, evalColor(colorFn, px, py, pz, w / wraps), matKey);
      }
      if (g.inBounds(px, py + 1, pz) && radius >= 2.2) {
        g.set(px, py + 1, pz, evalColor(colorFn, px, py + 1, pz, w / wraps), matKey);
      }
    }
  }
}

/**
 * Horizontal organic ground apron at y=0..height keeping `minY === 0` grounded firmly.
 */
export function drawGroundPad(g, cx, cz, rx, rz, maxH, colorFn, matKey, opts = {}) {
  const edgeColorFn = opts.edgeColorFn ?? colorFn;
  const edgeMatKey = opts.edgeMatKey ?? matKey;
  const pebbleColorFn = opts.pebbleColorFn ?? null;
  const seed = opts.seed ?? 11;
  const x0 = Math.max(0, Math.floor(cx - rx - 2));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 2));
  const z0 = Math.max(0, Math.floor(cz - rz - 2));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 2));

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const nx = (x - cx) / Math.max(1, rx);
      const nz = (z - cz) / Math.max(1, rz);
      const warp = Math.sin(x * 0.14 + z * 0.11 + seed) * 0.08 + Math.cos(x * 0.23 - z * 0.17) * 0.05;
      const d = Math.hypot(nx, nz) + warp;
      if (d <= 0.96) {
        const h = d < 0.65 ? maxH : 0;
        const isEdge = d > 0.78;
        const cf = isEdge ? edgeColorFn : colorFn;
        const mk = isEdge ? edgeMatKey : matKey;
        for (let y = 0; y <= h; y += 1) {
          g.set(x, y, z, evalColor(cf, x, y, z, d), mk);
        }
        if (pebbleColorFn && d > 0.72 && d < 0.93 && hash2(x, z, seed + 5) > 0.95) {
          g.set(x, 1, z, evalColor(pebbleColorFn, x, 1, z, d), opts.pebbleMatKey ?? 'stone');
        }
      }
    }
  }
}

/**
 * Multi-voxel boulder/rock mound with optional moss/snow top dusting.
 */
export function drawRockMound(g, cx, cy, cz, rx, ry, rz, stoneFn, opts = {}) {
  const matKey = opts.matKey ?? 'stone';
  const topFn = opts.topFn ?? null;
  const topMat = opts.topMat ?? 'foliage';
  const topThreshold = opts.topThreshold ?? 0.62;
  const seed = opts.seed ?? 37;
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry * 0.4));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry + 1));
  const z0 = Math.max(0, Math.floor(cz - rz - 1));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 1));

  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - cy) / Math.max(1, ry);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) / Math.max(1, rz);
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - cx) / Math.max(1, rx);
        const facet = Math.sin(x * 0.35 + seed) * 0.09 + Math.cos(z * 0.31 - y * 0.27 + seed) * 0.09;
        const r = Math.hypot(nx, Math.max(0, ny) * 1.05, nz) + facet;
        if (r <= 0.96) {
          const isTop = topFn && ny > topThreshold && hash3(x, y, z, seed + 9) > 0.35;
          if (isTop) {
            g.set(x, y, z, evalColor(topFn, x, y, z, ny), topMat);
          } else {
            g.set(x, y, z, evalColor(stoneFn, x, y, z, ny), matKey);
          }
        }
      }
    }
  }
}

/**
 * Faceted hexagonal basalt pillar cluster element.
 */
export function drawBasaltColumn(g, cx, cz, y0, y1, radius, colorFn, matKey = 'stone', slantX = 0, slantZ = 0) {
  const h = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / h;
    const ox = slantX * t;
    const oz = slantZ * t;
    const r = radius * (1 - t * 0.08);
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        // Hexagonal prism distance
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexDist = Math.max(ax * 0.866 + az * 0.5, az);
        if (hexDist <= r) {
          const px = Math.round(cx + ox + dx);
          const pz = Math.round(cz + oz + dz);
          if (g.inBounds(px, y, pz)) {
            g.set(px, y, pz, evalColor(colorFn, px, y, pz, t), matKey);
          }
        }
      }
    }
  }
}

/**
 * Detailed carved skull with recessed dark eye sockets, nose notch, cheekbones, and jaw.
 * Oriented facing +Z (or rotated via `dirX`/`dirZ` axis signs).
 */
export function drawSkull(g, cx, cy, cz, scale, boneFn, opts = {}) {
  const matKey = opts.matKey ?? 'plaster';
  const dirZ = opts.dirZ ?? 1;
  const rx = Math.max(2, Math.round(3.0 * scale));
  const ry = Math.max(2, Math.round(3.1 * scale));
  const rz = Math.max(2, Math.round(2.7 * scale));

  // Cranium dome
  g.ellipsoid(cx, cy + ry * 0.25, cz, rx, ry * 0.85, rz, boneFn, matKey);
  // Lower jaw / maxilla
  g.box(
    Math.round(cx - rx * 0.62),
    Math.round(cy - ry * 0.85),
    Math.round(cz + (dirZ > 0 ? -0.3 : -rz * 0.72)),
    Math.round(cx + rx * 0.62),
    Math.round(cy - ry * 0.1),
    Math.round(cz + (dirZ > 0 ? rz * 0.78 : 0.3)),
    boneFn,
    matKey
  );
  // Cheekbone ridges
  const fz = Math.round(cz + dirZ * (rz - 0.3));
  const eyeY = Math.round(cy + ry * 0.05);
  const eyeOff = Math.max(1, Math.round(rx * 0.45));
  const dark = () => 0x1a1514;
  g.box(cx - eyeOff - 1, eyeY - 1, fz - dirZ, cx - eyeOff + (scale > 1.2 ? 0 : 0), eyeY, fz + dirZ, dark, 'stone');
  g.box(cx + eyeOff - (scale > 1.2 ? 0 : 0), eyeY - 1, fz - dirZ, cx + eyeOff + 1, eyeY, fz + dirZ, dark, 'stone');
  // Nasal cavity
  if (g.inBounds(cx, eyeY - 2, fz)) g.set(cx, eyeY - 2, fz, 0x1a1514, 'stone');
  if (g.inBounds(cx, eyeY - 2, fz + dirZ)) g.set(cx, eyeY - 2, fz + dirZ, 0x1a1514, 'stone');
  // Tooth notches
  if (scale >= 1.1) {
    for (let tx = -Math.round(rx * 0.4); tx <= Math.round(rx * 0.4); tx += 2) {
      if (g.inBounds(cx + tx, Math.round(cy - ry * 0.65), fz)) {
        g.set(cx + tx, Math.round(cy - ry * 0.65), fz, 0x3b302a, 'stone');
      }
    }
  }
  if (opts.warPaintHex !== undefined) {
    for (let y = Math.round(cy + 1); y <= Math.round(cy + ry * 0.8); y += 1) {
      if (g.inBounds(cx, y, fz)) g.set(cx, y, fz, opts.warPaintHex, 'glaze');
    }
  }
}

/**
 * 6-connected chain of alternating vertical/horizontal iron or bronze links.
 */
export function drawChain(g, p0, p1, sag, colorFn, matKey = 'iron') {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(8, Math.ceil(dist * 2.2));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t - Math.sin(t * Math.PI) * sag);
    const z = Math.round(p0[2] + dz * t);
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== x || py !== y || pz !== z) {
        if (px !== x) px += Math.sign(x - px);
        else if (py !== y) py += Math.sign(y - py);
        else if (pz !== z) pz += Math.sign(z - pz);
        if (g.inBounds(px, py, pz)) {
          g.set(px, py, pz, evalColor(colorFn, px, py, pz, t), matKey);
        }
      }
    }
    if (g.inBounds(x, y, z)) {
      g.set(x, y, z, evalColor(colorFn, x, y, z, t), matKey);
      // Alternating tiny link nubs every 3rd step for readable chain silhouette
      if (i % 4 === 1) {
        if (((i >> 2) & 1) === 0 && g.inBounds(x + 1, y, z)) {
          g.set(x + 1, y, z, evalColor(colorFn, x + 1, y, z, t), matKey);
        } else if (g.inBounds(x, y, z + 1)) {
          g.set(x, y, z + 1, evalColor(colorFn, x, y, z + 1, t), matKey);
        }
      }
    }
    prev = [x, y, z];
  }
}

/**
 * Iron brazier bowl on legs or stone pedestal with glowing ember bed seated directly inside.
 */
export function drawFireBrazier(g, cx, yBase, cz, radius, ironFn, glowFn, opts = {}) {
  const height = opts.height ?? 14;
  const bowlY = yBase + height;
  const rimH = Math.max(3, Math.round(radius * 0.7));
  // Pedestal or 3 splayed legs grounded at yBase
  if (opts.tripod !== false) {
    for (let k = 0; k < 3; k += 1) {
      const a = (k / 3) * Math.PI * 2 + 0.3;
      const fx = cx + Math.cos(a) * (radius + 2.2);
      const fz = cz + Math.sin(a) * (radius + 2.2);
      drawBeam(g, [fx, yBase, fz], [cx + Math.cos(a) * (radius * 0.65), bowlY - 1, cz + Math.sin(a) * (radius * 0.65)], 1.0, 0.9, ironFn, 'iron');
    }
  } else {
    g.box(cx - Math.ceil(radius * 0.65), yBase, cz - Math.ceil(radius * 0.65), cx + Math.ceil(radius * 0.65), bowlY, cz + Math.ceil(radius * 0.65), opts.pedestalFn ?? ironFn, opts.pedestalMat ?? 'stone');
  }
  // Iron collar & solid bowl floor
  drawCap(g, cx, bowlY - 1, cz, radius * 0.78, ironFn, 'iron');
  drawCap(g, cx, bowlY, cz, radius, ironFn, 'iron');
  // Bowl cage prongs / rim (6-connected vertical beams from solid bowl floor up to flared rim)
  const prongCount = 6;
  const topR = radius + rimH * 0.35;
  for (let p = 0; p < prongCount; p += 1) {
    const a = (p / prongCount) * Math.PI * 2;
    drawBeam(
      g,
      [Math.round(cx + Math.cos(a) * radius * 0.9), bowlY, Math.round(cz + Math.sin(a) * radius * 0.9)],
      [Math.round(cx + Math.cos(a) * topR), bowlY + rimH, Math.round(cz + Math.sin(a) * topR)],
      0.7,
      0.7,
      ironFn,
      'iron'
    );
  }
  const rimSegs = Math.max(24, Math.round(topR * 12));
  for (let s = 0; s < rimSegs; s += 1) {
    const a0 = (s / rimSegs) * Math.PI * 2;
    const a1 = ((s + 1) / rimSegs) * Math.PI * 2;
    drawBeam(
      g,
      [Math.round(cx + Math.cos(a0) * topR), bowlY + rimH, Math.round(cz + Math.sin(a0) * topR)],
      [Math.round(cx + Math.cos(a1) * topR), bowlY + rimH, Math.round(cz + Math.sin(a1) * topR)],
      0.65,
      0.65,
      ironFn,
      'iron'
    );
  }
  // Grounded glowing ember mound + flame tongues directly touching bowlY
  const er = Math.max(1.5, radius - 0.8);
  for (let y = bowlY + 1; y <= bowlY + rimH + 2; y += 1) {
    const t = (y - (bowlY + 1)) / (rimH + 2);
    const rr = er * (1 - t * 0.68);
    const ir = Math.ceil(rr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= rr + (t > 0.5 ? hash2(cx + dx, cz + dz, y) * 0.45 : 0)) {
          g.set(cx + dx, y, cz + dz, evalColor(glowFn, cx + dx, y, cz + dz, t), 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Hanging wrought-iron lantern or fire-cage (6-connected from top chain link!).
 */
export function drawHangingLantern(g, cx, yTop, cz, cageH, cageR, ironFn, glowFn, opts = {}) {
  const yBot = yTop - cageH;
  const barR = Math.max(1, Math.round(cageR));
  // Cap hood & base plate guaranteed wide enough to weld all 4 cardinal bars + top chain
  drawCap(g, cx, yTop, cz, barR + 1.0, ironFn, 'iron');
  drawCap(g, cx, yTop + 1, cz, Math.max(1.2, barR * 0.65), ironFn, 'iron');
  drawCap(g, cx, yBot, cz, barR + 0.6, ironFn, 'iron');
  // 4 cardinal cage bars spanning yBot..yTop (100% 6-connected to cap and base!)
  const barPts = [
    [-barR, 0], [barR, 0], [0, -barR], [0, barR],
  ];
  for (const [ox, oz] of barPts) {
    for (let y = yBot; y <= yTop; y += 1) {
      g.set(cx + ox, y, cz + oz, evalColor(ironFn, cx + ox, y, cz + oz), 'iron');
    }
  }
  // Glowing core seated directly on yBot and welded cleanly up to yTop - 1
  const gr = Math.max(1.0, barR - 0.9);
  const iy0 = yBot + 1;
  const iy1 = yTop - 1;
  const glowMat = opts.glowMat ?? 'emissive_rune';
  for (let y = iy0; y <= iy1; y += 1) {
    const ir = Math.ceil(gr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= gr + 0.15) {
          g.set(cx + dx, y, cz + dz, evalColor(glowFn, cx + dx, y, cz + dz), glowMat);
        }
      }
    }
  }
  // Bottom finial spike directly under center of base plate
  if (g.inBounds(cx, yBot - 1, cz)) g.set(cx, yBot - 1, cz, evalColor(ironFn, cx, yBot - 1, cz), 'iron');
}

/**
 * Draped hanging banner/pennant attached to a crossbar at `yTop`, width `halfW * 2 + 1`, height `len`.
 */
export function drawBanner(g, cx, yTop, cz, halfW, len, clothFn, trimFn, opts = {}) {
  const matKey = opts.matKey ?? 'fabric';
  const dirAxis = opts.axis ?? 'x'; // banner faces +Z/-Z when axis === 'x'
  const crossbarMat = opts.crossbarMat ?? 'timber';
  const crossbarFn = opts.crossbarFn ?? (() => 0x5c422c);
  const brassFn = opts.brassFn ?? (() => 0xb88f44);
  const swallowTail = opts.swallowTail ?? true;
  const emblemFn = opts.emblemFn ?? null;
  const waveAmp = opts.waveAmp ?? 0.9;

  // Crossbar + brass collars
  for (let u = -halfW - 2; u <= halfW + 2; u += 1) {
    const x = dirAxis === 'x' ? cx + u : cx;
    const z = dirAxis === 'x' ? cz : cz + u;
    const isEnd = Math.abs(u) >= halfW + 1;
    g.set(x, yTop, z, evalColor(isEnd ? brassFn : crossbarFn, x, yTop, z), isEnd ? 'brass' : crossbarMat);
  }
  // Optional mounting struts back to solid wall/pole (center + flanks for single-pole and wall mounts)
  if (typeof opts.mountBackZ === 'number' && dirAxis === 'x') {
    for (const sx of [-Math.max(1, halfW - 1), 0, Math.max(1, halfW - 1)]) {
      drawBeam(g, [cx + sx, yTop, cz], [cx + sx, yTop, opts.mountBackZ], 0.7, 0.7, crossbarFn, crossbarMat);
    }
  }

  let prevSway = 0;
  for (let dy = 1; dy <= len; dy += 1) {
    const t = dy / len;
    const y = yTop - dy;
    const rawSway = dy <= 2 ? 0 : Math.round(Math.sin((t - 0.04) * Math.PI * 1.45 + (opts.seed ?? 0)) * waveAmp);
    // Clamp step change to 1 voxel and bridge normal axis for strict 6-connectivity
    const sway = prevSway + Math.max(-1, Math.min(1, rawSway - prevSway));
    for (let u = -halfW; u <= halfW; u += 1) {
      const nu = Math.abs(u) / Math.max(1, halfW);
      // Tattered / swallow-tail notch bottom
      if (swallowTail && t > 0.72) {
        const cut = 1.0 - Math.abs((t - 0.72) / 0.28);
        if (nu < 0.1 + (1 - cut) * 0.65 && t > 0.76 + nu * 0.24) continue;
      }
      if (opts.tattered && t > 0.80 && hash2(u + cx, dy, opts.seed ?? 19) < (t - 0.75) * 1.6) continue;

      const isBorder = Math.abs(u) === halfW || dy === 1;
      const isEmblem = emblemFn && t > 0.22 && t < 0.68 && emblemFn(u / Math.max(1, halfW), (t - 0.22) / 0.46);
      const col = isEmblem ? evalColor(opts.emblemColor ?? 0xdcd4c0, cx + u, y, cz + sway, t) : evalColor(isBorder ? trimFn : clothFn, cx + u, y, cz + sway, t);
      const mk = isEmblem && opts.emblemMat ? opts.emblemMat : matKey;
      const sLo = Math.min(prevSway, sway);
      const sHi = Math.max(prevSway, sway);
      for (let sw = sLo; sw <= sHi; sw += 1) {
        const x = dirAxis === 'x' ? cx + u : cx + sw;
        const z = dirAxis === 'x' ? cz + sw : cz + u;
        if (g.inBounds(x, y, z)) g.set(x, y, z, col, mk);
        if (opts.thick && g.inBounds(x + (dirAxis === 'x' ? 0 : 1), y, z + (dirAxis === 'x' ? 1 : 0))) {
          g.set(x + (dirAxis === 'x' ? 0 : 1), y, z + (dirAxis === 'x' ? 1 : 0), col, mk);
        }
      }
    }
    prevSway = sway;
  }
}

/**
 * Staved wooden barrel with iron hoops and recessed lids.
 */
export function drawBarrel(g, cx, y0, cz, height, maxR, woodFn, ironFn) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const bulge = Math.sin(t * Math.PI);
    const r = maxR * (0.82 + bulge * 0.20);
    const isHoop = dy === 2 || dy === height - 2 || dy === Math.round(height * 0.5);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.1) {
          const px = cx + dx;
          const pz = cz + dz;
          const isRim = d >= r - 0.85;
          if (isHoop && isRim) {
            g.set(px, y0 + dy, pz, evalColor(ironFn, px, y0 + dy, pz), 'iron');
          } else if (dy === height && !isRim) {
            g.set(px, y0 + dy - 1, pz, evalColor(woodFn, px, y0 + dy, pz), 'endgrain');
          } else {
            g.set(px, y0 + dy, pz, evalColor(woodFn, px, y0 + dy, pz), 'timber');
          }
        }
      }
    }
  }
}

/**
 * Icicle cluster hanging straight down from ceiling anchor `(cx, yTop, cz)`.
 */
export function drawIcicleCluster(g, cx, yTop, cz, count, maxLen, iceFn, seed = 41) {
  for (let i = 0; i < count; i += 1) {
    const ox = count === 1 ? 0 : Math.round((hash2(i, 1, seed) - 0.5) * 6);
    const oz = count === 1 ? 0 : Math.round((hash2(i, 2, seed) - 0.5) * 5);
    const len = Math.max(3, Math.round(maxLen * (0.45 + hash2(i, 3, seed) * 0.55)));
    const baseR = len > 10 ? 1.7 : 1.1;
    for (let dy = 0; dy <= len; dy += 1) {
      const t = dy / len;
      const r = baseR * (1 - t);
      const y = yTop - dy;
      if (y < 0) break;
      const ir = Math.floor(r);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.hypot(dx, dz) <= r + 0.25 && g.inBounds(cx + ox + dx, y, cz + oz + dz)) {
            g.set(cx + ox + dx, y, cz + oz + dz, evalColor(iceFn, cx + ox + dx, y, cz + oz + dz, t), 'ice');
          }
        }
      }
    }
  }
}

/**
 * Radial silk spiderweb sheet between two anchor arcs / points.
 */
export function drawWebStrand(g, p0, p1, sag, silkFn) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(8, Math.ceil(Math.hypot(dx, dy, dz) * 1.6));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t - Math.sin(t * Math.PI) * sag);
    const z = Math.round(p0[2] + dz * t);
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== x || py !== y || pz !== z) {
        if (px !== x) px += Math.sign(x - px);
        else if (py !== y) py += Math.sign(y - py);
        else if (pz !== z) pz += Math.sign(z - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalColor(silkFn, px, py, pz, t), 'silk');
      }
    }
    if (g.inBounds(x, y, z)) g.set(x, y, z, evalColor(silkFn, x, y, z, t), 'silk');
    prev = [x, y, z];
  }
}

export function drawWeaponCleaver(g, x, y0, z, h, woodFn, steelFn, ironFn) {
  // Handle
  for (let y = y0; y <= y0 + Math.round(h * 0.34); y += 1) {
    g.set(x, y, z, evalColor(woodFn, x, y, z), 'timber');
    g.set(x, y, z + 1, evalColor(woodFn, x, y, z + 1), 'timber');
  }
  // Tang guard
  g.box(x - 1, y0 + Math.round(h * 0.34), z - 1, x + 1, y0 + Math.round(h * 0.37), z + 1, ironFn, 'iron');
  // Broad notched cleaver blade
  for (let y = y0 + Math.round(h * 0.37); y <= y0 + h; y += 1) {
    const t = (y - (y0 + h * 0.37)) / Math.max(1, h * 0.63);
    const w = t > 0.85 ? 2 : 3;
    for (let dz = 0; dz <= w; dz += 1) {
      if (t > 0.45 && t < 0.56 && dz === w) continue; // battle notch
      const col = dz === w ? 0xbec7d2 : evalColor(steelFn, x, y, z + dz, t);
      g.set(x, y, z + dz, col, 'forged_metal');
    }
  }
}

/**
 * Shared finalizer: prunes disconnected orphan voxels (grounded policy), verifies
 * `ctx.inspectGrid` hook via `finish()`, and tags `craftTier: 'v3_mastercraft'`.
 */
export function finishLair(id, g, ctx = {}, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx, extra);
}
