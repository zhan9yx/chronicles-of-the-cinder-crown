/**
 * @file src/engine/hybrid/FacialExpressionLayer3D.js
 * Wave 7 Track A (W7-A) — Route C 17-Race Independent Facial Expression Layer.
 *
 * Calibrated directly to `HeroicMiniatureSculptor3D.js` (`MINI_VOXEL = 0.036m`,
 * `headPivot` local coordinate space where cranium occupies Y = 0..0.45m, eyes at
 * Y = 0.198m, brow ridge at Y = 0.270m, mouth at Y = 0.090m, and front face plane
 * at Z = 0.216m or extended for draconic/beastkin/orcish snouts).
 *
 * Features:
 * - Complete `RACE_FACIAL_PROFILES` covering all 17 canonical playable race IDs in
 *   the repository plus every subrace/NPC variant and fantasy alias with clean fallback.
 * - `FacialExpressionRig`: lightweight layered eye/iris/catchlight/eyelid/brow/mouth
 *   meshes tagged `RENDER_DOMAINS.FACIAL_EXPRESSION` (~36 triangles total).
 * - 8 canonical expression states (`neutral`, `happy`, `angry`, `surprised`, `focused`,
 *   `tired`, `talking`, `injured`) + Round C6 expression tag & slot-mask compatibility.
 * - Deterministic stochastic blink cycle, clamped gaze look-at offset, distance LOD
 *   culling, and full idempotent GPU `dispose()`.
 */

import * as THREE from 'three';
import {
  RENDER_DOMAINS,
  tagRenderDomain,
  createDisposalRegistry,
} from './RenderDomainPolicy.js';
import { deriveHarmonizedFacialColors } from '../../avatar/AppearancePalette.js';

/**
 * Canonical 17 playable race IDs matching `RACE_CARD_PRESENTATION` in
 * `src/systems/CharacterCreationAndFaceMorph3D.js` and `PlayableRacesAndMorphs.js`.
 */
export const CANONICAL_PLAYABLE_RACE_IDS = Object.freeze([
  'human',
  'elf',
  'dwarf',
  'tiefling',
  'dragonborn',
  'half_orc',
  'halfling',
  'gnome',
  'half_elf',
  'githyanki',
  'aasimar',
  'goliath',
  'beastkin_silverwolf_vanguard',
  'beastkin_ambercat_scout',
  'half_elf_leyline_scholar',
  'hearth_dwarf_gourmet_smith',
  'otherworld_star_traveler',
]);

/**
 * Canonical 8 legacy expression states supported by FacialExpressionRig.
 */
export const EXPRESSION_STATES = Object.freeze({
  NEUTRAL: 'neutral',
  HAPPY: 'happy',
  ANGRY: 'angry',
  SURPRISED: 'surprised',
  FOCUSED: 'focused',
  TIRED: 'tired',
  TALKING: 'talking',
  INJURED: 'injured',
});

export const EXPRESSION_STATE_LIST = Object.freeze(Object.values(EXPRESSION_STATES));

/**
 * Canonical 12 Option-3 (1.25 cm / 16x20 skull, 4x3 Option-B eye) live expressions.
 */
export const OPTION3_EXPRESSION_STATES = Object.freeze({
  NEUTRAL: 'neutral',
  HAPPY: 'happy',
  LAUGH: 'laugh',
  ANGRY: 'angry',
  DETERMINED: 'determined',
  SURPRISED: 'surprised',
  SAD: 'sad',
  SMIRK: 'smirk',
  FEAR: 'fear',
  SLEEPY: 'sleepy',
  TALKING: 'talking',
  BLINK_CLOSED: 'blink_closed',
});

export const OPTION3_EXPRESSION_STATE_LIST = Object.freeze(Object.values(OPTION3_EXPRESSION_STATES));

/**
 * Alias map bridging Round C6 `expressionBlendTags` and colloquial state names
 * into canonical expression states.
 */
export const EXPRESSION_STATE_ALIASES = Object.freeze({
  neutral: EXPRESSION_STATES.NEUTRAL,
  calm: EXPRESSION_STATES.NEUTRAL,
  happy: EXPRESSION_STATES.HAPPY,
  smile: EXPRESSION_STATES.HAPPY,
  warm_smile: EXPRESSION_STATES.HAPPY,
  joy: EXPRESSION_STATES.HAPPY,
  laugh: OPTION3_EXPRESSION_STATES.LAUGH,
  angry: EXPRESSION_STATES.ANGRY,
  combat_glare: EXPRESSION_STATES.ANGRY,
  glare: EXPRESSION_STATES.ANGRY,
  furious: EXPRESSION_STATES.ANGRY,
  determined: OPTION3_EXPRESSION_STATES.DETERMINED,
  surprised: EXPRESSION_STATES.SURPRISED,
  shocked: EXPRESSION_STATES.SURPRISED,
  sad: OPTION3_EXPRESSION_STATES.SAD,
  smirk: OPTION3_EXPRESSION_STATES.SMIRK,
  fear: OPTION3_EXPRESSION_STATES.FEAR,
  focused: EXPRESSION_STATES.FOCUSED,
  suspicious: EXPRESSION_STATES.FOCUSED,
  tired: EXPRESSION_STATES.TIRED,
  blink_soft: EXPRESSION_STATES.TIRED,
  sleepy: OPTION3_EXPRESSION_STATES.SLEEPY,
  talking: EXPRESSION_STATES.TALKING,
  speaking: EXPRESSION_STATES.TALKING,
  injured: EXPRESSION_STATES.INJURED,
  pain: EXPRESSION_STATES.INJURED,
  wince: EXPRESSION_STATES.INJURED,
  blink_closed: OPTION3_EXPRESSION_STATES.BLINK_CLOSED,
  closed: OPTION3_EXPRESSION_STATES.BLINK_CLOSED,
});

// Heroic head voxel baseline in meters (matches HeroicMiniatureSculptor3D.js MINI_VOXEL)
const HEAD_VS = 0.036;
const BASE_FACE_Z = 6.0 * HEAD_VS + 0.004; // 0.220m (just proud of cz+5 front voxel plane)

function makeProfile(overrides) {
  return Object.freeze({
    raceId: 'human',
    headRatio: 1.0,
    faceFrontZ: BASE_FACE_Z,
    eyeY: 5.5 * HEAD_VS, // 0.198m
    eyeSpacingX: 2.55 * HEAD_VS, // 0.0918m
    eyeWidth: 0.068,
    eyeHeight: 0.046,
    irisScale: 0.56,
    pupilShape: 'round', // 'round' | 'slit_vertical' | 'glowing_solid' | 'celestial_halo' | 'mechanical_aperture'
    glowingEyes: false,
    defaultIrisHex: 0x334155,
    scleraHex: 0xf8fafc,
    eyelidHex: 0xd5a07a,
    browY: 7.45 * HEAD_VS, // 0.2682m
    browWidth: 0.082,
    browThickness: 0.017,
    browColorHex: 0x3b2a1e,
    browArch: 0.0,
    mouthY: 2.55 * HEAD_VS, // 0.0918m
    mouthZ: BASE_FACE_Z + 0.002,
    mouthWidth: 0.082,
    mouthHeight: 0.018,
    lipColorHex: 0x8b4c42,
    hasTusks: false,
    hasSnout: false,
    snoutExtensionZ: 0.0,
    hasBeard: false,
    earEmoteScale: 1.0,
    maxGazeOffsetX: 0.014,
    maxGazeOffsetY: 0.009,
    ...overrides,
  });
}

/**
 * Comprehensive facial anchor & feature profile table covering all 17 canonical
 * playable races plus key distinct subraces/NPC species present in the repository.
 */
