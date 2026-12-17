import { subjectKey } from '../domain/world/WorldContext.js';
import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import { worldSight } from './WorldSight.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_CONFLICTS = 128;
const DEFAULT_ARRIVAL_RADIUS_M = 0.75;
const DEFAULT_RELAY_IN_PERSON_M = 3.0;
const DEFAULT_GUARD_REACH_M = 48;
const DEFAULT_VISIBLE_RADIUS_M = 65;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isFiniteNum = value => typeof value === 'number' && Number.isFinite(value);
const isSafeInt = value => typeof value === 'number' && Number.isSafeInteger(value);
const cleanZero = value => (value === 0 ? 0 : value);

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

function readTrimmed(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed === value ? trimmed : (trimmed.length > 0 ? trimmed : null);
}

function readPlain(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[key] = desc.value;
  }
  return out;
}

function readPosition(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const { x, y = 0, z } = raw;
  if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z)) return null;
  return { x: cleanZero(x), y: cleanZero(y), z: cleanZero(z) };
}

function distXZ(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function dist3D(a, b) {
  return Math.hypot(a.x - b.x, (a.y ?? 0) - (b.y ?? 0), a.z - b.z);
}

function readDomainId(source, fallback = SpatialDomainId.OVERWORLD) {
  if (!source || typeof source !== 'object') return fallback;
  if (isSafeInt(source.domainId)) return source.domainId;
  if (isSafeInt(source.unit?.domainId)) return source.unit.domainId;
  return fallback;
}

function readFloorId(source, fallback = 0) {
  if (!source || typeof source !== 'object') return fallback;
  if (isSafeInt(source.floorId)) return source.floorId;
  if (isSafeInt(source.unit?.floorId)) return source.unit.floorId;
  return fallback;
}

function normalizeAnchor(raw, fallbackId = null) {
  if (!raw || typeof raw !== 'object') return null;
  const id = readTrimmed(raw.id ?? raw.anchorId ?? raw.slotId ?? fallbackId);
  const pos = readPosition(raw.pos ?? raw.position ?? raw);
  if (!id || !pos) return null;
  return {
    id,
    pos,
    domainId: isSafeInt(raw.domainId) ? raw.domainId : SpatialDomainId.OVERWORLD,
    floorId: isSafeInt(raw.floorId) ? raw.floorId : 0,
    kind: readTrimmed(raw.kind) ?? null,
    sheltered: raw.sheltered === true || raw.kind === 'shelter',
    reachable: raw.reachable !== false,
  };
}

function normalizeReason(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  const clean = raw.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_|_$/g, '');
  return clean || fallback;
}

function isResidentEntity(entity) {
  return Boolean(
    entity && !entity.removed && entity.mesh
    && (/^(npc|.*_npc|rival_adventurer)$/.test(entity.kind) || entity.residentId),
  );
}

function buildSubjectKey(worldId, actorId) {
  const key = subjectKey({ worldId, kind: 'actor', id: actorId });
  return typeof key === 'string' ? key : null;
}

function buildQuestOverlay(questBinding) {
  const authored = questBinding.authored ? structuredClone(questBinding.authored) : {};
  const blockedVerbs = Array.isArray(questBinding.blockedVerbs)
    ? [...new Set(questBinding.blockedVerbs.filter(v => typeof v === 'string'))].sort(compareCodePoint)
    : [];
  if (blockedVerbs.length > 0 && !Array.isArray(authored.blockedVerbs)) {
    authored.blockedVerbs = blockedVerbs;
  }
  const essentialPolicy = questBinding.essentialPolicy ?? authored.essentialPolicy ?? 'KNOCKOUT_ONLY';
  const recruitable = questBinding.recruitable !== undefined
    ? questBinding.recruitable
    : (authored.recruitable !== undefined ? authored.recruitable : false);
  return Object.freeze({
    questId: questBinding.questId,
    instance: questBinding.instance,
    stageId: questBinding.stageId,
    castId: questBinding.castId,
    essentialPolicy,
    recruitable,
    blockedVerbs: Object.freeze(blockedVerbs),
    facts: Array.isArray(authored.facts) ? Object.freeze(structuredClone(authored.facts)) : Object.freeze([]),
    options: Array.isArray(authored.options) ? Object.freeze(structuredClone(authored.options)) : Object.freeze([]),
    authored: Object.freeze(authored),
  });
}

