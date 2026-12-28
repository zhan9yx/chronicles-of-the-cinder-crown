/**
 * @file src/content/packs/props_civic/military_camp_and_training/militaryCampB.js
 * Remaining 2 garrison & frontier defensive builders for `pack_military_camp_and_training`:
 *   4. mil_garrison_field_forge_wagon (~3.8m x 2.2m x 2.4m)
 *   5. mil_ironthorn_spiked_cheval_wall (~4.4m x 1.8m x 2.6m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel` fallbacks, zero static
 * fluids, strictly 6-connected spokes/chains/spikes/handles, grounded at y === 0.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawCap,
  drawCylinderX,
  drawCylinderY,
  drawOctSlab,
  drawWavingPennantX,
  finishMil,
  hash2,
  lerp,
  makeMilGrid,
  makeMilPalettes,
  setSafe,
  drawCageLantern,
} from './militaryCampA.js';

/**
 * Draw a spoked iron-rimmed wagon wheel oriented parallel to XY plane (facing +/-Z)
 * with flat ground contact at y = 0..1 when `cy === outerR`.
 */
function drawSpokedWheelZ(g, cx, cy, cz, outerR, thickness, P) {
  const halfT = Math.floor(thickness / 2);
  const ironInner = outerR - 1.25;
  const felloeInner = outerR - 3.1;
  // Iron tire & bent-wood felloe rim
  for (let dz = -halfT; dz <= halfT; dz += 1) {
    for (let dy = -outerR; dy <= outerR; dy += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > outerR + 0.15 || d < felloeInner) continue;
        // Flat wear tread at ground contact bottom ensures crisp y = 0..1 grounding
        if (cy + dy < 0) continue;
        const isTire = d >= ironInner;
        const isRivet = isTire && Math.abs(dz) === halfT && ((Math.round((Math.atan2(dy, dx) + Math.PI) * 3)) % 2 === 0);
        setSafe(
          g,
          cx + dx,
          cy + dy,
          cz + dz,
          isRivet ? P.ironDark : (isTire ? P.iron : P.oakXY),
          isTire ? 'iron' : 'timber'
        );
      }
    }
  }
  // Ensure rock-solid 2-vox ground contact footprint at bottom (y = 0..1)
  boxSafe(g, cx - 2, 0, cz - halfT, cx + 2, 1, cz + halfT, P.iron, 'iron');

  // 8 crisp 6-connected radial oak spokes from hub out into felloe
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    drawBeam6(
      g,
      [cx + Math.cos(ang) * 3.0, cy + Math.sin(ang) * 3.0, cz],
      [cx + Math.cos(ang) * (felloeInner + 0.8), cy + Math.sin(ang) * (felloeInner + 0.8), cz],
      1.0,
      0.85,
      P.oakLight,
      'timber'
    );
  }

  // Turned nave hub + protruding iron hub band & brass linchpin
  for (let dz = -halfT - 2; dz <= halfT + 2; dz += 1) {
    const hr = Math.abs(dz) >= halfT + 1 ? 2.6 : 3.8;
    const ir = Math.ceil(hr + 0.4);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= hr + 0.1) {
          const isBand = Math.abs(dz) === halfT;
          setSafe(g, cx + dx, cy + dy, cz + dz, isBand ? P.iron : P.oakDark, isBand ? 'iron' : 'timber');
        }
      }
    }
  }
  // Brass axle cap & linchpin
  const capZ = cz + (cz >= 48 ? halfT + 3 : -halfT - 3);
  setSafe(g, cx, cy, capZ, P.brassBright, 'brass');
  boxSafe(g, cx, cy - 2, capZ, cx, cy + 2, capZ, P.brass, 'brass');
}

