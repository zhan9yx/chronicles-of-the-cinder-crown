/**
 * @file src/content/packs/shared/FacialExpressionContract.js
 * Standalone Pure-Data Facial Expression Interface (expressionSpec v1) for
 * Rev C3 humanoid characters (0.010m Tier C / 0.012m Tier B, 4x2 sharp RPG
 * micro-voxel eyes, flush/1v-recessed swappable mouth plates, quantized brows).
 *
 * Cross-engine contract guarantees:
 *   - ZERO `three` imports and ZERO external runtime dependencies.
 *   - Completely decoupled from `eyeSockets[]` and `motionFit`.
 *   - 100% JSON-serializable pure data consumable identically by JS Showcase
 *     (`asset-viewer.html`) and Godot 4.7 (`.meta.json` sidecar).
 */

export const EXPRESSION_CONTRACT_VERSION = 1;

export const EXPRESSION_RIG_TARGET = 'humanoid_face';
export const EXPRESSION_SHUTTER_MODE = 'flush_upper_shutter';
export const EXPRESSION_MOUTH_PLANE_STYLE = 'flush_or_1v_recessed_swappable_plate';
export const EXPRESSION_BROW_CONNECTIVITY = 'adjacent_dy_le_1';
export const EXPRESSION_BROW_TILT_CONVENTION =
  'positive_inner_down_furrow_negative_inner_up_droop';

export const EXPRESSION_MATERIAL_CHANNELS = Object.freeze({
  eyeCornea: Object.freeze({ key: 'eye_cornea', id: 30 }),
  eyelidSkin: Object.freeze({ key: 'eyelid_skin', id: 31 }),
  livingSkin: Object.freeze({ key: 'skin_living', id: 32 }),
});

export const CANONICAL_HUMANOID_BONES = Object.freeze({
  body: Object.freeze([
    'root',
    'pelvis',
    'spine',
    'chest',
    'neck',
    'head',
    'shoulder.L',
    'shoulder.R',
    'upperArm.L',
    'upperArm.R',
    'forearm.L',
    'forearm.R',
    'hand.L',
    'hand.R',
    'thigh.L',
    'thigh.R',
    'shin.L',
    'shin.R',
    'foot.L',
    'foot.R',
  ]),
  facial: Object.freeze(['jaw', 'eyelid.L', 'eyelid.R', 'brow.L', 'brow.R']),
});

export const CANONICAL_MOUTH_POSES = Object.freeze([
  'neutral',
  'smile_warm',
  'smirk_side',
  'frown_stern',
  'grimace_tense',
  'open_talk_small',
  'open_talk_wide',
  'gasp_o',
  'calm_rest',
]);

export const CANONICAL_LASH_STYLES = Object.freeze([
  'straight_wing',
  'closed_flat',
  'glare_slant',
  'droop_soft',
  'wince_chevron',
  'sleepy_soft',
]);

export const CANONICAL_RPG_PRESET_KEYS = Object.freeze([
  'neutral',
  'happy',
  'smirk',
  'determined',
  'angry',
  'sad',
  'surprised',
  'hurt',
  'talking',
  'sleepy',
]);

export const CANONICAL_BLINK_PRESET_KEYS = Object.freeze([
  'blink_half',
  'blink_closed',
]);

export const CANONICAL_EXPRESSION_ORDER = Object.freeze([
  'neutral',
  'blink_half',
  'blink_closed',
  'happy',
  'smirk',
  'determined',
  'angry',
  'sad',
  'surprised',
  'hurt',
  'talking',
  'sleepy',
]);

export const BLINK_CURVE_PHASES = Object.freeze({
  closeEnd: 0.35,
  holdEnd: 0.55,
});

export const TALK_AMPLITUDE_THRESHOLDS = Object.freeze({
  small: 0.18,
  wide: 0.60,
});

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object') return value;
  if (seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

export const CANONICAL_EXPRESSION_PRESETS = deepFreeze({
  neutral: {
    label: '01 NEUTRAL',
    zh: '常态',
    eyelids: {
      open01: 1.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'straight_wing',
    },
    brows: {
      L: { raiseV: 0, tiltDeg: 0 },
      R: { raiseV: 0, tiltDeg: 0 },
    },
    mouth: 'neutral',
    overlays: { cheekFlush01: 0.0, eyeGlow01: 0.0 },
  },
  blink_half: {
    label: '02 BLINK HALF',
    zh: '眨眼半闭',
    eyelids: {
      open01: 0.5,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'straight_wing',
    },
    brows: {
      L: { raiseV: 0, tiltDeg: 0 },
      R: { raiseV: 0, tiltDeg: 0 },
    },
    mouth: 'neutral',
    overlays: { cheekFlush01: 0.0, eyeGlow01: 0.0 },
  },
  blink_closed: {
    label: '03 BLINK CLOSED',
    zh: '眨眼全闭',
    eyelids: {
      open01: 0.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'closed_flat',
    },
    brows: {
      L: { raiseV: 0, tiltDeg: 0 },
      R: { raiseV: 0, tiltDeg: 0 },
    },
    mouth: 'neutral',
    overlays: { cheekFlush01: 0.0, eyeGlow01: 0.0 },
  },
  happy: {
    label: '04 HAPPY',
    zh: '微笑',
    eyelids: {
      open01: 1.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 1.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'straight_wing',
    },
    brows: {
      L: { raiseV: 1, tiltDeg: -5 },
      R: { raiseV: 1, tiltDeg: -5 },
    },
    mouth: 'smile_warm',
    overlays: { cheekFlush01: 0.36, eyeGlow01: 0.24 },
  },
  smirk: {
    label: '05 SMIRK',
    zh: '挑眉轻笑',
    eyelids: {
      open01: 1.0,
      asymmetry: { L: 0.0, R: -0.5 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [1, 0],
      lashStyle: 'straight_wing',
    },
    brows: {
      L: { raiseV: 1, tiltDeg: -6 },
      R: { raiseV: 0, tiltDeg: 12 },
    },
    mouth: 'smirk_side',
    overlays: { cheekFlush01: 0.10, eyeGlow01: 0.14 },
  },
  determined: {
    label: '06 DETERMINED',
    zh: '专注战意',
    eyelids: {
      open01: 1.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'straight_wing',
    },
    brows: {
      L: { raiseV: 0, tiltDeg: 12 },
      R: { raiseV: 0, tiltDeg: 12 },
    },
    mouth: 'frown_stern',
    overlays: { cheekFlush01: 0.0, eyeGlow01: 0.55 },
  },
  angry: {
    label: '07 ANGRY',
    zh: '怒目',
    eyelids: {
      open01: 0.5,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, -1],
      lashStyle: 'glare_slant',
    },
    brows: {
      L: { raiseV: -1, tiltDeg: 18 },
      R: { raiseV: -1, tiltDeg: 18 },
    },
    mouth: 'grimace_tense',
    overlays: { cheekFlush01: 0.34, eyeGlow01: 0.45 },
  },
  sad: {
    label: '08 SAD',
    zh: '忧郁',
    eyelids: {
      open01: 0.5,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, -1],
      lashStyle: 'droop_soft',
    },
    brows: {
      L: { raiseV: 0, tiltDeg: -16 },
      R: { raiseV: 0, tiltDeg: -16 },
    },
    mouth: 'frown_stern',
    overlays: { cheekFlush01: 0.0, eyeGlow01: 0.0 },
  },
  surprised: {
    label: '09 SURPRISED',
    zh: '惊讶',
    eyelids: {
      open01: 1.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'straight_wing',
    },
    brows: {
      L: { raiseV: 1, tiltDeg: -6 },
      R: { raiseV: 1, tiltDeg: -6 },
    },
    mouth: 'gasp_o',
    overlays: { cheekFlush01: 0.06, eyeGlow01: 0.25 },
  },
  hurt: {
    label: '10 HURT',
    zh: '受击吃痛',
    eyelids: {
      open01: 0.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 1.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'wince_chevron',
    },
    brows: {
      L: { raiseV: -1, tiltDeg: -14 },
      R: { raiseV: -1, tiltDeg: -14 },
    },
    mouth: 'grimace_tense',
    overlays: { cheekFlush01: 0.36, eyeGlow01: 0.0 },
  },
  talking: {
    label: '11 TALKING',
    zh: '对话口型',
    eyelids: {
      open01: 1.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'straight_wing',
    },
    brows: {
      L: { raiseV: 0, tiltDeg: -4 },
      R: { raiseV: 0, tiltDeg: -4 },
    },
    mouth: 'open_talk_wide',
    overlays: { cheekFlush01: 0.0, eyeGlow01: 0.08 },
  },
  sleepy: {
    label: '12 SLEEPY',
    zh: '闭眼休憩',
    eyelids: {
      open01: 0.0,
      asymmetry: { L: 0.0, R: 0.0 },
      lowerLidLift01: 0.0,
      gazeOffsetV: [0, 0],
      lashStyle: 'sleepy_soft',
    },
    brows: {
      L: { raiseV: -1, tiltDeg: -6 },
      R: { raiseV: -1, tiltDeg: -6 },
    },
    mouth: 'calm_rest',
    overlays: { cheekFlush01: 0.16, eyeGlow01: 0.0 },
  },
});

