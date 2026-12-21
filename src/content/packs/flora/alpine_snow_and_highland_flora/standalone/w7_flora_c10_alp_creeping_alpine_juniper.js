/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_flora_c10_alp_creeping_alpine_juniper.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT3):
 * c10_alp_creeping_alpine_juniper (Prostrate Snow-Band Creeping Alpine Juniper).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_creeping_alpine_juniper';

export const spec = Object.freeze({
  id: entryId,
  name: 'Creeping Alpine Juniper',
  category: 'flora',
  botanicalTier: 'opt3',
  archetype: 'opt3_prostrate_juniper',
  voxelSizeMeters: 0.05,
  tags: Object.freeze(['flora', 'opt3', 'opt3_prostrate_juniper', 'alpine']),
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
        sizeM: Object.freeze([4.2, 2.15, 3.05]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.2, 2.15, 3.05]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt3',
  stiffness: 0.68,
  amplitudeM: 0.05,
  freqHz: 0.85,
  gustResponse: 0.75,
  phaseSeed: 795,
});

function _buildLeafSprigCards() {
  let s = 4258368795 >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tints = ['#e8f2f8', '#5e9182', '#3c6e5c', '#23473b'];
  const variants = ['juniper_scale_a', 'juniper_scale_b', 'juniper_rime_tip'];
  const cards = [];
  const total = 580;
  for (let i = 0; i < total; i++) {
    const u = rnd();
    const v = rnd();
    const theta = u * Math.PI * 2;
    const layer = i % 3;
    const layerScale = layer === 0 ? 1.0 : layer === 1 ? 0.76 : 0.52;
    // Low sprawling krummholz dome hugging alpine crag (y = 0.42m..2.18m, wide radius <= 1.95m)
    const radialFrac = Math.sqrt(v);
    const r = (0.22 + radialFrac * 1.68) * layerScale * (0.86 + rnd() * 0.24);
    const windBiasX = 0.22 * (1 - radialFrac * 0.4);
    const x = Number((Math.cos(theta) * r + windBiasX).toFixed(3));
    const z = Number((Math.sin(theta) * r * 0.92).toFixed(3));
    const domeY = 0.44 + (1 - Math.min(1, r / 1.95) * 0.72) * 1.48 + (rnd() - 0.35) * 0.28;
    const y = Number(Math.max(0.38, Math.min(2.22, domeY)).toFixed(3));
    const hNorm = Math.min(1, Math.max(0, (y - 0.38) / 1.84));
    // Organic 3D outward tilt strictly in [15, 75] deg (NEVER vertical billboard cards!)
    const pitchDeg = Number((18 + (1 - hNorm) * 44 + (rnd() - 0.5) * 14).toFixed(1));
    const clampedPitch = Math.max(15, Math.min(75, pitchDeg));
    const yawDeg = Number((rnd() * 360).toFixed(1));
    const rollDeg = Number(((rnd() - 0.5) * 44).toFixed(1));
    const pRad = (clampedPitch * Math.PI) / 180;
    const ny = Number(Math.cos(pRad).toFixed(4));
    const nh = Math.sin(pRad);
    const nx = Number((Math.cos(theta) * nh).toFixed(4));
    const nz = Number((Math.sin(theta) * nh).toFixed(4));
    const tintIdx = hNorm > 0.76 ? 0 : hNorm > 0.48 ? 1 : layer === 2 ? 3 : 2;
    cards.push(Object.freeze({
      pos: Object.freeze([x, y, z]),
      normal: Object.freeze([nx, ny, nz]),
      pitchDeg: clampedPitch,
      yawDeg,
      rollDeg,
      scaleM: Number((0.28 + rnd() * 0.22).toFixed(3)),
      cardVariant: variants[i % variants.length],
      tintHex: tints[tintIdx],
      windPhase: Number((rnd() * Math.PI * 2).toFixed(3)),
    }));
  }
  return Object.freeze(cards);
}

export const leafSprigCards = _buildLeafSprigCards();

