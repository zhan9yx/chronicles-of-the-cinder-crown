/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_erosion_dry_gully_check_ledge.js
 * Wave BLD-LANDFORM-DETAIL-42, Slice L04:
 * Dry Gully Check Ledge (干沟阶梯岩槛断坎).
 * Strictly dry-shell formation at 0.0625m voxel scale (16 voxels = 1.0m).
 * Zero water, zero three imports, canonical material keys only.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'lf_det_erosion_dry_gully_check_ledge';
const VS = 0.0625;

function hash2(x, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fbm2(x, z) {
  return (
    Math.sin(x * 0.11 + z * 0.07) * 0.45 +
    Math.cos(x * 0.23 - z * 0.19) * 0.30 +
    Math.sin(x * 0.41 + z * 0.37) * 0.15 +
    Math.cos(x * 0.73 - z * 0.61) * 0.10
  );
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
  const W = 96; // 6.0m
  const H = 54; // 3.375m
  const D = 84; // 5.25m

  const g = grid(W, H, D, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();

  const sandstonePale = paint('ashlar', 0xc9b08e, { courseH: 6, blockW: 16, mortar: false, variance: 0.06 });
  const sandstoneWarm = paint('ashlar', 0xb38a62, { courseH: 5, blockW: 14, mortar: false, variance: 0.07 });
  const sandstoneRust = paint('ashlar', 0x8f5b3c, { courseH: 5, blockW: 12, mortar: false, variance: 0.07 });
  const shaleDeep = paint('plaster', 0x614433, { variance: 0.06 });
  const wornLip = paint('plaster', 0xd5c4a8, { variance: 0.04 });
  const varnishDark = paint('plaster', 0x3b2f2a, { variance: 0.05 });
  const drySilt = paint('plaster', 0xc2ab88, { variance: 0.06 });
  const dryBankSoil = paint('plaster', 0x997856, { variance: 0.07 });
  const cobbleCool = paint('plaster', 0x7e7b74, { variance: 0.06 });
  const cobbleWarm = paint('plaster', 0x9c8266, { variance: 0.06 });
  const cobbleDark = paint('plaster', 0x5c534a, { variance: 0.06 });
  const dryLichen = paint('scale', 0x8c8d5e, { variance: 0.07 });

  const cx = 48;

  // Deterministic strata color selector for sedimentary gully walls
  function strataColor(x, y, z, isWorn, isVarnish) {
    if (isVarnish) return varnishDark(x, y, z);
    if (isWorn) return wornLip(x, y, z);
    const warp = Math.sin(x * 0.09 + z * 0.06) * 1.4 + Math.cos(z * 0.14 - x * 0.05) * 0.8;
    const band = Math.floor((y + warp) * 0.42);
    const m = ((band % 6) + 6) % 6;
    if (m === 0) return shaleDeep(x, y, z);
    if (m === 1) return sandstoneRust(x, y, z);
    if (m === 2 || m === 4) return sandstoneWarm(x, y, z);
    return sandstonePale(x, y, z);
  }

  // Build main continuous dry gully terrain, stepped drop-off, undercut lip, and side banks
  for (let z = 3; z < D - 3; z++) {
    for (let x = 3; x < W - 3; x++) {
      // Elliptical footprint taper so outer edges feel like a natural local landform patch
      const nx = (x - cx) / 43;
      const nz = (z - 42) / 37;
      const edgeNoise = fbm2(x * 0.9, z * 0.9) * 0.12;
      const rad = Math.sqrt(nx * nx + nz * nz) + edgeNoise;
      if (rad > 1.0) continue;

      const edgeFalloff = rad > 0.78 ? Math.max(0, 1 - (rad - 0.78) / 0.22) : 1.0;

      // Meandering channel centerline
      const channelCenter = cx + Math.sin(z * 0.065) * 4.5 + Math.cos(z * 0.03) * 2.0;
      const dxC = Math.abs(x - channelCenter);

      // Channel width flares at the dry plunge basin (front: z > 46)
      const inBasin = z > 46;
      const halfChannel = inBasin
        ? 16 + Math.sin((z - 46) * 0.1) * 4.5
        : 12.5 + Math.cos(z * 0.08) * 1.8;

      // Gully bank elevation (flanking left and right ridges)
      const bankT = Math.max(0, Math.min(1, (dxC - halfChannel) / 16));
      const bankSmooth = bankT * bankT * (3 - 2 * bankT);
      const bankHeight = bankSmooth * (28 + (D - z) * 0.22 + fbm2(x * 0.85, z * 0.85) * 5.0);

      // Stepped check-ledge profile along Z (rear z < 44 is higher, drops cleanly around z = 44..48)
      const chuteNoise = Math.sin(x * 0.18) * 1.2 + Math.cos(x * 0.09) * 1.6;
      const dropZ1 = 44 + chuteNoise;
      const dropZ2 = 28 + Math.sin(x * 0.14 + 1.2) * 1.6;
      const dropZ3 = 16 + Math.cos(x * 0.12 - 0.5) * 1.4;

      let bedY = 3;
      let isWornLip = false;
      let isBasinFloor = false;
      let undercutMin = -1;
      let undercutMax = -1;

      if (z < dropZ3) {
        bedY = 29 + Math.round(fbm2(x * 1.2, z * 1.1) * 1.8);
      } else if (z < dropZ2) {
        bedY = 22 + Math.round(fbm2(x * 1.1, z * 1.2) * 1.5);
        if (z > dropZ2 - 3.5 && dxC < halfChannel * 0.9) isWornLip = true;
      } else if (z < dropZ1) {
        bedY = 14 + Math.round(fbm2(x * 1.0, z * 1.1) * 1.2);
        // Smooth concave water-worn chute dip right down the middle
        if (dxC < 8.5) {
          const dip = Math.cos((dxC / 8.5) * Math.PI * 0.5);
          bedY -= Math.round(dip * 2.2);
          isWornLip = z > dropZ1 - 5.5;
        }
      } else {
        // Strictly DRY cobble plunge-basin floor
        isBasinFloor = true;
        const bDist = Math.hypot((x - channelCenter) / 17, (z - 59) / 14);
        bedY = Math.round(2.5 + Math.max(0, bDist - 0.4) * 3.5 + fbm2(x * 1.4, z * 1.4) * 0.8);
        if (z < dropZ1 + 3 && dxC < halfChannel) {
          // Slight dry undercut shadow ledge below the lip
          undercutMin = 5;
          undercutMax = 10;
        }
      }

      // Secondary rocky shelf lip right at the front drop edge (overhanging lip feel)
      const isOverhangLip = z >= dropZ1 - 0.8 && z < dropZ1 + 2.4 && dxC < halfChannel - 1.5;
      const rawTop = Math.max(bedY, Math.round(bedY * (1 - bankSmooth * 0.35) + bankHeight));
      const topY = Math.max(1, Math.min(H - 4, Math.round(rawTop * edgeFalloff)));

      for (let y = 0; y <= topY; y++) {
        // Apply subtle undercut scour pocket immediately under the main chute drop lip
        if (isOverhangLip && y >= 5 && y <= 10 && z >= dropZ1 + 0.5) continue;
        if (undercutMin >= 0 && y >= undercutMin && y <= undercutMax && z < dropZ1 + 2.0) continue;

        const isSurface = y >= topY - 1;
        const isVarnish =
          !isBasinFloor &&
          y > 4 &&
          y < topY - 1 &&
          Math.abs(Math.sin(x * 0.55 + Math.sin(y * 0.08))) > 0.92 &&
          (Math.abs(z - dropZ1) < 3.5 || Math.abs(z - dropZ2) < 3.0 || bankSmooth > 0.45);

        let col;
        let mat = 'stone';

        if (isBasinFloor && y <= bedY && bankSmooth < 0.25) {
          col = drySilt(x, y, z);
          mat = y === topY ? 'sand' : 'soil';
        } else if (bankSmooth > 0.55 && isSurface && y < topY) {
          col = dryBankSoil(x, y, z);
          mat = 'soil';
        } else if (isSurface && bankSmooth > 0.35 && y > 18 && hash2(x, z, 31) > 0.86) {
          col = dryLichen(x, y, z);
          mat = 'foliage';
        } else {
          const worn = isWornLip && isSurface && dxC < halfChannel;
          col = strataColor(x, y, z, worn, isVarnish);
          mat = 'stone';
        }

        // Darken contact base subtly for grounded visual weight
        if (y === 0) {
          col = blendHex(col, 0x3b2d22, 0.35);
        }

        g.set(x, y, z, col, mat);
      }

      // Add overhanging lip nose projecting slightly forward over the plunge basin
      if (z >= Math.floor(dropZ1) && z <= Math.floor(dropZ1) + 2 && dxC < 10.5 && edgeFalloff > 0.5) {
        const lipY = Math.round(13 - Math.cos((dxC / 10.5) * Math.PI * 0.5) * 1.8);
        g.set(x, lipY, z, wornLip(x, lipY, z), 'stone');
        g.set(x, lipY - 1, z, sandstoneWarm(x, lipY - 1, z), 'stone');
        if (z <= Math.floor(dropZ1) + 1) {
          g.set(x, lipY - 2, z, sandstoneRust(x, lipY - 2, z), 'stone');
        }
      }
    }
  }

  // Place firmly embedded dry rounded cobbles across the plunge-basin floor (strictly grounded)
  const cobbles = [
    [40, 54, 3.6, 2.2, 3.1, 0],
    [55, 52, 4.1, 2.4, 3.4, 1],
    [47, 58, 2.9, 1.9, 2.6, 2],
    [34, 60, 3.2, 2.1, 2.8, 1],
    [61, 59, 3.5, 2.2, 3.0, 0],
    [51, 64, 3.8, 2.0, 3.2, 2],
    [42, 66, 2.7, 1.7, 2.5, 1],
    [58, 66, 2.8, 1.8, 2.4, 0],
    [38, 50, 2.6, 1.8, 2.2, 2],
    [59, 49, 2.9, 1.9, 2.5, 1],
    [48, 50, 3.2, 2.1, 2.7, 0],
    [45, 70, 3.1, 1.8, 2.6, 1],
    [54, 71, 2.5, 1.6, 2.3, 2],
    [31, 55, 2.4, 1.6, 2.2, 0],
    [65, 55, 2.6, 1.7, 2.3, 1],
  ];

  for (const [bx, bz, rx, ry, rz, kind] of cobbles) {
    const paintFn = kind === 0 ? cobbleCool : kind === 1 ? cobbleWarm : cobbleDark;
    const baseY = 2;
    for (let dy = -1; dy <= Math.ceil(ry); dy++) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d2 <= 1.0) {
            const px = Math.round(bx + dx);
            const py = Math.max(0, baseY + dy);
            const pz = Math.round(bz + dz);
            if (px >= 4 && px < W - 4 && pz >= 4 && pz < D - 4 && py < H - 2) {
              g.set(px, py, pz, paintFn(px, py, pz), 'stone');
            }
          }
        }
      }
    }
  }

  // Grounded angular fallen shoulder blocks flanking the chute base
  const blocks = [
    [28, 46, 4.5, 4.0, 4.0],
    [68, 47, 5.0, 4.5, 4.2],
    [25, 36, 4.2, 3.5, 3.8],
    [71, 35, 4.4, 3.8, 3.6],
  ];
  for (const [bx, bz, rx, ry, rz] of blocks) {
    for (let y = 0; y <= Math.ceil(ry * 2.2); y++) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const taper = 1 - Math.max(0, (y - ry) / (ry * 1.4)) * 0.35;
          const dist = Math.max(Math.abs(dx) / (rx * taper), Math.abs(dz) / (rz * taper));
          if (dist <= 0.95 + Math.sin((dx + dz) * 0.9) * 0.1) {
            const px = Math.round(bx + dx);
            const pz = Math.round(bz + dz);
            if (px >= 4 && px < W - 4 && pz >= 4 && pz < D - 4) {
              g.set(px, y, pz, strataColor(px, y, pz, false, false), 'stone');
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
  name: 'Dry Gully Check Ledge',
  nameZh: '干沟阶梯岩槛断坎',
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