export const RACE_FACIAL_PROFILES = Object.freeze({
  // 1. Human (Sword Coast / Morning Star)
  human: makeProfile({
    raceId: 'human',
    defaultIrisHex: 0x334155,
    eyelidHex: 0xd5a07a,
    browColorHex: 0x3f2d20,
    lipColorHex: 0x945246,
  }),

  // 2. Elf (and distinct High Elf / Wood Elf / Drow profiles)
  elf: makeProfile({
    raceId: 'elf',
    headRatio: 0.98,
    eyeY: 5.65 * HEAD_VS,
    eyeSpacingX: 2.65 * HEAD_VS,
    eyeWidth: 0.074,
    eyeHeight: 0.044,
    irisScale: 0.58,
    defaultIrisHex: 0x10b981,
    eyelidHex: 0xebd0b3,
    browY: 7.55 * HEAD_VS,
    browWidth: 0.088,
    browThickness: 0.013,
    browColorHex: 0xa6892e,
    browArch: 0.06,
    mouthWidth: 0.076,
    lipColorHex: 0x9e5a54,
    earEmoteScale: 1.25,
  }),
  high_elf: makeProfile({
    raceId: 'high_elf',
    headRatio: 0.98,
    eyeY: 5.65 * HEAD_VS,
    eyeSpacingX: 2.65 * HEAD_VS,
    eyeWidth: 0.074,
    eyeHeight: 0.044,
    irisScale: 0.58,
    defaultIrisHex: 0x38bdf8,
    eyelidHex: 0xf1d9c0,
    browY: 7.58 * HEAD_VS,
    browWidth: 0.088,
    browThickness: 0.013,
    browColorHex: 0xb8921c,
    browArch: 0.08,
    mouthWidth: 0.074,
    earEmoteScale: 1.25,
  }),
  wood_elf: makeProfile({
    raceId: 'wood_elf',
    headRatio: 0.98,
    eyeY: 5.62 * HEAD_VS,
    eyeSpacingX: 2.62 * HEAD_VS,
    eyeWidth: 0.072,
    eyeHeight: 0.044,
    defaultIrisHex: 0x22c55e,
    eyelidHex: 0xd4a373,
    browY: 7.52 * HEAD_VS,
    browThickness: 0.014,
    browColorHex: 0x3b4d16,
    browArch: 0.05,
    earEmoteScale: 1.25,
  }),
  drow: makeProfile({
    raceId: 'drow',
    headRatio: 0.98,
    eyeY: 5.65 * HEAD_VS,
    eyeSpacingX: 2.65 * HEAD_VS,
    eyeWidth: 0.074,
    eyeHeight: 0.043,
    pupilShape: 'glowing_solid',
    glowingEyes: true,
    defaultIrisHex: 0xef4444,
    scleraHex: 0x3b1f2b,
    eyelidHex: 0x524c68,
    browY: 7.55 * HEAD_VS,
    browThickness: 0.013,
    browColorHex: 0xdbe2ea,
    browArch: 0.07,
    lipColorHex: 0x453b59,
    earEmoteScale: 1.3,
  }),

  // 3. Dwarf (Mountain / Shield, Hill / Gold, Duergar)
  dwarf: makeProfile({
    raceId: 'dwarf',
    headRatio: 1.02,
    eyeY: 5.45 * HEAD_VS,
    eyeSpacingX: 2.62 * HEAD_VS,
    eyeWidth: 0.066,
    eyeHeight: 0.042,
    defaultIrisHex: 0x451a03,
    eyelidHex: 0xd49b72,
    browY: 7.35 * HEAD_VS,
    browWidth: 0.092,
    browThickness: 0.024,
    browColorHex: 0x7c2d12,
    browArch: -0.04,
    mouthY: 2.72 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.012,
    mouthWidth: 0.078,
    hasBeard: true,
  }),
  mountain_dwarf: makeProfile({
    raceId: 'mountain_dwarf',
    headRatio: 1.02,
    eyeY: 5.45 * HEAD_VS,
    eyeSpacingX: 2.64 * HEAD_VS,
    eyeWidth: 0.066,
    eyeHeight: 0.042,
    defaultIrisHex: 0x451a03,
    eyelidHex: 0xd49b72,
    browY: 7.34 * HEAD_VS,
    browWidth: 0.094,
    browThickness: 0.025,
    browColorHex: 0x6b2810,
    browArch: -0.05,
    mouthY: 2.72 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.012,
    hasBeard: true,
  }),
  hill_dwarf: makeProfile({
    raceId: 'hill_dwarf',
    headRatio: 1.02,
    eyeY: 5.46 * HEAD_VS,
    eyeSpacingX: 2.60 * HEAD_VS,
    eyeWidth: 0.068,
    eyeHeight: 0.043,
    defaultIrisHex: 0xb45309,
    eyelidHex: 0xc68b59,
    browY: 7.36 * HEAD_VS,
    browWidth: 0.090,
    browThickness: 0.023,
    browColorHex: 0x26211f,
    browArch: -0.02,
    mouthY: 2.72 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.012,
    hasBeard: true,
  }),
  duergar: makeProfile({
    raceId: 'duergar',
    headRatio: 1.02,
    eyeY: 5.45 * HEAD_VS,
    eyeSpacingX: 2.62 * HEAD_VS,
    eyeWidth: 0.066,
    eyeHeight: 0.041,
    pupilShape: 'glowing_solid',
    glowingEyes: true,
    defaultIrisHex: 0xe2e8f0,
    scleraHex: 0x475569,
    eyelidHex: 0x64748b,
    browY: 7.34 * HEAD_VS,
    browWidth: 0.094,
    browThickness: 0.024,
    browColorHex: 0xcbd5e1,
    browArch: -0.06,
    mouthY: 2.72 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.012,
    lipColorHex: 0x475569,
    hasBeard: true,
  }),

  // 4. Tiefling
  tiefling: makeProfile({
    raceId: 'tiefling',
    headRatio: 1.0,
    eyeY: 5.55 * HEAD_VS,
    eyeSpacingX: 2.60 * HEAD_VS,
    eyeWidth: 0.072,
    eyeHeight: 0.044,
    pupilShape: 'glowing_solid',
    glowingEyes: true,
    defaultIrisHex: 0xfbbf24,
    scleraHex: 0x451a03,
    eyelidHex: 0xb91c1c,
    browY: 7.48 * HEAD_VS,
    browWidth: 0.088,
    browThickness: 0.016,
    browColorHex: 0x18181b,
    browArch: 0.09,
    lipColorHex: 0x7f1d1d,
    earEmoteScale: 1.15,
  }),

  // 5. Dragonborn (extended draconic snout)
  dragonborn: makeProfile({
    raceId: 'dragonborn',
    headRatio: 0.97,
    faceFrontZ: BASE_FACE_Z + 0.014,
    eyeY: 5.75 * HEAD_VS,
    eyeSpacingX: 2.95 * HEAD_VS,
    eyeWidth: 0.070,
    eyeHeight: 0.042,
    pupilShape: 'slit_vertical',
    glowingEyes: true,
    defaultIrisHex: 0xfacc15,
    scleraHex: 0x451a03,
    eyelidHex: 0xb91c1c,
    browY: 7.55 * HEAD_VS,
    browWidth: 0.092,
    browThickness: 0.022,
    browColorHex: 0x6b1414,
    browArch: -0.06,
    mouthY: 2.35 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.165, // sits on protruding snout tip
    mouthWidth: 0.112,
    mouthHeight: 0.022,
    lipColorHex: 0x450a0a,
    hasSnout: true,
    snoutExtensionZ: 0.165,
    maxGazeOffsetX: 0.012,
    maxGazeOffsetY: 0.008,
  }),

  // 6. Half-Orc (heavy brow ridge + lower tusks)
  half_orc: makeProfile({
    raceId: 'half_orc',
    headRatio: 0.96,
    faceFrontZ: BASE_FACE_Z + 0.006,
    eyeY: 5.45 * HEAD_VS,
    eyeSpacingX: 2.70 * HEAD_VS,
    eyeWidth: 0.068,
    eyeHeight: 0.041,
    defaultIrisHex: 0xd97706,
    scleraHex: 0xf5f0e1,
    eyelidHex: 0x5c7a52,
    browY: 7.28 * HEAD_VS,
    browWidth: 0.096,
    browThickness: 0.025,
    browColorHex: 0x1c1917,
    browArch: -0.07,
    mouthY: 2.35 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.028,
    mouthWidth: 0.098,
    mouthHeight: 0.021,
    lipColorHex: 0x3b4f34,
    hasTusks: true,
  }),

  // 7. Halfling (larger expressive eyes, warm proportions)
  halfling: makeProfile({
    raceId: 'halfling',
    headRatio: 1.08,
    eyeY: 5.40 * HEAD_VS,
    eyeSpacingX: 2.45 * HEAD_VS,
    eyeWidth: 0.074,
    eyeHeight: 0.052,
    irisScale: 0.62,
    defaultIrisHex: 0x15803d,
    eyelidHex: 0xe2b48f,
    browY: 7.45 * HEAD_VS,
    browWidth: 0.078,
    browThickness: 0.016,
    browColorHex: 0x6b320d,
    browArch: 0.04,
    mouthY: 2.55 * HEAD_VS,
    mouthWidth: 0.076,
    lipColorHex: 0xa1594f,
    maxGazeOffsetX: 0.015,
    maxGazeOffsetY: 0.011,
  }),

  // 8. Gnome (oversized inquisitive eyes & expressive brows)
  gnome: makeProfile({
    raceId: 'gnome',
    headRatio: 1.10,
    eyeY: 5.42 * HEAD_VS,
    eyeSpacingX: 2.48 * HEAD_VS,
    eyeWidth: 0.078,
    eyeHeight: 0.054,
    irisScale: 0.64,
    defaultIrisHex: 0x0284c7,
    eyelidHex: 0xe5b899,
    browY: 7.52 * HEAD_VS,
    browWidth: 0.082,
    browThickness: 0.017,
    browColorHex: 0xb45309,
    browArch: 0.07,
    mouthY: 2.52 * HEAD_VS,
    mouthWidth: 0.076,
    lipColorHex: 0xa65c52,
    maxGazeOffsetX: 0.016,
    maxGazeOffsetY: 0.011,
  }),

  // 9. Half-Elf
  half_elf: makeProfile({
    raceId: 'half_elf',
    headRatio: 0.99,
    eyeY: 5.58 * HEAD_VS,
    eyeSpacingX: 2.60 * HEAD_VS,
    eyeWidth: 0.072,
    eyeHeight: 0.046,
    irisScale: 0.58,
    defaultIrisHex: 0x0d9488,
    eyelidHex: 0xe6be9a,
    browY: 7.50 * HEAD_VS,
    browWidth: 0.085,
    browThickness: 0.015,
    browColorHex: 0x451a03,
    browArch: 0.04,
    mouthWidth: 0.078,
    earEmoteScale: 1.15,
  }),

  // 10. Githyanki (narrow angular cranium, sharp golden eyes)
  githyanki: makeProfile({
    raceId: 'githyanki',
    headRatio: 0.98,
    eyeY: 5.65 * HEAD_VS,
    eyeSpacingX: 2.48 * HEAD_VS,
    eyeWidth: 0.070,
    eyeHeight: 0.040,
    irisScale: 0.54,
    defaultIrisHex: 0xfacc15,
    scleraHex: 0xfef9c3,
    eyelidHex: 0xa3a858,
    browY: 7.46 * HEAD_VS,
    browWidth: 0.084,
    browThickness: 0.014,
    browColorHex: 0x451a03,
    browArch: 0.06,
    mouthY: 2.50 * HEAD_VS,
    mouthWidth: 0.072,
    lipColorHex: 0x6b7034,
  }),

  // 11. Aasimar (luminous celestial eyes)
  aasimar: makeProfile({
    raceId: 'aasimar',
    headRatio: 0.99,
    eyeY: 5.56 * HEAD_VS,
    eyeSpacingX: 2.56 * HEAD_VS,
    eyeWidth: 0.072,
    eyeHeight: 0.046,
    pupilShape: 'celestial_halo',
    glowingEyes: true,
    defaultIrisHex: 0xfef08a,
    scleraHex: 0xfffbeb,
    eyelidHex: 0xf5e1c8,
    browY: 7.50 * HEAD_VS,
    browWidth: 0.084,
    browThickness: 0.015,
    browColorHex: 0xd4a93b,
    browArch: 0.03,
    lipColorHex: 0xa8645a,
  }),

  // 12. Goliath (lithoderm stone-slate brow & stoic expression)
  goliath: makeProfile({
    raceId: 'goliath',
    headRatio: 0.95,
    eyeY: 5.55 * HEAD_VS,
    eyeSpacingX: 2.68 * HEAD_VS,
    eyeWidth: 0.066,
    eyeHeight: 0.040,
    defaultIrisHex: 0x38bdf8,
    eyelidHex: 0x94a3b8,
    browY: 7.36 * HEAD_VS,
    browWidth: 0.094,
    browThickness: 0.023,
    browColorHex: 0x334155,
    browArch: -0.05,
    mouthY: 2.48 * HEAD_VS,
    mouthWidth: 0.088,
    lipColorHex: 0x64748b,
  }),

  // 13. Beastkin Silverwolf Vanguard
  beastkin_silverwolf_vanguard: makeProfile({
    raceId: 'beastkin_silverwolf_vanguard',
    headRatio: 0.99,
    eyeY: 5.56 * HEAD_VS,
    eyeSpacingX: 2.58 * HEAD_VS,
    eyeWidth: 0.074,
    eyeHeight: 0.045,
    pupilShape: 'slit_vertical',
    defaultIrisHex: 0x38bdf8,
    eyelidHex: 0xebd2b9,
    browY: 7.48 * HEAD_VS,
    browWidth: 0.086,
    browThickness: 0.016,
    browColorHex: 0x8b98a8,
    browArch: 0.03,
    mouthWidth: 0.080,
    earEmoteScale: 1.5,
  }),

  // 14. Beastkin Ambercat Scout (also Tabaxi/Feline canonical fit)
  beastkin_ambercat_scout: makeProfile({
    raceId: 'beastkin_ambercat_scout',
    headRatio: 1.02,
    eyeY: 5.50 * HEAD_VS,
    eyeSpacingX: 2.52 * HEAD_VS,
    eyeWidth: 0.078,
    eyeHeight: 0.050,
    irisScale: 0.62,
    pupilShape: 'slit_vertical',
    defaultIrisHex: 0xeab308,
    eyelidHex: 0xf1d5ba,
    browY: 7.50 * HEAD_VS,
    browWidth: 0.080,
    browThickness: 0.014,
    browColorHex: 0x9a5c22,
    browArch: 0.06,
    mouthY: 2.52 * HEAD_VS,
    mouthWidth: 0.072,
    lipColorHex: 0xa65c52,
    earEmoteScale: 1.6,
    maxGazeOffsetX: 0.016,
    maxGazeOffsetY: 0.010,
  }),

  // 15. Half-Elf Leyline Scholar
  half_elf_leyline_scholar: makeProfile({
    raceId: 'half_elf_leyline_scholar',
    headRatio: 0.99,
    eyeY: 5.60 * HEAD_VS,
    eyeSpacingX: 2.60 * HEAD_VS,
    eyeWidth: 0.074,
    eyeHeight: 0.046,
    irisScale: 0.60,
    defaultIrisHex: 0x2dd4bf,
    eyelidHex: 0xf2dac4,
    browY: 7.54 * HEAD_VS,
    browWidth: 0.084,
    browThickness: 0.013,
    browColorHex: 0x94a3b8,
    browArch: 0.05,
    mouthWidth: 0.076,
    earEmoteScale: 1.25,
  }),

  // 16. Hearth Dwarf Gourmet Smith
  hearth_dwarf_gourmet_smith: makeProfile({
    raceId: 'hearth_dwarf_gourmet_smith',
    headRatio: 1.02,
    eyeY: 5.45 * HEAD_VS,
    eyeSpacingX: 2.64 * HEAD_VS,
    eyeWidth: 0.068,
    eyeHeight: 0.043,
    defaultIrisHex: 0x451a03,
    eyelidHex: 0xd2976e,
    browY: 7.36 * HEAD_VS,
    browWidth: 0.094,
    browThickness: 0.024,
    browColorHex: 0x5c3018,
    browArch: 0.01,
    mouthY: 2.74 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.014,
    mouthWidth: 0.082,
    hasBeard: true,
  }),

  // 17. Otherworld Star Traveler
  otherworld_star_traveler: makeProfile({
    raceId: 'otherworld_star_traveler',
    headRatio: 1.0,
    eyeY: 5.54 * HEAD_VS,
    eyeSpacingX: 2.54 * HEAD_VS,
    eyeWidth: 0.072,
    eyeHeight: 0.048,
    irisScale: 0.60,
    defaultIrisHex: 0x4f7cac,
    eyelidHex: 0xedd0b8,
    browY: 7.48 * HEAD_VS,
    browWidth: 0.082,
    browThickness: 0.015,
    browColorHex: 0x232730,
    browArch: 0.02,
    mouthWidth: 0.078,
  }),

  // Additional distinct species profiles for NPCs & extended fantasy archetypes
  tabaxi: makeProfile({
    raceId: 'tabaxi',
    headRatio: 1.01,
    eyeY: 5.52 * HEAD_VS,
    eyeSpacingX: 2.54 * HEAD_VS,
    eyeWidth: 0.078,
    eyeHeight: 0.050,
    pupilShape: 'slit_vertical',
    defaultIrisHex: 0xeab308,
    eyelidHex: 0xd99b52,
    browColorHex: 0x7c4a1d,
    mouthZ: BASE_FACE_Z + 0.016,
    earEmoteScale: 1.6,
  }),
  lizardfolk: makeProfile({
    raceId: 'lizardfolk',
    headRatio: 0.98,
    faceFrontZ: BASE_FACE_Z + 0.012,
    eyeY: 5.70 * HEAD_VS,
    eyeSpacingX: 2.88 * HEAD_VS,
    eyeWidth: 0.068,
    eyeHeight: 0.042,
    pupilShape: 'slit_vertical',
    defaultIrisHex: 0xd97706,
    scleraHex: 0xfef08a,
    eyelidHex: 0x4d7c0f,
    browY: 7.45 * HEAD_VS,
    browColorHex: 0x365314,
    mouthY: 2.38 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.115,
    mouthWidth: 0.104,
    lipColorHex: 0x2c4210,
    hasSnout: true,
    snoutExtensionZ: 0.115,
  }),
  goblin: makeProfile({
    raceId: 'goblin',
    headRatio: 1.06,
    eyeY: 5.50 * HEAD_VS,
    eyeSpacingX: 2.60 * HEAD_VS,
    eyeWidth: 0.076,
    eyeHeight: 0.048,
    pupilShape: 'slit_vertical',
    glowingEyes: true,
    defaultIrisHex: 0xfacc15,
    scleraHex: 0x713f12,
    eyelidHex: 0x65a30d,
    browY: 7.36 * HEAD_VS,
    browColorHex: 0x3f6212,
    browArch: -0.08,
    mouthY: 2.40 * HEAD_VS,
    mouthWidth: 0.096,
    lipColorHex: 0x2e450c,
    earEmoteScale: 1.5,
  }),
  automaton: makeProfile({
    raceId: 'automaton',
    headRatio: 1.0,
    eyeY: 5.55 * HEAD_VS,
    eyeSpacingX: 2.58 * HEAD_VS,
    eyeWidth: 0.068,
    eyeHeight: 0.040,
    pupilShape: 'mechanical_aperture',
    glowingEyes: true,
    defaultIrisHex: 0x38bdf8,
    scleraHex: 0x1e293b,
    eyelidHex: 0x94a3b8,
    browY: 7.42 * HEAD_VS,
    browWidth: 0.084,
    browThickness: 0.018,
    browColorHex: 0x475569,
    mouthY: 2.50 * HEAD_VS,
    mouthWidth: 0.086,
    mouthHeight: 0.014,
    lipColorHex: 0x334155,
  }),
  saltcave_gnome: makeProfile({
    raceId: 'saltcave_gnome',
    headRatio: 1.10,
    eyeY: 5.42 * HEAD_VS,
    eyeSpacingX: 2.48 * HEAD_VS,
    eyeWidth: 0.078,
    eyeHeight: 0.052,
    irisScale: 0.64,
    defaultIrisHex: 0x8e9aa6,
    scleraHex: 0xe3e6e8,
    eyelidHex: 0x85838a,
    browY: 7.52 * HEAD_VS,
    browWidth: 0.080,
    browThickness: 0.016,
    browColorHex: 0xb5b8c2,
    browArch: 0.03,
    mouthY: 2.52 * HEAD_VS,
    mouthWidth: 0.076,
    lipColorHex: 0x66606b,
    earEmoteScale: 1.3,
    maxGazeOffsetX: 0.016,
    maxGazeOffsetY: 0.011,
  }),
  woodland_giant: makeProfile({
    raceId: 'woodland_giant',
    headRatio: 0.96,
    faceFrontZ: BASE_FACE_Z + 0.004,
    eyeY: 5.56 * HEAD_VS,
    eyeSpacingX: 2.66 * HEAD_VS,
    eyeWidth: 0.070,
    eyeHeight: 0.044,
    pupilShape: 'amber_horizontal',
    defaultIrisHex: 0x668c63,
    scleraHex: 0xf0ede3,
    eyelidHex: 0xa6b09c,
    browY: 7.42 * HEAD_VS,
    browWidth: 0.094,
    browThickness: 0.022,
    browColorHex: 0x485435,
    browArch: -0.02,
    mouthY: 2.48 * HEAD_VS,
    mouthZ: BASE_FACE_Z + 0.014,
    mouthWidth: 0.092,
    lipColorHex: 0x9c6e63,
    earEmoteScale: 1.4,
  }),
});