const MOUTH_POSE_SET = new Set(CANONICAL_MOUTH_POSES);
const LASH_STYLE_SET = new Set(CANONICAL_LASH_STYLES);
const VALID_SOCKET_SIDES = new Set(['L', 'R', 'C']);
const VALID_BROW_BONES = new Set(['head', 'brow.L', 'brow.R']);
const VALID_MOUTH_BONES = new Set(['head', 'jaw']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const EMOJI_PATTERN = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_PATTERN = /\s\u00b7|\u00b7\s/;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isIntegerInRange(value, min, max) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function isNumberInRange(value, min, max) {
  return isFiniteNumber(value) && value >= min && value <= max;
}

function isVec3(value) {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    isFiniteNumber(value[0]) &&
    isFiniteNumber(value[1]) &&
    isFiniteNumber(value[2])
  );
}

function isValidBounds(value) {
  if (!isPlainObject(value)) return false;
  if (!isVec3(value.min) || !isVec3(value.max)) return false;
  return (
    value.min[0] <= value.max[0] &&
    value.min[1] <= value.max[1] &&
    value.min[2] <= value.max[2]
  );
}

function isHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_RE.test(value);
}

function normalizeHexOrPassThrough(value, fallback) {
  if (value === undefined) return fallback;
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 0xffffff) {
    return `#${value.toString(16).padStart(6, '0')}`;
  }
  return value;
}

function normalizeZero(n) {
  return Object.is(n, -0) ? 0 : n;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function shutterBucket(open01) {
  if (open01 < 0.25) return 'closed';
  if (open01 < 0.75) return 'half';
  return 'open';
}

function pushIssue(list, code, path, message) {
  list.push({ code, path, message });
}

function clonePreset(preset) {
  return {
    label: preset.label,
    zh: preset.zh,
    eyelids: {
      open01: preset.eyelids.open01,
      asymmetry: { L: preset.eyelids.asymmetry.L, R: preset.eyelids.asymmetry.R },
      lowerLidLift01: preset.eyelids.lowerLidLift01,
      gazeOffsetV: [preset.eyelids.gazeOffsetV[0], preset.eyelids.gazeOffsetV[1]],
      lashStyle: preset.eyelids.lashStyle,
    },
    brows: {
      L: { raiseV: preset.brows.L.raiseV, tiltDeg: preset.brows.L.tiltDeg },
      R: { raiseV: preset.brows.R.raiseV, tiltDeg: preset.brows.R.tiltDeg },
    },
    mouth: preset.mouth,
    overlays: {
      cheekFlush01: preset.overlays.cheekFlush01,
      eyeGlow01: preset.overlays.eyeGlow01,
    },
  };
}

function cloneAllCanonicalPresets() {
  const out = {};
  for (const key of CANONICAL_EXPRESSION_ORDER) {
    out[key] = clonePreset(CANONICAL_EXPRESSION_PRESETS[key]);
  }
  return out;
}

function walkPureDataAndHygiene(node, currentPath, errors, seen) {
  if (typeof node === 'function') {
    pushIssue(
      errors,
      'NON_DATA_FUNCTION_FORBIDDEN',
      currentPath,
      'expressionSpec must be pure JSON-serializable data without functions'
    );
    return;
  }
  if (typeof node === 'string') {
    if (SPACED_MIDDLE_DOT_PATTERN.test(node)) {
      pushIssue(
        errors,
        'SPACED_DOT_FORBIDDEN',
        currentPath,
        'Spaced middle-dot separators are strictly forbidden'
      );
    }
    if (EMOJI_PATTERN.test(node)) {
      pushIssue(
        errors,
        'EMOJI_FORBIDDEN',
        currentPath,
        'Unicode emoji characters are strictly forbidden'
      );
    }
    return;
  }
  if (!node || typeof node !== 'object') return;
  if (seen.has(node)) {
    pushIssue(
      errors,
      'CYCLIC_SPEC_REFERENCE',
      currentPath,
      'expressionSpec must not contain cyclic references'
    );
    return;
  }
  seen.add(node);
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i += 1) {
      walkPureDataAndHygiene(node[i], `${currentPath}[${i}]`, errors, seen);
    }
  } else {
    for (const key of Object.keys(node)) {
      walkPureDataAndHygiene(node[key], `${currentPath}.${key}`, errors, seen);
    }
  }
}

/**
 * Generates quantized integer voxel Y offsets across brow columns with strict
 * `|dy[i] - dy[i - 1]| <= 1` connectivity so angled voxel brows never float.
 *
 *   tiltDeg > 0 -> inner corner drops toward nose bridge (determined / angry)
 *   tiltDeg < 0 -> inner corner lifts / outer corner drops (sad / hurt)
 *
 * @param {number} widthV
 * @param {'L' | 'R'} side
 * @param {number} tiltDeg
 * @returns {number[]}
 */
