/**
 * @file src/content/packs/props_wilds/ancient_battlefield_relics_and_memorials/relicHelpers.js
 * Shared pure-JS micro-voxel sculpting primitives, material guards, and topology
 * verification helpers for `pack_ancient_battlefield_relics_and_memorials`.
 *
 * Strictly zero `three` imports, zero `matte_voxel` fallbacks, zero static fluids,
 * zero spaced middots, zero Unicode emoji. Valid `paint()` presets only:
 * 'ashlar' | 'plaster' | 'timber' | 'endgrain' | 'tile' | 'thatch' |
 * 'metal' | 'silk' | 'fur' | 'feather' | 'scale' | 'glaze'.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CANONICAL_RELIC_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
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
]));

export const MAX_DRAW_CALLS = 8;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 47) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 83) {
  let h = (
    Math.imul(x | 0, 374761393)
    ^ Math.imul(y | 0, 2147483647)
    ^ Math.imul(z | 0, 668265263)
    ^ Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k)
  );
}

/**
 * Cap each RGB channel <= 0xf0 (240) so vertex shading never overflows to byte normalization.
 */
export function capColorHex(hex) {
  const r = Math.min(0xf0, (hex >> 16) & 255);
  const g = Math.min(0xf0, (hex >> 8) & 255);
  const b = Math.min(0xf0, hex & 255);
  return (r << 16) | (g << 8) | b;
}

function evalCol(c, x, y, z, t = 0) {
  let raw = c;
  let guard = 0;
  while (typeof raw === 'function' && guard < 8) {
    raw = raw(x, y, z, t);
    guard += 1;
  }
  return capColorHex(typeof raw === 'number' ? raw : 0x6a6e70);
}

export function makeWeavePainter(baseHex, accentHex, stepX = 5, stepY = 4) {
  const pBase = paint('silk', baseHex, { variance: 0.06 });
  const pAcc = paint('silk', accentHex, { variance: 0.06 });
  return (x, y, z) => {
    const warp = Math.abs(Math.sin(x * 0.62)) > 0.72;
    const weft = (y % stepY) === 0;
    const rib = ((x + y) % stepX) === 0;
    return capColorHex((warp && weft) || rib ? pAcc(x, y, z) : pBase(x, y, z));
  };
}

export function makeCappedPaint(preset, baseHex, opts) {
  const fn = paint(preset, baseHex, opts);
  return (x, y, z) => capColorHex(fn(x, y, z));
}

export function makeRelicGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > MAX_DRAW_CALLS) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls <= ${MAX_DRAW_CALLS}`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_RELIC_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}"`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(colorOrFn, ix, iy, iz), matKey);
  }
}

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (ax <= bx && ay <= by && az <= bz) {
    g.clearBox(ax, ay, az, bx, by, bz);
  }
}

