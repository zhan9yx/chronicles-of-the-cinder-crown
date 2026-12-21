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
        sizeM: Object.freeze([4.13, 5.25, 3.5]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.13, 5.25, 3.5]),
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

export function build(id = entryId, ctx = {}) {
  const VS = 0.0625;
  const g = grid(88, 96, 84, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 2639812394 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const birchWhite = paint('plaster', 0xe6e1d6);
  const birchLenticel = paint('timber', 0x2b2724);
  const birchBase = paint('timber', 0x4a423a);
  const leafSun = paint('scale', 0xc4e065);
  const leafMid = paint('scale', 0x87b842);
  const leafCore = paint('scale', 0x528529);
  const leafShade = paint('scale', 0x2e5717);
  const soilMid = paint('ashlar', 0x564633);
  const soilDark = paint('ashlar', 0x3b2f21);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  const cx = 44, cz = 42;
  // Shared mossy mound & buttress roots (minY = 0)
  g.ellipsoid(cx, 1.5, cz, 16, 2.8, 15, soilDark, 'stone');
  g.ellipsoid(cx, 2.6, cz, 13, 2.0, 12, soilMid, 'moss');
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + 0.25;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      pts.push([cx + Math.cos(ang) * (3 + t * 12), Math.max(0, 7 - t * 7), cz + Math.sin(ang) * (3 + t * 12)]);
    }
    strand(g, pts, birchBase, 1.5, 'bark');
  }

  // Twin diverging silver-birch trunks splitting from a fused basal collar
  const trunks = [
    { dirX: -1, dirZ: 0.25, topY: 54, spread: 11.5 },
    { dirX: 1, dirZ: -0.25, topY: 48, spread: 10.5 },
  ];
  const domes = [];
  for (let ti = 0; ti < trunks.length; ti++) {
    const tr = trunks[ti];
    for (let y = 0; y <= tr.topY; y++) {
      const t = y / tr.topY;
      const fork = Math.pow(Math.max(0, (y - 5) / (tr.topY - 5)), 0.85);
      const px = cx + tr.dirX * fork * tr.spread + Math.sin(t * 2.6 + ti) * 1.6;
      const pz = cz + tr.dirZ * fork * tr.spread + Math.cos(t * 2.2 + ti) * 1.4;
      const rad = Math.max(1.2, (1 - t * 0.68) * 3.8);
      const col = y < 8 ? birchBase : y % 4 === 0 ? birchLenticel : birchWhite;
      g.ellipsoid(px, y, pz, rad, 1.0, rad, col, 'bark');
    }
    const topX = cx + tr.dirX * tr.spread;
    const topZ = cz + tr.dirZ * tr.spread;
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2 + ti * 0.7 + rnd() * 0.3;
      const reach = 10 + rnd() * 8;
      const ly = tr.topY - 12 + rnd() * 10;
      const ex = topX + Math.cos(ba) * reach;
      const ez = topZ + Math.sin(ba) * reach;
      strand(g, [[topX, ly, topZ], [(topX + ex) * 0.5, ly + 6, (topZ + ez) * 0.5], [ex, ly + 13, ez]], birchWhite, 1.3, 'bark');
      domes.push([ex, ly + 16, ez, 9.5 + rnd() * 3.5, 8.0 + rnd() * 3.0]);
    }
    domes.push([topX, tr.topY + 18, topZ, 12.5, 11.5]);
  }

  for (const [dx, dy, dz, rx, ry] of domes) {
    const sub = lod1 ? 3 : 6;
    for (let k = 0; k < sub; k++) {
      const ang = rnd() * Math.PI * 2;
      const ox = Math.cos(ang) * rx * 0.42;
      const oz = Math.sin(ang) * rx * 0.42;
      const oy = (rnd() - 0.35) * ry * 0.55;
      const sr = rx * (0.48 + rnd() * 0.3);
      const sy = ry * (0.52 + rnd() * 0.3);
      const yNorm = Math.min(1, Math.max(0, (dy + oy - 34) / 48));
      g.ellipsoid(dx + ox, dy + oy, dz + oz, sr, sy, sr, pickLeaf(yNorm, 0.7), 'foliage');
    }
  }

  return finish(id, g, ctx);
}

export default build;
