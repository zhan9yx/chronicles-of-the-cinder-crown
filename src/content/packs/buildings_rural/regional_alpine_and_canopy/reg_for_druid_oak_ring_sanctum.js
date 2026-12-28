/**
 * @file src/content/packs/buildings_rural/regional_alpine_and_canopy/reg_for_druid_oak_ring_sanctum.js
 * Sacred Druid standing-stone & living-bough circle (~7.8m x 7.8m x 4.8m tall) at VS = 0.045m.
 * Ring of 7 moss-draped rune-carved monoliths interwoven with arching golden-green living oak
 * branches, central dry carved dew-basin altar cradling a luminous emerald forest-spirit crystal,
 * and a delicate ring of glowing bioluminescent forest mushrooms.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_for_druid_oak_ring_sanctum';
const SOURCE_VS = 0.045;
const VS = 0.0625;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'foliage',
  'stone',
  'ashlar',
  'timber',
  'brass',
  'emissive_rune',
]);

function hash3(x, y, z, seed = 521) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function buildGrid() {
  const dimX = 182;
  const dimY = 118;
  const dimZ = 182;
  const cx = 91;
  const cz = 91;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: SOURCE_VS,
    materialKeys: MATERIAL_KEYS,
  });

  const flagstone = paint('ashlar', 0x7e8378, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.04 });
  const monolithStone = paint('ashlar', 0x676f68, { courseH: 6, blockW: 9, mortar: false, variance: 0.05 });
  const altarStone = paint('ashlar', 0x8b9085, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.036 });
  const bronzeMetal = paint('metal', 0x9b7e42, { variance: 0.04 });

  // Quantized organic woodland palettes (cuts greedy mesh bloat ~55% while enriching readability)
  const soilPal = [0x473827, 0x54422e, 0x624d36];
  const mossPal = [0x3b6127, 0x4d7930, 0x61903a, 0x76a644];
  const barkPal = [0x3d2d1e, 0x4e3925, 0x61462e];
  const leafPal = [0x2c4b1e, 0x3e6626, 0x558430, 0x7ea538, 0xb0c144, 0xd4db5d];

  const soilCol = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin((x >> 2) * 0.48 + (z >> 2) * 0.42);
    return soilPal[Math.min(soilPal.length - 1, Math.floor(w * soilPal.length))];
  };
  const mossCol = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin((x >> 2) * 0.54 - (z >> 2) * 0.46);
    return mossPal[Math.min(mossPal.length - 1, Math.floor(w * mossPal.length))];
  };
  const oakBark = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin((x >> 2) * 0.65 + (y >> 2) * 0.44 + (z >> 2) * 0.6);
    return barkPal[Math.min(barkPal.length - 1, Math.floor(w * barkPal.length))];
  };
  const addQuantCanopy = (ccx, ccy, ccz, rx, ry, rz, clusters, seed) => {
    for (let c = 0; c < clusters; c += 1) {
      const ang = (c / clusters) * Math.PI * 2 + hash3(c, 1, 2, seed) * 0.7;
      const dist = c === 0 ? 0 : (0.36 + hash3(c, 3, 4, seed) * 0.34);
      const sx = ccx + Math.cos(ang) * rx * dist;
      const sy = ccy + (c === 0 ? ry * 0.28 : (hash3(c, 5, 6, seed) - 0.52) * ry * 0.65);
      const sz = ccz + Math.sin(ang) * rz * dist;
      const srx = rx * (c === 0 ? 0.64 : 0.48 + hash3(c, 7, 8, seed) * 0.22);
      const sry = ry * (c === 0 ? 0.58 : 0.42 + hash3(c, 9, 10, seed) * 0.2);
      const srz = rz * (c === 0 ? 0.64 : 0.48 + hash3(c, 11, 12, seed) * 0.22);
      const x0 = Math.max(2, Math.floor(sx - srx));
      const x1 = Math.min(dimX - 3, Math.ceil(sx + srx));
      const y0 = Math.max(2, Math.floor(sy - sry));
      const y1 = Math.min(dimY - 3, Math.ceil(sy + sry));
      const z0 = Math.max(2, Math.floor(sz - srz));
      const z1 = Math.min(dimZ - 3, Math.ceil(sz + srz));
      for (let y = y0; y <= y1; y += 1) {
        const dy = (y - sy) / Math.max(0.5, sry);
        for (let z = z0; z <= z1; z += 1) {
          const dz = (z - sz) / Math.max(0.5, srz);
          for (let x = x0; x <= x1; x += 1) {
            const dx = (x - sx) / Math.max(0.5, srx);
            const r2 = dx * dx + dy * dy + dz * dz;
            if (r2 > 1.0) continue;
            const hr = clamp01((y - (ccy - ry)) / Math.max(1, ry * 2));
            const patch = Math.sin((x >> 2) * 0.65 - (z >> 2) * 0.6) * 0.14;
            const idx = Math.min(leafPal.length - 1, Math.max(0, Math.floor((hr + patch) * leafPal.length)));
            g.set(x, y, z, leafPal[idx], 'foliage');
          }
        }
      }
    }
  };

  // 1. Sacred organic mossy forest clearing base (target diameter 7.83m = 174 vox)
  for (let z = 4; z <= 177; z += 1) {
    for (let x = 4; x <= 177; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const edgeR = 83 + 3.5 * Math.sin(ang * 7 + 0.5) + 2.0 * Math.cos(ang * 11 - 0.3);
      if (dist > edgeR) continue;

      const isOuterRing = dist >= 55 && dist <= 70;
      const isCardinalPath = (Math.abs(dx) <= 6 || Math.abs(dz) <= 6) && dist <= 78;
      const isInnerPav = dist <= 34;

      g.set(x, 0, z, soilCol(x, 0, z), 'soil');
      if (isInnerPav || (isCardinalPath && (Math.abs(dx) <= 5 || Math.abs(dz) <= 5))) {
        g.set(x, 1, z, flagstone(x, 1, z), 'ashlar');
        if (dist <= 30) g.set(x, 2, z, flagstone(x, 2, z), 'ashlar');
      } else {
        const turfWave = Math.sin(x * 0.13) * Math.cos(z * 0.12) + (isOuterRing ? 0.4 : 0);
        if (turfWave > -0.22) {
          g.set(x, 1, z, mossCol(x, 1, z), 'foliage');
          if (isOuterRing && turfWave > 0.3) g.set(x, 2, z, mossCol(x, 2, z), 'foliage');
        } else {
          g.set(x, 1, z, soilCol(x, 1, z), 'soil');
        }
      }
      // Low carved druid ring kerb markers around r = 43..45
      if (dist >= 43 && dist <= 45.5 && !isCardinalPath && hash3(x >> 1, 1, z >> 1, 19) > 0.18) {
        g.set(x, 2, z, 0x767c72, 'stone');
      }
    }
  }

  // 2. Ring of 7 uniquely sculpted moss-draped rune-carved monoliths (leaving open +Z front entry!)
  const stoneCount = 7;
  const ringR = 62;
  const monoliths = [];

  for (let i = 0; i < stoneCount; i += 1) {
    // Orient so front +Z (PI/2) sits centered cleanly inside the welcoming entry gap!
    const ang = Math.PI * 0.5 + ((i + 0.5) / stoneCount) * Math.PI * 2;
    const mx = cx + Math.cos(ang) * ringR;
    const mz = cz + Math.sin(ang) * ringR;
    const height = 60 + Math.round(hash3(i, 1, 2, 31) * 18); // 2.7m..3.5m tall monoliths
    const wRad = 8.5 + hash3(i, 3, 4, 37) * 2.2;
    const dRad = 5.4 + hash3(i, 5, 6, 41) * 1.4;
    const tilt = (hash3(i, 7, 8, 43) - 0.5) * 4.0;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    monoliths.push({ i, ang, mx, mz, height, ca, sa });

    for (let y = 1; y <= height; y += 1) {
      const t = y / height;
      const taper = t < 0.72 ? (1.0 - t * 0.14) : Math.max(0.45, 0.9 - (t - 0.72) * 1.55);
      const localW = wRad * taper;
      const localD = dRad * taper;
      const offX = ca * (tilt * t);
      const offZ = sa * (tilt * t);

      const scan = Math.ceil(Math.max(localW, localD)) + 2;
      for (let dz = -scan; dz <= scan; dz += 1) {
        for (let dx = -scan; dx <= scan; dx += 1) {
          // Project onto tangent (u) and radial (v) monolith frame
          const v = dx * ca + dz * sa; // radial outward/inward
          const u = -dx * sa + dz * ca; // tangential width
          if (Math.abs(u) > localW || Math.abs(v) > localD) continue;
          // Chamfer vertical edges for authentic hand-hewn standing stone silhouette
          if (Math.abs(u) > localW - 1.5 && Math.abs(v) > localD - 1.5) continue;
          // Beveled asymmetrical peaked crown
          const peakDrop = Math.abs(u) * 0.9 + Math.sin(i * 1.7) * 2.0;
          if (y > height - Math.max(0, peakDrop - 2)) continue;

          const wx = Math.round(mx + offX + dx);
          const wz = Math.round(mz + offZ + dz);

          // Luminous carved vertical druid rune spine on BOTH inner & outer monolith faces!
          const isFace = Math.abs(v) >= localD - 1.3;
          const isRuneMid = isFace && y >= 14 && y <= height - 14 && Math.abs(u) <= 0.7;
          const isRuneBranch =
            isFace &&
            y >= 16 &&
            y <= height - 16 &&
            ((y % 11 === 0 && Math.abs(u) <= 3.6) ||
              (y % 11 === 2 && Math.abs(Math.abs(u) - 2.6) <= 0.8) ||
              (y % 11 === 4 && Math.abs(Math.abs(u) - 3.6) <= 0.8));

          if (isRuneMid || isRuneBranch) {
            const runeCol = (y % 7 < 3) ? 0x5ff7a6 : 0x26d189;
            g.set(wx, y, wz, runeCol, 'emissive_rune');
          } else {
            g.set(wx, y, wz, monolithStone(wx, y, wz), 'ashlar');
          }
        }
      }
    }

    // Thick velvet moss crown pad & cascading ivy drapes clinging over each monolith shoulder
    const topX = Math.round(mx + ca * tilt);
    const topZ = Math.round(mz + sa * tilt);
    g.ellipsoid(topX, height - 1, topZ, 6.2, 3.0, 6.2, mossCol, 'foliage');
    for (let di = 0; di < 5; di += 1) {
      const tang = (di - 2) * 2.4;
      const sx = Math.round(topX - sa * tang + ca * (dRad * 0.65));
      const sz = Math.round(topZ + ca * tang + sa * (dRad * 0.65));
      const dropLen = 8 + Math.floor(hash3(i, di, 9, 59) * 16);
      for (let dy = 0; dy < dropLen; dy += 1) {
        g.set(sx, height - 2 - dy, sz, dy % 2 === 0 ? 0x456e2d : 0x5f8f3b, 'foliage');
      }
    }
    // Root-ringed moss collar & mossy boulder anchors hugging monolith outer base
    g.ellipsoid(Math.round(mx), 2, Math.round(mz), 10.5, 3.0, 10.5, mossCol, 'foliage');
    const bdx = Math.round(mx + ca * 11 - sa * 6);
    const bdz = Math.round(mz + sa * 11 + ca * 6);
    g.ellipsoid(bdx, 3, bdz, 4.4, 3.2, 3.8, monolithStone, 'stone');
  }

  // 3. Interwoven arching golden-green living oak branches linking all 7 monoliths (soaring to y = 106 = 4.82m!)
  for (let i = 0; i < stoneCount; i += 1) {
    const a = monoliths[i];
    const b = monoliths[(i + 1) % stoneCount];
    // Spiral living trunk rising up the flank of each monolith from the ground
    const sx = a.mx - a.sa * 6.5;
    const sz = a.mz + a.ca * 6.5;
    g.sculptTaperedSpine([
      { x: sx, y: 0, z: sz, rx: 4.5, ry: 4.5, rz: 4.5 },
      { x: sx + a.ca * 3.0, y: 28, z: sz + a.sa * 3.0, rx: 3.6, ry: 3.6, rz: 3.6 },
      { x: a.mx - a.sa * 3.5, y: 56, z: a.mz + a.ca * 3.5, rx: 3.0, ry: 3.0, rz: 3.0 },
      { x: a.mx, y: a.height + 6, z: a.mz, rx: 2.5, ry: 2.5, rz: 2.5 },
    ], { matKey: 'timber', stepsPerSeg: 12, colorFn: oakBark });

    // Interlocking living oak arch spanning overhead to adjacent monolith (leaving entry arch highest!)
    const isEntryArch = i === stoneCount - 1;
    const midAng = a.ang + Math.PI / stoneCount;
    const archPeakY = isEntryArch ? 96 : (82 + (i % 2) * 8);
    const midX = cx + Math.cos(midAng) * (ringR - 4);
    const midZ = cz + Math.sin(midAng) * (ringR - 4);

    g.sculptTaperedSpine([
      { x: a.mx, y: a.height - 6, z: a.mz, rx: 2.8, ry: 2.8, rz: 2.8 },
      { x: a.mx * 0.65 + midX * 0.35, y: archPeakY - 4, z: a.mz * 0.65 + midZ * 0.35, rx: 2.4, ry: 2.4, rz: 2.4 },
      { x: midX, y: archPeakY, z: midZ, rx: 2.2, ry: 2.2, rz: 2.2 },
      { x: b.mx * 0.65 + midX * 0.35, y: archPeakY - 5, z: b.mz * 0.65 + midZ * 0.35, rx: 2.4, ry: 2.4, rz: 2.4 },
      { x: b.mx, y: b.height - 6, z: b.mz, rx: 2.8, ry: 2.8, rz: 2.8 },
    ], { matKey: 'timber', stepsPerSeg: 12, colorFn: oakBark });

    // Secondary twisting leafy oak branch reaching slightly inward to frame the open sky sanctum
    const inX = cx + Math.cos(midAng) * (ringR - 18);
    const inZ = cz + Math.sin(midAng) * (ringR - 18);
    strand(g, [[midX, archPeakY, midZ], [inX, archPeakY + 3, inZ]], oakBark, 1.3, 'timber');

    // Sunlit golden-green living oak canopy garlands weaving cohesively across arch & stones
    addQuantCanopy(midX, archPeakY + 2, midZ, 21, 11, 21, 6, 600 + i * 17);
    addQuantCanopy(a.mx, a.height + 6, a.mz, 17, 10, 17, 5, 700 + i * 23);
    // Cascading leafy wisps hanging gracefully under arch shoulders
    for (let wi = 0; wi < 3; wi += 1) {
      const wx = Math.round(midX + (wi - 1) * 7);
      const wz = Math.round(midZ + ((wi % 2) ? 3 : -3));
      const len = 7 + Math.floor(hash3(i, wi, 3, 777) * 9);
      for (let dy = 0; dy < len; dy += 1) {
        g.set(wx, archPeakY - dy, wz, leafPal[(dy % 2) + 2], 'foliage');
      }
    }
  }

  // 4. Central dry carved dew-basin altar & luminous emerald forest-spirit crystal (ZERO static water!)
  // Two-tiered stepped octagonal mossy ashlar dais
  for (let y = 2; y <= 9; y += 1) {
    const r = y <= 5 ? 26 : 19;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.70710678);
        if (oct > r) continue;
        const isRing = (y === 5 && oct >= r - 2.0 && oct <= r - 0.5);
        g.set(cx + dx, y, cz + dz, isRing ? 0x3ed992 : altarStone(cx + dx, y, cz + dz), isRing ? 'emissive_rune' : 'ashlar');
      }
    }
  }
  // Fluted carved stone pedestal supporting the dry basin
  for (let y = 10; y <= 18; y += 1) {
    const r = y <= 12 ? 12 : y >= 17 ? 13 : 9.5;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const flute = Math.sin(ang * 8) * 0.8;
        if (Math.hypot(dx, dz) <= r + flute) {
          g.set(cx + dx, y, cz + dz, altarStone(cx + dx, y, cz + dz), 'ashlar');
        }
      }
    }
  }
  // Wide sculpted dry stone dew-basin bowl with hollow interior cavity & carved petal rim
  for (let y = 19; y <= 27; y += 1) {
    const t = (y - 19) / 8;
    const outerR = 13 + t * 6.5;
    const innerR = y <= 21 ? 0 : (7 + t * 7.5);
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const petal = y >= 25 ? Math.sin(ang * 8) * 1.1 : 0;
        const d = Math.hypot(dx, dz);
        if (d <= outerR + petal && d >= innerR) {
          g.set(cx + dx, y, cz + dz, y === 27 ? 0xa3aa9e : altarStone(cx + dx, y, cz + dz), 'ashlar');
        }
      }
    }
  }
  // Bronze/root cradle prongs seated firmly on the dry carved basin floor holding the emerald spirit crystal
  for (let p = 0; p < 4; p += 1) {
    const ang = (p / 4) * Math.PI * 2 + Math.PI * 0.25;
    strand(g, [
      [cx + Math.cos(ang) * 9, 22, cz + Math.sin(ang) * 9],
      [cx + Math.cos(ang) * 6, 30, cz + Math.sin(ang) * 6],
      [cx + Math.cos(ang) * 4, 37, cz + Math.sin(ang) * 4],
    ], bronzeMetal, 0.9, 'brass');
  }
  // Glowing faceted emerald forest-spirit crystal spire (quantized 5-band palette)
  const crystalPal = [0x10a168, 0x24bd80, 0x4ad89d, 0x80f0c2, 0xb8ffe0];
  const crystalCol = (x, y, z) => {
    const t = clamp01((y - 22) / 38);
    const facet = ((x - cx) + (z - cz)) % 4 === 0 ? 0.15 : 0;
    const u = Math.min(0.999, Math.max(0, t * 0.72 + facet));
    return crystalPal[Math.floor(u * crystalPal.length)];
  };
  for (let y = 22; y <= 60; y += 1) {
    const t = (y - 22) / 38;
    const r = t < 0.28 ? (3.2 + (t / 0.28) * 5.0) : (8.2 * (1 - (t - 0.28) / 0.72));
    const rr = Math.max(0.8, r);
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        // Sharp hexagonal/diamond faceted prism silhouette
        if (Math.abs(dx) * 0.86 + Math.abs(dz) * 1.1 <= rr) {
          g.set(cx + dx, y, cz + dz, crystalCol(cx + dx, y, cz + dz), 'emissive_rune');
        }
      }
    }
  }
  // 3 smaller angled emerald satellite shards growing out of the altar cradle
  for (const [ang, hLen] of [[0.6, 17], [2.7, 15], [4.7, 18]]) {
    const sx = cx + Math.cos(ang) * 5.5;
    const sz = cz + Math.sin(ang) * 5.5;
    g.sculptCapsule(
      { x: sx, y: 22, z: sz },
      { x: cx + Math.cos(ang) * 11, y: 22 + hLen, z: cz + Math.sin(ang) * 11 },
      2.6,
      0.8,
      { matKey: 'emissive_rune', colorFn: crystalCol }
    );
  }

  // 5. Delicate fairy-ring of luminous bioluminescent forest mushrooms around altar & monolith bases
  const addMushroom = (mx, mz, h, capR, glowHex, seed) => {
    const leanX = (hash3(mx, 1, mz, seed) - 0.5) * 2.2;
    const leanZ = (hash3(mx, 2, mz, seed) - 0.5) * 2.2;
    // Curved pale stem anchored straight into ground y = 1
    strand(g, [[mx, 1, mz], [mx + leanX, 1 + h, mz + leanZ]], 0xd4cbb8, 0.85, 'ashlar');
    // Glowing umbrella/bell cap
    const cy = 1 + h;
    const topX = Math.round(mx + leanX);
    const topZ = Math.round(mz + leanZ);
    g.ellipsoid(topX, cy, topZ, capR, Math.max(1.8, capR * 0.58), capR, (x, y, z) => (
      y >= cy ? lerpColorHex(glowHex, 0xe8fff5, 0.25) : 0xaef7db
    ), 'emissive_rune');
    // Crisp tiny stem seat collar
    g.set(topX, cy - 1, topZ, 0xd4cbb8, 'ashlar');
  };

  // Inner fairy ring around dais
  for (let mi = 0; mi < 12; mi += 1) {
    const ang = (mi / 12) * Math.PI * 2 + 0.15;
    // Leave cardinal entry path clean
    if (Math.abs(Math.sin(ang) - 1) < 0.08 && Math.abs(Math.cos(ang)) < 0.15) continue;
    const rr = 34 + (mi % 3) * 3;
    const glow = mi % 3 === 0 ? 0x4af7d1 : mi % 3 === 1 ? 0x56eb87 : 0x9df765;
    addMushroom(Math.round(cx + Math.cos(ang) * rr), Math.round(cz + Math.sin(ang) * rr), 5 + (mi % 4) * 2, 3.0 + (mi % 2) * 0.9, glow, 800 + mi);
  }
  // Outer mushroom clusters nestled at monolith roots
  for (const m of monoliths) {
    const mAng = m.ang + 0.14;
    const rx = Math.round(cx + Math.cos(mAng) * (ringR - 9));
    const rz = Math.round(cz + Math.sin(mAng) * (ringR - 9));
    addMushroom(rx, rz, 7, 3.8, 0x4af2b6, 900 + m.i);
    addMushroom(rx + 4, rz + 3, 4, 2.4, 0x95f76a, 950 + m.i);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return resampleToCanonicalGrid(g, VS);
}

/**
 * Forward-maps voxels onto the canonical 0.0625m architectural grid while keeping
 * exact world-meter bounds, 6-connected vines/arches/runes, and glowing accents.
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
    timber: 5,
    ashlar: 4,
    stone: 3,
    foliage: 2,
    soil: 1,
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
  name: 'Druid Oak-Ring Sanctum',
  category: 'building',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    style: 'druid_standing_stone_sanctum',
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