/**
 * Alias lookup mapping every subrace & variant ID in `CANONICAL_RACE_MORPHS`
 * and `PlayableRacesAndMorphs.js` to its canonical facial profile key.
 */
export const RACE_FACIAL_ALIASES = Object.freeze({
  heartlands_human: 'human',
  cormyr_noble_human: 'human',
  shield_dwarf: 'mountain_dwarf',
  gold_dwarf: 'hill_dwarf',
  asmodeus_tiefling: 'tiefling',
  mephistopheles_tiefling: 'tiefling',
  zariel_tiefling: 'tiefling',
  red_dragonborn: 'dragonborn',
  blue_dragonborn: 'dragonborn',
  silver_dragonborn: 'dragonborn',
  bronze_dragonborn: 'dragonborn',
  orc: 'half_orc',
  hobgoblin: 'half_orc',
  bugbear: 'half_orc',
  gnoll: 'dragonborn',
  lightfoot_halfling: 'halfling',
  strongheart_halfling: 'halfling',
  rock_gnome: 'gnome',
  forest_gnome: 'gnome',
  deep_gnome: 'gnome',
  kobold: 'lizardfolk',
  high_half_elf: 'half_elf',
  wood_half_elf: 'half_elf',
  drow_half_elf: 'half_elf',
  protector_aasimar: 'aasimar',
  frostfang_silverwolf: 'beastkin_silverwolf_vanguard',
  silverwolf_beastkin: 'beastkin_silverwolf_vanguard',
  sunwhisker_ambercat: 'beastkin_ambercat_scout',
  ambercat_beastkin: 'beastkin_ambercat_scout',
  feline: 'beastkin_ambercat_scout',
  aurora_starleaf_half_elf: 'half_elf_leyline_scholar',
  adamant_wok_hearth_dwarf: 'hearth_dwarf_gourmet_smith',
  summoned_star_drifter: 'otherworld_star_traveler',
  goblinoid: 'goblin',
  warforged: 'automaton',
  clifferry_folk: 'githyanki',
  lampborn: 'aasimar',
  ridgeborn: 'goliath',
  catfolk: 'tabaxi',
  firbolg: 'woodland_giant',
  svirfneblin: 'saltcave_gnome',
});

