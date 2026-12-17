import { families } from '../ai/ecology/FamilyCatalog.js';
import { WildPopulation } from '../ai/ecology/families/WildPopulation.js';
import { wildDefinitions } from '../ai/ecology/families/WildFamilies.js';
import { AnimalBonds } from '../ai/ecology/families/AnimalBonds.js';
import { planCampDuties } from '../ai/ecology/families/CampDuties.js';
import { FamilyVisuals } from '../core/creature_motion/FamilyVisuals.js';
import { declaredLooks } from '../core/creature_motion/FamilyCoverage.js';
import { compileBodyBindings, sortBodyGaps } from '../core/creature_motion/BodyBindings.js';
import { familyBindings } from '../core/creature_motion/FamilyBindings.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CUE_PHASES = new Set(['enter', 'hold', 'exit']);
const SOCIAL_ROLES = new Set(['speaker', 'listener']);
const CUE_ENTER_MS = 200;
const CUE_EXIT_MS = 250;
const EMPTY_CUES = Object.freeze([]);
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const isSafeKey = value => typeof value === 'string' && value.length > 0 && value.trim().length > 0 && !DANGEROUS_KEYS.has(value.trim());
const trimSafe = value => (isSafeKey(value) ? value.trim() : null);

let cachedDefaultBodyBindings = null;
function getDefaultBodyBindings() {
  cachedDefaultBodyBindings ??= compileBodyBindings(familyBindings);
  return cachedDefaultBodyBindings;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  for (const key of DANGEROUS_KEYS) if (hasOwn(value, key)) return false;
  return true;
}

function readOwnData(obj, key) {
  if (!isPlainRecord(obj) || DANGEROUS_KEYS.has(key)) return { ok: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, value: undefined };
  if (!hasOwn(desc, 'value')) return { ok: false, value: undefined };
  return { ok: true, value: desc.value };
}

function computeCuePhase(simMs, startSimMs, endSimMs) {
  if (simMs === null || !Number.isFinite(simMs)) return 'hold';
  const elapsed = Math.max(0, simMs - startSimMs);
  if (endSimMs !== null && Number.isFinite(endSimMs)) {
    const duration = Math.max(1, endSimMs - startSimMs);
    const edge = Math.min(CUE_ENTER_MS, duration * 0.2);
    const exitEdge = Math.min(CUE_EXIT_MS, duration * 0.2);
    if (elapsed < edge) return 'enter';
    if (simMs >= endSimMs - exitEdge) return 'exit';
    return 'hold';
  }
  return elapsed < CUE_ENTER_MS ? 'enter' : 'hold';
}

function resolveExpansion(ports) {
  const legacy = { wildProfiles: families.wild, wildDefs: undefined, campSpecies: families.camps };
  if (!ports || ports.growth?.expansion === false) return legacy;
  const raw = ports.familyExpansion;
  if (raw === undefined || raw === null || raw === false) return legacy;
  if (raw === true) {
    return {
      wildProfiles: Object.freeze({ ...families.wild, ...families.expansion.wild }),
      wildDefs: [...wildDefinitions, ...families.expansion.wildDefinitions],
      campSpecies: Object.freeze({ ...families.camps, ...families.expansion.camps }),
    };
  }
  if (!isPlainRecord(raw)) throw TypeError('Invalid familyExpansion');
  const enabledF = readOwnData(raw, 'enabled');
  const wildF = readOwnData(raw, 'wild');
  const profilesF = readOwnData(raw, 'profiles');
  const wildDefsF = readOwnData(raw, 'wildDefinitions');
  const defsF = readOwnData(raw, 'definitions');
  const campsF = readOwnData(raw, 'camps');
  if (!enabledF.ok || !wildF.ok || !profilesF.ok || !wildDefsF.ok || !defsF.ok || !campsF.ok) {
    throw TypeError('Invalid familyExpansion accessor');
  }
  if (enabledF.value === false) return legacy;
  const extraWild = wildF.value !== undefined ? wildF.value : profilesF.value;
  if (extraWild !== undefined && extraWild !== null && !isPlainRecord(extraWild)) {
    throw TypeError('Invalid familyExpansion wild profiles');
  }
  const extraDefs = wildDefsF.value !== undefined ? wildDefsF.value : defsF.value;
  if (extraDefs !== undefined && extraDefs !== null && !Array.isArray(extraDefs)) {
    throw TypeError('Invalid familyExpansion definitions');
  }
  const extraCamps = campsF.value;
  if (extraCamps !== undefined && extraCamps !== null && !isPlainRecord(extraCamps)) {
    throw TypeError('Invalid familyExpansion camp profiles');
  }
  const wildProfiles = extraWild ? Object.freeze({ ...families.wild, ...extraWild }) : families.wild;
  let wildDefs;
  if (Array.isArray(extraDefs)) {
    const extraKeys = new Set();
    for (const row of extraDefs) {
      const key = trimSafe(row?.key);
      if (key) extraKeys.add(key);
    }
    wildDefs = [...wildDefinitions.filter(row => !extraKeys.has(row.key)), ...extraDefs];
  }
  let campSpecies = families.camps;
  if (extraCamps) {
    campSpecies = Object.freeze({ ...families.camps, ...extraCamps });
  } else if (wildF.value === undefined && isPlainRecord(profilesF.value)) {
    const merged = { ...families.camps };
    for (const [key, spec] of Object.entries(profilesF.value)) {
      if (isSafeKey(key) && spec?.family?.social === 'camp') merged[key] = spec;
    }
    campSpecies = Object.freeze(merged);
  }
  return { wildProfiles, wildDefs, campSpecies };
}

