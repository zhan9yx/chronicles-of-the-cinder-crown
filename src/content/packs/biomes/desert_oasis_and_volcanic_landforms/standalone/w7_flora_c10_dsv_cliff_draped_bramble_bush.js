/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_cliff_draped_bramble_bush.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_dsv_cliff_draped_bramble_bush (Cliff Draped Bramble Bush).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_cliff_draped_bramble_bush';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cliff Draped Bramble Bush',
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
        sizeM: Object.freeze([1.98, 1.67, 2.02]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.98, 1.67, 2.02]),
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
  phaseSeed: 778,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(60, 52, 56, VS);
  
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3731277778 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkDark = paint('timber', 0x4a3626);
  const leafSun = paint('scale', 0xa8d65c);
  const leafMid = paint('scale', 0x6fa63c);
  const leafCore = paint('scale', 0x457828);
  const leafShade = paint('scale', 0x274d18);
  const acc0 = paint('glaze', 0xebe078);
  const soilDark = paint('ashlar', 0x3d2c1e);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  const cx = 30, cz = 28;
  // Wave-22C: organic irregular soil & root mound grounded strictly at y=0 (zero flat coaster disc!)
  for (let m = 0; m < 7; m++) {
    const ma = (m / 7) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
    const md = m === 0 ? 0 : 4 + rnd() * 5.5;
    const rx = 5.5 + rnd() * 4.0;
    const rz = 5.0 + rnd() * 3.8;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    g.ellipsoid(mx, 0.8, mz, rx, 1.5 + rnd() * 0.8, rz, soilDark, 'soil_loam');
    if (m > 0) {
      strand(g, [[cx, 1.2, cz], [mx * 0.5 + cx * 0.5, 1.8, mz * 0.5 + cz * 0.5], [mx + Math.cos(ma) * 2.5, 0.5, mz + Math.sin(ma) * 2.5]], barkDark, 1.1, 'bark_rough');
    }
  }
  // Multi-stem branching woody skeleton anchored into soil mound
  const stemCount = lod1 ? 6 : 9;
  const tips = [];
  for (let s = 0; s < stemCount; s++) {
    const a = (s / stemCount) * Math.PI * 2 + (rnd() - 0.5) * 0.38;
    const midR = 5.5 + rnd() * 4.5;
    const tipR = 10 + rnd() * 7.5;
    const midY = 8 + rnd() * 6;
    const tipY = 16 + rnd() * 14;
    const midPt = [cx + Math.cos(a) * midR, midY, cz + Math.sin(a) * midR];
    const tipPt = [cx + Math.cos(a) * tipR, tipY, cz + Math.sin(a) * tipR];
    strand(g, [[cx, 1, cz], midPt, tipPt], barkDark, 1.35, 'bark_rough');
    tips.push(midPt, tipPt);
  }
  // Layered asymmetrical volumetric leaf sub-clusters (zero smooth lollipop spheres!)
  const spraysPerTip = lod1 ? 3 : 5;
  for (let ti = 0; ti < tips.length; ti++) {
    const [tx, ty, tz] = tips[ti];
    for (let k = 0; k < spraysPerTip; k++) {
      const ka = rnd() * Math.PI * 2;
      const kd = k === 0 ? 0 : 2.2 + rnd() * 3.8;
      const px = tx + Math.cos(ka) * kd;
      const py = ty + (rnd() - 0.42) * 4.2;
      const pz = tz + Math.sin(ka) * kd;
      const rx = 2.8 + rnd() * 2.4;
      const ry = 1.9 + rnd() * 1.6;
      const rz = 2.6 + rnd() * 2.3;
      const dist = Math.hypot(px - cx, pz - cz);
      g.ellipsoid(px, py, pz, rx, ry, rz, pickLeaf((py - 6) / 26, dist / 18), 'foliage_leaf');
      if (k % 2 === 0 && py > 13) {
        g.ellipsoid(px + (rnd() - 0.5) * 1.8, py + ry * 0.65, pz + (rnd() - 0.5) * 1.8, 1.5 + rnd() * 0.8, 1.2, 1.5 + rnd() * 0.8, (ti + k) % 3 === 0 ? acc0 : leafSun, 'petal_blossom');
      }
    }
  }
  return finish(id, g, ctx);
}

export default build;
