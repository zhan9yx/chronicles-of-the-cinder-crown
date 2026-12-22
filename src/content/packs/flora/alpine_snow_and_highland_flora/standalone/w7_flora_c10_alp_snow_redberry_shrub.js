/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_flora_c10_alp_snow_redberry_shrub.js
 * Wave-11A QA rebuild: c10_alp_snow_redberry_shrub (Snow Redberry Shrub).
 * Removes flat circular brown pedestal disk completely, grounding woody basal stems organically
 * at minY=0. Replaces orange/red blob spheres with lush dark-green alpine shrub foliage framed
 * by bright crimson snowberry clusters and light frost dusting. Canonical foliage/blossom/bark/soil.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_snow_redberry_shrub';

export const spec = Object.freeze({
  id: entryId,
  name: 'Snow Redberry Shrub',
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
        sizeM: Object.freeze([1.48, 1.24, 1.44]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.48, 1.24, 1.44]),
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
  phaseSeed: 746,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.032;
  const g = grid(48, 44, 48, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 99319746 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkDark = paint('timber', 0x47342b);
  const barkMid = paint('timber', 0x5f4638);
  const soilRoot = paint('ashlar', 0x42352a);
  const leafDeep = paint('scale', 0x1d402c);
  const leafMid = paint('scale', 0x2f6041);
  const leafBright = paint('scale', 0x4a7d53);
  const berryCrimson = paint('scale', 0xd1262c);
  const berryBright = paint('scale', 0xf0484e);
  const berryDark = paint('scale', 0x8f161b);
  const frostSnow = paint('ashlar', 0xeef5fa);

  const cx = 24, cz = 24;

  // Exposed basal woody root flare gripping tiny organic humus tuft at minY = 0 (NO circular disk)
  g.ellipsoid(cx, 0.7, cz, 4.0, 1.1, 3.8, soilRoot, 'soil');
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    strand(
      g,
      [[cx, 2.8, cz], [cx + Math.cos(a) * 3.8, 1.2, cz + Math.sin(a) * 3.8], [cx + Math.cos(a) * 7.2, 0.4, cz + Math.sin(a) * 7.2]],
      r % 2 === 0 ? barkDark : barkMid,
      1.05,
      'bark',
    );
  }

  // Multi-stem branching woody framework
  const stemCount = lod1 ? 6 : 9;
  const nodes = [];
  for (let s = 0; s < stemCount; s++) {
    const a = (s / stemCount) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    const reach = 9 + rnd() * 7.5;
    const h = 15 + rnd() * 14;
    const mx = cx + Math.cos(a) * (reach * 0.52);
    const mz = cz + Math.sin(a) * (reach * 0.52);
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(g, [[cx + Math.cos(a) * 1.4, 1.5, cz + Math.sin(a) * 1.4], [mx, h * 0.54, mz], [ex, h, ez]], barkDark, 1.1, 'bark');
    nodes.push([mx, h * 0.56, mz, 0.75]);
    nodes.push([ex, h, ez, 1.0]);
  }

  // Core evergreen canopy fill
  g.ellipsoid(cx, 16, cz, 8.8, 5.8, 8.5, leafDeep, 'foliage');
  g.ellipsoid(cx + 1, 22, cz - 1, 7.2, 4.8, 6.8, leafMid, 'foliage');

  // Dark-green foliage tufts framed by vivid crimson snowberry clusters + light frost accents
  for (let i = 0; i < nodes.length; i++) {
    const [nx, ny, nz, sc] = nodes[i];
    const r = (4.2 + rnd() * 2.0) * sc;
    g.ellipsoid(nx, ny, nz, r, r * 0.74, r * 0.94, i % 3 === 0 ? leafDeep : leafMid, 'foliage');
    g.ellipsoid(nx + (rnd() - 0.5) * 1.8, ny + 0.9, nz + (rnd() - 0.5) * 1.8, r * 0.78, r * 0.6, r * 0.78, leafBright, 'foliage');

    // Light snow dusting on upper crowns
    if (ny > 19 && i % 2 === 0) {
      g.ellipsoid(nx + 0.6, ny + r * 0.58, nz - 0.4, r * 0.55, 0.85, r * 0.52, frostSnow, 'moss');
    }

    // Distinct bright crimson berry clusters nestled around foliage edges
    const berries = lod1 ? 2 : 4;
    for (let b = 0; b < berries; b++) {
      const ba = (b / berries) * Math.PI * 2 + rnd() * 0.8;
      const bx = nx + Math.cos(ba) * (r * 0.72);
      const by = ny + (rnd() - 0.25) * 2.6;
      const bz = nz + Math.sin(ba) * (r * 0.72);
      g.ellipsoid(bx, by, bz, 1.35, 1.25, 1.35, b === 0 ? berryBright : b % 2 === 0 ? berryCrimson : berryDark, 'blossom');
    }
  }

  return finish(id, g, ctx);
}

export default build;
