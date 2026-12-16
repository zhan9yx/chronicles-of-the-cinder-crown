import { readFrame, subject, subjectKey, worldFact } from '../domain/world/WorldContext.js';
import { createAmbientTemperature } from '../world/AmbientTemperature.js';
import { sampleEnvironment } from '../world/EnvironmentSample.js';
import { SpatialDomainId, SurfaceFlags } from '../physics/SurfaceTypes.js';
import { lookupSurface } from '../rules/expansions/SurfaceRules.js';
import { createWorldSystems } from './WorldSystems.js';
import { createWorldSystemPorts, readEphemeralRows } from './WorldSystemPorts.js';
import { consequencePorts, createConsequences } from './WorldConsequences.js';
import { attachWorldConsequences, attachWorldSystems } from './SessionServices.js';
import { facilityInputs } from './FacilityInputs.js';
import { worldSight } from './WorldSight.js';

const fail = reason => ({ ok: false, reason });
const roomOf = g => g.multiplayerRuntime?.session?.roomId ? g.multiplayerRuntime.session : null;
const roleOf = room => !room ? 'solo' : room.role === 'host' ? 'host' : 'guest';
const actorKey = (worldId, id) => subjectKey({ worldId, kind: 'actor', id });
const disabled = ports => ports.worldSystems === false || ports.worldSystems?.enabled === false;

function wind(g) {
  const calendar = g.weather3d?.calendar ?? g.seasonWeather3d?.calendar;
  const dir = calendar?.getWindDirection?.();
  const speed = calendar?.getWindSpeedMps?.();
  return dir && Number.isFinite(speed) ? { x: dir.x * speed, z: dir.z * speed } : g.wind ?? { x: 0, z: 0 };
}

function shelter(g, p, location) {
  const { domainId, floorId } = location;
  if (domainId === SpatialDomainId.INTERIOR_INSTANCE || domainId === SpatialDomainId.SUBTERRANEAN) return 1;
  const hit = g.spatialWorld?.querySupport?.({ x: p.x, feetY: p.y, z: p.z, domainId, currentFloorId: floorId });
  return ((hit?.flags ?? hit?.surfaceFlags ?? 0) & SurfaceFlags.INDOOR) ? 1 : 0;
}

function heatVisible(g, a, b, domainId) {
  const visible = g.worldPorts?.worldSystemPorts?.visible ?? g.worldPorts?.visible;
  const override = visible?.(a, b, domainId);
  if (typeof override === 'boolean') return override;
  if (!g.spatialWorld?.hasLineOfSight) return worldSight(g, a, b, null);
  const raised = p => ({ x: p.x, y: p.y + 1.25, z: p.z });
  return g.spatialWorld.hasLineOfSight(raised(a), raised(b), { domainId });
}

// Plated food has coordinates, but need not be a mounted inventory subject.
export function directorWorldOptions(g) {
  const location = () => ({
    domainId: g.party?.[0]?.domainId ?? SpatialDomainId.OVERWORLD,
    floorId: g.party?.[0]?.floorId ?? 0,
  });
  const streaming = g.worldPorts?.streaming;
  const options = { streaming: streaming?.enabled === true && !g._isHeadless && !g.renderer3d?.isSoftwareRenderer
    ? streaming : { enabled: false } };
  if (disabled(g.worldPorts ?? {})) return options;
  options.ambientCAt = createAmbientTemperature({
    macroGraph: g.macroWorldGraph ?? g.macroGraph,
    hourOfDay: () => g.worldClock?.getHourOfDayFloat?.(),
    weather: () => g._getActiveV18WeatherId?.() ?? g.weather,
    windAt: p => (g.worldPorts?.worldSystemPorts?.windAt ?? g.worldPorts?.windAt)?.(p, location()) ?? wind(g),
    shelterAt: p => (g.worldPorts?.worldSystemPorts?.shelterAt ?? g.worldPorts?.shelterAt)?.(p, location())
      ?? shelter(g, p, location()),
    heatSourcesAt: p => {
      if (!g.atomicWorld || !g.worldBinding || roleOf(roomOf(g)) === 'guest') return [];
      const frame = g.worldBinding.frame();
      if (frame.ok === false) return [];
      const at = location();
      return facilityInputs(g.atomicWorld, { ...frame, paused: true }, {
        ...at, fromPosition: p, lineOfSight: (a, b) => heatVisible(g, a, b, at.domainId),
      }).heatSources ?? [];
    },
  });
  return options;
}