function posKey(pos) {
  return `pos:${Math.round(pos.x * 100)},${Math.round((pos.y ?? 0) * 100)},${Math.round(pos.z * 100)}`;
}

/**
 * Directional, lifecycle-scoped identity index binding live scene entities to
 * explicit population records, quest binder speaker bindings, inventory IDs,
 * canonical subject keys, verified anchors, and single-owner controllers.
 *
 * Never merges identities by display name or entity kind.
 */
export class ResidentScene {
  constructor(game, ports = {}) {
    this.game = game;
    this.ports = ports ?? {};
    this.byActorId = new Map();
    this.byEntity = new WeakMap();
    this.byResidentId = new Map();
    this.byQuestInstance = new Map();
    this.bySubjectKey = new Map();
    this.controllers = new Map();
    this.moveWriters = new Map();
    this.conflicts = [];
    this.epoch = 0;
    this.lastSpatialRevision = 0;
    this.arrivalRadiusM = isFiniteNum(this.ports.arrivalRadiusM) && this.ports.arrivalRadiusM > 0
      ? this.ports.arrivalRadiusM
      : DEFAULT_ARRIVAL_RADIUS_M;
  }

  getWorldId() {
    return readTrimmed(
      this.ports.worldId
      ?? this.game?.activeWorldId
      ?? this.game?.worldRarityBudgetManager?.worldId
      ?? this.game?.seedQuestRuntime?.worldId,
    ) ?? 'local';
  }

  getSpatialProbe() {
    if (this.ports.spatial !== undefined) return this.ports.spatial;
    if (this.game?.worldPorts?.spatial !== undefined) return this.game.worldPorts.spatial;
    return null;
  }

  getSpatialRevision() {
    const probe = this.getSpatialProbe();
    if (probe && typeof probe === 'object') {
      if (isSafeInt(probe.revision)) return probe.revision;
      if (typeof probe.getRevision === 'function') {
        try {
          const rev = probe.getRevision();
          if (isSafeInt(rev)) return rev;
        } catch {
          return this.lastSpatialRevision;
        }
      }
    }
    const swRev = this.game?.spatialWorld?.revision;
    if (isSafeInt(swRev)) return swRev;
    return 0;
  }

  readLivingResident(residentId) {
    const cleanId = readTrimmed(residentId);
    if (!cleanId) return null;
    const reg = this.game?.livingPopulationRegistry;
    if (!reg || typeof reg.getActor !== 'function') return null;
    const regWorld = readTrimmed(reg.worldId);
    const worldId = this.getWorldId();
    if (regWorld && regWorld !== worldId && regWorld !== 'world_local_default') return null;
    const live = reg.getActor(cleanId);
    return live && typeof live === 'object' ? live : null;
  }