/**
 * Resolves a canonical facial profile for any raceId / subraceId in the repository.
 * Falls back to `human` by default for legacy callers; returns `null` when
 * `options.strict === true` or `options.allowFallback === false`.
 */
export function resolveRaceFacialProfile(raceId, subraceId = null, options = {}) {
  const allowFallback = options?.strict !== true && options?.allowFallback !== false;
  const tryKey = (raw) => {
    if (typeof raw !== 'string') return null;
    const key = raw.trim().toLowerCase();
    if (!key) return null;
    if (Object.prototype.hasOwnProperty.call(RACE_FACIAL_PROFILES, key)) {
      return RACE_FACIAL_PROFILES[key];
    }
    if (Object.prototype.hasOwnProperty.call(RACE_FACIAL_ALIASES, key)) {
      const alias = RACE_FACIAL_ALIASES[key];
      if (Object.prototype.hasOwnProperty.call(RACE_FACIAL_PROFILES, alias)) {
        return RACE_FACIAL_PROFILES[alias];
      }
    }
    return null;
  };

  return tryKey(subraceId) || tryKey(raceId) || (allowFallback ? RACE_FACIAL_PROFILES.human : null);
}

/**
 * Normalizes any expression state string (including Round C6 expressionBlendTags)
 * into one of the 8 canonical EXPRESSION_STATES values.
 */
export function normalizeExpressionState(state) {
  if (typeof state !== 'string') return EXPRESSION_STATES.NEUTRAL;
  const key = state.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(EXPRESSION_STATE_ALIASES, key)
    ? EXPRESSION_STATE_ALIASES[key]
    : EXPRESSION_STATES.NEUTRAL;
}

export function normalizeOption3ExpressionState(state) {
  if (typeof state !== 'string') return OPTION3_EXPRESSION_STATES.NEUTRAL;
  const key = state.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(EXPRESSION_POSE_PRESETS, key)) {
    return key;
  }
  return Object.prototype.hasOwnProperty.call(EXPRESSION_STATE_ALIASES, key)
    ? EXPRESSION_STATE_ALIASES[key]
    : OPTION3_EXPRESSION_STATES.NEUTRAL;
}

/**
 * Per-expression kinematic target pose parameters (interpolated by intensity in [0, 1]).
 * Covers ALL 12 Option-3 dynamic expressions + legacy 8 states with asymmetric brow/mouth & blush.
 */
