import { SPECIES, BIOME_MORPHS, validateSpecies } from './SpeciesEcology.js';

const weights = [0.68, 0.19, 0.095, 0.032, 0.003];
const rings = { R0: [], R1: [0], R2: [0, 1, 2], R3: [0, 1, 2, 3, 4] };
const defaultLoadouts = () => [];
const CAP_SET_KEYS = ['parts', 'weaponClasses', 'equipment', 'skills', 'actions', 'traits'];
const CAP_BOOL_KEYS = ['groupPermit', 'canSignal', 'canParley'];
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const byActor = (a, b) => a.actorId < b.actorId ? -1 : a.actorId > b.actorId ? 1 : 0;
const uniqueIds = ids => [...new Set(ids.filter(id => typeof id === 'string' && id.trim()))].sort();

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

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  for (const key of DANGEROUS_KEYS) if (hasOwn(value, key)) return false;
  return true;
}

function assertRolePolicy(rolePolicy) {
  if (!rolePolicy || typeof rolePolicy !== 'object' || typeof rolePolicy.resolve !== 'function') {
    throw TypeError('Invalid rolePolicy');
  }
}

function assertOptionalFn(fn, name) {
  if (fn !== undefined && fn !== null && typeof fn !== 'function') {
    throw TypeError('Invalid ' + name);
  }
}

function hasTier(spec, tier) {
  if (!Number.isInteger(tier) || tier < 0 || tier > 4) return false;
  const table = spec?.family?.lookTable;
  if (table && Array.isArray(table.tiers) && table.tiers.length === 5) {
    const slot = table.tiers[tier];
    return Boolean(slot && slot.rollable !== false);
  }
  return !spec?.family || tier < spec.family.ranks.length;
}

function limits(spawn) {
  const n = spawn.capacity;
  const caps = [n, Math.floor(n * 0.30), Math.ceil(n / 3), 1, 1];
  return caps.map((cap, t) => rings[spawn.ring]?.includes(t) && spawn.allowedTiers.includes(t) ? cap : 0);
}

