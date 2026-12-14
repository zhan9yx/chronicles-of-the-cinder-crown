/**
 * @file tests/wp/I9/round-b7-main-runtime-integration.test.js
 * Wave 8 Serial Integration (I9) Verification Suite:
 * - Zero duplicate static imports in src/main.js (all 4 P0-flagged duplicates merged cleanly)
 * - Zero static circular imports, zero unresolved imports, strict Astra & text hygiene
 * - All 6 Round B7 services + interiorFurnitureController initialize cleanly via _initWave8Services()
 *   and appear in getWave8RuntimeSummary() with zero hiddenFortune numeric leakage
 * - worldLootAvailability propagates cleanly into WorldRarityBudgetManager, RareEncounterEngine,
 *   RewardGrantService, and WarfrontAndCalamityDirector
 * - Dual-Realm issueOuterWorldInvite / revokeOuterWorldInvite enforce canPeerEnterOuterWorld
 *   and synchronize into SharedHubPresenceChannel + _createOrResetMultiplayerRuntime()
 * - [F] furniture interaction fallback triggers & toggles cleanly without double-firing
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import { CinderCrownSteamApp } from '../../../src/main.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import {
  canPeerEnterOuterWorld,
  createPassportId,
  createPeerId,
  isValidIdentityId,
  REALM_SCOPES
} from '../../../src/core/index.js';
import { deriveWorldDeepwellId } from '../../../src/world/HubTopology.js';
import { WORLD_MODES } from '../../../src/save/ProfileRosterStore.js';
import {
  ApexMonsterEcologyService,
  MonsterPartForgingService
} from '../../../src/domain/hunting/index.js';
import { CrystalSkillModificationService } from '../../../src/domain/combat/index.js';
import { HundredFloorDeepwellService } from '../../../src/domain/deepwell/index.js';
import { WarfrontAndCalamityDirector } from '../../../src/domain/worldevents/index.js';
import { SharedHubPresenceChannel } from '../../../src/network/index.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../../../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { assertZeroHiddenFortuneLeakage } from '../../../src/ui/panels/index.js';
import {
  parseModuleImports,
  scanModules
} from '../../../scripts/engineering/scan-modules.mjs';
import { auditTextHygiene } from '../../../scripts/engineering/check-astra-standards.mjs';

const REPO_ROOT = process.cwd();
const MAIN_PATH = path.join(REPO_ROOT, 'src/main.js');
const MAIN_SRC = fs.readFileSync(MAIN_PATH, 'utf8');

const FORBIDDEN_FORTUNE_KEYS = Object.freeze([
  'hiddenFortune',
  'baseLuck',
  'effectiveLuck',
  'karmaStreak',
  'karmaEcho',
  'blessingShift',
  'fateTurbulence',
  'misfortuneDebt',
  'pityCounters',
  'explorationAttunement',
  'craftSerendipity',
  'ecologicalHarmony',
  'socialResonance'
]);

function createBoundAppContext(initial = {}) {
  const ctx = Object.create(CinderCrownSteamApp.prototype);
  Object.assign(ctx, {
    seed: 'CINDER-I9-B7-001',
    difficultyMode: 'balanced',
    hasSaveSlot: false,
    gold: 240,
    dayCount: 1,
    currentRegionIdx: 0,
    currentRegionId: 'hub_grand_freeport',
    worldEntities: [],
    party: [
      {
        id: 'hero_0',
        name: '林恩',
        raceId: 'human',
        subraceId: null,
        classId: 'fighter',
        subclassId: null,
        originId: 'origin_border_hunter',
        allegianceFactionId: null,
        level: 3,
        xp: 900,
        hp: 30,
        maxHp: 30,
        abilities: { STR: 16, DEX: 14, CON: 14, INT: 10, WIS: 12, CHA: 10 },
        position: { x: 45, y: 2.5, z: 620 },
        yaw: 0,
        goldGp: 240,
        inventory: [],
        equipped: {}
      }
    ],
    getAuthoritativeGoldGp: () => 240,
    serializeWave5ExtensionSlices: () => ({}),
    applyAuthoritativeCoopNetworkState: () => {},
    _getSelectedUnit() {
      return this.party[0];
    },
    ...initial
  });
  return ctx;
}

function assertNoForbiddenFortuneKeys(rootObj, label = 'payload') {
  const seen = new WeakSet();
  const stack = [{ value: rootObj, path: label }];
  while (stack.length > 0) {
    const { value, path: curPath } = stack.pop();
    if (!value || typeof value !== 'object') continue;
    if (seen.has(value)) continue;
    seen.add(value);
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i += 1) {
        stack.push({ value: value[i], path: `${curPath}[${i}]` });
      }
      continue;
    }
    for (const [k, v] of Object.entries(value)) {
      assert.equal(
        FORBIDDEN_FORTUNE_KEYS.includes(k),
        false,
        `Forbidden private fortune key "${k}" leaked at ${curPath}.${k}`
      );
      if (v && typeof v === 'object') {
        stack.push({ value: v, path: `${curPath}.${k}` });
      }
    }
  }
}

test('I9-1: src/main.js has 0 duplicate static imports, 0 static cycles, 0 unresolved imports, and strict Astra hygiene', () => {
  execFileSync(process.execPath, ['--check', MAIN_PATH], { stdio: 'pipe' });

  // 1. Structural import parser check (matching p0-baseline-benchmark.mjs)
  const parsed = parseModuleImports(MAIN_SRC, 'src/main.js', REPO_ROOT);
  const byTarget = new Map();
  for (const imp of parsed.staticImports) {
    const target = imp.resolved || imp.specifier;
    if (!byTarget.has(target)) byTarget.set(target, []);
    byTarget.get(target).push(imp.line);
  }
  const duplicateTargets = [...byTarget.entries()].filter(([, lines]) => lines.length > 1);
  assert.deepEqual(
    duplicateTargets,
    [],
    `Expected 0 duplicate static import targets in src/main.js, found: ${JSON.stringify(duplicateTargets)}`
  );

  // Confirm all 4 previously duplicated targets now appear strictly once
  const labyrinthTarget = [...byTarget.keys()].find((k) => k.endsWith('Labyrinth3D.js'));
  assert.ok(labyrinthTarget, 'Expected Labyrinth3D module import in src/main.js');
  for (const target of [
    'src/engine/VoxelMesherAndShaders.js',
    'src/systems/AdventurersGuildSystem.js',
    'src/ui/CartographicAtlasAndPortraits.js',
    labyrinthTarget
  ]) {
    assert.equal(
      byTarget.get(target)?.length,
      1,
      `Expected exactly 1 static import for ${target}, got ${JSON.stringify(byTarget.get(target))}`
    );
  }

  // 2. Regex confirmation across static import statements
  const staticFromRegex = /^\s*import\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]\s*;/gm;
  const specCounts = new Map();
  let match;
  while ((match = staticFromRegex.exec(MAIN_SRC)) !== null) {
    const spec = match[1];
    specCounts.set(spec, (specCounts.get(spec) || 0) + 1);
  }
  const regexDuplicates = [...specCounts.entries()].filter(([, count]) => count > 1);
  assert.deepEqual(
    regexDuplicates,
    [],
    `Regex scan detected duplicate static import specifiers: ${JSON.stringify(regexDuplicates)}`
  );

  // 3. Static DAG cycle & unresolved check
  const inventory = scanModules({ root: REPO_ROOT });
  assert.equal(
    inventory.summary.circularStaticSccCount,
    0,
    `Expected 0 static circular imports, got ${JSON.stringify(inventory.circularDependencies)}`
  );
  assert.equal(inventory.summary.unresolvedImportCount, 0, 'Expected 0 unresolved static imports');

  // 4. Text hygiene (0 emoji, 0 spaced middle-dot) + strict Astra standards gate
  const hygieneIssues = auditTextHygiene(MAIN_SRC, 'src/main.js');
  assert.deepEqual(
    hygieneIssues,
    [],
    `Text hygiene issues in src/main.js: ${JSON.stringify(hygieneIssues)}`
  );
  assert.equal(MAIN_SRC.includes('已点亮'), false, 'src/main.js must not contain 已点亮');
  assert.equal(MAIN_SRC.includes('未点亮'), false, 'src/main.js must not contain 未点亮');

  const astraJson = execFileSync(
    process.execPath,
    [
      path.join(REPO_ROOT, 'scripts/engineering/check-astra-standards.mjs'),
      '--strict',
      '--json',
      MAIN_PATH
    ],
    { encoding: 'utf8' }
  );
  const astraReport = JSON.parse(astraJson);
  assert.equal(astraReport.ok, true, `Astra check failed on src/main.js: ${JSON.stringify(astraReport.issues)}`);
  assert.equal(astraReport.errorCount, 0, `Astra errors on src/main.js: ${JSON.stringify(astraReport.issues)}`);
  assert.equal(astraReport.warnCount, 0, `Astra warnings on src/main.js: ${JSON.stringify(astraReport.issues)}`);
});

test('I9-2: All 6 Round B7 services + interiorFurnitureController initialize cleanly, reuse safely, and report non-sensitive summary', async () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-I9-SERVICES-77' });
  const spine = ctx._initWave8Services({
    localStorage: null,
    seed: 'CINDER-I9-SERVICES-77'
  });

  // All 6 Round B7 services + interior furniture controller instantiated
  assert.ok(spine.apexMonsterEcologyService instanceof ApexMonsterEcologyService);
  assert.ok(spine.monsterPartForgingService instanceof MonsterPartForgingService);
  assert.ok(spine.crystalSkillModificationService instanceof CrystalSkillModificationService);
  assert.ok(spine.hundredFloorDeepwellService instanceof HundredFloorDeepwellService);
  assert.ok(spine.warfrontAndCalamityDirector instanceof WarfrontAndCalamityDirector);
  assert.ok(spine.sharedHubPresenceChannel instanceof SharedHubPresenceChannel);
  assert.ok(spine.interiorFurnitureController instanceof InteriorFurnishingAndFurnitureInteraction);

  // Deepwell ID parity across HubTopology & HundredFloorDeepwellService
  const expectedDeepwellId = deriveWorldDeepwellId('CINDER-I9-SERVICES-77');
  assert.equal(ctx.hundredFloorDeepwellService.deepwellId, expectedDeepwellId);
  assert.equal(ctx.hubTopology.deepwellId, expectedDeepwellId);

  // Repeat call on same world reuses instances (no redundant rebuilds)
  const spine2 = ctx._initWave8Services({
    localStorage: null,
    seed: 'CINDER-I9-SERVICES-77'
  });
  assert.equal(spine2.apexMonsterEcologyService, spine.apexMonsterEcologyService);
  assert.equal(spine2.monsterPartForgingService, spine.monsterPartForgingService);
  assert.equal(spine2.crystalSkillModificationService, spine.crystalSkillModificationService);
  assert.equal(spine2.hundredFloorDeepwellService, spine.hundredFloorDeepwellService);
  assert.equal(spine2.warfrontAndCalamityDirector, spine.warfrontAndCalamityDirector);
  assert.equal(spine2.sharedHubPresenceChannel, spine.sharedHubPresenceChannel);
  assert.equal(spine2.interiorFurnitureController, spine.interiorFurnitureController);

  // Reuses existing worldDirector.interiorInteractionSystem without double-instantiation
  const preExistingCtrl = new InteriorFurnishingAndFurnitureInteraction({
    sessionId: 'pre_existing_world_ctrl'
  });
  let attachCalls = 0;
  const ctxWithWorldDir = createBoundAppContext({
    seed: 'CINDER-I9-REUSE-CTRL',
    worldDirector: {
      interiorInteractionSystem: preExistingCtrl,
      setInteriorInteractionSystem() {
        attachCalls += 1;
      }
    }
  });
  ctxWithWorldDir._initWave8Services({ localStorage: null, seed: 'CINDER-I9-REUSE-CTRL' });
  assert.equal(
    ctxWithWorldDir.interiorFurnitureController,
    preExistingCtrl,
    'Must reuse existing worldDirector.interiorInteractionSystem rather than double-instantiating'
  );
  assert.equal(attachCalls, 0, 'Must not re-attach already attached interiorInteractionSystem');

  // Inject private decimal fortune vector to guarantee zero leakage in runtime summary
  const privateFortune = {
    version: 1,
    baseLuck: 0.6428,
    karmaStreak: -0.3175,
    blessingShift: 0.1944,
    fateTurbulence: 0.5812,
    misfortuneDebt: 0.0881,
    echoCount: 2,
    lastOutcomeTag: 'serendipity'
  };
  ctx._wave8PrivateFortuneFallback = privateFortune;

  const summary = ctx.getWave8RuntimeSummary();
  assert.equal(summary.deepwellId, expectedDeepwellId);
  assert.equal(summary.regionDeltaVersion, 0);
  assert.equal(summary.activeWarfrontSafeFlag, true);

  // Additive B7 servicesReady flags
  for (const key of [
    'apexMonsterEcologyService',
    'monsterPartForgingService',
    'crystalSkillModificationService',
    'hundredFloorDeepwellService',
    'warfrontAndCalamityDirector',
    'sharedHubPresenceChannel',
    'interiorFurnitureController'
  ]) {
    assert.equal(summary.servicesReady[key], true, `Expected servicesReady.${key} === true`);
  }

  // Non-sensitive sharedHubPresence & deepwellFloorSummary
  assert.equal(summary.sharedHubPresence?.activeShardKey, 'shared_hub:hub_grand_freeport');
  assert.equal(summary.sharedHubPresence?.realmScope, REALM_SCOPES.SHARED_HUB_PUBLIC);
  assert.equal(summary.sharedHubPresence?.visiblePeerCount, 0);
  assert.equal(summary.sharedHubPresence?.activeGrantCount, 0);
  assert.equal(summary.deepwellFloorSummary?.deepwellId, expectedDeepwellId);
  assert.equal(summary.deepwellFloorSummary?.totalFloors, 100);
  assert.equal(summary.deepwellFloorSummary?.strataCount, 10);
  assert.ok(summary.deepwellFloorSummary?.sideShaftCount >= 12);

  // Slow-life & L0 hub safety guarantee
  const hubProtection = ctx.evaluateActiveWarfrontProtection({ hubId: 'hub_grand_freeport' });
  assert.equal(hubProtection.isProtected, true);
  assert.equal(hubProtection.enemyRaidCount, 0);
  assert.equal(hubProtection.forcedCombatPull, false);

  const slowLifeOuterProtection = ctx.evaluateActiveWarfrontProtection({
    hubId: null,
    regionId: 'region_ash_plains',
    topologyLayer: 'L2_procedural_outer',
    currentActivity: 'fishing',
    optInCombatFrontline: false
  });
  assert.equal(slowLifeOuterProtection.isProtected, true);
  assert.equal(slowLifeOuterProtection.enemyRaidCount, 0);
  assert.equal(slowLifeOuterProtection.forcedCombatPull, false);

  // Strict privacy & text hygiene checks on summary
  assertNoForbiddenFortuneKeys(summary, 'wave8RuntimeSummary');
  const summaryJson = JSON.stringify(summary);
  assert.equal(assertZeroHiddenFortuneLeakage(summaryJson, privateFortune).ok, true);
  assert.equal(validateTextHygiene(summary, 'wave8RuntimeSummary').ok, true);

  // Official standard preset (standard_01) initializes cleanly with matching deepwellId
  const stdCtx = createBoundAppContext({ seed: 'CINDER-STD-01-CHRONICLE' });
  stdCtx._initWave8Services({
    localStorage: null,
    worldMode: WORLD_MODES.OFFICIAL_STANDARD,
    presetId: 'standard_01'
  });
  assert.equal(
    stdCtx.hundredFloorDeepwellService.deepwellId,
    stdCtx.hubTopology.deepwellId,
    'Official standard deepwellId must match across HubTopology and HundredFloorDeepwellService'
  );

  await preExistingCtrl.dispose();
  await ctx.interiorFurnitureController.dispose();
  await stdCtx.interiorFurnitureController.dispose();
  ctx.sharedHubPresenceChannel.dispose();
  ctxWithWorldDir.sharedHubPresenceChannel.dispose();
  stdCtx.sharedHubPresenceChannel.dispose();
});

test('I9-3: worldLootAvailability propagates into WorldRarityBudgetManager, RareEncounterEngine, RewardGrantService, and WarfrontAndCalamityDirector', async () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-I9-LOOT-A1' });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-I9-LOOT-A1' });

  const availA = ctx.worldLootAvailability;
  assert.ok(availA, 'worldLootAvailability generated');
  assert.match(availA.originWorldDigest, /^[A-F0-9]{4}$/);

  assert.equal(
    ctx.worldRarityBudgetManager.worldLootAvailability,
    availA,
    'WorldRarityBudgetManager must receive live worldLootAvailability'
  );
  assert.equal(
    ctx.rareEncounterEngine.worldLootAvailability,
    availA,
    'RareEncounterEngine must receive live worldLootAvailability'
  );
  assert.equal(
    ctx.rewardGrantService.getWorldLootAvailability(ctx.activeWorldId),
    availA,
    'RewardGrantService must receive live worldLootAvailability'
  );
  assert.equal(
    ctx.warfrontAndCalamityDirector._worldLootAvailability,
    availA,
    'WarfrontAndCalamityDirector must receive live worldLootAvailability'
  );
  assert.equal(
    ctx.apexMonsterEcologyService.originWorldDigest,
    availA.originWorldDigest,
    'ApexMonsterEcologyService must share deterministic originWorldDigest'
  );

  // Switch world seed -> rebuilds and propagates updated worldLootAvailability everywhere
  ctx.seed = 'CINDER-I9-LOOT-B2';
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-I9-LOOT-B2' });

  const availB = ctx.worldLootAvailability;
  assert.notEqual(availB, availA, 'World seed switch must generate a new worldLootAvailability');
  assert.equal(ctx.worldRarityBudgetManager.worldLootAvailability, availB);
  assert.equal(ctx.rareEncounterEngine.worldLootAvailability, availB);
  assert.equal(ctx.rewardGrantService.getWorldLootAvailability(ctx.activeWorldId), availB);
  assert.equal(ctx.warfrontAndCalamityDirector._worldLootAvailability, availB);

  await ctx.interiorFurnitureController.dispose();
  ctx.sharedHubPresenceChannel.dispose();
});

test('I9-4: Dual-Realm issueOuterWorldInvite / revokeOuterWorldInvite enforce canPeerEnterOuterWorld and wire into MultiplayerRuntime', async () => {
  const ctx = createBoundAppContext({ seed: 'CINDER-I9-DUAL-REALM' });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-I9-DUAL-REALM' });
  await ctx._registerActiveCampaignInWave8Roster({
    heroName: '林恩',
    raceId: 'human',
    classId: 'fighter',
    worldMode: WORLD_MODES.FREE_RANDOM,
    seed: 'CINDER-I9-DUAL-REALM'
  });

  const ownerPassportId = ctx.activePassportId;
  const guestParty = createPassportId({ deterministicSeed: 'i9_guest_party' });
  const guestFriend = createPassportId({ deterministicSeed: 'i9_guest_friend' });
  const guestEstate = createPassportId({ deterministicSeed: 'i9_guest_estate' });
  const stranger = createPassportId({ deterministicSeed: 'i9_stranger' });

  assert.equal(isValidIdentityId(ownerPassportId, 'passport'), true);

  // Before invite: stranger and uninvited guests are strictly blocked
  const beforeCheck = canPeerEnterOuterWorld({
    worldId: ctx.activeWorldId,
    ownerPassportId,
    candidatePassportId: guestParty,
    accessGrants: ctx.outerWorldAccessGrants
  });
  assert.equal(beforeCheck.allowed, false);
  assert.equal(beforeCheck.reason, 'private_world_invite_required');

  // Issue all 3 canonical grant kinds via CinderCrownSteamApp helper
  const grantParty = ctx.issueOuterWorldInvite(guestParty, 'party_invite');
  const grantFriend = ctx.issueOuterWorldInvite(guestFriend, 'friend_pass');
  const grantEstate = ctx.issueOuterWorldInvite(guestEstate, 'estate_guest_pass');

  assert.equal(grantParty.grantKind, 'party_invite');
  assert.equal(grantFriend.grantKind, 'friend_pass');
  assert.equal(grantEstate.grantKind, 'estate_guest_pass');
  assert.equal(grantParty.revoked, false);
  assert.equal(ctx.outerWorldAccessGrants.length, 3);
  assert.equal(ctx.getWave8RuntimeSummary().sharedHubPresence.activeGrantCount, 3);

  assert.equal(
    canPeerEnterOuterWorld({
      worldId: ctx.activeWorldId,
      ownerPassportId,
      candidatePassportId: guestParty,
      accessGrants: ctx.outerWorldAccessGrants
    }).allowed,
    true
  );
  assert.equal(
    canPeerEnterOuterWorld({
      worldId: ctx.activeWorldId,
      ownerPassportId,
      candidatePassportId: guestFriend,
      accessGrants: ctx.outerWorldAccessGrants
    }).allowed,
    true
  );
  assert.equal(
    canPeerEnterOuterWorld({
      worldId: ctx.activeWorldId,
      ownerPassportId,
      candidatePassportId: guestEstate,
      accessGrants: ctx.outerWorldAccessGrants
    }).allowed,
    true
  );
  assert.equal(
    canPeerEnterOuterWorld({
      worldId: ctx.activeWorldId,
      ownerPassportId,
      candidatePassportId: stranger,
      accessGrants: ctx.outerWorldAccessGrants
    }).allowed,
    false
  );

  // Inject live SharedHubPresenceChannel, worldLootAvailability, and outerWorldAccessGrants into MultiplayerRuntime
  const runtime = ctx._createOrResetMultiplayerRuntime({ localPeerId: createPeerId() });
  assert.equal(runtime.state, 'DISCONNECTED');
  assert.equal(runtime.hubPresenceChannel, ctx.sharedHubPresenceChannel);
  assert.equal(runtime.sharedHubPresence, ctx.sharedHubPresenceChannel);
  assert.equal(runtime.session.getAccessGrants().length, 3);
  assert.equal(
    runtime.session.rewardGrantService.getWorldLootAvailability(ctx.activeWorldId),
    ctx.worldLootAvailability
  );

  // Revoke guestParty by grantId and guestFriend by guestPassportId
  const revByGrantId = ctx.revokeOuterWorldInvite(grantParty.grantId);
  assert.equal(revByGrantId.ok, true);
  assert.ok(revByGrantId.revokedGrantIds.includes(grantParty.grantId));

  const revByGuestId = ctx.revokeOuterWorldInvite(guestFriend);
  assert.equal(revByGuestId.ok, true);
  assert.ok(revByGuestId.revokedGrantIds.includes(grantFriend.grantId));

  assert.equal(
    canPeerEnterOuterWorld({
      worldId: ctx.activeWorldId,
      ownerPassportId,
      candidatePassportId: guestParty,
      accessGrants: ctx.outerWorldAccessGrants
    }).allowed,
    false
  );
  assert.equal(
    canPeerEnterOuterWorld({
      worldId: ctx.activeWorldId,
      ownerPassportId,
      candidatePassportId: guestFriend,
      accessGrants: ctx.outerWorldAccessGrants
    }).allowed,
    false
  );
  assert.equal(
    canPeerEnterOuterWorld({
      worldId: ctx.activeWorldId,
      ownerPassportId,
      candidatePassportId: guestEstate,
      accessGrants: ctx.outerWorldAccessGrants
    }).allowed,
    true,
    'Unrevoked estate_guest_pass must remain valid'
  );

  // Session grants mirror the revocation immediately
  const sessionGrants = runtime.session.getAccessGrants();
  assert.equal(
    sessionGrants.find((g) => g.grantId === grantParty.grantId)?.revoked,
    true
  );
  assert.equal(
    sessionGrants.find((g) => g.grantId === grantFriend.grantId)?.revoked,
    true
  );
  assert.equal(
    sessionGrants.find((g) => g.grantId === grantEstate.grantId)?.revoked,
    false
  );
  assert.equal(ctx.getWave8RuntimeSummary().sharedHubPresence.activeGrantCount, 1);

  await runtime.dispose();
  // Issuing another invite after multiplayer runtime disposal cleanly recovers a fresh channel
  const postDisposeGuest = createPassportId({ deterministicSeed: 'i9_post_dispose_guest' });
  const recoveredGrant = ctx.issueOuterWorldInvite(postDisposeGuest, 'friend_pass');
  assert.equal(recoveredGrant.revoked, false);
  assert.equal(ctx.sharedHubPresenceChannel._disposed, false);

  await ctx.interiorFurnitureController.dispose();
  ctx.sharedHubPresenceChannel.dispose();
});

test('I9-5: [F] furniture interaction fallback triggers and toggles cleanly without double-firing', async () => {
  let fishingCalls = 0;
  const ctx = createBoundAppContext({
    seed: 'CINDER-I9-FURNITURE-F',
    _fishingOverlayOpen: false,
    _triggerV19DiegeticInteractionHotkeyF: () => false,
    _tryTriggerProximityContextHotkeyF: () => false,
    startOrToggleNearestFishing: () => {
      fishingCalls += 1;
    }
  });
  ctx._initWave8Services({ localStorage: null, seed: 'CINDER-I9-FURNITURE-F' });

  // No furniture in range -> fallback returns false cleanly
  assert.equal(ctx._tryTriggerInteriorFurnitureHotkeyF(), false);

  // Place a bench right next to the hero
  ctx.interiorFurnitureController.placeFurnitureInstance({
    instanceId: 'bench_i9_test_01',
    assetId: 'c1_furn_oak_tavern_bench',
    skipVisual: true,
    position: { x: 45.4, y: 2.5, z: 620.4 },
    yaw: 0,
    entry: {
      id: 'c1_furn_oak_tavern_bench',
      nameZh: '橡木长凳',
      furnishingMeta: {
        functionalSlotType: 'chair_seat',
        interactionSockets: [
          {
            id: 'seat_01',
            actionId: 'sit_chair_relaxed',
            actorAnchor: 'pelvis',
            approachLocal: { position: { x: 0, y: 0, z: 0.6 }, yaw: Math.PI },
            contactLocal: { position: { x: 0, y: 0.46, z: 0 }, yaw: 0 },
            exitLocal: { position: { x: 0, y: 0, z: 0.75 }, yaw: 0 }
          }
        ]
      }
    }
  });

  // First [F] via unified interact -> seats hero without firing fishing
  const seated = ctx._triggerUnifiedContextualInteract({ device: 'keyboard' });
  assert.equal(seated, true);
  assert.equal(fishingCalls, 0);
  const activeSession = ctx.interiorFurnitureController.getActiveSessionForActor('hero_0');
  assert.ok(activeSession, 'Expected hero_0 to hold an active seated furniture session');
  assert.equal(activeSession.actorInteractionState, 'seated');
  assert.equal(activeSession.interactionMode, 'seat');

  // Second [F] -> toggles OFF cleanly (stands up at exitLocal) without double-firing
  const stoodUp = ctx._triggerUnifiedContextualInteract({ device: 'keyboard' });
  assert.equal(stoodUp, true);
  assert.equal(fishingCalls, 0);
  assert.equal(ctx.interiorFurnitureController.getActiveSessionForActor('hero_0'), null);

  await ctx.interiorFurnitureController.dispose();
  ctx.sharedHubPresenceChannel.dispose();
});
