/**
 * @file src/domain/population/LivingPopulationRegistry.js
 * Authoritative single-writer "People-First" (先人后事) population, household social
 * graph, 24h x 4-season schedule, and regular-patron registry for a `WorldInstance`.
 *
 * Bridges directly into:
 * - `W8-B6-03` / `W8-B6-05`: `RegionDeltaPatch` (`npc.schedule.changed`) & `SettlementDelta`
 * - `W8-B6-08` Rare Encounter Engine: `matchActorsForEncounterRequirements()` &
 *   `resolveFallbackActorBinding()` (apprentice -> household kin -> assistant -> guild deputy)
 * - `W8-B6-10` Slow-Life Premises: `getRegularPatronsForPremises()` &
 *   `recordPatronVisitOutcome()` (qualitative rapport bands & repeat order memory,
 *   strictly ZERO numeric affinity scores).
 */

import {
  CANONICAL_SETTLEMENT_POPULATION_SPECS,
  POPULATION_GENERATOR_VERSION,
  generateSettlementHouseholdGraph,
  resolveSettlementPopulationSpec,
} from './HouseholdGraphGenerator.js';
import {
  ResidentScheduleAndLivelihoodService,
  computeResidentScheduleSlot,
  evaluateSettlementLivelihoodPressures,
  normalizeSeasonId,
  normalizeWeatherId,
  resolveTimeOfDayPhase,
} from './ResidentScheduleAndLivelihoodService.js';

export const PATRON_RAPPORT_BANDS = Object.freeze([
  'first_visit',
  'familiar_face',
  'trusted_regular',
  'hearth_friend',
]);

const RAPPORT_BAND_LABEL_ZH = Object.freeze({
  first_visit: '初来散客',
  familiar_face: '眼熟街坊',
  trusted_regular: '老主顾',
  hearth_friend: '炉边挚友',
});

const VALID_ACTOR_STATUSES = new Set([
  'active',
  'missing',
  'deceased',
  'imprisoned',
  'incapacitated',
  'traveling',
]);

function deriveQualitativeRapportBand(visitCount, fulfilledStreak) {
  if (visitCount <= 0) return 'first_visit';
  if (visitCount >= 5 && fulfilledStreak >= 3) return 'hearth_friend';
  if (visitCount >= 3 && fulfilledStreak >= 2) return 'trusted_regular';
  return 'familiar_face';
}

/**
 * Authoritative living world population & social graph registry.
 */
export class LivingPopulationRegistry {
  /**
   * @param {object} [options]
   * @param {string} [options.worldId='world_local_default']
   * @param {string} [options.worldSeed='CINDER-DEFAULT-SEED']
   * @param {number} [options.generatorVersion=1]
   * @param {number} [options.domainId=0]
   * @param {number} [options.floorId=0]
   * @param {number} [options.epoch=1]
   */
  constructor(options = {}) {
    this.worldId = String(options.worldId || 'world_local_default');
    this.worldSeed = String(options.worldSeed || 'CINDER-DEFAULT-SEED');
    this.generatorVersion = Number(options.generatorVersion ?? POPULATION_GENERATOR_VERSION);
    this.domainId = Number(options.domainId ?? 0);
    this.floorId = Number(options.floorId ?? 0);
    this.epoch = Number(options.epoch ?? 1);

    /** @type {Map<string, object>} settlementId -> SettlementGraph */
    this._settlementGraphs = new Map();
    /** @type {Map<string, object>} actorId -> ResidentActor */
    this._actorsById = new Map();
    /** @type {Map<string, object>} householdId -> HouseholdUnit */
    this._householdsById = new Map();
    /** @type {Map<string, Array<object>>} actorId -> SocialRelationEdge[] */
    this._edgesByActorId = new Map();
    /** @type {Map<string, { status: string, reasonTag: string, updatedAtSeconds: number }>} */
    this._actorStatesById = new Map();
    /** @type {Map<string, object>} `${premisesId}::${actorId}` -> PatronMemory */
    this._patronMemoryByKey = new Map();
    /** @type {Map<string, number>} settlementId -> settlement delta revision */
    this._settlementRevisions = new Map();

    this._clock = {
      gameSeconds: 8 * 3600,
      hourOfDay: 8,
      dayNumber: 1,
      seasonId: 'spring',
      weatherByRegion: {},
      defaultWeatherId: 'clear',
    };

    this._scheduleService = new ResidentScheduleAndLivelihoodService({
      worldId: this.worldId,
      domainId: this.domainId,
      floorId: this.floorId,
      epoch: this.epoch,
    });
  }

  /**
   * Ensures a single settlement's deterministic household & resident social graph
   * is materialized and indexed. Order-independent across any loading sequence.
   *
   * @param {string | object} settlementInput
   * @param {object} [options]
   * @param {ReadonlyArray<string>} [options.neighborSettlementIds]
   */
  ensureSettlementPopulated(settlementInput, options = {}) {
    const spec = resolveSettlementPopulationSpec(settlementInput, this.worldSeed);
    const existing = this._settlementGraphs.get(spec.settlementId);
    if (existing) {
      return existing;
    }

    const graph = generateSettlementHouseholdGraph({
      worldSeed: this.worldSeed,
      generatorVersion: this.generatorVersion,
      domainId: this.domainId,
      floorId: this.floorId,
      settlement: spec,
      neighborSettlementIds: options.neighborSettlementIds || [],
    });

    this._indexSettlementGraph(graph);
    return graph;
  }