export function computeBrowColumnOffsetsV(widthV, side, tiltDeg) {
  const width = Math.max(2, Math.round(isFiniteNumber(widthV) ? widthV : 5));
  const shifts = new Array(width).fill(0);
  const clampedTilt = clamp(isFiniteNumber(tiltDeg) ? tiltDeg : 0, -18, 18);
  const absT = Math.abs(clampedTilt);
  if (absT < 4) return shifts;

  const sgn = side === 'L' ? -1 : 1;
  for (let ix = 0; ix < width; ix += 1) {
    const uInner = sgn < 0 ? ix / (width - 1) : (width - 1 - ix) / (width - 1);
    let dy = 0;
    if (absT >= 15) {
      if (uInner >= 0.72) dy = clampedTilt > 0 ? -1 : 1;
      else if (uInner <= 0.28) dy = clampedTilt > 0 ? 1 : -1;
    } else if (absT >= 9) {
      if (uInner >= 0.70) dy = clampedTilt > 0 ? -1 : 0;
      else if (uInner <= 0.30) dy = clampedTilt > 0 ? 0 : -1;
    } else if (uInner <= 0.22) {
      dy = clampedTilt < 0 ? -1 : 0;
    }
    shifts[ix] = dy;
  }

  for (let ix = 1; ix < width; ix += 1) {
    const diff = shifts[ix] - shifts[ix - 1];
    if (diff > 1) shifts[ix] = shifts[ix - 1] + 1;
    else if (diff < -1) shifts[ix] = shifts[ix - 1] - 1;
  }
  return shifts;
}

/**
 * Evaluates the multiplicative blink shutter curve for normalized phase [0..1]:
 *   - [0.00, 0.35): closing smoothly from 1 -> 0
 *   - [0.35, 0.55]: sealed hold at 0
 *   - (0.55, 1.00]: opening smoothly from 0 -> 1
 * Returns 1 when `blinkPhase01` is null, undefined, or outside [0, 1].
 *
 * @param {number | null | undefined} blinkPhase01
 * @returns {number}
 */
export function evaluateBlinkMultiplier(blinkPhase01) {
  if (!isFiniteNumber(blinkPhase01) || blinkPhase01 < 0 || blinkPhase01 > 1) {
    return 1.0;
  }
  if (blinkPhase01 < BLINK_CURVE_PHASES.closeEnd) {
    return clamp(1 - blinkPhase01 / BLINK_CURVE_PHASES.closeEnd, 0, 1);
  }
  if (blinkPhase01 <= BLINK_CURVE_PHASES.holdEnd) {
    return 0.0;
  }
  return clamp(
    (blinkPhase01 - BLINK_CURVE_PHASES.holdEnd) / (1 - BLINK_CURVE_PHASES.holdEnd),
    0,
    1
  );
}

/**
 * Fail-closed validator for standalone `expressionSpec` v1 contracts.
 *
 * @param {unknown} spec
 * @returns {{ ok: boolean, errors: Array<{ code: string, path: string, message: string }>, warnings: Array<{ code: string, path: string, message: string }> }}
 */
export function validateExpressionSpec(spec) {
  const errors = [];
  const warnings = [];

  if (!isPlainObject(spec)) {
    pushIssue(errors, 'INVALID_SPEC_ROOT', 'spec', 'expressionSpec must be a plain object');
    return { ok: false, errors, warnings };
  }

  // Enforce strict decoupling from eyeSockets[] and motionFit
  for (const forbiddenKey of ['eyeSockets', 'motionFit', 'motionProfile']) {
    if (Object.prototype.hasOwnProperty.call(spec, forbiddenKey)) {
      pushIssue(
        errors,
        'COUPLED_FORBIDDEN_FIELD',
        `spec.${forbiddenKey}`,
        `expressionSpec must remain strictly decoupled from ${forbiddenKey}`
      );
    }
  }

  // Pure JSON data + character hygiene check
  walkPureDataAndHygiene(spec, 'spec', errors, new WeakSet());

  if (spec.version !== EXPRESSION_CONTRACT_VERSION) {
    pushIssue(
      errors,
      'UNSUPPORTED_VERSION',
      'spec.version',
      `version must equal ${EXPRESSION_CONTRACT_VERSION}`
    );
  }

  if (spec.rigTarget !== EXPRESSION_RIG_TARGET) {
    pushIssue(
      errors,
      'INVALID_RIG_TARGET',
      'spec.rigTarget',
      `rigTarget must equal '${EXPRESSION_RIG_TARGET}'`
    );
  }

  if (!isNumberInRange(spec.voxelSizeMeters, 0.005, 0.020)) {
    pushIssue(
      errors,
      'VOXEL_SIZE_OUT_OF_RANGE',
      'spec.voxelSizeMeters',
      'voxelSizeMeters must be a finite number in [0.005, 0.020]'
    );
  } else if (spec.voxelSizeMeters > 0.012 + 1e-9) {
    pushIssue(
      warnings,
      'VOXEL_SIZE_ABOVE_TIER_B',
      'spec.voxelSizeMeters',
      'Approved humanoid craft tiers are Tier C (0.010m) and Tier B (0.012m)'
    );
  }

  if (!isPlainObject(spec.channels)) {
    pushIssue(errors, 'MISSING_CHANNELS', 'spec.channels', 'channels object is required');
  } else {
    validateEyelidsChannel(spec.channels.eyelids, errors, warnings);
    validateBrowsChannel(spec.channels.brows, errors);
    validateMouthChannel(spec.channels.mouth, errors);
    validateOverlaysChannel(spec.channels.overlays, errors);
  }

  const allowedMouthPoses =
    isPlainObject(spec.channels) &&
    isPlainObject(spec.channels.mouth) &&
    Array.isArray(spec.channels.mouth.poses)
      ? new Set(spec.channels.mouth.poses)
      : MOUTH_POSE_SET;

  validatePresets(spec.presets, allowedMouthPoses, errors);

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}

