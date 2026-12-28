/**
 * @file src/content/packs/fauna/faction_drow_and_sunken_bell/drowRaiders.js
 * Three museum-grade articulated humanoid archetypes for the Drow Underdark Raiders
 * (`underdark_mycelium_cavern`, `drow_underdark_watch_camp`):
 *   1. `cfam_drow_underdark_scout` (T1, ~1.74m, drawCalls <= 16)
 *   2. `cfam_drow_house_blademaster` (T2, ~1.82m, drawCalls <= 16)
 *   3. `cfam_drow_matron_weaver` (T3, ~1.92m, drawCalls <= 16)
 *
 * Pure zero-engine data module using strict canonical non-matte materials only.
 */

import {
  DEFAULT_VOXEL_SIZE,
  createFactionAssetEntry,
  createHumanoidMotionFit,
  createHumanoidMotionLimits,
  lerpColorHex,
  paint,
  sculptHairBraid,
  sculptHumanoidEyes,
  sculptSpiderClasp,
  sculptSpikedCrownCollar,
  sculptSweptElfEar,
  shadeColorHex,
} from './drowBellBuilders.js';

// Shared Underdark obsidian, royal violet, chitin, silver, and venom-crystal palette
const drowSkin = paint('plaster', 0x4d4961, { variance: 0.06 });
const drowSkinShade = paint('plaster', 0x353147, { variance: 0.05 });
const obsidianSilk = paint('silk', 0x201d2e, { variance: 0.07 });
const obsidianDeep = paint('silk', 0x171422, { variance: 0.05 });
const violetTrim = paint('silk', 0x7a3fc0, { variance: 0.08 });
const violetDark = paint('silk', 0x472372, { variance: 0.07 });
const leatherStealth = paint('fur', 0x282334, { variance: 0.07 });
const leatherStrap = paint('fur', 0x3d354f, { variance: 0.06 });
const chitinPlate = paint('scale', 0x252136, { variance: 0.08 });
const chitinSheen = paint('scale', 0x3a3454, { variance: 0.08 });
const silverWrought = paint('metal', 0xc8d2e2, { variance: 0.06 });
const silverDark = paint('metal', 0x7e889b, { variance: 0.06 });
const hairSilver = paint('silk', 0xd6dcea, { variance: 0.05 });
const hairSilverShade = paint('silk', 0x9ea8be, { variance: 0.05 });
const venomGlow = paint('glaze', 0xb672ff, { variance: 0.07 });
const venomCore = 0xe3ccff;

const DROW_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'prowl',
  strideHz: 1.65,
  sway: 0.042,
  lateral: 0.02,
  counter: 0.095,
  tailLag: 0.34,
  crestLag: 0.22,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.26,
  windup: 0.24,
  strike: 0.13,
  recovery: 0.28,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'Slit', nocturnalDilate: 0.55, nightGlow: 0.6, moodTint: 'violet' }),
});

/* ============================================================================
 * 1. T1 Drow Underdark Scout (`cfam_drow_underdark_scout`, ~1.74m = 116 vox)
 * Draw call budget: 12 bones + 3 accents = 15 drawCalls (<= 16)
 *   - pelvis: fabric
 *   - spine: fur (+ forged_metal belt buckle)
 *   - chest: silk (+ forged_metal silver spider-clasp & pins)
 *   - head: silk (+ eye_cornea luminous violet eyes)
 *   - arm_L/R_upper: silk
 *   - arm_L/R_lower: fur
 *   - leg_L/R_upper: fabric
 *   - leg_L/R_lower: fur
 * ============================================================================ */
