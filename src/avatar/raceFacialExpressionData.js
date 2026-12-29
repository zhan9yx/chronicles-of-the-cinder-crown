/**
 * @file src/avatar/raceFacialExpressionData.js
 * Pure-data runtime facial expression parameter library (non-catalog; disembodied showcase busts removed):
 * Anatomical & 8-State Emotional Facial Expression Profiles for All 17 Playable Races,
 * designed for direct consumption by W7-A `FacialExpressionLayer3D`.
 */

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const EMOTION_STATE_KEYS = Object.freeze([
  'calm',
  'joy',
  'anger',
  'surprise',
  'focus',
  'fatigue',
  'talk',
  'hurt',
]);

/**
 * Canonical 12 Option-3 (1.25 cm / 16x20 skull, 4x3 Option-B eye) dynamic facial expression IDs.
 * Drives voxel brow pitch/offset, 4x3 eyelid shutter rows (0..3) with catchlight occlusion,
 * eye gaze/saccade, mouth voxel articulation + jaw opening, and cheek blush.
 */
export const OPTION3_EXPRESSION_IDS_12 = Object.freeze([
  'neutral',
  'happy',
  'laugh',
  'angry',
  'determined',
  'surprised',
  'sad',
  'smirk',
  'fear',
  'sleepy',
  'talking',
  'blink_closed',
]);

export const OPTION3_EXPRESSION_PRESETS_12 = Object.freeze({
  neutral: Object.freeze({
    id: 'neutral',
    labelZh: '平静',
    label: 'Neutral',
    legacyEmotionKey: 'calm',
    browOffsetL: 0,
    browOffsetR: 0,
    browTiltL: 0,
    browTiltR: 0,
    browPitchRad: 0.0,
    shutterRows: 0,
    lowerLidLift: 0,
    catchlightOccluded: false,
    pupilScale: 1.0,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'base',
    jawOpenRatio: 0.0,
    cheekBlushIntensity: 0.16,
    blinkCadenceSec: 3.8,
  }),
  happy: Object.freeze({
    id: 'happy',
    labelZh: '微笑',
    label: 'Happy',
    legacyEmotionKey: 'joy',
    browOffsetL: 1,
    browOffsetR: 1,
    browTiltL: 0,
    browTiltR: 0,
    browPitchRad: -0.16,
    shutterRows: 0,
    lowerLidLift: 1,
    catchlightOccluded: false,
    pupilScale: 1.08,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'smile',
    jawOpenRatio: 0.10,
    cheekBlushIntensity: 0.58,
    blinkCadenceSec: 3.2,
  }),
  laugh: Object.freeze({
    id: 'laugh',
    labelZh: '大笑',
    label: 'Laugh',
    legacyEmotionKey: 'joy',
    browOffsetL: 1,
    browOffsetR: 1,
    browTiltL: 1,
    browTiltR: 1,
    browPitchRad: -0.24,
    shutterRows: 1,
    lowerLidLift: 1,
    catchlightOccluded: true,
    pupilScale: 1.10,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'laugh_open',
    jawOpenRatio: 0.50,
    cheekBlushIntensity: 0.78,
    blinkCadenceSec: 2.6,
  }),
  angry: Object.freeze({
    id: 'angry',
    labelZh: '怒意',
    label: 'Angry',
    legacyEmotionKey: 'anger',
    browOffsetL: -1,
    browOffsetR: -1,
    browTiltL: -2,
    browTiltR: -2,
    browPitchRad: 0.34,
    shutterRows: 1,
    lowerLidLift: 0,
    catchlightOccluded: false,
    pupilScale: 0.80,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'snarl_frown',
    jawOpenRatio: 0.24,
    cheekBlushIntensity: 0.42,
    blinkCadenceSec: 5.2,
  }),
  determined: Object.freeze({
    id: 'determined',
    labelZh: '坚定',
    label: 'Determined',
    legacyEmotionKey: 'focus',
    browOffsetL: -1,
    browOffsetR: -1,
    browTiltL: -1,
    browTiltR: -1,
    browPitchRad: 0.22,
    shutterRows: 0,
    lowerLidLift: 1,
    catchlightOccluded: false,
    pupilScale: 0.90,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'firm_set',
    jawOpenRatio: 0.0,
    cheekBlushIntensity: 0.10,
    blinkCadenceSec: 4.8,
  }),
  surprised: Object.freeze({
    id: 'surprised',
    labelZh: '惊讶',
    label: 'Surprised',
    legacyEmotionKey: 'surprise',
    browOffsetL: 2,
    browOffsetR: 2,
    browTiltL: 1,
    browTiltR: 1,
    browPitchRad: -0.34,
    shutterRows: 0,
    lowerLidLift: 0,
    catchlightOccluded: false,
    pupilScale: 0.76,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'open_o',
    jawOpenRatio: 0.54,
    cheekBlushIntensity: 0.24,
    blinkCadenceSec: 6.0,
  }),
  sad: Object.freeze({
    id: 'sad',
    labelZh: '悲伤',
    label: 'Sad',
    legacyEmotionKey: 'hurt',
    browOffsetL: 0,
    browOffsetR: 0,
    browTiltL: 2,
    browTiltR: 2,
    browPitchRad: -0.18,
    shutterRows: 1,
    lowerLidLift: 0,
    catchlightOccluded: false,
    pupilScale: 0.94,
    gazeBiasX: 0,
    gazeBiasY: -1,
    mouthShape: 'sad_frown',
    jawOpenRatio: 0.0,
    cheekBlushIntensity: 0.06,
    blinkCadenceSec: 3.4,
  }),
  smirk: Object.freeze({
    id: 'smirk',
    labelZh: '坏笑',
    label: 'Smirk',
    legacyEmotionKey: 'joy',
    browOffsetL: 0,
    browOffsetR: 1,
    browTiltL: -1,
    browTiltR: 0,
    browPitchRad: -0.08,
    shutterRows: 0,
    lowerLidLift: 0,
    catchlightOccluded: false,
    pupilScale: 0.98,
    gazeBiasX: 1,
    gazeBiasY: 0,
    mouthShape: 'smirk_asym',
    jawOpenRatio: 0.06,
    cheekBlushIntensity: 0.28,
    blinkCadenceSec: 4.0,
  }),
  fear: Object.freeze({
    id: 'fear',
    labelZh: '惊惧',
    label: 'Fear',
    legacyEmotionKey: 'hurt',
    browOffsetL: 1,
    browOffsetR: 1,
    browTiltL: 2,
    browTiltR: 2,
    browPitchRad: -0.30,
    shutterRows: 0,
    lowerLidLift: 0,
    catchlightOccluded: false,
    pupilScale: 0.68,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'fear_gasp',
    jawOpenRatio: 0.46,
    cheekBlushIntensity: 0.0,
    blinkCadenceSec: 6.5,
  }),
  sleepy: Object.freeze({
    id: 'sleepy',
    labelZh: '困倦',
    label: 'Sleepy',
    legacyEmotionKey: 'fatigue',
    browOffsetL: -1,
    browOffsetR: -1,
    browTiltL: 1,
    browTiltR: 1,
    browPitchRad: -0.08,
    shutterRows: 2,
    lowerLidLift: 0,
    catchlightOccluded: true,
    pupilScale: 0.92,
    gazeBiasX: 0,
    gazeBiasY: -1,
    mouthShape: 'sleepy_parted',
    jawOpenRatio: 0.18,
    cheekBlushIntensity: 0.12,
    blinkCadenceSec: 2.4,
  }),
  talking: Object.freeze({
    id: 'talking',
    labelZh: '交谈',
    label: 'Talking',
    legacyEmotionKey: 'talk',
    browOffsetL: 1,
    browOffsetR: 1,
    browTiltL: 0,
    browTiltR: 0,
    browPitchRad: -0.10,
    shutterRows: 0,
    lowerLidLift: 0,
    catchlightOccluded: false,
    pupilScale: 1.04,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'talk_open',
    jawOpenRatio: 0.40,
    cheekBlushIntensity: 0.22,
    blinkCadenceSec: 2.8,
  }),
  blink_closed: Object.freeze({
    id: 'blink_closed',
    labelZh: '闭眼',
    label: 'Blink Closed',
    legacyEmotionKey: 'calm',
    browOffsetL: 0,
    browOffsetR: 0,
    browTiltL: 0,
    browTiltR: 0,
    browPitchRad: 0.0,
    shutterRows: 3,
    lowerLidLift: 0,
    catchlightOccluded: true,
    pupilScale: 1.0,
    gazeBiasX: 0,
    gazeBiasY: 0,
    mouthShape: 'base',
    jawOpenRatio: 0.0,
    cheekBlushIntensity: 0.16,
    blinkCadenceSec: 0.0,
  }),
});