function parseAttentionCue(rawCue, actorId, simMs, prevCueStarts) {
  if (!isPlainRecord(rawCue)) return null;
  const srcF = readOwnData(rawCue, 'sourceId');
  const startF = readOwnData(rawCue, 'startSimMs');
  const endF = readOwnData(rawCue, 'endSimMs');
  const anchorF = readOwnData(rawCue, 'anchorId');
  const targetF = readOwnData(rawCue, 'targetId');
  const phaseF = readOwnData(rawCue, 'phase');
  const primF = readOwnData(rawCue, 'primitive');
  const roleF = readOwnData(rawCue, 'socialRole');
  const pubF = readOwnData(rawCue, 'isPublic');
  const pubEvF = readOwnData(rawCue, 'publicEvidence');
  const tellF = readOwnData(rawCue, 'tellKind');
  const intF = readOwnData(rawCue, 'interrupted');
  const canF = readOwnData(rawCue, 'cancelled');
  if (!srcF.ok || !startF.ok || !endF.ok || !anchorF.ok || !targetF.ok || !phaseF.ok ||
      !primF.ok || !roleF.ok || !pubF.ok || !pubEvF.ok || !tellF.ok || !intF.ok || !canF.ok) {
    return null;
  }
  const sourceId = trimSafe(srcF.value);
  if (!sourceId) return null;
  const dedupeKey = JSON.stringify([actorId, sourceId]);
  if (intF.value === true || canF.value === true) {
    return { kind: 'cancelled', dedupeKey };
  }
  let rawStart = null;
  if (startF.value !== undefined && startF.value !== null) {
    if (typeof startF.value !== 'number' || !Number.isFinite(startF.value) || startF.value < 0) return null;
    rawStart = startF.value;
  }
  const startSimMs = prevCueStarts.has(dedupeKey)
    ? prevCueStarts.get(dedupeKey)
    : (rawStart !== null ? rawStart : (simMs !== null ? simMs : 0));
  let endSimMs = null;
  if (endF.value !== undefined && endF.value !== null) {
    if (typeof endF.value !== 'number' || !Number.isFinite(endF.value) || endF.value < startSimMs) return null;
    endSimMs = endF.value;
  }
  if (endSimMs !== null && simMs !== null && simMs >= endSimMs) {
    return { kind: 'expired', dedupeKey };
  }
  let phase;
  if (phaseF.value !== undefined && phaseF.value !== null) {
    if (typeof phaseF.value !== 'string' || !CUE_PHASES.has(phaseF.value)) return null;
    phase = phaseF.value;
  } else {
    phase = computeCuePhase(simMs, startSimMs, endSimMs);
  }
  const anchorId = anchorF.value === undefined || anchorF.value === null ? null : trimSafe(anchorF.value);
  if (anchorF.value !== undefined && anchorF.value !== null && anchorId === null) return null;
  const targetId = targetF.value === undefined || targetF.value === null ? null : trimSafe(targetF.value);
  if (targetF.value !== undefined && targetF.value !== null && targetId === null) return null;
  const primitive = primF.value === undefined || primF.value === null ? null : trimSafe(primF.value);
  if (primF.value !== undefined && primF.value !== null && primitive === null) return null;
  const socialRole = typeof roleF.value === 'string' && SOCIAL_ROLES.has(roleF.value) ? roleF.value : null;
  const hasIsPublic = typeof pubF.value === 'boolean';
  const hasPubEv = typeof pubEvF.value === 'boolean';
  const isPublic = pubF.value === true || pubEvF.value === true;
  const tellKind = isPublic ? trimSafe(tellF.value) : null;
  const cue = {
    sourceId,
    startSimMs,
    endSimMs,
    anchorId,
    targetId,
    phase,
    ...(primitive ? { primitive } : {}),
    ...(socialRole ? { socialRole } : {}),
    ...(hasIsPublic ? { isPublic: pubF.value } : {}),
    ...(hasPubEv ? { publicEvidence: pubEvF.value } : {}),
    ...(tellKind ? { tellKind } : {}),
  };
  return { kind: 'cue', dedupeKey, startSimMs, cue: Object.freeze(cue) };
}

