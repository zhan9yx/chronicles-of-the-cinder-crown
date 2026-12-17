/**
 * @file src/app/WorldSystemPorts.js
 * Session composition-root adapter building the four read/request ports for
 * `createWorldSystems` from live game instances and existing spatial indexes:
 * `{ subjects, neighbors, environment, request }`.
 *
 * `onCommitted` is intentionally excluded here and injected independently into
 * `createWorldSystems` (Plan section 4.4 / WP-18M).
 *
 * Guarantees:
 * - Zero direct inventory/HP writes; `request` delegates facility intents to
 *   `FacilityInputs.requestFacility` (`AtomicWorld.execute`).
 * - Resolves live subjects from indexed maps (`residents.visible`, `wild.entities`,
 *   `combat.combatants`, `party`, `atomicWorld.hosts`, `plants`, `inventoryService`)
 *   without scanning unloaded world data or inferring capability from asset names.
 * - `neighbors` queries `game.spatialWorld.queryCollidersInAabb` (plus bounded active
 *   registries and local plant chunk buckets), enforcing same domain, floor, radius,
 *   and line of sight.
 * - `environment` caches only stable `(x, z)` landform climate (bounded LRU, never by
 *   position object identity) and resamples altitude, weather, hour, shelter, wind,
 *   and same-domain/LOS `facilityInputs` heat sources on every call.
 */

import { Vector3 } from 'three';
import { readFrame, subject, subjectKey } from '../domain/world/WorldContext.js';
import { sampleEnvironment } from '../world/EnvironmentSample.js';
import { mealRows } from '../domain/dining/MealEffects.js';
import { combatRows } from '../combat/effects/EncounterConditions.js';
import { decisionSelf } from '../ai/ActorDisposition.js';
import { SpatialDomainId, SurfaceFlags } from '../physics/SurfaceTypes.js';
import { readAtomicSpec } from '../world/interaction/AtomicSpec.js';
import { advanceHearth } from '../world/hearth/HearthCycle.js';
import { CHUNK_SIZE_M } from '../world/MacroWorldGraph.js';
import { facilityInputs, requestFacility } from './FacilityInputs.js';
import { worldSight } from './WorldSight.js';

const DEFAULT_NEIGHBOR_RADIUS_M = 4.0;
const DEFAULT_MAX_NEIGHBORS = 32;
const DEFAULT_VERTICAL_TOLERANCE_M = 2.5;
const MAX_CLIMATE_CACHE_ENTRIES = 1024;
const LOS_RAISE_M = 1.25;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_FAMILY_SOCIALS = new Set(['camp', 'pack', 'herd', 'solitary', 'colony', 'domestic']);
const VALID_DIURNAL_TYPES = new Set(['diurnal', 'nocturnal', 'crepuscular', 'tireless']);

const OPTIONS_ALLOWED_KEYS = new Set([
  'worldId',
  'neighborRadiusM',
  'maxNeighbors',
  'verticalToleranceM',
  'cellSizeM',
  'cells',
  'items',
  'actors',
  'weather',
  'shelterAt',
  'windAt',
  'visible',
  'extraHeatSources',
  'thermalStatusFor',
  'request',
]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const fail = (reason) => Object.freeze({ ok: false, reason });
const cleanZero = (v) => (v === 0 ? 0 : v);
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;

function firstFiniteNumber(...values) {
  for (let i = 0; i < values.length; i += 1) {
    if (isFiniteNumber(values[i])) return cleanZero(values[i]);
  }
  return undefined;
}

function firstNonEmptyTrimmed(...values) {
  for (let i = 0; i < values.length; i += 1) {
    if (isNonEmptyTrimmed(values[i])) return values[i];
  }
  return undefined;
}

function mergePlainObjects(base, mid, top) {
  const hasBase = base && typeof base === 'object' && !Array.isArray(base);
  const hasMid = mid && typeof mid === 'object' && !Array.isArray(mid);
  const hasTop = top && typeof top === 'object' && !Array.isArray(top);
  if (!hasBase && !hasMid && !hasTop) return null;
  return {
    ...(hasBase ? base : null),
    ...(hasMid ? mid : null),
    ...(hasTop ? top : null),
  };
}

function readLivingResident(game, worldId, residentId) {
  if (!isNonEmptyTrimmed(residentId)) return null;
  const reg = game?.livingPopulationRegistry;
  if (!reg || typeof reg.getActor !== 'function') return null;
  if (
    isNonEmptyTrimmed(reg.worldId) &&
    reg.worldId !== worldId &&
    reg.worldId !== 'world_local_default'
  ) {
    return null;
  }
  const live = reg.getActor(residentId);
  return live && typeof live === 'object' ? live : null;
}

function resolveResidentRecord(game, worldId, id, def, entity, unit, allowIdLookup) {
  const explicitId = firstNonEmptyTrimmed(def?.residentId, entity?.residentId, unit?.residentId);
  const lookupId = explicitId ?? (allowIdLookup ? id : null);
  const live = readLivingResident(game, worldId, lookupId);
  if (!live && !def) return null;
  const merged = {
    ...(live ?? null),
    ...(def ?? null),
  };
  const preferences = mergePlainObjects(live?.preferences, entity?.preferences, def?.preferences);
  if (preferences) merged.preferences = preferences;
  const stats = mergePlainObjects(live?.stats, entity?.stats, def?.stats);
  if (stats) merged.stats = stats;
  const abilities = mergePlainObjects(live?.abilities, entity?.abilities, def?.abilities);
  if (abilities) merged.abilities = abilities;
  return merged;
}

function readSpeciesProfile(game, entity, unit) {
  const speciesId = firstNonEmptyTrimmed(
    unit?.monsterSpeciesId,
    entity?.monsterSpeciesId,
    entity?.speciesId,
  );
  if (!speciesId) return null;
  const catalog = game?.unifiedWorld?.wild?.species;
  if (!catalog || typeof catalog !== 'object') return null;
  const spec = hasOwn(catalog, speciesId) ? catalog[speciesId] : null;
  return spec && typeof spec === 'object' ? spec : null;
}

function buildFamilyDescriptor(species, unit, entity) {
  const social = species?.family?.social ?? unit?.social ?? entity?.social;
  const diurnalType = species?.diurnalType ?? unit?.diurnalType ?? entity?.diurnalType;
  const intVal = firstFiniteNumber(species?.int);
  const fearless =
    species?.fearless === true || unit?.fearless === true
      ? true
      : species?.fearless === false
        ? false
        : undefined;
  const eats = typeof species?.eats === 'boolean' ? species.eats : undefined;
  const canParley =
    species?.canParley === true || unit?.canParley === true
      ? true
      : species?.canParley === false
        ? false
        : undefined;
  const canSignal =
    species?.canSignal === true || unit?.canSignal === true
      ? true
      : species?.canSignal === false
        ? false
        : undefined;
  const out = {};
  if (typeof social === 'string' && VALID_FAMILY_SOCIALS.has(social)) out.social = social;
  if (typeof diurnalType === 'string' && VALID_DIURNAL_TYPES.has(diurnalType)) out.diurnalType = diurnalType;
  if (intVal !== undefined) out.int = intVal;
  if (fearless !== undefined) out.fearless = fearless;
  if (eats !== undefined) out.eats = eats;
  if (canParley !== undefined) out.canParley = canParley;
  if (canSignal !== undefined) out.canSignal = canSignal;
  return Object.keys(out).length > 0 ? out : null;
}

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

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnDataField(obj, key) {
  if (!hasOwn(obj, key)) return { present: false, valid: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { present: true, valid: false, value: undefined };
  }
  return { present: true, valid: true, value: desc.value };
}

function parseCanonicalSubjectKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 3) return null;
  const [worldId, kind, id] = parts;
  if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) {
    return null;
  }
  if (JSON.stringify(parts) !== raw) return null;
  const canonical = subjectKey({ worldId, kind, id });
  if (typeof canonical !== 'string' || canonical !== raw) return null;
  return { worldId, kind, id };
}

