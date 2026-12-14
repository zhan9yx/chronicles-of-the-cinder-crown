/**
 * @file tests/wp/WP-05-07/companions-mounts-music.test.js
 * T(05-07) Verification Suite for Wave 5 Companions, Implicit Affinity Causal Chain,
 * Mounts & Aerial Flight Socket Integration, and Bardic Instruments AudioService Bridge.
 *
 * Strict Hygiene: zero Unicode Emoji, zero spaced middle-dots, zero smooth primitives.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';

import * as PetModule from '../../../src/systems/PetCompanionsAndBonding3D.js';
import * as AffinityModule from '../../../src/systems/HiddenAffinityAndNpcLifeAI.js';
import * as MountModule from '../../../src/systems/MountingAndAerialFlight3D.js';
import * as BardicModule from '../../../src/systems/BardicMusicAndInstruments3D.js';
import * as CompanionsExt from '../../../src/extensions/companions/index.js';
import {
  MAX_CONTACT_ERROR_METERS,
  CANONICAL_42_ACTION_IDS,
  resolveCanonicalActionId,
  dispatchActorActionTransition,
} from '../../../src/physics/InteractionSocket.js';
import { createEventBus } from '../../../src/core/EventBus.js';
import { createResourceScope } from '../../../src/core/ResourceScope.js';

const {
  PET_RAPPORT_STAGE_IDS,
  PET_SPECIES_CATALOG,
  PetCompanionDirector3D,
} = PetModule;

const {
  HiddenAffinityEngine,
  NpcDailyLifeRoutineDirector,
  CONCRETE_INTERACTION_MEMORY_CATALOG,
} = AffinityModule;

const {
  FLIGHT_MODES,
  MAX_FLIGHT_ALTITUDE_AGL,
  MOUNT_IDS,
  buildMount3DRig,
  MountAndFlightController3D,
} = MountModule;

const {
  MUSICAL_INSTRUMENTS_12_CATALOG,
  INSTRUMENT_SOCKET_PROFILES,
  WebAudioPhysicalInstrumentSynthesizer,
  BardicPerformanceDirector3D,
} = BardicModule;

const {
  COMPANIONS_FEATURE_ID,
  COMPANIONS_FEATURE_TIER,
  CompanionsAndAffinityFeature,
  ObservableAffinityBehaviorBridge,
  InstrumentAudioBridge,
  INSTRUMENT_AUDIO_BUS_ID,
  assertZeroNumericAffinityLeak,
  verifyAllOpenInstrumentPosesRegistered,
} = CompanionsExt;

function createMockHumanoidActor(actorId = 'player_hero', heightScale = 1.0) {
  const root = new THREE.Group();
  root.name = `Actor_${actorId}`;
  root.scale.set(1, heightScale, 1);

  const torsoMesh = new THREE.Group();
  torsoMesh.name = 'torsoMesh';
  torsoMesh.position.set(0, 0.95, 0);

  const headPivot = new THREE.Group();
  headPivot.name = 'headPivot';
  headPivot.position.set(0, 1.42, 0);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.name = 'leftArmPivot';
  leftArmPivot.position.set(-0.22, 1.28, 0);
  const leftHandSocket = new THREE.Group();
  leftHandSocket.name = 'hand.L';
  leftHandSocket.position.set(0, -0.48, 0.08);
  leftArmPivot.add(leftHandSocket);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.name = 'rightArmPivot';
  rightArmPivot.position.set(0.22, 1.28, 0);
  const rightHandSocket = new THREE.Group();
  rightHandSocket.name = 'hand.R';
  rightHandSocket.position.set(0, -0.48, 0.08);
  rightArmPivot.add(rightHandSocket);

  const backUpperSocket = new THREE.Group();
  backUpperSocket.name = 'back.upper';
  backUpperSocket.position.set(0, 1.18, -0.14);

  const hipLeftSocket = new THREE.Group();
  hipLeftSocket.name = 'hip.L';
  hipLeftSocket.position.set(-0.18, 0.78, 0);

  const mouthSocket = new THREE.Group();
  mouthSocket.name = 'head_mouth';
  mouthSocket.position.set(0, 0.06, 0.12);
  headPivot.add(mouthSocket);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.name = 'leftLegPivot';
  leftLegPivot.position.set(-0.126, 0.672, 0);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.name = 'rightLegPivot';
  rightLegPivot.position.set(0.126, 0.672, 0);

  root.add(
    torsoMesh,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    backUpperSocket,
    hipLeftSocket,
    leftLegPivot,
    rightLegPivot
  );

  const rig = {
    root,
    baseHipY: 0.672,
    torsoMesh,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftHandSocket,
    rightHandSocket,
    sockets: {
      'hand.L': leftHandSocket,
      'hand.R': rightHandSocket,
      'back.upper': backUpperSocket,
      'hip.L': hipLeftSocket,
      head: headPivot,
      chest: torsoMesh,
    },
  };
  root.userData.rig = rig;
  root.userData.actorId = actorId;

  const actionHistory = [];
  const controller = {
    actorId,
    mesh: root,
    rig3D: rig,
    currentActionId: 'idle_breathing_look',
    actionHistory,
    transitionTo(actionId, durationSec = 0.2) {
      this.currentActionId = actionId;
      actionHistory.push({ actionId, durationSec });
      return true;
    },
  };

  return { root, rig, controller, actionHistory };
}

function createMockWebAudioAndService() {
  const createdOscillators = [];
  const createdBufferSources = [];
  const serviceBusDispatches = [];
  const stoppedVoices = [];
  let busStopCalls = 0;

  function makeAudioParam(initial = 0) {
    return {
      value: initial,
      setValueAtTime(v) {
        this.value = v;
      },
      linearRampToValueAtTime(v) {
        this.value = v;
      },
      exponentialRampToValueAtTime(v) {
        this.value = v;
      },
      setTargetAtTime(v) {
        this.value = v;
      },
      cancelScheduledValues() {},
    };
  }

  function makeMockNode(kind) {
    return {
      kind,
      connected: true,
      started: false,
      stopped: false,
      gain: makeAudioParam(1),
      frequency: makeAudioParam(440),
      detune: makeAudioParam(0),
      Q: makeAudioParam(1),
      connect() {
        this.connected = true;
      },
      disconnect() {
        this.connected = false;
      },
      start() {
        this.started = true;
      },
      stop() {
        this.stopped = true;
      },
    };
  }

  const instrumentBusNode = makeMockNode('instrument_bus_gain');

  const mockAudioContext = {
    currentTime: 0,
    sampleRate: 22050,
    state: 'running',
    destination: makeMockNode('destination'),
    resume() {
      this.state = 'running';
    },
    createGain() {
      return makeMockNode('gain');
    },
    createBiquadFilter() {
      return makeMockNode('filter');
    },
    createOscillator() {
      const osc = makeMockNode('oscillator');
      createdOscillators.push(osc);
      return osc;
    },
    createBuffer(_channels, length, sampleRate) {
      const arr = new Float32Array(length);
      return {
        sampleRate,
        length,
        getChannelData() {
          return arr;
        },
      };
    },
    createBufferSource() {
      const src = makeMockNode('buffer_source');
      createdBufferSources.push(src);
      return src;
    },
  };

  const audioService = {
    currentTime: 0,
    audioContext: mockAudioContext,
    registeredBuses: new Map(),
    ensureBus(busId, opts) {
      this.registeredBuses.set(busId, { ...opts, node: instrumentBusNode });
    },
    getBusNode(busId) {
      return busId === INSTRUMENT_AUDIO_BUS_ID ? instrumentBusNode : mockAudioContext.destination;
    },
    playInstrumentNote(payload) {
      serviceBusDispatches.push(payload);
      return {
        voiceId: payload.voiceId,
        busId: payload.busId,
        stop(reason) {
          stoppedVoices.push({ voiceId: payload.voiceId, reason });
        },
      };
    },
    stopBus(busId, reason) {
      if (busId === INSTRUMENT_AUDIO_BUS_ID) {
        busStopCalls += 1;
        stoppedVoices.push({ busId, reason });
      }
    },
  };

  return {
    mockAudioContext,
    audioService,
    instrumentBusNode,
    createdOscillators,
    createdBufferSources,
    serviceBusDispatches,
    stoppedVoices,
    getBusStopCalls: () => busStopCalls,
  };
}

test('T(05-07)-1: Implicit affinity closed causal chain drives 3 observable behavior domains with zero numeric leakage & full save/reload parity', () => {
  const eventBus = createEventBus();
  const emittedEvents = [];
  eventBus.subscribeAll((evt) => emittedEvents.push(evt));

  const engine = new HiddenAffinityEngine({ seed: 'T0507-AFFINITY-SEED' });
  const bridge = new ObservableAffinityBehaviorBridge({
    affinityEngine: engine,
    events: eventBus,
  });

  bridge.registerNpcPersona({
    npcId: 'npc_blacksmith_garon',
    nameZh: '铁匠加隆',
    occupationId: 'blacksmith',
    settlementId: 'cinder_haven',
    factionCreedId: 'honest_forge_oath',
    favoriteGiftCategory: 'meteoric_whetstone',
  });

  // Baseline check before deeds
  const baseline = bridge.evaluateObservableBehaviorProfile('npc_blacksmith_garon');
  assert.equal(baseline.stanceId, 'distant_formal');
  assert.equal(baseline.supportAndCrisis.willingToAccompany, false);
  assert.equal(baseline.supportAndCrisis.autoCoverInCrisis, false);
  assert.equal(
    baseline.dialogueTree.unlockedBranchIds.includes('branch_ancestral_oath_sidequest'),
    false
  );
  assert.equal(baseline.tradeAndRoutine.allowsTrustedConsignment, false);
  assert.equal(baseline.tradeAndRoutine.visitsPlayerHomesteadAtDawn, false);
  assertZeroNumericAffinityLeak(baseline);

  // 1) Gift cherished keepsake -> shifts stance to warm_familiar
  const giftShift = bridge.recordFavoriteGift('npc_blacksmith_garon', {
    category: 'meteoric_whetstone',
    giftLabelZh: '星纹青砥石',
    dayIndex: 1,
  });
  assert.equal(giftShift.ok, true);
  assert.equal(giftShift.behaviorShifted, true);
  assert.equal(giftShift.currentStanceId, 'warm_familiar');
  assertZeroNumericAffinityLeak(giftShift);

  // 2) Campfire ensemble duet -> unlocks campfire reminiscence dialogue & evening hearth schedule
  const duetShift = bridge.recordCampfireEnsembleHarmony('npc_blacksmith_garon', {
    songTitleZh: '炉火铁砧夜曲',
    dayIndex: 2,
  });
  assert.equal(duetShift.ok, true);
  assert.equal(
    duetShift.profile.dialogueTree.unlockedBranchIds.includes('branch_campfire_song_reminiscence'),
    true
  );

  // 3) Complete personal commission -> reaches close_kin_confidant across all 3 behavior domains
  const commShift = bridge.recordPersonalCommissionCompleted('npc_blacksmith_garon', {
    commissionTitleZh: '寻回先父遗失的锻锤铭牌',
    dayIndex: 3,
  });
  assert.equal(commShift.ok, true);
  assert.equal(commShift.currentStanceId, 'close_kin_confidant');

  const kindredProfile = commShift.profile;
  // Domain 1: Greeting, escort willingness & crisis bodyguard intercept
  assert.equal(
    kindredProfile.supportAndCrisis.greetingBehaviorTier,
    'rushes_forth_across_plaza_to_welcome'
  );
  assert.equal(kindredProfile.supportAndCrisis.proactiveGreetingActionId, 'greet_wave');
  assert.equal(kindredProfile.supportAndCrisis.willingToAccompany, true);
  assert.equal(kindredProfile.supportAndCrisis.autoCoverInCrisis, true);
  assert.equal(
    kindredProfile.supportAndCrisis.crisisCoverReaction,
    'intercepts_lethal_blow_for_player'
  );

  // Domain 2: Deep backstory & ancestral oath sidequest branches + affectionate form of address
  assert.equal(kindredProfile.dialogueTree.addressTitleZh, '过命的挚友');
  assert.ok(
    kindredProfile.dialogueTree.unlockedBranchIds.includes('branch_personal_origin_confession')
  );
  assert.ok(
    kindredProfile.dialogueTree.unlockedBranchIds.includes('branch_ancestral_oath_sidequest')
  );

  // Domain 3: Merchant trusted consignment, under-counter stock & dawn homestead visits
  assert.equal(kindredProfile.tradeAndRoutine.allowsTrustedConsignment, true);
  assert.equal(kindredProfile.tradeAndRoutine.revealsUnderCounterStock, true);
  assert.equal(kindredProfile.tradeAndRoutine.visitsPlayerHomesteadAtDawn, true);
  assert.equal(kindredProfile.tradeAndRoutine.joinsEveningCampfireMusic, true);

  // Verify merchant quote actually shaves price and allows shortfall tab without exposing % or affinity numbers
  const friendlyQuote = engine.settleOrganicMerchantQuote('npc_blacksmith_garon', 100, 82);
  assert.equal(friendlyQuote.canTransact, true);
  assert.equal(friendlyQuote.allowedOnTabCredit, true);
  assert.ok(friendlyQuote.quotedGoldCoins < 100);
  assertZeroNumericAffinityLeak(friendlyQuote);

  // Verify emitted EventBus events have 0 numeric/percentage affinity leakage
  assert.ok(emittedEvents.length >= 2);
  for (const evt of emittedEvents) {
    assertZeroNumericAffinityLeak(evt);
  }

  // 4) Serialize to opaque cipher snapshot and restore into a brand-new engine + bridge
  const savedSnapshot = bridge.serialize();
  assertZeroNumericAffinityLeak(savedSnapshot);
  assert.equal(typeof savedSnapshot.hiddenNpcAffinityCipherBlob, 'string');
  assert.ok(savedSnapshot.hiddenNpcAffinityCipherBlob.startsWith('CCB19.'));
  // Ensure raw JSON string contains no readable affinity numbers
  const serializedJson = JSON.stringify(savedSnapshot);
  assert.equal(/warmth|indebtedness|grudge|\d+\s*%/.test(serializedJson), false);

  const freshEngine = new HiddenAffinityEngine({ seed: 'FRESH' });
  const freshBridge = new ObservableAffinityBehaviorBridge({ affinityEngine: freshEngine });
  const hydrateRes = freshBridge.hydrate(savedSnapshot);
  assert.equal(hydrateRes.ok, true);

  const restoredProfile = freshBridge.evaluateObservableBehaviorProfile('npc_blacksmith_garon');
  assert.deepEqual(restoredProfile, kindredProfile);

  // 5) Faction creed violation -> deterministically revokes all 3 privileged behaviors
  const creedBreach = freshBridge.recordFactionCreedViolation('npc_blacksmith_garon', {
    creedId: 'honest_forge_oath',
    reasonZh: '走私劣质脆铁冒充秘银军械',
    dayIndex: 4,
  });
  assert.equal(creedBreach.currentStanceId, 'hostile_guarded');
  assert.equal(creedBreach.profile.supportAndCrisis.willingToAccompany, false);
  assert.equal(creedBreach.profile.supportAndCrisis.autoCoverInCrisis, false);
  assert.equal(
    creedBreach.profile.dialogueTree.unlockedBranchIds.includes('branch_ancestral_oath_sidequest'),
    false
  );
  assert.ok(
    creedBreach.profile.dialogueTree.unlockedBranchIds.includes('branch_creed_breach_confrontation')
  );
  assert.equal(creedBreach.profile.tradeAndRoutine.allowsTrustedConsignment, false);
  assert.equal(creedBreach.profile.tradeAndRoutine.visitsPlayerHomesteadAtDawn, false);
  assertZeroNumericAffinityLeak(creedBreach);

  // Verify NpcDailyLifeRoutineDirector inspection card & serialize/hydrate also expose 0 numeric bond fields
  const routineDirector = new NpcDailyLifeRoutineDirector({ affinityEngine: freshEngine });
  const card = routineDirector.getUiSafeNpcInspectionCard('npc_blacksmith_garon');
  assertZeroNumericAffinityLeak(card);
  assert.ok(CONCRETE_INTERACTION_MEMORY_CATALOG.gifted_cherished_keepsake);
});

test('T(05-07)-2: Pet bonding crouch-feeding action dispatch, stage-gated field/combat assistance, single-physics-tick guard & save/reload persistence', () => {
  const sceneRoot = new THREE.Group();
  const petDirector = new PetCompanionDirector3D({
    sceneRoot,
    getTerrainHeight: () => 0,
    canOccupy: () => true,
  });
  const hero = createMockHumanoidActor('player_pet_owner', 1.0);

  // Adopt a pastoral hound starting at stage 0 (wary_newcomer)
  const hound = petDirector.adoptCompanionDirect('pastoral_hound', {
    petInstanceId: 'pet_hound_01',
    nicknameZh: '麦穗',
    position: { x: -1.2, y: 0, z: -1.1 },
    initialRapportMoments: 0,
  });
  // Force exact 0-moment wary newcomer start via hydrate round-trip check
  petDirector.hydrate({
    contractVersion: 1,
    adoptedPets: [
      {
        petInstanceId: hound.petInstanceId,
        speciesId: 'pastoral_hound',
        coatId: hound.coatId,
        nicknameZh: '麦穗',
        rapportStageId: PET_RAPPORT_STAGE_IDS.WARY_NEWCOMER,
        position: { x: -1.2, y: 0, z: -1.1 },
        yaw: 0,
      },
    ],
  });

  const stage0Support = petDirector.evaluatePetExplorationAndCombatSupport('pet_hound_01');
  assert.equal(stage0Support.rapportStageId, PET_RAPPORT_STAGE_IDS.WARY_NEWCOMER);
  assert.equal(stage0Support.proactiveResourceHighlight, false);
  assert.equal(stage0Support.ambushEarlyWarning, false);
  assert.equal(stage0Support.spontaneousGiftRetrieval, false);
  assertZeroNumericAffinityLeak(stage0Support);

  // Feed favorite food ('pet_jerky') with actorController -> dispatches canonical 'feeding_pet_crouch' -> 'crouch_pet_and_feed_animal'
  const feed1 = petDirector.feedOrPetAdoptedCompanion('pet_hound_01', {
    actorController: hero.controller,
    foodItemId: 'pet_jerky',
  });
  assert.equal(feed1.ok, true);
  assert.equal(feed1.preferredFoodAccepted, true);
  assert.equal(feed1.actionDispatchResult.canonicalActionId, 'crouch_pet_and_feed_animal');
  assert.equal(hero.controller.currentActionId, 'crouch_pet_and_feed_animal');
  assert.equal(feed1.currentRapportStageId, PET_RAPPORT_STAGE_IDS.ATTENTIVE_COMPANION);
  assert.equal(feed1.fieldSupport.proactiveResourceHighlight, true);
  assert.equal(feed1.fieldSupport.highlightedResourceKind, 'buried_truffle_and_supply_chest');
  assert.equal(feed1.fieldSupport.ambushEarlyWarning, false);
  assertZeroNumericAffinityLeak(feed1);

  // Second favorite feeding -> advances to DEVOTED_PARTNER (ambush warning + combat flank assistance)
  const feed2 = petDirector.feedOrPetAdoptedCompanion('pet_hound_01', {
    actorController: hero.controller,
    foodItemId: 'pet_jerky',
  });
  assert.equal(feed2.currentRapportStageId, PET_RAPPORT_STAGE_IDS.DEVOTED_PARTNER);
  assert.equal(feed2.fieldSupport.ambushEarlyWarning, true);
  assert.equal(feed2.fieldSupport.combatFlankAssistance, true);

  // Third favorite feeding -> advances to KINDRED_GUARDIAN (spontaneous treasure retrieval)
  const feed3 = petDirector.feedOrPetAdoptedCompanion('pet_hound_01', {
    actorController: hero.controller,
    foodItemId: 'pet_jerky',
  });
  assert.equal(feed3.currentRapportStageId, PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN);
  assert.equal(feed3.fieldSupport.spontaneousGiftRetrieval, true);

  // Single-physics-tick discipline across 60 frames with 3 redundant entry calls per frameId
  const beforeFrames = petDirector._telemetry.framesUpdated;
  const beforeSkips = petDirector._telemetry.duplicateTicksSkipped;
  for (let frame = 1; frame <= 60; frame += 1) {
    const r1 = petDirector.update(0.016, {
      frameId: frame,
      playerPos: { x: frame * 0.08, y: 0, z: frame * 0.06 },
      playerYaw: 0.25,
      playerSpeed: 3.4,
    });
    const r2 = petDirector.stepPhysicsFrame(frame, 0.016, {
      playerPos: { x: frame * 0.08, y: 0, z: frame * 0.06 },
    });
    const r3 = petDirector.update(0.016, {
      tickId: frame,
      playerPos: { x: frame * 0.08, y: 0, z: frame * 0.06 },
    });
    assert.equal(r1.skippedDuplicateTick, false);
    assert.equal(r2.skippedDuplicateTick, true);
    assert.equal(r3.skippedDuplicateTick, true);
  }
  assert.equal(petDirector._telemetry.framesUpdated - beforeFrames, 60);
  assert.equal(petDirector._telemetry.duplicateTicksSkipped - beforeSkips, 120);

  // Strict duplicate tick mode throws explicitly
  assert.throws(
    () => petDirector.update(0.016, { frameId: 60, strictDuplicateTick: true }),
    /DUPLICATE_PET_DIRECTOR_TICK/
  );

  // Verify UI summary and serialized snapshot contain 0 numeric bond/rapport fields and restore 100%
  const uiSummary = petDirector.getPetUiSummary('pet_hound_01');
  assertZeroNumericAffinityLeak(uiSummary);
  assert.equal(uiSummary.rapportStageId, PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN);

  const petSnap = petDirector.serialize();
  assertZeroNumericAffinityLeak(petSnap);

  const restoredScene = new THREE.Group();
  const restoredDirector = new PetCompanionDirector3D({
    sceneRoot: restoredScene,
    getTerrainHeight: () => 0,
  });
  const petHydrateRes = restoredDirector.hydrate(petSnap);
  assert.equal(petHydrateRes.ok, true);
  assert.equal(petHydrateRes.restoredPetsCount, 1);

  const restoredSupport = restoredDirector.evaluatePetExplorationAndCombatSupport('pet_hound_01');
  assert.equal(restoredSupport.rapportStageId, PET_RAPPORT_STAGE_IDS.KINDRED_GUARDIAN);
  assert.equal(restoredSupport.spontaneousGiftRetrieval, true);
  assert.equal(restoredSupport.ambushEarlyWarning, true);

  petDirector.dispose();
  restoredDirector.dispose();
  assert.equal(PET_SPECIES_CATALOG.length, 9);
});

test('T(05-07)-3: Mount & aerial flight controller integrates Wave 3 SaddleSocket/DismountSockets, mutex lock, height-adaptive contact <= 0.02m, flight ceiling & zero-residue dismount', () => {
  // 1) Verify every base mount rig carries SaddleSocket + 4 DismountSockets + InteractionSocketSpec
  for (const mountId of MOUNT_IDS) {
    const rigGroup = buildMount3DRig(mountId);
    assert.ok(rigGroup.saddleSocket, `Missing SaddleSocket on ${mountId}`);
    assert.ok(rigGroup.saddleSeatSurface, `Missing SaddleSeatSurface on ${mountId}`);
    assert.ok(rigGroup.stirrupSocketL, `Missing StirrupSocketL on ${mountId}`);
    assert.ok(rigGroup.stirrupSocketR, `Missing StirrupSocketR on ${mountId}`);
    assert.ok(rigGroup.reinGripSocket, `Missing ReinGripSocket on ${mountId}`);
    assert.equal(rigGroup.dismountSockets.length, 4);
    assert.equal(rigGroup.interactionSocket.kind, 'mount_saddle');
  }

  // 2) Obstacle map where left (x < -0.4) and right (x > 0.4) are blocked by canyon walls, leaving rear_left open
  let enforceCanyonWalls = false;
  const worldScene = new THREE.Group();
  const controller = new MountAndFlightController3D({
    scene: worldScene,
    getGroundHeight: () => 0,
    isWalkableGround: (x, z) => {
      if (!enforceCanyonWalls) return true;
      if (z > -0.6 && Math.abs(x) > 0.45) return false;
      return true;
    },
    enableFloatingArchipelago: false,
    enableWindBoostRings: false,
  });

  // Unlock royal griffon for aerial flight test
  controller.unlockMount('mount_royal_sky_griffon', 'test_unlock');

  // Test across heightScales [0.88, 1.00, 1.14]
  for (const hScale of [0.88, 1.0, 1.14]) {
    const rider = createMockHumanoidActor(`rider_${hScale}`, hScale);
    worldScene.add(rider.root);

    const mountRes = controller.mountUp(rider.root, 'mount_royal_sky_griffon', {
      actorController: rider.controller,
      actorId: `actor_${hScale}`,
      immediate: true,
    });
    assert.equal(mountRes.ok, true);
    assert.equal(rider.controller.currentActionId, 'ride_mount');
    assert.equal(mountRes.actionTransitionResult.canonicalActionId, 'sit_chair_relaxed');
    assert.equal(rider.root.userData.walkCapsulePaused, true);
    assert.ok(mountRes.contactPose.maxContactErrorM <= MAX_CONTACT_ERROR_METERS);
    assert.equal(mountRes.contactPose.withinTwoCmTolerance, true);

    // Exclusive reservation lock: second actor cannot steal occupied mount saddle
    const rival = createMockHumanoidActor('rival_rider', 1.0);
    const stealAttempt = controller.mountUp(rival.root, 'mount_royal_sky_griffon', {
      actorId: 'rival_actor',
      mountGroup: mountRes.mountGroup,
      disallowAutoSwitch: true,
    });
    assert.equal(stealAttempt.ok, false);
    assert.equal(stealAttempt.errorCode, 'SOCKET_OCCUPIED');

    // Takeoff and climb up to ceiling bound
    for (let i = 0; i < 90; i += 1) {
      controller.update(0.05, { ascend: true });
    }
    assert.equal(controller.flightMode, FLIGHT_MODES.AIRBORNE);
    assert.ok(controller.altitudeAgl > 3.0);
    assert.ok(controller.altitudeAgl <= MAX_FLIGHT_ALTITUDE_AGL + 0.5);

    // Enable canyon side-walls so left & right dismount sockets are blocked -> must pick rear_left!
    enforceCanyonWalls = true;
    const dismountRes = controller.dismount('test_canyon_dismount');
    enforceCanyonWalls = false;

    assert.equal(dismountRes.ok, true);
    assert.equal(dismountRes.selectedDismountSide, 'rear_left');
    assert.equal(rider.root.parent, worldScene);
    assert.equal(rider.controller.currentActionId, 'idle_breathing_look');
    assert.equal(
      Object.prototype.hasOwnProperty.call(rider.root.userData, 'walkCapsulePaused'),
      false
    );
    assert.equal(controller._activeSaddleReservation, null);

    // Verify SaddleSocket has 0 rider visual children left behind
    const staticMarkers = new Set([
      'SaddleSeatSurface',
      'StirrupSocketL',
      'StirrupSocketR',
      'ReinGripSocket',
    ]);
    const leftoverChildren = mountRes.saddleSocket.children.filter(
      (c) => !staticMarkers.has(c.name)
    );
    assert.equal(leftoverChildren.length, 0);
    worldScene.remove(rider.root);
  }

  // Anti-wall-teleport clearance check on mountUp
  enforceCanyonWalls = true;
  const blockedRider = createMockHumanoidActor('blocked_rider', 1.0);
  blockedRider.root.position.set(0, 0, 0);
  const blockedRes = controller.mountUp(blockedRider.root, 'mount_royal_sky_griffon', {
    mountPosition: { x: 2.2, y: 0, z: 0 }, // across non-walkable wall x > 0.45
  });
  enforceCanyonWalls = false;
  assert.equal(blockedRes.ok, false);
  assert.equal(blockedRes.errorCode, 'CLEARANCE_BLOCKED');

  controller.dispose();
});

test('T(05-07)-4: All 12 open instruments resolve in canonical 42-action registry, converge onto AudioService instrument bus with 0 global AudioContext leaks, and leave 0 residue on cancel/dispose', () => {
  // 1) Verify 100% of open instruments' playingPoseId exist in both InteractionSocket 42-action registry & HeroicMiniatureSculptor3D
  assert.equal(CANONICAL_42_ACTION_IDS.length, 42);
  const poseAudit = verifyAllOpenInstrumentPosesRegistered(MUSICAL_INSTRUMENTS_12_CATALOG);
  assert.equal(poseAudit.checkedCount, 12);
  assert.equal(poseAudit.allValid, true);
  assert.equal(poseAudit.missingInstrumentIds.length, 0);

  const sculptorSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/world/HeroicMiniatureSculptor3D.js'),
    'utf8'
  );

  for (const entry of poseAudit.entries) {
    assert.ok(INSTRUMENT_SOCKET_PROFILES[entry.instrumentId]);
    const reg = resolveCanonicalActionId(entry.playingPoseId);
    assert.equal(reg.ok, true);
    assert.equal(
      sculptorSrc.includes(entry.playingPoseId),
      true,
      `HeroicMiniatureSculptor3D must register playingPoseId "${entry.playingPoseId}"`
    );
    assert.equal(
      sculptorSrc.includes(entry.canonicalActionId),
      true,
      `HeroicMiniatureSculptor3D must register canonicalActionId "${entry.canonicalActionId}"`
    );
    const actor = createMockHumanoidActor('pose_probe', 1.0);
    const disp = dispatchActorActionTransition(actor.controller, entry.playingPoseId);
    assert.equal(disp.ok, true);
  }

  // 2) Trap globalThis.AudioContext to guarantee 0 uncontrolled global AudioContext creations
  const originalGlobalAudioCtx = globalThis.AudioContext;
  let rogueGlobalCtxCount = 0;
  globalThis.AudioContext = function RogueGlobalAudioContext() {
    rogueGlobalCtxCount += 1;
  };

  try {
    // Headless AudioService without WebAudio context -> 0 global AudioContext created!
    const headlessBridge = new InstrumentAudioBridge({
      audioService: {
        dispatched: [],
        playInstrumentNote(p) {
          this.dispatched.push(p);
          return { voiceId: p.voiceId, stop() {} };
        },
      },
    });
    const headlessSynth = new WebAudioPhysicalInstrumentSynthesizer({
      audioBridge: headlessBridge,
    });
    const hNote = headlessSynth.triggerNote('oak_lute', 64, { actorId: 'bard_headless' });
    assert.equal(hNote.busId, INSTRUMENT_AUDIO_BUS_ID);
    assert.equal(rogueGlobalCtxCount, 0);
    assert.equal(headlessSynth.getActiveVoiceCount('bard_headless'), 1);
    headlessSynth.stopActorVoices('bard_headless');
    assert.equal(headlessSynth.getActiveVoiceCount('bard_headless'), 0);
    headlessSynth.dispose();

    // Full AudioService + MockWebAudioContext test across performance & mid-song cancellation
    const mockAudio = createMockWebAudioAndService();
    const affinityEngine = new HiddenAffinityEngine({ seed: 'BARD-CAMPFIRE' });
    const sceneRoot = new THREE.Group();
    const bardDirector = new BardicPerformanceDirector3D({
      audioService: mockAudio.audioService,
      hiddenAffinityEngine: affinityEngine,
      sceneRoot,
      initialOwnedInstruments: MUSICAL_INSTRUMENTS_12_CATALOG.map((i) => i.id),
    });

    assert.equal(rogueGlobalCtxCount, 0);
    assert.equal(mockAudio.audioService.registeredBuses.has('instrument'), true);

    const bardActor = createMockHumanoidActor('player_bard', 1.06);
    sceneRoot.add(bardActor.root);

    const campfireListener = {
      npcId: 'npc_ranger_lyra',
      nameZh: '游侠莱拉',
      position: { x: 2.0, y: 0, z: 1.5 },
    };
    affinityEngine.registerNpcPersonaReference({
      npcId: 'npc_ranger_lyra',
      nameZh: '游侠莱拉',
      occupationId: 'guard',
      settlementId: 'camp_clearing',
    });

    // Start performance on highland bagpipe (attaches temporary prop to hand/arm sockets)
    const session = bardDirector.startSongPerformance({
      actorId: 'player_bard',
      instrumentId: 'highland_plaid_bagpipe',
      songId: 'song_01_hearthfire_amber_ale',
      actorRig3D: bardActor.rig,
      actorController: bardActor.controller,
      position: { x: 0, y: 0, z: 0 },
      venueType: 'campfire_circle',
      isBusking: true,
    });
    assert.ok(session);
    assert.equal(bardDirector.equippedByActorId.has('player_bard'), true);

    // Advance 1.5s so multiple melody + drone/chord oscillators are actively playing on 'instrument' bus
    bardDirector.update(1.5, { npcs: [campfireListener] });
    assert.ok(mockAudio.serviceBusDispatches.length > 0);
    for (const d of mockAudio.serviceBusDispatches) {
      assert.equal(d.busId, 'instrument');
    }
    assert.ok(bardDirector.getActiveVoiceCount('player_bard') > 0);
    assert.ok(mockAudio.createdOscillators.length > 0);

    // Cancel mid-performance (e.g. combat ambush) -> 100% active notes stopped, 0 socket residue!
    const cancelRes = bardDirector.cancelPerformance('player_bard', 'AMBUSH_INTERRUPT', [
      campfireListener,
    ]);
    assert.equal(cancelRes.ok, true);
    assert.equal(cancelRes.remainingActiveVoices, 0);
    assert.equal(bardDirector.getActiveVoiceCount('player_bard'), 0);
    assert.equal(bardDirector.getActiveVoiceCount(), 0);
    assert.ok(mockAudio.createdOscillators.every((osc) => osc.stopped === true));
    assert.equal(bardDirector.equippedByActorId.has('player_bard'), false);
    assert.equal(bardActor.rig.sockets['hand.L'].children.length, 0);
    assert.equal(bardActor.rig.sockets['hand.R'].children.length, 0);
    assert.equal(bardActor.controller.currentActionId, 'idle_breathing_look');
    assert.equal(campfireListener.movementPausedForMusic, false);

    // Complete a campfire performance to verify campfire_duet_harmony unlocks dialogue reminiscence
    const duetSession = bardDirector.startSongPerformance({
      actorId: 'player_bard',
      instrumentId: 'bamboo_transverse_flute',
      songId: 'song_01_hearthfire_amber_ale',
      actorRig3D: bardActor.rig,
      actorController: bardActor.controller,
      position: { x: 0, y: 0, z: 0 },
      venueType: 'campfire_circle',
      isBusking: true,
      loop: false,
    });
    // Advance past song completion
    const totalSongSec = (duetSession.song.totalBeats / duetSession.song.bpm) * 60 + 1.5;
    const completed = [];
    for (let elapsed = 0; elapsed < totalSongSec; elapsed += 0.5) {
      const evts = bardDirector.update(0.5, { npcs: [campfireListener] });
      completed.push(...evts);
    }
    assert.equal(completed.length, 1);
    assertZeroNumericAffinityLeak(completed[0]);

    // Gift keepsake + campfire duet -> unlocks branch_campfire_song_reminiscence
    affinityEngine.recordPlayerInteractionDeed('npc_ranger_lyra', 'gifted_cherished_keepsake');
    const lyraBranches = affinityEngine.evaluateUnlockedDialogueBranches('npc_ranger_lyra');
    assert.ok(lyraBranches.unlockedBranchIds.includes('branch_campfire_song_reminiscence'));

    bardDirector.dispose();
    assert.equal(bardDirector.getActiveVoiceCount(), 0);
    assert.equal(rogueGlobalCtxCount, 0);
  } finally {
    globalThis.AudioContext = originalGlobalAudioCtx;
  }
});

test('T(05-07)-5: CompanionsAndAffinityFeature fulfills Features.d.ts GameFeature lifecycle, combat event cancellation & disabled save-slice preservation', async () => {
  const events = createEventBus();
  const resources = createResourceScope('session:test_05_07');
  const mockAudio = createMockWebAudioAndService();

  const feature = new CompanionsAndAffinityFeature({
    audioService: mockAudio.audioService,
    enableFloatingArchipelago: false,
    enableWindBoostRings: false,
  });

  assert.equal(feature.id, COMPANIONS_FEATURE_ID);
  assert.equal(feature.tier, COMPANIONS_FEATURE_TIER);
  assert.equal(feature.state, 'UNLOADED');

  await feature.initialize({
    sessionId: 'sess_wp_05_07',
    events,
    resources,
    spatial: {
      sampleGroundHeight: () => 0,
      isWalkable: () => true,
    },
  });
  assert.equal(feature.state, 'READY');

  await feature.activate();
  assert.equal(feature.state, 'ACTIVE');

  // Populate rich state across affinity, pets, and bardic performance
  feature.affinityBridge.registerNpcPersona({
    npcId: 'npc_herbalist_mira',
    nameZh: '草药师米拉',
    occupationId: 'herbalist_granny',
  });
  feature.affinityBridge.recordFavoriteGift('npc_herbalist_mira', {
    giftLabelZh: '月光银叶草',
  });

  feature.petDirector.adoptCompanionDirect('woodland_red_fox', {
    petInstanceId: 'pet_fox_mira',
    nicknameZh: '赤叶',
  });
  feature.petDirector.feedOrPetAdoptedCompanion('pet_fox_mira', {
    foodItemId: 'sweet_forest_berry',
  });

  const bardActor = createMockHumanoidActor('feature_bard', 1.0);
  feature.bardicDirector.purchaseInstrument('bamboo_transverse_flute', { playerGold: 500 });
  feature.bardicDirector.startSongPerformance({
    actorId: 'feature_bard',
    instrumentId: 'bamboo_transverse_flute',
    actorRig3D: bardActor.rig,
    actorController: bardActor.controller,
  });

  // Single-tick frame enforcement through feature.tick
  const tick1 = feature.tick(0.25, {
    frameId: 101,
    playerPos: { x: 2, y: 0, z: 3 },
    playerYaw: 0.4,
    playerSpeed: 2.5,
  });
  const tick1Dup = feature.tick(0.25, {
    frameId: 101,
    playerPos: { x: 2, y: 0, z: 3 },
  });
  assert.equal(tick1.skippedDuplicateTick, false);
  assert.equal(tick1Dup.skippedDuplicateTick, true);
  assert.ok(feature.bardicDirector.getActiveVoiceCount('feature_bard') > 0);

  // Publishing 'combat.started' automatically cancels active musical performance & cuts off voices
  events.publish({ type: 'combat.started' });
  assert.equal(feature.bardicDirector.activeSessionsByActorId.size, 0);
  assert.equal(feature.bardicDirector.getActiveVoiceCount('feature_bard'), 0);

  // Suspend -> serialize -> restore into a DISABLED feature preserves slice untouched -> restore into ACTIVE feature recovers 100%
  feature.suspend();
  assert.equal(feature.state, 'SUSPENDED');
  const suspendedTick = feature.tick(0.016, { frameId: 102 });
  assert.equal(suspendedTick.skipped, true);

  const savedSlice = feature.serialize();
  assert.equal(savedSlice.contractVersion, 1);

  const disabledFeature = new CompanionsAndAffinityFeature({ enabled: false });
  assert.equal(disabledFeature.state, 'DISABLED');
  await disabledFeature.restore(savedSlice);
  assert.deepEqual(disabledFeature.serialize(), savedSlice);

  const restoredFeature = new CompanionsAndAffinityFeature({
    audioService: mockAudio.audioService,
  });
  await restoredFeature.initialize({ sessionId: 'sess_restored', events, resources });
  await restoredFeature.restore(savedSlice);
  await restoredFeature.activate();

  const miraRestored = restoredFeature.affinityBridge.evaluateObservableBehaviorProfile(
    'npc_herbalist_mira'
  );
  assert.equal(miraRestored.stanceId, 'warm_familiar');
  assert.equal(miraRestored.supportAndCrisis.willingToAccompany, true);
  assert.equal(restoredFeature.petDirector.adoptedPets.has('pet_fox_mira'), true);
  assert.equal(
    restoredFeature.bardicDirector.ownedInstrumentIds.has('bamboo_transverse_flute'),
    true
  );

  await feature.dispose();
  await restoredFeature.dispose();
  resources.dispose();
  assert.equal(feature.state, 'DISPOSED');
  assert.equal(restoredFeature.state, 'DISPOSED');
});

test('T(05-07)-6: 100% export preservation, keepNames compatibility & strict text/geometry hygiene across all WP-05-07 files', () => {
  // Verify core exports across all 5 modules
  assert.equal(typeof PetCompanionDirector3D, 'function');
  assert.equal(PetCompanionDirector3D.name, 'PetCompanionDirector3D');
  assert.equal(typeof HiddenAffinityEngine, 'function');
  assert.equal(HiddenAffinityEngine.name, 'HiddenAffinityEngine');
  assert.equal(typeof MountAndFlightController3D, 'function');
  assert.equal(MountAndFlightController3D.name, 'MountAndFlightController3D');
  assert.equal(typeof BardicPerformanceDirector3D, 'function');
  assert.equal(BardicPerformanceDirector3D.name, 'BardicPerformanceDirector3D');
  assert.equal(typeof CompanionsAndAffinityFeature, 'function');
  assert.equal(CompanionsAndAffinityFeature.name, 'CompanionsAndAffinityFeature');
  assert.equal(typeof ObservableAffinityBehaviorBridge, 'function');
  assert.equal(ObservableAffinityBehaviorBridge.name, 'ObservableAffinityBehaviorBridge');
  assert.equal(typeof InstrumentAudioBridge, 'function');
  assert.equal(InstrumentAudioBridge.name, 'InstrumentAudioBridge');

  const repoRoot = process.cwd();
  const wpFiles = [
    'src/systems/PetCompanionsAndBonding3D.js',
    'src/systems/BardicMusicAndInstruments3D.js',
    'src/systems/MountingAndAerialFlight3D.js',
    'src/systems/HiddenAffinityAndNpcLifeAI.js',
    'src/extensions/companions/InstrumentAudioBridge.js',
    'src/extensions/companions/ObservableAffinityBehaviorBridge.js',
    'src/extensions/companions/CompanionsAndAffinityFeature.js',
    'src/extensions/companions/index.js',
    'tests/wp/WP-05-07/companions-mounts-music.test.js',
  ];
  const handoffPath = path.join(repoRoot, 'docs/engineering/handoffs/WP-05-07.md');
  if (fs.existsSync(handoffPath)) {
    wpFiles.push('docs/engineering/handoffs/WP-05-07.md');
  }

  const emojiRe = /\p{Extended_Pictographic}/u;
  const spacedMiddleDotRe = /\s\u00b7|\u00b7\s/;
  const smoothGeomRe =
    /\bTHREE\.(SphereGeometry|CylinderGeometry|ConeGeometry|CapsuleGeometry|TorusGeometry|TorusKnotGeometry|DodecahedronGeometry|IcosahedronGeometry|OctahedronGeometry)\b/;

  for (const relPath of wpFiles) {
    const absPath = path.join(repoRoot, relPath);
    assert.equal(fs.existsSync(absPath), true, `Expected file to exist: ${relPath}`);
    const content = fs.readFileSync(absPath, 'utf8');
    assert.equal(emojiRe.test(content), false, `Forbidden Unicode Emoji in ${relPath}`);
    assert.equal(
      spacedMiddleDotRe.test(content),
      false,
      `Forbidden spaced middle-dot in ${relPath}`
    );
    if (relPath.startsWith('src/')) {
      assert.equal(
        smoothGeomRe.test(content),
        false,
        `Forbidden smooth Three.js geometry primitive in ${relPath}`
      );
    }
  }
});
