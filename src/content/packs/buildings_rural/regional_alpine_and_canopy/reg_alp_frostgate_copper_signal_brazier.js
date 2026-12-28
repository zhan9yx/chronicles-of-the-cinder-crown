/**
 * @file src/content/packs/buildings_rural/regional_alpine_and_canopy/reg_alp_frostgate_copper_signal_brazier.js
 * Iconic Frostgate Alpine Pass signal beacon (~3.8m x 3.8m x 5.4m tall) at VS = 0.03125m.
 * Octagonal granite bastion pedestal with frost-rime ledges and snowdrifts,
 * riveted iron ladder rungs rising to the crenellated deck, forged-iron wind-baffle
 * brazier basket cradling stacked copper-salt logs burning with luminous Frostgate blue-teal flame.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_alp_frostgate_copper_signal_brazier';
const SOURCE_VS = 0.03125;
const VS = 0.04;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'forged_metal',
  'iron',
  'brass',
  'timber',
  'emissive_rune',
  'snow',
  'ice',
]);

function hash3(x, y, z, seed = 211) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function buildGrid() {
  const dimX = 132;
  const dimY = 182;
  const dimZ = 132;
  const cx = 66;
  const cz = 66;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: SOURCE_VS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteXY = paint('ashlar', 0x6b717c, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.04 });
  const graniteZY = paint('ashlar', 0x606671, { plane: 'zy', courseH: 6, blockW: 11, mortar: true, variance: 0.04 });
  const ashlarXZ = paint('ashlar', 0x808792, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.032 });
  const baseStone = paint('ashlar', 0x545963, { courseH: 5, blockW: 10, mortar: true, variance: 0.045 });
  const forgedIron = 0x2c3138;
  const brightIron = 0x4c5561;
  const copperSalt = 0x3b8f82;
  const brassBand = 0xb68a44;
  const charredLog = paint('timber', 0x332720, { plane: 'xy', plankW: 3, plankLen: 16, mortar: false, variance: 0.05 });

  const snowPalette = [0xc9d7e6, 0xd8e4f0, 0xe5eef6, 0xf0f5fa];
  const snowPaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin((x >> 2) * 0.65 + (z >> 2) * 0.55);
    return snowPalette[Math.min(snowPalette.length - 1, Math.floor(w * snowPalette.length))];
  };
  const icePalette = [0x7fb4d1, 0xa2cee5, 0xc6e4f5];
  const icePaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin((x >> 2) * 0.72 + (y >> 2) * 0.55 - (z >> 2) * 0.5);
    return icePalette[Math.min(icePalette.length - 1, Math.floor(w * icePalette.length))];
  };

  // 1. Stepped octagonal granite bastion foundation & snowdrifts (target width 3.81m = 122 vox)
  for (let y = 0; y <= 18; y += 1) {
    const r = y <= 5 ? 60 : y <= 11 ? 54 : 48;
    for (let z = 4; z < dimZ - 4; z += 1) {
      for (let x = 4; x < dimX - 4; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = octDist(dx, dz);
        const cornerNoise = (y <= 5) ? Math.sin(Math.atan2(dz, dx) * 8) * 1.4 : 0;
        if (d > r + cornerNoise) continue;

        const isEdge = d >= r - 2;
        if (y === 5 || y === 11 || y === 18) {
          g.set(x, y, z, isEdge ? 0x9aa3ad : baseStone(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, baseStone(x, y, z), 'stone');
        }
      }
    }
  }

  // Snowdrifts & frost-rime packed onto foundation step ledges (especially windward -Z/-X)
  for (let z = 6; z < dimZ - 6; z += 1) {
    for (let x = 6; x < dimX - 6; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = octDist(dx, dz);
      const windFactor = (dz < 8 ? 0.35 : 0) + (dx < 8 ? 0.25 : 0);
      if (d >= 52 && d <= 60) {
        const h = Math.round(6 + windFactor * 6 + 2 * Math.sin((x >> 2) * 0.7 - (z >> 2) * 0.6));
        if (h > 6 && (windFactor > 0 || hash3(x >> 2, 6, z >> 2, 13) > 0.35)) {
          g.box(x, 6, z, x, h, z, snowPaint, 'snow');
        }
      }
      if (d >= 46 && d <= 54 && (windFactor > 0.15 || hash3(x >> 2, 12, z >> 2, 19) > 0.48)) {
        g.set(x, 12, z, snowPaint(x, 12, z), 'snow');
        if (hash3(x >> 2, 13, z >> 2, 29) > 0.55) g.set(x, 13, z, icePaint(x, 13, z), 'ice');
      }
    }
  }

  // 2. Battered octagonal granite bastion shaft (y = 19..76) with buttress ribs, niches & iron collars
  for (let y = 19; y <= 76; y += 1) {
    const t = (y - 19) / 57;
    const r = 44 - t * 9.5; // tapers cleanly from 44 -> 34.5
    for (let z = 16; z < dimZ - 16; z += 1) {
      for (let x = 16; x < dimX - 16; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = octDist(dx, dz);
        if (d > r) continue;

        // Recessed vertical rune-carved relief panels on cardinal sides (excluding +Z ladder face)
        const inCardinalNiche =
          y >= 28 && y <= 62 &&
          ((Math.abs(dz) <= 7 && Math.abs(dx) >= r - 2.5) ||
            (Math.abs(dx) <= 7 && dz < -(r - 2.5)));
        if (inCardinalNiche) continue;

        // Raised bevel corner quoins on the 8 octagon vertices
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const isCorner = Math.abs(ax - az * 0.414) < 3.2 || Math.abs(az - ax * 0.414) < 3.2;
        const isBand = (y === 39 || y === 40 || y === 64 || y === 65);
        if (isBand && d >= r - 2.2) {
          g.set(x, y, z, forgedIron, 'forged_metal');
        } else if (isCorner && d >= r - 3.0) {
          g.set(x, y, z, (Math.floor(y / 6) & 1) === 0 ? 0x8d95a0 : 0x777f8b, 'ashlar');
        } else {
          const col = ax > az ? graniteZY(x, y, z) : graniteXY(x, y, z);
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }

    // Brass rivets around the forged-iron tightening bands
    if (y === 39 || y === 64) {
      const rr = Math.round(r + 0.6);
      for (let a = 0; a < 16; a += 1) {
        const ang = (a / 16) * Math.PI * 2 + 0.19;
        const rx = Math.round(cx + Math.cos(ang) * rr);
        const rz = Math.round(cz + Math.sin(ang) * rr);
        g.set(rx, y, rz, brassBand, 'brass');
        g.set(rx, y + 1, rz, brassBand, 'brass');
      }
    }
  }

  // Carved glowing frost-rune sigil strips inset inside the 3 recessed bastion niches (-X, +X, -Z)
  for (const [nx, nz] of [[-1, 0], [1, 0], [0, -1]]) {
    for (let y = 32; y <= 58; y += 1) {
      const t = (y - 19) / 57;
      const nr = Math.floor(44 - t * 9.5) - 3;
      const px = cx + nx * nr;
      const pz = cz + nz * nr;
      const runeCol = (y % 5 === 0) ? 0x7ef7eb : 0x2ec7c4;
      g.set(px, y, pz, runeCol, 'emissive_rune');
      if (y === 45 || y === 36 || y === 54) {
        if (nx !== 0) {
          g.set(px, y, pz - 3, runeCol, 'emissive_rune');
          g.set(px, y, pz + 3, runeCol, 'emissive_rune');
          g.set(px, y + 1, pz - 2, runeCol, 'emissive_rune');
          g.set(px, y + 1, pz + 2, runeCol, 'emissive_rune');
          g.set(px, y + 2, pz - 1, runeCol, 'emissive_rune');
          g.set(px, y + 2, pz + 1, runeCol, 'emissive_rune');
        } else {
          g.set(px - 3, y, pz, runeCol, 'emissive_rune');
          g.set(px + 3, y, pz, runeCol, 'emissive_rune');
          g.set(px - 2, y + 1, pz, runeCol, 'emissive_rune');
          g.set(px + 2, y + 1, pz, runeCol, 'emissive_rune');
          g.set(px - 1, y + 2, pz, runeCol, 'emissive_rune');
          g.set(px + 1, y + 2, pz, runeCol, 'emissive_rune');
        }
      }
    }
  }

  // 3. Flared corbeled bastion crown deck (y = 75..93) with frost-rime ledges & icicles
  for (let y = 75; y <= 93; y += 1) {
    const r = y < 80 ? 35 + (y - 75) * 1.4 : y < 87 ? 42 + (y - 80) * 0.65 : 46;
    for (let z = 14; z < dimZ - 14; z += 1) {
      for (let x = 14; x < dimX - 14; x += 1) {
        const d = octDist(x - cx, z - cz);
        if (d > r) continue;
        // Leave inner hearth basin slightly recessed at y = 93
        if (y === 93 && d < 36) continue;
        const isRim = d >= r - 2.5;
        g.set(x, y, z, y >= 92 ? ashlarXZ(x, y, z) : (isRim ? 0x8d95a0 : graniteXY(x, y, z)), 'ashlar');
      }
    }
  }

  // 16 granite corbel brackets supporting the flaring overhang
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    for (let y = 72; y <= 84; y += 1) {
      const rr = 34 + (y - 72) * 0.92;
      const bx = Math.round(cx + dx * rr);
      const bz = Math.round(cz + dz * rr);
      g.box(bx - 1, y, bz - 1, bx + 1, y, bz + 1, 0x929aa5, 'ashlar');
    }
  }

  // Crenellated corner parapet merlons on the 4 diagonal bastion corners (leave +Z ladder entry open)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const mx = cx + sx * 29;
    const mz = cz + sz * 29;
    g.box(mx - 6, 94, mz - 6, mx + 6, 102, mz + 6, graniteXY, 'ashlar');
    g.box(mx - 7, 102, mz - 7, mx + 7, 104, mz + 7, 0x9da6b1, 'ashlar');
    g.box(mx - 6, 105, mz - 6, mx + 6, 106, mz + 6, snowPaint, 'snow');
  }

  // Frost-rime snow lip & hanging icicles clinging around the bastion crown overhang
  for (let a = 0; a < 72; a += 1) {
    const ang = (a / 72) * Math.PI * 2;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    // Find exact octagon edge radius along ray
    const maxC = Math.max(Math.abs(dirX), Math.abs(dirZ), (Math.abs(dirX) + Math.abs(dirZ)) * 0.70710678);
    const edgeR = 45.5 / maxC;
    const ex = Math.round(cx + dirX * edgeR);
    const ez = Math.round(cz + dirZ * edgeR);
    // Skip right over the ladder exit on +Z
    if (ez > cz + 38 && Math.abs(ex - cx) < 10) continue;

    g.set(ex, 94, ez, snowPaint(ex, 94, ez), 'snow');
    if (a % 3 === 0) g.set(ex, 95, ez, icePaint(ex, 95, ez), 'ice');
    if (hash3(ex, 86, ez, 67) > 0.36) {
      const len = 3 + Math.floor(hash3(ex, 85, ez, 71) * 8);
      for (let d = 1; d <= len; d += 1) {
        g.set(ex, 86 - d, ez, icePaint(ex, 86 - d, ez), 'ice');
      }
    }
  }

  // 4. Riveted iron ladder rungs climbing +Z face flush onto the bastion deck!
  const ladX0 = cx - 7;
  const ladX1 = cx + 7;
  for (let y = 2; y <= 102; y += 1) {
    const wallZ = y <= 18
      ? cz + (y <= 5 ? 60 : y <= 11 ? 54 : 48)
      : y <= 76
        ? cz + Math.round(44 - ((y - 19) / 57) * 9.5)
        : cz + (y < 80 ? 35 + Math.round((y - 75) * 1.4) : y < 87 ? 42 + Math.round((y - 80) * 0.65) : 46);
    const railZ = wallZ + 3;
    // Vertical iron side stringers
    g.box(ladX0, y, railZ, ladX0 + 1, y, railZ + 1, forgedIron, 'forged_metal');
    g.box(ladX1 - 1, y, railZ, ladX1, y, railZ + 1, forgedIron, 'forged_metal');
    // Deep standoff wall anchor brackets & brass rivets every 10 vox
    if (y <= 92 && y % 10 === 2) {
      g.box(ladX0, y, wallZ - 4, ladX0 + 1, y + 1, railZ, forgedIron, 'forged_metal');
      g.box(ladX1 - 1, y, wallZ - 4, ladX1, y + 1, railZ, forgedIron, 'forged_metal');
      g.set(ladX0, y, railZ + 2, brassBand, 'brass');
      g.set(ladX1, y, railZ + 2, brassBand, 'brass');
    }
    // Horizontal anti-slip iron rungs every 8 vox
    if (y >= 8 && y <= 94 && (y - 8) % 8 === 0) {
      g.box(ladX0 + 1, y, railZ, ladX1 - 1, y + 1, railZ + 1, brightIron, 'iron');
    }
  }
  // Neat low curved grab rails arching right onto the bastion deck floor
  for (const lx of [ladX0, ladX1 - 1]) {
    strand(g, [[lx, 102, cz + 49], [lx, 104, cz + 44], [lx, 93, cz + 42]], forgedIron, 0.9, 'forged_metal');
  }

  // 5. Forged-iron wind-baffle brazier pedestal & open grate basket (y = 93..136)
  // Heavy ashlar fire-ring base pad sitting in the crown deck
  for (let y = 93; y <= 98; y += 1) {
    const r = y <= 95 ? 24 : 21;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (octDist(dx, dz) <= r) {
          g.set(cx + dx, y, cz + dz, y === 98 ? forgedIron : ashlarXZ(cx + dx, y, cz + dz), y === 98 ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }

  // 4 splayed wrought-iron claw legs bolted to the fire-ring supporting the flared bowl
  for (let li = 0; li < 4; li += 1) {
    const ang = (li / 4) * Math.PI * 2 + Math.PI * 0.25;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    strand(g, [
      [cx + dx * 20, 96, cz + dz * 20],
      [cx + dx * 15, 102, cz + dz * 15],
      [cx + dx * 26, 114, cz + dz * 26],
    ], forgedIron, 2.0, 'forged_metal');
    g.box(
      Math.round(cx + dx * 21) - 1,
      97,
      Math.round(cz + dz * 21) - 1,
      Math.round(cx + dx * 21) + 1,
      99,
      Math.round(cz + dz * 21) + 1,
      brassBand,
      'brass'
    );
  }

  // Solid iron ash-pan bowl bottom (y = 102..108)
  for (let y = 102; y <= 108; y += 1) {
    const r = 13 + (y - 102) * 1.9;
    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && (y <= 105 || d >= r - 2.6)) {
          g.set(cx + dx, y, cz + dz, forgedIron, 'forged_metal');
        }
      }
    }
  }

  // Riveted horizontal brazier hoop bands (y = 113, y = 123)
  for (const [hy, hr] of [[113, 25], [123, 30]]) {
    for (let a = 0; a < 96; a += 1) {
      const ang = (a / 96) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(ang) * hr);
      const rz = Math.round(cz + Math.sin(ang) * hr);
      g.box(rx - 1, hy, rz - 1, rx + 1, hy + 2, rz + 1, forgedIron, 'forged_metal');
      if (a % 8 === 0) g.set(rx, hy + 1, rz, brassBand, 'brass');
    }
  }

  // 16 open radial forged-iron rib bars curving up from ash-pan bowl to upper rim
  for (let ri = 0; ri < 16; ri += 1) {
    const ang = (ri / 16) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    strand(g, [
      [cx + dx * 18, 105, cz + dz * 18],
      [cx + dx * 25, 113, cz + dz * 25],
      [cx + dx * 30, 124, cz + dz * 30],
    ], brightIron, 1.0, 'iron');
  }

  // 3 dramatic tall curved iron wind-baffle shield fins rising around windward azimuths to y = 138
  for (const centerAng of [-Math.PI * 0.65, Math.PI * 0.92, -Math.PI * 0.12]) {
    for (let y = 122; y <= 138; y += 1) {
      const t = (y - 122) / 16;
      const arcSpan = 0.56 - t * 0.24;
      const rr = 30.5 - t * 3.5;
      for (let s = -14; s <= 14; s += 1) {
        const ang = centerAng + (s / 14) * arcSpan;
        const bx = Math.round(cx + Math.cos(ang) * rr);
        const bz = Math.round(cz + Math.sin(ang) * rr);
        const isEdge = Math.abs(s) >= 12 || y === 138;
        g.set(bx, y, bz, isEdge ? brassBand : forgedIron, isEdge ? 'brass' : 'forged_metal');
        const ix = Math.round(cx + Math.cos(ang) * (rr - 1.2));
        const iz = Math.round(cz + Math.sin(ang) * (rr - 1.2));
        g.set(ix, y, iz, forgedIron, 'forged_metal');
      }
    }
  }

  // 6. Stacked copper-salt encrusted logs cradled prominently inside the open brazier basket
  const logSpecs = [
    { a: [-22, 111, -10], b: [20, 121, 12], r: 3.3 },
    { a: [20, 111, -14], b: [-18, 122, 16], r: 3.1 },
    { a: [-6, 112, -23], b: [10, 123, 19], r: 3.0 },
    { a: [-21, 115, 8], b: [16, 125, -13], r: 2.8 },
    { a: [13, 116, 20], b: [-14, 126, -15], r: 2.7 },
  ];
  for (const lg of logSpecs) {
    g.sculptCapsule(
      { x: cx + lg.a[0], y: lg.a[1], z: cz + lg.a[2] },
      { x: cx + lg.b[0], y: lg.b[1], z: cz + lg.b[2] },
      lg.r,
      lg.r * 0.85,
      {
        matKey: 'timber',
        colorFn: (x, y, z) => charredLog(x, y, z),
      }
    );
    // Vivid turquoise-verdigris copper-salt mineral crust visible from side and top-down
    const tList = [0.22, 0.52, 0.82];
    for (const tk of tList) {
      const mx = Math.round(cx + lg.a[0] + (lg.b[0] - lg.a[0]) * tk);
      const my = Math.round(lg.a[1] + (lg.b[1] - lg.a[1]) * tk + 1.8);
      const mz = Math.round(cz + lg.a[2] + (lg.b[2] - lg.a[2]) * tk);
      g.ellipsoid(mx, my, mz, 3.8, 2.0, 3.8, tk === 0.52 ? 0x56c7b2 : copperSalt, 'brass');
    }
  }

  // Glowing turquoise-blue ember bed beneath the logs (quantized 3-step palette for clean greedy meshing)
  const emberPal = [0x169aa8, 0x4ee6e0, 0xbafffb];
  g.ellipsoid(cx, 111, cz, 19, 4.5, 19, (x, y, z) => {
    const r = Math.min(0.99, Math.hypot(x - cx, z - cz) / 19);
    return emberPal[Math.max(0, Math.min(2, Math.floor((1 - r) * 3)))];
  }, 'emissive_rune');

  // 7. Signature luminous Frostgate blue-teal curling flame soaring to y = 172 (5.40m!)
  const flameTongues = [
    // Primary central soaring blue-teal vortex spire
    {
      pts: [
        [cx, 114, cz, 14.0],
        [cx + 2, 126, cz - 1, 11.2],
        [cx + 5, 140, cz + 2, 7.6],
        [cx + 1, 155, cz + 1, 4.4],
        [cx + 4, 172, cz + 2, 1.3],
      ],
    },
    // Swirling outer secondary flame licks leaning with alpine wind (+X/+Z)
    {
      pts: [
        [cx - 8, 115, cz + 5, 7.5],
        [cx - 5, 128, cz + 7, 5.4],
        [cx + 1, 143, cz + 6, 3.1],
        [cx + 5, 156, cz + 8, 1.2],
      ],
    },
    {
      pts: [
        [cx + 10, 115, cz - 5, 7.2],
        [cx + 12, 127, cz - 2, 5.1],
        [cx + 14, 140, cz + 2, 2.9],
        [cx + 17, 151, cz + 4, 1.2],
      ],
    },
    {
      pts: [
        [cx - 5, 116, cz - 9, 6.8],
        [cx - 2, 129, cz - 7, 4.8],
        [cx + 2, 142, cz - 3, 2.8],
        [cx + 4, 153, cz - 1, 1.1],
      ],
    },
    {
      pts: [
        [cx + 5, 117, cz + 9, 6.6],
        [cx + 7, 130, cz + 9, 4.5],
        [cx + 9, 141, cz + 10, 2.6],
        [cx + 12, 149, cz + 11, 1.1],
      ],
    },
  ];

  const flamePal = [0x0c5e8a, 0x16a8b8, 0x3fd8d8, 0x63f5ea, 0xe8ffff];
  for (const tongue of flameTongues) {
    const spine = tongue.pts.map(([x, y, z, r]) => ({
      x,
      y,
      z,
      rx: r,
      ry: r * 1.15,
      rz: r,
    }));
    g.sculptTaperedSpine(spine, {
      matKey: 'emissive_rune',
      stepsPerSeg: 14,
      colorFn: (x, y, z, globalT, dx, dy, dz) => {
        const radial = Math.min(1, Math.hypot(dx, dz));
        // Core is incandescent icy white-aqua, edges rich Frostgate teal-sapphire (quantized 5-band palette)
        const coreMix = Math.max(0, Math.min(0.999, 1 - radial * 0.72 - globalT * 0.42));
        return flamePal[Math.floor(coreMix * flamePal.length)];
      },
    });
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return resampleToCanonicalGrid(g, VS);
}

/**
 * Forward-maps voxels onto a crisp 0.04m micro-voxel grid while keeping exact
 * world-meter bounds, 6-connected ladder rungs/bars/icicles, and glowing runes.
 */
