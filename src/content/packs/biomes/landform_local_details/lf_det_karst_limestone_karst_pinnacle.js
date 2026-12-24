/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_karst_limestone_karst_pinnacle.js
 * Wave BLD-LANDFORM-DETAIL-42, Slice L04:
 * Limestone Karst Pinnacle Cluster (溶蚀灰岩喀斯特尖峰).
 * Strictly dry-shell formation at 0.0625m voxel scale (16 voxels = 1.0m).
 * Zero water, zero three imports, canonical material keys only.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'lf_det_karst_limestone_karst_pinnacle';
const VS = 0.0625;

function hash3(x, y, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function blendHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

export function build(opts = {}) {
  const ctx = typeof opts === 'object' && opts !== null ? opts : {};
  const W = 80; // 5.0m
  const H = 96; // 6.0m
  const D = 76; // 4.75m

  const g = grid(W, H, D, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();

  const limePale = paint('plaster', 0xcfd2cc, { variance: 0.05 });
  const limeMid = paint('plaster', 0xa6aba4, { variance: 0.06 });
  const limeShadow = paint('plaster', 0x737974, { variance: 0.06 });
  const limeCrest = paint('plaster', 0xe2e4dc, { variance: 0.04 });
  const pocketDark = paint('plaster', 0x4b504c, { variance: 0.05 });
  const mossRich = paint('scale', 0x4c6b36, { variance: 0.07 });
  const mossOlive = paint('scale', 0x677d42, { variance: 0.06 });

  const cx = 40;
  const cz = 38;

  // Grounded irregular karst limestone pedestal connecting all pinnacles
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 31;
      const dz = (z - cz) / 29;
      const ang = Math.atan2(dz, dx);
      const warp = Math.sin(ang * 3 + 0.5) * 0.1 + Math.cos(ang * 5 - 0.8) * 0.06;
      const r = Math.sqrt(dx * dx + dz * dz) + warp;
      if (r > 1.0) continue;

      const baseH = Math.max(1, Math.round((1 - r * r * 0.85) * 11 + Math.sin(x * 0.35 + z * 0.25) * 1.5));
      for (let y = 0; y <= baseH; y++) {
        const isTop = y === baseH;
        const isMoss = isTop && r > 0.35 && r < 0.88 && Math.sin(x * 0.24 - z * 0.21) > 0.25;
        let col = isMoss ? mossRich(x, y, z) : (isTop ? limeMid(x, y, z) : limeShadow(x, y, z));
        if (y === 0) col = blendHex(col, 0x3b403c, 0.3);
        g.set(x, y, z, col, isMoss ? 'foliage' : 'stone');
      }
    }
  }

  // Cluster of solution-sculpted karst spires (tall blades with sharp vertical flutes)
  const spires = [
    { x: cx - 2, z: cz - 3, rx: 13.5, rz: 10.5, h: 90, flutes: 9, phase: 0.2, leanX: 2.5, leanZ: -1.5 },
    { x: cx + 14, z: cz + 2, rx: 10.0, rz: 8.5, h: 72, flutes: 8, phase: 1.4, leanX: 3.0, leanZ: 1.0 },
    { x: cx - 15, z: cz + 5, rx: 9.5, rz: 8.0, h: 62, flutes: 7, phase: 2.6, leanX: -2.0, leanZ: 2.0 },
    { x: cx + 5, z: cz - 14, rx: 8.5, rz: 7.5, h: 56, flutes: 7, phase: 3.7, leanX: 1.5, leanZ: -2.0 },
    { x: cx - 9, z: cz - 12, rx: 7.8, rz: 7.0, h: 48, flutes: 6, phase: 4.5, leanX: -1.8, leanZ: -1.0 },
    { x: cx + 3, z: cz + 14, rx: 8.0, rz: 6.5, h: 42, flutes: 6, phase: 5.1, leanX: 0.8, leanZ: 2.2 },
  ];

  // Dissolution pocket centers (tafoni / solution hollows) carved into lower/mid flanks
  const pockets = [
    [cx - 10, 26, cz + 6, 4.5, 5.5, 4.5],
    [cx + 9, 34, cz - 8, 4.0, 6.0, 4.0],
    [cx + 18, 22, cz + 6, 3.8, 4.8, 3.8],
    [cx - 2, 46, cz + 7, 3.5, 5.0, 3.5],
    [cx - 17, 19, cz + 11, 3.2, 4.0, 3.2],
  ];

  for (let i = 0; i < spires.length; i++) {
    const s = spires[i];
    for (let y = 2; y <= s.h; y++) {
      const t = y / s.h;
      // Classic karst spire taper: broad waist tapering into razor-like fluted blade tip
      const taper = Math.pow(Math.max(0.02, 1 - t), 0.72);
      const cxY = s.x + s.leanX * t * t;
      const czY = s.z + s.leanZ * t * t;
      const rxBase = Math.max(1.2, s.rx * taper);
      const rzBase = Math.max(1.2, s.rz * taper);

      const x0 = Math.max(4, Math.floor(cxY - rxBase - 3));
      const x1 = Math.min(W - 5, Math.ceil(cxY + rxBase + 3));
      const z0 = Math.max(4, Math.floor(czY - rzBase - 3));
      const z1 = Math.min(D - 5, Math.ceil(czY + rzBase + 3));

      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cxY;
          const dz = z - czY;
          const ang = Math.atan2(dz, dx);

          // Sharp vertical karren flutes carved radially
          const fluteWave = Math.abs(Math.sin(ang * s.flutes + s.phase + Math.sin(y * 0.04) * 0.25));
          const fluteDepth = 0.74 + fluteWave * 0.32;
          const nx = dx / (rxBase * fluteDepth);
          const nz = dz / (rzBase * fluteDepth);
          const d = Math.sqrt(nx * nx + nz * nz);
          if (d > 1.0) continue;

          // Carve solution pockets (keep interior solid)
          let inPocket = false;
          let nearPocket = false;
          for (const [px, py, pz, prx, pry, prz] of pockets) {
            const pd = Math.hypot((x - px) / prx, (y - py) / pry, (z - pz) / prz);
            if (pd < 0.85 && d > 0.45) {
              inPocket = true;
              break;
            }
            if (pd < 1.15) nearPocket = true;
          }
          if (inPocket) continue;

          // Color grading: pale bone-grey upper tips, darker limestone in deep vertical flutes
          let col;
          let mat = 'stone';
          if (nearPocket) {
            col = pocketDark(x, y, z);
          } else if (fluteWave < 0.32 && d > 0.65) {
            col = limeShadow(x, y, z);
          } else if (t > 0.72) {
            col = limeCrest(x, y, z);
          } else if (t > 0.32) {
            col = limePale(x, y, z);
          } else {
            col = limeMid(x, y, z);
          }

          // Crevice moss cushions tucked tightly near the base and lower flutes
          if (y < 22 && d > 0.78 && fluteWave < 0.36 && hash3(x, y, z, 19) > 0.42) {
            col = y % 2 === 0 ? mossRich(x, y, z) : mossOlive(x, y, z);
            mat = 'foliage';
          }

          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  return finish(ENTRY_ID, g, ctx, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ENTRY_ID,
  name: 'Limestone Karst Pinnacle',
  nameZh: '溶蚀灰岩喀斯特尖峰',
  category: 'biome_wonder',
  subGroup: 'karst',
  landformFamily: 'karst',
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
