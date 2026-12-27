import { SPECIES_AUTHENTIC_CLIPS, actionNames, allActionNames } from '../../core/creature_motion/CreatureActions.js';
import {
  SPECIES_DOCTRINE_CLIP_FALLBACKS,
  evaluateSpeciesBehavior,
  getSpeciesDoctrine,
} from './SpeciesEcology.js';
import { selectMove } from './MoveRepertoire.js';
import { openParley } from './MonsterParley.js';
import { decisionSelf } from '../ActorDisposition.js';
import {
  chooseIntent,
  toDecisionFrame,
  toEntityKey,
} from '../DecisionPolicy.js';

const roles = ['pin', 'flank', 'cover', 'sapper', 'reinforce'];
const ROLE_TACTICAL_PREF = Object.freeze({
  tank: 'pin',
  warrior: 'flank',
  archer: 'cover',
  assassin: 'flank',
  mage: 'sapper',
  healer: 'reinforce',
});
const GLANCE_TELL_KINDS = new Set(['side_route', 'cover', 'flanking_ally']);
const point = ({ x, y, z }) => ({ x, y, z });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const wrapIntent = (id, verb, targetKey, reasons) => ({ id, verb, targetKey, reasons: [...reasons] });
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);

function hasTag(selection, tag) {
  return Boolean(selection && Array.isArray(selection.tags) && selection.tags.includes(tag));
}

function selectionForActor(selections, actorId) {
  if (!selections || typeof actorId !== 'string') return null;
  if (selections instanceof Map) return selections.get(actorId) ?? null;
  if (Array.isArray(selections)) {
    for (let i = 0; i < selections.length; i += 1) {
      const row = selections[i];
      if (row && row.actorId === actorId) return row;
    }
  }
  return null;
}

function isPublicGlanceTell(publicTell) {
  if (!publicTell || typeof publicTell !== 'object' || Array.isArray(publicTell)) return false;
  if (publicTell.isPublic !== true && publicTell.publicEvidence !== true) return false;
  if (!GLANCE_TELL_KINDS.has(publicTell.kind)) return false;
  const hasAnchor = typeof publicTell.anchorId === 'string' && publicTell.anchorId.trim().length > 0;
  const hasTarget = typeof publicTell.targetId === 'string' && publicTell.targetId.trim().length > 0;
  return hasAnchor || hasTarget;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object') return { ok: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, value: undefined };
  return { ok: true, value: desc.value };
}

function extractFamily(spec, actor) {
  const out = {};
  const social = spec?.family?.social ?? spec?.social;
  if (typeof social === 'string' && social) out.social = social;
  if (typeof spec?.diurnalType === 'string' && spec.diurnalType) out.diurnalType = spec.diurnalType;
  if (typeof spec?.fearless === 'boolean') out.fearless = spec.fearless;
  else if (typeof actor?.fearless === 'boolean') out.fearless = actor.fearless;
  if (typeof spec?.eats === 'boolean') out.eats = spec.eats;
  if (typeof spec?.canSignal === 'boolean') out.canSignal = spec.canSignal;
  if (typeof spec?.canParley === 'boolean') out.canParley = spec.canParley;
  return Object.keys(out).length ? out : null;
}

/**
 * Synthesizes a single frozen 4-key actor subject via `ActorDisposition.decisionSelf`,
 * overlaying an already-synthesized `effective` projection without double-applying status effects.
 * Returns frozen `{ ok: false, reason }` on malformed or mismatched input.
 */
