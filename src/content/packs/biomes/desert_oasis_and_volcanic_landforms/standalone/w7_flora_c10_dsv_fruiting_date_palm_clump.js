/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_fruiting_date_palm_clump.js
 * Wave-11A QA fix: c10_dsv_fruiting_date_palm_clump (Fruiting Date Palm Clump).
 * Removes flat circular sandy pedestal disk completely, replacing with organic flared palm basal
 * trunks and asymmetric low windblown sand-berm contact flush at minY=0.
 * Preserves triple ringed curved trunks, amber hanging date clusters, and arched palm fronds.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_fruiting_date_palm_clump';

export const spec = Object.freeze({
  id: entryId,
  name: 'Fruiting Date Palm Clump',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'palm_clump',
  voxelSizeMeters: 0.05,
  tags: Object.freeze(['flora', 'opt1', 'palm_clump', 'desert']),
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
        sizeM: Object.freeze([3.8, 4.1, 3.6]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.8, 4.1, 3.6]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.06,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 278,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.05;
  const g = grid(84, 96, 84, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 2642926278 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const barkMid = paint('timber', 0x8c6d4e);
  const barkDark = paint('timber', 0x694f36);
  const leafSun = paint('scale', 0x9ec466);
  const leafMid = paint('scale', 0x6b9442);
  const leafCore = paint('scale', 0x466b2b);
  const acc0 = paint('glaze', 0xe09638);
  const sandWarm = paint('ashlar', 0xc89a64);
  const sandShade = paint('ashlar', 0xa67948);

  const cx = 42, cz = 42;
  const trunks = [[0, 0, 74, 6, 4], [-7, 5, 58, -8, 6], [6, -6, 64, 7, -7]];

  // Organic irregular windblown sand berm hugging ONLY the triple trunk bases (NO circular disk!)
  for (const [ox, oz] of trunks) {
    g.ellipsoid(cx + ox, 0.9, cz + oz, 5.2, 1.5, 4.6, sandShade, 'soil');
    g.ellipsoid(cx + ox + 1.8, 0.7, cz + oz - 1.2, 3.6, 1.2, 3.2, sandWarm, 'soil');
  }
  // Subtle wind-drifted bridge ridge connecting the 3 trunk bases organically
  strand(g, [[cx - 7, 0.6, cz + 5], [cx, 0.9, cz], [cx + 6, 0.6, cz - 6]], sandWarm, 2.8, 'soil');

  for (const [ox, oz, h, leanX, leanZ] of trunks) {
    // Flared fibrous root collar at minY = 0
    for (let y = 0; y <= h; y++) {
      const t = y / h;
      const tx = cx + ox + leanX * t * t;
      const tz = cz + oz + leanZ * t * t;
      const flare = y < 8 ? Math.pow(1 - y / 8, 1.6) * 2.1 : 0;
      const r = 3.2 - t * 1.1 + flare + (y % 4 === 0 ? 0.5 : 0);
      g.ellipsoid(tx, y, tz, r, 0.85, r, y % 4 === 0 ? barkDark : barkMid, 'bark');
    }
    const topX = cx + ox + leanX, topZ = cz + oz + leanZ;
    // Hanging amber date fruit clusters
    for (let f = 0; f < 4; f++) {
      const fa = (f / 4) * Math.PI * 2;
      g.ellipsoid(topX + Math.cos(fa) * 3.5, h - 3, topZ + Math.sin(fa) * 3.5, 2.2, 3.0, 2.2, acc0, 'blossom');
    }
    // Arching feathery palm fronds
    const fronds = lod1 ? 6 : 10;
    for (let f = 0; f < fronds; f++) {
      const a = (f / fronds) * Math.PI * 2 + rnd() * 0.25;
      const len = 18 + rnd() * 8;
      const pts = [];
      for (let k = 0; k <= 7; k++) {
        const t = k / 7;
        const fy = h + Math.sin(t * Math.PI * 0.82) * 9 - t * t * 10;
        pts.push([topX + Math.cos(a) * len * t, fy, topZ + Math.sin(a) * len * t]);
      }
      strand(g, pts, leafMid, 1.3, 'foliage');
      for (let k = 2; k <= 6; k++) {
        const [px, py, pz] = pts[k];
        g.ellipsoid(px, py - 1.2, pz, 2.6, 1.2, 2.6, k >= 5 ? leafSun : leafCore, 'foliage');
      }
    }
  }
  return finish(id, g, ctx);
}

export default build;
