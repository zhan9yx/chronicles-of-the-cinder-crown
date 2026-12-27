/**
 * @file src/content/packs/fauna/faction_drow_and_sunken_bell/sunkenBellOrder.js
 * Three museum-grade articulated humanoid archetypes for the Sunken Bell Plague Order
 * (`mistfen_willow_mire`, `skeleton_sunken_crypt_camp`):
 *   4. `cfam_sunken_bell_penitent` (T1, ~1.73m, drawCalls <= 16)
 *   5. `cfam_sunken_bell_censer_monk` (T2, ~1.83m, drawCalls <= 16)
 *   6. `cfam_sunken_bell_drowned_warden` (T3, ~1.94m, drawCalls <= 16)
 *
 * Pure zero-engine data module using strict canonical non-matte materials only.
 */

import {
  DEFAULT_VOXEL_SIZE,
  createFactionAssetEntry,
  createHumanoidMotionFit,
  createHumanoidMotionLimits,
  hash3,
  paint,
  sculptBelfryCageHelm,
  sculptBellBody,
  sculptCenserCage,
  sculptHumanoidEyes,
} from './drowBellBuilders.js';

// Shared Sunken Bell peat-moss, verdigris bronze, corroded iron, and pale-teal soul-flame palette
const peatCloth = paint('silk', 0x3b4231, { variance: 0.08 });
const peatDark = paint('silk', 0x262b21, { variance: 0.07 });
const peatSilt = paint('fur', 0x2a271f, { variance: 0.08 });
const mossLush = paint('fur', 0x4f6d31, { variance: 0.09 });
const mossDark = paint('fur', 0x334721, { variance: 0.08 });
const mossGlow = paint('glaze', 0x62e8ab, { variance: 0.08 });
const mossGlowHot = 0xb8ffde;
const bronzeAged = paint('metal', 0x997945, { variance: 0.09 });
const bronzeDark = paint('metal', 0x685130, { variance: 0.08 });
const verdigris = paint('metal', 0x4d9989, { variance: 0.09 });
const verdigrisPale = paint('metal', 0x70b8a8, { variance: 0.08 });
const bogIron = paint('metal', 0x444947, { variance: 0.08 });
const bogIronRust = paint('metal', 0x70462e, { variance: 0.09 });
const ropeHemp = paint('fur', 0x78674a, { variance: 0.07 });
const ashBone = paint('plaster', 0x9aa08c, { variance: 0.07 });
const soulFlame = paint('glaze', 0x68f0e2, { variance: 0.08 });
const soulFlameHot = 0xc8fff9;

const BELL_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.036,
  lateral: 0.026,
  counter: 0.078,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.34,
  breath: 0.009,
  curiosity: 0.16,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.36,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.4, nightGlow: 0.72, moodTint: 'teal' }),
});

/* ============================================================================
 * 4. T1 Sunken Bell Penitent (`cfam_sunken_bell_penitent`, ~1.73m = 115 vox)
 * Draw call budget: 12 bones + 3 accents = 15 drawCalls (<= 16)
 *   - pelvis: fabric
 *   - spine: fabric
 *   - chest: fabric (+ brass heavy abbey hand-bell + iron diagonal cross-chain)
 *   - head: fabric (+ eye_cornea ghostly pale-teal eyes)
 *   - arm_L/R_upper: fabric
 *   - arm_L/R_lower: fabric
 *   - leg_L/R_upper: fabric
 *   - leg_L/R_lower: fur
 * ============================================================================ */
