import { LivingNpcEngine } from '../ai/npc/LivingNpcEngine.js';
import { WitnessAndDisposition } from '../ai/npc/WitnessAndDisposition.js';
import { gpToCp } from '../domain/economy/EconomyLedger.js';
import { createResidentProfessions } from '../domain/professions/ResidentProfessions.js';
import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';
import { ResidentScene } from './ResidentScene.js';
import {
  RESIDENT_INTERACT_RANGE_M,
  createResidentRoomAuthority,
  evaluateResidentEligibility,
} from './ResidentAuthority.js';

const DEFAULT_REPORT_CONTACT_M = 3;
const DEFAULT_RELAY_CONTACT_M = 6;
const DEFAULT_QUOTE_TTL_SEC = 60;
const MAX_QUOTES = 128;
const MAX_EXECUTED_QUOTES = 256;
const MOVE_WRITER_ID = 'resident_interactions';
const DEFAULT_STEP_BUDGET = Object.freeze({
  maxPathsPerStep: 8,
  maxPathNodes: 180,
  maxDepth: 5,
  maxNodes: 48,
});
const DEF_COPY_KEYS = [
  'authored', 'stats', 'factionId', 'recruitable', 'essentialPolicy',
  'trade', 'preferences', 'professionId', 'ceiling', 'tags',
  'homeSlotId', 'workplaceSlotId', 'scheduleId',
];

const isFiniteNum = value => typeof value === 'number' && Number.isFinite(value);
const isSafeInt = value => typeof value === 'number' && Number.isSafeInteger(value);
const readTrimmed = value => (typeof value === 'string' && value.trim().length > 0 ? value.trim() : null);
const readOptionalInt = value => (isSafeInt(value) ? value : null);
const readDomainId = (obj, fallback = SpatialDomainId.OVERWORLD) =>
  (isSafeInt(obj?.domainId) ? obj.domainId : (isSafeInt(obj?.unit?.domainId) ? obj.unit.domainId : fallback));
const readFloorId = (obj, fallback = 0) =>
  (isSafeInt(obj?.floorId) ? obj.floorId : (isSafeInt(obj?.unit?.floorId) ? obj.unit.floorId : fallback));
const nearby = (e, p) => Math.hypot(e.mesh.position.x - p.x, e.mesh.position.z - p.z);
const distXZ = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const dist3D = (a, b) => Math.hypot(a.x - b.x, (a.y ?? 0) - (b.y ?? 0), a.z - b.z);
const plainPos = raw => {
  if (!raw || typeof raw !== 'object') return null;
  const { x, y = 0, z } = raw;
  if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z)) return null;
  return { x: x === 0 ? 0 : x, y: y === 0 ? 0 : y, z: z === 0 ? 0 : z };
};
const posKey = pos => `pos:${Math.round(pos.x * 100)},${Math.round((pos.y ?? 0) * 100)},${Math.round(pos.z * 100)}`;
const resident = e => !e.removed && e.mesh && (/^(npc|.*_npc|rival_adventurer)$/.test(e.kind) || e.residentId);
const reject = (reasonZh, code) => (code ? { ok: false, code, reasonZh } : { ok: false, reasonZh });

function readOwnValue(obj, key) {
  if (!obj || typeof obj !== 'object') return { found: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !Object.prototype.hasOwnProperty.call(desc, 'value')) return { found: false, value: undefined };
  return { found: true, value: desc.value };
}

const DISABLED_PROFESSION_SIDE_EFFECTS = Object.freeze({
  ordersCreated: false,
  assetsGranted: false,
  quotesIssued: false,
  hostilityChanged: false,
  passportWritten: false,
});
const DISABLED_PROFESSION_QUERY = Object.freeze({
  ok: false,
  reason: 'professions_disabled',
  enabled: false,
  bound: false,
  canAdviseCraft: false,
  canProvidePostCapability: false,
  canOccupyWorkplace: false,
  canOccupyCraftWorkshop: false,
  adviceMode: 'none',
  hints: Object.freeze([]),
  readOnly: true,
  sideEffects: DISABLED_PROFESSION_SIDE_EFFECTS,
});
const DISABLED_PROFESSION_HINTS = Object.freeze({
  ok: false,
  reason: 'professions_disabled',
  adviceMode: 'none',
  canAdviseCraft: false,
  canProvidePostCapability: false,
  canOccupyWorkplace: false,
  legacyDisplayLabelZh: null,
  summaryZh: null,
  hints: Object.freeze([]),
  facts: Object.freeze([]),
  options: Object.freeze([]),
  readOnly: true,
  sideEffects: DISABLED_PROFESSION_SIDE_EFFECTS,
});

function readSeedResidents(container) {
  const seed = readOwnValue(container, 'seed');
  if (!seed.found || !seed.value || typeof seed.value !== 'object') return undefined;
  const flag = readOwnValue(seed.value, 'residents');
  return flag.found && typeof flag.value === 'boolean' ? flag.value : undefined;
}

function readSeedGrowthProfessions(container) {
  const seed = readOwnValue(container, 'seed');
  if (!seed.found || !seed.value || typeof seed.value !== 'object' || Array.isArray(seed.value)) {
    return undefined;
  }
  const growth = readOwnValue(seed.value, 'growth');
  if (!growth.found) return undefined;
  if (growth.value === false || growth.value === null) return false;
  if (typeof growth.value !== 'object' || Array.isArray(growth.value)) return false;
  const flag = readOwnValue(growth.value, 'professions');
  return flag.found && flag.value === true;
}

function readGrowthPort(container, key) {
  if (!container || typeof container !== 'object') return undefined;
  const gp = readOwnValue(container, 'growthPorts');
  if (gp.found && gp.value && typeof gp.value === 'object' && !Array.isArray(gp.value)) {
    const inner = readOwnValue(gp.value, key);
    if (inner.found && inner.value !== undefined) return inner.value;
  }
  const direct = readOwnValue(container, key);
  return direct.found ? direct.value : undefined;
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

function parseOfferPriceCp(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const hasCp = raw.unitPriceCp !== undefined || raw.priceCp !== undefined;
  const hasGp = raw.unitPriceGp !== undefined || raw.priceGp !== undefined;
  if (!hasCp && !hasGp) return null;
  let cp = null;
  if (hasCp) {
    const val = raw.unitPriceCp ?? raw.priceCp;
    if (!isSafeInt(val) || val <= 0) return null;
    cp = val;
  }
  if (hasGp) {
    const conv = gpToCp(raw.unitPriceGp ?? raw.priceGp);
    if (conv === null || conv <= 0) return null;
    if (cp !== null && cp !== conv) return null;
    cp = conv;
  }
  return cp;
}

function mergeById(baseList, extraList) {
  const out = [];
  const seen = new Set();
  for (const list of [baseList, extraList]) {
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      const key = typeof item === 'string' ? item : readTrimmed(item?.id);
      if (key && seen.has(key)) continue;
      if (key) seen.add(key);
      out.push(item);
    }
  }
  return out;
}

function normalizeStepBudget(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_STEP_BUDGET;
  return {
    maxPathsPerStep: isSafeInt(raw.maxPathsPerStep) && raw.maxPathsPerStep >= 0
      ? raw.maxPathsPerStep
      : DEFAULT_STEP_BUDGET.maxPathsPerStep,
    maxPathNodes: isSafeInt(raw.maxPathNodes) && raw.maxPathNodes >= 1
      ? Math.min(180, raw.maxPathNodes)
      : DEFAULT_STEP_BUDGET.maxPathNodes,
    maxDepth: isSafeInt(raw.maxDepth) && raw.maxDepth >= 0 ? Math.min(5, raw.maxDepth) : DEFAULT_STEP_BUDGET.maxDepth,
    maxNodes: isSafeInt(raw.maxNodes) && raw.maxNodes >= 0 ? Math.min(48, raw.maxNodes) : DEFAULT_STEP_BUDGET.maxNodes,
  };
}

function copyPositionTo(target, pos) {
  if (!target || !pos) return;
  if (typeof target.set === 'function') target.set(pos.x, pos.y ?? 0, pos.z);
  else {
    target.x = pos.x;
    target.y = pos.y ?? 0;
    target.z = pos.z;
  }
}

export class ResidentInteractions {
  constructor(game, raid, ports = {}) {
    this.game = game;
    this.raid = raid;
    this.ports = ports ?? {};
    this.sequence = 0;
    this.revision = 0;
    this._lastGameSec = 0;
    this._lastFrame = null;
    this.scheduleSlot = null;
    this.defs = new Map();
    this.reports = new Map();
    this.visible = new Map();
    this.bounties = new Map();
    this._recordedIds = new Set();
    this._dutyState = new Map();
    this._recruitedOrigins = new Map();
    this._activeHostiles = new Map();
    this._protectedDown = new Set();
    this._successors = new Map();
    this._quotes = new Map();
    this._quoteSeq = 0;
    this._executedQuotes = new Map();
    this._activeMoves = new Map();
    this._blockedTargets = new Map();
    this._lastActions = new Map();
    this._execStats = { moves: 0, arrivals: 0, signals: 0, blocked: 0, deferred: 0, rejected: 0, stale: 0 };
    this._residentProfessions = null;
    this._pendingTalkKnownMaterials = undefined;
    this._activeRoomAuthority = null;

    this.scene = new ResidentScene(game, this.ports);
    this.worldId = this.scene.getWorldId();

    // Construct WitnessAndDisposition strictly before LivingNpcEngine.
    this.witness = new WitnessAndDisposition({
      worldId: this.worldId,
      lineOfSight: (from, to, actorId, event) => {
        const p = event?.payload ?? event ?? null;
        const observer = actorId ? this.visible.get(actorId) : null;
        const fromDomain = readOptionalInt(p?.fromDomainId)
          ?? (observer ? readDomainId(observer) : readOptionalInt(p?.domainId))
          ?? SpatialDomainId.OVERWORLD;
        const toDomain = readOptionalInt(p?.toDomainId) ?? readOptionalInt(p?.domainId) ?? fromDomain;
        const fromFloor = readOptionalInt(p?.fromFloorId)
          ?? (observer ? readFloorId(observer) : readOptionalInt(p?.floorId))
          ?? 0;
        const toFloor = readOptionalInt(p?.toFloorId) ?? readOptionalInt(p?.floorId) ?? fromFloor;
        const check = this.scene.checkSight(from, to, {
          domainId: toDomain,
          floorId: toFloor,
          fromDomainId: fromDomain,
          toDomainId: toDomain,
          fromFloorId: fromFloor,
          toFloorId: toFloor,
          revision: this.scene.getSpatialRevision(),
          requireStrict: true,
        });
        if (check.visible) return true;
        return { ok: false, visible: false, reason: check.reason ?? 'occluded' };
      },
      ...(this.ports.reportRadiusM !== undefined ? { reportRadiusM: this.ports.reportRadiusM } : null),
      ...(this.ports.soundRadiusM !== undefined ? { soundRadiusM: this.ports.soundRadiusM } : null),
      ...(this.ports.defaultTtlSec !== undefined ? { defaultTtlSec: this.ports.defaultTtlSec } : null),
    });

    const registry = {
      listActorIds: () => [...this.visible.keys()],
      getActor: id => this.#getRegistryActor(id),
      getSocialEdgesForActor: actorId => this.#getSocialEdgesForActor(actorId),
      resolveFallbackActorBinding: req => this.#resolveFallbackActorBinding(req),
    };
    this._registryAdapter = registry;

    const schedules = this.ports.schedules ? {
      getResidentSchedule: actorId => {
        if (!this.#isResidentsEnabled()) return null;
        const mappedId = this.scene.residentIdForActor(actorId) ?? this.defs.get(actorId)?.residentId ?? actorId;
        const slot = this.ports.schedules.getResidentSchedule?.(mappedId)
          ?? (mappedId !== actorId ? this.ports.schedules.getResidentSchedule?.(actorId) : null);
        return this.#applyDutyToSlot(actorId, slot);
      },
      scheduleAt: (scheduleId, frame) => {
        if (!this.#isResidentsEnabled()) return null;
        const mappedId = this.scene.residentIdForActor(scheduleId) ?? this.defs.get(scheduleId)?.residentId ?? scheduleId;
        const slot = this.ports.schedules.scheduleAt?.(mappedId, frame)
          ?? (mappedId !== scheduleId ? this.ports.schedules.scheduleAt?.(scheduleId, frame) : null);
        return this.#applyDutyToSlot(scheduleId, slot);
      },
    } : undefined;

    const dialogue = {
      contextFor: (actorId, frame, playerId, originalNpcId) =>
        this.#dialogueContextFor(actorId, frame, playerId, originalNpcId),
      ...(this.ports.dialogue?.buildTopicChipsUiList
        ? { buildTopicChipsUiList: (...args) => this.ports.dialogue.buildTopicChipsUiList(...args) }
        : null),
      ...(this.ports.dialogue?.onFlavor
        ? { onFlavor: (...args) => this.ports.dialogue.onFlavor(...args) }
        : null),
    };

    const planner = typeof this.ports.planner === 'function' ? this.ports.planner : {
      ...this.ports.planner,
      ...(readOwnValue(this.ports.planner, 'useDefaultPolicyExtras').value === true
        ? { useDefaultPolicyExtras: true }
        : null),
      contextFor: (actorId, frame) => this.#plannerContextFor(actorId, frame),
    };

    const residentsEnabled = this.#isResidentsEnabled();
    const chooseIntent = this.#resolveChooseIntent();
    this.brain = new LivingNpcEngine({
      worldId: this.worldId,
      witness: this.witness,
      stepBudget: residentsEnabled ? normalizeStepBudget(this.ports.stepBudget) : null,
      residentsEnabled,
      ...(chooseIntent ? { chooseIntent } : null),
      registry,
      schedules,
      affinity: game.affinityService,
      dialogue,
      llm: this.ports.llm,
      planner,
      roll: this.ports.roll,
      readInventory: id => this.#readInventoryQuote(id),
    });
  }

  #isResidentsEnabled() {
    const fromPorts = readSeedResidents(this.ports);
    if (fromPorts !== undefined) return fromPorts;
    const fromWorld = readSeedResidents(this.game?.worldPorts);
    return fromWorld === true;
  }

  #isProfessionsEnabled() {
    const fromPorts = readSeedGrowthProfessions(this.ports);
    if (fromPorts !== undefined) return fromPorts;
    const fromWorld = readSeedGrowthProfessions(this.game?.worldPorts);
    return fromWorld === true;
  }