export function resolveOption3ExpressionPreset(expressionId = 'neutral', options = {}) {
  const key = String(expressionId ?? 'neutral').trim().toLowerCase();
  const base = Object.prototype.hasOwnProperty.call(OPTION3_EXPRESSION_PRESETS_12, key)
    ? OPTION3_EXPRESSION_PRESETS_12[key]
    : OPTION3_EXPRESSION_PRESETS_12.neutral;

  const opts = options && typeof options === 'object' ? options : {};
  const explicitStage = opts.blinkStage != null && Number.isFinite(Number(opts.blinkStage))
    ? clamp(Math.round(Number(opts.blinkStage)), 0, 3)
    : null;
  const rawProgress = opts.blinkProgress ?? opts.blinkPhase ?? (explicitStage != null ? explicitStage / 3 : 0);
  const blinkProgress = clamp(Number.isFinite(Number(rawProgress)) ? Number(rawProgress) : 0, 0, 1);

  let derivedStage = 0;
  if (blinkProgress >= 0.85) derivedStage = 3;
  else if (blinkProgress >= 0.55) derivedStage = 2;
  else if (blinkProgress >= 0.25) derivedStage = 1;

  const blinkStage = explicitStage != null ? Math.max(explicitStage, derivedStage) : derivedStage;
  const activeBlink = blinkProgress > 0 || blinkStage >= 1;
  const blinkMode = activeBlink
    ? 'creature_shutter'
    : base.id === 'blink_closed'
      ? 'closed_expression'
      : 'open';

  const blinkShutterRows = blinkStage;
  const lowerLidShutter = blinkStage >= 3 ? 1.0 : blinkStage >= 2 ? 0.45 : 0.0;
  const effectiveShutterRows = Math.max(base.shutterRows, blinkShutterRows);
  const catchlightOccluded = base.catchlightOccluded || blinkProgress >= 0.25 || effectiveShutterRows >= 1;

  return Object.freeze({
    ...base,
    blinkProgress,
    blinkStage,
    blinkMode,
    lowerLidShutter,
    effectiveShutterRows,
    catchlightOccluded,
  });
}

export const PUPIL_SHAPES = Object.freeze([
  'round_voxel',
  'vertical_slit',
  'amber_horizontal',
  'luminous_solid',
]);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Builds a complete 8-emotion parameter table tailored to each race's eyelid baseline,
 * brow mobility, pupil reactivity, movable ear fold range, and lip-sync cadence.
 */
function buildRacialEmotions(mod = {}) {
  const lidBase = mod.lidBase ?? 0.88;
  const browGain = mod.browGain ?? 1.0;
  const slitReactivity = mod.slitReactivity ?? 1.0;
  const earRangeDeg = mod.hasMovableEars ? (mod.earRangeDeg ?? 18) : 0;
  const flushGain = mod.flushGain ?? 1.0;
  const talkHz = mod.talkHz ?? 4.2;
  const blendScale = mod.blendScale ?? 1.0;

  return Object.freeze({
    calm: Object.freeze({
      labelZh: '平静',
      upperLidOpenRatio: round4(clamp(lidBase, 0.55, 1.05)),
      lowerLidSquintRatio: round4(clamp(mod.calmSquint ?? 0.06, 0, 0.4)),
      browPitchDeg: round4((mod.calmBrowDeg ?? 0) * browGain),
      browInnerLiftM: 0,
      pupilScale: 1.0,
      mouthOpenRatio: 0.02,
      mouthCornerLiftM: round4(mod.calmSmileM ?? 0.001),
      mouthLipSyncCadenceHz: 0,
      earFoldAngleDeg: 0,
      cheekFlushIntensity: round4(clamp(0.05 * flushGain, 0, 1)),
      blendInMs: Math.round(180 * blendScale),
    }),
    joy: Object.freeze({
      labelZh: '喜悦',
      upperLidOpenRatio: round4(clamp(lidBase * 0.84, 0.45, 1.05)),
      lowerLidSquintRatio: round4(clamp(0.44 + (mod.joySquintDelta ?? 0), 0.15, 0.85)),
      browPitchDeg: round4(8.5 * browGain),
      browInnerLiftM: round4(0.007 * browGain),
      pupilScale: round4(1.0 + 0.14 * slitReactivity),
      mouthOpenRatio: round4(clamp(0.28 + (mod.joyMouthDelta ?? 0), 0.12, 0.55)),
      mouthCornerLiftM: round4(0.012 * (mod.smileGain ?? 1.0)),
      mouthLipSyncCadenceHz: 0,
      earFoldAngleDeg: round4(earRangeDeg * 0.65),
      cheekFlushIntensity: round4(clamp(0.46 * flushGain, 0, 1)),
      blendInMs: Math.round(150 * blendScale),
    }),
    anger: Object.freeze({
      labelZh: '愤怒',
      upperLidOpenRatio: round4(clamp(lidBase * 0.78, 0.42, 1.02)),
      lowerLidSquintRatio: round4(clamp(0.52, 0.2, 0.9)),
      browPitchDeg: round4(-16.5 * browGain),
      browInnerLiftM: round4(-0.011 * browGain),
      pupilScale: round4(clamp(1.0 - 0.26 * slitReactivity, 0.46, 0.92)),
      mouthOpenRatio: round4(clamp(0.24 + (mod.snarlOpenDelta ?? 0), 0.08, 0.52)),
      mouthCornerLiftM: round4(-0.009 * (mod.smileGain ?? 1.0)),
      mouthLipSyncCadenceHz: 0,
      earFoldAngleDeg: round4(-earRangeDeg * 1.15),
      cheekFlushIntensity: round4(clamp(0.32 * flushGain, 0, 1)),
      blendInMs: Math.round(110 * blendScale),
    }),
    surprise: Object.freeze({
      labelZh: '惊讶',
      upperLidOpenRatio: round4(clamp(lidBase * 1.28, 0.88, 1.32)),
      lowerLidSquintRatio: 0,
      browPitchDeg: round4(14.0 * browGain),
      browInnerLiftM: round4(0.014 * browGain),
      pupilScale: round4(clamp(1.0 + 0.25 * slitReactivity, 1.08, 1.42)),
      mouthOpenRatio: 0.48,
      mouthCornerLiftM: -0.002,
      mouthLipSyncCadenceHz: 0,
      earFoldAngleDeg: round4(earRangeDeg * 0.9),
      cheekFlushIntensity: round4(clamp(0.18 * flushGain, 0, 1)),
      blendInMs: Math.round(85 * blendScale),
    }),
    focus: Object.freeze({
      labelZh: '专注',
      upperLidOpenRatio: round4(clamp(lidBase * 0.86, 0.48, 1.02)),
      lowerLidSquintRatio: 0.34,
      browPitchDeg: round4(-7.5 * browGain),
      browInnerLiftM: round4(-0.005 * browGain),
      pupilScale: round4(clamp(1.0 - 0.12 * slitReactivity, 0.62, 0.96)),
      mouthOpenRatio: 0.01,
      mouthCornerLiftM: -0.002,
      mouthLipSyncCadenceHz: 0,
      earFoldAngleDeg: round4(earRangeDeg * 0.35),
      cheekFlushIntensity: round4(clamp(0.06 * flushGain, 0, 1)),
      blendInMs: Math.round(140 * blendScale),
    }),
    fatigue: Object.freeze({
      labelZh: '疲惫',
      upperLidOpenRatio: round4(clamp(lidBase * 0.46, 0.28, 0.65)),
      lowerLidSquintRatio: 0.22,
      browPitchDeg: round4(-3.5 * browGain),
      browInnerLiftM: round4(0.006 * browGain),
      pupilScale: 0.94,
      mouthOpenRatio: 0.12,
      mouthCornerLiftM: -0.006,
      mouthLipSyncCadenceHz: 0,
      earFoldAngleDeg: round4(-earRangeDeg * 0.55),
      cheekFlushIntensity: round4(clamp(0.12 * flushGain, 0, 1)),
      blendInMs: Math.round(280 * blendScale),
    }),
    talk: Object.freeze({
      labelZh: '交谈',
      upperLidOpenRatio: round4(clamp(lidBase * 0.96, 0.58, 1.08)),
      lowerLidSquintRatio: 0.12,
      browPitchDeg: round4(3.2 * browGain),
      browInnerLiftM: round4(0.003 * browGain),
      pupilScale: 1.03,
      mouthOpenRatio: 0.34,
      mouthCornerLiftM: 0.004,
      mouthLipSyncCadenceHz: round4(talkHz),
      earFoldAngleDeg: round4(earRangeDeg * 0.25),
      cheekFlushIntensity: round4(clamp(0.14 * flushGain, 0, 1)),
      blendInMs: Math.round(95 * blendScale),
    }),
    hurt: Object.freeze({
      labelZh: '受伤',
      upperLidOpenRatio: round4(clamp(lidBase * 0.38, 0.22, 0.58)),
      lowerLidSquintRatio: 0.74,
      browPitchDeg: round4(-11.0 * browGain),
      browInnerLiftM: round4(0.011 * browGain),
      pupilScale: round4(clamp(1.0 - 0.18 * slitReactivity, 0.55, 0.94)),
      mouthOpenRatio: 0.31,
      mouthCornerLiftM: -0.011,
      mouthLipSyncCadenceHz: 0,
      earFoldAngleDeg: round4(-earRangeDeg * 1.25),
      cheekFlushIntensity: round4(clamp(0.28 * flushGain, 0, 1)),
      blendInMs: Math.round(75 * blendScale),
    }),
  });
}