function parsePortIdPair(id) {
  if (typeof id !== 'string' || id.length < 5 || id[0] !== '[' || id[id.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(id);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 2) return null;
  const [hostId, portId] = parts;
  if (!isNonEmptyTrimmed(hostId) || !isNonEmptyTrimmed(portId)) return null;
  if (JSON.stringify(parts) !== id) return null;
  return { hostId, portId };
}

function parseSiteLocalId(id) {
  if (typeof id !== 'string' || id.length < 9 || id[0] !== '[' || id[id.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(id);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 5) return null;
  const [generatorVersion, domainId, floorId, regionId, siteId] = parts;
  if (
    !Number.isSafeInteger(generatorVersion) ||
    !Number.isSafeInteger(domainId) ||
    !Number.isSafeInteger(floorId) ||
    !isNonEmptyTrimmed(regionId) ||
    !isNonEmptyTrimmed(siteId)
  ) {
    return null;
  }
  return { generatorVersion, domainId, floorId, regionId, siteId };
}

function plainPoint(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (Array.isArray(raw)) {
    if (raw.length !== 3 || !isFiniteNumber(raw[0]) || !isFiniteNumber(raw[1]) || !isFiniteNumber(raw[2])) {
      return null;
    }
    return { x: cleanZero(raw[0]), y: cleanZero(raw[1]), z: cleanZero(raw[2]) };
  }
  if (!isFiniteNumber(raw.x) || !isFiniteNumber(raw.z)) return null;
  const y = raw.y === undefined ? 0 : raw.y;
  if (!isFiniteNumber(y)) return null;
  return { x: cleanZero(raw.x), y: cleanZero(y), z: cleanZero(raw.z) };
}

function resolveHostDomainId(host) {
  if (Number.isInteger(host?.domainId)) return host.domainId;
  if (host?.exterior) return SpatialDomainId.OVERWORLD;
  if (host?.buildingId != null) return SpatialDomainId.INTERIOR_INSTANCE;
  return SpatialDomainId.OVERWORLD;
}

function resolveHostFloorId(atomicWorld, host, port) {
  if (port?.socket) {
    const socket = atomicWorld?.controller?.socketRegistry?.getSocket?.(host.id + '::' + port.socket);
    if (Number.isInteger(socket?.floorId)) return socket.floorId;
  }
  return Number.isInteger(host?.floorId) ? host.floorId : 0;
}

function readPortPosition(atomicWorld, host, port, scratch, scratchOrigin) {
  if (!host?.root?.isObject3D) return null;
  try {
    host.root.updateWorldMatrix(true, false);
    const socket = port?.socket
      ? atomicWorld?.controller?.socketRegistry?.getSocket?.(host.id + '::' + port.socket)
      : null;
    if (socket?.contactLocal && socket.contactLocal.length >= 15) {
      scratch.fromArray(socket.contactLocal, 12);
      const quat = host.root.getWorldQuaternion(host.root.quaternion.clone());
      host.root.getWorldPosition(scratchOrigin);
      scratch.applyQuaternion(quat).add(scratchOrigin);
    } else if (Array.isArray(port?.at) && port.at.length === 3) {
      scratch.set(port.at[0], port.at[1], port.at[2]).applyMatrix4(host.root.matrixWorld);
    } else {
      host.root.getWorldPosition(scratch);
    }
    if (isFiniteNumber(scratch.x) && isFiniteNumber(scratch.y) && isFiniteNumber(scratch.z)) {
      return { x: cleanZero(scratch.x), y: cleanZero(scratch.y), z: cleanZero(scratch.z) };
    }
  } catch {
    return null;
  }
  return null;
}

function resolveGameWorldId(game, override) {
  if (isNonEmptyTrimmed(override)) return override;
  const raw =
    game?.activeWorldId ??
    game?.worldId ??
    game?.atomicWorld?.options?.worldId ??
    game?.worldPorts?.worldId;
  return isNonEmptyTrimmed(raw) ? raw : 'local';
}

function resolveGameAuthority(game) {
  const session = game?.multiplayerRuntime?.session;
  if (session?.roomId) {
    return session.role === 'host' ? 'host' : 'guest';
  }
  return 'solo';
}

function buildCurrentFrame(game, worldId) {
  const authority = resolveGameAuthority(game);
  const simMs = game?.unifiedWorld?.simMs ?? game?.pendingUnifiedWorld?.simMs ?? 0;
  const tick = game?.unifiedWorld?.tickId ?? 0;
  const paused =
    typeof game?.unifiedWorld?.paused === 'function'
      ? game.unifiedWorld.paused()
      : typeof game?.worldClock?.isPaused === 'function'
        ? Boolean(game.worldClock.isPaused())
        : false;
  if (game?.worldClock && typeof game.worldClock.getState === 'function') {
    const f = readFrame({
      worldId,
      authority,
      clock: game.worldClock,
      tick: Number.isSafeInteger(tick) && tick >= 0 ? tick : 0,
      simMs: isFiniteNumber(simMs) && simMs >= 0 ? simMs : 0,
      paused,
    });
    if (f && f.ok !== false) return f;
  }
  const rawSec =
    typeof game?.worldClock?.getTotalGameSeconds === 'function'
      ? game.worldClock.getTotalGameSeconds()
      : Math.floor((isFiniteNumber(simMs) && simMs >= 0 ? simMs : 0) / 1000);
  const gameSec = isFiniteNumber(rawSec) && rawSec >= 0 ? cleanZero(rawSec) : 0;
  return Object.freeze({
    worldId,
    authority,
    tick: Number.isSafeInteger(tick) && tick >= 0 ? tick : 0,
    gameSec,
    simMs: isFiniteNumber(simMs) && simMs >= 0 ? cleanZero(simMs) : 0,
    paused,
  });
}

function findActorRecord(game, id, extraActors, worldId) {
  if (extraActors && typeof extraActors.get === 'function') {
    const custom = extraActors.get(id);
    if (custom && custom.removed !== true) {
      const entity = custom.mesh ? custom : null;
      const unit = custom.unit ?? custom;
      const isNpc = Boolean(custom.isNpc);
      const isParty = Boolean(custom.isParty);
      const resident = resolveResidentRecord(
        game,
        worldId,
        id,
        custom.resident ?? null,
        custom,
        unit,
        Boolean(isNpc && !isParty && custom.resident),
      );
      return {
        id,
        entity,
        unit,
        resident,
        species: readSpeciesProfile(game, custom, unit),
        isParty,
        isNpc,
      };
    }
  }
  const residentEntity = game?.unifiedWorld?.residents?.visible?.get?.(id);
  if (residentEntity && residentEntity.removed !== true) {
    const def = game.unifiedWorld.residents.defs?.get?.(id) ?? null;
    const unit = residentEntity.unit ?? null;
    return {
      id,
      entity: residentEntity,
      unit,
      resident: resolveResidentRecord(game, worldId, id, def, residentEntity, unit, true),
      species: null,
      isParty: false,
      isNpc: true,
    };
  }
  const wildEntity = game?.unifiedWorld?.wild?.entities?.get?.(id);
  if (wildEntity && wildEntity.removed !== true) {
    const unit = wildEntity.unit ?? null;
    return {
      id,
      entity: wildEntity,
      unit,
      resident: null,
      species: readSpeciesProfile(game, wildEntity, unit),
      isParty: false,
      isNpc: false,
    };
  }
  const party = Array.isArray(game?.party) ? game.party : null;
  if (party) {
    for (let i = 0; i < party.length; i += 1) {
      const u = party[i];
      if (!u || (u.actorId ?? u.id) !== id) continue;
      const isRecruit = u.raidCompanion === true;
      const def = isRecruit || isNonEmptyTrimmed(u.residentId)
        ? game?.unifiedWorld?.residents?.defs?.get?.(id) ?? null
        : null;
      return {
        id,
        entity: null,
        unit: u,
        resident: resolveResidentRecord(game, worldId, id, def, null, u, isRecruit),
        species: null,
        isParty: true,
        isNpc: false,
      };
    }
  }
  const session = game?.multiplayerRuntime?.session;
  if (session?.roomId) {
    if (session.role === 'host' && isNonEmptyTrimmed(worldId) && typeof session.readRaidCombatant === 'function') {
      const raidActor = session.readRaidCombatant(id, worldId);
      if (raidActor) {
        const sharedUnit =
          game?.combatService && game.combatService === session.combatService
            ? game.combatService.getCombatant?.(id) ?? null
            : null;
        return {
          id,
          entity: null,
          unit: sharedUnit && sharedUnit.id === id ? sharedUnit : raidActor,
          resident: null,
          species: null,
          isParty: Boolean(raidActor.isParty),
          isNpc: false,
        };
      }
    }
  } else {
    const inCombat = game?.combatService?.engine?.inCombat ?? game?.combat?.inCombat;
    const combatant =
      inCombat !== false
        ? game?.combatService?.getCombatant?.(id) ?? game?.combat?.combatants?.get?.(id) ?? null
        : null;
    if (combatant) {
      const resident = isNonEmptyTrimmed(combatant.residentId)
        ? resolveResidentRecord(game, worldId, id, null, null, combatant, false)
        : null;
      return {
        id,
        entity: null,
        unit: combatant,
        resident,
        species: readSpeciesProfile(game, null, combatant),
        isParty: false,
        isNpc: false,
      };
    }
  }
  if (Array.isArray(game?.worldEntities)) {
    for (let i = 0; i < game.worldEntities.length; i += 1) {
      const e = game.worldEntities[i];
      if (!e || e.removed === true || e.id !== id) continue;
      const isNpc = typeof e.kind === 'string' && e.kind.includes('npc');
      const hasResidentId = isNonEmptyTrimmed(e.residentId);
      const def = isNpc || hasResidentId ? game?.unifiedWorld?.residents?.defs?.get?.(id) ?? null : null;
      const unit = e.unit ?? null;
      return {
        id,
        entity: e,
        unit,
        resident: resolveResidentRecord(game, worldId, id, def, e, unit, isNpc),
        species: readSpeciesProfile(game, e, unit),
        isParty: e.kind === 'party',
        isNpc,
      };
    }
  }
  return null;
}

function findItemRecord(game, id, extraItems, scratch, scratchOrigin) {
  const itemMaps = [extraItems, game?.worldPorts?.items];
  for (let i = 0; i < itemMaps.length; i += 1) {
    const map = itemMaps[i];
    if (map && typeof map.get === 'function') {
      const found = map.get(id);
      if (found && found.removed !== true) {
        return {
          id,
          entry: found,
          position: plainPoint(found.position),
          domainId: Number.isInteger(found.domainId) ? found.domainId : SpatialDomainId.OVERWORLD,
          floorId: Number.isInteger(found.floorId) ? found.floorId : 0,
          thermalStatus: found.thermalStatus ?? found.metadata?.thermalStatus ?? null,
          tags: Array.isArray(found.tags) ? found.tags : [],
        };
      }
    }
  }

  const diningDishes = game?.diningCoordinator?._portions?.dishes ?? game?.worldPorts?.dining?._portions?.dishes;
  if (diningDishes && typeof diningDishes.get === 'function') {
    const rec = diningDishes.get(id);
    if (rec) {
      const tableMeta = game?.diningCoordinator?._tables?.get?.(rec.tableId);
      const pos = plainPoint(tableMeta?.position ?? tableMeta?.anchor?.position ?? rec.position);
      return {
        id,
        entry: rec.dish ?? rec,
        position: pos,
        domainId: Number.isInteger(tableMeta?.domainId) ? tableMeta.domainId : SpatialDomainId.OVERWORLD,
        floorId: Number.isInteger(tableMeta?.floorId) ? tableMeta.floorId : 0,
        thermalStatus: rec.dish?.thermalStatus ?? rec.thermalStatus ?? null,
        tags: ['food'],
      };
    }
  }

  const atomic = game?.atomicWorld;
  if (atomic && !atomic.disposed && !atomic.client && atomic.hosts instanceof Map) {
    const hostIds = Array.from(atomic.hosts.keys()).sort(compareCodePoint);
    for (let i = 0; i < hostIds.length; i += 1) {
      const host = atomic.hosts.get(hostIds[i])?.host;
      if (!host) continue;
      let spec;
      try {
        spec = readAtomicSpec(host.entry);
      } catch {
        continue;
      }
      if (!spec?.ports) continue;
      for (let p = 0; p < spec.ports.length; p += 1) {
        const port = spec.ports[p];
        const inspected = atomic.authority?.inspect?.(host.id, port.id);
        const items = inspected?.items;
        if (!Array.isArray(items)) continue;
        for (let k = 0; k < items.length; k += 1) {
          const item = items[k];
          if (item?.instanceId !== id) continue;
          const pos = readPortPosition(atomic, host, port, scratch, scratchOrigin);
          const itemMeta = item.metadata && typeof item.metadata === 'object' ? item.metadata : null;
          const tags = Array.isArray(itemMeta?.tags) ? itemMeta.tags : [];
          return {
            id,
            entry: item,
            position: pos,
            domainId: resolveHostDomainId(host),
            floorId: resolveHostFloorId(atomic, host, port),
            thermalStatus: itemMeta?.thermalStatus ?? null,
            tags,
          };
        }
      }
    }
  }

  const inv = game?.inventoryService;
  if (inv && !inv.disposed && typeof inv.getEntryByInstanceId === 'function' && Array.isArray(game?.party)) {
    for (let i = 0; i < game.party.length; i += 1) {
      const u = game.party[i];
      const actorId = u?.actorId ?? u?.id;
      if (!isNonEmptyTrimmed(actorId)) continue;
      const entry = inv.getEntryByInstanceId(actorId, id);
      if (!entry) continue;
      const meta = entry.metadata && typeof entry.metadata === 'object' ? entry.metadata : null;
      return {
        id,
        entry,
        position: plainPoint(u.position),
        domainId: Number.isInteger(u.domainId) ? u.domainId : SpatialDomainId.OVERWORLD,
        floorId: Number.isInteger(u.floorId) ? u.floorId : 0,
        thermalStatus: meta?.thermalStatus ?? null,
        tags: Array.isArray(meta?.tags) ? meta.tags : [],
      };
    }
  }

  return null;
}

function readHearthFuelCount(atomicWorld, hostId, fuelSpec) {
  if (!fuelSpec || !atomicWorld || atomicWorld.client) return 0;
  const inspected = atomicWorld.authority?.inspect?.(hostId, fuelSpec.portId);
  if (!Array.isArray(inspected?.items)) return 0;
  let total = 0;
  for (let i = 0; i < inspected.items.length; i += 1) {
    const item = inspected.items[i];
    if ((item?.id ?? item?.itemId) === fuelSpec.itemId) {
      const qty = Number(item.quantity ?? 1);
      if (isFiniteNumber(qty) && qty > 0) total += qty;
    }
  }
  return cleanZero(total);
}

function buildPortSubject(worldId, key, id, atomicWorld, host, port, simMs) {
  const tags = new Set([port.kind]);
  const values = {};
  if (host.root?.visible === false) tags.add('hidden');
  if (Array.isArray(host.domainTags)) {
    for (let i = 0; i < host.domainTags.length; i += 1) {
      const t = host.domainTags[i];
      if (isNonEmptyTrimmed(t)) tags.add(t);
    }
  }

  if (port.kind === 'light') {
    const bindings = !atomicWorld.client ? atomicWorld.facility?.inspectBindings?.() : null;
    const hostRow = Array.isArray(bindings) ? bindings.find((r) => r.hostId === host.id) : null;
    const hearth = hostRow?.hearths?.find((h) => h.portId === port.id) ?? null;
    if (hearth) {
      tags.add('hearth');
      if (hearth.flue?.status === 'passed') {
        tags.add('flue_passed');
        values.fluePassed = 1;
      } else {
        tags.add('unverified_flue');
        values.fluePassed = 0;
      }
      if (hearth.fuel) {
        values.fuel = readHearthFuelCount(atomicWorld, host.id, hearth.fuel);
      } else {
        values.fuel = 1;
      }
      if (hearth.state) {
        const evalSimMs = isFiniteNumber(simMs) ? Math.max(hearth.state.settledAtMs, simMs) : hearth.state.settledAtMs;
        const evaluated = advanceHearth(hearth.state, null, {
          simMs: evalSimMs,
          burnMs: hearth.state.unitMs,
          flue: hearth.flue,
        });
        if (evaluated?.ok) {
          const { phase, heat } = evaluated.projection;
          values.heat = cleanZero(heat);
          if (phase === 'flame') {
            tags.add('lit');
            tags.add('active');
            tags.add('burning');
          } else if (phase === 'embers') {
            tags.add('lit');
          }
        }
      }
    } else {
      if (atomicWorld.facility?.active?.(host.id, port.id) === true) {
        tags.add('lit');
        tags.add('active');
      }
      values.fuel = 1;
    }
  } else if (port.kind === 'control' && port.node !== undefined) {
    const kinetic =
      host.binding?.nodes instanceof Map
        ? host.binding.nodes.get(port.node)
        : host.entry?.kineticParts?.find((p) => p.node === port.node);
    const motion = kinetic?.motion ?? kinetic;
    if (motion && (motion.mode === 'wind' || (motion.mode === 'rotate' && motion.wind === true) || kinetic?.windDriven)) {
      tags.add('windmill');
      tags.add('wind_driven');
      const axis = motion.axis ?? kinetic?.axis;
      if (Array.isArray(axis) && axis.length === 3 && axis.every(isFiniteNumber)) {
        values.axisX = cleanZero(axis[0]);
        values.axisY = cleanZero(axis[1]);
        values.axisZ = cleanZero(axis[2]);
      }
    }
  }

  return subject({
    worldId,
    kind: 'port',
    id,
    tags: Array.from(tags),
    values,
  });
}

function buildActorSubjectRecord(worldId, record) {
  const { id, entity, unit, resident, species, isParty, isNpc } = record;
  const tags = new Set(['actor']);
  if (isParty) tags.add('party');
  if (isNpc) tags.add('npc');
  if (unit?.faction === 'hostile') tags.add('hostile');
  if (unit?.isStealth === true || entity?.mesh?.visible === false) tags.add('hidden');
  if (unit?.hp <= 0 || unit?.alive === false) tags.add('dead');
  const circadian = unit?.circadian ?? entity?.circadian;
  if (circadian === 'diurnal' || circadian === 'nocturnal' || circadian === 'crepuscular') {
    tags.add(circadian);
  }
  const extraTags = unit?.tags ?? entity?.tags;
  if (Array.isArray(extraTags)) {
    for (let i = 0; i < extraTags.length; i += 1) {
      if (isNonEmptyTrimmed(extraTags[i])) tags.add(extraTags[i]);
    }
  }

  const values = {};
  const intelligence = firstFiniteNumber(
    unit?.int,
    unit?.abilities?.INT,
    unit?.stats?.intelligence,
    unit?.stats?.int,
    resident?.abilities?.INT,
    resident?.stats?.intelligence,
    resident?.stats?.int,
    entity?.abilities?.INT,
    entity?.stats?.intelligence,
    entity?.stats?.int,
  );
  const boldness = firstFiniteNumber(
    resident?.stats?.boldness,
    resident?.stats?.courage,
    unit?.boldness,
    unit?.stats?.boldness,
    unit?.stats?.courage,
    entity?.boldness,
    entity?.stats?.boldness,
    entity?.stats?.courage,
    entity?.courage,
  );
  const hunger = firstFiniteNumber(
    resident?.stats?.hunger,
    unit?.hunger,
    unit?.stats?.hunger,
    entity?.hunger,
    entity?.stats?.hunger,
  );
  const morale = firstFiniteNumber(
    resident?.stats?.morale,
    unit?.morale,
    unit?.stats?.morale,
    entity?.morale,
    entity?.stats?.morale,
  );
  const sociability = firstFiniteNumber(
    resident?.stats?.sociability,
    unit?.sociability,
    unit?.stats?.sociability,
    entity?.sociability,
    entity?.stats?.sociability,
  );
  if (intelligence !== undefined) values.intelligence = intelligence;
  if (boldness !== undefined) values.boldness = boldness;
  if (hunger !== undefined) values.hunger = hunger;
  if (morale !== undefined) values.morale = morale;
  if (sociability !== undefined) values.sociability = sociability;
  if (isFiniteNumber(unit?.moveSpeedMeters)) values.moveSpeedMeters = cleanZero(unit.moveSpeedMeters);
  if (entity?.mesh?.visible === false) values.visible = 0;

  const temperamentTag = firstNonEmptyTrimmed(
    resident?.preferences?.temperamentTag,
    entity?.preferences?.temperamentTag,
    unit?.temperamentTag,
    entity?.temperamentTag,
  );
  const professionId = firstNonEmptyTrimmed(
    resident?.professionId,
    entity?.professionId,
    unit?.professionId,
  );
  const family = buildFamilyDescriptor(species, unit, entity);

  const base = {
    worldId,
    kind: 'actor',
    id,
    tags: Array.from(tags),
    values,
  };
  if (temperamentTag !== undefined) base.temperamentTag = temperamentTag;
  if (professionId !== undefined) base.professionId = professionId;
  if (family !== null) base.family = family;

  return decisionSelf({ base });
}

function readCellEntry(game, id, extraCells) {
  const maps = [extraCells, game?.worldPorts?.cells];
  for (let i = 0; i < maps.length; i += 1) {
    const map = maps[i];
    if (map && typeof map.get === 'function') {
      const cell = map.get(id);
      if (cell) return cell;
    }
  }
  return null;
}

function parseOptions(raw) {
  if (raw === undefined || raw === null) return {};
  if (!isPlainRecord(raw)) throw new TypeError('createWorldSystemPorts: options must be a plain object');
  const keys = Reflect.ownKeys(raw);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k) || !OPTIONS_ALLOWED_KEYS.has(k)) {
      throw new TypeError(`createWorldSystemPorts: invalid option "${String(k)}"`);
    }
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      throw new TypeError(`createWorldSystemPorts: invalid option descriptor "${k}"`);
    }
    out[k] = desc.value;
  }
  return out;
}

