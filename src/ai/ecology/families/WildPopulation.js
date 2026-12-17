import { sourcesFor } from '../../../domain/world/WorldSources.js';
import { CANONICAL_DAY_PHASES } from '../../../time/CalendarRules.js';
import { cadenceHz } from '../CampPerception.js';
import { familyLook } from '../FamilyProfile.js';
import { scheduleAt } from '../SpeciesEcology.js';
import { appearance } from '../VariantSpawner.js';
import { wildDefinitions } from './WildFamilies.js';
import { decisionSelf } from '../../ActorDisposition.js';
import {
  chooseIntent,
  deriveFactMemoryUpdates,
  normalizeKnownList,
  pruneKnownFacts,
  recordKnownFact,
  resolveFrameGameSec,
  toDecisionFrame,
  toEntityKey,
  validateActorValues,
} from '../../DecisionPolicy.js';
import { isForageVerb, parseSiteSubjectKey } from '../ForageRequests.js';

const WILD_SOCIALS = new Set(['pack', 'herd', 'solitary', 'colony']);
const RELATIONS = new Set(['hostile', 'neutral', 'friendly']);
const LEGACY_PACK_SHARE = new Set(['wolf', 'deer', 'wild_boar', 'sparrow', 'brook_fish']);
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byActor = (a, b) => compare(a.actorId, b.actorId);
const id = x => typeof x === 'string' && !!x.trim();
const count = x => Number.isSafeInteger(x) && x >= 0;
const ids = xs => Array.isArray(xs) && new Set(xs).size === xs.length && xs.every(id);
const validPoint = p => p && [p.x, p.y, p.z].every(Number.isFinite);
const point = ({ x, y, z }) => ({ x, y, z });
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const inside = (site, pos) => validPoint(pos) && distance(site.center, pos) <= site.radiusM;
const water = a => a.water !== false && ['water', 'current', 'shallows', 'deep_water'].includes(a.kind);
const at = (pos, anchor) => distance(pos, anchor.pos) <= 0.35;
const inWater = (site, pos) => site.anchors.some(a => a.active && a.slots && water(a) && at(pos, a));
const empty = () => ({ decisions: [], appearances: [], events: [] });
const FORAGE_GRANT_TTL_SEC = 600;
const FORAGE_REJECT_TTL_SEC = 300;
const FORAGE_MEMORY_REASONS = new Set([
  'denied', 'unauthorized', 'no_access', 'forbidden', 'unsupported', 'unbound', 'unbound_source',
  'depleted', 'already_claimed', 'already_committed', 'not_ready', 'missing_source',
  'no_matching_source', 'unavailable',
]);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DEFAULT_LIST_LIMIT = 16;
const MAX_LIST_LIMIT = 64;
const DEFAULT_LIST_RADIUS_M = 48;
const MAX_LIST_RADIUS_M = 140;
const EMPTY_LIST = Object.freeze([]);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const cleanZero = v => (v === 0 ? 0 : v);

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) return { ok: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, value: undefined };
  return { ok: true, value: desc.value };
}

function readListQuery(raw, defaultDomainId, defaultFloorId) {
  const input = raw === undefined ? {} : raw;
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return null;
  const proto = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return null;
  for (const k of Reflect.ownKeys(input)) {
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
  }
  const cField = readOwnData(input, 'center');
  if (!cField.ok || !cField.value || typeof cField.value !== 'object' || Array.isArray(cField.value)) return null;
  const cx = readOwnData(cField.value, 'x');
  const cy = readOwnData(cField.value, 'y');
  const cz = readOwnData(cField.value, 'z');
  if (!cx.ok || !cy.ok || !cz.ok || typeof cx.value !== 'number' || !Number.isFinite(cx.value) ||
      typeof cz.value !== 'number' || !Number.isFinite(cz.value)) return null;
  const yVal = cy.value === undefined ? 0 : cy.value;
  if (typeof yVal !== 'number' || !Number.isFinite(yVal)) return null;

  const dField = readOwnData(input, 'domainId');
  const fField = readOwnData(input, 'floorId');
  const lField = readOwnData(input, 'limit');
  const mField = readOwnData(input, 'maxDistanceM');
  const rField = readOwnData(input, 'radiusM');
  if (!dField.ok || !fField.ok || !lField.ok || !mField.ok || !rField.ok) return null;

  const domainId = dField.value === undefined ? defaultDomainId : dField.value;
  const floorId = fField.value === undefined ? defaultFloorId : fField.value;
  if (!Number.isSafeInteger(domainId) || !Number.isSafeInteger(floorId)) return null;

  const rawLimit = lField.value === undefined ? DEFAULT_LIST_LIMIT : lField.value;
  if (!Number.isSafeInteger(rawLimit) || rawLimit < 0) return null;
  const limit = Math.min(rawLimit, MAX_LIST_LIMIT);

  const rawRadius = mField.value !== undefined ? mField.value : rField.value;
  const radiusVal = rawRadius === undefined ? DEFAULT_LIST_RADIUS_M : rawRadius;
  if (typeof radiusVal !== 'number' || !Number.isFinite(radiusVal) || radiusVal < 0) return null;
  const radius = Math.min(radiusVal, MAX_LIST_RADIUS_M);

  return {
    cx: cleanZero(cx.value),
    cy: cleanZero(yVal),
    cz: cleanZero(cz.value),
    domainId: cleanZero(domainId),
    floorId: cleanZero(floorId),
    limit,
    radius,
  };
}

function checkVisualProbe(m, s, domainId, floorId, spatialRevision, sightProbe) {
  if (Number.isSafeInteger(domainId) && Number.isSafeInteger(s.domainId) && s.domainId !== domainId) return false;
  if (Number.isSafeInteger(floorId) && Number.isSafeInteger(s.floorId) && s.floorId !== floorId) return false;
  if (Number.isSafeInteger(spatialRevision) && Number.isSafeInteger(s.spatialRevision) &&
      s.spatialRevision !== spatialRevision) return false;
  if (s.authorized === false || s.sightEvidence === false ||
      s.sightStatus === 'unverified' || s.sightStatus === 'probe_failed') return false;
  if (typeof sightProbe !== 'function') return true;
  let probe;
  try {
    probe = sightProbe({
      from: point(m.pos),
      to: point(s.origin),
      sourceId: s.sourceId,
      ...(Number.isSafeInteger(domainId) ? { domainId } : {}),
      ...(Number.isSafeInteger(floorId) ? { floorId } : {}),
      ...(Number.isSafeInteger(spatialRevision) ? { revision: spatialRevision } : {}),
    });
  } catch {
    return false;
  }
  if (probe === true) return true;
  if (probe === false || !probe || typeof probe !== 'object') return false;
  if (probe.ok === false || probe.visible === false || probe.occluded === true) return false;
  return probe.visible === true;
}

function isSiteSuppressed(suppressed, actorId, siteKey, gameSec) {
  const row = suppressed.get(actorId)?.get(siteKey);
  return Boolean(row && gameSec < row.untilSec);
}

function pruneSuppressed(suppressed, gameSec) {
  for (const [actorId, entries] of suppressed) {
    for (const [siteKey, row] of entries) {
      if (gameSec >= row.untilSec) entries.delete(siteKey);
    }
    if (!entries.size) suppressed.delete(actorId);
  }
}

function suppressSite(suppressed, actorId, siteKey, untilSec, reason) {
  if (!Number.isFinite(untilSec)) return;
  let entries = suppressed.get(actorId);
  if (!entries) {
    entries = new Map();
    suppressed.set(actorId, entries);
  }
  const prev = entries.get(siteKey);
  if (!prev || untilSec > prev.untilSec) entries.set(siteKey, { untilSec, reason });
}

function check(ok, field) {
  if (!ok) throw RangeError('Invalid wild ' + field);
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  for (const k of Reflect.ownKeys(value)) {
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return false;
  }
  return true;
}

