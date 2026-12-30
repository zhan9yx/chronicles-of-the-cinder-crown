/**
 * @file src/engine/hybrid/RouteCPackAdapter.js
 * Wave 7 Track A Integration (`I7-C7-Adapter`) — Lazy Round C7 Asset Pack Consumer
 * Adapter for Route C Hybrid Rendering Runtime Modules.
 *
 * Bridges the 4 Round C7 Route C asset packs into W7-A / I7 runtime controllers with
 * 100% lazy pack loading (ZERO static imports of `src/content/packs/**` so cold-start
 * Vite bundle size stays untouched):
 * 1. `pack_c7_race_facial_expressions` -> `FacialExpressionRig` (17 playable races)
 * 2. `pack_c7_legacy_wardrobe_zone_meta` -> `WardrobeFashionAndDyeSystem3D` (279 garments)
 * 3. `pack_c7_route_c_soft_cloth_parts` -> `SoftClothAttachment3D` (32 Route C v2 parts)
 * 4. `pack_c7_water_cascade_weather_recipes` -> `createFlowWaterMaterial` /
 *    `createCascadeRibbonMesh` / `HeightFogAtmosphereController` (24 recipes)
 */

import * as THREE from 'three';
import {
  SHADER_QUALITY_TIERS,
  normalizeShaderQualityTier,
} from '../ShaderQuality.js';
import {
  RENDER_DOMAINS,
  tagRenderDomain,
} from './RenderDomainPolicy.js';
import {
  EXPRESSION_STATES,
  normalizeExpressionState,
} from './FacialExpressionLayer3D.js';
import {
  CLOTH_ZONE_KINDS,
  createSoftClothAttachment,
  createSoftClothAttachmentsForEntry,
} from './SoftClothAttachment3D.js';
import {
  WATER_BODY_PRESETS,
  createFlowWaterMaterial,
  createCascadeRibbonMesh,
} from './WaterFlowAndCascadeUpgrade.js';
import {
  WEATHER_PARTICLE_MODES,
  REGION_FOG_PRESETS,
  HeightFogAtmosphereController,
  createHeightFogAtmosphereController,
} from './HeightFogAndAtmosphereUpgrade.js';

/**
 * Canonical Round C7 Route C asset pack IDs registered in `src/content/packs/manifest.json`.
 */
export const ROUTE_C_C7_PACK_IDS = /*#__PURE__*/ Object.freeze({
  RACE_FACIAL_EXPRESSIONS: 'pack_c7_race_facial_expressions',
  SOFT_CLOTH_PARTS: 'pack_c7_route_c_soft_cloth_parts',
  LEGACY_WARDROBE_ZONE_META: 'pack_c7_legacy_wardrobe_zone_meta',
  WATER_CASCADE_WEATHER_RECIPES: 'pack_c7_water_cascade_weather_recipes',
});

/**
 * Bidirectional mapping between Round C7 8-emotion keys and W7-A canonical
 * `EXPRESSION_STATES`.
 */
export const C7_EMOTION_TO_CANONICAL_STATE = /*#__PURE__*/ Object.freeze({
  calm: EXPRESSION_STATES.NEUTRAL,
  joy: EXPRESSION_STATES.HAPPY,
  anger: EXPRESSION_STATES.ANGRY,
  surprise: EXPRESSION_STATES.SURPRISED,
  focus: EXPRESSION_STATES.FOCUSED,
  fatigue: EXPRESSION_STATES.TIRED,
  talk: EXPRESSION_STATES.TALKING,
  hurt: EXPRESSION_STATES.INJURED,
});

export const CANONICAL_STATE_TO_C7_EMOTION = /*#__PURE__*/ Object.freeze({
  [EXPRESSION_STATES.NEUTRAL]: 'calm',
  [EXPRESSION_STATES.HAPPY]: 'joy',
  [EXPRESSION_STATES.ANGRY]: 'anger',
  [EXPRESSION_STATES.SURPRISED]: 'surprise',
  [EXPRESSION_STATES.FOCUSED]: 'focus',
  [EXPRESSION_STATES.TIRED]: 'fatigue',
  [EXPRESSION_STATES.TALKING]: 'talk',
  [EXPRESSION_STATES.INJURED]: 'hurt',
});

/**
 * Mapping from Round C7 `route_c_v2` anatomical anchor bones to canonical Route C
 * character rig sockets consumed by `SoftClothAttachment3D` and
 * `WardrobeFashionAndDyeSystem3D`.
 */
export const ROUTE_C_V2_ANCHOR_BONE_MAP = /*#__PURE__*/ Object.freeze({
  clavicle_bridge: 'cape.root',
  spine_upper: 'cape.root',
  pelvis_back: 'pelvis',
  neck_base: 'neck',
  head_crown: 'head',
  head_occipital: 'head',
});

const C7_PART_ARCHETYPE_TO_CLOTH_KIND = /*#__PURE__*/ Object.freeze({
  long_cape: CLOTH_ZONE_KINDS.CAPE,
  traveler_cloak: CLOTH_ZONE_KINDS.CAPE,
  pleated_skirt_hem: CLOTH_ZONE_KINDS.SKIRT,
  split_robe_tail: CLOTH_ZONE_KINDS.SKIRT,
  scarf_sash: CLOTH_ZONE_KINDS.SCARF,
  hair_cluster: CLOTH_ZONE_KINDS.HAIR,
});

const EXTRA_W7_TO_C7_RACE_ALIASES = /*#__PURE__*/ Object.freeze({
  githyanki: 'clifferry_folk',
  mountain_dwarf: 'dwarf',
  hill_dwarf: 'dwarf',
  hearth_dwarf_gourmet_smith: 'dwarf',
  beastkin_ambercat_scout: 'catfolk',
  beastkin_silverwolf_vanguard: 'catfolk',
  half_elf_leyline_scholar: 'half_elf',
  otherworld_star_traveler: 'human',
  high_elf: 'elf',
  wood_elf: 'elf',
  forest_gnome: 'gnome',
  strongheart_halfling: 'halfling',
  protector_aasimar: 'lampborn',
  orc: 'half_orc',
});

const C7_WATER_ARCHETYPE_TO_PRESET = /*#__PURE__*/ Object.freeze({
  rapid_mountain_channel: 'mountain_stream',
  tranquil_deep_lake: 'emerald_lake',
  peat_humus_marsh: 'emerald_lake',
  geothermal_sulfur_pool: 'copper_underground',
  sunlit_shoal_bay: 'pelagic_ocean',
  subterranean_biolume_river: 'copper_underground',
  glacial_fissure_lead: 'pelagic_ocean',
  tidal_brackish_estuary: 'morningstar_river',
});

const POLITY_TO_REGION_FOG_PRESET = /*#__PURE__*/ Object.freeze({
  kingdom_morningstar: 'morningstar_valley',
  commonwealth_copperanvil: 'copperanvil_forge',
  concord_emerald_bough: 'emeraldbough_glade',
  marches_ironthorn: 'ironthorn_frostpass',
  neutral_steppe_nomad_khanate: 'ironthorn_frostpass',
  kingdom_greyharbor_south: 'morningstar_valley',
  neutral_astral_monastic_order: 'morningstar_valley',
  neutral_mistfen_apothecary_coven: 'emeraldbough_glade',
  neutral_clockwork_relic_expedition: 'subterranean_mist',
});

const DYE_KEYWORD_PALETTE = /*#__PURE__*/ Object.freeze([
  ['crimson', 0x8b2635],
  ['ruby', 0x8b2635],
  ['scarlet', 0x9e2a2b],
  ['forge_red', 0x8a3329],
  ['plum', 0x5c2c4d],
  ['lavender', 0x9c8ec4],
  ['indigo', 0x2d3f66],
  ['cobalt', 0x2c6485],
  ['slate_blue', 0x456990],
  ['night_ink', 0x26303a],
  ['turquoise', 0x358f8b],
  ['moss', 0x4a5d3f],
  ['sage', 0x678062],
  ['forest', 0x3b6e52],
  ['emerald', 0x2e6f56],
  ['ivory', 0xe6dfd0],
  ['pearl', 0xe6dfd0],
  ['seafoam', 0xe4e2d8],
  ['ecru', 0xc2b8a3],
  ['oatmeal', 0xd6cbb5],
  ['champagne', 0xe3cba0],
  ['gold', 0xd9a841],
  ['amber', 0xc47e35],
  ['honey', 0x9c7844],
  ['ochre', 0xc2934a],
  ['copper', 0x8f472b],
  ['walnut', 0x5c4632],
  ['chestnut', 0x6e4328],
  ['oxhide', 0x593d28],
  ['acorn', 0x8b6c46],
  ['bark', 0x8c583a],
  ['sable', 0x3b2c24],
  ['silver', 0xc5cedb],
  ['ash', 0x767d85],
  ['dusk', 0x495664],
  ['charcoal', 0x2b2f36],
  ['raven', 0x22252e],
  ['obsidian', 0x22252e],
]);

const DEG2RAD = Math.PI / 180;

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function safeFinite(v, fallback) {
  return Number.isFinite(v) ? v : fallback;
}

function normalizeLookupKey(raw) {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/-/g, '_');
}

function lerpHexColors(hexA, hexB, t = 0.5) {
  const cA = new THREE.Color(safeFinite(hexA, 0x4a7a8c));
  const cB = new THREE.Color(safeFinite(hexB, 0x1d3f54));
  return cA.lerp(cB, clamp(t, 0, 1)).getHex();
}

function scaleHexBrightness(hex, factor = 0.65) {
  const c = new THREE.Color(safeFinite(hex, 0x4a5560));
  const f = clamp(factor, 0.05, 2.0);
  c.setRGB(clamp(c.r * f, 0, 1), clamp(c.g * f, 0, 1), clamp(c.b * f, 0, 1));
  return c.getHex();
}