const EXPRESSION_POSE_PRESETS = Object.freeze({
  [EXPRESSION_STATES.NEUTRAL]: Object.freeze({
    upperLidClose: 0.04,
    lowerLidRaise: 0.0,
    browYOffset: 0.0,
    browYOffsetR: 0.0,
    browTiltRad: 0.0,
    browTiltRadR: 0.0,
    irisScaleMul: 1.0,
    mouthWidthScale: 1.0,
    mouthHeightScale: 1.0,
    mouthYOffset: 0.0,
    mouthCornerLift: 0.0,
    mouthOpenAmount: 0.0,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.14,
  }),
  [EXPRESSION_STATES.HAPPY]: Object.freeze({
    upperLidClose: 0.14,
    lowerLidRaise: 0.38,
    browYOffset: 0.010,
    browYOffsetR: 0.010,
    browTiltRad: 0.10,
    browTiltRadR: 0.10,
    irisScaleMul: 1.06,
    mouthWidthScale: 1.30,
    mouthHeightScale: 1.32,
    mouthYOffset: 0.006,
    mouthCornerLift: 0.22,
    mouthOpenAmount: 0.24,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.48,
  }),
  [OPTION3_EXPRESSION_STATES.LAUGH]: Object.freeze({
    upperLidClose: 0.54,
    lowerLidRaise: 0.56,
    browYOffset: 0.016,
    browYOffsetR: 0.016,
    browTiltRad: 0.16,
    browTiltRadR: 0.16,
    irisScaleMul: 1.08,
    mouthWidthScale: 1.42,
    mouthHeightScale: 2.35,
    mouthYOffset: 0.003,
    mouthCornerLift: 0.28,
    mouthOpenAmount: 0.90,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.68,
  }),
  [EXPRESSION_STATES.ANGRY]: Object.freeze({
    upperLidClose: 0.32,
    lowerLidRaise: 0.26,
    browYOffset: -0.013,
    browYOffsetR: -0.013,
    browTiltRad: -0.40,
    browTiltRadR: -0.40,
    irisScaleMul: 0.86,
    mouthWidthScale: 1.10,
    mouthHeightScale: 1.42,
    mouthYOffset: -0.005,
    mouthCornerLift: -0.26,
    mouthOpenAmount: 0.42,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.34,
  }),
  [OPTION3_EXPRESSION_STATES.DETERMINED]: Object.freeze({
    upperLidClose: 0.20,
    lowerLidRaise: 0.24,
    browYOffset: -0.010,
    browYOffsetR: -0.010,
    browTiltRad: -0.26,
    browTiltRadR: -0.26,
    irisScaleMul: 0.92,
    mouthWidthScale: 0.94,
    mouthHeightScale: 0.82,
    mouthYOffset: 0.0,
    mouthCornerLift: -0.06,
    mouthOpenAmount: 0.0,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.08,
  }),
  [EXPRESSION_STATES.SURPRISED]: Object.freeze({
    upperLidClose: -0.22,
    lowerLidRaise: -0.12,
    browYOffset: 0.022,
    browYOffsetR: 0.022,
    browTiltRad: 0.16,
    browTiltRadR: 0.16,
    irisScaleMul: 0.80,
    mouthWidthScale: 0.70,
    mouthHeightScale: 2.60,
    mouthYOffset: -0.006,
    mouthCornerLift: 0.0,
    mouthOpenAmount: 0.96,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.22,
  }),
  [OPTION3_EXPRESSION_STATES.SAD]: Object.freeze({
    upperLidClose: 0.38,
    lowerLidRaise: 0.10,
    browYOffset: 0.006,
    browYOffsetR: 0.006,
    browTiltRad: 0.36,
    browTiltRadR: 0.36,
    irisScaleMul: 0.94,
    mouthWidthScale: 0.88,
    mouthHeightScale: 0.92,
    mouthYOffset: -0.006,
    mouthCornerLift: -0.26,
    mouthOpenAmount: 0.04,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.05,
  }),
  [OPTION3_EXPRESSION_STATES.SMIRK]: Object.freeze({
    upperLidClose: 0.18,
    lowerLidRaise: 0.16,
    browYOffset: -0.002,
    browYOffsetR: 0.015,
    browTiltRad: -0.12,
    browTiltRadR: 0.08,
    irisScaleMul: 0.98,
    mouthWidthScale: 1.18,
    mouthHeightScale: 1.06,
    mouthYOffset: 0.003,
    mouthCornerLift: 0.18,
    mouthOpenAmount: 0.06,
    mouthAsymRoll: 0.18,
    cheekBlushOpacity: 0.26,
  }),
  [OPTION3_EXPRESSION_STATES.FEAR]: Object.freeze({
    upperLidClose: -0.20,
    lowerLidRaise: 0.06,
    browYOffset: 0.018,
    browYOffsetR: 0.018,
    browTiltRad: 0.38,
    browTiltRadR: 0.38,
    irisScaleMul: 0.72,
    mouthWidthScale: 0.98,
    mouthHeightScale: 2.25,
    mouthYOffset: -0.007,
    mouthCornerLift: -0.22,
    mouthOpenAmount: 0.82,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.0,
  }),
  [OPTION3_EXPRESSION_STATES.SLEEPY]: Object.freeze({
    upperLidClose: 0.68,
    lowerLidRaise: 0.14,
    browYOffset: -0.007,
    browYOffsetR: -0.007,
    browTiltRad: 0.18,
    browTiltRadR: 0.18,
    irisScaleMul: 0.92,
    mouthWidthScale: 0.84,
    mouthHeightScale: 1.22,
    mouthYOffset: -0.003,
    mouthCornerLift: -0.10,
    mouthOpenAmount: 0.20,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.10,
  }),
  [EXPRESSION_STATES.FOCUSED]: Object.freeze({
    upperLidClose: 0.22,
    lowerLidRaise: 0.20,
    browYOffset: -0.006,
    browYOffsetR: -0.006,
    browTiltRad: -0.16,
    browTiltRadR: -0.16,
    irisScaleMul: 0.96,
    mouthWidthScale: 0.88,
    mouthHeightScale: 0.85,
    mouthYOffset: 0.0,
    mouthCornerLift: -0.04,
    mouthOpenAmount: 0.0,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.08,
  }),
  [EXPRESSION_STATES.TIRED]: Object.freeze({
    upperLidClose: 0.56,
    lowerLidRaise: 0.14,
    browYOffset: -0.005,
    browYOffsetR: -0.005,
    browTiltRad: 0.16,
    browTiltRadR: 0.16,
    irisScaleMul: 0.94,
    mouthWidthScale: 0.86,
    mouthHeightScale: 1.10,
    mouthYOffset: -0.003,
    mouthCornerLift: -0.10,
    mouthOpenAmount: 0.12,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.10,
  }),
  [EXPRESSION_STATES.TALKING]: Object.freeze({
    upperLidClose: 0.06,
    lowerLidRaise: 0.05,
    browYOffset: 0.005,
    browYOffsetR: 0.005,
    browTiltRad: 0.05,
    browTiltRadR: 0.05,
    irisScaleMul: 1.0,
    mouthWidthScale: 0.96,
    mouthHeightScale: 1.85,
    mouthYOffset: -0.003,
    mouthCornerLift: 0.04,
    mouthOpenAmount: 0.65,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.18,
  }),
  [EXPRESSION_STATES.INJURED]: Object.freeze({
    upperLidClose: 0.72,
    lowerLidRaise: 0.42,
    browYOffset: -0.008,
    browYOffsetR: -0.008,
    browTiltRad: 0.28,
    browTiltRadR: 0.28,
    irisScaleMul: 0.88,
    mouthWidthScale: 1.12,
    mouthHeightScale: 1.65,
    mouthYOffset: -0.005,
    mouthCornerLift: -0.26,
    mouthOpenAmount: 0.55,
    mouthAsymRoll: -0.10,
    cheekBlushOpacity: 0.22,
  }),
  [OPTION3_EXPRESSION_STATES.BLINK_CLOSED]: Object.freeze({
    upperLidClose: 1.0,
    lowerLidRaise: 0.0,
    browYOffset: 0.0,
    browYOffsetR: 0.0,
    browTiltRad: 0.0,
    browTiltRadR: 0.0,
    irisScaleMul: 1.0,
    mouthWidthScale: 1.0,
    mouthHeightScale: 1.0,
    mouthYOffset: 0.0,
    mouthCornerLift: 0.0,
    mouthOpenAmount: 0.0,
    mouthAsymRoll: 0.0,
    cheekBlushOpacity: 0.14,
  }),
});

function createMulberry32(seed) {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 1337) >>> 0;
  return function nextRand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Independent Route C Facial Expression Rig attached to a character's `headPivot`.
 */
export class FacialExpressionRig {
  constructor(options = {}) {
    const allowFallback = options.strict !== true && options.allowFallback !== false;
    this.profile = resolveRaceFacialProfile(options.raceId, options.subraceId, { allowFallback });
    if (!this.profile) {
      throw new RangeError(
        `[FacialExpressionRig] Unknown facial race "${options.raceId ?? ''}" (subrace "${options.subraceId ?? ''}")`
      );
    }
    this.raceId = this.profile.raceId;
    this.requestedRaceId = options.raceId || this.raceId;
    this.lodHideDistanceM =
      Number.isFinite(options.lodHideDistanceM) && options.lodHideDistanceM > 0
        ? options.lodHideDistanceM
        : 18.0;
    this.midLodDistanceM =
      Number.isFinite(options.midLodDistanceM) && options.midLodDistanceM > 0
        ? options.midLodDistanceM
        : 12.0;
    this.nearLodDistanceM =
      Number.isFinite(options.nearLodDistanceM) && options.nearLodDistanceM > 0
        ? options.nearLodDistanceM
        : 5.0;

    this._rng = createMulberry32(options.seed ?? 7042);
    this._registry = createDisposalRegistry(RENDER_DOMAINS.FACIAL_EXPRESSION);
    this._disposed = false;

    // Expression blending state
    this._expression = EXPRESSION_STATES.NEUTRAL;
    this._targetIntensity = 1.0;
    this._currentPose = { ...EXPRESSION_POSE_PRESETS[EXPRESSION_STATES.NEUTRAL] };
    this._blendRate = Number.isFinite(options.blendRate) && options.blendRate > 0 ? options.blendRate : 12.0;

    // Stochastic blink state
    this._blinkDurationSec = 0.14;
    this._blinkTimerSec = this._sampleNextBlinkInterval();
    this._blinkElapsedSec = -1;
    this._blinkAmount = 0.0;
    this._blinkCount = 0;

    // Talking / micro-saccade clocks
    this._clockSec = 0.0;
    this._gazeX = 0.0;
    this._gazeY = 0.0;
    this._targetGazeX = 0.0;
    this._targetGazeY = 0.0;
    this._lodTier = 'NEAR';
    this._preserveOriginalEyes = Boolean(options.preserveOriginalEyes);
    this._tmpWorldPos = new THREE.Vector3();

    // Visible slots (compatible with Round C6 `expressionSlotMask`: ['brow', 'eyelid', 'mouth'])
    this._slotVisibility = {
      brow: true,
      eyelid: true,
      mouth: true,
    };

    const irisHex = options.irisHex ?? this.profile.defaultIrisHex;
    const scleraHex = options.scleraHex ?? this.profile.scleraHex;
    const eyelidHex = options.skinHex ?? options.eyelidHex ?? this.profile.eyelidHex;
    const hairRefHex = options.hairHex ?? options.browHex ?? this.profile.browColorHex;
    const harmonized = deriveHarmonizedFacialColors(eyelidHex, hairRefHex);
    const shouldHarmonizeBrow =
      options.harmonizeBrowWithHair === true ||
      (options.browHex == null && options.hairHex != null && options.harmonizeBrowWithHair !== false);
    const browHex = shouldHarmonizeBrow
      ? harmonized.browMain
      : (options.browHex ?? options.hairHex ?? this.profile.browColorHex);
    const lipHex = options.lipHex ?? this.profile.lipColorHex;
    this._harmonizedFacialColors = harmonized;

    this.root = new THREE.Group();
    this.root.name = `FacialExpressionLayer_${this.raceId}`;

    this._buildMeshes({
      irisHex,
      scleraHex,
      eyelidHex,
      eyelidCreaseHex: harmonized.shutterLidCrease,
      lashHex: harmonized.lashCol,
      browHex,
      lipHex,
    });

    if (Array.isArray(options.expressionSlotMask)) {
      this.setExpressionSlotMask(options.expressionSlotMask);
    }

    tagRenderDomain(this.root, RENDER_DOMAINS.FACIAL_EXPRESSION, {
      metadata: { raceId: this.raceId },
    });
    this.root.dispose = () => this.dispose();

    // Apply initial neutral pose
    this._applyPoseToMeshes();
  }

