/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w7_flora_c10_frm_golden_wheat_plot.js
 * Wave-11A QA rebuild: c10_frm_golden_wheat_plot (Golden Wheat Plot).
 * Dense patch of slender curving golden wheat stalks with fine tapered barbed grain ears
 * at VS=0.032m (~1.05m stalk height above soil bed), grounded tilled loam bed strictly
 * at minY=0 (zero negative minY, zero flat circular disk, zero mushroom-lamp blobs).
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_golden_wheat_plot';

export const spec = Object.freeze({
  id: entryId,
  name: 'Golden Wheat Plot',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'crop_ridge',
  voxelSizeMeters: 0.032,
  tags: Object.freeze(['flora', 'opt1', 'crop_ridge', 'farm']),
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
        sizeM: Object.freeze([2.18, 1.18, 1.79]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.18, 1.18, 1.79]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.65,
  amplitudeM: 0.075,
  freqHz: 0.9,
  gustResponse: 0.95,
  phaseSeed: 937,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.032;
  const g = grid(70, 42, 58, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1336417937 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3f2e20);
  const soilMid = paint('ashlar', 0x57402c);
  const soilDry = paint('ashlar', 0x6e5338);
  const strawBase = paint('scale', 0xb88f38);
  const stalkGold = paint('scale', 0xd6a93a);
  const earBright = paint('scale', 0xf6cf55);
  const earDeep = paint('scale', 0xc98f22);
  const awnTip = paint('scale', 0xfae694);
  const leafGreenGold = paint('scale', 0x998e3a);
  const rootDark = paint('timber', 0x6e5226);

  // Low organic tilled loam bed flush at minY = 0 (3 sculpted soil furrows, tapered edges, no solid bloated block)
  const rowsZ = [13, 29, 45];
  for (let x = 4; x <= 65; x++) {
    const edgeX = Math.min(x - 4, 65 - x);
    const xTaper = Math.min(1, edgeX / 4.5);
    for (let z = 4; z <= 53; z++) {
      const edgeZ = Math.min(z - 4, 53 - z);
      const zTaper = Math.min(1, edgeZ / 4.5);
      const border = xTaper * zTaper;
      if (border <= 0.12) continue;
      // Furrow ridge height modulation along Z
      let ridge = 0;
      for (const rz of rowsZ) {
        const d = Math.abs(z - rz);
        if (d < 6.5) ridge = Math.max(ridge, 1 - d / 6.5);
      }
      const jitter = (rnd() - 0.5) * 0.45;
      const topY = Math.max(0, Math.round((0.8 + ridge * 2.1 + jitter) * border));
      // Keep base hollow inside thick ridges only at y=topY (plus ground lip y=0)
      g.set(x, 0, z, ridge > 0.35 ? soilMid : soilDark, 'soil');
      for (let y = 1; y <= topY; y++) {
        const col = y === topY ? (ridge > 0.55 ? soilDry : soilMid) : soilDark;
        // Thin outer shell: skip strictly interior buried voxels on deep ridges
        if (y < topY && edgeX > 5 && edgeZ > 5 && ridge < 0.7) continue;
        g.set(x, y, z, col, 'soil');
      }
    }
  }

  // Wind drift direction so the whole wheat patch reads alive and cohesive
  const windX = 0.78;
  const windZ = 0.25;

  // Dense multi-stalk wheat tufts along all 3 tilled rows
  const tuftsPerRow = lod1 ? 9 : 13;
  for (let r = 0; r < rowsZ.length; r++) {
    const rz = rowsZ[r];
    for (let t = 0; t < tuftsPerRow; t++) {
      const baseX = 9 + (t / (tuftsPerRow - 1)) * 51 + (rnd() - 0.5) * 2.2;
      const baseZ = rz + (rnd() - 0.5) * 3.8;
      const baseY = 2;
      const stalks = lod1 ? 2 : 4;

      for (let s = 0; s < stalks; s++) {
        const sx = baseX + (rnd() - 0.5) * 2.4;
        const sz = baseZ + (rnd() - 0.5) * 2.4;
        const h = 22 + rnd() * 11; // ~0.70 - 1.05m above soil bed
        const lean = 2.8 + rnd() * 3.8;
        const mx = sx + windX * lean * 0.45 + (rnd() - 0.5) * 1.6;
        const mz = sz + windZ * lean * 0.45 + (rnd() - 0.5) * 1.6;
        const tx = sx + windX * lean + (rnd() - 0.5) * 2.0;
        const tz = sz + windZ * lean + (rnd() - 0.5) * 2.0;

        // Grounded slender stalk anchored directly into soil furrow
        g.set(Math.round(sx), 1, Math.round(sz), rootDark, 'bark');
        strand(
          g,
          [[sx, baseY - 0.5, sz], [mx, baseY + h * 0.52, mz], [tx, baseY + h, tz]],
          s % 2 === 0 ? stalkGold : strawBase,
          0.56,
          'foliage',
        );

        // Two narrow drooping blade leaves midway up each stalk
        if (!lod1 && s < 2) {
          const la = rnd() * Math.PI * 2;
          const ly = baseY + 6 + rnd() * 9;
          const lmx = sx + (mx - sx) * (ly / (baseY + h));
          const lmz = sz + (mz - sz) * (ly / (baseY + h));
          strand(
            g,
            [
              [lmx, ly, lmz],
              [lmx + Math.cos(la) * 2.4, ly + 2.2, lmz + Math.sin(la) * 2.4],
              [lmx + Math.cos(la) * 4.2, ly + 0.6, lmz + Math.sin(la) * 4.2],
            ],
            leafGreenGold,
            0.48,
            'foliage',
          );
        }

        // Elongated tapered barbed wheat grain ear (drooping slightly with grain weight)
        const ex1 = tx + windX * 2.4 + (rnd() - 0.5) * 0.9;
        const ey1 = baseY + h + 2.6;
        const ez1 = tz + windZ * 2.4 + (rnd() - 0.5) * 0.9;
        const ex2 = ex1 + windX * 2.1;
        const ey2 = ey1 + 0.8;
        const ez2 = ez1 + windZ * 2.1;

        strand(g, [[tx, baseY + h - 0.4, tz], [ex1, ey1, ez1]], earDeep, 0.92, 'crop_grain');
        strand(g, [[ex1, ey1, ez1], [ex2, ey2, ez2]], earBright, 0.62, 'crop_grain');
        // Fine slender awn whisker tip (welded via strand to avoid isolated 1-voxel tips)
        const ax = Math.min(69, Math.max(0, Math.round(ex2 + windX * 1.4)));
        const ay = Math.min(41, Math.max(0, Math.round(ey2 + 1.0)));
        const az = Math.min(57, Math.max(0, Math.round(ez2 + windZ * 1.4)));
        strand(g, [[ex2, ey2, ez2], [ax, ay, az]], awnTip, 0.5, 'crop_grain');
      }
    }
  }

  return finish(id, g, ctx);
}

export default build;