function sculptBellPenitent(part) {
  // Pelvis [0, 56, 0]: frayed tattered swamp pilgrim robe skirt with mud-darkened ragged hem
  part('pelvis', 'root', [0, 56, 0], [-14, 18, -12], [14, 62, 12], ({ loftY, line6, box }) => {
    loftY(
      [
        [24, 0, -0.5, 11.4, 8.8, 2.2],
        [36, 0, -0.3, 10.2, 7.8, 2.2],
        [49, 0, 0.0, 9.0, 6.6, 2.3],
        [60, 0, 0.0, 7.8, 5.6, 2.2],
      ],
      (x, y, z) => {
        const ang = Math.atan2(z, x);
        const jag = Math.round(2.4 + 1.5 * Math.sin(ang * 7) + 0.9 * Math.cos(ang * 11));
        if (y < 24 + jag) return null;
        if (y <= 31) return peatSilt(x, y, z);
        if (y <= 38 && hash3(x, y, z, 19) > 0.62) return mossDark(x, y, z);
        return hash3(x, y, z, 37) > 0.72 ? peatDark(x, y, z) : peatCloth(x, y, z);
      },
      'fabric',
      {
        hollowWall: 2.0,
        pleat: 0.45,
        pleatFreq: 7,
        openBack: (dx, y, dz) => dz > 3 && y < 38 && Math.abs(dx) < 3,
      }
    );
    // Solid seat plug so skirt interior never leaks daylight
    loftY(
      [
        [52, 0, 0, 7.8, 5.5, 2.2],
        [60, 0, 0, 7.4, 5.2, 2.2],
      ],
      peatDark,
      'fabric'
    );
    // Hanging hemp rope belt tails trailing from hip
    line6([-6, 59, 6], [-7, 41, 7], ropeHemp, 'fabric', 0.55);
    box(-7, 40, 7, -6, 42, 8, mossDark, 'fabric');
    line6([5, 59, 6], [6, 46, 7], ropeHemp, 'fabric', 0.55);
  }, 'fabric');

  // Spine [0, 61, 0]: sodden pilgrim tunic waist with knotted hemp cincture
  part('spine', 'pelvis', [0, 61, 0], [-11, 58, -9], [11, 74, 10], ({ loftY, line6, point }) => {
    loftY(
      [
        [59, 0, 0, 8.2, 5.8, 2.3],
        [67, 0, 0, 7.8, 5.6, 2.3],
        [73, 0, 0.2, 8.8, 6.0, 2.3],
      ],
      (x, y, z) => {
        if (y >= 59 && y <= 62) return ropeHemp(x, y, z);
        return hash3(x, y, z, 29) > 0.7 ? peatDark(x, y, z) : peatCloth(x, y, z);
      },
      'fabric'
    );
    // Lower diagonal chain stub anchoring upper chest bell strap to right hip
    line6([5, 62, 6], [2, 72, 7], bogIron, 'fabric', 0.65);
    point(5, 61, 6, verdigris, 'fabric');
  }, 'fabric');

  // Chest [0, 73, 0]: sodden peat-moss cowl mantle + HEAVY VERDIGRIS-BRONZE ABBEY HAND-BELL chained across chest!
  part('chest', 'spine', [0, 73, 0], [-15, 69, -12], [15, 97, 16], ({ loftY, box, line6, chain6, point, ellipsoid }) => {
    loftY(
      [
        [71, 0, 0, 9.4, 7.0, 2.3],
        [81, 0, 0.4, 10.8, 7.6, 2.3],
        [89, 0, 0.6, 11.2, 7.2, 2.3],
        [94, 0, 0.5, 5.0, 4.6, 2.0],
      ],
      (x, y, z) => {
        if (y >= 90) return peatDark(x, y, z);
        return hash3(x, y, z, 53) > 0.68 ? mossDark(x, y, z) : peatCloth(x, y, z);
      },
      'fabric'
    );
    // Draped sodden peat-moss pilgrim shoulder mantle (uneven mossy scallops)
    for (let y = 74; y <= 92; y += 1) {
      const t = (y - 74) / 18;
      const rx = 12.6 - t * 3.0;
      const rz = 8.2 - t * 1.4;
      for (let dz = -9; dz <= 9; dz += 1) {
        for (let dx = -13; dx <= 13; dx += 1) {
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.05 || d < 0.78) continue;
          const ang = Math.atan2(dz, dx);
          const jag = Math.round(1.6 + 1.1 * Math.sin(ang * 6) + 0.7 * Math.cos(ang * 9));
          if (y < 74 + jag) continue;
          const isMoss = y <= 78 || (dx < -4 && y >= 85) || hash3(dx, y, dz, 41) > 0.76;
          point(dx, y, dz - 0.3, isMoss ? mossLush(dx, y, dz) : peatCloth(dx, y, dz), 'fabric');
        }
      }
    }
    // Dripping moss tufts over shoulder & back
    for (const [mx, my, mz] of [[-9, 89, 2], [-10, 88, -3], [8, 89, -4], [0, 87, -8]]) {
      line6([mx, my, mz], [mx, my - 6, mz], mossLush, 'fabric', 0.85);
    }

    // HEAVY VERDIGRIS-BRONZE ABBEY HAND-BELL slung prominently across chest (rich warm bronze contrast)!
    sculptBellBody({ box, point, line6, ellipsoid }, 0, 72, 10, {
      height: 12,
      topR: 2.5,
      mouthR: 5.2,
      bronzeColor: (x, y, z) => (Math.sin(x * 0.7 + y * 0.4) > 0.15 ? 0xbd954e : bronzeAged(x, y, z)),
      patinaColor: verdigris,
      bellMat: 'brass',
      ironColor: bogIron,
      ironMat: 'iron',
    });

    // Heavy 6-connected diagonal IRON CHAINS suspending the bell across both shoulders and down to waist!
    chain6([-8, 91, 2], [0, 86, 10], 2.0, bogIron, 'iron', { segments: 10, radius: 0.7, bulgeZ: 1.5 });
    chain6([0, 86, 10], [8, 71, 6], 1.5, bogIron, 'iron', { segments: 10, radius: 0.65, bulgeZ: 1.0 });
    chain6([8, 90, 2], [1, 85, 10], 1.8, bogIronRust, 'iron', { segments: 9, radius: 0.6, bulgeZ: 1.2 });
    // Rear shoulder-to-shoulder chain brace
    chain6([-8, 91, 2], [-7, 88, -7], 0.5, bogIron, 'iron', { segments: 6, radius: 0.6 });
    chain6([-7, 88, -7], [7, 88, -7], 3.0, bogIron, 'iron', { segments: 12, radius: 0.65, bulgeZ: -1.2 });
    chain6([7, 88, -7], [8, 90, 2], 0.5, bogIron, 'iron', { segments: 6, radius: 0.6 });
  }, 'fabric');

  // Head [0, 93, 0.8]: deep overhanging sodden peat-moss hooded cowl + shadowed gaunt face + ghostly pale-teal eyes
  part('head', 'chest', [0, 93, 0.8], [-11, 90, -13], [11, 117, 11], ({ loftY, box, line6, point, ellipsoid }) => {
    loftY(
      [
        [91, 0, 0.5, 3.6, 3.6, 2.0],
        [96, 0, 1.0, 4.4, 4.6, 2.1],
        [102, 0, 1.2, 5.1, 5.2, 2.1],
        [108, 0, 0.8, 5.2, 5.4, 2.0],
      ],
      (x, y, z) => (z <= 1 ? peatDark(x, y, z) : ashBone(x, y, z)),
      'fabric'
    );
    // Faint ghostly pale-teal pilgrim eyes glowing softly inside deep cowl shadow
    sculptHumanoidEyes({ box, point }, {
      eyeX: 3,
      eyeY: 101,
      eyeZ: 6,
      irisColor: 0x70f0e0,
      catchColor: 0xdcfffb,
      lashColor: 0x1a1e18,
      lidColor: 0x262b21,
      eyeMat: 'eye_cornea',
      lidMat: 'fabric',
      height: 2,
      width: 2,
      glowRing: true,
    });
    // Heavy sodden peat-moss hooded cowl overhanging brows & tapering back
    for (let y = 93; y <= 114; y += 1) {
      const t = (y - 93) / 21;
      const rx = 7.8 + Math.sin(t * Math.PI * 0.75) * 0.9 - Math.pow(t, 2.0) * 3.6;
      const rz = 8.0 + Math.sin(t * Math.PI * 0.7) * 1.2 - Math.pow(t, 2.0) * 3.2;
      const zShift = -0.8 - t * 2.4;
      for (let dz = -9; dz <= 9; dz += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          if (dz >= 2.2 && Math.abs(dx) <= 4.8 && y >= 95 && y <= 105) continue;
          const d = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
          if (d > 1.05 || d < 0.7) continue;
          const isMoss = y >= 108 || hash3(dx, y, dz, 61) > 0.74;
          point(dx, y, dz + zShift, isMoss ? mossLush(dx, y, dz) : peatCloth(dx, y, dz), 'fabric');
        }
      }
    }
    // Dripping mossy cowl hood tip hanging back
    ellipsoid(0, 112, -3.2, 4.6, 2.6, 4.8, mossDark, 'fabric');
    line6([0, 113, -5], [0, 110, -11], mossLush, 'fabric', 1.4);
    line6([0, 110, -11], [0, 105, -12], peatSilt, 'fabric', 0.75);
  }, 'fabric');

  // Arms: wide frayed damp sleeves & gaunt ash-pale hands
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 11.4;
    const ex = s * 13.0;
    const xLo = Math.min(s * 8, ex) - 4;
    const xHi = Math.max(s * 8, ex) + 4;
    part(`arm_${side}_upper`, 'chest', [sx, 86, 0.2], [xLo, 64, -5], [xHi, 91, 5], ({ rod }) => {
      rod(
        [
          [s * 8.4, 86, 0.2, 4.0],
          [sx, 85, 0.2, 3.7],
          [ex, 75, 0.0, 3.1],
          [ex, 66, 0.2, 2.8],
        ],
        (x, y, z) => (hash3(x, y, z, 43) > 0.72 ? mossDark(x, y, z) : peatCloth(x, y, z)),
        'fabric'
      );
    }, 'fabric');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 66, 0.2], [Math.floor(ex) - 4, 48, -5], [Math.ceil(ex) + 4, 70, 9], ({ rod, box }) => {
      rod(
        [
          [ex, 68, 0.2, 2.8],
          [ex, 59, 1.5, 2.5],
          [ex, 53, 3.2, 2.1],
        ],
        (x, y, z) => (y >= 58 && y <= 61 ? ropeHemp(x, y, z) : peatDark(x, y, z)),
        'fabric'
      );
      const hx = Math.round(ex);
      box(hx - 2, 50, 2, hx + 2, 54, 6, ashBone, 'fabric');
    }, 'fabric');
  }

  // Legs: damp inner robe trousers & mud-caked wrapped pilgrim boots at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 5.6;
    const xLo = Math.floor(hx) - 6;
    const xHi = Math.ceil(hx) + 6;
    part(`leg_${side}_upper`, 'pelvis', [hx, 52, 0], [xLo, 26, -7], [xHi, 57, 7], ({ rod }) => {
      rod(
        [
          [hx, 55, 0, 4.7],
          [hx, 44, 0.3, 4.1],
          [hx, 34, 0.4, 3.6],
          [hx, 28, 0.5, 3.3],
        ],
        peatDark,
        'fabric'
      );
    }, 'fabric');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 28, 0.5], [xLo, 0, -7], [xHi, 31, 10], ({ rod, box }) => {
      rod(
        [
          [hx, 29, 0.5, 3.35],
          [hx, 19, -0.3, 3.15],
          [hx, 10, 0.0, 2.8],
          [hx, 6, 0.0, 2.75],
        ],
        (x, y, z) => (y >= 11 && y <= 23 && y % 3 === 0 ? ropeHemp(x, y, z) : peatSilt(x, y, z)),
        'fur'
      );
      const fx = Math.round(hx);
      box(fx - 2.5, 2, -2.5, fx + 2.5, 8, 5, peatSilt, 'fur');
      box(fx - 2.5, 0, -3.5, fx + 2.5, 1, 7.5, peatDark, 'fur');
      box(fx - 1.5, 0, 7.5, fx + 1.5, 1, 8.5, peatDark, 'fur');
    }, 'fur');
  }
}

