/**
 * @file src/dev/showcase/MotionStageV2.js
 * WP-AC22: Single Authoritative Showcase Motion v2 Stage Controller.
 *
 * Consumes `public/data/motion_library/motion_program.v2.json` via
 * `MotionProgramRuntime.js` and `StrideClock.js` to provide:
 *   1. All 3 presentation modes (`in_place`, `treadmill`, `real_move` short-path
 *      displacement with smooth turn-around / loop-reset and clean stance anchor
 *      release).
 *   2. Unified stage clock (`dt`, `pause`, `resume`, `stepFrame`, `playbackSpeed`,
 *      monotonic `simMs`, explicit `travelDistanceM` separated from camera distance).
 *   3. Authoritative combat `ActionTimeline` phase tracking
 *      (`windup` / `active` / `release` / `recovery` / `cancel_window` / `interrupted`)
 *      and humanoid weapon/magic combat set switching (`1h_sword`, `polearm_spear`,
 *      `magic_staff`, `staff_melee`, `bow_ranged`, and all 14 canonical sets).
 *   4. Single atomic bone commit per frame on V2-migrated actions with strict
 *      disablement of legacy stabilizer, legacy ShowcaseSoftIk, and legacy
 *      Crossfader double-writes (`legacyDoubleWriteCount === 0`).
 *   5. Clean CharacterStudio hook slot (`registerCharacterStudio` /
 *      `getCharacterStudioHook`) ready for WP-AC25 without file conflicts.
 *
 * Pure engine-neutral ES module (zero `three` imports, zero `world/` imports).
 */

import {
  FACIAL_CHANNEL_BONES,
  MAX_CONTACT_RESIDUAL_M,
  MAX_STANCE_SLIP_M,
  POSE_COMMIT_STAGES,
  PRESENTATION_MODES,
  QUADRUPED_TOPOLOGIES,
  QUAT_IDENTITY,
  canonicalBendSignV2,
  compileRigBindPose,
  computeForwardKinematics,
  createMotionRuntimeStateV2,
  evaluateGaitV2,
  evaluateMotionPoseV2,
  isMigratedV2Action,
  parseMotionProgramV2,
  prepareMotionProgramV2,
  quatFromAxisAngle,
  quatFromEulerXyz,
  quatNormalize,
  quatRotateVec3,
  quatToEulerXyz,
  resolveMotionV2,
  sampleTimelineCombatPhaseV2,
  vec3Add,
  vec3Dist,
  vec3Len,
} from '../../core/creature_motion/MotionProgramRuntime.js';
import {
  LEAD_SWITCH_POLICIES,
  createStrideClock,
  localToWorldPoint,
} from '../../core/creature_motion/StrideClock.js';

export { PRESENTATION_MODES };

export const DEFAULT_SHORT_PATH_LENGTH_M = 10.0;
export const MIN_SHORT_PATH_LENGTH_M = 2.0;
export const MAX_SHORT_PATH_LENGTH_M = 30.0;
export const DEFAULT_TURN_DURATION_SEC = 0.45;
export const DEFAULT_PLAYBACK_SPEED = 1.0;
export const DEFAULT_COMBAT_LOOP_REST_MS = 240;

export const PRESENTATION_MODE_OPTIONS = Object.freeze([
  Object.freeze({ id: PRESENTATION_MODES.IN_PLACE, label: '原地' }),
  Object.freeze({ id: PRESENTATION_MODES.TREADMILL, label: '跑步机' }),
  Object.freeze({ id: PRESENTATION_MODES.REAL_MOVE, label: '实走' }),
]);

export const COMBAT_PHASE_LABELS_ZH = Object.freeze({
  windup: '起手蓄力',
  active: '判定生效',
  release: '动作释放',
  recovery: '收招后摇',
  cancel_window: '取消窗口',
  interrupted: '动作中断',
});

