/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_twin_trunk_silverbirch.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT3):
 * c10_bir_twin_trunk_silverbirch (Twin Trunk Silverbirch).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_twin_trunk_silverbirch';

export const spec = Object.freeze({
  id: entryId,
  name: 'Twin Trunk Silverbirch',
  category: 'flora',
  botanicalTier: 'opt3',
  archetype: 'opt3_birch',
  voxelSizeMeters: 0.0625,
  tags: Object.freeze(['flora', 'opt3', 'opt3_birch', 'twin_trunk']),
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
        sizeM: Object.freeze([4.44, 5, 3.56]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.44, 5, 3.56]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt3',
  stiffness: 0.44,
  amplitudeM: 0.14,
  freqHz: 0.68,
  gustResponse: 0.85,
  phaseSeed: 394,
});

function _buildLeafSprigCards() {
  let s = 2639812394 >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tints = ['#c4e065', '#87b842', '#528529', '#2e5717'];
  const variants = ['birch_sprig_a', 'birch_sprig_b', 'birch_sunlit_tip'];
  const cards = [];
  const total = 580;
  for (let i = 0; i < total; i++) {
    const trunkSide = i % 2 === 0 ? -0.68 : 0.68;
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const layer = i % 3;
    const layerScale = layer === 0 ? 1.0 : layer === 1 ? 0.78 : 0.56;
    const hNorm = 0.34 + v * 0.62;
    const crownH = 5.45;
    const y = Number((hNorm * crownH).toFixed(3));
    const maxR = Math.sin(Math.min(1, Math.max(0.05, (hNorm - 0.28) / 0.7)) * Math.PI) * 1.9 + 0.32;
    const r = maxR * layerScale * (0.82 + rnd() * 0.28);
    const x = Number((trunkSide + Math.cos(theta) * r).toFixed(3));
    const z = Number((Math.sin(theta) * r * 0.95).toFixed(3));
    const pitchDeg = Number((18 + (1 - hNorm) * 42 + (rnd() - 0.5) * 14).toFixed(1));
    const clampedPitch = Math.max(15, Math.min(75, pitchDeg));
    const yawDeg = Number((rnd() * 360).toFixed(1));
    const rollDeg = Number(((rnd() - 0.5) * 48).toFixed(1));
    const pRad = (clampedPitch * Math.PI) / 180;
    const ny = Number(Math.cos(pRad).toFixed(4));
    const nh = Math.sin(pRad);
    const nx = Number((Math.cos(theta) * nh).toFixed(4));
    const nz = Number((Math.sin(theta) * nh).toFixed(4));
    const tintIdx = hNorm > 0.76 ? 0 : hNorm > 0.56 ? 1 : layer === 2 ? 3 : 2;
    cards.push(Object.freeze({
      pos: Object.freeze([x, y, z]),
      normal: Object.freeze([nx, ny, nz]),
      pitchDeg: clampedPitch,
      yawDeg,
      rollDeg,
      scaleM: Number((0.4 + rnd() * 0.32).toFixed(3)),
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
  const g = grid(88, 96, 84, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  const seed = 2639812394;
  let _s = seed >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkMid = paint('plaster', 0xe6e1d6);
  const barkDark = paint('timber', 0x2b2724);
  const barkBase = paint('timber', 0x4a423a);
  const leafSun = paint('scale', 0xc4e065);
  const leafMid = paint('scale', 0x87b842);
  const leafCore = paint('scale', 0x528529);
  const leafShade = paint('scale', 0x2e5717);
  const mossCol = paint('scale', 0x4e7531);

  const cx = 44, cz = 42;
  stampFlaredRoots(g, cx, cz, 7, 10, 15, 10, barkBase, mossCol, rnd);
  // Twin diverging silver-birch trunks with fluted collar and dark horizontal lenticels
  const trunks = [
    { dirX: -1, dirZ: 0.22, topY: 54, spread: 11.5 },
    { dirX: 1, dirZ: -0.22, topY: 48, spread: 10.5 },
  ];
  const clusters = [];
  for (let ti = 0; ti < trunks.length; ti++) {
    const tr = trunks[ti];
    for (let y = 0; y <= tr.topY; y++) {
      const t = y / tr.topY;
      const fork = Math.pow(Math.max(0, (y - 5) / (tr.topY - 5)), 0.85);
      const px = cx + tr.dirX * fork * tr.spread + Math.sin(t * 2.5 + ti) * 1.5;
      const pz = cz + tr.dirZ * fork * tr.spread + Math.cos(t * 2.1 + ti) * 1.3;
      const rad = Math.max(1.2, (1 - t * 0.68) * 3.9);
      const rMax = Math.ceil(rad + 1);
      for (let dz = -rMax; dz <= rMax; dz++) {
        for (let dx = -rMax; dx <= rMax; dx++) {
          const ang = Math.atan2(dz, dx);
          const flute = rad * (1 + 0.12 * Math.sin(ang * 5 + y * 0.14));
          if (Math.hypot(dx, dz) > flute) continue;
          const isLenticel = y >= 7 && (y % 4 === 0) && Math.sin(ang * 3 + y * 0.7) > 0.35;
          g.set(Math.round(px + dx), y, Math.round(pz + dz), y < 7 ? barkBase : isLenticel ? barkDark : barkMid, 'bark');
        }
      }
    }
    const topX = cx + tr.dirX * tr.spread;
    const topZ = cz + tr.dirZ * tr.spread;
    for (let b = 0; b < 5; b++) {
      const ba = (b / 5) * Math.PI * 2 + ti * 0.7 + (rnd() - 0.5) * 0.3;
      const reach = 10 + rnd() * 9;
      const ly = tr.topY - 14 + rnd() * 11;
      const mx = topX + Math.cos(ba) * reach * 0.52;
      const mz = topZ + Math.sin(ba) * reach * 0.52;
      const ex = topX + Math.cos(ba) * reach;
      const ez = topZ + Math.sin(ba) * reach;
      strand(g, [[topX, ly, topZ], [mx, ly + 6, mz], [ex, ly + 14, ez]], barkMid, 1.25, 'bark');
      const twigA = ba + (b % 2 === 0 ? 0.55 : -0.55);
      const tx = mx + Math.cos(twigA) * 7;
      const tz = mz + Math.sin(twigA) * 7;
      strand(g, [[mx, ly + 6, mz], [tx, ly + 13, tz]], barkDark, 0.75, 'bark');
      clusters.push([ex, ly + 16, ez, 9.5 + rnd() * 3.5, 6.2 + rnd() * 2.2]);
      clusters.push([tx, ly + 15, tz, 8.2 + rnd() * 2.8, 5.5 + rnd() * 2.0]);
    }
    clusters.push([topX, tr.topY + 17, topZ, 11.5, 8.0]);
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