function resolveColorFromDyeId(dyeId, fallbackHex) {
  if (typeof dyeId === 'number' && Number.isFinite(dyeId)) {
    return dyeId & 0xffffff;
  }
  if (typeof dyeId === 'string') {
    const trimmed = dyeId.trim();
    if (/^#?[0-9a-f]{6}$/i.test(trimmed)) {
      return Number.parseInt(trimmed.replace(/^#/, ''), 16);
    }
    const lower = trimmed.toLowerCase();
    for (let i = 0; i < DYE_KEYWORD_PALETTE.length; i += 1) {
      const [kw, hex] = DYE_KEYWORD_PALETTE[i];
      if (lower.includes(kw)) return hex;
    }
  }
  return fallbackHex;
}

function unwrapPackObject(rawPack, expectedPackId) {
  if (!rawPack || typeof rawPack !== 'object') {
    throw new TypeError(`[RouteCPackAdapter] Invalid pack object for "${expectedPackId}"`);
  }
  const descriptor =
    rawPack.descriptor && typeof rawPack.descriptor === 'object'
      ? rawPack.descriptor
      : rawPack.pack && typeof rawPack.pack === 'object'
        ? rawPack.pack
        : rawPack.default && typeof rawPack.default === 'object'
          ? rawPack.default
          : rawPack;
  const loaded = rawPack.loaded && typeof rawPack.loaded === 'object' ? rawPack.loaded : null;
  const entries = Array.isArray(descriptor.entries)
    ? descriptor.entries
    : Array.isArray(loaded?.entries)
      ? loaded.entries
      : Array.isArray(rawPack.entries)
        ? rawPack.entries
        : [];
  const packId = descriptor.packId || rawPack.packId || expectedPackId;
  return {
    packId,
    raw: rawPack,
    descriptor,
    loaded,
    entries,
  };
}

function normalizeC7EmotionKey(state) {
  if (typeof state !== 'string') return EXPRESSION_STATES.NEUTRAL;
  const key = normalizeLookupKey(state);
  if (Object.prototype.hasOwnProperty.call(C7_EMOTION_TO_CANONICAL_STATE, key)) {
    return C7_EMOTION_TO_CANONICAL_STATE[key];
  }
  return normalizeExpressionState(key);
}

function readOwnDataProp(obj, key) {
  if (!obj || typeof obj !== 'object') return { ok: false, exists: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, exists: false, value: undefined };
  if ('get' in desc || 'set' in desc) return { ok: false, exists: true, accessor: true, value: undefined };
  return { ok: true, exists: true, value: desc.value };
}

function isPlainRecord(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function mapC7PupilShape(rawShape, strict = false) {
  const key = typeof rawShape === 'string' ? rawShape.trim().toLowerCase() : '';
  switch (key) {
    case 'vertical_slit':
      return {
        pupilShape: 'slit_vertical',
        irisWidthMul: 0.52,
        irisHeightMul: 1.05,
        glowingEyes: false,
      };
    case 'luminous_solid':
      return {
        pupilShape: 'glowing_solid',
        irisWidthMul: 1.15,
        irisHeightMul: 0.96,
        glowingEyes: true,
      };
    case 'amber_horizontal':
      return {
        pupilShape: 'amber_horizontal',
        irisWidthMul: 1.12,
        irisHeightMul: 0.68,
        glowingEyes: false,
      };
    case 'round_voxel':
      return {
        pupilShape: 'round',
        irisWidthMul: 1.0,
        irisHeightMul: 0.96,
        glowingEyes: false,
      };
    default:
      if (strict) return null;
      return {
        pupilShape: 'round',
        irisWidthMul: 1.0,
        irisHeightMul: 0.96,
        glowingEyes: false,
      };
  }
}

function isPackDisposed(rawPack) {
  if (!rawPack || typeof rawPack !== 'object') return false;
  if (rawPack.disposed === true) return true;
  if (rawPack.loaded && typeof rawPack.loaded === 'object' && rawPack.loaded.disposed === true) return true;
  if (rawPack.descriptor && typeof rawPack.descriptor === 'object' && rawPack.descriptor.disposed === true) return true;
  return false;
}

function readDeclaredPackId(rawPack) {
  if (!rawPack || typeof rawPack !== 'object') return null;
  const candidates = [rawPack.descriptor, rawPack.pack, rawPack.default, rawPack];
  for (let i = 0; i < candidates.length; i += 1) {
    const holder = candidates[i];
    if (!holder || typeof holder !== 'object') continue;
    const prop = readOwnDataProp(holder, 'packId');
    if (!prop.ok) return null;
    if (prop.exists && typeof prop.value === 'string' && prop.value.length > 0) {
      return prop.value;
    }
  }
  return null;
}

function validateStrictFacialMeta(meta, entry, options = {}) {
  if (!isPlainRecord(meta)) {
    return { ok: false, reason: 'INVALID_FACIAL_META', detail: 'facialExpressionMeta must be a plain object' };
  }
  const entryIdProp = readOwnDataProp(meta, 'entryId');
  const raceKeyProp = readOwnDataProp(meta, 'raceKey');
  const anatomyProp = readOwnDataProp(meta, 'anatomyProfile');
  const emotionsProp = readOwnDataProp(meta, 'emotions');
  if (!entryIdProp.ok || !raceKeyProp.ok || !anatomyProp.ok || !emotionsProp.ok) {
    return { ok: false, reason: 'INVALID_FACIAL_META', detail: 'accessor property rejected in facialExpressionMeta' };
  }
  if (typeof entryIdProp.value !== 'string' || entryIdProp.value.length === 0) {
    return { ok: false, reason: 'ENTRY_META_MISMATCH', detail: 'missing facialExpressionMeta.entryId' };
  }
  if (entry && entryIdProp.value !== entry.id) {
    return { ok: false, reason: 'ENTRY_META_MISMATCH', detail: 'facialExpressionMeta.entryId does not match entry.id' };
  }
  if (typeof raceKeyProp.value !== 'string' || raceKeyProp.value.length === 0) {
    return { ok: false, reason: 'INVALID_FACIAL_META', detail: 'missing facialExpressionMeta.raceKey' };
  }
  if (typeof options.expectedRaceKey === 'string' && options.expectedRaceKey.length > 0 && raceKeyProp.value !== options.expectedRaceKey) {
    return { ok: false, reason: 'RACE_MISMATCH', detail: `expected raceKey "${options.expectedRaceKey}"` };
  }

  const anatomy = anatomyProp.value;
  if (!isPlainRecord(anatomy)) {
    return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: 'anatomyProfile must be a plain object' };
  }
  const pupilProp = readOwnDataProp(anatomy, 'pupilShape');
  const irisProp = readOwnDataProp(anatomy, 'irisPresetsHex');
  const scleraProp = readOwnDataProp(anatomy, 'scleraHex');
  const browProp = readOwnDataProp(anatomy, 'browArchetype');
  const muzzleProp = readOwnDataProp(anatomy, 'muzzleAndJawOffset');
  const earProp = readOwnDataProp(anatomy, 'earAndHornOffsets');
  const blinkProp = readOwnDataProp(anatomy, 'blinkCadence');
  if (!pupilProp.ok || !irisProp.ok || !scleraProp.ok || !browProp.ok || !muzzleProp.ok || !earProp.ok || !blinkProp.ok) {
    return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: 'accessor property rejected in anatomyProfile' };
  }
  if (!mapC7PupilShape(pupilProp.value, true)) {
    return { ok: false, reason: 'INVALID_PUPIL_SHAPE', detail: `unsupported pupilShape "${String(pupilProp.value ?? '')}"` };
  }
  if (
    !Array.isArray(irisProp.value) ||
    irisProp.value.length === 0 ||
    !irisProp.value.every((v) => typeof v === 'number' && Number.isFinite(v))
  ) {
    return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: 'irisPresetsHex must be a non-empty finite number array' };
  }
  if (typeof scleraProp.value !== 'number' || !Number.isFinite(scleraProp.value)) {
    return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: 'scleraHex must be a finite number' };
  }

  const brow = browProp.value;
  const muzzle = muzzleProp.value;
  const ear = earProp.value;
  const blink = blinkProp.value;
  if (!isPlainRecord(brow) || !isPlainRecord(muzzle) || !isPlainRecord(ear) || !isPlainRecord(blink)) {
    return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: 'missing anatomyProfile sub-objects' };
  }
  const finiteFields = [
    [brow, 'browWidthM', true],
    [brow, 'browThicknessM', true],
    [brow, 'ridgeForwardOffsetM', false],
    [brow, 'defaultArchSlope', false],
    [muzzle, 'muzzleForwardM', false],
    [muzzle, 'jawWidthScale', true],
    [muzzle, 'tuskProtrusionM', false],
    [muzzle, 'beardMaskCoverage', false],
    [blink, 'meanIntervalSec', true],
    [blink, 'jitterSec', false],
    [blink, 'closeDurationMs', true],
    [blink, 'openDurationMs', true],
    [blink, 'doubleBlinkProbability', false],
  ];
  for (let i = 0; i < finiteFields.length; i += 1) {
    const [holder, field, mustBePositive] = finiteFields[i];
    const prop = readOwnDataProp(holder, field);
    if (!prop.ok || typeof prop.value !== 'number' || !Number.isFinite(prop.value) || (mustBePositive && prop.value <= 0)) {
      return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: `invalid anatomyProfile.${field}` };
    }
  }
  if (blink.jitterSec < 0) {
    return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: 'negative blinkCadence.jitterSec' };
  }
  const earMovableProp = readOwnDataProp(ear, 'hasMovableEars');
  if (!earMovableProp.ok || typeof earMovableProp.value !== 'boolean') {
    return { ok: false, reason: 'INVALID_ANATOMY_PROFILE', detail: 'invalid earAndHornOffsets.hasMovableEars' };
  }

  const emotions = emotionsProp.value;
  if (!isPlainRecord(emotions)) {
    return { ok: false, reason: 'INCOMPLETE_EMOTIONS', detail: 'emotions must be a plain object' };
  }
  const requiredKeys = Object.keys(C7_EMOTION_TO_CANONICAL_STATE);
  for (let i = 0; i < requiredKeys.length; i += 1) {
    const emKey = requiredKeys[i];
    const emProp = readOwnDataProp(emotions, emKey);
    if (!emProp.ok || !emProp.exists || !isPlainRecord(emProp.value)) {
      return { ok: false, reason: 'INCOMPLETE_EMOTIONS', detail: `missing emotion "${emKey}"` };
    }
  }

  if (typeof options.expectedPupilShape === 'string' && options.expectedPupilShape.length > 0 && pupilProp.value !== options.expectedPupilShape) {
    return { ok: false, reason: 'MORPHOLOGY_MISMATCH', detail: 'pupilShape mismatch' };
  }
  if (typeof options.expectedHasSnout === 'boolean' && (muzzle.muzzleForwardM >= 0.03) !== options.expectedHasSnout) {
    return { ok: false, reason: 'MORPHOLOGY_MISMATCH', detail: 'snout morphology mismatch' };
  }
  if (typeof options.expectedHasTusks === 'boolean' && (muzzle.tuskProtrusionM > 0.005) !== options.expectedHasTusks) {
    return { ok: false, reason: 'MORPHOLOGY_MISMATCH', detail: 'tusk morphology mismatch' };
  }
  if (typeof options.expectedHasBeard === 'boolean' && (muzzle.beardMaskCoverage >= 0.35) !== options.expectedHasBeard) {
    return { ok: false, reason: 'MORPHOLOGY_MISMATCH', detail: 'beard morphology mismatch' };
  }
  if (typeof options.expectedHasMovableEars === 'boolean' && earMovableProp.value !== options.expectedHasMovableEars) {
    return { ok: false, reason: 'MORPHOLOGY_MISMATCH', detail: 'ear mobility morphology mismatch' };
  }

  return { ok: true };
}

function convertC7EmotionToRigPose(em = {}) {
  const upperOpen = clamp(safeFinite(em.upperLidOpenRatio, 0.88), 0.15, 1.35);
  const lowerSquint = clamp(safeFinite(em.lowerLidSquintRatio, 0.06), 0.0, 1.0);
  const browPitchDeg = clamp(safeFinite(em.browPitchDeg, 0.0), -35.0, 35.0);
  const browLiftM = clamp(safeFinite(em.browInnerLiftM, 0.0), -0.025, 0.025);
  const pupilScale = clamp(safeFinite(em.pupilScale, 1.0), 0.65, 1.35);
  const mouthOpen = clamp(safeFinite(em.mouthOpenRatio, 0.02), 0.0, 1.0);
  const cornerLiftM = clamp(safeFinite(em.mouthCornerLiftM, 0.0), -0.025, 0.025);

  return Object.freeze({
    upperLidClose: clamp(1.0 - upperOpen, -0.25, 0.90),
    lowerLidRaise: clamp(lowerSquint * 0.58, -0.15, 0.55),
    browYOffset: browLiftM,
    browTiltRad: clamp(browPitchDeg * DEG2RAD, -0.55, 0.55),
    irisScaleMul: clamp(pupilScale, 0.68, 1.32),
    mouthWidthScale: clamp(1.0 + cornerLiftM * 18.0 - mouthOpen * 0.28, 0.68, 1.38),
    mouthHeightScale: clamp(0.92 + mouthOpen * 2.85, 0.65, 2.65),
    mouthYOffset: clamp(cornerLiftM * 0.45, -0.015, 0.015),
    mouthCornerLift: clamp(cornerLiftM * 16.0, -0.35, 0.35),
    mouthOpenAmount: clamp(mouthOpen * 1.45, 0.0, 1.0),
    blendRate: clamp(2400 / Math.max(50, safeFinite(em.blendInMs, 180)), 5.0, 36.0),
    lipSyncCadenceHz: clamp(safeFinite(em.mouthLipSyncCadenceHz, 0), 0.0, 12.0),
    earFoldAngleDeg: clamp(safeFinite(em.earFoldAngleDeg, 0), -45.0, 45.0),
    cheekFlushIntensity: clamp(safeFinite(em.cheekFlushIntensity, 0), 0.0, 1.0),
  });
}