function hash(...values) {
  const text = JSON.stringify(values);
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function appearance(actorId, speciesId, biomeId, tier, morphHash, equippedIds) {
  const paletteId = BIOME_MORPHS[biomeId]?.paletteId ?? 'natural';
  return {
    actorId, speciesId, biomeId, tier, morphHash, paletteId, equippedIds: [...equippedIds],
    appearanceHash: hash(speciesId, biomeId, tier, morphHash, equippedIds),
  };
}

function occupied(ledger, family) {
  return ledger.claimedWorldUniques?.some(key => key === family || key === 'lord:' + family) ||
    ledger.opportunities?.some(o => o.familyId === family && o.tier === 4 && o.state !== 'available') ||
    ['roaming', 'slain'].includes(ledger.apexCreatureStates?.[family]);
}

export function specialtyFor(spec, tier, actorId) {
  if (tier !== 2 || !spec.specialistRoles.length) return null;
  const index = parseInt(hash(actorId, 'specialist'), 16) % spec.specialistRoles.length;
  return spec.specialistRoles[index];
}

function roleAt(spec, tier, actorId) {
  if (tier >= 3) return 'SUPPORT';
  return ({ heavy: 'TANK', shaman: 'HEALER', mage: 'CC', archer: 'DPS' })[specialtyFor(spec, tier, actorId)] ?? 'DPS';
}

// Legacy definitions keep their original tables. Bound wildlife belongs to a separate population.
export function campEligible(spec, tier) {
  return !spec.family || (spec.family.relation === 'hostile' && spec.family.social === 'camp' &&
    hasTier(spec, tier));
}

function draw(remaining, u, weights) {
  const total = remaining.reduce((sum, n, t) => sum + (n > 0 ? weights[t] : 0), 0);
  let cursor = u * total;
  for (let t = 0; t < weights.length; t++) {
    if (remaining[t] > 0 && (cursor -= weights[t]) < 0) return t;
  }
  return -1;
}

// Pass anatomical potential capabilities (never subtract temporary brokenParts so injuries
// alter combat executability without permanently stripping an actor's identity on promotion).
function buildBaseCapabilities(spec, { actor = null, record = null, groupPermit } = {}) {
  const caps = {
    parts: uniqueIds(actor?.parts ?? spec.parts ?? []),
    weaponClasses: uniqueIds(spec.weaponClasses ?? []),
    actions: uniqueIds(actor?.availableActions ?? spec.availableActions ?? []),
    canSignal: spec.canSignal === true,
    canParley: spec.canParley === true,
  };
  const intVal = record?.int ?? actor?.int ?? spec.int;
  if (Number.isSafeInteger(intVal) && intVal >= 0) caps.int = intVal;
  if (typeof spec.family?.social === 'string') caps.social = spec.family.social;
  if (Array.isArray(spec.skills)) caps.skills = uniqueIds(spec.skills);
  if (Array.isArray(spec.traits)) caps.traits = uniqueIds(spec.traits);
  if (Array.isArray(spec.equipment)) caps.equipment = uniqueIds(spec.equipment);
  const permit = typeof record?.groupPermit === 'boolean' ? record.groupPermit
    : typeof spec.groupPermit === 'boolean' ? spec.groupPermit
      : typeof groupPermit === 'boolean' ? groupPermit : undefined;
  if (permit !== undefined) caps.groupPermit = permit;
  return caps;
}

function mergeCapabilities(base, extra) {
  if (!isPlainObject(extra)) return { ...base };
  const out = { ...base };
  for (const key of CAP_SET_KEYS) {
    if (hasOwn(extra, key) && extra[key] !== undefined) {
      out[key] = Array.isArray(extra[key]) ? uniqueIds(extra[key]) : extra[key];
    }
  }
  for (const key of CAP_BOOL_KEYS) {
    if (hasOwn(extra, key) && extra[key] !== undefined) out[key] = extra[key];
  }
  if (hasOwn(extra, 'social') && extra.social !== undefined) out.social = extra.social;
  if (hasOwn(extra, 'int') && extra.int !== undefined) out.int = extra.int;
  return out;
}

function memoizeRoll(roll) {
  if (typeof roll !== 'function') return roll;
  const cache = new Map();
  return key => {
    if (cache.has(key)) return cache.get(key);
    const value = roll(key);
    cache.set(key, value);
    return value;
  };
}

function makeRetentionRoll(roll) {
  if (typeof roll !== 'function') return roll;
  return key => {
    try {
      const parsed = JSON.parse(key);
      if (Array.isArray(parsed) && parsed[5] === 'role') {
        throw new Error('role_retention_failed');
      }
    } catch (error) {
      if (error?.message === 'role_retention_failed') throw error;
    }
    return roll(key);
  };
}

function verifyRoleRetention({ rolePolicy, speciesId, tier, actorId, worldId, resolved, verifyCaps, roll }) {
  const allRoleIds = isPlainObject(rolePolicy.roles) ? Object.keys(rolePolicy.roles) : null;
  const otherRoles = allRoleIds
    ? allRoleIds.filter(id => id !== resolved.roleId).sort(compareCodePoint)
    : null;
  const req = {
    speciesId,
    tier,
    actorId,
    capabilities: verifyCaps,
    roll: otherRoles ? roll : makeRetentionRoll(roll),
    previous: { source: 'selection', roleId: resolved.roleId, tags: [...resolved.tags] },
    ...(worldId !== undefined && worldId !== null ? { worldId } : {}),
    ...(otherRoles && otherRoles.length > 0 ? { excludeRoles: otherRoles } : {}),
  };
  const checked = rolePolicy.resolve(req);
  if (checked?.ok === true && checked.roleId === resolved.roleId) {
    return { ok: true, tags: [...checked.tags], legacyRole: checked.legacyRole };
  }
  return { ok: false, reason: 'loadout_capability_mismatch' };
}

function resolveActorSelection({
  rolePolicy,
  spec,
  speciesId,
  biomeId,
  tier,
  actorId,
  worldId,
  roll,
  loadouts,
  hasExplicitLoadouts,
  existingEquipped,
  previous,
  capabilitiesFor,
  verifyLoadout,
  groupPermit,
  actor,
  record,
}) {
  const cachedRoll = memoizeRoll(roll);
  const baseCaps = buildBaseCapabilities(spec, { actor, record, groupPermit });
  const extraPotential = capabilitiesFor
    ? capabilitiesFor({ spec, speciesId, biomeId, tier, actorId, stage: 'potential', actor, record })
    : null;
  const potentialCaps = mergeCapabilities(baseCaps, extraPotential);
  const roleCount = isPlainObject(rolePolicy.roles) ? Object.keys(rolePolicy.roles).length : 0;
  const maxAttempts = Math.max(1, roleCount + 1);
  const excluded = [];
  const roleChanges = [];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const req = {
      speciesId,
      tier,
      actorId,
      capabilities: potentialCaps,
      roll: cachedRoll,
      ...(worldId !== undefined && worldId !== null ? { worldId } : {}),
      ...(previous !== undefined && previous !== null ? { previous } : {}),
      ...(excluded.length > 0 ? { excludeRoles: [...excluded].sort(compareCodePoint) } : {}),
    };
    const resolved = rolePolicy.resolve(req);
    if (!resolved || resolved.ok !== true) {
      return { ok: false, reason: resolved?.reason ?? 'role_resolution_failed', roleChanges };
    }
    if (excluded.includes(resolved.roleId)) {
      return { ok: false, reason: 'duplicate_excluded_role', roleChanges };
    }
    const selection = Object.freeze({
      actorId,
      roleId: resolved.roleId,
      tags: Object.freeze([...resolved.tags]),
    });
    const equippedIds = hasExplicitLoadouts
      ? uniqueIds(loadouts(speciesId, biomeId, tier, actorId, selection) ?? [])
      : (existingEquipped ? uniqueIds(existingEquipped) : uniqueIds(loadouts(speciesId, biomeId, tier, actorId, selection) ?? []));

    if (verifyLoadout) {
      const verdict = verifyLoadout({
        spec, speciesId, biomeId, tier, actorId, selection, equippedIds, actor, record,
      });
      if (verdict === false || verdict?.ok === false) {
        const reason = typeof verdict?.reason === 'string' && verdict.reason ? verdict.reason : 'loadout_unverified';
        roleChanges.push({ roleId: resolved.roleId, reason });
        excluded.push(resolved.roleId);
        continue;
      }
      if (isPlainObject(verdict?.capabilities)) {
        const verifyCaps = mergeCapabilities(potentialCaps, verdict.capabilities);
        if (hasExplicitLoadouts && !hasOwn(verdict.capabilities, 'equipment')) {
          verifyCaps.equipment = equippedIds;
        }
        const retained = verifyRoleRetention({
          rolePolicy, speciesId, tier, actorId, worldId, resolved, verifyCaps, roll: cachedRoll,
        });
        if (!retained.ok) {
          roleChanges.push({ roleId: resolved.roleId, reason: retained.reason });
          excluded.push(resolved.roleId);
          continue;
        }
        return {
          ok: true, roleId: resolved.roleId, tags: retained.tags, legacyRole: retained.legacyRole,
          equippedIds, roleChanges,
        };
      }
    }

    const extraVerify = capabilitiesFor
      ? capabilitiesFor({
        spec, speciesId, biomeId, tier, actorId, stage: 'verify', selection, equippedIds, actor, record,
      })
      : null;
    if (extraVerify !== undefined && extraVerify !== null) {
      const verifyCaps = mergeCapabilities(baseCaps, extraVerify);
      if (hasExplicitLoadouts && !hasOwn(extraVerify, 'equipment')) {
        verifyCaps.equipment = equippedIds;
      }
      const retained = verifyRoleRetention({
        rolePolicy, speciesId, tier, actorId, worldId, resolved, verifyCaps, roll: cachedRoll,
      });
      if (!retained.ok) {
        roleChanges.push({ roleId: resolved.roleId, reason: retained.reason });
        excluded.push(resolved.roleId);
        continue;
      }
      return {
        ok: true, roleId: resolved.roleId, tags: retained.tags, legacyRole: retained.legacyRole,
        equippedIds, roleChanges,
      };
    }

    if (hasExplicitLoadouts) {
      const verifyCaps = { ...potentialCaps, equipment: equippedIds };
      const retained = verifyRoleRetention({
        rolePolicy, speciesId, tier, actorId, worldId, resolved, verifyCaps, roll: cachedRoll,
      });
      if (!retained.ok) {
        roleChanges.push({ roleId: resolved.roleId, reason: retained.reason });
        excluded.push(resolved.roleId);
        continue;
      }
      return {
        ok: true, roleId: resolved.roleId, tags: retained.tags, legacyRole: retained.legacyRole,
        equippedIds, roleChanges,
      };
    }

    return {
      ok: true, roleId: resolved.roleId, tags: [...resolved.tags], legacyRole: resolved.legacyRole,
      equippedIds, roleChanges,
    };
  }
  return { ok: false, reason: 'no_eligible_role', roleChanges };
}

