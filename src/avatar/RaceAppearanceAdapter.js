/**
 * @file src/avatar/RaceAppearanceAdapter.js
 * Unified 17 Playable Races & 4 Hero Exemplars Appearance Mapping + Modularity
 * Gap Inventory Adapter (`WP-AC26`).
 *
 * Responsibilities:
 *   - Routes `c2_rc_race_steppe_nomad_human` directly to full modular v2
 *     (`SteppeNomadBody` + Plan A `steppe_deel_a` / Plan B `steppe_falconer_b` +
 *     full appearance customization).
 *   - Projects the remaining 16 playable races (`adapter_projected` and
 *     `needs_sculpt_split`) honestly onto `CharacterAssembler` / `HumanoidBodyCage`
 *     with authentic race body profiles, face presets, ear/horn/tusk attachments,
 *     per-instance palettes, and cultural wardrobe pools when modular composition
 *     is requested.
 *   - Honestly classifies the 4 entries in `pack_hero_avatar_exemplars` as
 *     1 sculpted head reference (`hero_head_standard`) + 3 stature body reference
 *     exemplars (`0.88 / 1.00 / 1.14`), NEVER mislabeling them as 4 full swappable
 *     heroes.
 *   - Emits a deterministic, machine-readable modularity gap inventory listing
 *     every legacy standalone race module whose welded attire or species-unique
 *     head/limb cannot be losslessly separated without a dedicated resculpt batch.
 *
 * Zero `three` imports. Zero top-level eager `build()` calls. 100% pure ESM.
 */

import raceAppearanceProfilesData from '../../data/characters/race_appearance_profiles.json' with { type: 'json' };
import heroAppearanceProfilesData from '../../data/characters/hero_appearance_profiles.json' with { type: 'json' };
import bodyProfilesData from '../../data/characters/body_profiles.json' with { type: 'json' };
import faceProfilesData from '../../data/characters/face_profiles.json' with { type: 'json' };
import rigProfilesData from '../../data/characters/rig_profiles.json' with { type: 'json' };
import paletteSetsData from '../../data/characters/palette_sets.json' with { type: 'json' };
import culturalWardrobesData from '../../data/characters/cultural_wardrobes.json' with { type: 'json' };
import steppeOutfitsData from '../../data/characters/steppe_outfits.json' with { type: 'json' };
import npcDemographicRulesData from '../../data/characters/npc_demographic_rules.v1.json' with { type: 'json' };

import {
  BODY_BUILD_IDS,
  HEIGHT_PERMILLE_MAX,
  HEIGHT_PERMILLE_MIN,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  RIG_VERSION,
  V7_BODY_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_STYLE_ID,
  VOXEL_SIZE_METERS,
  buildBodyCage,
  resolveBodyProfile,
  resolveV7BodyDimensions,
} from './HumanoidBodyCage.js';
import {
  BLINK_STATES,
  DEFAULT_FACE_STYLE,
  EXPRESSIONS_17_ORDER,
  EYE_PUPIL_STYLES,
  EYE_SHAPE_IDS,
  FACE_PRESET_IDS,
  FACE_STYLE_IDS,
  MOUTH_STYLE_IDS,
  NOSE_STYLE_IDS,
  resolveFaceStyle,
} from './HeadModule.js';
import {
  BEARD_IDS,
  EAR_HORN_ATTACHMENT_IDS,
  EYEBROW_IDS,
  FACE_ACCESSORY_IDS,
  HAIRSTYLE_IDS,
  OPTION3_BEARDS_8,
  OPTION3_EXPRESSION_IDS,
  OPTION3_EYEBROWS_12,
  OPTION3_EYE_STYLES_16,
  OPTION3_FACE_SHAPES_8,
  OPTION3_HAIRSTYLES_24,
  OPTION3_MOUTHS_10,
  OPTION3_NOSES_10,
  TATTOO_SCAR_IDS,
  getEarHornPreset,
} from './AppearanceComponents.js';
import {
  OPTION3_HAIR_COLORS_16,
  OPTION3_IRIS_COLORS_16,
  OPTION3_LIP_COLORS_12,
  PALETTE_CHANNEL_NAMES,
  createAppearancePalette,
  deriveHarmonizedFacialColors,
  getEyeIrisPalettePreset,
  getHairPalettePreset,
  getRegionalDyePalettePreset,
  getSkinPalettePreset,
  normalizeStrictHex,
} from './AppearancePalette.js';
import {
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_NOMAD_RACE_ID,
  buildCharacter,
  disposeCharacter,
} from './CharacterAssembler.js';

export const RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION = 2;
export const RACE_APPEARANCE_CATALOG_VERSION = raceAppearanceProfilesData.catalogVersion;
export const NPC_DEMOGRAPHIC_RULES_VERSION = npcDemographicRulesData.version;
export const DEMOGRAPHIC_SEX_IDS = Object.freeze([...(npcDemographicRulesData.sexOrder || ['male', 'female'])]);
export const AGE_COHORT_IDS = Object.freeze([
  ...(npcDemographicRulesData.ageCohortOrder || ['child', 'young_adult', 'adult', 'middle_aged', 'elder']),
]);
export const SETTLEMENT_ARCHETYPE_IDS = Object.freeze(
  Object.keys(npcDemographicRulesData.settlement_archetypes || {})
);
export const NPC_DEMOGRAPHIC_RULES = Object.freeze(npcDemographicRulesData);

const DEMOGRAPHIC_SEX_SET = new Set(DEMOGRAPHIC_SEX_IDS);
const AGE_COHORT_SET = new Set(AGE_COHORT_IDS);

export const V7_PURE_HUMAN_RACE_IDS = Object.freeze([
  ...(npcDemographicRulesData.v7_pure_human_presets?.canonical_human_race_ids || [
    'human',
    'c2_rc_race_morningstar_human',
    'c2_rc_race_steppe_nomad_human',
  ]),
]);
const V7_PURE_HUMAN_RACE_SET = new Set(V7_PURE_HUMAN_RACE_IDS.map((r) => String(r).toLowerCase()));
export const V7_PRESET_POOL_KEYS = Object.freeze([
  'hair_presets',
  'face_presets',
  'child_garments',
  'elder_garments',
  'common_traveler_wearables',
]);
const V7_PRESET_KIND_ALIASES = Object.freeze({
  hair: 'hair_presets',
  hair_preset: 'hair_presets',
  hair_presets: 'hair_presets',
  face: 'face_presets',
  face_preset: 'face_presets',
  face_presets: 'face_presets',
  child: 'child_garments',
  child_garment: 'child_garments',
  child_garments: 'child_garments',
  elder: 'elder_garments',
  elder_garment: 'elder_garments',
  elder_garments: 'elder_garments',
  common: 'common_traveler_wearables',
  traveler: 'common_traveler_wearables',
  common_traveler: 'common_traveler_wearables',
  common_traveler_wearables: 'common_traveler_wearables',
});
const V7_PRESET_VALID_SEX_SET = new Set(['male', 'female', 'unisex']);
const V7_PRESET_ELDER_GARMENT_COHORT_SET = new Set(['middle_aged', 'elder']);

const V7_PURE_HUMAN_PRESETS_SECTION = npcDemographicRulesData.v7_pure_human_presets || {};
const V7_PRESET_POOLS_MAP = new Map();
const V7_PRESET_INDEX_MAP = new Map();
for (const poolKey of V7_PRESET_POOL_KEYS) {
  const rawList = Array.isArray(V7_PURE_HUMAN_PRESETS_SECTION[poolKey])
    ? V7_PURE_HUMAN_PRESETS_SECTION[poolKey]
    : [];
  const frozenBucket = [];
  for (const rawItem of rawList) {
    if (!rawItem || typeof rawItem !== 'object' || !rawItem.id) continue;
    const cleanEntry = Object.freeze({
      ...rawItem,
      allowed_races: Object.freeze([...(rawItem.allowed_races || [])]),
      allowed_sexes: Object.freeze([...(rawItem.allowed_sexes || [])]),
      allowed_age_cohorts: Object.freeze([...(rawItem.allowed_age_cohorts || [])]),
    });
    frozenBucket.push(cleanEntry);
    V7_PRESET_INDEX_MAP.set(String(rawItem.id), { poolKey, entry: cleanEntry });
  }
  V7_PRESET_POOLS_MAP.set(poolKey, Object.freeze(frozenBucket));
}

export function isPureHumanRace(raceId) {
  if (typeof raceId !== 'string') return false;
  const low = raceId.trim().toLowerCase();
  return low.length > 0 && V7_PURE_HUMAN_RACE_SET.has(low);
}

function isPresetSexAllowed(allowedSexes, sex) {
  const cleanSex = typeof sex === 'string' ? sex.trim().toLowerCase() : '';
  if (!Array.isArray(allowedSexes) || allowedSexes.length === 0 || !cleanSex) return false;
  for (const sv of allowedSexes) {
    if (String(sv).trim().toLowerCase() === cleanSex) return true;
  }
  if (allowedSexes.length === 1 && String(allowedSexes[0]).trim().toLowerCase() === 'unisex') {
    return V7_PRESET_VALID_SEX_SET.has(cleanSex);
  }
  return false;
}

function isV7PresetEntryAllowed(entry, poolKey, raceId, sex, ageCohort) {
  if (!entry || !isPureHumanRace(raceId)) return false;
  const allowedRaces = Array.isArray(entry.allowed_races) ? entry.allowed_races : [];
  if (allowedRaces.length !== 1 || String(allowedRaces[0]).trim().toLowerCase() !== 'human') {
    return false;
  }
  const cleanSex = typeof sex === 'string' ? sex.trim().toLowerCase() : '';
  const cleanCohort = typeof ageCohort === 'string' ? ageCohort.trim().toLowerCase() : '';
  if (!cleanCohort || !isPresetSexAllowed(entry.allowed_sexes, cleanSex)) return false;
  const allowedCohorts = Array.isArray(entry.allowed_age_cohorts) ? entry.allowed_age_cohorts : [];
  if (!allowedCohorts.some((c) => String(c).trim().toLowerCase() === cleanCohort)) return false;
  if (String(entry.slot || '').trim().toLowerCase() === 'facial_hair' && (cleanCohort === 'child' || cleanSex === 'female')) {
    return false;
  }
  if (poolKey === 'child_garments' && cleanCohort !== 'child') return false;
  if (poolKey === 'elder_garments' && !V7_PRESET_ELDER_GARMENT_COHORT_SET.has(cleanCohort)) return false;
  return true;
}

export function getV7PureHumanPresetCounts() {
  const counts = {};
  let total = 0;
  for (const poolKey of V7_PRESET_POOL_KEYS) {
    const len = (V7_PRESET_POOLS_MAP.get(poolKey) || []).length;
    counts[poolKey] = len;
    total += len;
  }
  counts.total = total;
  return Object.freeze(counts);
}

export function getV7PureHumanPresetEntry(itemId) {
  if (typeof itemId !== 'string') return null;
  const hit = V7_PRESET_INDEX_MAP.get(itemId.trim());
  return hit ? hit.entry : null;
}

export function isV7PresetAllowed(itemId, raceId, sex, ageCohort) {
  if (!isPureHumanRace(raceId) || typeof itemId !== 'string') return false;
  const hit = V7_PRESET_INDEX_MAP.get(itemId.trim());
  if (!hit) return false;
  return isV7PresetEntryAllowed(hit.entry, hit.poolKey, raceId, sex, ageCohort);
}

export function getV7PureHumanPresetsFor(raceId, sex, ageCohort, kind = '') {
  if (!isPureHumanRace(raceId)) return Object.freeze([]);
  const cleanKind = typeof kind === 'string' ? kind.trim().toLowerCase() : '';
  let targetPools = V7_PRESET_POOL_KEYS;
  let slotFilter = '';
  if (cleanKind && cleanKind !== 'all') {
    if (Object.prototype.hasOwnProperty.call(V7_PRESET_KIND_ALIASES, cleanKind)) {
      targetPools = [V7_PRESET_KIND_ALIASES[cleanKind]];
    } else {
      slotFilter = cleanKind;
    }
  }
  const out = [];
  for (const poolKey of targetPools) {
    const bucket = V7_PRESET_POOLS_MAP.get(poolKey) || [];
    for (const entry of bucket) {
      if (slotFilter && String(entry.slot || '').trim().toLowerCase() !== slotFilter) continue;
      if (isV7PresetEntryAllowed(entry, poolKey, raceId, sex, ageCohort)) {
        out.push(entry);
      }
    }
  }
  return Object.freeze(out);
}

export function resolveSettlementArchetype(rawName) {
  const archetypes = npcDemographicRulesData.settlement_archetypes || {};
  const defaultArch = npcDemographicRulesData.defaultSettlementArchetype || 'capital';
  if (typeof rawName !== 'string' || !rawName.trim()) {
    return defaultArch;
  }
  const clean = rawName.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(archetypes, clean)) {
    return clean;
  }
  const aliases = npcDemographicRulesData.settlement_archetype_aliases || {};
  const mapped = aliases[clean];
  if (typeof mapped === 'string' && Object.prototype.hasOwnProperty.call(archetypes, mapped)) {
    return mapped;
  }
  return defaultArch;
}

export function getDemographicCohortRule(ageCohort) {
  const cohorts = npcDemographicRulesData.age_cohorts || {};
  const clean = typeof ageCohort === 'string' ? ageCohort.trim().toLowerCase() : '';
  return cohorts[clean] || cohorts.adult || null;
}

export function getDemographicSexRule(sex) {
  const sexRules = npcDemographicRulesData.sex_rules || {};
  const clean = typeof sex === 'string' ? sex.trim().toLowerCase() : '';
  return sexRules[clean] || sexRules.male || null;
}

