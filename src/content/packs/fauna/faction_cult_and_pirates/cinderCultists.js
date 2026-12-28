/**
 * @file src/content/packs/fauna/faction_cult_and_pirates/cinderCultists.js
 * Three articulated hostile archetypes for the Cinder Abyss Cult (`cinder_crown_cult`),
 * deployed across `cinder_charred_thicket` and obsidian altar camps:
 *   1. `cfam_cinder_cult_acolyte` (T1, ~1.74m)
 *   2. `cfam_cinder_cult_pyromancer` (T2, ~1.82m)
 *   3. `cfam_cinder_cult_ash_zealot` (T3, ~1.92m)
 *
 * Pure JS (zero `three` imports), zero matte fallback, strict `drawCalls <= 16`.
 */

import {
  SHARED_PAINTS as P,
  VOXEL_SIZE,
  buildFactionHumanoidHandle,
  createFactionAssetEntry,
  createFactionMotionFit,
  createFactionMotionProfile,
  drawGroundedBoot,
  hash3,
  makeSocket,
  mixHex,
} from './factionBuilders.js';

const CINDER_SUB_BIOMES = Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']);

const ACOLYTE_MOTION_PROFILE = createFactionMotionProfile({
  idle: 'prowl',
  strideHz: 1.56,
  sway: 0.042,
  attackStyle: 'nimble_stab',
  nightGlow: 0.75,
  moodTint: 'ember',
});

const PYROMANCER_MOTION_PROFILE = createFactionMotionProfile({
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.048,
  attackStyle: 'nimble_stab',
  nightGlow: 0.85,
  moodTint: 'ember',
});

const ZEALOT_MOTION_PROFILE = createFactionMotionProfile({
  idle: 'guard',
  strideHz: 1.32,
  sway: 0.056,
  attackStyle: 'club_overhead',
  nightGlow: 0.95,
  moodTint: 'ember',
});

const ACOLYTE_MOTION_FIT = createFactionMotionFit({ kneeY: 25, handLocalY: -16, handLocalZ: 5, faceLocalY: 8, faceLocalZ: 7 });
const PYROMANCER_MOTION_FIT = createFactionMotionFit({ kneeY: 26, handLocalY: -17, handLocalZ: 5, faceLocalY: 9, faceLocalZ: 7 });
const ZEALOT_MOTION_FIT = createFactionMotionFit({ kneeY: 27, handLocalY: -18, handLocalZ: 5, faceLocalY: 10, faceLocalZ: 8 });