export function applyWeatherSurfaces(g) {
  if (roleOf(roomOf(g)) === 'guest') return false;
  const before = g.combat.surfaces;
  const after = before.filter(s => !lookupSurface({ surface: s.type, trigger: 'rain', context: 'weather' })?.remove);
  if (after.length === before.length) return false;
  g.combat.surfaces = after;
  return true;
}

// WireProtocol owns peer/region checks. Offer only the peer's own subject by
// default. Additional subjects require an explicit trusted visibility query.
export function roomWorldOptions(g, descriptor, owner) {
  const ports = g.worldPorts ?? {};
  if (disabled(ports)) return { worldEffects: false };
  const host = () => {
    const room = roomOf(g);
    if (room?.role !== 'host' || (owner && owner() !== room) || room.worldDescriptor?.worldId !== descriptor.worldId ||
        g.activeWorldId !== descriptor.worldId) return null;
    return room;
  };
  return {
    getWorldSystems: () => host() ? g.worldBinding?.ensure() ?? null : null,
    visibleSubjectKeys(peerId) {
      const room = host();
      if (!room) return [];
      if (ports.visibleSubjectKeys) return ports.visibleSubjectKeys(peerId);
      const member = room.getPeers().find(p => p.peerId === peerId && p.connected);
      return member ? [actorKey(descriptor.worldId, member.actorId)] : [];
    },
    onFact: fact => host() && g.worldBinding ? g.worldPorts.onFact(fact) : fail('not_host'),
    resolveContactTarget: ports.resolveContactTarget,
    conditionRules: ports.conditionRules,
  };
}

// Keep local durable slices parked while visiting another host. Rehydrate both
// or neither on a role change. A scene rebuild during restore owns neither slice.
function detach(g, park) {
  const systems = park && g.worldSystems?.snapshot();
  const consequences = park && g.worldConsequences?.snapshot();
  if (systems?.ok === false || consequences?.ok === false) throw Error('World state busy');
  attachWorldSystems(g, null);
  attachWorldConsequences(g, null);
  if (systems) g.pendingWorldSystems = systems;
  if (consequences) g.pendingWorldConsequences = consequences;
}

function attach(g, systems, consequences) {
  const stage = {
    activeWorldId: g.activeWorldId,
    pendingWorldSystems: g.pendingWorldSystems,
    pendingWorldConsequences: g.pendingWorldConsequences,
  };
  const first = attachWorldSystems(stage, systems);
  const second = first.ok && attachWorldConsequences(stage, consequences);
  if (!first.ok || !second.ok) {
    systems.dispose();
    consequences.dispose();
    throw Error('World binding rejected ' + (first.reason ?? second.reason));
  }
  g.worldSystems = systems;
  g.worldConsequences = consequences;
  g.pendingWorldSystems = g.pendingWorldConsequences = null;
}

// ResourceActions can commit a whole harvest. Keep its one receipt in the
// world queue and a stable claim per credited line in the consequence ledger.
function deliver(consequences, fact) {
  const { items, credited } = fact.payload;
  if (fact.type !== 'world.yield_collected' || !Array.isArray(items) || items.length < 2 || credited === false)
    return consequences.consume(fact);
  for (const [i, item] of items.entries()) {
    const result = consequences.consume({ ...fact, eventId: 'yield/' + JSON.stringify([fact.eventId, i]),
      payload: { ...fact.payload, items: [item], receiptEventId: fact.eventId, credited: true } });
    if (!result.ok) return result;
  }
  return { ok: true };
}