export function validateNpcDemographicsSpec(spec) {
  const violations = [];
  if (!spec || typeof spec !== 'object') {
    return Object.freeze({ ok: false, violations: Object.freeze(['INVALID_SPEC']) });
  }
  const sex = String(spec.sex ?? spec.gender ?? '').trim().toLowerCase();
  const ageCohort = String(spec.ageCohort ?? '').trim().toLowerCase();
  if (!DEMOGRAPHIC_SEX_SET.has(sex)) {
    violations.push(`INVALID_SEX:${sex}`);
  }
  if (!AGE_COHORT_SET.has(ageCohort)) {
    violations.push(`INVALID_AGE_COHORT:${ageCohort}`);
  }
  const cohortRule = getDemographicCohortRule(ageCohort);
  const sexRule = getDemographicSexRule(sex);
  const parentGroup = String(spec.raceGroup ?? npcResolveParentGroup(spec.raceId).group).toLowerCase();
  const beardId = String(spec.beardId ?? 'none').trim();
  const hasBeard = Boolean(beardId && beardId !== 'none');

  if (cohortRule) {
    if (cohortRule.beard_allowed === false && hasBeard) {
      violations.push(`COHORT_FORBIDDEN_BEARD:${ageCohort}:${beardId}`);
    }
    const allowedBeards = Array.isArray(cohortRule.allowed_option3_beard_ids)
      ? cohortRule.allowed_option3_beard_ids
      : [];
    if (hasBeard && allowedBeards.length > 0 && !allowedBeards.includes(beardId)) {
      violations.push(`COHORT_UNLISTED_BEARD:${ageCohort}:${beardId}`);
    }
    const blockedHair = [
      ...(cohortRule.blocked_option3_hairstyle_ids || []),
      ...(cohortRule.blocked_hairstyle_ids || []),
    ];
    if (spec.hairstyleId && blockedHair.includes(spec.hairstyleId)) {
      violations.push(`COHORT_BLOCKED_HAIRSTYLE:${ageCohort}:${spec.hairstyleId}`);
    }
    if (ageCohort === 'child' && (npcDemographicRulesData.elder_hairstyle_ids || []).includes(spec.hairstyleId)) {
      violations.push(`CHILD_ELDER_HAIRSTYLE:${spec.hairstyleId}`);
    }
    const blockedHairCol = [
      ...(cohortRule.blocked_option3_hair_color_ids || []),
      ...(cohortRule.blocked_hair_palette_ids || []),
    ];
    if (spec.hairColorId && blockedHairCol.includes(spec.hairColorId)) {
      violations.push(`COHORT_BLOCKED_HAIR_COLOR:${ageCohort}:${spec.hairColorId}`);
    }
    const blockedFaces = cohortRule.blocked_option3_face_shape_ids || [];
    if (spec.faceShapeId && blockedFaces.includes(spec.faceShapeId)) {
      violations.push(`COHORT_BLOCKED_FACE_SHAPE:${ageCohort}:${spec.faceShapeId}`);
    }
    const blockedBrows = cohortRule.blocked_option3_eyebrow_ids || [];
    if (spec.eyebrowId && blockedBrows.includes(spec.eyebrowId)) {
      violations.push(`COHORT_BLOCKED_EYEBROW:${ageCohort}:${spec.eyebrowId}`);
    }
    const blockedNoses = cohortRule.blocked_option3_nose_style_ids || [];
    if (spec.noseStyleId && blockedNoses.includes(spec.noseStyleId)) {
      violations.push(`COHORT_BLOCKED_NOSE:${ageCohort}:${spec.noseStyleId}`);
    }
    const blockedMouths = cohortRule.blocked_option3_mouth_style_ids || [];
    if (spec.mouthStyleId && blockedMouths.includes(spec.mouthStyleId)) {
      violations.push(`COHORT_BLOCKED_MOUTH:${ageCohort}:${spec.mouthStyleId}`);
    }
    const range = Array.isArray(cohortRule.height_scale_range) ? cohortRule.height_scale_range : null;
    if (range && range.length === 2 && Number.isFinite(Number(spec.heightScale))) {
      const hs = Number(spec.heightScale);
      if (hs < Number(range[0]) - 1e-4 || hs > Number(range[1]) + 1e-4) {
        violations.push(`COHORT_HEIGHT_OUT_OF_RANGE:${ageCohort}:${hs}`);
      }
    }
    if (ageCohort === 'child' && Number.isFinite(Number(spec.heightScale)) && Number(spec.heightScale) >= 0.78) {
      violations.push(`CHILD_HEIGHT_TOO_TALL:${spec.heightScale}`);
    }
  }

  if (sexRule) {
    const allowedParentRaces = Array.isArray(sexRule.beard_allowed_parent_races)
      ? sexRule.beard_allowed_parent_races
      : [];
    const sexAllowsBeard =
      Boolean(sexRule.beard_allowed) ||
      allowedParentRaces.includes('*') ||
      allowedParentRaces.includes(parentGroup);
    if (!sexAllowsBeard && hasBeard) {
      violations.push(`SEX_FORBIDDEN_BEARD:${sex}:${parentGroup}:${beardId}`);
    }
    const blockedSexHair = [
      ...(sexRule.blocked_option3_hairstyle_ids || []),
      ...(sexRule.blocked_hairstyle_ids || []),
    ];
    if (spec.hairstyleId && blockedSexHair.includes(spec.hairstyleId)) {
      violations.push(`SEX_BLOCKED_HAIRSTYLE:${sex}:${spec.hairstyleId}`);
    }
  }

  return Object.freeze({
    ok: violations.length === 0,
    violations: Object.freeze(violations),
  });
}

export const V7_HUMANOID_PITCH_CONTRACT = Object.freeze({
  styleId: V7_STYLE_ID,
  bodyPitchMeters: V7_BODY_PITCH_M,
  handNeckPitchMeters: V7_HAND_PITCH_M,
  headPitchMeters: V7_HEAD_PITCH_M,
  headFaceTier: 'option3_12p5mm',
  headCanvasGrid: '34x38x34',
  headSkullGrid: '16x20',
  eyeSocketGrid: '4x2_default_orthogonal_16',
  defaultEyeStyleId: 'standard_almond_4x2',
  catchlightCorner: 'upper_left',
  hairShading: 'option_a_macro_ribbon_halo',
  blinkMode: 'creature_shutter_live_vs_option_a_closed',
  canonicalBoneCount: 27,
  racialAnchorBones: Object.freeze(['ear.L', 'ear.R', 'horn.L', 'horn.R', 'tail']),
});

export const MODULARITY_TIERS = Object.freeze([
  'full_modular_v2',
  'adapter_projected',
  'needs_sculpt_split',
]);

export const HERO_EXEMPLAR_ROLES = Object.freeze([
  'head_reference',
  'body_reference_petite',
  'body_reference_standard',
  'body_reference_tall',
]);

export const PLAYABLE_RACE_IDS = Object.freeze([...raceAppearanceProfilesData.raceOrder]);
export const HERO_EXEMPLAR_IDS = Object.freeze([...heroAppearanceProfilesData.exemplarOrder]);

const FORBIDDEN_OWN_KEYS = Object.freeze(['__proto__', 'constructor', 'prototype']);

const VALID_BUILD_SET = new Set([
  ...BODY_BUILD_IDS,
  'hero_body_petite_088',
  'hero_body_standard_100',
  'hero_body_stout_114',
]);
const VALID_EXPRESSION_SET = new Set([
  ...EXPRESSIONS_17_ORDER,
  ...Object.keys(faceProfilesData.expressionAliases || {}),
]);

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

function clonePlainData(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => clonePlainData(item));
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = clonePlainData(value[key]);
  }
  return out;
}

function inspectSafePlainObject(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, reason: 'not_plain_object' };
  }
  const proto = Object.getPrototypeOf(obj);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reason: 'non_plain_prototype' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, reason: 'symbol_property_forbidden' };
  }
  for (let i = 0; i < FORBIDDEN_OWN_KEYS.length; i += 1) {
    if (hasOwn(obj, FORBIDDEN_OWN_KEYS[i])) {
      return { ok: false, reason: 'forbidden_prototype_key' };
    }
  }
  const names = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < names.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(obj, names[i]);
    if (!desc || !desc.enumerable || 'get' in desc || 'set' in desc) {
      return { ok: false, reason: 'accessor_or_non_enumerable_property' };
    }
  }
  return { ok: true, reason: null };
}

function makeStructuredError(code, message, extra = {}) {
  const err = new Error(message);
  err.code = code;
  err.reason = extra.reason || String(code).toLowerCase();
  for (const [k, v] of Object.entries(extra)) {
    if (k !== 'reason') err[k] = v;
  }
  return err;
}

// ============================================================================
// Frozen Pure-Data Lookup Indices
// ============================================================================

const RACE_PROFILES_MAP = deepFreeze(
  Object.fromEntries(
    PLAYABLE_RACE_IDS.map((id) => [id, clonePlainData(raceAppearanceProfilesData.races[id])])
  )
);

const HERO_PROFILES_MAP = deepFreeze(
  Object.fromEntries(
    HERO_EXEMPLAR_IDS.map((id) => [id, clonePlainData(heroAppearanceProfilesData.exemplars[id])])
  )
);

const RIG_PROFILE_TO_RACE_ID = Object.freeze(
  Object.fromEntries(PLAYABLE_RACE_IDS.map((id) => [RACE_PROFILES_MAP[id].rigProfileId, id]))
);

const RACE_ALIAS_MAP = Object.freeze({
  morningstar: 'c2_rc_race_morningstar_human',
  morningstar_human: 'c2_rc_race_morningstar_human',
  steppe: 'c2_rc_race_steppe_nomad_human',
  steppe_nomad: 'c2_rc_race_steppe_nomad_human',
  steppe_nomad_human: 'c2_rc_race_steppe_nomad_human',
  wood_elf: 'c2_rc_race_wood_elf',
  high_elf: 'c2_rc_race_astral_high_elf',
  astral_high_elf: 'c2_rc_race_astral_high_elf',
  drow: 'c2_rc_race_underdark_drow',
  underdark_drow: 'c2_rc_race_underdark_drow',
  shield_dwarf: 'c2_rc_race_copperanvil_shield_dwarf',
  gold_dwarf: 'c2_rc_race_deepforge_gold_dwarf',
  halfling: 'c2_rc_race_rivervale_lightfoot_halfling',
  lightfoot_halfling: 'c2_rc_race_rivervale_lightfoot_halfling',
  gnome: 'c2_rc_race_clockwork_rock_gnome',
  rock_gnome: 'c2_rc_race_clockwork_rock_gnome',
  half_elf: 'c2_rc_race_diplomat_half_elf',
  half_orc: 'c2_rc_race_ironthorn_half_orc',
  aasimar: 'c2_rc_race_dawn_aasimar',
  tiefling: 'c2_rc_race_cinder_tiefling',
  dragonborn: 'c2_rc_race_ancient_dragonborn',
  goliath: 'c2_rc_race_frostspine_goliath',
  astral_bladekin: 'c2_rc_race_astral_bladekin',
  myconid: 'c2_rc_race_sporelight_myconid_kin',
  myconid_kin: 'c2_rc_race_sporelight_myconid_kin',
});

const OUTFIT_DEF_BY_ID = new Map(
  (culturalWardrobesData.outfitDefinitions || []).map((o) => [o.id, o])
);

const CULTURAL_POOLS = culturalWardrobesData.culturalPools || [];
const ACCESSORY_POOLS = culturalWardrobesData.accessoryPools || {};

/**
 * Authoritative registry of the 5 species-unique modular part suites wired into
 * both their standalone builders (`src/content/packs/races_classes/modular_parts/*`)
 * AND `CharacterAssembler.js` projected modular assembly.
 */