function resampleToCanonicalGrid(src, targetVs) {
  const ratio = src.voxelSizeMeters / targetVs;
  const outX = Math.max(1, Math.ceil(src.dimX * ratio));
  const outY = Math.max(1, Math.ceil(src.dimY * ratio));
  const outZ = Math.max(1, Math.ceil(src.dimZ * ratio));
  const dst = new VoxelCraftGrid(outX, outY, outZ, {
    voxelSizeMeters: targetVs,
    materialKeys: src.materialKeys,
  });
  const prioByKey = {
    emissive_rune: 9,
    brass: 8,
    forged_metal: 7,
    iron: 6,
    ice: 5,
    snow: 4,
    timber: 3,
    ashlar: 2,
    stone: 1,
  };
  const matPrio = [0];
  for (let i = 0; i < src.materialKeys.length; i += 1) {
    matPrio.push(prioByKey[src.materialKeys[i]] ?? 1);
  }
  const dstLen = outX * outY * outZ;
  const bestPrio = new Uint8Array(dstLen);
  const srcStrideY = src.dimX * src.dimZ;
  const dstStrideY = outX * outZ;
  const cells = src.cells;
  const dCells = dst.cells;
  for (let y = 0; y < src.dimY; y += 1) {
    const ty = Math.min(outY - 1, Math.floor(y * ratio));
    const syBase = y * srcStrideY;
    const dyBase = ty * dstStrideY;
    for (let z = 0; z < src.dimZ; z += 1) {
      const tz = Math.min(outZ - 1, Math.floor(z * ratio));
      const szBase = syBase + z * src.dimX;
      const dzBase = dyBase + tz * outX;
      for (let x = 0; x < src.dimX; x += 1) {
        const v = cells[szBase + x];
        if (!v) continue;
        const tx = Math.min(outX - 1, Math.floor(x * ratio));
        const di = dzBase + tx;
        const mId = (v >>> 24) & 0xff;
        const p = matPrio[mId] || 1;
        if (dCells[di] === 0 || p > bestPrio[di]) {
          dCells[di] = v;
          bestPrio[di] = p;
        }
      }
    }
  }
  dst.pruneFloatingVoxels({ policy: 'ground' });
  return dst;
}

export const entry = {
  id: entryId,
  name: 'Frostgate Copper-Salt Signal Brazier',
  category: 'building',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    style: 'frostgate_signal_brazier',
  }),
  buildVisual: build,
  build,
};

export function build(ctx = {}) {
  const g = buildGrid();
  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;
export const entries = [entry];
export default build;