  /**
   * Materializes all 22 canonical world settlements (4 Royal Capitals + Greysail
   * Grand Freeport + 17 Cultural Race Villages/Towns) and initializes their schedules.
   */
  populateCanonicalWorldSettlements() {
    const graphs = [];
    for (const spec of CANONICAL_SETTLEMENT_POPULATION_SPECS) {
      graphs.push(this.ensureSettlementPopulated(spec));
    }
    this.advanceWorldClock(this._clock);
    return Object.freeze(graphs);
  }

  _indexSettlementGraph(graph) {
    this._settlementGraphs.set(graph.settlementId, graph);
    if (!this._settlementRevisions.has(graph.settlementId)) {
      this._settlementRevisions.set(graph.settlementId, 1);
    }

    for (const hh of graph.households) {
      this._householdsById.set(hh.householdId, hh);
    }

    for (const resident of graph.residents) {
      this._actorsById.set(resident.actorId, resident);
      if (!this._actorStatesById.has(resident.actorId)) {
        this._actorStatesById.set(resident.actorId, {
          status: resident.status || 'active',
          reasonTag: 'initial_spawn',
          updatedAtSeconds: 0,
        });
      }
    }

    for (const edge of graph.relations) {
      const fromList = this._edgesByActorId.get(edge.fromActorId) || [];
      if (!fromList.some((e) => e.edgeId === edge.edgeId)) {
        fromList.push(edge);
        this._edgesByActorId.set(edge.fromActorId, fromList);
      }
      const toList = this._edgesByActorId.get(edge.toActorId) || [];
      if (!toList.some((e) => e.edgeId === edge.edgeId)) {
        toList.push(edge);
        this._edgesByActorId.set(edge.toActorId, toList);
      }
    }

    // Initialize schedule & livelihood state for the newly added settlement
    const regionWeather = normalizeWeatherId(
      this._clock.weatherByRegion[graph.regionId] ||
        this._clock.weatherByRegion[graph.settlementId] ||
        this._clock.defaultWeatherId,
      this._clock.seasonId
    );
    for (const resident of graph.residents) {
      const state = this._actorStatesById.get(resident.actorId);
      const slot = computeResidentScheduleSlot(resident, {
        hourOfDay: this._clock.hourOfDay,
        dayNumber: this._clock.dayNumber,
        seasonId: this._clock.seasonId,
        weatherId: regionWeather,
        effectiveStatus: state?.status || resident.status,
      });
      this._scheduleService._scheduleByActorId.set(resident.actorId, slot);
    }
    const report = evaluateSettlementLivelihoodPressures(graph, {
      actorStatesById: this._actorStatesById,
      seasonId: this._clock.seasonId,
      weatherId: regionWeather,
      dayNumber: this._clock.dayNumber,
    });
    this._scheduleService._livelihoodBySettlementId.set(graph.settlementId, report);
  }

  getSettlementGraph(settlementId) {
    const spec = resolveSettlementPopulationSpec(settlementId, this.worldSeed);
    return this._settlementGraphs.get(spec.settlementId) || null;
  }

  listPopulatedSettlementIds() {
    return [...this._settlementGraphs.keys()].sort();
  }

  getActor(actorId) {
    const base = this._actorsById.get(actorId);
    if (!base) return null;
    const runtimeState = this._actorStatesById.get(actorId);
    const schedule = this._scheduleService.getResidentSchedule(actorId);
    return Object.freeze({
      ...base,
      status: runtimeState?.status || base.status,
      statusReasonTag: runtimeState?.reasonTag || 'initial_spawn',
      currentSchedule: schedule,
    });
  }

  getHousehold(householdId) {
    return this._householdsById.get(householdId) || null;
  }

  getSocialEdgesForActor(actorId) {
    return Object.freeze([...(this._edgesByActorId.get(actorId) || [])]);
  }

  getSettlementLivelihoodReport(settlementId) {
    const graph = this.ensureSettlementPopulated(settlementId);
    return (
      this._scheduleService.getSettlementLivelihoodReport(graph.settlementId) ||
      evaluateSettlementLivelihoodPressures(graph, {
        actorStatesById: this._actorStatesById,
        seasonId: this._clock.seasonId,
        weatherId:
          this._clock.weatherByRegion[graph.regionId] || this._clock.defaultWeatherId,
        dayNumber: this._clock.dayNumber,
      })
    );
  }

