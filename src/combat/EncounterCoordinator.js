/**
 * @file src/combat/EncounterCoordinator.js
 * V20 Wave 6 (W6-B4 / ASTRA P0-4 & Section 7.5.2) Combat Encounter Opening,
 * Effective Range & Line-of-Sight Gatekeeper, Surprise/Ambush Adjudicator,
 * and Round-1 Opening Action Economy Coordinator.
 *
 * Remediates P0-4 (accidental click-to-fight & starting combat before range/LoS check):
 * 1. Exploration default left-click / ordinary click on a hostile or neutral unit
 *    (`handleExplorationUnitClick` / `inspectPotentialTarget` with `explicitAttackIntent: false`)
 *    NEVER starts combat or rolls initiative; it returns a structured
 *    `{ mode: 'INSPECT_AND_PREVIEW', enterCombat: false, ... }` payload for target card,
 *    effective range ring, LoS badge, and suggested opening actions.
 * 2. Explicit opening action declaration (`declareOpeningAction`) executes a strict 7-step
 *    pipeline:
 *      Step 1: Action normalization & non-hostile / resource pre-validation
 *      Step 2: Effective range check (melee `reachM` or ranged/spell `maxRangeM` -> `OUT_OF_RANGE`)
 *      Step 3: Line-of-Sight check (injected `losChecker` or obstacle segment test -> `LOS_BLOCKED`)
 *      Step 4: Surprise / ambush evaluation (`stealthTotal` vs enemy `passivePerception`)
 *      Step 5: Deterministic initiative roll & encounter creation (`combatStarter` / `TurnProgressionCoordinator`)
 *      Step 6: Opening action attachment, settlement & Round-1 action budget deduction (zero double-dipping)
 *      Step 7: Structured `CombatEvent[]` & localized audit log output via `src/i18n/index.js`
 *
 * Strict Hygiene: 0 Unicode Emoji, 0 spaced middle-dots, 0 raw snake_case leaks, 0 external IP terms.
 */

import { t as defaultTranslate, resolveTerm as defaultResolveTerm } from '../i18n/index.js';
import {
  defaultCombatActionRegistry,
  normalizeCombatActionDefinition,
} from './CombatActionRegistry.js';
import {
  areCombatantsAllied,
  areCombatantsHostile,
  classifyCombatantVitalState,
} from './CombatTargetResolver.js';
import {
  TurnProgressionCoordinator,
  formatCanonicalTurnId,
} from './TurnProgressionCoordinator.js';
import {
  evaluateElevationAdvantage,
  previewMove,
} from './TacticalPathPreview.js';
import {
  COMBAT_EVENT_TYPES,
} from './CombatPresentationDirector.js';

export const ENCOUNTER_DECLARATION_STATUSES = Object.freeze({
  INSPECT_AND_PREVIEW: 'INSPECT_AND_PREVIEW',
  NON_HOSTILE_INTERACTION: 'NON_HOSTILE_INTERACTION',
  INVALID_ACTION: 'INVALID_ACTION',
  INVALID_TARGET: 'INVALID_TARGET',
  RESOURCE_UNAVAILABLE: 'RESOURCE_UNAVAILABLE',
  OUT_OF_RANGE: 'OUT_OF_RANGE',
  LOS_BLOCKED: 'LOS_BLOCKED',
  ALREADY_IN_COMBAT: 'ALREADY_IN_COMBAT',
  ENCOUNTER_STARTED: 'ENCOUNTER_STARTED',
});

export const ENCOUNTER_REASON_CODES = Object.freeze({
  OK: 'OK',
  INSPECT_DEFAULT_NO_ATTACK_INTENT: 'INSPECT_DEFAULT_NO_ATTACK_INTENT',
  NON_HOSTILE_ACTION: 'NON_HOSTILE_ACTION',
  UNKNOWN_ACTION: 'UNKNOWN_ACTION',
  ACTOR_MISSING_OR_DOWNED: 'ACTOR_MISSING_OR_DOWNED',
  TARGET_MISSING_OR_INVALID: 'TARGET_MISSING_OR_INVALID',
  INSUFFICIENT_ACTION_RESOURCE: 'INSUFFICIENT_ACTION_RESOURCE',
  TARGET_OUT_OF_RANGE: 'TARGET_OUT_OF_RANGE',
  LINE_OF_SIGHT_BLOCKED: 'LINE_OF_SIGHT_BLOCKED',
  ENCOUNTER_ALREADY_ACTIVE: 'ENCOUNTER_ALREADY_ACTIVE',
  OPENING_ACTION_ALREADY_CONSUMED_BUDGET: 'OPENING_ACTION_ALREADY_CONSUMED_BUDGET',
});

export const ENCOUNTER_OPENING_STEPS_7 = Object.freeze([
  '1_action_normalization',
  '2_effective_range_check',
  '3_line_of_sight_check',
  '4_surprise_ambush_evaluation',
  '5_initiative_and_encounter_creation',
  '6_opening_action_settlement_and_budget_deduction',
  '7_structured_events_and_audit_log',
]);

export const DEFAULT_PARTICIPANT_GATHER_RADIUS_M = 24.0;
export const DEFAULT_PARTICIPANT_MAX_ELEVATION_DELTA_M = 6.0;
export const DEFAULT_MELEE_REACH_M = 1.8;
export const DEFAULT_RANGED_NORMAL_M = 18.0;

export const NON_HOSTILE_INTERACTION_IDS = Object.freeze([
  'act_inspect_creature',
  'inspect',
  'examine',
  'observe',
  'talk',
  'dialogue',
  'parley',
  'negotiate',
  'trade',
  'barter',
]);

const NON_HOSTILE_ID_SET = new Set(NON_HOSTILE_INTERACTION_IDS);

const ACTION_ID_ALIASES = Object.freeze({
  melee_attack: 'basic_melee',
  act_attack: 'basic_melee',
  weapon_attack: 'basic_melee',
  main_hand_attack: 'basic_melee',
  ranged_attack: 'basic_ranged',
  bow_shot: 'basic_ranged',
  crossbow_shot: 'basic_ranged',
  inspect: 'act_inspect_creature',
  examine: 'act_inspect_creature',
  observe: 'act_inspect_creature',
});

