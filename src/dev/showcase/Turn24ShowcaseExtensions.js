/**
 * @file src/dev/showcase/Turn24ShowcaseExtensions.js
 * Turn-24 Showcase Extensions for asset-viewer.html:
 *   1. Intelligence-gated extended emergent creature actions
 *      (`doze`, `sleep`, `dance`, `tantrum`, `flee_panic`) mirroring
 *      `rust/seed_core/src/action_vocab.rs` and `godot/scripts/creature_animator.gd`.
 *   2. Smooth quaternion-slerp / vector-lerp pose cross-fade (~0.22s) between
 *      any native or extended creature clips without mutating source descriptors.
 *   3. LivingCreatureEye controller: procedural natural blinking, nocturnal pupil
 *      dilation with tapetum eyeshine, hostile crimson mood shift, and glossy
 *      wet cornea catchlights with strict idempotent GPU disposal.
 */

import * as THREE from 'three';

export const INTELLIGENCE_TIERS = Object.freeze({
  Instinct: 0,
  Low: 1,
  Medium: 2,
  High: 3,
});

export const PUPIL_SHAPES = Object.freeze({
  ROUND: 'Round',
  VERTICAL_SLIT: 'VerticalSlit',
  HORIZONTAL_RECT: 'HorizontalRect',
  GLOWING_CORE: 'GlowingCore',
});

export const EXTENDED_EMERGENT_ACTIONS = Object.freeze([
  Object.freeze({ key: 'doze', label: '瞌睡', minTier: INTELLIGENCE_TIERS.Instinct, loopMode: 'loop', freq: 1.1 }),
  Object.freeze({ key: 'sleep', label: '睡觉', minTier: INTELLIGENCE_TIERS.Instinct, loopMode: 'loop', freq: 0.75 }),
  Object.freeze({ key: 'dance', label: '跳舞', minTier: INTELLIGENCE_TIERS.Medium, loopMode: 'loop', freq: 4.6 }),
  Object.freeze({ key: 'tantrum', label: '气急败坏', minTier: INTELLIGENCE_TIERS.Low, loopMode: 'loop', freq: 6.8 }),
  Object.freeze({ key: 'flee_panic', label: '落荒而逃', minTier: INTELLIGENCE_TIERS.Low, loopMode: 'loop', freq: 8.5 }),
]);

const EXTENDED_ACTION_BY_KEY = Object.freeze(
  Object.fromEntries(EXTENDED_EMERGENT_ACTIONS.map((a) => [a.key, a]))
);

const DEFAULT_CROSSFADE_SEC = 0.22;

const INSTINCT_OVERRIDE_TOKENS = Object.freeze([
  'slime',
  'ooze',
  'skeleton',
  'zombie',
  'ghoul',
  'wraith',
  'specter',
  'ghost',
  'spider',
  'elemental',
  'golem',
  'construct',
  'living_plate',
  'plate_armor',
  'colossus',
  'mimic',
  'mandrake',
]);

const HIGH_INTELLIGENCE_TOKENS = Object.freeze([
  'humanoid',
  'human',
  'elf',
  'dwarf',
  'vampire',
  'dryad',
  'dragonkin',
  'dragonborn',
  'bandit',
  'halfling',
  'gnome',
  'tiefling',
  'goliath',
  'aasimar',
  'knight',
  'mage',
  'scholar',
  'villager',
  'merchant',
  'pirate',
  'monk',
  'assassin',
  'cleric',
  'paladin',
  'archer',
  'raider_human',
]);

const MEDIUM_INTELLIGENCE_TOKENS = Object.freeze([
  'goblin',
  'kobold',
  'orc',
  'boarfolk',
  'lizardfolk',
  'catfolk',
  'werewolf',
  'antfolk',
  'gnoll',
  'ogre',
  'harpy',
  'treant',
  'goatman',
  'troll',
  'minotaur',
  'centaur',
  'satyr',
  'myconid',
  'gargoyle',
  'cyclops',
  'giant',
  'imp',
  'triton',
  'mermaid',
]);

const INSTINCT_CRITTER_TOKENS = Object.freeze([
  'arachnid',
  'crab',
  'scorpion',
  'beetle',
  'mantis',
  'wasp',
  'trout',
  'carp',
  'salmon',
  'fish',
  'jellyfish',
  'snail',
  'worm',
  'leech',
  'spore',
  'fungus',
  'plant',
  'vine',
]);

const LOW_BEAST_TOKENS = Object.freeze([
  'wolf',
  'warg',
  'fox',
  'cat',
  'leopard',
  'tiger',
  'lion',
  'lynx',
  'panther',
  'hound',
  'dog',
  'husky',
  'retriever',
  'shepherd',
  'bear',
  'horse',
  'stallion',
  'mare',
  'pony',
  'donkey',
  'burro',
  'camel',
  'mule',
  'deer',
  'stag',
  'elk',
  'moose',
  'boar',
  'pig',
  'goat',
  'sheep',
  'ram',
  'ox',
  'cow',
  'cattle',
  'bull',
  'buffalo',
  'mammoth',
  'elephant',
  'rhino',
  'wyvern',
  'griffin',
  'drake',
  'cockatrice',
  'roc',
  'raven',
  'crow',
  'hawk',
  'falcon',
  'eagle',
  'owl',
  'pigeon',
  'dove',
  'parakeet',
  'duck',
  'goose',
  'hen',
  'chicken',
  'crane',
  'sparrow',
  'swan',
  'bat',
  'rat',
  'mouse',
  'hare',
  'rabbit',
  'squirrel',
  'chipmunk',
  'badger',
  'otter',
  'ferret',
  'hedgehog',
  'turtle',
  'terrapin',
  'tortoise',
  'frog',
  'toad',
  'lizard',
  'salamander',
  'croc',
  'snake',
  'serpent',
  'whale',
  'dolphin',
  'seal',
  'chimera',
  'behemoth',
  'hydra',
  'strider',
  'featherbeast',
  'mount',
  'beast',
]);

const VERTICAL_SLIT_TOKENS = Object.freeze([
  'cat',
  'leopard',
  'tiger',
  'lynx',
  'panther',
  'fox',
  'lizard',
  'dragon',
  'wyvern',
  'drake',
  'snake',
  'serpent',
  'vampire',
  'cockatrice',
  'salamander',
  'croc',
]);

const HORIZONTAL_RECT_TOKENS = Object.freeze([
  'goat',
  'sheep',
  'ram',
  'deer',
  'stag',
  'elk',
  'moose',
  'horse',
  'pony',
  'donkey',
  'burro',
  'camel',
  'cow',
  'cattle',
  'ox',
  'bull',
]);

const GLOWING_CORE_TOKENS = Object.freeze([
  'slime',
  'ooze',
  'skeleton',
  'zombie',
  'ghoul',
  'wraith',
  'specter',
  'golem',
  'construct',
  'living_plate',
  'plate_armor',
  'colossus',
  'elemental',
]);

