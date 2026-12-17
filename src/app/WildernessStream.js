import { createSettlementTopology } from '../world/topology/SettlementTopology.js';
import { worldSight } from './WorldSight.js';
import { families } from '../ai/ecology/FamilyCatalog.js';
import { wildDefinitions } from '../ai/ecology/families/WildFamilies.js';
import { WildPopulation } from '../ai/ecology/families/WildPopulation.js';
import { planCampDuties } from '../ai/ecology/families/CampDuties.js';
import { familyLook } from '../ai/ecology/FamilyProfile.js';
import { terrain } from '../world/placement/PlacementCandidates.js';
import { knownFoodFromSites } from '../world/placement/SiteSubjects.js';
import { motionTerrain } from '../core/creature_motion/MotionTerrain.js';
import { FamilyRuntime } from './FamilyRuntime.js';
import { PopulationVisuals } from './PopulationVisuals.js';
import { worldRegistry } from '../content/world_registry/index.js';
import { catalogLoadout } from '../ai/ecology/MoveRepertoire.js';
import { canPursue,planRegion } from '../world/topology/WildernessPlanner.js';
import { CampSimulation } from '../ai/ecology/CampSimulation.js';
import { resolveFrameGameSec } from '../ai/DecisionPolicy.js';
import { forageRequests } from '../ai/ecology/ForageRequests.js';
import { appearance,rollCamp } from '../ai/ecology/VariantSpawner.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';
import { buildSlimeExemplar } from '../core/creature_motion/SlimeExemplar.js';
import { projectCampPressure } from '../domain/world/DormantRegion.js';
import { regionSubjectKey } from '../world/regions/RegionSubjectKey.js';

const distance = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const plainPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.z)
  ? { x: p.x, y: Number.isFinite(p.y) ? p.y : 0, z: p.z } : null;
const cleanZero = v => (v === 0 ? 0 : v);
const DEFAULT_FORAGE_SPEED_MPS = 1.55;
const MAX_FORAGE_HISTORY = 1024;
const DEFAULT_ACTOR_LIST_LIMIT = 16;
const MAX_ACTOR_LIST_LIMIT = 64;
const DEFAULT_ACTOR_LIST_RADIUS_M = 48;
const MAX_ACTOR_LIST_RADIUS_M = 140;
const MAX_CAMP_RECEIPTS = 64;
const EMPTY_ACTORS = Object.freeze([]);
const GROWTH_CONFIG_VERSION = 1;
const GROWTH_BOOL_FLAGS = Object.freeze(['roles', 'expansion', 'evolution', 'professions', 'motion']);
const GROWTH_CONFIG_KEYS = new Set(['version', ...GROWTH_BOOL_FLAGS]);
const WILD_SITE_PREFIX = 'wildsite:';
const WILD_SITE_USES = new Set(['wild', 'habitat', 'fauna']);
const WATER_ANCHOR_KINDS = new Set(['water', 'current', 'shallows', 'deep_water']);
const AERIAL_ANCHOR_KINDS = new Set(['branch', 'perch', 'roost', 'ceiling', 'nest', 'cliff']);
const LOCOMOTION_CLIPS = new Set(['walk', 'run', 'prowl', 'backstep', 'swim', 'fly_flap', 'fly_glide']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RETRYABLE_FORAGE_REASONS = new Set([
  'out_of_range', 'not_arrived', 'too_far', 'stale', 'busy', 'occupied', 'lost_reservation', 'source_conflict',
]);
const DENIED_FORAGE_REASONS = new Set([
  'denied', 'unauthorized', 'no_access', 'forbidden', 'unsupported', 'unbound', 'unbound_source',
  'guest_authority', 'invalid_actor', 'no_inventory', 'missing_inventory', 'inventory_full', 'INVENTORY_FULL',
]);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isTrimmedString = (v, max = 256) => typeof v === 'string' && v.length > 0 && v.length <= max && v.trim() === v;
const compareCodePoint = (a, b) => {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i), cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
};

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) return { ok: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, value: undefined };
  return { ok: true, value: desc.value };
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  if (hasOwn(value, 'then')) {
    const desc = Object.getOwnPropertyDescriptor(value, 'then');
    return Boolean(desc && hasOwn(desc, 'value') && typeof desc.value === 'function');
  }
  try {
    return typeof value.then === 'function';
  } catch {
    return false;
  }
}

function readActorListQuery(raw, defaultDomainId, defaultFloorId) {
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

  const rawLimit = lField.value === undefined ? DEFAULT_ACTOR_LIST_LIMIT : lField.value;
  if (!Number.isSafeInteger(rawLimit) || rawLimit < 0) return null;
  const limit = Math.min(rawLimit, MAX_ACTOR_LIST_LIMIT);

  const rawRadius = mField.value !== undefined ? mField.value : rField.value;
  const radiusVal = rawRadius === undefined ? DEFAULT_ACTOR_LIST_RADIUS_M : rawRadius;
  if (typeof radiusVal !== 'number' || !Number.isFinite(radiusVal) || radiusVal < 0) return null;
  const radius = Math.min(radiusVal, MAX_ACTOR_LIST_RADIUS_M);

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

function readSpatialRevisionFrom(spatial) {
  if (!spatial || typeof spatial !== 'object') return undefined;
  try {
    if (typeof spatial.getRevision === 'function') {
      const rev = spatial.getRevision();
      return Number.isSafeInteger(rev) ? rev : undefined;
    }
    const rev = spatial.revision;
    return Number.isSafeInteger(rev) ? rev : undefined;
  } catch {
    return undefined;
  }
}

function failClosedSightProbe() {
  return Object.freeze({ ok: false, visible: false, reason: 'unverified' });
}

function resolveSpatialPort(game, ports) {
  if (hasOwn(ports, 'spatial')) return ports.spatial ?? null;
  return game?.worldPorts?.spatial ?? null;
}

function resolveEffectivePort(game, ports) {
  const ecologyFlag = typeof ports.seed?.ecology === 'boolean'
    ? ports.seed.ecology
    : (typeof game?.worldPorts?.seed?.ecology === 'boolean' ? game.worldPorts.seed.ecology : undefined);
  if (ecologyFlag === false) return null;
  if (hasOwn(ports, 'effective')) {
    return typeof ports.effective === 'function' ? ports.effective : null;
  }
  if (typeof ports.getEffective === 'function') return ports.getEffective;
  if (ecologyFlag === true) {
    if (typeof game?.worldPorts?.effective === 'function') return game.worldPorts.effective;
    if (typeof game?.worldPorts?.getEffective === 'function') return game.worldPorts.getEffective;
    if (typeof game?.worldBinding?.inspectActor === 'function') {
      return id => {
        const proj = game.worldBinding?.inspectActor?.(id);
        return proj && proj.ok !== false ? proj : null;
      };
    }
  }
  return null;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function disposeVisualSafely(visual) {
  if (!visual || typeof visual !== 'object') return;
  try {
    visual.group?.removeFromParent?.();
  } catch {
    // Isolate detached group removal errors.
  }
  try {
    if (typeof visual.dispose === 'function') visual.dispose();
  } catch {
    // Isolate visual disposal errors.
  }
}

function selectionKeyOf(selection) {
  if (!selection || typeof selection !== 'object') return '';
  return JSON.stringify([
    selection.roleId ?? null,
    Array.isArray(selection.tags) ? [...selection.tags].sort(compareCodePoint) : [],
    selection.form ?? null,
    selection.regional ?? null,
    selection.lookBiomeId ?? null,
    selection.specialty ?? null,
  ]);
}

function buildVisualSelection(member) {
  if (!member || typeof member !== 'object' || !isTrimmedString(member.actorId)) return null;
  const hasRole = member.roleId !== null && member.roleId !== undefined;
  const tags = Array.isArray(member.tags) && member.tags.length > 0
    ? Object.freeze([...member.tags].sort(compareCodePoint))
    : null;
  const hasForm = member.form !== null && member.form !== undefined;
  const hasRegional = member.regional !== null && member.regional !== undefined;
  const hasLookBiome = member.lookBiomeId !== null && member.lookBiomeId !== undefined;
  const hasSpecialty = member.specialty !== null && member.specialty !== undefined;
  if (!hasRole && !tags && !hasForm && !hasRegional && !hasLookBiome && !hasSpecialty) return null;
  return Object.freeze({
    actorId: member.actorId,
    ...(hasRole ? { roleId: member.roleId } : {}),
    ...(tags ? { tags } : {}),
    ...(hasForm ? { form: member.form } : {}),
    ...(hasRegional ? { regional: member.regional } : {}),
    ...(hasLookBiome ? { lookBiomeId: member.lookBiomeId } : {}),
    ...(hasSpecialty ? { specialty: member.specialty } : {}),
  });
}

function readShallowGrowthPorts(raw, diagnostics) {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    diagnostics.push(Object.freeze({ path: 'growthPorts', code: 'invalid_growth_ports' }));
    return null;
  }
  const out = Object.create(null);
  const keys = Reflect.ownKeys(raw);
  if (keys.length > 64) {
    diagnostics.push(Object.freeze({ path: 'growthPorts', code: 'invalid_growth_ports' }));
    return null;
  }
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) {
      diagnostics.push(Object.freeze({ path: 'growthPorts', code: 'dangerous_property' }));
      return null;
    }
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      diagnostics.push(Object.freeze({ path: `growthPorts.${k}`, code: 'accessor_property' }));
      return null;
    }
    out[k] = desc.value;
  }
  return out;
}

function resolveGrowthConfig(game, ports) {
  const diagnostics = [];
  const offFlags = Object.freeze({
    roles: false,
    expansion: false,
    evolution: false,
    professions: false,
    motion: false,
  });

  let rawSeed;
  if (hasOwn(ports, 'seed')) {
    const sd = readOwnData(ports, 'seed');
    if (!sd.ok) {
      diagnostics.push(Object.freeze({ path: 'seed', code: 'accessor_property' }));
      return { config: null, flags: offFlags, ports: null, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
    }
    rawSeed = sd.value;
  } else if (game?.worldPorts && typeof game.worldPorts === 'object' && hasOwn(game.worldPorts, 'seed')) {
    const sd = readOwnData(game.worldPorts, 'seed');
    if (!sd.ok) {
      diagnostics.push(Object.freeze({ path: 'worldPorts.seed', code: 'accessor_property' }));
      return { config: null, flags: offFlags, ports: null, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
    }
    rawSeed = sd.value;
  }

  let rawGrowthPorts;
  if (hasOwn(ports, 'growthPorts')) {
    const gpD = readOwnData(ports, 'growthPorts');
    if (!gpD.ok) {
      diagnostics.push(Object.freeze({ path: 'growthPorts', code: 'accessor_property' }));
    } else {
      rawGrowthPorts = gpD.value;
    }
  } else if (game?.worldPorts && typeof game.worldPorts === 'object' && hasOwn(game.worldPorts, 'growthPorts')) {
    const gpD = readOwnData(game.worldPorts, 'growthPorts');
    if (!gpD.ok) {
      diagnostics.push(Object.freeze({ path: 'worldPorts.growthPorts', code: 'accessor_property' }));
    } else {
      rawGrowthPorts = gpD.value;
    }
  } else if (game?.seedSession && !game.seedSession.disposed && game.seedSession.growthPorts) {
    rawGrowthPorts = game.seedSession.growthPorts;
  }
  const gp = readShallowGrowthPorts(rawGrowthPorts, diagnostics);

  if (rawSeed === undefined || rawSeed === null || rawSeed === false) {
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }
  if (!isPlainRecord(rawSeed)) {
    diagnostics.push(Object.freeze({ path: 'seed', code: 'invalid_seed_config' }));
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }
  const ecoD = readOwnData(rawSeed, 'ecology');
  if (!ecoD.ok) {
    diagnostics.push(Object.freeze({ path: 'seed.ecology', code: 'accessor_property' }));
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }
  const ecologyEnabled = ecoD.value === true;
  const gD = readOwnData(rawSeed, 'growth');
  if (!gD.ok) {
    diagnostics.push(Object.freeze({ path: 'seed.growth', code: 'accessor_property' }));
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }
  const rawGrowth = gD.value;
  if (rawGrowth === undefined || rawGrowth === false) {
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }
  if (!isPlainRecord(rawGrowth)) {
    diagnostics.push(Object.freeze({ path: 'seed.growth', code: 'invalid_growth_config' }));
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }
  const gKeys = Reflect.ownKeys(rawGrowth);
  if (gKeys.length > 16) {
    diagnostics.push(Object.freeze({ path: 'seed.growth', code: 'invalid_growth_config' }));
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }
  const parsed = {};
  for (let i = 0; i < gKeys.length; i += 1) {
    const k = gKeys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k) || !GROWTH_CONFIG_KEYS.has(k)) {
      diagnostics.push(Object.freeze({ path: `seed.growth.${String(k)}`, code: 'unknown_field' }));
      return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
    }
    const desc = Object.getOwnPropertyDescriptor(rawGrowth, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      diagnostics.push(Object.freeze({ path: `seed.growth.${k}`, code: 'accessor_property' }));
      return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
    }
    parsed[k] = desc.value;
  }
  if (parsed.version !== GROWTH_CONFIG_VERSION) {
    diagnostics.push(Object.freeze({ path: 'seed.growth.version', code: 'unsupported_growth_version' }));
    return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
  }

  const req = {
    roles: false,
    expansion: false,
    evolution: false,
    professions: false,
    motion: false,
  };
  for (let i = 0; i < GROWTH_BOOL_FLAGS.length; i += 1) {
    const flag = GROWTH_BOOL_FLAGS[i];
    if (hasOwn(parsed, flag) && parsed[flag] !== undefined) {
      if (typeof parsed[flag] !== 'boolean') {
        diagnostics.push(Object.freeze({ path: `seed.growth.${flag}`, code: 'invalid_growth_flag' }));
        return { config: null, flags: offFlags, ports: gp, diagnostics: Object.freeze(diagnostics), legacyRestoreWithoutPolicy: false };
      }
      req[flag] = parsed[flag];
    }
  }

  const next = { ...req };
  if (!ecologyEnabled) {
    for (const flag of ['roles', 'expansion', 'evolution']) {
      if (next[flag]) {
        next[flag] = false;
        diagnostics.push(Object.freeze({ path: `seed.growth.${flag}`, code: 'missing_ecology_dependency' }));
      }
    }
  }

  const session = game?.seedSession && !game.seedSession.disposed ? game.seedSession : null;
  let legacyRestoreWithoutPolicy = false;
  if (session) {
    const sg = session.growth;
    if (sg === false) {
      for (const flag of GROWTH_BOOL_FLAGS) next[flag] = false;
    } else if (sg && typeof sg === 'object') {
      for (const flag of GROWTH_BOOL_FLAGS) {
        if (sg[flag] === false && next[flag]) {
          next[flag] = false;
          diagnostics.push(Object.freeze({ path: `seed.growth.${flag}`, code: 'disabled_by_session' }));
        }
      }
      if (sg.expansionPackApproved === false && next.expansion) {
        next.expansion = false;
        diagnostics.push(Object.freeze({ path: 'seed.growth.expansion', code: 'expansion_pack_unapproved' }));
      }
      if (sg.legacyRestoreWithoutPolicy === true) {
        legacyRestoreWithoutPolicy = true;
      }
    }
  }

  const packApprovedPort = hasOwn(ports, 'expansionPackApproved') ? readOwnData(ports, 'expansionPackApproved') : { ok: true, value: undefined };
  if (next.expansion && ((gp && gp.expansionPackApproved === false) || (packApprovedPort.ok && packApprovedPort.value === false))) {
    next.expansion = false;
    diagnostics.push(Object.freeze({ path: 'seed.growth.expansion', code: 'expansion_pack_unapproved' }));
  }

  const frozenFlags = Object.freeze(next);
  const frozenConfig = Object.freeze({ version: GROWTH_CONFIG_VERSION, ...next });
  return {
    config: frozenConfig,
    flags: frozenFlags,
    ports: gp,
    diagnostics: Object.freeze(diagnostics),
    legacyRestoreWithoutPolicy,
  };
}

function lowestRollableTier(spec) {
  const table = spec?.family?.lookTable;
  if (table && Array.isArray(table.tiers) && table.tiers.length === 5) {
    for (let t = 0; t < 4; t += 1) {
      const slot = table.tiers[t];
      if (slot && slot.rollable !== false) return t;
    }
    return -1;
  }
  return 0;
}

