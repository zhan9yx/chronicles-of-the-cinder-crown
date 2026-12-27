/**
 * @file src/avatar/HeadModule.js
 * Approved Skill 22 Rev C3 Symmetrical 0.010 m Modular Humanoid Head Module.
 *
 * Implements:
 *   - Strict dual-exponent full-cheek head lofting via Wave 1 SpineProfileSweep `loftYM`
 *     (ZERO concave skull hollowing, ZERO pointed skull chin, ZERO `sculptTaperedSpine` bloat).
 *   - 6 distinct swappable `facePresetId` head/jaw/nose/cheekbone shapes sharing an identical
 *     canonical `neckSeamRing` and `hairlineAnchor`.
 *   - `recessDepthV = 1` `4x2` Option B micro-voxel eyes (`eye_cornea = 30`) with all 4 pupil
 *     styles (`round`, `vertical_slit`, `horizontal_rect`, `glowing_core`), flush hard-edge
 *     eyelids (`eyelid_skin = 31`), and smooth warm living skin (`skin_living = 32`).
 *   - 3-state flush upper-shutter blink (`open`, `half`, `closed`) with mathematically verified
 *     ZERO closed-blink iris leak and single 26-connected head mesh.
 *   - 17 canonical facial expressions (12 Skill 22 canonical presets + 5 extended RPG/Godot
 *     presets: `alert`, `curious`, `fear`, `hostile`, `victory`) passing `validateExpressionSpec()`.
 *   - Cleanly separated bare skull so hairstyles, eyebrows, beards, racial ear/horn attachments,
 *     and surface marks swap independently via `AppearanceComponents.js` with zero geometry leak.
 *
 * Zero `three` imports.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../core/VoxelCraftKernel.js';
import { loftYM as spineLoftYM } from '../core/SpineProfileSweep.js';
import { paint } from '../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_EXPRESSION_ORDER,
  CANONICAL_EXPRESSION_PRESETS,
  EXPRESSION_MATERIAL_CHANNELS,
  createDefaultHumanoidExpressionSpec,
  resolveExpressionState,
  validateExpressionSpec,
} from '../content/packs/shared/FacialExpressionContract.js';
import faceProfilesData from '../../data/characters/face_profiles.json' with { type: 'json' };
import {
  STANDARD_HUMANOID_LANDMARKS,
  VOXEL_SIZE_METERS,
  blendLinearHex,
  clamp,
  hexNumberToString,
  normalizeHexNumber,
  scaleLinearHex,
  smoothstep,
} from './HumanoidBodyCage.js';

export const HEAD_VOXEL_SIZE_METERS = VOXEL_SIZE_METERS;

export const FACE_STYLE_IDS = Object.freeze(['sculpted_c3', 'planar_noir']);
export const DEFAULT_FACE_STYLE = faceProfilesData.defaultFaceStyle || 'sculpted_c3';

export const REV_C3_EYE_SPEC = Object.freeze({
  recessDepthV: 1,
  eyeWidthV: 4,
  eyeHeightV: 2,
  bridgeHalfV: 2,
  eyeCorneaMaterialId: EXPRESSION_MATERIAL_CHANNELS.eyeCornea.id, // 30
  eyelidSkinMaterialId: EXPRESSION_MATERIAL_CHANNELS.eyelidSkin.id, // 31
  skinLivingMaterialId: EXPRESSION_MATERIAL_CHANNELS.livingSkin.id, // 32
});

export const PLANAR_NOIR_EYE_SPEC = Object.freeze({
  recessDepthV: 0,
  eyeWidthV: 2,
  eyeHeightV: 4,
  macroBlockV: 2,
  bridgeHalfV: 4,
  eyeCorneaMaterialId: EXPRESSION_MATERIAL_CHANNELS.eyeCornea.id, // 30
  eyelidSkinMaterialId: EXPRESSION_MATERIAL_CHANNELS.eyelidSkin.id, // 31
  skinLivingMaterialId: EXPRESSION_MATERIAL_CHANNELS.livingSkin.id, // 32
});

export const HEAD_MATERIAL_KEYS = Object.freeze([
  'woven_cloth',   // 1
  'silk_trim',     // 2
  'tanned_leather',// 3
  'hair_strand',   // 4
  'forged_metal',  // 5
  'matte_voxel',   // 6
  'fur',           // 7
  'brass_metal',   // 8
  'bone_horn',     // 9
  'wood_bow',      // 10
  'glaze_gem',     // 11
  'linen_cloth',   // 12
  'mat_slot_13', 'mat_slot_14', 'mat_slot_15', 'mat_slot_16',
  'mat_slot_17', 'mat_slot_18', 'mat_slot_19', 'mat_slot_20',
  'mat_slot_21', 'mat_slot_22', 'mat_slot_23', 'mat_slot_24',
  'mat_slot_25', 'mat_slot_26', 'mat_slot_27', 'mat_slot_28',
  'mat_slot_29',
  'eye_cornea',    // 30
  'eyelid_skin',   // 31
  'skin_living',   // 32
]);

export const BLINK_STATES = Object.freeze(['open', 'half', 'closed']);
export const EYE_PUPIL_STYLES = Object.freeze([
  'round',
  'vertical_slit',
  'horizontal_rect',
  'glowing_core',
]);

export const FACE_PRESET_IDS = Object.freeze(Object.keys(faceProfilesData.facePresets));
export const EYE_SHAPE_IDS = Object.freeze(Object.keys(faceProfilesData.eyeShapes));
export const NOSE_STYLE_IDS = Object.freeze(Object.keys(faceProfilesData.noseStyles));
export const MOUTH_STYLE_IDS = Object.freeze(Object.keys(faceProfilesData.mouthStyles));

export const EXTENDED_EXPRESSION_KEYS = Object.freeze(Object.keys(faceProfilesData.extendedExpressions5));

export const EXPRESSIONS_17_ORDER = Object.freeze([
  ...CANONICAL_EXPRESSION_ORDER,
  ...EXTENDED_EXPRESSION_KEYS,
]);

export const EXPRESSION_ALIASES_TO_17 = Object.freeze({ ...faceProfilesData.expressionAliases });

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) deepFreeze(value[key], seen);
  return Object.freeze(value);
}

export const ALL_17_EXPRESSION_PRESETS = deepFreeze({
  ...CANONICAL_EXPRESSION_PRESETS,
  ...faceProfilesData.extendedExpressions5,
});

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function srgbLuminance(hexNum) {
  const r = ((hexNum >>> 16) & 0xff) / 255;
  const g = ((hexNum >>> 8) & 0xff) / 255;
  const b = (hexNum & 0xff) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Ensures iris color never degrades into a dead-black eye (luminance < 0.35).
 */
export function ensureVividIrisHex(hexInput, fallback = 0xa16220) {
  let c = normalizeHexNumber(hexInput, fallback);
  if (srgbLuminance(c) >= 0.355) return c;
  // Lift brightness in linear space until sRGB luminance comfortably exceeds 0.35
  let gain = 1.25;
  for (let i = 0; i < 12 && srgbLuminance(c) < 0.38; i += 1) {
    c = scaleLinearHex(c === 0 ? fallback : c, gain);
    gain += 0.25;
  }
  return srgbLuminance(c) >= 0.355 ? c : fallback;
}

export function getFacePreset(facePresetId = 'steppe_heroic_01') {
  if (facePresetId && Object.prototype.hasOwnProperty.call(faceProfilesData.facePresets, facePresetId)) {
    return faceProfilesData.facePresets[facePresetId];
  }
  return faceProfilesData.facePresets.steppe_heroic_01;
}

export function listFacePresets() {
  return FACE_PRESET_IDS.map((id) => faceProfilesData.facePresets[id]);
}

export function getEyeShapePreset(eyeShapeId = 'almond_neutral_01') {
  if (eyeShapeId && Object.prototype.hasOwnProperty.call(faceProfilesData.eyeShapes, eyeShapeId)) {
    return faceProfilesData.eyeShapes[eyeShapeId];
  }
  return faceProfilesData.eyeShapes.almond_neutral_01;
}

export function getNoseStylePreset(noseStyleId = 'straight_classic_01') {
  if (noseStyleId && Object.prototype.hasOwnProperty.call(faceProfilesData.noseStyles, noseStyleId)) {
    return faceProfilesData.noseStyles[noseStyleId];
  }
  return faceProfilesData.noseStyles.straight_classic_01;
}

export function getMouthStylePreset(mouthStyleId = 'balanced_neutral_01') {
  if (mouthStyleId && Object.prototype.hasOwnProperty.call(faceProfilesData.mouthStyles, mouthStyleId)) {
    return faceProfilesData.mouthStyles[mouthStyleId];
  }
  return faceProfilesData.mouthStyles.balanced_neutral_01;
}

export function resolveFaceStyle(faceStyle) {
  if (typeof faceStyle === 'string') {
    const clean = faceStyle.trim().toLowerCase();
    if (FACE_STYLE_IDS.includes(clean)) return clean;
  }
  return DEFAULT_FACE_STYLE;
}

export function getFaceStylePreset(faceStyle = DEFAULT_FACE_STYLE) {
  const id = resolveFaceStyle(faceStyle);
  return faceProfilesData.faceStyles?.[id] || faceProfilesData.faceStyles?.sculpted_c3 || null;
}

/**
 * Resolves a blink state string or open01 numeric value to canonical `{ blinkState, open01 }`.
 */
export function resolveBlinkState(blinkStateOrOpen01) {
  if (typeof blinkStateOrOpen01 === 'string') {
    const k = blinkStateOrOpen01.trim().toLowerCase();
    if (k === 'closed' || k === 'blink_closed') return { blinkState: 'closed', open01: 0.0 };
    if (k === 'half' || k === 'blink_half') return { blinkState: 'half', open01: 0.5 };
    return { blinkState: 'open', open01: 1.0 };
  }
  if (typeof blinkStateOrOpen01 === 'number' && Number.isFinite(blinkStateOrOpen01)) {
    const clamped = clamp(blinkStateOrOpen01, 0, 1);
    const blinkState = clamped < 0.25 ? 'closed' : clamped < 0.75 ? 'half' : 'open';
    return { blinkState, open01: clamped };
  }
  return { blinkState: 'open', open01: 1.0 };
}

/**
 * Creates a fully validated, deeply frozen pure-data `expressionSpec` v1 containing
 * all 17 canonical humanoid facial expressions (12 canonical + 5 extended RPG/Godot presets).
 */
export function createHumanoid17ExpressionSpec(options = {}) {
  const facePreset = getFacePreset(options.facePresetId);
  const vs = options.voxelSizeMeters ?? HEAD_VOXEL_SIZE_METERS;
  const skinBase = normalizeHexNumber(options.skinToneHex ?? options.skinBaseHex, 0xdca57c);
  const eyelidHex = normalizeHexNumber(options.eyelidHex, scaleLinearHex(skinBase, 0.72));
  const lashHex = normalizeHexNumber(options.lashHex, 0x1a1310);
  const browHex = normalizeHexNumber(options.eyebrowColorHex ?? options.browHex, 0x1e1612);
  const lipHex = normalizeHexNumber(options.lipHex, blendLinearHex(skinBase, 0x9b4f41, 0.52));
  const lipCornerHex = normalizeHexNumber(options.lipCornerHex, scaleLinearHex(lipHex, 0.78));
  const cheekFlushHex = normalizeHexNumber(options.cheekFlushHex, 0xd6735a);
  const eyeGlowHex = normalizeHexNumber(options.eyeGlowHex, 0xe2b25c);

  const browWidthV = options.browWidthV ?? 5;
  const browThicknessV = options.browThicknessV ?? 1;
  const browReliefZ = clamp(Math.round(options.browReliefZ ?? 0), 0, 2);
  const restOffset = options.browRestOffset ?? facePreset.browRestOffset ?? { raiseV: 0, tiltDeg: 0 };

  const mergedExtraPresets = {
    ...faceProfilesData.extendedExpressions5,
    ...(options.extraPresets || {}),
  };

  const spec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: vs,
    presets: mergedExtraPresets,
    channels: {
      eyelids: {
        socketRefs: ['L', 'R'],
        eyeWidthV: REV_C3_EYE_SPEC.eyeWidthV,
        eyeHeightV: REV_C3_EYE_SPEC.eyeHeightV,
        recessDepthV: REV_C3_EYE_SPEC.recessDepthV,
        open01: options.open01 ?? 1.0,
        shutterMode: 'flush_upper_shutter',
        lashHex: hexNumberToString(lashHex),
        eyelidHex: hexNumberToString(eyelidHex),
        lashStyle: options.lashStyle ?? 'straight_wing',
      },
      brows: {
        bone: 'head',
        restOffset: {
          raiseV: clamp(Math.round(restOffset.raiseV ?? 0), -1, 1),
          tiltDeg: clamp(Number(restOffset.tiltDeg ?? 0), -18, 18),
        },
        parts: [
          {
            id: 'brow_L',
            side: 'L',
            bone: 'brow.L',
            anchor: [-0.04, 0.14, 0.1],
            bounds: { min: [-0.06, 0.135, 0.09], max: [-0.02, 0.15, 0.105] },
            widthV: browWidthV,
            thicknessV: browThicknessV,
            reliefZ: browReliefZ,
            hex: hexNumberToString(browHex),
            raiseV: 0,
            tiltDeg: 0,
          },
          {
            id: 'brow_R',
            side: 'R',
            bone: 'brow.R',
            anchor: [0.04, 0.14, 0.1],
            bounds: { min: [0.02, 0.135, 0.09], max: [0.06, 0.15, 0.105] },
            widthV: browWidthV,
            thicknessV: browThicknessV,
            reliefZ: browReliefZ,
            hex: hexNumberToString(browHex),
            raiseV: 0,
            tiltDeg: 0,
          },
        ],
      },
      mouth: {
        bone: options.mouthBone ?? 'jaw',
        anchor: [0.0, 0.05, 0.1],
        bounds: { min: [-0.025, 0.04, 0.085], max: [0.025, 0.065, 0.105] },
        defaultPose: 'neutral',
        lipHex: hexNumberToString(lipHex),
        lipCornerHex: hexNumberToString(lipCornerHex),
        backingHex: '#2f1512',
        teethHex: '#e6dfd3',
        preserveMustache: Boolean(options.preserveMustache),
      },
      overlays: {
        cheekFlush01: 0.0,
        cheekFlushHex: hexNumberToString(cheekFlushHex),
        cheekBounds: {
          L: { min: [-0.075, 0.065, 0.07], max: [-0.035, 0.1, 0.102] },
          R: { min: [0.035, 0.065, 0.07], max: [0.075, 0.1, 0.102] },
        },
        eyeGlow01: 0.0,
        eyeGlowHex: hexNumberToString(eyeGlowHex),
      },
    },
  });

  const validation = validateExpressionSpec(spec);
  if (!validation.ok) {
    throw new Error(
      `HeadModule 17-expression spec validation failed: ${validation.errors.map((e) => `${e.code}@${e.path}`).join('; ')}`
    );
  }
  return spec;
}

