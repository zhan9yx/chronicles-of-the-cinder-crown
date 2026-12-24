/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_karst_fluted_rillenkarren_slab.js
 * Wave BLD-LANDFORM-DETAIL-42, Slice L04:
 * Fluted Rillenkarren Slab (溶沟纵纹石灰岩斜板).
 * Strictly dry-shell formation at 0.0625m voxel scale (16 voxels = 1.0m).
 * Zero water, zero three imports, canonical material keys only.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'lf_det_karst_fluted_rillenkarren_slab';
const VS = 0.0625;

function hash2(x, z, seed = 419) {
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
  const H = 54; // 3.375m
  const D = 80; // 5.0m

  const g = grid(W, H, D, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();

  const limeIvory = paint('plaster', 0xd6d8d0, { variance: 0.04 });
  const limeSilver = paint('plaster', 0xb2b6b0, { variance: 0.05 });
  const limeGroove = paint('plaster', 0x676d68, { variance: 0.05 });
  const limeEdge = paint('ashlar', 0x8f948e, { courseH: 6, blockW: 16, mortar: false, variance: 0.06 });
  const lichenPale = paint('scale', 0xa6ad78, { variance: 0.06 });
  const mossToe = paint('scale', 0x4c6834, { variance: 0.07 });
  const dirtBed = paint('plaster', 0x766854, { variance: 0.06 });

  const cx = 44;
  const cz = 40;

  // Solid grounded limestone wedge sloping steeply from front toe (z = 70) up to rear crest (z = 12)
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      // Natural fractured rectangular-oval slab outline
      const nx = (x - cx) / 34;
      const nz = (z - cz) / 30;
      const edgeWarp =
        Math.sin(x * 0.14 + z * 0.09) * 0.07 +
        Math.cos(x * 0.27 - z * 0.18) * 0.05;
      const boxDist = Math.max(Math.abs(nx) * 0.96, Math.abs(nz)) + edgeWarp;
      if (boxDist > 1.0) continue;

      // Cross-fracture step dividing the right third slightly lower
      const crackLine = 54 + Math.sin(z * 0.11) * 2.5;
      const isLowerStep = x > crackLine;
      const stepDrop = isLowerStep ? 4.5 : 0;

      // Inclined bedding plane elevation (high at rear z=10, low at front toe z=70)
      const slopeT = Math.max(0, Math.min(1, (70 - z) / 58));
      const basePlane = 4 + slopeT * 36 - stepDrop + Math.sin(x * 0.06) * 1.4;

      // Parallel rain-dissolution rillenkarren micro-channels running straight down the dip slope
      const meander = Math.sin(z * 0.08 + x * 0.05) * 0.8 + Math.cos(z * 0.16) * 0.35;
      const u = x + meander;
      // Sharp knife-edge crests alternating with rounded U-shaped troughs (~3.6 voxels pitch)
      const phase = (u / 3.6) * Math.PI * 2;
      const fluteRidge = Math.pow(0.5 + 0.5 * Math.cos(phase), 1.6);
      const fluteMod = (fluteRidge - 0.5) * 3.0;

      // Secondary finer parallel micro-grooves between main ribs
      const subGroove = Math.sin(u * 3.4) * 0.35;

      // Keep outer bevel edge fractured without losing the carved face
      const edgeMask = boxDist > 0.86 ? (1 - (boxDist - 0.86) / 0.14) : 1.0;
      const rawTop = basePlane + (fluteMod + subGroove) * edgeMask;

      // Crack seam recess right along the cross-joint
      const inCrack = Math.abs(x - crackLine) < 1.2;
      const rawFlutedTop = Math.max(2, Math.min(H - 3, Math.round(inCrack ? rawTop - 3.5 : rawTop)));

      // Soften the rear and side vertical walls into natural stepped, sloped limestone ledges
      // while preserving the fluted rillenkarren dip slope across the interior.
      const rearDist = Math.max(0, 1.0 - (z - 8) / 14);
      const sideDist = Math.max(0, (Math.abs(nx) - 0.72) / 0.28);
      const wallFactor = Math.max(rearDist, sideDist);
      const wallTaper = wallFactor > 0
        ? Math.pow(Math.max(0, 1 - wallFactor * 0.62), 0.75)
        : 1.0;
      const bedNoise =
        Math.sin(x * 0.21 + z * 0.16) * 1.6 +
        Math.cos(x * 0.37 - z * 0.29) * 0.9;
      const topY = wallFactor > 0.15
        ? Math.max(2, Math.min(rawFlutedTop, Math.round(rawFlutedTop * wallTaper + bedNoise * wallFactor)))
        : rawFlutedTop;

      for (let y = 0; y <= topY; y++) {
        // Horizontal limestone bedding ledges carved gently along outer rear/side flanks
        if (boxDist > 0.80 && y > 3 && y < topY - 1 && z < 60) {
          const strataLedge = Math.sin(y * 0.38 + x * 0.14 + z * 0.11) * 0.055;
          const baseFlare = y < 12 ? (1 - y / 12) * 0.09 : 0;
          const wallLimit = 0.98 + strataLedge + baseFlare - (y / H) * 0.16;
          if (boxDist > wallLimit) continue;
        }

        const isSurface = y >= topY - 1;
        let col;
        let mat = 'stone';

        if (y === 0 && boxDist > 0.78) {
          col = dirtBed(x, y, z);
          mat = 'soil';
        } else if (isSurface) {
          // Organic crustose lichen patches clinging to higher dry ridges
          const lichenNoise = Math.sin(x * 0.17 + z * 0.14) * 0.5 + Math.cos(x * 0.33 - z * 0.29) * 0.5;
          const isLichen = !inCrack && fluteRidge > 0.62 && slopeT > 0.45 && lichenNoise > 0.58;
          // Damp moss tucked along the shaded lower toe seam and outer stepped rear ledges
          const isMoss = (slopeT < 0.20 || inCrack || (wallFactor > 0.55 && hash2(x, z, 83) > 0.62)) && hash2(x, z, 53) > 0.38;

          if (isMoss) {
            col = mossToe(x, y, z);
            mat = 'foliage';
          } else if (isLichen) {
            col = lichenPale(x, y, z);
            mat = 'foliage';
          } else if (inCrack || fluteRidge < 0.28) {
            col = limeGroove(x, y, z);
          } else if (fluteRidge > 0.72) {
            col = limeIvory(x, y, z);
          } else {
            col = limeSilver(x, y, z);
          }
        } else {
          const strataDarken = (Math.floor((y + Math.sin(x * 0.18 + z * 0.12) * 1.4) / 4) % 3 === 0) ? 0.16 : 0;
          col = strataDarken > 0 ? blendHex(limeEdge(x, y, z), 0x4f5450, strataDarken) : limeEdge(x, y, z);
        }

        if (y === 0) col = blendHex(col, 0x3b3d38, 0.3);
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Firmly grounded detached limestone cheek block tucked near the front-left toe
  const cheek = [
    [20, 62, 6.0, 5.5, 4.5],
    [66, 60, 5.2, 4.5, 4.2],
  ];
  for (const [bx, bz, rx, ry, rz] of cheek) {
    for (let y = 0; y <= Math.ceil(ry * 2.1); y++) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const t = 1 - Math.max(0, y - ry) / (ry * 1.4);
          const dist = Math.hypot(dx / Math.max(1, rx * t), dz / Math.max(1, rz * t));
          if (dist <= 0.94 + Math.sin(dx * 0.8 + dz * 1.2) * 0.1) {
            const px = Math.round(bx + dx);
            const pz = Math.round(bz + dz);
            if (px >= 4 && px < W - 4 && pz >= 4 && pz < D - 4) {
              const col = y >= ry * 1.5 ? limeIvory(px, y, pz) : limeEdge(px, y, pz);
              g.set(px, y, pz, col, 'stone');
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
  name: 'Fluted Rillenkarren Slab',
  nameZh: '溶沟纵纹石灰岩斜板',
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
