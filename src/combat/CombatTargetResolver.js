/**
 * @file src/combat/CombatTargetResolver.js
 * Authoritative viewport click & hover target resolver for all normalized combat actions
 * and spells (V20 Wave 6 W6-B2 / P0-2).
 *
 * Architectural guarantees:
 * 1. Consumes exclusively `CombatActionDefinition` from `CombatActionRegistry` (zero
 *    runtime skill-name guessing or ad-hoc `healFormula` / `def.id === 'haste'` checks).
 * 2. Ground & Surface actions (`act_jump`, `misty_step`, surface spells, ground AoEs):
 *    validates range, elevation step (`maxVerticalStepM`), standability, LOS, and
 *    remaining movement budget (`movementCostM`), returning a structured landing/aim
 *    point without ever falsely asking for a hostile target.
 * 3. Single-target Ally actions (`healing_word`, `cure_wounds`, `haste`, `sanctuary`,
 *    `revivify`, etc.): clicking empty ground STRICTLY returns
 *    `{ ok: false, valid: false, keepAiming: true, reasonCode: 'TARGET_ALLY_REQUIRED' }`
 *    with localized prompt "请选择一名队友" — NEVER silently self-casting on the actor
 *    and NEVER reporting "需指定一名敌对目标".
 * 4. Area shapes (`circle`, `cone`, `line`): deterministically enumerates
 *    `affectedTargetIds` and `friendlyFireIds` across 3D battlefield positions.
 * 5. Strict hygiene: zero Unicode Emoji, zero spaced middle-dots, localized via `t()`.
 */

import { defaultCombatActionRegistry } from './CombatActionRegistry.js';
import { t as defaultTranslate } from '../i18n/index.js';

export const TARGET_RESOLUTION_CODES = Object.freeze({
  OK: 'OK',
  UNKNOWN_ACTION: 'UNKNOWN_ACTION',
  ACTOR_MISSING: 'ACTOR_MISSING',
  ACTOR_INCAPACITATED: 'ACTOR_INCAPACITATED',
  TARGET_ALLY_REQUIRED: 'TARGET_ALLY_REQUIRED',
  TARGET_ENEMY_REQUIRED: 'TARGET_ENEMY_REQUIRED',
  TARGET_CREATURE_REQUIRED: 'TARGET_CREATURE_REQUIRED',
  TARGET_OBJECT_REQUIRED: 'TARGET_OBJECT_REQUIRED',
  TARGET_GROUND_REQUIRED: 'TARGET_GROUND_REQUIRED',
  TARGET_SELF_NOT_ALLOWED: 'TARGET_SELF_NOT_ALLOWED',
  TARGET_DOWNED_NOT_ALLOWED: 'TARGET_DOWNED_NOT_ALLOWED',
  TARGET_DEAD: 'TARGET_DEAD',
  TARGET_OUT_OF_RANGE: 'TARGET_OUT_OF_RANGE',
  NO_LINE_OF_SIGHT: 'NO_LINE_OF_SIGHT',
  INSUFFICIENT_MOVEMENT: 'INSUFFICIENT_MOVEMENT',
  ELEVATION_EXCEEDED: 'ELEVATION_EXCEEDED',
  UNSTANDABLE_TERRAIN: 'UNSTANDABLE_TERRAIN',
  DESTINATION_OCCUPIED: 'DESTINATION_OCCUPIED',
});

const INTERACTIVE_OBJECT_KINDS = new Set([
  'object',
  'hazard_barrel',
  'dungeon_mech',
  'destructible_object',
  'interactable_prop',
  'cracked_wall',
  'brazier',
  'lever',
  'chest',
  'door',
]);

function extractPoint3D(source) {
  if (!source || typeof source !== 'object') return null;
  if (typeof source.x === 'number' && typeof source.z === 'number') {
    return {
      x: Number(source.x) || 0,
      y: Number.isFinite(Number(source.y)) ? Number(source.y) : 0,
      z: Number(source.z) || 0,
    };
  }
  if (source.position && typeof source.position.x === 'number') {
    return {
      x: Number(source.position.x) || 0,
      y: Number.isFinite(Number(source.position.y)) ? Number(source.position.y) : 0,
      z: Number(source.position.z) || 0,
    };
  }
  if (source.mesh?.position && typeof source.mesh.position.x === 'number') {
    return {
      x: Number(source.mesh.position.x) || 0,
      y: Number.isFinite(Number(source.mesh.position.y)) ? Number(source.mesh.position.y) : 0,
      z: Number(source.mesh.position.z) || 0,
    };
  }
  return null;
}

