/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_carved_wood_vanity_box.js
 * Phase 5 Wave P5A12 - c8_art_carved_wood_vanity_box (雕花硬木妆匣 / Carved Wood Vanity Box)
 *
 * Pure hard-surface micro-voxel artisan heirloom (VS = 0.005m, groundOffsetY === 0):
 * - Relief-carved rosewood and walnut vanity cabinet on four ogee bracket feet (carved arches
 *   via g.clear()), featuring floral side medallions, forged-brass corner guards, and an ornate
 *   front forged-brass butterfly clasp (metallic_forged).
 * - Two staggered lower drawers pulled slightly open (hollowed via g.clear()) with brass butterfly
 *   drop-pulls, holding a jade comb and pearl strand.
 * - Upper crimson-velvet lined jewelry compartment displaying a gold-and-pearl floral hairpin,
 *   an open cinnabar rouge compact pot, and ring rolls.
 * - Hinged lid propped open at ~72 degrees on twin brass strap hinges and folding lid stays,
 *   framing a recessed polished silver mirror face (metallic_forged) with diagonal reflection sheen.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_carved_wood_vanity_box';
export const entryId = id;

const VS = 0.005; // 5mm tabletop heirloom micro-voxel scale
const SIZE_M = Object.freeze([0.355, 0.370, 0.285]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'vanity_box',
      'carved_wood',
      'jewelry_box',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'artisan_curio',
  functionalSlotType: 'vanity_jewelry_box',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.60 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.16, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.74 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';

// 23-shade rosewood/walnut grain, crimson velvet, forged brass, polished silver mirror, pearl, rouge & jade
const PAL = Object.freeze({
  // Carved rosewood & walnut woodgrain
  woodVoid: 0x24100d,
  woodDeep: 0x3d1914,
  woodMid: 0x59261d,
  woodWarm: 0x783829,
  woodHighlight: 0x994f3a,

  // Deep crimson-burgundy velvet interior liner
  velvetDeep: 0x3b0b16,
  velvetMid: 0x631426,
  velvetBright: 0x8c2038,

  // Forged brass butterfly clasp, corner guards, hinges, stays & hairpin (metallic_forged)
  brassDark: 0x75531c,
  brassMid: 0xb3832e,
  brassBright: 0xe8ba52,

  // Polished silver mirror reflection face (metallic_forged)
  silverShadow: 0x728091,
  silverMid: 0xa2b2c4,
  silverLight: 0xcfdbe8,
  silverGlint: 0xf0f6fc,

  // Lustrous pearls & carved ivory accents
  pearlShadow: 0xc7bfb2,
  pearlMid: 0xe6dfd3,
  pearlWhite: 0xfaf7f0,

  // Cinnabar-red rouge compact & rose paste
  rougeDeep: 0x8f1920,
  rougeMid: 0xc92a35,
  rougeRose: 0xf05668,

  // Carved jade comb & hairpin leaf accents
  jadeDark: 0x246b4e,
  jadeBright: 0x43a87d,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 86;
  const H = 82;
  const D = 76;
  const cx = 43;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const put = (x, y, z, color, mat = MAT_SOLID) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, mat);
  };

  const clearAt = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.clear(ix, iy, iz);
  };

  const woodShade = (x, y, z, boost = 0) => {
    const grain = Math.sin((x + z) * 0.24 + Math.sin(y * 0.16) * 2.2);
    const n = hash3(x, y, z);
    if (boost > 0.7) return PAL.woodHighlight;
    if (boost > 0.3 || grain > 0.58) return n > 0.45 ? PAL.woodWarm : PAL.woodMid;
    if (boost < -0.3 || grain < -0.58) return n > 0.45 ? PAL.woodDeep : PAL.woodVoid;
    return n > 0.5 ? PAL.woodMid : PAL.woodDeep;
  };

  const velvetShade = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.72 ? PAL.velvetBright : (n > 0.28 ? PAL.velvetMid : PAL.velvetDeep);
  };

  // =========================================================================
  // 1. CARVED ROSEWOOD CABINET BODY, OGEE FEET & FLORAL SIDE RELIEFS (y = 0..32)
  // =========================================================================
  const x0 = 10;
  const x1 = 76;
  const z0 = 14;
  const z1 = 56;

  // Main rosewood cabinet box with stepped base plinth & top lip molding
  for (let y = 0; y <= 32; y += 1) {
    const out = (y === 3 || y === 4 || y === 31) ? 1 : 0;
    for (let z = z0 - out; z <= z1 + out; z += 1) {
      for (let x = x0 - out; x <= x1 + out; x += 1) {
        const isEdge = x === x0 - out || x === x1 + out || z === z0 - out || z === z1 + out;
        const boost = (y === 32 || y === 4) ? 0.55 : (isEdge ? 0.2 : -0.15);
        put(x, y, z, woodShade(x, y, z, boost), MAT_SOLID);
      }
    }
  }

  // Carve arched skirts between the four corner ogee bracket feet via g.clear() (y = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    const archSpanX = 22 - y * 3;
    const archSpanZ = 12 - y * 2;
    for (let z = z0 - 1; z <= z1 + 1; z += 1) {
      for (let x = cx - archSpanX; x <= cx + archSpanX; x += 1) {
        clearAt(x, y, z);
      }
    }
    for (let x = x0 - 1; x <= x1 + 1; x += 1) {
      for (let z = 35 - archSpanZ; z <= 35 + archSpanZ; z += 1) {
        clearAt(x, y, z);
      }
    }
  }

  // Relief-carved floral peony medallions on left (x0) & right (x1) cabinet walls
  for (const [sx, dir] of [[x0 - 1, -1], [x1 + 1, 1]]) {
    const my = 18;
    const mz = 35;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dy = -9; dy <= 9; dy += 1) {
        const d = Math.hypot(dz / 12.5, dy / 8.5);
        const ang = Math.atan2(dy, dz);
        const petal = 0.72 + Math.cos(ang * 6) * 0.22;
        if (d <= petal) {
          const isCenter = d < 0.24;
          const isPetalRim = d > petal - 0.16;
          put(
            sx,
            my + dy,
            mz + dz,
            isCenter ? PAL.brassMid : (isPetalRim ? PAL.woodHighlight : PAL.woodWarm),
            isCenter ? MAT_METAL : MAT_SOLID
          );
        } else if (Math.abs(dz) === 13 || Math.abs(dy) === 9) {
          put(sx, my + dy, mz + dz, PAL.woodDeep, MAT_SOLID);
        }
      }
    }
    // Small brass carrying ring handle centered on each floral medallion
    for (let a = 0; a < 16; a += 1) {
      const ang = (a / 16) * Math.PI * 2;
      put(sx + dir, my - 2 + Math.sin(ang) * 3.0, mz + Math.cos(ang) * 3.0, a % 3 === 0 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
    }
  }

  // Four vertical forged-brass corner guards with corner rivets (metallic_forged)
  for (const [cx0, sx] of [[x0, 1], [x1, -1]]) {
    for (const [cz0, sz] of [[z0, 1], [z1, -1]]) {
      for (let y = 3; y <= 32; y += 1) {
        const isCornerCap = y <= 8 || y >= 27;
        const arm = isCornerCap ? 5 : 2;
        for (let i = 0; i <= arm; i += 1) {
          const isRivet = (y === 6 || y === 29) && i === 3;
          const col = isRivet ? PAL.brassBright : (i === arm ? PAL.brassDark : PAL.brassMid);
          put(cx0 + sx * i, y, cz0, col, MAT_METAL);
          put(cx0, y, cz0 + sz * i, col, MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 2. TWO STAGGERED PULLED-OUT LOWER DRAWERS WITH BRASS BUTTERFLY PULLS
  // =========================================================================
  // Carve twin lower drawer bays out of the cabinet front via g.clear()
  const drawers = [
    { dx0: 15, dx1: 41, pull: 10, hasJadeComb: true },
    { dx0: 45, dx1: 71, pull: 5,  hasJadeComb: false },
  ];

  for (const dr of drawers) {
    // Carve recess inside cabinet body
    for (let y = 6; y <= 18; y += 1) {
      for (let z = z0 + 6; z <= z1 + 1; z += 1) {
        for (let x = dr.dx0; x <= dr.dx1; x += 1) {
          clearAt(x, y, z);
        }
      }
    }

    // Build pulled-out drawer box (z from z1 - 12 to z1 + pull)
    const dz0 = z1 - 12;
    const dz1 = z1 + dr.pull;
    for (let y = 6; y <= 17; y += 1) {
      for (let z = dz0; z <= dz1; z += 1) {
        for (let x = dr.dx0; x <= dr.dx1; x += 1) {
          const isFloor = y <= 7;
          const isWall = x <= dr.dx0 + 1 || x >= dr.dx1 - 1 || z <= dz0 + 1 || z >= dz1 - 1;
          if (isFloor || isWall) {
            const isFrontBevel = z === dz1 && (y === 6 || y === 17 || x === dr.dx0 || x === dr.dx1);
            put(x, y, z, woodShade(x, y, z, isFrontBevel ? 0.65 : 0.15), MAT_SOLID);
          }
        }
      }
    }

    // Crimson velvet drawer liner floor (y = 8)
    for (let z = dz0 + 2; z <= dz1 - 2; z += 1) {
      for (let x = dr.dx0 + 2; x <= dr.dx1 - 2; x += 1) {
        put(x, 8, z, velvetShade(x, 8, z), MAT_SOLID);
      }
    }

    // Drawer contents visible inside the pulled-out front bay
    const midX = Math.round((dr.dx0 + dr.dx1) * 0.5);
    if (dr.hasJadeComb) {
      // Carved crescent jade hair-comb resting inside left pulled drawer
      for (let x = dr.dx0 + 4; x <= dr.dx1 - 4; x += 1) {
        const u = (x - midX) / 9;
        const spineZ = dz1 - 5 - Math.round((1 - u * u) * 2.5);
        put(x, 9, spineZ, PAL.jadeBright, MAT_SOLID);
        put(x, 10, spineZ, PAL.jadeDark, MAT_SOLID);
        if (x % 2 === 0) {
          for (let tz = 1; tz <= 3; tz += 1) {
            put(x, 9, spineZ + tz, PAL.jadeBright, MAT_SOLID);
          }
        }
      }
    } else {
      // Coiled lustrous pearl necklace strand peeking out of right drawer
      for (let a = 0; a < 14; a += 1) {
        const ang = (a / 14) * Math.PI * 2;
        const px = midX + Math.cos(ang) * 5.2;
        const pz = dz1 - 4 + Math.sin(ang) * 2.4;
        put(px, 9, pz, a % 2 === 0 ? PAL.pearlWhite : PAL.pearlMid, MAT_SOLID);
      }
    }

    // Miniature forged-brass butterfly pull handle on drawer front face (dz1 + 1)
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        const wing = Math.abs(dx) >= 1 && (Math.abs(dy) <= (Math.abs(dx) >= 3 ? 2 : 1));
        const body = dx === 0 && Math.abs(dy) <= 1;
        if (wing || body) {
          put(midX + dx, 12 + dy, dz1 + 1, body ? PAL.brassBright : (Math.abs(dx) === 4 ? PAL.brassDark : PAL.brassMid), MAT_METAL);
        }
      }
    }
    put(midX, 11, dz1 + 2, PAL.brassBright, MAT_METAL);
  }

  // Ornate central forged-brass butterfly lock clasp on upper cabinet front wall (y = 22..31, z = z1 + 1)
  for (let dx = -8; dx <= 8; dx += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const adx = Math.abs(dx);
      // Symmetrical scalloped butterfly silhouette: broad upper forewings + rounded lower hindwings
      const inUpperWing = dy >= 0 && adx >= 1 && adx <= 8 && Math.hypot((adx - 4.5) / 3.8, (dy - 2.0) / 2.6) <= 1.05;
      const inLowerWing = dy < 0 && adx >= 1 && adx <= 6 && Math.hypot((adx - 3.2) / 3.0, (dy + 2.2) / 2.3) <= 1.05;
      const inBody = adx <= 1 && Math.abs(dy) <= 3;
      if (inUpperWing || inLowerWing || inBody) {
        const isPin = adx === 0 && (dy === 0 || dy === 2);
        const isEdge = adx >= 7 || Math.abs(dy) === 4;
        put(cx + dx, 26 + dy, z1 + 1, isPin ? PAL.brassBright : (isEdge ? PAL.brassDark : PAL.brassMid), MAT_METAL);
        if (inBody) put(cx + dx, 26 + dy, z1 + 2, PAL.brassBright, MAT_METAL);
      }
    }
  }

  // =========================================================================
  // 3. UPPER CRIMSON-VELVET JEWELRY TRAY, PEARL HAIRPIN & ROUGE COMPACT (y = 22..33)
  // =========================================================================
  // Carve upper jewelry compartment well via g.clear()
  for (let y = 23; y <= 32; y += 1) {
    for (let z = z0 + 4; z <= z1 - 4; z += 1) {
      for (let x = x0 + 4; x <= x1 - 4; x += 1) {
        clearAt(x, y, z);
      }
    }
  }

  // Deep crimson velvet cushion floor & brass-trimmed wooden compartment dividers
  for (let z = z0 + 4; z <= z1 - 4; z += 1) {
    for (let x = x0 + 4; x <= x1 - 4; x += 1) {
      put(x, 22, z, PAL.velvetDeep, MAT_SOLID);
      put(x, 23, z, velvetShade(x, 23, z), MAT_SOLID);
      put(x, 24, z, velvetShade(x, 24, z), MAT_SOLID);
    }
  }
  for (const divX of [33, 55]) {
    for (let z = z0 + 4; z <= z1 - 4; z += 1) {
      for (let y = 24; y <= 29; y += 1) {
        put(divX, y, z, y === 29 ? PAL.brassMid : woodShade(divX, y, z, 0.25), y === 29 ? MAT_METAL : MAT_SOLID);
      }
    }
  }

  // Left Bay: Forged-gold & lustrous pearl floral hairpin (珍珠簪) resting diagonally
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const px = 17 + t * 12;
    const pz = 22 + t * 24;
    put(px, 25, pz, i % 4 === 0 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
  }
  // Ornate floral gold finial & 3 lustrous pearls at top of hairpin
  const headX = 28;
  const headZ = 45;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 3) {
        put(headX + dx, 25, headZ + dz, PAL.brassBright, MAT_METAL);
      }
    }
  }
  for (const [pdx, pdz, py] of [[0, 0, 26], [-2, -2, 26], [2, -1, 26]]) {
    put(headX + pdx, py, headZ + pdz, PAL.pearlWhite, MAT_SOLID);
    put(headX + pdx, py + 1, headZ + pdz, PAL.pearlWhite, MAT_SOLID);
    put(headX + pdx + 1, py, headZ + pdz, PAL.pearlMid, MAT_SOLID);
  }
  // Tiny jade leaf accent on hairpin finial
  put(headX - 3, 25, headZ + 1, PAL.jadeBright, MAT_SOLID);
  put(headX - 4, 25, headZ + 2, PAL.jadeDark, MAT_SOLID);

  // Center Bay: Cinnabar-red lacquered rouge compact pot (胭脂小盒) + ajar lid
  const rCx = 44;
  const rCz = 32;
  for (let y = 25; y <= 29; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 5.6) {
          if (y === 29 && d < 4.2) {
            // Bright rose-carmine rouge paste exposed inside open compact
            put(rCx + dx, y, rCz + dz, d < 2.2 ? PAL.rougeRose : PAL.rougeMid, MAT_SOLID);
          } else {
            const isRim = y === 29 && d >= 4.2;
            put(rCx + dx, y, rCz + dz, isRim ? PAL.brassBright : (y === 25 ? PAL.rougeDeep : PAL.rougeMid), isRim ? MAT_METAL : MAT_SOLID);
          }
        }
      }
    }
  }
  // Rouge compact lid propped obliquely beside the open pot (z = 41..47)
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 5.2) {
        const ly = 25 + Math.round((5 - dz) * 0.25);
        const isGoldMedallion = d <= 1.8;
        put(rCx + dx, ly, 43 + dz, isGoldMedallion ? PAL.brassBright : (d > 4.2 ? PAL.rougeDeep : PAL.rougeMid), isGoldMedallion ? MAT_METAL : MAT_SOLID);
        put(rCx + dx, ly + 1, 43 + dz, isGoldMedallion ? PAL.brassBright : PAL.rougeRose, isGoldMedallion ? MAT_METAL : MAT_SOLID);
      }
    }
  }

  // Right Bay: Velvet ring cushion rolls holding two gleaming gold-and-pearl rings
  for (let roll = 0; roll < 3; roll += 1) {
    const rz = 24 + roll * 10;
    for (let x = 58; x <= 70; x += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const h = Math.round(Math.sqrt(Math.max(0, 9 - dz * dz)));
        for (let dy = 0; dy <= h; dy += 1) {
          put(x, 24 + dy, rz + dz, dy === h ? PAL.velvetBright : PAL.velvetMid, MAT_SOLID);
        }
      }
    }
  }
  // Two gold-and-pearl rings tucked upright between the velvet rolls
  for (const [rx, rz] of [[62, 29], [66, 39]]) {
    for (let a = 0; a < 14; a += 1) {
      const ang = (a / 14) * Math.PI * 2;
      const py = 27.5 + Math.sin(ang) * 2.2;
      const px = rx + Math.cos(ang) * 2.0;
      put(px, py, rz, PAL.brassBright, MAT_METAL);
    }
    put(rx, 30, rz, PAL.pearlWhite, MAT_SOLID);
  }

  // =========================================================================
  // 4. HALF-OPEN HINGED ROSEWOOD LID WITH POLISHED SILVER MIRROR (y = 32..75)
  // =========================================================================
  // Lid pivots cleanly from rear cabinet top edge (z = z0 = 14, y = 32), angled open at 74 degrees!
  const pivotY = 32;
  const pivotZ = z0 + 1;
  const openAngle = (74 * Math.PI) / 180; // tilted slightly back-upward from closed horizontal
  const cosA = Math.cos(openAngle);
  const sinA = Math.sin(openAngle);
  // Lid local coordinates: u along lid height/depth (0..42), v along lid thickness (-3..+2)
  const lidLen = 42;

  for (let u = 0; u <= lidLen; u += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const inMirrorX = x >= x0 + 6 && x <= x1 - 6;
      const inMirrorU = u >= 6 && u <= lidLen - 6;
      const inGoldFillet = (
        (x >= x0 + 5 && x <= x1 - 5 && (u === 5 || u === lidLen - 5)) ||
        (u >= 5 && u <= lidLen - 5 && (x === x0 + 5 || x === x1 - 5))
      );

      for (let v = -3; v <= 1; v += 1) {
        // Recess mirror bay on inner face (v === 1)
        if (inMirrorX && inMirrorU && v === 1) continue;

        const wy = pivotY + u * sinA - v * cosA;
        const wz = pivotZ + u * cosA + v * sinA;

        if (inMirrorX && inMirrorU && v === 0) {
          // Polished high-gloss silver mirror face (metallic_forged) with crisp diagonal light sheen!
          const diag = (x - cx) + (u - 21) * 1.15;
          let col = PAL.silverMid;
          if (Math.abs(diag - 8) < 3.5 || Math.abs(diag + 11) < 2.2) col = PAL.silverGlint;
          else if (Math.abs(diag - 8) < 7.5 || u > 28) col = PAL.silverLight;
          else if (u < 11) col = PAL.silverShadow;
          put(x, wy, wz, col, MAT_METAL);
        } else if (inGoldFillet && v >= 0) {
          // Chased brass inner mirror bezel molding
          put(x, wy, wz, PAL.brassBright, MAT_METAL);
        } else {
          const isBackMedallion = v === -3 && Math.hypot((x - cx) / 14, (u - 21) / 11) < 0.85;
          const isRim = x === x0 || x === x1 || u === 0 || u === lidLen;
          put(x, wy, wz, woodShade(x, Math.round(wy), Math.round(wz), isRim ? 0.55 : (isBackMedallion ? 0.42 : -0.1)), MAT_SOLID);
        }
      }
    }
  }

  // Twin riveted forged-brass rear strap hinges joining cabinet back to open lid
  for (const hx of [x0 + 11, x1 - 11]) {
    for (let dx = -2; dx <= 2; dx += 1) {
      // Hinge barrel at pivot
      put(hx + dx, pivotY, pivotZ - 2, dx % 2 === 0 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
      put(hx + dx, pivotY + 1, pivotZ - 2, PAL.brassMid, MAT_METAL);
      // Lower cabinet hinge leaf
      for (let y = pivotY - 7; y <= pivotY; y += 1) {
        put(hx + dx, y, z0 - 1, (dx === 0 && y === pivotY - 4) ? PAL.brassBright : PAL.brassMid, MAT_METAL);
      }
      // Upper lid hinge leaf
      for (let u = 1; u <= 7; u += 1) {
        const wy = pivotY + u * sinA + 3.5 * cosA;
        const wz = pivotZ + u * cosA - 3.5 * sinA;
        put(hx + dx, wy, wz, (dx === 0 && u === 4) ? PAL.brassBright : PAL.brassMid, MAT_METAL);
      }
    }
  }

  // Twin forged-brass folding lid-stay struts on inner left & right walls (x0 + 3, x1 - 3)
  for (const sx of [x0 + 3, x1 - 3]) {
    const pA = [sx, 31, z0 + 18];
    const pB = [sx, pivotY + 20 * sinA, pivotZ + 20 * cosA];
    for (let i = 0; i <= 22; i += 1) {
      const f = i / 22;
      const sy = pA[1] + (pB[1] - pA[1]) * f;
      const sz = pA[2] + (pB[2] - pA[2]) * f;
      put(sx, sy, sz, i === 11 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
      put(sx, sy + 1, sz, PAL.brassDark, MAT_METAL);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, __w25bTagGrid(g, __W25B_RULES), finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'matte_voxel') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('glass', (r,g,b,h,s,v) => h >= 175 && h <= 230 && s < 0.32 && v > 0.55),
        __w25bRule('fabric', (r,g,b,h,s,v) => (h <= 18 || h >= 330) && s > 0.42),
        __w25bRule('glaze', (r,g,b,h,s,v) => h >= 120 && h <= 178 && s > 0.32),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 35 && h <= 58 && s > 0.45 && v > 0.52),
      ]; rules.fallback = 'timber'; return rules;
    })();
