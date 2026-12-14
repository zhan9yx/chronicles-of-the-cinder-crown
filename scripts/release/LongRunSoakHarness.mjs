/**
 * @file scripts/release/LongRunSoakHarness.mjs
 * Accelerated 60-Minute Equivalent Mixed-Gameplay Soak Test Harness (WP-05-09).
 *
 * Continuously drives the real domain & lifecycle closed loop across multi-round
 * campaign journeys:
 *   Title (0 ticks) -> 4-Step Creator (CampaignDraft) -> WorldSession Exploration
 *   -> DialogueSession -> QuestService Accept -> CombatService Meter Move & Kill
 *   -> Inventory Loot & TransactionCoordinator Shop Trade -> Long Rest Time Advance
 *   -> Signed SaveEnvelope Write & Reload Switch -> Return-to-Title 14-Step Teardown.
 *
 * Collects real wall-clock CPU frame percentiles (P50 / P95 / P99), V8 heap trajectory,
 * and strict post-teardown handle / timer / listener / disposable leak counts (must be 0).
 */

import { performance } from 'node:perf_hooks';

import {
  CONTRACT_VERSION,
  validateCharacterRecord,
  validateCommandResult,
  validateSaveEnvelope,
  validateWorldClockState,
  validateWorldSession,
} from '../../src/contracts/validators.js';
import { CampaignDraft } from '../../src/app/CampaignDraft.js';
import {
  computeSaveChecksumHex,
  computeSaveCrc32Hex,
} from '../../src/app/CampaignFactory.js';
import { GameLifecycle } from '../../src/app/GameLifecycle.js';
import { WorldSession } from '../../src/app/WorldSession.js';
import {
  collectSessionLeakDiagnostics,
  teardownWorldSession,
} from '../../src/app/WorldSessionTeardown.js';
import {
  LONG_REST_SECONDS,
  RestAndTravelResolver,
  WorldClock,
} from '../../src/time/index.js';
import { createCharacter } from '../../src/rules/DnD5eCombatAndSpells.js';
import { CombatService } from '../../src/domain/combat/index.js';
import {
  DialogueSession,
  QuestService,
  assertZeroAffinityExposure,
} from '../../src/domain/quests/index.js';
import {
  EconomyLedger,
  TransactionCoordinator,
} from '../../src/domain/economy/index.js';
import { InventoryService } from '../../src/domain/inventory/index.js';
import {
  PerformancePercentileCollector,
  STANDARD_QUALITY_BUDGET_PROFILE,
} from './PerformancePercentileCollector.mjs';

const SOAK_ARCHETYPES = Object.freeze([
  Object.freeze({
    raceId: 'human',
    classId: 'fighter',
    originId: 'origin_border_hunter',
    factionId: 'faction_dawncrown_realm',
    name: '艾林',
    build: 'balanced',
  }),
  Object.freeze({
    raceId: 'elf',
    classId: 'ranger',
    originId: 'origin_woodland_scout',
    factionId: 'faction_verdant_bough_pact',
    name: '林松弦',
    build: 'slender',
  }),
  Object.freeze({
    raceId: 'dwarf',
    classId: 'paladin',
    originId: 'origin_smith_apprentice',
    factionId: 'faction_bronze_anvil_court',
    name: '索林',
    build: 'broad',
  }),
  Object.freeze({
    raceId: 'human',
    classId: 'rogue',
    originId: 'origin_south_sea_sailor',
    factionId: 'faction_whitegull_free_port',
    name: '沈青梭',
    build: 'slender',
  }),
  Object.freeze({
    raceId: 'elf',
    classId: 'wizard',
    originId: 'origin_fallen_scholar',
    factionId: 'faction_dawncrown_realm',
    name: '莱拉',
    build: 'slender',
  }),
  Object.freeze({
    raceId: 'tiefling',
    classId: 'bard',
    originId: 'origin_caravan_clerk',
    factionId: 'faction_unbound_free_wanderer',
    name: '陆潮生',
    build: 'balanced',
  }),
]);

function stripEnvelopeSignatures(envelope) {
  const { checksum: _c, crc32Signature: _s, ...body } = envelope || {};
  return body;
}