const NOCTURNAL_TOKENS = Object.freeze([
  'cat',
  'leopard',
  'lynx',
  'panther',
  'wolf',
  'warg',
  'werewolf',
  'fox',
  'vampire',
  'bat',
  'owl',
  'spider',
  'drow',
  'dragon',
  'wyvern',
]);

const EYELESS_TOKENS = Object.freeze([
  'slime',
  'ooze',
  'jelly',
  'plant',
  'vine',
  'bush',
  'tree',
  'mushroom',
  'spore',
]);

const LIGHT_PRESET_AMBIENT = Object.freeze({
  daylight_workshop: 0.9,
  neutral_inspect: 0.85,
  golden_dusk: 0.42,
  moonlight: 0.12,
});

function normalizeToken(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function extractSubjectTokens(subject) {
  if (typeof subject === 'string') {
    return { tokenStr: normalizeToken(subject), archetype: '' };
  }
  if (!subject || typeof subject !== 'object') {
    return { tokenStr: '', archetype: '' };
  }
  const entry = subject.entry && typeof subject.entry === 'object' ? subject.entry : subject;
  const handle = subject.handle && typeof subject.handle === 'object' ? subject.handle : subject;
  const parts = [
    entry.id,
    handle.assetId,
    entry.familyId,
    entry.creatureMeta?.familyId,
    entry.creatureMeta?.species,
    entry.nameEn,
    handle.archetype,
    entry.motionProfile?.archetype,
  ];
  if (Array.isArray(entry.tags)) {
    for (let i = 0; i < entry.tags.length; i += 1) {
      parts.push(entry.tags[i]);
    }
  }
  const archetype = normalizeToken(handle.archetype || entry.motionProfile?.archetype || '');
  const tokenStr = parts.map(normalizeToken).filter(Boolean).join('_');
  return { tokenStr, archetype };
}

function hasAnyToken(haystack, list) {
  if (!haystack) return false;
  for (let i = 0; i < list.length; i += 1) {
    if (haystack.includes(list[i])) return true;
  }
  return false;
}

function deterministicHash(str) {
  let h = 2166136261;
  const text = String(str || '');
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function isExtendedEmergentKey(key) {
  return Boolean(typeof key === 'string' && Object.prototype.hasOwnProperty.call(EXTENDED_ACTION_BY_KEY, key));
}

/**
 * Classifies a creature entry/handle into `High`, `Medium`, `Low`, or `Instinct`
 * matching `rust/seed_core/src/action_vocab.rs` IntelligenceTier gating.
 */
export function resolveFamilyIntelligenceTier(subject) {
  const { tokenStr, archetype } = extractSubjectTokens(subject);
  if (!tokenStr && !archetype) return 'Instinct';

  if (hasAnyToken(tokenStr, INSTINCT_OVERRIDE_TOKENS)) {
    return 'Instinct';
  }
  if (
    hasAnyToken(tokenStr, HIGH_INTELLIGENCE_TOKENS) ||
    (tokenStr.includes('dragon') &&
      !tokenStr.includes('drake') &&
      !tokenStr.includes('wyvern') &&
      !tokenStr.includes('dragonfly'))
  ) {
    return 'High';
  }
  if (hasAnyToken(tokenStr, MEDIUM_INTELLIGENCE_TOKENS)) {
    return 'Medium';
  }
  if (
    hasAnyToken(tokenStr, INSTINCT_CRITTER_TOKENS) ||
    archetype === 'slime_elemental' ||
    archetype === 'arachnid' ||
    archetype === 'crustacean_arachnid' ||
    archetype === 'aquatic_fish'
  ) {
    return 'Instinct';
  }
  if (hasAnyToken(tokenStr, LOW_BEAST_TOKENS)) {
    return 'Low';
  }
  if (archetype === 'quadruped' || archetype === 'avian' || archetype === 'winged_drake') {
    return 'Low';
  }
  return 'Instinct';
}

/**
 * Returns the subset of the 5 Turn-24 extended emergent cues permitted for this
 * creature's `IntelligenceTier`, excluding any clip key already exposed natively.
 */
export function getEligibleExtendedActions(subject, existingKeys = []) {
  const tier = resolveFamilyIntelligenceTier(subject);
  const rank = INTELLIGENCE_TIERS[tier] ?? 0;
  const existing = new Set(Array.isArray(existingKeys) ? existingKeys : []);
  const out = [];
  for (let i = 0; i < EXTENDED_EMERGENT_ACTIONS.length; i += 1) {
    const spec = EXTENDED_EMERGENT_ACTIONS[i];
    if (rank >= spec.minTier && !existing.has(spec.key)) {
      out.push(spec);
    }
  }
  return out;
}

export function resolveCreaturePupilShape(subject) {
  const { tokenStr, archetype } = extractSubjectTokens(subject);
  if (hasAnyToken(tokenStr, GLOWING_CORE_TOKENS) || archetype === 'slime_elemental') {
    return PUPIL_SHAPES.GLOWING_CORE;
  }
  if (hasAnyToken(tokenStr, VERTICAL_SLIT_TOKENS)) {
    return PUPIL_SHAPES.VERTICAL_SLIT;
  }
  if (hasAnyToken(tokenStr, HORIZONTAL_RECT_TOKENS)) {
    return PUPIL_SHAPES.HORIZONTAL_RECT;
  }
  return PUPIL_SHAPES.ROUND;
}

export function isNocturnalCreature(subject) {
  const { tokenStr } = extractSubjectTokens(subject);
  return hasAnyToken(tokenStr, NOCTURNAL_TOKENS);
}

/**
 * Deterministic procedural eye state mirror of `ActionVocabulary::sample_eye_state`.
 */
export function sampleCreatureEyeState({
  familyId = '',
  subject = null,
  primitive = 'idle',
  ambientLight01 = 0.85,
  alertness01 = 0.2,
  timeSec = 0,
  seed = 1,
  forceMood = null,
} = {}) {
  const src = subject || familyId;
  const { tokenStr } = extractSubjectTokens(src);
  const prim = normalizeToken(primitive);
  const light = Number.isFinite(ambientLight01) ? Math.max(0, Math.min(1, ambientLight01)) : 0.85;
  const alert = Number.isFinite(alertness01) ? Math.max(0, Math.min(1, alertness01)) : 0.2;
  const t = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
  const safeSeed = (Number(seed) || 1) >>> 0;

  const pupilShape = resolveCreaturePupilShape(src);
  const nocturnal = isNocturnalCreature(src);

  // Irregular natural blink cycle between 2.8s and 4.8s with deterministic per-cycle variation.
  const basePeriod = 2.8 + ((safeSeed % 17) / 16) * 1.4;
  const cycleIndex = Math.floor(t / Math.max(0.5, basePeriod));
  const jitterHash = ((safeSeed ^ Math.imul(cycleIndex + 1, 2654435761)) >>> 0) % 1000;
  const cyclePeriod = Math.min(4.8, Math.max(2.8, basePeriod + (jitterHash / 1000 - 0.5) * 0.9));
  const phaseOffset = (((safeSeed * 37) >>> 0) % 255) / 255 * cyclePeriod;
  const cyclePos = (t + phaseOffset) % cyclePeriod;
  let naturalBlink = 0;
  if (pupilShape !== PUPIL_SHAPES.GLOWING_CORE) {
    if (cyclePos < 0.065) {
      naturalBlink = cyclePos / 0.065;
    } else if (cyclePos < 0.145) {
      naturalBlink = 1 - (cyclePos - 0.065) / 0.08;
    }
  }

  const isSleep = prim === 'sleep' || prim === 'deep_sleep';
  const isDoze = prim === 'doze' || prim === 'nod_off';
  const isHostile =
    forceMood === 'hostile_crimson' ||
    prim === 'tantrum' ||
    prim === 'roar' ||
    prim === 'quarrel' ||
    prim === 'claim' ||
    prim.indexOf('attack') === 0 ||
    prim === 'charge' ||
    prim === 'brace';
  const isFear = prim === 'flee_panic' || prim === 'rout' || prim === 'startle';

  let blinkClosed = naturalBlink;
  if (isSleep) {
    blinkClosed = 1.0;
  } else if (isDoze) {
    const droop = Math.max(0.55, Math.min(0.9, 0.62 + 0.24 * Math.abs(Math.sin(t * 0.9))));
    blinkClosed = Math.max(naturalBlink, droop);
  }
  blinkClosed = Math.max(0, Math.min(1, blinkClosed));

  const darkness = 1 - light;
  const baseDilation = nocturnal ? 0.3 + 0.66 * darkness : 0.36 + 0.44 * darkness;

  let mood = 'Calm';
  let pupilDilation = baseDilation;
  let irisTintRgb = [0.84, 0.78, 0.46];
  let baseNightGlow = 0;

  if (isSleep) {
    mood = 'Sleeping';
    pupilDilation = 0.28;
    irisTintRgb = [0.42, 0.46, 0.5];
  } else if (isDoze) {
    mood = 'Drowsy';
    pupilDilation = Math.max(0.25, Math.min(0.75, baseDilation * 0.8));
    irisTintRgb = [0.62, 0.6, 0.52];
  } else if (isHostile) {
    mood = 'HostileCrimson';
    pupilDilation = Math.max(0.45, Math.min(0.98, baseDilation + 0.18));
    irisTintRgb = [0.96, 0.18, 0.12];
    baseNightGlow = nocturnal || darkness > 0.5 ? 0.58 + 0.34 * darkness : 0.42;
  } else if (isFear) {
    mood = 'FearConstricted';
    pupilDilation = 0.24;
    irisTintRgb = [0.94, 0.86, 0.48];
    baseNightGlow = 0.1 * darkness;
  } else if (darkness > 0.55) {
    mood = 'Nocturnal';
    pupilDilation = Math.max(0.62, Math.min(0.96, baseDilation));
    if (tokenStr.includes('vampire') || tokenStr.includes('werewolf') || tokenStr.includes('warg')) {
      irisTintRgb = [0.94, 0.24, 0.18];
    } else if (nocturnal || pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      irisTintRgb = [0.94, 0.8, 0.28];
    } else {
      irisTintRgb = [0.74, 0.84, 0.9];
    }
    if (nocturnal || pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      baseNightGlow = 0.62 * Math.max(0, Math.min(1, (darkness - 0.45) * 2.0));
    } else if (pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      baseNightGlow = 0.78;
    } else {
      baseNightGlow = 0.16 * darkness;
    }
  } else if (alert > 0.65) {
    mood = 'Alert';
    pupilDilation = Math.max(0.35, Math.min(0.88, baseDilation + 0.1));
    irisTintRgb = [0.95, 0.72, 0.24];
    baseNightGlow = 0.08;
  } else {
    mood = 'Calm';
    pupilDilation = Math.max(0.28, Math.min(0.82, baseDilation));
    if (pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      irisTintRgb = [0.95, 0.68, 0.26];
      baseNightGlow = 0.55;
    } else if (pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      irisTintRgb = [0.9, 0.72, 0.22];
    } else if (pupilShape === PUPIL_SHAPES.HORIZONTAL_RECT) {
      irisTintRgb = [0.76, 0.6, 0.34];
    } else {
      irisTintRgb = [0.78, 0.74, 0.56];
    }
  }

  const openFactor = Math.max(0, Math.min(1, 1 - blinkClosed));
  return Object.freeze({
    pupilShape,
    mood,
    blinkClosed: Math.round(blinkClosed * 1000) / 1000,
    pupilDilation: Math.round(pupilDilation * 1000) / 1000,
    irisTintRgb: Object.freeze(irisTintRgb),
    catchlightGain: Math.round(0.95 * openFactor * 1000) / 1000,
    nightGlow: Math.round(baseNightGlow * openFactor * 1000) / 1000,
  });
}

function shouldTrackBoneNode(node, rootGroup) {
  if (!node || node === rootGroup) return false;
  if (node.userData && node.userData.isTurn24EyeNode) return false;
  if (node.name === 'posture_gauge') return false;
  return Boolean(node.name && !node.isMesh);
}

/**
 * Smooth quaternion-slerp + vector-lerp cross-fader operating directly on a
 * creature's live scene-graph bone transforms without touching source descriptors.
 */
export class CreaturePoseCrossfader {
  constructor(rootGroup, defaultDurationSec = DEFAULT_CROSSFADE_SEC) {
    this.rootGroup = rootGroup;
    this.defaultDurationSec = Math.max(0.05, Number(defaultDurationSec) || DEFAULT_CROSSFADE_SEC);
    this.restPoses = new Map();
    this._fromPoses = new Map();
    this._targetPos = new THREE.Vector3();
    this._targetQuat = new THREE.Quaternion();
    this._targetScale = new THREE.Vector3();
    this._duration = 0;
    this._elapsed = 0;
    this._active = false;
    this._disposed = false;
    this.captureRestPose();
  }

  captureRestPose() {
    this.restPoses.clear();
    if (!this.rootGroup) return;
    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      this.restPoses.set(node, {
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone(),
      });
    });
  }

  restoreRestPose() {
    if (this._disposed) return;
    for (const [node, rest] of this.restPoses.entries()) {
      node.position.copy(rest.position);
      node.quaternion.copy(rest.quaternion);
      node.scale.copy(rest.scale);
    }
  }

  beginTransition(durationSec = this.defaultDurationSec) {
    if (this._disposed || this.restPoses.size === 0) return;
    this._fromPoses.clear();
    for (const node of this.restPoses.keys()) {
      this._fromPoses.set(node, {
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone(),
      });
    }
    this._duration = Math.max(0.05, Math.min(1.0, Number(durationSec) || this.defaultDurationSec));
    this._elapsed = 0;
    this._active = true;
  }

  isBlending() {
    return this._active && !this._disposed;
  }

  getProgress() {
    if (!this._active || this._duration <= 0) return 1;
    return Math.max(0, Math.min(1, this._elapsed / this._duration));
  }

  /**
   * Call immediately AFTER the new clip has written its target pose onto the bone nodes.
   */
  applyBlend(dt) {
    if (this._disposed || !this._active) return false;
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    this._elapsed = Math.min(this._duration, this._elapsed + safeDt);
    const u = this._duration > 0 ? Math.max(0, Math.min(1, this._elapsed / this._duration)) : 1;
    const w = u * u * (3 - 2 * u);

    for (const [node, from] of this._fromPoses.entries()) {
      this._targetPos.copy(node.position);
      this._targetQuat.copy(node.quaternion);
      this._targetScale.copy(node.scale);
      node.position.lerpVectors(from.position, this._targetPos, w);
      node.quaternion.slerpQuaternions(from.quaternion, this._targetQuat, w);
      node.scale.lerpVectors(from.scale, this._targetScale, w);
    }

    if (u >= 1) {
      this._active = false;
      this._fromPoses.clear();
    }
    return true;
  }

  dispose() {
    this._disposed = true;
    this._active = false;
    this.restPoses.clear();
    this._fromPoses.clear();
    this.rootGroup = null;
  }
}

