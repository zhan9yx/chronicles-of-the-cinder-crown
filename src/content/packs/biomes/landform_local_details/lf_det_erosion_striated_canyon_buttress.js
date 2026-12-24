/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_erosion_striated_canyon_buttress.js
 * Wave BLD-LANDFORM-DETAIL-42, Slice L04:
 * Striated Canyon Buttress (水平条纹峡谷岩扶壁).
 * Strictly dry-shell formation at 0.0625m voxel scale (16 voxels = 1.0m).
 * Zero water, zero three imports, canonical material keys only.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'lf_det_erosion_striated_canyon_buttress';
const VS = 0.0625;

function hash2(x, z, seed = 211) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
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
  const W = 88; // 5.5m
  const H = 98; // 6.125m
  const D = 72; // 4.5m

  const g = grid(W, H, D, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();

  const bandPalette = [
    paint('ashlar', 0x9c462e, { courseH: 5, blockW: 18, mortar: false, variance: 0.05 }), // rust red
    paint('ashlar', 0xc97b4c, { courseH: 5, blockW: 16, mortar: false, variance: 0.05 }), // warm terracotta
    paint('ashlar', 0xd8b288, { courseH: 4, blockW: 20, mortar: false, variance: 0.04 }), // pale buff sandstone
    paint('plaster', 0x6e3a2d, { variance: 0.05 }), // recessed dark shale
    paint('ashlar', 0xb66041, { courseH: 6, blockW: 15, mortar: false, variance: 0.05 }), // burnt sienna
    paint('ashlar', 0xd0966c, { courseH: 5, blockW: 17, mortar: false, variance: 0.05 }), // dusty rose ochre
    paint('ashlar', 0x4f352e, { courseH: 4, blockW: 16, mortar: false, variance: 0.04 }), // ironstone band
  ];

  const varnishPaint = paint('plaster', 0x261f1e, { variance: 0.04 });
  const talusSand = paint('plaster', 0xb98c62, { variance: 0.07 });
  const caprockDark = paint('ashlar', 0x7d3b27, { courseH: 5, blockW: 14, mortar: false, variance: 0.06 });

  const cx = 44;
  const cz = 32;

  // Deterministic horizontal sedimentary bedding profile (differential erosion)
  const bandHeights = [];
  let acc = 0;
  const seq = [
    [6, 0, 1.0], [4, 3, -2.2], [7, 1, 2.0], [5, 2, 1.4], [4, 6, -1.6],
    [8, 4, 2.4], [5, 5, 0.8], [4, 3, -2.5], [7, 2, 2.6], [6, 0, 1.2],
    [5, 4, 1.5], [4, 6, -1.9], [8, 1, 2.2], [5, 2, 1.8], [6, 3, -2.0],
    [7, 5, 1.6], [6, 0, 2.5], [5, 2, 1.9],
  ];
  for (const [th, matIdx, jut] of seq) {
    bandHeights.push({ y0: acc, y1: acc + th, matIdx, jut });
    acc += th;
  }

  function getBand(y) {
    for (const b of bandHeights) {
      if (y >= b.y0 && y < b.y1) return b;
    }
    return bandHeights[bandHeights.length - 1];
  }

  // Tall buttress core composed of central bastion + flanking stepped canyon ribs
  const lobes = [
    { x: cx, z: cz - 6, rx: 24, rz: 19, h: 92, taper: 0.44 },
    { x: cx - 18, z: cz - 1, rx: 14, rz: 15, h: 74, taper: 0.48 },
    { x: cx + 19, z: cz + 1, rx: 13, rz: 14, h: 68, taper: 0.50 },
    { x: cx - 3, z: cz + 10, rx: 12, rz: 12, h: 58, taper: 0.52 },
    { x: cx + 9, z: cz - 13, rx: 11, rz: 11, h: 80, taper: 0.46 },
  ];

  // Grounded basal talus apron (y = 0..18)
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / 39;
      const dz = (z - (cz + 6)) / 30;
      const d = Math.sqrt(dx * dx + dz * dz) + Math.sin(x * 0.14 + z * 0.11) * 0.08;
      if (d > 1.0) continue;

      const talusH = Math.round((1 - d * d) * 16 + Math.cos(x * 0.31 - z * 0.27) * 1.4);
      const maxH = Math.max(1, talusH);
      for (let y = 0; y <= maxH; y++) {
        const isTop = y === maxH;
        const col = isTop
          ? (hash2(x, z, 77) > 0.3 ? talusSand(x, y, z) : bandPalette[1](x, y, z))
          : blendHex(talusSand(x, y, z), 0x5c3e2b, 0.25);
        g.set(x, y, z, col, isTop ? 'sand' : 'soil');
      }
    }
  }

  // Sculpt main vertically striated canyon buttress with horizontal differential erosion
  for (let y = 0; y < H - 4; y++) {
    const band = getBand(y);
    const bandT = (y - band.y0) / Math.max(1, band.y1 - band.y0);
    // Crisp beveled sedimentary ledge transition
    const lipMul = bandT < 0.18 || bandT > 0.85 ? 0.5 : 1.0;
    const jut = band.jut * lipMul;
    const basePainter = y > 86 ? caprockDark : bandPalette[band.matIdx];

    for (let z = 4; z < D - 4; z++) {
      for (let x = 4; x < W - 4; x++) {
        let inside = false;
        let maxField = -99;

        for (let i = 0; i < lobes.length; i++) {
          const L = lobes[i];
          if (y > L.h) continue;
          const yf = y / L.h;
          const scale = 1 - Math.pow(yf, 1.35) * L.taper;
          const rx = Math.max(3, L.rx * scale + jut);
          const rz = Math.max(3, L.rz * scale + jut * 0.85);
          const nx = (x - L.x) / rx;
          const nz = (z - L.z) / rz;
          // Angular faceted sandstone face warping
          const ang = Math.atan2(nz, nx);
          const facet = Math.cos(ang * 4 + i * 1.1) * 0.08 + Math.sin(ang * 7 - i * 0.7) * 0.04;
          const field = 1.0 - (Math.sqrt(nx * nx + nz * nz) - facet);
          if (field > maxField) maxField = field;
          if (field >= 0) inside = true;
        }

        if (!inside) continue;

        // Vertical joint cracks recessed slightly on outer faces (keeps rock 100% solid)
        const isCrack =
          maxField < 0.12 &&
          ((Math.abs(x - (cx - 9)) < 1.0 && y > 18 && y < 62) ||
            (Math.abs(x - (cx + 12)) < 1.0 && y > 24 && y < 58));
        if (isCrack && z > cz) continue;

        // Vertical desert varnish streaks draped down steep outer faces
        const varNoise =
          Math.sin(x * 0.42 + z * 0.18) * 0.55 +
          Math.cos(x * 0.91 - z * 0.35) * 0.45;
        const isVarnish =
          maxField < 0.14 &&
          y > 14 &&
          y < 84 &&
          varNoise > 0.58 &&
          (z > cz + 2 || Math.abs(x - cx) > 16);

        let col = isVarnish ? varnishPaint(x, y, z) : basePainter(x, y, z);
        if (y === 0) col = blendHex(col, 0x362218, 0.3);
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // Firmly grounded angular fallen sandstone slabs embedded into basal talus
  const fallen = [
    [22, 50, 5.5, 5.0, 4.2, 0],
    [35, 55, 4.2, 3.6, 3.8, 2],
    [54, 53, 5.0, 4.5, 4.5, 1],
    [66, 48, 4.6, 4.0, 3.6, 4],
    [45, 59, 3.8, 3.0, 3.2, 5],
    [16, 40, 4.0, 3.8, 3.4, 0],
    [71, 38, 4.2, 3.5, 3.8, 2],
  ];
  for (const [bx, bz, rx, ry, rz, bIdx] of fallen) {
    const pFn = bandPalette[bIdx];
    for (let y = 0; y <= Math.ceil(ry * 2.2); y++) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const t = 1 - Math.max(0, y - ry) / (ry * 1.6);
          const dist = Math.hypot(dx / Math.max(1, rx * t), dz / Math.max(1, rz * t));
          if (dist <= 0.92 + Math.sin(dx * 1.1 - dz * 0.9) * 0.12) {
            const px = Math.round(bx + dx);
            const pz = Math.round(bz + dz);
            if (px >= 4 && px < W - 4 && pz >= 4 && pz < D - 4) {
              g.set(px, y, pz, pFn(px, y, pz), 'stone');
            }
          }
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
  name: 'Striated Canyon Buttress',
  nameZh: '水平条纹峡谷岩扶壁',
  category: 'biome_wonder',
  subGroup: 'erosion',
  landformFamily: 'erosion',
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
