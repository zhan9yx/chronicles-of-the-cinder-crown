import { readFrame, subject, subjectKey, worldFact } from '../domain/world/WorldContext.js';
import { surfaceFrame, sameSurfaceFrame } from '../core/asset_runtime/SurfaceFrame.js';
import { createAmbientTemperature } from '../world/AmbientTemperature.js';
import { sampleEnvironment } from '../world/EnvironmentSample.js';
import { SpatialDomainId, SurfaceFlags } from '../physics/SurfaceTypes.js';
import { lookupSurface } from '../rules/expansions/SurfaceRules.js';
import { createWorldSystems } from './WorldSystems.js';
import { createWorldSystemPorts, readEphemeralRows } from './WorldSystemPorts.js';
import { consequencePorts, createConsequences } from './WorldConsequences.js';
import { attachGrowthRuntime, attachSeedSession, attachWorldConsequences, attachWorldSystems } from './SessionServices.js';
import { createGrowthRuntime } from './GrowthRuntime.js';
import { assertSafeGrowthState } from '../save/slices/GrowthSlice.js';
import { assertSafeWarfrontState, attachWarfrontDirector, createWarfrontSlice } from '../save/slices/WarfrontSlice.js';
import { projectMealEffects } from '../domain/dining/MealProjection.js';
import { isValidIdentityId } from '../core/IdentityIds.js';
import { createWebChunkWorker } from './WebChunkWorker.js';
import { createRolePolicy } from '../ai/ecology/RolePolicy.js';
import { queueWorldRestore } from './UnifiedWorldRuntime.js';
import { families } from '../ai/ecology/FamilyCatalog.js';
import { createSeedSession } from './SeedSession.js';
import { assertSafeSeedState } from '../save/slices/SeedStateSlice.js';
import { facilityInputs } from './FacilityInputs.js';
import { worldSight } from './WorldSight.js';

const fail = reason => ({ ok: false, reason });
const roomOf = g => g.multiplayerRuntime?.session?.roomId ? g.multiplayerRuntime.session : null;
const roleOf = room => !room ? 'solo' : room.role === 'host' ? 'host' : 'guest';
const actorKey = (worldId, id) => subjectKey({ worldId, kind: 'actor', id });
const disabled = ports => ports.worldSystems === false || ports.worldSystems?.enabled === false;

// SceneRenderer updates the legacy global time again just before drawing.
// Keep that cell writable for legacy users, but read the factory's confirmed
// frame while it owns water presentation. No clock, cache or new material.
export function worldWaterUniforms(g, shared) {
  const ports = g.worldPorts ?? {};
  if (disabled(ports) || ports.surfaceFrame?.enabled !== true) return shared;
  return { ...shared, uTime: {
    get value() { return g.shaderSystem?.water?.surfaceFrame?.seconds ?? shared.uTime.value; },
    set value(seconds) { shared.uTime.value = seconds; },
  } };
}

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

