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
        sizeM: Object.freeze([3.81, 4.69, 3.88]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.81, 4.69, 3.88]),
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

export function build(id = entryId, ctx = {}) {
  const VS = 0.0625;
  const g = grid(84, 88, 84, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3091847517 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const birchWhite = paint('plaster', 0xe6e1d6);
  const birchLenticel = paint('timber', 0x2c2824);
  const birchBase = paint('timber', 0x52483f);
  const leafSun = paint('scale', 0xc4e065);
  const leafMid = paint('scale', 0x87b842);
  const leafCore = paint('scale', 0x528529);
  const leafShade = paint('scale', 0x2e5717);
  const soilMid = paint('ashlar', 0x564633);
  const soilDark = paint('ashlar', 0x3b2f21);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  const cx = 42, cz = 42;
  // Shared woodland turf knoll (minY = 0)
  g.ellipsoid(cx, 1.5, cz, 20, 2.8, 19, soilDark, 'stone');
  g.ellipsoid(cx, 2.6, cz, 16, 2.0, 15, soilMid, 'moss');

  // Four slender whitebirch saplings rising in a natural copse cluster
  const saplings = [
    { ox: -10, oz: -8, h: 52, lx: -4, lz: -3, r0: 2.6 },
    { ox: 11, oz: -6, h: 46, lx: 5, lz: -2, r0: 2.3 },
    { ox: -7, oz: 11, h: 42, lx: -3, lz: 4, r0: 2.1 },
    { ox: 9, oz: 9, h: 36, lx: 4, lz: 4, r0: 1.9 },
  ];
  const domes = [];
  for (let si = 0; si < saplings.length; si++) {
    const sp = saplings[si];
    for (let y = 0; y <= sp.h; y++) {
      const t = y / sp.h;
      const px = cx + sp.ox + sp.lx * t + Math.sin(t * 2.8 + si) * 1.4;
      const pz = cz + sp.oz + sp.lz * t + Math.cos(t * 2.4 + si) * 1.2;
      const rad = Math.max(1.0, sp.r0 * (1 - t * 0.58));
      const col = y < 5 ? birchBase : y % 4 === 0 ? birchLenticel : birchWhite;
      g.ellipsoid(px, y, pz, rad, 1.0, rad, col, 'bark');
    }
    const tx = cx + sp.ox + sp.lx;
    const tz = cz + sp.oz + sp.lz;
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * Math.PI * 2 + si * 0.9;
      const reach = 7 + rnd() * 5;
      const ly = sp.h - 10 + b * 3;
      const ex = tx + Math.cos(a) * reach;
      const ez = tz + Math.sin(a) * reach;
      strand(g, [[tx, ly, tz], [ex, ly + 8, ez]], birchWhite, 0.9, 'bark');
      domes.push([ex, ly + 11, ez, 8.2 + rnd() * 2.5, 7.2 + rnd() * 2.2]);
    }
    domes.push([tx, sp.h + 12, tz, 9.8, 9.2]);
  }

  for (const [dx, dy, dz, rx, ry] of domes) {
    const sub = lod1 ? 3 : 5;
    for (let k = 0; k < sub; k++) {
      const ang = rnd() * Math.PI * 2;
      const ox = Math.cos(ang) * rx * 0.4;
      const oz = Math.sin(ang) * rx * 0.4;
      const oy = (rnd() - 0.35) * ry * 0.55;
      const sr = rx * (0.48 + rnd() * 0.3);
      const sy = ry * (0.52 + rnd() * 0.3);
      const yNorm = Math.min(1, Math.max(0, (dy + oy - 24) / 48));
      g.ellipsoid(dx + ox, dy + oy, dz + oz, sr, sy, sr, pickLeaf(yNorm, 0.7), 'foliage');
    }
  }

  return finish(id, g, ctx);
}

export default build;
