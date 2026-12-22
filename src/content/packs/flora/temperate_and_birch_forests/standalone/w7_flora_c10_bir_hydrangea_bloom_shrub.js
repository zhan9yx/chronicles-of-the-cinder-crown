/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_hydrangea_bloom_shrub.js
 * Wave-11A QA rebuild: c10_bir_hydrangea_bloom_shrub (Hydrangea Bloom Shrub).
 * Removes flat circular brown pedestal disk completely, grounding woody basal stems organically
 * at minY=0. Builds broad emerald foliage supporting lush lavender/sky-blue hydrangea panicles.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_hydrangea_bloom_shrub';

export const spec = Object.freeze({
  id: entryId,
  name: 'Hydrangea Bloom Shrub',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'shrub_hedge',
  voxelSizeMeters: 0.032,
  tags: Object.freeze(['flora', 'opt1', 'shrub_hedge', 'temperate']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([1.56, 1.24, 1.52]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([1.56, 1.24, 1.52]) }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway', tier: 'opt1', stiffness: 0.72, amplitudeM: 0.055, freqHz: 0.95, gustResponse: 0.85, phaseSeed: 411,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.032;
  const g = grid(50, 44, 50, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 711411411 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkDark = paint('timber', 0x4b382d);
  const soilRoot = paint('ashlar', 0x423428);
  const leafDeep = paint('scale', 0x1e4a2b);
  const leafMid = paint('scale', 0x336e3f);
  const leafBright = paint('scale', 0x518f54);
  const panicleBlue = paint('scale', 0x6f9be6);
  const panicleLav = paint('scale', 0x99a2e8);
  const paniclePale = paint('scale', 0xd6e4fa);

  const cx = 25, cz = 25;
  g.ellipsoid(cx, 0.7, cz, 4.2, 1.0, 3.8, soilRoot, 'soil');
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    strand(g, [[cx, 2.8, cz], [cx + Math.cos(a) * 4.0, 1.2, cz + Math.sin(a) * 4.0], [cx + Math.cos(a) * 7.2, 0.4, cz + Math.sin(a) * 7.2]], barkDark, 1.05, 'bark');
  }

  const stems = lod1 ? 6 : 9;
  const tips = [];
  for (let s = 0; s < stems; s++) {
    const a = (s / stems) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    const reach = 9 + rnd() * 7.5;
    const h = 15 + rnd() * 13;
    const mx = cx + Math.cos(a) * (reach * 0.55);
    const mz = cz + Math.sin(a) * (reach * 0.55);
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(g, [[cx + Math.cos(a) * 1.4, 1.4, cz + Math.sin(a) * 1.4], [mx, h * 0.55, mz], [ex, h, ez]], barkDark, 1.1, 'bark');
    tips.push([mx, h * 0.56, mz, 0.72]);
    tips.push([ex, h, ez, 1.0]);
  }

  g.ellipsoid(cx, 15, cz, 9.2, 5.6, 8.8, leafDeep, 'foliage');
  g.ellipsoid(cx + 1, 20, cz - 1, 7.6, 4.6, 7.2, leafMid, 'foliage');

  for (let i = 0; i < tips.length; i++) {
    const [tx, ty, tz, sc] = tips[i];
    const r = (4.5 + rnd() * 1.8) * sc;
    g.ellipsoid(tx, ty - 0.6, tz, r, r * 0.64, r, i % 2 === 0 ? leafDeep : leafMid, 'foliage');
    g.ellipsoid(tx + 0.5, ty + 0.7, tz - 0.5, r * 0.8, r * 0.54, r * 0.8, leafBright, 'foliage');
    if (sc >= 0.85 || i % 2 === 0) {
      const br = 2.8 + rnd() * 1.2;
      const by = ty + r * 0.58;
      g.ellipsoid(tx, by, tz, br, br * 0.8, br, i % 2 === 0 ? panicleBlue : panicleLav, 'blossom');
      g.ellipsoid(tx + 0.5, by + 1.0, tz + 0.4, br * 0.66, br * 0.58, br * 0.66, paniclePale, 'blossom');
    }
  }
  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

export default build;
