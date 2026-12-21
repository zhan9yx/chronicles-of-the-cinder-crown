/**
 * @file src/content/packs/flora/standalone/w7_flora_c1_flora_cinnabar_ember_crystal_node.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c1_flora_cinnabar_ember_crystal_node (Cinnabar Ember Crystal Node).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_flora_cinnabar_ember_crystal_node';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cinnabar Ember Crystal Node',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'crystal',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'crystal', 'cinnabar']),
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
        sizeM: Object.freeze([1.98, 2.75, 1.94]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.98, 2.75, 1.94]),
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
  phaseSeed: 337,
});

function stampHexCrystal(g, bx, by, bz, h, r0, tx, tz, colBase, colMid, colTip, colEdge) {
  for (let dy = 0; dy <= h; dy++) {
    const f = dy / Math.max(1, h);
    const tipFactor = f > 0.72 ? 1 - ((f - 0.72) / 0.28) * 0.88 : 1 - f * 0.14;
    const r = Math.max(0.8, r0 * tipFactor);
    const px = bx + dy * tx;
    const pz = bz + dy * tz;
    const rMax = Math.ceil(r + 0.5);
    const mat = f > 0.76 ? 'emissive_rune' : 'translucent_crystal';
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        // Hexagonal prism facet cross-section
        const hx = Math.abs(dx) / Math.max(0.5, r);
        const hz = Math.abs(dz) / Math.max(0.5, r);
        const hex = Math.max(hx, hx * 0.5 + hz * 0.866);
        if (hex > 1.0) continue;
        const isEdge = hex > 0.76;
        const col = f > 0.76 ? colTip : isEdge ? colEdge : f > 0.35 ? colMid : colBase;
        g.set(Math.round(px + dx), Math.round(by + dy), Math.round(pz + dz), col, mat);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(58, 68, 58, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;

  const matrixDark = paint('ashlar', 0x262120);
  const matrixMid = paint('ashlar', 0x3e3533);
  const oreVein = paint('glaze', 0x8f291c);
  const crysDeep = paint('scale', 0x9c1e16);
  const crysMid = paint('scale', 0xe64822);
  const crysEdge = paint('glaze', 0xff7e30);
  const crysTip = paint('glaze', 0xffd966);

  const cx = 29, cz = 29;
  // Stepped dark slate & cinnabar-veined matrix rock base (minY = 0)
  g.ellipsoid(cx, 3, cz, 21, 5.2, 20, matrixDark, 'stone');
  g.ellipsoid(cx - 5, 7, cz + 4, 14, 5.5, 13, matrixMid, 'stone');
  g.ellipsoid(cx + 6, 6, cz - 4, 13, 5.0, 12, matrixMid, 'stone');
  g.ellipsoid(cx, 8, cz, 11, 4.5, 11, oreVein, 'stone');

  // Primary faceted hexagonal cinnabar crystal spires
  const primarySpires = [
    [0, 6, 0, 54, 5.8, 0.07, -0.05],
    [-9, 5, 6, 40, 4.2, -0.22, 0.16],
    [10, 5, -5, 44, 4.4, 0.23, -0.14],
    [-6, 4, -9, 34, 3.6, -0.16, -0.24],
    [7, 4, 9, 32, 3.4, 0.19, 0.21],
  ];
  for (const [ox, by, oz, h, r0, tx, tz] of primarySpires) {
    stampHexCrystal(g, cx + ox, by, cz + oz, h, r0, tx, tz, crysDeep, crysMid, crysTip, crysEdge);
  }

  // Secondary radiating crystal needles & basal druzy clusters at LOD0
  if (!lod1) {
    const needles = [
      [-14, 3, -2, 22, 2.3, -0.34, -0.06],
      [14, 3, 3, 24, 2.4, 0.32, 0.12],
      [2, 4, -14, 21, 2.2, 0.05, -0.32],
      [-2, 4, 14, 19, 2.1, -0.08, 0.34],
      [-11, 5, 11, 18, 2.0, -0.28, 0.26],
      [11, 5, -11, 20, 2.2, 0.26, -0.28],
    ];
    for (const [ox, by, oz, h, r0, tx, tz] of needles) {
      stampHexCrystal(g, cx + ox, by, cz + oz, h, r0, tx, tz, crysDeep, crysMid, crysTip, crysEdge);
    }
  }

  return finish(id, g, ctx);
}

export default build;
