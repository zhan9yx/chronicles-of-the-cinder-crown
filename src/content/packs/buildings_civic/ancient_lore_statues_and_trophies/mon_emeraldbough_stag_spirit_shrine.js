/**
 * @file src/content/packs/buildings_civic/ancient_lore_statues_and_trophies/mon_emeraldbough_stag_spirit_shrine.js
 * Emerald Bough Stag Spirit Shrine (`concord_emerald_bough` / `capital_emeraldbough_whitebirch`).
 *
 * Sculpted at VS = 0.04m (~3.2m W x 2.8m D x 4.8m H):
 * - Organic stepped pale-limestone sanctuary plinth wrapped in continuous helical birch roots
 *   and living emerald vines, framed by moss carpets, soil pockets, tiny spring blossoms,
 *   flanking carved standing stones, and a draped ivory prayer sash with brass leaf clasp.
 * - Graceful pale-limestone Woodland Stag Guardian standing proud with three grounded legs
 *   and one heraldic raised foreleg resting firmly on a mossy root-boulder, draped in a lush
 *   living moss collar and gilded brass leaf torc.
 * - Sweeping monumental bronze-and-leaf antlers (every tine >= 2 vox thick for LOD1 survival!)
 *   curving majestically upward to cradle a glowing emerald forest spirit orb held cleanly
 *   inside an open 4-branch gilded bronze leaf cage (100% 6-connected, zero floating parts!).
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static water.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mon_emeraldbough_stag_spirit_shrine';
export const VOXEL_SIZE_METERS = 0.04;
export const POLITY_ID = 'concord_emerald_bough';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'endgrain',
  'foliage',
  'soil',
  'brass',
  'fabric',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 89) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >>> 16) & 255) * mul), 0, 255);
  const g = clamp(Math.round(((hex >>> 8) & 255) * mul), 0, 255);
  const b = clamp(Math.round((hex & 255) * mul), 0, 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function makeHelpers(g) {
  const set = (x, y, z, col, mat, t = 0) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, evalCol(col, ix, iy, iz, t), mat);
  };
  const box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const ax = Math.max(0, Math.round(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
    const ay = Math.max(0, Math.round(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
    const az = Math.max(0, Math.round(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        for (let x = ax; x <= bx; x += 1) {
          g.set(x, y, z, evalCol(col, x, y, z), mat);
        }
      }
    }
  };
  const ellip = (cx, cy, cz, rx, ry, rz, col, mat) => {
    const ix = Math.ceil(rx + 0.5);
    const iy = Math.ceil(ry + 0.5);
    const iz = Math.ceil(rz + 0.5);
    const arx = Math.max(0.5, rx);
    const ary = Math.max(0.5, ry);
    const arz = Math.max(0.5, rz);
    for (let dy = -iy; dy <= iy; dy += 1) {
      for (let dz = -iz; dz <= iz; dz += 1) {
        for (let dx = -ix; dx <= ix; dx += 1) {
          if ((dx * dx) / (arx * arx) + (dy * dy) / (ary * ary) + (dz * dz) / (arz * arz) <= 1.0) {
            set(cx + dx, cy + dy, cz + dz, col, mat);
          }
        }
      }
    }
  };
  const beam = (p0, p1, r0, r1, col, mat) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2.0));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = lerp(r0, r1, t);
      const cur = [Math.round(px), Math.round(py), Math.round(pz)];
      if (prev && r < 1.35) {
        let [qx, qy, qz] = prev;
        while (qx !== cur[0] || qy !== cur[1] || qz !== cur[2]) {
          if (qx !== cur[0]) qx += Math.sign(cur[0] - qx);
          else if (qy !== cur[1]) qy += Math.sign(cur[1] - qy);
          else if (qz !== cur[2]) qz += Math.sign(cur[2] - qz);
          set(qx, qy, qz, col, mat, t);
        }
      }
      if (r <= 0.6) {
        set(cur[0], cur[1], cur[2], col, mat, t);
      } else {
        const ir = Math.ceil(r + 0.3);
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            for (let ox = -ir; ox <= ir; ox += 1) {
              if (Math.hypot(ox, oy, oz) <= r + 0.14) set(cur[0] + ox, cur[1] + oy, cur[2] + oz, col, mat, t);
            }
          }
        }
      }
      prev = cur;
    }
  };
  const polyline = (pts, col, mat) => {
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      beam([a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], col, mat);
    }
  };
  return { set, box, ellip, beam, polyline };
}

function buildGrid() {
  const dimX = 88;
  const dimY = 128;
  const dimZ = 80;
  const cx = 44;
  const cz = 40;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, box, ellip, beam, polyline } = makeHelpers(g);

  // Canonical material palettes
  const limeXY = paint('ashlar', 0xd6d2c5, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.05 });
  const limeXZ = paint('ashlar', 0xe0dcd0, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 });
  const limeShade = paint('ashlar', 0xa8a69a, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const stagStone = (x, y, z) => {
    const vein = Math.sin(x * 0.14 + y * 0.11 + z * 0.13);
    const n = hash3(x, y, z, 37);
    const base = vein > 0.6 ? 0xcfd1c5 : vein < -0.6 ? 0xebe8dc : 0xdedbd0;
    return shadeHex(base, 0.95 + n * 0.08);
  };
  const stagBelly = (x, y, z) => shadeHex(0xebe6d6, 0.95 + hash3(x, y, z, 43) * 0.07);
  const birchBark = (x, y, z) => {
    const band = Math.sin(y * 0.42 + Math.sin(x * 0.25 + z * 0.25));
    return band > 0.62 ? 0x625a4e : shadeHex(0xd4cbb8, 0.94 + hash3(x, y, z, 59) * 0.09);
  };
  const rootWood = paint('timber', 0x6c4f35, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 });
  const endWood = paint('endgrain', 0xb68b5a, { variance: 0.08 });
  const mossDeep = (x, y, z) => shadeHex(0x366832, 0.90 + hash3(x, y, z, 71) * 0.20);
  const mossLight = (x, y, z) => shadeHex(0x5a9642, 0.92 + hash3(x, y, z, 83) * 0.16);
  const leafGold = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe5cb66 : 0xcfb248;
  const soilDark = (x, y, z) => shadeHex(0x4b3a28, 0.88 + hash3(x, y, z, 97) * 0.22);
  const bronze = paint('metal', 0xb88f46, { variance: 0.07 });
  const bronzeBright = paint('metal', 0xd8b25e, { variance: 0.05 });
  const bronzeDark = paint('metal', 0x7e612e, { variance: 0.08 });
  const prayerCloth = paint('silk', 0xdfd9c8, { variance: 0.05 });
  const prayerBorder = paint('silk', 0x45804f, { variance: 0.06 });
  const emeraldGlow = (x, y, z) => {
    const n = hash3(x, y, z, 107);
    if (n > 0.7) return 0xa8ffda;
    if (n > 0.35) return 0x3ee89e;
    return 0x1ca86e;
  };

  // =========================================================================
  // 1. Organic Vine-Wrapped Sanctuary Plinth (y = 0..31)
  // =========================================================================
  // Broad stepped elliptical sanctuary dais (>= 2 vox thick at y = 0 for clean LOD1)
  for (let y = 0; y <= 5; y += 1) {
    const rx = lerp(39, 34, y / 5);
    const rz = lerp(33, 29, y / 5);
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d <= 1.0) {
          const isRimMoss = y === 5 && d > 0.76 && Math.sin(Math.atan2(dz, dx) * 5 + d * 4) > 0.2;
          const isSoil = y >= 4 && d > 0.85 && Math.cos(dx * 0.25 + dz * 0.2) > 0.55;
          if (isSoil) set(cx + dx, y, cz + dz, soilDark, 'soil');
          else if (isRimMoss) set(cx + dx, y, cz + dz, mossDeep, 'foliage');
          else set(cx + dx, y, cz + dz, y === 5 ? limeXZ : limeShade, 'ashlar');
        }
      }
    }
  }
  // Fluted elliptical pale-limestone drum plinth (y = 6..25)
  for (let y = 6; y <= 25; y += 1) {
    const waist = 1 - Math.sin(((y - 6) / 19) * Math.PI) * 0.10;
    const rx = 26 * waist;
    const rz = 21 * waist;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const a = Math.atan2(dz, dx);
        const flute = Math.sin(a * 12) * 0.9;
        const d = Math.hypot(dx / (rx + flute), dz / (rz + flute));
        if (d <= 1.0) {
          set(cx + dx, y, cz + dz, limeXY, 'ashlar');
          // Continuous helical living emerald moss & vine wrap around the stone drum!
          const helix = Math.sin(y * 0.32 + a * 3.0);
          if (d > 0.88 && helix > 0.52) {
            set(cx + dx, y, cz + dz, helix > 0.78 ? mossLight : mossDeep, 'foliage');
          }
        }
      }
    }
  }

  // Sculpted living helical birch-bark roots gripping up from base steps onto the cornice
  for (let k = 0; k < 4; k += 1) {
    const a0 = k * (Math.PI * 0.5) + 0.55;
    const pts = [];
    for (let i = 0; i <= 7; i += 1) {
      const t = i / 7;
      const ang = a0 + t * 0.95;
      const rRad = lerp(31, 24.5, t);
      const y = lerp(3, 27, t);
      pts.push([cx + Math.cos(ang) * rRad, y, cz + Math.sin(ang) * (rRad * 0.84), lerp(2.6, 1.5, t)]);
    }
    polyline(pts, k % 2 === 0 ? birchBark : rootWood, 'timber');
    // Subtle spring moss clusters draped along root junctions
    ellip(pts[2][0], pts[2][1] + 2, pts[2][2], 3.2, 2.0, 3.2, mossLight, 'foliage');
    ellip(pts[5][0], pts[5][1] + 1, pts[5][2], 2.8, 1.8, 2.8, mossDeep, 'foliage');
  }

  // Overhanging sanctuary cornice deck with draping vine festoons (y = 26..31)
  for (let y = 26; y <= 31; y += 1) {
    const flare = lerp(24, 30, (y - 26) / 5);
    const rx = flare;
    const rz = flare * 0.82;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d <= 1.0) {
          const rim = d > 0.82;
          set(cx + dx, y, cz + dz, y === 31 ? (rim ? mossLight : limeXZ) : (rim && y === 29 ? bronze : limeShade), (y === 31 && rim) ? 'foliage' : (rim && y === 29 ? 'brass' : 'ashlar'));
        }
      }
    }
  }
  // Draped moss curtains & golden-white woodland blossoms hanging beneath cornice edge
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const mx = cx + Math.cos(a) * 29;
    const mz = cz + Math.sin(a) * 23.5;
    const drop = 3 + Math.round(hash3(i, 7, 3, 131) * 6);
    beam([mx, 30, mz], [mx, 30 - drop, mz], 1.8, 1.1, i % 3 === 0 ? mossLight : mossDeep, 'foliage');
    if (i % 4 === 1) ellip(mx, 30, mz, 1.8, 1.5, 1.8, leafGold, 'foliage');
  }

  // Front woven sanctuary prayer sash draped across front drum (+Z)
  for (let y = 10; y <= 29; y += 1) {
    const halfW = y < 14 ? 5 - (14 - y) * 0.45 : 5;
    for (let dx = -Math.floor(halfW); dx <= Math.floor(halfW); dx += 1) {
      const zSash = cz + (y >= 26 ? 25 : 22) + (Math.abs(dx) <= 1 ? 1 : 0);
      const isTrim = Math.abs(dx) === Math.floor(halfW) || y <= 12;
      set(cx + dx, y, zSash, isTrim ? prayerBorder : prayerCloth, 'fabric');
      set(cx + dx, y, zSash - 1, prayerCloth, 'fabric');
    }
  }
  // Brass leaf clasp anchoring top of prayer sash
  ellip(cx, 28, cz + 26, 2.5, 2.2, 1.5, bronzeBright, 'brass');

  // Flanking carved mossy standing stones & glowing forest dew motes on lower dais
  for (const sx of [-1, 1]) {
    const sxPos = cx + sx * 30;
    const szPos = cz + 17;
    beam([sxPos, 5, szPos], [sxPos + sx * 2, 19, szPos - 1], 4.2, 2.4, limeShade, 'stone');
    box(sxPos + sx * 0.5 - 1, 12, szPos + 2, sxPos + sx * 0.5 + 1, 15, szPos + 3, emeraldGlow, 'emissive_rune');
    ellip(sxPos, 6, szPos, 4.5, 2.2, 4.5, mossDeep, 'foliage');
    // Small dry carved stone offering bowl beside stone
    ellip(sxPos - sx * 5, 6, szPos + 5, 3.0, 1.6, 3.0, endWood, 'endgrain');
    ellip(sxPos - sx * 5, 7.6, szPos + 5, 1.5, 1.3, 1.5, emeraldGlow, 'emissive_rune');
  }

  // Mossy stepping root-boulder beneath the stag's proud raised right foreleg (+X, +Z)
  ellip(cx + 8, 34, cz + 14, 5.5, 4.2, 5.5, limeShade, 'stone');
  ellip(cx + 8, 37.5, cz + 14, 4.8, 2.0, 4.8, mossLight, 'foliage');

  // =========================================================================
  // 2. Graceful Pale-Limestone Woodland Stag Guardian (y = 32..88)
  // =========================================================================
  // Sleek heroic stag torso sculpted via overlapping superellipsoids along +Z spine
  // Rear haunches -> tapered waist -> proud deep chest!
  ellip(cx, 61, cz - 12, 8.8, 8.4, 10.5, stagStone, 'ashlar');
  ellip(cx, 60, cz - 2, 7.4, 7.6, 9.2, stagStone, 'ashlar');
  ellip(cx, 63, cz + 8, 9.2, 9.6, 10.6, stagStone, 'ashlar');
  // Smooth pale chest underside & upright tail
  ellip(cx, 58, cz + 11, 6.2, 6.8, 6.4, stagBelly, 'ashlar');
  beam([cx, 65, cz - 21], [cx, 72, cz - 24], 2.8, 1.8, stagBelly, 'ashlar');
  // Living emerald moss mantle draping organically over the curved stag spine & flanks
  for (let oz = -16; oz <= 11; oz += 1) {
    const spineY = oz < -4 ? 68 - Math.abs(oz + 10) * 0.14 : 68 + (oz + 4) * 0.25;
    const widthX = oz > 2 ? 7.8 : 7.0;
    for (let ox = -Math.ceil(widthX); ox <= Math.ceil(widthX); ox += 1) {
      const u = ox / widthX;
      if (Math.abs(u) > 1.0) continue;
      const drapeDrop = Math.pow(Math.abs(u), 1.8) * 5.2 + Math.sin(oz * 0.7 + ox * 0.9) * 1.1;
      const my = Math.round(spineY - drapeDrop + 0.6);
      // Paint moss only onto outer dorsal skin so it hugs smoothly instead of floating as discs
      for (let sy = my - 1; sy <= my + 1; sy += 1) {
        if (sy > 58 && g.get(cx + ox, sy, cz + oz) !== 0 && g.get(cx + ox, sy + 1, cz + oz) === 0) {
          const light = (oz > 0 && Math.abs(u) < 0.5) || hash3(ox, sy, oz, 149) > 0.55;
          set(cx + ox, sy, cz + oz, light ? mossLight : mossDeep, 'foliage');
          if (Math.abs(u) < 0.85 && hash3(ox, sy, oz, 163) > 0.65) {
            set(cx + ox, sy + 1, cz + oz, light ? mossLight : mossDeep, 'foliage');
          }
          if (hash3(ox, sy, oz, 179) > 0.93) {
            set(cx + ox, sy + 1, cz + oz, leafGold, 'foliage');
          }
        }
      }
    }
  }

  // Lush sculpted stone ruff & gilded brass leaf torc collar at throat
  ellip(cx, 69, cz + 14, 6.8, 6.5, 5.2, stagBelly, 'ashlar');
  beam([cx - 6, 71, cz + 14], [cx, 63, cz + 18], 1.8, 2.0, bronzeBright, 'brass');
  beam([cx + 6, 71, cz + 14], [cx, 63, cz + 18], 1.8, 2.0, bronzeBright, 'brass');
  ellip(cx, 62, cz + 19, 2.4, 2.8, 1.8, emeraldGlow, 'emissive_rune');

  // Three grounded graceful stag legs + one heraldic raised foreleg resting on boulder
  const drawHindLeg = (sx) => {
    const hip = [cx + sx * 6.5, 59, cz - 13];
    const hock = [cx + sx * 6.5, 45, cz - 18];
    const fet = [cx + sx * 6.5, 34, cz - 14];
    beam(hip, hock, 4.4, 2.8, stagStone, 'ashlar');
    beam(hock, fet, 2.7, 2.1, stagStone, 'ashlar');
    // Grounded flared bronze-trimmed cloven hoof (2+ vox thick on deck y = 32..34)
    ellip(fet[0], 33, fet[2] + 1, 2.8, 2.0, 3.2, bronzeDark, 'brass');
  };
  drawHindLeg(-1);
  drawHindLeg(1);

  // Left foreleg planted straight & proud
  beam([cx - 6.5, 58, cz + 9], [cx - 6.5, 45, cz + 11], 3.8, 2.6, stagStone, 'ashlar');
  beam([cx - 6.5, 45, cz + 11], [cx - 6.5, 34, cz + 12], 2.5, 2.0, stagStone, 'ashlar');
  ellip(cx - 6.5, 33, cz + 13, 2.8, 2.0, 3.2, bronzeDark, 'brass');

  // Right foreleg gracefully bent & resting firmly on mossy boulder (cx + 8, y = 38, cz + 14)
  beam([cx + 6.5, 59, cz + 10], [cx + 8, 51, cz + 18], 3.8, 2.6, stagStone, 'ashlar');
  beam([cx + 8, 51, cz + 18], [cx + 8, 40, cz + 14], 2.5, 2.0, stagStone, 'ashlar');
  ellip(cx + 8, 39, cz + 14.5, 2.8, 2.0, 3.2, bronzeDark, 'brass');

  // Tall Arching Graceful Stag Neck & Noble Triangular Head (y = 66..92)
  beam([cx, 66, cz + 10], [cx, 78, cz + 15], 6.4, 4.8, stagStone, 'ashlar');
  beam([cx, 78, cz + 15], [cx, 85, cz + 17], 4.8, 4.2, stagStone, 'ashlar');
  // Head cranium & tapered serene muzzle angled forward (+Z)
  ellip(cx, 86, cz + 17, 4.4, 4.4, 5.4, stagStone, 'ashlar');
  beam([cx, 85, cz + 19], [cx, 82, cz + 27], 3.8, 2.2, stagBelly, 'ashlar');
  // Bronze nose tip & subtle serene glowing emerald eyes (2 vox deep!)
  ellip(cx, 82.5, cz + 27.5, 2.0, 1.5, 1.4, bronzeDark, 'brass');
  for (const sx of [-1, 1]) {
    box(cx + sx * 3.5, 86, cz + 19, cx + sx * 4.5, 87, cz + 21, emeraldGlow, 'emissive_rune');
    // Alert swept-back sculpted stag ears (>= 2 vox thick)
    beam([cx + sx * 3.8, 88, cz + 15], [cx + sx * 9.5, 92, cz + 10], 2.0, 1.4, stagStone, 'ashlar');
  }
  // Small bronze brow diadem crest on forehead
  beam([cx, 89, cz + 20], [cx, 91, cz + 18], 1.5, 1.2, bronzeBright, 'brass');

  // =========================================================================
  // 3. Sweeping Bronze-and-Leaf Antlers Cradling Glowing Emerald Forest Orb
  //    (ALL main beams & tines >= r 1.3 so LOD1 stays 100% intact & regal!)
  // =========================================================================
  const orbX = cx;
  const orbY = 104;
  const orbZ = cz + 15;

  for (const sx of [-1, 1]) {
    // Sweeping wide cathedral antler main beam
    const mainBeam = [
      [cx + sx * 3, 89, cz + 16, 2.3],
      [cx + sx * 12, 93, cz + 13, 2.1],
      [cx + sx * 22, 99, cz + 10, 1.9],
      [cx + sx * 28, 108, cz + 9, 1.7],
      [cx + sx * 24, 118, cz + 12, 1.5],
      [cx + sx * 15, 123, cz + 15, 1.35],
    ];
    polyline(mainBeam, bronzeBright, 'brass');

    // 4 graceful upward-sweeping secondary antler tines per side (thick for LOD1!)
    beam([cx + sx * 11, 93, cz + 13], [cx + sx * 12, 103, cz + 20], 1.65, 1.3, bronze, 'brass');
    beam([cx + sx * 20, 98, cz + 10], [cx + sx * 22, 111, cz + 17], 1.6, 1.3, bronzeBright, 'brass');
    beam([cx + sx * 27, 106, cz + 9], [cx + sx * 35, 116, cz + 6], 1.6, 1.3, bronze, 'brass');
    beam([cx + sx * 25, 115, cz + 11], [cx + sx * 29, 125, cz + 10], 1.45, 1.25, bronzeBright, 'brass');

    // Inward cradling bronze leaf-vine arms physically supporting the glowing emerald orb!
    beam([cx + sx * 12, 93, cz + 13], [orbX + sx * 6.5, orbY - 5, orbZ], 1.6, 1.35, bronzeBright, 'brass');
    beam([cx + sx * 24, 114, cz + 12], [orbX + sx * 6.5, orbY + 4, orbZ], 1.5, 1.3, bronzeBright, 'brass');

    // Living emerald foliage sprays & tiny golden blossoms entwined in antler forks
    ellip(cx + sx * 14, 96, cz + 13, 3.0, 2.2, 2.6, mossLight, 'foliage');
    ellip(cx + sx * 25, 103, cz + 10, 3.2, 2.4, 2.8, mossDeep, 'foliage');
    ellip(cx + sx * 28, 112, cz + 11, 2.6, 2.2, 2.4, mossLight, 'foliage');
    ellip(cx + sx * 22, 119, cz + 13, 2.0, 1.8, 2.0, leafGold, 'foliage');
  }

  // Glowing Emerald Forest Spirit Orb cradled cleanly inside bronze leaf-ring (zero floating!)
  ellip(orbX, orbY, orbZ, 5.8, 5.8, 5.8, emeraldGlow, 'emissive_rune');
  // Delicate open bronze meridian cradle ring clasping the orb equator
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ellip(orbX + Math.cos(a) * 6.4, orbY, orbZ + Math.sin(a) * 6.4, 1.1, 1.1, 1.1, bronzeBright, 'brass');
  }
  // Vertical base support stem bridging bottom of orb cleanly to stag crown forehead
  beam([cx, 89, cz + 16], [orbX, orbY - 5.5, orbZ], 1.7, 1.5, bronzeBright, 'brass');

  return g;
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const before = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const after = countOccupiedCells(g);
  const rawPruned = Math.max(0, typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? (before - after)));
  const handle = finish(entryId, g, ctx, {
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: after,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = after;
  }
  return handle;
}

export const build = buildVisual;
export default { entryId, VOXEL_SIZE_METERS, POLITY_ID, MATERIAL_KEYS, buildVisual, build };
