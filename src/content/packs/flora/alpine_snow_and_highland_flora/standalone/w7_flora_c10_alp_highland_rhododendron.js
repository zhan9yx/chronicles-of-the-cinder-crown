/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_flora_c10_alp_highland_rhododendron.js
 * Wave-11A QA rebuild: c10_alp_highland_rhododendron (Highland Rhododendron).
 * Removes flat circular stone/brown pedestal disk completely, grounding woody basal stems
 * organically at minY=0. Builds lush multi-tone dark-emerald rhododendron foliage clusters
 * supporting pink/rose/white blossom trusses. Canonical foliage/blossom/bark/soil materials.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_highland_rhododendron';

export const spec = Object.freeze({
  id: entryId,
  name: 'Highland Rhododendron',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'shrub_hedge',
  voxelSizeMeters: 0.032,
  tags: Object.freeze(['flora', 'opt1', 'shrub_hedge', 'alpine']),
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
        sizeM: Object.freeze([1.54, 1.25, 1.47]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.54, 1.25, 1.47]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.055,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 372,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.032;
  const g = grid(50, 44, 48, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 504519372 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkDark = paint('timber', 0x453228);
  const barkMid = paint('timber', 0x5c4234);
  const soilRoot = paint('ashlar', 0x46382b);
  const leafDeep = paint('scale', 0x1e422e);
  const leafMid = paint('scale', 0x2d6140);
  const leafSun = paint('scale', 0x468254);
  const bloomDeep = paint('scale', 0xbe3465);
  const bloomRose = paint('scale', 0xe86b99);
  const bloomPink = paint('scale', 0xf9a8c8);
  const bloomWhite = paint('scale', 0xffe4ef);

  const cx = 25, cz = 24;

  // Exposed basal woody root flare gripping tiny organic humus tuft at minY = 0 (NO circular disk)
  g.ellipsoid(cx, 0.7, cz, 4.5, 1.1, 4.0, soilRoot, 'soil');
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const ex = cx + Math.cos(a) * (6.5 + rnd() * 3.0);
    const ez = cz + Math.sin(a) * (6.5 + rnd() * 3.0);
    strand(g, [[cx, 3.0, cz], [cx + Math.cos(a) * 3.5, 1.2, cz + Math.sin(a) * 3.5], [ex, 0.4, ez]], r % 2 === 0 ? barkDark : barkMid, 1.1, 'bark');
  }

  // Branching gnarled woody shrub framework supporting lush dark-emerald leaf whorls
  const branchCount = lod1 ? 6 : 9;
  const tips = [];
  for (let s = 0; s < branchCount; s++) {
    const a = (s / branchCount) * Math.PI * 2 + (rnd() - 0.5) * 0.32;
    const reach = 10 + rnd() * 8.5;
    const height = 16 + rnd() * 14;
    const mx = cx + Math.cos(a) * (reach * 0.52);
    const mz = cz + Math.sin(a) * (reach * 0.52);
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(
      g,
      [[cx + Math.cos(a) * 1.5, 1.5, cz + Math.sin(a) * 1.5], [mx, height * 0.52, mz], [ex, height, ez]],
      s % 2 === 0 ? barkDark : barkMid,
      1.15,
      'bark',
    );
    tips.push([mx, height * 0.55, mz, 0.72]);
    tips.push([ex, height, ez, 1.0]);
    if (!lod1) {
      const subA = a + (s % 2 === 0 ? 0.5 : -0.5);
      const sx = mx + Math.cos(subA) * 5.5;
      const sz = mz + Math.sin(subA) * 5.5;
      const sy = height * 0.78 + rnd() * 4;
      strand(g, [[mx, height * 0.52, mz], [sx, sy, sz]], barkDark, 0.85, 'bark');
      tips.push([sx, sy, sz, 0.88]);
    }
  }

  // Central crown leaf dome fill so canopy reads lush and continuous
  g.ellipsoid(cx, 17, cz, 9.5, 6.2, 9.0, leafDeep, 'foliage');
  g.ellipsoid(cx + 2, 23, cz - 1, 7.8, 5.2, 7.5, leafMid, 'foliage');

  // Lush dark-emerald leathery rhododendron leaf clusters framing blossom trusses
  for (let i = 0; i < tips.length; i++) {
    const [tx, ty, tz, sc] = tips[i];
    const r = (4.6 + rnd() * 2.2) * sc;
    g.ellipsoid(tx, ty - 0.8, tz, r, r * 0.68, r * 0.96, leafDeep, 'foliage');
    g.ellipsoid(tx + (rnd() - 0.5) * 2.0, ty + 0.6, tz + (rnd() - 0.5) * 2.0, r * 0.82, r * 0.58, r * 0.82, i % 2 === 0 ? leafMid : leafSun, 'foliage');

    // Radiating glossy broad leaves underneath each blossom truss
    if (!lod1) {
      for (let lf = 0; lf < 4; lf++) {
        const la = (lf / 4) * Math.PI * 2 + rnd() * 0.4;
        const lx = tx + Math.cos(la) * (r + 1.4);
        const lz = tz + Math.sin(la) * (r + 1.4);
        strand(g, [[tx, ty, tz], [lx, ty - 1.2, lz]], lf % 2 === 0 ? leafMid : leafSun, 0.95, 'foliage');
      }
    }

    // Compact rounded pink/rose/white rhododendron blossom trusses nestled above leaves
    if (sc >= 0.8 || i % 2 === 0) {
      const br = 2.4 + rnd() * 1.4;
      const bx = tx + (rnd() - 0.5) * 1.6;
      const by = ty + r * 0.52;
      const bz = tz + (rnd() - 0.5) * 1.6;
      g.ellipsoid(bx, by, bz, br, br * 0.78, br, i % 3 === 0 ? bloomDeep : bloomRose, 'blossom');
      g.ellipsoid(bx + 0.6, by + 1.1, bz - 0.4, br * 0.68, br * 0.58, br * 0.68, i % 2 === 0 ? bloomPink : bloomWhite, 'blossom');
    }
  }

  return finish(id, g, ctx);
}

export default build;