const RAW_RACE_FACIAL_SPECS = [
  /* 1. Human (race.human) */
  Object.freeze({
    id: 'c7_face_human',
    raceKey: 'human',
    lexiconKey: 'race.human',
    name: '人类神态谱',
    nameEn: 'Human Facial Expression Profile',
    lore: '河谷与草原人类的瞳色涵盖深褐、琥珀与灰蓝，眉弓起伏自然，喜笑时眼尾舒展起褶，疲惫或负伤时唇角微抿、下睑轻垂。',
    polityId: 'kingdom_morningstar',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'human',
      'race.human',
      'c7_face_human',
      'morningstar_human',
      'steppe_nomad_human',
      'c2_rc_race_morningstar_human',
      'c2_rc_race_steppe_nomad_human',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'human', 'morningstar']),
    bustMorph: Object.freeze({
      skinHex: 0xd9ab86,
      skinShadowHex: 0xba8b68,
      hairHex: 0x473121,
      browHex: 0x382518,
      lipHex: 0xa86858,
      attireHex: 0x2b4570,
      trimHex: 0xc79c42,
      earStyle: 'round_human',
      hornStyle: 'none',
      muzzleStyle: 'flat_human',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x593a22, 0x35597d, 0x6b7a47, 0x8f6229, 0x48525e]),
      scleraHex: 0xf2eee6,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.058,
        browThicknessM: 0.015,
        ridgeForwardOffsetM: 0.011,
        defaultArchSlope: 0.04,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0,
        jawWidthScale: 1.0,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.092, y: 0.01, z: -0.008 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 4.2,
        jitterSec: 1.3,
        closeDurationMs: 85,
        openDurationMs: 110,
        doubleBlinkProbability: 0.16,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.88,
      browGain: 1.0,
      slitReactivity: 1.0,
      hasMovableEars: false,
      flushGain: 1.0,
      talkHz: 4.3,
    }),
  }),

  /* 2. Elf (race.elf) */
  Object.freeze({
    id: 'c7_face_elf',
    raceKey: 'elf',
    lexiconKey: 'race.elf',
    name: '精灵神态谱',
    nameEn: 'Elf Facial Expression Profile',
    lore: '林间与观星精灵生有翠绿或晴蓝澄澈瞳仁，修长斜尖耳随情绪轻敏转动，欢欣时耳尖微扬，震怒或警觉时耳廓向后紧贴。',
    polityId: 'concord_emerald_bough',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'elf',
      'race.elf',
      'c7_face_elf',
      'wood_elf',
      'high_elf',
      'c2_rc_race_wood_elf',
      'c2_rc_race_astral_high_elf',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'elf', 'emerald_bough']),
    bustMorph: Object.freeze({
      skinHex: 0xe6c3a5,
      skinShadowHex: 0xc7a183,
      hairHex: 0x3b5924,
      browHex: 0x2d451b,
      lipHex: 0xb57669,
      attireHex: 0x355e3b,
      trimHex: 0xbda354,
      earStyle: 'long_elven',
      hornStyle: 'none',
      muzzleStyle: 'slender',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x2d8a4e, 0x3c8dad, 0x8fb359, 0xd4a84f]),
      scleraHex: 0xf5f4ed,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.06,
        browThicknessM: 0.011,
        ridgeForwardOffsetM: 0.008,
        defaultArchSlope: 0.14,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0,
        jawWidthScale: 0.88,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.138, y: 0.036, z: -0.032 }),
        earPitchMobilityRad: 0.34,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 5.6,
        jitterSec: 1.5,
        closeDurationMs: 75,
        openDurationMs: 100,
        doubleBlinkProbability: 0.1,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.9,
      browGain: 0.92,
      slitReactivity: 1.05,
      hasMovableEars: true,
      earRangeDeg: 18,
      flushGain: 0.82,
      talkHz: 4.1,
    }),
  }),

  /* 3. Drow (race.drow) */
  Object.freeze({
    id: 'c7_face_drow',
    raceKey: 'drow',
    lexiconKey: 'race.drow',
    name: '卓尔神态谱',
    nameEn: 'Drow Facial Expression Profile',
    lore: '适应下界幽光环境的卓尔拥有绯红或淡紫瞳眸与银白眉睫，强光下眼睑习惯性半敛，专注审视时瞳孔微缩、长耳斜耸听风。',
    polityId: 'neutral_mistfen_apothecary_coven',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'drow',
      'race.drow',
      'c7_face_drow',
      'underlands_drow',
      'underdark_drow',
      'c2_rc_race_underdark_drow',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'drow', 'underlands']),
    bustMorph: Object.freeze({
      skinHex: 0x564f69,
      skinShadowHex: 0x413b52,
      hairHex: 0xe5e9f0,
      browHex: 0xd8dee8,
      lipHex: 0x3e354d,
      attireHex: 0x262138,
      trimHex: 0x9b6bb5,
      earStyle: 'long_elven',
      hornStyle: 'none',
      muzzleStyle: 'slender',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0xc93b4b, 0x9d5ec4, 0xd96b78, 0xb8b0d4]),
      scleraHex: 0xe6e0eb,
      pupilShape: 'vertical_slit',
      browArchetype: Object.freeze({
        browWidthM: 0.059,
        browThicknessM: 0.011,
        ridgeForwardOffsetM: 0.009,
        defaultArchSlope: 0.16,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0,
        jawWidthScale: 0.87,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.142, y: 0.034, z: -0.036 }),
        earPitchMobilityRad: 0.36,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 5.2,
        jitterSec: 1.4,
        closeDurationMs: 80,
        openDurationMs: 105,
        doubleBlinkProbability: 0.12,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.8,
      calmSquint: 0.16,
      browGain: 0.96,
      slitReactivity: 1.35,
      hasMovableEars: true,
      earRangeDeg: 20,
      flushGain: 0.5,
      talkHz: 4.0,
    }),
  }),

  /* 4. Dwarf (race.dwarf) */
  Object.freeze({
    id: 'c7_face_dwarf',
    raceKey: 'dwarf',
    lexiconKey: 'race.dwarf',
    name: '矮人神态谱',
    nameEn: 'Dwarf Facial Expression Profile',
    lore: '铜砧山岳矮人眉骨厚实深邃，浓密编辫长须遮覆下颌，开怀大笑时两撇胡须随颧肌高高翘起，发怒时粗眉压低如锻铁重锤。',
    polityId: 'commonwealth_copperanvil',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'dwarf',
      'race.dwarf',
      'c7_face_dwarf',
      'shield_dwarf',
      'gold_dwarf',
      'c2_rc_race_copperanvil_shield_dwarf',
      'c2_rc_race_deepforge_gold_dwarf',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'dwarf', 'copperanvil']),
    bustMorph: Object.freeze({
      skinHex: 0xcf9b74,
      skinShadowHex: 0xad7c58,
      hairHex: 0x8f3a1b,
      browHex: 0x782f15,
      lipHex: 0x995e4d,
      attireHex: 0x4a525d,
      trimHex: 0xc7812c,
      earStyle: 'round_human',
      hornStyle: 'none',
      muzzleStyle: 'broad_jaw',
      beardStyle: 'full_braided',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x4c5866, 0x8c5a2b, 0x5c4228, 0xb8762e]),
      scleraHex: 0xede7dc,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.072,
        browThicknessM: 0.025,
        ridgeForwardOffsetM: 0.021,
        defaultArchSlope: -0.06,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.006,
        jawWidthScale: 1.24,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0.78,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.098, y: 0.006, z: -0.01 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 4.8,
        jitterSec: 1.1,
        closeDurationMs: 95,
        openDurationMs: 120,
        doubleBlinkProbability: 0.14,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.84,
      browGain: 1.22,
      slitReactivity: 0.95,
      hasMovableEars: false,
      flushGain: 1.12,
      talkHz: 3.8,
    }),
  }),

  /* 5. Duergar (race.duergar) */
  Object.freeze({
    id: 'c7_face_duergar',
    raceKey: 'duergar',
    lexiconKey: 'race.duergar',
    name: '灰矮人神态',
    nameEn: 'Duergar Facial Expression Profile',
    lore: '常年居于深井矿层的灰矮人肤色如煤岩，浅灰瞳仁冷峻少眨，紧束的铁灰色胡须下唇线平直，唯有激战负痛时眉心深锁。',
    polityId: 'commonwealth_copperanvil',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'duergar',
      'race.duergar',
      'c7_face_duergar',
      'grey_dwarf',
      'deep_dwarf',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'duergar', 'underlands']),
    bustMorph: Object.freeze({
      skinHex: 0x72757d,
      skinShadowHex: 0x585b63,
      hairHex: 0xc2c6cc,
      browHex: 0xa8adb5,
      lipHex: 0x545159,
      attireHex: 0x363940,
      trimHex: 0x996536,
      earStyle: 'round_human',
      hornStyle: 'none',
      muzzleStyle: 'broad_jaw',
      beardStyle: 'full_braided',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x9aa3ad, 0x737d87, 0xb5bcc4, 0x5d6670]),
      scleraHex: 0xdadce0,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.071,
        browThicknessM: 0.024,
        ridgeForwardOffsetM: 0.022,
        defaultArchSlope: -0.1,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.006,
        jawWidthScale: 1.22,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0.68,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.097, y: 0.006, z: -0.01 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 6.4,
        jitterSec: 1.2,
        closeDurationMs: 95,
        openDurationMs: 125,
        doubleBlinkProbability: 0.08,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.78,
      calmSquint: 0.18,
      calmBrowDeg: -2.5,
      browGain: 1.15,
      smileGain: 0.72,
      hasMovableEars: false,
      flushGain: 0.45,
      talkHz: 3.7,
    }),
  }),

  /* 6. Halfling (race.halfling) */
  Object.freeze({
    id: 'c7_face_halfling',
    raceKey: 'halfling',
    lexiconKey: 'race.halfling',
    name: '半身人神态',
    nameEn: 'Halfling Facial Expression Profile',
    lore: '河谷半身人眼眸圆亮呈榛褐或青草色，双颊圆润易泛暖红，交谈与惊奇时眉梢灵动高挑，眨眼轻快，神情总透着亲切机敏。',
    polityId: 'kingdom_morningstar',
    sizeTier: 'small',
    aliases: Object.freeze([
      'halfling',
      'race.halfling',
      'c7_face_halfling',
      'lightfoot_halfling',
      'c2_rc_race_rivervale_lightfoot_halfling',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'halfling', 'small']),
    bustMorph: Object.freeze({
      skinHex: 0xe3b894,
      skinShadowHex: 0xc49874,
      hairHex: 0x754322,
      browHex: 0x5c3318,
      lipHex: 0xb8705e,
      attireHex: 0x4b7322,
      trimHex: 0xd6a638,
      earStyle: 'slightly_pointed',
      hornStyle: 'none',
      muzzleStyle: 'round_cheek',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x694826, 0x4d7327, 0x8c6830, 0x3e6b66]),
      scleraHex: 0xf5f1e8,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.052,
        browThicknessM: 0.013,
        ridgeForwardOffsetM: 0.008,
        defaultArchSlope: 0.09,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0,
        jawWidthScale: 0.96,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.088, y: 0.012, z: -0.01 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 3.4,
        jitterSec: 1.0,
        closeDurationMs: 70,
        openDurationMs: 90,
        doubleBlinkProbability: 0.24,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.94,
      calmSmileM: 0.003,
      browGain: 1.12,
      smileGain: 1.2,
      hasMovableEars: false,
      flushGain: 1.28,
      talkHz: 4.9,
      blendScale: 0.88,
    }),
  }),

  /* 7. Half-Orc (race.half_orc) */
  Object.freeze({
    id: 'c7_face_half_orc',
    raceKey: 'half_orc',
    lexiconKey: 'race.half_orc',
    name: '半兽人神态',
    nameEn: 'Half-Orc Facial Expression Profile',
    lore: '边塞半兽人额骨宽阔凸出，下唇两侧外露象牙白短獠牙，琥珀瞳仁目光如炬，怒吼或忍痛时下颌前探、鼻翼与咬肌紧绷。',
    polityId: 'marches_ironthorn',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'half_orc',
      'half-orc',
      'race.half_orc',
      'c7_face_half_orc',
      'ironthorn_half_orc',
      'c2_rc_race_ironthorn_half_orc',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'half_orc', 'ironthorn']),
    bustMorph: Object.freeze({
      skinHex: 0x7d9171,
      skinShadowHex: 0x617356,
      hairHex: 0x211d1a,
      browHex: 0x171412,
      lipHex: 0x56634d,
      attireHex: 0x38414d,
      trimHex: 0x8f2929,
      earStyle: 'slightly_pointed',
      hornStyle: 'none',
      muzzleStyle: 'orc_tusks',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0xc77b24, 0x9c3d28, 0x6e5227, 0xb89635]),
      scleraHex: 0xe6decb,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.074,
        browThicknessM: 0.024,
        ridgeForwardOffsetM: 0.024,
        defaultArchSlope: -0.09,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.022,
        jawWidthScale: 1.26,
        tuskProtrusionM: 0.028,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.104, y: 0.016, z: -0.014 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 4.9,
        jitterSec: 1.2,
        closeDurationMs: 90,
        openDurationMs: 115,
        doubleBlinkProbability: 0.11,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.85,
      calmBrowDeg: -2.0,
      browGain: 1.25,
      snarlOpenDelta: 0.14,
      hasMovableEars: false,
      flushGain: 0.75,
      talkHz: 3.9,
    }),
  }),

  /* 8. Half-Elf (race.half_elf) */
  Object.freeze({
    id: 'c7_face_half_elf',
    raceKey: 'half_elf',
    lexiconKey: 'race.half_elf',
    name: '半精灵神态',
    nameEn: 'Half-Elf Facial Expression Profile',
    lore: '游走诸港的半精灵兼具温和眉眼与微尖半长耳廓，碧青或茶褐瞳仁流转自然，言谈笑语间耳尖轻颤，神色舒展而富亲和力。',
    polityId: 'kingdom_greyharbor_south',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'half_elf',
      'half-elf',
      'race.half_elf',
      'c7_face_half_elf',
      'diplomat_half_elf',
      'c2_rc_race_diplomat_half_elf',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'half_elf', 'greyharbor_south']),
    bustMorph: Object.freeze({
      skinHex: 0xe0b694,
      skinShadowHex: 0xc29776,
      hairHex: 0x694324,
      browHex: 0x4f3119,
      lipHex: 0xb07062,
      attireHex: 0x1c6678,
      trimHex: 0xd4ad42,
      earStyle: 'half_elven',
      hornStyle: 'none',
      muzzleStyle: 'flat_human',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x1f8278, 0x6b4c2b, 0x3b6e96, 0x5c8244]),
      scleraHex: 0xf4f0e8,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.059,
        browThicknessM: 0.013,
        ridgeForwardOffsetM: 0.009,
        defaultArchSlope: 0.09,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0,
        jawWidthScale: 0.94,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.116, y: 0.024, z: -0.02 }),
        earPitchMobilityRad: 0.2,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 4.7,
        jitterSec: 1.3,
        closeDurationMs: 80,
        openDurationMs: 105,
        doubleBlinkProbability: 0.14,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.9,
      calmSmileM: 0.002,
      browGain: 0.98,
      hasMovableEars: true,
      earRangeDeg: 11,
      flushGain: 0.94,
      talkHz: 4.4,
    }),
  }),

  /* 9. Rock Gnome (race.gnome) */
  Object.freeze({
    id: 'c7_face_gnome',
    raceKey: 'gnome',
    lexiconKey: 'race.gnome',
    name: '岩侏儒神态',
    nameEn: 'Rock Gnome Facial Expression Profile',
    lore: '热衷机巧的岩侏儒拥有硕大澄蓝瞳眸与高挺鼻梁，宽阔尖耳随思绪轻微抖动，专注拆解机芯时单眉高挑、嘴角带着促狭笑意。',
    polityId: 'neutral_clockwork_relic_expedition',
    sizeTier: 'small',
    aliases: Object.freeze([
      'gnome',
      'rock_gnome',
      'race.gnome',
      'c7_face_gnome',
      'clockwork_rock_gnome',
      'c2_rc_race_clockwork_rock_gnome',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'gnome', 'small']),
    bustMorph: Object.freeze({
      skinHex: 0xdeb18d,
      skinShadowHex: 0xbf916d,
      hairHex: 0xc96f18,
      browHex: 0x9e5510,
      lipHex: 0xb06e5c,
      attireHex: 0x1d6b63,
      trimHex: 0xd99226,
      earStyle: 'broad_gnomish',
      hornStyle: 'none',
      muzzleStyle: 'prominent_nose',
      beardStyle: 'trimmed_goatee',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x1f7ab8, 0x2e8f7c, 0x8a6529, 0x4f63a6]),
      scleraHex: 0xf5f2eb,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.055,
        browThicknessM: 0.016,
        ridgeForwardOffsetM: 0.012,
        defaultArchSlope: 0.11,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.008,
        jawWidthScale: 0.93,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0.22,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.118, y: 0.028, z: -0.016 }),
        earPitchMobilityRad: 0.26,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 3.2,
        jitterSec: 1.1,
        closeDurationMs: 68,
        openDurationMs: 88,
        doubleBlinkProbability: 0.26,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.95,
      calmSmileM: 0.003,
      browGain: 1.18,
      slitReactivity: 1.12,
      hasMovableEars: true,
      earRangeDeg: 15,
      flushGain: 1.15,
      talkHz: 5.2,
      blendScale: 0.85,
    }),
  }),

  /* 10. Saltcave Gnome (race.saltcave_gnome) */
  Object.freeze({
    id: 'c7_face_saltcave_gnome',
    raceKey: 'saltcave_gnome',
    lexiconKey: 'race.saltcave_gnome',
    name: '盐侏儒神态',
    nameEn: 'Saltcave Gnome Facial Expression Profile',
    lore: '盐灯深巷的盐洞侏儒生有岩灰肤色与银灰大眼，眨眼沉稳稀疏以防矿尘迷眼，听辨岩层异响时双耳外展、神色专注凝练。',
    polityId: 'commonwealth_copperanvil',
    sizeTier: 'small',
    aliases: Object.freeze([
      'saltcave_gnome',
      'race.saltcave_gnome',
      'c7_face_saltcave_gnome',
      'svirfneblin',
      'deep_gnome',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'saltcave_gnome', 'small', 'underlands']),
    bustMorph: Object.freeze({
      skinHex: 0x85838a,
      skinShadowHex: 0x69676e,
      hairHex: 0xd4d7de,
      browHex: 0xb5b8c2,
      lipHex: 0x66606b,
      attireHex: 0x3b444f,
      trimHex: 0x8fb0b5,
      earStyle: 'broad_gnomish',
      hornStyle: 'none',
      muzzleStyle: 'prominent_nose',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x8e9aa6, 0x687987, 0xa8b5bd, 0x5c6e70]),
      scleraHex: 0xe3e6e8,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.054,
        browThicknessM: 0.015,
        ridgeForwardOffsetM: 0.013,
        defaultArchSlope: 0.03,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.008,
        jawWidthScale: 0.94,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.12, y: 0.026, z: -0.014 }),
        earPitchMobilityRad: 0.3,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 6.2,
        jitterSec: 1.4,
        closeDurationMs: 85,
        openDurationMs: 110,
        doubleBlinkProbability: 0.09,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.86,
      calmSquint: 0.14,
      browGain: 1.04,
      hasMovableEars: true,
      earRangeDeg: 16,
      flushGain: 0.55,
      talkHz: 4.5,
    }),
  }),

  /* 11. Tiefling (race.tiefling) */
  Object.freeze({
    id: 'c7_face_tiefling',
    raceKey: 'tiefling',
    lexiconKey: 'race.tiefling',
    name: '提夫林神态',
    nameEn: 'Tiefling Facial Expression Profile',
    lore: '流淌余火血脉的提夫林具暖金或赤珀色微光眸子，额前弯角稳固耸立，尖耳与小虎牙在得意轻笑或愠怒挑眉时极具辨识度。',
    polityId: 'kingdom_greyharbor_south',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'tiefling',
      'race.tiefling',
      'c7_face_tiefling',
      'cinder_tiefling',
      'c2_rc_race_cinder_tiefling',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'tiefling', 'cinder_blood']),
    bustMorph: Object.freeze({
      skinHex: 0xb55050,
      skinShadowHex: 0x913b3b,
      hairHex: 0x221d29,
      browHex: 0x191520,
      lipHex: 0x7d2e33,
      attireHex: 0x45226e,
      trimHex: 0xd99228,
      earStyle: 'long_elven',
      hornStyle: 'swept_horns',
      muzzleStyle: 'fanged_humanoid',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0xebb938, 0xe06d2b, 0xd43b3b, 0xc792e8]),
      scleraHex: 0x241c1c,
      pupilShape: 'luminous_solid',
      browArchetype: Object.freeze({
        browWidthM: 0.061,
        browThicknessM: 0.014,
        ridgeForwardOffsetM: 0.014,
        defaultArchSlope: 0.15,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.004,
        jawWidthScale: 0.96,
        tuskProtrusionM: 0.012,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.128, y: 0.028, z: -0.024 }),
        earPitchMobilityRad: 0.24,
        hornBaseOffsetM: Object.freeze({ x: 0.056, y: 0.094, z: 0.028 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 4.8,
        jitterSec: 1.3,
        closeDurationMs: 78,
        openDurationMs: 102,
        doubleBlinkProbability: 0.13,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.87,
      calmSmileM: 0.002,
      browGain: 1.14,
      slitReactivity: 1.18,
      hasMovableEars: true,
      earRangeDeg: 14,
      flushGain: 0.7,
      talkHz: 4.4,
    }),
  }),

  /* 12. Dragonborn (race.dragonborn) */
  Object.freeze({
    id: 'c7_face_dragonborn',
    raceKey: 'dragonborn',
    lexiconKey: 'race.dragonborn',
    name: '龙裔神态谱',
    nameEn: 'Dragonborn Facial Expression Profile',
    lore: '披覆古铜或霜银细鳞的龙裔生有锐利竖瞳与修长龙吻，无外耳而具后掠冠棘，发怒时竖瞳骤缩如针、吻侧利齿随低吼微露。',
    polityId: 'marches_ironthorn',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'dragonborn',
      'race.dragonborn',
      'c7_face_dragonborn',
      'ancient_dragonborn',
      'c2_rc_race_ancient_dragonborn',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'dragonborn', 'draconic']),
    bustMorph: Object.freeze({
      skinHex: 0xad7c49,
      skinShadowHex: 0x8a5f34,
      hairHex: 0x785028,
      browHex: 0x613f1d,
      lipHex: 0x734b29,
      attireHex: 0x223d5e,
      trimHex: 0xcfa03e,
      earStyle: 'scaled_frill',
      hornStyle: 'draconic_crest',
      muzzleStyle: 'draconic_snout',
      beardStyle: 'none',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x4eb3d9, 0xe09b32, 0xd4552b, 0x8fd4c9]),
      scleraHex: 0xf2ebd9,
      pupilShape: 'vertical_slit',
      browArchetype: Object.freeze({
        browWidthM: 0.076,
        browThicknessM: 0.026,
        ridgeForwardOffsetM: 0.026,
        defaultArchSlope: -0.11,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.086,
        jawWidthScale: 1.18,
        tuskProtrusionM: 0.016,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.102, y: 0.012, z: -0.04 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0.064, y: 0.088, z: -0.02 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 6.6,
        jitterSec: 1.8,
        closeDurationMs: 72,
        openDurationMs: 96,
        doubleBlinkProbability: 0.07,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.86,
      calmBrowDeg: -3.0,
      browGain: 1.2,
      slitReactivity: 1.65,
      snarlOpenDelta: 0.18,
      hasMovableEars: false,
      flushGain: 0.25,
      talkHz: 3.6,
    }),
  }),

  /* 13. Clifferry Folk (race.clifferry_folk) */
  Object.freeze({
    id: 'c7_face_clifferry_folk',
    raceKey: 'clifferry_folk',
    lexiconKey: 'race.clifferry_folk',
    name: '崖渡人神态',
    nameEn: 'Clifferry Folk Facial Expression Profile',
    lore: '世居悬渡高崖的崖渡人面庞削瘦硬朗，冷金竖眸清亮锐利，锯齿状窄长耳尖斜向后掠，凝神运气时眉宇沉静如出鞘寒刃。',
    polityId: 'neutral_astral_monastic_order',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'clifferry_folk',
      'race.clifferry_folk',
      'c7_face_clifferry_folk',
      'astral_bladekin',
      'c2_rc_race_astral_bladekin',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'clifferry_folk', 'clifferry']),
    bustMorph: Object.freeze({
      skinHex: 0xb2b56e,
      skinShadowHex: 0x8f9154,
      hairHex: 0x3b2c20,
      browHex: 0x2b2017,
      lipHex: 0x7c784a,
      attireHex: 0x3d4b5c,
      trimHex: 0x52a8c9,
      earStyle: 'serrated_long',
      hornStyle: 'none',
      muzzleStyle: 'slender',
      beardStyle: 'none',
      crownStyle: 'brow_crest',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0xd9b838, 0x56b3c9, 0x9cb854, 0xc98838]),
      scleraHex: 0xebe8d5,
      pupilShape: 'vertical_slit',
      browArchetype: Object.freeze({
        browWidthM: 0.06,
        browThicknessM: 0.014,
        ridgeForwardOffsetM: 0.013,
        defaultArchSlope: 0.12,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0,
        jawWidthScale: 0.89,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.132, y: 0.04, z: -0.034 }),
        earPitchMobilityRad: 0.22,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 5.8,
        jitterSec: 1.2,
        closeDurationMs: 72,
        openDurationMs: 95,
        doubleBlinkProbability: 0.09,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.83,
      calmSquint: 0.12,
      browGain: 1.05,
      slitReactivity: 1.4,
      hasMovableEars: true,
      earRangeDeg: 13,
      flushGain: 0.45,
      talkHz: 4.1,
    }),
  }),

  /* 14. Lampborn (race.lampborn) */
  Object.freeze({
    id: 'c7_face_lampborn',
    raceKey: 'lampborn',
    lexiconKey: 'race.lampborn',
    name: '灯裔神态谱',
    nameEn: 'Lampborn Facial Expression Profile',
    lore: '承袭破晓辉光的灯裔双眸泛着暖金或皓白柔芒，眉目端庄清朗，专注祈愿或震怒时瞳心辉度骤增，疲惫时眼帘微垂光晕收敛。',
    polityId: 'kingdom_morningstar',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'lampborn',
      'race.lampborn',
      'c7_face_lampborn',
      'aasimar',
      'dawn_aasimar',
      'c2_rc_race_dawn_aasimar',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'lampborn', 'morningstar']),
    bustMorph: Object.freeze({
      skinHex: 0xefe1d3,
      skinShadowHex: 0xcfbba8,
      hairHex: 0xe6cf7e,
      browHex: 0xbda352,
      lipHex: 0xc28578,
      attireHex: 0xe6ebf0,
      trimHex: 0xd4952a,
      earStyle: 'round_human',
      hornStyle: 'none',
      muzzleStyle: 'flat_human',
      beardStyle: 'none',
      crownStyle: 'radiant_crest',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0xf0bc3c, 0xe8edf5, 0x7ac7e6, 0xe39c4b]),
      scleraHex: 0xfaf7f0,
      pupilShape: 'luminous_solid',
      browArchetype: Object.freeze({
        browWidthM: 0.059,
        browThicknessM: 0.013,
        ridgeForwardOffsetM: 0.01,
        defaultArchSlope: 0.07,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0,
        jawWidthScale: 0.98,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.092, y: 0.012, z: -0.008 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 5.1,
        jitterSec: 1.3,
        closeDurationMs: 82,
        openDurationMs: 108,
        doubleBlinkProbability: 0.12,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.89,
      calmSmileM: 0.002,
      browGain: 0.96,
      slitReactivity: 1.2,
      hasMovableEars: false,
      flushGain: 0.88,
      talkHz: 4.2,
    }),
  }),

  /* 15. Ridgeborn (race.ridgeborn) */
  Object.freeze({
    id: 'c7_face_ridgeborn',
    raceKey: 'ridgeborn',
    lexiconKey: 'race.ridgeborn',
    name: '山岭裔神态',
    nameEn: 'Ridgeborn Facial Expression Profile',
    lore: '霜脊高寒山岭巨裔生有灰蓝岩纹面庞与冰蓝眼眸，厚重无毛眉骨如山岩横亘，开怀时嘴角阔朗上扬，沉怒时目光冷冽似寒冰。',
    polityId: 'marches_ironthorn',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'ridgeborn',
      'race.ridgeborn',
      'c7_face_ridgeborn',
      'goliath',
      'frostspine_goliath',
      'c2_rc_race_frostspine_goliath',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'ridgeborn', 'ironthorn']),
    bustMorph: Object.freeze({
      skinHex: 0x93a1b2,
      skinShadowHex: 0x738191,
      hairHex: 0x354252,
      browHex: 0x4b5869,
      lipHex: 0x677382,
      attireHex: 0x475463,
      trimHex: 0xd5dee8,
      earStyle: 'round_human',
      hornStyle: 'none',
      muzzleStyle: 'broad_jaw',
      beardStyle: 'none',
      crownStyle: 'stone_markings',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x72bfe0, 0x94adc4, 0x4d82a3, 0xb8cfde]),
      scleraHex: 0xedf2f5,
      pupilShape: 'round_voxel',
      browArchetype: Object.freeze({
        browWidthM: 0.077,
        browThicknessM: 0.027,
        ridgeForwardOffsetM: 0.024,
        defaultArchSlope: -0.05,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.008,
        jawWidthScale: 1.27,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.106, y: 0.008, z: -0.012 }),
        earPitchMobilityRad: 0,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: false,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 5.5,
        jitterSec: 1.4,
        closeDurationMs: 92,
        openDurationMs: 118,
        doubleBlinkProbability: 0.1,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.85,
      browGain: 1.18,
      smileGain: 1.12,
      hasMovableEars: false,
      flushGain: 0.55,
      talkHz: 3.7,
    }),
  }),

  /* 16. Catfolk (race.catfolk) */
  Object.freeze({
    id: 'c7_face_catfolk',
    raceKey: 'catfolk',
    lexiconKey: 'race.catfolk',
    name: '猫族神态谱',
    nameEn: 'Catfolk Facial Expression Profile',
    lore: '南湾与林地猫族长有绒毛三角立耳、短巧猫吻与琥珀竖瞳，惊奇时瞳孔浑圆放大，恼怒或受惊时双耳瞬间压平成飞机耳状。',
    polityId: 'kingdom_greyharbor_south',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'catfolk',
      'race.catfolk',
      'c7_face_catfolk',
      'tabaxi',
      'feline_folk',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'catfolk', 'greyharbor_south']),
    bustMorph: Object.freeze({
      skinHex: 0xc9965b,
      skinShadowHex: 0xa3743f,
      hairHex: 0x6e4722,
      browHex: 0xe6d2b5,
      lipHex: 0x8c564c,
      attireHex: 0x26635e,
      trimHex: 0xd4a442,
      earStyle: 'top_feline',
      hornStyle: 'none',
      muzzleStyle: 'feline_muzzle',
      beardStyle: 'whisker_tufts',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0xd99b26, 0x52a64d, 0x4ba3c7, 0xb87333]),
      scleraHex: 0xf5f0e1,
      pupilShape: 'vertical_slit',
      browArchetype: Object.freeze({
        browWidthM: 0.056,
        browThicknessM: 0.014,
        ridgeForwardOffsetM: 0.012,
        defaultArchSlope: 0.08,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.036,
        jawWidthScale: 0.95,
        tuskProtrusionM: 0.011,
        beardMaskCoverage: 0.14,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.076, y: 0.118, z: -0.006 }),
        earPitchMobilityRad: 0.52,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 5.9,
        jitterSec: 1.9,
        closeDurationMs: 88,
        openDurationMs: 128,
        doubleBlinkProbability: 0.18,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.91,
      calmSmileM: 0.003,
      browGain: 1.08,
      slitReactivity: 1.75,
      hasMovableEars: true,
      earRangeDeg: 28,
      flushGain: 0.4,
      talkHz: 4.7,
      blendScale: 0.82,
    }),
  }),

  /* 17. Woodland Giant (race.woodland_giant) */
  Object.freeze({
    id: 'c7_face_woodland_giant',
    raceKey: 'woodland_giant',
    lexiconKey: 'race.woodland_giant',
    name: '林巨人神态',
    nameEn: 'Woodland Giant Facial Expression Profile',
    lore: '隐居古林的林地巨人鼻头宽阔微泛暖棕，毛茸长耳温和下垂，灰绿眼眸沉静厚道，微笑时浓眉弯起如新月，极少显露戾气。',
    polityId: 'concord_emerald_bough',
    sizeTier: 'medium',
    aliases: Object.freeze([
      'woodland_giant',
      'race.woodland_giant',
      'c7_face_woodland_giant',
      'firbolg',
      'forest_giant_kin',
      'c2_rc_race_sporelight_myconid_kin',
    ]),
    tags: Object.freeze(['facial_expression', 'race', 'woodland_giant', 'emerald_bough']),
    bustMorph: Object.freeze({
      skinHex: 0xa6b09c,
      skinShadowHex: 0x858f7b,
      hairHex: 0x5c6b45,
      browHex: 0x485435,
      lipHex: 0x9c6e63,
      attireHex: 0x3b5932,
      trimHex: 0x96a868,
      earStyle: 'droop_furred',
      hornStyle: 'none',
      muzzleStyle: 'broad_nose',
      beardStyle: 'trimmed_goatee',
      crownStyle: 'none',
    }),
    anatomyProfile: Object.freeze({
      irisPresetsHex: Object.freeze([0x668c63, 0x7d8f56, 0x6b7c8c, 0x8f754f]),
      scleraHex: 0xf0ede3,
      pupilShape: 'amber_horizontal',
      browArchetype: Object.freeze({
        browWidthM: 0.073,
        browThicknessM: 0.022,
        ridgeForwardOffsetM: 0.018,
        defaultArchSlope: -0.02,
      }),
      muzzleAndJawOffset: Object.freeze({
        muzzleForwardM: 0.014,
        jawWidthScale: 1.16,
        tuskProtrusionM: 0,
        beardMaskCoverage: 0.28,
      }),
      earAndHornOffsets: Object.freeze({
        earTipOffsetM: Object.freeze({ x: 0.134, y: -0.008, z: -0.018 }),
        earPitchMobilityRad: 0.32,
        hornBaseOffsetM: Object.freeze({ x: 0, y: 0, z: 0 }),
        hasMovableEars: true,
      }),
      blinkCadence: Object.freeze({
        meanIntervalSec: 5.7,
        jitterSec: 1.5,
        closeDurationMs: 105,
        openDurationMs: 140,
        doubleBlinkProbability: 0.11,
      }),
    }),
    emotions: buildRacialEmotions({
      lidBase: 0.84,
      calmSmileM: 0.003,
      browGain: 1.06,
      slitReactivity: 1.1,
      hasMovableEars: true,
      earRangeDeg: 19,
      flushGain: 0.85,
      talkHz: 3.5,
      blendScale: 1.15,
    }),
  }),
];


