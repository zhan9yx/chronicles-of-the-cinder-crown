/**
 * @file src/content/packs/races_classes/modular_parts/_modular_race_runtime.js
 * Shared zero-conflict 0.010m Modular V2 race assembler for Wave-13B.
 * Wraps ReusableHumanoidAnatomyCore, HumanoidBodyCage, and HeadModule (Rev C3, 17 expressions).
 * Zero `three` imports. Zero top-level voxel grid allocation.
 */

import {
  HUMANOID_MATERIAL_KEYS,
  PROTECTED_BODY_REGIONS,
  VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildBodyCage,
  buildCraftAssetHandle,
  buildV7HumanoidHandle,
  createHumanoidContracts,
  createMeterVoxelBrush,
  sculptReusableHumanoidCore,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  V7_BODY_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_STYLE_ID,
  buildV7Option3EyeSockets,
  buildV7SkeletonBindings,
  createPerInstancePaletteChannels,
  resolveBodyProfile,
  resolveV7BodyDimensions,
} from '../../../../avatar/HumanoidBodyCage.js';
import {
  V7_PLAYABLE_RACE_PRESETS,
  getV7PlayableRacePreset,
} from './v7_race_presets.js';
import {
  createHumanoid17ExpressionSpec,
} from '../../../../avatar/HeadModule.js';
import {
  attachHeadBoneAnchor,
  computeSteppeCanvasLayout,
} from '../../../../avatar/SteppeNomadBody.js';
import { sculptHalfOrcParts } from './half_orc_parts.js';
import { sculptUnderdarkDrowParts } from './underdark_drow_parts.js';
import {
  sculptHighElfStarEars,
  sculptWoodElfLeafEars,
} from './elven_ears_parts.js';
import { sculptGnomeClockworkParts } from './gnome_clockwork_parts.js';
import { sculptDwarvenBraidParts } from './dwarven_braid_parts.js';