/**
 * Procedural bone-rig driver for the 5 Turn-24 extended emergent cues
 * (`doze`, `sleep`, `dance`, `tantrum`, `flee_panic`) operating strictly on
 * live Three.js bone groups relative to captured bind poses.
 */
export class ExtendedCreatureCueDriver {
  constructor(rootGroup, crossfader = null) {
    this.rootGroup = rootGroup;
    this.crossfader = crossfader;
    this.bones = {
      root: null,
      pelvis: null,
      torso: null,
      necks: [],
      head: null,
      jaw: null,
      earL: null,
      earR: null,
      armLU: null,
      armLL: null,
      armRU: null,
      armRL: null,
      legFL: null,
      legFR: null,
      legBL: null,
      legBR: null,
      legLU: null,
      legLL: null,
      legRU: null,
      legRL: null,
      tails: [],
      wingL: [],
      wingR: [],
    };
    this._deltaEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    this._deltaQuat = new THREE.Quaternion();
    this._indexBones();
  }

  _indexBones() {
    if (!this.rootGroup) return;
    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      const n = String(node.name || '').toLowerCase();
      if (n === 'root' && !this.bones.root) this.bones.root = node;
      else if (n === 'pelvis' && !this.bones.pelvis) this.bones.pelvis = node;
      else if ((n === 'torso' || n === 'spine' || n === 'chest') && !this.bones.torso) this.bones.torso = node;
      else if (n === 'neck' || n.indexOf('neck_') === 0) this.bones.necks.push(node);
      else if ((n === 'head' || n === 'head_0') && !this.bones.head) this.bones.head = node;
      else if (n === 'jaw' && !this.bones.jaw) this.bones.jaw = node;
      else if (n === 'ear_l' || n === 'earl') this.bones.earL = node;
      else if (n === 'ear_r' || n === 'earr') this.bones.earR = node;
      else if (n === 'arm_l_upper' || n === 'upperarm.l' || n === 'arm_l') this.bones.armLU = node;
      else if (n === 'arm_l_lower' || n === 'forearm.l') this.bones.armLL = node;
      else if (n === 'arm_r_upper' || n === 'upperarm.r' || n === 'arm_r') this.bones.armRU = node;
      else if (n === 'arm_r_lower' || n === 'forearm.r') this.bones.armRL = node;
      else if (n === 'leg_fl_upper' || n === 'leg_fl' || n === 'limb_fl') this.bones.legFL = node;
      else if (n === 'leg_fr_upper' || n === 'leg_fr' || n === 'limb_fr') this.bones.legFR = node;
      else if (n === 'leg_bl_upper' || n === 'leg_bl' || n === 'limb_bl') this.bones.legBL = node;
      else if (n === 'leg_br_upper' || n === 'leg_br' || n === 'limb_br') this.bones.legBR = node;
      else if (n === 'leg_l_upper' || n === 'thigh.l' || n === 'leg_l') this.bones.legLU = node;
      else if (n === 'leg_l_lower' || n === 'shin.l') this.bones.legLL = node;
      else if (n === 'leg_r_upper' || n === 'thigh.r' || n === 'leg_r') this.bones.legRU = node;
      else if (n === 'leg_r_lower' || n === 'shin.r') this.bones.legRL = node;
      else if (n === 'tail' || n.indexOf('tail_') === 0) this.bones.tails.push(node);
      else if (n.indexOf('wing_l') === 0 || n === 'wingl') this.bones.wingL.push(node);
      else if (n.indexOf('wing_r') === 0 || n === 'wingr') this.bones.wingR.push(node);
    });
  }

  _rotateOffset(node, rx, ry, rz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    this._deltaEuler.set(rx, ry, rz, 'XYZ');
    this._deltaQuat.setFromEuler(this._deltaEuler);
    if (rest) {
      node.quaternion.copy(rest.quaternion).multiply(this._deltaQuat);
    } else {
      node.quaternion.multiply(this._deltaQuat);
    }
  }

  _positionOffset(node, dx, dy, dz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    if (rest) {
      node.position.set(rest.position.x + dx, rest.position.y + dy, rest.position.z + dz);
    } else {
      node.position.x += dx;
      node.position.y += dy;
      node.position.z += dz;
    }
  }

  apply(cueKey, timeSec = 0) {
    const spec = EXTENDED_ACTION_BY_KEY[cueKey];
    if (!spec) return false;
    if (this.crossfader) {
      this.crossfader.restoreRestPose();
    }

    const t = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
    const ph = t * spec.freq;
    const s = Math.sin(ph);
    const c = Math.cos(ph);
    const s2 = Math.sin(ph * 2);

    let rootDx = 0;
    let rootDy = 0;
    let rootDz = 0;
    let rootRx = 0;
    let rootRy = 0;
    let rootRz = 0;
    let torsoRx = 0;
    let torsoRy = 0;
    let torsoRz = 0;
    let headPitch = 0;
    let headYaw = 0;
    let headRoll = 0;
    let jawOpen = 0;
    let earTwitch = 0;
    let tailWag = 0;
    let limbStride = 0;
    let armWaveL = 0;
    let armWaveR = 0;
    let armOutL = 0;
    let armOutR = 0;
    let elbowL = 0;
    let elbowR = 0;
    let wingFlap = 0;
    let breathScale = 1.0;

    if (cueKey === 'doze') {
      const nodCatch = Math.pow(Math.max(0, s), 2.2);
      rootDy = -0.09 + 0.008 * s;
      torsoRx = 0.14 + 0.04 * s;
      torsoRz = 0.05 * c;
      headPitch = 0.34 + 0.24 * nodCatch;
      headYaw = 0.08 * c;
      headRoll = 0.1 * Math.sin(ph * 0.5);
      earTwitch = -0.22;
      tailWag = 0.04 * s;
      armWaveL = 0.14;
      armWaveR = 0.14;
      breathScale = 1 + 0.018 * s;
    } else if (cueKey === 'sleep') {
      rootDy = -0.22 + 0.012 * s;
      rootRx = 0.12;
      rootRz = 0.24;
      torsoRx = 0.18;
      torsoRz = 0.12;
      headPitch = 0.44 + 0.03 * s;
      headRoll = 0.28;
      earTwitch = -0.34;
      tailWag = 0.02 * s;
      armWaveL = 0.35;
      armWaveR = 0.35;
      elbowL = -0.45;
      elbowR = -0.45;
      limbStride = 0.32;
      breathScale = 1 + 0.03 * s;
    } else if (cueKey === 'dance') {
      rootDx = 0.05 * s;
      rootDy = 0.09 * Math.abs(s2);
      rootRy = 0.34 * s;
      rootRz = 0.14 * c;
      torsoRx = -0.06 * c;
      torsoRy = 0.26 * s;
      torsoRz = 0.12 * c;
      headPitch = -0.14 * Math.abs(s2);
      headYaw = 0.28 * c;
      headRoll = 0.14 * s;
      jawOpen = 0.22 * Math.max(0, s2);
      limbStride = 0.48 * s2;
      armWaveL = -0.95 + 0.55 * s;
      armWaveR = -0.95 - 0.55 * s;
      armOutL = 0.38 + 0.18 * Math.abs(c);
      armOutR = -0.38 - 0.18 * Math.abs(c);
      elbowL = -0.65 - 0.3 * s;
      elbowR = -0.65 + 0.3 * s;
      tailWag = 0.44 * s2;
      earTwitch = 0.25 * Math.abs(s);
      wingFlap = 0.35 * s2;
    } else if (cueKey === 'tantrum') {
      const stomp = Math.sin(ph * 2.4);
      rootDx = 0.03 * stomp;
      rootDy = 0.07 * Math.abs(stomp);
      rootDz = 0.03 * c;
      rootRx = 0.14 * stomp;
      rootRy = 0.26 * s;
      rootRz = 0.16 * stomp;
      torsoRx = 0.2 + 0.12 * stomp;
      torsoRy = 0.22 * stomp;
      headPitch = -0.22 + 0.1 * stomp;
      headYaw = 0.44 * stomp;
      jawOpen = 0.54 * Math.abs(stomp);
      limbStride = 0.72 * stomp;
      armWaveL = -0.75 + 0.85 * stomp;
      armWaveR = -0.75 - 0.85 * stomp;
      armOutL = 0.28;
      armOutR = -0.28;
      elbowL = -0.5;
      elbowR = -0.5;
      earTwitch = -0.36;
      tailWag = 0.52 * stomp;
      wingFlap = 0.52 * stomp;
    } else if (cueKey === 'flee_panic') {
      const panicWave = Math.sin(ph * 2.2);
      rootDx = 0.035 * panicWave;
      rootDy = 0.11 * Math.abs(s);
      rootDz = 0.12 * s;
      rootRx = 0.22;
      rootRy = 0.14 * panicWave;
      rootRz = 0.11 * s;
      torsoRx = 0.24;
      torsoRy = 0.16 * s;
      headPitch = -0.14;
      headYaw = 0.56 * s;
      jawOpen = 0.36 * Math.abs(s);
      limbStride = 0.96 * s;
      armWaveL = -1.15 + 0.45 * s;
      armWaveR = -1.15 - 0.45 * s;
      armOutL = 0.45;
      armOutR = -0.45;
      elbowL = -0.55;
      elbowR = -0.55;
      earTwitch = -0.42;
      tailWag = -0.28 + 0.18 * panicWave;
      wingFlap = 0.72 * s;
    }

    const baseNode = this.bones.pelvis || this.bones.root;
    if (baseNode) {
      this._positionOffset(baseNode, rootDx, rootDy, rootDz);
      this._rotateOffset(baseNode, rootRx, rootRy, rootRz);
    }
    if (this.bones.torso) {
      this._rotateOffset(this.bones.torso, torsoRx, torsoRy, torsoRz);
      const rest = this.crossfader?.restPoses?.get(this.bones.torso);
      if (rest && breathScale !== 1.0) {
        this.bones.torso.scale.set(
          rest.scale.x * breathScale,
          rest.scale.y,
          rest.scale.z * breathScale
        );
      }
    }

    const neckCount = this.bones.necks.length;
    for (let i = 0; i < neckCount; i += 1) {
      const share = 0.45 / neckCount;
      this._rotateOffset(this.bones.necks[i], headPitch * share, headYaw * share, headRoll * share);
    }
    if (this.bones.head) {
      const share = neckCount > 0 ? 0.55 : 1.0;
      this._rotateOffset(this.bones.head, headPitch * share, headYaw * share, headRoll * share);
    }
    if (this.bones.jaw) {
      this._rotateOffset(this.bones.jaw, jawOpen, 0, 0);
    }
    if (this.bones.earL) {
      this._rotateOffset(this.bones.earL, earTwitch, 0, earTwitch * 0.45);
    }
    if (this.bones.earR) {
      this._rotateOffset(this.bones.earR, earTwitch, 0, -earTwitch * 0.45);
    }

    // Biped arms
    if (this.bones.armLU) this._rotateOffset(this.bones.armLU, armWaveL, 0, armOutL);
    if (this.bones.armRU) this._rotateOffset(this.bones.armRU, armWaveR, 0, armOutR);
    if (this.bones.armLL) this._rotateOffset(this.bones.armLL, elbowL, 0, 0);
    if (this.bones.armRL) this._rotateOffset(this.bones.armRL, elbowR, 0, 0);

    // Biped legs
    if (cueKey === 'sleep') {
      if (this.bones.legLU) this._rotateOffset(this.bones.legLU, -0.48, 0, 0.08);
      if (this.bones.legRU) this._rotateOffset(this.bones.legRU, -0.48, 0, -0.08);
      if (this.bones.legLL) this._rotateOffset(this.bones.legLL, 0.82, 0, 0);
      if (this.bones.legRL) this._rotateOffset(this.bones.legRL, 0.82, 0, 0);
    } else {
      if (this.bones.legLU) this._rotateOffset(this.bones.legLU, limbStride, 0, 0);
      if (this.bones.legRU) this._rotateOffset(this.bones.legRU, -limbStride, 0, 0);
      if (this.bones.legLL) this._rotateOffset(this.bones.legLL, Math.max(0, -limbStride) * 0.65, 0, 0);
      if (this.bones.legRL) this._rotateOffset(this.bones.legRL, Math.max(0, limbStride) * 0.65, 0, 0);
    }

    // Quadruped legs
    if (cueKey === 'sleep') {
      if (this.bones.legFL) this._rotateOffset(this.bones.legFL, -0.7, 0, 0);
      if (this.bones.legFR) this._rotateOffset(this.bones.legFR, -0.7, 0, 0);
      if (this.bones.legBL) this._rotateOffset(this.bones.legBL, 0.65, 0, 0);
      if (this.bones.legBR) this._rotateOffset(this.bones.legBR, 0.65, 0, 0);
    } else {
      if (this.bones.legFL) this._rotateOffset(this.bones.legFL, limbStride, 0, 0);
      if (this.bones.legFR) this._rotateOffset(this.bones.legFR, -limbStride, 0, 0);
      if (this.bones.legBL) this._rotateOffset(this.bones.legBL, -limbStride * 0.85, 0, 0);
      if (this.bones.legBR) this._rotateOffset(this.bones.legBR, limbStride * 0.85, 0, 0);
    }

    // Tail chain
    for (let i = 0; i < this.bones.tails.length; i += 1) {
      const gain = 0.55 + i * 0.25;
      this._rotateOffset(this.bones.tails[i], cueKey === 'flee_panic' ? -0.3 : 0, tailWag * gain, 0);
    }

    // Wings
    for (let i = 0; i < this.bones.wingL.length; i += 1) {
      this._rotateOffset(this.bones.wingL[i], 0, 0, wingFlap * (i === 0 ? 1 : 0.45));
    }
    for (let i = 0; i < this.bones.wingR.length; i += 1) {
      this._rotateOffset(this.bones.wingR[i], 0, 0, -wingFlap * (i === 0 ? 1 : 0.45));
    }

    return true;
  }

  dispose() {
    this.rootGroup = null;
    this.crossfader = null;
  }
}