function resolvePreviousSelection(rolePolicy, selectionMap, spec, tier, actorId, record) {
  const prev = selectionMap.get(actorId);
  if (prev) {
    return {
      source: 'selection',
      roleId: prev.roleId,
      tags: Array.isArray(prev.tags) ? [...prev.tags] : [],
    };
  }
  const legacySpecialty = record?.legacySpecialty ?? (tier === 2 ? specialtyFor(spec, tier, actorId) : null);
  if (typeof legacySpecialty === 'string' && typeof rolePolicy.mapLegacySpecialty === 'function' &&
      rolePolicy.mapLegacySpecialty(legacySpecialty, 'legacy_specialty') !== null) {
    return { source: 'legacy_specialty', specialty: legacySpecialty };
  }
  return null;
}

function indexSelections(raw) {
  const map = new Map();
  if (raw === undefined) return map;
  if (!Array.isArray(raw)) throw TypeError('Invalid camp selections');
  for (const row of raw) {
    if (!isPlainObject(row) || typeof row.actorId !== 'string' || !row.actorId.trim() || map.has(row.actorId)) {
      throw RangeError('Invalid or duplicate camp selection');
    }
    map.set(row.actorId, row);
  }
  return map;
}

/**
 * The host binds worldSeed in roll. Collect claims for the whole region batch, then replay
 * with worldRarity.approvedClaims containing the first sorted claim per free family.
 * A pending slot stays empty. The host persists lord:<speciesId> even after death.
 * loadouts resolves socket, tier and body compatibility against the host wearable catalog.
 * When rolePolicy is supplied, loadouts receives the optional read-only 5th selection arg
 * and the returned roster includes private sorted selections, records and rejected arrays.
 */
