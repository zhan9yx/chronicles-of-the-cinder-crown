/**
 * @file src/content/packs/fauna/elemental_and_construct_guardians/constructA.js
 * Two museum-grade articulated elemental & construct guardians (vs = 0.03m):
 *   1. `crt_copperanvil_brass_clockwork_automaton`
 *      Copperanvil Dwarven gilded brass-and-iron steam sentinel with glowing
 *      pressure-furnace chest (`emissive_rune`), articulated piston arms &
 *      heavy brass gauntlets, slotted visor helm, and copper boiler backpack.
 *   2. `crt_silverwoods_living_amber_treant_sentinel`
 *      Silverwoods ancient birch-and-amber guardian construct with mossy
 *      antler-crown, glowing amber-emerald heartwood core (`emissive_rune`),
 *      articulated bark arms & leafy shoulder mantles, and root-planted legs.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildDefaultBipedMotionFit,
  buildGuardianEntry,
  createGuardianRigBuilder,
  hash3,
  lerpHex,
  shadeHex,
} from './guardianRigHelper.js';

const VS = 0.03;

// ============================================================================
// 1. Copperanvil Brass Clockwork Automaton
//    Biome: terracotta_canyon | Polity: commonwealth_copperanvil
//    Materials: ['brass', 'iron', 'emissive_rune'] | drawCalls === 12
// ============================================================================

export const AUTOMATON_ID = 'crt_copperanvil_brass_clockwork_automaton';
const AUTOMATON_BIOME = 'terracotta_canyon';
const AUTOMATON_POLITY = 'commonwealth_copperanvil';

const brassLit = paint('metal', 0xe0aa48, { variance: 0.05 });
const brassMid = paint('metal', 0xb87e28, { variance: 0.06 });
const brassDark = paint('metal', 0x7c4e17, { variance: 0.06 });
const copperDrum = paint('metal', 0xc96a3b, { variance: 0.06 });
const copperSeam = paint('metal', 0x8a3f22, { variance: 0.06 });
const patinaRivet = 0x528f7c;

const ironDark = paint('metal', 0x262b34, { variance: 0.05 });
const ironMid = paint('metal', 0x3f4754, { variance: 0.06 });
const steelBright = paint('metal', 0x768396, { variance: 0.05 });

const furnaceGlowHex = (x, y, z) => {
  const d = Math.hypot(x * 0.9, (y - 47) * 0.85);
  if (d <= 2.3) return 0xfff6c2;
  if (d <= 4.1) return 0xffad2e;
  if (z >= 10) return 0xf26f16;
  return 0xc93b0e;
};

const AUTOMATON_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.005, y: 0, z: -0.57 }),
  max: Object.freeze({ x: 1.005, y: 2.34, z: 0.57 }),
});

const AUTOMATON_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Instinct',
  idle: 'guard',
  strideHz: 0.68,
  sway: 0.05,
  lateral: 0.02,
  counter: 0.08,
  crestLag: 0.04,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.04,
  windup: 0.52,
  strike: 0.22,
  recovery: 0.56,
});

const AUTOMATON_MOTION_FIT = buildDefaultBipedMotionFit(-0.48, [0, 0.06, 0.24], [0, 0.42, -0.45], [0, -0.06, -0.06]);

const AUTOMATON_EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.92,
  moodTint: Object.freeze([1.0, 0.72, 0.22]),
});

const AUTOMATON_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.12, 0.18]),
      max: Object.freeze([-0.06, 0.18, 0.30]),
    }),
    center: Object.freeze([-0.105, 0.15, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffbe3d',
    eyelidHex: '#7c4e17',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.12, 0.18]),
      max: Object.freeze([0.15, 0.18, 0.30]),
    }),
    center: Object.freeze([0.105, 0.15, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffbe3d',
    eyelidHex: '#7c4e17',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const AUTOMATON_VARIANTS = Object.freeze([
  Object.freeze({
    key: 'copperanvil_brass_sentinel',
    look: Object.freeze({ familyId: 'brass_clockwork_automaton', rank: 'elite', form: 'furnace_sentinel', regional: AUTOMATON_BIOME }),
    structuralSummary: 'Copperanvil dwarven steam automaton with gilded brass boiler-chest, recessed pressure-furnace hearth, copper backpack boiler with twin stacks, slotted visor helm, and iron hydraulic piston limbs.',
  }),
]);

export function buildBrassClockworkAutomatonVisual(ctx = {}) {
  const r = createGuardianRigBuilder(AUTOMATON_ID, VS, ['brass', 'iron', 'emissive_rune', 'eye_luminous'], ctx, {
    lodStep: 2,
    motionProfile: AUTOMATON_MOTION_PROFILE,
    motionFit: AUTOMATON_MOTION_FIT,
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        const vent = Math.sin(t * 7.5);
        if (n.name === 'torso') n.position.y += VS * 0.35 * Math.abs(vent);
        if (n.name === 'head') n.rotation.y += 0.12 * vent;
      }
    },
  });

  // 1. TORSO + HIP SKIRT + COPPER BOILER BACKPACK (brass + emissive_rune = 2 draw calls)
  r.part('torso', 'root', [0, 32, 0], [-30, 20, -24], [30, 72, 18], ({ box, clearBox, ellipsoid, superellipsoid, cylinder }) => {
    // Hip girdle & riveted dwarven armored apron skirt (replaces separate pelvis to stay <= 12 draw calls)
    box(-12, 24, -8, 12, 34, 8, brassDark, 'brass');
    box(-13, 30, -9, 13, 34, 9, (x, y, z) => (y === 32 && Math.abs(x) % 4 === 0 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');
    // Front dwarven geometric chevron loin-tabard
    box(-5, 20, 6, 5, 31, 9, (x, y, z) => (Math.abs(x) >= 4 || y <= 22 ? brassLit(x, y, z) : brassDark(x, y, z)), 'brass');
    box(-4, 21, -9, 4, 30, -6, brassMid, 'brass');
    // Side thigh-guard tassets
    for (const s of [-1, 1]) {
      box(s * 11, 22, -6, s * 14, 31, 6, (x, y, z) => (y === 22 || Math.abs(x) === 14 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');
    }

    // Barrel-chested dwarven clockwork torso shell (superellipsoid with clean armor plating seams)
    superellipsoid(0, 48, 0, 17.2, 16.2, 13.0, 2.8, (x, y, z) => {
      if (y <= 37) return brassDark(x, y, z);
      const beltSeam = y === 40 || y === 54;
      const rivet = (y === 42 || y === 56) && Math.abs(x) % 5 === 0 && Math.abs(z) >= 8;
      if (rivet) return brassLit(x, y, z);
      if (beltSeam) return brassDark(x, y, z);
      if (Math.abs(x) >= 13 && y >= 48) return brassLit(x, y, z);
      return brassMid(x, y, z);
    }, 'brass');

    // Heavy stepped pectoral armor fascia & beveled side cuirass ribs
    box(-15, 55, 5, 15, 62, 12, (x, y, z) => (y >= 60 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');
    box(-16, 40, 6, -9, 56, 12, (x, y, z) => (x <= -15 || y === 56 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');
    box(9, 40, 6, 16, 56, 12, (x, y, z) => (x >= 15 || y === 56 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');
    // Dwarven geometric belt piping above furnace
    box(-11, 35, 9, 11, 38, 13, brassLit, 'brass');

    // Deep recessed PRESSURE-FURNACE HEARTH cavity (even-aligned for LOD1 survival!)
    clearBox(-7, 40, 4, 6, 55, 17);
    // Darkened iron-bronze inner furnace backplate (still brass material so drawCalls stay === 2!)
    box(-8, 39, 3, 7, 56, 5, (x, y, z) => shadeHex(0x3a2614, 0.9 + 0.2 * hash3(x, y, z)), 'brass');

    // Radiant white-gold-to-amber furnace core (`emissive_rune`, 2+ vox thick, even-aligned!)
    box(-6, 40, 6, 5, 53, 11, furnaceGlowHex, 'emissive_rune');
    // Raised bevel furnace rim frame around front opening
    box(-9, 39, 10, -7, 55, 14, brassLit, 'brass');
    box(6, 39, 10, 8, 55, 14, brassLit, 'brass');
    box(-9, 53, 10, 8, 56, 14, brassLit, 'brass');
    box(-9, 38, 10, 8, 40, 14, brassDark, 'brass');
    // Twin vertical grate bars in front of furnace (2-vox clear center slit so LOD1 blazes cleanly!)
    box(-5, 40, 12, -4, 53, 13, brassDark, 'brass');
    box(3, 40, 12, 4, 53, 13, brassDark, 'brass');

    // High protective dwarven gorget collar behind neck
    cylinder('y', 60, 65, 0, -1, 10.5, brassDark, 'brass');
    clearBox(-6, 61, -3, 6, 66, 12);
    // Rear gorget arch shield
    box(-10, 60, -10, 10, 67, -5, (x, y, z) => (y >= 65 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');

    // MASSIVE STEPPED DOMED BRASS SHOULDER PAULDRONS with gear-tooth flanges!
    for (const s of [-1, 1]) {
      const px = s * 19;
      ellipsoid(px, 57, 0, 8.2, 6.2, 9.2, (x, y, z) => {
        if (y >= 60) return brassLit(x, y, z);
        if (Math.abs(x - px) >= 6) return brassDark(x, y, z);
        return brassMid(x, y, z);
      }, 'brass');
      // Gilded outer flange rim & riveted cog teeth
      box(s * 16, 52, -8, s * 26, 54, 8, brassDark, 'brass');
      box(s * 24, 54, -4, s * 27, 60, 4, brassLit, 'brass');
      box(s * 17, 61, -3, s * 21, 64, 3, (x, y, z) => (y === 64 ? copperDrum(x, y, z) : brassLit(x, y, z)), 'brass');
      // Bridge shoulder solid into torso ribcage
      box(s * 12, 50, -6, s * 20, 58, 6, brassDark, 'brass');
    }

    // COPPER BOILER BACKPACK (horizontal & vertical riveted copper tank + twin exhaust stacks!)
    // Twin forged mounting brackets bridging boiler into dorsal torso
    box(-9, 41, -13, -5, 58, -7, brassDark, 'brass');
    box(5, 41, -13, 9, 58, -7, brassDark, 'brass');
    box(-10, 44, -14, 10, 56, -10, copperSeam, 'brass');

    // Main horizontal hammered copper pressure boiler drum
    cylinder('x', -11, 11, 49, -16, 6.6, (x, y, z) => {
      const isBand = Math.abs(x) === 5 || Math.abs(x) === 10;
      if (isBand) return (y + z) % 3 === 0 ? patinaRivet : brassLit(x, y, z);
      return y >= 52 ? copperDrum(x, y, z) : copperSeam(x, y, z);
    }, 'brass');
    // Domed copper boiler end-caps + central pressure dial boss
    ellipsoid(-11.5, 49, -16, 2.8, 5.4, 5.4, copperDrum, 'brass');
    ellipsoid(11.5, 49, -16, 2.8, 5.4, 5.4, copperDrum, 'brass');
    cylinder('z', -23, -19, 0, 49, 3.2, (x, y, z) => (z === -23 && Math.hypot(x, y - 49) <= 2.0 ? 0xf2e4c2 : brassLit(x, y, z)), 'brass');

    // Twin copper steam exhaust smokestacks set wide apart and crowned at y = 72!
    for (const s of [-1, 1]) {
      const sx = s * 8;
      cylinder('y', 53, 70, sx, -16, 2.5, (x, y, z) => (y === 64 || y === 68 ? brassLit(x, y, z) : copperSeam(x, y, z)), 'brass');
      // Flared chimney lip crown & dark flue mouth
      cylinder('y', 69, 72, sx, -16, 3.4, (x, y, z) => (y === 72 ? brassLit(x, y, z) : brassDark(x, y, z)), 'brass');
      clearBox(sx - 1, 71, -17, sx + 1, 72, -15);
      // Curved brass steam feed manifold curving down into shoulder!
      box(sx, 56, -15, s * 14, 58, -11, copperDrum, 'brass');
      box(s * 12, 54, -12, s * 16, 58, -6, brassLit, 'brass');
    }
  }, 'brass');

  // 2. HEAD - Slotted Dwarven Brass Great-Helm + Cogwheel Crest (brass + emissive_rune = 2 draw calls)
  r.part('head', 'torso', [0, 62, 0], [-12, 58, -10], [12, 78, 12], ({ box, ellipsoid, cylinder }) => {
    // Solid neck piston core joining torso gorget cleanly
    cylinder('y', 58, 66, 0, 0, 4.8, brassDark, 'brass');
    // Domed brass great-helm cranium & lower jawplate
    superEllipHelm(ellipsoid, box);

    // Overhanging dwarven brow visor hood & angled cheek guards
    box(-8, 68, 4, 8, 71, 10, brassLit, 'brass');
    box(-8, 62, 5, -5, 68, 9, brassMid, 'brass');
    box(5, 62, 5, 8, 68, 9, brassMid, 'brass');
    // Beveled riveted chin-guard grill
    box(-6, 61, 6, 6, 64, 10, (x, y, z) => (Math.abs(x) % 2 === 0 && y === 62 ? brassDark(x, y, z) : brassMid(x, y, z)), 'brass');

    // Deep dark recessed visor backing
    box(-6, 64, 5, 6, 68, 8, 0x1a140c, 'brass');
    // Glowing furnace-amber slotted visor eyes (2-vox tall x 2-vox deep, even-aligned!)
    box(-5, 66, 6, -2, 67, 9, (x, y) => (y === 67 && x === -4 ? 0xfff8c8 : 0xffa824), 'eye_luminous');
    box(2, 66, 6, 5, 67, 9, (x, y) => (y === 67 && x === 3 ? 0xfff8c8 : 0xffa824), 'eye_luminous');
    // Vertical gilded nose-guard bar dividing the slotted visor
    box(-1, 63, 7, 1, 69, 10, brassLit, 'brass');

    // Side brass ear pressure-valves & rivets
    for (const s of [-1, 1]) {
      cylinder('x', s * 7, s * 10, 66, 0, 2.5, (x, y, z) => (Math.abs(x) === 10 ? copperDrum(x, y, z) : brassLit(x, y, z)), 'brass');
    }

    // Iconic Dwarven notched COGWHEEL CREST rising to y = 78!
    box(-1, 71, -6, 1, 75, 6, brassMid, 'brass');
    for (const cz of [-5, -1, 3]) {
      box(-1, 74, cz, 1, 77, cz + 2, (x, y, z) => (y === 77 ? brassLit(x, y, z) : copperDrum(x, y, z)), 'brass');
    }
  }, 'brass');

  // 3. ARTICULATED IRON HYDRAULIC PISTON ARMS + HEAVY GILDED BRASS GAUNTLETS
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 14, s * 32);
    const ax1 = Math.max(s * 14, s * 32);

    // Upper arm: Cast-iron shoulder drum + twin machined hydraulic piston rods (`iron` = 1 draw call)
    r.part(`arm_${side}_upper`, 'torso', [s * 19, 54, 0], [ax0, 34, -8], [ax1, 60, 8], ({ box, cylinder, ellipsoid }) => {
      // Shoulder ball-trunnion housed under torso pauldron
      ellipsoid(s * 19, 53, 0, 4.8, 4.8, 4.8, ironDark, 'iron');
      // Heavy iron upper collar cuff
      cylinder('y', 46, 51, s * 22, 0, 4.4, ironMid, 'iron');
      // Twin exposed parallel steel hydraulic pistons down to elbow!
      cylinder('y', 36, 50, s * 21, -2.5, 2.0, steelBright, 'iron');
      cylinder('y', 36, 50, s * 24, 2.2, 1.8, steelBright, 'iron');
      // Solid central iron strut core so elbow connects cleanly
      box(s * 20, 35, -3, s * 26, 48, 3, ironDark, 'iron');
      // Bolted outer iron elbow drum hinge
      cylinder('x', s * 20, s * 28, 38, 0, 3.6, ironMid, 'iron');
    }, 'iron');

    // Lower arm: Colossal gilded brass steam gauntlet with wrist cuff & bumper knuckles (`brass` = 1 draw call)
    r.part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 24, 38, 0], [ax0 - 2, 12, -8], [ax1 + 2, 42, 16], ({ box, cylinder }) => {
      // Elbow sleeve housing
      cylinder('y', 32, 41, s * 25, 0, 4.8, brassDark, 'brass');
      // Flared heavy dwarven brass vambrace forearm shield
      box(s * 20, 20, -6, s * 30, 34, 8, (x, y, z) => {
        if (y === 34 || y === 21 || Math.abs(x) === 30) return brassLit(x, y, z);
        if (y % 4 === 0) return brassDark(x, y, z);
        return brassMid(x, y, z);
      }, 'brass');
      // Outer copper steam cylinder bolted along forearm
      cylinder('y', 23, 33, s * 31, -2, 2.0, copperDrum, 'brass');
      // Dark recessed bronze wrist cuff collar breaking forearm into fist cleanly
      box(s * 19, 21, -5, s * 31, 24, 9, copperSeam, 'brass');
      // Colossal heavy square-beveled brass crusher gauntlet fist
      box(s * 19, 12, -3, s * 31, 22, 12, (x, y, z) => {
        if (z >= 10 || y === 12) return brassLit(x, y, z);
        return brassDark(x, y, z);
      }, 'brass');
      // Raised brass knuckle impact studs
      for (const kz of [13, 14]) {
        box(s * 20, 14, kz, s * 22, 19, kz, brassLit, 'brass');
        box(s * 24, 14, kz, s * 26, 19, kz, brassLit, 'brass');
        box(s * 28, 14, kz, s * 30, 19, kz, brassLit, 'brass');
      }
      // Heavy articulated brass thumb plate
      box(s * 18, 14, 6, s * 21, 18, 11, copperDrum, 'brass');
    }, 'brass');
  }

  // 4. ARTICULATED IRON THIGH PISTONS + HEAVY GILDED BRASS GREAVES & SABATONS (y = 0..2 grounded!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 2, s * 16);
    const lx1 = Math.max(s * 2, s * 16);

    // Upper leg: Heavy bolted iron hip-to-knee piston column (`iron` = 1 draw call)
    r.part(`leg_${side}_upper`, 'torso', [s * 8, 25, 0], [lx0, 12, -8], [lx1, 28, 8], ({ box, cylinder }) => {
      cylinder('y', 16, 27, s * 8.5, 0, 4.4, ironDark, 'iron');
      // Steel front hydraulic thigh rod
      cylinder('y', 15, 26, s * 8.5, 4.2, 1.8, steelBright, 'iron');
      // Outer iron thigh armor guard
      box(s * 4, 16, -4, s * 13, 25, 4, ironMid, 'iron');
      // Heavy flanged knee axle drum
      cylinder('x', s * 4, s * 14, 15, 0, 3.2, ironMid, 'iron');
    }, 'iron');

    // Lower leg: Stepped dwarven flared brass greave + wide flanged sabaton (`brass` = 1 draw call)
    r.part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 8.5, 15, 0], [lx0 - 2, 0, -10], [lx1 + 2, 18, 12], ({ box, cylinder }) => {
      // Domed brass knee cop bevel plate
      box(s * 4, 12, -4, s * 13, 17, 7, (x, y, z) => (y === 17 || z === 7 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');
      // Tapered heavy brass shin greave
      box(s * 4, 3, -5, s * 13, 13, 6, (x, y, z) => (Math.abs(x) === 13 || y === 6 ? brassLit(x, y, z) : brassMid(x, y, z)), 'brass');
      // Flanged copper ankle pressure collar
      cylinder('y', 3, 6, s * 8.5, 0, 5.2, copperSeam, 'brass');
      // Wide bolted dwarven sabaton base (3 vox thick y = 0..2 for rock-solid LOD0 & LOD1!)
      box(s * 3, 0, -8, s * 14, 2, 9, (x, y, z) => (y === 0 ? brassDark(x, y, z) : brassMid(x, y, z)), 'brass');
      // Beveled front steel-brass toe cap & rear heel spur
      box(s * 4, 0, 8, s * 13, 3, 11, brassLit, 'brass');
      box(s * 5, 0, -9, s * 12, 2, -7, brassDark, 'brass');
    }, 'brass');
  }

  const handle = r.complete();
  // Commit every articulated joint's position & rotation directly onto its bound Three.js object3D
  // (assetViewerApp skips syncPose when rigSchema is set, so committing object3D here makes the
  // Treant genuinely walk, swing branch arms, and sway live in the 3D showcase and game runtime!)
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t = 0, clip = 'idle', params = {}) => {
    const ok = baseAnimate(t, clip, params);
    if (!ok) return false;
    for (const joint of Object.values(handle.joints)) {
      const o = joint?.object3D;
      if (!o) continue;
      if (o.position && typeof o.position.set === 'function') {
        o.position.set(joint.position.x, joint.position.y, joint.position.z);
      }
      if (o.rotation && typeof o.rotation.set === 'function') {
        o.rotation.set(joint.rotation.x, joint.rotation.y, joint.rotation.z);
      }
    }
    return true;
  };
  return handle;
}

function superEllipHelm(ellipsoid, box) {
  ellipsoid(0, 66.5, 0, 7.6, 6.8, 7.8, (x, y, z) => {
    if (y >= 70) return brassLit(x, y, z);
    if (y <= 62) return brassDark(x, y, z);
    return brassMid(x, y, z);
  }, 'brass');
  // Crown dome collar rim
  box(-6, 70, -6, 6, 72, 6, brassDark, 'brass');
}

export const AUTOMATON_ENTRY = buildGuardianEntry({
  id: AUTOMATON_ID,
  name: '铜砧黄铜发条巨像',
  nameEn: 'Copperanvil Brass Clockwork Automaton',
  lore: '铜砧矮人联邦铸造的重型黄铜蒸汽守卫，胸膛嵌有烈焰熊熊的压力炉心，背负双烟囱铆接铜锅炉，液压铁臂搭配巨型鎏金拳铠，镇守赤陶峡谷工坊与矿门。',
  biomeId: AUTOMATON_BIOME,
  polityId: AUTOMATON_POLITY,
  subBiomes: [AUTOMATON_BIOME, 'red_mesa', 'copper_uplands'],
  tier: 3,
  voxelSizeMeters: VS,
  bounds: AUTOMATON_BOUNDS,
  sharedMaterialKeys: ['brass', 'iron', 'emissive_rune', 'eye_luminous'],
  tags: ['fauna', 'creature', 'construct', 'automaton', 'clockwork', 'dwarven', 'biped', AUTOMATON_BIOME, AUTOMATON_POLITY],
  combatStats: {
    level: 8,
    maxHp: 174,
    ac: 19,
    speed: 6.5,
    abilities: { STR: 22, DEX: 9, CON: 20, INT: 6, WIS: 10, CHA: 5 },
    actions: ['piston_gauntlet_slam', 'steam_furnace_vent', 'boiler_charge'],
    xpReward: 1450,
  },
  bodyProfile: {
    raceId: AUTOMATON_ID,
    stature: 2.34,
    shoulderWidth: 2.01,
    bodyLength: 1.14,
    footPlaneY: 0,
  },
  sockets: [
    { id: 'socket_gauntlet_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.04, y: -0.66, z: 0.12 }) },
    { id: 'socket_gauntlet_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.04, y: -0.66, z: 0.12 }) },
    { id: 'socket_furnace_core', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.45, z: 0.36 }) },
    { id: 'socket_boiler_stack', bone: 'torso', offset: Object.freeze({ x: 0, y: 1.15, z: -0.48 }) },
  ],
  motionProfile: AUTOMATON_MOTION_PROFILE,
  motionFit: AUTOMATON_MOTION_FIT,
  eyeProfile: AUTOMATON_EYE_PROFILE,
  eyeSockets: AUTOMATON_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f3112', eyelidHex: '#7c4e17' },
    mouth: { bone: 'head', lipHex: '#7c4e17', backingHex: '#1a140c' },
    overlays: { eyeGlow01: 0.92, eyeGlowHex: '#ffbe3d' },
  },
  speciesTaxonomy: Object.freeze({
    clade: 'golem_construct',
    archetype: 'heavy_biped',
    intelligenceTier: 'Instinct',
    dignityTier: 'Sentinel',
  }),
  variantMatrix: AUTOMATON_VARIANTS,
  buildVisual: buildBrassClockworkAutomatonVisual,
});

// ============================================================================
// 2. Silverwoods Living Amber Treant Sentinel
//    Biome: whispering_forest | Polity: concord_emerald_bough
//    Materials: ['timber', 'foliage', 'emissive_rune'] | drawCalls === 12
// ============================================================================

export const TREANT_ID = 'crt_silverwoods_living_amber_treant_sentinel';
const TREANT_BIOME = 'whispering_forest';
const TREANT_POLITY = 'concord_emerald_bough';

const birchLight = paint('timber', 0xe2ddd2, { plankW: 4, plankLen: 20, variance: 0.05 });
const birchMid = paint('timber', 0xc2b9ac, { plankW: 4, plankLen: 18, variance: 0.06 });
const birchShade = paint('timber', 0x877e73, { plankW: 4, plankLen: 16, variance: 0.07 });
const birchHeartwood = paint('timber', 0x573e2b, { plankW: 3, plankLen: 14, variance: 0.07 });
const birchLenticel = 0x352d26;
const mossTipBark = paint('timber', 0x58823c, { variance: 0.07 });

const leafDeep = paint('plaster', 0x264f24, { variance: 0.08 });
const leafMid = paint('plaster', 0x458030, { variance: 0.08 });
const leafLit = paint('plaster', 0x77b342, { variance: 0.07 });
const leafGold = paint('plaster', 0xa6c949, { variance: 0.06 });

const birchBarkShade = (x, y, z) => {
  // Organic silver-birch vertical grain flutes with horizontal lenticel dashes on main trunk only
  const ang = Math.atan2(z, x);
  const grain = Math.sin(ang * 5.0 + y * 0.1);
  if (y <= 6) return birchHeartwood(x, y, z);
  const onLimb = Math.abs(x) >= 18;
  const lent = onLimb ? 0 : hash3(Math.floor(x / 3), y, Math.floor(z / 3), 37);
  if (lent > 0.88 && y % 3 === 0) return birchLenticel;
  if (y >= 64 && grain > 0.25) return mossTipBark(x, y, z);
  if (grain > 0.32) return birchLight(x, y, z);
  if (grain < -0.52) return birchShade(x, y, z);
  return birchMid(x, y, z);
};

const canopyLeafShade = (x, y, z) => {
  const cluster = Math.sin(x * 0.55 + z * 0.45) * 0.5 + Math.cos(y * 0.65 - x * 0.35) * 0.5;
  if (y >= 58 && cluster > 0.3) return leafGold(x, y, z);
  if (cluster > 0.12) return leafLit(x, y, z);
  if (cluster < -0.35 || y <= 40) return leafDeep(x, y, z);
  return leafMid(x, y, z);
};

const amberCoreHex = (x, y, z) => {
  const r = Math.hypot(x * 0.95, (y - 46) * 0.82);
  if (r <= 2.3) return 0xffffb8;
  if (r <= 4.0) return 0xf5a623;
  return 0x2de69b;
};

const TREANT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.975, y: 0, z: -0.48 }),
  max: Object.freeze({ x: 0.975, y: 2.55, z: 0.48 }),
});

const TREANT_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Medium',
  idle: 'guard',
  strideHz: 0.62,
  sway: 0.08,
  lateral: 0.03,
  counter: 0.12,
  crestLag: 0.18,
  breathHz: 0.26,
  breath: 0.012,
  curiosity: 0.1,
  windup: 0.54,
  strike: 0.24,
  recovery: 0.58,
});

const TREANT_MOTION_FIT = buildDefaultBipedMotionFit(-0.48, [0, 0.0, 0.21], [0, 0.45, -0.39], [0, -0.06, -0.06]);

const TREANT_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([0.36, 0.96, 0.64]),
});

const TREANT_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.09, 0.15]),
      max: Object.freeze([-0.06, 0.15, 0.24]),
    }),
    center: Object.freeze([-0.105, 0.12, 0.195]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#f5b832',
    eyelidHex: '#573e2b',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.09, 0.15]),
      max: Object.freeze([0.15, 0.15, 0.24]),
    }),
    center: Object.freeze([0.105, 0.12, 0.195]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#f5b832',
    eyelidHex: '#573e2b',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const TREANT_VARIANTS = Object.freeze([
  Object.freeze({
    key: 'silverwoods_amber_treant',
    look: Object.freeze({ familyId: 'living_amber_treant', rank: 'elite', form: 'birch_amber_ward', regional: TREANT_BIOME }),
    structuralSummary: 'Ancient Silverwoods silver-birch guardian construct with mossy antler-crown, glowing amber-emerald heartwood core, lush leafy shoulder mantles, and splayed root-planted legs.',
  }),
]);

export function buildLivingAmberTreantSentinelVisual(ctx = {}) {
  const r = createGuardianRigBuilder(TREANT_ID, VS, ['timber', 'foliage', 'emissive_rune', 'eye_luminous'], ctx, {
    lodStep: 2,
    motionProfile: TREANT_MOTION_PROFILE,
    motionFit: TREANT_MOTION_FIT,
    solve(n, t, clip) {
      const sway = Math.sin(t * 1.6);
      if (clip === 'idle' || clip === 'guard') {
        if (n.name === 'torso') {
          n.rotation.z += 0.025 * sway;
        } else if (n.name === 'head') {
          n.rotation.y += 0.09 * Math.sin(t * 0.95);
          n.rotation.z += 0.03 * Math.cos(t * 1.2);
        } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.z += n.side * (0.05 + 0.035 * sway);
          n.rotation.x += 0.05 * Math.sin(t * 1.3 + n.phase);
        } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
          n.rotation.x -= 0.06 * Math.cos(t * 1.3 + n.phase);
        }
      } else if (clip === 'roar' || clip === 'special') {
        const pulse = Math.sin(t * 4.2);
        if (n.name === 'head') n.rotation.x -= 0.14 + 0.06 * pulse;
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.z += n.side * (0.28 + 0.08 * pulse);
        }
      }
    },
  });

  // 1. TORSO - Flared silver-birch trunk + root waist skirt + AMBER-EMERALD HEARTWOOD CORE (`timber` + `emissive_rune` = 2)
  r.part('torso', 'root', [0, 30, 0], [-24, 20, -18], [24, 66, 16], ({ ellipsoid, sweep, box, clearBox }) => {
    // Tapered ancient birch trunk sweeping up from hip roots into broad chest
    sweep(
      [
        [0, 22, -1, 10.2, 6.2, 8.2],
        [0, 34, 0, 12.2, 7.6, 9.6],
        [0, 46, 1, 15.2, 8.6, 11.4],
        [0, 56, 1, 14.0, 7.2, 10.4],
      ],
      birchBarkShade,
      'timber'
    );

    // Flared root-bark waist skirt aprons sweeping down into hips
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 8, 34, 4, 3.6, 3.2, 3.6],
          [s * 12, 27, 2, 3.2, 2.8, 3.4],
          [s * 13, 21, 0, 2.5, 2.4, 2.8],
        ],
        birchBarkShade,
        'timber'
      );
      // Twisted dark heartwood pectoral root-ribs framing chest cavity
      sweep(
        [
          [s * 6, 33, 8, 2.4, 2.2, 2.4],
          [s * 11, 45, 10, 2.6, 2.4, 2.4],
          [s * 13, 56, 7, 2.8, 2.4, 2.8],
          [s * 19, 59, 0, 3.8, 3.2, 3.8],
        ],
        birchHeartwood,
        'timber'
      );
    }

    // Hunched mossy dorsal bark ridges with terraced shelf-bark ledges cascading down spine
    sweep(
      [
        [0, 32, -8, 6.0, 5.5, 5.5],
        [0, 48, -9, 9.2, 7.0, 6.2],
        [0, 61, -7, 7.2, 5.6, 5.0],
      ],
      (x, y, z) => (z <= -11 && y >= 48 ? mossTipBark(x, y, z) : birchBarkShade(x, y, z)),
      'timber'
    );
    // Natural shelf-bark dorsal fins breaking up the rear silhouette
    ellipsoid(0, 54, -12, 8.8, 1.8, 4.6, (x, y, z) => (y >= 55 ? mossTipBark(x, y, z) : birchHeartwood(x, y, z)), 'timber');
    ellipsoid(-4, 46, -12, 6.4, 1.6, 3.8, (x, y, z) => (y >= 47 ? mossTipBark(x, y, z) : birchHeartwood(x, y, z)), 'timber');
    ellipsoid(4, 39, -11, 5.8, 1.5, 3.6, (x, y, z) => (y >= 40 ? mossTipBark(x, y, z) : birchHeartwood(x, y, z)), 'timber');

    // Organic almond/leaf-shaped hollow HEARTWOOD CORE cavity (even-aligned for LOD1!)
    clearBox(-7, 39, 3, 6, 53, 15);
    box(-7, 38, 2, 6, 54, 4, birchHeartwood, 'timber');
    // Radiant golden-amber & emerald heartwood spirit core (`emissive_rune`, 2+ vox thick!)
    for (let y = 40; y <= 52; y += 1) {
      for (let x = -6; x <= 5; x += 1) {
        const d = Math.hypot((x + 0.5) * 1.15, (y - 46) * 0.86);
        if (d <= 6.2) {
          box(x, y, 5, x, y, 10, amberCoreHex(x, y, 8), 'emissive_rune');
        }
      }
    }
    // Twisted organic root-vines wrapping cleanly into an almond/leaf aperture
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 0.5, 37.5, 10.5, 1.8, 1.6, 1.8],
          [s * 5.8, 42.5, 10.5, 1.7, 1.6, 1.8],
          [s * 6.5, 49.0, 10.5, 1.7, 1.6, 1.8],
          [s * 0.5, 54.0, 10.5, 1.8, 1.6, 1.8],
        ],
        birchLight,
        'timber'
      );
    }

    // Organic collar stubs bridging trunk to neck cleanly
    box(-6, 57, -5, 6, 65, 6, birchShade, 'timber');
  }, 'timber');

  // 2. HEAD - Carved silver-birch spirit mask + deep-set recessed amber eye sockets + arched bark brows + SWEEPING MOSSY ANTLER-CROWN
  r.part('head', 'torso', [0, 61, 2], [-22, 56, -12], [22, 84, 14], ({ box, clearBox, ellipsoid, sweep }) => {
    // Fluted neck & bark-mask cranium
    ellipsoid(0, 61, 2, 5.2, 5.4, 5.2, birchHeartwood, 'timber');
    ellipsoid(0, 66, 3, 6.8, 6.8, 6.4, birchBarkShade, 'timber');
    // Organic arched elder-wood brow ridges framing each socket separately (NO flat visor bar!)
    ellipsoid(0, 69.2, 5.4, 6.4, 2.0, 4.4, (x, y, z) => (y >= 70.2 ? mossTipBark(x, y, z) : birchLight(x, y, z)), 'timber');
    // Sculpted bark cheek-root curls & central carved birch nose bridge dividing the twin recessed eye hollows
    sweep([[-5.2, 63.5, 7.2, 1.7, 1.7, 1.7], [-3.6, 58.2, 8.2, 1.4, 1.4, 1.4], [-1.4, 56.2, 8.6, 1.2, 1.2, 1.2]], birchMid, 'timber');
    sweep([[5.2, 63.5, 7.2, 1.7, 1.7, 1.7], [3.6, 58.2, 8.2, 1.4, 1.4, 1.4], [1.4, 56.2, 8.6, 1.2, 1.2, 1.2]], birchMid, 'timber');
    box(-3, 58, 7, 3, 63, 9, birchHeartwood, 'timber');

    // Carve TWO distinct deep-set carved-bark eye hollows (NEVER a unibrow black rectangle or protruding headlights!)
    for (const s of [-1, 1]) {
      const xLo = s < 0 ? -5 : 2;
      const xHi = s < 0 ? -2 : 5;
      // Carve socket pocket into front of birch cranium
      clearBox(xLo, 64, 7, xHi, 66, 11);
      // Dark weathered heartwood socket backing behind eye (z = 6..7)
      box(xLo, 63, 6, xHi, 66, 7, 0x241911, 'timber');
      // Sculpted overhanging birch brow hood (y = 66..68, z = 7..10) & outer temple ridge (x = s*6)
      box(xLo, 66, 7, xHi, 67, 10, (x, y, z) => (z === 10 ? birchLight(x, y, z) : birchShade(x, y, z)), 'timber');
      box(s * 6, 63, 6, s * 6, 67, 9, birchMid, 'timber');
      // Sculpted lower bark cheek rim cradling eye from below (y = 63, z = 7..9)
      box(xLo, 63, 7, xHi, 63, 9, birchMid, 'timber');
      // Deep-set RECESSED glowing amber-gold spirit eyes (`eye_luminous` ID 33, z = 7..9, flush inside brow at z=10!)
      // 2-vox tall x 2-vox deep even-aligned for crisp LOD1 survival without protruding!
      const ix0 = s < 0 ? -5 : 2;
      const ix1 = s < 0 ? -2 : 5;
      box(ix0, 64, 7, ix1, 65, 9, (x, y, z) => {
        const isInner = Math.abs(x) === 2 || Math.abs(x) === 5;
        if (isInner) return 0xc76e14; // warm deep amber outer socket rim
        if (y === 65 && z === 9 && Math.abs(x) === 3) return 0xfff8c8; // glowing spirit catchlight
        return y === 65 ? 0xffcf40 : 0xeb9b1e; // warm golden-amber glow core
      }, 'eye_luminous');
    }
    // Proud central carved birch-wood nose bridge separating the two eyes cleanly!
    box(-1, 62, 7, 1, 68, 10, (x, y, z) => (z === 10 ? birchLight(x, y, z) : birchMid(x, y, z)), 'timber');

    // Dramatic sweeping MOSSY ANTLER-CROWN rising cleanly to y = 84 (~2.52m tall!)
    for (const s of [-1, 1]) {
      // Main sweeping birch stag-antler beam
      sweep(
        [
          [s * 4, 70, 2, 2.2, 2.2, 2.2],
          [s * 10, 74, 0, 1.9, 1.9, 1.9],
          [s * 16, 78, -3, 1.6, 1.6, 1.6],
          [s * 20, 82, -5, 1.3, 1.3, 1.3],
        ],
        (x, y, z, t) => (t > 0.62 ? mossTipBark(x, y, z) : lerpHex(0xd8d1c4, 0x6f994a, t * 0.7)),
        'timber'
      );
      // Forward crown tine
      sweep(
        [
          [s * 10, 74, 0, 1.5, 1.5, 1.5],
          [s * 12, 79, 5, 1.3, 1.3, 1.3],
          [s * 10, 82, 8, 1.1, 1.1, 1.1],
        ],
        (x, y, z, t) => (t > 0.5 ? mossTipBark(x, y, z) : birchLight(x, y, z)),
        'timber'
      );
      // Upper inner royal tine
      sweep(
        [
          [s * 15, 77, -2, 1.4, 1.4, 1.4],
          [s * 13, 83, -1, 1.2, 1.2, 1.2],
        ],
        mossTipBark,
        'timber'
      );
    }
    // Central mossy crest tuft crowning forehead
    ellipsoid(0, 72.5, 2, 4.2, 2.4, 4.2, mossTipBark, 'timber');
  }, 'timber');

  // 3. LEAFY SHOULDER MANTLES + VINE UPPER ARMS (`foliage`) & SILVER-BIRCH BARK CLAW FOREARMS (`timber`)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 12, s * 34);
    const ax1 = Math.max(s * 12, s * 34);

    // Upper arm: Lush layered mossy canopy shoulder mantle wrapping coiled vine upper arm (`foliage` = 1 draw call)
    r.part(`arm_${side}_upper`, 'torso', [s * 17, 54, 0], [ax0, 34, -10], [ax1, 66, 12], ({ ellipsoid, sweep }) => {
      // Thick coiled mossy vine arm shaft inside canopy
      sweep(
        [
          [s * 17, 54, 0, 5.2, 5.0, 5.2],
          [s * 23, 45, 0, 4.6, 4.4, 4.6],
          [s * 25, 37, 0, 4.4, 4.2, 4.4],
        ],
        (x, y, z) => (y <= 40 ? leafDeep(x, y, z) : canopyLeafShade(x, y, z)),
        'foliage'
      );
      // Multi-tiered lush leafy shoulder mantle puffs fanning outward
      ellipsoid(s * 21, 59, 0, 7.6, 4.8, 7.4, canopyLeafShade, 'foliage');
      ellipsoid(s * 26, 56, 2, 6.2, 4.0, 5.8, leafLit, 'foliage');
      ellipsoid(s * 24, 57, -5, 5.8, 3.8, 5.4, leafMid, 'foliage');
      ellipsoid(s * 20, 62, 1, 5.2, 3.2, 5.2, leafGold, 'foliage');
    }, 'foliage');

    // Lower arm: Articulated gnarled silver-birch bark arm & splayed branch-claw fist (`timber` = 1 draw call)
    r.part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 25, 37, 0], [ax0 - 2, 12, -8], [ax1 + 2, 40, 16], ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 25, 37, 0, 4.8, 4.6, 4.8],
          [s * 26, 27, 4, 5.2, 5.0, 5.2],
          [s * 26, 18, 9, 5.6, 5.2, 5.6],
        ],
        birchBarkShade,
        'timber'
      );
      // Raised mossy bark elbow flange
      ellipsoid(s * 27, 36, -3, 3.6, 3.2, 3.4, mossTipBark, 'timber');
      // Gnarled branch-claw palm + 3 splayed wooden talons
      ellipsoid(s * 26, 17, 10, 5.2, 4.4, 4.6, birchHeartwood, 'timber');
      for (const tx of [-3.2, 0, 3.2]) {
        sweep(
          [
            [s * 26 + tx, 17, 11, 1.5, 1.5, 1.5],
            [s * 26 + tx * 1.15, 13.5, 14.5, 1.1, 1.1, 1.1],
          ],
          birchLight,
          'timber'
        );
      }
    }, 'timber');
  }

  // 4. ROOT-PLANTED ANCIENT BIRCH LEGS (y = 0..2 grounded across 4 splayed roots!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 2, s * 18);
    const lx1 = Math.max(s * 2, s * 18);

    r.part(`leg_${side}_upper`, 'torso', [s * 8, 25, -1], [lx0, 12, -8], [lx1, 28, 8], ({ sweep }) => {
      sweep(
        [
          [s * 8, 26, -1, 4.8, 4.6, 4.8],
          [s * 9, 19, 1, 4.4, 4.2, 4.4],
          [s * 9.5, 14, 1, 4.2, 4.0, 4.2],
        ],
        birchBarkShade,
        'timber'
      );
    }, 'timber');

    r.part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 9.5, 14, 1], [lx0 - 2, 0, -10], [lx1 + 2, 17, 14], ({ sweep, box }) => {
      sweep(
        [
          [s * 9.5, 14, 1, 4.2, 4.0, 4.4],
          [s * 9.5, 7, 0, 5.0, 4.6, 5.2],
          [s * 9.5, 2.5, 0, 5.8, 3.0, 6.2],
        ],
        birchBarkShade,
        'timber'
      );
      // Heavy grounded root-planted base pad (3 vox thick y = 0..2)
      box(s * 5, 0, -7, s * 14, 2, 6, birchHeartwood, 'timber');
      // 3 splayed forward roots & 1 rear anchor root
      box(s * 5, 0, 5, s * 7, 2, 12, birchMid, 'timber');
      box(s * 9, 0, 6, s * 11, 2, 13, birchLight, 'timber');
      box(s * 12, 0, 5, s * 14, 2, 11, birchMid, 'timber');
      box(s * 8, 0, -9, s * 11, 2, -6, birchHeartwood, 'timber');
    }, 'timber');
  }

  const handle = r.complete();
  // Commit every articulated joint's position & rotation directly onto its bound Three.js object3D
  // (assetViewerApp skips syncPose when rigSchema is set, so committing object3D here makes the
  // Treant genuinely walk, swing branch arms, and sway live in the 3D showcase and game runtime!)
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t = 0, clip = 'idle', params = {}) => {
    const ok = baseAnimate(t, clip, params);
    if (!ok) return false;
    for (const joint of Object.values(handle.joints)) {
      const o = joint?.object3D;
      if (!o) continue;
      if (o.position && typeof o.position.set === 'function') {
        o.position.set(joint.position.x, joint.position.y, joint.position.z);
      }
      if (o.rotation && typeof o.rotation.set === 'function') {
        o.rotation.set(joint.rotation.x, joint.rotation.y, joint.rotation.z);
      }
    }
    return true;
  };
  return handle;
}

export const TREANT_ENTRY = buildGuardianEntry({
  id: TREANT_ID,
  name: '银林琥珀树卫',
  nameEn: 'Silverwoods Living Amber Treant Sentinel',
  lore: '翡翠枝契约守护银林古道的白桦树精守卫，苍白树冠上盘结着苔绿鹿角，镂空树心涌动着琥珀与翠玉交织的林魂光华，肩覆层叠青叶，盘根双足稳踏幽林。',
  biomeId: TREANT_BIOME,
  polityId: TREANT_POLITY,
  subBiomes: [TREANT_BIOME, 'silverwoods', 'eastmere_woods'],
  tier: 3,
  voxelSizeMeters: VS,
  bounds: TREANT_BOUNDS,
  sharedMaterialKeys: ['timber', 'foliage', 'emissive_rune', 'eye_luminous'],
  tags: ['fauna', 'creature', 'elemental', 'treant', 'sentinel', 'birch', 'biped', TREANT_BIOME, TREANT_POLITY],
  combatStats: {
    level: 8,
    maxHp: 168,
    ac: 16,
    speed: 6.5,
    abilities: { STR: 21, DEX: 8, CON: 20, INT: 10, WIS: 16, CHA: 12 },
    actions: ['root_slam', 'amber_heartwood_pulse', 'bough_sweep'],
    xpReward: 1400,
  },
  bodyProfile: {
    raceId: TREANT_ID,
    stature: 2.55,
    shoulderWidth: 1.95,
    bodyLength: 0.96,
    footPlaneY: 0,
  },
  sockets: [
    { id: 'socket_branch_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.04, y: -0.63, z: 0.15 }) },
    { id: 'socket_branch_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.04, y: -0.63, z: 0.15 }) },
    { id: 'socket_heartwood_core', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.45, z: 0.3 }) },
    { id: 'socket_antler_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 0.69, z: -0.06 }) },
  ],
  motionProfile: TREANT_MOTION_PROFILE,
  motionFit: TREANT_MOTION_FIT,
  eyeProfile: TREANT_EYE_PROFILE,
  eyeSockets: TREANT_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#352d26', eyelidHex: '#573e2b' },
    mouth: { bone: 'head', lipHex: '#573e2b', backingHex: '#241911' },
    overlays: { eyeGlow01: 0.92, eyeGlowHex: '#f5b832' },
  },
  speciesTaxonomy: Object.freeze({
    clade: 'treant_plant',
    archetype: 'heavy_biped',
    intelligenceTier: 'Medium',
    dignityTier: 'Sentinel',
  }),
  variantMatrix: TREANT_VARIANTS,
  buildVisual: buildLivingAmberTreantSentinelVisual,
});

export const ENTRIES = Object.freeze([AUTOMATON_ENTRY, TREANT_ENTRY]);