function percentile(sortedArr, p) {
  if (!sortedArr.length) return 0;
  const idx = Math.max(0, Math.min(sortedArr.length - 1, Math.floor((sortedArr.length - 1) * p)));
  return sortedArr[idx];
}

function sampleHeadSkinColor(headNode) {
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  for (let c = 0; c < headNode.children.length; c += 1) {
    const ch = headNode.children[c];
    if (!ch.isMesh || !ch.geometry) continue;
    const col = ch.geometry.getAttribute('color');
    if (!col || col.count === 0) continue;
    const step = Math.max(1, Math.floor(col.count / 96));
    for (let i = 0; i < col.count; i += step) {
      rSum += col.getX(i);
      gSum += col.getY(i);
      bSum += col.getZ(i);
      count += 1;
    }
  }
  if (count === 0) return new THREE.Color(0x5b5046);
  return new THREE.Color(
    Math.max(0.08, Math.min(0.95, rSum / count)),
    Math.max(0.08, Math.min(0.95, gSum / count)),
    Math.max(0.08, Math.min(0.95, bSum / count))
  );
}

function computeHeadEyeLandmarks(headNode) {
  const verts = [];
  for (let c = 0; c < headNode.children.length; c += 1) {
    const ch = headNode.children[c];
    if (!ch.isMesh || !ch.geometry || ch.userData?.isTurn24EyeNode) continue;
    const pos = ch.geometry.getAttribute('position');
    if (!pos || pos.count < 6) continue;
    for (let i = 0; i < pos.count; i += 1) {
      verts.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
    }
  }
  if (verts.length < 12) return null;

  const xs = verts.map((v) => v[0]).sort((a, b) => a - b);
  const ys = verts.map((v) => v[1]).sort((a, b) => a - b);
  const zs = verts.map((v) => v[2]).sort((a, b) => a - b);

  const minX = percentile(xs, 0.14);
  const maxX = percentile(xs, 0.86);
  const minY = percentile(ys, 0.12);
  const maxY = percentile(ys, 0.78);
  const minZ = percentile(zs, 0.12);
  const maxZ = percentile(zs, 0.9);

  const width = Math.max(0.06, maxX - minX);
  const height = Math.max(0.06, maxY - minY);
  const depth = Math.max(0.06, maxZ - minZ);
  const centerX = (minX + maxX) * 0.5;
  const eyeY = minY + height * 0.58;

  // Determine whether creature has a long snout (lateral eyes) or front-facing cranium.
  const lateralFace = depth > width * 1.42;
  const eyeRadius = Math.max(0.011, Math.min(0.042, Math.min(width, height) * 0.125));

  if (lateralFace) {
    const targetZ = minZ + depth * 0.56;
    const bandY = Math.max(eyeRadius * 2.2, height * 0.24);
    const bandZ = Math.max(eyeRadius * 2.4, depth * 0.18);
    let leftX = minX;
    let rightX = maxX;
    let foundL = false;
    let foundR = false;
    for (let i = 0; i < verts.length; i += 1) {
      const [vx, vy, vz] = verts[i];
      if (Math.abs(vy - eyeY) <= bandY && Math.abs(vz - targetZ) <= bandZ) {
        if (vx < centerX && (!foundL || vx < leftX)) {
          leftX = vx;
          foundL = true;
        }
        if (vx >= centerX && (!foundR || vx > rightX)) {
          rightX = vx;
          foundR = true;
        }
      }
    }
    const halfSpan = Math.min(width * 0.55, Math.max(width * 0.28, (rightX - leftX) * 0.5));
    return {
      radius: eyeRadius,
      lateral: true,
      left: {
        pos: new THREE.Vector3(centerX - halfSpan - eyeRadius * 0.12, eyeY, targetZ),
        yaw: -Math.PI * 0.36,
      },
      right: {
        pos: new THREE.Vector3(centerX + halfSpan + eyeRadius * 0.12, eyeY, targetZ),
        yaw: Math.PI * 0.36,
      },
    };
  }

  const eyeOffsetX = Math.max(eyeRadius * 1.65, width * 0.27);
  const bandX = Math.max(eyeRadius * 1.9, width * 0.18);
  const bandY = Math.max(eyeRadius * 1.9, height * 0.22);
  let frontZL = -Infinity;
  let frontZR = -Infinity;
  for (let i = 0; i < verts.length; i += 1) {
    const [vx, vy, vz] = verts[i];
    if (Math.abs(vy - eyeY) > bandY) continue;
    if (Math.abs(vx - (centerX - eyeOffsetX)) <= bandX && vz > frontZL) {
      frontZL = vz;
    }
    if (Math.abs(vx - (centerX + eyeOffsetX)) <= bandX && vz > frontZR) {
      frontZR = vz;
    }
  }
  const fallbackZ = minZ + depth * 0.84;
  const clampedZ = Math.min(maxZ, Math.max(minZ + depth * 0.45, Number.isFinite(frontZL) && Number.isFinite(frontZR) ? Math.min(frontZL, frontZR) : fallbackZ));

  return {
    radius: eyeRadius,
    lateral: false,
    left: {
      pos: new THREE.Vector3(centerX - eyeOffsetX, eyeY, clampedZ + eyeRadius * 0.1),
      yaw: -0.14,
    },
    right: {
      pos: new THREE.Vector3(centerX + eyeOffsetX, eyeY, clampedZ + eyeRadius * 0.1),
      yaw: 0.14,
    },
  };
}

