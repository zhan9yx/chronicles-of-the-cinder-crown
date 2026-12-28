/**
 * @file src/content/packs/relics_artifacts/arcane_portals_and_mechanisms/mch_shattered_rift_portal_ring.js
 * Shattered Rift Portal Ring (`~4.8m x 2.2m x 5.2m`, VS = 0.04m).
 *
 * Iconic dungeon / overworld arcane gateway arch (open hollow walkthrough!):
 * - Grounded stepped obsidian-and-basalt runic dais with dual front/rear threshold steps
 *   and inlaid bronze conduit tracks carrying glowing violet-sapphire floor sigils.
 * - Twin battered stepped runic anchor pylons gripping the ring flanks with bronze clamping
 *   collars, forged-iron tie-brackets, glowing vertical power slits, and amethyst horn caps.
 * - Monumental ancient circular obsidian-and-bronze gateway arch built with radial stone
 *   voussoir wedges, concentric bronze astrolabe inlay rings, 12 proud bronze clamping ribs,
 *   continuous glowing violet-sapphire inner rim sigils, and 14 carved glyph inlays visible
 *   from both front and rear elevations.
 * - Iconic jagged fractured upper keystone split askew above the broken crown gap, bridged
 *   solidly via snapped bronze reinforcement clamps, obsidian fracture wedges, translucent
 *   rift-glass teeth, and glowing violet-sapphire lightning seams (strictly 6-connected:
 *   rawPruned === 0 at LOD0 & LOD1, zero opaque portal fill, zero static fluids!).
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte fallback,
 * zero static fluids, strictly 6-connected and grounded at y === 0 (rawPruned === 0).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mch_shattered_rift_portal_ring';
export const VOXEL_SIZE_METERS = 0.04;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'glaze',
  'brass',
  'iron',
  'forged_metal',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash2(x, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 47) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
    if (g.inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, evalCol(col, ix, iy, iz, t), mat);
    }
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

  const sphere = (cx, cy, cz, rx, ry, rz, col, mat) => {
    const ix = Math.ceil(rx + 0.5);
    const iy = Math.ceil(ry + 0.5);
    const iz = Math.ceil(rz + 0.5);
    for (let dy = -iy; dy <= iy; dy += 1) {
      for (let dz = -iz; dz <= iz; dz += 1) {
        for (let dx = -ix; dx <= ix; dx += 1) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) <= 1.02) {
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
      if (r <= 0.55) {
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

  return { set, box, sphere, beam };
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

function buildGrid() {
  const dimX = 124;
  const dimY = 134;
  const dimZ = 60;
  const cx = 62;
  const cz = 30;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, box, sphere, beam } = makeHelpers(g);

  // Palettes — rich glossy obsidian + aged bronze + radiant violet-sapphire sigils!
  const slateXZ = paint('ashlar', 0x2f303b, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.08 });
  const slateXY = paint('ashlar', 0x262732, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 });
  const obsidianCore = (x, y, z) => {
    const sheen = Math.sin(x * 0.21 + y * 0.17 - z * 0.23) * 0.5 + 0.5;
    return mixHex(0x161420, 0x312b48, sheen * 0.72 + hash3(x, y, z, 17) * 0.28);
  };
  const obsidianGlaze = (x, y, z) => {
    const facet = (Math.floor((x + y * 0.7) / 4) + Math.floor(z / 4)) & 1;
    return mixHex(facet ? 0x201d30 : 0x2a253d, 0x423a64, hash3(x, y, z, 31) * 0.7);
  };
  const bronze = paint('metal', 0xae7f34, { variance: 0.06 });
  const bronzeBright = paint('metal', 0xd0a24a, { variance: 0.05 });
  const bronzeAged = (x, y, z) => (
    hash3(x, y, z, 59) > 0.72 ? 0x4d6b5f : mixHex(0x785420, 0xa87a32, hash3(x, y, z, 61))
  );
  const forgedIron = paint('metal', 0x2e323d, { variance: 0.06 });
  const ironDark = paint('metal', 0x1e2028, { variance: 0.06 });
  const riftGlass = (x, y, z) => mixHex(0x46308c, 0x6280e6, hash3(x, y, z, 89));
  const sigilGlow = (x, y, z) => {
    const wave = (Math.sin(x * 0.22 - y * 0.28 + z * 0.18) + 1) * 0.5;
    if (wave > 0.72) return 0xc6a8ff;
    if (wave > 0.36) return 0x4aa8ff;
    return 0x6e36ff;
  };
  const sigilBright = (x, y, z) => mixHex(0x5684ff, 0xdfc2ff, hash3(x, y, z, 103) * 0.65 + 0.3);

  // =========================================================================
  // 1. Grounded Stepped Obsidian & Basalt Runic Anchor Dais (y = 0..13)
  // =========================================================================
  // Bottom footing (~4.72m W x 2.16m D!)
  for (let y = 0; y <= 3; y += 1) {
    const hw = y <= 1 ? 58 : 55;
    const hd = y <= 1 ? 26 : 24;
    const cham = y <= 1 ? 10 : 8;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - cham) continue;
        const isCurb = Math.abs(dx) >= hw - 2 || Math.abs(dz) >= hd - 2;
        set(cx + dx, y, cz + dz, isCurb ? obsidianCore : slateXZ, isCurb ? 'stone' : 'ashlar');
      }
    }
  }
  // Second raised threshold step terrace (y = 4..7)
  for (let y = 4; y <= 7; y += 1) {
    const hw = y <= 5 ? 50 : 48;
    const hd = y <= 5 ? 21 : 19;
    const cham = 7;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - cham) continue;
        const isRim = Math.abs(dx) >= hw - 2 || Math.abs(dz) >= hd - 1;
        set(cx + dx, y, cz + dz, isRim ? slateXY : obsidianGlaze, isRim ? 'ashlar' : 'glaze');
      }
    }
  }
  // Central bronze-inlaid threshold landing platform bridging arch feet (y = 8..11)
  box(cx - 42, 8, cz - 14, cx + 42, 11, cz + 14, slateXZ, 'ashlar');
  // Dual front (+Z) & rear (-Z) low ceremonial steps for seamless walkthrough
  for (const sz of [-1, 1]) {
    box(cx - 26, 4, cz + sz * 15, cx + 26, 7, cz + sz * 22, slateXZ, 'ashlar');
    box(cx - 24, 8, cz + sz * 12, cx + 24, 10, cz + sz * 17, obsidianCore, 'stone');
    // Bronze nosing edge strips along threshold steps
    box(cx - 24, 11, cz + sz * 13, cx + 24, 11, cz + sz * 14, bronze, 'brass');
    box(cx - 26, 7, cz + sz * 21, cx + 26, 7, cz + sz * 22, bronzeAged, 'brass');
  }
  // Inlaid glowing violet-sapphire threshold sigil track running across dais centerline
  box(cx - 32, 11, cz - 1, cx + 32, 11, cz + 1, sigilGlow, 'emissive_rune');
  for (const ox of [-20, -10, 0, 10, 20]) {
    box(cx + ox - 2, 11, cz - 5, cx + ox + 2, 11, cz + 5, ox === 0 ? sigilBright : bronze, ox === 0 ? 'emissive_rune' : 'brass');
  }
  // Flared obsidian dais edge corner clamps
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(cx + sx * 52 - 3, 0, cz + sz * 18 - 3, cx + sx * 52 + 3, 5, cz + sz * 18 + 3, ironDark, 'iron');
      box(cx + sx * 52 - 2, 6, cz + sz * 18 - 2, cx + sx * 52 + 2, 7, cz + sz * 18 + 2, bronzeBright, 'brass');
    }
  }

  // =========================================================================
  // 2. Monumental Circular Obsidian-and-Bronze Gateway Arch (center y=62, R=35..49)
  // =========================================================================
  const ringCY = 62;
  const rInner = 34.5; // open walkthrough radius = 1.38m (~2.76m clear diameter!)
  const rOuter = 49.0; // outer ring radius = 1.96m (~3.92m arch ring, ~4.8m w/ pylons!)
  const ringHalfZ = 10; // ~0.80m base stone thickness (wider at ribs!)

  for (let y = 10; y <= 116; y += 1) {
    for (let x = cx - 52; x <= cx + 52; x += 1) {
      const dx = x - cx;
      const dy = y - ringCY;
      const r = Math.hypot(dx, dy);
      if (r < rInner - 1.5 || r > rOuter + 2.5) continue;

      const ang = Math.atan2(dy, dx); // +PI/2 = top crown!
      // Shattered crown gap around angle = +PI/2 (theta in [1.26, 1.88] rad -> ~72..108 deg)
      const distFromTop = Math.abs(ang - Math.PI / 2);
      const isCrownGap = ang > 0 && distFromTop < (0.31 + (hash2(x, Math.round(ang * 10), 77) - 0.5) * 0.08);
      if (isCrownGap) {
        // Jagged snapped obsidian teeth along inner fracture lip so crack looks violently torn!
        const jagEdge = distFromTop > 0.24 && Math.sin(r * 0.72 + dx * 0.45) > 0.25;
        if (!jagEdge) continue;
      }

      if (r >= rInner && r <= rOuter) {
        // Quantized radial stone voussoir joints (20 wedges around ring!)
        const segIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
        const segFrac = (((ang + Math.PI) / (Math.PI * 2)) * 20) - segIdx;
        const isJoint = segFrac < 0.06 || segFrac > 0.94;
        const isInnerLip = r <= rInner + 2.4;
        const isOuterLip = r >= rOuter - 2.6;
        const isBronzeBand = (r >= rInner + 4.5 && r <= rInner + 6.5) || (r >= rOuter - 6.8 && r <= rOuter - 4.8);
        const isRuneRing = r >= rInner + 1.0 && r <= rInner + 2.5;
        const isGlyphZone = r >= rInner + 7.5 && r <= rOuter - 7.5 && !isJoint && segIdx % 2 === 0;
        const isGlyphHit = isGlyphZone && (
          Math.abs(segFrac - 0.5) < 0.14 ||
          (Math.abs(r - (rInner + rOuter) * 0.5) < 1.3 && Math.abs(segFrac - 0.5) < 0.30)
        );

        // Stepped beveled arch thickness profile
        const zSpan = (isInnerLip || isOuterLip) ? ringHalfZ - 1 : ringHalfZ;
        for (let z = cz - zSpan; z <= cz + zSpan; z += 1) {
          const onFace = Math.abs(z - cz) === zSpan;
          if (isInnerLip && r <= rInner + 1.8 && Math.abs(z - cz) <= 3) {
            // Continuous radiant violet-sapphire inner energy rim visible from every angle!
            set(x, y, z, sigilBright, 'emissive_rune');
          } else if (onFace && isGlyphHit) {
            // Carved glowing violet-sapphire runes on BOTH front & rear arch faces!
            set(x, y, z, sigilGlow, 'emissive_rune');
          } else if (isBronzeBand && (onFace || isOuterLip)) {
            set(x, y, z, bronze, 'brass');
          } else if (isRuneRing && onFace) {
            set(x, y, z, sigilGlow, 'emissive_rune');
          } else if (isJoint) {
            set(x, y, z, ironDark, 'iron');
          } else if (isOuterLip) {
            set(x, y, z, obsidianCore, 'stone');
          } else if (onFace) {
            set(x, y, z, obsidianGlaze, 'glaze');
          } else {
            set(x, y, z, obsidianCore, 'stone');
          }
        }
      }
    }
  }

  // 12 Proud Radial Riveted Bronze Clamping Ribs wrapping entire ring barrel depth
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const distFromTop = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI / 2);
    if (distFromTop < 0.35) continue; // Crown rib snapped off in fracture!
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    for (let r = rInner + 1.5; r <= rOuter + 2.2; r += 1) {
      const rx = cx + ux * r;
      const ry = ringCY + uy * r;
      // Front & rear clamping bars + outer spine tie
      sphere(rx, ry, cz + ringHalfZ + 1.1, 1.35, 1.35, 1.4, i % 3 === 0 ? bronzeBright : bronze, 'brass');
      sphere(rx, ry, cz - ringHalfZ - 1.1, 1.35, 1.35, 1.4, i % 3 === 0 ? bronzeBright : bronze, 'brass');
      if (r >= rOuter - 0.5) {
        beam([rx, ry, cz - ringHalfZ - 1], [rx, ry, cz + ringHalfZ + 1], 1.5, 1.5, forgedIron, 'forged_metal');
      }
    }
  }

  // Subtle glowing radial fracture veins branching across shoulders near the shattered crown
  for (const sx of [-1, 1]) {
    strand(g, [
      [cx + sx * 14, 106, cz + ringHalfZ],
      [cx + sx * 22, 101, cz + ringHalfZ],
      [cx + sx * 28, 93, cz + ringHalfZ],
      [cx + sx * 35, 86, cz + ringHalfZ],
    ], sigilGlow, 0.9, 'emissive_rune');
    strand(g, [
      [cx + sx * 14, 106, cz - ringHalfZ],
      [cx + sx * 22, 101, cz - ringHalfZ],
      [cx + sx * 28, 93, cz - ringHalfZ],
    ], sigilGlow, 0.9, 'emissive_rune');
  }

  // =========================================================================
  // 3. Twin Stepped Runic Anchor Pylons Flanking the Ring (x = ±42..59, y = 4..64)
  // =========================================================================
  for (const sx of [-1, 1]) {
    const px = cx + sx * 49;
    // Battered obsidian obelisk buttress rising smoothly into the arch waist
    for (let y = 4; y <= 60; y += 1) {
      const t = (y - 4) / 56;
      const hw = Math.round(lerp(9.5, 5.2, t));
      const hd = Math.round(lerp(15.5, 10.5, t));
      box(px - hw, y, cz - hd, px + hw, y, cz + hd, (x, yy, z) => (
        Math.abs(x - px) >= hw - 1 && Math.abs(z - cz) >= hd - 1 ? obsidianGlaze(x, yy, z) : slateXY(x, yy, z)
      ), y < 12 ? 'ashlar' : 'stone');
      // Glowing vertical sapphire-violet anchor rune conduit inlaid down outer pylon spine!
      if (y >= 14 && y <= 50 && Math.abs(Math.sin(y * 0.25)) > 0.15) {
        box(px + sx * hw, y, cz - 1, px + sx * hw, y, cz + 1, sigilGlow, 'emissive_rune');
      }
      // Front/rear vertical rune slits on pylon face
      if (y >= 18 && y <= 46) {
        set(px, y, cz + hd, sigilBright, 'emissive_rune');
        set(px, y, cz - hd, sigilBright, 'emissive_rune');
      }
    }
    // 3 heavy horizontal bronze clamping collars wrapping each anchor pylon
    for (const cy of [18, 34, 48]) {
      const t = (cy - 4) / 56;
      const hw = Math.round(lerp(9.5, 5.2, t)) + 1;
      const hd = Math.round(lerp(15.5, 10.5, t)) + 1;
      box(px - hw, cy - 1, cz - hd, px + hw, cy + 2, cz + hd, bronze, 'brass');
      box(px - hw, cy, cz - hd - 1, px + hw, cy + 1, cz + hd + 1, forgedIron, 'forged_metal');
    }
    // Angled stabilizer fin & amethyst rift beacon crystal crowning each anchor pylon!
    beam([px, 56, cz], [px + sx * 9, 68, cz], 3.8, 2.2, obsidianGlaze, 'glaze');
    sphere(px + sx * 9, 71, cz, 3.0, 4.2, 3.0, sigilBright, 'emissive_rune');
    sphere(px + sx * 9, 68, cz, 3.6, 2.0, 3.6, bronzeBright, 'brass');
    // Heavy forged-iron horizontal tie-bars gripping ring flanks
    beam([px - sx * 2, 46, cz + 11], [cx + sx * 39, 46, cz + 11], 2.0, 2.0, ironDark, 'iron');
    beam([px - sx * 2, 46, cz - 11], [cx + sx * 39, 46, cz - 11], 2.0, 2.0, ironDark, 'iron');
  }

  // =========================================================================
  // 4. Jagged Fractured Upper Keystone Crown (y = 98..129 -> ~5.20m H!)
  // =========================================================================
  // Monumental displaced trapezoidal keystone wedge tilted askew (+8 deg roll) above radiant crack
  const kCX = cx + 1.5;
  const kCY = 116;
  const kTilt = 0.14;
  const cosK = Math.cos(kTilt);
  const sinK = Math.sin(kTilt);
  for (let y = 102; y <= 131; y += 1) {
    const dy = y - kCY;
    for (let x = kCX - 19; x <= kCX + 19; x += 1) {
      const dx = x - kCX;
      const lu = dx * cosK + dy * sinK;
      const lv = -dx * sinK + dy * cosK;
      const hw = lerp(10.0, 14.8, clamp((lv + 9) / 18, 0, 1));
      if (Math.abs(lu) > hw) continue;
      // Asymmetric shattered crown top profile (sharp left monolith ridge, stepped fractured right crest)
      const topJagged = 7.5 + (lu < -3 ? 4.5 - Math.abs(lu + 8) * 0.45 : (lu > 4 ? 3.2 - Math.abs(lu - 9) * 0.5 : 1.0));
      if (lv > topJagged) continue;
      const botJagged = -7.2 + Math.abs(lu) * 0.18 + Math.sin(lu * 0.8) * 1.1;
      if (lv < botJagged) continue;

      const isBand = Math.abs(lv - 0.5) < 1.35 || Math.abs(lu) > hw - 1.6;
      const isCoreCrack = Math.abs(lu + lv * 0.25) < 1.25 && lv > -6 && lv < 6;
      for (let z = cz - 9; z <= cz + 9; z += 1) {
        const onFace = Math.abs(z - cz) >= 8;
        if (isCoreCrack && onFace) {
          set(x, y, z, sigilBright, 'emissive_rune');
        } else if (isBand) {
          set(x, y, z, bronzeBright, 'brass');
        } else {
          set(x, y, z, onFace ? obsidianGlaze : obsidianCore, onFace ? 'glaze' : 'stone');
        }
      }
    }
  }
  // Asymmetric jagged monolith horn spikes rising off the keystone shoulders (total H ~5.24m!)
  beam([kCX - 9, 121, cz], [kCX - 13, 130, cz], 3.2, 1.05, obsidianGlaze, 'glaze');
  beam([kCX + 10, 120, cz], [kCX + 15, 126, cz], 2.8, 1.0, obsidianGlaze, 'glaze');
  // Glowing crown crest rune diamond embedded in front & rear keystone center
  sphere(kCX, kCY, cz + 9.5, 2.8, 4.2, 1.5, sigilBright, 'emissive_rune');
  sphere(kCX, kCY, cz - 9.5, 2.8, 4.2, 1.5, sigilBright, 'emissive_rune');

  // CRITICAL 6-CONNECTED STRUCTURAL BRIDGES across shattered fracture gap:
  // Snapped bronze clamping struts, rift-glass teeth & arcing violet-sapphire energy seams
  // guarantee rawPruned === 0 at BOTH LOD0 & LOD1 while looking dramatically fractured!
  for (const sx of [-1, 1]) {
    const shX = cx + sx * 16;
    const shY = 104;
    const keyX = kCX + sx * 9;
    const keyY = kCY - 6;
    // Heavy bent bronze reinforcement clamp spanning the jagged split
    beam([shX, shY, cz + 8], [keyX, keyY, cz + 8], 1.7, 1.5, bronze, 'brass');
    beam([shX, shY, cz - 8], [keyX, keyY, cz - 8], 1.7, 1.5, bronze, 'brass');
    // Obsidian wedged fracture spine inside core depth
    beam([cx + sx * 14, 102, cz], [kCX + sx * 7, kCY - 5, cz], 3.0, 2.4, obsidianCore, 'stone');
    // Vibrant arcing violet-sapphire energy lightning weld threading the fracture gap!
    strand(g, [
      [cx + sx * 18, 100, cz + 4],
      [cx + sx * 15, 105, cz + 6],
      [kCX + sx * 10, kCY - 2, cz + 5],
      [kCX + sx * 6, kCY - 7, cz + 3],
    ], sigilBright, 1.25, 'emissive_rune');
    strand(g, [
      [cx + sx * 18, 100, cz - 4],
      [cx + sx * 14, 105, cz - 6],
      [kCX + sx * 9, kCY - 2, cz - 4],
    ], sigilGlow, 1.15, 'emissive_rune');
    // Jagged translucent crystalline fracture teeth pointing inward into the rift gap
    beam([cx + sx * 15, 105, cz + 2], [cx + sx * 9, 98, cz + 2], 2.2, 1.0, riftGlass, 'glass');
    beam([cx + sx * 19, 101, cz - 3], [cx + sx * 12, 95, cz - 2], 1.9, 1.0, sigilGlow, 'emissive_rune');
  }

  return g;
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
    pruneStats: { pruned: rawPruned, before, after },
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
export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