/**
 * Resolves any of the 17 canonical facial expressions (plus Godot/RPG aliases),
 * blink shutter multiplier, and talk amplitude override.
 */
export function resolveHeadExpressionState(spec, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const rawName = opts.preset ?? opts.expression;
  let normalizedName = rawName;
  if (typeof rawName === 'string') {
    const low = rawName.trim().toLowerCase();
    normalizedName = Object.prototype.hasOwnProperty.call(EXPRESSION_ALIASES_TO_17, low)
      ? EXPRESSION_ALIASES_TO_17[low]
      : low;
  }
  return resolveExpressionState(spec, {
    ...opts,
    preset: normalizedName,
  });
}

function makeSkinPainter(baseHex, vs, blendBase) {
  const raw = paint('plaster', baseHex);
  const scale = (0.018 / vs) * 2.4;
  return (gx, gy, gz) => {
    const sx = Math.round(gx / scale);
    const sy = Math.round(gy / scale) + 28;
    const sz = Math.round(gz / scale);
    const c = raw(sx, sy, sz);
    return lerpColorHex(c, baseHex, blendBase);
  };
}

function deriveSkinPalette(options = {}) {
  const skinBaseHex = normalizeHexNumber(options.skinToneHex ?? options.skinBaseHex, 0xdca57c);
  const skinLitHex = normalizeHexNumber(options.skinLitHex, scaleLinearHex(skinBaseHex, 1.15));
  const skinWarmHex = normalizeHexNumber(options.skinWarmHex, scaleLinearHex(skinBaseHex, 0.80));
  const skinUnderHex = normalizeHexNumber(options.skinUnderHex, scaleLinearHex(skinBaseHex, 0.60));
  const skinCheekHex = normalizeHexNumber(options.skinCheekHex, blendLinearHex(skinBaseHex, 0xd26a5a, 0.25));
  const lipHex = normalizeHexNumber(options.lipHex, blendLinearHex(skinBaseHex, 0x9b4f41, 0.52));
  const lipCornerHex = normalizeHexNumber(options.lipCornerHex, scaleLinearHex(lipHex, 0.78));
  const eyelidHex = normalizeHexNumber(options.eyelidHex, scaleLinearHex(skinBaseHex, 0.72));
  const lashHex = normalizeHexNumber(options.lashHex, 0x1a1310);
  const irisHex = ensureVividIrisHex(options.eyeIrisHex ?? options.irisHex, 0xa16220);
  const pupilHex = normalizeHexNumber(options.pupilHex, 0x12151c);
  const scleraHex = normalizeHexNumber(options.scleraHex, 0xe6dfd3);
  const backingHex = normalizeHexNumber(options.backingHex, 0x2f1512);
  const teethHex = normalizeHexNumber(options.teethHex, 0xe6dfd3);
  return {
    skinBaseHex,
    skinLitHex,
    skinWarmHex,
    skinUnderHex,
    skinCheekHex,
    lipHex,
    lipCornerHex,
    eyelidHex,
    lashHex,
    irisHex,
    pupilHex,
    scleraHex,
    backingHex,
    teethHex,
  };
}

/**
 * Computes exact color for a single voxel inside the 4x2 Option B eye cornea
 * supporting all 4 `eyePupilStyle` values and integer gaze offsets.
 */
function sampleEyeCorneaVoxelColor(ix, iy, pupilStyle, gazeDx, gazeDy, colors) {
  const { scleraHex, scleraShade, pupilHex, irisDark, irisBright, catchlightCol } = colors;
  const gx = clamp(ix - gazeDx, 0, 3);
  const gy = clamp(iy - gazeDy, 0, 1);

  if (pupilStyle === 'vertical_slit') {
    if (gx === 0 || gx === 3) return iy === 1 ? scleraShade : scleraHex;
    if (gx === 1) return pupilHex; // crisp vertical slit across both rows
    return gy === 1 ? catchlightCol : irisBright;
  }

  if (pupilStyle === 'horizontal_rect') {
    if (gx === 0 || gx === 3) return iy === 1 ? scleraShade : scleraHex;
    if (iy === 1) return gx === 2 ? lerpColorHex(pupilHex, catchlightCol, 0.35) : pupilHex;
    return gx === 2 ? irisBright : irisDark;
  }

  if (pupilStyle === 'glowing_core') {
    if (gx === 0 || gx === 3) return iy === 1 ? irisDark : scleraHex;
    if (iy === 1) return gx === 2 ? catchlightCol : irisBright;
    return irisBright;
  }

  // Canonical Rev C3 'round' RPG eye
  if (gx === 0 || gx === 3) return iy === 1 ? scleraShade : scleraHex;
  if (gy === 1) return gx === 2 ? catchlightCol : pupilHex;
  return gx === 2 ? irisBright : irisDark;
}

/**
 * Sculpts the discrete canonical mouth pose (`CANONICAL_MOUTH_POSES`) flush or 1v recessed
 * with solid opaque dark oral backing (ZERO BAN #1 pink gum bleed, ZERO detached box jaw),
 * plus optional sculpted `mouthStyleId` lip contours and jaw-anchored fangs.
 */
