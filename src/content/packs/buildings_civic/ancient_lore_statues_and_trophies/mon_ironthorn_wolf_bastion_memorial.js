/**
 * @file src/content/packs/buildings_civic/ancient_lore_statues_and_trophies/mon_ironthorn_wolf_bastion_memorial.js
 * Ironthorn Wolf Bastion Memorial (`marches_ironthorn` / `capital_ironthorn_frostgate`).
 *
 * Sculpted at VS = 0.04m (~3.4m W x 2.6m D x 4.6m H):
 * - Severe frost-dusted dark-slate fortress bastion plinth with flared escarpment batter base,
 *   corner iron reinforcing straps, carved battlements/crenellations, snow-packed horizontal
 *   ledges, and twin glowing iron sconce lanterns on flanking front piers.
 * - Monumental crossed forged-iron halberds anchored behind a heavy thorn-wreathed escutcheon
 *   shield framing a draped crimson velvet swallowtail victory banner (`fabric`, RGB <= 0xf0).
 * - Stern frost-dusted dark-slate & iron Highland War-Wolf sentinel perched proudly atop a
 *   jagged northern crag: muscular planted paws, thick layered carved wolf mane/ruff, spiked
 *   iron gorget collar with brass Ironthorn clasp, fierce frost-tipped ears, glowing ice-amber
 *   eyes, and a thick sweeping wolf tail grounded cleanly against the crag behind.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static water.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mon_ironthorn_wolf_bastion_memorial';
export const VOXEL_SIZE_METERS = 0.04;
export const POLITY_ID = 'marches_ironthorn';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'timber',
  'fabric',
  'snow',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 61) {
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
  return { set, box, ellip, beam };
}

function buildGrid() {
  const dimX = 92;
  const dimY = 122;
  const dimZ = 76;
  const cx = 46;
  const cz = 36;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, box, ellip, beam } = makeHelpers(g);

  // Canonical material palettes
  const slateXY = paint('ashlar', 0x454c57, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 });
  const slateZY = paint('ashlar', 0x3b424d, { plane: 'zy', courseH: 5, blockD: 9, variance: 0.08 });
  const slateXZ = paint('ashlar', 0x525a66, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 });
  const slateDark = paint('ashlar', 0x2c313a, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
  const wolfSlate = (x, y, z) => {
    const streak = Math.sin(x * 0.25 + y * 0.18 - z * 0.22);
    const base = streak > 0.55 ? 0x586272 : streak < -0.55 ? 0x343b46 : 0x454e5c;
    return shadeHex(base, 0.94 + hash3(x, y, z, 23) * 0.12);
  };
  const wolfMane = (x, y, z) => shadeHex(0x636e80, 0.94 + hash3(x, y, z, 41) * 0.11);
  const iron = paint('metal', 0x323740, { variance: 0.07 });
  const ironDark = paint('metal', 0x20242b, { variance: 0.06 });
  const steelBlade = paint('metal', 0xa6b3c4, { variance: 0.06 });
  const steelEdge = paint('metal', 0xcbd5e2, { variance: 0.04 });
  const agedBrass = paint('metal', 0xb2873d, { variance: 0.07 });
  const haftWood = paint('timber', 0x4b3526, { plane: 'xy', plankW: 2, plankLen: 16, variance: 0.08 });
  const crimsonCloth = paint('silk', 0x941e26, { variance: 0.06 });
  const crimsonDark = paint('silk', 0x6b141a, { variance: 0.06 });
  const silverThread = paint('silk', 0xc4cbd4, { variance: 0.04 });
  const snowFrost = (x, y, z) => shadeHex(0xd6e0ec, 0.96 + hash3(x, y, z, 79) * 0.06);
  const amberGlow = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffa634 : 0xffd268;
  const eyeGlow = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffc84a : 0xff7824;

  // =========================================================================
  // 1. Frost-Dusted Carved Dark-Slate Bastion Plinth (y = 0..41)
  // =========================================================================
  // Flared escarpment fortress batter base (grounded solid y = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    const hw = Math.round(lerp(42, 34, y / 10));
    const hd = Math.round(lerp(31, 23, y / 10));
    const cham = Math.round(lerp(12, 8, y / 10));
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= hw + hd - cham) {
          set(cx + dx, y, cz + dz, y === 10 ? slateXZ : slateDark, 'stone');
        }
      }
    }
  }
  // Upper frost dusting strictly grounded on solid base batter stone beneath
  for (let dx = -38; dx <= 38; dx += 1) {
    for (let dz = -27; dz <= 27; dz += 1) {
      if (Math.abs(dx) > 30 || Math.abs(dz) > 19) {
        if (g.get(cx + dx, 10, cz + dz) !== 0 && hash3(dx, 10, dz, 11) > 0.38) {
          set(cx + dx, 11, cz + dz, snowFrost, 'snow');
        }
      }
    }
  }

  // Main bastion keep drum (y = 11..33)
  box(cx - 32, 11, cz - 20, cx + 32, 33, cz + 20, (x, y, z) => (
    Math.abs(x - cx) === 32 ? slateZY(x, y, z) : slateXY(x, y, z)
  ), 'ashlar');

  // Heavy forged-iron corner buttress straps & spiked corner finials
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(cx + sx * 32 - 3, 11, cz + sz * 20 - 3, cx + sx * 32 + 3, 35, cz + sz * 20 + 3, ironDark, 'iron');
      for (let ry = 14; ry <= 32; ry += 6) {
        box(cx + sx * 35, ry, cz + sz * 20 - 1, cx + sx * 35, ry + 1, cz + sz * 20 + 1, agedBrass, 'brass');
      }
    }
  }

  // Carved Battlement Crenellations & Machicolations wrapping cornice (y = 33..41)
  box(cx - 34, 33, cz - 22, cx + 34, 36, cz + 22, slateDark, 'stone');
  for (let dx = -33; dx <= 33; dx += 8) {
    box(cx + dx - 2, 37, cz + 19, cx + dx + 2, 41, cz + 23, slateXY, 'ashlar');
    box(cx + dx - 2, 37, cz - 23, cx + dx + 2, 41, cz - 19, slateXY, 'ashlar');
    box(cx + dx - 2, 42, cz + 19, cx + dx + 2, 42, cz + 22, snowFrost, 'snow');
    box(cx + dx - 2, 42, cz - 22, cx + dx + 2, 42, cz - 19, snowFrost, 'snow');
  }
  for (let dz = -18; dz <= 18; dz += 9) {
    box(cx - 35, 37, cz + dz - 2, cx - 31, 41, cz + dz + 2, slateZY, 'ashlar');
    box(cx + 31, 37, cz + dz - 2, cx + 35, 41, cz + dz + 2, slateZY, 'ashlar');
    box(cx - 34, 42, cz + dz - 2, cx - 31, 42, cz + dz + 2, snowFrost, 'snow');
    box(cx + 31, 42, cz + dz - 2, cx + 34, 42, cz + dz + 2, snowFrost, 'snow');
  }
  // Upper deck slab
  box(cx - 31, 36, cz - 19, cx + 31, 39, cz + 19, slateXZ, 'ashlar');

  // Twin low forged-iron ember sconce lanterns on front flanking piers
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 27;
    const lz = cz + 24;
    beam([lx, 18, cz + 20], [lx, 20, lz], 1.6, 1.5, ironDark, 'iron');
    box(lx - 3, 19, lz - 2, lx + 3, 21, lz + 2, ironDark, 'iron');
    box(lx - 2, 22, lz - 1, lx + 2, 25, lz + 1, amberGlow, 'emissive_rune');
    box(lx - 3, 26, lz - 2, lx + 3, 27, lz + 2, iron, 'iron');
    box(lx - 2, 28, lz - 1, lx + 2, 28, lz + 1, snowFrost, 'snow');
  }

  // =========================================================================
  // 2. Crimson Thorn Banner & Crossed Forged-Iron Halberds (+Z Front Face)
  // =========================================================================
  // Banner hanger rod bolted to bastion cornice (+Z = cz + 23)
  box(cx - 12, 34, cz + 21, cx + 12, 35, cz + 24, agedBrass, 'brass');
  box(cx - 13, 33, cz + 22, cx - 12, 36, cz + 24, agedBrass, 'brass');
  box(cx + 12, 33, cz + 22, cx + 13, 36, cz + 24, agedBrass, 'brass');

  // Draped crimson velvet swallowtail victory banner (y = 10..33, RGB <= 0xf0)
  for (let y = 10; y <= 33; y += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      // Swallowtail V-notch cutout at bottom
      if (y < 16 && Math.abs(dx) < (16 - y) * 1.45) continue;
      const flute = Math.round(Math.sin(dx * 0.6) * 0.7);
      const isTrim = Math.abs(dx) >= 9 || (y < 17 && Math.abs(dx) <= (17 - y) * 1.45);
      const thornRing = Math.abs(Math.hypot(dx, y - 24) - 5.2) <= 0.9;
      const col = thornRing ? silverThread : (isTrim ? agedBrass : (flute < 0 ? crimsonDark : crimsonCloth));
      const mat = isTrim ? 'brass' : 'fabric';
      set(cx + dx, y, cz + 23 + flute, col, mat);
      set(cx + dx, y, cz + 22 + flute, isTrim ? agedBrass : crimsonDark, mat);
      // Pin banner flush against plinth wall for zero gaps
      set(cx + dx, y, cz + 21, crimsonDark, 'fabric');
    }
  }

  // Two Monumental Crossed Forged-Iron Halberds rising proud past the battlements!
  for (const sx of [-1, 1]) {
    // Long thick dark-oak & iron-bound polearm shaft angled dramatically across the front face
    const pBot = [cx - sx * 19, 10, cz + 22];
    const pTop = [cx + sx * 27, 66, cz + 22];
    beam(pBot, pTop, 1.5, 1.45, haftWood, 'timber');
    // Connect base into lower escarpment stone cleanly
    box(pBot[0] - 2, 8, cz + 20, pBot[0] + 2, 12, cz + 24, ironDark, 'iron');
    // Iron reinforcing collars along shaft
    for (const t of [0.22, 0.5, 0.76]) {
      const mx = lerp(pBot[0], pTop[0], t);
      const my = lerp(pBot[1], pTop[1], t);
      ellip(mx, my, cz + 22, 2.0, 1.9, 1.9, agedBrass, 'brass');
    }
    // Tall forged-steel spear-point blade crowning the shaft
    const tip = [cx + sx * 35, 76, cz + 22];
    beam(pTop, tip, 2.1, 1.1, steelEdge, 'forged_metal');
    // Broad curved crescent halberd axe-blade projecting outward!
    const axC = [cx + sx * 27, 62, cz + 22];
    beam(axC, [axC[0] + sx * 8, axC[1] - 2, cz + 22], 2.5, 1.8, steelBlade, 'forged_metal');
    beam([axC[0] + sx * 6, axC[1] + 5, cz + 22], [axC[0] + sx * 10, axC[1] - 6, cz + 22], 1.8, 1.4, steelEdge, 'forged_metal');
    // Rear armor-piercing fluke beak opposite axe blade
    beam(axC, [axC[0] - sx * 6, axC[1] + 3, cz + 22], 1.8, 1.1, steelBlade, 'forged_metal');
    // Tie upper halberd crossing solidly into bastion battlement pier behind
    beam([cx + sx * 16, 40, cz + 22], [cx + sx * 16, 40, cz + 19], 1.8, 1.8, ironDark, 'iron');
  }

  // Heavy Iron-and-Brass Thorn Escutcheon Shield pinning halberd crossing!
  for (let dy = -6; dy <= 6; dy += 1) {
    const hw = dy < 0 ? Math.max(1, 5.5 + dy * 0.78) : 5.5;
    for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx += 1) {
      const isRim = Math.abs(dx) >= Math.floor(hw) - 0.5 || dy >= 5 || dy <= -5;
      set(cx + dx, 26 + dy, cz + 25, isRim ? agedBrass : ironDark, isRim ? 'brass' : 'iron');
      set(cx + dx, 26 + dy, cz + 24, ironDark, 'iron');
    }
  }
  ellip(cx, 27, cz + 26, 2.0, 2.2, 1.2, agedBrass, 'brass');

  // =========================================================================
  // 3. Frost-Dusted Jagged Crag & Stern Highland War-Wolf Sentinel (y = 40..113)
  // =========================================================================
  // Stepped jagged dark-slate rock crag atop the bastion deck (y = 40..54)
  for (let y = 40; y <= 54; y += 1) {
    const t = (y - 40) / 14;
    const rx = lerp(24, 15, t);
    const rz = lerp(16, 12, t);
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const jag = Math.sin(dx * 0.35 + y * 0.25) * 1.4;
        if ((dx * dx) / ((rx + jag) * (rx + jag)) + (dz * dz) / (rz * rz) <= 1.0) {
          const isSnow = y >= 52 && dz < 6 && hash3(dx, y, dz, 31) > 0.35;
          set(cx + dx, y, cz - 1 + dz, isSnow ? snowFrost : slateDark, isSnow ? 'snow' : 'stone');
        }
      }
    }
  }

  // Proud Highland War-Wolf Body (standing stern & alert facing +Z!)
  const wz = cz - 1;
  // Muscular haunches crouched atop rear crag (slightly lower rear stance)
  ellip(cx, 66, wz - 11, 9.6, 8.8, 10.6, wolfSlate, 'ashlar');
  // Lean muscular waist
  ellip(cx, 70, wz - 2, 8.0, 8.0, 9.6, wolfSlate, 'ashlar');
  // Broad massive armored northern wolf ribcage & chest leaning boldly forward
  ellip(cx, 76, wz + 7, 10.8, 10.4, 10.8, wolfSlate, 'ashlar');

  // Four powerful planted wolf legs with sharp sculpted hocks, knees & clawed paws
  for (const sx of [-1, 1]) {
    // Forelegs braced straight down onto front bastion parapet crag!
    const fTop = [cx + sx * 8, 72, wz + 10];
    const fKnee = [cx + sx * 8, 59, wz + 13];
    const fPaw = [cx + sx * 8, 51, wz + 16];
    beam(fTop, fKnee, 4.6, 3.4, wolfSlate, 'ashlar');
    beam(fKnee, fPaw, 3.2, 2.8, wolfSlate, 'ashlar');
    box(fPaw[0] - 3, 40, fPaw[2] - 4, fPaw[0] + 3, 50, fPaw[2] + 3, slateDark, 'stone'); // Anchored straight to deck
    box(fPaw[0] - 3, 49, fPaw[2] + 2, fPaw[0] + 3, 52, fPaw[2] + 5, iron, 'iron'); // Iron claw greave cap

    // Muscular rear haunch legs braced firmly onto rear crag
    const hHip = [cx + sx * 8, 65, wz - 12];
    const hHock = [cx + sx * 8, 54, wz - 16];
    const hPaw = [cx + sx * 8, 46, wz - 11];
    beam(hHip, hHock, 5.2, 3.5, wolfSlate, 'ashlar');
    beam(hHock, hPaw, 3.2, 2.8, wolfSlate, 'ashlar');
    box(hPaw[0] - 3, 40, hPaw[2] - 4, hPaw[0] + 3, 46, hPaw[2] + 3, slateDark, 'stone');
  }

  // Sweeping Thick Bushy Wolf Tail curling sternly down & grounding onto crag (-Z)
  beam([cx, 66, wz - 20], [cx, 56, wz - 27], 4.2, 4.5, wolfMane, 'ashlar');
  beam([cx, 56, wz - 27], [cx, 45, wz - 23], 4.4, 3.2, wolfSlate, 'ashlar');
  beam([cx, 45, wz - 23], [cx, 41, wz - 18], 3.0, 2.4, slateDark, 'stone');

  // Layered Carved Wolf Mane / Ruff hugging broad shoulders & neck
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const mx = cx + Math.cos(a) * 9.5;
    const mz = wz + 11 + Math.sin(a) * 6.5;
    const my = 80 + Math.sin(a) * 2.5;
    beam([mx, my, mz], [mx + Math.cos(a) * 3.8, my - 5, mz + Math.sin(a) * 2.0 - 3], 3.2, 1.4, wolfMane, 'ashlar');
  }

  // Heavy Iron Spiked War-Gorget Collar & Brass Ironthorn Medallion
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    ellip(cx + Math.cos(a) * 8.4, 81.5, wz + 12 + Math.sin(a) * 6.8, 1.8, 2.1, 1.8, ironDark, 'iron');
    if (i % 4 === 0 && Math.sin(a) > -0.2) {
      beam([cx + Math.cos(a) * 8.4, 81.5, wz + 12 + Math.sin(a) * 6.8], [cx + Math.cos(a) * 12.2, 81.5, wz + 12 + Math.sin(a) * 9.2], 1.4, 0.8, steelEdge, 'forged_metal');
    }
  }
  ellip(cx, 77, wz + 19, 3.0, 3.2, 1.6, agedBrass, 'brass');

  // Stern Upward-Angled Battle-Scarred War-Wolf Head (y = 85..114)
  beam([cx, 81, wz + 9], [cx, 93, wz + 15], 7.4, 6.2, wolfSlate, 'ashlar');
  ellip(cx, 96, wz + 16, 6.4, 6.2, 6.8, wolfSlate, 'ashlar');
  // Broad fierce upper muzzle + slight open snarling lower jaw
  beam([cx, 95, wz + 19], [cx, 97, wz + 30], 4.6, 3.0, wolfSlate, 'ashlar');
  beam([cx, 90, wz + 19], [cx, 91, wz + 28], 3.8, 2.4, slateDark, 'ashlar');
  // Bright steel-ivory canine fangs gripping the fierce snarl!
  box(cx - 2, 92, wz + 26, cx - 2, 94, wz + 27, steelEdge, 'forged_metal');
  box(cx + 2, 92, wz + 26, cx + 2, 94, wz + 27, steelEdge, 'forged_metal');
  // Dark iron nose pad & glowing fierce amber-crimson rune eyes (2 vox deep!)
  box(cx - 2, 96, wz + 30, cx + 2, 98, wz + 32, ironDark, 'iron');
  for (const sx of [-1, 1]) {
    box(cx + sx * 4, 98, wz + 19, cx + sx * 5, 100, wz + 21, eyeGlow, 'emissive_rune');
    // Jagged sharp pointed frost-tipped wolf ears (thick >= 2 vox for LOD1!)
    beam([cx + sx * 4.5, 101, wz + 14], [cx + sx * 7.5, 112, wz + 11], 2.6, 1.35, wolfSlate, 'ashlar');
    // Armored angular iron wolf brow plate
    beam([cx + sx * 2, 101, wz + 21], [cx + sx * 6, 102, wz + 16], 1.6, 1.3, iron, 'iron');
  }
  // Surface-hugging windblown frost dusting strictly on exposed upward wolf & crag faces
  for (let z = 8; z < dimZ - 4; z += 1) {
    for (let x = 14; x < dimX - 14; x += 1) {
      if (Math.abs(x - cx) > 22) continue;
      for (let y = dimY - 3; y >= 43; y -= 1) {
        if (g.get(x, y, z) !== 0) {
          const isWolfTop = y >= 62 && y <= 113;
          const isCragTop = y >= 44 && y <= 55;
          if ((isWolfTop || isCragTop) && g.get(x, y + 1, z) === 0) {
            const onSpine = y >= 76 && Math.abs(x - cx) <= 7;
            const onEarTip = y >= 109 && Math.abs(x - cx) >= 5;
            const onForehead = y >= 100 && z >= wz + 13 && Math.abs(x - cx) <= 4;
            if ((onEarTip || onSpine || onForehead || (isCragTop && hash3(x, y, z, 211) > 0.52)) && hash3(x, y, z, 223) > 0.28) {
              set(x, y, z, snowFrost, 'snow');
            }
          }
          break;
        }
      }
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