/* ============================================================================
 * 5. T2 Sunken Bell Censer Monk (`cfam_sunken_bell_censer_monk`, ~1.83m = 122 vox)
 * Draw call budget: 12 bones + 4 accents = 16 drawCalls (<= 16)
 *   - pelvis: fabric (+ foliage dangling bioluminescent fen-moss stole tails)
 *   - spine: fabric
 *   - chest: fabric (+ emissive_rune moss veins & incense glow + iron censer-cage pauldron)
 *   - head: brass (+ eye_cornea cold pale-teal beak-mask lenses)
 *   - arm_L/R_upper: fabric
 *   - arm_L/R_lower: brass
 *   - leg_L/R_upper: fabric
 *   - leg_L/R_lower: iron
 * ============================================================================ */
function sculptBellCenserMonk(part) {
  // Pelvis [0, 58, 0]: layered monastic cassock skirt + dangling fen-moss stole ends
  part('pelvis', 'root', [0, 58, 0], [-14, 17, -12], [14, 64, 12], ({ loftY, box, line6 }) => {
    loftY(
      [
        [21, 0, -0.4, 11.8, 9.0, 2.2],
        [36, 0, -0.2, 10.4, 7.8, 2.2],
        [52, 0, 0.0, 9.0, 6.4, 2.3],
        [62, 0, 0.0, 7.8, 5.6, 2.2],
      ],
      (x, y, z) => {
        if (y <= 25) return peatSilt(x, y, z);
        if (y <= 34 && hash3(x, y, z, 11) > 0.65) return mossDark(x, y, z);
        return hash3(x, y, z, 23) > 0.72 ? peatDark(x, y, z) : peatCloth(x, y, z);
      },
      'fabric',
      {
        hollowWall: 2.1,
        pleat: 0.4,
        pleatFreq: 8,
        openBack: (dx, y, dz) => dz > 3 && y < 38 && Math.abs(dx) < 3,
      }
    );
    loftY([[55, 0, 0, 7.8, 5.5, 2.2], [62, 0, 0, 7.4, 5.2, 2.2]], peatDark, 'fabric');
    // Dangling dual FEN-MOSS STOLE tails hanging gracefully down front skirt
    for (const s of [-1, 1]) {
      line6([s * 4, 61, 6], [s * 5, 26, 9], mossLush, 'foliage', 1.15);
      // Tattered moss fringe tips
      line6([s * 5, 26, 9], [s * 6, 20, 9], mossDark, 'foliage', 0.65);
      line6([s * 4, 26, 9], [s * 4, 22, 9], mossLush, 'foliage', 0.55);
      box(s * 5 - 1, 56, 6, s * 5 + 1, 60, 7, verdigris, 'fabric');
    }
  }, 'fabric');

  // Spine [0, 63, 0]: belted liturgical cassock waist with verdigris ring buckle
  part('spine', 'pelvis', [0, 63, 0], [-11, 60, -9], [11, 76, 10], ({ loftY, box }) => {
    loftY(
      [
        [61, 0, 0, 8.2, 5.8, 2.3],
        [69, 0, 0, 7.9, 5.6, 2.3],
        [75, 0, 0.2, 9.0, 6.2, 2.3],
      ],
      (x, y, z) => (y >= 61 && y <= 64 ? bogIron(x, y, z) : peatCloth(x, y, z)),
      'fabric'
    );
    box(-2, 60, 6, 2, 64, 7, verdigris, 'fabric');
    for (const s of [-1, 1]) {
      box(s * 3, 62, 6, s * 5, 76, 7, mossDark, 'fabric');
    }
  }, 'fabric');

  // Chest [0, 75, 0]: monastic mantle + BIOLUMINESCENT FEN-MOSS STOLE + PERFORATED IRON CENSER-CAGE PAULDRON!
  part('chest', 'spine', [0, 75, 0], [-16, 65, -14], [21, 106, 12], ({ loftY, box, line6, point, ellipsoid }) => {
    loftY(
      [
        [73, 0, 0, 9.8, 7.0, 2.3],
        [83, 0, 0.3, 11.4, 7.6, 2.4],
        [91, 0, 0.4, 11.8, 7.4, 2.4],
        [96, 0, 0.3, 5.2, 4.8, 2.1],
      ],
      (x, y, z) => (hash3(x, y, z, 31) > 0.7 ? peatDark(x, y, z) : peatCloth(x, y, z)),
      'fabric'
    );
    // Draped mossy hood-cape tapering smoothly into ragged monk mantle on back
    for (let y = 66; y <= 94; y += 1) {
      const t = (94 - y) / 28;
      const zBack = -7.6 - t * 3.8;
      const halfW = 10.6 - Math.max(0, t - 0.55) * 6.5;
      for (let x = -Math.round(halfW); x <= Math.round(halfW); x += 1) {
        const dropCut = Math.round(Math.abs(x) * 0.65);
        if (y < 66 + dropCut && t > 0.6) continue;
        const iz = Math.round(zBack);
        const isMoss = y <= 70 + dropCut || hash3(x, y, iz, 47) > 0.7;
        const colBack = isMoss ? mossLush(x, y, iz) : peatDark(x, y, iz);
        point(x, y, iz, colBack, 'fabric');
        point(x, y, iz - 1, isMoss ? mossLush(x, y, iz - 1) : peatCloth(x, y, iz - 1), 'fabric');
      }
    }
    // Dual front BIOLUMINESCENT FEN-MOSS STOLE with glowing spore veins (`emissive_rune`)!
    for (const s of [-1, 1]) {
      line6([s * 5, 92, 6], [s * 4, 75, 8], mossLush, 'fabric', 1.65);
      // Glowing bioluminescent fen-moss spore strips running continuously down stole front
      for (let y = 76; y <= 90; y += 2) {
        const sx = s * 4;
        point(sx, y, 8, y % 4 === 0 ? mossGlowHot : mossGlow, 'emissive_rune');
        point(sx, y, 9, y % 4 === 0 ? mossGlowHot : mossGlow, 'emissive_rune');
        if (y % 4 === 0) point(s * 5, y - 1, 8, mossGlow, 'emissive_rune');
      }
    }
    // Left shoulder: corroded verdigris-bronze abbey bell-cap pauldron
    ellipsoid(-11.5, 92, 0, 4.4, 3.2, 4.8, (x, y, z) => (
      y <= 90 || Math.abs(x) >= 14 ? verdigris(x, y, z) : bronzeAged(x, y, z)
    ), 'iron');
    // Right shoulder: mounting bracket + iconic PERFORATED IRON CENSER-CAGE PAULDRON!
    line6([9, 91, 0], [14, 91, 0], bogIron, 'iron', 1.4);
    line6([13, 91, 0], [14, 88, 0], bogIron, 'iron', 1.0);
    sculptCenserCage({ ellipsoid, line6, point }, 14.5, 89, 0.5, {
      radius: 4.5,
      height: 11,
      ironColor: bogIron,
      ironMat: 'iron',
      glowColor: soulFlame,
      glowMat: 'emissive_rune',
    });
    // Iron suspension strap connecting censer cap firmly back to chest collar
    line6([14, 100, 0], [6, 94, 1], bogIronRust, 'iron', 0.55);
  }, 'fabric');

  // Head [0, 96, 0.5]: tall CORRODED BRASS BELL-MITRE + PLAGUE-MASK BEAK + cold teal lenses + rear moss cowl
  part('head', 'chest', [0, 96, 0.5], [-10, 93, -11], [10, 121, 14], ({ loftY, box, line6, point, ellipsoid }) => {
    // Mossy monastic inner hood draping around base of brass bell-mitre
    loftY(
      [
        [94, 0, 0.2, 4.6, 4.4, 2.0],
        [100, 0, 0.0, 6.2, 5.8, 2.1],
        [107, 0, -0.8, 6.2, 5.8, 2.1],
      ],
      (x, y, z) => (z < 2 ? mossDark(x, y, z) : bronzeDark(x, y, z)),
      'brass'
    );
    // Tall pointed CORRODED BRASS BELL-MITRE molding seamlessly down over face!
    loftY(
      [
        [99, 0, 0.8, 5.8, 6.0, 2.2],
        [107, 0, 0.5, 6.2, 6.2, 2.2],
        [113, 0, 0.0, 4.8, 4.8, 2.1],
        [118, 0, -0.4, 2.6, 2.6, 2.0],
      ],
      (x, y, z) => {
        // Horizontal flared bell-mitre rim bands & verdigris streaks
        if (y === 107 || y === 108 || y === 113) return verdigrisPale(x, y, z);
        if (Math.sin(Math.atan2(z, x) * 4 + y * 0.35) > 0.35) return verdigris(x, y, z);
        return bronzeAged(x, y, z);
      },
      'brass'
    );
    // Broken abbey bell ring-finial atop mitre apex
    box(-1, 118, -1, 1, 120, 0, bronzeDark, 'brass');
    point(-1, 121, 0, verdigris, 'brass');
    point(1, 121, 0, verdigris, 'brass');
    point(0, 121, 0, verdigrisPale, 'brass');

    // Iconic CURVED RIVETED BRASS PLAGUE-DOCTOR BEAK projecting forward cleanly!
    line6([0, 105, 6], [0, 103, 9], bronzeAged, 'brass', 2.0);
    line6([0, 103, 9], [0, 100, 12], verdigris, 'brass', 1.35);
    line6([0, 100, 12], [0, 97, 13], bronzeDark, 'brass', 0.85);
    // Riveted brass ridge strip down top of beak
    line6([0, 106, 6], [0, 101, 12], verdigrisPale, 'brass', 0.35);

    // Cold pale-teal glowing lenses protruding flush on front brass plague-mask face!
    sculptHumanoidEyes({ box, point }, {
      eyeX: 3,
      eyeY: 105,
      eyeZ: 8,
      irisColor: 0x62f2df,
      catchColor: 0xe6fffc,
      lashColor: 0x202422,
      lidColor: 0x4d9989,
      eyeMat: 'eye_cornea',
      lidMat: 'brass',
      height: 2,
      width: 2,
      glowRing: true,
    });
    // Dark iron lens rim bezel framing glowing eye sockets
    for (const s of [-1, 1]) {
      box(s * 2 - (s < 0 ? 1 : 0), 104, 7, s * 3 + (s > 0 ? 1 : 0), 104, 8, 0x262b28, 'brass');
    }
    // Draped mossy hood flap trailing behind mitre neck
    ellipsoid(0, 100, -5.6, 5.2, 5.2, 2.8, mossDark, 'brass');
  }, 'brass');

  // Arms: liturgical peat sleeves + corroded verdigris-bronze bracers
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 11.8;
    const ex = s * 13.6;
    const xLo = Math.min(s * 9, ex) - 4;
    const xHi = Math.max(s * 9, ex) + 4;
    part(`arm_${side}_upper`, 'chest', [sx, 88, 0.2], [xLo, 66, -5], [xHi, 93, 5], ({ rod }) => {
      rod(
        [
          [s * 8.8, 88, 0.2, 4.0],
          [sx, 87, 0.2, 3.6],
          [ex, 77, 0.0, 3.0],
          [ex, 68, 0.2, 2.7],
        ],
        (x, y, z) => (y <= 71 ? mossLush(x, y, z) : peatCloth(x, y, z)),
        'fabric'
      );
    }, 'fabric');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 68, 0.2], [Math.floor(ex) - 4, 49, -5], [Math.ceil(ex) + 4, 72, 9], ({ rod, box }) => {
      rod(
        [
          [ex, 70, 0.2, 2.8],
          [ex, 60, 1.5, 2.45],
          [ex, 54, 3.2, 2.15],
        ],
        (x, y, z) => (y % 4 === 0 ? verdigris(x, y, z) : bronzeAged(x, y, z)),
        'brass'
      );
      const hx = Math.round(ex);
      box(hx - 2, 50, 2, hx + 2, 54, 6, (x, y, z) => (
        z >= 5 ? bronzeDark(x, y, z) : verdigris(x, y, z)
      ), 'brass');
    }, 'brass');
  }

  // Legs: peat cassock legs + riveted corroded bog-iron shin greaves & boots at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 5.8;
    const xLo = Math.floor(hx) - 6;
    const xHi = Math.ceil(hx) + 6;
    part(`leg_${side}_upper`, 'pelvis', [hx, 54, 0], [xLo, 27, -7], [xHi, 59, 7], ({ rod }) => {
      rod(
        [
          [hx, 57, 0, 4.9],
          [hx, 45, 0.3, 4.3],
          [hx, 34, 0.4, 3.7],
          [hx, 29, 0.5, 3.4],
        ],
        peatDark,
        'fabric'
      );
    }, 'fabric');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 29, 0.5], [xLo, 0, -7], [xHi, 32, 10], ({ rod, box }) => {
      rod(
        [
          [hx, 30, 0.5, 3.5],
          [hx, 19, -0.3, 3.3],
          [hx, 10, 0.0, 2.9],
          [hx, 6, 0.0, 2.85],
        ],
        (x, y, z) => (y % 5 === 0 ? bogIronRust(x, y, z) : bogIron(x, y, z)),
        'iron'
      );
      const fx = Math.round(hx);
      box(fx - 2.5, 2, -2.5, fx + 2.5, 8, 5.5, bogIron, 'iron');
      box(fx - 2.5, 0, -3.5, fx + 2.5, 1, 8.5, bogIronRust, 'iron');
      box(fx - 1.5, 0, 8.5, fx + 1.5, 1, 9.5, bogIron, 'iron');
    }, 'iron');
  }
}

