/**
 * @file src/content/packs/buildings_civic/ancient_lore_statues_and_trophies/mon_morningstar_dawn_knight_statue.js
 * Morningstar Dawn Knight Hero Statue (`kingdom_morningstar` / `capital_morningstar_dawncrest`).
 *
 * Sculpted at VS = 0.04m (~3.2m W x 3.2m D x 5.4m H):
 * - Stepped octagonal white-limestone pedestal with royal-blue glazed arched relief tablets,
 *   gilded bronze sunburst medallions, stepped corner buttress pilasters, and carved cornice.
 * - Front votive candle shelf holding 7 staggered ivory wax tapers with glowing amber flames
 *   plus flanking brass offering urns seated solidly on the lower steps.
 * - Heroic carved alabaster-limestone and gilded-bronze Dawn Paladin standing atop the plinth:
 *   planted armored greaves, fluted faulds and tassets, sculpted broad cuirass with raised
 *   sunburst pectoral, triple-layered scalloped pauldrons, flowing fluted stone cloak grounded
 *   behind to the plinth deck, winged bascinet great-helm, and shoulder-anchored sunburst halo.
 * - Tall forged-steel sunburst greatsword planted forward down the centerline into the plinth
 *   socket, with sweeping upturned gilded crossguard, both gauntlets clasped on the pommel,
 *   and a draped royal crimson-blue oath ribbon welded cleanly along the fuller.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static water.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mon_morningstar_dawn_knight_statue';
export const VOXEL_SIZE_METERS = 0.04;
export const POLITY_ID = 'kingdom_morningstar';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'glaze',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 41) {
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
    if (g.inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, evalCol(col, ix, iy, iz, t), mat);
    }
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

  const octSlab = (cx, y0, y1, cz, rx, rz, cham, col, mat) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) <= rx + rz - cham) {
            set(cx + dx, y, cz + dz, col, mat);
          }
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
          const d = (dx * dx) / (arx * arx) + (dy * dy) / (ary * ary) + (dz * dz) / (arz * arz);
          if (d <= 1.0) set(cx + dx, cy + dy, cz + dz, col, mat);
        }
      }
    }
  };

  const beam = (p0, p1, r0, r1, col, mat, opts = {}) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
    const steps = Math.max(1, Math.ceil(maxSpan * 2.0));
    const bendX = opts.bendX ?? 0;
    const bendY = opts.bendY ?? 0;
    const bendZ = opts.bendZ ?? 0;
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const bow = Math.sin(t * Math.PI);
      const px = p0[0] + dx * t + bendX * bow;
      const py = p0[1] + dy * t + bendY * bow;
      const pz = p0[2] + dz * t + bendZ * bow;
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
              if (Math.hypot(ox, oy, oz) <= r + 0.14) {
                set(cur[0] + ox, cur[1] + oy, cur[2] + oz, col, mat, t);
              }
            }
          }
        }
      }
      prev = cur;
    }
  };

  return { set, clear, box, octSlab, ellip, beam };
}

function buildGrid() {
  const dimX = 88;
  const dimY = 144;
  const dimZ = 88;
  const cx = 44;
  const cz = 42;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, box, octSlab, ellip, beam } = makeHelpers(g);

  // Canonical material palettes
  const limeXY = paint('ashlar', 0xdfd8c9, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.05 });
  const limeZY = paint('ashlar', 0xd5cebf, { plane: 'zy', courseH: 5, blockD: 10, variance: 0.05 });
  const limeXZ = paint('ashlar', 0xe6e0d2, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.04 });
  const limeShade = paint('ashlar', 0xb7afa0, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 });
  const plinthBase = paint('ashlar', 0x9b968a, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const plinthBaseXZ = paint('ashlar', 0xa6a194, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.06 });
  const statueMarble = (x, y, z) => {
    const vein = Math.sin(x * 0.16 + y * 0.11 - z * 0.14);
    const n = hash3(x, y, z, 11);
    const base = vein > 0.65 ? 0xd2cbc0 : vein < -0.65 ? 0xefe9dd : 0xe4ddd0;
    return shadeHex(base, 0.96 + n * 0.08);
  };
  const statueShadow = (x, y, z) => shadeHex(0xc8c0b2, 0.95 + hash3(x, y, z, 19) * 0.09);
  const goldBright = paint('metal', 0xe2b74c, { variance: 0.05 });
  const goldRich = paint('metal', 0xc99632, { variance: 0.06 });
  const bronzeDark = paint('metal', 0x8f6624, { variance: 0.07 });
  const steelBlade = paint('metal', 0xb8c2cf, { variance: 0.05 });
  const steelEdge = paint('metal', 0xd6dee8, { variance: 0.04 });
  const ironDark = paint('metal', 0x3b414b, { variance: 0.07 });
  const royalBlue = paint('glaze', 0x264875, { variance: 0.05 });
  const royalBlueDeep = paint('glaze', 0x1b3456, { variance: 0.05 });
  const oathCrimson = paint('silk', 0x9e282c, { variance: 0.07 });
  const oathTrim = paint('silk', 0xcfa542, { variance: 0.05 });
  const waxIvory = paint('plaster', 0xebe3ce, { variance: 0.04 });
  const flameGlow = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffb83c : 0xffdc72;
  const sunGlow = (x, y, z) => ((x * 3 + y + z) & 1) === 0 ? 0xffd056 : 0xffe896;

  // =========================================================================
  // 1. Stepped Octagonal White-Limestone Pedestal (y = 0..39)
  // =========================================================================
  // Broad grounded octagonal base tiers (>= 2 vox thick at y = 0 for clean LOD1)
  octSlab(cx, 0, 3, cz, 39, 39, 22, (x, y, z) => (y === 3 ? plinthBaseXZ(x, y, z) : plinthBase(x, y, z)), 'stone');
  octSlab(cx, 4, 6, cz, 35, 35, 20, limeShade, 'ashlar');
  octSlab(cx, 7, 9, cz, 31, 31, 18, (x, y, z) => (y === 9 ? limeXZ(x, y, z) : limeXY(x, y, z)), 'ashlar');
  // Subtle gilded bronze base collar molding
  octSlab(cx, 10, 11, cz, 26, 26, 15, goldRich, 'brass');
  // Recessed octagonal pedestal drum (y = 12..30)
  for (let y = 12; y <= 30; y += 1) {
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 34) {
          const isSide = Math.abs(dx) > Math.abs(dz);
          set(cx + dx, y, cz + dz, isSide ? limeZY : limeXY, 'ashlar');
        }
      }
    }
  }
  // Diagonal stepped buttress pilasters framing the octagon corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(cx + sx * 16 - 2, 10, cz + sz * 16 - 2, cx + sx * 16 + 2, 31, cz + sz * 16 + 2, limeShade, 'ashlar');
      box(cx + sx * 17 - 1, 12, cz + sz * 17 - 1, cx + sx * 17 + 1, 29, cz + sz * 17 + 1, goldRich, 'brass');
      // Corner bronze finial caps at base step
      box(cx + sx * 21 - 2, 10, cz + sz * 21 - 2, cx + sx * 21 + 2, 14, cz + sz * 21 + 2, limeShade, 'ashlar');
      box(cx + sx * 21 - 1, 15, cz + sz * 21 - 1, cx + sx * 21 + 1, 16, cz + sz * 21 + 1, goldBright, 'brass');
    }
  }

  // Royal-blue enamel arched relief panels + gilded sunburst medallions on all 4 cardinal faces
  const faces = [
    { ax: 0, az: 1 },
    { ax: 0, az: -1 },
    { ax: 1, az: 0 },
    { ax: -1, az: 0 },
  ];
  for (const f of faces) {
    const faceDist = 24;
    for (let v = 14; v <= 28; v += 1) {
      for (let u = -9; u <= 9; u += 1) {
        const archLim = v > 22 ? Math.hypot(u / 9, (v - 22) / 6) : 0;
        if (v > 22 && archLim > 1.0) continue;
        const isBorder = Math.abs(u) === 9 || v === 14 || (v > 22 && archLim > 0.80);
        const px = cx + f.ax * faceDist + (f.az !== 0 ? u : 0);
        const pz = cz + f.az * faceDist + (f.ax !== 0 ? u : 0);
        const ox = f.ax;
        const oz = f.az;
        if (isBorder) {
          set(px + ox, v, pz + oz, goldBright, 'brass');
        } else {
          set(px, v, pz, (Math.abs(u) <= 7 && v >= 15 && v <= 26) ? royalBlue : royalBlueDeep, 'glaze');
          // Raised gilded Morningstar sunburst emblem inside each panel
          const sunR = Math.hypot(u, v - 21);
          const ang = Math.atan2(v - 21, u);
          const ray = Math.abs(Math.sin(ang * 4)) > 0.82 && sunR >= 2.2 && sunR <= 5.8;
          if (sunR <= 2.3 || ray) {
            set(px + ox, v, pz + oz, sunR <= 1.2 ? sunGlow : goldBright, sunR <= 1.2 ? 'emissive_rune' : 'brass');
          }
        }
      }
    }
  }

  // Moulded cornice overhang & hero plinth top cap (y = 31..39)
  octSlab(cx, 31, 32, cz, 26, 26, 15, goldRich, 'brass');
  octSlab(cx, 33, 35, cz, 29, 29, 17, limeShade, 'ashlar');
  octSlab(cx, 36, 39, cz, 27, 27, 16, (x, y, z) => (y === 39 ? limeXZ(x, y, z) : limeXY(x, y, z)), 'ashlar');
  // Inset gilded rim around hero deck
  for (let dz = -25; dz <= 25; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m >= 34 && m <= 36 && Math.abs(dx) <= 25 && Math.abs(dz) <= 25) {
        set(cx + dx, 39, cz + dz, goldBright, 'brass');
      }
    }
  }

  // Front Votive Candle Shelf (+Z) projecting directly from pedestal face
  box(cx - 15, 7, cz + 24, cx + 15, 11, cz + 33, limeShade, 'ashlar');
  box(cx - 16, 12, cz + 24, cx + 16, 13, cz + 34, limeXZ, 'ashlar');
  box(cx - 16, 12, cz + 34, cx + 16, 13, cz + 34, goldRich, 'brass');
  // 7 staggered ivory wax votive tapers with 2-vox-wide glowing amber flames
  const candles = [
    [-11, 29, 4], [-7, 30, 6], [-3, 28, 5], [0, 31, 7],
    [3, 28, 4], [7, 30, 6], [11, 29, 5],
  ];
  for (const [ox, oz, ch] of candles) {
    box(cx + ox - 1, 14, cz + oz - 1, cx + ox, 14 + ch, cz + oz, waxIvory, 'plaster');
    box(cx + ox - 1, 15 + ch, cz + oz - 1, cx + ox, 16 + ch, cz + oz, flameGlow, 'emissive_rune');
    // Small brass drip saucer
    box(cx + ox - 1, 14, cz + oz - 1, cx + ox, 14, cz + oz, goldRich, 'brass');
  }

  // Flanking brass offering urns on stepped front-left / front-right plinth wings
  for (const sx of [-1, 1]) {
    const ux = cx + sx * 24;
    const uz = cz + 24;
    box(ux - 3, 4, uz - 3, ux + 3, 8, uz + 3, limeShade, 'ashlar');
    ellip(ux, 11, uz, 3.2, 2.2, 3.2, bronzeDark, 'brass');
    ellip(ux, 14, uz, 3.8, 2.6, 3.8, goldRich, 'brass');
    ellip(ux, 17, uz, 3.0, 1.3, 3.0, goldBright, 'brass');
    ellip(ux, 19, uz, 1.8, 2.0, 1.8, flameGlow, 'emissive_rune');
  }

  // Small stepped carved dais stone pad supporting the paladin's boots (y = 40..41)
  octSlab(cx, 40, 41, cz - 1, 19, 16, 10, limeXZ, 'ashlar');

  // =========================================================================
  // 2. Heroic Dawn Paladin Figure (y = 42..126)
  // =========================================================================
  const fz = cz - 2; // Figure centered slightly back so planted greatsword stands proud forward

  // Planted Armored Boots & Greaves (left slightly forward +Z, right braced back -Z)
  const drawLeg = (hipX, hipZ, kneeX, kneeZ, footX, footZ) => {
    // Sabaton armored boot (thick grounded flat sole)
    box(footX - 3, 42, footZ - 4, footX + 3, 45, footZ + 6, statueMarble, 'ashlar');
    box(footX - 3, 42, footZ + 4, footX + 3, 44, footZ + 7, goldRich, 'brass');
    // Greave (calf to knee)
    beam([footX, 45, footZ], [kneeX, 58, kneeZ], 3.4, 3.8, statueMarble, 'ashlar');
    // Ornate golden knee poleyn cap
    ellip(kneeX, 59, kneeZ + 2.5, 3.4, 3.0, 2.6, goldBright, 'brass');
    // Thigh cuisse
    beam([kneeX, 59, kneeZ], [hipX, 74, hipZ], 4.0, 4.8, statueMarble, 'ashlar');
    // Front gold trim rib down shin
    beam([footX, 45, footZ + 3.2], [kneeX, 57, kneeZ + 3.2], 0.9, 1.0, goldRich, 'brass');
  };
  drawLeg(cx - 7, fz - 1, cx - 8, fz + 2, cx - 9, fz + 3);
  drawLeg(cx + 7, fz - 2, cx + 8, fz - 1, cx + 9, fz - 3);

  // Layered Armored Tassets, Faulds & Mail Skirt (y = 66..78)
  for (let y = 66; y <= 78; y += 1) {
    const t = (y - 66) / 12;
    const rx = lerp(13.5, 10.5, t);
    const rz = lerp(9.2, 7.6, t);
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const superD = Math.pow(Math.abs(dx) / rx, 2.4) + Math.pow(Math.abs(dz) / rz, 2.4);
        if (superD <= 1.0) {
          const outer = superD > 0.72;
          const isFlute = outer && (Math.abs(dx) % 5 === 0);
          const isBelt = y >= 76 && y <= 78 && outer;
          if (isBelt) set(cx + dx, y, fz + dz, goldBright, 'brass');
          else if (outer && y < 71 && Math.abs(dz) <= 2 && Math.abs(dx) >= 8) {
            set(cx + dx, y, fz + dz, (y & 1) === 0 ? steelBlade : ironDark, (y & 1) === 0 ? 'forged_metal' : 'iron');
          }
          else set(cx + dx, y, fz + dz, isFlute ? goldRich : statueMarble, isFlute ? 'brass' : 'ashlar');
        }
      }
    }
  }
  // Royal front groin tabard cloth drape hanging between greaves
  for (let y = 52; y <= 75; y += 1) {
    const halfW = y < 58 ? 3.5 - (58 - y) * 0.25 : 3.5;
    for (let dx = -Math.floor(halfW); dx <= Math.floor(halfW); dx += 1) {
      const isTrim = Math.abs(dx) === Math.floor(halfW) || y <= 54;
      set(cx + dx, y, fz + 8 + Math.round((75 - y) * 0.04), isTrim ? oathTrim : oathCrimson, 'fabric');
      set(cx + dx, y, fz + 7 + Math.round((75 - y) * 0.04), oathCrimson, 'fabric');
    }
  }

  // Heroic Broad Sculpted Cuirass Torso (y = 78..104)
  for (let y = 78; y <= 104; y += 1) {
    const t = (y - 78) / 26;
    const rx = t < 0.75 ? lerp(10.5, 15.2, t / 0.75) : lerp(15.2, 11.2, (t - 0.75) / 0.25);
    const rz = t < 0.65 ? lerp(7.6, 10.6, t / 0.65) : lerp(10.6, 8.2, (t - 0.65) / 0.35);
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const superD = Math.pow(Math.abs(dx) / rx, 2.3) + Math.pow(Math.abs(dz) / rz, 2.2);
        if (superD <= 1.0) {
          const ridge = dz > 0 && Math.abs(dx) <= 1.2 && y < 100;
          const rim = y >= 102 && superD > 0.65;
          set(cx + dx, y, fz + dz, (rim || ridge) ? goldRich : statueMarble, (rim || ridge) ? 'brass' : 'ashlar');
        }
      }
    }
  }
  // Raised gilded sunburst pectoral medallion on chest
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (r <= 2.8 || (r <= 6.2 && Math.abs(Math.sin(ang * 4)) > 0.72)) {
        set(cx + dx, 93 + dy, fz + 11, r <= 1.6 ? sunGlow : goldBright, r <= 1.6 ? 'emissive_rune' : 'brass');
        set(cx + dx, 93 + dy, fz + 10, goldRich, 'brass');
      }
    }
  }

  // Triple-Layered Scalloped Paladin Shoulder Pauldrons (bold V silhouette!)
  for (const sx of [-1, 1]) {
    const px = cx + sx * 16;
    ellip(px, 100, fz, 7.2, 6.2, 8.2, statueMarble, 'ashlar');
    ellip(px + sx * 2.5, 97, fz, 6.5, 4.8, 7.6, goldRich, 'brass');
    ellip(px + sx * 3.5, 93, fz, 5.4, 3.6, 6.6, statueShadow, 'ashlar');
    // Raised golden crest wing ridge on top of each pauldron
    beam([px - sx * 2, 104, fz - 3], [px + sx * 5, 109, fz - 1], 1.8, 1.2, goldBright, 'brass');
    beam([px - sx * 2, 103, fz + 2], [px + sx * 4, 107, fz + 3], 1.6, 1.1, goldRich, 'brass');
  }

  // Flowing Draped Stone Cloak cascading from shoulders down onto the plinth (y = 42..103)
  for (let y = 42; y <= 103; y += 1) {
    const t = (103 - y) / 61; // 0 at shoulders, 1 at plinth floor
    const halfW = lerp(16, 22, Math.pow(t, 0.85));
    const backZ = fz - lerp(8.5, 17.5, Math.pow(t, 0.78));
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const u = dx / Math.max(1, halfW);
      const flute = Math.cos(u * Math.PI * 5.0) * (1.2 + t * 1.4);
      const curveBack = (u * u) * 3.2;
      const czCloak = Math.round(backZ + curveBack + flute);
      const isBorder = Math.abs(Math.abs(u) - 1) < 0.14 || y <= 44;
      const col = isBorder ? goldRich : statueShadow;
      const mat = isBorder ? 'brass' : 'ashlar';
      for (let th = 0; th <= 2; th += 1) {
        set(cx + dx, y, czCloak + th, th === 0 ? col : statueMarble, th === 0 ? mat : 'ashlar');
      }
      // Solid hem pooling firmly on the plinth top (y = 40..43)
      if (y <= 44) {
        box(cx + dx, 42, czCloak - 1, cx + dx, 43, czCloak + 3, statueShadow, 'ashlar');
      }
    }
  }
  // Connect cloak securely into shoulders/upper back
  for (const sx of [-1, 1]) {
    beam([cx + sx * 12, 102, fz - 4], [cx + sx * 14, 101, fz - 10], 4.2, 3.8, statueMarble, 'ashlar');
  }
  // Gold mantle clasp across upper chest
  beam([cx - 10, 102, fz + 7], [cx + 10, 102, fz + 7], 1.6, 1.6, goldBright, 'brass');

  // Gauntleted Arms reaching forward to clasp the Greatsword Pommel
  const swordZ = cz + 15;
  for (const sx of [-1, 1]) {
    const sh = [cx + sx * 16, 97, fz];
    const el = [cx + sx * 17, 86, fz + 7];
    const handY = sx < 0 ? 94 : 90;
    const wr = [cx + sx * 4.5, handY, swordZ - 1];
    beam(sh, el, 4.2, 3.6, statueMarble, 'ashlar');
    ellip(el[0], el[1], el[2], 3.4, 3.0, 3.4, goldRich, 'brass');
    beam(el, wr, 3.5, 3.2, statueMarble, 'ashlar');
    // Armored brass gauntlet clasping the sword grip
    ellip(cx + sx * 1.4, handY, swordZ, 3.0, 2.8, 3.0, goldBright, 'brass');
  }

  // Gorget, Neck & Noble Winged Dawn-Knight Great-Helm (y = 104..134)
  ellip(cx, 106, fz + 1, 7.6, 3.2, 7.0, goldRich, 'brass');
  ellip(cx, 114, fz + 1, 6.8, 8.2, 7.4, statueMarble, 'ashlar');
  // Pointed knightly visor face-plate
  for (let y = 108; y <= 118; y += 1) {
    const halfW = y < 112 ? 5.2 - (112 - y) * 0.45 : 5.2;
    for (let dx = -Math.floor(halfW); dx <= Math.floor(halfW); dx += 1) {
      const peak = Math.max(0, 3.0 - Math.abs(dx) * 0.55);
      for (let dz = 4; dz <= 8 + Math.floor(peak); dz += 1) {
        set(cx + dx, y, fz + dz, (dx === 0) ? goldBright : statueMarble, (dx === 0) ? 'brass' : 'ashlar');
      }
    }
  }
  // Recessed dark visor eye slit + subtle warm dawn glint inside
  box(cx - 4, 115, fz + 9, cx + 4, 115, fz + 11, ironDark, 'iron');
  box(cx - 3, 115, fz + 8, cx - 2, 115, fz + 9, sunGlow, 'emissive_rune');
  box(cx + 2, 115, fz + 8, cx + 3, 115, fz + 9, sunGlow, 'emissive_rune');
  // Gilded brow crown + sculpted tall winged helm fins (>= 2 vox thick for LOD1!)
  for (let dx = -7; dx <= 7; dx += 1) {
    const h = 3 - Math.abs(dx) * 0.28 + (dx % 2 === 0 ? 1.5 : 0);
    box(cx + dx, 119, fz + 4, cx + dx, 119 + Math.round(h), fz + 8, goldBright, 'brass');
  }
  // Central tall helm ridge crest sweeping to y = 128
  beam([cx, 121, fz + 4], [cx, 127, fz - 4], 2.0, 1.5, goldBright, 'brass');
  // Sweeping lateral helm wings
  for (const sx of [-1, 1]) {
    beam([cx + sx * 6, 117, fz + 1], [cx + sx * 13, 126, fz - 3], 2.0, 1.5, goldBright, 'brass');
    beam([cx + sx * 6, 114, fz], [cx + sx * 11, 121, fz - 4], 1.8, 1.2, goldRich, 'brass');
    beam([cx + sx * 7, 120, fz + 1], [cx + sx * 15, 132, fz - 3], 1.9, 1.2, goldBright, 'brass');
  }

  // Heroic Sunburst Nimbus Halo anchored directly behind shoulders & helm
  const haloY = 114;
  const haloZ = fz - 7;
  const haloR = 16;
  // Supporting vertical spine pillar tying halo down to the back shoulders/cloak (zero floating!)
  beam([cx, 99, fz - 6], [cx, 118, haloZ], 2.6, 2.2, goldRich, 'brass');
  for (const sx of [-1, 1]) {
    beam([cx + sx * 11, 102, fz - 6], [cx + sx * 13, 107, haloZ], 2.2, 2.0, goldRich, 'brass');
  }
  for (let i = 0; i <= 48; i += 1) {
    const a = lerp(-0.18 * Math.PI, 1.18 * Math.PI, i / 48);
    const hx = cx + Math.cos(a) * haloR;
    const hy = haloY + Math.sin(a) * haloR;
    ellip(hx, hy, haloZ, 1.5, 1.5, 1.3, goldRich, 'brass');
  }
  // 9 crisp sunburst rays radiating from halo ring (2 vox thick for crisp LOD1)
  for (let rIdx = 0; rIdx < 9; rIdx += 1) {
    const a = lerp(0.05 * Math.PI, 0.95 * Math.PI, rIdx / 8);
    const len = rIdx % 2 === 0 ? 7.5 : 4.5;
    const x0 = cx + Math.cos(a) * haloR;
    const y0 = haloY + Math.sin(a) * haloR;
    const x1 = cx + Math.cos(a) * (haloR + len);
    const y1 = haloY + Math.sin(a) * (haloR + len);
    beam([x0, y0, haloZ], [x1, y1, haloZ], 1.5, 1.1, rIdx === 4 ? sunGlow : goldBright, rIdx === 4 ? 'emissive_rune' : 'brass');
  }

  // =========================================================================
  // 3. Tall Planted Sunburst Greatsword (+Z Centerline, y = 40..104)
  // =========================================================================
  // Carved stone & bronze blade socket on plinth front edge
  octSlab(cx, 40, 44, swordZ, 6, 5, 3, limeShade, 'ashlar');
  box(cx - 5, 44, swordZ - 3, cx + 5, 45, swordZ + 3, goldRich, 'brass');

  // Broad fullered forged-steel blade (thick bevels so LOD1 reads razor sharp!)
  for (let y = 43; y <= 84; y += 1) {
    const t = (y - 43) / 41;
    const halfW = t < 0.14 ? lerp(1.5, 3.6, t / 0.14) : lerp(3.6, 4.4, (t - 0.14) / 0.86);
    const hw = Math.round(halfW);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isEdge = Math.abs(dx) === hw;
      const isFuller = Math.abs(dx) <= 1 && y >= 50 && y <= 80;
      const thick = Math.abs(dx) <= 1 ? 2 : 1;
      for (let dz = -thick; dz <= thick; dz += 1) {
        if (isFuller && Math.abs(dz) === thick) {
          set(cx + dx, y, swordZ + dz, goldBright, 'brass');
        } else {
          set(cx + dx, y, swordZ + dz, isEdge ? steelEdge : steelBlade, 'forged_metal');
        }
      }
    }
  }
  // Sweeping upturned gilded sunburst crossguard (y = 84..89, 28 vox wide!)
  box(cx - 4, 83, swordZ - 3, cx + 4, 88, swordZ + 3, goldRich, 'brass');
  for (const sx of [-1, 1]) {
    beam([cx + sx * 3, 85, swordZ], [cx + sx * 13, 88, swordZ + 1], 2.2, 1.4, goldBright, 'brass');
    beam([cx + sx * 4, 86, swordZ], [cx + sx * 10, 91, swordZ], 1.6, 1.1, goldRich, 'brass');
  }
  // Central glowing sunburst jewel in crossguard
  ellip(cx, 85.5, swordZ + 3, 2.2, 2.2, 1.4, sunGlow, 'emissive_rune');

  // Grip & gilded sun-orb pommel
  beam([cx, 88, swordZ], [cx, 100, swordZ], 2.0, 2.0, ironDark, 'iron');
  ellip(cx, 102, swordZ, 3.0, 3.0, 3.0, goldBright, 'brass');
  box(cx - 1, 101, swordZ + 2, cx + 1, 103, swordZ + 3, sunGlow, 'emissive_rune');

  // Draped royal oath ribbon wrapped cleanly from crossguard down into blade socket
  for (let y = 45; y <= 83; y += 1) {
    const t = (83 - y) / 38;
    const waveX = Math.round(Math.sin(t * Math.PI * 2.2) * 1.4);
    const rx = cx + 4 + waveX;
    for (let dx = 0; dx <= 2; dx += 1) {
      set(rx + dx, y, swordZ + 1, dx === 2 ? oathTrim : oathCrimson, 'fabric');
      set(rx + dx, y, swordZ, oathCrimson, 'fabric');
    }
    // Bridge ribbon directly against blade so it stays 100% 6-connected
    for (let bx = cx + 2; bx < rx; bx += 1) {
      set(bx, y, swordZ, oathCrimson, 'fabric');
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
export default { entryId, VOXEL_SIZE_METERS, POLITY_ID, MATERIAL_KEYS, buildVisual, build };