const MODULAR_RACE_OVERLAY_SCULPTORS = Object.freeze({
  c2_rc_race_ironthorn_half_orc: Object.freeze({
    sculpt: sculptHalfOrcParts,
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_underdark_drow: Object.freeze({
    sculpt: sculptUnderdarkDrowParts,
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_astral_high_elf: Object.freeze({
    sculpt: (brush, lm, opts) => ({
      floatingAccentParts: [],
      modularParts: [sculptHighElfStarEars(brush, lm, opts)],
      surfaceMaterialOverlays: [],
    }),
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_wood_elf: Object.freeze({
    sculpt: (brush, lm, opts) => ({
      floatingAccentParts: [],
      modularParts: [sculptWoodElfLeafEars(brush, lm, opts)],
      surfaceMaterialOverlays: [],
    }),
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: false,
  }),
  c2_rc_race_clockwork_rock_gnome: Object.freeze({
    sculpt: sculptGnomeClockworkParts,
    defaultOpts: Object.freeze({}),
    respectsHideWithHat: true,
  }),
  c2_rc_race_copperanvil_shield_dwarf: Object.freeze({
    sculpt: sculptDwarvenBraidParts,
    defaultOpts: Object.freeze({ metalVariant: 'copperanvil_bronze' }),
    respectsHideWithHat: false,
  }),
  c2_rc_race_deepforge_gold_dwarf: Object.freeze({
    sculpt: sculptDwarvenBraidParts,
    defaultOpts: Object.freeze({ metalVariant: 'deepforge_gold' }),
    respectsHideWithHat: false,
  }),
});

export {
  HUMANOID_MATERIAL_KEYS,
  V7_BODY_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_PLAYABLE_RACE_PRESETS,
  V7_STYLE_ID,
  VOXEL_SIZE_METERS,
  getV7PlayableRacePreset,
};

function pickHex(override, fallback) {
  if (typeof override === 'number' && Number.isFinite(override)) return override & 0xffffff;
  if (typeof override === 'string') {
    const cleaned = override.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return parseInt(cleaned, 16);
  }
  return fallback & 0xffffff;
}

function toHexString(num) {
  return '#' + (num & 0xffffff).toString(16).padStart(6, '0');
}

const PUPIL_STYLE_TO_SHAPE = Object.freeze({
  round: 'Round',
  vertical_slit: 'VerticalSlit',
  horizontal_rect: 'HorizontalRect',
  glowing_core: 'GlowingCore',
  compound: 'Compound',
});

export function normalizePupilShape(pupilStyle = 'round', explicitShape = null) {
  if (typeof explicitShape === 'string' && explicitShape.trim()) {
    const clean = explicitShape.trim();
    if (PUPIL_STYLE_TO_SHAPE[clean.toLowerCase()]) return PUPIL_STYLE_TO_SHAPE[clean.toLowerCase()];
    return clean;
  }
  const raw = String(pupilStyle ?? 'round').trim();
  if (PUPIL_STYLE_TO_SHAPE[raw.toLowerCase()]) return PUPIL_STYLE_TO_SHAPE[raw.toLowerCase()];
  if (/^(Round|VerticalSlit|HorizontalRect|GlowingCore|Compound)$/.test(raw)) return raw;
  return 'Round';
}

function srgbChannelToLinear(c) {
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function computeIrisRelativeLuminance(hexVal) {
  const n = pickHex(hexVal, 0xa16220);
  const r = ((n >> 16) & 0xff) / 255;
  const g = ((n >> 8) & 0xff) / 255;
  const b = (n & 0xff) / 255;
  return 0.2126 * srgbChannelToLinear(r) + 0.7152 * srgbChannelToLinear(g) + 0.0722 * srgbChannelToLinear(b);
}

/**
 * Lift overly dark race irises (WCAG relative luminance < 0.35) to a crisp readable
 * iris luminance (>= 0.42) while preserving hue saturation as much as possible.
 */
export function ensureReadableIrisHex(rawHex, minThreshold = 0.35, targetLum = 0.44) {
  const base = pickHex(rawHex, 0xa16220);
  if (computeIrisRelativeLuminance(base) >= minThreshold) {
    return { hexInt: base, hexString: toHexString(base) };
  }
  let r = ((base >> 16) & 0xff) / 255;
  let g = ((base >> 8) & 0xff) / 255;
  let b = (base & 0xff) / 255;

  // Step 1: Hue-preserving saturation boost up to the peak channel ceiling
  const maxC = Math.max(r, g, b);
  if (maxC > 1e-4 && maxC < 1.0) {
    const scale = 1.0 / maxC;
    const boostedInt =
      ((Math.min(255, Math.round(r * scale * 255)) & 0xff) << 16) |
      ((Math.min(255, Math.round(g * scale * 255)) & 0xff) << 8) |
      (Math.min(255, Math.round(b * scale * 255)) & 0xff);
    if (computeIrisRelativeLuminance(boostedInt) >= targetLum) {
      let lo = 1.0;
      let hi = scale;
      for (let i = 0; i < 16; i += 1) {
        const mid = 0.5 * (lo + hi);
        const testInt =
          ((Math.min(255, Math.round(r * mid * 255)) & 0xff) << 16) |
          ((Math.min(255, Math.round(g * mid * 255)) & 0xff) << 8) |
          (Math.min(255, Math.round(b * mid * 255)) & 0xff);
        if (computeIrisRelativeLuminance(testInt) >= targetLum) hi = mid;
        else lo = mid;
      }
      const hexInt =
        ((Math.min(255, Math.round(r * hi * 255)) & 0xff) << 16) |
        ((Math.min(255, Math.round(g * hi * 255)) & 0xff) << 8) |
        (Math.min(255, Math.round(b * hi * 255)) & 0xff);
      return { hexInt, hexString: toHexString(hexInt) };
    }
    r = Math.min(1, r * scale);
    g = Math.min(1, g * scale);
    b = Math.min(1, b * scale);
  }

  // Step 2: Gentle tint lift toward crisp highlight white until relative luminance >= targetLum
  let lo = 0.0;
  let hi = 1.0;
  for (let i = 0; i < 18; i += 1) {
    const mid = 0.5 * (lo + hi);
    const tr = Math.min(255, Math.round((r + (1 - r) * mid) * 255));
    const tg = Math.min(255, Math.round((g + (1 - g) * mid) * 255));
    const tb = Math.min(255, Math.round((b + (1 - b) * mid) * 255));
    const testInt = ((tr & 0xff) << 16) | ((tg & 0xff) << 8) | (tb & 0xff);
    if (computeIrisRelativeLuminance(testInt) >= targetLum) hi = mid;
    else lo = mid;
  }
  const fr = Math.min(255, Math.round((r + (1 - r) * hi) * 255));
  const fg = Math.min(255, Math.round((g + (1 - g) * hi) * 255));
  const fb = Math.min(255, Math.round((b + (1 - b) * hi) * 255));
  const hexInt = ((fr & 0xff) << 16) | ((fg & 0xff) << 8) | (fb & 0xff);
  return { hexInt, hexString: toHexString(hexInt) };
}

export function resolveModularRaceMode(ctx = {}) {
  const safe = ctx && typeof ctx === 'object' ? ctx : {};
  const raw = String(safe.styleVariant ?? safe.outfitId ?? safe.variant ?? 'modular_v2').trim().toLowerCase();
  if (raw === 'modular_v2_base_body' || raw === 'base_body' || raw === 'bare' || raw === 'anatomy') {
    return { mode: 'modular_v2_base_body', showHat: false };
  }
  if (raw === 'modular_v2_hat_off' || raw === 'hat_off' || raw === 'no_hat') {
    return { mode: 'modular_v2_hat_off', showHat: false };
  }
  return { mode: 'modular_v2', showHat: safe.showHat !== false };
}

export function createModularRaceContracts({
  assetId,
  facePresetId = 'steppe_heroic_01',
  statureMeters = 1.76,
  irisHex = '#a16220',
  eyelidHex = '#3b2920',
  pupilStyle = 'round',
  pupilShape = null,
  archetype = 'agile_biped',
}) {
  const preset = getV7PlayableRacePreset(assetId);
  const bodyCage = buildBodyCage({ raceId: assetId, heightScale: 1.0 });
  const bodyProfile = resolveBodyProfile({ raceId: assetId, heightScale: 1.0 });
  const v7Dims = resolveV7BodyDimensions(bodyProfile, {
    gender: preset?.gender,
    archetype: preset?.archetype,
    heightScale: preset?.heightScale ?? 1.0,
  });
  const species = preset?.species || {};
  const v7Skel = buildV7SkeletonBindings(v7Dims, {
    pointedEars: species.earType === 'elf_long' || species.earType === 'drow_long' || species.earType === 'half_elf',
    gnomeEars: species.earType === 'gnome',
    fungalFrills: species.earType === 'myconid',
    horns: species.tieflingHorns === true,
    dragonCrest: species.draconicSnout === true,
    tail: species.tail === true,
  });

  const readableIris = ensureReadableIrisHex(preset?.palette?.eyeIris ?? irisHex);
  const resolvedPupilStyle = preset?.headSpec?.eyePupilStyle ?? pupilStyle;
  const canonicalShape = normalizePupilShape(resolvedPupilStyle, preset?.headSpec?.pupilShape ?? pupilShape);
  const eyeSockets = buildV7Option3EyeSockets(v7Dims, {
    irisHex: readableIris.hexString,
    eyelidHex: preset?.palette?.skinShade ? toHexString(preset.palette.skinShade) : eyelidHex,
    pupilStyle: resolvedPupilStyle,
    pupilShape: canonicalShape,
  });

  const resolvedStature = v7Dims.landmarksM.statureBareM || statureMeters;
  const expressionSpec = createHumanoid17ExpressionSpec({
    facePresetId: preset?.facePresetId ?? facePresetId,
    voxelSizeMeters: v7Dims.headPitchM,
  });
  const motionFit = Object.freeze({
    preset: 'humanoid',
    archetype,
    styleId: V7_STYLE_ID,
    statureMeters: resolvedStature,
    strideLengthMeters: Number((resolvedStature * 0.42).toFixed(2)),
    contacts: Object.freeze({
      L: Object.freeze({ bone: 'foot.L', offset: Object.freeze([-v7Dims.landmarksM.hipX, 0, 0.02]) }),
      R: Object.freeze({ bone: 'foot.R', offset: Object.freeze([v7Dims.landmarksM.hipX, 0, 0.02]) }),
    }),
  });
  return {
    bodyCage,
    v7Dimensions: v7Dims,
    eyeSockets,
    expressionSpec,
    bones: v7Skel.bones,
    bones27: v7Skel.bones27,
    skirtBones: v7Skel.skirtBones,
    racialAnchors: v7Skel.racialAnchors,
    sockets: bodyCage.sockets,
    extensionAnchors: bodyCage.extensionAnchors,
    bodyMask: bodyCage.bodyMask,
    motionFit,
  };
}

export function sculptOutfitBoots(brush, lm, bootHex, trimHex) {
  const footH = Math.max(0.06, lm.ankleY + 0.08);
  const footYTop = Math.min(lm.kneeY - 0.06, footH);
  const hipX = Math.max(0.075, lm.hipHalfWidth * 0.56);
  for (const s of [-1, 1]) {
    const cx = s * hipX;
    for (let y = 0; y <= Math.round(footYTop / 0.01); y++) {
      const ym = y * 0.01;
      const isCuff = ym >= footYTop - 0.025;
      const mat = isCuff ? 'leather_trim' : 'leather_matte';
      const col = isCuff ? trimHex : bootHex;
      const rx = 0.056 + (ym < 0.06 ? 0.010 : 0);
      const rzBack = 0.058 + (ym < 0.05 ? 0.018 : 0);
      const rzFront = ym < 0.06 ? 0.145 : 0.068;
      for (let x = Math.floor((cx - rx) / 0.01); x <= Math.ceil((cx + rx) / 0.01); x++) {
        for (let z = Math.floor(-rzBack / 0.01); z <= Math.ceil(rzFront / 0.01); z++) {
          const dx = (x * 0.01 - cx) / rx;
          const dz = z * 0.01 >= 0 ? (z * 0.01) / rzFront : (z * 0.01) / rzBack;
          if (dx * dx + dz * dz <= 1.0 && Math.abs(dx) <= 1.0) {
            if (ym < 0.02 || Math.abs(dx) > 0.72 || Math.abs(dz) > 0.72 || isCuff) {
              brush.setM(x * 0.01, ym, z * 0.01, col, mat);
            }
          }
        }
      }
    }
  }
}

export function sculptCircletBand(brush, lm, metalHex, gemHex) {
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const hScale = Math.min(1.05, headH / 0.24);
  const cy = lm.chinY + headH * 0.74;
  const rx = 0.104 * hScale;
  const rz = 0.114 * hScale;
  const steps = 64;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = Math.sin(a) * rx;
    const pz = Math.cos(a) * rz;
    brush.setM(px, cy, pz, metalHex, 'metal_gold');
    brush.setM(px, cy + 0.01, pz, metalHex, 'metal_gold');
  }
  // Front centerpiece crest
  for (let dx = -0.02; dx <= 0.0201; dx += 0.01) {
    brush.setM(dx, cy + 0.01, rz + 0.005, metalHex, 'metal_gold');
    brush.setM(dx, cy + 0.02, rz + 0.005, Math.abs(dx) < 0.011 ? gemHex : metalHex, Math.abs(dx) < 0.011 ? 'gem_emissive' : 'metal_gold');
  }
  brush.setM(0, cy + 0.03, rz + 0.005, metalHex, 'metal_gold');
}

function buildV7ModularPartMetadata(preset, isUnderlayer, hideWithHat) {
  const parts = [];
  const floating = [];
  const overlays = [];
  const sp = preset?.species || {};
  const id = preset?.assetId || '';

  if (sp.earType === 'elf_long' && id === 'c2_rc_race_astral_high_elf') {
    parts.push(Object.freeze({ partId: 'species_module_high_elf_star_ears', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 42 }));
  } else if (sp.earType === 'elf_long' && id === 'c2_rc_race_wood_elf') {
    parts.push(Object.freeze({ partId: 'species_module_wood_elf_leaf_ears', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 42 }));
  } else if (sp.earType === 'drow_long') {
    parts.push(Object.freeze({ partId: 'species_module_drow_swept_ears', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 42 }));
    parts.push(Object.freeze({ partId: 'species_module_drow_house_ear_cuffs', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 4 }));
  }
  if (sp.braidedBeard) {
    const metalVariant = sp.goldClasp ? 'deepforge_gold' : 'copperanvil_bronze';
    parts.push(Object.freeze({ partId: 'species_module_dwarven_beard_clasps', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', metalVariant, placedVoxels: 50 }));
  }
  if (sp.foreheadGoggles) {
    parts.push(Object.freeze({ partId: 'species_module_gnome_rounded_point_ears', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 36 }));
    parts.push(Object.freeze({
      partId: 'species_module_gnome_forehead_goggles',
      bone: 'head',
      overlay: true,
      faceStyle: 'option3_12p5mm',
      hiddenByHat: Boolean(hideWithHat),
      placedVoxels: hideWithHat ? 0 : 88,
    }));
  }
  if (sp.orcTusks) {
    parts.push(Object.freeze({ partId: 'species_module_half_orc_tusks', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 6 }));
    parts.push(Object.freeze({ partId: 'species_module_half_orc_brow_scars', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 2 }));
  }
  if (sp.lithoderm) {
    overlays.push(Object.freeze({ partId: 'species_surface_goliath_lithoderm', bone: 'head', materialKey: 'skin_living' }));
  }
  if (sp.tieflingHorns) {
    parts.push(Object.freeze({ partId: 'species_module_tiefling_horn_accents', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 96 }));
  }
  if (sp.dawnHalo) {
    const haloPart = Object.freeze({ partId: 'species_module_aasimar_celestial_halo', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 38 });
    parts.push(haloPart);
    floating.push(haloPart);
  }
  if (sp.draconicSnout) {
    parts.push(Object.freeze({ partId: 'species_head_module_draconic_snout', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 260 }));
    overlays.push(Object.freeze({ partId: 'species_surface_scaled_hide', bone: 'chest', materialKey: 'scale' }));
  }
  if (sp.tail) {
    parts.push(Object.freeze({
      partId: sp.draconicSnout ? 'species_module_draconic_tail' : 'species_module_tiefling_tail_pelvis',
      bone: 'tail',
      overlay: true,
      faceStyle: 'option3_12p5mm',
      placedVoxels: sp.draconicSnout ? 180 : 92,
    }));
  }
  if (sp.psionicBrow) {
    parts.push(Object.freeze({ partId: 'species_module_astral_psionic_brow_crest', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 4 }));
    overlays.push(Object.freeze({ partId: 'mark_overlay_astral_forearm_runes', bone: 'forearm.R', clothingOcclusionAware: true, materialKey: 'emissive_rune' }));
  }
  if (sp.mushroomCap) {
    parts.push(Object.freeze({ partId: 'species_head_module_myconid_gill_cap', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 1120 }));
    parts.push(Object.freeze({ partId: 'species_module_fungal_ear_frills', bone: 'head', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 40 }));
    if (!isUnderlayer) {
      parts.push(Object.freeze({ partId: 'species_surface_bioluminescent_spores', bone: 'chest', overlay: true, faceStyle: 'option3_12p5mm', placedVoxels: 3 }));
    }
  }
  return { parts, floating, overlays };
}

/**
 * Primary v7 Teardown 3.125 cm Body + 1.5625 cm C-Grip Hands & Neck +
 * Option-3 1.25 cm Head playable race assembler for all 17 canonical races.
 */
export function assembleV7PlayableRace(raceSpecOrId, ctx = {}) {
  const opts = ctx && typeof ctx === 'object' ? ctx : {};
  const raceId = typeof raceSpecOrId === 'string'
    ? raceSpecOrId
    : (raceSpecOrId?.assetId || raceSpecOrId?.id || 'c2_rc_race_morningstar_human');
  const preset = getV7PlayableRacePreset(raceId) || V7_PLAYABLE_RACE_PRESETS.c2_rc_race_morningstar_human;
  const recipeIn = opts.appearanceRecipe && typeof opts.appearanceRecipe === 'object' ? opts.appearanceRecipe : {};
  const dyeIn = opts.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};

  const rawMode = String(
    opts.outfitMode ?? opts.styleVariant ?? opts.outfitId ?? opts.variant ?? 'starter'
  ).trim().toLowerCase();
  const isUnderlayer = rawMode === 'bare' || rawMode === 'underlayer' || rawMode === 'v7_underlayer' || rawMode === 'v7_bare' || rawMode === 'base_body' || rawMode === 'anatomy';
  const outfitMode = isUnderlayer ? 'underlayer' : 'starter';
  const hideWithHat = Boolean(opts.hideWithHat ?? recipeIn.hideWithHat ?? (opts.showHat === false && preset.species?.foreheadGoggles));

  const mergedPalette = {
    ...preset.palette,
    ...(recipeIn.skinToneHex !== undefined || opts.skinToneHex !== undefined
      ? { skin: pickHex(recipeIn.skinToneHex ?? opts.skinToneHex, preset.palette.skin) }
      : {}),
    ...(recipeIn.hairColorHex !== undefined || opts.hairColorHex !== undefined
      ? { hair: pickHex(recipeIn.hairColorHex ?? opts.hairColorHex, preset.palette.hair) }
      : {}),
    ...(recipeIn.eyeIrisHex !== undefined || opts.eyeIrisHex !== undefined
      ? { eyeIris: ensureReadableIrisHex(pickHex(recipeIn.eyeIrisHex ?? opts.eyeIrisHex, preset.palette.eyeIris)).hexInt }
      : {}),
    ...(dyeIn.primary !== undefined || dyeIn.tunicHex !== undefined || opts.tunicHex !== undefined
      ? { tunic: pickHex(dyeIn.primary ?? dyeIn.tunicHex ?? opts.tunicHex, preset.palette.tunic) }
      : {}),
    ...(dyeIn.accent !== undefined || dyeIn.trimHex !== undefined || opts.trimHex !== undefined
      ? { trim: pickHex(dyeIn.accent ?? dyeIn.trimHex ?? opts.trimHex, preset.palette.trim) }
      : {}),
    ...(dyeIn.trouserHex !== undefined || dyeIn.secondary !== undefined || opts.trouserHex !== undefined
      ? { pants: pickHex(dyeIn.trouserHex ?? dyeIn.secondary ?? opts.trouserHex, preset.palette.pants) }
      : {}),
    ...(dyeIn.bootHex !== undefined || dyeIn.leather !== undefined || opts.bootHex !== undefined
      ? { boot: pickHex(dyeIn.bootHex ?? dyeIn.leather ?? opts.bootHex, preset.palette.boot) }
      : {}),
  };

  const partMeta = buildV7ModularPartMetadata(preset, isUnderlayer, hideWithHat);
  const entryId = opts.actorId || opts.entryId || preset.assetId;

  return buildV7HumanoidHandle(
    entryId,
    {
      raceId: preset.assetId,
      gender: opts.gender ?? recipeIn.gender ?? preset.gender,
      archetype: opts.archetype ?? preset.archetype,
      heightScale: opts.heightScale ?? recipeIn.heightScale ?? preset.heightScale,
      facePresetId: recipeIn.facePresetId ?? opts.facePresetId ?? preset.facePresetId,
      palette: mergedPalette,
      headSpec: preset.headSpec,
      species: preset.species,
      outfitSpec: preset.outfitSpec,
      outfitMode,
      outfitIdOverride: isUnderlayer ? 'underlayer' : preset.starterOutfitId,
      hideWithHat,
      speciesTaxonomy: typeof raceSpecOrId === 'object' ? raceSpecOrId?.speciesTaxonomy : null,
      modularParts: partMeta.parts,
      floatingAccentParts: partMeta.floating,
      surfaceMaterialOverlays: partMeta.overlays,
    },
    opts
  );
}

export function assembleModularRace(raceSpec, _unusedLegacyBuildFn = null, ctx = {}) {
  const opts = ctx && typeof ctx === 'object' ? ctx : {};
  const explicitVariant = String(opts.styleVariant ?? '').trim().toLowerCase();
  const useLegacy10mm = Boolean(
    opts.legacy10mm === true ||
    explicitVariant === 'modular_v2' ||
    explicitVariant === 'modular_v2_base_body' ||
    explicitVariant === 'modular_v2_hat_off'
  );
  if (!useLegacy10mm) {
    return assembleV7PlayableRace(raceSpec, opts);
  }
  const resolvedMode = resolveModularRaceMode(opts);

  const recipeIn = opts.appearanceRecipe && typeof opts.appearanceRecipe === 'object' ? opts.appearanceRecipe : {};
  const dyeIn = opts.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const isBaseBody = resolvedMode.mode === 'modular_v2_base_body';
  const showHat = resolvedMode.showHat && !isBaseBody;

  const skinToneHex = pickHex(recipeIn.skinToneHex ?? opts.skinToneHex, raceSpec.defaults.skinToneHex);
  const hairColorHex = pickHex(recipeIn.hairColorHex ?? opts.hairColorHex, raceSpec.defaults.hairColorHex);
  const rawEyeIrisHex = pickHex(recipeIn.eyeIrisHex ?? opts.eyeIrisHex, raceSpec.defaults.eyeIrisHex);
  const readableEyeIris = ensureReadableIrisHex(rawEyeIrisHex);
  const eyeIrisHex = readableEyeIris.hexInt;
  const resolvedPupilStyle = recipeIn.eyePupilStyle ?? raceSpec.defaults.eyePupilStyle ?? 'round';
  const resolvedPupilShape = normalizePupilShape(resolvedPupilStyle, recipeIn.pupilShape ?? raceSpec.defaults.pupilShape);
  const eyebrowColorHex = pickHex(recipeIn.eyebrowColorHex ?? opts.eyebrowColorHex, raceSpec.defaults.eyebrowColorHex ?? hairColorHex);
  const beardColorHex = pickHex(recipeIn.beardColorHex ?? opts.beardColorHex, raceSpec.defaults.beardColorHex ?? hairColorHex);

  const tunicHex = pickHex(dyeIn.primary ?? dyeIn.tunicHex ?? opts.tunicHex, raceSpec.defaults.underTunicMainHex);
  const tunicShadeHex = pickHex(dyeIn.primaryShade ?? opts.tunicShadeHex, raceSpec.defaults.underTunicShadeHex);
  const trimHex = pickHex(dyeIn.accent ?? dyeIn.trimHex ?? opts.trimHex, raceSpec.defaults.underTunicTrimHex);
  const trouserHex = pickHex(dyeIn.trouserHex ?? dyeIn.secondary ?? opts.trouserHex, raceSpec.defaults.trouserMainHex);
  const trouserShadeHex = pickHex(dyeIn.trouserShadeHex ?? opts.trouserShadeHex, raceSpec.defaults.trouserShadeHex);
  const bootHex = pickHex(dyeIn.bootHex ?? dyeIn.leather ?? opts.bootHex, raceSpec.defaults.bootHex ?? 0x5c3c24);

  const bodyProfile = buildBodyCage({
    raceId: raceSpec.assetId,
    heightScale: recipeIn.heightScale ?? opts.heightScale ?? 1.0,
    buildId: recipeIn.buildId ?? opts.buildId ?? raceSpec.defaults.buildId,
  });
  const bodyCage = bodyProfile;
  const lm = bodyCage.landmarks;
  const layout = computeSteppeCanvasLayout(bodyCage, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    extraHeadroomM: raceSpec.extraHeadroomM ?? 0.34,
    extraHalfXM: raceSpec.extraHalfXM ?? 0.28,
    extraHalfZM: raceSpec.extraHalfZM ?? 0.56,
  });

  const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: [...HUMANOID_MATERIAL_KEYS],
  });
  const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, VOXEL_SIZE_METERS);
  const MAT_ALIAS = {
    cloth_matte: 'woven_cloth',
    metal_gold: 'brass_metal',
    metal_steel: 'forged_metal',
    gem_emissive: 'glaze_gem',
    leather_matte: 'tanned_leather',
    leather_trim: 'tanned_leather',
    horn_keratin: 'bone_horn',
  };
  const MAT_SET = new Set(HUMANOID_MATERIAL_KEYS);
  brush.setM = (xm, ym, zm, col, mat = 'woven_cloth') => {
    const ix = Math.round(layout.cx + xm / VOXEL_SIZE_METERS);
    const iy = Math.round(ym / VOXEL_SIZE_METERS);
    const iz = Math.round(layout.cz + zm / VOXEL_SIZE_METERS);
    if (!grid.inBounds(ix, iy, iz)) return;
    const mapped = MAT_ALIAS[mat] || mat;
    const m = (MAT_SET.has(mapped) || grid._matIndexByKey?.has(mapped)) ? mapped : 'woven_cloth';
    grid.set(ix, iy, iz, col, m);
  };

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const sculpted = sculptReusableHumanoidCore(brush, {
    bodyProfile: bodyCage.bodyProfile || { raceId: raceSpec.assetId, heightScale: 1.0 },
    landmarks: lm,
    attireMode: isBaseBody ? 'base_anatomy' : 'under_layer',
    hideBaseBoots: false,
    underTunicMainHex: tunicHex,
    underTunicShadeHex: tunicShadeHex,
    underTunicTrimHex: trimHex,
    trouserMainHex: trouserHex,
    trouserShadeHex: trouserShadeHex,
    facePresetId: recipeIn.facePresetId ?? raceSpec.defaults.facePresetId ?? 'steppe_heroic_01',
    hairstyleId: recipeIn.hairstyleId ?? raceSpec.defaults.hairstyleId,
    eyebrowId: recipeIn.eyebrowId ?? raceSpec.defaults.eyebrowId,
    beardId: recipeIn.beardId ?? raceSpec.defaults.beardId ?? 'none',
    earHornAttachmentId: recipeIn.earHornAttachmentId ?? raceSpec.defaults.earHornAttachmentId ?? 'human_default',
    tattooScarId: recipeIn.tattooScarId ?? raceSpec.defaults.tattooScarId ?? 'none',
    eyePupilStyle: resolvedPupilStyle,
    skinToneHex,
    hairColorHex,
    eyeIrisHex,
    eyebrowColorHex,
    beardColorHex,
    expression: recipeIn.expression ?? opts.expression ?? 'neutral',
    blend01: opts.blend01 ?? 0,
    blinkState: opts.blinkState ?? 'open',
    open01: opts.open01 ?? 1,
    headwearMountSlot: showHat && raceSpec.hasCrownHeadwear ? 'crown' : null,
    activeHeadwearItemId: showHat && raceSpec.hasCrownHeadwear ? `${raceSpec.shortId}_headwear` : null,
    underHat: false,
    hatBrimY: lm.chinY + 0.725 * headH,
  });

  // Sculpt modular boots & race-specific attachments / species-unique parts
  const floatingAccentParts = [];
  const modularParts = [];
  const surfaceMaterialOverlays = [];
  let dualSlotCoexistence = null;
  if (!isBaseBody) {
    sculptOutfitBoots(brush, lm, bootHex, trimHex);
    if (showHat && raceSpec.hasCrownHeadwear) {
      sculptCircletBand(brush, lm, trimHex, eyeIrisHex);
    }
  }
  const activeEarHornAttachmentId =
    recipeIn.earHornAttachmentId ?? raceSpec.defaults.earHornAttachmentId ?? 'human_default';
  if (typeof raceSpec.sculptSpeciesParts === 'function') {
    const partMeta = raceSpec.sculptSpeciesParts(brush, lm, {
      isBaseBody,
      showHat,
      skinToneHex,
      hairColorHex,
      eyeIrisHex,
      tunicHex,
      trimHex,
      trouserHex,
      bootHex,
      earHornAttachmentId: activeEarHornAttachmentId,
      coexistEarId: recipeIn.coexistEarId ?? opts.coexistEarId ?? null,
      grid,
    });
    if (partMeta && Array.isArray(partMeta.floatingAccentParts)) {
      floatingAccentParts.push(...partMeta.floatingAccentParts);
    }
    if (partMeta && Array.isArray(partMeta.modularParts)) {
      modularParts.push(...partMeta.modularParts);
    }
    if (partMeta && Array.isArray(partMeta.surfaceMaterialOverlays)) {
      surfaceMaterialOverlays.push(...partMeta.surfaceMaterialOverlays);
    }
    if (partMeta && partMeta.dualSlotCoexistence && typeof partMeta.dualSlotCoexistence === 'object') {
      dualSlotCoexistence = partMeta.dualSlotCoexistence;
    }
  }
  const overlayEntry = Object.prototype.hasOwnProperty.call(MODULAR_RACE_OVERLAY_SCULPTORS, raceSpec.assetId)
    ? MODULAR_RACE_OVERLAY_SCULPTORS[raceSpec.assetId]
    : null;
  if (overlayEntry) {
    const fm = sculpted.headMeta?.faceMetrics ?? null;
    const overlayLm = {
      ...lm,
      ...(fm?.eyeCenterY != null ? { eyeCenterY: fm.eyeCenterY } : {}),
      ...(fm?.fzV != null ? { faceFrontZ: fm.fzV * VOXEL_SIZE_METERS } : {}),
    };
    const hideWithHat = overlayEntry.respectsHideWithHat
      ? Boolean(opts.hideWithHat ?? recipeIn.hideWithHat ?? (showHat && raceSpec.hasCrownHeadwear))
      : false;
    const overlayMeta = overlayEntry.sculpt(brush, overlayLm, {
      ...overlayEntry.defaultOpts,
      raceId: raceSpec.assetId,
      isBaseBody,
      showHat,
      hideWithHat,
      faceStyle: sculpted.headMeta?.faceStyle ?? opts.faceStyle ?? recipeIn.faceStyle ?? 'sculpted_c3',
      faceMetrics: fm,
      skinToneHex,
      hairColorHex,
      eyeIrisHex,
      ...(opts.tuskCap !== undefined ? { tuskCap: opts.tuskCap } : {}),
      ...(opts.lensTheme !== undefined ? { lensTheme: opts.lensTheme } : {}),
      ...(opts.asymmetricScarSide !== undefined ? { asymmetricScarSide: opts.asymmetricScarSide } : {}),
      grid,
    });
    if (overlayMeta && Array.isArray(overlayMeta.floatingAccentParts)) {
      floatingAccentParts.push(...overlayMeta.floatingAccentParts);
    }
    if (overlayMeta && Array.isArray(overlayMeta.modularParts)) {
      modularParts.push(...overlayMeta.modularParts);
    }
    if (overlayMeta && Array.isArray(overlayMeta.surfaceMaterialOverlays)) {
      surfaceMaterialOverlays.push(...overlayMeta.surfaceMaterialOverlays);
    }
  }

  const connectivity26 = analyzeConnectivity26(grid);
  const entryId = opts.actorId || opts.entryId || raceSpec.assetId;
  const paletteChannels = createPerInstancePaletteChannels({
    skinToneHex: toHexString(skinToneHex),
    hairColorHex: toHexString(hairColorHex),
    eyeIrisHex: toHexString(eyeIrisHex),
    eyebrowColorHex: toHexString(eyebrowColorHex),
    beardColorHex: toHexString(beardColorHex),
    fabricPrimaryHex: toHexString(tunicHex),
    fabricTrimHex: toHexString(trimHex),
    leatherHex: toHexString(bootHex),
    metalHex: toHexString(trimHex),
  });

  const canonicalEyeSockets = Object.freeze(
    (sculpted.eyeSockets || []).map((sock) => Object.freeze({
      ...sock,
      pupilShape: normalizePupilShape(sock.pupilStyle ?? resolvedPupilStyle, sock.pupilShape ?? resolvedPupilShape),
      pupilStyle: sock.pupilStyle ?? resolvedPupilStyle,
      irisHex: readableEyeIris.hexString,
    })),
  );

  const contracts = createHumanoidContracts(entryId, canonicalEyeSockets, sculpted.palette, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    bodyProfile: bodyCage.bodyProfile,
    bodyCage,
    expressionSpec: sculpted.headMeta.expressionSpec,
    paletteChannels,
    preserveMustache: Boolean(sculpted.components.beard),
    components: sculpted.components,
    hairCoexistence: sculpted.components.hair?.coexistenceState,
    expressionCollision: sculpted.expressionCollision,
    connectivity26,
    outfitId: resolvedMode.mode,
    equippedPieces: Object.freeze(isBaseBody ? [] : [`under_tunic_${raceSpec.shortId}`, `trousers_${raceSpec.shortId}`, `boots_${raceSpec.shortId}`]),
    clothParts: Object.freeze([]),
    protectedRegions: PROTECTED_BODY_REGIONS,
  });

  ctx?.inspectGrid?.(grid, 'root');
  const lod = Math.max(0, Math.min(2, Number(opts.lod ?? opts.lodLevel ?? 0) | 0));
  const handle = buildCraftAssetHandle(entryId, grid, {
    lodLevel: lod,
    aoStrength: opts.aoStrength ?? 0.90,
    heightGroundShade: opts.heightGroundShade ?? 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
    handle.eyeSockets = canonicalEyeSockets;
    handle.expressionSpec = sculpted.headMeta.expressionSpec;
    handle.bodyMask = bodyCage.bodyMask;
    handle.bones = bodyCage.skeletonBind;
    handle.sockets = bodyCage.sockets;
    handle.extensionAnchors = bodyCage.extensionAnchors;
    handle.speciesTaxonomy = raceSpec.speciesTaxonomy;
    handle.styleVariant = resolvedMode.mode;
    handle.paletteChannels = paletteChannels;
    handle.floatingAccentParts = Object.freeze(floatingAccentParts);
    handle.modularParts = Object.freeze(modularParts);
    handle.surfaceMaterialOverlays = Object.freeze(surfaceMaterialOverlays);
    handle.dualSlotCoexistence = dualSlotCoexistence ? Object.freeze({ ...dualSlotCoexistence }) : null;
    handle.connectivity26 = connectivity26;
    handle.contracts = contracts;
  }
  attachHeadBoneAnchor(handle, lm, canonicalEyeSockets);
  return handle;
}

export function createStyleVariants(raceSpec, buildVisualFn) {
  return Object.freeze({
    v7_starter: Object.freeze({
      id: 'v7_starter',
      label: `${raceSpec.name} (Starter Outfit)`,
      isDefault: true,
      buildVisual: (ctx = {}) => buildVisualFn({ ...ctx, outfitMode: 'starter' }),
    }),
    v7_underlayer: Object.freeze({
      id: 'v7_underlayer',
      label: `${raceSpec.name} (Base Underlayer)`,
      isDefault: false,
      buildVisual: (ctx = {}) => buildVisualFn({ ...ctx, outfitMode: 'underlayer' }),
    }),
  });
}