export function build(id = entryId, ctx = {}) {
  const VS = 0.05;
  const g = grid(84, 52, 78, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 4258368795 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const rockDark = paint('ashlar', 0x454c54);
  const rockLight = paint('ashlar', 0x6b747e);
  const snowTop = paint('plaster', 0xeaf3fa);
  const barkRusset = paint('timber', 0x6b4534);
  const barkDeep = paint('timber', 0x452c22);
  const needleBright = paint('scale', 0x5c917e);
  const needleMid = paint('scale', 0x3b6e5c);
  const needleShade = paint('scale', 0x22463a);
  const berryBlue = paint('glaze', 0x5973a8);

  const cx = 42, cz = 39;
  // Wind-eroded stepped alpine granite crag grounded at y = 0
  g.ellipsoid(cx - 4, 3, cz, 26, 6.5, 22, rockDark, 'stone');
  g.ellipsoid(cx - 10, 9, cz - 2, 18, 9.5, 16, rockLight, 'stone');
  g.ellipsoid(cx + 8, 5, cz + 6, 15, 5.5, 14, rockDark, 'stone');
  g.ellipsoid(cx - 12, 16, cz - 3, 12, 5.5, 11, snowTop, 'stone');

  // Five sinuous prostrate krummholz juniper trunks hugging the crag slope
  const limbs = [
    [[cx - 14, 17, cz - 5], [cx - 2, 15, cz - 3], [cx + 14, 11, cz - 1], [cx + 28, 9, cz + 2]],
    [[cx - 12, 15, cz + 4], [cx + 1, 13, cz + 8], [cx + 16, 10, cz + 14], [cx + 27, 8, cz + 18]],
    [[cx - 10, 18, cz - 10], [cx + 3, 17, cz - 14], [cx + 17, 13, cz - 17], [cx + 25, 10, cz - 20]],
    [[cx - 16, 14, cz + 2], [cx - 24, 11, cz + 10], [cx - 31, 8, cz + 16]],
    [[cx - 15, 16, cz - 6], [cx - 23, 13, cz - 14], [cx - 29, 10, cz - 18]],
  ];

  for (let li = 0; li < limbs.length; li++) {
    const pts = limbs[li];
    strand(g, pts, li % 2 === 0 ? barkRusset : barkDeep, 2.2, 'bark');
    // Layered wind-swept needle pads along each prostrate bough
    for (let pi = 1; pi < pts.length; pi++) {
      const [px, py, pz] = pts[pi];
      const puffs = lod1 ? 3 : 5;
      for (let k = 0; k < puffs; k++) {
        const ang = rnd() * Math.PI * 2;
        const ox = Math.cos(ang) * (2.5 + rnd() * 4.5);
        const oz = Math.sin(ang) * (2.5 + rnd() * 4.5);
        const rx = 5.5 + rnd() * 3.8;
        const ry = 2.8 + rnd() * 2.0;
        const pyOff = py + 2.4 + (rnd() - 0.3) * 2.4;
        g.ellipsoid(px + ox, pyOff, pz + oz, rx, ry, rx * 0.9, k === 0 ? needleShade : k % 2 === 0 ? needleMid : needleBright, 'foliage');
        if (k % 2 === 0) {
          g.ellipsoid(px + ox, pyOff + ry * 0.62, pz + oz, rx * 0.72, 1.35, rx * 0.65, snowTop, 'foliage');
        }
      }
      // Powdery blue-violet juniper berry clusters tucked under bough rims
      if (!lod1) {
        g.ellipsoid(px + 3, py + 1.5, pz + 3.5, 1.4, 1.4, 1.4, berryBlue, 'foliage');
        g.ellipsoid(px - 2.5, py + 1.2, pz - 3.0, 1.2, 1.2, 1.2, berryBlue, 'foliage');
      }
    }
  }

  // Wind-flagged twisted leader crest rising over the granite peak
  strand(g, [[cx - 14, 17, cz - 5], [cx - 8, 28, cz - 3], [cx - 2, 36, cz - 1], [cx + 6, 39, cz + 1]], barkRusset, 1.7, 'bark');
  const crestNodes = [[cx - 4, 33, cz - 2, 8.5, 4.2], [cx + 4, 38, cz + 1, 9.2, 4.5], [cx + 10, 35, cz + 3, 7.4, 3.8]];
  for (const [kx, ky, kz, kr, kry] of crestNodes) {
    g.ellipsoid(kx, ky, kz, kr, kry, kr * 0.88, needleMid, 'foliage');
    g.ellipsoid(kx + 1, ky + kry * 0.68, kz, kr * 0.76, 1.5, kr * 0.7, snowTop, 'foliage');
  }

  return finish(id, g, ctx);
}

export default build;