function heatAt(g, at, position, { domainId, floorId }) {
  if (!g.atomicWorld || at.authority === 'guest') return [];
  return facilityInputs(g.atomicWorld, { ...at, paused: true }, {
    domainId, floorId, fromPosition: position, lineOfSight: (a, b) => heatVisible(g, a, b, domainId),
  }).heatSources ?? [];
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
  if (options.streaming.enabled && typeof window !== 'undefined' && typeof Worker === 'function' &&
      streaming.ok === undefined && !streaming.workerPool && !streaming.workerFactory &&
      ['auto', 'web_worker'].includes(streaming.workerBackend ?? streaming.backend ?? 'auto')) {
    // Keep the caller's policy immutable and let StreamingPolicy validate it.
    const fields = Object.getOwnPropertyDescriptors(streaming);
    const url = fields.workerUrl?.value;
    if (fields.workerUrl && Object.hasOwn(fields.workerUrl, 'value')) delete fields.workerUrl;
    const factory = url == null ? createWebChunkWorker : index => createWebChunkWorker(index, url);
    fields.workerFactory = { value: factory, enumerable: true };
    options.streaming = Object.create(Object.getPrototypeOf(streaming), fields);
  }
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
      return heatAt(g, frame, p, location());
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

// Only compile a policy for worlds that opt in. VariantSpawner owns the draw,
// equipment checks and retention. No roll here (including on cold restore).
function campPolicy() {
  const roles = [
    { id: 'none', legacyRole: 'DPS' },
    { id: 'warrior', legacyRole: 'DPS', minTier: 1 },
    { id: 'tank', legacyRole: 'TANK', minTier: 1, requires: { weaponClasses: ['shield'] } },
    { id: 'archer', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_l','arm_r'], weaponClasses: ['bow'] } },
    { id: 'assassin', legacyRole: 'DPS', minTier: 1, requires: { weaponClasses: ['dagger'] } },
    { id: 'mage', legacyRole: 'CC', minTier: 1, requires: { weaponClasses: ['staff'] } },
    { id: 'healer', legacyRole: 'HEALER', minTier: 1, requires: { weaponClasses: ['staff'] } },
  ];
  return createRolePolicy({ version: 1, roles, tags: [
    { id: 'tactician', minTier: 2, requires: { canSignal: true } },
    { id: 'commander', minTier: 3, requires: { canSignal: true, groupPermit: true } },
  ], pools: Object.values(families.camps).map(spec => ({
    speciesId: spec.speciesId,
    allowedCapabilities: { parts: [...spec.parts], weaponClasses: [...spec.weaponClasses],
      canSignal: spec.canSignal === true, groupPermit: true },
    entries: roles.slice(1).filter(r => !r.requires || r.requires.weaponClasses.every(w => spec.weaponClasses.includes(w)))
      .map(r => ({ roleId: r.id, weight: 1, minTier: 1 })),
    tags: spec.canSignal ? [{ tagId: 'tactician', chance: 0.5, minTier: 2 },
      { tagId: 'commander', chance: 0.5, minTier: 3 }] : [],
    fallback: 'none',
  })) });
}

// Scene callbacks are borrowed by WildernessStream, never passed to the
// stricter GrowthRuntime constructor. Preserve descriptors until validated.
const sceneKeys = ['wildSiteProvider','wildAnchors','domesticActors','resolveEntity','populationScene',
  'populationVisuals','populationLod','onForageConfirmed','onGrowthGap','groupPermit','verifyLoadout','expansionPolicy'];
function growthOptions(source, initialGrowthState, initialUnifiedWorld, probe = false) {
  const field = Object.getOwnPropertyDescriptor(source, 'growthPorts');
  if (field && !Object.hasOwn(field, 'value')) throw Error('invalid_growth_ports');
  const ports = field?.value;
  if (ports != null && (typeof ports !== 'object' || Array.isArray(ports))) throw Error('invalid_growth_ports');
  const descriptors = Object.getOwnPropertyDescriptors(ports ?? {});
  for (const key of sceneKeys) {
    if (Object.hasOwn(descriptors, key) && !Object.hasOwn(descriptors[key], 'value')) throw Error('accessor_property');
    delete descriptors[key];
  }
  // A preflight must never restore into a borrowed live ledger or catalog.
  if (probe) {
    for (const key of ['professionProgress','residentProfessions','prepareCatalog','onProjected',
      'onPresentation','onPublish','onGap','onError','onRosterChange']) delete descriptors[key];
  }
  return { initialGrowthState, initialUnifiedWorld, expansionPackApproved: false,
    growthRules: Object.getOwnPropertyDescriptor(source, 'growthRules')?.value,
    growthPorts: ports ? Object.defineProperties({}, descriptors) : undefined };
}

function lifeSystems(g) {
  return [g.fishingCookingManager?.fishing, g.fishingCookingManager?.cooking, g.farmingSystem].filter(Boolean);
}

function completionEvidence(g, receipt) {
  for (const system of lifeSystems(g)) {
    const e = system.getCompletionEvidence?.(receipt.sourceId);
    if (e?.outcome === 'committed' && e.worldId === receipt.worldId && e.actorId === receipt.actorId &&
        e.commandId === receipt.commandId && e.operation === receipt.operation &&
        e.stationRevision === (receipt.stationRevision ?? receipt.sourceRevision) && e.stationId === receipt.stationId)
      return e;
  }
  return null;
}

function activeProfession(g, source) {
  const hero = g.party?.[0];
  const passport = g._getActivePassportRecord?.();
  const exact = passport && passport.passportId === g.activePassportId ? passport : null;
  const floor = g.labyrinthController?.activeFloorData;
  const safe = typeof source.isProfessionSafe === 'function' ? source.isProfessionSafe(hero) === true :
    g.labyrinthController?.isInsideLabyrinth?.() === true && floor?.rooms?.some(
      room => room.id === floor.currentPartyRoomId && room.blocksHostiles === true) === true;
  const systems = lifeSystems(g);
  const pending = source.hasPendingProduction?.(hero?.id);
  const canCheck = systems.some(s => typeof s.getPendingCompletions === 'function');
  const cooking = g.fishingCookingManager?.cooking;
  const knownRecipes = (cooking?.getComprehendedRecipes?.() ?? []).map(r => ({
    recipeId: r.id, labelZh: r.name, professionId: 'cooking',
    ingredientIds: r.ingredients.map(id => cooking.normalizeIngredientId(id) || id),
  }));
  return {
    worldId: g.activeWorldId, actorId: hero?.id, passportId: exact?.passportId ?? null, passport: exact,
    profileId: g.activeProfileId, controller: hero?.isPlayer && !hero.isAi ? 'human' : null,
    isAlive: hero?.hp > 0, inWorld: !g.inTitleFlythrough && !!hero?.position, safeLocation: safe,
    inCombat: g.combat?.inCombat, combatClassId: hero?.classId, subclassId: hero?.subclassId,
    hasPendingProduction: g._fishingOverlayOpen === true || pending === true ||
      (canCheck ? systems.some(s => s.getPendingCompletions?.().length > 0) : pending),
    knownRecipes, knownRecipeIds: knownRecipes.map(r => r.recipeId),
    knownMaterials: [...new Set((g.inventoryService?.getInventory?.(hero?.id) ?? []).map(row => row.itemId ?? row.id))],
  };
}

function prepareGrowth(g, seed, source) {
  if (!seed?.growth?.enabled) {
    if (seed?.initialGrowthState) throw Error('missing_growth_dependency');
    return null;
  }
  const local = seed.growthPorts ?? {};
  const ports = { expansionPackApproved: false };
  if (seed.growth.roles) ports.rolePolicy = local.rolePolicy ?? source.rolePolicy ?? campPolicy();
  if (seed.growth.evolution) {
    ports.roll = local.roll ?? (key => g.unifiedWorld.wild.roll(key));
    ports.readContext = local.readContext ?? (query => {
      const hero = g.party?.[0], wild = g.unifiedWorld?.wild;
      const member = wild?.readMember({ campId: query.campId, actorId: query.actorId });
      if (!member || !hero?.position || hero.hp <= 0 || g.combat?.inCombat !== false) return null;
      const { x, y, z } = hero.position;
      const offer = wild.offer;
      return { issuerId: hero.id, issuerDomainId: hero.domainId,
        inRange: offer?.actorId === query.actorId && offer.expiresAtMs > g.unifiedWorld.simMs &&
          hero.domainId === member.domainId && hero.floorId === member.floorId &&
          Math.hypot(member.pos.x - x, member.pos.y - y, member.pos.z - z) <= 4 };
    });
  }
  if (seed.growth.professions) {
    ports.readActive = () => activeProfession(g, source);
    if (g.productionService) ports.productionService = g.productionService;
    if (g.rewardGrantService) ports.rewardGrantService = g.rewardGrantService;
    if (g.profileRosterStore) ports.store = g.profileRosterStore;
    // Q supplies the committed delta. Never treat a cumulative legacy counter
    // as an additional award or grant XP from an unconfirmed station event.
    ports.readSourceReceipt = local.readSourceReceipt ?? (receipt => {
      const evidence = completionEvidence(g, receipt);
      return evidence && { ...evidence, ok: true, committed: true, sourceRevision: evidence.stationRevision };
    });
    ports.readLegacyXp = local.readLegacyXp ?? (receipt => {
      const evidence = completionEvidence(g, receipt);
      return evidence && { ownerId: evidence.actorId, xpDelta: evidence.xpDelta };
    });
  }
  const runtime = createGrowthRuntime({ session: seed, ports,
    members: () => {
      const wild = g.unifiedWorld?.wild;
      return wild && { readMember: q => wild.readMember(q), prepareMemberChange: q => wild.prepareMemberChange(q),
        consume: event => wild.camps.consume(event) };
    },
    inventory: () => g.inventoryService, worldSystems: () => g.worldSystems,
    clock: { getCalendarDate: () => g.worldClock?.getCalendarDate(),
      getGameSec: () => g.worldClock?.getTotalGameSeconds() },
  });
  if (!runtime.ok) throw Object.assign(Error(runtime.reason), { path: runtime.path });
  return runtime;
}

// Review the incoming world before the old session is torn down. A save must
// never supply its own expected profile, authority or capability list.
export function validateSeedEntry(g, world, extensions = {}, mode = 'restore') {
  const source = g.worldBinding?.source ?? g.worldPorts ?? {};
  const bag = extensions?.tier0Services;
  if (bag) { assertSafeSeedState(bag); assertSafeGrowthState(bag); assertSafeWarfrontState(bag); }
  const refs = extensions?.wave8Refs;
  if (bag?.warfront != null) {
    const worldId = refs?.worldId ?? world?.worldId ?? g.activeWorldId;
    if (world?.worldId && world.worldId !== worldId) throw Error('cross_world_identity');
    // Probe the incoming identity, never the outgoing live director or store.
    const { domainId = SpatialDomainId.OVERWORLD, floorId = 0 } = source.warfront ?? {};
    const staged = createWarfrontSlice({ worldId, domainId, floorId }).prepare(bag.warfront,
      { activeWorldId: worldId, worldPorts: { warfront: source.warfront } });
    if (staged.ok === false) throw Error(staged.reason);
    staged.abort?.();
  }
  if (bag?.growth && disabled(source)) throw Error('missing_growth_dependency');
  if (!Object.hasOwn(source, 'seed') && !bag?.seedState && !bag?.growth) return;
  const probe = createSeedSession({
    activeWorldId: refs?.worldId ?? world?.worldId ?? g.activeWorldId,
    activeWorldMode: refs?.worldMode ?? world?.worldMode ?? g.activeWorldMode,
    activeWorldPresetId: refs?.presetId ?? world?.presetId ?? g.activeWorldPresetId,
    seed: world?.seed, worldDescriptor: world, worldPorts: source,
  }, {
    mode, generatorVersion: world?.generatorVersion ?? 2, initialSeedState: bag?.seedState,
    ...growthOptions(source, bag?.growth, bag?.unifiedWorld, true),
    dialogue: false, plantDevelopment: undefined,
  });
  if (!probe.ok) throw Object.assign(Error(probe.reason), { gaps: probe.gaps });
  try {
    if (bag?.growth || probe.growth?.enabled) prepareGrowth({}, probe, source)?.dispose();
  } finally { probe.dispose(); }
}

function plantOptions(g, joining = false) {
  const session = g.seedSession;
  const dev = session?.plantDevelopment;
  if (!dev || session.disposed || session.worldId !== g.activeWorldId ||
      g.worldPorts?.plants?.development?.negotiated === false) return {};
  const st = g.atomicWorld?.plants?.getDevelopmentStatus?.();
  if (!st?.enabled || !st.ok || st.reason === 'legacy_save' || st.reason === 'disposed' ||
      st.version !== dev.version || st.digest !== dev.digest) return {};
  return joining ? session.joinRoomOptions({ locked: true }) : session.roomOptions();
}

// WireProtocol owns peer/region checks. Offer only the peer's own subject by
// default. Additional subjects require an explicit trusted visibility query.
function reviewRoom(g, descriptor, joining) {
  const session = g.seedSession;
  if (!session || !session.growth) return {};
  const worldId = descriptor?.worldId ?? g.activeWorldId;
  const admission = session.reviewRoomAdmission({ action: joining ? 'join' : 'host', worldId });
  if (!admission.ok) return admission;
  return {};
}

export function roomWorldOptions(g, descriptor, owner, joining = false) {
  const ports = g.worldPorts ?? {};
  const admission = reviewRoom(g, descriptor, joining);
  if (admission.ok === false) return admission;
  if (disabled(ports)) return { worldEffects: false };
  const host = () => {
    const room = roomOf(g);
    if (room?.role !== 'host' || (owner && owner() !== room) || room.worldDescriptor?.worldId !== descriptor.worldId ||
        g.activeWorldId !== descriptor.worldId) return null;
    return room;
  };
  const local = descriptor.worldId === g.activeWorldId;
  const plant = local ? plantOptions(g, joining) : {};
  if (plant.ok === false) return plant;
  const flags = g.seedSession?.seed;
  const raid = local && (flags?.tactics || flags?.trace) ? g.seedSession.raidOptions() : {};
  if (raid.ok === false) return raid;
  return {
    ...plant, ...raid,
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

// One presentation ticket samples the last committed simulation time, before
// the director updates its pack. Never run the pack driver from this adapter.
function bindSurfaces(g, base, frame, windAt, report) {
  const opts = base.worldSystemPorts ?? {};
  const config = base.surfaceFrame;
  const outside = { domainId: SpatialDomainId.OVERWORLD, floorId: 0 };
  let current, sky, pack, interior, insideFrame, closed = false;

  function releaseChannels(channels, owned) {
    if (!owned || !channels) return;
    if (channels.surfaceFrame === owned) channels.surfaceFrame = null;
    for (const material of channels.materials?.values() ?? []) {
      if (material.userData?.surfaceFrame === owned) material.userData.surfaceFrame = null;
    }
  }

  function reset() {
    if (!current) return;
    // Drivers are borrowed. Only release the frames installed by this session.
    for (const target of [sky, sky?.skyAuroraDome, sky?.waterShaderFactory, sky?.effectsShaderPolicy, pack]) {
      if (target?.surfaceFrame === current.open) target.surfaceFrame = null;
    }
    releaseChannels(pack?.materials?.base, current.open);
    releaseChannels(interior, insideFrame);
    sky = pack = interior = insideFrame = current = null;
  }

  function sample(ctx, p, loc, open = false) {
    const position = { x: p.x, y: p.y, z: p.z };
    const location = { domainId: loc.domainId, floorId: loc.floorId, position };
    // Sky and the plant batch often share a point. Reuse the raw weather,
    // never the occlusion or heat of a different floor or domain.
    const prior = ctx.outdoor;
    const reuse = prior && prior.x === p.x && prior.y === p.y && prior.z === p.z &&
      loc.domainId === outside.domainId && loc.floorId === outside.floorId;
    const weatherAt = opts.weather ?? base.weather;
    const weather = reuse ? prior.weather : typeof weatherAt === 'function' ? weatherAt(position, location) : ctx.weather;
    const cover = open ? 0 : (opts.shelterAt ?? base.shelterAt)?.(position, location) ?? shelter(g, position, location);
    const flow = reuse ? prior.flow : windAt(position, location);
    const climate = g.worldDirector?.macroGraph ?? g.macroGraph;
    const temperature = prior && prior.x === p.x && prior.z === p.z ? prior.temperature :
      climate?.getMacroLandformDetailAt?.(p.x, p.z)?.temperature ?? climate?.sampleMacro?.(p.x, p.z)?.temperature;
    if (open) ctx.outdoor = { ...position, weather, flow, temperature };
    const local = sampleEnvironment({ position, hour: ctx.at.hour, weather, shelter: cover,
      wind: { x: flow?.x, z: flow?.z }, climate01: temperature,
      heatSources: open ? [] : heatAt(g, ctx.at, position, location) });
    if (local.ok === false) return local;
    return surfaceFrame({ frame: ctx.at, sample: local, tier: ctx.tier, sunDirection: ctx.sunDirection });
  }

  function prepare(hero) {
    if (closed || g.inTitleFlythrough || !hero?.position) return reset();
    const raw = frame(), room = roomOf(g);
    if (raw.ok === false || (room && room.worldDescriptor?.worldId !== raw.worldId)) {
      reset();
      return report(raw.reason ?? 'cross_world_identity');
    }
    // A guest has no committed host simMs on this protocol. Keep the original
    // display path instead of animating with a parked solo clock or a new timer.
    if (raw.authority === 'guest') return reset();
    const epoch = room?.worldEffectsStatus?.epoch;
    if (current && (current.room !== room || current.roomId !== room?.roomId || current.epoch !== epoch ||
        current.at.authority !== raw.authority || current.at.worldId !== raw.worldId)) reset();
    const at = raw.paused && current ? current.at : raw;
    // Do not feed yesterday's computed light vector back into today's sun.
    // The default arc is the inverse of the dome's hour-from-elevation rule.
    const angle = at.hour * Math.PI / 12;
    const low = g.renderer3d?.isSoftwareRenderer ||
      g.weather3d?.getCapabilityGaps?.().some(gap => gap.id === 'no_standard_derivatives');
    const ctx = { at, room, roomId: room?.roomId, epoch, weather: g._getActiveV18WeatherId?.() ?? g.weather,
      tier: low ? 'LOW' :
        g.shaderSystem?.getConfig?.()?.tier ?? g.renderer3d?.getRenderQualityTier?.() ?? 'LOW',
      sunDirection: typeof config.sunDirection === 'function' ? config.sunDirection(at) :
        config.sunDirection ?? { x: Math.sin(angle), y: -Math.cos(angle), z: 0 } };
    let open = sample(ctx, hero.position, outside, true);
    if (open.ok === false) { reset(); return report(open.reason); }
    const nextSky = g.weather3d;
    const nextPack = g.worldDirector?.packWorldHydrator?.assetRuntime;
    if (sky !== nextSky || pack !== nextPack) reset();
    if (sameSurfaceFrame(current?.open, open)) open = current.open;
    const delta = current && !raw.paused ? open.seconds - current.open.seconds : 0;
    current = { ...ctx, open };
    sky = nextSky;
    pack = nextPack;
    // Atmosphere.update delegates the seasonal blend while a frame is bound.
    // Zero is a legacy 1/60 fallback, so paused and rewound frames skip it.
    if (delta > 0 && sky?.applySurfaceFrame) sky.calendar?.update?.(Math.min(0.1, delta));
    for (const target of [sky, pack]) {
      const result = target?.applySurfaceFrame?.(open);
      if (result?.ok === false) report(result.reason);
    }
  }

  function begin(hero) {
    try { prepare(hero); }
    catch (error) { reset(); report(error?.message ?? 'surface_frame_failed'); }
  }

  function localAt(position, location) {
    const room = roomOf(g);
    if (!current || current.at.worldId !== g.activeWorldId || current.at.authority !== roleOf(room) ||
        current.room !== room || current.roomId !== room?.roomId || current.epoch !== room?.worldEffectsStatus?.epoch)
      return null;
    let local;
    try { local = sample(current, position, location); }
    catch (error) { report(error?.message ?? 'surface_frame_failed'); return null; }
    if (local.ok === false) { report(local.reason); return null; }
    return local;
  }

  function fixtures(channels, value) {
    // Material variants are shared by role/tier/tint. Never walk scene meshes.
    for (const material of channels?.materials?.values() ?? []) {
      if (!material.applySurfaceFrame) continue;
      const result = material.applySurfaceFrame(value, { fogDensity: g.renderer3d?.scene?.fog?.density });
      if (result?.ok === false) report(result.reason);
    }
  }

  function finish(hero, driver) {
    if (!current) return false;
    fixtures(pack?.materials?.base, current.open);
    if (interior !== driver?.materials) {
      releaseChannels(interior, insideFrame);
      interior = driver?.materials;
      insideFrame = null;
    }
    if (!hero?.position || !driver?.materials?.applySurfaceFrame) return false;
    const local = localAt(hero.position, { domainId: SpatialDomainId.INTERIOR_INSTANCE, floorId: hero.floorId ?? 0 });
    if (!local) return false;
    const inside = sameSurfaceFrame(insideFrame, local) ? insideFrame : local;
    insideFrame = inside;
    // KineticAndWaterDriver.update writes legacy time and glow first.
    driver.update(inside.seconds, current.at.hour, hero.position, current.at.hour, inside.wind);
    const applied = interior.applySurfaceFrame(inside);
    if (!applied.ok) report(applied.reason);
    else fixtures(interior, inside);
    return true;
  }

  return Object.freeze({ begin, localAt, finish, reset, get active() { return Boolean(current); },
    dispose() { closed = true; reset(); } });
}

const warfrontFields = new Set(['type', 'worldId', 'domainId', 'floorId', 'sessionId',
  'campaignId', 'commandId', 'gameDay', 'regionId', 'campaignKind', 'supplyKind', 'quantity']);

function dispatchWarfront(g, director, event) {
  if (!event || typeof event !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(event)))
    return fail('invalid_warfront_event');
  const row = Object.create(null);
  for (const key of Reflect.ownKeys(event)) {
    const field = Object.getOwnPropertyDescriptor(event, key);
    if (!warfrontFields.has(key) || !field.enumerable || !Object.hasOwn(field, 'value'))
      return fail('invalid_warfront_event');
    row[key] = field.value;
  }
  if (!g._activeSessionId || row.sessionId !== g._activeSessionId ||
      row.worldId !== director.worldId || row.domainId !== director.domainId || row.floorId !== director.floorId)
    return fail('warfront_scope_mismatch');
  const { type, campaignId, commandId, gameDay, regionId, campaignKind, supplyKind, quantity } = row;
  if (![campaignId, commandId].every(id => typeof id === 'string' && id.trim()) ||
      !Number.isSafeInteger(gameDay) || gameDay < 0) return fail('invalid_warfront_event');
  const args = { campaignId, commandId, gameDay };
  if (type === 'start' && !Object.hasOwn(row, 'supplyKind') && !Object.hasOwn(row, 'quantity')) {
    if (campaignKind !== undefined) args.campaignKind = campaignKind;
    return director.startCampaignEvent({ ...args, regionId });
  }
  if (regionId !== undefined || campaignKind !== undefined) return fail('invalid_warfront_event');
  if (type === 'advance' && supplyKind === undefined && quantity === undefined)
    return director.advanceCampaignStage(args);
  if (type !== 'contribute' || !Number.isSafeInteger(quantity) || quantity < 1 ||
      !g.activePassportId || !g.party?.[0]?.id) return fail('invalid_warfront_event');
  const actorId = g.party[0].id;
  return director.contributeReliefOrRebuild({ ...args, supplyKind, quantity,
    passportId: g.activePassportId, ...(isValidIdentityId(actorId, 'actor') ? { actorId } : {}) });
}

export function installWorldBinding(g, options = {}) {
  const source = g.worldBinding?.source ?? g.worldPorts ?? {};
  if (disabled(source)) {
    g.worldBinding?.dispose();
    return null;
  }
  const dev = Object.getOwnPropertyDescriptor(source.plants ?? {}, 'development')?.value;
  const configField = key => Object.getOwnPropertyDescriptor(dev ?? {}, key)?.value;
  const seedField = Object.getOwnPropertyDescriptor(source, 'seed');
  if (seedField && !Object.hasOwn(seedField, 'value')) throw Error('invalid_seed_config');
  const seedOptions = {
    mode: options.mode ?? (g.pendingSeedState || g.pendingGrowthState || g.pendingUnifiedWorld ? 'restore' : 'create'),
    ...growthOptions(source, g.pendingGrowthState, g.pendingUnifiedWorld),
    generatorVersion: options.generatorVersion ?? g.generatorVersion ?? g.worldDescriptor?.generatorVersion ?? 2,
    seed: seedField?.value,
    // PlantWorld owns eligibility and storage support. Advertise only the
    // compiled profile matching the live stand, never a caller's bare digest.
    plantDevelopment: configField('profiles') && configField('enabled') !== false && configField('storageSupported') !== false
      ? { version: configField('version'), profiles: configField('profiles') } : undefined,
  };
  let seed = null, growth = null, rebindWorld = null;
  if (g.activeWorldId && (seedOptions.seed || dev || g.pendingSeedState || options.hasSeedState || g.pendingGrowthState)) {
    const prior = g.seedSession;
    if (g.growthRuntime && roomOf(g)) throw Error('growth_rebind_in_room');
    if (!g.pendingSeedState && !options.hasSeedState && prior?.worldId === g.activeWorldId && !prior.disposed) {
      const snapshot = prior.snapshot();
      if (snapshot?.ok === false) throw Error(snapshot.reason);
      seedOptions.initialSeedState = snapshot;
      if (!g.pendingGrowthState && g.growthRuntime?.worldId === g.activeWorldId) {
        // Camp and resident adapters capture their borrowed ports at construction.
        // Rebuild them on the next world ticket with the same dormant and live rows.
        rebindWorld = g.unifiedWorld?.serialize?.() ?? null;
        if (rebindWorld) seedOptions.initialUnifiedWorld = rebindWorld;
        const state = g.growthRuntime.capture();
        if (state?.ok === false) throw Error(state.reason);
        seedOptions.initialGrowthState = state;
      }
    }
    seed = createSeedSession(g, seedOptions);
    // Invalid optional profiles keep PlantWorld's own legacy fallback and diagnostic.
    if (!seed.ok && seedOptions.plantDevelopment && seed.review?.ok)
      seed = createSeedSession(g, { ...seedOptions, plantDevelopment: false });
    if (!seed.ok) throw Object.assign(Error(seed.reason), { gaps: seed.gaps });
    // Stage both adapters before either old owner can be disposed. The seed
    // constructor and AF have already validated/applied initialGrowthState.
    const stage = { activeWorldId: g.activeWorldId, pendingSeedState: g.pendingSeedState };
    try {
      growth = prepareGrowth(g, seed, source);
      const attached = attachSeedSession(stage, seed);
      if (!attached.ok) throw Error(attached.reason);
      if (growth) {
        const bound = attachGrowthRuntime(stage, growth);
        if (!bound.ok) throw Error(bound.reason);
      }
    } catch (error) {
      growth?.dispose();
      seed.dispose();
      throw error;
    }
  }
  if (rebindWorld) queueWorldRestore(g, rebindWorld);
  g.worldBinding?.dispose();
  if (seed) {
    g.pendingSeedState = g.pendingGrowthState = null;
    attachSeedSession(g, seed);
    if (growth) attachGrowthRuntime(g, growth);
  }
  const base = seed?.composePorts(source) ?? source;
  const presentation = seed?.capabilities.dialogue ? seed.presentation : null;
  let firstLine = null;
  // ResidentInteractions calls the legacy talk entry synchronously after
  // brain.interact. Do not retain an authored or cancelled line for a later click.
  const dialogue = presentation && {
    ...base.dialogue,
    contextFor(id, tick, ...args) {
      firstLine = null;
      presentation.beginSession({ actorId: id, worldId: seed.worldId, revision: tick?.revision });
      return base.dialogue.contextFor(id, tick, ...args);
    },
    onFlavor(id, ticket) {
      base.dialogue.onFlavor(id, ticket);
      const status = presentation.getStatus();
      if (status.actorId !== id || !ticket.immediate?.lineZh || roomOf(g) || g.combat?.inCombat) return;
      const line = { actorId: id, sessionId: status.sessionId, revision: status.revision, text: ticket.immediate.lineZh };
      firstLine = line;
      queueMicrotask(() => { if (firstLine === line) firstLine = null; });
    },
  };
  const config = base.worldSystems ?? {};
  const windAt = base.worldSystemPorts?.windAt ?? base.windAt ?? (() => wind(g));
  const cooking = g.fishingCookingManager?.cooking;
  let disposed = false;
  let lastRainSample, lastResult, lastError, lastWindScan, boundRoom, boundId, boundEpoch, unsubscribe;

  function frame(runtime = g.unifiedWorld ?? g.pendingUnifiedWorld) {
    if (disposed) return fail('disposed');
    return readFrame({
      worldId: g.activeWorldId, authority: roleOf(roomOf(g)), clock: g.worldClock,
      tick: runtime?.tickId ?? 0, simMs: runtime?.simMs ?? 0,
      round: g.combat?.round ?? 0,
      paused: runtime?.mode === 'ACTIVE_PAUSE' || (runtime?.paused?.() ?? g.worldClock?.isPaused?.() ?? false),
    });
  }

  const surfaces = base.surfaceFrame?.enabled === true
    ? bindSurfaces(g, base, frame, windAt, reason => { lastError = reason; }) : null;

  function bindLife() {
    if (!growth?.flags.professions || disposed) return;
    const services = { worldId: growth.worldId, actorId: g.party?.[0]?.id,
      inventoryService: g.inventoryService, productionService: g.productionService,
      completionPort: growth.parked ? null : growth.completionPort };
    g.fishingCookingManager?.bindDomainServices?.(services);
    g.farmingSystem?.bindDomainServices?.(services);
  }

  function syncGrowth(authority) {
    if (!growth || growth.disposed || growth.parked === (authority !== 'solo')) return;
    // Detach-and-park disposes the adapter, which would strand the camp hooks.
    // Preserve its snapshot for the save slice while visiting another world.
    if (authority !== 'solo') {
      const snapshot = growth.capture();
      if (snapshot?.ok === false) throw Error(snapshot.reason);
      g.pendingGrowthState = snapshot;
      growth.park();
    } else {
      const resumed = growth.resume();
      if (!resumed.ok) { lastError = resumed.reason; return; }
      g.pendingGrowthState = null;
    }
    bindLife();
  }

  // Only this session's local adapter receives the dispatch closure. No room
  // command, saved configuration or arbitrary director method is forwarded.
  const warfrontWorld = g.activeWorldId, warfrontSession = g._activeSessionId;
  let warfrontLease, parkedWarfront = Boolean(roomOf(g) && g.regionDeltaStore && g._bindWarfrontDirector);
  function stopWarfront() {
    const old = warfrontLease;
    warfrontLease = null;
    try { old?.off?.(); } catch (error) { lastError = error.message; }
  }

  function syncWarfront() {
    if (disposed || g.activeWorldId !== warfrontWorld || g._activeSessionId !== warfrontSession) {
      stopWarfront();
      return;
    }
    if (roomOf(g)) {
      stopWarfront();
      if (g.warfrontAndCalamityDirector && typeof g._bindWarfrontDirector === 'function') {
        const result = attachWarfrontDirector(g, null, { park: true });
        if (!result.ok) { lastError = result.reason; return; }
        parkedWarfront = true;
      }
      return;
    }
    if (parkedWarfront) {
      parkedWarfront = false;
      g._bindWarfrontDirector();
    }
    const director = g.warfrontAndCalamityDirector, adapter = source.warfront;
    if (warfrontLease?.director === director) return;
    stopWarfront();
    if (!director || director.disposed || director.worldId !== warfrontWorld ||
        director.authority !== 'solo' || typeof adapter?.subscribe !== 'function') return;
    const store = g.regionDeltaStore;
    const lease = { director, off: null };
    warfrontLease = lease;
    const dispatch = event => {
      if (disposed || !lease.off || warfrontLease !== lease || director !== g.warfrontAndCalamityDirector ||
          director.disposed || store !== g.regionDeltaStore || warfrontSession !== g._activeSessionId ||
          warfrontWorld !== g.activeWorldId) return fail('stale_warfront_session');
      if (roomOf(g)) return fail('unverified_room_stream');
      return dispatchWarfront(g, director, event);
    };
    try {
      const off = adapter.subscribe(dispatch);
      if (typeof off !== 'function') { lastError = 'invalid_warfront_subscription'; return; }
      if (disposed || warfrontLease !== lease || roomOf(g) || director !== g.warfrontAndCalamityDirector) {
        off();
        return;
      }
      lease.off = off;
    } catch (error) { lastError = error.message; }
  }

  function ensure() {
    if (disposed) return null;
    syncWarfront();
    const room = roomOf(g), authority = roleOf(room);
    syncGrowth(authority);
    const worldId = g.activeWorldId;
    if (authority === 'guest' || !worldId || (room && room.worldDescriptor?.worldId !== worldId)) {
      if (g.worldSystems) detach(g, true);
      unsubscribe?.();
      boundRoom = boundId = boundEpoch = unsubscribe = lastRainSample = null;
      lastResult = undefined;
      return null;
    }
    const roomId = room?.roomId, epoch = room?.worldEffectsStatus?.epoch;
    if (g.worldSystems?.worldId === worldId && g.worldSystems.authority === authority &&
        !g.worldSystems.disposed && boundRoom === room && boundId === roomId && boundEpoch === epoch)
      return g.worldSystems;
    if (g.worldSystems) detach(g, g.worldSystems.worldId === worldId);
    const peers = new Map();
    const adapter = { windAt, ...base.worldSystemPorts, worldId };
    // Only the scoped host frame supplies remote poses. Never copy private
    // inventories, interpolate client meshes or serialize a room per query.
    if (room && !adapter.actors) adapter.actors = peers;
    const ports = createWorldSystemPorts(g, adapter);
    const projection = room ? { ...adapter, raidScope: { worldId, roomId, ...(epoch ? { epoch } : {}) } } : adapter;
    const overrides = {
      authorizeTrade: () => false, ...base.worldConsequences, worldId,
    };
    const consequences = createConsequences(seed ? seed.consequencePorts(overrides) : consequencePorts(g, overrides));
    const commit = fact => deliver(consequences, fact);
    const { definitions, consumptionRules, limits, publicTags, publicValueFields, regionOf, onCue } = config;
    const systems = createWorldSystems({
      worldId, authority, ...ports, definitions, consumptionRules, limits, publicTags, publicValueFields, regionOf, onCue,
      ephemeralRows: (key, sub, at) => readEphemeralRows(g, key, sub, at, projection),
      onCommitted: seed?.wrapOnCommitted(commit, { getFrame: frame, worldId, authority }) ?? commit,
    });
    attach(g, systems, consequences);
    unsubscribe?.();
    boundRoom = room;
    boundId = roomId;
    boundEpoch = epoch;
    lastResult = undefined;
    unsubscribe = room?.onSyncFrame?.(update => {
      if (disposed || systems !== g.worldSystems || room !== roomOf(g) || room.role !== 'host' ||
          room.roomId !== roomId || room.worldEffectsStatus?.epoch !== epoch || !Array.isArray(update.peers)) return;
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
    if (fact.type === 'world.yield_collected') {
      const { hostId, portId } = fact.payload ?? {};
      const port = subjectKey({ worldId: g.activeWorldId, kind: 'port', id: JSON.stringify([hostId, portId]) });
      if (!hostId || !portId || fact.sourceKey !== port ||
          fact.targetKey !== actorKey(g.activeWorldId, fact.actorId)) return fail('invalid_direction');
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
    if (!result || result.ok === false) return null;
    if (growth?.flags.motion && !growth.parked && !room) {
      const unit = g.unifiedWorld?.wild?.entities.get(id)?.unit;
      if (unit?.monsterSpeciesId) {
        const projected = growth.projectTemporaryForm({ frame: { worldId: at.worldId, gameSec: at.gameSec },
          targetKey: result.key, statusResult: result, member: { actorId: id, speciesId: unit.monsterSpeciesId,
            form: unit.monsterAppearance?.form ?? 'base', alive: unit.hp > 0 } });
        if (projected.ok && projected.active) return { ...result, temporaryForm: projected.form };
      }
    }
    return result;
  }

  function mealProjection() {
    const room = roomOf(g);
    const hero = room?.localActorId ?? g.party?.[0]?.id;
    if (disposed || !hero) return projectMealEffects(null);
    const status = inspectActor(hero);
    const input = { actorId: hero, worldId: room?.worldDescriptor?.worldId ?? g.activeWorldId,
      gameSec: g.worldClock?.getTotalGameSeconds(), authority: roleOf(room), status };
    // A room owns its status view. Never mix it with a parked solo serving.
    if (room || !cooking?.getMealProjection) return projectMealEffects(input);
    return cooking.getMealProjection(input);
  }

  function travelEffect() { return mealProjection().travel; }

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
    if (surfaces?.active && lastWindScan) {
      for (const b of lastWindScan.bindings) if (b.wind === windAt) b.setWind(null);
      lastWindScan = null;
    }
    if (!surfaces?.active && bindings && (lastWindScan?.bindings !== bindings || lastWindScan.size !== bindings.size ||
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
      return projection?.subject ? { worldId: g.activeWorldId,
        ...(seed?.seed.residents ? { effective: projection.subject } : { self: projection.subject }),
        environment: projection.environment, ...prior } : prior;
    },
  };
  const dining = {
    ...base.dining, onFact: sink(base.dining?.onFact ?? base.onFact), factContext,
    ambientCAt: (p, t) => base.dining?.ambientCAt?.(p, t) ?? g.worldDirector?.ambientCAt?.(p, t),
  };
  for (const key of ['resolve', 'authorize', 'positionOf', 'onServing', 'hasItem', 'hasRecipe', 'gameSeconds', 'lookupItem'])
    if (typeof base.dining?.[key] === 'function') dining[key] = base.dining[key].bind(base.dining);
  const spatial = base.spatial ?? g.worldDirector?.getSpatialEvidence?.();
  const growthPorts = growth && {
    ...source.growthPorts, ...growth.growthPorts, expansionPackApproved: false, expansionPolicy: false,
    onForageConfirmed(receipt) {
      if (disposed || growth.parked || roomOf(g)) return;
      const { source: kind, ...confirmed } = receipt;
      if (growth.flags.evolution && kind === 'camp' && receipt.verified === true) {
        const result = growth.onForageFeedback({ ...confirmed, ok: true, deliveredToCamp: true });
        if (!result.ok) lastError = result.reason;
      }
      (source.growthPorts?.onForageConfirmed ?? source.onForageConfirmed)?.(receipt);
    },
  };
  const merged = {
    ...base, planner, windAt, dining, onFact,
    ...(growth ? { growthPorts, expansionPackApproved: false, familyExpansion: false, cues: growth.flags.motion,
      wildStreaming: base.wildStreaming ?? (growth.flags.motion && seed.seed.ecology),
      domesticActors: growthPorts.domesticActors ?? base.domesticActors,
      populationScene: growthPorts.populationScene ?? base.populationScene,
    } : {}),
    ...(growth?.flags.roles ? {
      getRoleSelection: id => !disposed && !roomOf(g) ? g.unifiedWorld?.wild?.getRoleSelection(id) ?? null : null,
      hasCommandSeat: id => !disposed && !roomOf(g) && g.unifiedWorld?.wild?.hasCommandSeat(id) === true,
    } : {}),
    ...(dialogue ? { dialogue } : {}),
    ...(spatial ? { spatial } : {}),
    ...(seed?.seed.tactics ? { getEffective: base.getEffective ?? inspectActor,
      isWalkable: base.isWalkable ?? (p => g.worldDirector?.isWalkable?.(p.x, p.z, p.y) === true) } : {}),
    sharePlantFood: base.sharePlantFood ?? true,
    wildActorPos: base.wildActorPos ?? (id => g.unifiedWorld?.wild?.entities?.get(id)?.unit?.position ??
      g.unifiedWorld?.wild?.population?.actorPosition?.(id)),
    atomic: { ...base.atomic, onFact: atomicFact },
    plants: { ...(surfaces ? { surfaceFrameAt: surfaces.localAt } : {}),
      nearbyActors: query => roomOf(g) ? [] : g.unifiedWorld?.wild?.listActors(query) ?? [], ...base.plants,
      onFact: base.plants?.onFact === null ? null :
      sink(base.plants?.onFact ?? base.atomic?.onFact ?? base.onFact) },
  };
  let unbindRoster, unsubscribeRewards;
  function dispose() {
    if (disposed) return;
    disposed = true;
    stopWarfront();
    surfaces?.dispose();
    unsubscribe?.();
    boundRoom = unsubscribe = lastRainSample = null;
    for (const b of lastWindScan?.bindings ?? []) if (b.wind === windAt) b.setWind(null);
    detach(g, false);
    unbindRoster?.();
    unsubscribeRewards?.();
    if (growth && g.growthRuntime === growth) {
      if (growth.flags.professions) {
        g.fishingCookingManager?.bindDomainServices?.({ completionPort: null, worldId: null });
        g.farmingSystem?.bindDomainServices?.({ completionPort: null, worldId: null });
      }
      attachGrowthRuntime(g, null);
    }
    if (seed && g.seedSession === seed) attachSeedSession(g, null);
    if (g.worldPorts === merged) g.worldPorts = source;
    cooking?.bindDomainServices?.({ onFact: null, factContext: null });
    g.worldBinding = null;
  }
  g.worldPorts = merged;
  g.worldBinding = Object.freeze({ source, ensure, frame, surfaces, step, accept, inspectActor, travelEffect, dispose,
    bindLife, mealProjection, syncWarfront,
    migrateLife(actorId) {
      if (disposed || !growth?.flags.professions || actorId !== g.party?.[0]?.id || !g.activePassportId) return;
      for (const system of lifeSystems(g)) {
        const baseline = system.getLegacyProfessionBaseline?.();
        if (baseline?.actorId !== actorId || !(baseline.xp > 0)) continue;
        const result = growth.registerLegacyBaseline({ ...baseline, ownerId: actorId, passportId: g.activePassportId });
        if (!result.ok) lastError = result.reason;
      }
    },
    joinRoomOptions(descriptor, asHost = false) {
      if (disposed) return fail('disposed');
      const review = reviewRoom(g, descriptor, !asHost);
      if (review.ok === false) return review;
      return descriptor && descriptor.worldId !== g.activeWorldId ? {} : plantOptions(g, true);
    },
    takeGreeting(id) {
      const line = firstLine;
      firstLine = null;
      return !disposed && line && line.actorId === id && line.sessionId === presentation.getStatus().sessionId ? line : null;
    },
    get lastResult() { return lastResult; }, get lastError() { return lastError; } });
  cooking?.bindDomainServices?.({ actorId: g.party?.[0]?.id, onFact, factContext });
  if (growth?.roster) unbindRoster = g.hud?.bindProfessionRoster?.(growth.roster);
  if (growth?.flags.professions) {
    unsubscribeRewards = g.eventBus?.subscribe?.('reward/granted', event => {
      if (disposed || roomOf(g) || event.actorId !== g.activePassportId || !event.payload?.receiptId ||
          event.payload.category !== 'skill_art') return;
      const result = growth.recordReward({ worldId: growth.worldId, actorId: g.party?.[0]?.id,
        passportId: event.actorId, receiptId: event.payload.receiptId });
      if (!result.ok) lastError = result.reason;
    }, 'growth');
  }
  if (growth && roomOf(g)) syncGrowth(roleOf(roomOf(g)));
  else bindLife();
  syncWarfront();
  return g.worldBinding;
}