export function rollCamp(spawn, {
  roll,
  species = SPECIES,
  worldRarity = {},
  loadouts = defaultLoadouts,
  tierWeights = weights,
  rolePolicy,
  worldId,
  capabilitiesFor,
  verifyLoadout,
}) {
  if (!Array.isArray(tierWeights) || tierWeights.length !== 5 ||
      tierWeights.some(n => !Number.isFinite(n) || n < 0)) throw RangeError('Invalid rarity weights');
  const hasPolicy = rolePolicy !== undefined && rolePolicy !== null;
  if (hasPolicy) {
    assertRolePolicy(rolePolicy);
    assertOptionalFn(capabilitiesFor, 'capabilitiesFor');
    assertOptionalFn(verifyLoadout, 'verifyLoadout');
  }
  const actors = [], appearances = [], claims = [];
  const selections = [], records = [], rejected = [];
  const { regionId, campId, biomeId, capacity } = spawn;
  const remaining = limits(spawn);
  const campKey = JSON.stringify([regionId, campId]);
  const pool = typeof species === 'string' ? [SPECIES[species]]
    : species.speciesId ? [species] : Object.values(species);
  const eligibleCandidate = s => s.family?.lookTable
    ? [0, 1, 2, 3, 4].some(t => campEligible(s, t))
    : campEligible(s, 0);
  const candidates = pool.filter(s => !validateSpecies(s).length && eligibleCandidate(s) &&
      (!s.biomes || s.biomes.includes(biomeId)))
    .sort((a, b) => a.speciesId < b.speciesId ? -1 : a.speciesId > b.speciesId ? 1 : 0);
  if (!candidates.length || !remaining.some(Boolean)) {
    return hasPolicy ? { actors, appearances, claims, selections, records, rejected } : { actors, appearances, claims };
  }
  const spec = candidates[Math.floor(roll(campKey + '/species') * candidates.length)];
  const { speciesId } = spec;
  for (let t = 0; t < remaining.length; t++) if (!campEligible(spec, t)) remaining[t] = 0;
  if (occupied(worldRarity, speciesId)) remaining[4] = 0;
  const hasExplicitLoadouts = loadouts !== defaultLoadouts;
  const effectiveWorldId = worldId !== undefined ? worldId : worldRarity.worldId;
  for (let index = 0; index < capacity; index++) {
    const slot = String(index).padStart(8, '0');
    const actorId = 'mob/' + campKey + '/' + slot;
    const tier = draw(remaining, roll(actorId + '/tier'), tierWeights);
    if (tier < 0) break;
    remaining[tier]--;
    if (tier === 4) {
      const claim = JSON.stringify([speciesId, regionId, campId, slot]);
      claims.push(claim);
      const winner = (worldRarity.approvedClaims ?? []).filter(id =>
        typeof id === 'string' && id.startsWith('[' + JSON.stringify(speciesId) + ',')).sort()[0];
      if (winner !== claim) continue;
    }
    const morphHash = hash(speciesId, biomeId, BIOME_MORPHS[biomeId]?.morphology ?? [],
      roll(actorId + '/morph'), tier >= 1 ? 'scar' : 'base');
    if (!hasPolicy) {
      const equippedIds = uniqueIds(loadouts(speciesId, biomeId, tier, actorId) ?? []);
      actors.push({
        actorId, pos: { ...spawn.center }, alive: true, hpRatio: 1,
        role: roleAt(spec, tier, actorId), parts: [...spec.parts].sort(), brokenParts: [],
        equippedIds, availableActions: [...(spec.availableActions ?? ['idle', 'walk', 'attack'])].sort(),
      });
      appearances.push(appearance(actorId, speciesId, biomeId, tier, morphHash, equippedIds));
      continue;
    }
    const chosen = resolveActorSelection({
      rolePolicy,
      spec,
      speciesId,
      biomeId,
      tier,
      actorId,
      worldId: effectiveWorldId,
      roll,
      loadouts,
      hasExplicitLoadouts,
      previous: null,
      capabilitiesFor,
      verifyLoadout,
      groupPermit: worldRarity.groupPermit,
      actor: null,
      record: null,
    });
    if (!chosen.ok) {
      rejected.push({ actorId, speciesId, tier, reason: chosen.reason, roleChanges: chosen.roleChanges });
      continue;
    }
    actors.push({
      actorId, pos: { ...spawn.center }, alive: true, hpRatio: 1,
      role: chosen.legacyRole, parts: [...spec.parts].sort(), brokenParts: [],
      equippedIds: chosen.equippedIds,
      availableActions: [...(spec.availableActions ?? ['idle', 'walk', 'attack'])].sort(),
    });
    appearances.push(appearance(actorId, speciesId, biomeId, tier, morphHash, chosen.equippedIds));
    selections.push({ actorId, roleId: chosen.roleId, tags: chosen.tags });
    records.push({ actorId, roleChanges: chosen.roleChanges });
  }
  if (!hasPolicy) return { actors, appearances, claims };
  actors.sort(byActor);
  appearances.sort(byActor);
  selections.sort(byActor);
  records.sort(byActor);
  rejected.sort(byActor);
  return { actors, appearances, claims, selections, records, rejected };
}