function buildDefinitions(rawList) {
  check(Array.isArray(rawList), 'definition');
  const map = new Map();
  const keys = new Set();
  for (const entry of rawList) {
    check(isPlainRecord(entry), 'definition');
    const keyField = readOwnData(entry, 'key');
    const specField = readOwnData(entry, 'spec');
    const defField = readOwnData(entry, 'definition');
    const rowHomeField = readOwnData(entry, 'homeAnchors');
    check(keyField.ok && specField.ok && defField.ok && rowHomeField.ok, 'definition');
    const key = keyField.value;
    const spec = specField.value;
    const def = defField.value;
    check(id(key) && !keys.has(key) && isPlainRecord(spec) && isPlainRecord(def), 'definition');
    const spIdField = readOwnData(spec, 'speciesId');
    const biomesField = readOwnData(spec, 'biomes');
    const hbField = readOwnData(spec, 'habitatBiomes');
    const specHomeField = readOwnData(spec, 'homeAnchors');
    const defIdField = readOwnData(def, 'id');
    const socialField = readOwnData(def, 'social');
    const relField = readOwnData(def, 'relation');
    const habField = readOwnData(def, 'habitats');
    check(spIdField.ok && biomesField.ok && hbField.ok && specHomeField.ok &&
      defIdField.ok && socialField.ok && relField.ok && habField.ok, 'definition');
    const speciesId = spIdField.value;
    const biomes = biomesField.value;
    const hb = hbField.value;
    const habitats = habField.value;
    check(id(speciesId) && !map.has(speciesId) && defIdField.value === key &&
      WILD_SOCIALS.has(socialField.value) && RELATIONS.has(relField.value) &&
      ids(habitats) && habitats.length > 0 && ids(biomes) && biomes.length > 0 &&
      isPlainRecord(hb), 'definition');
    const biomeSet = new Set(biomes);
    const copiedHb = Object.create(null);
    for (const h of habitats) {
      const pairField = readOwnData(hb, h);
      check(pairField.ok && ids(pairField.value) && pairField.value.length > 0 &&
        pairField.value.every(b => biomeSet.has(b)), 'definition');
      copiedHb[h] = Object.freeze([...pairField.value]);
    }
    const rawHome = rowHomeField.value !== undefined ? rowHomeField.value : specHomeField.value;
    if (rawHome !== undefined) check(ids(rawHome) && rawHome.length > 0, 'definition');
    keys.add(key);
    map.set(speciesId, Object.freeze({
      key,
      spec: Object.freeze({
        speciesId,
        biomes: Object.freeze([...biomes]),
        habitatBiomes: Object.freeze(copiedHb),
      }),
      definition: Object.freeze({
        id: key,
        social: socialField.value,
        relation: relField.value,
        habitats: Object.freeze([...habitats]),
      }),
      ...(rawHome !== undefined ? { homeAnchors: Object.freeze([...rawHome]) } : {}),
    }));
  }
  return map;
}

const DEFAULT_DEFINITIONS = buildDefinitions(wildDefinitions);

function sample(roll, ...key) {
  const value = roll(JSON.stringify(key));
  check(Number.isFinite(value) && value >= 0 && value < 1, 'roll');
  return value;
}

function readSite({ id: siteId, center, radiusM, capacity, habitatId, biomeId, anchors }) {
  check(id(siteId) && id(habitatId) && id(biomeId) && validPoint(center) &&
    Number.isFinite(radiusM) && radiusM > 0 && count(capacity) &&
    Array.isArray(anchors) && ids(anchors.map(a => a.id)), 'site');
  const site = { id: siteId, center: point(center), radiusM, capacity, habitatId, biomeId };
  site.anchors = anchors.map(({ id: key, kind, slots, pos, active = true, roofed = false, water: wet }) => {
    check(id(kind) && count(slots) && inside(site, pos) && typeof active === 'boolean' &&
      typeof roofed === 'boolean' && (wet === undefined || typeof wet === 'boolean'), 'anchor');
    return { id: key, kind, slots, pos: point(pos), active, roofed, ...(wet === undefined ? {} : { water: wet }) };
  }).sort((a, b) => compare(a.id, b.id));
  return site;
}

function readMember(site, actor, look, profiles, definitions, saved) {
  const { actorId, pos, alive, hpRatio, brokenParts, parts, availableActions } = actor;
  check(id(actorId) && actorId === look?.actorId && inside(site, pos), 'actor');
  const { speciesId, biomeId, tier, morphHash, equippedIds } = look;
  const row = definitions.get(speciesId);
  const spec = hasOwn(profiles, speciesId) ? profiles[speciesId] : undefined;
  check(row && spec?.family?.id === row.key && spec.family.social === row.definition.social &&
    spec.family.relation === row.definition.relation && spec.family.habitats.includes(site.habitatId) &&
    biomeId === site.biomeId && hasOwn(row.spec.habitatBiomes, site.habitatId) &&
    row.spec.habitatBiomes[site.habitatId].includes(biomeId), 'habitat');
  familyLook(spec, look);
  check(ids(equippedIds) && (saved || (ids(actor.equippedIds) && actor.equippedIds.length === equippedIds.length &&
    actor.equippedIds.every((key, i) => equippedIds[i] === key))), 'equipment');
  const view = appearance(actorId, speciesId, biomeId, tier, morphHash, equippedIds);
  check(look.appearanceHash === view.appearanceHash && look.paletteId === view.paletteId, 'appearance');
  check(typeof alive === 'boolean' && Number.isFinite(hpRatio) && hpRatio >= 0 && hpRatio <= 1 && (!alive || hpRatio > 0) &&
    ids(parts) && ids(brokenParts) && brokenParts.every(k => parts.includes(k)) &&
    ids(availableActions) && availableActions.includes('idle'), 'actor state');
  if (row.key === 'brook_fish') check(inWater(site, pos), 'water position');
  const member = {
    actorId, look: view, pos: point(pos), alive, hpRatio, parts: [...parts], brokenParts: [...brokenParts],
    availableActions: [...availableActions], returning: false, lastSight: -1, lastMoltDay: -1, trail: null,
  };
  if (row.key === 'slime') {
    // One mass unit is indivisible. Only the original core carries the harvest right.
    const mass = saved ? actor.mass : actor.mass ?? 2 ** tier;
    const rootId = saved ? actor.rootId : actorId;
    check(count(mass) && mass > 0 && id(rootId), 'slime mass');
    member.mass = mass;
    member.rootId = rootId;
    if (rootId === actorId) member.initialMass = saved ? actor.initialMass : mass;
  }
  if (saved) {
    const { returning, lastSight, lastMoltDay, trail } = actor;
    check(typeof returning === 'boolean' && (lastSight === -1 || count(lastSight)) &&
      (lastMoltDay === -1 || (row.key === 'sand_crab' && count(lastMoltDay))) &&
      (trail === null || (row.key === 'wolf' && inside(site, trail.pos) && count(trail.untilMs))), 'memory');
    Object.assign(member, { returning, lastSight, lastMoltDay,
      trail: trail && { pos: point(trail.pos), untilMs: trail.untilMs } });
  }
  if (actor.values !== undefined) {
    const vals = validateActorValues(actor.values);
    check(vals.ok !== false, 'actor state');
    member.values = vals;
  }
  if (actor.known !== undefined) {
    const known = normalizeKnownList(actor.known);
    check(Array.isArray(known), 'memory');
    if (known.length) member.known = known;
  }
  return member;
}

function readGroup(raw, profiles, definitions, roster) {
  const site = readSite(raw.site);
  const { lastTick, simMs, seen } = raw;
  check((lastTick === -1 || count(lastTick)) && count(simMs) && ids(seen), 'clock or receipts');
  let members;
  if (roster) {
    const { actors, appearances } = roster;
    check(Array.isArray(actors) && Array.isArray(appearances) && actors.length === appearances.length &&
      ids(appearances.map(a => a.actorId)), 'roster');
    const looks = new Map(appearances.map(a => [a.actorId, a]));
    members = actors.map(a => readMember(site, a, looks.get(a.actorId), profiles, definitions, false));
  } else {
    check(Array.isArray(raw.members), 'members');
    members = raw.members.map(m => readMember(site, m, m.look, profiles, definitions, true));
  }
  check(members.length <= site.capacity && ids(members.map(m => m.actorId)) &&
    members.every(m => m.lastSight <= lastTick), 'capacity or identity');
  const totals = new Map();
  for (const m of members) {
    if (m.rootId) totals.set(m.rootId, (totals.get(m.rootId) ?? 0) + m.mass);
  }
  for (const [rootId, total] of totals) {
    const core = members.find(m => m.actorId === rootId);
    check(core?.rootId === rootId && count(total) && core.initialMass === total, 'slime lineage');
  }
  return { site, members: members.sort(byActor), lastTick, simMs, seen: new Set(seen) };
}