/* ============================================================================
 * 6. T3 Sunken Bell Drowned Warden (`cfam_sunken_bell_drowned_warden`, ~1.94m = 129 vox)
 * Draw call budget: 12 bones + 4 accents = 16 drawCalls (<= 16)
 *   - pelvis: brass (+ iron draped waist chains & reliquary lock)
 *   - spine: brass
 *   - chest: brass (+ iron abbey chains + foliage draped peat-moss patches)
 *   - head: iron (+ emissive_rune cold pale-teal soul-flame inside cracked belfry cage!)
 *   - arm_L/R_upper: brass
 *   - arm_L/R_lower: iron
 *   - leg_L/R_upper: brass
 *   - leg_L/R_lower: brass
 * ============================================================================ */
function sculptDrownedWarden(part) {
  // Pelvis [0, 61, 0]: massive verdigris-bronze abbey plate tassets + heavy draped iron waist chains
  part('pelvis', 'root', [0, 61, 0], [-17, 36, -14], [17, 67, 13], ({ loftY, box, chain6, line6 }) => {
    loftY(
      [
        [52, 0, 0, 10.6, 8.2, 2.5],
        [60, 0, 0, 11.2, 8.6, 2.5],
        [65, 0, 0, 10.0, 7.6, 2.4],
      ],
      (x, y, z) => (hash3(x, y, z, 67) > 0.72 ? verdigris(x, y, z) : bronzeAged(x, y, z)),
      'brass'
    );
    // 4 heavy articulated abbey-bell plate tassets
    for (const s of [-1, 1]) {
      box(s * 8, 39, -7, s * 13, 59, 7, (x, y, z) => {
        const isTrim = y <= 41 || Math.abs(x) >= 12 || Math.abs(z) === 7;
        return isTrim ? verdigris(x, y, z) : (y % 5 === 0 ? bronzeDark(x, y, z) : bronzeAged(x, y, z));
      }, 'brass');
    }
    box(-6, 41, 7, 6, 59, 9, (x, y, z) => (
      Math.abs(x) <= 2 && y >= 47 && y <= 55 ? verdigrisPale(x, y, z) : bronzeDark(x, y, z)
    ), 'brass');
    box(-7, 40, -9, 7, 59, -7, (x, y, z) => (y <= 43 ? verdigris(x, y, z) : bronzeAged(x, y, z)), 'brass');
    // Heavy draped bog-iron waist chains + suspended reliquary padlock
    chain6([-12, 60, 7], [12, 60, 7], 4.5, bogIron, 'iron', { segments: 14, radius: 0.85, bulgeZ: 2.0 });
    chain6([-12, 59, -7], [12, 59, -7], 5.5, bogIronRust, 'iron', { segments: 14, radius: 0.85, bulgeZ: -2.0 });
    line6([0, 56, 9], [0, 47, 10], bogIron, 'iron', 0.7);
    box(-2, 42, 9, 2, 47, 11, bogIronRust, 'iron');
  }, 'brass');

  // Spine [0, 66, 0]: articulated oxidized bronze fauld lames
  part('spine', 'pelvis', [0, 66, 0], [-13, 63, -11], [13, 80, 11], ({ loftY }) => {
    loftY(
      [
        [64, 0, 0, 10.6, 8.0, 2.5],
        [72, 0, 0, 10.4, 7.8, 2.5],
        [79, 0, 0.2, 12.0, 8.6, 2.5],
      ],
      (x, y, z) => {
        if (y % 4 === 0) return bronzeDark(x, y, z);
        return hash3(x, y, z, 13) > 0.7 ? verdigris(x, y, z) : bronzeAged(x, y, z);
      },
      'brass'
    );
  }, 'brass');

  // Chest [0, 79, 0]: massive reliquary plate cuirass + colossal bell-pauldrons + DRAPED ABBEY CHAINS + moss clumps!
  part('chest', 'spine', [0, 79, 0], [-20, 75, -15], [20, 108, 15], ({ loftY, box, line6, chain6, ellipsoid }) => {
    loftY(
      [
        [77, 0, 0, 12.2, 8.6, 2.5],
        [86, 0, 0.4, 13.8, 9.6, 2.5],
        [95, 0, 0.4, 14.2, 9.2, 2.5],
        [102, 0, 0.2, 6.8, 6.2, 2.1],
      ],
      (x, y, z) => {
        // Gothic lancet bell-arch relief along sternum
        if (z >= 7 && Math.abs(x) <= 3 && y >= 81 && y <= 96) {
          if (Math.abs(x) === 3 || y === 81 || y === 96) return verdigrisPale(x, y, z);
          return bronzeDark(x, y, z);
        }
        return hash3(x, y, z, 59) > 0.72 ? verdigris(x, y, z) : bronzeAged(x, y, z);
      },
      'brass'
    );
    // Heavy iron collar gorget anchoring belfry-cage helmet
    ellipsoid(0, 101, 0, 8.4, 2.6, 8.0, bogIron, 'iron');

    // Towering asymmetric bell-flanged shoulder pauldrons
    for (const s of [-1, 1]) {
      const hBoost = s < 0 ? 3 : 0;
      for (let tier = 0; tier < 3; tier += 1) {
        const py = 97 + hBoost - tier * 4;
        const px = s * (12.5 + tier * 2.1);
        box(px - s * 3, py - 3, -8, px + s * 4, py + 2, 8, (x, y, z) => {
          const isRim = y === py - 3 || y === py + 2 || Math.abs(x) >= 16 + tier;
          return isRim ? verdigris(x, y, z) : (y % 4 === 0 ? bronzeDark(x, y, z) : bronzeAged(x, y, z));
        }, 'brass');
      }
      // Small rusted iron belfry spike ridge atop pauldron
      line6([s * 14, 99 + hBoost, -2], [s * 16, 105 + hBoost, 0], bogIronRust, 'iron', 0.9);
      line6([s * 14, 99 + hBoost, 2], [s * 16, 105 + hBoost, 0], bogIron, 'iron', 0.8);
    }

    // DRAPED HEAVY ABBEY IRON CHAINS slung dramatically across chest, waist, and rear plate!
    chain6([-13, 98, 7], [13, 96, 7], 11.5, bogIron, 'iron', { segments: 16, radius: 0.9, bulgeZ: 3.4 });
    chain6([-14, 91, 7], [12, 78, 9], 5.5, bogIronRust, 'iron', { segments: 14, radius: 0.8, bulgeZ: 2.2 });
    chain6([-13, 97, -8], [13, 96, -8], 13.0, bogIron, 'iron', { segments: 16, radius: 0.9, bulgeZ: -2.8 });
    chain6([-12, 96, 6], [-12, 94, -7], 1.5, bogIron, 'iron', { segments: 8, radius: 0.8 });
    chain6([12, 95, 6], [12, 94, -7], 1.5, bogIron, 'iron', { segments: 8, radius: 0.8 });

    // Thick clinging sodden peat-moss drapes spilling across left shoulder & upper back!
    ellipsoid(-12, 103, -1, 5.2, 2.8, 5.4, mossLush, 'foliage', { margin: 0.1 });
    for (const [mx, my, mz] of [[-15, 101, 2], [-14, 100, -5], [-10, 99, -7], [-4, 97, -8], [5, 95, -8]]) {
      line6([mx, my, mz], [mx, my - 9 - Math.round(hash3(mx, my, mz, 9) * 5), mz], mossLush, 'foliage', 1.15);
    }
    ellipsoid(11, 96, -5, 3.6, 2.6, 3.2, mossDark, 'foliage');
  }, 'brass');

  // Head [0, 102, 0]: ICONIC CRACKED BELFRY-CAGE HELMET glowing with pale-teal soul-flame inside!
  part('head', 'chest', [0, 102, 0], [-10, 99, -10], [10, 128, 10], ({ loftY, ellipsoid, line6, point }) => {
    sculptBelfryCageHelm({ loftY, ellipsoid, line6, point }, 0, 102, 0, {
      radius: 7.2,
      height: 22,
      ironColor: bogIron,
      ironMat: 'iron',
      flameColor: soulFlame,
      flameMat: 'emissive_rune',
      flameHotColor: soulFlameHot,
    });
    // Tiny corroded iron flange rivets around collar rim
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      point(Math.round(Math.cos(a) * 8), 103, Math.round(Math.sin(a) * 8), bogIronRust, 'iron');
    }
  }, 'iron');

  // Arms: monumental verdigris-bronze rerebraces + fluted bog-iron gauntlets
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 14.0;
    const ex = s * 15.6;
    const xLo = Math.min(s * 10, ex) - 5;
    const xHi = Math.max(s * 10, ex) + 5;
    part(`arm_${side}_upper`, 'chest', [sx, 93, 0], [xLo, 69, -6], [xHi, 99, 6], ({ rod, ellipsoid }) => {
      rod(
        [
          [s * 10.5, 93, 0, 4.6],
          [sx, 92, 0, 4.3],
          [ex, 80, -0.4, 3.6],
          [ex, 71, 0, 3.3],
        ],
        (x, y, z) => (hash3(x, y, z, 77) > 0.6 ? verdigris(x, y, z) : bronzeAged(x, y, z)),
        'brass'
      );
      ellipsoid(ex + s * 2, 74, 0, 2.2, 2.2, 2.4, verdigrisPale, 'brass');
    }, 'brass');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 71, 0], [Math.floor(ex) - 5, 50, -6], [Math.ceil(ex) + 5, 75, 10], ({ rod, box }) => {
      rod(
        [
          [ex, 73, 0, 3.4],
          [ex, 62, 1.8, 3.0],
          [ex, 55, 3.6, 2.6],
        ],
        (x, y, z) => (y % 4 === 0 ? bogIronRust(x, y, z) : bogIron(x, y, z)),
        'iron'
      );
      const hx = Math.round(ex);
      // Heavy spiked abbey-warden gauntlets
      box(hx - 2.5, 51, 2, hx + 2.5, 56, 7, (x, y, z) => (
        z >= 6 ? bogIronRust(x, y, z) : bogIron(x, y, z)
      ), 'iron');
    }, 'iron');
  }

  // Legs: oxidized bronze cuisses + colossal verdigris-bronze greaves & sabatons flush at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 6.4;
    const xLo = Math.floor(hx) - 7;
    const xHi = Math.ceil(hx) + 7;
    part(`leg_${side}_upper`, 'pelvis', [hx, 56, 0], [xLo, 28, -8], [xHi, 62, 8], ({ rod, box }) => {
      rod(
        [
          [hx, 59, 0, 5.8],
          [hx, 46, 0.3, 5.1],
          [hx, 35, 0.5, 4.5],
          [hx, 30, 0.5, 4.2],
        ],
        (x, y, z) => (hash3(x, y, z, 91) > 0.72 ? verdigris(x, y, z) : bronzeAged(x, y, z)),
        'brass'
      );
      // Gothic pointed knee poleyn
      box(Math.round(hx) - 3.5, 29, 3, Math.round(hx) + 3.5, 36, 7, verdigris, 'brass');
    }, 'brass');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 30, 0.5], [xLo, 0, -8], [xHi, 34, 12], ({ rod, box }) => {
      rod(
        [
          [hx, 31, 0.5, 4.3],
          [hx, 20, -0.3, 4.1],
          [hx, 10, 0.0, 3.7],
          [hx, 6, 0.0, 3.7],
        ],
        (x, y, z) => (y <= 9 || hash3(x, y, z, 89) > 0.7 ? verdigris(x, y, z) : bronzeAged(x, y, z)),
        'brass'
      );
      const fx = Math.round(hx);
      // Monumental broad armored sabatons flush at y = 0..1 across LOD0 and LOD1
      box(fx - 3.5, 2, -3.5, fx + 3.5, 9, 6.5, bronzeAged, 'brass');
      box(fx - 3.5, 0, -4.5, fx + 3.5, 1, 9.5, verdigris, 'brass');
      box(fx - 2.5, 0, 9.5, fx + 2.5, 1, 10.5, bronzeDark, 'brass');
    }, 'brass');
  }
}

