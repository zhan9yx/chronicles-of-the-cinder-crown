/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/mastercraftPart2.js
 * Session 2 Voxel V3.2 Wave W01 Carbon-04 (L004 Upgrade on Full-Pack 48/48 Closeout):
 * `pack_c6_mh_monster_ecology_parts` (`domain: 'monsters'`).
 *
 * Implements all 24 articulated skeletal hunting-ecology monsters (`creatures_fauna_and_pets`),
 * upgrading the 8 Wave W01 Carbon-04 species to V3.2 continuous Hermite lofts (`AnatomyLoft`),
 * 4-fold chord-hinged wings (`shoulder -> inner -> wrist -> tip`), 5.8m adult Redscale Wyvern
 * scale calibration, and parametric `motionProfile` + `availableActions` repertoires while
 * keeping the remaining 40 pack items untouched.
 *
 * Strict hygiene: zero external IP terms, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_SOLID = 1;

const C = Object.freeze({
  boneIvory: paint('plaster', 0xebe2cf),
  clawDark: paint('scale', 0x232022),
  basaltDark: paint('ashlar', 0x2e2a28),
  graniteMid: paint('ashlar', 0x6b655d),
  graniteLight: paint('ashlar', 0x9c958b),
  mossGreen: paint('thatch', 0x4b7d36),
  mossBright: paint('thatch', 0x6ea649),
  frostIce: paint('glaze', 0x7fd8ff),
  frostDeep: paint('glaze', 0x398fc2),
  snowWhite: paint('fur', 0xedf4fa),
  magmaOrange: paint('glaze', 0xf56e1e),
  magmaGold: paint('glaze', 0xffd95c),
  thunderGold: paint('glaze', 0xf5c838),
  thunderCyan: paint('glaze', 0x52dcff),
  venomViolet: paint('glaze', 0x9e42b5),
  venomLime: paint('glaze', 0x8ef04d),
  crimsonHorn: paint('scale', 0xa62626),
  goldMetal: paint('metal', 0xdfb040),
  ironScale: paint('metal', 0x565f6e),
  steelEdge: paint('metal', 0x98a4b5),
});

/* ==========================================================================
 * V3.2 MOTION PROFILES & AVAILABLE ACTION REPERTOIRES (8 L004 MONSTERS)
 * ========================================================================== */

const REDSCALE_WYVERN_MOTION = Object.freeze({
  archetype: 'avian_winged',
  idle: 'prowl',
  strideHz: 1.14,
  breathHz: 0.34,
  lateral: 0.018,
  breath: 0.012,
  sway: 0.052,
  counter: 0.048,
  tailLag: 0.74,
  crestLag: 0.34,
  wingLag: 0.67,
  wingAsymmetry: 0.06,
  glideRatio: 0.47,
  curiosity: 0.09,
  windup: 0.62,
  strike: 0.22,
  recovery: 0.68,
});

const REDSCALE_WYVERN_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_pounce',
  'attack_wing_gust',
  'attack_breath',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const GREYWING_STONEBEAST_MOTION = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 0.94,
  breathHz: 0.28,
  lateral: 0.022,
  breath: 0.01,
  sway: 0.058,
  counter: 0.052,
  tailLag: 0.68,
  crestLag: 0.36,
  wingLag: 0.76,
  wingAsymmetry: 0.04,
  glideRatio: 0.34,
  curiosity: 0.1,
  windup: 0.64,
  strike: 0.24,
  recovery: 0.72,
});

const GREYWING_STONEBEAST_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_pounce',
  'attack_wing_gust',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const GALE_CREST_HAWK_MOTION = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.35,
  breathHz: 0.46,
  lateral: 0.01,
  breath: 0.006,
  sway: 0.04,
  counter: 0.035,
  tailLag: 0.48,
  crestLag: 0.28,
  wingLag: 0.48,
  wingAsymmetry: 0.08,
  glideRatio: 0.62,
  curiosity: 0.22,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
});

const GALE_CREST_HAWK_ACTIONS = Object.freeze([
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_wing_gust',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const ABYSS_LANTERN_SHARK_MOTION = Object.freeze({
  archetype: 'aquatic',
  idle: 'prowl',
  strideHz: 0.92,
  breathHz: 0.32,
  lateral: 0.02,
  breath: 0.008,
  sway: 0.17,
  counter: 0.05,
  tailLag: 0.82,
  crestLag: 0.44,
  curiosity: 0.08,
  windup: 0.46,
  strike: 0.2,
  recovery: 0.54,
});

const ABYSS_LANTERN_SHARK_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_bite',
  'attack_charge',
  'attack_tail_sweep',
  'attack_breach_slam',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/* ==========================================================================
 * W12 CARBON-05 MOTION PROFILES & AVAILABLE ACTION REPERTOIRES (8 MONSTERS)
 * ========================================================================== */

const MAGMACORE_TORTOISE_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 0.76,
  breathHz: 0.24,
  lateral: 0.016,
  breath: 0.012,
  sway: 0.068,
  counter: 0.044,
  tailLag: 0.42,
  crestLag: 0.18,
  curiosity: 0.08,
  windup: 0.78,
  strike: 0.28,
  recovery: 0.84,
});

const MAGMACORE_TORTOISE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'attack_breath',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const OBSIDIAN_BOAR_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.72,
  breathHz: 0.46,
  lateral: 0.02,
  breath: 0.01,
  sway: 0.064,
  counter: 0.082,
  tailLag: 0.54,
  crestLag: 0.24,
  curiosity: 0.14,
  windup: 0.48,
  strike: 0.19,
  recovery: 0.54,
});

const OBSIDIAN_BOAR_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const MOSSBACK_BEAR_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.12,
  breathHz: 0.34,
  lateral: 0.022,
  breath: 0.012,
  sway: 0.086,
  counter: 0.074,
  tailLag: 0.36,
  crestLag: 0.2,
  curiosity: 0.14,
  windup: 0.64,
  strike: 0.24,
  recovery: 0.7,
});

const MOSSBACK_BEAR_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const IRONSCALE_PANGOLIN_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.56,
  breathHz: 0.42,
  lateral: 0.024,
  breath: 0.008,
  sway: 0.072,
  counter: 0.068,
  tailLag: 0.86,
  crestLag: 0.24,
  curiosity: 0.18,
  windup: 0.52,
  strike: 0.2,
  recovery: 0.58,
});

const IRONSCALE_PANGOLIN_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const JADESCALE_WATERBEAST_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.38,
  breathHz: 0.38,
  lateral: 0.026,
  breath: 0.01,
  sway: 0.094,
  counter: 0.078,
  tailLag: 0.92,
  crestLag: 0.32,
  curiosity: 0.16,
  windup: 0.54,
  strike: 0.21,
  recovery: 0.6,
});

const JADESCALE_WATERBEAST_ACTIONS = Object.freeze([
  'prowl',
  'swim',
  'dive',
  'surface',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breath',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const MIRE_KING_CRAB_MOTION = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.24,
  breathHz: 0.34,
  lateral: 0.032,
  breath: 0.008,
  sway: 0.076,
  counter: 0.058,
  tailLag: 0.32,
  crestLag: 0.22,
  curiosity: 0.12,
  windup: 0.58,
  strike: 0.22,
  recovery: 0.64,
});

const MIRE_KING_CRAB_ACTIONS = Object.freeze([
  'prowl',
  'swim',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PRISM_BEETLE_MOTION = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'forage',
  strideHz: 1.68,
  breathHz: 0.44,
  lateral: 0.022,
  breath: 0.007,
  sway: 0.058,
  counter: 0.052,
  tailLag: 0.28,
  crestLag: 0.2,
  curiosity: 0.2,
  windup: 0.46,
  strike: 0.18,
  recovery: 0.52,
});

const PRISM_BEETLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_charge',
  'attack_bite',
  'attack_pounce',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const MIST_SCYTHE_MANTIS_MOTION = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'prowl',
  strideHz: 2.04,
  breathHz: 0.48,
  lateral: 0.024,
  breath: 0.006,
  sway: 0.062,
  counter: 0.066,
  tailLag: 0.44,
  crestLag: 0.3,
  curiosity: 0.26,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.4,
});

const MIST_SCYTHE_MANTIS_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_bite',
  'attack_wing_gust',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const ORAL_THROAT = paint('plaster', 0x36161a);
const ORAL_PALATE = paint('plaster', 0x7c333a);
const ORAL_TONGUE = paint('plaster', 0xc95e68);

const SHADOW_STRIGIBEAR_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.08,
  breathHz: 0.38,
  lateral: 0.03,
  breath: 0.012,
  sway: 0.084,
  counter: 0.082,
  tailLag: 0.48,
  crestLag: 0.28,
  curiosity: 0.16,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.56,
});

const SHADOW_STRIGIBEAR_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const THUNDER_MANE_LION_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.82,
  breathHz: 0.5,
  lateral: 0.024,
  breath: 0.01,
  sway: 0.064,
  counter: 0.112,
  tailLag: 0.78,
  crestLag: 0.34,
  curiosity: 0.19,
  windup: 0.34,
  strike: 0.15,
  recovery: 0.44,
});

const THUNDER_MANE_LION_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'attack_breath',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const VENOMCREST_SALAMANDER_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.62,
  breathHz: 0.54,
  lateral: 0.028,
  breath: 0.012,
  sway: 0.138,
  counter: 0.086,
  tailLag: 0.86,
  crestLag: 0.42,
  curiosity: 0.15,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.46,
});

const VENOMCREST_SALAMANDER_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'swim',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_pounce',
  'attack_breath',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const REDHORN_AUROCHS_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.22,
  breathHz: 0.36,
  lateral: 0.028,
  breath: 0.013,
  sway: 0.072,
  counter: 0.074,
  tailLag: 0.52,
  crestLag: 0.22,
  curiosity: 0.11,
  windup: 0.5,
  strike: 0.2,
  recovery: 0.58,
});

const REDHORN_AUROCHS_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'graze',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const THORN_SAND_SCORPION_MOTION = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'prowl',
  strideHz: 1.64,
  breathHz: 0.42,
  lateral: 0.04,
  breath: 0.006,
  sway: 0.044,
  counter: 0.056,
  tailLag: 0.72,
  crestLag: 0.28,
  curiosity: 0.16,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.44,
});

const THORN_SAND_SCORPION_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_pounce',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const SILVERSILK_SPIDER_MOTION = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'forage',
  strideHz: 1.9,
  breathHz: 0.42,
  lateral: 0.042,
  breath: 0.005,
  sway: 0.038,
  counter: 0.05,
  tailLag: 0.54,
  crestLag: 0.25,
  curiosity: 0.18,
  windup: 0.34,
  strike: 0.15,
  recovery: 0.42,
});

const SILVERSILK_SPIDER_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const WHITEFUR_SNOW_APE_MOTION = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.24,
  breathHz: 0.44,
  lateral: 0.024,
  breath: 0.011,
  sway: 0.068,
  counter: 0.11,
  tailLag: 0.44,
  crestLag: 0.3,
  curiosity: 0.15,
  windup: 0.48,
  strike: 0.19,
  recovery: 0.54,
});

const WHITEFUR_SNOW_APE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_pounce',
  'attack_stomp',
  'attack_breath',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const SANDSTONE_BOA_MOTION = Object.freeze({
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.18,
  breathHz: 0.38,
  lateral: 0.032,
  breath: 0.008,
  sway: 0.24,
  counter: 0.072,
  tailLag: 0.92,
  crestLag: 0.36,
  curiosity: 0.16,
  windup: 0.36,
  strike: 0.14,
  recovery: 0.46,
});

const SANDSTONE_BOA_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_tail_sweep',
  'attack_charge',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const GOLDHORN_SANDWYRM_MOTION = Object.freeze({
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 0.78,
  breathHz: 0.36,
  lateral: 0.028,
  breath: 0.008,
  sway: 0.25,
  counter: 0.06,
  tailLag: 0.62,
  crestLag: 0.32,
  curiosity: 0.12,
  windup: 0.5,
  strike: 0.21,
  recovery: 0.56,
});

const GOLDHORN_SANDWYRM_ACTIONS = Object.freeze([
  'prowl',
  'swim',
  'dive',
  'surface',
  'attack_bite',
  'attack_charge',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const CRAGBACK_LIZARD_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.05,
  breathHz: 0.28,
  lateral: 0.026,
  breath: 0.008,
  sway: 0.085,
  counter: 0.065,
  tailLag: 0.84,
  crestLag: 0.36,
  curiosity: 0.11,
  windup: 0.44,
  strike: 0.22,
  recovery: 0.56,
});

const CRAGBACK_LIZARD_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_charge',
  'attack_tail_sweep',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const FROSTHORN_STAG_MOTION = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.56,
  breathHz: 0.38,
  lateral: 0.012,
  breath: 0.007,
  sway: 0.032,
  counter: 0.055,
  tailLag: 0.52,
  crestLag: 0.46,
  curiosity: 0.19,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.46,
});

const FROSTHORN_STAG_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const GLOOMGLOW_MEDUSA_MOTION = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'coil',
  strideHz: 0.46,
  breathHz: 0.52,
  lateral: 0.044,
  breath: 0.036,
  sway: 0.072,
  counter: 0.03,
  tailLag: 0.88,
  crestLag: 0.42,
  curiosity: 0.08,
  windup: 0.45,
  strike: 0.22,
  recovery: 0.58,
});

const GLOOMGLOW_MEDUSA_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'dive',
  'surface',
  'attack_charge',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function sweepLimb(g, samples, colorFn, mat = MAT_SOLID) {
  for (let i = 1; i < samples.length; i += 1) {
    const a = samples[i - 1];
    const b = samples[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.6));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        a[3] + (b[3] - a[3]) * t,
        a[4] + (b[4] - a[4]) * t,
        a[5] + (b[5] - a[5]) * t,
        colorFn,
        mat
      );
    }
  }
}

function stampVane(g, p0, p1, p2, fillCol, edgeCol, rad = 0.95, mat = MAT_SOLID) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      g.ellipsoid(px, py, pz, rad, rad, rad, isEdge ? edgeCol : fillCol, mat);
    }
  }
}

function stampLoftVane(point, p0, p1, p2, fillHex, edgeHex, midHex = fillHex) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(10, Math.ceil(Math.max(d01, d02, d12) * 2.0));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const px = Math.round(p0[0] * w + p1[0] * u + p2[0] * v);
      const py = Math.round(p0[1] * w + p1[1] * u + p2[1] * v);
      const pz = Math.round(p0[2] * w + p1[2] * u + p2[2] * v);
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      const col = isEdge ? edgeHex : (i + j) % 5 === 0 ? midHex : fillHex;
      point(px, py, pz, col);
      point(px, py + 1, pz, col);
      point(px, py, pz + (pz >= 0 ? -1 : 1), col);
    }
  }
}

function makeEcologySolve(vs, archetype, extraFn = null) {
  return (n, t, clip) => {
    const key = n.name;
    const r = n.rotation;
    const p = n.position;
    if (clip === 'roar' || clip === 'stagger') {
      const wave = Math.sin(5.2 * t);
      if (key === 'pelvis' || key === 'torso' || key === 'body') {
        p.y += vs * (1.8 + 1.4 * Math.abs(wave));
        r.x -= 0.20 + 0.06 * wave;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x -= 0.25 - 0.08 * wave;
        r.y += 0.12 * Math.sin(4 * t);
      } else if (key === 'jaw') {
        r.x += 0.55 + 0.14 * Math.abs(wave);
      } else if (key.startsWith('arm')) {
        r.x -= 0.68 + 0.24 * wave;
        r.z += n.side * (0.34 + 0.14 * wave);
      }
    } else if (clip === 'defeat') {
      if (key === 'pelvis' || key === 'torso' || key === 'body') {
        p.y -= vs * 4.5;
        r.z += 0.28;
      }
    }
    if (archetype === 'arachnid' && clip === 'attack' && key.startsWith('arm_')) {
      r.x -= 0.44 * Math.sin(5 * t + n.phase * 0.3);
    } else if (archetype === 'serpentine_aquatic' && (clip === 'swim' || clip === 'walk' || clip === 'run')) {
      const amp = clip === 'run' ? 0.36 : clip === 'swim' ? 0.42 : 0.24;
      const spd = clip === 'run' ? 5.5 : 3.4;
      if (key === 'torso' || key.startsWith('neck')) {
        r.y += amp * 0.55 * Math.sin(t * spd + (key === 'torso' ? 0.7 : 1.4));
      } else if (key.startsWith('ear')) {
        r.z += n.side * 0.25 * Math.sin(t * spd);
      }
    } else if (archetype === 'slime_elemental') {
      if (clip === 'pulse' && key.startsWith('arm_')) {
        r.z += n.side * (0.28 + 0.22 * Math.sin(4 * t));
        r.x += 0.18 * Math.cos(4 * t + n.phase);
      } else if (clip === 'attack' && key.startsWith('arm_')) {
        r.x -= 0.52 * Math.sin(5 * t);
      }
    }
    extraFn?.(n, t, clip, vs);
  };
}

function createWorldRig(id, vs, archetype, ctx = {}, extraSolve = null, rigOpts = {}) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makeEcologySolve(vs, archetype, extraSolve),
    ...rigOpts,
  });
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn) {
    const wx0 = Math.min(Math.floor(wBox[0]), Math.round(pivot[0]) - 4);
    const wx1 = Math.max(Math.ceil(wBox[1]), Math.round(pivot[0]) + 4);
    const wy0 = Math.min(Math.floor(wBox[2]), Math.round(pivot[1]) - 4);
    const wy1 = Math.max(Math.ceil(wBox[3]), Math.round(pivot[1]) + 4);
    const wz0 = Math.min(Math.floor(wBox[4]), Math.round(pivot[2]) - 4);
    const wz1 = Math.max(Math.ceil(wBox[5]), Math.round(pivot[2]) + 4);

    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [Math.round(pivot[0]) - wx0, Math.round(pivot[1]) - wy0, Math.round(pivot[2]) - wz0];

    bone(name, parent, pivot.map(Math.round), dims, anchor, (g) => {
      const wrap = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        set(x, y, z, c, m = MAT_SOLID) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = MAT_SOLID) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrap(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = MAT_SOLID) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrap(c), m);
        },
        sweep(samples, c, m = MAT_SOLID) {
          sweepLimb(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrap(c),
            m
          );
        },
        line(pts, c, r = 1, m = MAT_SOLID) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrap(c),
            r,
            m
          );
        },
        vane(p0, p1, p2, fillC, edgeC, rad = 0.95, m = MAT_SOLID) {
          stampVane(
            g,
            [p0[0] - wx0, p0[1] - wy0, p0[2] - wz0],
            [p1[0] - wx0, p1[1] - wy0, p1[2] - wz0],
            [p2[0] - wx0, p2[1] - wy0, p2[2] - wz0],
            wrap(fillC),
            wrap(edgeC),
            rad,
            m
          );
        },
      };
      sculptFn(wg);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  return { wBone, complete };
}

/* ==========================================================================
 * SHARED QUADRUPED CHASSIS + 11 QUADRUPED ECOLOGICAL MONSTERS (`graze`)
 * ========================================================================== */