// ---------------------------------------------------------------------------
// 1. cfam_cinder_cult_acolyte (T1, 109 vox tall -> 1.744m)
// Draw call plan (12 bones + 4 splits = 16 exact):
//   hips: fabric + fur (rope belt & cinder pouch) [+1]
//   spine: fabric
//   chest: fabric + silk (crimson inner cowl lining & sash) [+1]
//   head: fabric (pointed hood) + iron (half-mask) + emissive_rune (ember slits) [+2]
//   arm_l/r: fabric, forearm_l/r: fabric, leg_l/r: fabric, shin_l/r: fur
// ---------------------------------------------------------------------------
function sculptAcolyte({ part }) {
  // HIPS (main): long tattered ash robe skirt sweeping mid-shin, hemp rope tie & cinder pouch
  part('hips', 'root', [0, 48, 0], [-14, 24, -11], [14, 57, 11], ({ loftSuper, box, ellipsoid, rod }) => {
    loftSuper(
      26,
      55,
      (_y, t) => {
        // Long flared cultist robe skirt tapering smoothly into waist
        const flare = (1 - t) * (1 - t) * 2.2;
        const rx = 9.0 + flare;
        const rz = 7.4 + flare * 0.85;
        return { cx: 0, cz: -0.2 * (1 - t), rx, rz, pow: 2.35 };
      },
      (x, y, z, edge) => {
        // Leave inner skirt hollow only below y = 37 so boots step cleanly inside
        if (y <= 37 && edge < 0.62) return null;
        // Continuous 6-connected tattered hem waves (zero detached fragments)
        if (y <= 30) {
          const ang = Math.atan2(z, x);
          const cutY = 26 + Math.round((Math.sin(ang * 5) * 0.5 + 0.5) * 3.5);
          if (y < cutY) return null;
          if (y === cutY) return P.ashChar(x, y, z);
        }
        if (y >= 49 && y <= 51 && edge > 0.78) return [P.ropeHemp(x, y, z), 'fur'];
        // Scorched ash flecks rising softly from charred hem
        if (y <= 36 && hash3(x, y, z) > 0.84) return mixHex(P.ashChar(x, y, z), 0x823720, 0.50);
        return y <= 34 ? P.ashChar(x, y, z) : P.ashSoot(x, y, z);
      },
      'fabric',
    );
    // Double-looped twisted hemp rope knot & hanging tassel cords on front-left
    rod(
      [
        [-2, 50, 7.6, 1.4],
        [-3, 45, 8.6, 1.2],
        [-4, 39, 9.0, 0.95],
      ],
      P.ropeHemp,
      'fur',
    );
    rod(
      [
        [-1, 50, 7.6, 1.3],
        [1, 45, 8.6, 1.1],
        [2, 41, 8.8, 0.9],
      ],
      P.ropeHemp,
      'fur',
    );
    // Rope-tied leather cinder pouch proud on right hip (+X)
    ellipsoid(10.6, 44.5, 2.0, 2.8, 3.8, 3.0, (x, y, z) => {
      if (y >= 47) return P.ropeHemp(x, y, z);
      return P.leatherWorn(x, y, z);
    }, 'fur');
    box(8, 46, 0, 10, 49, 2, P.ropeHemp, 'fur');
    // Scorched cloth front tabard strip hanging down robe front
    box(-3, 27, 8, 3, 49, 9, (x, y, z) => {
      if (y < 30 && Math.abs(x) === 3) return null;
      return Math.abs(x) === 3 ? P.ashDust(x, y, z) : P.ashChar(x, y, z);
    }, 'fabric');
  }, 'fabric');

  // SPINE: cinched ash waist robe with subtle vertical folds
  part('spine', 'hips', [0, 55, 0], [-11, 52, -9], [11, 69, 9], ({ loftSuper }) => {
    loftSuper(
      53,
      67,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 * t,
        rx: 7.8 + t * 1.6,
        rz: 6.2 + t * 1.0,
        pow: 2.35,
      }),
      (x, y, z) => {
        if (Math.abs(x) <= 2 && z > 4) return P.ashChar(x, y, z);
        return (Math.abs(x) % 4 === 0 && z > 3) ? P.ashDust(x, y, z) : P.ashSoot(x, y, z);
      },
      'fabric',
    );
  }, 'fabric');

  // CHEST: layered ash cult mantle, crimson inner cowl lining & diagonal ash-sash
  part('chest', 'spine', [0, 66, 0], [-15, 52, -12], [15, 89, 12], ({ loftSuper, box }) => {
    loftSuper(
      65,
      85,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 - t * 0.4,
        rx: 9.4 + Math.sin(t * Math.PI * 0.72) * 2.2,
        rz: 7.8 + Math.sin(t * Math.PI * 0.7) * 1.3,
        pow: 2.35,
      }),
      (x, y, z) => {
        // Diagonal crimson ritual sash draping across torso front & back
        if (Math.abs(x - (y - 74) * 0.6) <= 1.6 && Math.abs(z) >= 5.6) {
          return [P.crimsonRobe(x, y, z), 'silk'];
        }
        // High crimson inner cowl collar framing neck
        if (y >= 82 && Math.abs(x) <= 5 && z >= 2) {
          return [P.crimsonBright(x, y, z), 'silk'];
        }
        return y <= 69 ? P.ashChar(x, y, z) : P.ashSoot(x, y, z);
      },
      'fabric',
    );
    // Tattered layered shoulder mantle shawl draping smoothly over upper chest & back
    loftSuper(
      73,
      86,
      (y, t) => ({
        cx: 0,
        cz: -0.6,
        rx: 12.6 - t * 4.4,
        rz: 9.8 - t * 2.8,
        pow: 2.25,
        inner: y < 83 ? 0.64 : 0,
      }),
      (x, y, z, edge) => {
        if (y <= 76 && edge > 0.74) {
          const ang = Math.atan2(z, x);
          const cutY = 73 + Math.round((Math.sin(ang * 6 + 0.5) * 0.5 + 0.5) * 2.5);
          if (y < cutY) return null;
        }
        if (y <= 75) return P.ashDust(x, y, z);
        if (y === 85 && z >= 2) return [P.crimsonRobe(x, y, z), 'silk'];
        return P.ashSoot(x, y, z);
      },
      'fabric',
    );
    // Flush contoured rear ash capelet welded directly into shoulder yoke (zero side gap!)
    for (let y = 54; y <= 82; y += 1) {
      const t = (82 - y) / 28;
      const halfW = Math.round(7.8 + t * 1.4);
      const zIn = Math.round(-6.5 - t * 1.0);
      const zOut = Math.round(-8.5 - t * 1.6);
      for (let x = -halfW; x <= halfW; x += 1) {
        if (y <= 57) {
          const cutY = 54 + Math.round((Math.sin(x * 0.8) * 0.5 + 0.5) * 3.0);
          if (y < cutY) continue;
        }
        const wave = Math.round(Math.sin(x * 0.7) * 0.45);
        for (let z = zOut + wave; z <= zIn + wave; z += 1) {
          const col = y <= 59 ? P.ashDust(x, y, z) : P.ashSoot(x, y, z);
          box(x, y, z, x, y, z, col, 'fabric');
        }
      }
    }
    // Stitched neck seat
    box(-4, 84, -3, 4, 88, 3, P.ashChar, 'fabric');
  }, 'fabric');

  // HEAD: deep pointed ash hood + riveted iron half-mask + dual glowing ember-slit visor
  part('head', 'chest', [0, 86, 0.5], [-9, 84, -12], [9, 109, 10], ({ ellipsoid, box, rod, point }) => {
    // Shadowed inner head & neck base
    ellipsoid(0, 93, 0.5, 4.9, 6.2, 5.2, (x, y, z) => (z >= 2 ? 0x1a1414 : P.ashChar(x, y, z)), 'fabric');
    box(-3, 84, -2, 3, 89, 3, P.ashChar, 'fabric');

    // Deep hooded soot-charred ash cowl
    ellipsoid(0, 95, -0.5, 7.6, 8.6, 7.8, (x, y, z) => {
      if (z >= 2.2 && Math.abs(x) <= 4.8 && y >= 87 && y <= 97) return null;
      if (z >= 5.5 && y >= 97 && Math.abs(x) <= 5.5) return P.ashDust(x, y, z);
      return P.ashSoot(x, y, z);
    }, 'fabric', 0.62);
    // Pointed overhanging hood peak & drooping rear cowl tail
    rod(
      [
        [0, 99, -2.5, 4.8],
        [0, 103.5, -5.5, 3.6],
        [0, 106.5, -8.5, 2.2],
        [0, 105.0, -10.5, 1.3],
      ],
      P.ashSoot,
      'fabric',
    );
    // Peaked tapered cloth cowl brow fold (replaces flat boxy visor brim)
    box(-5, 97, 3, 5, 100, 6, (x, y, z) => {
      const peakLift = Math.max(0, 2 - Math.abs(x) * 0.45);
      if (y < 98 + Math.round(peakLift * 0.35) && Math.abs(x) >= 4) return null;
      if (z === 6 && Math.abs(x) >= 3) return null;
      return y === 97 ? P.ashChar(x, y, z) : P.ashDust(x, y, z);
    }, 'fabric');
    box(-2, 98, 6, 2, 100, 7, P.ashSoot, 'fabric');

    // Sculpted forged iron half-mask covering lower face, cheekplates & brow-ridge
    box(-5, 87, 3, 5, 97, 7, (x, y, z) => {
      // Hollow inner backing so mask curves organically across cheeks
      if (Math.hypot(x / 5.4, (z - 2.0) / 5.4) > 1.04) return null;
      // Leave horizontal dual visor channels open for ember slits
      if (y >= 93 && y <= 94 && z >= 5 && Math.abs(x) >= 1 && Math.abs(x) <= 4) return null;
      if (x === 0 && z === 7 && y >= 90 && y <= 96) return P.ironMid(x, y, z);
      if (Math.abs(x) === 4 && y === 89 && z >= 5) return P.ironMid(x, y, z);
      return P.ironDark(x, y, z);
    }, 'iron');
    // Raised nasal bar dividing the ember visor cleanly
    box(0, 89, 7, 0, 97, 8, P.ironMid, 'iron');
    // Chin plate rim
    box(-3, 86, 6, 3, 88, 7, P.ironDark, 'iron');

    // Glowing dual ember-slit visor (2 voxels tall & 2 voxels deep in Z for LOD1 survival!)
    for (const s of [-1, 1]) {
      box(s * 1, 93, 5, s * 4, 94, 6, (x, y) => {
        if (Math.abs(x) === 2 && y === 94) return P.emberHot(x, y, 6);
        return P.emberCore(x, y, 6);
      }, 'eye_luminous');
      point(s * 2, 93, 7, P.emberHot(s * 2, 93, 7), 'eye_luminous');
    }
  }, 'fabric');

  // ARMS & FOREARMS: draped cult sleeves + wrapped soot hands
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const sx = s * 11.5;
    const ex = s * 13.0;
    const loX = Math.floor(Math.min(s * 8.5, ex)) - 4;
    const hiX = Math.ceil(Math.max(s * 8.5, ex)) + 4;

    part(`arm_${side}`, 'chest', [sx, 80, 0], [loX, 60, -5], [hiX, 85, 5], ({ rod }) => {
      rod(
        [
          [s * 8.5, 80.5, 0.0, 3.8],
          [sx, 80.0, 0.0, 3.5],
          [ex, 71.0, 0.2, 3.1],
          [ex, 62.5, 0.5, 3.4],
        ],
        (x, y, z) => (y <= 64 ? P.ashChar(x, y, z) : P.ashSoot(x, y, z)),
        'fabric',
      );
    }, 'fabric');

    part(`forearm_${side}`, `arm_${side}`, [ex, 63, 0.5], [Math.floor(ex) - 4, 42, -4], [Math.ceil(ex) + 4, 66, 8], ({ rod, box }) => {
      rod(
        [
          [ex, 64.0, 0.5, 3.2],
          [ex, 56.0, 2.2, 2.8],
          [ex, 49.0, 4.0, 2.4],
        ],
        (x, y, z) => {
          if (y >= 54 && y <= 55) return P.crimsonRobe(x, y, z);
          return y <= 53 ? P.ashChar(x, y, z) : P.ashDust(x, y, z);
        },
        'fabric',
      );
      // Rope-wrapped cuff & clenched ash-stained hand ready for weapon socket
      box(Math.round(ex) - 2, 44, 2, Math.round(ex) + 2, 49, 6, (x, y, z) => {
        if (y >= 48) return P.ropeHemp(x, y, z);
        return P.skinAsh(x, y, z);
      }, 'fabric');
    }, 'fabric');
  }

  // LEGS & SHINS: ash trousers + worn leather cult boots grounded flush at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const lx = s * 5.0;
    const loX = Math.floor(lx) - 5;
    const hiX = Math.ceil(lx) + 5;

    part(`leg_${side}`, 'hips', [lx, 46, 0], [loX, 23, -6], [hiX, 51, 6], ({ rod }) => {
      rod(
        [
          [lx, 48.0, 0.0, 4.4],
          [lx, 36.0, 0.4, 3.8],
          [lx, 25.0, 0.5, 3.4],
        ],
        (x, y, z) => (y <= 29 ? P.ashChar(x, y, z) : P.ashSoot(x, y, z)),
        'fabric',
      );
    }, 'fabric');

    part(`shin_${side}`, `leg_${side}`, [lx, 25, 0.5], [loX, 0, -5], [hiX, 28, 9], (helpers) => {
      helpers.rod(
        [
          [lx, 26.5, 0.5, 3.35],
          [lx, 18.0, 0.2, 3.1],
        ],
        P.ashChar,
        'fur',
      );
      drawGroundedBoot(helpers, {
        cx: Math.round(lx),
        zBias: 0.5,
        height: 18,
        bootCol: P.leatherDark,
        soleCol: P.ashChar,
        cuffCol: P.leatherWorn,
        buckleCol: P.ropeHemp,
        buckleMat: 'fur',
        bootMat: 'fur',
      });
    }, 'fur');
  }
}