function sculptDrowScout(part) {
  // Pelvis [0, 56, 0]: athletic stealth trousers, belted hip wraps, split swallowtail cloak tail
  part('pelvis', 'root', [0, 56, 0], [-15, 29, -15], [15, 62, 11], ({ loftY, box, line6 }) => {
    loftY(
      [
        [49, 0, 0, 8.6, 6.6, 2.3],
        [55, 0, 0, 9.2, 7.0, 2.3],
        [60, 0, 0, 8.4, 6.4, 2.2],
      ],
      (x, y, z) => (y === 59 ? violetDark(x, y, z) : obsidianDeep(x, y, z)),
      'fabric'
    );
    // Pointed side hip tassets
    for (const s of [-1, 1]) {
      box(s * 7, 44, -6, s * 10, 58, 6, (x, y, z) => {
        if (Math.abs(x) === 10 && y === 44) return null;
        return y <= 46 || z >= 5 ? violetTrim(x, y, z) : obsidianSilk(x, y, z);
      }, 'fabric');
    }
    // Small leather hip pouch on right hip
    box(9, 49, -2, 12, 56, 4, (x, y, z) => (y === 55 ? violetDark(x, y, z) : leatherStealth(x, y, z)), 'fabric');
    // Swallowtail scouting cloak lower drape trailing behind hips (split center!)
    for (let y = 32; y <= 59; y += 1) {
      const t = (59 - y) / 27;
      const halfW = 9.0 + t * 4.0;
      const zBack = -7.2 - t * 5.0;
      const splitGap = t > 0.35 ? Math.round((t - 0.35) * 5.5) : 0;
      for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
        if (Math.abs(x) < splitGap) continue;
        const isEdge = Math.abs(Math.abs(x) - halfW) < 1.1 || y <= 34;
        const iz = Math.round(zBack + Math.sin(x * 0.45) * 0.7);
        const col = isEdge ? violetTrim(x, y, iz) : obsidianSilk(x, y, iz);
        line6([x, y, iz], [x, y, iz - 1], col, 'fabric', 0);
      }
    }
  }, 'fabric');

  // Spine [0, 61, 0]: fitted dark-leather cuirass waist + studded stealth belt
  part('spine', 'pelvis', [0, 61, 0], [-12, 57, -11], [12, 74, 10], ({ loftY, box, line6 }) => {
    loftY(
      [
        [58, 0, 0, 8.6, 6.5, 2.3],
        [66, 0, 0, 8.2, 6.4, 2.3],
        [72, 0, 0.2, 9.2, 6.8, 2.4],
      ],
      (x, y, z) => {
        if (y >= 59 && y <= 62) {
          if (z >= 4 && Math.abs(x) <= 2) return [silverWrought(x, y, z), 'forged_metal'];
          if (y === 60 && Math.abs(x) % 3 === 0 && z >= 4) return [silverDark(x, y, z), 'forged_metal'];
          return leatherStrap(x, y, z);
        }
        // Subtle V-lacing down torso front
        if (z >= 4 && Math.abs(x) <= Math.max(1, Math.round((y - 59) * 0.22))) {
          return y % 3 === 0 ? [silverDark(x, y, z), 'forged_metal'] : leatherStrap(x, y, z);
        }
        return leatherStealth(x, y, z);
      },
      'fur'
    );
    // Mid-back cloak section linking pelvis drape smoothly to chest mantle
    for (let y = 58; y <= 72; y += 1) {
      const zBack = -6.0 - (72 - y) * 0.08;
      box(-8, y, zBack - 1, 8, y, zBack, (x, yy, z) => (
        Math.abs(x) >= 7 ? violetTrim(x, yy, z) : obsidianDeep(x, yy, z)
      ), 'fur');
    }
    line6([-6, 61, 5], [7, 72, 5], leatherStrap, 'fur', 0.45);
  }, 'fur');

  // Chest [0, 73, 0]: obsidian-violet scouting mantle, draped scarf, silver spider-clasp at collarbone
  part('chest', 'spine', [0, 73, 0], [-16, 69, -12], [16, 97, 11], ({ loftY, box, line6, point, ellipsoid }) => {
    // Athletic dark cuirass core
    loftY(
      [
        [71, 0, 0, 9.2, 6.8, 2.4],
        [80, 0, 0.2, 10.6, 7.4, 2.4],
        [88, 0, 0.3, 11.2, 7.2, 2.4],
        [93, 0, 0.2, 4.9, 4.4, 2.1],
      ],
      (x, y, z) => {
        if (y >= 89) return drowSkinShade(x, y, z);
        if (Math.abs(x - (y - 78) * 0.45) <= 1.2 && z >= 4) return leatherStrap(x, y, z);
        return y >= 81 ? obsidianSilk(x, y, z) : obsidianDeep(x, y, z);
      },
      'silk'
    );
    // Draped hooded scouting cloak mantle over upper chest, shoulders, and upper back
    for (let y = 73; y <= 92; y += 1) {
      const t = (y - 73) / 19;
      const rx = 11.4 + Math.sin(t * Math.PI * 0.7) * 2.2 - t * 2.8;
      const rz = 6.8 + Math.sin(t * Math.PI * 0.6) * 1.4 - t * 1.2;
      const irx = Math.ceil(rx + 1);
      const irz = Math.ceil(rz + 1);
      for (let dz = -irz; dz <= irz; dz += 1) {
        for (let dx = -irx; dx <= irx; dx += 1) {
          // Leave central front V-opening exposing leather cuirass & spider-clasp
          if (dz > 2.5 && Math.abs(dx) < (1 - t * 0.7) * 5.2 && y < 86) continue;
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.02 || d < 0.78) continue;
          const isTrim = (y <= 75 && dz > 0) || (dz < -5.8 && Math.abs(dx) >= irx - 2) || (y >= 89 && dz > 0);
          point(dx, y, dz - 0.5, isTrim ? violetTrim(dx, y, dz) : obsidianSilk(dx, y, dz), 'silk');
        }
      }
    }
    // Layered neck scarf wrap
    ellipsoid(0, 90, 0.5, 6.2, 2.4, 5.6, (x, y, z) => (
      y === 91 ? violetTrim(x, y, z) : obsidianDeep(x, y, z)
    ), 'silk', { shellMin: 0.45 });
    // Wrought-silver spider-clasp fastening the cloak across the collarbone!
    sculptSpiderClasp({ box, point }, 0, 86, 7, silverWrought, 'forged_metal', 0xa65bf5, 'forged_metal');
    // Subtle shoulder pin rivets on cloak shoulders
    for (const s of [-1, 1]) {
      line6([s * 9, 86, 3], [s * 11, 84, -3], silverDark, 'forged_metal', 0.45);
      point(s * 9, 86, 4, silverWrought, 'forged_metal');
    }
  }, 'silk');

  // Head [0, 93, 0.5]: deep pointed violet-trimmed scouting cowl, obsidian face, swept elf ears, glowing eyes
  part('head', 'chest', [0, 93, 0.5], [-12, 90, -14], [12, 115, 11], ({ loftY, box, line6, point, ellipsoid }) => {
    // Neck + sculpted obsidian Drow face inside hood
    loftY(
      [
        [91, 0, 0.2, 3.6, 3.5, 2.0],
        [95, 0, 0.8, 4.6, 4.8, 2.1],
        [100, 0, 1.0, 5.4, 5.6, 2.1],
        [106, 0, 0.7, 5.6, 5.8, 2.1],
        [110, 0, 0.0, 4.6, 4.8, 2.0],
      ],
      (x, y, z) => {
        if (y <= 97 && z >= 2) return violetDark(x, y, z); // subtle stealth scarf across chin/mouth
        if (y >= 107 || z <= 0) return obsidianDeep(x, y, z);
        return z <= 2 ? drowSkinShade(x, y, z) : drowSkin(x, y, z);
      },
      'silk'
    );
    // Crisp sculpted nose bridge
    line6([0, 100, 6], [0, 103, 7], drowSkin, 'silk', 0.35);
    // Symmetric luminous pale-violet Underdark eyes (2v Z deep!)
    sculptHumanoidEyes({ box, point }, {
      eyeX: 3,
      eyeY: 102,
      eyeZ: 6,
      irisColor: 0xc28cff,
      catchColor: 0xf6eeff,
      lashColor: 0x13111c,
      lidColor: 0x353147,
      eyeMat: 'eye_cornea',
      lidMat: 'silk',
      height: 2,
      width: 2,
      glowRing: true,
    });
    // Elongated backward-swept Drow elf ears peeking cleanly out sides of the cowl!
    for (const s of [-1, 1]) {
      sculptSweptElfEar({ line6, point }, s, s * 5, 101, 1, {
        skinColor: drowSkin,
        shadeColor: drowSkinShade,
        matKey: 'silk',
        cuffColor: silverWrought,
        cuffMat: 'silk',
        length: 10,
      });
    }
    // Deep overhanging pointed scouting cowl with crisp violet trim border
    for (let y = 93; y <= 113; y += 1) {
      const t = (y - 93) / 20;
      const rx = 7.4 + Math.sin(t * Math.PI * 0.85) * 0.8 - Math.pow(t, 2.1) * 3.8;
      const rz = 7.6 + Math.sin(t * Math.PI * 0.7) * 1.1 - Math.pow(t, 2.0) * 3.5;
      const zShift = -1.2 - t * 3.0;
      for (let dz = -9; dz <= 8; dz += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          // Leave clean front window exposing face & eyes
          if (dz >= 2 && Math.abs(dx) <= 5 && y >= 95 && y <= 106) continue;
          // Leave ear slots open so swept elf ears peek out dramatically!
          if (Math.abs(dx) >= 5 && y >= 100 && y <= 105 && dz >= -2 && dz <= 2) continue;
          const d = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
          if (d > 1.04 || d < 0.72) continue;
          const isFrontRim = dz >= 0.5 && Math.abs(dx) <= 6.2 && y <= 108;
          point(dx, y, dz + zShift, isFrontRim ? violetTrim(dx, y, dz) : obsidianSilk(dx, y, dz), 'silk');
        }
      }
    }
    // Solid cowl crown & swept assassin hood tip
    ellipsoid(0, 111, -3.2, 4.4, 2.5, 4.8, obsidianSilk, 'silk');
    line6([0, 112, -4], [0, 113, -12], violetDark, 'silk', 1.4);
    line6([0, 113, -10], [0, 110, -13], obsidianDeep, 'silk', 0.7);
  }, 'silk');

  // Arms & stealth wraps
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 11.5;
    const ex = s * 13.0;
    const xLo = Math.min(s * 8, ex) - 4;
    const xHi = Math.max(s * 8, ex) + 4;
    part(`arm_${side}_upper`, 'chest', [sx, 86, 0], [xLo, 64, -5], [xHi, 92, 5], ({ rod }) => {
      rod(
        [
          [s * 8.5, 87, 0, 3.8],
          [sx, 86, 0, 3.5],
          [ex, 76, -0.5, 2.7],
          [ex, 67, 0, 2.5],
        ],
        (x, y, z) => (y <= 70 ? violetTrim(x, y, z) : obsidianSilk(x, y, z)),
        'silk'
      );
    }, 'silk');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 67, 0], [Math.floor(ex) - 4, 48, -5], [Math.ceil(ex) + 4, 71, 9], ({ rod, box }) => {
      rod(
        [
          [ex, 69, 0, 2.5],
          [ex, 60, 1.5, 2.2],
          [ex, 54, 3.2, 2.0],
        ],
        (x, y, z) => {
          // Cross-wrapped stealth arm bindings
          if (y >= 56 && y <= 66) {
            return (y + Math.abs(Math.round(z))) % 3 === 0 ? leatherStrap(x, y, z) : leatherStealth(x, y, z);
          }
          return obsidianDeep(x, y, z);
        },
        'fur'
      );
      const hx = Math.round(ex);
      // Fingerless scouting hand & obsidian knuckles
      box(hx - 2, 50, 2, hx + 2, 54, 6, (x, y, z) => (
        y === 50 || z === 6 ? drowSkin(x, y, z) : leatherStealth(x, y, z)
      ), 'fur');
    }, 'fur');
  }

    // Legs, wrapped shin stealth bindings, and agile boots flush at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 5.6;
    const xLo = Math.floor(hx) - 5;
    const xHi = Math.ceil(hx) + 5;
    part(`leg_${side}_upper`, 'pelvis', [hx, 52, 0], [xLo, 26, -7], [xHi, 57, 7], ({ rod }) => {
      rod(
        [
          [hx, 55, 0, 4.8],
          [hx, 44, 0.3, 4.2],
          [hx, 34, 0.4, 3.6],
          [hx, 28, 0.5, 3.3],
        ],
        (x, y, z) => (y >= 39 && y <= 41 ? violetTrim(x, y, z) : obsidianDeep(x, y, z)),
        'fabric'
      );
    }, 'fabric');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 28, 0.5], [xLo, 0, -7], [xHi, 31, 10], ({ rod, box, point }) => {
      rod(
        [
          [hx, 29, 0.5, 3.35],
          [hx, 19, -0.3, 3.2],
          [hx, 10, 0.0, 2.75],
          [hx, 6, 0.0, 2.7],
        ],
        (x, y, z) => {
          // Spiral stealth wraps above boot cuff
          if (y >= 11 && y <= 25) {
            return (y + Math.round(Math.atan2(z, x - hx) * 2)) % 3 === 0
              ? violetDark(x, y, z)
              : leatherStealth(x, y, z);
          }
          return leatherStrap(x, y, z);
        },
        'fur'
      );
      const fx = Math.round(hx);
      // Agile pointed scouting boot (2-voxel solid sole at y = 0..1 for LOD1 grounding)
      box(fx - 2.5, 2, -2.5, fx + 2.5, 8, 5, leatherStealth, 'fur');
      box(fx - 2.5, 0, -3.5, fx + 2.5, 1, 7.5, obsidianDeep, 'fur');
      box(fx - 1.5, 0, 7.5, fx + 1.5, 1, 8.5, obsidianDeep, 'fur');
      point(fx, 5, 5, silverWrought, 'fur');
    }, 'fur');
  }
}

