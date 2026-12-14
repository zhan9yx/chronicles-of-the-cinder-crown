/**
 * @file src/physics/InteractionSocket.js
 * WP-03-06 Unified Entity Interaction Socket, Exclusive Reservation Registry,
 * 10-Phase Deterministic Interaction State Machine, Height-Adaptive Contact Pose Solver,
 * and 42-Action Canonical Transition Dispatcher.
 *
 * Strictly implements src/contracts/Interaction.d.ts, src/contracts/Rig.d.ts, and
 * src/contracts/Spatial.d.ts (contractVersion = 1):
 * - 10-Phase State Machine:
 *     Idle -> Reserve -> NavigateToApproach -> ValidateClearance -> AlignTween
 *          -> PoseBlend -> Active -> Release -> SafeExit -> Idle
 *   with atomic interruption from ANY phase:
 *     Cancel(reason) -> Release -> SafeExit -> Idle
 * - Exclusive Reservation Lock:
 *     Single-occupant chairs, beds, saddles, helms, and workbenches reject concurrent
 *     contenders with 'SOCKET_OCCUPIED' and reset occupancy to 'free' with zero
 *     deadlocks or orphaned actor parenting upon completion, cancel, or disposal.
 * - Real Spatial Reachability & SafeExit Clearance:
 *     Rejects through-wall/through-table chair teleportation ('CLEARANCE_BLOCKED') and
 *     selects the first unobstructed walkable exit point from multi-candidate exitPoints.
 * - Height-Adaptive Contact Pose Clamp (heightScale in [0.88, 1.14]):
 *     Solves seated pelvis height, torso lean, root stand-off, and two-bone analytical
 *     hand/foot contact frames so pelvis-to-seat/saddle and hand-to-anvil/strings/helm
 *     errors stay strictly <= 0.02m (2cm) with zero NaN matrices across all 42 actions.
 * - Canonical 42-Action Transition Adapter:
 *     dispatchActorActionTransition(actorController, actionId, options) resolves all
 *     42 registered V19 actions + canonical aliases and explicitly returns
 *     { ok: false, errorCode: 'UNKNOWN_ACTION_ID' } on unknown actions (zero silent pass).
 */

import {
  CONTRACT_VERSION,
  validateTextHygiene,
} from '../contracts/validators.js';

export { CONTRACT_VERSION };

export const MAX_CONTACT_ERROR_METERS = 0.02;
export const DEFAULT_APPROACH_RADIUS_METERS = 0.60;
export const DEFAULT_FACING_TOLERANCE_RAD = (5 * Math.PI) / 180; // 5 degrees
export const DEFAULT_ALIGN_DURATION_SEC = 0.24;
export const DEFAULT_POSE_BLEND_DURATION_SEC = 0.20;
export const MAX_ALIGN_SLIDE_ERROR_METERS = 0.03;

export const HEIGHT_SCALE_MIN = 0.88;
export const HEIGHT_SCALE_DEFAULT = 1.00;
export const HEIGHT_SCALE_MAX = 1.14;

export const SOCKET_OCCUPANCY_STATES = Object.freeze([
  'free',
  'reserved',
  'occupied',
]);

export const INTERACTION_PHASES = Object.freeze([
  'Idle',
  'Reserve',
  'NavigateToApproach',
  'ValidateClearance',
  'AlignTween',
  'PoseBlend',
  'Active',
  'Release',
  'SafeExit',
  'Cancel',
]);

// Alias matching InteractionStateId terminology
export const INTERACTION_STATE_IDS = INTERACTION_PHASES;

export const INTERACTION_CANCEL_REASONS = Object.freeze([
  'USER_CANCELLED',
  'ALIGN_BLOCKED',
  'CLEARANCE_BLOCKED',
  'SOCKET_OCCUPIED',
  'ENTITY_DISPOSED',
  'COMBAT_INTERRUPTED',
  'DIALOGUE_INTERRUPTED',
  'SESSION_TEARDOWN',
  'UNKNOWN_ACTION',
]);

export const INTERACTION_KINDS = Object.freeze({
  CHAIR_SEAT: 'chair_seat',
  DINING_SEAT: 'dining_seat',
  BED_REST: 'bed_rest',
  WORKBENCH_ANVIL: 'workbench_anvil',
  FURNACE_BELLOWS: 'furnace_bellows',
  ALCHEMY_MORTAR: 'alchemy_mortar',
  MINING_VEIN: 'mining_vein',
  SHIP_HELM: 'ship_helm',
  BOAT_OARS: 'boat_oars',
  MOUNT_SADDLE: 'mount_saddle',
  BARDIC_INSTRUMENT: 'bardic_instrument',
  PET_LIVESTOCK_CARE: 'pet_livestock_care',
  HOMESTEAD_LABOR: 'homestead_labor',
  SHOP_COUNTER: 'shop_counter',
  SOCIAL_STANCE: 'social_stance',
  LOCOMOTION: 'locomotion',
});

// ============================================================================
// 1. Canonical 42 Actions Catalog & Alias Resolution (Zero Silent Fallback)
// ============================================================================

const RAW_42_ACTION_SPECS = Object.freeze([
  // 1..8: Locomotion & Maritime Transport
  { id: 'idle_breathing_look', kind: 'locomotion', anchor: 'feet', cycleSec: 3.2, defaultTransitionSec: 0.22, hands: [] },
  { id: 'walk_natural_stride', kind: 'locomotion', anchor: 'feet', cycleSec: 1.1, defaultTransitionSec: 0.20, hands: [] },
  { id: 'sprint_lean_forward', kind: 'locomotion', anchor: 'feet', cycleSec: 0.72, defaultTransitionSec: 0.18, hands: [] },
  { id: 'sneak_crouch_prowl', kind: 'locomotion', anchor: 'feet', cycleSec: 1.6, defaultTransitionSec: 0.22, hands: [], crouchDropM: 0.16 },
  { id: 'rain_shield_head_jog', kind: 'locomotion', anchor: 'feet', cycleSec: 0.9, defaultTransitionSec: 0.20, hands: ['hand.R'] },
  { id: 'swim_breaststroke', kind: 'locomotion', anchor: 'pelvis', cycleSec: 1.8, defaultTransitionSec: 0.26, hands: ['hand.L', 'hand.R'] },
  { id: 'boat_row_oars', kind: 'boat_oars', anchor: 'pelvis', seated: true, seatHeightM: 0.38, cycleSec: 2.0, defaultTransitionSec: 0.25, hands: ['hand.L', 'hand.R'] },
  { id: 'ship_steer_wheel', kind: 'ship_helm', anchor: 'feet', cycleSec: 2.8, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },

  // 9..19: Urban Trades, Homestead Labor & Shop Management
  { id: 'work_hammer_anvil', kind: 'workbench_anvil', anchor: 'feet', cycleSec: 1.25, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'work_hoe_soil', kind: 'homestead_labor', anchor: 'feet', cycleSec: 1.5, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'work_water_crops', kind: 'homestead_labor', anchor: 'feet', cycleSec: 2.2, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'work_cast_fishing_rod', kind: 'homestead_labor', anchor: 'feet', cycleSec: 2.6, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'work_reel_fishing_rod', kind: 'homestead_labor', anchor: 'feet', cycleSec: 1.2, defaultTransitionSec: 0.18, hands: ['hand.L', 'hand.R'] },
  { id: 'work_stir_iron_pot', kind: 'workbench_anvil', anchor: 'feet', cycleSec: 2.0, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'work_chop_firewood', kind: 'homestead_labor', anchor: 'feet', cycleSec: 1.4, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'shop_sweep_floor', kind: 'homestead_labor', anchor: 'feet', cycleSec: 1.6, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'shop_wipe_table_counter', kind: 'shop_counter', anchor: 'feet', cycleSec: 1.8, defaultTransitionSec: 0.22, hands: ['hand.R'] },
  { id: 'carry_heavy_crate', kind: 'homestead_labor', anchor: 'feet', cycleSec: 1.4, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'tend_shop_abacus', kind: 'shop_counter', anchor: 'feet', cycleSec: 2.0, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },

  // 20..30: Daily Living, Social Rapport & Pet Care
  { id: 'sit_chair_relaxed', kind: 'chair_seat', anchor: 'pelvis', seated: true, seatHeightM: 0.46, cycleSec: 3.6, defaultTransitionSec: 0.26, hands: [] },
  { id: 'sleep_in_bed', kind: 'bed_rest', anchor: 'pelvis', supine: true, bedHeightM: 0.52, cycleSec: 4.5, defaultTransitionSec: 0.28, hands: [] },
  { id: 'drink_mug_toast', kind: 'social_stance', anchor: 'feet', cycleSec: 2.4, defaultTransitionSec: 0.22, hands: ['hand.R'] },
  { id: 'play_lute_strum', kind: 'bardic_instrument', anchor: 'feet', cycleSec: 1.8, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'read_journal_book', kind: 'social_stance', anchor: 'feet', cycleSec: 3.0, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'warm_hands_by_fire', kind: 'social_stance', anchor: 'feet', cycleSec: 2.5, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'hold_lantern_patrol', kind: 'locomotion', anchor: 'feet', cycleSec: 1.6, defaultTransitionSec: 0.22, hands: ['hand.R'] },
  { id: 'social_wave_greeting', kind: 'social_stance', anchor: 'feet', cycleSec: 1.5, defaultTransitionSec: 0.20, hands: ['hand.R'] },
  { id: 'social_chat_gesture', kind: 'social_stance', anchor: 'feet', cycleSec: 2.2, defaultTransitionSec: 0.20, hands: ['hand.L', 'hand.R'] },
  { id: 'social_fold_arms_aloof', kind: 'social_stance', anchor: 'feet', cycleSec: 3.4, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'crouch_pet_and_feed_animal', kind: 'pet_livestock_care', anchor: 'feet', crouchDropM: 0.30, cycleSec: 2.2, defaultTransitionSec: 0.26, hands: ['hand.L', 'hand.R'] },

  // 31..36: Musical Instrument Performance Actions
  { id: 'playing_lute_pipa', kind: 'bardic_instrument', anchor: 'feet', cycleSec: 1.6, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'playing_flute_harmonica', kind: 'bardic_instrument', anchor: 'feet', cycleSec: 2.0, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'playing_fiddle_morin_bow', kind: 'bardic_instrument', anchor: 'feet', cycleSec: 1.4, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'playing_harp_glockenspiel', kind: 'bardic_instrument', anchor: 'feet', cycleSec: 1.8, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'blowing_hunting_horn_bagpipe', kind: 'bardic_instrument', anchor: 'feet', cycleSec: 2.4, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'tapping_tambourine_dance', kind: 'bardic_instrument', anchor: 'feet', cycleSec: 1.1, defaultTransitionSec: 0.20, hands: ['hand.L', 'hand.R'] },

  // 37..42: Artisan Mining, Metallurgy, Alchemy, Livestock & Banquet Dining
  { id: 'mining_pickaxe_overhead_strike', kind: 'mining_vein', anchor: 'feet', cycleSec: 1.3, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'pumping_furnace_bellows', kind: 'furnace_bellows', anchor: 'feet', cycleSec: 1.7, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'pouring_molten_crucible', kind: 'furnace_bellows', anchor: 'feet', cycleSec: 3.2, defaultTransitionSec: 0.26, hands: ['hand.L', 'hand.R'] },
  { id: 'grinding_alchemy_mortar_pestle', kind: 'alchemy_mortar', anchor: 'feet', cycleSec: 1.4, defaultTransitionSec: 0.22, hands: ['hand.L', 'hand.R'] },
  { id: 'shearing_livestock_crouch', kind: 'pet_livestock_care', anchor: 'feet', crouchDropM: 0.26, cycleSec: 1.8, defaultTransitionSec: 0.24, hands: ['hand.L', 'hand.R'] },
  { id: 'seated_table_dining_toast', kind: 'dining_seat', anchor: 'pelvis', seated: true, seatHeightM: 0.46, cycleSec: 2.8, defaultTransitionSec: 0.26, hands: ['hand.L', 'hand.R'] },
]);

export const CANONICAL_42_ACTION_SPECS = Object.freeze(
  Object.fromEntries(RAW_42_ACTION_SPECS.map((spec) => [spec.id, Object.freeze({ ...spec, hands: Object.freeze([...spec.hands]) })]))
);

export const CANONICAL_42_ACTION_IDS = Object.freeze(
  RAW_42_ACTION_SPECS.map((spec) => spec.id)
);