  #isInRoom() {
    return Boolean(this.game?.multiplayerRuntime?.session?.roomId || this._activeRoomAuthority?.isActive());
  }

  #currentProfessionAuthority() {
    const session = this.game?.multiplayerRuntime?.session;
    const inRoom = Boolean(session?.roomId || this._activeRoomAuthority?.isActive());
    if (inRoom) {
      const role = session?.role ?? session?.authority;
      if (role === 'guest' || role === 'host') return { authority: role, inRoom: true };
      return { authority: session?.isHost === false ? 'guest' : 'host', inRoom: true };
    }
    const seedAuth = this.game?.seedSession?.authority;
    if (seedAuth === 'guest' || seedAuth === 'host' || seedAuth === 'solo') {
      return { authority: seedAuth, inRoom: false };
    }
    const portAuth = readOwnValue(this.ports, 'authority');
    if (portAuth.found && (portAuth.value === 'guest' || portAuth.value === 'host' || portAuth.value === 'solo')) {
      return { authority: portAuth.value, inRoom: false };
    }
    return { authority: 'solo', inRoom: false };
  }

  #lookupGrowthPort(key) {
    const fromPorts = readGrowthPort(this.ports, key);
    if (fromPorts !== undefined) return fromPorts;
    return readGrowthPort(this.game?.worldPorts, key);
  }

  #getResidentProfessions() {
    const injected = this.#lookupGrowthPort('residentProfessions');
    if (injected && typeof injected.queryResident === 'function' && typeof injected.buildDialogueHints === 'function') {
      return injected;
    }
    if (!this._residentProfessions) {
      const progress = this.#lookupGrowthPort('professionProgress');
      const hasProgress = progress && (typeof progress === 'function' || typeof progress.read === 'function');
      this._residentProfessions = createResidentProfessions({
        worldId: this.worldId,
        ...(hasProgress ? { progress } : null),
      });
    }
    return this._residentProfessions;
  }

  #buildProfessionQuery(npcId, options = {}) {
    const { authority, inRoom } = this.#currentProfessionAuthority();
    const base = {
      enabled: true,
      authority,
      inRoom,
      worldId: this.worldId,
    };
    if (authority === 'guest' || inRoom) return base;
    if (typeof npcId !== 'string' || npcId.length === 0 || npcId.trim() !== npcId) {
      return { ...base, residentId: null };
    }
    const binding = this.scene.get(npcId);
    if (!binding) {
      const conflict = this.scene.getConflicts().find(
        c => c.actorId === npcId && c.reason === 'duplicate_resident_binding',
      );
      if (conflict && typeof conflict.residentId === 'string') {
        return {
          ...base,
          actorId: npcId,
          residentId: conflict.residentId,
          binding: { actorId: npcId, residentId: conflict.residentId, worldId: this.worldId, duplicate: true },
        };
      }
      const rawEntity = this.visible.get(npcId) ?? this.game.worldEntities?.find(e => e?.id === npcId);
      const rawResId = typeof rawEntity?.residentId === 'string' && rawEntity.residentId.trim() === rawEntity.residentId
        && rawEntity.residentId.length > 0 ? rawEntity.residentId : null;
      if (rawResId) {
        return {
          ...base,
          actorId: npcId,
          residentId: rawResId,
          binding: { actorId: npcId, residentId: rawResId, worldId: this.worldId, populationBound: false },
        };
      }
      return { ...base, actorId: npcId, residentId: null };
    }

    const explicitResidentId = binding.residentId;
    if (!explicitResidentId) {
      return {
        ...base,
        actorId: npcId,
        residentId: null,
        binding: { actorId: npcId, residentId: null, worldId: binding.worldId, populationBound: false },
      };
    }

    const entity = binding.entity ?? this.visible.get(npcId) ?? null;
    const def = this.defs.get(npcId) ?? null;
    const live = binding.populationBound ? this.scene.readLivingResident(explicitResidentId) : null;

    let rawSchedule = null;
    if (this.ports.schedules) {
      rawSchedule = this.ports.schedules.getResidentSchedule?.(explicitResidentId)
        ?? this.ports.schedules.scheduleAt?.(live?.scheduleId ?? def?.scheduleId ?? explicitResidentId, this._lastFrame)
        ?? null;
    }
    if (!rawSchedule) rawSchedule = live?.currentSchedule ?? def?.currentSchedule ?? null;
    const adjustedSchedule = this.#applyDutyToSlot(npcId, rawSchedule);

    const rawDuty = this._dutyState.get(npcId);
    let duty = null;
    if (rawDuty && typeof rawDuty.onDuty === 'boolean') {
      duty = {
        onDuty: rawDuty.onDuty,
        ...(typeof rawDuty.postSlotId === 'string' && rawDuty.postSlotId.trim() === rawDuty.postSlotId
          && rawDuty.postSlotId.length > 0 ? { postSlotId: rawDuty.postSlotId } : null),
      };
    } else if (typeof entity?.onDuty === 'boolean') {
      duty = {
        onDuty: entity.onDuty,
        ...(typeof entity.postSlotId === 'string' && entity.postSlotId.trim() === entity.postSlotId
          && entity.postSlotId.length > 0 ? { postSlotId: entity.postSlotId } : null),
      };
    }

    let npcLife = options.npcLife !== undefined ? options.npcLife : null;
    if (options.npcLife === undefined) {
      try {
        const readNpcLife = this.#lookupGrowthPort('readNpcLife');
        if (typeof readNpcLife === 'function') {
          npcLife = readNpcLife(explicitResidentId, npcId) ?? null;
        } else if (typeof this.game?.npcLifeDirector?.getBoundResidentOccupation === 'function') {
          npcLife = this.game.npcLifeDirector.getBoundResidentOccupation(explicitResidentId, this.worldId) ?? null;
        }
      } catch {
        npcLife = null;
      }
    }

    let employment = options.employment !== undefined ? options.employment : null;
    if (options.employment === undefined) {
      try {
        const readEmployment = this.#lookupGrowthPort('readEmployment');
        if (typeof readEmployment === 'function') {
          employment = readEmployment(explicitResidentId, npcId) ?? null;
        } else if (typeof this.game?.premisesManager?.findStaffByResidentId === 'function') {
          employment = this.game.premisesManager.findStaffByResidentId(explicitResidentId, this.worldId) ?? null;
        }
      } catch {
        employment = null;
      }
    }

    const domainId = binding.domainId;
    const floorId = binding.floorId;
    const location = { domainId, floorId };
    const workplaceSlotId = options.targetWorkplaceSlotId
      ?? duty?.postSlotId
      ?? live?.workplaceSlotId
      ?? employment?.assignedPlacementId
      ?? null;
    if (entity && typeof workplaceSlotId === 'string' && workplaceSlotId.length > 0) {
      const anchorMap = this.scene.collectAnchors(npcId, this._lastFrame, {
        entity,
        live,
        schedule: adjustedSchedule,
        dutyState: rawDuty ?? null,
      });
      if (anchorMap.has(workplaceSlotId)) {
        const anchor = anchorMap.get(workplaceSlotId);
        location.workplaceSlotId = workplaceSlotId;
        location.workplaceDomainId = anchor.domainId;
        location.workplaceFloorId = anchor.floorId;
        location.currentAnchorId = this.scene.findCurrentAnchorId(
          binding.position, domainId, floorId, anchorMap, workplaceSlotId,
        );
      } else if (adjustedSchedule?.locationSlotId !== undefined) {
        location.currentAnchorId = adjustedSchedule.locationSlotId;
      }
    } else if (adjustedSchedule?.locationSlotId !== undefined) {
      location.currentAnchorId = adjustedSchedule.locationSlotId;
    }

    const hero = this.game?.party?.[0] ?? null;
    const observer = options.observer !== undefined
      ? options.observer
      : (hero ? { domainId: readDomainId(hero), floorId: readFloorId(hero) } : undefined);

    let knownMaterials = options.knownMaterials;
    if (knownMaterials === undefined) {
      const readKnownMaterials = this.#lookupGrowthPort('readKnownMaterials');
      if (typeof readKnownMaterials === 'function') {
        knownMaterials = readKnownMaterials(npcId, hero?.id ?? null);
      }
    }

    const isAlive = Boolean(
      entity && !entity.removed && entity.alive !== false
      && entity.animState !== 'dead' && !this._protectedDown.has(npcId),
    );
    const stance = this.#effectiveStance(npcId);
    const controller = this.brain.get(npcId)?.controller ?? this.scene.getController(npcId) ?? 'npc_ai';
    const dispId = live?.professionId ?? def?.professionId ?? entity?.professionId ?? null;

    return {
      ...base,
      actorId: npcId,
      residentId: explicitResidentId,
      binding: {
        worldId: binding.worldId,
        actorId: binding.actorId,
        residentId: explicitResidentId,
        populationBound: binding.populationBound === true,
        domainId,
        floorId,
        epoch: binding.epoch,
      },
      ...(live ? { resident: live } : null),
      ...(npcLife ? { npcLife } : null),
      ...(employment ? { employment } : null),
      ...(adjustedSchedule ? { schedule: adjustedSchedule } : null),
      ...(duty ? { duty } : null),
      location,
      ...(observer !== undefined ? { observer } : null),
      ...(typeof dispId === 'string' && dispId.length > 0 ? { dispositionProfessionId: dispId } : null),
      ...(knownMaterials !== undefined ? { knownMaterials } : null),
      ...(options.knownFacts !== undefined ? { knownFacts: options.knownFacts } : null),
      ...(options.includeProgress === true ? { includeProgress: true } : null),
      ...(options.targetWorkplaceKind !== undefined ? { targetWorkplaceKind: options.targetWorkplaceKind } : null),
      ...(options.targetWorkplaceSlotId !== undefined ? { targetWorkplaceSlotId: options.targetWorkplaceSlotId } : null),
      isAlive,
      stance,
      controller,
    };
  }

  /**
   * Read-only resident profession query gated by `seed.growth.professions === true`.
   * Resolves solely via explicit `residentId` bindings; never alters state, orders,
   * assets, quotes, hostility, or legacy `professionId` disposition baselines.
   */
  queryProfession(npcId, options = {}) {
    if (!this.#isProfessionsEnabled()) return DISABLED_PROFESSION_QUERY;
    const rp = this.#getResidentProfessions();
    return rp.queryResident(this.#buildProfessionQuery(npcId, options));
  }

  /**
   * Read-only dialogue hint query gated by `seed.growth.professions === true`.
   * Returns empty hints when disabled, in guest/room sessions, cross-floor,
   * unbound/impostor, or off-duty.
   */
  getProfessionHints(npcId, options = {}) {
    if (!this.#isProfessionsEnabled()) return DISABLED_PROFESSION_HINTS;
    const rp = this.#getResidentProfessions();
    const query = this.#buildProfessionQuery(npcId, options);
    const def = this.defs.get(npcId);
    const ceiling = options.ceiling ?? def?.ceiling ?? 'L1';
    return rp.buildDialogueHints({
      ...query,
      ceiling,
      speakerActorId: typeof npcId === 'string' && npcId.trim() === npcId && npcId.length > 0 ? npcId : null,
    });
  }

  #resolveChooseIntent() {
    const fromPorts = readOwnValue(this.ports, 'chooseIntent');
    if (fromPorts.found) return typeof fromPorts.value === 'function' ? fromPorts.value : null;
    const fromWorld = readOwnValue(this.game?.worldPorts, 'chooseIntent');
    return fromWorld.found && typeof fromWorld.value === 'function' ? fromWorld.value : null;
  }

  #readInventoryQuote(inventoryId) {
    const inv = this.game.inventoryService;
    if (!inv || typeof inv.getInventory !== 'function') {
      return { inventoryId, revision: 0, itemIds: [] };
    }
    const rows = inv.getInventory(inventoryId) ?? [];
    const itemIds = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const qty = row?.quantity ?? row?.qty ?? row?.count ?? 1;
      if (!isFiniteNum(qty) || qty <= 0) continue;
      const itemId = readTrimmed(row?.itemId ?? row?.id);
      if (itemId) itemIds.push(itemId);
    }
    return {
      inventoryId,
      revision: typeof inv.getRevision === 'function' ? inv.getRevision() : 0,
      itemIds,
    };
  }

  #applyDutyToSlot(actorId, rawSlot) {
    const binding = this.scene.get(actorId);
    const entity = binding?.entity ?? this.visible.get(actorId);
    const duty = this._dutyState.get(actorId);
    const hasEntityDuty = entity?.onDuty === true;
    if (!rawSlot && !duty && !hasEntityDuty) return rawSlot ?? null;
    const base = rawSlot && typeof rawSlot === 'object' ? { ...rawSlot } : { availableForInteraction: true };
    if (duty) {
      if (duty.onDuty === false) {
        if (!duty.postSlotId || !base.locationSlotId || base.locationSlotId === duty.postSlotId) {
          base.canLeave = true;
        }
      } else if (duty.onDuty === true) {
        base.canLeave = false;
        if (duty.postSlotId && !base.locationSlotId) base.locationSlotId = duty.postSlotId;
      }
    } else if (hasEntityDuty) {
      base.canLeave = false;
    }
    return base;
  }

  #getRegistryActor(actorId) {
    const def = this.defs.get(actorId);
    const binding = this.scene.get(actorId);
    const explicitResidentId = binding?.residentId ?? def?.residentId ?? null;
    const live = explicitResidentId ? this.scene.readLivingResident(explicitResidentId) : null;
    if (!def && !live) return null;
    const merged = { ...(live ?? null), ...(def ?? null), actorId };
    if (live?.preferences || def?.preferences) {
      merged.preferences = { ...(live?.preferences ?? null), ...(def?.preferences ?? null) };
    }
    if (live?.stats || def?.stats) {
      merged.stats = { ...(live?.stats ?? null), ...(def?.stats ?? null) };
    }
    if (explicitResidentId !== null) merged.residentId = explicitResidentId;
    else delete merged.residentId;
    if (!merged.inventoryId) merged.inventoryId = binding?.inventoryId ?? live?.inventoryId ?? actorId;
    if (merged.currentSchedule || this._dutyState.has(actorId) || binding?.entity?.onDuty === true) {
      merged.currentSchedule = this.#applyDutyToSlot(actorId, merged.currentSchedule);
    }
    return merged;
  }

  #getSocialEdgesForActor(actorId) {
    const out = [];
    const seen = new Set();
    const binding = this.scene.get(actorId);
    const def = this.defs.get(actorId);
    const explicitResidentId = binding?.residentId ?? def?.residentId ?? null;
    const pushEdge = edge => {
      if (!edge || typeof edge !== 'object') return;
      const fromId = readTrimmed(edge.fromActorId);
      const toId = readTrimmed(edge.toActorId);
      if (!fromId || !toId || fromId === toId) return;
      const sig = `${edge.edgeId ?? ''}|${edge.kind ?? ''}|${fromId}|${toId}`;
      if (seen.has(sig)) return;
      seen.add(sig);
      out.push(edge);
    };
    if (explicitResidentId) {
      const reg = this.game.livingPopulationRegistry;
      const regWorld = readTrimmed(reg?.worldId);
      const worldOk = !regWorld || regWorld === this.worldId || regWorld === 'world_local_default';
      if (worldOk && typeof reg?.getSocialEdgesForActor === 'function') {
        const rawEdges = reg.getSocialEdgesForActor(explicitResidentId) ?? [];
        for (let i = 0; i < rawEdges.length; i += 1) {
          const edge = rawEdges[i];
          if (!edge || typeof edge !== 'object') continue;
          const mappedFrom = this.scene.actorIdForResident(edge.fromActorId);
          const mappedTo = this.scene.actorIdForResident(edge.toActorId);
          if (!mappedFrom || !mappedTo) continue;
          pushEdge({ ...edge, fromActorId: mappedFrom, toActorId: mappedTo });
        }
      }
    }
    if (typeof this.ports.socialEdges === 'function') {
      const extra = this.ports.socialEdges(actorId) ?? [];
      for (let i = 0; i < extra.length; i += 1) pushEdge(extra[i]);
    }
    return out;
  }

  #resolveFallbackActorBinding(request) {
    const failedActorId = readTrimmed(request?.failedActorId);
    if (!failedActorId) return null;
    const reg = this.game.livingPopulationRegistry;
    if (!reg || typeof reg.resolveFallbackActorBinding !== 'function') return null;
    const explicitResidentId = this.scene.residentIdForActor(failedActorId)
      ?? this.defs.get(failedActorId)?.residentId
      ?? null;
    if (!explicitResidentId) return null;
    const resolved = reg.resolveFallbackActorBinding({ ...request, failedActorId: explicitResidentId });
    if (!resolved?.resolved || !resolved.fallbackActorId) return resolved ?? null;
    const mappedFallback = this.scene.actorIdForResident(resolved.fallbackActorId);
    if (!mappedFallback) return { ...resolved, resolved: false, fallbackActorId: null };
    return { ...resolved, fallbackActorId: mappedFallback };
  }

  #dialogueContextFor(actorId, frame, playerId, originalNpcId) {
    const base = this.ports.dialogue?.contextFor?.(actorId, frame, playerId, originalNpcId) ?? {};
    const binding = this.scene.get(actorId);
    const overlay = binding?.questOverlay;
    let facts = base.facts;
    let options = base.options;
    let changed = false;
    if (overlay && (overlay.facts.length > 0 || overlay.options.length > 0)) {
      // Preserve author knownBy lists and layer limits verbatim; never widen secrets.
      facts = mergeById(facts, overlay.facts);
      options = mergeById(options, overlay.options);
      changed = true;
    }
    if (this.#isProfessionsEnabled()) {
      const knownMaterials = this._pendingTalkKnownMaterials !== undefined
        ? this._pendingTalkKnownMaterials
        : base.knownMaterials;
      const hintRes = this.getProfessionHints(actorId, {
        ...(knownMaterials !== undefined ? { knownMaterials } : null),
        ...(facts !== undefined ? { knownFacts: facts } : null),
      });
      if (hintRes.ok && hintRes.facts.length > 0) {
        facts = mergeById(facts, hintRes.facts);
        options = mergeById(options, hintRes.options);
        changed = true;
      }
    }
    if (!changed) return base;
    return {
      ...base,
      facts,
      options,
    };
  }

  #plannerContextFor(actorId, frame) {
    const upstream = this.ports.planner?.contextFor?.(actorId, frame) ?? {};
    const chooseIntent = this.#resolveChooseIntent();
    if (!this.#isResidentsEnabled()) {
      const legacy = { ...upstream };
      if (legacy.chooseIntent === undefined && chooseIntent) legacy.chooseIntent = chooseIntent;
      if (this.ports.planner?.decideNpc === undefined && legacy.residentsEnabled === undefined) {
        legacy.residentsEnabled = false;
        legacy.includeExecution = false;
      }
      return legacy;
    }
    const binding = this.scene.get(actorId);
    const live = binding?.residentId ? this.scene.readLivingResident(binding.residentId) : null;
    const actor = this.#getRegistryActor(actorId);
    const schedule = this.ports.schedules
      ? (this.ports.schedules.getResidentSchedule?.(binding?.residentId ?? actorId)
        ?? this.ports.schedules.scheduleAt?.(actor?.scheduleId ?? actorId, frame)
        ?? actor?.currentSchedule
        ?? null)
      : (actor?.currentSchedule ?? null);
    const adjustedSchedule = this.#applyDutyToSlot(actorId, schedule);
    const spatialRevision = this.scene.getSpatialRevision();
    const base = this.scene.plannerContextFor(actorId, frame, {
      binding,
      live,
      schedule: adjustedSchedule,
      visible: this.visible,
      brain: this.brain,
      registry: this._registryAdapter,
      blockedTargets: this._blockedTargets,
      dutyState: this._dutyState.get(actorId) ?? null,
      spatialRevision,
    });
    const merged = { ...base, ...upstream };
    if (upstream.anchors === undefined) merged.anchors = base.anchors;
    if (upstream.includeExecution === undefined) merged.includeExecution = true;
    if (upstream.chooseIntent === undefined && chooseIntent) merged.chooseIntent = chooseIntent;
    if (upstream.self === undefined && upstream.effective === undefined) {
      const inspect = this.ports.inspectActor ?? this.game.worldBinding?.inspectActor;
      if (typeof inspect === 'function') {
        const projection = inspect(actorId);
        if (projection?.subject) merged.effective = projection.subject;
        if (projection?.environment && merged.environment === undefined) merged.environment = projection.environment;
      }
    }
    return merged;
  }

  #effectiveStance(actorId) {
    const npc = this.brain.get(actorId);
    const base = npc?.stance ?? 'NEUTRAL';
    if (base !== 'NEUTRAL') return base;
    return this.witness.stance(actorId, this._lastGameSec) ?? 'NEUTRAL';
  }

  #readBrainRecord(actorId) {
    if (!this._recordedIds.has(actorId)) return null;
    const rows = this.brain.serialize().data.residents;
    for (let i = 0; i < rows.length; i += 1) {
      if (rows[i][0] === actorId) return rows[i][1];
    }
    return null;
  }

  isUnavailableForDialogue(actorId) {
    if (!readTrimmed(actorId)) return true;
    if (this._protectedDown.has(actorId) || this._successors.has(actorId) || this._activeHostiles.has(actorId)) {
      return true;
    }
    const entity = this.visible.get(actorId) ?? this.game.worldEntities?.find(e => e?.id === actorId);
    if (!entity || entity.removed || entity.alive === false || entity.animState === 'dead') return true;
    const stance = this.#effectiveStance(actorId);
    if (stance === 'HOSTILE' || stance === 'FLEE') return true;
    const rec = this.#readBrainRecord(actorId);
    if (rec && rec.status !== 'active') return true;
    return false;
  }

  #consumeBrain(event) {
    const res = this.brain.consume(event);
    if (res?.ok && Array.isArray(res.affectedIds)) {
      for (let i = 0; i < res.affectedIds.length; i += 1) {
        this._recordedIds.add(res.affectedIds[i]);
      }
    }
    return res;
  }

  #buildObservers(excludeId = null) {
    const observers = [];
    for (const w of this.visible.values()) {
      if (!w || w.removed || w.id === excludeId) continue;
      if (this._protectedDown.has(w.id)) continue;
      const pos = plainPos(w.mesh?.position);
      if (!pos) continue;
      const npc = this.brain.get(w.id);
      observers.push({
        actorId: w.id,
        pos,
        factionId: npc?.factionId ?? w.factionId ?? 'independent',
        isGuard: w.isGuard === true,
        alive: w.alive !== false,
        courage: isFiniteNum(w.courage) ? w.courage : w.stats?.courage,
        willReport: w.willReport,
        domainId: readDomainId(w),
        floorId: readFloorId(w),
      });
    }
    return observers;
  }

  #markBlocked(actorId, targetKey, spatialRevision) {
    if (!targetKey) return;
    let map = this._blockedTargets.get(actorId);
    if (!map) {
      map = new Map();
      this._blockedTargets.set(actorId, map);
    }
    map.set(targetKey, { spatialRevision, atTick: this._lastFrame?.tick ?? 0 });
  }

  #revalidateActiveMoves(frame, spatialRevision, gameSec) {
    for (const [actorId, move] of [...this._activeMoves]) {
      const e = this.visible.get(actorId);
      if (!e || e.removed) {
        this.game.activePaths?.delete(actorId);
        this._activeMoves.delete(actorId);
        continue;
      }
      const curDomain = readDomainId(e);
      const curFloor = readFloorId(e);
      const actor = this.#getRegistryActor(actorId);
      const curSlot = actor?.currentSchedule?.locationSlotId ?? null;
      const shiftChanged = (move.goal === 'routine' || move.goal === 'return')
        && move.shiftSlotId !== null && curSlot !== null && curSlot !== move.shiftSlotId;
      const expired = move.expiresAt !== null && gameSec >= move.expiresAt;
      const spatialChanged = move.spatialRevision !== spatialRevision;
      const domainChanged = curDomain !== move.domainId || curFloor !== move.floorId;
      if (spatialChanged || domainChanged || shiftChanged || expired) {
        this.game.activePaths?.delete(actorId);
        this._activeMoves.delete(actorId);
        e.animState = 'idle';
        this._lastActions.set(actorId, Object.freeze({
          phase: 'stale',
          goal: move.goal,
          anchorId: move.anchorId,
          reason: spatialChanged ? 'spatial_revision_changed'
            : (domainChanged ? 'domain_or_floor_changed' : (shiftChanged ? 'shift_changed' : 'expired')),
          tick: frame.tick,
        }));
      }
    }
  }

  #executeDecision(d, e, frame, spatialRevision, gameSec) {
    const execution = d.execution ?? null;
    e.routine = d;
    if (!execution) {
      if (d.destination && nearby(e, d.destination) > 0.3 && !this.game.activePaths?.has(e.id)) {
        const path = this.game.navGrid?.findPath(e.mesh.position, d.destination, { maxNodes: 180 });
        if (path?.length > 1) {
          this.scene.claimMoveWriter(e.id, frame.tick, MOVE_WRITER_ID);
          this.game._startEntityPathFollow?.(e.id, path);
        }
      }
      e.animState = d.clip || 'idle';
      return;
    }

    const rev = execution.revalidate ?? null;
    const entityDomain = readDomainId(e);
    const entityFloor = readFloorId(e);
    if (rev) {
      let staleReason = null;
      if (rev.expectedRevision !== frame.revision) staleReason = 'stale_revision';
      else if (rev.spatialRevision !== null && rev.spatialRevision !== spatialRevision) staleReason = 'stale_spatial_revision';
      else if (rev.domainId !== null && rev.domainId !== entityDomain) staleReason = 'domain_mismatch';
      else if (rev.floorId !== null && rev.floorId !== entityFloor) staleReason = 'floor_mismatch';
      else if (rev.expiresAt !== null && gameSec >= rev.expiresAt) staleReason = 'expired';
      if (staleReason) {
        this.game.activePaths?.delete(e.id);
        this._activeMoves.delete(e.id);
        e.animState = 'idle';
        const fb = Object.freeze({ phase: 'stale', goal: execution.goal, reason: staleReason, tick: frame.tick });
        e.lastActionFeedback = fb;
        this._lastActions.set(e.id, fb);
        this._execStats.stale += 1;
        return;
      }
    }

    if (execution.phase === 'move') {
      const dest = execution.move?.destination ?? d.destination;
      if (!dest) {
        this.game.activePaths?.delete(e.id);
        this._activeMoves.delete(e.id);
        e.animState = 'idle';
        const fb = Object.freeze({ phase: 'rejected', goal: execution.goal, code: 'MISSING_COORDINATES', tick: frame.tick });
        e.lastActionFeedback = fb;
        this._lastActions.set(e.id, fb);
        this._execStats.rejected += 1;
        return;
      }
      if (nearby(e, dest) <= this.scene.arrivalRadiusM) {
        this.game.activePaths?.delete(e.id);
        this._activeMoves.delete(e.id);
        e.animState = d.clip === 'walk' || d.clip === 'run' ? 'idle' : (d.clip || 'idle');
        const fb = Object.freeze({
          phase: 'arrive', goal: execution.goal, anchorId: d.anchorId ?? null, verified: true, tick: frame.tick,
        });
        e.lastActionFeedback = fb;
        this._lastActions.set(e.id, fb);
        this._execStats.arrivals += 1;
        return;
      }
      const existingMove = this._activeMoves.get(e.id);
      const sameTarget = existingMove && existingMove.spatialRevision === spatialRevision
        && existingMove.anchorId === (d.anchorId ?? null)
        && distXZ(existingMove.destination, dest) <= 0.1;
      if (!this.game.activePaths?.has(e.id) || !sameTarget) {
        this.game.activePaths?.delete(e.id);
        if (!this.scene.claimMoveWriter(e.id, frame.tick, MOVE_WRITER_ID)) {
          e.animState = 'idle';
          const fb = Object.freeze({ phase: 'rejected', goal: execution.goal, code: 'CONTROL_CONFLICT', tick: frame.tick });
          e.lastActionFeedback = fb;
          this._lastActions.set(e.id, fb);
          this._execStats.rejected += 1;
          return;
        }
        if (typeof this.game.navGrid?.findPath === 'function') {
          const maxNodes = execution.move?.maxPathNodes ?? 180;
          const path = this.game.navGrid.findPath(e.mesh.position, dest, {
            maxNodes, domainId: entityDomain, floorId: entityFloor, revision: spatialRevision,
          });
          if (!Array.isArray(path) || path.length <= 1) {
            this.#markBlocked(e.id, d.anchorId ?? posKey(dest), spatialRevision);
            this._activeMoves.delete(e.id);
            e.animState = 'idle';
            const fb = Object.freeze({
              phase: 'blocked', goal: execution.goal, anchorId: d.anchorId ?? null,
              code: 'PATH_BLOCKED', reasonZh: '去路受阻，暂时停步。', tick: frame.tick,
            });
            e.lastActionFeedback = fb;
            this._lastActions.set(e.id, fb);
            this._execStats.blocked += 1;
            return;
          }
          this.game._startEntityPathFollow?.(e.id, path);
        } else if (typeof this.ports.moveEntity === 'function') {
          const moved = this.ports.moveEntity(e.id, dest, {
            speed: execution.move?.speed ?? 'walk',
            domainId: entityDomain,
            floorId: entityFloor,
            spatialRevision,
          });
          if (moved === false) {
            this.#markBlocked(e.id, d.anchorId ?? posKey(dest), spatialRevision);
            this._activeMoves.delete(e.id);
            e.animState = 'idle';
            const fb = Object.freeze({ phase: 'blocked', goal: execution.goal, code: 'PATH_BLOCKED', tick: frame.tick });
            e.lastActionFeedback = fb;
            this._lastActions.set(e.id, fb);
            this._execStats.blocked += 1;
            return;
          }
        }
        this._activeMoves.set(e.id, {
          anchorId: d.anchorId ?? null,
          destination: { x: dest.x, y: dest.y ?? 0, z: dest.z },
          goal: execution.goal,
          spatialRevision,
          shiftSlotId: rev?.shiftSlotId ?? null,
          domainId: entityDomain,
          floorId: entityFloor,
          expiresAt: rev?.expiresAt ?? null,
        });
      }
      e.animState = execution.move?.speed === 'run' ? 'run' : 'walk';
      const fb = Object.freeze({
        phase: 'move', goal: execution.goal, anchorId: d.anchorId ?? null,
        destination: Object.freeze({ x: dest.x, y: dest.y ?? 0, z: dest.z }), tick: frame.tick,
      });
      e.lastActionFeedback = fb;
      this._lastActions.set(e.id, fb);
      this._execStats.moves += 1;
      return;
    }

    if (execution.phase === 'arrive') {
      this.game.activePaths?.delete(e.id);
      this._activeMoves.delete(e.id);
      e.animState = d.clip || execution.arrival?.activityTag || 'idle';
      const fb = Object.freeze({
        phase: 'arrive',
        goal: execution.goal,
        anchorId: execution.arrival?.anchorId ?? d.anchorId ?? null,
        activityTag: execution.arrival?.activityTag ?? null,
        verified: execution.arrival?.verified === true,
        tick: frame.tick,
      });
      e.lastActionFeedback = fb;
      this._lastActions.set(e.id, fb);
      this._execStats.arrivals += 1;
      if (execution.goal === 'report') this.fileReports(frame, { reporterId: e.id });
      return;
    }

    if (execution.phase === 'signal') {
      this.game.activePaths?.delete(e.id);
      this._activeMoves.delete(e.id);
      e.animState = d.clip || 'call';
      const sig = execution.signal ?? {};
      let signalResult = null;
      if (sig.kind === 'report') {
        signalResult = this.fileReports(frame, { reporterId: e.id, reportId: sig.reportId, guardId: sig.guardId });
      } else if (sig.kind === 'relay' && sig.targetActorId && sig.eventId) {
        signalResult = this.#executeRelaySignal(e, sig, gameSec, spatialRevision);
      } else if (sig.kind === 'warn' || sig.kind === 'confront' || sig.kind === 'alarm') {
        const textZh = sig.kind === 'alarm' ? '救命！' : (sig.kind === 'confront' ? '站住！' : '小心些！');
        this.game.hud?.spawnFloatingCallout?.(e.mesh.position, textZh);
        signalResult = { ok: true, kind: sig.kind };
      }
      const fb = Object.freeze({
        phase: 'signal', goal: execution.goal, signalKind: sig.kind ?? null, result: signalResult, tick: frame.tick,
      });
      e.lastActionFeedback = fb;
      this._lastActions.set(e.id, fb);
      this._execStats.signals += 1;
      return;
    }

    if (execution.phase === 'blocked' || execution.phase === 'deferred' || execution.phase === 'rejected') {
      this.game.activePaths?.delete(e.id);
      this._activeMoves.delete(e.id);
      e.animState = 'idle';
      const fb = Object.freeze({
        phase: execution.phase,
        goal: execution.goal,
        anchorId: d.anchorId ?? null,
        code: execution.rejection?.code ?? null,
        reasonZh: execution.rejection?.reasonZh ?? null,
        tick: frame.tick,
      });
      e.lastActionFeedback = fb;
      this._lastActions.set(e.id, fb);
      this._execStats[execution.phase] += 1;
      return;
    }

    e.animState = d.clip || 'idle';
    const fb = Object.freeze({ phase: execution.phase, goal: execution.goal, anchorId: d.anchorId ?? null, tick: frame.tick });
    e.lastActionFeedback = fb;
    this._lastActions.set(e.id, fb);
  }

  #executeRelaySignal(speaker, sig, gameSec, spatialRevision) {
    const target = this.visible.get(sig.targetActorId);
    if (!target || target.removed || target.alive === false) return { ok: false, code: 'UNAVAILABLE' };
    const fromPos = plainPos(speaker.mesh?.position);
    const toPos = plainPos(target.mesh?.position);
    if (!fromPos || !toPos) return { ok: false, code: 'MISSING_POSITION' };
    const fromDomain = readDomainId(speaker);
    const toDomain = readDomainId(target);
    const fromFloor = readFloorId(speaker);
    const toFloor = readFloorId(target);
    if (fromDomain !== toDomain) return { ok: false, code: 'DOMAIN_MISMATCH' };
    if (fromFloor !== toFloor) return { ok: false, code: 'FLOOR_MISMATCH' };
    if (dist3D(fromPos, toPos) > DEFAULT_RELAY_CONTACT_M) return { ok: false, code: 'NOT_REACHABLE' };
    const sight = this.scene.checkSight(fromPos, toPos, {
      domainId: fromDomain, floorId: fromFloor, revision: spatialRevision, requireStrict: true,
    });
    if (!sight.visible) return { ok: false, code: 'OCCLUDED', reason: sight.reason };
    return this.#consumeBrain({
      eventId: `relay/${sig.eventId}/${speaker.id}/${target.id}`,
      type: 'npc.relayed',
      actorId: speaker.id,
      worldId: this.worldId,
      gameSec,
      payload: {
        fromActorId: speaker.id,
        toActorId: target.id,
        sourceEventId: sig.eventId,
        reachable: true,
        inPerson: true,
        fromPos,
        toPos,
        fromDomainId: fromDomain,
        toDomainId: toDomain,
        fromFloorId: fromFloor,
        toFloorId: toFloor,
      },
    });
  }

  getActionFeedback(actorId) {
    return this._lastActions.get(actorId) ?? null;
  }

  getStepStats() {
    return Object.freeze({
      brain: this.brain.getStepStats?.() ?? null,
      execution: Object.freeze({ ...this._execStats }),
      visible: this.visible.size,
      conflicts: this.scene.getConflicts().length,
      spatialRevision: this.scene.getSpatialRevision(),
    });
  }

  observeIncident(event, options = undefined) {
    if (!event || typeof event !== 'object') return { ok: false, code: 'INVALID_EVENT' };
    const p = event.payload && typeof event.payload === 'object' ? event.payload : {};
    if (event.authority === 'guest' || p.authority === 'guest') {
      return { ok: false, code: 'GUEST_AUTHORITY' };
    }
    if (event.ok === false || event.verified === false || p.ok === false || p.success === false || p.verified === false) {
      return { ok: false, code: 'UNVERIFIED_EVENT' };
    }
    const enriched = {
      ...event,
      worldId: event.worldId ?? this.worldId,
      gameSec: isFiniteNum(event.gameSec) ? event.gameSec : this._lastGameSec,
      payload: { ...p },
    };
    const victimId = p.npcId ?? p.victimId ?? p.targetId ?? null;
    const observers = this.#buildObservers(victimId);
    // WitnessAndDisposition.observe MUST run before LivingNpcEngine.consume.
    const report = this.witness.observe(enriched, observers, options);
    const consumed = this.#consumeBrain(enriched);
    if (report?.reportId) {
      const prior = this.reports.get(report.reportId) ?? [];
      const merged = [...new Set([...prior, ...(report.witnessIds ?? [])])].sort(compareCodePoint);
      this.reports.set(report.reportId, merged);
      this.fileReports();
    }
    return { ok: true, report, consumed };
  }

  observeSound(event) {
    if (!event || typeof event !== 'object') return { ok: false, code: 'INVALID_EVENT' };
    const p = event.payload && typeof event.payload === 'object' ? event.payload : {};
    if (event.authority === 'guest' || p.authority === 'guest') {
      return { ok: false, code: 'GUEST_AUTHORITY' };
    }
    const listeners = this.#buildObservers();
    const enriched = {
      ...event,
      worldId: event.worldId ?? this.worldId,
      gameSec: isFiniteNum(event.gameSec) ? event.gameSec : this._lastGameSec,
      payload: { ...p, listeners },
    };
    const heard = this.witness.observeSound(enriched, listeners);
    const consumed = this.#consumeBrain({
      ...enriched,
      payload: { ...p, clues: heard.clues.map(c => ({ ...c, location: { ...c.location } })) },
    });
    return { ok: true, heard, consumed };
  }

  fileReports(frame = null, hint = null) {
    const gameSec = isFiniteNum(frame?.gameSec) ? frame.gameSec
      : (isFiniteNum(frame?.gameSeconds) ? frame.gameSeconds : this._lastGameSec);
    const spatialRevision = this.scene.getSpatialRevision();
    const guards = [...this.visible.values()]
      .filter(e => e.isGuard && !e.removed && e.alive !== false && !this._protectedDown.has(e.id)
        && (this.brain.get(e.id)?.controller ?? 'npc_ai') === 'npc_ai')
      .sort((a, b) => compareCodePoint(a.id, b.id));
    let filedCount = 0;
    for (const [id, ids] of [...this.reports]) {
      if (hint?.reportId && hint.reportId !== id) continue;
      const info = this.witness.getCase?.(id, gameSec);
      if (info && (info.filed || info.reconciled || info.expired)) {
        this.reports.delete(id);
        continue;
      }
      const reporterIds = info?.reporterIds?.length ? info.reporterIds : ids;
      let matchedGuard = null;
      let matchedReporter = null;
      const orderedGuards = hint?.guardId
        ? [...guards.filter(g => g.id === hint.guardId), ...guards.filter(g => g.id !== hint.guardId)]
        : guards;
      for (let gi = 0; gi < orderedGuards.length && !matchedGuard; gi += 1) {
        const guard = orderedGuards[gi];
        const gDomain = readDomainId(guard);
        const gFloor = readFloorId(guard);
        for (let ri = 0; ri < reporterIds.length; ri += 1) {
          const key = reporterIds[ri];
          if (hint?.reporterId && hint.reporterId !== key && key !== guard.id) continue;
          const w = this.visible.get(key);
          if (!w || w.removed || w.alive === false || this._protectedDown.has(w.id)) continue;
          if (w === guard) {
            matchedGuard = guard;
            matchedReporter = key;
            break;
          }
          if (readDomainId(w) !== gDomain || readFloorId(w) !== gFloor) continue;
          if (nearby(guard, w.mesh.position) > DEFAULT_REPORT_CONTACT_M) continue;
          const sight = this.scene.checkSight(guard.mesh.position, w.mesh.position, {
            domainId: gDomain, floorId: gFloor, revision: spatialRevision, requireStrict: true,
          });
          if (sight.visible) {
            matchedGuard = guard;
            matchedReporter = key;
            break;
          }
        }
      }
      if (!matchedGuard) continue;
      const report = this.witness.report(id, matchedGuard.id, { gameSec });
      if (report.ok || ['ALREADY_FILED', 'RECONCILED', 'EXPIRED_REPORT', 'UNKNOWN_REPORT'].includes(report.code)) {
        this.reports.delete(id);
      }
      if (!report.ok) continue;
      filedCount += 1;
      const { factionId, bountyDelta } = report.value;
      this.bounties.set(factionId, (this.bounties.get(factionId) ?? 0) + bountyDelta);
      this.#consumeBrain({
        eventId: `reported/${id}`,
        type: 'npc.reported',
        worldId: this.worldId,
        gameSec,
        payload: { npcId: matchedReporter, reportId: id, guardId: matchedGuard.id },
      });
      this.game.hud?.showRegionBanner?.('巡卫已立案', '这次袭击已计入当地通缉记录。');
    }
    return { ok: true, filedCount };
  }

  index() {
    const g = this.game;
    const questBinding = g.seedQuestRuntime?.getPresentBinding?.()
      ?? this.ports.getPresentQuestBinding?.()
      ?? null;
    const recruitedIds = new Set(this._recruitedOrigins.keys());
    if (Array.isArray(g.party)) {
      for (let i = 1; i < g.party.length; i += 1) {
        if (g.party[i]?.id) recruitedIds.add(g.party[i].id);
      }
    }
    const hostileIds = new Set(this._activeHostiles.keys());
    const syncInfo = this.scene.sync({
      entities: g.worldEntities ?? [],
      origin: g.party?.[0]?.position ?? null,
      defs: this.defs,
      questBinding,
      recruitedIds,
      hostileIds,
    });
    if (syncInfo.spatialChanged) {
      this._blockedTargets.clear();
    }
    this.visible.clear();
    for (const binding of this.scene.listBindings()) {
      const e = binding.entity;
      if (!this.defs.has(e.id)) {
        const def = {
          actorId: e.id,
          residentId: binding.residentId,
          inventoryId: binding.inventoryId,
        };
        for (const k of DEF_COPY_KEYS) {
          if (e[k] != null) def[k] = structuredClone(e[k]);
        }
        if (e.questId || e.kind === 'seed_quest_npc') {
          def.tier = 2;
          def.essentialPolicy ??= 'KNOCKOUT_ONLY';
          def.recruitable ??= false;
        }
        if (binding.questOverlay && !this._recordedIds.has(e.id)) {
          def.tier = 2;
          def.essentialPolicy = binding.questOverlay.essentialPolicy;
          def.recruitable = binding.questOverlay.recruitable;
          def.authored = structuredClone({ ...(def.authored ?? null), ...binding.questOverlay.authored });
        }
        this.defs.set(e.id, def);
      } else if (binding.questOverlay && !this._recordedIds.has(e.id)) {
        const def = this.defs.get(e.id);
        def.tier = 2;
        def.essentialPolicy = binding.questOverlay.essentialPolicy;
        def.recruitable = binding.questOverlay.recruitable;
        def.authored = structuredClone({ ...(def.authored ?? null), ...binding.questOverlay.authored });
      }
      this.visible.set(e.id, e);
    }
    return syncInfo;
  }

  #pruneQuotes() {
    if (this._quotes.size === 0) return;
    for (const [quoteId, entry] of [...this._quotes]) {
      if (entry.quote.worldId !== this.worldId) {
        this._quotes.delete(quoteId);
      }
    }
    if (this._quotes.size > MAX_QUOTES) {
      for (const [quoteId, entry] of [...this._quotes]) {
        if (this._quotes.size <= MAX_QUOTES) break;
        if (this._lastGameSec >= entry.quote.expiresAtSec) this._quotes.delete(quoteId);
      }
    }
    while (this._quotes.size > MAX_QUOTES) {
      const oldest = this._quotes.keys().next().value;
      this._quotes.delete(oldest);
    }
    while (this._executedQuotes.size > MAX_EXECUTED_QUOTES) {
      const oldest = this._executedQuotes.keys().next().value;
      this._executedQuotes.delete(oldest);
    }
  }

  step(frame) {
    if (!frame || typeof frame !== 'object') return;
    const { date, weather, gameSeconds } = frame;
    const gameSec = isFiniteNum(frame.gameSec) ? frame.gameSec : (isFiniteNum(gameSeconds) ? gameSeconds : this._lastGameSec);
    this._lastGameSec = gameSec;
    this._lastFrame = frame;
    if (date) {
      const slot = [date.day, date.hour, date.minute, weather].join('/');
      if (slot !== this.scheduleSlot) {
        this.game.livingPopulationRegistry?.advanceWorldClock?.({
          gameSeconds: gameSec,
          dayNumber: date.day,
          hourOfDay: date.hour + date.minute / 60,
          seasonId: date.season,
          defaultWeatherId: weather,
        });
        this.scheduleSlot = slot;
      }
    }
    const { spatialRevision } = this.index();
    this.revision = frame.revision;
    this.witness.prune(gameSec);
    this.#pruneQuotes();
    if (!this.#isResidentsEnabled()) {
      if (this.reports.size) this.fileReports(frame);
      this._execStats = { moves: 0, arrivals: 0, signals: 0, blocked: 0, deferred: 0, rejected: 0, stale: 0 };
      const decisions = this.brain.step(frame);
      for (let i = 0; i < decisions.length; i += 1) {
        const d = decisions[i];
        const e = this.visible.get(d.actorId);
        if (!e) continue;
        e.routine = d;
        if (d.destination && nearby(e, d.destination) > 0.3 && !this.game.activePaths?.has(e.id)) {
          const path = this.game.navGrid?.findPath(e.mesh.position, d.destination, { maxNodes: 180 });
          if (path?.length > 1) this.game._startEntityPathFollow?.(e.id, path);
        }
      }
      return;
    }
    this.#revalidateActiveMoves(frame, spatialRevision, gameSec);
    if (this.reports.size) this.fileReports(frame);
    this._execStats = { moves: 0, arrivals: 0, signals: 0, blocked: 0, deferred: 0, rejected: 0, stale: 0 };
    const decisions = this.brain.step(frame);
    for (let i = 0; i < decisions.length; i += 1) {
      const d = decisions[i];
      const e = this.visible.get(d.actorId);
      if (!e) continue;
      this.#executeDecision(d, e, frame, spatialRevision, gameSec);
    }
  }

  #validateInteraction(npcId, verb, expected = null) {
    const g = this.game;
    const inRoom = this.#isInRoom();
    if (inRoom) {
      return reject('多人房间内无法与居民进行此项交涉。', 'IN_ROOM');
    }
    const hero = g.party?.[0] ?? null;
    const heroPos = plainPos(hero?.position);
    const actor = hero && heroPos ? {
      actorId: hero.id ?? 'hero',
      position: heroPos,
      domainId: readDomainId(hero),
      floorId: readFloorId(hero),
      connected: true,
      alive: hero.alive !== false,
    } : null;
    const e = this.visible.get(npcId) ?? null;
    const binding = this.scene.get(npcId) ?? null;
    const npcPos = plainPos(e?.mesh?.position);
    const spatialRevision = this.scene.getSpatialRevision();
    const hasResident = Boolean(e && binding && npcPos && resident(e));
    const npcBrain = hasResident ? this.brain.get(npcId) : null;
    const npc = hasResident ? {
      npcId,
      present: true,
      isResident: true,
      alive: e.alive !== false,
      removed: Boolean(e.removed),
      position: npcPos,
      domainId: readDomainId(e),
      floorId: readFloorId(e),
      bindingEpoch: binding.epoch,
      controller: npcBrain?.controller ?? 'npc_ai',
      entityController: e.controller ?? null,
      sceneController: this.scene.getController(npcId) ?? null,
      protectedDown: this._protectedDown.has(npcId),
      stance: this.#effectiveStance(npcId),
      questOverlay: binding.questOverlay ?? null,
      worldRevision: this.revision,
      spatialRevision,
      identityRef: e,
    } : {
      npcId: typeof npcId === 'string' ? npcId : '',
      present: false,
      isResident: false,
      alive: false,
    };
    const res = evaluateResidentEligibility({
      mode: 'solo',
      inRoom: this.#isInRoom(),
      inCombat: Boolean(g.combat?.inCombat),
      verb,
      actor,
      npc,
      expected,
      includeVerbRules: false,
      checkSight: (from, to, opts) => this.scene.checkSight(from, to, opts),
    });
    if (!res.ok) return reject(res.reasonZh, res.code);
    return {
      ok: true,
      hero,
      heroPos,
      entity: e,
      binding,
      npcPos,
      domainId: res.domainId,
      floorId: res.floorId,
      distanceM: res.distanceM,
      spatialRevision: res.spatialRevision,
      controller: res.controller,
      stance: res.stance,
    };
  }

  /**
   * Binds a revocable, room-scoped host resident authority handle
   * (`{ read, prepare, sample, dispose }`) backed by an isolated working set.
   * While active, direct solo mutating/interaction entry points (`act`,
   * `quoteTrade`, `executeTradeQuote`, `leave`, `handoverShift`, `reconcile`,
   * `open`) reject with `IN_ROOM`. Never swaps `game.party` or writes offline
   * resident records.
   *
   * @param {object} ports
   * @returns {Readonly<{ read: Function, prepare: Function, sample: Function, dispose: Function }>}
   */
  bindRoomAuthority(ports) {
    const hostBridge = {
      getWorldId: () => this.worldId,
      getWorldRevision: () => this.revision,
      getLastFrame: () => this._lastFrame,
      getLastGameSec: () => this._lastGameSec,
      isInCombat: () => Boolean(this.game?.combat?.inCombat),
      getActiveRoomScope: () => {
        const session = this.game?.multiplayerRuntime?.session ?? null;
        if (!session || typeof session !== 'object') return null;
        const roomId = readTrimmed(session.roomId);
        if (!roomId) return null;
        const worldId = readTrimmed(session.worldId ?? session.worldDescriptor?.worldId);
        const epoch = readTrimmed(session.epoch ?? session._admission?.epoch);
        return {
          active: session.disposed !== true,
          roomId,
          worldId,
          epoch,
          role: session.role ?? null,
          authority: session.authority ?? null,
          isHost: session.isHost,
        };
      },
      listWorldEntities: () => (Array.isArray(this.game?.worldEntities) ? [...this.game.worldEntities] : []),
      getOfflineRecruitedIds: () => {
        const ids = new Set(this._recruitedOrigins.keys());
        const party = this.game?.party;
        if (Array.isArray(party)) {
          // Start at index 1 so offline hero slot `party[0]` is never accessed in room mode.
          for (let i = 1; i < party.length; i += 1) {
            const memberId = readTrimmed(party[i]?.id);
            if (memberId) ids.add(memberId);
          }
        }
        return ids;
      },
      getDefs: () => this.defs,
      getPresentQuestBinding: () => (
        this.game?.seedQuestRuntime?.getPresentBinding?.()
        ?? this.ports.getPresentQuestBinding?.()
        ?? null
      ),
      getHostSceneBinding: npcId => this.scene.get(npcId),
      getHostController: npcId => this.scene.getController(npcId),
      getBrainNpc: npcId => this.brain.get(npcId),
      getBrainRecord: npcId => this.#readBrainRecord(npcId),
      getEffectiveStance: npcId => this.#effectiveStance(npcId),
      isProtectedDown: npcId => this._protectedDown.has(npcId),
      isSuccessorReplaced: npcId => this._successors.has(npcId),
      isActiveHostile: npcId => this._activeHostiles.has(npcId),
      getRegistryActor: npcId => this.#getRegistryActor(npcId),
      getScheduleSlot: (npcId, residentRecord, frame) => {
        if (!residentRecord) return null;
        if (this.ports.schedules && this.#isResidentsEnabled()) {
          const mappedId = residentRecord.residentId ?? npcId;
          const slot = this.ports.schedules.getResidentSchedule?.(mappedId)
            ?? (mappedId !== npcId ? this.ports.schedules.getResidentSchedule?.(npcId) : null)
            ?? this.ports.schedules.scheduleAt?.(residentRecord.scheduleId ?? mappedId, frame)
            ?? null;
          if (slot) return this.#applyDutyToSlot(npcId, slot);
        }
        return residentRecord.currentSchedule ?? null;
      },
      isTradeRefusedByAffinity: (npcId, frame) => {
        const affinity = this.game?.affinityService;
        if (!affinity) return false;
        const attitude = affinity.evaluateTrustedTradeAndRoutineShift?.(npcId)
          ?? affinity.evaluateObservableBehaviorProfile?.(npcId, { hourOfDay: frame?.date?.hour });
        return attitude?.stanceId === 'hostile_guarded';
      },
      getDialogueContext: (targetId, frame, playerId, originalNpcId, questOverlay) => {
        const base = this.ports.dialogue?.contextFor?.(targetId, frame, playerId, originalNpcId) ?? {};
        if (!questOverlay || (questOverlay.facts.length === 0 && questOverlay.options.length === 0)) {
          return base;
        }
        return {
          ...base,
          facts: mergeById(base.facts, questOverlay.facts),
          options: mergeById(base.options, questOverlay.options),
        };
      },
      buildTopicChipsUiList: this.ports.dialogue?.buildTopicChipsUiList
        ? arg => this.ports.dialogue.buildTopicChipsUiList(arg)
        : null,
      getBaseScenePorts: () => ({
        worldId: this.worldId,
        ...(this.ports.spatial !== undefined ? { spatial: this.ports.spatial } : null),
        ...(this.ports.visible !== undefined ? { visible: this.ports.visible } : null),
        ...(this.ports.requireSpatialEvidence !== undefined
          ? { requireSpatialEvidence: this.ports.requireSpatialEvidence }
          : null),
      }),
      getGameContextForScene: () => ({
        activeWorldId: this.worldId,
        livingPopulationRegistry: this.game?.livingPopulationRegistry ?? null,
        spatialWorld: this.game?.spatialWorld ?? null,
        worldPorts: this.game?.worldPorts ?? null,
      }),
      onRegister: record => {
        if (this._activeRoomAuthority && this._activeRoomAuthority !== record) {
          const prev = this._activeRoomAuthority;
          this._activeRoomAuthority = null;
          prev.dispose();
        }
        this._activeRoomAuthority = record;
      },
      onUnregister: record => {
        if (this._activeRoomAuthority === record) {
          this._activeRoomAuthority = null;
        }
      },
    };
    return createResidentRoomAuthority(hostBridge, ports);
  }

  #resolvePriceCp(npcId, entity, itemId, entry) {
    if (typeof this.ports.priceFor === 'function') {
      const p = parseOfferPriceCp(this.ports.priceFor(npcId, itemId, entry));
      if (p !== null) return p;
    }
    const trade = entity?.trade;
    if (trade && typeof trade === 'object') {
      if (Array.isArray(trade.offers)) {
        const byInst = entry?.instanceId
          ? trade.offers.find(o => o && o.itemId === itemId && o.instanceId === entry.instanceId)
          : null;
        const byItem = byInst ?? trade.offers.find(o => o && o.itemId === itemId && !o.instanceId);
        const p = parseOfferPriceCp(byItem);
        if (p !== null) return p;
      }
      if (trade.prices && typeof trade.prices === 'object' && Object.prototype.hasOwnProperty.call(trade.prices, itemId)) {
        const p = parseOfferPriceCp(trade.prices[itemId]);
        if (p !== null) return p;
      }
    }
    return null;
  }

  #collectPersonalOffers(npcId, entity, inventoryId) {
    const inv = this.game.inventoryService;
    if (!inv || typeof inv.hasActor !== 'function' || !inv.hasActor(inventoryId)) return [];
    const rows = inv.getInventory(inventoryId) ?? [];
    const uninstanced = new Map();
    const instanced = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const itemId = readTrimmed(row?.itemId ?? row?.id);
      const qty = row?.quantity ?? row?.qty ?? row?.count ?? 0;
      if (!itemId || !isSafeInt(qty) || qty <= 0) continue;
      if (readTrimmed(row?.instanceId)) {
        const unitPriceCp = this.#resolvePriceCp(npcId, entity, itemId, row);
        if (unitPriceCp !== null) {
          instanced.push({ itemId, instanceId: row.instanceId, quantity: qty, unitPriceCp });
        }
      } else {
        const prev = uninstanced.get(itemId);
        if (prev) prev.quantity += qty;
        else {
          const unitPriceCp = this.#resolvePriceCp(npcId, entity, itemId, row);
          if (unitPriceCp !== null) uninstanced.set(itemId, { itemId, instanceId: null, quantity: qty, unitPriceCp });
        }
      }
    }
    const offers = [...uninstanced.values(), ...instanced];
    offers.sort((a, b) => compareCodePoint(a.itemId, b.itemId)
      || compareCodePoint(a.instanceId ?? '', b.instanceId ?? ''));
    return offers.map(o => Object.freeze(o));
  }

  describeTrade(npcId) {
    const e = this.visible.get(npcId);
    const binding = this.scene.get(npcId);
    const inventoryId = binding?.inventoryId ?? this.defs.get(npcId)?.inventoryId ?? npcId;
    const inv = this.game.inventoryService;
    const ledger = this.game.economyLedger ?? this.game.transactionCoordinator?.ledger ?? null;
    const hasTrackedInventory = Boolean(inv && typeof inv.hasActor === 'function' && inv.hasActor(inventoryId));
    const offers = hasTrackedInventory && e ? this.#collectPersonalOffers(npcId, e, inventoryId) : [];
    const hasSellerAccount = Boolean(ledger && typeof ledger.hasAccount === 'function' && ledger.hasAccount(inventoryId));
    const hasPersonal = hasTrackedInventory && offers.length > 0 && Boolean(this.game.transactionCoordinator);
    const marketId = readTrimmed(e?.marketId);
    const hasRegional = Boolean(marketId);
    const tradeMode = hasPersonal && hasRegional ? 'both'
      : (hasPersonal ? 'personal' : (hasRegional ? 'regional_market' : (hasTrackedInventory ? 'personal_empty' : 'none')));
    return Object.freeze({
      npcId,
      inventoryId,
      marketId,
      hasTrackedInventory,
      hasSellerAccount,
      hasPersonal,
      hasRegional,
      offerCount: offers.length,
      tradeMode,
    });
  }

  quoteTrade(npcId, options = {}) {
    const check = this.#validateInteraction(npcId, 'trade', options.selection);
    if (!check.ok) return check;
    const { hero, entity, binding, spatialRevision, domainId, floorId, controller, stance } = check;
    const commandId = readTrimmed(options.commandId) ?? `resident/${++this.sequence}`;
    const r = this.brain.interact({
      commandId, actorId: hero.id, npcId, verb: 'trade', expectedRevision: this.revision,
    });
    if (!r.ok) return r;
    const caps = this.describeTrade(npcId);
    if (!caps.hasTrackedInventory) {
      return reject('对方没有可供私下交易的随身库存。', 'NO_PERSONAL_STOCK');
    }
    const offers = this.#collectPersonalOffers(npcId, entity, caps.inventoryId);
    if (offers.length === 0) {
      return reject('对方手头没有明码标价的在售货物。', 'NO_STOCK');
    }
    const inv = this.game.inventoryService;
    const ledger = this.game.economyLedger ?? this.game.transactionCoordinator?.ledger ?? null;
    const ttlSec = isFiniteNum(options.ttlSec) && options.ttlSec > 0 ? options.ttlSec : DEFAULT_QUOTE_TTL_SEC;
    const quoteId = `quote/${this.worldId}/${npcId}/${++this._quoteSeq}`;
    const quote = Object.freeze({
      quoteId,
      worldId: this.worldId,
      npcId,
      sellerId: caps.inventoryId,
      buyerId: hero.id,
      marketScope: 'personal',
      hasSellerAccount: caps.hasSellerAccount,
      inventoryRevision: typeof inv.getRevision === 'function' ? inv.getRevision() : 0,
      ledgerRevision: typeof ledger?.getRevision === 'function' ? ledger.getRevision() : 0,
      revision: this.revision,
      spatialRevision,
      bindingEpoch: binding.epoch,
      domainId,
      floorId,
      issuedAtSec: this._lastGameSec,
      expiresAtSec: this._lastGameSec + ttlSec,
      offers: Object.freeze(offers),
    });
    this._quotes.set(quoteId, {
      quote,
      selection: {
        npcId,
        entity,
        revision: this.revision,
        spatialRevision,
        bindingEpoch: binding.epoch,
        domainId,
        floorId,
        controller,
        stance,
      },
    });
    this.#pruneQuotes();
    return {
      ok: true,
      tradeKind: 'personal',
      marketScope: 'personal',
      quote,
      value: r.value,
      ...(caps.hasRegional ? { regionalMarketId: caps.marketId, regionalMarketLabelZh: '查看当地交易（地区市场）' } : null),
    };
  }

  executeTradeQuote(quoteOrId, options = {}) {
    const g = this.game;
    if (this.#isInRoom()) {
      return reject('多人房间内无法与居民私下成交。', 'IN_ROOM');
    }
    if (g.combat?.inCombat) return reject('战斗中无法成交。', 'IN_COMBAT');
    const coordinator = g.transactionCoordinator;
    const inv = g.inventoryService;
    if (!coordinator || typeof coordinator.executeTrade !== 'function' || !inv) {
      return reject('当前无法完成私人交易结算。', 'NO_TRANSACTION_SERVICE');
    }
    const quoteId = typeof quoteOrId === 'string' ? readTrimmed(quoteOrId) : readTrimmed(quoteOrId?.quoteId);
    const commandId = readTrimmed(options.commandId) ?? `resident_trade/${++this.sequence}`;
    const itemId = readTrimmed(options.itemId);
    const instanceId = readTrimmed(options.instanceId);
    const quantity = options.quantity === undefined ? 1 : options.quantity;
    const replayKey = `${commandId}`;
    const prior = this._executedQuotes.get(replayKey);
    if (prior) {
      if (prior.quoteId === quoteId && prior.itemId === itemId && prior.quantity === quantity
          && prior.instanceId === instanceId) {
        return { ok: true, tradeKind: 'personal', marketScope: 'personal', quoteId, receipt: prior.receipt, idempotentReplay: true };
      }
      return reject('交易指令与先前记录冲突。', 'COMMAND_CONFLICT');
    }
    const stored = quoteId ? this._quotes.get(quoteId) : null;
    if (!stored) return reject('报价无效或已失效，请重新询价。', 'INVALID_QUOTE');
    const { quote, selection } = stored;
    if (quote.worldId !== this.worldId) {
      this._quotes.delete(quoteId);
      return reject('报价不属于当前世界。', 'CROSS_WORLD');
    }
    if (this._lastGameSec >= quote.expiresAtSec) {
      this._quotes.delete(quoteId);
      return reject('这份报价已经过期，请重新询价。', 'EXPIRED_QUOTE');
    }
    if (typeof inv.getRevision === 'function' && inv.getRevision() !== quote.inventoryRevision) {
      this._quotes.delete(quoteId);
      return reject('库存已有变动，请重新询价。', 'STALE_QUOTE');
    }
    const ledger = g.economyLedger ?? coordinator.ledger ?? null;
    if (typeof ledger?.getRevision === 'function' && ledger.getRevision() !== quote.ledgerRevision) {
      this._quotes.delete(quoteId);
      return reject('账目已有变动，请重新询价。', 'STALE_QUOTE');
    }
    if (this.scene.getSpatialRevision() !== quote.spatialRevision) {
      this._quotes.delete(quoteId);
      return reject('周围情形变了，请重新询价。', 'STALE_QUOTE');
    }
    const check = this.#validateInteraction(quote.npcId, 'trade', options.selection ?? {
      ...selection,
      revision: undefined,
    });
    if (!check.ok) return check;
    if (check.hero.id !== quote.buyerId) {
      return reject('报价买方与当前角色不符。', 'BUYER_MISMATCH');
    }
    if (!itemId || !isSafeInt(quantity) || quantity <= 0) {
      return reject('交易物品或数量无效。', 'INVALID_AMOUNT');
    }
    const offer = quote.offers.find(o => o.itemId === itemId && (instanceId ? o.instanceId === instanceId : !o.instanceId));
    if (!offer || quantity > offer.quantity) {
      return reject('报价中没有足够数量的该货物。', 'INSUFFICIENT_ITEMS');
    }
    const totalCostCp = offer.unitPriceCp * quantity;
    if (!isSafeInt(totalCostCp) || totalCostCp <= 0) {
      return reject('交易金额无效。', 'INVALID_AMOUNT');
    }
    // Never fabricate an NPC inventory or ledger account to force a trade through.
    if (typeof inv.hasActor === 'function' && !inv.hasActor(quote.sellerId)) {
      return reject('对方没有真实库存，无法成交。', 'NO_PERSONAL_STOCK');
    }
    if (ledger && typeof ledger.hasAccount === 'function' && !ledger.hasAccount(quote.sellerId)) {
      return reject('对方没有收款账簿，无法私下成交。', 'NO_SELLER_ACCOUNT');
    }
    const itemLine = offer.instanceId
      ? { itemId, quantity, instanceId: offer.instanceId }
      : { itemId, quantity, uninstancedOnly: true };
    if (typeof inv.getItemCount === 'function') {
      const matcher = offer.instanceId
        ? { itemId, instanceId: offer.instanceId }
        : { itemId, uninstancedOnly: true };
      if (inv.getItemCount(quote.sellerId, matcher) < quantity) {
        this._quotes.delete(quoteId);
        return reject('对方库存不足，请重新询价。', 'INSUFFICIENT_ITEMS');
      }
    }
    const authorizeTrade = g.worldPorts?.worldConsequences?.authorizeTrade;
    if (typeof authorizeTrade === 'function') {
      let allowed = false;
      try {
        allowed = authorizeTrade({
          commandId,
          worldId: this.worldId,
          actorId: check.hero.id,
          buyerId: check.hero.id,
          sellerId: quote.sellerId,
          npcId: quote.npcId,
          items: [itemLine],
          totalCostCp,
        }) === true;
      } catch {
        allowed = false;
      }
      if (!allowed) return reject('交易未获授权，未能成交。', 'TRADE_UNAUTHORIZED');
    }
    const tx = coordinator.executeTrade({
      commandId,
      actorId: check.hero.id,
      buyerId: check.hero.id,
      sellerId: quote.sellerId,
      kind: 'trade_buy',
      items: [itemLine],
      totalCostCp,
      requireSellerStock: true,
      deliverToBuyerInventory: true,
      creditSeller: true,
      distanceM: check.distanceM,
      maxRangeM: RESIDENT_INTERACT_RANGE_M,
      expectedRevision: quote.ledgerRevision,
      gameSeconds: this._lastGameSec,
    });
    if (!tx?.ok) {
      if (tx?.code === 'REVISION_CONFLICT' || tx?.code === 'INSUFFICIENT_ITEMS') {
        this._quotes.delete(quoteId);
      }
      const reasonZh = tx?.code === 'INSUFFICIENT_FUNDS' ? '身上的钱不够。'
        : (tx?.code === 'INVENTORY_FULL' ? '背包装不下了。' : (tx?.reason ?? '交易未能完成。'));
      return { ok: false, code: tx?.code ?? 'TRADE_FAILED', reasonZh, receipt: tx };
    }
    this._quotes.delete(quoteId);
    this._executedQuotes.set(replayKey, { quoteId, itemId, instanceId, quantity, receipt: tx });
    this.#pruneQuotes();
    g._syncHud?.();
    return { ok: true, tradeKind: 'personal', marketScope: 'personal', quoteId, receipt: tx };
  }

  handoverShift(actorId, { reliefActorId = null, reasonZh = null } = {}) {
    if (this.#isInRoom()) {
      return reject('多人房间内无法调整居民班次。', 'IN_ROOM');
    }
    const e = this.visible.get(actorId);
    const binding = this.scene.get(actorId);
    if (!e || !binding || e.removed || e.alive === false) {
      return reject('找不到值守的居民。', 'UNAVAILABLE');
    }
    if (this._protectedDown.has(actorId)) return reject('人还没醒，无法交班。', 'UNAVAILABLE');
    const actor = this.#getRegistryActor(actorId);
    const slot = actor?.currentSchedule ?? null;
    const duty = this._dutyState.get(actorId);
    const currentlyOnDuty = duty ? duty.onDuty === true : (e.onDuty === true || slot?.canLeave === false);
    if (!currentlyOnDuty) return reject('对方当前不在值守班次。', 'NOT_ON_DUTY');

    const cleanRelief = readTrimmed(reliefActorId);
    if (!cleanRelief && e.requiresRelief === true) {
      return reject('必须先安排接班人才能离岗。', 'RELIEF_REQUIRED');
    }
    const postSlotId = readTrimmed(duty?.postSlotId ?? slot?.locationSlotId ?? e.postSlotId ?? e.postAnchor?.id);
    if (cleanRelief) {
      if (cleanRelief === actorId) return reject('不能由本人接替自己。', 'INVALID_RELIEF');
      const relief = this.visible.get(cleanRelief);
      if (!relief || relief.removed || relief.alive === false || this._protectedDown.has(cleanRelief)) {
        return reject('接班人不在场或无法值守。', 'INVALID_RELIEF');
      }
      if (this.#effectiveStance(cleanRelief) === 'HOSTILE' || this.#effectiveStance(cleanRelief) === 'FLEE') {
        return reject('接班人当前无法值守。', 'INVALID_RELIEF');
      }
      const reliefDomain = readDomainId(relief);
      const reliefFloor = readFloorId(relief);
      if (reliefDomain !== binding.domainId || reliefFloor !== binding.floorId) {
        return reject('接班人不在同一区域。', 'DOMAIN_MISMATCH');
      }
      const actorFaction = this.brain.get(actorId)?.factionId ?? e.factionId;
      const reliefFaction = this.brain.get(cleanRelief)?.factionId ?? relief.factionId;
      if (actorFaction && reliefFaction && actorFaction !== reliefFaction) {
        return reject('接班人阵营不符。', 'INVALID_RELIEF');
      }
      const reliefDuty = this._dutyState.get(cleanRelief);
      if (reliefDuty?.onDuty === true || relief.onDuty === true) {
        return reject('接班人正在执勤中。', 'RELIEF_BUSY');
      }
      this._dutyState.set(cleanRelief, {
        onDuty: true,
        relievedActorId: actorId,
        postSlotId,
        startedAt: this._lastGameSec,
      });
    }
    this._dutyState.set(actorId, {
      onDuty: false,
      handedOverTo: cleanRelief,
      postSlotId,
      handedOverAt: this._lastGameSec,
      ...(readTrimmed(reasonZh) ? { reasonZh: readTrimmed(reasonZh) } : null),
    });
    return { ok: true, actorId, reliefActorId: cleanRelief, postSlotId };
  }

  act(npcId, verb, options = {}) {
    const check = this.#validateInteraction(npcId, verb, options.selection);
    if (!check.ok) return check;
    const g = this.game;
    const { hero, entity: e, binding, domainId, floorId } = check;
    const commandId = readTrimmed(options.commandId) ?? `resident/${++this.sequence}`;

    if (verb === 'talk' && options.quest === true) {
      const qb = binding.questBinding;
      if (!qb || qb.authorizedActorId !== npcId) {
        return reject('眼下没有可谈的委托。', 'NO_QUEST');
      }
      if (check.stance === 'HOSTILE' || check.stance === 'FLEE') {
        return reject('你先退开，别再靠近我！', 'HOSTILE');
      }
      const opened = g.seedQuestRuntime?.interactForActor?.(hero, npcId);
      if (!opened) return reject('眼下不便谈论这件事。', 'QUEST_UNAVAILABLE');
      return {
        ok: true,
        value: { kind: 'talk', quest: true, questId: qb.questId, instance: qb.instance, stageId: qb.stageId, actorId: npcId },
      };
    }

    if (verb === 'trade') {
      if (options.quote || options.quoteId) {
        return this.executeTradeQuote(options.quote ?? options.quoteId, { ...options, commandId });
      }
      const caps = this.describeTrade(npcId);
      if (options.mode === 'regional') {
        if (!caps.hasRegional) return reject('这里没有地区市场柜台。', 'NO_REGIONAL_MARKET');
        const r = this.brain.interact({ commandId, actorId: hero.id, npcId, verb, expectedRevision: this.revision });
        if (!r.ok) return r;
        g.openRegionalTrade?.(caps.marketId);
        return { ...r, tradeKind: 'regional_market', marketScope: 'regional_market', marketId: caps.marketId, labelZh: '地区市场' };
      }
      if (options.mode === 'personal' || caps.hasPersonal) {
        return this.quoteTrade(npcId, { ...options, commandId });
      }
      if (caps.hasRegional) {
        const r = this.brain.interact({ commandId, actorId: hero.id, npcId, verb, expectedRevision: this.revision });
        if (!r.ok) return r;
        // Market UI owns price, stock and settlement. Never create stock from a quote.
        g.openRegionalTrade?.(caps.marketId);
        return { ...r, tradeKind: 'regional_market', marketScope: 'regional_market', marketId: caps.marketId, labelZh: '地区市场' };
      }
      const r = this.brain.interact({ commandId, actorId: hero.id, npcId, verb, expectedRevision: this.revision });
      if (!r.ok) return r;
      return reject('对方没有在售货物，也没有经营地区市场。', 'NO_STOCK');
    }

    if (verb === 'talk') {
      const professionsEnabled = this.#isProfessionsEnabled();
      const prevKnownMaterials = this._pendingTalkKnownMaterials;
      if (professionsEnabled && options.knownMaterials !== undefined) {
        this._pendingTalkKnownMaterials = options.knownMaterials;
      }
      let r;
      try {
        r = this.brain.interact({
          commandId,
          actorId: hero.id,
          npcId,
          verb,
          expectedRevision: this.revision,
          ...(readTrimmed(options.optionId) ? { optionId: readTrimmed(options.optionId) } : null),
        });
      } finally {
        this._pendingTalkKnownMaterials = prevKnownMaterials;
      }
      if (!r.ok) return r;
      const isProfHintOption = professionsEnabled
        && typeof options.optionId === 'string'
        && options.optionId.startsWith('prof_hint:');
      if (e.authored || binding.questOverlay || isProfHintOption) {
        g.hud?.showRegionBanner?.(e.name, r.value.dialogue.lineZh);
      } else {
        g._interactWithEntityNow?.(e);
      }
      const extra = {};
      if (binding.questBinding) {
        extra.questBinding = {
          questId: binding.questBinding.questId,
          titleZh: binding.questBinding.titleZh,
          authorized: binding.questBinding.authorizedActorId === npcId,
        };
      }
      if (professionsEnabled) {
        const speakerId = readTrimmed(r.value?.dialogue?.actorId) ?? npcId;
        const hintRes = this.getProfessionHints(speakerId, {
          ...(options.knownMaterials !== undefined ? { knownMaterials: options.knownMaterials } : null),
        });
        if (hintRes.ok && hintRes.hints.length > 0) {
          extra.professionHints = hintRes.hints;
        }
      }
      return Object.keys(extra).length > 0 ? { ...r, ...extra } : r;
    }

    const r = this.brain.interact({ commandId, actorId: hero.id, npcId, verb, expectedRevision: this.revision });
    if (!r.ok) return r;

    const joining = verb === 'recruit';
    if (g.party.some(u => u.id === npcId)) return reject('已经在同行名单里了。', 'ALREADY_JOINED');

    const prevKind = e.kind;
    const prevUnit = e.unit;
    const prevUnitFields = prevUnit ? {
      id: prevUnit.id,
      faction: prevUnit.faction,
      team: prevUnit.team,
      role: prevUnit.role,
      raidCompanion: prevUnit.raidCompanion,
      position: prevUnit.position ? { ...prevUnit.position } : undefined,
    } : null;
    const restoreEntity = () => {
      e.kind = prevKind;
      e.unit = prevUnit;
      if (prevUnit && prevUnitFields) {
        prevUnit.id = prevUnitFields.id;
        prevUnit.faction = prevUnitFields.faction;
        prevUnit.team = prevUnitFields.team;
        if (prevUnitFields.role === undefined) delete prevUnit.role;
        else prevUnit.role = prevUnitFields.role;
        if (prevUnitFields.raidCompanion === undefined) delete prevUnit.raidCompanion;
        else prevUnit.raidCompanion = prevUnitFields.raidCompanion;
        if (prevUnitFields.position) prevUnit.position = { ...prevUnitFields.position };
      }
    };

    const unit = prevUnit
      ?? (e.unitTemplate && structuredClone(e.unitTemplate))
      ?? createCharacter({
        id: npcId,
        name: e.name,
        classId: e.classId ?? 'fighter',
        faction: joining ? 'party' : 'hostile',
        position: { ...e.mesh.position },
        level: e.level ?? 1,
      });
    unit.id = npcId;
    unit.position = { ...e.mesh.position };

    if (joining) {
      const { actorId, role } = r.value.join;
      const maxParty = isSafeInt(g.maxPartySize) && g.maxPartySize > 0 ? g.maxPartySize : 24;
      if (g.party.length >= maxParty) {
        restoreEntity();
        return reject('队伍已经满员了。', 'PARTY_FULL');
      }
      const seat = this.raid.join({ actorId, role, commandId });
      if (!seat?.ok) {
        restoreEntity();
        return seat ?? reject('队里没合适的位置。', 'NO_SLOT');
      }
      let pushed = false;
      try {
        unit.role = role;
        unit.raidCompanion = true;
        unit.faction = 'party';
        unit.team = 'party';
        e.kind = 'party';
        e.unit = unit;
        g._primeUnitV10CombatStats?.(unit);
        g.party.push(unit);
        pushed = true;
        const consumed = this.#consumeBrain({
          type: 'npc.recruited',
          eventId: commandId,
          causedByCommandId: commandId,
          worldId: this.worldId,
          gameSec: this._lastGameSec,
          payload: { npcId },
        });
        if (!consumed?.ok) {
          throw Object.assign(new Error(consumed?.reasonZh ?? '同行登记失败。'), { code: consumed?.code ?? 'RECRUIT_FAILED' });
        }
      } catch (err) {
        if (pushed) {
          const idx = g.party.indexOf(unit);
          if (idx >= 0) g.party.splice(idx, 1);
        }
        this.raid.roster?.leave?.(actorId);
        this.raid.refresh?.();
        restoreEntity();
        return reject(err?.message || '邀请同行失败。', err?.code ?? 'RECRUIT_FAILED');
      }
      this._recruitedOrigins.set(npcId, {
        kind: prevKind,
        hadUnit: Boolean(prevUnit),
        residentId: binding.residentId,
      });
      this.scene.releaseController(npcId);
      this.scene.claimController(npcId, 'party');
      this._activeMoves.delete(npcId);
      g.activePaths?.delete(npcId);
      this.visible.delete(npcId);
      g._rebuildInteractableCache?.();
      g._syncHud?.();
      return r;
    }

    // Fight path: roll back completely if the encounter fails to admit the target.
    const prevInCombat = Boolean(g.combat?.inCombat);
    const hadCombatant = Boolean(g.combat?.combatants?.has?.(npcId));
    try {
      unit.faction = 'hostile';
      unit.team = 'enemy';
      e.kind = 'enemy';
      e.unit = unit;
      g._primeUnitV10CombatStats?.(unit);
      g._beginCombatEncounterWithNearby(unit.position, 12);
    } catch {
      restoreEntity();
      if (!prevInCombat && !g.combat?.inCombat && !hadCombatant) g.combat?.combatants?.delete?.(npcId);
      return reject('未能进入战斗，对方已脱离遭遇范围。', 'ENCOUNTER_NOT_STARTED');
    }
    const admitted = Boolean(g.combat?.combatants?.has?.(npcId) && g.combat.inCombat !== false);
    if (!admitted) {
      restoreEntity();
      if (!prevInCombat && !g.combat?.inCombat && !hadCombatant) g.combat?.combatants?.delete?.(npcId);
      return reject('未能进入战斗，对方已脱离遭遇范围。', 'ENCOUNTER_NOT_STARTED');
    }

    this._activeHostiles.set(npcId, {
      prevKind,
      hadUnit: Boolean(prevUnit),
      prevUnitFields,
      encounterCommandId: commandId,
    });
    this.scene.releaseController(npcId);
    this.scene.claimController(npcId, 'combat');
    const event = {
      eventId: commandId,
      type: 'npc.assaulted',
      actorId: hero.id,
      worldId: this.worldId,
      gameSec: this._lastGameSec,
      payload: {
        npcId,
        origin: { ...unit.position },
        domainId,
        floorId,
        sourceId: hero.id,
        factionId: this.brain.get(npcId)?.factionId ?? e.factionId ?? 'independent',
        courage: isFiniteNum(e.courage) ? e.courage : e.stats?.courage,
      },
    };
    const observers = this.#buildObservers(npcId);
    // WitnessAndDisposition.observe MUST run before LivingNpcEngine.consume.
    const report = this.witness.observe(event, observers);
    this.#consumeBrain(event);
    if (report.reportId) {
      this.reports.set(report.reportId, report.witnessIds);
      this.fileReports();
    }
    this._activeMoves.delete(npcId);
    g.activePaths?.delete(npcId);
    this.visible.delete(npcId);
    g._rebuildInteractableCache?.();
    g._syncHud?.();
    return r;
  }

  leave(npcId, { eventId = null } = {}) {
    const g = this.game;
    if (this.#isInRoom()) {
      return reject('多人房间内无法遣散本地同行居民。', 'IN_ROOM');
    }
    if (!Array.isArray(g.party) || g.party[0]?.id === npcId) {
      return reject('无法遣散主角。', 'INVALID_TARGET');
    }
    const idx = g.party.findIndex(u => u?.id === npcId);
    if (idx < 0) return reject('对方不在队中。', 'NOT_JOINED');
    const unit = g.party[idx];
    const eid = readTrimmed(eventId) ?? `resident_left/${++this.sequence}/${npcId}`;
    const consumed = this.#consumeBrain({
      eventId: eid,
      type: 'npc.left',
      worldId: this.worldId,
      gameSec: this._lastGameSec,
      payload: { npcId },
    });
    if (!consumed?.ok) return consumed ?? reject('离队失败。', 'LEAVE_FAILED');
    this.raid.roster?.leave?.(npcId);
    this.raid.refresh?.();
    g.party.splice(idx, 1);
    const origin = this._recruitedOrigins.get(npcId) ?? null;
    this._recruitedOrigins.delete(npcId);
    const e = g.worldEntities?.find(ent => ent?.id === npcId);
    if (e) {
      e.kind = origin?.kind ?? 'npc';
      e.removed = false;
      if (e.mesh) {
        e.mesh.visible = true;
        if (unit?.position) copyPositionTo(e.mesh.position, unit.position);
      }
      if (unit) {
        unit.raidCompanion = false;
        unit.faction = 'neutral';
        unit.team = 'neutral';
      }
      e.animState = 'idle';
    }
    this.scene.releaseController(npcId, 'party');
    this.index();
    g._rebuildInteractableCache?.();
    g._syncHud?.();
    return { ok: true, npcId };
  }

  resolveDefeat(npcId, { eventId = null, successorId = null } = {}) {
    const g = this.game;
    const e = g.worldEntities?.find(ent => ent?.id === npcId);
    const binding = this.scene.get(npcId);
    const origin = this._activeHostiles.get(npcId) ?? null;
    this._activeHostiles.delete(npcId);
    this.scene.releaseController(npcId, 'combat');
    const brainNpc = this.brain.get(npcId);
    const effectivePolicy = binding?.questOverlay?.essentialPolicy ?? brainNpc?.essentialPolicy ?? 'MORTAL';
    if (brainNpc?.essentialPolicy === 'MORTAL' && effectivePolicy === 'KNOCKOUT_ONLY') {
      // Late-bound quest protection after brain already persisted a mortal base record.
      this._protectedDown.add(npcId);
      if (e) {
        e.kind = origin?.prevKind ?? 'npc';
        e.animState = 'dead';
        e.removed = false;
        if (e.unit) e.unit.hp = Math.max(1, e.unit.hp ?? 1);
      }
      this.index();
      return { ok: true, npcId, status: 'down', policy: 'KNOCKOUT_ONLY' };
    }
    const eid = readTrimmed(eventId) ?? `resident_defeat/${++this.sequence}/${npcId}`;
    const consumed = this.#consumeBrain({
      eventId: eid,
      type: 'npc.defeated',
      worldId: this.worldId,
      gameSec: this._lastGameSec,
      payload: { npcId, ...(readTrimmed(successorId) ? { successorId: readTrimmed(successorId) } : null) },
    });
    const rec = this.#readBrainRecord(npcId);
    const status = rec?.status ?? (effectivePolicy === 'MORTAL' ? 'dead' : 'down');
    let authorizedSuccessor = null;
    if (status === 'replaced' && rec?.successorId) {
      const nextId = rec.successorId;
      this._successors.set(npcId, nextId);
      const nextEntity = g.worldEntities?.find(ent => ent?.id === nextId && !ent.removed) ?? null;
      const auth = g.seedQuestRuntime?.authorizeDialogueSuccessor?.({
        fromActorId: npcId,
        successorId: nextId,
        successorNameZh: nextEntity?.name ?? undefined,
        entity: nextEntity,
      });
      authorizedSuccessor = { successorId: nextId, authorized: auth?.ok === true };
      if (e) {
        e.removed = true;
        if (e.mesh) e.mesh.visible = false;
      }
    } else if (status === 'dead') {
      if (e) {
        e.removed = true;
        if (e.mesh) e.mesh.visible = false;
      }
    } else if (status === 'down') {
      if (e) {
        e.kind = origin?.prevKind ?? 'npc';
        e.animState = 'dead';
        e.removed = false;
      }
    }
    this.index();
    return { ok: Boolean(consumed?.ok), npcId, status, policy: effectivePolicy, successor: authorizedSuccessor };
  }

  resolveCombatOutcome({ outcome, npcIds = null, eventId = null, successorId = null } = {}) {
    if (!['victory', 'defeat', 'retreat'].includes(outcome)) {
      return reject('无效的战斗结果。', 'INVALID_OUTCOME');
    }
    const targets = Array.isArray(npcIds) ? [...new Set(npcIds)] : [...this._activeHostiles.keys()];
    const results = [];
    const baseEventId = readTrimmed(eventId) ?? `resident_combat/${++this.sequence}/${outcome}`;
    for (let i = 0; i < targets.length; i += 1) {
      const id = targets[i];
      const e = this.game.worldEntities?.find(ent => ent?.id === id);
      if (outcome === 'victory') {
        results.push(this.resolveDefeat(id, { eventId: `${baseEventId}/${id}`, successorId }));
        continue;
      }
      if (e?.unit && e.unit.hp <= 0) {
        results.push(this.resolveDefeat(id, { eventId: `${baseEventId}/${id}`, successorId }));
        continue;
      }
      const origin = this._activeHostiles.get(id) ?? null;
      this._activeHostiles.delete(id);
      this.scene.releaseController(id, 'combat');
      if (e && !e.removed) {
        e.kind = origin?.prevKind ?? 'npc';
        if (e.mesh && e.unit?.position) copyPositionTo(e.mesh.position, e.unit.position);
        e.animState = 'idle';
      }
      this.game.activePaths?.delete(id);
      results.push({ ok: true, npcId: id, status: 'hostile', outcome });
    }
    this.index();
    return { ok: true, outcome, results };
  }

  recover(npcId, { eventId = null } = {}) {
    if (this._protectedDown.has(npcId)) {
      this._protectedDown.delete(npcId);
      const e = this.game.worldEntities?.find(ent => ent?.id === npcId);
      if (e) e.animState = 'idle';
      this.index();
      return { ok: true, npcId, status: 'active' };
    }
    const eid = readTrimmed(eventId) ?? `resident_recover/${++this.sequence}/${npcId}`;
    const consumed = this.#consumeBrain({
      eventId: eid,
      type: 'npc.recovered',
      worldId: this.worldId,
      gameSec: this._lastGameSec,
      payload: { npcId },
    });
    if (!consumed?.ok) return consumed ?? reject('恢复失败。', 'RECOVER_FAILED');
    const e = this.game.worldEntities?.find(ent => ent?.id === npcId);
    if (e && !e.removed) e.animState = 'idle';
    this.index();
    return { ok: true, npcId, status: 'active' };
  }

  reconcile(npcId, { sourceId = null, actorIds = [], witnessIds = [], reportId = null, closeCase = true, deedTag = null, commandId = null } = {}) {
    if (this.#isInRoom()) {
      return reject('多人房间内无法和解本地居民。', 'IN_ROOM');
    }
    const src = readTrimmed(sourceId) ?? this.game.party?.[0]?.id ?? null;
    const eid = readTrimmed(commandId) ?? `resident_reconcile/${++this.sequence}/${npcId}`;
    const event = {
      eventId: eid,
      type: 'npc.reconciled',
      actorId: src ?? npcId,
      worldId: this.worldId,
      gameSec: this._lastGameSec,
      payload: {
        npcId,
        ...(src ? { sourceId: src } : null),
        ...(Array.isArray(actorIds) && actorIds.length ? { actorIds: [...actorIds] } : null),
        ...(Array.isArray(witnessIds) && witnessIds.length ? { witnessIds: [...witnessIds] } : null),
        ...(readTrimmed(reportId) ? { reportId: readTrimmed(reportId) } : null),
        closeCase: closeCase === true,
        ...(readTrimmed(deedTag) ? { deedTag: readTrimmed(deedTag) } : null),
      },
    };
    // Dispatch to witness.observe before brain.consume.
    const witnessResult = this.witness.observe(event);
    const brainResult = this.#consumeBrain(event);
    if (!brainResult?.ok) return brainResult ?? reject('和解失败。', 'RECONCILE_FAILED');
    for (const [rid] of [...this.reports]) {
      const info = this.witness.getCase?.(rid, this._lastGameSec);
      if (info && (info.reconciled || info.reporterIds.length === 0)) {
        this.reports.delete(rid);
      }
    }
    const affected = brainResult.affectedIds ?? [npcId];
    for (let i = 0; i < affected.length; i += 1) {
      const id = affected[i];
      const origin = this._activeHostiles.get(id) ?? null;
      this._activeHostiles.delete(id);
      this.scene.releaseController(id, 'combat');
      const e = this.game.worldEntities?.find(ent => ent?.id === id && !ent.removed);
      if (e && e.kind === 'enemy') {
        e.kind = origin?.prevKind ?? 'npc';
        if (e.unit) {
          e.unit.faction = 'neutral';
          e.unit.team = 'neutral';
        }
      }
    }
    this.index();
    return { ok: true, witness: witnessResult, brain: brainResult };
  }

  open() {
    const g = this.game;
    if (this.#isInRoom()) {
      return g.hud?.showRegionBanner?.('暂不可用', '多人房间内无法与居民交涉。');
    }
    this.index();
    const hero = g.party?.[0];
    const pos = hero?.position;
    if (!pos) return g.hud?.showRegionBanner?.('附近无人应答', '走到居民身边再交谈。');
    const candidates = [...this.visible.values()]
      .filter(e => nearby(e, pos) <= RESIDENT_INTERACT_RANGE_M)
      .sort((a, b) => nearby(a, pos) - nearby(b, pos) || compareCodePoint(a.id, b.id));
    let chosen = null;
    for (let i = 0; i < candidates.length; i += 1) {
      const check = this.#validateInteraction(candidates[i].id, 'talk');
      if (check.ok) {
        chosen = check;
        break;
      }
    }
    if (!chosen) return g.hud?.showRegionBanner?.('附近无人应答', '走到居民身边再交谈。');
    const { entity: e, binding, domainId, floorId, spatialRevision, controller, stance } = chosen;
    const selection = Object.freeze({
      npcId: e.id,
      entity: e,
      revision: this.revision,
      spatialRevision,
      bindingEpoch: binding.epoch,
      domainId,
      floorId,
      controller,
      stance,
    });
    const runChoice = (verb, opts = {}) => {
      g._exitDialogue?.();
      const result = this.act(e.id, verb, { ...opts, selection });
      if (result && !result.ok) g.hud?.showRegionBanner?.(e.name, result.reasonZh);
    };
    const choices = [];
    if (binding.questBinding && binding.questBinding.authorizedActorId === e.id && g.seedQuestRuntime?.interactForActor) {
      choices.push({ label: `谈起委托：${binding.questBinding.titleZh}`, onSelect: () => runChoice('talk', { quest: true }) });
    }
    choices.push({ label: '交谈', onSelect: () => runChoice('talk') });
    if (this.#isProfessionsEnabled()) {
      const hintRes = this.getProfessionHints(e.id);
      if (hintRes.ok && hintRes.options.length > 0) {
        const firstOption = hintRes.options[0];
        choices.push({
          label: firstOption.labelZh || '请教手艺',
          onSelect: () => runChoice('talk', { optionId: firstOption.id }),
        });
      }
    }
    const tradeCaps = this.describeTrade(e.id);
    if (tradeCaps.hasPersonal) {
      choices.push({ label: '个人交易', onSelect: () => runChoice('trade', { mode: 'personal' }) });
    }
    if (tradeCaps.hasRegional) {
      choices.push({ label: '查看当地交易（地区市场）', onSelect: () => runChoice('trade', { mode: 'regional' }) });
    } else if (!tradeCaps.hasPersonal) {
      choices.push({ label: '查看当地交易', onSelect: () => runChoice('trade') });
    }
    choices.push({ label: '邀请同行', onSelect: () => runChoice('recruit') });
    choices.push({ label: '发起战斗', onSelect: () => runChoice('fight') });
    choices.push({ label: '离开', onSelect: () => g._exitDialogue?.() });
    g.hud?.openCinematicDialogue?.({
      speakerName: e.name,
      speakerTitle: binding.questBinding?.speakerRoleZh ?? e.title ?? '当地居民',
      text: '你找我？',
      choices,
    });
  }

  serialize() {
    const brain = this.brain.serialize();
    const defs = brain.data.residents.map(([id]) => [id, this.defs.get(id)]).filter(([, d]) => d);
    const out = {
      brain,
      defs,
      witness: this.witness.serialize(),
      sequence: this.sequence,
      reports: [...this.reports],
      bounties: [...this.bounties],
    };
    if (this._dutyState.size > 0) out.dutyState = [...this._dutyState].sort(([a], [b]) => compareCodePoint(a, b));
    if (this._recruitedOrigins.size > 0) out.recruitedOrigins = [...this._recruitedOrigins].sort(([a], [b]) => compareCodePoint(a, b));
    if (this._activeHostiles.size > 0) out.activeHostiles = [...this._activeHostiles].sort(([a], [b]) => compareCodePoint(a, b));
    if (this._protectedDown.size > 0) out.protectedDown = [...this._protectedDown].sort(compareCodePoint);
    if (this._successors.size > 0) out.successors = [...this._successors].sort(([a], [b]) => compareCodePoint(a, b));
    return out;
  }

  restore(save) {
    if (!save || typeof save !== 'object') throw new TypeError('Invalid resident save');
    const prevDefs = this.defs;
    const prevWitness = this.witness.serialize();
    const prevBrain = this.brain.serialize();
    const nextDefs = new Map(structuredClone(save.defs ?? []));
    try {
      this.defs = nextDefs;
      this.witness.restore(save.witness);
      this.brain.restore(save.brain);
    } catch (err) {
      this.defs = prevDefs;
      this.witness.restore(prevWitness);
      this.brain.restore(prevBrain);
      throw err;
    }
    this.reports = new Map(save.reports ?? []);
    this.bounties = new Map(save.bounties ?? []);
    this.sequence = save.sequence ?? 0;
    this.revision = save.brain.data.frame?.revision ?? 0;
    this._lastGameSec = save.brain.data.frame?.gameSeconds ?? 0;
    this._lastFrame = null;
    this._recordedIds = new Set((save.brain.data.residents ?? []).map(([id]) => id));
    this._dutyState = new Map(structuredClone(save.dutyState ?? []));
    this._recruitedOrigins = new Map(structuredClone(save.recruitedOrigins ?? []));
    this._activeHostiles = new Map(structuredClone(save.activeHostiles ?? []));
    this._protectedDown = new Set(save.protectedDown ?? []);
    this._successors = new Map(save.successors ?? []);
    this._quotes.clear();
    this._executedQuotes.clear();
    this._activeMoves.clear();
    this._blockedTargets.clear();
    this._lastActions.clear();
    if (this._activeRoomAuthority) {
      const prev = this._activeRoomAuthority;
      this._activeRoomAuthority = null;
      prev.dispose();
    }
    this.scene.reset();
    for (const [id, state] of save.brain.data.residents ?? []) {
      const e = this.game.worldEntities?.find(ent => ent?.id === id && (resident(ent) || ent.kind === 'enemy'));
      if (!e) continue;
      if (state.joinedBy || state.status === 'dead' || state.status === 'replaced') {
        e.removed = true;
        if (e.mesh) e.mesh.visible = false;
      } else if (state.status === 'down' || this._protectedDown.has(id)) {
        e.animState = 'dead';
      } else if (state.npc.stance === 'HOSTILE' && (this._activeHostiles.has(id) || !Object.prototype.hasOwnProperty.call(save, 'activeHostiles'))) {
        e.kind = 'enemy';
        e.unit ??= createCharacter({
          id,
          name: e.name,
          classId: e.classId ?? 'fighter',
          faction: 'hostile',
          position: { ...e.mesh.position },
        });
      }
    }
    this.index();
  }
}
