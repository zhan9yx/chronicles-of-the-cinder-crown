/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_ancient_coin_collector_tray.js
 * Phase 5 Wave P5A11 - c8_art_ancient_coin_collector_tray (古币收藏鉴赏盘 / Ancient Coin Collector Tray)
 *
 * Pure hard-surface micro-voxel artisan curio (VS = 0.005m, groundOffsetY === 0):
 * - Beveled carved walnut wood collector tray with recessed interior well (g.clear()), chased
 *   forged-brass corner guards and side bail handles (metallic_forged), firmly grounded at y = 0.
 * - Deep crimson-burgundy velvet-shaded 3x3 divided interior bays with circular recessed coin
 *   wells (g.clear()) displaying 9 distinct forged-metal ancient coins (square-hole bronze cash
 *   coins carved via g.clear(), sunburst imperial gold sovereigns, octagonal & heraldic silver
 *   shield coins, and patinated copper drachms).
 * - Turned walnut-and-brass magnifying glass with convex crystal lens (translucent_crystal)
 *   resting obliquely against the front-right rim of the tray down to y = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_ancient_coin_collector_tray';
export const entryId = id;

const VS = 0.005; // 5mm tabletop artisan numismatic micro-voxel scale
const SIZE_M = Object.freeze([0.435, 0.125, 0.350]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'ancient_coins',
      'collector_tray',
      'treasure',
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
  functionalSlotType: 'collector_display_tray',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.08, z: 0.20 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';

// 23-shade carved walnut, deep crimson velvet, chased brass, imperial gold, hammered silver, bronze & lens crystal
const PAL = Object.freeze({
  // Carved walnut wood tray & magnifier handle
  walnutDeep: 0x24140d,
  walnutDark: 0x3b2216,
  walnutMid: 0x543220,
  walnutWarm: 0x70452c,
  walnutEdge: 0x8c593b,

  // Deep crimson-burgundy velvet tray cushion liner (pure hard-surface shading)
  velvetDeep: 0x360b14,
  velvetDark: 0x571120,
  velvetMid: 0x7a1a2e,
  velvetBright: 0x9e263f,

  // Forged brass corner protectors, bail handles & magnifier bezel (metallic_forged)
  brassDark: 0x73521d,
  brassMid: 0xb0802e,
  brassBright: 0xe3b44d,

  // Imperial sunburst gold coins (metallic_forged)
  goldDeep: 0x9e7114,
  goldMid: 0xdca524,
  goldBright: 0xffe066,

  // Hammered heraldic silver shield coins (metallic_forged)
  silverDark: 0x687280,
  silverMid: 0xa6b2c2,
  silverBright: 0xe2eaf2,

  // Ancient bronze & patinated copper cash coins (metallic_forged)
  copperDeep: 0x5e341c,
  copperMid: 0x9c5730,
  verdigris: 0x3e7a6b,

  // Convex magnifying crystal lens (translucent_crystal)
  lensCool: 0xa8dff5,
  lensHighlight: 0xdff5ff,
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

  const W = 94;
  const H = 34;
  const D = 78;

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

  const walnutShade = (x, y, z, boost = 0) => {
    const grain = Math.sin(x * 0.22 + Math.sin(z * 0.14) * 2.5);
    const n = hash3(x, y, z);
    if (boost > 0.65) return PAL.walnutEdge;
    if (boost > 0.25 || grain > 0.55) return n > 0.4 ? PAL.walnutWarm : PAL.walnutMid;
    if (boost < -0.3 || grain < -0.55) return n > 0.45 ? PAL.walnutDark : PAL.walnutDeep;
    return n > 0.5 ? PAL.walnutMid : PAL.walnutDark;
  };

  const velvetShade = (x, y, z, radial = 0) => {
    const n = hash3(x, y, z);
    if (radial > 0.78) return PAL.velvetDeep;
    if (radial < 0.35 && n > 0.55) return PAL.velvetBright;
    return n > 0.42 ? PAL.velvetMid : PAL.velvetDark;
  };

  // =========================================================================
  // 1. BEVELED CARVED WALNUT COLLECTOR TRAY & BRASS HARDWARE (y = 0..12)
  // =========================================================================
  const x0 = 6;
  const x1 = 83;
  const z0 = 6;
  const z1 = 69;

  // Solid stepped ogee-beveled walnut tray body
  for (let y = 0; y <= 11; y += 1) {
    // Beveled profile: tucked foot (y=0..1), flared lower molding (y=2..4), vertical fluted wall (y=5..9), chamfered top lip (y=10..11)
    const inset = y <= 1 ? 2 : (y === 2 || y === 11 ? 1 : 0);
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const onOuterX = x === x0 + inset || x === x1 - inset;
        const onOuterZ = z === z0 + inset || z === z1 - inset;
        const isCarvedFlute = (y >= 5 && y <= 8) && ((onOuterX && (z % 4 === 0)) || (onOuterZ && (x % 4 === 0)));
        if (isCarvedFlute) continue; // Carved fluting relief along outer walnut sides
        const boost = y === 11 ? 0.72 : (y === 10 || onOuterX || onOuterZ ? 0.28 : -0.2);
        put(x, y, z, walnutShade(x, y, z, boost), MAT_SOLID);
      }
    }
  }

  // Carve recessed under-tray arch relief via g.clear() so four walnut corner feet sit crisp at y = 0
  for (let z = z0 + 10; z <= z1 - 10; z += 1) {
    for (let x = x0 + 10; x <= x1 - 10; x += 1) {
      clearAt(x, 0, z);
    }
  }

  // Carve interior display well via g.clear() (x = 12..77, y = 5..11, z = 12..63)
  const inX0 = 12;
  const inX1 = 77;
  const inZ0 = 12;
  const inZ1 = 63;
  for (let y = 5; y <= 11; y += 1) {
    for (let z = inZ0; z <= inZ1; z += 1) {
      for (let x = inX0; x <= inX1; x += 1) {
        clearAt(x, y, z);
      }
    }
  }

  // Line interior floor & lower wall cove with rich crimson-burgundy velvet cushion (y = 4..6)
  for (let z = inZ0; z <= inZ1; z += 1) {
    for (let x = inX0; x <= inX1; x += 1) {
      const rx = Math.abs(x - (inX0 + inX1) * 0.5) / ((inX1 - inX0) * 0.5);
      const rz = Math.abs(z - (inZ0 + inZ1) * 0.5) / ((inZ1 - inZ0) * 0.5);
      const radial = Math.max(rx, rz);
      put(x, 4, z, PAL.velvetDeep, MAT_SOLID);
      put(x, 5, z, velvetShade(x, 5, z, radial), MAT_SOLID);
      put(x, 6, z, velvetShade(x, 6, z, radial * 0.9), MAT_SOLID);
    }
  }

  // 3x3 Walnut & Brass-Inlaid Compartment Dividers (2 vertical + 2 horizontal)
  const colXs = [33, 56];
  const rowZs = [29, 46];
  for (const dx of colXs) {
    for (let z = inZ0; z <= inZ1; z += 1) {
      for (let y = 5; y <= 9; y += 1) {
        put(dx, y, z, y === 9 ? PAL.brassMid : walnutShade(dx, y, z, 0.25), y === 9 ? MAT_METAL : MAT_SOLID);
        put(dx + 1, y, z, y === 9 ? PAL.brassDark : walnutShade(dx + 1, y, z, 0.1), y === 9 ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  for (const dz of rowZs) {
    for (let x = inX0; x <= inX1; x += 1) {
      for (let y = 5; y <= 9; y += 1) {
        put(x, y, dz, y === 9 ? PAL.brassMid : walnutShade(x, y, dz, 0.25), y === 9 ? MAT_METAL : MAT_SOLID);
        put(x, y, dz + 1, y === 9 ? PAL.brassDark : walnutShade(x, y, dz + 1, 0.1), y === 9 ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  // Brass intersection bosses where dividers cross
  for (const dx of colXs) {
    for (const dz of rowZs) {
      put(dx, 9, dz, PAL.brassBright, MAT_METAL);
      put(dx + 1, 9, dz + 1, PAL.brassBright, MAT_METAL);
    }
  }

  // Four L-shaped chased forged-brass corner protectors wrapping tray corners (metallic_forged)
  const corners = [
    [x0, z0, 1, 1],
    [x1, z0, -1, 1],
    [x0, z1, 1, -1],
    [x1, z1, -1, -1],
  ];
  for (const [cx0, cz0, sx, sz] of corners) {
    for (let y = 2; y <= 11; y += 1) {
      for (let i = 0; i <= 8; i += 1) {
        const isEdge = i === 8 || y === 2 || y === 11;
        const isRivet = (i === 5 && (y === 6 || y === 11));
        const col = isRivet ? PAL.brassBright : (isEdge ? PAL.brassDark : PAL.brassMid);
        // X-arm of L-bracket
        put(cx0 + sx * i, y, cz0, col, MAT_METAL);
        if (y >= 10) put(cx0 + sx * i, y, cz0 + sz * 1, col, MAT_METAL);
        if (y === 11) put(cx0 + sx * i, y, cz0 + sz * 2, isRivet ? PAL.brassBright : PAL.brassMid, MAT_METAL);
        // Z-arm of L-bracket
        put(cx0, y, cz0 + sz * i, col, MAT_METAL);
        if (y >= 10) put(cx0 + sx * 1, y, cz0 + sz * i, col, MAT_METAL);
        if (y === 11) put(cx0 + sx * 2, y, cz0 + sz * i, isRivet ? PAL.brassBright : PAL.brassMid, MAT_METAL);
      }
    }
  }

  // Twin forged-brass bail side handles on left & right outer tray walls
  for (const [hx, dir] of [[x0 - 1, -1], [x1 + 1, 1]]) {
    const midZ = Math.round((z0 + z1) * 0.5);
    // Twin mounting escutcheon bosses
    for (const dz of [-7, 7]) {
      for (let dy = -1; dy <= 1; dy += 1) {
        put(hx, 7 + dy, midZ + dz, dy === 0 ? PAL.brassBright : PAL.brassDark, MAT_METAL);
        put(hx + dir, 7, midZ + dz, PAL.brassMid, MAT_METAL);
      }
    }
    // Curved bail bar connecting the two escutcheons
    for (let dz = -7; dz <= 7; dz += 1) {
      const out = Math.abs(dz) <= 5 ? 2 : 1;
      put(hx + dir * out, 6, midZ + dz, Math.abs(dz) % 3 === 0 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
      put(hx + dir * out, 5, midZ + dz, PAL.brassDark, MAT_METAL);
    }
  }

  // =========================================================================
  // 2. NINE DISTINCT ANCIENT GOLD, SILVER & BRONZE COINS IN 3x3 BAYS
  // =========================================================================
  const bayCentersX = [22.5, 45.0, 67.5];
  const bayCentersZ = [20.5, 38.0, 55.0];

  // Carve circular recessed velvet coin bed in each of the 9 bays via g.clear()
  for (const bx of bayCentersX) {
    for (const bz of bayCentersZ) {
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          if (Math.hypot(dx, dz) <= 6.8) {
            clearAt(bx + dx, 6, bz + dz);
          }
        }
      }
    }
  }

  // Helper to sculpt a flat or tilted metallic coin with custom relief motif
  const sculptCoin = (cx0, cz0, radius, thick, style, tiltDeg = 0) => {
    const tiltRad = (tiltDeg * Math.PI) / 180;
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);
    const baseY = tiltDeg > 0 ? 6.0 + Math.sin(tiltRad) * radius * 0.68 : 6.0;

    // Miniature brass coin easel prop behind tilted showcase coins
    if (tiltDeg > 0) {
      for (let y = 6; y <= Math.round(baseY + 2); y += 1) {
        put(cx0 - 2, y, cz0 - 3, PAL.brassDark, MAT_METAL);
        put(cx0 + 2, y, cz0 - 3, PAL.brassDark, MAT_METAL);
      }
      for (let dx = -2; dx <= 2; dx += 1) {
        put(cx0 + dx, 6, cz0 - 3, PAL.brassMid, MAT_METAL);
        put(cx0 + dx, 6, cz0 + 3, PAL.brassBright, MAT_METAL);
      }
    }

    const rInt = Math.ceil(radius + 1);
    for (let ly = 0; ly <= thick; ly += 1) {
      for (let lz = -rInt; lz <= rInt; lz += 1) {
        for (let lx = -rInt; lx <= rInt; lx += 1) {
          const dist = Math.hypot(lx, lz);
          // Octagonal shape for octagonal silver florin
          if (style === 'oct_silver') {
            const oct = Math.max(Math.abs(lx), Math.abs(lz), (Math.abs(lx) + Math.abs(lz)) * 0.72);
            if (oct > radius) continue;
          } else if (dist > radius) {
            continue;
          }

          // Square center hole for ancient bronze/copper cash coins (true hole!)
          if ((style === 'cash_bronze' || style === 'cash_copper') && Math.abs(lx) <= 1.8 && Math.abs(lz) <= 1.8) {
            continue;
          }

          const isTop = ly === thick;
          const isRim = dist >= radius - 1.25;
          let col = PAL.goldMid;

          if (style === 'cash_bronze') {
            const inSquareRim = Math.abs(lx) <= 2.9 && Math.abs(lz) <= 2.9;
            if (isTop && (isRim || inSquareRim)) col = PAL.brassMid;
            else if (hash3(lx + 30, ly, lz + 30) > 0.62) col = PAL.verdigris;
            else col = PAL.copperDeep;
          } else if (style === 'cash_copper') {
            const inSquareRim = Math.abs(lx) <= 2.9 && Math.abs(lz) <= 2.9;
            const isGlyph = isTop && ((Math.abs(lx) <= 1 && Math.abs(lz) >= 3.5 && Math.abs(lz) <= 4.5) || (Math.abs(lz) <= 1 && Math.abs(lx) >= 3.5 && Math.abs(lx) <= 4.5));
            if (isGlyph) col = PAL.brassBright;
            else if (isTop && (isRim || inSquareRim)) col = PAL.copperMid;
            else col = PAL.copperDeep;
          } else if (style === 'sun_gold' || style === 'grand_sun_gold') {
            const ang = Math.atan2(lz, lx);
            const onSunRay = isTop && dist > 1.8 && dist < radius - 1.3 && Math.cos(ang * 8) > 0.55;
            const onSunCore = isTop && dist <= 2.1;
            if (onSunCore || onSunRay) col = PAL.goldBright;
            else if (isRim && isTop) col = (Math.round(ang * 6) % 2 === 0) ? PAL.goldBright : PAL.goldMid;
            else col = isTop ? PAL.goldMid : PAL.goldDeep;
          } else if (style === 'shield_silver') {
            const inShield = isTop && Math.abs(lx) <= 2.8 && lz >= -2.8 && lz <= 3.0 && (lz < 1.0 || Math.abs(lx) <= 2.8 - (lz - 1.0) * 1.1);
            const onCross = inShield && (Math.abs(lx) <= 0.6 || Math.abs(lz) <= 0.6);
            if (onCross) col = PAL.silverBright;
            else if (inShield || isRim) col = PAL.silverMid;
            else col = PAL.silverDark;
          } else if (style === 'oct_silver') {
            const onStar = isTop && ((Math.abs(lx) <= 0.7 && Math.abs(lz) <= 3.8) || (Math.abs(lz) <= 0.7 && Math.abs(lx) <= 3.8));
            if (onStar || isRim) col = PAL.silverBright;
            else col = isTop ? PAL.silverMid : PAL.silverDark;
          } else if (style === 'crescent_copper') {
            const inCrescent = isTop && Math.hypot(lx + 0.6, lz) <= 3.2 && Math.hypot(lx - 1.0, lz) >= 2.3;
            if (inCrescent || isRim) col = PAL.brassMid;
            else col = isTop ? PAL.copperMid : PAL.copperDeep;
          }

          // Apply tilt around local X axis (back edge lifts up for display)
          const wx = cx0 + lx;
          const wy = baseY + ly * cosT - lz * sinT;
          const wz = cz0 + lz * cosT + ly * sinT;
          put(wx, wy, wz, col, MAT_METAL);
        }
      }
    }

    // Explicitly clear square hole interior for cash coins so no underlying residue blocks the hole
    if (style === 'cash_bronze' || style === 'cash_copper') {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          clearAt(cx0 + dx, 7, cz0 + dz);
          clearAt(cx0 + dx, 8, cz0 + dz);
        }
      }
    }
  };

  // Row 0 (Back): Bronze Cash Coin, Tilted Sunburst Gold, Silver Shield Coin
  sculptCoin(bayCentersX[0], bayCentersZ[0], 5.8, 2, 'cash_bronze', 0);
  sculptCoin(bayCentersX[1], bayCentersZ[0], 5.6, 2, 'sun_gold', 20);
  sculptCoin(bayCentersX[2], bayCentersZ[0], 5.7, 2, 'shield_silver', 0);

  // Row 1 (Middle): Octagonal Silver Florin, Grand Centerpiece Sunburst Gold Medallion, Copper Cash Coin
  sculptCoin(bayCentersX[0], bayCentersZ[1], 5.6, 2, 'oct_silver', 0);
  sculptCoin(bayCentersX[1], bayCentersZ[1], 6.4, 2, 'grand_sun_gold', 24);
  sculptCoin(bayCentersX[2], bayCentersZ[1], 5.8, 2, 'cash_copper', 0);

  // Row 2 (Front): Silver Shield Coin, Crescent Copper Drachm, Stacked Sunburst Gold Ducats
  sculptCoin(bayCentersX[0], bayCentersZ[2], 5.5, 2, 'shield_silver', 0);
  sculptCoin(bayCentersX[1], bayCentersZ[2], 5.5, 2, 'crescent_copper', 0);
  sculptCoin(bayCentersX[2] - 0.8, bayCentersZ[2] - 0.5, 5.2, 2, 'sun_gold', 0);
  // Second slightly offset gold ducat stacked atop bay (2, 2)
  for (let ly = 0; ly <= 1; ly += 1) {
    for (let lz = -5; lz <= 5; lz += 1) {
      for (let lx = -5; lx <= 5; lx += 1) {
        const d = Math.hypot(lx, lz);
        if (d <= 4.8) {
          const isRim = d >= 3.8 || d <= 1.4;
          put(bayCentersX[2] + 1.4 + lx, 9 + ly, bayCentersZ[2] + 1.0 + lz, ly === 1 && isRim ? PAL.goldBright : PAL.goldMid, MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 3. ARTISAN BRASS & WALNUT MAGNIFYING GLASS LEANING ON FRONT-RIGHT RIM
  // =========================================================================
  // Handle pommel grounded solidly on tabletop at y = 0..4 outside front-right corner,
  // leaning diagonally up over the front-right walnut rim (y = 11) with circular brass lens poised at y = 18!
  const handleEnd = [88, 2.5, 73];
  const collarPos = [79, 11.8, 61];
  const lensCenter = [73.5, 17.5, 53.5];

  // Turned walnut handle with brass pommel cap & neck ferrule
  const hSteps = 36;
  for (let i = 0; i <= hSteps; i += 1) {
    const t = i / hSteps;
    const hx = handleEnd[0] + (collarPos[0] - handleEnd[0]) * t;
    const hy = handleEnd[1] + (collarPos[1] - handleEnd[1]) * t;
    const hz = handleEnd[2] + (collarPos[2] - handleEnd[2]) * t;
    // Turned lathe grip bulge in middle, tapered neck near brass collar
    const r = 1.9 + Math.sin(t * Math.PI) * 0.85;
    const isBrass = t < 0.16 || t > 0.84;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dy, dz) <= r) {
            const wy = Math.max(0, Math.round(hy + dy));
            const col = isBrass
              ? (dy > 0 ? PAL.brassBright : (t < 0.08 || t > 0.92 ? PAL.brassDark : PAL.brassMid))
              : walnutShade(hx + dx, wy, hz + dz, dy > 0 ? 0.35 : -0.2);
            put(hx + dx, wy, hz + dz, col, isBrass ? MAT_METAL : MAT_SOLID);
          }
        }
      }
    }
  }
  // Ensure pommel end sits cleanly flush on y = 0
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dz) <= 2.2) {
        put(handleEnd[0] + dx, 0, handleEnd[2] + dz, PAL.brassDark, MAT_METAL);
        put(handleEnd[0] + dx, 1, handleEnd[2] + dz, PAL.brassMid, MAT_METAL);
      }
    }
  }

  // Orthonormal plane for the tilted magnifying lens ring (tilted cleanly along handle axis)
  const axX = lensCenter[0] - collarPos[0];
  const axY = lensCenter[1] - collarPos[1];
  const axZ = lensCenter[2] - collarPos[2];
  const axMag = Math.hypot(axX, axY, axZ) || 1;
  const u1x = axX / axMag;
  const u1y = axY / axMag;
  const u1z = axZ / axMag;
  // Side vector perpendicular to handle & world up
  const s0x = -u1z;
  const s0y = 0;
  const s0z = u1x;
  const sMag = Math.hypot(s0x, s0z) || 1;
  const u2x = s0x / sMag;
  const u2y = s0y;
  const u2z = s0z / sMag;
  // Lens normal vector (n = u1 x u2)
  const nx = u1y * u2z - u1z * u2y;
  const ny = u1z * u2x - u1x * u2z;
  const nz = u1x * u2y - u1y * u2x;

  const lensR = 9.5;
  const rimOuter = 11.4;
  for (let a = -12; a <= 12; a += 1) {
    for (let b = -12; b <= 12; b += 1) {
      const dist = Math.hypot(a, b);
      if (dist > rimOuter) continue;

      const px = lensCenter[0] + u1x * a + u2x * b;
      const py = lensCenter[1] + u1y * a + u2y * b;
      const pz = lensCenter[2] + u1z * a + u2z * b;

      if (dist >= lensR) {
        // Thick chased brass magnifying bezel ring (metallic_forged)
        for (let k = -1; k <= 1; k += 1) {
          const col = k === 1 ? PAL.brassBright : (k === -1 ? PAL.brassDark : PAL.brassMid);
          put(px + nx * k, py + ny * k, pz + nz * k, col, MAT_METAL);
        }
      } else {
        // Convex translucent crystal magnifying lens (translucent_crystal)
        const dome = dist < lensR * 0.55 ? 0.5 : 0;
        const isGlint = (a + b) > 4.5 && dist < lensR * 0.72;
        const col = isGlint ? PAL.lensHighlight : PAL.lensCool;
        put(px + nx * dome, py + ny * dome, pz + nz * dome, col, MAT_CRYSTAL);
        if (dist < lensR * 0.65) {
          put(px - nx * 0.5, py - ny * 0.5, pz - nz * 0.5, PAL.lensCool, MAT_CRYSTAL);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, g, finishOpts, {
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

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
