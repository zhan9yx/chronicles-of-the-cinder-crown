/**
 * @file src/combat/TacticalPathPreview.js
 * V20 Wave 6 (W6-B5) Unified Tactical Path Preview, Rule-Adjudicated Trajectory Commit,
 * and Spatial Elevation / Cover / Hit-Chance Preview Calculator.
 *
 * Remediates Audit P0-5 & Section 7.6.4:
 * 1. Eliminates hover (`maxNodes: 260`) vs click (`maxNodes: 440`) search limit split and
 *    eliminates ad-hoc `(dy * 0.5)` Euclidean path cost drift against `moveCombatant()`.
 * 2. Shares identical node search cap, difficult terrain (2x), step/slope elevation rules,
 *    opportunity-attack threat exit points, and elemental surface hazard intersections
 *    across hover preview, click commit, and AI planning.
 * 3. Revalidates automatically when battlefield `revision` changes before commit, and
 *    truncates presentation playback strictly to the rule engine's adjudicated final position
 *    (e.g. halted midway by an opportunity attack knockdown/root/grease slip).
 * 4. Unifies high-ground elevation threshold to `HIGH_GROUND_THRESHOLD_M = 1.8` across HUD
 *    and rule adjudication (eliminating the legacy 2.0m vs 1.8m split).
 *
 * Strict Hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import { t, resolveTerm } from '../i18n/index.js';

export const DEFAULT_TACTICAL_PATH_MAX_NODES = 440;
export const MAX_WALKABLE_STEP_HEIGHT_M = 1.3;
export const DIFFICULT_TERRAIN_COST_MULTIPLIER = 2.0;
export const DEFAULT_MELEE_THREAT_REACH_M = 1.8;
export const HIGH_GROUND_THRESHOLD_M = 1.8;
export const HIGH_GROUND_HIT_BONUS = 2;
export const HIGH_GROUND_CRIT_BONUS_PCT = 8;
export const LOW_GROUND_HIT_PENALTY = -2;
export const HALF_COVER_AC_BONUS = 2;
export const THREE_QUARTERS_COVER_AC_BONUS = 5;

const DIFFICULT_SURFACE_TYPES = new Set([
  'difficult',
  'grease',
  'oil_slick',
  'ice_sheet',
  'ice',
  'mud',
  'deep_water',
  'entangle_vines',
  'web',
  'rubble',
]);

const INCAPACITATING_REACTION_CONDITIONS = new Set([
  'paralyzed',
  'asleep',
  'unconscious',
  'stunned',
  'petrified',
  'stagger_break',
]);

function round3(value) {
  return Number((Number(value) || 0).toFixed(3));
}

function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return n < min ? min : n > max ? max : n;
}

function toCleanVec3(pt, fallbackY = 0) {
  if (!pt || typeof pt !== 'object') {
    return Object.freeze({ x: 0, y: round3(fallbackY), z: 0 });
  }
  const x = Number(pt.x);
  const z = Number(pt.z);
  const y = Number.isFinite(Number(pt.y)) ? Number(pt.y) : Number(fallbackY) || 0;
  return Object.freeze({
    x: round3(Number.isFinite(x) ? x : 0),
    y: round3(y),
    z: round3(Number.isFinite(z) ? z : 0),
  });
}

function isValidXZPoint(pt) {
  return (
    Boolean(pt) &&
    typeof pt === 'object' &&
    Number.isFinite(Number(pt.x)) &&
    Number.isFinite(Number(pt.z))
  );
}

export function distance2D(a, b) {
  return Math.hypot((Number(b.x) || 0) - (Number(a.x) || 0), (Number(b.z) || 0) - (Number(a.z) || 0));
}

function lerpVec3(a, b, ratio, surfaceEvaluator = null) {
  const tRatio = clamp(ratio, 0, 1);
  const x = round3(a.x + (b.x - a.x) * tRatio);
  const z = round3(a.z + (b.z - a.z) * tRatio);
  let y = a.y + (b.y - a.y) * tRatio;
  if (surfaceEvaluator && typeof surfaceEvaluator.getElevationAt === 'function') {
    const sampledY = Number(surfaceEvaluator.getElevationAt(x, z, y));
    if (Number.isFinite(sampledY)) {
      y = sampledY;
    }
  }
  return Object.freeze({ x, y: round3(y), z });
}

function actorHasCondition(actor, condId) {
  if (!actor || typeof actor !== 'object') return false;
  if (typeof actor.hasCondition === 'function') {
    return Boolean(actor.hasCondition(condId));
  }
  const list = actor.conditions || actor.activeConditions || [];
  if (Array.isArray(list)) {
    return list.some((c) => (typeof c === 'string' ? c === condId : c?.id === condId || c?.conditionId === condId));
  }
  if (list instanceof Set) {
    return list.has(condId);
  }
  if (list && typeof list === 'object') {
    return Boolean(list[condId]);
  }
  return false;
}

function canThreatActorMakeOpportunityAttack(foe, moverFaction = null) {
  if (!foe || typeof foe !== 'object') return false;
  const hp = Number(foe.hp ?? foe.currentHp ?? 1);
  if (hp <= 0) return false;
  if (moverFaction && foe.faction && foe.faction === moverFaction) return false;
  const reactions = Number(foe.reactionsRemaining ?? foe.reaction ?? 1);
  if (reactions < 1) return false;
  for (const cond of INCAPACITATING_REACTION_CONDITIONS) {
    if (actorHasCondition(foe, cond)) return false;
  }
  return true;
}

function resolveThreatReachMeters(foe, mover = null) {
  if (Number.isFinite(Number(foe?.reachM)) && Number(foe.reachM) > 0) {
    return Number(foe.reachM);
  }
  if (Number.isFinite(Number(foe?.meleeReachM)) && Number(foe.meleeReachM) > 0) {
    return Number(foe.meleeReachM);
  }
  const weaponRange = Number(foe?.meleeWeapon?.range);
  const baseReach = Number.isFinite(weaponRange) && weaponRange > 0
    ? Math.max(DEFAULT_MELEE_THREAT_REACH_M, weaponRange)
    : DEFAULT_MELEE_THREAT_REACH_M;
  const moverMargin = Number(mover?.footprintRadiusMarginM || 0);
  return round3(baseReach + Math.max(0, moverMargin));
}

/**
 * Solves exact 2D segment-circle intersections for segment P(t) = A + t*(B - A), t in [0, 1],
 * against circle centered at C with radius R.
 */
