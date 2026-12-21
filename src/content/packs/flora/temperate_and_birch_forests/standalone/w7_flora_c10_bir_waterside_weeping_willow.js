/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_waterside_weeping_willow.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT3):
 * c10_bir_waterside_weeping_willow (Waterside Weeping Willow).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_waterside_weeping_willow';

export const spec = Object.freeze({
  id: entryId,
  name: 'Waterside Weeping Willow',
  category: 'flora',
  botanicalTier: 'opt3',
  archetype: 'opt3_willow',
  voxelSizeMeters: 0.0625,
  tags: Object.freeze(['flora', 'opt3', 'opt3_willow']),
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
        sizeM: Object.freeze([4.69, 5.25, 4.31]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.69, 5.25, 4.31]),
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
  phaseSeed: 361,
});

function _buildLeafSprigCards() {
  let s = 4110915361 >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tints = ['#a8d65c', '#6fa63c', '#457828', '#274d18'];
  const variants = ['willow_frond_a', 'willow_frond_b', 'willow_droop'];
  const cards = [];
  const total = 580;
  for (let i = 0; i < total; i++) {
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const layer = i % 3; // 0: outer shell, 1: mid crown, 2: interior boughs
    const layerScale = layer === 0 ? 1.0 : layer === 1 ? 0.78 : 0.56;
    const hNorm = 0.36 + v * 0.60;
    const crownH = 5.4;
    const y = Number((hNorm * crownH).toFixed(3));
    const maxR = Math.sin(Math.min(1, Math.max(0.05, (hNorm - 0.30) / 0.68)) * Math.PI) * 2.35 + 0.35;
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

export function build(id = entryId, ctx = {}) {
  const VS = 0.0625;
  const g = grid(84, 96, 84, VS);
  
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 4110915361 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkMid = paint('timber', 0x664d38);
  const barkDark = paint('timber', 0x4a3626);
  const leafSun = paint('scale', 0xa8d65c);
  const leafMid = paint('scale', 0x6fa63c);
  const leafCore = paint('scale', 0x457828);
  const leafShade = paint('scale', 0x274d18);
  const acc0 = paint('glaze', 0xebe078);
  const soilMid = paint('ashlar', 0x57412e);
  const soilDark = paint('ashlar', 0x3d2c1e);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  const cx = 42, cz = 42;
  // Grounded mossy root mound (minY = 0)
  g.ellipsoid(cx, 1, cz, 14, 2.5, 14, soilDark, 'stone');
  g.ellipsoid(cx, 2, cz, 11, 2.0, 11, soilMid, 'moss');
  // Flared buttress roots gripping the mound
  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + rnd() * 0.4;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      pts.push([cx + Math.cos(ang) * (2 + t * 11), Math.max(0, 7 - t * 7), cz + Math.sin(ang) * (2 + t * 11)]);
    }
    strand(g, pts, barkDark, 1.5, 'bark');
  }
  // Fluted gnarled trunk with gentle organic curve
  const trunkTop = 46;
  for (let y = 0; y <= trunkTop; y++) {
    const t = y / trunkTop;
    const swayX = Math.sin(t * 2.4 + 0) * 3.2;
    const swayZ = Math.cos(t * 2.0 + 1) * 2.6;
    const rad = Math.max(1.3, (1 - t * 0.72) * 5.2);
    g.ellipsoid(cx + swayX, y, cz + swayZ, rad, 1.0, rad, y % 3 === 0 ? barkDark : barkMid, 'bark');
  }
  
  // Sweeping primary & secondary limbs
  const limbCount = 6;
  const domes = [];
  for (let i = 0; i < limbCount; i++) {
    const a = (i / limbCount) * Math.PI * 2 + rnd() * 0.35;
    const reach = 14 + rnd() * 12;
    const ly = 36 + rnd() * 14;
    const mx = cx + Math.cos(a) * reach * 0.55;
    const mz = cz + Math.sin(a) * reach * 0.55;
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(g, [[cx, 32, cz], [mx, ly - 2, mz], [ex, ly + 8, ez]], barkMid, 1.8, 'bark');
    domes.push([ex, ly + 13, ez, 11 + rnd() * 5, 9 + rnd() * 4]);
    domes.push([mx, ly + 17, mz, 10 + rnd() * 4, 8 + rnd() * 4]);
  }
  domes.push([cx, 68, cz, 15, 13]);
  domes.push([cx + 4, 74, cz - 3, 12, 10]);
  // Lush multi-dome organic canopy clusters with sky-light cavities (NEVER flat pancakes!)
  for (const [dx, dy, dz, rx, ry] of domes) {
    const sub = lod1 ? 3 : 6;
    for (let k = 0; k < sub; k++) {
      const ang = rnd() * Math.PI * 2;
      const ox = Math.cos(ang) * rx * 0.42;
      const oz = Math.sin(ang) * rx * 0.42;
      const oy = (rnd() - 0.35) * ry * 0.55;
      const sr = rx * (0.48 + rnd() * 0.32);
      const sy = ry * (0.52 + rnd() * 0.32);
      const yNorm = Math.min(1, Math.max(0, (dy + oy - 36) / 48));
      g.ellipsoid(dx + ox, dy + oy, dz + oz, sr, sy, sr, pickLeaf(yNorm, 0.7), 'foliage');
    }
    
    // Hanging blossom / weeping willow strands
    const strands = lod1 ? 2 : 4;
    for (let st = 0; st < strands; st++) {
      const sa = rnd() * Math.PI * 2;
      const sx = dx + Math.cos(sa) * rx * 0.65;
      const sz = dz + Math.sin(sa) * rx * 0.65;
      const drop = 18 + rnd() * 14;
      strand(g, [[sx, dy - 2, sz], [sx + (rnd() - 0.5) * 2, dy - drop * 0.5, sz + (rnd() - 0.5) * 2], [sx + (rnd() - 0.5) * 3, Math.max(8, dy - drop), sz + (rnd() - 0.5) * 3]], st % 2 === 0 ? leafSun : acc0, 0.7, 'foliage');
    }
    
  }
  
  return finish(id, g, ctx);
}

export default build;
