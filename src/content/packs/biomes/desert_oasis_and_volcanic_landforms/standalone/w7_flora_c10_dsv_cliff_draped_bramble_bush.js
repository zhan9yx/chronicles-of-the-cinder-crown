/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_cliff_draped_bramble_bush.js
 * Wave-25B Mode 1 Rebuild (HARD_REJECT_REBUILD -> draped thorny bramble bush on contoured sandstone ledge).
 * Removes shear vertical back wall and pancake discs; builds an irregular stepped desert sandstone outcrop
 * with gnarly cascading thorny bramble canes, dusty olive-sage leaf sprays, and tiny dry rosehips/berries at minY = 0.
 * Zero three imports, canonical semantic materials, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_cliff_draped_bramble_bush';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cliff Draped Bramble Bush',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'cliff_bramble_shrub',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'shrub_hedge', 'desert_cliff']),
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
        sizeM: Object.freeze([2.16, 1.53, 1.98]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.16, 1.53, 1.98]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.78,
  amplitudeM: 0.035,
  freqHz: 0.85,
  gustResponse: 0.65,
  phaseSeed: 778,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(56, 40, 52, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3731277778 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const sandBase = paint('ashlar', 0x996d49);
  const rockDark = paint('ashlar', 0x6e4a34);
  const rockMid = paint('ashlar', 0x9c6e4b);
  const rockLight = paint('ashlar', 0xc29368);
  const barkDark = paint('timber', 0x4a3325);
  const barkDry = paint('timber', 0x6b4c35);
  const leafShade = paint('scale', 0x354d2b);
  const leafMid = paint('scale', 0x56733b);
  const leafSun = paint('scale', 0x7b964c);
  const berry = paint('glaze', 0xb83c32);

  const cx = 28;
  const cz = 26;

  // Contoured stepped sandstone outcrop grounded strictly at y = 0 (natural sloped strata, zero shear wall!)
  g.ellipsoid(cx, 3.0, cz - 2.0, 17.0, 5.2, 13.5, rockDark, 'stone');
  g.ellipsoid(cx - 5.0, 8.0, cz - 5.0, 12.0, 7.5, 9.5, rockMid, 'stone');
  g.ellipsoid(cx + 6.0, 6.5, cz - 4.0, 11.5, 6.0, 9.0, rockMid, 'stone');
  g.ellipsoid(cx - 1.5, 13.0, cz - 6.5, 9.5, 6.2, 7.5, rockLight, 'stone');
  g.ellipsoid(cx + 3.5, 10.5, cz - 6.0, 7.5, 4.5, 6.2, rockLight, 'stone');
  // Sandy talus drift skirting the rock base
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI + 0.15;
    g.ellipsoid(cx + Math.cos(a) * 14.0, 1.4, cz + 2.0 + Math.sin(a) * 10.0, 6.5, 2.2, 5.0, sandBase, 'sand');
  }
  // Ensure rock shelf roots firmly to y = 0
  for (let x = cx - 14; x <= cx + 14; x += 2) {
    for (let z = cz - 12; z <= cz + 6; z += 2) {
      if (Math.hypot((x - cx) / 14, (z - (cz - 3)) / 10) <= 1.0) {
        g.box(x - 1, 0, z - 1, x + 1, 2, z + 1, rockDark, 'stone');
      }
    }
  }

  // Gnarled woody bramble canes rooted on top shelf and draping forward over the sandstone ledges
  const canes = [
    [[cx - 3, 16, cz - 6], [cx - 8, 22, cz - 2], [cx - 13, 14, cz + 5], [cx - 15, 6, cz + 10]],
    [[cx + 1, 17, cz - 6], [cx + 5, 24, cz - 2], [cx + 9, 16, cz + 5], [cx + 12, 8, cz + 9]],
    [[cx - 1, 18, cz - 7], [cx - 1, 23, cz], [cx + 1, 13, cz + 8], [cx + 2, 4, cz + 13]],
    [[cx - 6, 14, cz - 4], [cx - 12, 19, cz - 1], [cx - 17, 11, cz + 3]],
    [[cx + 5, 13, cz - 4], [cx + 11, 18, cz - 1], [cx + 16, 10, cz + 4]],
    [[cx - 2, 17, cz - 8], [cx + 2, 23, cz - 11], [cx + 6, 15, cz - 14]],
    [[cx - 5, 15, cz - 8], [cx - 9, 20, cz - 10], [cx - 12, 12, cz - 12]],
  ];

  const tips = [];
  for (let i = 0; i < canes.length; i += 1) {
    const pts = canes[i];
    strand(g, pts, i % 2 === 0 ? barkDark : barkDry, 1.15, 'timber');
    for (let k = 1; k < pts.length; k += 1) {
      tips.push(pts[k]);
    }
  }

  // Asymmetric dusty-olive bramble foliage clusters clinging along draping canes
  const sprays = lod1 ? 2 : 4;
  for (let ti = 0; ti < tips.length; ti += 1) {
    const [tx, ty, tz] = tips[ti];
    for (let s = 0; s < sprays; s += 1) {
      const ox = (rnd() - 0.5) * 4.4;
      const oy = (rnd() - 0.4) * 3.0;
      const oz = (rnd() - 0.5) * 4.4;
      const py = Math.max(3, ty + oy);
      const col = py > 18 ? leafSun : (py > 11 ? leafMid : leafShade);
      g.ellipsoid(tx + ox, py, tz + oz, 2.5 + rnd() * 1.4, 1.8 + rnd() * 1.0, 2.3 + rnd() * 1.3, col, 'foliage');
      if (s === 0 && ti % 2 === 0) {
        g.set(Math.round(tx + ox + 1), Math.round(py + 1.5), Math.round(tz + oz + 1), berry, 'glaze');
      }
    }
  }

  return finish(id, g, ctx);
}

export default build;