function intersectSegmentCircle2D(a, b, center, radius) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const fx = a.x - center.x;
  const fz = a.z - center.z;

  const qa = dx * dx + dz * dz;
  const r = Math.max(0.001, Number(radius) || 0.001);
  const distStart = Math.hypot(fx, fz);
  const distEnd = Math.hypot(b.x - center.x, b.z - center.z);

  if (qa < 1e-10) {
    if (distStart <= r) {
      return { intersects: true, tEnter: 0, tExit: 1, startsInside: true, endsOutside: false };
    }
    return { intersects: false, tEnter: null, tExit: null, startsInside: false, endsOutside: true };
  }

  const qb = 2 * (fx * dx + fz * dz);
  const qc = fx * fx + fz * fz - r * r;
  const disc = qb * qb - 4 * qa * qc;
  if (disc < 0) {
    return { intersects: false, tEnter: null, tExit: null, startsInside: false, endsOutside: true };
  }

  const sqrtDisc = Math.sqrt(Math.max(0, disc));
  const t1 = (-qb - sqrtDisc) / (2 * qa);
  const t2 = (-qb + sqrtDisc) / (2 * qa);

  if (t2 < 0 || t1 > 1) {
    return { intersects: false, tEnter: null, tExit: null, startsInside: false, endsOutside: true };
  }

  const tEnter = clamp(t1, 0, 1);
  const tExit = clamp(t2, 0, 1);
  return {
    intersects: tExit >= tEnter,
    tEnter,
    tExit,
    startsInside: distStart <= r + 1e-6,
    endsOutside: distEnd > r + 1e-6,
  };
}

function intersectSegmentAabb2D(a, b, bounds) {
  const minX = Number(bounds.minX ?? bounds.min?.x);
  const maxX = Number(bounds.maxX ?? bounds.max?.x);
  const minZ = Number(bounds.minZ ?? bounds.min?.z);
  const maxZ = Number(bounds.maxZ ?? bounds.max?.z);
  if (![minX, maxX, minZ, maxZ].every(Number.isFinite)) {
    return { intersects: false, tEnter: null, tExit: null };
  }

  let tMin = 0;
  let tMax = 1;
  const dx = b.x - a.x;
  const dz = b.z - a.z;

  if (Math.abs(dx) < 1e-10) {
    if (a.x < minX || a.x > maxX) return { intersects: false, tEnter: null, tExit: null };
  } else {
    let tx1 = (minX - a.x) / dx;
    let tx2 = (maxX - a.x) / dx;
    if (tx1 > tx2) [tx1, tx2] = [tx2, tx1];
    tMin = Math.max(tMin, tx1);
    tMax = Math.min(tMax, tx2);
    if (tMin > tMax) return { intersects: false, tEnter: null, tExit: null };
  }

  if (Math.abs(dz) < 1e-10) {
    if (a.z < minZ || a.z > maxZ) return { intersects: false, tEnter: null, tExit: null };
  } else {
    let tz1 = (minZ - a.z) / dz;
    let tz2 = (maxZ - a.z) / dz;
    if (tz1 > tz2) [tz1, tz2] = [tz2, tz1];
    tMin = Math.max(tMin, tz1);
    tMax = Math.min(tMax, tz2);
    if (tMin > tMax) return { intersects: false, tEnter: null, tExit: null };
  }

  return { intersects: true, tEnter: clamp(tMin, 0, 1), tExit: clamp(tMax, 0, 1) };
}

function checkPointDifficultTerrain(x, z, surfaceEvaluator, hazards) {
  if (surfaceEvaluator && typeof surfaceEvaluator.isDifficultTerrain === 'function') {
    if (surfaceEvaluator.isDifficultTerrain(x, z)) {
      return { difficult: true, reason: 'difficult_terrain' };
    }
  }
  if (surfaceEvaluator && typeof surfaceEvaluator.getSurfacesAt === 'function') {
    const surfs = surfaceEvaluator.getSurfacesAt(x, z) || [];
    for (const s of surfs) {
      const sType = String(s?.type || s?.surfaceType || '').toLowerCase();
      if (s?.difficultTerrain === true || DIFFICULT_SURFACE_TYPES.has(sType)) {
        return { difficult: true, reason: sType || 'surface_difficult' };
      }
    }
  }
  if (Array.isArray(hazards)) {
    for (const h of hazards) {
      if (!h || typeof h !== 'object') continue;
      const sType = String(h.surfaceType || h.type || '').toLowerCase();
      const isDiff = h.difficultTerrain === true || DIFFICULT_SURFACE_TYPES.has(sType);
      if (!isDiff) continue;
      if (Number.isFinite(Number(h.radius ?? h.radiusM))) {
        const cx = Number(h.x ?? h.center?.x ?? 0);
        const cz = Number(h.z ?? h.center?.z ?? 0);
        if (Math.hypot(x - cx, z - cz) <= Number(h.radius ?? h.radiusM)) {
          return { difficult: true, reason: sType || 'hazard_difficult' };
        }
      } else if (h.bounds || h.minX !== undefined) {
        const b = h.bounds || h;
        const minX = Number(b.minX ?? b.min?.x);
        const maxX = Number(b.maxX ?? b.max?.x);
        const minZ = Number(b.minZ ?? b.min?.z);
        const maxZ = Number(b.maxZ ?? b.max?.z);
        if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
          return { difficult: true, reason: sType || 'hazard_difficult' };
        }
      }
    }
  }
  return { difficult: false, reason: null };
}

/**
 * Evaluates exact single-segment movement cost using the authoritative rule formula
 * (horizontal 2D distance + optional stair/slope surcharge, multiplied by 2.0x on difficult terrain,
 * and rejecting unassisted vertical climbs > 1.3m).
 * Never applies legacy ad-hoc `(dy * 0.5)` Euclidean guesswork!
 */