function validateEyelidsChannel(eyelids, errors, warnings) {
  if (!isPlainObject(eyelids)) {
    pushIssue(errors, 'MISSING_EYELIDS', 'spec.channels.eyelids', 'eyelids channel is required');
    return;
  }

  if (!Array.isArray(eyelids.socketRefs) || eyelids.socketRefs.length === 0) {
    pushIssue(
      errors,
      'INVALID_SOCKET_REFS',
      'spec.channels.eyelids.socketRefs',
      'socketRefs must be a non-empty array of eye side strings'
    );
  } else {
    const seenSides = new Set();
    for (let i = 0; i < eyelids.socketRefs.length; i += 1) {
      const side = eyelids.socketRefs[i];
      if (!VALID_SOCKET_SIDES.has(side) || seenSides.has(side)) {
        pushIssue(
          errors,
          'INVALID_SOCKET_REFS',
          `spec.channels.eyelids.socketRefs[${i}]`,
          `Invalid or duplicate socketRef '${String(side)}'`
        );
      }
      seenSides.add(side);
    }
  }

  const widthOk = isIntegerInRange(eyelids.eyeWidthV, 1, 8);
  const heightOk = isIntegerInRange(eyelids.eyeHeightV, 1, 4);
  if (!widthOk || !heightOk) {
    pushIssue(
      errors,
      'INVALID_EYE_DIMENSIONS',
      'spec.channels.eyelids',
      'eyeWidthV must be integer in [1, 8] and eyeHeightV must be integer in [1, 4]'
    );
  } else {
    if (eyelids.eyeWidthV >= 5 && eyelids.eyeHeightV >= 4) {
      pushIssue(
        errors,
        'FORBIDDEN_OVERSIZED_DISNEY_EYE',
        'spec.channels.eyelids',
        'Oversized 5x4+ round cartoon eyes are strictly forbidden; use Rev C3 4x2 RPG eyes'
      );
    } else if (eyelids.eyeWidthV !== 4 || eyelids.eyeHeightV !== 2) {
      pushIssue(
        warnings,
        'NON_REV_C3_EYE_GRID',
        'spec.channels.eyelids',
        'Approved Rev C3 humanoid eye grid is 4x2 (eyeWidthV=4, eyeHeightV=2)'
      );
    }
  }

  if (eyelids.recessDepthV !== 1) {
    pushIssue(
      errors,
      'INVALID_RECESS_DEPTH',
      'spec.channels.eyelids.recessDepthV',
      'recessDepthV must equal 1 (1-voxel Option B socket; 0 flat stickers and 2v skull pits are forbidden)'
    );
  }

  if (!isNumberInRange(eyelids.open01, 0, 1)) {
    pushIssue(errors, 'OUT_OF_RANGE', 'spec.channels.eyelids.open01', 'open01 must be in [0, 1]');
  }

  if (
    !isPlainObject(eyelids.asymmetry) ||
    !isNumberInRange(eyelids.asymmetry.L, -1, 1) ||
    !isNumberInRange(eyelids.asymmetry.R, -1, 1)
  ) {
    pushIssue(
      errors,
      'OUT_OF_RANGE',
      'spec.channels.eyelids.asymmetry',
      'asymmetry.L and asymmetry.R must be finite numbers in [-1, 1]'
    );
  }

  if (!isNumberInRange(eyelids.lowerLidLift01, 0, 1)) {
    pushIssue(
      errors,
      'OUT_OF_RANGE',
      'spec.channels.eyelids.lowerLidLift01',
      'lowerLidLift01 must be in [0, 1]'
    );
  }

  if (
    !Array.isArray(eyelids.gazeOffsetV) ||
    eyelids.gazeOffsetV.length !== 2 ||
    !isIntegerInRange(eyelids.gazeOffsetV[0], -1, 1) ||
    !isIntegerInRange(eyelids.gazeOffsetV[1], -1, 1)
  ) {
    pushIssue(
      errors,
      'OUT_OF_RANGE',
      'spec.channels.eyelids.gazeOffsetV',
      'gazeOffsetV must be [dx, dy] with integer values in [-1, 1]'
    );
  }

  if (eyelids.shutterMode !== EXPRESSION_SHUTTER_MODE) {
    pushIssue(
      errors,
      'INVALID_SHUTTER_MODE',
      'spec.channels.eyelids.shutterMode',
      `shutterMode must equal '${EXPRESSION_SHUTTER_MODE}'`
    );
  }

  if (!isHexColor(eyelids.lashHex)) {
    pushIssue(
      errors,
      'INVALID_HEX_COLOR',
      'spec.channels.eyelids.lashHex',
      'lashHex must be a #rrggbb color string'
    );
  }

  if (!isHexColor(eyelids.eyelidHex)) {
    pushIssue(
      errors,
      'INVALID_HEX_COLOR',
      'spec.channels.eyelids.eyelidHex',
      'eyelidHex must be a #rrggbb color string'
    );
  }

  if (!LASH_STYLE_SET.has(eyelids.lashStyle)) {
    pushIssue(
      errors,
      'INVALID_LASH_STYLE',
      'spec.channels.eyelids.lashStyle',
      `lashStyle must be one of: ${CANONICAL_LASH_STYLES.join(', ')}`
    );
  }
}

function validateBrowsChannel(brows, errors) {
  if (!isPlainObject(brows)) {
    pushIssue(errors, 'MISSING_BROWS', 'spec.channels.brows', 'brows channel is required');
    return;
  }

  if (brows.bone !== 'head') {
    pushIssue(
      errors,
      'INVALID_BROW_BONE',
      'spec.channels.brows.bone',
      "brows.bone must equal 'head'"
    );
  }

  if (
    !isPlainObject(brows.restOffset) ||
    !isIntegerInRange(brows.restOffset.raiseV, -1, 1) ||
    !isNumberInRange(brows.restOffset.tiltDeg, -18, 18)
  ) {
    pushIssue(
      errors,
      'OUT_OF_RANGE',
      'spec.channels.brows.restOffset',
      'restOffset must provide integer raiseV in [-1, 1] and finite tiltDeg in [-18, 18]'
    );
  }

  if (
    typeof brows.quantizeConnectivity !== 'string' ||
    brows.quantizeConnectivity.trim().length === 0 ||
    brows.quantizeConnectivity === 'none' ||
    brows.quantizeConnectivity === 'unconstrained'
  ) {
    pushIssue(
      errors,
      'INVALID_BROW_CONNECTIVITY',
      'spec.channels.brows.quantizeConnectivity',
      "quantizeConnectivity must declare adjacent |deltaY| <= 1 enforcement (e.g. 'adjacent_dy_le_1')"
    );
  }

  if (!Array.isArray(brows.parts) || brows.parts.length !== 2) {
    pushIssue(
      errors,
      'INVALID_BROW_PARTS',
      'spec.channels.brows.parts',
      'brows.parts must contain exactly 2 entries for sides L and R'
    );
    return;
  }

  const seenIds = new Set();
  const seenSides = new Set();

  for (let i = 0; i < brows.parts.length; i += 1) {
    const part = brows.parts[i];
    const p = `spec.channels.brows.parts[${i}]`;
    if (!isPlainObject(part)) {
      pushIssue(errors, 'INVALID_BROW_PARTS', p, 'brow part must be an object');
      continue;
    }

    if (typeof part.id !== 'string' || part.id.trim().length === 0 || seenIds.has(part.id)) {
      pushIssue(errors, 'INVALID_BROW_PARTS', `${p}.id`, 'brow part id must be a unique non-empty string');
    } else {
      seenIds.add(part.id);
    }

    if (part.side !== 'L' && part.side !== 'R') {
      pushIssue(errors, 'INVALID_BROW_PARTS', `${p}.side`, "brow part side must be 'L' or 'R'");
    } else if (seenSides.has(part.side)) {
      pushIssue(errors, 'INVALID_BROW_PARTS', `${p}.side`, `duplicate brow side '${part.side}'`);
    } else {
      seenSides.add(part.side);
    }

    if (!VALID_BROW_BONES.has(part.bone)) {
      pushIssue(
        errors,
        'INVALID_BROW_BONE',
        `${p}.bone`,
        "brow part bone must be 'head', 'brow.L', or 'brow.R'"
      );
    }

    if (!isVec3(part.anchor)) {
      pushIssue(errors, 'INVALID_BOUNDS', `${p}.anchor`, 'brow anchor must be a finite [x, y, z] tuple');
    }

    if (!isValidBounds(part.bounds)) {
      pushIssue(errors, 'INVALID_BOUNDS', `${p}.bounds`, 'brow bounds must have finite min <= max');
    }

    if (!isIntegerInRange(part.widthV, 2, 10)) {
      pushIssue(errors, 'OUT_OF_RANGE', `${p}.widthV`, 'widthV must be an integer in [2, 10]');
    }

    if (!isIntegerInRange(part.thicknessV, 1, 4)) {
      pushIssue(errors, 'OUT_OF_RANGE', `${p}.thicknessV`, 'thicknessV must be an integer in [1, 4]');
    }

    if (!Number.isInteger(part.reliefZ) || part.reliefZ < 0) {
      pushIssue(errors, 'OUT_OF_RANGE', `${p}.reliefZ`, 'reliefZ must be a non-negative integer');
    } else if (part.reliefZ > 2) {
      pushIssue(
        errors,
        'BROW_RELIEF_OVERHANG',
        `${p}.reliefZ`,
        'reliefZ > 2 creates skull-ridge overhang and is forbidden'
      );
    }

    if (!isHexColor(part.hex)) {
      pushIssue(errors, 'INVALID_HEX_COLOR', `${p}.hex`, 'brow hex must be a #rrggbb color string');
    }

    if (!isIntegerInRange(part.raiseV, -1, 1)) {
      pushIssue(errors, 'OUT_OF_RANGE', `${p}.raiseV`, 'raiseV must be an integer in [-1, 1]');
    }

    if (!isNumberInRange(part.tiltDeg, -18, 18)) {
      pushIssue(errors, 'OUT_OF_RANGE', `${p}.tiltDeg`, 'tiltDeg must be a finite number in [-18, 18]');
    }

    if (part.columnOffsetsV !== undefined) {
      if (
        !Array.isArray(part.columnOffsetsV) ||
        part.columnOffsetsV.length === 0 ||
        !part.columnOffsetsV.every((v) => Number.isInteger(v))
      ) {
        pushIssue(
          errors,
          'BROW_CONNECTIVITY_VIOLATION',
          `${p}.columnOffsetsV`,
          'columnOffsetsV must be a non-empty array of integer Y offsets'
        );
      } else {
        for (let c = 1; c < part.columnOffsetsV.length; c += 1) {
          if (Math.abs(part.columnOffsetsV[c] - part.columnOffsetsV[c - 1]) > 1) {
            pushIssue(
              errors,
              'BROW_CONNECTIVITY_VIOLATION',
              `${p}.columnOffsetsV[${c}]`,
              'Adjacent brow columns must satisfy |deltaY| <= 1 to prevent floating voxel bricks'
            );
          }
        }
      }
    }
  }

  if (!seenSides.has('L') || !seenSides.has('R')) {
    pushIssue(
      errors,
      'INVALID_BROW_PARTS',
      'spec.channels.brows.parts',
      'brows.parts must cover both L and R sides'
    );
  }
}