/* ============================================================================
 * 2. T2 Drow House Blademaster (`cfam_drow_house_blademaster`, ~1.82m = 121 vox)
 * Draw call budget: 12 bones + 4 accents = 16 drawCalls (<= 16)
 *   - pelvis: scale (+ forged_metal dual belt scabbard mounts & fittings)
 *   - spine: scale
 *   - chest: scale (+ forged_metal lamellar pauldrons + silk high collar mantle)
 *   - head: skin_living (+ eye_cornea luminous crimson-violet eyes)
 *   - arm_L/R_upper: scale
 *   - arm_L/R_lower: forged_metal
 *   - leg_L/R_upper: scale
 *   - leg_L/R_lower: forged_metal
 * ============================================================================ */
function sculptDrowBlademaster(part) {
  // Pelvis [0, 58, 0]: chitin lamellar fauld + ornate dual diagonal empty belt scabbard mounts
  part('pelvis', 'root', [0, 58, 0], [-17, 34, -17], [17, 65, 11], ({ loftY, box, line6 }) => {
    loftY(
      [
        [50, 0, 0, 9.2, 7.0, 2.4],
        [57, 0, 0, 9.8, 7.4, 2.4],
        [63, 0, 0, 8.8, 6.6, 2.3],
      ],
      (x, y, z) => (y % 4 === 0 ? chitinSheen(x, y, z) : chitinPlate(x, y, z)),
      'scale'
    );
    // Layered lamellar war-skirt fauld plates flaring over hips
    for (const s of [-1, 1]) {
      for (let tier = 0; tier < 3; tier += 1) {
        const y0 = 42 + tier * 5;
        const xOut = 10 + (2 - tier);
        box(s * (xOut - 3), y0, -6, s * xOut, y0 + 5, 6, (x, y, z) => (
          y === y0 || Math.abs(x) === xOut ? [silverWrought(x, y, z), 'forged_metal'] : chitinPlate(x, y, z)
        ), 'scale');
      }
    }
    // Front/back royal violet & silver sash tabs
    box(-3, 38, 6, 3, 61, 7, (x, y, z) => (
      Math.abs(x) === 3 || y === 38 ? [silverWrought(x, y, z), 'forged_metal'] : violetTrim(x, y, z)
    ), 'scale');
    box(-4, 40, -8, 4, 61, -7, (x, y, z) => (
      y === 40 || Math.abs(x) === 4 ? [silverDark(x, y, z), 'forged_metal'] : violetDark(x, y, z)
    ), 'scale');

    // Ornate DUAL belt scabbard mounts angled diagonally behind left & right hips
    for (const s of [-1, 1]) {
      line6([s * 8, 60, -5], [s * 15, 36, -15], obsidianDeep, 'forged_metal', 1.25);
      // Silver scabbard throat collar & lower chape mount
      line6([s * 7, 61, -4], [s * 10, 56, -7], silverWrought, 'forged_metal', 1.35);
      line6([s * 13, 41, -13], [s * 15, 35, -16], silverWrought, 'forged_metal', 0.95);
      // Mounting buckle bracket fusing scabbard to hip belt
      line6([s * 8, 58, -4], [s * 9, 56, -7], silverDark, 'forged_metal', 0.85);
    }
  }, 'scale');

  // Spine [0, 64, 0]: segmented dark-chitin lamellar abdomen with V-ribs
  part('spine', 'pelvis', [0, 64, 0], [-12, 60, -10], [12, 77, 10], ({ loftY }) => {
    loftY(
      [
        [61, 0, 0, 9.0, 6.8, 2.4],
        [69, 0, 0, 8.6, 6.6, 2.4],
        [75, 0, 0.2, 9.8, 7.2, 2.4],
      ],
      (x, y, z) => {
        if (z >= 4 && Math.abs(x) <= 1) return silverDark(x, y, z);
        if (y % 4 === 0) return chitinSheen(x, y, z);
        return chitinPlate(x, y, z);
      },
      'scale'
    );
  }, 'scale');

  // Chest [0, 76, 0]: chitin & wrought-silver lamellar cuirass, crescent pauldrons, high-collared silk mantle
  part('chest', 'spine', [0, 76, 0], [-19, 62, -15], [19, 106, 12], ({ loftY, box, line6, point }) => {
    loftY(
      [
        [74, 0, 0, 10.0, 7.2, 2.4],
        [83, 0, 0.3, 11.4, 7.8, 2.4],
        [91, 0, 0.3, 12.2, 7.6, 2.5],
        [96, 0, 0.2, 5.2, 4.8, 2.1],
      ],
      (x, y, z) => {
        // V-chevron wrought silver lamellar ribs down sternum
        const vDist = Math.abs(Math.abs(x) - (y - 78) * 0.45);
        if (z >= 5.5 && vDist < 1.0 && y >= 77 && y <= 92) return [silverWrought(x, y, z), 'forged_metal'];
        if (y >= 92 && z >= 1) return chitinSheen(x, y, z);
        return y % 3 === 0 ? chitinSheen(x, y, z) : chitinPlate(x, y, z);
      },
      'scale'
    );
    // Silver House crest diamond on center chest
    box(-1, 86, 7, 1, 90, 8, silverWrought, 'forged_metal');
    point(0, 88, 8, 0xb06cf6, 'forged_metal');

    // Angular swept dark-chitin & wrought-silver lamellar shoulder pauldrons
    for (const s of [-1, 1]) {
      for (let tier = 0; tier < 3; tier += 1) {
        const py = 92 - tier * 3;
        const px = s * (11 + tier * 2.2);
        box(px - s * 2, py - 2, -6, px + s * 3, py + 2, 6, (x, y, z) => {
          const isRim = y === py + 2 || Math.abs(x) >= 14 + tier || Math.abs(z) === 6;
          return isRim ? [silverWrought(x, y, z), 'forged_metal'] : chitinPlate(x, y, z);
        }, 'scale');
      }
      // Sharp swept blade-fin accent atop each pauldron
      line6([s * 12, 94, 0], [s * 17, 98, -2], silverWrought, 'forged_metal', 0.85);
    }

    // Crisp HIGH-COLLARED SILK MANTLE flaring upward behind head & jawline + swallowtail half-cape
    for (let i = -20; i <= 20; i += 1) {
      const ang = (i / 20) * (Math.PI * 0.68);
      const colTop = 104 - Math.round(Math.abs(i) * 0.35);
      for (let y = 92; y <= colTop; y += 1) {
        const flare = (y - 92) * 0.24;
        const rx = Math.round(Math.sin(ang) * (8.0 + flare));
        const rz = Math.round(-Math.cos(ang) * (6.8 + flare) - 1.0);
        const isLining = y === colTop || Math.abs(i) >= 18;
        point(rx, y, rz, isLining ? violetTrim(rx, y, rz) : obsidianSilk(rx, y, rz), 'silk');
        point(rx, y, rz - 1, obsidianDeep(rx, y, rz), 'silk');
      }
    }
    // Tapered swallowtail silk half-cape draping smoothly down back
    for (let y = 63; y <= 92; y += 1) {
      const t = (92 - y) / 29;
      const halfW = 9.0 + t * 4.0;
      const zb = -7.8 - t * 4.8;
      const notch = t > 0.68 ? Math.round((t - 0.68) * 18) : 0;
      for (let x = -Math.round(halfW); x <= Math.round(halfW); x += 1) {
        if (Math.abs(x) < notch) continue;
        const isEdge = Math.abs(x) >= Math.round(halfW) - 1 || y <= 65;
        point(x, y, Math.round(zb), isEdge ? violetTrim(x, y, Math.round(zb)) : obsidianSilk(x, y, Math.round(zb)), 'silk');
        point(x, y, Math.round(zb) - 1, obsidianDeep(x, y, Math.round(zb) - 1), 'silk');
      }
    }
  }, 'scale');

  // Head [0, 96, 0.5]: aristocratic open-faced Drow visage, silver circlet, swept elf ears, twin silver hair-braids
  part('head', 'chest', [0, 96, 0.5], [-13, 93, -15], [13, 120, 11], ({ loftY, box, line6, point }) => {
    // Rounded aristocratic cranium with sleek swept silver hair crest + longer twin braids!
    loftY(
      [
        [94, 0, 0.2, 4.0, 3.8, 2.0],
        [99, 0, 0.8, 4.9, 5.2, 2.1],
        [105, 0, 1.0, 5.5, 5.9, 2.1],
        [111, 0, 0.6, 5.9, 6.2, 2.1],
        [115, 0, 0.0, 5.2, 5.6, 2.1],
        [117, 0, -0.4, 3.8, 4.2, 2.0],
      ],
      (x, y, z) => {
        if (y >= 112 || (z <= -1 && y >= 101)) {
          return (x + y) % 4 === 0 ? hairSilverShade(x, y, z) : hairSilver(x, y, z);
        }
        if (y === 111 && z >= 1) return lerpColorHex(0xc8d2e2, 0x8f4fe0, Math.abs(x) < 2 ? 0.5 : 0);
        return z <= 2 ? drowSkinShade(x, y, z) : drowSkin(x, y, z);
      },
      'skin_living'
    );
    // Sharp cheekbones/nose & stern mouth line
    line6([0, 104, 6], [0, 108, 7], drowSkin, 'skin_living', 0.35);
    box(-1, 101, 6, 1, 101, 6, drowSkinShade, 'skin_living');
    // Piercing crimson-violet glowing Drow eyes (2v Z depth)
    sculptHumanoidEyes({ box, point }, {
      eyeX: 3,
      eyeY: 107,
      eyeZ: 6,
      irisColor: 0xd966ff,
      catchColor: 0xfff0ff,
      lashColor: 0x161224,
      lidColor: 0x353147,
      eyeMat: 'eye_cornea',
      lidMat: 'skin_living',
      height: 2,
      width: 2,
      glowRing: true,
    });
    // Swept silver Drow ears with cuff accents
    for (const s of [-1, 1]) {
      sculptSweptElfEar({ line6, point }, s, s * 5, 106, 1, {
        skinColor: drowSkin,
        shadeColor: drowSkinShade,
        matKey: 'skin_living',
        cuffColor: 0xc8d2e2,
        cuffMat: 'skin_living',
        length: 9,
      });
    }
    // Sleek swept-back hair volume + TWIN LONG SWEPT SILVER HAIR-BRAIDS cascading behind collar!
    line6([0, 116, 2], [0, 115, -7], hairSilver, 'skin_living', 2.4);
    for (const s of [-1, 1]) {
      sculptHairBraid(
        { line6 },
        [
          [s * 4, 112, -4, 1.55],
          [s * 6, 106, -9, 1.35],
          [s * 7, 100, -12, 1.2],
          [s * 6, 94, -14, 0.95],
        ],
        hairSilver,
        'skin_living',
        0x7a3fc0,
        'skin_living'
      );
    }
    // Sharp brow finial crest jewel at center of circlet
    box(-1, 111, 6, 1, 113, 7, 0xc8d2e2, 'skin_living');
    point(0, 112, 7, 0xb06cf6, 'skin_living');
  }, 'skin_living');

  // Arms: chitin rerebraces + gleaming wrought-silver vambraces
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 12.2;
    const ex = s * 14.0;
    const xLo = Math.min(s * 9, ex) - 4;
    const xHi = Math.max(s * 9, ex) + 4;
    part(`arm_${side}_upper`, 'chest', [sx, 89, 0], [xLo, 66, -5], [xHi, 94, 5], ({ rod }) => {
      rod(
        [
          [s * 9.2, 89, 0, 4.0],
          [sx, 88, 0, 3.6],
          [ex, 78, -0.5, 2.9],
          [ex, 69, 0, 2.7],
        ],
        (x, y, z) => (y % 4 === 0 ? chitinSheen(x, y, z) : chitinPlate(x, y, z)),
        'scale'
      );
    }, 'scale');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 69, 0], [Math.floor(ex) - 4, 50, -5], [Math.ceil(ex) + 4, 73, 9], ({ rod, box }) => {
      rod(
        [
          [ex, 71, 0, 2.8],
          [ex, 61, 1.8, 2.35],
          [ex, 55, 3.5, 2.15],
        ],
        (x, y, z) => (y % 5 === 0 ? silverDark(x, y, z) : silverWrought(x, y, z)),
        'forged_metal'
      );
      const hx = Math.round(ex);
      // Silver blademaster gauntlets with dark leather palm
      box(hx - 2, 51, 2, hx + 2, 55, 6, (x, y, z) => (
        z >= 5 || y === 55 ? silverWrought(x, y, z) : silverDark(x, y, z)
      ), 'forged_metal');
    }, 'forged_metal');
  }

  // Legs: chitin cuisses + wrought-silver shin greaves & sabatons flush at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 5.8;
    const xLo = Math.floor(hx) - 6;
    const xHi = Math.ceil(hx) + 6;
    part(`leg_${side}_upper`, 'pelvis', [hx, 54, 0], [xLo, 27, -7], [xHi, 59, 7], ({ rod, box }) => {
      rod(
        [
          [hx, 57, 0, 5.0],
          [hx, 45, 0.3, 4.4],
          [hx, 34, 0.5, 3.8],
          [hx, 29, 0.5, 3.5],
        ],
        (x, y, z) => (y % 4 === 0 ? chitinSheen(x, y, z) : chitinPlate(x, y, z)),
        'scale'
      );
      // Silver knee-cop crest
      box(Math.round(hx) - 2.5, 29, 3, Math.round(hx) + 2.5, 33, 6, silverWrought, 'scale');
    }, 'scale');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 29, 0.5], [xLo, 0, -7], [xHi, 32, 11], ({ rod, box }) => {
      rod(
        [
          [hx, 30, 0.5, 3.5],
          [hx, 19, -0.3, 3.3],
          [hx, 10, 0.0, 2.9],
          [hx, 6, 0.0, 2.85],
        ],
        (x, y, z) => (z < -1.5 ? silverDark(x, y, z) : silverWrought(x, y, z)),
        'forged_metal'
      );
      const fx = Math.round(hx);
      // Fluted sabaton grounded solidly at y = 0..1
      box(fx - 2.5, 2, -2.5, fx + 2.5, 8, 5.5, silverWrought, 'forged_metal');
      box(fx - 2.5, 0, -3.5, fx + 2.5, 1, 8.5, silverDark, 'forged_metal');
      box(fx - 1.5, 0, 8.5, fx + 1.5, 1, 9.5, silverWrought, 'forged_metal');
    }, 'forged_metal');
  }
}