/**
 * Reads non-persisted ephemeral status rows (`meal.warm`/`food.chilled` or
 * `combat.*`) for a single canonical subject key from live game services.
 * Never mutates game state or scans the whole world.
 *
 * @param {object} game
 * @param {string} key Canonical `subjectKey`.
 * @param {object} baseSubject Validated 4-key subject snapshot.
 * @param {object} frame Pure-JSON frame containing `worldId` and `gameSec`.
 * @param {object} [options] Optional `{ items, actors, thermalStatusFor }`.
 * @returns {ReadonlyArray<object>}
 */
export function readEphemeralRows(game, key, baseSubject, frame, options = {}) {
  if (!game || typeof game !== 'object' || game.disposed === true || !baseSubject || typeof key !== 'string') {
    return Object.freeze([]);
  }
  if (!isPlainRecord(frame)) return Object.freeze([]);
  const parsed = parseCanonicalSubjectKey(key);
  if (!parsed || parsed.kind !== baseSubject.kind) return Object.freeze([]);

  const frameWorld = readOwnDataField(frame, 'worldId');
  if (frameWorld.present && (!frameWorld.valid || frameWorld.value !== parsed.worldId)) {
    return Object.freeze([]);
  }
  const frameAuth = readOwnDataField(frame, 'authority');
  if (frameAuth.present && !frameAuth.valid) return Object.freeze([]);
  const frameAuthority = frameAuth.present ? frameAuth.value : null;

  const hasOpts = options !== null && typeof options === 'object';
  const optWorld = hasOpts ? readOwnDataField(options, 'worldId') : { present: false, valid: true, value: undefined };
  if (optWorld.present && optWorld.value !== undefined) {
    if (!optWorld.valid || optWorld.value !== parsed.worldId) return Object.freeze([]);
  } else if (isNonEmptyTrimmed(game.activeWorldId) && game.activeWorldId !== parsed.worldId) {
    return Object.freeze([]);
  } else if (!isNonEmptyTrimmed(game.activeWorldId) && isNonEmptyTrimmed(game.worldId) && game.worldId !== parsed.worldId) {
    return Object.freeze([]);
  }

  if (parsed.kind === 'actor') {
    const authority = resolveGameAuthority(game);
    if (authority === 'guest' || frameAuthority === 'guest') {
      return Object.freeze([]);
    }
    if (frameAuthority !== null && frameAuthority !== 'solo' && frameAuthority !== 'host') {
      return Object.freeze([]);
    }
    if (authority === 'host') {
      if (frameAuthority === 'solo') return Object.freeze([]);
      const session = game.multiplayerRuntime.session;
      if (typeof session?.readRaidCombatRows !== 'function') return Object.freeze([]);
      const scopeField = hasOpts
        ? readOwnDataField(options, 'raidScope')
        : { present: false, valid: true, value: undefined };
      if (scopeField.present && !scopeField.valid) return Object.freeze([]);
      const scope = scopeField.present ? scopeField.value : undefined;
      const rows = session.readRaidCombatRows(parsed.id, frame, scope);
      return Array.isArray(rows) ? rows : Object.freeze([]);
    }
    const rec = findActorRecord(game, parsed.id, hasOpts ? options.actors : undefined, parsed.worldId);
    const unit = rec?.unit;
    if (!unit) return Object.freeze([]);
    const conditionState = game.unifiedWorld?.battle?.conditionState ?? null;
    const rows = combatRows(unit, conditionState, frame);
    return Array.isArray(rows) ? rows : Object.freeze([]);
  }

  if (parsed.kind === 'item') {
    let status = null;
    if (typeof options?.thermalStatusFor === 'function') {
      status = options.thermalStatusFor(parsed.id) ?? null;
    } else if (typeof game.worldPorts?.thermalStatusFor === 'function') {
      status = game.worldPorts.thermalStatusFor(parsed.id) ?? null;
    } else {
      const scratch = new Vector3();
      const scratchOrigin = new Vector3();
      const rec = findItemRecord(game, parsed.id, hasOpts ? options.items : undefined, scratch, scratchOrigin);
      status = rec?.thermalStatus ?? null;
    }
    if (!status) return Object.freeze([]);
    const rows = mealRows(baseSubject, status, frame);
    return Array.isArray(rows) ? rows : Object.freeze([]);
  }

  return Object.freeze([]);
}

