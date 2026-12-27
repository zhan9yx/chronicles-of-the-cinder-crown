/**
 * @file src/content/packs/props_civic/regional_signage_and_roadside/waymarkersB.js
 * Last 3 Polity Corridor & Roadside Waymarker builders for `pack_regional_signage_and_roadside`:
 *   4. rds_ironthorn_spiked_border_tollgate (marches_ironthorn)
 *   5. rds_greyharbor_anchor_tide_bell_post (kingdom_greyharbor_south)
 *   6. rds_steppe_painted_totem_waypost     (neutral_steppe_nomad_khanate)
 *
 * Zero Three.js imports, zero matte_voxel fallbacks, zero static water,
 * strictly 6-connected and grounded at y === 0 (rawPruned === 0).
 */

import {
  boxSafe,
  drawBeam,
  drawCageLantern,
  drawCap,
  drawOctSlab,
  drawPolyline,
  finishWaymarker,
  lerp,
  makeWaymarkerGrid,
  makeWaymarkerPalettes,
  setSafe,
} from './waymarkersA.js';

// ============================================================================
// 4. rds_ironthorn_spiked_border_tollgate (~3.8m x 1.6m x 2.9m, vs = 0.025m)
//    Fortified northern frontier timber-and-iron border checkpoint counterweight
//    barrier with spiked main post, ironthorn shield emblem & cold-blue lantern.
// ============================================================================
export function buildIronthornSpikedBorderTollgate(ctx = {}) {
  const id = 'rds_ironthorn_spiked_border_tollgate';
  const vs = 0.025;
  const mats = ['stone', 'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal', 'brass', 'glass', 'emissive_rune', 'snow'];
  const g = makeWaymarkerGrid(162, 126, 70, vs, mats);
  const P = makeWaymarkerPalettes();
  const cz = 35;
  const postX = 38;
  const forkX = 138;

  // Heavy frost-granite fortified plinth under main spiked checkpoint post
  drawOctSlab(g, postX, 0, 5, cz, 22, 22, 7, (x, y, z) => y <= 1 ? P.basaltDark(x, y, z) : (y === 5 ? P.graniteXZ(x, y, z) : P.graniteXY(x, y, z)), 'stone');
  drawOctSlab(g, postX, 6, 13, cz, 16, 16, 5, P.graniteZY, 'ashlar');
  drawOctSlab(g, postX, 14, 15, cz, 13, 13, 4, P.ironDark, 'iron');
  // Light drifted snow resting on plinth ledges
  for (let dx = -19; dx <= 19; dx += 1) {
    for (let dz = -19; dz <= 19; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 29 && Math.hypot(dx, dz) >= 15.2) {
        if ((dx + dz) % 3 !== 0) setSafe(g, postX + dx, 6, cz + dz, P.snow, 'snow');
      }
    }
  }

  // Main fortified smoked-larch square checkpoint post (y = 16..94)
  boxSafe(g, postX - 9, 16, cz - 9, postX + 9, 94, cz + 9, (x, y, z) => (Math.abs(x - postX) >= 8 ? P.larchDark(x, y, z) : P.larchMid(x, y, z)), 'timber');
  // Corner iron reinforcement angle straps & horizontal riveted bands
  for (const sx of [-9, 9]) {
    for (const sz of [-9, 9]) {
      boxSafe(g, postX + sx, 16, cz + sz, postX + sx, 94, cz + sz, P.iron, 'iron');
    }
  }
  for (const ry of [24, 40, 62, 80, 92]) {
    boxSafe(g, postX - 10, ry, cz - 10, postX + 10, ry + 2, cz + 10, P.ironDark, 'iron');
    for (const [rx, rz] of [[10, -5], [10, 5], [-10, -5], [-10, 5], [-5, 10], [5, 10], [-5, -10], [5, -10]]) {
      setSafe(g, postX + rx, ry + 1, cz + rz, P.brass, 'brass');
    }
  }

  // Defensive spiked iron collar crown + tall forged center pike (y = 95..116)
  boxSafe(g, postX - 12, 95, cz - 12, postX + 12, 97, cz + 12, P.ironDark, 'iron');
  boxSafe(g, postX - 9, 98, cz - 9, postX + 9, 100, cz + 9, P.endgrain, 'endgrain');
  boxSafe(g, postX - 8, 101, cz - 8, postX + 8, 101, cz + 8, P.snow, 'snow');
  // Corner & side radiating ironthorn spikes
  for (const [sx, sz] of [[11, 11], [-11, 11], [11, -11], [-11, -11], [12, 0], [-12, 0], [0, 12], [0, -12]]) {
    drawBeam(g, [postX + sx * 0.72, 96, cz + sz * 0.72], [postX + sx * 1.45, 105, cz + sz * 1.45], 1.1, 0.45, P.steelEdge, 'forged_metal');
  }
  // Tall forged halberd/pike finial at center
  boxSafe(g, postX - 2, 100, cz - 2, postX + 2, 105, cz + 2, P.iron, 'iron');
  for (let y = 106; y <= 116; y += 1) {
    const r = y < 110 ? 1.8 : (y < 114 ? 1.1 : 0.45);
    drawCap(g, postX, y, cz, r, y >= 112 ? P.steelEdge : P.iron, 'forged_metal');
  }

  // Front (+Z) & Rear (-Z) Ironthorn heraldic border shield emblems
  for (const s of [1, -1]) {
    const zS = cz + s * 10;
    for (let dy = 0; dy <= 20; dy += 1) {
      const w = dy < 8 ? Math.round(1 + dy * 1.0) : 9;
      const y = 60 + dy;
      for (let dx = -w; dx <= w; dx += 1) {
        const isRim = Math.abs(dx) === w || dy === 0 || dy === 20;
        const isCross = Math.abs(dx) <= 1 || Math.abs(dy - 11) <= 1;
        const isThorn = (Math.abs(dx) === 3 || Math.abs(dx) === 5) && Math.abs(dy - 11) === 2;
        const fn = isRim ? P.steelEdge : (isCross || isThorn ? P.ironDark : P.graniteXY);
        const mk = isRim || isCross || isThorn ? 'forged_metal' : 'iron';
        setSafe(g, postX + dx, y, zS, fn, mk);
        setSafe(g, postX + dx, y, zS + s, fn, mk);
      }
    }
    // Raised central spiked brass boss
    boxSafe(g, postX - 2, 69, zS + s * 2, postX + 2, 73, zS + s * 2, P.brass, 'brass');
    setSafe(g, postX, 71, zS + s * 3, P.steelEdge, 'forged_metal');
  }

  // Cold-blue wrought-iron frontier lantern projecting LEFT (-X) from tower crown
  boxSafe(g, postX - 11, 80, cz - 2, postX - 8, 86, cz + 2, P.ironDark, 'iron');
  drawBeam(g, [postX - 9, 85, cz], [postX - 26, 85, cz], 1.15, 0.9, P.iron, 'iron');
  drawBeam(g, [postX - 9, 71, cz], [postX - 19, 85, cz], 0.9, 0.75, P.iron, 'iron');
  drawBeam(g, [postX - 26, 85, cz], [postX - 30, 88, cz], 0.7, 0.45, P.steelEdge, 'forged_metal');
  drawCageLantern(g, postX - 24, 84, cz, {
    half: 4,
    bodyH: 8,
    chainLen: 4,
    capH: 3,
    ironFn: P.iron,
    trimFn: P.steel,
    trimMat: 'forged_metal',
    glassFn: P.coldGlass,
    glowFn: P.coldGlow,
  });

  // Heavy iron pivot yoke mounted on +Z side of checkpoint post for barrier boom
  const boomZ = cz + 13;
  const boomY = 48;
  boxSafe(g, postX - 6, 42, cz + 9, postX + 6, 54, cz + 11, P.ironDark, 'iron');
  boxSafe(g, postX - 4, 44, cz + 11, postX + 4, 52, boomZ - 2, P.iron, 'iron');
  // Thick iron axle pin jutting across boom
  boxSafe(g, postX - 2, boomY - 1, cz + 9, postX + 2, boomY + 1, boomZ + 5, P.brass, 'brass');

  // Receiving stone-footed U-fork catch post at right end (x = forkX = 138)
  drawOctSlab(g, forkX, 0, 4, boomZ, 12, 12, 4, (x, y, z) => y <= 1 ? P.basaltDark(x, y, z) : P.graniteXY(x, y, z), 'stone');
  drawOctSlab(g, forkX, 5, 9, boomZ, 9, 9, 3, P.graniteZY, 'ashlar');
  boxSafe(g, forkX - 5, 10, boomZ - 5, forkX + 5, 44, boomZ + 5, P.larchDark, 'timber');
  boxSafe(g, forkX - 6, 28, boomZ - 6, forkX + 6, 30, boomZ + 6, P.iron, 'iron');
  boxSafe(g, forkX - 6, 42, boomZ - 6, forkX + 6, 45, boomZ + 6, P.ironDark, 'iron');
  // U-fork cradle cheeks gripping the barrier boom from front & rear
  boxSafe(g, forkX - 4, 45, boomZ - 6, forkX + 4, 56, boomZ - 3, P.iron, 'iron');
  boxSafe(g, forkX - 4, 45, boomZ + 3, forkX + 4, 56, boomZ + 6, P.iron, 'iron');
  // Defensive iron spikes crowning both catch-fork cheeks
  drawBeam(g, [forkX, 56, boomZ - 5], [forkX, 62, boomZ - 5], 1.1, 0.4, P.steelEdge, 'forged_metal');
  drawBeam(g, [forkX, 56, boomZ + 5], [forkX, 62, boomZ + 5], 1.1, 0.4, P.steelEdge, 'forged_metal');
  boxSafe(g, forkX - 3, 57, boomZ - 6, forkX + 3, 57, boomZ - 4, P.snow, 'snow');

  // Diagonal-striped border barrier boom beam spanning x = 10..150 (grounded both ends!)
  for (let x = 10; x <= 150; x += 1) {
    const t = Math.max(0, (x - postX) / (150 - postX));
    const hh = x < postX ? 4 : Math.max(2, Math.round(lerp(3.5, 2.2, t)));
    const isBand = (x === 16 || x === 34 || x === 42 || x === 72 || x === 104 || x === 134 || x === 148);
    const stripe = Math.floor((x + 4) / 11) % 2 === 0;
    for (let dy = -hh; dy <= hh; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const fn = isBand ? P.ironDark : (stripe ? P.boomCream : P.boomRed);
        const mk = isBand ? 'iron' : 'timber';
        setSafe(g, x, boomY + dy, boomZ + dz, fn, mk);
      }
    }
    // Snow dusting & short iron deterrent spikes along top edge of roadway boom
    if (x >= 52 && x <= 126) {
      if (x % 14 === 0) {
        drawBeam(g, [x, boomY + hh, boomZ], [x, boomY + hh + 5, boomZ], 0.9, 0.4, P.steelEdge, 'forged_metal');
      } else if (x % 3 !== 0 && !isBand) {
        setSafe(g, x, boomY + hh + 1, boomZ, P.snow, 'snow');
      }
    }
  }
  // Endgrain plug & iron cap at boom right tip
  boxSafe(g, 150, boomY - 2, boomZ - 2, 151, boomY + 2, boomZ + 2, P.endgrain, 'endgrain');
  setSafe(g, 152, boomY, boomZ, P.steelEdge, 'forged_metal');

  // Heavy suspended stone-filled timber counterweight ballast box beneath left tail (x = 12..26)
  // Two stout 6-connected iron straps straight down from boom beam
  for (const sx of [14, 24]) {
    boxSafe(g, sx, 36, boomZ - 2, sx + 1, boomY - 4, boomZ - 1, P.iron, 'iron');
    boxSafe(g, sx, 36, boomZ + 1, sx + 1, boomY - 4, boomZ + 2, P.iron, 'iron');
  }
  boxSafe(g, 11, 24, boomZ - 6, 27, 36, boomZ + 6, P.larchMid, 'timber');
  // Open-top granite ballast stones heaped slightly inside the box
  boxSafe(g, 13, 27, boomZ - 4, 25, 38, boomZ + 4, P.graniteXZ, 'stone');
  boxSafe(g, 14, 39, boomZ - 3, 24, 39, boomZ + 3, P.snow, 'snow');
  // Iron corner binding bands on ballast crate
  boxSafe(g, 11, 24, boomZ - 6, 27, 25, boomZ + 6, P.ironDark, 'iron');
  boxSafe(g, 11, 35, boomZ - 6, 27, 36, boomZ + 6, P.ironDark, 'iron');
  for (const cx2 of [11, 27]) {
    for (const cz2 of [boomZ - 6, boomZ + 6]) {
      boxSafe(g, cx2, 24, cz2, cx2, 36, cz2, P.ironDark, 'iron');
    }
  }

  return finishWaymarker(id, g, ctx, { polityId: 'marches_ironthorn' });
}