// ---------------------------------------------------------------------------
// 2. cfam_cinder_cult_pyromancer (T2, 114 vox tall -> 1.824m)
// Draw call plan (12 bones + 4 splits = 16 exact):
//   hips: fabric + silk (lower ember-trimmed crimson stole panels) [+1]
//   spine: fabric
//   chest: silk + emissive_rune (ember-embroidered stole sigils) [+1]
//   head: fabric (crimson-ash cowl) + brass (cracked-crown diadem) [+1]
//   arm_l/r: fabric, forearm_l: stone, forearm_r: stone + emissive_rune [+1]
//   leg_l/r: fabric, shin_l/r: fur
// ---------------------------------------------------------------------------
function sculptPyromancer({ part }) {
  // HIPS (main): tall ceremonial charcoal robe skirt with twin crimson stole tails (0 floating voxels!)
  part('hips', 'root', [0, 49, 0], [-15, 25, -11], [15, 58, 12], ({ loftSuper, box }) => {
    loftSuper(
      27,
      56,
      (_y, t) => {
        const flare = (1 - t) * (1 - t) * 2.0;
        return {
          cx: 0,
          cz: -0.2 * (1 - t),
          rx: 9.2 + flare,
          rz: 7.6 + flare * 0.85,
          pow: 2.35,
        };
      },
      (x, y, z, edge) => {
        if (y <= 35 && edge < 0.68) return null;
        if (y >= 51 && y <= 53 && edge > 0.75) return [P.crimsonRobe(x, y, z), 'silk'];
        if (y <= 31) return P.ashChar(x, y, z);
        return P.ashSoot(x, y, z);
      },
      'fabric',
    );
    // Twin hanging ember-embroidered lower ritual stole panels (front + rear)
    for (const sx of [-4, 4]) {
      box(sx - 1, 27, 8, sx + 1, 53, 9, (x, y, z) => {
        if (y === 27 || y === 28) return P.bronzeTarnished(x, y, z);
        if (x === sx && (y % 6 === 2 || y % 6 === 3)) return P.emberHot(x, y, z);
        return P.crimsonRobe(x, y, z);
      }, 'silk');
    }
    box(-5, 28, -9, 5, 52, -8, (x, y, z) => (y <= 30 ? P.bronzeTarnished(x, y, z) : P.crimsonDark(x, y, z)), 'silk');
  }, 'fabric');

  // SPINE: fitted charcoal robe waist with gilded ember belt motif
  part('spine', 'hips', [0, 56, 0], [-11, 53, -9], [11, 70, 9], ({ loftSuper }) => {
    loftSuper(
      54,
      68,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 * t,
        rx: 8.3 + t * 1.7,
        rz: 6.6 + t * 1.1,
        pow: 2.35,
      }),
      (x, y, z) => {
        if (y >= 56 && y <= 58 && z > 3 && Math.abs(x) <= 3) return P.bronzeTarnished(x, y, z);
        if (Math.abs(x) === 4 && z > 4) return P.crimsonRobe(x, y, z);
        return P.ashChar(x, y, z);
      },
      'fabric',
    );
  }, 'fabric');

  // CHEST: layered crimson-ash cowl mantle & ember-embroidered ritual stole
  part('chest', 'spine', [0, 67, 0], [-16, 65, -13], [16, 91, 12], ({ loftSuper, box }) => {
    loftSuper(
      66,
      87,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 - t * 0.4,
        rx: 9.8 + Math.sin(t * Math.PI * 0.72) * 2.4,
        rz: 7.4 + Math.sin(t * Math.PI * 0.72) * 1.2,
        pow: 2.35,
      }),
      (x, y, z) => {
        // Vertical twin stole bands running down chest
        if (z >= 5.8 && Math.abs(Math.abs(x) - 4) <= 1.4) {
          if (Math.abs(x) === 4 && (y === 70 || y === 71 || y === 76 || y === 77 || y === 82)) {
            return [P.emberHot(x, y, z), 'emissive_rune'];
          }
          return P.crimsonBright(x, y, z);
        }
        // Dark under-vest center diamond emblem
        if (z >= 6.5 && Math.abs(x) + Math.abs(y - 76) <= 3) {
          if (Math.abs(x) + Math.abs(y - 76) <= 1.5) return [P.emberCore(x, y, z), 'emissive_rune'];
          return P.bronzeTarnished(x, y, z);
        }
        return P.crimsonDark(x, y, z);
      },
      'silk',
    );
    // Broad arched crimson-ash ritual shoulder yoke & high standing collar
    loftSuper(
      77,
      89,
      (y, t) => ({
        cx: 0,
        cz: -0.8,
        rx: 13.6 - t * 4.5,
        rz: 9.4 - t * 2.8,
        pow: 2.25,
        inner: y < 86 ? 0.62 : 0,
      }),
      (x, y, z) => {
        if (y === 88 || y === 89) return P.bronzeTarnished(x, y, z);
        if (y === 78 && z >= 3) return [P.emberCore(x, y, z), 'emissive_rune'];
        return y <= 81 ? P.ashSoot(x, y, z) : P.crimsonRobe(x, y, z);
      },
      'silk',
    );
    // Graceful swept crimson-ash ceremonial mantle welded flush to shoulder yoke (zero side gap!)
    for (let y = 50; y <= 84; y += 1) {
      const t = (84 - y) / 34;
      const halfW = Math.round(9.2 + t * 1.2);
      const zIn = Math.round(-6.8 - t * 1.6);
      const zOut = Math.round(-8.8 - t * 2.0);
      for (let x = -halfW; x <= halfW; x += 1) {
        const wave = Math.round(Math.sin(x * 0.55) * 0.45);
        for (let z = zOut + wave; z <= zIn + wave; z += 1) {
          let col = P.crimsonDark(x, y, z);
          let mat = 'silk';
          if (Math.abs(x) <= 2 && y >= 58 && y <= 76 && (y % 5 <= 1)) {
            col = P.emberCore(x, y, z);
            mat = 'emissive_rune';
          } else if (Math.abs(x) === halfW || y <= 51) {
            col = P.bronzeTarnished(x, y, z);
          }
          box(x, y, z, x, y, z, col, mat);
        }
      }
    }
    box(-4, 86, -3, 4, 90, 3, P.crimsonDark, 'silk');
  }, 'silk');

  // HEAD: crimson-ash cowl + cracked 5-prong tarnished bronze crown diadem + glowing amber eyes
  part('head', 'chest', [0, 88, 0.5], [-10, 86, -11], [10, 114, 10], ({ ellipsoid, box, rod, point }) => {
    // Warm shadowed pyromancer face under cowl (richer cheek/nose sculpting)
    ellipsoid(0, 95.5, 0.8, 5.1, 6.2, 5.3, (x, y, z) => {
      if (z >= 2.8 && y <= 98 && y >= 90) {
        if (y <= 92) return mixHex(P.skinAsh(x, y, z), 0x452d2a, 0.35);
        return mixHex(P.skinAsh(x, y, z), 0xa87c6c, 0.25);
      }
      return P.ashChar(x, y, z);
    }, 'fabric');
    box(-3, 86, -2, 3, 91, 3, P.ashChar, 'fabric');
    box(0, 93, 5, 0, 95, 6, P.skinAsh, 'fabric');

    // Luminous ember eyes recessed cleanly behind cowl brow (2-vox Z depth!)
    for (const s of [-1, 1]) {
      box(s * 2, 95, 5, s * 3, 96, 6, (x, y) => (
        Math.abs(x) === 2 && y === 96 ? P.emberHot(x, y, 6) : P.emberCore(x, y, 6)
      ), 'eye_luminous');
      point(s * 2, 94, 5, P.ashChar(s * 2, 94, 5), 'fabric');
    }

    // Sculpted crimson-ash cowl framing sides, crown & rear sweep
    ellipsoid(0, 97, -0.8, 7.8, 8.6, 8.0, (x, y, z) => {
      if (z >= 2.4 && Math.abs(x) <= 4.7 && y >= 89 && y <= 99) return null;
      if (Math.abs(x) >= 4.2 && z >= 2.0 && y <= 99) return P.crimsonBright(x, y, z);
      return y >= 100 ? P.crimsonRobe(x, y, z) : P.ashSoot(x, y, z);
    }, 'fabric', 0.62);
    // Pointed swept cowl ridge
    rod(
      [
        [0, 101, -2.5, 4.8],
        [0, 105, -5.8, 3.3],
        [0, 107.5, -8.5, 1.8],
      ],
      P.crimsonDark,
      'fabric',
    );

    // Cracked-crown tarnished bronze diadem ringing the cowl brow (y = 100..113)
    for (let a = 0; a < 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const rx = 7.6 * Math.cos(ang);
      const rz = 7.8 * Math.sin(ang) - 0.5;
      // Intentional cracked gap on front-right brow (ang near 1.15 rad)
      if (ang > 1.0 && ang < 1.28) continue;
      box(Math.round(rx) - 1, 100, Math.round(rz) - 1, Math.round(rx) + 1, 102, Math.round(rz) + 1, (x, y, z) => {
        if (ang > 0.85 && ang < 1.45) return P.bronzeDark(x, y, z);
        return y === 102 ? P.bronzeTarnished(x, y, z) : P.bronzeDark(x, y, z);
      }, 'brass');
    }
    // 5 jagged asymmetric crown spires anchored cleanly onto the diadem ring
    const spires = [
      [0, 7.2, 113],
      [-5.2, 5.2, 110],
      [5.5, 4.8, 109],
      [-7.2, 0.2, 107],
      [7.2, 0.2, 108],
    ];
    for (const [sx, sz, topY] of spires) {
      rod(
        [
          [sx, 101.5, sz, 1.4],
          [sx * 1.08, (101.5 + topY) * 0.52, sz * 1.05, 1.0],
          [sx * 1.15, topY, sz * 1.08, 0.6],
        ],
        (x, y, z) => (y >= topY - 2 ? P.bronzeTarnished(x, y, z) : P.bronzeDark(x, y, z)),
        'brass',
      );
    }
  }, 'fabric');

  // ARMS: flared bell ceremonial sleeves; FOREARMS: obsidian-banded casting gauntlets
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const sx = s * 12.2;
    const ex = s * 14.0;
    const loX = Math.floor(Math.min(s * 9.0, ex)) - 5;
    const hiX = Math.ceil(Math.max(s * 9.0, ex)) + 5;

    part(`arm_${side}`, 'chest', [sx, 82, 0], [loX, 61, -6], [hiX, 87, 6], ({ rod }) => {
      rod(
        [
          [s * 9.0, 82.5, 0.0, 4.2],
          [sx, 81.5, 0.0, 3.8],
          [ex, 72.0, 0.2, 3.6],
          [ex, 63.0, 0.5, 4.4],
        ],
        (x, y, z) => {
          if (y <= 64) return P.bronzeTarnished(x, y, z);
          if (y <= 67) return P.crimsonBright(x, y, z);
          return P.ashSoot(x, y, z);
        },
        'fabric',
      );
    }, 'fabric');

    part(`forearm_${side}`, `arm_${side}`, [ex, 64, 0.5], [Math.floor(ex) - 5, 43, -5], [Math.ceil(ex) + 5, 67, 9], ({ rod, box }) => {
      // Dark obsidian-banded casting gauntlet with terraced ring segments
      rod(
        [
          [ex, 64.5, 0.5, 3.2],
          [ex, 56.5, 2.2, 2.9],
          [ex, 49.5, 4.2, 2.6],
        ],
        (x, y, z) => {
          if (y === 61 || y === 55 || y === 50) return P.basaltLight(x, y, z);
          return P.obsidian(x, y, z);
        },
        'stone',
      );
      const hx = Math.round(ex);
      box(hx - 2, 45, 2, hx + 2, 49, 6, P.obsidian, 'stone');
      // Glowing ember casting focus ring on right wrist (+X)
      if (s > 0) {
        box(hx - 3, 52, 1, hx + 3, 54, 5, (x, y, z) => {
          if (Math.abs(x - hx) < 2 && z > 1 && z < 5) return null;
          return y === 53 ? P.emberHot(x, y, z) : P.emberCore(x, y, z);
        }, 'emissive_rune');
      }
    }, 'stone');
  }

  // LEGS & SHINS: charcoal ritual trousers + crimson-trimmed cult boots
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const lx = s * 5.2;
    const loX = Math.floor(lx) - 5;
    const hiX = Math.ceil(lx) + 5;

    part(`leg_${side}`, 'hips', [lx, 47, 0], [loX, 24, -6], [hiX, 52, 6], ({ rod }) => {
      rod(
        [
          [lx, 49.0, 0.0, 4.3],
          [lx, 36.5, 0.4, 3.6],
          [lx, 25.5, 0.5, 3.1],
        ],
        (x, y, z) => (y <= 30 ? P.ashChar(x, y, z) : P.ashSoot(x, y, z)),
        'fabric',
      );
    }, 'fabric');

    part(`shin_${side}`, `leg_${side}`, [lx, 26, 0.5], [loX, 0, -5], [hiX, 29, 9], (helpers) => {
      helpers.rod(
        [
          [lx, 27.5, 0.5, 3.0],
          [lx, 19.0, 0.2, 2.75],
        ],
        P.ashChar,
        'fur',
      );
      drawGroundedBoot(helpers, {
        cx: Math.round(lx),
        zBias: 0.5,
        height: 19,
        bootCol: P.leatherDark,
        soleCol: P.ashChar,
        cuffCol: P.crimsonDark,
        buckleCol: P.bronzeTarnished,
        buckleMat: 'fur',
        bootMat: 'fur',
      });
    }, 'fur');
  }
}

