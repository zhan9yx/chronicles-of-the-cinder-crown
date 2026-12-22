/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_creekbank_sweetflag_clump.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_creekbank_sweetflag_clump (Creekbank Sweetflag Clump).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_creekbank_sweetflag_clump';

export const spec = Object.freeze({
  id: entryId,
  name: 'Creekbank Sweetflag Clump',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'aquatic_bed',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'aquatic_bed']),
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
        sizeM: Object.freeze([2.12, 2.29, 2.12]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.12, 2.29, 2.12]),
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
  phaseSeed: 497,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c10_bir_creekbank_sweetflag_clump_bed',
    kind: 'aquatic_flora_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 42.0,
    floorY: 0.09,
    rimY: 0.225,
    innerBoundsM: { min: [-0.78, 0.09, -0.78], max: [0.78, 0.225, 0.78] },
    fillPort: { localPos: [0, 0.225, 0], normal: [0, 1, 0], radiusM: 0.65 },
    pourPort: { localPos: [0.72, 0.225, 0], normal: [0.707, 0.707, 0], radiusM: 0.25 },
  }),
]);

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(56, 56, 56, VS);
  
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3098078497 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkMid = paint('timber', 0x664d38);
  const leafSun = paint('scale', 0xa8d65c);
  const leafMid = paint('scale', 0x6fa63c);
  const leafCore = paint('scale', 0x457828);
  const leafShade = paint('scale', 0x274d18);
  const acc0 = paint('glaze', 0xebe078);
  const soilMid = paint('ashlar', 0x57412e);
  const soilDark = paint('ashlar', 0x3d2c1e);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  const cx = 28, cz = 28;
  // 100% DRY hollow mud/stone bed rim (ZERO baked static blue water voxels; runtime fluidContainers!)
  for (let y = 0; y <= 5; y++) {
    g.ellipsoid(cx, y, cz, 22, 0.8, 22, y <= 1 ? soilDark : soilMid, 'soil_loam');
  }
  // Carve dry hollow interior cavity (y = 2..5)
  for (let y = 2; y <= 5; y++) {
    for (let z = 6; z <= 50; z++) for (let x = 6; x <= 50; x++) {
      if (Math.hypot(x - cx, z - cz) <= 17.5) g.clear(x, y, z);
    }
  }
  // Tall arching reeds / cattails / rice stalks rising from the dry bed
  const stalks = lod1 ? 14 : 26;
  for (let i = 0; i < stalks; i++) {
    const a = (i / stalks) * Math.PI * 2 + rnd() * 0.4;
    const r = 3 + rnd() * 14;
    const sx = cx + Math.cos(a) * r;
    const sz = cz + Math.sin(a) * r;
    const sh = 24 + rnd() * 24;
    const lean = 4 + rnd() * 6;
    strand(g, [[sx, 2, sz], [sx + Math.cos(a) * lean * 0.4, sh * 0.55, sz + Math.sin(a) * lean * 0.4], [sx + Math.cos(a) * lean, sh, sz + Math.sin(a) * lean]], pickLeaf(0.6, 0.6), 0.7, 'foliage_leaf');
    g.ellipsoid(sx + Math.cos(a) * lean, sh, sz + Math.sin(a) * lean, 1.5, 3.2, 1.5, i % 3 === 0 ? acc0 : barkMid, 'foliage_leaf');
  }
  return finish(id, g, ctx);
}

export default build;