/* ============================================================================
 * 3. T3 Drow Matron Weaver (`cfam_drow_matron_weaver`, ~1.92m = 128 vox)
 * Draw call budget: 12 bones + 4 accents = 16 drawCalls (<= 16)
 *   - pelvis: silk (+ forged_metal silver spiderweb sash)
 *   - spine: silk
 *   - chest: silk (+ emissive_rune venom-crystal brooch + forged_metal crown edges)
 *   - head: skin_living (+ eye_cornea luminous violet eyes)
 *   - arm_L/R_upper: silk
 *   - arm_L/R_lower: silk
 *   - leg_L/R_upper: silk
 *   - leg_L/R_lower: forged_metal
 * ============================================================================ */
function sculptDrowMatron(part) {
  // Pelvis [0, 61, 0]: sweeping spider-silk vestments skirt + silver spiderweb sash
  part('pelvis', 'root', [0, 61, 0], [-18, 12, -17], [18, 66, 13], ({ loftY, line6, box, point }) => {
    // Tall aristocratic flared pleated vestment skirt with open front/side walk slits
    loftY(
      [
        [11, 0, -0.8, 15.6, 12.6, 2.2],
        [27, 0, -0.6, 13.0, 10.6, 2.2],
        [44, 0, -0.3, 10.6, 8.6, 2.3],
        [58, 0, 0.0, 8.8, 6.8, 2.3],
        [64, 0, 0.0, 8.0, 6.2, 2.2],
      ],
      (x, y, z) => {
        if (y <= 15) return violetTrim(x, y, z);
        const pleat = Math.abs(Math.sin(Math.atan2(z, x) * 6));
        return pleat > 0.85 ? violetDark(x, y, z) : (pleat < 0.2 ? obsidianDeep(x, y, z) : obsidianSilk(x, y, z));
      },
      'silk',
      {
        hollowWall: 2.3,
        pleat: (y) => (y < 52 ? 0.7 : 0.2),
        pleatFreq: 8,
        openBack: (dx, y, dz) => dz > 3 && y < 25 && Math.abs(dx) < Math.round((25 - y) * 0.3 + 1.5),
      }
    );
    // Solid upper hip seat cap closing skirt interior cleanly
    loftY(
      [
        [55, 0, 0, 8.4, 6.4, 2.2],
        [64, 0, 0, 7.8, 6.0, 2.2],
      ],
      obsidianDeep,
      'silk'
    );
    // Sculpted SILVER SPIDERWEB SASH draping front & wrapping waist
    box(-9, 60, -7, 9, 62, 7, (x, y, z) => (
      Math.hypot(x / 9.2, z / 7.2) < 0.78 ? null : [silverWrought(x, y, z), 'forged_metal']
    ), 'silk');
    // Symmetric concentric diamond spiderweb pendant fused seamlessly down front vestment
    for (const [tx, ty, tz] of [[0, 29, 10], [-6, 36, 9], [6, 36, 9], [-9, 48, 8], [9, 48, 8]]) {
      line6([0, 60, 7], [tx, ty, tz], silverWrought, 'forged_metal', 0.55);
    }
    for (const [rw, ry, rz] of [[4, 52, 8], [6, 44, 9], [5, 36, 10]]) {
      line6([-rw, ry, rz], [0, ry - 2, rz], silverDark, 'forged_metal', 0.48);
      line6([0, ry - 2, rz], [rw, ry, rz], silverDark, 'forged_metal', 0.48);
    }
    // Diamond house medallion at waist knot
    box(-2, 58, 7, 2, 62, 8, silverWrought, 'forged_metal');
    point(0, 60, 8, 0xb06cf6, 'forged_metal');
  }, 'silk');

  // Spine [0, 66, 0]: cinched corseted obsidian spider-silk bodice with violet brocade
  part('spine', 'pelvis', [0, 66, 0], [-11, 63, -9], [11, 80, 10], ({ loftY }) => {
    loftY(
      [
        [64, 0, 0, 8.2, 6.4, 2.3],
        [72, 0, 0, 7.6, 6.0, 2.2],
        [79, 0, 0.2, 9.2, 6.8, 2.3],
      ],
      (x, y, z) => {
        if (z >= 4.5 && Math.abs(x) <= 2) {
          return y % 3 === 0 ? violetTrim(x, y, z) : violetDark(x, y, z);
        }
        return obsidianSilk(x, y, z);
      },
      'silk'
    );
  }, 'silk');

  // Chest [0, 79, 0]: regal vestments + DRAMATIC RADIATING SPIKED OBSIDIAN COLLAR-CROWN + VENOM-CRYSTAL BROOCH
  part('chest', 'spine', [0, 79, 0], [-20, 76, -18], [20, 126, 12], ({ loftY, box, line6, point, ellipsoid }) => {
    loftY(
      [
        [77, 0, 0, 9.2, 6.8, 2.3],
        [86, 0, 0.3, 10.8, 7.4, 2.4],
        [94, 0, 0.3, 11.4, 7.0, 2.4],
        [100, 0, 0.2, 4.6, 4.4, 2.0],
      ],
      (x, y, z) => {
        if (y >= 95) return drowSkinShade(x, y, z);
        if (z >= 4.5 && Math.abs(x) <= 3 && y >= 81) return violetDark(x, y, z);
        return obsidianSilk(x, y, z);
      },
      'silk'
    );
    // Aristocratic swept shoulder epaulettes / silk shawl wings
    for (const s of [-1, 1]) {
      ellipsoid(s * 10.2, 93, 0, 4.8, 3.0, 5.6, (x, y, z) => (
        Math.abs(x) >= 13 || y === 95 ? violetTrim(x, y, z) : obsidianDeep(x, y, z)
      ), 'silk');
      // Silver web ribs across shawl
      line6([s * 5, 92, 5], [s * 14, 94, 0], silverWrought, 'forged_metal', 0.45);
      line6([s * 6, 92, -5], [s * 14, 94, 0], silverWrought, 'forged_metal', 0.45);
    }

    // DRAMATIC 7-SPIKE RADIATING OBSIDIAN & SILVER COLLAR-CROWN sweeping behind head!
    sculptSpikedCrownCollar({ point, line6 }, 0, 93, 0, {
      baseColor: obsidianDeep,
      edgeColor: silverWrought,
      baseMat: 'silk',
      edgeMat: 'forged_metal',
      spikes: 7,
      radius: 9.8,
      height: 24,
    });

    // LUMINOUS VIOLET VENOM-CRYSTAL SHOULDER BROOCH (`emissive_rune` crystal cluster!)
    box(-13, 94, 3, -9, 97, 6, silverWrought, 'forged_metal');
    line6([-11, 95, 5], [-13, 102, 7], venomGlow, 'emissive_rune', 1.25);
    line6([-10, 96, 5], [-8, 100, 7], venomCore, 'emissive_rune', 0.85);
    line6([-12, 96, 4], [-15, 99, 3], venomGlow, 'emissive_rune', 0.8);
    // Smaller matching arcane venom crystal on sternum pendant
    line6([0, 90, 6], [0, 86, 8], venomGlow, 'emissive_rune', 0.85);
    point(0, 87, 8, venomCore, 'emissive_rune');
    // Matching subtle glint on right shoulder brooch socket
    ellipsoid(11, 95, 4.5, 1.5, 1.5, 1.3, venomGlow, 'emissive_rune');
  }, 'silk');

  // Head [0, 100, 0.5]: tall aristocratic obsidian visage, high swept silver coiffure, obsidian tiara, glowing eyes
  part('head', 'chest', [0, 100, 0.5], [-12, 97, -10], [12, 127, 10], ({ loftY, box, line6, point, ellipsoid }) => {
    // Regal wide aristocratic high-swept silver hair bun coiffure
    loftY(
      [
        [98, 0, 0.2, 3.8, 3.7, 2.0],
        [103, 0, 0.8, 4.7, 5.0, 2.1],
        [109, 0, 1.0, 5.4, 5.8, 2.1],
        [115, 0, 0.6, 5.7, 6.0, 2.1],
        [119, 0, 0.0, 4.9, 5.2, 2.1],
        [121, 0, -0.5, 3.5, 3.9, 2.0],
      ],
      (x, y, z) => {
        if (y >= 116 || (z <= -1 && y >= 106)) {
          return (x + y) % 4 === 0 ? hairSilverShade(x, y, z) : hairSilver(x, y, z);
        }
        return z <= 2 ? drowSkinShade(x, y, z) : drowSkin(x, y, z);
      },
      'skin_living'
    );
    // Regal low sculpted silver updo bun at back crown
    ellipsoid(0, 120, -4.5, 4.8, 3.0, 3.8, hairSilver, 'skin_living');
    ellipsoid(0, 121, -5.8, 2.8, 2.0, 2.4, hairSilverShade, 'skin_living');
    // Delicate spiked obsidian-violet tiara across brow
    for (let x = -5; x <= 5; x += 1) {
      const zT = Math.round(Math.sqrt(Math.max(0, 30 - x * x)) + 0.5);
      point(x, 115, zT, 0x201d2e, 'skin_living');
      if (Math.abs(x) === 0) line6([0, 115, zT], [0, 121, zT - 1], 0xb06cf6, 'skin_living', 0.45);
      else if (Math.abs(x) === 3) line6([x, 115, zT], [x, 119, zT - 1], 0xc8d2e2, 'skin_living', 0);
    }
    // Sharp sculpted nose & dark violet aristocratic lips
    line6([0, 108, 6], [0, 112, 7], drowSkin, 'skin_living', 0.35);
    box(-1, 105, 6, 1, 105, 6, 0x5c2f7a, 'skin_living');
    // Luminous piercing violet eyes
    sculptHumanoidEyes({ box, point }, {
      eyeX: 3,
      eyeY: 111,
      eyeZ: 6,
      irisColor: 0xd08aff,
      catchColor: 0xffffff,
      lashColor: 0x161224,
      lidColor: 0x353147,
      eyeMat: 'eye_cornea',
      lidMat: 'skin_living',
      height: 2,
      width: 2,
      glowRing: true,
    });
    // Long swept aristocratic ears with double cuffs
    for (const s of [-1, 1]) {
      sculptSweptElfEar({ line6, point }, s, s * 5, 110, 1, {
        skinColor: drowSkin,
        shadeColor: drowSkinShade,
        matKey: 'skin_living',
        cuffColor: 0xc8d2e2,
        cuffMat: 'skin_living',
        length: 11,
      });
    }
  }, 'skin_living');

  // Arms: slender tailored obsidian silk sleeves + aristocratic flared bell-cuffs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 11.4;
    const ex = s * 13.4;
    const xLo = Math.min(s * 8, ex) - 4;
    const xHi = Math.max(s * 8, ex) + 4;
    part(`arm_${side}_upper`, 'chest', [sx, 92, 0], [xLo, 69, -5], [xHi, 96, 5], ({ rod }) => {
      rod(
        [
          [s * 8.6, 92, 0, 3.6],
          [sx, 91, 0, 3.2],
          [ex, 80, -0.4, 2.5],
          [ex, 71, 0, 2.3],
        ],
        (x, y, z) => (y <= 73 ? violetTrim(x, y, z) : obsidianSilk(x, y, z)),
        'silk'
      );
    }, 'silk');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 71, 0], [Math.floor(ex) - 5, 49, -6], [Math.ceil(ex) + 5, 74, 9], ({ rod, box, loftY }) => {
      rod(
        [
          [ex, 73, 0, 2.3],
          [ex, 63, 1.5, 2.1],
          [ex, 57, 3.0, 1.9],
        ],
        obsidianSilk,
        'silk'
      );
      // Flared aristocratic draped silk sleeve cuff with silver/violet trim
      loftY(
        [
          [53, ex, 2.2, 3.6, 3.4, 2.1],
          [59, ex, 1.8, 3.0, 2.8, 2.1],
          [66, ex, 1.0, 2.4, 2.3, 2.1],
        ],
        (x, y, z) => (y <= 55 ? violetTrim(x, y, z) : obsidianDeep(x, y, z)),
        'silk',
        { hollowWall: 1.4 }
      );
      const hx = Math.round(ex);
      // Graceful obsidian-skinned hands with silver claw rings
      box(hx - 2, 52, 2, hx + 2, 56, 6, (x, y, z) => (
        y === 52 && z >= 5 ? 0xc8d2e2 : drowSkin(x, y, z)
      ), 'silk');
    }, 'silk');
  }

  // Legs: dark-silk inner under-robe + gleaming silver-trimmed pointed boots flush at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 5.0;
    const xLo = Math.floor(hx) - 5;
    const xHi = Math.ceil(hx) + 5;
    part(`leg_${side}_upper`, 'pelvis', [hx, 55, 0], [xLo, 27, -6], [xHi, 61, 6], ({ rod }) => {
      rod(
        [
          [hx, 59, 0, 4.0],
          [hx, 45, 0.2, 3.4],
          [hx, 34, 0.4, 2.9],
          [hx, 29, 0.5, 2.6],
        ],
        obsidianDeep,
        'silk'
      );
    }, 'silk');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 29, 0.5], [xLo, 0, -6], [xHi, 32, 10], ({ rod, box }) => {
      rod(
        [
          [hx, 30, 0.5, 2.6],
          [hx, 18, 0.0, 2.3],
          [hx, 7, 0.0, 2.2],
        ],
        (x, y, z) => (y >= 20 ? silverDark(x, y, z) : silverWrought(x, y, z)),
        'forged_metal'
      );
      const fx = Math.round(hx);
      // Pointed ceremonial silver-trimmed boots grounded at y = 0..1
      box(fx - 2, 2, -2, fx + 2, 8, 4, silverDark, 'forged_metal');
      box(fx - 2, 0, -3, fx + 2, 1, 7, silverWrought, 'forged_metal');
      box(fx - 1, 0, 7, fx + 1, 1, 9, silverWrought, 'forged_metal');
    }, 'forged_metal');
  }
}