// ---------------------------------------------------------------------------
// 3. cfam_cinder_cult_ash_zealot (T3, 120 vox tall -> 1.920m)
// Draw call plan (12 bones + 4 splits = 16 exact):
//   hips: stone (basalt faulds)
//   spine: stone + iron (riveted furnace straps) [+1]
//   chest: stone (cuirass + banner cape) + iron (grille + censer pauldron) + emissive_rune (molten core) [+2]
//   head: iron (horned greathelm) + emissive_rune (molten T-visor) [+1]
//   arm_l/r: stone, forearm_l/r: iron, leg_l/r: stone, shin_l/r: iron
// ---------------------------------------------------------------------------
function sculptAshZealot({ part }) {
  // HIPS (main): heavy basalt plate faulds & iron-rimmed armored skirt
  part('hips', 'root', [0, 51, 0], [-16, 35, -12], [16, 60, 12], ({ loftSuper, box }) => {
    loftSuper(
      40,
      58,
      (_y, t) => ({
        cx: 0,
        cz: 0,
        rx: 12.6 - t * 1.4,
        rz: 9.8 - t * 1.0,
        pow: 2.45,
      }),
      (x, y, z, edge) => {
        if (y === 40 || y === 41) return P.basaltLight(x, y, z);
        if (y >= 54 && edge > 0.72) return P.basaltLight(x, y, z);
        return P.basaltPlate(x, y, z);
      },
      'stone',
    );
    // Stepped basalt tasset plates over thighs
    for (const s of [-1, 1]) {
      box(s * 5, 36, 8, s * 11, 50, 10, (x, y, z) => (
        y === 36 || Math.abs(x) === 11 ? P.basaltLight(x, y, z) : P.basaltPlate(x, y, z)
      ), 'stone');
      box(s * 5, 37, -10, s * 11, 50, -8, P.basaltPlate, 'stone');
    }
    // Center volcanic apron tabard slab
    box(-3, 35, 9, 3, 52, 10, (x, y, z) => (y <= 38 ? P.crimsonDark(x, y, z) : P.basaltPlate(x, y, z)), 'stone');
  }, 'stone');

  // SPINE: armored basalt waist ringed with riveted blackened-iron furnace straps
  part('spine', 'hips', [0, 58, 0], [-13, 55, -11], [13, 72, 11], ({ loftSuper, box }) => {
    loftSuper(
      56,
      70,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 * t,
        rx: 10.6 + t * 2.2,
        rz: 8.4 + t * 1.4,
        pow: 2.45,
      }),
      (x, y, z, edge) => {
        if ((y === 60 || y === 61 || y === 66) && edge > 0.76) return [P.ironDark(x, y, z), 'iron'];
        return P.basaltPlate(x, y, z);
      },
      'stone',
    );
    // Heavy iron furnace buckle on sternum waist
    box(-3, 58, 8, 3, 63, 10, (x, y, z) => (
      Math.abs(x) === 3 || y === 58 || y === 63 ? P.ironMid(x, y, z) : P.ironBlack(x, y, z)
    ), 'iron');
  }, 'stone');

  // CHEST: colossal basalt cuirass, glowing molten chest-fissure grille,
  // spiked censer pauldron (+X right shoulder), tattered volcanic banner cape
  part('chest', 'spine', [0, 69, 0], [-23, 38, -16], [24, 105, 14], ({ loftSuper, box, ellipsoid, rod }) => {
    loftSuper(
      68,
      91,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 - t * 0.4,
        rx: 12.6 + Math.sin(t * Math.PI * 0.75) * 3.4,
        rz: 10.2 + Math.sin(t * Math.PI * 0.72) * 1.7,
        pow: 2.5,
      }),
      (x, y, z) => {
        // Hollow molten chest cavity directly behind front grille bars
        if (z >= 9 && Math.abs(x) <= 4 && y >= 72 && y <= 85) {
          return null;
        }
        // Subtle molten bounce light on the inner stone fissure bevel
        if (z >= 8 && Math.abs(x) === 5 && y >= 72 && y <= 85) {
          return mixHex(P.basaltPlate(x, y, z), 0xff6b1a, 0.28);
        }
        if (y >= 88 && z >= 0) return P.basaltLight(x, y, z);
        if (Math.abs(x) >= 12 && y >= 81) return P.basaltLight(x, y, z);
        return P.basaltPlate(x, y, z);
      },
      'stone',
    );

    // Glowing molten chest-fissure core deeply inset behind grille
    box(-4, 72, 7, 4, 85, 8, (x, y) => (
      Math.abs(x) <= 2 && y >= 75 && y <= 82 ? P.emberHot(x, y, 8) : P.emberCore(x, y, 8)
    ), 'emissive_rune');
    // Blackened-iron chest-fissure furnace grille bars + riveted frame
    box(-5, 71, 9, 5, 86, 11, (x, y, z) => {
      const isFrame = Math.abs(x) === 5 || y === 71 || y === 86;
      const isBar = (x === -2 || x === 0 || x === 2) || y === 78;
      if (!isFrame && !isBar) return null;
      return isFrame ? P.ironMid(x, y, z) : P.ironBlack(x, y, z);
    }, 'iron');

    // Heavy stepped basalt left pauldron (-X)
    ellipsoid(-15.0, 86.5, 0, 5.8, 5.2, 7.2, (x, y, z) => (
      y >= 89 ? P.basaltLight(x, y, z) : P.basaltPlate(x, y, z)
    ), 'stone');
    box(-19, 89, -2, -16, 93, 2, P.ironMid, 'iron');

    // Massive asymmetric spiked iron CENSER PAULDRON on right shoulder (+X) with ember vents!
    ellipsoid(16.0, 88.5, 0, 6.2, 5.8, 7.4, (x, y, z) => (
      y >= 91 ? P.ironMid(x, y, z) : P.ironDark(x, y, z)
    ), 'iron');
    // Elevated iron censer chimney cage rising to y = 104
    box(14, 92, -3, 20, 100, 3, (x, y, z) => {
      const onWall = Math.abs(x - 17) >= 2 || Math.abs(z) >= 2;
      if (!onWall) return null;
      if ((y >= 95 && y <= 97) && ((x === 17) || (z === 0))) return null;
      return y === 100 ? P.ironMid(x, y, z) : P.ironBlack(x, y, z);
    }, 'iron');
    // Glowing molten coal heart inside censer pauldron vents
    box(15, 93, -2, 19, 98, 2, P.emberHot, 'emissive_rune');
    // Forged censer roof cap + crown spikes
    box(13, 100, -4, 21, 101, 4, P.ironMid, 'iron');
    for (const [sx, sz] of [[14, -3], [20, -3], [14, 3], [20, 3], [17, 0]]) {
      rod([[sx, 101, sz, 1.1], [sx + (sx - 17) * 0.25, 104.5, sz * 1.15, 0.55]], P.ironMid, 'iron');
    }

    // Thick high stone gorget collar framing greathelm
    box(-6, 89, -5, 6, 94, 5, (x, y, z) => {
      if (Math.abs(x) <= 3 && z >= -2 && z <= 3) return null;
      return P.basaltLight(x, y, z);
    }, 'stone');

    // Tattered volcanic banner cape anchored flush into rear backplate (zero side gap!)
    for (let y = 40; y <= 88; y += 1) {
      const t = (88 - y) / 48;
      const halfW = Math.round(9.8 + t * 1.5);
      const zIn = Math.round(-8.2 - t * 2.2);
      const zOut = Math.round(-10.4 - t * 2.8);
      for (let x = -halfW; x <= halfW; x += 1) {
        if (y <= 47) {
          const jag = Math.round(hash3(Math.floor(x / 2), 11, 3) * 6);
          if (y < 40 + jag) continue;
        }
        const wave = Math.round(Math.sin(x * 0.55) * 0.45);
        for (let z = zOut + wave; z <= zIn + wave; z += 1) {
          let col = P.crimsonDark(x, y, z);
          let mat = 'stone';
          if (Math.abs(x) <= 2 && y >= 55 && y <= 76 && (y % 5 <= 1)) {
            col = P.emberCore(x, y, z);
            mat = 'emissive_rune';
          } else if (Math.abs(x) >= halfW - 1 || y <= 49) {
            col = P.crimsonRobe(x, y, z);
          }
          box(x, y, z, x, y, z, col, mat);
        }
      }
    }
    box(-4, 89, -3, 4, 93, 3, P.ironBlack, 'iron');
  }, 'stone');

  // HEAD: tall horned blackened-iron juggernaut greathelm + blazing molten T-slit visor
  part('head', 'chest', [0, 92, 0.5], [-12, 90, -8], [12, 120, 10], ({ loftSuper, box, rod }) => {
    box(-4, 90, -2, 4, 95, 3, P.ironBlack, 'iron');
    // Armored cylindrical-peaked greathelm
    loftSuper(
      93,
      111,
      (_y, t) => ({
        cx: 0,
        cz: 0.4,
        rx: 6.4 - t * 0.8 + (t > 0.78 ? (0.78 - t) * 4.5 : 0),
        rz: 7.0 - t * 0.8,
        pow: 2.3,
      }),
      (x, y, z) => {
        // Recessed horizontal + vertical T-slit ember visor opening
        if (z >= 5.2 && ((y >= 100 && y <= 102 && Math.abs(x) <= 4) || (Math.abs(x) <= 1 && y >= 96 && y <= 102))) {
          return P.emberHot(x, y, z);
        }
        if (y === 94 || y === 104 || y === 109) return P.ironMid(x, y, z);
        return P.ironDark(x, y, z);
      },
      'iron',
    );
    // Re-stamp blazing T-slit visor explicitly on emissive_rune channel
    box(-4, 100, 6, 4, 101, 7, P.emberHot, 'eye_luminous');
    box(-1, 96, 6, 1, 102, 7, P.emberCore, 'eye_luminous');
    // Raised brow keel & central crest blade rising to y = 119
    box(-1, 104, -5, 1, 114, 7, (x, y, z) => (y >= 112 ? P.ironMid(x, y, z) : P.ironDark(x, y, z)), 'iron');
    // Swept forged crown horns flanking the greathelm (reaching y = 120 = 1.920m!)
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 5.0, 106.0, 1.0, 1.9],
          [s * 8.6, 111.5, 0.5, 1.5],
          [s * 9.8, 118.5, -1.5, 0.85],
        ],
        (x, y, z) => (y >= 114 ? P.ironMid(x, y, z) : P.ironDark(x, y, z)),
        'iron',
      );
    }
  }, 'iron');

  // ARMS: thick basalt bicep plates; FOREARMS: blackened-iron spiked vambraces & gauntlets
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const sx = s * 14.5;
    const ex = s * 16.5;
    const loX = Math.floor(Math.min(s * 10.5, ex)) - 5;
    const hiX = Math.ceil(Math.max(s * 10.5, ex)) + 5;

    part(`arm_${side}`, 'chest', [sx, 83, 0], [loX, 62, -6], [hiX, 88, 6], ({ rod }) => {
      rod(
        [
          [s * 10.5, 83.5, 0.0, 4.8],
          [sx, 82.0, 0.0, 4.4],
          [ex, 73.0, 0.4, 3.8],
          [ex, 64.0, 0.5, 3.6],
        ],
        (x, y, z) => (y >= 78 || y <= 66 ? P.basaltLight(x, y, z) : P.basaltPlate(x, y, z)),
        'stone',
      );
    }, 'stone');

    part(`forearm_${side}`, `arm_${side}`, [ex, 65, 0.5], [Math.floor(ex) - 5, 42, -5], [Math.ceil(ex) + 5, 68, 9], ({ rod, box }) => {
      rod(
        [
          [ex, 65.5, 0.5, 3.9],
          [ex, 56.5, 2.5, 3.6],
          [ex, 49.0, 4.2, 3.3],
        ],
        (x, y, z) => (y >= 62 || y <= 51 ? P.ironMid(x, y, z) : P.ironDark(x, y, z)),
        'iron',
      );
      const hx = Math.round(ex);
      box(hx - 3, 44, 2, hx + 3, 49, 7, P.ironBlack, 'iron');
      box(hx + s * 3, 46, 4, hx + s * 4, 48, 6, P.ironMid, 'iron');
    }, 'iron');
  }

  // LEGS: massive basalt cuisses & knee cops; SHINS: blackened-iron greaves & sabatons at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const lx = s * 6.4;
    const loX = Math.floor(lx) - 6;
    const hiX = Math.ceil(lx) + 6;

    part(`leg_${side}`, 'hips', [lx, 49, 0], [loX, 24, -7], [hiX, 53, 8], ({ rod, box }) => {
      rod(
        [
          [lx, 50.5, 0.0, 5.4],
          [lx, 38.0, 0.4, 4.9],
          [lx, 26.5, 0.6, 4.4],
        ],
        P.basaltPlate,
        'stone',
      );
      // Heavy protruding basalt knee cop
      box(Math.round(lx) - 3, 25, 3, Math.round(lx) + 3, 31, 6, P.basaltLight, 'stone');
    }, 'stone');

    part(`shin_${side}`, `leg_${side}`, [lx, 27, 0.6], [loX, 0, -5], [hiX, 30, 10], (helpers) => {
      helpers.rod(
        [
          [lx, 28.5, 0.5, 4.3],
          [lx, 19.0, 0.2, 3.8],
        ],
        P.ironDark,
        'iron',
      );
      drawGroundedBoot(helpers, {
        cx: Math.round(lx),
        zBias: 0.6,
        height: 21,
        bootCol: P.ironDark,
        soleCol: P.ironBlack,
        cuffCol: P.ironMid,
        buckleCol: P.ironMid,
        buckleMat: 'iron',
        bootMat: 'iron',
        toeCapCol: P.ironMid,
        toeCapMat: 'iron',
      });
    }, 'iron');
  }
}

