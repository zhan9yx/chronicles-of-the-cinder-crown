/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_marigold_dandelion_tuft.js
 * Wave-25B Mode 1 Rebuild (HARD_REJECT_REBUILD -> grounded mossy tuft with marigolds & dandelion puffs).
 * Removes radiating spider arches; builds lush green grass blades, compact marigold orange-gold blossoms,
 * and fluffy white dandelion seedheads anchored in an irregular mossy turf mound at minY = 0.
 * Zero three imports, canonical semantic materials, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_marigold_dandelion_tuft';

export const spec = Object.freeze({
  id: entryId,
  name: 'Marigold Dandelion Tuft',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'flower_herb_tuft',
  voxelSizeMeters: 0.04,
  tags: Object.freeze(['flora', 'opt1', 'flower_herb_tuft', 'wildflower']),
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
        sizeM: Object.freeze([1.44, 0.96, 1.44]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.44, 0.96, 1.44]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.045,
  freqHz: 1.05,
  gustResponse: 0.75,
  phaseSeed: 918,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.04;
  const g = grid(42, 30, 42, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3752120918 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3f2d1e);
  const mossDeep = paint('scale', 0x346126);
  const grassMid = paint('scale', 0x4f8c33);
  const grassSun = paint('scale', 0x76b843);
  const stemGreen = paint('scale', 0x3c7328);
  const marigoldCore = paint('scale', 0xc95a14);
  const marigoldMid = paint('scale', 0xf08c1e);
  const marigoldGold = paint('scale', 0xffcb38);
  const dandelionCore = paint('timber', 0xc4b99b);
  const dandelionPuff = paint('plaster', 0xf5f5ef);

  const cx = 21;
  const cz = 21;

  // Grounded organic soil & moss hummock strictly at y = 0
  for (let m = 0; m < 7; m += 1) {
    const a = (m / 7) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const d = m === 0 ? 0 : 4.2 + rnd() * 4.5;
    const mx = cx + Math.cos(a) * d;
    const mz = cz + Math.sin(a) * d;
    g.ellipsoid(mx, 0.9, mz, 4.4 + rnd() * 2.2, 1.4, 4.0 + rnd() * 2.0, soilDark, 'soil');
    g.ellipsoid(mx, 2.2, mz, 3.6 + rnd() * 1.6, 1.3, 3.4 + rnd() * 1.5, m % 2 === 0 ? mossDeep : grassMid, 'foliage');
  }

  // Lush upright radiating grass blades fanning organically around the clump
  const bladeCount = lod1 ? 16 : 28;
  for (let i = 0; i < bladeCount; i += 1) {
    const a = (i / bladeCount) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const startR = 1.5 + rnd() * 5.0;
    const tipR = startR + 3.2 + rnd() * 4.5;
    const h = 7 + rnd() * 7;
    const sx = cx + Math.cos(a) * startR;
    const sz = cz + Math.sin(a) * startR;
    const mx = cx + Math.cos(a) * ((startR + tipR) * 0.52);
    const mz = cz + Math.sin(a) * ((startR + tipR) * 0.52);
    const ex = cx + Math.cos(a) * tipR;
    const ez = cz + Math.sin(a) * tipR;
    strand(g, [[sx, 1.8, sz], [mx, h * 0.68, mz], [ex, h, ez]], i % 3 === 0 ? grassSun : grassMid, 0.85, 'foliage');
  }

  // 5 bright layered marigold blooms on sturdy green stems
  const marigolds = [
    [cx - 3.5, cz - 2.0, 14.5],
    [cx + 4.2, cz - 3.0, 16.5],
    [cx + 1.0, cz + 4.0, 13.5],
    [cx - 6.0, cz + 3.2, 12.0],
    [cx + 6.2, cz + 2.8, 13.0],
  ];
  for (const [fx, fz, fh] of marigolds) {
    const bx = cx + (fx - cx) * 0.55;
    const bz = cz + (fz - cz) * 0.55;
    strand(g, [[bx, 2.0, bz], [(bx + fx) * 0.5, fh * 0.55, (bz + fz) * 0.5], [fx, fh, fz]], stemGreen, 0.85, 'foliage');
    // Basal rosette leaves hugging stem
    g.ellipsoid(fx, fh - 1.2, fz, 1.6, 0.8, 1.6, mossDeep, 'foliage');
    // Ruffled marigold flower head (deep orange base, bright orange rim, golden crown)
    g.ellipsoid(fx, fh + 0.5, fz, 2.6, 1.2, 2.6, marigoldMid, 'foliage');
    g.ellipsoid(fx, fh + 1.2, fz, 2.0, 1.0, 2.0, marigoldGold, 'foliage');
    g.ellipsoid(fx, fh + 1.6, fz, 1.1, 0.7, 1.1, marigoldCore, 'foliage');
  }

  // 4 fluffy white dandelion seedhead puffs slightly taller above the marigolds
  const dandelions = [
    [cx - 1.0, cz - 5.5, 20.5],
    [cx + 5.0, cz + 0.0, 22.0],
    [cx - 5.0, cz + 0.2, 19.0],
    [cx + 1.8, cz + 6.0, 18.5],
  ];
  for (const [dx, dz, dh] of dandelions) {
    const bx = cx + (dx - cx) * 0.48;
    const bz = cz + (dz - cz) * 0.48;
    strand(g, [[bx, 2.0, bz], [(bx + dx) * 0.5, dh * 0.6, (bz + dz) * 0.5], [dx, dh, dz]], stemGreen, 0.72, 'foliage');
    g.ellipsoid(dx, dh + 0.4, dz, 1.1, 1.0, 1.1, dandelionCore, 'timber');
    g.ellipsoid(dx, dh + 0.9, dz, 2.2, 2.0, 2.2, dandelionPuff, 'plaster');
    // Subtle feathery crown tufts
    g.set(Math.round(dx + 2.2), Math.round(dh + 1.0), Math.round(dz), dandelionPuff, 'plaster');
    g.set(Math.round(dx - 2.2), Math.round(dh + 1.0), Math.round(dz), dandelionPuff, 'plaster');
    g.set(Math.round(dx), Math.round(dh + 1.0), Math.round(dz + 2.2), dandelionPuff, 'plaster');
    g.set(Math.round(dx), Math.round(dh + 1.0), Math.round(dz - 2.2), dandelionPuff, 'plaster');
    g.set(Math.round(dx), Math.round(dh + 3.0), Math.round(dz), dandelionPuff, 'plaster');
  }

  return finish(id, g, ctx);
}

export default build;