export const SUNKEN_BELL_PENITENT_ENTRY = createFactionAssetEntry({
  id: 'cfam_sunken_bell_penitent',
  name: '沉钟苦修者',
  nameEn: 'Sunken Bell Penitent',
  lore: '游荡于迷雾柳泽与沉钟古墓的疫修教团苦修徒，头覆浸湿泥苔兜帽，胸前铁链斜缚铜绿修院手钟，破旧灰绿沼泽长袍沾满淤泥。',
  tags: ['fauna', 'creature', 'hostile_faction', 'sunken_bell', 'undead', 'biped', 'mistfen_willow_mire', 'skeleton_sunken_crypt_camp'],
  speciesId: 'sunken_bell_zealot',
  tier: 1,
  faction: 'sunken_bell_scourge',
  vs: DEFAULT_VOXEL_SIZE,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.247, y: 0, z: -0.21 }),
    max: Object.freeze({ x: 0.247, y: 1.725, z: 0.21 }),
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 42,
    ac: 12,
    speed: 7.8,
    abilities: Object.freeze({ STR: 12, DEX: 9, CON: 14, INT: 9, WIS: 12, CHA: 8 }),
    actions: Object.freeze(['dissonant_toll', 'rusty_swing', 'plague_hymn']),
    xpReward: 175,
  }),
  sharedMaterialKeys: Object.freeze(['fabric', 'brass', 'iron', 'fur', 'eye_cornea']),
  eyeProfile: BELL_MOTION_PROFILE.eyeProfile,
  irisHex: 0x70f0e0,
  eyelidHex: 0x262b21,
  eyeGlow01: 0.65,
  eyeLocalCenterY: (102 - 93) * DEFAULT_VOXEL_SIZE,
  eyeLocalCenterZ: 5.5 * DEFAULT_VOXEL_SIZE,
  eyeLocalX: 2.5 * DEFAULT_VOXEL_SIZE,
  motionProfile: BELL_MOTION_PROFILE,
  motionFit: createHumanoidMotionFit({ vs: DEFAULT_VOXEL_SIZE, kneeY: 28, snoutZ: 7.0, chestAnchorY: 14.0, handDropY: 16.0 }),
  limits: createHumanoidMotionLimits(),
  sockets: [
    ['hand.R', 'arm_R_lower', 0, -15 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['hand.L', 'arm_L_lower', 0, -15 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['back.high', 'chest', 0, 14 * DEFAULT_VOXEL_SIZE, -8 * DEFAULT_VOXEL_SIZE],
    ['head', 'head', 0, 20 * DEFAULT_VOXEL_SIZE, 0],
  ],
  sculptFn: sculptBellPenitent,
});