function createInMemoryAtomicSaveManager() {
  const slots = new Map();
  const order = [];

  return {
    async save(envelope) {
      const cloned = JSON.parse(JSON.stringify(envelope));
      const body = stripEnvelopeSignatures(cloned);
      cloned.crc32Signature = computeSaveCrc32Hex(body);
      cloned.checksum = computeSaveChecksumHex(body);
      const check = validateSaveEnvelope(cloned);
      if (!check.ok) {
        return {
          ok: false,
          code: 'VALIDATION_FAILED',
          recoverable: false,
          message: check.errors.map((e) => `${e.path}:${e.code}`).join('; '),
          slotId: cloned.slotId,
        };
      }
      slots.set(cloned.slotId, cloned);
      const existingIdx = order.indexOf(cloned.slotId);
      if (existingIdx >= 0) order.splice(existingIdx, 1);
      order.push(cloned.slotId);
      return {
        ok: true,
        slotId: cloned.slotId,
        campaignId: cloned.campaignId,
        revision: cloned.revision,
        checksum: cloned.checksum,
        storageBackend: 'memory',
        nativePath: null,
      };
    },

    async load(slotId) {
      const hit = slots.get(slotId);
      if (!hit) {
        return {
          ok: false,
          code: 'SLOT_NOT_FOUND',
          recoverable: true,
          message: `Slot "${slotId}" not found`,
          slotId,
        };
      }
      const expected = computeSaveChecksumHex(stripEnvelopeSignatures(hit));
      if (hit.checksum !== expected) {
        return {
          ok: false,
          code: 'CHECKSUM_MISMATCH',
          recoverable: false,
          message: 'Checksum mismatch detected during load',
          slotId,
        };
      }
      return {
        ok: true,
        envelope: JSON.parse(JSON.stringify(hit)),
      };
    },

    async listSummaries() {
      return order.map((slotId) => {
        const env = slots.get(slotId);
        return {
          slotId,
          slotLabel: slotId,
          slotKind: 'manual',
          exists: true,
          corrupted: false,
          campaignId: env.campaignId,
          schemaVersion: env.schemaVersion,
          revision: env.revision,
          savedAtUtc: env.savedAtUtc,
          heroName: env.character.name,
          heroRaceId: env.character.raceId,
          heroClassId: env.character.classId,
          originId: env.character.originId,
          level: env.character.level,
          difficultyId: env.world.difficultyId || 'balanced',
          regionId: env.world.regionId,
          regionName: env.world.regionName || '碎石水车峡谷',
          dayCount: (env.clock.epochDay || 0) + 1,
          playTimeSeconds: env.clock.totalGameSeconds,
          goldGp: env.character.goldGp,
          worldSeed: env.world.seed,
          partySize: 1 + (env.party?.length || 0),
          storageBackend: 'memory',
          checksumVerified: true,
        };
      });
    },

    async getMostRecentValidSummary() {
      const list = await this.listSummaries();
      return list.length > 0 ? list[list.length - 1] : null;
    },

    verifyIntegrity(envelope) {
      const expected = computeSaveChecksumHex(stripEnvelopeSignatures(envelope));
      const ok = Boolean(envelope?.checksum && envelope.checksum === expected);
      return {
        validJson: true,
        hasChecksum: Boolean(envelope?.checksum),
        checksumVerified: ok,
        crc32Verified: ok,
        tamperDetected: !ok,
        expectedChecksum: expected,
        providedChecksum: envelope?.checksum ?? null,
      };
    },
  };
}

