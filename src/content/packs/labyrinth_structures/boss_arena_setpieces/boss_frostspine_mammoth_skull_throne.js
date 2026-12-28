/**
 * @file src/content/packs/labyrinth_structures/boss_arena_setpieces/boss_frostspine_mammoth_skull_throne.js
 * T3 Boss Arena Centerpiece: Frostspine Mammoth Skull Throne (`alpine_frost_ridge`).
 *
 * Sculpted at VS = 0.05m (~5.2m W x 4.6m D x 4.8m H):
 * - Towering alpine warlord throne carved into frost-cracked glacial basalt and translucent
 *   glacial frost-ice (`ice` + `glaze`), rising atop broad stepped stone dais stairs inlaid
 *   with glowing blue-teal Frostgate rune channels and banked alpine snowdrifts (`snow`).
 * - Backed by a colossal bleached ancient horned mammoth skull (canonical bone `ashlar`):
 *   high domed woolly-mammoth cranium, ridged brow & cheekbones, deep dark sockets glowing
 *   with icy blue-teal soul fire, triangular nasal trunk cavity, forged-iron harness bands,
 *   sweeping curved upper war-horns, and giant sweeping bronze-banded ivory tusks arching
 *   forward around the throne armrests like monumental guardian ribs.
 * - Draped white-grey frost-behemoth fur pelt (`fur`) spilling across the carved stone seat
 *   and armrests, flanked by four blue-teal Frostgate rune braziers (`emissive_rune`).
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static fluid.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'boss_frostspine_mammoth_skull_throne';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'alpine_frost_ridge';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'brass',
  'emissive_rune',
  'forged_metal',
  'fur',
  'glaze',
  'ice',
  'iron',
  'snow',
  'stone',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 263) {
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

function buildGrid() {
  const dimX = 108;
  const dimY = 100;
  const dimZ = 96;
  const cx = 54;
  const cz = 41; // Skull monolith rises aft so giant ivory tusks sweep majestically forward!

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, clear, box, ellip, beam, polyline } = makeHelpers(g);

  // Canonical alpine warlord material palettes
  const basaltXY = paint('ashlar', 0x454e59, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 });
  const basaltXZ = paint('ashlar', 0x4d5866, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const glacierRock = (x, y, z) => {
    const strata = Math.sin(y * 0.29 + Math.cos(x * 0.15 + z * 0.12) * 1.4) * 0.08;
    const base = mixHex(0x313a45, 0x576678, 0.5 + strata * 2.5 + (hash3(x, y, z, 31) - 0.5) * 0.3);
    return shadeHex(base, 0.95 + strata);
  };
  const frostIce = (x, y, z) => {
    const streak = Math.sin(y * 0.22 - x * 0.18 + z * 0.14) * 0.5 + 0.5;
    return shadeHex(mixHex(0x52a8d8, 0xbfe8fb, clamp(streak * 0.78 + hash3(x, y, z, 41) * 0.25, 0, 1)), 0.95 + streak * 0.06);
  };
  const mirrorGlaze = (x, y, z) => {
    const facet = Math.sin(x * 0.26 + y * 0.19 - z * 0.24);
    return shadeHex(facet > 0.35 ? 0x9ce0f5 : (facet < -0.35 ? 0x2c6e94 : 0x4da0cc), 0.96);
  };
  const snowDrift = (x, y, z) => shadeHex(mixHex(0xc8d8e6, 0xe8eff5, 0.55 + Math.sin(x * 0.19 + z * 0.17) * 0.35), 0.97 + hash3(x, y, z, 53) * 0.03);
  const boneIvory = (x, y, z) => {
    const grain = Math.sin(x * 0.22 + y * 0.12 - z * 0.19) * 0.04;
    return shadeHex(mixHex(0xccc0a8, 0xe6decb, 0.52 + (hash3(x, y, z, 67) - 0.5) * 0.45), 0.98 + grain);
  };
  const tuskIvory = (x, y, z, t = 0) => {
    const ring = Math.sin(t * 28.0) * 0.035;
    return shadeHex(mixHex(0x9e8f75, 0xeae4d6, clamp(0.32 + t * 0.68, 0, 1)), 0.97 + ring);
  };
  const hornBone = (x, y, z, t = 0) => shadeHex(mixHex(0xb8aa90, 0x3b3838, clamp(t * 1.1, 0, 1)), 0.95 + hash3(x, y, z, 73) * 0.08);
  const frostFur = (x, y, z) => {
    const strandWave = Math.sin(x * 0.72 + Math.sin(y * 0.45) * 1.4) * 0.5 + 0.5;
    const patch = Math.sin(x * 0.24 - z * 0.21 + y * 0.19) * 0.5 + 0.5;
    const h = hash3(x, y, z, 89);
    const warmDark = 0x5c534a;
    const midPelt = 0x9b9288;
    const frostTip = 0xd9d3c9;
    const base = patch > 0.62 ? mixHex(midPelt, frostTip, strandWave * 0.85) : mixHex(warmDark, midPelt, strandWave * 0.75 + h * 0.25);
    return shadeHex(base, 0.90 + h * 0.14);
  };
  const ironDark = paint('metal', 0x262d36, { variance: 0.06 });
  const steelEdge = paint('metal', 0x8ea2b8, { variance: 0.05 });
  const bronzeClan = paint('metal', 0xb38b48, { variance: 0.06 });
  const frostFlame = (x, y, z) => {
    const n = hash3(x, y, z, 113);
    if (n > 0.74) return 0xcdf6ff;
    if (n > 0.34) return 0x33ccf0;
    return 0x137bb5;
  };

  // =========================================================================
  // 1. Glacial Basalt & Frost-Ice Stepped Warlord Dais (5.2m W x 4.6m D)
  //    x: 2..105 (104 vox = 5.20m), z: 2..93 (92 vox = 4.60m)
  // =========================================================================
  // Rugged glacial stone foundation slab (y = 0..4)
  for (let z = 4; z <= 91; z += 1) {
    const halfW = z > 76 ? 44 - Math.floor((z - 76) * 0.85) : (z < 14 ? 42 - Math.floor((14 - z) * 1.1) : 48);
    for (let x = cx - halfW; x <= cx + halfW - 1; x += 1) {
      const distEdge = Math.min(halfW - Math.abs(x - cx), z - 4, 91 - z);
      const maxH = distEdge < 3 ? 2 : 4;
      const windSnow = Math.sin(x * 0.14 - z * 0.16) + Math.cos(z * 0.12);
      for (let y = 0; y <= maxH; y += 1) {
        const isSnow = y === maxH && windSnow > 0.65 && Math.abs(x - cx) > 18;
        const mat = isSnow ? 'snow' : (y === maxH ? 'ashlar' : 'stone');
        const col = isSnow ? snowDrift : (y === maxH ? basaltXZ : glacierRock);
        set(x, y, z, col, mat);
      }
    }
  }
  // Cardinal anchored glacier basalt spurs locking exact 5.2m W x 4.6m D bounds
  box(2, 0, cz - 14, 10, 4, cz + 18, glacierRock, 'stone');
  box(97, 0, cz - 14, 105, 4, cz + 18, glacierRock, 'stone');
  box(cx - 22, 0, 2, cx + 22, 5, 10, glacierRock, 'stone');
  box(cx - 20, 0, 88, cx + 20, 3, 93, basaltXZ, 'ashlar');

  // Stepped dais tiers & front warlord stairs
  box(cx - 34, 5, 10, cx + 34, 10, 62, basaltXY, 'ashlar');
  box(cx - 24, 11, 14, cx + 24, 17, 52, basaltXY, 'ashlar');
  // Banked wind-drifted snow ledges on dais shoulders
  box(cx - 34, 11, 12, cx - 25, 12, 46, snowDrift, 'snow');
  box(cx + 25, 11, 12, cx + 34, 12, 46, snowDrift, 'snow');
  // Glowing blue-teal Frostgate rune channels framing central stairs
  for (let i = 0; i < 4; i += 1) {
    const sy = 17 - i * 4;
    const sz = 52 + i * 7;
    box(cx - 18 - i, 0, sz, cx + 18 + i, sy, sz + 7, basaltXZ, 'ashlar');
    for (const sx of [-1, 1]) {
      box(cx + sx * (14 + i), sy, sz + 1, cx + sx * (16 + i), sy, sz + 6, frostFlame, 'emissive_rune');
      // Flanking glacier stone balustrade blocks capped with frost snow
      box(cx + sx * (19 + i), 0, sz, cx + sx * (22 + i), sy + 4, sz + 7, glacierRock, 'stone');
      box(cx + sx * (19 + i), sy + 5, sz, cx + sx * (22 + i), sy + 5, sz + 7, snowDrift, 'snow');
    }
  }

  // Towering Jagged Translucent Frost-Ice Crystal Shards thrusting behind dais!
  const iceSpires = [
    [-34, 0, 18, -42, 42, 12, 5.2, 1.5, 'ice'],
    [-28, 4, 12, -33, 62, 6, 4.8, 1.6, 'glaze'],
    [-19, 8, 8, -22, 74, 5, 4.5, 1.6, 'ice'],
    [-8, 10, 8, -11, 86, 5, 4.2, 1.5, 'ice'],
    [9, 10, 8, 12, 84, 5, 4.3, 1.5, 'glaze'],
    [20, 8, 8, 24, 72, 6, 4.6, 1.6, 'ice'],
    [29, 4, 12, 35, 59, 8, 4.8, 1.5, 'ice'],
    [35, 0, 18, 43, 44, 14, 5.2, 1.5, 'glaze'],
  ];
  for (const [x0, y0, z0, x1, y1, z1, r0, r1, mat] of iceSpires) {
    beam([cx + x0, y0, z0], [cx + x1, y1, z1], r0, r1, mat === 'glaze' ? mirrorGlaze : frostIce, mat);
    // Snow cap shoulder near spire base
    ellip(cx + x0 * 0.96, y0 + 6, z0 + 3, 4.2, 2.2, 3.8, snowDrift, 'snow');
  }

  // =========================================================================
  // 2. Glacial Basalt & Mirror-Frost Warlord Throne Seat + Draped Fur Pelt
  // =========================================================================
  // Solid basalt throne block & mirror-glaze crystalline backrest slab
  box(cx - 19, 18, 22, cx + 19, 32, 47, basaltXY, 'ashlar');
  box(cx - 18, 30, 29, cx + 18, 34, 49, mirrorGlaze, 'glaze');
  box(cx - 21, 18, 15, cx + 21, 56, 26, glacierRock, 'stone');
  box(cx - 17, 26, 24, cx + 17, 58, 28, frostIce, 'ice');
  // Thick draped shaggy frost-behemoth fur pelt spilling over seat, armrests & front step!
  box(cx - 14, 33, 29, cx + 14, 36, 48, frostFur, 'fur');
  for (let x = cx - 14; x <= cx + 14; x += 2) {
    const lift = Math.round(Math.sin(x * 0.65) * 0.8 + hash3(x, 36, 40, 91));
    box(x, 35, 30, Math.min(cx + 14, x + 1), 36 + Math.max(0, lift), 48, frostFur, 'fur');
  }
  box(cx - 12, 26, 47, cx + 12, 35, 50, frostFur, 'fur');
  // Jagged scalloped pelt fringe draping naturally down onto the top step
  for (let i = -3; i <= 3; i += 1) {
    const tx = cx + i * 3.5;
    const dropY = 17.5 + (Math.abs(i) % 2) * 2.2;
    beam([tx, 29, 49.5], [tx + Math.sin(i) * 0.8, dropY, 52.5], 2.4, 1.35, frostFur, 'fur');
  }
  // Fur mantle rolled behind seat shoulders framing backrest base
  ellip(cx, 37.5, 31, 15.0, 3.0, 4.2, frostFur, 'fur');

  // Armored Iron-Strapped Armrests with Steel Cleaver Finials & Pelt Drapes
  for (const sx of [-1, 1]) {
    const ax = cx + sx * 19;
    box(ax - 5, 18, 27, ax + 5, 42, 48, basaltXY, 'ashlar');
    box(ax - 6, 41, 26, ax + 6, 44, 49, frostIce, 'ice');
    // Fur pelt draped across armrest shoulder
    ellip(ax, 44.5, 36, 5.2, 2.2, 7.5, frostFur, 'fur');
    // Forged-iron riveted bindings + sharpened Frostgate axe-head front cap!
    box(ax - 6, 28, 29, ax + 6, 31, 47, ironDark, 'iron');
    beam([ax, 42, 48], [ax + sx * 4, 47, 54], 2.6, 1.2, steelEdge, 'forged_metal');
    beam([ax, 42, 48], [ax - sx * 2, 36, 54], 2.2, 1.2, steelEdge, 'forged_metal');
  }

  // =========================================================================
  // 3. Colossal Bleached Horned Mammoth Skull Rising Behind Throne (y = 48..95 = 4.75m!)
  //    + Giant Sweeping Bronze-Banded Ivory Tusks + Swept War-Horns
  // =========================================================================
  // Heavy riveted forged-iron rear skull cradle bolted to glacial spine monolith
  box(cx - 14, 16, 11, cx + 14, 62, 18, ironDark, 'iron');
  box(cx - 11, 22, 9, cx + 11, 56, 13, glacierRock, 'stone');
  for (const ry of [28, 42, 54]) {
    box(cx - 15, ry, 10, cx + 15, ry + 2.5, 19, ironDark, 'iron');
    box(cx - 8, ry, 9, cx - 4, ry + 2.5, 10, bronzeClan, 'brass');
    box(cx + 4, ry, 9, cx + 8, ry + 2.5, 10, bronzeClan, 'brass');
  }

  // Towering Domed Mammoth Cranium (characteristic high domed forehead ridge!)
  ellip(cx, 66, 26, 16.5, 14.5, 12.0, boneIvory, 'ashlar');
  ellip(cx, 77, 23, 12.5, 10.2, 9.8, boneIvory, 'ashlar');
  // Prominent snow bank drifted naturally across top dome of skull!
  ellip(cx, 85.5, 22, 9.0, 2.8, 7.2, snowDrift, 'snow');
  // Broad flared cheekbones (zygomatic arches) + tusk alveolar sockets
  for (const sx of [-1, 1]) {
    beam([cx + sx * 10, 60, 24], [cx + sx * 18, 56, 33], 4.6, 3.8, boneIvory, 'ashlar');
    beam([cx + sx * 16, 56, 33], [cx + sx * 13, 47, 37], 4.4, 3.8, boneIvory, 'ashlar');
    // Massive thick brow ridges looming over glowing eye sockets
    beam([cx + sx * 5, 70, 32], [cx + sx * 15, 67, 35], 3.0, 2.2, boneIvory, 'ashlar');
    // Iron tusk-socket clamping collars bolted to cheek alveoli
    ellip(cx + sx * 13, 49, 36, 5.2, 4.6, 4.6, ironDark, 'iron');
    ellip(cx + sx * 13, 49, 37.5, 4.8, 4.2, 2.0, bronzeClan, 'brass');
  }
  // Rounded organic maxillary snout ridge & deeply recessed mammoth trunk hollow!
  ellip(cx, 57.5, 34, 11.2, 9.8, 6.2, boneIvory, 'ashlar');
  ellip(cx, 66.5, 32.5, 9.5, 4.2, 5.8, boneIvory, 'ashlar');
  // Prominent beveled nasal bone arch rim overhanging the dark cavernous trunk opening
  beam([cx - 6, 56, 37], [cx, 66, 38.5], 2.2, 2.0, boneIvory, 'ashlar');
  beam([cx + 6, 56, 37], [cx, 66, 38.5], 2.2, 2.0, boneIvory, 'ashlar');
  beam([cx - 6, 55, 37], [cx + 6, 55, 37], 2.0, 2.0, boneIvory, 'ashlar');
  for (let y = 55; y <= 65; y += 1) {
    const t = (y - 55) / 10;
    const hw = Math.round(lerp(4.6, 1.4, t * t));
    // Deep recessed dark cavity wall at z=34..35
    box(cx - hw, y, 34, cx + hw, y, 35, ironDark, 'iron');
    // Carve open frontal aperture through z=36..41 strictly inside the beveled bone rim
    for (let x = cx - Math.max(0, hw - 1); x <= cx + Math.max(0, hw - 1); x += 1) {
      if (y >= 57 && y <= 63) {
        for (let z = 36; z <= 41; z += 1) clear(x, y, z);
      }
    }
  }
  // Deep Dark Eye Sockets burning with luminous blue-teal Frostgate soul fire!
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 11;
    ellip(ex, 63, 34, 4.4, 4.0, 3.6, ironDark, 'iron');
    ellip(ex + sx * 1.1, 63, 36.2, 2.7, 2.5, 2.2, frostFlame, 'emissive_rune');
  }

  // GIANT SWEEPING IVORY MAMMOTH TUSKS arching outward, downward, forward & UP!
  // (r = 4.4 -> 1.8 ensures bold monumental curve at both LOD0 & LOD1!)
  for (const sx of [-1, 1]) {
    const tuskPts = [
      [cx + sx * 13, 49, 36, 4.4],
      [cx + sx * 24, 38, 44, 4.0],
      [cx + sx * 36, 33, 55, 3.5],
      [cx + sx * 42, 41, 68, 3.0],
      [cx + sx * 35, 57, 76, 2.45],
      [cx + sx * 23, 73, 74, 1.85],
    ];
    polyline(tuskPts, tuskIvory, 'ashlar');
    // Bronze clan trophy bands & iron shackle straps riveted along sweeping tusks
    ellip(cx + sx * 24, 38, 44, 4.5, 4.5, 4.5, bronzeClan, 'brass');
    ellip(cx + sx * 36, 33, 55, 4.0, 4.0, 4.0, ironDark, 'iron');
    ellip(cx + sx * 42, 41, 68, 3.5, 3.5, 3.5, bronzeClan, 'brass');
    // Sturdy basalt-and-iron support rib grounding mid-tusk weight into dais corners!
    beam([cx + sx * 30, 10, 46], [cx + sx * 33, 35, 52], 3.0, 2.4, ironDark, 'iron');
    box(cx + sx * 30 - 3, 5, 43, cx + sx * 30 + 3, 12, 49, basaltXY, 'ashlar');
  }

  // Fierce Secondary Sweeping War-Horns Rising from Mammoth Skull Crown!
  for (const sx of [-1, 1]) {
    polyline([
      [cx + sx * 11, 78, 23, 3.6],
      [cx + sx * 24, 83, 22, 3.0],
      [cx + sx * 35, 89, 24, 2.3],
      [cx + sx * 41, 95, 29, 1.6],
    ], hornBone, 'ashlar');
    ellip(cx + sx * 18, 80.5, 22.5, 3.4, 3.4, 3.4, bronzeClan, 'brass');
    ellip(cx + sx * 29, 86, 23, 2.8, 2.8, 2.8, ironDark, 'iron');
  }
  // Iron war-crown spike crest rising behind skull dome (tops cleanly at y = 95 = 4.8m!)
  beam([cx, 84, 18], [cx, 95, 16], 2.4, 1.25, steelEdge, 'forged_metal');
  beam([cx - 5, 82, 19], [cx - 8, 92, 17], 2.0, 1.15, ironDark, 'iron');
  beam([cx + 5, 82, 19], [cx + 8, 92, 17], 2.0, 1.15, ironDark, 'iron');

  // =========================================================================
  // 4. Four Glowing Blue-Teal Frostgate Braziers Framing Throne Approach
  // =========================================================================
  for (const [bx, bz, bh] of [
    [cx - 34, cz + 35, 26],
    [cx + 34, cz + 35, 26],
    [cx - 42, cz - 10, 34],
    [cx + 42, cz - 10, 34],
  ]) {
    box(bx - 5, 0, bz - 5, bx + 5, 7, bz + 5, glacierRock, 'stone');
    box(bx - 4, 8, bz - 4, bx + 4, 13, bz + 4, basaltXY, 'ashlar');
    for (let k = 0; k < 3; k += 1) {
      const a = (k / 3) * Math.PI * 2 + 0.5;
      beam([bx + Math.cos(a) * 4.0, 11, bz + Math.sin(a) * 4.0], [bx, bh - 4, bz], 1.5, 1.4, ironDark, 'iron');
    }
    beam([bx, 11, bz], [bx, bh, bz], 1.8, 1.5, ironDark, 'iron');
    ellip(bx, bh, bz, 5.2, 2.8, 5.2, ironDark, 'iron');
    box(bx - 5, bh + 1, bz - 5, bx + 5, bh + 2, bz + 5, bronzeClan, 'brass');
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      beam([bx + Math.cos(a) * 4.4, bh - 2, bz + Math.sin(a) * 4.4], [bx + Math.cos(a) * 5.8, bh + 5.5, bz + Math.sin(a) * 5.8], 1.2, 0.9, steelEdge, 'forged_metal');
    }
    // Blazing blue-teal Frostgate rune brazier flame (thick for LOD1!)
    ellip(bx, bh + 4.5, bz, 3.6, 4.8, 3.6, frostFlame, 'emissive_rune');
    beam([bx, bh + 7, bz], [bx + (bx < cx ? 1.2 : -1.2), bh + 12, bz], 2.1, 1.0, frostFlame, 'emissive_rune');
    // Subtle drifted snow clinging to stone plinth rim
    box(bx - 5, 7, bz - 5, bx - 2, 8, bz + 5, snowDrift, 'snow');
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
