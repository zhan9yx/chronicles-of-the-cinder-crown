/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_red_earth_white_thorn.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_dsv_red_earth_white_thorn (Red Earth White Thorn).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_red_earth_white_thorn';

export const spec = Object.freeze({
  id: entryId,
  name: 'Red Earth White Thorn',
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
        sizeM: Object.freeze([1.94, 1.8, 1.98]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.94, 1.8, 1.98]),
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
  phaseSeed: 506,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(60, 52, 56, VS);
  
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3815569506 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkDark = paint('timber', 0x6f5a48);
  const barkPale = paint('timber', 0x9c8b78);
  const thornWhite = paint('plaster', 0xf0ece0);
  const leafSun = paint('scale', 0xa6c46e);
  const leafMid = paint('scale', 0x729648);
  const leafCore = paint('scale', 0x4b6e2f);
  const leafShade = paint('scale', 0x2f491e);
  const blossomCream = paint('glaze', 0xf4eee0);
  const blossomWarm = paint('glaze', 0xe8dfc8);
  const blossomGold = paint('glaze', 0xe5be5c);
  const redEarthDeep = paint('ashlar', 0x7c3e2a);
  const redEarthMid = paint('ashlar', 0x9c5137);
  const redEarthLight = paint('ashlar', 0xb86d4d);
  const gravelPale = paint('ashlar', 0xc49576);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.68 && dNorm > 0.30 ? leafSun : yNorm > 0.40 ? leafMid : yNorm > 0.14 ? leafCore : leafShade;
  const pickEarth = (h) => h > 0.72 ? redEarthLight : h > 0.38 ? redEarthMid : redEarthDeep;

  const cx = 30, cz = 28;
  // Irregular red-earth gravel & sandstone scree grounding strictly at y=0 (no flat cookie disc)
  const moundCount = lod1 ? 5 : 9;
  for (let m = 0; m < moundCount; m++) {
    const ma = (m / moundCount) * Math.PI * 2 + (rnd() - 0.5) * 0.65;
    const md = m === 0 ? 0 : 2.5 + rnd() * 6.5;
    const rx = m === 0 ? 4.2 : 2.0 + rnd() * 3.0;
    const ry = m === 0 ? 1.8 : 0.9 + rnd() * 1.1;
    const rz = m === 0 ? 3.8 : 1.9 + rnd() * 2.8;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    g.ellipsoid(mx, Math.max(0.4, ry * 0.45), mz, rx, ry, rz, pickEarth(rnd()), 'soil_loam');
    if (m > 0) {
      // Splayed pale-bark desert root gripping into the red-earth gravel
      const rMid = [cx + Math.cos(ma) * (md * 0.55), 1.4 + rnd() * 0.7, cz + Math.sin(ma) * (md * 0.55)];
      const rTip = [mx + Math.cos(ma) * (1.2 + rnd() * 1.8), 0.25, mz + Math.sin(ma) * (1.2 + rnd() * 1.8)];
      strand(g, [[cx, 2.2, cz], rMid, rTip], m % 2 === 0 ? barkDark : barkPale, 0.95, 'bark_rough');
      // Small angular red-earth gravel stones along root tips
      if (!lod1) {
        const px = mx + Math.cos(ma + 0.5) * (1.8 + rnd() * 1.8);
        const pz = mz + Math.sin(ma + 0.5) * (1.8 + rnd() * 1.8);
        g.ellipsoid(px, 0.35, pz, 1.0 + rnd() * 0.7, 0.55 + rnd() * 0.35, 0.9 + rnd() * 0.7, rnd() > 0.45 ? gravelPale : redEarthLight, 'stone_gravel');
      }
    }
  }
  // Ensure solid root collar anchor at y=0
  g.ellipsoid(cx, 0.8, cz, 3.6, 1.2, 3.4, redEarthDeep, 'soil_loam');

  // Multi-stem gnarled woody desert-thorn skeleton with secondary forks
  const stemCount = lod1 ? 6 : 8;
  const tips = [];
  const thornAnchors = [];
  for (let s = 0; s < stemCount; s++) {
    const a = (s / stemCount) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
    const midR = 4.5 + rnd() * 5.0;
    const tipR = 9.0 + rnd() * 8.5;
    const midY = 7.5 + rnd() * 6.5;
    const tipY = 15.0 + rnd() * 15.5;
    const midPt = [cx + Math.cos(a) * midR, midY, cz + Math.sin(a) * midR];
    const tipPt = [cx + Math.cos(a) * tipR, tipY, cz + Math.sin(a) * tipR];
    const stemMat = s % 3 === 0 ? barkPale : barkDark;
    strand(g, [[cx, 1.0, cz], midPt, tipPt], stemMat, 1.15, 'bark_rough');
    tips.push(midPt, tipPt);
    thornAnchors.push([midPt, a], [tipPt, a]);

    // Secondary forked twig for organic open silhouette
    if (!lod1 || s % 2 === 0) {
      const fa = a + (s % 2 === 0 ? 0.52 : -0.52) + (rnd() - 0.5) * 0.25;
      const forkR = midR + 3.8 + rnd() * 4.5;
      const forkY = midY + 4.5 + rnd() * 6.5;
      const forkPt = [cx + Math.cos(fa) * forkR, forkY, cz + Math.sin(fa) * forkR];
      strand(g, [midPt, forkPt], barkPale, 0.72, 'bark_rough');
      tips.push(forkPt);
      thornAnchors.push([forkPt, fa]);
    }
  }

  // Fine pale-white thorns anchored directly along exposed woody forks (zero floating voxels)
  for (let i = 0; i < thornAnchors.length; i++) {
    const [[ax, ay, az], ang] = thornAnchors[i];
    const thornCount = lod1 ? 1 : 2;
    for (let t = 0; t < thornCount; t++) {
      const ta = ang + (t === 0 ? 1.15 : -1.15) + (rnd() - 0.5) * 0.35;
      const len = 1.6 + rnd() * 1.1;
      const tx = ax + Math.cos(ta) * len;
      const ty = ay + 0.55 + rnd() * 0.9;
      const tz = az + Math.sin(ta) * len;
      strand(g, [[ax, ay, az], [tx, ty, tz]], thornWhite, 0.45, 'plaster_thorn');
    }
  }

  // Broken-up, feathery asymmetrical foliage sub-clusters with open sky gaps (no blocky flat-topped pads)
  const spraysPerTip = lod1 ? 3 : 6;
  for (let ti = 0; ti < tips.length; ti++) {
    const [tx, ty, tz] = tips[ti];
    for (let k = 0; k < spraysPerTip; k++) {
      const ka = (k / spraysPerTip) * Math.PI * 2 + (rnd() - 0.5) * 0.85;
      const kd = k === 0 ? 0 : 1.8 + rnd() * 3.8;
      const px = tx + Math.cos(ka) * kd;
      const py = ty + (rnd() - 0.45) * 4.8;
      const pz = tz + Math.sin(ka) * kd;
      const rx = 1.8 + rnd() * 1.9;
      const ry = 1.3 + rnd() * 1.5;
      const rz = 1.7 + rnd() * 1.9;
      const dist = Math.hypot(px - cx, pz - cz);
      const yNorm = (py - 6) / 26;
      const dNorm = dist / 18;
      g.ellipsoid(px, py, pz, rx, ry, rz, pickLeaf(yNorm, dNorm), 'foliage_leaf');
      // Small offset wispy crown tuft to break flat horizontal tops
      if (!lod1 && k % 2 === 0) {
        const txOff = px + (rnd() - 0.5) * 2.2;
        const tyOff = py + ry * 0.65 + rnd() * 1.0;
        const tzOff = pz + (rnd() - 0.5) * 2.2;
        g.ellipsoid(txOff, tyOff, tzOff, 1.0 + rnd() * 0.8, 0.9 + rnd() * 0.7, 1.0 + rnd() * 0.8, pickLeaf(yNorm + 0.15, dNorm), 'foliage_leaf');
      }
      // Pale white/cream desert acacia blossom clusters with warm gold stamen dots
      if ((ti + k) % 3 === 0 && py > 11.5) {
        const bx = px + (rnd() - 0.5) * 1.6;
        const by = py + ry * 0.58;
        const bz = pz + (rnd() - 0.5) * 1.6;
        const bCol = (ti + k) % 6 === 0 ? blossomGold : (k % 2 === 0 ? blossomCream : blossomWarm);
        g.ellipsoid(bx, by, bz, 1.1 + rnd() * 0.55, 0.9 + rnd() * 0.45, 1.1 + rnd() * 0.55, bCol, 'petal_blossom');
        if (!lod1 && k % 2 === 0) {
          g.set(Math.round(bx), Math.round(by + 0.9), Math.round(bz), blossomCream, 'petal_blossom');
        }
      }
    }
  }
  return finish(id, g, ctx);
}

export default build;