function validateMouthChannel(mouth, errors) {
  if (!isPlainObject(mouth)) {
    pushIssue(errors, 'MISSING_MOUTH', 'spec.channels.mouth', 'mouth channel is required');
    return;
  }

  if (!VALID_MOUTH_BONES.has(mouth.bone)) {
    pushIssue(
      errors,
      'INVALID_MOUTH_BONE',
      'spec.channels.mouth.bone',
      "mouth.bone must be 'head' or 'jaw'"
    );
  }

  if (!isVec3(mouth.anchor)) {
    pushIssue(
      errors,
      'INVALID_BOUNDS',
      'spec.channels.mouth.anchor',
      'mouth anchor must be a finite [x, y, z] tuple'
    );
  }

  if (!isValidBounds(mouth.bounds)) {
    pushIssue(
      errors,
      'INVALID_BOUNDS',
      'spec.channels.mouth.bounds',
      'mouth bounds must have finite min <= max'
    );
  }

  if (mouth.planeStyle !== EXPRESSION_MOUTH_PLANE_STYLE) {
    pushIssue(
      errors,
      'INVALID_MOUTH_PLANE_STYLE',
      'spec.channels.mouth.planeStyle',
      `planeStyle must equal '${EXPRESSION_MOUTH_PLANE_STYLE}'`
    );
  }

  for (const hexKey of ['lipHex', 'lipCornerHex', 'backingHex', 'teethHex']) {
    if (!isHexColor(mouth[hexKey])) {
      pushIssue(
        errors,
        'INVALID_HEX_COLOR',
        `spec.channels.mouth.${hexKey}`,
        `${hexKey} must be a #rrggbb color string`
      );
    }
  }

  if (typeof mouth.preserveMustache !== 'boolean') {
    pushIssue(
      errors,
      'INVALID_MOUTH_FLAG',
      'spec.channels.mouth.preserveMustache',
      'preserveMustache must be a boolean'
    );
  }

  if (!Array.isArray(mouth.poses) || mouth.poses.length === 0) {
    pushIssue(
      errors,
      'INVALID_MOUTH_POSES',
      'spec.channels.mouth.poses',
      'mouth.poses must be a non-empty array of canonical mouth pose keys'
    );
  } else {
    const seen = new Set();
    for (let i = 0; i < mouth.poses.length; i += 1) {
      const pose = mouth.poses[i];
      if (!MOUTH_POSE_SET.has(pose) || seen.has(pose)) {
        pushIssue(
          errors,
          'INVALID_MOUTH_POSES',
          `spec.channels.mouth.poses[${i}]`,
          `Unknown or duplicate mouth pose '${String(pose)}'`
        );
      }
      seen.add(pose);
    }
    for (const reqPose of CANONICAL_MOUTH_POSES) {
      if (!seen.has(reqPose)) {
        pushIssue(
          errors,
          'MISSING_CANONICAL_MOUTH_POSE',
          'spec.channels.mouth.poses',
          `Missing required canonical mouth pose '${reqPose}'`
        );
      }
    }
    if (!MOUTH_POSE_SET.has(mouth.defaultPose) || !seen.has(mouth.defaultPose)) {
      pushIssue(
        errors,
        'INVALID_DEFAULT_MOUTH_POSE',
        'spec.channels.mouth.defaultPose',
        `defaultPose '${String(mouth.defaultPose)}' must be a declared canonical mouth pose`
      );
    }
  }
}

function validateOverlaysChannel(overlays, errors) {
  if (!isPlainObject(overlays)) {
    pushIssue(errors, 'MISSING_OVERLAYS', 'spec.channels.overlays', 'overlays channel is required');
    return;
  }

  if (!isNumberInRange(overlays.cheekFlush01, 0, 1)) {
    pushIssue(
      errors,
      'OUT_OF_RANGE',
      'spec.channels.overlays.cheekFlush01',
      'cheekFlush01 must be in [0, 1]'
    );
  }

  if (!isHexColor(overlays.cheekFlushHex)) {
    pushIssue(
      errors,
      'INVALID_HEX_COLOR',
      'spec.channels.overlays.cheekFlushHex',
      'cheekFlushHex must be a #rrggbb color string'
    );
  }

  if (overlays.cheekBounds !== null && overlays.cheekBounds !== undefined) {
    if (!isPlainObject(overlays.cheekBounds)) {
      pushIssue(
        errors,
        'INVALID_BOUNDS',
        'spec.channels.overlays.cheekBounds',
        'cheekBounds must be null or an object with L/R bounds'
      );
    } else {
      for (const side of ['L', 'R']) {
        const b = overlays.cheekBounds[side];
        if (b !== null && b !== undefined && !isValidBounds(b)) {
          pushIssue(
            errors,
            'INVALID_BOUNDS',
            `spec.channels.overlays.cheekBounds.${side}`,
            `cheekBounds.${side} must be null or valid { min, max } bounds`
          );
        }
      }
    }
  }

  if (!isNumberInRange(overlays.eyeGlow01, 0, 1)) {
    pushIssue(
      errors,
      'OUT_OF_RANGE',
      'spec.channels.overlays.eyeGlow01',
      'eyeGlow01 must be in [0, 1]'
    );
  }

  if (!isHexColor(overlays.eyeGlowHex)) {
    pushIssue(
      errors,
      'INVALID_HEX_COLOR',
      'spec.channels.overlays.eyeGlowHex',
      'eyeGlowHex must be a #rrggbb color string'
    );
  }
}