// ============================================================================
// 5. rds_greyharbor_anchor_tide_bell_post (~1.8m x 1.6m x 3.5m, vs = 0.025m)
//    Salt-weathered maritime oak channel marker topped with a verdigris-bronze
//    fog bell, wrought-iron anchor trophy & glass oil beacon.
// ============================================================================
export function buildGreyharborAnchorTideBellPost(ctx = {}) {
  const id = 'rds_greyharbor_anchor_tide_bell_post';
  const vs = 0.025;
  const mats = ['stone', 'timber', 'endgrain', 'thatch', 'brass', 'iron', 'forged_metal', 'glass', 'emissive_rune', 'foliage'];
  const g = makeWaymarkerGrid(86, 148, 70, vs, mats);
  const P = makeWaymarkerPalettes();
  const cx = 32;
  const cz = 35;

  // Sea-wet coral-limestone quay footing grounded at y = 0..1 with iron mooring bolts
  drawOctSlab(g, cx, 0, 5, cz, 22, 22, 8, (x, y, z) => y <= 2 ? P.coralWet(x, y, z) : P.coralStone(x, y, z), 'stone');
  drawOctSlab(g, cx, 6, 11, cz, 17, 17, 6, P.coralStone, 'stone');
  // Four thick corner iron bollard bolts around plinth
  for (const [sx, sz] of [[15, 11], [-15, 11], [15, -11], [-15, -11]]) {
    drawCap(g, cx + sx, 6, cz + sz, 2.1, P.ironDark, 'iron');
    drawCap(g, cx + sx, 7, cz + sz, 2.1, P.iron, 'iron');
    drawCap(g, cx + sx, 8, cz + sz, 1.3, P.brass, 'brass');
  }
  // Tide-line sea moss & barnacle patches clinging to footing skirt
  for (const [mx, mz, mr] of [
    [cx - 17, cz + 12, 3.6], [cx + 15, cz + 14, 3.1], [cx + 18, cz - 8, 3.2], [cx - 16, cz - 12, 2.8],
  ]) {
    drawCap(g, mx, 0, mz, mr, P.seaMoss, 'foliage');
    drawCap(g, mx, 1, mz, mr * 0.72, P.seaMoss, 'foliage');
    drawCap(g, mx, 2, mz, mr * 0.45, P.moss, 'foliage');
  }

  // Heavy salt-weathered maritime oak piling (y = 12..106)
  for (let y = 12; y <= 106; y += 1) {
    const r = y < 40 ? 7.6 : (y < 85 ? 6.8 : 6.1);
    const isBand = y === 15 || y === 42 || y === 82 || y === 104;
    const ir = Math.ceil(r + (isBand ? 1.2 : 0.4));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + (isBand ? 0.9 : 0.15)) {
          const fn = isBand ? P.iron : (dx + dz < 0 ? P.saltOakDark : P.saltOakXY);
          setSafe(g, cx + dx, y, cz + dz, fn, isBand ? 'iron' : 'timber');
        }
      }
    }
  }
  // Four short timber diagonal knee-struts bracing the foot into the stone plinth
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawBeam(g, [cx + sx * 6, 28, cz + sz * 6], [cx + sx * 13, 10, cz + sz * 13], 2.2, 1.8, P.saltTeak, 'timber');
  }

  // Coiled tarred hemp mooring rope wrapped tightly at waist & base collar
  for (const [y0, y1, rBase] of [[18, 25, 8.7], [68, 74, 7.8]]) {
    for (let y = y0; y <= y1; y += 1) {
      for (let a = 0; a < 40; a += 1) {
        const ang = (a / 40) * Math.PI * 2;
        const rx = cx + Math.round(Math.cos(ang) * rBase);
        const rz = cz + Math.round(Math.sin(ang) * rBase);
        const fn = (y + a) % 2 === 0 ? P.rope : P.ropeTar;
        setSafe(g, rx, y, rz, fn, 'thatch');
        setSafe(g, cx + Math.round(Math.cos(ang) * (rBase - 1)), y, cz + Math.round(Math.sin(ang) * (rBase - 1)), fn, 'thatch');
      }
    }
  }

  // Sculpted wrought-iron ship anchor trophy mounted boldly on front (+Z) face
  const az = cz + 11;
  // Iron mounting saddle struts back to oak piling
  boxSafe(g, cx - 2, 56, cz + 6, cx + 2, 60, az, P.ironDark, 'iron');
  boxSafe(g, cx - 2, 34, cz + 6, cx + 2, 38, az, P.ironDark, 'iron');
  // Central iron shank
  boxSafe(g, cx - 1, 30, az - 1, cx + 1, 66, az + 1, P.iron, 'iron');
  // Heavy iron/teak anchor stock crossbar at y = 60
  boxSafe(g, cx - 12, 58, az - 1, cx + 12, 61, az + 1, P.saltTeak, 'timber');
  boxSafe(g, cx - 13, 58, az - 1, cx - 11, 61, az + 1, P.brass, 'brass');
  boxSafe(g, cx + 11, 58, az - 1, cx + 13, 61, az + 1, P.brass, 'brass');
  // Top shackle ring (solid 6-connected annulus) + hemp lashing
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= 2.1 && d <= 3.7) {
        setSafe(g, cx + dx, 68 + dy, az, P.steel, 'forged_metal');
      }
    }
  }
  boxSafe(g, cx - 2, 64, cz + 7, cx + 2, 66, az + 1, P.rope, 'thatch');
  // Curved anchor crown + sweeping twin arms & triangular fluke palms
  drawPolyline(g, [
    [cx - 12, 42, az, 1.3],
    [cx - 9, 34, az, 1.4],
    [cx, 30, az, 1.8],
    [cx + 9, 34, az, 1.4],
    [cx + 12, 42, az, 1.3],
  ], P.iron, 'iron');
  for (const side of [-1, 1]) {
    drawBeam(g, [cx + side * 12, 42, az], [cx + side * 14, 47, az], 1.5, 0.55, P.steelEdge, 'forged_metal');
    drawBeam(g, [cx + side * 12, 42, az], [cx + side * 10, 46, az], 1.2, 0.55, P.steel, 'forged_metal');
  }

  // Timber & iron gallows jib arm projecting RIGHT (+X) supporting the verdigris-bronze fog bell
  const armY = 96;
  const bellX = cx + 31;
  boxSafe(g, cx + 5, armY - 3, cz - 3, cx + 39, armY + 3, cz + 3, P.saltTeak, 'timber');
  boxSafe(g, cx + 39, armY - 3, cz - 3, cx + 41, armY + 3, cz + 3, P.endgrain, 'endgrain');
  boxSafe(g, cx + 34, armY - 4, cz - 4, cx + 37, armY + 4, cz + 4, P.ironDark, 'iron');
  // Heavy angled knee brace + top iron tension stay rod
  drawBeam(g, [cx + 5, 72, cz], [cx + 22, armY - 2, cz], 2.2, 1.9, P.saltTeak, 'timber');
  drawBeam(g, [cx + 4, 105, cz], [cx + 35, armY + 3, cz], 0.9, 0.85, P.iron, 'iron');

  // Heavy hanging iron yoke & chain down to flared verdigris-bronze fog bell
  for (let y = armY - 3; y >= armY - 12; y -= 1) {
    setSafe(g, bellX, y, cz, P.ironDark, 'iron');
    if (y % 2 === 0) setSafe(g, bellX, y, cz + 1, P.iron, 'iron');
  }
  const bellTop = armY - 13;
  // Bell crown yoke + flared hollow bell skirt (h = 18 voxels!)
  drawOctSlab(g, bellX, bellTop - 2, bellTop, cz, 4, 4, 1, P.ironDark, 'iron');
  for (let dy = 0; dy <= 18; dy += 1) {
    const t = dy / 18;
    const rOut = 4.2 + Math.pow(t, 1.6) * 6.8;
    const rIn = dy <= 3 ? 0 : Math.max(0, rOut - 2.1);
    const y = bellTop - 2 - dy;
    const isLip = dy >= 16;
    const isBand = dy === 5 || dy === 11;
    const ir = Math.ceil(rOut + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut + 0.15 && d >= rIn) {
          const fn = isLip ? P.verdigrisLight : (isBand ? P.bronze : P.verdigris);
          setSafe(g, bellX + dx, y, cz + dz, fn, 'brass');
        }
      }
    }
  }
  // 6-connected bronze clapper rod dropping straight down from bell inner crown
  for (let dy = 2; dy <= 21; dy += 1) {
    setSafe(g, bellX, bellTop - 2 - dy, cz, P.bronzeDark, 'brass');
  }
  boxSafe(g, bellX - 2, bellTop - 24, cz - 2, bellX + 2, bellTop - 21, cz + 2, P.gildedBrass, 'brass');

  // Maritime octagonal gallery deck & glass oil beacon atop piling (y = 107..143)
  drawOctSlab(g, cx, 107, 109, cz, 12, 12, 4, P.saltTeak, 'timber');
  drawOctSlab(g, cx, 110, 111, cz, 11, 11, 3, P.ironDark, 'iron');
  // Small corner railing posts around beacon platform
  for (const [sx, sz] of [[9, 4], [-9, 4], [9, -4], [-9, -4], [4, 9], [-4, 9], [4, -9], [-4, -9]]) {
    boxSafe(g, cx + sx, 111, cz + sz, cx + sx, 116, cz + sz, P.iron, 'iron');
  }
  // Hollow octagonal brass handrail ring connecting corner gallery posts
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m <= 15 && Math.max(Math.abs(dx), Math.abs(dz)) <= 9 && (m >= 14 || Math.max(Math.abs(dx), Math.abs(dz)) === 9)) {
        setSafe(g, cx + dx, 116, cz + dz, P.gildedBrass, 'brass');
      }
    }
  }
  // Re-open glass beacon interior cavity safely using explicit hollow check (overwrite? No, build beacon core directly above y = 111)
  for (let y = 112; y <= 125; y += 1) {
    // 4 brass vertical mullions framing warm glass oil beacon
    for (const [mx, mz] of [[6, 6], [-6, 6], [6, -6], [-6, -6]]) {
      boxSafe(g, cx + mx, y, cz + mz, cx + mx, y, cz + mz, P.gildedBrass, 'brass');
    }
    // Hollow glass chamber
    for (let dx = -5; dx <= 5; dx += 1) {
      setSafe(g, cx + dx, y, cz - 6, P.warmGlass, 'glass');
      setSafe(g, cx + dx, y, cz + 6, P.warmGlass, 'glass');
    }
    for (let dz = -5; dz <= 5; dz += 1) {
      setSafe(g, cx - 6, y, cz + dz, P.warmGlass, 'glass');
      setSafe(g, cx + 6, y, cz + dz, P.warmGlass, 'glass');
    }
    // Inner glowing oil flame seated cleanly on pedestal base
    const rCore = y <= 114 ? 2.5 : (y <= 121 ? 3.2 : 1.8);
    if (y <= 123) {
      drawCap(g, cx, y, cz, rCore, P.warmGlow, 'emissive_rune');
    }
  }
  // Stepped verdigris-and-brass maritime dome roof + lightning spire
  for (let y = 126; y <= 136; y += 1) {
    const t = (y - 126) / 10;
    const r = Math.max(1.5, Math.sqrt(Math.max(0, 1 - t * t)) * 8.6);
    drawCap(g, cx, y, cz, r, y === 126 ? P.gildedBrass : P.verdigris, 'brass');
  }
  boxSafe(g, cx - 2, 136, cz - 2, cx + 2, 138, cz + 2, P.gildedBright, 'brass');
  drawBeam(g, [cx, 138, cz], [cx, 145, cz], 0.9, 0.45, P.gildedBright, 'brass');

  return finishWaymarker(id, g, ctx, { polityId: 'kingdom_greyharbor_south' });
}

