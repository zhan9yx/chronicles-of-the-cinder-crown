/**
 * @file src/content/packs/labyrinth_structures/boss_arena_setpieces/boss_sunken_bell_drowned_belfry_altar.js
 * T3 Boss Arena Centerpiece: Sunken Bell Drowned Belfry Altar (`mistfen_willow_mire`).
 *
 * Sculpted at VS = 0.05m (~5.2m W x 4.8m D x 4.8m H):
 * - Massive cracked hollow verdigris-bronze abbey cathedral bell pitched at a dramatic tilted
 *   angle (~28 deg pitch, ~14 deg roll) half-embedded in broken mossy limestone flagstones and
 *   heaved rubble wedges.
 * - Snapped rotting oak headstock bell-yoke beam bolted diagonally across the crown canons,
 *   exposed heartwood endgrain, heavy forged-iron clapper anchored inside the hollow bell throat,
 *   and jagged lightning-bolt fracture glowing softly with pale-teal spectral spirit energy.
 * - Ringed by six wrought-iron Gothic chain posts linked by unbroken drooping catenary iron
 *   chains and four tall wrought-iron spirit braziers burning pale-teal ghostflame (`emissive_rune`).
 * - Rich wet mire moss cushions and trailing ivy/willow fronds clinging organically across the
 *   broken flagstones, bell skirt, and iron chains.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static fluid.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'boss_sunken_bell_drowned_belfry_altar';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'mistfen_willow_mire';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'brass',
  'emissive_rune',
  'endgrain',
  'foliage',
  'forged_metal',
  'iron',
  'stone',
  'timber',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 157) {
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
  const chainCatenary = (p0, p1, sag, col, mat, linkMat) => {
    const segs = 16;
    let prev = p0;
    for (let i = 1; i <= segs; i += 1) {
      const t = i / segs;
      const drop = Math.sin(t * Math.PI) * sag;
      const cur = [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t) - drop, lerp(p0[2], p1[2], t)];
      beam(prev, cur, 1.35, 1.35, col, mat);
      if (i % 2 === 0 && i < segs) {
        ellip(cur[0], cur[1], cur[2], 1.75, 1.85, 1.75, linkMat ? paint('metal', 0x58646a, { variance: 0.05 }) : col, linkMat || mat);
      }
      prev = cur;
    }
  };
  return { set, clear, box, ellip, beam, chainCatenary };
}

function buildGrid() {
  const dimX = 108;
  const dimY = 100;
  const dimZ = 100;
  const cx = 54;
  const cz = 50;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, clear, box, ellip, beam, chainCatenary } = makeHelpers(g);

  // Canonical material palettes
  const stoneXY = paint('ashlar', 0x62675f, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 });
  const stoneXZ = paint('ashlar', 0x6f756a, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.08 });
  const rubbleCol = (x, y, z) => {
    const damp = clamp((10 - y) * 0.06, 0, 0.3);
    const base = mixHex(0x4b524a, 0x6f7468, hash3(x, y, z, 29));
    return shadeHex(base, 0.96 - damp);
  };
  const oakXY = paint('timber', 0x453528, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 });
  const endOak = paint('endgrain', 0x86674a, { variance: 0.07 });
  const ironDark = paint('metal', 0x262c30, { variance: 0.06 });
  const steelEdge = paint('metal', 0x6b7b82, { variance: 0.05 });
  const mossCol = (x, y, z) => {
    const w = Math.sin(x * 0.23 + z * 0.19 - y * 0.15) * 0.5 + 0.5;
    return shadeHex(mixHex(0x284d2c, 0x567f3d, w * 0.8 + hash3(x, y, z, 67) * 0.25), 0.94 + hash3(x, y, z, 71) * 0.1);
  };
  const spiritTeal = (x, y, z) => {
    const n = hash3(x, y, z, 101);
    if (n > 0.72) return 0xbafaf0;
    if (n > 0.34) return 0x4de2cd;
    return 0x1c998f;
  };
  const bellVerdigris = (x, y, z) => {
    const patina = Math.sin(x * 0.14 + y * 0.11 - z * 0.17) * 0.5 + 0.5;
    const n = hash3(x, y, z, 53);
    return shadeHex(mixHex(0x316c60, 0x5ea392, clamp(patina * 0.75 + n * 0.3, 0, 1)), 0.95 + n * 0.09);
  };
  const bellBronze = (x, y, z) => {
    const n = hash3(x, y, z, 59);
    return shadeHex(mixHex(0x6b4e2f, 0xa87c43, clamp(n * 0.85, 0, 1)), 0.95 + n * 0.08);
  };

  // =========================================================================
  // 1. Broken Mossy Limestone Flagstone Crater Dais (5.2m W x 4.8m D)
  //    x: 2..105 (104 vox = 5.20m), z: 2..97 (96 vox = 4.80m)
  // =========================================================================
  // Grounded broken circular/octagonal flagstone courtyard floor (y = 0..4)
  for (let z = 2; z <= 97; z += 1) {
    for (let x = 2; x <= 105; x += 1) {
      const rx = (x - cx) / 51.5;
      const rz = (z - cz) / 47.5;
      const r = Math.hypot(rx, rz);
      const edgeNoise = Math.sin(Math.atan2(rz, rx) * 7.0) * 0.055 + Math.cos(Math.atan2(rz, rx) * 11.0) * 0.03;
      if (r > 0.97 + edgeNoise) continue;
      // Stepped outer broken lip + higher inner impact altar ring
      let topY = r > 0.84 ? 2 : (r > 0.58 ? 4 : 6);
      // Natural flagstone settlement heave near the bell impact crater (slightly +X/+Z tilted side)
      const tiltHeave = (x - cx) * 0.05 + (z - cz) * 0.04;
      if (r < 0.62 && r > 0.34) topY += Math.round(clamp(tiltHeave * 1.4, -1, 3));
      const patch = Math.sin(x * 0.17 + z * 0.21) + Math.cos(x * 0.09 - z * 0.13);
      for (let y = 0; y <= topY; y += 1) {
        const isMoss = y === topY && patch > 0.95 && r > 0.42;
        const mat = isMoss ? 'foliage' : (y === topY ? 'ashlar' : 'stone');
        const col = isMoss ? mossCol : (y === topY ? stoneXZ : rubbleCol);
        set(x, y, z, col, mat);
      }
    }
  }
  // Cardinal broken abbey flagstone buttress slabs to hit crisp 5.2m x 4.8m footprint
  box(2, 0, cz - 11, 10, 3, cz + 11, stoneXZ, 'ashlar');
  box(97, 0, cz - 11, 105, 3, cz + 11, stoneXZ, 'ashlar');
  box(cx - 12, 0, 2, cx + 12, 3, 9, stoneXZ, 'ashlar');
  box(cx - 12, 0, 90, cx + 12, 3, 97, stoneXZ, 'ashlar');

  // Impact crater stone wedges heaving upward around the embedded lower bell skirt!
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rad = 22 + (i % 3) * 3;
    const wx = cx + Math.cos(a) * rad;
    const wz = cz + Math.sin(a) * rad;
    const h = 9 + (i % 2) * 4 + (a > 0.2 && a < 2.2 ? 4 : 0);
    beam([wx, 2, wz], [wx + Math.cos(a) * 5.0, h, wz + Math.sin(a) * 5.0], 4.2, 2.2, rubbleCol, 'stone');
    if (i % 2 === 0) {
      ellip(wx + Math.cos(a) * 2.5, h - 1, wz + Math.sin(a) * 2.5, 3.2, 1.8, 3.2, mossCol, 'foliage');
    }
  }

  // Ruined Gothic Abbey Belfry Arch Stumps framing the rear edge (-Z) for dramatic framing!
  for (const sx of [-1, 1]) {
    const px = cx + sx * 29;
    const pz = cz - 25;
    box(px - 6, 0, pz - 6, px + 6, sx < 0 ? 48 : 34, pz + 6, stoneXY, 'ashlar');
    // Broken jagged stone upper courses
    beam([px - sx * 2, sx < 0 ? 47 : 33, pz], [px - sx * 12, sx < 0 ? 60 : 45, pz + 2], 4.5, 2.5, rubbleCol, 'stone');
    box(px - 7, 10, pz - 7, px + 7, 13, pz + 7, stoneXY, 'ashlar');
    // Draped wet mire ivy/moss over stone arch piers
    beam([px + sx * 5, sx < 0 ? 42 : 28, pz + 4], [px + sx * 4, 8, pz + 6], 2.0, 1.5, mossCol, 'foliage');
  }

  // =========================================================================
  // 2. Massive Tilted Cracked Verdigris-Bronze Abbey Cathedral Bell
  //    Local axis tilted dramatically (~38 deg forward toward +Z, ~-20 deg roll)
  // =========================================================================
  const pitch = 0.66; // ~37.8 deg pitched dramatically sideways/forward
  const roll = -0.35; // ~-20 deg roll
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);

  // Bell mouth center sits right down in the stone floor crater so lower rim embeds cleanly
  const bellBaseX = cx + 2;
  const bellBaseY = 12;
  const bellBaseZ = cz + 6;

  // Orthonormal basis of the tilted bell (U = right, V = up along bell axis, W = front)
  const worldFromBell = (lx, ly, lz) => {
    // Roll around Z first, then pitch around X
    const x1 = lx * cr - ly * sr;
    const y1 = lx * sr + ly * cr;
    const z1 = lz;
    const x2 = x1;
    const y2 = y1 * cp - z1 * sp;
    const z2 = y1 * sp + z1 * cp;
    return [bellBaseX + x2, bellBaseY + y2, bellBaseZ + z2];
  };

  // Classic broad medieval abbey cathedral bell profile (unmistakably bell-shaped, NOT a narrow cone!)
  const bellOuterRadius = (ly) => {
    const t = clamp(ly / 50, 0, 1);
    if (t < 0.24) return lerp(28.5, 19.6, t / 0.24); // Bold wide flared sound-bow lip
    if (t < 0.72) return lerp(19.6, 15.8, (t - 0.24) / 0.48); // Broad rounded barrel waist
    if (t < 0.90) return lerp(15.8, 12.2, (t - 0.72) / 0.18); // Classic full cathedral bell shoulder
    return lerp(12.2, 5.2, (t - 0.90) / 0.10); // Broad domed crown cap
  };

  // Stamp thick hollow bell shell directly in world voxel space via inverse rotation!
  const bellFromWorld = (wx, wy, wz) => {
    const dx = wx - bellBaseX;
    const dy = wy - bellBaseY;
    const dz = wz - bellBaseZ;
    // Inverse pitch around X
    const x1 = dx;
    const y1 = dy * cp + dz * sp;
    const z1 = -dy * sp + dz * cp;
    // Inverse roll around Z
    return [x1 * cr + y1 * sr, -x1 * sr + y1 * cr, z1];
  };

  for (let y = 5; y <= 84; y += 1) {
    for (let z = 6; z <= 94; z += 1) {
      for (let x = 12; x <= 96; x += 1) {
        const [lx, ly, lz] = bellFromWorld(x, y, z);
        if (ly < -2 || ly > 51) continue;
        const r = Math.hypot(lx, lz);
        const rOut = bellOuterRadius(ly);
        const wallThick = ly < 11 ? 4.4 : (ly < 41 ? 3.5 : 4.2);
        const rIn = ly > 46 ? 0 : Math.max(0, rOut - wallThick);
        if (r > rOut + 0.6 || r < rIn - 0.3) continue;

        // Dramatic jagged lightning-bolt fracture tearing up the front-facing bronze skirt!
        const ang = Math.atan2(lz, lx); // front (+lz) ~ PI/2
        const crackCenter = 1.48 + Math.sin(ly * 0.22) * 0.18 + Math.sin(ly * 0.55) * 0.08;
        const crackHalf = ly < 34 ? lerp(0.16, 0.045, ly / 34) : 0;
        const inCrack = ly < 34 && Math.abs(ang - crackCenter) < crackHalf;
        if (inCrack) {
          // Pale-teal haunting ghostfire glow wedged deep along inner crack walls!
          if (r < rOut - 1.2 && r >= rIn) {
            set(x, y, z, spiritTeal, 'emissive_rune');
          }
          continue;
        }
        // Highlight raised ornamental bronze inscription bands & worn sound-bow ring
        const isBand = (ly >= 7.5 && ly <= 10.0) || (ly >= 19 && ly <= 21) || (ly >= 36 && ly <= 38.2);
        const isOuterLip = r >= rOut - 0.9 && (isBand || ly < 4.5);
        const isCrackedEdge = ly < 34 && Math.abs(ang - crackCenter) < crackHalf + 0.07;
        const col = isCrackedEdge
          ? spiritTeal
          : (isOuterLip ? bellBronze : bellVerdigris);
        const mat = isCrackedEdge ? 'emissive_rune' : 'brass';
        set(x, y, z, col, mat);

        // Wet moss cushions pooling along upward-facing tilted shoulder ledges
        if (r >= rOut - 0.7 && ly > 16 && ly < 44 && lz < -4 && Math.sin(x * 0.28 + y * 0.17) > 0.55) {
          set(x, y + 1, z, mossCol, 'foliage');
        }
      }
    }
  }

  // Heavy bronze crown suspension loops (canons) & forged-iron repair straps riveted on rim
  const crownCenter = worldFromBell(0, 50, 0);
  for (let i = -2; i <= 2; i += 1) {
    const pA = worldFromBell(i * 4.2, 48, -4.5);
    const pB = worldFromBell(i * 4.2, 57, 0);
    const pC = worldFromBell(i * 4.2, 48, 4.5);
    beam(pA, pB, 2.1, 1.9, bellBronze, 'brass');
    beam(pB, pC, 2.1, 1.9, bellBronze, 'brass');
  }
  // Riveted wrought-iron emergency patch straps crossing the jagged crack
  for (const ry of [11, 24]) {
    const rr = bellOuterRadius(ry) + 0.8;
    const pL = worldFromBell(-rr * 0.34, ry, rr * 0.95);
    const pR = worldFromBell(rr * 0.44, ry, rr * 0.91);
    beam(pL, pR, 1.6, 1.6, ironDark, 'iron');
    ellip(pL[0], pL[1], pL[2], 2.0, 2.0, 2.0, steelEdge, 'forged_metal');
    ellip(pR[0], pR[1], pR[2], 2.0, 2.0, 2.0, steelEdge, 'forged_metal');
  }

  // Massive Snapped Rotting Oak Headstock Bell-Yoke Beam still bolted across crown!
  const yokeLeft = worldFromBell(-25, 59, 0);
  const yokeRight = worldFromBell(21, 59, 0);
  beam(yokeLeft, yokeRight, 4.4, 4.4, oakXY, 'timber');
  beam(worldFromBell(-14, 53, 0), worldFromBell(14, 53, 0), 3.6, 3.6, oakXY, 'timber');
  // Exposed jagged splintered endgrain heartwood on snapped headstock beam ends
  ellip(yokeLeft[0], yokeLeft[1], yokeLeft[2], 3.8, 3.8, 3.8, endOak, 'endgrain');
  ellip(yokeRight[0], yokeRight[1], yokeRight[2], 3.6, 3.6, 3.6, endOak, 'endgrain');
  // Forged iron yoke axle plate & strap bolts clamping crown to timber
  for (const bxOff of [-10, 0, 10]) {
    beam(worldFromBell(bxOff, 48, -5.0), worldFromBell(bxOff, 63, -5.0), 1.6, 1.6, ironDark, 'iron');
    beam(worldFromBell(bxOff, 48, 5.0), worldFromBell(bxOff, 63, 5.0), 1.6, 1.6, ironDark, 'iron');
    beam(worldFromBell(bxOff, 63, -5.5), worldFromBell(bxOff, 63, 5.5), 1.6, 1.6, ironDark, 'iron');
  }
  beam(yokeLeft, worldFromBell(-31, 59, 0), 2.1, 1.9, steelEdge, 'forged_metal');
  // Extra vertical solid beam prop anchoring left-lower bell edge cleanly to stone rubble
  beam(worldFromBell(-18, 8, -16), [cx - 26, 2, cz - 14], 4.2, 5.2, rubbleCol, 'stone');

  // Heavy Suspended Iron Bell Clapper visible inside tilted hollow bell throat!
  const clapperTop = worldFromBell(0, 44, 0);
  const clapperBulb = [bellBaseX - 3, 18, bellBaseZ + 12];
  beam(clapperTop, clapperBulb, 2.2, 2.0, ironDark, 'iron');
  ellip(clapperBulb[0], clapperBulb[1], clapperBulb[2], 5.0, 5.2, 5.0, ironDark, 'iron');
  ellip(clapperBulb[0], clapperBulb[1], clapperBulb[2] + 2.2, 3.0, 3.0, 2.8, steelEdge, 'forged_metal');
  // Faint pale-teal spirit hearth altar flame glowing deep inside the bell mouth
  ellip(cx + 1, 9, cz + 4, 5.5, 4.0, 5.5, spiritTeal, 'emissive_rune');
  beam([cx + 1, 6, cz + 4], [bellBaseX + 1, 20, bellBaseZ + 1], 4.2, 2.2, spiritTeal, 'emissive_rune');

  // =========================================================================
  // 3. Ring of 6 Wrought-Iron Chain Posts + Unbroken Catenary Chains
  //    + 4 Tall Pale-Teal Spirit Braziers
  // =========================================================================
  const postCoords = [];
  for (let i = 0; i < 6; i += 1) {
    // Open slightly in front (+Z center gap) to frame the cracked bell throat clearly!
    const ang = (i / 6) * Math.PI * 2 - Math.PI * 0.5 + 0.52;
    const px = cx + Math.cos(ang) * 41;
    const pz = cz + Math.sin(ang) * 37;
    postCoords.push([px, pz, i]);
    // Grounded stone plinth collar
    box(px - 4, 0, pz - 4, px + 4, 8, pz + 4, stoneXY, 'ashlar');
    // Wrought-iron square-to-octagonal chain post rising to y = 32..36
    const pTop = 34 + (i % 2) * 3;
    beam([px, 6, pz], [px, pTop, pz], 2.2, 1.75, ironDark, 'iron');
    box(px - 3, 24, pz - 3, px + 3, 26, pz + 3, ironDark, 'iron');
    // Ornate Gothic spearhead finial
    beam([px, pTop, pz], [px, pTop + 7, pz], 2.2, 0.9, steelEdge, 'forged_metal');
    // Trailing damp fen moss clinging to post base
    ellip(px + 2, 7, pz + 1, 2.5, 2.2, 2.5, mossCol, 'foliage');
  }
  // Connect posts with drooping catenary wrought-iron chains (leave one dramatic front opening gap!)
  for (let i = 0; i < 6; i += 1) {
    if (i === 1) continue; // Front ceremonial entrance framing cracked bell mouth
    const a = postCoords[i];
    const b = postCoords[(i + 1) % 6];
    chainCatenary([a[0], 25, a[1]], [b[0], 25, b[1]], 7.5, ironDark, 'iron', 'forged_metal');
  }

  // Four Tall Glowing Pale-Teal Spirit Braziers anchoring the diagonal corners of the ring!
  for (const [bx, bz, bh] of [
    [cx - 33, cz + 29, 36],
    [cx + 33, cz + 29, 36],
    [cx - 37, cz - 23, 44],
    [cx + 37, cz - 23, 44],
  ]) {
    box(bx - 5, 0, bz - 5, bx + 5, 6, bz + 5, stoneXY, 'ashlar');
    // Splayed wrought-iron tripod legs converging at forged collar
    for (let k = 0; k < 3; k += 1) {
      const a = (k / 3) * Math.PI * 2 + 0.4;
      beam([bx + Math.cos(a) * 4.5, 5, bz + Math.sin(a) * 4.5], [bx, bh - 6, bz], 1.6, 1.5, ironDark, 'iron');
    }
    beam([bx, 5, bz], [bx, bh - 4, bz], 1.8, 1.5, ironDark, 'iron');
    // Flared iron brazier basket with bronze rim trim
    ellip(bx, bh - 1, bz, 5.4, 3.0, 5.4, ironDark, 'iron');
    box(bx - 5, bh + 1, bz - 5, bx + 5, bh + 2, bz + 5, bellBronze, 'brass');
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      beam(
        [bx + Math.cos(a) * 4.3, bh - 3, bz + Math.sin(a) * 4.3],
        [bx + Math.cos(a) * 5.8, bh + 5.5, bz + Math.sin(a) * 5.8],
        1.15, 0.9, steelEdge, 'forged_metal'
      );
    }
    // Blazing pale-teal ghostfire core (thick for LOD1!)
    ellip(bx, bh + 4.5, bz, 3.6, 4.8, 3.6, spiritTeal, 'emissive_rune');
    beam([bx, bh + 7, bz], [bx + (bx < cx ? 1.2 : -1.2), bh + 12.5, bz], 2.1, 1.0, spiritTeal, 'emissive_rune');
  }

  // Hanging moss/willow fen tendrils draping from snapped oak yoke beam & crown!
  for (let i = 0; i < 6; i += 1) {
    const start = worldFromBell(-20 + i * 7.5, 58, 3.5);
    const len = 10 + (i % 3) * 5;
    beam(start, [start[0] + Math.sin(i) * 1.5, start[1] - len, start[2] + 1], 1.4, 0.9, mossCol, 'foliage');
  }

  // Antique forged-iron bell suspension loop & snapped chain hook crowning the fallen yoke
  const ringTop = worldFromBell(0, 66, 0);
  beam(crownCenter, ringTop, 2.3, 2.0, ironDark, 'iron');
  for (let s = 0; s < 16; s += 1) {
    const a = (s / 16) * Math.PI * 2;
    ellip(ringTop[0] + Math.cos(a) * 5.2, ringTop[1] + 5.5 + Math.sin(a) * 5.2, ringTop[2], 1.6, 1.6, 1.6, ironDark, 'iron');
  }
  ellip(ringTop[0], ringTop[1] + 10.7, ringTop[2], 2.2, 2.0, 2.2, bellBronze, 'brass');
  // One taller abbey ruin arch finial rises behind the bell to give dramatic gothic height!
  beam([cx - 29, 46, cz - 25], [cx - 27, 82, cz - 24], 3.8, 2.0, stoneXY, 'ashlar');
  beam([cx - 27, 82, cz - 24], [cx - 27, 90, cz - 24], 2.0, 1.0, steelEdge, 'forged_metal');
  ellip(cx - 27, 74, cz - 21, 2.8, 3.8, 2.8, spiritTeal, 'emissive_rune');

  // Clear stray tiny air specks near bell exterior while leaving grounded contacts intact
  clear(0, 0, 0);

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