export const DROW_UNDERDARK_SCOUT_ENTRY = createFactionAssetEntry({
  id: 'cfam_drow_underdark_scout',
  name: '幽暗密林斥候',
  nameEn: 'Drow Underdark Scout',
  lore: '潜伏于幽暗菌窟与玄武岩哨营的黑暗精灵斥候，身披紫边曜石兜帽斗篷与轻革束甲，领扣缀以银铸蜘蛛胸针，尖耳自兜帽侧隙掠出。',
  tags: ['fauna', 'creature', 'hostile_faction', 'drow', 'underdark', 'biped', 'underdark_mycelium_cavern', 'drow_underdark_watch_camp'],
  speciesId: 'drow_raider',
  tier: 1,
  faction: 'drow_underdark_raiders',
  vs: DEFAULT_VOXEL_SIZE,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.233, y: 0, z: -0.18 }),
    max: Object.freeze({ x: 0.233, y: 1.725, z: 0.18 }),
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 34,
    ac: 14,
    speed: 10.2,
    abilities: Object.freeze({ STR: 10, DEX: 16, CON: 11, INT: 12, WIS: 13, CHA: 11 }),
    actions: Object.freeze(['shadow_ambush', 'venom_dart', 'keen_blade_strike']),
    xpReward: 180,
  }),
  sharedMaterialKeys: Object.freeze(['silk', 'fabric', 'fur', 'forged_metal', 'eye_cornea']),
  eyeProfile: DROW_MOTION_PROFILE.eyeProfile,
  irisHex: 0xc28cff,
  eyelidHex: 0x353147,
  eyeGlow01: 0.55,
  eyeLocalCenterY: (103 - 93) * DEFAULT_VOXEL_SIZE,
  eyeLocalCenterZ: 5.5 * DEFAULT_VOXEL_SIZE,
  eyeLocalX: 2.5 * DEFAULT_VOXEL_SIZE,
  motionProfile: DROW_MOTION_PROFILE,
  motionFit: createHumanoidMotionFit({ vs: DEFAULT_VOXEL_SIZE, kneeY: 28, snoutZ: 7.0, chestAnchorY: 14.0, handDropY: 16.0 }),
  limits: createHumanoidMotionLimits(),
  sockets: [
    ['hand.R', 'arm_R_lower', 0, -15 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['hand.L', 'arm_L_lower', 0, -15 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['back.high', 'chest', 0, 14 * DEFAULT_VOXEL_SIZE, -8 * DEFAULT_VOXEL_SIZE],
    ['head', 'head', 0, 20 * DEFAULT_VOXEL_SIZE, 0],
  ],
  sculptFn: sculptDrowScout,
});