export const INTERACTION_ACTION_ALIASES = Object.freeze({
  // Locomotion & Mounted aliases
  idle: 'idle_breathing_look',
  stand: 'idle_breathing_look',
  walk: 'walk_natural_stride',
  move: 'walk_natural_stride',
  patrol: 'walk_natural_stride',
  run: 'sprint_lean_forward',
  sprint: 'sprint_lean_forward',
  sneak: 'sneak_crouch_prowl',
  crouch: 'sneak_crouch_prowl',
  rain_jog: 'rain_shield_head_jog',
  rain_run: 'rain_shield_head_jog',
  swim: 'swim_breaststroke',
  swimming: 'swim_breaststroke',
  row_boat: 'boat_row_oars',
  rowing: 'boat_row_oars',
  steer_ship: 'ship_steer_wheel',
  helm_steer: 'ship_steer_wheel',
  ride: 'sit_chair_relaxed',
  riding: 'sit_chair_relaxed',
  ride_mount: 'sit_chair_relaxed',
  ride_horse: 'sit_chair_relaxed',
  horse_riding: 'sit_chair_relaxed',
  mounted: 'sit_chair_relaxed',

  // Audit 2.4.1 disconnected caller IDs
  steering_ship_helm: 'ship_steer_wheel',
  feeding_pet_crouch: 'crouch_pet_and_feed_animal',
  admiring_new_outfit: 'social_chat_gesture',
  playing_harp_guzheng: 'playing_harp_glockenspiel',
  playing_frame_drum: 'tapping_tambourine_dance',
  playing_violin_fiddle: 'playing_fiddle_morin_bow',

  // Trades, Homestead & Shop aliases
  hammer_anvil: 'work_hammer_anvil',
  blacksmith: 'work_hammer_anvil',
  hoe_soil: 'work_hoe_soil',
  water_crops: 'work_water_crops',
  cast_fishing: 'work_cast_fishing_rod',
  reel_fishing: 'work_reel_fishing_rod',
  stir_pot: 'work_stir_iron_pot',
  cook_stir: 'work_stir_iron_pot',
  chop_wood: 'work_chop_firewood',
  chop_firewood: 'work_chop_firewood',
  sweep_floor: 'shop_sweep_floor',
  wipe_table: 'shop_wipe_table_counter',
  wipe_counter: 'shop_wipe_table_counter',
  carry_crate: 'carry_heavy_crate',
  abacus: 'tend_shop_abacus',
  shopkeeper_abacus: 'tend_shop_abacus',

  // Living, Social & Pet Care aliases
  sit: 'sit_chair_relaxed',
  sit_chair: 'sit_chair_relaxed',
  sleep: 'sleep_in_bed',
  sleeping: 'sleep_in_bed',
  drink_mug: 'drink_mug_toast',
  toast_mug: 'drink_mug_toast',
  play_lute: 'play_lute_strum',
  read_book: 'read_journal_book',
  warm_hands: 'warm_hands_by_fire',
  lantern_walk: 'hold_lantern_patrol',
  lantern_patrol: 'hold_lantern_patrol',
  wave_greeting: 'social_wave_greeting',
  chat_gesture: 'social_chat_gesture',
  fold_arms: 'social_fold_arms_aloof',
  pet_animal: 'crouch_pet_and_feed_animal',
  feed_animal: 'crouch_pet_and_feed_animal',
  npc_listening_applause: 'social_wave_greeting',

  // 12 Bardic Instrument playingPoseId & shorthand bindings
  strumming_lute_cradle: 'playing_lute_pipa',
  strumming_lute: 'playing_lute_pipa',
  play_pipa: 'playing_lute_pipa',
  upright_pipa_lunzhi: 'playing_lute_pipa',
  play_flute: 'playing_flute_harmonica',
  play_harmonica: 'playing_flute_harmonica',
  blowing_transverse_flute: 'playing_flute_harmonica',
  cupped_hands_harmonica: 'playing_flute_harmonica',
  play_fiddle: 'playing_fiddle_morin_bow',
  play_morin_khuur: 'playing_fiddle_morin_bow',
  bowing_morin_khuur: 'playing_fiddle_morin_bow',
  bowing_shoulder_fiddle: 'playing_fiddle_morin_bow',
  play_harp: 'playing_harp_glockenspiel',
  play_glockenspiel: 'playing_harp_glockenspiel',
  plucking_lap_harp: 'playing_harp_glockenspiel',
  striking_crystal_glockenspiel: 'playing_harp_glockenspiel',
  pumping_sailor_accordion: 'playing_harp_glockenspiel',
  blow_horn: 'blowing_hunting_horn_bagpipe',
  play_bagpipe: 'blowing_hunting_horn_bagpipe',
  squeezing_highland_bagpipe: 'blowing_hunting_horn_bagpipe',
  blowing_coiled_hunting_horn: 'blowing_hunting_horn_bagpipe',
  play_tambourine: 'tapping_tambourine_dance',
  tambourine_dance: 'tapping_tambourine_dance',
  shaking_striking_tambourine: 'tapping_tambourine_dance',

  // Artisan & Banquet aliases
  mine_ore: 'mining_pickaxe_overhead_strike',
  mining_strike: 'mining_pickaxe_overhead_strike',
  pump_bellows: 'pumping_furnace_bellows',
  pour_crucible: 'pouring_molten_crucible',
  grind_mortar: 'grinding_alchemy_mortar_pestle',
  alchemy_mortar: 'grinding_alchemy_mortar_pestle',
  shear_sheep: 'shearing_livestock_crouch',
  table_dining: 'seated_table_dining_toast',
  banquet_toast: 'seated_table_dining_toast',
});