export function resolveMonsterSelf(actor, context, worldId, morale, dFrame = null) {
  const ctx = context && typeof context === 'object' ? context : {};
  const known = Array.isArray(ctx.known) ? ctx.known : [];
  const safeWorld = typeof worldId === 'string' && worldId.trim() ? worldId.trim() : 'local';
  const hasEffective = ctx.effective !== undefined && ctx.effective !== null;
  const hasSelf = ctx.self !== undefined && ctx.self !== null;
  if (hasEffective && hasSelf) {
    const ek = readOwnData(ctx.effective, 'key');
    const sk = readOwnData(ctx.self, 'key');
    if (!ek.ok || !sk.ok || (ek.value !== undefined && sk.value !== undefined && ek.value !== sk.value)) {
      return Object.freeze({ ok: false, reason: 'subject_mismatch' });
    }
  }
  const tags = [...(Array.isArray(ctx.tags) ? ctx.tags : [])];
  if (actor.fearless && !tags.includes('fearless')) tags.push('fearless');
  const baseValues = {
    intelligence: Number.isFinite(actor.int) ? actor.int : 1,
    morale: Math.max(0, Math.min(1, (Number.isFinite(morale) ? morale : 100) / 100)),
    boldness: actor.fearless ? 0.95 : 0.5,
  };
  if (Number.isFinite(ctx.hunger)) baseValues.hunger = ctx.hunger;
  const family = extractFamily(ctx.family ?? ctx.spec, actor);
  let base = {
    worldId: safeWorld,
    kind: 'actor',
    id: actor.actorId,
    tags,
    values: baseValues,
    ...(family ? { family } : {}),
    ...(ctx.values !== undefined && ctx.values !== null ? { overrides: ctx.values } : {}),
  };
  let effective = hasEffective ? ctx.effective : undefined;
  if (!hasEffective && hasSelf) {
    const sk = readOwnData(ctx.self, 'key');
    if (!sk.ok) return Object.freeze({ ok: false, reason: 'invalid_self' });
    const explicitWorld = typeof ctx.worldId === 'string' && ctx.worldId.trim();
    if (!explicitWorld && typeof sk.value === 'string' && sk.value.startsWith('[')) {
      base = { key: sk.value, tags, values: baseValues, ...(family ? { family } : {}) };
    }
    effective = ctx.self;
  }
  const dsInput = { base };
  if (effective !== undefined) dsInput.effective = effective;
  if (known.length > 0) dsInput.known = known;
  if (dFrame) dsInput.frame = dFrame;
  else if (known.length > 0) dsInput.frame = toDecisionFrame(ctx.frame);
  return decisionSelf(dsInput);
}

/**
 * Builds canonical 5-key `DecisionPolicy` food-interaction candidates shared by
 * `MonsterTactics` and `CampSimulation`.
 */
export function buildFoodCandidates(item, worldId, canRoar, allyCount) {
  const isFood = item.kind === 'food';
  const isOwned = Boolean(item.owned || item.ownerId);
  const itemKey = toEntityKey(worldId, 'item', item.id) ?? item.id;
  const ownerKey = item.ownerId ? toEntityKey(worldId, 'actor', item.ownerId) : null;
  const partnerKey = item.partnerId ? toEntityKey(worldId, 'actor', item.partnerId) : null;
  const candidates = [
    {
      id: isFood ? 'contest_food' : 'grab',
      verb: isFood ? 'contest_food' : 'grab',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        food: isFood ? 1 : 0,
        owned: isOwned ? 1 : 0,
        risk: isOwned ? 0.6 : 0.1,
        active: 1,
        allyCount,
      },
    },
    {
      id: isFood ? 'yield_food' : 'yield',
      verb: isFood ? 'yield_food' : 'yield',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        food: isFood ? 1 : 0,
        owned: isOwned ? 1 : 0,
        risk: 0,
        yield: 1,
        restful: 0.8,
      },
    },
  ];
  if (isFood && (allyCount > 0 || ownerKey || partnerKey)) {
    candidates.push({
      id: 'share_food',
      verb: 'share_food',
      targetKey: partnerKey ?? ownerKey ?? itemKey,
      score: 0,
      features: {
        food: 1,
        share: 1,
        owned: isOwned ? 1 : 0,
        risk: isOwned ? 0.3 : 0.05,
        allyCount,
      },
    });
  }
  if (canRoar) {
    candidates.push({
      id: 'warn',
      verb: 'warn',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        alert: 1,
        owned: isOwned ? 1 : 0,
        risk: 0.2,
        allyCount,
      },
    });
  }
  if (isOwned || ownerKey) {
    candidates.push({
      id: 'confront',
      verb: 'confront',
      targetKey: ownerKey ?? itemKey,
      score: 0,
      features: {
        conflict: 1,
        food: isFood ? 0.6 : 0,
        owned: 1,
        risk: 0.9,
        active: 1,
        allyCount,
      },
    });
  }
  return candidates;
}