export const SUNKEN_BELL_CENSER_MONK_ENTRY = createFactionAssetEntry({
  id: 'cfam_sunken_bell_censer_monk',
  name: '沉钟熏炉疫僧',
  nameEn: 'Sunken Bell Censer Monk',
  lore: '戴蚀铜钟形主教冠与疫医鸟喙面具的沼泽祭僧，双肩披挂荧光泽苔圣带，右肩高耸镂空铁铸熏炉笼，内燃幽冷青白鬼火。',
  tags: ['fauna', 'creature', 'hostile_faction', 'sunken_bell', 'undead', 'biped', 'mistfen_willow_mire', 'skeleton_sunken_crypt_camp'],
  speciesId: 'sunken_bell_zealot',
  tier: 2,
  faction: 'sunken_bell_scourge',
  vs: DEFAULT_VOXEL_SIZE,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.27, y: 0, z: -0.203 }),
    max: Object.freeze({ x: 0.27, y: 1.83, z: 0.203 }),
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 74,
    ac: 14,
    speed: 8.2,
    abilities: Object.freeze({ STR: 13, DEX: 10, CON: 15, INT: 12, WIS: 16, CHA: 11 }),
    actions: Object.freeze(['miasma_censer_wave', 'bell_mitre_toll', 'spore_blight']),
    xpReward: 490,
  }),
  sharedMaterialKeys: Object.freeze(['fabric', 'foliage', 'brass', 'iron', 'emissive_rune', 'eye_cornea']),
  eyeProfile: BELL_MOTION_PROFILE.eyeProfile,
  irisHex: 0x62f2df,
  eyelidHex: 0x4d9989,
  eyeGlow01: 0.78,
  eyeLocalCenterY: (106 - 96) * DEFAULT_VOXEL_SIZE,
  eyeLocalCenterZ: 5.5 * DEFAULT_VOXEL_SIZE,
  eyeLocalX: 2.5 * DEFAULT_VOXEL_SIZE,
  motionProfile: BELL_MOTION_PROFILE,
  motionFit: createHumanoidMotionFit({ vs: DEFAULT_VOXEL_SIZE, kneeY: 29, snoutZ: 8.5, chestAnchorY: 14.0, handDropY: 17.0 }),
  limits: createHumanoidMotionLimits(),
  sockets: [
    ['hand.R', 'arm_R_lower', 0, -16 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['hand.L', 'arm_L_lower', 0, -16 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['back.high', 'chest', 0, 14 * DEFAULT_VOXEL_SIZE, -8 * DEFAULT_VOXEL_SIZE],
    ['head', 'head', 0, 22 * DEFAULT_VOXEL_SIZE, 0],
  ],
  sculptFn: sculptBellCenserMonk,
});