const DEDICATED_POSE_VARIANTS = new Set([
  'admiring_new_outfit',
  'playing_harp_guzheng',
  'playing_frame_drum',
  'playing_violin_fiddle',
  'ride',
  'riding',
  'ride_mount',
  'ride_horse',
  'horse_riding',
  'mounted',
  'npc_listening_applause',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

/**
 * Resolves an action identifier against the authoritative 42-action catalog + alias map.
 * Unknown or empty action IDs NEVER silently fall back to idle_breathing_look.
 *
 * @param {string | { id?: string }} rawActionId
 * @returns {Readonly<{
 *   ok: boolean,
 *   code: string,
 *   errorCode?: string,
 *   cancelReason?: string,
 *   requestedActionId: string,
 *   canonicalActionId: string | null,
 *   poseVariantId: string | null,
 *   isAlias: boolean,
 *   spec: object | null,
 *   message?: string
 * }>}
 */
export function resolveCanonicalActionId(rawActionId) {
  let raw = '';
  if (typeof rawActionId === 'string') {
    raw = rawActionId;
  } else if (isPlainObject(rawActionId) && typeof rawActionId.id === 'string') {
    raw = rawActionId.id;
  }
  const key = raw.trim().toLowerCase();
  if (!key) {
    return Object.freeze({
      ok: false,
      code: 'UNKNOWN_ACTION_ID',
      errorCode: 'UNKNOWN_ACTION_ID',
      cancelReason: 'UNKNOWN_ACTION',
      requestedActionId: raw,
      canonicalActionId: null,
      poseVariantId: null,
      isAlias: false,
      spec: null,
      message: 'Action identifier must be a non-empty string',
    });
  }

  if (Object.prototype.hasOwnProperty.call(CANONICAL_42_ACTION_SPECS, key)) {
    return Object.freeze({
      ok: true,
      code: 'OK',
      requestedActionId: key,
      canonicalActionId: key,
      poseVariantId: key,
      isAlias: false,
      spec: CANONICAL_42_ACTION_SPECS[key],
    });
  }

  if (Object.prototype.hasOwnProperty.call(INTERACTION_ACTION_ALIASES, key)) {
    const canonicalId = INTERACTION_ACTION_ALIASES[key];
    return Object.freeze({
      ok: true,
      code: 'OK',
      requestedActionId: key,
      canonicalActionId: canonicalId,
      poseVariantId: DEDICATED_POSE_VARIANTS.has(key) ? key : canonicalId,
      isAlias: true,
      spec: CANONICAL_42_ACTION_SPECS[canonicalId],
    });
  }

  return Object.freeze({
    ok: false,
    code: 'UNKNOWN_ACTION_ID',
    errorCode: 'UNKNOWN_ACTION_ID',
    cancelReason: 'UNKNOWN_ACTION',
    requestedActionId: raw,
    canonicalActionId: null,
    poseVariantId: null,
    isAlias: false,
    spec: null,
    message: `Unknown or unregistered actionId "${raw}" is not in the 42-action catalog`,
  });
}

/**
 * Authoritative action dispatch adapter bridging interaction callers to
 * CharacterActionPoseBlender.transitionTo(nextActionId, optionsObject) and
 * persisting full poseClamp parameters across subsequent frame updates.
 *
 * Strictly normalizes legacy `(actionId, 0.22, params)` and modern `(actionId, options)`
 * signatures and explicitly rejects unregistered action IDs with `UNKNOWN_ACTION_ID`.
 *
 * @param {object | null} actorController
 * @param {string} actionId
 * @param {object | number} [optionsOrDuration={}]
 * @param {object | null} [legacyParams=null]
 */
export function dispatchActorActionTransition(
  actorController,
  actionId,
  optionsOrDuration = {},
  legacyParams = null
) {
  const resolved = resolveCanonicalActionId(actionId);
  if (!resolved.ok) {
    return resolved;
  }

  const rawOpts =
    typeof optionsOrDuration === 'number'
      ? {
          durationSec: optionsOrDuration,
          params: isPlainObject(legacyParams) ? legacyParams : {},
        }
      : isPlainObject(optionsOrDuration)
        ? optionsOrDuration
        : {};

  const defaultDur = resolved.spec?.defaultTransitionSec ?? DEFAULT_POSE_BLEND_DURATION_SEC;
  const durationSec = clamp(
    isFiniteNumber(rawOpts.durationSec) ? rawOpts.durationSec : defaultDur,
    0.15,
    0.35
  );

  const mergedParams = {
    ...(isPlainObject(rawOpts.params) ? rawOpts.params : {}),
    ...(isPlainObject(legacyParams) ? legacyParams : {}),
    canonicalActionId: resolved.canonicalActionId,
    poseVariantId: resolved.poseVariantId,
  };
  if (rawOpts.enableLifeProps !== undefined) {
    mergedParams.enableLifeProps = Boolean(rawOpts.enableLifeProps);
  }
  if (isPlainObject(rawOpts.poseClamp)) {
    mergedParams.poseClamp = { ...rawOpts.poseClamp };
  }

  const normalizedOptions = {
    durationSec,
    params: mergedParams,
    strict: false,
    forceRestart: Boolean(rawOpts.forceRestart),
  };

  if (!actorController || typeof actorController !== 'object') {
    return Object.freeze({
      ok: true,
      code: 'OK',
      actionId: resolved.canonicalActionId,
      canonicalActionId: resolved.canonicalActionId,
      requestedActionId: resolved.requestedActionId,
      poseVariantId: resolved.poseVariantId,
      durationSec,
      dispatchedToController: false,
      params: Object.freeze({ ...mergedParams }),
    });
  }

  const blender =
    typeof actorController.transitionTo === 'function'
      ? actorController
      : typeof actorController.poseBlender?.transitionTo === 'function'
        ? actorController.poseBlender
        : typeof actorController.blender?.transitionTo === 'function'
          ? actorController.blender
          : typeof actorController.userData?.poseBlender?.transitionTo === 'function'
            ? actorController.userData.poseBlender
            : null;

  try {
    if (blender) {
      // Pass requestedActionId when it is a dedicated pose variant, else canonicalActionId
      const targetId =
        resolved.poseVariantId && DEDICATED_POSE_VARIANTS.has(resolved.poseVariantId)
          ? resolved.poseVariantId
          : resolved.canonicalActionId;
      const controllerRes = blender.transitionTo(targetId, normalizedOptions);
      if (isPlainObject(controllerRes) && controllerRes.ok === false) {
        return Object.freeze({
          ok: false,
          code: controllerRes.code || controllerRes.errorCode || 'UNKNOWN_ACTION_ID',
          errorCode: controllerRes.errorCode || controllerRes.code || 'UNKNOWN_ACTION_ID',
          cancelReason: 'UNKNOWN_ACTION',
          requestedActionId: resolved.requestedActionId,
          canonicalActionId: null,
          poseVariantId: null,
          message: controllerRes.message || 'Controller rejected action transition',
        });
      }
      blender._activeInteractionParams = { ...mergedParams };
    } else if (typeof actorController.setActionState === 'function') {
      actorController.setActionState(resolved.canonicalActionId, normalizedOptions);
    }

    actorController.activeActionId = resolved.canonicalActionId;
    actorController.activePoseVariantId = resolved.poseVariantId;
    actorController.activeActionParams = { ...mergedParams };

    return Object.freeze({
      ok: true,
      code: 'OK',
      actionId: resolved.canonicalActionId,
      canonicalActionId: resolved.canonicalActionId,
      requestedActionId: resolved.requestedActionId,
      poseVariantId: resolved.poseVariantId,
      durationSec,
      dispatchedToController: true,
      params: Object.freeze({ ...mergedParams }),
    });
  } catch (err) {
    return Object.freeze({
      ok: false,
      code: err?.code || 'TRANSITION_EXCEPTION',
      errorCode: err?.errorCode || err?.code || 'TRANSITION_EXCEPTION',
      cancelReason: 'UNKNOWN_ACTION',
      requestedActionId: resolved.requestedActionId,
      canonicalActionId: null,
      poseVariantId: null,
      message: err instanceof Error ? err.message : String(err),
    });
  }
}

// ============================================================================
// 2. Pure SE(3) Rigid Matrix, Quaternion & Analytical Two-Bone IK Math
// ============================================================================

export function createIdentityMat4() {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ];
}

export function isValidFiniteMat4(m) {
  if (!Array.isArray(m) && !(m instanceof Float32Array) && !(m instanceof Float64Array)) {
    return false;
  }
  if (m.length !== 16) return false;
  for (let i = 0; i < 16; i += 1) {
    if (!Number.isFinite(m[i])) return false;
  }
  return Math.abs(m[15] - 1) < 1e-4;
}

export function normalizeQuat(q) {
  if (!isPlainObject(q)) return { x: 0, y: 0, z: 0, w: 1 };
  const x = Number(q.x) || 0;
  const y = Number(q.y) || 0;
  const z = Number(q.z) || 0;
  const w = q.w !== undefined ? Number(q.w) : 1;
  const len = Math.hypot(x, y, z, w);
  if (!Number.isFinite(len) || len < 1e-12) {
    return { x: 0, y: 0, z: 0, w: 1 };
  }
  return { x: x / len, y: y / len, z: z / len, w: w / len };
}

export function quatFromYaw(yawRad) {
  const half = (Number(yawRad) || 0) * 0.5;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
}

export function quatFromEulerXYZ(rx, ry, rz) {
  const c1 = Math.cos((Number(rx) || 0) * 0.5);
  const c2 = Math.cos((Number(ry) || 0) * 0.5);
  const c3 = Math.cos((Number(rz) || 0) * 0.5);
  const s1 = Math.sin((Number(rx) || 0) * 0.5);
  const s2 = Math.sin((Number(ry) || 0) * 0.5);
  const s3 = Math.sin((Number(rz) || 0) * 0.5);

  return normalizeQuat({
    x: s1 * c2 * c3 + c1 * s2 * s3,
    y: c1 * s2 * c3 - s1 * c2 * s3,
    z: c1 * c2 * s3 + s1 * s2 * c3,
    w: c1 * c2 * c3 - s1 * s2 * s3,
  });
}

export function slerpQuat(qa, qb, t) {
  const u = clamp(Number(t) || 0, 0, 1);
  const a = normalizeQuat(qa);
  let b = normalizeQuat(qb);
  let dot = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;
  if (dot < 0) {
    dot = -dot;
    b = { x: -b.x, y: -b.y, z: -b.z, w: -b.w };
  }
  if (dot > 0.9995) {
    return normalizeQuat({
      x: a.x + (b.x - a.x) * u,
      y: a.y + (b.y - a.y) * u,
      z: a.z + (b.z - a.z) * u,
      w: a.w + (b.w - a.w) * u,
    });
  }
  const theta0 = Math.acos(clamp(dot, -1, 1));
  const theta = theta0 * u;
  const sinTheta = Math.sin(theta);
  const sinTheta0 = Math.sin(theta0);
  const s0 = Math.cos(theta) - (dot * sinTheta) / sinTheta0;
  const s1 = sinTheta / sinTheta0;
  return normalizeQuat({
    x: s0 * a.x + s1 * b.x,
    y: s0 * a.y + s1 * b.y,
    z: s0 * a.z + s1 * b.z,
    w: s0 * a.w + s1 * b.w,
  });
}

export function composeRigidMat4(position = { x: 0, y: 0, z: 0 }, rotation = { x: 0, y: 0, z: 0, w: 1 }) {
  const q = normalizeQuat(rotation);
  const x2 = q.x + q.x;
  const y2 = q.y + q.y;
  const z2 = q.z + q.z;
  const xx = q.x * x2;
  const xy = q.x * y2;
  const xz = q.x * z2;
  const yy = q.y * y2;
  const yz = q.y * z2;
  const zz = q.z * z2;
  const wx = q.w * x2;
  const wy = q.w * y2;
  const wz = q.w * z2;

  const px = isFiniteNumber(position?.x) ? position.x : 0;
  const py = isFiniteNumber(position?.y) ? position.y : 0;
  const pz = isFiniteNumber(position?.z) ? position.z : 0;

  return [
    1 - (yy + zz), xy + wz, xz - wy, 0,
    xy - wz, 1 - (xx + zz), yz + wx, 0,
    xz + wy, yz - wx, 1 - (xx + yy), 0,
    px, py, pz, 1,
  ];
}

/**
 * Orthonormalizes any 4x4 affine matrix into a pure right-handed SE(3) rigid transform
 * (det(R) = +1, zero shear, unit scale) via Gram-Schmidt.
 */
export function extractRigidSE3Mat4(m) {
  if (!m || m.length !== 16) return createIdentityMat4();

  let x0 = Number(m[0]) || 0;
  let x1 = Number(m[1]) || 0;
  let x2 = Number(m[2]) || 0;
  const xLen = Math.hypot(x0, x1, x2);
  if (xLen < 1e-9) {
    x0 = 1;
    x1 = 0;
    x2 = 0;
  } else {
    x0 /= xLen;
    x1 /= xLen;
    x2 /= xLen;
  }

  let y0 = Number(m[4]) || 0;
  let y1 = Number(m[5]) || 0;
  let y2 = Number(m[6]) || 0;
  const dotXY = x0 * y0 + x1 * y1 + x2 * y2;
  y0 -= dotXY * x0;
  y1 -= dotXY * x1;
  y2 -= dotXY * x2;
  const yLen = Math.hypot(y0, y1, y2);
  if (yLen < 1e-9) {
    if (Math.abs(x1) < 0.9) {
      y0 = -x1 * x0;
      y1 = 1 - x1 * x1;
      y2 = -x1 * x2;
    } else {
      y0 = 1 - x0 * x0;
      y1 = -x0 * x1;
      y2 = -x0 * x2;
    }
    const nLen = Math.hypot(y0, y1, y2) || 1;
    y0 /= nLen;
    y1 /= nLen;
    y2 /= nLen;
  } else {
    y0 /= yLen;
    y1 /= yLen;
    y2 /= yLen;
  }

  // z = x cross y guarantees right-handed det = +1
  const z0 = x1 * y2 - x2 * y1;
  const z1 = x2 * y0 - x0 * y2;
  const z2 = x0 * y1 - x1 * y0;

  const tx = isFiniteNumber(m[12]) ? m[12] : 0;
  const ty = isFiniteNumber(m[13]) ? m[13] : 0;
  const tz = isFiniteNumber(m[14]) ? m[14] : 0;

  return [
    x0, x1, x2, 0,
    y0, y1, y2, 0,
    z0, z1, z2, 0,
    tx, ty, tz, 1,
  ];
}

export function invertRigidMat4(m) {
  const r = extractRigidSE3Mat4(m);
  const r00 = r[0], r10 = r[1], r20 = r[2];
  const r01 = r[4], r11 = r[5], r21 = r[6];
  const r02 = r[8], r12 = r[9], r22 = r[10];
  const tx = r[12], ty = r[13], tz = r[14];

  // R^T * (-t)
  const itx = -(r00 * tx + r10 * ty + r20 * tz);
  const ity = -(r01 * tx + r11 * ty + r21 * tz);
  const itz = -(r02 * tx + r12 * ty + r22 * tz);

  return [
    r00, r01, r02, 0,
    r10, r11, r12, 0,
    r20, r21, r22, 0,
    itx, ity, itz, 1,
  ];
}

export function multiplyMat4(a, b) {
  const out = new Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

export function transformPointMat4(m, pt) {
  const x = Number(pt?.x) || 0;
  const y = Number(pt?.y) || 0;
  const z = Number(pt?.z) || 0;
  return {
    x: m[0] * x + m[4] * y + m[8] * z + m[12],
    y: m[1] * x + m[5] * y + m[9] * z + m[13],
    z: m[2] * x + m[6] * y + m[10] * z + m[14],
  };
}

export function extractPositionFromMat4(m) {
  return {
    x: Number(m?.[12]) || 0,
    y: Number(m?.[13]) || 0,
    z: Number(m?.[14]) || 0,
  };
}

export function extractYawFromMat4(m) {
  // Forward axis is +Z = column 2: (m[8], m[9], m[10])
  return Math.atan2(Number(m?.[8]) || 0, Number(m?.[10]) || 1);
}

export function socketTransformToMat4(xf) {
  if (Array.isArray(xf) && xf.length === 16) {
    return extractRigidSE3Mat4(xf);
  }
  if (isPlainObject(xf)) {
    if (Array.isArray(xf.localMatrix) && xf.localMatrix.length === 16) {
      return extractRigidSE3Mat4(xf.localMatrix);
    }
    const pos = isPlainObject(xf.position)
      ? xf.position
      : isPlainObject(xf.offset)
        ? xf.offset
        : { x: Number(xf.x) || 0, y: Number(xf.y) || 0, z: Number(xf.z) || 0 };
    let rot = { x: 0, y: 0, z: 0, w: 1 };
    if (isPlainObject(xf.rotation) && 'w' in xf.rotation) {
      rot = normalizeQuat(xf.rotation);
    } else if (isPlainObject(xf.rotationEuler)) {
      rot = quatFromEulerXYZ(xf.rotationEuler.x, xf.rotationEuler.y, xf.rotationEuler.z);
    } else if (isFiniteNumber(xf.yaw)) {
      rot = quatFromYaw(xf.yaw);
    }
    return composeRigidMat4(pos, rot);
  }
  return createIdentityMat4();
}

function normalizeVec3(v, fallback = { x: 0, y: 1, z: 0 }) {
  const len = Math.hypot(v.x, v.y, v.z);
  if (!Number.isFinite(len) || len < 1e-9) return { ...fallback };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function crossVec3(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function dotVec3(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function distVec3(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function buildBoneMat4FromSegment(origin, target, upHint = { x: 0, y: 0, z: 1 }) {
  // Bone local -Y points down the limb segment (or +Z forward), keeping det = +1
  const dir = normalizeVec3(
    { x: target.x - origin.x, y: target.y - origin.y, z: target.z - origin.z },
    { x: 0, y: -1, z: 0 }
  );
  const negY = { x: -dir.x, y: -dir.y, z: -dir.z };
  let xAxis = crossVec3(negY, upHint);
  if (Math.hypot(xAxis.x, xAxis.y, xAxis.z) < 1e-6) {
    xAxis = crossVec3(negY, { x: 1, y: 0, z: 0 });
  }
  if (Math.hypot(xAxis.x, xAxis.y, xAxis.z) < 1e-6) {
    xAxis = crossVec3(negY, { x: 0, y: 1, z: 0 });
  }
  xAxis = normalizeVec3(xAxis, { x: 1, y: 0, z: 0 });
  const zAxis = normalizeVec3(crossVec3(xAxis, negY), { x: 0, y: 0, z: 1 });
  return [
    xAxis.x, xAxis.y, xAxis.z, 0,
    negY.x, negY.y, negY.z, 0,
    zAxis.x, zAxis.y, zAxis.z, 0,
    origin.x, origin.y, origin.z, 1,
  ];
}

/**
 * Exact analytical two-bone limb solver (Law of Cosines) with singularity-free pole
 * fallback. Guarantees zero NaN and exact endpoint contact whenever target distance D
 * lies within [|L1 - L2|, L1 + L2].
 */
export function solveAnalyticalTwoBoneLimb(shoulderPos, targetPos, upperLen, lowerLen, poleDir) {
  const L1 = Math.max(0.05, Number(upperLen) || 0.29);
  const L2 = Math.max(0.05, Number(lowerLen) || 0.29);
  const dx = targetPos.x - shoulderPos.x;
  const dy = targetPos.y - shoulderPos.y;
  const dz = targetPos.z - shoulderPos.z;
  const rawDist = Math.hypot(dx, dy, dz);

  const minReach = Math.abs(L1 - L2) + 1e-4;
  const maxReach = L1 + L2 - 1e-4;
  const clampedDist = clamp(rawDist, minReach, maxReach);

  const u = normalizeVec3({ x: dx, y: dy, z: dz }, { x: 0, y: -1, z: 0 });
  const pHint = normalizeVec3(poleDir || { x: 0, y: -0.5, z: -0.86 }, { x: 0, y: 0, z: -1 });

  let ortho = {
    x: pHint.x - dotVec3(pHint, u) * u.x,
    y: pHint.y - dotVec3(pHint, u) * u.y,
    z: pHint.z - dotVec3(pHint, u) * u.z,
  };
  if (Math.hypot(ortho.x, ortho.y, ortho.z) < 1e-6) {
    const alt = Math.abs(u.x) < 0.8 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
    ortho = crossVec3(u, alt);
  }
  const bendAxis = normalizeVec3(ortho, { x: 0, y: 0, z: -1 });

  const cosAlpha = clamp(
    (L1 * L1 + clampedDist * clampedDist - L2 * L2) / (2 * L1 * clampedDist),
    -1,
    1
  );
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  const elbowPos = {
    x: shoulderPos.x + L1 * (cosAlpha * u.x + sinAlpha * bendAxis.x),
    y: shoulderPos.y + L1 * (cosAlpha * u.y + sinAlpha * bendAxis.y),
    z: shoulderPos.z + L1 * (cosAlpha * u.z + sinAlpha * bendAxis.z),
  };

  const forearmDir = normalizeVec3(
    {
      x: targetPos.x - elbowPos.x,
      y: targetPos.y - elbowPos.y,
      z: targetPos.z - elbowPos.z,
    },
    u
  );

  const handPos = {
    x: elbowPos.x + L2 * forearmDir.x,
    y: elbowPos.y + L2 * forearmDir.y,
    z: elbowPos.z + L2 * forearmDir.z,
  };

  const upperMat = buildBoneMat4FromSegment(shoulderPos, elbowPos, bendAxis);
  const lowerMat = buildBoneMat4FromSegment(elbowPos, handPos, bendAxis);
  const handMat = composeRigidMat4(handPos, quatFromYaw(Math.atan2(forearmDir.x, forearmDir.z)));

  return {
    shoulderPos,
    elbowPos,
    handPos,
    upperMat,
    lowerMat,
    handMat,
    contactErrorMeters: distVec3(handPos, targetPos),
    wasReachClamped: rawDist > maxReach || rawDist < minReach,
  };
}

// ============================================================================
// 3. Height-Adaptive Contact Pose Solver (42 Actions x [0.88, 1.00, 1.14] <= 0.02m)
// ============================================================================

/**
 * Computes canonical world-space interaction targets and solves a complete,
 * height-adaptive SE(3) articulated skeleton pose (`heightScale` in `[0.88, 1.14]`)
 * satisfying `W_actor = W_entity * L_contact * L_actorAnchor^-1` with pelvis/feet/hand
 * contact errors strictly <= 0.02m (2cm) and zero NaN matrices.
 *
 * @param {object} params
 * @param {string} params.actionId
 * @param {number} [params.heightScale=1.0]
 * @param {number} [params.phase01=0] Normalized phase in [0, 1]
 * @param {number} [params.timeSec] Optional absolute time in seconds
 * @param {number[] | object} [params.entityWorldMatrix] 4x4 entity world matrix
 * @param {object | number[]} [params.contactLocal] Socket contact transform relative to entity
 * @param {Record<string, object | number[]>} [params.handTargetsLocal] Optional explicit hand targets relative to entity
 * @param {Record<string, object | number[]>} [params.footTargetsLocal] Optional explicit foot targets (e.g. mount stirrups)
 * @param {object} [params.bodyProfile] Optional Character BodyProfile in meters
 */
export function solveHeightAdaptiveContactPose(params = {}) {
  const reg = resolveCanonicalActionId(params.actionId);
  if (!reg.ok) {
    return {
      ok: false,
      code: reg.code,
      errorCode: reg.errorCode,
      message: reg.message,
    };
  }

  const spec = reg.spec;
  const poseVariantId = reg.poseVariantId;
  const s = clamp(
    isFiniteNumber(params.heightScale) ? params.heightScale : HEIGHT_SCALE_DEFAULT,
    HEIGHT_SCALE_MIN,
    HEIGHT_SCALE_MAX
  );

  const baseStature = isFiniteNumber(params.bodyProfile?.stature) ? params.bodyProfile.stature : 1.75;
  const scaleRatio = (baseStature / 1.75) * s;

  const hipHeightStanding = 0.86 * scaleRatio;
  const spineLen = 0.24 * scaleRatio;
  const chestLen = 0.24 * scaleRatio;
  const neckHeight = 0.14 * scaleRatio;
  const shoulderHalfWidth = 0.21 * scaleRatio;
  const hipHalfWidth = 0.105 * scaleRatio;
  const upperArmLen = 0.295 * scaleRatio;
  const lowerArmLen = 0.285 * scaleRatio;
  const thighLen = 0.43 * scaleRatio;
  const shinLen = 0.43 * scaleRatio;

  const phase01 = isFiniteNumber(params.phase01)
    ? clamp(params.phase01, 0, 1)
    : isFiniteNumber(params.timeSec)
      ? (((params.timeSec / spec.cycleSec) % 1) + 1) % 1
      : 0;
  const angle = phase01 * Math.PI * 2;

  const entityWorld = params.entityWorldMatrix
    ? extractRigidSE3Mat4(params.entityWorldMatrix)
    : createIdentityMat4();

  const isMountRiding =
    poseVariantId === 'ride' ||
    poseVariantId === 'riding' ||
    poseVariantId === 'ride_mount' ||
    poseVariantId === 'ride_horse' ||
    poseVariantId === 'horse_riding' ||
    poseVariantId === 'mounted' ||
    params.isMountSaddle === true;

  // Default contact local frame on the target entity if not explicitly supplied
  let defaultContactY = 0;
  if (isMountRiding) {
    defaultContactY = isFiniteNumber(params.saddleHeightM) ? params.saddleHeightM : 1.18;
  } else if (spec.seated) {
    defaultContactY = spec.seatHeightM ?? 0.46;
  } else if (spec.supine) {
    defaultContactY = spec.bedHeightM ?? 0.52;
  }

  const contactLocalMat = params.contactLocal
    ? socketTransformToMat4(params.contactLocal)
    : composeRigidMat4({ x: 0, y: defaultContactY, z: 0 }, { x: 0, y: 0, z: 0, w: 1 });

  const contactWorldMat = multiplyMat4(entityWorld, contactLocalMat);
  const contactWorldPos = extractPositionFromMat4(contactWorldMat);
  const contactYaw = extractYawFromMat4(contactWorldMat);

  const fwdX = Math.sin(contactYaw);
  const fwdZ = Math.cos(contactYaw);
  const rightX = Math.cos(contactYaw);
  const rightZ = -Math.sin(contactYaw);

  const localToWorld = (lx, ly, lz) => ({
    x: contactWorldPos.x + rightX * lx + fwdX * lz,
    y: contactWorldPos.y + ly,
    z: contactWorldPos.z + rightZ * lx + fwdZ * lz,
  });

  // Determine calibrated actor anchor in actor-local space (L_actorAnchor)
  let actorAnchorLocalPos;
  let pelvisWorldPos;
  let actorRootWorldPos;
  let torsoPitchRad = 0;
  let torsoYawRad = 0;

  // Build canonical hand targets (either from explicit handTargetsLocal on entity or action kinematics)
  const resolvedHandTargetsWorld = {};
  const explicitHandTargets = isPlainObject(params.handTargetsLocal) ? params.handTargetsLocal : null;

  if (explicitHandTargets) {
    for (const [handKey, hXf] of Object.entries(explicitHandTargets)) {
      if (hXf) {
        const hMat = multiplyMat4(entityWorld, socketTransformToMat4(hXf));
        resolvedHandTargetsWorld[handKey] = extractPositionFromMat4(hMat);
      }
    }
  }

  if (spec.supine) {
    // sleep_in_bed: horizontal supine alignment with pelvis, torso, and head resting on mattress
    const breathLift = Math.sin(angle) * 0.004;
    actorAnchorLocalPos = { x: 0, y: 0.09 * scaleRatio, z: 0 };
    pelvisWorldPos = {
      x: contactWorldPos.x,
      y: contactWorldPos.y + breathLift,
      z: contactWorldPos.z,
    };
    actorRootWorldPos = {
      x: contactWorldPos.x - fwdX * hipHeightStanding,
      y: contactWorldPos.y - actorAnchorLocalPos.y,
      z: contactWorldPos.z - fwdZ * hipHeightStanding,
    };
    torsoPitchRad = -Math.PI * 0.5;
  } else if (spec.seated || isMountRiding) {
    // Seated chair / banquet dining / boat oars / mount saddle:
    // Pelvis contact bottom sits cleanly on contactWorldPos (<= 2mm delta)
    const seatedIschialOffset = 0.06 * scaleRatio;
    actorAnchorLocalPos = { x: 0, y: hipHeightStanding - seatedIschialOffset, z: 0 };
    pelvisWorldPos = {
      x: contactWorldPos.x,
      y: contactWorldPos.y + seatedIschialOffset,
      z: contactWorldPos.z,
    };
    actorRootWorldPos = {
      x: contactWorldPos.x,
      y: contactWorldPos.y - actorAnchorLocalPos.y,
      z: contactWorldPos.z,
    };
    torsoPitchRad = isMountRiding ? 0.06 : spec.id === 'boat_row_oars' ? Math.sin(angle) * 0.18 : 0.03;

    if (!explicitHandTargets) {
      if (isMountRiding) {
        resolvedHandTargetsWorld['hand.L'] = localToWorld(-0.11 * scaleRatio, 0.30 * scaleRatio, 0.28 * scaleRatio);
        resolvedHandTargetsWorld['hand.R'] = localToWorld(0.11 * scaleRatio, 0.30 * scaleRatio, 0.28 * scaleRatio);
      } else if (spec.id === 'seated_table_dining_toast') {
        const toastLift = (0.5 + 0.5 * Math.sin(angle)) * 0.08 * scaleRatio;
        resolvedHandTargetsWorld['hand.L'] = localToWorld(-0.16 * scaleRatio, 0.30 + toastLift, 0.32 * scaleRatio);
        resolvedHandTargetsWorld['hand.R'] = localToWorld(0.16 * scaleRatio, 0.30, 0.32 * scaleRatio);
      } else if (spec.id === 'boat_row_oars') {
        const strokeZ = Math.cos(angle) * 0.14 * scaleRatio;
        const strokeY = Math.sin(angle) * 0.05 * scaleRatio;
        resolvedHandTargetsWorld['hand.L'] = localToWorld(-0.22 * scaleRatio, 0.26 * scaleRatio + strokeY, (0.28 + strokeZ) * scaleRatio);
        resolvedHandTargetsWorld['hand.R'] = localToWorld(0.22 * scaleRatio, 0.26 * scaleRatio + strokeY, (0.28 + strokeZ) * scaleRatio);
      }
    }
  } else {
    // Grounded standing / crouching / workstation / musical actions: feet grounded at contactWorldPos.y
    const baseCrouch = (spec.crouchDropM ?? 0) * scaleRatio;
    const breathBob = Math.sin(angle) * 0.004 * scaleRatio;
    actorAnchorLocalPos = { x: 0, y: 0, z: 0 };

    // Generate workstation/instrument/tool contact targets if not explicitly passed
    if (!explicitHandTargets && spec.hands.length > 0) {
      const workY =
        spec.kind === 'ship_helm'
          ? 0.96
          : spec.kind === 'workbench_anvil' || spec.kind === 'shop_counter' || spec.kind === 'alchemy_mortar'
            ? 0.84
            : spec.kind === 'furnace_bellows'
              ? 0.78
              : spec.kind === 'mining_vein'
                ? 0.82
                : spec.kind === 'pet_livestock_care'
                  ? 0.44
                  : spec.kind === 'bardic_instrument'
                    ? (spec.id === 'playing_flute_harmonica' || spec.id === 'blowing_hunting_horn_bagpipe'
                        ? 1.34 * scaleRatio
                        : 1.06 * scaleRatio)
                    : 0.92 * scaleRatio;

      const workZ =
        spec.kind === 'bardic_instrument'
          ? 0.24 * scaleRatio
          : spec.kind === 'social_stance' || spec.kind === 'locomotion'
            ? 0.26 * scaleRatio
            : 0.34;

      const osc = Math.sin(angle) * 0.04 * scaleRatio;
      if (spec.hands.includes('hand.L')) {
        resolvedHandTargetsWorld['hand.L'] = localToWorld(-0.14 * scaleRatio, workY + osc * 0.5, workZ);
      }
      if (spec.hands.includes('hand.R')) {
        resolvedHandTargetsWorld['hand.R'] = localToWorld(0.14 * scaleRatio, workY - osc * 0.5, workZ);
      }
    }

    // Adaptive torso lean & root stand-off adjustment so short (0.88) & tall (1.14) builds
    // always keep world hand targets strictly inside comfortable two-bone arm reach!
    let standoffShiftZ = 0;
    let adaptiveCrouch = baseCrouch;
    torsoPitchRad = baseCrouch > 0.15 ? 0.24 : 0.06;

    const handKeys = Object.keys(resolvedHandTargetsWorld);
    if (handKeys.length > 0) {
      const maxComfortReach = 0.94 * (upperArmLen + lowerArmLen);
      const estShoulderY = contactWorldPos.y + hipHeightStanding - adaptiveCrouch + spineLen + chestLen;

      let avgTargetY = 0;
      let avgTargetLocalZ = 0;
      for (const hk of handKeys) {
        const tp = resolvedHandTargetsWorld[hk];
        avgTargetY += tp.y;
        const dx = tp.x - contactWorldPos.x;
        const dz = tp.z - contactWorldPos.z;
        avgTargetLocalZ += dx * fwdX + dz * fwdZ;
      }
      avgTargetY /= handKeys.length;
      avgTargetLocalZ /= handKeys.length;

      // Adjust vertical crouch or forward lean if target is low (e.g., tall 1.14 character on low pet/mortar/furnace)
      if (estShoulderY - avgTargetY > maxComfortReach * 0.72) {
        const neededDrop = estShoulderY - avgTargetY - maxComfortReach * 0.66;
        adaptiveCrouch = clamp(adaptiveCrouch + neededDrop * 0.65, 0, 0.38 * scaleRatio);
        torsoPitchRad = clamp(torsoPitchRad + 0.22, -0.3, 0.58);
      }

      // Adjust horizontal root stand-off along forward axis if target is beyond short (0.88) arm reach
      const torsoLeanZ = Math.sin(torsoPitchRad) * (spineLen + chestLen);
      const shoulderZFromContact = standoffShiftZ + torsoLeanZ;
      const horizGap = avgTargetLocalZ - shoulderZFromContact;
      const vertGap = avgTargetY - (contactWorldPos.y + hipHeightStanding - adaptiveCrouch + Math.cos(torsoPitchRad) * (spineLen + chestLen));
      const estDist = Math.hypot(horizGap, vertGap);
      if (estDist > maxComfortReach * 0.88) {
        const pullCloser = estDist - maxComfortReach * 0.80;
        standoffShiftZ += (horizGap >= 0 ? 1 : -1) * pullCloser;
      }
    }

    actorRootWorldPos = {
      x: contactWorldPos.x + fwdX * standoffShiftZ,
      y: contactWorldPos.y,
      z: contactWorldPos.z + fwdZ * standoffShiftZ,
    };
    pelvisWorldPos = {
      x: actorRootWorldPos.x,
      y: actorRootWorldPos.y + hipHeightStanding - adaptiveCrouch + breathBob,
      z: actorRootWorldPos.z,
    };
  }

  // Compute W_actor = W_entity * L_contact * L_actorAnchor^-1
  const actorAnchorMat = composeRigidMat4(actorAnchorLocalPos, { x: 0, y: 0, z: 0, w: 1 });
  const formulaActorWorldMat = multiplyMat4(contactWorldMat, invertRigidMat4(actorAnchorMat));
  const actorWorldMat = composeRigidMat4(actorRootWorldPos, quatFromYaw(contactYaw));

  // Spine, Chest, Neck, Head world transforms
  const spineDirY = spec.supine ? 0 : Math.cos(torsoPitchRad);
  const spineDirZ = spec.supine ? 1 : Math.sin(torsoPitchRad);

  const spineWorldPos = {
    x: pelvisWorldPos.x + fwdX * spineDirZ * spineLen * 0.5,
    y: pelvisWorldPos.y + spineDirY * spineLen * 0.5,
    z: pelvisWorldPos.z + fwdZ * spineDirZ * spineLen * 0.5,
  };
  const chestWorldPos = {
    x: pelvisWorldPos.x + fwdX * spineDirZ * (spineLen + chestLen * 0.85),
    y: pelvisWorldPos.y + spineDirY * (spineLen + chestLen * 0.85),
    z: pelvisWorldPos.z + fwdZ * spineDirZ * (spineLen + chestLen * 0.85),
  };
  const headWorldPos = {
    x: chestWorldPos.x + fwdX * spineDirZ * neckHeight,
    y: chestWorldPos.y + (spec.supine ? 0.03 * scaleRatio : neckHeight),
    z: chestWorldPos.z + fwdZ * spineDirZ * neckHeight,
  };

  const torsoRot = quatFromEulerXYZ(torsoPitchRad, contactYaw + torsoYawRad, 0);
  const pelvisMat = composeRigidMat4(pelvisWorldPos, torsoRot);
  const spineMat = composeRigidMat4(spineWorldPos, torsoRot);
  const chestMat = composeRigidMat4(chestWorldPos, torsoRot);
  const headMat = composeRigidMat4(headWorldPos, torsoRot);

  // Shoulders & Two-Bone Analytical Arm IK
  const shoulderLPos = {
    x: chestWorldPos.x - rightX * shoulderHalfWidth,
    y: chestWorldPos.y,
    z: chestWorldPos.z - rightZ * shoulderHalfWidth,
  };
  const shoulderRPos = {
    x: chestWorldPos.x + rightX * shoulderHalfWidth,
    y: chestWorldPos.y,
    z: chestWorldPos.z + rightZ * shoulderHalfWidth,
  };

  const defaultHandLTarget =
    resolvedHandTargetsWorld['hand.L'] ||
    (spec.supine
      ? {
          x: pelvisWorldPos.x - rightX * (shoulderHalfWidth * 1.05),
          y: pelvisWorldPos.y + 0.02 * scaleRatio,
          z: pelvisWorldPos.z,
        }
      : {
          x: shoulderLPos.x + fwdX * (0.08 + Math.sin(angle) * 0.06) * scaleRatio,
          y: shoulderLPos.y - (upperArmLen + lowerArmLen) * 0.82,
          z: shoulderLPos.z + fwdZ * (0.08 + Math.sin(angle) * 0.06) * scaleRatio,
        });

  const defaultHandRTarget =
    resolvedHandTargetsWorld['hand.R'] ||
    (spec.supine
      ? {
          x: pelvisWorldPos.x + rightX * (shoulderHalfWidth * 1.05),
          y: pelvisWorldPos.y + 0.02 * scaleRatio,
          z: pelvisWorldPos.z,
        }
      : {
          x: shoulderRPos.x + fwdX * (0.08 - Math.sin(angle) * 0.06) * scaleRatio,
          y: shoulderRPos.y - (upperArmLen + lowerArmLen) * 0.82,
          z: shoulderRPos.z + fwdZ * (0.08 - Math.sin(angle) * 0.06) * scaleRatio,
        });

  const poleL = {
    x: -rightX * 0.45 - fwdX * 0.75,
    y: -0.48,
    z: -rightZ * 0.45 - fwdZ * 0.75,
  };
  const poleR = {
    x: rightX * 0.45 - fwdX * 0.75,
    y: -0.48,
    z: rightZ * 0.45 - fwdZ * 0.75,
  };

  const armL = solveAnalyticalTwoBoneLimb(shoulderLPos, defaultHandLTarget, upperArmLen, lowerArmLen, poleL);
  const armR = solveAnalyticalTwoBoneLimb(shoulderRPos, defaultHandRTarget, upperArmLen, lowerArmLen, poleR);

  // Hips & Two-Bone Analytical Leg IK (grounded feet, stirrups, seated floor, or supine bed)
  const hipLPos = {
    x: pelvisWorldPos.x - rightX * hipHalfWidth,
    y: pelvisWorldPos.y,
    z: pelvisWorldPos.z - rightZ * hipHalfWidth,
  };
  const hipRPos = {
    x: pelvisWorldPos.x + rightX * hipHalfWidth,
    y: pelvisWorldPos.y,
    z: pelvisWorldPos.z + rightZ * hipHalfWidth,
  };

  const explicitFootTargets = isPlainObject(params.footTargetsLocal) ? params.footTargetsLocal : null;
  let footLTarget;
  let footRTarget;

  if (explicitFootTargets?.['foot.L'] && explicitFootTargets?.['foot.R']) {
    footLTarget = extractPositionFromMat4(multiplyMat4(entityWorld, socketTransformToMat4(explicitFootTargets['foot.L'])));
    footRTarget = extractPositionFromMat4(multiplyMat4(entityWorld, socketTransformToMat4(explicitFootTargets['foot.R'])));
  } else if (spec.supine) {
    footLTarget = {
      x: hipLPos.x - fwdX * (thighLen + shinLen) * 0.96,
      y: contactWorldPos.y + 0.04 * scaleRatio,
      z: hipLPos.z - fwdZ * (thighLen + shinLen) * 0.96,
    };
    footRTarget = {
      x: hipRPos.x - fwdX * (thighLen + shinLen) * 0.96,
      y: contactWorldPos.y + 0.04 * scaleRatio,
      z: hipRPos.z - fwdZ * (thighLen + shinLen) * 0.96,
    };
  } else if (isMountRiding) {
    const stirrupDrop = clamp((thighLen + shinLen) * 0.72, 0.42, 0.78);
    footLTarget = {
      x: hipLPos.x - rightX * 0.16 * scaleRatio,
      y: pelvisWorldPos.y - stirrupDrop,
      z: hipLPos.z + fwdZ * 0.04 * scaleRatio,
    };
    footRTarget = {
      x: hipRPos.x + rightX * 0.16 * scaleRatio,
      y: pelvisWorldPos.y - stirrupDrop,
      z: hipRPos.z + fwdZ * 0.04 * scaleRatio,
    };
  } else if (spec.seated) {
    const floorY = isFiniteNumber(params.floorY) ? params.floorY : contactWorldPos.y - (spec.seatHeightM ?? 0.46);
    const kneeReachZ = Math.sqrt(Math.max(0.04, thighLen * thighLen - Math.pow(Math.max(0, pelvisWorldPos.y - floorY - shinLen), 2))) * 0.85;
    footLTarget = {
      x: hipLPos.x,
      y: floorY,
      z: hipLPos.z + fwdZ * kneeReachZ,
    };
    footRTarget = {
      x: hipRPos.x,
      y: floorY,
      z: hipRPos.z + fwdZ * kneeReachZ,
    };
  } else {
    const stride =
      spec.id === 'walk_natural_stride' || spec.id === 'sprint_lean_forward' || spec.id === 'rain_shield_head_jog'
        ? Math.sin(angle) * 0.12 * scaleRatio
        : 0;
    footLTarget = {
      x: actorRootWorldPos.x - rightX * hipHalfWidth + fwdX * stride,
      y: actorRootWorldPos.y,
      z: actorRootWorldPos.z - rightZ * hipHalfWidth + fwdZ * stride,
    };
    footRTarget = {
      x: actorRootWorldPos.x + rightX * hipHalfWidth - fwdX * stride,
      y: actorRootWorldPos.y,
      z: actorRootWorldPos.z + rightZ * hipHalfWidth - fwdZ * stride,
    };
  }

  const kneePole = { x: fwdX * 0.9, y: 0.2, z: fwdZ * 0.9 };
  const legL = solveAnalyticalTwoBoneLimb(hipLPos, footLTarget, thighLen, shinLen, kneePole);
  const legR = solveAnalyticalTwoBoneLimb(hipRPos, footRTarget, thighLen, shinLen, kneePole);

  // Measure authoritative primary & hand contact errors
  let primaryAnchorErrorM = 0;
  if (spec.seated || isMountRiding) {
    const pelvisBottomWorld = {
      x: pelvisWorldPos.x,
      y: pelvisWorldPos.y - 0.06 * scaleRatio,
      z: pelvisWorldPos.z,
    };
    primaryAnchorErrorM = distVec3(pelvisBottomWorld, contactWorldPos);
  } else if (spec.supine) {
    primaryAnchorErrorM = Math.abs(pelvisWorldPos.y - contactWorldPos.y);
  } else {
    // Grounded actions: feet ground contact plane error
    primaryAnchorErrorM = Math.abs(actorRootWorldPos.y - contactWorldPos.y);
  }

  let leftHandErrorM = 0;
  let rightHandErrorM = 0;
  if (resolvedHandTargetsWorld['hand.L']) {
    leftHandErrorM = distVec3(armL.handPos, resolvedHandTargetsWorld['hand.L']);
  }
  if (resolvedHandTargetsWorld['hand.R']) {
    rightHandErrorM = distVec3(armR.handPos, resolvedHandTargetsWorld['hand.R']);
  }

  const maxContactErrorM = Math.max(primaryAnchorErrorM, leftHandErrorM, rightHandErrorM);

  const bones = Object.freeze({
    root: actorWorldMat,
    pelvis: pelvisMat,
    spine: spineMat,
    chest: chestMat,
    neck: composeRigidMat4(
      {
        x: (chestWorldPos.x + headWorldPos.x) * 0.5,
        y: (chestWorldPos.y + headWorldPos.y) * 0.5,
        z: (chestWorldPos.z + headWorldPos.z) * 0.5,
      },
      torsoRot
    ),
    head: headMat,
    'shoulder.L': composeRigidMat4(shoulderLPos, torsoRot),
    'shoulder.R': composeRigidMat4(shoulderRPos, torsoRot),
    'upperArm.L': armL.upperMat,
    'upperArm.R': armR.upperMat,
    'forearm.L': armL.lowerMat,
    'forearm.R': armR.lowerMat,
    'hand.L': armL.handMat,
    'hand.R': armR.handMat,
    'thigh.L': legL.upperMat,
    'thigh.R': legR.upperMat,
    'shin.L': legL.lowerMat,
    'shin.R': legR.lowerMat,
    'foot.L': legL.handMat,
    'foot.R': legR.handMat,
  });

  let allMatricesValid = isValidFiniteMat4(formulaActorWorldMat);
  for (const bMat of Object.values(bones)) {
    if (!isValidFiniteMat4(bMat)) {
      allMatricesValid = false;
      break;
    }
  }

  return Object.freeze({
    ok: true,
    actionId: reg.canonicalActionId,
    poseVariantId,
    heightScale: s,
    phase01,
    actorWorldMatrix: actorWorldMat,
    formulaActorWorldMatrix: formulaActorWorldMat,
    actorRootWorldPos,
    pelvisWorldPos,
    handWorldL: armL.handPos,
    handWorldR: armR.handPos,
    footWorldL: legL.handPos,
    footWorldR: legR.handPos,
    primaryAnchorErrorM,
    leftHandErrorM,
    rightHandErrorM,
    maxContactErrorM,
    withinTwoCmTolerance: maxContactErrorM <= MAX_CONTACT_ERROR_METERS,
    allMatricesValid,
    bones,
  });
}

// ============================================================================
// 4. Canonical InteractionSocket Factory & Spatial Clearance / SafeExit Queries
// ============================================================================

let NEXT_SOCKET_SEQ = 1;
let NEXT_RESERVATION_SEQ = 1;

/**
 * Constructs a contract-compliant InteractionSocket instance (src/contracts/Interaction.d.ts).
 *
 * @param {object} spec
 */
export function createInteractionSocket(spec = {}) {
  if (!isPlainObject(spec)) {
    throw new TypeError('createInteractionSocket requires a specification object');
  }
  const id = isNonEmptyString(spec.id) ? spec.id.trim() : `socket_${NEXT_SOCKET_SEQ++}`;
  const entityId = isNonEmptyString(spec.entityId) ? spec.entityId.trim() : `entity_${id}`;
  const actionCheck = resolveCanonicalActionId(spec.actionId || 'idle_breathing_look');
  if (!actionCheck.ok) {
    const err = new Error(
      `Cannot create InteractionSocket "${id}" with unregistered actionId "${spec.actionId}"`
    );
    err.code = 'UNKNOWN_ACTION_ID';
    throw err;
  }

  const hygieneCheck = validateTextHygiene({ id, entityId, label: spec.label || '' }, 'socket');
  if (!hygieneCheck.ok) {
    throw new Error(`InteractionSocket hygiene violation: ${hygieneCheck.errors[0].message}`);
  }

  const approachLocal = socketTransformToMat4(
    spec.approachLocal ?? { x: 0, y: 0, z: 0.55 }
  );
  const contactLocal = socketTransformToMat4(
    spec.contactLocal ?? { x: 0, y: 0, z: 0 }
  );
  const exitLocal = socketTransformToMat4(
    spec.exitLocal ?? { x: 0, y: 0, z: 0.65 }
  );

  const fallbackExitLocals = Array.isArray(spec.exitPoints)
    ? spec.exitPoints.map((p) => socketTransformToMat4(p))
    : Array.isArray(spec.fallbackExitLocals)
      ? spec.fallbackExitLocals.map((p) => socketTransformToMat4(p))
      : [
          exitLocal,
          socketTransformToMat4({ x: -0.75, y: 0, z: 0.15 }),
          socketTransformToMat4({ x: 0.75, y: 0, z: 0.15 }),
          socketTransformToMat4({ x: 0, y: 0, z: -0.75 }),
        ];

  let handTargets;
  if (isPlainObject(spec.handTargets)) {
    handTargets = {};
    for (const [k, v] of Object.entries(spec.handTargets)) {
      handTargets[k] = socketTransformToMat4(v);
    }
  }

  return {
    id,
    entityId,
    kind: isNonEmptyString(spec.kind) ? spec.kind : actionCheck.spec.kind,
    floorId: Number.isInteger(spec.floorId) ? spec.floorId : 0,
    actionId: actionCheck.canonicalActionId,
    poseVariantId: spec.poseVariantId || actionCheck.poseVariantId,
    approachLocal,
    contactLocal,
    exitLocal,
    exitPoints: fallbackExitLocals,
    actorAnchor: isNonEmptyString(spec.actorAnchor) ? spec.actorAnchor : actionCheck.spec.anchor,
    handTargets,
    footTargets: isPlainObject(spec.footTargets) ? { ...spec.footTargets } : undefined,
    approachRadius:
      isFiniteNumber(spec.approachRadius) && spec.approachRadius > 0
        ? spec.approachRadius
        : DEFAULT_APPROACH_RADIUS_METERS,
    facingTolerance:
      isFiniteNumber(spec.facingTolerance) && spec.facingTolerance > 0
        ? spec.facingTolerance
        : DEFAULT_FACING_TOLERANCE_RAD,
    alignDuration: clamp(
      isFiniteNumber(spec.alignDuration) ? spec.alignDuration : DEFAULT_ALIGN_DURATION_SEC,
      0.18,
      0.35
    ),
    poseBlendDuration: clamp(
      isFiniteNumber(spec.poseBlendDuration)
        ? spec.poseBlendDuration
        : (actionCheck.spec.defaultTransitionSec ?? DEFAULT_POSE_BLEND_DURATION_SEC),
      0.15,
      0.28
    ),
    occupancy: 'free',
    occupantId: null,
    revision: Number.isInteger(spec.revision) && spec.revision >= 0 ? spec.revision : 0,
    disposed: false,
  };
}

function pointInsideAabb(pt, bounds, expandRadius = 0) {
  if (!bounds?.min || !bounds?.max) return false;
  return (
    pt.x >= bounds.min.x - expandRadius &&
    pt.x <= bounds.max.x + expandRadius &&
    pt.y >= bounds.min.y - 0.05 &&
    pt.y <= bounds.max.y + 0.05 &&
    pt.z >= bounds.min.z - expandRadius &&
    pt.z <= bounds.max.z + expandRadius
  );
}

function segmentIntersectsAabb(p0, p1, bounds, expandRadius = 0.05) {
  if (!bounds?.min || !bounds?.max) return false;
  const minX = bounds.min.x - expandRadius;
  const maxX = bounds.max.x + expandRadius;
  const minY = bounds.min.y;
  const maxY = bounds.max.y;
  const minZ = bounds.min.z - expandRadius;
  const maxZ = bounds.max.z + expandRadius;

  let tmin = 0;
  let tmax = 1;
  const axes = [
    [p0.x, p1.x - p0.x, minX, maxX],
    [p0.y, p1.y - p0.y, minY, maxY],
    [p0.z, p1.z - p0.z, minZ, maxZ],
  ];

  for (const [orig, dir, bmin, bmax] of axes) {
    if (Math.abs(dir) < 1e-9) {
      if (orig < bmin || orig > bmax) return false;
    } else {
      let t1 = (bmin - orig) / dir;
      let t2 = (bmax - orig) / dir;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
  }
  return true;
}

/**
 * Checks whether a wall or non-exempt collider blocks line-of-sight / capsule passage
 * between `fromWorld` and `toWorld` (only exempting the target interactable's own entityId).
 */
export function checkInteractionPathClearance(fromWorld, toWorld, options = {}) {
  const exemptEntityId = options.exemptEntityId ?? null;
  const capsuleRadius = isFiniteNumber(options.capsuleRadius) ? options.capsuleRadius : 0.30;
  const capsuleHeight = isFiniteNumber(options.capsuleHeight) ? options.capsuleHeight : 1.72;
  const actorFloorId = Number.isInteger(options.actorFloorId) ? options.actorFloorId : null;
  const socketFloorId = Number.isInteger(options.socketFloorId) ? options.socketFloorId : null;

  if (
    actorFloorId !== null &&
    socketFloorId !== null &&
    actorFloorId !== socketFloorId
  ) {
    return {
      clear: false,
      reason: 'FLOOR_MISMATCH',
      blockerId: `floor_${actorFloorId}_to_${socketFloorId}`,
    };
  }

  const chestFrom = { x: fromWorld.x, y: fromWorld.y + 0.9, z: fromWorld.z };
  const chestTo = { x: toWorld.x, y: toWorld.y + 0.9, z: toWorld.z };

  // 1. Check explicit AABB obstacles list if supplied
  if (Array.isArray(options.obstacles)) {
    for (const obs of options.obstacles) {
      if (!obs || obs.isTrigger) continue;
      if (exemptEntityId !== null && String(obs.ownerId ?? obs.entityId ?? obs.id) === String(exemptEntityId)) {
        continue;
      }
      if (
        segmentIntersectsAabb(chestFrom, chestTo, obs.bounds || obs, capsuleRadius * 0.5) ||
        pointInsideAabb({ x: toWorld.x, y: toWorld.y + 0.5, z: toWorld.z }, obs.bounds || obs, capsuleRadius * 0.75)
      ) {
        return {
          clear: false,
          reason: 'OBSTACLE_BLOCKED',
          blockerId: String(obs.id || obs.ownerId || 'wall'),
        };
      }
    }
  }

  // 2. Query SpatialWorldQuery interface when provided
  const spatial = options.spatialWorld;
  if (spatial && typeof spatial === 'object') {
    const queryBox = {
      min: {
        x: Math.min(fromWorld.x, toWorld.x) - capsuleRadius,
        y: Math.min(fromWorld.y, toWorld.y) + 0.08,
        z: Math.min(fromWorld.z, toWorld.z) - capsuleRadius,
      },
      max: {
        x: Math.max(fromWorld.x, toWorld.x) + capsuleRadius,
        y: Math.max(fromWorld.y, toWorld.y) + capsuleHeight,
        z: Math.max(fromWorld.z, toWorld.z) + capsuleRadius,
      },
    };

    if (typeof spatial.queryCollidersInAabb === 'function') {
      const colliders = spatial.queryCollidersInAabb(queryBox) || [];
      for (const col of colliders) {
        if (!col || col.isTrigger) continue;
        if (exemptEntityId !== null && String(col.ownerId) === String(exemptEntityId)) {
          continue;
        }
        if (col.bounds) {
          if (
            segmentIntersectsAabb(chestFrom, chestTo, col.bounds, capsuleRadius * 0.5) ||
            pointInsideAabb({ x: toWorld.x, y: toWorld.y + 0.5, z: toWorld.z }, col.bounds, capsuleRadius * 0.75)
          ) {
            return {
              clear: false,
              reason: 'COLLIDER_BLOCKED',
              blockerId: String(col.id || col.ownerId),
            };
          }
        }
      }
    }

    if (typeof spatial.raycast === 'function') {
      const dx = chestTo.x - chestFrom.x;
      const dy = chestTo.y - chestFrom.y;
      const dz = chestTo.z - chestFrom.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 1e-4) {
        const hit = spatial.raycast(
          chestFrom,
          { x: dx / dist, y: dy / dist, z: dz / dist },
          dist
        );
        if (
          hit &&
          hit.hit &&
          hit.distance < dist - 0.05 &&
          (exemptEntityId === null || String(hit.ownerId) !== String(exemptEntityId))
        ) {
          return {
            clear: false,
            reason: 'RAYCAST_WALL_BLOCKED',
            blockerId: String(hit.colliderId || hit.ownerId),
          };
        }
      }
    } else if (typeof spatial.hasLineOfSight === 'function' && exemptEntityId === null) {
      if (!spatial.hasLineOfSight(chestFrom, chestTo)) {
        return {
          clear: false,
          reason: 'LOS_BLOCKED',
          blockerId: 'spatial_los',
        };
      }
    }
  }

  return { clear: true, reason: 'OK', blockerId: null };
}

/**
 * Selects the first unobstructed walkable exit point from ordered candidate exit matrices
 * (e.g. Chair [front, left, right, back] or Mount DismountSockets[4] [left, right, rear_left, rear_right]).
 */
export function resolveSafeExitPoint(entityWorldMat, candidateExitLocals, options = {}) {
  const worldMat = entityWorldMat ? extractRigidSE3Mat4(entityWorldMat) : createIdentityMat4();
  const entityOrigin = extractPositionFromMat4(worldMat);
  const candidates =
    Array.isArray(candidateExitLocals) && candidateExitLocals.length > 0
      ? candidateExitLocals
      : [composeRigidMat4({ x: 0, y: 0, z: 0.65 }, { x: 0, y: 0, z: 0, w: 1 })];

  const capsuleRadius = isFiniteNumber(options.capsuleRadius) ? options.capsuleRadius : 0.30;
  const capsuleHeight = isFiniteNumber(options.capsuleHeight) ? options.capsuleHeight : 1.72;
  const floorId = Number.isInteger(options.floorId) ? options.floorId : 0;

  for (let i = 0; i < candidates.length; i += 1) {
    const localMat = socketTransformToMat4(candidates[i]);
    const exitWorldMat = multiplyMat4(worldMat, localMat);
    const candPos = extractPositionFromMat4(exitWorldMat);
    const candYaw = extractYawFromMat4(exitWorldMat);

    // 1. Resolve walkable ground support Y FIRST so airborne/elevated dismounts test landing ground volume
    let groundY = candPos.y;
    if (options.spatialWorld && typeof options.spatialWorld.querySupport === 'function') {
      const support = options.spatialWorld.querySupport({
        x: candPos.x,
        z: candPos.z,
        feetY: candPos.y,
        radius: capsuleRadius,
        height: capsuleHeight,
        currentFloorId: floorId,
        domainId: options.domainId ?? 0,
        maxStepUp: 0.65,
        maxSnapDown: options.maxDropMeters ?? 2.5,
        locomotion: 'walk',
      });
      if (support === null && options.requireSupportHit === true) {
        continue;
      }
      if (support && isFiniteNumber(support.surfaceY)) {
        // Reject lava (64) or deep unwalkable water (2 without walkable 1)
        if ((support.flags & 64) !== 0 || ((support.flags & 2) !== 0 && (support.flags & 1) === 0)) {
          continue;
        }
        groundY = support.surfaceY;
      }
    } else if (typeof options.getGroundHeight === 'function') {
      const gy = options.getGroundHeight(candPos.x, candPos.z);
      if (isFiniteNumber(gy)) {
        if (Math.abs(gy - candPos.y) > (options.maxDropMeters ?? 75.0)) {
          continue;
        }
        groundY = gy;
      }
    }

    const landedPos = { x: candPos.x, y: groundY, z: candPos.z };
    const groundedOrigin = { x: entityOrigin.x, y: groundY, z: entityOrigin.z };

    // 2. Check both ground-level lateral passage AND 3D descent path + landing capsule volume clearance
    const groundPathCheck = checkInteractionPathClearance(groundedOrigin, landedPos, {
      exemptEntityId: options.exemptEntityId ?? null,
      spatialWorld: options.spatialWorld,
      obstacles: options.obstacles,
      capsuleRadius,
      capsuleHeight,
    });
    if (!groundPathCheck.clear) {
      continue;
    }

    if (Math.abs(entityOrigin.y - groundY) > 0.05) {
      const descentCheck = checkInteractionPathClearance(entityOrigin, landedPos, {
        exemptEntityId: options.exemptEntityId ?? null,
        spatialWorld: options.spatialWorld,
        obstacles: options.obstacles,
        capsuleRadius,
        capsuleHeight,
      });
      if (!descentCheck.clear) {
        continue;
      }
    }

    // 3. Check custom point blocker predicate at the actual landed ground coordinates
    if (typeof options.isPointBlocked === 'function' && options.isPointBlocked(landedPos, i)) {
      continue;
    }

    return {
      ok: true,
      candidateIndex: i,
      usedFallback: i > 0,
      position: landedPos,
      yaw: candYaw,
    };
  }

  // Emergency fallback: pre-interaction safe origin so actor is NEVER trapped inside wall/null
  const fallbackPos = isPlainObject(options.fallbackSafePosition)
    ? {
        x: Number(options.fallbackSafePosition.x) || entityOrigin.x,
        y: Number(options.fallbackSafePosition.y) || entityOrigin.y,
        z: Number(options.fallbackSafePosition.z) || entityOrigin.z,
      }
    : { ...entityOrigin };

  return {
    ok: true,
    candidateIndex: -1,
    usedFallback: true,
    usedEmergencyOrigin: true,
    position: fallbackPos,
    yaw: isFiniteNumber(options.fallbackYaw) ? options.fallbackYaw : extractYawFromMat4(worldMat),
  };
}

// ============================================================================
// 5. Exclusive InteractionSocketRegistry & 10-Phase Deterministic State Machine
// ============================================================================

function getActorPosition(actor) {
  if (!actor || typeof actor !== 'object') return { x: 0, y: 0, z: 0 };
  if (isPlainObject(actor.position) || actor.position?.isVector3) {
    return {
      x: Number(actor.position.x) || 0,
      y: Number(actor.position.y) || 0,
      z: Number(actor.position.z) || 0,
    };
  }
  if (isFiniteNumber(actor.x) && isFiniteNumber(actor.z)) {
    return { x: actor.x, y: Number(actor.y) || 0, z: actor.z };
  }
  return { x: 0, y: 0, z: 0 };
}

function setActorPoseWorld(actor, pos, yaw) {
  if (!actor || typeof actor !== 'object') return;
  if (actor.position && typeof actor.position.set === 'function') {
    actor.position.set(pos.x, pos.y, pos.z);
  } else if (isPlainObject(actor.position)) {
    actor.position.x = pos.x;
    actor.position.y = pos.y;
    actor.position.z = pos.z;
  }
  if ('x' in actor && typeof actor.x === 'number') {
    actor.x = pos.x;
    actor.y = pos.y;
    actor.z = pos.z;
  }
  if (actor.rotation && typeof actor.rotation.set === 'function') {
    actor.rotation.set(0, yaw, 0);
  } else if (isPlainObject(actor.rotation)) {
    actor.rotation.x = 0;
    actor.rotation.y = yaw;
    actor.rotation.z = 0;
  }
  if ('yaw' in actor) {
    actor.yaw = yaw;
  }
  if (typeof actor.updateMatrixWorld === 'function') {
    actor.updateMatrixWorld(true);
  }
}

function getActorYaw(actor) {
  if (!actor || typeof actor !== 'object') return 0;
  if (isFiniteNumber(actor.rotation?.y)) return actor.rotation.y;
  if (isFiniteNumber(actor.yaw)) return actor.yaw;
  return 0;
}

/**
 * Authoritative registry managing exclusive InteractionSocket locks, InteractableDescriptors,
 * and active 10-phase InteractionSessionDrivers.
 */
export class InteractionSocketRegistry {
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId : 'default_session';
    this._spatialWorld = options.spatialWorld ?? null;
    /** @type {Map<string, object>} socketId -> InteractionSocket */
    this._sockets = new Map();
    /** @type {Map<string, Set<string>>} entityId -> Set<socketId> */
    this._socketsByEntity = new Map();
    /** @type {Map<string, InteractionSessionDriver>} reservationId -> driver */
    this._driversByReservation = new Map();
    /** @type {Map<string, InteractionSessionDriver>} socketId -> driver */
    this._driverBySocket = new Map();
    /** @type {Map<string, InteractionSessionDriver>} actorId -> driver */
    this._driverByActor = new Map();
    this._disposed = false;
  }

  setSpatialWorld(spatialWorld) {
    this._spatialWorld = spatialWorld ?? null;
  }

  registerSocket(socketOrSpec) {
    if (this._disposed) {
      throw new Error('Cannot register socket on a disposed InteractionSocketRegistry');
    }
    const socket =
      isPlainObject(socketOrSpec) &&
      Array.isArray(socketOrSpec.contactLocal) &&
      SOCKET_OCCUPANCY_STATES.includes(socketOrSpec.occupancy)
        ? socketOrSpec
        : createInteractionSocket(socketOrSpec);

    this._sockets.set(socket.id, socket);
    if (!this._socketsByEntity.has(socket.entityId)) {
      this._socketsByEntity.set(socket.entityId, new Set());
    }
    this._socketsByEntity.get(socket.entityId).add(socket.id);
    return socket;
  }

  registerInteractable(descriptor) {
    if (!isPlainObject(descriptor) || !Array.isArray(descriptor.sockets)) {
      throw new TypeError('registerInteractable requires an InteractableDescriptor with sockets[]');
    }
    const registered = [];
    for (const sock of descriptor.sockets) {
      registered.push(
        this.registerSocket({
          ...sock,
          entityId: sock.entityId || descriptor.entityId,
          floorId: sock.floorId ?? descriptor.floorId ?? 0,
        })
      );
    }
    return registered;
  }

  getSocket(socketId) {
    return this._sockets.get(socketId) ?? null;
  }

  getEntitySockets(entityId) {
    const ids = this._socketsByEntity.get(entityId);
    if (!ids) return [];
    return [...ids].map((id) => this._sockets.get(id)).filter(Boolean);
  }

  getActiveCount() {
    return this._driverBySocket.size;
  }

  getActiveReservationForActor(actorId) {
    return this._driverByActor.get(actorId)?.reservation ?? null;
  }

  /**
   * Disposes an entity and atomically cancels any active or pending reservations on its sockets
   * with reason 'ENTITY_DISPOSED'.
   */
  async unregisterEntity(entityId) {
    const ids = this._socketsByEntity.get(entityId);
    if (!ids) return 0;
    let cancelled = 0;
    for (const socketId of Array.from(ids)) {
      const driver = this._driverBySocket.get(socketId);
      if (driver) {
        await driver.cancel('ENTITY_DISPOSED');
        cancelled += 1;
      }
      const sock = this._sockets.get(socketId);
      if (sock) {
        sock.disposed = true;
        sock.occupancy = 'free';
        sock.occupantId = null;
      }
      this._sockets.delete(socketId);
    }
    this._socketsByEntity.delete(entityId);
    return cancelled;
  }

  /**
   * Begins a 10-phase interaction lifecycle against an ActionRequest + runtime actor/entity context.
   *
   * @param {import('../contracts/Interaction.js').ActionRequest} request
   * @param {object} [context]
   */
  beginInteraction(request, context = {}) {
    if (this._disposed) {
      return {
        ok: false,
        code: 'SESSION_TEARDOWN',
        cancelReason: 'SESSION_TEARDOWN',
        phase: 'Idle',
        driver: null,
        reservation: null,
      };
    }
    if (!isPlainObject(request) || !isNonEmptyString(request.actorId)) {
      return {
        ok: false,
        code: 'INVALID_REQUEST',
        cancelReason: 'UNKNOWN_ACTION',
        phase: 'Idle',
        driver: null,
        reservation: null,
      };
    }

    // 1. Validate actionId strictly against 42-action whitelist (zero silent pass!)
    const actionCheck = resolveCanonicalActionId(request.actionId);
    if (!actionCheck.ok) {
      return {
        ok: false,
        code: actionCheck.code,
        errorCode: actionCheck.errorCode,
        cancelReason: 'UNKNOWN_ACTION',
        phase: 'Idle',
        driver: null,
        reservation: null,
        message: actionCheck.message,
      };
    }

    // 2. Cancel actor's previous active interaction if requested
    const existingActorDriver = this._driverByActor.get(request.actorId);
    if (existingActorDriver) {
      if (request.cancelPrevious !== false) {
        existingActorDriver.cancelSync('USER_CANCELLED');
      } else {
        return {
          ok: false,
          code: 'ACTOR_BUSY',
          cancelReason: 'SOCKET_OCCUPIED',
          phase: existingActorDriver.phase,
          driver: existingActorDriver,
          reservation: existingActorDriver.reservation,
        };
      }
    }

    // 3. Resolve target socket (explicit socketId or first free socket on targetEntityId)
    let socket = null;
    if (isNonEmptyString(request.socketId)) {
      socket = this._sockets.get(request.socketId) ?? null;
    } else if (isNonEmptyString(request.targetEntityId)) {
      const entitySockets = this.getEntitySockets(request.targetEntityId);
      socket =
        entitySockets.find((s) => s.occupancy === 'free' && !s.disposed) ||
        entitySockets[0] ||
        null;
    }

    if (!socket || socket.disposed) {
      return {
        ok: false,
        code: 'ENTITY_DISPOSED',
        cancelReason: 'ENTITY_DISPOSED',
        phase: 'Idle',
        driver: null,
        reservation: null,
      };
    }

    // 4. Exclusive mutex check
    if (socket.occupancy !== 'free' || this._driverBySocket.has(socket.id)) {
      return {
        ok: false,
        code: 'SOCKET_OCCUPIED',
        cancelReason: 'SOCKET_OCCUPIED',
        phase: 'Idle',
        driver: null,
        reservation: null,
        occupantId: socket.occupantId,
      };
    }

    const driver = new InteractionSessionDriver({
      registry: this,
      socket,
      request,
      actionRegistration: actionCheck,
      actor: context.actor ?? null,
      actorController: context.actorController ?? context.actor ?? null,
      entityObject3D: context.entityObject3D ?? null,
      entityWorldMatrix: context.entityWorldMatrix ?? null,
      parentSocketObject3D: context.parentSocketObject3D ?? null,
      spatialWorld: context.spatialWorld ?? this._spatialWorld,
      obstacles: context.obstacles ?? null,
      heightScale: context.heightScale ?? context.actor?.userData?.heightScale ?? 1.0,
      bodyProfile: context.bodyProfile ?? null,
      moveCapsuleTo: context.moveCapsuleTo ?? null,
      navigateToApproach: context.navigateToApproach ?? null,
      getGroundHeight: context.getGroundHeight ?? null,
      onAttachProp: context.onAttachProp ?? null,
      onDetachProp: context.onDetachProp ?? null,
    });

    driver._enterReserve();
    return {
      ok: true,
      code: 'OK',
      phase: driver.phase,
      driver,
      reservation: driver.reservation,
    };
  }

  _registerActiveDriver(driver) {
    this._driversByReservation.set(driver.reservationId, driver);
    this._driverBySocket.set(driver.socket.id, driver);
    this._driverByActor.set(driver.actorId, driver);
  }

  _unregisterActiveDriver(driver) {
    this._driversByReservation.delete(driver.reservationId);
    if (this._driverBySocket.get(driver.socket.id) === driver) {
      this._driverBySocket.delete(driver.socket.id);
    }
    if (this._driverByActor.get(driver.actorId) === driver) {
      this._driverByActor.delete(driver.actorId);
    }
  }

  async cancelAll(reason = 'SESSION_TEARDOWN') {
    const active = Array.from(this._driversByReservation.values());
    for (const driver of active) {
      await driver.cancel(reason);
    }
    return { cancelledCount: active.length };
  }

  cancelAllSync(reason = 'SESSION_TEARDOWN') {
    const active = Array.from(this._driversByReservation.values());
    for (const driver of active) {
      driver.cancelSync(reason);
    }
    return active.length;
  }

  dispose() {
    this.cancelAllSync('SESSION_TEARDOWN');
    for (const sock of this._sockets.values()) {
      sock.occupancy = 'free';
      sock.occupantId = null;
      sock.disposed = true;
    }
    this._sockets.clear();
    this._socketsByEntity.clear();
    this._disposed = true;
  }
}

/**
 * Deterministic 10-phase interaction driver for a single reserved socket:
 *   Idle -> Reserve -> NavigateToApproach -> ValidateClearance -> AlignTween
 *        -> PoseBlend -> Active -> Release -> SafeExit -> Idle
 * and atomic interruption from any phase:
 *   Cancel -> Release -> SafeExit -> Idle
 */
export class InteractionSessionDriver {
  constructor(cfg) {
    this.registry = cfg.registry;
    this.socket = cfg.socket;
    this.request = cfg.request;
    this.actionRegistration = cfg.actionRegistration;
    this.actorId = cfg.request.actorId;
    this.sessionId = cfg.request.sessionId || cfg.registry._sessionId;
    this.reservationId = `ires_${NEXT_RESERVATION_SEQ++}`;

    this.actor = cfg.actor;
    this.actorController = cfg.actorController;
    this.entityObject3D = cfg.entityObject3D;
    this._staticEntityWorldMatrix = cfg.entityWorldMatrix
      ? extractRigidSE3Mat4(cfg.entityWorldMatrix)
      : null;
    this.parentSocketObject3D = cfg.parentSocketObject3D;
    this.spatialWorld = cfg.spatialWorld;
    this.obstacles = cfg.obstacles;
    this.heightScale = clamp(
      isFiniteNumber(cfg.heightScale) ? cfg.heightScale : 1.0,
      HEIGHT_SCALE_MIN,
      HEIGHT_SCALE_MAX
    );
    this.bodyProfile = cfg.bodyProfile;
    this.moveCapsuleTo = cfg.moveCapsuleTo;
    this.navigateToApproach = cfg.navigateToApproach;
    this.getGroundHeight = cfg.getGroundHeight;
    this.onAttachProp = cfg.onAttachProp;
    this.onDetachProp = cfg.onDetachProp;

    /** @type {import('../contracts/Interaction.js').InteractionPhase} */
    this.phase = 'Idle';
    this.phaseHistory = ['Idle'];
    this.cancelReason = null;
    this.reservedAtMs = Date.now();
    this.expiresAtMs = null;

    this._alignElapsedSec = 0;
    this._blendElapsedSec = 0;
    this._activeElapsedSec = 0;
    this._alignStartPos = { x: 0, y: 0, z: 0 };
    this._alignStartQuat = { x: 0, y: 0, z: 0, w: 1 };
    this._targetContactPose = null;
    this._safeExitResult = null;
    this._cleanedUp = false;

    // Atomic rollback ledger captured before mutating actor parent, capsule, or temporary props
    this._savedActorParent = this.actor?.parent ?? null;
    this._savedActorPrePos = getActorPosition(this.actor);
    this._savedActorPreYaw = getActorYaw(this.actor);
    this._savedWalkCapsulePaused = Boolean(this.actor?.walkCapsulePaused);
    /** @type {Set<object>} */
    this._temporaryProps = new Set();

    const driver = this;
    this.reservation = Object.freeze({
      get reservationId() {
        return driver.reservationId;
      },
      get socketId() {
        return driver.socket.id;
      },
      get entityId() {
        return driver.socket.entityId;
      },
      get actorId() {
        return driver.actorId;
      },
      get sessionId() {
        return driver.sessionId;
      },
      get actionId() {
        return driver.actionRegistration.canonicalActionId;
      },
      get phase() {
        return driver.phase;
      },
      get reservedAtMs() {
        return driver.reservedAtMs;
      },
      get expiresAtMs() {
        return driver.expiresAtMs;
      },
      get revision() {
        return driver.socket.revision;
      },
      async cancel(reason = 'USER_CANCELLED') {
        driver.cancelSync(reason);
      },
      release() {
        driver.releaseToSafeExit();
      },
    });
  }

  _setPhase(nextPhase) {
    this.phase = nextPhase;
    this.phaseHistory.push(nextPhase);
  }

  getEntityWorldMatrix() {
    if (this.entityObject3D?.matrixWorld?.elements) {
      if (typeof this.entityObject3D.updateMatrixWorld === 'function') {
        this.entityObject3D.updateMatrixWorld(true);
      }
      return extractRigidSE3Mat4(Array.from(this.entityObject3D.matrixWorld.elements));
    }
    if (this.entityObject3D?.position) {
      const p = this.entityObject3D.position;
      const yaw = this.entityObject3D.rotation?.y ?? this.entityObject3D.yaw ?? 0;
      return composeRigidMat4({ x: p.x, y: p.y, z: p.z }, quatFromYaw(yaw));
    }
    return this._staticEntityWorldMatrix || createIdentityMat4();
  }

  /**
   * Registers a temporary 3D prop/instrument node spawned for this interaction so
   * cancellation at ANY phase detaches and cleans it up with 0 residue.
   */
  attachTemporaryProp(propNode, mountTarget = null) {
    if (!propNode || typeof propNode !== 'object') return null;
    const parent = mountTarget || this.actor;
    if (parent && typeof parent.add === 'function' && propNode.parent !== parent) {
      parent.add(propNode);
    }
    this._temporaryProps.add(propNode);
    return propNode;
  }

  _enterReserve() {
    this.socket.occupancy = 'reserved';
    this.socket.occupantId = this.actorId;
    this.socket.revision += 1;
    this.registry._registerActiveDriver(this);
    this._setPhase('Reserve');
    this._setPhase('NavigateToApproach');
  }

  /**
   * Advances the state machine by `dtSec` (or runs discrete phases to active when ready).
   */
  step(dtSec = 0.016) {
    const dt = clamp(isFiniteNumber(dtSec) ? dtSec : 0.016, 0.0001, 0.5);

    if (this.socket.disposed && this.phase !== 'Idle') {
      return this.cancelSync('ENTITY_DISPOSED');
    }

    if (this.phase === 'NavigateToApproach') {
      const entityWorld = this.getEntityWorldMatrix();
      const approachWorldMat = multiplyMat4(entityWorld, this.socket.approachLocal);
      const approachPos = extractPositionFromMat4(approachWorldMat);
      const curPos = getActorPosition(this.actor);
      const horizDist = Math.hypot(approachPos.x - curPos.x, approachPos.z - curPos.z);

      if (horizDist > this.socket.approachRadius) {
        if (typeof this.navigateToApproach === 'function') {
          const navRes = this.navigateToApproach(approachPos, dt, this);
          if (isPlainObject(navRes) && navRes.blocked === true) {
            return this.cancelSync('CLEARANCE_BLOCKED');
          }
          const updatedPos = getActorPosition(this.actor);
          if (
            Math.hypot(approachPos.x - updatedPos.x, approachPos.z - updatedPos.z) >
            this.socket.approachRadius
          ) {
            return { ok: true, phase: this.phase };
          }
        } else {
          // Verify unobstructed straight approach before moving into approach radius
          const approachCheck = checkInteractionPathClearance(curPos, approachPos, {
            exemptEntityId: this.socket.entityId,
            spatialWorld: this.spatialWorld,
            obstacles: this.obstacles,
            actorFloorId: this.actor?.floorId ?? null,
            socketFloorId: this.socket.floorId,
          });
          if (!approachCheck.clear) {
            return this.cancelSync('CLEARANCE_BLOCKED');
          }
          const maxStep = 4.2 * dt;
          if (horizDist > maxStep) {
            const ratio = maxStep / horizDist;
            setActorPoseWorld(
              this.actor,
              {
                x: curPos.x + (approachPos.x - curPos.x) * ratio,
                y: curPos.y + (approachPos.y - curPos.y) * ratio,
                z: curPos.z + (approachPos.z - curPos.z) * ratio,
              },
              Math.atan2(approachPos.x - curPos.x, approachPos.z - curPos.z)
            );
            return { ok: true, phase: this.phase };
          }
          setActorPoseWorld(this.actor, approachPos, extractYawFromMat4(approachWorldMat));
        }
      }
      this._setPhase('ValidateClearance');
    }

    if (this.phase === 'ValidateClearance') {
      const entityWorld = this.getEntityWorldMatrix();
      const contactWorldMat = multiplyMat4(entityWorld, this.socket.contactLocal);
      const contactWorldPos = extractPositionFromMat4(contactWorldMat);
      const curPos = getActorPosition(this.actor);

      const clearance = checkInteractionPathClearance(curPos, contactWorldPos, {
        exemptEntityId: this.socket.entityId,
        spatialWorld: this.spatialWorld,
        obstacles: this.obstacles,
        actorFloorId: this.actor?.floorId ?? null,
        socketFloorId: this.socket.floorId,
      });
      if (!clearance.clear) {
        return this.cancelSync('CLEARANCE_BLOCKED');
      }

      // Pre-solve height-adaptive calibrated contact pose before starting AlignTween!
      this._targetContactPose = solveHeightAdaptiveContactPose({
        actionId: this.socket.poseVariantId || this.socket.actionId,
        heightScale: this.heightScale,
        phase01: 0,
        entityWorldMatrix: entityWorld,
        contactLocal: this.socket.contactLocal,
        handTargetsLocal: this.socket.handTargets,
        footTargetsLocal: this.socket.footTargets,
        bodyProfile: this.bodyProfile,
        isMountSaddle: this.socket.kind === INTERACTION_KINDS.MOUNT_SADDLE,
      });

      this._alignStartPos = getActorPosition(this.actor);
      this._alignStartQuat = quatFromYaw(getActorYaw(this.actor));
      this._alignElapsedSec = 0;
      this._setPhase('AlignTween');
    }

    if (this.phase === 'AlignTween') {
      this._alignElapsedSec += dt;
      const u = clamp(this._alignElapsedSec / this.socket.alignDuration, 0, 1);
      // Hermite smoothstep t = u^2 * (3 - 2u) per Audit 2.4.3
      const t = u * u * (3 - 2 * u);

      const entityWorld = this.getEntityWorldMatrix();
      const contactWorldMat = multiplyMat4(entityWorld, this.socket.contactLocal);
      const targetYaw = extractYawFromMat4(contactWorldMat);
      const targetQuat = quatFromYaw(targetYaw);

      const targetRootPos = this._targetContactPose.actorRootWorldPos;
      const desiredPos = {
        x: this._alignStartPos.x + (targetRootPos.x - this._alignStartPos.x) * t,
        y: this._alignStartPos.y + (targetRootPos.y - this._alignStartPos.y) * t,
        z: this._alignStartPos.z + (targetRootPos.z - this._alignStartPos.z) * t,
      };
      const desiredQuat = slerpQuat(this._alignStartQuat, targetQuat, t);
      const desiredYaw = Math.atan2(
        2 * (desiredQuat.w * desiredQuat.y + desiredQuat.x * desiredQuat.z),
        1 - 2 * (desiredQuat.y * desiredQuat.y + desiredQuat.z * desiredQuat.z)
      );

      if (typeof this.moveCapsuleTo === 'function') {
        const moveRes = this.moveCapsuleTo(desiredPos, desiredYaw, this);
        if (
          isPlainObject(moveRes) &&
          moveRes.blocked === true &&
          (moveRes.error ?? 1) > MAX_ALIGN_SLIDE_ERROR_METERS
        ) {
          return this.cancelSync('ALIGN_BLOCKED');
        }
      } else {
        setActorPoseWorld(this.actor, desiredPos, desiredYaw);
      }

      if (u >= 1 - 1e-6) {
        setActorPoseWorld(this.actor, targetRootPos, targetYaw);
        this._blendElapsedSec = 0;
        this._setPhase('PoseBlend');

        const txRes = dispatchActorActionTransition(
          this.actorController,
          this.socket.poseVariantId || this.socket.actionId,
          {
            durationSec: this.socket.poseBlendDuration,
            enableLifeProps: this.socket.kind !== INTERACTION_KINDS.BARDIC_INSTRUMENT,
            poseClamp: {
              socketId: this.socket.id,
              heightScale: this.heightScale,
              contactPose: this._targetContactPose,
            },
          }
        );
        if (!txRes.ok) {
          return this.cancelSync('UNKNOWN_ACTION');
        }

        if (typeof this.onAttachProp === 'function') {
          const spawned = this.onAttachProp(this);
          if (spawned && typeof spawned === 'object') {
            this._temporaryProps.add(spawned);
          }
        }
      } else {
        return { ok: true, phase: this.phase, alignProgress: u };
      }
    }

    if (this.phase === 'PoseBlend') {
      this._blendElapsedSec += dt;
      if (this._blendElapsedSec >= this.socket.poseBlendDuration - 1e-6) {
        // Parent under controlled dynamic socket if configured (e.g. SaddleSocket)
        if (
          this.parentSocketObject3D &&
          this.actor &&
          typeof this.parentSocketObject3D.add === 'function'
        ) {
          this.actor.walkCapsulePaused = true;
          this.parentSocketObject3D.add(this.actor);
        }

        this.socket.occupancy = 'occupied';
        this.socket.revision += 1;
        this._activeElapsedSec = 0;
        this._setPhase('Active');
      } else {
        return {
          ok: true,
          phase: this.phase,
          blendProgress: clamp(this._blendElapsedSec / this.socket.poseBlendDuration, 0, 1),
        };
      }
    }

    if (this.phase === 'Active') {
      this._activeElapsedSec += dt;
      const entityWorld = this.getEntityWorldMatrix();
      this._targetContactPose = solveHeightAdaptiveContactPose({
        actionId: this.socket.poseVariantId || this.socket.actionId,
        heightScale: this.heightScale,
        timeSec: this._activeElapsedSec,
        entityWorldMatrix: entityWorld,
        contactLocal: this.socket.contactLocal,
        handTargetsLocal: this.socket.handTargets,
        footTargetsLocal: this.socket.footTargets,
        bodyProfile: this.bodyProfile,
        isMountSaddle: this.socket.kind === INTERACTION_KINDS.MOUNT_SADDLE,
      });
      return {
        ok: true,
        phase: this.phase,
        contactPose: this._targetContactPose,
      };
    }

    return { ok: true, phase: this.phase };
  }

  /**
   * Drives the state machine cleanly all the way to 'Active' in bounded simulation ticks
   * (convenience helper for tests and immediate-ready interactions).
   */
  advanceToActive(maxSteps = 64, stepDt = 0.02) {
    for (let i = 0; i < maxSteps; i += 1) {
      const res = this.step(stepDt);
      if (!res.ok || this.phase === 'Active' || this.phase === 'Idle') {
        return res;
      }
    }
    return { ok: this.phase === 'Active', phase: this.phase };
  }

  /**
   * Normal completion transition: Active -> Release -> SafeExit -> Idle.
   */
  releaseToSafeExit() {
    if (this._cleanedUp || this.phase === 'Idle') {
      return {
        ok: true,
        phase: 'Idle',
        safeExit: this._safeExitResult,
      };
    }
    return this._executeAtomicExit(null);
  }

  /**
   * Synchronous atomic interruption from ANY phase:
   *   <CurrentPhase> -> Cancel -> Release -> SafeExit -> Idle.
   */
  cancelSync(reason = 'USER_CANCELLED') {
    if (this._cleanedUp || this.phase === 'Idle') {
      return {
        ok: false,
        cancelled: true,
        cancelReason: this.cancelReason || reason,
        phase: 'Idle',
        safeExit: this._safeExitResult,
      };
    }
    const validReason = INTERACTION_CANCEL_REASONS.includes(reason)
      ? reason
      : 'USER_CANCELLED';
    this.cancelReason = validReason;
    this._setPhase('Cancel');
    return this._executeAtomicExit(validReason);
  }

  async cancel(reason = 'USER_CANCELLED') {
    return this.cancelSync(reason);
  }

  _executeAtomicExit(cancelReason) {
    this._cleanedUp = true;
    const wasPastApproach =
      this.phaseHistory.includes('AlignTween') ||
      this.phaseHistory.includes('PoseBlend') ||
      this.phaseHistory.includes('Active');

    this._setPhase('Release');

    // 1. Detach & dispose 100% of temporary interaction props/instruments (zero dangling nodes)
    for (const prop of Array.from(this._temporaryProps)) {
      if (prop?.parent && typeof prop.parent.remove === 'function') {
        prop.parent.remove(prop);
      }
      if (typeof prop?.dispose === 'function') {
        prop.dispose();
      }
    }
    this._temporaryProps.clear();
    if (typeof this.onDetachProp === 'function') {
      try {
        this.onDetachProp(this, cancelReason);
      } catch {
        // Isolate prop cleanup hook exceptions so socket lock always releases.
      }
    }

    // 2. Restore original scene-graph parenting & re-enable independent walking capsule
    if (this.actor && typeof this.actor === 'object') {
      if (
        this.actor.parent &&
        this.actor.parent !== this._savedActorParent &&
        typeof this.actor.parent.remove === 'function'
      ) {
        this.actor.parent.remove(this.actor);
      }
      if (
        this._savedActorParent &&
        this.actor.parent !== this._savedActorParent &&
        typeof this._savedActorParent.add === 'function'
      ) {
        this._savedActorParent.add(this.actor);
      }
      this.actor.walkCapsulePaused = this._savedWalkCapsulePaused;
    }

    // 3. SafeExit: choose first unobstructed walkable exit point if actor had moved into contact
    this._setPhase('SafeExit');
    const entityWorld = this.getEntityWorldMatrix();
    const safeExit = resolveSafeExitPoint(entityWorld, this.socket.exitPoints, {
      exemptEntityId: this.socket.entityId,
      spatialWorld: this.spatialWorld,
      obstacles: this.obstacles,
      getGroundHeight: this.getGroundHeight,
      floorId: this.socket.floorId,
      fallbackSafePosition: this._savedActorPrePos,
      fallbackYaw: this._savedActorPreYaw,
    });
    this._safeExitResult = safeExit;

    if (wasPastApproach) {
      setActorPoseWorld(this.actor, safeExit.position, safeExit.yaw);
    }

    // 4. Reset actor animation cleanly back to idle_breathing_look
    dispatchActorActionTransition(this.actorController, 'idle_breathing_look', {
      durationSec: 0.18,
    });

    // 5. Release socket occupancy lock & return to Idle
    this.socket.occupancy = 'free';
    this.socket.occupantId = null;
    this.socket.revision += 1;
    this.registry._unregisterActiveDriver(this);
    this._setPhase('Idle');

    if (cancelReason) {
      return {
        ok: false,
        cancelled: true,
        cancelReason,
        code: cancelReason,
        phase: 'Idle',
        safeExit,
      };
    }

    return {
      ok: true,
      cancelled: false,
      code: 'OK',
      phase: 'Idle',
      safeExit,
    };
  }
}

export function createInteractionSocketRegistry(options) {
  return new InteractionSocketRegistry(options);
}