/**
 * Creates the four live world system ports `{ subjects, neighbors, environment, request }`
 * backed by `game`'s existing spatial indexes and authoritative domain services.
 *
 * @param {object} game Active game/session host object.
 * @param {object} [rawOptions] Optional trusted runtime overrides and cell/item maps.
 * @returns {Readonly<{
 *   subjects: (key: string) => object | null,
 *   neighbors: (key: string) => ReadonlyArray<string>,
 *   environment: (key: string) => object | null,
 *   request: (intent: object) => object
 * }>}
 */
export function createWorldSystemPorts(game, rawOptions) {
  if (!game || typeof game !== 'object') {
    throw new TypeError('createWorldSystemPorts requires a game object');
  }
  const opts = parseOptions(rawOptions);
  const neighborRadiusM =
    isFiniteNumber(opts.neighborRadiusM) && opts.neighborRadiusM > 0
      ? opts.neighborRadiusM
      : DEFAULT_NEIGHBOR_RADIUS_M;
  const maxNeighbors =
    Number.isSafeInteger(opts.maxNeighbors) && opts.maxNeighbors > 0
      ? opts.maxNeighbors
      : DEFAULT_MAX_NEIGHBORS;
  const verticalToleranceM =
    isFiniteNumber(opts.verticalToleranceM) && opts.verticalToleranceM > 0
      ? opts.verticalToleranceM
      : DEFAULT_VERTICAL_TOLERANCE_M;

  const climateCache = new Map();
  const scratchVec = new Vector3();
  const scratchOrigin = new Vector3();

  function currentWorldId() {
    return resolveGameWorldId(game, opts.worldId);
  }

  function hasDomainSight(from, to, domainId) {
    if (!from || !to) return false;
    const dist = Math.hypot(to.x - from.x, (to.y ?? 0) - (from.y ?? 0), to.z - from.z);
    if (dist <= 0.1) return true;
    const override = opts.visible ?? game.worldPorts?.visible;
    if (typeof override === 'function') {
      const res = override(from, to, domainId);
      if (typeof res === 'boolean') return res;
    }
    if (game.spatialWorld && !game.spatialWorld._disposed && typeof game.spatialWorld.hasLineOfSight === 'function') {
      const a = { x: from.x, y: (from.y ?? 0) + LOS_RAISE_M, z: from.z };
      const b = { x: to.x, y: (to.y ?? 0) + LOS_RAISE_M, z: to.z };
      return game.spatialWorld.hasLineOfSight(a, b, { domainId }) === true;
    }
    return worldSight(game, from, to, override) === true;
  }

  function readLandformClimate(x, z) {
    const graph = game.worldDirector?.macroGraph ?? game.macroGraph;
    if (!graph) return undefined;
    const cacheKey = `${cleanZero(x)},${cleanZero(z)}`;
    if (climateCache.has(cacheKey)) {
      const cached = climateCache.get(cacheKey);
      climateCache.delete(cacheKey);
      climateCache.set(cacheKey, cached);
      return cached;
    }
    let raw;
    if (typeof graph.getMacroLandformDetailAt === 'function') {
      raw = graph.getMacroLandformDetailAt(x, z)?.temperature;
    } else if (typeof graph.sampleMacro === 'function') {
      raw = graph.sampleMacro(x, z)?.temperature;
    }
    const normalized = isFiniteNumber(raw) ? cleanZero(raw) : undefined;
    if (climateCache.size >= MAX_CLIMATE_CACHE_ENTRIES) {
      climateCache.delete(climateCache.keys().next().value);
    }
    climateCache.set(cacheKey, normalized);
    return normalized;
  }

  function locateSubject(key) {
    const parsed = parseCanonicalSubjectKey(key);
    const worldId = currentWorldId();
    if (!parsed || parsed.worldId !== worldId) return null;
    const { kind, id } = parsed;

    if (kind === 'actor') {
      const rec = findActorRecord(game, id, opts.actors, worldId);
      if (!rec) return null;
      const pos = plainPoint(rec.entity?.mesh?.position ?? rec.unit?.position);
      const domainId = Number.isInteger(rec.entity?.domainId)
        ? rec.entity.domainId
        : Number.isInteger(rec.unit?.domainId)
          ? rec.unit.domainId
          : SpatialDomainId.OVERWORLD;
      const floorId = Number.isInteger(rec.entity?.floorId)
        ? rec.entity.floorId
        : Number.isInteger(rec.unit?.floorId)
          ? rec.unit.floorId
          : 0;
      return { key, worldId, kind, id, position: pos, domainId, floorId, record: rec };
    }

    if (kind === 'port') {
      const pair = parsePortIdPair(id);
      if (!pair) return null;
      const atomic = game.atomicWorld;
      if (!atomic || atomic.disposed || !(atomic.hosts instanceof Map)) return null;
      const host = atomic.hosts.get(pair.hostId)?.host;
      if (!host) return null;
      let spec;
      try {
        spec = readAtomicSpec(host.entry);
      } catch {
        return null;
      }
      const port = spec?.ports?.find((p) => p.id === pair.portId);
      if (!port) return null;
      if (port.node !== undefined && host.root?.isObject3D && !host.root.getObjectByName(port.node)) {
        return null;
      }
      const pos = readPortPosition(atomic, host, port, scratchVec, scratchOrigin);
      return {
        key,
        worldId,
        kind,
        id,
        position: pos,
        domainId: resolveHostDomainId(host),
        floorId: resolveHostFloorId(atomic, host, port),
        host,
        port,
      };
    }

    if (kind === 'site') {
      const local = parseSiteLocalId(id);
      const plants = game.atomicWorld?.plants;
      if (plants && !plants.disposed) {
        const row = local ? plants.rows?.get?.(local.siteId) : null;
        if (row) {
          const subj = plants.rowSubject(row, { worldId });
          if (subj && subj.ok !== false && subj.key === key) {
            return {
              key,
              worldId,
              kind,
              id,
              position: plainPoint(row.plant?.fit?.at),
              domainId: Number.isInteger(plants.domainId) ? plants.domainId : SpatialDomainId.OVERWORLD,
              floorId: Number.isInteger(plants.floorId) ? plants.floorId : 0,
              subject: subj,
            };
          }
        }
        const subj = plants.subjectFor?.(key, { worldId });
        if (subj && subj.ok !== false && subj.key === key) {
          const fallbackRow = local ? plants.rows?.get?.(local.siteId) : null;
          return {
            key,
            worldId,
            kind,
            id,
            position: plainPoint(fallbackRow?.plant?.fit?.at),
            domainId: local?.domainId ?? SpatialDomainId.OVERWORLD,
            floorId: local?.floorId ?? 0,
            subject: subj,
          };
        }
      }
      const wild = game.unifiedWorld?.wild;
      if (wild && !wild.disposed) {
        const site = local ? wild.sites?.get?.(local.siteId) : null;
        if (site?.subject?.key === key) {
          return {
            key,
            worldId,
            kind,
            id,
            position: plainPoint(site.center),
            domainId: local?.domainId ?? SpatialDomainId.OVERWORLD,
            floorId: local?.floorId ?? 0,
            subject: site.subject,
          };
        }
        const subj = wild.subjectFor?.(key, { worldId });
        if (subj && subj.ok !== false && subj.key === key) {
          return {
            key,
            worldId,
            kind,
            id,
            position: null,
            domainId: local?.domainId ?? SpatialDomainId.OVERWORLD,
            floorId: local?.floorId ?? 0,
            subject: subj,
          };
        }
      }
      return null;
    }

    if (kind === 'item') {
      const rec = findItemRecord(game, id, opts.items, scratchVec, scratchOrigin);
      if (!rec) return null;
      return {
        key,
        worldId,
        kind,
        id,
        position: rec.position,
        domainId: rec.domainId,
        floorId: rec.floorId,
        record: rec,
      };
    }

    if (kind === 'cell') {
      const cell = readCellEntry(game, id, opts.cells);
      if (!cell || cell.loaded === false) return null;
      return {
        key,
        worldId,
        kind,
        id,
        position: plainPoint(cell.position),
        domainId: Number.isInteger(cell.domainId) ? cell.domainId : SpatialDomainId.OVERWORLD,
        floorId: Number.isInteger(cell.floorId) ? cell.floorId : 0,
        cell,
      };
    }

    return null;
  }

  function subjects(key) {
    if (game.disposed) return null;
    const loc = locateSubject(key);
    if (!loc) return null;
    if (loc.kind === 'actor') {
      const res = buildActorSubjectRecord(loc.worldId, loc.record);
      return res?.ok === false ? null : res;
    }
    if (loc.kind === 'port') {
      const simMs = game.unifiedWorld?.simMs ?? game.pendingUnifiedWorld?.simMs ?? 0;
      const res = buildPortSubject(loc.worldId, loc.key, loc.id, game.atomicWorld, loc.host, loc.port, simMs);
      return res?.ok === false ? null : res;
    }
    if (loc.kind === 'site') {
      return loc.subject ?? null;
    }
    if (loc.kind === 'item') {
      const tags = new Set(['item']);
      for (let i = 0; i < loc.record.tags.length; i += 1) {
        if (isNonEmptyTrimmed(loc.record.tags[i])) tags.add(loc.record.tags[i]);
      }
      if (loc.record.thermalStatus) tags.add('food');
      const values = {};
      if (isPlainRecord(loc.record.entry?.values)) {
        for (const [vk, vv] of Object.entries(loc.record.entry.values)) {
          if (isNonEmptyTrimmed(vk) && !DANGEROUS_KEYS.has(vk) && isFiniteNumber(vv)) {
            values[vk] = cleanZero(vv);
          }
        }
      }
      const res = subject({
        worldId: loc.worldId,
        kind: 'item',
        id: loc.id,
        tags: Array.from(tags),
        values,
      });
      return res?.ok === false ? null : res;
    }
    if (loc.kind === 'cell') {
      const tags = Array.isArray(loc.cell.tags) ? loc.cell.tags.filter(isNonEmptyTrimmed) : [];
      const values = {};
      if (isPlainRecord(loc.cell.values)) {
        for (const [vk, vv] of Object.entries(loc.cell.values)) {
          if (isNonEmptyTrimmed(vk) && !DANGEROUS_KEYS.has(vk) && isFiniteNumber(vv)) {
            values[vk] = cleanZero(vv);
          }
        }
      }
      const res = subject({
        worldId: loc.worldId,
        kind: 'cell',
        id: loc.id,
        tags,
        values,
      });
      return res?.ok === false ? null : res;
    }
    return null;
  }

  function neighbors(key) {
    if (game.disposed) return Object.freeze([]);
    const origin = locateSubject(key);
    if (!origin || !origin.position) return Object.freeze([]);

    const worldId = origin.worldId;
    const pos = origin.position;
    const candidateKeys = new Set();

    const maybeAdd = (candKey, candPos, candDomain, candFloor) => {
      if (typeof candKey !== 'string' || candKey === key || candidateKeys.has(candKey)) return;
      if (candDomain !== origin.domainId) return;
      if (candFloor !== origin.floorId) return;
      if (!candPos) return;
      const dx = candPos.x - pos.x;
      const dy = candPos.y - pos.y;
      const dz = candPos.z - pos.z;
      if (Math.abs(dy) > verticalToleranceM) return;
      if (Math.hypot(dx, dy, dz) > neighborRadiusM) return;
      if (!hasDomainSight(pos, candPos, origin.domainId)) return;
      candidateKeys.add(candKey);
    };

    // 1. Query existing spatial broadphase index first.
    if (game.spatialWorld && !game.spatialWorld._disposed && typeof game.spatialWorld.queryCollidersInAabb === 'function') {
      const bounds = {
        min: { x: pos.x - neighborRadiusM, y: pos.y - verticalToleranceM, z: pos.z - neighborRadiusM },
        max: { x: pos.x + neighborRadiusM, y: pos.y + verticalToleranceM, z: pos.z + neighborRadiusM },
      };
      const cols = game.spatialWorld.queryCollidersInAabb(bounds, {
        domainId: origin.domainId,
        includeTriggers: true,
      });
      for (let i = 0; i < cols.length; i += 1) {
        const col = cols[i];
        if (!col) continue;
        if (typeof col.subjectKey === 'string') {
          const loc = locateSubject(col.subjectKey);
          if (loc) maybeAdd(loc.key, loc.position, loc.domainId, loc.floorId);
        } else if (typeof col.ownerId === 'string') {
          const host = game.atomicWorld?.hosts?.get?.(col.ownerId)?.host;
          if (host) {
            let spec;
            try {
              spec = readAtomicSpec(host.entry);
            } catch {
              spec = null;
            }
            if (spec?.ports) {
              for (let p = 0; p < spec.ports.length; p += 1) {
                const port = spec.ports[p];
                const pk = subjectKey({ worldId, kind: 'port', id: JSON.stringify([host.id, port.id]) });
                if (typeof pk !== 'string') continue;
                const pPos = readPortPosition(game.atomicWorld, host, port, scratchVec, scratchOrigin);
                maybeAdd(pk, pPos, resolveHostDomainId(host), resolveHostFloorId(game.atomicWorld, host, port));
              }
            }
          }
        }
      }
    }

    // 2. Loaded atomic hosts & ports (already scoped to active interior/exterior).
    const atomic = game.atomicWorld;
    if (atomic && !atomic.disposed && atomic.hosts instanceof Map) {
      for (const [hostId, { host }] of atomic.hosts.entries()) {
        if (!host?.root?.isObject3D || host.root.visible === false) continue;
        const hDomain = resolveHostDomainId(host);
        if (hDomain !== origin.domainId) continue;
        let spec;
        try {
          spec = readAtomicSpec(host.entry);
        } catch {
          continue;
        }
        if (!spec?.ports) continue;
        for (let p = 0; p < spec.ports.length; p += 1) {
          const port = spec.ports[p];
          if (port.node !== undefined && !host.root.getObjectByName(port.node)) continue;
          const pk = subjectKey({ worldId, kind: 'port', id: JSON.stringify([hostId, port.id]) });
          if (typeof pk !== 'string') continue;
          const pPos = readPortPosition(atomic, host, port, scratchVec, scratchOrigin);
          maybeAdd(pk, pPos, hDomain, resolveHostFloorId(atomic, host, port));
        }
      }
    }

    // 3. Bounded live actors (party <= 4, visible residents <= 65m, active wild entities).
    if (Array.isArray(game.party)) {
      for (let i = 0; i < game.party.length; i += 1) {
        const u = game.party[i];
        const aid = u?.actorId ?? u?.id;
        if (!isNonEmptyTrimmed(aid)) continue;
        const ak = subjectKey({ worldId, kind: 'actor', id: aid });
        maybeAdd(ak, plainPoint(u.position), u.domainId ?? SpatialDomainId.OVERWORLD, u.floorId ?? 0);
      }
    }
    const visResidents = game.unifiedWorld?.residents?.visible;
    if (visResidents instanceof Map) {
      for (const [aid, ent] of visResidents.entries()) {
        if (!ent || ent.removed === true) continue;
        const ak = subjectKey({ worldId, kind: 'actor', id: aid });
        maybeAdd(ak, plainPoint(ent.mesh?.position ?? ent.unit?.position), ent.domainId ?? SpatialDomainId.OVERWORLD, ent.floorId ?? 0);
      }
    }
    const wildEntities = game.unifiedWorld?.wild?.entities;
    if (wildEntities instanceof Map) {
      for (const [aid, ent] of wildEntities.entries()) {
        if (!ent || ent.removed === true) continue;
        const ak = subjectKey({ worldId, kind: 'actor', id: aid });
        maybeAdd(ak, plainPoint(ent.mesh?.position ?? ent.unit?.position), ent.domainId ?? SpatialDomainId.OVERWORLD, ent.floorId ?? 0);
      }
    }

    if (opts.actors instanceof Map) {
      for (const [aid, custom] of opts.actors.entries()) {
        if (!custom || custom.removed === true || !isNonEmptyTrimmed(aid)) continue;
        const ak = subjectKey({ worldId, kind: 'actor', id: aid });
        maybeAdd(
          ak,
          plainPoint(custom.mesh?.position ?? custom.unit?.position ?? custom.position),
          custom.domainId ?? SpatialDomainId.OVERWORLD,
          custom.floorId ?? 0
        );
      }
    }
    // 4. Plant sites via local chunk buckets (never scans unloaded world regions).
    const plants = atomic?.plants;
    if (
      plants &&
      !plants.disposed &&
      plants.regions instanceof Map &&
      plants.regions.size > 0 &&
      typeof plants.rowSubject === 'function'
    ) {
      const pDomain = Number.isInteger(plants.domainId) ? plants.domainId : SpatialDomainId.OVERWORLD;
      const pFloor = Number.isInteger(plants.floorId) ? plants.floorId : 0;
      if (pDomain === origin.domainId && pFloor === origin.floorId) {
        const cx = Math.floor(pos.x / CHUNK_SIZE_M);
        const cz = Math.floor(pos.z / CHUNK_SIZE_M);
        const span = Math.max(1, Math.ceil(neighborRadiusM / CHUNK_SIZE_M));
        const liveRows = plants.rows instanceof Map ? plants.rows : null;
        for (let dx = -span; dx <= span; dx += 1) {
          for (let dz = -span; dz <= span; dz += 1) {
            const bucket = plants.regions.get(`${cx + dx},${cz + dz}`);
            if (!bucket || typeof bucket !== 'object') continue;
            const hasRows = Array.isArray(bucket.rows);
            const entries = hasRows
              ? bucket.rows
              : bucket instanceof Set || Array.isArray(bucket)
                ? bucket
                : bucket.ids instanceof Set || Array.isArray(bucket.ids)
                  ? bucket.ids
                  : null;
            if (!entries) continue;
            for (const entry of entries) {
              const fromId = !hasRows && typeof entry === 'string';
              const row = fromId ? plants.rows?.get?.(entry) : entry;
              if (!row || typeof row !== 'object' || !row.plant || row.visible === false) continue;
              if (!fromId && liveRows && typeof row.plant.id === 'string' && liveRows.get(row.plant.id) !== row) {
                continue;
              }
              const rPos = plainPoint(row.plant.fit?.at);
              if (!rPos || Math.hypot(rPos.x - pos.x, rPos.z - pos.z) > neighborRadiusM) continue;
              const subj = plants.rowSubject(row, { worldId });
              if (subj && subj.ok !== false) maybeAdd(subj.key, rPos, pDomain, pFloor);
            }
          }
        }
      }
    }

    // 5. Loaded registered surface cells (supports indexed queryNear or bounded Map iteration).
    const cellMaps = opts.cells === game.worldPorts?.cells ? [opts.cells] : [opts.cells, game.worldPorts?.cells];
    for (let i = 0; i < cellMaps.length; i += 1) {
      const cells = cellMaps[i];
      if (!cells) continue;
      const iterable =
        typeof cells.queryNear === 'function'
          ? cells.queryNear(pos, neighborRadiusM, origin.domainId, origin.floorId)
          : cells instanceof Map
            ? cells.values()
            : null;
      if (!iterable) continue;
      for (const cell of iterable) {
        if (!cell || cell.loaded === false || !isNonEmptyTrimmed(cell.id)) continue;
        const ck = subjectKey({ worldId, kind: 'cell', id: cell.id });
        maybeAdd(ck, plainPoint(cell.position), cell.domainId ?? SpatialDomainId.OVERWORLD, cell.floorId ?? 0);
      }
    }

    // 6. Registered positioned world items (e.g. plated dishes).
    const itemMaps = opts.items === game.worldPorts?.items ? [opts.items] : [opts.items, game.worldPorts?.items];
    for (let i = 0; i < itemMaps.length; i += 1) {
      const items = itemMaps[i];
      if (!items || typeof items.entries !== 'function') continue;
      for (const [iid, item] of items.entries()) {
        if (!item || item.removed === true || !isNonEmptyTrimmed(iid)) continue;
        const ik = subjectKey({ worldId, kind: 'item', id: iid });
        maybeAdd(ik, plainPoint(item.position), item.domainId ?? SpatialDomainId.OVERWORLD, item.floorId ?? 0);
      }
    }

    const sorted = Array.from(candidateKeys).sort(compareCodePoint);
    return Object.freeze(sorted.length > maxNeighbors ? sorted.slice(0, maxNeighbors) : sorted);
  }

  function environment(key) {
    if (game.disposed) return null;
    const loc = locateSubject(key);
    if (!loc || !loc.position) return null;
    const pos = loc.position;

    const climate01 = readLandformClimate(pos.x, pos.z);
    const rawHour =
      typeof game.worldClock?.getHourOfDayFloat === 'function'
        ? game.worldClock.getHourOfDayFloat()
        : typeof game._resolveAuthoritativeHourOfDay === 'function'
          ? game._resolveAuthoritativeHourOfDay()
          : undefined;
    const hour = isFiniteNumber(rawHour) ? cleanZero(rawHour) : undefined;

    let weather;
    if (typeof opts.weather === 'function') weather = opts.weather(pos, loc);
    else if (typeof game.worldPorts?.weather === 'function') weather = game.worldPorts.weather(pos, loc);
    else if (typeof game._getActiveV18WeatherId === 'function') weather = game._getActiveV18WeatherId();
    else if (typeof game.weather === 'string') weather = game.weather;

    let shelter = 0;
    const shelterFn = opts.shelterAt ?? game.worldPorts?.shelterAt;
    if (typeof shelterFn === 'function') {
      const s = shelterFn(pos, loc);
      shelter = isFiniteNumber(s) ? s : 0;
    } else if (
      loc.domainId === SpatialDomainId.INTERIOR_INSTANCE ||
      loc.domainId === SpatialDomainId.SUBTERRANEAN
    ) {
      shelter = 1;
    } else if (game.spatialWorld && !game.spatialWorld._disposed && typeof game.spatialWorld.querySupport === 'function') {
      const hit = game.spatialWorld.querySupport({
        x: pos.x,
        z: pos.z,
        feetY: pos.y,
        domainId: loc.domainId,
        currentFloorId: loc.floorId,
      });
      if (hit && (((hit.flags ?? hit.surfaceFlags ?? 0) & SurfaceFlags.INDOOR) !== 0)) shelter = 1;
    }

    let wind = { x: 0, z: 0 };
    const windFn = opts.windAt ?? game.worldPorts?.windAt;
    if (typeof windFn === 'function') {
      const w = windFn(pos, loc);
      if (w && isFiniteNumber(w.x) && isFiniteNumber(w.z)) {
        wind = { x: cleanZero(w.x), z: cleanZero(w.z) };
      }
    } else if (game.wind && isFiniteNumber(game.wind.x) && isFiniteNumber(game.wind.z)) {
      wind = { x: cleanZero(game.wind.x), z: cleanZero(game.wind.z) };
    }

    const heatSources = [];
    const seenHeatKeys = new Set();
    const atomic = game.atomicWorld;
    if (atomic && !atomic.disposed && !atomic.client) {
      const frame = buildCurrentFrame(game, loc.worldId);
      const inputs = facilityInputs(atomic, frame, {
        domainId: loc.domainId,
        floorId: loc.floorId,
        fromPosition: pos,
        lineOfSight: (a, b) => hasDomainSight(a, b, loc.domainId),
      });
      if (inputs && inputs.ok !== false) {
        for (let i = 0; i < inputs.heatSources.length; i += 1) {
          const hs = inputs.heatSources[i];
          if (!seenHeatKeys.has(hs.key)) {
            seenHeatKeys.add(hs.key);
            heatSources.push(hs);
          }
        }
      }
    }
    const extraHeatFn = opts.extraHeatSources ?? game.worldPorts?.extraHeatSources;
    if (typeof extraHeatFn === 'function') {
      const extra = extraHeatFn(pos, loc);
      if (Array.isArray(extra)) {
        for (let i = 0; i < extra.length; i += 1) {
          const hs = extra[i];
          if (
            !hs ||
            !isNonEmptyTrimmed(hs.key) ||
            seenHeatKeys.has(hs.key) ||
            !hs.position ||
            !isFiniteNumber(hs.radiusM) ||
            hs.radiusM < 0 ||
            !isFiniteNumber(hs.deltaC)
          ) {
            continue;
          }
          const hp = plainPoint(hs.position);
          if (!hp) continue;
          seenHeatKeys.add(hs.key);
          heatSources.push(
            Object.freeze({
              key: hs.key,
              position: Object.freeze(hp),
              radiusM: cleanZero(hs.radiusM),
              deltaC: cleanZero(hs.deltaC),
            })
          );
        }
      }
    }

    const sampleInput = { position: pos, shelter, wind, heatSources };
    if (climate01 !== undefined) sampleInput.climate01 = climate01;
    if (hour !== undefined) sampleInput.hour = hour;
    if (typeof weather === 'string') sampleInput.weather = weather;

    const sample = sampleEnvironment(sampleInput);
    return sample?.ok === false ? null : sample;
  }

  function request(intent) {
    if (game.disposed) return fail('disposed');
    if (!isPlainRecord(intent)) return fail('invalid_intent');
    if (resolveGameAuthority(game) === 'guest') return fail('guest_read_only');

    const worldId = currentWorldId();
    const frame = buildCurrentFrame(game, worldId);
    const parsedTarget = typeof intent.targetKey === 'string' ? parseCanonicalSubjectKey(intent.targetKey) : null;
    const isFacility =
      hasOwn(intent, 'hostId') ||
      hasOwn(intent, 'portId') ||
      hasOwn(intent, 'portKind') ||
      parsedTarget?.kind === 'port';

    if (isFacility) {
      if (!game.atomicWorld || game.atomicWorld.disposed) return fail('unavailable');
      const actor =
        intent.actorId === null
          ? null
          : typeof intent.actorId === 'string'
            ? intent.actorId
            : null;
      return requestFacility(game.atomicWorld, actor, intent, { frame });
    }

    const fallbackRequest = opts.request ?? game.worldPorts?.request;
    if (typeof fallbackRequest === 'function') {
      return fallbackRequest(intent, { frame });
    }
    return fail('unsupported_intent');
  }

  return Object.freeze({ subjects, neighbors, environment, request });
}