  /**
   * Advances the authoritative world clock (time of day, day number, season, weather)
   * and returns incremental `RegionDeltaPatch` objects (`kind: 'npc.schedule.changed'`).
   */
  advanceWorldClock({
    gameSeconds,
    hourOfDay,
    dayNumber,
    seasonId,
    weatherByRegion,
    defaultWeatherId,
  } = {}) {
    if (Number.isFinite(Number(gameSeconds))) {
      this._clock.gameSeconds = Math.max(0, Math.floor(Number(gameSeconds)));
    }
    if (Number.isFinite(Number(hourOfDay))) {
      this._clock.hourOfDay = ((Number(hourOfDay) % 24) + 24) % 24;
    } else if (Number.isFinite(Number(gameSeconds))) {
      this._clock.hourOfDay = ((Number(gameSeconds) / 3600) % 24 + 24) % 24;
    }
    if (Number.isFinite(Number(dayNumber))) {
      this._clock.dayNumber = Math.max(1, Math.floor(Number(dayNumber)));
    }
    if (seasonId) {
      this._clock.seasonId = normalizeSeasonId(seasonId);
    }
    if (weatherByRegion && typeof weatherByRegion === 'object') {
      this._clock.weatherByRegion = {
        ...this._clock.weatherByRegion,
        ...weatherByRegion,
      };
    }
    if (defaultWeatherId) {
      this._clock.defaultWeatherId = normalizeWeatherId(defaultWeatherId, this._clock.seasonId);
    }

    // Sort graphs by settlementId so RegionDelta revisions are 100% deterministic regardless of insertion order
    const orderedGraphs = [...this._settlementGraphs.values()].sort((a, b) =>
      a.settlementId.localeCompare(b.settlementId)
    );

    return this._scheduleService.advanceClock({
      settlementGraphs: orderedGraphs,
      actorStatesById: this._actorStatesById,
      gameSeconds: this._clock.gameSeconds,
      hourOfDay: this._clock.hourOfDay,
      dayNumber: this._clock.dayNumber,
      seasonId: this._clock.seasonId,
      weatherByRegion: this._clock.weatherByRegion,
      defaultWeatherId: this._clock.defaultWeatherId,
    });
  }

  /**
   * Updates an actor's availability status (`active | missing | deceased | imprisoned | incapacitated | traveling`),
   * immediately recalculates local schedule deltas and downstream supply shortages,
   * and bumps the settlement's delta revision.
   */
  setActorAvailability(actorId, { status, reasonTag = 'world_event', gameSeconds } = {}) {
    const cleanStatus = String(status || 'active').trim().toLowerCase();
    if (!VALID_ACTOR_STATUSES.has(cleanStatus)) {
      throw new Error(`Invalid actor status: ${status}`);
    }
    const baseActor = this._actorsById.get(actorId);
    if (!baseActor) {
      throw new Error(`Unknown actorId in LivingPopulationRegistry: ${actorId}`);
    }

    const effectiveSeconds = Number.isFinite(Number(gameSeconds))
      ? Math.max(0, Math.floor(Number(gameSeconds)))
      : this._clock.gameSeconds;

    this._actorStatesById.set(actorId, {
      status: cleanStatus,
      reasonTag: String(reasonTag || 'world_event'),
      updatedAtSeconds: effectiveSeconds,
    });

    const prevRev = this._settlementRevisions.get(baseActor.settlementId) || 1;
    this._settlementRevisions.set(baseActor.settlementId, prevRev + 1);

    const graph = this._settlementGraphs.get(baseActor.settlementId);
    const deltaResult = this._scheduleService.advanceClock({
      settlementGraphs: graph ? [graph] : [],
      actorStatesById: this._actorStatesById,
      gameSeconds: effectiveSeconds,
      hourOfDay: this._clock.hourOfDay,
      dayNumber: this._clock.dayNumber,
      seasonId: this._clock.seasonId,
      weatherByRegion: this._clock.weatherByRegion,
      defaultWeatherId: this._clock.defaultWeatherId,
    });

    return Object.freeze({
      actor: this.getActor(actorId),
      livelihoodReport: this.getSettlementLivelihoodReport(baseActor.settlementId),
      regionDeltaPatches: deltaResult.regionDeltaPatches,
    });
  }

  // ===========================================================================
  // Bridge 1: W8-B6-08 Rare Encounter Engine ("先人后事" Actor Matching & Fallback)
  // ===========================================================================