function validateGroups(groups) {
  check(ids(groups.map(g => g.site.id)) && ids(groups.flatMap(g => g.members.map(m => m.actorId))) &&
    ids(groups.flatMap(g => [...g.seen])), 'duplicate identity');
  return groups.sort((a, b) => compare(a.site.id, b.site.id));
}

function snapshot(groups) {
  return structuredClone({ schemaVersion: 1, data: {
    sites: groups.map(g => ({ ...g, seen: [...g.seen].sort() })),
  } });
}

function readSave(save, profiles, definitions) {
  check(save?.schemaVersion === 1 && Array.isArray(save.data?.sites), 'save');
  return validateGroups(save.data.sites.map(g => readGroup(g, profiles, definitions)));
}

const weather = frame => frame.weather?.kind ?? frame.weather;
const highTide = frame => frame.highTide === true || frame.weather?.highTide === true;
function canMolt(site, frame, m) {
  const flags = frame.conditions ?? [];
  return site.habitatId === 'salt_pool' && frame.date.day > m.lastMoltDay && !highTide(frame) &&
    (frame.highTide === false || flags.includes('low_tide')) && flags.includes('dry_spell') &&
    !['rain', 'storm', 'blizzard'].includes(weather(frame));
}

function opportunity(site, m, from, eventId, event, output) {
  const payload = { via: 'drop', from: [from], where: site.habitatId, event,
    conditions: event === 'molt' ? ['low_tide', 'dry_spell'] : [] };
  if (sourcesFor(payload).length) output.events.push({
    eventId: JSON.stringify(['wild', site.id, m.actorId, eventId]),
    type: 'wild.harvestOpportunity', actorId: m.actorId, payload,
  });
}

function split(group, m, eventId, index, roll) {
  if (m.mass < 2 || m.brokenParts.includes('core') || group.members.length >= group.site.capacity) return;
  const childId = 'split/' + JSON.stringify([m.rootId, eventId]);
  if (index.has(childId)) return;
  const { speciesId, biomeId, tier, morphHash, equippedIds } = m.look;
  const hash = Math.floor(sample(roll, m.actorId, eventId, 'morph') * 2 ** 32).toString(16).padStart(8, '0');
  const rank = Math.max(0, tier - 1);
  const child = { ...m, actorId: childId, mass: Math.floor(m.mass / 2), lastSight: -1,
    look: appearance(childId, speciesId, biomeId, rank, hash, []) };
  delete child.initialMass;
  delete child.known;
  if (m.values) child.values = { ...m.values };
  m.mass -= child.mass;
  m.look = appearance(m.actorId, speciesId, biomeId, rank, morphHash, equippedIds);
  group.members.push(child);
  index.set(childId, { group, m: child });
}

const WILD_FACT_EVENTS = new Set([
  'ration.contested', 'ration.claimed', 'ration.shared', 'item.rejected', 'item.taken', 'item.shared', 'meal.consumed', 'crime.theft',
]);

// Host events are ordered. An invalidated split or molt cannot be replayed later
// when there is more space, the tide has receded or a different actor is nearby.
function project(event, frame, batch, ports, output) {
  const { eventId, type, actorId, payload } = event ?? {};
  if (!id(eventId) || !payload || typeof payload !== 'object' || Array.isArray(payload) ||
      event.ok === false || payload.ok === false) return;
  const { index, groups, hits, receipts } = batch;
  if (receipts.has(eventId) || groups.some(g => g.seen.has(eventId))) return;
  if (WILD_FACT_EVENTS.has(type)) {
    const worldId = id(frame.worldId) ? frame.worldId : (ports.worldId ?? 'local');
    const updates = deriveFactMemoryUpdates(event, { worldId, gameSec: resolveFrameGameSec(frame) });
    let matchedGroup = null;
    for (const u of updates) {
      const entry = index.get(u.actorId);
      if (!entry || !entry.m.alive || entry.group.lastTick >= frame.tick) continue;
      if (payload.siteId !== undefined && payload.siteId !== entry.group.site.id) continue;
      entry.m.known = recordKnownFact(entry.m.known ?? [], u.record);
      matchedGroup ??= entry.group;
    }
    if (matchedGroup) receipts.set(eventId, matchedGroup);
    return;
  }
  const target = index.get(payload.targetId ?? actorId);
  if (!target || !target.m.alive || target.group.lastTick >= frame.tick) return;
  const { group, m } = target, { site } = group;
  if (payload.siteId !== undefined && payload.siteId !== site.id) return;
  const key = ports.definitions.get(m.look.speciesId).key;
  switch (type) {
    case 'actor.moved':
      if (inside(site, payload.pos) && (key !== 'brook_fish' || inWater(site, payload.pos))) m.pos = point(payload.pos);
      break;
    case 'combat.partBroken':
      if (m.parts.includes(payload.partId) && !m.brokenParts.includes(payload.partId))
        m.brokenParts = [...m.brokenParts, payload.partId].sort();
      break;
    case 'combat.damage':
      if (Number.isFinite(payload.hpRatio) && payload.hpRatio > 0 && payload.hpRatio <= 1) m.hpRatio = payload.hpRatio;
      hits.set(m.actorId, { kind: 'damage', sourceId: eventId,
        origin: validPoint(payload.origin) ? point(payload.origin) : m.pos });
      break;
    case 'combat.death':
      m.alive = false;
      m.hpRatio = 0;
      if (!m.rootId || m.rootId === m.actorId) opportunity(site, m, key, eventId, 'harvest', output);
      break;
    case 'slime.split':
      if (key === 'slime') split(group, m, eventId, index, ports.roll);
      break;
    case 'wild.molt': {
      const anchor = site.anchors.find(a => a.id === payload.anchorId);
      if (key === 'sand_crab' && canMolt(site, frame, m) && anchor?.active && anchor.slots &&
          anchor.kind === 'salt_pool' && at(m.pos, anchor) && ports.reachable(m.actorId, point(anchor.pos)) === true) {
        m.lastMoltDay = frame.date.day;
        opportunity(site, m, key, eventId, 'molt', output);
      }
      break;
    }
    default: return;
  }
  receipts.set(eventId, group);
}

