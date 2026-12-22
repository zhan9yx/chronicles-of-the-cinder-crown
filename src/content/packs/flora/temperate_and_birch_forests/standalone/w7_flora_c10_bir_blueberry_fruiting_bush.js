/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_blueberry_fruiting_bush.js
 * Wave-11A QA rebuild: c10_bir_blueberry_fruiting_bush (Blueberry Fruiting Bush).
 * Removes flat circular brown pedestal disk completely, grounding branching woody stems
 * organically at minY=0. Compact leafy canopy dotted with distinct indigo blueberry clusters.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_blueberry_fruiting_bush';

export const spec = Object.freeze({
  id: entryId,
  name: 'Blueberry Fruiting Bush',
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
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([1.46, 1.22, 1.44]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([1.46, 1.22, 1.44]) }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway', tier: 'opt1', stiffness: 0.72, amplitudeM: 0.055, freqHz: 0.95, gustResponse: 0.85, phaseSeed: 641,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.032;
  const g = grid(48, 42, 48, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 641641641 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkDark = paint('timber', 0x483529);
  const soilRoot = paint('ashlar', 0x423529);
  const leafDeep = paint('scale', 0x224a2c);
  const leafMid = paint('scale', 0x3a7040);
  const leafSun = paint('scale', 0x629652);
  const berryIndigo = paint('scale', 0x2a3b8c);
  const berryBloom = paint('scale', 0x5c75c4);

  const cx = 24, cz = 24;
  g.ellipsoid(cx, 0.7, cz, 4.0, 1.0, 3.8, soilRoot, 'soil');
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    strand(g, [[cx, 2.6, cz], [cx + Math.cos(a) * 3.8, 1.2, cz + Math.sin(a) * 3.8], [cx + Math.cos(a) * 6.8, 0.4, cz + Math.sin(a) * 6.8]], barkDark, 1.05, 'bark');
  }

  const stems = lod1 ? 6 : 9;
  const nodes = [];
  for (let s = 0; s < stems; s++) {
    const a = (s / stems) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    const reach = 8.5 + rnd() * 7.2;
    const h = 14 + rnd() * 13;
    const mx = cx + Math.cos(a) * (reach * 0.52);
    const mz = cz + Math.sin(a) * (reach * 0.52);
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(g, [[cx + Math.cos(a) * 1.4, 1.4, cz + Math.sin(a) * 1.4], [mx, h * 0.54, mz], [ex, h, ez]], barkDark, 1.05, 'bark');
    nodes.push([mx, h * 0.56, mz, 0.75]);
    nodes.push([ex, h, ez, 1.0]);
  }

  g.ellipsoid(cx, 15, cz, 8.6, 5.4, 8.4, leafDeep, 'foliage');
  g.ellipsoid(cx + 1, 20, cz - 1, 7.2, 4.6, 6.8, leafMid, 'foliage');

  for (let i = 0; i < nodes.length; i++) {
    const [nx, ny, nz, sc] = nodes[i];
    const r = (4.2 + rnd() * 1.8) * sc;
    g.ellipsoid(nx, tyClamp(ny), nz, r, r * 0.72, r, i % 3 === 0 ? leafDeep : leafMid, 'foliage');
    g.ellipsoid(nx + 0.5, tyClamp(ny + 0.9), nz - 0.5, r * 0.76, r * 0.58, r * 0.76, leafSun, 'foliage');
    const berries = lod1 ? 2 : 4;
    for (let b = 0; b < berries; b++) {
      const ba = (b / berries) * Math.PI * 2 + rnd() * 0.8;
      const bx = nx + Math.cos(ba) * (r * 0.72);
      const by = ny + (rnd() - 0.25) * 2.4;
      const bz = nz + Math.sin(ba) * (r * 0.72);
      g.ellipsoid(bx, by, bz, 1.35, 1.25, 1.35, b % 2 === 0 ? berryIndigo : berryBloom, 'blossom');
    }
  }
  function tyClamp(v) { return Math.max(4, Math.min(36, v)); }
  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

export default build;
