/**
 * @file src/content/packs/labyrinth_structures/boss_arena_setpieces/boss_drow_matron_web_dais.js
 * T3 Boss Arena Centerpiece: Drow Matron Web Ritual Dais (`underdark_mycelium_cavern`).
 *
 * Sculpted at VS = 0.05m (~5.4m W x 5.0m D x 5.2m H):
 * - Three-tier octagonal dark-basalt Underdark ritual dais with radial wrought-silver spiderweb
 *   floor inlay, luminous violet rune conduits (`emissive_rune`), deep-amethyst velvet stair
 *   runner (RGB <= 0xf0), and bioluminescent lichen/mycelium fronds nestled at the stone base.
 * - Six sweeping faceted obsidian (`glaze`) spider-leg buttresses springing from the octagonal
 *   outer plinth piers up to sharp articulated knee joints, plunging inward to converge on an
 *   elevated vaulted arachnid crown ring.
 * - Gleaming wrought-silver (`forged_metal`) gothic filigree crest crowning the rear throne arch
 *   and vaulted apex, interlaced with thick silver-lavender woven silk web strands (`silk`) that
 *   survive LOD1 cleanly, plus a central obsidian Matron altar-throne and four tall amethyst
 *   crystal cluster braziers glowing luminous violet.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static fluid.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'boss_drow_matron_web_dais';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'underdark_mycelium_cavern';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'emissive_rune',
  'fabric',
  'foliage',
  'forged_metal',
  'glaze',
  'iron',
  'silk',
  'stone',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 211) {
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

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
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
  const clear = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.clear(ix, iy, iz);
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
  return { set, clear, box, ellip, beam, polyline };
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function buildGrid() {
  const dimX = 112;
  const dimY = 108;
  const dimZ = 108;
  const cx = 56;
  const cz = 54;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, box, ellip, beam, polyline } = makeHelpers(g);

  // Canonical Underdark Drow material palettes
  const darkSlateXZ = paint('ashlar', 0x312f3d, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.08 });
  const darkSlateXY = paint('ashlar', 0x2c2a38, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
  const cavernBasalt = (x, y, z) => {
    const strata = Math.sin(y * 0.28 + Math.cos(x * 0.14 - z * 0.16) * 1.4) * 0.07;
    const base = mixHex(0x1f1d28, 0x383448, 0.5 + strata * 2.5 + (hash3(x, y, z, 37) - 0.5) * 0.3);
    return shadeHex(base, 0.96 + strata);
  };
  const obsidian = (x, y, z) => {
    const facet = Math.sin(x * 0.23 - y * 0.19 + z * 0.27);
    const base = facet > 0.52 ? 0x453b5c : (facet < -0.45 ? 0x110e1a : 0x201a2e);
    return shadeHex(base, 0.93 + hash3(x, y, z, 53) * 0.14);
  };
  const silver = paint('metal', 0xc2ccd9, { variance: 0.06 });
  const silverBright = paint('metal', 0xdbe3ee, { variance: 0.04 });
  const shadowIron = paint('metal', 0x2a2b36, { variance: 0.06 });
  const silkWeb = (x, y, z) => shadeHex(mixHex(0xbcc2d4, 0xdedff0, 0.55 + Math.sin(x * 0.3 + y * 0.2) * 0.3), 0.96 + hash3(x, y, z, 83) * 0.06);
  const velvetAmethyst = paint('silk', 0x5d277d, { variance: 0.07 });
  const velvetDeep = paint('silk', 0x3e1757, { variance: 0.06 });
  const myceliaCol = (x, y, z) => {
    const n = hash3(x, y, z, 103);
    return shadeHex(mixHex(0x314a6a, 0x6f4f9c, clamp(n * 1.05, 0, 1)), 0.94 + n * 0.1);
  };
  const violetGlow = (x, y, z) => {
    const n = hash3(x, y, z, 127);
    if (n > 0.74) return 0xeca8ff;
    if (n > 0.34) return 0xa84bf2;
    return 0x661fc4;
  };

  // =========================================================================
  // 1. Octagonal Dark-Basalt Ritual Dais (5.4m W x 5.0m D)
  //    x: 2..109 (108 vox = 5.40m), z: 2..105 (104 vox = 5.20m -> trimmed to 100 = 5.0m)
  // =========================================================================
  const zMin = 4;
  const zMax = 103;
  // Grounded octagonal three-tier stepped dais with radial wrought-silver spiderweb inlay!
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 2; x <= 109; x += 1) {
      const dx = (x - cx) * 0.925;
      const dz = z - cz;
      const d = octDist(dx, dz);
      if (d > 49.5) continue;
      let maxY = d > 40 ? 4 : (d > 30 ? 9 : 14);
      // Slight step smoothing at oct corners
      if (d > 46.5) maxY = 2;
      const ang = Math.atan2(dz, dx);
      const radialSpoke = Math.abs(Math.sin(ang * 4.0)) < 0.055 && d > 8 && d < 46;
      const webRing = Math.abs(d - 16) < 0.9 || Math.abs(d - 27) < 0.9 || Math.abs(d - 38) < 0.9;
      const runeRing = Math.abs(d - 22) < 0.95;
      for (let y = 0; y <= maxY; y += 1) {
        let col = y === maxY ? darkSlateXZ : (d > 43 ? cavernBasalt : darkSlateXY);
        let mat = y === maxY ? 'ashlar' : (d > 43 ? 'stone' : 'ashlar');
        if (y === maxY && runeRing && !radialSpoke) {
          col = violetGlow;
          mat = 'emissive_rune';
        } else if (y === maxY && (radialSpoke || webRing)) {
          col = silver;
          mat = 'forged_metal';
        }
        set(x, y, z, col, mat);
      }
    }
  }
  // Crisp outer octagonal corner basalt piers anchoring 5.4m W x 5.0m D
  box(2, 0, cz - 14, 9, 4, cz + 14, cavernBasalt, 'stone');
  box(102, 0, cz - 14, 109, 4, cz + 14, cavernBasalt, 'stone');
  box(cx - 14, 0, zMin, cx + 14, 4, zMin + 7, cavernBasalt, 'stone');
  box(cx - 14, 0, zMax - 7, cx + 14, 4, zMax, cavernBasalt, 'stone');

  // Deep-amethyst velvet ceremonial stair runner descending front (+Z) octagonal approach!
  for (let i = 0; i < 4; i += 1) {
    const sy = 14 - i * 3;
    const sz0 = cz + 29 + i * 5;
    box(cx - 10, sy - 2, sz0, cx + 10, sy, sz0 + 5, darkSlateXZ, 'ashlar');
    box(cx - 6, sy, sz0, cx + 6, sy, sz0 + 5, velvetAmethyst, 'fabric');
    // Silver runner border trim
    box(cx - 7, sy, sz0, cx - 7, sy, sz0 + 5, silver, 'forged_metal');
    box(cx + 7, sy, sz0, cx + 7, sy, sz0 + 5, silver, 'forged_metal');
  }
  box(cx - 6, 3, zMax - 4, cx + 6, 4, zMax, velvetDeep, 'fabric');

  // Clusters of Underdark bioluminescent shelf-lichen / fungal fronds along outer dais crevices
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const fx = cx + Math.cos(a) * 46;
    const fz = cz + Math.sin(a) * 42;
    ellip(fx, 4.5, fz, 3.6, 2.2, 3.6, myceliaCol, 'foliage');
    ellip(fx + Math.cos(a + 0.4) * 3.0, 6.2, fz + Math.sin(a + 0.4) * 3.0, 2.4, 1.5, 2.4, myceliaCol, 'foliage');
    if (i % 2 === 0) {
      ellip(fx, 6.5, fz, 1.4, 1.8, 1.4, violetGlow, 'emissive_rune');
    }
  }

  // =========================================================================
  // 2. Central Matron Spider-Queen Ritual Altar-Throne (y = 15..56)
  // =========================================================================
  // Stepped octagonal obsidian altar plinth
  for (let z = cz - 17; z <= cz + 15; z += 1) {
    for (let x = cx - 17; x <= cx + 17; x += 1) {
      const d = octDist(x - cx, z - cz);
      if (d > 16.5) continue;
      for (let y = 14; y <= 19; y += 1) {
        set(x, y, z, y === 19 && d > 13.5 ? silver : obsidian, y === 19 && d > 13.5 ? 'forged_metal' : 'glaze');
      }
    }
  }
  // Obsidian seat & sculpted flared backrest sitting slightly aft (-Z) so +Z opens cleanly
  box(cx - 12, 20, cz - 12, cx + 12, 28, cz + 6, obsidian, 'glaze');
  box(cx - 10, 27, cz - 4, cx + 10, 29, cz + 6, velvetAmethyst, 'fabric');
  // Dramatic tall hourglass-flared rear Matron backrest with silver filigree rib edges
  for (let y = 26; y <= 62; y += 1) {
    const t = (y - 26) / 36;
    const hw = Math.round(lerp(13, 8, Math.sin(t * Math.PI * 0.65)) + (t > 0.6 ? (t - 0.6) * 26 : 0));
    const zb = cz - 13 - Math.round(t * 4);
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      const edge = Math.abs(x - cx) >= hw - 2;
      box(x, y, zb, x, y, zb + 5, edge ? silver : obsidian, edge ? 'forged_metal' : 'glaze');
    }
  }
  // Glowing violet hourglass spider-queen sigil recessed across backrest face & rear!
  for (let i = -1; i <= 1; i += 2) {
    beam([cx, 44, cz - 10], [cx + i * 5, 52, cz - 11], 1.5, 1.3, violetGlow, 'emissive_rune');
    beam([cx, 44, cz - 10], [cx + i * 5, 36, cz - 10], 1.5, 1.3, violetGlow, 'emissive_rune');
    beam([cx - 5, 52, cz - 11], [cx + 5, 52, cz - 11], 1.4, 1.4, violetGlow, 'emissive_rune');
    beam([cx - 5, 36, cz - 10], [cx + 5, 36, cz - 10], 1.4, 1.4, violetGlow, 'emissive_rune');
    // Rear sigil visibility for 360-degree boss arena inspection
    beam([cx, 44, cz - 16], [cx + i * 5, 52, cz - 17], 1.5, 1.3, violetGlow, 'emissive_rune');
    beam([cx, 44, cz - 16], [cx + i * 5, 36, cz - 16], 1.5, 1.3, violetGlow, 'emissive_rune');
  }
  // Ornate twin arched obsidian armrests with glowing violet crystal orb finials
  for (const sx of [-1, 1]) {
    box(cx + sx * 12 - 2, 20, cz - 8, cx + sx * 12 + 2, 34, cz + 7, obsidian, 'glaze');
    beam([cx + sx * 12, 34, cz + 6], [cx + sx * 14, 38, cz + 8], 1.8, 1.3, silverBright, 'forged_metal');
    ellip(cx + sx * 14, 40, cz + 8, 2.2, 2.6, 2.2, violetGlow, 'emissive_rune');
  }
  // Twin hanging amethyst temple pennants flanking rear backrest
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 19;
    const bz = cz - 14;
    beam([bx, 14, bz], [bx, 60, bz], 1.5, 1.3, shadowIron, 'iron');
    beam([bx - sx * 4, 57, bz], [bx + sx * 4, 57, bz], 1.3, 1.2, silver, 'forged_metal');
    for (let u = -4; u <= 4; u += 1) {
      const len = 28 - Math.abs(u) * 2;
      for (let dy = 0; dy <= len; dy += 1) {
        const wave = Math.round(Math.sin(dy * 0.18 + u * 0.5) * 1.1);
        const col = Math.abs(u) === 4 || dy >= len - 2 ? silver : (wave < 0 ? velvetDeep : velvetAmethyst);
        const mat = Math.abs(u) === 4 || dy >= len - 2 ? 'forged_metal' : 'fabric';
        set(bx + u, 56 - dy, bz + wave, col, mat);
        set(bx + u, 56 - dy, bz + wave - 1, velvetDeep, 'fabric');
      }
    }
  }

  // =========================================================================
  // 3. Six Sweeping Faceted Obsidian Spider-Leg Buttresses + Vaulted Crown
  //    (forms soaring gothic arachnid cathedral cage, peak y = 103 = 5.15m!)
  // =========================================================================
  // Open front entrance gap (+Z), sweeping 3 dramatic articulated legs per side!
  const legAngles = [
    -0.55, // front-right flank (leaves front +Z open!)
    0.10,  // mid-right
    0.82,  // rear-right
    Math.PI - 0.82, // rear-left
    Math.PI - 0.10, // mid-left
    Math.PI + 0.55, // front-left flank
  ];
  const kneePts = [];
  const hipPts = [];
  const crownY = 85;
  for (let i = 0; i < legAngles.length; i += 1) {
    // Flip sin so rear legs sit at -Z and front flank legs frame +Z
    const a = legAngles[i];
    const ux = Math.cos(a);
    const uz = -Math.sin(a);
    const foot = [cx + ux * 42, 4, cz + uz * 38];
    const coxa = [cx + ux * 37, 22, cz + uz * 34];
    const knee = [cx + ux * 48, 66 + (i % 2) * 5, cz + uz * 44];
    const arch = [cx + ux * 26, 86, cz + uz * 23];
    const apex = [cx + ux * 11, crownY, cz + uz * 10];
    kneePts.push(knee);
    hipPts.push(arch);

    // Solid grounded basalt & obsidian pier socket catching each spider leg
    box(foot[0] - 5, 0, foot[2] - 5, foot[0] + 5, 11, foot[2] + 5, cavernBasalt, 'stone');
    box(foot[0] - 4, 11, foot[2] - 4, foot[0] + 4, 15, foot[2] + 4, shadowIron, 'iron');

    // Sweeping articulated obsidian arachnid leg segments (thick for LOD1!)
    polyline([
      [foot[0], foot[1] + 5, foot[2], 4.0],
      [coxa[0], coxa[1], coxa[2], 3.7],
      [knee[0], knee[1], knee[2], 3.3],
      [arch[0], arch[1], arch[2], 2.8],
      [apex[0], apex[1], apex[2], 2.3],
    ], obsidian, 'glaze');

    // Structural dark shadow-iron underside rib along lower leg segment
    beam([foot[0], foot[1] + 4, foot[2]], [coxa[0], coxa[1] - 1, coxa[2]], 2.0, 1.8, shadowIron, 'iron');
    // Sharp faceted obsidian knee spur spike + wrought-silver armor cap collar!
    beam(knee, [knee[0] + ux * 7.5, knee[1] + 10.5, knee[2] + uz * 7.0], 2.6, 1.15, obsidian, 'glaze');
    ellip(knee[0], knee[1], knee[2], 4.1, 4.1, 4.1, silverBright, 'forged_metal');
    ellip(coxa[0], coxa[1], coxa[2], 4.2, 2.8, 4.2, silver, 'forged_metal');
    ellip(arch[0], arch[1], arch[2], 3.2, 2.5, 3.2, silver, 'forged_metal');
  }

  // Vaulted Apex Arachnid Crown Ring linking all 6 converging spider-leg buttresses
  for (let s = 0; s < 36; s += 1) {
    const a = (s / 36) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 12;
    const rz = cz + Math.sin(a) * 11;
    ellip(rx, crownY, rz, 2.2, 2.4, 2.2, shadowIron, 'iron');
    if (s % 3 === 0) {
      ellip(rx, crownY + 2.4, rz, 1.7, 1.8, 1.7, silverBright, 'forged_metal');
    }
  }
  // Connect arch ribs horizontally into an unmistakable vaulted hexagonal/octagonal cage
  for (let i = 0; i < hipPts.length; i += 1) {
    const nextIdx = (i + 1) % hipPts.length;
    // Keep front archway gap dramatically vaulted higher/open!
    if (i === 5) continue;
    beam(hipPts[i], hipPts[nextIdx], 1.75, 1.75, shadowIron, 'iron');
  }

  // Woven Silver-Lavender Arachnid Silk Webbing stretched across side & rear leg bays!
  for (let i = 0; i < legAngles.length; i += 1) {
    if (i === 5) continue; // Keep front entrance open!
    const nextIdx = (i + 1) % legAngles.length;
    const a = legAngles[i];
    const b = legAngles[nextIdx];
    const pa1 = [cx + Math.cos(a) * 37, 22, cz - Math.sin(a) * 34];
    const pb1 = [cx + Math.cos(b) * 37, 22, cz - Math.sin(b) * 34];
    const pa2 = kneePts[i];
    const pb2 = kneePts[nextIdx];
    // Diagonal cross web braces (anchored directly onto both legs)
    beam(pa1, pb2, 1.25, 1.25, silkWeb, 'silk');
    beam(pb1, pa2, 1.25, 1.25, silkWeb, 'silk');
    // Concentric sagging silk web rings between adjacent legs (r=1.25 survives LOD1!)
    for (const wt of [0.32, 0.62, 0.88]) {
      const qa = [lerp(pa1[0], pa2[0], wt), lerp(pa1[1], pa2[1], wt), lerp(pa1[2], pa2[2], wt)];
      const qb = [lerp(pb1[0], pb2[0], wt), lerp(pb1[1], pb2[1], wt), lerp(pb1[2], pb2[2], wt)];
      const mid = [(qa[0] + qb[0]) * 0.5, (qa[1] + qb[1]) * 0.5 - 4.2, (qa[2] + qb[2]) * 0.5];
      beam(qa, mid, 1.2, 1.2, silkWeb, 'silk');
      beam(mid, qb, 1.2, 1.2, silkWeb, 'silk');
    }
  }

  // Towering Wrought-Silver Filigree Spider-Queen Crest crowning Apex Vault (y = 86..103 = 5.2m!)
  beam([cx, crownY, cz], [cx, crownY + 14, cz], 2.0, 1.2, silverBright, 'forged_metal');
  // Central suspended luminous violet spider-eye sanctum crystal hanging inside vaulted apex ring
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    beam([cx + Math.cos(a) * 11, crownY, cz + Math.sin(a) * 10], [cx, crownY + 4, cz], 1.5, 1.3, silver, 'forged_metal');
    beam([cx + Math.cos(a) * 11, crownY, cz + Math.sin(a) * 10], [cx, crownY - 6, cz], 1.3, 1.2, silkWeb, 'silk');
  }
  ellip(cx, crownY - 5, cz, 4.2, 6.2, 4.2, violetGlow, 'emissive_rune');
  // Twin swept silver crescent filigree blades crowning the apex spire
  for (const sx of [-1, 1]) {
    polyline([
      [cx + sx * 12, crownY + 1, cz, 1.9],
      [cx + sx * 17, crownY + 8, cz, 1.6],
      [cx + sx * 11, crownY + 15, cz, 1.35],
      [cx + sx * 3, crownY + 17, cz, 1.15],
    ], silverBright, 'forged_metal');
    // Secondary rear crescent filigree arch linking down to backrest peak!
    beam([cx + sx * 10, crownY - 1, cz - 10], [cx + sx * 7, 62, cz - 16], 1.8, 1.6, silver, 'forged_metal');
  }
  ellip(cx, crownY + 12, cz, 2.8, 3.6, 2.8, violetGlow, 'emissive_rune');

  // =========================================================================
  // 4. Four Luminous Violet Amethyst Crystal Braziers Ringing Octagonal Dais
  // =========================================================================
  for (const [bx, bz, bh] of [
    [cx - 34, cz + 30, 32],
    [cx + 34, cz + 30, 32],
    [cx - 38, cz - 26, 38],
    [cx + 38, cz - 26, 38],
  ]) {
    box(bx - 5, 0, bz - 5, bx + 5, 8, bz + 5, darkSlateXY, 'ashlar');
    box(bx - 4, 9, bz - 4, bx + 4, 14, bz + 4, obsidian, 'glaze');
    // Tapered shadow-iron & silver tripod pedestal cradling crystal cluster
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      beam([bx + Math.cos(a) * 3.8, 12, bz + Math.sin(a) * 3.8], [bx, bh - 4, bz], 1.45, 1.3, shadowIron, 'iron');
    }
    beam([bx, 12, bz], [bx, bh, bz], 1.8, 1.6, shadowIron, 'iron');
    ellip(bx, bh, bz, 5.0, 2.6, 5.0, silver, 'forged_metal');
    // Jagged sprouting luminous violet crystal cluster!
    beam([bx, bh, bz], [bx, bh + 13.5, bz], 3.1, 1.2, violetGlow, 'emissive_rune');
    beam([bx - 2, bh, bz + 1], [bx - 6, bh + 9, bz + 3], 2.2, 1.0, violetGlow, 'emissive_rune');
    beam([bx + 2, bh, bz - 1], [bx + 6, bh + 10, bz - 2], 2.1, 1.0, violetGlow, 'emissive_rune');
    // Silver claw prongs hugging the floating crystal base
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2;
      beam([bx + Math.cos(a) * 4.5, bh, bz + Math.sin(a) * 4.5], [bx + Math.cos(a) * 5.6, bh + 5.5, bz + Math.sin(a) * 5.6], 1.15, 0.9, silverBright, 'forged_metal');
    }
  }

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
export default { entryId, VOXEL_SIZE_METERS, BIOME_ID, MATERIAL_KEYS, buildVisual, build };
