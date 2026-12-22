/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_flora_c10_alp_edelweiss_tuft.js
 * Wave-11A QA rebuild: c10_alp_edelweiss_tuft (Edelweiss Tuft).
 * Authentic 0.24-0.31m alpine edelweiss cluster (VS=0.0085m), zero circular pedestal disk,
 * organic downy sage-green basal rosette + tiny soil-moss root tuft grounded at minY=0,
 * star-shaped velvety cream-white bract petals with golden-yellow center florets.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_edelweiss_tuft';

export const spec = Object.freeze({
  id: entryId,
  name: 'Edelweiss Tuft',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'flower_herb_tuft',
  voxelSizeMeters: 0.0085,
  tags: Object.freeze(['flora', 'opt1', 'flower_herb_tuft', 'alpine']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.29, 0.28, 0.29]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.29, 0.28, 0.29]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.018,
  freqHz: 1.05,
  gustResponse: 0.85,
  phaseSeed: 515,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.0085;
  const g = grid(38, 36, 38, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3634999515 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const bractWhite = paint('scale', 0xf6f8fa);
  const bractCream = paint('scale', 0xdde6ec);
  const bractTip = paint('scale', 0xc9d7e0);
  const floretGold = paint('scale', 0xeab308);
  const floretAmber = paint('scale', 0xca8a04);
  const stemSage = paint('scale', 0x73947d);
  const leafSage = paint('scale', 0x5c826d);
  const leafDark = paint('scale', 0x416351);
  const mossTint = paint('ashlar', 0x4d6b4a);
  const soilHumus = paint('ashlar', 0x463a30);

  const cx = 19, cz = 19;

  // Tiny organic root-soil contact tuft (NO circular stone biscuit disk)
  g.ellipsoid(cx, 0.6, cz, 4.2, 1.1, 3.6, soilHumus, 'soil');
  g.ellipsoid(cx + 2.2, 0.5, cz - 1.5, 2.8, 0.9, 2.5, soilHumus, 'soil');
  g.ellipsoid(cx - 2.0, 0.5, cz + 1.8, 2.6, 0.9, 2.4, mossTint, 'moss');
  // Small moss cushions tucking into rosette roots
  for (let m = 0; m < 5; m++) {
    const a = (m / 5) * Math.PI * 2 + 0.3;
    const mr = 2.6 + rnd() * 2.2;
    g.ellipsoid(cx + Math.cos(a) * mr, 0.9, cz + Math.sin(a) * mr, 1.7, 0.9, 1.6, m % 2 === 0 ? mossTint : leafDark, 'moss');
  }

  // Downy sage-green radiating basal lance leaves grounded cleanly
  const leafCount = lod1 ? 12 : 20;
  for (let i = 0; i < leafCount; i++) {
    const a = (i / leafCount) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
    const len = 6.5 + rnd() * 6.5;
    const lift = 2.2 + rnd() * 4.5;
    const sx = cx + Math.cos(a) * 1.2;
    const sz = cz + Math.sin(a) * 1.2;
    const mx = cx + Math.cos(a) * (len * 0.56);
    const mz = cz + Math.sin(a) * (len * 0.56);
    const ex = cx + Math.cos(a) * len;
    const ez = cz + Math.sin(a) * len;
    strand(g, [[sx, 1.0, sz], [mx, lift, mz], [ex, lift * 0.55 + 0.6, ez]], i % 3 === 0 ? leafDark : leafSage, 0.85, 'foliage');
    strand(g, [[sx, 1.3, sz], [mx, lift + 0.4, mz]], stemSage, 0.55, 'foliage');
  }

  // Helper to sculpt a star-shaped edelweiss blossom (velvety bracts + golden floret center)
  function sculptStarBloom(bx, by, bz, tiltX, tiltZ, radius) {
    const petals = 7 + (rnd() > 0.5 ? 2 : 0);
    const phase = rnd() * Math.PI * 2;
    for (let p = 0; p < petals; p++) {
      const pa = phase + (p / petals) * Math.PI * 2;
      const plen = radius * (p % 2 === 0 ? 1.05 : 0.78);
      const px = Math.cos(pa) * plen;
      const pz = Math.sin(pa) * plen;
      const py = -plen * 0.18 + tiltX * px + tiltZ * pz;
      const mx = bx + px * 0.55;
      const my = by + py * 0.55;
      const mz = bz + pz * 0.55;
      strand(
        g,
        [[bx, by, bz], [mx, my, mz], [bx + px, by + py, bz + pz]],
        p % 2 === 0 ? bractWhite : bractCream,
        0.78,
        'blossom',
      );
      g.set(Math.round(bx + px), Math.round(by + py), Math.round(bz + pz), bractTip, 'blossom');
    }
    // Golden-yellow clustered center florets
    g.ellipsoid(bx, by + 0.5, bz, 1.15, 0.85, 1.15, floretGold, 'blossom');
    g.set(Math.round(bx), Math.round(by + 1), Math.round(bz), floretAmber, 'blossom');
  }

  // 7-9 varied height arching stems crowned with crisp star-shaped edelweiss blooms
  const bloomDefs = lod1
    ? [
        [0, 0, 27, 4.0],
        [-5, 3, 22, 3.5],
        [6, -2, 24, 3.6],
        [-3, -6, 19, 3.2],
        [5, 6, 17, 3.0],
      ]
    : [
        [0.5, 0.5, 29, 4.3],
        [-5.8, 3.2, 24, 3.8],
        [6.4, -2.5, 25, 3.9],
        [-3.4, -6.5, 21, 3.5],
        [5.2, 6.2, 19, 3.4],
        [-7.5, -2.2, 16, 3.1],
        [7.2, 2.8, 17, 3.2],
        [0.2, 7.6, 14, 2.9],
        [-1.8, -1.2, 23, 3.4],
      ];

  for (let i = 0; i < bloomDefs.length; i++) {
    const [ox, oz, h, rad] = bloomDefs[i];
    const bx = cx + ox;
    const bz = cz + oz;
    const sx = cx + ox * 0.25;
    const sz = cz + oz * 0.25;
    const mx = cx + ox * 0.62 + (rnd() - 0.5) * 1.1;
    const mz = cz + oz * 0.62 + (rnd() - 0.5) * 1.1;
    strand(g, [[sx, 1.0, sz], [mx, h * 0.55, mz], [bx, h, bz]], stemSage, 0.72, 'foliage');
    // Pair of slender stem-hugging wooly leaflets halfway up
    const la = Math.atan2(oz, ox) + (i % 2 === 0 ? 1.1 : -1.1);
    strand(
      g,
      [[mx, h * 0.5, mz], [mx + Math.cos(la) * 2.8, h * 0.5 + 1.2, mz + Math.sin(la) * 2.8]],
      leafSage,
      0.65,
      'foliage',
    );
    sculptStarBloom(bx, h + 0.5, bz, ox * -0.02, oz * -0.02, rad);
  }

  return finish(id, g, ctx);
}

export default build;