/**
 * Living procedural creature eye controller:
 * - Natural irregular blinking + `doze` half-droop + `sleep` full close
 * - Nocturnal pupil dilation (`VerticalSlit` widens into reflective pool at night)
 * - Hostile crimson mood shift (combat / `tantrum` / manual toggle)
 * - Glossy wet cornea lens + specular catchlight dot
 * - Strict idempotent disposal of all allocated geometries and materials
 */
export class LivingEyeController {
  constructor(rootGroup, subject = {}) {
    this.rootGroup = rootGroup;
    this.subject = subject;
    const { tokenStr, archetype } = extractSubjectTokens(subject);
    this.familyToken = tokenStr || 'creature';
    this.archetype = archetype;
    this.seed = deterministicHash(this.familyToken);
    this.pupilShape = resolveCreaturePupilShape(subject);
    this.nocturnal = isNocturnalCreature(subject);

    this.mounted = false;
    this.explicitNodes = [];
    this.mountedRoots = [];
    this.eyeAssemblies = [];
    this._geos = [];
    this._mats = [];

    this._clock = 0;
    this._ambientOverride = 'auto'; // 'auto' | 'day' | 'night'
    this._hostileOverride = false;
    this._lightPresetId = 'daylight_workshop';
    this._lastState = sampleCreatureEyeState({
      subject,
      primitive: 'idle',
      ambientLight01: 0.9,
      timeSec: 0,
      seed: this.seed,
    });
    this._disposed = false;

    this._mount();
  }

