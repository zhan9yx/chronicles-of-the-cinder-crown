/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_dune_columnar_cactus.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_dsv_dune_columnar_cactus (Dune Columnar Cactus).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_dune_columnar_cactus';

export const spec = Object.freeze({
  id: entryId,
  name: 'Dune Columnar Cactus',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'cactus',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'cactus']),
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
        sizeM: Object.freeze([1.67, 3.42, 1.13]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.67, 3.42, 1.13]),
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
  phaseSeed: 46,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(56, 84, 56, VS);
  const leafSun = paint('scale', 0x9ec466);
  const leafMid = paint('scale', 0x6b9442);
  const leafCore = paint('scale', 0x466b2b);
  const acc0 = paint('glaze', 0xe09638);
  const acc2 = paint('scale', 0xf2d16b);
  const soilMid = paint('ashlar', 0xb58654);

  const cx = 28, cz = 28;
  g.ellipsoid(cx, 1, cz, 12, 2.0, 12, soilMid, 'stone');
  for (let y = 0; y <= 70; y++) {
    const r = y < 6 ? 5.2 : 4.4 - (y / 70) * 0.6;
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const rib = a % 2 === 0 ? 0.8 : -0.3;
      g.ellipsoid(cx + Math.cos(ang) * (r + rib), y, cz + Math.sin(ang) * (r + rib), 1.4, 1.0, 1.4, a % 2 === 0 ? leafSun : leafCore, 'foliage');
    }
  }
  g.ellipsoid(cx, 72, cz, 3.6, 3.0, 3.6, acc2, 'blossom');
  for (const [side, ay, ah] of [[1, 28, 56], [-1, 36, 62]]) {
    strand(g, [[cx + side * 4, ay, cz], [cx + side * 13, ay + 2, cz], [cx + side * 15, ay + 8, cz], [cx + side * 15, ah, cz]], leafMid, 3.0, 'foliage');
    g.ellipsoid(cx + side * 15, ah + 2, cz, 2.5, 2.0, 2.5, acc0, 'blossom');
  }
  return finish(id, g, ctx);
}

export default build;
