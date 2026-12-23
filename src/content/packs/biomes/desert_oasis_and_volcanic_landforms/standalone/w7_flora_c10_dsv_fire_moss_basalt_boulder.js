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
  // Grounded irregular volcanic scree apron (minY = 0)
  for (let y = 0; y <= 3; y++) {
    for (let z = 2; z < 56; z++) {
      for (let x = 2; x < 60; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const rimWarp = 1.0 + 0.14 * Math.sin(ang * 3 + 0.4) + 0.09 * Math.cos(ang * 5 - 1.1) + 0.05 * Math.sin(ang * 7 + 2.0);
        const rx = (24.5 - y * 2.2) * rimWarp;
        const rz = (21.5 - y * 1.9) * rimWarp;
        const dist = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (dist <= 1.0) {
          const isRim = dist > 0.78;
          const col = y === 0 ? basaltDeep : (isRim && ((x + z * 3) & 3) === 0 ? basaltMid : (y >= 2 ? basaltMid : basaltDeep));
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // Clustered angular/columnar basalt rock blocks with asymmetric fractured/beveled crowns & ember fissures
  const columns = [
    [cx - 4, cz - 2, 13, 32, 11, 0.28, 0.16, 0.5],
    [cx + 9, cz + 3, 10, 24, 9, -0.22, 0.20, 1.7],
    [cx - 14, cz + 6, 9, 20, 8, 0.18, -0.26, 2.9],
    [cx + 3, cz - 11, 8, 22, 8, -0.30, -0.14, 4.1],
    [cx + 15, cz - 6, 7, 15, 7, 0.25, 0.18, 5.2],
    [cx - 12, cz - 10, 7, 16, 7, -0.18, 0.28, 6.0],
  ];
  const fissureColor = paint('ashlar', 0x1a1719);
  for (let i = 0; i < columns.length; i++) {
    const [bx, bz, rx, h, rz, slopeX, slopeZ, phase] = columns[i];
    const cosA = Math.cos(phase * 0.35);
    const sinA = Math.sin(phase * 0.35);
    for (let y = 0; y <= h + 2; y++) {
      const f = Math.min(1, y / h);
      const taper = 1 - f * 0.22;
      const w = Math.max(2, Math.round(rx * taper));
      const d = Math.max(2, Math.round(rz * taper));
      for (let dz = -d; dz <= d; dz++) {
        for (let dx = -w; dx <= w; dx++) {
          const rdx = dx * cosA - dz * sinA;
          const rdz = dx * sinA + dz * cosA;
          const nx = Math.abs(rdx) / w;
          const nz = Math.abs(rdz) / d;
          // Hexagonal/angular basalt facets with slight natural fluting
          const norm = Math.max(nx, nz, (nx + nz) * 0.72);
          if (norm > 1.0) continue;

          // Asymmetric fracture planes + chipped rim bevel
          const ang = Math.atan2(dz, dx);
          const chipStep = Math.round(
            Math.sin(ang * 2 + phase) * 1.6 +
            Math.cos(ang * 3 - phase * 1.3) * 1.1 +
            (Math.sin(dx * 0.55 + dz * 0.42 + phase) * 0.9)
          );
          const rimBevel = norm > 0.72 ? Math.round((norm - 0.72) * 11.5) : 0;
          const shelfCut = (rdx * Math.cos(phase) + rdz * Math.sin(phase) > w * 0.25) ? 2 : 0;
          const topY = h - Math.round(dx * slopeX + dz * slopeZ) + chipStep - rimBevel - shelfCut;
          if (y > topY) continue;

          // Subtle vertical fissure line / ember grain along column joints
          const seam = Math.abs(rdx * 0.65 - rdz * 0.75 + Math.sin(y * 0.28 + phase) * 1.1);
          const isCrack = seam < 0.75 && y >= 4 && y <= topY - 1 && norm > 0.78;
          const isTop = y === topY;
          const isCrownRim = y >= topY - 1 && norm > 0.74;
          const isEdge = norm > 0.86;
          const grain = Math.sin(dx * 1.7 + y * 2.3 + dz * 1.3 + phase);

          let col = basaltMid;
          let mat = 'stone';
          if (isCrack) {
            if (!lod1 && y < h * 0.68 && grain > 0.52) {
              col = mossEmber;
              mat = 'emissive_rune';
            } else if (!lod1 && y < h * 0.55 && grain > 0.15) {
              col = mossCrimson;
              mat = 'moss';
            } else {
              col = fissureColor;
            }
          } else if (isTop) {
            col = (grain > 0.35 && norm < 0.68) ? ashDust : (grain < -0.45 ? basaltDeep : basaltRidge);
          } else if (isCrownRim || isEdge) {
            col = grain > 0.25 ? basaltRidge : basaltMid;
          } else if (y < 5) {
            col = basaltDeep;
          } else if (grain < -0.58) {
            col = basaltDeep;
          } else if (grain > 0.70) {
            col = basaltRidge;
          }
          g.set(bx + dx, y, bz + dz, col, mat);
        }
      }
    }
  }

  // Subtle fire-moss cushions & ember spore veins nestled along fractured shelves and fissures
  const patches = lod1 ? 10 : 18;
  for (let p = 0; p < patches; p++) {
    const colIdx = p % columns.length;
    const [bx, bz, rx, h, rz, slopeX, slopeZ, phase] = columns[colIdx];
    const ang = rnd() * Math.PI * 2;
    const onTop = p % 2 === 0;
    const distScale = onTop ? (0.32 + rnd() * 0.34) : 0.82;
    const dx = Math.cos(ang) * rx * distScale;
    const dz = Math.sin(ang) * rz * distScale;
    const px = bx + dx;
    const pz = bz + dz;
    const chipApprox = Math.sin(ang * 2 + phase) * 1.1;
    const localTop = h - (dx * slopeX + dz * slopeZ) + chipApprox - (onTop ? 1.5 : 0);
    const py = onTop ? localTop : 5 + rnd() * Math.max(4, h - 10);
    const pr = onTop ? (1.8 + rnd() * 1.6) : (1.5 + rnd() * 1.2);
    g.ellipsoid(px, py, pz, pr, 1.1, pr * (0.7 + rnd() * 0.4), p % 3 === 0 ? mossEmber : mossCrimson, 'moss');
    if (!lod1 && p % 4 === 0) {
      g.ellipsoid(px, py + 0.7, pz, pr * 0.38, 0.7, pr * 0.38, mossGold, 'emissive_rune');
    }
  }

  // Small ember spore tufts tucked into fractured ledges (replacing oversized flat orange disks)
  const fmCount = lod1 ? 6 : 12;
  for (let fi = 0; fi < fmCount; fi++) {
    const [bx, bz, rx, h, rz, slopeX, slopeZ] = columns[fi % columns.length];
    const fa = rnd() * Math.PI * 2;
    const dx = Math.cos(fa) * rx * (0.28 + rnd() * 0.35);
    const dz = Math.sin(fa) * rz * (0.28 + rnd() * 0.35);
    const fy = h - (dx * slopeX + dz * slopeZ) - 1.2;
    g.ellipsoid(bx + dx, fy, bz + dz, 1.9 + rnd() * 1.3, 1.1, 1.6 + rnd() * 1.1, fi % 2 === 0 ? mossEmber : mossCrimson, 'moss_tuft');
  }
  return finish(id, g, ctx);
}

export default build;