function mapFoodDecision(verb, item, reserved, decision, moveTo, context, canRoar, boldness, foodIntent, actorPos, emitCues = false) {
  const yieldActivity = emitCues && item.kind === 'food' ? 'yield_food' : 'yield';
  if (verb === 'contest_food' || verb === 'grab') {
    if (reserved) return decision('interact', ['graze', 'idle'], item.pos, item.id, { activity: 'contest_food' });
    // Unreserved contender produces an observable posture/position change without dealing unauthorized damage.
    const holderPos = foodIntent?.holderPos ?? item.ownerPos ?? null;
    if (boldness >= 0.55) {
      if (holderPos && (!actorPos || dist(actorPos, holderPos) > 0.25)) {
        const step = moveTo(holderPos, ['walk'], { activity: 'dispute' }, true);
        if (step.kind === 'move') return step;
      }
      if (canRoar) return decision('signal', ['roar'], null, null, { activity: 'dispute' });
      return decision('idle', ['idle'], null, null, { activity: 'dispute', fallbackReason: 'unreachable' });
    }
    const retreat = context.escape ?? context.home ?? null;
    if (retreat) {
      const step = moveTo(retreat, ['backstep', 'walk'], { activity: yieldActivity }, true);
      if (step.kind === 'move') return step;
    }
    return decision('idle', ['idle'], null, null, { activity: yieldActivity, fallbackReason: 'reservation_lost' });
  }
  if (verb === 'share_food') {
    // Sharing never fabricates a transfer receipt; it only signals willingness to yield or share food.
    if (reserved) return decision('interact', ['idle'], item.pos, item.id, { activity: 'offer_share' });
    const retreat = context.escape ?? context.home ?? null;
    if (retreat) {
      const step = moveTo(retreat, ['backstep', 'walk'], { activity: 'yield_food' }, true);
      if (step.kind === 'move') return step;
    }
    return decision('idle', ['idle'], null, null, { activity: 'yield_food', fallbackReason: 'no_transfer_receipt' });
  }
  if (verb === 'warn') {
    return canRoar
      ? decision('signal', ['roar'], null, null, { activity: 'warn' })
      : decision('idle', ['idle'], null, null, { activity: 'warn', fallbackReason: 'cannot_signal' });
  }
  if (verb === 'yield_food' || verb === 'yield') {
    const retreat = context.escape ?? context.home ?? null;
    return moveTo(retreat, ['backstep', 'walk'], { activity: yieldActivity }, true);
  }
  if (verb === 'confront') {
    const focus = item.ownerPos ?? foodIntent?.holderPos ?? null;
    if (focus) {
      const step = moveTo(focus, ['walk'], { activity: 'dispute' }, true);
      if (step.kind === 'move') return step;
    }
    return canRoar
      ? decision('signal', ['roar'], null, null, { activity: 'dispute' })
      : decision('idle', ['idle'], null, null, { activity: 'dispute', fallbackReason: 'cannot_signal' });
  }
  return decision('idle', ['idle']);
}

function mapDirective(directive, decision, moveTo, canRoar, emitCues = false, canGestureSignal = false) {
  const { kind, destination = null, anchorId = null } = directive;
  if (kind === 'dispatch') {
    if (emitCues && (canRoar || canGestureSignal)) {
      return decision('signal', ['idle', 'roar'], null, anchorId, { duty: 'dispatch', activity: 'dispatch' });
    }
    if (canRoar) {
      return decision('signal', ['roar'], null, anchorId, { duty: 'dispatch', activity: 'dispatch' });
    }
    return decision('idle', ['idle'], null, anchorId, {
      duty: 'dispatch',
      activity: 'dispatch',
      fallbackReason: 'cannot_signal',
    });
  }
  if (kind === 'guard_retreat') {
    if (!destination) {
      return decision('idle', ['idle'], null, anchorId, {
        duty: 'guard_retreat',
        activity: 'guard_retreat',
        fallbackReason: 'no_retreat_anchor',
      });
    }
    return moveTo(destination, ['run', 'walk', 'backstep'], {
      duty: 'guard_retreat',
      activity: 'guard_retreat',
      anchorId,
    }, true);
  }
  if (kind === 'investigate_sound' || kind === 'investigate_track') {
    if (!destination) {
      return decision('idle', ['idle'], null, anchorId, {
        duty: kind,
        activity: 'investigate',
        fallbackReason: 'unreachable',
      });
    }
    return moveTo(destination, ['prowl', 'walk'], {
      duty: kind,
      activity: 'investigate',
    }, true);
  }
  if (kind === 'hold_watch') {
    return decision('interact', ['idle'], destination, anchorId, {
      duty: 'hold_watch',
      activity: 'guard',
    });
  }
  if (kind === 'regroup') {
    if (!destination) {
      return decision('idle', ['idle'], null, anchorId, {
        duty: 'regroup',
        activity: 'regroup',
        fallbackReason: 'no_destination',
      });
    }
    return moveTo(destination, ['run', 'walk'], {
      duty: 'regroup',
      activity: 'regroup',
      anchorId,
    }, true);
  }
  return decision('idle', ['idle'], null, null, { fallbackReason: 'unknown_directive' });
}