// Private camp records carry wins and history separately from the Actor and Appearance seams.
// Process higher tiers first so a vacated specialist slot can be filled on the same day.
export function promoteSurvivors(camp, dayEvent, worldRarity = {}) {
  const rolePolicy = worldRarity?.rolePolicy;
  const hasPolicy = rolePolicy !== undefined && rolePolicy !== null;
  if (hasPolicy) {
    assertRolePolicy(rolePolicy);
    assertOptionalFn(worldRarity.capabilitiesFor, 'capabilitiesFor');
    assertOptionalFn(worldRarity.verifyLoadout, 'verifyLoadout');
  }
  const next = structuredClone(camp);
  const day = dayEvent.nextDay ?? dayEvent.date?.day;
  const claims = [];
  if (!Number.isSafeInteger(day) || day <= (next.lastDay ?? -1)) {
    return hasPolicy ? { camp: next, claims, records: [], rejected: [] } : { camp: next, claims };
  }
  next.lastDay = day;
  const remaining = limits(next.spawn ?? next);
  const actors = new Map(next.actors.map(a => [a.actorId, a]));
  const records = new Map(next.records?.map(r => [r.actorId, r]));
  const looks = next.appearances;
  const selectionMap = hasPolicy ? indexSelections(next.selections) : null;
  const promotionRecords = [];
  const rejected = [];
  const hasExplicitLoadouts = typeof worldRarity.loadouts === 'function';
  for (const a of looks) if (actors.get(a.actorId)?.alive) remaining[a.tier]--;
  for (const look of [...looks].sort((a, b) => b.tier - a.tier || byActor(a, b))) {
    const { actorId, speciesId, biomeId, tier, morphHash } = look;
    const actor = actors.get(actorId);
    const hasRecord = records.has(actorId);
    const record = records.get(actorId) ?? actor;
    const spec = (worldRarity.species ?? SPECIES)[speciesId];
    if (spec && !campEligible(spec, tier + 1)) continue;
    if (!actor?.alive || ![1, 2].includes(tier) || !(record.survivalWins >= 2) ||
        remaining[tier + 1] <= 0) continue;
    if (hasPolicy) {
      if (!spec) continue;
      const previous = resolvePreviousSelection(rolePolicy, selectionMap, spec, tier, actorId, record);
      const chosen = resolveActorSelection({
        rolePolicy,
        spec,
        speciesId,
        biomeId,
        tier: tier + 1,
        actorId,
        worldId: worldRarity.worldId,
        roll: worldRarity.roll,
        loadouts: hasExplicitLoadouts ? worldRarity.loadouts : defaultLoadouts,
        hasExplicitLoadouts,
        existingEquipped: actor.equippedIds,
        previous,
        capabilitiesFor: worldRarity.capabilitiesFor,
        verifyLoadout: worldRarity.verifyLoadout,
        groupPermit: worldRarity.groupPermit,
        actor,
        record: hasRecord ? record : null,
      });
      if (!chosen.ok) {
        rejected.push({ actorId, speciesId, tier, reason: chosen.reason, roleChanges: chosen.roleChanges });
        continue;
      }
      remaining[tier + 1]--;
      remaining[tier]++;
      record.survivalWins -= 2;
      actor.role = chosen.legacyRole;
      if (hasExplicitLoadouts) actor.equippedIds = chosen.equippedIds;
      Object.assign(look, appearance(actorId, speciesId, biomeId, tier + 1, morphHash, actor.equippedIds));
      selectionMap.set(actorId, { actorId, roleId: chosen.roleId, tags: chosen.tags });
      promotionRecords.push({ actorId, roleChanges: chosen.roleChanges });
      if (hasRecord && chosen.roleChanges.length > 0) {
        record.roleChanges = [...(record.roleChanges ?? []), ...chosen.roleChanges];
      }
      continue;
    }
    remaining[tier + 1]--;
    remaining[tier]++;
    record.survivalWins -= 2;
    if (spec) actor.role = roleAt(spec, tier + 1, actorId);
    if (worldRarity.loadouts) {
      actor.equippedIds = uniqueIds(worldRarity.loadouts(speciesId, biomeId, tier + 1, actorId) ?? []);
    }
    Object.assign(look, appearance(actorId, speciesId, biomeId, tier + 1, morphHash, actor.equippedIds));
  }
  next.actors.sort(byActor);
  looks.sort(byActor);
  next.records?.sort(byActor);
  if (!hasPolicy) return { camp: next, claims };
  next.selections = [...selectionMap.values()].sort(byActor);
  promotionRecords.sort(byActor);
  rejected.sort(byActor);
  return { camp: next, claims, records: promotionRecords, rejected };
}