export const ACOLYTE_PACK = createFactionAssetEntry({
  assetId: 'cfam_cinder_cult_acolyte',
  name: '烬渊教团侍僧',
  nameEn: 'Cinder Abyss Cult Acolyte',
  lore: '游荡于烬蚀焦林与黑曜祭坛营地的底层狂信徒，身披焦黑灰烬兜帽长袍，面覆带余烬目缝的生铁半面具，腰悬麻绳烬囊，袍摆破烂焦枯。',
  factionId: 'cinder_crown_cult',
  speciesId: 'cinder_cult_acolyte',
  tier: 1,
  subBiomes: CINDER_SUB_BIOMES,
  tags: ['fauna', 'creature', 'hostile', 'faction', 'cinder_crown_cult', 'cultist', 'biped', 'cinder_charred_thicket'],
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.32, y: 0, z: -0.24 }),
    max: Object.freeze({ x: 0.32, y: 1.75, z: 0.24 }),
  }),
  sharedMaterialKeys: ['fabric', 'silk', 'fur', 'iron', 'emissive_rune', 'eye_luminous'],
  eyeGlowHex: '#ff6b1a',
  eyeGlow01: 0.75,
  irisHex: '#ff6b1a',
  eyelidHex: '#353942',
  motionProfile: ACOLYTE_MOTION_PROFILE,
  motionFit: ACOLYTE_MOTION_FIT,
  sockets: Object.freeze([
    makeSocket('hand.R', 'forearm_r', 0.0, -0.26, 0.08),
    makeSocket('hand.L', 'forearm_l', 0.0, -0.26, 0.08),
    makeSocket('back.high', 'chest', 0.0, 0.28, -0.16),
    makeSocket('head', 'head', 0.0, 0.26, 0.0),
  ]),
  combatStats: {
    level: 3,
    maxHp: 34,
    ac: 12,
    speed: 9.2,
    abilities: { STR: 10, DEX: 13, CON: 11, INT: 11, WIS: 12, CHA: 11 },
    actions: ['quick_dagger_slash', 'cinder_dust_toss'],
    xpReward: 150,
  },
  variantSummary: 'Hooded soot-charred ash robe, iron half-mask with ember-slit visor, rope-tied cinder pouch, tattered hem.',
  buildRigFn(id, ctx) {
    return buildFactionHumanoidHandle({
      assetId: id,
      ctx,
      motionProfile: ACOLYTE_MOTION_PROFILE,
      motionFit: ACOLYTE_MOTION_FIT,
      sculpt: sculptAcolyte,
      extraMeta: { factionId: 'cinder_crown_cult', tier: 1 },
    });
  },
});