// ============================================================================
// 4. mil_garrison_field_forge_wagon (~3.8m x 2.2m x 2.4m, vs = 0.025m)
//    Portable military campaign blacksmith cart on iron-rimmed spoked wheels
//    housing a brick-lined glowing coal forge hearth, double-handled leather
//    bellows, bolted field anvil & hanging smith's hammer.
// ============================================================================
export function buildGarrisonFieldForgeWagon(ctx = {}) {
  const id = 'mil_garrison_field_forge_wagon';
  const vs = 0.025;
  const mats = [
    'timber', 'endgrain', 'stone', 'tile', 'ashlar', 'iron',
    'forged_metal', 'brass', 'fur', 'fabric', 'glass', 'emissive_rune',
  ];
  const g = makeMilGrid(172, 102, 98, vs, mats);
  const P = makeMilPalettes();
  const cx = 86;
  const cz = 49;

  // Wagon deck spans x = 36..152 (116 vox = 2.9m bed + hitch shafts out to x = 4 -> total ~3.75m!)
  const bedX0 = 36;
  const bedX1 = 152;
  const bedZ0 = cz - 29; // 20
  const bedZ1 = cz + 29; // 78
  const deckY = 28;

  // Four spoked iron-rimmed wagon wheels (rear larger R=16 at x=132, front R=13 at x=60)
  const rearX = 132;
  const frontX = 60;
  drawSpokedWheelZ(g, rearX, 16, bedZ0 - 4, 16, 4, P);
  drawSpokedWheelZ(g, rearX, 16, bedZ1 + 4, 16, 4, P);
  drawSpokedWheelZ(g, frontX, 13, bedZ0 - 4, 13, 4, P);
  drawSpokedWheelZ(g, frontX, 13, bedZ1 + 4, 13, 4, P);

  // Solid axles, undercarriage reach beam, bolster turntable & rear stabilizing jack-legs
  boxSafe(g, rearX - 3, 14, bedZ0 - 5, rearX + 3, 18, bedZ1 + 5, P.oakDark, 'timber');
  boxSafe(g, frontX - 3, 11, bedZ0 - 5, frontX + 3, 15, bedZ1 + 5, P.oakDark, 'timber');
  // Iron axle straps
  boxSafe(g, rearX - 2, 18, bedZ0 + 3, rearX + 2, 26, bedZ0 + 7, P.iron, 'iron');
  boxSafe(g, rearX - 2, 18, bedZ1 - 7, rearX + 2, 26, bedZ1 - 3, P.iron, 'iron');
  boxSafe(g, frontX - 3, 15, cz - 7, frontX + 3, 25, cz + 7, P.oakDark, 'timber');
  drawCylinderY(g, frontX, 18, 26, cz, 9.0, P.ironDark, 'iron');
  // Longitudinal undercarriage reach spine + side chassis rails
  boxSafe(g, frontX - 6, 17, cz - 3, rearX + 6, 21, cz + 3, P.oakDark, 'timber');
  boxSafe(g, bedX0 + 4, 22, bedZ0 + 3, bedX1 - 4, 25, bedZ0 + 7, P.oakXY, 'timber');
  boxSafe(g, bedX0 + 4, 22, bedZ1 - 7, bedX1 - 4, 25, bedZ1 - 3, P.oakXY, 'timber');
  // Cross bolsters under deck
  for (const bx of [48, 72, 96, 120, 142]) {
    boxSafe(g, bx - 2, 23, bedZ0 + 2, bx + 2, 25, bedZ1 - 2, P.oakDark, 'timber');
  }
  // Undercarriage slung iron firewood / charcoal rack bolted directly up into deck (y=26) & cross bolsters
  for (const rz of [cz - 10, cz + 10]) {
    boxSafe(g, 80, 14, rz - 1, 110, 16, rz + 1, P.iron, 'iron');
    boxSafe(g, 80, 16, rz - 1, 82, deckY - 1, rz + 1, P.iron, 'iron');
    boxSafe(g, 108, 16, rz - 1, 110, deckY - 1, rz + 1, P.iron, 'iron');
  }
  boxSafe(g, 80, 14, cz - 10, 82, 16, cz + 10, P.iron, 'iron');
  boxSafe(g, 108, 14, cz - 10, 110, 16, cz + 10, P.iron, 'iron');
  // Dry split oak logs stacked neatly on underslung rack
  for (let i = 0; i < 4; i += 1) {
    drawCylinderX(g, 82, 108, 18, cz - 6 + i * 4, 1.8, (x, y, z) => (x <= 83 || x >= 107 ? P.endgrain(x, y, z) : P.oakXY(x, y, z)), 'timber');
  }
  drawCylinderX(g, 84, 106, 21, cz - 4, 1.7, P.oakDark, 'timber');
  drawCylinderX(g, 84, 106, 21, cz + 2, 1.7, P.oakDark, 'timber');

  // Heavy twin front hitch shafts (-X) sloping forward and grounded cleanly on timber prop stand
  for (const sz of [cz - 14, cz + 14]) {
    drawBeam6(g, [bedX0 + 6, 23, sz], [4, 21, sz + (sz < cz ? -2 : 2)], 1.8, 1.4, P.oakXY, 'timber');
    boxSafe(g, 3, 20, sz + (sz < cz ? -3 : 1), 6, 23, sz + (sz < cz ? -1 : 3), P.iron, 'iron');
  }
  // Hitch crossbar + grounded A-frame prop stand at x = 18
  boxSafe(g, 18, 19, cz - 18, 21, 22, cz + 18, P.oakDark, 'timber');
  drawBeam6(g, [20, 20, cz - 14], [20, 0, cz - 14], 1.6, 1.6, P.oakDark, 'timber');
  drawBeam6(g, [20, 20, cz + 14], [20, 0, cz + 14], 1.6, 1.6, P.oakDark, 'timber');
  boxSafe(g, 18, 0, cz - 18, 22, 2, cz + 18, P.oakDark, 'timber');
  // Rear drop-down stabilizer legs planted flush at y = 0 for hammering stability
  for (const sz of [bedZ0 + 5, bedZ1 - 5]) {
    boxSafe(g, bedX1 - 8, 0, sz - 2, bedX1 - 4, 26, sz + 2, P.oakDark, 'timber');
    boxSafe(g, bedX1 - 9, 0, sz - 3, bedX1 - 3, 2, sz + 3, P.iron, 'iron');
  }

  // Main oak wagon deck platform & low iron-strapped sideboards
  boxSafe(g, bedX0, deckY - 2, bedZ0, bedX1, deckY, bedZ1, P.oakXZ, 'timber');
  // Iron perimeter rim angles & rivet corner posts
  boxSafe(g, bedX0, deckY - 2, bedZ0, bedX1, deckY + 1, bedZ0 + 2, P.iron, 'iron');
  boxSafe(g, bedX0, deckY - 2, bedZ1 - 2, bedX1, deckY + 1, bedZ1, P.iron, 'iron');
  boxSafe(g, bedX0, deckY - 2, bedZ0, bedX0 + 2, deckY + 1, bedZ1, P.iron, 'iron');
  boxSafe(g, bedX1 - 2, deckY - 2, bedZ0, bedX1, deckY + 1, bedZ1, P.iron, 'iron');
  // Low paneled timber sideboards on front-left & rear rails (leaving open showcase access around anvil & hearth!)
  boxSafe(g, bedX0, deckY + 1, bedZ0, bedX0 + 2, deckY + 11, bedZ1, P.oakZY, 'timber');
  boxSafe(g, bedX0, deckY + 10, bedZ0, bedX0 + 3, deckY + 12, bedZ1, P.iron, 'iron');
  // Side tool rail along +Z sideboard between x = 86..144
  boxSafe(g, 88, deckY + 2, bedZ1, 144, deckY + 8, bedZ1 + 1, P.oakXY, 'timber');
  boxSafe(g, 88, deckY + 7, bedZ1 + 1, 144, deckY + 9, bedZ1 + 2, P.iron, 'iron');

  // 1. Brick-lined glowing coal forge hearth (center-left of bed: x = 56..102, z = cz-22..cz+19)
  const fx0 = 56;
  const fx1 = 102;
  const fz0 = cz - 22;
  const fz1 = cz + 19;
  // Ashlar plinth base & stout firebrick masonry walls
  boxSafe(g, fx0, deckY + 1, fz0, fx1, deckY + 6, fz1, P.graniteXY, 'ashlar');
  boxSafe(g, fx0, deckY + 7, fz0, fx1, deckY + 19, fz1, (x, y, z) => {
    const isSide = x === fx0 || x === fx1;
    return isSide ? P.firebrickZY(x, y, z) : P.firebrickXY(x, y, z);
  }, 'tile');
  // Carve recessed coal firebox basin inside the brick rim (open to front +Z & rear/top!)
  clearBoxSafe(g, fx0 + 5, deckY + 13, fz0 + 5, fx1 - 5, deckY + 20, fz1 - 4);
  // Lower front stoke lip notch so glowing coals shine brightly from front 3/4 view!
  clearBoxSafe(g, fx0 + 10, deckY + 15, fz1 - 4, fx1 - 10, deckY + 20, fz1);
  // Corner forged-iron tie straps & rivets wrapping brick forge
  for (const sx of [fx0, fx1]) {
    for (const sz of [fz0, fz1]) {
      boxSafe(g, sx - 1, deckY + 1, sz - 1, sx + 1, deckY + 21, sz + 1, P.iron, 'iron');
    }
  }
  boxSafe(g, fx0 - 1, deckY + 20, fz0 - 1, fx1 + 1, deckY + 21, fz0 + 4, P.sootBrick, 'tile');
  boxSafe(g, fx0 - 1, deckY + 20, fz0 - 1, fx0 + 4, deckY + 21, fz1 + 1, P.sootBrick, 'tile');
  boxSafe(g, fx1 - 4, deckY + 20, fz0 - 1, fx1 + 1, deckY + 21, fz1 + 1, P.sootBrick, 'tile');
  // Back firebrick heat shield wall rising behind coals
  boxSafe(g, fx0 + 2, deckY + 21, fz0 + 1, fx1 - 2, deckY + 34, fz0 + 6, P.sootBrick, 'tile');

  // Incandescent coal bed inside hearth (NO static magma fluid — pure stone charcoal + emissive_rune coals!)
  boxSafe(g, fx0 + 6, deckY + 13, fz0 + 6, fx1 - 6, deckY + 15, fz1 - 5, P.charcoal, 'stone');
  for (let z = fz0 + 7; z <= fz1 - 6; z += 1) {
    for (let x = fx0 + 7; x <= fx1 - 7; x += 1) {
      const dist = Math.hypot((x - (fx0 + fx1) * 0.5) / 14, (z - (fz0 + fz1) * 0.5) / 10);
      if (dist <= 1.05) {
        const mound = Math.round((1 - dist * 0.65) * 4.5);
        for (let dy = 0; dy <= mound; dy += 1) {
          const hot = dy >= 2 || dist < 0.55;
          setSafe(g, x, deckY + 15 + dy, z, hot ? P.coalGlow : P.charcoal, hot ? 'emissive_rune' : 'stone');
        }
      }
    }
  }
  // Glowing hot iron ingot billet pulled halfway into coals with protruding tongs handle
  drawBeam6(g, [fx0 + 19, deckY + 18, fz0 + 14], [fx0 + 33, deckY + 21, fz1 + 4], 1.1, 0.9, (x, y, z, t) => (t < 0.45 ? P.coalGlow(x, y, z) : P.iron(x, y, z)), 'forged_metal');

  // Sheet-iron corner stanchions & tapered smoke hood + short chimney flue (y = deckY+20 .. 98)
  for (const sx of [fx0 + 1, fx1 - 1]) {
    boxSafe(g, sx - 1, deckY + 20, fz0 + 2, sx + 1, deckY + 43, fz0 + 4, P.iron, 'iron');
    boxSafe(g, sx - 1, deckY + 20, fz1 - 4, sx + 1, deckY + 43, fz1 - 2, P.iron, 'iron');
  }
  // Tapered iron smoke hood hovering above hearth (3-vox wall thickness guarantees 100% 6-connected layers!)
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const hx0 = Math.round(lerp(fx0 - 1, fx0 + 13, t));
    const hx1 = Math.round(lerp(fx1 + 1, fx1 - 13, t));
    const hz0 = Math.round(lerp(fz0 - 1, fz0 + 8, t));
    const hz1 = Math.round(lerp(fz1 + 1, fz1 - 10, t));
    const hy = deckY + 42 + i;
    boxSafe(g, hx0, hy, hz0, hx1, hy, hz1, P.ironDark, 'iron');
    if (i < 13) clearBoxSafe(g, hx0 + 3, hy, hz0 + 3, hx1 - 3, hy, hz1 - 3);
  }
  // Brass rivet collar + square-to-round flue chimney + spark-arrestor rain cap
  const chX = Math.round((fx0 + fx1) * 0.5);
  const chZ = fz0 + 13;
  boxSafe(g, chX - 8, deckY + 56, chZ - 7, chX + 8, deckY + 58, chZ + 7, P.brass, 'brass');
  drawCylinderY(g, chX, deckY + 58, deckY + 67, chZ, 6.2, P.iron, 'iron');
  clearBoxSafe(g, chX - 3, deckY + 65, chZ - 3, chX + 3, deckY + 67, chZ + 3);
  for (const [ox, oz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
    boxSafe(g, chX + ox - 1, deckY + 67, chZ + oz - 1, chX + ox + 1, deckY + 71, chZ + oz + 1, P.iron, 'iron');
  }
  drawOctSlab(g, chX, deckY + 71, deckY + 72, chZ, 7, 7, 2, P.brassDark, 'brass');

  // 2. Double-handled accordion leather bellows mounted left of forge (-X side: x = 38..55)
  const blX0 = 38;
  const blX1 = 55;
  const blY = deckY + 21;
  // Stout oak saddle frame supporting bellows from deck
  boxSafe(g, blX0 + 1, deckY + 1, cz - 14, blX0 + 5, blY - 3, cz - 10, P.oakDark, 'timber');
  boxSafe(g, blX0 + 1, deckY + 1, cz + 8, blX0 + 5, blY - 3, cz + 12, P.oakDark, 'timber');
  boxSafe(g, blX0, blY - 4, cz - 14, blX1, blY - 1, cz + 12, P.oakXY, 'timber');
  // Teardrop accordion leather pleats between warm oak upper & lower paddle-boards
  for (let i = 0; i <= 17; i += 1) {
    const t = i / 17; // 0 = wide handle end (-X), 1 = nozzle tip (+X entering forge!)
    const x = blX0 + i;
    const hw = Math.max(2.0, lerp(11.5, 2.5, t));
    const hh = Math.max(1.8, lerp(8.0, 2.0, Math.pow(t, 0.85)));
    const irz = Math.ceil(hw);
    const isPleat = (i % 3 === 1);
    for (let dz = -irz; dz <= irz; dz += 1) {
      if (Math.abs(dz) > hw) continue;
      setSafe(g, x, blY + Math.round(hh), cz + dz, P.oakLight, 'timber');
      setSafe(g, x, blY - Math.round(hh * 0.6), cz + dz, P.oakDark, 'timber');
      if (Math.abs(dz) >= hw - 1.4 || i === 0) {
        for (let dy = -Math.round(hh * 0.6); dy <= Math.round(hh); dy += 1) {
          setSafe(g, x, blY + dy, cz + dz, isPleat ? P.leatherDark : P.leather, 'fur');
        }
      }
      // Brass tack rivets framing upper cheek-board edge
      if (i % 4 === 0 && Math.abs(Math.abs(dz) - hw) < 1.2) {
        setSafe(g, x, blY + Math.round(hh) + 1, cz + dz, P.brassBright, 'brass');
      }
    }
  }
  // Brass tuyere nozzle cone penetrating directly into brick forge hearth wall!
  drawCylinderX(g, 54, 62, blY, cz, 2.2, P.brass, 'brass');
  // Double-handled wooden pumping grips extending boldly off -X bellows tail
  drawBeam6(g, [blX0 + 2, blY + 7, cz - 7], [blX0 - 12, blY + 11, cz - 7], 1.2, 1.0, P.oakLight, 'timber');
  drawBeam6(g, [blX0 + 2, blY - 3, cz + 7], [blX0 - 12, blY - 1, cz + 7], 1.2, 1.0, P.oakLight, 'timber');
  // Crossgrip leather-wrapped handles + iron rocker yoke
  boxSafe(g, blX0 - 14, blY + 9, cz - 9, blX0 - 11, blY + 13, cz - 5, P.leatherTan, 'fur');
  boxSafe(g, blX0 - 14, blY - 3, cz + 5, blX0 - 11, blY + 1, cz + 9, P.leatherTan, 'fur');
  drawBeam6(g, [blX0 - 10, blY + 11, cz - 7], [blX0 - 10, blY + 18, cz], 0.9, 0.9, P.iron, 'iron');
  drawBeam6(g, [blX0 - 10, blY + 18, cz], [fx0, deckY + 38, cz], 0.9, 0.9, P.iron, 'iron');

  // 3. Bolted field anvil mounted on heavy iron-banded oak stump (+X deck: x = 126, z = cz + 9)
  const ax = 126;
  const az = cz + 9;
  drawCylinderY(g, ax, deckY + 1, deckY + 16, az, 8.2, (x, y, z) => (y >= deckY + 15 ? P.endgrain(x, y, z) : P.oakDark(x, y, z)), 'timber');
  drawCylinderY(g, ax, deckY + 4, deckY + 6, az, 8.8, P.iron, 'iron');
  drawCylinderY(g, ax, deckY + 13, deckY + 15, az, 8.8, P.iron, 'iron');
  // Bolted anvil base plate + flared feet + narrow waist + wide flat working face + tapered horn (bick)!
  boxSafe(g, ax - 8, deckY + 17, az - 5, ax + 8, deckY + 19, az + 5, P.ironDark, 'iron');
  // Anchor bolt heads
  for (const [bx, bz] of [[-7, -4], [7, -4], [-7, 4], [7, 4]]) {
    setSafe(g, ax + bx, deckY + 20, az + bz, P.brassBright, 'brass');
  }
  boxSafe(g, ax - 5, deckY + 20, az - 4, ax + 5, deckY + 25, az + 4, P.iron, 'iron');
  boxSafe(g, ax - 9, deckY + 26, az - 5, ax + 7, deckY + 30, az + 5, P.steel, 'forged_metal');
  boxSafe(g, ax - 9, deckY + 30, az - 5, ax + 7, deckY + 30, az + 5, P.steelBright, 'forged_metal');
  // Hardy hole recess + tapered bick horn projecting along +X
  clearBoxSafe(g, ax - 7, deckY + 30, az - 1, ax - 5, deckY + 30, az + 1);
  drawBeam6(g, [ax + 7, deckY + 28, az], [ax + 18, deckY + 29, az], 3.1, 0.75, P.steel, 'forged_metal');

  // Dry empty iron-bound wooden quench barrel bolted on rear-back corner (+X, -Z) — ZERO STATIC WATER!
  const bx = 136;
  const bz = cz - 16;
  for (let y = deckY + 1; y <= deckY + 21; y += 1) {
    const bulge = Math.sin(((y - deckY) / 21) * Math.PI) * 1.4;
    const r = 7.4 + bulge;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.1 && (y <= deckY + 2 || d >= r - 1.4)) {
          const isHoop = y === deckY + 4 || y === deckY + 12 || y === deckY + 19;
          setSafe(g, bx + dx, y, bz + dz, isHoop ? P.iron : P.oakXY, isHoop ? 'iron' : 'timber');
        }
      }
    }
  }

  // 4. Hanging smith's cross-peen hammer, iron tongs & spare horseshoes on +Z sideboard tool rail!
  const railZ = bedZ1 + 3;
  // Cross-peen smith's hammer hanging prominently from brass hook at x = 104
  boxSafe(g, 103, deckY + 7, bedZ1 + 1, 105, deckY + 9, railZ + 1, P.brassBright, 'brass');
  drawBeam6(g, [104, deckY + 7, railZ], [104, deckY - 8, railZ], 0.9, 0.9, P.oakLight, 'timber');
  boxSafe(g, 99, deckY - 8, railZ - 1, 109, deckY - 4, railZ + 2, P.steelBright, 'forged_metal');
  boxSafe(g, 100, deckY - 7, railZ - 1, 108, deckY - 5, railZ + 1, P.ironDark, 'iron');
  // Blacksmith tongs hanging beside hammer at x = 119
  boxSafe(g, 118, deckY + 7, bedZ1 + 1, 120, deckY + 9, railZ + 1, P.brassBright, 'brass');
  drawBeam6(g, [119, deckY + 7, railZ], [116, deckY - 9, railZ + 1], 0.8, 0.7, P.steel, 'forged_metal');
  drawBeam6(g, [119, deckY + 7, railZ], [122, deckY - 9, railZ + 1], 0.8, 0.7, P.steel, 'forged_metal');
  // Spare U-shaped forged iron horseshoe hanging at x = 133 (dense 6-connected arc)
  boxSafe(g, 132, deckY + 7, bedZ1 + 1, 134, deckY + 9, railZ + 1, P.brassBright, 'brass');
  let prevHs = null;
  for (let a = 0; a <= 16; a += 1) {
    const ang = lerp(-Math.PI * 0.2, Math.PI * 1.2, a / 16);
    const cur = [133 + Math.cos(ang) * 3.2, deckY + 2 + Math.sin(ang) * 3.8, railZ + 1];
    if (prevHs) drawBeam6(g, prevHs, cur, 0.75, 0.75, P.steelBright, 'forged_metal');
    prevHs = cur;
  }

  // Lean iron bar stock neatly against hearth side!
  drawBeam6(g, [112, deckY + 1, fz0 + 4], [107, deckY + 26, fz0 + 2], 0.9, 0.8, P.ironDark, 'iron');
  drawBeam6(g, [116, deckY + 1, fz0 + 5], [110, deckY + 24, fz0 + 3], 0.8, 0.75, P.steel, 'forged_metal');

  // Hanging brass campaign lantern off the front-right forge hood corner bracket
  const lanX = fx1 + 4;
  const lanZ = fz1 + 1;
  boxSafe(g, fx1, deckY + 41, fz1 - 2, lanX + 1, deckY + 43, lanZ + 1, P.iron, 'iron');
  drawCageLantern(g, lanX, deckY + 41, lanZ, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.brass,
    frameMat: 'brass',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.warmGlass,
    glowFn: P.warmGlow,
  });

  // Compact coiled tool canvas apron/tarp bundle on rear-left corner
  boxSafe(g, bedX0 + 4, deckY + 1, bedZ0 + 5, bedX0 + 14, deckY + 5, bedZ0 + 17, P.burlap, 'fabric');

  return finishMil(id, g, ctx);
}

