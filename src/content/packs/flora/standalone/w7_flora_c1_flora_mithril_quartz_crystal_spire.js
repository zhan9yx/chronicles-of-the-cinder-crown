/**
 * @file src/content/packs/flora/standalone/w7_flora_c1_flora_mithril_quartz_crystal_spire.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c1_flora_mithril_quartz_crystal_spire (Silvervein Quartz Crystal Spire).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_flora_mithril_quartz_crystal_spire';

export const spec = Object.freeze({
  id: entryId,
  name: 'Silvervein Quartz Crystal Spire',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'crystal',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'crystal', 'quartz']),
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
        sizeM: Object.freeze([1.98, 2.79, 1.94]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.98, 2.79, 1.94]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.96,
  amplitudeM: 0.008,
  freqHz: 0.85,
  gustResponse: 0.2,
  phaseSeed: 682,
});

function stampHexQuartz(g, bx, by, bz, h, r0, tx, tz, colBase, colMid, colTip, colEdge) {
  for (let dy = 0; dy <= h; dy++) {
    const f = dy / Math.max(1, h);
    const tipFactor = f > 0.74 ? 1 - ((f - 0.74) / 0.26) * 0.9 : 1 - f * 0.12;
    const r = Math.max(0.8, r0 * tipFactor);
    const px = bx + dy * tx;
    const pz = bz + dy * tz;
    const rMax = Math.ceil(r + 0.5);
    const mat = f > 0.78 ? 'emissive_rune' : 'translucent_crystal';
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const hx = Math.abs(dx) / Math.max(0.5, r);
        const hz = Math.abs(dz) / Math.max(0.5, r);
        const hex = Math.max(hx, hx * 0.5 + hz * 0.866);
        if (hex > 1.0) continue;
        const isEdge = hex > 0.76;
        const col = f > 0.78 ? colTip : isEdge ? colEdge : f > 0.36 ? colMid : colBase;
        g.set(Math.round(px + dx), Math.round(by + dy), Math.round(pz + dz), col, mat);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(58, 68, 58, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;

  const gneissDark = paint('ashlar', 0x383e47);
  const gneissLight = paint('ashlar', 0x5c6673);
  const silverSeam = paint('metal', 0x9fb3c4);
  const quartzDeep = paint('scale', 0x4b7899);
  const quartzMid = paint('scale', 0x8cc2e0);
  const quartzEdge = paint('glaze', 0xcbe8f8);
  const quartzTip = paint('glaze', 0xf2fbff);

  const cx = 29, cz = 29;
  // Layered alpine gneiss & silver-veined matrix outcrop (minY = 0)
  g.ellipsoid(cx, 3, cz, 21, 5.0, 20, gneissDark, 'stone');
  g.ellipsoid(cx + 5, 7, cz + 3, 14, 5.5, 13, gneissLight, 'stone');
  g.ellipsoid(cx - 5, 6, cz - 4, 13, 5.0, 12, gneissLight, 'stone');
  g.ellipsoid(cx, 8, cz, 10, 4.4, 10, silverSeam, 'metal');

  // Primary tall hexagonal silver-quartz prism spires
  const primarySpires = [
    [0, 6, 0, 55, 5.6, -0.06, 0.05],
    [9, 5, 6, 42, 4.1, 0.21, 0.17],
    [-10, 5, -5, 45, 4.3, -0.22, -0.15],
    [6, 4, -9, 35, 3.5, 0.17, -0.23],
    [-7, 4, 9, 31, 3.3, -0.18, 0.22],
  ];
  for (const [ox, by, oz, h, r0, tx, tz] of primarySpires) {
    stampHexQuartz(g, cx + ox, by, cz + oz, h, r0, tx, tz, quartzDeep, quartzMid, quartzTip, quartzEdge);
  }

  // Secondary radiating quartz crystal needles at LOD0
  if (!lod1) {
    const needles = [
      [14, 3, -2, 23, 2.3, 0.33, -0.07],
      [-14, 3, 3, 22, 2.2, -0.32, 0.11],
      [-2, 4, -14, 21, 2.1, -0.05, -0.31],
      [2, 4, 14, 20, 2.1, 0.08, 0.32],
      [11, 5, 11, 18, 2.0, 0.27, 0.26],
      [-11, 5, -11, 19, 2.1, -0.26, -0.27],
    ];
    for (const [ox, by, oz, h, r0, tx, tz] of needles) {
      stampHexQuartz(g, cx + ox, by, cz + oz, h, r0, tx, tz, quartzDeep, quartzMid, quartzTip, quartzEdge);
    }
  }

  return finish(id, g, ctx);
}

export default build;
