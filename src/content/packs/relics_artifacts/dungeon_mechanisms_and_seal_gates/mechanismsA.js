/**
 * @file src/content/packs/relics_artifacts/dungeon_mechanisms_and_seal_gates/mechanismsA.js
 * First 3 iconic dungeon mechanisms & seal gates (vs = 0.03m):
 *   1. dng_clockwork_pendulum_blade_arch   (100 x 106 x 44 -> 3.00 x 3.18 x 1.32m)
 *   2. dng_pressure_plate_dart_wall_shrine (92 x 88 x 72  -> 2.76 x 2.64 x 2.16m)
 *   3. dng_runic_seal_vault_doorway        (100 x 108 x 40 -> 3.00 x 3.24 x 1.20m)
 *
 * Pure JS, zero external engine imports, zero matte fallback, zero static
 * fluids, even 2x2 emissive rune alignment, strictly 6-connected and grounded
 * minY === 0 at both LOD0 and LOD1.
 */

import {
  VOXEL_SIZE,
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawCylinderY,
  drawCylinderZ,
  drawDiscZ,
  drawEllipsoid,
  drawGearZ,
  drawRingZ,
  finishDmProp,
  hash2,
  lerp,
  makeDmGrid,
  makeDmPalettes,
  setSafe,
  stampEvenRuneBox,
  stampEvenRuneY,
  stampEvenRuneZ,
} from './shared.js';