const RACE_EYE_TUNING = Object.freeze({
  drow: Object.freeze({ nocturnal: true, nocturnalDilate: true, nightGlow: 0.45 }),
  catfolk: Object.freeze({ nocturnal: true, nocturnalDilate: true, nightGlow: 0.48 }),
  tiefling: Object.freeze({ nocturnal: true, nocturnalDilate: true, nightGlow: 0.65 }),
  duergar: Object.freeze({ nocturnal: true, nocturnalDilate: true, nightGlow: 0.35 }),
  saltcave_gnome: Object.freeze({ nocturnal: true, nocturnalDilate: true, nightGlow: 0.28 }),
  lampborn: Object.freeze({ nocturnal: false, nocturnalDilate: false, nightGlow: 0.85 }),
  dragonborn: Object.freeze({ nocturnal: false, nocturnalDilate: false, nightGlow: 0.32 }),
  clifferry_folk: Object.freeze({ nocturnal: false, nocturnalDilate: false, nightGlow: 0.22 }),
});

function mapPupilShapeToCanonical(rawShape) {
  if (rawShape === 'vertical_slit') return 'VerticalSlit';
  if (rawShape === 'amber_horizontal') return 'HorizontalSlit';
  if (rawShape === 'luminous_solid') return 'GlowingCore';
  return 'Round';
}