function probeWildExpansion(wildPop) {
  const first = families.expansion?.wildDefinitions?.[0];
  if (!first || !wildPop) return false;
  const spec = families.expansion.wild[first.spec.speciesId];
  const habitatId = first.definition?.habitats?.[0];
  const biomeId = habitatId ? first.spec.habitatBiomes?.[habitatId]?.[0] : null;
  const tier = lowestRollableTier(spec);
  if (!spec || !habitatId || !biomeId || tier < 0) return false;
  const siteId = '__expansion_probe_site__';
  const actorId = '__expansion_probe_actor__';
  const site = {
    id: siteId,
    center: { x: 0, y: 0, z: 0 },
    radiusM: 5,
    capacity: 1,
    habitatId,
    biomeId,
    anchors: [],
  };
  const look = appearance(actorId, spec.speciesId, biomeId, tier, '00000000', []);
  const roster = {
    actors: [{
      actorId,
      pos: { x: 0, y: 0, z: 0 },
      alive: true,
      hpRatio: 1,
      parts: [...spec.parts],
      brokenParts: [],
      availableActions: [...spec.availableActions],
      equippedIds: [],
    }],
    appearances: [look],
  };
  try {
    wildPop.mount(site, roster);
    wildPop.unmount(siteId);
    wildPop.drainForageCandidates();
    return true;
  } catch {
    try { wildPop.unmount(siteId); } catch { /* Not mounted. */ }
    wildPop.drainForageCandidates();
    return false;
  }
}

function hashHex8(...values) {
  const text = JSON.stringify(values);
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

function specAnchorKinds(row, spec) {
  const kinds = new Set();
  const homeList = row?.homeAnchors ?? spec?.homeAnchors;
  if (Array.isArray(homeList)) for (const k of homeList) if (isTrimmedString(k)) kinds.add(k);
  if (spec?.phaseSlots && typeof spec.phaseSlots === 'object') {
    for (const slot of Object.values(spec.phaseSlots)) {
      if (Array.isArray(slot)) {
        if (isTrimmedString(slot[1])) kinds.add(slot[1]);
        if (isTrimmedString(slot[2])) kinds.add(slot[2]);
      }
    }
  }
  if (Array.isArray(spec?.watch)) {
    if (isTrimmedString(spec.watch[1])) kinds.add(spec.watch[1]);
    if (isTrimmedString(spec.watch[2])) kinds.add(spec.watch[2]);
  }
  return kinds;
}

function isWaterAnchor(anchor) {
  return Boolean(anchor && anchor.water !== false && (anchor.water === true || WATER_ANCHOR_KINDS.has(anchor.kind)));
}

function toTargetLocal(origin, yawRad, targetPos) {
  if (!origin || !targetPos) return null;
  const dx = targetPos.x - origin.x;
  const dy = targetPos.y - origin.y;
  const dz = targetPos.z - origin.z;
  const yaw = Number.isFinite(yawRad) ? yawRad : 0;
  const cos = Math.cos(-yaw);
  const sin = Math.sin(-yaw);
  return Object.freeze([dx * cos - dz * sin, dy, dx * sin + dz * cos]);
}

function rememberBounded(set, key, limit) {
  if (set.has(key)) return;
  if (set.size >= limit) set.delete(set.values().next().value);
  set.add(key);
}

function setBounded(map, key, value, limit) {
  if (map.has(key)) map.delete(key);
  else if (map.size >= limit) map.delete(map.keys().next().value);
  map.set(key, value);
}

function readOptionalIdList(raw) {
  if (!Array.isArray(raw) || Object.getPrototypeOf(raw) !== Array.prototype ||
      Reflect.ownKeys(raw).length !== raw.length + 1 || raw.length > 256) return null;
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(raw, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value') || !isTrimmedString(desc.value)) return null;
    out.push(desc.value);
  }
  return out;
}

function readForageResult(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) return null;
  for (const k of Reflect.ownKeys(raw)) {
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  if (typeof raw.ok !== 'boolean') return null;
  const out = { ok: raw.ok };
  for (const [k, max] of [
    ['reason', 256], ['commandId', 256], ['actorId', 256], ['siteKey', 2048],
    ['worldId', 256], ['winnerId', 256], ['holderId', 256], ['ownerId', 256], ['eventId', 512],
    ['receiptId', 512], ['sourceId', 512],
  ]) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (!isTrimmedString(raw[k], max)) return null;
      out[k] = raw[k];
    }
  }
  for (const k of ['retryable', 'replay', 'idempotentReplay', 'verified', 'suppressed']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (typeof raw[k] !== 'boolean') return null;
      out[k] = raw[k];
    }
  }
  for (const k of ['loserIds', 'witnessIds']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      const list = readOptionalIdList(raw[k]);
      if (!list) return null;
      out[k] = list;
    }
  }
  for (const k of ['remaining', 'amount', 'day', 'quantity']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (!Number.isSafeInteger(raw[k]) || raw[k] < 0) return null;
      out[k] = raw[k] === 0 ? 0 : raw[k];
    }
  }
  for (const k of ['gameSec', 'readyAtMs']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (typeof raw[k] !== 'number' || !Number.isFinite(raw[k]) || raw[k] < 0) return null;
      out[k] = raw[k] === 0 ? 0 : raw[k];
    }
  }
  if (hasOwn(raw, 'ttlSec') && raw.ttlSec !== undefined) {
    if (typeof raw.ttlSec !== 'number' || !Number.isFinite(raw.ttlSec) || raw.ttlSec <= 0) return null;
    out.ttlSec = raw.ttlSec;
  }
  return out;
}
const names = {
  goblin_scavenger:'地精拾荒者',mossback_bear:'苔背熊',skeleton_warden:'守墓骷髅',
  lizardfolk_stalker:'蜥人猎手',mire_slime:'泥沼史莱姆',
};
const skins = {goblin_scavenger:'goblin_iron_raider',skeleton_warden:'sunken_crypt_skeleton_guard',
  mossback_bear:'bear',lizardfolk_stalker:'lizardfolk'};
const keyedRoll = seed=>key=>{
  let h = 2166136261;
  for (const c of seed+'/'+key) h = Math.imul(h ^ c.charCodeAt(0),16777619);
  h = Math.imul(h ^ h>>>16,0x7feb352d);
  return ((h ^ h>>>15)>>>0)/4294967296;
};

export function terrainAt(graph,p) {
  const s = graph.sampleMacro(p.x,p.z);
  // Lightweight custom graphs may omit flags for dry land. A missing biome or
  // height remains ineligible, and a sampled road always wins over a camp.
  const point=terrain({isWater:false,isLava:false,cliffiness:0,waterY:-1e4,...s});
  if (!point) return {walkable:false};
  return {...point,walkable:point.walkable && !(point.roadFactor>0.1 || point.anchorId)};
}

// Match macro biomes to the behaviour table without changing existing terrain keys or seed IDs.
const campTerrain={frost:'alpine_mountain',alpine_pine_ridge:'alpine_mountain',autumn_oak_wood:'forest',
  grassland:'alluvial_plain',highland_meadow:'rolling_hills',river_gorge:'river_network'};

function gameLowTide(game) {
  return game.worldClock.getHourOfDayFloat()%12 < 3;
}

function topologyFor(graph) {
  const sites = graph.getMacroSettlementPlacements?.() ?? [];
  return createSettlementTopology({
    fixed:graph.getHubTopology?.() ?? graph.fixedCoreHubs,
    secondary:[...(sites.mediumTowns ?? []),...(sites.neutralEnclaves ?? [])],
    frontier:sites.smallVillages ?? [],roads:(graph.roads ?? []).filter(r=>r.points?.length>1),
  });
}

export class WildernessStream {
  #seenParley = new Map();
  #campForageReceipts = new Map();
  #campPopulationBaseline = new Map();
  #growthConfig = null;
  #growthPorts = null;
  #legacyRestoreWithoutPolicy = false;
  #expansionEnabled = false;
  #rolesActive = false;
  #rolePolicy = null;
  #rolePolicyVersion = undefined;
  #capabilitiesFor = null;
  #verifyLoadout = null;
  #groupPermit = undefined;
  #evolutionRules = null;
  #onDayBoundary = null;
  #onForageConfirmed = null;
  #onGrowthGap = null;
  #expandedCampSpecies = null;
  #campDutySpecies = families.camps;
  #mixedDutiesEnabled = false;
  #expandedWildProfiles = null;
  #expandedWildDefinitions = null;
  #wildStreamEnabled = false;
  #wildStreamKey = null;
  #mountedWildSites = new Set();
  #dormantWild = new Map();
  #populationVisualsEnabled = false;
  #lastDomesticActors = null;
  #visualSeq = 0;
  #visualTokens = new Map();
  #entitySelectionKey = new Map();
  #failedCampVisual = new Map();
  #actorCamp = new Map();
  #commandAnchors = new Map();
  #seenCampTickCues = new Set();
  #lastCampCueTick = null;