function attachSimulatedSessionResources(session, cycleIdx) {
  const domTarget = {
    _listeners: new Map(),
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      this._listeners.get(type)?.delete(fn);
    },
  };

  session.registerDomListener(domTarget, 'pointermove', () => {});
  session.registerTimer(() => {}, 60000);

  const mockSceneParent = {
    children: [],
    remove(node) {
      const idx = this.children.indexOf(node);
      if (idx >= 0) this.children.splice(idx, 1);
    },
  };
  const mockChunkGroup = {
    name: `soak_chunk_group_${cycleIdx}`,
    parent: mockSceneParent,
  };
  mockSceneParent.children.push(mockChunkGroup);
  session.registerSceneNode(mockChunkGroup);

  const trackedDisposable = {
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
  if (typeof session.resources?.track === 'function') {
    session.resources.track(trackedDisposable, `soak_mesh_cache_${cycleIdx}`);
  } else if (typeof session.resources?.retain === 'function') {
    session.resources.retain(trackedDisposable);
  }

  return { domTarget, mockSceneParent, trackedDisposable };
}

/**
 * Executes the 60-minute equivalent mixed-gameplay soak simulation.
 *
 * @param {object} [options]
 * @param {number} [options.targetSimulatedMinutes=60]
 * @param {number} [options.cycles=6]
 * @param {number} [options.measuredFrames=3600]
 * @param {number} [options.warmupFrames=120]
 */
