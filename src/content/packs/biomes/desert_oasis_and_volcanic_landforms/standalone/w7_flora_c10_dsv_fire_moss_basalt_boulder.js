/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_fire_moss_basalt_boulder.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_dsv_fire_moss_basalt_boulder (Fire Moss Basalt Boulder).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_fire_moss_basalt_boulder';

export const spec = Object.freeze({
  id: entryId,
  name: 'Fire Moss Basalt Boulder',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'volcanic_boulder',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'volcanic_boulder', 'fire_moss']),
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
        sizeM: Object.freeze([2.21, 1.4, 1.94]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.21, 1.4, 1.94]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.95,
  amplitudeM: 0.01,
  freqHz: 0.75,
  gustResponse: 0.3,
  phaseSeed: 311,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(62, 44, 58, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1791234311 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const basaltDeep = paint('ashlar', 0x222226);
  const basaltMid = paint('ashlar', 0x383940);
  const basaltRidge = paint('ashlar', 0x52545e);
  const ashDust = paint('plaster', 0x767472);
  const mossCrimson = paint('scale', 0xb82e1e);
  const mossEmber = paint('scale', 0xe85a1c);
  const mossGold = paint('glaze', 0xffa630);

  const cx = 31, cz = 29;
  // Grounded volcanic scree apron (minY = 0)
  g.ellipsoid(cx, 1.5, cz, 25, 3.2, 22, basaltDeep, 'stone');

  // Clustered angular/columnar basalt rock blocks
  const columns = [
    [cx - 4, cz - 2, 13, 30, 11],
    [cx + 9, cz + 3, 10, 23, 9],
    [cx - 14, cz + 6, 9, 19, 8],
    [cx + 3, cz - 11, 8, 21, 8],
    [cx + 15, cz - 6, 7, 14, 7],
    [cx - 12, cz - 10, 7, 15, 7],
  ];
  for (let i = 0; i < columns.length; i++) {
    const [bx, bz, rx, h, rz] = columns[i];
    for (let y = 0; y <= h; y++) {
      const f = y / h;
      const taper = 1 - f * 0.24;
      const w = Math.max(2, Math.round(rx * taper));
      const d = Math.max(2, Math.round(rz * taper));
      for (let dz = -d; dz <= d; dz++) {
        for (let dx = -w; dx <= w; dx++) {
          // Hexagonal/octagonal angular basalt facets
          const norm = Math.max(Math.abs(dx) / w, Math.abs(dz) / d, (Math.abs(dx) / w + Math.abs(dz) / d) * 0.72);
          if (norm > 1.0) continue;
          const topSlope = h - Math.round((dx * 0.18 + dz * 0.12) * (i % 2 === 0 ? 1 : -1));
          if (y > topSlope) continue;
          const isEdge = norm > 0.84 || y >= topSlope - 1;
          const col = y >= topSlope ? ashDust : isEdge ? basaltRidge : y < 5 ? basaltDeep : basaltMid;
          g.set(bx + dx, y, bz + dz, col, 'stone');
        }
      }
    }
  }

  // Luminous fire-moss cushions & ember spore veins nestled along basalt shelves and fissures
  const patches = lod1 ? 10 : 20;
  for (let p = 0; p < patches; p++) {
    const colIdx = p % columns.length;
    const [bx, bz, rx, h, rz] = columns[colIdx];
    const ang = rnd() * Math.PI * 2;
    const onTop = p % 2 === 0;
    const px = bx + Math.cos(ang) * rx * (onTop ? 0.55 : 0.86);
    const pz = bz + Math.sin(ang) * rz * (onTop ? 0.55 : 0.86);
    const py = onTop ? h - 1.5 : 6 + rnd() * (h - 9);
    const pr = 2.4 + rnd() * 2.2;
    g.ellipsoid(px, py, pz, pr, 1.6, pr, p % 3 === 0 ? mossEmber : mossCrimson, 'moss');
    if (!lod1 && p % 3 === 0) {
      g.ellipsoid(px, py + 1.1, pz, pr * 0.45, 0.9, pr * 0.45, mossGold, 'emissive_rune');
    }
  }

  // Wave-22C: lush fire-moss cushions draped over basalt column crowns & ledges
  const fmCount = lod1 ? 10 : 18;
  for (let fi = 0; fi < fmCount; fi++) {
    const [bx, bz, rx, h, rz] = columns[fi % columns.length];
    const fa = rnd() * Math.PI * 2;
    const fx = bx + Math.cos(fa) * rx * 0.45;
    const fz = bz + Math.sin(fa) * rz * 0.45;
    const fy = h - 0.8;
    g.ellipsoid(fx, fy, fz, 3.2 + rnd() * 2.2, 1.8, 3.0 + rnd() * 2.0, fi % 2 === 0 ? mossEmber : mossCrimson, 'moss_tuft');
  }
  return finish(id, g, ctx);
}

export default build;