function validatePresets(presets, allowedMouthPoses, errors) {
  if (!isPlainObject(presets)) {
    pushIssue(errors, 'MISSING_PRESETS', 'spec.presets', 'presets map is required');
    return;
  }

  for (const reqKey of CANONICAL_EXPRESSION_ORDER) {
    if (!Object.prototype.hasOwnProperty.call(presets, reqKey)) {
      pushIssue(
        errors,
        'MISSING_CANONICAL_PRESET',
        `spec.presets.${reqKey}`,
        `Missing required canonical expression preset '${reqKey}'`
      );
    }
  }

  for (const key of Object.keys(presets)) {
    const preset = presets[key];
    const p = `spec.presets.${key}`;
    if (!isPlainObject(preset)) {
      pushIssue(errors, 'INVALID_PRESET', p, 'preset entry must be a plain object');
      continue;
    }

    if (!isPlainObject(preset.eyelids)) {
      pushIssue(errors, 'INVALID_PRESET', `${p}.eyelids`, 'preset.eyelids is required');
    } else {
      if (!isNumberInRange(preset.eyelids.open01, 0, 1)) {
        pushIssue(errors, 'OUT_OF_RANGE', `${p}.eyelids.open01`, 'open01 must be in [0, 1]');
      }
      if (
        !isPlainObject(preset.eyelids.asymmetry) ||
        !isNumberInRange(preset.eyelids.asymmetry.L, -1, 1) ||
        !isNumberInRange(preset.eyelids.asymmetry.R, -1, 1)
      ) {
        pushIssue(
          errors,
          'OUT_OF_RANGE',
          `${p}.eyelids.asymmetry`,
          'asymmetry.L and asymmetry.R must be in [-1, 1]'
        );
      }
      if (!isNumberInRange(preset.eyelids.lowerLidLift01, 0, 1)) {
        pushIssue(
          errors,
          'OUT_OF_RANGE',
          `${p}.eyelids.lowerLidLift01`,
          'lowerLidLift01 must be in [0, 1]'
        );
      }
      if (
        !Array.isArray(preset.eyelids.gazeOffsetV) ||
        preset.eyelids.gazeOffsetV.length !== 2 ||
        !isIntegerInRange(preset.eyelids.gazeOffsetV[0], -1, 1) ||
        !isIntegerInRange(preset.eyelids.gazeOffsetV[1], -1, 1)
      ) {
        pushIssue(
          errors,
          'OUT_OF_RANGE',
          `${p}.eyelids.gazeOffsetV`,
          'gazeOffsetV must be [dx, dy] integers in [-1, 1]'
        );
      }
      if (!LASH_STYLE_SET.has(preset.eyelids.lashStyle)) {
        pushIssue(
          errors,
          'INVALID_LASH_STYLE',
          `${p}.eyelids.lashStyle`,
          `Invalid lashStyle '${String(preset.eyelids.lashStyle)}'`
        );
      }
    }

    if (!isPlainObject(preset.brows)) {
      pushIssue(errors, 'INVALID_PRESET', `${p}.brows`, 'preset.brows is required');
    } else {
      for (const side of ['L', 'R']) {
        const b = preset.brows[side];
        if (
          !isPlainObject(b) ||
          !isIntegerInRange(b.raiseV, -1, 1) ||
          !isNumberInRange(b.tiltDeg, -18, 18)
        ) {
          pushIssue(
            errors,
            'OUT_OF_RANGE',
            `${p}.brows.${side}`,
            `brows.${side} must have integer raiseV in [-1, 1] and tiltDeg in [-18, 18]`
          );
        }
      }
    }

    if (!MOUTH_POSE_SET.has(preset.mouth) || !allowedMouthPoses.has(preset.mouth)) {
      pushIssue(
        errors,
        'INVALID_PRESET',
        `${p}.mouth`,
        `preset mouth '${String(preset.mouth)}' must be a declared canonical mouth pose`
      );
    }

    if (!isPlainObject(preset.overlays)) {
      pushIssue(errors, 'INVALID_PRESET', `${p}.overlays`, 'preset.overlays is required');
    } else {
      if (!isNumberInRange(preset.overlays.cheekFlush01, 0, 1)) {
        pushIssue(
          errors,
          'OUT_OF_RANGE',
          `${p}.overlays.cheekFlush01`,
          'cheekFlush01 must be in [0, 1]'
        );
      }
      if (!isNumberInRange(preset.overlays.eyeGlow01, 0, 1)) {
        pushIssue(
          errors,
          'OUT_OF_RANGE',
          `${p}.overlays.eyeGlow01`,
          'eyeGlow01 must be in [0, 1]'
        );
      }
    }
  }
}

/**
 * Pure-data cross-engine runtime expression evaluator implementing:
 *   - `setExpression(preset, blend01)`
 *   - `triggerBlink` multiplicative shutter curve (`blinkPhase01`)
 *   - `setTalkAmplitude` lip-sync override (`talkAmplitude01`)
 *
 * Invalid or unknown preset names fall back deterministically to `'neutral'`
 * with `fallbackUsed: true`.
 *
 * @param {object | null | undefined} spec
 * @param {{
 *   preset?: string,
 *   expression?: string,
 *   blend01?: number,
 *   blinkPhase01?: number | null,
 *   talkAmplitude01?: number | null,
 *   talkAmp01?: number | null,
 *   gazeOffsetV?: [number, number] | null,
 * }} [options]
 */