function buildRaceEmotionPoseTable(emotions = {}) {
  const table = {};
  for (const [c7Key, canonicalState] of Object.entries(C7_EMOTION_TO_CANONICAL_STATE)) {
    const rawEmotion = emotions[c7Key] || emotions.calm || {};
    table[canonicalState] = convertC7EmotionToRigPose(rawEmotion);
  }
  return Object.freeze(table);
}

function inferDefaultMaterialFinish(garmentId, slot) {
  const s = `${garmentId || ''} ${slot || ''}`.toLowerCase();
  if (s.includes('plate') || s.includes('steel') || s.includes('iron') || s.includes('brigandine')) {
    return 'forged_plate_brushed';
  }
  if (s.includes('brass') || s.includes('monocle') || s.includes('spectacles') || s.includes('goggle') || s.includes('circlet') || s.includes('diadem')) {
    return 'burnished_brass_and_glass';
  }
  if (s.includes('silk') || s.includes('brocade') || s.includes('satin') || s.includes('velvet') || s.includes('nebula')) {
    return 'silk_brocade_satin';
  }
  if (s.includes('oilskin') || s.includes('oilcloth') || s.includes('slicker') || s.includes('tarred') || s.includes('waxed')) {
    return 'waxed_oilskin_semigloss';
  }
  if (s.includes('leather') || s.includes('oxhide') || s.includes('calf') || s.includes('boot') || s.includes('belt') || s.includes('holster')) {
    return 'oiled_leather_matte';
  }
  if (s.includes('fur') || s.includes('sable') || s.includes('bearskin') || s.includes('felt') || s.includes('wool')) {
    return 'woven_wool_matte';
  }
  if (s.includes('linen') || s.includes('hemp') || s.includes('canvas') || s.includes('straw') || s.includes('reed') || s.includes('bamboo')) {
    return 'woven_linen_matte';
  }
  if (slot === 'footwear_shoes') return 'oiled_leather_matte';
  if (slot === 'face_accessory') return 'carved_hardframe_matte';
  return 'woven_wool_matte';
}

function normalizeAnchorBone(rawBone, fallback = 'cape.root') {
  if (typeof rawBone !== 'string' || rawBone.trim().length === 0) return fallback;
  const key = rawBone.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(ROUTE_C_V2_ANCHOR_BONE_MAP, key)) {
    return ROUTE_C_V2_ANCHOR_BONE_MAP[key];
  }
  return rawBone.trim();
}

function inferKindFromC7Part(entry, hints, zoneId) {
  const archetype = String(hints?.partArchetype || '').trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(C7_PART_ARCHETYPE_TO_CLOTH_KIND, archetype)) {
    return C7_PART_ARCHETYPE_TO_CLOTH_KIND[archetype];
  }
  const s = `${entry?.id || ''} ${zoneId || ''} ${entry?.garmentMeta?.slot || ''}`.toLowerCase();
  if (s.includes('hair') || s.includes('braid') || s.includes('ponytail') || s.includes('plait') || s.includes('bangs') || s.includes('topknot')) {
    return CLOTH_ZONE_KINDS.HAIR;
  }
  if (s.includes('scarf') || s.includes('sash') || s.includes('shawl') || s.includes('baldric') || s.includes('ribbon') || s.includes('neckwarmer')) {
    return CLOTH_ZONE_KINDS.SCARF;
  }
  if (s.includes('skirt') || s.includes('kirtle') || s.includes('sarong') || s.includes('robe') || s.includes('hem') || s.includes('tasset') || s.includes('train')) {
    return CLOTH_ZONE_KINDS.SKIRT;
  }
  return CLOTH_ZONE_KINDS.CAPE;
}

function computeSafetyMarginFromCollisionRadius(collisionRadius) {
  if (!Number.isFinite(collisionRadius) || collisionRadius <= 0) {
    return 0.02;
  }
  return clamp(0.014 + (collisionRadius - 0.08) * 0.14, 0.014, 0.036);
}

function resolveC7AtmosphereWeatherMode(entry, ap) {
  const emitter = String(ap?.gpuParticles?.emitterKind || '').toLowerCase();
  const tags = Array.isArray(entry?.tags) ? entry.tags.join(' ').toLowerCase() : '';
  const id = String(entry?.id || '').toLowerCase();
  const combined = `${id} ${emitter} ${tags}`;

  if (combined.includes('snow') || combined.includes('spindrift') || combined.includes('ice_grains') || combined.includes('blizzard')) {
    return { mode: WEATHER_PARTICLE_MODES.SNOW, buoyant: false, intensity: 0.92 };
  }
  if (combined.includes('volcanic') || combined.includes('cinder') || combined.includes('ash') || combined.includes('ember')) {
    return { mode: WEATHER_PARTICLE_MODES.EMBER_ASH, buoyant: true, intensity: 0.88 };
  }
  if (combined.includes('leaf') || combined.includes('leaves') || combined.includes('maple') || combined.includes('broadleaf')) {
    return { mode: WEATHER_PARTICLE_MODES.AUTUMN_LEAVES, buoyant: false, intensity: 0.85 };
  }
  if (combined.includes('rain') || combined.includes('brine_spray') || combined.includes('harbor_brine')) {
    return { mode: WEATHER_PARTICLE_MODES.RAIN, buoyant: false, intensity: 0.65 };
  }
  if (combined.includes('sakura') || combined.includes('blossom') || combined.includes('petal')) {
    return { mode: WEATHER_PARTICLE_MODES.AUTUMN_LEAVES, buoyant: false, intensity: 0.78 };
  }
  if (combined.includes('firefly') || combined.includes('pollen') || combined.includes('miasma') || combined.includes('mist') || combined.includes('motes')) {
    return { mode: WEATHER_PARTICLE_MODES.POLLEN, buoyant: true, intensity: 0.76 };
  }
  return { mode: WEATHER_PARTICLE_MODES.POLLEN, buoyant: true, intensity: 0.6 };
}

function resolveRegionFogPresetForEntry(entry) {
  const tags = Array.isArray(entry?.tags) ? entry.tags.join(' ').toLowerCase() : '';
  if (tags.includes('subterranean') || tags.includes('karst') || tags.includes('cavern')) {
    return 'subterranean_mist';
  }
  if (tags.includes('volcanic') || tags.includes('geothermal')) {
    return 'copperanvil_forge';
  }
  if (tags.includes('winter') || tags.includes('frost') || tags.includes('spindrift')) {
    return 'ironthorn_frostpass';
  }
  const polityKey = entry?.polityId && POLITY_TO_REGION_FOG_PRESET[entry.polityId];
  return polityKey && REGION_FOG_PRESETS[polityKey] ? polityKey : 'morningstar_valley';
}

/**
 * Lazy Round C7 Pack Consumer Adapter bridging Round C7 packs into Route C
 * rendering modules with per-adapter pack caching and clean disposal.
 */