function dropActorKeys(mapOrSet, actorId) {
  const prefix = '[' + JSON.stringify(actorId) + ',';
  for (const key of mapOrSet.keys()) {
    if (key.startsWith(prefix)) mapOrSet.delete(key);
  }
}

// Positions, care decisions and site rosters enter from the authority only.
// A reference illustration on a world card does not certify a fitted rig.
export class FamilyRuntime {
  #seenSources = new Set();
  #cueStarts = new Map();
  #prevCueStarts = new Map();
  #lastAppearance = new Map();

  constructor(ports, roll) {
    this.ports = ports;
    this.roll = roll;
    this.attention = new Map();
    this.attentionCues = new Map();
    this.attentionTick = -1;
    this.attentionSimMs = null;
    this.cuesEnabled = Boolean(ports?.cues === true || ports?.motion === true || ports?.growth?.motion === true);
    const { wildProfiles, wildDefs, campSpecies } = resolveExpansion(ports);
    this.campSpecies = campSpecies;
    this.wild = new WildPopulation({
      profiles: wildProfiles,
      ...(wildDefs !== undefined ? { definitions: wildDefs } : {}),
      roll,
      worldId: ports.worldId,
      reachable: ports.wildReachable ?? (() => false),
      observe: ports.observeWild,
      effective: ports.effective ?? null,
      sightProbe: ports.sightProbe ?? null,
      chooseIntent: typeof ports.chooseIntent === 'function' ? ports.chooseIntent : null,
      domainId: ports.domainId,
      floorId: ports.floorId,
    });
    // Initial authoring data only. A restored population owns its resident IDs
    // and must not be repopulated on each tick or when a depleted site reloads.
    for (const { site, roster } of ports.wildSites ?? []) this.wild.mount(site, roster);
    this.bonds = new AnimalBonds({
      profiles: families.domestic,
      roll,
      canReach: ports.animalReachable ?? (() => false),
      canCare: ports.canCare ?? (() => false),
      cues: this.cuesEnabled,
    });
    this.bodyBindings = ports.bodyBindings && typeof ports.bodyBindings.resolve === 'function'
      ? ports.bodyBindings
      : Array.isArray(ports.bodyBindings)
        ? compileBodyBindings(ports.bodyBindings)
        : getDefaultBodyBindings();
    this.gaps = sortBodyGaps([]);
    this.installVisuals(ports.familyEntries ?? [], ports.familyChannels);
  }

  installVisuals(entries, channels) {
    const ports = this.ports;
    const list = Array.isArray(entries) ? entries : [];
    const models = [], gaps = [], seen = new Set();
    for (const entry of list) {
      if (!entry || typeof entry !== 'object') {
        gaps.push({ scope: 'entry', target: null, reason: 'invalid_entry', detail: 'family entry must be an object' });
        continue;
      }
      const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : null;
      if (id && seen.has(id)) {
        gaps.push({ scope: 'entry', target: id, reason: 'duplicate_entry', detail: `duplicate family entry ${id} ignored` });
        continue;
      }
      if (id) seen.add(id);
      if (typeof entry.createInstance !== 'function') {
        gaps.push({
          scope: 'entry',
          target: id,
          reason: 'missing_create_instance',
          detail: 'entry lacks createInstance; use buildVisual only and skip bulk pack load',
        });
      }
      if (typeof entry.buildVisual !== 'function') {
        gaps.push({ scope: 'entry', target: id, reason: 'missing_build_visual', detail: 'entry lacks buildVisual factory' });
        continue;
      }
      const familyId = entry.creatureFamily?.id;
      const spec = typeof familyId === 'string' && hasOwn(families.byCard, familyId) ? families.byCard[familyId] : null;
      if (!spec) {
        gaps.push({ scope: 'entry', target: id, reason: 'unknown_family', detail: `unknown creatureFamily ${String(familyId)}` });
        continue;
      }
      try {
        models.push({ entry, matches: declaredLooks(spec, entry) });
      } catch (error) {
        gaps.push({ scope: 'entry', target: id, reason: 'invalid_family_looks', detail: error.message });
      }
    }
    this.gaps = sortBodyGaps(gaps);
    this.visuals = new FamilyVisuals({
      resolveEntry: ports.resolveFamily ?? (look => models.find(m => m.matches(look))?.entry),
      activityFor: id => this.attention.get(id),
      cueFor: id => this.attentionFor(id),
      wear: ports.fitCreature,
      channels,
      bodyBindings: this.bodyBindings,
    });
    this.hasModels = Boolean(models.length || ports.resolveFamily);
  }