export const DROW_HOUSE_BLADEMASTER_ENTRY = createFactionAssetEntry({
  id: 'cfam_drow_house_blademaster',
  name: '幽暗家族剑豪',
  nameEn: 'Drow House Blademaster',
  lore: '幽暗精灵贵族家族精锐剑豪，身着暗甲壳与锻银札甲，立领丝绸披肩衬托双股后掠银发长辫，腰后斜悬一对雕银双剑鞘架。',
  tags: ['fauna', 'creature', 'hostile_faction', 'drow', 'underdark', 'biped', 'underdark_mycelium_cavern', 'drow_underdark_watch_camp'],
  speciesId: 'drow_raider',
  tier: 2,
  faction: 'drow_underdark_raiders',
  vs: DEFAULT_VOXEL_SIZE,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.278, y: 0, z: -0.21 }),
    max: Object.freeze({ x: 0.278, y: 1.785, z: 0.21 }),
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 68,
    ac: 16,
    speed: 10.5,
    abilities: Object.freeze({ STR: 14, DEX: 18, CON: 13, INT: 13, WIS: 12, CHA: 14 }),
    actions: Object.freeze(['twin_sabre_flurry', 'parry_riposte', 'darkness_step']),
    xpReward: 480,
  }),
  sharedMaterialKeys: Object.freeze(['scale', 'forged_metal', 'silk', 'skin_living', 'eye_cornea']),
  eyeProfile: DROW_MOTION_PROFILE.eyeProfile,
  irisHex: 0xd966ff,
  eyelidHex: 0x353147,
  eyeGlow01: 0.65,
  eyeLocalCenterY: (108 - 96) * DEFAULT_VOXEL_SIZE,
  eyeLocalCenterZ: 5.5 * DEFAULT_VOXEL_SIZE,
  eyeLocalX: 2.5 * DEFAULT_VOXEL_SIZE,
  motionProfile: DROW_MOTION_PROFILE,
  motionFit: createHumanoidMotionFit({ vs: DEFAULT_VOXEL_SIZE, kneeY: 29, snoutZ: 7.0, chestAnchorY: 14.0, handDropY: 17.0 }),
  limits: createHumanoidMotionLimits(),
  sockets: [
    ['hand.R', 'arm_R_lower', 0, -16 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['hand.L', 'arm_L_lower', 0, -16 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['back.high', 'chest', 0, 14 * DEFAULT_VOXEL_SIZE, -8 * DEFAULT_VOXEL_SIZE],
    ['head', 'head', 0, 21 * DEFAULT_VOXEL_SIZE, 0],
  ],
  sculptFn: sculptDrowBlademaster,
});

