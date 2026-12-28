/**
 * @file src/content/packs/fauna/faction_cult_and_pirates/blackSailPirates.js
 * Three articulated hostile archetypes for the Black Sail Pirates (`blacksail_corsair_syndicate`),
 * deployed across `coastal_saltmarsh_harbor` and pirate cove camps:
 *   1. `cfam_blacksail_pirate_deckhand` (T1, ~1.73m)
 *   2. `cfam_blacksail_pirate_gunner` (T2, ~1.81m)
 *   3. `cfam_blacksail_pirate_captain` (T3, ~1.90m)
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
  drawPaintedEyePair,
  hash3,
  makeSocket,
  mixHex,
} from './factionBuilders.js';

const PIRATE_SUB_BIOMES = Object.freeze(['coastal_saltmarsh_harbor', 'pirate_cove_camp']);

const DECKHAND_MOTION_PROFILE = createFactionMotionProfile({
  idle: 'prowl',
  strideHz: 1.62,
  sway: 0.048,
  attackStyle: 'nimble_stab',
  moodTint: 'hazel',
});

const GUNNER_MOTION_PROFILE = createFactionMotionProfile({
  idle: 'guard',
  strideHz: 1.46,
  sway: 0.044,
  attackStyle: 'shield_bash',
  moodTint: 'hazel',
});

const CAPTAIN_MOTION_PROFILE = createFactionMotionProfile({
  idle: 'guard',
  strideHz: 1.42,
  sway: 0.052,
  attackStyle: 'club_overhead',
  moodTint: 'amber',
});

const DECKHAND_MOTION_FIT = createFactionMotionFit({ kneeY: 25, handLocalY: -16, handLocalZ: 5, faceLocalY: 8, faceLocalZ: 7 });
const GUNNER_MOTION_FIT = createFactionMotionFit({ kneeY: 26, handLocalY: -17, handLocalZ: 5, faceLocalY: 9, faceLocalZ: 7 });
const CAPTAIN_MOTION_FIT = createFactionMotionFit({ kneeY: 27, handLocalY: -18, handLocalZ: 5, faceLocalY: 9, faceLocalZ: 7 });

// ---------------------------------------------------------------------------
// 1. cfam_blacksail_pirate_deckhand (T1, 108 vox tall -> 1.728m)
// Draw call plan (12 bones + 4 splits = 16 exact):
//   hips: fabric (navy deck trousers + red sash) + fur (leather waist belt & pouch) [+1]
//   spine: fabric (striped lower deck shirt)
//   chest: fabric (cream/navy stripes) + fur (leather baldric) + brass (buckle & studs) [+2]
//   head: skin_living + fabric (knotted crimson headscarf bandana) [+1]
//   arm_l/r: fabric, forearm_l/r: skin_living, leg_l/r: fabric, shin_l/r: fur
// ---------------------------------------------------------------------------
function sculptDeckhand({ part }) {
  // HIPS (main): slate-navy deck trousers, knotted red waist sash & sea-leather belt
  part('hips', 'root', [0, 48, 0], [-13, 39, -10], [13, 56, 10], ({ loftSuper, box, rod }) => {
    loftSuper(
      40,
      55,
      (_y, t) => ({
        cx: 0,
        cz: 0,
        rx: 9.2 - t * 0.6,
        rz: 7.2 - t * 0.4,
        pow: 2.35,
      }),
      (x, y, z, edge) => {
        if (y >= 51 && y <= 53 && edge > 0.78) return [P.leatherDark(x, y, z), 'fur'];
        if (y >= 48 && y <= 50 && edge > 0.74) return P.crimsonBright(x, y, z);
        return P.sailNavy(x, y, z);
      },
      'fabric',
    );
    // Hanging red waist sash knot tails on left hip (-X)
    rod(
      [
        [-8.8, 49.0, 2.0, 1.5],
        [-10.2, 44.0, 3.0, 1.3],
        [-10.8, 40.0, 3.2, 1.0],
      ],
      P.crimsonRobe,
      'fabric',
    );
    // Sea-leather utility pouch on right hip (+X)
    box(8, 43, -2, 11, 49, 3, (x, y, z) => (
      y === 48 ? P.leatherWorn(x, y, z) : P.leatherMid(x, y, z)
    ), 'fur');
    // Rope-wrapped leather belt clasp front
    box(-2, 51, 6, 2, 53, 8, P.leatherWorn, 'fur');
  }, 'fabric');

  // SPINE: lower weathered cream-and-navy striped deck shirt tucked cleanly into sash
  part('spine', 'hips', [0, 55, 0], [-10, 53, -8], [10, 68, 8], ({ loftSuper }) => {
    loftSuper(
      54,
      67,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 * t,
        rx: 7.8 + t * 1.4,
        rz: 6.1 + t * 0.9,
        pow: 2.35,
      }),
      (x, y, z) => {
        const stripe = Math.floor(y / 3) % 2 === 0;
        const salt = hash3(x, y, z) > 0.88 && y <= 59;
        if (salt) return mixHex(P.sailCream(x, y, z), P.oilskinSalt(x, y, z), 0.35);
        return stripe ? P.sailCream(x, y, z) : P.sailNavy(x, y, z);
      },
      'fabric',
    );
  }, 'fabric');

  // CHEST: cream-and-navy striped shirt with open laced collar & cross-chest leather baldric
  part('chest', 'spine', [0, 66, 0], [-14, 65, -10], [14, 86, 10], ({ loftSuper, box }) => {
    loftSuper(
      66,
      83,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 - t * 0.3,
        rx: 9.2 + Math.sin(t * Math.PI * 0.72) * 2.0,
        rz: 6.9 + Math.sin(t * Math.PI * 0.70) * 1.0,
        pow: 2.35,
      }),
      (x, y, z) => {
        // Diagonal cross-chest leather baldric (front & back)
        const dBald = Math.abs(x - (y - 74) * 0.72);
        if (dBald <= 1.7 && Math.abs(z) >= 5.2) {
          if (z >= 6.0 && Math.abs(y - 74) <= 1.6 && Math.abs(x) <= 1.8) {
            return [P.goldBraid(x, y, z), 'brass'];
          }
          if (z >= 5.5 && (y === 69 || y === 79)) {
            return [P.goldBraid(x, y, z), 'brass'];
          }
          return [P.leatherMid(x, y, z), 'fur'];
        }
        // Open sailor V-collar showing tanned neck/throat patch
        if (z >= 5.8 && y >= 78 && Math.abs(x) <= Math.round((y - 77) * 0.55)) {
          return mixHex(P.skinBronze(x, y, z), 0xb88662, 0.3);
        }
        const stripe = Math.floor(y / 3) % 2 === 0;
        return stripe ? P.sailCream(x, y, z) : P.sailNavy(x, y, z);
      },
      'fabric',
    );
    // Brass ring & baldric stud plate on center chest
    box(-1, 72, 7, 2, 75, 9, (x, y, z) => (
      x === 0 && y === 73 ? P.leatherDark(x, y, z) : P.goldBraid(x, y, z)
    ), 'brass');
    // Neck collar ring
    box(-4, 83, -3, 4, 85, 3, P.sailNavy, 'fabric');
  }, 'fabric');

  // HEAD: weathered sun-bronzed face, dark stubble, bold knotted red headscarf bandana (109 vox -> 1.744m)
  part('head', 'chest', [0, 85, 0.5], [-8, 83, -12], [8, 109, 9], ({ ellipsoid, box, rod, point }) => {
    // Fuller neck column
    box(-3, 83, -2, 3, 89, 3, P.skinShade, 'skin_living');
    // Sculpted sailor head with light chin stubble
    ellipsoid(0, 95.5, 0.8, 5.4, 6.2, 5.5, (x, y, z) => {
      if (y <= 92 && z >= 2.0) return mixHex(P.skinShade(x, y, z), P.hairDark(x, y, z), 0.42);
      if (z <= -1.0) return P.hairDark(x, y, z);
      return P.skinBronze(x, y, z);
    }, 'skin_living');
    // Nose bridge & weathered cheek shading
    box(0, 93, 6, 0, 95, 7, P.skinBronze, 'skin_living');
    drawPaintedEyePair(point, { eyeY: 96, eyeZ: 5, spread: 2.5, skinMat: 'skin_living', eyeMat: 'eye_cornea' });
    // Small gold hoop earring painted on right ear (+X)
    point(5, 94, 1, P.goldBraid(5, 94, 1), 'skin_living');
    point(-5, 94, 1, P.skinBronze(-5, 94, 1), 'skin_living');
    point(5, 95, 1, P.skinBronze(5, 95, 1), 'skin_living');

    // Smooth knotted red headscarf bandana wrapping crown & forehead (y = 98..108)
    ellipsoid(0, 100.5, 0.0, 6.3, 6.8, 6.6, (x, y, z) => {
      if (y < 98 && z > 1.2) return null;
      if (y === 98 && z >= 1.0) return P.crimsonBright(x, y, z);
      if (y === 100 || y === 104) return P.crimsonDark(x, y, z);
      return P.crimsonRobe(x, y, z);
    }, 'fabric');
    // Trailing knotted bandana tails hanging cleanly behind skull
    ellipsoid(0, 98, -6.2, 2.2, 1.8, 1.8, P.crimsonBright, 'fabric');
    rod(
      [
        [-1, 97.5, -6.8, 1.3],
        [-2.8, 93.5, -9.2, 1.1],
        [-3.4, 89.5, -10.5, 0.8],
      ],
      P.crimsonRobe,
      'fabric',
    );
    rod(
      [
        [1, 97.5, -6.8, 1.3],
        [2.6, 94.0, -8.8, 1.0],
        [3.8, 90.5, -9.8, 0.8],
      ],
      P.crimsonBright,
      'fabric',
    );
  }, 'skin_living');

  // ARMS: rolled striped short sleeves; FOREARMS: bronzed sailor arms & wrapped wrists
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const sx = s * 11.2;
    const ex = s * 12.6;
    const loX = Math.floor(Math.min(s * 8.5, ex)) - 4;
    const hiX = Math.ceil(Math.max(s * 8.5, ex)) + 4;

    part(`arm_${side}`, 'chest', [sx, 80, 0], [loX, 61, -5], [hiX, 85, 5], ({ rod }) => {
      rod(
        [
          [s * 8.5, 80.5, 0.0, 3.7],
          [sx, 79.8, 0.0, 3.4],
          [ex, 70.5, 0.2, 3.0],
          [ex, 63.0, 0.5, 3.2],
        ],
        (x, y, z) => (y <= 65 ? P.sailCream(x, y, z) : (Math.floor(y / 3) % 2 === 0 ? P.sailCream(x, y, z) : P.sailNavy(x, y, z))),
        'fabric',
      );
    }, 'fabric');

    part(`forearm_${side}`, `arm_${side}`, [ex, 63, 0.5], [Math.floor(ex) - 4, 43, -4], [Math.ceil(ex) + 4, 66, 8], ({ rod, box }) => {
      rod(
        [
          [ex, 64.0, 0.5, 2.8],
          [ex, 55.5, 2.2, 2.5],
          [ex, 49.0, 4.0, 2.25],
        ],
        (x, y, z) => (y >= 50 && y <= 52 ? P.crimsonRobe(x, y, z) : P.skinBronze(x, y, z)),
        'skin_living',
      );
      box(Math.round(ex) - 2, 44, 2, Math.round(ex) + 2, 49, 6, P.skinShade, 'skin_living');
    }, 'skin_living');
  }

  // LEGS: weathered navy canvas slops; SHINS: cuffed leather sea-boots grounded at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const lx = s * 5.0;
    const loX = Math.floor(lx) - 5;
    const hiX = Math.ceil(lx) + 5;

    part(`leg_${side}`, 'hips', [lx, 46, 0], [loX, 23, -6], [hiX, 50, 6], ({ rod }) => {
      rod(
        [
          [lx, 48.0, 0.0, 4.1],
          [lx, 36.0, 0.4, 3.6],
          [lx, 25.0, 0.5, 3.2],
        ],
        (x, y, z) => (y <= 29 ? P.sailSlate(x, y, z) : P.sailNavy(x, y, z)),
        'fabric',
      );
    }, 'fabric');

    part(`shin_${side}`, `leg_${side}`, [lx, 25, 0.5], [loX, 0, -5], [hiX, 28, 9], (helpers) => {
      helpers.rod(
        [
          [lx, 26.5, 0.5, 3.1],
          [lx, 18.5, 0.2, 2.8],
        ],
        P.sailSlate,
        'fur',
      );
      drawGroundedBoot(helpers, {
        cx: Math.round(lx),
        zBias: 0.5,
        height: 19,
        bootCol: P.leatherDark,
        soleCol: P.ashChar,
        cuffCol: P.leatherWorn,
        buckleCol: null,
        bootMat: 'fur',
        flaredCuff: true,
      });
    }, 'fur');
  }
}

// ---------------------------------------------------------------------------
// 2. cfam_blacksail_pirate_gunner (T2, 113 vox tall -> 1.808m)
// Draw call plan (12 bones + 4 splits = 16 exact):
//   hips: fabric (salt-stained charcoal oilskin coat skirts)
//   spine: fabric + brass (gunbelt buckle & lower bandolier clasps) [+1]
//   chest: fabric (oilskin coat + salt rim) + fur (bandolier + horn) + brass (caps/buckles) [+2]
//   head: skin_living + fur (battered leather tricorn hat) [+1]
//   arm_l/r: fabric, forearm_l/r: fabric (heavy canvas gloves), leg_l/r: fabric, shin_l/r: fur
// ---------------------------------------------------------------------------
function sculptGunner({ part }) {
  // HIPS (main): flared salt-stained charcoal oilskin coat skirts split open front/rear
  part('hips', 'root', [0, 49, 0], [-15, 29, -11], [15, 58, 11], ({ loftSuper, box }) => {
    loftSuper(
      31,
      56,
      (_y, t) => ({
        cx: 0,
        cz: -0.2,
        rx: 11.8 - t * 2.2,
        rz: 9.2 - t * 1.4,
        pow: 2.38,
      }),
      (x, y, z, edge) => {
    // Open front split & rear vent revealing dark sailor vest & breeches beneath longcoat
        if (z >= 4.5 && Math.abs(x) <= 3 && y <= 50) return null;
        if (z <= -4.0 && Math.abs(x) <= 1 && y <= 40) return null;
        // Sea-salt crust weathering along coat hem
        if (y <= 34 || (y <= 38 && hash3(x, y, z) > 0.72 && edge > 0.78)) {
          return mixHex(P.oilskinDark(x, y, z), P.oilskinSalt(x, y, z), 0.58);
        }
        return P.oilskinDark(x, y, z);
      },
      'fabric',
    );
    // Dark breeches visible inside front coat slit
    box(-4, 42, -5, 4, 53, 6, P.sailNavy, 'fabric');
  }, 'fabric');

  // SPINE: oilskin coat waist, open mariner vest seam & heavy brass-buckled gunbelt
  part('spine', 'hips', [0, 56, 0], [-12, 53, -9], [12, 70, 10], ({ loftSuper, box }) => {
    loftSuper(
      54,
      68,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 * t,
        rx: 9.0 + t * 1.5,
        rz: 7.0 + t * 1.0,
        pow: 2.38,
      }),
      (x, y, z, edge) => {
        if (y >= 55 && y <= 58 && edge > 0.76) {
          return Math.abs(x) <= 2 && z >= 5 ? [P.goldBraid(x, y, z), 'brass'] : P.leatherDark(x, y, z);
        }
        if (z >= 5.2 && Math.abs(x) <= 2.2) return P.sailCream(x, y, z);
        return P.oilskinDark(x, y, z);
      },
      'fabric',
    );
    box(-2, 55, 7, 2, 58, 9, P.goldBraid, 'brass');
  }, 'fabric');

  // CHEST: broad charcoal oilskin coat shoulders & lapels, diagonal powder-horn bandolier
  part('chest', 'spine', [0, 67, 0], [-15, 65, -11], [15, 90, 12], ({ loftSuper, box, rod }) => {
    loftSuper(
      66,
      86,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 - t * 0.4,
        rx: 10.6 + Math.sin(t * Math.PI * 0.74) * 2.4,
        rz: 7.8 + Math.sin(t * Math.PI * 0.72) * 1.3,
        pow: 2.4,
      }),
      (x, y, z) => {
        // Cream mariner shirt V-front inside coat lapels
        if (z >= 6.8 && Math.abs(x) <= 2.5 && y >= 67 && y <= 84) return P.sailCream(x, y, z);
        // Salt-stained weather crust across shoulder cape
        if (y >= 83 && hash3(x, y, z) > 0.64) return mixHex(P.oilskinDark(x, y, z), P.oilskinSalt(x, y, z), 0.45);
        return P.oilskinDark(x, y, z);
      },
      'fabric',
    );
    // Oilskin rain capelet collar draped over upper shoulders
    loftSuper(
      78,
      88,
      (y, t) => ({
        cx: 0,
        cz: -0.4,
        rx: 13.4 - t * 4.4,
        rz: 9.2 - t * 2.4,
        pow: 2.3,
        inner: y < 86 ? 0.65 : 0,
      }),
      (x, y, z) => (y <= 79 ? P.oilskinSalt(x, y, z) : P.oilskinDark(x, y, z)),
      'fabric',
    );
    // Diagonal leather bandolier strap slung across chest & back
    rod(
      [
        [-8.5, 84.0, 6.2, 1.5],
        [-2.0, 77.0, 8.6, 1.5],
        [4.5, 70.5, 8.4, 1.5],
        [8.8, 67.0, 5.5, 1.4],
      ],
      P.leatherMid,
      'fur',
    );
    rod(
      [
        [-8.5, 84.0, -5.8, 1.4],
        [0.0, 75.5, -8.2, 1.4],
        [8.5, 67.0, -5.5, 1.4],
      ],
      P.leatherDark,
      'fur',
    );
    // Curved ivory powder horns & brass cartridge caps clipped onto bandolier!
    for (const [px, py] of [[-5, 80], [0, 75], [5, 70]]) {
      rod(
        [
          [px - 0.8, py + 2.4, 9.0, 1.15],
          [px + 0.1, py + 0.4, 9.6, 1.35],
          [px + 1.2, py - 1.8, 9.2, 0.85],
        ],
        (x, y, z) => (y <= py - 1.2 ? P.leatherDark(x, y, z) : P.ivoryHorn(x, y, z)),
        'fur',
      );
      box(px - 1, py + 2, 9, px + 0, py + 3, 10, P.goldBraid, 'brass');
    }
    // Heavy brass bandolier buckles
    box(-6, 81, 8, -4, 83, 10, P.goldBraid, 'brass');
    box(2, 72, 8, 4, 74, 10, P.goldBraid, 'brass');
    // Neck collar
    box(-4, 85, -3, 4, 89, 3, P.oilskinDark, 'fabric');
  }, 'fabric');

  // HEAD: weathered bearded sea-gunner + battered leather tricorn hat (authentic low upturned brim!)
  part('head', 'chest', [0, 87, 0.5], [-13, 85, -12], [13, 113, 13], ({ ellipsoid, box, point }) => {
    box(-3, 85, -2, 3, 91, 3, P.skinShade, 'skin_living');
    ellipsoid(0, 96.5, 0.8, 5.4, 6.2, 5.6, (x, y, z) => {
      if (y <= 93 && z >= 2.0) return P.hairDark(x, y, z);
      if (z <= -1.0) return P.hairDark(x, y, z);
      return P.skinBronze(x, y, z);
    }, 'skin_living');
    box(0, 94, 6, 0, 96, 7, P.skinBronze, 'skin_living');
    drawPaintedEyePair(point, { eyeY: 97, eyeZ: 5, spread: 2.5, skinMat: 'skin_living', eyeMat: 'eye_cornea' });

    // Battered leather tricorn hat with lower flared 3-cornered brim (y = 101..104)
    for (let y = 101; y <= 104; y += 1) {
      const flare = (y - 101) * 0.45;
      for (let x = -12; x <= 12; x += 1) {
        for (let z = -11; z <= 12; z += 1) {
          const dz = z - 0.5;
          const ang = Math.atan2(dz, x);
          const rMax = 8.8 + flare + 2.8 * Math.cos(3 * (ang - Math.PI * 0.5));
          const r = Math.hypot(x, dz);
          if (r > rMax) continue;
          if (y === 101 || (y >= 102 && r >= rMax - 1.8)) {
            const isRim = y === 104 && r >= rMax - 1.1;
            const col = isRim ? P.leatherWorn(x, y, z) : P.leatherDark(x, y, z);
            point(x, y, z, col, 'fur');
          }
        }
      }
    }
    // Rounded crown dome nestled cleanly inside tricorn brim
    ellipsoid(0, 105.5, 0.5, 6.3, 5.6, 6.7, (x, y, z) => {
      if (y < 102) return null;
      if (y === 103) return P.ropeHemp(x, y, z);
      return P.leatherMid(x, y, z);
    }, 'fur');
  }, 'skin_living');

  // ARMS: charcoal oilskin sleeves; FOREARMS: heavy flared ochre-cream canvas gunner gloves
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const sx = s * 12.6;
    const ex = s * 14.2;
    const loX = Math.floor(Math.min(s * 9.5, ex)) - 5;
    const hiX = Math.ceil(Math.max(s * 9.5, ex)) + 5;

    part(`arm_${side}`, 'chest', [sx, 82, 0], [loX, 62, -5], [hiX, 87, 6], ({ rod }) => {
      rod(
        [
          [s * 9.5, 82.5, 0.0, 4.1],
          [sx, 81.5, 0.0, 3.7],
          [ex, 72.0, 0.3, 3.3],
          [ex, 63.5, 0.5, 3.2],
        ],
        (x, y, z) => (y <= 65 ? P.oilskinSalt(x, y, z) : P.oilskinDark(x, y, z)),
        'fabric',
      );
    }, 'fabric');

    part(`forearm_${side}`, `arm_${side}`, [ex, 64, 0.5], [Math.floor(ex) - 5, 43, -5], [Math.ceil(ex) + 5, 67, 9], ({ rod, box }) => {
      rod(
        [
          [ex, 64.5, 0.5, 3.8],
          [ex, 57.0, 2.2, 3.2],
          [ex, 49.5, 4.2, 2.8],
        ],
        (x, y, z) => (y >= 61 ? P.canvasGlove(x, y, z) : mixHex(P.canvasGlove(x, y, z), 0x423a2f, 0.32)),
        'fabric',
      );
      box(Math.round(ex) - 2, 44, 2, Math.round(ex) + 2, 49, 7, P.canvasGlove, 'fabric');
    }, 'fabric');
  }

  // LEGS: navy oilskin breeches; SHINS: heavy sea-boots flush at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const lx = s * 5.2;
    const loX = Math.floor(lx) - 5;
    const hiX = Math.ceil(lx) + 5;

    part(`leg_${side}`, 'hips', [lx, 47, 0], [loX, 24, -6], [hiX, 51, 6], ({ rod }) => {
      rod(
        [
          [lx, 49.0, 0.0, 4.6],
          [lx, 36.5, 0.4, 4.0],
          [lx, 25.5, 0.5, 3.6],
        ],
        P.sailNavy,
        'fabric',
      );
    }, 'fabric');

    part(`shin_${side}`, `leg_${side}`, [lx, 26, 0.5], [loX, 0, -5], [hiX, 29, 9], (helpers) => {
      helpers.rod(
        [
          [lx, 27.5, 0.5, 3.5],
          [lx, 19.0, 0.2, 3.2],
        ],
        P.sailSlate,
        'fur',
      );
      drawGroundedBoot(helpers, {
        cx: Math.round(lx),
        zBias: 0.5,
        height: 19,
        bootCol: P.leatherDark,
        soleCol: P.ashChar,
        cuffCol: P.leatherMid,
        buckleCol: P.leatherWorn,
        buckleMat: 'fur',
        bootMat: 'fur',
      });
    }, 'fur');
  }
}

// ---------------------------------------------------------------------------
// 3. cfam_blacksail_pirate_captain (T3, 119 vox tall -> 1.904m)
// Draw call plan (12 bones + 4 splits = 16 exact):
//   hips: fabric (black wool greatcoat tails w/ crimson lining edges)
//   spine: silk (braided crimson-and-gold waist sash + hanging knot)
//   chest: fabric (greatcoat, crimson lapels, shark-tooth necklace) + brass (epaulets + buttons) [+1]
//   head: skin_living + fur (broad tricorn hat) + feather (sweeping scarlet plume) [+2]
//   arm_l/r: fabric (black wool + crimson cuffs)
//   forearm_l: fur (gloved hand + cuff)
//   forearm_r: iron (riveted iron cuff-guard) + fur (gloved sword hand) [+1]
//   leg_l/r: fabric, shin_l/r: fur
// ---------------------------------------------------------------------------
function sculptCaptain({ part }) {
  // HIPS (main): sweeping black wool greatcoat tails with vivid crimson silk lining edge
  part('hips', 'root', [0, 51, 0], [-16, 26, -12], [16, 60, 12], ({ loftSuper, box }) => {
    loftSuper(
      29,
      58,
      (_y, t) => ({
        cx: 0,
        cz: -0.4,
        rx: 13.0 - t * 2.6,
        rz: 9.8 - t * 1.4,
        pow: 2.38,
      }),
      (x, y, z, edge) => {
        // Broad front cutaway exposing tailored breeches
        if (z >= 4.0 && Math.abs(x) <= 4.5 && y <= 52) return null;
        // Vivid crimson lining visible along flared inner front edges & rear vent
        const isFrontEdge = z >= 3.2 && Math.abs(x) >= 4.5 && Math.abs(x) <= 6.2;
        const isRearVent = z <= -6.0 && Math.abs(x) <= 1.5 && y <= 46;
        if (isFrontEdge || isRearVent || y <= 31) return P.crimsonRobe(x, y, z);
        if (edge < 0.85 && y <= 37) return P.crimsonDark(x, y, z);
        return P.woolBlack(x, y, z);
      },
      'fabric',
    );
    // Tailored dark breeches tucked neatly behind splayed coat flaps
    box(-5, 42, -5, 5, 54, 6, P.sailNavy, 'fabric');
  }, 'fabric');

  // SPINE: thick braided crimson waist sash with gold trim & dangling side tassels
  part('spine', 'hips', [0, 58, 0], [-13, 52, -10], [13, 72, 10], ({ loftSuper, rod, box }) => {
    loftSuper(
      55,
      70,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 * t,
        rx: 9.8 + t * 1.8,
        rz: 7.4 + t * 1.1,
        pow: 2.4,
      }),
      (x, y, z) => {
        // Braided diagonal weave along crimson sash
        if (y >= 56 && y <= 63) {
          const braid = ((Math.floor(x / 2) + Math.floor(y / 2)) % 2) === 0;
          return braid ? P.crimsonBright(x, y, z) : P.crimsonDark(x, y, z);
        }
        return P.woolBlack(x, y, z);
      },
      'silk',
    );
    // Gold-tipped hanging sash knot tails on left side (-X)
    rod(
      [
        [-9.8, 59.0, 2.5, 1.8],
        [-11.6, 52.0, 3.6, 1.4],
        [-12.0, 46.5, 4.0, 1.1],
      ],
      (x, y, z) => (y <= 49 ? P.goldBraid(x, y, z) : P.crimsonBright(x, y, z)),
      'silk',
    );
    box(-11, 56, 1, -9, 60, 4, P.crimsonBright, 'silk');
  }, 'silk');

  // CHEST: imposing black wool greatcoat, crimson-lined lapels, high upturned collar,
  // hammered brass fringed epaulets, double-breasted naval buttons & shark-tooth necklace!
  part('chest', 'spine', [0, 69, 0], [-21, 67, -12], [21, 93, 13], ({ loftSuper, box, ellipsoid }) => {
    loftSuper(
      68,
      89,
      (_y, t) => ({
        cx: 0,
        cz: 0.2 - t * 0.4,
        rx: 11.4 + Math.sin(t * Math.PI * 0.74) * 2.8,
        rz: 8.6 + Math.sin(t * Math.PI * 0.72) * 1.4,
        pow: 2.45,
      }),
      (x, y, z) => {
        // Dark open shirt V over sternum for shark-tooth necklace contrast
        if (z >= 7.0 && Math.abs(x) <= 2.5 && y >= 79 && y <= 88) return P.ashChar(x, y, z);
        // Vivid crimson silk lapel facings flanking open V
        if (z >= 6.8 && Math.abs(x) >= 2.6 && Math.abs(x) <= 5.2 && y >= 72 && y <= 87) {
          return P.crimsonBright(x, y, z);
        }
        // Double-row hammered brass greatcoat buttons
        if (z >= 8.2 && (Math.abs(x) === 5 || Math.abs(x) === 6) && (y === 73 || y === 77 || y === 81)) {
          return [P.goldBraid(x, y, z), 'brass'];
        }
        return P.woolBlack(x, y, z);
      },
      'fabric',
    );
    // High dramatic upturned naval greatcoat collar with crimson inner lining
    box(-7, 87, -8, 7, 92, 5, (x, y, z) => {
      if (Math.abs(x) <= 4 && z >= -4 && z <= 4) return null;
      if (y === 92 || (Math.abs(x) === 5 && z >= -3)) return P.crimsonBright(x, y, z);
      return P.woolBlack(x, y, z);
    }, 'fabric');
    // Shark-tooth necklace draped across open dark sternum (ivory curved fangs!)
    for (const [tx, ty] of [[-4, 83], [-2, 81], [0, 80], [2, 81], [4, 83]]) {
      box(tx, ty - 2, 9, tx + (tx === 0 ? 0 : 0), ty, 10, P.ivoryHorn, 'fabric');
      box(tx, ty + 1, 9, tx, ty + 1, 9, P.leatherDark, 'fabric');
    }
    // Wide hammered brass fringed epaulets capping both shoulders!
    for (const s of [-1, 1]) {
      ellipsoid(s * 14.5, 87.5, 0, 5.2, 2.2, 5.4, (x, y, z) => (
        Math.abs(x) >= 16 || y >= 88 ? P.goldBraid(x, y, z) : P.bronzeDark(x, y, z)
      ), 'brass');
      // Hanging brass fringe cords along outer shoulder rim
      for (const fz of [-3, -1, 1, 3]) {
        box(s * 18, 83, fz, s * 19, 87, fz, P.goldBraid, 'brass');
      }
    }
    // Neck plug
    box(-4, 88, -3, 4, 92, 3, P.woolBlack, 'fabric');
  }, 'fabric');

  // HEAD: dread-captain face + braided beard (welded flush!) + eyepatch,
  // broad black tricorn hat edged ONLY on top rim with gold braid + sweeping scarlet plume!
  part('head', 'chest', [0, 90, 0.5], [-16, 88, -14], [16, 119, 14], ({ ellipsoid, box, rod, point }) => {
    box(-3, 88, -2, 3, 94, 3, P.skinShade, 'skin_living');
    ellipsoid(0, 98.5, 0.8, 5.5, 6.2, 5.6, (x, y, z) => {
      if (y <= 95 && z >= 2.0) return P.hairDark(x, y, z);
      if (z <= -1.2) return P.hairDark(x, y, z);
      return P.skinBronze(x, y, z);
    }, 'skin_living');
    // Braided captain beard welded solidly into chin and lower jaw (0 floating voxels!)
    box(-3, 90, 3, 3, 95, 6, P.hairDark, 'skin_living');
    box(-2, 89, 4, 2, 91, 6, P.hairDark, 'skin_living');
    box(0, 96, 6, 0, 98, 7, P.skinBronze, 'skin_living');
    // Diagonal eyepatch strap wrapping across left temple
    box(-5, 100, 1, -2, 100, 5, 0x161418, 'skin_living');
    // Eyepatch over left eye (-X) + piercing right eye (+X)
    drawPaintedEyePair(point, { eyeY: 99, eyeZ: 5, spread: 2.5, skinMat: 'skin_living', eyeMat: 'eye_cornea', patchLeft: true, patchCol: 0x161418 });

    // Broad imposing cocked Black Sail tricorn hat (black wool brim, gold braid top trim ONLY!)
    for (let y = 103; y <= 107; y += 1) {
      const flare = (y - 103) * 0.35;
      for (let x = -14; x <= 14; x += 1) {
        for (let z = -12; z <= 14; z += 1) {
          const dz = z - 1.0;
          const ang = Math.atan2(dz, x);
          const rMax = 10.0 + flare + 3.2 * Math.cos(3 * (ang - Math.PI * 0.5));
          const r = Math.hypot(x, dz);
          if (r > rMax) continue;
          if (y === 103 || (y >= 104 && r >= rMax - 1.9)) {
            const isGoldEdge = y === 107 && r >= rMax - 1.0;
            const col = isGoldEdge ? P.goldBraid(x, y, z) : P.woolBlack(x, y, z);
            point(x, y, z, col, 'fur');
          }
        }
      }
    }
    // Tall tricorn crown dome with crimson hatband
    ellipsoid(0, 107.5, 1.0, 6.8, 5.8, 7.2, (x, y, z) => {
      if (y < 104) return null;
      if (y === 105) return P.crimsonBright(x, y, z);
      return P.woolBlack(x, y, z);
    }, 'fur');

    // Broad sweeping scarlet captain feather plume arching gracefully outward to y = 119
    rod(
      [
        [-6.0, 106.5, 3.8, 1.8],
        [-10.4, 112.0, 0.2, 1.7],
        [-13.2, 117.0, -5.2, 1.35],
        [-14.6, 114.8, -10.8, 0.85],
      ],
      (x, y, z) => (y >= 115.5 ? P.plumeTip(x, y, z) : P.plumeScarlet(x, y, z)),
      'feather',
    );
    rod(
      [
        [-6.6, 106.8, 2.8, 1.35],
        [-9.4, 113.5, -2.5, 1.15],
        [-11.2, 118.2, -7.8, 0.75],
      ],
      P.plumeTip,
      'feather',
    );
  }, 'skin_living');

  // ARMS: black wool greatcoat sleeves with bold turned-back crimson cuffs
  // FOREARM_L: black leather cuff & glove; FOREARM_R: heavy riveted IRON CUFF-GUARD + glove!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const sx = s * 13.5;
    const ex = s * 15.2;
    const loX = Math.floor(Math.min(s * 10.0, ex)) - 5;
    const hiX = Math.ceil(Math.max(s * 10.0, ex)) + 5;

    part(`arm_${side}`, 'chest', [sx, 83, 0], [loX, 62, -6], [hiX, 88, 6], ({ rod }) => {
      rod(
        [
          [s * 10.0, 83.5, 0.0, 4.4],
          [sx, 82.0, 0.0, 4.0],
          [ex, 72.5, 0.3, 3.6],
          [ex, 63.5, 0.5, 4.4],
        ],
        (x, y, z) => {
          if (y <= 65) return P.goldBraid(x, y, z);
          if (y <= 68) return P.crimsonBright(x, y, z);
          return P.woolBlack(x, y, z);
        },
        'fabric',
      );
    }, 'fabric');

    part(`forearm_${side}`, `arm_${side}`, [ex, 64, 0.5], [Math.floor(ex) - 5, 43, -5], [Math.ceil(ex) + 5, 67, 9], ({ rod, box }) => {
      if (s > 0) {
        // Right forearm: heavy riveted blackened-iron cuff-guard vambrace!
        rod(
          [
            [ex, 64.5, 0.5, 3.5],
            [ex, 56.5, 2.3, 3.2],
            [ex, 50.0, 4.0, 3.0],
          ],
          (x, y, z) => (y === 62 || y === 55 || y === 51 ? P.ironMid(x, y, z) : P.ironDark(x, y, z)),
          'iron',
        );
        const hx = Math.round(ex);
        box(hx - 2, 44, 2, hx + 2, 49, 7, P.leatherDark, 'fur');
        box(hx + 3, 52, 2, hx + 4, 60, 4, P.ironMid, 'iron');
      } else {
        // Left forearm: dark sea-leather gauntlet & cuffed wrist
        rod(
          [
            [ex, 64.5, 0.5, 3.2],
            [ex, 56.5, 2.3, 2.9],
            [ex, 49.5, 4.0, 2.7],
          ],
          (x, y, z) => (y >= 61 ? P.leatherWorn(x, y, z) : P.leatherDark(x, y, z)),
          'fur',
        );
        const hx = Math.round(ex);
        box(hx - 2, 44, 2, hx + 2, 49, 7, P.leatherDark, 'fur');
      }
    }, 'fur');
  }

  // LEGS: dark tailored naval breeches; SHINS: knee-high captain jackboots flush at y = 0..1
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'l' : 'r';
    const lx = s * 5.6;
    const loX = Math.floor(lx) - 6;
    const hiX = Math.ceil(lx) + 6;

    part(`leg_${side}`, 'hips', [lx, 49, 0], [loX, 24, -7], [hiX, 53, 7], ({ rod }) => {
      rod(
        [
          [lx, 50.5, 0.0, 4.9],
          [lx, 38.0, 0.4, 4.2],
          [lx, 26.5, 0.5, 3.7],
        ],
        P.sailNavy,
        'fabric',
      );
    }, 'fabric');

    part(`shin_${side}`, `leg_${side}`, [lx, 27, 0.5], [loX, 0, -5], [hiX, 30, 10], (helpers) => {
      helpers.rod(
        [
          [lx, 28.5, 0.5, 3.65],
          [lx, 20.0, 0.2, 3.3],
        ],
        P.sailNavy,
        'fur',
      );
      drawGroundedBoot(helpers, {
        cx: Math.round(lx),
        zBias: 0.5,
        height: 21,
        bootCol: P.leatherDark,
        soleCol: P.ashChar,
        cuffCol: P.leatherWorn,
        buckleCol: P.goldBraid,
        buckleMat: 'fur',
        bootMat: 'fur',
        flaredCuff: true,
      });
    }, 'fur');
  }
}

export const DECKHAND_PACK = createFactionAssetEntry({
  assetId: 'cfam_blacksail_pirate_deckhand',
  name: '黑帆海盗水手',
  nameEn: 'Black Sail Pirate Deckhand',
  lore: '出没于海岸盐沼港湾与海盗湾营地的一阶黑帆水手，头扎赤红布巾，身着海盐侵蚀的米白藏青条纹甲板衫，斜挎皮革武装带，脚踏翻口皮海靴。',
  factionId: 'blacksail_corsair_syndicate',
  speciesId: 'blacksail_deckhand',
  tier: 1,
  subBiomes: PIRATE_SUB_BIOMES,
  tags: ['fauna', 'creature', 'hostile', 'faction', 'blacksail_corsair_syndicate', 'pirate', 'biped', 'coastal_saltmarsh_harbor'],
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.32, y: 0, z: -0.22 }),
    max: Object.freeze({ x: 0.32, y: 1.74, z: 0.22 }),
  }),
  sharedMaterialKeys: ['fabric', 'fur', 'brass', 'skin_living', 'eye_cornea'],
  eyeGlowHex: '#d4a359',
  eyeGlow01: 0.0,
  irisHex: '#6b5838',
  eyelidHex: '#9f704e',
  motionProfile: DECKHAND_MOTION_PROFILE,
  motionFit: DECKHAND_MOTION_FIT,
  sockets: Object.freeze([
    makeSocket('hand.R', 'forearm_r', 0.0, -0.26, 0.08),
    makeSocket('hand.L', 'forearm_l', 0.0, -0.26, 0.08),
    makeSocket('back.high', 'chest', 0.0, 0.28, -0.16),
    makeSocket('head', 'head', 0.0, 0.26, 0.0),
  ]),
  combatStats: {
    level: 3,
    maxHp: 38,
    ac: 13,
    speed: 9.6,
    abilities: { STR: 12, DEX: 14, CON: 12, INT: 10, WIS: 10, CHA: 11 },
    actions: ['cutlass_slash', 'boarding_feint'],
    xpReward: 160,
  },
  variantSummary: 'Weathered cream-and-navy striped deck shirt, red headscarf bandana, cross-chest leather baldric, cuffed sea-boots.',
  buildRigFn(id, ctx) {
    return buildFactionHumanoidHandle({
      assetId: id,
      ctx,
      motionProfile: DECKHAND_MOTION_PROFILE,
      motionFit: DECKHAND_MOTION_FIT,
      sculpt: sculptDeckhand,
      extraMeta: { factionId: 'blacksail_corsair_syndicate', tier: 1 },
    });
  },
});

export const GUNNER_PACK = createFactionAssetEntry({
  assetId: 'cfam_blacksail_pirate_gunner',
  name: '黑帆海盗炮手',
  nameEn: 'Black Sail Pirate Gunner',
  lore: '掌管舰炮与黑火药袋的二阶黑帆老兵，身披沾满海盐碱渍的炭灰油布长风衣，胸前斜挂黄铜扣火药角弹带，头戴旧皮三角帽，戴厚重帆布防火手套。',
  factionId: 'blacksail_corsair_syndicate',
  speciesId: 'blacksail_gunner',
  tier: 2,
  subBiomes: PIRATE_SUB_BIOMES,
  tags: ['fauna', 'creature', 'hostile', 'faction', 'blacksail_corsair_syndicate', 'pirate', 'ranged', 'biped', 'coastal_saltmarsh_harbor'],
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.36, y: 0, z: -0.24 }),
    max: Object.freeze({ x: 0.36, y: 1.82, z: 0.24 }),
  }),
  sharedMaterialKeys: ['fabric', 'fur', 'brass', 'skin_living', 'eye_cornea'],
  eyeGlowHex: '#d4a359',
  eyeGlow01: 0.0,
  irisHex: '#6b5838',
  eyelidHex: '#9f704e',
  motionProfile: GUNNER_MOTION_PROFILE,
  motionFit: GUNNER_MOTION_FIT,
  sockets: Object.freeze([
    makeSocket('hand.R', 'forearm_r', 0.0, -0.28, 0.09),
    makeSocket('hand.L', 'forearm_l', 0.0, -0.28, 0.09),
    makeSocket('back.high', 'chest', 0.0, 0.30, -0.18),
    makeSocket('head', 'head', 0.0, 0.30, 0.0),
  ]),
  combatStats: {
    level: 6,
    maxHp: 64,
    ac: 14,
    speed: 9.0,
    abilities: { STR: 14, DEX: 14, CON: 14, INT: 11, WIS: 12, CHA: 11 },
    actions: ['blunderbuss_blast', 'powder_flash', 'axe_chop'],
    xpReward: 360,
  },
  variantSummary: 'Salt-stained charcoal oilskin longcoat, brass-buckled powder-horn bandolier, battered leather tricorn hat, heavy canvas gloves.',
  buildRigFn(id, ctx) {
    return buildFactionHumanoidHandle({
      assetId: id,
      ctx,
      motionProfile: GUNNER_MOTION_PROFILE,
      motionFit: GUNNER_MOTION_FIT,
      sculpt: sculptGunner,
      extraMeta: { factionId: 'blacksail_corsair_syndicate', tier: 2 },
    });
  },
});

export const CAPTAIN_PACK = createFactionAssetEntry({
  assetId: 'cfam_blacksail_pirate_captain',
  name: '黑帆私掠船长',
  nameEn: 'Black Sail Pirate Captain',
  lore: '统领黑帆盗群的三阶悍将船长，阔檐三角帽上插着张扬的绯红羽饰，黑呢绯绸里大衣双肩覆锻铸黄铜流苏肩章，腰缠编织绯金缎带，颈悬鲨齿项链，右臂佩铆钉铁护腕。',
  factionId: 'blacksail_corsair_syndicate',
  speciesId: 'blacksail_corsair_captain',
  tier: 3,
  subBiomes: PIRATE_SUB_BIOMES,
  tags: ['fauna', 'creature', 'hostile', 'faction', 'blacksail_corsair_syndicate', 'pirate', 'elite', 'biped', 'coastal_saltmarsh_harbor'],
  dignityTier: 'ApexRegal',
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.40, y: 0, z: -0.26 }),
    max: Object.freeze({ x: 0.40, y: 1.91, z: 0.28 }),
  }),
  sharedMaterialKeys: ['fabric', 'silk', 'brass', 'fur', 'feather', 'iron', 'skin_living', 'eye_cornea'],
  eyeGlowHex: '#e6b25c',
  eyeGlow01: 0.12,
  irisHex: '#6b5838',
  eyelidHex: '#9f704e',
  motionProfile: CAPTAIN_MOTION_PROFILE,
  motionFit: CAPTAIN_MOTION_FIT,
  sockets: Object.freeze([
    makeSocket('hand.R', 'forearm_r', 0.0, -0.30, 0.10),
    makeSocket('hand.L', 'forearm_l', 0.0, -0.30, 0.10),
    makeSocket('back.high', 'chest', 0.0, 0.34, -0.20),
    makeSocket('head', 'head', 0.0, 0.34, 0.0),
  ]),
  combatStats: {
    level: 9,
    maxHp: 112,
    ac: 16,
    speed: 9.8,
    abilities: { STR: 16, DEX: 17, CON: 15, INT: 13, WIS: 13, CHA: 16 },
    actions: ['flintlock_lunge', 'scimitar_flurry', 'broadside_command'],
    xpReward: 720,
  },
  variantSummary: 'Imposing dread-captain with broad plumed tricorn hat, crimson-lined black wool greatcoat with hammered brass epaulets, braided sash, shark-tooth necklace, iron cuff-guard.',
  buildRigFn(id, ctx) {
    return buildFactionHumanoidHandle({
      assetId: id,
      ctx,
      motionProfile: CAPTAIN_MOTION_PROFILE,
      motionFit: CAPTAIN_MOTION_FIT,
      sculpt: sculptCaptain,
      extraMeta: { factionId: 'blacksail_corsair_syndicate', tier: 3 },
    });
  },
});

export const BLACK_SAIL_ENTRIES = Object.freeze([
  DECKHAND_PACK.entry,
  GUNNER_PACK.entry,
  CAPTAIN_PACK.entry,
]);

export const BLACK_SAIL_VARIANT_MATRICES = Object.freeze({
  cfam_blacksail_pirate_deckhand: DECKHAND_PACK.variantMatrix,
  cfam_blacksail_pirate_gunner: GUNNER_PACK.variantMatrix,
  cfam_blacksail_pirate_captain: CAPTAIN_PACK.variantMatrix,
});
