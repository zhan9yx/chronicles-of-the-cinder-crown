/**
 * @file src/content/packs/flora/standalone/w7_flora_c1_flora_winter_snowladen_larch.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT3):
 * c1_flora_winter_snowladen_larch (Winter Snowladen Larch).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_flora_winter_snowladen_larch';

export const spec = Object.freeze({
  id: entryId,
  name: 'Winter Snowladen Larch',
  category: 'flora',
  botanicalTier: 'opt3',
  archetype: 'opt3_conifer',
  voxelSizeMeters: 0.0625,
  tags: Object.freeze(['flora', 'opt3', 'opt3_conifer']),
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
        sizeM: Object.freeze([3.63, 5.88, 3.56]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.63, 5.88, 3.56]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt3',
  stiffness: 0.42,
  amplitudeM: 0.14,
  freqHz: 0.65,
  gustResponse: 0.85,
  phaseSeed: 287,
});

function _buildLeafSprigCards() {
  let s = 1119942287 >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tints = ['#eef6fa', '#b8d4e0', '#5c8572', '#2f5246'];
  const variants = ['needle_sprig_a', 'needle_sprig_b', 'needle_rime_tip'];
  const cards = [];
  const total = 580;
  for (let i = 0; i < total; i++) {
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const layer = i % 3; // 0: outer shell, 1: mid crown, 2: interior boughs
    const layerScale = layer === 0 ? 1.0 : layer === 1 ? 0.78 : 0.56;
    const hNorm = 0.16 + Math.pow(v, 0.85) * 0.80;
    const crownH = 5.4;
    const y = Number((hNorm * crownH).toFixed(3));
    const maxR = Math.max(0.28, (1.0 - (hNorm - 0.14) / 0.86) * 2.15);
    const r = maxR * layerScale * (0.82 + rnd() * 0.28);
    const x = Number((Math.cos(theta) * r).toFixed(3));
    const z = Number((Math.sin(theta) * r).toFixed(3));
    // 3D outward crown dome normal with organic pitch strictly in [15, 75] deg (NEVER 90 deg vertical!)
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
      scaleM: Number((0.42 + rnd() * 0.34).toFixed(3)),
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
  const g = grid(84, 96, 84, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  const seed = 1119942287;
  let _s = seed >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkMid = paint('timber', 0x5a4c42);
  const barkDark = paint('timber', 0x3d332c);
  const snowPure = paint('plaster', 0xf0f6fa);
  const snowShade = paint('plaster', 0xc4dce8);
  const needleMid = paint('scale', 0x47735e);
  const needleDeep = paint('scale', 0x234538);
  const mossSnow = paint('plaster', 0xddebf2);

  const cx = 42, cz = 42;
  // Flared alpine buttress roots gripping the ground directly at y = 0 (zero circular coaster disc!)
  stampFlaredRoots(g, cx, cz, 6, 9, 14, 10, barkDark, mossSnow, rnd);

  // Tall tapering fluted larch trunk (y = 0..86)
  const trunkTop = 86;
  for (let y = 0; y <= trunkTop; y++) {
    const t = y / trunkTop;
    const swayX = Math.sin(t * 2.1 + 1.4) * 1.1;
    const swayZ = Math.cos(t * 1.8 + 0.9) * 1.0;
    const rad = Math.max(1.0, (1 - t * 0.78) * 4.5);
    const rMax = Math.ceil(rad + 1);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const ang = Math.atan2(dz, dx);
        const flute = rad * (1 + 0.14 * Math.sin(ang * 5 + y * 0.18));
        if (Math.hypot(dx, dz) > flute) continue;
        const col = (Math.sin(ang * 5 + y * 0.18) < -0.4 || y % 4 === 0) ? barkDark : barkMid;
        g.set(Math.round(cx + swayX + dx), y, Math.round(cz + swayZ + dz), col, 'bark');
      }
    }
  }

  // Ten staggered whorls of sweeping, drooping, snow-hooded feathery needle boughs (zero snowballs!)
  const tiers = lod1 ? 7 : 11;
  for (let ti = 0; ti < tiers; ti++) {
    const f = ti / (tiers - 1);
    const baseY = 17 + f * 66;
    const maxLen = Math.max(5.5, (1 - Math.pow(f, 0.92) * 0.84) * 28.5);
    const boughs = Math.max(4, Math.round(8 - f * 3));
    const droop = 7.5 * (1 - f * 0.58);

    for (let bi = 0; bi < boughs; bi++) {
      const ang = (bi / boughs) * Math.PI * 2 + ti * 2.39996 + (rnd() - 0.5) * 0.25;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const perpX = -sinA;
      const perpZ = cosA;
      const len = maxLen * (0.86 + rnd() * 0.24);

      // Sweeping woody bough core
      const midX = cx + cosA * len * 0.52;
      const midZ = cz + sinA * len * 0.52;
      const tipX = cx + cosA * len;
      const tipZ = cz + sinA * len;
      strand(g, [[cx, baseY + 1, cz], [midX, baseY - droop * 0.35, midZ], [tipX, baseY - droop, tipZ]], barkDark, 0.85, 'bark');

      // Feathery serrated needle frond with organic wind-drifted snow ridge strictly on upper face
      const stepS = lod1 ? 2 : 1;
      for (let s = 3; s <= len; s += stepS) {
        const u = s / len;
        const bx = cx + cosA * s;
        const bz = cz + sinA * s;
        const by = baseY - u * u * droop;
        // Swells in mid-frond, tapers to a feathered needle tip
        const halfW = Math.max(1.2, (1 - u * 0.72) * (5.2 - f * 2.1) * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5 + 0.35));
        const thick = Math.max(1.4, (3.2 - f * 1.1) * (1 - u * 0.45));
        const wSpan = Math.ceil(halfW + 1);

        for (let lw = -wSpan; lw <= wSpan; lw += stepS) {
          const wx = Math.round(bx + perpX * lw);
          const wz = Math.round(bz + perpZ * lw);
          const edgeFrac = Math.abs(lw) / Math.max(1, halfW);
          const nEdge = vnoise3(wx * 0.48, by * 0.35, wz * 0.48, seed + ti * 13);
          if (edgeFrac + (nEdge - 0.5) * 0.65 > 1.02) continue;

          const topOff = Math.round(thick * (1 - edgeFrac * 0.52) + (nEdge - 0.4) * 1.4);
          const botOff = -Math.max(1, Math.round(thick * 0.55 * (1 - edgeFrac * 0.55)));
          for (let dy = botOff; dy <= topOff; dy++) {
            const gy = Math.round(by + dy);
            if (gy < 4 || gy >= g.dimY - 2) continue;
            const h = hash3(wx, gy, wz, seed + 71);
            // Jagged needle-tip breaks at outer edge
            if (edgeFrac > 0.72 && h < 0.24) continue;
            // Smooth top-face snow pillow transitioning organically into frosted pine needles underneath
            const isSnowTop = dy === topOff && (u > 0.18) && (h + nEdge * 0.45 > 0.48);
            const isSnowRim = dy === topOff - 1 && topOff >= 2 && (u > 0.32) && (h > 0.55);
            const col = isSnowTop ? snowPure : isSnowRim ? snowShade : (dy <= botOff || (u < 0.35 && h < 0.5)) ? needleDeep : needleMid;
            g.set(wx, gy, wz, col, 'foliage');
          }
        }
      }
    }
  }

  // Crisp pointed frosted alpine larch leader spire (y = 82..93)
  for (let y = 82; y <= 93; y++) {
    const t = (y - 82) / 11;
    const rad = Math.max(0.7, 3.8 * (1 - t));
    const rMax = Math.ceil(rad + 1);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const d = Math.hypot(dx, dz);
        const n = hash3(cx + dx, y, cz + dz, seed + 5);
        if (d > rad + (n - 0.5) * 0.7) continue;
        const col = (y >= 90 || (d < rad * 0.6 && n > 0.42)) ? snowPure : n > 0.5 ? snowShade : needleMid;
        g.set(cx + dx, y, cz + dz, col, 'foliage');
      }
    }
  }

  return finish(id, g, ctx);
}

export default build;