  duties(roster, frame, reachable, options) {
    if (!roster || !Array.isArray(roster.appearances) || !roster.appearances.length) return [];
    const species = this.campSpecies;
    let firstSpec = null;
    for (const row of roster.appearances) {
      const sid = row?.speciesId;
      if (typeof sid === 'string' && hasOwn(species, sid)) {
        firstSpec = species[sid];
        break;
      }
    }
    const specFor = (actor, look) => {
      const sid = look?.speciesId ?? actor?.speciesId;
      return typeof sid === 'string' && hasOwn(species, sid) ? species[sid] : null;
    };
    const opts = isPlainRecord(options) ? options : null;
    return planCampDuties({
      ...(firstSpec ? { spec: firstSpec } : {}),
      species,
      specFor,
      roster,
      frame: { ...frame, reachable },
      anchors: roster.spawn?.anchors ?? [],
      roll: this.roll,
      ...(opts?.observations !== undefined ? { observations: opts.observations } : {}),
      ...(opts?.selections !== undefined ? { selections: opts.selections } : {}),
      ...(opts?.residency !== undefined ? { residency: opts.residency } : {}),
    });
  }

  visual(appearance, lod, selection) {
    if (!appearance || typeof appearance !== 'object') return null;
    const spec = typeof appearance.speciesId === 'string' && hasOwn(families.profiles, appearance.speciesId)
      ? families.profiles[appearance.speciesId]
      : null;
    if (!this.hasModels || !spec) return null;
    const actorId = trimSafe(appearance.actorId);
    const selSig = selection && typeof selection === 'object'
      ? `${String(selection.form ?? '')}:${String(selection.regional ?? '')}:${String(selection.roleId ?? '')}`
      : '';
    const sig = actorId ? `${appearance.speciesId}:${String(appearance.appearanceHash ?? '')}:${selSig}` : null;
    if (actorId) {
      const prevSig = this.#lastAppearance.get(actorId);
      if (prevSig !== undefined && prevSig !== sig) this.clearAttention(actorId);
    }
    try {
      const view = this.visuals.mount(spec, appearance, lod, selection);
      if (actorId) this.#lastAppearance.set(actorId, sig);
      return view;
    } catch (error) {
      this.ports.onFamilyGap?.(appearance.actorId, error.message, {
        reason: error?.reason ?? error?.cause?.reason ?? 'mount_failed',
        ...(error?.requested !== undefined ? { requested: error.requested } : {}),
        ...(error?.actual !== undefined ? { actual: error.actual } : {}),
      });
      return null;
    }
  }

  attentionFor(actorId) {
    const id = trimSafe(actorId);
    return id ? (this.attentionCues.get(id) ?? null) : null;
  }