export function assignRoles(members, observations = [], selections = null) {
  const living = members.filter(a => a.alive).sort((a, b) => a.actorId < b.actorId ? -1 : 1);
  const unused = new Set(roles);
  return Object.fromEntries(living.map(a => {
    if (!unused.size) roles.forEach(r => unused.add(r));
    const sel = selectionForActor(selections, a.actorId);
    const hasSelRole = sel && typeof sel.roleId === 'string';
    const doctrine = getSpeciesDoctrine(a.speciesId ?? a.species);
    const preferred = hasSelRole
      ? (sel.roleId !== 'none' && hasOwn(ROLE_TACTICAL_PREF, sel.roleId)
        ? ROLE_TACTICAL_PREF[sel.roleId]
        : (observations.some(o => o.kind === 'cover') || a.equippedIds.includes('bow') ? 'cover' : (doctrine?.preferredRole ?? 'flank')))
      : (a.role === 'TANK' ? 'pin' : a.role === 'CC' ? 'sapper'
        : a.role === 'HEALER' || a.role === 'SUPPORT' ? 'reinforce'
        : observations.some(o => o.kind === 'cover') || a.equippedIds.includes('bow') ? 'cover' : (doctrine?.preferredRole ?? 'flank'));
    const role = unused.has(preferred) ? preferred : unused.values().next().value;
    unused.delete(role);
    return [a.actorId, role];
  }));
}