export class RouteCPackAdapter {
  /**
   * @param {object} [options]
   * @param {object | null} [options.packLoader=null] - Optional PackLoader instance
   * @param {object | null} [options.packLoaderOptions=null] - Options when lazily instantiating default PackLoader
   */
  constructor(options = {}) {
    this._packLoader = options.packLoader || null;
    this._packLoaderOptions = options.packLoaderOptions || null;
    this._ownsPackLoader = false;
    this._loaderInitPromise = null;

    /** @type {Map<string, ReturnType<typeof unwrapPackObject>>} */
    this._packCache = new Map();
    /** @type {Map<string, Promise<ReturnType<typeof unwrapPackObject>>>} */
    this._inFlightPacks = new Map();
    /** @type {Map<string, object>} */
    this._legacyZoneLookupCache = new Map();
    /** @type {Map<string, Map<string, object>>} */
    this._entryIndexCache = new Map();
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  getCachedPackIds() {
    return Array.from(this._packCache.keys());
  }

  isPackCached(packId) {
    return this._packCache.has(packId);
  }

  _assertNotDisposed(methodName) {
    if (this._disposed) {
      throw new Error(`[RouteCPackAdapter.${methodName}] Adapter has been disposed`);
    }
  }

  async _ensurePackLoader() {
    if (this._packLoader) return this._packLoader;
    if (!this._loaderInitPromise) {
      this._loaderInitPromise = (async () => {
        const { createRuntimePackLoader } = await import('../../core/asset_runtime/RuntimePackLoader.js');
        if (this._disposed) {
          throw new Error('[RouteCPackAdapter] Adapter disposed while initializing PackLoader');
        }
        const loader = createRuntimePackLoader(this._packLoaderOptions || {});
        this._packLoader = loader;
        this._ownsPackLoader = true;
        return loader;
      })().finally(() => {
        this._loaderInitPromise = null;
      });
    }
    return this._loaderInitPromise;
  }

  /**
   * Lazily fetches and caches a Round C7 pack descriptor via injected `pack`,
   * injected `packLoader`, or lazily instantiated default `PackLoader`.
   */
  async loadPack(packId, options = {}) {
    this._assertNotDisposed('loadPack');

    if (options.pack) {
      const unwrapped = unwrapPackObject(options.pack, packId);
      if (options.cacheInjected === true) {
        this._packCache.set(packId, unwrapped);
      }
      return unwrapped;
    }

    if (this._packCache.has(packId)) {
      return this._packCache.get(packId);
    }

    if (this._inFlightPacks.has(packId)) {
      return this._inFlightPacks.get(packId);
    }

    const promise = (async () => {
      if (packId === ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS) {
        const loadRuntimeFaces = async () => {
          const { getRuntimeRaceFacialExpressionPack } = await import('../../avatar/raceFacialExpressionData.js');
          if (this._disposed) {
            throw new Error(`[RouteCPackAdapter] Adapter disposed while loading "${packId}"`);
          }
          const unwrapped = unwrapPackObject(getRuntimeRaceFacialExpressionPack(), packId);
          this._packCache.set(packId, unwrapped);
          return unwrapped;
        };
        if (!this._packLoader) {
          return loadRuntimeFaces();
        }
        const loader = await this._ensurePackLoader();
        try {
          const loadedRecord = await loader.loadPack(packId);
          if (this._disposed) {
            throw new Error(`[RouteCPackAdapter] Adapter disposed while loading "${packId}"`);
          }
          const unwrapped = unwrapPackObject(loadedRecord, packId);
          this._packCache.set(packId, unwrapped);
          return unwrapped;
        } catch (err) {
          if (err?.code === 'UNKNOWN_PACK') {
            return loadRuntimeFaces();
          }
          throw err;
        }
      }
      const loader = await this._ensurePackLoader();
      const loadedRecord = await loader.loadPack(packId);
      if (this._disposed) {
        throw new Error(`[RouteCPackAdapter] Adapter disposed while loading "${packId}"`);
      }
      const unwrapped = unwrapPackObject(loadedRecord, packId);
      this._packCache.set(packId, unwrapped);
      return unwrapped;
    })().finally(() => {
      this._inFlightPacks.delete(packId);
    });

    this._inFlightPacks.set(packId, promise);
    return promise;
  }

  _getEntryMapForPack(packObj, useCache = true) {
    if (useCache && this._entryIndexCache.has(packObj.packId) && this._packCache.get(packObj.packId) === packObj) {
      return this._entryIndexCache.get(packObj.packId);
    }
    const map = new Map();
    for (let i = 0; i < packObj.entries.length; i += 1) {
      const entry = packObj.entries[i];
      if (entry && typeof entry.id === 'string') {
        map.set(entry.id, entry);
      }
    }
    if (useCache && this._packCache.get(packObj.packId) === packObj) {
      this._entryIndexCache.set(packObj.packId, map);
    }
    return map;
  }

  /* ==========================================================================
   * 1. Race Facial Expressions (`pack_c7_race_facial_expressions`)
   * ======================================================================== */

  _resolveRaceMetaFromPack(packObj, raceId) {
    const resolver =
      typeof packObj.descriptor.resolveRaceFacialExpression === 'function'
        ? packObj.descriptor.resolveRaceFacialExpression
        : typeof packObj.loaded?.resolveRaceFacialExpression === 'function'
          ? packObj.loaded.resolveRaceFacialExpression
          : null;

    const tryCandidate = (candidate) => {
      if (typeof candidate !== 'string' || candidate.trim().length === 0) return null;
      if (resolver) {
        const hit = resolver(candidate);
        if (hit) return hit;
      }
      const norm = normalizeLookupKey(candidate);
      const stripped = norm.startsWith('race.') ? norm.slice(5) : norm;
      for (let i = 0; i < packObj.entries.length; i += 1) {
        const entry = packObj.entries[i];
        const meta = entry?.facialExpressionMeta;
        if (!meta) continue;
        if (
          normalizeLookupKey(entry.id) === norm ||
          normalizeLookupKey(meta.raceKey) === norm ||
          normalizeLookupKey(meta.raceKey) === stripped ||
          normalizeLookupKey(meta.lexiconKey) === norm
        ) {
          return meta;
        }
        if (Array.isArray(meta.aliases)) {
          for (let j = 0; j < meta.aliases.length; j += 1) {
            if (normalizeLookupKey(meta.aliases[j]) === norm) {
              return meta;
            }
          }
        }
      }
      return null;
    };

    const direct = tryCandidate(raceId);
    if (direct) return { meta: direct, fallbackUsed: false };

    const normKey = normalizeLookupKey(raceId);
    const mappedAlias = Object.prototype.hasOwnProperty.call(EXTRA_W7_TO_C7_RACE_ALIASES, normKey)
      ? EXTRA_W7_TO_C7_RACE_ALIASES[normKey]
      : null;
    if (mappedAlias) {
      const aliased = tryCandidate(mappedAlias);
      if (aliased) return { meta: aliased, fallbackUsed: false };
    }

    return { meta: null, fallbackUsed: false };
  }

  _resolveStrictRaceEntryFromPack(packObj, { entryId = null, raceKey = null } = {}) {
    if (!Array.isArray(packObj.entries)) {
      return { error: 'INVALID_PACK_ENTRIES', entry: null, meta: null };
    }
    if (!entryId && !raceKey) {
      return { error: 'MISSING_RACE_ID', entry: null, meta: null };
    }
    let matchedEntry = null;
    let matchedMeta = null;
    for (let i = 0; i < packObj.entries.length; i += 1) {
      const entry = packObj.entries[i];
      if (!entry || typeof entry !== 'object') continue;
      const idProp = readOwnDataProp(entry, 'id');
      if (!idProp.ok || typeof idProp.value !== 'string') continue;
      if (entryId) {
        if (idProp.value !== entryId) continue;
        if (matchedEntry) {
          return { error: 'AMBIGUOUS_ENTRY_ID', entry: null, meta: null };
        }
        const metaProp = readOwnDataProp(entry, 'facialExpressionMeta');
        if (!metaProp.ok) {
          return { error: 'INVALID_FACIAL_META', entry: null, meta: null };
        }
        matchedEntry = entry;
        matchedMeta = metaProp.value || null;
      } else {
        const metaProp = readOwnDataProp(entry, 'facialExpressionMeta');
        if (!metaProp.ok || !isPlainRecord(metaProp.value)) continue;
        const rkProp = readOwnDataProp(metaProp.value, 'raceKey');
        if (!rkProp.ok || rkProp.value !== raceKey) continue;
        if (matchedEntry) {
          return { error: 'AMBIGUOUS_RACE_KEY', entry: null, meta: null };
        }
        matchedEntry = entry;
        matchedMeta = metaProp.value;
      }
    }
    if (!matchedEntry) {
      return { error: entryId ? 'ENTRY_NOT_FOUND' : 'RACE_NOT_FOUND', entry: null, meta: null };
    }
    if (!matchedMeta) {
      return { error: 'INVALID_FACIAL_META', entry: matchedEntry, meta: null };
    }
    return { error: null, entry: matchedEntry, meta: matchedMeta };
  }

  /**
   * Lazily fetches `pack_c7_race_facial_expressions` (or uses injected `pack`),
   * resolves the matching 17-race expression preset, and applies race-specific
   * blink cadence, iris/sclera/brow/mouth anatomy offsets, and 8-state emotion
   * parameters cleanly to a `FacialExpressionRig`.
   */
  async loadAndApplyRaceFacialExpressions(facialRig, raceId, options = {}) {
    this._assertNotDisposed('loadAndApplyRaceFacialExpressions');
    if (!facialRig || typeof facialRig !== 'object' || !facialRig.profile || !facialRig.root) {
      throw new TypeError(
        '[RouteCPackAdapter.loadAndApplyRaceFacialExpressions] Requires a valid FacialExpressionRig instance'
      );
    }
    if (facialRig._disposed) {
      return { applied: false, reason: 'RIG_DISPOSED', facialRig };
    }

    const strict = options.strict === true;
    const expectedPackId = ROUTE_C_C7_PACK_IDS.RACE_FACIAL_EXPRESSIONS;
    const requestedEntryId = typeof options.entryId === 'string' && options.entryId.length > 0 ? options.entryId : null;

    if (strict && options.pack) {
      if (isPackDisposed(options.pack)) {
        return { applied: false, reason: 'PACK_DISPOSED', facialRig };
      }
      const declaredPackId = readDeclaredPackId(options.pack);
      if (declaredPackId !== expectedPackId) {
        return { applied: false, reason: 'PACK_ID_MISMATCH', packId: declaredPackId, facialRig };
      }
    }

    const packObj = await this.loadPack(expectedPackId, {
      pack: options.pack,
      cacheInjected: strict ? false : options.cacheInjected,
    });

    if (this._disposed) {
      return { applied: false, reason: 'ADAPTER_DISPOSED', facialRig };
    }
    if (facialRig._disposed) {
      return { applied: false, reason: 'RIG_DISPOSED', facialRig };
    }

    let requested = typeof raceId === 'string' && raceId.trim().length > 0 ? raceId : null;
    let meta = null;
    let fallbackUsed = false;

    if (strict) {
      if (isPackDisposed(packObj.raw) || isPackDisposed(packObj.loaded) || isPackDisposed(packObj.descriptor)) {
        return { applied: false, reason: 'PACK_DISPOSED', facialRig };
      }
      const declaredPackId = readDeclaredPackId(packObj.raw);
      if (declaredPackId !== expectedPackId) {
        return { applied: false, reason: 'PACK_ID_MISMATCH', packId: declaredPackId, facialRig };
      }
      const exactRaceKey = typeof raceId === 'string' && raceId.length > 0 ? raceId : null;
      const resolved = this._resolveStrictRaceEntryFromPack(packObj, {
        entryId: requestedEntryId,
        raceKey: exactRaceKey,
      });
      if (resolved.error) {
        return {
          applied: false,
          reason: resolved.error,
          requestedRaceId: exactRaceKey,
          requestedEntryId,
          facialRig,
        };
      }
      const validation = validateStrictFacialMeta(resolved.meta, resolved.entry, {
        ...options,
        expectedRaceKey: options.expectedRaceKey || exactRaceKey || undefined,
      });
      if (!validation.ok) {
        return {
          applied: false,
          reason: validation.reason,
          detail: validation.detail,
          requestedRaceId: exactRaceKey,
          requestedEntryId,
          facialRig,
        };
      }
      meta = resolved.meta;
      requested = exactRaceKey || meta.raceKey;
      fallbackUsed = false;
    } else {
      requested = requested || facialRig.raceId;
      const found = this._resolveRaceMetaFromPack(packObj, requested);
      meta = found.meta;
      fallbackUsed = found.fallbackUsed;

      if (!meta) {
        if (options.allowFallback === false) {
          return {
            applied: false,
            reason: 'RACE_NOT_FOUND',
            requestedRaceId: requested,
            facialRig,
          };
        }
        const fb = this._resolveRaceMetaFromPack(packObj, 'human');
        meta = fb.meta || packObj.entries[0]?.facialExpressionMeta || null;
        fallbackUsed = true;
      }

      if (!meta || !meta.anatomyProfile) {
        throw new Error(
          `[RouteCPackAdapter.loadAndApplyRaceFacialExpressions] Pack "${packObj.packId}" contains no valid facialExpressionMeta`
        );
      }
    }

    // Preserve immutable baseline profile so repeated race switches never compound offsets.
    if (!facialRig._c7BaseProfile) {
      facialRig._c7BaseProfile = Object.freeze({ ...facialRig.profile });
    }
    const base = facialRig._c7BaseProfile;
    const anatomy = meta.anatomyProfile;
    const browArch = anatomy.browArchetype || {};
    const muzzle = anatomy.muzzleAndJawOffset || {};
    const earInfo = anatomy.earAndHornOffsets || {};
    const blink = anatomy.blinkCadence || {};

    const pupilCfg = mapC7PupilShape(anatomy.pupilShape);
    const irisPresets = Array.isArray(anatomy.irisPresetsHex) && anatomy.irisPresetsHex.length > 0
      ? anatomy.irisPresetsHex
      : [base.defaultIrisHex];
    const presetIdx = Number.isInteger(options.irisPresetIndex)
      ? Math.max(0, Math.min(irisPresets.length - 1, options.irisPresetIndex))
      : 0;
    const chosenIrisHex = safeFinite(options.irisHex, irisPresets[presetIdx]);
    const scleraHex = safeFinite(options.scleraHex, safeFinite(anatomy.scleraHex, base.scleraHex));

    const ridgeForward = clamp(safeFinite(browArch.ridgeForwardOffsetM, 0.011), 0.0, 0.04);
    const faceFrontZ = clamp(base.faceFrontZ + (ridgeForward - 0.011) * 0.55, 0.18, 0.30);
    const browWidth = clamp(safeFinite(browArch.browWidthM, 0.062) * 1.32, 0.062, 0.115);
    const browThickness = clamp(safeFinite(browArch.browThicknessM, 0.015), 0.009, 0.032);
    const browArchSlope = clamp(safeFinite(browArch.defaultArchSlope, 0.04), -0.22, 0.24);

    const muzzleForward = clamp(safeFinite(muzzle.muzzleForwardM, 0.0), 0.0, 0.18);
    const jawWidthScale = clamp(safeFinite(muzzle.jawWidthScale, 1.0), 0.78, 1.4);
    const tuskProtrusion = clamp(safeFinite(muzzle.tuskProtrusionM, 0.0), 0.0, 0.06);
    const beardCoverage = clamp(safeFinite(muzzle.beardMaskCoverage, 0.0), 0.0, 1.0);

    const mouthZ = clamp(
      Math.max(faceFrontZ + 0.002 + muzzleForward, base.hasSnout ? base.mouthZ : faceFrontZ + 0.002),
      0.19,
      0.42
    );
    const mouthWidth = clamp(0.082 * jawWidthScale, 0.058, 0.125);
    const earEmoteScale = earInfo.hasMovableEars
      ? clamp(1.0 + safeFinite(earInfo.earPitchMobilityRad, 0.25) * 1.4, 1.0, 1.85)
      : 1.0;

    const updatedProfile = Object.freeze({
      ...base,
      raceId: meta.raceKey || base.raceId,
      faceFrontZ,
      pupilShape: pupilCfg.pupilShape,
      glowingEyes: pupilCfg.glowingEyes,
      defaultIrisHex: chosenIrisHex,
      scleraHex,
      browWidth,
      browThickness,
      browArch: browArchSlope,
      mouthZ,
      mouthWidth,
      hasSnout: muzzleForward >= 0.03 || base.hasSnout,
      snoutExtensionZ: Math.max(muzzleForward, base.snoutExtensionZ || 0),
      hasTusks: tuskProtrusion > 0.005 || base.hasTusks,
      hasBeard: beardCoverage >= 0.35 || base.hasBeard,
      earEmoteScale,
    });

    facialRig.profile = updatedProfile;
    facialRig.raceId = updatedProfile.raceId;

    // Update eye geometry transforms & iris/sclera materials without replacing tracked resources
    const updateEyeAnatomy = (eye, sideSign) => {
      if (!eye) return;
      eye.irisBaseW = clamp(updatedProfile.eyeWidth * updatedProfile.irisScale * pupilCfg.irisWidthMul, 0.014, 0.085);
      eye.irisBaseH = clamp(updatedProfile.eyeHeight * updatedProfile.irisScale * pupilCfg.irisHeightMul, 0.014, 0.065);
      if (eye.group?.position) {
        eye.group.position.set(sideSign * updatedProfile.eyeSpacingX, updatedProfile.eyeY, updatedProfile.faceFrontZ);
      }
    };
    updateEyeAnatomy(facialRig.leftEye, -1);
    updateEyeAnatomy(facialRig.rightEye, 1);

    if (facialRig.leftBrow?.scale) {
      facialRig.leftBrow.scale.set(updatedProfile.browWidth, updatedProfile.browThickness, 1);
    }
    if (facialRig.rightBrow?.scale) {
      facialRig.rightBrow.scale.set(updatedProfile.browWidth, updatedProfile.browThickness, 1);
    }
    if (options.preserveColors !== true && facialRig._materials) {
      facialRig._materials.iris?.color?.setHex(chosenIrisHex);
      facialRig._materials.sclera?.color?.setHex(scleraHex);
    }

    // Apply race-specific blink cadence (deterministic through facialRig._rng)
    const meanIntervalSec = clamp(safeFinite(blink.meanIntervalSec, 4.2), 1.0, 12.0);
    const jitterSec = clamp(safeFinite(blink.jitterSec, 1.2), 0.0, meanIntervalSec * 0.65);
    const closeMs = clamp(safeFinite(blink.closeDurationMs, 85), 35, 240);
    const openMs = clamp(safeFinite(blink.openDurationMs, 110), 40, 280);
    const blinkDurationSec = clamp((closeMs + openMs) / 1000, 0.06, 0.45);
    const doubleBlinkProbability = clamp(safeFinite(blink.doubleBlinkProbability, 0.14), 0.0, 0.5);

    facialRig._blinkDurationSec = blinkDurationSec;
    facialRig._c7BlinkCadence = Object.freeze({
      meanIntervalSec,
      jitterSec,
      closeDurationMs: closeMs,
      openDurationMs: openMs,
      doubleBlinkProbability,
      blinkDurationSec,
    });
    facialRig._sampleNextBlinkInterval = function sampleRaceC7BlinkInterval() {
      const r = typeof this._rng === 'function' ? this._rng() : 0.5;
      return clamp(meanIntervalSec + (r * 2.0 - 1.0) * jitterSec, 0.8, 12.0);
    };
    facialRig._blinkTimerSec = facialRig._sampleNextBlinkInterval();

    // Build and bind race-calibrated 8-state emotion pose table
    const emotionPoseTable = buildRaceEmotionPoseTable(meta.emotions || {});
    facialRig._c7EmotionPoseTable = emotionPoseTable;

    if (!facialRig._baseComputeTargetPose && typeof facialRig._computeTargetPose === 'function') {
      facialRig._baseComputeTargetPose = facialRig._computeTargetPose.bind(facialRig);
    }
    facialRig._computeTargetPose = function computeC7RaceTargetPose() {
      const table = this._c7EmotionPoseTable;
      if (!table) {
        return this._baseComputeTargetPose ? this._baseComputeTargetPose() : { ...this._currentPose };
      }
      const neutralPose = table[EXPRESSION_STATES.NEUTRAL];
      const targetPose = table[this._expression] || neutralPose;
      const w = clamp(safeFinite(this._targetIntensity, 1.0), 0.0, 1.0);
      const browYOffset = neutralPose.browYOffset + (targetPose.browYOffset - neutralPose.browYOffset) * w;
      const browTiltRad = neutralPose.browTiltRad + (targetPose.browTiltRad - neutralPose.browTiltRad) * w;
      const cheekBase = neutralPose.cheekFlushIntensity ?? 0.14;
      const cheekTarget = targetPose.cheekFlushIntensity ?? cheekBase;
      return {
        upperLidClose: neutralPose.upperLidClose + (targetPose.upperLidClose - neutralPose.upperLidClose) * w,
        lowerLidRaise: neutralPose.lowerLidRaise + (targetPose.lowerLidRaise - neutralPose.lowerLidRaise) * w,
        browYOffset,
        browYOffsetR: browYOffset,
        browTiltRad,
        browTiltRadR: browTiltRad,
        irisScaleMul: neutralPose.irisScaleMul + (targetPose.irisScaleMul - neutralPose.irisScaleMul) * w,
        mouthWidthScale: neutralPose.mouthWidthScale + (targetPose.mouthWidthScale - neutralPose.mouthWidthScale) * w,
        mouthHeightScale: neutralPose.mouthHeightScale + (targetPose.mouthHeightScale - neutralPose.mouthHeightScale) * w,
        mouthYOffset: neutralPose.mouthYOffset + (targetPose.mouthYOffset - neutralPose.mouthYOffset) * w,
        mouthCornerLift: neutralPose.mouthCornerLift + (targetPose.mouthCornerLift - neutralPose.mouthCornerLift) * w,
        mouthOpenAmount: neutralPose.mouthOpenAmount + (targetPose.mouthOpenAmount - neutralPose.mouthOpenAmount) * w,
        mouthAsymRoll: this._expression === EXPRESSION_STATES.INJURED ? -0.10 * w : 0.0,
        cheekBlushOpacity: clamp(cheekBase + (cheekTarget - cheekBase) * w, 0.0, 0.75),
      };
    };

    if (!facialRig._baseSetExpression && typeof facialRig.setExpression === 'function') {
      facialRig._baseSetExpression = facialRig.setExpression.bind(facialRig);
    }
    facialRig.setExpression = function setC7RaceExpression(state, intensity = 1.0, exprOpts = {}) {
      const canonical = normalizeC7EmotionKey(state);
      const poseRec = this._c7EmotionPoseTable?.[canonical];
      if (poseRec && Number.isFinite(poseRec.blendRate)) {
        this._blendRate = poseRec.blendRate;
      }
      return this._baseSetExpression(canonical, intensity, exprOpts);
    };

    // Apply initial emotion or re-sync current pose cleanly
    if (typeof options.emotion === 'string' && options.emotion.trim().length > 0) {
      facialRig.setExpression(options.emotion, options.intensity ?? 1.0, {
        immediate: options.immediate !== false,
      });
    } else {
      const activeCanonical = normalizeC7EmotionKey(facialRig._expression);
      const poseRec = emotionPoseTable[activeCanonical];
      if (poseRec) {
        facialRig._blendRate = poseRec.blendRate;
      }
      const nextPose = facialRig._computeTargetPose();
      Object.assign(facialRig._currentPose, nextPose);
      if (typeof facialRig._applyPoseToMeshes === 'function') {
        facialRig._applyPoseToMeshes();
      }
    }

    facialRig.root.userData.c7FacialExpressionMeta = Object.freeze({
      packId: packObj.packId,
      entryId: meta.entryId,
      raceKey: meta.raceKey,
      lexiconKey: meta.lexiconKey,
      i18nKey: meta.i18nKey,
      fallbackUsed,
      pupilShape: pupilCfg.pupilShape,
      blinkCadence: facialRig._c7BlinkCadence,
      earAndHornOffsets: earInfo,
    });

    return {
      applied: true,
      packId: packObj.packId,
      requestedRaceId: requested,
      resolvedRaceKey: meta.raceKey,
      entryId: meta.entryId,
      lexiconKey: meta.lexiconKey,
      fallbackUsed,
      pupilShape: pupilCfg.pupilShape,
      irisHex: chosenIrisHex,
      scleraHex,
      blinkCadence: facialRig._c7BlinkCadence,
      anatomyProfile: anatomy,
      emotions: meta.emotions,
      emotionPoseTable,
      facialRig,
    };
  }

  /* ==========================================================================
   * 2. Legacy Wardrobe Zone Metadata (`pack_c7_legacy_wardrobe_zone_meta`)
   * ======================================================================== */

  _getLegacyZoneIndex(packObj) {
    if (packObj.descriptor.legacyWardrobeZoneIndex && typeof packObj.descriptor.legacyWardrobeZoneIndex === 'object') {
      return packObj.descriptor.legacyWardrobeZoneIndex;
    }
    if (packObj.loaded?.legacyWardrobeZoneIndex && typeof packObj.loaded.legacyWardrobeZoneIndex === 'object') {
      return packObj.loaded.legacyWardrobeZoneIndex;
    }
    // Fallback: assemble from the 4 slot-group zoneAtlasMeta narrative entries
    const assembled = {};
    for (let i = 0; i < packObj.entries.length; i += 1) {
      const recs = packObj.entries[i]?.zoneAtlasMeta?.records;
      if (!Array.isArray(recs)) continue;
      for (let j = 0; j < recs.length; j += 1) {
        const rec = recs[j];
        if (rec?.garmentId) {
          assembled[rec.garmentId] = rec;
        }
      }
    }
    return assembled;
  }

  /**
   * Lists all indexed legacy/core/workwear garment IDs inside
   * `pack_c7_legacy_wardrobe_zone_meta` (279 total).
   */
  async listLegacyGarmentZoneIds(options = {}) {
    this._assertNotDisposed('listLegacyGarmentZoneIds');
    const packObj = await this.loadPack(ROUTE_C_C7_PACK_IDS.LEGACY_WARDROBE_ZONE_META, {
      pack: options.pack,
    });
    const index = this._getLegacyZoneIndex(packObj);
    return Object.keys(index);
  }

  /**
   * Lazily queries `pack_c7_legacy_wardrobe_zone_meta` and returns normalized
   * `{ rigidZones, softClothZones, materialFinish, anchorSockets }` (plus slot/tier
   * metadata and `hybridRenderHints`) for `WardrobeFashionAndDyeSystem3D`.
   */
  async resolveLegacyGarmentZones(garmentId, options = {}) {
    this._assertNotDisposed('resolveLegacyGarmentZones');

    const isObjInput = garmentId && typeof garmentId === 'object';
    const rawId = isObjInput
      ? String(garmentId.garmentId || garmentId.id || '').trim()
      : String(garmentId ?? '').trim();
    const explicitSlot =
      options.slot ||
      (isObjInput ? garmentId.slot || garmentId.slotId || garmentId.garmentMeta?.slot : null) ||
      null;

    const canUseLookupCache = !options.pack && rawId.length > 0 && !explicitSlot;
    if (canUseLookupCache && this._legacyZoneLookupCache.has(rawId)) {
      return this._legacyZoneLookupCache.get(rawId);
    }

    const packObj = await this.loadPack(ROUTE_C_C7_PACK_IDS.LEGACY_WARDROBE_ZONE_META, {
      pack: options.pack,
    });
    const zoneIndex = this._getLegacyZoneIndex(packObj);
    const resolver =
      typeof packObj.descriptor.resolveGarmentRigidSoftZones === 'function'
        ? packObj.descriptor.resolveGarmentRigidSoftZones
        : typeof packObj.loaded?.resolveGarmentRigidSoftZones === 'function'
          ? packObj.loaded.resolveGarmentRigidSoftZones
          : null;

    let record = (rawId && zoneIndex[rawId]) || null;
    if (!record && resolver) {
      record = resolver(isObjInput ? garmentId : rawId || explicitSlot);
      if (!record && explicitSlot) {
        record = resolver(explicitSlot);
      }
    }

    const entryMap = this._getEntryMapForPack(packObj, !options.pack);
    const matchingWorkwearEntry = rawId ? entryMap.get(rawId) || null : null;

    const slot = record?.slot || matchingWorkwearEntry?.garmentMeta?.slot || explicitSlot || null;
    const rawRigid = Array.isArray(record?.rigidMicroVoxelZones) ? record.rigidMicroVoxelZones : [];
    const rawSoft = Array.isArray(record?.routeCSoftClothZones) ? record.routeCSoftClothZones : [];

    const rigidZones = rawRigid.map((z) =>
      Object.freeze({
        zoneId: z.zoneId,
        anchorBone: normalizeAnchorBone(z.anchorBone || z.anchorBoneId, 'chest'),
        labelZh: z.labelZh || '',
      })
    );

    const softClothZones = rawSoft.map((z) => {
      const bone = normalizeAnchorBone(z.anchorBoneId || z.anchorBone, slot === 'cloak_backpiece' ? 'cape.root' : 'spine');
      const stiffness = clamp(safeFinite(z.stiffness, 0.38), 0.05, 0.98);
      const damping = clamp(safeFinite(z.damping, 0.25), 0.05, 0.95);
      const windScale = clamp(safeFinite(z.windScale ?? z.windResponse, 0.72), 0.0, 2.5);
      const collisionRadius = clamp(safeFinite(z.collisionRadius ?? z.collisionRadiusM, 0.055), 0.01, 0.5);
      const swingWeightRange =
        Array.isArray(z.swingWeightRange) && z.swingWeightRange.length >= 2
          ? Object.freeze([clamp(z.swingWeightRange[0], 0, 1), clamp(z.swingWeightRange[1], 0, 1)])
          : Object.freeze([0.15, 0.90]);
      return Object.freeze({
        zoneId: z.zoneId,
        anchorBone: bone,
        anchorBoneId: bone,
        stiffness,
        damping,
        windScale,
        windResponse: windScale,
        collisionRadius,
        collisionRadiusM: collisionRadius,
        swingWeightRange,
        canToggleRouteC: z.canToggleRouteC !== false,
      });
    });

    const socketSet = new Set();
    const hintSockets = matchingWorkwearEntry?.hybridRenderHints?.anchorSockets;
    if (Array.isArray(hintSockets)) {
      for (let i = 0; i < hintSockets.length; i += 1) {
        socketSet.add(normalizeAnchorBone(hintSockets[i], hintSockets[i]));
      }
    }
    for (let i = 0; i < rigidZones.length; i += 1) {
      socketSet.add(rigidZones[i].anchorBone);
    }
    for (let i = 0; i < softClothZones.length; i += 1) {
      socketSet.add(softClothZones[i].anchorBone);
    }
    const anchorSockets = Object.freeze(Array.from(socketSet));

    const materialFinish =
      matchingWorkwearEntry?.hybridRenderHints?.materialFinish ||
      inferDefaultMaterialFinish(record?.garmentId || rawId, slot);

    const canToggleRouteC = Boolean(record?.canToggleRouteC) || softClothZones.length > 0;
    const frozenRigid = Object.freeze(rigidZones);
    const frozenSoft = Object.freeze(softClothZones);

    const normalized = Object.freeze({
      found: Boolean(record),
      packId: packObj.packId,
      garmentId: record?.garmentId || rawId || null,
      slot,
      shellLayer: record?.shellLayer ?? matchingWorkwearEntry?.garmentMeta?.shellLayer ?? null,
      sourceTier: record?.sourceTier || null,
      sourcePackId: record?.sourcePackId || null,
      canToggleRouteC,
      rigidZones: frozenRigid,
      softClothZones: frozenSoft,
      materialFinish,
      anchorSockets,
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v1',
        canToggleRouteC,
        rigidMicroVoxelZones: frozenRigid,
        softClothZones: frozenSoft,
        anchorSockets,
        materialFinish,
      }),
    });