// observe supplies evidence for this listener only. Players determine simulation
// detail, never a target position. Sound carries a disturbance, not an identity.
function observeMember(m, observations, hit, gameSec, worldId, domainId, floorId, spatialRevision, sightProbe) {
  const cues = observations.filter(s => {
    if (!id(s?.sourceId) || s.sourceId === m.actorId || !validPoint(s.origin) || s.alive === false) return false;
    const d = distance(m.pos, s.origin);
    if (s.kind === 'sound') {
      if (Number.isSafeInteger(domainId) && Number.isSafeInteger(s.domainId) && s.domainId !== domainId) return false;
      if (Number.isSafeInteger(floorId) && Number.isSafeInteger(s.floorId) && s.floorId !== floorId) return false;
      return d <= (s.strength ?? 14) * 0.5 ** Number(s.occlusion ?? 0);
    }
    if (d > 24 || s.occlusion || s.occluded === true || s.hidden === true || s.visible === false ||
        s.strength === 0 || (s.kind === 'sight' && s.light === 0)) return false;
    if (s.kind === 'vibration') {
      if (Number.isSafeInteger(domainId) && Number.isSafeInteger(s.domainId) && s.domainId !== domainId) return false;
      if (Number.isSafeInteger(floorId) && Number.isSafeInteger(s.floorId) && s.floorId !== floorId) return false;
      return true;
    }
    if (s.kind === 'food') {
      if (s.available === false || s.bound === false) return false;
      const parsedSite = parseSiteSubjectKey(s.sourceId);
      if (parsedSite && worldId && parsedSite.worldId !== worldId) return false;
      const cueDomain = Number.isSafeInteger(s.domainId) ? s.domainId : parsedSite?.domainId;
      const cueFloor = Number.isSafeInteger(s.floorId) ? s.floorId : parsedSite?.floorId;
      if (Number.isSafeInteger(domainId) && cueDomain !== undefined && cueDomain !== domainId) return false;
      if (Number.isSafeInteger(floorId) && cueFloor !== undefined && cueFloor !== floorId) return false;
      if (s.observedAt !== undefined && (!Number.isFinite(s.observedAt) || s.observedAt < 0 || s.observedAt > gameSec)) {
        return false;
      }
      if (s.expiresAt !== undefined && s.expiresAt !== null && (!Number.isFinite(s.expiresAt) || gameSec >= s.expiresAt)) {
        return false;
      }
      return checkVisualProbe(m, s, domainId, floorId, spatialRevision, sightProbe);
    }
    if (s.kind !== 'damage' && !checkVisualProbe(m, s, domainId, floorId, spatialRevision, sightProbe)) return false;
    return true;
  }).sort((a, b) => distance(m.pos, a.origin) - distance(m.pos, b.origin) || compare(a.sourceId, b.sourceId));
  const find = (...kinds) => cues.find(s => kinds.includes(s.kind));
  const foods = cues.filter(s => s.kind === 'food');
  return { danger: hit ?? find('threat', 'hazard', 'sight', 'sound', 'fire'),
    prey: find('prey'), food: foods[0], foods, cub: find('cub'), fire: find('fire'),
    light: find('light', 'fire'), vibration: find('vibration'), hit };
}

function packSigns(m, peers, signs, definitions) {
  const own = signs.get(m.actorId);
  const row = definitions.get(m.look.speciesId);
  const key = row.key;
  // A short-range herd alarm, colony alert or pack signal never crosses a site or species boundary.
  if (hasOwn(homes, key)) {
    const field = key === 'wolf' ? 'prey' : 'danger';
    if (own[field] || !LEGACY_PACK_SHARE.has(key)) return own;
    const peer = peers.find(p => distance(m.pos, p.pos) <= 12 && signs.get(p.actorId)[field]);
    return peer ? { ...own, [field]: signs.get(peer.actorId)[field] } : own;
  }
  const social = row.definition.social;
  if (social === 'solitary') return own;
  let next = own;
  const fields = social === 'pack' ? ['prey', 'danger'] : ['danger'];
  for (const field of fields) {
    if (next[field]) continue;
    const peer = peers.find(p => distance(m.pos, p.pos) <= 12 && signs.get(p.actorId)[field]);
    if (peer) next = { ...next, [field]: signs.get(peer.actorId)[field] };
  }
  return next;
}

const homes = {
  wolf: ['den', 'route'], bear: ['den'], wild_boar: ['den', 'grove'], deer: ['grove', 'meadow'],
  hare: ['burrow'], red_fox: ['den'], sparrow: ['branch', 'perch'], frog: ['reeds', 'bank'],
  brook_fish: ['deep_water', 'water', 'current'], sand_crab: ['burrow', 'sand'],
  slime: ['vent', 'ore'], cave_spider: ['nest', 'alcove'], giant_bat: ['roost', 'ceiling'],
};

function homeAnchorsFor(key, row, spec) {
  if (hasOwn(homes, key)) return homes[key];
  if (Array.isArray(row?.homeAnchors) && row.homeAnchors.length) return row.homeAnchors;
  if (Array.isArray(spec?.homeAnchors) && spec.homeAnchors.length) return spec.homeAnchors;
  const derived = [spec.phaseSlots?.midnight?.[1], spec.phaseSlots?.noon?.[1], 'den', 'shelter', 'route']
    .filter(k => id(k));
  return [...new Set(derived)];
}
const flight = ['takeoff', 'fly_flap', 'fly_glide', 'land'];