export const DROW_MATRON_WEAVER_ENTRY = createFactionAssetEntry({
  id: 'cfam_drow_matron_weaver',
  name: '幽暗蛛网主母祭司',
  nameEn: 'Drow Matron Weaver',
  lore: '统御幽暗哨营的贵族女祭司，高耸黑曜石放射棘冠衬于蛛丝长袍之后，肩扣荧光紫毒晶胸针，腰垂银铸蛛网飘带，威仪冷冽。',
  tags: ['fauna', 'creature', 'hostile_faction', 'drow', 'underdark', 'biped', 'boss', 'underdark_mycelium_cavern', 'drow_underdark_watch_camp'],
  speciesId: 'drow_matron',
  tier: 3,
  faction: 'drow_underdark_raiders',
  vs: DEFAULT_VOXEL_SIZE,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.292, y: 0, z: -0.195 }),
    max: Object.freeze({ x: 0.292, y: 1.86, z: 0.195 }),
  }),
  combatStats: Object.freeze({
    level: 9,
    maxHp: 112,
    ac: 17,
    speed: 9.6,
    abilities: Object.freeze({ STR: 10, DEX: 16, CON: 14, INT: 17, WIS: 18, CHA: 18 }),
    actions: Object.freeze(['venom_web_snare', 'obsidian_hex_bolt', 'matron_command']),
    xpReward: 1100,
  }),
  sharedMaterialKeys: Object.freeze(['silk', 'forged_metal', 'emissive_rune', 'skin_living', 'eye_cornea']),
  eyeProfile: DROW_MOTION_PROFILE.eyeProfile,
  irisHex: 0xd08aff,
  eyelidHex: 0x353147,
  eyeGlow01: 0.85,
  eyeLocalCenterY: (112 - 100) * DEFAULT_VOXEL_SIZE,
  eyeLocalCenterZ: 5.5 * DEFAULT_VOXEL_SIZE,
  eyeLocalX: 2.5 * DEFAULT_VOXEL_SIZE,
  motionProfile: Object.freeze({ ...DROW_MOTION_PROFILE, strideHz: 1.38, attackStyle: 'club_overhead' }),
  motionFit: createHumanoidMotionFit({ vs: DEFAULT_VOXEL_SIZE, kneeY: 29, snoutZ: 7.0, chestAnchorY: 14.0, handDropY: 17.0 }),
  limits: createHumanoidMotionLimits(),
  sockets: [
    ['hand.R', 'arm_R_lower', 0, -16 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['hand.L', 'arm_L_lower', 0, -16 * DEFAULT_VOXEL_SIZE, 4 * DEFAULT_VOXEL_SIZE],
    ['back.high', 'chest', 0, 14 * DEFAULT_VOXEL_SIZE, -9 * DEFAULT_VOXEL_SIZE],
    ['head', 'head', 0, 24 * DEFAULT_VOXEL_SIZE, 0],
  ],
  sculptFn: sculptDrowMatron,
});

export const DROW_RAIDER_ENTRIES = Object.freeze([
  DROW_UNDERDARK_SCOUT_ENTRY,
  DROW_HOUSE_BLADEMASTER_ENTRY,
  DROW_MATRON_WEAVER_ENTRY,
]);
