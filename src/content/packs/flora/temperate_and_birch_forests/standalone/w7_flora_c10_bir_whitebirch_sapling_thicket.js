/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_whitebirch_sapling_thicket.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT3):
 * c10_bir_whitebirch_sapling_thicket (Whitebirch Sapling Thicket).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_whitebirch_sapling_thicket';

export const spec = Object.freeze({
  id: entryId,
  name: 'Whitebirch Sapling Thicket',
  category: 'flora',
  botanicalTier: 'opt3',
  archetype: 'opt3_birch',
  voxelSizeMeters: 0.0625,
  tags: Object.freeze(['flora', 'opt3', 'opt3_birch', 'sapling_thicket']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt3']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.19, 4.5, 4]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.19, 4.5, 4]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt3',
  stiffness: 0.38,
  amplitudeM: 0.16,
  freqHz: 0.78,
  gustResponse: 0.9,
  phaseSeed: 517,
});

function _buildLeafSprigCards() {
  let s = 3091847517 >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tints = ['#c4e065', '#87b842', '#528529', '#2e5717'];
  const variants = ['birch_sprig_a', 'birch_sprig_b', 'birch_sunlit_tip'];
  const stems = [[-0.65, -0.55], [0.72, -0.45], [-0.45, 0.72], [0.58, 0.62]];
  const cards = [];
  const total = 580;
  for (let i = 0; i < total; i++) {
    const [sx, sz] = stems[i % stems.length];
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const layer = i % 3;
    const layerScale = layer === 0 ? 1.0 : layer === 1 ? 0.78 : 0.56;
    const hNorm = 0.28 + v * 0.68;
    const crownH = 4.85;
    const y = Number((hNorm * crownH).toFixed(3));
    const maxR = Math.sin(Math.min(1, Math.max(0.06, (hNorm - 0.22) / 0.76)) * Math.PI) * 1.45 + 0.28;
    const r = maxR * layerScale * (0.82 + rnd() * 0.28);
    const x = Number((sx + Math.cos(theta) * r).toFixed(3));
    const z = Number((sz + Math.sin(theta) * r).toFixed(3));
    const pitchDeg = Number((18 + (1 - hNorm) * 42 + (rnd() - 0.5) * 14).toFixed(1));
    const clampedPitch = Math.max(15, Math.min(75, pitchDeg));
    const yawDeg = Number((rnd() * 360).toFixed(1));
    const rollDeg = Number(((rnd() - 0.5) * 48).toFixed(1));
    const pRad = (clampedPitch * Math.PI) / 180;
    const ny = Number(Math.cos(pRad).toFixed(4));
    const nh = Math.sin(pRad);
    const nx = Number((Math.cos(theta) * nh).toFixed(4));
    const nz = Number((Math.sin(theta) * nh).toFixed(4));
    const tintIdx = hNorm > 0.76 ? 0 : hNorm > 0.52 ? 1 : layer === 2 ? 3 : 2;
    cards.push(Object.freeze({
      pos: Object.freeze([x, y, z]),
      normal: Object.freeze([nx, ny, nz]),
      pitchDeg: clampedPitch,
      yawDeg,
      rollDeg,
      scaleM: Number((0.36 + rnd() * 0.28).toFixed(3)),
      cardVariant: variants[i % variants.length],
      tintHex: tints[tintIdx],
      windPhase: Number((rnd() * Math.PI * 2).toFixed(3)),
    }));
  }
  return Object.freeze(cards);
}

export const leafSprigCards = _buildLeafSprigCards();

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
  const VS = 0.0625;
  const g = grid(84, 88, 84, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  const seed = 3091847517;
  let _s = seed >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkMid = paint('plaster', 0xe6e1d6);
  const barkDark = paint('timber', 0x2c2824);
  const barkBase = paint('timber', 0x52483f);
  const leafSun = paint('scale', 0xc4e065);
  const leafMid = paint('scale', 0x87b842);
  const leafCore = paint('scale', 0x528529);
  const leafShade = paint('scale', 0x2e5717);
  const mossCol = paint('scale', 0x4e7531);

  const cx = 42, cz = 42;
  stampFlaredRoots(g, cx, cz, 7, 11, 16, 8, barkBase, mossCol, rnd);
  // Four clustered slender whitebirch saplings rising in an interlocking copse
  const saplings = [
    { ox: -10, oz: -8, h: 52, lx: -4, lz: -3, r0: 2.6 },
    { ox: 11, oz: -6, h: 46, lx: 5, lz: -2, r0: 2.3 },
    { ox: -7, oz: 11, h: 42, lx: -3, lz: 4, r0: 2.1 },
    { ox: 9, oz: 9, h: 36, lx: 4, lz: 4, r0: 1.9 },
  ];
  const clusters = [];
  for (let si = 0; si < saplings.length; si++) {
    const sp = saplings[si];
    for (let y = 0; y <= sp.h; y++) {
      const t = y / sp.h;
      const px = cx + sp.ox + sp.lx * t + Math.sin(t * 2.8 + si) * 1.4;
      const pz = cz + sp.oz + sp.lz * t + Math.cos(t * 2.4 + si) * 1.2;
      const rad = Math.max(1.0, sp.r0 * (1 - t * 0.58));
      const col = y < 5 ? barkBase : y % 4 === 0 ? barkDark : barkMid;
      g.ellipsoid(px, y, pz, rad, 1.0, rad, col, 'bark');
    }
    const tx = cx + sp.ox + sp.lx;
    const tz = cz + sp.oz + sp.lz;
    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2 + si * 0.85;
      const reach = 7 + rnd() * 6;
      const ly = sp.h - 11 + b * 3;
      const ex = tx + Math.cos(a) * reach;
      const ez = tz + Math.sin(a) * reach;
      strand(g, [[tx, ly, tz], [ex, ly + 8, ez]], barkMid, 0.85, 'bark');
      clusters.push([ex, ly + 11, ez, 8.2 + rnd() * 2.5, 5.8 + rnd() * 2.0]);
    }
    clusters.push([tx, sp.h + 12, tz, 9.6, 7.0]);
  }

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
            g.set(x, y, z, col, 'foliage');
          } else {
            g.box(x, y, z, Math.min(g.dimX - 2, x + 1), Math.min(g.dimY - 2, y + 1), Math.min(g.dimZ - 2, z + 1), col, 'foliage');
          }
        }
      }
    }
  }


  return finish(id, g, ctx);
}

export default build;