export async function runLongRunSoakSimulation(options = {}) {
  const wallStartMs = performance.now();
  const targetSimulatedMinutes = Math.max(1, Number(options.targetSimulatedMinutes ?? 60));
  const cycles = Math.max(2, Math.trunc(Number(options.cycles ?? 6)));
  const totalMeasuredFrames = Math.max(cycles * 20, Math.trunc(Number(options.measuredFrames ?? 3600)));
  const warmupFrames = Math.max(10, Math.trunc(Number(options.warmupFrames ?? 120)));

  const framesPerCycle = Math.ceil(totalMeasuredFrames / cycles);
  const realSecondsPerFrame = (targetSimulatedMinutes * 60) / (framesPerCycle * cycles);

  const collector = new PerformancePercentileCollector({
    capacity: totalMeasuredFrames,
    gpuMeasured: false,
    meta: {
      contractVersion: 1,
      machineModel: 'Headless Release Soak Harness',
      osVersion: `${process.platform}-${process.arch}`,
      runtimeEngine: 'node_headless',
      runtimeVersion: process.version,
      cssWidth: 1440,
      cssHeight: 900,
      dpr: 2,
      qualityTier: 'standard',
      worldSeed: 'CINDER-7042-GORGE',
      spawnCoords: { x: 0, y: 0, z: 0 },
      cameraPose: {
        position: { x: 0, y: 12, z: 14 },
        target: { x: 0, y: 1.2, z: 0 },
      },
      replayId: 'soak_60m_mixed_journey_v1',
      cacheState: 'warm',
      scenarioId: 'custom',
      warmupFrames,
      measuredFrames: framesPerCycle * cycles,
      capturedAtUtc: new Date().toISOString(),
    },
  });

  collector.recordHeapCheckpoint('soak_initial');

  const saveManager = createInMemoryAtomicSaveManager();
  const allTornDownSessions = [];
  const attachedTrackers = [];

  const lifecycle = new GameLifecycle({
    saveManager,
    sessionFactory: async ({ campaign, envelope }) => {
      const activeEnv = envelope || campaign?.initialSaveEnvelope;
      const ws = new WorldSession({
        campaignId: activeEnv.campaignId,
        seed: activeEnv.world.seed,
        initialClockState: activeEnv.clock,
        character: activeEnv.character,
        party: activeEnv.party,
      });
      ws.activate();
      const tracker = attachSimulatedSessionResources(ws, allTornDownSessions.length + 1);
      attachedTrackers.push({ session: ws, ...tracker });
      return ws;
    },
    teardownHandler: async (session) => {
      await teardownWorldSession(session);
      allTornDownSessions.push(session);
    },
  });

  await lifecycle.transitionTo('TITLE_SCREEN');

  // Verify Title Screen 0 simulation ticks invariant before starting soak
  let titleWorldTicks = 0;
  for (let i = 0; i < 10; i += 1) {
    if (lifecycle.tickSimulation(0.016)) {
      titleWorldTicks += 1;
    }
  }

  // Warmup pass so JIT compilation spikes do not distort steady-state P50/P95/P99
  const warmupClock = new WorldClock({ totalGameSeconds: 28800, baseRate: 60 });
  for (let w = 0; w < warmupFrames; w += 1) {
    collector.measureFrame(
      () => {
        warmupClock.tick(0.016);
      },
      { isWarmup: true, simStepMs: 16.6667 }
    );
  }

  let simulatedRealSeconds = 0;
  let simulatedInGameSeconds = 0;
  let totalDialogueInteractions = 0;
  let totalQuestsCompleted = 0;
  let totalCombatsResolved = 0;
  let totalTradesExecuted = 0;
  let totalLongRestsCompleted = 0;
  let totalSaveLoadRoundTrips = 0;
  const cycleReports = [];
  const invariantViolations = [];

  for (let cycleIdx = 0; cycleIdx < cycles; cycleIdx += 1) {
    const archetype = SOAK_ARCHETYPES[cycleIdx % SOAK_ARCHETYPES.length];
    const cycleSeed = `CINDER-${7040 + cycleIdx}-GORGE`;

    // 1. Verify Title Screen has activeSession === null
    if (lifecycle.currentState !== 'TITLE_SCREEN' || lifecycle.activeSession !== null) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Expected TITLE_SCREEN with null activeSession`);
    }

    // 2. 4-Step Character Creation via CampaignDraft
    const draft = new CampaignDraft({
      seed: cycleSeed,
      difficultyId: cycleIdx % 2 === 0 ? 'balanced' : 'tactical',
    });
    draft.updateStep1RaceAndBody({
      raceId: archetype.raceId,
      bodyBuildId: archetype.build,
      heightScale: 1.02,
    });
    draft.nextStep();
    draft.updateStep2Appearance({
      heightScale: 1.02,
      bodyBuildId: archetype.build,
    });
    draft.nextStep();
    draft.updateStep3ClassAndAbilities({
      classId: archetype.classId,
    });
    draft.nextStep();
    draft.updateStep4OriginAndIdentity({
      originId: archetype.originId,
      allegianceFactionId: archetype.factionId,
      name: archetype.name,
    });

    const startRes = await lifecycle.startNewCampaign(draft.getSnapshot());
    if (!startRes.ok || !lifecycle.activeSession) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: startNewCampaign failed`);
      break;
    }

    const session = lifecycle.activeSession;
    if (!validateWorldSession(session).ok) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: WorldSession failed contract validation`);
    }

    // Bind per-session domain services (Clock, Dialogue, Quests, Combat, Inventory, Economy)
    const domainClock = new WorldClock(session.clock.getState());
    const restResolver = new RestAndTravelResolver(domainClock);

    const questId = `quest_soak_patrol_${cycleIdx + 1}`;
    const questDef = {
      id: questId,
      title: `峡谷巡防清剿卷第${cycleIdx + 1}章`,
      turnInNpcId: 'npc_warden_haldor',
      rewards: {
        goldGp: 85,
        xp: 200,
        items: [{ id: 'commendation_seal', quantity: 1 }],
        worldFlags: [`patrol_cleared_${cycleIdx + 1}`],
      },
      stages: [
        {
          id: 'stage_1_hunt_and_loot',
          title: '击退峡谷劫掠者并回收密函',
          nextStageId: 'stage_2_report',
          objectives: [
            { id: 'obj_kill_raider', type: 'kill', targetId: 'gorge_raider', requiredCount: 1 },
            { id: 'obj_loot_dispatch', type: 'pickup', targetId: 'sealed_dispatch', requiredCount: 1 },
          ],
        },
        {
          id: 'stage_2_report',
          title: '返回哨所向军曹复命',
          nextStageId: null,
          objectives: [
            { id: 'obj_talk_haldor', type: 'talk', targetId: 'npc_warden_haldor', requiredCount: 1 },
          ],
        },
      ],
    };

    const ledger = new EconomyLedger({
      sessionId: session.id,
      eventBus: session.events,
      initialBalancesGp: {
        [startRes.campaign.character.id]: startRes.campaign.character.goldGp + 100,
        merchant_forge: 500,
      },
    });
    const inventory = new InventoryService({
      sessionId: session.id,
      eventBus: session.events,
    });
    inventory.ensureActor(startRes.campaign.character.id);
    inventory.ensureActor('merchant_forge');
    inventory.addItems('merchant_forge', [
      { id: 'field_ration_pack', instanceId: `ration_${cycleIdx}_1`, quantity: 1 },
    ]);

    const txCoordinator = new TransactionCoordinator({
      economyLedger: ledger,
      inventoryService: inventory,
      eventBus: session.events,
      commandBus: session.commands,
      sessionId: session.id,
    });

    let grantedQuestGoldGp = 0;
    const questService = new QuestService({
      quests: [questDef],
      eventBus: session.events,
      commandBus: session.commands,
      sessionId: session.id,
      onDispatchRewardSettlement: (settlement) => {
        grantedQuestGoldGp += settlement.rewards.goldGp;
        ledger.credit({
          commandId: `cmd_quest_reward_${cycleIdx}`,
          actorId: startRes.campaign.character.id,
          amountGp: settlement.rewards.goldGp,
          kind: 'quest_reward',
          reason: 'Patrol quest reward',
        });
      },
    });

    // 3. Dialogue -> Accept Quest
    const dialogue = new DialogueSession({
      sessionId: session.id,
      actorId: startRes.campaign.character.id,
      eventBus: session.events,
      clock: domainClock,
    });
    const dlgStart = dialogue.start({
      npc: {
        npcId: 'npc_warden_haldor',
        nameZh: '哈尔多军曹',
        titleZh: '峡谷哨卫',
        position: { x: 2, y: 0, z: 0 },
      },
      player: {
        id: startRes.campaign.character.id,
        goldGp: ledger.getBalanceGp(startRes.campaign.character.id),
        inventory: [],
        position: { x: 0, y: 0, z: 2 },
      },
      nodes: [
        {
          id: 'node_intro',
          spokenLineZh: '北侧雾林有劫掠者出没，你可愿前往清剿？',
          choices: [
            {
              id: 'choice_accept',
              label: '交给我处理。',
              nextNodeId: null,
              effects: { acceptQuestId: questId },
            },
          ],
        },
      ],
    });
    assertZeroAffinityExposure(dlgStart);
    dialogue.choose('choice_accept');
    dialogue.dispose();
    totalDialogueInteractions += 1;

    const acceptRes = questService.acceptQuest({
      commandId: `cmd_accept_${cycleIdx}`,
      questId,
    });
    if (!acceptRes.ok || !validateCommandResult(acceptRes).ok) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Quest acceptance failed`);
    }

    // 4. Exploration Simulation Frames (first half of cycle frames)
    const firstHalfFrames = Math.floor(framesPerCycle / 2);
    let actorPosX = 0;
    let actorPosZ = 0;

    for (let f = 0; f < firstHalfFrames; f += 1) {
      collector.measureFrame(
        (timer) => {
          timer.measure('simulation', () => {
            timer.measure('world', () => {
              const tickOut = domainClock.tick(realSecondsPerFrame);
              session.clock.tick(realSecondsPerFrame);
              if (tickOut) simulatedInGameSeconds += tickOut.elapsedSec;
            });
            timer.measure('physics', () => {
              actorPosX = Number((actorPosX + 0.12).toFixed(4));
              actorPosZ = Number((actorPosZ + 0.08).toFixed(4));
              session.world.querySupport?.(actorPosX, actorPosZ);
            });
            timer.measure('npc', () => {
              // Lightweight deterministic schedule evaluation
              const cal = domainClock.getCalendarDate();
              return cal.hour >= 7 && cal.hour < 20 ? 'work' : 'rest';
            });
            timer.measure('ui', () => {
              return domainClock.getTotalGameSeconds();
            });
          });
        },
        { simStepMs: 16.6667 }
      );
      simulatedRealSeconds += realSecondsPerFrame;
    }

    // 5. Tactical Combat Adjudication (Meter move + lethal melee hit advancing quest)
    const heroUnit = createCharacter({
      id: startRes.campaign.character.id,
      name: startRes.campaign.character.name,
      faction: 'party',
      raceId: startRes.campaign.character.raceId,
      classId: 'fighter',
      level: 5,
      position: { x: 0, y: 0, z: 0 },
    });
    heroUnit.abilities.STR = 20;
    heroUnit.meleeWeapon.attackBonus = 14;
    heroUnit.meleeWeapon.damageDice = '3d10+8';

    const raiderUnit = createCharacter({
      id: `raider_${cycleIdx}`,
      name: '峡谷劫掠者',
      faction: 'hostile',
      raceId: 'human',
      classId: 'rogue',
      level: 1,
      position: { x: 4.5, y: 0, z: 0 },
    });
    raiderUnit.archetypeId = 'gorge_raider';
    raiderUnit.hp = 6;

    const combatService = new CombatService({
      seed: `soak_combat_${cycleIdx}`,
      eventBus: session.events,
      sessionId: session.id,
      enforceTurnOrder: false,
    });
    combatService.startEncounter([heroUnit, raiderUnit]);
    const combatMove = combatService.move({
      actorId: heroUnit.id,
      targetPos: { x: 3.0, y: 0, z: 0 },
      floorId: 0,
    });
    const combatStrike = combatService.resolveAction({
      actorId: heroUnit.id,
      actionId: 'basic_melee',
      targetId: raiderUnit.id,
    });
    if (!combatMove.ok || !combatStrike.ok || raiderUnit.hp !== 0) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Combat adjudication failed`);
    }
    combatService.dispose();
    totalCombatsResolved += 1;

    // 6. Loot Pickup, Bilateral Shop Trade & Quest Turn-In
    inventory.addItems(startRes.campaign.character.id, [
      { id: 'sealed_dispatch', quantity: 1 },
    ]);
    questService.applyEvent({
      eventId: `evt_pickup_${cycleIdx}`,
      type: 'inventory/item_added',
      payload: { itemId: 'sealed_dispatch', quantity: 1 },
    });
    questService.applyEvent({
      eventId: `evt_talk_${cycleIdx}`,
      type: 'dialogue/choice_selected',
      payload: { npcId: 'npc_warden_haldor', choiceId: 'report_victory' },
    });

    const tradeRes = txCoordinator.executeTrade({
      commandId: `cmd_trade_${cycleIdx}`,
      buyerId: startRes.campaign.character.id,
      sellerId: 'merchant_forge',
      items: [{ instanceId: `ration_${cycleIdx}_1`, quantity: 1 }],
      totalCostGp: 18,
    });
    if (!tradeRes.ok) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Shop trade failed (${tradeRes.code})`);
    } else {
      totalTradesExecuted += 1;
    }

    const turnInRes = questService.turnInAndClaimReward({
      commandId: `cmd_turnin_${cycleIdx}`,
      questId,
      npcId: 'npc_warden_haldor',
    });
    const duplicateTurnIn = questService.turnInAndClaimReward({
      commandId: `cmd_turnin_dup_${cycleIdx}`,
      questId,
      npcId: 'npc_warden_haldor',
    });
    if (!turnInRes.ok || duplicateTurnIn.ok !== false || duplicateTurnIn.code !== 'REWARD_ALREADY_CLAIMED') {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Quest turn-in or duplicate reward lock failed`);
    } else {
      totalQuestsCompleted += 1;
    }

    // 7. Long Rest Time Advancement (+8 hours = 28,800 game seconds)
    const beforeRestSec = domainClock.getTotalGameSeconds();
    restResolver.longRest();
    const afterRestSec = domainClock.getTotalGameSeconds();
    session.clock.advanceBy(afterRestSec - beforeRestSec, 'long_rest');
    simulatedInGameSeconds += afterRestSec - beforeRestSec;
    if (afterRestSec - beforeRestSec !== LONG_REST_SECONDS) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Long rest delta mismatch`);
    } else {
      totalLongRestsCompleted += 1;
    }

    // 8. Second half of exploration frames before Save/Load round-trip
    const secondHalfFrames = framesPerCycle - firstHalfFrames;
    for (let f = 0; f < secondHalfFrames; f += 1) {
      collector.measureFrame(
        (timer) => {
          timer.measure('simulation', () => {
            timer.measure('world', () => {
              const tickOut = domainClock.tick(realSecondsPerFrame);
              session.clock.tick(realSecondsPerFrame);
              if (tickOut) simulatedInGameSeconds += tickOut.elapsedSec;
            });
            timer.measure('physics', () => {
              actorPosX = Number((actorPosX - 0.05).toFixed(4));
              session.world.querySupport?.(actorPosX, actorPosZ);
            });
            timer.measure('ui', () => ledger.getBalanceGp(startRes.campaign.character.id));
          });
        },
        { simStepMs: 16.6667 }
      );
      simulatedRealSeconds += realSecondsPerFrame;
    }

    // 9. Save & Reload Campaign Switch (verifies atomic save + old session teardown + hydration parity)
    const expectedBalanceGp = ledger.getBalanceGp(startRes.campaign.character.id);
    const questSerialized = questService.serialize();
    const clockSnapshot = domainClock.getState();
    if (!validateWorldClockState(clockSnapshot).ok) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Invalid WorldClockState before save`);
    }

    const updatedCharacter = {
      ...startRes.campaign.character,
      goldGp: expectedBalanceGp,
      spawnWorldPos: { x: actorPosX, y: 0, z: actorPosZ },
      inventory: [
        ...startRes.campaign.character.inventory,
        { id: 'sealed_dispatch', quantity: 1 },
        { id: 'field_ration_pack', quantity: 1 },
      ],
    };
    if (!validateCharacterRecord(updatedCharacter).ok) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Updated CharacterRecord failed validation`);
    }

    const slotId = `soak_slot_${cycleIdx + 1}`;
    const saveEnvelope = {
      ...startRes.campaign.initialSaveEnvelope,
      slotId,
      revision: 2,
      savedAtUtc: new Date().toISOString(),
      character: updatedCharacter,
      clock: clockSnapshot,
      systems: {
        ...startRes.campaign.initialSaveEnvelope.systems,
        quests: questSerialized,
      },
    };
    const unsignedBody = stripEnvelopeSignatures(saveEnvelope);
    saveEnvelope.crc32Signature = computeSaveCrc32Hex(unsignedBody);
    saveEnvelope.checksum = computeSaveChecksumHex(unsignedBody);

    // Clean up domain services bound to the pre-reload session BEFORE reloading tears down `session`
    questService.dispose();
    txCoordinator.dispose();
    inventory.dispose();
    ledger.dispose();

    const saveWriteRes = await saveManager.save(saveEnvelope);
    if (!saveWriteRes.ok) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: Save write failed (${saveWriteRes.message})`);
    }

    await lifecycle.transitionTo('SAVE_BROWSER');
    const loadSwitchRes = await lifecycle.loadCampaignFromSlot(slotId);
    if (!loadSwitchRes.ok || !lifecycle.activeSession || lifecycle.activeSession.id === session.id) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: loadCampaignFromSlot did not hydrate fresh session`);
    } else {
      totalSaveLoadRoundTrips += 1;
    }

    // Verify old session has 0 leaked handles immediately after load-switch teardown
    const preReloadLeaks = collectSessionLeakDiagnostics(session);
    if (preReloadLeaks.totalLeakedHandles !== 0) {
      invariantViolations.push(
        `Cycle ${cycleIdx + 1}: Pre-reload session leaked ${preReloadLeaks.totalLeakedHandles} handle(s)`
      );
    }

    // 10. Return to Title -> Full 14-Step Session Teardown of Reloaded Session
    const reloadedSession = lifecycle.activeSession;
    const returnRes = await lifecycle.returnToTitle();
    if (!returnRes.ok || lifecycle.currentState !== 'TITLE_SCREEN' || lifecycle.activeSession !== null) {
      invariantViolations.push(`Cycle ${cycleIdx + 1}: returnToTitle failed`);
    }

    const postReturnLeaks = reloadedSession
      ? collectSessionLeakDiagnostics(reloadedSession)
      : { totalLeakedHandles: 0, byCategory: {} };
    if (postReturnLeaks.totalLeakedHandles !== 0) {
      invariantViolations.push(
        `Cycle ${cycleIdx + 1}: Post-return session leaked ${postReturnLeaks.totalLeakedHandles} handle(s)`
      );
    }

    const heapSnap = collector.recordHeapCheckpoint(`cycle_${cycleIdx + 1}_post_teardown`);
    cycleReports.push({
      cycle: cycleIdx + 1,
      seed: cycleSeed,
      heroName: archetype.name,
      originId: archetype.originId,
      finalGoldGp: expectedBalanceGp,
      questRewardGoldGp: grantedQuestGoldGp,
      clockTotalGameSeconds: clockSnapshot.totalGameSeconds,
      leakedHandlesAfterTeardown: preReloadLeaks.totalLeakedHandles + postReturnLeaks.totalLeakedHandles,
      heapUsedMib: heapSnap.heapUsedMib,
    });
  }

  await lifecycle.dispose();
  collector.recordHeapCheckpoint('soak_final_disposed');

  // Aggregate leak audit across every created WorldSession and attached resource tracker
  const aggregatedLeaksByCategory = {
    timers: 0,
    domListeners: 0,
    eventSubscribers: 0,
    commandHandlers: 0,
    resourceHandles: 0,
    sceneNodes: 0,
    interactions: 0,
    scheduler: 0,
    workers: 0,
    audio: 0,
    actors: 0,
    ui: 0,
    clock: 0,
    network: 0,
    pendingSaves: 0,
  };
  let totalLeakedHandles = 0;

  for (const tornSession of allTornDownSessions) {
    const diag = collectSessionLeakDiagnostics(tornSession);
    totalLeakedHandles += diag.totalLeakedHandles;
    for (const [cat, count] of Object.entries(diag.byCategory)) {
      aggregatedLeaksByCategory[cat] = (aggregatedLeaksByCategory[cat] || 0) + count;
    }
  }

  let undisposedCustomResources = 0;
  for (const tr of attachedTrackers) {
    if (!tr.trackedDisposable.disposed) undisposedCustomResources += 1;
    if (tr.mockSceneParent.children.length !== 0) undisposedCustomResources += 1;
    for (const set of tr.domTarget._listeners.values()) {
      if (set.size !== 0) undisposedCustomResources += set.size;
    }
  }

  const perfSummary = collector.buildSummary(STANDARD_QUALITY_BUDGET_PROFILE);
  const simulatedRealMinutes = Number((simulatedRealSeconds / 60).toFixed(2));
  const wallDurationMs = Number((performance.now() - wallStartMs).toFixed(2));

  const ok =
    invariantViolations.length === 0 &&
    titleWorldTicks === 0 &&
    totalLeakedHandles === 0 &&
    undisposedCustomResources === 0 &&
    simulatedRealMinutes >= targetSimulatedMinutes - 0.01 &&
    perfSummary.budgetEvaluation.withinCpuBudgets;

  return {
    ok,
    contractVersion: CONTRACT_VERSION,
    wallDurationMs,
    simulatedRealMinutes,
    simulatedInGameSeconds,
    simulatedInGameHours: Number((simulatedInGameSeconds / 3600).toFixed(2)),
    cyclesCompleted: cycleReports.length,
    measuredFrames: perfSummary.measuredFrames,
    warmupFrames: perfSummary.warmupFrames,
    titleWorldTicks,
    journeyCounters: {
      dialogueInteractions: totalDialogueInteractions,
      questsCompleted: totalQuestsCompleted,
      combatsResolved: totalCombatsResolved,
      tradesExecuted: totalTradesExecuted,
      longRestsCompleted: totalLongRestsCompleted,
      saveLoadRoundTrips: totalSaveLoadRoundTrips,
      sessionsTornDown: allTornDownSessions.length,
    },
    leakAudit: {
      zeroLeaksVerified: totalLeakedHandles === 0 && undisposedCustomResources === 0,
      totalLeakedHandles,
      undisposedCustomResources,
      byCategory: aggregatedLeaksByCategory,
    },
    performance: perfSummary,
    cycleReports,
    invariantViolations,
  };
}

export default {
  runLongRunSoakSimulation,
};
