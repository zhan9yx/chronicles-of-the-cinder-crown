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

  const scoriaDark = paint('ashlar', 0x443f3c);
  const scoriaMid = paint('ashlar', 0x625b56);
  const ashDust = paint('plaster', 0x8e8881);
  const ashPale = paint('plaster', 0xb8b2aa);
  const charBlack = paint('timber', 0x3a3431);
  const charGrey = paint('timber', 0x5c544e);
  const charSilver = paint('timber', 0x7a726a);
  const emberHot = paint('glaze', 0xf25b1f);
  const emberGlow = paint('glaze', 0xff9f38);

  const cx = 30, cz = 30;
  // Irregular volcanic scoria boulders & stepped ash drifts grounded at y = 0 (no coin disc)
  g.ellipsoid(cx, 2, cz, 14, 4.4, 13, scoriaDark, 'stone');
  g.ellipsoid(cx - 7, 2.2, cz + 4, 11, 3.6, 9, scoriaMid, 'stone');
  g.ellipsoid(cx + 8, 1.8, cz - 5, 10, 3.2, 8.5, scoriaDark, 'stone');
  g.ellipsoid(cx + 5, 3.8, cz + 7, 9, 2.8, 7.5, ashDust, 'stone');
  g.ellipsoid(cx - 5, 4.2, cz - 7, 8, 2.6, 7, ashPale, 'stone');
  g.ellipsoid(cx + 12, 1.4, cz + 3, 6.5, 2.4, 5.5, scoriaMid, 'stone');
  g.ellipsoid(cx - 12, 1.5, cz - 2, 6, 2.2, 5.2, ashDust, 'stone');

  // Twisted charred roots gripping irregular volcanic rock
  const rootAngles = [0.25, 1.42, 2.7, 3.95, 5.15];
  for (let r = 0; r < rootAngles.length; r++) {
    const ang = rootAngles[r];
    const reach = 14 + (r % 3) * 2.5;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const twist = Math.sin(t * Math.PI * 1.5 + r) * 1.8;
      const rx = cx + Math.cos(ang) * (3.5 + t * reach) - Math.sin(ang) * twist;
      const rz = cz + Math.sin(ang) * (3.5 + t * reach) + Math.cos(ang) * twist;
      pts.push([rx, Math.max(0.5, 13 - t * 12.2), rz]);
    }
    strand(g, pts, r % 2 === 0 ? charGrey : charBlack, 2.0, 'bark');
    // Subtle ash highlight along upper root spine
    strand(g, [pts[1], pts[2], pts[3]], charSilver, 0.9, 'bark');
  }

  // Tall leaning, lightning-split charred trunk with weathered ash-grey bark ridges (y = 2..66)
  for (let y = 2; y <= 66; y++) {
    const t = y / 66;
    const sx = cx + Math.sin(t * 2.2) * 4.4 + t * 2.5;
    const sz = cz + Math.cos(t * 1.9) * 2.9 - t * 1.8;
    const rad = Math.max(1.4, (1 - t * 0.72) * 7.4);
    if (y > 42) {
      const sp = (y - 42) * 0.30;
      g.ellipsoid(sx - sp, y, sz + sp * 0.5, rad * 0.80, 1.15, rad * 0.80, y % 3 === 0 ? ashPale : y % 2 === 0 ? charSilver : charGrey, 'bark');
      if (y < 60) {
        g.ellipsoid(sx + sp * 0.92, y, sz - sp * 0.72, rad * 0.68, 1.15, rad * 0.68, y % 4 === 0 ? ashDust : charGrey, 'bark');
      }
    } else {
      const barkCol = y % 5 === 0 ? charSilver : y % 3 === 0 ? charGrey : charBlack;
      g.ellipsoid(sx, y, sz, rad, 1.15, rad, barkCol, 'bark');
      // Vertical-feel weathered ash-grey bark grain streaks
      if (y > 6 && y < 44) {
        const ridgeAng = (y * 0.14) % (Math.PI * 2);
        g.ellipsoid(sx + Math.cos(ridgeAng) * rad * 0.55, y + 0.4, sz + Math.sin(ridgeAng) * rad * 0.55, rad * 0.42, 0.95, rad * 0.42, y % 4 === 0 ? ashPale : charSilver, 'bark');
      }
    }
  }

  // Jagged dead charred boughs reaching upward and outward with gnarled forks
  const boughs = lod1
    ? [
        [[cx + 2, 30, cz], [cx + 15, 42, cz + 6], [cx + 23, 51, cz + 10]],
        [[cx, 38, cz - 1], [cx - 14, 49, cz - 8], [cx - 21, 56, cz - 11]],
        [[cx + 3, 24, cz + 2], [cx + 11, 31, cz - 12], [cx + 16, 37, cz - 18]],
      ]
    : [
        [[cx + 2, 29, cz], [cx + 14, 40, cz + 5], [cx + 22, 48, cz + 9], [cx + 25, 56, cz + 11]],
        [[cx, 37, cz - 1], [cx - 13, 47, cz - 7], [cx - 20, 54, cz - 11], [cx - 23, 62, cz - 12]],
        [[cx + 3, 23, cz + 2], [cx + 11, 30, cz - 11], [cx + 16, 36, cz - 17], [cx + 18, 43, cz - 20]],
        [[cx - 1, 43, cz + 1], [cx - 9, 54, cz + 11], [cx - 13, 61, cz + 15], [cx - 11, 67, cz + 17]],
        [[cx + 1, 47, cz - 1], [cx + 8, 56, cz + 2], [cx + 12, 65, cz - 2]],
        [[cx - 2, 27, cz + 2], [cx - 10, 34, cz + 10], [cx - 17, 39, cz + 14]],
      ];
  const twigs = lod1
    ? []
    : [
        [[cx + 14, 40, cz + 5], [cx + 16, 49, cz + 1], [cx + 15, 55, cz - 2]],
        [[cx + 14, 40, cz + 5], [cx + 19, 43, cz + 13]],
        [[cx - 13, 47, cz - 7], [cx - 10, 57, cz - 9], [cx - 8, 63, cz - 7]],
        [[cx - 13, 47, cz - 7], [cx - 19, 49, cz - 2]],
        [[cx + 11, 30, cz - 11], [cx + 7, 38, cz - 13]],
        [[cx - 9, 54, cz + 11], [cx - 4, 62, cz + 13]],
        [[cx - 10, 34, cz + 10], [cx - 12, 42, cz + 12]],
      ];
  for (let i = 0; i < boughs.length; i++) {
    strand(g, boughs[i], i % 2 === 0 ? charGrey : charSilver, 1.5, 'bark');
    const mid = boughs[i][1];
    g.ellipsoid(mid[0], mid[1] + 1.4, mid[2], 2.1, 0.85, 1.9, ashPale, 'stone');
  }
  for (let i = 0; i < twigs.length; i++) {
    strand(g, twigs[i], i % 2 === 0 ? charSilver : ashDust, 0.95, 'bark');
  }

  // Subtle glowing ember fissures nestled in basal bark clefts & scorched root flare
  if (!lod1) {
    strand(g, [[cx + 5, 4, cz + 3], [cx + 4, 12, cz + 4], [cx + 3, 20, cz + 3]], emberHot, 0.95, 'emissive_rune');
    strand(g, [[cx - 5, 3, cz - 2], [cx - 4, 10, cz - 3]], emberGlow, 0.8, 'emissive_rune');
    g.ellipsoid(cx + 8, 3, cz + 5, 1.2, 0.9, 1.2, emberHot, 'emissive_rune');
    g.ellipsoid(cx - 7, 2.8, cz + 3, 1.0, 0.8, 1.0, emberGlow, 'emissive_rune');
  }

  return finish(id, g, ctx);
}

export default build;
