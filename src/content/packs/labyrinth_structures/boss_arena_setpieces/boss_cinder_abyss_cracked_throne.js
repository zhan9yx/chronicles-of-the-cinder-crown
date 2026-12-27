/**
 * @file src/content/packs/labyrinth_structures/boss_arena_setpieces/boss_cinder_abyss_cracked_throne.js
 * T3 Boss Arena Centerpiece: Cinder Abyss Cracked Sovereign Throne (`cinder_charred_thicket`).
 *
 * Sculpted at VS = 0.05m (~4.8m W x 4.4m D x 5.6m H):
 * - Colossal scorched volcanic-basalt and obsidian sovereign throne perched atop a stepped
 *   three-tier fractured dais with broad front ceremonial stairs.
 * - Split vertically by a jagged glowing molten-ember fissure (canonical `emissive_rune`,
 *   zero static magma fluid) tearing straight through the steps, plinth, seat, and backrest,
 *   held together by glowing-hot strained forged-iron staple clamps.
 * - Backrest crowned by a towering fanned halo of jagged blackened-iron spikes and obsidian
 *   shard buttresses, flanked by clawed armrests with ember hearth braziers and twin charred
 *   crimson tattered war-banner standards anchored on iron pikes (RGB <= 0xf0).
 * - Full 360-degree rear finish featuring stepped basalt spine buttresses, glowing rear cleft
 *   vein, riveted iron girdle straps, and forged counterweight shackles.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte_voxel, zero static fluid.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'boss_cinder_abyss_cracked_throne';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'cinder_charred_thicket';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'brass',
  'emissive_rune',
  'fabric',
  'forged_metal',
  'glaze',
  'iron',
  'stone',
  'tile',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 109) {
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

function fissureCenterX(cx, y, z) {
  return cx + Math.sin(y * 0.14 + z * 0.08) * 3.1 + Math.sin(y * 0.39 - z * 0.11) * 1.4;
}

function buildGrid() {
  const dimX = 100;
  const dimY = 116;
  const dimZ = 92;
  const cx = 50;
  const cz = 40; // Throne sits slightly aft of center so sweeping cleft stairs fill +Z!

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, clear, box, ellip, beam, polyline } = makeHelpers(g);

  // Canonical material palettes
  const basaltXY = paint('ashlar', 0x353133, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 });
  const basaltZY = paint('ashlar', 0x2e2a2c, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.09 });
  const basaltXZ = paint('ashlar', 0x3a3436, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const scorchedTile = paint('tile', 0x2b2424, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.08 });
  const ashlarTrim = paint('ashlar', 0x4b4342, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 });
  const cragBasalt = (x, y, z) => {
    const strata = Math.sin(y * 0.31 + Math.sin(x * 0.13 + z * 0.17) * 1.5) * 0.08;
    const heat = clamp(1.0 - Math.abs(x - fissureCenterX(cx, y, z)) / 10.0, 0, 1);
    const cool = mixHex(0x231f21, 0x40383a, 0.5 + strata * 3.0 + (hash3(x, y, z, 31) - 0.5) * 0.35);
    return shadeHex(mixHex(cool, 0x5c2314, heat * 0.48), 0.96 + strata);
  };
  const obsidian = (x, y, z) => {
    const glint = Math.sin(y * 0.25 + x * 0.29 - z * 0.21);
    const base = glint > 0.58 ? 0x3a3348 : (glint < -0.45 ? 0x100e16 : 0x1b1724);
    return shadeHex(base, 0.93 + hash3(x, y, z, 43) * 0.14);
  };
  const ironDark = paint('metal', 0x22242a, { variance: 0.06 });
  const ironEdge = paint('metal', 0x474c58, { variance: 0.06 });
  const steelGlint = paint('metal', 0x7b8394, { variance: 0.05 });
  const brassCharred = paint('metal', 0xb68436, { variance: 0.07 });
  const brassEmber = paint('metal', 0xd69f42, { variance: 0.06 });
  const crimsonBanner = paint('silk', 0x8d1920, { variance: 0.07 });
  const crimsonDeep = paint('silk', 0x570f14, { variance: 0.06 });
  const charHem = (x, y, z) => mixHex(0x261a18, 0x4e1612, clamp((y - 22) * 0.12 + hash3(x, y, z, 61) * 0.3, 0, 1));
  const emberCore = (x, y, z) => {
    const d = Math.abs(x - fissureCenterX(cx, y, z));
    const n = hash3(x, y, z, 97);
    if (d < 1.25 && n > 0.28) return 0xf2dd60;
    if (d < 2.25 && n > 0.2) return 0xf07a1e;
    return n > 0.55 ? 0xe04816 : 0xa61d12;
  };
  const brazierFlame = (x, y, z) => {
    const n = hash3(x, y, z, 113);
    if (n > 0.72) return 0xf4df66;
    if (n > 0.34) return 0xf26e1c;
    return 0xc22214;
  };

  // =========================================================================
  // 1. Stepped Volcanic-Basalt Sovereign Dais (exact 4.8m W x 4.4m D footprint)
  //    x: cx-48..cx+47 (96 vox = 4.80m), z: 2..89 (88 vox = 4.40m)
  // =========================================================================
  // Tier 0 base slab (y = 0..4) — wide solid grounding at y = 0 for LOD0 & LOD1
  for (let z = 4; z <= 86; z += 1) {
    const halfW = z > 72 ? 42 - Math.floor((z - 72) * 0.9) : (z < 14 ? 41 - Math.floor((14 - z) * 1.1) : 45);
    for (let x = cx - halfW; x <= cx + halfW - 1; x += 1) {
      const distEdge = Math.min(halfW - Math.abs(x - cx), z - 4, 86 - z);
      const maxH = distEdge < 2 ? 2 : 4;
      for (let y = 0; y <= maxH; y += 1) {
        set(x, y, z, y === maxH ? scorchedTile : cragBasalt, y === maxH ? 'tile' : 'stone');
      }
    }
  }
  // Anchor outer cardinal basalt shoulders to achieve exact 4.8m x 4.4m footprint
  box(cx - 48, 0, cz - 24, cx - 44, 3, cz + 26, cragBasalt, 'stone');
  box(cx + 44, 0, cz - 24, cx + 47, 3, cz + 26, cragBasalt, 'stone');
  box(cx - 24, 0, 2, cx + 24, 4, 9, cragBasalt, 'stone');
  box(cx - 18, 0, 84, cx + 18, 3, 89, basaltXZ, 'ashlar');

  // Corner jagged volcanic basalt spires framing outer dais corners
  for (const sx of [-1, 1]) {
    for (const [ox, oz, h, r] of [
      [sx * 43, cz + 23, 20, 4.8],
      [sx * 44, cz - 14, 24, 5.2],
      [sx * 39, 10, 28, 5.5],
      [sx * 46, cz + 6, 13, 3.8],
    ]) {
      beam([cx + ox, 0, oz], [cx + ox - sx * 2.2, h, oz - 1.5], r, 1.8, cragBasalt, 'stone');
      // Faceted obsidian flank blade growing out of rear volcanic spurs
      if (h >= 24) {
        beam([cx + ox - sx * 1.5, 4, oz], [cx + ox + sx * 1.5, h + 11, oz - 2], 3.2, 1.3, obsidian, 'glaze');
      }
    }
  }

  // Tier 1 stepped dais (y = 5..10)
  box(cx - 34, 5, 11, cx + 33, 10, 62, (x, y, z) => (y === 10 ? basaltXZ(x, y, z) : basaltXY(x, y, z)), 'ashlar');
  box(cx - 35, 9, 10, cx + 34, 10, 63, scorchedTile, 'tile');
  // Tier 2 sovereign plinth (y = 11..18)
  box(cx - 25, 11, 15, cx + 24, 18, 54, (x, y, z) => (y === 18 ? basaltXZ(x, y, z) : basaltZY(x, y, z)), 'ashlar');
  box(cx - 26, 17, 14, cx + 25, 18, 55, ashlarTrim, 'ashlar');

  // Broad sweeping front cleft stairs descending from y=18 down to y=0 at z=87
  const stairTiers = [
    { y1: 18, z0: 54, z1: 58, hw: 18 },
    { y1: 15, z0: 59, z1: 63, hw: 20 },
    { y1: 12, z0: 64, z1: 68, hw: 22 },
    { y1: 9, z0: 69, z1: 73, hw: 24 },
    { y1: 6, z0: 74, z1: 78, hw: 25 },
    { y1: 3, z0: 79, z1: 85, hw: 27 },
  ];
  for (const st of stairTiers) {
    box(cx - st.hw, 0, st.z0, cx + st.hw - 1, st.y1 - 1, st.z1, basaltXY, 'ashlar');
    box(cx - st.hw, st.y1, st.z0, cx + st.hw - 1, st.y1, st.z1, scorchedTile, 'tile');
    // Flanking stepped obsidian balustrade cheeks
    for (const sx of [-1, 1]) {
      const bx = sx > 0 ? cx + st.hw : cx - st.hw - 3;
      box(bx, 0, st.z0, bx + 2, st.y1 + 4, st.z1, cragBasalt, 'stone');
      box(bx, st.y1 + 5, st.z0, bx + 2, st.y1 + 6, st.z1, obsidian, 'glaze');
    }
  }

  // Twin Low-Flank Sovereign Ember Braziers gripping the front stair cheeks (x = cx +- 29, z = 74)
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 30;
    const bz = 72;
    box(bx - 5, 0, bz - 5, bx + 5, 8, bz + 5, cragBasalt, 'stone');
    box(bx - 4, 9, bz - 4, bx + 4, 15, bz + 4, basaltXY, 'ashlar');
    box(bx - 5, 16, bz - 5, bx + 5, 17, bz + 5, brassCharred, 'brass');
    // Heavy black-iron brazier cauldron cage
    ellip(bx, 20, bz, 5.2, 3.0, 5.2, ironDark, 'iron');
    box(bx - 5, 22, bz - 5, bx + 5, 23, bz + 5, ironEdge, 'forged_metal');
    for (let k = 0; k < 4; k += 1) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      beam(
        [bx + Math.cos(ang) * 4.2, 18, bz + Math.sin(ang) * 4.2],
        [bx + Math.cos(ang) * 5.8, 25.5, bz + Math.sin(ang) * 5.8],
        1.2, 0.9, ironDark, 'iron'
      );
    }
    // Blazing multi-voxel ember flame core (thick for LOD1!)
    ellip(bx, 24.5, bz, 3.5, 4.4, 3.5, brazierFlame, 'emissive_rune');
    beam([bx, 27, bz], [bx + sx * 1.2, 31.5, bz - 0.8], 2.0, 1.0, brazierFlame, 'emissive_rune');
  }

  // =========================================================================
  // 2. Colossal Scorched Basalt & Obsidian Sovereign Throne Body (y = 19..96)
  // =========================================================================
  // Massive Throne Base Block & Recessed Under-Seat Alcove
  box(cx - 19, 19, 20, cx + 18, 34, 48, (x, y, z) => (
    (z === 48 || z === 20) ? basaltXY(x, y, z) : basaltZY(x, y, z)
  ), 'ashlar');
  // Thick molded Obsidian front seat cushion & overhanging lip
  box(cx - 20, 31, 31, cx + 19, 36, 51, obsidian, 'glaze');
  box(cx - 19, 34, 33, cx + 18, 35, 50, brassCharred, 'brass');
  // Charred dark crimson velvet throne cushion pad across seat center
  box(cx - 13, 35, 34, cx + 12, 37, 48, crimsonBanner, 'fabric');

  // Massive Towering Backrest Monolith (y = 35..89, tapered & stepped sovereign silhouette)
  for (let y = 35; y <= 89; y += 1) {
    const t = (y - 35) / 54;
    const hw = Math.round(lerp(20, 14, t * t * 0.72) + Math.sin(t * Math.PI) * 3.5);
    const tiltZ = Math.round(lerp(0, -6, t)); // Slight heroic backward lean
    const zBack = 18 + tiltZ;
    const zFront = 31 + tiltZ;
    // Slight ominous split drift on upper backrest halves!
    const splitShift = Math.round(t * 2.0);
    for (let x = cx - hw - splitShift; x <= cx + hw + splitShift - 1; x += 1) {
      for (let z = zBack; z <= zFront; z += 1) {
        const edge = Math.abs(x - cx) >= hw + splitShift - 3;
        const inner = z >= zFront - 2 && Math.abs(x - cx) <= hw - 5;
        const col = edge ? obsidian : (inner ? cragBasalt : basaltXY);
        const mat = edge ? 'glaze' : (inner ? 'stone' : 'ashlar');
        set(x, y, z, col, mat);
      }
    }
    // Stepped obsidian spine ridge rib & riveted rear iron girdle courses
    if (y % 11 === 0 && y >= 44 && y <= 78) {
      box(cx - hw - splitShift - 1, y, zBack - 2, cx + hw + splitShift, y + 2, zFront + 1, ironDark, 'iron');
      box(cx - hw - splitShift - 2, y + 1, zBack - 2, cx - hw - splitShift, y + 1, zFront, brassCharred, 'brass');
      box(cx + hw + splitShift - 1, y + 1, zBack - 2, cx + hw + splitShift + 1, y + 1, zFront, brassCharred, 'brass');
    }
  }

  // Sweeping Dramatic Rear Volcanic Buttress Ribs (360-degree heroic back view!)
  for (const sx of [-1, 1]) {
    polyline([
      [cx + sx * 16, 16, 14, 4.4],
      [cx + sx * 15, 38, 13, 3.8],
      [cx + sx * 14, 62, 12, 3.2],
      [cx + sx * 13, 84, 11, 2.5],
      [cx + sx * 16, 98, 9, 1.4],
    ], obsidian, 'glaze');
    // Outer basalt flying wing buttresses anchoring backrest solidly to dais
    polyline([
      [cx + sx * 28, 10, 14, 5.2],
      [cx + sx * 24, 28, 15, 4.2],
      [cx + sx * 19, 50, 18, 3.4],
      [cx + sx * 16, 72, 19, 2.6],
    ], cragBasalt, 'stone');
    // Heavy forged-iron shackles anchored into rear dais blocks
    beam([cx + sx * 24, 10, 12], [cx + sx * 18, 28, 12], 1.6, 1.6, ironDark, 'iron');
    box(cx + sx * 24 - 2, 8, 10, cx + sx * 24 + 2, 14, 14, ironEdge, 'forged_metal');
  }

  // Flanking Clawed Sovereign Armrests & Twin Elevated Side Torches
  for (const sx of [-1, 1]) {
    const ax = cx + sx * 20;
    // Broad sculpted basalt & obsidian armrest pedestal
    box(ax - 5, 19, 29, ax + 5, 48, 52, (x, y, z) => (
      y > 43 ? obsidian : basaltZY(x, y, z)
    ), 'ashlar');
    box(ax - 6, 46, 28, ax + 6, 49, 54, obsidian, 'glaze');
    // Burnished brass lion-claw front arm cap
    ellip(ax, 48.5, 53, 4.4, 3.2, 4.2, brassEmber, 'brass');
    for (const cOff of [-2.4, 0, 2.4]) {
      beam([ax + cOff, 47, 55], [ax + cOff, 42.5, 56.5], 1.2, 0.9, steelGlint, 'forged_metal');
    }
    // Iron spike pauldrons rising from upper armrest shoulders
    beam([ax + sx * 2, 49, 36], [ax + sx * 7, 63, 33], 2.6, 1.2, ironDark, 'iron');
    beam([ax + sx * 3, 49, 44], [ax + sx * 9, 59, 47], 2.1, 1.0, steelGlint, 'forged_metal');
    // Flaming rear iron torch sconce on armrest rear corner
    beam([ax + sx * 4, 48, 30], [ax + sx * 6, 56, 30], 2.0, 2.4, ironDark, 'iron');
    ellip(ax + sx * 6, 60, 30, 2.6, 3.6, 2.6, brazierFlame, 'emissive_rune');
  }

  // =========================================================================
  // 3. Monumental Jagged Blackened-Iron Spike Crown (tops at y = 111 = 5.6m!)
  // =========================================================================
  // Curved forged-iron sovereign halo ring bolted across the upper backrest peak
  for (let i = -8; i <= 8; i += 1) {
    const u = i / 8;
    const bx = cx + u * 22;
    const by = 86 + Math.round(Math.cos(u * Math.PI * 0.5) * 6);
    const bz = 14 + Math.round(u * u * 5);
    ellip(bx, by, bz, 2.5, 2.5, 2.5, ironDark, 'iron');
  }
  // Dramatic asymmetric fanned crown spikes (jagged obsidian-and-iron sovereign blades!)
  const crownSpikes = [
    [-21, 80, 19, -35, 96, 21, 2.5, 1.1, 'iron'],
    [-16, 85, 17, -27, 105, 16, 2.8, 1.15, 'forged_metal'],
    [-10, 88, 15, -16, 110, 13, 3.0, 1.2, 'iron'],
    [-4, 89, 14, -7, 111, 12, 3.0, 1.25, 'forged_metal'],
    [5, 89, 14, 9, 111, 12, 3.1, 1.25, 'iron'],
    [11, 87, 15, 19, 107, 14, 2.9, 1.2, 'forged_metal'],
    [17, 84, 17, 29, 102, 17, 2.7, 1.15, 'iron'],
    [22, 79, 19, 36, 93, 21, 2.4, 1.1, 'glaze'],
  ];
  for (const [x0, y0, z0, x1, y1, z1, r0, r1, mat] of crownSpikes) {
    const col = mat === 'glaze' ? obsidian : (mat === 'forged_metal' ? ironEdge : ironDark);
    beam([cx + x0, y0, z0], [cx + x1, y1, z1], r0, r1, col, mat);
    // Gleaming brass collar ring securing base of each spike
    ellip(cx + x0, y0 + 2, z0, r0 + 0.5, 1.3, r0 + 0.5, brassCharred, 'brass');
  }
  // Obsidian shattered blade shards jutting outward from behind the throne backrest
  for (const sx of [-1, 1]) {
    beam([cx + sx * 16, 60, 22], [cx + sx * 32, 76, 16], 3.1, 1.3, obsidian, 'glaze');
    beam([cx + sx * 18, 46, 25], [cx + sx * 35, 58, 22], 2.8, 1.2, obsidian, 'glaze');
    beam([cx + sx * 15, 72, 18], [cx + sx * 29, 89, 12], 2.5, 1.2, obsidian, 'glaze');
  }

  // =========================================================================
  // 4. Vertical Molten Ember Fissure Cleaving Entire Throne & Stairs
  //    (carves dramatic glowing canyon straight from y=0 to crown apex y=89!)
  // =========================================================================
  for (let y = 0; y <= 88; y += 1) {
    for (let z = 6; z <= 86; z += 1) {
      // Only cleave along stairs, dais front/top, plinth, seat, and backrest
      const inBack = y >= 18 && y <= 88 && z >= 10 && z <= 35;
      const inSeat = y >= 0 && y <= 38 && z >= 26 && z <= 56;
      const inStairs = y <= 18 && z >= 50 && z <= 86;
      if (!inBack && !inSeat && !inStairs) continue;
      const fcx = fissureCenterX(cx, y, z);
      const halfCrack = y > 68 ? 1.8 + Math.sin(y * 0.23) * 0.7
        : (y > 30 ? 2.5 + Math.cos(y * 0.19) * 0.8 : 2.9 + Math.sin(z * 0.17) * 1.1);
      const ix0 = Math.floor(fcx - halfCrack - 2);
      const ix1 = Math.ceil(fcx + halfCrack + 2);
      for (let x = ix0; x <= ix1; x += 1) {
        if (!g.inBounds(x, y, z) || g.get(x, y, z) === 0) continue;
        const d = Math.abs(x - fcx);
        if (d <= halfCrack) {
          // Hollow only outermost front/top skin slightly to give deep molten canyon depth,
          // keeping glowing ember core solid >= 2 vox thick for LOD1 survival!
          const isOuterSkin = (inBack && z >= 27) || (inSeat && y >= 36) || (inStairs && y >= 3 && z >= 72);
          if (isOuterSkin && d <= halfCrack * 0.52 && y > 4 && z > 14) {
            clear(x, y, z);
          } else {
            set(x, y, z, emberCore, 'emissive_rune');
          }
        } else if (d <= halfCrack + 1.35) {
          set(x, y, z, obsidian, 'glaze');
        }
      }
    }
  }
  // Branching diagonal molten crack veins glowing across the stepped dais flanks
  for (const sx of [-1, 1]) {
    polyline([
      [cx + sx * 3, 18, 52, 1.4],
      [cx + sx * 12, 11, 59, 1.3],
      [cx + sx * 21, 5, 67, 1.2],
      [cx + sx * 28, 3, 78, 1.1],
    ], emberCore, 'emissive_rune');
  }
  // Heavy strained forged-iron staple clamps attempting to bind the vertical split together!
  for (const cy of [24, 46, 64, 79]) {
    const tBack = cy >= 35 ? (cy - 35) / 54 : 0;
    const tiltZ = Math.round(lerp(0, -6, tBack));
    const zFrontClamp = cy >= 35 ? (31 + tiltZ) : 49;
    const zBackClamp = cy >= 35 ? (18 + tiltZ) : 20;
    const fcx = fissureCenterX(cx, cy, zFrontClamp);
    beam([fcx - 7, cy, zFrontClamp + 1], [fcx + 7, cy, zFrontClamp + 1], 1.5, 1.5, ironEdge, 'forged_metal');
    box(fcx - 8, cy - 2, zFrontClamp - 1, fcx - 6, cy + 2, zFrontClamp + 2, ironDark, 'iron');
    box(fcx + 6, cy - 2, zFrontClamp - 1, fcx + 8, cy + 2, zFrontClamp + 2, ironDark, 'iron');
    // Also rivet rear cleft staple clamp flush onto tilted zBack wall for 360-degree craft!
    if (cy >= 46) {
      const rcx = fissureCenterX(cx, cy, zBackClamp);
      beam([rcx - 7, cy, zBackClamp - 1], [rcx + 7, cy, zBackClamp - 1], 1.5, 1.5, ironDark, 'iron');
      box(rcx - 8, cy - 2, zBackClamp - 2, rcx - 6, cy + 2, zBackClamp + 1, brassCharred, 'brass');
      box(rcx + 6, cy - 2, zBackClamp - 2, rcx + 8, cy + 2, zBackClamp + 1, brassCharred, 'brass');
    }
  }
  // Guarantee glowing ember core touches y=0 smoothly beneath cleft center
  box(cx - 2, 0, 56, cx + 2, 2, 83, emberCore, 'emissive_rune');

  // =========================================================================
  // 5. Twin Charred Crimson Tattered War-Banner Pikes Flanking the Throne
  // =========================================================================
  for (const sx of [-1, 1]) {
    const px = cx + sx * 35;
    const pz = 28;
    // Grounded stone-and-iron pike socket base
    box(px - 4, 0, pz - 4, px + 4, 14, pz + 4, basaltXY, 'ashlar');
    box(px - 3, 15, pz - 3, px + 3, 17, pz + 3, ironDark, 'iron');
    // Slightly tilted forged-iron sovereign standard pike
    const topX = px + sx * 4;
    const topY = 82;
    beam([px, 14, pz], [topX, topY, pz + 1], 1.7, 1.35, ironDark, 'iron');
    beam([topX, topY, pz + 1], [topX + sx * 1.5, topY + 9, pz + 1], 1.5, 0.9, steelGlint, 'forged_metal');
    // Crossbar yardarm holding charred crimson banner shred
    const armY = 74;
    const armMidX = lerp(px, topX, (armY - 14) / (topY - 14));
    beam([armMidX - sx * 6, armY, pz + 2], [armMidX + sx * 5, armY - 1, pz + 2], 1.35, 1.25, brassCharred, 'brass');
    // Draped charred tattered crimson cloth shred (2 vox thick, 6-connected to crossbar!)
    for (let u = -5; u <= 4; u += 1) {
      const dropLen = 36 - Math.abs(u) * 3 - Math.round(hash3(u, sx, 1, 77) * 14);
      const bx = Math.round(armMidX + sx * u);
      for (let dy = 0; dy <= dropLen; dy += 1) {
        const wy = armY - 1 - dy;
        const waveZ = Math.round(Math.sin(dy * 0.16 + u * 0.5) * 1.3);
        const isEdge = Math.abs(u) >= 4;
        const isTorn = dy >= dropLen - 4;
        const col = isTorn ? charHem : (isEdge ? brassCharred : (waveZ < 0 ? crimsonDeep : crimsonBanner));
        const mat = isEdge && !isTorn ? 'brass' : 'fabric';
        set(bx, wy, pz + 2 + waveZ, col, mat);
        set(bx, wy, pz + 1 + waveZ, isTorn ? charHem : crimsonDeep, 'fabric');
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
export default { entryId, VOXEL_SIZE_METERS, BIOME_ID, MATERIAL_KEYS, buildVisual, build };
