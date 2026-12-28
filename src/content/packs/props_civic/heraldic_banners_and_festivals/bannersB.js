/**
 * @file src/content/packs/props_civic/heraldic_banners_and_festivals/bannersB.js
 * Last 3 Polity Heraldic Standards & Faction Territory Markers for
 * `pack_heraldic_banners_and_festivals`:
 *   4. bnr_ironthorn_blackiron_war_standard (marches_ironthorn)
 *   5. bnr_greyharbor_tide_signal_mast      (kingdom_greyharbor_south)
 *   6. bnr_blacksail_corsair_jolly_totem    (blacksail_corsair_syndicate)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
 * strictly 6-connected cloth/chain/cutlass geometry and grounded at y === 0.
 */

import {
  boxSafe,
  drawBeam,
  drawCageLantern,
  drawCap,
  drawOctSlab,
  drawPolyline,
  drawWavingHangingBanner,
  drawWavingHorizontalFlag,
  finishBanner,
  lerp,
  makeBannerGrid,
  makeBannerPalettes,
  setSafe,
} from './bannersA.js';

// ============================================================================
// 4. bnr_ironthorn_blackiron_war_standard (~1.5m x 1.3m x 4.4m, vs = 0.025m)
//    Spiked forged-iron northern frontier war-standard in a dark slate cairn
//    with riveted crossbar, ironthorn shield boss & tattered charcoal-crimson
//    legion pennant.
// ============================================================================
export function buildIronthornBlackironWarStandard(ctx = {}) {
  const id = 'bnr_ironthorn_blackiron_war_standard';
  const vs = 0.025;
  const mats = [
    'stone', 'ashlar', 'tile', 'snow', 'iron',
    'forged_metal', 'brass', 'fabric', 'silk', 'glaze',
  ];
  const g = makeBannerGrid(64, 180, 56, vs, mats);
  const P = makeBannerPalettes();
  const cx = 32;
  const cz = 22;

  // Jagged dark slate alpine cairn base grounded solidly at y = 0..1
  drawOctSlab(g, cx, 0, 5, cz, 22, 19, 8, (x, y, z) => (y <= 1 ? P.slateDark(x, y, z) : P.slateXY(x, y, z)), 'stone');
  drawOctSlab(g, cx, 6, 11, cz, 17, 15, 6, P.slateXZ, 'tile');
  drawOctSlab(g, cx, 12, 17, cz, 13, 12, 5, P.slateXY, 'ashlar');
  drawOctSlab(g, cx, 18, 22, cz, 9, 9, 3, P.slateDark, 'stone');

  // Rough stacked cairn boulders anchoring perimeter corners at y = 0..7
  for (const [rx, rz, rr, rh] of [
    [-16, 10, 5.2, 6], [15, 11, 4.8, 7], [-14, -10, 4.6, 5], [16, -9, 5.0, 6],
    [-9, 14, 3.8, 4], [8, -13, 4.2, 5],
  ]) {
    for (let y = 0; y <= rh; y += 1) {
      drawCap(g, cx + rx, y, cz + rz, rr * (1 - y * 0.11), y % 2 === 0 ? P.slateXY : P.slateDark, y === rh ? 'tile' : 'stone');
    }
    // Frost-white snow caps clinging to flat cairn ledges
    drawCap(g, cx + rx, rh + 1, cz + rz, Math.max(1.0, rr * 0.38), P.snow, 'snow');
  }
  // Light drifted snow ring on upper cairn step
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist >= 11.2 && dist <= 14.5 && ((dx * 3 + dz * 5) % 4 !== 0)) {
        setSafe(g, cx + dx, 12, cz + dz, P.snow, 'snow');
      }
    }
  }
  // Four angled iron anchoring spikes driven into cairn base
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    drawBeam(g, [cx + sx * 6, 20, cz + sz * 6], [cx + sx * 16, 4, cz + sz * 13], 1.3, 0.8, P.iron, 'iron');
    setSafe(g, cx + sx * 7, 19, cz + sz * 7, P.brass, 'brass');
  }

  // Spiked chamfered blackiron war-standard mast (y = 20..158)
  for (let y = 20; y <= 158; y += 1) {
    const h = y < 44 ? 4 : (y < 126 ? 3 : 2);
    const isBand = y === 30 || y === 46 || y === 72 || y === 98 || y === 120 || y === 134 || y === 152;
    const span = isBand ? h + 1 : h;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.abs(dx) === span && Math.abs(dz) === span && span >= 3) continue;
        const fn = isBand ? P.ironDark : (Math.abs(dx) === h || Math.abs(dz) === h ? P.iron : P.steel);
        const mk = isBand ? 'iron' : (Math.abs(dx) === 0 || Math.abs(dz) === 0 ? 'forged_metal' : 'iron');
        setSafe(g, cx + dx, y, cz + dz, fn, mk);
      }
    }
    if (isBand) {
      for (const [rx, rz] of [[span, 0], [-span, 0], [0, span], [0, -span]]) {
        setSafe(g, cx + rx, y, cz + rz, P.brass, 'brass');
      }
    }
  }
  // Aggressive alternating diagonal ironthorn barbs flanking shaft
  for (const [by, len] of [[38, 6], [58, 7], [84, 7], [108, 6], [148, 8]]) {
    for (const side of [-1, 1]) {
      drawBeam(g, [cx + side * 3, by, cz], [cx + side * (3 + len), by + 5, cz], 1.15, 0.4, P.steelEdge, 'forged_metal');
      drawBeam(g, [cx + side * 3, by + 1, cz - 1], [cx + side * (3 + len * 0.65), by - 2, cz - 2], 0.85, 0.4, P.ironDark, 'iron');
    }
  }

  // Heavy riveted forged-iron crossbar (y = 132..136, width ~58 vox)
  const barZ = cz + 5;
  boxSafe(g, cx - 5, 129, cz - 4, cx + 5, 138, barZ + 2, P.ironDark, 'iron');
  boxSafe(g, cx - 25, 132, cz - 2, cx + 25, 136, cz + 2, P.iron, 'iron');
  drawBeam(g, [cx - 21, 132, barZ], [cx + 21, 132, barZ], 1.25, 1.25, P.ironDark, 'iron');
  for (const side of [-1, 1]) {
    // Diagonal forged iron knee braces & brass rivets
    drawBeam(g, [cx + side * 3, 118, cz], [cx + side * 14, 132, cz], 1.1, 0.9, P.iron, 'iron');
    for (let rx = 8; rx <= 22; rx += 5) {
      setSafe(g, cx + side * rx, 134, cz + 3, P.brass, 'brass');
      setSafe(g, cx + side * rx, 134, cz - 3, P.brass, 'brass');
    }
    // Outward-angled forged halberd spike blades crowning crossbar tips
    drawBeam(g, [cx + side * 25, 134, cz], [cx + side * 30, 140, cz], 1.5, 0.45, P.steelEdge, 'forged_metal');
    drawBeam(g, [cx + side * 25, 134, cz], [cx + side * 29, 128, cz], 1.2, 0.4, P.ironDark, 'iron');
    // Small hanging frost-iron thorn pendants at crossbar shoulders
    drawBeam(g, [cx + side * 22, 132, cz], [cx + side * 22, 124, cz], 0.85, 0.45, P.steel, 'forged_metal');
  }

  // Ironthorn heater shield boss mounted on BOTH front (+Z) and rear (-Z) of crossbar junction
  for (const s of [1, -1]) {
    const zS = s > 0 ? barZ + 1 : cz - 4;
    for (let dy = 0; dy <= 19; dy += 1) {
      const w = dy < 8 ? Math.round(1 + dy * 0.98) : (dy > 17 ? 8 : 9);
      const y = 132 + dy;
      for (let dx = -w; dx <= w; dx += 1) {
        const isRim = Math.abs(dx) === w || dy === 0 || dy === 19;
        const isCross = Math.abs(dx) <= 1 || Math.abs(dy - 11) <= 1;
        const fn = isRim ? P.steelEdge : (isCross ? P.crimsonGlaze : P.slateDark);
        const mk = isRim ? 'forged_metal' : (isCross ? 'glaze' : 'iron');
        setSafe(g, cx + dx, y, zS, fn, mk);
        setSafe(g, cx + dx, y, zS + s, fn, mk);
      }
    }
    // Bridge back solidly into mast
    boxSafe(g, cx - 5, 136, s > 0 ? cz + 2 : zS + 1, cx + 5, 146, s > 0 ? zS : cz - 2, P.ironDark, 'iron');
    // Prominent spiked forged-steel central shield boss + brass rim bolts
    boxSafe(g, cx - 2, 141, zS + s * 2, cx + 2, 145, zS + s * 2, P.brass, 'brass');
    drawBeam(g, [cx, 143, zS + s * 2], [cx, 143, zS + s * 6], 1.1, 0.4, P.steelEdge, 'forged_metal');
    for (const [bx, by] of [[-7, 149], [7, 149], [-7, 139], [7, 139]]) {
      setSafe(g, cx + bx, by, zS + s * 2, P.brass, 'brass');
    }
  }

  // Tall forged-iron spearhead & thorn-crown apex finial (y = 152..177)
  drawBeam(g, [cx, 152, cz], [cx, 177, cz], 1.6, 0.4, P.steelEdge, 'forged_metal');
  for (let y = 158; y <= 169; y += 1) {
    const bw = Math.max(0, Math.round(Math.sin(((y - 158) / 11) * Math.PI) * 3.8));
    boxSafe(g, cx - bw, y, cz, cx + bw, y, cz, bw >= 3 ? P.steelEdge : P.steel, 'forged_metal');
  }
  // Thorn halo collar rings around base of spearhead
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawBeam(g, [cx + sx * 2, 154, cz + sz * 2], [cx + sx * 7, 161, cz + sz * 7], 0.9, 0.4, P.iron, 'forged_metal');
  }

  // Tattered charcoal-crimson legion pennant (yTop = 131 .. yBot = 46)
  // Bridges prevSway..sway cleanly along Z so shredded lower cloth tongues never detach!
  drawWavingHangingBanner(g, {
    cx,
    halfW: 16,
    yTop: 131,
    yBot: 46,
    cz: barZ + 1,
    thickness: 2,
    clampRingXs: [cx - 14, cx - 7, cx, cx + 7, cx + 14],
    clampFn: P.iron,
    clampMat: 'iron',
    swayFn: (u, v) => (Math.sin(v * Math.PI * 2.25 + u * 0.55) * 3.8 + v * 2.8) * (0.2 + 0.8 * v),
    cellFn: (u, v) => {
      const absU = Math.abs(u);
      // Sculpted wind-shredded ragged multi-tongue lower tail (4 asymmetric jagged tongues)
      if (v > 0.60) {
        const nt = (v - 0.60) / 0.40;
        const tongueWave = Math.sin(u * Math.PI * 2.5 + 0.35);
        const reach = 0.25 + 0.72 * Math.max(0, tongueWave * 0.65 + 0.35) + (u > 0.1 ? 0.08 : 0);
        // Side fray notches
        const sideBite = (absU > 0.86 && v > 0.68 && v < 0.79) ? 1 : 0;
        if (sideBite) return null;
        if (nt > reach) return null;
        // Trim deep split gaps between tongues cleanly
        if (nt > 0.48 && Math.abs(u + 0.38) < 0.12) return null;
        if (nt > 0.36 && Math.abs(u - 0.08) < 0.11) return null;
        if (nt > 0.55 && Math.abs(u - 0.55) < 0.10) return null;
      }

      // Battle-worn iron-and-crimson header & vertical borders
      if (v < 0.055) {
        return v < 0.025 ? { color: P.steel, mat: 'forged_metal' } : { color: P.warCrimson, mat: 'silk' };
      }
      if (absU > 0.85) {
        return absU > 0.93 ? { color: P.ironDark, mat: 'iron' } : { color: P.warCrimson, mat: 'silk' };
      }

      // High-contrast jagged Ironthorn emblem (isotropic 1:1 cross: height=85, halfW=16)
      const ex = u * 16;
      const ey = (v - 0.34) * 85;
      // Diagonal sweeping war chevron band
      const chevDist = Math.abs(v - (0.52 - absU * 0.11));
      if (chevDist < 0.036) {
        return { color: P.warCrimsonBright, mat: 'silk' };
      }
      if (chevDist < 0.052) {
        return { color: P.steelEdge, mat: 'forged_metal' };
      }

      // Central spiked ironthorn cross emblem
      const onVert = Math.abs(ex) <= 2.1 && Math.abs(ey) <= 13.5;
      const onHorz = Math.abs(ey) <= 2.1 && Math.abs(ex) <= 10.5;
      const onDiag = Math.abs(Math.abs(ex) - Math.abs(ey)) <= 1.5 && Math.hypot(ex, ey) <= 9.2;
      if (onVert || onHorz) return { color: P.warCrimsonBright, mat: 'silk' };
      if (onDiag) return { color: P.steelEdge, mat: 'forged_metal' };

      // Dark charcoal woven wool field with subtle crimson lower battle-stain fade
      const crimsonWash = v > 0.62 && (Math.abs(Math.round(ex * 2)) % 3 === 0);
      return crimsonWash
        ? { color: P.warCrimson, mat: 'silk' }
        : { color: P.warCharcoal, mat: 'fabric' };
    },
  });

  // Small dangling steel/brass hem studs attached directly to intact banner shoulder
  for (const sx of [-13, 13]) {
    const uStud = sx / 16;
    const vStud = (131 - 84) / (131 - 46);
    const hz = barZ + 1 + Math.round((Math.sin(vStud * Math.PI * 2.25 + uStud * 0.55) * 3.8 + vStud * 2.8) * (0.2 + 0.8 * vStud));
    boxSafe(g, cx + sx, 84, hz, cx + sx, 84, hz + 1, P.brass, 'brass');
  }

  return finishBanner(id, g, ctx, { polityId: 'marches_ironthorn' });
}