function buildQuadrupedMonster(id, ctx, cfg) {
  const {
    vs,
    hipY,
    shY,
    pelvisZ,
    torsoZ,
    pelvisR,
    torsoR,
    legX,
    splayX = 0,
    frontZ,
    backZ,
    neckLen,
    neckLift,
    neckR,
    headR,
    snoutLen,
    tailLens,
    tailR,
    tailDrop = [2, 2, 2],
    bodyCol,
    bellyCol,
    darkCol,
    accentCol,
    eyeCol = 0xffb830,
    rigOpts,
    onPelvis,
    onTorso,
    onNeck,
    onHead,
    onJaw,
    onEar,
    onLimb,
    onFoot,
    onTail,
  } = cfg;

  const { wBone, complete } = createWorldRig(id, vs, 'quadruped', ctx, null, rigOpts);
  const shadeBody = (x, y, z) => (y < hipY - pelvisR[1] * 0.42 ? bellyCol(x, y, z) : bodyCol(x, y, z));
  const midZ = Math.round((pelvisZ + torsoZ) * 0.5);

  wBone(
    'pelvis',
    'root',
    [0, hipY, pelvisZ],
    [-pelvisR[0] - 12, pelvisR[0] + 12, Math.max(2, hipY - pelvisR[1] - 6), hipY + pelvisR[1] + 22, pelvisZ - pelvisR[2] - 6, midZ + 6],
    (wg) => {
      wg.ellipsoid(0, hipY, pelvisZ, pelvisR[0], pelvisR[1], pelvisR[2], shadeBody);
      wg.sweep(
        [
          [0, hipY, pelvisZ, pelvisR[0] * 0.9, pelvisR[1] * 0.9, 4],
          [0, Math.round((hipY + shY) * 0.5), midZ + 2, torsoR[0] * 0.85, torsoR[1] * 0.85, 4],
        ],
        shadeBody
      );
      onPelvis?.(wg);
    }
  );

  const neckBaseZ = torsoZ + torsoR[2] - 3;
  const neckBaseY = shY + 2;
  wBone(
    'torso',
    'pelvis',
    [0, Math.round((hipY + shY) * 0.5), midZ],
    [-torsoR[0] - 14, torsoR[0] + 14, Math.max(2, shY - torsoR[1] - 8), shY + torsoR[1] + 30, midZ - 5, neckBaseZ + 8],
    (wg) => {
      wg.sweep(
        [
          [0, Math.round((hipY + shY) * 0.5), midZ - 1, pelvisR[0] * 0.88, pelvisR[1] * 0.88, 5],
          [0, shY, torsoZ, torsoR[0], torsoR[1], torsoR[2]],
          [0, neckBaseY, neckBaseZ, neckR * 1.15, neckR * 1.15, 4],
        ],
        shadeBody
      );
      onTorso?.(wg);
    }
  );

  const headZ = neckBaseZ + neckLen;
  const headY = neckBaseY + neckLift;
  wBone(
    'neck_0',
    'torso',
    [0, neckBaseY, neckBaseZ],
    [-neckR - 14, neckR + 14, neckBaseY - neckR - 10, Math.max(neckBaseY, headY) + neckR + 20, neckBaseZ - 5, headZ + 6],
    (wg) => {
      wg.sweep(
        [
          [0, neckBaseY, neckBaseZ - 1, neckR * 1.15, neckR * 1.15, 4],
          [0, headY, headZ + 1, neckR * 0.92, neckR * 0.92, 4],
        ],
        shadeBody
      );
      onNeck?.(wg, neckBaseY, neckBaseZ, headY, headZ);
    }
  );

  const snoutZ = headZ + headR[2] + snoutLen;
  wBone(
    'head',
    'neck_0',
    [0, headY, headZ],
    [-headR[0] - 24, headR[0] + 24, headY - headR[1] - 14, headY + headR[1] + 32, headZ - 14, snoutZ + 16],
    (wg) => {
      wg.ellipsoid(0, headY + 1, headZ + Math.round(headR[2] * 0.55), headR[0], headR[1], headR[2], bodyCol);
      wg.sweep(
        [
          [0, headY, headZ + Math.round(headR[2] * 0.7), headR[0] * 0.76, headR[1] * 0.65, 4],
          [0, headY - 1, snoutZ, headR[0] * 0.52, headR[1] * 0.48, 3.5],
        ],
        bodyCol
      );
      wg.ellipsoid(0, headY, snoutZ + 1, headR[0] * 0.42, 2.5, 2.5, darkCol);
      for (const s of [-1, 1]) {
        wg.ellipsoid(s * Math.max(3, headR[0] - 1.5), headY + 2, headZ + Math.round(headR[2] * 0.75), 1.8, 2.0, 2.2, eyeCol);
        wg.set(s * Math.round(headR[0]), headY + 3, headZ + Math.round(headR[2] * 0.75) + 1, 0xffffff);
      }
      onHead?.(wg, headY, headZ, snoutZ);
    }
  );

  const jawY = headY - Math.max(4, Math.round(headR[1] * 0.65));
  const jawZ = headZ + 3;
  wBone(
    'jaw',
    'head',
    [0, jawY, jawZ],
    [-headR[0] - 10, headR[0] + 10, jawY - 10, jawY + 10, jawZ - 4, snoutZ + 10],
    (wg) => {
      wg.sweep(
        [
          [0, jawY, jawZ, headR[0] * 0.62, 2.8, 3.5],
          [0, jawY, snoutZ - 1, headR[0] * 0.42, 2.2, 3.0],
        ],
        bellyCol
      );
      onJaw?.(wg, jawY, jawZ, snoutZ);
    }
  );

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * Math.max(4, Math.round(headR[0] * 0.78)), headY + Math.round(headR[1] * 0.55), headZ + 3];
    wBone(
      `ear_${side}`,
      'head',
      earPivot,
      [
        s < 0 ? earPivot[0] - 22 : earPivot[0] - 4,
        s < 0 ? earPivot[0] + 4 : earPivot[0] + 22,
        earPivot[1] - 14,
        earPivot[1] + 22,
        earPivot[2] - 18,
        earPivot[2] + 14,
      ],
      (wg) => {
        if (onEar) {
          onEar(wg, s, earPivot);
        } else {
          wg.sweep(
            [
              [earPivot[0], earPivot[1], earPivot[2], 2.4, 2.4, 2.4],
              [earPivot[0] + s * 5, earPivot[1] + 8, earPivot[2] - 4, 1.3, 1.3, 1.3],
            ],
            accentCol
          );
        }
      }
    );

    for (const isFront of [true, false]) {
      const key = `leg_${isFront ? 'F' : 'B'}${side}`;
      const attachParent = isFront ? 'torso' : 'pelvis';
      const topY = isFront ? shY - 3 : hipY - 2;
      const topZ = isFront ? frontZ : backZ;
      const hx = s * legX;
      const kx = s * (legX + splayX);
      const kneeY = Math.max(8, Math.round(topY * 0.52));
      const kneeZ = topZ + (isFront ? -4 : 5);
      const ankleY = 4;
      const ankleZ = topZ + (isFront ? 1 : -1);
      const rUp = isFront ? cfg.foreR ?? 5.2 : cfg.hindR ?? 5.6;
      const rLo = isFront ? (cfg.foreLowerR ?? rUp * 0.78) : rUp * 0.72;

      wBone(
        `${key}_upper`,
        attachParent,
        [hx, topY, topZ],
        [
          Math.min(hx, kx) - 12,
          Math.max(hx, kx) + 12,
          kneeY - 5,
          topY + 8,
          Math.min(topZ, kneeZ) - 10,
          Math.max(topZ, kneeZ) + 10,
        ],
        (wg) => {
          wg.sweep(
            [
              [hx - s * 2, topY + 1, topZ, rUp * 1.05, rUp * 1.1, rUp],
              [kx, kneeY, kneeZ, rLo * 1.05, rLo * 1.05, rLo * 1.05],
            ],
            bodyCol
          );
          onLimb?.(wg, s, isFront, true, [hx, topY, topZ], [kx, kneeY, kneeZ]);
        }
      );

      wBone(
        `${key}_lower`,
        `${key}_upper`,
        [kx, kneeY, kneeZ],
        [kx - 12, kx + 12, 1, kneeY + 6, Math.min(kneeZ, ankleZ) - 10, Math.max(kneeZ, ankleZ) + 10],
        (wg) => {
          wg.sweep(
            [
              [kx, kneeY, kneeZ, rLo, rLo, rLo],
              [kx, ankleY, ankleZ, rLo * 0.88, rLo * 0.88, rLo * 0.88],
            ],
            darkCol
          );
          onLimb?.(wg, s, isFront, false, [kx, kneeY, kneeZ], [kx, ankleY, ankleZ]);
        }
      );

      wBone(
        `foot_${isFront ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [kx, ankleY, ankleZ],
        [kx - 10, kx + 10, 0, ankleY + 6, ankleZ - 8, ankleZ + 14],
        (wg) => {
          if (onFoot) {
            onFoot(wg, s, isFront, [kx, ankleY, ankleZ], rLo);
          } else {
            wg.ellipsoid(kx, 2.2, ankleZ + 1.5, rLo + 1.2, 2.4, rLo + 2.2, darkCol);
            for (const c of [-2, 0, 2]) {
              wg.line([[kx + c, 2, ankleZ + rLo], [kx + c, 1, ankleZ + rLo + 4]], C.boneIvory, 1.0);
            }
          }
        }
      );
    }
  }

  let tz = pelvisZ - pelvisR[2] + 2;
  let ty = hipY + 1;
  for (let j = 0; j < 3; j += 1) {
    const segLen = tailLens[j];
    const nextZ = tz - segLen;
    const nextY = ty - tailDrop[j];
    const r0 = tailR[j];
    const r1 = tailR[j + 1];
    wBone(
      `tail_${j}`,
      j === 0 ? 'pelvis' : `tail_${j - 1}`,
      [0, ty, tz],
      [-22, 22, Math.min(ty, nextY) - 12, Math.max(ty, nextY) + 18, nextZ - 14, tz + 6],
      (wg) => {
        wg.sweep(
          [
            [0, ty, tz + 1, r0, r0, 3.5],
            [0, nextY, nextZ, r1, r1, 3.5],
          ],
          j === 2 ? accentCol : bodyCol
        );
        onTail?.(wg, j, [0, ty, tz], [0, nextY, nextZ]);
      }
    );
    tz = nextZ;
    ty = nextY;
  }

  return complete();
}

// 1. c6_mhe_cragback_lizard (岩背巨蜥 — V3.2 `D` Motion & Ecology Repertoire)
export function buildCragbackLizard(id, ctx = {}) {
  const cragScale = paint('scale', 0x6b635a);
  const gularSand = paint('plaster', 0xd6c4a3);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.022,
    rigOpts: {
      motionProfile: CRAGBACK_LIZARD_MOTION,
      availableActions: CRAGBACK_LIZARD_ACTIONS,
    },
    hipY: 18,
    shY: 20,
    pelvisZ: -17,
    torsoZ: 9,
    pelvisR: [11, 8.5, 13],
    torsoR: [13.5, 10, 17],
    legX: 11,
    splayX: 5,
    frontZ: 15,
    backZ: -17,
    foreR: 4.8,
    hindR: 5.2,
    neckLen: 10,
    neckLift: 2,
    neckR: 8.0,
    headR: [8.5, 7.2, 10],
    snoutLen: 10,
    tailLens: [11, 11, 13],
    tailR: [6.8, 5.2, 4.2, 7.5],
    tailDrop: [2, 2, 0],
    bodyCol: cragScale,
    bellyCol: gularSand,
    darkCol: C.basaltDark,
    accentCol: C.graniteLight,
    onTorso(wg) {
      // Staggered backward-tilted basalt crag dorsal slabs & amber geothermal fissures!
      for (let z = -6; z <= 20; z += 6) {
        for (const s of [-1, 1]) {
          wg.sweep([[s * 3, 28, z, 3.4, 3.4, 3.0], [s * 5, 39, z - 4, 1.5, 1.5, 1.8]], C.basaltDark);
        }
        wg.ellipsoid(0, 29, z + 2, 2.0, 2.0, 2.0, C.magmaOrange);
      }
    },
    onNeck(wg, ny, nz) {
      wg.ellipsoid(0, ny - 5, nz + 5, 5.5, 3.5, 6.0, gularSand); // soft vulnerable gular pouch
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.sweep([[ex, ey, ez, 2.5, 2.5, 2.5], [ex + s * 7, ey + 6, ez - 8, 1.1, 1.1, 1.1]], C.graniteLight);
    },
    onTail(wg, j, _p0, [x1, y1, z1]) {
      if (j === 2) {
        // Asymmetrical fused basalt anvil club-hammer tail!
        wg.ellipsoid(x1, y1, z1, 8.5, 5.5, 7.5, C.basaltDark);
        for (const s of [-1, 1]) {
          wg.sweep([[s * 6, y1, z1, 2.2, 2.2, 2.2], [s * 13, y1 + 3, z1 - 2, 1.0, 1.0, 1.0]], C.graniteLight);
        }
        wg.line([[-3, y1, z1 - 6], [3, y1 + 1, z1 - 6]], C.magmaOrange, 1.2);
      }
    },
  });
}

// 2. c6_mhe_frosthorn_stag (霜角古鹿 — V3.2 `D` Motion & Ecology Repertoire)
export function buildFrosthornStag(id, ctx = {}) {
  const stagSlate = paint('fur', 0x7e94ab);
  const stagDark = paint('fur', 0x3b4c61);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.018,
    rigOpts: {
      motionProfile: FROSTHORN_STAG_MOTION,
      availableActions: FROSTHORN_STAG_ACTIONS,
    },
    hipY: 31,
    shY: 34,
    pelvisZ: -16,
    torsoZ: 9,
    pelvisR: [9.5, 10, 12],
    torsoR: [11, 12, 15],
    legX: 8,
    frontZ: 15,
    backZ: -15,
    foreR: 4.0,
    hindR: 4.5,
    neckLen: 11,
    neckLift: 13,
    neckR: 6.5,
    headR: [6.8, 6.5, 8.5],
    snoutLen: 8,
    tailLens: [5, 5, 5],
    tailR: [3.2, 2.8, 2.5, 1.5],
    tailDrop: [-1, 1, 2],
    bodyCol: stagSlate,
    bellyCol: C.snowWhite,
    darkCol: stagDark,
    accentCol: C.frostIce,
    eyeCol: 0x38bdf8,
    onTorso(wg) {
      // Layered hoarfrost winter chest mane
      wg.ellipsoid(0, 31, 21, 11.5, 11.0, 7.0, C.snowWhite);
    },
    onHead(wg, hy, hz) {
      // Grand 4-branched sweeping crystalline frost-antler crown!
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 4, hy + 5, hz + 3, 2.2, 2.2, 2.2],
            [s * 11, hy + 14, hz - 2, 1.9, 1.9, 1.9],
            [s * 18, hy + 23, hz - 8, 1.5, 1.5, 1.5],
            [s * 21, hy + 30, hz - 4, 1.0, 1.0, 1.0],
          ],
          C.frostIce
        );
        wg.line([[s * 9, hy + 11, hz], [s * 11, hy + 18, hz + 7]], C.snowWhite, 1.2);
        wg.line([[s * 15, hy + 19, hz - 5], [s * 16, hy + 28, hz + 1]], C.frostDeep, 1.2);
      }
    },
    onFoot(wg, _s, _f, [kx, , az]) {
      wg.box(kx - 2, 0, az - 2, kx + 2, 4, az + 4, C.clawDark);
    },
  });
}

// 3. c6_mhe_shadow_strigibear (影翼枭熊)
export function buildShadowStrigibear(id, ctx = {}) {
  const shadowPlume = paint('feather', 0x342d42);
  const umberHide = paint('fur', 0x523f35);
  const owlDisc = paint('feather', 0x9c8873);
  const raptorBeak = paint('scale', 0xdba237);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.022,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? SHADOW_STRIGIBEAR_MOTION,
      availableActions: ctx.availableActions ?? SHADOW_STRIGIBEAR_ACTIONS,
    },
    hipY: 26,
    shY: 31,
    pelvisZ: -16,
    torsoZ: 10,
    pelvisR: [13, 12, 14],
    torsoR: [16, 15, 17],
    legX: 12,
    splayX: 2,
    frontZ: 15,
    backZ: -15,
    foreR: 6.5,
    hindR: 6.2,
    neckLen: 8,
    neckLift: 3,
    neckR: 11,
    headR: [10.5, 9.5, 9.5],
    snoutLen: 5,
    tailLens: [6, 6, 6],
    tailR: [5.0, 5.5, 5.0, 3.0],
    tailDrop: [2, 2, 2],
    bodyCol: shadowPlume,
    bellyCol: umberHide,
    darkCol: C.clawDark,
    accentCol: owlDisc,
    eyeCol: 0xffe047,
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal back-wall, upper raptor-beak palate, facial feather disc & hooked golden beak
      wg.box(-4, hy - 5, hz + 2, 4, hy, hz + 5, ORAL_THROAT);
      wg.box(-3, hy - 3, hz + 5, 3, hy - 2, sz - 1, ORAL_PALATE);
      wg.ellipsoid(0, hy + 1, hz + 8, 9.5, 8.5, 3.0, owlDisc);
      wg.sweep([[0, hy, sz - 3, 4.2, 4.2, 3.0], [0, hy - 5, sz + 3, 1.4, 2.2, 2.0]], raptorBeak);
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, throat seal, fleshy raptor tongue & lower beak rim
      wg.ellipsoid(0, jy + 1, jz, 4.4, 2.4, 2.6, umberHide);
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.4, jz + 2, 1.8, 1.0, 2.0], [0, jy + 1.4, sz - 2, 1.2, 0.8, 1.8]], ORAL_TONGUE);
      wg.box(-2, jy, sz - 3, 2, jy + 1, sz, raptorBeak);
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Long swept owl plumicorn ear-tufts!
      wg.sweep([[ex, ey + 2, ez, 2.8, 2.8, 2.2], [ex + s * 9, ey + 13, ez - 5, 1.2, 1.2, 1.2]], shadowPlume);
    },
    onLimb(wg, s, isFront, isUpper, p0, p1) {
      if (isFront) {
        // Feathered foreleg wing-mantles flaring backward off the forelimbs!
        const zSpan = isUpper ? -14 : -10;
        wg.vane(p0, p1, [p0[0] + s * 6, Math.round((p0[1] + p1[1]) * 0.5), p0[2] + zSpan], shadowPlume, owlDisc, 1.1);
      }
    },
  });
}

// 4. c6_mhe_thunder_mane_lion (雷鬃山狮)
export function buildThunderManeLion(id, ctx = {}) {
  const stormHide = paint('fur', 0x3f4c63);
  const paleBelly = paint('fur', 0xc8d4e3);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.021,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? THUNDER_MANE_LION_MOTION,
      availableActions: ctx.availableActions ?? THUNDER_MANE_LION_ACTIONS,
    },
    hipY: 27,
    shY: 30,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [10.5, 10.5, 13],
    torsoR: [13, 13, 16],
    legX: 9,
    frontZ: 15,
    backZ: -16,
    foreR: 5.0,
    hindR: 5.2,
    neckLen: 10,
    neckLift: 5,
    neckR: 9.5,
    headR: [9.0, 8.5, 9.5],
    snoutLen: 8,
    tailLens: [12, 12, 13],
    tailR: [3.8, 3.2, 2.8, 4.5],
    tailDrop: [2, 1, -2],
    bodyCol: stormHide,
    bellyCol: paleBelly,
    darkCol: C.clawDark,
    accentCol: C.thunderGold,
    eyeCol: 0x54e0ff,
    onTorso(wg) {
      // Spiked golden & cyan storm-charged lion mane wreathing shoulders!
      wg.ellipsoid(0, 32, 18, 16.5, 16.0, 9.0, C.thunderGold);
      for (let a = 0; a < 10; a += 1) {
        const ang = (a / 10) * Math.PI * 1.4 - Math.PI * 0.7;
        const mx = Math.round(Math.sin(ang) * 16);
        const my = 33 + Math.round(Math.cos(ang) * 15);
        wg.sweep([[mx * 0.7, my * 0.9, 17, 2.8, 2.8, 2.8], [mx * 1.25, my + 7, 11, 1.1, 1.1, 1.1]], a % 2 === 0 ? C.thunderGold : C.thunderCyan);
      }
    },
    onNeck(wg, ny, nz) {
      wg.ellipsoid(0, ny + 2, nz + 4, 13.5, 13.0, 7.5, C.thunderGold);
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal back-wall, upper feline palate & twin saber canines
      wg.box(-4, hy - 5, hz + 2, 4, hy, hz + 5, ORAL_THROAT);
      wg.box(-3, hy - 3, hz + 5, 3, hy - 2, sz - 2, ORAL_PALATE);
      for (const s of [-1, 1]) {
        wg.sweep([[s * 4.5, hy - 2, sz - 3, 2.0, 2.0, 2.0], [s * 5, hy - 11, sz - 2, 1.0, 1.0, 1.0]], C.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, throat seal, fleshy feline tongue & lower canines
      wg.ellipsoid(0, jy + 1, jz, 4.6, 2.4, 2.8, paleBelly);
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.4, jz + 2, 2.0, 1.0, 2.2], [0, jy + 1.4, sz - 3, 1.4, 0.8, 2.0]], ORAL_TONGUE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 4, jy + 3, sz - 2, C.boneIvory);
      }
    },
    onTail(wg, j, _p0, [x1, y1, z1]) {
      if (j === 2) {
        for (const s of [-1, 1]) {
          wg.sweep([[0, y1, z1 + 3, 2.5, 2.5, 2.5], [s * 8, y1 + 6, z1 - 7, 1.1, 1.1, 1.1]], C.thunderGold);
        }
      }
    },
  });
}

// 5. c6_mhe_magmacore_tortoise (熔核铁龟)
export function buildMagmacoreTortoise(id, ctx = {}) {
  const ironShell = paint('metal', 0x3b3838);
  const slagBelly = paint('ashlar', 0x5c463c);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.024,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? MAGMACORE_TORTOISE_MOTION,
      availableActions: ctx.availableActions ?? MAGMACORE_TORTOISE_ACTIONS,
    },
    hipY: 19,
    shY: 20,
    pelvisZ: -15,
    torsoZ: 8,
    pelvisR: [19, 11, 15],
    torsoR: [22, 13, 19],
    legX: 16,
    splayX: 3,
    frontZ: 15,
    backZ: -14,
    foreR: 6.5,
    hindR: 6.5,
    neckLen: 9,
    neckLift: -1,
    neckR: 8.0,
    headR: [8.5, 7.5, 9],
    snoutLen: 6,
    tailLens: [7, 7, 8],
    tailR: [5.5, 4.5, 3.5, 2.0],
    tailDrop: [2, 2, 1],
    bodyCol: ironShell,
    bellyCol: slagBelly,
    darkCol: C.basaltDark,
    accentCol: C.magmaOrange,
    onTorso(wg) {
      // Domed ironclad carapace grooved with incandescent magma seams + twin smoking dorsal magma chimneys!
      wg.ellipsoid(0, 24, 6, 23, 13, 21, (x, y, z) =>
        y > 26 && (Math.abs(x) % 8 === 0 || Math.abs(z) % 8 === 0) ? C.magmaOrange(x, y, z) : ironShell(x, y, z)
      );
      for (const [cxM, czM, topY] of [
        [-7, 9, 50],
        [7, 4, 48],
      ]) {
        wg.sweep([[cxM, 34, czM, 5.2, 5.2, 5.2], [cxM, topY, czM - 2, 3.8, 3.8, 3.8]], C.basaltDark);
        wg.ellipsoid(cxM, topY + 1, czM - 2, 2.6, 1.8, 2.6, C.magmaGold);
      }
      // Ironclad front ramming breastplates
      for (const s of [-1, 1]) {
        wg.box(s * 14 - 4, 15, 23, s * 14 + 4, 24, 27, C.steelEdge);
      }
    },
    onHead(wg, hy, hz, sz) {
      wg.box(-4, hy - 5, hz + 2, 4, hy, hz + 5, ORAL_THROAT);
      wg.box(-3, hy - 3, hz + 5, 3, hy - 2, sz - 1, ORAL_PALATE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 4, sz - 3, s * 3, hy - 3, sz - 2, C.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.5, jz + 2, 2.5, 1.0, 2.4], [0, jy + 1.5, sz - 3, 1.8, 0.9, 2.0]], ORAL_TONGUE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 3, s * 3, jy + 2, sz - 2, C.boneIvory);
      }
    },
    onPelvis(wg) {
      wg.ellipsoid(0, 22, -14, 19, 11, 14, ironShell);
    },
  });
}

// 6. c6_mhe_obsidian_boar (黑曜野猪)
export function buildObsidianBoar(id, ctx = {}) {
  const obsidianHide = paint('metal', 0x22232b);
  const slagMud = paint('ashlar', 0x4f3d36);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.021,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? OBSIDIAN_BOAR_MOTION,
      availableActions: ctx.availableActions ?? OBSIDIAN_BOAR_ACTIONS,
    },
    hipY: 24,
    shY: 29,
    pelvisZ: -15,
    torsoZ: 10,
    pelvisR: [12, 11, 13],
    torsoR: [15, 14, 17],
    legX: 10,
    frontZ: 15,
    backZ: -15,
    foreR: 5.4,
    hindR: 5.6,
    neckLen: 9,
    neckLift: -2,
    neckR: 11,
    headR: [9.5, 8.5, 10],
    snoutLen: 10,
    tailLens: [6, 6, 7],
    tailR: [3.5, 2.5, 2.0, 3.2],
    tailDrop: [2, 2, 1],
    bodyCol: obsidianHide,
    bellyCol: slagMud,
    darkCol: C.basaltDark,
    accentCol: C.magmaOrange,
    onTorso(wg) {
      // Jagged glassy obsidian razorback shards & glowing volcanic slag seams
      for (let z = -3; z <= 21; z += 5) {
        wg.sweep([[0, 40, z, 3.2, 3.0, 2.5], [0, 54, z - 4, 1.1, 1.1, 1.5]], obsidianHide);
        wg.line([[0, 42, z + 1], [0, 52, z - 3]], C.magmaOrange, 1.0);
      }
    },
    onHead(wg, hy, hz, sz) {
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 6, hy - 3, sz - 4, 2.6, 2.6, 2.6],
            [s * 12, hy + 4, sz + 4, 2.0, 2.0, 2.0],
            [s * 11, hy + 14, sz + 7, 1.1, 1.1, 1.1],
          ],
          C.boneIvory
        );
      }
      wg.box(-4, hy - 5, hz + 2, 4, hy, hz + 5, ORAL_THROAT);
      wg.box(-3, hy - 3, hz + 5, 3, hy - 2, sz - 2, ORAL_PALATE);
    },
    onJaw(wg, jy, jz, sz) {
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.5, jz + 2, 2.4, 1.0, 2.5], [0, jy + 1.5, sz - 4, 1.7, 0.9, 2.0]], ORAL_TONGUE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 5, s * 3, jy + 3, sz - 4, C.boneIvory);
      }
    },
  });
}

// 7. c6_mhe_mossback_bear (苔背岩熊)
export function buildMossbackBear(id, ctx = {}) {
  const valleyFur = paint('fur', 0x543c2b);
  const muzzleTan = paint('fur', 0x8f735b);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.023,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? MOSSBACK_BEAR_MOTION,
      availableActions: ctx.availableActions ?? MOSSBACK_BEAR_ACTIONS,
    },
    hipY: 27,
    shY: 32,
    pelvisZ: -16,
    torsoZ: 10,
    pelvisR: [14, 13, 14],
    torsoR: [16.5, 15.5, 17],
    legX: 12,
    splayX: 2,
    frontZ: 15,
    backZ: -15,
    foreR: 6.8,
    foreLowerR: 7.0,
    hindR: 6.5,
    neckLen: 8,
    neckLift: 2,
    neckR: 11,
    headR: [9.8, 9.0, 9.5],
    snoutLen: 8,
    tailLens: [5, 5, 4],
    tailR: [4.2, 3.5, 2.8, 2.0],
    tailDrop: [3, 2, 2],
    bodyCol: valleyFur,
    bellyCol: muzzleTan,
    darkCol: C.clawDark,
    accentCol: C.mossGreen,
    onTorso(wg) {
      // Moss-granite dorsal armor backplate + bright white crescent throat-mark weakpoint!
      wg.ellipsoid(0, 46, 9, 13.5, 5.5, 14.5, C.graniteMid);
      wg.ellipsoid(0, 49, 9, 11.5, 3.5, 12.5, C.mossGreen);
      wg.ellipsoid(0, 28, 24, 8.5, 5.0, 3.0, C.snowWhite); // white crescent throat blaze
    },
    onHead(wg, hy, hz, sz) {
      wg.box(-4, hy - 6, hz + 2, 4, hy, hz + 6, ORAL_THROAT);
      wg.box(-3, hy - 4, hz + 6, 3, hy - 3, sz - 2, ORAL_PALATE);
      wg.box(-2, hy - 4, sz - 2, 2, hy - 4, sz - 2, C.boneIvory);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 5, sz - 4, s * 3, hy - 3, sz - 3, C.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.6, jz + 2, 2.6, 1.1, 2.6], [0, jy + 1.6, sz - 3, 1.9, 0.9, 2.2]], ORAL_TONGUE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 3, jy + 3, sz - 3, C.boneIvory);
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.ellipsoid(ex + s * 2, ey + 4, ez - 1, 3.6, 3.8, 2.4, valleyFur);
    },
    onFoot(wg, _s, isFront, [kx, , az]) {
      const r = isFront ? 7.5 : 5.8;
      wg.ellipsoid(kx, 3, az + 2, r, 3.2, r + 1.2, isFront ? C.graniteMid : C.clawDark);
      for (const c of [-3, 0, 3]) wg.line([[kx + c, 2, az + r], [kx + c, 1, az + r + 4]], C.boneIvory, 1.2);
    },
  });
}

// 8. c6_mhe_venomcrest_salamander (毒冠火蜥)
export function buildVenomcrestSalamander(id, ctx = {}) {
  const marshSkin = paint('glaze', 0x2f263b);
  const sulfurBelly = paint('glaze', 0xd6b038);
  const poisonCrimson = paint('glaze', 0xc92a6a);
  const salamanderHide = (x, y, z) =>
    (Math.floor(x / 5) + Math.floor(z / 6)) % 5 === 0 && y > 17 ? sulfurBelly(x, y, z) : marshSkin(x, y, z);

  return buildQuadrupedMonster(id, ctx, {
    vs: 0.02,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? VENOMCREST_SALAMANDER_MOTION,
      availableActions: ctx.availableActions ?? VENOMCREST_SALAMANDER_ACTIONS,
    },
    hipY: 16,
    shY: 18,
    pelvisZ: -17,
    torsoZ: 9,
    pelvisR: [9.5, 7.5, 13],
    torsoR: [11, 8.5, 16],
    legX: 10,
    splayX: 5,
    frontZ: 14,
    backZ: -16,
    foreR: 4.2,
    hindR: 4.5,
    neckLen: 11,
    neckLift: 3,
    neckR: 7.5,
    headR: [8.5, 6.2, 9.5],
    snoutLen: 8,
    tailLens: [13, 14, 15],
    tailR: [6.2, 5.0, 3.8, 1.8],
    tailDrop: [1, 1, 0],
    bodyCol: salamanderHide,
    bellyCol: sulfurBelly,
    darkCol: marshSkin,
    accentCol: poisonCrimson,
    eyeCol: 0x9ef048,
    onNeck(wg, ny, nz) {
      // Distended glowing magenta-violet gular venom sac beneath throat!
      wg.ellipsoid(0, ny - 5, nz + 6, 7.2, 5.5, 7.5, poisonCrimson);
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal back-wall, upper amphibian palate & twin venom fangs
      wg.box(-4, hy - 4, hz + 2, 4, hy, hz + 5, ORAL_THROAT);
      wg.box(-3, hy - 3, hz + 5, 3, hy - 2, sz - 2, ORAL_PALATE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 4, sz - 4, s * 4, hy - 2, sz - 2, C.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, throat seal, fleshy salamander tongue & lower venom teeth
      wg.ellipsoid(0, jy + 1, jz, 4.4, 2.2, 2.6, sulfurBelly);
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.3, jz + 2, 2.0, 0.9, 2.0], [0, jy + 1.3, sz - 2, 1.5, 0.8, 1.8]], ORAL_TONGUE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 4, jy + 3, sz - 2, C.boneIvory);
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Flared crimson-and-violet poison hood gill-frills (`ear_L` / `ear_R`)!
      wg.vane([ex, ey, ez], [ex + s * 18, ey + 13, ez - 7], [ex + s * 19, ey - 6, ez - 5], poisonCrimson, C.venomViolet, 1.05);
    },
    onTail(wg, _j, [x0, y0, z0], [x1, y1, z1]) {
      // Amphibian vertical caudal fin crest along tail spine
      wg.vane([0, y0 + 2, z0], [0, Math.round((y0 + y1) * 0.5) + 8, Math.round((z0 + z1) * 0.5)], [0, y1 + 2, z1], poisonCrimson, sulfurBelly, 0.95);
    },
  });
}

// 9. c6_mhe_ironscale_pangolin (铁甲穿山)
export function buildIronscalePangolin(id, ctx = {}) {
  const underPink = paint('fur', 0xb88b7a);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.02,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? IRONSCALE_PANGOLIN_MOTION,
      availableActions: ctx.availableActions ?? IRONSCALE_PANGOLIN_ACTIONS,
    },
    hipY: 20,
    shY: 20,
    pelvisZ: -16,
    torsoZ: 9,
    pelvisR: [12.5, 11, 14],
    torsoR: [14, 12.5, 17],
    legX: 10,
    frontZ: 14,
    backZ: -15,
    foreR: 5.2,
    hindR: 5.5,
    neckLen: 10,
    neckLift: -3,
    neckR: 7.2,
    headR: [6.5, 5.8, 9],
    snoutLen: 10,
    tailLens: [12, 13, 14],
    tailR: [8.5, 6.8, 4.8, 2.2],
    tailDrop: [2, 2, 1],
    bodyCol: C.ironScale,
    bellyCol: underPink,
    darkCol: C.basaltDark,
    accentCol: C.steelEdge,
    onTorso(wg) {
      // Tiered overlapping artichoke-style forged-iron dorsal armor scales!
      for (let z = -4; z <= 21; z += 5) {
        wg.ellipsoid(0, 25, z, 15.2, 11.5, 2.5, z % 10 === 1 ? C.steelEdge : C.ironScale);
      }
    },
    onHead(wg, hy, hz, sz) {
      wg.box(-3, hy - 4, hz + 2, 3, hy, hz + 5, ORAL_THROAT);
      wg.box(-2, hy - 3, hz + 5, 2, hy - 2, sz - 2, ORAL_PALATE);
    },
    onJaw(wg, jy, jz, sz) {
      wg.box(-2, jy - 1, jz, 2, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.4, jz + 2, 1.5, 0.9, 2.2], [0, jy + 1.4, sz - 2, 1.1, 0.8, 2.0]], ORAL_TONGUE);
    },
    onPelvis(wg) {
      for (const z of [-22, -16, -10]) {
        wg.ellipsoid(0, 23, z, 13.5, 10.2, 2.5, C.ironScale);
      }
    },
    onFoot(wg, _s, isFront, [kx, , az], rLo) {
      wg.ellipsoid(kx, 2.2, az + 1, rLo + 1, 2.4, rLo + 2, C.basaltDark);
      const clawL = isFront ? 9 : 4; // huge excavator foreclaws!
      for (const c of [-3, 0, 3]) {
        wg.sweep([[kx + c, 2.5, az + 3, 1.5, 1.5, 1.5], [kx + c, 1.0, az + 3 + clawL, 0.8, 0.8, 0.8]], C.steelEdge);
      }
    },
  });
}

// 10. c6_mhe_redhorn_aurochs (赤角蛮牛)
export function buildRedhornAurochs(id, ctx = {}) {
  const bullCoat = paint('fur', 0x4a2f22);
  const bullShag = paint('fur', 0x2e1c14);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.023,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? REDHORN_AUROCHS_MOTION,
      availableActions: ctx.availableActions ?? REDHORN_AUROCHS_ACTIONS,
    },
    hipY: 28,
    shY: 34,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [13, 12.5, 14],
    torsoR: [16.5, 16.5, 18],
    legX: 11,
    frontZ: 16,
    backZ: -16,
    foreR: 5.6,
    hindR: 5.8,
    neckLen: 9,
    neckLift: -3,
    neckR: 12,
    headR: [10, 9.5, 10],
    snoutLen: 8,
    tailLens: [8, 9, 9],
    tailR: [3.2, 2.5, 2.2, 3.8],
    tailDrop: [4, 4, 3],
    bodyCol: bullCoat,
    bellyCol: bullShag,
    darkCol: C.clawDark,
    accentCol: C.crimsonHorn,
    onTorso(wg) {
      // Towering armored muscular shoulder hump!
      wg.ellipsoid(0, 46, 12, 12.5, 8.0, 11.5, bullShag);
      wg.ellipsoid(0, 51, 12, 8.5, 3.5, 8.5, C.graniteMid);
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal back-wall, upper bovine palate, upper molar ridge & sweeping blood-crimson horns
      wg.box(-5, hy - 6, hz + 2, 5, hy, hz + 6, ORAL_THROAT);
      wg.box(-4, hy - 3, hz + 6, 4, hy - 2, sz - 2, ORAL_PALATE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 4, sz - 4, s * 4, hy - 2, sz - 2, C.boneIvory);
        wg.sweep(
          [
            [s * 7, hy + 5, hz + 4, 4.0, 4.0, 4.0],
            [s * 19, hy + 7, hz + 5, 3.2, 3.2, 3.2],
            [s * 23, hy + 14, hz + 15, 2.2, 2.2, 2.2],
            [s * 18, hy + 19, hz + 22, 1.1, 1.1, 1.1],
          ],
          C.crimsonHorn
        );
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, throat seal, fleshy bovine tongue & lower incisors
      wg.ellipsoid(0, jy + 1, jz, 5.2, 2.6, 3.0, bullShag);
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.4, jz + 2, 2.4, 1.1, 2.4], [0, jy + 1.4, sz - 3, 1.8, 0.9, 2.0]], ORAL_TONGUE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 4, jy + 3, sz - 2, C.boneIvory);
      }
    },
    onFoot(wg, _s, _f, [kx, , az]) {
      wg.box(kx - 3, 0, az - 3, kx + 3, 4, az + 5, C.clawDark);
    },
  });
}

// 11. c6_mhe_jadescale_waterbeast (翠鳞水兽)
export function buildJadescaleWaterbeast(id, ctx = {}) {
  const jadeScale = paint('scale', 0x2e8568);
  const spongeMane = paint('thatch', 0xe3b43b);
  const creamBelly = paint('plaster', 0xdce8dc);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.021,
    rigOpts: {
      motionProfile: ctx.motionProfile ?? JADESCALE_WATERBEAST_MOTION,
      availableActions: ctx.availableActions ?? JADESCALE_WATERBEAST_ACTIONS,
    },
    hipY: 19,
    shY: 21,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [11, 9.5, 14],
    torsoR: [13, 11, 17],
    legX: 11,
    splayX: 4,
    frontZ: 15,
    backZ: -16,
    foreR: 4.8,
    hindR: 5.0,
    neckLen: 11,
    neckLift: 3,
    neckR: 11,
    headR: [8.5, 7.2, 10],
    snoutLen: 9,
    tailLens: [11, 12, 14],
    tailR: [6.5, 5.8, 6.2, 5.0],
    tailDrop: [2, 1, 0],
    bodyCol: jadeScale,
    bellyCol: creamBelly,
    darkCol: jadeScale,
    accentCol: spongeMane,
    onTorso(wg) {
      // Billowing golden spongy water-storage collar ruff + emerald dorsal fin crest!
      wg.ellipsoid(0, 24, 21, 16.5, 14.5, 8.0, spongeMane);
      wg.vane([0, 30, 14], [0, 41, 2], [0, 29, -6], jadeScale, C.thunderCyan, 1.0);
    },
    onNeck(wg, ny, nz) {
      wg.ellipsoid(0, ny + 1, nz + 4, 15.0, 13.5, 8.5, spongeMane);
    },
    onHead(wg, hy, hz, sz) {
      wg.box(-4, hy - 5, hz + 2, 4, hy, hz + 5, ORAL_THROAT);
      wg.box(-3, hy - 3, hz + 5, 3, hy - 2, sz - 2, ORAL_PALATE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 4, sz - 4, s * 3, hy - 3, sz - 3, C.boneIvory);
        wg.set(s * 3, hy - 4, sz - 7, C.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      wg.box(-3, jy - 1, jz, 3, jy + 1, jz + 3, ORAL_THROAT);
      wg.sweep([[0, jy + 1.5, jz + 2, 2.4, 1.0, 2.5], [0, jy + 1.5, sz - 3, 1.7, 0.9, 2.0]], ORAL_TONGUE);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 3, jy + 3, sz - 3, C.boneIvory);
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.vane([ex, ey, ez], [ex + s * 11, ey + 6, ez - 8], [ex + s * 10, ey - 4, ez - 7], spongeMane, jadeScale, 1.0);
    },
    onTail(wg, j, [x0, y0, z0], [x1, y1, z1]) {
      if (j === 2) {
        wg.ellipsoid(0, y1, Math.round((z0 + z1) * 0.5), 11.0, 2.5, 8.5, jadeScale);
      }
    },
  });
}

/* ==========================================================================
 * V3.2 4-FOLD WINGED DRAKES (CONTINUOUS HERMITE LOFT + 4-FOLD CHORD HINGES)
 * ========================================================================== */

const REDSCALE_WYVERN_SECTIONS = axialProfile([
  [-154, 49, 1.3, 1.3],
  [-115, 44, 3.5, 4.2],
  [-80, 45, 6.0, 6.2],
  [-52, 50, 8.8, 9.5],
  [-26, 54, 14.8, 14.0],
  [0, 56, 15.8, 16.0],
  [24, 61, 19.2, 20.8],
  [40, 69, 14.0, 15.5],
  [59, 86, 8.8, 10.5],
  [75, 101, 9.0, 9.2],
  [88, 106, 11.5, 10.8],
  [100, 105, 10.5, 9.0],
  [119, 102, 7.2, 5.4],
  [122, 102, 3.8, 2.8],
]);

function redscaleWyvernShade(_x, _y, z, v, u) {
  // Glowing volcanic flame-sac sternum core between keeled chest scutes
  if (z >= 14 && z <= 34 && v < -0.56 && Math.abs(u) < 0.38) {
    return Math.abs(u) < 0.18 ? 0xffd95c : 0xf56e1e;
  }
  if (v < -0.5) {
    return Math.floor((z + 180) / 8) % 3 === 0 ? 0xb46a3e : 0xd28d4b;
  }
  if (v > 0.74) {
    return z < 0 ? 0x67262e : 0x451a22;
  }
  if (v > 0.32) return 0x8a2322;
  if (v < -0.18) return 0xc2492b;
  return 0x9d3328;
}

function sculptRedscaleFourFoldWing(part, s, side) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [15, 38, 64, 89, 116];
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        10 + 1.05 * (u - 15),
        4 + (1 - (u - 15) / 101) ** 0.6 * (37 - 7 * Math.sin(Math.PI * along))
      )
    );
  const ridge = (u) => 72 + Math.round(8 * Math.sin((u - 15) * 0.038));
  const edge = (u) => 23 + Math.round(6 * Math.sin((u - 15) * 0.042) - 0.2 * (u - 15));

  for (let i = 0; i < 4; i += 1) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const prefix = `wing_${side}_`;
    part(
      prefix + names[i],
      i ? prefix + names[i - 1] : 'torso',
      [s * start, ridge(start), edge(start)],
      [s < 0 ? -end - 1 : start - 2, 46, -38],
      [s < 0 ? 2 - start : end + 1, 90, 36],
      ({ point, rod }) => {
        for (let u = start - 1; u <= end; u += 1) {
          const along = (u - start) / (end - start);
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let previous = top;
          for (let z = 0; z <= chord; z += 1) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y = top - camber * ((4.2 * z) / chord + 2.4 * Math.sin((Math.PI * z) / chord));
            let tint = 0x712334;
            if (z < 3) tint = 0xc2492b;
            else if (z > chord - 3) tint = 0x451a22;
            else if (z < 12) tint = 0x993238;
            const next = Math.round(y);
            for (let j = Math.min(previous, next) - 1; j <= Math.max(previous, next); j += 1) {
              point(s * u, j, front - z, tint);
            }
            previous = next;
          }
        }
        rod(
          [
            [s * start, ridge(start), edge(start), 2.5],
            [s * end, ridge(end), edge(end), 1.3],
          ],
          0x9d3328
        );
        const reach = chordAt(start, 0);
        rod(
          [
            [s * start, ridge(start), edge(start), 1.8],
            [s * (start + 2), ridge(start) - 1, edge(start) - reach + 3, 1.0],
          ],
          0x50202a
        );
        if (i === 2) {
          // Hooked ivory alula thumb-claw at wrist apex
          rod(
            [
              [s * start, ridge(start), edge(start), 2.2],
              [s * (start + 4), ridge(start) + 7, edge(start) + 5, 1.0],
            ],
            0xe8cfa6
          );
        }
      }
    );
  }
}

function sculptRedscaleWyvernLimb(part, s, side, front) {
  const name = `leg_${front ? 'F' : 'B'}${side}`;
  const z = front ? 24 : -23;
  const hip = [s * 12, front ? 56 : 51, z];
  const knee = [s * 19, 30, z + (front ? -8 : 8)];
  const ankle = [s * 18, 8, z + (front ? 0 : -6)];
  const from = s < 0 ? -30 : 3;
  const to = s < 0 ? -3 : 30;

  part(`${name}_upper`, front ? 'torso' : 'pelvis', hip, [from, 20, z - 18], [to, 66, z + 18], ({ rod }) => {
    rod([[...hip, front ? 7 : 8.5], [...knee, 5.2]], 0x9d3328);
    rod([[s * 18, 46, z, 4.2], [...knee, 3.5]], 0xc2492b);
  });
  part(`${name}_lower`, `${name}_upper`, knee, [from, 2, z - 16], [to, 37, z + 16], ({ rod }) => {
    rod([[...knee, 4.5], [...ankle, 3.6]], 0x50202a);
  });
  part(`paw_${front ? 'F' : 'B'}${side}`, `${name}_lower`, ankle, [from, 0, z - 14], [to, 14, z + 22], ({ rod }) => {
    rod([[...ankle, 3.6], [s * 18, 5, ankle[2] + 5, 4.4]], 0x451a22);
    for (const dx of [-3.5, 0, 3.5]) {
      rod(
        [
          [s * 18 + dx, 5, ankle[2] + 5, 2.2],
          [s * 18 + dx * 1.3, 1, ankle[2] + 13 - Math.abs(dx), 1.5],
        ],
        0xe8cfa6
      );
    }
  });
}

// 12. c6_mhe_redscale_wyvern (赤鳞飞龙 — V3.2 5.825m 4-Fold-Wing Continuous Loft Rework!)
export function buildRedscaleWyvern(id, ctx = {}) {
  const r = rig(id, 0.025, 'winged_drake', ctx, {
    lodStep: 3,
    motionProfile: REDSCALE_WYVERN_MOTION,
    availableActions: REDSCALE_WYVERN_ACTIONS,
  });
  const part = sculptor(r);
  const chain = [
    ['pelvis', 'root', -45, 3, -20],
    ['torso', 'pelvis', -2, 42, 0],
    ['neck_0', 'torso', 38, 61, 40],
    ['neck_1', 'neck_0', 57, 80, 59],
    ['tail_0', 'pelvis', -73, -41, -43],
    ['tail_1', 'tail_0', -100, -69, -71],
    ['tail_2', 'tail_1', -127, -96, -98],
    ['tail_3', 'tail_2', -154, -123, -125],
  ];

  for (const [name, parent, from, to, pivot] of chain) {
    part(
      name,
      parent,
      [0, Math.round(REDSCALE_WYVERN_SECTIONS(pivot)[0]), pivot],
      [-22, 24, from - 7],
      [22, 127, to + 1],
      ({ loft, rod }) => {
        loft(REDSCALE_WYVERN_SECTIONS, from, to, redscaleWyvernShade);
        for (let z = from + 6; z < to; z += 11) {
          const [cy, , ry] = REDSCALE_WYVERN_SECTIONS(z);
          const y = cy + ry - 1;
          rod(
            [
              [0, y - 1, z, 2.3],
              [0, y + Math.min(10, ry * 0.72), z - 6, 1.0],
            ],
            0x451a22
          );
        }
        if (name === 'tail_3') {
          // Barbed obsidian-and-ember flame tail-spade mace (`barbed_flame_tail`)
          rod(
            [
              [0, 46, -130, 2.5],
              [0, 48, -145, 2.2],
              [0, 49, -155, 1.4],
            ],
            0x451a22
          );
          for (const s of [-1, 1]) {
            rod(
              [
                [0, 47, -136, 2.0],
                [s * 9, 50, -146, 1.6],
                [0, 49, -155, 1.2],
              ],
              0xa32f26
            );
            rod(
              [
                [s * 6, 49, -142, 1.4],
                [s * 12, 52, -150, 1.0],
              ],
              0xf56e1e
            );
          }
        }
      }
    );
  }

  part('head', 'neck_1', [0, 101, 78], [-21, 88, 54], [21, 138, 124], ({ loft, rod }) => {
    loft(REDSCALE_WYVERN_SECTIONS, 77, 122, (x, y, z, v, u) =>
      y < 100 ? null : redscaleWyvernShade(x, y, z, v, u)
    );
    // Upturned nasal horn spike
    rod(
      [
        [0, 104, 116, 2.0],
        [0, 111, 122, 1.0],
      ],
      0xe8cfa6
    );
    for (const s of [-1, 1]) {
      // Swept crimson-and-ivory crown horns (`crimson_crest_horns`)
      rod(
        [
          [s * 7, 111, 92, 3.6],
          [s * 13, 125, 78, 2.4],
          [s * 17, 135, 60, 1.0],
        ],
        0xe8cfa6
      );
      rod(
        [
          [s * 8, 108, 102, 2.6],
          [s * 13, 110, 87, 2.5],
          [s * 17, 112, 72, 1.0],
        ],
        0x451a22
      );
      // Glowing golden draconic eyes & nostril ridges
      rod(
        [
          [s * 10, 106, 102, 1.9],
          [s * 11, 107, 96, 1.4],
        ],
        0xffe45e
      );
      rod(
        [
          [s * 4, 104, 115, 2.1],
          [s * 5, 108, 117, 1.0],
        ],
        0x50202a
      );
    }
  });

  part('jaw', 'head', [0, 99, 84], [-14, 86, 77], [14, 105, 122], ({ loft, rod }) => {
    loft(REDSCALE_WYVERN_SECTIONS, 77, 122, (_x, y, _z, v) => (y >= 100 ? null : v < -0.56 ? 0xd28d4b : 0x50202a));
    for (const s of [-1, 1]) {
      for (const z of [96, 102, 108, 113]) {
        const x = s * (z > 107 ? 5 : 7);
        rod(
          [
            [x, 98, z, 1.5],
            [x, 102, z, 1.0],
          ],
          0xe8cfa6
        );
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `ear_${side}`,
      'head',
      [s * 10, 109, 88],
      [s < 0 ? -23 : 5, 100, 69],
      [s < 0 ? -5 : 23, 121, 96],
      ({ rod }) => {
        rod(
          [
            [s * 9, 109, 88, 2.8],
            [s * 17, 114, 81, 2.4],
            [s * 20, 116, 73, 1.0],
          ],
          0x67262e
        );
        rod(
          [
            [s * 11, 110, 90, 1.9],
            [s * 17, 115, 81, 1.3],
          ],
          0xd28d4b
        );
      }
    );
    sculptRedscaleFourFoldWing(part, s, side);
    sculptRedscaleWyvernLimb(part, s, side, true);
    sculptRedscaleWyvernLimb(part, s, side, false);
  }

  return r.complete();
}

const GREYWING_STONEBEAST_SECTIONS = axialProfile([
  [-94, 36, 1.8, 1.8],
  [-70, 34, 4.5, 4.5],
  [-46, 36, 7.2, 7.2],
  [-24, 40, 12.5, 11.8],
  [0, 43, 14.5, 14.5],
  [18, 47, 17.0, 18.0],
  [32, 53, 12.5, 13.5],
  [48, 65, 8.8, 9.2],
  [60, 74, 9.6, 9.2],
  [72, 75, 8.2, 7.2],
  [82, 72, 3.8, 2.8],
]);

function greywingStoneShade(x, _y, z, v, u) {
  if (v < -0.48) {
    return Math.floor((z + 120) / 7) % 2 === 0 ? 0xa39c90 : 0xbdb6a8;
  }
  if (v > 0.74) {
    return (Math.floor((z + 120) / 8) + Math.floor(Math.abs(x) / 5)) % 3 === 0 ? 0x4b7d36 : 0x353330;
  }
  if (v > 0.3) return 0x858078;
  if (v < -0.16) return 0x6e6a63;
  return Math.abs(u) > 0.74 ? 0x595651 : 0x75716a;
}

function sculptGreywingFourFoldWing(part, s, side) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [13, 30, 48, 66, 84];
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        9 + 1.0 * (u - 13),
        4 + (1 - (u - 13) / 72) ** 0.6 * (30 - 6 * Math.sin(Math.PI * along))
      )
    );
  const ridge = (u) => 56 + Math.round(7 * Math.sin((u - 13) * 0.048));
  const edge = (u) => 18 + Math.round(5 * Math.sin((u - 13) * 0.05) - 0.19 * (u - 13));

  for (let i = 0; i < 4; i += 1) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const prefix = `wing_${side}_`;
    part(
      prefix + names[i],
      i ? prefix + names[i - 1] : 'torso',
      [s * start, ridge(start), edge(start)],
      [s < 0 ? -end - 1 : start - 2, 34, -30],
      [s < 0 ? 2 - start : end + 1, 72, 28],
      ({ point, rod }) => {
        for (let u = start - 1; u <= end; u += 1) {
          const along = (u - start) / (end - start);
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let previous = top;
          for (let z = 0; z <= chord; z += 1) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y = top - camber * ((3.8 * z) / chord + 2.2 * Math.sin((Math.PI * z) / chord));
            let tint = 0x45474d;
            if (z < 3) tint = 0xc9c3b5;
            else if (z > chord - 3) tint = 0x2e2a28;
            else if (z < 10) tint = 0x5c5e66;
            const next = Math.round(y);
            for (let j = Math.min(previous, next) - 1; j <= Math.max(previous, next); j += 1) {
              point(s * u, j, front - z, tint);
            }
            previous = next;
          }
        }
        rod(
          [
            [s * start, ridge(start), edge(start), 2.4],
            [s * end, ridge(end), edge(end), 1.4],
          ],
          0xc9c3b5
        );
        const reach = chordAt(start, 0);
        rod(
          [
            [s * start, ridge(start), edge(start), 1.8],
            [s * (start + 2), ridge(start) - 1, edge(start) - reach + 3, 1.0],
          ],
          0x6e6a63
        );
        if (i === 2) {
          rod(
            [
              [s * start, ridge(start), edge(start), 2.0],
              [s * (start + 3), ridge(start) + 6, edge(start) + 5, 1.0],
            ],
            0xebe2cf
          );
        }
      }
    );
  }
}

function sculptGreywingLimb(part, s, side, front) {
  const name = `leg_${front ? 'F' : 'B'}${side}`;
  const z = front ? 18 : -18;
  const hip = [s * 11, front ? 43 : 39, z];
  const knee = [s * 17, 23, z + (front ? -7 : 7)];
  const ankle = [s * 16, 7, z + (front ? 0 : -5)];
  const from = s < 0 ? -26 : 3;
  const to = s < 0 ? -3 : 26;

  part(`${name}_upper`, front ? 'torso' : 'pelvis', hip, [from, 15, z - 15], [to, 52, z + 15], ({ rod }) => {
    rod([[...hip, front ? 6.5 : 7.8], [...knee, 4.8]], 0x75716a);
    rod([[s * 16, 36, z, 4.0], [...knee, 3.3]], 0x4b7d36);
  });
  part(`${name}_lower`, `${name}_upper`, knee, [from, 2, z - 14], [to, 30, z + 14], ({ rod }) => {
    rod([[...knee, 4.3], [...ankle, 3.5]], 0x484643);
  });
  part(`paw_${front ? 'F' : 'B'}${side}`, `${name}_lower`, ankle, [from, 0, z - 12], [to, 13, z + 19], ({ rod }) => {
    rod([[...ankle, 3.5], [s * 16, 4, ankle[2] + 5, 4.2]], 0x353330);
    for (const dx of [-3.2, 0, 3.2]) {
      rod(
        [
          [s * 16 + dx, 4, ankle[2] + 5, 2.0],
          [s * 16 + dx * 1.25, 1, ankle[2] + 11 - Math.abs(dx), 1.5],
        ],
        0xc9c3b5
      );
    }
  });
}

// 13. c6_mhe_greywing_stonebeast (灰翼石兽 — V3.2 4-Fold Gargoyle Wings & Continuous Stone Loft!)
export function buildGreywingStonebeast(id, ctx = {}) {
  const r = rig(id, 0.024, 'winged_drake', ctx, {
    lodStep: 3,
    motionProfile: GREYWING_STONEBEAST_MOTION,
    availableActions: GREYWING_STONEBEAST_ACTIONS,
  });
  const part = sculptor(r);
  const chain = [
    ['pelvis', 'root', -33, 2, -17],
    ['torso', 'pelvis', -2, 34, 0],
    ['neck_0', 'torso', 30, 58, 32],
    ['tail_0', 'pelvis', -54, -30, -32],
    ['tail_1', 'tail_0', -74, -51, -53],
    ['tail_2', 'tail_1', -94, -71, -73],
  ];

  for (const [name, parent, from, to, pivot] of chain) {
    part(
      name,
      parent,
      [0, Math.round(GREYWING_STONEBEAST_SECTIONS(pivot)[0]), pivot],
      [-22, 18, from - 8],
      [22, 86, to + 2],
      ({ loft, rod }) => {
        loft(GREYWING_STONEBEAST_SECTIONS, from, to, greywingStoneShade);
        for (let z = from + 5; z < to; z += 9) {
          const [cy, , ry] = GREYWING_STONEBEAST_SECTIONS(z);
          const y = cy + ry - 1;
          rod(
            [
              [0, y - 1, z, 2.3],
              [0, y + Math.min(7, ry * 0.65), z - 4, 1.0],
            ],
            z % 18 === 0 ? 0x4b7d36 : 0xc9c3b5
          );
        }
        if (name === 'torso') {
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 11, 50, 14, 4.6],
                [s * 16, 55, 11, 3.0],
              ],
              0x353330
            );
          }
        }
        if (name === 'tail_2') {
          // Heavy spiked basalt gargoyle tail-mace
          rod(
            [
              [0, 35, -84, 4.2],
              [0, 36, -94, 5.0],
            ],
            0x353330
          );
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 3, 36, -90, 2.0],
                [s * 9, 39, -93, 1.0],
              ],
              0xc9c3b5
            );
          }
        }
      }
    );
  }

  part('head', 'neck_0', [0, 74, 57], [-19, 62, 46], [19, 97, 84], ({ loft, rod }) => {
    loft(GREYWING_STONEBEAST_SECTIONS, 55, 82, (x, y, z, v, u) =>
      y < 72 ? null : greywingStoneShade(x, y, z, v, u)
    );
    for (const s of [-1, 1]) {
      // Curved granite brow horns (`granite_brow_horns`)
      rod(
        [
          [s * 6, 79, 64, 3.2],
          [s * 13, 87, 56, 2.2],
          [s * 12, 94, 63, 1.0],
        ],
        0xc9c3b5
      );
      rod(
        [
          [s * 7, 76, 70, 1.8],
          [s * 8, 77, 66, 1.4],
        ],
        0x70e4ff
      );
    }
  });

  part('jaw', 'head', [0, 71, 61], [-13, 60, 55], [13, 76, 82], ({ loft, rod }) => {
    loft(GREYWING_STONEBEAST_SECTIONS, 55, 82, (_x, y, _z, v) => (y >= 72 ? null : v < -0.55 ? 0xa39c90 : 0x353330));
    for (const s of [-1, 1]) {
      for (const z of [66, 72, 77]) {
        const x = s * (z > 74 ? 4 : 5);
        rod(
          [
            [x, 70, z, 1.4],
            [x, 74, z, 1.0],
          ],
          0xebe2cf
        );
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `ear_${side}`,
      'head',
      [s * 8, 79, 61],
      [s < 0 ? -20 : 4, 72, 48],
      [s < 0 ? -4 : 20, 90, 66],
      ({ rod }) => {
        rod(
          [
            [s * 7, 79, 61, 2.4],
            [s * 15, 85, 53, 1.1],
          ],
          0x858078
        );
      }
    );
    sculptGreywingFourFoldWing(part, s, side);
    sculptGreywingLimb(part, s, side, true);
    sculptGreywingLimb(part, s, side, false);
  }

  return r.complete();
}

/* ==========================================================================
 * 5 ARACHNID & CARAPACE ECOLOGICAL MONSTERS (`arachnid`, `scuttle`)
 * ========================================================================== */

// 14. c6_mhe_mire_king_crab (沼泥蟹王 — 27 nodes)
export function buildMireKingCrab(id, ctx = {}) {
  const vs = 0.022;
  const mireShell = paint('scale', 0x5c4738);
  const mudCrust = paint('ashlar', 0x3d3129);
  const crabCoral = paint('scale', 0xb85233);
  const bellyChitin = paint('plaster', 0xc9b497);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx, null, {
    motionProfile: ctx.motionProfile ?? MIRE_KING_CRAB_MOTION,
    availableActions: ctx.availableActions ?? MIRE_KING_CRAB_ACTIONS,
  });

  wBone('pelvis', 'root', [0, 16, -9], [-20, 20, 8, 28, -24, 6], (wg) => {
    wg.ellipsoid(0, 16, -9, 16, 6.5, 13, bellyChitin);
    wg.ellipsoid(0, 20, -9, 17, 5.5, 12, mudCrust);
  });

  wBone('torso', 'pelvis', [0, 18, 1], [-26, 26, 10, 42, -8, 22], (wg) => {
    // Wide mud-crusted hexagonal carapace crowned with jagged bog-rock & swamp-reed tufts!
    wg.ellipsoid(0, 22, 4, 22, 9.5, 15, (x, y, z) => (y > 27 ? mudCrust(x, y, z) : mireShell(x, y, z)));
    for (const s of [-1, 1]) {
      wg.sweep([[s * 16, 23, 6, 3.5, 3.0, 3.5], [s * 24, 26, 9, 1.4, 1.4, 1.4]], crabCoral);
      wg.sweep([[s * 8, 29, 2, 4.0, 4.0, 4.0], [s * 10, 38, -2, 2.0, 2.0, 2.0]], C.graniteMid);
    }
    wg.ellipsoid(0, 32, 3, 9.0, 4.5, 8.0, C.mossGreen);
    wg.sweep([[0, 34, 4, 3.0, 3.0, 3.0], [0, 41, 1, 1.3, 1.3, 1.3]], C.mossBright);
  });

  wBone('head', 'torso', [0, 20, 15], [-12, 12, 13, 30, 11, 24], (wg) => {
    wg.ellipsoid(0, 20, 17, 8.5, 5.0, 4.5, crabCoral);
    wg.box(-4, 16, 14, 4, 20, 17, ORAL_THROAT);
    wg.box(-3, 17, 17, 3, 18, 20, ORAL_PALATE);
  });

  wBone('jaw', 'head', [0, 16, 17], [-9, 9, 11, 21, 13, 24], (wg) => {
    wg.box(-3, 15, 15, 3, 17, 18, ORAL_THROAT);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.2, 15.5, 18.5, 2.8, 2.2, 3.0, bellyChitin);
      wg.box(s * 2, 16, 19, s * 2, 17, 21, C.boneIvory);
    }
    wg.ellipsoid(0, 16, 20, 3.5, 1.8, 1.8, C.frostIce); // bubbling mire foam
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 23, 17], [s * 5 - 5, s * 5 + 5, 19, 34, 13, 23], (wg) => {
      // Articulated periscope eye-stalks
      wg.sweep([[s * 5, 22, 17, 1.8, 1.8, 1.8], [s * 6, 30, 19, 2.2, 2.2, 2.2]], crabCoral);
      wg.ellipsoid(s * 6, 30.5, 20, 1.8, 1.8, 1.8, 0xffe047);
    });
  }

  // Asymmetric left oversized crusher giant chela + right serrated cutter pincer
  wBone('arm_L_upper', 'torso', [-16, 19, 12], [-30, -11, 12, 28, 7, 26], (wg) => {
    wg.sweep([[-14, 19, 11, 4.5, 4.5, 4.5], [-24, 21, 21, 5.2, 5.2, 5.2]], crabCoral);
  });
  wBone('arm_L_lower', 'arm_L_upper', [-24, 21, 21], [-36, -12, 10, 37, 16, 40], (wg) => {
    // Monumental shield-like crusher giant chela (`crusher_giant_chela`)
    wg.ellipsoid(-24, 23, 28, 7.5, 10.5, 9.5, (x, y, z) => (y > 28 ? mudCrust(x, y, z) : crabCoral(x, y, z)));
    wg.sweep([[-22, 27, 33, 4.0, 3.5, 4.0], [-16, 24, 38, 2.0, 2.0, 2.0]], C.boneIvory);
    wg.sweep([[-22, 17, 33, 4.2, 3.5, 4.0], [-16, 20, 38, 2.0, 2.0, 2.0]], C.boneIvory);
  });

  wBone('arm_R_upper', 'torso', [16, 19, 12], [11, 28, 12, 27, 7, 25], (wg) => {
    wg.sweep([[14, 19, 11, 3.8, 3.8, 3.8], [22, 19, 20, 4.0, 4.0, 4.0]], crabCoral);
  });
  wBone('arm_R_lower', 'arm_R_upper', [22, 19, 20], [13, 30, 11, 28, 16, 37], (wg) => {
    wg.ellipsoid(22, 19, 25, 4.8, 5.5, 6.5, crabCoral);
    wg.sweep([[21, 22, 29, 2.2, 2.0, 2.5], [17, 20, 35, 1.1, 1.1, 1.1]], C.boneIvory);
    wg.sweep([[21, 16, 29, 2.2, 2.0, 2.5], [17, 18, 35, 1.1, 1.1, 1.1]], C.boneIvory);
  });

  const legSpecs = [
    ['1', true, 'torso', 15, 8, 28, 10],
    ['2', false, 'torso', 16, 1, 30, 1],
    ['3', true, 'pelvis', 13, -6, 27, -8],
    ['4', false, 'pelvis', 12, -13, 24, -18],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of legSpecs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      const p0 = [s * x0, 16, z0];
      const pk = [s * xk, 19, zk];
      const pf = [s * (xk + 4), 1, zk];
      wBone(`${pre}_upper`, par, p0, [Math.min(p0[0], pk[0]) - 6, Math.max(p0[0], pk[0]) + 6, 12, 25, Math.min(z0, zk) - 6, Math.max(z0, zk) + 6], (wg) => {
        wg.sweep([[p0[0] - s * 2, 16, z0, 3.2, 3.2, 3.2], [pk[0], pk[1], pk[2], 2.8, 2.8, 2.8]], mireShell);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, pk, [Math.min(pk[0], pf[0]) - 5, Math.max(pk[0], pf[0]) + 5, 0, 24, zk - 6, zk + 6], (wg) => {
        wg.sweep([[pk[0], pk[1], pk[2], 2.7, 2.7, 2.7], [pf[0], 2, pf[2], 1.4, 1.4, 1.4]], mudCrust);
        wg.set(pf[0], 1, pf[2], C.clawDark);
      });
    }
  }

  return complete();
}

// 15. c6_mhe_prism_beetle (晶壳甲虫 — 23 nodes)
export function buildPrismBeetle(id, ctx = {}) {
  const vs = 0.016;
  const prismBlue = paint('glaze', 0x266bd1);
  const prismEmerald = paint('glaze', 0x24b383);
  const prismViolet = paint('glaze', 0x7b3fe4);
  const chitinDark = paint('metal', 0x1e2436);
  const prismElytra = (x, y, z) => {
    const band = Math.abs(Math.floor((x + z) / 6)) % 3;
    if (band === 0) return prismBlue(x, y, z);
    if (band === 1) return prismEmerald(x, y, z);
    return prismViolet(x, y, z);
  };
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx, null, {
    motionProfile: ctx.motionProfile ?? PRISM_BEETLE_MOTION,
    availableActions: ctx.availableActions ?? PRISM_BEETLE_ACTIONS,
  });

  wBone('pelvis', 'root', [0, 17, -10], [-20, 20, 7, 34, -29, 8], (wg) => {
    // Faceted iridescent prism elytra carapace (`prism_elytra_carapace`)
    wg.ellipsoid(0, 19, -11, 16, 11, 16, prismElytra);
    wg.line([[0, 30, 3], [0, 29, -24]], C.goldMetal, 1.4); // golden elytra seam
    for (const s of [-1, 1]) {
      wg.sweep([[s * 7, 28, -9, 3.0, 3.0, 5.0], [s * 9, 32, -14, 1.5, 1.5, 2.5]], C.thunderCyan);
    }
  });

  wBone('torso', 'pelvis', [0, 18, 5], [-19, 19, 9, 39, 0, 36], (wg) => {
    wg.ellipsoid(0, 19, 10, 14.5, 9.5, 10.5, chitinDark);
    wg.ellipsoid(0, 23, 10, 13.5, 7.5, 9.5, prismBlue);
    // Upper pronotum thoracic horn overhanging the head
    wg.sweep([[0, 26, 13, 4.0, 3.8, 4.0], [0, 33, 24, 2.6, 2.6, 2.6], [0, 35, 33, 1.2, 1.2, 1.2]], C.goldMetal);
  });

  wBone('head', 'torso', [0, 16, 19], [-14, 14, 10, 41, 15, 43], (wg) => {
    wg.ellipsoid(0, 16, 21, 7.5, 5.5, 6.0, chitinDark);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6, 17, 22, 2.0, 2.2, 2.2, C.magmaGold);
    }
    // Monumental Y-forked rhino horn (`forked_rhino_horn`) sweeping up to y=39!
    wg.sweep([[0, 17, 25, 3.4, 3.4, 3.4], [0, 26, 34, 2.8, 2.8, 2.8]], prismViolet);
    for (const s of [-1, 1]) {
      wg.sweep([[0, 26, 34, 2.2, 2.2, 2.2], [s * 8, 37, 40, 1.2, 1.2, 1.2]], C.thunderCyan);
    }
    wg.box(-3, 12, 18, 3, 16, 21, ORAL_THROAT);
    wg.box(-2, 14, 21, 2, 15, 25, ORAL_PALATE);
  });

  wBone('jaw', 'head', [0, 13, 22], [-9, 9, 9, 18, 18, 30], (wg) => {
    wg.box(-3, 12, 20, 3, 14, 23, ORAL_THROAT);
    wg.ellipsoid(0, 13.5, 24, 2.0, 0.9, 2.4, ORAL_TONGUE);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 4, 13, 23, 2.0, 1.8, 2.0], [s * 2, 12, 28, 1.0, 1.0, 1.0]], C.goldMetal);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 18, 22], [s * 5 - 10, s * 5 + 10, 14, 28, 18, 32], (wg) => {
      wg.sweep([[s * 5, 18, 22, 1.4, 1.4, 1.4], [s * 12, 23, 28, 2.4, 1.5, 2.4]], C.goldMetal);
    });
    wBone(`arm_${side}_upper`, 'torso', [s * 11, 15, 15], [s * 11 - 10, s * 11 + 10, 10, 22, 11, 27], (wg) => {
      wg.sweep([[s * 10, 15, 15, 2.8, 2.8, 2.8], [s * 17, 14, 24, 2.4, 2.4, 2.4]], chitinDark);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 17, 14, 24], [s * 17 - 8, s * 17 + 8, 1, 19, 20, 34], (wg) => {
      wg.sweep([[s * 17, 14, 24, 2.2, 2.2, 2.2], [s * 19, 2, 31, 1.3, 1.3, 1.3]], prismEmerald);
    });
  }

  const beetleLegs = [
    ['1', true, 'torso', 12, 8, 24, 9],
    ['2', false, 'torso', 13, 1, 26, -1],
    ['3', true, 'pelvis', 12, -11, 25, -16],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of beetleLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      wBone(`${pre}_upper`, par, [s * x0, 15, z0], [Math.min(s * x0, s * xk) - 6, Math.max(s * x0, s * xk) + 6, 11, 23, Math.min(z0, zk) - 6, Math.max(z0, zk) + 6], (wg) => {
        wg.sweep([[s * (x0 - 2), 15, z0, 3.0, 3.0, 3.0], [s * xk, 17, zk, 2.5, 2.5, 2.5]], chitinDark);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 17, zk], [Math.min(s * xk, s * (xk + 4)) - 5, Math.max(s * xk, s * (xk + 4)) + 5, 0, 22, zk - 6, zk + 6], (wg) => {
        wg.sweep([[s * xk, 17, zk, 2.4, 2.4, 2.4], [s * (xk + 4), 1.5, zk, 1.3, 1.3, 1.3]], prismBlue);
      });
    }
  }

  return complete();
}

// 16. c6_mhe_thorn_sand_scorpion (棘尾沙蝎 — 29 nodes)
export function buildThornSandScorpion(id, ctx = {}) {
  const vs = 0.021;
  const duneChitin = paint('scale', 0xc99649);
  const darkBronze = paint('scale', 0x593c1e);
  const sandBelly = paint('plaster', 0xe3cba1);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx, null, {
    motionProfile: ctx.motionProfile ?? THORN_SAND_SCORPION_MOTION,
    availableActions: ctx.availableActions ?? THORN_SAND_SCORPION_ACTIONS,
  });

  wBone('pelvis', 'root', [0, 13, -10], [-17, 17, 6, 24, -25, 4], (wg) => {
    wg.ellipsoid(0, 13, -10, 12.5, 6.0, 13.5, (x, y, z) => (y < 11 ? sandBelly(x, y, z) : duneChitin(x, y, z)));
    for (let z = -19; z <= -3; z += 5) {
      for (const s of [-1, 1]) {
        wg.sweep([[s * 6, 17, z, 1.8, 1.8, 1.8], [s * 9, 22, z - 2, 0.9, 0.9, 0.9]], darkBronze);
      }
    }
  });

  wBone('torso', 'pelvis', [0, 14, 2], [-18, 18, 7, 24, -3, 19], (wg) => {
    wg.ellipsoid(0, 14, 7, 13.5, 6.5, 11, (x, y, z) => (Math.abs(z) % 4 === 0 && y > 16 ? darkBronze(x, y, z) : duneChitin(x, y, z)));
  });

  wBone('head', 'torso', [0, 15, 16], [-10, 10, 10, 22, 12, 24], (wg) => {
    wg.ellipsoid(0, 15, 18, 7.5, 4.5, 4.5, darkBronze);
    // Closed pharyngeal oral back-wall & upper labrum palate
    wg.box(-3, 12, 15, 3, 16, 18, ORAL_THROAT);
    wg.box(-2, 13, 18, 2, 14, 21, ORAL_PALATE);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.5, 18, 18, 1.5, 1.5, 1.5, C.venomLime);
      wg.ellipsoid(s * 5.5, 16, 20, 1.3, 1.3, 1.3, C.venomLime);
    }
  });

  wBone('jaw', 'head', [0, 12, 18], [-7, 7, 8, 17, 14, 25], (wg) => {
    // Overlapping cheliceral hinge, throat seal, oral tongue lobe & twin pincer chelicerae
    wg.ellipsoid(0, 13, 18, 3.4, 2.0, 2.2, darkBronze);
    wg.box(-2, 11, 16, 2, 13, 19, ORAL_THROAT);
    wg.box(-2, 12, 19, 2, 13, 21, ORAL_TONGUE);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2.5, 12, 18, 1.8, 1.8, 1.8], [s * 2, 11, 23, 1.0, 1.0, 1.0]], C.clawDark);
      wg.box(s * 2, 11, 22, s * 2, 12, 23, C.boneIvory);
    }
  });

  // Twin ribbed desert pedipalp pincers (`twin_pedipalp_pincers`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`arm_${side}_upper`, 'torso', [s * 11, 14, 14], [Math.min(s * 11, s * 20) - 6, Math.max(s * 11, s * 20) + 6, 9, 21, 10, 27], (wg) => {
      wg.sweep([[s * 9, 14, 13, 3.5, 3.2, 3.5], [s * 19, 15, 23, 3.8, 3.5, 3.8]], duneChitin);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 15, 23], [s * 19 - 9, s * 19 + 9, 9, 24, 19, 39], (wg) => {
      wg.ellipsoid(s * 18, 15, 28, 5.2, 4.8, 6.2, darkBronze);
      wg.sweep([[s * 16, 17, 32, 2.2, 2.0, 2.2], [s * 13, 16, 37, 1.0, 1.0, 1.0]], C.boneIvory);
      wg.sweep([[s * 16, 13, 32, 2.2, 2.0, 2.2], [s * 13, 14, 37, 1.0, 1.0, 1.0]], C.boneIvory);
    });
  }

  const scorpLegs = [
    ['1', true, 'torso', 11, 10, 23, 12],
    ['2', false, 'torso', 12, 4, 25, 4],
    ['3', true, 'pelvis', 10, -5, 24, -6],
    ['4', false, 'pelvis', 10, -13, 22, -16],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of scorpLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      wBone(`${pre}_upper`, par, [s * x0, 13, z0], [Math.min(s * x0, s * xk) - 5, Math.max(s * x0, s * xk) + 5, 9, 21, Math.min(z0, zk) - 5, Math.max(z0, zk) + 5], (wg) => {
        wg.sweep([[s * (x0 - 2), 13, z0, 2.6, 2.6, 2.6], [s * xk, 16, zk, 2.3, 2.3, 2.3]], duneChitin);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 16, zk], [Math.min(s * xk, s * (xk + 4)) - 5, Math.max(s * xk, s * (xk + 4)) + 5, 0, 21, zk - 5, zk + 5], (wg) => {
        wg.sweep([[s * xk, 16, zk, 2.2, 2.2, 2.2], [s * (xk + 4), 1.5, zk, 1.2, 1.2, 1.2]], darkBronze);
      });
    }
  }

  // Overarching 4-segment barbed metasoma tail + glowing venom telson stinger (`venom_telson_stinger`)
  const tailChain = [
    ['tail_0', 'pelvis', [0, 15, -21], [0, 25, -28], 4.8, 4.2],
    ['tail_1', 'tail_0', [0, 25, -28], [0, 37, -23], 4.2, 3.8],
    ['tail_2', 'tail_1', [0, 37, -23], [0, 44, -11], 3.8, 3.4],
    ['tail_3', 'tail_2', [0, 44, -11], [0, 42, 1], 3.4, 4.4],
  ];
  for (const [tName, tPar, p0, p1, r0, r1] of tailChain) {
    wBone(tName, tPar, p0, [-10, 10, Math.min(p0[1], p1[1]) - 7, Math.max(p0[1], p1[1]) + 8, Math.min(p0[2], p1[2]) - 7, Math.max(p0[2], p1[2]) + 10], (wg) => {
      wg.sweep([[p0[0], p0[1], p0[2], r0, r0, r0], [p1[0], p1[1], p1[2], r1, r1, r1]], duneChitin);
      for (const s of [-1, 1]) {
        wg.line([[s * 3, Math.round((p0[1] + p1[1]) * 0.5), Math.round((p0[2] + p1[2]) * 0.5)], [s * 6, Math.round((p0[1] + p1[1]) * 0.5) + 3, Math.round((p0[2] + p1[2]) * 0.5) - 2]], darkBronze, 1.1);
      }
      if (tName === 'tail_3') {
        wg.ellipsoid(0, 42, 2, 4.5, 4.2, 5.0, C.venomViolet);
        wg.sweep([[0, 42, 5, 2.4, 2.4, 2.4], [0, 36, 9, 0.9, 0.9, 0.9]], C.venomLime);
      }
    });
  }

  return complete();
}

// 17. c6_mhe_mist_scythe_mantis (雾镰螳螂 — 24 nodes)
export function buildMistScytheMantis(id, ctx = {}) {
  const vs = 0.019;
  const mistJade = paint('glaze', 0x5eb88a);
  const deadBough = paint('timber', 0x594636);
  const mistVeil = paint('glaze', 0xb6ebd8);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx, null, {
    motionProfile: ctx.motionProfile ?? MIST_SCYTHE_MANTIS_MOTION,
    availableActions: ctx.availableActions ?? MIST_SCYTHE_MANTIS_ACTIONS,
  });

  wBone('pelvis', 'root', [0, 19, -8], [-13, 13, 10, 29, -24, 6], (wg) => {
    wg.ellipsoid(0, 19, -9, 8.5, 7.0, 14, (x, y, z) => (y > 21 ? mistJade(x, y, z) : deadBough(x, y, z)));
  });

  wBone('tail_0', 'pelvis', [0, 20, -21], [-12, 12, 13, 28, -37, -17], (wg) => {
    wg.sweep([[0, 20, -20, 6.5, 5.5, 4.0], [0, 22, -34, 2.2, 2.0, 3.0]], mistJade);
    for (const s of [-1, 1]) {
      wg.vane([0, 23, -19], [s * 9, 25, -28], [0, 22, -35], mistVeil, mistJade, 0.95);
    }
  });

  wBone('torso', 'pelvis', [0, 21, 3], [-18, 18, 15, 45, -14, 20], (wg) => {
    // Upright elongated praying-mantis prothorax + flaring mist-wing elytra (`mist_wing_elytra`)
    wg.sweep([[0, 20, 2, 6.0, 5.5, 5.0], [0, 31, 9, 4.5, 4.5, 4.5], [0, 41, 15, 4.2, 4.2, 4.2]], deadBough);
    for (const s of [-1, 1]) {
      wg.vane([s * 3, 25, 4], [s * 15, 31, -8], [s * 4, 21, -12], mistVeil, mistJade, 0.95);
    }
  });

  wBone('head', 'torso', [0, 41, 15], [-10, 10, 35, 48, 11, 24], (wg) => {
    wg.ellipsoid(0, 42, 17, 5.5, 4.5, 3.8, mistJade);
    wg.box(-3, 38, 14, 3, 41, 17, ORAL_THROAT);
    wg.box(-2, 39, 17, 2, 40, 19, ORAL_PALATE);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.5, 43, 18, 2.6, 3.0, 2.6, 0x9ef048); // bulging compound eyes
    }
  });

  wBone('jaw', 'head', [0, 38, 17], [-6, 6, 33, 42, 13, 23], (wg) => {
    wg.ellipsoid(0, 37.5, 18, 3.0, 2.2, 2.2, deadBough);
    wg.box(-2, 37, 15, 2, 39, 18, ORAL_THROAT);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 37, 19, s * 2, 38, 20, C.boneIvory);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 3, 44, 17], [s * 3 - 9, s * 3 + 9, 40, 56, 13, 29], (wg) => {
      wg.sweep([[s * 3, 44, 17, 1.1, 1.1, 1.1], [s * 9, 53, 25, 0.8, 0.8, 0.8]], deadBough);
    });

    // Folded serrated raptorial fore-scythes (`raptorial_fore_scythes`)
    wBone(`arm_${side}_upper`, 'torso', [s * 4, 36, 13], [Math.min(s * 4, s * 11) - 5, Math.max(s * 4, s * 11) + 5, 22, 40, 9, 28], (wg) => {
      wg.sweep([[s * 4, 36, 13, 2.8, 2.8, 2.8], [s * 10, 26, 24, 3.2, 3.2, 3.2]], mistJade);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 10, 26, 24], [s * 10 - 6, s * 10 + 6, 14, 38, 16, 36], (wg) => {
      wg.sweep([[s * 10, 26, 24, 3.0, 3.4, 3.0], [s * 9, 34, 32, 2.2, 2.8, 2.2], [s * 8, 17, 33, 1.0, 1.2, 1.0]], mistVeil);
      for (let k = 0; k < 4; k += 1) {
        wg.line([[s * 9, 24 + k * 2, 26 + k], [s * 9, 20 + k * 2, 28 + k]], C.boneIvory, 0.9);
      }
    });
  }

  const mantisLegs = [
    ['1', true, 'torso', 5, 4, 19, 6],
    ['2', false, 'pelvis', 7, -4, 21, -5],
    ['3', true, 'pelvis', 7, -13, 20, -18],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of mantisLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      const y0 = par === 'torso' ? 21 : 18;
      wBone(`${pre}_upper`, par, [s * x0, y0, z0], [Math.min(s * x0, s * xk) - 5, Math.max(s * x0, s * xk) + 5, 14, 29, Math.min(z0, zk) - 5, Math.max(z0, zk) + 5], (wg) => {
        wg.sweep([[s * (x0 - 1), y0, z0, 2.3, 2.3, 2.3], [s * xk, 23, zk, 2.0, 2.0, 2.0]], deadBough);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 23, zk], [Math.min(s * xk, s * (xk + 4)) - 5, Math.max(s * xk, s * (xk + 4)) + 5, 0, 27, zk - 5, zk + 5], (wg) => {
        wg.sweep([[s * xk, 23, zk, 1.9, 1.9, 1.9], [s * (xk + 4), 1.5, zk, 1.1, 1.1, 1.1]], mistJade);
      });
    }
  }

  return complete();
}

// 18. c6_mhe_silversilk_spider (银丝洞蛛 — 26 nodes)
export function buildSilversilkSpider(id, ctx = {}) {
  const vs = 0.02;
  const caveSlate = paint('scale', 0x2a2e3d);
  const silverSilk = paint('plaster', 0xdde6f2);
  const indigoBand = paint('glaze', 0x4b5985);
  const spiderAbdomen = (x, y, z) =>
    y > 23 && Math.abs(Math.abs(x) - Math.abs(z + 13) * 0.7) < 2.2 ? silverSilk(x, y, z) : caveSlate(x, y, z);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx, null, {
    motionProfile: ctx.motionProfile ?? SILVERSILK_SPIDER_MOTION,
    availableActions: ctx.availableActions ?? SILVERSILK_SPIDER_ACTIONS,
  });

  wBone('pelvis', 'root', [0, 20, -13], [-18, 18, 8, 36, -30, 5], (wg) => {
    wg.ellipsoid(0, 21, -13, 13.5, 11.5, 15.5, spiderAbdomen);
  });

  wBone('tail_0', 'pelvis', [0, 18, -26], [-9, 9, 11, 26, -37, -22], (wg) => {
    // Glistening silversilk spinneret sac (`silversilk_spinneret_sac`)
    wg.ellipsoid(0, 18, -29, 5.5, 5.0, 5.5, silverSilk);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2, 18, -32, 1.8, 1.8, 1.8], [s * 3, 16, -35, 1.0, 1.0, 1.0]], C.frostIce);
    }
  });

  wBone('torso', 'pelvis', [0, 17, 1], [-15, 15, 9, 28, -4, 20], (wg) => {
    wg.ellipsoid(0, 17, 8, 10.5, 7.5, 10.5, caveSlate);
    wg.line([[0, 24, 2], [0, 24, 15]], silverSilk, 1.3);
  });

  wBone('head', 'torso', [0, 17, 17], [-9, 9, 11, 25, 13, 25], (wg) => {
    wg.ellipsoid(0, 17, 19, 6.5, 5.0, 4.5, indigoBand);
    // Closed pharyngeal oral back-wall & upper labrum palate
    wg.box(-3, 13, 16, 3, 17, 19, ORAL_THROAT);
    wg.box(-2, 14, 19, 2, 15, 22, ORAL_PALATE);
    // Cluster of 6 glowing cyan cavern eyes
    for (const [ex, ey] of [[-3, 19], [-1.2, 20], [1.2, 20], [3, 19], [-2.5, 17], [2.5, 17]]) {
      wg.set(Math.round(ex), ey, 23, C.thunderCyan);
    }
  });

  wBone('jaw', 'head', [0, 14, 19], [-8, 8, 6, 18, 15, 27], (wg) => {
    // Overlapping cheliceral hinge, throat seal, oral hypopharynx & dripping venom chelicerae
    wg.ellipsoid(0, 15, 19, 3.6, 2.0, 2.2, indigoBand);
    wg.box(-2, 13, 17, 2, 15, 20, ORAL_THROAT);
    wg.box(-2, 13, 20, 2, 14, 22, ORAL_TONGUE);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2.8, 14, 20, 2.2, 2.2, 2.2], [s * 2.2, 8, 23, 1.0, 1.0, 1.0]], C.venomViolet);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`arm_${side}_upper`, 'torso', [s * 7, 16, 16], [s * 7 - 7, s * 7 + 7, 11, 23, 12, 26], (wg) => {
      wg.sweep([[s * 6, 16, 16, 2.2, 2.2, 2.2], [s * 10, 18, 23, 2.0, 2.0, 2.0]], indigoBand);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 10, 18, 23], [s * 10 - 6, s * 10 + 6, 7, 22, 19, 31], (wg) => {
      wg.sweep([[s * 10, 18, 23, 1.9, 1.9, 1.9], [s * 8, 10, 28, 1.1, 1.1, 1.1]], silverSilk);
    });
  }

  const spiderLegs = [
    ['1', true, 'torso', 8, 13, 22, 20],
    ['2', false, 'torso', 9, 8, 25, 9],
    ['3', true, 'torso', 8, 3, 24, -1],
    ['4', false, 'pelvis', 9, -4, 22, -13],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of spiderLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      wBone(`${pre}_upper`, par, [s * x0, 17, z0], [Math.min(s * x0, s * xk) - 5, Math.max(s * x0, s * xk) + 5, 13, 37, Math.min(z0, zk) - 5, Math.max(z0, zk) + 5], (wg) => {
        wg.sweep([[s * (x0 - 2), 17, z0, 2.4, 2.4, 2.4], [s * xk, 32, zk, 2.1, 2.1, 2.1]], caveSlate);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 32, zk], [Math.min(s * xk, s * (xk + 6)) - 5, Math.max(s * xk, s * (xk + 6)) + 5, 0, 36, zk - 5, zk + 5], (wg) => {
        wg.sweep(
          [[s * xk, 32, zk, 2.0, 2.0, 2.0], [s * (xk + 6), 1.5, zk, 1.1, 1.1, 1.1]],
          (x, y, z) => (Math.floor(y / 6) % 2 === 0 ? indigoBand(x, y, z) : silverSilk(x, y, z))
        );
      });
    }
  }

  return complete();
}

/* ==========================================================================
 * AVIAN, BIPED, SERPENTINE-AQUATIC & SLIME-ELEMENTAL ECOLOGICAL MONSTERS
 * ========================================================================== */

// 19. c6_mhe_gale_crest_hawk (青羽岚鹰 — V3.2 4-Fold Feathered Pinion Wings, 24 nodes)
export function buildGaleCrestHawk(id, ctx = {}) {
  const vs = 0.021;
  const azurePlume = paint('feather', 0x247ca8);
  const stormTeal = paint('feather', 0x1b5275);
  const windSilver = paint('feather', 0xdcebf5);
  const raptorGold = paint('scale', 0xe3a832);
  const { wBone, complete } = createWorldRig(id, vs, 'avian', ctx, null, {
    motionProfile: GALE_CREST_HAWK_MOTION,
    availableActions: GALE_CREST_HAWK_ACTIONS,
  });

  wBone('pelvis', 'root', [0, 22, -6], [-13, 13, 11, 33, -19, 7], (wg) => {
    wg.ellipsoid(0, 22, -6, 9.0, 8.5, 10.5, (x, y, z) => (y < 19 ? windSilver(x, y, z) : azurePlume(x, y, z)));
  });

  wBone('torso', 'pelvis', [0, 25, 2], [-15, 15, 14, 39, -3, 19], (wg) => {
    wg.ellipsoid(0, 27, 6, 11.0, 10.0, 11.5, (x, y, z) => (z > 10 || y < 23 ? windSilver(x, y, z) : azurePlume(x, y, z)));
    wg.ellipsoid(0, 32, 4, 9.5, 6.0, 9.5, stormTeal);
  });

  wBone('neck_0', 'torso', [0, 34, 12], [-9, 9, 29, 44, 8, 20], (wg) => {
    wg.sweep([[0, 33, 11, 6.5, 6.5, 5.5], [0, 41, 16, 5.2, 5.2, 4.5]], windSilver);
  });

  wBone('head', 'neck_0', [0, 41, 16], [-10, 10, 35, 58, 2, 32], (wg) => {
    wg.ellipsoid(0, 42, 18, 5.8, 5.2, 6.2, azurePlume);
    // Hooked golden raptor beak
    wg.sweep([[0, 41, 22, 3.2, 3.2, 3.2], [0, 39, 28, 1.8, 2.2, 2.2], [0, 36, 29, 1.0, 1.2, 1.0]], raptorGold);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5, 43, 20, 1.6, 1.8, 1.8, 0xffe047);
    }
    // Swept azure aero-crest (`azure_aero_crest`)
    wg.sweep([[0, 46, 17, 2.5, 2.5, 3.0], [0, 53, 8, 1.8, 2.2, 2.5], [0, 56, 4, 1.0, 1.0, 1.2]], C.thunderCyan);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2, 45, 16, 1.8, 1.8, 2.0], [s * 4, 51, 9, 1.0, 1.0, 1.2]], azurePlume);
    }
  });

  wBone('jaw', 'head', [0, 38, 19], [-6, 6, 33, 42, 15, 28], (wg) => {
    wg.sweep([[0, 38, 19, 2.4, 1.8, 2.5], [0, 37, 25, 1.2, 1.2, 1.5]], raptorGold);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 43, 17], [s * 5 - 8, s * 5 + 8, 39, 51, 8, 21], (wg) => {
      wg.sweep([[s * 4, 43, 17, 1.8, 1.8, 1.8], [s * 10, 48, 10, 1.0, 1.0, 1.0]], windSilver);
    });

    // 4-fold feathered wind-pinion wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
    const p0 = [s * 9, 31, 6];
    const t0 = [s * 9, 25, -7];
    const p1 = [s * 22, 37, 6];
    const t1 = [s * 21, 29, -9];
    const p2 = [s * 36, 43, 4];
    const t2 = [s * 35, 33, -13];
    const p3 = [s * 50, 46, 0];
    const t3 = [s * 48, 36, -16];
    const p4 = [s * 64, 48, -9];

    wBone(
      `wing_${side}_shoulder`,
      'torso',
      p0,
      [Math.min(p0[0], p1[0]) - 5, Math.max(p0[0], p1[0]) + 5, 21, 43, -13, 12],
      (wg) => {
        wg.sweep([[p0[0] - s * 2, p0[1], p0[2], 3.4, 3.0, 3.4], [...p1, 2.8, 2.5, 2.8]], stormTeal);
        wg.vane(p0, p1, t1, azurePlume, windSilver, 1.05);
        wg.vane(p0, t1, t0, stormTeal, windSilver, 1.05);
      }
    );

    wBone(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      p1,
      [Math.min(p1[0], p2[0]) - 5, Math.max(p1[0], p2[0]) + 5, 25, 48, -17, 11],
      (wg) => {
        wg.sweep([[...p1, 2.7, 2.4, 2.7], [...p2, 2.3, 2.1, 2.3]], stormTeal);
        wg.vane(p1, p2, t2, azurePlume, windSilver, 1.0);
        wg.vane(p1, t2, t1, stormTeal, azurePlume, 1.0);
      }
    );

    wBone(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      p2,
      [Math.min(p2[0], p3[0]) - 5, Math.max(p2[0], p3[0]) + 5, 28, 51, -20, 9],
      (wg) => {
        wg.sweep([[...p2, 2.2, 2.0, 2.2], [...p3, 1.8, 1.7, 1.8]], windSilver);
        wg.vane(p2, p3, t3, azurePlume, C.thunderCyan, 1.0);
        wg.vane(p2, t3, t2, stormTeal, windSilver, 1.0);
      }
    );

    wBone(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      p3,
      [Math.min(p3[0], p4[0]) - 5, Math.max(p3[0], p4[0]) + 5, 31, 53, -22, 5],
      (wg) => {
        wg.sweep([[...p3, 1.7, 1.6, 1.7], [...p4, 1.1, 1.1, 1.1]], windSilver);
        wg.vane(p3, p4, [s * 57, 41, -18], azurePlume, C.thunderCyan, 0.95);
        wg.vane(p3, [s * 57, 41, -18], t3, stormTeal, C.thunderCyan, 0.95);
      }
    );

    // Feathered raptor thighs & golden taloned feet
    wBone(`leg_${side}_upper`, 'pelvis', [s * 6, 17, -4], [s * 6 - 6, s * 6 + 6, 7, 22, -10, 4], (wg) => {
      wg.sweep([[s * 5, 18, -4, 3.8, 3.8, 3.8], [s * 7, 10, -2, 2.6, 2.6, 2.6]], windSilver);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 7, 10, -2], [s * 7 - 5, s * 7 + 5, 1, 14, -7, 5], (wg) => {
      wg.sweep([[s * 7, 10, -2, 2.2, 2.2, 2.2], [s * 7, 3, 0, 1.8, 1.8, 1.8]], raptorGold);
    });
    wBone(`foot_${side}`, `leg_${side}_lower`, [s * 7, 3, 0], [s * 7 - 7, s * 7 + 7, 0, 7, -7, 10], (wg) => {
      wg.ellipsoid(s * 7, 2.2, 1, 2.8, 1.8, 3.2, raptorGold);
      for (const c of [-3, 0, 3]) {
        wg.line([[s * 7 + c * 0.6, 2, 3], [s * 7 + c, 1, 8]], C.clawDark, 1.0);
      }
      wg.line([[s * 7, 2, -2], [s * 7, 1, -5]], C.clawDark, 1.0);
    });
  }

  // Broad flared rudder tail fan (`rudder_tail_fan`)
  wBone('tail_0', 'pelvis', [0, 22, -15], [-13, 13, 15, 28, -28, -11], (wg) => {
    wg.vane([0, 23, -14], [-10, 22, -25], [10, 22, -25], azurePlume, stormTeal, 1.05);
  });
  wBone('tail_1', 'tail_0', [0, 22, -24], [-19, 19, 14, 28, -40, -20], (wg) => {
    wg.vane([-9, 22, -23], [-16, 20, -37], [0, 20, -38], azurePlume, C.thunderCyan, 1.0);
    wg.vane([9, 22, -23], [16, 20, -37], [0, 20, -38], azurePlume, C.thunderCyan, 1.0);
    wg.vane([-9, 22, -23], [9, 22, -23], [0, 20, -38], stormTeal, windSilver, 1.0);
  });

  return complete();
}

// 20. c6_mhe_whitefur_snow_ape (白毛雪猿 — biped, 21 nodes, `roar`)
export function buildWhitefurSnowApe(id, ctx = {}) {
  const vs = 0.023;
  const glacierSkin = paint('scale', 0x3b4d63);
  const silverShag = paint('fur', 0xc9d7e6);
  const { wBone, complete } = createWorldRig(id, vs, 'biped', ctx, null, {
    motionProfile: ctx.motionProfile ?? WHITEFUR_SNOW_APE_MOTION,
    availableActions: ctx.availableActions ?? WHITEFUR_SNOW_APE_ACTIONS,
  });

  wBone('pelvis', 'root', [0, 25, -3], [-16, 16, 15, 36, -15, 9], (wg) => {
    wg.ellipsoid(0, 25, -3, 12.5, 8.5, 9.5, C.snowWhite);
  });

  wBone('tail_0', 'pelvis', [0, 24, -11], [-7, 7, 18, 30, -20, -7], (wg) => {
    wg.sweep([[0, 24, -10, 3.8, 3.8, 3.5], [0, 22, -17, 2.2, 2.2, 2.2]], silverShag);
  });

  wBone('torso', 'pelvis', [0, 32, -1], [-23, 23, 24, 65, -13, 18], (wg) => {
    // Barrel-chested white-furred torso with slate-blue pectoral plates & icicle shoulder-mane (`icicle_shoulder_mane`)
    wg.sweep([[0, 31, -1, 13.0, 9.5, 9.5], [0, 43, 3, 17.5, 13.5, 12.0]], C.snowWhite);
    wg.ellipsoid(0, 39, 12, 10.5, 9.0, 4.5, glacierSkin);
    for (const s of [-1, 1]) {
      for (const [dx, dz, topY] of [
        [8, 1, 61],
        [14, 3, 63],
        [11, -4, 58],
      ]) {
        wg.sweep([[s * dx, 50, dz, 3.2, 3.2, 3.2], [s * (dx + 3), topY, dz - 3, 1.1, 1.1, 1.1]], C.frostIce);
      }
    }
  });

  wBone('neck_0', 'torso', [0, 51, 5], [-12, 12, 46, 58, -3, 14], (wg) => {
    wg.ellipsoid(0, 52, 6, 9.5, 5.5, 7.5, silverShag);
  });

  wBone('head', 'neck_0', [0, 54, 8], [-13, 13, 47, 65, 0, 22], (wg) => {
    wg.ellipsoid(0, 55, 10, 8.5, 7.5, 8.0, C.snowWhite);
    wg.ellipsoid(0, 54, 15, 6.5, 5.0, 4.5, glacierSkin);
    // Closed pharyngeal back-wall, upper primate palate & upper canines
    wg.box(-4, 49, 10, 4, 53, 13, ORAL_THROAT);
    wg.box(-3, 51, 13, 3, 52, 17, ORAL_PALATE);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 50, 16, s * 3, 52, 17, C.boneIvory);
      wg.ellipsoid(s * 3.5, 57, 17, 1.6, 1.6, 1.6, C.thunderCyan);
      wg.sweep([[s * 7, 53, 11, 3.2, 3.2, 3.0], [s * 11, 49, 13, 1.5, 1.5, 1.5]], C.snowWhite); // snowy cheek beard
    }
  });

  wBone('jaw', 'head', [0, 49, 11], [-9, 9, 41, 54, 6, 22], (wg) => {
    // Overlapping mandibular hinge, throat seal, fleshy primate tongue, lower fangs & frost chin icicle
    wg.ellipsoid(0, 48.5, 14, 5.5, 3.2, 5.0, glacierSkin);
    wg.box(-3, 48, 10, 3, 50, 13, ORAL_THROAT);
    wg.box(-2, 50, 12, 2, 51, 16, ORAL_TONGUE);
    for (const s of [-1, 1]) {
      wg.line([[s * 3, 50, 17], [s * 3, 53, 17]], C.boneIvory, 1.1);
    }
    wg.sweep([[0, 46, 16, 2.8, 2.2, 2.2], [0, 42, 17, 1.1, 1.1, 1.1]], C.frostIce); // frost chin icicle
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 58, 9], [s * 7 - 8, s * 7 + 8, 53, 66, 3, 16], (wg) => {
      wg.sweep([[s * 7, 58, 9, 2.4, 2.4, 2.4], [s * 12, 64, 6, 1.1, 1.1, 1.1]], C.frostDeep);
    });

    // Colossal brawler arms & cyan-ice-armored knuckles (`frost_armored_knuckles`)
    wBone(`arm_${side}_upper`, 'torso', [s * 16, 45, 4], [Math.min(s * 16, s * 23) - 8, Math.max(s * 16, s * 23) + 8, 26, 52, -4, 15], (wg) => {
      wg.sweep([[s * 14, 45, 4, 6.8, 6.8, 6.8], [s * 22, 31, 7, 5.8, 5.8, 5.8]], C.snowWhite);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 22, 31, 7], [s * 22 - 9, s * 22 + 9, 11, 36, 1, 20], (wg) => {
      wg.sweep([[s * 22, 31, 7, 5.8, 5.8, 5.8], [s * 23, 15, 13, 6.4, 6.4, 6.4]], silverShag);
    });
    wBone(`hand_${side}`, `arm_${side}_lower`, [s * 23, 15, 13], [s * 23 - 10, s * 23 + 10, 2, 22, 5, 25], (wg) => {
      wg.ellipsoid(s * 23, 10, 15, 7.2, 6.5, 7.2, C.frostDeep);
      for (const kz of [11, 15, 19]) {
        wg.sweep([[s * 25, 11, kz, 2.4, 2.4, 2.4], [s * 30, 9, kz + 2, 1.1, 1.1, 1.1]], C.frostIce);
      }
    });

    // Sturdy hindlegs & planted snow-feet
    wBone(`leg_${side}_upper`, 'pelvis', [s * 9, 22, -3], [s * 9 - 8, s * 9 + 8, 9, 27, -10, 6], (wg) => {
      wg.sweep([[s * 8, 22, -3, 5.8, 5.8, 5.8], [s * 10, 12, -1, 4.8, 4.8, 4.8]], C.snowWhite);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 10, 12, -1], [s * 10 - 7, s * 10 + 7, 1, 16, -8, 6], (wg) => {
      wg.sweep([[s * 10, 12, -1, 4.6, 4.6, 4.6], [s * 10, 4, -2, 4.2, 4.2, 4.2]], silverShag);
    });
    wBone(`foot_${side}`, `leg_${side}_lower`, [s * 10, 4, -2], [s * 10 - 7, s * 10 + 7, 0, 8, -8, 9], (wg) => {
      wg.ellipsoid(s * 10, 2.5, 1, 5.2, 2.6, 6.5, glacierSkin);
      for (const c of [-2.5, 0, 2.5]) {
        wg.line([[s * 10 + c, 2, 6], [s * 10 + c, 1, 8]], C.clawDark, 1.0);
      }
    });
  }

  return complete();
}

const GOLDHORN_SANDWYRM_SECTIONS = axialProfile([
  [-64, 23, 2.2, 2.2],
  [-48, 17, 4.4, 4.2],
  [-32, 12, 6.8, 6.4],
  [-14, 10, 9.4, 8.8],
  [6, 16, 11.0, 10.2],
  [22, 25, 9.6, 8.8],
  [34, 31, 8.2, 7.2],
  [43, 32, 5.4, 4.6],
  [48, 32, 2.8, 2.4],
]);

function goldhornSandwyrmShade(x, y, z, v, u) {
  if (v < -0.46) {
    const b = Math.floor((z + 90) / 4) % 3;
    return b === 0 ? 0xf2e1bc : b === 1 ? 0xebd7ad : 0xd6bd89;
  }
  if (v > 0.72) {
    const t = (Math.floor((z + 90) / 4) + Math.floor(Math.abs(x) / 3)) % 3;
    return t === 0 ? 0x5c3914 : t === 1 ? 0x7a4e1d : 0xefc354;
  }
  const band = Math.floor((y + z * 0.45) / 4) % 5;
  if (band === 0) return 0xefc354;
  if (band === 1) return 0xdfb040;
  if (band === 2) return 0xc9933b;
  if (band === 3) return 0xa87428;
  return Math.abs(u) > 0.68 ? 0x8a5a1f : 0xba8431;
}

// 21. c6_mhe_goldhorn_sandwyrm (金角沙蛟 — V3.2 Continuous Unimodal Hermite Loft, 0 Pinches!)
export function buildGoldhornSandwyrm(id, ctx = {}) {
  const r = rig(id, 0.023, 'serpentine_aquatic', ctx, {
    motionProfile: GOLDHORN_SANDWYRM_MOTION,
    availableActions: GOLDHORN_SANDWYRM_ACTIONS,
  });
  const part = sculptor(r);
  const chain = [
    ['pelvis', 'root', -20, 2, -10],
    ['torso', 'pelvis', -1, 21, 1],
    ['neck_0', 'torso', 18, 31, 20],
    ['tail_0', 'pelvis', -33, -17, -19],
    ['tail_1', 'tail_0', -45, -30, -32],
    ['tail_2', 'tail_1', -55, -42, -44],
    ['tail_3', 'tail_2', -64, -52, -54],
  ];

  for (const [name, parent, from, to, pivot] of chain) {
    part(
      name,
      parent,
      [0, Math.round(GOLDHORN_SANDWYRM_SECTIONS(pivot)[0]), pivot],
      [-14, 0, from - 2],
      [14, 42, to + 2],
      ({ loft }) => {
        loft(GOLDHORN_SANDWYRM_SECTIONS, from, to, goldhornSandwyrmShade);
      }
    );
  }

  part('head', 'neck_0', [0, 30, 30], [-11, 24, 27], [11, 41, 50], ({ loft, point }) => {
    loft(GOLDHORN_SANDWYRM_SECTIONS, 28, 48, (x, y, z, v, u) =>
      y < 29 ? null : z > 35 && v > 0.35 ? 0x6e4419 : goldhornSandwyrmShade(x, y, z, v, u)
    );
    // Flush cyan desert eyes embedded along lateral skull contour
    for (const s of [-1, 1]) {
      for (let dz = 34; dz <= 36; dz += 1) {
        point(s * 6, 33, dz, 0x52dcff);
        point(s * 6, 32, dz, 0xffe45e);
      }
    }
  });

  part('jaw', 'head', [0, 28, 31], [-10, 20, 27], [10, 32, 48], ({ loft, rod }) => {
    loft(GOLDHORN_SANDWYRM_SECTIONS, 28, 48, (_x, y, z, v) =>
      y >= 29 ? null : v < -0.5 ? (z % 4 === 0 ? 0xf2e1bc : 0xd6bd89) : 0x6e4419
    );
    for (const s of [-1, 1]) {
      for (const fz of [32, 37]) {
        const fx = s * 4;
        rod(
          [
            [fx, 27, fz, 1.3],
            [fx, 30, fz, 1.0],
          ],
          0xebe2cf
        );
      }
    }
  });

  // Connected golden brow-crown & twin forward-spiraled drill-horns (`spiraled_gold_horns`)
  part('crest_horns', 'head', [0, 36, 36], [-9, 33, 33], [9, 47, 58], ({ rod }) => {
    rod(
      [
        [-5, 36, 36, 2.2],
        [0, 37, 37, 2.2],
        [5, 36, 36, 2.2],
      ],
      0x6e4419
    );
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 4.5, 36, 36, 2.8],
          [s * 6.0, 41, 45, 2.0],
          [s * 2.5, 45, 55, 1.0],
        ],
        0xefc354
      );
      rod(
        [
          [s * 5.2, 39, 41, 1.5],
          [s * 4.2, 43, 50, 1.1],
        ],
        0xebe2cf
      );
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // Sweeping bronze sand-plow cheek fins (`sand_plow_cheek_fins`)
    part(
      `ear_${side}`,
      'head',
      [s * 7, 31, 33],
      [s < 0 ? -22 : 5, 24, 20],
      [s < 0 ? -5 : 22, 36, 36],
      ({ point, rod }) => {
        stampLoftVane(point, [s * 6, 33, 34], [s * 20, 28, 22], [s * 6, 29, 25], 0xdfb040, 0x5c3914, 0xefc354);
        rod([[s * 6, 32, 34, 1.8], [s * 20, 28, 22, 1.1]], 0x7a4e1d);
      }
    );

    // Lateral bronze dune-gliding hydrofoil fins
    part(
      `fin_${side}`,
      'torso',
      [s * 10, 16, 11],
      [s < 0 ? -24 : 7, 9, -2],
      [s < 0 ? -7 : 24, 22, 17],
      ({ point, rod }) => {
        stampLoftVane(point, [s * 8, 18, 15], [s * 22, 12, 2], [s * 8, 14, 1], 0x8a5a1f, 0xefc354, 0xc9933b);
        rod([[s * 8, 18, 15, 1.8], [s * 22, 12, 2, 1.1]], 0xdfb040);
      }
    );
  }

  // Tall golden dorsal sand-cutting sail fin & armored dorsal chitin plates
  part('fin_dorsal', 'torso', [0, 25, 8], [-4, 20, -4], [4, 41, 20], ({ point, rod }) => {
    stampLoftVane(point, [0, 27, 17], [0, 39, 6], [0, 21, -2], 0xdfb040, 0x5c3914, 0xefc354);
    rod(
      [
        [0, 22, -2, 2.0],
        [0, 26, 8, 2.2],
        [0, 28, 17, 1.8],
      ],
      0x7a4e1d
    );
    rod([[0, 28, 17, 1.8], [0, 39, 6, 1.1]], 0xebe2cf);
  });

  // Three-vaned golden sand-rudder tail fan
  part('fin_caudal', 'tail_3', [0, 23, -60], [-17, 19, -74], [17, 36, -55], ({ point, rod }) => {
    rod([[0, 22, -56, 2.0], [0, 24, -69, 1.6]], 0x7a4e1d);
    stampLoftVane(point, [0, 22, -57], [-15, 26, -72], [0, 24, -69], 0xdfb040, 0x5c3914, 0xefc354);
    stampLoftVane(point, [0, 22, -57], [15, 26, -72], [0, 24, -69], 0xdfb040, 0x5c3914, 0xefc354);
    stampLoftVane(point, [0, 22, -57], [0, 34, -71], [0, 24, -69], 0xc9933b, 0xebe2cf, 0xefc354);
  });

  return r.complete();
}

const ABYSS_SHARK_SECTIONS = axialProfile([
  [-64, 22, 2.2, 2.4],
  [-48, 21, 4.2, 4.4],
  [-30, 20, 7.2, 7.6],
  [-10, 20, 11.2, 11.6],
  [10, 21, 13.6, 13.8],
  [26, 21, 11.8, 11.2],
  [40, 21, 8.4, 7.4],
  [50, 21, 5.2, 4.4],
  [56, 21, 2.6, 2.4],
]);

function abyssSharkShade(x, y, z, v, u) {
  // Bioluminescent lateral photophore organ line & glowing gill slits
  if (Math.abs(v - 0.05) < 0.12 && Math.abs(u) > 0.8 && Math.floor((z + 80) / 3) % 2 === 0) {
    return z % 6 === 0 ? 0x8ef0ff : 0x52dcff;
  }
  if (z >= 19 && z <= 25 && Math.abs(v) < 0.34 && Math.abs(u) > 0.78 && z % 2 === 0) {
    return 0x38b2e6;
  }
  if (v < -0.42) {
    const b = Math.floor((z + 80) / 5) % 3;
    return b === 0 ? 0xb5c9db : b === 1 ? 0x9bb2c7 : 0x768fa6;
  }
  if (v > 0.68) {
    const t = (Math.floor((z + 80) / 5) + Math.floor(Math.abs(x) / 4)) % 3;
    return t === 0 ? 0x101829 : t === 1 ? 0x192640 : 0x263a61;
  }
  const band = Math.floor((y + z * 0.4) / 4) % 4;
  if (band === 0) return 0x334b80;
  if (band === 1) return 0x2c3f6e;
  if (band === 2) return 0x223359;
  return 0x1a2742;
}

// 22. c6_mhe_abyss_lantern_shark (深海灯鲛 — V3.2 Continuous Fusiform Hermite Loft, 0 Pinches!)
export function buildAbyssLanternShark(id, ctx = {}) {
  const r = rig(id, 0.023, 'serpentine_aquatic', ctx, {
    motionProfile: ABYSS_LANTERN_SHARK_MOTION,
    availableActions: ABYSS_LANTERN_SHARK_ACTIONS,
  });
  const part = sculptor(r);
  const chain = [
    ['spine_0', 'root', -4, 27, 10],
    ['spine_1', 'spine_0', -24, -1, -3],
    ['tail_0', 'spine_1', -45, -21, -23],
    ['tail_1', 'tail_0', -64, -42, -44],
  ];

  for (const [name, parent, from, to, pivot] of chain) {
    part(
      name,
      parent,
      [0, Math.round(ABYSS_SHARK_SECTIONS(pivot)[0]), pivot],
      [-16, 4, from - 2],
      [16, 38, to + 2],
      ({ loft }) => {
        loft(ABYSS_SHARK_SECTIONS, from, to, abyssSharkShade);
      }
    );
  }

  part('head', 'spine_0', [0, 21, 26], [-14, 17, 23], [14, 34, 57], ({ loft, point }) => {
    loft(ABYSS_SHARK_SECTIONS, 24, 56, (x, y, z, v, u) =>
      y < 19 ? null : abyssSharkShade(x, y, z, v, u)
    );
    // Glowing cyan abyssal predator eyes flush on upper snout flanks
    for (const s of [-1, 1]) {
      for (let dz = 36; dz <= 38; dz += 1) {
        point(s * 7, 23, dz, 0x52dcff);
        point(s * 7, 22, dz, 0xffd95c);
      }
    }
  });

  part('jaw', 'head', [0, 18, 27], [-13, 8, 23], [13, 22, 57], ({ loft, rod }) => {
    loft(ABYSS_SHARK_SECTIONS, 24, 56, (_x, y, z, v) =>
      y >= 19 ? null : v < -0.45 ? (z % 4 === 0 ? 0xb5c9db : 0x9bb2c7) : 0x192640
    );
    for (const s of [-1, 1]) {
      for (const tz of [30, 35, 40, 45]) {
        const tx = s * (tz > 42 ? 3 : tz > 36 ? 4 : 5);
        rod(
          [
            [tx, 17, tz, 1.3],
            [tx, 20, tz, 1.0],
          ],
          0xebe2cf
        );
      }
    }
  });

  // Overarching dermal illicium angler-stalk + radiant esca lantern (`bioluminescent_esca_lure`)
  part('crest_lure', 'head', [0, 28, 35], [-6, 25, 32], [6, 46, 62], ({ rod }) => {
    rod(
      [
        [0, 27, 35, 2.2],
        [0, 41, 43, 1.6],
        [0, 43, 52, 1.4],
        [0, 36, 57, 1.4],
      ],
      0x2c3f6e
    );
    rod(
      [
        [0, 37, 57, 3.6],
        [0, 34, 58, 3.4],
      ],
      0x52dcff
    );
    rod(
      [
        [0, 35, 59, 2.2],
        [0, 34, 60, 1.8],
      ],
      0xffd95c
    );
  });

  // Towering serrated abyssal dorsal fin (`serrated_dorsal_fin`)
  part('fin_dorsal', 'spine_0', [0, 33, 10], [-4, 30, -8], [4, 51, 18], ({ point, rod }) => {
    stampLoftVane(point, [0, 32, 15], [0, 49, -2], [0, 31, -4], 0x1a2742, 0x52dcff, 0x334b80);
    rod([[0, 32, 15, 2.0], [0, 49, -2, 1.1]], 0x101829);
    for (const ny of [37, 42, 46]) {
      rod([[0, ny, -2, 1.5], [0, ny + 2, -6, 0.9]], 0x8ef0ff);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // Sweeping scythe-shaped pectoral hydro-fins
    part(
      `fin_${side}`,
      'spine_0',
      [s * 12, 15, 13],
      [s < 0 ? -32 : 9, 2, -5],
      [s < 0 ? -9 : 32, 19, 18],
      ({ point, rod }) => {
        stampLoftVane(point, [s * 10, 16, 15], [s * 30, 4, -2], [s * 10, 13, 1], 0x192640, 0x52dcff, 0x334b80);
        rod([[s * 10, 16, 15, 2.0], [s * 30, 4, -2, 1.1]], 0x2c3f6e);
      }
    );

    // Paired ventral pelvic stabilizer fins
    part(
      `fin_pelvic_${side}`,
      'spine_1',
      [s * 8, 13, -12],
      [s < 0 ? -17 : 5, 4, -22],
      [s < 0 ? -5 : 17, 16, -7],
      ({ point, rod }) => {
        stampLoftVane(point, [s * 6, 14, -9], [s * 15, 6, -19], [s * 6, 12, -18], 0x223359, 0x52dcff, 0x38b2e6);
        rod([[s * 6, 14, -9, 1.5], [s * 15, 6, -19, 1.0]], 0x2c3f6e);
      }
    );
  }

  // Asymmetric heterocercal crescent shark caudal fin
  part('fin_caudal', 'tail_1', [0, 22, -61], [-4, 4, -81], [4, 47, -56], ({ point, rod }) => {
    stampLoftVane(point, [0, 22, -58], [0, 45, -79], [0, 22, -67], 0x1a2742, 0x52dcff, 0x334b80);
    stampLoftVane(point, [0, 21, -58], [0, 6, -74], [0, 22, -67], 0x223359, 0x8ef0ff, 0x38b2e6);
    rod([[0, 22, -58, 2.0], [0, 45, -79, 1.1]], 0x101829);
    rod([[0, 21, -58, 1.8], [0, 6, -74, 1.0]], 0x2c3f6e);
  });

  return r.complete();
}

// 23. c6_mhe_sandstone_boa (砂岩土蟒 — serpentine_aquatic, 13 nodes, `swim`)
export function buildSandstoneBoa(id, ctx = {}) {
  const vs = 0.02;
  const sandstoneScale = paint('scale', 0xc49452);
  const canyonDiamond = paint('ashlar', 0x5c3e24);
  const rattleBone = paint('plaster', 0xded0ae);
  const boaPattern = (x, y, z) =>
    (Math.abs(Math.floor(x / 4)) + Math.abs(Math.floor((y + z) / 5))) % 3 === 0 ? canyonDiamond(x, y, z) : sandstoneScale(x, y, z);
  const { wBone, complete } = createWorldRig(id, vs, 'serpentine_aquatic', ctx, null, {
    motionProfile: ctx.motionProfile ?? SANDSTONE_BOA_MOTION,
    availableActions: ctx.availableActions ?? SANDSTONE_BOA_ACTIONS,
  });

  // Heavy grounded S-coil loop (`pelvis`) anchoring the raised canyon-viper strike column
  wBone('pelvis', 'root', [0, 7, -4], [-20, 20, 0, 16, -22, 14], (wg) => {
    wg.sweep(
      [
        [5, 6, -16, 6.2, 5.2, 5.2],
        [13, 6, -6, 6.8, 5.5, 5.5],
        [4, 6, 5, 7.2, 5.8, 5.8],
        [-11, 7, 2, 7.2, 5.8, 5.8],
        [-4, 10, 9, 7.0, 6.0, 5.8],
      ],
      boaPattern
    );
  });

  wBone('torso', 'pelvis', [-3, 10, 9], [-13, 13, 6, 35, 3, 20], (wg) => {
    wg.sweep(
      [
        [-3, 10, 9, 6.8, 6.0, 5.8],
        [0, 21, 13, 6.2, 5.8, 5.5],
        [0, 31, 15, 5.8, 5.5, 5.2],
      ],
      (x, y, z) => (z > 16 ? rattleBone(x, y, z) : boaPattern(x, y, z))
    );
  });

  wBone('neck_0', 'torso', [0, 31, 15], [-10, 10, 27, 45, 9, 22], (wg) => {
    wg.sweep([[0, 31, 15, 5.6, 5.4, 5.0], [0, 41, 17, 5.2, 5.0, 4.8]], boaPattern);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'neck_0', [s * 5, 36, 16], [Math.min(s * 5, s * 19) - 4, Math.max(s * 5, s * 19) + 4, 24, 46, 9, 21], (wg) => {
      // Wide plated sandstone cobra-hood plates (`sandstone_hood_plates`)
      wg.vane([s * 4, 43, 17], [s * 18, 36, 13], [s * 4, 27, 15], sandstoneScale, canyonDiamond, 1.15);
    });
  }

  wBone('head', 'neck_0', [0, 41, 17], [-11, 11, 36, 48, 13, 32], (wg) => {
    wg.ellipsoid(0, 42, 21, 6.8, 4.5, 6.5, canyonDiamond);
    wg.sweep([[0, 42, 23, 5.5, 3.8, 4.0], [0, 41, 29, 3.8, 2.8, 3.0]], sandstoneScale);
    // Closed pharyngeal back-wall, upper viper palate & upper fang sockets
    wg.box(-3, 38, 17, 3, 41, 20, ORAL_THROAT);
    wg.box(-2, 39, 20, 2, 40, 27, ORAL_PALATE);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 43, 23, 1.6, 1.6, 1.8, C.magmaGold);
      wg.box(s * 3, 38, 26, s * 3, 40, 27, C.boneIvory);
    }
  });

  wBone('jaw', 'head', [0, 38, 19], [-8, 8, 31, 42, 15, 31], (wg) => {
    // Overlapping mandibular hinge, throat seal, muscular viper tongue & twin fangs
    wg.sweep([[0, 38, 19, 4.8, 2.4, 3.5], [0, 37, 27, 3.2, 1.8, 2.8]], rattleBone);
    wg.box(-3, 37, 17, 3, 39, 20, ORAL_THROAT);
    wg.sweep([[0, 38.5, 20, 1.4, 0.8, 2.0], [0, 38.5, 26, 0.9, 0.7, 1.8]], ORAL_TONGUE);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2.8, 40, 26, 1.3, 1.3, 1.3], [s * 2.8, 35, 27, 0.8, 0.8, 0.8]], C.boneIvory);
    }
  });

  // Raised canyon rattle-tail chain (`rattle_tail_ridge`)
  const boaTail = [
    ['tail_0', 'pelvis', [5, 6, -16], [-4, 8, -26], 5.6, 4.6],
    ['tail_1', 'tail_0', [-4, 8, -26], [0, 15, -33], 4.6, 3.8],
    ['tail_2', 'tail_1', [0, 15, -33], [0, 25, -36], 3.8, 3.2],
    ['tail_3', 'tail_2', [0, 25, -36], [0, 37, -36], 3.5, 2.4],
  ];
  for (const [tName, tPar, p0, p1, r0, r1] of boaTail) {
    wBone(tName, tPar, p0, [-12, 12, Math.min(p0[1], p1[1]) - 6, Math.max(p0[1], p1[1]) + 6, Math.min(p0[2], p1[2]) - 6, Math.max(p0[2], p1[2]) + 6], (wg) => {
      if (tName === 'tail_3') {
        for (let k = 0; k < 5; k += 1) {
          wg.ellipsoid(0, 26 + k * 2.6, -36, 3.6 - k * 0.35, 1.7, 3.6 - k * 0.35, k % 2 === 0 ? rattleBone : canyonDiamond);
        }
      } else {
        wg.sweep([[p0[0], p0[1], p0[2], r0, r0 * 0.9, r0], [p1[0], p1[1], p1[2], r1, r1 * 0.9, r1]], boaPattern);
      }
    });
  }

  return complete();
}

// 24. c6_mhe_gloomglow_medusa (幽荧浮母 — V3.2 `D` Motion & Ecology Repertoire)
export function buildGloomglowMedusa(id, ctx = {}) {
  const vs = 0.015;
  const bellViolet = paint('glaze', 0x5c2d91);
  const bellIndigo = paint('glaze', 0x2c2359);
  const oralMagenta = paint('glaze', 0xb844a8);
  const { wBone, complete } = createWorldRig(id, vs, 'slime_elemental', ctx, null, {
    motionProfile: GLOOMGLOW_MEDUSA_MOTION,
    availableActions: GLOOMGLOW_MEDUSA_ACTIONS,
  });

  wBone('body', 'root', [0, 36, 0], [-24, 24, 23, 53, -24, 24], (wg) => {
    // Vaulted bioluminescent cavern umbrella bell ribbed with 8 glowing cyan-gold meridians
    wg.ellipsoid(0, 36, 0, 20.0, 13.0, 20.0, (x, y, z) => {
      if (y < 28) return oralMagenta(x, y, z);
      const ang = Math.atan2(z, x);
      const rib = Math.abs(Math.sin(ang * 4)) > 0.92;
      if (rib && y > 29) return C.thunderCyan(x, y, z);
      return y > 41 ? bellViolet(x, y, z) : bellIndigo(x, y, z);
    });
    wg.ellipsoid(0, 48, 0, 8.0, 3.0, 8.0, C.thunderCyan);
  });

  wBone('head', 'body', [0, 33, 0], [-11, 11, 22, 41, -11, 11], (wg) => {
    // Radiant suspended central mana nucleus (`central_mana_nucleus`)
    wg.ellipsoid(0, 31, 0, 7.5, 6.5, 7.5, C.thunderCyan);
    wg.ellipsoid(0, 31, 0, 4.5, 8.0, 4.5, C.magmaGold);
  });

  // Central ruffled paralytic oral arms (`paralytic_oral_arms`)
  wBone('tail_0', 'head', [0, 25, 0], [-11, 11, 10, 29, -11, 11], (wg) => {
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      wg.sweep([[ox * 0.6, 26, oz * 0.6, 2.8, 2.8, 2.8], [ox * 1.3, 13, oz * 1.3, 2.4, 2.4, 2.4]], oralMagenta);
    }
  });

  wBone('tail_1', 'tail_0', [0, 13, 0], [-12, 12, 0, 17, -12, 12], (wg) => {
    wg.ellipsoid(0, 13, 0, 6.5, 2.2, 6.5, oralMagenta);
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      wg.sweep([[ox * 1.2, 13, oz * 1.2, 2.3, 2.3, 2.3], [ox * 0.8, 1.5, oz * 0.8, 1.2, 1.2, 1.2]], C.venomViolet);
    }
  });

  // 4 articulated marginal stinging tentacle pairs (`arm_{FL,FR,BL,BR}_{upper,lower}`)
  const quads = [
    ['FL', -1, 1],
    ['FR', 1, 1],
    ['BL', -1, -1],
    ['BR', 1, -1],
  ];
  for (const [tag, sx, sz] of quads) {
    const p0 = [sx * 12, 28, sz * 12];
    const pk = [sx * 17, 16, sz * 17];
    const pf = [sx * 15, 3, sz * 15];
    wBone(`arm_${tag}_upper`, 'body', p0, [Math.min(p0[0], pk[0]) - 5, Math.max(p0[0], pk[0]) + 5, 12, 33, Math.min(p0[2], pk[2]) - 5, Math.max(p0[2], pk[2]) + 5], (wg) => {
      wg.sweep([[sx * 11, 29, sz * 11, 2.6, 2.6, 2.6], [pk[0], pk[1], pk[2], 2.0, 2.0, 2.0]], bellViolet);
      wg.ellipsoid(sx * 15, 21, sz * 15, 2.4, 2.0, 2.4, C.thunderCyan);
    });
    wBone(`arm_${tag}_lower`, `arm_${tag}_upper`, pk, [Math.min(pk[0], pf[0]) - 5, Math.max(pk[0], pf[0]) + 5, 0, 20, Math.min(pk[2], pf[2]) - 5, Math.max(pk[2], pf[2]) + 5], (wg) => {
      wg.sweep([[pk[0], pk[1], pk[2], 1.9, 1.9, 1.9], [pf[0], pf[1], pf[2], 1.1, 1.1, 1.1]], oralMagenta);
      wg.ellipsoid(sx * 16, 9, sz * 16, 2.0, 1.8, 2.0, C.thunderCyan);
    });
  }

  return complete();
}

/* ==========================================================================
 * EXACT MEASURED LOD0 SPANS & PART 2 UPGRADE ADAPTER (24 / 24 MONSTERS)
 * ========================================================================== */

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function makeSyncedCreatureSockets(span, vs) {
  const h = +(span[1] * vs).toFixed(5);
  const frontZ = round4(span[2] * vs * 0.5 * 0.65);
  return Object.freeze([
    Object.freeze({
      socketId: 'head',
      parentBoneId: 'head',
      position: Object.freeze({ x: 0, y: round4(h * 0.78), z: frontZ }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    }),
    Object.freeze({
      socketId: 'chest',
      parentBoneId: 'spine',
      position: Object.freeze({ x: 0, y: round4(h * 0.52), z: 0 }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: false,
    }),
  ]);
}

export const PART2_MH_MONSTER_V3_SPECS = Object.freeze({
  c6_mhe_cragback_lizard: {
    vs: 0.022,
    span: [41, 41, 127],
    build: buildCragbackLizard,
    motionProfile: CRAGBACK_LIZARD_MOTION,
    availableActions: CRAGBACK_LIZARD_ACTIONS,
  },
  c6_mhe_frosthorn_stag: {
    vs: 0.018,
    span: [45, 81, 97],
    build: buildFrosthornStag,
    motionProfile: FROSTHORN_STAG_MOTION,
    availableActions: FROSTHORN_STAG_ACTIONS,
  },
  c6_mhe_redscale_wyvern: {
    vs: 0.025,
    span: [235, 137, 280],
    build: buildRedscaleWyvern,
    motionProfile: REDSCALE_WYVERN_MOTION,
    availableActions: REDSCALE_WYVERN_ACTIONS,
  },
  c6_mhe_mire_king_crab: {
    vs: 0.022, span: [71, 42, 63], build: buildMireKingCrab,
    motionProfile: MIRE_KING_CRAB_MOTION,
    availableActions: MIRE_KING_CRAB_ACTIONS,
  },
  c6_mhe_prism_beetle: {
    vs: 0.016, span: [63, 38, 69], build: buildPrismBeetle,
    motionProfile: PRISM_BEETLE_MOTION,
    availableActions: PRISM_BEETLE_ACTIONS,
  },
  c6_mhe_shadow_strigibear: {
    vs: 0.022,
    span: [43, 56, 101],
    build: buildShadowStrigibear,
    motionProfile: SHADOW_STRIGIBEAR_MOTION,
    availableActions: SHADOW_STRIGIBEAR_ACTIONS,
  },
  c6_mhe_thunder_mane_lion: {
    vs: 0.021,
    span: [43, 57, 128],
    build: buildThunderManeLion,
    motionProfile: THUNDER_MANE_LION_MOTION,
    availableActions: THUNDER_MANE_LION_ACTIONS,
  },
  c6_mhe_magmacore_tortoise: {
    vs: 0.024, span: [51, 54, 105], build: buildMagmacoreTortoise,
    motionProfile: MAGMACORE_TORTOISE_MOTION,
    availableActions: MAGMACORE_TORTOISE_ACTIONS,
  },
  c6_mhe_thorn_sand_scorpion: {
    vs: 0.021,
    span: [61, 47, 71],
    build: buildThornSandScorpion,
    motionProfile: THORN_SAND_SCORPION_MOTION,
    availableActions: THORN_SAND_SCORPION_ACTIONS,
  },
  c6_mhe_mist_scythe_mantis: {
    vs: 0.019, span: [53, 53, 72], build: buildMistScytheMantis,
    motionProfile: MIST_SCYTHE_MANTIS_MOTION,
    availableActions: MIST_SCYTHE_MANTIS_ACTIONS,
  },
  c6_mhe_gale_crest_hawk: {
    vs: 0.021,
    span: [131, 58, 70],
    build: buildGaleCrestHawk,
    motionProfile: GALE_CREST_HAWK_MOTION,
    availableActions: GALE_CREST_HAWK_ACTIONS,
  },
  c6_mhe_obsidian_boar: {
    vs: 0.021, span: [31, 56, 110], build: buildObsidianBoar,
    motionProfile: OBSIDIAN_BOAR_MOTION,
    availableActions: OBSIDIAN_BOAR_ACTIONS,
  },
  c6_mhe_silversilk_spider: {
    vs: 0.02,
    span: [63, 34, 66],
    build: buildSilversilkSpider,
    motionProfile: SILVERSILK_SPIDER_MOTION,
    availableActions: SILVERSILK_SPIDER_ACTIONS,
  },
  c6_mhe_mossback_bear: {
    vs: 0.023, span: [43, 53, 99], build: buildMossbackBear,
    motionProfile: MOSSBACK_BEAR_MOTION,
    availableActions: MOSSBACK_BEAR_ACTIONS,
  },
  c6_mhe_venomcrest_salamander: {
    vs: 0.02,
    span: [55, 41, 128],
    build: buildVenomcrestSalamander,
    motionProfile: VENOMCREST_SALAMANDER_MOTION,
    availableActions: VENOMCREST_SALAMANDER_ACTIONS,
  },
  c6_mhe_goldhorn_sandwyrm: {
    vs: 0.023,
    span: [47, 44, 128],
    build: buildGoldhornSandwyrm,
    motionProfile: GOLDHORN_SANDWYRM_MOTION,
    availableActions: GOLDHORN_SANDWYRM_ACTIONS,
  },
  c6_mhe_abyss_lantern_shark: {
    vs: 0.023,
    span: [63, 48, 142],
    build: buildAbyssLanternShark,
    motionProfile: ABYSS_LANTERN_SHARK_MOTION,
    availableActions: ABYSS_LANTERN_SHARK_ACTIONS,
  },
  c6_mhe_whitefur_snow_ape: {
    vs: 0.023,
    span: [63, 66, 42],
    build: buildWhitefurSnowApe,
    motionProfile: WHITEFUR_SNOW_APE_MOTION,
    availableActions: WHITEFUR_SNOW_APE_ACTIONS,
  },
  c6_mhe_ironscale_pangolin: {
    vs: 0.02, span: [31, 37, 126], build: buildIronscalePangolin,
    motionProfile: IRONSCALE_PANGOLIN_MOTION,
    availableActions: IRONSCALE_PANGOLIN_ACTIONS,
  },
  c6_mhe_gloomglow_medusa: {
    vs: 0.015,
    span: [41, 51, 41],
    build: buildGloomglowMedusa,
    motionProfile: GLOOMGLOW_MEDUSA_MOTION,
    availableActions: GLOOMGLOW_MEDUSA_ACTIONS,
  },
  c6_mhe_redhorn_aurochs: {
    vs: 0.023,
    span: [51, 55, 116],
    build: buildRedhornAurochs,
    motionProfile: REDHORN_AUROCHS_MOTION,
    availableActions: REDHORN_AUROCHS_ACTIONS,
  },
  c6_mhe_greywing_stonebeast: {
    vs: 0.024,
    span: [171, 96, 182],
    build: buildGreywingStonebeast,
    motionProfile: GREYWING_STONEBEAST_MOTION,
    availableActions: GREYWING_STONEBEAST_ACTIONS,
  },
  c6_mhe_sandstone_boa: {
    vs: 0.02,
    span: [39, 46, 72],
    build: buildSandstoneBoa,
    motionProfile: SANDSTONE_BOA_MOTION,
    availableActions: SANDSTONE_BOA_ACTIONS,
  },
  c6_mhe_jadescale_waterbeast: {
    vs: 0.021, span: [39, 43, 127], build: buildJadescaleWaterbeast,
    motionProfile: JADESCALE_WATERBEAST_MOTION,
    availableActions: JADESCALE_WATERBEAST_ACTIONS,
  },
});

export function upgradeMhEcologyPart2Entry(entry) {
  const spec = PART2_MH_MONSTER_V3_SPECS[entry.id];
  if (!spec) return entry;
  if (!spec.motionProfile) {
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  const upgraded = upgrade(entry, spec.build, spec.vs, spec.span);
  return Object.freeze({
    ...upgraded,
    creatureMeta: Object.freeze({
      ...upgraded.creatureMeta,
      sockets: makeSyncedCreatureSockets(spec.span, spec.vs),
    }),
    motionProfile: spec.motionProfile,
    availableActions: spec.availableActions,
  });
}