function decide(m, peers, signs, site, frame, seats, ports, forage, suppressed, retreatPending, consumedRetreats, gameSec) {
  const { actorId, pos, look } = m, spec = ports.profiles[look.speciesId];
  const row = ports.definitions.get(look.speciesId);
  const key = spec.family.id, index = peers.indexOf(m);
  const homeList = homeAnchorsFor(key, row, spec);
  const rooted = spec.rooted === true;
  const { danger, prey, cub, fire, light, vibration, hit } = signs;
  const rawFoods = signs.foods ?? (signs.food ? [signs.food] : []);
  const food = rawFoods.find(f => f.accessible !== false && f.authorized !== false &&
    !isSiteSuppressed(suppressed, actorId, f.sourceId, gameSec));
  const reachable = p => inside(site, p) && ports.reachable(actorId, point(p)) === true;
  const anchors = site.anchors.filter(a => a.active && a.slots > (seats.get(a.id) ?? 0) &&
    (!highTide(frame) || a.kind !== 'shallows') && (key !== 'brook_fish' || water(a)) && reachable(a.pos))
    .sort((a, b) => distance(pos, a.pos) - distance(pos, b.pos) || compare(a.id, b.id));
  const choose = (...kinds) => kinds.map(kind => anchors.find(a => a.kind === kind)).find(Boolean);
  const idle = { actorId, kind: 'idle', activity: 'idle', anchorId: null, destination: null,
    clip: 'idle', action: null, dialogue: null };
  const intact = part => m.parts.includes(part) && !m.brokenParts.includes(part);
  function act(activity, clip, anchor, dest = anchor?.pos) {
    if (flight.includes(clip) && !intact('wing')) return { ...idle, fallbackReason: 'broken_part' };
    if (clip === 'attack_charge' && !intact('leg')) return { ...idle, fallbackReason: 'broken_part' };
    if (clip === 'roar' && m.brokenParts.includes('throat')) return { ...idle, fallbackReason: 'cannot_signal' };
    if (!spec.availableActions.includes(clip) || !m.availableActions.includes(clip)) {
      return { ...idle, fallbackReason: 'missing_clip' };
    }
    if (dest && !anchor && (key === 'brook_fish' || !reachable(dest))) {
      return { ...idle, fallbackReason: 'unreachable' };
    }
    if (rooted && dest && distance(pos, dest) > 0.35) {
      return { ...idle, activity, clip, kind: 'interact', anchorId: null, destination: null };
    }
    if (anchor) seats.set(anchor.id, (seats.get(anchor.id) ?? 0) + 1);
    return { ...idle, activity, clip, kind: dest && distance(pos, dest) > 0.35 ? 'move' : 'interact',
      anchorId: anchor?.id ?? null, destination: dest ? point(dest) : null };
  }
  const seek = (activity, clip, ...kinds) => {
    const anchor = choose(...kinds);
    return anchor ? act(activity, clip, anchor) : idle;
  };
  function home() {
    m.trail = null;
    if (rooted) {
      m.returning = false;
      return act('return', spec.animationMap.return);
    }
    const anchor = choose(...homeList);
    if (!anchor) return idle;
    const arrived = at(pos, anchor);
    m.returning = !arrived;
    if (key === 'sparrow' && arrived) return act('land', 'land', anchor);
    return act('return', spec.animationMap.return, anchor);
  }
  function escape(activity, threat, clip = 'run') {
    if (rooted) return act('brace', pickClip('idle'));
    const bearing = Math.atan2(pos.z - threat.origin.z, pos.x - threat.origin.x);
    const jitter = sample(ports.roll, actorId, threat.eventId ?? threat.sourceId, 'escape') - 0.5;
    const spread = (index + 0.5 + jitter * 0.5) / peers.length - 0.5;
    const turn = key === 'hare' ? (Math.floor(frame.simMs / 500) % 2 ? 1 : -1) * 0.9 : spread * 1.9;
    for (const length of [6, 3, 1]) {
      const dest = { x: pos.x + Math.cos(bearing + turn) * length, y: pos.y,
        z: pos.z + Math.sin(bearing + turn) * length };
      const step = act(activity, clip, null, dest);
      if (step.destination) return step;
    }
    return { ...idle, fallbackReason: 'unreachable' };
  }

  const pickClip = (...clips) => clips.find(c =>
    spec.availableActions.includes(c) && m.availableActions.includes(c) &&
    !(flight.includes(c) && !intact('wing')) && !(c === 'attack_charge' && !intact('leg')) &&
    !(c === 'roar' && m.brokenParts.includes('throat'))) ?? 'idle';
  const worldId = id(frame.worldId) ? frame.worldId : (ports.worldId ?? 'local');
  const allyCount = peers.filter(p => p !== m && distance(pos, p.pos) <= 12).length;
  const policyRoll = (purpose, ordinal) => sample(ports.roll, actorId, purpose, ordinal);
  const selectIntent = typeof ports.chooseIntent === 'function' ? ports.chooseIntent : chooseIntent;
  const dFrame = toDecisionFrame(frame);
  let effRead = null;
  let cachedSelf = null;
  const readEffective = () => {
    if (effRead) return effRead;
    if (typeof ports.effective !== 'function') {
      effRead = { ok: true, value: undefined };
      return effRead;
    }
    try {
      effRead = { ok: true, value: ports.effective(actorId, frame) };
    } catch {
      effRead = { ok: false, reason: 'invalid_effective' };
    }
    return effRead;
  };
  const makeSelf = () => {
    if (cachedSelf) return cachedSelf;
    const eff = readEffective();
    if (!eff.ok) {
      cachedSelf = Object.freeze({ ok: false, reason: eff.reason });
      return cachedSelf;
    }
    const family = {
      social: spec.family.social,
      ...(typeof spec.diurnalType === 'string' && spec.diurnalType ? { diurnalType: spec.diurnalType } : {}),
      int: spec.int,
      ...(typeof spec.fearless === 'boolean' ? { fearless: spec.fearless } : {}),
      ...(typeof spec.eats === 'boolean' ? { eats: spec.eats } : {}),
      ...(typeof spec.canSignal === 'boolean' ? { canSignal: spec.canSignal } : {}),
      ...(typeof spec.canParley === 'boolean' ? { canParley: spec.canParley } : {}),
    };
    const base = {
      worldId,
      kind: 'actor',
      id: actorId,
      tags: [spec.diurnalType, spec.family.social].filter(Boolean),
      family,
      ...(m.values !== undefined ? { overrides: m.values } : {}),
    };
    const known = m.known ?? [];
    const dsInput = { base, frame: dFrame };
    if (eff.value !== undefined && eff.value !== null) dsInput.effective = eff.value;
    if (known.length > 0) dsInput.known = known;
    cachedSelf = decisionSelf(dsInput);
    return cachedSelf;
  };
  const decideFood = (isOwned, attachIntent) => {
    const foodKey = toEntityKey(worldId, 'item', food.sourceId) ?? food.sourceId;
    const ownerKey = id(food.ownerId) ? toEntityKey(worldId, 'actor', food.ownerId) : null;
    const candidates = [
      {
        id: 'guard_food', verb: 'warn', targetKey: ownerKey ?? foodKey,
        score: attachIntent ? 0 : 3,
        features: { alert: 1, owned: isOwned ? 1 : 0, risk: 0.2, allyCount },
      },
      {
        id: 'contest_food', verb: 'contest_food', targetKey: ownerKey ?? foodKey, score: 0,
        features: { food: 1, owned: isOwned ? 1 : 0, risk: isOwned ? 0.6 : 0.1, active: 1, allyCount },
      },
      {
        id: 'yield_food', verb: 'yield_food', targetKey: ownerKey ?? foodKey, score: 0,
        features: { yield: 1, food: 1, owned: isOwned ? 1 : 0, risk: 0, restful: 0.8 },
      },
    ];
    if (allyCount > 0 || ownerKey) {
      candidates.push({
        id: 'share_food', verb: 'share_food', targetKey: ownerKey ?? foodKey, score: 0,
        features: { food: 1, share: 1, owned: isOwned ? 1 : 0, risk: isOwned ? 0.3 : 0.05, allyCount },
      });
    }
    if (isOwned || ownerKey) {
      candidates.push({
        id: 'confront', verb: 'confront', targetKey: ownerKey ?? foodKey, score: 0,
        features: { conflict: 1, food: 0.6, owned: 1, risk: 0.9, active: 1, allyCount },
      });
    }
    const self = makeSelf();
    if (self.ok === false) return { ...idle, intent: null, fallbackReason: self.reason };
    const chosen = selectIntent({ self, known: m.known ?? [], candidates, frame: dFrame, roll: policyRoll });
    if (!chosen || chosen.ok === false) return null;
    const orig = candidates.find(c => c.id === chosen.id);
    if (!orig) return null;
    let step;
    if (orig.id === 'guard_food') step = act('guard_food', pickClip('roar', 'idle'));
    else if (orig.id === 'contest_food') {
      step = reachable(food.origin)
        ? act('contest_food', pickClip('prowl', 'walk', 'run', 'graze', 'idle'), null, food.origin)
        : act('contest_food', pickClip('graze', 'idle'));
    } else if (orig.id === 'share_food') {
      step = reachable(food.origin)
        ? act('share_food', pickClip('graze', 'walk', 'idle'), null, food.origin)
        : act('share_food', pickClip('graze', 'idle'));
    } else if (orig.id === 'yield_food') {
      const retreatAnchor = choose(...homeList);
      step = retreatAnchor
        ? act('yield_food', pickClip('walk', 'run', 'idle'), retreatAnchor)
        : escape('yield_food', food, pickClip('run', 'walk', 'idle'));
    } else {
      step = act('confront', pickClip('roar', 'attack_charge', 'prowl', 'run', 'idle'));
    }
    if (attachIntent) {
      step.intent = { id: chosen.id, verb: orig.verb, targetKey: orig.targetKey, reasons: [...chosen.reasons] };
      if (isForageVerb(orig.verb) && parseSiteSubjectKey(food.sourceId)) {
        forage.candidates.push({
          actorId,
          siteKey: food.sourceId,
          observedAt: Number.isFinite(food.observedAt) && food.observedAt >= 0 ? food.observedAt : gameSec,
          ...(food.expiresAt !== undefined ? { expiresAt: food.expiresAt } : {}),
          distanceM: distance(pos, food.origin),
          ...(Number.isFinite(self.values?.moveSpeedMeters) && self.values.moveSpeedMeters > 0
            ? { moveSpeedMeters: self.values.moveSpeedMeters }
            : (Number.isFinite(m.values?.moveSpeedMeters) && m.values.moveSpeedMeters > 0
              ? { moveSpeedMeters: m.values.moveSpeedMeters } : {})),
          verb: orig.verb,
          reachable: reachable(food.origin),
          ...(typeof food.accessible === 'boolean' ? { accessible: food.accessible } : {}),
          ...(typeof food.authorized === 'boolean' ? { authorized: food.authorized } : {}),
          ...(typeof food.available === 'boolean' ? { available: food.available } : {}),
          ...(typeof food.bound === 'boolean' ? { bound: food.bound } : {}),
          ...(Number.isSafeInteger(food.domainId) ? { siteDomainId: food.domainId } : {}),
          ...(Number.isSafeInteger(food.floorId) ? { siteFloorId: food.floorId } : {}),
          visible: true,
          alive: true,
          loaded: true,
          mounted: true,
        });
        forage.emitted.add(actorId);
      }
    }
    if (retreatPending.has(actorId)) consumedRetreats.add(actorId);
    return step;
  };

  if (danger && !rooted) m.returning = true;
  if (!food && retreatPending.has(actorId)) {
    m.returning = true;
    consumedRetreats.add(actorId);
  }
  const eff = readEffective();
  if (!eff.ok) return { ...idle, intent: null, fallbackReason: eff.reason };
  const hasEffective = eff.value !== undefined && eff.value !== null;
  let resolvedSelf = null;
  if (hasEffective) {
    resolvedSelf = makeSelf();
    if (resolvedSelf.ok === false) return { ...idle, intent: null, fallbackReason: resolvedSelf.reason };
  }
  const hasPolicy = Boolean(hasEffective || m.values || m.known?.length);
  if (food && spec.eats !== false && !rooted && key !== 'slime' && !hit && !fire &&
      !(key === 'giant_bat' && light) && !(danger && cub)) {
    const isOwned = Boolean(food.owned || id(food.ownerId) || food.contested);
    if (isOwned || hasPolicy) {
      const foodStep = decideFood(isOwned, true);
      if (foodStep) {
        if (key === 'wolf') m.trail = null;
        return foodStep;
      }
    }
  }
  if (danger && !hit && !fire && !cub && !rooted && hasPolicy && key !== 'slime') {
    const threatKey = toEntityKey(worldId, 'actor', danger.sourceId) ?? danger.sourceId;
    const flankAnchor = allyCount > 0 ? choose('flank') : null;
    const candidates = [
      { id: 'retreat', verb: 'retreat', targetKey: threatKey, score: 0, features: { yield: 1, restful: 0.5 } },
      { id: 'warn', verb: 'warn', targetKey: threatKey, score: 0, features: { alert: 1, allyCount: Math.max(1, allyCount) } },
      { id: 'confront', verb: 'confront', targetKey: threatKey, score: 0, features: { conflict: 1, risk: 0.85, active: 1 } },
    ];
    if (flankAnchor) {
      candidates.push({
        id: 'cooperate_flank', verb: 'flank', targetKey: threatKey, score: 0,
        features: { conflict: 1, coordination: 1, allyCount: Math.max(1, allyCount) },
      });
    }
    const self = makeSelf();
    if (self.ok === false) return { ...idle, intent: null, fallbackReason: self.reason };
    const chosen = selectIntent({ self, known: m.known ?? [], candidates, frame: dFrame, roll: policyRoll });
    if (chosen && chosen.ok !== false) {
      const orig = candidates.find(c => c.id === chosen.id);
      if (orig) {
        let step;
        if (orig.id === 'retreat') {
          const homeAnchor = choose(...homeList);
          step = homeAnchor ? act('retreat', pickClip('run', 'walk', 'idle'), homeAnchor) : escape('retreat', danger, pickClip('run', 'walk', 'idle'));
        } else if (orig.id === 'warn') step = act('warn', pickClip('roar', 'idle'));
        else if (orig.id === 'cooperate_flank') step = act('flank', pickClip('run', 'prowl', 'walk', 'idle'), flankAnchor);
        else step = act('confront', pickClip('attack_charge', 'roar', 'prowl', 'idle'));
        step.intent = { id: chosen.id, verb: orig.verb, targetKey: orig.targetKey, reasons: [...chosen.reasons] };
        return step;
      }
    }
  }
  switch (key) {
    case 'deer':
      if (danger) return escape('scatter', danger);
      break;
    case 'hare':
      if (danger) return escape('veer', danger);
      break;
    case 'sparrow':
      if (danger) return seek('flush', 'takeoff', 'branch', 'perch');
      break;
    case 'red_fox':
      if (danger) return seek('detour', 'run', 'brush', 'den');
      break;
    case 'wild_boar':
      if (danger) {
        if (cub && !hit) return act('protect', 'idle', null, cub.origin);
        const away = escape('yield', danger);
        if (!hit && away.destination) return away;
        return act('counter', 'attack_charge');
      }
      break;
    case 'bear':
      if (danger && cub) {
        const between = { x: (cub.origin.x * 3 + danger.origin.x) / 4, y: cub.origin.y,
          z: (cub.origin.z * 3 + danger.origin.z) / 4 };
        const block = act('guard_cub', 'roar', null, between);
        if (block.destination) return block;
      }
      if (danger) return act('warn', 'roar');
      break;
    case 'wolf': {
      if (fire || hit || danger?.kind === 'sound' || m.hpRatio < 0.35) {
        m.returning = true;
        return home();
      }
      if (food && distance(pos, food.origin) <= 4) {
        m.trail = null;
        return decideFood(false, false) ?? act('guard_food', 'roar');
      }
      const track = prey && act('track', 'prowl', null, prey.origin);
      if (track?.destination) {
        m.trail = { pos: point(prey.origin), untilMs: frame.simMs + 8000 };
        m.returning = true;
        const flank = index > 0 && choose('flank');
        return flank ? act('flank', 'run', flank) : track;
      }
      if (m.trail && !prey && frame.simMs < m.trail.untilMs) {
        const search = act('search', 'prowl', null, m.trail.pos);
        if (search.destination) return search;
      }
      if (prey || m.trail) return home();
      break;
    }
    case 'frog':
      if (danger) {
        const pool = anchors.find(water);
        if (!pool) return act('hide', 'idle');
        return at(pos, pool) ? act('dive', 'dive', pool) : act('jump', 'swim', pool);
      }
      break;
    case 'brook_fish':
      if (danger || spec.weatherOverrides[weather(frame)]) return seek('dive', 'dive', 'deep_water', 'water');
      break;
    case 'sand_crab':
      if (danger || highTide(frame)) return seek('burrow', 'idle', 'sand', 'burrow');
      if (canMolt(site, frame, m) && choose('salt_pool')) return seek('molt', 'idle', 'salt_pool');
      break;
    case 'slime':
      if (hit) return escape('rebound', hit, 'hit_flinch');
      if (['drought', 'heat'].includes(weather(frame)) || frame.conditions?.includes('dry_spell'))
        return seek('shelter', 'walk', 'vent', 'shelter');
      if (food) return act('adhere', 'graze', null, food.origin);
      break;
    case 'cave_spider':
      if (danger) return seek('retreat', 'run', 'nest', 'alcove');
      if (vibration) {
        m.returning = true;
        return seek('ambush', 'prowl', 'web');
      }
      break;
    case 'giant_bat':
      if (light || danger) {
        m.returning = true;
        return seek('avoid_light', 'fly_flap', 'roost', 'ceiling');
      }
      break;
    default: {
      if (rooted) {
        if (vibration || danger) return act('brace', pickClip('idle'));
        break;
      }
      const map = spec.animationMap;
      if (fire && hasOwn(map, 'avoid_heat')) {
        m.returning = true;
        const refuge = seek('avoid_heat', pickClip(map.avoid_heat, 'idle'), ...homeList);
        return refuge.anchorId ? refuge : act('avoid_heat', pickClip(map.avoid_heat, 'idle'));
      }
      if (fire && hasOwn(map, 'startle')) {
        m.returning = true;
        return act('startle', pickClip(map.startle, 'backstep', 'idle'));
      }
      if (light && hasOwn(map, 'avoid_light')) {
        m.returning = true;
        const shade = seek('avoid_light', pickClip(map.avoid_light, 'idle'), ...homeList);
        return shade.anchorId ? shade : act('avoid_light', pickClip(map.avoid_light, 'idle'));
      }
      if (light && spec.diurnalType === 'nocturnal' && !spec.fearless && hasOwn(map, 'startle')) {
        m.returning = true;
        return act('startle', pickClip(map.startle, 'backstep', 'idle'));
      }
      const social = spec.family.social;
      if (social === 'pack') {
        if (prey && !hit && !fire) {
          const flank = index > 0 && hasOwn(map, 'flank') ? choose('flank') : null;
          if (flank) return act('flank', pickClip(map.flank, 'run', 'walk', 'idle'), flank);
          if (hasOwn(map, 'track')) {
            const track = act('track', pickClip(map.track, 'prowl', 'walk', 'idle'), null, prey.origin);
            if (track.destination) return track;
          }
        }
        if (danger && !hit && spec.canSignal && allyCount > 0 && hasOwn(map, 'alert')) {
          return act('alert', pickClip(map.alert, 'idle'));
        }
      }
      if (social === 'colony') {
        if (danger && hasOwn(map, 'brace')) {
          const gate = choose('exit', 'burrow', ...homeList);
          return gate ? act('brace', pickClip(map.brace, 'idle'), gate) : act('brace', pickClip('idle'));
        }
        if (danger && hasOwn(map, 'startle')) {
          m.returning = true;
          return escape('retreat', danger, pickClip('run', 'walk', 'idle'));
        }
      }
      if (danger?.kind === 'sound' && hasOwn(map, 'listen')) {
        return act('listen', pickClip(map.listen, 'idle'));
      }
      if (danger && hasOwn(map, 'threat_display')) {
        return act('threat_display', pickClip(map.threat_display, 'idle'));
      }
      if (danger && (danger.kind === 'hazard' || spec.fearless) && hasOwn(map, 'brace')) {
        return act('brace', pickClip(map.brace, 'idle'));
      }
      if (danger && spec.fearless && hasOwn(map, 'warn')) {
        return act('warn', pickClip(map.warn, 'idle'));
      }
      if (danger && hasOwn(map, 'retreat')) {
        m.returning = true;
        return escape('retreat', danger, pickClip(map.retreat, 'run', 'walk', 'idle'));
      }
      break;
    }
  }
  if (m.returning) return home();
  const rotatesWatch = key === 'deer' || (!hasOwn(homes, key) && spec.family.social === 'colony' && spec.canSignal);
  const watch = rotatesWatch && peers.length > 1 &&
    index === (frame.date.day * CANONICAL_DAY_PHASES.length + CANONICAL_DAY_PHASES.indexOf(frame.date.phase)) % peers.length;
  const exposure = resolvedSelf
    ? Math.max(resolvedSelf.values.coldExposure ?? 0, resolvedSelf.values.heatExposure ?? 0)
    : 0;
  const scheduleFrame = exposure >= 0.7
    ? {
      ...frame,
      weather: (resolvedSelf.values.heatExposure ?? 0) > (resolvedSelf.values.coldExposure ?? 0) ? 'heat' : 'rain',
    }
    : frame;
  const task = scheduleAt(spec, scheduleFrame, watch ? 'sentry' : null, anchors);
  const anchor = anchors.find(a => a.id === task.anchorId);
  if (anchor) return act(task.activity, task.clip, anchor);
  if (watch) return act('guard', 'idle');
  return home();
}