export function evaluateSegmentMovementCost(fromPt, toPt, options = {}) {
  const surfaceEvaluator = options.surfaceEvaluator || null;
  const hazards = options.hazards || [];
  const maxStepHeightM = Number.isFinite(Number(options.maxStepHeightM))
    ? Number(options.maxStepHeightM)
    : MAX_WALKABLE_STEP_HEIGHT_M;
  const slopeClimbCostFactor = Number.isFinite(Number(options.slopeClimbCostFactor))
    ? Math.max(0, Number(options.slopeClimbCostFactor))
    : 0;

  const a = toCleanVec3(fromPt);
  let destY = Number.isFinite(Number(toPt?.y)) ? Number(toPt.y) : a.y;
  if (
    toPt?.y === undefined &&
    surfaceEvaluator &&
    typeof surfaceEvaluator.getElevationAt === 'function'
  ) {
    const sampled = Number(surfaceEvaluator.getElevationAt(Number(toPt.x), Number(toPt.z), a.y));
    if (Number.isFinite(sampled)) destY = sampled;
  }
  const b = toCleanVec3({ x: toPt.x, y: destY, z: toPt.z }, a.y);

  const deltaY = round3(b.y - a.y);
  const isExplicitStairOrRamp = Boolean(toPt?.isStairs || toPt?.isRamp || options.allowSteepStairs === true);
  if (!isExplicitStairOrRamp && deltaY > maxStepHeightM + 1e-6) {
    return Object.freeze({
      ok: false,
      failureReason: 'ELEVATION_EXCEEDED',
      from: a,
      to: b,
      distance2DM: round3(distance2D(a, b)),
      deltaYM: deltaY,
      difficult: false,
      difficultReason: null,
      costM: Infinity,
    });
  }

  const dist2D = distance2D(a, b);
  const midX = (a.x + b.x) * 0.5;
  const midZ = (a.z + b.z) * 0.5;
  const inwardEndX = dist2D > 1e-4 ? a.x + (b.x - a.x) * 0.998 : b.x;
  const inwardEndZ = dist2D > 1e-4 ? a.z + (b.z - a.z) * 0.998 : b.z;
  const endDiff = checkPointDifficultTerrain(inwardEndX, inwardEndZ, surfaceEvaluator, hazards);
  const midDiff = endDiff.difficult
    ? endDiff
    : checkPointDifficultTerrain(midX, midZ, surfaceEvaluator, hazards);
  const isDifficult = Boolean(endDiff.difficult || midDiff.difficult);

  let slopeSurchargeM = 0;
  if (isExplicitStairOrRamp && deltaY > 0) {
    const factor = slopeClimbCostFactor > 0 ? slopeClimbCostFactor : 0.5;
    slopeSurchargeM = deltaY * factor;
  } else if (slopeClimbCostFactor > 0 && deltaY > 0.35) {
    slopeSurchargeM = deltaY * slopeClimbCostFactor;
  }

  const baseDistanceM = dist2D + slopeSurchargeM;
  const multiplier = isDifficult ? DIFFICULT_TERRAIN_COST_MULTIPLIER : 1.0;
  const costM = round3(baseDistanceM * multiplier);

  return Object.freeze({
    ok: true,
    failureReason: null,
    from: a,
    to: b,
    distance2DM: round3(dist2D),
    deltaYM: deltaY,
    difficult: isDifficult,
    difficultReason: midDiff.reason,
    costM,
  });
}

function collectHazardList(hazards, surfaceEvaluator, rawPath) {
  const combined = [];
  const seenIds = new Set();
  const pushHazard = (h, idx) => {
    if (!h || typeof h !== 'object') return;
    const id = String(h.id || h.hazardId || `surface_${h.type || 'hazard'}_${idx}`);
    if (seenIds.has(id)) return;
    seenIds.add(id);
    combined.push({ ...h, id });
  };

  if (Array.isArray(hazards)) {
    hazards.forEach((h, i) => pushHazard(h, i));
  }
  if (surfaceEvaluator && Array.isArray(surfaceEvaluator.surfaces)) {
    surfaceEvaluator.surfaces.forEach((s, i) => pushHazard(s, 1000 + i));
  } else if (surfaceEvaluator && typeof surfaceEvaluator.listSurfaces === 'function') {
    const listed = surfaceEvaluator.listSurfaces() || [];
    listed.forEach((s, i) => pushHazard(s, 2000 + i));
  } else if (surfaceEvaluator && typeof surfaceEvaluator.getSurfacesAt === 'function' && Array.isArray(rawPath)) {
    let probeIdx = 3000;
    for (const pt of rawPath) {
      const found = surfaceEvaluator.getSurfacesAt(pt.x, pt.z) || [];
      for (const s of found) {
        pushHazard(s, probeIdx++);
      }
    }
  }
  return combined;
}

/**
 * Computes a unified, deterministic, deep-frozen `MovePreview` shared 1:1 across
 * pointer hover, click-to-move execution, and AI movement planning.
 *
 * @param {object} params
 * @returns {Readonly<object>} MovePreview
 */