export function buildRaceEyeProfile(spec) {
  const anat = spec.anatomyProfile;
  const morph = spec.bustMorph;
  const tuning = RACE_EYE_TUNING[spec.raceKey] || {
    nocturnal: false,
    nocturnalDilate: false,
    nightGlow: 0.08,
  };
  const blink = anat.blinkCadence || {};
  return Object.freeze({
    pupilShape: mapPupilShapeToCanonical(anat.pupilShape),
    irisHex: anat.irisPresetsHex[0],
    scleraHex: anat.scleraHex,
    eyelidHex: morph.skinShadowHex,
    nocturnal: tuning.nocturnal,
    nocturnalDilate: tuning.nocturnalDilate,
    nightGlow: tuning.nightGlow,
    blinkRatePerMin: round4(60 / Math.max(1.5, blink.meanIntervalSec ?? 4.2)),
    saccadeAmp: 0.32,
  });
}

export const RACE_FACIAL_SPECS = Object.freeze(
  RAW_RACE_FACIAL_SPECS.map((spec) =>
    Object.freeze({
      ...spec,
      eyeProfile: buildRaceEyeProfile(spec),
    })
  )
);

export const RACE_EYE_PROFILES = Object.freeze(
  Object.fromEntries(RACE_FACIAL_SPECS.map((s) => [s.id, s.eyeProfile]))
);



