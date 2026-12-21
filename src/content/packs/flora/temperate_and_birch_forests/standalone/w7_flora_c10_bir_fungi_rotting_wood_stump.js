/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_fungi_rotting_wood_stump.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_fungi_rotting_wood_stump (Fungi Rotting Wood Stump).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_fungi_rotting_wood_stump';

export const spec = Object.freeze({
  id: entryId,
  name: 'Fungi Rotting Wood Stump',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'fungi_stump',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'fungi_stump', 'mushroom']),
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
        sizeM: Object.freeze([1.84, 1.94, 1.84]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.84, 1.94, 1.84]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.82,
  amplitudeM: 0.03,
  freqHz: 0.9,
  gustResponse: 0.65,
  phaseSeed: 15,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(58, 52, 58, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 2263302015 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x38281c);
  const barkMid = paint('timber', 0x5c422f);
  const barkDark = paint('timber', 0x3d2a1d);
  const rotInner = paint('endgrain', 0x2b1d14);
  const mossMid = paint('scale', 0x4e822e);
  const mossSun = paint('scale', 0x86bd46);
  const capWarm = paint('glaze', 0xd98a36);
  const capAmber = paint('glaze', 0xf0be5c);
  const capCream = paint('plaster', 0xf2e2be);
  const capRust = paint('scale', 0xa64e24);

  const cx = 29, cz = 29;
  // Grounded woodland humus mound (minY = 0)
  g.ellipsoid(cx, 1.5, cz, 21, 3.0, 20, soilDark, 'stone');
  g.ellipsoid(cx, 2.8, cz, 17, 2.0, 16, mossMid, 'moss');

  // Flared decaying roots anchoring the stump
  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + 0.35;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      pts.push([cx + Math.cos(ang) * (5 + t * 14), Math.max(1, 11 - t * 10), cz + Math.sin(ang) * (5 + t * 14)]);
    }
    strand(g, pts, barkDark, 2.2, 'bark');
  }

  // Hollowed jagged rotting stump shell (y = 2..36)
  for (let y = 2; y <= 36; y++) {
    const f = y / 36;
    const rOuter = 10.6 - f * 2.2;
    const rMax = Math.ceil(rOuter + 1);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const d = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx);
        const flute = rOuter + Math.sin(a * 6 + y * 0.1) * 1.1;
        const rimH = 29 + Math.round(Math.cos(a * 2 - 0.4) * 5.0 + Math.sin(a * 3) * 2.5);
        if (y > rimH || d > flute) continue;
        // Decayed hollow interior opening toward +Z front notch
        const frontNotch = a > 0.6 && a < 1.9 && y > 14;
        if (frontNotch && d < flute - 1.5) continue;
        if (y > 14 && d < flute - 3.2) continue;
        const isInner = d < flute - 1.4 || y >= rimH - 1;
        g.set(cx + dx, y, cz + dz, isInner ? rotInner : (y + dx) % 3 === 0 ? barkDark : barkMid, 'bark');
      }
    }
  }

  // Moss cushions draping over the broken stump crown
  g.ellipsoid(cx - 5, 31, cz - 4, 5.4, 2.4, 5.2, mossMid, 'moss');
  g.ellipsoid(cx + 5, 29, cz - 3, 4.8, 2.0, 4.6, mossSun, 'moss');

  // Tiered polypore bracket fungi shelves climbing the rotting stump sides
  const brackets = lod1 ? 6 : 12;
  for (let b = 0; b < brackets; b++) {
    const ba = (b / brackets) * Math.PI * 2 + 0.2;
    const by = 8 + (b % 5) * 4.4;
    const br = 9.5 + (b % 2) * 1.4;
    const bx = cx + Math.cos(ba) * br;
    const bz = cz + Math.sin(ba) * br;
    g.ellipsoid(bx, by, bz, 3.6, 1.0, 3.0, b % 2 === 0 ? capWarm : capRust, 'foliage');
    g.ellipsoid(bx, by + 0.6, bz, 2.8, 0.7, 2.3, capAmber, 'foliage');
  }

  // Clustered domed woodland mushrooms sprouting from root hollows & upper rim
  const shrooms = [
    [cx + 12, 3, cz + 7, 16, 5.6, 3.4],
    [cx - 12, 3, cz + 8, 13, 4.8, 3.0],
    [cx + 9, 3, cz - 11, 14, 5.0, 3.2],
    [cx - 4, 28, cz + 2, 11, 4.6, 2.8],
    [cx + 3, 27, cz - 2, 9, 3.8, 2.4],
    [cx - 13, 3, cz - 7, 11, 4.2, 2.6],
  ];
  const limit = lod1 ? 4 : shrooms.length;
  for (let i = 0; i < limit; i++) {
    const [sx, baseY, sz, h, cr, ch] = shrooms[i];
    const topY = baseY + h;
    strand(g, [[sx, baseY, sz], [sx + (rnd() - 0.5) * 2.2, baseY + h * 0.5, sz + (rnd() - 0.5) * 2.2], [sx, topY - 1, sz]], capCream, Math.max(1.0, cr * 0.22), 'foliage');
    g.ellipsoid(sx, topY - 1, sz, cr * 0.9, ch * 0.45, cr * 0.9, capCream, 'foliage');
    g.ellipsoid(sx, topY + 0.8, sz, cr, ch, cr, i % 2 === 0 ? capWarm : capRust, 'foliage');
    g.ellipsoid(sx, topY + ch * 0.5, sz, cr * 0.65, ch * 0.5, cr * 0.65, capAmber, 'foliage');
  }

  return finish(id, g, ctx);
}

export default build;