export function previewMove(params = {}) {
  const actor = params.actor && typeof params.actor === 'object' ? params.actor : null;
  const actorId = String(params.actorId ?? actor?.id ?? '');
  const revision = Number.isInteger(params.revision) ? params.revision : 0;
  const maxNodes = Number.isInteger(params.maxNodes) && params.maxNodes > 0
    ? params.maxNodes
    : DEFAULT_TACTICAL_PATH_MAX_NODES;

  const surfaceEvaluator = params.surfaceEvaluator || params.combatEngine || null;
  const rawOrigin = params.origin || actor?.position;
  const rawDest = params.destination;

  const remainingMovementM = Math.max(
    0,
    round3(
      Number(
        params.remainingMovementM ??
          actor?.moveRemainingMeters ??
          actor?.moveRemaining ??
          0
      )
    )
  );

  const origin = isValidXZPoint(rawOrigin)
    ? toCleanVec3(
        {
          x: rawOrigin.x,
          y:
            rawOrigin.y !== undefined
              ? rawOrigin.y
              : surfaceEvaluator?.getElevationAt?.(rawOrigin.x, rawOrigin.z, 0) ?? 0,
          z: rawOrigin.z,
        },
        0
      )
    : toCleanVec3({ x: 0, y: 0, z: 0 }, 0);

  const makeFrozenPreview = (fields) =>
    Object.freeze({
      actorId,
      maxNodesUsed: maxNodes,
      path: Object.freeze(fields.path || [origin]),
      reachablePath: Object.freeze(fields.reachablePath || [origin]),
      reachableEnd: fields.reachableEnd || origin,
      requiredMovement: round3(fields.requiredMovement ?? 0),
      reachableMovement: round3(fields.reachableMovement ?? 0),
      remainingAfterMove: round3(fields.remainingAfterMove ?? remainingMovementM),
      difficultSegments: Object.freeze(fields.difficultSegments || []),
      opportunityThreats: Object.freeze(fields.opportunityThreats || []),
      hazardIntersections: Object.freeze(fields.hazardIntersections || []),
      valid: Boolean(fields.valid),
      failureReason: fields.failureReason ?? undefined,
      revision,
    });

  if (
    actor &&
    (Number(actor.hp ?? 1) <= 0 ||
      actorHasCondition(actor, 'paralyzed') ||
      actorHasCondition(actor, 'asleep') ||
      actorHasCondition(actor, 'unconscious'))
  ) {
    return makeFrozenPreview({
      valid: false,
      failureReason: 'ACTOR_INCAPACITATED',
    });
  }

  if (!isValidXZPoint(rawOrigin) || !isValidXZPoint(rawDest)) {
    return makeFrozenPreview({
      valid: false,
      failureReason: 'INVALID_DESTINATION',
    });
  }

  const destY =
    rawDest.y !== undefined && Number.isFinite(Number(rawDest.y))
      ? Number(rawDest.y)
      : surfaceEvaluator?.getElevationAt?.(Number(rawDest.x), Number(rawDest.z), origin.y) ?? origin.y;
  const destination = toCleanVec3({ x: rawDest.x, y: destY, z: rawDest.z }, origin.y);

  if (distance2D(origin, destination) < 1e-4 && Math.abs(destination.y - origin.y) < 1e-4) {
    return makeFrozenPreview({
      path: [origin],
      reachablePath: [origin],
      reachableEnd: origin,
      requiredMovement: 0,
      reachableMovement: 0,
      remainingAfterMove: remainingMovementM,
      valid: true,
    });
  }

  // 1. Unified Pathfinder Query (strictly identical maxNodes = 440 across hover, click & AI!)
  let rawPath = null;
  const pathfinder = params.pathfinder || params.navGrid || null;
  if (typeof pathfinder === 'function') {
    rawPath = pathfinder(origin, destination, { maxNodes, actorId, revision });
  } else if (pathfinder && typeof pathfinder.findPath === 'function') {
    rawPath = pathfinder.findPath(origin, destination, { maxNodes, actorId, revision });
  } else if (Array.isArray(params.precomputedPath)) {
    rawPath = params.precomputedPath;
  } else {
    rawPath = [origin, destination];
  }

  if (!Array.isArray(rawPath) || rawPath.length < 2) {
    return makeFrozenPreview({
      valid: false,
      failureReason: 'PATH_BLOCKED',
    });
  }

  if (
    surfaceEvaluator &&
    typeof surfaceEvaluator.isPathBlocked === 'function' &&
    surfaceEvaluator.isPathBlocked(origin, destination, actor)
  ) {
    return makeFrozenPreview({
      valid: false,
      failureReason: 'PATH_BLOCKED',
    });
  }

  const normalizedWaypoints = rawPath.map((wp, idx) => {
    if (idx === 0) return origin;
    const wy =
      wp.y !== undefined && Number.isFinite(Number(wp.y))
        ? Number(wp.y)
        : surfaceEvaluator?.getElevationAt?.(Number(wp.x), Number(wp.z), origin.y) ?? origin.y;
    const clean = toCleanVec3({ x: wp.x, y: wy, z: wp.z }, origin.y);
    if (wp.isStairs || wp.isRamp) {
      return Object.freeze({ ...clean, isStairs: Boolean(wp.isStairs), isRamp: Boolean(wp.isRamp) });
    }
    return clean;
  });

  const hazardCatalog = collectHazardList(params.hazards, surfaceEvaluator, normalizedWaypoints);

  // 2. Segment-by-Segment Authoritative Cost, Budget Reachability, Difficult Terrain, Threats & Hazards
  const difficultSegments = [];
  const reachablePath = [origin];
  let totalRequiredCost = 0;
  let reachableCost = 0;
  let reachableEnd = origin;
  let budgetExhausted = false;
  let elevationFailureSegment = null;

  for (let i = 1; i < normalizedWaypoints.length; i += 1) {
    const segFrom = normalizedWaypoints[i - 1];
    const segTo = normalizedWaypoints[i];
    const segEval = evaluateSegmentMovementCost(segFrom, segTo, {
      surfaceEvaluator,
      hazards: hazardCatalog,
      maxStepHeightM: params.maxStepHeightM,
      slopeClimbCostFactor: params.slopeClimbCostFactor,
    });

    if (!segEval.ok) {
      elevationFailureSegment = { index: i - 1, eval: segEval };
      break;
    }

    if (segEval.difficult && segEval.distance2DM > 1e-5) {
      difficultSegments.push(
        Object.freeze({
          segmentIndex: i - 1,
          from: segEval.from,
          to: segEval.to,
          distanceM: segEval.distance2DM,
          costM: segEval.costM,
          reason: segEval.difficultReason || 'difficult_terrain',
        })
      );
    }

    const nextCumulativeCost = round3(totalRequiredCost + segEval.costM);
    if (!budgetExhausted) {
      if (nextCumulativeCost <= remainingMovementM + 1e-4) {
        reachablePath.push(segEval.to);
        reachableEnd = segEval.to;
        reachableCost = Math.min(remainingMovementM, nextCumulativeCost);
      } else {
        const remBudget = Math.max(0, remainingMovementM - totalRequiredCost);
        if (remBudget > 1e-4 && segEval.costM > 1e-6) {
          const ratio = clamp(remBudget / segEval.costM, 0, 1);
          const clampedPt = lerpVec3(segEval.from, segEval.to, ratio, surfaceEvaluator);
          if (distance2D(reachableEnd, clampedPt) > 1e-4) {
            reachablePath.push(clampedPt);
            reachableEnd = clampedPt;
            reachableCost = remainingMovementM;
          }
        }
        budgetExhausted = true;
      }
    }

    totalRequiredCost = nextCumulativeCost;
  }

  if (elevationFailureSegment) {
    const truncatedAtCliff = normalizedWaypoints.slice(0, elevationFailureSegment.index + 1);
    return makeFrozenPreview({
      path: truncatedAtCliff,
      reachablePath,
      reachableEnd,
      requiredMovement: totalRequiredCost,
      reachableMovement: reachableCost,
      remainingAfterMove: Math.max(0, remainingMovementM - reachableCost),
      difficultSegments,
      valid: false,
      failureReason: 'ELEVATION_EXCEEDED',
    });
  }

  // 3. Opportunity Attack Threat Intersections along the active trajectory
  const opportunityThreats = [];
  const disengaged = Boolean(params.disengaged ?? actor?.disengaged);
  const inSmokeEscape =
    Boolean(params.inSmokeEscape) ||
    actorHasCondition(actor, 'smoke_veil_escape') ||
    hazardCatalog.some((h) => {
      const sType = String(h.surfaceType || h.type || '').toLowerCase();
      if (sType !== 'smoke_screen' && sType !== 'steam_cloud') return false;
      const r = Number(h.radius ?? h.radiusM ?? 0);
      return r > 0 && Math.hypot(origin.x - Number(h.x ?? h.center?.x ?? 0), origin.z - Number(h.z ?? h.center?.z ?? 0)) <= r;
    });

  const rawThreats = Array.isArray(params.threatActors)
    ? params.threatActors
    : params.combatEngine?.combatants instanceof Map
      ? Array.from(params.combatEngine.combatants.values())
      : [];

  if (!disengaged && !inSmokeEscape && rawThreats.length > 0) {
    const moverFaction = params.actorFaction ?? actor?.faction ?? 'party';
    const triggeredAttackerIds = new Set();

    for (let segIdx = 0; segIdx < normalizedWaypoints.length - 1; segIdx += 1) {
      const segA = normalizedWaypoints[segIdx];
      const segB = normalizedWaypoints[segIdx + 1];

      for (const foe of rawThreats) {
        if (!foe || String(foe.id) === actorId) continue;
        if (triggeredAttackerIds.has(String(foe.id))) continue;
        if (!canThreatActorMakeOpportunityAttack(foe, moverFaction)) continue;

        const foePos = toCleanVec3(foe.position || foe);
        const reachM = resolveThreatReachMeters(foe, actor);
        const hit = intersectSegmentCircle2D(segA, segB, foePos, reachM);
        if (!hit.intersects || !hit.endsOutside) continue;

        const triggerPt = lerpVec3(segA, segB, hit.tExit, surfaceEvaluator);
        if (Math.abs(triggerPt.y - foePos.y) > HIGH_GROUND_THRESHOLD_M + 1e-4) continue;

        triggeredAttackerIds.add(String(foe.id));
        opportunityThreats.push(
          Object.freeze({
            attackerId: String(foe.id),
            attackerName: String(foe.name || foe.nameZh || foe.id),
            reachM,
            segmentIndex: segIdx,
            exitFraction: round3(hit.tExit),
            triggerPoint: triggerPt,
            withinReachableBudget: !budgetExhausted || segIdx < reachablePath.length - 1,
          })
        );
      }
    }

    opportunityThreats.sort((a, b) =>
      a.segmentIndex !== b.segmentIndex
        ? a.segmentIndex - b.segmentIndex
        : a.exitFraction - b.exitFraction
    );
  }

  // 4. Elemental & Tactical Hazard Surface Intersections along the trajectory
  const hazardIntersections = [];
  for (const h of hazardCatalog) {
    const sType = String(h.surfaceType || h.type || '').toLowerCase();
    if (!sType || sType === 'normal' || sType === 'clean') continue;
    const isHarmfulOrTactical =
      h.isHazard !== false &&
      (h.damagePerStep > 0 ||
        h.damage > 0 ||
        h.savingThrowAbility ||
        [
          'fire',
          'burning',
          'lava',
          'grease',
          'oil_slick',
          'ice',
          'ice_sheet',
          'electrified_water',
          'shock_water',
          'acid',
          'poison_miasma',
          'miasma',
          'caltrops',
          'spike_growth',
          'darkness',
        ].includes(sType));
    if (!isHarmfulOrTactical) continue;

    for (let segIdx = 0; segIdx < normalizedWaypoints.length - 1; segIdx += 1) {
      const segA = normalizedWaypoints[segIdx];
      const segB = normalizedWaypoints[segIdx + 1];

      let hit = null;
      if (Number.isFinite(Number(h.radius ?? h.radiusM))) {
        const center = {
          x: Number(h.x ?? h.center?.x ?? 0),
          z: Number(h.z ?? h.center?.z ?? 0),
        };
        hit = intersectSegmentCircle2D(segA, segB, center, Number(h.radius ?? h.radiusM));
      } else if (h.bounds || h.minX !== undefined) {
        hit = intersectSegmentAabb2D(segA, segB, h.bounds || h);
      }

      if (hit && hit.intersects) {
        const entryPoint = lerpVec3(segA, segB, hit.tEnter, surfaceEvaluator);
        const exitPoint = lerpVec3(segA, segB, hit.tExit, surfaceEvaluator);
        hazardIntersections.push(
          Object.freeze({
            hazardId: String(h.id),
            surfaceType: sType,
            effectTag: String(h.effectTag || h.conditionId || sType),
            segmentIndex: segIdx,
            entryFraction: round3(hit.tEnter),
            exitFraction: round3(hit.tExit),
            entryPoint,
            exitPoint,
            traversalLengthM: round3(distance2D(entryPoint, exitPoint)),
            savingThrowAbility: h.savingThrowAbility || (sType === 'grease' || sType === 'ice' ? 'DEX' : null),
            dc: Number.isFinite(Number(h.dc)) ? Number(h.dc) : null,
          })
        );
      }
    }
  }

  const exceedsBudget = totalRequiredCost > remainingMovementM + 1e-4;
  const allowPartialMove = params.allowPartialMove === true;
  const canMovePartially = allowPartialMove && distance2D(origin, reachableEnd) >= 0.05;
  const valid = !exceedsBudget || canMovePartially;
  const failureReason = valid ? undefined : 'INSUFFICIENT_MOVEMENT';

  const cleanWaypoints = normalizedWaypoints.map((wp) => toCleanVec3(wp, wp.y));
  return makeFrozenPreview({
    path: cleanWaypoints,
    reachablePath,
    reachableEnd,
    requiredMovement: totalRequiredCost,
    reachableMovement: reachableCost,
    remainingAfterMove: Math.max(
      0,
      round3(remainingMovementM - (exceedsBudget ? reachableCost : totalRequiredCost))
    ),
    difficultSegments,
    opportunityThreats,
    hazardIntersections,
    valid,
    failureReason,
  });
}