  _sampleNextBlinkInterval() {
    return 2.4 + this._rng() * 3.2;
  }

  _makeFlatMat(color, opts = {}) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity ?? 1.0,
      polygonOffset: true,
      polygonOffsetFactor: opts.polygonOffsetFactor ?? -2,
      polygonOffsetUnits: opts.polygonOffsetUnits ?? -2,
      depthWrite: opts.depthWrite ?? !opts.transparent,
    });
    return this._registry.trackMaterial(mat);
  }

  _buildMeshes({ irisHex, scleraHex, eyelidHex, eyelidCreaseHex, lashHex, browHex, lipHex }) {
    const p = this.profile;
    const quadGeo = this._registry.trackGeometry(new THREE.PlaneGeometry(1, 1));

    // Shared materials (low draw overhead, cleanly tracked for disposal)
    this._materials = {
      sclera: this._makeFlatMat(scleraHex, { polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
      iris: this._makeFlatMat(irisHex, { polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      catchlight: this._makeFlatMat(0xffffff, { polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      eyelid: this._makeFlatMat(eyelidHex, { polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
      eyelidCrease: this._makeFlatMat(eyelidCreaseHex ?? eyelidHex, { polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
      closedLash: this._makeFlatMat(lashHex ?? browHex, { polygonOffsetFactor: -5, polygonOffsetUnits: -5 }),
      brow: this._makeFlatMat(browHex, { polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
      lip: this._makeFlatMat(lipHex, { polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      mouthInner: this._makeFlatMat(0x2a1215, { polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      cheekBlush: this._makeFlatMat(0xe8867e, { transparent: true, opacity: 0.14, depthWrite: false, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    };

    // 1. Eyes Group (Left = -X, Right = +X in character +Z forward space)
    this.eyesGroup = new THREE.Group();
    this.eyesGroup.name = 'FacialEyes';
    this.root.add(this.eyesGroup);

    const buildEyeSide = (sideSign, label) => {
      const group = new THREE.Group();
      group.name = `Eye_${label}`;
      group.position.set(sideSign * p.eyeSpacingX, p.eyeY, p.faceFrontZ);

      const sclera = new THREE.Mesh(quadGeo, this._materials.sclera);
      sclera.name = `Sclera_${label}`;
      sclera.scale.set(p.eyeWidth, p.eyeHeight, 1);
      group.add(sclera);

      const irisWidthMul =
        p.pupilShape === 'slit_vertical'
          ? 0.52
          : p.pupilShape === 'glowing_solid'
            ? 1.15
            : p.pupilShape === 'amber_horizontal'
              ? 1.12
              : 1.0;
      const irisHeightMul =
        p.pupilShape === 'slit_vertical'
          ? 1.05
          : p.pupilShape === 'amber_horizontal'
            ? 0.68
            : 0.96;
      const irisBaseW = p.eyeWidth * p.irisScale * irisWidthMul;
      const irisBaseH = p.eyeHeight * p.irisScale * irisHeightMul;

      const iris = new THREE.Mesh(quadGeo, this._materials.iris);
      iris.name = `Iris_${label}`;
      iris.position.set(0, 0, 0.0018);
      iris.scale.set(irisBaseW, irisBaseH, 1);
      group.add(iris);

      const catchlight = new THREE.Mesh(quadGeo, this._materials.catchlight);
      catchlight.name = `Catchlight_${label}`;
      // Same-side upper-left specular catchlight on BOTH eyes (-X = viewer left)
      catchlight.position.set(-irisBaseW * 0.22, irisBaseH * 0.24, 0.0028);
      catchlight.scale.set(p.eyeWidth * 0.16, p.eyeHeight * 0.18, 1);
      group.add(catchlight);

      const upperLid = new THREE.Mesh(quadGeo, this._materials.eyelid);
      upperLid.name = `UpperEyelid_${label}`;
      upperLid.position.set(0, p.eyeHeight * 0.5, 0.0038);
      upperLid.scale.set(p.eyeWidth * 1.08, p.eyeHeight * 0.08, 1);
      group.add(upperLid);

      const lowerLid = new THREE.Mesh(quadGeo, this._materials.eyelid);
      lowerLid.name = `LowerEyelid_${label}`;
      lowerLid.position.set(0, -p.eyeHeight * 0.5, 0.0038);
      lowerLid.scale.set(p.eyeWidth * 1.08, p.eyeHeight * 0.04, 1);
      group.add(lowerLid);

      // Resting closed-eye Option-A soft curved downward lash accent (hidden during live creature-style shutter blink!)
      const closedLash = new THREE.Mesh(quadGeo, this._materials.closedLash);
      closedLash.name = `ClosedLash_${label}`;
      closedLash.position.set(0, -p.eyeHeight * 0.22, 0.0042);
      closedLash.scale.set(p.eyeWidth * 0.68, p.eyeHeight * 0.10, 1);
      closedLash.visible = false;
      group.add(closedLash);

      this.eyesGroup.add(group);
      return { group, sclera, iris, catchlight, upperLid, lowerLid, closedLash, irisBaseW, irisBaseH };
    };

    this.leftEye = buildEyeSide(-1, 'L');
    this.rightEye = buildEyeSide(1, 'R');

    // 2. Brows Group
    this.browsGroup = new THREE.Group();
    this.browsGroup.name = 'FacialBrows';
    this.root.add(this.browsGroup);

    const buildBrowSide = (sideSign, label) => {
      const brow = new THREE.Mesh(quadGeo, this._materials.brow);
      brow.name = `Brow_${label}`;
      brow.position.set(sideSign * p.eyeSpacingX, p.browY, p.faceFrontZ + 0.0045);
      brow.scale.set(p.browWidth, p.browThickness, 1);
      brow.rotation.z = sideSign * p.browArch;
      this.browsGroup.add(brow);
      return brow;
    };

    this.leftBrow = buildBrowSide(-1, 'L');
    this.rightBrow = buildBrowSide(1, 'R');

    // 3. Mouth Group
    this.mouthGroup = new THREE.Group();
    this.mouthGroup.name = 'FacialMouth';
    this.mouthGroup.position.set(0, p.mouthY, p.mouthZ);
    this.root.add(this.mouthGroup);

    this.mouthMesh = new THREE.Mesh(quadGeo, this._materials.lip);
    this.mouthMesh.name = 'MouthLips';
    this.mouthMesh.scale.set(p.mouthWidth, p.mouthHeight, 1);
    this.mouthGroup.add(this.mouthMesh);

    this.mouthInnerMesh = new THREE.Mesh(quadGeo, this._materials.mouthInner);
    this.mouthInnerMesh.name = 'MouthInner';
    this.mouthInnerMesh.position.set(0, 0, 0.0014);
    this.mouthInnerMesh.scale.set(p.mouthWidth * 0.72, p.mouthHeight * 0.45, 1);
    this.mouthInnerMesh.visible = false;
    this.mouthGroup.add(this.mouthInnerMesh);

    // 4. Subtle Cheek Blush Group (single 2-instance InstancedMesh reusing quadGeo: 1 geo, 1 draw call, 1 transparent pass)
    this.blushGroup = new THREE.Group();
    this.blushGroup.name = 'FacialCheekBlush';
    this.root.add(this.blushGroup);
    const blushX = p.eyeSpacingX * 1.15;
    const blushY = (p.eyeY + p.mouthY) * 0.52;
    const blushZ = p.faceFrontZ + 0.001;
    const blushW = p.eyeWidth * 0.72;
    const blushH = p.eyeHeight * 0.45;
    this.blushMesh = new THREE.InstancedMesh(quadGeo, this._materials.cheekBlush, 2);
    this.blushMesh.name = 'CheekBlushPair';
    const blushMat = new THREE.Matrix4();
    const blushQuat = new THREE.Quaternion();
    const blushScale = new THREE.Vector3(blushW, blushH, 1);
    blushMat.compose(new THREE.Vector3(-blushX, blushY, blushZ), blushQuat, blushScale);
    this.blushMesh.setMatrixAt(0, blushMat);
    blushMat.compose(new THREE.Vector3(blushX, blushY, blushZ), blushQuat, blushScale);
    this.blushMesh.setMatrixAt(1, blushMat);
    this.blushMesh.instanceMatrix.needsUpdate = true;
    this.blushMesh.computeBoundingSphere();
    this._registry.onDispose(() => {
      if (this.blushMesh && typeof this.blushMesh.dispose === 'function') {
        this.blushMesh.dispose();
      }
    });
    this.blushGroup.add(this.blushMesh);
  }

  /**
   * Sets active expression state and intensity in [0, 1].
   * Accepts all 12 Option-3 expressions, legacy 8 EXPRESSION_STATES, and Round C6 tags.
   */
  setExpression(state, intensity = 1.0, options = {}) {
    if (this._disposed) return this;
    this._expression = normalizeOption3ExpressionState(state);
    this._targetIntensity = clamp(Number.isFinite(intensity) ? intensity : 1.0, 0.0, 1.0);
    if (options.immediate === true) {
      const target = this._computeTargetPose();
      Object.assign(this._currentPose, target);
      this._applyPoseToMeshes();
    }
    return this;
  }

  /**
   * Sets the gaze target either as normalized `(x, y)` in `[-1, 1]` or a `{ x, y, z }`
   * direction/offset vector relative to the head's +Z forward axis.
   */
  setGazeTarget(targetOrX, y = 0.0) {
    if (this._disposed) return this;
    if (targetOrX && typeof targetOrX === 'object') {
      const tx = Number.isFinite(targetOrX.x) ? targetOrX.x : 0;
      const ty = Number.isFinite(targetOrX.y) ? targetOrX.y : 0;
      const tz = Number.isFinite(targetOrX.z) ? Math.max(Math.abs(targetOrX.z), 0.25) : 1.0;
      this._targetGazeX = clamp(tx / tz, -1.0, 1.0);
      this._targetGazeY = clamp(ty / tz, -1.0, 1.0);
    } else {
      this._targetGazeX = clamp(Number.isFinite(targetOrX) ? targetOrX : 0.0, -1.0, 1.0);
      this._targetGazeY = clamp(Number.isFinite(y) ? y : 0.0, -1.0, 1.0);
    }
    return this;
  }

  /**
   * Applies Round C6 `hybridRenderHints.expressionSlotMask` (e.g., `['brow', 'eyelid']`
   * for lower face masks, or `['mouth']` for upper carved wood masks).
   */
  setExpressionSlotMask(slotMask) {
    if (this._disposed) return this;
    if (!Array.isArray(slotMask)) {
      this._slotVisibility.brow = true;
      this._slotVisibility.eyelid = true;
      this._slotVisibility.mouth = true;
    } else {
      const set = new Set(slotMask.map((s) => String(s).toLowerCase()));
      this._slotVisibility.brow = set.has('brow');
      this._slotVisibility.eyelid = set.has('eyelid');
      this._slotVisibility.mouth = set.has('mouth');
    }
    this.browsGroup.visible = this._slotVisibility.brow;
    this.eyesGroup.visible = this._slotVisibility.eyelid;
    this.mouthGroup.visible = this._slotVisibility.mouth;
    return this;
  }

  /**
   * When enabled, keeps overlay sclera/iris/catchlight hidden and shows eyelids
   * only when closing past the resting baseline so underlying eyes stay visible.
   */
  setPreserveOriginalEyes(enabled) {
    if (this._disposed) return this;
    const next = Boolean(enabled);
    if (this._preserveOriginalEyes !== next) {
      this._preserveOriginalEyes = next;
      this._applyPoseToMeshes();
    }
    return this;
  }

  /**
   * Immediately initiates a natural blink cycle.
   */
  triggerBlink() {
    if (this._disposed) return this;
    this._blinkElapsedSec = 0.0;
    this._blinkTimerSec = this._sampleNextBlinkInterval();
    return this;
  }

  /**
   * Attaches this facial expression rig to a character's `headPivot` Object3D.
   */
  attachToHead(headPivot, offset = null) {
    if (this._disposed || !headPivot || typeof headPivot.add !== 'function') return this;
    headPivot.add(this.root);
    if (offset && typeof offset === 'object') {
      this.root.position.set(
        Number.isFinite(offset.x) ? offset.x : 0,
        Number.isFinite(offset.y) ? offset.y : 0,
        Number.isFinite(offset.z) ? offset.z : 0
      );
    }
    return this;
  }

  _computeTargetPose() {
    const base = EXPRESSION_POSE_PRESETS[EXPRESSION_STATES.NEUTRAL];
    const target = EXPRESSION_POSE_PRESETS[this._expression] || base;
    const w = this._targetIntensity;
    return {
      upperLidClose: lerp(base.upperLidClose, target.upperLidClose, w),
      lowerLidRaise: lerp(base.lowerLidRaise, target.lowerLidRaise, w),
      browYOffset: lerp(base.browYOffset, target.browYOffset, w),
      browYOffsetR: lerp(base.browYOffsetR ?? base.browYOffset, target.browYOffsetR ?? target.browYOffset, w),
      browTiltRad: lerp(base.browTiltRad, target.browTiltRad, w),
      browTiltRadR: lerp(base.browTiltRadR ?? base.browTiltRad, target.browTiltRadR ?? target.browTiltRad, w),
      irisScaleMul: lerp(base.irisScaleMul, target.irisScaleMul, w),
      mouthWidthScale: lerp(base.mouthWidthScale, target.mouthWidthScale, w),
      mouthHeightScale: lerp(base.mouthHeightScale, target.mouthHeightScale, w),
      mouthYOffset: lerp(base.mouthYOffset, target.mouthYOffset, w),
      mouthCornerLift: lerp(base.mouthCornerLift, target.mouthCornerLift, w),
      mouthOpenAmount: lerp(base.mouthOpenAmount, target.mouthOpenAmount, w),
      mouthAsymRoll: lerp(base.mouthAsymRoll ?? 0.0, target.mouthAsymRoll ?? 0.0, w),
      cheekBlushOpacity: lerp(base.cheekBlushOpacity ?? 0.14, target.cheekBlushOpacity ?? 0.14, w),
    };
  }

  /**
   * Advances expression interpolation, stochastic blink cycle, talking jaw motion,
   * gaze smoothing, and distance-based LOD culling.
   */
  update(dt = 1 / 60, options = {}) {
    if (this._disposed) return this;
    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.0, 0.1) : 1 / 60;
    this._clockSec += safeDt;

    // Distance-based LOD gate
    let camDist = null;
    if (Number.isFinite(options.cameraDistanceM)) {
      camDist = Math.max(0, options.cameraDistanceM);
    } else if (options.cameraPos && typeof options.cameraPos === 'object') {
      const wp = this._tmpWorldPos;
      this.root.getWorldPosition(wp);
      const dx = (options.cameraPos.x ?? 0) - wp.x;
      const dy = (options.cameraPos.y ?? 0) - wp.y;
      const dz = (options.cameraPos.z ?? 0) - wp.z;
      camDist = Math.hypot(dx, dy, dz);
    }

    if (camDist !== null) {
      if (camDist > this.lodHideDistanceM) {
        this._lodTier = 'HIDDEN';
        this.root.visible = false;
        return this;
      }
      this.root.visible = true;
      if (camDist <= this.nearLodDistanceM) {
        this._lodTier = 'NEAR';
      } else if (camDist <= this.midLodDistanceM) {
        this._lodTier = 'MID';
      } else {
        this._lodTier = 'FAR';
      }
    } else {
      this.root.visible = true;
      this._lodTier = 'NEAR';
    }

    // Smooth expression interpolation
    const alpha = 1.0 - Math.exp(-this._blendRate * safeDt);
    const targetPose = this._computeTargetPose();
    for (const key of Object.keys(this._currentPose)) {
      const nextVal = targetPose[key];
      if (Number.isFinite(nextVal)) {
        this._currentPose[key] = lerp(this._currentPose[key], nextVal, alpha);
      }
    }

    // Smooth gaze interpolation (active on NEAR LOD)
    if (this._lodTier === 'NEAR') {
      const gazeAlpha = 1.0 - Math.exp(-14.0 * safeDt);
      this._gazeX = lerp(this._gazeX, this._targetGazeX, gazeAlpha);
      this._gazeY = lerp(this._gazeY, this._targetGazeY, gazeAlpha);
    } else {
      this._gazeX = lerp(this._gazeX, 0.0, alpha);
      this._gazeY = lerp(this._gazeY, 0.0, alpha);
    }

    // Stochastic blink timer (active on NEAR & MID LOD)
    if (this._lodTier !== 'FAR') {
      if (this._blinkElapsedSec >= 0) {
        this._blinkElapsedSec += safeDt;
        if (this._blinkElapsedSec >= this._blinkDurationSec) {
          this._blinkElapsedSec = -1;
          this._blinkAmount = 0.0;
          this._blinkCount += 1;
        } else {
          // Crisp asymmetric blink curve (fast close, slightly softer reopen)
          const u = this._blinkElapsedSec / this._blinkDurationSec;
          this._blinkAmount = u < 0.42 ? u / 0.42 : Math.max(0.0, 1.0 - (u - 0.42) / 0.58);
        }
      } else {
        this._blinkTimerSec -= safeDt;
        if (this._blinkTimerSec <= 0) {
          this._blinkElapsedSec = 0.0;
          this._blinkTimerSec = this._sampleNextBlinkInterval();
        }
      }
    } else {
      this._blinkAmount = 0.0;
    }

    this._applyPoseToMeshes();
    return this;
  }

  _applyPoseToMeshes() {
    const p = this.profile;
    const pose = this._currentPose;

    const isLiveBlink = this._blinkAmount > 0.04;
    const isRestingClosed = !isLiveBlink && this._expression === OPTION3_EXPRESSION_STATES.BLINK_CLOSED;
    const effectiveUpperClose = clamp(Math.max(pose.upperLidClose, this._blinkAmount), 0.0, 1.0);
    // Creature-style skin-toned eyelid shutter: lower lid gently rises to meet descending upper lid near peak blink
    const liveLowerShutter = isLiveBlink ? clamp((this._blinkAmount - 0.45) / 0.55, 0.0, 1.0) * 0.26 : 0.0;
    const effectiveLowerRaise = clamp(Math.max(pose.lowerLidRaise, liveLowerShutter), 0.0, 0.60);

    const gazeOffsetX = clamp(this._gazeX, -1, 1) * p.maxGazeOffsetX;
    const gazeOffsetY = clamp(this._gazeY, -1, 1) * p.maxGazeOffsetY;

    const neutralClose =
      this._c7EmotionPoseTable?.[EXPRESSION_STATES.NEUTRAL]?.upperLidClose ??
      EXPRESSION_POSE_PRESETS[EXPRESSION_STATES.NEUTRAL].upperLidClose;
    const neutralLower =
      this._c7EmotionPoseTable?.[EXPRESSION_STATES.NEUTRAL]?.lowerLidRaise ??
      EXPRESSION_POSE_PRESETS[EXPRESSION_STATES.NEUTRAL].lowerLidRaise;
    const preserveEyes = this._preserveOriginalEyes === true;

    // Apply eye, iris, catchlight, and eyelid transforms
    const updateEye = (eye) => {
      const irisScale = clamp(pose.irisScaleMul, 0.7, 1.25);
      eye.iris.scale.set(eye.irisBaseW * irisScale, eye.irisBaseH * irisScale, 1);
      eye.iris.position.set(gazeOffsetX, gazeOffsetY, 0.0018);

      const eyeOpenVisible = !preserveEyes && effectiveUpperClose < 0.85;
      // Occlude upper-left specular catchlight cleanly once upper eyelid shutter reaches >= 0.25!
      const catchlightVisible = eyeOpenVisible && effectiveUpperClose < 0.25 && this._lodTier === 'NEAR';
      eye.sclera.visible = !preserveEyes;
      eye.iris.visible = eyeOpenVisible;
      eye.catchlight.visible = catchlightVisible;
      eye.catchlight.position.set(
        gazeOffsetX - eye.irisBaseW * 0.22,
        gazeOffsetY + eye.irisBaseH * 0.24,
        0.0028
      );

      // Creature-style skin-toned upper eyelid shutter descends smoothly from top edge (+eyeHeight * 0.5)
      const upperCoverage = isLiveBlink ? (0.06 + effectiveUpperClose * 0.86) : (0.08 + effectiveUpperClose * 0.96);
      const upperH = Math.max(0.002, p.eyeHeight * upperCoverage);
      eye.upperLid.scale.set(p.eyeWidth * 1.08, upperH, 1);
      eye.upperLid.position.set(0, p.eyeHeight * 0.5 - upperH * 0.5, 0.0038);
      eye.upperLid.visible = !preserveEyes || effectiveUpperClose > neutralClose + 0.08;

      // Skin-toned lower eyelid rises gently from bottom edge (-eyeHeight * 0.5) to meet upper lid cleanly
      const lowerH = Math.max(0.0015, p.eyeHeight * (0.04 + effectiveLowerRaise * 0.58));
      eye.lowerLid.scale.set(p.eyeWidth * 1.08, lowerH, 1);
      eye.lowerLid.position.set(0, -p.eyeHeight * 0.5 + lowerH * 0.5, 0.0038);
      eye.lowerLid.visible = !preserveEyes || effectiveLowerRaise > neutralLower + 0.08;

      // Soft curved lash accent ONLY for resting `blink_closed` expression (ZERO dark bar during live blink!)
      if (eye.closedLash) {
        eye.closedLash.visible = !preserveEyes && isRestingClosed && effectiveUpperClose >= 0.85;
      }
    };

    updateEye(this.leftEye);
    updateEye(this.rightEye);

    // Apply brow elevation & expressive tilt (supports asymmetric expressions like smirk!)
    const browYL = p.browY + pose.browYOffset;
    const browYR = p.browY + (pose.browYOffsetR ?? pose.browYOffset);
    this.leftBrow.position.set(-p.eyeSpacingX, browYL, p.faceFrontZ + 0.0045);
    this.rightBrow.position.set(p.eyeSpacingX, browYR, p.faceFrontZ + 0.0045);
    this.leftBrow.rotation.z = -p.browArch + pose.browTiltRad;
    this.rightBrow.rotation.z = p.browArch - (pose.browTiltRadR ?? pose.browTiltRad);

    // Apply mouth animation (with rhythmic syllable pulse in 'talking' state)
    let talkPulse = 1.0;
    if (this._expression === EXPRESSION_STATES.TALKING && this._targetIntensity > 0.05) {
      const syllable = 0.5 + 0.5 * Math.sin(this._clockSec * 14.5) * Math.cos(this._clockSec * 5.7);
      talkPulse = 0.45 + 0.95 * syllable;
    }

    const mouthW = Math.max(0.02, p.mouthWidth * pose.mouthWidthScale);
    const mouthH = Math.max(0.008, p.mouthHeight * pose.mouthHeightScale * talkPulse);
    this.mouthGroup.position.set(0, p.mouthY + pose.mouthYOffset, p.mouthZ);
    this.mouthMesh.scale.set(mouthW, mouthH, 1);
    this.mouthMesh.rotation.z = pose.mouthAsymRoll ?? (
      this._expression === EXPRESSION_STATES.INJURED ? -0.10 * this._targetIntensity : 0.0
    );

    const openAmt = clamp(pose.mouthOpenAmount * talkPulse, 0.0, 1.0);
    this.mouthInnerMesh.visible = openAmt > 0.18;
    if (this.mouthInnerMesh.visible) {
      this.mouthInnerMesh.scale.set(mouthW * 0.72, Math.max(0.006, mouthH * 0.58 * openAmt), 1);
    }

    if (this._materials.cheekBlush && this.blushGroup) {
      const blushOp = clamp(pose.cheekBlushOpacity ?? 0.14, 0.0, 0.75);
      this._materials.cheekBlush.opacity = blushOp;
      this.blushGroup.visible = blushOp > 0.03;
    }
  }

  getOption3ChannelState() {
    const pose = this._currentPose;
    const effectiveClose = clamp(Math.max(pose.upperLidClose, this._blinkAmount), 0.0, 1.0);
    const shutterStep = effectiveClose >= 0.85 ? 3 : effectiveClose >= 0.55 ? 2 : effectiveClose >= 0.25 ? 1 : 0;
    const blinkMode =
      this._blinkAmount > 0.04
        ? 'creature_shutter'
        : this._expression === OPTION3_EXPRESSION_STATES.BLINK_CLOSED
          ? 'closed_expression'
          : 'open';
    return {
      expression: this._expression,
      blinkMode,
      blinkProgress: this._blinkAmount,
      shutterStep,
      catchlightOccluded: effectiveClose >= 0.25,
      browYOffsetL: pose.browYOffset,
      browYOffsetR: pose.browYOffsetR ?? pose.browYOffset,
      browTiltRadL: pose.browTiltRad,
      browTiltRadR: pose.browTiltRadR ?? pose.browTiltRad,
      mouthOpenAmount: pose.mouthOpenAmount,
      cheekBlushOpacity: pose.cheekBlushOpacity ?? 0.14,
      gaze: { x: this._gazeX, y: this._gazeY },
    };
  }

  /**
   * Returns a read-only diagnostic snapshot of the rig's current state.
   */
  getState() {
    return {
      raceId: this.raceId,
      expression: this._expression,
      intensity: this._targetIntensity,
      blinkAmount: this._blinkAmount,
      blinkCount: this._blinkCount,
      gaze: { x: this._gazeX, y: this._gazeY },
      lodTier: this._lodTier,
      visible: this.root.visible,
      slotVisibility: { ...this._slotVisibility },
      disposed: this._disposed,
    };
  }

  /**
   * Disposes all GPU geometries and materials owned by this facial rig. Idempotent.
   */
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this.root.parent) {
      this.root.parent.remove(this.root);
    }
    this._registry.dispose();
    if (this.root.userData?.hybridDisposal) {
      this.root.userData.hybridDisposal.disposed = true;
    }
  }
}

export function createFacialExpressionRig(options = {}) {
  return new FacialExpressionRig(options);
}
