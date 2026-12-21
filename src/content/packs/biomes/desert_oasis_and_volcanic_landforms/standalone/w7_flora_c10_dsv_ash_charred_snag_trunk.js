/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_ash_charred_snag_trunk.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_dsv_ash_charred_snag_trunk (Volcanic Ash Draped Charred Snag).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_ash_charred_snag_trunk';

export const spec = Object.freeze({
  id: entryId,
  name: 'Ash Charred Snag Trunk',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'charred_snag',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'charred_snag', 'volcanic']),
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
        sizeM: Object.freeze([2.07, 3.06, 1.94]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.07, 3.06, 1.94]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.92,
  amplitudeM: 0.015,
  freqHz: 0.7,
  gustResponse: 0.4,
  phaseSeed: 618,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(60, 74, 60, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;

  const scoriaDark = paint('ashlar', 0x282524);
  const scoriaMid = paint('ashlar', 0x423d3b);
  const ashPale = paint('plaster', 0x9c9893);
  const charBlack = paint('timber', 0x1e1b1a);
  const charGrey = paint('timber', 0x383330);
  const emberHot = paint('glaze', 0xf25b1f);
  const emberGlow = paint('glaze', 0xff9f38);

  const cx = 30, cz = 30;
  // Scoria & volcanic ash mound grounded at y = 0
  g.ellipsoid(cx, 2, cz, 22, 4.2, 21, scoriaDark, 'stone');
  g.ellipsoid(cx - 3, 4.2, cz + 2, 16, 3.4, 15, scoriaMid, 'stone');
  g.ellipsoid(cx + 5, 4.5, cz - 4, 12, 2.5, 11, ashPale, 'stone');

  // Twisted charred roots gripping volcanic rock
  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + 0.3;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      pts.push([cx + Math.cos(ang) * (4 + t * 15), Math.max(1, 13 - t * 12), cz + Math.sin(ang) * (4 + t * 15)]);
    }
    strand(g, pts, charBlack, 2.0, 'bark');
  }

  // Tall leaning, lightning-split charcoal trunk (y = 2..66)
  for (let y = 2; y <= 66; y++) {
    const t = y / 66;
    const sx = cx + Math.sin(t * 2.1) * 4.2 + t * 2.5;
    const sz = cz + Math.cos(t * 1.8) * 2.8 - t * 1.8;
    const rad = Math.max(1.4, (1 - t * 0.74) * 7.2);
    if (y > 44) {
      const sp = (y - 44) * 0.28;
      g.ellipsoid(sx - sp, y, sz + sp * 0.5, rad * 0.78, 1.1, rad * 0.78, y % 4 === 0 ? ashPale : charBlack, 'bark');
      if (y < 59) {
        g.ellipsoid(sx + sp * 0.9, y, sz - sp * 0.7, rad * 0.65, 1.1, rad * 0.65, charGrey, 'bark');
      }
    } else {
      g.ellipsoid(sx, y, sz, rad, 1.1, rad, y % 5 === 0 ? charGrey : charBlack, 'bark');
      if (y > 8 && y < 42 && y % 2 === 0) {
        g.ellipsoid(sx + rad * 0.55, y + 0.6, sz - rad * 0.35, rad * 0.42, 0.9, rad * 0.42, ashPale, 'stone');
      }
    }
  }

  // Jagged dead charred boughs reaching upward and outward
  const boughs = lod1
    ? [
        [[cx + 2, 30, cz], [cx + 15, 42, cz + 6], [cx + 22, 50, cz + 10]],
        [[cx, 38, cz - 1], [cx - 14, 49, cz - 8], [cx - 21, 56, cz - 11]],
      ]
    : [
        [[cx + 2, 30, cz], [cx + 15, 42, cz + 6], [cx + 22, 50, cz + 10]],
        [[cx, 38, cz - 1], [cx - 14, 49, cz - 8], [cx - 21, 56, cz - 11]],
        [[cx + 3, 24, cz + 2], [cx + 11, 31, cz - 12], [cx + 16, 36, cz - 18]],
        [[cx - 1, 44, cz + 1], [cx - 9, 55, cz + 12], [cx - 12, 62, cz + 16]],
      ];
  for (let i = 0; i < boughs.length; i++) {
    strand(g, boughs[i], i % 2 === 0 ? charBlack : charGrey, 1.45, 'bark');
    const mid = boughs[i][1];
    g.ellipsoid(mid[0], mid[1] + 1.5, mid[2], 2.2, 0.9, 2.0, ashPale, 'stone');
  }

  // Subtle glowing ember fissures nestled in basal bark clefts
  if (!lod1) {
    strand(g, [[cx + 5, 5, cz + 3], [cx + 4, 12, cz + 4], [cx + 3, 19, cz + 3]], emberHot, 0.9, 'emissive_rune');
    strand(g, [[cx - 5, 4, cz - 2], [cx - 4, 10, cz - 3]], emberGlow, 0.75, 'emissive_rune');
  }

  return finish(id, g, ctx);
}

export default build;