export function resolveExpressionState(spec, options = {}) {
  const opts = isPlainObject(options) ? options : {};
  const rawPresets = isPlainObject(spec?.presets) ? spec.presets : CANONICAL_EXPRESSION_PRESETS;
  const base =
    Object.prototype.hasOwnProperty.call(rawPresets, 'neutral') && isPlainObject(rawPresets.neutral)
      ? rawPresets.neutral
      : CANONICAL_EXPRESSION_PRESETS.neutral;

  const hasExplicitPreset = opts.preset !== undefined || opts.expression !== undefined;
  const requestedPreset = opts.preset !== undefined ? opts.preset : opts.expression;
  const normalizedRequest = hasExplicitPreset ? requestedPreset : 'neutral';

  const isKnownPreset =
    typeof normalizedRequest === 'string' &&
    Object.prototype.hasOwnProperty.call(rawPresets, normalizedRequest) &&
    isPlainObject(rawPresets[normalizedRequest]);

  const resolvedPresetKey = isKnownPreset ? normalizedRequest : 'neutral';
  const fallbackUsed = hasExplicitPreset && !isKnownPreset;
  const target = isKnownPreset ? rawPresets[normalizedRequest] : base;

  const t = isFiniteNumber(opts.blend01) ? clamp(opts.blend01, 0, 1) : 1.0;

  const baseOpen01 = clamp(lerp(base.eyelids.open01, target.eyelids.open01, t), 0, 1);
  const asymL = lerp(base.eyelids.asymmetry.L, target.eyelids.asymmetry.L, t);
  const asymR = lerp(base.eyelids.asymmetry.R, target.eyelids.asymmetry.R, t);
  const preL = clamp(baseOpen01 + asymL, 0, 1);
  const preR = clamp(baseOpen01 + asymR, 0, 1);

  const blinkMultiplier = evaluateBlinkMultiplier(opts.blinkPhase01);
  const open01 = clamp(baseOpen01 * blinkMultiplier, 0, 1);
  const eyeL = clamp(preL * blinkMultiplier, 0, 1);
  const eyeR = clamp(preR * blinkMultiplier, 0, 1);

  const lowerLidLift01 = clamp(
    lerp(base.eyelids.lowerLidLift01, target.eyelids.lowerLidLift01, t),
    0,
    1
  );

  let lashStyle = t >= 0.5 ? target.eyelids.lashStyle : base.eyelids.lashStyle;
  if (blinkMultiplier < 1.0 && open01 < 0.25 && lashStyle === 'straight_wing') {
    lashStyle = 'closed_flat';
  }

  let gazeX;
  let gazeY;
  if (
    Array.isArray(opts.gazeOffsetV) &&
    opts.gazeOffsetV.length === 2 &&
    isFiniteNumber(opts.gazeOffsetV[0]) &&
    isFiniteNumber(opts.gazeOffsetV[1])
  ) {
    gazeX = normalizeZero(clamp(Math.round(opts.gazeOffsetV[0]), -1, 1));
    gazeY = normalizeZero(clamp(Math.round(opts.gazeOffsetV[1]), -1, 1));
  } else {
    gazeX = normalizeZero(
      clamp(Math.round(lerp(base.eyelids.gazeOffsetV[0], target.eyelids.gazeOffsetV[0], t)), -1, 1)
    );
    gazeY = normalizeZero(
      clamp(Math.round(lerp(base.eyelids.gazeOffsetV[1], target.eyelids.gazeOffsetV[1], t)), -1, 1)
    );
  }

  const restOffset = isPlainObject(spec?.channels?.brows?.restOffset)
    ? spec.channels.brows.restOffset
    : { raiseV: 0, tiltDeg: 0 };
  const restRaise = isFiniteNumber(restOffset.raiseV) ? restOffset.raiseV : 0;
  const restTilt = isFiniteNumber(restOffset.tiltDeg) ? restOffset.tiltDeg : 0;

  const browL = {
    raiseV: normalizeZero(
      clamp(Math.round(lerp(base.brows.L.raiseV, target.brows.L.raiseV, t)) + restRaise, -1, 1)
    ),
    tiltDeg: normalizeZero(
      clamp(lerp(base.brows.L.tiltDeg, target.brows.L.tiltDeg, t) + restTilt, -18, 18)
    ),
  };
  const browR = {
    raiseV: normalizeZero(
      clamp(Math.round(lerp(base.brows.R.raiseV, target.brows.R.raiseV, t)) + restRaise, -1, 1)
    ),
    tiltDeg: normalizeZero(
      clamp(lerp(base.brows.R.tiltDeg, target.brows.R.tiltDeg, t) + restTilt, -18, 18)
    ),
  };

  let mouth = t >= 0.5 ? target.mouth : base.mouth;
  let talkOverrideApplied = false;
  const rawTalk = opts.talkAmplitude01 !== undefined ? opts.talkAmplitude01 : opts.talkAmp01;
  if (isFiniteNumber(rawTalk)) {
    const amp = clamp(rawTalk, 0, 1);
    if (amp >= TALK_AMPLITUDE_THRESHOLDS.wide) {
      mouth = 'open_talk_wide';
      talkOverrideApplied = true;
    } else if (amp >= TALK_AMPLITUDE_THRESHOLDS.small) {
      mouth = 'open_talk_small';
      talkOverrideApplied = true;
    }
  }

  const cheekFlush01 = clamp(
    lerp(base.overlays.cheekFlush01, target.overlays.cheekFlush01, t),
    0,
    1
  );
  const eyeGlow01 = clamp(
    lerp(base.overlays.eyeGlow01, target.overlays.eyeGlow01, t),
    0,
    1
  );

  return {
    version: EXPRESSION_CONTRACT_VERSION,
    preset: resolvedPresetKey,
    requestedPreset: normalizedRequest,
    fallbackUsed,
    blend01: t,
    blinkMultiplier,
    eyelids: {
      open01,
      L: eyeL,
      R: eyeR,
      shutterState: shutterBucket(open01),
      shutterStateL: shutterBucket(eyeL),
      shutterStateR: shutterBucket(eyeR),
      lowerLidLift01,
      gazeOffsetV: [gazeX, gazeY],
      lashStyle,
    },
    brows: {
      L: browL,
      R: browR,
    },
    mouth,
    talkOverrideApplied,
    overlays: {
      cheekFlush01,
      eyeGlow01,
    },
  };
}

/**
 * Factory creating a canonical, deeply-frozen Rev C3 humanoid `expressionSpec` v1
 * pure-data object (defaulting to Tier C 0.010m Hero proportions), with optional
 * structured overrides for Tier B (0.012m), bearded NPCs (`preserveMustache`),
 * custom palettes, or custom brow baselines (`restOffset`).
 *
 * @param {object} [overrides]
 */