/**
 * Truncates a previewed polyline path so that its final waypoint matches the exact
 * `resolvedPosition` confirmed by the combat rule engine (never overshooting an
 * opportunity-attack knockdown, root, grease slip, or obstacle stop!).
 */
export function truncatePathToResolvedPosition(path, resolvedPosition) {
  const cleanResolved = toCleanVec3(resolvedPosition);
  if (!Array.isArray(path) || path.length === 0) {
    return Object.freeze([cleanResolved]);
  }
  const start = toCleanVec3(path[0]);
  if (distance2D(start, cleanResolved) < 1e-4 && Math.abs(start.y - cleanResolved.y) < 0.05) {
    return Object.freeze([cleanResolved]);
  }
  if (path.length === 1) {
    return Object.freeze([start, cleanResolved]);
  }

  let bestSegIdx = 0;
  let bestT = 0;
  let bestDistSq = Infinity;

  for (let i = 0; i < path.length - 1; i += 1) {
    const a = path[i];
    const b = path[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    const tProj =
      lenSq < 1e-10
        ? 0
        : clamp(((cleanResolved.x - a.x) * dx + (cleanResolved.z - a.z) * dz) / lenSq, 0, 1);
    const px = a.x + dx * tProj;
    const pz = a.z + dz * tProj;
    const distSq = (cleanResolved.x - px) ** 2 + (cleanResolved.z - pz) ** 2;
    if (distSq <= bestDistSq) {
      bestDistSq = distSq;
      bestSegIdx = i;
      bestT = tProj;
    }
  }

  const truncated = [];
  for (let i = 0; i <= bestSegIdx; i += 1) {
    truncated.push(toCleanVec3(path[i]));
  }
  const lastKept = truncated[truncated.length - 1];
  if (distance2D(lastKept, cleanResolved) > 1e-4 || Math.abs(lastKept.y - cleanResolved.y) > 1e-4) {
    truncated.push(cleanResolved);
  } else {
    truncated[truncated.length - 1] = cleanResolved;
  }
  return Object.freeze(truncated);
}

/**
 * Commits a previously computed `MovePreview` against the authoritative rule executor:
 * 1. Checks `currentRevision` (or `getLatestRevision()`); if stale, automatically re-runs
 *    `previewMove` against the updated spatial state before executing!
 * 2. Invokes `executeRuleMove(targetDest, activePreview)`.
 * 3. Strictly truncates `animatedPath` to `ruleResult.position` so animations NEVER play past
 *    an opportunity-attack interruption, root, knockdown, or rule rejection.
 */
export async function commitPreviewedMove(options = {}) {
  const initialPreview = options.preview;
  if (!initialPreview || typeof initialPreview !== 'object') {
    throw new TypeError('commitPreviewedMove requires a MovePreview object');
  }
  if (typeof options.executeRuleMove !== 'function') {
    throw new TypeError('commitPreviewedMove requires an executeRuleMove(destination, preview) callback');
  }

  const latestRevision =
    typeof options.getLatestRevision === 'function'
      ? Number(options.getLatestRevision())
      : Number.isInteger(options.currentRevision)
        ? options.currentRevision
        : initialPreview.revision;

  let activePreview = initialPreview;
  let revalidated = false;

  if (latestRevision !== initialPreview.revision) {
    revalidated = true;
    if (typeof options.recomputePreview === 'function') {
      activePreview = options.recomputePreview(latestRevision);
    } else if (options.previewParams && typeof options.previewParams === 'object') {
      activePreview = previewMove({
        ...options.previewParams,
        revision: latestRevision,
      });
    } else {
      const origin = initialPreview.path?.[0] || { x: 0, y: 0, z: 0 };
      return Object.freeze({
        ok: false,
        code: 'STALE_REVISION',
        revalidated: true,
        preview: initialPreview,
        ruleResult: null,
        interrupted: false,
        animatedPath: Object.freeze([toCleanVec3(origin)]),
        finalPosition: toCleanVec3(origin),
      });
    }
  }

  const origin = toCleanVec3(activePreview.path?.[0] || { x: 0, y: 0, z: 0 });
  const commitPartial = options.commitReachableEnd === true;
  const canCommit =
    activePreview.valid ||
    (commitPartial && distance2D(origin, activePreview.reachableEnd) >= 0.05);

  if (!canCommit) {
    return Object.freeze({
      ok: false,
      code: activePreview.failureReason || 'INVALID_MOVE_PREVIEW',
      revalidated,
      preview: activePreview,
      ruleResult: null,
      interrupted: false,
      animatedPath: Object.freeze([origin]),
      finalPosition: origin,
    });
  }

  const intendedDestination = activePreview.valid
    ? activePreview.path[activePreview.path.length - 1]
    : activePreview.reachableEnd;

  const ruleResult = await options.executeRuleMove(intendedDestination, activePreview);
  if (!ruleResult || ruleResult.ok === false) {
    const stayPos = toCleanVec3(ruleResult?.position || origin);
    return Object.freeze({
      ok: false,
      code: ruleResult?.code || 'RULE_MOVE_REJECTED',
      revalidated,
      preview: activePreview,
      ruleResult: ruleResult || null,
      interrupted: false,
      animatedPath: Object.freeze([stayPos]),
      finalPosition: stayPos,
    });
  }

  const confirmedEnd = toCleanVec3(ruleResult.position || intendedDestination);
  const animatedPath = truncatePathToResolvedPosition(activePreview.path, confirmedEnd);
  const wasInterrupted =
    Boolean(ruleResult.interruptedByDowned) ||
    distance2D(confirmedEnd, intendedDestination) > 0.08 ||
    (Array.isArray(ruleResult.triggeredConditions) &&
      ruleResult.triggeredConditions.some((c) =>
        ['prone', 'paralyzed', 'restrained', 'unconscious', 'stunned'].includes(c?.conditionId)
      ) &&
      distance2D(confirmedEnd, intendedDestination) > 0.02);

  return Object.freeze({
    ok: true,
    code: 'OK',
    revalidated,
    preview: activePreview,
    ruleResult,
    interrupted: wasInterrupted,
    animatedPath,
    finalPosition: confirmedEnd,
  });
}

/**
 * Unified 1.8m elevation modifier evaluator shared across rule previews and HUD callouts.
 * Eliminates the legacy HUD 2.0m vs Rule 1.8m discrepancy.
 */
export function evaluateElevationAdvantage(attackerPos, defenderPos, options = {}) {
  const atkY = Number(attackerPos?.y ?? 0);
  const defY = Number(defenderPos?.y ?? 0);
  const deltaYM = round3(atkY - defY);
  const isRanged = options.isRanged !== false;

  if (!isRanged) {
    return Object.freeze({
      thresholdM: HIGH_GROUND_THRESHOLD_M,
      deltaYM,
      state: 'level',
      hitBonus: 0,
      critBonusPct: 0,
      labelZh: '',
    });
  }

  if (deltaYM >= HIGH_GROUND_THRESHOLD_M) {
    const hitBonus = HIGH_GROUND_HIT_BONUS + (Number(options.extraHighGroundHitBonus) || 0);
    const critBonusPct = HIGH_GROUND_CRIT_BONUS_PCT + (Number(options.extraHighGroundCritPct) || 0);
    const highGroundWord = resolveTerm('highGround') !== 'highGround' ? resolveTerm('highGround') : '高地优势';
    return Object.freeze({
      thresholdM: HIGH_GROUND_THRESHOLD_M,
      deltaYM,
      state: 'high_ground',
      hitBonus,
      critBonusPct,
      labelZh: `${highGroundWord} +${hitBonus}`,
    });
  }

  if (deltaYM <= -HIGH_GROUND_THRESHOLD_M) {
    if (options.ignoreLowGroundDisadvantage === true) {
      return Object.freeze({
        thresholdM: HIGH_GROUND_THRESHOLD_M,
        deltaYM,
        state: 'low_ground_negated',
        hitBonus: 0,
        critBonusPct: 0,
        labelZh: '',
      });
    }
    return Object.freeze({
      thresholdM: HIGH_GROUND_THRESHOLD_M,
      deltaYM,
      state: 'low_ground',
      hitBonus: LOW_GROUND_HIT_PENALTY,
      critBonusPct: 0,
      labelZh: `低地仰射 ${LOW_GROUND_HIT_PENALTY}`,
    });
  }

  return Object.freeze({
    thresholdM: HIGH_GROUND_THRESHOLD_M,
    deltaYM,
    state: 'level',
    hitBonus: 0,
    critBonusPct: 0,
    labelZh: '',
  });
}

export function evaluateCoverModifier(coverType = 'none', options = {}) {
  const normalized = String(coverType || 'none').toLowerCase();
  if (normalized === 'total' || normalized === 'full') {
    return Object.freeze({
      coverType: 'total',
      acBonus: Infinity,
      dexSaveBonus: Infinity,
      targetable: false,
      labelZh: '全掩体遮蔽',
    });
  }
  if (options.ignoreCover === true) {
    return Object.freeze({
      coverType: 'none',
      acBonus: 0,
      dexSaveBonus: 0,
      targetable: true,
      labelZh: '',
    });
  }
  if (normalized === 'three_quarters' || normalized === 'three-quarters' || normalized === '3/4') {
    return Object.freeze({
      coverType: 'three_quarters',
      acBonus: THREE_QUARTERS_COVER_AC_BONUS,
      dexSaveBonus: THREE_QUARTERS_COVER_AC_BONUS,
      targetable: true,
      labelZh: `四分之三掩体 +${THREE_QUARTERS_COVER_AC_BONUS} AC`,
    });
  }
  if (normalized === 'half' || normalized === '1/2') {
    return Object.freeze({
      coverType: 'half',
      acBonus: HALF_COVER_AC_BONUS,
      dexSaveBonus: HALF_COVER_AC_BONUS,
      targetable: true,
      labelZh: `半掩体 +${HALF_COVER_AC_BONUS} AC`,
    });
  }
  return Object.freeze({
    coverType: 'none',
    acBonus: 0,
    dexSaveBonus: 0,
    targetable: true,
    labelZh: '',
  });
}

function parseDiceFormulaBounds(formula, bonusDamage = 0) {
  const clean = String(formula || '1d8').trim();
  const match = /^(\d+)d(\d+)\s*([+-]\s*\d+)?$/i.exec(clean);
  if (!match) {
    const flat = Math.max(1, Math.round(Number(formula) || 6)) + bonusDamage;
    return { minDamage: flat, maxDamage: flat, averageDamage: flat };
  }
  const count = Math.max(1, Number(match[1]));
  const sides = Math.max(1, Number(match[2]));
  const inlineMod = match[3] ? Number(match[3].replace(/\s+/g, '')) : 0;
  const totalMod = inlineMod + (Number(bonusDamage) || 0);
  const minDamage = Math.max(0, count * 1 + totalMod);
  const maxDamage = Math.max(minDamage, count * sides + totalMod);
  const averageDamage = round3(Math.max(0, count * ((sides + 1) / 2) + totalMod));
  return { minDamage, maxDamage, averageDamage };
}

/**
 * Unified attack hit-chance, expected damage range, 1.8m high-ground, and cover preview calculator
 * (Section 7.6.4 compact hover & expanded tactical breakdown).
 */
export function evaluateTacticalAttackPreview(params = {}) {
  const attacker = params.attacker || {};
  const defender = params.defender || {};
  const isRanged = Boolean(params.isRanged ?? attacker.isRangedAttack ?? false);

  const elevation = evaluateElevationAdvantage(
    params.attackerPos || attacker.position,
    params.defenderPos || defender.position,
    {
      isRanged,
      extraHighGroundHitBonus: attacker.featFlags?.highGroundBonusHitExtra,
      extraHighGroundCritPct: attacker.featFlags?.highGroundCritBonusExtraPct,
      ignoreLowGroundDisadvantage: Boolean(attacker.featFlags?.ignoreLowGroundDisadvantage),
    }
  );

  const cover = evaluateCoverModifier(params.coverType ?? defender.coverState ?? 'none', {
    ignoreCover: Boolean(params.ignoreCover ?? attacker.featFlags?.sharpshooterIgnoreCover),
  });

  const abilityMod = Number(params.abilityModifier ?? attacker.attackAbilityMod ?? 3);
  const proficiencyBonus = Number(params.proficiencyBonus ?? attacker.proficiencyBonus ?? 2);
  const flatAttackBonus = Number(params.extraAttackBonus ?? attacker.attackBonusExtra ?? 0);
  const totalAttackModifier = abilityMod + proficiencyBonus + flatAttackBonus + elevation.hitBonus;

  const baseTargetAc = Number(params.targetAc ?? defender.ac ?? 14);
  const effectiveTargetAc = cover.targetable ? baseTargetAc + cover.acBonus : Infinity;

  const advantageState = String(params.advantageState || 'normal').toLowerCase();
  const baseCritRollMin = clamp(Number(params.critThresholdRoll ?? 20), 2, 20);
  const singleDieCritProb = (21 - baseCritRollMin) / 20;

  let hitProbability = 0;
  let critProbability = 0;

  if (cover.targetable) {
    // Natural 1 always misses, Natural 20 always hits
    const neededD20 = clamp(effectiveTargetAc - totalAttackModifier, 2, 20);
    const pSingleHit = clamp((21 - neededD20) / 20, 0.05, 0.95);
    let pSingleCrit = clamp(singleDieCritProb + elevation.critBonusPct / 100, 0.05, 0.95);

    if (advantageState === 'advantage') {
      hitProbability = 1 - (1 - pSingleHit) * (1 - pSingleHit);
      critProbability = 1 - (1 - pSingleCrit) * (1 - pSingleCrit);
    } else if (advantageState === 'disadvantage') {
      hitProbability = pSingleHit * pSingleHit;
      critProbability = pSingleCrit * pSingleCrit;
    } else {
      hitProbability = pSingleHit;
      critProbability = pSingleCrit;
    }
  }

  const dmgBounds = parseDiceFormulaBounds(
    params.damageFormula || attacker.damageFormula || '1d8',
    Number(params.damageModifier ?? abilityMod)
  );

  const hitChancePct = Math.round(hitProbability * 100);
  const critChancePct = Math.round(critProbability * 100);

  const modifierTags = [];
  if (elevation.labelZh) modifierTags.push(elevation.labelZh);
  if (cover.labelZh) modifierTags.push(cover.labelZh);

  return Object.freeze({
    targetable: cover.targetable,
    hitChancePct,
    critChancePct,
    hitProbability: round3(hitProbability),
    critProbability: round3(critProbability),
    expectedDamage: Object.freeze(dmgBounds),
    totalAttackModifier,
    baseTargetAc,
    effectiveTargetAc,
    advantageState,
    elevation,
    cover,
    modifierTags: Object.freeze(modifierTags),
    compactSummary: Object.freeze({
      hitLabel: `命中率 ${hitChancePct}%`,
      damageLabel: `预计伤害 ${dmgBounds.minDamage}-${dmgBounds.maxDamage}`,
      tags: Object.freeze(modifierTags),
      endTurnHint: t('hud.endTurn'),
    }),
    detailedBreakdown: Object.freeze({
      abilityMod,
      proficiencyBonus,
      elevationHitBonus: elevation.hitBonus,
      coverAcBonus: cover.acBonus,
      actionsRemaining: Number(params.actionsRemaining ?? attacker.actionsRemaining ?? 1),
      bonusActionsRemaining: Number(params.bonusActionsRemaining ?? attacker.bonusActionsRemaining ?? 1),
      moveRemainingMeters: round3(
        Number(params.moveRemainingMeters ?? attacker.moveRemainingMeters ?? attacker.moveRemaining ?? 0)
      ),
    }),
  });
}

/**
 * Stateful coordinator binding spatial revision tracking, unified path preview,
 * rule-verified movement commit, and 1.8m spatial attack previews.
 */
export class TacticalPathPreview {
  constructor(options = {}) {
    this._maxNodes = Number.isInteger(options.maxNodes) && options.maxNodes > 0
      ? options.maxNodes
      : DEFAULT_TACTICAL_PATH_MAX_NODES;
    this._pathfinder = options.pathfinder || null;
    this._surfaceEvaluator = options.surfaceEvaluator || null;
    this._getRevisionFn = typeof options.getRevision === 'function' ? options.getRevision : null;
    this._revision = Number.isInteger(options.initialRevision) ? options.initialRevision : 1;
    this._lastPreviewByActor = new Map();
  }

  get maxNodes() {
    return this._maxNodes;
  }

  getRevision() {
    return this._getRevisionFn ? Number(this._getRevisionFn()) : this._revision;
  }

  bumpRevision() {
    this._revision += 1;
    return this.getRevision();
  }

  previewMove(request = {}) {
    const rev = Number.isInteger(request.revision) ? request.revision : this.getRevision();
    const mergedParams = {
      pathfinder: this._pathfinder,
      surfaceEvaluator: this._surfaceEvaluator,
      maxNodes: this._maxNodes,
      ...request,
      revision: rev,
    };
    const preview = previewMove(mergedParams);
    if (preview.actorId) {
      this._lastPreviewByActor.set(preview.actorId, {
        preview,
        params: mergedParams,
      });
    }
    return preview;
  }

  async commitMove(options = {}) {
    const preview =
      options.preview ||
      (options.actorId ? this._lastPreviewByActor.get(String(options.actorId))?.preview : null);
    const savedParams =
      options.previewParams ||
      (preview?.actorId ? this._lastPreviewByActor.get(preview.actorId)?.params : null);

    return commitPreviewedMove({
      ...options,
      preview,
      previewParams: savedParams,
      getLatestRevision: options.getLatestRevision || (() => this.getRevision()),
    });
  }

  previewAttack(params = {}) {
    return evaluateTacticalAttackPreview(params);
  }
}

export function createTacticalPathPreview(options = {}) {
  return new TacticalPathPreview(options);
}

export default TacticalPathPreview;