// ============================================================================
// 5. mil_ironthorn_spiked_cheval_wall (~4.4m x 1.8m x 2.6m, vs = 0.025m)
//    Northern frontier defensive timber-and-forged-iron rampart section with
//    angled outward iron-tipped log spikes, rear timber firing step, bolted
//    Ironthorn tower shield & blue-teal watch torch bracket.
// ============================================================================
export function buildIronthornSpikedChevalWall(ctx = {}) {
  const id = 'mil_ironthorn_spiked_cheval_wall';
  const vs = 0.025;
  const mats = [
    'timber', 'endgrain', 'stone', 'ashlar', 'iron', 'forged_metal',
    'metal', 'brass', 'silk', 'snow', 'foliage', 'emissive_rune',
  ];
  const g = makeMilGrid(186, 112, 86, vs, mats);
  const P = makeMilPalettes();
  const cx = 93;
  const wallZ = 34; // rampart core sits at z = 28..40; spikes jut outward +Z to ~78; rear firing step spans -Z to ~8!

  // Grounded stone-rubble & organic wind-packed snowdrift berm (zero static confetti noise!)
  boxSafe(g, cx - 86, 0, 5, cx + 86, 4, wallZ + 28, (x, y, z) => {
    const isOuter = z > wallZ + 15 || z < 12;
    const drift = Math.sin(x * 0.085 + 0.6) + Math.cos(z * 0.2) * 0.75 + Math.sin((x - z) * 0.04) * 0.5;
    if (isOuter && y >= 3 && drift > 0.35) return P.snow(x, y, z);
    if (isOuter && y >= 2 && drift > 0.85) return P.snowShade(x, y, z);
    return P.graniteXY(x, y, z);
  }, 'stone');
  // Dressed ashlar foundation curb along front glacis & frost moss tufts
  boxSafe(g, cx - 84, 4, wallZ - 8, cx + 84, 10, wallZ + 8, P.graniteDark, 'ashlar');
  for (const [mx, mz, mr] of [
    [cx - 72, wallZ + 16, 3.2], [cx + 68, wallZ + 17, 3.0], [cx - 12, wallZ + 19, 2.8], [cx + 28, wallZ + 18, 2.6],
  ]) {
    drawCap(g, mx, 4, mz, mr, P.snow, 'snow');
    drawCap(g, mx + 2, 4, mz - 2, mr * 0.65, P.moss, 'foliage');
  }

  // Main heavy dark-pine vertical palisade timber rampart wall (x = cx-80 .. cx+80)
  for (let x = cx - 80; x <= cx + 80; x += 6) {
    // Tall flank watch-posts on far left (cx-76) & far right (cx+56) rising higher for dramatic silhouette!
    const isTallLeft = x >= cx - 78 && x <= cx - 70;
    const isTallRight = x >= cx + 52 && x <= cx + 60;
    const isEmbrasure = (x >= cx - 44 && x <= cx - 32) || (x >= cx + 10 && x <= cx + 22);
    const hBase = isTallLeft ? 94 : (isTallRight ? 92 : (isEmbrasure ? 46 : 62));
    const hJitter = isTallLeft || isTallRight ? 0 : Math.round((hash2(x, wallZ, 23) - 0.5) * 6);
    const topY = hBase + hJitter;

    // Thick 5-vox cylindrical pine log column anchored deep into stone plinth
    const lx = x + 3;
    drawCylinderY(g, lx, 4, topY - 4, wallZ, 3.4, (ax, ay, az) => {
      if (ay >= topY - 5) return P.endgrainDark(ax, ay, az);
      return ((x / 6) & 1) === 0 ? P.pineDark(ax, ay, az) : P.pineFrost(ax, ay, az);
    }, 'timber');
    // Tapered sharpened point crown on top of palisade logs
    drawBeam6(g, [lx, topY - 4, wallZ], [lx, topY + 2, wallZ], 2.9, 0.85, P.endgrain, 'endgrain');
    // Frost snow dusting on shoulders of palisade spikes
    if (!isTallLeft && !isTallRight && hash2(x, 3, 79) > 0.32) {
      drawCap(g, lx, topY - 3, wallZ - 1, 2.2, P.snow, 'snow');
    }
    // Forged-iron finial collar atop tall flank watch-posts
    if (isTallLeft || isTallRight) {
      boxSafe(g, lx - 4, topY - 8, wallZ - 4, lx + 4, topY - 5, wallZ + 4, P.iron, 'iron');
      drawBeam6(g, [lx, topY + 1, wallZ], [lx, topY + 10, wallZ], 1.5, 0.35, P.steel, 'forged_metal');
    }
  }

  // Twin heavy horizontal bolted oak waling beams bracing palisade front & rear
  for (const wy of [22, 44]) {
    boxSafe(g, cx - 81, wy, wallZ - 6, cx + 81, wy + 5, wallZ - 3, P.oakDark, 'timber');
    boxSafe(g, cx - 81, wy, wallZ + 3, cx + 81, wy + 5, wallZ + 6, P.oakDark, 'timber');
    // Heavy blackiron strapping bands & brass carriage bolt studs across walers
    for (let sx = cx - 72; sx <= cx + 72; sx += 24) {
      boxSafe(g, sx - 2, wy - 1, wallZ + 6, sx + 2, wy + 6, wallZ + 7, P.ironDark, 'iron');
      setSafe(g, sx, wy + 1, wallZ + 8, P.metal, 'metal');
      setSafe(g, sx, wy + 4, wallZ + 8, P.metal, 'metal');
    }
  }
  // Crenellated timber cap rails flanking embrasure firing gaps + light snow capping
  for (const [rx0, rx1] of [[cx - 68, cx - 45], [cx - 30, cx + 8], [cx + 24, cx + 50], [cx + 62, cx + 81]]) {
    boxSafe(g, rx0, 56, wallZ - 5, rx1, 59, wallZ + 5, P.oakDark, 'timber');
    boxSafe(g, rx0 + 1, 60, wallZ - 4, rx1 - 1, 61, wallZ + 4, P.snow, 'snow');
  }

  // Front double-tier angled outward iron-tipped log spikes (cheval-de-frise!)
  // Heavy iron-bound spine axles projecting at +Z from lower glacis & mid breastwork
  const lowerSpineZ = wallZ + 12;
  const upperSpineZ = wallZ + 9;
  boxSafe(g, cx - 78, 13, lowerSpineZ - 2, cx + 78, 17, lowerSpineZ + 2, P.oakDark, 'timber');
  boxSafe(g, cx - 78, 36, upperSpineZ - 2, cx + 78, 40, upperSpineZ + 2, P.oakDark, 'timber');
  // Sturdy horizontal iron-collared brackets locking both spine axles straight back into the wall
  for (let bx = cx - 68; bx <= cx + 68; bx += 22) {
    boxSafe(g, bx - 2, 12, wallZ + 2, bx + 2, 18, lowerSpineZ + 3, P.iron, 'iron');
    boxSafe(g, bx - 2, 35, wallZ + 2, bx + 2, 41, upperSpineZ + 3, P.iron, 'iron');
    // Grounded angled toe-brace anchoring lower spine onto stone berm
    drawBeam6(g, [bx, 4, wallZ + 18], [bx, 15, lowerSpineZ], 1.5, 1.4, P.oakDark, 'timber');
  }

  // Bristling angled outward iron-tipped spikes (r >= 1.4 shafts for razor LOD1 survival!)
  for (let sx = cx - 74; sx <= cx + 74; sx += 12) {
    // Skip blocking directly in front of the Ironthorn tower shield mount (cx - 18 .. cx - 6) on upper tier
    const nearShield = sx >= cx - 24 && sx <= cx + 2;
    // Lower tier: alternates forward-low (anti-infantry) & forward-rising (anti-cavalry)
    const upL = ((Math.round((sx - cx) / 12)) & 1) === 0;
    const tipYL = upL ? 29 : 8;
    const tipZL = lowerSpineZ + (upL ? 20 : 18);
    drawBeam6(g, [sx, 15, lowerSpineZ - 3], [sx, tipYL - (upL ? 5 : -2), tipZL - 8], 1.6, 1.25, P.pineFrost, 'timber');
    drawBeam6(g, [sx, tipYL - (upL ? 5 : -2), tipZL - 8], [sx, tipYL, tipZL], 1.4, 0.45, P.steel, 'forged_metal');
    // Iron socket collar where spike blade seats into log shaft
    drawCap(g, sx, tipYL - (upL ? 5 : -2), tipZL - 8, 1.7, P.ironDark, 'iron');

    // Upper tier: menacing downward/forward angled chevaux-de-frise spikes
    if (!nearShield) {
      const tipYU = 48;
      const tipZU = upperSpineZ + 22;
      drawBeam6(g, [sx + 5, 38, upperSpineZ - 3], [sx + 5, tipYU - 3, tipZU - 9], 1.5, 1.2, P.pineDark, 'timber');
      drawBeam6(g, [sx + 5, tipYU - 3, tipZU - 9], [sx + 5, tipYU, tipZU], 1.35, 0.45, P.steelBright, 'forged_metal');
      drawCap(g, sx + 5, tipYU - 3, tipZU - 9, 1.6, P.ironDark, 'iron');
    }
  }

  // Rear timber firing step / fighting catwalk (-Z face: z = 12..28, y = 24..27)
  boxSafe(g, cx - 78, 24, 12, cx + 78, 26, wallZ - 4, P.oakXZ, 'timber');
  // Snow frosting along rear outer plank lip
  boxSafe(g, cx - 76, 27, 12, cx - 22, 27, 15, P.snowShade, 'snow');
  // Heavy vertical oak stanchions + diagonal rear knee-braces supporting firing step
  for (let px = cx - 74; px <= cx + 74; px += 24) {
    boxSafe(g, px - 2, 4, 12, px + 2, 25, 16, P.oakDark, 'timber');
    drawBeam6(g, [px, 4, 13], [px, 24, wallZ - 5], 1.5, 1.4, P.oakDark, 'timber');
    boxSafe(g, px - 2, 23, 12, px + 2, 26, 17, P.iron, 'iron');
  }
  // 3-step timber access stair/block mounted cleanly at rear-left corner (cx - 66 .. cx - 44)
  for (let st = 0; st < 3; st += 1) {
    const sy = 4 + (st + 1) * 5;
    boxSafe(g, cx - 64 + st * 4, 4, 10, cx - 46 + st * 4, sy, 18, P.oakXY, 'timber');
  }
  // Rear garrison spear-bundle & bolted oak supply crate resting cleanly on firing step/ground
  boxSafe(g, cx + 38, 27, 16, cx + 56, 37, 27, P.oakXY, 'timber');
  boxSafe(g, cx + 38, 36, 16, cx + 56, 38, 27, P.oakDark, 'timber');
  boxSafe(g, cx + 40, 27, 15, cx + 42, 38, 28, P.iron, 'iron');
  boxSafe(g, cx + 52, 27, 15, cx + 54, 38, 28, P.iron, 'iron');
  // Leaning iron-tipped garrison spears behind right embrasure
  for (let i = 0; i < 3; i += 1) {
    const sx = cx + 22 + i * 3;
    drawBeam6(g, [sx, 27, 16], [sx + 1, 66 + (i % 2) * 3, wallZ - 6], 0.85, 0.75, P.oakLight, 'timber');
    drawBeam6(g, [sx + 1, 66 + (i % 2) * 3, wallZ - 6], [sx + 1, 73 + (i % 2) * 3, wallZ - 6], 0.9, 0.35, P.steelBright, 'forged_metal');
  }

  // Bolted Ironthorn heraldic tower shield / pavise on center-left outer wall (+Z face)
  const shX = cx - 11;
  const shZ = wallZ + 8;
  for (let dy = -16; dy <= 15; dy += 1) {
    const hw = dy < -4 ? Math.max(2, Math.round(10.5 * ((dy + 16) / 12))) : 10;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const curveZ = Math.round((1 - (dx / 11) * (dx / 11)) * 2.5);
      const isRim = Math.abs(dx) >= hw - 1 || dy >= 14 || dy <= -15;
      // Jagged crimson Ironthorn chevron/thorn emblem across charcoal-slate field
      const isThorn =
        (Math.abs(dx) <= 1 && dy >= -10 && dy <= 10) ||
        (Math.abs(Math.abs(dx) - Math.max(0, 7 - Math.abs(dy - 2))) <= 1 && dy >= -5 && dy <= 9) ||
        (Math.abs(dy + 4) <= 1 && Math.abs(dx) <= 5);
      const isRivet = isRim && ((dx + dy) % 6 === 0);
      const col = isRivet
        ? P.brassBright
        : (isRim ? P.ironDark : (isThorn ? P.crimsonBright : P.targetDark));
      const mat = isRivet ? 'brass' : (isRim ? 'forged_metal' : 'silk');
      setSafe(g, shX + dx, 41 + dy, shZ + curveZ, col, mat);
      setSafe(g, shX + dx, 41 + dy, shZ + curveZ - 1, P.oakDark, 'timber');
    }
  }
  // Heavy iron mounting bolts & compact forged boss fixing tower shield without hiding crimson thorn emblem
  boxSafe(g, shX - 9, 43, wallZ + 3, shX + 9, 46, shZ + 1, P.iron, 'iron');
  boxSafe(g, shX - 1, 41, shZ + 2, shX + 1, 43, shZ + 3, P.brassBright, 'brass');

  // Blue-teal Ironthorn watch torch bracket mounted boldly on tall right watch-post!
  const tx = cx + 56;
  const tz = wallZ + 14;
  // Curved forged-iron wall sconce arm + diagonal brace projecting forward from tall watch-post
  boxSafe(g, tx - 3, 66, wallZ + 2, tx + 3, 74, wallZ + 6, P.ironDark, 'iron');
  drawBeam6(g, [tx, 71, wallZ + 4], [tx, 71, tz], 1.5, 1.4, P.iron, 'iron');
  drawBeam6(g, [tx, 58, wallZ + 4], [tx, 70, tz - 1], 1.2, 1.1, P.ironDark, 'iron');
  // Iron-caged flared watch-fire brazier basket
  drawOctSlab(g, tx, 68, 70, tz, 4, 4, 1, P.ironDark, 'iron');
  drawOctSlab(g, tx, 71, 74, tz, 5, 5, 2, P.iron, 'iron');
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [-5, 0], [5, 0], [0, -5], [0, 5]]) {
    boxSafe(g, tx + ox, 71, tz + oz, tx + ox, 79, tz + oz, P.ironDark, 'iron');
  }
  boxSafe(g, tx - 5, 78, tz - 5, tx + 5, 79, tz + 5, P.iron, 'iron');
  clearBoxSafe(g, tx - 3, 78, tz - 3, tx + 3, 79, tz + 3);
  // Vivid northern blue-teal watchfire tongues (emissive_rune!)
  drawOctSlab(g, tx, 74, 78, tz, 3, 3, 1, P.tealGlow, 'emissive_rune');
  drawBeam6(g, [tx, 77, tz], [tx, 89, tz + 1], 2.5, 0.7, P.tealGlow, 'emissive_rune');
  drawBeam6(g, [tx - 2, 76, tz + 1], [tx - 3, 85, tz + 2], 1.5, 0.5, P.tealGlass, 'emissive_rune');
  drawBeam6(g, [tx + 2, 76, tz - 1], [tx + 3, 84, tz - 1], 1.4, 0.5, P.tealGlass, 'emissive_rune');

  // Tattered Ironthorn slate-and-crimson swallowtail pennant flying off tall left watch-post!
  drawWavingPennantX(g, {
    xHoist: cx - 72,
    dir: 1,
    length: 30,
    yTop: 88,
    yBot: 72,
    cz: wallZ + 2,
    thickness: 2,
    swayFn: (u) => Math.sin(u * Math.PI * 2.1) * 1.8,
    cellFn: (u, v) => {
      if (u > 0.65 && Math.abs(v - 0.5) < (u - 0.65) * 1.45) return null;
      const isEdge = v < 0.16 || v > 0.84;
      const isStripe = Math.abs(v - 0.5) < 0.12 && u < 0.7;
      return {
        color: isEdge ? P.crimsonBright : (isStripe ? P.crimsonBright : P.warCharcoal),
        mat: 'silk',
      };
    },
  });

  return finishMil(id, g, ctx);
}

export const MILITARY_CAMP_B_BUILDERS = Object.freeze({
  mil_garrison_field_forge_wagon: buildGarrisonFieldForgeWagon,
  mil_ironthorn_spiked_cheval_wall: buildIronthornSpikedChevalWall,
});