const RUNTIME_PACK_ID = 'pack_c7_race_facial_expressions';

function normalizeLookupKey(raw) {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/-/g, '_');
}

export const RUNTIME_RACE_FACIAL_ENTRIES = Object.freeze(
  RACE_FACIAL_SPECS.map((spec) => {
    const i18nKey = `pack.c7.races_classes.${spec.id}.name`;
    const i18nLoreKey = `pack.c7.races_classes.${spec.id}.lore`;
    const facialExpressionMeta = Object.freeze({
      entryId: spec.id,
      raceKey: spec.raceKey,
      lexiconKey: spec.lexiconKey,
      i18nKey,
      i18nLoreKey,
      aliases: spec.aliases,
      anatomyProfile: spec.anatomyProfile,
      emotions: spec.emotions,
    });
    return Object.freeze({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      category: 'creature',
      domain: 'races_classes',
      baseClass: 'RaceAndSubraceBase',
      tags: spec.tags,
      facialExpressionMeta,
    });
  })
);

const _ALIAS_TO_EXPRESSION_META = (() => {
  const map = new Map();
  for (const entry of RUNTIME_RACE_FACIAL_ENTRIES) {
    const meta = entry.facialExpressionMeta;
    map.set(normalizeLookupKey(entry.id), meta);
    map.set(normalizeLookupKey(meta.raceKey), meta);
    map.set(normalizeLookupKey(meta.lexiconKey), meta);
    for (const alias of meta.aliases) {
      map.set(normalizeLookupKey(alias), meta);
    }
  }
  return map;
})();

export function resolveRaceFacialExpression(raceIdOrAlias) {
  if (typeof raceIdOrAlias !== 'string' || raceIdOrAlias.trim().length === 0) {
    return null;
  }
  const key = normalizeLookupKey(raceIdOrAlias);
  if (_ALIAS_TO_EXPRESSION_META.has(key)) {
    return _ALIAS_TO_EXPRESSION_META.get(key);
  }
  if (key.startsWith('race.')) {
    const stripped = key.slice(5);
    if (_ALIAS_TO_EXPRESSION_META.has(stripped)) {
      return _ALIAS_TO_EXPRESSION_META.get(stripped);
    }
  }
  return null;
}

export const RUNTIME_RACE_FACIAL_PACK = Object.freeze({
  contractVersion: 1,
  packId: RUNTIME_PACK_ID,
  packVersion: '1.0.0',
  domain: 'races_classes',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['RaceAndSubraceBase']),
  lazyLoadable: true,
  entries: RUNTIME_RACE_FACIAL_ENTRIES,
  resolveRaceFacialExpression,
  dispose() {},
});

export function getRuntimeRaceFacialExpressionPack() {
  return RUNTIME_RACE_FACIAL_PACK;
}