export const PYROMANCER_PACK = createFactionAssetEntry({
  assetId: 'cfam_cinder_cult_pyromancer',
  name: '烬渊教团炎术师',
  nameEn: 'Cinder Abyss Cult Pyromancer',
  lore: '主持黑曜祭坛仪典的二阶施法者，猩红灰烬兜帽外加戴裂纹青铜冠冕，层叠圣带刺绣炽热余烬符纹，双腕套着黑曜石环护手。',
  factionId: 'cinder_crown_cult',
  speciesId: 'cinder_cult_pyromancer',
  tier: 2,
  subBiomes: CINDER_SUB_BIOMES,
  tags: ['fauna', 'creature', 'hostile', 'faction', 'cinder_crown_cult', 'cultist', 'caster', 'biped', 'cinder_charred_thicket'],
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.34, y: 0, z: -0.26 }),
    max: Object.freeze({ x: 0.34, y: 1.83, z: 0.26 }),
  }),
  sharedMaterialKeys: ['fabric', 'silk', 'brass', 'stone', 'fur', 'emissive_rune', 'eye_luminous'],
  eyeGlowHex: '#ffb347',
  eyeGlow01: 0.85,
  irisHex: '#ffb347',
  eyelidHex: '#6e1b26',
  motionProfile: PYROMANCER_MOTION_PROFILE,
  motionFit: PYROMANCER_MOTION_FIT,
  sockets: Object.freeze([
    makeSocket('hand.R', 'forearm_r', 0.0, -0.28, 0.09),
    makeSocket('hand.L', 'forearm_l', 0.0, -0.28, 0.09),
    makeSocket('back.high', 'chest', 0.0, 0.30, -0.18),
    makeSocket('head', 'head', 0.0, 0.32, 0.0),
  ]),
  combatStats: {
    level: 6,
    maxHp: 58,
    ac: 14,
    speed: 9.0,
    abilities: { STR: 10, DEX: 12, CON: 13, INT: 16, WIS: 14, CHA: 14 },
    actions: ['cinder_bolt', 'ember_stole_flare', 'ash_veil'],
    xpReward: 340,
  },
  variantSummary: 'Cracked-crown tarnished bronze diadem over crimson-ash cowl, ember-embroidered ritual stole, obsidian-banded casting gauntlets.',
  buildRigFn(id, ctx) {
    return buildFactionHumanoidHandle({
      assetId: id,
      ctx,
      motionProfile: PYROMANCER_MOTION_PROFILE,
      motionFit: PYROMANCER_MOTION_FIT,
      sculpt: sculptPyromancer,
      extraMeta: { factionId: 'cinder_crown_cult', tier: 2 },
    });
  },
});