  #recordConflict(entry) {
    if (this.conflicts.length >= MAX_CONFLICTS) this.conflicts.shift();
    this.conflicts.push(Object.freeze({ ...entry }));
  }

  claimController(actorId, ownerId) {
    const cleanActor = readTrimmed(actorId);
    const cleanOwner = readTrimmed(ownerId);
    if (!cleanActor || !cleanOwner) return Object.freeze({ ok: false, reason: 'invalid_controller_claim' });
    const existing = this.controllers.get(cleanActor);
    if (existing && existing !== cleanOwner) {
      this.#recordConflict({ reason: 'controller_conflict', actorId: cleanActor, ownerId: existing, attemptedBy: cleanOwner });
      return Object.freeze({ ok: false, reason: 'controller_conflict', ownerId: existing });
    }
    this.controllers.set(cleanActor, cleanOwner);
    return Object.freeze({ ok: true, actorId: cleanActor, ownerId: cleanOwner });
  }

  releaseController(actorId, ownerId) {
    const cleanActor = readTrimmed(actorId);
    if (!cleanActor) return Object.freeze({ ok: false, reason: 'invalid_actor' });
    const existing = this.controllers.get(cleanActor);
    if (!existing) return Object.freeze({ ok: true, released: false });
    if (ownerId !== undefined && existing !== ownerId) {
      return Object.freeze({ ok: false, reason: 'controller_mismatch', ownerId: existing });
    }
    this.controllers.delete(cleanActor);
    return Object.freeze({ ok: true, released: true });
  }

  getController(actorId) {
    return this.controllers.get(actorId) ?? null;
  }

  claimMoveWriter(actorId, tick, writerId) {
    const cleanActor = readTrimmed(actorId);
    const cleanWriter = readTrimmed(writerId);
    if (!cleanActor || !cleanWriter || !isSafeInt(tick)) return false;
    const prev = this.moveWriters.get(cleanActor);
    if (prev && prev.tick === tick && prev.writerId !== cleanWriter) {
      this.#recordConflict({ reason: 'duplicate_move_writer', actorId: cleanActor, tick, ownerId: prev.writerId, attemptedBy: cleanWriter });
      return false;
    }
    this.moveWriters.set(cleanActor, { tick, writerId: cleanWriter });
    return true;
  }

  getMoveWriter(actorId, tick) {
    const entry = this.moveWriters.get(actorId);
    if (!entry) return null;
    if (tick !== undefined && entry.tick !== tick) return null;
    return entry.writerId;
  }

  /**
   * Checks visibility and spatial evidence between two floor positions.
   * When a strict `spatial.check` probe is provided, never falls back to legacy
   * heuristics and fails closed on missing evidence, errors, or stale revisions.
   */
  checkSight(from, to, options = {}) {
    const a = readPosition(from);
    const b = readPosition(to);
    if (!a || !b) return Object.freeze({ ok: false, visible: false, reason: 'missing_position' });
    const baseDomain = isSafeInt(options.domainId) ? options.domainId : SpatialDomainId.OVERWORLD;
    const baseFloor = isSafeInt(options.floorId) ? options.floorId : 0;
    const fromDomain = isSafeInt(options.fromDomainId) ? options.fromDomainId : baseDomain;
    const toDomain = isSafeInt(options.toDomainId) ? options.toDomainId : baseDomain;
    const fromFloor = isSafeInt(options.fromFloorId) ? options.fromFloorId : baseFloor;
    const toFloor = isSafeInt(options.toFloorId) ? options.toFloorId : baseFloor;
    if (fromDomain !== toDomain) {
      return Object.freeze({ ok: false, visible: false, reason: 'domain_mismatch' });
    }
    if (fromFloor !== toFloor) {
      return Object.freeze({ ok: false, visible: false, reason: 'floor_mismatch' });
    }
    const revision = isSafeInt(options.revision) ? options.revision : this.getSpatialRevision();
    const probe = this.getSpatialProbe();
    if (probe !== null) {
      if (typeof probe.check !== 'function') {
        return Object.freeze({ ok: false, visible: false, reason: 'no_sight_evidence' });
      }
      let res;
      try {
        res = probe.check({ from: a, to: b, domainId: fromDomain, floorId: fromFloor, revision });
      } catch {
        return Object.freeze({ ok: false, visible: false, reason: 'probe_failed' });
      }
      if (res === true) return Object.freeze({ ok: true, visible: true, reason: null });
      if (res === false) return Object.freeze({ ok: true, visible: false, reason: 'occluded' });
      if (res === null || res === undefined) {
        return Object.freeze({ ok: false, visible: false, reason: 'no_sight_evidence' });
      }
      const plain = readPlain(res);
      if (!plain) return Object.freeze({ ok: false, visible: false, reason: 'probe_failed' });
      if (plain.revision !== undefined && plain.revision !== revision) {
        return Object.freeze({ ok: false, visible: false, reason: 'stale_revision' });
      }
      if (plain.ok === true && plain.visible === true) {
        return Object.freeze({ ok: true, visible: true, reason: null });
      }
      const fallback = plain.ok === false ? 'probe_failed' : 'occluded';
      return Object.freeze({ ok: false, visible: false, reason: normalizeReason(plain.reason, fallback) });
    }
    const override = this.ports.visible ?? this.game?.worldPorts?.visible;
    const hasSpatialWorld = typeof this.game?.spatialWorld?.hasLineOfSight === 'function';
    if (options.requireStrict === true && this.ports.requireSpatialEvidence === true
        && typeof override !== 'function' && !hasSpatialWorld) {
      return Object.freeze({ ok: false, visible: false, reason: 'no_sight_evidence' });
    }
    const visible = worldSight(this.game, a, b, override);
    return Object.freeze({ ok: true, visible: Boolean(visible), reason: visible ? null : 'occluded' });
  }

  sync({
    entities = this.game?.worldEntities ?? [],
    origin = this.game?.party?.[0]?.position ?? null,
    maxDistanceM = DEFAULT_VISIBLE_RADIUS_M,
    defs = null,
    questBinding = null,
    recruitedIds = null,
    hostileIds = null,
  } = {}) {
    const worldId = this.getWorldId();
    const spatialRevision = this.getSpatialRevision();
    const spatialChanged = spatialRevision !== this.lastSpatialRevision;
    this.lastSpatialRevision = spatialRevision;

    const prevByActor = new Map(this.byActorId);
    this.byActorId.clear();
    this.byEntity = new WeakMap();
    this.byResidentId.clear();
    this.byQuestInstance.clear();
    this.bySubjectKey.clear();
    this.conflicts = [];

    const originPos = readPosition(origin);
    const retained = [];
    const incoming = [];
    for (let i = 0; i < entities.length; i += 1) {
      const entity = entities[i];
      if (!isResidentEntity(entity)) continue;
      const actorId = readTrimmed(entity.id);
      const pos = readPosition(entity.mesh?.position);
      if (!actorId || !pos) continue;
      if (originPos && distXZ(pos, originPos) > maxDistanceM) continue;
      if (recruitedIds?.has(actorId) || hostileIds?.has(actorId)) continue;
      const prev = prevByActor.get(actorId);
      if (prev && prev.entity === entity) retained.push({ entity, actorId, pos });
      else incoming.push({ entity, actorId, pos });
    }
    const byOrder = (a, b) => compareCodePoint(a.actorId, b.actorId);
    retained.sort(byOrder);
    incoming.sort(byOrder);
    const ordered = [...retained, ...incoming];

    for (let i = 0; i < ordered.length; i += 1) {
      const { entity, actorId, pos } = ordered[i];
      if (this.byActorId.has(actorId)) {
        this.#recordConflict({ reason: 'duplicate_actor_id', actorId });
        continue;
      }
      const existingDef = defs?.get(actorId) ?? null;
      const explicitResidentId = readTrimmed(entity.residentId)
        ?? readTrimmed(entity.actorBinding?.residentId)
        ?? readTrimmed(existingDef?.residentId);
      if (explicitResidentId && this.byResidentId.has(explicitResidentId)) {
        this.#recordConflict({
          reason: 'duplicate_resident_binding',
          actorId,
          residentId: explicitResidentId,
          ownerActorId: this.byResidentId.get(explicitResidentId),
        });
        continue;
      }
      const declaredController = readTrimmed(entity.controllerOwner);
      const activeController = this.controllers.get(actorId);
      if (declaredController && activeController && declaredController !== activeController) {
        this.#recordConflict({
          reason: 'controller_conflict',
          actorId,
          ownerId: activeController,
          attemptedBy: declaredController,
        });
        continue;
      }
      if (declaredController && !activeController) {
        this.controllers.set(actorId, declaredController);
      }

      const live = explicitResidentId ? this.readLivingResident(explicitResidentId) : null;
      const inventoryId = readTrimmed(entity.inventoryId)
        ?? readTrimmed(live?.inventoryId)
        ?? readTrimmed(existingDef?.inventoryId)
        ?? actorId;
      const key = buildSubjectKey(worldId, actorId);
      if (key && this.bySubjectKey.has(key)) {
        this.#recordConflict({ reason: 'duplicate_subject_key', actorId, subjectKey: key });
        continue;
      }
      const residentSubjectKey = explicitResidentId && explicitResidentId !== actorId
        ? buildSubjectKey(worldId, explicitResidentId)
        : key;
      const prev = prevByActor.get(actorId);
      const sameIdentity = Boolean(
        prev
        && prev.entity === entity
        && prev.worldId === worldId
        && prev.residentId === (explicitResidentId ?? null)
        && prev.inventoryId === inventoryId,
      );
      const bindingEpoch = sameIdentity ? prev.epoch : ++this.epoch;
      const binding = {
        worldId,
        actorId,
        entity,
        subjectKey: key,
        residentId: explicitResidentId ?? null,
        residentSubjectKey,
        populationBound: Boolean(live),
        inventoryId,
        hasExplicitInventory: Boolean(readTrimmed(entity.inventoryId) || readTrimmed(live?.inventoryId)),
        domainId: readDomainId(entity),
        floorId: readFloorId(entity),
        position: pos,
        controllerOwner: this.controllers.get(actorId) ?? 'npc_ai',
        epoch: bindingEpoch,
        questBinding: null,
        questOverlay: null,
      };
      this.byActorId.set(actorId, binding);
      this.byEntity.set(entity, actorId);
      if (explicitResidentId) this.byResidentId.set(explicitResidentId, actorId);
      if (key) this.bySubjectKey.set(key, actorId);
    }

    // Release controller claims for actors that are no longer present, recruited, or hostile.
    for (const actorId of [...this.controllers.keys()]) {
      if (!this.byActorId.has(actorId) && !recruitedIds?.has(actorId) && !hostileIds?.has(actorId)) {
        const owner = this.controllers.get(actorId);
        if (owner === 'npc_ai' || owner === 'resident_interactions') this.controllers.delete(actorId);
      }
    }

    if (questBinding && typeof questBinding === 'object' && questBinding.explicitlyBound !== false) {
      this.#attachQuestBinding(questBinding, worldId);
    } else if (questBinding && typeof questBinding === 'object') {
      // Unbound spawned quest entity: only match its own explicit npcId/entityId if mounted.
      this.#attachQuestBinding(questBinding, worldId);
    }

    return { spatialChanged, spatialRevision };
  }

  #attachQuestBinding(questBinding, worldId) {
    if (questBinding.worldId && questBinding.worldId !== worldId) {
      this.#recordConflict({
        reason: 'cross_world_quest_binding',
        questId: questBinding.questId ?? null,
        instance: questBinding.instance ?? null,
        expectedWorldId: worldId,
        actualWorldId: questBinding.worldId,
      });
      return;
    }
    const instance = readTrimmed(questBinding.instance);
    if (!instance) return;
    let target = null;
    if (readTrimmed(questBinding.successorId)) {
      const succId = readTrimmed(questBinding.authorizedActorId ?? questBinding.successorId);
      target = succId ? (this.byActorId.get(succId) ?? null) : null;
      if (!target && succId) {
        const mapped = this.byResidentId.get(succId);
        if (mapped) target = this.byActorId.get(mapped) ?? null;
      }
    } else {
      const candidateActorId = readTrimmed(questBinding.actorId);
      const candidateEntityId = readTrimmed(questBinding.entityId);
      const candidateResidentId = readTrimmed(questBinding.residentId);
      if (candidateActorId && this.byActorId.has(candidateActorId)) {
        target = this.byActorId.get(candidateActorId);
      } else if (candidateEntityId && this.byActorId.has(candidateEntityId)) {
        target = this.byActorId.get(candidateEntityId);
      } else if (candidateResidentId && this.byResidentId.has(candidateResidentId)) {
        target = this.byActorId.get(this.byResidentId.get(candidateResidentId)) ?? null;
      }
    }
    if (!target) return;
    const priorOwner = this.byQuestInstance.get(instance);
    if (priorOwner && priorOwner !== target.actorId) {
      this.#recordConflict({
        reason: 'duplicate_quest_binding',
        instance,
        ownerActorId: priorOwner,
        attemptedActorId: target.actorId,
      });
      return;
    }
    target.questBinding = questBinding;
    target.questOverlay = buildQuestOverlay(questBinding);
    this.byQuestInstance.set(instance, target.actorId);
  }

  get(actorId) {
    return this.byActorId.get(actorId) ?? null;
  }

  getByEntity(entity) {
    if (!entity || typeof entity !== 'object') return null;
    const actorId = this.byEntity.get(entity);
    return actorId ? (this.byActorId.get(actorId) ?? null) : null;
  }

  actorIdForResident(residentId) {
    return this.byResidentId.get(residentId) ?? null;
  }

  residentIdForActor(actorId) {
    return this.byActorId.get(actorId)?.residentId ?? null;
  }

  getByQuestInstance(instance) {
    const actorId = this.byQuestInstance.get(instance);
    return actorId ? (this.byActorId.get(actorId) ?? null) : null;
  }

  getBySubjectKey(key) {
    const actorId = this.bySubjectKey.get(key);
    return actorId ? (this.byActorId.get(actorId) ?? null) : null;
  }

  isManaged(actorId) {
    return this.byActorId.has(actorId);
  }

  listBindings() {
    return [...this.byActorId.values()].sort((a, b) => compareCodePoint(a.actorId, b.actorId));
  }

  getConflicts() {
    return Object.freeze([...this.conflicts]);
  }

  reset() {
    this.byActorId.clear();
    this.byEntity = new WeakMap();
    this.byResidentId.clear();
    this.byQuestInstance.clear();
    this.bySubjectKey.clear();
    this.controllers.clear();
    this.moveWriters.clear();
    this.conflicts = [];
  }

  resolveAnchor(slotId, actorId, frame) {
    const cleanId = readTrimmed(slotId);
    if (!cleanId) return null;
    const fromPort = this.ports.resolveAnchor?.(cleanId, actorId, frame)
      ?? this.game?.worldPorts?.resolveAnchor?.(cleanId, actorId, frame);
    const normPort = normalizeAnchor(fromPort, cleanId);
    if (normPort) return normPort;
    const fromDirector = this.game?.worldDirector?.resolveSlotAnchor?.(cleanId)
      ?? this.game?.worldDirector?.getSlotPosition?.(cleanId);
    return normalizeAnchor(fromDirector, cleanId);
  }

  collectAnchors(actorId, frame, { entity, live, schedule, dutyState } = {}) {
    const map = new Map();
    const add = (raw, fallbackId = null) => {
      const norm = normalizeAnchor(raw, fallbackId);
      if (norm && !map.has(norm.id)) map.set(norm.id, norm);
    };
    const addCollection = source => {
      if (!source) return;
      if (typeof source === 'function') {
        const res = source(actorId, frame);
        if (Array.isArray(res)) for (const item of res) add(item);
        return;
      }
      if (source instanceof Map) {
        for (const [key, val] of source.entries()) add(val, key);
        return;
      }
      if (Array.isArray(source)) {
        for (const item of source) add(item);
      }
    };
    // Entity-declared anchors first so explicit actor anchors take precedence.
    addCollection(entity?.anchors);
    add(entity?.workplaceAnchor, live?.workplaceSlotId ?? entity?.workplaceSlotId);
    add(entity?.homeAnchor, live?.homeSlotId ?? entity?.homeSlotId);
    add(entity?.shelterAnchor, entity?.shelterAnchorId);
    add(entity?.postAnchor, dutyState?.postSlotId ?? entity?.postSlotId);
    addCollection(this.ports.anchors);
    if (this.game?.worldPorts?.anchors !== this.ports.anchors) {
      addCollection(this.game?.worldPorts?.anchors);
    }
    addCollection(this.game?.settlementAnchors);
    addCollection(this.game?.residentAnchors);

    const slotIds = [
      schedule?.locationSlotId,
      dutyState?.postSlotId,
      live?.workplaceSlotId,
      live?.homeSlotId,
      live?.favoriteTavernSlotId,
    ];
    for (let i = 0; i < slotIds.length; i += 1) {
      const sid = readTrimmed(slotIds[i]);
      if (sid && !map.has(sid)) {
        const resolved = this.resolveAnchor(sid, actorId, frame);
        if (resolved) map.set(resolved.id, resolved);
      }
    }
    return map;
  }

  findCurrentAnchorId(pos, domainId, floorId, anchorMap, preferredId = null) {
    if (!pos) return null;
    const matches = [];
    for (const anchor of anchorMap.values()) {
      if (anchor.domainId !== domainId || anchor.floorId !== floorId) continue;
      if (distXZ(pos, anchor.pos) <= this.arrivalRadiusM) matches.push(anchor.id);
    }
    if (matches.length === 0) return null;
    if (preferredId && matches.includes(preferredId)) return preferredId;
    matches.sort(compareCodePoint);
    return matches[0];
  }

  findNearestShelter(actorId, frame, pos, domainId, floorId, anchorMap, entity, blockedTargets, spatialRevision) {
    const custom = this.ports.resolveShelter?.(actorId, frame) ?? entity?.shelterAnchor ?? null;
    if (custom) {
      const norm = normalizeAnchor(custom, custom.id ?? 'shelter');
      if (norm && norm.domainId === domainId && norm.floorId === floorId) {
        const isBlocked = this.#isTargetBlocked(blockedTargets, actorId, norm.id, spatialRevision);
        const reachable = norm.reachable !== false && !isBlocked;
        if (!anchorMap.has(norm.id)) anchorMap.set(norm.id, { ...norm, sheltered: true, reachable });
        return { id: norm.id, pos: norm.pos, reachable };
      }
    }
    let best = null;
    let bestDist = Infinity;
    const candidates = [...anchorMap.values()].sort((a, b) => compareCodePoint(a.id, b.id));
    for (let i = 0; i < candidates.length; i += 1) {
      const anchor = candidates[i];
      if (!anchor.sheltered || anchor.domainId !== domainId || anchor.floorId !== floorId) continue;
      const isBlocked = this.#isTargetBlocked(blockedTargets, actorId, anchor.id, spatialRevision);
      if (anchor.reachable === false || isBlocked) continue;
      const d = distXZ(pos, anchor.pos);
      if (d < bestDist) {
        bestDist = d;
        best = anchor;
      }
    }
    return best ? { id: best.id, pos: best.pos, reachable: true } : null;
  }

  findNearestGuard(actorId, pos, domainId, floorId, visible, brain, anchorMap, blockedTargets, spatialRevision) {
    let best = null;
    let bestDist = Infinity;
    const candidates = [...visible.values()].sort((a, b) => compareCodePoint(a.id, b.id));
    for (let i = 0; i < candidates.length; i += 1) {
      const other = candidates[i];
      if (!other || other.removed || other.id === actorId || other.isGuard !== true) continue;
      if (other.alive === false) continue;
      const gState = brain?.get?.(other.id);
      if (gState && gState.controller !== 'npc_ai') continue;
      if (readDomainId(other) !== domainId || readFloorId(other) !== floorId) continue;
      const gPos = readPosition(other.mesh?.position);
      if (!gPos) continue;
      const d = distXZ(pos, gPos);
      if (d > DEFAULT_GUARD_REACH_M) continue;
      if (d < bestDist) {
        bestDist = d;
        best = { entity: other, pos: gPos };
      }
    }
    if (!best) return { guardId: null, guardAnchorId: null, guardReachable: false };
    const anchorId = `guard:${best.entity.id}`;
    const isBlocked = this.#isTargetBlocked(blockedTargets, actorId, anchorId, spatialRevision);
    anchorMap.set(anchorId, {
      id: anchorId,
      pos: best.pos,
      domainId,
      floorId,
      kind: 'guard',
      sheltered: false,
      reachable: !isBlocked,
    });
    return { guardId: best.entity.id, guardAnchorId: anchorId, guardReachable: !isBlocked };
  }

  #isTargetBlocked(blockedTargets, actorId, targetKey, spatialRevision) {
    if (!blockedTargets || !targetKey) return false;
    const actorMap = blockedTargets.get(actorId);
    if (!actorMap) return false;
    const rec = actorMap.get(targetKey);
    return Boolean(rec && rec.spatialRevision === spatialRevision);
  }

  collectRelayTargets(actorId, pos, domainId, floorId, visible, registry, anchorMap, blockedTargets, spatialRevision) {
    if (typeof registry?.getSocialEdgesForActor !== 'function') return [];
    const edges = registry.getSocialEdgesForActor(actorId);
    if (!Array.isArray(edges) || edges.length === 0) return [];
    const peerIds = new Set();
    for (let i = 0; i < edges.length; i += 1) {
      const edge = edges[i];
      if (!edge || edge.active === false || edge.hostile === true) continue;
      const other = edge.fromActorId === actorId ? edge.toActorId
        : (edge.toActorId === actorId ? edge.fromActorId : null);
      if (other && other !== actorId) peerIds.add(other);
    }
    const sorted = [...peerIds].sort(compareCodePoint);
    const out = [];
    for (let i = 0; i < sorted.length; i += 1) {
      const peerId = sorted[i];
      const peer = visible.get(peerId);
      if (!peer || peer.removed || peer.alive === false) continue;
      const peerDomain = readDomainId(peer);
      const peerFloor = readFloorId(peer);
      if (peerDomain !== domainId || peerFloor !== floorId) continue;
      const peerPos = readPosition(peer.mesh?.position);
      if (!peerPos) continue;
      const anchorId = `actor:${peerId}`;
      const isBlocked = this.#isTargetBlocked(blockedTargets, actorId, anchorId, spatialRevision);
      if (!anchorMap.has(anchorId)) {
        anchorMap.set(anchorId, {
          id: anchorId,
          pos: peerPos,
          domainId: peerDomain,
          floorId: peerFloor,
          kind: 'actor',
          sheltered: false,
          reachable: !isBlocked,
        });
      }
      const inRange = dist3D(pos, peerPos) <= DEFAULT_RELAY_IN_PERSON_M;
      const inPerson = inRange && this.checkSight(pos, peerPos, {
        domainId, floorId, revision: spatialRevision, requireStrict: true,
      }).visible;
      out.push({
        actorId: peerId,
        anchorId,
        pos: peerPos,
        domainId: peerDomain,
        floorId: peerFloor,
        reachable: !isBlocked,
        inPerson,
      });
    }
    return out;
  }

  plannerContextFor(actorId, frame, {
    binding,
    live,
    schedule,
    visible,
    brain,
    registry,
    blockedTargets,
    dutyState,
    spatialRevision,
  } = {}) {
    const entity = binding?.entity ?? visible?.get(actorId);
    const pos = readPosition(entity?.mesh?.position);
    const domainId = binding?.domainId ?? readDomainId(entity);
    const floorId = binding?.floorId ?? readFloorId(entity);
    const rev = isSafeInt(spatialRevision) ? spatialRevision : this.getSpatialRevision();
    const anchorMap = this.collectAnchors(actorId, frame, { entity, live, schedule, dutyState });
    const shelter = pos
      ? this.findNearestShelter(actorId, frame, pos, domainId, floorId, anchorMap, entity, blockedTargets, rev)
      : null;
    const guard = pos && visible
      ? this.findNearestGuard(actorId, pos, domainId, floorId, visible, brain, anchorMap, blockedTargets, rev)
      : { guardId: null, guardAnchorId: null, guardReachable: false };
    const relayTargets = pos && visible
      ? this.collectRelayTargets(actorId, pos, domainId, floorId, visible, registry, anchorMap, blockedTargets, rev)
      : [];
    const currentAnchorId = this.findCurrentAnchorId(
      pos, domainId, floorId, anchorMap, schedule?.locationSlotId ?? dutyState?.postSlotId ?? null,
    );
    const interrupt = brain?.getInterrupt?.(actorId) ?? null;
    const investigateLoc = interrupt?.kind === 'investigate' ? readPosition(interrupt.location) : null;
    const arrived = Boolean(
      pos && investigateLoc
      && (interrupt.domainId === null || interrupt.domainId === domainId)
      && (interrupt.floorId === null || interrupt.floorId === floorId)
      && distXZ(pos, investigateLoc) <= this.arrivalRadiusM,
    );
    const anchors = [...anchorMap.values()]
      .sort((a, b) => compareCodePoint(a.id, b.id))
      .map(a => {
        const blocked = this.#isTargetBlocked(blockedTargets, actorId, a.id, rev);
        return {
          id: a.id,
          pos: { x: a.pos.x, y: a.pos.y, z: a.pos.z },
          domainId: a.domainId,
          floorId: a.floorId,
          ...(blocked ? { reachable: false } : (a.reachable === false ? { reachable: false } : null)),
        };
      });
    const investigateBlocked = Boolean(
      interrupt?.kind === 'investigate' && !interrupt.anchorId && investigateLoc
      && this.#isTargetBlocked(blockedTargets, actorId, posKey(investigateLoc), rev),
    );
    const context = {
      worldId: this.getWorldId(),
      anchors,
      currentAnchorId,
      domainId,
      floorId,
      spatialRevision: rev,
      guardId: guard.guardId,
      guardAnchorId: guard.guardAnchorId,
      guardReachable: guard.guardReachable,
      shelter,
      relayTargets,
      includeExecution: true,
      ...(arrived ? { arrived: true } : null),
      ...(investigateBlocked ? { pathBlocked: true } : null),
    };
    return context;
  }
}