export const HUMANOID_COMBAT_SET_OPTIONS = Object.freeze([
  Object.freeze({
    id: '1h_sword',
    label: '单手剑',
    equipment: Object.freeze({ weaponClass: 'sword', grip: 'one_hand', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: 'polearm_spear',
    label: '长矛',
    equipment: Object.freeze({ weaponClass: 'spear', grip: 'two_hand', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: 'magic_staff',
    label: '法杖施法',
    equipment: Object.freeze({ weaponClass: 'staff', grip: 'two_hand', dominantHand: 'R', canCastMagic: true, hasShield: false }),
  }),
  Object.freeze({
    id: 'staff_melee',
    label: '法杖棍击',
    equipment: Object.freeze({ weaponClass: 'staff', grip: 'two_hand', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: 'bow_ranged',
    label: '长弓',
    equipment: Object.freeze({ weaponClass: 'bow', grip: 'bow', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: '2h_greatsword',
    label: '双手剑',
    equipment: Object.freeze({ weaponClass: 'greatsword', grip: 'two_hand', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: '2h_hammer',
    label: '重锤',
    equipment: Object.freeze({ weaponClass: 'hammer', grip: 'two_hand', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: 'sword_shield',
    label: '剑盾',
    equipment: Object.freeze({ weaponClass: 'sword', offhandClass: 'shield', grip: 'one_hand', dominantHand: 'R', canCastMagic: false, hasShield: true }),
  }),
  Object.freeze({
    id: '1h_axe',
    label: '单手斧',
    equipment: Object.freeze({ weaponClass: 'axe_1h', grip: 'one_hand', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: 'dagger_dual',
    label: '双匕首',
    equipment: Object.freeze({ weaponClass: 'dagger', offhandClass: 'dagger', grip: 'dual', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
  Object.freeze({
    id: 'magic_wand',
    label: '魔杖',
    equipment: Object.freeze({ weaponClass: 'wand', grip: 'one_hand', dominantHand: 'R', canCastMagic: true, hasShield: false }),
  }),
  Object.freeze({
    id: 'magic_hands',
    label: '徒手施法',
    equipment: Object.freeze({ weaponClass: null, grip: 'unarmed', dominantHand: 'R', canCastMagic: true, hasShield: false }),
  }),
  Object.freeze({
    id: 'hybrid_spellsword',
    label: '魔剑',
    equipment: Object.freeze({ weaponClass: 'sword', grip: 'one_hand', dominantHand: 'R', canCastMagic: true, hasShield: false }),
  }),
  Object.freeze({
    id: 'unarmed',
    label: '徒手格斗',
    equipment: Object.freeze({ weaponClass: null, grip: 'unarmed', dominantHand: 'R', canCastMagic: false, hasShield: false }),
  }),
]);

export const CURATED_SHOWCASE_COMBAT_SET_IDS = Object.freeze([
  '1h_sword',
  'polearm_spear',
  'magic_staff',
  'staff_melee',
  'bow_ranged',
  '2h_greatsword',
  'sword_shield',
  'unarmed',
]);

const COMBAT_SET_OPTION_BY_ID = new Map(HUMANOID_COMBAT_SET_OPTIONS.map((o) => [o.id, o]));
const QUADRUPED_TOPOLOGY_SET = new Set(QUADRUPED_TOPOLOGIES);
const FACIAL_BONE_SET = new Set(FACIAL_CHANNEL_BONES);
const VALID_MODES = new Set(Object.values(PRESENTATION_MODES));

const LOCOMOTION_ACTIVITIES = new Set([
  'walk',
  'walk_cycle',
  'quadruped_walk',
  'humanoid_walk',
  'avian_stride_walk',
  'trot',
  'trot_diagonal',
  'quadruped_trot',
  'canter',
  'canter_gallop',
  'run',
  'humanoid_run',
  'run_sprint',
  'avian_run',
  'gallop',
  'quadruped_gallop_transverse',
  'quadruped_gallop_rotary',
  'rotary_gallop',
  'gallop_bound',
  'sheep_gallop_left',
  'sheep_gallop_right',
  'bound',
  'stotting_leap',
  'sprint',
]);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smoothstep = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

// ============================================================================
// Module-level Motion Program v2 Cache & Async Loader (Browser + Node safe)
// ============================================================================

let _registeredProgramV2 = null;
let _programLoadPromise = null;
const _programListeners = new Set();

export function registerMotionProgramV2(programOrJson) {
  if (programOrJson == null) {
    _registeredProgramV2 = null;
    return null;
  }
  const parsed = parseMotionProgramV2(programOrJson);
  _registeredProgramV2 = parsed;
  for (const fn of _programListeners) {
    try {
      fn(parsed);
    } catch (_err) {
      // Ignore subscriber error
    }
  }
  return parsed;
}

export function getRegisteredMotionProgramV2() {
  return _registeredProgramV2;
}

export function clearRegisteredMotionProgramV2() {
  _registeredProgramV2 = null;
  _programLoadPromise = null;
}

export function onMotionProgramV2Loaded(listener) {
  if (typeof listener !== 'function') return () => {};
  _programListeners.add(listener);
  if (_registeredProgramV2) {
    try {
      listener(_registeredProgramV2);
    } catch (_err) {
      // Ignore subscriber error
    }
  }
  return () => {
    _programListeners.delete(listener);
  };
}

/**
 * Loads `motion_program.v2.json` via Node `fs.readFileSync` or browser `fetch`.
 * Safe in both Vite / GitHub Pages browser showcase and headless Node tests.
 */
export async function loadMotionProgramV2(sourcePath = './data/motion_library/motion_program.v2.json', { forceReload = false } = {}) {
  if (_registeredProgramV2 && !forceReload) {
    return { loaded: true, program: _registeredProgramV2, source: 'cache' };
  }
  if (_programLoadPromise && !forceReload) {
    return _programLoadPromise;
  }

  const run = async () => {
    const cleanSource = String(sourcePath || './data/motion_library/motion_program.v2.json').trim();
    const isNode =
      typeof process !== 'undefined' &&
      Boolean(process.versions?.node) &&
      !/^https?:\/\//i.test(cleanSource);

    if (isNode) {
      try {
        const [fsMod, pathMod] = await Promise.all([import('node:fs'), import('node:path')]);
        const candidates = [
          cleanSource,
          'public/data/motion_library/motion_program.v2.json',
          'data/motion_library/motion_program.v2.json',
        ];
        for (let i = 0; i < candidates.length; i += 1) {
          const full = pathMod.resolve(candidates[i]);
          if (!fsMod.existsSync(full)) continue;
          const text = fsMod.readFileSync(full, 'utf8');
          const program = registerMotionProgramV2(text);
          return { loaded: true, program, source: full };
        }
      } catch (_err) {
        // Fall through to unavailable
      }
      return { loaded: false, program: null, source: 'unavailable' };
    }

    if (typeof fetch === 'function') {
      try {
        const res = await fetch(cleanSource);
        if (res && res.ok) {
          const json = await res.json();
          const program = registerMotionProgramV2(json);
          return { loaded: true, program, source: cleanSource };
        }
      } catch (_err) {
        // Ignore fetch failure in offline environments
      }
    }
    return { loaded: false, program: null, source: 'unavailable' };
  };

  _programLoadPromise = run().finally(() => {
    if (!_registeredProgramV2) _programLoadPromise = null;
  });
  return _programLoadPromise;
}

// Auto-load in live browser showcase without affecting Node test cold-start.
if (typeof window !== 'undefined' && typeof fetch === 'function') {
  void loadMotionProgramV2('./data/motion_library/motion_program.v2.json');
}

// ============================================================================
// CharacterStudio Hook Slot (Ready for Wave-4 sibling WP-AC25)
// ============================================================================

let _registeredCharacterStudio = null;
const _characterStudioListeners = new Set();

export function registerCharacterStudio(studio) {
  if (studio !== null && studio !== undefined && typeof studio !== 'object') {
    throw new TypeError('registerCharacterStudio: expected a studio object or null');
  }
  _registeredCharacterStudio = studio ?? null;
  for (const fn of _characterStudioListeners) {
    try {
      fn(_registeredCharacterStudio);
    } catch (_err) {
      // Ignore subscriber error
    }
  }
  return _registeredCharacterStudio;
}

export function getCharacterStudioHook() {
  return _registeredCharacterStudio;
}

export function onCharacterStudioChanged(listener) {
  if (typeof listener !== 'function') return () => {};
  _characterStudioListeners.add(listener);
  return () => {
    _characterStudioListeners.delete(listener);
  };
}

// ============================================================================
// Pure Helpers: Locomotion, Combat Timelines, Equipment Presets & Rig Binding
// ============================================================================

export function isLocomotionActivity(activityKey) {
  const key = String(activityKey || '').trim().toLowerCase();
  return LOCOMOTION_ACTIVITIES.has(key);
}

export function defaultEquipmentForCombatSet(setId, overrides = {}) {
  const id = String(setId || '1h_sword').trim().toLowerCase();
  const preset = COMBAT_SET_OPTION_BY_ID.get(id);
  const base = preset
    ? {
        weaponClass: preset.equipment.weaponClass,
        offhandClass: preset.equipment.offhandClass ?? null,
        grip: preset.equipment.grip,
        dominantHand: preset.equipment.dominantHand,
        hasShield: Boolean(preset.equipment.hasShield),
        armLIntact: true,
        armRIntact: true,
        canCastMagic: Boolean(preset.equipment.canCastMagic),
        silenced: false,
      }
    : {
        weaponClass: 'sword',
        offhandClass: null,
        grip: 'one_hand',
        dominantHand: 'R',
        hasShield: false,
        armLIntact: true,
        armRIntact: true,
        canCastMagic: false,
        silenced: false,
      };
  if (overrides && typeof overrides === 'object') {
    return { ...base, ...overrides };
  }
  return base;
}

/**
 * Builds an authoritative combat ActionTimeline directly from `combatSetSpec.timingDefaultsMs`
 * so showcase combat animations follow real windup -> active -> release -> recovery -> cancel_window
 * windows rather than a hardcoded 1.55s loop.
 */
export function buildActionTimelineForCombatSet(combatSetSpec, startMs = 0, options = {}) {
  const d = combatSetSpec?.timingDefaultsMs ?? {};
  const windupMs = Math.max(40, Math.round(Number(options.windupMs ?? d.windupMs ?? 220)));
  const activeMs = Math.max(40, Math.round(Number(options.activeMs ?? d.activeMs ?? 180)));
  const recoveryMs = Math.max(60, Math.round(Number(options.recoveryMs ?? d.recoveryMs ?? 260)));
  const activeAtMs = startMs + windupMs;
  const recoverAtMs = activeAtMs + activeMs;
  const endMs = recoverAtMs + recoveryMs;
  const impactAtMs = activeAtMs + Math.floor(activeMs * 0.5);
  const rawCancel = Number(options.cancelAfterMs ?? d.cancelAfterMs ?? (windupMs + activeMs + Math.round(recoveryMs * 0.5)));
  const cancelAfterMs = clamp(Math.round(rawCancel), windupMs + activeMs + 1, windupMs + activeMs + recoveryMs - 1);

  return {
    actionId: Number.isFinite(options.actionId) ? options.actionId : 1,
    skillId: String(combatSetSpec?.setId || options.skillId || '1h_sword'),
    phase: 'windup',
    startMs,
    activeAtMs,
    recoverAtMs,
    endMs,
    impactAtMs,
    cancelAfterMs,
    elapsedMs: 0,
    cancelled: false,
  };
}

function readVec3Obj(v, fallback = [0, 0, 0]) {
  if (!v) return [...fallback];
  if (Array.isArray(v)) {
    return [
      Number.isFinite(v[0]) ? v[0] : fallback[0],
      Number.isFinite(v[1]) ? v[1] : fallback[1],
      Number.isFinite(v[2]) ? v[2] : fallback[2],
    ];
  }
  return [
    Number.isFinite(v.x) ? v.x : fallback[0],
    Number.isFinite(v.y) ? v.y : fallback[1],
    Number.isFinite(v.z) ? v.z : fallback[2],
  ];
}

function readNodeQuat(node) {
  if (node?.quaternion && Number.isFinite(node.quaternion.w)) {
    return quatNormalize([
      Number(node.quaternion.x) || 0,
      Number(node.quaternion.y) || 0,
      Number(node.quaternion.z) || 0,
      Number(node.quaternion.w) || 1,
    ]);
  }
  if (node?.rotation) {
    return quatFromEulerXyz(
      Number(node.rotation.x) || 0,
      Number(node.rotation.y) || 0,
      Number(node.rotation.z) || 0,
    );
  }
  return [0, 0, 0, 1];
}

function readNodeEuler(node) {
  if (node?.rotation && Number.isFinite(node.rotation.x)) {
    return [
      Number(node.rotation.x) || 0,
      Number(node.rotation.y) || 0,
      Number(node.rotation.z) || 0,
    ];
  }
  return quatToEulerXyz(readNodeQuat(node));
}

function shouldSkipSceneBoneNode(node, rootGroup) {
  if (!node || node === rootGroup || node.isMesh) return true;
  if (!node.name || typeof node.name !== 'string') return true;
  if (node.userData?.isTurn24EyeNode) return true;
  if (node.name === 'posture_gauge') return true;
  return false;
}

function buildCaseInsensitiveAliasLookup(program) {
  const exact = new Map();
  const lower = new Map();
  if (program) {
    const idx = prepareMotionProgramV2(program);
    for (const [alias, canon] of idx.aliasToCanonical.entries()) {
      exact.set(alias, canon);
      const l = alias.toLowerCase();
      if (!lower.has(l)) lower.set(l, canon);
    }
  }
  // Ensure underscore humanoid names always resolve cleanly even before program hydration
  const extraAliases = [
    ['upper_arm_L', 'upperArm.L'],
    ['upper_arm_R', 'upperArm.R'],
    ['forearm_L', 'forearm.L'],
    ['forearm_R', 'forearm.R'],
    ['shoulder_L', 'shoulder.L'],
    ['shoulder_R', 'shoulder.R'],
    ['hand_L', 'hand.L'],
    ['hand_R', 'hand.R'],
    ['thigh_L', 'thigh.L'],
    ['thigh_R', 'thigh.R'],
    ['shin_L', 'shin.L'],
    ['shin_R', 'shin.R'],
    ['eyelid_L', 'eyelid.L'],
    ['eyelid_R', 'eyelid.R'],
    ['brow_L', 'brow.L'],
    ['brow_R', 'brow.R'],
    ['hoof_FL', 'foot_FL'],
    ['hoof_FR', 'foot_FR'],
    ['hoof_BL', 'foot_BL'],
    ['hoof_BR', 'foot_BR'],
    ['wing_L_inner', 'wing_L_elbow'],
    ['wing_R_inner', 'wing_R_elbow'],
    ['wing_L_tip', 'wing_L_wrist'],
    ['wing_R_tip', 'wing_R_wrist'],
  ];
  for (const [alias, canon] of extraAliases) {
    if (!exact.has(alias)) exact.set(alias, canon);
    const l = alias.toLowerCase();
    if (!lower.has(l)) lower.set(l, canon);
  }
  return {
    canonicalize(rawName, topologyHint = null) {
      if (!rawName || typeof rawName !== 'string') return rawName;
      if (exact.has(rawName)) {
        const mapped = exact.get(rawName);
        // Preserve avian/quadruped `foot_L`/`foot_R` on non-humanoids while mapping humanoid `foot_L` cleanly
        if (topologyHint === 'humanoid' && (rawName === 'foot_L' || rawName === 'foot_l')) return 'foot.L';
        if (topologyHint === 'humanoid' && (rawName === 'foot_R' || rawName === 'foot_r')) return 'foot.R';
        return mapped;
      }
      const l = rawName.toLowerCase();
      if (lower.has(l)) return lower.get(l);
      return rawName;
    },
  };
}

function inferStructuredTopology(program, { topology, speciesId, handle, subject, discoveredRawNames }) {
  const idx = program ? prepareMotionProgramV2(program) : null;
  if (typeof topology === 'string' && topology.trim()) {
    const t = topology.trim().toLowerCase();
    if (!idx || idx.topologyById.has(t)) return t;
  }

  const entry = subject?.entry || null;
  const idCandidates = [
    speciesId,
    handle?.speciesId,
    entry?.speciesId,
    handle?.motionProfile?.speciesId,
    entry?.motionProfile?.speciesId,
    handle?.assetId,
    handle?.id,
    entry?.id,
  ].filter((v) => typeof v === 'string' && v.trim().length > 0);

  if (idx) {
    for (const raw of idCandidates) {
      const k = raw.trim().toLowerCase();
      const sp = idx.speciesById.get(k) ?? idx.speciesByAssetId.get(k);
      if (sp?.topology) return sp.topology;
      const override = idx.program.rigTopologies?.speciesTopologyOverrides?.[k];
      if (override) return override;
    }
  }

  const preset = String(
    handle?.motionFit?.preset ??
      entry?.motionFit?.preset ??
      handle?.anatomicalPreset ??
      entry?.anatomicalPreset ??
      '',
  )
    .trim()
    .toLowerCase();
  const archetype = String(
    handle?.archetype ??
      handle?.motionProfile?.archetype ??
      entry?.motionProfile?.archetype ??
      '',
  )
    .trim()
    .toLowerCase();

  // Check assetId tokens (pure ASCII structural IDs, NEVER Chinese display names)
  const idJoined = idCandidates.join(' ').toLowerCase();
  const cladeToken = String(
    entry?.speciesTaxonomy?.clade ??
      handle?.speciesTaxonomy?.clade ??
      handle?.motionProfile?.clade ??
      '',
  )
    .trim()
    .toLowerCase();

  // Check aquatic / amphibian / arachnid / winged_drake BEFORE generic gel/heavy/avian/humanoid presets!
  if (
    archetype === 'aquatic' ||
    archetype === 'serpentine_aquatic' ||
    preset === 'aquatic' ||
    preset === 'amphibian' ||
    cladeToken === 'aquatic_swimmer' ||
    cladeToken === 'amphibian_frog' ||
    /(?:trout|salmon|carp|bass|pike|perch|catfish|koi|eel|shark|whale|dolphin|tuna|cod|herring|minnow|goldfish|piranha|barracuda|seahorse|jellyfish|squid|octopus|nautilus|lobster|fish|frog|toad|newt|salamander|axolotl|tadpole)/.test(idJoined)
  ) {
    return 'aquatic';
  }
  if (
    archetype === 'crustacean_arachnid' ||
    archetype === 'arachnid' ||
    preset === 'arachnid' ||
    cladeToken === 'arachnid_insect' ||
    /(?:spider|arachnid|tarantula|weaver|scorpion|scorpking|crab|mantis|beetle|scarab|centipede|millipede|wasp|hornet|scythebug|insect|locust|cricket|cicada|firefly|butterfly|moth)|(?:^|_)(?:ant|bee|bug)(?:_|$)/.test(idJoined)
  ) {
    return 'arachnid';
  }
  if (
    archetype === 'winged_drake' ||
    archetype === 'dragon' ||
    cladeToken === 'dragon' ||
    /(?:dragon|drake|wyvern|wyrm|icedrake|firedrake|stormdrake)/.test(idJoined)
  ) {
    return 'winged_drake';
  }
  if (archetype === 'avian' || archetype === 'avian_winged' || preset === 'avian') return 'avian';
  if (archetype === 'serpentine') return 'serpentine';
  if (archetype === 'slime_elemental' || archetype === 'floating_ethereal' || preset === 'gel') return 'slime_amorphous';

  if (archetype === 'quadruped' || preset === 'ungulate' || preset === 'canid' || preset === 'heavy' || preset === 'plantigrade') {
    if (/(?:horse|stallion|mare|pony|colt|foal|donkey|mule|zebra|pegasus|unicorn|equine|mount_saddle)/.test(idJoined)) {
      return 'equine';
    }
    if (/(?:wolf|dog|hound|fox|husky|coyote|jackal|hyena|warg|feline|tabby|kitten|lion|tiger|panther|leopard|lynx|bobcat|wildcat|catfolk|canid|squirrel|hare|rabbit|bunny|mouse|rat|ferret|weasel|otter|marmot|chipmunk)|(?:^|_)cat(?:_|$)/.test(idJoined)) {
      return 'canid_felid';
    }
    if (/(?:bear|boar|pig|hog|swine|hippo|badger)/.test(idJoined)) {
      return 'swine_bear';
    }
    if (preset === 'canid') return 'canid_felid';
    if (preset === 'heavy' || preset === 'plantigrade') return 'swine_bear';
    return 'ruminant';
  }

  if (
    preset === 'humanoid' ||
    archetype === 'biped' ||
    archetype === 'humanoid' ||
    Boolean(handle?.avatar) ||
    entry?.rigProfile === 'avatar20' ||
    entry?.category === 'races_classes'
  ) {
    return 'humanoid';
  }

  // Fallback by structural bone names
  if (discoveredRawNames && discoveredRawNames.size > 0) {
    const lowerSet = new Set([...discoveredRawNames].map((n) => n.toLowerCase()));
    if (lowerSet.has('leg_fl_upper') && lowerSet.has('leg_bl_upper')) return 'ruminant';
    if (lowerSet.has('wing_l_shoulder') && lowerSet.has('leg_l_upper')) return 'avian';
    if (
      (lowerSet.has('upperarm.r') || lowerSet.has('upper_arm_r') || lowerSet.has('arm_r_upper')) &&
      (lowerSet.has('thigh.r') || lowerSet.has('thigh_r') || lowerSet.has('leg_r_upper'))
    ) {
      return 'humanoid';
    }
  }

  return 'humanoid';
}

function inferStructuredSpeciesId(program, { speciesId, handle, subject, topology }) {
  const idx = program ? prepareMotionProgramV2(program) : null;
  const entry = subject?.entry || null;
  const candidates = [
    speciesId,
    handle?.speciesId,
    entry?.speciesId,
    handle?.motionProfile?.speciesId,
    entry?.motionProfile?.speciesId,
    handle?.assetId,
    handle?.id,
    entry?.id,
  ].filter((v) => typeof v === 'string' && v.trim().length > 0);

  if (idx) {
    for (const raw of candidates) {
      const k = raw.trim().toLowerCase();
      const sp = idx.speciesById.get(k) ?? idx.speciesByAssetId.get(k);
      if (sp?.speciesId) return sp.speciesId;
    }
  }
  if (candidates.length > 0) return candidates[0];
  if (topology === 'humanoid') return 'humanoid_standard';
  if (topology === 'equine') return 'horse';
  if (topology === 'ruminant') return 'sheep';
  if (topology === 'avian') return 'chicken';
  return topology || 'humanoid_standard';
}

/**
 * Extracts an immutable canonical `RigBindPose` and live bone-target bindings
 * from a showcase Three.js `rootGroup` and/or `handle.joints`.
 */
export function extractRigFromShowcaseTarget(rootGroup, handle = null, subject = null, program = null, overrides = {}) {
  const rawNodesByName = new Map();
  const nodeParentRawName = new Map();

  // 1. Discover scene-graph bone nodes
  if (rootGroup && typeof rootGroup.traverse === 'function') {
    const visitedNodes = new Map();
    rootGroup.traverse((node) => {
      if (shouldSkipSceneBoneNode(node, rootGroup)) return;
      if (!rawNodesByName.has(node.name)) {
        rawNodesByName.set(node.name, node);
        visitedNodes.set(node, node.name);
      }
    });
    for (const [name, node] of rawNodesByName.entries()) {
      let cur = node.parent;
      let parentName = null;
      let guard = 0;
      while (cur && cur !== rootGroup && guard < 64) {
        if (visitedNodes.has(cur)) {
          parentName = visitedNodes.get(cur);
          break;
        }
        cur = cur.parent;
        guard += 1;
      }
      nodeParentRawName.set(name, parentName);
    }
  }

  // 2. Discover handle joint records (and link object3D if present)
  const jointRecordsByName = new Map();
  const ingestJointRecord = (rawName, rec) => {
    if (!rec || typeof rec !== 'object') return;
    const name = typeof rec.name === 'string' && rec.name ? rec.name : rawName;
    if (!name || typeof name !== 'string') return;
    if (!jointRecordsByName.has(name)) {
      jointRecordsByName.set(name, rec);
    }
    if (!rawNodesByName.has(name) && rec.object3D && typeof rec.object3D === 'object') {
      rawNodesByName.set(name, rec.object3D);
    }
  };

  const rawJoints = handle?.joints ?? handle?.avatar?.bones ?? handle?.bones ?? null;
  if (rawJoints instanceof Map) {
    for (const [k, v] of rawJoints.entries()) ingestJointRecord(k, v);
  } else if (Array.isArray(rawJoints)) {
    for (let i = 0; i < rawJoints.length; i += 1) ingestJointRecord(rawJoints[i]?.name, rawJoints[i]);
  } else if (rawJoints && typeof rawJoints === 'object') {
    for (const [k, v] of Object.entries(rawJoints)) ingestJointRecord(k, v);
  }

  const allRawNames = new Set([...rawNodesByName.keys(), ...jointRecordsByName.keys()]);
  const topology = inferStructuredTopology(program, {
    topology: overrides.topology,
    speciesId: overrides.speciesId,
    handle,
    subject,
    discoveredRawNames: allRawNames,
  });
  const speciesId = inferStructuredSpeciesId(program, {
    speciesId: overrides.speciesId,
    handle,
    subject,
    topology,
  });
  const aliasLookup = buildCaseInsensitiveAliasLookup(program);

  const canonicalBones = [];
  const seenCanonical = new Set();
  const targetsByCanonical = new Map();
  const targetsByRawName = new Map();
  const bindSnapshots = [];

  for (const rawName of allRawNames) {
    const canon = aliasLookup.canonicalize(rawName, topology);
    const sceneNode = rawNodesByName.get(rawName) || null;
    const jointRec = jointRecordsByName.get(rawName) || null;
    const restPos = sceneNode?.position
      ? readVec3Obj(sceneNode.position, [0, 0, 0])
      : readVec3Obj(jointRec?.pivotLocal ?? jointRec?.position, [0, 0, 0]);
    const restQuat = sceneNode
      ? readNodeQuat(sceneNode)
      : readNodeQuat(jointRec);
    const restEuler = sceneNode
      ? readNodeEuler(sceneNode)
      : readNodeEuler(jointRec);
    const restScale = sceneNode?.scale
      ? readVec3Obj(sceneNode.scale, [1, 1, 1])
      : [1, 1, 1];

    const target = {
      rawName,
      canonicalName: canon,
      sceneNode,
      jointRec,
      restPos: Object.freeze(restPos),
      restQuat: Object.freeze(restQuat),
      restEuler: Object.freeze(restEuler),
      restScale: Object.freeze(restScale),
    };
    targetsByRawName.set(rawName, target);
    bindSnapshots.push(target);

    if (!seenCanonical.has(canon)) {
      seenCanonical.add(canon);
      targetsByCanonical.set(canon, target);

      const rawParent =
        nodeParentRawName.get(rawName) ??
        (typeof jointRec?.parentId === 'string' ? jointRec.parentId : typeof jointRec?.parent === 'string' ? jointRec.parent : null);
      const canonParent = rawParent ? aliasLookup.canonicalize(rawParent, topology) : null;

      canonicalBones.push({
        name: canon,
        parent: canonParent && canonParent !== canon ? canonParent : null,
        bindLocalOffsetM: restPos,
        bindLocalRotation: restQuat,
        isMain: Boolean(jointRec?.main) || canon === 'pelvis',
      });
    }
  }

  // Build limbChains canonicalizing bone names if handle.motionFit.contacts exists
  let canonicalMotionFit = null;
  const rawFit = handle?.motionFit ?? subject?.entry?.motionFit ?? null;
  const limbChildBones = new Set();
  if (rawFit && Array.isArray(rawFit.contacts)) {
    canonicalMotionFit = {
      ...rawFit,
      contacts: rawFit.contacts.map((c) => {
        const mappedChain = Array.isArray(c.chain) ? c.chain.map((b) => aliasLookup.canonicalize(b, topology)) : [];
        if (mappedChain.length >= 2) limbChildBones.add(mappedChain[1]);
        if (mappedChain.length >= 3) limbChildBones.add(mappedChain[2]);
        // Keep soleLocalOffsetM zero when a 3rd end bone exists so Stage 6 targets the
        // ankle plane (groundYM + restSoleOffsetY) without double-counting hoof thickness in pelvis drop.
        const soleAt = mappedChain.length >= 3
          ? [0, 0, 0]
          : Array.isArray(c.at) && Number.isFinite(c.at[1])
            ? [0, c.at[1], 0]
            : [0, 0, 0];
        return {
          ...c,
          chain: mappedChain,
          at: soleAt,
        };
      }),
    };
  }

  // Preserve TRUE bindLocalOffsetM (never flatten pre-bent hind hocks/stifles to [0, -len, 0]!).
  // Stage 6 Soft-IK accounts for sculpted rest bend angles directly so pre-bent limbs are never
  // double-folded and proximal hip sockets never tear open.
  const preRigInput = {
    rigId: String(handle?.assetId ?? handle?.id ?? subject?.entry?.id ?? speciesId ?? 'showcase_rig_v2'),
    topology,
    bones: canonicalBones,
    ...(canonicalMotionFit ? { motionFit: canonicalMotionFit } : {}),
    ...(Array.isArray(handle?.sockets) ? { sockets: handle.sockets } : {}),
    ...(Array.isArray(handle?.anchors) ? { anchors: handle.anchors } : {}),
  };

  const preBindPose = compileRigBindPose(preRigInput, program);

  // Measure real rig geometry from immutable bind FK + live mesh vertices/bounds so V2 gait
  // and rest postures adapt accurately to every creature's true height, belly keel, and rest bends!
  const bindFk = computeForwardKinematics(preBindPose);
  const chainMetrics = new Map();
  let minBindFootY = Infinity;
  let sumHipY = 0;
  let hipCount = 0;
  let sumLegLen = 0;
  const restBendRadByChain = Object.create(null);
  for (const chain of preBindPose.limbChains) {
    const upperIdx = preBindPose.boneIndex[chain.bones[0]];
    const lowerIdx = preBindPose.boneIndex[chain.bones[1]];
    const endBoneName = chain.bones[2] ?? chain.bones[1];
    const endIdx = preBindPose.boneIndex[endBoneName];
    if (upperIdx == null || lowerIdx == null) continue;
    const upper = preBindPose.bones[upperIdx];
    const lower = preBindPose.bones[lowerIdx];
    const end = endIdx != null ? preBindPose.bones[endIdx] : null;
    const l1 = Math.max(0.02, vec3Len(lower.bindLocalOffsetM));
    const l2 = Math.max(0.02, end && end !== lower ? vec3Len(end.bindLocalOffsetM) : vec3Len(chain.soleLocalOffsetM));
    const totalLen = l1 + l2;
    const hipBind = bindFk.worldPos[upper.name] ?? [0, totalLen, 0];
    const endBind = bindFk.worldPos[endBoneName] ?? [hipBind[0], 0, hipBind[2]];
    const soleWorld = vec3Add(endBind, quatRotateVec3(bindFk.worldRot[endBoneName] ?? QUAT_IDENTITY, chain.soleLocalOffsetM));
    if (soleWorld[1] < minBindFootY) minBindFootY = soleWorld[1];
    sumHipY += hipBind[1];
    sumLegLen += Math.max(0.05, hipBind[1]);
    hipCount += 1;

    // Measure sculpted rest hinge angle in YZ sagittal plane
    const uVec = lower.bindLocalOffsetM;
    const lVec = end && end !== lower ? end.bindLocalOffsetM : chain.soleLocalOffsetM;
    if (vec3Len(uVec) > 1e-4 && vec3Len(lVec) > 1e-4) {
      const thU = Math.atan2(-uVec[2], -uVec[1]);
      const thL = Math.atan2(-lVec[2], -lVec[1]);
      let rb = thL - thU;
      while (rb > Math.PI) rb -= 2 * Math.PI;
      while (rb < -Math.PI) rb += 2 * Math.PI;
      if (Number.isFinite(rb)) restBendRadByChain[chain.id] = rb;
    }

    chainMetrics.set(chain.id, {
      chain,
      upperName: upper.name,
      lowerName: lower.name,
      endName: endBoneName,
      l1,
      l2,
      totalLen,
      hipBindM: hipBind,
      endBindM: endBind,
      soleBindM: soleWorld,
      restSoleOffsetY: Math.abs(chain.soleLocalOffsetM[1]) < 1e-5 ? Math.max(0, soleWorld[1]) : 0,
      hipHeightAboveSoleM: Math.max(0.05, hipBind[1] - soleWorld[1]),
      lateralOffsetX: hipBind[0],
      foreAftOffsetZ: hipBind[2],
    });
  }

  // Measure actual torso/belly keel lowest Y and overall body bounds in bind pose
  let measuredBodyMinY = Number.isFinite(handle?.bounds?.min?.y) ? handle.bounds.min.y : 0;
  let measuredBodyMaxY = Number.isFinite(handle?.bounds?.max?.y) ? handle.bounds.max.y : null;
  let measuredBellyMinY = Infinity;
  let measuredBellyHalfW = null;
  for (const [rawName, target] of targetsByRawName.entries()) {
    if (!/^(torso|chest|pelvis|abdomen|body)$/i.test(rawName)) continue;
    const wPos = bindFk.worldPos[target.canonicalName];
    const node = target.sceneNode;
    const bufs = Array.isArray(node?.buffers) ? node.buffers : null;
    if (wPos && bufs) {
      let localMinY = Infinity, localMinX = Infinity, localMaxX = -Infinity;
      for (const buf of bufs) {
        const pa = buf?.positions;
        if (!pa || pa.length < 3) continue;
        for (let i = 0; i < pa.length; i += 3) {
          if (pa[i] < localMinX) localMinX = pa[i];
          if (pa[i] > localMaxX) localMaxX = pa[i];
          if (pa[i + 1] < localMinY) localMinY = pa[i + 1];
        }
      }
      if (Number.isFinite(localMinY)) {
        const wy = wPos[1] + localMinY;
        if (wy < measuredBellyMinY) measuredBellyMinY = wy;
      }
      if (Number.isFinite(localMinX) && Number.isFinite(localMaxX)) {
        const hw = (localMaxX - localMinX) * 0.5;
        if (hw > 0.01 && (measuredBellyHalfW == null || hw > measuredBellyHalfW)) {
          measuredBellyHalfW = hw;
        }
      }
    }
  }
  const avgHipY = hipCount > 0 ? sumHipY / hipCount : null;
  const avgLegLen = hipCount > 0 ? sumLegLen / hipCount : null;
  const bodyHeightM = measuredBodyMaxY != null ? Math.max(0.12, measuredBodyMaxY - measuredBodyMinY) : (avgHipY ? avgHipY * 1.9 : null);
  const bellyKeelRestYM = Number.isFinite(measuredBellyMinY)
    ? Math.max(0.02, measuredBellyMinY - measuredBodyMinY)
    : avgHipY != null
      ? Math.max(0.04, avgHipY * 0.62)
      : null;
  const rigMetrics = {
    ...(bodyHeightM != null ? { bodyHeightM } : {}),
    ...(avgLegLen != null ? { legLengthM: avgLegLen } : {}),
    ...(avgHipY != null ? { hipHeightM: avgHipY } : {}),
    ...(bellyKeelRestYM != null ? { bellyKeelRestYM } : {}),
    ...(measuredBellyHalfW != null ? { bellyHalfWidthM: measuredBellyHalfW } : {}),
    restBendRadByChain: Object.freeze(restBendRadByChain),
  };

  const bindPose = compileRigBindPose({ ...preRigInput, rigMetrics }, program);

  return {
    topology,
    speciesId,
    isHumanoid: topology === 'humanoid',
    bindPose,
    bindFk,
    chainMetrics,
    targetsByCanonical,
    targetsByRawName,
    bindSnapshots,
    minBindFootY: Number.isFinite(minBindFootY) ? minBindFootY : 0,
  };
}

// ============================================================================
// MotionStageV2: Single Authoritative Showcase Motion Stage Controller
// ============================================================================

export class MotionStageV2 {
  constructor(options = {}) {
    this._program = options.program
      ? parseMotionProgramV2(options.program)
      : getRegisteredMotionProgramV2();
    this._rootGroup = options.rootGroup ?? null;
    this._handle = options.handle ?? null;
    this._subject = options.subject ?? (this._handle ? { handle: this._handle } : null);
    this._overrides = {
      topology: options.topology ?? null,
      speciesId: options.speciesId ?? null,
    };

    // Origin transform of the rootGroup so switching modes restores exact placement
    this._originPosM = this._rootGroup?.position
      ? readVec3Obj(this._rootGroup.position, [0, 0, 0])
      : [0, 0, 0];
    this._originYawRad = Number.isFinite(this._rootGroup?.rotation?.y)
      ? Number(this._rootGroup.rotation.y)
      : 0;
    this._groundYM = Number.isFinite(options.groundYM) ? options.groundYM : 0;

    // Presentation mode & real_move short-path configuration
    const initMode = VALID_MODES.has(options.presentationMode)
      ? options.presentationMode
      : PRESENTATION_MODES.IN_PLACE;
    this._presentationMode = initMode;
    this._presentationModePinnedByUser = Boolean(options.presentationMode);
    this._autoTreadmillForLocomotion = options.autoTreadmillForLocomotion === true;
    this._shortPathLengthM = clamp(
      Number.isFinite(options.shortPathLengthM) ? options.shortPathLengthM : DEFAULT_SHORT_PATH_LENGTH_M,
      MIN_SHORT_PATH_LENGTH_M,
      MAX_SHORT_PATH_LENGTH_M,
    );
    this._realMoveLoopStyle = options.realMoveLoopStyle === 'loop_reset' ? 'loop_reset' : 'turn_around';
    this._turnDurationSec = clamp(
      Number.isFinite(options.turnDurationSec) ? options.turnDurationSec : DEFAULT_TURN_DURATION_SEC,
      0.08,
      2.0,
    );

    // Unified stage clock (explicitly separated from camera distance!)
    this._simMs = 0;
    this._prevSimMs = 0;
    this._lastDtSec = 0;
    this._paused = Boolean(options.paused);
    this._playbackSpeed = clamp(
      Number.isFinite(options.playbackSpeed) ? options.playbackSpeed : DEFAULT_PLAYBACK_SPEED,
      0.1,
      4.0,
    );
    this._frameIndex = 0;

    // Actor spatial state (for real_move) and treadmill belt state
    this._actorWorldPosM = [0, 0, 0];
    this._actorYawRad = 0;
    this._pathHeading = 1;
    this._turnActive = false;
    this._turnElapsedSec = 0;
    this._turnStartYaw = 0;
    this._turnEndYaw = 0;
    this._turnAroundCount = 0;
    this._loopResetCount = 0;
    this._stanceAnchorReleaseCount = 0;
    this._beltVelocityMps = 0;
    this._beltOffsetM = 0;
    this._travelDistanceM = 0;
    this._lead = options.lead === 'R' ? 'R' : 'L';
    this._speedOverrideMps = Number.isFinite(options.speedMps) ? options.speedMps : null;

    // Active clip / combat set / timeline / environment state
    this._activeClip = String(options.initialClip || 'idle');
    this._activeCombatSetId = options.combatSetId ?? null;
    this._equipment = this._activeCombatSetId
      ? defaultEquipmentForCombatSet(this._activeCombatSetId, options.equipment)
      : options.equipment ?? null;
    this._environment = {
      surface: 'land',
      groundYM: this._groundYM,
      groundNormal: [0, 1, 0],
      waterDepthM: 0,
      availableAnchors: [],
      ...(options.environment && typeof options.environment === 'object' ? options.environment : {}),
    };
    this._combatActionId = 0;
    this._combatTimeline = null;
    this._combatLoopEnabled = options.combatLoop !== false;
    this._combatRepeatRestMs = DEFAULT_COMBAT_LOOP_REST_MS;
    this._combatPhase = null;
    this._combatPhaseU = 0;
    this._combatInterruptStartedMs = null;

    // Legacy pass hooks (strictly bypassed on V2 actions, preserved for explicit legacy route)
    this._legacyHooks = {
      stabilizer: options.legacyHooks?.stabilizer ?? null,
      softIkRig: options.legacyHooks?.softIkRig ?? null,
      crossfader: options.legacyHooks?.crossfader ?? null,
      cueDriver: options.legacyHooks?.cueDriver ?? null,
    };

    // Optional per-instance CharacterStudio hook override (falls back to global WP-AC25 hook)
    this._instanceCharacterStudio = options.characterStudio ?? null;

    // Runtime state & stride clock
    this._strideClock = createStrideClock({ initialLead: this._lead });
    this._motionStateV2 = createMotionRuntimeStateV2({
      simMs: 0,
      lead: this._lead,
      presentationMode: this._presentationMode,
    });
    this._prevFootStance = new Map();
    this._stanceAnchors = new Map();

    // Rig compilation
    this._rig = null;
    this._disposed = false;
    this._lastRoute = 'legacy';
    this._lastIsV2Migrated = false;
    this._lastResolved = null;
    this._lastEvalResult = null;
    this._lastBoneCommitCount = 0;
    this._legacyDoubleWriteCount = 0;
    this._lastMaxFootResidualM = 0;
    this._lastMaxFootSlipM = 0;
    this._lastActiveLayers = [];

    // Subscribe to async browser program load if not yet hydrated
    this._unsubProgramLoad = null;
    if (!this._program) {
      this._unsubProgramLoad = onMotionProgramV2Loaded((prog) => {
        if (!this._disposed && !this._program && prog) {
          this.setMotionProgram(prog);
        }
      });
    }

    this._compileRig();
    this._syncLegacyBypassState(this._resolveCurrentClip());
  }

  _compileRig() {
    this._rig = extractRigFromShowcaseTarget(
      this._rootGroup,
      this._handle,
      this._subject,
      this._program,
      this._overrides,
    );
  }

  setMotionProgram(program) {
    if (this._disposed) return false;
    this._program = program ? parseMotionProgramV2(program) : null;
    this._compileRig();
    this._syncLegacyBypassState(this._resolveCurrentClip());
    return Boolean(this._program);
  }

  getMotionProgram() {
    return this._program;
  }

  setLegacyHooks(hooks = {}) {
    if (this._disposed) return;
    if (hooks && typeof hooks === 'object') {
      if ('stabilizer' in hooks) this._legacyHooks.stabilizer = hooks.stabilizer ?? null;
      if ('softIkRig' in hooks) this._legacyHooks.softIkRig = hooks.softIkRig ?? null;
      if ('crossfader' in hooks) this._legacyHooks.crossfader = hooks.crossfader ?? null;
      if ('cueDriver' in hooks) this._legacyHooks.cueDriver = hooks.cueDriver ?? null;
    }
    this._syncLegacyBypassState(this._resolveCurrentClip());
  }

  // ---- CharacterStudio hook slot (WP-AC25 integration surface) ----

  registerCharacterStudio(studio) {
    if (studio !== null && studio !== undefined && typeof studio !== 'object') {
      throw new TypeError('MotionStageV2.registerCharacterStudio: expected object or null');
    }
    this._instanceCharacterStudio = studio ?? null;
    return this._instanceCharacterStudio;
  }

  getCharacterStudioHook() {
    return this._instanceCharacterStudio ?? getCharacterStudioHook();
  }

  // ---- Topology & rig getters ----

  get topology() {
    return this._rig?.topology ?? 'humanoid';
  }

  get speciesId() {
    return this._rig?.speciesId ?? 'humanoid_standard';
  }

  get isHumanoid() {
    return Boolean(this._rig?.isHumanoid);
  }

  get bindPose() {
    return this._rig?.bindPose ?? null;
  }

  // ---- Unified Stage Clock Controls ----

  pause() {
    this._paused = true;
    return this._paused;
  }

  resume() {
    this._paused = false;
    return this._paused;
  }

  setPaused(paused) {
    this._paused = Boolean(paused);
    return this._paused;
  }

  isPaused() {
    return this._paused;
  }

  setPlaybackSpeed(speed) {
    if (!Number.isFinite(speed) || speed <= 0) {
      throw new RangeError('MotionStageV2.setPlaybackSpeed: expected finite speed > 0');
    }
    this._playbackSpeed = clamp(speed, 0.1, 4.0);
    return this._playbackSpeed;
  }

  getPlaybackSpeed() {
    return this._playbackSpeed;
  }

  getStageClock() {
    return {
      simMs: this._simMs,
      elapsedSec: this._simMs / 1000,
      lastDtSec: this._lastDtSec,
      paused: this._paused,
      playbackSpeed: this._playbackSpeed,
      frameIndex: this._frameIndex,
      travelDistanceM: this._travelDistanceM,
    };
  }

  // ---- Presentation Mode Controls (in_place / treadmill / real_move) ----

  getPresentationMode() {
    return this._presentationMode;
  }

  setPresentationMode(mode, { userPinned = true, shortPathLengthM, realMoveLoopStyle } = {}) {
    if (!VALID_MODES.has(mode)) {
      throw new TypeError(`MotionStageV2.setPresentationMode: invalid mode "${mode}"`);
    }
    if (Number.isFinite(shortPathLengthM)) {
      this._shortPathLengthM = clamp(shortPathLengthM, MIN_SHORT_PATH_LENGTH_M, MAX_SHORT_PATH_LENGTH_M);
    }
    if (realMoveLoopStyle === 'turn_around' || realMoveLoopStyle === 'loop_reset') {
      this._realMoveLoopStyle = realMoveLoopStyle;
    }
    const changed = mode !== this._presentationMode;
    this._presentationMode = mode;
    if (userPinned) this._presentationModePinnedByUser = true;

    if (changed) {
      this.releaseStanceAnchors('mode_change');
      this._turnActive = false;
      this._turnElapsedSec = 0;
      this._pathHeading = 1;
      if (mode !== PRESENTATION_MODES.TREADMILL) {
        this._beltOffsetM = 0;
        this._beltVelocityMps = 0;
      }
      if (mode !== PRESENTATION_MODES.REAL_MOVE) {
        this._actorWorldPosM = [0, 0, 0];
        this._actorYawRad = 0;
        this._applyRootTransform();
      }
    }
    return this._presentationMode;
  }

  cyclePresentationMode() {
    const order = [PRESENTATION_MODES.IN_PLACE, PRESENTATION_MODES.TREADMILL, PRESENTATION_MODES.REAL_MOVE];
    const idx = order.indexOf(this._presentationMode);
    const next = order[(idx + 1) % order.length];
    return this.setPresentationMode(next, { userPinned: true });
  }

  setShortPathLengthM(lengthM) {
    if (!Number.isFinite(lengthM)) throw new RangeError('Expected finite shortPathLengthM');
    this._shortPathLengthM = clamp(lengthM, MIN_SHORT_PATH_LENGTH_M, MAX_SHORT_PATH_LENGTH_M);
    return this._shortPathLengthM;
  }

  setRealMoveLoopStyle(style) {
    if (style !== 'turn_around' && style !== 'loop_reset') {
      throw new TypeError(`Invalid realMoveLoopStyle: ${style}`);
    }
    this._realMoveLoopStyle = style;
    return this._realMoveLoopStyle;
  }

  releaseStanceAnchors(reason = 'manual') {
    if (this._stanceAnchors.size > 0 || this._prevFootStance.size > 0) {
      this._stanceAnchorReleaseCount += 1;
    }
    this._stanceAnchors.clear();
    this._prevFootStance.clear();
    // Clear strideClock internal footLocks while preserving unwrapped cycle / travelDistanceM
    const snap = this._strideClock.getState();
    for (const cid of Object.keys(snap.footLocks || {})) {
      this._strideClock.updateFootLock({
        contactId: cid,
        stance: false,
        nominalLocalM: [0, 0, 0],
        actorWorldPosM: this._actorWorldPosM,
        actorYawRad: this._actorYawRad,
        presentationMode: this._presentationMode,
      });
    }
    if (this._motionStateV2?.previousContacts) {
      for (const k of Object.keys(this._motionStateV2.previousContacts)) {
        delete this._motionStateV2.previousContacts[k];
      }
    }
    return { released: true, reason, releaseCount: this._stanceAnchorReleaseCount };
  }

  // ---- Clip, Environment, Equipment & Combat Set Selection ----

  setEnvironment(envPatch = {}) {
    if (envPatch && typeof envPatch === 'object') {
      this._environment = { ...this._environment, ...envPatch };
      if (Number.isFinite(envPatch.groundYM)) this._groundYM = envPatch.groundYM;
    }
    this._syncLegacyBypassState(this._resolveCurrentClip());
    return { ...this._environment };
  }

  setEquipment(equipment = null) {
    this._equipment = equipment && typeof equipment === 'object' ? { ...equipment } : null;
    this._syncLegacyBypassState(this._resolveCurrentClip());
    return this._equipment;
  }

  setSpeedOverrideMps(speedMps) {
    this._speedOverrideMps = Number.isFinite(speedMps) ? speedMps : null;
  }

  setLead(lead) {
    if (lead !== 'L' && lead !== 'R') throw new TypeError('Invalid lead (expected L or R)');
    this._lead = lead;
  }

  getAvailableCombatSets() {
    if (!this.isHumanoid) return [];
    return HUMANOID_COMBAT_SET_OPTIONS;
  }

  getCombatSet() {
    return this._activeCombatSetId;
  }

  setCombatSet(setId, equipmentOverride = null, { activate = true, loop = true } = {}) {
    if (setId == null || setId === '') {
      this._activeCombatSetId = null;
      this._combatTimeline = null;
      this._combatPhase = null;
      this._combatPhaseU = 0;
      return null;
    }
    const cleanId = String(setId).trim().toLowerCase();
    this._activeCombatSetId = cleanId;
    this._equipment = defaultEquipmentForCombatSet(cleanId, equipmentOverride || undefined);
    this._combatLoopEnabled = Boolean(loop);
    if (activate) {
      this.setClip(cleanId, { combatSetId: cleanId, equipment: this._equipment, resetTimeline: true });
    } else {
      this._syncLegacyBypassState(this._resolveCurrentClip());
    }
    return this._activeCombatSetId;
  }

  triggerCombatAction({ setId = this._activeCombatSetId, loop = this._combatLoopEnabled, equipment = null } = {}) {
    const targetId = setId ?? this._activeClip;
    if (equipment) {
      this._equipment = defaultEquipmentForCombatSet(targetId, equipment);
    } else if (!this._equipment && COMBAT_SET_OPTION_BY_ID.has(String(targetId).toLowerCase())) {
      this._equipment = defaultEquipmentForCombatSet(targetId);
    }
    this._combatLoopEnabled = Boolean(loop);
    this._combatInterruptStartedMs = null;
    this._combatActionId += 1;
    const combatSetSpec = this._lookupCombatSetSpec(targetId);
    this._combatTimeline = buildActionTimelineForCombatSet(combatSetSpec, this._simMs, {
      actionId: this._combatActionId,
      skillId: targetId,
    });
    this._combatPhase = 'windup';
    this._combatPhaseU = 0;
    return this._combatTimeline;
  }

  cancelCombatAction() {
    if (!this._combatTimeline) return false;
    this._combatTimeline = {
      ...this._combatTimeline,
      cancelled: true,
      phase: 'cancelled',
      elapsedMs: Math.max(0, this._simMs - this._combatTimeline.startMs),
    };
    this._combatInterruptStartedMs = this._simMs;
    this._combatPhase = 'interrupted';
    this._combatPhaseU = 0;
    return true;
  }

  getCombatTimelineState() {
    return {
      combatSetId: this._activeCombatSetId,
      timeline: this._combatTimeline ? { ...this._combatTimeline } : null,
      phase: this._combatPhase,
      phaseLabelZh: this._combatPhase ? COMBAT_PHASE_LABELS_ZH[this._combatPhase] ?? this._combatPhase : null,
      phaseU: this._combatPhaseU,
      equipment: this._equipment ? { ...this._equipment } : null,
    };
  }

  _lookupCombatSetSpec(token) {
    if (!this._program || !token) return null;
    const idx = prepareMotionProgramV2(this._program);
    const k = String(token).trim().toLowerCase();
    return idx.combatSetById.get(k) ?? idx.combatSetBySkillAlias.get(k) ?? idx.combatSetByLegacyAlias.get(k) ?? null;
  }

  setClip(clipKey, options = {}) {
    const nextClip = String(clipKey || 'idle').trim();
    const prevRoute = this._lastRoute;
    const prevClip = this._activeClip;
    this._activeClip = nextClip;

    if (options.combatSetId !== undefined) {
      this._activeCombatSetId = options.combatSetId;
    } else if (this.isHumanoid && COMBAT_SET_OPTION_BY_ID.has(nextClip.toLowerCase())) {
      this._activeCombatSetId = nextClip.toLowerCase();
      if (!options.equipment) {
        this._equipment = defaultEquipmentForCombatSet(this._activeCombatSetId);
      }
    } else if (!COMBAT_SET_OPTION_BY_ID.has(nextClip.toLowerCase())) {
      this._combatTimeline = null;
      this._combatPhase = null;
      this._combatPhaseU = 0;
    }

    if (options.equipment) {
      this._equipment = { ...options.equipment };
    }
    if (options.environment) {
      this._environment = { ...this._environment, ...options.environment };
    }

    if (
      this._autoTreadmillForLocomotion &&
      !this._presentationModePinnedByUser &&
      isLocomotionActivity(nextClip) &&
      this._presentationMode === PRESENTATION_MODES.IN_PLACE
    ) {
      this._presentationMode = PRESENTATION_MODES.TREADMILL;
    }

    const resolved = this._resolveCurrentClip(options);
    this._syncLegacyBypassState(resolved);

    // Clean transition between V2 and legacy routes: restore bind pose so zero residual leaks
    if (prevRoute === 'v2' && resolved.route !== 'v2') {
      this.releaseStanceAnchors('v2_to_legacy');
      this.restoreBindPose();
      this._beltVelocityMps = 0;
      this._beltOffsetM = 0;
      this._actorWorldPosM = [0, 0, 0];
      this._actorYawRad = 0;
      this._applyRootTransform();
    } else if (prevClip !== nextClip) {
      this.releaseStanceAnchors('clip_change');
    }

    if (resolved.route === 'v2' && resolved.kind === 'combat') {
      if (options.resetTimeline !== false || !this._combatTimeline || this._combatTimeline.skillId !== resolved.combatSetId) {
        this.triggerCombatAction({ setId: resolved.combatSetId, loop: this._combatLoopEnabled });
      }
    }

    return resolved;
  }

  getActiveClip() {
    return this._activeClip;
  }

  // ---- Route Resolution & Legacy Double-Write Protection ----

  _resolveCurrentClip(options = {}) {
    if (!this._program) {
      return {
        ok: true,
        route: 'legacy',
        isV2Migrated: false,
        legacyOverrideSkipped: false,
        kind: 'legacy',
        requestedActivity: this._activeClip,
        resolvedTopology: this.topology,
        speciesId: this.speciesId,
        presentationMode: this._presentationMode,
        reason: 'motion_program_v2_not_loaded',
      };
    }

    const preferV2Posture =
      options.preferV2Posture !== undefined
        ? Boolean(options.preferV2Posture)
        : !Boolean(options.hasPreviewGauge);

    const request = {
      activity: this._activeClip,
      ...(this._activeCombatSetId && this._activeClip.toLowerCase() === this._activeCombatSetId ? { combatSetId: this._activeCombatSetId } : {}),
      topology: this.topology,
      speciesId: this.speciesId,
      assetId: this._handle?.assetId ?? this._subject?.entry?.id ?? this.speciesId,
      presentationMode: this._presentationMode,
      preferV2Posture,
      equipment: this._equipment ?? undefined,
      environment: this._environment,
      boundAnchors: this._rig?.bindPose?.boundAnchors ?? [],
    };

    const resolved = resolveMotionV2(this._program, request);
    this._lastResolved = resolved;
    this._lastRoute = resolved.route ?? 'legacy';
    this._lastIsV2Migrated = Boolean(resolved.isV2Migrated);
    return resolved;
  }

  resolveClip(clipKey = this._activeClip, options = {}) {
    if (!this._program) {
      return {
        ok: true,
        route: 'legacy',
        isV2Migrated: false,
        legacyOverrideSkipped: false,
        kind: 'legacy',
        requestedActivity: String(clipKey || ''),
      };
    }
    const key = String(clipKey || '').trim();
    const isCombat = this.isHumanoid && COMBAT_SET_OPTION_BY_ID.has(key.toLowerCase());
    const eq = options.equipment ?? (isCombat ? defaultEquipmentForCombatSet(key) : this._equipment);
    return resolveMotionV2(this._program, {
      activity: key,
      ...(isCombat ? { combatSetId: key.toLowerCase() } : {}),
      topology: this.topology,
      speciesId: this.speciesId,
      assetId: this._handle?.assetId ?? this._subject?.entry?.id ?? this.speciesId,
      presentationMode: options.presentationMode ?? this._presentationMode,
      preferV2Posture: options.preferV2Posture !== undefined ? Boolean(options.preferV2Posture) : !Boolean(options.hasPreviewGauge),
      equipment: eq ?? undefined,
      environment: options.environment ?? this._environment,
      boundAnchors: this._rig?.bindPose?.boundAnchors ?? [],
    });
  }

  isV2Action(clipKey = this._activeClip, options = {}) {
    if (!this._program) return false;
    const key = String(clipKey || '').trim();
    if (!key) return false;
    if (options.hasPreviewGauge && this.topology === 'humanoid' && (key === 'sit' || key === 'lie_down')) {
      return false;
    }
    return isMigratedV2Action(this._program, key, {
      topology: this.topology,
      speciesId: this.speciesId,
      preferV2Posture: options.preferV2Posture !== undefined ? Boolean(options.preferV2Posture) : !Boolean(options.hasPreviewGauge),
    });
  }

  _syncLegacyBypassState(resolved) {
    const bypass = Boolean(resolved && (resolved.route === 'v2' || resolved.isV2Migrated === true));
    this._legacyHooks.stabilizer?.setV2Bypass?.(bypass);
    this._legacyHooks.softIkRig?.setV2Bypass?.(bypass);
    this._legacyHooks.crossfader?.setV2Bypass?.(bypass);
    this._legacyHooks.cueDriver?.setV2Bypass?.(bypass);
    return bypass;
  }

  // ---- Single-Frame Step & Continuous Tick ----

  stepFrame(dtSec = 1 / 60, options = {}) {
    const safeDt = Number.isFinite(dtSec) && dtSec >= 0 ? clamp(dtSec, 0, 0.1) : 1 / 60;
    return this._advance(safeDt, { ...options, forceStep: true });
  }

  tick(rawDtSec = 0, options = {}) {
    if (this._disposed) return null;
    const clampedRaw = Number.isFinite(rawDtSec) && rawDtSec > 0 ? Math.min(rawDtSec, 0.1) : 0;
    const effDt = this._paused && !options.forceStep ? 0 : clampedRaw * this._playbackSpeed;
    return this._advance(effDt, options);
  }

  _advance(dtSec, options = {}) {
    if (this._disposed) return null;
    const resolved = this._resolveCurrentClip(options);
    this._syncLegacyBypassState(resolved);

    const prevSimMs = this._simMs;
    const dtMs = Math.round(dtSec * 1000);
    if (!this._paused || options.forceStep) {
      this._simMs += dtMs;
      this._frameIndex += 1;
    }
    this._prevSimMs = prevSimMs;
    this._lastDtSec = dtSec;

    // Explicit legacy route: MotionStageV2 does NOT write bones; caller executes legacy pass cleanly.
    if (resolved.route !== 'v2') {
      this._lastRoute = 'legacy';
      this._lastIsV2Migrated = false;
      this._lastBoneCommitCount = 0;
      this._beltVelocityMps = 0;
      this._lastActiveLayers = [];
      return {
        ok: true,
        route: 'legacy',
        isV2Migrated: false,
        legacyOverrideSkipped: false,
        legacyDoubleWriteCount: this._legacyDoubleWriteCount,
        boneCommitCount: 0,
        presentationMode: this._presentationMode,
        beltVelocityMps: 0,
        beltOffsetM: 0,
        travelDistanceM: this._travelDistanceM,
        actorWorldPosM: [...this._actorWorldPosM],
        actorYawRad: this._actorYawRad,
        simMs: this._simMs,
        dtSec,
        diagnostics: this.getDiagnostics(),
      };
    }

    // Rejected V2 action (e.g. forbidden cross-topology sit on bird, silenced mage, missing anchor):
    // NEVER fall through to legacy writers!
    if (!resolved.ok) {
      this._lastRoute = 'v2';
      this._lastIsV2Migrated = true;
      this._lastBoneCommitCount = 0;
      this._lastActiveLayers = [];
      return {
        ok: false,
        route: 'v2',
        isV2Migrated: true,
        legacyOverrideSkipped: true,
        legacyDoubleWriteCount: this._legacyDoubleWriteCount,
        boneCommitCount: 0,
        reason: resolved.reason,
        approvedFallback: resolved.approvedFallback ?? null,
        presentationMode: this._presentationMode,
        beltVelocityMps: 0,
        beltOffsetM: this._beltOffsetM,
        travelDistanceM: this._travelDistanceM,
        actorWorldPosM: [...this._actorWorldPosM],
        actorYawRad: this._actorYawRad,
        simMs: this._simMs,
        dtSec,
        diagnostics: this.getDiagnostics(),
      };
    }

    // Execute authoritative V2 path (gait / posture / combat / template)
    let contactConstraints = [];
    let strideResult = null;
    let combatTimelineForFrame = null;

    if (resolved.kind === 'gait') {
      const gaitStep = this._stepLocomotionAndAnchors(resolved, dtSec, options);
      strideResult = gaitStep.strideResult;
      contactConstraints = gaitStep.contactConstraints;
    } else {
      // Stationary posture or combat: belt & root displacement stay quiet
      this._beltVelocityMps = 0;
      if (this._presentationMode !== PRESENTATION_MODES.REAL_MOVE) {
        this._actorWorldPosM = [0, 0, 0];
        this._actorYawRad = 0;
      }
      if (resolved.kind === 'combat') {
        combatTimelineForFrame = this._stepCombatTimeline(resolved);
      }
    }

    const evalRequest = {
      activity: resolved.activityId,
      ...(resolved.combatSetId ? { combatSetId: resolved.combatSetId } : {}),
      topology: resolved.resolvedTopology,
      speciesId: resolved.speciesId,
      presentationMode: this._presentationMode,
      simMs: this._simMs,
      prevSimMs,
      equipment: this._equipment ?? undefined,
      environment: this._environment,
      actorWorldPos: [...this._actorWorldPosM],
      actorWorldRot: quatFromAxisAngle([0, 1, 0], this._actorYawRad),
      contactConstraints,
      crossfadeDurationMs: options.crossfadeDurationMs ?? 180,
      ...(strideResult
        ? {
            phaseOverride: strideResult.phase,
            distanceDeltaM: strideResult.stepDistanceM,
            speedMps: Math.abs(strideResult.effectiveSpeedMps),
            lead: strideResult.activeLead,
            snapSpeed: true,
          }
        : {}),
      ...(combatTimelineForFrame
        ? {
            action: combatTimelineForFrame,
            cancelAfterMs: combatTimelineForFrame.cancelAfterMs,
            interruptStartedMs: this._combatInterruptStartedMs,
          }
        : {}),
      ...(options.restIntent ? { restIntent: options.restIntent } : {}),
      ...(options.stage ? { stage: options.stage } : {}),
      ...(Number.isFinite(options.stageProgress01) ? { stageProgress01: options.stageProgress01 } : {}),
      ...(options.facial ? { facial: options.facial } : {}),
      ...(options.additive ? { additive: options.additive } : {}),
      ...(options.bodyScale ? { bodyScale: options.bodyScale } : {}),
      ...(options.technique ? { technique: options.technique } : {}),
    };

    const evalRes = evaluateMotionPoseV2(
      this._program,
      this._rig.bindPose,
      this._motionStateV2,
      dtSec,
      evalRequest,
    );
    this._lastEvalResult = evalRes;

    if (!evalRes.ok) {
      this._lastBoneCommitCount = 0;
      return {
        ok: false,
        route: 'v2',
        isV2Migrated: true,
        legacyOverrideSkipped: true,
        legacyDoubleWriteCount: this._legacyDoubleWriteCount,
        boneCommitCount: 0,
        reason: evalRes.reason,
        approvedFallback: evalRes.approvedFallback ?? null,
        presentationMode: this._presentationMode,
        beltVelocityMps: this._beltVelocityMps,
        beltOffsetM: this._beltOffsetM,
        travelDistanceM: this._travelDistanceM,
        actorWorldPosM: [...this._actorWorldPosM],
        actorYawRad: this._actorYawRad,
        simMs: this._simMs,
        dtSec,
        diagnostics: this.getDiagnostics(),
      };
    }

    // Update combat phase diagnostics from evaluated combat metrics
    if (evalRes.metrics?.combat) {
      this._combatPhase = evalRes.metrics.combat.phase;
      this._combatPhaseU = evalRes.metrics.combat.phaseU;
    }

    // Compute foot residual & stance slip diagnostics from Stage 7 revalidation
    let maxFootResidualM = Number(evalRes.diagnostics?.maxContactResidualM || 0);
    let maxFootSlipM = 0;
    for (const c of evalRes.poseFrame?.contacts ?? []) {
      if (Number.isFinite(c.residualM) && c.residualM > maxFootResidualM) {
        maxFootResidualM = c.residualM;
      }
      if (Number.isFinite(c.slipM) && c.slipM > maxFootSlipM) {
        maxFootSlipM = c.slipM;
      }
    }
    this._lastMaxFootResidualM = maxFootResidualM;
    this._lastMaxFootSlipM = maxFootSlipM;
    this._lastActiveLayers = Array.isArray(evalRes.diagnostics?.activeLayers)
      ? [...evalRes.diagnostics.activeLayers]
      : [];

    // Stage 9: Single authoritative atomic bone commit (ZERO legacy double-writes!)
    const boneCommitCount = this._commitPoseFrameOnce(evalRes.poseFrame, {
      includeFacial: Boolean(options.facial),
    });
    this._applyRootTransform();
    this._lastBoneCommitCount = boneCommitCount;

    // Stage 10 read-only follow notification for CharacterStudio (WP-AC25) if registered
    const studioHook = this.getCharacterStudioHook();
    if (studioHook && typeof studioHook.onPoseCommitted === 'function') {
      try {
        studioHook.onPoseCommitted({
          poseFrame: evalRes.poseFrame,
          secondaryFollows: evalRes.secondaryFollows,
          worldTransforms: evalRes.worldTransforms,
          actorWorldPosM: [...this._actorWorldPosM],
          actorYawRad: this._actorYawRad,
        });
      } catch (_err) {
        // Keep stage resilient to optional hook errors
      }
    }

    return {
      ok: true,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      legacyDoubleWriteCount: this._legacyDoubleWriteCount,
      boneCommitCount,
      poseFrame: evalRes.poseFrame,
      metrics: evalRes.metrics,
      secondaryFollows: evalRes.secondaryFollows,
      presentationMode: this._presentationMode,
      beltVelocityMps: this._beltVelocityMps,
      beltOffsetM: this._beltOffsetM,
      travelDistanceM: this._travelDistanceM,
      actorWorldPosM: [...this._actorWorldPosM],
      actorYawRad: this._actorYawRad,
      combatPhase: this._combatPhase,
      combatPhaseU: this._combatPhaseU,
      simMs: this._simMs,
      dtSec,
      diagnostics: this.getDiagnostics(),
    };
  }

  _stepCombatTimeline(resolved) {
    const spec = resolved.combatSet;
    if (!this._combatTimeline || this._combatTimeline.skillId !== spec.setId) {
      this.triggerCombatAction({ setId: spec.setId, loop: this._combatLoopEnabled });
    }
    const tl = this._combatTimeline;
    const sampled = sampleTimelineCombatPhaseV2(
      tl,
      this._simMs,
      this._prevSimMs,
      tl.cancelAfterMs,
      this._combatInterruptStartedMs,
    );
    if (sampled.done && this._combatLoopEnabled && !tl.cancelled) {
      if (this._simMs >= tl.endMs + this._combatRepeatRestMs) {
        this.triggerCombatAction({ setId: spec.setId, loop: this._combatLoopEnabled });
      }
    }
    const activeTl = {
      ...this._combatTimeline,
      elapsedMs: Math.max(0, this._simMs - this._combatTimeline.startMs),
    };
    const nowSampled = sampleTimelineCombatPhaseV2(
      activeTl,
      this._simMs,
      this._prevSimMs,
      activeTl.cancelAfterMs,
      this._combatInterruptStartedMs,
    );
    activeTl.phase = nowSampled.phase;
    this._combatPhase = nowSampled.phase;
    this._combatPhaseU = nowSampled.phaseU;
    return activeTl;
  }

  _stepLocomotionAndAnchors(resolved, dtSec, options = {}) {
    const gProfile = resolved.gaitProfile;
    const gaitKey = resolved.gaitKey || 'walk';
    const gSpec = gProfile?.gaits?.[gaitKey] ?? gProfile?.gaits?.walk ?? {};
    const nominalSpeed = Number.isFinite(options.speedMps)
      ? options.speedMps
      : Number.isFinite(this._speedOverrideMps)
        ? this._speedOverrideMps
        : Number.isFinite(gSpec.nominalSpeedMps)
          ? gSpec.nominalSpeedMps
          : Array.isArray(gSpec.speedRangeMps)
            ? (gSpec.speedRangeMps[0] + gSpec.speedRangeMps[1]) * 0.5
            : 1.5;
    const legLen = Math.max(0.08, gProfile?.legLengthM ?? 0.55);
    const strideLen = Math.max(0.15, gSpec.strideLengthM ?? legLen * 1.6);
    const isQuad = QUADRUPED_TOPOLOGY_SET.has(resolved.resolvedTopology);

    let strideResult;
    if (this._presentationMode === PRESENTATION_MODES.REAL_MOVE) {
      if (this._turnActive) {
        this._turnElapsedSec += dtSec;
        const u = clamp(this._turnElapsedSec / this._turnDurationSec, 0, 1);
        this._actorYawRad = this._turnStartYaw + (this._turnEndYaw - this._turnStartYaw) * smoothstep(u);
        strideResult = this._strideClock.step({
          dtS: dtSec,
          presentationMode: PRESENTATION_MODES.REAL_MOVE,
          targetSpeedMps: 0,
          actualGroundDistanceM: 0,
          actorWorldPosM: this._actorWorldPosM,
          actorYawRad: this._actorYawRad,
          strideLengthM: strideLen,
          legLengthM: legLen,
          forcedGait: gaitKey,
          requestedLead: this._lead,
          leadSwitchPolicy: LEAD_SWITCH_POLICIES.IMMEDIATE,
          isQuadruped: isQuad,
        });
        if (u >= 1) {
          this._turnActive = false;
          this._actorYawRad = ((this._turnEndYaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          this._pathHeading = -this._pathHeading;
          this.releaseStanceAnchors('turn_complete');
        }
        this._beltVelocityMps = 0;
        this._beltOffsetM = 0;
        this._travelDistanceM = strideResult.travelDistanceM;
        return { strideResult, contactConstraints: [] };
      }

      // Straight displacement along short path [-halfPath, +halfPath]
      const halfPath = this._shortPathLengthM * 0.5;
      const desiredStepM = Math.max(0, nominalSpeed * dtSec);
      const curZ = this._actorWorldPosM[2];
      const nextZ = curZ + this._pathHeading * desiredStepM;
      let actualStepM = desiredStepM;
      let hitBoundary = false;

      if (this._pathHeading > 0 && nextZ >= halfPath) {
        actualStepM = Math.max(0, halfPath - curZ);
        this._actorWorldPosM[2] = halfPath;
        hitBoundary = true;
      } else if (this._pathHeading < 0 && nextZ <= -halfPath) {
        actualStepM = Math.max(0, curZ - -halfPath);
        this._actorWorldPosM[2] = -halfPath;
        hitBoundary = true;
      } else {
        this._actorWorldPosM[0] += Math.sin(this._actorYawRad) * actualStepM;
        this._actorWorldPosM[2] += Math.cos(this._actorYawRad) * actualStepM;
      }

      strideResult = this._strideClock.step({
        dtS: dtSec,
        presentationMode: PRESENTATION_MODES.REAL_MOVE,
        targetSpeedMps: nominalSpeed,
        actualGroundDistanceM: actualStepM,
        actorWorldPosM: this._actorWorldPosM,
        actorYawRad: this._actorYawRad,
        strideLengthM: strideLen,
        legLengthM: legLen,
        forcedGait: gaitKey,
        requestedLead: this._lead,
        leadSwitchPolicy: LEAD_SWITCH_POLICIES.IMMEDIATE,
        isQuadruped: isQuad,
      });

      this._beltVelocityMps = 0;
      this._beltOffsetM = 0;
      this._travelDistanceM = strideResult.travelDistanceM;

      if (hitBoundary) {
        this.releaseStanceAnchors(this._realMoveLoopStyle === 'loop_reset' ? 'loop_reset' : 'turn_around');
        if (this._realMoveLoopStyle === 'loop_reset') {
          this._loopResetCount += 1;
          this._actorWorldPosM = [0, 0, -this._pathHeading * halfPath];
          // Resync strideClock's cached actor position without advancing extra travel
          this._strideClock.step({
            dtS: 0,
            presentationMode: PRESENTATION_MODES.REAL_MOVE,
            targetSpeedMps: nominalSpeed,
            actualGroundDistanceM: 0,
            actorWorldPosM: this._actorWorldPosM,
            actorYawRad: this._actorYawRad,
            strideLengthM: strideLen,
            legLengthM: legLen,
            forcedGait: gaitKey,
            requestedLead: this._lead,
            leadSwitchPolicy: LEAD_SWITCH_POLICIES.IMMEDIATE,
            isQuadruped: isQuad,
          });
        } else {
          this._turnAroundCount += 1;
          this._turnActive = true;
          this._turnElapsedSec = 0;
          this._turnStartYaw = this._actorYawRad;
          this._turnEndYaw = this._actorYawRad + Math.PI;
        }
        return { strideResult, contactConstraints: [] };
      }
    } else {
      // IN_PLACE or TREADMILL: root remains centered at showcase origin
      this._actorWorldPosM = [0, 0, 0];
      this._actorYawRad = 0;
      strideResult = this._strideClock.step({
        dtS: dtSec,
        presentationMode: this._presentationMode,
        targetSpeedMps: nominalSpeed,
        actorWorldPosM: this._actorWorldPosM,
        actorYawRad: this._actorYawRad,
        strideLengthM: strideLen,
        legLengthM: legLen,
        forcedGait: gaitKey,
        requestedLead: this._lead,
        leadSwitchPolicy: LEAD_SWITCH_POLICIES.IMMEDIATE,
        isQuadruped: isQuad,
      });
      this._beltVelocityMps = strideResult.beltVelocityMps;
      this._beltOffsetM = strideResult.beltOffsetM;
      this._travelDistanceM = strideResult.travelDistanceM;
    }

    // Build world-locked / belt-locked stance foot constraints for Stage 6 Soft-IK
    const contactConstraints = this._buildStanceContactConstraints(
      gProfile,
      gaitKey,
      strideResult,
      strideLen,
    );

    return { strideResult, contactConstraints };
  }

  _buildStanceContactConstraints(gProfile, gaitKey, strideResult, strideLen) {
    if (!this._rig || this._rig.chainMetrics.size === 0) return [];
    if (this._presentationMode === PRESENTATION_MODES.IN_PLACE) {
      // In-place inspection evaluates clean gait cycle without horizontal world lock drag
      return [];
    }

    const gaitSample = evaluateGaitV2(gProfile, {
      gaitKey,
      phase: strideResult.phase,
      lead: strideResult.activeLead,
      speedMps: Math.abs(strideResult.effectiveSpeedMps),
      presentationMode: this._presentationMode,
    });
    const dutyFactor = gaitSample.dutyFactor ?? 0.5;
    const constraints = [];

    for (const foot of gaitSample.feet) {
      const chainMetric =
        this._rig.chainMetrics.get(foot.id) ??
        this._rig.chainMetrics.get(`leg_${foot.id}`) ??
        null;
      if (!chainMetric) continue;

      const cid = foot.id;
      const totalLen = chainMetric.totalLen;
      const soleOff = chainMetric.chain.soleLocalOffsetM ?? [0, 0, 0];
      const hipAnkleBindVert = Math.max(0.05, chainMetric.hipBindM[1] - chainMetric.endBindM[1]);
      // Account for Stage 6 automatic pelvis drop (up to 0.25 * totalLen) when evaluating ankle reach
      const effectiveVertWithDrop = Math.max(0.05, hipAnkleBindVert - 0.22 * totalLen);
      const safeReachR = 0.96 * totalLen;
      const geomHorizSpan = Math.sqrt(
        Math.max(0.0025, safeReachR * safeReachR - Math.pow(Math.min(effectiveVertWithDrop, safeReachR * 0.92), 2)),
      );
      // Respect biomechanical flat-sole breakover angle and hip-socket integrity: keep
      // stance reach conservative so front knees never hyper-jut forward ('<') and hind
      // thighs never splay backward tearing open hip sockets.
      const isQuadFore = cid === 'FL' || cid === 'FR';
      const maxHorizSpan = Math.min(geomHorizSpan, effectiveVertWithDrop * (isQuadFore ? 0.36 : 0.42));
      const stanceTravel = dutyFactor * strideLen;
      const touchdownAheadZ = Math.min(stanceTravel * (isQuadFore ? 0.24 : 0.32), maxHorizSpan * (isQuadFore ? 0.44 : 0.56));
      const targetLocalY = this._groundYM + chainMetric.restSoleOffsetY;
      const nominalLocalM = [
        chainMetric.soleBindM[0],
        targetLocalY,
        chainMetric.soleBindM[2] + touchdownAheadZ,
      ];

      const lockRes = this._strideClock.updateFootLock({
        contactId: cid,
        stance: foot.stance,
        nominalLocalM,
        actorWorldPosM: this._actorWorldPosM,
        actorYawRad: this._actorYawRad,
        presentationMode: this._presentationMode,
        maxReachSpanM: Math.max(0.2, maxHorizSpan * 1.5),
      });

      const wasLocked = this._stanceAnchors.has(cid);
      this._prevFootStance.set(cid, foot.stance);
      if (!foot.stance) {
        this._stanceAnchors.delete(cid);
        if (this._motionStateV2?.previousContacts) {
          delete this._motionStateV2.previousContacts[`foot_${cid}_sole`];
        }
        continue;
      }

      // Verify ankle reachability from current moved hip world position (graceful heel-peel liftoff if beyond safe reach)
      const hipWorldNow = localToWorldPoint(chainMetric.hipBindM, this._actorWorldPosM, this._actorYawRad);
      const targetWorld = [lockRes.worldTargetM[0], targetLocalY, lockRes.worldTargetM[2]];
      const targetAnkleX = targetWorld[0] - soleOff[0];
      const targetAnkleZ = targetWorld[2] - soleOff[2];
      const horizDist = Math.hypot(hipWorldNow[0] - targetAnkleX, hipWorldNow[2] - targetAnkleZ);
      if (horizDist > maxHorizSpan * 0.96) {
        // Beyond safe stance reach -> release anchor smoothly (early liftoff) instead of over-stretching
        this._stanceAnchors.delete(cid);
        if (this._motionStateV2?.previousContacts) {
          delete this._motionStateV2.previousContacts[`foot_${cid}_sole`];
        }
        continue;
      }

      if (!wasLocked && this._motionStateV2?.previousContacts) {
        delete this._motionStateV2.previousContacts[`foot_${cid}_sole`];
      }

      this._stanceAnchors.set(cid, {
        contactId: cid,
        worldPosM: targetWorld,
        localPosM: lockRes.localTargetM,
        slipM: lockRes.slipM,
      });

      constraints.push({
        kind: 'foot_plant',
        limbId: chainMetric.chain.id,
        boneName: chainMetric.endName,
        contactId: `foot_${cid}_sole`,
        targetWorldM: targetWorld,
        groundNormal: [0, 1, 0],
        weight: isQuadFore ? 0.62 : 1.0,
        softDamping: true,
        ...(isQuadFore ? { flexionRangeRad: [0, 0.28] } : {}),
      });
    }

    return constraints;
  }

  _commitPoseFrameOnce(poseFrame, { includeFacial = false } = {}) {
    if (!this._rig || !poseFrame) return 0;
    const mainBoneName = this._rig.bindPose.rootMotionBone;
    const rootDeltaM = poseFrame.rootDeltaM ?? [0, 0, 0];
    const writtenTargets = new Set();
    let committed = 0;

    // 1. Apply every bone from Stage 9 poseFrame ONCE
    for (let i = 0; i < poseFrame.boneNames.length; i += 1) {
      const canonName = poseFrame.boneNames[i];
      if (!includeFacial && FACIAL_BONE_SET.has(canonName)) continue;
      const target = this._rig.targetsByCanonical.get(canonName);
      if (!target || writtenTargets.has(target)) continue;
      writtenTargets.add(target);

      const q = canonName === 'root' ? QUAT_IDENTITY : poseFrame.localRotations[i] ?? QUAT_IDENTITY;
      const [rx, ry, rz] = canonName === 'root' ? [0, 0, 0] : quatToEulerXyz(q);
      const finalRx = Number.isFinite(rx) ? rx : 0;
      const finalRy = Number.isFinite(ry) ? ry : 0;
      const finalRz = Number.isFinite(rz) ? rz : 0;

      const isMain = canonName === mainBoneName;
      const px = target.restPos[0] + (isMain ? rootDeltaM[0] || 0 : 0);
      const py = target.restPos[1] + (isMain ? rootDeltaM[1] || 0 : 0);
      const pz = target.restPos[2] + (isMain ? rootDeltaM[2] || 0 : 0);

      this._writeTargetOnce(target, px, py, pz, finalRx, finalRy, finalRz);
      committed += 1;
    }

    // 2. Reset any untouched non-facial rig bones to bind pose in the same single pass
    for (let i = 0; i < this._rig.bindSnapshots.length; i += 1) {
      const target = this._rig.bindSnapshots[i];
      if (writtenTargets.has(target)) continue;
      if (!includeFacial && FACIAL_BONE_SET.has(target.canonicalName)) continue;
      writtenTargets.add(target);
      this._writeTargetOnce(
        target,
        target.restPos[0],
        target.restPos[1],
        target.restPos[2],
        target.restEuler[0],
        target.restEuler[1],
        target.restEuler[2],
      );
    }

    this._rootGroup?.updateMatrixWorld?.(true);
    return committed;
  }

  _writeTargetOnce(target, px, py, pz, rx, ry, rz) {
    const node = target.sceneNode;
    const rec = target.jointRec;
    if (node) {
      if (node.position) {
        if (typeof node.position.set === 'function') node.position.set(px, py, pz);
        else {
          node.position.x = px;
          node.position.y = py;
          node.position.z = pz;
        }
      }
      if (node.rotation) {
        if (typeof node.rotation.set === 'function') node.rotation.set(rx, ry, rz);
        else {
          node.rotation.x = rx;
          node.rotation.y = ry;
          node.rotation.z = rz;
        }
      }
    }
    if (rec && rec !== node) {
      if (rec.position) {
        rec.position.x = px;
        rec.position.y = py;
        rec.position.z = pz;
      }
      if (rec.rotation) {
        rec.rotation.x = rx;
        rec.rotation.y = ry;
        rec.rotation.z = rz;
      }
    }
  }

  _applyRootTransform() {
    if (!this._rootGroup) return;
    const x = this._originPosM[0] + this._actorWorldPosM[0];
    const y = this._originPosM[1] + this._actorWorldPosM[1];
    const z = this._originPosM[2] + this._actorWorldPosM[2];
    if (this._rootGroup.position) {
      if (typeof this._rootGroup.position.set === 'function') this._rootGroup.position.set(x, y, z);
      else {
        this._rootGroup.position.x = x;
        this._rootGroup.position.y = y;
        this._rootGroup.position.z = z;
      }
    }
    if (this._rootGroup.rotation) {
      this._rootGroup.rotation.y = this._originYawRad + this._actorYawRad;
    }
  }

  restoreBindPose() {
    if (!this._rig) return;
    for (let i = 0; i < this._rig.bindSnapshots.length; i += 1) {
      const target = this._rig.bindSnapshots[i];
      this._writeTargetOnce(
        target,
        target.restPos[0],
        target.restPos[1],
        target.restPos[2],
        target.restEuler[0],
        target.restEuler[1],
        target.restEuler[2],
      );
    }
    this._rootGroup?.updateMatrixWorld?.(true);
  }

  // ---- Real-Time Diagnostics ----

  getDiagnostics() {
    const evalDiag = this._lastEvalResult?.diagnostics ?? null;
    return {
      route: this._lastRoute,
      isV2Migrated: this._lastIsV2Migrated,
      activeClip: this._activeClip,
      resolvedActivity: evalDiag?.resolvedActivity ?? this._lastResolved?.activityId ?? null,
      resolvedTopology: evalDiag?.resolvedTopology ?? this.topology,
      speciesId: evalDiag?.speciesId ?? this.speciesId,
      isHumanoid: this.isHumanoid,
      presentationMode: this._presentationMode,
      activeLayers: [...this._lastActiveLayers],
      maxFootResidualM: this._lastMaxFootResidualM,
      maxFootSlipM: this._lastMaxFootSlipM,
      withinContactTolerance: this._lastMaxFootResidualM <= MAX_CONTACT_RESIDUAL_M,
      withinSlipTolerance: this._lastMaxFootSlipM <= MAX_STANCE_SLIP_M,
      legacyDoubleWriteCount: this._legacyDoubleWriteCount,
      boneCommitCount: this._lastBoneCommitCount,
      stageOrderVerified: Boolean(evalDiag?.commitOrderVerified),
      stageTrace: evalDiag?.stageTrace ? [...evalDiag.stageTrace] : [],
      inversionDetected: Boolean(evalDiag?.inversionDetected),
      combatSetId: this._activeCombatSetId,
      combatPhase: this._combatPhase,
      combatPhaseLabelZh: this._combatPhase ? COMBAT_PHASE_LABELS_ZH[this._combatPhase] ?? this._combatPhase : null,
      combatPhaseU: this._combatPhaseU,
      travelDistanceM: this._travelDistanceM,
      beltVelocityMps: this._beltVelocityMps,
      beltOffsetM: this._beltOffsetM,
      shortPathLengthM: this._shortPathLengthM,
      realMoveLoopStyle: this._realMoveLoopStyle,
      turnActive: this._turnActive,
      turnAroundCount: this._turnAroundCount,
      loopResetCount: this._loopResetCount,
      stanceAnchorReleaseCount: this._stanceAnchorReleaseCount,
      activeStanceAnchors: [...this._stanceAnchors.values()].map((a) => ({
        contactId: a.contactId,
        worldPosM: [...a.worldPosM],
        slipM: a.slipM,
      })),
      actorWorldPosM: [...this._actorWorldPosM],
      actorYawRad: this._actorYawRad,
      simMs: this._simMs,
      frameIndex: this._frameIndex,
      paused: this._paused,
      playbackSpeed: this._playbackSpeed,
      hasCharacterStudioHook: Boolean(this.getCharacterStudioHook()),
      programLoaded: Boolean(this._program),
      poseCommitStageCount: POSE_COMMIT_STAGES.length,
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._unsubProgramLoad?.();
    this._unsubProgramLoad = null;

    // Reset root displacement back to origin & restore legacy bypass flags cleanly
    this._actorWorldPosM = [0, 0, 0];
    this._actorYawRad = 0;
    this._beltVelocityMps = 0;
    this._beltOffsetM = 0;
    this._applyRootTransform();

    this._legacyHooks.stabilizer?.setV2Bypass?.(false);
    this._legacyHooks.softIkRig?.setV2Bypass?.(false);
    this._legacyHooks.crossfader?.setV2Bypass?.(false);
    this._legacyHooks.cueDriver?.setV2Bypass?.(false);

    this._legacyHooks = { stabilizer: null, softIkRig: null, crossfader: null, cueDriver: null };
    this._stanceAnchors.clear();
    this._prevFootStance.clear();
    this._instanceCharacterStudio = null;
    this._combatTimeline = null;
    this._lastEvalResult = null;
    this._lastResolved = null;
    this._rig = null;
    this._rootGroup = null;
    this._handle = null;
    this._subject = null;
  }
}

export { canonicalBendSignV2 };