function detail(site, players = []) {
  const nearest = players.reduce((d, p) =>
    p.alive === false ? d : Math.min(d, distance(p.pos, site.center)), Infinity);
  return cadenceHz(nearest, false);
}

function plan(groups, frame, hits, ports, output, suppressed, retreatPending) {
  const tasks = [], observers = [];
  const gameSec = resolveFrameGameSec(frame);
  const forage = { candidates: [], cleared: [], emitted: new Set() };
  const consumedRetreats = new Set();
  for (const { group: { site, members }, hz } of groups) {
    const families = new Map();
    for (const m of members) {
      if (!m.alive) {
        forage.cleared.push(m.actorId);
        continue;
      }
      if (m.known?.length) {
        const kept = pruneKnownFacts(m.known, gameSec);
        if (kept.length) m.known = kept;
        else delete m.known;
      }
      const { speciesId } = m.look;
      if (!families.has(speciesId)) families.set(speciesId, []);
      families.get(speciesId).push(m);
      if (hz >= 5) observers.push(m);
    }
    tasks.push({ site, families });
  }
  observers.sort((a, b) => a.lastSight - b.lastSight || byActor(a, b));
  for (const m of observers.slice(0, 4)) m.lastSight = frame.tick;
  for (const { site, families } of tasks) {
    const seats = new Map();
    for (const peers of families.values()) {
      const worldId = id(frame.worldId) ? frame.worldId : (ports.worldId ?? 'local');
      const signs = new Map(peers.map(m => {
        const cues = m.lastSight === frame.tick ? ports.observe(m.actorId) : [];
        return [m.actorId, observeMember(
          m, cues, hits.get(m.actorId), gameSec, worldId, frame.domainId, frame.floorId,
          frame.spatialRevision, ports.sightProbe,
        )];
      }));
      for (const m of peers) {
        const decision = decide(
          m, peers, packSigns(m, peers, signs, ports.definitions), site, frame, seats, ports,
          forage, suppressed, retreatPending, consumedRetreats, gameSec
        );
        output.decisions.push(decision);
        output.appearances.push(structuredClone(m.look));
        if (!forage.emitted.has(m.actorId) && (m.lastSight === frame.tick || m.returning ||
            (decision.intent && !isForageVerb(decision.intent.verb)) ||
            ['yield_food', 'retreat', 'scatter', 'veer', 'yield'].includes(decision.activity))) {
          forage.cleared.push(m.actorId);
        }
      }
    }
  }
  output.decisions.sort(byActor);
  output.appearances.sort(byActor);
  return { batch: { candidates: forage.candidates, cleared: forage.cleared }, consumedRetreats, gameSec };
}