  constructor(game,ports = {}) {
    this.game = game;
    this.graph = game.worldDirector?.macroGraph ?? game.macroGraph;
    this.ports = ports;
    this.roll = ports.roll ?? keyedRoll(game.seed);
    this.mounted = new Set();
    this.dormant = new Map();
    this.entities = new Map();
    this.awaitingVisual = new Set();
    this.goals = new Map();
    this.parleyOutcomes = new Map();
    this.sites = new Map();
    this.siteRegions = new Map();
    this.siteKey = null;
    this.lastFrame = null;
    this.lastSpatialRevision = undefined;
    this.lastPressureError = null;
    this.pressureErrors = new Map();
    this.hidden = false;
    this.forageEnabled = ports.forageRequests !== false;
    this.forageQueue = [];
    this.forageInFlight = new Map();
    this.forageSettled = new Set();
    this.activeForageDecisions = new Map();
    this.actorForageSeq = new Map();
    this.lastForageTick = null;
    this.foodEnabled = ports.observeFood !== false && (ports.siteGeneration?.enabled === true ||
      ports.sharePlantFood === true || typeof ports.siteFoodSource === 'function');
    this.spatial = resolveSpatialPort(game, ports);
    this.sightProbe = this.spatial
      ? (typeof this.spatial.check === 'function' ? this.spatial.check : failClosedSightProbe)
      : null;
    this.effective = resolveEffectivePort(game, ports);
    const resolvedGrowth = resolveGrowthConfig(game, ports);
    const diag = [...resolvedGrowth.diagnostics];
    const gp = resolvedGrowth.ports;
    this.#growthConfig = resolvedGrowth.config;
    this.#growthPorts = gp;
    this.#legacyRestoreWithoutPolicy = resolvedGrowth.legacyRestoreWithoutPolicy;
    this.growth = resolvedGrowth.flags;
    this.#onGrowthGap = typeof gp?.onGrowthGap === 'function' ? gp.onGrowthGap : null;
    this.#onForageConfirmed = typeof gp?.onForageConfirmed === 'function'
      ? gp.onForageConfirmed
      : (typeof ports.onForageConfirmed === 'function' ? ports.onForageConfirmed : null);

    if (this.growth.roles) {
      const rawPolicy = gp?.rolePolicy !== undefined ? gp.rolePolicy
        : (hasOwn(ports, 'rolePolicy') ? readOwnData(ports, 'rolePolicy').value : undefined);
      if (rawPolicy !== undefined && rawPolicy !== null) {
        if (typeof rawPolicy === 'object' && typeof rawPolicy.resolve === 'function') {
          this.#rolePolicy = rawPolicy;
          if (Number.isSafeInteger(rawPolicy.version) && rawPolicy.version >= 1) {
            this.#rolePolicyVersion = rawPolicy.version;
          } else if (Number.isSafeInteger(gp?.policyVersion) && gp.policyVersion >= 1) {
            this.#rolePolicyVersion = gp.policyVersion;
          }
          this.#rolesActive = true;
        } else {
          diag.push(Object.freeze({ path: 'growthPorts.rolePolicy', code: 'invalid_role_policy' }));
        }
      } else {
        diag.push(Object.freeze({ path: 'growthPorts.rolePolicy', code: 'missing_role_policy' }));
      }
      if (this.#rolesActive) {
        const capFn = gp?.capabilitiesFor ?? (typeof ports.capabilitiesFor === 'function' ? ports.capabilitiesFor : null);
        const verFn = gp?.verifyLoadout ?? (typeof ports.verifyLoadout === 'function' ? ports.verifyLoadout : null);
        const perm = typeof gp?.groupPermit === 'boolean' ? gp.groupPermit
          : (typeof ports.groupPermit === 'boolean' ? ports.groupPermit : undefined);
        this.#capabilitiesFor = typeof capFn === 'function' ? capFn : null;
        this.#verifyLoadout = typeof verFn === 'function' ? verFn : null;
        this.#groupPermit = perm;
      }
    }

    if (this.growth.evolution) {
      const rawEvo = gp?.evolutionRules !== undefined ? gp.evolutionRules
        : (hasOwn(ports, 'evolutionRules') ? readOwnData(ports, 'evolutionRules').value : undefined);
      if (rawEvo !== undefined && rawEvo !== null) {
        if (typeof rawEvo === 'object' && typeof rawEvo.evaluate === 'function') {
          this.#evolutionRules = rawEvo;
        } else {
          diag.push(Object.freeze({ path: 'growthPorts.evolutionRules', code: 'invalid_evolution_rules' }));
        }
      }
      const rawDay = gp?.onDayBoundary ?? (typeof ports.onDayBoundary === 'function' ? ports.onDayBoundary : null);
      if (typeof rawDay === 'function') {
        this.#onDayBoundary = ctx => {
          if (this.disposed || this.#authority(this.lastFrame) !== 'solo') return undefined;
          return rawDay(ctx);
        };
      }
    }

    this.#expansionEnabled = this.growth.expansion === true;
    this.growthDiagnostics = Object.freeze(diag);

    const worldId = this.siteWorldId();
    const domainId = Number.isSafeInteger(ports.domainId) ? cleanZero(ports.domainId) : 0;
    const floorId = Number.isSafeInteger(ports.floorId) ? cleanZero(ports.floorId) : 0;
    if (this.#expansionEnabled) {
      this.#expandedCampSpecies = Object.freeze({ ...families.camps, ...families.expansion.camps });
      this.#expandedWildProfiles = Object.freeze({ ...families.wild, ...families.expansion.wild });
      this.#expandedWildDefinitions = Object.freeze([...wildDefinitions, ...families.expansion.wildDefinitions]);
    }
    const species = ports.species ?? (this.#expansionEnabled
      ? Object.freeze({ ...families.residents, ...families.expansion.camps })
      : families.residents);
    this.species = species;
    this.#campDutySpecies = this.#expansionEnabled ? this.#expandedCampSpecies : families.camps;
    this.#mixedDutiesEnabled = Boolean(!ports.species && (this.#expansionEnabled || this.#rolesActive || this.growth.evolution));
    this.#wildStreamEnabled = Boolean(
      this.#expansionEnabled ||
      ports.wildStreaming === true ||
      typeof ports.wildAnchors === 'function' ||
      typeof ports.wildSiteProvider === 'function' ||
      typeof gp?.wildAnchors === 'function' ||
      typeof gp?.wildSiteProvider === 'function',
    );
    this.#populationVisualsEnabled = Boolean(
      this.growth.motion ||
      this.#expansionEnabled ||
      ports.populationVisuals === true ||
      gp?.populationVisuals === true,
    );

    const rawDomesticActors = typeof ports.domesticActors === 'function' ? ports.domesticActors : null;
    const wrappedDomesticActors = rawDomesticActors && this.#populationVisualsEnabled
      ? frame => {
        const list = rawDomesticActors(frame);
        this.#lastDomesticActors = Array.isArray(list) ? list : [];
        return this.#lastDomesticActors;
      }
      : undefined;

    const initialWildSites = Array.isArray(ports.wildSites) ? ports.wildSites : [];
    const baseFamilyPorts = this.foodEnabled
      ? {
        ...ports,
        worldId,
        domainId,
        floorId,
        effective: this.effective,
        sightProbe: this.sightProbe,
        observeWild: id => {
          const origin = typeof ports.wildActorPos === 'function'
            ? ports.wildActorPos(id)
            : this.population?.actorPosition?.(id);
          return [...(ports.observeWild?.(id) ?? []), ...this.foodCuesFor(id, origin, 24)];
        },
      }
      : { ...ports, worldId, domainId, floorId, effective: this.effective, sightProbe: this.sightProbe };
    if (wrappedDomesticActors) baseFamilyPorts.domesticActors = wrappedDomesticActors;
    if (this.#expansionEnabled) {
      baseFamilyPorts.familyExpansion = true;
      baseFamilyPorts.wildSites = [];
    }
    this.population = new FamilyRuntime(baseFamilyPorts, this.roll);
    if (this.#expansionEnabled) {
      if (!probeWildExpansion(this.population.wild)) {
        this.population.wild.dispose();
        this.population.wild = new WildPopulation({
          profiles: this.#expandedWildProfiles,
          definitions: this.#expandedWildDefinitions,
          roll: this.roll,
          worldId,
          reachable: baseFamilyPorts.wildReachable ?? (() => false),
          observe: baseFamilyPorts.observeWild,
          effective: baseFamilyPorts.effective ?? null,
          sightProbe: baseFamilyPorts.sightProbe ?? null,
          chooseIntent: typeof baseFamilyPorts.chooseIntent === 'function' ? baseFamilyPorts.chooseIntent : null,
          domainId,
          floorId,
        });
      }
      for (const { site, roster } of initialWildSites) {
        this.population.wild.mount(site, roster);
        if (isTrimmedString(site?.id, 2048)) this.#mountedWildSites.add(site.id);
      }
    } else {
      for (const { site } of initialWildSites) {
        if (isTrimmedString(site?.id, 2048)) this.#mountedWildSites.add(site.id);
      }
    }

    const resolveSceneRoot = () => {
      const explicit = gp?.populationScene ?? ports.populationScene;
      if (typeof explicit === 'function') return explicit();
      if (explicit && typeof explicit === 'object') return explicit;
      return game.actorGroup ?? game.worldDirector?.chunkStreamer?.rootGroup ?? game.scene ?? null;
    };
    const heightAt = (x, z) => {
      if (game.worldDirector?.getWalkableY) return game.worldDirector.getWalkableY(x, z);
      const plane = this.graph?.sampleMacro?.(x, z);
      return plane?.walkableY ?? plane?.height;
    };
    this.populationVisuals = new PopulationVisuals({
      enabled: this.#populationVisualsEnabled,
      motion: this.growth.motion === true,
      buildVisual: (look, lod, selection) => (
        selection !== null && selection !== undefined
          ? this.population.visual(look, lod, selection)
          : this.population.visual(look, lod)
      ),
      hasModels: () => Boolean(this.population?.hasModels),
      isDeferred: () => this.#isVisualDeferred(),
      requestModels: actorId => {
        const catalog = this.game.worldDirector?.packWorldHydrator;
        if (catalog?.loadFamilyEntries && this.#isVisualDeferred()) {
          this.requestModels(catalog, actorId);
        }
      },
      sceneRoot: resolveSceneRoot,
      resolveEntity: typeof gp?.resolveEntity === 'function'
        ? gp.resolveEntity
        : (typeof ports.resolveEntity === 'function' ? ports.resolveEntity : null),
      worldEntities: () => this.game?.worldEntities ?? null,
      campEntities: () => this.entities,
      heightAt,
      lodFor: typeof gp?.populationLod === 'function'
        ? gp.populationLod
        : (typeof ports.populationLod === 'function' ? ports.populationLod : null),
      onGap: (actorId, reason, detail) => {
        this.ports.onFamilyGap?.(actorId, detail ? `${reason}: ${detail}` : reason);
        this.#reportGrowthGap(actorId, reason, detail);
      },
    });

    this.loadouts = ports.loadouts ?? ((id, biome, tier, actor, selection) => {
      if (selection === undefined || selection === null) {
        return catalogLoadout(species[id], biome, tier, actor, this.roll);
      }
      const roleCtx = {
        actorId: selection.actorId ?? actor,
        roleId: selection.roleId,
        ...(Array.isArray(selection.tags) ? { tags: [...selection.tags] } : {}),
        ...(Array.isArray(selection.weaponClasses) ? { weaponClasses: [...selection.weaponClasses] } : {}),
        worldId,
        ...(this.#rolePolicyVersion !== undefined ? { policyVersion: this.#rolePolicyVersion } : {}),
      };
      return catalogLoadout(species[id], biome, tier, actor, this.roll, roleCtx);
    });

    const campOpts = {
      roll: this.roll,
      species,
      loadouts: this.loadouts,
      worldId,
      duties: ports.species
        ? undefined
        : (this.#mixedDutiesEnabled
          ? (roster, frame, reachable) => this.#planDuties(roster, frame, reachable)
          : this.population.duties.bind(this.population)),
      ...(typeof ports.campReachable === 'function' ? { reachable: ports.campReachable } : {}),
      ready: (id, skill) => game.unifiedWorld?.battle?.ready(id, skill) ?? true,
      effective: this.effective,
      sightProbe: this.sightProbe,
      chooseIntent: typeof ports.chooseIntent === 'function' ? ports.chooseIntent : null,
      ...(this.#growthConfig ? {
        rolePolicy: this.#rolesActive ? this.#rolePolicy : null,
        ...(this.#rolesActive && this.#capabilitiesFor ? { capabilitiesFor: this.#capabilitiesFor } : {}),
        ...(this.#rolesActive && this.#verifyLoadout ? { verifyLoadout: this.#verifyLoadout } : {}),
        ...(this.#rolesActive && this.#groupPermit !== undefined ? { groupPermit: this.#groupPermit } : {}),
        evolutionRules: this.growth.evolution ? this.#evolutionRules : null,
        ...(this.growth.evolution && this.#onDayBoundary ? { onDayBoundary: this.#onDayBoundary } : {}),
        cues: Boolean(this.growth.motion),
        growth: this.#growthConfig,
      } : {}),
      observe: id => {
        const origin = this.entities.get(id)?.unit.position;
        const rev = this.lastSpatialRevision;
        const cues = this.players.filter(p => p.alive).map(p => {
          const cue = {
            kind: 'sight', sourceId: p.actorId, origin: p.pos, simMs: this.simMs, crouch: p.stealth,
            ...(Number.isSafeInteger(p.domainId) ? { domainId: p.domainId } : {}),
            ...(Number.isSafeInteger(p.floorId) ? { floorId: p.floorId } : {}),
            ...(Number.isSafeInteger(rev) ? { spatialRevision: rev } : {}),
          };
          // When a spatial sight probe is installed, let CampPerception invoke it so
          // occluded, cross-floor, cross-domain, stale, and unverified stay distinct.
          if (!this.sightProbe) {
            cue.occlusion = !worldSight(game, origin, p.pos, ports.visible);
          }
          return cue;
        });
        if (typeof ports.observeCamp === 'function') {
          const extra = ports.observeCamp(id);
          if (Array.isArray(extra)) cues.push(...extra);
        }
        if (this.foodEnabled && origin) {
          cues.push(...this.foodCuesFor(id, origin, 12));
        }
        return cues;
      },
    };
    this.camps = new CampSimulation(campOpts);
  }

  stream(pos, frame = this.lastFrame) {
    if (!this.graph?.sampleMacro) return;
    const tile = v=>Math.floor(v/250), x=tile(pos.x), z=tile(pos.z);
    const tide=this.ports.tide?.() ?? {isLowTide:gameLowTide(this.game)};
    this.highTide=tide.isLowTide===false || (tide.phase ?? tide)==='high';
    const key = [x,z,tide.isLowTide ?? tide.phase ?? tide].join(',');
    const wantSites = this.ports.siteGeneration?.enabled === true;
    const wantWild = this.#wildStreamEnabled;
    const campsStale = this.key!==key;
    const sitesStale = wantSites && this.siteKey!==key;
    const wildStale = wantWild && this.#wildStreamKey!==key;
    if (!campsStale && !sitesStale && !wildStale) return;
    this.key = key;
    this.topology ??= this.ports.topology ?? topologyFor(this.graph);
    const samples=new Map();
    const sampleTerrain=p=>{
      const key=p.x+'/'+p.z;
      if (!samples.has(key)) samples.set(key,terrainAt(this.graph,p));
      return samples.get(key);
    };
    if (campsStale) {
    const spawns = [];
    for (let i=x-1;i<=x+1;i++) for (let j=z-1;j<=z+1;j++) {
      const region = {regionId:'outer/'+i+'/'+j,min:{x:i*250,y:0,z:j*250},max:{x:(i+1)*250,y:0,z:(j+1)*250}};
      spawns.push(...planRegion({region,topology:this.topology,roll:this.roll,
        sampleTerrain,tide,
        densityByRing:this.ports.densityByRing ?? {R1:0.15,R2:3,R3:7}}));
    }
    const wanted = new Set(spawns.map(s=>s.campId));
    for (const id of [...this.mounted]) if (!wanted.has(id)) {
      this.#syncCampPressure(id, 'unmount', frame);
      const savedCamp = this.camps.unmount(id);
      this.dormant.set(id, savedCamp);
      this.mounted.delete(id);
      this.parleyOutcomes.delete(id);
      this.#seenParley.delete(id);
      this.#campPopulationBaseline.delete(id);
      this.#commandAnchors.delete(id);
      for (const [aid, cid] of [...this.#actorCamp.entries()]) {
        if (cid === id) this.#actorCamp.delete(aid);
      }
    }
    const claimed = this.camps.serialize().data.lords.map(l=>l.family);
    const canExpand = !this.ports.species && this.#canSpawnExpansion(frame);
    const allowRoles = this.#rolesActive && this.#authority(frame) === 'solo';
    const worldId = this.siteWorldId();
    for (const s of spawns) if (!this.mounted.has(s.campId)) {
      let roster = this.dormant.get(s.campId);
      const isRemount = Boolean(roster);
      if (!roster) {
        const opts = {
          roll: this.roll,
          species: this.ports.species ?? (canExpand ? this.#expandedCampSpecies : families.camps),
          loadouts: this.loadouts,
          tierWeights: this.ports.tierWeights,
          worldRarity: {
            claimedWorldUniques: claimed,
            ...(allowRoles && this.#groupPermit !== undefined ? { groupPermit: this.#groupPermit } : {}),
          },
          ...(allowRoles ? {
            rolePolicy: this.#rolePolicy,
            worldId,
            ...(this.#capabilitiesFor ? { capabilitiesFor: this.#capabilitiesFor } : {}),
            ...(this.#verifyLoadout ? { verifyLoadout: this.#verifyLoadout } : {}),
          } : {}),
        };
        if (!this.ports.species) s.biomeId=campTerrain[s.biomeId]??s.biomeId;
        roster = rollCamp(s,opts);
        if (!roster.actors.length && !roster.claims.length) continue;
        if (roster.claims.length) {
          opts.worldRarity.approvedClaims = roster.claims;
          roster = rollCamp(s,opts);
          claimed.push(...roster.appearances.filter(a=>a.tier===4).map(a=>a.speciesId));
        }
        if (Array.isArray(roster.rejected) && roster.rejected.length > 0) {
          for (const rej of roster.rejected) {
            this.#reportGrowthGap(rej.actorId, rej.reason ?? 'role_rejected', s.campId);
          }
        }
        if (!roster.actors.length) continue;
        // Use validated, dry interior points for the family's daily activity.
        // A content provider can replace these with actual scenery anchors.
        const family=roster.appearances[0]?.speciesId;
        const anchors=this.ports.campAnchors?.(s,family) ?? this.campsites(family,s);
        for (const a of anchors) {
          const site=sampleTerrain(a.pos);
          if (distance(a.pos,s.center)>s.radiusM-2 || !site.walkable || site.slope>0.35 ||
              !this.allowed(s.center,a.pos)) continue;
          s.anchors.push({...a,pos:{...a.pos,y:site.heightM}});
        }
        for (const [i,a] of roster.actors.entries()) {
          const angle = i*2*Math.PI/roster.actors.length;
          a.pos.x+=3*Math.cos(angle);
          a.pos.z+=3*Math.sin(angle);
          a.pos.y=terrainAt(this.graph,a.pos).heightM;
        }
      }
      this.camps.mount(s,roster);
      this.dormant.delete(s.campId);
      this.mounted.add(s.campId);
      const mountedAnchors = isRemount ? (roster?.data?.camps?.[0]?.spawn?.anchors ?? s.anchors) : s.anchors;
      this.#recordCommandAnchors(s.campId, mountedAnchors);
      const mountedActors = isRemount ? (roster?.data?.camps?.[0]?.actors ?? []) : roster.actors;
      for (const a of mountedActors) this.#actorCamp.set(a.actorId, s.campId);
      this.#syncCampPressure(s.campId, isRemount ? 'remount' : 'mount', frame);
    }
    }
    if (sitesStale) this.streamSites(x,z,tide,sampleTerrain,key);
    if (wildStale) this.#streamWildSites(x,z,tide,sampleTerrain,key,frame);
  }

  siteWorldId() {
    return this.ports.worldId ?? this.ports.siteGeneration?.worldId ?? this.game.activeWorldId ?? 'local';
  }

  #reportGrowthGap(actorId, reason, detail = '') {
    if (!this.#onGrowthGap) return;
    try {
      this.#onGrowthGap({ actorId, reason, detail: typeof detail === 'string' ? detail : '' });
    } catch {
      // Isolate diagnostic listener errors.
    }
  }

  #isVisualDeferred() {
    const catalog = this.game?.worldDirector?.packWorldHydrator;
    return Boolean(
      catalog?.loadFamilyEntries &&
      !this.ports.buildMonster &&
      !this.ports.resolveFamily &&
      !this.ports.familyEntries,
    );
  }

  #canSpawnExpansion(frame = this.lastFrame) {
    if (!this.#expansionEnabled) return false;
    if (this.#growthPorts?.expansionPolicy === false) return false;
    if (this.#legacyRestoreWithoutPolicy && this.#growthPorts?.expansionPolicy !== true) return false;
    if (this.#authority(frame) !== 'solo') return false;
    if (this.game?.multiplayerRuntime?.session?.roomId) return false;
    const session = this.game?.seedSession;
    if (session && !session.disposed && session.growth && typeof session.growth === 'object') {
      if (session.growth.canSpawnExpansion !== true) return false;
    }
    return true;
  }

  #planDuties(roster, frame, reachable) {
    const looks = Array.isArray(roster?.appearances) ? roster.appearances : [];
    if (!looks.length) return [];
    const firstId = looks[0]?.speciesId;
    const isLegacyHomogeneous = Boolean(
      firstId &&
      hasOwn(families.camps, firstId) &&
      looks.every(l => l?.speciesId === firstId) &&
      (!Array.isArray(roster.selections) || roster.selections.length === 0) &&
      (!Array.isArray(roster.identities) || roster.identities.length === 0),
    );
    if (isLegacyHomogeneous) {
      return this.population.duties(roster, frame, reachable);
    }
    const speciesMap = this.#campDutySpecies;
    const primarySpec = firstId && hasOwn(speciesMap, firstId) ? speciesMap[firstId] : null;
    if (!looks.some(l => l?.speciesId && hasOwn(speciesMap, l.speciesId))) return [];
    return planCampDuties({
      spec: primarySpec,
      species: speciesMap,
      roster,
      frame: { ...frame, reachable },
      anchors: roster.spawn.anchors,
      roll: this.roll,
    });
  }

  #streamWildSites(x, z, tide, sampleTerrain, key, frame) {
    this.#wildStreamKey = key;
    const worldId = this.siteWorldId();
    const domainId = Number.isSafeInteger(this.ports.domainId) ? cleanZero(this.ports.domainId) : 0;
    const floorId = Number.isSafeInteger(this.ports.floorId) ? cleanZero(this.ports.floorId) : 0;
    const wildAnchorsFn = typeof this.#growthPorts?.wildAnchors === 'function'
      ? this.#growthPorts.wildAnchors
      : (typeof this.ports.wildAnchors === 'function' ? this.ports.wildAnchors : null);
    const providerFn = typeof this.#growthPorts?.wildSiteProvider === 'function'
      ? this.#growthPorts.wildSiteProvider
      : (typeof this.ports.wildSiteProvider === 'function' ? this.ports.wildSiteProvider : null);

    const candidates = [];
    const seenRaw = new Set();
    const pushCandidate = (raw, fallbackRegionId) => {
      if (!raw || typeof raw !== 'object') return;
      const rawId = isTrimmedString(raw.siteId, 512) ? raw.siteId : (isTrimmedString(raw.id, 512) ? raw.id : null);
      if (!rawId) return;
      const regionId = isTrimmedString(raw.regionId, 256) ? raw.regionId : fallbackRegionId;
      const sDomain = Number.isSafeInteger(raw.domainId) ? cleanZero(raw.domainId) : domainId;
      const sFloor = Number.isSafeInteger(raw.floorId) ? cleanZero(raw.floorId) : floorId;
      const canonicalId = WILD_SITE_PREFIX + JSON.stringify([worldId, sDomain, sFloor, regionId, rawId]);
      if (seenRaw.has(canonicalId)) return;
      seenRaw.add(canonicalId);
      candidates.push({ raw, rawId, regionId, domainId: sDomain, floorId: sFloor, canonicalId });
    };

    for (const site of this.sites.values()) {
      const explicitWild = WILD_SITE_USES.has(site.use) || isTrimmedString(site.habitatId);
      if (!explicitWild && !wildAnchorsFn) continue;
      const fallbackRegion = isTrimmedString(site.regionId)
        ? site.regionId
        : `outer/${Math.floor(site.center.x / 250)}/${Math.floor(site.center.z / 250)}`;
      pushCandidate(site, fallbackRegion);
    }

    if (providerFn) {
      for (let i = x - 1; i <= x + 1; i += 1) {
        for (let j = z - 1; j <= z + 1; j += 1) {
          const regionId = `outer/${i}/${j}`;
          const region = {
            regionId,
            domainId,
            floorId,
            min: { x: i * 250, y: 0, z: j * 250 },
            max: { x: (i + 1) * 250, y: 0, z: (j + 1) * 250 },
          };
          let provided;
          try {
            provided = providerFn({ region, sampleTerrain, topology: this.topology, tide, worldId, domainId, floorId });
          } catch (error) {
            this.#reportGrowthGap(regionId, 'wild_site_provider_failed', error?.message);
            continue;
          }
          if (!Array.isArray(provided)) continue;
          for (const item of provided) pushCandidate(item, regionId);
        }
      }
    }

    candidates.sort((a, b) => compareCodePoint(a.canonicalId, b.canonicalId));
    const wanted = new Set();
    const authority = this.#authority(frame);
    const canExpand = this.#canSpawnExpansion(frame);

    for (let i = 0; i < candidates.length; i += 1) {
      const entry = candidates[i];
      const { raw, rawId, regionId, domainId: sDomain, floorId: sFloor, canonicalId } = entry;
      if (this.#mountedWildSites.has(canonicalId)) {
        wanted.add(canonicalId);
        continue;
      }
      if (this.#dormantWild.has(canonicalId)) {
        const saved = this.#dormantWild.get(canonicalId);
        const savedSite = saved?.data?.sites?.[0]?.site;
        if (savedSite) {
          try {
            this.population.wild.mount(savedSite, saved);
            this.#dormantWild.delete(canonicalId);
            this.#mountedWildSites.add(canonicalId);
            wanted.add(canonicalId);
          } catch (error) {
            this.#reportGrowthGap(canonicalId, 'wild_remount_failed', error?.message);
          }
        }
        continue;
      }
      if (authority === 'guest') continue;

      const baseCenter = plainPoint(raw.center);
      if (!baseCenter) continue;
      const ground = sampleTerrain(baseCenter);
      if (!ground || !isTrimmedString(ground.biomeId) || ground.isLava === true) continue;
      if (!ground.walkable && !ground.isWater) continue;
      if (isTrimmedString(raw.biomeId) && raw.biomeId !== ground.biomeId) continue;
      const biomeId = ground.biomeId;
      const center = {
        x: baseCenter.x,
        y: Number.isFinite(ground.heightM) ? ground.heightM : baseCenter.y,
        z: baseCenter.z,
      };

      let extra = null;
      if (wildAnchorsFn) {
        try {
          extra = wildAnchorsFn(raw, ground, { worldId, domainId: sDomain, floorId: sFloor, regionId, sampleTerrain });
        } catch (error) {
          this.#reportGrowthGap(canonicalId, 'wild_anchors_failed', error?.message);
          continue;
        }
      }
      if (extra === null && !isTrimmedString(raw.habitatId) && !Array.isArray(raw.anchors)) continue;
      const habitatId = isTrimmedString(extra?.habitatId)
        ? extra.habitatId
        : (isTrimmedString(raw.habitatId) ? raw.habitatId : null);
      if (!habitatId) continue;
      if (habitatId !== 'town_village' && !this.allowed(center, center)) continue;

      const radiusM = Number.isFinite(extra?.radiusM) ? extra.radiusM : raw.radiusM;
      const capacity = Number.isSafeInteger(extra?.capacity) ? extra.capacity : raw.capacity;
      if (!Number.isFinite(radiusM) || radiusM <= 0 || !Number.isSafeInteger(capacity) || capacity <= 0) continue;

      const rawAnchors = Array.isArray(extra?.anchors) ? extra.anchors : (Array.isArray(raw.anchors) ? raw.anchors : null);
      if (!rawAnchors || !rawAnchors.length) continue;

      const anchors = [];
      const seenAnchors = new Set();
      for (let aIdx = 0; aIdx < rawAnchors.length; aIdx += 1) {
        const a = rawAnchors[aIdx];
        if (!a || typeof a !== 'object' || !isTrimmedString(a.id) || !isTrimmedString(a.kind)) continue;
        if (seenAnchors.has(a.id)) continue;
        const slots = Number.isSafeInteger(a.slots) ? a.slots : 0;
        if (slots <= 0 || a.active === false) continue;
        const pt = plainPoint(a.pos);
        if (!pt) continue;
        const aGround = sampleTerrain(pt);
        if (!aGround || aGround.isLava === true) continue;
        const wet = isWaterAnchor(a);
        const aerial = AERIAL_ANCHOR_KINDS.has(a.kind);
        if (wet && aGround.isWater !== true && a.water !== true && !Number.isFinite(aGround.waterLevelM)) continue;
        if (!wet && !aerial && aGround.walkable === false) continue;
        const ay = (aerial || (wet && a.pos?.y !== undefined)) && Number.isFinite(a.pos?.y)
          ? a.pos.y
          : (Number.isFinite(aGround.heightM) ? aGround.heightM : center.y);
        const apos = { x: pt.x, y: ay, z: pt.z };
        if (Math.hypot(apos.x - center.x, apos.y - center.y, apos.z - center.z) > radiusM) continue;
        seenAnchors.add(a.id);
        anchors.push({
          id: a.id,
          kind: a.kind,
          slots,
          pos: apos,
          active: true,
          ...(typeof a.roofed === 'boolean' ? { roofed: a.roofed } : {}),
          ...(typeof a.water === 'boolean' ? { water: a.water } : {}),
        });
      }
      if (!anchors.length) continue;
      anchors.sort((a, b) => compareCodePoint(a.id, b.id));

      const siteObj = { id: canonicalId, center, radiusM, capacity, habitatId, biomeId, anchors };
      const speciesHint = isTrimmedString(extra?.species)
        ? extra.species
        : (isTrimmedString(raw.species) ? raw.species : null);
      const roster = this.#rollWildRoster({
        site: siteObj,
        worldId,
        domainId: sDomain,
        floorId: sFloor,
        regionId,
        rawId,
        canExpand,
        speciesHint,
        sampleTerrain,
      });
      if (!roster) continue;
      try {
        this.population.wild.mount(siteObj, roster);
        this.#mountedWildSites.add(canonicalId);
        wanted.add(canonicalId);
      } catch (error) {
        this.#reportGrowthGap(canonicalId, 'wild_mount_failed', error?.message);
      }
    }

    let unmountedAny = false;
    for (const siteId of [...this.#mountedWildSites]) {
      if (!siteId.startsWith(WILD_SITE_PREFIX) || wanted.has(siteId)) continue;
      try {
        const saved = this.population.wild.unmount(siteId);
        this.#dormantWild.set(siteId, saved);
        this.#mountedWildSites.delete(siteId);
        unmountedAny = true;
      } catch (error) {
        this.#reportGrowthGap(siteId, 'wild_unmount_failed', error?.message);
      }
    }
    if (unmountedAny && this.populationVisuals) {
      this.populationVisuals.pruneActors((actorId, kind) => (
        kind === 'wild' ? this.population.hasWildActor(actorId) : true
      ));
    }
  }

  #rollWildRoster({ site, worldId, domainId, floorId, regionId, rawId, canExpand, speciesHint, sampleTerrain }) {
    const defs = canExpand ? this.#expandedWildDefinitions : wildDefinitions;
    const profiles = canExpand ? this.#expandedWildProfiles : families.wild;
    const anchorKinds = new Set(site.anchors.map(a => a.kind));
    const waterAnchors = site.anchors.filter(isWaterAnchor);
    const eligible = [];

    for (let i = 0; i < defs.length; i += 1) {
      const row = defs[i];
      const speciesId = row.spec.speciesId;
      const spec = hasOwn(profiles, speciesId) ? profiles[speciesId] : null;
      if (!spec || !spec.family) continue;
      if (speciesHint && speciesHint !== speciesId && speciesHint !== row.key) continue;
      if (!spec.family.habitats.includes(site.habitatId)) continue;
      if (!hasOwn(row.spec.habitatBiomes, site.habitatId)) continue;
      if (!row.spec.habitatBiomes[site.habitatId].includes(site.biomeId)) continue;
      if (row.key === 'brook_fish' && !waterAnchors.length) continue;
      const neededKinds = specAnchorKinds(row, spec);
      let hasMatchingAnchor = false;
      for (const k of neededKinds) {
        if (anchorKinds.has(k)) {
          hasMatchingAnchor = true;
          break;
        }
      }
      if (!hasMatchingAnchor) continue;
      if (lowestRollableTier(spec) < 0) continue;
      if (spec.rooted === true) {
        const hasWalkable = site.anchors.some(a => !isWaterAnchor(a) && sampleTerrain(a.pos)?.walkable !== false);
        if (!hasWalkable) continue;
      }
      eligible.push({ row, spec, neededKinds });
    }
    if (!eligible.length) return null;
    eligible.sort((a, b) => compareCodePoint(a.spec.speciesId, b.spec.speciesId));

    const uSpecies = this.roll(JSON.stringify(['wild_site_species', worldId, domainId, floorId, regionId, rawId]));
    if (!Number.isFinite(uSpecies) || uSpecies < 0 || uSpecies >= 1) return null;
    const picked = eligible[Math.floor(uSpecies * eligible.length)];
    const { row, spec, neededKinds } = picked;
    const social = spec.family.social;
    let memberCount = 1;
    if (social !== 'solitary' && site.capacity > 1) {
      const uCount = this.roll(JSON.stringify(['wild_site_count', worldId, domainId, floorId, regionId, rawId, spec.speciesId]));
      if (!Number.isFinite(uCount) || uCount < 0 || uCount >= 1) return null;
      memberCount = Math.min(site.capacity, 2 + Math.floor(uCount * 2));
    }

    const spawnAnchors = row.key === 'brook_fish'
      ? waterAnchors
      : site.anchors.filter(a => neededKinds.has(a.kind) && (spec.rooted !== true || !isWaterAnchor(a)));
    const usableAnchors = spawnAnchors.length ? spawnAnchors : site.anchors;
    const tier = lowestRollableTier(spec);
    const actors = [];
    const appearances = [];

    for (let i = 0; i < memberCount; i += 1) {
      const anchor = usableAnchors[i % usableAnchors.length];
      const actorId = `wild/${JSON.stringify([worldId, domainId, floorId, regionId, rawId])}/${String(i).padStart(4, '0')}`;
      const uMorph = this.roll(JSON.stringify(['wild_site_morph', actorId]));
      if (!Number.isFinite(uMorph) || uMorph < 0 || uMorph >= 1) return null;
      const morphHash = hashHex8(spec.speciesId, site.biomeId, tier, uMorph);
      const look = appearance(actorId, spec.speciesId, site.biomeId, tier, morphHash, []);
      try {
        familyLook(spec, look);
      } catch {
        continue;
      }
      const memberPos = { x: anchor.pos.x, y: anchor.pos.y, z: anchor.pos.z };
      if (row.key !== 'brook_fish' && memberCount > 1 && site.radiusM > 0.5) {
        const angle = (i * 2 * Math.PI) / memberCount;
        const offset = 0.25;
        const candidate = {
          x: anchor.pos.x + Math.cos(angle) * offset,
          y: anchor.pos.y,
          z: anchor.pos.z + Math.sin(angle) * offset,
        };
        if (Math.hypot(candidate.x - site.center.x, candidate.y - site.center.y, candidate.z - site.center.z) <= site.radiusM) {
          memberPos.x = candidate.x;
          memberPos.z = candidate.z;
        }
      }
      actors.push({
        actorId,
        pos: memberPos,
        alive: true,
        hpRatio: 1,
        parts: [...spec.parts].sort(compareCodePoint),
        brokenParts: [],
        availableActions: [...spec.availableActions].sort(compareCodePoint),
        equippedIds: [],
      });
      appearances.push(look);
    }
    return actors.length ? { actors, appearances } : null;
  }

  streamSites(x,z,tide,sampleTerrain,key) {
    this.siteKey = key;
    const domainId = Number.isInteger(this.ports.domainId) ? this.ports.domainId : 0;
    const floorId = Number.isInteger(this.ports.floorId) ? this.ports.floorId : 0;
    const genCfg = this.ports.siteGeneration;
    const generation = {
      ...genCfg,
      worldId: genCfg.worldId ?? this.siteWorldId(),
      worldSeed: genCfg.worldSeed ?? String(this.game.seed ?? ''),
    };
    const nextSites = new Map();
    const nextRegions = new Map();
    const rawSample = p => {
      const base = this.graph.sampleMacro(p.x, p.z);
      const point = sampleTerrain(p);
      return Number.isFinite(base?.moisture01) ? { ...point, moisture01: base.moisture01 } : point;
    };
    const sampler = typeof genCfg.sampleTerrain === 'function' ? genCfg.sampleTerrain : rawSample;
    for (let i=x-1;i<=x+1;i++) for (let j=z-1;j<=z+1;j++) {
      const region = {
        regionId: 'outer/'+i+'/'+j, domainId, floorId,
        min: { x: i*250, y: 0, z: j*250 }, max: { x: (i+1)*250, y: 0, z: (j+1)*250 },
      };
      const planned = planRegion({ region, topology: this.topology, sampleTerrain: sampler, tide, generation });
      for (const site of planned) {
        if (nextSites.has(site.siteId)) continue;
        nextSites.set(site.siteId, site);
        const rKey = site.regionKey.encoded;
        if (!nextRegions.has(rKey)) nextRegions.set(rKey, new Set());
        nextRegions.get(rKey).add(site.siteId);
      }
    }
    for (const [id, prev] of this.sites) if (!nextSites.has(id)) this.ports.onSiteUnmount?.(prev);
    for (const [id, site] of nextSites) if (!this.sites.has(id)) this.ports.onSiteMount?.(site);
    this.sites = nextSites;
    this.siteRegions = nextRegions;
  }

  clearSites() {
    for (const site of this.sites.values()) this.ports.onSiteUnmount?.(site);
    this.sites.clear();
    this.siteRegions.clear();
    this.siteKey = null;
  }

  subjectFor(idOrKey,context={}) {
    if (this.disposed || typeof idOrKey !== 'string' || !idOrKey.trim()) return null;
    const live = this.game.atomicWorld?.plants?.subjectFor?.(idOrKey, context);
    if (live && live.ok !== false) return live;
    const direct = this.sites.get(idOrKey);
    if (direct?.subject) return direct.subject;
    for (const site of this.sites.values()) if (site.subject?.key === idOrKey) return site.subject;
    return null;
  }

  nearbyFood(origin,options={}) {
    const pt = !this.disposed ? plainPoint(origin) : null;
    if (!pt) return Object.freeze({ entries: Object.freeze([]), known: Object.freeze([]), cues: Object.freeze([]) });
    const maxDistanceM = options.maxDistanceM ?? 24;
    const domainId = options.domainId ?? (Number.isInteger(this.ports.domainId) ? this.ports.domainId : undefined);
    const floorId = options.floorId ?? (Number.isInteger(this.ports.floorId) ? this.ports.floorId : undefined);
    const candidates = [];
    const suppressedKeys = new Set();
    const plants = this.game.atomicWorld?.plants;
    if (plants && typeof plants.foodCandidates === 'function') {
      const live = plants.foodCandidates(pt, { ...options, maxDistanceM, domainId, floorId });
      for (const entry of live.candidates) candidates.push(entry);
      for (const key of live.suppressedKeys) suppressedKeys.add(key);
    }
    if (typeof this.ports.siteFoodSource === 'function') {
      const extra = this.ports.siteFoodSource(pt, options);
      if (extra) for (const entry of extra) candidates.push(entry);
    }
    for (const site of this.sites.values()) {
      if (distance(pt, site.center) <= maxDistanceM) {
        candidates.push({ subject: site.subject, position: site.center, owned: site.owned, ownerId: site.ownerId });
      }
    }
    const res = knownFoodFromSites(candidates, {
      origin: pt,
      maxDistanceM,
      domainId,
      floorId,
      frame: options.frame ?? this.lastFrame ?? undefined,
      simMs: options.simMs ?? this.simMs,
      observedAt: options.observedAt,
      expiresAt: options.expiresAt,
      ttlSec: options.ttlSec,
      canSee: options.canSee,
      suppressedKeys,
    });
    return res?.ok === false
      ? Object.freeze({ entries: Object.freeze([]), known: Object.freeze([]), cues: Object.freeze([]) })
      : res;
  }

  foodCuesFor(actorId,origin,maxDistanceM) {
    const pt = !this.disposed ? plainPoint(origin) : null;
    if (!pt) return [];
    const domainId = Number.isSafeInteger(this.lastFrame?.domainId) ? this.lastFrame.domainId
      : (Number.isSafeInteger(this.ports.domainId) ? this.ports.domainId : undefined);
    const floorId = Number.isSafeInteger(this.lastFrame?.floorId) ? this.lastFrame.floorId
      : (Number.isSafeInteger(this.ports.floorId) ? this.ports.floorId : undefined);
    const canSee = this.spatial
      ? p => worldSight(this.game, pt, p, this.ports.visible, {
        spatial: this.spatial,
        strict: true,
        ...(domainId !== undefined ? { domainId } : {}),
        ...(floorId !== undefined ? { floorId } : {}),
        ...(Number.isSafeInteger(this.lastSpatialRevision) ? { revision: this.lastSpatialRevision } : {}),
      })
      : p => worldSight(this.game, pt, p, this.ports.visible);
    const observedAt = this.lastFrame ? resolveFrameGameSec(this.lastFrame) : 0;
    const res = this.nearbyFood(pt, {
      maxDistanceM, frame: this.lastFrame, simMs: this.simMs, observedAt, canSee, domainId, floorId,
    });
    return res.entries.map(e => ({
      ...e.cue,
      observedAt: e.known.observedAt,
      expiresAt: e.known.expiresAt,
      ...(Number.isSafeInteger(this.lastSpatialRevision) ? { spatialRevision: this.lastSpatialRevision } : {}),
    }));
  }

  #readSpatialRevision(frame) {
    if (Number.isSafeInteger(frame?.spatialRevision)) return frame.spatialRevision;
    return readSpatialRevisionFrom(this.spatial);
  }

  #pressurePort() {
    const dormantFlag = typeof this.ports.seed?.dormant === 'boolean'
      ? this.ports.seed.dormant
      : (typeof this.game?.worldPorts?.seed?.dormant === 'boolean' ? this.game.worldPorts.seed.dormant : undefined);
    if (dormantFlag === false) return null;
    const port = hasOwn(this.ports, 'pressure')
      ? this.ports.pressure
      : (dormantFlag === true ? this.game?.worldPorts?.pressure : null);
    if (port && typeof port === 'object' && typeof port.read === 'function' && typeof port.commit === 'function') {
      return port;
    }
    return null;
  }

  #currentDay(frame, summary = null) {
    if (Number.isSafeInteger(frame?.date?.day) && frame.date.day >= 0) return cleanZero(frame.date.day);
    try {
      const calDay = this.game?.worldClock?.getCalendarDate?.()?.day;
      if (Number.isSafeInteger(calDay) && calDay >= 0) return cleanZero(calDay);
    } catch {
      // Ignore clock errors and fall back to summary.
    }
    if (Number.isSafeInteger(summary?.lastDay) && summary.lastDay >= 0) return cleanZero(summary.lastDay);
    return null;
  }

  #recordCampForageReceipt(entry, parsed) {
    if (!entry.campId || !this.#pressurePort()) return;
    const day = parsed.day !== undefined ? parsed.day : this.#currentDay(this.lastFrame);
    if (day === null) return;
    const receiptId = parsed.eventId ?? entry.commandId;
    let list = this.#campForageReceipts.get(entry.campId);
    if (!list) {
      list = [];
      this.#campForageReceipts.set(entry.campId, list);
    }
    if (list.some(r => r.receiptId === receiptId)) return;
    if (list.length >= MAX_CAMP_RECEIPTS) {
      this.#setPressureError(entry.campId, 'too_many_receipts');
      return;
    }
    list.push({
      receiptId,
      commandId: entry.commandId,
      ...(parsed.eventId !== undefined ? { eventId: parsed.eventId } : {}),
      day,
      amount: parsed.amount !== undefined ? parsed.amount : 1,
      ok: true,
      committed: true,
      outcome: 'granted',
      authority: this.#authority(this.lastFrame),
      replay: false,
      kind: 'forage_receipt',
      worldId: entry.worldId,
      campId: entry.campId,
      actorId: entry.actorId,
      siteKey: entry.siteKey,
    });
  }

  #collectCampReceipts(regionKey, campId) {
    const out = [];
    const seen = new Set();
    const local = this.#campForageReceipts.get(campId);
    if (local) {
      for (const r of local) {
        if (!seen.has(r.receiptId)) {
          seen.add(r.receiptId);
          out.push(r);
        }
      }
    }
    if (typeof this.ports.campReceipts === 'function') {
      try {
        const extra = this.ports.campReceipts(regionKey, campId);
        if (Array.isArray(extra)) {
          for (const r of extra) {
            if (!r || typeof r !== 'object') continue;
            const rid = r.receiptId ?? r.eventId ?? r.commandId;
            if (typeof rid === 'string' && seen.has(rid)) continue;
            if (typeof rid === 'string') seen.add(rid);
            out.push(r);
          }
        }
      } catch {
        this.#setPressureError(campId, 'camp_receipts_failed');
      }
    }
    return out;
  }

  #pruneCampReceipts(campId, committedDay, dayReceiptIds) {
    const local = this.#campForageReceipts.get(campId);
    if (!local || !local.length) return;
    const keptIds = new Set(Array.isArray(dayReceiptIds) ? dayReceiptIds : []);
    const remaining = local.filter(r => r.day > committedDay || (r.day === committedDay && !keptIds.has(r.receiptId)));
    if (remaining.length) this.#campForageReceipts.set(campId, remaining);
    else this.#campForageReceipts.delete(campId);
  }

  #setPressureError(campId, reason) {
    this.lastPressureError = reason;
    if (isTrimmedString(campId)) setBounded(this.pressureErrors, campId, reason, MAX_FORAGE_HISTORY);
  }

  #clearPressureError(campId) {
    if (isTrimmedString(campId)) this.pressureErrors.delete(campId);
    if (!this.pressureErrors.size) {
      this.lastPressureError = null;
    } else {
      let latest = null;
      for (const value of this.pressureErrors.values()) latest = value;
      this.lastPressureError = latest;
    }
  }

  #syncCampPressure(campId, mode, frame) {
    const pressure = this.#pressurePort();
    if (!pressure) return null;
    if (this.#authority(frame) === 'guest' || frame?.paused === true) return null;
    const summary = this.camps.campSummary(campId);
    if (!summary) return null;
    const day = this.#currentDay(frame, summary);
    if (day === null) {
      this.#setPressureError(campId, 'invalid_day');
      return null;
    }
    const worldId = isTrimmedString(frame?.worldId) ? frame.worldId : this.siteWorldId();
    const domainId = Number.isSafeInteger(frame?.domainId) ? cleanZero(frame.domainId)
      : (Number.isSafeInteger(this.ports.domainId) ? cleanZero(this.ports.domainId) : 0);
    const floorId = Number.isSafeInteger(frame?.floorId) ? cleanZero(frame.floorId)
      : (Number.isSafeInteger(this.ports.floorId) ? cleanZero(this.ports.floorId) : 0);
    const rk = regionSubjectKey({ worldId, domainId, floorId, regionId: summary.regionId }, worldId);
    if (!rk || rk.ok === false) {
      this.#setPressureError(campId, rk?.reason ?? 'invalid_region_key');
      return null;
    }
    const regionKey = rk.encoded;
    let previous;
    try {
      previous = pressure.read(regionKey, campId);
    } catch {
      this.#setPressureError(campId, 'pressure_read_failed');
      return null;
    }
    if (isThenable(previous)) {
      if (typeof previous.catch === 'function') previous.catch(() => {});
      this.#setPressureError(campId, 'async_pressure_port');
      return null;
    }
    if (previous === undefined) previous = null;
    if (previous !== null && typeof previous === 'object') {
      const okField = readOwnData(previous, 'ok');
      if (okField.ok && okField.value === false) {
        const reasonField = readOwnData(previous, 'reason');
        this.#setPressureError(
          campId,
          reasonField.ok && typeof reasonField.value === 'string' ? reasonField.value : 'pressure_read_failed',
        );
        return null;
      }
    }
    // On first fresh mount with no stored baseline, skip eager sparse writes and
    // record the live count so a later confirmed same-day loss is distinguishable.
    if (mode === 'mount' && previous === null) {
      this.#campPopulationBaseline.set(campId, {
        day,
        livingCount: summary.livingCount,
        eaterCount: summary.eaterCount,
      });
      return null;
    }
    const receipts = this.#collectCampReceipts(regionKey, campId);
    const proj = projectCampPressure(summary, {
      day,
      previous,
      worldId,
      regionKey,
      ...(receipts.length ? { receipts } : {}),
    });
    if (!proj || proj.ok === false) {
      this.#setPressureError(campId, proj?.reason ?? 'invalid_pressure_projection');
      return null;
    }
    const baseline = this.#campPopulationBaseline.get(campId);
    const popChangedSameDay = Boolean(
      mode === 'unmount' &&
      previous !== null &&
      proj.day === previous.day &&
      (summary.eaterCount !== previous.value.eaterCount || summary.livingCount !== previous.value.livingCount) &&
      baseline &&
      baseline.day <= proj.day &&
      baseline.livingCount === previous.value.livingCount &&
      baseline.eaterCount === previous.value.eaterCount,
    );
    if (proj.needsWrite) {
      let res;
      try {
        res = popChangedSameDay
          ? pressure.commit(regionKey, campId, proj.expectedDay, proj.next, { allowPopulationChange: true })
          : pressure.commit(regionKey, campId, proj.expectedDay, proj.next);
      } catch {
        this.#setPressureError(campId, 'pressure_commit_failed');
        return null;
      }
      if (isThenable(res)) {
        if (typeof res.catch === 'function') res.catch(() => {});
        this.#setPressureError(campId, 'async_pressure_port');
        return null;
      }
      if (!res || res.ok !== true) {
        this.#setPressureError(campId, typeof res?.reason === 'string' ? res.reason : 'pressure_commit_failed');
        return null;
      }
      this.#pruneCampReceipts(campId, proj.day, proj.value.dayReceiptIds);
    }
    this.#clearPressureError(campId);
    if (mode !== 'unmount') {
      if (proj.eaterCount > 0) this.camps.applyCampHunger(campId, proj.hunger);
      this.#campPopulationBaseline.set(campId, {
        day: proj.day,
        livingCount: summary.livingCount,
        eaterCount: summary.eaterCount,
      });
    }
    return proj;
  }

  #syncParleyOutcomes() {
    for (const campId of this.mounted) {
      const raw = this.camps.parleyOutcome(campId);
      if (!raw) {
        this.parleyOutcomes.delete(campId);
        this.#seenParley.delete(campId);
        continue;
      }
      const sig = JSON.stringify([
        raw.actorId, raw.outcome, raw.simMs, raw.paidGp, raw.choice ?? null, raw.consequence ?? null,
      ]);
      if (this.#seenParley.get(campId) === sig) continue;
      this.#seenParley.set(campId, sig);
      const entry = Object.freeze({ campId, ...raw });
      this.parleyOutcomes.set(campId, entry);
      if (this.offer) {
        const offerCamp = this.entities.get(this.offer.actorId)?.unit?.campId;
        if ((offerCamp === campId || this.offer.actorId === raw.actorId) && !this.camps.campSummary(campId)?.hasOffer) {
          this.offer = null;
        }
      }
      const peaceful = raw.outcome === 'truce' || raw.outcome === 'surrender';
      for (const e of this.entities.values()) {
        if (e.unit?.campId !== campId) continue;
        e.campParleyOutcome = entry;
        if (peaceful && !this.game?.combat?.inCombat && e.kind === 'enemy') {
          e.kind = 'camp_resident';
        }
      }
      if (typeof this.ports.onParleyOutcome === 'function') {
        try {
          this.ports.onParleyOutcome(entry);
        } catch {
          // Isolate listener errors from camp simulation state.
        }
      }
    }
  }

  parleyOutcome(campId) {
    if (this.disposed || !isTrimmedString(campId) || !this.mounted.has(campId)) return null;
    const raw = this.camps.parleyOutcome(campId);
    if (!raw) return null;
    const cached = this.parleyOutcomes.get(campId);
    if (cached && cached.actorId === raw.actorId && cached.outcome === raw.outcome &&
        cached.simMs === raw.simMs && cached.paidGp === raw.paidGp &&
        cached.choice === raw.choice && cached.consequence === raw.consequence) {
      return cached;
    }
    return Object.freeze({ campId, ...raw });
  }

  listActors(query) {
    if (this.disposed || this.hidden) return EMPTY_ACTORS;
    const streamDomain = Number.isSafeInteger(this.lastFrame?.domainId) ? cleanZero(this.lastFrame.domainId)
      : (Number.isSafeInteger(this.ports.domainId) ? cleanZero(this.ports.domainId) : 0);
    const streamFloor = Number.isSafeInteger(this.lastFrame?.floorId) ? cleanZero(this.lastFrame.floorId)
      : (Number.isSafeInteger(this.ports.floorId) ? cleanZero(this.ports.floorId) : 0);
    const q = readActorListQuery(query, streamDomain, streamFloor);
    if (!q || q.limit === 0) return EMPTY_ACTORS;
    const radiusSq = q.radius * q.radius;
    const rows = [];
    const seen = new Set();
    for (const [actorId, ent] of this.entities) {
      if (!ent || ent.removed === true || ent.visible === false || ent.mesh?.visible === false) continue;
      const unit = ent.unit;
      if (!unit || unit.alive === false || unit.hp <= 0) continue;
      const entDomain = Number.isSafeInteger(unit.domainId) ? cleanZero(unit.domainId)
        : (Number.isSafeInteger(ent.domainId) ? cleanZero(ent.domainId) : streamDomain);
      const entFloor = Number.isSafeInteger(unit.floorId) ? cleanZero(unit.floorId)
        : (Number.isSafeInteger(ent.floorId) ? cleanZero(ent.floorId) : streamFloor);
      if (entDomain !== q.domainId || entFloor !== q.floorId) continue;
      const pt = plainPoint(unit.position ?? ent.mesh?.position);
      if (!pt) continue;
      const dx = pt.x - q.cx;
      const dz = pt.z - q.cz;
      const d2 = dx * dx + dz * dz;
      if (d2 > radiusSq) continue;
      seen.add(actorId);
      rows.push({
        d2,
        key: actorId,
        entry: Object.freeze({
          key: actorId,
          position: Object.freeze({ x: cleanZero(pt.x), y: cleanZero(pt.y), z: cleanZero(pt.z) }),
          domainId: entDomain,
          floorId: entFloor,
        }),
      });
    }
    const wildDomain = Number.isSafeInteger(this.ports.domainId) ? cleanZero(this.ports.domainId) : 0;
    const wildFloor = Number.isSafeInteger(this.ports.floorId) ? cleanZero(this.ports.floorId) : 0;
    if (q.domainId === wildDomain && q.floorId === wildFloor && typeof this.population?.listActors === 'function') {
      const wildRows = this.population.listActors({
        center: { x: q.cx, y: q.cy, z: q.cz },
        domainId: wildDomain,
        floorId: wildFloor,
        limit: q.limit,
        maxDistanceM: q.radius,
      });
      for (let i = 0; i < wildRows.length; i += 1) {
        const entry = wildRows[i];
        if (seen.has(entry.key)) continue;
        seen.add(entry.key);
        const dx = entry.position.x - q.cx;
        const dz = entry.position.z - q.cz;
        rows.push({ d2: dx * dx + dz * dz, key: entry.key, entry });
      }
    }
    if (!rows.length) return EMPTY_ACTORS;
    rows.sort((a, b) => (a.d2 - b.d2) || compareCodePoint(a.key, b.key));
    const countOut = Math.min(rows.length, q.limit);
    const out = new Array(countOut);
    for (let i = 0; i < countOut; i += 1) out[i] = rows[i].entry;
    return Object.freeze(out);
  }

  #authority(frame) {
    if (frame?.authority === 'guest') return 'guest';
    const session = this.game.multiplayerRuntime?.session;
    if (session?.roomId) return session.role === 'host' ? 'host' : 'guest';
    if (frame?.authority === 'solo' || frame?.authority === 'host') return frame.authority;
    return 'solo';
  }

  #isActorLive(actorId, source) {
    if (this.disposed) return false;
    if (source === 'wild') return this.population.hasWildActor(actorId);
    if (source === 'camp') return this.entities.has(actorId) && this.camps.hasActor(actorId);
    return false;
  }

  #dropActorForage(actorId) {
    this.activeForageDecisions.delete(actorId);
    this.actorForageSeq.delete(actorId);
    if (this.forageQueue.length) {
      this.forageQueue = this.forageQueue.filter(item => item.request.actorId !== actorId);
    }
  }

  #clearForageState(clearHistory = false) {
    this.forageQueue = [];
    this.forageInFlight.clear();
    this.activeForageDecisions.clear();
    this.actorForageSeq.clear();
    this.population?.drainForageCandidates?.();
    this.camps?.drainForageCandidates?.();
    if (clearHistory) {
      this.forageSettled.clear();
      this.lastForageTick = null;
    }
  }

  #collectForageRequests(frame) {
    if (this.disposed) return;
    const authority = this.#authority(frame);
    if (authority === 'guest' || frame?.paused === true || !this.forageEnabled) {
      this.population.drainForageCandidates();
      this.camps.drainForageCandidates();
      this.forageQueue = [];
      return;
    }
    const tick = Number.isSafeInteger(frame?.tick) && frame.tick >= 0 ? frame.tick : null;
    if (!(frame?.dtMs > 0) || (this.lastForageTick !== null && tick !== null && tick <= this.lastForageTick)) {
      if (this.forageQueue.length) {
        this.forageQueue = this.forageQueue.filter(item => this.#isActorLive(item.request.actorId, item.meta.source));
      }
      return;
    }
    if (tick !== null) this.lastForageTick = tick;
    const wildBatch = this.population.drainForageCandidates();
    const campBatch = this.camps.drainForageCandidates();
    for (const actorId of wildBatch.cleared) this.activeForageDecisions.delete(actorId);
    for (const actorId of campBatch.cleared) this.activeForageDecisions.delete(actorId);
    const raw = [];
    for (const row of wildBatch.candidates) {
      if (this.#isActorLive(row.actorId, 'wild')) raw.push({ ...row, source: 'wild' });
    }
    for (const row of campBatch.candidates) {
      if (this.#isActorLive(row.actorId, 'camp')) raw.push({ ...row, source: 'camp' });
    }
    if (!raw.length) {
      this.forageQueue = [];
      return;
    }
    raw.sort((a, b) =>
      compareCodePoint(a.actorId, b.actorId) ||
      compareCodePoint(a.siteKey, b.siteKey) ||
      compareCodePoint(a.source, b.source)
    );
    const worldId = isTrimmedString(frame?.worldId) ? frame.worldId : this.siteWorldId();
    const gameSec = resolveFrameGameSec(frame);
    const safeTick = tick ?? 0;
    const domainId = Number.isSafeInteger(frame?.domainId) ? frame.domainId
      : (Number.isSafeInteger(this.ports.domainId) ? this.ports.domainId : undefined);
    const floorId = Number.isSafeInteger(frame?.floorId) ? frame.floorId
      : (Number.isSafeInteger(this.ports.floorId) ? this.ports.floorId : undefined);
    const reqFrame = {
      worldId,
      authority,
      tick: safeTick,
      gameSec,
      ...(Number.isFinite(frame?.simMs) && frame.simMs >= 0 ? { simMs: frame.simMs } : {}),
      ...(typeof frame?.paused === 'boolean' ? { paused: frame.paused } : {}),
      ...(domainId !== undefined ? { domainId } : {}),
      ...(floorId !== undefined ? { floorId } : {}),
    };
    const defaultSpeed = Number.isFinite(this.ports.forageSpeedMps) && this.ports.forageSpeedMps > 0
      ? this.ports.forageSpeedMps
      : DEFAULT_FORAGE_SPEED_MPS;
    const candidates = [];
    const metaByPair = new Map();
    const plannedSeq = new Map();
    for (const row of raw) {
      let authorized = row.authorized;
      if (authorized !== false && typeof this.ports.canForage === 'function') {
        try { authorized = this.ports.canForage(row.actorId, row.siteKey, reqFrame) === true; }
        catch { authorized = false; }
      }
      if (authorized === false) this.activeForageDecisions.delete(row.actorId);
      const speed = Number.isFinite(row.moveSpeedMeters) && row.moveSpeedMeters > 0
        ? row.moveSpeedMeters
        : defaultSpeed;
      const dist = Number.isFinite(row.distanceM) && row.distanceM > 0 ? row.distanceM : 0;
      const arrivalAt = gameSec + (dist > 0 ? dist / speed : 0);
      const prev = this.activeForageDecisions.get(row.actorId);
      const reuse = prev && prev.siteKey === row.siteKey && !this.forageSettled.has(prev.commandId);
      let decisionId = reuse ? prev.decisionId : undefined;
      let createdTick = reuse ? prev.createdTick : safeTick;
      let nextSeq;
      if (!reuse && authorized !== false && row.accessible !== false && row.reachable !== false) {
        const baseSeq = plannedSeq.get(row.actorId) ?? this.actorForageSeq.get(row.actorId) ?? 0;
        nextSeq = baseSeq + 1;
        plannedSeq.set(row.actorId, nextSeq);
        decisionId = 'forage:' + JSON.stringify([row.actorId, safeTick, nextSeq]);
      }
      const pairKey = JSON.stringify([row.actorId, row.siteKey]);
      if (!metaByPair.has(pairKey)) {
        metaByPair.set(pairKey, { source: row.source, decisionId, createdTick, nextSeq, worldId });
      }
      candidates.push({
        actorId: row.actorId,
        siteKey: row.siteKey,
        observedAt: row.observedAt,
        arrivalAt,
        ...(row.expiresAt !== undefined ? { expiresAt: row.expiresAt } : {}),
        ...(decisionId !== undefined ? { decisionId } : {}),
        ...(reuse && prev.commandId ? { commandId: prev.commandId } : {}),
        ...(row.verb !== undefined ? { verb: row.verb } : {}),
        ...(row.siteDomainId !== undefined ? { siteDomainId: row.siteDomainId } : {}),
        ...(row.siteFloorId !== undefined ? { siteFloorId: row.siteFloorId } : {}),
        ...(row.actorDomainId !== undefined ? { actorDomainId: row.actorDomainId } : {}),
        ...(row.actorFloorId !== undefined ? { actorFloorId: row.actorFloorId } : {}),
        ...(row.accessible !== undefined ? { accessible: row.accessible } : {}),
        ...(authorized !== undefined ? { authorized } : {}),
        ...(row.reachable !== undefined ? { reachable: row.reachable } : {}),
        ...(row.available !== undefined ? { available: row.available } : {}),
        ...(row.bound !== undefined ? { bound: row.bound } : {}),
        visible: true,
        alive: true,
        loaded: true,
        mounted: true,
      });
    }
    const built = forageRequests({
      frame: reqFrame,
      candidates,
      ...(this.ports.forageLimit !== undefined ? { limit: this.ports.forageLimit } : {}),
    });
    if (!Array.isArray(built)) {
      this.forageQueue = [];
      return;
    }
    const nextQueue = [];
    for (const req of built) {
      const meta = metaByPair.get(JSON.stringify([req.actorId, req.siteKey]));
      if (!meta) continue;
      if (meta.nextSeq !== undefined) this.actorForageSeq.set(req.actorId, meta.nextSeq);
      this.activeForageDecisions.set(req.actorId, {
        siteKey: req.siteKey,
        decisionId: meta.decisionId,
        commandId: req.commandId,
        createdTick: meta.createdTick,
      });
      nextQueue.push({ request: req, meta });
    }
    this.forageQueue = nextQueue;
  }

  drainForageRequests() {
    if (this.disposed || !this.forageEnabled || !this.forageQueue.length) {
      this.forageQueue = [];
      return Object.freeze([]);
    }
    if (this.#authority(this.lastFrame) === 'guest') {
      this.forageQueue = [];
      return Object.freeze([]);
    }
    const queued = this.forageQueue;
    this.forageQueue = [];
    const out = [];
    for (const { request, meta } of queued) {
      if (!this.#isActorLive(request.actorId, meta.source)) {
        this.activeForageDecisions.delete(request.actorId);
        this.actorForageSeq.delete(request.actorId);
        continue;
      }
      setBounded(this.forageInFlight, request.commandId, {
        actorId: request.actorId,
        siteKey: request.siteKey,
        source: meta.source,
        campId: meta.source === 'camp' ? (this.entities.get(request.actorId)?.unit?.campId ?? null) : null,
        decisionId: meta.decisionId,
        commandId: request.commandId,
        worldId: meta.worldId,
      }, MAX_FORAGE_HISTORY);
      out.push(request);
    }
    return Object.freeze(out);
  }

  reportForageResult(commandId, result) {
    if (this.disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (this.#authority(this.lastFrame) === 'guest') {
      return Object.freeze({ ok: false, reason: 'guest_authority' });
    }
    if (!isTrimmedString(commandId)) return Object.freeze({ ok: false, reason: 'invalid_command_id' });
    const parsed = readForageResult(result);
    if (!parsed) return Object.freeze({ ok: false, reason: 'invalid_result' });
    const entry = this.forageInFlight.get(commandId);
    if (!entry) {
      if (this.forageSettled.has(commandId)) {
        return Object.freeze({ ok: true, applied: false, replay: true });
      }
      return Object.freeze({ ok: false, reason: 'unknown_command' });
    }
    if (parsed.commandId !== undefined && parsed.commandId !== commandId) {
      return Object.freeze({ ok: false, reason: 'command_mismatch' });
    }
    if (parsed.actorId !== undefined && parsed.actorId !== entry.actorId) {
      return Object.freeze({ ok: false, reason: 'actor_mismatch' });
    }
    if (parsed.siteKey !== undefined && parsed.siteKey !== entry.siteKey) {
      return Object.freeze({ ok: false, reason: 'site_mismatch' });
    }
    if (parsed.worldId !== undefined && parsed.worldId !== entry.worldId) {
      return Object.freeze({ ok: false, reason: 'cross_world_identity' });
    }
    const isLive = this.#isActorLive(entry.actorId, entry.source);
    this.forageInFlight.delete(commandId);
    const active = this.activeForageDecisions.get(entry.actorId);
    if (!isLive) {
      if (active?.commandId === commandId) this.activeForageDecisions.delete(entry.actorId);
      return Object.freeze({ ok: false, reason: 'actor_unloaded' });
    }
    const deliver = () => {
      const gameSec = parsed.gameSec ?? (this.lastFrame ? resolveFrameGameSec(this.lastFrame) : 0);
      let ttlSec = parsed.ttlSec;
      if (ttlSec === undefined && parsed.readyAtMs !== undefined && Number.isFinite(this.simMs) &&
          parsed.readyAtMs > this.simMs) {
        ttlSec = (parsed.readyAtMs - this.simMs) / 1000;
      }
      const winnerId = parsed.winnerId ?? parsed.holderId ?? parsed.ownerId;
      const day = parsed.day !== undefined ? parsed.day : this.#currentDay(this.lastFrame);
      const quantity = parsed.quantity !== undefined ? parsed.quantity : parsed.amount;
      const feedback = {
        actorId: entry.actorId,
        siteKey: entry.siteKey,
        commandId: entry.commandId,
        worldId: entry.worldId,
        authority: this.#authority(this.lastFrame),
        ok: parsed.ok,
        gameSec,
        ...(day !== null ? { day } : {}),
        ...(quantity !== undefined ? { quantity } : {}),
        ...(parsed.verified !== undefined ? { verified: parsed.verified } : {}),
        ...(parsed.suppressed !== undefined ? { suppressed: parsed.suppressed } : {}),
        ...(parsed.receiptId !== undefined ? { receiptId: parsed.receiptId } : {}),
        ...(parsed.sourceId !== undefined ? { sourceId: parsed.sourceId } : {}),
        ...(parsed.reason !== undefined ? { reason: parsed.reason } : {}),
        ...(winnerId !== undefined ? { winnerId } : {}),
        ...(parsed.loserIds !== undefined ? { loserIds: parsed.loserIds } : {}),
        ...(parsed.witnessIds !== undefined ? { witnessIds: parsed.witnessIds } : {}),
        ...(parsed.eventId !== undefined ? { eventId: parsed.eventId } : {}),
        ...(parsed.remaining !== undefined ? { remaining: parsed.remaining } : {}),
        ...(ttlSec !== undefined ? { ttlSec } : {}),
      };
      if (entry.source === 'wild') this.population.applyForageFeedback(feedback);
      else if (entry.source === 'camp') this.camps.applyForageFeedback(feedback);
      return feedback;
    };
    if (parsed.ok) {
      if (active?.commandId === commandId) this.activeForageDecisions.delete(entry.actorId);
      rememberBounded(this.forageSettled, commandId, MAX_FORAGE_HISTORY);
      if (parsed.replay === true || parsed.idempotentReplay === true) {
        return Object.freeze({ ok: true, applied: false, replay: true });
      }
      if (entry.source === 'camp') this.#recordCampForageReceipt(entry, parsed);
      const feedback = deliver();
      this.#emitConfirmedForage(entry, parsed, feedback);
      return Object.freeze({ ok: true, applied: true, replay: false, outcome: 'granted' });
    }
    const retryable = parsed.retryable !== undefined
      ? parsed.retryable
      : (parsed.reason !== undefined && RETRYABLE_FORAGE_REASONS.has(parsed.reason));
    if (retryable) {
      return Object.freeze({ ok: true, applied: true, replay: false, outcome: 'retry' });
    }
    if (active?.commandId === commandId) this.activeForageDecisions.delete(entry.actorId);
    rememberBounded(this.forageSettled, commandId, MAX_FORAGE_HISTORY);
    deliver();
    const outcome = parsed.reason !== undefined && DENIED_FORAGE_REASONS.has(parsed.reason) ? 'denied' : 'rejected';
    return Object.freeze({ ok: true, applied: true, replay: false, outcome });
  }

  #emitConfirmedForage(entry, parsed, feedback) {
    if (!this.#onForageConfirmed) return;
    if (parsed.verified === false || parsed.suppressed === true) return;
    const qty = parsed.quantity !== undefined ? parsed.quantity : parsed.amount;
    if (qty !== undefined && qty <= 0) return;
    const receiptId = parsed.receiptId ?? parsed.eventId ?? entry.commandId;
    const payload = Object.freeze({
      worldId: entry.worldId,
      source: entry.source,
      ...(entry.campId ? { campId: entry.campId } : {}),
      actorId: entry.actorId,
      siteKey: entry.siteKey,
      commandId: entry.commandId,
      receiptId,
      ...(parsed.sourceId !== undefined ? { sourceId: parsed.sourceId } : {}),
      ...(feedback.day !== undefined ? { day: feedback.day } : {}),
      gameSec: feedback.gameSec,
      quantity: qty !== undefined ? qty : 1,
      verified: true,
    });
    try {
      this.#onForageConfirmed(payload);
    } catch {
      // Isolate growth event listener errors from forage settlement.
    }
  }

  #recordCommandAnchors(campId, anchors) {
    if (!isTrimmedString(campId)) return;
    const set = new Set();
    if (Array.isArray(anchors)) {
      for (let i = 0; i < anchors.length; i += 1) {
        const a = anchors[i];
        if (a && a.kind === 'command' && a.active !== false && isTrimmedString(a.id, 512)) {
          set.add(a.id);
        }
      }
    }
    this.#commandAnchors.set(campId, set);
  }

  #isCommandAnchor(campId, anchorId) {
    if (!isTrimmedString(campId) || !isTrimmedString(anchorId, 512)) return false;
    let set = this.#commandAnchors.get(campId);
    if (!set) {
      const saved = this.camps.serialize();
      const camp = saved?.data?.camps?.find(c => c?.spawn?.campId === campId);
      this.#recordCommandAnchors(campId, camp?.spawn?.anchors ?? []);
      set = this.#commandAnchors.get(campId);
    }
    return Boolean(set && set.has(anchorId));
  }

  #readMemberByActorId(actorId, hintCampId = null) {
    if (this.disposed || !isTrimmedString(actorId)) return null;
    const tried = new Set();
    const tryCamp = campId => {
      if (!isTrimmedString(campId) || tried.has(campId)) return null;
      tried.add(campId);
      const member = this.camps.readMember({ campId, actorId });
      if (member) {
        this.#actorCamp.set(actorId, campId);
        return member;
      }
      return null;
    };
    if (hintCampId) {
      const hit = tryCamp(hintCampId);
      if (hit) return hit;
    }
    const entCamp = this.entities.get(actorId)?.unit?.campId;
    if (entCamp) {
      const hit = tryCamp(entCamp);
      if (hit) return hit;
    }
    const cached = this.#actorCamp.get(actorId);
    if (cached) {
      const hit = tryCamp(cached);
      if (hit) return hit;
      this.#actorCamp.delete(actorId);
    }
    for (const campId of this.mounted) {
      const hit = tryCamp(campId);
      if (hit) return hit;
    }
    return null;
  }

  #visualSelectionFor(actorId, campId = null) {
    if (!this.#growthConfig && !this.#rolesActive && !this.growth.evolution) return null;
    const member = this.#readMemberByActorId(actorId, campId);
    return buildVisualSelection(member);
  }

  getRoleSelection(actorId) {
    if (this.disposed || !isTrimmedString(actorId)) return null;
    const member = this.#readMemberByActorId(actorId);
    if (!member || member.roleId === null) return null;
    return Object.freeze({
      actorId: member.actorId,
      roleId: member.roleId,
      tags: Object.freeze([...member.tags]),
    });
  }

  hasCommandSeat(actorId) {
    if (this.disposed || this.hidden || !isTrimmedString(actorId)) return false;
    const member = this.#readMemberByActorId(actorId);
    if (!member || member.alive !== true || !Array.isArray(member.tags) || !member.tags.includes('commander')) {
      return false;
    }
    const goal = this.goals.get(actorId);
    if (!goal) return false;
    if (goal.activity === 'command' || goal.duty === 'command' ||
        goal.activity === 'dispatch' || goal.duty === 'dispatch') {
      return true;
    }
    return Boolean(goal.anchorId && this.#isCommandAnchor(member.campId, goal.anchorId));
  }

  readMember(query) {
    if (this.disposed) return null;
    return this.camps.readMember(query);
  }

  prepareMemberChange(request) {
    if (this.disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (this.#authority(this.lastFrame) !== 'solo') {
      return Object.freeze({ ok: false, reason: 'non_solo_authority' });
    }
    if (!this.#growthConfig || (!this.growth.evolution && !this.growth.roles)) {
      return Object.freeze({ ok: false, reason: 'growth_disabled' });
    }
    const ticket = this.camps.prepareMemberChange(request);
    if (!ticket || ticket.ok !== true) return ticket;
    const { campId, actorId } = ticket;
    const syncAfterChange = () => {
      this.goals.delete(actorId);
      const ent = this.entities.get(actorId);
      if (!ent) return;
      const liveActor = this.camps.actors().find(row => row.actorId === actorId && row.campId === campId);
      if (!liveActor || liveActor.alive === false) {
        if (!liveActor) this.remove(actorId);
        return;
      }
      const nextSel = this.#visualSelectionFor(actorId, campId);
      const nextSelKey = selectionKeyOf(nextSel);
      this.#rebindCampEntity(ent, liveActor, nextSel, nextSelKey);
      this.refresh();
    };
    let committed = false;
    return Object.freeze({
      ...ticket,
      commit: () => {
        if (this.disposed) return Object.freeze({ ok: false, reason: 'disposed' });
        if (this.#authority(this.lastFrame) !== 'solo') {
          return Object.freeze({ ok: false, reason: 'non_solo_authority' });
        }
        const res = ticket.commit();
        if (res && res.ok === true) {
          committed = true;
          this.#actorCamp.set(actorId, campId);
          syncAfterChange();
        }
        return res;
      },
      rollback: () => {
        const res = ticket.rollback();
        if (committed && res && res.ok === true && res.noop !== true) {
          committed = false;
          syncAfterChange();
        }
        return res;
      },
    });
  }

  retryVisual(actorId) {
    if (this.disposed || !isTrimmedString(actorId)) return false;
    const ent = this.entities.get(actorId);
    if (ent) {
      this.#failedCampVisual.delete(actorId);
      const look = ent.unit?.monsterAppearance;
      if (!look) return false;
      const sel = this.#visualSelectionFor(actorId, ent.unit?.campId ?? null);
      const selKey = selectionKeyOf(sel);
      this.#entitySelectionKey.set(actorId, selKey);
      const token = ++this.#visualSeq;
      this.#visualTokens.set(actorId, token);
      this.#requestOrBuildCampVisual(ent, look, sel, token, true);
      return true;
    }
    return this.populationVisuals ? this.populationVisuals.retry(actorId) : false;
  }

  #resolveTargetPos(targetId) {
    if (!isTrimmedString(targetId)) return null;
    const campEnt = this.entities.get(targetId);
    if (campEnt && campEnt.removed !== true && campEnt.unit?.alive !== false) {
      return plainPoint(campEnt.unit?.position ?? campEnt.mesh?.position);
    }
    if (Array.isArray(this.players)) {
      for (let i = 0; i < this.players.length; i += 1) {
        const p = this.players[i];
        if (p && p.actorId === targetId && p.alive !== false) return plainPoint(p.pos);
      }
    }
    const party = this.game?.party;
    if (Array.isArray(party)) {
      for (let i = 0; i < party.length; i += 1) {
        const u = party[i];
        if (u && u.id === targetId && u.alive !== false && !(u.hp <= 0)) return plainPoint(u.position);
      }
    }
    const worldEnts = this.game?.worldEntities;
    if (Array.isArray(worldEnts)) {
      for (let i = 0; i < worldEnts.length; i += 1) {
        const e = worldEnts[i];
        if (e && e.id === targetId && e.removed !== true) {
          return plainPoint(e.unit?.position ?? e.position ?? e.mesh?.position);
        }
      }
    }
    return plainPoint(this.population?.actorPosition?.(targetId));
  }

  #requestOrBuildCampVisual(ent, look, selection, token, allowAsyncImmediate = true) {
    const g = this.game;
    const actorId = look.actorId;
    const species = look.speciesId;
    const selKey = selectionKeyOf(selection);
    const buildKey = JSON.stringify([look.appearanceHash, selKey, 1]);
    if (this.#failedCampVisual.get(actorId) === buildKey) return;

    const catalog = g.worldDirector?.packWorldHydrator;
    const deferred = Boolean(
      catalog?.loadFamilyEntries &&
      !this.ports.buildMonster &&
      !this.ports.resolveFamily &&
      !this.ports.familyEntries &&
      families.profiles[species],
    );
    if (deferred) {
      this.awaitingVisual.add(actorId);
      this.requestModels(catalog, actorId);
      return;
    }

    let raw = null;
    try {
      if (this.ports.buildMonster) {
        raw = selection !== null ? this.ports.buildMonster(look, selection) : this.ports.buildMonster(look);
      } else {
        raw = selection !== null ? this.population.visual(look, 1, selection) : this.population.visual(look, 1);
      }
    } catch (error) {
      this.#failedCampVisual.set(actorId, buildKey);
      this.ports.onFamilyGap?.(actorId, error?.message ?? 'visual_build_failed');
      return;
    }

    if (isThenable(raw)) {
      if (!allowAsyncImmediate) {
        raw.then(v => disposeVisualSafely(v), () => {});
        return;
      }
      this.awaitingVisual.add(actorId);
      const expectedHash = look.appearanceHash;
      raw.then(
        visual => {
          const current = this.entities.get(actorId);
          if (
            this.disposed ||
            current !== ent ||
            this.#visualTokens.get(actorId) !== token ||
            current?.unit?.monsterAppearance?.appearanceHash !== expectedHash ||
            this.#entitySelectionKey.get(actorId) !== selKey
          ) {
            disposeVisualSafely(visual);
            return;
          }
          this.awaitingVisual.delete(actorId);
          if (!visual) {
            this.#failedCampVisual.set(actorId, buildKey);
            return;
          }
          this.#failedCampVisual.delete(actorId);
          this.attachVisual(ent, visual);
        },
        error => {
          const current = this.entities.get(actorId);
          if (this.disposed || current !== ent || this.#visualTokens.get(actorId) !== token) return;
          this.awaitingVisual.delete(actorId);
          this.#failedCampVisual.set(actorId, buildKey);
          this.ports.onFamilyGap?.(actorId, error?.message ?? 'visual_load_failed');
        },
      );
      return;
    }

    const visual = raw ?? (species === 'mire_slime' ? buildSlimeExemplar({
      lodLevel: 1, channels: g.worldDirector?.packWorldHydrator?.assetRuntime?.materials,
      phase: this.roll(actorId + '/phase') * Math.PI * 2,
      gelColor: { frost: 0x80bdea, volcanic: 0xcb614a, swamp: 0x77ae58, coastal: 0x4daac6 }[look.biomeId],
    }) : null);
    if (visual) {
      this.#failedCampVisual.delete(actorId);
      this.awaitingVisual.delete(actorId);
      this.attachVisual(ent, visual);
    } else if (this.ports.buildMonster || this.population?.hasModels) {
      this.#failedCampVisual.set(actorId, buildKey);
    }
  }

  #rebindCampEntity(ent, a, selection, nextSelKey) {
    const look = a.appearance;
    const species = look.speciesId;
    const prevSpecies = ent.unit.monsterSpeciesId;
    const prevDefaultName = names[prevSpecies] ?? worldRegistry.get(prevSpecies)?.nameZh ?? prevSpecies;
    const nextDefaultName = names[species] ?? worldRegistry.get(species)?.nameZh ?? species;
    Object.assign(ent.unit, {
      monsterSpeciesId: species,
      role: a.role,
      campId: a.campId,
      parts: a.parts,
      brokenParts: a.brokenParts,
      availableActions: a.availableActions,
      equippedIds: a.equippedIds,
      monsterAppearance: look,
    });
    if (prevSpecies !== species) {
      if (ent.unit.name === prevDefaultName) ent.unit.name = nextDefaultName;
      if (ent.name === prevDefaultName) ent.name = nextDefaultName;
      ent.archetype = skins[species] ?? species;
    }
    if (Number.isFinite(ent.unit.maxHp) && ent.unit.maxHp > 0 && Number.isFinite(a.hpRatio)) {
      ent.unit.hp = a.alive === false || a.hpRatio <= 0 ? 0 : Math.max(1, Math.round(ent.unit.maxHp * a.hpRatio));
    }
    disposeVisualSafely(ent.campVisual);
    ent.campVisual = null;
    ent.motionTerrain = null;
    ent.campHadCue = false;
    if (Array.isArray(ent.mesh?.children)) {
      for (const child of ent.mesh.children) if (child !== ent.ringMesh) child.visible = true;
    }
    this.goals.delete(a.actorId);
    this.awaitingVisual.delete(a.actorId);
    this.#failedCampVisual.delete(a.actorId);
    this.#entitySelectionKey.set(a.actorId, nextSelKey);
    const token = ++this.#visualSeq;
    this.#visualTokens.set(a.actorId, token);
    this.#requestOrBuildCampVisual(ent, look, selection, token, true);
    this.dirty = true;
  }

  #buildDeferredCampVisual(id, ent) {
    const look = ent.unit?.monsterAppearance;
    if (!look) return false;
    const selection = this.#visualSelectionFor(id, ent.unit?.campId ?? null);
    const selKey = selectionKeyOf(selection);
    this.#entitySelectionKey.set(id, selKey);
    const token = ++this.#visualSeq;
    this.#visualTokens.set(id, token);
    const buildKey = JSON.stringify([look.appearanceHash, selKey, 1]);
    let raw;
    try {
      raw = selection !== null ? this.population.visual(look, 1, selection) : this.population.visual(look, 1);
    } catch (error) {
      this.#failedCampVisual.set(id, buildKey);
      this.ports.onFamilyGap?.(id, error?.message ?? 'visual_build_failed');
      return true;
    }
    if (isThenable(raw)) {
      const expectedHash = look.appearanceHash;
      raw.then(
        visual => {
          const current = this.entities.get(id);
          if (
            this.disposed ||
            current !== ent ||
            this.#visualTokens.get(id) !== token ||
            current?.unit?.monsterAppearance?.appearanceHash !== expectedHash ||
            this.#entitySelectionKey.get(id) !== selKey
          ) {
            disposeVisualSafely(visual);
            return;
          }
          if (!visual) {
            this.#failedCampVisual.set(id, buildKey);
            return;
          }
          this.#failedCampVisual.delete(id);
          this.attachVisual(ent, visual);
        },
        error => {
          const current = this.entities.get(id);
          if (this.disposed || current !== ent || this.#visualTokens.get(id) !== token) return;
          this.#failedCampVisual.set(id, buildKey);
          this.ports.onFamilyGap?.(id, error?.message ?? 'visual_load_failed');
        },
      );
      return true;
    }
    if (raw) {
      this.#failedCampVisual.delete(id);
      this.attachVisual(ent, raw);
    }
    return true;
  }

  campsites(family,s) {
    const spec=this.species[family];
    const kinds=new Set(Object.values(spec?.phaseSlots ?? {}).map(([,primary,fallback])=>
      ['spring','shallows'].includes(primary)?fallback:primary));
    const missing=[...kinds].filter(k=>!s.anchors.some(a=>a.kind===k)).sort();
    return missing.map((kind,i)=>{
      const angle=(i+0.5)*2*Math.PI/missing.length;
      return {kind,id:s.campId+':'+kind,slots:s.capacity,roofed:['den','alcove'].includes(kind),
        pos:{x:s.center.x+5*Math.cos(angle),z:s.center.z+5*Math.sin(angle)}};
    });
  }

  spawn(a) {
    const g=this.game, look=a.appearance, species=look.speciesId;
    if (a.campId) this.#actorCamp.set(a.actorId, a.campId);
    const unit = this.ports.makeMonster?.(a) ?? createCharacter({id:a.actorId,name:names[species] ?? worldRegistry.get(species)?.nameZh ?? species,
      classId:({HEALER:'cleric',CC:'wizard'})[a.role] ?? 'fighter',level:1+look.tier,
      faction:'hostile',position:{...a.pos}});
    Object.assign(unit,{id:a.actorId,monsterSpeciesId:species,role:a.role,campId:a.campId,parts:a.parts,brokenParts:a.brokenParts,
      availableActions:a.availableActions,equippedIds:a.equippedIds,monsterAppearance:look});
    g._primeUnitV10CombatStats?.(unit);
    unit.hp = Math.max(1,Math.round(unit.maxHp*a.hpRatio));
    const ent = g._spawnUnitEntity(unit,{kind:'camp_resident',archetype:skins[species] ?? species});
    ent.campDuty = null;
    ent.campActivity = null;
    ent.campFallbackReason = null;
    ent.campHadCue = false;
    ent.campParleyOutcome = this.parleyOutcomes.get(a.campId) ?? null;
    this.entities.set(a.actorId,ent);
    const selection = this.#visualSelectionFor(a.actorId, a.campId ?? null);
    const selKey = selectionKeyOf(selection);
    this.#entitySelectionKey.set(a.actorId, selKey);
    const token = ++this.#visualSeq;
    this.#visualTokens.set(a.actorId, token);
    this.#requestOrBuildCampVisual(ent, look, selection, token, true);
    this.dirty=true;
  }

  requestModels(catalog,actorId) {
    if (this.modelSource===catalog && this.loadingModels) return;
    this.modelSource=catalog;
    this.modelsReady=false;
    const pending=catalog.loadFamilyEntries().then(entries=>{
      if (this.disposed || this.loadingModels!==pending) return;
      if (catalog!==this.game.worldDirector?.packWorldHydrator || !entries.length) {
        this.loadingModels=null;
        return;
      }
      this.population.installVisuals(entries,this.ports.familyChannels??catalog.assetRuntime?.materials);
      this.modelsReady=true;
      this.populationVisuals?.onModelsReady();
    }).catch(error=>{
      if (this.disposed || this.loadingModels!==pending) return;
      this.loadingModels=null;
      this.ports.onFamilyGap?.(actorId,error.message);
    });
    this.loadingModels=pending;
  }

  attachVisual(ent,visual) {
    const g=this.game;
    disposeVisualSafely(ent.campVisual);
    ent.motionTerrain=null;
    if (Array.isArray(ent.mesh?.children)) {
      for (const child of ent.mesh.children) if (child!==ent.ringMesh) child.visible=false;
    }
    if (visual.group) {
      ent.mesh?.add?.(visual.group);
      visual.group.traverse?.(n=>{if (n.userData) n.userData.entity=ent;});
    }
    ent.campVisual = visual;
    if (visual.motionFit && visual.group) ent.motionTerrain=motionTerrain(visual.group,(x,z)=>{
      if (g.worldDirector?.getWalkableY) return g.worldDirector.getWalkableY(x,z);
      const plane=this.graph?.sampleMacro?.(x,z);
      return plane?.walkableY??plane?.height;
    });
  }

  remove(id) {
    const ent=this.entities.get(id), g=this.game;
    if (!ent) return;
    this.#visualTokens.set(id, ++this.#visualSeq);
    disposeVisualSafely(ent.campVisual);
    ent.campVisual = null;
    ent.mesh?.removeFromParent?.();
    ent.ringMesh?.geometry?.dispose?.();
    ent.ringMesh?.material?.dispose?.();
    const index=g.worldEntities.indexOf(ent);
    if (index>=0) g.worldEntities.splice(index,1);
    if (g.hoveredEntity===ent) g.hoveredEntity=null;
    this.entities.delete(id);
    this.awaitingVisual.delete(id);
    this.goals.delete(id);
    this.#entitySelectionKey.delete(id);
    this.#failedCampVisual.delete(id);
    this.#visualTokens.delete(id);
    this.#dropActorForage(id);
    this.dirty=true;
  }

  refresh() {
    if (this.dirty) this.game._rebuildInteractableCache?.();
    this.dirty=false;
  }

  engage(unit,from) {
    if (!this.entities.has(unit.id) || !this.allowed(unit.position,from)) return false;
    for (const e of this.entities.values()) if (e.unit.campId===unit.campId) e.kind='enemy';
    this.offer=null;
    this.game._beginCombatEncounterWithNearby(unit.position,28);
    return this.game.combat.inCombat;
  }

  allowed(from,to) {
    return !this.topology || canPursue(this.topology,from,to);
  }

  hide() {
    this.hidden=true;
    this.offer=null;
    this.clearSites();
    this.#visualSeq += 1;
    for (const id of [...this.entities.keys()]) this.remove(id);
    this.populationVisuals?.clear();
    this.#seenCampTickCues.clear();
    this.#lastCampCueTick = null;
    this.#clearForageState();
    this.refresh();
  }

  step(frame,players,underground) {
    this.simMs=frame.simMs;
    this.lastFrame=frame;
    this.players=players;
    const g=this.game, pos=players[0].pos;
    if (underground) return this.hide();
    this.hidden=false;
    this.stream(pos,frame);
    const spatialRevision=this.#readSpatialRevision(frame);
    this.lastSpatialRevision=spatialRevision;
    const stepFrame = {
      ...frame,
      highTide: this.highTide,
      ...(Number.isSafeInteger(this.ports.domainId) && frame.domainId === undefined ? { domainId: this.ports.domainId } : {}),
      ...(Number.isSafeInteger(this.ports.floorId) && frame.floorId === undefined ? { floorId: this.ports.floorId } : {}),
      ...(spatialRevision !== undefined ? { spatialRevision } : {}),
    };
    this.#lastDomesticActors = null;
    const popResult = this.population.step(stepFrame,players);
    const domesticActors = this.#lastDomesticActors;
    this.#lastDomesticActors = null;
    const visible = new Set();
    for (const a of this.camps.actors(pos,125)) {
      visible.add(a.actorId);
      if (a.campId) this.#actorCamp.set(a.actorId, a.campId);
      const existing=this.entities.get(a.actorId);
      if (existing) {
        const nextSel = this.#visualSelectionFor(a.actorId, a.campId ?? null);
        const nextSelKey = selectionKeyOf(nextSel);
        if (existing.unit.monsterAppearance.appearanceHash!==a.appearance.appearanceHash ||
            this.#entitySelectionKey.get(a.actorId)!==nextSelKey) {
          this.#rebindCampEntity(existing, a, nextSel, nextSelKey);
        }
      } else {
        this.spawn(a);
      }
    }
    for (const id of [...this.entities.keys()]) if (!visible.has(id)) this.remove(id);
    if (this.#populationVisualsEnabled && this.populationVisuals) {
      this.populationVisuals.sync(stepFrame, popResult, {
        wildPosition: id => (typeof this.ports.wildActorPos === 'function'
          ? this.ports.wildActorPos(id)
          : this.population.actorPosition(id)),
        domesticActors,
        viewerPos: pos,
      });
    }
    this.refresh();
    if (!this.mounted.size) { this.offer=null; this.#collectForageRequests(frame); return; }
    const {decisions}=this.camps.step(stepFrame,players);
    this.population.noteAttention(stepFrame,decisions);
    if (Number.isSafeInteger(frame?.tick)) {
      if (this.#lastCampCueTick === null || frame.tick > this.#lastCampCueTick) {
        this.#lastCampCueTick = frame.tick;
        this.#seenCampTickCues.clear();
      }
    }
    const signalling=new Set(decisions.filter(d=>d.kind==='signal').map(d=>this.entities.get(d.actorId)?.unit.campId));
    if (!this.entities.has(this.offer?.actorId) || this.offer.expiresAtMs<=frame.simMs) this.offer=null;
    const isPaused = frame?.paused === true;
    for (const d of decisions) {
      const e=this.entities.get(d.actorId);
      if (!e) continue;
      const prevGoal = this.goals.get(d.actorId);
      let nextCue = null;
      if (d.cue && typeof d.cue === 'object' && isTrimmedString(d.cue.sourceId, 512)) {
        const dedupeKey = `${d.actorId}\0${d.cue.sourceId}`;
        if (!this.#seenCampTickCues.has(dedupeKey)) {
          this.#seenCampTickCues.add(dedupeKey);
          const prevCue = prevGoal?.cue;
          if (prevCue && prevCue.sourceId === d.cue.sourceId && Number.isFinite(prevCue.startSimMs)) {
            nextCue = d.cue.startSimMs === prevCue.startSimMs
              ? d.cue
              : Object.freeze({ ...d.cue, startSimMs: prevCue.startSimMs });
          } else {
            nextCue = d.cue;
          }
        } else {
          nextCue = prevGoal?.cue ?? null;
        }
      } else if (isPaused && prevGoal?.cue) {
        nextCue = prevGoal.cue;
      }
      const goal={
        ...d,
        ...(d.destination ? { destination: { ...d.destination } } : {}),
        ...(nextCue !== null ? { cue: nextCue } : (hasOwn(d, 'cue') ? { cue: null } : {})),
        ...(spatialRevision !== undefined ? { spatialRevision } : {}),
      };
      if (goal.destination && !this.allowed(e.unit.position,goal.destination)) {
        goal.destination=null;
        if (goal.kind==='move') goal.kind='idle';
        if (!goal.fallbackReason) goal.fallbackReason='blocked_boundary';
      }
      this.goals.set(d.actorId,goal);
      e.campDuty=goal.duty ?? null;
      e.campActivity=goal.activity ?? null;
      e.campFallbackReason=goal.fallbackReason ?? null;
      if (goal.dialogue) this.offer=goal.dialogue;
      if (goal.engaged && !signalling.has(e.unit.campId) && distance(e.unit.position,pos)<22 &&
          !g.combat.inCombat && this.engage(e.unit,pos)) break;
    }
    this.#syncParleyOutcomes();
    if (this.offer && this.lastOffer!==this.offer.expiresAtMs) {
      this.lastOffer=this.offer.expiresAtMs;
      g.hud?.showRegionBanner(this.offer.lineZh,(this.offer.tellZh ?? '')+' [Shift+U] 交涉');
    }
    this.#collectForageRequests(frame);
  }

  animate(dt,time,timelines) {
    // Attach at most one visible family per frame. Never capture an actor in
    // a loader callback: the camp can unload or change its roster in flight.
    // Keep prototype-callable on lightweight mocks (no unguarded private field access).
    const isReal = #visualTokens in this;
    const viewerPos = this.game?.party?.[0]?.position ?? null;
    const modelsCurrent = Boolean(this.modelsReady && this.modelSource === this.game?.worldDirector?.packWorldHydrator);
    const hasAwaitingCamp = Boolean(this.awaitingVisual && this.awaitingVisual.size > 0);
    let canBuild = Boolean(modelsCurrent && hasAwaitingCamp);
    let usedBuildBudget = false;
    const liveRev = this.spatial ? readSpatialRevisionFrom(this.spatial) : undefined;
    const motionEnabled = Boolean(isReal && this.growth?.motion === true);
    const nowSimMs = Number.isFinite(this.simMs) ? this.simMs : (Number.isFinite(time) ? time * 1000 : 0);
    const paused = Boolean(
      this.lastFrame?.paused === true ||
      this.game?.worldClock?.getActivePauseReasons?.().some(k => k !== 'combat_freeze'),
    );
    for (const [id,e] of this.entities) {
      const d=this.goals.get(id), p=e.unit.position;
      const dist = viewerPos ? distance(p, viewerPos) : 0;
      if (canBuild && this.awaitingVisual.has(id) && dist < 95) {
        this.awaitingVisual.delete(id);
        if (isReal) {
          this.#buildDeferredCampVisual(id, e);
        } else {
          const visual=this.population.visual(e.unit.monsterAppearance,1);
          if (visual) this.attachVisual(e,visual);
        }
        canBuild=false;
        usedBuildBudget=true;
      }
      let dest=!this.game.combat.inCombat && d?.destination;
      if (dest && liveRev !== undefined && Number.isSafeInteger(d?.spatialRevision) && d.spatialRevision !== liveRev) {
        dest=null;
        d.destination=null;
        if (d.kind==='move') d.kind='idle';
        d.fallbackReason='stale_revision';
        e.campFallbackReason='stale_revision';
      }
      const active=timelines?.find(t=>t.actorId===id);
      const moving=Boolean(dest && distance(p,dest)>0.35);
      const startX=p.x,startZ=p.z;
      let moved=false;
      if (moving) {
        const k=Math.min(1,dt*1.55/distance(p,dest));
        e.mesh.rotation.y=Math.atan2(dest.x-p.x,dest.z-p.z);
        if (this.graph?.sampleMacro) {
          const q={x:p.x+(dest.x-p.x)*k,z:p.z+(dest.z-p.z)*k};
          const site=terrainAt(this.graph,q);
          if (site.walkable && site.slope<0.4) {
            Object.assign(p,q,{y:site.heightM});
            e.mesh.position.copy(p);
            moved=true;
          }
        }
      }
      if (moved) this.camps.updatePose(id,p,e.mesh.rotation.y);
      const moveClip=d?.clip && LOCOMOTION_CLIPS.has(d.clip) ? d.clip : 'walk';
      const hasExplicitClip=Boolean(d && hasOwn(d,'clip'));
      const desiredClip=e.unit.hp<=0 ? 'death'
        : active?.clip ?? (moving ? moveClip : (hasExplicitClip ? d.clip : 'idle'));
      const h=e.campVisual;
      if (h) {
        const avail=Array.isArray(h.availableActions) ? h.availableActions : [];
        const chosenClip=desiredClip && avail.includes(desiredClip) ? desiredClip
          : (moving && avail.includes('walk') ? 'walk' : (avail.includes('idle') ? 'idle' : null));
        e.animState=desiredClip==='death' ? 'dead' : (chosenClip ?? 'idle');
        if (chosenClip===null) {
          e.campFallbackReason=d?.fallbackReason ?? 'no_registered_clip';
        } else if (desiredClip && chosenClip!==desiredClip) {
          e.campFallbackReason=d?.fallbackReason ?? 'missing_visual_clip';
        } else {
          e.campFallbackReason=d?.fallbackReason ?? null;
        }
        if (chosenClip!==null) {
          const params=active ? {
            actionElapsed:active.elapsedMs/1000,skillId:active.skillId,
            timeline:{startMs:active.startMs,activeAtMs:active.activeAtMs,recoverAtMs:active.recoverAtMs,
              endMs:active.endMs,elapsedMs:active.elapsedMs},
            ...(motionEnabled ? {
              nowSimMs,
              ...(Array.isArray(e.unit.equippedIds) ? { equipment: e.unit.equippedIds } : {}),
              ...(Array.isArray(e.unit.brokenParts) ? { brokenParts: e.unit.brokenParts } : {}),
              ...(Array.isArray(e.unit.availableActions) ? { authorizedSkills: e.unit.availableActions } : {}),
            } : {}),
          } : {
            activity:d?.activity,
            ...(d?.duty ? { duty: d.duty } : {}),
            ...(e.campFallbackReason ? { fallbackReason: e.campFallbackReason } : {}),
          };
          if (!active && motionEnabled) {
            const rawCue = d?.cue;
            const expired = Boolean(
              rawCue && !paused && rawCue.endSimMs !== null && Number.isFinite(rawCue.endSimMs) && nowSimMs >= rawCue.endSimMs,
            );
            if (expired && d) d.cue = null;
            if (rawCue && !expired) {
              params.cue = rawCue;
              params.nowSimMs = nowSimMs;
              if (paused) params.paused = true;
              e.campHadCue = true;
              if (rawCue.targetId) {
                const targetPos = this.#resolveTargetPos(rawCue.targetId);
                const local = toTargetLocal(p, e.mesh?.rotation?.y ?? 0, targetPos);
                if (local) params.targetLocal = local;
              }
            } else if (e.campHadCue) {
              params.clearOverlays = true;
              params.nowSimMs = nowSimMs;
              e.campHadCue = false;
            }
            if (Array.isArray(e.unit.equippedIds)) params.equipment = e.unit.equippedIds;
            if (Array.isArray(e.unit.brokenParts)) params.brokenParts = e.unit.brokenParts;
          }
          if (e.motionTerrain) {
            e.motionTerrain(params);
            if (moved && dt>0) params.speedMps=Math.hypot(p.x-startX,p.z-startZ)/dt;
            if (chosenClip==='graze') params.forageTarget=this.ports?.forageTarget?.(id,d);
            params.distance=dist;
          }
          h.animate(time,chosenClip,params);
        }
      } else {
        e.animState=desiredClip==='death' ? 'dead' : (desiredClip ?? 'idle');
      }
    }
    if (isReal && this.#populationVisualsEnabled && this.populationVisuals && !this.hidden) {
      const popCanBuild = !usedBuildBudget && (this.#isVisualDeferred() ? modelsCurrent : Boolean(this.population?.hasModels));
      this.populationVisuals.animate(dt, time, {
        canBuild: popCanBuild,
        nowSimMs,
        paused,
        viewerPos,
        tick: this.lastFrame?.tick ?? null,
        skipActorIds: new Set(this.entities.keys()),
        resolveTargetPos: targetId => this.#resolveTargetPos(targetId),
      });
    }
  }

  serialize() {
    const population = this.population.serialize();
    if (this.#dormantWild.size > 0 && population?.wild?.schemaVersion === 1 &&
        Array.isArray(population.wild.data?.sites)) {
      const merged = [...population.wild.data.sites];
      const seen = new Set(merged.map(g => g?.site?.id));
      for (const [siteId, saved] of this.#dormantWild) {
        if (seen.has(siteId)) continue;
        const row = saved?.data?.sites?.[0];
        if (row) {
          merged.push(structuredClone(row));
          seen.add(siteId);
        }
      }
      merged.sort((a, b) => compareCodePoint(String(a?.site?.id ?? ''), String(b?.site?.id ?? '')));
      population.wild.data.sites = merged;
    }
    return {population,active:this.camps.serialize(),dormant:[...this.dormant]};
  }

  restore(save) {
    const prevPop = save.population ? this.population.serialize() : null;
    if (save.population) this.population.restore(save.population);
    try {
      this.camps.restore(save.active);
    } catch (error) {
      if (prevPop) this.population.restore(prevPop);
      throw error;
    }
    this.#visualSeq += 1;
    for (const id of [...this.entities.keys()]) this.remove(id);
    this.populationVisuals?.clear();
    this.mounted=new Set(save.active.data.camps.map(c=>c.spawn.campId));
    this.dormant=new Map(save.dormant);
    this.#mountedWildSites.clear();
    this.#dormantWild.clear();
    this.#wildStreamKey = null;
    this.#commandAnchors.clear();
    this.#actorCamp.clear();
    this.#seenCampTickCues.clear();
    this.#lastCampCueTick = null;
    const restoredWildSites = this.population.wild?.serialize?.()?.data?.sites;
    if (Array.isArray(restoredWildSites)) {
      for (let i = 0; i < restoredWildSites.length; i += 1) {
        const sid = restoredWildSites[i]?.site?.id;
        if (isTrimmedString(sid, 2048)) this.#mountedWildSites.add(sid);
      }
    }
    for (const c of save.active.data.camps) {
      this.#recordCommandAnchors(c.spawn.campId, c.spawn.anchors);
      for (const a of c.actors ?? []) this.#actorCamp.set(a.actorId, c.spawn.campId);
    }
    this.goals.clear();
    this.offer=null;
    this.hidden=false;
    this.lastPressureError=null;
    this.pressureErrors.clear();
    this.parleyOutcomes.clear();
    this.#seenParley.clear();
    this.#campForageReceipts.clear();
    this.#campPopulationBaseline.clear();
    const fallbackDay = this.#currentDay(this.lastFrame) ?? 0;
    for (const campId of this.mounted) {
      const summary = this.camps.campSummary(campId);
      if (summary) {
        this.#campPopulationBaseline.set(campId, {
          day: Number.isSafeInteger(summary.lastDay) ? summary.lastDay : fallbackDay,
          livingCount: summary.livingCount,
          eaterCount: summary.eaterCount,
        });
      }
      const raw = this.camps.parleyOutcome(campId);
      if (raw) {
        this.#seenParley.set(campId, JSON.stringify([
          raw.actorId, raw.outcome, raw.simMs, raw.paidGp, raw.choice ?? null, raw.consequence ?? null,
        ]));
        this.parleyOutcomes.set(campId, Object.freeze({ campId, ...raw }));
      }
    }
    this.#clearForageState(true);
    this.refresh();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed=true;
    this.#visualSeq += 1;
    this.lastFrame=null;
    this.lastSpatialRevision=undefined;
    this.lastPressureError=null;
    this.pressureErrors.clear();
    this.parleyOutcomes.clear();
    this.#seenParley.clear();
    this.#campForageReceipts.clear();
    this.#campPopulationBaseline.clear();
    this.#dormantWild.clear();
    this.#mountedWildSites.clear();
    this.#actorCamp.clear();
    this.#commandAnchors.clear();
    this.#visualTokens.clear();
    this.#entitySelectionKey.clear();
    this.#failedCampVisual.clear();
    this.#seenCampTickCues.clear();
    this.#lastCampCueTick = null;
    this.#lastDomesticActors = null;
    this.hide();
    this.populationVisuals?.dispose();
    this.#clearForageState(true);
    this.population.dispose();
    this.camps.dispose();
  }
}
