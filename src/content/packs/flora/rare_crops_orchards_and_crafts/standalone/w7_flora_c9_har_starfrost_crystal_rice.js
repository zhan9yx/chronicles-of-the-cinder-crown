/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/standalone/w7_flora_c9_har_starfrost_crystal_rice.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c9_har_starfrost_crystal_rice (Starfrost Crystal Rice).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic bed,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_har_starfrost_crystal_rice';

export const spec = Object.freeze({
  id: entryId,
  name: 'Starfrost Crystal Rice',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'aquatic_bed',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'aquatic_bed', 'crop', 'starfrost_rice']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1', 'crop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.43, 1.98, 2.48]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.43, 1.98, 2.48]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.64,
  amplitudeM: 0.075,
  freqHz: 1.05,
  gustResponse: 0.9,
  phaseSeed: 251,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c9_har_starfrost_crystal_rice_paddy_bed',
    kind: 'aquatic_flora_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 44.0,
    floorY: 0.09,
    rimY: 0.27,
    innerBoundsM: { min: [-0.82, 0.09, -0.82], max: [0.82, 0.27, 0.82] },
    fillPort: { localPos: [0, 0.27, 0], normal: [0, 1, 0], radiusM: 0.68 },
    pourPort: { localPos: [0.76, 0.27, 0], normal: [0.707, 0.707, 0], radiusM: 0.24 },
  }),
]);

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(58, 56, 58, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 426108251 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const bundStone = paint('ashlar', 0x5c646e);
  const bundMud = paint('ashlar', 0x3e4249);
  const frostRim = paint('plaster', 0xd8e8f2);
  const stalkLight = paint('scale', 0x7cb89a);
  const stalkMid = paint('scale', 0x4d8a72);
  const stalkDeep = paint('scale', 0x2d594a);
  const grainFrost = paint('glaze', 0xe6f4ff);
  const grainIce = paint('glaze', 0xa8d8f5);
  const grainStar = paint('glaze', 0xf6e6a8);

  const cx = 29, cz = 29;
  // 100% DRY hollow terraced slate-and-silt paddy basin (ZERO static blue water)
  for (let y = 0; y <= 6; y++) {
    const r = 24 - (y === 6 ? 1 : 0);
    g.ellipsoid(cx, y, cz, r, 0.85, r, y <= 1 ? bundMud : bundStone, 'stone');
  }
  for (let y = 2; y <= 6; y++) {
    for (let z = 6; z <= 52; z++) {
      for (let x = 6; x <= 52; x++) {
        if (Math.hypot(x - cx, z - cz) <= 18.5) g.clear(x, y, z);
      }
    }
  }
  // Rime-frosted stepping stones along the dry bund crest
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.15;
    const rx = cx + Math.cos(a) * 21.5;
    const rz = cz + Math.sin(a) * 21.5;
    g.ellipsoid(rx, 6.2, rz, 2.4, 1.0, 2.2, i % 3 === 0 ? frostRim : bundStone, 'stone');
  }

  // Dense clumps of arching starfrost rice stalks with drooping crystalline grain panicles
  const clumps = lod1 ? 12 : 22;
  for (let c = 0; c < clumps; c++) {
    const ring = c < 6 ? 5.5 : 12.5;
    const a0 = (c / clumps) * Math.PI * 2 + rnd() * 0.35;
    const bx = cx + Math.cos(a0) * (ring + (rnd() - 0.5) * 3.5);
    const bz = cz + Math.sin(a0) * (ring + (rnd() - 0.5) * 3.5);
    // Basal root tuft grounded on dry paddy floor (y = 2)
    g.ellipsoid(bx, 2.5, bz, 2.2, 1.4, 2.2, stalkDeep, 'foliage');

    const blades = lod1 ? 2 : 4;
    for (let b = 0; b < blades; b++) {
      const ba = a0 + (b - (blades - 1) * 0.5) * 0.48 + (rnd() - 0.5) * 0.25;
      const sh = 24 + rnd() * 18;
      const lean = 5.5 + rnd() * 6.5;
      const midX = bx + Math.cos(ba) * lean * 0.42;
      const midZ = bz + Math.sin(ba) * lean * 0.42;
      const tipX = bx + Math.cos(ba) * lean;
      const tipZ = bz + Math.sin(ba) * lean;
      const droopX = tipX + Math.cos(ba) * 3.4;
      const droopZ = tipZ + Math.sin(ba) * 3.4;
      const droopY = Math.max(14, sh - 5.2);

      strand(g, [[bx, 2, bz], [midX, sh * 0.58, midZ], [tipX, sh, tipZ]], b % 2 === 0 ? stalkMid : stalkLight, 0.65, 'foliage');
      // Heavy bowing crystalline starfrost grain panicle
      strand(g, [[tipX, sh, tipZ], [droopX, droopY, droopZ]], b % 3 === 0 ? grainStar : grainFrost, 1.05, 'translucent_crystal');
      g.ellipsoid(droopX, droopY - 0.8, droopZ, 1.45, 2.1, 1.45, b % 2 === 0 ? grainIce : grainFrost, b === 0 ? 'emissive_rune' : 'translucent_crystal');
    }
  }

  return finish(id, g, ctx);
}

export default build;