export function decideMonster(actor, context) {
  const { frame, ready, moves, target, role, morale = 100, casualtyRatio = 0 } = context;
  const { actorId, int = 1 } = actor;
  const available = Array.isArray(actor.availableActions) ? actor.availableActions : [];
  const validClip = name => typeof name === 'string' &&
    (hasOwn(allActionNames, name) || hasOwn(SPECIES_DOCTRINE_CLIP_FALLBACKS, name)) &&
    available.includes(name);
  const pickClip = spec => {
    const list = Array.isArray(spec) ? spec : [spec];
    for (const name of list) {
      if (validClip(name)) return name;
      if (typeof name === 'string' && hasOwn(SPECIES_AUTHENTIC_CLIPS, name)) {
        const fb = SPECIES_AUTHENTIC_CLIPS[name].fallback;
        if (validClip(fb)) return fb;
      }
      if (typeof name === 'string' && hasOwn(SPECIES_DOCTRINE_CLIP_FALLBACKS, name)) {
        const fb = SPECIES_DOCTRINE_CLIP_FALLBACKS[name];
        if (validClip(fb)) return fb;
        if (hasOwn(SPECIES_AUTHENTIC_CLIPS, fb) && validClip(SPECIES_AUTHENTIC_CLIPS[fb].fallback)) {
          return SPECIES_AUTHENTIC_CLIPS[fb].fallback;
        }
      }
    }
    return validClip('idle') ? 'idle' : null;
  };
  const decision = (kind, clip, destination = null, anchorId = null, extra = null) => {
    const resolvedClip = pickClip(clip);
    const out = {
      actorId,
      kind,
      anchorId: extra && hasOwn(extra, 'anchorId') ? extra.anchorId : anchorId,
      destination: destination && point(destination),
      clip: resolvedClip,
      action: null,
      dialogue: null,
    };
    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        if (k === 'anchorId') continue;
        out[k] = v;
      }
    }
    if (resolvedClip === null && (extra || context.includeFallback || context.directive) && !out.fallbackReason) {
      out.fallbackReason = 'no_registered_clip';
    }
    return out;
  };
  const moveTo = (pos, clip = 'walk', extra = null, reportFallback = false) => {
    if (!pos) {
      const fb = reportFallback || context.includeFallback ? { ...(extra ?? {}), fallbackReason: 'no_destination' } : extra;
      return decision('idle', 'idle', null, null, fb);
    }
    if (context.reachable && !context.reachable(actorId, pos)) {
      const fb = reportFallback || context.includeFallback ? { ...(extra ?? {}), fallbackReason: 'unreachable' } : extra;
      return decision('idle', 'idle', null, null, fb);
    }
    return decision('move', clip, pos, extra?.anchorId ?? null, extra);
  };
  const emitCues = context.emitCues === true;
  const selection = context.selection ?? null;
  const isTactician = hasTag(selection, 'tactician');
  const speciesKey = actor.speciesId ?? actor.species ?? context.speciesId ?? null;
  const doctrine = context.speciesDoctrine === false
    ? null
    : getSpeciesDoctrine(speciesKey ?? (context.speciesDoctrine === true ? context.spec : null));
  const isFearless = Boolean(actor.fearless || doctrine?.fearless);
  if (!actor.alive) return decision('idle', 'death');
  if (context.hazard) return moveTo(context.escape, ['run', 'walk'], emitCues ? { activity: 'evade' } : null);
  if (context.signalling) {
    return emitCues
      ? decision('signal', ['idle', 'roar'], null, null, { activity: 'horn' })
      : decision('signal', 'roar');
  }
  const offer = context.dialogue ?? (int >= 12 && !context.parleyManaged
    ? openParley(actor, context)?.dialogue : null);
  if (offer) {
    const { lineZh, optionIds, tellZh, expiresAtMs } = offer;
    const talkExtra = emitCues
      ? { activity: isPublicGlanceTell(context.publicTell) ? 'parley_tell' : 'parley' }
      : null;
    return {
      ...decision('talk', 'idle', null, null, talkExtra),
      dialogue: { actorId, lineZh, optionIds: [...optionIds], tellZh, expiresAtMs },
    };
  }
  if (context.hold) return decision('idle', 'idle', null, null, emitCues ? { activity: 'hold' } : null);
  if (doctrine && (speciesKey !== null || context.speciesDoctrine === true)) {
    const spBehavior = evaluateSpeciesBehavior(actor, context);
    if (spBehavior) {
      const spMeta = {
        activity: spBehavior.activity,
        habit: spBehavior.habit,
        speciesDoctrine: spBehavior.doctrineId,
        behaviorId: spBehavior.behaviorId,
        reason: spBehavior.reason,
        rallyAllies: spBehavior.rallyAllies,
        triggersSplit: spBehavior.triggersSplit,
        triggersRegen: spBehavior.triggersRegen,
        regenBlockedByFire: spBehavior.regenBlockedByFire,
        aversionRetreat: spBehavior.aversionRetreat,
        moraleBreakImmune: spBehavior.moraleBreakImmune,
        knockback: spBehavior.knockback,
        disorient: spBehavior.disorient,
        bleed: spBehavior.bleed,
        parleyRansom: spBehavior.parleyRansom,
        swarmCourage: spBehavior.swarmCourage,
        frenzy: spBehavior.frenzy,
        cautious: spBehavior.cautious,
      };
      const clips = [spBehavior.clip, spBehavior.fallbackClip];
      if (spBehavior.kind === 'move') {
        if (spBehavior.destination) {
          return moveTo(spBehavior.destination, clips, spMeta, true);
        }
        return decision('move', clips, null, null, spMeta);
      }
      if (spBehavior.kind === 'combat' && target && frame && ready) {
        const move = selectMove({ actor, target, moves, ready, role: role ?? doctrine.preferredRole, ...(selection ? { selection } : {}) });
        if (move) {
          const { simMs, revision } = frame;
          return {
            ...decision('combat', clips, null, null, spMeta),
            action: {
              commandId: JSON.stringify(['camp', actorId, frame.tick, simMs]),
              actorId,
              skillId: move.skillId,
              targetIds: [target.actorId],
              targetPoint: null,
              simMs,
              priority: spBehavior.priority,
              expectedRevision: revision,
            },
          };
        }
      }
      return decision(spBehavior.kind, clips, spBehavior.destination, null, spMeta);
    }
  }
  let stance = role;
  if (!isFearless && int <= 5 && morale < 25) {
    if ((context.nestDistanceM ?? Infinity) >= 12 && context.escape) {
      const flee = moveTo(context.escape, actor.hpRatio < 0.25 ? ['walk'] : ['run', 'walk']);
      if (flee.kind === 'move') return flee;
    }
    stance = 'cornered';
    if (!target) return decision('idle', 'roar');
  }
  if (int >= 6 && int <= 11 && ((!isFearless && morale < 30) || (!doctrine?.fearless && casualtyRatio >= 0.4))) {
    return moveTo(context.regroup ?? context.home, ['run', 'walk']);
  }
  const canRoar = validClip('roar') &&
    (!actor.brokenParts || !actor.brokenParts.includes('throat')) && !actor.silenced;
  const usePolicy = Boolean(
    Array.isArray(context.candidates) ||
    Array.isArray(context.targets) ||
    context.socialTarget ||
    context.foodIntent ||
    context.self ||
    context.effective ||
    context.values ||
    (Array.isArray(context.known) && context.known.length > 0) ||
    (context.item && (context.item.owned || context.item.ownerId || context.item.contested))
  );
  const worldId = context.worldId ?? frame?.worldId ?? 'local';
  const dFrame = usePolicy ? toDecisionFrame(frame) : null;
  const known = usePolicy && Array.isArray(context.known) ? context.known : [];
  const self = usePolicy ? resolveMonsterSelf(actor, context, worldId, morale, dFrame) : null;
  if (usePolicy && (!self || self.ok === false)) {
    return {
      ...decision('idle', 'idle'),
      intent: null,
      fallbackReason: self?.reason ?? 'invalid_self',
    };
  }
  const allyCount = Number.isFinite(context.allyCount) ? Math.max(0, context.allyCount) : 0;
  const boldness = self?.values?.boldness ?? (actor.fearless ? 0.95 : 0.5);

  const selectIntent = typeof context.chooseIntent === 'function' ? context.chooseIntent : chooseIntent;

  if (usePolicy && Array.isArray(context.candidates)) {
    const chosen = selectIntent({ self, known, candidates: context.candidates, frame: dFrame, roll: context.roll });
    if (!chosen || chosen.ok === false) {
      return {
        ...decision('idle', 'idle'),
        intent: null,
        fallbackReason: chosen?.reason ?? 'no_viable_candidate',
      };
    }
    const orig = context.candidates.find(c => c.id === chosen.id);
    if (!orig) return { ...decision('idle', 'idle'), intent: null, fallbackReason: 'no_viable_candidate' };
    const base = ['warn', 'alert', 'signal'].includes(orig.verb) && canRoar
      ? decision('signal', 'roar')
      : decision('idle', 'idle');
    return { ...base, intent: wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons) };
  }
  if (context.foodIntent && context.foodIntent.chosen && context.foodIntent.candidate && context.foodIntent.item) {
    const { chosen, candidate, item, reserved } = context.foodIntent;
    const base = mapFoodDecision(
      candidate.verb, item, reserved !== false, decision, moveTo, context, canRoar, boldness, context.foodIntent, actor.pos, emitCues,
    );
    return { ...base, intent: wrapIntent(chosen.id, candidate.verb, candidate.targetKey, chosen.reasons) };
  }
  if (context.item) {
    if (usePolicy && (context.item.kind === 'food' || context.item.owned || context.item.ownerId || context.item.contested)) {
      const candidates = buildFoodCandidates(context.item, worldId, canRoar, allyCount);
      const chosen = selectIntent({ self, known, candidates, frame: dFrame, roll: context.roll });
      if (chosen && chosen.ok !== false) {
        const orig = candidates.find(c => c.id === chosen.id);
        if (orig) {
          const base = mapFoodDecision(orig.verb, context.item, true, decision, moveTo, context, canRoar, boldness, null, actor.pos, emitCues);
          return { ...base, intent: wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons) };
        }
      }
    }
    return decision('interact', 'idle', context.item.pos, context.item.id);
  }
  if (usePolicy && (Array.isArray(context.targets) || (target && context.includeTactics))) {
    const rawTargets = Array.isArray(context.targets) ? context.targets : [target];
    const visible = rawTargets.filter(t => t && typeof t.actorId === 'string' && t.actorId.trim() &&
      t.alive !== false && t.visible !== false && !t.occlusion && !t.occluded && !t.hidden &&
      t.sightEvidence !== false && t.sightStatus !== 'unverified' && t.sightStatus !== 'probe_failed' && t.pos);
    const candidates = [];
    const byId = new Map();
    for (let i = 0; i < visible.length; i += 1) {
      const t = visible[i];
      const tKey = toEntityKey(worldId, 'actor', t.actorId);
      if (!tKey) continue;
      const move = selectMove({ actor, target: t, moves, ready, role: stance, ...(selection ? { selection } : {}) });
      const d = actor.pos ? dist(actor.pos, t.pos) : 0;
      const extra = t.features && typeof t.features === 'object' ? t.features : {};
      const features = {
        conflict: 1,
        distance: d,
        power: Number.isFinite(t.power) ? t.power : 0.5,
        weakness: Number.isFinite(t.weakness) ? t.weakness : (Number.isFinite(t.hpRatio) ? Math.max(0, 1 - t.hpRatio) : 0),
        healer: t.healer ? 1 : 0,
        caster: t.caster ? 1 : 0,
        priorityTarget: Number.isFinite(t.priorityTarget) ? t.priorityTarget : 0,
        lookahead: Number.isFinite(t.lookahead) ? t.lookahead : 0,
        counterRisk: Number.isFinite(t.counterRisk) ? t.counterRisk : 0,
        ...extra,
      };
      if (move) {
        const cid = `attack:${t.actorId}`;
        if (!byId.has(cid)) {
          candidates.push({ id: cid, verb: 'attack', targetKey: tKey, score: 2 + (t.score ?? 0) + (move.score ?? 0), features });
          byId.set(cid, { kind: 'attack', target: t, move });
        }
      } else if (selection?.roleId !== 'archer' && t.reachable !== false && (!context.reachable || context.reachable(actorId, t.pos))) {
        const cid = `approach:${t.actorId}`;
        if (!byId.has(cid)) {
          candidates.push({ id: cid, verb: 'confront', targetKey: tKey, score: (t.score ?? 0), features });
          byId.set(cid, { kind: 'approach', target: t });
        }
      }
    }
    const primaryKey = visible[0] ? toEntityKey(worldId, 'actor', visible[0].actorId) : null;
    if (context.includeTactics) {
      if (!actor.fearless && context.escape && (!context.reachable || context.reachable(actorId, context.escape))) {
        candidates.push({ id: 'retreat', verb: 'retreat', targetKey: primaryKey, score: 0, features: { yield: 1, restful: 0.5 } });
        byId.set('retreat', { kind: 'retreat' });
      }
      if (context.regroup && (!context.reachable || context.reachable(actorId, context.regroup))) {
        candidates.push({ id: 'regroup', verb: 'flank', targetKey: primaryKey, score: 0, features: { conflict: 1, coordination: 1, allyCount: Math.max(1, allyCount) } });
        byId.set('regroup', { kind: 'regroup' });
      }
      if (canRoar) {
        candidates.push({ id: 'warn', verb: 'warn', targetKey: primaryKey, score: 0, features: { alert: 1, allyCount: Math.max(1, allyCount) } });
        byId.set('warn', { kind: 'warn' });
      }
    }
    const chosen = selectIntent({ self, known, candidates, frame: dFrame, roll: context.roll });
    if (!chosen || chosen.ok === false) {
      return {
        ...decision('idle', 'idle'),
        intent: null,
        fallbackReason: chosen?.reason ?? 'no_viable_candidate',
      };
    }
    const orig = candidates.find(c => c.id === chosen.id);
    const meta = byId.get(chosen.id);
    if (!orig || !meta) return { ...decision('idle', 'idle'), intent: null, fallbackReason: 'no_viable_candidate' };
    const intent = wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons);
    if (meta.kind === 'attack') {
      const { simMs, revision } = frame;
      return {
        ...decision('combat', meta.move.clip),
        action: {
          commandId: JSON.stringify(['camp', actorId, frame.tick, simMs]), actorId,
          skillId: meta.move.skillId, targetIds: [meta.target.actorId], targetPoint: null,
          simMs, priority: stance === 'cornered' ? 90 : 70, expectedRevision: revision,
        },
        intent,
      };
    }
    if (meta.kind === 'approach') return { ...moveTo(meta.target.pos), intent };
    if (meta.kind === 'retreat') return { ...moveTo(context.escape, actor.hpRatio < 0.25 ? ['walk'] : ['run', 'walk']), intent };
    if (meta.kind === 'regroup') return { ...moveTo(context.regroup, ['run', 'walk']), intent };
    if (meta.kind === 'warn') return { ...decision('signal', 'roar'), intent };
  }
  if (target) {
    const move = selectMove({ actor, target, moves, ready, role: stance, ...(selection ? { selection } : {}) });
    if (move) {
      const { simMs, revision } = frame;
      return { ...decision('combat', move.clip), action: {
        commandId: JSON.stringify(['camp', actorId, frame.tick, simMs]), actorId,
        skillId: move.skillId, targetIds: [target.actorId], targetPoint: null,
        simMs, priority: stance === 'cornered' ? 90 : 70, expectedRevision: revision,
      } };
    }
    if (stance === 'cornered') return decision('idle', 'roar');
    if (selection?.roleId === 'archer') {
      return moveTo(context.positions?.cover ?? context.escape ?? null, ['backstep', 'walk'],
        emitCues ? { activity: 'hold' } : null, Boolean(emitCues));
    }
    const position = (int >= 6 || isTactician) ? context.positions?.[role] : null;
    return moveTo(position ?? target.pos);
  }
  if (context.directive && typeof context.directive === 'object') {
    const canGestureSignal = validClip('idle') && !actor.silenced &&
      (!actor.brokenParts || !actor.brokenParts.includes('throat'));
    return mapDirective(context.directive, decision, moveTo, canRoar, emitCues, canGestureSignal);
  }
  if (usePolicy && context.socialTarget && context.socialTarget.key) {
    const sKey = context.socialTarget.key;
    const candidates = [
      { id: 'cooperate', verb: 'cooperate', targetKey: sKey, score: 0, features: { share: 1, allyCount: Math.max(1, allyCount) } },
      { id: 'yield', verb: 'yield', targetKey: sKey, score: 0, features: { yield: 1 } },
      { id: 'confront', verb: 'confront', targetKey: sKey, score: 0, features: { conflict: 1, risk: 0.7 } },
    ];
    if (canRoar) {
      candidates.push({ id: 'warn', verb: 'warn', targetKey: sKey, score: 0, features: { alert: 1, allyCount: Math.max(1, allyCount) } });
    }
    const chosen = selectIntent({ self, known, candidates, frame: dFrame, roll: context.roll });
    if (chosen && chosen.ok !== false) {
      const orig = candidates.find(c => c.id === chosen.id);
      if (orig) {
        const intent = wrapIntent(chosen.id, orig.verb, orig.targetKey, chosen.reasons);
        if (orig.verb === 'cooperate') {
          return {
            ...decision('interact', 'idle', context.socialTarget.pos ?? null, context.socialTarget.actorId ?? null, { activity: 'cooperate' }),
            intent,
          };
        }
        if (orig.verb === 'yield') {
          const base = moveTo(context.escape ?? context.home ?? null, ['backstep', 'walk'], { activity: 'yield' }, true);
          return { ...base, intent };
        }
        if (orig.verb === 'warn') {
          return { ...decision('signal', canRoar ? 'roar' : 'idle', null, null, { activity: 'warn' }), intent };
        }
        if (orig.verb === 'confront') {
          const base = context.socialTarget.pos
            ? moveTo(context.socialTarget.pos, ['walk'], { activity: 'dispute' }, true)
            : decision('signal', canRoar ? 'roar' : 'idle', null, null, { activity: 'dispute' });
          return { ...base, intent };
        }
      }
    }
  }
  if (context.lastKnown) {
    return moveTo(
      context.lastKnown,
      context.curious ? ['prowl', 'walk'] : ['walk'],
      emitCues ? { activity: context.curious ? 'investigate' : 'investigate_sound' } : null,
      Boolean(usePolicy),
    );
  }
  if (context.returning) return moveTo(context.home, ['walk'], emitCues ? { activity: 'return' } : null);
  const { schedule, anchor } = context;
  if (!anchor || !schedule) return decision('idle', 'idle');
  const moving = ['walk', 'swim', 'prowl', 'run'].includes(schedule.clip);
  return decision(moving ? 'move' : 'interact', schedule.clip, anchor.pos, anchor.id,
    emitCues && schedule.activity ? { activity: schedule.activity } : null);
}