  /**
   * Matches existing, living settlement actors, households, causal social edges,
   * and livelihood pressures against a `RareEncounterTemplate` requirement spec.
   *
   * @param {object} [requirements]
   * @param {string} [requirements.settlementId]
   * @param {string} [requirements.regionId]
   * @param {string} [requirements.polityId]
   * @param {ReadonlyArray<string>} [requirements.biomeTags]
   * @param {ReadonlyArray<string>} [requirements.seasonTags]
   * @param {ReadonlyArray<string>} [requirements.npcRoleTags]
   * @param {ReadonlyArray<string>} [requirements.settlementNeeds]
   * @param {string} [requirements.requiredRelationKind]
   * @param {boolean} [requirements.requireAvailable=true]
   * @param {boolean} [requirements.requirePresentAtCurrentSlot=false]
   * @param {string} [requirements.preferredLocationKind]
   * @param {number} [requirements.maxMatches=8]
   */
  matchActorsForEncounterRequirements(requirements = {}) {
    const {
      settlementId,
      regionId,
      polityId,
      biomeTags = [],
      seasonTags = [],
      npcRoleTags = [],
      settlementNeeds = [],
      requiredRelationKind = null,
      requireAvailable = true,
      requirePresentAtCurrentSlot = false,
      preferredLocationKind = null,
      maxMatches = 8,
    } = requirements;

    if (seasonTags.length > 0 && !seasonTags.includes(this._clock.seasonId)) {
      return Object.freeze([]);
    }

    if (settlementId) {
      this.ensureSettlementPopulated(settlementId);
    }

    const candidateGraphs = [...this._settlementGraphs.values()]
      .filter((g) => {
        if (settlementId && g.settlementId !== resolveSettlementPopulationSpec(settlementId, this.worldSeed).settlementId) {
          return false;
        }
        if (regionId && g.regionId !== regionId) return false;
        if (polityId && g.polityId !== polityId) return false;
        if (biomeTags.length > 0 && !biomeTags.some((b) => g.biomeTags.includes(b))) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.settlementId.localeCompare(b.settlementId));

    const matches = [];

    for (const graph of candidateGraphs) {
      const livelihood = this.getSettlementLivelihoodReport(graph.settlementId);

      // Filter pressures if settlementNeeds were requested
      let matchedPressure = null;
      if (settlementNeeds.length > 0) {
        matchedPressure =
          livelihood.pressures.find(
            (p) =>
              settlementNeeds.includes(p.kind) ||
              settlementNeeds.includes(p.commodityTag) ||
              p.needTags.some((t) => settlementNeeds.includes(t))
          ) || null;
        if (!matchedPressure) continue;
      } else if (livelihood.pressures.length > 0) {
        matchedPressure = livelihood.pressures[0];
      }

      const primaryRoleSet = new Set(npcRoleTags);
      const candidateResidents = graph.residents.filter((r) => {
        const actor = this.getActor(r.actorId);
        if (!actor) return false;
        if (requireAvailable && actor.status !== 'active') return false;
        if (
          requirePresentAtCurrentSlot &&
          (!actor.currentSchedule || !actor.currentSchedule.availableForInteraction)
        ) {
          return false;
        }
        if (
          preferredLocationKind &&
          actor.currentSchedule?.locationKind !== preferredLocationKind
        ) {
          return false;
        }
        if (primaryRoleSet.size > 0 && !primaryRoleSet.has(r.professionId) && !primaryRoleSet.has(r.guildTag)) {
          return false;
        }
        return true;
      });

      for (const primaryBase of candidateResidents) {
        let matchedRelation = null;
        const secondaryActors = [];

        if (requiredRelationKind) {
          const edges = this.getSocialEdgesForActor(primaryBase.actorId);
          matchedRelation =
            edges.find((e) => e.kind === requiredRelationKind && e.active) || null;
          if (!matchedRelation) continue;

          const otherId =
            matchedRelation.fromActorId === primaryBase.actorId
              ? matchedRelation.toActorId
              : matchedRelation.fromActorId;
          const otherSettlementId =
            matchedRelation.fromActorId === primaryBase.actorId
              ? matchedRelation.toSettlementId
              : matchedRelation.fromSettlementId;

          if (otherSettlementId && !this._settlementGraphs.has(otherSettlementId)) {
            this.ensureSettlementPopulated(otherSettlementId);
          }

          const otherActor = this.getActor(otherId);
          if (otherActor && (!requireAvailable || otherActor.status === 'active')) {
            secondaryActors.push(otherActor);
          } else if (requireAvailable) {
            continue;
          }
        }

        // Fill remaining requested npcRoleTags into secondaryActors if multi-actor encounter
        if (npcRoleTags.length > 1) {
          for (const roleTag of npcRoleTags) {
            if (roleTag === primaryBase.professionId) continue;
            if (secondaryActors.some((a) => a.professionId === roleTag)) continue;
            const coResident = graph.residents.find((r) => {
              if (r.actorId === primaryBase.actorId) return false;
              const full = this.getActor(r.actorId);
              return (
                full &&
                (!requireAvailable || full.status === 'active') &&
                (r.professionId === roleTag || r.guildTag === roleTag)
              );
            });
            if (coResident) {
              secondaryActors.push(this.getActor(coResident.actorId));
            }
          }
        }

        const clueWitnesses = graph.residents
          .filter((r) => {
            if (r.actorId === primaryBase.actorId) return false;
            if (secondaryActors.some((s) => s.actorId === r.actorId)) return false;
            const full = this.getActor(r.actorId);
            if (!full || full.status !== 'active') return false;
            return (
              r.professionId === 'tavern_keeper' ||
              r.professionId === 'stone_oven_baker' ||
              r.professionId === 'ferry_boatman' ||
              r.professionId === 'forest_hunter'
            );
          })
          .slice(0, 3)
          .map((r) => this.getActor(r.actorId));

        const primaryActor = this.getActor(primaryBase.actorId);
        const household = this.getHousehold(primaryBase.householdId);
        const actorBindings = {
          primary: primaryActor.actorId,
          [primaryActor.professionId]: primaryActor.actorId,
        };
        for (const sec of secondaryActors) {
          if (!actorBindings[sec.professionId]) {
            actorBindings[sec.professionId] = sec.actorId;
          }
        }

        matches.push(
          Object.freeze({
            settlementId: graph.settlementId,
            regionId: graph.regionId,
            settlementNameZh: graph.settlementNameZh,
            primaryActor,
            primarySchedule: primaryActor.currentSchedule,
            household,
            secondaryActors: Object.freeze(secondaryActors),
            clueWitnesses: Object.freeze(clueWitnesses),
            matchedRelation,
            matchedPressure,
            actorBindings: Object.freeze(actorBindings),
          })
        );

        if (matches.length >= maxMatches) {
          return Object.freeze(matches);
        }
      }
    }

    return Object.freeze(matches);
  }

  /**
   * Resolves a deterministic, lore-grounded replacement actor when a key bound NPC
   * becomes unavailable (`deceased`, `missing`, `imprisoned`, `incapacitated`, `traveling`).
   *
   * Priority chain (Review Doc Section 2.4 `FallbackPolicy`):
   * 1. Direct craft lineage (`mentor_apprentice` — local first, then estranged/distant apprentice)
   * 2. Active household kin (`spouse` or `parent_child` in the same household)
   * 3. Active workshop assistant (`employer_assistant` in the same household)
   * 4. Active guild colleague or supply-chain partner (`guildTag` / `upstream_supplier` / `old_friendship`)
   * 5. Graceful opportunity closure (`resolved: false, recommendedDisposition: 'graceful_close'`)
   */
  resolveFallbackActorBinding({
    failedActorId,
    opportunityId = null,
    requiredProfessionId = null,
    allowCrossSettlement = true,
  }) {
    const failedActor = this.getActor(failedActorId);
    if (!failedActor) {
      return Object.freeze({
        resolved: false,
        opportunityId,
        failedActorId,
        fallbackActorId: null,
        fallbackActor: null,
        inheritanceMode: 'none',
        relationEdgeId: null,
        crossSettlement: false,
        recommendedDisposition: 'graceful_close',
        narrativeHookZh: '当事匠人无从寻访，旧事暂告搁置',
      });
    }

    if (failedActor.status === 'active') {
      return Object.freeze({
        resolved: true,
        opportunityId,
        failedActorId,
        fallbackActorId: failedActor.actorId,
        fallbackActor: failedActor,
        inheritanceMode: 'original_actor_active',
        relationEdgeId: null,
        crossSettlement: false,
        recommendedDisposition: 'keep_active',
        narrativeHookZh: `${failedActor.nameZh}仍在铺中主事`,
      });
    }

    const edges = this.getSocialEdgesForActor(failedActorId);
    const tryResolveOtherSide = (edge) => {
      const otherId =
        edge.fromActorId === failedActorId ? edge.toActorId : edge.fromActorId;
      const otherSettlementId =
        edge.fromActorId === failedActorId
          ? edge.toSettlementId
          : edge.fromSettlementId;
      const isCross = otherSettlementId !== failedActor.settlementId;
      if (isCross && !allowCrossSettlement) return null;
      if (otherSettlementId && !this._settlementGraphs.has(otherSettlementId)) {
        this.ensureSettlementPopulated(otherSettlementId);
      }
      const candidate = this.getActor(otherId);
      if (!candidate || candidate.status !== 'active') return null;
      return { candidate, isCross, edge };
    };

    // Tier 1: Mentor <-> Apprentice craft lineage (local first, then cross-settlement)
    const apprenticeEdges = edges
      .filter((e) => e.kind === 'mentor_apprentice' && e.active)
      .sort((a, b) => Number(a.crossSettlement) - Number(b.crossSettlement));

    for (const edge of apprenticeEdges) {
      const hit = tryResolveOtherSide(edge);
      if (hit) {
        return Object.freeze({
          resolved: true,
          opportunityId,
          failedActorId,
          fallbackActorId: hit.candidate.actorId,
          fallbackActor: hit.candidate,
          inheritanceMode: 'apprentice_lineage',
          relationEdgeId: edge.edgeId,
          crossSettlement: hit.isCross,
          recommendedDisposition: 'rebind_successor',
          narrativeHookZh: hit.isCross
            ? `远在外埠的门徒${hit.candidate.nameZh}闻讯接手旧托`
            : `门徒${hit.candidate.nameZh}代师看守工坊旧托`,
        });
      }
    }

    // Tier 2: Household kin (`spouse` -> `parent_child`)
    const kinEdges = edges
      .filter((e) => (e.kind === 'spouse' || e.kind === 'parent_child') && e.active)
      .sort((a, b) => (a.kind === 'spouse' ? -1 : b.kind === 'spouse' ? 1 : 0));

    for (const edge of kinEdges) {
      const hit = tryResolveOtherSide(edge);
      if (hit) {
        return Object.freeze({
          resolved: true,
          opportunityId,
          failedActorId,
          fallbackActorId: hit.candidate.actorId,
          fallbackActor: hit.candidate,
          inheritanceMode: 'household_kin',
          relationEdgeId: edge.edgeId,
          crossSettlement: false,
          recommendedDisposition: 'rebind_successor',
          narrativeHookZh: `家眷${hit.candidate.nameZh}守住铺面，代为料理未竟之事`,
        });
      }
    }

    // Tier 3: Workshop assistant (`employer_assistant`)
    const assistantEdges = edges.filter((e) => e.kind === 'employer_assistant' && e.active);
    for (const edge of assistantEdges) {
      const hit = tryResolveOtherSide(edge);
      if (hit) {
        return Object.freeze({
          resolved: true,
          opportunityId,
          failedActorId,
          fallbackActorId: hit.candidate.actorId,
          fallbackActor: hit.candidate,
          inheritanceMode: 'workshop_assistant',
          relationEdgeId: edge.edgeId,
          crossSettlement: false,
          recommendedDisposition: 'rebind_successor',
          narrativeHookZh: `伙计${hit.candidate.nameZh}暂管铺中账册与来客`,
        });
      }
    }

    // Tier 4: Guild colleague or direct trade / neighborhood partner in same settlement
    const targetProfession = requiredProfessionId || failedActor.professionId;
    const localGraph = this._settlementGraphs.get(failedActor.settlementId);
    if (localGraph) {
      const guildPeer = localGraph.residents
        .map((r) => this.getActor(r.actorId))
        .find(
          (a) =>
            a &&
            a.actorId !== failedActorId &&
            a.status === 'active' &&
            (a.professionId === targetProfession || a.guildTag === failedActor.guildTag)
        );
      if (guildPeer) {
        return Object.freeze({
          resolved: true,
          opportunityId,
          failedActorId,
          fallbackActorId: guildPeer.actorId,
          fallbackActor: guildPeer,
          inheritanceMode: 'guild_deputy',
          relationEdgeId: null,
          crossSettlement: false,
          recommendedDisposition: 'rebind_successor',
          narrativeHookZh: `同业匠人${guildPeer.nameZh}受行会之托暂代接洽`,
        });
      }
    }

    const tradeEdges = edges.filter(
      (e) => (e.kind === 'upstream_supplier' || e.kind === 'old_friendship') && e.active
    );
    for (const edge of tradeEdges) {
      const hit = tryResolveOtherSide(edge);
      if (hit) {
        return Object.freeze({
          resolved: true,
          opportunityId,
          failedActorId,
          fallbackActorId: hit.candidate.actorId,
          fallbackActor: hit.candidate,
          inheritanceMode: 'guild_deputy',
          relationEdgeId: edge.edgeId,
          crossSettlement: hit.isCross,
          recommendedDisposition: 'rebind_successor',
          narrativeHookZh: `老街坊${hit.candidate.nameZh}代为转交口信与余务`,
        });
      }
    }

    // Tier 5: Graceful closure when entire household & guild chain is unavailable
    return Object.freeze({
      resolved: false,
      opportunityId,
      failedActorId,
      fallbackActorId: null,
      fallbackActor: null,
      inheritanceMode: 'none',
      relationEdgeId: null,
      crossSettlement: false,
      recommendedDisposition: 'graceful_close',
      narrativeHookZh: `${failedActor.nameZh}铺门紧闭且无人接手，这桩机缘已随风散去`,
    });
  }

  // ===========================================================================
  // Bridge 2: W8-B6-10 Slow-Life Tavern / Shop Premises Regular Patrons
  // ===========================================================================

  /**
   * Selects grounded local regular patrons for a tavern, bakery, or artisan premises
   * based on current schedule slot, qualitative food/drink/music preferences,
   * household daily budget (`cp`), and persistent visit memory.
   *
   * Strictly exposes ZERO numeric affinity values.
   *
   * @param {object} params
   * @param {string} params.settlementId
   * @param {string} [params.premisesId]
   * @param {string} [params.premisesKind='tavern_hearth']
   * @param {ReadonlyArray<string>} [params.menuTags=[]]
   * @param {ReadonlyArray<string>} [params.drinkTags=[]]
   * @param {string | null} [params.musicStyle=null]
   * @param {number} [params.hourOfDay]
   * @param {string} [params.seasonId]
   * @param {number} [params.maxPatrons=6]
   */
  getRegularPatronsForPremises({
    settlementId,
    premisesId,
    premisesKind = 'tavern_hearth',
    menuTags = [],
    drinkTags = [],
    musicStyle = null,
    hourOfDay,
    seasonId,
    maxPatrons = 6,
  }) {
    const graph = this.ensureSettlementPopulated(settlementId);
    const effectivePremisesId = String(
      premisesId || `${graph.settlementId}::premises_${premisesKind}`
    );
    const effectiveHour = Number.isFinite(Number(hourOfDay))
      ? Number(hourOfDay)
      : this._clock.hourOfDay;
    const effectiveSeason = seasonId ? normalizeSeasonId(seasonId) : this._clock.seasonId;
    const phaseId = resolveTimeOfDayPhase(effectiveHour);
    const livelihood = this.getSettlementLivelihoodReport(graph.settlementId);
    const ledgerByHhId = new Map(livelihood.householdLedgers.map((l) => [l.householdId, l]));

    const menuSet = new Set(menuTags);
    const drinkSet = new Set(drinkTags);

    const scoredCandidates = [];

    for (const baseRes of graph.residents) {
      const actor = this.getActor(baseRes.actorId);
      if (!actor || actor.status !== 'active') continue;
      // Tavern keeper running their own tavern is staff, not guest patron
      if (premisesKind === 'tavern_hearth' && actor.professionId === 'tavern_keeper') {
        continue;
      }

      const slot = computeResidentScheduleSlot(baseRes, {
        hourOfDay: effectiveHour,
        dayNumber: this._clock.dayNumber,
        seasonId: effectiveSeason,
        weatherId:
          this._clock.weatherByRegion[graph.regionId] || this._clock.defaultWeatherId,
        effectiveStatus: actor.status,
      });

      // Night sleepers don't visit shops; youth stay home during evening tavern hours
      if (phaseId === 'night_rest' && !slot.isWorking) continue;
      if (premisesKind === 'tavern_hearth' && phaseId === 'dusk_tavern' && !slot.isAtTavern) {
        continue;
      }

      const memKey = `${effectivePremisesId}::${actor.actorId}`;
      const mem = this._patronMemoryByKey.get(memKey) || {
        visitCount: 0,
        fulfilledOrderStreak: 0,
        favoriteOrderedDishTag: null,
        favoriteOrderedDrinkTag: null,
        lastVisitedDay: null,
      };

      const matchedDishes = actor.preferences.culinaryTastes.filter((t) => menuSet.has(t));
      const matchedDrinks = actor.preferences.drinkPreferences.filter((t) => drinkSet.has(t));
      const musicMatched = Boolean(
        musicStyle && actor.preferences.musicStyles.includes(musicStyle)
      );

      const hhLedger = ledgerByHhId.get(actor.householdId);
      const baseHh = this.getHousehold(actor.householdId);
      const spendingAllowanceCp = Math.max(
        18,
        Math.min(
          160,
          Math.round(
            (hhLedger?.effectiveNetMarginCp ?? 36) * 0.65 +
              (baseHh?.livelihoodLedger.savingsCp ?? 500) * 0.02
          )
        )
      );

      // Internal sorting key only (never exposed externally as numeric affinity!)
      const internalPriority =
        (slot.isAtTavern ? 40 : 10) +
        matchedDishes.length * 18 +
        matchedDrinks.length * 14 +
        (musicMatched ? 12 : 0) +
        Math.min(25, mem.visitCount * 5);

      const preferredDishTag =
        (mem.favoriteOrderedDishTag && menuSet.has(mem.favoriteOrderedDishTag)
          ? mem.favoriteOrderedDishTag
          : matchedDishes[0]) || actor.preferences.culinaryTastes[0];

      const preferredDrinkTag =
        (mem.favoriteOrderedDrinkTag && drinkSet.has(mem.favoriteOrderedDrinkTag)
          ? mem.favoriteOrderedDrinkTag
          : matchedDrinks[0]) || actor.preferences.drinkPreferences[0];

      const relevantPressures = livelihood.pressures.filter(
        (p) =>
          p.involvedActorIds.includes(actor.actorId) ||
          (hhLedger && hhLedger.shortageGoods.includes(p.commodityTag))
      );

      const rumorHooksZh =
        relevantPressures.length > 0
          ? relevantPressures.map((p) => p.observableSignsZh[0]).filter(Boolean)
          : [`${actor.roleZh}聊起近来街坊生计平顺`];

      const rapportBand = deriveQualitativeRapportBand(
        mem.visitCount,
        mem.fulfilledOrderStreak
      );

      scoredCandidates.push({
        internalPriority,
        actorId: actor.actorId,
        profile: Object.freeze({
          actorId: actor.actorId,
          nameZh: actor.nameZh,
          roleZh: actor.roleZh,
          professionId: actor.professionId,
          raceId: actor.raceId,
          householdId: actor.householdId,
          householdNameZh: baseHh?.householdNameZh || '',
          rapportBand,
          rapportLabelZh: RAPPORT_BAND_LABEL_ZH[rapportBand],
          visitCount: mem.visitCount,
          lastVisitedDay: mem.lastVisitedDay,
          tableSeatTag: actor.preferences.preferredTableSeat,
          temperamentTag: actor.preferences.temperamentTag,
          qualitativeFit: Object.freeze({
            menuMatched: matchedDishes.length > 0,
            drinkMatched: matchedDrinks.length > 0,
            musicMatched,
          }),
          desiredOrder: Object.freeze({
            dishTag: preferredDishTag,
            drinkTag: preferredDrinkTag,
            isRepeatFavorite:
              preferredDishTag === mem.favoriteOrderedDishTag ||
              preferredDrinkTag === mem.favoriteOrderedDrinkTag,
            budgetCapCp: spendingAllowanceCp,
          }),
          rumorHooksZh: Object.freeze(rumorHooksZh.slice(0, 2)),
        }),
      });
    }

    scoredCandidates.sort((a, b) => {
      if (b.internalPriority !== a.internalPriority) {
        return b.internalPriority - a.internalPriority;
      }
      return a.actorId.localeCompare(b.actorId);
    });

    return Object.freeze(
      scoredCandidates.slice(0, Math.max(1, maxPatrons)).map((c) => c.profile)
    );
  }

  /**
   * Records a patron's completed tavern/shop visit and updates their qualitative
   * repeat-order memory & rapport band (zero numeric affinity!).
   */
  recordPatronVisitOutcome({
    premisesId,
    settlementId,
    actorId,
    servedDishTag = null,
    servedDrinkTag = null,
    musicStylePlayed = null,
    dayNumber,
  }) {
    if (settlementId) {
      this.ensureSettlementPopulated(settlementId);
    }
    const actor = this.getActor(actorId);
    if (!actor) {
      throw new Error(`Unknown patron actorId: ${actorId}`);
    }

    const effectivePremisesId = String(
      premisesId || `${actor.settlementId}::premises_tavern_hearth`
    );
    const memKey = `${effectivePremisesId}::${actor.actorId}`;
    const prev = this._patronMemoryByKey.get(memKey) || {
      visitCount: 0,
      fulfilledOrderStreak: 0,
      favoriteOrderedDishTag: null,
      favoriteOrderedDrinkTag: null,
      lastVisitedDay: null,
    };

    const dishMatched = Boolean(
      servedDishTag && actor.preferences.culinaryTastes.includes(servedDishTag)
    );
    const drinkMatched = Boolean(
      servedDrinkTag && actor.preferences.drinkPreferences.includes(servedDrinkTag)
    );
    const musicMatched = Boolean(
      musicStylePlayed && actor.preferences.musicStyles.includes(musicStylePlayed)
    );
    const satisfied = dishMatched || drinkMatched;

    const visitCount = prev.visitCount + 1;
    const fulfilledOrderStreak = satisfied ? prev.fulfilledOrderStreak + 1 : 0;
    const favoriteOrderedDishTag = dishMatched
      ? servedDishTag
      : prev.favoriteOrderedDishTag;
    const favoriteOrderedDrinkTag = drinkMatched
      ? servedDrinkTag
      : prev.favoriteOrderedDrinkTag;
    const effectiveDay = Number.isFinite(Number(dayNumber))
      ? Math.max(1, Math.floor(Number(dayNumber)))
      : this._clock.dayNumber;

    const nextMem = Object.freeze({
      premisesId: effectivePremisesId,
      actorId: actor.actorId,
      visitCount,
      fulfilledOrderStreak,
      favoriteOrderedDishTag,
      favoriteOrderedDrinkTag,
      lastVisitedDay: effectiveDay,
    });
    this._patronMemoryByKey.set(memKey, nextMem);

    const rapportBand = deriveQualitativeRapportBand(visitCount, fulfilledOrderStreak);

    return Object.freeze({
      premisesId: effectivePremisesId,
      actorId: actor.actorId,
      nameZh: actor.nameZh,
      visitCount,
      fulfilledOrderStreak,
      favoriteOrderedDishTag,
      favoriteOrderedDrinkTag,
      lastVisitedDay: effectiveDay,
      rapportBand,
      rapportLabelZh: RAPPORT_BAND_LABEL_ZH[rapportBand],
      satisfactionSummary: Object.freeze({
        satisfied,
        dishMatched,
        drinkMatched,
        musicMatched,
      }),
    });
  }

  // ===========================================================================
  // Bridge 3: WorldInstance SettlementDelta & Snapshot Persistence
  // ===========================================================================

  /**
   * Exports `SettlementDelta[]` records conforming strictly to `src/contracts/WorldInstance.d.ts`.
   */
  exportSettlementDeltas() {
    const orderedIds = this.listPopulatedSettlementIds();
    return Object.freeze(
      orderedIds.map((settlementId) => {
        const report = this.getSettlementLivelihoodReport(settlementId);
        const shortageMap = {};
        for (const hh of report.householdLedgers) {
          if (hh.shortageGoods.length > 0 || !hh.isOperational) {
            shortageMap[hh.householdId] = {
              isOperational: hh.isOperational,
              shortageGoods: [...hh.shortageGoods],
              effectiveNetMarginCp: hh.effectiveNetMarginCp,
            };
          }
        }
        return Object.freeze({
          settlementId: report.settlementId,
          regionId: report.regionId,
          prosperityState: report.prosperityState,
          populationCount: report.activePopulationCount,
          crisisFlags: [...report.crisisFlags],
          revision: this._settlementRevisions.get(settlementId) || 1,
          changes: Object.freeze({
            seasonId: report.seasonId,
            weatherId: report.weatherId,
            activePressureIds: report.pressures.map((p) => p.pressureId),
            householdDisruptions: shortageMap,
          }),
        });
      })
    );
  }

  exportSnapshot() {
    const actorStates = {};
    for (const [actorId, state] of this._actorStatesById.entries()) {
      if (state.status !== 'active' || state.reasonTag !== 'initial_spawn') {
        actorStates[actorId] = { ...state };
      }
    }

    const patronMemories = {};
    for (const [key, mem] of this._patronMemoryByKey.entries()) {
      patronMemories[key] = { ...mem };
    }

    const settlementRevisions = {};
    for (const [sid, rev] of this._settlementRevisions.entries()) {
      settlementRevisions[sid] = rev;
    }

    return Object.freeze({
      schemaVersion: 1,
      worldId: this.worldId,
      worldSeed: this.worldSeed,
      generatorVersion: this.generatorVersion,
      domainId: this.domainId,
      floorId: this.floorId,
      epoch: this.epoch,
      populatedSettlementIds: this.listPopulatedSettlementIds(),
      clock: {
        ...this._clock,
        weatherByRegion: { ...this._clock.weatherByRegion },
      },
      actorStates,
      patronMemories,
      settlementRevisions,
    });
  }

  restoreSnapshot(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      throw new Error('Invalid LivingPopulationRegistry snapshot');
    }

    for (const sid of snapshot.populatedSettlementIds || []) {
      this.ensureSettlementPopulated(sid);
    }

    if (snapshot.actorStates && typeof snapshot.actorStates === 'object') {
      for (const [actorId, state] of Object.entries(snapshot.actorStates)) {
        if (this._actorsById.has(actorId) && VALID_ACTOR_STATUSES.has(state.status)) {
          this._actorStatesById.set(actorId, {
            status: state.status,
            reasonTag: String(state.reasonTag || 'restored'),
            updatedAtSeconds: Number(state.updatedAtSeconds || 0),
          });
        }
      }
    }

    if (snapshot.patronMemories && typeof snapshot.patronMemories === 'object') {
      for (const [key, mem] of Object.entries(snapshot.patronMemories)) {
        this._patronMemoryByKey.set(key, Object.freeze({ ...mem }));
      }
    }

    if (snapshot.settlementRevisions && typeof snapshot.settlementRevisions === 'object') {
      for (const [sid, rev] of Object.entries(snapshot.settlementRevisions)) {
        this._settlementRevisions.set(sid, Number(rev) || 1);
      }
    }

    if (snapshot.clock) {
      this.advanceWorldClock(snapshot.clock);
    }
    return this;
  }
}