function resolveFootprintRadius(entityOrUnit, fallback = 0.45) {
  if (!entityOrUnit || typeof entityOrUnit !== 'object') return fallback;
  const raw =
    entityOrUnit.capsuleRadius ??
    entityOrUnit.footprintRadius ??
    entityOrUnit.radius ??
    entityOrUnit.unit?.capsuleRadius ??
    entityOrUnit.unit?.footprintRadius;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

function normalizeFactionGroup(unit) {
  if (!unit || typeof unit !== 'object') return 'neutral';
  if (unit.isHostile === true) return 'enemy';
  if (unit.isPlayer === true || unit.isParty === true || unit.isAlly === true) return 'party';
  const f = String(unit.faction ?? unit.team ?? unit.side ?? '').trim().toLowerCase();
  if (f === 'party' || f === 'player' || f === 'ally' || f === 'allies' || f === 'friendly') {
    return 'party';
  }
  if (f === 'enemy' || f === 'enemies' || f === 'hostile' || f === 'monster' || f === 'boss') {
    return 'enemy';
  }
  return f || 'neutral';
}

export function areCombatantsAllied(actor, candidate) {
  if (!actor || !candidate) return false;
  if (actor === candidate) return true;
  if (actor.id && candidate.id && String(actor.id) === String(candidate.id)) return true;
  const fa = normalizeFactionGroup(actor);
  const fb = normalizeFactionGroup(candidate);
  if (fa === 'neutral' || fb === 'neutral') return false;
  return fa === fb;
}

export function areCombatantsHostile(actor, candidate) {
  if (!actor || !candidate) return false;
  if (actor === candidate) return false;
  if (actor.id && candidate.id && String(actor.id) === String(candidate.id)) return false;
  const fa = normalizeFactionGroup(actor);
  const fb = normalizeFactionGroup(candidate);
  if (fa === 'party' && fb === 'enemy') return true;
  if (fa === 'enemy' && fb === 'party') return true;
  if (fa !== 'neutral' && fb !== 'neutral' && fa !== fb) return true;
  return Boolean(candidate.isHostile && fa === 'party');
}

export function classifyCombatantVitalState(unit) {
  if (!unit || typeof unit !== 'object') return 'unknown';
  if (
    unit.isDead === true ||
    unit.dead === true ||
    String(unit.deathState || '').toLowerCase() === 'dead' ||
    String(unit.status || '').toLowerCase() === 'dead'
  ) {
    return 'dead';
  }
  const hp = Number.isFinite(Number(unit.hp)) ? Number(unit.hp) : 1;
  if (
    hp <= 0 ||
    unit.isDowned === true ||
    unit.downed === true ||
    unit.isDying === true ||
    unit.unconscious === true ||
    String(unit.deathState || '').toLowerCase() === 'downed' ||
    String(unit.deathState || '').toLowerCase() === 'dying'
  ) {
    return 'downed';
  }
  return 'alive';
}

function unpackHitEntity(hitEntity) {
  if (!hitEntity || typeof hitEntity !== 'object') {
    return { unit: null, objectEntity: null, entityPos: null };
  }

  const kind = String(hitEntity.kind || hitEntity.entityType || '').trim().toLowerCase();
  const isInteractiveObject =
    hitEntity.isObject === true ||
    hitEntity.isInteractableObject === true ||
    INTERACTIVE_OBJECT_KINDS.has(kind);

  if (isInteractiveObject && !hitEntity.unit) {
    return {
      unit: null,
      objectEntity: hitEntity,
      entityPos: extractPoint3D(hitEntity),
    };
  }

  if (hitEntity.unit && typeof hitEntity.unit === 'object') {
    return {
      unit: hitEntity.unit,
      objectEntity: isInteractiveObject ? hitEntity : null,
      entityPos: extractPoint3D(hitEntity.unit) || extractPoint3D(hitEntity),
    };
  }

  const looksLikeCombatant =
    typeof hitEntity.hp === 'number' ||
    typeof hitEntity.faction === 'string' ||
    typeof hitEntity.team === 'string' ||
    hitEntity.isCombatant === true ||
    kind === 'party' ||
    kind === 'enemy' ||
    kind === 'ally' ||
    kind === 'npc';

  if (looksLikeCombatant) {
    return {
      unit: hitEntity,
      objectEntity: null,
      entityPos: extractPoint3D(hitEntity),
    };
  }

  return {
    unit: null,
    objectEntity: hitEntity,
    entityPos: extractPoint3D(hitEntity),
  };
}

function computeDistanceXZ(a, b) {
  return Math.hypot((b.x || 0) - (a.x || 0), (b.z || 0) - (a.z || 0));
}

function computeDistance3D(a, b) {
  return Math.hypot(
    (b.x || 0) - (a.x || 0),
    (b.y || 0) - (a.y || 0),
    (b.z || 0) - (a.z || 0)
  );
}

function evaluateTerrainStandability(point, terrainSampler) {
  if (!terrainSampler) {
    return { standable: true, sampledPoint: point };
  }
  if (typeof terrainSampler === 'function') {
    const res = terrainSampler(point.x, point.z, point.y);
    if (typeof res === 'boolean') {
      return { standable: res, sampledPoint: point };
    }
    if (typeof res === 'number' && Number.isFinite(res)) {
      return { standable: true, sampledPoint: { x: point.x, y: res, z: point.z } };
    }
    if (res && typeof res === 'object') {
      const y = Number.isFinite(Number(res.height ?? res.groundY ?? res.y))
        ? Number(res.height ?? res.groundY ?? res.y)
        : point.y;
      const walkable =
        res.walkable !== false && res.standable !== false && res.blocked !== true;
      return {
        standable: walkable,
        sampledPoint: { x: point.x, y, z: point.z },
      };
    }
  }
  if (typeof terrainSampler === 'object') {
    let y = point.y;
    if (typeof terrainSampler.sampleGroundHeight === 'function') {
      const sy = Number(terrainSampler.sampleGroundHeight(point.x, point.z));
      if (Number.isFinite(sy)) y = sy;
    } else if (typeof terrainSampler.getGroundHeight === 'function') {
      const sy = Number(terrainSampler.getGroundHeight(point.x, point.z));
      if (Number.isFinite(sy)) y = sy;
    } else if (typeof terrainSampler.sampleHeight === 'function') {
      const sy = Number(terrainSampler.sampleHeight(point.x, point.z));
      if (Number.isFinite(sy)) y = sy;
    }
    let walkable = true;
    if (typeof terrainSampler.isStandable === 'function') {
      walkable = Boolean(terrainSampler.isStandable(point.x, y, point.z));
    } else if (typeof terrainSampler.isWalkable === 'function') {
      walkable = Boolean(terrainSampler.isWalkable(point.x, point.z, y));
    }
    return {
      standable: walkable,
      sampledPoint: { x: point.x, y, z: point.z },
    };
  }
  return { standable: true, sampledPoint: point };
}

function checkLineOfSight(fromPoint, toPoint, losChecker, context = {}) {
  if (!losChecker) return true;
  const eyeFrom = { x: fromPoint.x, y: (fromPoint.y || 0) + 1.35, z: fromPoint.z };
  const eyeTo = { x: toPoint.x, y: (toPoint.y || 0) + 1.15, z: toPoint.z };

  if (typeof losChecker === 'function') {
    return Boolean(losChecker(fromPoint, toPoint, context));
  }
  if (typeof losChecker === 'object') {
    if (typeof losChecker.hasLineOfSight === 'function') {
      return Boolean(losChecker.hasLineOfSight(eyeFrom, eyeTo, context));
    }
    if (typeof losChecker.checkLOS === 'function') {
      return Boolean(losChecker.checkLOS(fromPoint, toPoint, context));
    }
  }
  return true;
}

function isActionHarmfulOrOffensive(actionDef) {
  if (!actionDef) return false;
  if (actionDef.targeting?.kind === 'enemy') return true;
  if (actionDef.damageDice) return true;
  if (actionDef.saveAbility && actionDef.targeting?.kind !== 'ally') return true;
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
  return false;
}

/**
 * Deterministically enumerates combatants inside a `circle`, `cone`, or `line` AoE.
 */
export function enumerateAreaAffectedCombatants({
  actionDef,
  originPoint,
  aimPoint,
  actor,
  combatants = [],
  losChecker = null,
}) {
  const t = actionDef?.targeting;
  if (!t || t.shape === 'single' || !Array.isArray(combatants) || combatants.length === 0) {
    return Object.freeze({
      affectedUnits: Object.freeze([]),
      affectedTargetIds: Object.freeze([]),
      hostileTargetIds: Object.freeze([]),
      allyTargetIds: Object.freeze([]),
      friendlyFireIds: Object.freeze([]),
    });
  }

  const shape = t.shape;
  const origin = originPoint || extractPoint3D(actor) || { x: 0, y: 0, z: 0 };
  const aim = aimPoint || origin;
  const harmful = isActionHarmfulOrOffensive(actionDef);
  const allyOnlyFilter = t.kind === 'ally' && !harmful;

  let dirX = aim.x - origin.x;
  let dirZ = aim.z - origin.z;
  const dirLen = Math.hypot(dirX, dirZ);
  if (dirLen > 1e-5) {
    dirX /= dirLen;
    dirZ /= dirLen;
  } else {
    const yaw = Number(actor?.yaw ?? actor?.rotationY ?? actor?.rotation?.y ?? 0) || 0;
    dirX = Math.sin(yaw);
    dirZ = Math.cos(yaw);
  }

  const radiusM = Number(t.radiusM) || 3.0;
  const coneCosHalf = Math.cos((((Number(t.coneAngleDeg) || 60) * 0.5) * Math.PI) / 180);
  const lineLengthM = Number(t.lineLengthM) || Number(t.rangeM) || 9.0;
  const lineHalfWidthM = (Number(t.lineWidthM) || 1.5) * 0.5;

  const affectedUnits = [];
  const affectedTargetIds = [];
  const hostileTargetIds = [];
  const allyTargetIds = [];
  const friendlyFireIds = [];

  for (let i = 0; i < combatants.length; i += 1) {
    const rawEntry = combatants[i];
    const unit = rawEntry?.unit && typeof rawEntry.unit === 'object' ? rawEntry.unit : rawEntry;
    if (!unit || typeof unit !== 'object') continue;

    const unitId = String(unit.id || rawEntry?.id || '');
    const vital = classifyCombatantVitalState(unit);
    if (vital === 'dead' && !actionDef.allowDead) continue;
    if (vital === 'downed' && !t.allowDowned) continue;

    const isSelf = Boolean(actor && unitId && String(actor.id) === unitId);
    if (isSelf && (shape === 'cone' || shape === 'line')) {
      // Directional cones and lines originate from the caster's hands and do not hit the caster
      continue;
    }
    if (isSelf && t.kind === 'self' && harmful && actionDef.allyImmune) {
      continue;
    }

    const uPos = extractPoint3D(unit) || extractPoint3D(rawEntry);
    if (!uPos) continue;
    const footR = resolveFootprintRadius(unit, 0.35);

    let inside = false;
    if (shape === 'circle') {
      const center = t.kind === 'self' && t.rangeM === 0 ? origin : aim;
      const dXZ = computeDistanceXZ(center, uPos);
      const dY = Math.abs((uPos.y || 0) - (center.y || 0));
      inside = dXZ <= radiusM + footR + 1e-4 && dY <= Math.max(3.2, radiusM + 0.5);
    } else if (shape === 'cone') {
      const relX = uPos.x - origin.x;
      const relZ = uPos.z - origin.z;
      const dist = Math.hypot(relX, relZ);
      const dY = Math.abs((uPos.y || 0) - (origin.y || 0));
      if (dist <= radiusM + footR + 1e-4 && dY <= Math.max(3.2, radiusM)) {
        if (dist <= footR + 0.25) {
          inside = true;
        } else {
          const cosAng = (relX * dirX + relZ * dirZ) / dist;
          inside = cosAng >= coneCosHalf - 1e-4;
        }
      }
    } else if (shape === 'line') {
      const relX = uPos.x - origin.x;
      const relZ = uPos.z - origin.z;
      const proj = relX * dirX + relZ * dirZ;
      const perp = Math.abs(relX * dirZ - relZ * dirX);
      const dY = Math.abs((uPos.y || 0) - (origin.y || 0));
      inside =
        proj >= -footR &&
        proj <= lineLengthM + footR + 1e-4 &&
        perp <= lineHalfWidthM + footR + 1e-4 &&
        dY <= 3.2;
    }

    if (!inside) continue;

    if (losChecker && t.requiresLOS) {
      const losOrigin = shape === 'circle' && !(t.kind === 'self' && t.rangeM === 0) ? aim : origin;
      if (!checkLineOfSight(losOrigin, uPos, losChecker, { actor, targetUnit: unit, actionDef })) {
        continue;
      }
    }

    const isAlly = areCombatantsAllied(actor, unit);
    if (allyOnlyFilter && !isAlly) {
      continue;
    }
    if (isAlly && harmful && actionDef.allyImmune) {
      continue;
    }

    affectedUnits.push(unit);
    if (unitId) {
      affectedTargetIds.push(unitId);
      if (isAlly) {
        allyTargetIds.push(unitId);
        if (harmful && !actionDef.allyImmune) {
          friendlyFireIds.push(unitId);
        }
      } else if (areCombatantsHostile(actor, unit)) {
        hostileTargetIds.push(unitId);
      }
    }
  }

  return Object.freeze({
    affectedUnits: Object.freeze(affectedUnits),
    affectedTargetIds: Object.freeze(affectedTargetIds),
    hostileTargetIds: Object.freeze(hostileTargetIds),
    allyTargetIds: Object.freeze(allyTargetIds),
    friendlyFireIds: Object.freeze(friendlyFireIds),
  });
}

function makeFailureResult({
  code,
  keepAiming,
  promptZh,
  action = null,
  targetPoint = null,
  details = null,
}) {
  return Object.freeze({
    ok: false,
    valid: false,
    keepAiming: Boolean(keepAiming),
    reasonCode: code,
    promptZh,
    action,
    targetKind: action?.targeting?.kind || null,
    targetShape: action?.targeting?.shape || null,
    primaryTarget: null,
    primaryTargetId: null,
    targetObject: null,
    targetPoint,
    affectedTargetIds: Object.freeze([]),
    friendlyFireIds: Object.freeze([]),
    hasFriendlyFireWarning: false,
    movementCostM: action?.movementCostM ?? 0,
    ...(details || null),
  });
}

function makeSuccessResult({
  action,
  primaryTarget = null,
  targetObject = null,
  targetPoint = null,
  distanceM = 0,
  affectedTargetIds = [],
  friendlyFireIds = [],
  promptZh = '',
  extra = null,
}) {
  const frozenAffected = Object.freeze([...affectedTargetIds]);
  const frozenFriendlyFire = Object.freeze([...friendlyFireIds]);
  return Object.freeze({
    ok: true,
    valid: true,
    keepAiming: false,
    reasonCode: TARGET_RESOLUTION_CODES.OK,
    promptZh,
    action,
    targetKind: action.targeting.kind,
    targetShape: action.targeting.shape,
    primaryTarget,
    primaryTargetId: primaryTarget?.id ? String(primaryTarget.id) : null,
    targetObject,
    targetPoint: targetPoint ? Object.freeze({ ...targetPoint }) : null,
    distanceM: Number(distanceM.toFixed(3)),
    affectedTargetIds: frozenAffected,
    friendlyFireIds: frozenFriendlyFire,
    hasFriendlyFireWarning: frozenFriendlyFire.length > 0,
    movementCostM: action.movementCostM,
    ...(extra || null),
  });
}

/**
 * Resolves a viewport pointer click or hover candidate against a normalized `CombatActionDefinition`.
 */
export function resolveTargetSelection({
  actionId,
  actionDef = null,
  registry = defaultCombatActionRegistry,
  actor,
  hitEntity = null,
  hitPoint = null,
  combatants = [],
  terrainSampler = null,
  losChecker = null,
  translate = defaultTranslate,
} = {}) {
  const tr = typeof translate === 'function' ? translate : defaultTranslate;
  const def =
    actionDef && actionDef.targeting
      ? actionDef
      : registry.getAction(actionId || actionDef?.id || '');

  if (!def) {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.UNKNOWN_ACTION,
      keepAiming: false,
      promptZh: tr('combat.target.unknownAction', null, '未知的动作或法术'),
    });
  }

  if (!actor || typeof actor !== 'object') {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.ACTOR_MISSING,
      keepAiming: false,
      action: def,
      promptZh: tr('combat.target.actorMissing', null, '当前没有选中的行动角色'),
    });
  }

  const actorVital = classifyCombatantVitalState(actor);
  if (actorVital !== 'alive') {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.ACTOR_INCAPACITATED,
      keepAiming: false,
      action: def,
      promptZh: tr('combat.target.actorIncapacitated', null, '当前角色已倒地，无法执行动作'),
    });
  }

  const actorPos = extractPoint3D(actor) || { x: 0, y: 0, z: 0 };
  const actorRadius = resolveFootprintRadius(actor, 0.35);
  const { unit: clickedUnit, objectEntity: clickedObject, entityPos } = unpackHitEntity(hitEntity);
  const rawPoint = extractPoint3D(hitPoint) || entityPos;
  const { kind, shape, rangeM, requiresLOS, allowDowned, allowSelf } = def.targeting;

  // Enforce actor remaining movement budget upfront if the action consumes movement (e.g. act_jump = 3m)
  if (def.movementCostM > 0) {
    const moveRemaining = Number(
      actor.moveRemainingMeters ?? actor.moveRemaining ?? actor.movementRemaining ?? Infinity
    );
    if (Number.isFinite(moveRemaining) && moveRemaining + 1e-4 < def.movementCostM) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.INSUFFICIENT_MOVEMENT,
        keepAiming: true,
        action: def,
        targetPoint: rawPoint,
        promptZh: tr(
          'combat.target.insufficientMovement',
          { cost: def.movementCostM },
          `剩余移动距离不足（需要 ${def.movementCostM} 米）`
        ),
        details: {
          requiredMovementM: def.movementCostM,
          moveRemainingM: moveRemaining,
        },
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Case 1: Self-targeted actions (`act_dash`, `act_disengage`, `act_hide`, self-auras)
  // ---------------------------------------------------------------------------
  if (kind === 'self') {
    const aoe =
      shape !== 'single'
        ? enumerateAreaAffectedCombatants({
            actionDef: def,
            originPoint: actorPos,
            aimPoint: rawPoint || actorPos,
            actor,
            combatants,
            losChecker,
          })
        : null;
    const affectedIds =
      aoe && aoe.affectedTargetIds.length > 0
        ? aoe.affectedTargetIds
        : actor.id
          ? [String(actor.id)]
          : [];
    return makeSuccessResult({
      action: def,
      primaryTarget: actor,
      targetPoint: actorPos,
      distanceM: 0,
      affectedTargetIds: affectedIds,
      friendlyFireIds: aoe ? aoe.friendlyFireIds : [],
      promptZh: tr('combat.target.selfReady', { action: def.nameZh }, `施展：${def.nameZh}`),
    });
  }

  // ---------------------------------------------------------------------------
  // Case 2: Ground & Surface actions (`act_jump`, `misty_step`, `fireball`, `web`, `act_dip`)
  // ---------------------------------------------------------------------------
  if (kind === 'ground' || kind === 'surface') {
    if (!rawPoint) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_GROUND_REQUIRED,
        keepAiming: true,
        action: def,
        promptZh: tr('combat.target.groundRequired', { action: def.nameZh }, '请选择一处地面位置'),
      });
    }

    const terrainCheck = evaluateTerrainStandability(rawPoint, terrainSampler);
    const resolvedPoint = terrainCheck.sampledPoint;
    const distXZ = computeDistanceXZ(actorPos, resolvedPoint);

    if (rangeM > 0 && distXZ > rangeM + 1e-4) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE,
        keepAiming: true,
        action: def,
        targetPoint: resolvedPoint,
        promptZh: tr(
          'combat.target.outOfRange',
          { maxRange: rangeM },
          `目标点超出距离上限（最远 ${rangeM} 米）`
        ),
        details: { distanceM: Number(distXZ.toFixed(3)), maxRangeM: rangeM },
      });
    }

    if (def.requiresStandableDestination) {
      if (!terrainCheck.standable) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.UNSTANDABLE_TERRAIN,
          keepAiming: true,
          action: def,
          targetPoint: resolvedPoint,
          promptZh: tr('combat.target.unstandableTerrain', null, '该位置无法立足'),
        });
      }

      if (def.maxVerticalStepM !== null && def.maxVerticalStepM > 0) {
        const verticalStep = (resolvedPoint.y || 0) - (actorPos.y || 0);
        if (verticalStep > def.maxVerticalStepM + 1e-4) {
          return makeFailureResult({
            code: TARGET_RESOLUTION_CODES.ELEVATION_EXCEEDED,
            keepAiming: true,
            action: def,
            targetPoint: resolvedPoint,
            promptZh: tr(
              'combat.target.elevationExceeded',
              { maxStep: def.maxVerticalStepM },
              `目标位置过高（最大可跃高度差 ${def.maxVerticalStepM} 米）`
            ),
            details: {
              verticalDeltaM: Number(verticalStep.toFixed(3)),
              maxVerticalStepM: def.maxVerticalStepM,
            },
          });
        }
      }

      // Prevent jumping or teleporting directly onto another living combatant's capsule
      const blockingUnit =
        clickedUnit && String(clickedUnit.id) !== String(actor.id)
          ? clickedUnit
          : combatants.find((entry) => {
              const u = entry?.unit || entry;
              if (!u || String(u.id) === String(actor.id)) return false;
              if (classifyCombatantVitalState(u) === 'dead') return false;
              const uPos = extractPoint3D(u);
              if (!uPos) return false;
              const minClear = actorRadius + resolveFootprintRadius(u, 0.35) * 0.85;
              return (
                computeDistanceXZ(resolvedPoint, uPos) < minClear &&
                Math.abs((resolvedPoint.y || 0) - (uPos.y || 0)) < 1.6
              );
            });
      if (blockingUnit) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.DESTINATION_OCCUPIED,
          keepAiming: true,
          action: def,
          targetPoint: resolvedPoint,
          promptZh: tr('combat.target.destinationOccupied', null, '落点已被其他单位占据'),
        });
      }
    }

    if (requiresLOS && !checkLineOfSight(actorPos, resolvedPoint, losChecker, { actor, actionDef: def })) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT,
        keepAiming: true,
        action: def,
        targetPoint: resolvedPoint,
        promptZh: tr('combat.target.noLineOfSight', null, '视线受阻，无法瞄准该位置'),
      });
    }

    const aoe =
      shape !== 'single'
        ? enumerateAreaAffectedCombatants({
            actionDef: def,
            originPoint: actorPos,
            aimPoint: resolvedPoint,
            actor,
            combatants,
            losChecker,
          })
        : null;

    const friendlyWarn =
      aoe && aoe.friendlyFireIds.length > 0
        ? tr(
            'combat.target.friendlyFireWarning',
            { count: aoe.friendlyFireIds.length },
            `注意：范围将波及 ${aoe.friendlyFireIds.length} 名友军`
          )
        : tr('combat.target.groundReady', { action: def.nameZh }, `选定落点：${def.nameZh}`);

    return makeSuccessResult({
      action: def,
      targetPoint: resolvedPoint,
      distanceM: distXZ,
      affectedTargetIds: aoe ? aoe.affectedTargetIds : [],
      friendlyFireIds: aoe ? aoe.friendlyFireIds : [],
      promptZh: friendlyWarn,
    });
  }

  // ---------------------------------------------------------------------------
  // Case 3: Ally actions (`healing_word`, `cure_wounds`, `haste`, `revivify`, `bless`)
  // ---------------------------------------------------------------------------
  if (kind === 'ally') {
    if (shape === 'single') {
      // STRICT P0-2 REDLINE: clicking empty ground or a non-ally MUST keep aiming and NEVER self-cast!
      if (!clickedUnit || !areCombatantsAllied(actor, clickedUnit)) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.TARGET_ALLY_REQUIRED,
          keepAiming: true,
          action: def,
          targetPoint: rawPoint,
          promptZh: tr('combat.target.allyRequired', { action: def.nameZh }, '请选择一名队友'),
        });
      }

      const isSelf = Boolean(actor.id && clickedUnit.id && String(actor.id) === String(clickedUnit.id)) || actor === clickedUnit;
      if (isSelf && !allowSelf) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.TARGET_SELF_NOT_ALLOWED,
          keepAiming: true,
          action: def,
          targetPoint: entityPos || actorPos,
          promptZh: tr(
            'combat.target.otherAllyRequired',
            { action: def.nameZh },
            '请选择除自己以外的一名队友'
          ),
        });
      }

      const vital = classifyCombatantVitalState(clickedUnit);
      if (vital === 'dead' && !def.allowDead) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.TARGET_DEAD,
          keepAiming: true,
          action: def,
          targetPoint: entityPos,
          promptZh: tr('combat.target.targetDead', null, '该队友已阵亡，需使用复生法术'),
        });
      }
      if (vital === 'downed' && !allowDowned) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.TARGET_DOWNED_NOT_ALLOWED,
          keepAiming: true,
          action: def,
          targetPoint: entityPos,
          promptZh: tr('combat.target.downedNotAllowed', null, '无法对倒地濒死队友施展该技能'),
        });
      }

      const targetPos = entityPos || extractPoint3D(clickedUnit) || actorPos;
      const edgeAllowance =
        rangeM <= 2.5 ? actorRadius + resolveFootprintRadius(clickedUnit, 0.35) * 0.5 : 0;
      const distM = isSelf ? 0 : computeDistance3D(actorPos, targetPos);

      if (!isSelf && rangeM > 0 && distM > rangeM + edgeAllowance + 1e-4) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE,
          keepAiming: true,
          action: def,
          targetPoint: targetPos,
          promptZh: tr(
            'combat.target.outOfRange',
            { maxRange: rangeM },
            `队友超出施法距离（最远 ${rangeM} 米）`
          ),
          details: { distanceM: Number(distM.toFixed(3)), maxRangeM: rangeM },
        });
      }

      if (
        !isSelf &&
        requiresLOS &&
        !checkLineOfSight(actorPos, targetPos, losChecker, {
          actor,
          targetUnit: clickedUnit,
          actionDef: def,
        })
      ) {
        return makeFailureResult({
          code: TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT,
          keepAiming: true,
          action: def,
          targetPoint: targetPos,
          promptZh: tr('combat.target.noLineOfSight', null, '视线被遮挡，无法对目标施展'),
        });
      }

      return makeSuccessResult({
        action: def,
        primaryTarget: clickedUnit,
        targetPoint: targetPos,
        distanceM: distM,
        affectedTargetIds: clickedUnit.id ? [String(clickedUnit.id)] : [],
        friendlyFireIds: [],
        promptZh: tr(
          'combat.target.allyLocked',
          { target: clickedUnit.name || clickedUnit.nameZh || '队友' },
          `目标队友：${clickedUnit.name || clickedUnit.nameZh || '队友'}`
        ),
      });
    }

    // AoE ally blessing/healing (`bless`, `mass_healing_word`, `aid`, `mass_heal`)
    if (clickedUnit && !areCombatantsAllied(actor, clickedUnit)) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_ALLY_REQUIRED,
        keepAiming: true,
        action: def,
        targetPoint: rawPoint,
        promptZh: tr('combat.target.allyRequired', { action: def.nameZh }, '请选择一名队友或友军所在区域'),
      });
    }
    const aimPt = entityPos || rawPoint;
    if (!aimPt) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_ALLY_REQUIRED,
        keepAiming: true,
        action: def,
        promptZh: tr('combat.target.allyRequired', { action: def.nameZh }, '请选择一名队友'),
      });
    }
    const distXZ = computeDistanceXZ(actorPos, aimPt);
    if (rangeM > 0 && distXZ > rangeM + 1e-4) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE,
        keepAiming: true,
        action: def,
        targetPoint: aimPt,
        promptZh: tr('combat.target.outOfRange', { maxRange: rangeM }, `超出施法距离（最远 ${rangeM} 米）`),
      });
    }
    if (requiresLOS && !checkLineOfSight(actorPos, aimPt, losChecker, { actor, actionDef: def })) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT,
        keepAiming: true,
        action: def,
        targetPoint: aimPt,
        promptZh: tr('combat.target.noLineOfSight', null, '视线被遮挡'),
      });
    }

    const pool =
      combatants.length > 0 ? combatants : clickedUnit ? [actor, clickedUnit] : [actor];
    const aoe = enumerateAreaAffectedCombatants({
      actionDef: def,
      originPoint: actorPos,
      aimPoint: aimPt,
      actor,
      combatants: pool,
      losChecker,
    });
    if (aoe.affectedTargetIds.length === 0) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_ALLY_REQUIRED,
        keepAiming: true,
        action: def,
        targetPoint: aimPt,
        promptZh: tr('combat.target.noAlliesInArea', null, '该范围内没有可受术的队友'),
      });
    }

    return makeSuccessResult({
      action: def,
      primaryTarget: clickedUnit || aoe.affectedUnits[0] || null,
      targetPoint: aimPt,
      distanceM: distXZ,
      affectedTargetIds: aoe.affectedTargetIds,
      friendlyFireIds: [],
      promptZh: tr(
        'combat.target.allyAreaLocked',
        { count: aoe.affectedTargetIds.length },
        `已覆盖 ${aoe.affectedTargetIds.length} 名友军`
      ),
    });
  }

  // ---------------------------------------------------------------------------
  // Case 4: Object actions (`act_interact_object`)
  // ---------------------------------------------------------------------------
  if (kind === 'object') {
    if (!clickedObject) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_OBJECT_REQUIRED,
        keepAiming: true,
        action: def,
        targetPoint: rawPoint,
        promptZh: tr('combat.target.objectRequired', null, '请选择一处可交互的战场物件'),
      });
    }
    const objPos = entityPos || rawPoint || actorPos;
    const distM = computeDistanceXZ(actorPos, objPos);
    const reachAllowance = actorRadius + resolveFootprintRadius(clickedObject, 0.45);
    if (rangeM > 0 && distM > rangeM + reachAllowance + 1e-4) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE,
        keepAiming: true,
        action: def,
        targetPoint: objPos,
        promptZh: tr('combat.target.outOfRange', { maxRange: rangeM }, '物件距离过远'),
      });
    }
    if (requiresLOS && !checkLineOfSight(actorPos, objPos, losChecker, { actor, actionDef: def })) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT,
        keepAiming: true,
        action: def,
        targetPoint: objPos,
        promptZh: tr('combat.target.noLineOfSight', null, '视线被遮挡'),
      });
    }
    return makeSuccessResult({
      action: def,
      targetObject: clickedObject,
      targetPoint: objPos,
      distanceM: distM,
      affectedTargetIds: clickedObject.id ? [String(clickedObject.id)] : [],
      promptZh: tr('combat.target.objectLocked', null, '已选定战场物件'),
    });
  }

  // ---------------------------------------------------------------------------
  // Case 5: Enemy & Creature actions (both single-target & cone / line / circle AoE)
  // ---------------------------------------------------------------------------
  if (shape !== 'single') {
    const aimPt = entityPos || rawPoint;
    if (!aimPt) {
      return makeFailureResult({
        code:
          kind === 'creature'
            ? TARGET_RESOLUTION_CODES.TARGET_CREATURE_REQUIRED
            : TARGET_RESOLUTION_CODES.TARGET_GROUND_REQUIRED,
        keepAiming: true,
        action: def,
        promptZh: tr('combat.target.aimDirectionRequired', null, '请选择施放方向或目标位置'),
      });
    }

    const distXZ = computeDistanceXZ(actorPos, aimPt);
    // Directional cones and lines originate from the caster; remote circle blasts must fall within rangeM
    if (shape === 'circle' && rangeM > 0 && distXZ > rangeM + 1e-4) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE,
        keepAiming: true,
        action: def,
        targetPoint: aimPt,
        promptZh: tr(
          'combat.target.outOfRange',
          { maxRange: rangeM },
          `目标超出射程（最远 ${rangeM} 米）`
        ),
      });
    }

    const losTarget =
      shape === 'cone' || shape === 'line'
        ? {
            x: actorPos.x + ((aimPt.x - actorPos.x) / Math.max(1e-4, distXZ || 1)) * Math.min(distXZ, rangeM || 4.5),
            y: aimPt.y,
            z: actorPos.z + ((aimPt.z - actorPos.z) / Math.max(1e-4, distXZ || 1)) * Math.min(distXZ, rangeM || 4.5),
          }
        : aimPt;

    if (requiresLOS && distXZ > 0.25 && !checkLineOfSight(actorPos, losTarget, losChecker, { actor, actionDef: def })) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT,
        keepAiming: true,
        action: def,
        targetPoint: aimPt,
        promptZh: tr('combat.target.noLineOfSight', null, '视线被遮挡，无法朝该位置施放'),
      });
    }

    const pool = combatants.length > 0 ? combatants : clickedUnit ? [clickedUnit] : [];
    const aoe = enumerateAreaAffectedCombatants({
      actionDef: def,
      originPoint: actorPos,
      aimPoint: aimPt,
      actor,
      combatants: pool,
      losChecker,
    });

    const promptZh =
      aoe.friendlyFireIds.length > 0
        ? tr(
            'combat.target.friendlyFireWarning',
            { count: aoe.friendlyFireIds.length },
            `注意：范围将波及 ${aoe.friendlyFireIds.length} 名友军`
          )
        : tr(
            'combat.target.aoeReady',
            { count: aoe.affectedTargetIds.length },
            `范围覆盖 ${aoe.affectedTargetIds.length} 个目标`
          );

    return makeSuccessResult({
      action: def,
      primaryTarget: clickedUnit || null,
      targetPoint: aimPt,
      distanceM: distXZ,
      affectedTargetIds: aoe.affectedTargetIds,
      friendlyFireIds: aoe.friendlyFireIds,
      promptZh,
    });
  }

  // Single-target enemy / creature: allow detonating tactical hazard barrels or cracked walls with offensive attacks
  if (clickedObject && isActionHarmfulOrOffensive(def)) {
    const objPos = entityPos || rawPoint || actorPos;
    const distM = computeDistance3D(actorPos, objPos);
    const reachAllowance = actorRadius + resolveFootprintRadius(clickedObject, 0.55);
    if (rangeM > 0 && distM > rangeM + reachAllowance + 1e-4) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE,
        keepAiming: true,
        action: def,
        targetPoint: objPos,
        promptZh: tr('combat.target.outOfRange', { maxRange: rangeM }, '目标超出攻击距离'),
      });
    }
    if (requiresLOS && !checkLineOfSight(actorPos, objPos, losChecker, { actor, actionDef: def })) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT,
        keepAiming: true,
        action: def,
        targetPoint: objPos,
        promptZh: tr('combat.target.noLineOfSight', null, '视线被遮挡'),
      });
    }
    return makeSuccessResult({
      action: def,
      targetObject: clickedObject,
      targetPoint: objPos,
      distanceM: distM,
      affectedTargetIds: clickedObject.id ? [String(clickedObject.id)] : [],
      promptZh: tr('combat.target.hazardTargeted', null, '击发战场机关物件'),
      extra: { resolvedAsInteractiveObject: true },
    });
  }

  if (!clickedUnit) {
    return makeFailureResult({
      code:
        kind === 'creature'
          ? TARGET_RESOLUTION_CODES.TARGET_CREATURE_REQUIRED
          : TARGET_RESOLUTION_CODES.TARGET_ENEMY_REQUIRED,
      keepAiming: true,
      action: def,
      targetPoint: rawPoint,
      promptZh:
        kind === 'creature'
          ? tr('combat.target.creatureRequired', null, '请选择一个生物目标')
          : tr('combat.target.enemyRequired', null, '请选择一名敌对目标'),
    });
  }

  const isSelf =
    actor === clickedUnit ||
    Boolean(actor.id && clickedUnit.id && String(actor.id) === String(clickedUnit.id));

  if (kind === 'enemy') {
    if (isSelf || areCombatantsAllied(actor, clickedUnit)) {
      return makeFailureResult({
        code: TARGET_RESOLUTION_CODES.TARGET_ENEMY_REQUIRED,
        keepAiming: true,
        action: def,
        targetPoint: entityPos || rawPoint,
        promptZh: tr('combat.target.enemyRequired', null, '请选择一名敌对目标'),
      });
    }
  } else if (kind === 'creature' && isSelf && !allowSelf) {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.TARGET_SELF_NOT_ALLOWED,
      keepAiming: true,
      action: def,
      targetPoint: entityPos || actorPos,
      promptZh: tr('combat.target.selfNotAllowed', null, '该技能不能以自身为目标'),
    });
  }

  const vital = classifyCombatantVitalState(clickedUnit);
  if (vital === 'dead') {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.TARGET_DEAD,
      keepAiming: true,
      action: def,
      targetPoint: entityPos,
      promptZh: tr('combat.target.enemyAlreadyDead', null, '目标已倒毙'),
    });
  }
  if (vital === 'downed' && !allowDowned) {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.TARGET_DOWNED_NOT_ALLOWED,
      keepAiming: true,
      action: def,
      targetPoint: entityPos,
      promptZh: tr('combat.target.targetAlreadyDown', null, '目标已倒地失去战力'),
    });
  }

  const targetPos = entityPos || extractPoint3D(clickedUnit) || actorPos;
  const meleeAllowance =
    rangeM <= 2.5 ? actorRadius + resolveFootprintRadius(clickedUnit, 0.45) * 0.6 : 0;
  const distM = computeDistance3D(actorPos, targetPos);

  if (rangeM > 0 && distM > rangeM + meleeAllowance + 1e-4) {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE,
      keepAiming: true,
      action: def,
      targetPoint: targetPos,
      promptZh: tr(
        'combat.target.outOfRange',
        { maxRange: rangeM },
        `目标超出射程（最远 ${rangeM} 米）`
      ),
      details: { distanceM: Number(distM.toFixed(3)), maxRangeM: rangeM },
    });
  }

  if (
    requiresLOS &&
    !checkLineOfSight(actorPos, targetPos, losChecker, {
      actor,
      targetUnit: clickedUnit,
      actionDef: def,
    })
  ) {
    return makeFailureResult({
      code: TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT,
      keepAiming: true,
      action: def,
      targetPoint: targetPos,
      promptZh: tr('combat.target.noLineOfSight', null, '视线被遮挡，无法命中目标'),
    });
  }

  return makeSuccessResult({
    action: def,
    primaryTarget: clickedUnit,
    targetPoint: targetPos,
    distanceM: distM,
    affectedTargetIds: clickedUnit.id ? [String(clickedUnit.id)] : [],
    friendlyFireIds: [],
    promptZh: tr(
      'combat.target.enemyLocked',
      { target: clickedUnit.name || clickedUnit.nameZh || '目标' },
      `锁定目标：${clickedUnit.name || clickedUnit.nameZh || '目标'}`
    ),
  });
}

