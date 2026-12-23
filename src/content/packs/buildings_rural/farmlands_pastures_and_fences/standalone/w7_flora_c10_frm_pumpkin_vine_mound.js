/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w7_flora_c10_frm_pumpkin_vine_mound.js
 * Wave-25B Mode 1 Rebuild (HARD_REJECT_REBUILD -> ribbed orange harvest pumpkins on sprawling leafy vine mound).
 * Replaces yellow lollipop blossoms with sculpted 8-lobed orange pumpkins, curved woody stems, broad green
 * leaves, winding vine runners, and straw mulch over an organic furrowed soil mound at minY = 0.
 * Zero three imports, canonical semantic materials, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_pumpkin_vine_mound';

export const spec = Object.freeze({
  id: entryId,
  name: 'Pumpkin Vine Mound',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'crop_ridge',
  voxelSizeMeters: 0.04,
  tags: Object.freeze(['flora', 'opt1', 'crop_ridge', 'harvest_pumpkin']),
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
        sizeM: Object.freeze([2.4, 0.96, 2.0]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.4, 0.96, 2.0]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.88,
  amplitudeM: 0.02,
  freqHz: 0.75,
  gustResponse: 0.4,
  phaseSeed: 227,
});

function stampRibbedPumpkin(g, cx, baseY, cz, rH, rV, colMain, colRib, stemCol) {
  for (let a = 0; a < 8; a += 1) {
    const rad = (a * Math.PI) / 4;
    g.ellipsoid(
      cx + Math.cos(rad) * rH * 0.4,
      baseY + rV * 0.82,
      cz + Math.sin(rad) * rH * 0.4,
      rH * 0.62,
      rV,
      rH * 0.62,
      a % 2 === 0 ? colMain : colRib,
      'glaze'
    );
  }
  strand(
    g,
    [
      [cx, baseY + rV * 1.45, cz],
      [cx + 0.8, baseY + rV * 1.9 + 1.2, cz + 0.5],
      [cx + 1.8, baseY + rV * 1.9 + 2.0, cz + 1.0],
    ],
    stemCol,
    0.9,
    'timber'
  );
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.04;
  const g = grid(64, 30, 56, VS);
  let _s = 2395647227 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3b2a1c);
  const soilMid = paint('ashlar', 0x573e29);
  const straw = paint('thatch', 0xb89049);
  const vineDark = paint('scale', 0x2d6629);
  const leafMid = paint('scale', 0x458a34);
  const leafSun = paint('scale', 0x64ad42);
  const pumpBright = paint('glaze', 0xeb781e);
  const pumpDeep = paint('glaze', 0xc95216);
  const pumpGold = paint('glaze', 0xf29f2c);
  const stemWood = paint('timber', 0x4a5226);

  const cx = 32;
  const cz = 28;

  // Grounded organic dark tilled soil mound strictly at y = 0
  g.ellipsoid(cx, 1.5, cz, 26.0, 3.2, 22.0, soilDark, 'soil');
  g.ellipsoid(cx - 8, 3.2, cz - 2, 16.0, 3.5, 14.0, soilMid, 'soil');
  g.ellipsoid(cx + 9, 3.0, cz + 2, 15.0, 3.2, 13.5, soilMid, 'soil');
  // Straw mulch nest cushions
  g.ellipsoid(cx - 7, 5.2, cz - 1, 13.0, 1.8, 11.0, straw, 'thatch');
  g.ellipsoid(cx + 9, 5.0, cz + 2, 12.0, 1.8, 10.5, straw, 'thatch');
  // Keep skirt flush to y = 0
  for (let x = cx - 22; x <= cx + 22; x += 2) {
    for (let z = cz - 18; z <= cz + 18; z += 2) {
      if (Math.hypot((x - cx) / 22, (z - cz) / 18) <= 0.92) {
        g.box(x - 1, 0, z - 1, x + 1, 1, z + 1, soilDark, 'soil');
      }
    }
  }

  // Winding thick pumpkin vines crisscrossing the mound
  strand(g, [[10, 4, 16], [22, 6, 26], [34, 6.5, 22], [48, 5, 34]], vineDark, 1.15, 'foliage');
  strand(g, [[12, 4, 38], [26, 6, 34], [40, 6.5, 28], [52, 4.5, 18]], vineDark, 1.15, 'foliage');
  strand(g, [[20, 5, 12], [32, 6.8, 28], [38, 4.5, 44]], vineDark, 1.0, 'foliage');

  // Broad scalloped pumpkin leaves around the runners
  const leaves = [
    [16, 6.5, 20], [28, 7.2, 18], [44, 6.8, 20],
    [18, 6.2, 36], [32, 7.0, 38], [46, 6.0, 36],
    [24, 6.8, 28], [38, 7.0, 26], [12, 4.5, 28], [52, 4.5, 28],
  ];
  for (let i = 0; i < leaves.length; i += 1) {
    const [lx, ly, lz] = leaves[i];
    g.ellipsoid(lx, ly, lz, 3.6 + rnd() * 1.1, 1.1, 3.2 + rnd() * 1.0, i % 3 === 0 ? leafSun : leafMid, 'foliage');
  }

  // Five richly ribbed harvest pumpkins seated solidly on the straw/soil mound
  stampRibbedPumpkin(g, 22, 5.2, 24, 6.2, 4.8, pumpBright, pumpDeep, stemWood);
  stampRibbedPumpkin(g, 42, 5.0, 30, 5.6, 4.4, pumpDeep, pumpBright, stemWood);
  stampRibbedPumpkin(g, 33, 5.4, 32, 4.4, 3.6, pumpGold, pumpBright, stemWood);
  stampRibbedPumpkin(g, 16, 4.2, 32, 3.8, 3.1, pumpDeep, pumpBright, stemWood);
  stampRibbedPumpkin(g, 47, 4.2, 20, 3.9, 3.2, pumpBright, pumpGold, stemWood);

  return finish(id, g, ctx);
}

export default build;