export const SUNKEN_BELL_DROWNED_WARDEN_ENTRY = createFactionAssetEntry({
  id: 'cfam_sunken_bell_drowned_warden',
  name: '沉钟溺渊守卫长',
  nameEn: 'Sunken Bell Drowned Warden',
  lore: '披挂厚重铜绿青铜圣物板甲的溺渊骑士，浑身垂挂修院粗重铁链与沼苔，裂隙斑驳的钟楼笼盔内跃动幽冷青碧魂火。',
  tags: ['fauna', 'creature', 'hostile_faction', 'sunken_bell', 'undead', 'biped', 'boss', 'mistfen_willow_mire', 'skeleton_sunken_crypt_camp'],
  speciesId: 'sunken_bell_warden',
  tier: 3,
  faction: 'sunken_bell_scourge',
  vs: DEFAULT_VOXEL_SIZE,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.307, y: 0, z: -0.18 }),
    max: Object.freeze({ x: 0.307, y: 1.92, z: 0.18 }),
  }),
  combatStats: Object.freeze({
    level: 9,
    maxHp: 138,
    ac: 18,
    speed: 7.4,
    abilities: Object.freeze({ STR: 18, DEX: 9, CON: 18, INT: 10, WIS: 14, CHA: 13 }),
    actions: Object.freeze(['belfry_soul_toll', 'abbey_chain_cleave', 'drowned_bulwark']),
    xpReward: 1200,
  }),
  sharedMaterialKeys: Object.freeze(['brass', 'iron', 'foliage', 'emissive_rune']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.5, nightGlow: 0.92, moodTint: 'teal' }),
  irisHex: 0x68f0e2,
  eyelidHex: 0x444947,
  eyeGlow01: 0.95,
  eyeLocalCenterY: 11 * DEFAULT_VOXEL_SIZE,
  eyeLocalCenterZ: 4.5 * DEFAULT_VOXEL_SIZE,
  eyeLocalX: 2.0 * DEFAULT_VOXEL_SIZE,
  motionProfile: Object.freeze({ ...BELL_MOTION_PROFILE, strideHz: 1.08, sway: 0.03 }),
  motionFit: createHumanoidMotionFit({ vs: DEFAULT_VOXEL_SIZE, kneeY: 30, snoutZ: 7.0, chestAnchorY: 16.0, handDropY: 18.0 }),
  limits: createHumanoidMotionLimits(),
  sockets: [
    ['hand.R', 'arm_R_lower', 0, -17 * DEFAULT_VOXEL_SIZE, 4.5 * DEFAULT_VOXEL_SIZE],
    ['hand.L', 'arm_L_lower', 0, -17 * DEFAULT_VOXEL_SIZE, 4.5 * DEFAULT_VOXEL_SIZE],
    ['back.high', 'chest', 0, 16 * DEFAULT_VOXEL_SIZE, -9 * DEFAULT_VOXEL_SIZE],
    ['head', 'head', 0, 26 * DEFAULT_VOXEL_SIZE, 0],
  ],
  sculptFn: sculptDrownedWarden,
});

export const SUNKEN_BELL_ENTRIES = Object.freeze([
  SUNKEN_BELL_PENITENT_ENTRY,
  SUNKEN_BELL_CENSER_MONK_ENTRY,
  SUNKEN_BELL_DROWNED_WARDEN_ENTRY,
]);