export const SPECIES_SCULPT_SPLIT_MODULES = deepFreeze({
  c2_rc_race_dawn_aasimar: {
    raceId: 'c2_rc_race_dawn_aasimar',
    modulePath: 'src/content/packs/races_classes/modular_parts/aasimar_parts.js',
    sculptorExport: 'sculptAasimarCelestialHalo',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_dawn_aasimar.js',
    splitPartIds: ['species_module_aasimar_celestial_halo'],
    optionalPartIds: ['species_module_aasimar_shoulder_clasps'],
    boneBindings: {
      species_module_aasimar_celestial_halo: 'head',
      species_module_aasimar_shoulder_clasps: ['shoulder.L', 'shoulder.R'],
    },
    protectedRegions: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
    protectedTraits: ['aasimar_halo'],
    floatingAccentIds: ['aasimar_celestial_halo'],
    dualSlotCoexistence: null,
    surfaceMaterialOverlays: [],
    standaloneSplitWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_cinder_tiefling: {
    raceId: 'c2_rc_race_cinder_tiefling',
    modulePath: 'src/content/packs/races_classes/modular_parts/tiefling_parts.js',
    sculptorExport: 'sculptTieflingTailAndAccents',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_cinder_tiefling.js',
    splitPartIds: ['species_module_tiefling_tail_pelvis', 'dual_ear_horn_slot_coexistence'],
    optionalPartIds: ['species_module_tiefling_horn_accents'],
    boneBindings: {
      species_module_tiefling_tail_pelvis: 'tail.root',
      species_module_tiefling_horn_accents: 'head',
      dual_ear_horn_slot_coexistence: 'head',
    },
    protectedRegions: ['HEAD', 'NECK', 'HAND_L', 'HAND_R', 'PELVIS'],
    protectedTraits: ['tiefling_swept_horns', 'elf_long_ears', 'tiefling_tail'],
    floatingAccentIds: [],
    dualSlotCoexistence: {
      hornsAnchor: ['head.horn.L', 'head.horn.R'],
      earsAnchor: ['head.ear.L', 'head.ear.R'],
      compatiblePresets: ['tiefling_swept_horns_01', 'elf_pointed_01'],
      slotCollision: false,
    },
    surfaceMaterialOverlays: [],
    standaloneSplitWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_ancient_dragonborn: {
    raceId: 'c2_rc_race_ancient_dragonborn',
    modulePath: 'src/content/packs/races_classes/modular_parts/dragonborn_parts.js',
    sculptorExport: 'sculptDragonbornParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_ancient_dragonborn.js',
    splitPartIds: [
      'species_head_module_draconic_snout',
      'species_module_draconic_tail',
      'species_surface_scaled_hide',
    ],
    optionalPartIds: ['species_surface_dorsal_scales'],
    boneBindings: {
      species_head_module_draconic_snout: 'head',
      species_module_draconic_tail: 'tail.root',
      species_surface_dorsal_scales: 'spine',
      species_surface_scaled_hide: ['head', 'neck', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R', 'tail.root'],
    },
    protectedRegions: ['HEAD', 'NECK', 'HAND_L', 'HAND_R', 'PELVIS'],
    protectedTraits: ['draconic_snout', 'dragon_crest_horns', 'scaled_hide'],
    floatingAccentIds: [],
    dualSlotCoexistence: null,
    surfaceMaterialOverlays: ['species_surface_scaled_hide'],
    standaloneSplitWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_astral_bladekin: {
    raceId: 'c2_rc_race_astral_bladekin',
    modulePath: 'src/content/packs/races_classes/modular_parts/astral_bladekin_parts.js',
    sculptorExport: 'sculptAstralBladekinParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_astral_bladekin.js',
    splitPartIds: ['species_module_astral_psionic_brow_crest'],
    optionalPartIds: ['mark_overlay_astral_forearm_runes'],
    boneBindings: {
      species_module_astral_psionic_brow_crest: 'head',
      mark_overlay_astral_forearm_runes: ['forearm.L', 'forearm.R'],
    },
    protectedRegions: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
    protectedTraits: ['elf_long_ears', 'astral_psionic_brow'],
    floatingAccentIds: [],
    dualSlotCoexistence: null,
    surfaceMaterialOverlays: ['mark_overlay_astral_forearm_runes'],
    standaloneSplitWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_sporelight_myconid_kin: {
    raceId: 'c2_rc_race_sporelight_myconid_kin',
    modulePath: 'src/content/packs/races_classes/modular_parts/myconid_kin_parts.js',
    sculptorExport: 'sculptMyconidGillCapParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_sporelight_myconid_kin.js',
    splitPartIds: [
      'species_head_module_myconid_gill_cap',
      'species_module_fungal_ear_frills',
      'species_surface_bioluminescent_spores',
    ],
    optionalPartIds: [],
    boneBindings: {
      species_head_module_myconid_gill_cap: 'head',
      species_module_fungal_ear_frills: 'head',
      species_surface_bioluminescent_spores: 'clavicle',
    },
    protectedRegions: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'],
    protectedTraits: ['fungal_cap_crown', 'bioluminescent_spores'],
    floatingAccentIds: [],
    dualSlotCoexistence: null,
    surfaceMaterialOverlays: [],
    standaloneSplitWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
});

/**
 * Returns the frozen species sculpt split specification for one of the 5
 * species-unique playable races, or `null` if the race does not require one.
 */
export function getSpeciesSculptSplitSpec(raceIdOrAlias) {
  const canonical = resolveRaceId(raceIdOrAlias);
  return canonical && hasOwn(SPECIES_SCULPT_SPLIT_MODULES, canonical)
    ? SPECIES_SCULPT_SPLIT_MODULES[canonical]
    : null;
}

/**
 * Inspects standalone split-module wiring and honest projection parity status
 * across all 5 species-unique races.
 */
export function inspectSpeciesSculptSplitParity() {
  const raceIds = Object.keys(SPECIES_SCULPT_SPLIT_MODULES);
  const races = raceIds.map((id) => clonePlainData(SPECIES_SCULPT_SPLIT_MODULES[id]));
  const standaloneWiredCount = races.filter((r) => r.standaloneSplitWired === true).length;
  const assemblerProjectionWiredCount = races.filter((r) => r.assemblerProjectionWired === true).length;
  const totalSplitPartIds = races.reduce((acc, r) => acc + r.splitPartIds.length, 0);
  return deepFreeze({
    schemaVersion: RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION,
    totalSpeciesSplitRaces: races.length,
    standaloneWiredCount,
    assemblerProjectionWiredCount,
    totalSplitPartIds,
    races,
  });
}

/**
 * Authoritative registry of the 7 Wave 3B modular race anatomy and ornament
 * overlay suites wired non-destructively into both `_modular_race_runtime.js`
 * and `CharacterAssembler.js` for both `sculpted_c3` and `planar_noir` styles.
 * Kept separate from `SPECIES_SCULPT_SPLIT_MODULES` (which strictly tracks the
 * 5 `needs_sculpt_split` species).
 */
export const MODULAR_RACE_OVERLAY_MODULES = deepFreeze({
  c2_rc_race_ironthorn_half_orc: {
    raceId: 'c2_rc_race_ironthorn_half_orc',
    modulePath: 'src/content/packs/races_classes/modular_parts/half_orc_parts.js',
    sculptorExport: 'sculptHalfOrcParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_ironthorn_half_orc.js',
    overlayPartIds: ['species_module_half_orc_tusks', 'species_module_half_orc_brow_scars'],
    defaultOpts: {},
    supportedFaceStyles: ['sculpted_c3', 'planar_noir'],
    respectsHideWithHat: false,
    standaloneRuntimeHookWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_underdark_drow: {
    raceId: 'c2_rc_race_underdark_drow',
    modulePath: 'src/content/packs/races_classes/modular_parts/underdark_drow_parts.js',
    sculptorExport: 'sculptUnderdarkDrowParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_underdark_drow.js',
    overlayPartIds: ['species_module_drow_swept_ears', 'species_module_drow_house_ear_cuffs'],
    defaultOpts: {},
    supportedFaceStyles: ['sculpted_c3', 'planar_noir'],
    respectsHideWithHat: false,
    standaloneRuntimeHookWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_astral_high_elf: {
    raceId: 'c2_rc_race_astral_high_elf',
    modulePath: 'src/content/packs/races_classes/modular_parts/elven_ears_parts.js',
    sculptorExport: 'sculptHighElfStarEars',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_astral_high_elf.js',
    overlayPartIds: ['species_module_high_elf_star_ears'],
    defaultOpts: {},
    supportedFaceStyles: ['sculpted_c3', 'planar_noir'],
    respectsHideWithHat: false,
    standaloneRuntimeHookWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_wood_elf: {
    raceId: 'c2_rc_race_wood_elf',
    modulePath: 'src/content/packs/races_classes/modular_parts/elven_ears_parts.js',
    sculptorExport: 'sculptWoodElfLeafEars',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_wood_elf.js',
    overlayPartIds: ['species_module_wood_elf_leaf_ears'],
    defaultOpts: {},
    supportedFaceStyles: ['sculpted_c3', 'planar_noir'],
    respectsHideWithHat: false,
    standaloneRuntimeHookWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_clockwork_rock_gnome: {
    raceId: 'c2_rc_race_clockwork_rock_gnome',
    modulePath: 'src/content/packs/races_classes/modular_parts/gnome_clockwork_parts.js',
    sculptorExport: 'sculptGnomeClockworkParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_clockwork_rock_gnome.js',
    overlayPartIds: ['species_module_gnome_rounded_point_ears', 'species_module_gnome_forehead_goggles'],
    defaultOpts: {},
    supportedFaceStyles: ['sculpted_c3', 'planar_noir'],
    respectsHideWithHat: true,
    standaloneRuntimeHookWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_copperanvil_shield_dwarf: {
    raceId: 'c2_rc_race_copperanvil_shield_dwarf',
    modulePath: 'src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js',
    sculptorExport: 'sculptDwarvenBraidParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_copperanvil_shield_dwarf.js',
    overlayPartIds: ['species_module_dwarven_beard_clasps', 'species_module_dwarven_rune_brow_beads'],
    defaultOpts: { metalVariant: 'copperanvil_bronze' },
    supportedFaceStyles: ['sculpted_c3', 'planar_noir'],
    respectsHideWithHat: false,
    standaloneRuntimeHookWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
  c2_rc_race_deepforge_gold_dwarf: {
    raceId: 'c2_rc_race_deepforge_gold_dwarf',
    modulePath: 'src/content/packs/races_classes/modular_parts/dwarven_braid_parts.js',
    sculptorExport: 'sculptDwarvenBraidParts',
    standaloneModulePath: 'src/content/packs/races_classes/standalone/race_deepforge_gold_dwarf.js',
    overlayPartIds: ['species_module_dwarven_beard_clasps', 'species_module_dwarven_rune_brow_beads'],
    defaultOpts: { metalVariant: 'deepforge_gold' },
    supportedFaceStyles: ['sculpted_c3', 'planar_noir'],
    respectsHideWithHat: false,
    standaloneRuntimeHookWired: true,
    assemblerProjectionWired: true,
    parityStatus: 'standalone_and_assembler_wired',
  },
});

/**
 * Returns the frozen modular race overlay specification for one of the 7
 * Wave 3B overlay-enabled playable races, or `null` if none is registered.
 */
export function getModularRaceOverlaySpec(raceIdOrAlias) {
  const canonical = resolveRaceId(raceIdOrAlias);
  return canonical && hasOwn(MODULAR_RACE_OVERLAY_MODULES, canonical)
    ? MODULAR_RACE_OVERLAY_MODULES[canonical]
    : null;
}

/**
 * Inspects standalone runtime and CharacterAssembler wiring status across all
 * 7 Wave 3B modular race anatomy and ornament overlay races.
 */
export function inspectModularRaceOverlayParity() {
  const raceIds = Object.keys(MODULAR_RACE_OVERLAY_MODULES);
  const races = raceIds.map((id) => clonePlainData(MODULAR_RACE_OVERLAY_MODULES[id]));
  const standaloneRuntimeWiredCount = races.filter((r) => r.standaloneRuntimeHookWired === true).length;
  const assemblerProjectionWiredCount = races.filter((r) => r.assemblerProjectionWired === true).length;
  const totalOverlayPartIds = races.reduce((acc, r) => acc + r.overlayPartIds.length, 0);
  return deepFreeze({
    schemaVersion: RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION,
    totalOverlayRaces: races.length,
    standaloneRuntimeWiredCount,
    assemblerProjectionWiredCount,
    totalOverlayPartIds,
    races,
  });
}

// ============================================================================
// Pure Profile Getters & Resolvers
// ============================================================================

/**
 * Resolves a canonical playable race ID (`c2_rc_race_*`) from an exact ID,
 * `rigProfileId`, or known race alias. Returns `null` when unknown.
 */
export function resolveRaceId(raceIdOrAlias) {
  if (typeof raceIdOrAlias !== 'string') return null;
  const clean = raceIdOrAlias.trim();
  if (!clean) return null;
  if (hasOwn(RACE_PROFILES_MAP, clean)) return clean;
  if (hasOwn(RIG_PROFILE_TO_RACE_ID, clean)) return RIG_PROFILE_TO_RACE_ID[clean];
  const lower = clean.toLowerCase();
  if (hasOwn(RIG_PROFILE_TO_RACE_ID, lower)) return RIG_PROFILE_TO_RACE_ID[lower];
  if (hasOwn(RACE_ALIAS_MAP, lower)) return RACE_ALIAS_MAP[lower];
  return null;
}

/**
 * Returns the deeply frozen authoritative appearance profile for one playable race,
 * or `null` if `raceIdOrAlias` does not resolve.
 */
export function getRaceAppearanceProfile(raceIdOrAlias) {
  const canonical = resolveRaceId(raceIdOrAlias);
  return canonical ? RACE_PROFILES_MAP[canonical] : null;
}

/**
 * Returns the deeply frozen appearance & role classification profile for one hero
 * avatar exemplar (`hero_head_standard`, `hero_body_petite_088`,
 * `hero_body_standard_100`, or `hero_body_stout_114`), or `null` if unknown.
 */
export function getHeroAppearanceProfile(exemplarId) {
  if (typeof exemplarId !== 'string') return null;
  const clean = exemplarId.trim();
  return hasOwn(HERO_PROFILES_MAP, clean) ? HERO_PROFILES_MAP[clean] : null;
}

/**
 * Resolves the cultural wardrobe pool, matching outfit definitions, and headwear /
 * face accessory pools from `data/characters/cultural_wardrobes.json` for a race.
 */
export function resolveRaceCulturalWardrobe(raceIdOrAlias, roleOverride = null) {
  const profile = getRaceAppearanceProfile(raceIdOrAlias);
  if (!profile) return null;

  const cw = profile.culturalWardrobe;
  const targetRole = typeof roleOverride === 'string' && roleOverride.trim()
    ? roleOverride.trim()
    : cw.defaultRole;

  const matchingPool =
    CULTURAL_POOLS.find(
      (p) => p.cultureId === cw.defaultCultureId && p.factionId === cw.factionId && p.role === targetRole
    ) ||
    CULTURAL_POOLS.find((p) => p.cultureId === cw.defaultCultureId && p.role === targetRole) ||
    CULTURAL_POOLS.find((p) => p.factionId === cw.factionId && p.role === targetRole) ||
    CULTURAL_POOLS.find((p) => p.cultureId === cw.defaultCultureId && p.factionId === cw.factionId) ||
    null;

  const outfitDefinitions = cw.culturalOutfitPoolIds
    .map((oid) => OUTFIT_DEF_BY_ID.get(oid))
    .filter(Boolean)
    .map((def) => clonePlainData(def));

  const modularPresets = cw.availableModularOutfitIds
    .map((oid) => steppeOutfitsData.outfitPresets?.[oid] || null)
    .filter(Boolean)
    .map((preset) => clonePlainData(preset));

  return deepFreeze({
    raceId: profile.raceId,
    cultureId: matchingPool?.cultureId ?? cw.defaultCultureId,
    factionId: matchingPool?.factionId ?? cw.factionId,
    role: matchingPool?.role ?? targetRole,
    poolRoles: [...cw.poolRoles],
    defaultOutfitId: cw.defaultOutfitId,
    availableModularOutfitIds: [...cw.availableModularOutfitIds],
    culturalOutfitPoolIds: [...cw.culturalOutfitPoolIds],
    outfitDefinitions,
    modularPresets,
    paletteSets: matchingPool?.paletteSets
      ? [...matchingPool.paletteSets]
      : [...profile.palettePolicy.allowedRegionalDyePaletteIds],
    headwearPoolId: matchingPool?.headwearPool ?? cw.headwearPoolId,
    headwearPool: clonePlainData(ACCESSORY_POOLS[matchingPool?.headwearPool ?? cw.headwearPoolId] || []),
    faceAccessoryPoolId: matchingPool?.faceAccessoryPool ?? cw.faceAccessoryPoolId,
    faceAccessoryPool: clonePlainData(ACCESSORY_POOLS[matchingPool?.faceAccessoryPool ?? cw.faceAccessoryPoolId] || []),
  });
}

// ============================================================================
// Modularity Inspection & Deterministic Gap Inventory
// ============================================================================

function buildGapEntryForRace(profile) {
  const mod = profile.modularity;
  const splitSpec = getSpeciesSculptSplitSpec(profile.raceId);
  const requiresSpeciesSculptModules = mod.missingSplitParts.filter(
    (part) => part.startsWith('species_') || part.startsWith('dual_ear_horn_')
  );
  return deepFreeze({
    raceId: profile.raceId,
    name: profile.name,
    nameEn: profile.nameEn,
    parentRaceId: profile.parentRaceId,
    rigProfileId: profile.rigProfileId,
    sizeTier: profile.sizeTier,
    standaloneModulePath: profile.standaloneModulePath,
    modularityTier: mod.modularityTier,
    modularBaseline: mod.modularBaseline,
    resculptPriority: mod.resculptPriority,
    recommendedFutureBatch: mod.recommendedFutureBatch,
    losslessSplitPossible: mod.losslessSplitPossible,
    requiresResculptBatch: mod.requiresResculptBatch,
    usesReusableAnatomyCore: mod.usesReusableAnatomyCore,
    hasExtensionAnchors: mod.hasExtensionAnchors,
    expressionCount: mod.expressionCount,
    weldedGearReason: mod.weldedGearReason,
    missingSplitParts: [...mod.missingSplitParts],
    requiresSpeciesSculptModules,
    standaloneSplitWired: Boolean(splitSpec?.standaloneSplitWired),
    standaloneSplitModulePath: splitSpec?.modulePath ?? null,
    assemblerProjectionWired: Boolean(splitSpec?.assemblerProjectionWired),
    speciesSplitParityStatus: splitSpec?.parityStatus ?? 'not_required',
    anatomicalTraits: [...profile.anatomicalTraits],
    requiredAccommodations: [...profile.requiredAccommodations],
    currentStandaloneVoxelSizeMeters: VOXEL_SIZE_METERS,
    targetRigVersion: RIG_VERSION,
  });
}

/**
 * Inspects modularity status across ALL 17 playable races in canonical order.
 */
export function inspectAllRaceModularity() {
  const races = [];
  const fullModularRaceIds = [];
  const adapterProjectedRaceIds = [];
  const needsSculptSplitRaceIds = [];

  for (const raceId of PLAYABLE_RACE_IDS) {
    const profile = RACE_PROFILES_MAP[raceId];
    const mod = profile.modularity;
    if (mod.modularityTier === 'full_modular_v2') {
      fullModularRaceIds.push(raceId);
    } else if (mod.modularityTier === 'adapter_projected') {
      adapterProjectedRaceIds.push(raceId);
    } else if (mod.modularityTier === 'needs_sculpt_split') {
      needsSculptSplitRaceIds.push(raceId);
    }

    races.push({
      raceId: profile.raceId,
      name: profile.name,
      nameEn: profile.nameEn,
      parentRaceId: profile.parentRaceId,
      defaultPolityId: profile.defaultPolityId,
      rigProfileId: profile.rigProfileId,
      sizeTier: profile.sizeTier,
      standaloneModulePath: profile.standaloneModulePath,
      modularityTier: mod.modularityTier,
      modularBaseline: mod.modularBaseline,
      usesReusableAnatomyCore: mod.usesReusableAnatomyCore,
      hasExtensionAnchors: mod.hasExtensionAnchors,
      expressionCount: mod.expressionCount,
      supportsLiveOutfitSwitching: mod.supportsLiveOutfitSwitching,
      supportsPerInstancePalette: mod.supportsPerInstancePalette,
      supportsSpeciesUniqueHead: mod.supportsSpeciesUniqueHead,
      requiresResculptBatch: mod.requiresResculptBatch,
      losslessSplitPossible: mod.losslessSplitPossible,
      defaultFacePresetId: profile.defaultFacePresetId,
      defaultEarHornAttachmentId: profile.defaultEarHornAttachmentId,
      defaultEyePupilStyle: profile.defaultEyePupilStyle,
      anatomicalTraits: [...profile.anatomicalTraits],
      requiredAccommodations: [...profile.requiredAccommodations],
      weldedGearReason: mod.weldedGearReason,
      missingSplitParts: [...mod.missingSplitParts],
      resculptPriority: mod.resculptPriority,
      recommendedFutureBatch: mod.recommendedFutureBatch,
    });
  }

  return deepFreeze({
    schemaVersion: RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION,
    catalogVersion: RACE_APPEARANCE_CATALOG_VERSION,
    rigVersion: RIG_VERSION,
    totalRaces: races.length,
    countsByTier: {
      full_modular_v2: fullModularRaceIds.length,
      adapter_projected: adapterProjectedRaceIds.length,
      needs_sculpt_split: needsSculptSplitRaceIds.length,
    },
    fullModularRaceIds,
    adapterProjectedRaceIds,
    needsSculptSplitRaceIds,
    requiresResculptCount: adapterProjectedRaceIds.length + needsSculptSplitRaceIds.length,
    races,
  });
}

/**
 * Honestly inspects all 4 entries in `pack_hero_avatar_exemplars`, confirming
 * exact 1 head reference + 3 stature body references (`0.88 / 1.00 / 1.14`) and
 * 0 fake full-hero claims.
 */
export function inspectHeroExemplars() {
  const exemplars = HERO_EXEMPLAR_IDS.map((id) => clonePlainData(HERO_PROFILES_MAP[id]));
  const headReferenceIds = exemplars
    .filter((e) => e.exemplarRole === 'head_reference')
    .map((e) => e.exemplarId);
  const bodyReferenceIds = exemplars
    .filter((e) => e.isBodyReferenceExemplar === true)
    .map((e) => e.exemplarId);
  const fullSwappableHeroIds = exemplars
    .filter((e) => e.isFullSwappableHero === true)
    .map((e) => e.exemplarId);
  const statureScaleTiers = exemplars
    .map((e) => e.statureScaleTier)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));

  return deepFreeze({
    schemaVersion: RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION,
    catalogVersion: heroAppearanceProfilesData.catalogVersion,
    packId: heroAppearanceProfilesData.packId,
    packIndexPath: heroAppearanceProfilesData.packIndexPath,
    targetRigVersion: RIG_VERSION,
    totalExemplars: exemplars.length,
    headReferenceCount: headReferenceIds.length,
    bodyReferenceCount: bodyReferenceIds.length,
    fullSwappableHeroCount: fullSwappableHeroIds.length,
    headReferenceIds,
    bodyReferenceIds,
    fullSwappableHeroIds,
    statureScaleTiers,
    honestClassificationNote: heroAppearanceProfilesData.classificationSummary.honestClassificationNote,
    exemplars,
  });
}

/**
 * Projects a hero body reference exemplar (`hero_body_petite_088`,
 * `hero_body_standard_100`, `hero_body_stout_114`) onto a `CharacterAssembler`-ready
 * recipe. Explicitly refuses to treat `hero_head_standard` as a full playable body!
 */
export function projectHeroExemplarToRecipe(exemplarId, overrides = {}) {
  const profile = getHeroAppearanceProfile(exemplarId);
  if (!profile) {
    return deepFreeze({
      ok: false,
      code: 'UNKNOWN_HERO_EXEMPLAR',
      reason: `Unknown hero exemplar '${String(exemplarId)}'`,
      exemplarId: String(exemplarId || ''),
    });
  }
  const safeCheck = overrides === undefined || overrides === null
    ? { ok: true }
    : inspectSafePlainObject(overrides);
  if (!safeCheck.ok) {
    return deepFreeze({
      ok: false,
      code: 'INVALID_OVERRIDES',
      reason: safeCheck.reason,
      exemplarId: profile.exemplarId,
    });
  }

  if (profile.isHeadOnlyExemplar || !profile.characterAssemblerCompatibility.projectsToCharacterAssembler) {
    return deepFreeze({
      ok: false,
      code: 'HEAD_ONLY_EXEMPLAR',
      reason: `Hero exemplar '${profile.exemplarId}' is a head_reference calibration bust and cannot be projected as a full playable body`,
      exemplarId: profile.exemplarId,
      exemplarRole: profile.exemplarRole,
      isFullSwappableHero: false,
      mapsToModule: profile.characterAssemblerCompatibility.mapsToModule,
      gaps: [...profile.characterAssemblerCompatibility.gaps],
    });
  }

  const proj = profile.characterAssemblerCompatibility.projectedBuildParams;
  const raceId = overrides?.raceId ? resolveRaceId(overrides.raceId) : STEPPE_NOMAD_RACE_ID;
  if (!raceId) {
    return deepFreeze({
      ok: false,
      code: 'UNKNOWN_RACE_ID',
      reason: `Unknown raceId '${String(overrides?.raceId)}'`,
      exemplarId: profile.exemplarId,
    });
  }

  const bodyProfile = resolveBodyProfile({
    raceId,
    profileId: proj.profileId,
    buildId: proj.buildId,
    archetype: proj.archetype,
    heightScale: proj.heightScale,
    heightPermille: proj.heightPermille,
  });
  const bodyCage = buildBodyCage(bodyProfile);

  return deepFreeze({
    ok: true,
    exemplarId: profile.exemplarId,
    exemplarRole: profile.exemplarRole,
    isFullSwappableHero: false,
    statureScaleTier: profile.statureScaleTier,
    raceId,
    projectedRecipe: {
      ...(overrides || {}),
      raceId,
      profileId: proj.profileId,
      buildId: proj.buildId,
      archetype: proj.archetype,
      heightScale: proj.heightScale,
      heightPermille: proj.heightPermille,
      facePresetId: overrides?.facePresetId || profile.mappedFacePresetId,
    },
    bodyProfile,
    bodyCage,
    compatibleAssemblerSockets: [...profile.compatibleAssemblerSockets],
    compatibleExtensionAnchors: [...profile.compatibleExtensionAnchors],
    gaps: [...profile.characterAssemblerCompatibility.gaps],
  });
}

/**
 * Emits a deterministic, machine-readable modularity gap inventory listing every
 * legacy standalone race file whose welded attire or species-unique head/limb
 * cannot be losslessly separated without a dedicated future resculpt batch, plus
 * hero exemplar v2 compatibility gaps.
 */
export function emitModularityGapInventory(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const tierFilter = typeof opts.tier === 'string' && opts.tier.trim() ? opts.tier.trim() : null;
  const priorityFilter = typeof opts.priority === 'string' && opts.priority.trim() ? opts.priority.trim() : null;

  const allLegacyGaps = [];
  const completedFullModularIds = [];

  for (const raceId of PLAYABLE_RACE_IDS) {
    const profile = RACE_PROFILES_MAP[raceId];
    if (profile.modularity.modularityTier === 'full_modular_v2') {
      completedFullModularIds.push(raceId);
      continue;
    }
    allLegacyGaps.push(buildGapEntryForRace(profile));
  }

  const filteredGaps = allLegacyGaps.filter((entry) => {
    if (tierFilter && entry.modularityTier !== tierFilter) return false;
    if (priorityFilter && entry.resculptPriority !== priorityFilter) return false;
    return true;
  });

  const byPriority = {
    P1_species_unique_head_or_limb: 0,
    P2_stature_variant_humanoid: 0,
    P3_standard_humanoid_split: 0,
  };
  let totalMissingSplitParts = 0;
  let adapterProjectedLegacyCount = 0;
  let needsSpeciesSculptSplitCount = 0;

  for (const gap of allLegacyGaps) {
    if (hasOwn(byPriority, gap.resculptPriority)) {
      byPriority[gap.resculptPriority] += 1;
    }
    if (gap.modularityTier === 'adapter_projected') adapterProjectedLegacyCount += 1;
    if (gap.modularityTier === 'needs_sculpt_split') needsSpeciesSculptSplitCount += 1;
    totalMissingSplitParts += gap.missingSplitParts.length;
  }

  const heroExemplarGaps = HERO_EXEMPLAR_IDS.map((id) => {
    const h = HERO_PROFILES_MAP[id];
    return {
      exemplarId: h.exemplarId,
      modulePath: h.modulePath,
      exemplarRole: h.exemplarRole,
      isFullSwappableHero: h.isFullSwappableHero,
      statureScaleTier: h.statureScaleTier,
      currentVoxelSizeMeters: h.voxelSizeMeters,
      targetVoxelSizeMeters: VOXEL_SIZE_METERS,
      rigBoneConvention: h.rigBoneConvention,
      compatibilityMode: h.characterAssemblerCompatibility.mode,
      gaps: [...h.characterAssemblerCompatibility.gaps],
    };
  });

  return deepFreeze({
    schemaVersion: RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION,
    catalogVersion: RACE_APPEARANCE_CATALOG_VERSION,
    generatedFrom: 'data/characters/race_appearance_profiles.json',
    totalPlayableRaces: PLAYABLE_RACE_IDS.length,
    completedFullModularCount: completedFullModularIds.length,
    completedFullModularIds,
    legacyWeldedRaceCount: allLegacyGaps.length,
    filteredGapCount: filteredGaps.length,
    breakdown: {
      adapterProjectedLegacyCount,
      needsSpeciesSculptSplitCount,
      byPriority,
      totalMissingSplitParts,
    },
    legacyRaceGaps: filteredGaps,
    heroExemplarGaps,
  });
}

// ============================================================================
// Unified Appearance Adaptation Entrypoint (`adaptRaceAppearance`)
// ============================================================================

function failAdapt(code, reason, options, extra = {}) {
  const payload = deepFreeze({
    ok: false,
    code,
    reason,
    ...extra,
  });
  if (options?.throwOnError === true) {
    throw makeStructuredError(code, reason, extra);
  }
  return payload;
}

/**
 * Unified appearance adapter across all 17 playable races:
 *   - Routes `c2_rc_race_steppe_nomad_human` directly to full modular v2
 *     (`SteppeNomadBody` + Plan A/B + full customization).
 *   - Projects the remaining 16 races (`adapter_projected` & `needs_sculpt_split`)
 *     honestly onto `CharacterAssembler` / `HumanoidBodyCage` with race-authentic
 *     body proportions, face presets, ear/horn/tusk attachments, per-instance
 *     palettes, and cultural wardrobe pools, while exposing exact modularity
 *     status, warnings, and gap inventory records.
 *   - When `options.compose === true` (or `options.composeModular === true` /
 *     `options.buildHandle === true`), invokes `CharacterAssembler.buildCharacter`
 *     to materialize an isolated live character handle (`characterHandle`).
 */
export function adaptRaceAppearance(raceId, recipe = {}, loadout = null, options = {}) {
  const safeOpts = options === undefined || options === null ? { ok: true } : inspectSafePlainObject(options);
  if (!safeOpts.ok) {
    return failAdapt('INVALID_ADAPTER_OPTIONS', safeOpts.reason, {});
  }
  const opts = options || {};

  const safeRecipe = recipe === undefined || recipe === null ? { ok: true } : inspectSafePlainObject(recipe);
  if (!safeRecipe.ok) {
    return failAdapt('INVALID_RECIPE', safeRecipe.reason, opts);
  }
  const input = recipe || {};

  const canonicalRaceId = resolveRaceId(raceId);
  if (!canonicalRaceId) {
    return failAdapt('UNKNOWN_RACE_ID', `Unknown playable raceId '${String(raceId)}'`, opts, {
      requestedRaceId: String(raceId || ''),
    });
  }

  const profile = RACE_PROFILES_MAP[canonicalRaceId];
  const modularity = profile.modularity;
  const isFullModular = modularity.modularityTier === 'full_modular_v2';
  const isNeedsSculptSplit = modularity.modularityTier === 'needs_sculpt_split';
  const speciesSplitSpec = getSpeciesSculptSplitSpec(canonicalRaceId);
  const modularOverlaySpec = getModularRaceOverlaySpec(canonicalRaceId);
  const gapEntry = isFullModular ? null : buildGapEntryForRace(profile);

  // Strict species fidelity guard applies only if a species-unique race lacks wired modular parts
  if (opts.strictSpeciesFidelity === true && isNeedsSculptSplit && !speciesSplitSpec?.assemblerProjectionWired) {
    return failAdapt(
      'SPECIES_SCULPT_SPLIT_REQUIRED',
      speciesSplitSpec?.standaloneSplitWired
        ? `Race '${canonicalRaceId}' has standalone split modules wired (${speciesSplitSpec.modulePath}) but CharacterAssembler projection still uses the shared humanoid cage`
        : `Race '${canonicalRaceId}' requires dedicated species modular sculpts before strict lossless composition`,
      opts,
      {
        raceId: canonicalRaceId,
        modularityTier: modularity.modularityTier,
        requiresSpeciesSculptModules: gapEntry.requiresSpeciesSculptModules,
        standaloneSplitWired: Boolean(speciesSplitSpec?.standaloneSplitWired),
        assemblerProjectionWired: Boolean(speciesSplitSpec?.assemblerProjectionWired),
        speciesSplitParityStatus: speciesSplitSpec?.parityStatus ?? 'parity_unverified',
        speciesSplitSpec,
        gapEntry,
      }
    );
  }

  // Validate numeric height bounds fail-closed
  if (input.heightScale !== undefined) {
    const hs = Number(input.heightScale);
    if (!Number.isFinite(hs) || hs < HEIGHT_SCALE_MIN - 1e-6 || hs > HEIGHT_SCALE_MAX + 1e-6) {
      return failAdapt(
        'INVALID_HEIGHT_SCALE',
        `heightScale ${String(input.heightScale)} outside [${HEIGHT_SCALE_MIN}, ${HEIGHT_SCALE_MAX}]`,
        opts,
        { raceId: canonicalRaceId }
      );
    }
  }
  if (input.heightPermille !== undefined) {
    const hp = Number(input.heightPermille);
    if (!Number.isFinite(hp) || hp < HEIGHT_PERMILLE_MIN || hp > HEIGHT_PERMILLE_MAX) {
      return failAdapt(
        'INVALID_HEIGHT_SCALE',
        `heightPermille ${String(input.heightPermille)} outside [${HEIGHT_PERMILLE_MIN}, ${HEIGHT_PERMILLE_MAX}]`,
        opts,
        { raceId: canonicalRaceId }
      );
    }
  }

  // Validate buildId if explicitly supplied
  if (input.buildId !== undefined && input.buildId !== null) {
    const cleanBuild = String(input.buildId).trim().toLowerCase();
    if (!VALID_BUILD_SET.has(cleanBuild)) {
      return failAdapt('INVALID_BUILD_ID', `Unknown buildId '${String(input.buildId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }

  // Validate optional additive demographic fields fail-closed
  let resolvedSex = null;
  if (input.sex !== undefined && input.sex !== null) {
    const cleanSex = typeof input.sex === 'string' ? input.sex.trim().toLowerCase() : '';
    if (!DEMOGRAPHIC_SEX_SET.has(cleanSex)) {
      return failAdapt('INVALID_DEMOGRAPHIC_SEX', `Unknown sex '${String(input.sex)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
    resolvedSex = cleanSex;
  }
  let resolvedAgeCohort = null;
  if (input.ageCohort !== undefined && input.ageCohort !== null) {
    const cleanCohort = typeof input.ageCohort === 'string' ? input.ageCohort.trim().toLowerCase() : '';
    if (!AGE_COHORT_SET.has(cleanCohort)) {
      return failAdapt('INVALID_AGE_COHORT', `Unknown ageCohort '${String(input.ageCohort)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
    resolvedAgeCohort = cleanCohort;
  }
  const resolvedProfessionId =
    typeof input.professionId === 'string' && input.professionId.trim() ? input.professionId.trim() : null;
  const resolvedStatProfileId =
    typeof input.statProfileId === 'string' && input.statProfileId.trim() ? input.statProfileId.trim() : null;
  const resolvedHostileVariantId =
    typeof input.hostileVariantId === 'string' && input.hostileVariantId.trim() ? input.hostileVariantId.trim() : null;

  // Validate explicit component overrides fail-closed
  if (input.faceStyle !== undefined) {
    if (typeof input.faceStyle !== 'string' || !FACE_STYLE_IDS.includes(input.faceStyle.trim().toLowerCase())) {
      return failAdapt('INVALID_FACE_STYLE', `Unknown faceStyle '${String(input.faceStyle)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.facePresetId !== undefined) {
    if (typeof input.facePresetId !== 'string' || !FACE_PRESET_IDS.includes(input.facePresetId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown facePresetId '${String(input.facePresetId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.hairstyleId !== undefined && input.hairstyleId !== null) {
    if (typeof input.hairstyleId !== 'string' || !HAIRSTYLE_IDS.includes(input.hairstyleId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown hairstyleId '${String(input.hairstyleId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.eyebrowId !== undefined && input.eyebrowId !== null) {
    if (typeof input.eyebrowId !== 'string' || !EYEBROW_IDS.includes(input.eyebrowId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown eyebrowId '${String(input.eyebrowId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.beardId !== undefined && input.beardId !== null) {
    if (typeof input.beardId !== 'string' || !BEARD_IDS.includes(input.beardId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown beardId '${String(input.beardId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.earHornAttachmentId !== undefined && input.earHornAttachmentId !== null) {
    if (
      typeof input.earHornAttachmentId !== 'string' ||
      !EAR_HORN_ATTACHMENT_IDS.includes(input.earHornAttachmentId.trim())
    ) {
      return failAdapt(
        'UNKNOWN_COMPONENT_ID',
        `Unknown earHornAttachmentId '${String(input.earHornAttachmentId)}'`,
        opts,
        { raceId: canonicalRaceId }
      );
    }
  }
  if (input.tattooScarId !== undefined && input.tattooScarId !== null) {
    if (typeof input.tattooScarId !== 'string' || !TATTOO_SCAR_IDS.includes(input.tattooScarId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown tattooScarId '${String(input.tattooScarId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.eyePupilStyle !== undefined && !EYE_PUPIL_STYLES.includes(input.eyePupilStyle)) {
    return failAdapt('INVALID_EYE_PUPIL_STYLE', `Unknown eyePupilStyle '${String(input.eyePupilStyle)}'`, opts, {
      raceId: canonicalRaceId,
    });
  }
  if (input.eyeShapeId !== undefined) {
    if (typeof input.eyeShapeId !== 'string' || !EYE_SHAPE_IDS.includes(input.eyeShapeId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown eyeShapeId '${String(input.eyeShapeId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.noseStyleId !== undefined) {
    if (typeof input.noseStyleId !== 'string' || !NOSE_STYLE_IDS.includes(input.noseStyleId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown noseStyleId '${String(input.noseStyleId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.mouthStyleId !== undefined) {
    if (typeof input.mouthStyleId !== 'string' || !MOUTH_STYLE_IDS.includes(input.mouthStyleId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown mouthStyleId '${String(input.mouthStyleId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.faceAccessoryId !== undefined && input.faceAccessoryId !== null) {
    if (typeof input.faceAccessoryId !== 'string' || !FACE_ACCESSORY_IDS.includes(input.faceAccessoryId.trim())) {
      return failAdapt('UNKNOWN_COMPONENT_ID', `Unknown faceAccessoryId '${String(input.faceAccessoryId)}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }
  if (input.blinkState !== undefined && !BLINK_STATES.includes(input.blinkState)) {
    return failAdapt('INVALID_BLINK_STATE', `Unknown blinkState '${String(input.blinkState)}'`, opts, {
      raceId: canonicalRaceId,
    });
  }
  if (input.expression !== undefined && !VALID_EXPRESSION_SET.has(String(input.expression).trim().toLowerCase())) {
    return failAdapt('INVALID_EXPRESSION', `Unknown expression '${String(input.expression)}'`, opts, {
      raceId: canonicalRaceId,
    });
  }

  // Validate race palette policy when strict enforcement is requested
  const palPolicy = profile.palettePolicy;
  const enforcePolicy = opts.enforceRacePalettePolicy === true;
  const skinPaletteId = input.skinPaletteId ?? input.paletteIds?.skin ?? palPolicy.defaultSkinPaletteId;
  const hairPaletteId = input.hairPaletteId ?? input.paletteIds?.hair ?? palPolicy.defaultHairPaletteId;
  const eyePaletteId = input.eyePaletteId ?? input.irisPaletteId ?? input.paletteIds?.iris ?? palPolicy.defaultEyeIrisPaletteId;
  const browPaletteId = input.browPaletteId ?? input.paletteIds?.brow ?? palPolicy.defaultBrowPaletteId;
  const regionalDyePaletteId =
    input.paletteSetId ??
    input.regionalDyePaletteId ??
    input.dyePaletteId ??
    palPolicy.defaultRegionalDyePaletteId;

  if (!getSkinPalettePreset(skinPaletteId)) {
    return failAdapt('UNKNOWN_PALETTE_PRESET', `Unknown skinPaletteId '${String(skinPaletteId)}'`, opts, {
      raceId: canonicalRaceId,
    });
  }
  if (!getHairPalettePreset(hairPaletteId)) {
    return failAdapt('UNKNOWN_PALETTE_PRESET', `Unknown hairPaletteId '${String(hairPaletteId)}'`, opts, {
      raceId: canonicalRaceId,
    });
  }
  if (!getEyeIrisPalettePreset(eyePaletteId)) {
    return failAdapt('UNKNOWN_PALETTE_PRESET', `Unknown eyePaletteId '${String(eyePaletteId)}'`, opts, {
      raceId: canonicalRaceId,
    });
  }
  if (regionalDyePaletteId && !getRegionalDyePalettePreset(regionalDyePaletteId)) {
    return failAdapt('UNKNOWN_PALETTE_SET', `Unknown paletteSetId '${String(regionalDyePaletteId)}'`, opts, {
      raceId: canonicalRaceId,
    });
  }
  if (enforcePolicy) {
    if (!palPolicy.allowedSkinPaletteIds.includes(skinPaletteId)) {
      return failAdapt(
        'RACE_PALETTE_POLICY_VIOLATION',
        `skinPaletteId '${skinPaletteId}' is not permitted for race '${canonicalRaceId}'`,
        opts,
        { raceId: canonicalRaceId }
      );
    }
    if (!palPolicy.allowedHairPaletteIds.includes(hairPaletteId)) {
      return failAdapt(
        'RACE_PALETTE_POLICY_VIOLATION',
        `hairPaletteId '${hairPaletteId}' is not permitted for race '${canonicalRaceId}'`,
        opts,
        { raceId: canonicalRaceId }
      );
    }
    if (!palPolicy.allowedEyeIrisPaletteIds.includes(eyePaletteId)) {
      return failAdapt(
        'RACE_PALETTE_POLICY_VIOLATION',
        `eyePaletteId '${eyePaletteId}' is not permitted for race '${canonicalRaceId}'`,
        opts,
        { raceId: canonicalRaceId }
      );
    }
  }

  // Validate explicit hex color overrides fail-closed
  const hexFields = [
    'skinToneHex', 'skinColorHex', 'hairColorHex', 'eyebrowColorHex',
    'beardColorHex', 'eyeIrisHex', 'eyeColorHex', 'markColorHex', 'scleraHex',
  ];
  for (const hf of hexFields) {
    if (input[hf] !== undefined && input[hf] !== null && !normalizeStrictHex(input[hf])) {
      return failAdapt('INVALID_HEX_COLOR', `Invalid hex color for ${hf}: '${String(input[hf])}'`, opts, {
        raceId: canonicalRaceId,
      });
    }
  }

  // Build isolated per-instance AppearancePalette anchored to race defaults + caller overrides
  const callerExplicitSkin = Boolean(input.skinPaletteId || input.paletteIds?.skin || input.skinToneHex || input.skinColorHex);
  const callerExplicitHair = Boolean(input.hairPaletteId || input.paletteIds?.hair || input.hairColorHex);
  const callerExplicitEye = Boolean(input.eyePaletteId || input.irisPaletteId || input.paletteIds?.iris || input.eyeIrisHex || input.eyeColorHex);

  const paletteInit = {
    actorId: typeof input.actorId === 'string' && input.actorId.trim() ? input.actorId.trim() : `adapted_${canonicalRaceId}`,
    skinPaletteId,
    hairPaletteId,
    eyePaletteId,
    browPaletteId,
    ...(input.markPaletteId ? { markPaletteId: input.markPaletteId } : {}),
    ...(regionalDyePaletteId ? { paletteSetId: regionalDyePaletteId } : {}),
    ...(input.dyePalette && typeof input.dyePalette === 'object' ? { dyePalette: input.dyePalette } : {}),
    ...(input.palette && typeof input.palette === 'object' ? { channels: input.palette } : {}),
    ...(input.paletteChannels && typeof input.paletteChannels === 'object' ? { paletteChannels: input.paletteChannels } : {}),
    strict: true,
  };

  // Preserve exact canonical hex colors for Steppe Nomad & races when no explicit preset/hex override was supplied
  if (!callerExplicitSkin && palPolicy.canonicalDefaultHex?.skinToneHex) {
    paletteInit.skinToneHex = palPolicy.canonicalDefaultHex.skinToneHex;
  }
  if (!callerExplicitHair && palPolicy.canonicalDefaultHex?.hairColorHex) {
    paletteInit.hairColorHex = palPolicy.canonicalDefaultHex.hairColorHex;
  }
  if (!callerExplicitEye && palPolicy.canonicalDefaultHex?.eyeIrisHex) {
    paletteInit.eyeIrisHex = palPolicy.canonicalDefaultHex.eyeIrisHex;
  }
  if (input.skinToneHex ?? input.skinColorHex) paletteInit.skinToneHex = input.skinToneHex ?? input.skinColorHex;
  if (input.hairColorHex) paletteInit.hairColorHex = input.hairColorHex;
  if (input.eyebrowColorHex) paletteInit.eyebrowColorHex = input.eyebrowColorHex;
  if (input.beardColorHex) paletteInit.beardColorHex = input.beardColorHex;
  if (input.eyeIrisHex ?? input.eyeColorHex) paletteInit.eyeIrisHex = input.eyeIrisHex ?? input.eyeColorHex;
  if (input.scleraHex) paletteInit.scleraHex = input.scleraHex;
  if (input.markColorHex) paletteInit.markColorHex = input.markColorHex;
  for (const ch of PALETTE_CHANNEL_NAMES) {
    if (hasOwn(input, ch) && input[ch] !== undefined && input[ch] !== null) {
      paletteInit[ch] = input[ch];
    }
  }

  let palette;
  try {
    palette = createAppearancePalette(paletteInit);
  } catch (err) {
    return failAdapt(err.code || 'INVALID_PALETTE_OPTIONS', err.message, opts, {
      raceId: canonicalRaceId,
    });
  }
  const paletteSnapshot = palette.snapshot();
  const schemaPaletteChannels = palette.toSchemaPaletteChannels();
  const dyePalette = palette.toDyePalette();
  palette.dispose();

  // Resolve parametric body profile & body cage
  const bodyProfile = resolveBodyProfile({
    raceId: canonicalRaceId,
    buildId: input.buildId ?? profile.defaultBuildId,
    profileId: input.profileId ?? profile.rigProfileId,
    archetype: input.archetype,
    heightScale: input.heightScale,
    heightPermille: input.heightPermille,
    shoulderPermille: input.shoulderPermille,
    waistPermille: input.waistPermille,
    hipPermille: input.hipPermille,
    musclePermille: input.musclePermille,
    bodyProfile: input.bodyProfile,
  });
  const bodyCage = buildBodyCage(bodyProfile);

  const facePresetId = input.facePresetId ? input.facePresetId.trim() : profile.defaultFacePresetId;
  const hairstyleId = input.hairstyleId !== undefined
    ? (input.hairstyleId === null ? null : input.hairstyleId.trim())
    : profile.defaultHairstyleId;
  const eyebrowId = input.eyebrowId !== undefined
    ? (input.eyebrowId === null ? null : input.eyebrowId.trim())
    : profile.defaultEyebrowId;
  const beardId = input.beardId !== undefined
    ? (input.beardId === null ? null : input.beardId.trim())
    : profile.defaultBeardId;
  const earHornAttachmentId = input.earHornAttachmentId !== undefined
    ? (input.earHornAttachmentId === null ? null : input.earHornAttachmentId.trim())
    : profile.defaultEarHornAttachmentId;
  const earHornAttachment = earHornAttachmentId ? getEarHornPreset(earHornAttachmentId) : null;
  const tattooScarId = input.tattooScarId !== undefined
    ? (input.tattooScarId === null ? null : input.tattooScarId.trim())
    : null;
  const eyePupilStyle = input.eyePupilStyle ?? profile.defaultEyePupilStyle;

  const defaultWardrobe = resolveRaceCulturalWardrobe(canonicalRaceId, opts.role || null);
  const effectiveLoadout = loadout !== null && loadout !== undefined
    ? loadout
    : (isFullModular ? STEPPE_DEEL_OUTFIT_ID : 'bare');

  const faceStyle = resolveFaceStyle(input.faceStyle ?? profile.defaultFaceStyle ?? DEFAULT_FACE_STYLE);
  const demographicRecipeFields = {};
  if (resolvedSex !== null) demographicRecipeFields.sex = resolvedSex;
  if (resolvedAgeCohort !== null) demographicRecipeFields.ageCohort = resolvedAgeCohort;
  if (resolvedProfessionId !== null) demographicRecipeFields.professionId = resolvedProfessionId;
  if (resolvedStatProfileId !== null) demographicRecipeFields.statProfileId = resolvedStatProfileId;
  if (resolvedHostileVariantId !== null) demographicRecipeFields.hostileVariantId = resolvedHostileVariantId;

  const projectedRecipe = deepFreeze({
    schemaVersion: 2,
    actorId: paletteSnapshot.actorId,
    raceId: canonicalRaceId,
    ...demographicRecipeFields,
    rigVersion: RIG_VERSION,
    rigProfileId: profile.rigProfileId,
    buildId: bodyProfile.buildId,
    heightScale: bodyProfile.heightScale,
    heightCm: bodyProfile.heightCm,
    faceStyle,
    facePresetId,
    hairstyleId,
    eyebrowId,
    beardId,
    earHornAttachmentId,
    tattooScarId,
    eyePupilStyle,
    eyeShapeId: input.eyeShapeId ? input.eyeShapeId.trim() : 'almond_neutral_01',
    noseStyleId: input.noseStyleId ? input.noseStyleId.trim() : 'straight_classic_01',
    mouthStyleId: input.mouthStyleId ? input.mouthStyleId.trim() : 'balanced_neutral_01',
    faceAccessoryId:
      input.faceAccessoryId !== undefined
        ? (input.faceAccessoryId === null ? null : input.faceAccessoryId.trim())
        : null,
    skinPaletteId,
    hairPaletteId,
    eyePaletteId,
    browPaletteId,
    paletteSetId: regionalDyePaletteId,
    skinToneHex: paletteSnapshot.channels.skin_living,
    hairColorHex: paletteSnapshot.channels.hair,
    eyebrowColorHex: paletteSnapshot.channels.eyebrow,
    beardColorHex: paletteSnapshot.channels.beard,
    eyeIrisHex: paletteSnapshot.channels.eye_iris,
    markColorHex: paletteSnapshot.channels.tattoo_mark,
    dyePalette,
    expression: input.expression ?? 'neutral',
    blinkState: input.blinkState ?? 'open',
  });

  // Assemble honest projection warnings for legacy non-modular standalone files
  const projectionWarnings = [];
  if (modularity.modularityTier === 'adapter_projected') {
    projectionWarnings.push(
      `Legacy standalone file '${profile.standaloneModulePath}' is a monolithic welded sculpt; CharacterAssembler mounts an editable 8-axis Rev C3 modular body for '${canonicalRaceId}'.`
    );
  } else if (modularity.modularityTier === 'needs_sculpt_split') {
    if (speciesSplitSpec?.assemblerProjectionWired) {
      projectionWarnings.push(
        `Race '${canonicalRaceId}' mounts separated species-unique modular parts (${speciesSplitSpec.splitPartIds.join(', ')}) alongside an editable 8-axis Rev C3 head in CharacterAssembler; legacy standalone file metadata remains tracked in the gap inventory.`
      );
    } else if (speciesSplitSpec?.standaloneSplitWired) {
      projectionWarnings.push(
        `Race '${canonicalRaceId}' delegates species-unique anatomy (${speciesSplitSpec.splitPartIds.join(', ')}) to '${speciesSplitSpec.modulePath}' in standalone builds; CharacterAssembler projection still uses the shared humanoid cage until direct species module mounting lands.`
      );
    } else {
      projectionWarnings.push(
        `Race '${canonicalRaceId}' has species-unique anatomy (${gapEntry.requiresSpeciesSculptModules.join(', ')}) not yet split into standalone modular sculpt modules; adapter projection uses the shared humanoid cage with explicit species fidelity gap tracking.`
      );
    }
  }

  const route = isFullModular
    ? 'full_modular_v2'
    : isNeedsSculptSplit
      ? 'needs_sculpt_split_projected'
      : 'adapter_projected';

  const composeFn = (composeOpts = {}) => {
    const cOpts = composeOpts && typeof composeOpts === 'object' ? composeOpts : {};
    return buildCharacter(
      projectedRecipe,
      cOpts.loadout !== undefined ? cOpts.loadout : effectiveLoadout,
      cOpts.catalog !== undefined ? cOpts.catalog : (opts.catalog ?? null),
      {
        lod: cOpts.lod ?? cOpts.lodLevel ?? opts.lod ?? opts.lodLevel ?? 0,
        scene: cOpts.scene ?? opts.scene ?? null,
        strictRecipe: cOpts.strictRecipe ?? opts.strictRecipe ?? false,
      }
    );
  };

  const shouldCompose = Boolean(opts.compose || opts.composeModular || opts.buildHandle || opts.modularComposition);
  let characterHandle = null;
  if (shouldCompose) {
    try {
      characterHandle = composeFn();
    } catch (err) {
      return failAdapt(err.code || 'CHARACTER_COMPOSITION_FAILED', err.message, opts, {
        raceId: canonicalRaceId,
        modularityTier: modularity.modularityTier,
        garmentId: err.garmentId || null,
      });
    }
  }

  // Note: result is frozen at top level while preserving live mutable `characterHandle` when composed
  return Object.freeze({
    ok: true,
    schemaVersion: RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION,
    raceId: canonicalRaceId,
    name: profile.name,
    nameEn: profile.nameEn,
    parentRaceId: profile.parentRaceId,
    rigProfileId: profile.rigProfileId,
    route,
    modularityTier: modularity.modularityTier,
    isFullModularV2: isFullModular,
    isLossless: isFullModular,
    bodyModule: isFullModular ? 'src/avatar/SteppeNomadBody.js' : 'src/avatar/ReusableHumanoidAnatomyCore.js',
    standaloneModulePath: profile.standaloneModulePath,
    supportedOutfitPresets: isFullModular
      ? Object.freeze([STEPPE_DEEL_OUTFIT_ID, STEPPE_FALCONER_OUTFIT_ID, 'bare', 'base_body'])
      : Object.freeze(['bare', 'base_body', STEPPE_DEEL_OUTFIT_ID, STEPPE_FALCONER_OUTFIT_ID]),
    appearanceProfile: profile,
    modularityStatus: modularity,
    projectedRecipe,
    bodyProfile,
    bodyCage,
    v7Style: V7_STYLE_ID,
    v7PitchProfile: resolveV7BodyDimensions(bodyProfile),
    earHornAttachment: earHornAttachment ? deepFreeze(clonePlainData(earHornAttachment)) : null,
    palette: paletteSnapshot,
    schemaPaletteChannels,
    dyePalette,
    defaultWardrobe,
    effectiveLoadout,
    anatomicalTraits: profile.anatomicalTraits,
    requiredAccommodations: profile.requiredAccommodations,
    requiresSpeciesSculptModules: gapEntry ? gapEntry.requiresSpeciesSculptModules : Object.freeze([]),
    speciesSplitSpec,
    speciesSplitParityStatus: speciesSplitSpec?.parityStatus ?? 'not_required',
    modularOverlaySpec,
    modularOverlayParityStatus: modularOverlaySpec?.parityStatus ?? 'not_required',
    projectionWarnings: Object.freeze(projectionWarnings),
    gapEntry,
    characterHandle,
    compose: composeFn,
  });
}

// ============================================================================
// Orthogonal World NPC Combinatorial Generator (V7 Hybrid Option-3)
// Deterministically combines ALL orthogonal Option-3 axes:
//   8 Face Shapes x 24 Hairstyles x 16 Eye Styles x 16 Iris Colors x
//   12 Eyebrows x 10 Noses x 10 Mouths x 12 Lip Colors x 8 Beards x
//   16 Hair Colors x Race-Matched Skin Tones -> ZERO clone NPC faces!
// ============================================================================

const NPC_SKIN_POOLS_BY_PARENT = Object.freeze({
  human: Object.freeze(['#f4d3b8', '#eec5a4', '#e4b590', '#d8a278', '#c68c63', '#ad724b', '#8e593a', '#6d432c']),
  elf: Object.freeze(['#f6dec8', '#eed0b4', '#e4bfa0', '#d8ae8b', '#e9d6c6']),
  drow: Object.freeze(['#534b66', '#463f59', '#615875', '#3c364d']),
  dwarf: Object.freeze(['#e8be9c', '#dca884', '#ce9671', '#bd8460', '#b27a58']),
  halfling: Object.freeze(['#f2ccb0', '#e6b895', '#d9a47e', '#c78d67']),
  gnome: Object.freeze(['#f0c8a8', '#e2b28f', '#d49d79', '#c48d6b']),
  half_elf: Object.freeze(['#f3d2b6', '#e7be9c', '#d7a580', '#c28c68']),
  half_orc: Object.freeze(['#889976', '#798a67', '#6c7d5c', '#929e7e']),
  aasimar: Object.freeze(['#f7e2c8', '#f2d3b0', '#ebd0ae', '#e3be96']),
  tiefling: Object.freeze(['#c95c54', '#b84a48', '#a3485a', '#8c4452', '#d4745c']),
  goliath: Object.freeze(['#9aa4ad', '#88949e', '#7a8690', '#aab3bc']),
  dragonborn: Object.freeze(['#9e4838', '#854434', '#b27a38', '#52687c']),
  astral_bladekin: Object.freeze(['#9aa8ba', '#8998ad', '#aab8c8']),
  myconid: Object.freeze(['#d8d0c4', '#c9c2b8', '#dcd5cc']),
});

function npcHashSeed(input) {
  const str = String(input ?? 'npc_default');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  // Murmur3 fmix32 finalizer so sequential IDs (npc_1, npc_2) have full bit avalanche
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function npcCreateRng(seedInt) {
  let a = (seedInt >>> 0) || 1337;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function npcPickWeighted(rng, entries) {
  let total = 0;
  for (let i = 0; i < entries.length; i += 1) {
    total += Math.max(0, entries[i].weight);
  }
  if (total <= 0) return entries[0].item;
  let roll = rng() * total;
  for (let i = 0; i < entries.length; i += 1) {
    roll -= Math.max(0, entries[i].weight);
    if (roll <= 0) return entries[i].item;
  }
  return entries[entries.length - 1].item;
}

function npcResolveParentGroup(raceIdOrAlias) {
  if (!raceIdOrAlias) return { canonicalRaceId: 'c2_rc_race_morningstar_human', group: 'human' };
  const lower = String(raceIdOrAlias).trim().toLowerCase();
  const canonical = resolveRaceId(lower) || (lower === 'human' ? 'c2_rc_race_morningstar_human' : null);
  if (canonical === 'c2_rc_race_underdark_drow') return { canonicalRaceId: canonical, group: 'drow' };
  if (canonical === 'c2_rc_race_wood_elf' || canonical === 'c2_rc_race_astral_high_elf' || lower === 'elf') {
    return { canonicalRaceId: canonical || 'c2_rc_race_wood_elf', group: 'elf' };
  }
  if (canonical === 'c2_rc_race_copperanvil_shield_dwarf' || canonical === 'c2_rc_race_deepforge_gold_dwarf' || lower === 'dwarf') {
    return { canonicalRaceId: canonical || 'c2_rc_race_copperanvil_shield_dwarf', group: 'dwarf' };
  }
  if (canonical === 'c2_rc_race_rivervale_lightfoot_halfling') return { canonicalRaceId: canonical, group: 'halfling' };
  if (canonical === 'c2_rc_race_clockwork_rock_gnome') return { canonicalRaceId: canonical, group: 'gnome' };
  if (canonical === 'c2_rc_race_diplomat_half_elf') return { canonicalRaceId: canonical, group: 'half_elf' };
  if (canonical === 'c2_rc_race_ironthorn_half_orc') return { canonicalRaceId: canonical, group: 'half_orc' };
  if (canonical === 'c2_rc_race_dawn_aasimar') return { canonicalRaceId: canonical, group: 'aasimar' };
  if (canonical === 'c2_rc_race_cinder_tiefling') return { canonicalRaceId: canonical, group: 'tiefling' };
  if (canonical === 'c2_rc_race_frostspine_goliath') return { canonicalRaceId: canonical, group: 'goliath' };
  if (canonical === 'c2_rc_race_ancient_dragonborn') return { canonicalRaceId: canonical, group: 'dragonborn' };
  if (canonical === 'c2_rc_race_astral_bladekin') return { canonicalRaceId: canonical, group: 'astral_bladekin' };
  if (canonical === 'c2_rc_race_sporelight_myconid_kin') return { canonicalRaceId: canonical, group: 'myconid' };
  return { canonicalRaceId: canonical || 'c2_rc_race_morningstar_human', group: 'human' };
}

function npcPickFromRatioMap(rng, orderedKeys, ratioMap, fallback) {
  const entries = [];
  for (let i = 0; i < orderedKeys.length; i += 1) {
    const key = orderedKeys[i];
    const weight = Number(ratioMap?.[key] ?? 0);
    if (weight > 0) {
      entries.push({ item: key, weight });
    }
  }
  if (entries.length === 0) return fallback;
  return npcPickWeighted(rng, entries);
}

/**
 * Deterministically generates a full orthogonal V7 Hybrid Option-3 NPC head/appearance spec
 * from any string or numeric seed, governed by `npc_demographic_rules.v1.json` for
 * sex x ageCohort x race ratios, stature/head/posture scaling, and strict cross-dimension
 * compatibility (zero child beards, zero non-dwarven female beards, elder silver hair >= 85%).
 */
export function generateDeterministicNpcOption3Spec(seedOrNpcId, opts = {}) {
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const settlementArchetype = resolveSettlementArchetype(safeOpts.settlementArchetype ?? safeOpts.archetype);
  const archetypeDef =
    npcDemographicRulesData.settlement_archetypes?.[settlementArchetype] ||
    npcDemographicRulesData.settlement_archetypes?.capital ||
    {};

  // Sample demographic dimensions from an unsalted seed so crowd anti-clone salt retries
  // never distort settlement age-cohort or sex ratios.
  const demoRng = npcCreateRng(npcHashSeed(`demo|${String(seedOrNpcId ?? 'npc_0')}|${settlementArchetype}`));

  let raceIdInput = safeOpts.raceId;
  if (!raceIdInput && safeOpts.sampleRaceFromArchetype === true && archetypeDef.race_distribution) {
    const raceKeys = Object.keys(archetypeDef.race_distribution);
    raceIdInput = npcPickFromRatioMap(demoRng, raceKeys, archetypeDef.race_distribution, 'c2_rc_race_morningstar_human');
  }
  const { canonicalRaceId, group } = npcResolveParentGroup(raceIdInput);

  const requestedSexRaw = safeOpts.sex ?? safeOpts.gender;
  const requestedSex = typeof requestedSexRaw === 'string' ? requestedSexRaw.trim().toLowerCase() : '';
  const sex = DEMOGRAPHIC_SEX_SET.has(requestedSex)
    ? requestedSex
    : npcPickFromRatioMap(demoRng, DEMOGRAPHIC_SEX_IDS, archetypeDef.sex_ratios, 'male');
  const gender = sex;
  const isM = sex === 'male';

  const requestedCohort = typeof safeOpts.ageCohort === 'string' ? safeOpts.ageCohort.trim().toLowerCase() : '';
  const ageCohort = AGE_COHORT_SET.has(requestedCohort)
    ? requestedCohort
    : npcPickFromRatioMap(demoRng, AGE_COHORT_IDS, archetypeDef.age_cohort_ratios, 'adult');

  const sexRule = getDemographicSexRule(sex) || {};
  const cohortRule = getDemographicCohortRule(ageCohort) || {};

  const seedKey = `${String(seedOrNpcId ?? 'npc_0')}|${canonicalRaceId}|${settlementArchetype}|${sex}|${ageCohort}|${String(safeOpts.culture ?? '')}|${String(safeOpts.salt ?? 0)}`;
  const rng = npcCreateRng(npcHashSeed(seedKey));

  const culture = typeof safeOpts.culture === 'string' && safeOpts.culture.trim()
    ? safeOpts.culture.trim().toLowerCase()
    : (group === 'elf' || group === 'drow'
        ? 'elven'
        : group === 'dwarf'
          ? 'dwarven'
          : canonicalRaceId === STEPPE_NOMAD_RACE_ID
            ? 'steppe'
            : 'morningstar');

  // Cohort-bound stature, head proportion, and posture stoop
  const heightRange = Array.isArray(cohortRule.height_scale_range) && cohortRule.height_scale_range.length === 2
    ? cohortRule.height_scale_range
    : [0.96, 1.06];
  const minH = Number(heightRange[0]);
  const maxH = Number(heightRange[1]);
  const heightScale = Number((minH + demoRng() * Math.max(0, maxH - minH)).toFixed(4));
  const heightPermille = Math.round(heightScale * 1000);
  const headScaleMul = Number(cohortRule.head_scale_mul ?? 1.0);
  const postureStoopDeg = Number(cohortRule.posture_stoop_deg ?? 0.0);

  // 1. Race & Cohort-gated 8 Face Shapes
  const blockedFaceIds = new Set(cohortRule.blocked_option3_face_shape_ids || []);
  const prefFaceIds = new Set(cohortRule.preferred_option3_face_shape_ids || []);
  const allowedFaces = OPTION3_FACE_SHAPES_8.filter((f) => !blockedFaceIds.has(f.id));
  const facePool = allowedFaces.length > 0 ? allowedFaces : OPTION3_FACE_SHAPES_8;
  const faceDef = npcPickWeighted(
    rng,
    facePool.map((f) => {
      let w = 1.0;
      if (group === 'elf' || group === 'drow') {
        w = f.id === 'elven_tapered' ? 4.5 : (f.id === 'noble_slender' || f.id === 'heart_delicate') ? 2.2 : 0.2;
      } else if (group === 'half_elf') {
        w = (f.id === 'elven_tapered' || f.id === 'oval_balanced' || f.id === 'noble_slender') ? 2.5 : 0.7;
      } else if (group === 'dwarf' || group === 'half_orc' || group === 'goliath') {
        w = (f.id === 'broad_jaw' || f.id === 'square_sturdy' || f.id === 'angular_heroic') ? 3.2 : f.elvenEars ? 0.05 : 0.5;
      } else if (group === 'halfling' || group === 'gnome') {
        w = (f.id === 'soft_round' || f.id === 'oval_balanced' || f.id === 'heart_delicate') ? 3.0 : f.elvenEars ? 0.05 : 0.5;
      } else {
        w = f.elvenEars ? 0.05 : (isM && (f.id === 'angular_heroic' || f.id === 'square_sturdy' || f.id === 'broad_jaw') ? 1.5 : !isM && (f.id === 'oval_balanced' || f.id === 'heart_delicate' || f.id === 'soft_round' || f.id === 'noble_slender') ? 1.5 : 1.0);
      }
      if (prefFaceIds.has(f.id)) w *= 2.4;
      return { item: f, weight: w };
    })
  );

  // 2. Sex + Cohort + Culture + Race-gated 24 Hairstyles (zero forbidden cohort/sex combos)
  const blockedHairIds = new Set([
    ...(cohortRule.blocked_option3_hairstyle_ids || []),
    ...(sexRule.blocked_option3_hairstyle_ids || []),
  ]);
  const prefCohortHairIds = new Set(cohortRule.preferred_option3_hairstyle_ids || []);
  const prefSexHairIds = new Set(sexRule.preferred_option3_hairstyle_ids || []);
  const allowedHairs = OPTION3_HAIRSTYLES_24.filter((h) => !blockedHairIds.has(h.id));
  const fallbackHairId = cohortRule.fallback_option3_hairstyle_by_sex?.[sex] || 'short_crop';
  const fallbackHairDef =
    OPTION3_HAIRSTYLES_24.find((h) => h.id === fallbackHairId) || OPTION3_HAIRSTYLES_24[0];
  const hairDef = allowedHairs.length === 0
    ? fallbackHairDef
    : npcPickWeighted(
        rng,
        allowedHairs.map((h) => {
          let w = 1.0;
          if (h.genderHint === sex) w *= 2.4;
          else if (h.genderHint === 'unisex') w *= 1.6;
          else w *= 0.25;
          if (prefSexHairIds.has(h.id)) w *= 1.6;
          if (prefCohortHairIds.has(h.id)) w *= 1.8;

          if (group === 'elf' || group === 'drow' || culture === 'elven') {
            if (h.id === 'elven_cascades' || h.id === 'long_straight' || h.id === 'braided_crown' || h.id === 'half_up_ribbon' || h.id === 'low_side_braid') w *= 2.5;
            if (h.id === 'clean_shaved' || h.id === 'raider_mohawk') w *= 0.15;
          } else if (group === 'dwarf' || culture === 'dwarven') {
            if (h.id === 'dwarven_double_braid' || h.id === 'wild_mane' || h.id === 'braided_crown' || h.id === 'short_crop') w *= 2.4;
          } else if (culture === 'steppe' || culture === 'frontier') {
            if (h.id === 'ranger_shag' || h.id === 'samurai_topknot' || h.id === 'high_ponytail' || h.id === 'low_side_braid' || h.id === 'raider_mohawk' || h.id === 'wild_mane') w *= 2.0;
          } else if (culture === 'noble' || culture === 'scholar') {
            if (h.id === 'noble_curls' || h.id === 'slick_back' || h.id === 'braided_crown' || h.id === 'bob_cut' || h.id === 'side_swept' || h.id === 'curtain_wolf') w *= 2.0;
          }
          return { item: h, weight: w };
        })
      );

  // 3. Orthogonal 16 Eye Styles (spanning pixel, narrow, balanced, and rpg_exotic)
  const exoticFavored = Boolean(safeOpts.allowExoticEyes) || group === 'tiefling' || group === 'dragonborn' || group === 'aasimar' || group === 'drow' || group === 'astral_bladekin';
  const eyeDef = npcPickWeighted(
    rng,
    OPTION3_EYE_STYLES_16.map((e) => {
      let w = 1.0;
      if (e.styleGroup === 'balanced') w = ageCohort === 'child' ? 2.4 : 2.0;
      else if (e.styleGroup === 'pixel') w = 1.35;
      else if (e.styleGroup === 'narrow') w = ageCohort === 'child' ? 0.95 : 1.45;
      else if (e.styleGroup === 'rpg_exotic') {
        const isSupernatural = e.id === 'vertical_slit_4x3' || e.id === 'arcane_glow_4x3';
        w = isSupernatural ? (exoticFavored ? 2.6 : 0.35) : (ageCohort === 'child' ? 1.8 : 1.5);
      }
      return { item: e, weight: w };
    })
  );

  // 4. Independent 16 Iris Colors (brighter clear irises boosted for child)
  const brightIrisIds = new Set(cohortRule.bright_option3_iris_color_ids || []);
  const irisPal = npcPickWeighted(
    rng,
    OPTION3_IRIS_COLORS_16.map((p) => {
      let w = 1.0;
      if (group === 'drow' && (p.id === 'crimson_ruby' || p.id === 'violet_amethyst' || p.id === 'silver_mist')) w = 3.2;
      else if (group === 'aasimar' && (p.id === 'amber_gold' || p.id === 'gilded_dragon' || p.id === 'sunlit_honey' || p.id === 'frost_cyan')) w = 3.0;
      else if (group === 'tiefling' && (p.id === 'amber_gold' || p.id === 'crimson_ruby' || p.id === 'gilded_dragon' || p.id === 'violet_amethyst')) w = 3.0;
      else if (group === 'elf' && (p.id === 'emerald_green' || p.id === 'sapphire_blue' || p.id === 'arcane_teal' || p.id === 'forest_jade' || p.id === 'silver_mist')) w = 2.4;
      if (brightIrisIds.has(p.id)) w *= 2.4;
      return { item: p, weight: w };
    })
  );

  // 5. 12 Hair-Harmonized Eyebrows (cohort-gated)
  const blockedBrowIds = new Set(cohortRule.blocked_option3_eyebrow_ids || []);
  const prefBrowIds = new Set(cohortRule.preferred_option3_eyebrow_ids || []);
  const allowedBrows = OPTION3_EYEBROWS_12.filter((b) => !blockedBrowIds.has(b.id));
  const browPool = allowedBrows.length > 0 ? allowedBrows : OPTION3_EYEBROWS_12;
  const browDef = npcPickWeighted(
    rng,
    browPool.map((b) => {
      let w = 1.0;
      if (isM && (b.id === 'sword_angled' || b.id === 'thick_bushy' || b.id === 'stern_low' || b.id === 'split_scar')) w = 1.8;
      if (!isM && (b.id === 'thin_arch' || b.id === 'soft_straight' || b.id === 'high_gentle' || b.id === 'feathered_curve' || b.id === 'expressive_curved')) w = 1.8;
      if (eyeDef.styleGroup === 'pixel' && (b.id === 'pixel_dash' || b.id === 'short_compact' || b.id === 'faint_minimal')) w *= 1.8;
      if (prefBrowIds.has(b.id)) w *= 2.2;
      return { item: b, weight: w };
    })
  );

  // 6. 10 Sculpted Noses (cohort-gated)
  const blockedNoseIds = new Set(cohortRule.blocked_option3_nose_style_ids || []);
  const allowedNoses = OPTION3_NOSES_10.filter((n) => !blockedNoseIds.has(n.id));
  const nosePool = allowedNoses.length > 0 ? allowedNoses : OPTION3_NOSES_10;
  const noseDef = npcPickWeighted(
    rng,
    nosePool.map((n) => {
      let w = 1.0;
      if (eyeDef.styleGroup === 'pixel' && (n.id === 'pixel_none_minimal' || n.id === 'pixel_dot' || n.id === 'short_soft')) w = 2.0;
      if ((group === 'dwarf' || group === 'half_orc' || group === 'goliath') && (n.id === 'broad_sturdy' || n.id === 'curved_hook')) w = 2.6;
      if ((group === 'elf' || group === 'half_elf') && (n.id === 'long_refined' || n.id === 'noble_sharp' || n.id === 'straight_classic')) w = 2.4;
      return { item: n, weight: w };
    })
  );

  // 7. 10 Orthogonal Mouths + 12 Independent Lip Colors (cohort & sex gated)
  const blockedMouthIds = new Set(cohortRule.blocked_option3_mouth_style_ids || []);
  const allowedMouths = OPTION3_MOUTHS_10.filter((m) => !blockedMouthIds.has(m.id));
  const mouthPool = allowedMouths.length > 0 ? allowedMouths : OPTION3_MOUTHS_10;
  const mouthDef = npcPickWeighted(
    rng,
    mouthPool.map((m) => {
      let w = 1.0;
      if (m.id === 'tusked_fierce') w = group === 'half_orc' ? 5.0 : (ageCohort === 'child' ? 0.02 : 0.12);
      else if (eyeDef.styleGroup === 'pixel' && (m.id === 'pixel_line' || m.id === 'pixel_tiny')) w = 2.0;
      return { item: m, weight: w };
    })
  );

  const allowedLipIds = Array.isArray(cohortRule.allowed_option3_lip_color_ids)
    ? cohortRule.allowed_option3_lip_color_ids
    : [];
  const prefSexLipIds = new Set(sexRule.preferred_lip_color_ids || []);
  const lipPool = allowedLipIds.length > 0
    ? OPTION3_LIP_COLORS_12.filter((lp) => allowedLipIds.includes(lp.id))
    : OPTION3_LIP_COLORS_12;
  const lipPal = npcPickWeighted(
    rng,
    (lipPool.length > 0 ? lipPool : OPTION3_LIP_COLORS_12).map((lp) => {
      let w = prefSexLipIds.has(lp.id) ? 2.4 : 1.0;
      return { item: lp, weight: w };
    })
  );

  // 8. 8 Sculpted Beards (strictly 0% for child across ALL races & 0% for non-dwarven females)
  const allowedBeardParentRaces = Array.isArray(sexRule.beard_allowed_parent_races)
    ? sexRule.beard_allowed_parent_races
    : [];
  const sexAllowsBeard =
    Boolean(sexRule.beard_allowed) ||
    allowedBeardParentRaces.includes('*') ||
    allowedBeardParentRaces.includes(group);
  const beardPermitted = Boolean(cohortRule.beard_allowed) && sexAllowsBeard;
  let beardDef = OPTION3_BEARDS_8[0];
  if (beardPermitted) {
    let beardProb = Number(cohortRule.beard_probability ?? 0.45);
    if (!isM && group === 'dwarf') {
      beardProb = Number(sexRule.dwarven_beard_probability ?? 0.14);
    } else if (group === 'dwarf') {
      beardProb = Math.max(beardProb, Number(sexRule.dwarven_beard_probability ?? 0.86));
    } else if (group === 'elf' || group === 'drow') {
      beardProb = Math.min(beardProb, Number(sexRule.elven_beard_probability ?? 0.05));
    }
    if (rng() < beardProb) {
      const allowedBeardIds = Array.isArray(cohortRule.allowed_option3_beard_ids)
        ? cohortRule.allowed_option3_beard_ids.filter((id) => id !== 'none')
        : [];
      const prefBeardIds = new Set(cohortRule.preferred_option3_beard_ids || []);
      const nonEmptyBeards = OPTION3_BEARDS_8.filter(
        (bd) => bd.id !== 'none' && (allowedBeardIds.length === 0 || allowedBeardIds.includes(bd.id))
      );
      if (nonEmptyBeards.length > 0) {
        beardDef = npcPickWeighted(
          rng,
          nonEmptyBeards.map((bd) => {
            let w = 1.0;
            if (group === 'dwarf' && (bd.id === 'dwarven_twin_braid' || bd.id === 'ranger_beard' || bd.id === 'sage_long')) w = 3.5;
            else if (group === 'elf' || group === 'drow') w = bd.id === 'light_stubble' ? 3.0 : 0.25;
            if (prefBeardIds.has(bd.id)) w *= 2.4;
            return { item: bd, weight: w };
          })
        );
      }
    }
  }

  // 9. 16 Hair Colors (elder >= 85% silver/white/ash, middle-aged salt-and-pepper, child excludes greying)
  const blockedHairColorIds = new Set(cohortRule.blocked_option3_hair_color_ids || []);
  const silverHairColorIds = Array.isArray(cohortRule.silver_option3_hair_color_ids)
    ? cohortRule.silver_option3_hair_color_ids
    : [];
  const saltPepperHairColorIds = Array.isArray(cohortRule.salt_and_pepper_option3_hair_color_ids)
    ? cohortRule.salt_and_pepper_option3_hair_color_ids
    : [];

  let hairPal = null;
  const ageHairRoll = demoRng();
  if (ageCohort === 'elder' && silverHairColorIds.length > 0 && ageHairRoll < Number(cohortRule.silver_hair_probability ?? 0.90)) {
    const silverPool = OPTION3_HAIR_COLORS_16.filter((hp) => silverHairColorIds.includes(hp.id));
    if (silverPool.length > 0) {
      hairPal = silverPool[Math.floor(rng() * silverPool.length) % silverPool.length];
    }
  } else if (saltPepperHairColorIds.length > 0 && ageHairRoll < Number(cohortRule.salt_and_pepper_probability ?? 0.0)) {
    const spPool = OPTION3_HAIR_COLORS_16.filter((hp) => saltPepperHairColorIds.includes(hp.id));
    if (spPool.length > 0) {
      hairPal = spPool[Math.floor(rng() * spPool.length) % spPool.length];
    }
  }
  if (!hairPal) {
    const allowedHairColors = OPTION3_HAIR_COLORS_16.filter((hp) => !blockedHairColorIds.has(hp.id));
    const hairColorPool = allowedHairColors.length > 0 ? allowedHairColors : OPTION3_HAIR_COLORS_16;
    hairPal = npcPickWeighted(
      rng,
      hairColorPool.map((hp) => {
        const isVividDye =
          hp.id === 'amethyst_dusk' ||
          hp.id === 'crimson_flame' ||
          hp.id === 'forest_pine' ||
          hp.id === 'midnight_indigo';
        let w = isVividDye ? 0.55 : 1.25;
        if (group === 'drow' && (hp.id === 'snow_white' || hp.id === 'silver_mist' || hp.id === 'amethyst_dusk')) w = 4.0;
        else if (group === 'elf' && (hp.id === 'silver_mist' || hp.id === 'honey_blonde' || hp.id === 'wheat_flaxen' || hp.id === 'forest_pine' || hp.id === 'copper_auburn')) w = 2.6;
        else if (group === 'dwarf' && (hp.id === 'copper_auburn' || hp.id === 'ginger_amber' || hp.id === 'chestnut_warm' || hp.id === 'obsidian_black' || hp.id === 'iron_slate')) w = 2.6;
        else if (group === 'human') {
          if (
            hp.id === 'obsidian_black' ||
            hp.id === 'espresso_dark' ||
            hp.id === 'chestnut_warm' ||
            hp.id === 'walnut_brown' ||
            hp.id === 'honey_blonde' ||
            hp.id === 'copper_auburn' ||
            hp.id === 'ash_blonde' ||
            hp.id === 'wheat_flaxen' ||
            hp.id === 'ginger_amber'
          ) {
            w = 2.4;
          } else if (hp.id === 'silver_mist' || hp.id === 'iron_slate' || hp.id === 'snow_white') {
            w = 1.1;
          } else if (isVividDye) {
            w = 0.42;
          }
        }
        return { item: hp, weight: w };
      })
    );
  }

  const baseSkinPool = NPC_SKIN_POOLS_BY_PARENT[group] || NPC_SKIN_POOLS_BY_PARENT.human;
  const skinPool = ageCohort === 'child' && baseSkinPool.length > 2
    ? baseSkinPool.slice(0, Math.max(2, Math.ceil(baseSkinPool.length * 0.7)))
    : baseSkinPool;
  const skinToneHex = skinPool[Math.floor(rng() * skinPool.length) % skinPool.length];
  const harmonizedFacialColors = deriveHarmonizedFacialColors(skinToneHex, hairPal.baseHex);

  const expressionId =
    typeof safeOpts.expressionId === 'string' && OPTION3_EXPRESSION_IDS.includes(safeOpts.expressionId.trim().toLowerCase())
      ? safeOpts.expressionId.trim().toLowerCase()
      : 'neutral';

  const professionId = typeof safeOpts.professionId === 'string' && safeOpts.professionId.trim() ? safeOpts.professionId.trim() : null;
  const statProfileId = typeof safeOpts.statProfileId === 'string' && safeOpts.statProfileId.trim() ? safeOpts.statProfileId.trim() : null;
  const hostileVariantId = typeof safeOpts.hostileVariantId === 'string' && safeOpts.hostileVariantId.trim() ? safeOpts.hostileVariantId.trim() : null;

  const comboKey = [
    sex,
    ageCohort,
    faceDef.id,
    hairDef.id,
    eyeDef.id,
    irisPal.id,
    browDef.id,
    noseDef.id,
    mouthDef.id,
    lipPal.id,
    beardDef.id,
    hairPal.id,
    skinToneHex,
  ].join('|');

  return Object.freeze({
    seed: String(seedOrNpcId ?? 'npc_0'),
    settlementArchetype,
    raceId: canonicalRaceId,
    raceGroup: group,
    culture,
    sex,
    gender,
    ageCohort,
    heightScale,
    heightPermille,
    headScaleMul,
    postureStoopDeg,
    professionId,
    statProfileId,
    hostileVariantId,
    faceStyle: 'v7_option3',
    faceShapeId: faceDef.id,
    hairstyleId: hairDef.id,
    beardId: beardDef.id,
    hairColorId: hairPal.id,
    hairColorHex: hairPal.baseHex,
    eyebrowId: browDef.id,
    eyebrowColorHex: harmonizedFacialColors.browMainHex,
    eyeStyleId: eyeDef.id,
    eyeShapeId: eyeDef.id,
    eyeStyleGroup: eyeDef.styleGroup,
    irisColorId: irisPal.id,
    eyeIrisHex: irisPal.irisHex,
    noseStyleId: noseDef.id,
    mouthStyleId: mouthDef.id,
    lipColorId: lipPal.id,
    lipColorHex: lipPal.lipHex,
    skinToneHex,
    elvenEars: Boolean(faceDef.elvenEars || group === 'elf' || group === 'drow'),
    expressionId,
    blinkProgress: 0,
    harmonizedFacialColors,
    comboKey,
  });
}

/**
 * Generates a deterministic diverse crowd of `count` orthogonal Option-3 NPC specs
 * governed by `npc_demographic_rules.v1.json` with automatic anti-clone deduplication
 * so no two crowd members share the same core silhouette+eye+color signature while
 * preserving settlement archetype sex & ageCohort ratios with zero invalid combos.
 */
export function generateDeterministicNpcOption3Crowd(count = 16, baseSeed = 'world_crowd_v7', opts = {}) {
  const safeCount = Math.max(0, Math.min(2000, Math.floor(Number(count) || 0)));
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const settlementArchetype = resolveSettlementArchetype(safeOpts.settlementArchetype ?? safeOpts.archetype);
  const specs = [];
  const seenCore = new Set();
  const seenHairPair = new Set();
  const eyeStyleCounts = new Map();
  const hairStyleCounts = new Map();
  const eyeStyleGroupCounts = { pixel: 0, narrow: 0, balanced: 0, rpg_exotic: 0 };
  const ageCohortCounts = {};
  for (const c of AGE_COHORT_IDS) ageCohortCounts[c] = 0;
  const sexCounts = {};
  for (const s of DEMOGRAPHIC_SEX_IDS) sexCounts[s] = 0;
  let forbiddenComboCount = 0;
  const maxPerEyeStyle = Math.max(2, Math.ceil(safeCount / 10));
  const maxPerHairStyle = Math.max(2, Math.ceil(safeCount / 12));

  for (let i = 0; i < safeCount; i += 1) {
    let bestCandidate = null;
    let bestPenalty = Infinity;
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const spec = generateDeterministicNpcOption3Spec(`${String(baseSeed)}_npc_${i}`, {
        ...safeOpts,
        settlementArchetype,
        salt: attempt,
      });
      const coreSig = `${spec.faceShapeId}|${spec.hairstyleId}|${spec.eyeStyleId}|${spec.irisColorId}|${spec.hairColorId}`;
      const hairPair = `${spec.hairstyleId}|${spec.hairColorId}`;
      const eyeCount = eyeStyleCounts.get(spec.eyeStyleId) || 0;
      const hairCount = hairStyleCounts.get(spec.hairstyleId) || 0;
      const penalty =
        (seenCore.has(coreSig) ? 100 : 0) +
        (seenHairPair.has(hairPair) ? 12 : 0) +
        (eyeCount >= maxPerEyeStyle ? 8 * (eyeCount - maxPerEyeStyle + 1) : 0) +
        (hairCount >= maxPerHairStyle ? 6 * (hairCount - maxPerHairStyle + 1) : 0);
      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestCandidate = spec;
      }
      if (penalty === 0) break;
    }
    const candidate = bestCandidate;
    if (candidate) {
      seenCore.add(`${candidate.faceShapeId}|${candidate.hairstyleId}|${candidate.eyeStyleId}|${candidate.irisColorId}|${candidate.hairColorId}`);
      seenHairPair.add(`${candidate.hairstyleId}|${candidate.hairColorId}`);
      eyeStyleCounts.set(candidate.eyeStyleId, (eyeStyleCounts.get(candidate.eyeStyleId) || 0) + 1);
      hairStyleCounts.set(candidate.hairstyleId, (hairStyleCounts.get(candidate.hairstyleId) || 0) + 1);
      specs.push(candidate);
      if (Object.prototype.hasOwnProperty.call(eyeStyleGroupCounts, candidate.eyeStyleGroup)) {
        eyeStyleGroupCounts[candidate.eyeStyleGroup] += 1;
      }
      if (Object.prototype.hasOwnProperty.call(ageCohortCounts, candidate.ageCohort)) {
        ageCohortCounts[candidate.ageCohort] += 1;
      }
      if (Object.prototype.hasOwnProperty.call(sexCounts, candidate.sex)) {
        sexCounts[candidate.sex] += 1;
      }
      if (!validateNpcDemographicsSpec(candidate).ok) {
        forbiddenComboCount += 1;
      }
    }
  }

  return Object.freeze({
    ok: true,
    count: specs.length,
    baseSeed: String(baseSeed),
    settlementArchetype,
    uniqueComboCount: new Set(specs.map((s) => s.comboKey)).size,
    eyeStyleGroupCounts: Object.freeze(eyeStyleGroupCounts),
    ageCohortCounts: Object.freeze(ageCohortCounts),
    sexCounts: Object.freeze(sexCounts),
    forbiddenComboCount,
    specs: Object.freeze(specs),
  });
}

export {
  DEFAULT_FACE_STYLE,
  FACE_STYLE_IDS,
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_NOMAD_RACE_ID,
  disposeCharacter,
  resolveFaceStyle,
};

export default Object.freeze({
  schemaVersion: RACE_APPEARANCE_ADAPTER_SCHEMA_VERSION,
  catalogVersion: RACE_APPEARANCE_CATALOG_VERSION,
  demographicRulesVersion: NPC_DEMOGRAPHIC_RULES_VERSION,
  NPC_DEMOGRAPHIC_RULES,
  DEMOGRAPHIC_SEX_IDS,
  AGE_COHORT_IDS,
  V7_PURE_HUMAN_RACE_IDS,
  V7_PRESET_POOL_KEYS,
  SETTLEMENT_ARCHETYPE_IDS,
  DEFAULT_FACE_STYLE,
  FACE_STYLE_IDS,
  V7_HUMANOID_PITCH_CONTRACT,
  MODULARITY_TIERS,
  HERO_EXEMPLAR_ROLES,
  PLAYABLE_RACE_IDS,
  HERO_EXEMPLAR_IDS,
  SPECIES_SCULPT_SPLIT_MODULES,
  MODULAR_RACE_OVERLAY_MODULES,
  resolveRaceId,
  resolveFaceStyle,
  resolveSettlementArchetype,
  getDemographicCohortRule,
  getDemographicSexRule,
  validateNpcDemographicsSpec,
  isPureHumanRace,
  getV7PureHumanPresetCounts,
  getV7PureHumanPresetEntry,
  isV7PresetAllowed,
  getV7PureHumanPresetsFor,
  getRaceAppearanceProfile,
  getHeroAppearanceProfile,
  getSpeciesSculptSplitSpec,
  inspectSpeciesSculptSplitParity,
  getModularRaceOverlaySpec,
  inspectModularRaceOverlayParity,
  resolveRaceCulturalWardrobe,
  adaptRaceAppearance,
  inspectAllRaceModularity,
  inspectHeroExemplars,
  projectHeroExemplarToRecipe,
  emitModularityGapInventory,
  generateDeterministicNpcOption3Spec,
  generateDeterministicNpcOption3Crowd,
  disposeCharacter,
});