// ============================================================================
// 6. rds_steppe_painted_totem_waypost (~1.8m x 1.5m x 3.6m, vs = 0.025m)
//    Carved crimson-and-ochre Steppe nomad trail post crowned with stylized
//    twin wooden horse-heads, fluttering 6-connected silk wind-streamers & chimes.
// ============================================================================
export function buildSteppePaintedTotemWaypost(ctx = {}) {
  const id = 'rds_steppe_painted_totem_waypost';
  const vs = 0.025;
  const mats = ['stone', 'soil', 'timber', 'endgrain', 'glaze', 'brass', 'iron', 'silk', 'thatch', 'fur'];
  const g = makeWaymarkerGrid(92, 152, 66, vs, mats);
  const P = makeWaymarkerPalettes();
  const cx = 36;
  const cz = 33;

  // Stepped warm steppe desert-earth & ochre stone cairn mound grounded at y = 0..1
  drawOctSlab(g, cx, 0, 3, cz, 23, 21, 8, (x, y, z) => y <= 1 ? P.steppeStoneDark(x, y, z) : P.steppeStone(x, y, z), 'stone');
  drawCap(g, cx, 4, cz, 17.5, P.soilSteppe, 'soil');
  drawOctSlab(g, cx, 5, 10, cz, 15, 14, 5, P.steppeStone, 'stone');
  // Cairn offering stones stacked naturally around post skirt
  for (const [ox, oz, rr, rh] of [
    [-12, 9, 4.5, 8], [13, 8, 4.2, 7], [-11, -9, 3.8, 7], [11, -10, 4.0, 6], [0, 12, 3.6, 6],
  ]) {
    for (let y = 1; y <= rh; y += 1) {
      drawCap(g, cx + ox, y, cz + oz, rr * (1 - y * 0.08), P.steppeStone, 'stone');
    }
  }
  drawOctSlab(g, cx, 11, 13, cz, 11, 11, 3, P.crimsonDeep, 'glaze');
  drawOctSlab(g, cx, 14, 15, cz, 9, 9, 3, P.gildedBrass, 'brass');

  // Tall carved crimson, ochre, turquoise & ivory painted birch totem pole (y = 16..126)
  for (let y = 16; y <= 126; y += 1) {
    const r = y < 44 ? 6.4 : (y < 96 ? 5.6 : 4.8);
    let bandFn = P.crimsonLacquer;
    let bandMat = 'glaze';
    const m = y % 20;
    if (m === 0 || m === 1) {
      bandFn = P.gildedBrass;
      bandMat = 'brass';
    } else if (m >= 2 && m <= 7) {
      bandFn = P.crimsonLacquer;
      bandMat = 'glaze';
    } else if (m >= 8 && m <= 10) {
      bandFn = P.ivoryLacquer;
      bandMat = 'glaze';
    } else if (m >= 11 && m <= 14) {
      bandFn = P.ochreLacquer;
      bandMat = 'glaze';
    } else if (m >= 15 && m <= 17) {
      bandFn = P.tealLacquer;
      bandMat = 'glaze';
    } else {
      bandFn = P.birchLight;
      bandMat = 'timber';
    }
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          // Carved chevron relief notch accent on turquoise bands
          const isChevron = m >= 15 && m <= 17 && ((Math.abs(dx) + Math.abs(dz) + y) % 4 === 0);
          setSafe(g, cx + dx, y, cz + dz, isChevron ? P.gildedBright : bandFn, isChevron ? 'brass' : bandMat);
        }
      }
    }
  }

  // Carved braided yak-rope lashing collars anchoring crossbar
  for (const ry of [89, 91, 102, 104]) {
    drawOctSlab(g, cx, ry, ry, cz, 7, 7, 2, P.rope, 'thatch');
  }

  // Broad sweeping Steppe painted crossbar (x = cx - 28 .. cx + 28, y = 93..101)
  for (let ox = -28; ox <= 28; ox += 1) {
    const t = Math.abs(ox) / 28;
    const yLift = Math.round(t * t * 6);
    const fn = Math.abs(ox) % 8 < 4 ? P.crimsonLacquer : P.ochreLacquer;
    boxSafe(g, cx + ox, 94 + yLift, cz - 3, cx + ox, 100 + yLift, cz + 3, fn, 'glaze');
    boxSafe(g, cx + ox, 93 + yLift, cz - 2, cx + ox, 93 + yLift, cz + 2, P.gildedBrass, 'brass');
  }

  // Stylized TWIN carved wooden horse-heads crowning crossbar left/right flanks!
  const drawHorseHead = (hx, baseY, dir) => {
    // Graceful arched timber neck sweeping outward then bending sharply into muzzle
    drawPolyline(g, [
      [hx, baseY - 2, cz, 3.0],
      [hx + dir * 2, baseY + 6, cz, 3.1],
      [hx + dir * 4, baseY + 14, cz, 2.7],
      [hx + dir * 2, baseY + 20, cz, 2.5],
      [hx + dir * 8, baseY + 19, cz, 2.2],
      [hx + dir * 13, baseY + 14, cz, 1.5],
    ], P.birchLight, 'timber');
    // Sculpted cheek/jaw volume & carved crimson lacquer neck collar
    boxSafe(g, hx + dir * 1, baseY + 17, cz - 2, hx + dir * 5, baseY + 21, cz + 2, P.birchLight, 'timber');
    boxSafe(g, hx + dir * 1, baseY + 3, cz - 3, hx + dir * 4, baseY + 6, cz + 3, P.crimsonLacquer, 'glaze');
    // Pointed alert wooden horse ears
    drawBeam(g, [hx + dir * 1, baseY + 21, cz - 2], [hx - dir * 1, baseY + 26, cz - 2], 0.9, 0.45, P.ochreLacquer, 'glaze');
    drawBeam(g, [hx + dir * 1, baseY + 21, cz + 2], [hx - dir * 1, baseY + 26, cz + 2], 0.9, 0.45, P.ochreLacquer, 'glaze');
    // Flowing dark horsehair mane along back of arched neck (strictly 6-connected spine + tufts)
    for (let my = 0; my <= 16; my += 1) {
      const mx = hx - dir * (my < 8 ? 2 : 1) + (my > 12 ? dir * 1 : 0);
      const mzOff = my % 2 === 0 ? 0 : (my % 4 === 1 ? -1 : 1);
      setSafe(g, mx, baseY + 4 + my, cz, my % 3 === 0 ? P.maneCream : P.maneDark, 'fur');
      if (mzOff !== 0) setSafe(g, mx, baseY + 4 + my, cz + mzOff, P.maneDark, 'fur');
      setSafe(g, mx - dir, baseY + 4 + my, cz, P.maneDark, 'fur');
    }
    // Bridle brass studs, turquoise brow diamond & dark sculpted eye dots
    setSafe(g, hx + dir * 5, baseY + 20, cz - 3, P.gildedBright, 'brass');
    setSafe(g, hx + dir * 5, baseY + 20, cz + 3, P.gildedBright, 'brass');
    setSafe(g, hx + dir * 12, baseY + 15, cz - 2, P.gildedBrass, 'brass');
    setSafe(g, hx + dir * 12, baseY + 15, cz + 2, P.gildedBrass, 'brass');
    setSafe(g, hx + dir * 7, baseY + 19, cz - 3, P.tealLacquer, 'glaze');
    setSafe(g, hx + dir * 7, baseY + 19, cz + 3, P.tealLacquer, 'glaze');
    // Endgrain flat muzzle nostril tip
    setSafe(g, hx + dir * 14, baseY + 13, cz, P.endgrain, 'endgrain');
  };
  drawHorseHead(cx - 22, 102, -1);
  drawHorseHead(cx + 22, 102, 1);

  // Brass sun-disc & twin crescent horn finial crowning totem apex (y = 127..146)
  drawOctSlab(g, cx, 127, 129, cz, 5, 5, 2, P.gildedBrass, 'brass');
  drawBeam(g, [cx, 129, cz], [cx, 144, cz], 1.4, 0.55, P.gildedBright, 'brass');
  // Twin upturned nomad crescent horns cradling glowing brass sun orb
  for (const side of [-1, 1]) {
    drawPolyline(g, [
      [cx, 132, cz, 1.0],
      [cx + side * 6, 134, cz, 0.9],
      [cx + side * 9, 139, cz, 0.75],
      [cx + side * 8, 143, cz, 0.55],
    ], P.gildedBrass, 'brass');
  }
  boxSafe(g, cx - 2, 135, cz - 1, cx + 2, 139, cz + 1, P.gildedBright, 'brass');
  setSafe(g, cx, 137, cz + 2, P.tealLacquer, 'glaze');
  setSafe(g, cx, 137, cz - 2, P.tealLacquer, 'glaze');

  // Fluttering 6-connected silk wind-streamers rippling rightward (+X) well clear of twin horse-heads
  const drawStreamer = (sx, sy, sz, len, drop, amp, fn) => {
    let prev = null;
    for (let i = 0; i <= len; i += 1) {
      const t = i / len;
      const x = Math.round(sx + i);
      const y = Math.round(sy - t * drop + Math.sin(t * Math.PI * 2.3) * amp);
      const z = Math.round(sz + Math.sin(t * Math.PI * 1.9) * 2.4);
      const w = i < len - 4 ? 2 : 1; // 2-vox tall fluttering silk ribbon until tapered tail
      if (prev) {
        let [px, py, pz] = prev;
        while (px !== x || py !== y || pz !== z) {
          if (px !== x) px += Math.sign(x - px);
          else if (py !== y) py += Math.sign(y - py);
          else if (pz !== z) pz += Math.sign(z - pz);
          for (let dy = 0; dy < w; dy += 1) setSafe(g, px, py - dy, pz, fn, 'silk');
        }
      }
      for (let dy = 0; dy < w; dy += 1) setSafe(g, x, y - dy, z, fn, 'silk');
      prev = [x, y, z];
    }
  };
  // Mid-pole collar streamers flowing freely below the crossbar (zero horse-head collision!)
  drawStreamer(cx + 3, 86, cz + 2, 32, 22, 3.2, P.silkCrimson);
  drawStreamer(cx + 3, 80, cz - 2, 26, 18, 2.8, P.silkOchre);
  // Right crossbar tip fluttering streamers anchored into crossbar y=100..106
  drawStreamer(cx + 27, 103, cz + 2, 22, 18, 2.8, P.silkTeal);
  drawStreamer(cx + 27, 101, cz - 2, 18, 22, 2.2, P.silkCream);
  // Left crossbar tip ribbons anchored into crossbar y=100..106 curling down-right
  drawStreamer(cx - 27, 103, cz + 2, 14, 26, 2.2, P.silkCrimson);
  drawStreamer(cx - 27, 101, cz - 2, 12, 22, 1.9, P.silkOchre);

  // Hanging copper/bronze tubular wind chimes beneath both arms of the crossbar
  for (const [ox, len] of [[-21, 14], [-14, 18], [14, 16], [21, 12]]) {
    const t = Math.abs(ox) / 28;
    const attachY = 93 + Math.round(t * t * 6);
    // Iron suspension ring & cord straight down
    for (let dy = 0; dy <= 5; dy += 1) {
      setSafe(g, cx + ox, attachY - dy, cz, P.iron, 'iron');
    }
    // Faceted tubular copper/bronze chime cylinder
    for (let dy = 6; dy <= 6 + len; dy += 1) {
      const chFn = ox < 0 ? P.copper : P.gildedBrass;
      setSafe(g, cx + ox, attachY - dy, cz, chFn, 'brass');
      setSafe(g, cx + ox + 1, attachY - dy, cz, chFn, 'brass');
      setSafe(g, cx + ox, attachY - dy, cz + 1, P.copperDark, 'brass');
      setSafe(g, cx + ox, attachY - dy, cz - 1, P.copperDark, 'brass');
    }
    // Bottom copper bead cap
    setSafe(g, cx + ox, attachY - 7 - len, cz, P.gildedBright, 'brass');
  }

  return finishWaymarker(id, g, ctx, { polityId: 'neutral_steppe_nomad_khanate' });
}

export const WAYMARKERS_B_BUILDERS = Object.freeze({
  rds_ironthorn_spiked_border_tollgate: buildIronthornSpikedBorderTollgate,
  rds_greyharbor_anchor_tide_bell_post: buildGreyharborAnchorTideBellPost,
  rds_steppe_painted_totem_waypost: buildSteppePaintedTotemWaypost,
});