// ============================================================================
// 5. bnr_greyharbor_tide_signal_mast (~1.8m x 1.4m x 4.5m, vs = 0.025m)
//    Salt-weathered maritime oak signal mast on bolted timber chocks flying
//    twin navy-and-gold nautical signal pennants, brass fog-bell bracket &
//    glass storm-lantern.
// ============================================================================
export function buildGreyharborTideSignalMast(ctx = {}) {
  const id = 'bnr_greyharbor_tide_signal_mast';
  const vs = 0.025;
  const mats = [
    'stone', 'timber', 'endgrain', 'thatch', 'iron',
    'forged_metal', 'brass', 'silk', 'glass', 'emissive_rune', 'foliage',
  ];
  const g = makeBannerGrid(76, 184, 58, vs, mats);
  const P = makeBannerPalettes();
  const cx = 29;
  const cz = 28;

  // Sea-wet coral-limestone quay slab grounded solidly at y = 0..1
  drawOctSlab(g, cx, 0, 4, cz, 22, 22, 8, (x, y, z) => (y <= 2 ? P.coralWet(x, y, z) : P.coralStone(x, y, z)), 'stone');
  drawOctSlab(g, cx, 5, 7, cz, 19, 19, 7, P.coralStone, 'stone');
  // Tide-line sea moss patches clinging to base corners
  for (const [mx, mz, mr] of [
    [cx - 17, cz + 11, 3.4], [cx + 15, cz + 13, 3.0], [cx + 17, cz - 10, 3.1], [cx - 16, cz - 12, 2.7],
  ]) {
    drawCap(g, mx, 0, mz, mr, P.seaMoss, 'foliage');
    drawCap(g, mx, 1, mz, mr * 0.72, P.seaMoss, 'foliage');
    drawCap(g, mx, 2, mz, mr * 0.42, P.moss, 'foliage');
  }

  // Heavy bolted maritime oak timber chocks & diagonal knee-blocks gripping mast foot
  boxSafe(g, cx - 18, 8, cz - 10, cx + 18, 13, cz - 4, P.saltOakDark, 'timber');
  boxSafe(g, cx - 18, 8, cz + 4, cx + 18, 13, cz + 10, P.saltOakDark, 'timber');
  boxSafe(g, cx - 10, 8, cz - 18, cx - 4, 13, cz + 18, P.saltOakXY, 'timber');
  boxSafe(g, cx + 4, 8, cz - 18, cx + 10, 13, cz + 18, P.saltOakXY, 'timber');
  // Endgrain faces & iron bolting plates with brass hex nuts
  for (const [bx, bz] of [
    [cx - 16, cz - 7], [cx + 16, cz - 7], [cx - 16, cz + 7], [cx + 16, cz + 7],
    [cx - 7, cz - 16], [cx + 7, cz - 16], [cx - 7, cz + 16], [cx + 7, cz + 16],
  ]) {
    boxSafe(g, bx - 2, 14, bz - 2, bx + 2, 14, bz + 2, P.ironDark, 'iron');
    boxSafe(g, bx - 1, 15, bz - 1, bx + 1, 15, bz + 1, P.gildedBrass, 'brass');
  }
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawBeam(g, [cx + sx * 6, 30, cz + sz * 6], [cx + sx * 15, 11, cz + sz * 15], 2.2, 2.0, P.saltTeak, 'timber');
    boxSafe(g, cx + sx * 12 - 2, 13, cz + sz * 12 - 2, cx + sx * 12 + 2, 15, cz + sz * 12 + 2, P.iron, 'iron');
  }

  // Salt-weathered tapered maritime oak signal mast (y = 8..169)
  for (let y = 8; y <= 169; y += 1) {
    const r = y < 40 ? 5.3 : (y < 120 ? 4.4 : (y < 152 ? 3.5 : 2.6));
    const isHoop = y === 18 || y === 36 || y === 58 || y === 94 || y === 126 || y === 148 || y === 166;
    const ir = Math.ceil(r + (isHoop ? 1.2 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + (isHoop ? 0.85 : 0.15)) {
          const fn = isHoop ? P.iron : (dx + dz < 0 ? P.saltOakDark : P.saltOakXY);
          setSafe(g, cx + dx, y, cz + dz, fn, isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  // Belaying-pin collar rack at chest height (y = 54..62)
  drawOctSlab(g, cx, 55, 57, cz, 8, 8, 2, P.saltTeak, 'timber');
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const px = cx + Math.round(Math.cos(ang) * 7.5);
    const pz = cz + Math.round(Math.sin(ang) * 7.5);
    boxSafe(g, px, 52, pz, px, 61, pz, P.endgrain, 'endgrain');
  }
  // Coiled tarred hemp rope collar wraps around waist & base
  for (const [y0, y1, rb] of [[20, 26, 6.2], [58, 63, 5.4]]) {
    for (let y = y0; y <= y1; y += 1) {
      for (let a = 0; a < 32; a += 1) {
        const ang = (a / 32) * Math.PI * 2;
        setSafe(g, cx + Math.round(Math.cos(ang) * rb), y, cz + Math.round(Math.sin(ang) * rb), (y + a) % 2 === 0 ? P.rope : P.ropeTar, 'thatch');
      }
    }
  }

  // Timber crosstree yardarm projecting wide port (-X) for fog-bell & lantern, and starboard (+X) shroud tie
  const armY = 128;
  boxSafe(g, cx - 25, armY - 1, cz - 2, cx + 10, armY + 2, cz + 2, P.saltTeak, 'timber');
  boxSafe(g, cx - 26, armY - 1, cz - 2, cx - 25, armY + 2, cz + 2, P.endgrain, 'endgrain');
  boxSafe(g, cx + 10, armY - 1, cz - 2, cx + 11, armY + 2, cz + 2, P.endgrain, 'endgrain');
  // Diagonal iron stays bracing yardarm cleanly
  drawBeam(g, [cx - 3, 146, cz], [cx - 19, armY + 1, cz], 0.9, 0.7, P.ropeTar, 'thatch');
  drawBeam(g, [cx + 3, 146, cz], [cx + 10, armY + 1, cz], 0.9, 0.7, P.ropeTar, 'thatch');
  drawBeam(g, [cx - 3, 114, cz], [cx - 14, armY - 1, cz], 1.1, 0.85, P.iron, 'iron');

  // Brass fog-bell bracket & flared lathe-sculpted cast-brass ship's fog-bell on port yardarm
  const bellX = cx - 12;
  drawBeam(g, [bellX, armY - 1, cz], [bellX, armY - 6, cz], 1.0, 0.8, P.iron, 'iron');
  boxSafe(g, bellX - 2, armY - 7, cz - 2, bellX + 2, armY - 6, cz + 2, P.bronzeDark, 'brass');
  const bellProfile = [
    [armY - 8, 1.9], [armY - 9, 2.3], [armY - 10, 2.5], [armY - 11, 2.7],
    [armY - 12, 2.9], [armY - 13, 3.1], [armY - 14, 3.4], [armY - 15, 3.7],
    [armY - 16, 4.1], [armY - 17, 4.6], [armY - 18, 5.2],
  ];
  for (const [by, br] of bellProfile) {
    drawCap(g, bellX, by, cz, br, by === armY - 18 ? P.gildedBright : (by >= armY - 9 ? P.bronzeDark : P.gildedBrass), 'brass');
  }
  // Iron clapper bead + braided hemp pull-lanyard connected softly into mast belaying collar
  boxSafe(g, bellX - 1, armY - 21, cz - 1, bellX + 1, armY - 19, cz + 1, P.ironDark, 'iron');
  drawPolyline(g, [
    [bellX, armY - 21, cz, 0.65],
    [bellX + 3, armY - 34, cz + 1, 0.65],
    [bellX + 8, armY - 52, cz + 2, 0.65],
    [cx - 5, 60, cz + 2, 0.65],
  ], P.rope, 'thatch');

  // Glass maritime storm-lantern suspended outboard on port yardarm
  drawCageLantern(g, cx - 22, armY - 1, cz, {
    half: 4,
    bodyH: 8,
    chainLen: 5,
    capH: 3,
    ironFn: P.iron,
    frameMat: 'iron',
    trimFn: P.gildedBrass,
    trimMat: 'brass',
    glassFn: P.warmGlass,
    glowFn: P.warmGlow,
  });

  // Twin navy-and-gold nautical signal pennants streaming briskly starboard (+X)!
  // 1) Upper masthead elongated swallowtail burgee (y = 140..162, length = 43 vox)
  const topFlagX = cx + 3;
  drawWavingHorizontalFlag(g, {
    xHoist: topFlagX,
    dir: 1,
    length: 43,
    yTop: 162,
    yBot: 140,
    cz,
    thickness: 2,
    swayFn: (u, v) => (Math.sin(u * Math.PI * 2.2 - v * 0.45) * 4.2 + u * 2.0) * (0.15 + 0.85 * u),
    cellFn: (u, v) => {
      // Taper gracefully toward starboard fly tip + crisp swallowtail cut
      const vc = (v - 0.5) * 2; // -1..+1
      const halfSpan = lerp(1.0, 0.42, u);
      if (Math.abs(vc) > halfSpan) return null;
      if (u > 0.72 && Math.abs(vc) < ((u - 0.72) / 0.28) * 0.34) return null;

      // Bold maritime gold top/bottom border & center compass stripe
      if (Math.abs(vc) > halfSpan - 0.16 || u < 0.06) {
        return { color: P.goldBright, mat: 'silk' };
      }
      if (Math.abs(vc) < 0.16 && u < 0.72) {
        return { color: P.goldSilk, mat: 'silk' };
      }
      // Crisp diamond maritime star near hoist (isotropic: length=43, height=22)
      if (Math.abs((u - 0.24) * 43) + Math.abs((v - 0.5) * 22) < 4.4) {
        return { color: P.goldBright, mat: 'brass' };
      }
      return { color: vc < 0 ? P.navyBright : P.navySilk, mat: 'silk' };
    },
  });

  // 2) Lower nautical signal pennant/flag below yardarm (y = 92..120, length = 36 vox)
  drawWavingHorizontalFlag(g, {
    xHoist: cx + 4,
    dir: 1,
    length: 36,
    yTop: 120,
    yBot: 92,
    cz,
    thickness: 2,
    swayFn: (u, v) => (Math.sin(u * Math.PI * 2.0 + 0.7 - v * 0.4) * 3.6 + u * 1.8) * (0.15 + 0.85 * u),
    cellFn: (u, v) => {
      const vc = (v - 0.5) * 2;
      const halfSpan = lerp(1.0, 0.74, u);
      if (Math.abs(vc) > halfSpan) return null;
      if (u > 0.78 && Math.abs(vc) < ((u - 0.78) / 0.22) * 0.48) return null;

      if (Math.abs(vc) > halfSpan - 0.14 || u < 0.07) {
        return { color: P.goldSilk, mat: 'silk' };
      }
      // Crisp maritime golden saltire cross
      const diag1 = Math.abs(vc - (u - 0.38) * 1.75);
      const diag2 = Math.abs(vc + (u - 0.38) * 1.75);
      if ((diag1 < 0.17 || diag2 < 0.17) && u < 0.78) {
        return { color: P.goldBright, mat: 'silk' };
      }
      return { color: Math.abs(vc) < 0.5 ? P.navySilk : P.navyDeep, mat: 'silk' };
    },
  });
  // Taut starboard hemp halyard rope running from upper pennant down through lower hoist to belaying collar
  drawPolyline(g, [
    [cx + 4, 162, cz, 0.75],
    [cx + 5, 120, cz, 0.75],
    [cx + 5, 92, cz, 0.75],
    [cx + 6, 58, cz, 0.75],
  ], P.rope, 'thatch');
  // Brass hoist clamp rings connecting both pennants solidly to mast
  for (const ry of [161, 141, 119, 93]) {
    drawOctSlab(g, cx, ry - 1, ry + 1, cz, 5, 5, 1, P.gildedBrass, 'brass');
    boxSafe(g, cx + 2, ry - 1, cz - 1, cx + 5, ry + 1, cz + 1, P.gildedBright, 'brass');
  }

  // Brass maritime compass/anchor masthead finial crest (y = 166..179)
  drawOctSlab(g, cx, 166, 168, cz, 4, 4, 1, P.gildedBrass, 'brass');
  drawBeam(g, [cx, 168, cz], [cx, 179, cz], 1.15, 0.45, P.gildedBright, 'brass');
  drawBeam(g, [cx - 7, 173, cz], [cx + 7, 173, cz], 0.9, 0.75, P.gildedBrass, 'brass');
  drawBeam(g, [cx, 173, cz - 6], [cx, 173, cz + 6], 0.85, 0.7, P.gildedBrass, 'brass');
  setSafe(g, cx + 8, 173, cz, P.steelEdge, 'forged_metal');
  setSafe(g, cx - 8, 173, cz, P.gildedBright, 'brass');
  // Mini maritime brass anchor crossarms just beneath sphere
  drawBeam(g, [cx - 5, 169, cz], [cx + 5, 169, cz], 0.8, 0.8, P.iron, 'iron');
  drawCap(g, cx, 173, cz, 2.0, P.gildedBright, 'brass');

  return finishBanner(id, g, ctx, { polityId: 'kingdom_greyharbor_south' });
}

// ============================================================================
// 6. bnr_blacksail_corsair_jolly_totem (~1.7m x 1.5m x 4.1m, vs = 0.025m)
//    Crooked driftwood pirate territory claim mast lashed with tattered
//    black-sail cloth & white skull-stripe, crossed iron cutlass trophy &
//    swaying caged warning lantern.
// ============================================================================
export function buildBlacksailCorsairJollyTotem(ctx = {}) {
  const id = 'bnr_blacksail_corsair_jolly_totem';
  const vs = 0.025;
  const mats = [
    'stone', 'sand', 'timber', 'thatch', 'iron',
    'forged_metal', 'brass', 'fabric', 'silk', 'glass', 'emissive_rune',
  ];
  const g = makeBannerGrid(78, 168, 62, vs, mats);
  const P = makeBannerPalettes();
  const cx = 30;
  const cz = 26;

  // Rugged coastal sand, coral stone & shipwreck driftwood cairn grounded at y = 0..1
  drawOctSlab(g, cx, 0, 3, cz, 22, 20, 7, (x, y, z) => (y <= 1 ? P.sandWet(x, y, z) : P.sand(x, y, z)), 'sand');
  drawOctSlab(g, cx, 4, 8, cz, 16, 15, 5, P.coralWet, 'stone');
  for (const [rx, rz, rr, rh] of [
    [-16, 10, 5.0, 6], [15, 11, 5.2, 7], [-14, -10, 4.4, 5], [16, -9, 4.8, 6], [0, 14, 4.5, 5],
  ]) {
    for (let y = 0; y <= rh; y += 1) {
      drawCap(g, cx + rx, y, cz + rz, rr * (1 - y * 0.12), y < 2 ? P.coralWet : P.coralStone, 'stone');
    }
  }
  // Broken curved shipwreck hull ribs propped asymmetrically against mast foot
  drawBeam(g, [cx - 16, 2, cz + 6], [cx - 3, 28, cz + 3], 2.2, 1.5, P.driftwoodDark, 'timber', { bendX: -4 });
  drawBeam(g, [cx + 17, 2, cz - 4], [cx + 4, 24, cz - 2], 2.3, 1.6, P.driftwood, 'timber', { bendX: 3 });
  drawBeam(g, [cx + 8, 1, cz + 14], [cx + 2, 20, cz + 3], 2.0, 1.4, P.driftwoodLight, 'timber', { bendZ: 3 });
  // Coiled tarred corsair anchor rope heaped on cairn
  for (let y = 9; y <= 13; y += 1) {
    for (let a = 0; a < 28; a += 1) {
      const ang = (a / 28) * Math.PI * 2;
      setSafe(g, cx + Math.round(Math.cos(ang) * 9.5), y, cz + Math.round(Math.sin(ang) * 8.5), (y + a) % 2 === 0 ? P.rope : P.ropeTar, 'thatch');
    }
  }

  // Crooked driftwood pirate territory claim mast (leans organically as it climbs!)
  const mastCenterX = (y) => cx + Math.sin(y * 0.024) * 3.8 + (y / 160) * 4.0;
  const mastCenterZ = (y) => cz + Math.cos(y * 0.019) * 1.8 - 1.0;
  const mastPts = [];
  for (let y = 6; y <= 156; y += 8) {
    mastPts.push([mastCenterX(y), y, mastCenterZ(y), lerp(5.2, 2.5, (y - 6) / 150)]);
  }
  drawPolyline(g, mastPts, (x, y, z) => (x + z < cx + cz ? P.driftwoodDark(x, y, z) : P.driftwood(x, y, z)), 'timber');

  // Thick criss-cross hemp rope whip-lashings along crooked mast
  for (const ly of [28, 66, 98, 121, 134]) {
    const mx = Math.round(mastCenterX(ly));
    const mz = Math.round(mastCenterZ(ly));
    const r = Math.round(lerp(5.5, 3.6, ly / 150));
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let a = 0; a < 28; a += 1) {
        const ang = (a / 28) * Math.PI * 2;
        setSafe(g, mx + Math.round(Math.cos(ang) * r), ly + dy, mz + Math.round(Math.sin(ang) * r), (a + dy) % 2 === 0 ? P.rope : P.ropeTar, 'thatch');
      }
    }
  }

  // Crooked lashed driftwood yardarm spar (y ~ 118..126) for black-sail cloth
  const ySpar = 122;
  const mxSpar = Math.round(mastCenterX(ySpar));
  const mzSpar = Math.round(mastCenterZ(ySpar));
  const sailZ = mzSpar + 5;
  boxSafe(g, mxSpar - 3, ySpar - 3, mzSpar - 3, mxSpar + 3, ySpar + 3, sailZ + 1, P.ropeTar, 'thatch');
  drawBeam(g, [mxSpar - 21, ySpar - 2, sailZ], [mxSpar + 21, ySpar + 2, sailZ], 1.7, 1.4, P.driftwoodLight, 'timber');
  // Rope lashings at spar ends
  for (const sx of [-18, 18]) {
    boxSafe(g, mxSpar + sx - 1, ySpar - 2, sailZ - 2, mxSpar + sx + 1, ySpar + 3, sailZ + 2, P.rope, 'thatch');
  }

  // Tattered black-sail cloth & bold white skull-stripe hanging from crooked spar!
  // Bridged prevSway..sway across Z so tattered strips & skull never detach!
  drawWavingHangingBanner(g, {
    cx: mxSpar,
    halfW: 16,
    yTop: ySpar - 1,
    yBot: 46,
    cz: sailZ + 1,
    thickness: 2,
    clampRingXs: [mxSpar - 14, mxSpar - 7, mxSpar, mxSpar + 7, mxSpar + 14],
    clampFn: P.rope,
    clampMat: 'thatch',
    swayFn: (u, v) => (Math.sin(v * Math.PI * 2.0 + u * 0.65) * 4.0 + v * 2.5) * (0.18 + 0.82 * v),
    cellFn: (u, v) => {
      const absU = Math.abs(u);
      // Ragged shredded pirate sail tails + wind-chewed edge notches
      if (v > 0.62) {
        const nt = (v - 0.62) / 0.38;
        const ripWave = Math.sin(u * Math.PI * 3.1 + 0.6) * 0.55 + 0.45;
        if (nt > 0.25 + ripWave * 0.72) return null;
        if (nt > 0.44 && Math.abs(u + 0.45) < 0.11) return null;
        if (nt > 0.34 && Math.abs(u - 0.22) < 0.11) return null;
      }
      if (absU > 0.88 && v > 0.28 && v < 0.38) return null;
      if (absU > 0.86 && v > 0.50 && v < 0.56) return null;

      // Crisp horizontal bone-white corsair skull-stripe across upper & lower bands
      if ((v >= 0.07 && v <= 0.13) || (v >= 0.61 && v <= 0.65)) {
        return { color: P.skullIvory, mat: 'silk' };
      }
      // Subtle patched crimson corsair stitch rag along shoulder edge
      if (u < -0.64 && v > 0.15 && v < 0.29) {
        return { color: P.corsairRed, mat: 'fabric' };
      }

      // Iconic round isotropic Jolly Roger Skull & Crossbones (height=75, halfW=16)
      const ex = u * 16;
      const ey = (v - 0.36) * 75;
      // Wide round cranium dome & solid jaw engineered to survive LOD1 2x2x2 pooling cleanly!
      const inCranium = Math.hypot(ex, ey + 2.8) <= 7.2;
      const inJaw = ey >= 2.2 && ey <= 6.2 && Math.abs(ex) <= 4.0;
      const inEyeL = Math.hypot(ex + 3.1, ey + 1.8) <= 1.95;
      const inEyeR = Math.hypot(ex - 3.1, ey + 1.8) <= 1.95;
      const inNose = Math.abs(ex) <= 0.9 && ey >= 0.7 && ey <= 2.3;
      const inToothGap = ey >= 4.4 && ey <= 6.2 && (Math.abs(Math.round(ex)) === 1 || Math.abs(Math.round(ex)) === 3);
      if ((inCranium || inJaw) && !inEyeL && !inEyeR && !inNose && !inToothGap) {
        return { color: P.skullIvory, mat: 'silk' };
      }
      // Bold crossed bones framing skull underneath (clear isotropic X)
      const bone1 = Math.abs((ey - 10.6) - ex * 0.45) <= 1.45 && Math.abs(ex) <= 11.2;
      const bone2 = Math.abs((ey - 10.6) + ex * 0.45) <= 1.45 && Math.abs(ex) <= 11.2;
      if (bone1 || bone2) {
        return { color: P.skullIvory, mat: 'silk' };
      }

      // Stitched weathered canvas patch on lower corner
      if (u > 0.35 && v > 0.45 && v < 0.58) {
        return { color: P.blackSailPatch, mat: 'fabric' };
      }
      return { color: P.blackSail, mat: 'fabric' };
    },
  });

  // Prominent crossed iron cutlass trophy mounted above yardarm (y ~ 126..152)
  const trophyY = 139;
  const tx = Math.round(mastCenterX(trophyY));
  const tz = Math.round(mastCenterZ(trophyY)) + 4;
  // Solid backing wood boss binding both cutlasses strictly onto crooked mast
  boxSafe(g, tx - 4, trophyY - 5, mzSpar - 2, tx + 4, trophyY + 5, tz + 1, P.driftwoodDark, 'timber');
  for (const dir of [-1, 1]) {
    // Sweeping curved forged-steel cutlass blade arching outward & upward
    drawBeam(g, [tx - dir * 13, trophyY - 12, tz + 1], [tx + dir * 15, trophyY + 13, tz + 1], 1.4, 0.75, P.steelEdge, 'forged_metal', { bendY: 3.5, bendX: -dir * 1.5 });
    // Dark iron spine backing cutlass blade
    drawBeam(g, [tx - dir * 12, trophyY - 11, tz], [tx + dir * 14, trophyY + 12, tz], 1.2, 0.7, P.iron, 'iron', { bendY: 3.2, bendX: -dir * 1.5 });
    // Brass basket guard hilt & wrapped grip at lower crossed handle
    drawOctSlab(g, tx - dir * 11, trophyY - 12, trophyY - 9, tz + 1, 2, 2, 1, P.gildedBright, 'brass');
    drawBeam(g, [tx - dir * 12, trophyY - 12, tz + 1], [tx - dir * 16, trophyY - 16, tz + 1], 1.15, 0.9, P.driftwoodDark, 'timber');
    setSafe(g, tx - dir * 17, trophyY - 17, tz + 1, P.gildedBrass, 'brass');
  }
  // Heavy criss-cross hemp rope lashing locking cutlasses tightly to the mast
  drawBeam(g, [tx - 4, trophyY - 4, tz + 2], [tx + 4, trophyY + 4, tz + 2], 0.95, 0.95, P.rope, 'thatch');
  drawBeam(g, [tx + 4, trophyY - 4, tz + 2], [tx - 4, trophyY + 4, tz + 2], 0.95, 0.95, P.rope, 'thatch');

  // Crooked lashed driftwood gibbet arm jutting starboard (+X) for swaying caged warning lantern
  const armBaseY = 104;
  const armMX = Math.round(mastCenterX(armBaseY));
  const armMZ = Math.round(mastCenterZ(armBaseY));
  const tipX = armMX + 31;
  const tipY = armBaseY + 6;
  drawBeam(g, [armMX, armBaseY, armMZ], [tipX, tipY, armMZ], 2.0, 1.2, P.driftwood, 'timber', { bendY: 2 });
  drawBeam(g, [armMX + 2, armBaseY - 14, armMZ], [armMX + 16, armBaseY + 3, armMZ], 1.2, 0.9, P.driftwoodDark, 'timber');
  // Rope whip-knot securing gibbet arm to mast
  boxSafe(g, armMX - 4, armBaseY - 3, armMZ - 4, armMX + 5, armBaseY + 4, armMZ + 4, P.ropeTar, 'thatch');
  // Swaying caged pirate warning lantern hanging off an iron hook at outer tip
  drawCageLantern(g, tipX - 2, tipY - 1, armMZ, {
    half: 4,
    bodyH: 8,
    chainLen: 7,
    capH: 3,
    ironFn: P.rustIron,
    frameMat: 'iron',
    trimFn: P.ironDark,
    trimMat: 'forged_metal',
    glassFn: P.emberGlass,
    glowFn: P.emberGlow,
  });

  // Spiked iron crow-pike masthead finial & fluttering torn crimson corsair streamer
  const topX = Math.round(mastCenterX(156));
  const topZ = Math.round(mastCenterZ(156));
  drawBeam(g, [topX, 152, topZ], [topX, 165, topZ], 1.35, 0.45, P.steelEdge, 'forged_metal');
  drawOctSlab(g, topX, 154, 156, topZ, 3, 3, 1, P.ironDark, 'iron');
  drawWavingHorizontalFlag(g, {
    xHoist: topX + 1,
    dir: 1,
    length: 19,
    yTop: 162,
    yBot: 155,
    cz: topZ,
    thickness: 2,
    swayFn: (u) => Math.sin(u * Math.PI * 1.8) * 2.5 * u,
    cellFn: (u, v) => {
      const vc = (v - 0.5) * 2;
      if (Math.abs(vc) > lerp(1.0, 0.25, u)) return null;
      return { color: v < 0.25 || v > 0.75 ? P.skullIvory : P.corsairRed, mat: 'fabric' };
    },
  });

  return finishBanner(id, g, ctx, { polityId: 'blacksail_corsair_syndicate' });
}

export const BANNERS_B_BUILDERS = Object.freeze({
  bnr_ironthorn_blackiron_war_standard: buildIronthornBlackironWarStandard,
  bnr_greyharbor_tide_signal_mast: buildGreyharborTideSignalMast,
  bnr_blacksail_corsair_jolly_totem: buildBlacksailCorsairJollyTotem,
});