export function installWorldBinding(g) {
  g.worldBinding?.dispose();
  const base = g.worldPorts ?? {};
  if (disabled(base)) return null;
  const config = base.worldSystems ?? {};
  const windAt = base.worldSystemPorts?.windAt ?? base.windAt ?? (() => wind(g));
  const cooking = g.fishingCookingManager?.cooking;
  let disposed = false;
  let lastRainSample, lastResult, lastError, lastWindScan, boundRoom, unsubscribe;

  function frame(runtime = g.unifiedWorld ?? g.pendingUnifiedWorld) {
    if (disposed) return fail('disposed');
    return readFrame({
      worldId: g.activeWorldId, authority: roleOf(roomOf(g)), clock: g.worldClock,
      tick: runtime?.tickId ?? 0, simMs: runtime?.simMs ?? 0,
      round: g.combat?.round ?? 0,
      paused: runtime?.mode === 'ACTIVE_PAUSE' || (runtime?.paused?.() ?? g.worldClock?.isPaused?.() ?? false),
    });
  }

  function ensure() {
    if (disposed) return null;
    const room = roomOf(g), authority = roleOf(room);
    const worldId = g.activeWorldId;
    if (authority === 'guest' || !worldId || (room && room.worldDescriptor?.worldId !== worldId)) {
      if (g.worldSystems) detach(g, true);
      unsubscribe?.();
      boundRoom = unsubscribe = lastRainSample = null;
      return null;
    }
    if (g.worldSystems?.worldId === worldId && g.worldSystems.authority === authority &&
        !g.worldSystems.disposed && boundRoom === room)
      return g.worldSystems;
    if (g.worldSystems) detach(g, g.worldSystems.worldId === worldId);
    const peers = new Map();
    const adapter = { windAt, ...base.worldSystemPorts, worldId };
    // Only the scoped host frame supplies remote poses. Never copy private
    // inventories, interpolate client meshes or serialize a room per query.
    if (room && !adapter.actors) adapter.actors = peers;
    const ports = createWorldSystemPorts(g, adapter);
    const consequences = createConsequences(consequencePorts(g, {
      authorizeTrade: () => false, ...base.worldConsequences, worldId,
    }));
    const { definitions, consumptionRules, limits, publicTags, publicValueFields, regionOf, onCue } = config;
    const systems = createWorldSystems({
      worldId, authority, ...ports, definitions, consumptionRules, limits, publicTags, publicValueFields, regionOf, onCue,
      ephemeralRows: (key, sub, at) => readEphemeralRows(g, key, sub, at, adapter),
      onCommitted: fact => deliver(consequences, fact),
    });
    attach(g, systems, consequences);
    unsubscribe?.();
    boundRoom = room;
    unsubscribe = room?.onSyncFrame?.(update => {
      if (room !== roomOf(g) || room.role !== 'host' || !Array.isArray(update.peers)) return;
      peers.clear();
      for (const p of update.peers) {
        if (!p.position || p.peerId === room.localPeerId || g.party?.some(u => u.id === p.actorId)) continue;
        peers.set(p.actorId, { id: p.actorId, position: { ...p.position }, domainId: p.domainId,
          floorId: p.floorId, hp: p.hp, isParty: true });
      }
    });
    lastRainSample = null;
    return systems;
  }

  function accept(fact) {
    const systems = ensure();
    if (!systems) return fail(disposed ? 'disposed' : 'not_authority');
    const type = fact && Object.getOwnPropertyDescriptor(fact, 'type')?.value;
    if (type === 'trade.buy' || type === 'trade.sell') {
      const clean = worldFact(fact);
      if (clean.ok === false) return clean;
      try {
        if (base.worldConsequences?.authorizeTrade?.(clean, {}) !== true) return fail('unauthorized');
      } catch { return fail('unauthorized'); }
    }
    const result = systems.accept(fact);
    if (!result.ok) lastError = result.reason;
    return result;
  }

  function sink(listener) {
    return fact => {
      const result = accept(fact);
      if (result.ok && !result.duplicate && !result.idempotentReplay) {
        try { listener?.(fact); } catch (error) { lastError = error.message; }
      }
      return result;
    };
  }
  const onFact = sink(base.onFact);
  const emitAtomic = sink(base.atomic?.onFact ?? base.onFact);
  function atomicFact(fact) {
    // Port receipts describe the operation actor -> port. The yield itself
    // flows port -> actor and has already been added to the inventory.
    if (fact.type === 'world.yield_collected' && fact.actorId &&
        fact.sourceKey === actorKey(g.activeWorldId, fact.actorId)) {
      return emitAtomic({ ...fact, sourceKey: fact.targetKey, targetKey: fact.sourceKey });
    }
    const result = emitAtomic(fact);
    if (result.ok && !result.duplicate && fact.type === 'facility.changed' && fact.payload.verb === 'light') {
      lastRainSample = null;
      const at = frame();
      if (at.ok !== false) {
        const inputs = facilityInputs(g.atomicWorld, at);
        const heat = inputs.contacts?.find(c => c.targetKey === fact.targetKey && c.type === 'contact.heat');
        if (heat) accept({ ...heat, eventId: 'heat/' + fact.eventId });
      }
    }
    return result;
  }

  function factContext(receipt, { status }) {
    const at = frame();
    if (at.ok === false || at.authority === 'guest') return null;
    const { worldId } = at, { actorId, dishUid } = receipt;
    const food = subject({ worldId, kind: 'item', id: dishUid, tags: ['food'], values: {} });
    const actor = subject({ worldId, kind: 'actor', id: actorId, tags: [], values: {} });
    return { frame: at, food, actor, actorId, status };
  }

  function inspectActor(id) {
    if (disposed) return null;
    const room = roomOf(g);
    if (roleOf(room) === 'guest') {
      const view = room.worldEffectsView;
      if (!view || view.worldId !== room.worldDescriptor?.worldId) return null;
      return view.subjects.find(s => s.key === actorKey(view.worldId, id)) ?? null;
    }
    const systems = ensure();
    if (!systems) return null;
    const at = frame();
    if (at.ok === false) return null;
    const result = systems.inspect(actorKey(at.worldId, id), at);
    return result.ok === false ? null : result;
  }

  function travelEffect() {
    const room = roomOf(g);
    const hero = room?.localActorId ?? g.party?.[0]?.id;
    const actor = hero && inspectActor(hero);
    if (actor?.tags.includes('warmth')) return 'warmth';
    if (actor?.tags.includes('heat_relief')) return actor.values.heatExposure > 0 ? 'heat_relief' : false;
    // Only old local saves without serving receipts use the V10 fallback.
    return room ? false : null;
  }

  function sampleRain(at) {
    if (!g.atomicWorld?.hosts?.size || g.combat?.inCombat || g.unifiedWorld?.room?.active) return;
    const weather = g._getActiveV18WeatherId?.() ?? g.weather;
    if (lastRainSample?.second === at.gameSec && lastRainSample.weather === weather &&
        lastRainSample.world === g.atomicWorld) return;
    lastRainSample = { second: at.gameSec, weather, world: g.atomicWorld };
    // Precipitation does not depend on local heat. Avoid rescanning every
    // burning hearth for each individual rain probe.
    const opts = base.worldSystemPorts;
    const inputs = facilityInputs(g.atomicWorld, at, { environment(position, key, host) {
      const domainId = host.domainId ?? (!host.exterior && host.buildingId != null
        ? SpatialDomainId.INTERIOR_INSTANCE : SpatialDomainId.OVERWORLD);
      const loc = { key, domainId, floorId: host.floorId ?? 0, position, host };
      const weatherAt = opts?.weather ?? base.weather;
      return sampleEnvironment({ position, weather: typeof weatherAt === 'function' ? weatherAt(position, loc) : weather,
        shelter: (opts?.shelterAt ?? base.shelterAt)?.(position, loc) ?? shelter(g, position, loc) });
    } });
    if (inputs.ok === false) { lastError = inputs.reason; return; }
    for (const fact of inputs.contacts) if (fact.type === 'contact.water') accept(fact);
  }

  function step(runtime, active) {
    const systems = ensure();
    // The pack runtime already owns the update. Attach its sampling callback
    // to new rotors without executing another render or animation step.
    const bindings = g.worldDirector?.packWorldHydrator?.assetRuntime?.driver?.bindings;
    const second = g.worldClock?.getTotalGameSeconds?.();
    if (bindings && (lastWindScan?.bindings !== bindings || lastWindScan.size !== bindings.size ||
        lastWindScan.second !== second)) {
      lastWindScan = { bindings, size: bindings.size, second };
      for (const b of bindings) {
        if (b.wind === null && b.nodes.size && Array.from(b.nodes.values()).some(n => n.windDriven))
          b.setWind(windAt);
      }
    }
    if (!systems || !active) return;
    const at = frame(runtime);
    if (at.ok === false) { lastError = at.reason; return; }
    if (at.paused) return;
    sampleRain(at);
    lastResult = systems.advance(at);
    if (!lastResult.ok) lastError = lastResult.reason;
    else {
      if (lastResult.failedCommitted.length) lastError = lastResult.failedCommitted[0].reason;
      if (at.authority === 'host') roomOf(g)?.syncWorldEffects?.();
    }
  }

  const planner = typeof base.planner === 'function' ? base.planner : {
    ...base.planner,
    contextFor(id, tick) {
      const prior = base.planner?.contextFor?.(id, tick) ?? {};
      const projection = inspectActor(id);
      return projection?.subject ? { worldId: g.activeWorldId, self: projection.subject,
        environment: projection.environment, ...prior } : prior;
    },
  };
  const dining = {
    ...base.dining, onFact: sink(base.dining?.onFact ?? base.onFact), factContext,
    ambientCAt: (p, t) => base.dining?.ambientCAt?.(p, t) ?? g.worldDirector?.ambientCAt?.(p, t),
  };
  for (const key of ['resolve', 'authorize', 'positionOf', 'onServing', 'hasItem', 'hasRecipe', 'gameSeconds', 'lookupItem'])
    if (typeof base.dining?.[key] === 'function') dining[key] = base.dining[key].bind(base.dining);
  const merged = {
    ...base, planner, windAt, dining, onFact,
    sharePlantFood: base.sharePlantFood ?? true,
    wildActorPos: base.wildActorPos ?? (id => g.unifiedWorld?.wild?.entities.get(id)?.unit?.position),
    atomic: { ...base.atomic, onFact: atomicFact },
    plants: { ...base.plants, onFact: base.plants?.onFact === null ? null :
      sink(base.plants?.onFact ?? base.atomic?.onFact ?? base.onFact) },
  };
  function dispose() {
    if (disposed) return;
    disposed = true;
    unsubscribe?.();
    boundRoom = unsubscribe = lastRainSample = null;
    for (const b of lastWindScan?.bindings ?? []) if (b.wind === windAt) b.setWind(null);
    detach(g, false);
    if (g.worldPorts === merged) g.worldPorts = base;
    cooking?.bindDomainServices?.({ onFact: null, factContext: null });
    g.worldBinding = null;
  }
  g.worldPorts = merged;
  g.worldBinding = Object.freeze({ ensure, frame, step, accept, inspectActor, travelEffect, dispose,
    get lastResult() { return lastResult; }, get lastError() { return lastError; } });
  cooking?.bindDomainServices?.({ actorId: g.party?.[0]?.id, onFact, factContext });
  return g.worldBinding;
}