const SYNTHETIC_SOCIAL_ACTIONS = Object.freeze({
  talk: Object.freeze({
    id: 'talk',
    nameZh: '上前交谈',
    nameEn: 'Talk',
    category: 'common_action',
    cost: 'free',
    isNonHostileSocial: true,
    targeting: Object.freeze({
      kind: 'creature',
      shape: 'single',
      rangeM: 3.5,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  dialogue: Object.freeze({
    id: 'dialogue',
    nameZh: '开启对话',
    nameEn: 'Dialogue',
    category: 'common_action',
    cost: 'free',
    isNonHostileSocial: true,
    targeting: Object.freeze({
      kind: 'creature',
      shape: 'single',
      rangeM: 3.5,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  parley: Object.freeze({
    id: 'parley',
    nameZh: '尝试交涉',
    nameEn: 'Parley',
    category: 'common_action',
    cost: 'free',
    isNonHostileSocial: true,
    targeting: Object.freeze({
      kind: 'creature',
      shape: 'single',
      rangeM: 8.0,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  negotiate: Object.freeze({
    id: 'negotiate',
    nameZh: '劝说谈判',
    nameEn: 'Negotiate',
    category: 'common_action',
    cost: 'free',
    isNonHostileSocial: true,
    targeting: Object.freeze({
      kind: 'creature',
      shape: 'single',
      rangeM: 8.0,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  trade: Object.freeze({
    id: 'trade',
    nameZh: '行商交易',
    nameEn: 'Trade',
    category: 'common_action',
    cost: 'free',
    isNonHostileSocial: true,
    targeting: Object.freeze({
      kind: 'creature',
      shape: 'single',
      rangeM: 3.5,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
  barter: Object.freeze({
    id: 'barter',
    nameZh: '以物易物',
    nameEn: 'Barter',
    category: 'common_action',
    cost: 'free',
    isNonHostileSocial: true,
    targeting: Object.freeze({
      kind: 'creature',
      shape: 'single',
      rangeM: 3.5,
      requiresLOS: true,
      allowDowned: false,
      allowSelf: false,
    }),
  }),
});

function toFinite(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function sanitizeDisplayCopy(text) {
  return String(text ?? '')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .replace(/\s*\u00b7\s*/g, ' | ')
    .replace(/【[a-z][a-z0-9_]{3,}】/g, '')
    .replace(/（[a-z]+_[a-z0-9_]+）/g, '')
    .trim();
}

function extractPoint3D(entityOrPoint) {
  if (!entityOrPoint || typeof entityOrPoint !== 'object') return null;
  if (typeof entityOrPoint.x === 'number' && typeof entityOrPoint.z === 'number') {
    return {
      x: toFinite(entityOrPoint.x, 0),
      y: toFinite(entityOrPoint.y, 0),
      z: toFinite(entityOrPoint.z, 0),
    };
  }
  if (entityOrPoint.position && typeof entityOrPoint.position.x === 'number') {
    return {
      x: toFinite(entityOrPoint.position.x, 0),
      y: toFinite(entityOrPoint.position.y, 0),
      z: toFinite(entityOrPoint.position.z, 0),
    };
  }
  if (entityOrPoint.unit && typeof entityOrPoint.unit === 'object') {
    return extractPoint3D(entityOrPoint.unit);
  }
  if (entityOrPoint.mesh?.position && typeof entityOrPoint.mesh.position.x === 'number') {
    return {
      x: toFinite(entityOrPoint.mesh.position.x, 0),
      y: toFinite(entityOrPoint.mesh.position.y, 0),
      z: toFinite(entityOrPoint.mesh.position.z, 0),
    };
  }
  return null;
}

function extractUnitRecord(hitOrUnit) {
  if (!hitOrUnit || typeof hitOrUnit !== 'object') return null;
  if (hitOrUnit.unit && typeof hitOrUnit.unit === 'object') return hitOrUnit.unit;
  return hitOrUnit;
}

function resolveExplicitFootprintRadius(unit) {
  if (!unit || typeof unit !== 'object') return 0;
  const raw = unit.capsuleRadius ?? unit.footprintRadius ?? unit.hitboxRadius;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Computes 3D and planar net distance between attacker and target (subtracting explicit
 * capsule/footprint radii when declared on combatants, while preserving exact point-to-point
 * distance when radii are omitted).
 */
export function computeNetCombatDistance(attacker, targetOrPoint, options = {}) {
  const aPos = extractPoint3D(attacker) || { x: 0, y: 0, z: 0 };
  const bPos = extractPoint3D(targetOrPoint) || { x: 0, y: 0, z: 0 };
  const planarCenterM = Math.hypot(bPos.x - aPos.x, bPos.z - aPos.z);
  const center3DM = Math.hypot(bPos.x - aPos.x, bPos.y - aPos.y, bPos.z - aPos.z);
  const elevationDeltaM = Number(((bPos.y || 0) - (aPos.y || 0)).toFixed(3));

  const use3D = options.use3DDistance !== false;
  const rawCenterM = use3D ? center3DM : planarCenterM;
  const rAttacker = options.ignoreFootprintRadii ? 0 : resolveExplicitFootprintRadius(extractUnitRecord(attacker));
  const rTarget = options.ignoreFootprintRadii ? 0 : resolveExplicitFootprintRadius(extractUnitRecord(targetOrPoint));
  const netDistanceM = Math.max(0, rawCenterM - rAttacker - rTarget);

  return Object.freeze({
    distanceM: Number(netDistanceM.toFixed(3)),
    centerDistanceM: Number(rawCenterM.toFixed(3)),
    planarDistanceM: Number(planarCenterM.toFixed(3)),
    elevationDeltaM,
    attackerPos: Object.freeze(aPos),
    targetPos: Object.freeze(bPos),
  });
}

function segmentIntersectsAabb2DOr3D(p0, p1, box) {
  const minX = toFinite(box.minX ?? (toFinite(box.x, 0) - toFinite(box.halfWidth ?? box.width * 0.5, 0.5)), 0);
  const maxX = toFinite(box.maxX ?? (toFinite(box.x, 0) + toFinite(box.halfWidth ?? box.width * 0.5, 0.5)), 0);
  const minZ = toFinite(box.minZ ?? (toFinite(box.z, 0) - toFinite(box.halfDepth ?? box.depth * 0.5, 0.5)), 0);
  const maxZ = toFinite(box.maxZ ?? (toFinite(box.z, 0) + toFinite(box.halfDepth ?? box.depth * 0.5, 0.5)), 0);
  const minY = box.minY !== undefined ? toFinite(box.minY, -999) : -999;
  const maxY = box.maxY !== undefined ? toFinite(box.maxY, 999) : (box.height !== undefined ? toFinite(box.y, 0) + toFinite(box.height, 3) : 999);

  let tMin = 0.02;
  let tMax = 0.98;
  const axes = [
    [p0.x, p1.x - p0.x, minX, maxX],
    [p0.y, p1.y - p0.y, minY, maxY],
    [p0.z, p1.z - p0.z, minZ, maxZ],
  ];

  for (let i = 0; i < 3; i += 1) {
    const [orig, dir, lo, hi] = axes[i];
    if (Math.abs(dir) < 1e-8) {
      if (orig < lo || orig > hi) return false;
    } else {
      let t1 = (lo - orig) / dir;
      let t2 = (hi - orig) / dir;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return false;
    }
  }
  return tMin <= tMax;
}

/**
 * Evaluates Line-of-Sight between attacker and target/point via injected `losChecker`
 * callback/service and optional world `obstacles` AABB list.
 */
export function checkSegmentLineOfSight(attacker, targetOrPoint, options = {}) {
  const fromBase = extractPoint3D(attacker) || { x: 0, y: 0, z: 0 };
  const toBase = extractPoint3D(targetOrPoint) || { x: 0, y: 0, z: 0 };
  const eyeFrom = { x: fromBase.x, y: fromBase.y + 1.4, z: fromBase.z };
  const eyeTo = { x: toBase.x, y: toBase.y + 1.2, z: toBase.z };

  const losChecker = options.losChecker || null;
  if (typeof losChecker === 'function') {
    const raw = losChecker(attacker, targetOrPoint, {
      eyeFrom,
      eyeTo,
      fromPoint: fromBase,
      toPoint: toBase,
      actionDef: options.actionDef || null,
    });
    if (raw && typeof raw === 'object') {
      const clear = raw.hasLineOfSight ?? raw.clear ?? raw.ok ?? raw.visible;
      return Object.freeze({
        hasLineOfSight: Boolean(clear),
        blockerId: raw.blockerId || raw.obstacleId || null,
        blockerKind: raw.blockerKind || (clear ? null : 'obstacle'),
      });
    }
    return Object.freeze({
      hasLineOfSight: Boolean(raw),
      blockerId: raw ? null : 'los_occluder',
      blockerKind: raw ? null : 'obstacle',
    });
  }

  if (losChecker && typeof losChecker === 'object') {
    if (typeof losChecker.hasLineOfSight === 'function') {
      const ok = Boolean(losChecker.hasLineOfSight(eyeFrom, eyeTo, { attacker, target: targetOrPoint }));
      return Object.freeze({
        hasLineOfSight: ok,
        blockerId: ok ? null : 'los_service_occluder',
        blockerKind: ok ? null : 'obstacle',
      });
    }
    if (typeof losChecker.checkLOS === 'function') {
      const ok = Boolean(losChecker.checkLOS(fromBase, toBase, { attacker, target: targetOrPoint }));
      return Object.freeze({
        hasLineOfSight: ok,
        blockerId: ok ? null : 'los_service_occluder',
        blockerKind: ok ? null : 'obstacle',
      });
    }
  }

  if (Array.isArray(options.obstacles) && options.obstacles.length > 0) {
    for (let i = 0; i < options.obstacles.length; i += 1) {
      const obs = options.obstacles[i];
      if (!obs || obs.blocksLOS === false || obs.passable === true) continue;
      if (segmentIntersectsAabb2DOr3D(eyeFrom, eyeTo, obs)) {
        return Object.freeze({
          hasLineOfSight: false,
          blockerId: String(obs.id || `obstacle_${i}`),
          blockerKind: String(obs.kind || 'wall'),
        });
      }
    }
  }

  return Object.freeze({
    hasLineOfSight: true,
    blockerId: null,
    blockerKind: null,
  });
}

function classifyAttitude(actor, targetUnit) {
  if (!targetUnit || typeof targetUnit !== 'object') return 'neutral';
  if (typeof targetUnit.attitude === 'string') {
    const a = targetUnit.attitude.trim().toLowerCase();
    if (a === 'hostile' || a === 'enemy') return 'hostile';
    if (a === 'friendly' || a === 'ally') return 'friendly';
    if (a === 'neutral') return 'neutral';
  }
  if (areCombatantsHostile(actor, targetUnit)) return 'hostile';
  if (areCombatantsAllied(actor, targetUnit)) return 'friendly';
  return 'neutral';
}

function resolveUnitDisplayName(unit, resolveTermFn) {
  if (!unit || typeof unit !== 'object') return '未知目标';
  if (typeof unit.i18nKey === 'string' && unit.i18nKey.trim()) {
    const term = resolveTermFn(unit.i18nKey.trim(), { fallback: '' });
    if (term) return sanitizeDisplayCopy(term);
  }
  const candidate = unit.nameZh || unit.displayName || unit.name || '';
  if (typeof candidate === 'string' && candidate.trim() && !/^[a-z0-9_]+$/i.test(candidate.trim())) {
    return sanitizeDisplayCopy(candidate.trim());
  }
  return '未知生物';
}

function resolveActionDisplayName(actionDef, resolveTermFn) {
  if (!actionDef) return '战术行动';
  const raw = actionDef.nameZh || actionDef.name || '';
  if (typeof raw === 'string' && raw.trim() && !/^[a-z0-9_]+$/i.test(raw.trim())) {
    return sanitizeDisplayCopy(raw.trim());
  }
  const term = resolveTermFn(actionDef.id || '', { fallback: '' });
  if (term && !/^[a-z0-9_]+$/i.test(term)) {
    return sanitizeDisplayCopy(term);
  }
  return '战术行动';
}

function deterministicD20(seedText, index = 0) {
  let h = 2166136261 >>> 0;
  const s = `${seedText}::${index}`;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 20) + 1;
}

/**
 * Evaluates Round-1 Surprise (`surprised: true`) comparing initiator `stealthTotal`
 * against each hostile participant's `passivePerception`.
 */
export function evaluateSurpriseForParticipants({
  actor,
  participants = [],
  isStealthOpening = false,
  stealthTotal = null,
  rollFn = null,
  seed = 'encounter_stealth',
} = {}) {
  const stealthActive = Boolean(
    isStealthOpening ||
      actor?.isStealthed === true ||
      actor?.isHidden === true ||
      actor?.stealthed === true ||
      Number.isFinite(Number(stealthTotal)) ||
      Number.isFinite(Number(actor?.stealthTotal))
  );

  if (!stealthActive) {
    return Object.freeze({
      stealthAttempted: false,
      stealthTotal: null,
      surprisedUnitIds: Object.freeze([]),
      perEnemyChecks: Object.freeze([]),
    });
  }

  const explicitStealth = Number.isFinite(Number(stealthTotal))
    ? Number(stealthTotal)
    : Number.isFinite(Number(actor?.stealthTotal))
      ? Number(actor.stealthTotal)
      : null;

  let resolvedStealthTotal = explicitStealth;
  if (resolvedStealthTotal === null) {
    const bonus = toFinite(actor?.stealthBonus ?? actor?.dexMod ?? 2, 2);
    const d20 = typeof rollFn === 'function' ? Number(rollFn(20, 'stealth')) : deterministicD20(seed, 0);
    resolvedStealthTotal = Math.max(1, Math.trunc(d20) + Math.trunc(bonus));
  }

  const surprisedUnitIds = [];
  const perEnemyChecks = [];

  for (let i = 0; i < participants.length; i += 1) {
    const unit = extractUnitRecord(participants[i]);
    if (!unit || typeof unit !== 'object') continue;
    const uid = String(unit.id || '');
    if (!uid || (actor?.id && uid === String(actor.id))) continue;
    if (!areCombatantsHostile(actor, unit) && classifyAttitude(actor, unit) !== 'hostile') continue;
    if (classifyCombatantVitalState(unit) !== 'alive') continue;

    const passivePerception = Number.isFinite(Number(unit.passivePerception))
      ? Number(unit.passivePerception)
      : 10 + Math.trunc(toFinite(unit.perceptionBonus ?? unit.wisMod ?? 0, 0));

    const immune =
      unit.immuneToSurprise === true ||
      unit.hasAlertFeat === true ||
      String(unit.alertState || '').toLowerCase() === 'combat_alert';

    const surprised = !immune && resolvedStealthTotal >= passivePerception;
    if (surprised) {
      surprisedUnitIds.push(uid);
      unit.surprised = true;
    }

    perEnemyChecks.push(
      Object.freeze({
        unitId: uid,
        passivePerception,
        stealthTotal: resolvedStealthTotal,
        immune,
        surprised,
      })
    );
  }

  return Object.freeze({
    stealthAttempted: true,
    stealthTotal: resolvedStealthTotal,
    surprisedUnitIds: Object.freeze(surprisedUnitIds),
    perEnemyChecks: Object.freeze(perEnemyChecks),
  });
}

function isOffensiveOpeningAction(actionDef, actor, targetUnit, explicitHostileOverride = null) {
  if (explicitHostileOverride === false) return false;
  if (!actionDef) return false;
  if (actionDef.isNonHostileSocial || NON_HOSTILE_ID_SET.has(actionDef.id)) return false;
  if (explicitHostileOverride === true) return true;

  const kind = actionDef.targeting?.kind;
  if (kind === 'enemy') return true;
  if (actionDef.damageDice) return true;
  if (actionDef.saveAbility && kind !== 'ally' && kind !== 'self') return true;

  if (Array.isArray(actionDef.effects)) {
    for (let i = 0; i < actionDef.effects.length; i += 1) {
      const eff = actionDef.effects[i];
      if (
        eff.type === 'damage' ||
        (eff.type === 'displacement' && (eff.mode === 'knockback' || eff.mode === 'pull'))
      ) {
        return true;
      }
    }
  }

  if (targetUnit && classifyAttitude(actor, targetUnit) === 'hostile' && kind === 'creature') {
    return actionDef.id !== 'act_inspect_creature';
  }
  return false;
}

export class EncounterCoordinator {
  /**
   * @param {object} [options]
   */
  constructor(options = {}) {
    this._actionRegistry = options.actionRegistry || defaultCombatActionRegistry;
    this._turnCoordinator =
      options.turnCoordinator instanceof TurnProgressionCoordinator
        ? options.turnCoordinator
        : new TurnProgressionCoordinator(options.turnCoordinatorOptions || {});
    this._presentationDirector = options.presentationDirector || null;
    this._losChecker = options.losChecker || null;
    this._terrainSampler = options.terrainSampler || null;
    this._combatStarter = typeof options.combatStarter === 'function' ? options.combatStarter : null;
    this._combatService = options.combatService || null;
    this._openingActionExecutor =
      typeof options.openingActionExecutor === 'function' ? options.openingActionExecutor : null;
    this._rollFn = typeof options.rollFn === 'function' ? options.rollFn : null;
    this._translate = typeof options.translate === 'function' ? options.translate : defaultTranslate;
    this._resolveTerm = typeof options.resolveTerm === 'function' ? options.resolveTerm : defaultResolveTerm;
    this._gatherRadiusM = toFinite(options.gatherRadiusM, DEFAULT_PARTICIPANT_GATHER_RADIUS_M);
    this._maxElevationDeltaM = toFinite(
      options.maxElevationDeltaM,
      DEFAULT_PARTICIPANT_MAX_ELEVATION_DELTA_M
    );

    this._declarationSeq = 0;
    this._encounterSeq = 0;
    this._eventSeq = 0;
    this._activeEncounterId = null;
    this._focusedPreviewTargetId = null;

    /** @type {Map<string, { round1ConsumedCosts: Set<string>, actionRemaining: number, bonusRemaining: number, reactionRemaining: number, movementRemainingM: number }>} */
    this._round1BudgetsByActor = new Map();
    /** @type {Array<object>} */
    this._auditLog = [];
  }

  get turnCoordinator() {
    return this._turnCoordinator;
  }

  get activeEncounterId() {
    return this._activeEncounterId;
  }

  get focusedPreviewTargetId() {
    return this._focusedPreviewTargetId;
  }

  isEncounterActive() {
    return Boolean(this._activeEncounterId && this._turnCoordinator.inCombat);
  }

  getAuditLog() {
    return Object.freeze([...this._auditLog]);
  }

  clearActiveEncounter() {
    if (this._turnCoordinator.inCombat) {
      this._turnCoordinator.endEncounter({ ended: true, winnerFaction: null });
    }
    this._activeEncounterId = null;
    this._round1BudgetsByActor.clear();
  }

  /**
   * Resolves a raw `actionId` or inline weapon/spell action spec into a normalized
   * `CombatActionDefinition` plus effective range metadata (`reachM`, `rangeNormalM`, `rangeLongM`, `maxRangeM`).
   */
  resolveNormalizedAction(actionIdOrSpec, actor = null, rangeOverrides = {}) {
    if (actionIdOrSpec && typeof actionIdOrSpec === 'object' && actionIdOrSpec.id) {
      const social = SYNTHETIC_SOCIAL_ACTIONS[actionIdOrSpec.id];
      if (social) {
        return { actionDef: social, rangeProfile: this._computeEffectiveRangeProfile(social, actor, rangeOverrides) };
      }
      const existing = this._actionRegistry.getAction(actionIdOrSpec.id);
      const def = existing || normalizeCombatActionDefinition(actionIdOrSpec.id, actionIdOrSpec);
      return { actionDef: def, rangeProfile: this._computeEffectiveRangeProfile(def, actor, { ...actionIdOrSpec, ...rangeOverrides }) };
    }

    const rawKey = String(actionIdOrSpec || '').trim();
    if (!rawKey) return { actionDef: null, rangeProfile: null };

    const lowerKey = rawKey.toLowerCase();
    if (SYNTHETIC_SOCIAL_ACTIONS[lowerKey]) {
      const social = SYNTHETIC_SOCIAL_ACTIONS[lowerKey];
      return { actionDef: social, rangeProfile: this._computeEffectiveRangeProfile(social, actor, rangeOverrides) };
    }

    const mappedId = ACTION_ID_ALIASES[lowerKey] || rawKey;
    let def = this._actionRegistry.getAction(mappedId);
    if (!def && rangeOverrides?.inlineActionDefinition) {
      def = normalizeCombatActionDefinition(mappedId, rangeOverrides.inlineActionDefinition);
    }
    if (!def) {
      return { actionDef: null, rangeProfile: null };
    }
    return {
      actionDef: def,
      rangeProfile: this._computeEffectiveRangeProfile(def, actor, rangeOverrides),
    };
  }

  _computeEffectiveRangeProfile(actionDef, actor = null, overrides = {}) {
    const baseRangeM = toFinite(actionDef?.targeting?.rangeM, DEFAULT_MELEE_REACH_M);
    const weapon = actor?.equippedWeapon || actor?.mainHandWeapon || null;
    const isMeleeBasic =
      actionDef.id === 'basic_melee' ||
      (actionDef.category === 'weapon_skill' && baseRangeM <= 3.5);
    const isRangedWeapon =
      actionDef.id === 'basic_ranged' ||
      (actionDef.category === 'weapon_skill' && baseRangeM > 3.5 && !actionDef.school);

    const explicitReach = Number(overrides.reachM ?? (isMeleeBasic ? weapon?.reachM : NaN));
    const explicitNormal = Number(
      overrides.rangeNormalM ?? (isRangedWeapon ? weapon?.rangeNormalM : NaN)
    );
    const explicitLong = Number(
      overrides.rangeLongM ?? (isRangedWeapon ? weapon?.rangeLongM : NaN)
    );
    const explicitMax = Number(overrides.maxRangeM);

    if (Number.isFinite(explicitMax) && explicitMax > 0) {
      const normalM = Number.isFinite(explicitNormal) && explicitNormal > 0 ? explicitNormal : explicitMax;
      return Object.freeze({
        mode: isMeleeBasic ? 'melee' : isRangedWeapon ? 'ranged' : 'spell_or_ability',
        reachM: isMeleeBasic ? explicitMax : null,
        rangeNormalM: normalM,
        rangeLongM: Number.isFinite(explicitLong) && explicitLong >= normalM ? explicitLong : explicitMax,
        maxRangeM: explicitMax,
      });
    }

    if (Number.isFinite(explicitReach) && explicitReach > 0) {
      return Object.freeze({
        mode: 'melee',
        reachM: explicitReach,
        rangeNormalM: explicitReach,
        rangeLongM: explicitReach,
        maxRangeM: explicitReach,
      });
    }

    if (Number.isFinite(explicitNormal) && explicitNormal > 0) {
      const longM =
        Number.isFinite(explicitLong) && explicitLong >= explicitNormal
          ? explicitLong
          : explicitNormal;
      return Object.freeze({
        mode: 'ranged',
        reachM: null,
        rangeNormalM: explicitNormal,
        rangeLongM: longM,
        maxRangeM: longM,
      });
    }

    return Object.freeze({
      mode: isMeleeBasic ? 'melee' : isRangedWeapon ? 'ranged' : 'spell_or_ability',
      reachM: isMeleeBasic ? baseRangeM : null,
      rangeNormalM: baseRangeM,
      rangeLongM: baseRangeM,
      maxRangeM: baseRangeM,
    });
  }

  _resolvePreviewRangeRingM(actor, previewActionId = null, overrides = {}) {
    if (previewActionId) {
      const { rangeProfile } = this.resolveNormalizedAction(previewActionId, actor, overrides);
      if (rangeProfile) {
        return {
          effectiveRangeRingM: rangeProfile.rangeNormalM,
          longRangeRingM: rangeProfile.rangeLongM,
          maxRangeM: rangeProfile.maxRangeM,
        };
      }
    }
    const weapon = actor?.equippedWeapon || actor?.mainHandWeapon || null;
    if (weapon) {
      const normal = toFinite(weapon.rangeNormalM ?? weapon.reachM, DEFAULT_MELEE_REACH_M);
      const long = Math.max(normal, toFinite(weapon.rangeLongM, normal));
      return {
        effectiveRangeRingM: normal,
        longRangeRingM: long,
        maxRangeM: long,
      };
    }
    const actorRange = toFinite(actor?.attackRangeM ?? actor?.reachM, DEFAULT_MELEE_REACH_M);
    return {
      effectiveRangeRingM: actorRange,
      longRangeRingM: actorRange,
      maxRangeM: actorRange,
    };
  }

  _buildThreatSummary(actor, targetUnit, nearbyCandidates = []) {
    const actorLevel = Math.max(1, Math.trunc(toFinite(actor?.level, 1)));
    const targetLevel = Math.max(1, Math.trunc(toFinite(targetUnit?.level ?? targetUnit?.challengeRating, actorLevel)));
    const diff = targetLevel - actorLevel;
    let challengeTier = 'even';
    let tierLabel = this._translate('combat.threat.even', null, '旗鼓相当');
    if (diff <= -2) {
      challengeTier = 'low';
      tierLabel = this._translate('combat.threat.low', null, '威胁较低');
    } else if (diff >= 3) {
      challengeTier = 'deadly';
      tierLabel = this._translate('combat.threat.deadly', null, '极度危险');
    } else if (diff >= 1) {
      challengeTier = 'high';
      tierLabel = this._translate('combat.threat.high', null, '强敌警戒');
    }

    const hpCurrent = Math.max(0, toFinite(targetUnit?.hp ?? targetUnit?.maxHp, 12));
    const hpMax = Math.max(1, toFinite(targetUnit?.maxHp ?? hpCurrent, 12));
    const armorClass = Math.max(1, Math.trunc(toFinite(targetUnit?.ac ?? targetUnit?.armorClass, 12)));
    const passivePerception = Number.isFinite(Number(targetUnit?.passivePerception))
      ? Number(targetUnit.passivePerception)
      : 10 + Math.trunc(toFinite(targetUnit?.perceptionBonus ?? targetUnit?.wisMod ?? 0, 0));
    const alertState = String(targetUnit?.alertState || 'unaware').toLowerCase();

    const tPos = extractPoint3D(targetUnit);
    let nearbyReinforcementCount = 0;
    if (tPos && Array.isArray(nearbyCandidates)) {
      for (let i = 0; i < nearbyCandidates.length; i += 1) {
        const cand = extractUnitRecord(nearbyCandidates[i]);
        if (!cand || cand === targetUnit || (cand.id && cand.id === targetUnit.id)) continue;
        if (classifyCombatantVitalState(cand) !== 'alive') continue;
        if (classifyAttitude(actor, cand) !== 'hostile') continue;
        const cPos = extractPoint3D(cand);
        if (cPos && Math.hypot(cPos.x - tPos.x, cPos.z - tPos.z) <= this._gatherRadiusM) {
          nearbyReinforcementCount += 1;
        }
      }
    }

    const summaryText = sanitizeDisplayCopy(
      this._translate(
        'combat.inspect.threatSummary',
        {
          tier: tierLabel,
          level: targetLevel,
          ac: armorClass,
          hp: hpCurrent,
          maxHp: hpMax,
        },
        `${tierLabel} | 等级 ${targetLevel} | 护甲 ${armorClass} | 生命 ${hpCurrent}/${hpMax}`
      )
    );

    return Object.freeze({
      level: targetLevel,
      challengeTier,
      tierLabel,
      armorClass,
      hpCurrent,
      hpMax,
      passivePerception,
      alertState,
      nearbyReinforcementCount,
      summaryText,
    });
  }

  _buildSuggestedOpeningActions(actor, targetUnit, distanceM, hasLineOfSight) {
    const attitude = classifyAttitude(actor, targetUnit);
    const candidateIds = [];

    if (attitude === 'neutral' || attitude === 'friendly') {
      candidateIds.push('act_inspect_creature', 'talk', 'parley');
    } else {
      candidateIds.push('act_inspect_creature');
      const known = Array.isArray(actor?.knownActions)
        ? actor.knownActions
        : Array.isArray(actor?.actions)
          ? actor.actions
          : [];
      for (const item of known) {
        const id = typeof item === 'string' ? item : item?.id;
        if (id && !candidateIds.includes(id)) candidateIds.push(id);
      }
      for (const fallbackId of ['basic_melee', 'basic_ranged', 'fire_bolt']) {
        if (!candidateIds.includes(fallbackId) && this._actionRegistry.hasAction(fallbackId)) {
          candidateIds.push(fallbackId);
        }
      }
    }

    const suggestions = [];
    for (let i = 0; i < candidateIds.length && suggestions.length < 6; i += 1) {
      const id = candidateIds[i];
      const { actionDef, rangeProfile } = this.resolveNormalizedAction(id, actor);
      if (!actionDef || !rangeProfile) continue;
      const inRange = distanceM <= rangeProfile.maxRangeM + 1e-4;
      const requiresLOS = actionDef.targeting?.requiresLOS !== false;
      const canExecuteNow = inRange && (!requiresLOS || hasLineOfSight);
      const isHostileOpener = isOffensiveOpeningAction(actionDef, actor, targetUnit);

      suggestions.push(
        Object.freeze({
          actionId: actionDef.id,
          label: resolveActionDisplayName(actionDef, this._resolveTerm),
          cost: actionDef.cost,
          maxRangeM: rangeProfile.maxRangeM,
          inRange,
          requiresLineOfSight: requiresLOS,
          hasLineOfSight,
          canExecuteNow,
          willStartCombat: isHostileOpener,
        })
      );
    }

    return Object.freeze(suggestions);
  }

  /**
   * Inspects a potential target in exploration mode without ever starting combat or rolling initiative.
   */
  inspectPotentialTarget({
    actor,
    target,
    previewActionId = null,
    nearbyUnits = [],
    losChecker = null,
    obstacles = null,
    rangeOverrides = {},
  } = {}) {
    const targetUnit = extractUnitRecord(target);
    if (!actor || !targetUnit) {
      return Object.freeze({
        ok: false,
        mode: ENCOUNTER_DECLARATION_STATUSES.INSPECT_AND_PREVIEW,
        status: ENCOUNTER_DECLARATION_STATUSES.INVALID_TARGET,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.TARGET_MISSING_OR_INVALID,
        targetId: null,
      });
    }

    const targetId = String(targetUnit.id || 'unknown_target');
    this._focusedPreviewTargetId = targetId;

    const attitude = classifyAttitude(actor, targetUnit);
    const distInfo = computeNetCombatDistance(actor, targetUnit);
    const losInfo = checkSegmentLineOfSight(actor, targetUnit, {
      losChecker: losChecker || this._losChecker,
      obstacles,
    });
    const ringInfo = this._resolvePreviewRangeRingM(actor, previewActionId, rangeOverrides);
    const inRange = distInfo.distanceM <= ringInfo.maxRangeM + 1e-4;
    const inLongRangeDisadvantage =
      inRange && distInfo.distanceM > ringInfo.effectiveRangeRingM + 1e-4;

    const elevInfo = evaluateElevationAdvantage(distInfo.attackerPos, distInfo.targetPos);
    const threatSummary = this._buildThreatSummary(actor, targetUnit, nearbyUnits);
    const suggestedOpeningActions = this._buildSuggestedOpeningActions(
      actor,
      targetUnit,
      distInfo.distanceM,
      losInfo.hasLineOfSight
    );
    const targetName = resolveUnitDisplayName(targetUnit, this._resolveTerm);

    const uiLabel = sanitizeDisplayCopy(
      this._translate(
        'hud.observeMonsterHint',
        { target: targetName, distance: distInfo.distanceM.toFixed(1) },
        `已聚焦 ${targetName}（距离 ${distInfo.distanceM.toFixed(1)} 米）`
      )
    );

    return Object.freeze({
      ok: true,
      mode: ENCOUNTER_DECLARATION_STATUSES.INSPECT_AND_PREVIEW,
      status: ENCOUNTER_DECLARATION_STATUSES.INSPECT_AND_PREVIEW,
      enterCombat: false,
      reasonCode: ENCOUNTER_REASON_CODES.INSPECT_DEFAULT_NO_ATTACK_INTENT,
      actorId: actor.id ? String(actor.id) : null,
      targetId,
      targetName,
      attitude,
      threatSummary,
      distanceM: distInfo.distanceM,
      centerDistanceM: distInfo.centerDistanceM,
      planarDistanceM: distInfo.planarDistanceM,
      elevationDeltaM: distInfo.elevationDeltaM,
      effectiveRangeRingM: ringInfo.effectiveRangeRingM,
      longRangeRingM: ringInfo.longRangeRingM,
      maxRangeM: ringInfo.maxRangeM,
      inRange,
      inLongRangeDisadvantage,
      hasLineOfSight: losInfo.hasLineOfSight,
      losBlockerId: losInfo.blockerId,
      elevationAdvantage: elevInfo,
      suggestedOpeningActions,
      uiLabel,
    });
  }

  /**
   * Default exploration unit click handler:
   * - Ordinary left-click (`explicitAttackIntent !== true`) ALWAYS focuses & previews (`enterCombat: false`).
   * - Only when `explicitAttackIntent === true` AND an explicit `actionId` is declared does it enter
   *   the 7-step `declareOpeningAction` pipeline.
   */
  handleExplorationUnitClick(params = {}) {
    const {
      explicitAttackIntent = false,
      actionId = null,
    } = params;

    if (explicitAttackIntent === true && actionId) {
      return this.declareOpeningAction(params);
    }

    return this.inspectPotentialTarget({
      actor: params.actor,
      target: params.target,
      previewActionId: actionId || params.previewActionId || null,
      nearbyUnits: params.nearbyUnits || params.candidates || [],
      losChecker: params.losChecker,
      obstacles: params.obstacles,
      rangeOverrides: params.rangeOverrides || {},
    });
  }

  _validatePreCombatResources(actor, actionDef) {
    if (!actionDef) return { ok: false, reason: 'missing_action' };
    if (actionDef.level >= 1) {
      const slots = actor?.spellSlots || actor?.resources?.spellSlots || null;
      if (slots && typeof slots === 'object') {
        let hasAvailableSlot = false;
        for (let lv = actionDef.level; lv <= 9; lv += 1) {
          const val = slots[lv] ?? slots[`level_${lv}`] ?? slots[String(lv)];
          if (val && typeof val === 'object') {
            if (toFinite(val.current ?? val.remaining, 0) > 0) {
              hasAvailableSlot = true;
              break;
            }
          } else if (Number.isFinite(Number(val)) && Number(val) > 0) {
            hasAvailableSlot = true;
            break;
          }
        }
        if (!hasAvailableSlot) {
          return {
            ok: false,
            depletedResource: 'spell_slot',
            requiredSpellLevel: actionDef.level,
          };
        }
      }
    }
    return { ok: true };
  }

  _consumeSpellSlotOnce(actor, minLevel) {
    if (!actor || minLevel < 1) return null;
    const slots = actor.spellSlots || actor.resources?.spellSlots || null;
    if (!slots || typeof slots !== 'object') return null;
    for (let lv = minLevel; lv <= 9; lv += 1) {
      for (const k of [lv, String(lv), `level_${lv}`]) {
        if (Object.prototype.hasOwnProperty.call(slots, k)) {
          const entry = slots[k];
          if (entry && typeof entry === 'object') {
            const cur = toFinite(entry.current ?? entry.remaining, 0);
            if (cur > 0) {
              if ('current' in entry) entry.current = cur - 1;
              else entry.remaining = cur - 1;
              return lv;
            }
          } else if (Number.isFinite(Number(entry)) && Number(entry) > 0) {
            slots[k] = Number(entry) - 1;
            return lv;
          }
        }
      }
    }
    return null;
  }

  _computeSuggestedApproachPoint(attackerPos, targetPos, maxRangeM) {
    const dx = attackerPos.x - targetPos.x;
    const dz = attackerPos.z - targetPos.z;
    const planarLen = Math.hypot(dx, dz);
    const desiredStandOffM = Math.max(0.6, maxRangeM - 0.15);
    if (planarLen <= 1e-5) {
      return Object.freeze({
        x: Number(targetPos.x.toFixed(3)),
        y: Number(targetPos.y.toFixed(3)),
        z: Number((targetPos.z - desiredStandOffM).toFixed(3)),
      });
    }
    const nx = dx / planarLen;
    const nz = dz / planarLen;
    return Object.freeze({
      x: Number((targetPos.x + nx * desiredStandOffM).toFixed(3)),
      y: Number(targetPos.y.toFixed(3)),
      z: Number((targetPos.z + nz * desiredStandOffM).toFixed(3)),
    });
  }

  _gatherEncounterParticipants(actor, primaryTargetUnit, candidates = [], options = {}) {
    const gatherRadiusM = toFinite(options.gatherRadiusM, this._gatherRadiusM);
    const maxElevDelta = toFinite(options.maxElevationDeltaM, this._maxElevationDeltaM);
    const actorPos = extractPoint3D(actor) || { x: 0, y: 0, z: 0 };
    const targetPos = extractPoint3D(primaryTargetUnit) || actorPos;

    const byId = new Map();
    const addUnit = (u) => {
      const unit = extractUnitRecord(u);
      if (!unit || typeof unit !== 'object') return;
      if (classifyCombatantVitalState(unit) === 'dead') return;
      const id = String(unit.id || `unit_${byId.size + 1}`);
      if (!byId.has(id)) {
        byId.set(id, unit);
      }
    };

    addUnit(actor);
    if (primaryTargetUnit) addUnit(primaryTargetUnit);

    const pool = Array.isArray(candidates) ? candidates : [];
    for (let i = 0; i < pool.length; i += 1) {
      const unit = extractUnitRecord(pool[i]);
      if (!unit || typeof unit !== 'object') continue;
      if (classifyCombatantVitalState(unit) === 'dead') continue;
      const uPos = extractPoint3D(unit);
      if (!uPos) {
        if (areCombatantsAllied(actor, unit)) addUnit(unit);
        continue;
      }
      const dToActor = Math.hypot(uPos.x - actorPos.x, uPos.z - actorPos.z);
      const dToTarget = Math.hypot(uPos.x - targetPos.x, uPos.z - targetPos.z);
      const elevOk =
        Math.abs(uPos.y - actorPos.y) <= maxElevDelta ||
        Math.abs(uPos.y - targetPos.y) <= maxElevDelta;

      const isAlly = areCombatantsAllied(actor, unit);
      const isHostile = classifyAttitude(actor, unit) === 'hostile';
      if ((isAlly || isHostile) && elevOk && Math.min(dToActor, dToTarget) <= gatherRadiusM) {
        addUnit(unit);
      }
    }

    return Array.from(byId.values());
  }

  _rollEncounterInitiative(participants, actor, seed = 'encounter_init') {
    const entries = participants.map((unit, idx) => {
      const uid = String(unit.id || `unit_${idx + 1}`);
      const dexMod = Math.trunc(toFinite(unit.initiativeBonus ?? unit.dexMod ?? 0, 0));
      const explicitInit = Number(unit.fixedInitiative ?? unit.preRolledInitiative);
      const d20 = Number.isFinite(explicitInit)
        ? explicitInit - dexMod
        : typeof this._rollFn === 'function'
          ? Number(this._rollFn(20, `initiative:${uid}`))
          : deterministicD20(`${seed}::init::${uid}`, idx);
      const total = Number.isFinite(explicitInit) ? explicitInit : Math.trunc(d20) + dexMod;
      const isParty = areCombatantsAllied(actor, unit);
      return {
        unitId: uid,
        unit,
        d20: Math.trunc(d20),
        modifier: dexMod,
        total,
        isParty,
        surprised: Boolean(unit.surprised),
      };
    });

    entries.sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      if (b.modifier !== a.modifier) return b.modifier - a.modifier;
      if (a.isParty !== b.isParty) return a.isParty ? -1 : 1;
      return a.unitId.localeCompare(b.unitId);
    });

    return entries;
  }

  _initializeRound1Budgets(participants) {
    this._round1BudgetsByActor.clear();
    for (let i = 0; i < participants.length; i += 1) {
      const unit = participants[i];
      const uid = String(unit.id || `unit_${i + 1}`);
      const speedM = toFinite(unit.speedMeters ?? unit.moveSpeedM ?? 9.0, 9.0);
      const isSurprised = Boolean(unit.surprised);
      this._round1BudgetsByActor.set(uid, {
        actorId: uid,
        surprisedInRound1: isSurprised,
        round1ConsumedCosts: new Set(),
        actionRemaining: isSurprised ? 0 : 1,
        bonusRemaining: isSurprised ? 0 : 1,
        reactionRemaining: isSurprised ? 0 : 1,
        movementRemainingM: isSurprised ? 0 : speedM,
        consumedSpellSlotLevel: null,
      });
    }
  }

  _deductOpeningActionBudget(actor, actionDef) {
    const actorId = String(actor.id || 'initiator');
    let budget = this._round1BudgetsByActor.get(actorId);
    if (!budget) {
      budget = {
        actorId,
        surprisedInRound1: false,
        round1ConsumedCosts: new Set(),
        actionRemaining: 1,
        bonusRemaining: 1,
        reactionRemaining: 1,
        movementRemainingM: toFinite(actor.speedMeters ?? 9.0, 9.0),
        consumedSpellSlotLevel: null,
      };
      this._round1BudgetsByActor.set(actorId, budget);
    }

    const cost = actionDef.cost;
    if (cost === 'action') {
      budget.actionRemaining = Math.max(0, budget.actionRemaining - 1);
      budget.round1ConsumedCosts.add('action');
      if (actor && typeof actor === 'object') {
        actor.round1OpeningActionConsumed = true;
        actor.actionAvailable = false;
      }
    } else if (cost === 'bonus') {
      budget.bonusRemaining = Math.max(0, budget.bonusRemaining - 1);
      budget.round1ConsumedCosts.add('bonus');
      if (actor && typeof actor === 'object') {
        actor.round1OpeningBonusConsumed = true;
        actor.bonusActionAvailable = false;
      }
    } else if (cost === 'reaction') {
      budget.reactionRemaining = Math.max(0, budget.reactionRemaining - 1);
      budget.round1ConsumedCosts.add('reaction');
    }

    if (actionDef.movementCostM > 0) {
      budget.movementRemainingM = Math.max(0, budget.movementRemainingM - actionDef.movementCostM);
    }

    if (actionDef.level >= 1) {
      budget.consumedSpellSlotLevel = this._consumeSpellSlotOnce(actor, actionDef.level);
    }

    return Object.freeze({
      actorId,
      consumedCost: cost,
      consumedSpellSlotLevel: budget.consumedSpellSlotLevel,
      actionRemaining: budget.actionRemaining,
      bonusRemaining: budget.bonusRemaining,
      reactionRemaining: budget.reactionRemaining,
      movementRemainingM: budget.movementRemainingM,
    });
  }

  /**
   * Returns a frozen snapshot of an actor's action-economy budget for the requested round.
   * Round 1 enforces opening-action pre-consumption and `surprised` lockout; Round 2+ grants full turn budget.
   */
  getActorTurnActionBudget(actorId, round = this._turnCoordinator.round || 1) {
    const cleanId = String(actorId || '');
    if (round === 1 && this._round1BudgetsByActor.has(cleanId)) {
      const b = this._round1BudgetsByActor.get(cleanId);
      return Object.freeze({
        actorId: cleanId,
        round: 1,
        surprisedInRound1: b.surprisedInRound1,
        consumedCosts: Object.freeze([...b.round1ConsumedCosts]),
        actionRemaining: b.actionRemaining,
        bonusRemaining: b.bonusRemaining,
        reactionRemaining: b.reactionRemaining,
        movementRemainingM: b.movementRemainingM,
        consumedSpellSlotLevel: b.consumedSpellSlotLevel,
      });
    }
    return Object.freeze({
      actorId: cleanId,
      round: Math.max(1, Number(round) || 1),
      surprisedInRound1: false,
      consumedCosts: Object.freeze([]),
      actionRemaining: 1,
      bonusRemaining: 1,
      reactionRemaining: 1,
      movementRemainingM: 9.0,
      consumedSpellSlotLevel: null,
    });
  }

  /**
   * Guards Round-1 turn execution so an actor whose opening action already consumed `'action'`
   * or `'bonus'` CANNOT spend that same action resource a second time in Round 1.
   */
  tryConsumeTurnAction(actorId, cost = 'action', round = this._turnCoordinator.round || 1) {
    const cleanId = String(actorId || '');
    const normalizedCost = cost === 'bonus_action' ? 'bonus' : String(cost || 'action');
    if (normalizedCost === 'free') {
      return Object.freeze({ allowed: true, actorId: cleanId, cost: 'free', round });
    }

    if (round === 1 && this._round1BudgetsByActor.has(cleanId)) {
      const b = this._round1BudgetsByActor.get(cleanId);
      if (b.surprisedInRound1) {
        return Object.freeze({
          allowed: false,
          actorId: cleanId,
          cost: normalizedCost,
          round: 1,
          reasonCode: 'ACTOR_SURPRISED_ROUND_1',
        });
      }
      if (normalizedCost === 'action' && b.actionRemaining <= 0) {
        return Object.freeze({
          allowed: false,
          actorId: cleanId,
          cost: 'action',
          round: 1,
          reasonCode: ENCOUNTER_REASON_CODES.OPENING_ACTION_ALREADY_CONSUMED_BUDGET,
        });
      }
      if (normalizedCost === 'bonus' && b.bonusRemaining <= 0) {
        return Object.freeze({
          allowed: false,
          actorId: cleanId,
          cost: 'bonus',
          round: 1,
          reasonCode: ENCOUNTER_REASON_CODES.OPENING_ACTION_ALREADY_CONSUMED_BUDGET,
        });
      }
      if (normalizedCost === 'reaction' && b.reactionRemaining <= 0) {
        return Object.freeze({
          allowed: false,
          actorId: cleanId,
          cost: 'reaction',
          round: 1,
          reasonCode: ENCOUNTER_REASON_CODES.OPENING_ACTION_ALREADY_CONSUMED_BUDGET,
        });
      }

      if (normalizedCost === 'action') b.actionRemaining -= 1;
      else if (normalizedCost === 'bonus') b.bonusRemaining -= 1;
      else if (normalizedCost === 'reaction') b.reactionRemaining -= 1;
      b.round1ConsumedCosts.add(normalizedCost);

      return Object.freeze({
        allowed: true,
        actorId: cleanId,
        cost: normalizedCost,
        round: 1,
        remainingBudget: this.getActorTurnActionBudget(cleanId, 1),
      });
    }

    return Object.freeze({
      allowed: true,
      actorId: cleanId,
      cost: normalizedCost,
      round,
    });
  }

  _nextEventId(encounterId) {
    this._eventSeq += 1;
    return `evt_${encounterId}_${this._eventSeq}`;
  }

  /**
   * Executes the authoritative 7-step opening action declaration pipeline (`declareOpeningAction`).
   * Never enters combat if the action is non-hostile, out of range, blocked by LoS, or invalid.
   */
  declareOpeningAction(params = {}) {
    const stepsCompleted = [];
    const {
      actor,
      actionId,
      target = null,
      targetPoint = null,
      nearbyUnits = [],
      losChecker = null,
      obstacles = null,
      allowApproachPreview = false,
      isStealthOpening = false,
      stealthTotal = null,
      worldRevision = 1,
      rangeOverrides = {},
      requiresLineOfSight: explicitLosOverride,
      hostileIntentOverride = null,
      openingActionExecutor = null,
    } = params;

    if (!actor || typeof actor !== 'object' || classifyCombatantVitalState(actor) !== 'alive') {
      return Object.freeze({
        ok: false,
        status: ENCOUNTER_DECLARATION_STATUSES.INVALID_ACTION,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.ACTOR_MISSING_OR_DOWNED,
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    if (params.inCombat === true || this.isEncounterActive()) {
      return Object.freeze({
        ok: false,
        status: ENCOUNTER_DECLARATION_STATUSES.ALREADY_IN_COMBAT,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.ENCOUNTER_ALREADY_ACTIVE,
        encounterId: this._activeEncounterId,
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    this._declarationSeq += 1;
    const declarationId = `decl_${worldRevision}_${this._declarationSeq}`;

    // =========================================================================
    // STEP 1: Action Normalization & Non-Hostile / Resource Pre-Validation
    // =========================================================================
    stepsCompleted.push(ENCOUNTER_OPENING_STEPS_7[0]);
    const { actionDef, rangeProfile } = this.resolveNormalizedAction(actionId, actor, rangeOverrides);
    if (!actionDef || !rangeProfile) {
      return Object.freeze({
        ok: false,
        declarationId,
        status: ENCOUNTER_DECLARATION_STATUSES.INVALID_ACTION,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.UNKNOWN_ACTION,
        message: sanitizeDisplayCopy(
          this._translate('combat.opening.unknownAction', null, '无法识别所宣告的战术动作。')
        ),
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    const targetUnit = extractUnitRecord(target);
    const resolvedPoint = extractPoint3D(targetPoint) || extractPoint3D(targetUnit);
    const isOffensive = isOffensiveOpeningAction(
      actionDef,
      actor,
      targetUnit,
      hostileIntentOverride
    );

    if (!isOffensive) {
      const actionLabel = resolveActionDisplayName(actionDef, this._resolveTerm);
      return Object.freeze({
        ok: true,
        declarationId,
        status: ENCOUNTER_DECLARATION_STATUSES.NON_HOSTILE_INTERACTION,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.NON_HOSTILE_ACTION,
        actionId: actionDef.id,
        actionDef,
        targetId: targetUnit?.id ? String(targetUnit.id) : null,
        message: sanitizeDisplayCopy(
          this._translate(
            'combat.opening.nonHostile',
            { action: actionLabel },
            `已执行非敌对交互：${actionLabel}。`
          )
        ),
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    if (targetUnit && classifyCombatantVitalState(targetUnit) === 'dead') {
      return Object.freeze({
        ok: false,
        declarationId,
        status: ENCOUNTER_DECLARATION_STATUSES.INVALID_TARGET,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.TARGET_MISSING_OR_INVALID,
        actionId: actionDef.id,
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    if (!targetUnit && !resolvedPoint && actionDef.targeting.kind !== 'self') {
      return Object.freeze({
        ok: false,
        declarationId,
        status: ENCOUNTER_DECLARATION_STATUSES.INVALID_TARGET,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.TARGET_MISSING_OR_INVALID,
        actionId: actionDef.id,
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    const resCheck = this._validatePreCombatResources(actor, actionDef);
    if (!resCheck.ok) {
      const actionLabel = resolveActionDisplayName(actionDef, this._resolveTerm);
      return Object.freeze({
        ok: false,
        declarationId,
        status: ENCOUNTER_DECLARATION_STATUSES.RESOURCE_UNAVAILABLE,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.INSUFFICIENT_ACTION_RESOURCE,
        actionId: actionDef.id,
        depletedResource: resCheck.depletedResource,
        requiredSpellLevel: resCheck.requiredSpellLevel,
        message: sanitizeDisplayCopy(
          this._translate(
            'combat.opening.insufficientResource',
            { action: actionLabel },
            `${actionLabel} 所需法术位或资源不足，未进入战斗。`
          )
        ),
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    // =========================================================================
    // STEP 2: Effective Range Validation (Zero Out-of-Range Combat Entry!)
    // =========================================================================
    stepsCompleted.push(ENCOUNTER_OPENING_STEPS_7[1]);
    const rangeTarget = targetUnit || resolvedPoint || actor;
    const distInfo = computeNetCombatDistance(actor, rangeTarget, {
      use3DDistance: params.use3DDistance !== false,
    });
    const maxRangeM = rangeProfile.maxRangeM;

    if (distInfo.distanceM > maxRangeM + 1e-4) {
      const moveShortfallM = Number((distInfo.distanceM - maxRangeM).toFixed(3));
      const suggestedApproachPoint = this._computeSuggestedApproachPoint(
        distInfo.attackerPos,
        distInfo.targetPos,
        maxRangeM
      );

      let approachMovePreview = null;
      if (allowApproachPreview === true) {
        approachMovePreview = previewMove({
          actor,
          actorId: actor.id ? String(actor.id) : 'initiator',
          origin: distInfo.attackerPos,
          destination: suggestedApproachPoint,
          movementBudgetM: toFinite(actor.speedMeters ?? actor.moveSpeedM ?? 9.0, 9.0),
          terrainSampler: this._terrainSampler,
          revision: worldRevision,
        });
      }

      const actionLabel = resolveActionDisplayName(actionDef, this._resolveTerm);
      const message = sanitizeDisplayCopy(
        this._translate(
          'combat.opening.outOfRange',
          {
            action: actionLabel,
            distance: distInfo.distanceM.toFixed(1),
            range: maxRangeM.toFixed(1),
            shortfall: moveShortfallM.toFixed(1),
          },
          `${actionLabel} 超出有效射程（目标距离 ${distInfo.distanceM.toFixed(1)} 米，上限 ${maxRangeM.toFixed(1)} 米，需再靠近 ${moveShortfallM.toFixed(1)} 米）。`
        )
      );

      return Object.freeze({
        ok: false,
        declarationId,
        status: ENCOUNTER_DECLARATION_STATUSES.OUT_OF_RANGE,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.TARGET_OUT_OF_RANGE,
        actionId: actionDef.id,
        targetId: targetUnit?.id ? String(targetUnit.id) : null,
        distanceM: distInfo.distanceM,
        maxRangeM,
        moveShortfallM,
        suggestedApproachPoint,
        approachMovePreview,
        message,
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    const inLongRangeDisadvantage =
      rangeProfile.mode === 'ranged' &&
      distInfo.distanceM > rangeProfile.rangeNormalM + 1e-4;

    // =========================================================================
    // STEP 3: Line-of-Sight (LoS) Validation
    // =========================================================================
    stepsCompleted.push(ENCOUNTER_OPENING_STEPS_7[2]);
    const requiresLOS =
      explicitLosOverride !== undefined
        ? Boolean(explicitLosOverride)
        : actionDef.targeting?.requiresLOS !== false;

    const losInfo = requiresLOS
      ? checkSegmentLineOfSight(actor, rangeTarget, {
          losChecker: losChecker || this._losChecker,
          obstacles,
          actionDef,
        })
      : Object.freeze({ hasLineOfSight: true, blockerId: null, blockerKind: null });

    if (requiresLOS && !losInfo.hasLineOfSight) {
      const actionLabel = resolveActionDisplayName(actionDef, this._resolveTerm);
      const message = sanitizeDisplayCopy(
        this._translate(
          'combat.opening.losBlocked',
          { action: actionLabel },
          `视线被障碍物遮挡，无法施展 ${actionLabel}，未进入战斗。`
        )
      );
      return Object.freeze({
        ok: false,
        declarationId,
        status: ENCOUNTER_DECLARATION_STATUSES.LOS_BLOCKED,
        enterCombat: false,
        reasonCode: ENCOUNTER_REASON_CODES.LINE_OF_SIGHT_BLOCKED,
        actionId: actionDef.id,
        targetId: targetUnit?.id ? String(targetUnit.id) : null,
        distanceM: distInfo.distanceM,
        maxRangeM,
        blockerId: losInfo.blockerId,
        blockerKind: losInfo.blockerKind,
        message,
        pipelineTrace: Object.freeze(stepsCompleted),
      });
    }

    // =========================================================================
    // STEP 4: Surprise / Ambush Evaluation (Stealth vs Passive Perception)
    // =========================================================================
    stepsCompleted.push(ENCOUNTER_OPENING_STEPS_7[3]);
    const participants = this._gatherEncounterParticipants(
      actor,
      targetUnit,
      nearbyUnits,
      params
    );
    const surpriseReport = evaluateSurpriseForParticipants({
      actor,
      participants,
      isStealthOpening,
      stealthTotal,
      rollFn: this._rollFn,
      seed: declarationId,
    });
    const surprisedUnitIds = surpriseReport.surprisedUnitIds;

    // =========================================================================
    // STEP 5: Initiative Roll & Encounter Creation
    // =========================================================================
    stepsCompleted.push(ENCOUNTER_OPENING_STEPS_7[4]);
    this._encounterSeq += 1;
    let encounterId = String(params.encounterId || `enc_${this._encounterSeq}`);
    const rolledInitiative = this._rollEncounterInitiative(participants, actor, encounterId);
    let turnOrder = rolledInitiative.map((entry) => entry.unitId);

    let externalStartResult = null;
    const starterFn =
      this._combatStarter ||
      (this._combatService && typeof this._combatService.startEncounter === 'function'
        ? (payload) => this._combatService.startEncounter(payload)
        : null);

    if (starterFn) {
      externalStartResult = starterFn({
        encounterId,
        declarationId,
        initiatorId: String(actor.id || 'initiator'),
        primaryTargetId: targetUnit?.id ? String(targetUnit.id) : null,
        participants,
        initiativeEntries: rolledInitiative,
        turnOrder,
        surprisedUnitIds,
        worldRevision,
      });
      if (externalStartResult && typeof externalStartResult === 'object') {
        if (externalStartResult.encounterId) {
          encounterId = String(externalStartResult.encounterId);
        }
        if (Array.isArray(externalStartResult.turnOrder) && externalStartResult.turnOrder.length > 0) {
          turnOrder = externalStartResult.turnOrder.map((id) => String(id));
        }
      }
    }

    const turnSnapshot = this._turnCoordinator.beginEncounter({
      encounterId,
      turnOrder,
      round: 1,
      initialTurnIndex: 0,
    });
    this._activeEncounterId = turnSnapshot.encounterId;
    this._initializeRound1Budgets(participants);

    // =========================================================================
    // STEP 6: Opening Action Attachment, Settlement & Budget Deduction
    // =========================================================================
    stepsCompleted.push(ENCOUNTER_OPENING_STEPS_7[5]);
    const initiatorId = String(actor.id || 'initiator');
    const firstTurnActorId = turnSnapshot.activeCombatantId;
    const initiatorWonFirstTurn = firstTurnActorId === initiatorId;

    const targetStillValid = !targetUnit || classifyCombatantVitalState(targetUnit) !== 'dead';
    let openingResolution = null;
    let budgetDeduction = null;
    let requiresPlayerRedecision = false;

    if (!targetStillValid) {
      requiresPlayerRedecision = true;
    } else {
      const execFn = openingActionExecutor || this._openingActionExecutor;
      if (typeof execFn === 'function') {
        openingResolution = execFn({
          encounterId: this._activeEncounterId,
          turnId: turnSnapshot.turnId,
          actor,
          target: targetUnit,
          targetPoint: resolvedPoint,
          actionDef,
          distanceM: distInfo.distanceM,
          inLongRangeDisadvantage,
          surprisedUnitIds,
          initiatorWonFirstTurn,
        });
      } else {
        const targetSurprised = Boolean(
          targetUnit?.id && surprisedUnitIds.includes(String(targetUnit.id))
        );
        openingResolution = Object.freeze({
          executed: true,
          hit: true,
          hasStealthAdvantage: Boolean(surpriseReport.stealthAttempted && targetSurprised),
          inLongRangeDisadvantage,
          actionId: actionDef.id,
          damageDice: actionDef.damageDice || null,
          damageType: actionDef.damageType || null,
        });
      }

      budgetDeduction = this._deductOpeningActionBudget(actor, actionDef);
      if (initiatorWonFirstTurn) {
        this._turnCoordinator.recordTurnActivity();
      }
    }

    const settlementTiming = requiresPlayerRedecision
      ? 'DEFERRED_TARGET_INVALID_REDECIDE'
      : initiatorWonFirstTurn
        ? 'IMMEDIATE_ON_FIRST_TURN'
        : 'PRELUDE_STRIKE_ROUND1_BUDGET_CONSUMED';

    const openingActionEnvelope = Object.freeze({
      declarationId,
      encounterId: this._activeEncounterId,
      actorId: initiatorId,
      actionId: actionDef.id,
      actionName: resolveActionDisplayName(actionDef, this._resolveTerm),
      actionCost: actionDef.cost,
      targetId: targetUnit?.id ? String(targetUnit.id) : null,
      targetPoint: resolvedPoint ? Object.freeze({ ...resolvedPoint }) : null,
      distanceM: distInfo.distanceM,
      maxRangeM,
      inLongRangeDisadvantage,
      initiatorWonFirstTurn,
      settlementTiming,
      requiresPlayerRedecision,
      budgetDeduction,
      resolution: openingResolution,
    });

    // =========================================================================
    // STEP 7: Structured CombatEvent[] & Localized Audit Log Output
    // =========================================================================
    stepsCompleted.push(ENCOUNTER_OPENING_STEPS_7[6]);
    const activeTurnId =
      turnSnapshot.turnId || formatCanonicalTurnId(this._activeEncounterId, 1, 1, initiatorId);
    const events = [];
    let seq = 0;

    const declaredEvent = Object.freeze({
      eventId: this._nextEventId(this._activeEncounterId),
      encounterId: this._activeEncounterId,
      turnId: activeTurnId,
      sequence: (seq += 1),
      type: COMBAT_EVENT_TYPES.ACTION_DECLARED,
      sourceId: initiatorId,
      targetId: targetUnit?.id ? String(targetUnit.id) : undefined,
      actionId: actionDef.id,
      result: Object.freeze({
        declarationId,
        actionId: actionDef.id,
        actionCategory: actionDef.category,
        spellSchool: actionDef.school,
        damageType: actionDef.damageType,
        distanceM: distInfo.distanceM,
        settlementTiming,
        surprisedUnitIds,
      }),
      presentation: Object.freeze({
        origin: distInfo.attackerPos,
        targetPoint: distInfo.targetPos,
        inSafeViewportZone: true,
      }),
    });
    events.push(declaredEvent);

    for (let i = 0; i < surprisedUnitIds.length; i += 1) {
      const sId = surprisedUnitIds[i];
      events.push(
        Object.freeze({
          eventId: this._nextEventId(this._activeEncounterId),
          encounterId: this._activeEncounterId,
          turnId: activeTurnId,
          sequence: (seq += 1),
          type: COMBAT_EVENT_TYPES.CONDITION_APPLIED,
          sourceId: initiatorId,
          targetId: sId,
          actionId: actionDef.id,
          result: Object.freeze({
            conditionId: 'surprised',
            durationRounds: 1,
            stealthTotal: surpriseReport.stealthTotal,
          }),
          presentation: Object.freeze({
            inSafeViewportZone: true,
          }),
        })
      );
    }

    if (openingResolution && openingResolution.executed !== false && !requiresPlayerRedecision) {
      if (typeof openingResolution.totalDamage === 'number' && openingResolution.totalDamage > 0) {
        events.push(
          Object.freeze({
            eventId: this._nextEventId(this._activeEncounterId),
            encounterId: this._activeEncounterId,
            turnId: activeTurnId,
            sequence: (seq += 1),
            type: COMBAT_EVENT_TYPES.DAMAGE_APPLIED,
            sourceId: initiatorId,
            targetId: targetUnit?.id ? String(targetUnit.id) : undefined,
            actionId: actionDef.id,
            result: Object.freeze({
              actionId: actionDef.id,
              totalDamage: openingResolution.totalDamage,
              damageType: openingResolution.damageType || actionDef.damageType || 'physical',
              critical: Boolean(openingResolution.critical),
            }),
            presentation: Object.freeze({
              origin: distInfo.attackerPos,
              targetPoint: distInfo.targetPos,
              inSafeViewportZone: true,
            }),
          })
        );
      }
    }

    const presentationPlans = [];
    if (this._presentationDirector && typeof this._presentationDirector.planEvent === 'function') {
      this._presentationDirector.resetEncounter?.(this._activeEncounterId);
      for (let i = 0; i < events.length; i += 1) {
        presentationPlans.push(this._presentationDirector.planEvent(events[i]));
      }
    }

    const actorName = resolveUnitDisplayName(actor, this._resolveTerm);
    const targetName = targetUnit
      ? resolveUnitDisplayName(targetUnit, this._resolveTerm)
      : this._translate('combat.opening.groundPoint', null, '目标区域');
    const actionLabel = resolveActionDisplayName(actionDef, this._resolveTerm);
    const initiativeTerm = sanitizeDisplayCopy(
      this._resolveTerm('initiative', { fallback: '先攻' })
    );

    const auditSummary = sanitizeDisplayCopy(
      surprisedUnitIds.length > 0
        ? this._translate(
            'combat.opening.ambushStarted',
            {
              actor: actorName,
              action: actionLabel,
              target: targetName,
              surprisedCount: surprisedUnitIds.length,
              initiativeTerm,
            },
            `${actorName} 以 ${actionLabel} 突袭 ${targetName}，${surprisedUnitIds.length} 名敌方陷入受惊，已投掷${initiativeTerm}进入战斗。`
          )
        : this._translate(
            'combat.opening.started',
            {
              actor: actorName,
              action: actionLabel,
              target: targetName,
              initiativeTerm,
            },
            `${actorName} 对 ${targetName} 宣告 ${actionLabel}，已投掷${initiativeTerm}进入战斗。`
          )
    );

    const auditRecord = Object.freeze({
      declarationId,
      encounterId: this._activeEncounterId,
      initiatorId,
      actionId: actionDef.id,
      actionLabel,
      targetId: targetUnit?.id ? String(targetUnit.id) : null,
      distanceM: distInfo.distanceM,
      maxRangeM,
      surprisedUnitIds,
      turnOrder: turnSnapshot.turnOrder,
      activeCombatantId: turnSnapshot.activeCombatantId,
      settlementTiming,
      summary: auditSummary,
    });
    this._auditLog.push(auditRecord);

    return Object.freeze({
      ok: true,
      declarationId,
      status: ENCOUNTER_DECLARATION_STATUSES.ENCOUNTER_STARTED,
      enterCombat: true,
      reasonCode: ENCOUNTER_REASON_CODES.OK,
      encounterId: this._activeEncounterId,
      turnId: activeTurnId,
      round: 1,
      participants: Object.freeze([...participants]),
      initiativeEntries: Object.freeze(rolledInitiative.map((e) => Object.freeze({ ...e }))),
      turnOrder: turnSnapshot.turnOrder,
      activeCombatantId: turnSnapshot.activeCombatantId,
      surpriseReport,
      surprisedUnitIds,
      openingActionEnvelope,
      initiatorRound1Budget: this.getActorTurnActionBudget(initiatorId, 1),
      events: Object.freeze(events),
      presentationPlans: Object.freeze(presentationPlans),
      auditRecord,
      externalStartResult,
      message: auditSummary,
      pipelineTrace: Object.freeze(stepsCompleted),
    });
  }
}

export function createEncounterCoordinator(options = {}) {
  return new EncounterCoordinator(options);
}

export default EncounterCoordinator;