export const ASH_ZEALOT_PACK = createFactionAssetEntry({
  assetId: 'cfam_cinder_cult_ash_zealot',
  name: '烬渊教团灰烬狂热者',
  nameEn: 'Cinder Abyss Cult Ash Zealot',
  lore: '驻守烬冠祭坛前庭的三阶重装狂热巨汉，玄武岩与黑铁重甲包裹全身，右肩负棘刺熔炉香肩甲，胸甲裂隙铁格内燃着赤金熔火，背披残破火山战幡披风。',
  factionId: 'cinder_crown_cult',
  speciesId: 'cinder_cult_ash_zealot',
  tier: 3,
  subBiomes: CINDER_SUB_BIOMES,
  tags: ['fauna', 'creature', 'hostile', 'faction', 'cinder_crown_cult', 'cultist', 'elite', 'biped', 'cinder_charred_thicket'],
  dignityTier: 'ApexRegal',
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.44, y: 0, z: -0.28 }),
    max: Object.freeze({ x: 0.44, y: 1.92, z: 0.28 }),
  }),
  sharedMaterialKeys: ['stone', 'iron', 'emissive_rune', 'eye_luminous'],
  eyeGlowHex: '#ff6b1a',
  eyeGlow01: 0.95,
  irisHex: '#ffb347',
  eyelidHex: '#202329',
  motionProfile: ZEALOT_MOTION_PROFILE,
  motionFit: ZEALOT_MOTION_FIT,
  sockets: Object.freeze([
    makeSocket('hand.R', 'forearm_r', 0.0, -0.30, 0.10),
    makeSocket('hand.L', 'forearm_l', 0.0, -0.30, 0.10),
    makeSocket('back.high', 'chest', 0.0, 0.34, -0.22),
    makeSocket('head', 'head', 0.0, 0.34, 0.0),
  ]),
  combatStats: {
    level: 9,
    maxHp: 118,
    ac: 18,
    speed: 8.6,
    abilities: { STR: 18, DEX: 11, CON: 17, INT: 10, WIS: 13, CHA: 14 },
    actions: ['obsidian_cleave', 'censer_ember_burst', 'zealot_charge'],
    xpReward: 680,
  },
  variantSummary: 'Tall heavy basalt-plate and blackened-iron juggernaut with spiked censer pauldron, glowing molten chest-fissure grille, tattered volcanic banner cape.',
  buildRigFn(id, ctx) {
    return buildFactionHumanoidHandle({
      assetId: id,
      ctx,
      motionProfile: ZEALOT_MOTION_PROFILE,
      motionFit: ZEALOT_MOTION_FIT,
      sculpt: sculptAshZealot,
      extraMeta: { factionId: 'cinder_crown_cult', tier: 3 },
    });
  },
});

export const CINDER_CULT_ENTRIES = Object.freeze([
  ACOLYTE_PACK.entry,
  PYROMANCER_PACK.entry,
  ASH_ZEALOT_PACK.entry,
]);

export const CINDER_CULT_VARIANT_MATRICES = Object.freeze({
  cfam_cinder_cult_acolyte: ACOLYTE_PACK.variantMatrix,
  cfam_cinder_cult_pyromancer: PYROMANCER_PACK.variantMatrix,
  cfam_cinder_cult_ash_zealot: ASH_ZEALOT_PACK.variantMatrix,
});