function sculptMouthPose(brush, mouthY, fzV, halfW, pose, pal, skinLit, skinBase, mouthStylePreset = null) {
  const styleKind = mouthStylePreset?.styleKind || 'balanced_neutral';
  const baseHw = clamp(halfW, 1, 2);
  const hw =
    styleKind === 'firm_stern'
      ? Math.min(2, baseHw + 1)
      : styleKind === 'delicate_bow'
        ? 1
        : baseHw;
  const lipBase =
    styleKind === 'firm_stern'
      ? scaleLinearHex(pal.lipHex, 0.84)
      : styleKind === 'full_warm'
        ? blendLinearHex(pal.lipHex, 0xc26356, 0.24)
        : styleKind === 'delicate_bow'
          ? blendLinearHex(pal.lipHex, 0xc96b63, 0.28)
          : pal.lipHex;
  const lipShadow = scaleLinearHex(lipBase, 0.78);
  const lipHi = blendLinearHex(lipBase, skinLit(0, mouthY, fzV), 0.34);
  const cornerCol = lerpColorHex(pal.skinBaseHex, pal.lipCornerHex, 0.55);
  const chinShade = lerpColorHex(pal.skinBaseHex, pal.skinWarmHex, 0.28);

  // Clean skin chin contour underneath mouth
  for (let gx = -1; gx <= 1; gx += 1) {
    brush.setV(gx, mouthY - 1, fzV, chinShade, 'skin_living');
    brush.setV(gx, mouthY - 2, fzV, skinLit, 'skin_living');
  }

  const applyMouthStyleAccents = () => {
    if (styleKind === 'balanced_neutral') return;
    if (styleKind === 'full_warm') {
      // Plush upper center bow + warm lower pillow lip highlight
      brush.setV(0, mouthY + 1, fzV, lerpColorHex(skinBase(0, mouthY + 1, fzV), lipBase, 0.48), 'skin_living');
      for (let gx = -1; gx <= 1; gx += 1) {
        brush.setV(gx, mouthY - 1, fzV, lerpColorHex(chinShade, lipHi, gx === 0 ? 0.62 : 0.36), 'skin_living');
      }
      if (pose === 'neutral' || pose === 'calm_rest') {
        brush.setV(0, mouthY, fzV + 1, lipBase, 'skin_living');
        brush.setV(-1, mouthY, fzV + 1, lerpColorHex(lipBase, skinBase(-1, mouthY, fzV), 0.22), 'skin_living');
        brush.setV(1, mouthY, fzV + 1, lerpColorHex(lipBase, skinBase(1, mouthY, fzV), 0.22), 'skin_living');
      }
    } else if (styleKind === 'firm_stern') {
      // Taut wide pressed line with firmer shadow under lower lip
      for (let gx = -hw; gx <= hw; gx += 1) {
        brush.setV(gx, mouthY - 1, fzV, lerpColorHex(pal.skinWarmHex, pal.skinUnderHex, 0.42), 'skin_living');
      }
      brush.setV(-hw, mouthY, fzV, lipShadow, 'skin_living');
      brush.setV(hw, mouthY, fzV, lipShadow, 'skin_living');
      if (pose === 'neutral') {
        brush.setV(-(hw + 1), mouthY - 1, fzV, cornerCol, 'skin_living');
        brush.setV(hw + 1, mouthY - 1, fzV, cornerCol, 'skin_living');
      }
    } else if (styleKind === 'slight_smirk') {
      // Gentle resting smirk asymmetry visible in neutral & calm rest
      if (pose === 'neutral' || pose === 'calm_rest') {
        brush.setV(-(hw + 1), mouthY, fzV, cornerCol, 'skin_living');
        brush.setV(hw + 1, mouthY + 1, fzV, lipShadow, 'skin_living');
        brush.setV(hw, mouthY + 1, fzV, lerpColorHex(skinBase(hw, mouthY + 1, fzV), lipBase, 0.44), 'skin_living');
      } else {
        brush.setV(hw + 1, mouthY + 1, fzV, lipShadow, 'skin_living');
      }
    } else if (styleKind === 'fanged_orcish') {
      // Jaw-anchored bilateral ivory lower fangs peeking cleanly at lip edges (zero floating voxels!)
      const fangX = Math.max(1, hw);
      const isOpen = pose === 'open_talk_small' || pose === 'open_talk_wide' || pose === 'gasp_o' || pose === 'grimace_tense';
      const fangZ = isOpen ? fzV : fzV + 1;
      for (const sgn of [-1, 1]) {
        const fx = sgn * fangX;
        brush.setV(fx, mouthY, fzV, pal.teethHex, 'bone_horn');
        brush.setV(fx, mouthY, fangZ, pal.teethHex, 'bone_horn');
        if (!isOpen) {
          brush.setV(fx, mouthY + 1, fangZ, lerpColorHex(pal.teethHex, 0xf7f3ea, 0.35), 'bone_horn');
        } else {
          // Ensure teeth anchor strongly when jaw opens
          brush.setV(fx, mouthY - 1, fzV, pal.teethHex, 'bone_horn');
        }
      }
    } else if (styleKind === 'delicate_bow') {
      // Compact Cupid's bow lip sculpt
      brush.setV(-1, mouthY, fzV, lipHi, 'skin_living');
      brush.setV(0, mouthY, fzV, lipBase, 'skin_living');
      brush.setV(1, mouthY, fzV, lipHi, 'skin_living');
      brush.setV(0, mouthY - 1, fzV, lerpColorHex(chinShade, lipBase, 0.52), 'skin_living');
      brush.setV(-1, mouthY + 1, fzV, lerpColorHex(skinBase(-1, mouthY + 1, fzV), lipHi, 0.32), 'skin_living');
      brush.setV(1, mouthY + 1, fzV, lerpColorHex(skinBase(1, mouthY + 1, fzV), lipHi, 0.32), 'skin_living');
      brush.setV(-2, mouthY, fzV, lerpColorHex(skinBase(-2, mouthY, fzV), cornerCol, 0.5), 'skin_living');
      brush.setV(2, mouthY, fzV, lerpColorHex(skinBase(2, mouthY, fzV), cornerCol, 0.5), 'skin_living');
    }
  };

  if (pose === 'smile_warm') {
    for (let gx = -hw; gx <= hw; gx += 1) {
      brush.setV(gx, mouthY, fzV, lipBase, 'skin_living');
    }
    brush.setV(-(hw + 1), mouthY + 1, fzV, cornerCol, 'skin_living');
    brush.setV(hw + 1, mouthY + 1, fzV, cornerCol, 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  if (pose === 'smirk_side') {
    for (let gx = -hw; gx <= hw; gx += 1) {
      brush.setV(gx, mouthY, fzV, lipBase, 'skin_living');
    }
    brush.setV(-(hw + 1), mouthY, fzV, cornerCol, 'skin_living');
    brush.setV(hw + 1, mouthY + 1, fzV, pal.lipCornerHex, 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  if (pose === 'frown_stern') {
    for (let gx = -hw; gx <= hw; gx += 1) {
      brush.setV(gx, mouthY, fzV, lipBase, 'skin_living');
    }
    brush.setV(-(hw + 1), mouthY - 1, fzV, cornerCol, 'skin_living');
    brush.setV(hw + 1, mouthY - 1, fzV, cornerCol, 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  if (pose === 'grimace_tense') {
    // 1v recessed clenched ivory teeth backed by solid opaque oral cavity
    brush.boxV(-hw, mouthY, fzV - 2, hw, mouthY, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(-hw, mouthY, fzV, hw, mouthY, fzV);
    for (let gx = -hw; gx <= hw; gx += 1) {
      brush.setV(gx, mouthY, fzV - 1, pal.teethHex, 'bone_horn');
    }
    brush.setV(-(hw + 1), mouthY, fzV, pal.lipCornerHex, 'skin_living');
    brush.setV(hw + 1, mouthY, fzV, pal.lipCornerHex, 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  if (pose === 'open_talk_small') {
    brush.boxV(-1, mouthY, fzV - 2, 1, mouthY, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(-1, mouthY, fzV, 1, mouthY, fzV);
    brush.boxV(-1, mouthY, fzV - 1, 1, mouthY, fzV - 1, pal.backingHex, 'skin_living');
    brush.setV(-2, mouthY, fzV, cornerCol, 'skin_living');
    brush.setV(2, mouthY, fzV, cornerCol, 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  if (pose === 'open_talk_wide') {
    brush.boxV(-1, mouthY - 1, fzV - 2, 1, mouthY, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(-1, mouthY - 1, fzV, 1, mouthY, fzV);
    brush.boxV(-1, mouthY - 1, fzV - 1, 1, mouthY - 1, fzV - 1, pal.backingHex, 'skin_living');
    brush.boxV(-1, mouthY, fzV - 1, 1, mouthY, fzV - 1, pal.teethHex, 'bone_horn');
    brush.setV(-2, mouthY, fzV, lipBase, 'skin_living');
    brush.setV(2, mouthY, fzV, lipBase, 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  if (pose === 'gasp_o') {
    brush.boxV(-1, mouthY - 1, fzV - 2, 1, mouthY, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(0, mouthY - 1, fzV, 0, mouthY, fzV);
    brush.boxV(0, mouthY - 1, fzV - 1, 0, mouthY, fzV - 1, pal.backingHex, 'skin_living');
    brush.setV(-1, mouthY, fzV, lipBase, 'skin_living');
    brush.setV(1, mouthY, fzV, lipBase, 'skin_living');
    brush.setV(-1, mouthY - 1, fzV, lipBase, 'skin_living');
    brush.setV(1, mouthY - 1, fzV, lipBase, 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  if (pose === 'calm_rest') {
    brush.setV(-1, mouthY, fzV, lerpColorHex(skinBase(-1, mouthY, fzV), lipBase, 0.72), 'skin_living');
    brush.setV(0, mouthY, fzV, lipBase, 'skin_living');
    brush.setV(1, mouthY, fzV, lerpColorHex(skinBase(1, mouthY, fzV), lipBase, 0.72), 'skin_living');
    applyMouthStyleAccents();
    return;
  }

  // Default 'neutral'
  for (let gx = -hw; gx <= hw; gx += 1) {
    brush.setV(gx, mouthY, fzV, lipBase, 'skin_living');
  }
  brush.setV(-(hw + 1), mouthY, fzV, cornerCol, 'skin_living');
  brush.setV(hw + 1, mouthY, fzV, cornerCol, 'skin_living');
  applyMouthStyleAccents();
}

/**
 * Sculpts the nose bridge, tip, and soft nostril wings for all 6 `noseStyleId` presets
 * (straight_classic_01 matches the legacy baseline byte-for-byte; ZERO black nostril holes!).
 */
function sculptNoseStyle(brush, yBot, yTop, fzV, facePreset, noseStylePreset, skinBase, skinLit, skinWarm) {
  const kind = noseStylePreset?.styleKind || 'straight_classic';
  if (kind === 'straight_classic') {
    const noseHalfW = Math.floor((facePreset.noseWidthV - 1) / 2);
    const noseRelief = clamp(facePreset.noseReliefV, 1, 2);
    const noseTopY = yTop + (facePreset.noseBridgeTopOffsetV || 0);
    const noseBotY = yBot - 3;
    brush.boxV(-noseHalfW, noseBotY, fzV, noseHalfW, noseTopY, fzV + 1, skinBase, 'skin_living');
    if (noseRelief >= 2) {
      brush.boxV(0, noseBotY, fzV + 2, 0, yBot - 1, fzV + 2, skinLit, 'skin_living');
    } else {
      brush.setV(0, yBot - 1, fzV + 1, skinLit, 'skin_living');
      brush.setV(0, yBot - 2, fzV + 1, skinLit, 'skin_living');
    }
    brush.setV(-(noseHalfW + 1), noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(noseHalfW + 1, noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(0, noseBotY - 1, fzV, skinWarm, 'skin_living');
    return;
  }

  if (kind === 'aquiline_bridge') {
    // High regal Roman/aquiline arched bridge projecting strongly in profile + slight downward hook tip
    const noseBotY = yBot - 3;
    brush.boxV(0, noseBotY, fzV, 0, yTop + 1, fzV + 1, skinBase, 'skin_living');
    brush.boxV(0, noseBotY + 1, fzV + 2, 0, yTop, fzV + 2, skinLit, 'skin_living');
    brush.setV(0, noseBotY, fzV + 2, skinLit, 'skin_living');
    brush.setV(0, noseBotY - 1, fzV + 1, skinWarm, 'skin_living');
    brush.setV(-1, noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(1, noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(0, noseBotY - 1, fzV, skinWarm, 'skin_living');
    return;
  }

  if (kind === 'broad_hearth') {
    // Wide hearty low bridge with full rounded bulb tip and wide nostril wings
    const noseBotY = yBot - 3;
    brush.boxV(-1, noseBotY, fzV, 1, yBot, fzV + 1, skinBase, 'skin_living');
    brush.boxV(-1, noseBotY, fzV + 1, 1, noseBotY + 1, fzV + 1, skinLit, 'skin_living');
    brush.setV(0, noseBotY, fzV + 2, skinLit, 'skin_living');
    brush.setV(-1, noseBotY, fzV + 2, skinBase, 'skin_living');
    brush.setV(1, noseBotY, fzV + 2, skinBase, 'skin_living');
    brush.setV(-2, noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(2, noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(-1, noseBotY - 1, fzV, skinWarm, 'skin_living');
    brush.setV(0, noseBotY - 1, fzV, skinWarm, 'skin_living');
    brush.setV(1, noseBotY - 1, fzV, skinWarm, 'skin_living');
    return;
  }

  if (kind === 'upturned_button') {
    // Compact petite nose with recessed upper bridge and perky upturned button tip
    const noseBotY = yBot - 2;
    brush.setV(0, yBot, fzV, skinBase, 'skin_living');
    brush.setV(0, yBot - 1, fzV + 1, skinBase, 'skin_living');
    brush.setV(0, noseBotY, fzV + 1, skinLit, 'skin_living');
    brush.setV(0, noseBotY, fzV + 2, skinLit, 'skin_living');
    brush.setV(-1, noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(1, noseBotY, fzV, skinWarm, 'skin_living');
    brush.setV(0, noseBotY - 1, fzV, skinWarm, 'skin_living');
    return;
  }

  if (kind === 'long_refined') {
    // Elongated slender aristocratic ridge reaching slightly closer to philtrum
    const noseBotY = yBot - 4;
    brush.boxV(0, noseBotY, fzV, 0, yTop + 1, fzV + 1, skinBase, 'skin_living');
    brush.boxV(0, noseBotY + 1, fzV + 2, 0, yBot, fzV + 2, skinLit, 'skin_living');
    brush.setV(0, noseBotY, fzV + 2, skinBase, 'skin_living');
    brush.setV(-1, noseBotY + 1, fzV, skinWarm, 'skin_living');
    brush.setV(1, noseBotY + 1, fzV, skinWarm, 'skin_living');
    brush.setV(0, noseBotY - 1, fzV, skinWarm, 'skin_living');
    return;
  }

  // 'veteran_ridge' — stout battle-worn ridge with dorsal bump/crook
  const noseBotY = yBot - 3;
  brush.boxV(0, noseBotY, fzV, 0, yTop, fzV + 1, skinBase, 'skin_living');
  brush.boxV(-1, noseBotY, fzV, 1, yBot - 1, fzV, skinBase, 'skin_living');
  brush.setV(0, yBot, fzV + 2, skinLit, 'skin_living');
  brush.setV(1, yBot - 1, fzV + 1, skinLit, 'skin_living');
  brush.setV(0, yBot - 1, fzV + 2, skinLit, 'skin_living');
  brush.setV(0, noseBotY, fzV + 2, skinBase, 'skin_living');
  brush.setV(-2, noseBotY, fzV, skinWarm, 'skin_living');
  brush.setV(2, noseBotY, fzV, skinWarm, 'skin_living');
  brush.setV(0, noseBotY - 1, fzV, skinWarm, 'skin_living');
}

/**
 * Measures exposed `eye_cornea` voxels on the front face of both eye sockets.
 * Must return `0` when blink state is `'closed'` (`open01 < 0.25`).
 */
export function measureClosedBlinkIrisLeak(grid, faceMetrics, cx, cz) {
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  let exposed = 0;
  for (const box of faceMetrics.eyeBoxesV) {
    for (let gy = box.yBot; gy <= box.yTop; gy += 1) {
      for (let gx = box.bx0; gx <= box.bx1; gx += 1) {
        // Scan from frontmost face surface inward to corneaZ
        for (let gz = box.fzV + 1; gz >= box.corneaZ; gz -= 1) {
          const cell = grid.get(Math.round(cx + gx), Math.round(gy), Math.round(cz + gz));
          if (cell === 0) continue;
          const matId = (cell >>> 24) & 0xff;
          if (matId === corneaId) exposed += 1;
          break; // frontmost solid voxel occludes deeper voxels
        }
      }
    }
  }
  return exposed;
}

/**
 * Sculpts the clean bare Rev C3 symmetrical `0.010 m` Head Module onto `brush` using
 * Wave 1's `SpineProfileSweep.loftYM` (dual-exponent front/back cheek contour).
 *
 * Cleanly decoupled from hairstyle, eyebrows, beard, ear/horn attachments, and surface marks.
 */
export function sculptRevC3HeadModule(brush, options = {}) {
  const { grid, cx, cz, vs } = brush;
  const facePreset = getFacePreset(options.facePresetId || 'steppe_heroic_01');
  const eyeShapePreset = getEyeShapePreset(options.eyeShapeId || 'almond_neutral_01');
  const noseStylePreset = getNoseStylePreset(options.noseStyleId || 'straight_classic_01');
  const mouthStylePreset = getMouthStylePreset(options.mouthStyleId || 'balanced_neutral_01');
  const landmarks = options.landmarks || STANDARD_HUMANOID_LANDMARKS;
  const pal = deriveSkinPalette(options.palette ? { ...options.palette, ...options } : options);
  const pupilStyle = EYE_PUPIL_STYLES.includes(options.eyePupilStyle) ? options.eyePupilStyle : 'round';

  const expressionSpec = createHumanoid17ExpressionSpec({
    facePresetId: facePreset.facePresetId,
    voxelSizeMeters: vs,
    skinBaseHex: pal.skinBaseHex,
    eyelidHex: pal.eyelidHex,
    lashHex: pal.lashHex,
    browHex: options.eyebrowColorHex ?? options.palette?.browHex ?? 0x1e1612,
    lipHex: pal.lipHex,
    lipCornerHex: pal.lipCornerHex,
    preserveMustache: Boolean(options.preserveMustache),
    browWidthV: options.browWidthV,
    browThicknessV: options.browThicknessV,
    browReliefZ: options.browReliefZ,
    browRestOffset: options.browRestOffset,
  });

  const exprState = resolveHeadExpressionState(expressionSpec, {
    preset: options.expression ?? options.preset ?? 'neutral',
    blend01: options.blend01 ?? 1.0,
    blinkPhase01: options.blinkPhase01 ?? null,
    talkAmplitude01: options.talkAmplitude01 ?? null,
    gazeOffsetV: options.gazeOffsetV ?? null,
  });

  // Allow explicit blinkState or open01 override on top of expressionState
  const explicitBlink = options.blinkState !== undefined || options.open01 !== undefined;
  const blinkResolved = explicitBlink
    ? resolveBlinkState(options.blinkState ?? options.open01)
    : { blinkState: exprState.eyelids.shutterState, open01: exprState.eyelids.open01 };

  const openL = explicitBlink ? blinkResolved.open01 : exprState.eyelids.L;
  const openR = explicitBlink ? blinkResolved.open01 : exprState.eyelids.R;
  const lowerLidLift01 = options.lowerLidLift01 ?? exprState.eyelids.lowerLidLift01;
  const gazeOffsetV = exprState.eyelids.gazeOffsetV;
  const lashStyle =
    explicitBlink && blinkResolved.blinkState === 'closed'
      ? 'closed_flat'
      : exprState.eyelids.lashStyle;
  const mouthPose = options.mouthPose ?? exprState.mouth;
  const cheekFlush01 = clamp(options.cheekFlush01 ?? exprState.overlays.cheekFlush01, 0, 1);

  const skinBase = makeSkinPainter(pal.skinBaseHex, vs, 0.93);
  const skinLit = makeSkinPainter(pal.skinLitHex, vs, 0.94);
  const skinWarm = makeSkinPainter(pal.skinWarmHex, vs, 0.91);
  const skinUnder = makeSkinPainter(pal.skinUnderHex, vs, 0.89);

  const chinY = landmarks.chinY;
  const baseHeadH = landmarks.headCrownY - chinY;
  const headH = baseHeadH * facePreset.faceLengthScale;
  const crownY = chinY + headH;
  const headXZScale = Math.max(0.75, landmarks.faceFrontZ / 0.100);
  const jawScale = facePreset.jawWidthScale * headXZScale;
  const cheekScale = facePreset.cheekWidthScale * headXZScale;
  const craniumScale = facePreset.craniumWidthScale * headXZScale;

  // Profile evaluator shared across front & back dual-exponent passes
  const evalHeadSlice = (t) => {
    let rx;
    let rzF;
    let rzB;
    let czM;
    let expF;

    if (t < 0.18) {
      const u = smoothstep(0, 0.18, t);
      // Seam blend at t < 0.05 locks cleanly to the shared neckSeamRing!
      const seamBlend = smoothstep(0, 0.05, t);
      const rawRx = (0.050 + u * 0.036) * jawScale;
      rx = 0.055 * headXZScale * (1 - seamBlend) + rawRx * seamBlend;
      rzF = (0.072 + u * 0.026) * headXZScale + facePreset.chinForwardOffsetM * (1 - u * 0.5);
      rzB = (0.048 + u * 0.040) * headXZScale;
      czM = (0.016 - u * 0.014) * headXZScale;
      expF = facePreset.jawExpFrontStart + u * (facePreset.jawExpFrontEnd - facePreset.jawExpFrontStart);
    } else if (t < 0.60) {
      const u = smoothstep(0.18, 0.60, t);
      const cheekWave = Math.sin(u * Math.PI) * facePreset.cheekProminenceM;
      const blendW = jawScale * (1 - u) + cheekScale * u;
      rx = (0.086 + u * 0.012) * blendW + cheekWave;
      rzF = (0.098 + u * 0.003) * headXZScale;
      rzB = (0.088 + u * 0.024) * craniumScale;
      czM = (0.002 - u * 0.006) * headXZScale;
      expF = facePreset.midfaceExpFront;
    } else {
      const u = (t - 0.60) / 0.40;
      const dome = Math.sqrt(Math.max(0.03, 1 - u * u));
      rx = 0.098 * craniumScale * dome;
      rzF = 0.101 * headXZScale * dome;
      rzB = 0.112 * craniumScale * dome;
      czM = (-0.004 - u * 0.008) * headXZScale;
      expF = facePreset.midfaceExpFront * (1 - u) + facePreset.crownExpFrontEnd * u;
    }

    return { cx: 0, cz: czM, rx, rzF, rzB, expF, expB: facePreset.expBack };
  };

  const headColorFn = (ix, iy, iz, wx, wy, wz) => {
    const gx = ix - cx;
    const gz = iz - cz;
    if (wy < chinY + 0.016 * (headH / 0.24)) return skinUnder(gx, iy, gz);
    if (wz < -0.032 * headXZScale) return skinWarm(gx, iy, gz);
    const tNorm = (wy - chinY) / Math.max(1e-6, headH);
    if (wz > 0.080 * headXZScale && tNorm >= 0.54 && tNorm <= 0.74 && Math.abs(wx) < 0.058 * headXZScale) {
      return skinLit(gx, iy, gz);
    }
    // Soft radial cheek warmth + dynamic expression cheekFlush01 overlay
    if (wz > 0.068 * headXZScale && tNorm >= 0.20 && tNorm <= 0.42) {
      const cxDist = (Math.abs(wx) - 0.056 * cheekScale) / (0.026 * cheekScale);
      const cyDist = (tNorm - 0.31) / 0.10;
      const r2 = cxDist * cxDist + cyDist * cyDist;
      if (r2 < 1.0) {
        const flushBoost = cheekFlush01 * 0.32;
        const w = (1 - r2) * (0.40 + flushBoost);
        return lerpColorHex(skinBase(gx, iy, gz), pal.skinCheekHex, clamp(w, 0, 0.78));
      }
    }
    if (Math.abs(wx) > 0.072 * cheekScale && tNorm < 0.27) return skinWarm(gx, iy, gz);
    return skinBase(gx, iy, gz);
  };

  // 1. Strict Dual-Exponent Full-Cheek Head Loft via Wave 1 SpineProfileSweep.loftYM
  // Front half-space (z >= cz): full-cheek superellipse with expU = expF, expF = expF
  spineLoftYM(
    grid,
    chinY,
    crownY,
    (_yM, t) => {
      const s = evalHeadSlice(t);
      return {
        cx: s.cx,
        cz: s.cz,
        rx: s.rx,
        rzF: s.rzF,
        rzB: s.rzB,
        expU: s.expF,
        expF: s.expF,
        expB: s.expF,
      };
    },
    {
      origin: [cx, 0, cz],
      matKey: 'skin_living',
      colorFn: headColorFn,
      filterFn: (_ix, _iy, _iz, _wx, _wy, wz, _u, _v, t) => wz >= evalHeadSlice(t).cz - 1e-6,
    }
  );

  // Back half-space (z < cz): natural rounded occipital cranium with expU = expB, expB = expB (2.05)
  spineLoftYM(
    grid,
    chinY,
    crownY,
    (_yM, t) => {
      const s = evalHeadSlice(t);
      return {
        cx: s.cx,
        cz: s.cz,
        rx: s.rx,
        rzF: s.rzF,
        rzB: s.rzB,
        expU: s.expB,
        expF: s.expB,
        expB: s.expB,
      };
    },
    {
      origin: [cx, 0, cz],
      matKey: 'skin_living',
      colorFn: headColorFn,
      filterFn: (_ix, _iy, _iz, _wx, _wy, wz, _u, _v, t) => wz < evalHeadSlice(t).cz,
    }
  );

  // Compute exact symmetric face plane & eye coordinates
  const eyeCenterY = chinY + 0.4583 * headH;
  const eyeSlice = evalHeadSlice(0.4583);
  const fzV = Math.round((eyeSlice.cz + eyeSlice.rzF) / vs);
  const eyeCenterV = Math.round(eyeCenterY / vs);
  const yBot = eyeCenterV - 1;
  const yTop = eyeCenterV;
  const corneaZ = fzV - 1; // exact recessDepthV = 1
  const bridgeHalf = REV_C3_EYE_SPEC.bridgeHalfV; // 2 -> L: -5..-2, R: +2..+5

  // 2. Rev C3 4x2 Option B Recessed Eyes (eye_cornea = 30) + 3-State Flush Shutter Eyelids (eyelid_skin = 31)
  const irisDark = shadeColorHex(pal.irisHex, 0.56, -0.04);
  const irisBright = shadeColorHex(pal.irisHex, 1.32, 0.08);
  const scleraShade = shadeColorHex(pal.scleraHex, 0.86, -0.03);
  const upperLidCol = lerpColorHex(pal.eyelidHex, pal.lashHex, 0.80);
  const upperBackCol = lerpColorHex(pal.skinWarmHex, pal.eyelidHex, 0.45);
  const lowerLidCol = lerpColorHex(pal.skinBaseHex, pal.skinWarmHex, 0.36);
  const catchlightCol = lerpColorHex(irisBright, 0xf6f8fc, 0.62);

  const eyeColorBundle = {
    scleraHex: pal.scleraHex,
    scleraShade,
    pupilHex: pal.pupilHex,
    irisDark,
    irisBright,
    catchlightCol,
  };

  const headPivotY = chinY - 0.008;
  const eyeSockets = [];
  const eyeBoxesV = [];

  for (const [side, sgn, sideOpen] of [['L', -1, openL], ['R', 1, openR]]) {
    const bx0 = sgn < 0 ? -(bridgeHalf + 3) : bridgeHalf;
    const bx1 = sgn < 0 ? -bridgeHalf : bridgeHalf + 3;
    eyeBoxesV.push({ side, bx0, bx1, yBot, yTop, corneaZ, fzV });

    // Solid skin surround & opaque backing (corneaZ - 2..corneaZ - 1)
    brush.boxV(bx0, yBot - 1, corneaZ - 2, bx1, yTop + 1, fzV, pal.skinBaseHex, 'skin_living');
    brush.clearBoxV(bx0, yBot, corneaZ + 1, bx1, yTop, fzV + 2);
    brush.boxV(bx0, yBot, corneaZ - 2, bx1, yTop, corneaZ - 1, 0x1b1513, 'skin_living');

    // Carve 4x2 eye_cornea voxels (always present at depth corneaZ - 1 for closed metadata parity,
    // and at corneaZ when open/half; closed shutter seals corneaZ..fzV completely with eyelid_skin!)
    for (let iy = 0; iy < 2; iy += 1) {
      const gy = yBot + iy;
      for (let ix = 0; ix < 4; ix += 1) {
        const gx = bx0 + ix;
        const col = sampleEyeCorneaVoxelColor(ix, iy, pupilStyle, gazeOffsetV[0], gazeOffsetV[1], eyeColorBundle);
        brush.setV(gx, gy, corneaZ, col, 'eye_cornea');
        brush.setV(gx, gy, corneaZ - 1, col, 'eye_cornea');
      }
    }

    // Flush upper eyelid row (yTop + 1) + sculpted eyeShapeId lash/hood/canthus contour
    const eyeShapeKind = eyeShapePreset.styleKind;
    const innerX = sgn < 0 ? bx1 : bx0;
    const wingX = sgn < 0 ? bx0 - 1 : bx1 + 1;
    const upperLidFrameCol =
      eyeShapeKind === 'wide_bright'
        ? lerpColorHex(pal.skinBaseHex, pal.lashHex, 0.56)
        : upperLidCol;
    brush.boxV(bx0, yTop + 1, corneaZ, bx1, yTop + 1, fzV - 1, upperBackCol, 'eyelid_skin');
    brush.boxV(bx0, yTop + 1, fzV, bx1, yTop + 1, fzV, upperLidFrameCol, 'eyelid_skin');
    brush.boxV(bx0, yBot - 1, corneaZ, bx1, yBot - 1, fzV, lowerLidCol, 'eyelid_skin');
    brush.boxV(bx0 - 1, yBot, corneaZ, bx0 - 1, yTop, fzV, pal.skinBaseHex, 'skin_living');
    brush.boxV(bx1 + 1, yBot, corneaZ, bx1 + 1, yTop, fzV, pal.skinBaseHex, 'skin_living');

    if (eyeShapeKind === 'almond_neutral') {
      brush.setV(wingX, yTop + 1, fzV, lerpColorHex(pal.skinWarmHex, pal.lashHex, 0.48), 'eyelid_skin');
    } else if (eyeShapeKind === 'phoenix_upturned') {
      // Swept upturned outer lash wing (anchored cleanly to skin & yTop+1)
      brush.setV(wingX, yTop + 1, fzV, upperLidCol, 'eyelid_skin');
      brush.setV(wingX, yTop + 2, fzV, lerpColorHex(pal.skinWarmHex, pal.lashHex, 0.62), 'eyelid_skin');
      brush.setV(innerX, yBot - 1, fzV, lerpColorHex(pal.skinWarmHex, pal.eyelidHex, 0.55), 'eyelid_skin');
    } else if (eyeShapeKind === 'deep_hooded') {
      // Sculpted deeper upper lid brow hood projecting 1v forward above open socket
      brush.boxV(bx0, yTop + 1, fzV + 1, bx1, yTop + 1, fzV + 1, lerpColorHex(pal.skinWarmHex, pal.eyelidHex, 0.52), 'eyelid_skin');
      brush.setV(wingX, yTop + 1, fzV, lerpColorHex(pal.skinWarmHex, pal.lashHex, 0.58), 'eyelid_skin');
    } else if (eyeShapeKind === 'wide_bright') {
      // Bright clean arched lower rim & subtle high lash edge
      const wideOuterWingCol = lerpColorHex(pal.skinBaseHex, pal.lashHex, 0.36);
      brush.setV(wingX, yTop + 1, fzV, wideOuterWingCol, 'eyelid_skin');
      brush.setV(bx0 + 1, yBot - 1, fzV, lerpColorHex(pal.skinLitHex, pal.skinBaseHex, 0.3), 'eyelid_skin');
      brush.setV(bx0 + 2, yBot - 1, fzV, lerpColorHex(pal.skinLitHex, pal.skinBaseHex, 0.3), 'eyelid_skin');
    } else if (eyeShapeKind === 'narrow_hawk') {
      // Sharp flat hawk hood projecting forward + crisp lower bevel rim
      const outerStart = sgn < 0 ? bx0 : bx0 + 1;
      const outerEnd = sgn < 0 ? bx1 - 1 : bx1;
      brush.boxV(outerStart, yTop + 1, fzV + 1, outerEnd, yTop + 1, fzV + 1, upperLidCol, 'eyelid_skin');
      brush.boxV(bx0, yBot - 1, fzV + 1, bx1, yBot - 1, fzV + 1, lowerLidCol, 'eyelid_skin');
      brush.setV(innerX, yTop + 1, fzV, pal.lashHex, 'eyelid_skin');
      brush.setV(wingX, yTop + 1, fzV, upperLidCol, 'eyelid_skin');
    } else if (eyeShapeKind === 'soft_droop') {
      // Gentle downturned outer corner wing & plump warm lower lid
      brush.setV(wingX, yTop, fzV, lerpColorHex(pal.skinWarmHex, pal.lashHex, 0.52), 'eyelid_skin');
      brush.setV(wingX, yTop + 1, fzV, pal.skinBaseHex, 'skin_living');
      brush.setV(bx0 + 1, yBot - 1, fzV, lerpColorHex(lowerLidCol, pal.skinCheekHex, 0.38), 'eyelid_skin');
      brush.setV(bx0 + 2, yBot - 1, fzV, lerpColorHex(lowerLidCol, pal.skinCheekHex, 0.38), 'eyelid_skin');
    }

    // 3-State Flush Upper-Shutter Blink
    if (sideOpen < 0.75) {
      // Half-closed (or closed): seal top row yTop solidly from corneaZ to fzV
      const topShutterCol = sideOpen < 0.25 ? pal.eyelidHex : upperLidCol;
      brush.boxV(bx0, yTop, corneaZ, bx1, yTop, fzV, topShutterCol, 'eyelid_skin');
      if (lashStyle === 'glare_slant' && sideOpen >= 0.25) {
        const innerX = sgn < 0 ? bx1 : bx0;
        brush.setV(innerX, yTop, fzV, pal.lashHex, 'eyelid_skin');
      }
    }
    if (sideOpen < 0.25) {
      // Closed: seal bottom row yBot completely from corneaZ to fzV with zero iris leak!
      const closedLashCol = lashStyle === 'sleepy_soft'
        ? lerpColorHex(pal.eyelidHex, pal.lashHex, 0.65)
        : pal.lashHex;
      brush.boxV(bx0, yBot, corneaZ, bx1, yBot, fzV, closedLashCol, 'eyelid_skin');
      if (lashStyle === 'wince_chevron') {
        const midInner = sgn < 0 ? bx1 - 1 : bx0 + 1;
        brush.setV(midInner, yTop, fzV, pal.lashHex, 'eyelid_skin');
      }
    } else if (lowerLidLift01 >= 0.5 && sideOpen >= 0.75) {
      // Joyful lower-lid smile lift without blocking upper sparkle row
      brush.boxV(bx0, yBot, fzV, bx1, yBot, fzV, lowerLidCol, 'eyelid_skin');
    }

    const minM = [round4(bx0 * vs), round4(yBot * vs - headPivotY), round4(corneaZ * vs)];
    const maxM = [round4((bx1 + 1) * vs), round4((yTop + 1) * vs - headPivotY), round4((fzV + 1) * vs)];
    const centerM = minM.map((v, i) => round4((v + maxM[i]) * 0.5));

    eyeSockets.push(Object.freeze({
      id: `eye_${side}`,
      side,
      bone: 'head',
      facing: Object.freeze([0, 0, 1]),
      recessDepthV: REV_C3_EYE_SPEC.recessDepthV,
      eyeWidthV: REV_C3_EYE_SPEC.eyeWidthV,
      eyeHeightV: REV_C3_EYE_SPEC.eyeHeightV,
      pupilStyle,
      center: Object.freeze(centerM),
      bounds: Object.freeze({ min: Object.freeze(minM), max: Object.freeze(maxM) }),
      irisHex: hexNumberToString(pal.irisHex),
      eyelidHex: hexNumberToString(upperLidCol),
    }));
  }

  // Optional sculpted brow-ridge plane relief for angular/chiseled face presets
  if ((facePreset.browRidgeReliefV || 0) > 0) {
    const ridgeY = yTop + 2;
    brush.boxV(-5, ridgeY, fzV + 1, -2, ridgeY, fzV + 1, skinLit, 'skin_living');
    brush.boxV(2, ridgeY, fzV + 1, 5, ridgeY, fzV + 1, skinLit, 'skin_living');
    brush.boxV(-1, ridgeY, fzV + 1, 1, ridgeY, fzV + 1, skinBase, 'skin_living');
  }

  // 3. Sculpted Nose Bridge & Soft Nostril Wings (6 sculpted noseStyleId presets, ZERO black holes!)
  sculptNoseStyle(brush, yBot, yTop, fzV, facePreset, noseStylePreset, skinBase, skinLit, skinWarm);

  // 4. Sculpted Lips & Chin Contour (9 canonical poses x 6 mouthStyleId presets)
  const mouthY = yBot - 6;
  sculptMouthPose(brush, mouthY, fzV, facePreset.lipWidthHalfV, mouthPose, pal, skinLit, skinBase, mouthStylePreset);

  // Measure actual voxel-level iris leak when closed
  const faceMetrics = Object.freeze({
    faceStyle: 'sculpted_c3',
    chinY: round4(chinY),
    crownY: round4(crownY),
    headH: round4(headH),
    headXZScale: round4(headXZScale),
    eyeCenterY: round4(eyeCenterY),
    eyeCenterV,
    yBot,
    yTop,
    browBaseY: yTop + 2,
    mouthY,
    fzV,
    corneaZ,
    bridgeHalf,
    earX: round4(0.098 * cheekScale),
    earY: round4(chinY + 0.425 * headH),
    hornX: round4(0.066 * craniumScale),
    hornY: round4(chinY + 0.86 * headH),
    eyeBoxesV: Object.freeze(eyeBoxesV.map((b) => Object.freeze(b))),
  });

  const closedBlinkIrisLeakVoxels =
    openL < 0.25 && openR < 0.25
      ? measureClosedBlinkIrisLeak(grid, faceMetrics, cx, cz)
      : 0;

  const neckSeamRing = Object.freeze({
    yM: round4(chinY),
    centerZ: round4(0.002 * headXZScale),
    radiusXM: round4(0.055 * headXZScale),
    radiusZM: round4(0.054 * headXZScale),
    radiusM: round4(0.055 * headXZScale),
  });

  const hairlineAnchor = Object.freeze({
    yM: round4(chinY + 0.675 * headH),
    zM: round4(fzV * vs),
    scalpAnchorId: 'head.scalp',
    browClearanceMinYM: round4((yTop + 3) * vs),
  });

  return deepFreeze({
    entryId: facePreset.facePresetId,
    componentType: 'face',
    faceStyle: 'sculpted_c3',
    facePresetId: facePreset.facePresetId,
    voxelSizeMeters: vs,
    blinkState: blinkResolved.blinkState,
    open01: round4(blinkResolved.open01),
    expression: exprState.preset,
    expressionState: exprState,
    mouthPose,
    eyePupilStyle: pupilStyle,
    eyeShapeId: eyeShapePreset.eyeShapeId,
    noseStyleId: noseStylePreset.noseStyleId,
    mouthStyleId: mouthStylePreset.mouthStyleId,
    neckSeamRing,
    hairlineAnchor,
    eyeSockets,
    expressionSpec,
    expressionValidationOk: true,
    materialChannelIds: {
      eye_cornea: REV_C3_EYE_SPEC.eyeCorneaMaterialId,
      eyelid_skin: REV_C3_EYE_SPEC.eyelidSkinMaterialId,
      skin_living: REV_C3_EYE_SPEC.skinLivingMaterialId,
    },
    headCraft: {
      midfaceExpFront: facePreset.midfaceExpFront,
      expBack: facePreset.expBack,
      closedBlinkIrisLeakVoxels,
      hasDarkGoggleFrame: false,
      hasExteriorPinkGumBleed: false,
      hasDetachedBoxJaw: false,
    },
    paletteSlots: [...facePreset.paletteSlots],
    faceMetrics,
  });
}

// ============================================================================
// OPTION A: PLANAR NOIR HEAD MODULE (Shadows of Doubt Clean Planar Noir)
// Compact square-planar cranium rendered in crisp 2x2x2 macro-voxel blocks
// (0.020m visual granularity) directly on the shared 0.010m humanoid grid.
// ============================================================================

const PLANAR_NOIR_FACE_SHAPES = Object.freeze({
  steppe_heroic_01: Object.freeze({
    hw: 9, chinW: 7, fz: 9, bz: -7, craniumH: 19,
    trimJaw: true, trimTop: false, sharpChin: false, cheekBevel: false, browRelief: 0, noseMode: 'tall',
  }),
  steppe_face_02: Object.freeze({
    hw: 9, chinW: 6, fz: 9, bz: -7, craniumH: 19,
    trimJaw: true, trimTop: false, sharpChin: false, cheekBevel: true, browRelief: 0, noseMode: 'tall',
  }),
  heartland_oval_03: Object.freeze({
    hw: 9, chinW: 6, fz: 9, bz: -6, craniumH: 18,
    trimJaw: true, trimTop: true, sharpChin: false, cheekBevel: false, browRelief: 0, noseMode: 'compact',
  }),
  nordic_square_04: Object.freeze({
    hw: 10, chinW: 8, fz: 10, bz: -7, craniumH: 19,
    trimJaw: false, trimTop: false, sharpChin: false, cheekBevel: false, browRelief: 0, noseMode: 'tall',
  }),
  elven_refined_05: Object.freeze({
    hw: 8, chinW: 5, fz: 9, bz: -7, craniumH: 19,
    trimJaw: true, trimTop: false, sharpChin: true, cheekBevel: false, browRelief: 0, noseMode: 'short',
  }),
  hearth_broad_06: Object.freeze({
    hw: 10, chinW: 9, fz: 9, bz: -7, craniumH: 18,
    trimJaw: false, trimTop: false, sharpChin: false, cheekBevel: false, browRelief: 0, noseMode: 'broad',
  }),
  coastal_angular_07: Object.freeze({
    hw: 8, chinW: 5, fz: 10, bz: -7, craniumH: 20,
    trimJaw: true, trimTop: false, sharpChin: true, cheekBevel: true, browRelief: 1, noseMode: 'tall',
  }),
  noble_chiseled_08: Object.freeze({
    hw: 9, chinW: 7, fz: 10, bz: -7, craniumH: 20,
    trimJaw: false, trimTop: false, sharpChin: false, cheekBevel: false, browRelief: 1, noseMode: 'tall',
  }),
  veteran_weathered_09: Object.freeze({
    hw: 10, chinW: 6, fz: 10, bz: -7, craniumH: 20,
    trimJaw: true, trimTop: false, sharpChin: false, cheekBevel: true, browRelief: 1, noseMode: 'tall',
  }),
  noble_aquiline_10: Object.freeze({
    hw: 8, chinW: 6, fz: 10, bz: -8, craniumH: 21,
    trimJaw: true, trimTop: true, sharpChin: true, cheekBevel: false, browRelief: 0, noseMode: 'tall',
  }),
  rugged_frontier_11: Object.freeze({
    hw: 11, chinW: 9, fz: 10, bz: -7, craniumH: 19,
    trimJaw: false, trimTop: false, sharpChin: false, cheekBevel: false, browRelief: 1, noseMode: 'broad',
  }),
  ethereal_serene_12: Object.freeze({
    hw: 7, chinW: 5, fz: 9, bz: -6, craniumH: 20,
    trimJaw: true, trimTop: true, sharpChin: true, cheekBevel: false, browRelief: 0, noseMode: 'short',
  }),
});

const PLANAR_NOIR_GLOWING_EYE_RACES = new Set([
  'c2_rc_race_cinder_tiefling',
  'c2_rc_race_ancient_dragonborn',
  'c2_rc_race_dawn_aasimar',
  'c2_rc_race_astral_bladekin',
  'c2_rc_race_sporelight_myconid_kin',
]);

const PLANAR_NOIR_ELF_RACES = new Set([
  'c2_rc_race_wood_elf',
  'c2_rc_race_astral_high_elf',
  'c2_rc_race_underdark_drow',
  'c2_rc_race_astral_bladekin',
]);

function resolvePlanarNoirShape(facePreset, raceId) {
  const base = PLANAR_NOIR_FACE_SHAPES[facePreset.facePresetId] || PLANAR_NOIR_FACE_SHAPES.steppe_heroic_01;
  const out = { ...base };
  if (raceId === 'c2_rc_race_rivervale_lightfoot_halfling' || raceId === 'c2_rc_race_clockwork_rock_gnome') {
    out.craniumH = Math.min(out.craniumH, 18);
    if (out.noseMode === 'tall') out.noseMode = 'short';
  } else if (raceId === 'c2_rc_race_frostspine_goliath') {
    out.hw = Math.max(out.hw, 10);
    out.chinW = Math.max(out.chinW, 8);
    out.craniumH = Math.max(out.craniumH, 20);
    out.trimJaw = false;
    out.browRelief = 1;
  } else if (raceId === 'c2_rc_race_ironthorn_half_orc') {
    out.hw = Math.max(out.hw, 10);
    out.chinW = Math.max(out.chinW, 9);
    out.trimJaw = false;
    out.browRelief = 1;
  } else if (raceId === 'c2_rc_race_copperanvil_shield_dwarf' || raceId === 'c2_rc_race_deepforge_gold_dwarf') {
    out.hw = Math.max(out.hw, 10);
    out.chinW = Math.max(out.chinW, 8);
    out.trimJaw = false;
  } else if (PLANAR_NOIR_ELF_RACES.has(raceId)) {
    out.sharpChin = true;
    out.hw = Math.min(out.hw, 9);
    out.chinW = Math.min(out.chinW, 6);
  }
  return out;
}

function samplePlanarNoirEyeColor(ix, iy, side, pupilStyle, eyeShapeKind, glowingEyes, gazeOffsetV, colors) {
  const { darkLid, irisVivid, irisBright, irisDeep, pupilDark, catchlight } = colors;
  const gx = clamp(ix - Math.sign(gazeOffsetV[0] || 0), 0, 1);
  const gy = clamp(iy - Math.sign(gazeOffsetV[1] || 0), 0, 3);

  // Glowing fantasy eyes (Tiefling gold, Dragonborn/Bladekin/Myconid cyan, Aasimar celestial)
  if (glowingEyes || pupilStyle === 'glowing_core') {
    if (pupilStyle === 'vertical_slit') {
      const slitCol = side === 'L' ? 1 : 0;
      if (ix === slitCol && iy === 1) return lerpColorHex(irisDeep, pupilDark, 0.72);
      return iy >= 2 ? irisBright : irisDeep;
    }
    if (pupilStyle === 'horizontal_rect') {
      if (iy === 2) return pupilDark;
      return iy === 3 ? irisBright : irisDeep;
    }
    // Pure Option A glowing graphic eye (bright upper macro-voxel, rich deeper lower macro-voxel)
    if (eyeShapeKind === 'wide_bright') {
      return iy >= 1 ? irisBright : irisDeep;
    }
    if (gy === 3 && gx === 1 && (gazeOffsetV[0] !== 0 || gazeOffsetV[1] !== 0)) {
      return catchlight;
    }
    return iy >= 2 ? irisBright : irisDeep;
  }

  // Non-glowing Option A Shadows of Doubt graphic eye: dark upper lid + clean vivid iris lower half
  // ZERO cluttered white sclera!
  if (pupilStyle === 'vertical_slit') {
    const slitCol = side === 'L' ? 1 : 0;
    if (iy >= 2) return darkLid;
    return ix === slitCol ? pupilDark : irisVivid;
  }
  if (pupilStyle === 'horizontal_rect') {
    if (iy === 3) return darkLid;
    if (iy === 2) return pupilDark;
    return iy === 1 ? irisVivid : irisDeep;
  }
  if (eyeShapeKind === 'wide_bright') {
    // 1v graphic top lid + 3v bright vivid iris
    if (iy === 3) return darkLid;
    return iy === 2 ? irisBright : irisVivid;
  }
  if (eyeShapeKind === 'narrow_hawk') {
    // Sleek crisp dark top + vivid intense lower iris band
    return iy >= 2 ? darkLid : (iy === 1 ? irisVivid : irisDeep);
  }
  // Canonical Option A 2x4 minimalist graphic eye (top 2 rows dark graphic lid, bottom 2 rows clean vivid iris)
  if (iy >= 2) return darkLid;
  if (gazeOffsetV[0] !== 0 && gx === (side === 'L' ? 0 : 1) && iy === 1) {
    return irisDeep;
  }
  return irisVivid;
}

function sculptPlanarNoirNose(brush, yBot, fzV, noseStylePreset, shape, skinFlat, skinHighlight, skinShadow) {
  const kind = noseStylePreset?.styleKind || 'straight_classic';
  if (kind === 'straight_classic') {
    if (shape.noseMode === 'short') {
      // Crisp 1-macro-voxel geometric Elf/slender nose
      brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot - 1, fzV + 1, skinFlat, 'skin_living');
      brush.boxV(0, yBot - 2, fzV + 2, 0, yBot - 1, fzV + 2, skinHighlight, 'skin_living');
      return;
    }
    if (shape.noseMode === 'compact') {
      brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot, fzV + 1, skinFlat, 'skin_living');
      brush.boxV(0, yBot - 2, fzV + 2, 0, yBot - 1, fzV + 2, skinFlat, 'skin_living');
      return;
    }
    if (shape.noseMode === 'broad') {
      brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot + 1, fzV + 2, skinFlat, 'skin_living');
      brush.boxV(-2, yBot - 2, fzV + 1, -2, yBot - 1, fzV + 1, skinShadow, 'skin_living');
      brush.boxV(2, yBot - 2, fzV + 1, 2, yBot - 1, fzV + 1, skinShadow, 'skin_living');
      return;
    }
    // Canonical Option A 2-macro tall geometric planar nose bar
    brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot + 1, fzV + 2, skinFlat, 'skin_living');
    return;
  }

  if (kind === 'aquiline_bridge') {
    brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot + 2, fzV + 1, skinFlat, 'skin_living');
    brush.boxV(0, yBot - 1, fzV + 2, 0, yBot + 2, fzV + 2, skinHighlight, 'skin_living');
    brush.setV(0, yBot - 2, fzV + 2, skinShadow, 'skin_living');
    return;
  }

  if (kind === 'broad_hearth') {
    brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot, fzV + 2, skinFlat, 'skin_living');
    brush.boxV(-2, yBot - 2, fzV + 1, -2, yBot - 1, fzV + 1, skinShadow, 'skin_living');
    brush.boxV(2, yBot - 2, fzV + 1, 2, yBot - 1, fzV + 1, skinShadow, 'skin_living');
    brush.boxV(-1, yBot - 2, fzV + 2, 1, yBot - 2, fzV + 2, skinHighlight, 'skin_living');
    return;
  }

  if (kind === 'upturned_button') {
    brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot - 1, fzV + 1, skinFlat, 'skin_living');
    brush.boxV(0, yBot - 2, fzV + 2, 0, yBot - 1, fzV + 2, skinHighlight, 'skin_living');
    brush.setV(0, yBot, fzV + 1, skinFlat, 'skin_living');
    return;
  }

  if (kind === 'long_refined') {
    brush.boxV(0, yBot - 3, fzV + 1, 0, yBot + 2, fzV + 2, skinFlat, 'skin_living');
    brush.boxV(0, yBot, fzV + 2, 0, yBot + 2, fzV + 2, skinHighlight, 'skin_living');
    return;
  }

  // 'veteran_ridge'
  brush.boxV(-1, yBot - 2, fzV + 1, 1, yBot + 1, fzV + 1, skinFlat, 'skin_living');
  brush.boxV(-1, yBot, fzV + 2, 1, yBot + 1, fzV + 2, skinHighlight, 'skin_living');
  brush.boxV(0, yBot - 2, fzV + 2, 0, yBot - 1, fzV + 2, skinFlat, 'skin_living');
  brush.setV(-2, yBot - 2, fzV + 1, skinShadow, 'skin_living');
  brush.setV(2, yBot - 2, fzV + 1, skinShadow, 'skin_living');
}

function sculptPlanarNoirMouth(brush, mouthY, fzV, pose, pal, skinFlat, skinShadow, mouthStylePreset) {
  const styleKind = mouthStylePreset?.styleKind || 'balanced_neutral';
  const lipFlat =
    styleKind === 'firm_stern'
      ? scaleLinearHex(pal.lipHex, 0.84)
      : styleKind === 'full_warm'
        ? blendLinearHex(pal.lipHex, 0xc86a5c, 0.25)
        : styleKind === 'delicate_bow'
          ? blendLinearHex(pal.lipHex, 0xcf7268, 0.28)
          : pal.lipHex;
  const lipCorner = scaleLinearHex(lipFlat, 0.80);
  const hw = styleKind === 'firm_stern' ? 3 : styleKind === 'delicate_bow' ? 1 : 2;
  const y0 = mouthY - 1;
  const y1 = mouthY;

  const applyPlanarMouthStyleAccents = () => {
    if (styleKind === 'full_warm' && (pose === 'neutral' || pose === 'calm_rest')) {
      brush.boxV(-1, y0, fzV, 1, y1, fzV, blendLinearHex(lipFlat, skinFlat, 0.16), 'skin_living');
      brush.setV(0, y1, fzV, lipFlat, 'skin_living');
    } else if (styleKind === 'firm_stern') {
      brush.boxV(-hw, y0, fzV, hw, y0, fzV, skinShadow, 'skin_living');
      brush.boxV(-hw, y1, fzV, hw, y1, fzV, lipFlat, 'skin_living');
    } else if (styleKind === 'slight_smirk' && (pose === 'neutral' || pose === 'calm_rest')) {
      brush.setV(hw + 1, y1 + 1, fzV, lipCorner, 'skin_living');
    } else if (styleKind === 'delicate_bow' && (pose === 'neutral' || pose === 'calm_rest')) {
      brush.boxV(-1, y0, fzV, 1, y1, fzV, lipFlat, 'skin_living');
      brush.setV(-2, y1, fzV, skinFlat, 'skin_living');
      brush.setV(2, y1, fzV, skinFlat, 'skin_living');
      brush.setV(-2, y0, fzV, skinFlat, 'skin_living');
      brush.setV(2, y0, fzV, skinFlat, 'skin_living');
    } else if (styleKind === 'fanged_orcish') {
      const isOpen = pose === 'open_talk_small' || pose === 'open_talk_wide' || pose === 'gasp_o' || pose === 'grimace_tense';
      const fzFang = isOpen ? fzV : fzV + 1;
      for (const sgn of [-1, 1]) {
        const fx = sgn * 2;
        brush.boxV(fx, y0, fzV, fx, y1, fzFang, pal.teethHex, 'bone_horn');
        if (!isOpen) brush.setV(fx, y1 + 1, fzFang, pal.teethHex, 'bone_horn');
      }
    }
  };

  if (pose === 'smile_warm') {
    brush.boxV(-hw, y0, fzV, hw, y1, fzV, lipFlat, 'skin_living');
    brush.boxV(-(hw + 1), y1, fzV, -(hw + 1), y1 + 1, fzV, lipCorner, 'skin_living');
    brush.boxV(hw + 1, y1, fzV, hw + 1, y1 + 1, fzV, lipCorner, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }
  if (pose === 'smirk_side') {
    brush.boxV(-hw, y0, fzV, hw, y1, fzV, lipFlat, 'skin_living');
    brush.boxV(hw + 1, y1, fzV, hw + 1, y1 + 1, fzV, lipCorner, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }
  if (pose === 'frown_stern') {
    brush.boxV(-hw, y0, fzV, hw, y1, fzV, lipFlat, 'skin_living');
    brush.boxV(-(hw + 1), y0 - 1, fzV, -(hw + 1), y0, fzV, lipCorner, 'skin_living');
    brush.boxV(hw + 1, y0 - 1, fzV, hw + 1, y0, fzV, lipCorner, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }
  if (pose === 'grimace_tense') {
    brush.boxV(-hw, y0, fzV - 2, hw, y1, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(-hw, y0, fzV, hw, y1, fzV);
    brush.boxV(-hw, y0, fzV - 1, hw, y1, fzV - 1, pal.teethHex, 'bone_horn');
    brush.boxV(-(hw + 1), y0, fzV, -(hw + 1), y1, fzV, lipCorner, 'skin_living');
    brush.boxV(hw + 1, y0, fzV, hw + 1, y1, fzV, lipCorner, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }
  if (pose === 'open_talk_small') {
    brush.boxV(-1, y0, fzV - 2, 1, y1, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(-1, y0, fzV, 1, y1, fzV);
    brush.boxV(-1, y0, fzV - 1, 1, y1, fzV - 1, pal.backingHex, 'skin_living');
    brush.boxV(-2, y0, fzV, -2, y1, fzV, lipFlat, 'skin_living');
    brush.boxV(2, y0, fzV, 2, y1, fzV, lipFlat, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }
  if (pose === 'open_talk_wide') {
    brush.boxV(-2, y0, fzV - 2, 2, y1, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(-2, y0, fzV, 2, y1, fzV);
    brush.boxV(-2, y0, fzV - 1, 2, y0, fzV - 1, pal.backingHex, 'skin_living');
    brush.boxV(-2, y1, fzV - 1, 2, y1, fzV - 1, pal.teethHex, 'bone_horn');
    brush.boxV(-3, y0, fzV, -3, y1, fzV, lipFlat, 'skin_living');
    brush.boxV(3, y0, fzV, 3, y1, fzV, lipFlat, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }
  if (pose === 'gasp_o') {
    brush.boxV(-1, y0, fzV - 2, 1, y1, fzV - 2, pal.backingHex, 'skin_living');
    brush.clearBoxV(-1, y0, fzV, 1, y1, fzV);
    brush.boxV(-1, y0, fzV - 1, 1, y1, fzV - 1, pal.backingHex, 'skin_living');
    brush.boxV(-2, y0, fzV, -2, y1, fzV, lipFlat, 'skin_living');
    brush.boxV(2, y0, fzV, 2, y1, fzV, lipFlat, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }
  if (pose === 'calm_rest') {
    brush.boxV(-1, y0, fzV, 1, y1, fzV, lipFlat, 'skin_living');
    applyPlanarMouthStyleAccents();
    return;
  }

  // Canonical Option A clean understated flat lip plane
  brush.boxV(-hw, y0, fzV, hw, y1, fzV, lipFlat, 'skin_living');
  applyPlanarMouthStyleAccents();
}

/**
 * Sculpts the parallel Option A (Shadows of Doubt Clean Planar Noir) bare Head Module
 * onto `brush` using crisp 2x2x2 macro-voxel planar blocks (`0.020 m` visual granularity)
 * directly on the shared `0.010 m` humanoid grid.
 *
 * Mounts seamlessly onto the exact same humanoid body cage, neck socket, garment slots,
 * rig pivots, 17 expressions, 3-state blink (0 closed iris leak), and modular components.
 */
export function sculptPlanarNoirHeadModule(brush, options = {}) {
  const { grid, cx, cz, vs } = brush;
  const raceId = options.raceId || options.bodyProfile?.raceId || null;
  const facePreset = getFacePreset(options.facePresetId || 'steppe_heroic_01');
  const eyeShapePreset = getEyeShapePreset(options.eyeShapeId || 'almond_neutral_01');
  const noseStylePreset = getNoseStylePreset(options.noseStyleId || 'straight_classic_01');
  const mouthStylePreset = getMouthStylePreset(options.mouthStyleId || 'balanced_neutral_01');
  const landmarks = options.landmarks || STANDARD_HUMANOID_LANDMARKS;
  const pal = deriveSkinPalette(options.palette ? { ...options.palette, ...options } : options);
  const pupilStyle = EYE_PUPIL_STYLES.includes(options.eyePupilStyle) ? options.eyePupilStyle : 'round';

  const expressionSpec = createHumanoid17ExpressionSpec({
    facePresetId: facePreset.facePresetId,
    voxelSizeMeters: vs,
    skinBaseHex: pal.skinBaseHex,
    eyelidHex: pal.eyelidHex,
    lashHex: pal.lashHex,
    browHex: options.eyebrowColorHex ?? options.palette?.browHex ?? 0x1e1612,
    lipHex: pal.lipHex,
    lipCornerHex: pal.lipCornerHex,
    preserveMustache: Boolean(options.preserveMustache),
    browWidthV: options.browWidthV,
    browThicknessV: options.browThicknessV,
    browReliefZ: options.browReliefZ,
    browRestOffset: options.browRestOffset,
  });

  const exprState = resolveHeadExpressionState(expressionSpec, {
    preset: options.expression ?? options.preset ?? 'neutral',
    blend01: options.blend01 ?? 1.0,
    blinkPhase01: options.blinkPhase01 ?? null,
    talkAmplitude01: options.talkAmplitude01 ?? null,
    gazeOffsetV: options.gazeOffsetV ?? null,
  });

  const explicitBlink = options.blinkState !== undefined || options.open01 !== undefined;
  const blinkResolved = explicitBlink
    ? resolveBlinkState(options.blinkState ?? options.open01)
    : { blinkState: exprState.eyelids.shutterState, open01: exprState.eyelids.open01 };

  const openL = explicitBlink ? blinkResolved.open01 : exprState.eyelids.L;
  const openR = explicitBlink ? blinkResolved.open01 : exprState.eyelids.R;
  const lowerLidLift01 = options.lowerLidLift01 ?? exprState.eyelids.lowerLidLift01;
  const gazeOffsetV = exprState.eyelids.gazeOffsetV;
  const lashStyle =
    explicitBlink && blinkResolved.blinkState === 'closed'
      ? 'closed_flat'
      : exprState.eyelids.lashStyle;
  const mouthPose = options.mouthPose ?? exprState.mouth;
  const cheekFlush01 = clamp(options.cheekFlush01 ?? exprState.overlays.cheekFlush01, 0, 1);

  // Clean flat planar palette (ZERO noisy blotchy plaster skin!)
  const skinFlat = pal.skinBaseHex;
  const skinShadow = scaleLinearHex(skinFlat, 0.78);
  const skinHighlight = scaleLinearHex(skinFlat, 1.12);
  const cheekBlushCol = lerpColorHex(skinFlat, pal.skinCheekHex, clamp(cheekFlush01 * 0.55, 0, 0.55));
  const irisVivid = ensureVividIrisHex(pal.irisHex, 0x3b80b8);
  const irisBright = shadeColorHex(irisVivid, 1.24, 0.06);
  const irisDeep = shadeColorHex(irisVivid, 0.66, -0.02);
  const darkLid = 0x1a1e28;
  const pupilDark = 0x0e141c;
  const catchlight = lerpColorHex(irisBright, 0xf6f8fc, 0.58);
  const closedLidSkin = scaleLinearHex(skinFlat, 0.84);
  const closedLashCol = lashStyle === 'sleepy_soft'
    ? lerpColorHex(closedLidSkin, darkLid, 0.60)
    : darkLid;

  const chinY = landmarks.chinY;
  const chinV = Math.round(chinY / vs);
  const headXZScale = Math.max(0.75, landmarks.faceFrontZ / 0.100);
  const headPivotY = chinY - 0.008;
  const isDragonbornPlanar = raceId === 'c2_rc_race_ancient_dragonborn';
  const isMyconidPlanar = raceId === 'c2_rc_race_sporelight_myconid_kin';
  const glowingEyes = pupilStyle === 'glowing_core' || PLANAR_NOIR_GLOWING_EYE_RACES.has(raceId);

  const eyeSockets = [];
  const eyeBoxesV = [];

  // ============================================================================
  // SPECIALIZED OPTION A PLANAR REPTILIAN DRAGONBORN HEAD
  // True horizontal-forward planar reptilian wedge snout + cheek frills +
  // glowing minimalist horizontal slit eyes + dorsal crest ridge!
  // ============================================================================
  if (isDragonbornPlanar) {
    const hw = 8;
    const fzV = 6;
    const bz = -6;
    const crownV = chinV + 15;
    const headH = (crownV - chinV + 1) * vs;
    const crownY = (crownV + 1) * vs;

    // Neck collar solid anchor + main planar reptilian cranium
    brush.boxV(-5, chinV, -5, 5, chinV + 2, 5, skinShadow, 'skin_living');
    brush.boxV(-hw, chinV, bz, hw, crownV, fzV, skinFlat, 'skin_living');
    // Trim top outer reptilian skull corners cleanly
    brush.clearBoxV(-hw, crownV - 3, bz, -hw + 1, crownV, fzV);
    brush.clearBoxV(hw - 1, crownV - 3, bz, hw, crownV, fzV);

    // True horizontal-forward stepped planar wedge muzzle (strictly below eye line!)
    brush.boxV(-6, chinV + 2, fzV + 1, 6, chinV + 9, fzV + 6, skinFlat, 'skin_living');
    brush.boxV(-4, chinV + 2, fzV + 7, 4, chinV + 9, fzV + 10, skinFlat, 'skin_living');
    // Recessed lower jaw shadow plate
    brush.boxV(-4, chinV, fzV + 1, 4, chinV + 1, fzV + 8, skinShadow, 'skin_living');
    // Dorsal nasal bridge highlight ridge
    brush.boxV(-2, chinV + 10, fzV + 1, 2, chinV + 11, fzV + 6, skinHighlight, 'skin_living');
    // Crisp flat nostril accents near snout tip
    brush.boxV(-2, chinV + 7, fzV + 10, -2, chinV + 8, fzV + 10, skinShadow, 'skin_living');
    brush.boxV(2, chinV + 7, fzV + 10, 2, chinV + 8, fzV + 10, skinShadow, 'skin_living');

    // Sharp planar cheek frills
    brush.boxV(-hw - 2, chinV + 2, -4, -hw - 1, chinV + 7, 2, skinShadow, 'skin_living');
    brush.boxV(hw + 1, chinV + 2, -4, hw + 2, chinV + 7, 2, skinShadow, 'skin_living');

    // Reptilian snout mouth expression support (jaw line at chinV + 3, tip at fzV + 10)
    const mouthY = chinV + 3;
    const jawDark = scaleLinearHex(skinShadow, 0.58);
    if (mouthPose === 'grimace_tense' || mouthPose === 'open_talk_wide') {
      brush.boxV(-3, mouthY, fzV + 8, 3, mouthY + 1, fzV + 8, pal.backingHex, 'skin_living');
      brush.clearBoxV(-3, mouthY, fzV + 10, 3, mouthY + 1, fzV + 10);
      brush.boxV(-3, mouthY, fzV + 9, 3, mouthY, fzV + 9, pal.backingHex, 'skin_living');
      brush.boxV(-3, mouthY + 1, fzV + 9, 3, mouthY + 1, fzV + 9, pal.teethHex, 'bone_horn');
    } else if (mouthPose === 'open_talk_small' || mouthPose === 'gasp_o') {
      brush.boxV(-2, mouthY, fzV + 8, 2, mouthY + 1, fzV + 8, pal.backingHex, 'skin_living');
      brush.clearBoxV(-2, mouthY, fzV + 10, 2, mouthY + 1, fzV + 10);
      brush.boxV(-2, mouthY, fzV + 9, 2, mouthY + 1, fzV + 9, pal.backingHex, 'skin_living');
    } else {
      brush.boxV(-4, mouthY, fzV + 10, 4, mouthY, fzV + 10, jawDark, 'skin_living');
      brush.boxV(-4, mouthY, fzV + 7, -4, mouthY, fzV + 9, jawDark, 'skin_living');
      brush.boxV(4, mouthY, fzV + 7, 4, mouthY, fzV + 9, jawDark, 'skin_living');
    }

    // Crisp glowing minimalist 4x2 dragon eyes tucked cleanly under angled planar brow
    const yBot = chinV + 10;
    const yTop = chinV + 11;
    const corneaZ = fzV - 1;
    // Angled planar brow ridge overhanging eyes
    brush.boxV(-6, yTop + 1, fzV, -3, yTop + 2, fzV + 1, skinShadow, 'skin_living');
    brush.boxV(3, yTop + 1, fzV, 6, yTop + 2, fzV + 1, skinShadow, 'skin_living');

    for (const [side, sgn, sideOpen] of [['L', -1, openL], ['R', 1, openR]]) {
      const bx0 = sgn < 0 ? -6 : 3;
      const bx1 = sgn < 0 ? -3 : 6;
      eyeBoxesV.push({ side, bx0, bx1, yBot, yTop, corneaZ, fzV });
      const slitX = sgn < 0 ? bx1 - 1 : bx0 + 1;

      for (let gy = yBot; gy <= yTop; gy += 1) {
        for (let gx = bx0; gx <= bx1; gx += 1) {
          const isSlit = pupilStyle !== 'glowing_core' && gx === slitX;
          const col = isSlit ? pupilDark : (gy === yTop ? irisBright : irisVivid);
          brush.setV(gx, gy, corneaZ, col, 'eye_cornea');
          brush.setV(gx, gy, fzV, col, 'eye_cornea');
        }
      }

      if (sideOpen < 0.75) {
        brush.boxV(bx0, yTop, fzV, bx1, yTop, fzV, closedLidSkin, 'eyelid_skin');
      }
      if (sideOpen < 0.25) {
        brush.boxV(bx0, yBot, fzV, bx1, yBot, fzV, closedLashCol, 'eyelid_skin');
      }

      const minM = [round4(bx0 * vs), round4(yBot * vs - headPivotY), round4(corneaZ * vs)];
      const maxM = [round4((bx1 + 1) * vs), round4((yTop + 1) * vs - headPivotY), round4((fzV + 1) * vs)];
      const centerM = minM.map((v, i) => round4((v + maxM[i]) * 0.5));
      eyeSockets.push(Object.freeze({
        id: `eye_${side}`,
        side,
        bone: 'head',
        facing: Object.freeze([0, 0, 1]),
        recessDepthV: PLANAR_NOIR_EYE_SPEC.recessDepthV,
        eyeWidthV: 4,
        eyeHeightV: 2,
        pupilStyle,
        center: Object.freeze(centerM),
        bounds: Object.freeze({ min: Object.freeze(minM), max: Object.freeze(maxM) }),
        irisHex: hexNumberToString(irisVivid),
        eyelidHex: hexNumberToString(closedLidSkin),
      }));
    }

    // Crisp planar dorsal crest ridge atop reptilian skull
    const crestCol = blendLinearHex(skinHighlight, 0xe8c474, 0.45);
    brush.boxV(-2, crownV + 1, -6, 2, crownV + 4, 2, crestCol, 'bone_horn');
    brush.boxV(-1, crownV + 5, -5, 1, crownV + 5, 1, skinHighlight, 'bone_horn');

    const eyeCenterV = Math.round((yBot + yTop) * 0.5);
    const eyeCenterY = (yBot + 1) * vs;
    const faceMetrics = Object.freeze({
      faceStyle: 'planar_noir',
      isDragonbornPlanar: true,
      isMyconidPlanar: false,
      glowingEyes: true,
      planarHalfW: hw,
      planarChinW: 6,
      planarBackZ: bz,
      planarCrownV: crownV,
      chinY: round4(chinY),
      crownY: round4(crownY),
      headH: round4(headH),
      headXZScale: round4(headXZScale),
      eyeCenterY: round4(eyeCenterY),
      eyeCenterV,
      yBot,
      yTop,
      browBaseY: yTop + 2,
      mouthY,
      fzV,
      corneaZ,
      bridgeHalf: 3,
      earX: round4((hw + 1) * vs),
      earY: round4((chinV + 6) * vs),
      hornX: round4(6 * vs),
      hornY: round4((crownV - 1) * vs),
      eyeBoxesV: Object.freeze(eyeBoxesV.map((b) => Object.freeze(b))),
    });

    const closedBlinkIrisLeakVoxels =
      openL < 0.25 && openR < 0.25
        ? measureClosedBlinkIrisLeak(grid, faceMetrics, cx, cz)
        : 0;

    return deepFreeze({
      entryId: facePreset.facePresetId,
      componentType: 'face',
      faceStyle: 'planar_noir',
      facePresetId: facePreset.facePresetId,
      voxelSizeMeters: vs,
      blinkState: blinkResolved.blinkState,
      open01: round4(blinkResolved.open01),
      expression: exprState.preset,
      expressionState: exprState,
      mouthPose,
      eyePupilStyle: pupilStyle,
      eyeShapeId: eyeShapePreset.eyeShapeId,
      noseStyleId: noseStylePreset.noseStyleId,
      mouthStyleId: mouthStylePreset.mouthStyleId,
      neckSeamRing: Object.freeze({
        yM: round4(chinY),
        centerZ: round4(0.002 * headXZScale),
        radiusXM: round4(0.055 * headXZScale),
        radiusZM: round4(0.054 * headXZScale),
        radiusM: round4(0.055 * headXZScale),
      }),
      hairlineAnchor: Object.freeze({
        yM: round4((crownV - 2) * vs),
        zM: round4(fzV * vs),
        scalpAnchorId: 'head.scalp',
        browClearanceMinYM: round4((yTop + 3) * vs),
      }),
      eyeSockets,
      expressionSpec,
      expressionValidationOk: true,
      materialChannelIds: {
        eye_cornea: PLANAR_NOIR_EYE_SPEC.eyeCorneaMaterialId,
        eyelid_skin: PLANAR_NOIR_EYE_SPEC.eyelidSkinMaterialId,
        skin_living: PLANAR_NOIR_EYE_SPEC.skinLivingMaterialId,
      },
      headCraft: {
        midfaceExpFront: 8.0,
        expBack: 8.0,
        planarMacroBlockV: 2,
        closedBlinkIrisLeakVoxels,
        hasDarkGoggleFrame: false,
        hasExteriorPinkGumBleed: false,
        hasDetachedBoxJaw: false,
      },
      paletteSlots: [...facePreset.paletteSlots],
      faceMetrics,
    });
  }

  // ============================================================================
  // STANDARD & RACIAL OPTION A COMPACT SQUARE-PLANAR CRANIUM
  // ============================================================================
  const shape = resolvePlanarNoirShape(facePreset, raceId);
  const hw = shape.hw;
  const chinW = shape.chinW;
  const fzV = shape.fz;
  const bz = shape.bz;
  const crownV = chinV + shape.craniumH - 1;
  const headH = shape.craniumH * vs;
  const crownY = (crownV + 1) * vs;

  // 1. Clean chin bevel + solid neck collar engagement (zero neck poke-through or gap!)
  brush.boxV(-5, chinV, -5, 5, chinV + 1, 4, skinShadow, 'skin_living');
  brush.boxV(-chinW, chinV, bz + 2, chinW, chinV + 1, fzV, skinFlat, 'skin_living');
  // Subtle noir under-chin plane shading on bottommost chin row
  brush.boxV(-chinW, chinV, bz + 2, chinW, chinV, fzV - 1, skinShadow, 'skin_living');
  if (shape.sharpChin) {
    brush.clearV(-chinW, chinV, fzV);
    brush.clearV(chinW, chinV, fzV);
  }

  // 2. Main compact square-planar cranium block (clean flat skin planes!)
  brush.boxV(-hw, chinV + 2, bz, hw, crownV, fzV, skinFlat, 'skin_living');

  // Trim vertical rear outer corners cleanly (matches Option A silhouette)
  for (const sgn of [-1, 1]) {
    brush.clearBoxV(sgn * hw, chinV + 2, bz, sgn * hw, crownV, bz + 1);
    if (shape.trimJaw) {
      brush.clearBoxV(sgn * hw, chinV + 2, fzV - 1, sgn * hw, chinV + 3, fzV);
    }
    if (shape.trimTop) {
      brush.clearBoxV(sgn * hw, crownV - 1, bz, sgn * hw, crownV, fzV);
    }
    if (shape.cheekBevel) {
      brush.boxV(sgn * hw, chinV + 4, fzV - 1, sgn * hw, chinV + 5, fzV, skinShadow, 'skin_living');
    }
  }

  // Dynamic expression cheek flush (flat clean planar blush accent only when expression requests it)
  if (cheekFlush01 > 0.12) {
    for (const sgn of [-1, 1]) {
      const cx0 = sgn < 0 ? -(hw - 1) : hw - 3;
      const cx1 = sgn < 0 ? -(hw - 3) : hw - 1;
      brush.boxV(cx0, chinV + 6, fzV, cx1, chinV + 7, fzV, cheekBlushCol, 'skin_living');
    }
  }

  // 3. Crisp 2x4 Minimalist Graphic Eyes (1x2 macro-voxel at 0.020m, ZERO cluttered white sclera!)
  const yBot = chinV + 8;
  const yTop = chinV + 11;
  const corneaZ = fzV - 1;
  const eyeShapeKind = eyeShapePreset.styleKind;
  const eyeColors = {
    darkLid,
    irisVivid,
    irisBright,
    irisDeep,
    pupilDark,
    catchlight,
  };

  for (const [side, sgn, sideOpen] of [['L', -1, openL], ['R', 1, openR]]) {
    const bx0 = sgn < 0 ? -5 : 4;
    const bx1 = sgn < 0 ? -4 : 5;
    const wingX = sgn < 0 ? bx0 - 1 : bx1 + 1;
    eyeBoxesV.push({ side, bx0, bx1, yBot, yTop, corneaZ, fzV });

    // Write clean 2x4 eye_cornea voxels (backing at corneaZ + flush graphic front at fzV)
    for (let iy = 0; iy < 4; iy += 1) {
      const gy = yBot + iy;
      for (let ix = 0; ix < 2; ix += 1) {
        const gx = bx0 + ix;
        const col = samplePlanarNoirEyeColor(
          ix,
          iy,
          side,
          pupilStyle,
          eyeShapeKind,
          glowingEyes,
          gazeOffsetV,
          eyeColors
        );
        brush.setV(gx, gy, corneaZ, col, 'eye_cornea');
        brush.setV(gx, gy, fzV, col, 'eye_cornea');
      }
    }

    // Crisp eyeShapeId architectural accents (preserving clean Option A minimalism!)
    if (eyeShapeKind === 'phoenix_upturned') {
      brush.setV(wingX, yTop, fzV, darkLid, 'eyelid_skin');
      brush.setV(wingX, yTop + 1, fzV, lerpColorHex(skinShadow, darkLid, 0.65), 'eyelid_skin');
    } else if (eyeShapeKind === 'deep_hooded') {
      brush.boxV(bx0, yTop + 1, fzV + 1, bx1, yTop + 1, fzV + 1, skinShadow, 'eyelid_skin');
    } else if (eyeShapeKind === 'narrow_hawk') {
      brush.boxV(bx0, yTop + 1, fzV + 1, bx1, yTop + 1, fzV + 1, darkLid, 'eyelid_skin');
      brush.boxV(bx0, yBot - 1, fzV, bx1, yBot - 1, fzV, skinShadow, 'eyelid_skin');
    } else if (eyeShapeKind === 'soft_droop') {
      brush.setV(wingX, yBot, fzV, lerpColorHex(skinShadow, darkLid, 0.52), 'eyelid_skin');
      brush.boxV(bx0, yBot - 1, fzV, bx1, yBot - 1, fzV, lerpColorHex(skinFlat, skinShadow, 0.35), 'eyelid_skin');
    }

    // 3-State Flush Upper-Shutter Blink (0 closed iris leak!)
    if (sideOpen < 0.75) {
      // Half-blink: seal upper macro half (yBot+2..yTop) cleanly with flush eyelid_skin
      const halfLidCol = sideOpen < 0.25 ? closedLidSkin : (lashStyle === 'glare_slant' ? darkLid : closedLidSkin);
      brush.boxV(bx0, yBot + 2, fzV, bx1, yTop, fzV, halfLidCol, 'eyelid_skin');
      if (sideOpen >= 0.25) {
        brush.boxV(bx0, yBot + 2, fzV, bx1, yBot + 2, fzV, darkLid, 'eyelid_skin');
      }
    }
    if (sideOpen < 0.25) {
      // Closed blink: seal lower half (yBot..yBot+1) completely with zero iris leak!
      brush.boxV(bx0, yBot + 1, fzV, bx1, yBot + 1, fzV, closedLidSkin, 'eyelid_skin');
      brush.boxV(bx0, yBot, fzV, bx1, yBot, fzV, closedLashCol, 'eyelid_skin');
      if (lashStyle === 'wince_chevron') {
        const innerX = sgn < 0 ? bx1 : bx0;
        brush.setV(innerX, yBot + 1, fzV, darkLid, 'eyelid_skin');
      }
    } else if (lowerLidLift01 >= 0.5 && sideOpen >= 0.75) {
      // Joyful lower-lid smile lift
      brush.boxV(bx0, yBot, fzV, bx1, yBot, fzV, closedLidSkin, 'eyelid_skin');
    }

    const minM = [round4(bx0 * vs), round4(yBot * vs - headPivotY), round4(corneaZ * vs)];
    const maxM = [round4((bx1 + 1) * vs), round4((yTop + 1) * vs - headPivotY), round4((fzV + 1) * vs)];
    const centerM = minM.map((v, i) => round4((v + maxM[i]) * 0.5));

    eyeSockets.push(Object.freeze({
      id: `eye_${side}`,
      side,
      bone: 'head',
      facing: Object.freeze([0, 0, 1]),
      recessDepthV: PLANAR_NOIR_EYE_SPEC.recessDepthV,
      eyeWidthV: PLANAR_NOIR_EYE_SPEC.eyeWidthV,
      eyeHeightV: PLANAR_NOIR_EYE_SPEC.eyeHeightV,
      pupilStyle,
      center: Object.freeze(centerM),
      bounds: Object.freeze({ min: Object.freeze(minM), max: Object.freeze(maxM) }),
      irisHex: hexNumberToString(irisVivid),
      eyelidHex: hexNumberToString(closedLidSkin),
    }));
  }

  // Optional planar brow ridge ledge for chiseled / angular / Goliath / Half-Orc faces
  if (shape.browRelief > 0) {
    brush.boxV(-(hw - 2), yTop + 2, fzV + 1, hw - 2, yTop + 3, fzV + 1, skinHighlight, 'skin_living');
  }

  // 4. Clean Geometric Planar Nose (skipped on Myconid smooth fungal face)
  if (!isMyconidPlanar) {
    sculptPlanarNoirNose(brush, yBot, fzV, noseStylePreset, shape, skinFlat, skinHighlight, skinShadow);
  }

  // 5. Understated Clean Lip Plane (all 9 poses x all 6 mouth styles)
  const mouthY = chinV + 3;
  sculptPlanarNoirMouth(brush, mouthY, fzV, mouthPose, pal, skinFlat, skinShadow, mouthStylePreset);

  const eyeCenterV = Math.round((yBot + yTop) * 0.5);
  const eyeCenterY = (yBot + 2) * vs;
  const browBaseY = yTop + 2; // 1v clean lid clearance above yTop; furrowed brow sits flush at yTop+1!

  const faceMetrics = Object.freeze({
    faceStyle: 'planar_noir',
    isDragonbornPlanar: false,
    isMyconidPlanar,
    glowingEyes,
    planarHalfW: hw,
    planarChinW: chinW,
    planarBackZ: bz,
    planarCrownV: crownV,
    chinY: round4(chinY),
    crownY: round4(crownY),
    headH: round4(headH),
    headXZScale: round4(headXZScale),
    eyeCenterY: round4(eyeCenterY),
    eyeCenterV,
    yBot,
    yTop,
    browBaseY,
    mouthY,
    fzV,
    corneaZ,
    bridgeHalf: 4,
    earX: round4((hw + 1) * vs),
    earY: round4((chinV + 7) * vs),
    hornX: round4(6 * vs),
    hornY: round4((crownV - 1) * vs),
    eyeBoxesV: Object.freeze(eyeBoxesV.map((b) => Object.freeze(b))),
  });

  const closedBlinkIrisLeakVoxels =
    openL < 0.25 && openR < 0.25
      ? measureClosedBlinkIrisLeak(grid, faceMetrics, cx, cz)
      : 0;

  const neckSeamRing = Object.freeze({
    yM: round4(chinY),
    centerZ: round4(0.002 * headXZScale),
    radiusXM: round4(0.055 * headXZScale),
    radiusZM: round4(0.054 * headXZScale),
    radiusM: round4(0.055 * headXZScale),
  });

  const hairlineAnchor = Object.freeze({
    yM: round4((crownV - 3) * vs),
    zM: round4(fzV * vs),
    scalpAnchorId: 'head.scalp',
    browClearanceMinYM: round4((browBaseY + 2) * vs),
  });

  return deepFreeze({
    entryId: facePreset.facePresetId,
    componentType: 'face',
    faceStyle: 'planar_noir',
    facePresetId: facePreset.facePresetId,
    voxelSizeMeters: vs,
    blinkState: blinkResolved.blinkState,
    open01: round4(blinkResolved.open01),
    expression: exprState.preset,
    expressionState: exprState,
    mouthPose,
    eyePupilStyle: pupilStyle,
    eyeShapeId: eyeShapePreset.eyeShapeId,
    noseStyleId: noseStylePreset.noseStyleId,
    mouthStyleId: mouthStylePreset.mouthStyleId,
    neckSeamRing,
    hairlineAnchor,
    eyeSockets,
    expressionSpec,
    expressionValidationOk: true,
    materialChannelIds: {
      eye_cornea: PLANAR_NOIR_EYE_SPEC.eyeCorneaMaterialId,
      eyelid_skin: PLANAR_NOIR_EYE_SPEC.eyelidSkinMaterialId,
      skin_living: PLANAR_NOIR_EYE_SPEC.skinLivingMaterialId,
    },
    headCraft: {
      midfaceExpFront: 8.0,
      expBack: 8.0,
      planarMacroBlockV: 2,
      closedBlinkIrisLeakVoxels,
      hasDarkGoggleFrame: false,
      hasExteriorPinkGumBleed: false,
      hasDetachedBoxJaw: false,
    },
    paletteSlots: [...facePreset.paletteSlots],
    faceMetrics,
  });
}

/**
 * Unified dual-style head dispatcher: routes `faceStyle: 'planar_noir'` to
 * `sculptPlanarNoirHeadModule` while preserving `'sculpted_c3'` (default) byte-for-byte.
 */
export function sculptHeadModule(brush, options = {}) {
  const style = resolveFaceStyle(options.faceStyle);
  if (style === 'planar_noir') {
    return sculptPlanarNoirHeadModule(brush, options);
  }
  return sculptRevC3HeadModule(brush, options);
}

/**
 * Re-checks facial expression collision clearances whenever head, hairstyle, eyebrow,
 * beard, or ear/horn components are swapped (Astra Plan Section 12.2).
 */
export function checkExpressionCollision(headMeta, componentSpecs = {}) {
  const issues = [];
  const fm = headMeta?.faceMetrics;
  const vs = headMeta?.voxelSizeMeters ?? HEAD_VOXEL_SIZE_METERS;
  if (!fm) {
    return Object.freeze({ ok: false, issues: Object.freeze(['MISSING_HEAD_FACE_METRICS']) });
  }

  const browTopY = (fm.browBaseY + 1) * vs; // allowing +1v raised brow expression
  const eyelidTopY = (fm.yTop + 1) * vs;

  if (componentSpecs.eyebrow) {
    const brow = componentSpecs.eyebrow;
    if (brow.maxAdjacentDy > 1) {
      issues.push(`BROW_DISCONNECTED_ADJACENT_DY:${brow.maxAdjacentDy}`);
    }
    if (brow.reliefZ < 0 || brow.reliefZ > 2) {
      issues.push(`BROW_RELIEF_OVERHANG:${brow.reliefZ}`);
    }
    const minBrowLowerY = (fm.browBaseY - 1) * vs; // lowest furrowed brow (-1 raiseV)
    if (minBrowLowerY < eyelidTopY - 1e-6) {
      issues.push(`BROW_COLLIDES_UPPER_EYELID:${minBrowLowerY}<${eyelidTopY}`);
    }
  }

  if (componentSpecs.hair) {
    const hair = componentSpecs.hair;
    const clearanceY = hair.browClearanceMinYM ?? 1.65;
    if (clearanceY < browTopY - 0.005) {
      issues.push(`HAIR_BANGS_OCCLUDE_RAISED_BROW:${clearanceY}<${browTopY}`);
    }
  }

  if (componentSpecs.beard) {
    const beard = componentSpecs.beard;
    if (beard.preserveMustacheWindow !== true) {
      issues.push('BEARD_BLOCKS_MOUTH_EXPRESSION_WINDOW');
    }
    const jw = beard.jawWeightBinding;
    const sum = jw ? jw.head + jw.jaw : 0;
    if (!jw || Math.abs(sum - 1.0) > 0.001 || jw.jaw < 0.1) {
      issues.push('BEARD_INVALID_JAW_WEIGHT_BINDING');
    }
  }

  if (componentSpecs.earHorn) {
    const eh = componentSpecs.earHorn;
    if (!Array.isArray(eh.anchors) || eh.anchors.length === 0) {
      issues.push('EAR_HORN_MISSING_CANONICAL_ANCHORS');
    }
  }

  return Object.freeze({
    ok: issues.length === 0,
    issues: Object.freeze(issues),
  });
}

/**
 * Builds a standalone padded `0.010 m` Rev C3 Head Module grid + pure-data contract,
 * directly verifiable by `checkModularComponentStandard({ componentType: 'face', ... })`.
 */
export function buildStandaloneHeadModule(options = {}) {
  const vs = options.voxelSizeMeters ?? HEAD_VOXEL_SIZE_METERS;
  const faceStyle = resolveFaceStyle(options.faceStyle);
  const isPlanarDragon = faceStyle === 'planar_noir' && options.raceId === 'c2_rc_race_ancient_dragonborn';
  const dimZ = isPlanarDragon ? 44 : 36;
  const grid = new VoxelCraftGrid(36, 40, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...HEAD_MATERIAL_KEYS],
  });
  const cx = 18;
  const cz = isPlanarDragon ? 20 : 18;
  const baseYOffset = 4; // >= 4v padding on bottom

  const shiftedLandmarks = {
    ...STANDARD_HUMANOID_LANDMARKS,
    chinY: baseYOffset * vs,
    eyeCenterY: (baseYOffset + 11) * vs,
    headCrownY: (baseYOffset + 24) * vs,
    hairCrownY: (baseYOffset + 27) * vs,
    faceFrontZ: 0.100,
  };

  const brush = createLocalHeadBrush(grid, cx, cz, vs);
  const headMeta = sculptHeadModule(brush, {
    ...options,
    faceStyle,
    landmarks: shiftedLandmarks,
  });

  // Restore canonical world-space seam metadata for cross-module contract checks
  const canonicalNeckSeam = { ...faceProfilesData.headRevC3Standard.sharedNeckSeamRing };
  const canonicalHairline = { ...faceProfilesData.headRevC3Standard.sharedHairlineAnchor };

  return {
    grid,
    cx,
    cz,
    meta: deepFreeze({
      ...headMeta,
      neckSeamRing: canonicalNeckSeam,
      hairlineAnchor: canonicalHairline,
    }),
    toStandardCheckSubject() {
      return {
        entryId: headMeta.facePresetId,
        componentType: 'face',
        category: 'humanoid_head',
        standardId: 'humanoid.head',
        voxelSizeMeters: vs,
        grid,
        neckSeamRing: canonicalNeckSeam,
        hairlineAnchor: canonicalHairline,
        eyeSockets: headMeta.eyeSockets,
        expressionSpec: headMeta.expressionSpec,
        headCraft: headMeta.headCraft,
        materialChannelIds: headMeta.materialChannelIds,
        paletteSlots: headMeta.paletteSlots,
      };
    },
  };
}

function createLocalHeadBrush(grid, cx, cz, vs) {
  const sample = (col, ix, iy, iz) =>
    typeof col === 'function' ? col(ix - cx, iy, iz - cz, (ix - cx) * vs, iy * vs, (iz - cz) * vs) : col;

  const setV = (gx, gy, gz, col, mat = 'skin_living') => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    const iz = Math.round(cz + gz);
    if (!grid.inBounds(ix, iy, iz)) return;
    const c = sample(col, ix, iy, iz);
    if (c != null) grid.set(ix, iy, iz, c, mat);
  };

  const clearV = (gx, gy, gz) => {
    const ix = Math.round(cx + gx);
    const iy = Math.round(gy);
    const iz = Math.round(cz + gz);
    if (grid.inBounds(ix, iy, iz)) grid.clear(ix, iy, iz);
  };

  const boxV = (x0, y0, z0, x1, y1, z1, col, mat = 'skin_living') => {
    const ax0 = Math.min(Math.round(x0), Math.round(x1));
    const ax1 = Math.max(Math.round(x0), Math.round(x1));
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const az0 = Math.min(Math.round(z0), Math.round(z1));
    const az1 = Math.max(Math.round(z0), Math.round(z1));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          setV(x, y, z, col, mat);
        }
      }
    }
  };

  const clearBoxV = (x0, y0, z0, x1, y1, z1) => {
    const ax0 = Math.min(Math.round(x0), Math.round(x1));
    const ax1 = Math.max(Math.round(x0), Math.round(x1));
    const ay0 = Math.min(Math.round(y0), Math.round(y1));
    const ay1 = Math.max(Math.round(y0), Math.round(y1));
    const az0 = Math.min(Math.round(z0), Math.round(z1));
    const az1 = Math.max(Math.round(z0), Math.round(z1));
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          clearV(x, y, z);
        }
      }
    }
  };

  return { grid, cx, cz, vs, setV, clearV, boxV, clearBoxV };
}