export function createDefaultHumanoidExpressionSpec(overrides = {}) {
  const ov = isPlainObject(overrides) ? overrides : {};
  const chOv = isPlainObject(ov.channels) ? ov.channels : {};
  const eyeOv = isPlainObject(chOv.eyelids) ? chOv.eyelids : {};
  const browOv = isPlainObject(chOv.brows) ? chOv.brows : {};
  const mouthOv = isPlainObject(chOv.mouth) ? chOv.mouth : {};
  const overlayOv = isPlainObject(chOv.overlays) ? chOv.overlays : {};

  const defaultBrowParts = [
    {
      id: 'brow_L',
      side: 'L',
      bone: 'head',
      anchor: [-0.035, 0.14, 0.10],
      bounds: { min: [-0.06, 0.13, 0.09], max: [-0.01, 0.16, 0.11] },
      widthV: 5,
      thicknessV: 1,
      reliefZ: 0,
      hex: '#382215',
      raiseV: 0,
      tiltDeg: 0,
    },
    {
      id: 'brow_R',
      side: 'R',
      bone: 'head',
      anchor: [0.035, 0.14, 0.10],
      bounds: { min: [0.01, 0.13, 0.09], max: [0.06, 0.16, 0.11] },
      widthV: 5,
      thicknessV: 1,
      reliefZ: 0,
      hex: '#382215',
      raiseV: 0,
      tiltDeg: 0,
    },
  ];

  let mergedBrowParts;
  if (Array.isArray(browOv.parts)) {
    mergedBrowParts = browOv.parts.map((part, idx) => {
      if (!isPlainObject(part)) return part;
      const basePart = defaultBrowParts[idx] || {};
      return {
        ...basePart,
        ...part,
        hex: normalizeHexOrPassThrough(part.hex, basePart.hex),
      };
    });
  } else {
    mergedBrowParts = defaultBrowParts;
  }

  const defaultCheekBounds = {
    L: { min: [-0.06, 0.07, 0.08], max: [-0.01, 0.10, 0.11] },
    R: { min: [0.02, 0.07, 0.08], max: [0.07, 0.10, 0.11] },
  };
  let mergedCheekBounds = defaultCheekBounds;
  if (overlayOv.cheekBounds === null) {
    mergedCheekBounds = null;
  } else if (isPlainObject(overlayOv.cheekBounds)) {
    mergedCheekBounds = {
      L: overlayOv.cheekBounds.L !== undefined ? overlayOv.cheekBounds.L : defaultCheekBounds.L,
      R: overlayOv.cheekBounds.R !== undefined ? overlayOv.cheekBounds.R : defaultCheekBounds.R,
    };
  }

  let mergedPresets = cloneAllCanonicalPresets();
  if (ov.presets !== undefined) {
    if (isPlainObject(ov.presets)) {
      mergedPresets = {
        ...mergedPresets,
        ...ov.presets,
      };
    } else {
      mergedPresets = ov.presets;
    }
  }

  const spec = {
    version: ov.version !== undefined ? ov.version : EXPRESSION_CONTRACT_VERSION,
    rigTarget: ov.rigTarget !== undefined ? ov.rigTarget : EXPRESSION_RIG_TARGET,
    voxelSizeMeters: ov.voxelSizeMeters !== undefined ? ov.voxelSizeMeters : 0.010,
    materialChannelRefs: {
      eyeCornea: { ...EXPRESSION_MATERIAL_CHANNELS.eyeCornea },
      eyelidSkin: { ...EXPRESSION_MATERIAL_CHANNELS.eyelidSkin },
      livingSkin: { ...EXPRESSION_MATERIAL_CHANNELS.livingSkin },
    },
    channels: {
      eyelids: {
        socketRefs: eyeOv.socketRefs !== undefined ? eyeOv.socketRefs : ['L', 'R'],
        eyeWidthV: eyeOv.eyeWidthV !== undefined ? eyeOv.eyeWidthV : 4,
        eyeHeightV: eyeOv.eyeHeightV !== undefined ? eyeOv.eyeHeightV : 2,
        recessDepthV: eyeOv.recessDepthV !== undefined ? eyeOv.recessDepthV : 1,
        open01: eyeOv.open01 !== undefined ? eyeOv.open01 : 1.0,
        asymmetry: isPlainObject(eyeOv.asymmetry)
          ? {
              L: eyeOv.asymmetry.L !== undefined ? eyeOv.asymmetry.L : 0.0,
              R: eyeOv.asymmetry.R !== undefined ? eyeOv.asymmetry.R : 0.0,
            }
          : eyeOv.asymmetry !== undefined
            ? eyeOv.asymmetry
            : { L: 0.0, R: 0.0 },
        lowerLidLift01: eyeOv.lowerLidLift01 !== undefined ? eyeOv.lowerLidLift01 : 0.0,
        gazeOffsetV: eyeOv.gazeOffsetV !== undefined ? eyeOv.gazeOffsetV : [0, 0],
        shutterMode: eyeOv.shutterMode !== undefined ? eyeOv.shutterMode : EXPRESSION_SHUTTER_MODE,
        lashHex: normalizeHexOrPassThrough(eyeOv.lashHex, '#261d18'),
        eyelidHex: normalizeHexOrPassThrough(eyeOv.eyelidHex, '#d8a47c'),
        lashStyle: eyeOv.lashStyle !== undefined ? eyeOv.lashStyle : 'straight_wing',
        ...(eyeOv.voxelHint !== undefined ? { voxelHint: eyeOv.voxelHint } : {}),
      },
      brows: {
        bone: browOv.bone !== undefined ? browOv.bone : 'head',
        restOffset: isPlainObject(browOv.restOffset)
          ? {
              raiseV: browOv.restOffset.raiseV !== undefined ? browOv.restOffset.raiseV : 0,
              tiltDeg: browOv.restOffset.tiltDeg !== undefined ? browOv.restOffset.tiltDeg : 0,
            }
          : browOv.restOffset !== undefined
            ? browOv.restOffset
            : { raiseV: 0, tiltDeg: 0 },
        quantizeConnectivity:
          browOv.quantizeConnectivity !== undefined
            ? browOv.quantizeConnectivity
            : EXPRESSION_BROW_CONNECTIVITY,
        tiltConvention:
          browOv.tiltConvention !== undefined
            ? browOv.tiltConvention
            : EXPRESSION_BROW_TILT_CONVENTION,
        parts: mergedBrowParts,
      },
      mouth: {
        bone: mouthOv.bone !== undefined ? mouthOv.bone : 'head',
        anchor: mouthOv.anchor !== undefined ? mouthOv.anchor : [0.0, 0.05, 0.09],
        bounds:
          mouthOv.bounds !== undefined
            ? mouthOv.bounds
            : { min: [-0.02, 0.04, 0.08], max: [0.03, 0.07, 0.10] },
        planeStyle:
          mouthOv.planeStyle !== undefined ? mouthOv.planeStyle : EXPRESSION_MOUTH_PLANE_STYLE,
        defaultPose: mouthOv.defaultPose !== undefined ? mouthOv.defaultPose : 'neutral',
        lipHex: normalizeHexOrPassThrough(mouthOv.lipHex, '#d69d80'),
        lipCornerHex: normalizeHexOrPassThrough(mouthOv.lipCornerHex, '#c2866b'),
        backingHex: normalizeHexOrPassThrough(mouthOv.backingHex, '#331614'),
        teethHex: normalizeHexOrPassThrough(mouthOv.teethHex, '#dfd6c7'),
        preserveMustache:
          mouthOv.preserveMustache !== undefined ? mouthOv.preserveMustache : false,
        poses: mouthOv.poses !== undefined ? mouthOv.poses : [...CANONICAL_MOUTH_POSES],
      },
      overlays: {
        cheekFlush01: overlayOv.cheekFlush01 !== undefined ? overlayOv.cheekFlush01 : 0.0,
        cheekFlushHex: normalizeHexOrPassThrough(overlayOv.cheekFlushHex, '#df7466'),
        cheekBounds: mergedCheekBounds,
        eyeGlow01: overlayOv.eyeGlow01 !== undefined ? overlayOv.eyeGlow01 : 0.0,
        eyeGlowHex: normalizeHexOrPassThrough(overlayOv.eyeGlowHex, '#a8d8ff'),
      },
    },
    presets: mergedPresets,
    runtimeApi:
      ov.runtimeApi !== undefined
        ? ov.runtimeApi
        : {
            setExpression: 'setExpression(name, blend01 = 1.0)',
            triggerBlink: 'triggerBlink(durationMs = 150)',
            setTalkAmplitude: 'setTalkAmplitude(amp01 = 0.0)',
          },
  };

  // Preserve any explicitly passed extra top-level keys (e.g. for testing decoupling rejection)
  for (const key of Object.keys(ov)) {
    if (!Object.prototype.hasOwnProperty.call(spec, key)) {
      spec[key] = ov[key];
    }
  }

  return deepFreeze(spec);
}