/**
 * Direct target validator accepting either `{ hitEntity, hitPoint }` or `{ targetUnit, targetPoint, hitObject }`.
 */
export function validateTarget(params = {}) {
  const hitEntity =
    params.hitEntity !== undefined
      ? params.hitEntity
      : params.targetUnit || params.hitObject || null;
  const hitPoint =
    params.hitPoint !== undefined ? params.hitPoint : params.targetPoint || null;

  return resolveTargetSelection({
    ...params,
    hitEntity,
    hitPoint,
  });
}

export class CombatTargetResolver {
  constructor(options = {}) {
    this.registry = options.registry || defaultCombatActionRegistry;
    this.terrainSampler = options.terrainSampler || null;
    this.losChecker = options.losChecker || null;
    this.translate = typeof options.translate === 'function' ? options.translate : defaultTranslate;
  }

  resolveTargetSelection(params = {}) {
    return resolveTargetSelection({
      registry: this.registry,
      terrainSampler: this.terrainSampler,
      losChecker: this.losChecker,
      translate: this.translate,
      ...params,
    });
  }

  validateTarget(params = {}) {
    return validateTarget({
      registry: this.registry,
      terrainSampler: this.terrainSampler,
      losChecker: this.losChecker,
      translate: this.translate,
      ...params,
    });
  }
}

export function createCombatTargetResolver(options = {}) {
  return new CombatTargetResolver(options);
}

export default CombatTargetResolver;
