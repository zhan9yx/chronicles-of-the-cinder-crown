/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_amber_barberry_thicket.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_amber_barberry_thicket (Amber Barberry Thicket).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_amber_barberry_thicket';

export const spec = Object.freeze({
  id: entryId,
  name: 'Amber Barberry Thicket',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'shrub_hedge',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'shrub_hedge']),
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
        sizeM: Object.freeze([2.16, 1.67, 1.84]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.16, 1.67, 1.84]),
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
  phaseSeed: 490,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(60, 52, 56, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3457621490 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // Cohesive autumn amber-barberry palette (zero stark yellow-over-orange frosting)
  const barkDark = paint('timber', 0x4b3b2c);
  const barkMid = paint('timber', 0x5f4a37);
  const leafSun = paint('thatch', 0xd6a64c);
  const leafMid = paint('thatch', 0xb67b30);
  const leafCore = paint('thatch', 0x8d5222);
  const leafShade = paint('thatch', 0x5b361a);
  const leafOlive = paint('thatch', 0x6f7339);
  const berryRed = paint('glaze', 0xa62f24);
  const berryDeep = paint('glaze', 0x762018);
  const soilDark = paint('ashlar', 0x463424);
  const litterAmber = paint('thatch', 0x9b6428);
  const litterRusset = paint('thatch', 0x784620);

  const pickLeaf = (yNorm, dNorm, jitter) => {
    const score = yNorm * 0.58 + dNorm * 0.24 + (jitter - 0.5) * 0.36;
    if (score > 0.66) return leafSun;
    if (score > 0.44) return leafMid;
    if (score > 0.24) return jitter > 0.72 ? leafOlive : leafCore;
    return leafShade;
  };

  const cx = 30, cz = 28;

  // 1. Compact irregular root crown with tapered spreading roots & sparse leaf litter (zero flat cookie disc)
  g.ellipsoid(cx, 1.0, cz, 2.8, 1.6, 2.7, barkDark, 'bark_rough');
  const rootCount = lod1 ? 5 : 7;
  for (let r = 0; r < rootCount; r++) {
    const ra = (r / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.42;
    const midDist = 3.2 + rnd() * 2.2;
    const endDist = 6.2 + rnd() * 4.2;
    const rxMid = cx + Math.cos(ra) * midDist;
    const rzMid = cz + Math.sin(ra) * midDist;
    const rxEnd = cx + Math.cos(ra) * endDist;
    const rzEnd = cz + Math.sin(ra) * endDist;
    // Tapered root buttress segment from crown down to ground flush at y = 0
    strand(g, [[cx, 2.1, cz], [rxMid, 1.25, rzMid]], barkDark, 1.05, 'bark_rough');
    strand(g, [[rxMid, 1.1, rzMid], [rxEnd, 0.35, rzEnd]], barkMid, 0.72, 'bark_rough');
    // Small soil pocket strictly at the root heel
    g.ellipsoid(rxMid, 0.45, rzMid, 1.5 + rnd() * 0.9, 0.75, 1.4 + rnd() * 0.9, soilDark, 'soil_loam');
    // Sparse fallen amber/russet leaf litter patches grounded at y = 0
    const litCount = lod1 ? 1 : 2;
    for (let li = 0; li < litCount; li++) {
      const la = ra + (rnd() - 0.5) * 0.65;
      const ld = midDist + 1.4 + rnd() * 3.8;
      const lx = Math.round(cx + Math.cos(la) * ld);
      const lz = Math.round(cz + Math.sin(la) * ld);
      g.ellipsoid(lx, 0.2, lz, 1.2 + rnd() * 0.9, 0.45, 1.1 + rnd() * 0.8, li % 2 === 0 ? litterAmber : litterRusset, 'foliage_leaf');
    }
  }

  // 2. Multi-stem arching woody skeleton with secondary twigs (barberry thicket silhouette)
  const stemCount = lod1 ? 7 : 11;
  const tips = [];
  for (let s = 0; s < stemCount; s++) {
    const a = (s / stemCount) * Math.PI * 2 + (rnd() - 0.5) * 0.36;
    const isOuterArch = s % 3 === 0;
    const midR = (isOuterArch ? 6.0 : 4.2) + rnd() * 3.6;
    const tipR = (isOuterArch ? 13.5 : 9.0) + rnd() * 6.5;
    const midY = (isOuterArch ? 6.5 : 9.0) + rnd() * 5.0;
    const tipY = (isOuterArch ? 11.5 : 17.5) + rnd() * 11.0;
    const midPt = [cx + Math.cos(a) * midR, midY, cz + Math.sin(a) * midR];
    const tipPt = [cx + Math.cos(a) * tipR, tipY, cz + Math.sin(a) * tipR];
    strand(g, [[cx, 1.5, cz], midPt], barkDark, 1.1, 'bark_rough');
    strand(g, [midPt, tipPt], barkMid, 0.72, 'bark_rough');
    tips.push({ pt: midPt, tier: 'mid', a }, { pt: tipPt, tier: 'tip', a });

    // Fine lateral twig forks to break up vertical poles
    if (!lod1 || s % 2 === 0) {
      const side = s % 2 === 0 ? 1 : -1;
      const fa = a + side * (0.48 + rnd() * 0.38);
      const fr = 4.2 + rnd() * 3.8;
      const forkPt = [midPt[0] + Math.cos(fa) * fr, midPt[1] + 3.0 + rnd() * 4.5, midPt[2] + Math.sin(fa) * fr];
      strand(g, [midPt, forkPt], barkMid, 0.62, 'bark_rough');
      tips.push({ pt: forkPt, tier: 'twig', a: fa });
    }
  }

  // 3. Finer irregular volumetric foliage sprays with airy gaps & delicate crimson barberry berries
  for (let ti = 0; ti < tips.length; ti++) {
    const { pt: [tx, ty, tz], tier, a } = tips[ti];
    const sprays = lod1 ? (tier === 'tip' ? 3 : 2) : (tier === 'tip' ? 5 : 4);
    for (let k = 0; k < sprays; k++) {
      const ka = a + (rnd() - 0.5) * 2.4;
      const kd = k === 0 ? 0 : 1.6 + rnd() * 3.1;
      const px = tx + Math.cos(ka) * kd;
      const py = ty + (rnd() - 0.48) * 3.6;
      const pz = tz + Math.sin(ka) * kd;
      const rx = 1.65 + rnd() * 1.45;
      const ry = 1.05 + rnd() * 1.05;
      const rz = 1.55 + rnd() * 1.4;
      const dist = Math.hypot(px - cx, pz - cz);
      const j = rnd();
      g.ellipsoid(px, py, pz, rx, ry, rz, pickLeaf((py - 4) / 26, dist / 18, j), 'foliage_leaf');

      // Delicate crimson barberry berry accents tucked at outer twig edges (zero flat green pads)
      if (k % 2 === 0 && py > 8 && dist > 6.5 && rnd() > 0.35) {
        const bx = Math.round(px + Math.cos(ka) * (rx * 0.72));
        const by = Math.round(py + (rnd() - 0.35) * ry * 0.7);
        const bz = Math.round(pz + Math.sin(ka) * (rz * 0.72));
        const bCol = rnd() > 0.35 ? berryRed : berryDeep;
        g.set(bx, by, bz, bCol, 'petal_blossom');
        if (!lod1 && rnd() > 0.45) {
          g.set(bx + (rnd() > 0.5 ? 1 : -1), by, bz, berryDeep, 'petal_blossom');
        }
      }
    }
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  return finish(id, g, ctx);
}

export default build;