    if (canUseLookupCache) {
      this._legacyZoneLookupCache.set(rawId, normalized);
    }
    return normalized;
  }

  /* ==========================================================================
   * 3. Route C v2 Soft Cloth Parts (`pack_c7_route_c_soft_cloth_parts`)
   * ======================================================================== */

  /**
   * Consumes a `pack_c7_route_c_soft_cloth_parts` `route_c_v2` entry (or resolves it
   * lazily by ID) and builds live `SoftClothAttachment3D` instances honoring
   * `stiffness`, `damping`, `windScale`, `anchorBone`, `collisionRadius`, and `dualDyeMask`.
   */
  async buildSoftClothFromC7Part(entryOrId, options = {}) {
    this._assertNotDisposed('buildSoftClothFromC7Part');

    let entry = null;
    if (typeof entryOrId === 'string') {
      const targetId = entryOrId.trim();
      const packObj = await this.loadPack(ROUTE_C_C7_PACK_IDS.SOFT_CLOTH_PARTS, {
        pack: options.pack,
      });
      const entryMap = this._getEntryMapForPack(packObj, !options.pack);
      entry = entryMap.get(targetId) || null;
      if (!entry) {
        throw new Error(
          `[RouteCPackAdapter.buildSoftClothFromC7Part] Unknown C7 soft-cloth part id "${targetId}"`
        );
      }
    } else if (entryOrId && typeof entryOrId === 'object') {
      entry = entryOrId;
    } else {
      throw new TypeError(
        '[RouteCPackAdapter.buildSoftClothFromC7Part] Requires a C7 soft-cloth entry object or entry ID string'
      );
    }

    const hints = entry.hybridRenderHints || {};
    const c7AnchorBone = hints.anchorBone || entry.anchorBone || 'clavicle_bridge';
    const canonicalAnchorBone = normalizeAnchorBone(c7AnchorBone, 'cape.root');
    const kind = options.kind || inferKindFromC7Part(entry, hints, hints.softClothZones?.[0]?.zoneId);
    const collisionRadius = clamp(
      safeFinite(options.collisionRadius ?? hints.collisionRadius, 0.14),
      0.04,
      0.32
    );

    const dualDyeMask = Object.freeze({
      primaryChannel: hints.dualDyeMask?.primaryChannel !== false,
      secondaryChannel: hints.dualDyeMask?.secondaryChannel !== false,
      fixedHardwareTrim: hints.dualDyeMask?.fixedHardwareTrim !== false,
      primaryZoneLabel: hints.dualDyeMask?.primaryZoneLabel || '主布面',
      secondaryZoneLabel: hints.dualDyeMask?.secondaryZoneLabel || '镶边',
    });

    const resolvedPrimaryHex = resolveColorFromDyeId(
      options.colorPrimary ??
        options.primaryHex ??
        entry.defaultPrimaryHex ??
        entry.garmentMeta?.defaultPrimaryDyeId,
      0x585e66
    );
    const resolvedSecondaryHex = dualDyeMask.secondaryChannel
      ? resolveColorFromDyeId(
          options.colorSecondary ??
            options.secondaryHex ??
            entry.defaultSecondaryHex ??
            entry.garmentMeta?.defaultSecondaryDyeId,
          0xb5a689
        )
      : resolvedPrimaryHex;

    const materialFinish =
      options.materialFinish ||
      hints.materialFinish ||
      inferDefaultMaterialFinish(entry.id, entry.garmentMeta?.slot);

    const rawZones = Array.isArray(hints.softClothZones) ? hints.softClothZones : [];
    const adaptedZones = rawZones.map((zone) => {
      const zAnchor = normalizeAnchorBone(zone.anchorBoneId || zone.anchorBone || c7AnchorBone, canonicalAnchorBone);
      return {
        ...zone,
        zoneId: zone.zoneId || `${entry.id}_zone`,
        anchorBoneId: zAnchor,
        stiffness: clamp(safeFinite(zone.stiffness ?? hints.stiffness, 0.42), 0.05, 0.98),
        damping: clamp(safeFinite(zone.damping ?? hints.damping, 0.28), 0.05, 0.95),
        windResponse: clamp(safeFinite(zone.windResponse ?? zone.windScale ?? hints.windScale, 0.8), 0.0, 2.5),
        collisionRadiusM: clamp(safeFinite(zone.collisionRadiusM ?? zone.collisionRadius ?? collisionRadius, collisionRadius), 0.04, 0.32),
      };
    });

    const capsuleSafetyMargin = clamp(
      safeFinite(options.capsuleSafetyMargin, computeSafetyMarginFromCollisionRadius(collisionRadius)),
      0.012,
      0.045
    );

    const sharedOverrides = {
      kind,
      colorPrimary: resolvedPrimaryHex,
      colorSecondary: resolvedSecondaryHex,
      materialFinish,
      lod: options.lod,
      capsuleSafetyMargin,
      ...(Array.isArray(options.bodyCapsules) ? { bodyCapsules: options.bodyCapsules } : {}),
      ...(options.hangDirZ !== undefined ? { hangDirZ: options.hangDirZ } : {}),
      ...(options.width !== undefined ? { width: options.width } : {}),
      ...(options.length !== undefined ? { length: options.length } : {}),
      ...(options.cols !== undefined ? { cols: options.cols } : {}),
      ...(options.rows !== undefined ? { rows: options.rows } : {}),
      ...(options.stiffness !== undefined ? { stiffness: options.stiffness } : {}),
      ...(options.damping !== undefined ? { damping: options.damping } : {}),
      ...(options.windScale !== undefined ? { windScale: options.windScale } : {}),
    };

    let attachments;
    if (adaptedZones.length > 0) {
      const adaptedEntry = {
        ...entry,
        slot: entry.slot || entry.garmentMeta?.slot || '',
        hybridRenderHints: {
          ...hints,
          materialFinish,
          anchorSockets: [canonicalAnchorBone],
          softClothZones: adaptedZones,
        },
      };
      attachments = createSoftClothAttachmentsForEntry(adaptedEntry, sharedOverrides);
    } else {
      attachments = [
        createSoftClothAttachment({
          id: entry.id || 'c7_soft_cloth_part',
          clothZone: entry.id || 'c7_soft_cloth_part',
          slot: entry.slot || entry.garmentMeta?.slot || '',
          bounds: entry.bounds,
          anchorBone: canonicalAnchorBone,
          stiffness: safeFinite(hints.stiffness, 0.42),
          damping: safeFinite(hints.damping, 0.28),
          windScale: safeFinite(hints.windScale, 0.8),
          ...sharedOverrides,
        }),
      ];
    }

    for (let i = 0; i < attachments.length; i += 1) {
      const att = attachments[i];
      const zoneMeta = adaptedZones[i] || null;
      att.mesh.userData.c7EntryId = entry.id || null;
      att.mesh.userData.c7RouteVersion = hints.routeVersion || 'route_c_v2';
      att.mesh.userData.c7PartArchetype = hints.partArchetype || kind;
      att.mesh.userData.c7AnchorBone = zoneMeta?.anchorBoneId || c7AnchorBone;
      att.mesh.userData.c7DualDyeMask = dualDyeMask;
      att.mesh.userData.c7CollisionRadius = zoneMeta?.collisionRadiusM ?? collisionRadius;
      att.mesh.userData.c7MaxSwingDeg = safeFinite(hints.maxSwingDeg, 42);
    }

    let bundleDisposed = false;
    const dispose = () => {
      if (bundleDisposed) return;
      bundleDisposed = true;
      for (let i = 0; i < attachments.length; i += 1) {
        attachments[i].dispose();
      }
    };

    return {
      packId: ROUTE_C_C7_PACK_IDS.SOFT_CLOTH_PARTS,
      entryId: entry.id || null,
      name: entry.name || '',
      slot: entry.slot || entry.garmentMeta?.slot || null,
      routeVersion: hints.routeVersion || 'route_c_v2',
      partArchetype: hints.partArchetype || kind,
      kind,
      anchorBone: canonicalAnchorBone,
      c7AnchorBone,
      collisionRadius,
      dualDyeMask,
      primaryHex: resolvedPrimaryHex,
      secondaryHex: resolvedSecondaryHex,
      expressionBlendTags: Object.freeze(Array.isArray(hints.expressionBlendTags) ? [...hints.expressionBlendTags] : []),
      attachments,
      update(dt, env = {}) {
        if (bundleDisposed) return;
        for (let i = 0; i < attachments.length; i += 1) {
          attachments[i].update(dt, env);
        }
      },
      setLod(tier) {
        for (let i = 0; i < attachments.length; i += 1) {
          attachments[i].setLod(tier);
        }
      },
      setColors(primaryHex, secondaryHex) {
        const nextPri = primaryHex ?? resolvedPrimaryHex;
        const nextSec = dualDyeMask.secondaryChannel ? (secondaryHex ?? resolvedSecondaryHex) : nextPri;
        for (let i = 0; i < attachments.length; i += 1) {
          attachments[i].setColors(nextPri, nextSec);
        }
      },
      get disposed() {
        return bundleDisposed;
      },
      dispose,
    };
  }

  /* ==========================================================================
   * 4. Water, Cascade & Atmosphere Recipes (`pack_c7_water_cascade_weather_recipes`)
   * ======================================================================== */

  async listWaterAndAtmosphereRecipeIds(options = {}) {
    this._assertNotDisposed('listWaterAndAtmosphereRecipeIds');
    const packObj = await this.loadPack(ROUTE_C_C7_PACK_IDS.WATER_CASCADE_WEATHER_RECIPES, {
      pack: options.pack,
    });
    return packObj.entries.map((e) => e.id);
  }

  /**
   * Lazily resolves any of the 24 recipes in `pack_c7_water_cascade_weather_recipes`
   * (8 Flow-Map water palettes, 6 cascade/mist recipes, 10 seasonal height-fog &
   * GPU particle recipes) and applies it cleanly to `createFlowWaterMaterial` /
   * `createCascadeRibbonMesh` / `HeightFogAtmosphereController` (and optionally
   * registers it on `sceneRenderer` or `atmosphere`).
   */
  async applyWaterAndAtmosphereRecipe(recipeId, options = {}) {
    this._assertNotDisposed('applyWaterAndAtmosphereRecipe');

    let entry = null;
    if (recipeId && typeof recipeId === 'object') {
      entry = recipeId;
    } else if (typeof recipeId === 'string' && recipeId.trim().length > 0) {
      const targetId = recipeId.trim();
      const packObj = await this.loadPack(ROUTE_C_C7_PACK_IDS.WATER_CASCADE_WEATHER_RECIPES, {
        pack: options.pack,
      });
      const entryMap = this._getEntryMapForPack(packObj, !options.pack);
      entry = entryMap.get(targetId) || null;
      if (!entry) {
        throw new Error(
          `[RouteCPackAdapter.applyWaterAndAtmosphereRecipe] Unknown C7 water/cascade/atmosphere recipe id "${targetId}"`
        );
      }
    } else {
      throw new TypeError(
        '[RouteCPackAdapter.applyWaterAndAtmosphereRecipe] Requires a recipe ID string or recipe entry object'
      );
    }

    const { sceneRenderer = null, atmosphere = null } = options;
    const tier = normalizeShaderQualityTier(
      options.shaderQualityTier ??
        options.tier ??
        sceneRenderer?.shaderQualityTier ??
        atmosphere?.routeCAtmosphere?.tier ??
        atmosphere?.tier ??
        SHADER_QUALITY_TIERS.MEDIUM
    );

    if (entry.recipeFamily === 'water_flow' || entry.waterFlowRecipe) {
      return this._applyWaterFlowRecipe(entry, { ...options, sceneRenderer, tier });
    }
    if (entry.recipeFamily === 'cascade_mist' || entry.cascadeMistRecipe) {
      return this._applyCascadeMistRecipe(entry, { ...options, sceneRenderer, tier });
    }
    if (entry.recipeFamily === 'atmosphere_particle' || entry.atmosphereParticleRecipe) {
      return this._applyAtmosphereParticleRecipe(entry, { ...options, atmosphere, tier });
    }

    throw new Error(
      `[RouteCPackAdapter.applyWaterAndAtmosphereRecipe] Unsupported recipeFamily "${entry.recipeFamily}" for "${entry.id}"`
    );
  }

  _applyWaterFlowRecipe(entry, options) {
    const wf = entry.waterFlowRecipe;
    const waterPresetKey = C7_WATER_ARCHETYPE_TO_PRESET[wf.waterArchetype] || 'morningstar_river';
    const basePreset = WATER_BODY_PRESETS[waterPresetKey] || WATER_BODY_PRESETS.morningstar_river;

    const shallowColor = safeFinite(wf.shallowColorHex, basePreset.shallowColor);
    const deepColor = safeFinite(wf.deepColorHex, basePreset.deepColor);
    const midColor = lerpHexColors(shallowColor, deepColor, 0.5);
    const bedRefractColor = scaleHexBrightness(lerpHexColors(shallowColor, deepColor, 0.35), 0.58);
    const foamColor = safeFinite(wf.foamColorHex, basePreset.foamColor);
    const skyReflectColor = lerpHexColors(basePreset.skyReflectColor, foamColor, 0.28);

    const flowSpeed = clamp(safeFinite(wf.flowSpeedMps, basePreset.flowSpeed), 0.08, 6.0);
    const flowStrength = clamp(0.16 + safeFinite(wf.flowDirectionVariance, 0.3) * 0.55, 0.08, 1.2);
    const curlStrength = clamp(safeFinite(wf.flowDirectionVariance, 0.24), 0.05, 0.85);
    const shoreFoamDepthM = clamp(safeFinite(wf.shoreFoamWidthM, basePreset.shoreFoamDepthM), 0.08, 2.0);
    const detailScale = clamp(0.18 + safeFinite(wf.surfaceRippleScale, 0.8) * 0.28, 0.08, 2.5);
    const waveAmplitude = clamp(
      (options.tier === SHADER_QUALITY_TIERS.LOW ? 0.008 : 0.012) +
        safeFinite(wf.surfaceRippleScale, 0.8) * 0.011,
      0.004,
      0.06
    );
    const opticalDepthM = clamp(safeFinite(wf.waterOpticalDepthM, 3.0), 0.4, 12.0);
    const opacity = clamp(0.84 + Math.min(8.0, opticalDepthM) * 0.014, 0.72, 0.96);

    const absorption = clamp(safeFinite(wf.absorptionPerMeter, 0.5), 0.12, 2.4);
    const beerExtinction = [
      clamp(absorption * 1.48, 0.18, 3.2),
      clamp(absorption * 0.74, 0.12, 2.2),
      clamp(absorption * 0.46, 0.08, 1.8),
    ];

    const waterOptions = {
      tier: options.tier,
      waterPreset: waterPresetKey,
      flowSpeed,
      flowStrength,
      curlStrength,
      shoreFoamDepthM,
      detailScale,
      waveAmplitude,
      opacity,
      shallowColor,
      midColor,
      deepColor,
      bedRefractColor,
      foamColor,
      skyReflectColor,
      ...(options.flowDir ? { flowDir: options.flowDir } : {}),
      ...(options.windVec ? { windVec: options.windVec } : {}),
      ...(options.sunDir ? { sunDir: options.sunDir } : {}),
    };

    let waterMaterial;
    let registeredWithSceneRenderer = false;
    if (options.sceneRenderer && typeof options.sceneRenderer.registerRouteCWaterMaterial === 'function') {
      waterMaterial = options.sceneRenderer.registerRouteCWaterMaterial({
        ...waterOptions,
        mesh: options.waterMesh,
        meshes: options.waterMeshes,
      });
      registeredWithSceneRenderer = true;
    } else {
      waterMaterial = createFlowWaterMaterial(waterOptions);
      if (options.waterMesh && typeof options.waterMesh === 'object') {
        options.waterMesh.material = waterMaterial;
        tagRenderDomain(options.waterMesh, RENDER_DOMAINS.FLUID_WATER, {
          metadata: { c7RecipeId: entry.id, tier: options.tier },
        });
      }
      if (Array.isArray(options.waterMeshes)) {
        for (let i = 0; i < options.waterMeshes.length; i += 1) {
          const m = options.waterMeshes[i];
          if (m && typeof m === 'object') {
            m.material = waterMaterial;
            tagRenderDomain(m, RENDER_DOMAINS.FLUID_WATER, {
              metadata: { c7RecipeId: entry.id, tier: options.tier },
            });
          }
        }
      }
    }

    if (waterMaterial.uniforms?.uBeerExtinction?.value?.set) {
      waterMaterial.uniforms.uBeerExtinction.value.set(
        beerExtinction[0],
        beerExtinction[1],
        beerExtinction[2]
      );
    }
    waterMaterial.userData.c7RecipeId = entry.id;
    waterMaterial.userData.c7WaterArchetype = wf.waterArchetype;
    waterMaterial.userData.c7RefractionIndex = clamp(safeFinite(wf.refractionIndex, 1.333), 1.0, 2.0);
    waterMaterial.userData.c7CausticsStrength = clamp(safeFinite(wf.causticsStrength, 0.5), 0.0, 1.0);

    return {
      applied: true,
      packId: ROUTE_C_C7_PACK_IDS.WATER_CASCADE_WEATHER_RECIPES,
      recipeId: entry.id,
      recipeFamily: 'water_flow',
      renderDomain: RENDER_DOMAINS.FLUID_WATER,
      tier: options.tier,
      waterPreset: waterPresetKey,
      waterMaterial,
      waterOptions,
      beerExtinction,
      registeredWithSceneRenderer,
      entry,
      dispose() {
        if (registeredWithSceneRenderer && typeof options.sceneRenderer.unregisterRouteCWaterMaterial === 'function') {
          options.sceneRenderer.unregisterRouteCWaterMaterial(waterMaterial, { dispose: true });
        } else {
          waterMaterial.dispose();
        }
      },
    };
  }

  _applyCascadeMistRecipe(entry, options) {
    const cm = entry.cascadeMistRecipe;
    const profileInst = typeof entry.createInstance === 'function' ? entry.createInstance() : null;
    const curtainSpec = profileInst?.particleCurtainSpec || null;

    const widthM = clamp(
      safeFinite(options.widthM, safeFinite(cm.plungePoolFoamRadiusM, 4.0) * 0.72),
      0.8,
      20.0
    );
    const heightM = clamp(
      safeFinite(options.heightM, safeFinite(cm.totalDropHeightM, 12.0)),
      1.2,
      44.0
    );
    const archOutM = clamp(
      safeFinite(options.archOutM, safeFinite(cm.crestVelocityMps, 3.0) * 0.36),
      0.35,
      6.5
    );
    const flowSpeed = clamp(safeFinite(cm.crestVelocityMps, 3.0) * 0.52, 0.3, 5.5);
    const waterColor = safeFinite(options.waterColor ?? curtainSpec?.primaryHex, 0x3b8ea5);
    const foamColor = safeFinite(options.foamColor ?? curtainSpec?.secondaryHex, 0xe8f6fa);
    const mistColor = safeFinite(options.mistColor ?? curtainSpec?.secondaryHex, 0xe5f4f8);

    const cascadeOptions = {
      name: `RouteC_C7Cascade_${entry.id}_${options.tier}`,
      tier: options.tier,
      widthM,
      heightM,
      archOutM,
      flowSpeed,
      waterColor,
      foamColor,
      mistColor,
      ...(options.windVec ? { windVec: options.windVec } : {}),
      ...(options.sunDir ? { sunDir: options.sunDir } : {}),
    };

    let cascadeMesh;
    let mountedOnSceneRenderer = false;
    if (options.sceneRenderer && typeof options.sceneRenderer.createAndMountCascade === 'function') {
      cascadeMesh = options.sceneRenderer.createAndMountCascade({
        ...cascadeOptions,
        position: options.position,
        rotation: options.rotation,
        scale: options.scale,
        parent: options.parent,
        mount: options.mount,
      });
      mountedOnSceneRenderer = true;
    } else {
      cascadeMesh = createCascadeRibbonMesh(cascadeOptions);
    }

    // Calibrate splash mist sprite opacity within safe anti-whiteout tier ceiling
    if (cascadeMesh.mistMaterial && Number.isFinite(cm.mistOpacity)) {
      const tierMistMax =
        options.tier === SHADER_QUALITY_TIERS.LOW
          ? 0.32
          : options.tier === SHADER_QUALITY_TIERS.MEDIUM
            ? 0.54
            : 0.68;
      cascadeMesh.mistMaterial.opacity = clamp(cm.mistOpacity * 0.68, 0.14, tierMistMax);
    }

    cascadeMesh.userData.c7RecipeId = entry.id;
    cascadeMesh.userData.c7TierCount = cm.tierCount ?? 1;
    cascadeMesh.userData.c7WhitewaterRatio = clamp(safeFinite(cm.whitewaterRatio, 0.6), 0.1, 1.0);
    cascadeMesh.userData.c7MistPlumeHeightM = clamp(safeFinite(cm.mistPlumeHeightM, 4.0), 0.5, 25.0);

    return {
      applied: true,
      packId: ROUTE_C_C7_PACK_IDS.WATER_CASCADE_WEATHER_RECIPES,
      recipeId: entry.id,
      recipeFamily: 'cascade_mist',
      renderDomain: RENDER_DOMAINS.FLUID_WATER,
      tier: options.tier,
      cascadeMesh,
      cascadeOptions,
      mountedOnSceneRenderer,
      entry,
      dispose() {
        cascadeMesh.dispose();
        if (mountedOnSceneRenderer && Array.isArray(options.sceneRenderer._routeCCascades)) {
          const idx = options.sceneRenderer._routeCCascades.indexOf(cascadeMesh);
          if (idx >= 0) {
            options.sceneRenderer._routeCCascades.splice(idx, 1);
          }
        }
      },
    };
  }

  _applyAtmosphereParticleRecipe(entry, options) {
    const ap = entry.atmosphereParticleRecipe;
    const fogSpec = ap.heightFog || {};
    const particleSpec = ap.gpuParticles || {};

    let controller = null;
    let ownedAtmosphere = false;
    if (options.atmosphere instanceof HeightFogAtmosphereController) {
      controller = options.atmosphere;
    } else if (options.atmosphere?.routeCAtmosphere instanceof HeightFogAtmosphereController) {
      controller = options.atmosphere.routeCAtmosphere;
    } else if (
      options.atmosphere &&
      typeof options.atmosphere.setWeatherMode === 'function' &&
      options.atmosphere.uniforms
    ) {
      controller = options.atmosphere;
    } else {
      controller = createHeightFogAtmosphereController({
        tier: options.tier,
        regionPreset: resolveRegionFogPresetForEntry(entry),
      });
      ownedAtmosphere = true;
    }

    if (controller._disposed) {
      return {
        applied: false,
        reason: 'ATMOSPHERE_DISPOSED',
        recipeId: entry.id,
        recipeFamily: 'atmosphere_particle',
      };
    }

    const regionPreset = resolveRegionFogPresetForEntry(entry);
    controller.setQualityTier(options.tier);
    controller.setRegionFogPreset(regionPreset);

    // Apply exact 3-tier analytic height fog calibration from recipe
    const u = controller.uniforms;
    const inscatterHex = safeFinite(fogSpec.inscatterHex, 0xdce8eb);
    const horizonBlendHex = safeFinite(fogSpec.horizonBlendHex, 0xb8cdd4);
    const valleyBandHex = lerpHexColors(inscatterHex, horizonBlendHex, 0.5);
    const maxDensity = clamp(safeFinite(fogSpec.maxDensity, 0.35), 0.04, 1.0);
    const baseElevationM = clamp(safeFinite(fogSpec.baseElevationM, 2.0), -20.0, 80.0);
    const falloffPerMeter = clamp(safeFinite(fogSpec.falloffPerMeter, 0.08), 0.01, 0.4);

    u.uGroundMistColor.value.setHex(inscatterHex);
    u.uGroundMistDensity.value = clamp(maxDensity * 0.04, 0.002, 0.045);
    u.uGroundMistBaseY.value = baseElevationM;
    u.uGroundMistFalloff.value = clamp(falloffPerMeter * 1.6, 0.02, 0.48);

    u.uValleyBandColor.value.setHex(valleyBandHex);
    u.uValleyBandDensity.value = clamp(maxDensity * 0.022, 0.0012, 0.026);
    u.uValleyBandCenterY.value = clamp(baseElevationM + 9.0, 2.0, 64.0);
    u.uValleyBandHalfHeight.value = clamp(6.0 + (1.0 - Math.min(1, falloffPerMeter * 4.0)) * 4.0, 3.0, 14.0);

    u.uHorizonScatterColor.value.setHex(horizonBlendHex);
    u.uHorizonScatterDensity.value = clamp(maxDensity * 0.0085, 0.001, 0.012);
    u.uSunScatterColor.value.setHex(lerpHexColors(inscatterHex, 0xfff0cc, 0.35));
    u.uFogEnabled.value = 1.0;

    // Apply GPU particle emitter profile
    const weatherCfg = resolveC7AtmosphereWeatherMode(entry, ap);
    const weatherIntensity = clamp(
      safeFinite(options.weatherIntensity, weatherCfg.intensity),
      0.05,
      1.0
    );
    controller.setWeatherMode(weatherCfg.mode, weatherIntensity);

    const wu = controller._weatherUniforms;
    if (wu) {
      const ramp = Array.isArray(particleSpec.colorRampHex) && particleSpec.colorRampHex.length > 0
        ? particleSpec.colorRampHex
        : [inscatterHex, horizonBlendHex];
      const colorA = safeFinite(ramp[0], inscatterHex);
      const colorB = safeFinite(ramp[1] ?? ramp[0], horizonBlendHex);
      wu.uParticleColorA.value.setHex(colorA);
      wu.uParticleColorB.value.setHex(colorB);

      const vMin = clamp(safeFinite(particleSpec.velocityMinMps, 0.3), 0.05, 18.0);
      const vMax = clamp(safeFinite(particleSpec.velocityMaxMps, 1.2), vMin, 24.0);
      const avgSpeed = 0.5 * (vMin + vMax);
      wu.uFallSpeed.value = weatherCfg.buoyant ? -clamp(avgSpeed, 0.15, 4.0) : clamp(avgSpeed, 0.25, 18.0);
      wu.uDriftAmp.value = clamp(safeFinite(particleSpec.flutterFreqHz, 1.0) * 0.78, 0.2, 3.2);

      const quadSize = clamp(safeFinite(particleSpec.quadSizeMeters, 0.08), 0.03, 0.22);
      if (weatherCfg.mode === WEATHER_PARTICLE_MODES.RAIN) {
        wu.uQuadWidth.value = clamp(quadSize * 0.26, 0.018, 0.05);
        wu.uQuadHeight.value = clamp(quadSize * 3.8, 0.18, 0.65);
      } else if (weatherCfg.mode === WEATHER_PARTICLE_MODES.AUTUMN_LEAVES) {
        wu.uQuadWidth.value = clamp(quadSize * 1.25, 0.05, 0.20);
        wu.uQuadHeight.value = clamp(quadSize * 0.85, 0.04, 0.15);
      } else {
        wu.uQuadWidth.value = quadSize;
        wu.uQuadHeight.value = quadSize;
      }

      const emissiveBoost = clamp(safeFinite(particleSpec.emissiveStrength, 0.1), 0.0, 1.0);
      wu.uParticleOpacity.value = clamp(0.55 + emissiveBoost * 0.35, 0.35, 0.92);
    }

    const windScale = clamp(safeFinite(ap.windForceScale, 0.3), 0.0, 2.0);
    const windVec = options.windVec || {
      x: Number((windScale * 5.2).toFixed(3)),
      y: 0.0,
      z: Number((windScale * 2.4).toFixed(3)),
    };

    controller.update(0, undefined, {
      windVec,
      focusPos: options.focusPos || undefined,
      sunDir: options.sunDir || undefined,
      weatherIntensity,
    });

    if (controller.root?.userData) {
      controller.root.userData.c7RecipeId = entry.id;
      controller.root.userData.c7SeasonTag = ap.seasonTag || 'spring';
      controller.root.userData.c7EmitterKind = particleSpec.emitterKind || 'ambient';
      controller.root.userData.c7SnowDepthFactor = clamp(safeFinite(ap.snowDepthFactor, 0), 0, 1);
    }

    return {
      applied: true,
      packId: ROUTE_C_C7_PACK_IDS.WATER_CASCADE_WEATHER_RECIPES,
      recipeId: entry.id,
      recipeFamily: 'atmosphere_particle',
      renderDomain: RENDER_DOMAINS.ATMOSPHERE_FOG,
      tier: options.tier,
      regionPreset,
      weatherMode: weatherCfg.mode,
      weatherIntensity,
      windVec,
      atmosphereController: controller,
      ownedAtmosphere,
      entry,
      dispose() {
        if (ownedAtmosphere) {
          controller.dispose();
        }
      },
    };
  }

  /**
   * Clears cached pack descriptors, entry indexes, and lookup tables.
   * Disposes the internal `PackLoader` ONLY if created and owned by this adapter.
   * Idempotent.
   */
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._packCache.clear();
    this._inFlightPacks.clear();
    this._legacyZoneLookupCache.clear();
    this._entryIndexCache.clear();
    if (this._ownsPackLoader && this._packLoader && typeof this._packLoader.dispose === 'function') {
      this._packLoader.dispose();
    }
    this._packLoader = null;
    this._ownsPackLoader = false;
    this._loaderInitPromise = null;
  }
}

export function createRouteCPackAdapter(options = {}) {
  return new RouteCPackAdapter(options);
}
