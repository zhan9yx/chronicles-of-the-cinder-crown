/**
 * @file src/content/packs/buildings_civic/ancient_lore_statues_and_trophies/mon_copperanvil_forge_titan_statue.js
 * Copperanvil Forge Titan Statue (`commonwealth_copperanvil` / `capital_copperanvil_ironvein`).
 *
 * Sculpted at VS = 0.04m (~3.4m W x 3.2m D x 5.2m H):
 * - Monumental dark-granite & riveted-copper gear-relief plinth with giant toothed brass
 *   gear medallions on all 4 cardinal faces, corner iron brackets, and glowing magma-rune slots.
 * - Twin flanking riveted-copper ember braziers grounded cleanly on the lower step, heaped
 *   with dark charcoal and sculpted blazing ember flames (dry vessel, zero fluids).
 * - Massive forged steel anvil strapped to a banded oak stump at front-center cradling a
 *   white-hot hammered billet held by long forged tongs.
 * - Colossal Dwarven Runesmith Titan leaning dynamically mid-strike: stocky granite boots,
 *   banded bronze kilt, barrel chest with runic blacksmith apron, triple-braided beard with
 *   copper rings, angular furnace-eyed great-helm, back steam-flue mantle pipes, and raised
 *   arm hefting a gigantic rune-carved double-headed forge-hammer.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static water.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mon_copperanvil_forge_titan_statue';
export const VOXEL_SIZE_METERS = 0.04;
export const POLITY_ID = 'commonwealth_copperanvil';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'brass',
  'iron',
  'forged_metal',
  'timber',
  'soil',
  'glaze',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 73) {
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
  return { set, box, octSlab, ellip, beam };
}

function buildGrid() {
  const dimX = 94;
  const dimY = 138;
  const dimZ = 88;
  const cx = 47;
  const cz = 42;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, box, octSlab, ellip, beam } = makeHelpers(g);

  // Canonical material palettes
  const graniteXY = paint('ashlar', 0x525760, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 });
  const graniteZY = paint('ashlar', 0x484d56, { plane: 'zy', courseH: 5, blockD: 9, variance: 0.08 });
  const graniteXZ = paint('ashlar', 0x5d626c, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 });
  const basaltDark = paint('ashlar', 0x31353c, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const titanStone = (x, y, z) => {
    const v = Math.sin(x * 0.19 - y * 0.14 + z * 0.17);
    const base = v > 0.6 ? 0x676c75 : v < -0.6 ? 0x43474f : 0x555962;
    return shadeHex(base, 0.94 + hash3(x, y, z, 29) * 0.11);
  };
  const copper = paint('metal', 0xc2703d, { variance: 0.07 });
  const copperBright = paint('metal', 0xdc8b52, { variance: 0.06 });
  const copperDark = paint('metal', 0x8a4a24, { variance: 0.07 });
  const bronze = paint('metal', 0xa67c3b, { variance: 0.07 });
  const iron = paint('metal', 0x3a3f47, { variance: 0.07 });
  const ironDark = paint('metal', 0x24282e, { variance: 0.06 });
  const steelFace = paint('metal', 0x9aa4b2, { variance: 0.06 });
  const oakStump = paint('timber', 0x65452b, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 });
  const charcoal = (x, y, z) => shadeHex(0x1f1d1d, 0.85 + hash3(x, y, z, 53) * 0.35);
  const enamelRust = paint('glaze', 0x7c2c1f, { variance: 0.06 });
  const emberGlow = (x, y, z) => {
    const n = hash3(x, y, z, 67);
    if (n > 0.72) return 0xffe67a;
    if (n > 0.35) return 0xff8d24;
    return 0xd93c14;
  };
  const hotSteel = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffd058 : 0xff7b22;

  // =========================================================================
  // 1. Monumental Dark-Granite & Riveted-Copper Gear-Relief Plinth (y = 0..33)
  // =========================================================================
  octSlab(cx, 0, 5, cz, 42, 39, 14, (x, y, z) => (y === 5 ? graniteXZ(x, y, z) : basaltDark(x, y, z)), 'stone');
  // Thick iron corner anchor brackets on lower step
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(cx + sx * 35 - 3, 0, cz + sz * 32 - 3, cx + sx * 35 + 3, 6, cz + sz * 32 + 3, ironDark, 'iron');
      box(cx + sx * 35 - 1, 7, cz + sz * 32 - 1, cx + sx * 35 + 1, 8, cz + sz * 32 + 1, copperBright, 'brass');
    }
  }
  // Stepped mid platform
  octSlab(cx, 6, 8, cz, 34, 31, 10, graniteXY, 'ashlar');
  box(cx - 28, 9, cz - 26, cx + 28, 28, cz + 26, (x, y, z) => (
    Math.abs(x - cx) === 28 ? graniteZY(x, y, z) : graniteXY(x, y, z)
  ), 'ashlar');
  // Vertical riveted copper corner straps with protruding studs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(cx + sx * 27 - 2, 9, cz + sz * 25 - 2, cx + sx * 27 + 2, 29, cz + sz * 25 + 2, copper, 'brass');
      for (let ry = 11; ry <= 27; ry += 4) {
        box(cx + sx * 29, ry, cz + sz * 25 - 1, cx + sx * 29, ry + 1, cz + sz * 25 + 1, copperBright, 'brass');
        box(cx + sx * 27 - 1, ry, cz + sz * 27, cx + sx * 27 + 1, ry + 1, cz + sz * 27, copperBright, 'brass');
      }
      // Glowing recessed corner furnace-rune slots
      box(cx + sx * 23 - 1, 14, cz + sz * 26, cx + sx * 23 + 1, 24, cz + sz * 26, emberGlow, 'emissive_rune');
    }
  }

  // Giant Interlocking Copper Gear-Relief Medallions on all 4 cardinal faces
  const gearCenters = [
    { ax: 0, az: 1, dist: 27 },
    { ax: 0, az: -1, dist: 27 },
    { ax: 1, az: 0, dist: 29 },
    { ax: -1, az: 0, dist: 29 },
  ];
  for (const f of gearCenters) {
    for (let dy = -8; dy <= 8; dy += 1) {
      for (let du = -10; du <= 10; du += 1) {
        const r = Math.hypot(du, dy);
        const a = Math.atan2(dy, du);
        const tooth = Math.cos(a * 10) > 0.35;
        const inOuter = r >= 5.2 && r <= (tooth ? 8.4 : 7.2);
        const inHub = r <= 2.6;
        const inSpoke = r > 2.6 && r < 5.5 && Math.abs(Math.sin(a * 2)) > 0.85;
        const px = cx + f.ax * f.dist + (f.az !== 0 ? du : 0);
        const pz = cz + f.az * f.dist + (f.ax !== 0 ? du : 0);
        if (inOuter || inSpoke) {
          set(px, 19 + dy, pz, copperBright, 'brass');
        } else if (inHub) {
          set(px, 19 + dy, pz, r <= 1.2 ? emberGlow : iron, r <= 1.2 ? 'emissive_rune' : 'iron');
        } else if (r < 5.2) {
          set(px - f.ax, 19 + dy, pz - f.az, enamelRust, 'glaze');
        }
      }
    }
  }

  // Overhanging dark-granite cornice & bolted copper cap deck (y = 29..34)
  octSlab(cx, 29, 30, cz, 31, 28, 9, copperDark, 'brass');
  octSlab(cx, 31, 33, cz, 33, 30, 10, (x, y, z) => (y === 33 ? graniteXZ(x, y, z) : basaltDark(x, y, z)), 'stone');
  for (let dx = -20; dx <= 20; dx += 4) {
    set(cx + dx, 31, cz + 30, iron, 'iron');
    set(cx + dx, 31, cz - 30, iron, 'iron');
  }

  // =========================================================================
  // 2. Twin Flanking Glowing Ember Braziers (front left & right, grounded y = 6)
  // =========================================================================
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 32;
    const bz = cz + 25;
    // Stepped stone tripod base seated squarely on plinth deck (y = 6..18)
    octSlab(bx, 6, 10, bz, 7, 7, 3, basaltDark, 'stone');
    box(bx - 4, 11, bz - 4, bx + 4, 19, bz + 4, graniteXY, 'ashlar');
    // Iron tripod claws clutching bowl
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      beam([bx + ox, 11, bz + oz], [bx + ox * 1.4, 23, bz + oz * 1.4], 1.5, 1.3, ironDark, 'iron');
    }
    // Wide flared riveted-copper brazier bowl (dry solid bed!)
    for (let y = 20; y <= 27; y += 1) {
      const r = lerp(4.2, 7.6, (y - 20) / 7);
      const ir = Math.ceil(r);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= r && (y < 26 || d >= r - 1.6)) {
            set(bx + dx, y, bz + dz, y === 27 ? copperBright : (y === 23 ? iron : copper), y === 23 ? 'iron' : 'brass');
          } else if (y === 25 && d < r - 1.2) {
            set(bx + dx, y, bz + dz, charcoal, 'soil');
          }
        }
      }
    }
    // Glowing sculpted coal dome & dynamic stylized ember flame licks
    ellip(bx, 26.5, bz, 5.2, 2.2, 5.2, charcoal, 'soil');
    ellip(bx, 27.5, bz, 4.2, 2.0, 4.2, emberGlow, 'emissive_rune');
    beam([bx, 28, bz], [bx + sx * 1.5, 36, bz - 1], 2.6, 1.2, emberGlow, 'emissive_rune');
    beam([bx - 2, 28, bz + 1], [bx - 3, 33, bz], 1.8, 1.0, emberGlow, 'emissive_rune');
    beam([bx + 2, 28, bz - 1], [bx + 3, 32, bz + 1], 1.8, 1.0, emberGlow, 'emissive_rune');
  }

  // =========================================================================
  // 3. Monumental Forged Anvil & Oak Stump (front-center, y = 34..62)
  // =========================================================================
  const az = cz + 17;
  // Bound oak-timber anvil stump
  for (let y = 34; y <= 46; y += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if ((dx * dx) / 81 + (dz * dz) / 64 <= 1.0) {
          const isBand = (y === 37 || y === 43) && (dx * dx) / 81 + (dz * dz) / 64 > 0.72;
          set(cx + dx, y, az + dz, isBand ? copper : oakStump, isBand ? 'brass' : 'timber');
        }
      }
    }
  }
  // Anvil forged-iron flared foot, narrow waist, broad horn & flat heel
  box(cx - 10, 47, az - 7, cx + 10, 50, az + 7, ironDark, 'iron');
  box(cx - 7, 51, az - 5, cx + 7, 55, az + 5, iron, 'forged_metal');
  box(cx - 12, 56, az - 6, cx + 10, 61, az + 6, iron, 'forged_metal');
  box(cx - 12, 61, az - 6, cx + 10, 62, az + 6, steelFace, 'forged_metal');
  // Sweeping conical anvil horn pointing left (-X)
  beam([cx - 11, 59, az], [cx - 22, 59.5, az], 4.2, 1.4, steelFace, 'forged_metal');
  // Beveled square anvil heel projecting right (+X)
  box(cx + 10, 57, az - 5, cx + 17, 62, az + 5, steelFace, 'forged_metal');
  // Copper decorative rune trim belt on anvil waist
  box(cx - 8, 53, az - 6, cx + 8, 54, az + 6, copperBright, 'brass');
  // White-hot glowing ingot billet resting squarely on anvil face!
  box(cx - 5, 63, az - 2, cx + 5, 65, az + 2, hotSteel, 'emissive_rune');

  // =========================================================================
  // 4. Colossal Dwarven Runesmith Titan Mid-Strike (y = 34..122)
  // =========================================================================
  const dz = cz - 7;
  // Heavy planted dwarven granite boots & riveted copper greaves
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 10;
    const lz = dz + (sx < 0 ? 3 : -2);
    box(lx - 5, 34, lz - 6, lx + 5, 39, lz + 7, basaltDark, 'stone');
    box(lx - 5, 34, lz + 5, lx + 5, 38, lz + 8, copperBright, 'brass');
    beam([lx, 39, lz], [lx + sx * 1, 53, lz + 1], 5.4, 5.8, titanStone, 'ashlar');
    // Riveted copper shin guard
    box(lx - 3, 41, lz + 5, lx + 3, 52, lz + 6, copper, 'brass');
    // Angular armored knee cap
    ellip(lx, 54, lz + 4, 4.8, 3.8, 3.2, ironDark, 'iron');
    box(lx - 2, 53, lz + 6, lx + 2, 55, lz + 7, copperBright, 'brass');
    beam([lx + sx * 1, 54, lz + 1], [lx, 66, dz], 6.0, 6.8, titanStone, 'ashlar');
  }

  // Banded Dwarven Bronze Kilt & Heavy Blacksmith Apron (y = 58..73)
  for (let y = 58; y <= 73; y += 1) {
    const rx = lerp(17.5, 16.0, (y - 58) / 15);
    const rz = lerp(11.5, 10.5, (y - 58) / 15);
    for (let oz = -Math.ceil(rz); oz <= Math.ceil(rz); oz += 1) {
      for (let ox = -Math.ceil(rx); ox <= Math.ceil(rx); ox += 1) {
        const d = Math.pow(Math.abs(ox) / rx, 2.5) + Math.pow(Math.abs(oz) / rz, 2.4);
        if (d <= 1.0) {
          const outer = d > 0.72;
          const isBelt = y >= 70 && outer;
          const isStripe = outer && (Math.abs(ox) % 6 <= 1);
          set(cx + ox, y, dz + oz, isBelt ? copperBright : (isStripe ? copper : basaltDark), (isBelt || isStripe) ? 'brass' : 'stone');
        }
      }
    }
  }
  // Leather/iron-plated front smithing apron with glowing rune sigil
  box(cx - 8, 49, dz + 10, cx + 8, 72, dz + 12, ironDark, 'iron');
  box(cx - 8, 49, dz + 11, cx + 8, 51, dz + 13, copper, 'brass');
  // Anvil rune emblem glowing on apron
  box(cx - 4, 62, dz + 13, cx + 4, 63, dz + 13, emberGlow, 'emissive_rune');
  box(cx - 2, 60, dz + 13, cx + 2, 61, dz + 13, emberGlow, 'emissive_rune');
  box(cx - 3, 58, dz + 13, cx + 3, 59, dz + 13, emberGlow, 'emissive_rune');

  // Barrel-Chested Leaning Torso (y = 74..100) leaning forward +Z over the anvil
  for (let y = 74; y <= 100; y += 1) {
    const t = (y - 74) / 26;
    const leanZ = dz + Math.round(t * 5);
    const rx = t < 0.7 ? lerp(16.0, 20.5, t / 0.7) : lerp(20.5, 16.5, (t - 0.7) / 0.3);
    const rz = t < 0.65 ? lerp(11.0, 13.5, t / 0.65) : lerp(13.5, 10.5, (t - 0.65) / 0.35);
    for (let oz = -Math.ceil(rz); oz <= Math.ceil(rz); oz += 1) {
      for (let ox = -Math.ceil(rx); ox <= Math.ceil(rx); ox += 1) {
        const d = Math.pow(Math.abs(ox) / rx, 2.4) + Math.pow(Math.abs(oz) / rz, 2.3);
        if (d <= 1.0) {
          const isBand = (y === 82 || y === 94) && d > 0.76;
          set(cx + ox, y, leanZ + oz, isBand ? copperBright : titanStone, isBand ? 'brass' : 'ashlar');
        }
      }
    }
  }
  // Glowing dwarven furnace-heart chest medallion
  box(cx - 4, 84, dz + 15, cx + 4, 92, dz + 16, copperBright, 'brass');
  box(cx - 2, 86, dz + 17, cx + 2, 90, dz + 17, emberGlow, 'emissive_rune');

  // Twin Back Steam-Flue Mantle Pipes & Forge Cape (awesome rear silhouette!)
  for (const sx of [-1, 1]) {
    const fx = cx + sx * 12;
    beam([fx, 68, dz - 10], [fx + sx * 3, 108, dz - 14], 4.0, 3.2, ironDark, 'iron');
    box(fx + sx * 3 - 4, 107, dz - 18, fx + sx * 3 + 4, 110, dz - 10, copperBright, 'brass');
    box(fx + sx * 3 - 2, 109, dz - 16, fx + sx * 3 + 2, 111, dz - 12, emberGlow, 'emissive_rune');
    // Connect pipes firmly into backplate
    beam([fx, 86, dz - 6], [fx + sx * 1, 88, dz - 12], 3.8, 3.5, copper, 'brass');
  }
  // Grounded heavy riveted back mantle anchoring torso behind down to plinth (y = 34..78)
  for (let y = 34; y <= 76; y += 1) {
    const t = (76 - y) / 42;
    const hw = lerp(14, 19, t);
    const bz = Math.round(dz - 11 - t * 6);
    for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx += 1) {
      const isTrim = Math.abs(dx) >= Math.floor(hw) - 1 || y % 12 === 0;
      box(cx + dx, y, bz - 1, cx + dx, y, bz + 2, isTrim ? copper : ironDark, isTrim ? 'brass' : 'iron');
    }
  }

  // Enormous Spiked Segmented Bronze Shoulder Pauldrons
  for (const sx of [-1, 1]) {
    const px = cx + sx * 21;
    ellip(px, 96, dz + 4, 8.8, 7.6, 9.6, copper, 'brass');
    ellip(px + sx * 2, 92, dz + 4, 7.5, 5.2, 8.4, ironDark, 'iron');
    // Forged flange spikes crowning shoulders
    beam([px, 101, dz + 4], [px + sx * 5, 111, dz + 3], 2.8, 1.3, copperBright, 'brass');
    beam([px + sx * 3, 98, dz + 8], [px + sx * 8, 105, dz + 10], 2.2, 1.1, bronze, 'brass');
  }

  // Flat-Topped Dwarven Great-Helm & Glowing Furnace Eyes (y = 97..118)
  const hz = dz + 6;
  box(cx - 8, 97, hz - 7, cx + 8, 113, hz + 8, titanStone, 'ashlar');
  box(cx - 9, 109, hz - 8, cx + 9, 115, hz + 9, copper, 'brass');
  box(cx - 7, 115, hz - 6, cx + 7, 118, hz + 7, ironDark, 'iron');
  // Angular winged cheek-guards + crest fin
  beam([cx, 114, hz + 8], [cx, 121, hz - 5], 2.2, 1.6, copperBright, 'brass');
  for (const sx of [-1, 1]) {
    box(cx + sx * 7, 98, hz + 2, cx + sx * 10, 110, hz + 9, copper, 'brass');
    // Angular iron brow ridge + fiercely glowing furnace eyes (2 vox deep!)
    box(cx + sx * 2, 105, hz + 8, cx + sx * 5, 107, hz + 9, emberGlow, 'emissive_rune');
    box(cx + sx * 2, 105, hz + 7, cx + sx * 5, 107, hz + 8, emberGlow, 'emissive_rune');
  }
  box(cx - 2, 101, hz + 9, cx + 2, 108, hz + 10, copperBright, 'brass'); // Heavy nose guard

  // Magnificent Triple-Braided Runesmith Beard clamped with gleaming copper rings!
  const drawBraid = (ox, len, r) => {
    for (let i = 0; i <= len; i += 1) {
      const y = 98 - i;
      const z = hz + 10 + Math.round(Math.sin(i * 0.22) * 1.1) - Math.round(i * 0.14);
      const isRing = (i === 9 || i === 18 || i === len - 2);
      ellip(cx + ox, y, z, isRing ? r + 1.1 : r, 1.4, isRing ? r + 1.0 : r * 0.85, isRing ? copperBright : basaltDark, isRing ? 'brass' : 'stone');
    }
  };
  drawBraid(0, 29, 3.0);
  drawBraid(-6, 23, 2.3);
  drawBraid(6, 23, 2.3);

  // =========================================================================
  // 5. Dynamic Mid-Strike Arms, Tongs & Colossal Two-Headed War-Hammer
  // =========================================================================
  // Left arm braced forward holding iron blacksmith tongs clamping the glowing billet!
  const lSh = [cx - 21, 93, dz + 4];
  const lEl = [cx - 24, 78, dz + 13];
  const lHa = [cx - 12, 68, az - 1];
  beam(lSh, lEl, 5.2, 4.6, titanStone, 'ashlar');
  ellip(lEl[0], lEl[1], lEl[2], 4.2, 3.8, 4.2, copper, 'brass');
  beam(lEl, lHa, 4.6, 4.0, copper, 'brass');
  ellip(lHa[0], lHa[1], lHa[2], 4.0, 3.5, 4.0, ironDark, 'iron');
  // Long forged iron tongs connecting left fist solidly down to the hot ingot on anvil
  beam([lHa[0], lHa[1] - 1, lHa[2] + 1], [cx - 4, 64, az], 1.5, 1.3, iron, 'forged_metal');
  beam([lHa[0] + 1, lHa[1] + 1, lHa[2] + 1], [cx - 3, 65, az + 1], 1.4, 1.2, iron, 'forged_metal');

  // Right arm raised high mid-strike hefting a Colossal Dwarven Forge-Hammer!
  const rSh = [cx + 21, 94, dz + 4];
  const rEl = [cx + 28, 102, dz + 1];
  const rHa = [cx + 24, 118, dz + 5];
  beam(rSh, rEl, 5.4, 4.8, titanStone, 'ashlar');
  ellip(rEl[0], rEl[1], rEl[2], 4.4, 4.0, 4.4, copperBright, 'brass');
  beam(rEl, rHa, 4.8, 4.2, copper, 'brass');
  ellip(rHa[0], rHa[1], rHa[2], 4.2, 3.8, 4.2, ironDark, 'iron');

  // Massive Iron Shaft & Double-Headed Rune Forge-Hammer tilted dynamically overhead!
  const hBot = [cx + 27, 104, dz + 7];
  const hTop = [cx + 15, 127, dz + 3];
  beam(hBot, hTop, 2.4, 2.6, ironDark, 'iron');
  // Copper grip collars along shaft
  ellip(cx + 26, 106, dz + 6.5, 3.2, 2.0, 3.2, copperBright, 'brass');
  ellip(cx + 18, 122, dz + 4, 3.4, 2.2, 3.4, copperBright, 'brass');

  // Colossal hammered steel & copper head perpendicular to raised shaft (reaches y ~ 134!)
  const headC = [cx + 12, 128, dz + 2];
  const headA = [cx + 0, 123, dz + 1];
  const headB = [cx + 25, 132, dz + 3];
  beam(headA, headB, 6.2, 6.2, ironDark, 'iron');
  // Beveled steel impact faces on both ends + copper collar rings
  ellip(headA[0], headA[1], headA[2], 4.5, 6.6, 6.6, steelFace, 'forged_metal');
  ellip(headB[0], headB[1], headB[2], 4.5, 6.6, 6.6, steelFace, 'forged_metal');
  ellip(headC[0], headC[1], headC[2], 5.6, 7.2, 7.2, copper, 'brass');
  // Glowing forge rune inlaid across front & back of hammer head
  box(headC[0] - 4, headC[1] - 2, headC[2] + 6, headC[0] + 4, headC[1] + 2, headC[2] + 7, emberGlow, 'emissive_rune');
  box(headC[0] - 4, headC[1] - 2, headC[2] - 7, headC[0] + 4, headC[1] + 2, headC[2] - 6, emberGlow, 'emissive_rune');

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