  clearAttention(actorId) {
    if (actorId === undefined) {
      this.attention.clear();
      this.attentionCues.clear();
      this.#seenSources.clear();
      this.#cueStarts.clear();
      this.#prevCueStarts.clear();
      return;
    }
    const id = trimSafe(actorId);
    if (!id) return;
    this.attention.delete(id);
    this.attentionCues.delete(id);
    dropActorKeys(this.#seenSources, id);
    dropActorKeys(this.#cueStarts, id);
    dropActorKeys(this.#prevCueStarts, id);
  }

  noteAttention(frame, decisions) {
    if (!Array.isArray(decisions) || !frame || typeof frame !== 'object') return;
    if (frame.paused === true || !(frame.dtMs > 0)) return;
    const tick = frame.tick;
    if (!Number.isSafeInteger(tick) || tick < 0) return;
    const simMs = typeof frame.simMs === 'number' && Number.isFinite(frame.simMs) && frame.simMs >= 0
      ? frame.simMs
      : null;
    if (tick > this.attentionTick) {
      this.#prevCueStarts = this.#cueStarts;
      this.#cueStarts = new Map();
      this.attentionTick = tick;
      this.attentionSimMs = simMs;
      this.attention.clear();
      this.attentionCues.clear();
      this.#seenSources.clear();
    } else if (tick < this.attentionTick) {
      return;
    } else if (simMs !== null && this.attentionSimMs === null) {
      this.attentionSimMs = simMs;
    }
    const activeSimMs = this.attentionSimMs;
    for (const row of decisions) {
      if (!row || typeof row !== 'object') continue;
      const actorId = trimSafe(row.actorId);
      if (!actorId) continue;
      const clip = trimSafe(row.clip);
      const activity = trimSafe(row.activity);
      if (clip === 'death' || row.alive === false || row.interrupted === true) {
        this.clearAttention(actorId);
        continue;
      }
      if (clip === 'idle' && (activity === 'guard' || activity === 'listen')) {
        this.attention.set(actorId, activity);
      }
      const prev = this.attentionCues.get(actorId) ?? null;
      let nextCues = prev ? [...prev.cues] : [];
      let cueAdded = false;
      if (row.cue !== undefined && row.cue !== null) {
        const parsed = parseAttentionCue(row.cue, actorId, activeSimMs, this.#prevCueStarts);
        if (parsed && !this.#seenSources.has(parsed.dedupeKey)) {
          this.#seenSources.add(parsed.dedupeKey);
          if (parsed.kind === 'cue') {
            this.#cueStarts.set(parsed.dedupeKey, parsed.startSimMs);
            nextCues.push(parsed.cue);
            cueAdded = true;
          } else {
            this.#cueStarts.delete(parsed.dedupeKey);
            this.#prevCueStarts.delete(parsed.dedupeKey);
          }
        }
      }
      const nextActivity = prev?.activity ?? activity;
      const nextClip = prev?.clip ?? clip;
      if (nextActivity !== null || nextClip !== null || nextCues.length > 0) {
        if (!prev || cueAdded || prev.activity !== nextActivity || prev.clip !== nextClip) {
          const frozenCues = nextCues.length ? Object.freeze(nextCues) : EMPTY_CUES;
          this.attentionCues.set(actorId, Object.freeze({
            actorId,
            activity: nextActivity,
            clip: nextClip,
            cues: frozenCues,
            cue: frozenCues[0] ?? null,
            nowSimMs: activeSimMs,
            tick,
          }));
        }
      }
    }
  }

  step(frame, players) {
    if (frame?.paused === true || frame?.authority === 'guest') {
      return { wild: { decisions: [], appearances: [], events: [] }, domestic: { decisions: [], events: [] } };
    }
    const wild = this.wild.step({ ...frame, players }, this.ports.wildFacts?.(frame) ?? []);
    const domestic = this.bonds.step(frame, [...players, ...(this.ports.domesticActors?.(frame) ?? [])]);
    // Guard and listen share a legacy idle slot. Keep their visual intent
    // for this tick only. It grants no senses, actions or persistent state.
    this.noteAttention(frame, wild.decisions);
    this.noteAttention(frame, domestic.decisions);
    this.ports.onPopulation?.({ wild, domestic });
    return { wild, domestic };
  }

  actorPosition(actorId) { return this.wild.actorPosition(actorId); }

  hasWildActor(actorId) { return this.wild.hasActor(actorId); }

  listActors(query) { return this.wild.listActors(query); }

  drainForageCandidates() { return this.wild.drainForageCandidates(); }

  applyForageFeedback(feedback) { return this.wild.applyForageFeedback(feedback); }

  serialize() { return { version: 1, wild: this.wild.serialize(), domestic: this.bonds.serialize() }; }

  restore(save) {
    if (save?.version !== 1) throw Error('Invalid population version');
    const prev = this.wild.serialize();
    this.wild.restore(save.wild);
    try { this.bonds.restore(save.domestic); }
    catch (error) { this.wild.restore(prev); throw error; }
    this.clearAttention();
    this.#lastAppearance.clear();
    this.attentionTick = -1;
    this.attentionSimMs = null;
  }

  dispose() {
    this.clearAttention();
    this.#lastAppearance.clear();
    this.attentionTick = -1;
    this.attentionSimMs = null;
    this.bonds.dispose();
    this.wild.dispose();
  }
}