export function drawCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.45);
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  for (let y = ay; y <= by; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.14) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d <= 1.0) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawOctaPad(g, cx, y0, y1, cz, rx, rz, colorOrFn, matKey, chamfer = 0.72) {
  const ix = Math.ceil(rx + 0.5);
  const iz = Math.ceil(rz + 0.5);
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  for (let y = ay; y <= by; y += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = Math.abs(dx) / Math.max(0.5, rx);
        const nz = Math.abs(dz) / Math.max(0.5, rz);
        if (nx <= 1.0 && nz <= 1.0 && nx + nz <= 1.0 + chamfer) {
          setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam with optional mid-span bow.
 * Every axis transition is stepped singly so thin cords, spears, chains,
 * and branches never shear diagonally at LOD0 or LOD1.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        const rx = Math.abs(cur[0] - px);
        const ry = Math.abs(cur[1] - py);
        const rz = Math.abs(cur[2] - pz);
        if (rx >= ry && rx >= rz) px += Math.sign(cur[0] - px);
        else if (ry >= rz) py += Math.sign(cur[1] - py);
        else pz += Math.sign(cur[2] - pz);
        if (r >= 0.72) {
          boxSafe(g, px, py, pz, px + 1, py + (r >= 1.0 ? 1 : 0), pz + 1, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        } else {
          setSafe(g, px, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else if (r < 1.05) {
      boxSafe(g, cur[0], cur[1], cur[2], cur[0] + 1, cur[1] + 1, cur[2] + 1, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * Draw a solid 6-connected heavy iron chain with alternating forged oval link crests.
 */
export function drawHeavyChain6(g, pts, colorFn, highlightHex, matKey = 'iron', coreR = 1.05) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    drawBeam6(g, pts[i], pts[i + 1], coreR, coreR, colorFn, matKey);
  }
  const hi = capColorHex(highlightHex);
  for (let i = 1; i < pts.length; i += 2) {
    const [lx, ly, lz] = pts[i].map(Math.round);
    const vert = (i & 2) === 0;
    if (vert) {
      boxSafe(g, lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, colorFn, matKey);
      setSafe(g, lx, ly + 2, lz, hi, matKey);
      setSafe(g, lx + 1, ly + 2, lz, hi, matKey);
    } else {
      boxSafe(g, lx - 2, ly - 1, lz - 1, lx + 2, ly + 1, lz + 2, colorFn, matKey);
      setSafe(g, lx - 1, ly + 1, lz + 1, hi, matKey);
      setSafe(g, lx, ly + 1, lz + 1, hi, matKey);
    }
  }
}

/**
 * Draw a spoked wheel centered at `(cx, cy, cz)` lying in the YZ plane (axis along X)
 * or XY plane (axis along Z), tilted optionally by `rollRad` around the axle.
 */
export function drawSpokedWheel(g, cx, cy, cz, radius, rimThick, spokeCount, opts = {}) {
  const axis = opts.axis ?? 'x';
  const rimCol = opts.rimCol ?? 0xb88c3b;
  const felloeCol = opts.felloeCol ?? rimCol;
  const spokeCol = opts.spokeCol ?? rimCol;
  const hubCol = opts.hubCol ?? rimCol;
  const rimMat = opts.rimMat ?? 'brass';
  const felloeMat = opts.felloeMat ?? rimMat;
  const spokeMat = opts.spokeMat ?? rimMat;
  const hubMat = opts.hubMat ?? rimMat;
  const halfW = opts.halfWidth ?? 2;
  const hubR = opts.hubRadius ?? 3.5;
  const phase = opts.phase ?? 0.2;
  const clipMinY = opts.clipMinY ?? 0;

  const toWorld = (u, v, w) => {
    if (axis === 'x') return [Math.round(cx + w), Math.round(cy + v), Math.round(cz + u)];
    return [Math.round(cx + u), Math.round(cy + v), Math.round(cz + w)];
  };

  // Rim ring (tire + felloe)
  const rOut = radius;
  const rIn = radius - rimThick;
  const iR = Math.ceil(rOut + 1);
  for (let v = -iR; v <= iR; v += 1) {
    for (let u = -iR; u <= iR; u += 1) {
      const d = Math.hypot(u, v);
      if (d > rOut + 0.15 || d < rIn - 0.15) continue;
      const isTire = d >= rOut - Math.max(1.3, rimThick * 0.48);
      for (let w = -halfW; w <= halfW; w += 1) {
        const [wx, wy, wz] = toWorld(u, v, w);
        if (wy < clipMinY) continue;
        setSafe(g, wx, wy, wz, isTire ? rimCol : felloeCol, isTire ? rimMat : felloeMat);
      }
    }
  }

  // Radial spokes (2+ vox thick so LOD1 keeps every spoke crisp)
  for (let s = 0; s < spokeCount; s += 1) {
    const ang = (s / spokeCount) * Math.PI * 2 + phase;
    const p0 = toWorld(Math.cos(ang) * (hubR * 0.7), Math.sin(ang) * (hubR * 0.7), 0);
    const p1 = toWorld(Math.cos(ang) * (rIn + 0.8), Math.sin(ang) * (rIn + 0.8), 0);
    if (p0[1] >= clipMinY || p1[1] >= clipMinY) {
      const cp0 = [p0[0], Math.max(clipMinY, p0[1]), p0[2]];
      const cp1 = [p1[0], Math.max(clipMinY, p1[1]), p1[2]];
      drawBeam6(g, cp0, cp1, 1.15, 0.95, spokeCol, spokeMat);
    }
  }

  // Central hub cylinder & cap boss
  for (let v = -Math.ceil(hubR); v <= Math.ceil(hubR); v += 1) {
    for (let u = -Math.ceil(hubR); u <= Math.ceil(hubR); u += 1) {
      const d = Math.hypot(u, v);
      if (d > hubR + 0.15) continue;
      for (let w = -halfW - 2; w <= halfW + 2; w += 1) {
        if (d > hubR * 0.6 && Math.abs(w) > halfW + 1) continue;
        const [wx, wy, wz] = toWorld(u, v, w);
        if (wy < clipMinY) continue;
        setSafe(g, wx, wy, wz, hubCol, hubMat);
      }
    }
  }
}

/**
 * Draw a curved botanical tuft (wildflower or fern clump) grounded at `(cx, y0, cz)`.
 */
export function drawWildflowerTuft(g, cx, y0, cz, stemCol, bloomCol, seed = 17, tall = 4) {
  const dirs = [
    [-1, 0], [1, 0], [0, -1], [0, 1], [0, 0],
  ];
  for (let i = 0; i < dirs.length; i += 1) {
    const [dx, dz] = dirs[i];
    const h = tall - (i === 4 ? 0 : Math.floor(hash2(cx + dx, cz + dz, seed + i) * 2));
    for (let y = 0; y <= h; y += 1) {
      setSafe(g, cx + dx, y0 + y, cz + dz, stemCol, 'foliage');
    }
  }
  // 2x2+ blossom cluster so petals remain vibrant at LOD1
  boxSafe(g, cx - 1, y0 + tall, cz - 1, cx + 1, y0 + tall + 1, cz + 1, bloomCol, 'foliage');
  setSafe(g, cx, y0 + tall + 2, cz, bloomCol, 'foliage');
}

export function drawFernTuft(g, cx, y0, cz, leafDark, leafLight, fronds = 6, reach = 10, height = 8, seed = 29) {
  // Grounded moss crown
  boxSafe(g, cx - 2, y0, cz - 2, cx + 2, y0 + 2, cz + 2, leafDark, 'foliage');
  for (let i = 0; i < fronds; i += 1) {
    const ang = (i / fronds) * Math.PI * 2 + (hash2(cx, cz, seed + i) - 0.5) * 0.45;
    const fReach = reach * (0.78 + hash2(i, seed, cz) * 0.36);
    const fH = height * (0.76 + hash2(cx, i, seed) * 0.38);
    const steps = Math.max(8, Math.ceil(fReach * 1.6));
    let prev = [cx, y0 + 1, cz];
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const rad = fReach * t;
      const y = y0 + 1 + Math.sin(t * Math.PI * 0.78) * fH;
      const fx = cx + Math.cos(ang) * rad;
      const fz = cz + Math.sin(ang) * rad;
      const cur = [Math.round(fx), Math.round(y), Math.round(fz)];
      const col = t > 0.58 ? leafLight : leafDark;
      drawBeam6(g, prev, cur, t < 0.78 ? 0.92 : 0.75, 0.75, col, 'foliage');
      // Bold 6-connected bilateral leaflet clusters surviving LOD1 2x2x2 pooling
      if (t > 0.25 && t < 0.78 && (s % 3 === 0)) {
        const px = -Math.sin(ang);
        const pz = Math.cos(ang);
        const wing = 1.6;
        drawBeam6(g, cur, [fx + px * wing, y, fz + pz * wing], 0.74, 0.72, leafLight, 'foliage');
        drawBeam6(g, cur, [fx - px * wing, y, fz - pz * wing], 0.74, 0.72, leafDark, 'foliage');
      }
      prev = cur;
    }
  }
}

/**
 * Helper to measure tight occupied bounds inside a VoxelCraftGrid.
 */
export function measureGridOccupied(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  let count = 0;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          count += 1;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ, count };
}

/**
 * Enforce even-min / odd-max occupied bounding extents on X, Y, and Z so
 * `downsample(2)` produces EXACTLY 0.00% bounds drift across LOD0 -> LOD1!
 * Pads outward strictly with grounded 6-connected corner/cap voxels inside bounds.
 */
export function alignGridForZeroLodDrift(g) {
  const occ = measureGridOccupied(g);
  if (occ.count === 0) return occ;
  const copyFirstNeighborColor = (x, y, z) => {
    const offsets = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]];
    for (const [dx, dy, dz] of offsets) {
      const nx = x + dx;
      const ny = y + dy;
      const nz = z + dz;
      if (g.inBounds(nx, ny, nz)) {
        const idx = g._idx(nx, ny, nz);
        const packed = g.cells[idx];
        if (packed !== 0) {
          const matId = (packed >>> 24) & 0xff;
          const col = packed & 0xffffff;
          const matKey = g.materialKeys[matId - 1] || g.materialKeys[0];
          g.set(x, y, z, col, matKey);
          return true;
        }
      }
    }
    return false;
  };

  // Only adjust single-voxel parity boundaries using existing adjacent ground/tip materials.
  const ensureBoundary = (targetAxis, value, isMin) => {
    for (let y = occ.minY; y <= occ.maxY; y += 1) {
      for (let z = occ.minZ; z <= occ.maxZ; z += 1) {
        for (let x = occ.minX; x <= occ.maxX; x += 1) {
          const coord = targetAxis === 'x' ? x : targetAxis === 'y' ? y : z;
          const refCoord = isMin ? value + 1 : value - 1;
          if (coord !== refCoord) continue;
          if (g.cells[g._idx(x, y, z)] !== 0) {
            const nx = targetAxis === 'x' ? value : x;
            const ny = targetAxis === 'y' ? value : y;
            const nz = targetAxis === 'z' ? value : z;
            if (g.inBounds(nx, ny, nz) && copyFirstNeighborColor(nx, ny, nz)) {
              return true;
            }
          }
        }
      }
    }
    return false;
  };

  if (occ.minX % 2 !== 0 && occ.minX > 0) ensureBoundary('x', occ.minX - 1, true);
  if (occ.maxX % 2 === 0 && occ.maxX + 1 < g.dimX) ensureBoundary('x', occ.maxX + 1, false);
  if (occ.minZ % 2 !== 0 && occ.minZ > 0) ensureBoundary('z', occ.minZ - 1, true);
  if (occ.maxZ % 2 === 0 && occ.maxZ + 1 < g.dimZ) ensureBoundary('z', occ.maxZ + 1, false);
  if (occ.minY % 2 !== 0 && occ.minY > 0) ensureBoundary('y', occ.minY - 1, true);
  if (occ.maxY % 2 === 0 && occ.maxY + 1 < g.dimY) ensureBoundary('y', occ.maxY + 1, false);
  return measureGridOccupied(g);
}

/**
 * Shared finalizer that verifies ground connectivity at LOD0 & LOD1, aligns
 * parity bounds for 0.00% LOD drift, and records exact pruning telemetry.
 */
export function finishRelic(id, g, ctx = {}, extra = {}) {
  const before = measureGridOccupied(g).count;
  const prune0 = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = typeof prune0 === 'number' ? prune0 : (prune0?.pruned ?? 0);
  alignGridForZeroLodDrift(g);
  const after = measureGridOccupied(g).count;

  const d1 = g.downsample(2);
  const prune1 = d1.pruneFloatingVoxels({ policy: 'ground' });
  const lod1RawPruned = typeof prune1 === 'number' ? prune1 : (prune1?.pruned ?? 0);

  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const activePruned = lodLevel >= 1 ? lod1RawPruned : rawPruned;

  const pruneStats = {
    before,
    after,
    pruned: activePruned,
    lod0Pruned: rawPruned,
    lod1Pruned: lod1RawPruned,
  };

  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned: activePruned,
    lod0RawPruned: rawPruned,
    lod1RawPruned,
    droppedVoxels: activePruned,
    occupiedVoxels: after,
    pruneStats,
    forbidStaticWater: true,
  });

  if (handle?.object3D?.userData) {
    Object.assign(handle.object3D.userData, {
      rawPruned: activePruned,
      lod0RawPruned: rawPruned,
      lod1RawPruned,
      droppedVoxels: activePruned,
      occupiedVoxels: after,
      pruneStats,
      forbidStaticWater: true,
    });
  }
  return handle;
}
