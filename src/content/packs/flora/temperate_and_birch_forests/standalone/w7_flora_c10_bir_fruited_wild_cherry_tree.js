/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_fruited_wild_cherry_tree.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT2):
 * c10_bir_fruited_wild_cherry_tree (Fruited Wild Cherry Tree).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_fruited_wild_cherry_tree';

export const spec = Object.freeze({
  id: entryId,
  name: 'Fruited Wild Cherry Tree',
  category: 'flora',
  botanicalTier: 'opt2',
  archetype: 'opt2_blossom_tree',
  voxelSizeMeters: 0.05,
  tags: Object.freeze(['flora', 'opt2', 'opt2_blossom_tree']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt2']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.55, 4.1, 3.4]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.55, 4.1, 3.4]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt2',
  stiffness: 0.55,
  amplitudeM: 0.11,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 71,
});

function hash3(x, y, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1597334677);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise3(x, y, z, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);
  const c000 = hash3(xi, yi, zi, seed);
  const c100 = hash3(xi + 1, yi, zi, seed);
  const c010 = hash3(xi, yi + 1, zi, seed);
  const c110 = hash3(xi + 1, yi + 1, zi, seed);
  const c001 = hash3(xi, yi, zi + 1, seed);
  const c101 = hash3(xi + 1, yi, zi + 1, seed);
  const c011 = hash3(xi, yi + 1, zi + 1, seed);
  const c111 = hash3(xi + 1, yi + 1, zi + 1, seed);
  const x00 = c000 + (c100 - c000) * u;
  const x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u;
  const x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v;
  const y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

function stampFlaredRoots(g, cx, cz, rootCount, reachMin, reachMax, collarH, barkFn, mossFn, rnd) {
  for (let r = 0; r < rootCount; r++) {
    const ang = (r / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.42;
    const reach = reachMin + rnd() * (reachMax - reachMin);
    const kneeH = collarH + rnd() * 3.5;
    const steps = 12;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const wiggle = Math.sin(t * Math.PI * 2.2 + r) * 1.1;
      const px = cx + Math.cos(ang) * (2.2 + t * reach) - Math.sin(ang) * wiggle;
      const pz = cz + Math.sin(ang) * (2.2 + t * reach) + Math.cos(ang) * wiggle;
      const py = Math.max(0, Math.pow(1 - t, 1.55) * kneeH);
      const rad = Math.max(0.85, (1 - t * 0.72) * 2.6);
      g.ellipsoid(px, py, pz, rad, rad * 0.85, rad, barkFn, 'bark');
      if (t > 0.25 && t < 0.82 && k % 3 === 0) {
        g.ellipsoid(px, py + rad * 0.65, pz, rad * 0.75, 0.85, rad * 0.75, mossFn, 'moss');
      }
    }
  }
  // Small irregular organic moss tufts nestled strictly inside root clefts (zero circular coaster disc!)
  for (let m = 0; m < rootCount; m++) {
    const ma = ((m + 0.5) / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
    const mr = 3.2 + rnd() * 3.2;
    const mx = cx + Math.cos(ma) * mr;
    const mz = cz + Math.sin(ma) * mr;
    g.ellipsoid(mx, 0.8, mz, 2.2 + rnd() * 1.3, 1.1, 1.9 + rnd() * 1.2, mossFn, 'moss');
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.05;
  const g = grid(84, 96, 84, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  const seed = 1117700071;
  let _s = seed >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkMid = paint('timber', 0x5e4a44);
  const barkDark = paint('timber', 0x453531);
  const leafSun = paint('scale', 0xffd6e6);
  const leafMid = paint('scale', 0xf09cb8);
  const leafCore = paint('scale', 0xd1658b);
  const leafShade = paint('scale', 0x8a3757);
  const mossCol = paint('scale', 0x4e7531);
  const fruitCol = paint('glaze', 0xc41e3a);

  const cx = 42, cz = 42;
  stampFlaredRoots(g, cx, cz, 6, 10, 15, 11, barkDark, mossCol, rnd);
  // Gnarled fluted trunk with organic lean and bark ridges
  const trunkTop = 48;
  const phaseX = (seed % 7) * 0.9;
  const phaseZ = ((seed >> 3) % 7) * 0.9;
  for (let y = 0; y <= trunkTop; y++) {
    const t = y / trunkTop;
    const swayX = Math.sin(t * 2.3 + phaseX) * 3.0;
    const swayZ = Math.cos(t * 1.9 + phaseZ) * 2.4;
    const rad = Math.max(1.4, (1 - t * 0.68) * 5.2 + Math.pow(1 - t, 3.0) * 1.8);
    const rMax = Math.ceil(rad + 1);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const ang = Math.atan2(dz, dx);
        const flute = rad * (1 + 0.14 * Math.sin(ang * 5 + y * 0.13));
        if (Math.hypot(dx, dz) > flute) continue;
        const isGroove = Math.sin(ang * 5 + y * 0.13) < -0.45;
        const col = isGroove || y % 5 === 0 ? barkDark : barkMid;
        g.set(Math.round(cx + swayX + dx), y, Math.round(cz + swayZ + dz), col, 'bark');
      }
    }
  }
  // Forked primary limbs + secondary branches visibly extending into canopy cavities
  const limbCount = 7;
  const clusters = [];
  for (let i = 0; i < limbCount; i++) {
    const a = (i / limbCount) * Math.PI * 2 + (rnd() - 0.5) * 0.36;
    const reach = 15 + rnd() * 13;
    const startY = 30 + (i % 3) * 5;
    const midY = startY + 9 + rnd() * 6;
    const endY = midY + 9 + rnd() * 8;
    const mx = cx + Math.cos(a) * reach * 0.52;
    const mz = cz + Math.sin(a) * reach * 0.52;
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(g, [[cx, startY, cz], [mx, midY, mz], [ex, endY, ez]], barkMid, 1.55, 'bark');
    // Secondary forked sub-branch
    const fa = a + (i % 2 === 0 ? 0.58 : -0.58);
    const fx = mx + Math.cos(fa) * (9 + rnd() * 6);
    const fz = mz + Math.sin(fa) * (9 + rnd() * 6);
    const fy = midY + 8 + rnd() * 6;
    strand(g, [[mx, midY, mz], [fx, fy, fz]], barkDark, 1.0, 'bark');
    clusters.push([ex, endY + 4, ez, 10.5 + rnd() * 4.0, 6.4 + rnd() * 2.6]);
    clusters.push([fx, fy + 4, fz, 9.2 + rnd() * 3.4, 5.8 + rnd() * 2.2]);
  }
  clusters.push([cx - 2, 69, cz + 2, 13.0, 8.2]);
  clusters.push([cx + 5, 74, cz - 4, 10.8, 7.2]);
  clusters.push([cx - 5, 64, cz - 6, 9.8, 6.4]);

  // Jagged 3D-noise-eroded botanical leaf clusters with sky-light cavities & per-voxel sun-dappled gradients
  const canopyMinY = 34;
  const canopySpanY = 48;
  const stride = lod1 ? 2 : 1;
  for (let ci = 0; ci < clusters.length; ci++) {
    const [bx, by, bz, rx, ry] = clusters[ci];
    const rz = rx * (0.9 + (ci % 3) * 0.08);
    const x0 = Math.max(1, Math.floor(bx - rx * 1.25));
    const x1 = Math.min(g.dimX - 2, Math.ceil(bx + rx * 1.25));
    const y0 = Math.max(8, Math.floor(by - ry * 1.25));
    const y1 = Math.min(g.dimY - 2, Math.ceil(by + ry * 1.25));
    const z0 = Math.max(1, Math.floor(bz - rz * 1.25));
    const z1 = Math.min(g.dimZ - 2, Math.ceil(bz + rz * 1.25));

    for (let y = y0; y <= y1; y += stride) {
      const dy = (y - by) / ry;
      for (let z = z0; z <= z1; z += stride) {
        const dz = (z - bz) / rz;
        for (let x = x0; x <= x1; x += stride) {
          const dx = (x - bx) / rx;
          const d = Math.hypot(dx, dy * 1.08, dz);
          if (d > 1.28) continue;

          const nMacro = vnoise3(x * 0.21, y * 0.23, z * 0.21, seed + ci * 17);
          const nMicro = vnoise3(x * 0.56, y * 0.56, z * 0.56, seed + 991);
          const edge = d + (nMacro - 0.5) * 0.66 + (nMicro - 0.5) * 0.36;
          if (edge > 0.94) continue;

          const h = hash3(x, y, z, seed + 37);
          // Interior sky-light perforations so light & woody branches peek through airy foliage
          if (d > 0.25 && d < 0.84 && nMacro > 0.66 && h > 0.32) continue;
          // Crisp serrated outer leaf-sprig fringe
          if (edge > 0.78 && h < 0.26) continue;

          // Smooth directional sun-dappled per-voxel shading (zero abrupt horizontal color seams!)
          const localSun = dx * 0.28 + dy * 0.62 + dz * 0.22;
          const crownBias = ((y - canopyMinY) / canopySpanY - 0.48) * 0.42;
          const dither = (h - 0.5) * 0.28 + (nMicro - 0.5) * 0.22;
          const light = localSun * 0.68 + crownBias + dither;

          const col = light > 0.44 ? leafSun : light > 0.06 ? leafMid : light > -0.28 ? leafCore : leafShade;
          if (stride === 1) {
            g.set(x, y, z, col, 'blossom');
          } else {
            g.box(x, y, z, Math.min(g.dimX - 2, x + 1), Math.min(g.dimY - 2, y + 1), Math.min(g.dimZ - 2, z + 1), col, 'blossom');
          }
        }
      }
    }
  }
  // Delicate continuous hanging blossom petal clusters strictly in soft blossom tones (zero stray green, zero floating dots!)
  for (let ci = 0; ci < clusters.length; ci++) {
    const [dx, dy, dz, rx, ry] = clusters[ci];
    const strands = lod1 ? 1 : 3;
    for (let st = 0; st < strands; st++) {
      const sa = rnd() * Math.PI * 2;
      const sx = dx + Math.cos(sa) * rx * 0.52;
      const sz = dz + Math.sin(sa) * rx * 0.52;
      const drop = 3 + Math.floor(rnd() * 4);
      const yTop = Math.round(dy - ry * 0.15);
      const yBot = Math.max(22, yTop - drop);
      strand(g, [[sx, yTop, sz], [sx + (rnd() - 0.5) * 1.2, yBot, sz + (rnd() - 0.5) * 1.2]], st % 2 === 0 ? leafMid : leafSun, 0.75, 'blossom');
    }
  }
  // Crisp orchard fruit accents nestled along lower bough undersides
  if (!lod1) {
    for (let ci = 0; ci < clusters.length; ci++) {
      const [dx, dy, dz, rx, ry] = clusters[ci];
      for (let f = 0; f < 3; f++) {
        const fa = rnd() * Math.PI * 2;
        const fr = rx * (0.45 + rnd() * 0.42);
        const fx = dx + Math.cos(fa) * fr;
        const fz = dz + Math.sin(fa) * fr;
        const fy = dy - ry * (0.35 + rnd() * 0.3);
        g.ellipsoid(fx, fy, fz, 1.15, 1.15, 1.15, fruitCol, 'foliage');
      }
    }
  }
  return finish(id, g, ctx);
}

export default build;