// ============================================================================
// 1. dng_clockwork_pendulum_blade_arch
//    Commonwealth Copperanvil / Deepwell Underdark Cavern
//    Occupied: x 2..101 (100 = 3.00m), y 0..105 (106 = 3.18m), z 2..45 (44 = 1.32m)
// ============================================================================
export function buildClockworkPendulumBladeArch(ctx = {}) {
  const id = 'dng_clockwork_pendulum_blade_arch';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal',
    'glaze', 'iron', 'metal', 'soil',
    'stone', 'timber',
  ];
  const g = makeDmGrid(104, 108, 48, mats, VOXEL_SIZE);
  const P = makeDmPalettes();
  const cx = 52;
  const cz = 24;

  // 1) Unified basalt corridor threshold slab (y: 0..3) so both piers ground cleanly
  boxSafe(g, 2, 0, 2, 101, 3, 45, P.basaltXZ, 'stone');
  // Darkened masonry bevel trim along front & rear threshold edges
  boxSafe(g, 2, 0, 2, 101, 1, 4, P.basaltDarkXY, 'ashlar');
  boxSafe(g, 2, 0, 43, 101, 1, 45, P.basaltDarkXY, 'ashlar');
  boxSafe(g, 2, 2, 2, 101, 3, 3, P.basaltTrimXY, 'ashlar');
  boxSafe(g, 2, 2, 44, 101, 3, 45, P.basaltTrimXY, 'ashlar');

  // Subtle cavern silt/dust tucked into pier floor seams (y: 2..3 so LOD1 retains soil)
  for (let x = 22; x <= 29; x += 2) {
    boxSafe(g, x, 2, 6, x + 1, 3, 9, P.cinderAsh, 'soil');
    boxSafe(g, x, 2, 38, x + 1, 3, 41, P.cinderAsh, 'soil');
  }
  for (let x = 74; x <= 81; x += 2) {
    boxSafe(g, x, 2, 6, x + 1, 3, 9, P.cinderAsh, 'soil');
    boxSafe(g, x, 2, 38, x + 1, 3, 41, P.cinderAsh, 'soil');
  }

  // Recessed forged-iron blade-swing track trench down center of corridor floor
  clearBoxSafe(g, 24, 2, 20, 79, 3, 27);
  boxSafe(g, 24, 0, 20, 79, 1, 27, P.forgedCharcoal, 'forged_metal');
  // Center track guide groove rails
  boxSafe(g, 24, 2, 20, 79, 2, 21, P.bronzeDark, 'brass');
  boxSafe(g, 24, 2, 26, 79, 2, 27, P.bronzeDark, 'brass');
  // Riveted bronze warning curbs flanking the blade slot (front & rear)
  boxSafe(g, 24, 3, 18, 79, 4, 19, P.iron, 'iron');
  boxSafe(g, 24, 3, 28, 79, 4, 29, P.iron, 'iron');
  for (let x = 26; x <= 76; x += 6) {
    boxSafe(g, x, 4, 18, x + 1, 4, 19, P.brassBright, 'brass');
    boxSafe(g, x, 4, 28, x + 1, 4, 29, P.brassBright, 'brass');
  }
  // Even-aligned amber floor warning rune strips flanking the slot
  for (let x = 28; x <= 74; x += 8) {
    stampEvenRuneY(g, x, 2, 16, P.amberRune, 'emissive_rune');
    stampEvenRuneY(g, x, 2, 30, P.amberRune, 'emissive_rune');
  }

  // 2) Twin heavy stepped basalt & riveted bronze arch piers
  const pierSpecs = [
    { x0: 4, x1: 23, outerX: 4, innerX: 23, sideDir: -1 },
    { x0: 80, x1: 99, outerX: 99, innerX: 80, sideDir: 1 },
  ];
  for (const p of pierSpecs) {
    // Stepped socle plinth (y: 4..13)
    boxSafe(g, p.x0, 4, 6, p.x1, 11, 41, P.basaltDarkXY, 'ashlar');
    boxSafe(g, p.x0 - (p.sideDir < 0 ? 1 : 0), 4, 4, p.x1 + (p.sideDir > 0 ? 1 : 0), 7, 43, P.basaltDarkXY, 'stone');
    // Heavy chamfered plinth cap
    boxSafe(g, p.x0, 12, 5, p.x1, 13, 42, P.basaltTrimXY, 'ashlar');
    // Main pier shaft (y: 14..75)
    boxSafe(g, p.x0 + 1, 14, 8, p.x1 - 1, 75, 39, P.basaltXY, 'ashlar');
    // Front & rear recessed dark panel channels framed by forged-iron pilasters
    const pxMid = Math.floor((p.x0 + p.x1) / 2);
    boxSafe(g, p.x0 + 2, 14, 6, p.x0 + 5, 74, 9, P.iron, 'iron');
    boxSafe(g, p.x1 - 5, 14, 6, p.x1 - 2, 74, 9, P.iron, 'iron');
    boxSafe(g, p.x0 + 2, 14, 38, p.x0 + 5, 74, 41, P.iron, 'iron');
    boxSafe(g, p.x1 - 5, 14, 38, p.x1 - 2, 74, 41, P.iron, 'iron');
    // Raised bronze structural rivets down front & rear iron pilasters (2x2 so LOD1 holds them)
    for (let y = 18; y <= 68; y += 10) {
      boxSafe(g, p.x0 + 3, y, 5, p.x0 + 4, y + 1, 5, P.brassBright, 'brass');
      boxSafe(g, p.x1 - 4, y, 5, p.x1 - 3, y + 1, 5, P.brassBright, 'brass');
      boxSafe(g, p.x0 + 3, y, 42, p.x0 + 4, y + 1, 42, P.brassBright, 'brass');
      boxSafe(g, p.x1 - 4, y, 42, p.x1 - 3, y + 1, 42, P.brassBright, 'brass');
    }
    // Horizontal riveted iron collar bands tying the pier together
    for (const by of [28, 50, 68]) {
      boxSafe(g, p.x0, by, 6, p.x1, by + 2, 41, P.forgedCharcoal, 'forged_metal');
      boxSafe(g, p.x0, by + 1, 5, p.x1, by + 1, 5, P.bronze, 'brass');
      boxSafe(g, p.x0, by + 1, 42, p.x1, by + 1, 42, P.bronze, 'brass');
    }
    // Side counterweight slot housing (carved outer niche with bronze rod + iron weight)
    const cwX0 = p.sideDir < 0 ? p.x0 + 1 : p.x1 - 4;
    const cwX1 = cwX0 + 3;
    clearBoxSafe(g, cwX0, 18, 17, cwX1, 60, 30);
    // Vertical brass guide rails inside counterweight slot
    boxSafe(g, cwX0 + 1, 16, 18, cwX0 + 2, 62, 19, P.brass, 'brass');
    boxSafe(g, cwX0 + 1, 16, 28, cwX0 + 2, 62, 29, P.brass, 'brass');
    // Heavy lead/iron hanging counterweight cylinder (anchored firmly to vertical cable)
    boxSafe(g, cwX0 + 1, 16, 23, cwX0 + 2, 64, 24, P.forgedCharcoal, 'forged_metal');
    const wtY = p.sideDir < 0 ? 32 : 42;
    boxSafe(g, cwX0, wtY, 20, cwX1, wtY + 11, 27, P.ironRust, 'iron');
    boxSafe(g, cwX0, wtY + 4, 20, cwX1, wtY + 6, 27, P.brassDark, 'brass');
    // Inner corridor heavy oak timber buffer strips
    const bufX0 = p.sideDir < 0 ? p.x1 - 1 : p.x0;
    boxSafe(g, bufX0, 14, 14, bufX0 + 1, 56, 33, P.oakDarkZY, 'timber');
    // Twin glowing caged amber dungeon sconces mounted flush into front & rear faces
    for (const sz of [5, 42]) {
      const zIn = sz < 20 ? 8 : 39;
      const zOut = sz < 20 ? 3 : 43;
      const zS0 = Math.min(zIn, zOut);
      const zS1 = Math.max(zIn, zOut);
      boxSafe(g, pxMid - 3, 36, zS0, pxMid + 2, 37, zS1, P.forgedCharcoal, 'forged_metal');
      boxSafe(g, pxMid - 3, 46, zS0, pxMid + 2, 47, zS1, P.forgedCharcoal, 'forged_metal');
      boxSafe(g, pxMid - 3, 38, zS0, pxMid - 2, 45, zS1, P.iron, 'iron');
      boxSafe(g, pxMid + 1, 38, zS0, pxMid + 2, 45, zS1, P.iron, 'iron');
      // Solid mounting backplate seating lantern cage into pier masonry
      boxSafe(g, pxMid - 2, 38, zIn, pxMid + 1, 45, zIn, P.forgedCharcoal, 'forged_metal');
      // 2x2 even-aligned glowing amber core inside lantern cage
      stampEvenRuneZ(g, pxMid - 1, 40, sz < 20 ? 4 : 40, sz < 20 ? 5 : 43, P.amberRuneHot, 'emissive_rune');
      stampEvenRuneZ(g, pxMid - 1, 42, sz < 20 ? 4 : 40, sz < 20 ? 5 : 43, P.amberRune, 'emissive_rune');
    }
    // Projecting corbeled stone capital (y: 72..77)
    boxSafe(g, p.x0 - (p.sideDir < 0 ? 1 : 0), 72, 5, p.x1 + (p.sideDir > 0 ? 1 : 0), 75, 42, P.basaltTrimXY, 'ashlar');
    boxSafe(g, p.x0 - (p.sideDir < 0 ? 1 : 0), 76, 4, p.x1 + (p.sideDir > 0 ? 1 : 0), 78, 43, P.basaltDarkXY, 'stone');
  }

  // 3) Semicircular riveted stone voussoir arch (center x=52, springY=56)
  const archRIn = 27.5;
  const archROut = 36.5;
  for (let y = 56; y <= 94; y += 1) {
    for (let x = 14; x <= 90; x += 1) {
      const dx = x - cx;
      const dy = y - 56;
      const d = Math.hypot(dx, dy);
      if (d < archRIn || d > archROut) continue;
      const ang = Math.atan2(dy, dx);
      const voussoir = Math.floor((ang + 0.05) / 0.24) & 1;
      const col = voussoir === 0 ? P.basaltXY : P.basaltTrimXY;
      // Solid structural ring in front & rear cheeks leaving central slot for pendulum swing
      boxSafe(g, x, y, 8, x, y, 16, col, 'ashlar');
      boxSafe(g, x, y, 31, x, y, 39, col, 'ashlar');
      // Inner forged-iron liner rim
      if (d < archRIn + 2.5) {
        boxSafe(g, x, y, 7, x, y, 17, P.forgedCharcoal, 'forged_metal');
        boxSafe(g, x, y, 30, x, y, 40, P.forgedCharcoal, 'forged_metal');
      }
      // Projecting bronze outer arch molding
      if (d > archROut - 2.3) {
        boxSafe(g, x, y, 6, x, y, 9, P.bronze, 'brass');
        boxSafe(g, x, y, 38, x, y, 41, P.bronze, 'brass');
      }
    }
  }

  // Overhead heavy clockwork entablature box & crown cornice (y: 78..105)
  boxSafe(g, 4, 78, 6, 23, 98, 41, P.basaltXY, 'ashlar');
  boxSafe(g, 80, 78, 6, 99, 98, 41, P.basaltXY, 'ashlar');
  // Top spanning lintel bridge beam (y: 94..99)
  boxSafe(g, 4, 94, 5, 99, 99, 42, P.basaltDarkXY, 'stone');
  // Heavy dark timber interior lintel decking tying the cheeks above the gears
  boxSafe(g, 20, 92, 10, 83, 93, 37, P.oakDarkXY, 'timber');
  // Forged iron cornice band + front/rear bronze cap brackets (keep roof deck clean basalt!)
  boxSafe(g, 2, 99, 3, 101, 101, 44, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, 4, 100, 6, 99, 101, 41, P.basaltDarkXZ, 'stone');
  for (let x = 8; x <= 94; x += 10) {
    boxSafe(g, x, 100, 3, x + 2, 101, 6, P.brass, 'brass');
    boxSafe(g, x, 100, 41, x + 2, 101, 44, P.brass, 'brass');
  }
  // Twin recessed bolted iron gear-service hatches on roof deck
  for (const hx of [20, 64]) {
    boxSafe(g, hx, 100, 12, hx + 19, 101, 35, P.iron, 'iron');
    boxSafe(g, hx + 2, 100, 14, hx + 17, 100, 33, P.forgedCharcoal, 'forged_metal');
    for (const [rx, rz] of [[hx + 1, 13], [hx + 17, 13], [hx + 1, 33], [hx + 17, 33]]) {
      boxSafe(g, rx, 101, rz, rx + 1, 101, rz + 1, P.brassBright, 'brass');
    }
  }
  // Twin corner clockwork turret finials (y: 102..105)
  for (const fx of [4, 88]) {
    boxSafe(g, fx, 102, 10, fx + 11, 103, 37, P.basaltTrimXZ, 'ashlar');
    boxSafe(g, fx + 2, 104, 14, fx + 9, 105, 33, P.brassDark, 'brass');
  }
  // Trapezoidal protruding bronze-capped keystone at crown (x: 47..56, y: 88..105)
  boxSafe(g, 47, 88, 4, 56, 103, 10, P.basaltTrimXY, 'ashlar');
  boxSafe(g, 47, 88, 37, 56, 103, 43, P.basaltTrimXY, 'ashlar');
  boxSafe(g, 47, 102, 10, 56, 103, 37, P.basaltDarkXY, 'ashlar');
  boxSafe(g, 49, 90, 3, 54, 101, 5, P.brassBright, 'brass');
  boxSafe(g, 49, 90, 42, 54, 101, 44, P.brassBright, 'brass');
  boxSafe(g, 48, 104, 12, 55, 105, 35, P.iron, 'iron');
  // Keystone center amber jewel rune (even 2x2)
  stampEvenRuneZ(g, 50, 94, 2, 5, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneZ(g, 50, 94, 42, 45, P.amberRuneHot, 'emissive_rune');

  // Solid rear/top bearing girders bridging across Z behind the central gears
  boxSafe(g, 20, 82, 18, 83, 86, 20, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, 20, 82, 27, 83, 86, 29, P.forgedCharcoal, 'forged_metal');
  // Vertical heavy drop-bearers connecting main lintel down to main pivot axle
  boxSafe(g, 48, 82, 10, 55, 95, 16, P.iron, 'iron');
  boxSafe(g, 48, 82, 31, 55, 95, 37, P.iron, 'iron');

  // 4) Exposed overhead brass gear drums (central giant wheel + twin side pinions)
  const axleY = 82;
  // Side pinion gears on front & rear clockwork faces
  for (const gx of [30, 74]) {
    drawGearZ(g, gx, 79, 11, 14, 10.2, 8, 4, P.brass, P.forgedCharcoal, 'brass', 'forged_metal');
    drawGearZ(g, gx, 79, 33, 36, 10.2, 8, 4, P.brass, P.forgedCharcoal, 'brass', 'forged_metal');
    // Continuous horizontal steel pinion axle linking gear pair firmly into side arch cheek
    drawCylinderZ(g, gx, 79, 7, 40, 2.2, 2.2, P.steelBody, 'metal');
    // Faceted ruby jewel bearing cap at center of each pinion axle
    drawCylinderZ(g, gx, 79, 6, 7, 1.5, 1.5, P.rubyGlaze, 'glaze');
    drawCylinderZ(g, gx, 79, 40, 41, 1.5, 1.5, P.rubyGlaze, 'glaze');
  }
  // Twin giant central spoked brass drive drums straddling pendulum swing slot
  drawGearZ(g, cx, axleY, 12, 16, 13.8, 12, 6, P.brassBright, P.forgedCharcoal, 'brass', 'forged_metal');
  drawGearZ(g, cx, axleY, 31, 35, 13.8, 12, 6, P.brassBright, P.forgedCharcoal, 'brass', 'forged_metal');
  // Thick main forged-iron pivot axle spanning full depth across both gears & pendulum yoke
  drawCylinderZ(g, cx, axleY, 5, 42, 3.2, 3.2, P.steelBody, 'metal');
  drawRingZ(g, cx, axleY, 4, 5, 2.1, 3.4, P.brassDark, 'brass');
  drawRingZ(g, cx, axleY, 42, 43, 2.1, 3.4, P.brassDark, 'brass');
  // Diagonal iron bracing struts from main axle cheeks down to arch shoulders
  drawBeam6(g, [34, 79, 13], [48, 82, 13], 1.1, 1.1, P.iron, 'iron');
  drawBeam6(g, [70, 79, 13], [56, 82, 13], 1.1, 1.1, P.iron, 'iron');
  drawBeam6(g, [34, 79, 34], [48, 82, 34], 1.1, 1.1, P.iron, 'iron');
  drawBeam6(g, [70, 79, 34], [56, 82, 34], 1.1, 1.1, P.iron, 'iron');

  // 5) Giant suspended crescent steel pendulum scythe blade (mid-swing tilt, 6-connected!)
  const swingAngle = 0.095; // subtle dynamic tilt toward +X while staying safely clear of right pier
  const dirX = Math.sin(swingAngle);
  const dirY = -Math.cos(swingAngle);
  const perpX = Math.cos(swingAngle);
  const perpY = Math.sin(swingAngle);
  const shaftLen = 54;
  const hubX = cx + dirX * shaftLen;
  const hubY = axleY + dirY * shaftLen;

  // Heavy riveted iron swing-yoke clasping main axle (z: 17..30)
  boxSafe(g, cx - 4, axleY - 4, 17, cx + 4, axleY + 4, 30, P.forgedCharcoal, 'forged_metal');
  drawCylinderZ(g, cx, axleY, 16, 31, 4.6, 4.6, P.iron, 'iron');
  // Glowing amber lock-sigil core on front & rear pendulum yoke boss (even 2x2)
  stampEvenRuneZ(g, cx - 1, axleY - 1, 2, 5, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneZ(g, cx - 1, axleY - 1, 42, 45, P.amberRuneHot, 'emissive_rune');

  // Twin thick riveted pendulum rod bars running straight from axle yoke down to scythe collar
  for (let s = 0; s <= shaftLen; s += 0.5) {
    const px = cx + dirX * s;
    const py = axleY + dirY * s;
    const isCollar = s > 8 && Math.abs((s % 13) - 6.5) < 1.15;
    if (isCollar) {
      boxSafe(g, px - 2, py - 1, 20, px + 3, py + 1, 27, P.brassBright, 'brass');
    } else {
      // Heavy rectangular iron pendulum shaft (4x6 cross section)
      boxSafe(g, px - 1, py - 1, 21, px + 2, py + 1, 26, P.forgedCharcoal, 'forged_metal');
      // Subtle steel spine highlight on front & rear edges
      boxSafe(g, px, py, 20, px + 1, py, 20, P.steelBody, 'metal');
      boxSafe(g, px, py, 27, px + 1, py, 27, P.steelBody, 'metal');
    }
  }
  // Glowing calibration rune bar near upper shaft
  stampEvenRuneZ(g, cx + 1, 64, 20, 27, P.amberRune, 'emissive_rune');

  // Heavy bronze-riveted crescent mounting shoe / hilt clamp at lower shaft tip
  drawEllipsoid(g, hubX, hubY, cz, 5.4, 4.8, 3.8, P.brassDark, 'brass');
  drawEllipsoid(g, hubX, hubY, cz, 3.4, 3.2, 4.3, P.iron, 'iron');
  drawCylinderZ(g, hubX, hubY, 19, 28, 1.8, 1.8, P.rubyGlaze, 'glaze');

  // Colossal double-edged crescent steel scythe blade sweeping cleanly inside archway
  for (let u = -21; u <= 20; u += 0.5) {
    const t = Math.abs(u) / 21; // 0 at center, 1 at horn tips
    // Swept crescent curve curving upward toward outer horn tips
    const localV = t * t * 14.5;
    // Broad belly (11 vox tall) tapering smoothly to lethal crescent horns (2.5 vox)
    const halfThick = Math.max(1.4, (1 - t * 0.78) * 5.8);
    for (let v = -halfThick; v <= halfThick; v += 0.5) {
      const bx = Math.round(hubX + perpX * u + dirX * (-localV + v));
      const by = Math.round(hubY + perpY * u + dirY * (-localV + v));
      if (bx < 25 || bx > 78 || by < 10) continue;
      const edgeDist = Math.abs(v) / halfThick;
      // Beveled cross-section thickness: thick forged spine (6 vox Z), thin razor edges (2 vox Z)
      const hz = edgeDist > 0.62 ? 1 : (edgeDist > 0.25 ? 2 : 3);
      for (let oz = -hz; oz <= hz; oz += 1) {
        const bz = cz + oz;
        if (edgeDist > 0.58) {
          // Razor-bright gleaming beveled steel cutting edge
          setSafe(g, bx, by, bz, P.steelEdge, 'metal');
        } else if (Math.abs(v) < 1.2 && t < 0.72) {
          // Dark riveted bronze spine fuller with crisp symmetrical rivets (no noisy speckle)
          const isRivet = Math.abs(Math.abs(u) - 7) < 0.8 || Math.abs(Math.abs(u) - 13) < 0.8;
          setSafe(g, bx, by, bz, isRivet ? P.brassBright : P.forgedCharcoal, isRivet ? 'brass' : 'forged_metal');
        } else {
          setSafe(g, bx, by, bz, P.steelBody, 'metal');
        }
      }
    }
  }

  return finishDmProp(id, g, ctx);
}

// ============================================================================
// 2. dng_pressure_plate_dart_wall_shrine
//    Sunspire Sultanate / Amber Canyon Badlands
//    Occupied: x 2..93 (92 = 2.76m), y 0..87 (88 = 2.64m), z 2..73 (72 = 2.16m)
// ============================================================================
function sculptJackalDartHead(g, P, cx, cy, zWall) {
  // Heavy recessed bronze backplate medallion bolted straight into tomb wall
  drawCylinderZ(g, cx, cy, zWall - 2, zWall + 2, 7.6, 7.2, P.bronzeDark, 'brass');
  drawRingZ(g, cx, cy, zWall + 1, zWall + 2, 6.2, 7.5, P.brassBright, 'brass');

  // Sculpted mane collar framing cheeks
  boxSafe(g, cx - 6, cy - 5, zWall + 2, cx + 6, cy + 5, zWall + 4, P.bronze, 'brass');
  // Broad sloped upper skull & brow ridge
  boxSafe(g, cx - 5, cy, zWall + 4, cx + 5, cy + 5, zWall + 7, P.bronzeBright, 'brass');
  boxSafe(g, cx - 4, cy + 1, zWall + 7, cx + 4, cy + 4, zWall + 8, P.bronze, 'brass');

  // Tall pointed swept-back Anubis/jackal ears (2-vox thick, inner recessed dark bronze)
  for (const side of [-1, 1]) {
    const ex0 = side < 0 ? cx - 5 : cx + 3;
    const ex1 = ex0 + 2;
    boxSafe(g, ex0, cy + 5, zWall + 2, ex1, cy + 11, zWall + 5, P.bronze, 'brass');
    boxSafe(g, ex0 + (side < 0 ? 0 : 1), cy + 12, zWall + 2, ex1 - (side < 0 ? 1 : 0), cy + 16, zWall + 4, P.bronzeBright, 'brass');
    // Dark inner ear notch
    boxSafe(g, ex0 + (side < 0 ? 1 : 0), cy + 6, zWall + 5, ex0 + (side < 0 ? 1 : 0), cy + 11, zWall + 5, P.bronzeDark, 'brass');
  }

  // Dramatic tapered projecting jackal snout (upper jaw)
  boxSafe(g, cx - 3, cy, zWall + 8, cx + 3, cy + 3, zWall + 12, P.bronzeBright, 'brass');
  boxSafe(g, cx - 2, cy + 1, zWall + 13, cx + 2, cy + 3, zWall + 15, P.bronze, 'brass');
  // Blackened nose tip
  boxSafe(g, cx - 1, cy + 1, zWall + 15, cx + 1, cy + 2, zWall + 16, P.forgedCharcoal, 'forged_metal');

  // Separated lower jaw grinning wide around the dark dart bore
  boxSafe(g, cx - 3, cy - 5, zWall + 4, cx + 3, cy - 3, zWall + 11, P.bronzeDark, 'brass');
  boxSafe(g, cx - 2, cy - 4, zWall + 12, cx + 2, cy - 3, zWall + 14, P.bronze, 'brass');

  // Dark forged-iron dart bore throat cavity inside open jaws
  boxSafe(g, cx - 2, cy - 2, zWall + 3, cx + 2, cy, zWall + 10, P.forgedCharcoal, 'forged_metal');
  // Gleaming upper & lower grinning triangular fang teeth (paired brass bright pegs)
  for (const fx of [cx - 2, cx + 2]) {
    boxSafe(g, fx, cy - 1, zWall + 10, fx, cy, zWall + 11, P.bronzeFang, 'brass');
    boxSafe(g, fx, cy - 3, zWall + 10, fx, cy - 2, zWall + 11, P.bronzeFang, 'brass');
  }

  // Poised lethal iron dart shaft + jade-glaze venomous arrowhead projecting from mouth
  boxSafe(g, cx, cy - 1, zWall + 8, cx + 1, cy - 1, zWall + 14, P.iron, 'iron');
  boxSafe(g, cx, cy - 1, zWall + 14, cx + 1, cy - 1, zWall + 15, P.jadeGlaze, 'glaze');

  // Fierce glowing amber eyes (proud across zWall+6..zWall+9, even 2x2 so LOD1 gleams!)
  boxSafe(g, cx - 5, cy + 1, zWall + 5, cx - 3, cy + 1, zWall + 7, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, cx + 3, cy + 1, zWall + 5, cx + 5, cy + 1, zWall + 7, P.forgedCharcoal, 'forged_metal');
  stampEvenRuneZ(g, cx - 4, cy + 2, zWall + 6, zWall + 9, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneZ(g, cx + 2, cy + 2, zWall + 6, zWall + 9, P.amberRuneHot, 'emissive_rune');
}

export function buildPressurePlateDartWallShrine(ctx = {}) {
  const id = 'dng_pressure_plate_dart_wall_shrine';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal',
    'glaze', 'iron', 'sand', 'stone',
    'tile', 'timber',
  ];
  const g = makeDmGrid(96, 92, 76, mats, VOXEL_SIZE);
  const P = makeDmPalettes();
  const cx = 48;

  // 1) Stepped amber-sandstone tomb floor apron & foundation (y: 0..5, z: 2..73)
  boxSafe(g, 2, 0, 2, 93, 3, 73, P.amberStoneXZ, 'stone');
  boxSafe(g, 2, 4, 2, 93, 5, 73, P.amberStoneXZ, 'ashlar');
  // Outer carved bevel apron borders
  boxSafe(g, 2, 4, 71, 93, 5, 73, P.amberDeep, 'ashlar');
  boxSafe(g, 2, 4, 2, 4, 5, 73, P.amberDeep, 'ashlar');
  boxSafe(g, 91, 4, 2, 93, 5, 73, P.amberDeep, 'ashlar');

  // Canyon sand drifts tucked softly into outer forecourt & wall corners
  for (let z = 25; z <= 42; z += 1) {
    const w = Math.round(lerp(9, 2, (z - 25) / 17));
    boxSafe(g, 5, 5, z, 5 + w, 6 + (z < 30 ? 1 : 0), z, P.canyonSand, 'sand');
    boxSafe(g, 90 - w, 5, z, 90, 6 + (z < 30 ? 1 : 0), z, P.canyonSand, 'sand');
  }
  for (let x = 22; x <= 38; x += 2) {
    boxSafe(g, x, 5, 67, x + 1, 6, 70, P.canyonSand, 'sand');
    boxSafe(g, 93 - x - 1, 5, 67, 93 - x, 6, 70, P.canyonSand, 'sand');
  }

  // 2) Carved tomb wall pylon backpiece (x: 4..91, y: 6..77, z: 2..24)
  boxSafe(g, 4, 6, 4, 91, 75, 22, P.amberStoneXY, 'ashlar');
  // Wall plinth socle
  boxSafe(g, 2, 6, 2, 93, 13, 25, P.amberDeep, 'stone');
  boxSafe(g, 2, 14, 3, 93, 15, 24, P.amberCarved, 'ashlar');

  // Rear elevation: recessed ashlar masonry buttresses + brass maintenance access hatch
  for (const bx of [10, 42, 74]) {
    boxSafe(g, bx, 6, 2, bx + 11, 72, 4, P.amberDeep, 'ashlar');
  }
  boxSafe(g, 38, 28, 2, 57, 50, 4, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, 40, 30, 2, 55, 48, 2, P.bronzeDark, 'brass');
  boxSafe(g, 42, 34, 2, 53, 36, 2, P.oakDarkXY, 'timber');
  boxSafe(g, 42, 42, 2, 53, 44, 2, P.oakDarkXY, 'timber');
  boxSafe(g, 46, 38, 2, 49, 40, 2, P.brassBright, 'brass');

  // Flanking engaged battered lotus half-columns (x: 5..18 and x: 77..90)
  for (const colX0 of [5, 77]) {
    const colX1 = colX0 + 13;
    boxSafe(g, colX0, 14, 20, colX1, 72, 27, P.amberStoneXY, 'ashlar');
    // Alternating painted lapis tile & gilded brass collar bands
    for (const bandY of [20, 42, 62]) {
      boxSafe(g, colX0 - 1, bandY, 19, colX1 + 1, bandY + 2, 28, P.lapisTile, 'tile');
      boxSafe(g, colX0 - 1, bandY + 3, 19, colX1 + 1, bandY + 4, 28, P.brass, 'brass');
    }
    // Lotus capital flared crown
    boxSafe(g, colX0 - 1, 68, 19, colX1 + 1, 72, 29, P.amberCarved, 'ashlar');
    boxSafe(g, colX0, 70, 29, colX1, 71, 29, P.lapisBright, 'tile');
  }

  // Deep recessed relief niche housing the 3 jackal-head dart ports
  clearBoxSafe(g, 20, 18, 19, 75, 62, 25);
  boxSafe(g, 20, 18, 18, 75, 62, 19, P.amberDeep, 'ashlar');
  // Glazed lapis frieze dado bands along top & bottom of dart niche
  boxSafe(g, 20, 19, 19, 75, 22, 20, P.lapisTile, 'tile');
  boxSafe(g, 20, 58, 19, 75, 61, 20, P.lapisTile, 'tile');
  boxSafe(g, 20, 23, 19, 75, 24, 20, P.brass, 'brass');
  boxSafe(g, 20, 56, 19, 75, 57, 20, P.brass, 'brass');
  // Vertical cedar-oak recessed framing strips flanking the niche
  boxSafe(g, 19, 16, 20, 20, 63, 25, P.oakDarkZY, 'timber');
  boxSafe(g, 75, 16, 20, 76, 63, 25, P.oakDarkZY, 'timber');
  // Crisp stepped jamb surround & winged solar-disk lintel (y: 63..74)
  boxSafe(g, 18, 63, 18, 77, 72, 26, P.amberCarved, 'ashlar');
  boxSafe(g, 20, 64, 26, 75, 66, 27, P.brass, 'brass');
  // Winged sun-disk relief centered above the three jackals
  drawCylinderZ(g, cx, 68, 25, 28, 4.6, 4.6, P.brassBright, 'brass');
  stampEvenRuneZ(g, cx - 1, 66, 26, 29, P.amberRuneHot, 'emissive_rune');
  for (const side of [-1, 1]) {
    for (let dx = 5; dx <= 22; dx += 1) {
      const topY = dx < 12 ? 71 : dx < 18 ? 70 : 69;
      const botY = 67;
      boxSafe(g, cx + side * dx, botY, 26, cx + side * dx, topY, 27, (dx & 2) === 0 ? P.lapisBright : P.brass, (dx & 2) === 0 ? 'tile' : 'brass');
    }
  }

  // Sweeping Egyptian/Sultanate cavetto cornice crown (y: 74..87)
  for (let y = 74; y <= 85; y += 1) {
    const t = (y - 74) / 11;
    const proj = Math.round(t * t * 6);
    boxSafe(g, 3, y, 3, 92, y, 24 + proj, P.amberCarved, 'ashlar');
    // Alternating painted lapis reed flutes across cornice front face
    for (let x = 6; x <= 89; x += 6) {
      boxSafe(g, x, y, 24 + proj, x + 2, y, 24 + proj, P.lapisBright, 'tile');
    }
  }
  boxSafe(g, 2, 86, 2, 93, 87, 31, P.amberStoneXZ, 'ashlar');
  boxSafe(g, 2, 86, 30, 93, 87, 31, P.brass, 'brass');

  // 3) Three grinning bronze jackal-head dart ports across the relief wall
  for (const jx of [28, 48, 68]) {
    sculptJackalDartHead(g, P, jx, 40, 20);
  }

  // 4) Recessed bevel-edged stone pressure-plate trap slab on forecourt floor
  // Moat shadow gap around the spring-loaded plate (x: 24..71, z: 36..63)
  clearBoxSafe(g, 24, 3, 36, 71, 5, 63);
  boxSafe(g, 24, 0, 36, 71, 2, 63, P.forgedCharcoal, 'forged_metal');
  // Recessed bronze perimeter frame curb lip
  boxSafe(g, 22, 4, 34, 73, 5, 35, P.bronzeDark, 'brass');
  boxSafe(g, 22, 4, 64, 73, 5, 65, P.bronzeDark, 'brass');
  boxSafe(g, 22, 4, 34, 23, 5, 65, P.bronzeDark, 'brass');
  boxSafe(g, 72, 4, 34, 73, 5, 65, P.bronzeDark, 'brass');

  // Central movable stone pressure plate rising gently with beveled stepped top
  boxSafe(g, 26, 3, 38, 69, 4, 61, P.amberPlateEdge, 'stone');
  boxSafe(g, 27, 5, 39, 68, 5, 60, P.amberPlateXZ, 'ashlar');
  boxSafe(g, 30, 6, 42, 65, 6, 57, P.amberCarved, 'ashlar');
  // Carved recessed geometric sunburst / trigger cross on pressure plate top
  boxSafe(g, 46, 6, 43, 49, 6, 56, P.bronze, 'brass');
  boxSafe(g, 34, 6, 48, 61, 6, 51, P.bronze, 'brass');
  boxSafe(g, 43, 6, 45, 52, 6, 54, P.brassBright, 'brass');
  // Central pressure-sigil glowing rune core (even 2x2)
  stampEvenRuneY(g, 46, 6, 48, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneY(g, 48, 6, 48, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneY(g, 46, 6, 50, P.amberRuneHot, 'emissive_rune');
  stampEvenRuneY(g, 48, 6, 50, P.amberRuneHot, 'emissive_rune');

  // Four L-shaped corner glowing amber warning rune trims on the beveled plate corners
  for (const [rx, rz, sx, sz] of [
    [28, 40, 2, 2], [66, 40, -2, 2],
    [28, 58, 2, -2], [66, 58, -2, -2],
  ]) {
    stampEvenRuneY(g, rx, 4, rz, P.amberRuneHot, 'emissive_rune');
    stampEvenRuneY(g, rx + sx, 4, rz, P.amberRune, 'emissive_rune');
    stampEvenRuneY(g, rx, 4, rz + sz, P.amberRune, 'emissive_rune');
  }

  // Glowing amber trigger conduit channels connecting pressure plate back to dart wall!
  for (const chX of [34, 60]) {
    boxSafe(g, chX - 2, 5, 24, chX + 3, 5, 37, P.forgedCharcoal, 'forged_metal');
    for (let z = 22; z <= 36; z += 2) {
      stampEvenRuneY(g, chX, 4, z, P.amberRuneHot, 'emissive_rune');
    }
    // Vertical rune trigger riser tying floor channel straight into tomb plinth
    stampEvenRuneZ(g, chX, 6, 24, 25, P.amberRuneHot, 'emissive_rune');
    stampEvenRuneZ(g, chX, 8, 24, 25, P.amberRune, 'emissive_rune');
  }

  // Twin squat bronze-and-sandstone corner torch braziers framing the trap apron
  for (const tx of [10, 80]) {
    boxSafe(g, tx, 6, 62, tx + 7, 13, 69, P.amberDeep, 'stone');
    boxSafe(g, tx + 1, 14, 63, tx + 6, 17, 68, P.amberCarved, 'ashlar');
    boxSafe(g, tx, 18, 62, tx + 7, 20, 69, P.forgedCharcoal, 'forged_metal');
    boxSafe(g, tx + 1, 21, 63, tx + 6, 21, 68, P.brass, 'brass');
    // Glowing dry ember coal pile inside torch bowl (even 2x2)
    stampEvenRuneBox(g, tx + 2, 22, 64, P.emberCoal, 'emissive_rune');
    stampEvenRuneBox(g, tx + 4, 22, 64, P.emberCoal, 'emissive_rune');
    stampEvenRuneBox(g, tx + 2, 22, 66, P.emberCoal, 'emissive_rune');
    stampEvenRuneBox(g, tx + 4, 22, 66, P.emberCoal, 'emissive_rune');
    stampEvenRuneBox(g, tx + 3, 24, 65, P.amberRuneHot, 'emissive_rune');
  }

  return finishDmProp(id, g, ctx);
}

// ============================================================================
// 3. dng_runic_seal_vault_doorway
//    Silver Spire Academy / Ancient Dense Pinewood
//    Occupied: x 2..101 (100 = 3.00m), y 0..107 (108 = 3.24m), z 2..41 (40 = 1.20m)
// ============================================================================
export function buildRunicSealVaultDoorway(ctx = {}) {
  const id = 'dng_runic_seal_vault_doorway';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'foliage',
    'forged_metal', 'glass', 'glaze', 'iron',
    'metal', 'stone',
  ];
  const g = makeDmGrid(104, 112, 44, mats, VOXEL_SIZE);
  const P = makeDmPalettes();
  const cx = 52;
  const cy = 52;

  // 1) Stepped pale-granite threshold & monumental portal base (y: 0..7, z: 2..41)
  boxSafe(g, 2, 0, 2, 101, 3, 41, P.graniteXZ, 'stone');
  boxSafe(g, 6, 4, 4, 97, 7, 35, P.graniteXZ, 'ashlar');
  // Front stepped entry stair lip
  boxSafe(g, 18, 4, 36, 85, 5, 38, P.graniteLight, 'ashlar');
  // Subtle pinewood moss clusters hugging outer pier corners
  boxSafe(g, 4, 4, 32, 9, 6, 37, P.pineMoss, 'foliage');
  boxSafe(g, 94, 4, 32, 99, 6, 37, P.pineMoss, 'foliage');
  boxSafe(g, 4, 4, 6, 9, 6, 11, P.pineMoss, 'foliage');
  boxSafe(g, 94, 4, 6, 99, 6, 11, P.pineMoss, 'foliage');
  // Threshold cerulean rune pavers (even 2x2)
  for (const rx of [28, 42, 60, 74]) {
    stampEvenRuneY(g, rx, 2, 39, P.ceruleanRune, 'emissive_rune');
  }

  // 2) Flanking octagonal guardian rune-pilasters & silver-spire finials
  for (const [px0, px1] of [[4, 17], [86, 99]]) {
    const pxMid = Math.floor((px0 + px1) / 2);
    boxSafe(g, px0, 8, 6, px1, 74, 31, P.graniteXY, 'ashlar');
    // Silver-bronze stepped collar bands
    for (const by of [16, 38, 60, 74]) {
      boxSafe(g, px0 - 1, by, 5, px1 + 1, by + 2, 32, P.silverBronze, 'metal');
    }
    // Recessed vertical cerulean rune lantern slit on front face (even 2x2)
    boxSafe(g, pxMid - 2, 22, 30, pxMid + 3, 56, 31, P.forgedCharcoal, 'forged_metal');
    for (let ry = 24; ry <= 52; ry += 4) {
      stampEvenRuneZ(g, pxMid, ry, 30, 32, P.ceruleanRune, 'emissive_rune');
    }
    // Tapered silver-spire finial rising cleanly from pilaster crown (y: 77..91)
    boxSafe(g, px0 + 2, 77, 10, px1 - 2, 81, 27, P.graniteLight, 'ashlar');
    boxSafe(g, px0 + 4, 82, 13, px1 - 4, 86, 24, P.silverBright, 'metal');
    boxSafe(g, px0 + 5, 87, 16, px1 - 5, 91, 21, P.brassBright, 'brass');
  }

  // 3) Monumental circular pale-granite portal frame drum (r = 34..47)
  drawRingZ(g, cx, cy, 6, 28, 33.5, 45.8, P.graniteXY, 'ashlar');
  // Stepped bevel outer silver-bronze surround collar
  drawRingZ(g, cx, cy, 28, 31, 35.5, 42.5, P.graniteLight, 'ashlar');
  drawRingZ(g, cx, cy, 4, 6, 35.5, 42.5, P.graniteDeep, 'ashlar');
  // Deeply chamfered inner metallic door jamb ring
  drawRingZ(g, cx, cy, 10, 31, 32.5, 35.5, P.silverBronze, 'metal');
  drawRingZ(g, cx, cy, 12, 29, 31.5, 32.8, P.brassDark, 'brass');

  // Trim bottom neatly at threshold y = 7 & crown astrolabe spire crest up to y = 107
  clearBoxSafe(g, 0, 0, 0, 103, 0, 43);
  boxSafe(g, 2, 0, 2, 101, 3, 41, P.graniteXZ, 'stone');
  boxSafe(g, 6, 4, 4, 97, 7, 35, P.graniteXZ, 'ashlar');
  boxSafe(g, 18, 4, 36, 85, 5, 38, P.graniteLight, 'ashlar');
  boxSafe(g, 4, 4, 32, 9, 6, 37, P.pineMoss, 'foliage');
  boxSafe(g, 94, 4, 32, 99, 6, 37, P.pineMoss, 'foliage');
  boxSafe(g, 4, 4, 6, 9, 6, 11, P.pineMoss, 'foliage');
  boxSafe(g, 94, 4, 6, 99, 6, 11, P.pineMoss, 'foliage');
  for (const rx of [28, 42, 60, 74]) {
    stampEvenRuneY(g, rx, 2, 39, P.ceruleanRune, 'emissive_rune');
  }

  // Crown astrolabe spire crest (y: 94..107)
  boxSafe(g, 42, 94, 10, 61, 99, 27, P.graniteLight, 'ashlar');
  boxSafe(g, 46, 100, 12, 57, 103, 25, P.silverBronze, 'metal');
  boxSafe(g, 49, 104, 15, 54, 107, 22, P.brassBright, 'brass');
  drawCylinderZ(g, cx, 98, 28, 30, 3.2, 3.2, P.cyanGlass, 'glass');

  // 12 radial silver-bronze keystone clamps & sapphire cabochons around the granite portal
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI * 2) / 12;
    const kx = cx + Math.cos(a) * 40.5;
    const ky = cy + Math.sin(a) * 40.5;
    if (ky < 12) continue;
    boxSafe(g, kx - 2, ky - 2, 29, kx + 2, ky + 2, 33, P.silverBright, 'metal');
    if (i % 2 === 0) {
      boxSafe(g, kx - 1, ky - 1, 33, kx + 1, ky + 1, 34, P.sapphireGlaze, 'glaze');
    } else {
      boxSafe(g, kx - 1, ky - 1, 32, kx + 1, ky + 1, 33, P.brass, 'brass');
    }
  }

  // 4) Circular double-leaf pale-granite & silver-bronze vault door (r <= 33)
  drawCylinderZ(g, cx, cy, 12, 22, 32.8, 32.8, P.graniteDoor, 'ashlar');
  // Recessed vertical double-leaf center seam dividing left & right heavy vault leaves
  clearBoxSafe(g, cx - 1, 20, 21, cx, 84, 22);
  boxSafe(g, cx - 1, 20, 19, cx, 84, 20, P.forgedCharcoal, 'forged_metal');
  // Silver-bronze double-leaf center astragal edge strips
  boxSafe(g, cx - 3, 21, 22, cx - 2, 83, 23, P.silverBright, 'metal');
  boxSafe(g, cx + 1, 21, 22, cx + 2, 83, 23, P.silverBright, 'metal');

  // Heavy radial silver-bronze door strengthening ribs on front face
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
    const x0 = cx + Math.cos(a) * 11;
    const y0 = cy + Math.sin(a) * 11;
    const x1 = cx + Math.cos(a) * 32;
    const y1 = cy + Math.sin(a) * 32;
    drawBeam6(g, [x0, y0, 23], [x1, y1, 23], 1.1, 1.1, P.bronze, 'brass');
  }

  // Three concentric glowing cerulean arcane ring-seals snapped onto even 2x2 voxels!
  // Front door face (z = 22..25)
  const stampEvenCircleSeal = (radius, z0, z1, colFn, skipCardinals = false) => {
    const steps = Math.max(48, Math.ceil(radius * 12));
    for (let i = 0; i < steps; i += 1) {
      const a = (i * Math.PI * 2) / steps;
      if (skipCardinals) {
        const deg = ((a * 180) / Math.PI + 360) % 90;
        if (deg < 9 || deg > 81) continue;
      }
      const rx = cx + Math.cos(a) * radius;
      const ry = cy + Math.sin(a) * radius;
      stampEvenRuneZ(g, rx, ry, z0, z1, colFn, 'emissive_rune');
    }
  };
  // Outer arcane seal ring (r = 28, interrupted by cardinal silver deadbolts)
  drawRingZ(g, cx, cy, 22, 23, 25.5, 30.5, P.forgedCharcoal, 'forged_metal');
  stampEvenCircleSeal(28, 22, 25, P.ceruleanRune, true);
  // Middle arcane seal ring (r = 19)
  drawRingZ(g, cx, cy, 22, 23, 17.0, 21.5, P.iron, 'iron');
  stampEvenCircleSeal(19, 22, 25, P.ceruleanRune, false);
  // Inner arcane seal ring (r = 11, bright icy-cerulean glow around medallion)
  drawRingZ(g, cx, cy, 22, 23, 9.2, 13.0, P.silverBronze, 'metal');
  stampEvenCircleSeal(11, 22, 25, P.ceruleanHot, false);

  // 4 cardinal heavy silver-bronze locking deadbolts locking the door to the frame
  for (const [dx, dy, bw, bh] of [
    [-29, 0, 6, 4], [29, 0, 6, 4],
    [0, -29, 4, 6], [0, 29, 4, 6],
  ]) {
    boxSafe(g, cx + dx - bw / 2, cy + dy - bh / 2, 22, cx + dx + bw / 2, cy + dy + bh / 2, 26, P.silverBright, 'metal');
    boxSafe(g, cx + dx - 1, cy + dy - 1, 26, cx + dx + 1, cy + dy + 1, 27, P.brassBright, 'brass');
  }

  // 5) Ornate central keyhole medallion boss (cx=52, cy=52, r=8, z: 22..29)
  drawCylinderZ(g, cx, cy, 22, 27, 7.6, 7.0, P.brass, 'brass');
  drawRingZ(g, cx, cy, 26, 28, 5.2, 7.4, P.silverBright, 'metal');
  // Four sapphire-glass compass inlays flanking medallion
  for (const [ox, oy] of [[0, 6], [0, -6], [6, 0], [-6, 0]]) {
    boxSafe(g, cx + ox - 1, cy + oy - 1, 28, cx + ox, cy + oy, 28, P.cyanGlass, 'glass');
  }
  // Recessed classic Zelda keyhole cavity carved 5 vox deep & even-aligned so LOD1 preserves it starkly!
  boxSafe(g, cx - 2, cy + 2, 24, cx + 1, cy + 3, 28, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, cx - 1, cy - 2, 24, cx, cy + 1, 28, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, cx - 2, cy - 4, 24, cx + 1, cy - 3, 28, P.forgedCharcoal, 'forged_metal');
  // Luminous cyan arcane keyhole backing spark recessed behind collar
  boxSafe(g, cx - 1, cy + 2, 22, cx, cy + 3, 23, P.ceruleanHot, 'emissive_rune');

  // 6) Rear elevation vault locking wheel, slide-bolts & matching seal ring (no flat back!)
  drawRingZ(g, cx, cy, 10, 12, 21.0, 26.0, P.iron, 'iron');
  stampEvenCircleSeal(23, 10, 11, P.ceruleanRune, true);
  // Heavy crossed horizontal & vertical forged locking slide-bolts
  boxSafe(g, 20, cy - 3, 9, 84, cy + 3, 12, P.forgedCharcoal, 'forged_metal');
  boxSafe(g, cx - 3, 20, 9, cx + 3, 84, 12, P.forgedCharcoal, 'forged_metal');
  // Central geared vault-release handwheel on rear face
  drawGearZ(g, cx, cy, 6, 8, 9.8, 8, 4, P.brassDark, P.silverBronze, 'brass', 'metal');
  drawCylinderZ(g, cx, cy, 5, 11, 2.6, 2.6, P.silverBright, 'metal');

  return finishDmProp(id, g, ctx);
}

export const MECHANISMS_A_BUILDERS = Object.freeze({
  dng_clockwork_pendulum_blade_arch: buildClockworkPendulumBladeArch,
  dng_pressure_plate_dart_wall_shrine: buildPressurePlateDartWallShrine,
  dng_runic_seal_vault_doorway: buildRunicSealVaultDoorway,
});