  _mount() {
    if (!this.rootGroup) return;

    // 1. Check for explicit eye/pupil/cornea nodes already authored on the rig
    const foundExplicit = [];
    this.rootGroup.traverse((node) => {
      if (node.userData && node.userData.isTurn24EyeNode) return;
      const n = String(node.name || '').toLowerCase();
      const matName = String(node.material?.name || '').toLowerCase();
      if (
        n.indexOf('eye_') === 0 ||
        n.indexOf('pupil_') === 0 ||
        n.indexOf('iris_') === 0 ||
        matName === 'eye_cornea'
      ) {
        foundExplicit.push(node);
      }
    });
    if (foundExplicit.length > 0) {
      this.explicitNodes = foundExplicit;
      this.mounted = true;
      return;
    }

    // 2. Skip eyeless slimes/plants cleanly unless a real head node exists
    if (hasAnyToken(this.familyToken, EYELESS_TOKENS) && this.archetype === 'slime_elemental') {
      return;
    }

    let headNode = null;
    this.rootGroup.traverse((node) => {
      if (headNode || node.isMesh) return;
      const n = String(node.name || '').toLowerCase();
      if (n === 'head' || n === 'head_0') headNode = node;
    });
    if (!headNode) return;

    const landmarks = computeHeadEyeLandmarks(headNode);
    if (!landmarks) return;

    const r = landmarks.radius;
    const skinColor = sampleHeadSkinColor(headNode);
    const isGlowing = this.pupilShape === PUPIL_SHAPES.GLOWING_CORE;

    // Shared geometries (strictly disposed on teardown)
    const scleraGeo = new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
    scleraGeo.rotateX(Math.PI * 0.5);
    scleraGeo.scale(1.0, 0.88, 0.45);

    const irisGeo = new THREE.CircleGeometry(r * 0.72, 12);
    const pupilGeo =
      this.pupilShape === PUPIL_SHAPES.HORIZONTAL_RECT
        ? new THREE.PlaneGeometry(r * 0.88, r * 0.42)
        : new THREE.CircleGeometry(r * 0.48, 12);
    const corneaGeo = new THREE.SphereGeometry(r * 1.04, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
    corneaGeo.rotateX(Math.PI * 0.5);
    corneaGeo.scale(1.0, 0.9, 0.52);
    const catchGeo = new THREE.CircleGeometry(r * 0.19, 8);
    const lidGeo = new THREE.SphereGeometry(r * 1.14, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5);
    lidGeo.scale(1.04, 0.96, 0.62);

    this._geos.push(scleraGeo, irisGeo, pupilGeo, corneaGeo, catchGeo, lidGeo);

    const scleraMat = new THREE.MeshStandardMaterial({
      color: isGlowing ? 0x161214 : 0xf4eee0,
      roughness: isGlowing ? 0.65 : 0.25,
      metalness: 0.0,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: isGlowing ? 0xf59e0b : 0xd9a83c,
      emissive: new THREE.Color(isGlowing ? 0xf59e0b : 0x000000),
      emissiveIntensity: isGlowing ? 0.85 : 0.0,
      roughness: 0.18,
      metalness: 0.05,
    });
    const pupilMat = new THREE.MeshStandardMaterial({
      color: isGlowing ? 0xfff3c4 : 0x0b0e12,
      emissive: new THREE.Color(isGlowing ? 0xffc864 : 0x000000),
      emissiveIntensity: isGlowing ? 1.1 : 0.0,
      roughness: 0.08,
      metalness: 0.02,
    });
    const corneaMat = new THREE.MeshPhysicalMaterial({
      name: 'eye_cornea',
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const catchMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    const lidMat = new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.84,
      metalness: 0.02,
      flatShading: true,
    });

    this._mats.push(scleraMat, irisMat, pupilMat, corneaMat, catchMat, lidMat);

    const sides = [
      ['L', landmarks.left],
      ['R', landmarks.right],
    ];
    for (let i = 0; i < sides.length; i += 1) {
      const [sideKey, cfg] = sides[i];
      const eyeGroup = new THREE.Group();
      eyeGroup.name = `Turn24LivingEye_${sideKey}`;
      eyeGroup.userData.isTurn24EyeNode = true;
      eyeGroup.position.copy(cfg.pos);
      eyeGroup.rotation.y = cfg.yaw;

      const scleraMesh = new THREE.Mesh(scleraGeo, scleraMat);
      scleraMesh.name = `Turn24Sclera_${sideKey}`;
      scleraMesh.userData.isTurn24EyeNode = true;
      eyeGroup.add(scleraMesh);

      const irisMesh = new THREE.Mesh(irisGeo, irisMat);
      irisMesh.name = `Turn24Iris_${sideKey}`;
      irisMesh.userData.isTurn24EyeNode = true;
      irisMesh.position.z = r * 0.44;
      eyeGroup.add(irisMesh);

      const pupilMesh = new THREE.Mesh(pupilGeo, pupilMat);
      pupilMesh.name = `Turn24Pupil_${sideKey}`;
      pupilMesh.userData.isTurn24EyeNode = true;
      pupilMesh.position.z = r * 0.48;
      eyeGroup.add(pupilMesh);

      const corneaMesh = new THREE.Mesh(corneaGeo, corneaMat);
      corneaMesh.name = `Turn24Cornea_${sideKey}`;
      corneaMesh.userData.isTurn24EyeNode = true;
      corneaMesh.position.z = r * 0.06;
      eyeGroup.add(corneaMesh);

      const catchMesh = new THREE.Mesh(catchGeo, catchMat);
      catchMesh.name = `Turn24Catchlight_${sideKey}`;
      catchMesh.userData.isTurn24EyeNode = true;
      catchMesh.position.set(-r * 0.24, r * 0.24, r * 0.56);
      eyeGroup.add(catchMesh);

      const lidPivot = new THREE.Group();
      lidPivot.name = `Turn24EyelidUpper_${sideKey}`;
      lidPivot.userData.isTurn24EyeNode = true;
      lidPivot.position.set(0, 0, r * 0.05);
      const lidMesh = new THREE.Mesh(lidGeo, lidMat);
      lidMesh.userData.isTurn24EyeNode = true;
      lidPivot.add(lidMesh);
      if (isGlowing) {
        lidPivot.visible = false;
      }
      eyeGroup.add(lidPivot);

      headNode.add(eyeGroup);
      this.mountedRoots.push(eyeGroup);
      this.eyeAssemblies.push({
        side: sideKey,
        root: eyeGroup,
        scleraMesh,
        irisMesh,
        pupilMesh,
        corneaMesh,
        catchMesh,
        lidPivot,
      });
    }

    this._irisMat = irisMat;
    this._pupilMat = pupilMat;
    this._catchMat = catchMat;
    this.mounted = true;
    this.update(0, { primitive: 'idle', lightPresetId: this._lightPresetId, paused: false });
  }

  setLightPresetId(presetId) {
    this._lightPresetId = String(presetId || 'daylight_workshop');
    if (this._ambientOverride === 'auto') {
      this.update(0, { lightPresetId: this._lightPresetId, paused: true });
    }
  }

  setAmbientOverride(mode) {
    this._ambientOverride = mode === 'day' || mode === 'night' ? mode : 'auto';
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  getAmbientMode() {
    if (this._ambientOverride === 'day' || this._ambientOverride === 'night') {
      return this._ambientOverride;
    }
    return this.getEffectiveAmbientLight() < 0.45 ? 'night' : 'day';
  }

  getEffectiveAmbientLight() {
    if (this._ambientOverride === 'day') return 0.92;
    if (this._ambientOverride === 'night') return 0.1;
    return LIGHT_PRESET_AMBIENT[this._lightPresetId] ?? 0.85;
  }

  setHostileMood(enabled) {
    this._hostileOverride = Boolean(enabled);
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  isHostileMood() {
    return this._hostileOverride;
  }

  getState() {
    return this._lastState;
  }

  update(dt = 0, options = {}) {
    if (this._disposed) return this._lastState;
    if (options.lightPresetId) {
      this._lightPresetId = String(options.lightPresetId);
    }
    if (!options.paused && Number.isFinite(dt) && dt > 0) {
      this._clock += Math.min(dt, 0.1);
    }

    const state = sampleCreatureEyeState({
      subject: this.subject,
      primitive: options.primitive || 'idle',
      ambientLight01: this.getEffectiveAmbientLight(),
      alertness01: options.alertness01 ?? (this._hostileOverride ? 0.95 : 0.25),
      timeSec: this._clock,
      seed: this.seed,
      forceMood: this._hostileOverride ? 'hostile_crimson' : null,
    });
    this._lastState = state;

    if (!this.mounted) return state;

    // Update explicit authored eye nodes if present
    if (this.explicitNodes.length > 0) {
      const [ir, ig, ib] = state.irisTintRgb;
      for (let i = 0; i < this.explicitNodes.length; i += 1) {
        const node = this.explicitNodes[i];
        if (node.material && node.material.emissive) {
          node.material.emissive.setRGB(ir, ig, ib);
          node.material.emissiveIntensity = state.nightGlow * 1.1;
        }
      }
      return state;
    }

    const [ir, ig, ib] = state.irisTintRgb;
    if (this._irisMat) {
      this._irisMat.color.setRGB(ir, ig, ib);
      this._irisMat.emissive.setRGB(ir, ig, ib);
      this._irisMat.emissiveIntensity = state.nightGlow * 1.15;
    }
    if (this._pupilMat && this.pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      const glowPulse = 0.85 + 0.15 * Math.sin(this._clock * 3.4);
      this._pupilMat.emissive.setRGB(ir, ig, ib);
      this._pupilMat.emissiveIntensity = Math.max(0.45, state.nightGlow * 1.35) * glowPulse;
    }
    if (this._catchMat) {
      this._catchMat.opacity = state.catchlightGain;
    }

    const dil = state.pupilDilation;
    const blink = state.blinkClosed;
    for (let i = 0; i < this.eyeAssemblies.length; i += 1) {
      const asm = this.eyeAssemblies[i];
      if (this.pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
        // Slit widens dramatically in nocturnal darkness into a large dark reflective pool
        const slitWidth = 0.24 + 0.72 * dil;
        const slitHeight = 0.92 + 0.16 * dil;
        asm.pupilMesh.scale.set(slitWidth, slitHeight, 1);
      } else if (this.pupilShape === PUPIL_SHAPES.HORIZONTAL_RECT) {
        const rectW = 0.72 + 0.28 * dil;
        const rectH = 0.34 + 0.56 * dil;
        asm.pupilMesh.scale.set(rectW, rectH, 1);
      } else {
        const rad = 0.44 + 0.56 * dil;
        asm.pupilMesh.scale.set(rad, rad, 1);
      }

      asm.catchMesh.visible = state.catchlightGain > 0.08;
      if (asm.lidPivot.visible) {
        // Rotate upper eyelid hemisphere down from open (-0.78 rad) to closed (+0.38 rad)
        asm.lidPivot.rotation.x = -0.78 + blink * 1.18;
      }
    }

    return state;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (let i = 0; i < this.mountedRoots.length; i += 1) {
      this.mountedRoots[i].removeFromParent();
    }
    this.mountedRoots.length = 0;
    this.eyeAssemblies.length = 0;
    this.explicitNodes.length = 0;
    for (let i = 0; i < this._geos.length; i += 1) {
      this._geos[i].dispose();
    }
    this._geos.length = 0;
    for (let i = 0; i < this._mats.length; i += 1) {
      this._mats[i].dispose();
    }
    this._mats.length = 0;
    this._irisMat = null;
    this._pupilMat = null;
    this._catchMat = null;
    this.mounted = false;
    this.rootGroup = null;
  }
}

export function attachLivingEyeController(rootGroup, subject = {}) {
  return new LivingEyeController(rootGroup, subject);
}