/**
 * Host schedules the shared clock frame (tick, simMs, date, weather) with
 * players [{pos, alive}], highTide and confirmed conditions. No players means
 * event processing only. observe(actorId) returns {kind, sourceId, origin} cues.
 * A wild.molt event must name the occupied salt_pool anchor. slime.split takes
 * no parameters. The host alone can settle a wild.harvestOpportunity.
 */
export class WildPopulation {
  #groups = [];
  #ports;
  #busy = false;
  #forageBatch = { candidates: [], cleared: [] };
  #forageSuppressed = new Map();
  #retreatPending = new Set();

  constructor({ profiles, definitions: rawDefinitions, roll, reachable, observe = () => [], worldId = 'local',
    effective = null, sightProbe = null, domainId = 0, floorId = 0, chooseIntent: chooseIntentPort = null }) {
    check(profiles && typeof profiles === 'object' && [roll, reachable, observe].every(fn => typeof fn === 'function'), 'ports');
    const definitions = rawDefinitions === undefined ? DEFAULT_DEFINITIONS : buildDefinitions(rawDefinitions);
    this.#ports = {
      profiles, definitions, roll, reachable, observe,
      worldId: id(worldId) ? worldId : 'local',
      effective: typeof effective === 'function' ? effective : null,
      sightProbe: typeof sightProbe === 'function' ? sightProbe : null,
      chooseIntent: typeof chooseIntentPort === 'function' ? chooseIntentPort : null,
      domainId: Number.isSafeInteger(domainId) ? cleanZero(domainId) : 0,
      floorId: Number.isSafeInteger(floorId) ? cleanZero(floorId) : 0,
    };
  }

  mount(site, roster) {
    check(!this.#busy, 'reentry');
    const { profiles, definitions } = this.#ports;
    let group;
    if (roster?.schemaVersion !== undefined) {
      const saved = readSave(roster, profiles, definitions);
      check(saved.length === 1 && JSON.stringify(saved[0].site) === JSON.stringify(readSite(site)), 'site mismatch');
      group = saved[0];
    } else {
      group = readGroup({ site, lastTick: -1, simMs: 0, seen: [] }, profiles, definitions, roster);
    }
    this.#groups = validateGroups([...this.#groups, group]);
  }

  step(frame, events = []) {
    check(!this.#busy, 'reentry');
    const output = empty();
    check(count(frame.tick) && count(frame.simMs) && count(frame.date?.day) &&
      CANONICAL_DAY_PHASES.includes(frame.date.phase) && Array.isArray(events) &&
      ids(frame.conditions ?? []), 'frame');
    if (frame.dtMs <= 0 || frame.paused === true || frame.authority === 'guest') return output;
    this.#busy = true;
    try {
      // Stage changed records. Callbacks see only points and identities. A failed
      // observation must not consume a death, a split or an opportunity receipt.
      const active = [], visible = [];
      const next = this.#groups.map(g => {
        if (frame.tick <= g.lastTick) return g;
        check(frame.simMs >= g.simMs, 'time reversal');
        const hz = detail(g.site, frame.players);
        const group = { ...g };
        if (hz || events.length) group.members = g.members.map(m => ({ ...m }));
        if (hz) visible.push({ group, hz });
        active.push(group);
        return group;
      });
      const hits = new Map(), receipts = new Map();
      if (events.length && active.length) {
        const index = new Map();
        for (const group of next) for (const m of group.members) index.set(m.actorId, { group, m });
        const batch = { index, groups: next, hits, receipts };
        for (const event of events) project(event, frame, batch, this.#ports, output);
        for (const group of active) group.members.sort(byActor);
      }
      const planned = plan(visible, frame, hits, this.#ports, output, this.#forageSuppressed, this.#retreatPending);
      // Append only after the last callback succeeds. Historical receipts can
      // stay in place instead of being recopied on every movement event.
      for (const [eventId, group] of receipts) group.seen.add(eventId);
      for (const group of active) {
        group.lastTick = frame.tick;
        group.simMs = frame.simMs;
      }
      for (const actorId of planned.consumedRetreats) this.#retreatPending.delete(actorId);
      if (active.length) {
        pruneSuppressed(this.#forageSuppressed, planned.gameSec);
        this.#forageBatch = planned.batch;
      }
      this.#groups = next;
      return output;
    } finally {
      this.#busy = false;
    }
  }

  hasActor(actorId) {
    if (!id(actorId)) return false;
    return this.#groups.some(g => g.members.some(m => m.actorId === actorId && m.alive));
  }

  actorPosition(actorId) {
    if (!id(actorId)) return null;
    for (const g of this.#groups) {
      const m = g.members.find(row => row.actorId === actorId && row.alive);
      if (m) return point(m.pos);
    }
    return null;
  }

  listActors(query) {
    const q = readListQuery(query, this.#ports.domainId, this.#ports.floorId);
    if (!q || q.limit === 0 || q.domainId !== this.#ports.domainId || q.floorId !== this.#ports.floorId) {
      return EMPTY_LIST;
    }
    const radiusSq = q.radius * q.radius;
    const rows = [];
    for (const g of this.#groups) {
      const sgx = g.site.center.x - q.cx;
      const sgz = g.site.center.z - q.cz;
      const reach = q.radius + g.site.radiusM;
      if (sgx * sgx + sgz * sgz > reach * reach) continue;
      for (const m of g.members) {
        if (!m.alive || !validPoint(m.pos)) continue;
        const dx = m.pos.x - q.cx;
        const dz = m.pos.z - q.cz;
        const d2 = dx * dx + dz * dz;
        if (d2 > radiusSq) continue;
        rows.push({
          d2,
          key: m.actorId,
          position: Object.freeze({ x: cleanZero(m.pos.x), y: cleanZero(m.pos.y), z: cleanZero(m.pos.z) }),
        });
      }
    }
    if (!rows.length) return EMPTY_LIST;
    rows.sort((a, b) => (a.d2 - b.d2) || compareCodePoint(a.key, b.key));
    const countOut = Math.min(rows.length, q.limit);
    const out = new Array(countOut);
    for (let i = 0; i < countOut; i += 1) {
      out[i] = Object.freeze({
        key: rows[i].key,
        position: rows[i].position,
        domainId: q.domainId,
        floorId: q.floorId,
      });
    }
    return Object.freeze(out);
  }

  drainForageCandidates() {
    const batch = this.#forageBatch;
    this.#forageBatch = { candidates: [], cleared: [] };
    return batch;
  }

  applyForageFeedback(feedback) {
    if (this.#busy || !feedback || typeof feedback !== 'object' || !id(feedback.actorId) ||
        !id(feedback.siteKey) || !id(feedback.commandId) || typeof feedback.ok !== 'boolean') return false;
    const { actorId, siteKey, commandId, ok, reason, winnerId, loserIds, witnessIds, remaining } = feedback;
    const index = new Map();
    for (const g of this.#groups) for (const m of g.members) index.set(m.actorId, m);
    const member = index.get(actorId);
    if (!member || !member.alive) return false;
    const worldId = id(feedback.worldId) ? feedback.worldId : this.#ports.worldId;
    const gameSec = Number.isFinite(feedback.gameSec) && feedback.gameSec >= 0 ? feedback.gameSec : 0;
    const defaultTtl = ok ? FORAGE_GRANT_TTL_SEC : FORAGE_REJECT_TTL_SEC;
    const ttlSec = Number.isFinite(feedback.ttlSec) && feedback.ttlSec > 0 ? feedback.ttlSec : defaultTtl;
    const eventId = id(feedback.eventId) ? feedback.eventId : 'forage_result:' + commandId;
    const applyUpdates = updates => {
      for (const u of updates) {
        const target = index.get(u.actorId);
        if (!target || !target.alive) continue;
        target.known = recordKnownFact(target.known ?? [], u.record);
      }
    };
    if (ok) {
      this.#retreatPending.delete(actorId);
      if (remaining === undefined || remaining === 0) {
        suppressSite(this.#forageSuppressed, actorId, siteKey, gameSec + ttlSec, 'granted');
      }
      if ((Array.isArray(loserIds) && loserIds.length) || (Array.isArray(witnessIds) && witnessIds.length)) {
        applyUpdates(deriveFactMemoryUpdates({
          eventId, type: 'ration.claimed', actorId, gameSec,
          payload: {
            itemId: siteKey, itemKey: siteKey, winnerId: actorId, ttlSec,
            ...(Array.isArray(loserIds) ? { loserIds } : {}),
            ...(Array.isArray(witnessIds) ? { witnessIds } : {}),
          },
        }, { worldId, gameSec, defaultTtlSec: ttlSec }));
      }
      return true;
    }
    suppressSite(this.#forageSuppressed, actorId, siteKey, gameSec + ttlSec, id(reason) ? reason : 'rejected');
    const boldness = Number.isFinite(member.values?.boldness) ? member.values.boldness : 0.5;
    if (boldness < 0.5) this.#retreatPending.add(actorId);
    if (id(winnerId) && winnerId !== actorId) {
      applyUpdates(deriveFactMemoryUpdates({
        eventId, type: 'item.rejected', actorId, gameSec,
        payload: {
          itemId: siteKey, itemKey: siteKey, targetId: actorId, holderId: winnerId, ttlSec,
          ...(Array.isArray(witnessIds) ? { witnessIds } : {}),
        },
      }, { worldId, gameSec, defaultTtlSec: ttlSec }));
    } else if (FORAGE_MEMORY_REASONS.has(reason)) {
      const actorKey = toEntityKey(worldId, 'actor', actorId);
      member.known = recordKnownFact(member.known ?? [], {
        key: siteKey, observedAt: gameSec, expiresAt: gameSec + ttlSec,
        kind: 'ration_contest', verb: 'forage', eventId,
        sourceKey: siteKey, targetKey: actorKey,
        role: 'loser', outcome: 'rejected', relation: 'wary', weight: 1,
      });
    }
    return true;
  }

  unmount(siteId) {
    check(!this.#busy, 'reentry');
    const group = this.#groups.find(g => g.site.id === siteId);
    check(group, 'unknown site');
    const removedIds = new Set(group.members.map(m => m.actorId));
    const save = snapshot([group]);
    this.#groups = this.#groups.filter(g => g !== group);
    for (const actorId of removedIds) {
      this.#forageSuppressed.delete(actorId);
      this.#retreatPending.delete(actorId);
      this.#forageBatch.cleared.push(actorId);
    }
    this.#forageBatch.candidates = this.#forageBatch.candidates.filter(row => !removedIds.has(row.actorId));
    return save;
  }

  serialize() {
    return snapshot(this.#groups);
  }

  restore(save) {
    check(!this.#busy, 'reentry');
    this.#groups = readSave(save, this.#ports.profiles, this.#ports.definitions);
    this.#forageBatch = { candidates: [], cleared: [] };
    this.#forageSuppressed.clear();
    this.#retreatPending.clear();
  }

  dispose() {
    check(!this.#busy, 'reentry');
    this.#groups = [];
    this.#forageBatch = { candidates: [], cleared: [] };
    this.#forageSuppressed.clear();
    this.#retreatPending.clear();
  }
}
